// Laboratorium lekcji 16/07: model ewaluacji Conditional Access (Microsoft Entra ID).
// Uproszczony i syntetyczny: wybrane warunki (użytkownicy/role, wykluczenia, aplikacja, typ klienta,
// ryzyko logowania) i kontrolki (block, MFA, siła uwierzytelnienia, zgodne urządzenie), stany on/report-only.
// Nie łączy się z Entra ID. Uruchom (JDK 21+):
//   java scripts/content-migration/netsec/lessons/ns16_07_conditional_access_lab.java [--json]
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class ConditionalAccessLab {

    enum State { ON, REPORT_ONLY, OFF }
    enum Grant { BLOCK, MFA, PHISHING_RESISTANT, COMPLIANT_DEVICE }

    record Policy(String id, String name, State state, Set<String> includeUsers, Set<String> includeRoles,
                  Set<String> excludeUsers, Set<String> apps, Set<String> clientApps, Set<String> risks, Grant grant) {}

    record SignIn(String label, String user, String role, String app, String clientApp, String method,
                  boolean compliant, String risk) {}

    static final Set<String> ALL = Set.of("*");
    static final List<Policy> POLICIES = List.of(
        new Policy("CA01", "Administratorzy: MFA odporne na phishing", State.ON, Set.of(), Set.of("admin"),
            Set.of("breakglass"), ALL, ALL, ALL, Grant.PHISHING_RESISTANT),
        new Policy("CA02", "Blokada starszego uwierzytelniania", State.ON, ALL, Set.of(),
            Set.of("breakglass"), ALL, Set.of("legacy"), ALL, Grant.BLOCK),
        new Policy("CA03", "Wszyscy użytkownicy: MFA", State.ON, ALL, Set.of(),
            Set.of("breakglass"), ALL, ALL, ALL, Grant.MFA),
        new Policy("CA04", "Panel admina Atlas: zgodne urządzenie", State.REPORT_ONLY, ALL, Set.of(),
            Set.of("breakglass"), Set.of("atlas-admin"), ALL, ALL, Grant.COMPLIANT_DEVICE),
        new Policy("CA05", "Wysokie ryzyko logowania: blokada", State.ON, ALL, Set.of(),
            Set.of("breakglass"), ALL, ALL, Set.of("high"), Grant.BLOCK));

    static final Set<String> MFA_METHODS = Set.of("sms", "authenticator-push", "passkey", "windows-hello");
    static final Set<String> PHISHING_RESISTANT = Set.of("passkey", "windows-hello");

    static boolean applies(Policy p, SignIn s) {
        if (p.excludeUsers().contains(s.user())) return false;            // wykluczenie wygrywa z włączeniem
        boolean user = p.includeUsers().contains("*") || p.includeUsers().contains(s.user()) || p.includeRoles().contains(s.role());
        boolean app = p.apps().contains("*") || p.apps().contains(s.app());
        boolean client = p.clientApps().contains("*") || p.clientApps().contains(s.clientApp());
        boolean risk = p.risks().contains("*") || p.risks().contains(s.risk());
        return user && app && client && risk;
    }

    /** null = kontrolka spełniona; w przeciwnym razie opis brakującego wymagania. */
    static String unmet(Grant g, SignIn s) {
        boolean legacy = s.clientApp().equals("legacy");                  // stary protokół nie przejdzie wyzwania MFA
        return switch (g) {
            case BLOCK -> "blokada";
            case MFA -> MFA_METHODS.contains(s.method()) ? null : legacy ? "MFA niemożliwe w starszym protokole" : "wymagane MFA";
            case PHISHING_RESISTANT -> PHISHING_RESISTANT.contains(s.method()) ? null : legacy ? "MFA niemożliwe w starszym protokole" : "wymagana metoda odporna na phishing";
            case COMPLIANT_DEVICE -> s.compliant() ? null : "wymagane zgodne urządzenie";
        };
    }

    record Result(String outcome, String enforced, String reportOnly) {}

    static Result evaluate(SignIn s) {
        List<String> blocks = new ArrayList<>(), missing = new ArrayList<>(), applied = new ArrayList<>(), report = new ArrayList<>();
        for (Policy p : POLICIES) {
            if (p.state() == State.OFF || !applies(p, s)) continue;
            String u = unmet(p.grant(), s);
            if (p.state() == State.REPORT_ONLY) {
                report.add(p.id() + ":" + (u == null ? "reportOnlySuccess" : "reportOnlyFailure"));
                continue;
            }
            applied.add(p.id());
            if (p.grant() == Grant.BLOCK) blocks.add(p.id());
            else if (u != null) missing.add(p.id() + " (" + u + ")");
        }
        String outcome;
        if (!blocks.isEmpty()) outcome = "Zablokowano przez " + String.join(", ", blocks);
        else if (missing.stream().anyMatch(m -> m.contains("niemożliwe") || m.contains("urządzenie"))) outcome = "Odmowa: " + String.join(", ", missing);
        else if (!missing.isEmpty()) outcome = "Wyzwanie: " + String.join(", ", missing);
        else if (applied.isEmpty()) outcome = "Dostęp przyznany (żadna polityka nie objęła)";
        else outcome = "Dostęp przyznany";
        return new Result(outcome, applied.isEmpty() ? "-" : String.join(",", applied), report.isEmpty() ? "-" : String.join(",", report));
    }

    static final List<SignIn> SIGNINS = List.of(
        new SignIn("Uczeń w przeglądarce z aplikacją Authenticator", "ala", "user", "atlas-web", "browser", "authenticator-push", false, "low"),
        new SignIn("Uczeń tylko z hasłem", "ala", "user", "atlas-web", "browser", "password", false, "low"),
        new SignIn("Klient IMAP z hasłem", "ala", "user", "exchange", "legacy", "password", false, "low"),
        new SignIn("Administrator z SMS", "adam", "admin", "azure-portal", "browser", "sms", false, "low"),
        new SignIn("Administrator z kluczem passkey", "adam", "admin", "azure-portal", "browser", "passkey", false, "low"),
        new SignIn("Administrator w panelu Atlas na prywatnym laptopie", "adam", "admin", "atlas-admin", "browser", "passkey", false, "low"),
        new SignIn("Konto awaryjne tylko z hasłem", "breakglass", "admin", "azure-portal", "browser", "password", false, "low"),
        new SignIn("Uczeń z MFA przy wysokim ryzyku", "ala", "user", "atlas-web", "browser", "authenticator-push", false, "high"),
        new SignIn("Mentor w panelu Atlas na zgodnym laptopie", "bartek", "user", "atlas-admin", "browser", "windows-hello", true, "low"),
        new SignIn("Uczeń z MFA przy średnim ryzyku", "ala", "user", "atlas-web", "browser", "authenticator-push", false, "medium"));

    static String q(String s) { return "\"" + s.replace("\"", "\\\"") + "\""; }

    public static void main(String[] args) {
        String[] expected = {
            "Dostęp przyznany",
            "Wyzwanie: CA03 (wymagane MFA)",
            "Zablokowano przez CA02",
            "Wyzwanie: CA01 (wymagana metoda odporna na phishing)",
            "Dostęp przyznany",
            "Dostęp przyznany",
            "Dostęp przyznany (żadna polityka nie objęła)",
            "Zablokowano przez CA05",
            "Dostęp przyznany",
            "Dostęp przyznany"};
        List<String> json = new ArrayList<>();
        int checks = 0;
        for (int i = 0; i < SIGNINS.size(); i++) {
            SignIn s = SIGNINS.get(i);
            Result r = evaluate(s);
            if (!r.outcome().equals(expected[i])) throw new AssertionError(s.label() + ": " + r.outcome());
            checks++;
            json.add("{\"label\":" + q(s.label()) + ",\"user\":" + q(s.user()) + ",\"role\":" + q(s.role()) + ",\"app\":" + q(s.app())
                + ",\"client\":" + q(s.clientApp()) + ",\"method\":" + q(s.method()) + ",\"compliant\":" + s.compliant()
                + ",\"risk\":" + q(s.risk()) + ",\"outcome\":" + q(r.outcome()) + ",\"enforced\":" + q(r.enforced())
                + ",\"reportOnly\":" + q(r.reportOnly()) + "}");
            if (args.length == 0)
                System.out.printf("%-52s %-58s polityki=%-16s report-only=%s%n", s.label(), r.outcome(), r.enforced(), r.reportOnly());
        }
        // Report-only nie zmienia wyniku, ale pokazuje skutek włączenia polityki CA04.
        Result laptop = evaluate(SIGNINS.get(5));
        if (!laptop.reportOnly().equals("CA04:reportOnlyFailure")) throw new AssertionError("report-only");
        checks++;
        if (args.length > 0 && args[0].equals("--json")) {
            System.out.println("[" + String.join(",\n", json) + "]");
            return;
        }
        Map<String, Integer> wouldBlock = new LinkedHashMap<>();
        for (SignIn s : SIGNINS) for (String r : evaluate(s).reportOnly().split(","))
            if (r.endsWith("reportOnlyFailure")) wouldBlock.merge(r.split(":")[0], 1, Integer::sum);
        System.out.println("\nPolityki report-only, które zablokowałyby logowania: " + wouldBlock);
        System.out.println("checks=" + checks + "\nRESULT: OK");
    }
}
