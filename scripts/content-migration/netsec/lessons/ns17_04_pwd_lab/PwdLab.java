import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.DelegatingPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.crypto.scrypt.SCryptPasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Build Lab 17/04: migracja haseł z niesolonego SHA-256 do Argon2id bez wymuszania resetu (Spring Security Crypto 6.5 + BC).
 * Etap 1: natychmiastowe „opakowanie” starych skrótów: {argon2-sha256}Argon2id(SHA-256(hasło)). Etap 2: przy logowaniu
 * DelegatingPasswordEncoder.upgradeEncoding → czysty {argon2}. Do tego: koszt łamania listą słów, porównanie kosztów
 * algorytmów, limit 72 B bcrypt, wyliczanie kont przez czas odpowiedzi.
 * Uruchom: java -cp "libs/*" PwdLab.java [--json]
 * Biblioteki (katalog libs/ nie jest w repozytorium) z https://repo1.maven.org/maven2/, SHA-256:
 *   spring-security-crypto-6.5.3.jar 635acbe15ea9208f804f824e89f803c170f84867a089f89326e381161f2e11d0
 *   spring-core-6.2.11.jar           a1de6ff2d88c05442468360b89f881b77ff7a393b8cd5b1d5758756b2e247f8a
 *   spring-jcl-6.2.11.jar            a5d92923b658637c62c481dc44eab029afc1b816b10d8d0fda5ed63715f3cf85
 *   bcprov-jdk18on-1.81.jar          249f396412b0c0ce67f25c8197da757b241b8be3ec4199386c00704a2457459b
 */
