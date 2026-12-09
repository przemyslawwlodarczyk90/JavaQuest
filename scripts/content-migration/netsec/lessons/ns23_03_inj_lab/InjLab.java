import java.io.ByteArrayOutputStream;
import java.sql.*;
import java.util.*;
import java.util.regex.Pattern;

/**
 * Lab 23/03: wstrzyknięcia SQL, komend i filtrów LDAP. Każda funkcja ma wersję podatną (konkatenacja) i poprawioną
 * (parametry, allow-listy, typy, ProcessBuilder z listą argumentów, escapowanie RFC 4515). Testy regresji wysyłają
 * zwykłe dane (funkcja musi działać) i ładunki testowe (nadużycie musi się nie udać). Podatna wersja jest też
 * uruchamiana na koncie z minimalnymi uprawnieniami, by pokazać ograniczenie skutków.
 * Uruchom w kontenerze z siecią do bazy: java -cp libs/postgresql.jar InjLab.java URL   (wynik: JSON)
 */
public class InjLab {
    static String url;

    static Connection conn(String user, String pass) throws SQLException {
        return DriverManager.getConnection(url, user, pass);
    }

    // ---------- wersje podatne ----------
    static List<String> findByEmailBad(Connection c, String email) throws SQLException {
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT id, email FROM customers WHERE email = '" + email + "'")) {
            List<String> l = new ArrayList<>();
            while (r.next()) l.add(r.getString(2));
            return l;
        }
    }

    static List<String> searchBad(Connection c, String q) throws SQLException {
        try (Statement s = c.createStatement();
             ResultSet r = s.executeQuery("SELECT id, name, email FROM customers WHERE name LIKE '%" + q + "%' ORDER BY id")) {
            List<String> l = new ArrayList<>();
            while (r.next()) l.add(r.getString(2) + "|" + r.getString(3));
            return l;
        }
    }

    static List<Integer> ordersSortedBad(Connection c, String sort) throws SQLException {
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT id FROM orders ORDER BY " + sort)) {
            List<Integer> l = new ArrayList<>();
            while (r.next()) l.add(r.getInt(1));
            return l;
        }
    }

    static String customerBad(Connection c, String id) throws SQLException {
        try (Statement s = c.createStatement()) {
            s.execute("SELECT name FROM customers WHERE id = " + id);
            ResultSet r = s.getResultSet();
            return r != null && r.next() ? r.getString(1) : "";
        }
    }

    static String pingBad(String host) throws Exception {
        return run(new ProcessBuilder("sh", "-c", "ping -c 1 -W 1 " + host));
    }

    static String ldapFilterBad(String login) {
        return "(&(uid=" + login + ")(objectClass=person))";
    }

    // ---------- wersje poprawione ----------
    static List<String> findByEmailGood(Connection c, String email) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT id, email FROM customers WHERE email = ?")) {
            p.setString(1, email);
            try (ResultSet r = p.executeQuery()) {
                List<String> l = new ArrayList<>();
                while (r.next()) l.add(r.getString(2));
                return l;
            }
        }
    }

    static List<String> searchGood(Connection c, String q) throws SQLException {
        String esc = q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_"); // znaki LIKE też są danymi
        try (PreparedStatement p = c.prepareStatement("SELECT id, name, email FROM customers WHERE name LIKE ? ESCAPE '\\' ORDER BY id")) {
            p.setString(1, "%" + esc + "%");
            try (ResultSet r = p.executeQuery()) {
                List<String> l = new ArrayList<>();
                while (r.next()) l.add(r.getString(2) + "|" + r.getString(3));
                return l;
            }
        }
    }

    static final Map<String, String> SORT = Map.of("id", "id", "total", "total", "-total", "total DESC", "status", "status, id");

    static List<Integer> ordersSortedGood(Connection c, String sort) throws SQLException {
        String col = SORT.get(sort); // identyfikatorów nie da się parametryzować — allow-lista
        if (col == null) throw new IllegalArgumentException("400 niedozwolone sortowanie");
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT id FROM orders ORDER BY " + col)) {
            List<Integer> l = new ArrayList<>();
            while (r.next()) l.add(r.getInt(1));
            return l;
        }
    }

    static String customerGood(Connection c, String id) throws SQLException {
        long v = Long.parseLong(id); // typ zamiast tekstu: NumberFormatException → 400
        try (PreparedStatement p = c.prepareStatement("SELECT name FROM customers WHERE id = ?")) {
            p.setLong(1, v);
            try (ResultSet r = p.executeQuery()) {
                return r.next() ? r.getString(1) : "";
            }
        }
    }

    static final Pattern HOST = Pattern.compile("^[A-Za-z0-9.-]{1,253}$");

    static String pingGood(String host) throws Exception {
        if (!HOST.matcher(host).matches() || host.startsWith("-")) throw new IllegalArgumentException("400 niepoprawny host");
        return run(new ProcessBuilder("ping", "-c", "1", "-W", "1", host)); // bez powłoki, argumenty osobno
    }

    static String ldapEscape(String s) { // RFC 4515
        StringBuilder b = new StringBuilder();
        for (char ch : s.toCharArray()) {
            switch (ch) {
                case '\\' -> b.append("\\5c");
                case '*' -> b.append("\\2a");
                case '(' -> b.append("\\28");
                case ')' -> b.append("\\29");
                case '\0' -> b.append("\\00");
                default -> b.append(ch);
            }
        }
        return b.toString();
    }

    static String ldapFilterGood(String login) {
        return "(&(uid=" + ldapEscape(login) + ")(objectClass=person))";
    }

    static String run(ProcessBuilder pb) throws Exception {
        pb.redirectErrorStream(true);
        Process p = pb.start();
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        p.getInputStream().transferTo(o);
        p.waitFor();
        return o.toString();
    }

    // ---------- testy ----------
    interface Check { Object run() throws Exception; }

    static Map<String, Object> t(String id, String what, String variant, Check c, java.util.function.Predicate<Object> abused) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("test", what);
        m.put("wariant", variant);
        try {
            Object r = c.run();
            m.put("wynik", String.valueOf(r).replace("\n", " ").replace("\"", "'").strip());
            m.put("naduzycie", abused.test(r));
            m.put("blad", "");
        } catch (Exception e) {
            String msg = String.valueOf(e.getMessage()).split("\n")[0].replace("\"", "'");
            m.put("wynik", "");
            m.put("naduzycie", false);
            m.put("blad", e.getClass().getSimpleName() + ": " + msg);
        }
        return m;
    }

    static String admin(Connection c) throws SQLException {
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT role FROM customers WHERE id = 2")) {
            r.next();
            return r.getString(1);
        }
    }

    public static void main(String[] a) throws Exception {
        url = a[0];
        List<Map<String, Object>> out = new ArrayList<>();
        String pTaut = "x' OR '1'='1";
        String pUnion = "zzz%' UNION SELECT id, login, password_hash FROM users --";
        String caseTrue = "(CASE WHEN (SELECT substr(password_hash,1,4) FROM users WHERE login='admin')='$2a$' THEN total ELSE -total END)";
        String caseFalse = "(CASE WHEN (SELECT substr(password_hash,1,4) FROM users WHERE login='admin')='$2b$' THEN total ELSE -total END)";
        String pStack = "1; UPDATE customers SET role='ADMIN' WHERE id=2";
        String pCmd = "127.0.0.1; id";
        String pLdap = "*)(uid=*))(|(uid=*";
        try (Connection full = conn("app_full", "lab-full"); Connection least = conn("app_least", "lab-least")) {
            for (var e : List.of(Map.entry("podatny (app_full)", full), Map.entry("podatny (app_least)", least))) {
                String v = e.getKey();
                Connection c = e.getValue();
                out.add(t("S0", "zwykłe wyszukanie e-mail", v, () -> findByEmailBad(c, "jan.kowalski@example.test"), r -> false));
                out.add(t("S5", "sonda: sam apostrof", v, () -> findByEmailBad(c, "x'"), r -> false));
                out.add(t("S1", "tautologia ' OR '1'='1", v, () -> findByEmailBad(c, pTaut), r -> ((List<?>) r).size() > 1));
                out.add(t("S2", "UNION z tabelą users", v, () -> searchBad(c, pUnion), r -> r.toString().contains("$2a$")));
                out.add(t("S3", "ORDER BY z warunkiem (prawda vs fałsz)", v,
                        () -> ordersSortedBad(c, caseTrue) + " vs " + ordersSortedBad(c, caseFalse), r -> {
                            String[] x = r.toString().split(" vs ");
                            return !x[0].equals(x[1]);
                        }));
                out.add(t("S4", "zapytanie łańcuchowe ; UPDATE", v, () -> customerBad(c, pStack) + " | rola klienta 2: " + admin(full),
                        r -> r.toString().endsWith("ADMIN")));
                try (Statement s = full.createStatement()) { s.execute("UPDATE customers SET role='USER' WHERE id=2"); }
            }
            String v = "poprawiony (app_least)";
            out.add(t("S0", "zwykłe wyszukanie e-mail", v, () -> findByEmailGood(least, "jan.kowalski@example.test"), r -> false));
            out.add(t("S5", "sonda: sam apostrof", v, () -> findByEmailGood(least, "x'"), r -> false));
            out.add(t("S1", "tautologia ' OR '1'='1", v, () -> findByEmailGood(least, pTaut), r -> ((List<?>) r).size() > 1));
            out.add(t("S2", "UNION z tabelą users", v, () -> searchGood(least, pUnion), r -> r.toString().contains("$2a$")));
            out.add(t("S2b", "zwykłe wyszukanie „Kowal”", v, () -> searchGood(least, "Kowal"), r -> false));
            out.add(t("S3", "ORDER BY z warunkiem (prawda vs fałsz)", v, () -> ordersSortedGood(least, caseTrue), r -> true));
            out.add(t("S3b", "zwykłe sortowanie -total", v, () -> ordersSortedGood(least, "-total"), r -> false));
            out.add(t("S4", "zapytanie łańcuchowe ; UPDATE", v, () -> customerGood(least, pStack), r -> true));
            out.add(t("S4b", "zwykły klient id=2", v, () -> customerGood(least, "2"), r -> false));
        }
        out.add(t("C0", "ping 127.0.0.1", "podatny", () -> pingBad("127.0.0.1").contains("1 packets received"), r -> false));
        out.add(t("C1", "ping z ładunkiem ; id", "podatny", () -> pingBad(pCmd), r -> r.toString().contains("uid=")));
        out.add(t("C0", "ping 127.0.0.1", "poprawiony", () -> pingGood("127.0.0.1").contains("1 packets received"), r -> false));
        out.add(t("C1", "ping z ładunkiem ; id", "poprawiony", () -> pingGood(pCmd), r -> r.toString().contains("uid=")));
        out.add(t("L1", "filtr LDAP z ładunkiem", "podatny", () -> ldapFilterBad(pLdap), r -> r.toString().contains("(|(uid=*")));
        out.add(t("L1", "filtr LDAP z ładunkiem", "poprawiony", () -> ldapFilterGood(pLdap), r -> r.toString().contains("(|(uid=*")));
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < out.size(); i++) {
            sb.append(i > 0 ? "," : "").append('{');
            int j = 0;
            for (var kv : out.get(i).entrySet()) {
                Object val = kv.getValue();
                sb.append(j++ > 0 ? "," : "").append('"').append(kv.getKey()).append("\":")
                  .append(val instanceof Boolean ? val.toString() : "\"" + val.toString().replace("\\", "\\\\") + "\"");
            }
            sb.append('}');
        }
        System.out.println(sb.append(']'));
        System.exit(0);
    }
}
