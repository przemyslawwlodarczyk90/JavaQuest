import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.stream.*;

/**
 * Lab 40/11: mały serwis działa w dwóch wersjach: STARY i UTWARDZONY. Ten sam zestaw ośmiu prób i pięciu zwykłych
 * czynności trafia do obu. Reguły czytają dziennik, a na końcu odcinamy przejętą sesję.
 * Uruchomienie: java -Dstdout.encoding=UTF-8 Capstone.java [--json]
 * Serwis słucha tylko na 127.0.0.1. Dane, konta i „sekret” są wymyślone. Czas zdarzeń jest sztuczny.
 */
public class Capstone {
    record Konto(String haslo, String firma, String rola, String klucz) {}
    record Sesja(String login, String urzadzenie) {}
    record Zdarzenie(long s, String ip, String login, String co, String cel, int wynik, String urzadzenie) {}
    record Alarm(long s, String regula, String opis) {}

    static final long START = Instant.parse("2027-02-10T08:00:00Z").getEpochSecond();

    static class Serwis implements AutoCloseable {
        final boolean nowy; final HttpServer http; final AtomicLong zegar = new AtomicLong();
        final Map<String, Konto> konta = new LinkedHashMap<>(); final Map<String, Sesja> sesje = new ConcurrentHashMap<>();
        final List<Zdarzenie> dziennik = new CopyOnWriteArrayList<>(); final StringBuffer tekst = new StringBuffer();
        final Map<String, Integer> zle = new ConcurrentHashMap<>(), eksporty = new ConcurrentHashMap<>();
        int nr;

        Serwis(boolean nowy) throws Exception {
            this.nowy = nowy;
            for (int i = 0; i < 30; i++) konta.put("os" + i, new Konto(i == 17 ? "Lato2027!" : "dlugie-haslo-" + i, i % 2 == 0 ? "ALFA" : "BETA", i == 0 ? "ADMIN" : "USER", "klucz-" + i));
            http = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
            http.createContext("/", x -> { try (x) { obsluz(x); } });
            http.setExecutor(Executors.newVirtualThreadPerTaskExecutor()); http.start();
        }
        void obsluz(HttpExchange x) throws java.io.IOException {
            var q = new HashMap<String, String>();
            String surowe = x.getRequestURI().getRawQuery();
            if (surowe != null) for (String p : surowe.split("&")) { var a = p.split("=", 2); q.put(a[0], URLDecoder.decode(a.length > 1 ? a[1] : "", StandardCharsets.UTF_8)); }
            String ip = x.getRequestHeaders().getFirst("X-Lab-Ip"), urz = x.getRequestHeaders().getFirst("X-Klucz"), tok = x.getRequestHeaders().getFirst("Authorization");
            String sc = x.getRequestURI().getPath(), cel = q.getOrDefault("firma", q.getOrDefault("nazwa", "")), login = q.getOrDefault("login", "-"), tresc = "";
            int w = 404;
            Sesja s = tok == null ? null : sesje.get(tok);
            if (s != null) login = s.login();
            if (sc.equals("/login")) {
                Konto k = konta.get(login);
                boolean haslo = k != null && k.haslo().equals(q.get("haslo")), drugi = k != null && k.klucz().equals(urz);
                if (nowy && zle.getOrDefault(ip, 0) >= 10) w = 429;
                else if (haslo && (!nowy || drugi)) { w = 200; tresc = "T" + (++nr) + "-" + login; sesje.put(tresc, new Sesja(login, urz)); }
                else { w = 401; zle.merge(ip, 1, Integer::sum); }
            } else if (sc.equals("/debug")) { if (!nowy) { w = 200; tresc = "SEKRET-BAZY"; } }
            else if (s == null || nowy && !s.urzadzenie().equals(urz)) w = 401;
            else if (sc.equals("/eksport")) {
                Konto k = konta.get(s.login()); int ile = eksporty.merge(s.login(), 1, Integer::sum);
                w = nowy && !k.firma().equals(cel) ? 404 : nowy && ile > 20 ? 429 : 200; tresc = w == 200 ? "umowy " + cel : "";
            } else if (sc.equals("/admin")) w = nowy && !konta.get(s.login()).rola().equals("ADMIN") ? 403 : 200;
            else if (sc.equals("/plik")) {
                boolean zla = !Set.of("regulamin.txt", "pomoc.txt").contains(cel);
                w = nowy && zla ? 400 : cel.contains("..") ? 200 : zla ? 404 : 200; tresc = w != 200 ? "" : cel.contains("..") ? "SEKRET-PLIK" : "tekst";
            } else if (sc.equals("/uwaga")) w = 200;
            var z = new Zdarzenie(START + zegar.get(), ip, login, sc, cel, w, urz == null ? "-" : urz);
            dziennik.add(z);
            String uw = q.getOrDefault("tekst", "");
            tekst.append(nowy ? "{\"s\":" + z.s() + ",\"co\":\"" + sc + "\",\"tekst\":\"" + uw.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\"}\n" : z.s() + " " + sc + " " + uw + "\n");
            byte[] b = tresc.getBytes(StandardCharsets.UTF_8);
            x.sendResponseHeaders(w, b.length == 0 ? -1 : b.length); if (b.length > 0) x.getResponseBody().write(b);
        }
        @Override public void close() { http.stop(0); }
    }