public class PwdLab {
    static final Map<String, String> OUT = new LinkedHashMap<>();
    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\""; }
    static void put(String k, Object v) { OUT.put(k, v instanceof String s ? q(s) : String.valueOf(v)); }

    static String sha256(String s) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8))); }
        catch (Exception e) { throw new IllegalStateException(e); }
    }

    /** Stary format: niesolony SHA-256 w hex. */
    static class LegacySha256 implements PasswordEncoder {
        public String encode(CharSequence raw) { return sha256(raw.toString()); }
        public boolean matches(CharSequence raw, String enc) { return MessageDigest.isEqual(sha256(raw.toString()).getBytes(), enc.getBytes()); }
    }
    /** Etap przejściowy: Argon2id nad starym skrótem — działa bez znajomości haseł. */
    static class WrappedSha256 implements PasswordEncoder {
        final Argon2PasswordEncoder argon;
        WrappedSha256(Argon2PasswordEncoder a) { argon = a; }
        public String encode(CharSequence raw) { return argon.encode(sha256(raw.toString())); }
        String wrapLegacyHash(String legacyHex) { return argon.encode(legacyHex); }
        public boolean matches(CharSequence raw, String enc) { return argon.matches(sha256(raw.toString()), enc); }
    }

    public static void main(String[] args) throws Exception {
        Argon2PasswordEncoder argon = Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8();
        WrappedSha256 wrapped = new WrappedSha256(argon);
        Map<String, PasswordEncoder> enc = new HashMap<>();
        enc.put("argon2", argon); enc.put("argon2-sha256", wrapped); enc.put("sha256", new LegacySha256());
        enc.put("bcrypt", new BCryptPasswordEncoder());
        DelegatingPasswordEncoder dpe = new DelegatingPasswordEncoder("argon2", enc);

        // --- stara tabela: niesolony SHA-256
        String[][] users = {{"anna", "Lato2026!"}, {"bartek", "Lato2026!"}, {"celina", "qwerty123"}, {"darek", "Kot+Pies+Rower+Chmura-77"},
                {"ewa", "Warszawa2025"}, {"filip", "x9$Gv!r2#Lq8@Tz"}};
        Map<String, String> table = new LinkedHashMap<>();
        for (String[] u : users) table.put(u[0], sha256(u[1]));
        put("legacy_anna", table.get("anna")); put("legacy_same", table.get("anna").equals(table.get("bartek")));

        // --- atak słownikowy na SHA-256 (lista słów: popularne bazy × lata × sufiksy)
        String[] bases = {"lato", "Lato", "zima", "Zima", "wiosna", "jesien", "qwerty", "haslo", "Haslo", "admin", "Warszawa", "Krakow", "Polska", "kochanie",
                "monika", "piotr", "123456", "abc", "pass", "Password", "dragon", "football", "superman", "michal", "kasia", "tomek", "Gdansk", "Poznan", "Wroclaw", "lodz"};
        String[] suf = {"", "!", "1", "123", "!!", "#", "@", "1!", "12", "321"};
        List<String> words = new ArrayList<>();
        for (String b : bases) for (int y = 1950; y <= 2026; y++) for (String s : suf) words.add(b + y + s);
        for (String b : bases) for (String s : suf) words.add(b + s);
        put("wordlist", words.size());
        Map<String, String> byHash = new HashMap<>();
        table.forEach((u, h) -> byHash.merge(h, u, (a, b) -> a + "," + b));
        long t = System.nanoTime(); int cracked = 0; List<String> who = new ArrayList<>();
        for (String w : words) { String u = byHash.get(sha256(w)); if (u != null) { cracked += u.split(",").length; who.add(u + "=" + w); } }
        double sec = (System.nanoTime() - t) / 1e9;
        put("sha_crack_s", Math.round(sec * 100) / 100.0); put("sha_rate", Math.round(words.size() / sec)); put("sha_cracked", cracked); put("sha_who", String.join("; ", who));

        // --- koszt algorytmów (ms na jedno hasło)
        Map<String, PasswordEncoder> algs = new LinkedHashMap<>();
        algs.put("SHA-256 (bez soli)", new LegacySha256());
        algs.put("PBKDF2-SHA256 310 000 it.", Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8());
        algs.put("bcrypt koszt 10", new BCryptPasswordEncoder(10));
        algs.put("bcrypt koszt 12", new BCryptPasswordEncoder(12));
        algs.put("scrypt N=2^14 r=8", SCryptPasswordEncoder.defaultsForSpringSecurity_v5_8());
        algs.put("Argon2id m=16 MB t=2", argon);
        StringBuilder cost = new StringBuilder();
        for (var e : algs.entrySet()) {
            for (int i = 0; i < 3; i++) e.getValue().encode("rozgrzewka" + i);
            int n = e.getKey().startsWith("SHA") ? 20000 : 6;
            long s0 = System.nanoTime(); String h = null; for (int i = 0; i < n; i++) h = e.getValue().encode("Lato2026!");
            double ms = (System.nanoTime() - s0) / 1e6 / n;
            cost.append(e.getKey()).append("|").append(Math.round(ms * 1000) / 1000.0).append("|").append(h.length() > 60 ? h.substring(0, 60) + "…" : h).append(";");
        }
        put("cost", cost.toString());

        // --- etap 1: opakowanie wszystkich starych skrótów (bez haseł)
        long w0 = System.nanoTime();
        Map<String, String> migrated = new LinkedHashMap<>();
        table.forEach((u, h) -> migrated.put(u, "{argon2-sha256}" + wrapped.wrapLegacyHash(h)));
        put("wrap_ms", Math.round((System.nanoTime() - w0) / 1e5) / 10.0);
        put("wrapped_anna", migrated.get("anna").substring(0, 70) + "…");
        put("wrapped_same", migrated.get("anna").equals(migrated.get("bartek")));
        // atak słownikowy na opakowaną tabelę: koszt jednej próby = Argon2id
        long a0 = System.nanoTime(); int tries = 8;
        for (int i = 0; i < tries; i++) dpe.matches(words.get(i), migrated.get("anna"));
        double perTry = (System.nanoTime() - a0) / 1e9 / tries;
        put("argon_try_ms", Math.round(perTry * 10000) / 10.0);
        put("argon_wordlist_h_per_user", Math.round(perTry * words.size() / 3600 * 10) / 10.0);

        // --- etap 2: logowania z aktualizacją
        StringBuilder logins = new StringBuilder();
        String[][] attempts = {{"anna", "Lato2026!"}, {"celina", "qwerty124"}, {"darek", "Kot+Pies+Rower+Chmura-77"}, {"filip", "x9$Gv!r2#Lq8@Tz"}, {"anna", "Lato2026!"}};
        for (String[] a : attempts) {
            String stored = migrated.get(a[0]);
            boolean ok = dpe.matches(a[1], stored);
            boolean up = ok && dpe.upgradeEncoding(stored);
            if (up) migrated.put(a[0], dpe.encode(a[1]));
            logins.append(a[0]).append(": ").append(ok ? "OK" : "odrzucone").append(up ? ", zaktualizowano do {argon2}" : "").append(";");
        }
        put("logins", logins.toString());
        StringBuilder state = new StringBuilder();
        migrated.forEach((u, h) -> state.append(u).append(" ").append(h, 0, h.indexOf('}') + 1).append(";"));
        put("state", state.toString());
        put("legacy_left", migrated.values().stream().filter(h -> h.startsWith("{sha256}")).count());

        // --- bcrypt i 72 bajty
        String p72 = "a".repeat(72), p80 = p72 + "XXXXXXXX";
        try { String h = new BCryptPasswordEncoder().encode(p80); put("bcrypt72", "zakodowano > 72 B"); }
        catch (IllegalArgumentException e) { put("bcrypt72", e.getMessage()); }
        put("bcrypt72_len_utf8", "Łódź-hasło".getBytes(StandardCharsets.UTF_8).length);

        // --- wyliczanie kont przez czas: nieistniejący użytkownik bez i z „dummy hash”
        String dummy = argon.encode("dummy-nie-uzywane");
        long[] tm = new long[4];
        for (int r = 0; r < 4; r++) {
            long s0 = System.nanoTime();
            switch (r) {
                case 0 -> dpe.matches("zle-haslo", migrated.get("anna"));               // istnieje, złe hasło
                case 1 -> { String h = migrated.get("nieistnieje"); if (h != null) dpe.matches("x", h); }  // brak konta, natychmiastowa odpowiedź
                case 2 -> { String h = migrated.getOrDefault("nieistnieje", "{argon2}" + dummy); dpe.matches("x", h); }  // brak konta z dummy hash
                default -> dpe.matches("Lato2026!", migrated.get("anna"));
            }
            tm[r] = (System.nanoTime() - s0) / 1000;
        }
        put("enum_existing_us", tm[0]); put("enum_missing_us", tm[1]); put("enum_missing_dummy_us", tm[2]);
        put("java", System.getProperty("java.version"));
        if (args.length > 0 && args[0].equals("--json")) {
            StringBuilder sb = new StringBuilder("{");
            OUT.forEach((k, v) -> sb.append(q(k)).append(":").append(v).append(","));
            sb.setLength(sb.length() - 1);
            System.out.println(sb.append("}"));
        } else { OUT.forEach((k, v) -> System.out.println(k + " = " + v)); System.out.println("RESULT: OK"); }
        System.exit(0);
    }
}
