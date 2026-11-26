// Laboratorium lekcji 16/05: RBAC, ABAC i ReBAC na syntetycznym modelu JavaQuest.
// To model dydaktyczny, nie biblioteka autoryzacji. Uruchom (JDK 21+):
//   java scripts/content-migration/netsec/lessons/ns16_05_access_model_lab.java
//   java scripts/content-migration/netsec/lessons/ns16_05_access_model_lab.java --json
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class AccessModelLab {

    record User(String id, String role, String tenant, boolean mfa) {}
    record Resource(String id, String type, String tenant, String chapter, boolean draft) {}
    record Request(String label, String user, String action, String resource, boolean mfa) {}
    record Decision(boolean allow, String reason) {
        public String toString() { return allow ? "ALLOW" : "DENY: " + reason; }
    }

    // RBAC: rola -> uprawnienia (bez kontekstu obiektu).
    static final Map<String, Set<String>> ROLE_PERMS = Map.of(
        "STUDENT", Set.of("lesson.read", "progress.read"),
        "MENTOR", Set.of("lesson.read", "progress.read"),
        "AUTHOR", Set.of("lesson.read", "lesson.publish", "progress.read"),
        "ADMIN", Set.of("lesson.read", "lesson.publish", "progress.read", "progress.delete"));

    static final Map<String, User> USERS = new LinkedHashMap<>();
    static final Map<String, Resource> RESOURCES = new LinkedHashMap<>();
    // ReBAC: krotki obiekt#relacja@podmiot, jak w modelu Zanzibar / OpenFGA.
    static final Set<String> TUPLES = new HashSet<>();

    static void seed() {
        for (User u : List.of(
            new User("ala", "STUDENT", "t1", false), new User("bartek", "STUDENT", "t1", false),
            new User("celina", "STUDENT", "t1", false), new User("marek", "MENTOR", "t1", false),
            new User("ola", "AUTHOR", "t1", false), new User("piotr", "AUTHOR", "t1", false),
            new User("ewa", "ADMIN", "t2", false), new User("adam", "ADMIN", "t1", false)))
            USERS.put(u.id(), u);
        for (Resource r : List.of(
            new Resource("progress:p-ala", "progress", "t1", null, false),
            new Resource("progress:p-celina", "progress", "t1", null, false),
            new Resource("lesson:c1-l7", "lesson", "t1", "chapter:c1", true),
            new Resource("lesson:c1-l1", "lesson", "t1", "chapter:c1", false)))
            RESOURCES.put(r.id(), r);
        TUPLES.addAll(List.of(
            "progress:p-ala#owner@user:ala", "progress:p-ala#group@group:g1",
            "progress:p-celina#owner@user:celina", "progress:p-celina#group@group:g2",
            "group:g1#member@user:ala", "group:g1#member@user:bartek", "group:g2#member@user:celina",
            "group:g1#mentor@user:marek", "chapter:c1#editor@user:ola"));
    }

    static boolean rel(String object, String relation, String subject) {
        return TUPLES.contains(object + "#" + relation + "@" + subject);
    }

    /** progress#viewer = owner OR mentor z grupy, do której należy rekord. */
    static boolean canViewProgress(String resource, String user) {
        if (rel(resource, "owner", "user:" + user)) return true;
        for (String t : TUPLES) {
            String prefix = resource + "#group@";
            if (t.startsWith(prefix) && rel(t.substring(prefix.length()), "mentor", "user:" + user)) return true;
        }
        return false;
    }

    static Decision rbacOnly(Request q) {
        User u = USERS.get(q.user());
        return ROLE_PERMS.get(u.role()).contains(q.action())
            ? new Decision(true, "rola " + u.role()) : new Decision(false, "rola " + u.role() + " nie ma " + q.action());
    }

    /** Pełna polityka: RBAC -> ABAC (tenant, MFA) -> ReBAC (relacja z obiektem). Domyślnie odmowa. */
    static Decision full(Request q) {
        User u = USERS.get(q.user());
        Resource r = RESOURCES.get(q.resource());
        if (u == null || r == null) return new Decision(false, "nieznany podmiot lub zasób");
        if (!ROLE_PERMS.get(u.role()).contains(q.action())) return new Decision(false, "rola " + u.role() + " nie ma " + q.action());
        if (!u.tenant().equals(r.tenant())) return new Decision(false, "inny tenant");
        switch (q.action()) {
            case "progress.read" -> {
                if (u.role().equals("ADMIN")) return new Decision(true, "administrator tenanta");
                return canViewProgress(r.id(), u.id()) ? new Decision(true, "relacja owner lub mentor grupy")
                    : new Decision(false, "brak relacji z rekordem");
            }
            case "progress.delete" -> {
                return q.mfa() ? new Decision(true, "administrator z MFA") : new Decision(false, "brak MFA");
            }
            case "lesson.read" -> {
                if (!r.draft()) return new Decision(true, "lekcja opublikowana");
                return rel(r.chapter(), "editor", "user:" + u.id()) ? new Decision(true, "edytor rozdziału")
                    : new Decision(false, "szkic widoczny tylko dla edytora");
            }
            case "lesson.publish" -> {
                if (!rel(r.chapter(), "editor", "user:" + u.id())) return new Decision(false, "brak relacji editor");
                return q.mfa() ? new Decision(true, "edytor rozdziału z MFA") : new Decision(false, "brak MFA");
            }
            default -> {
                return new Decision(false, "nieznana akcja");
            }
        }
    }

    static final List<Request> REQUESTS = List.of(
        new Request("Własny postęp", "ala", "progress.read", "progress:p-ala", false),
        new Request("Postęp kolegi z grupy", "bartek", "progress.read", "progress:p-ala", false),
        new Request("Mentor własnej grupy", "marek", "progress.read", "progress:p-ala", false),
        new Request("Mentor obcej grupy", "marek", "progress.read", "progress:p-celina", false),
        new Request("Admin innego tenanta", "ewa", "progress.read", "progress:p-ala", true),
        new Request("Publikacja z MFA", "ola", "lesson.publish", "lesson:c1-l7", true),
        new Request("Publikacja bez MFA", "ola", "lesson.publish", "lesson:c1-l7", false),
        new Request("Autor spoza rozdziału", "piotr", "lesson.publish", "lesson:c1-l7", true),
        new Request("Szkic dla studenta", "ala", "lesson.read", "lesson:c1-l7", false),
        new Request("Student usuwa postęp", "ala", "progress.delete", "progress:p-ala", false));

    static int checks = 0;

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
        checks++;
    }

    static String q(String s) {
        return "\"" + s.replace("\"", "\\\"") + "\"";
    }

    public static void main(String[] args) {
        seed();
        if (args.length > 0 && args[0].equals("--json")) {
            List<String> rows = new ArrayList<>();
            for (Request r : REQUESTS)
                rows.add("{\"label\":" + q(r.label()) + ",\"user\":" + q(r.user()) + ",\"role\":" + q(USERS.get(r.user()).role())
                    + ",\"tenant\":" + q(USERS.get(r.user()).tenant()) + ",\"action\":" + q(r.action()) + ",\"resource\":" + q(r.resource())
                    + ",\"mfa\":" + r.mfa() + ",\"rbac\":" + q(rbacOnly(r).toString()) + ",\"full\":" + q(full(r).toString()) + "}");
            System.out.println("[" + String.join(",\n", rows) + "]");
            return;
        }
        System.out.println("== Decyzje: sam RBAC kontra pełna polityka ==");
        int gaps = 0;
        for (Request r : REQUESTS) {
            Decision a = rbacOnly(r), b = full(r);
            if (a.allow() && !b.allow()) gaps++;
            System.out.printf("%-26s RBAC=%-38s FULL=%s%n", r.label(), a, b);
        }
        System.out.println("Żądania, które przepuściłby sam RBAC, a blokuje pełna polityka: " + gaps);
        check(gaps == 6, "luki samego RBAC");
        check(!full(REQUESTS.get(1)).allow(), "BOLA: student nie czyta cudzego postępu");
        check(full(new Request("Admin z MFA", "adam", "progress.delete", "progress:p-ala", true)).allow(), "admin z MFA");

        System.out.println("\n== Joiner-mover-leaver ==");
        // Mover: marek przechodzi z g1 do g2. Poprawny proces odbiera stare relacje.
        TUPLES.add("group:g2#mentor@user:marek");
        Request oldGroup = REQUESTS.get(2);
        System.out.println("Mover bez sprzątania, stara grupa: " + full(oldGroup));
        check(full(oldGroup).allow(), "akumulacja uprawnień przy przeniesieniu");
        TUPLES.remove("group:g1#mentor@user:marek");
        System.out.println("Mover po odebraniu relacji g1:      " + full(oldGroup));
        check(!full(oldGroup).allow(), "po odebraniu starej relacji");
        // Leaver: usunięcie konta jest wymagane, ale pozostałe krotki trzeba też posprzątać.
        long left = TUPLES.stream().filter(t -> t.endsWith("@user:ola")).count();
        TUPLES.removeIf(t -> t.endsWith("@user:ola"));
        USERS.remove("ola");
        System.out.println("Leaver ola: usunięte krotki = " + left + ", decyzja = " + full(REQUESTS.get(5)));
        check(!full(REQUESTS.get(5)).allow(), "leaver");

        System.out.println("\n== Przegląd uprawnień (recertyfikacja) ==");
        LocalDate today = LocalDate.of(2026, 11, 26);
        Map<String, LocalDate> lastUse = new LinkedHashMap<>();
        lastUse.put("ADMIN@adam", LocalDate.of(2026, 11, 20));
        lastUse.put("ADMIN@ewa", LocalDate.of(2026, 6, 1));
        lastUse.put("AUTHOR@piotr", LocalDate.of(2026, 8, 15));
        lastUse.put("MENTOR@marek", LocalDate.of(2026, 11, 25));
        List<String> stale = new ArrayList<>();
        lastUse.forEach((grant, used) -> {
            long days = java.time.temporal.ChronoUnit.DAYS.between(used, today);
            System.out.printf("%-14s ostatnie użycie %s (%d dni)%s%n", grant, used, days, days > 90 ? "  -> do decyzji właściciela" : "");
            if (days > 90) stale.add(grant);
        });
        check(stale.equals(List.of("ADMIN@ewa", "AUTHOR@piotr")), "nieużywane > 90 dni");
        System.out.println("\nchecks=" + checks + "\nRESULT: OK");
    }
}