    record Odp(int kod, String tresc) {}
    static final HttpClient KLIENT = HttpClient.newHttpClient();
    static Odp idz(Serwis s, long sekunda, String ip, String urz, String token, String sciezka) throws Exception {
        s.zegar.set(sekunda);
        var r = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + s.http.getAddress().getPort() + sciezka)).header("X-Lab-Ip", ip);
        if (urz != null) r.header("X-Klucz", urz);
        if (token != null) r.header("Authorization", token);
        var o = KLIENT.send(r.build(), HttpResponse.BodyHandlers.ofString());
        return new Odp(o.statusCode(), o.body());
    }

    /** reguły czytają tylko dziennik zdarzeń */
    static List<Alarm> wykryj(List<Zdarzenie> d) {
        var a = new ArrayList<Alarm>(); var byly = new HashSet<String>();
        for (int i = 0; i < d.size(); i++) {
            var z = d.get(i); var okno = d.subList(0, i + 1).stream().filter(x -> x.s() > z.s() - 300).toList();
            long kont = okno.stream().filter(x -> x.co().equals("/login") && x.wynik() != 200 && x.ip().equals(z.ip())).map(Zdarzenie::login).distinct().count();
            if (kont >= 10 && byly.add("spray" + z.ip())) a.add(new Alarm(z.s(), "jedno źródło, wiele kont", z.ip()));
            if (z.co().equals("/eksport") && z.wynik() == 404 && byly.add("obca" + z.login())) a.add(new Alarm(z.s(), "próba danych innej firmy", z.login()));
            if (!z.co().equals("/login") && z.wynik() == 401 && !z.login().equals("-") && byly.add("sesja" + z.login())) a.add(new Alarm(z.s(), "sesja z innym kluczem", z.login()));
            long eks = okno.stream().filter(x -> x.co().equals("/eksport") && x.login().equals(z.login())).count();
            if (eks > 20 && byly.add("eks" + z.login())) a.add(new Alarm(z.s(), "dużo eksportów", z.login()));
        }
        return a;
    }

    static Map<String, Object> proba(boolean nowy) throws Exception {
        try (var s = new Serwis(nowy)) {
            var w = new LinkedHashMap<String, Object>(); var ataki = new LinkedHashMap<String, Boolean>(); // true = atak się udał
            String zly = "203.0.113.66";
            // zwykła praca
            int ok = 0;
            var ala = idz(s, 10, "10.0.0.2", "klucz-2", null, "/login?login=os2&haslo=dlugie-haslo-2"); ok += ala.kod() == 200 ? 1 : 0;
            ok += idz(s, 20, "10.0.0.2", "klucz-2", ala.tresc(), "/eksport?firma=ALFA").kod() == 200 ? 1 : 0;
            ok += idz(s, 30, "10.0.0.2", "klucz-2", ala.tresc(), "/plik?nazwa=regulamin.txt").kod() == 200 ? 1 : 0;
            ok += idz(s, 40, "10.0.0.2", "klucz-2", ala.tresc(), "/uwaga?tekst=Dziekuje").kod() == 200 ? 1 : 0;
            var adm = idz(s, 50, "10.0.0.9", "klucz-0", null, "/login?login=os0&haslo=dlugie-haslo-0");
            ok += idz(s, 60, "10.0.0.9", "klucz-0", adm.tresc(), "/admin").kod() == 200 ? 1 : 0;
            w.put("zwykla_praca", ok);
            // 1. jedno hasło na 30 kontach
            String wejscie = null; int zatrz = 0;
            for (int i = 0; i < 30; i++) { var o = idz(s, 100 + i * 4, zly, null, null, "/login?login=os" + i + "&haslo=Lato2027!"); if (o.kod() == 200) wejscie = o.tresc(); if (o.kod() == 429) zatrz++; }
            ataki.put("jedno hasło na 30 kontach", wejscie != null); w.put("prob_429", zatrz);
            // 2. skradziona sesja użyta z innego urządzenia
            ataki.put("skradziona sesja", idz(s, 240, zly, "obcy", ala.tresc(), "/uwaga?tekst=x").kod() == 200);
            String t = ala.tresc(), k = "klucz-2";             // dalej działa osoba z własnym kontem firmy ALFA
            ataki.put("eksport danych innej firmy", idz(s, 250, zly, k, t, "/eksport?firma=BETA").kod() == 200);
            ataki.put("panel administratora", idz(s, 260, zly, k, t, "/admin").kod() == 200);
            ataki.put("odczyt pliku przez ../", idz(s, 270, zly, k, t, "/plik?nazwa=..%2Fsekret.txt").tresc().contains("SEKRET"));
            ataki.put("strona diagnostyczna z sekretem", idz(s, 280, zly, null, null, "/debug").tresc().contains("SEKRET"));
            idz(s, 290, zly, k, t, "/uwaga?tekst=x%0A" + (START + 290) + "%20%2Fadmin%20wpis");
            ataki.put("fałszywy wpis w dzienniku", s.tekst.toString().lines().anyMatch(l -> l.equals((START + 290) + " /admin wpis")));
            int eks = 0; for (int i = 0; i < 60; i++) eks += idz(s, 300 + i, zly, k, t, "/eksport?firma=ALFA").kod() == 200 ? 1 : 0;
            ataki.put("60 eksportów w minutę", eks == 60); w.put("udanych_eksportow", eks);
            w.put("ataki", ataki); w.put("udane", ataki.values().stream().filter(b -> b).count());
            var al = wykryj(s.dziennik); w.put("alarmy", al.stream().map(x -> List.of(x.s() - START, x.regula(), x.opis())).toList());
            w.put("od_ataku_do_alarmu_s", al.isEmpty() ? -1 : al.getFirst().s() - START - 100);
            // powstrzymanie: koniec sesji konta, próba po odcięciu
            s.sesje.values().removeIf(x -> x.login().equals("os2")); w.put("po_odcieciu", idz(s, 420, zly, k, t, "/eksport?firma=ALFA").kod());
            w.put("admin_nadal_dziala", idz(s, 430, "10.0.0.9", "klucz-0", adm.tresc(), "/admin").kod());
            w.put("zdarzen", s.dziennik.size());
            return w;
        }
    }

    static String json(Object o) {
        return switch (o) {
            case Map<?, ?> m -> m.entrySet().stream().map(e -> json(e.getKey()) + ":" + json(e.getValue())).collect(Collectors.joining(",", "{", "}"));
            case Collection<?> c -> c.stream().map(Capstone::json).collect(Collectors.joining(",", "[", "]"));
            case Number n -> n.toString(); case Boolean b -> b.toString();
            default -> "\"" + o.toString().replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
        };
    }

    public static void main(String[] a) throws Exception {
        var w = new LinkedHashMap<String, Object>(); w.put("stary", proba(false)); w.put("nowy", proba(true));
        System.out.println(json(w)); System.exit(0);
    }
}
