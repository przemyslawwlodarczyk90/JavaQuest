import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLDecoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Lab 23/02: przypadki nadużyć procesu „zamówienie z kuponem”. Dwie implementacje sklepu (naiwna i bezpieczna)
 * za tym samym API HTTP (com.sun.net.httpserver, wątki wirtualne). Każdy przypadek nadużycia jest testem: wysyła
 * żądania i sprawdza, czy sklep pozwolił na nadużycie. Kontrola: zwykłe zamówienie musi przejść w obu wersjach.
 * Uruchom: java AbuseLab.java [--json]   (JDK 21+; tylko localhost)
 */
public class AbuseLab {
    record Line(String item, int qty, long priceGr) {}

    static final class Order {
        final List<Line> lines = new ArrayList<>();
        final List<String> coupons = new ArrayList<>();
        String state = "NEW"; // NEW -> PAID -> CONFIRMED
    }

    static final Map<String, Long> CATALOG = Map.of("kubek", 3900L, "koszulka", 7900L, "plakat", 2500L);

    interface Shop {
        String add(String user, String item, int qty, long clientPriceGr);
        String coupon(String user, String code);
        String pay(String user);
        String confirm(String user);
        String useReset(String user, String token);
        long total(String user);
    }

    /** Wersja „jak z pierwszego sprintu”: ufa klientowi, sprawdza i zapisuje w dwóch krokach. */
    static final class NaiveShop implements Shop {
        final Map<String, Order> orders = new ConcurrentHashMap<>();
        final Map<String, Integer> couponUses = new ConcurrentHashMap<>(Map.of("JEDNORAZOWY-50", 0));
        final Map<String, Long> couponValue = Map.of("JEDNORAZOWY-50", 5000L, "RABAT10", 1000L, "RABAT20", 2000L, "LATO-0137", 3000L);
        final Map<String, Boolean> resetTokens = new ConcurrentHashMap<>(Map.of("tok-abc", true));

        Order o(String u) { return orders.computeIfAbsent(u, k -> new Order()); }

        public String add(String u, String item, int qty, long clientPrice) {
            o(u).lines.add(new Line(item, qty, clientPrice)); // cena z formularza, ilość bez kontroli
            return "ok";
        }

        public String coupon(String u, String code) {
            Long v = couponValue.get(code);
            if (v == null) return "nieznany";
            Integer used = couponUses.get(code);
            if (used != null && used >= 1) return "wykorzystany";
            sleep(5); // zapytanie do bazy między sprawdzeniem a zapisem
            if (used != null) couponUses.merge(code, 1, Integer::sum);
            o(u).coupons.add(code);
            return "ok";
        }

        public String pay(String u) { o(u).state = "PAID"; return "ok"; }

        public String confirm(String u) { o(u).state = "CONFIRMED"; return "ok"; } // brak sprawdzenia płatności

        public String useReset(String u, String t) { return resetTokens.containsKey(t) ? "ok" : "zly"; } // token wielokrotnego użytku

        public long total(String u) {
            Order o = o(u);
            int sum = 0; // int: przepełnienie przy dużych ilościach
            for (Line l : o.lines) sum += (int) l.priceGr * l.qty;
            for (String c : o.coupons) sum -= couponValue.get(c);
            return sum;
        }
    }

    /** Wersja po przeglądzie projektu: serwer liczy cenę, stan jest maszyną stanów, kupon jest zużywany atomowo. */
    static final class SecureShop implements Shop {
        final Map<String, Order> orders = new ConcurrentHashMap<>();
        final Set<String> singleUse = ConcurrentHashMap.newKeySet();
        final Map<String, Long> couponValue = Map.of("JEDNORAZOWY-50", 5000L, "RABAT10", 1000L, "RABAT20", 2000L, "LATO-0137", 3000L);
        final Map<String, Long> resetTokens = new ConcurrentHashMap<>(Map.of("tok-abc", System.currentTimeMillis() + 900_000));
        final Map<String, AtomicInteger> couponAttempts = new ConcurrentHashMap<>();

        SecureShop() { singleUse.add("JEDNORAZOWY-50"); }

        Order o(String u) { return orders.computeIfAbsent(u, k -> new Order()); }

        public String add(String u, String item, int qty, long ignoredClientPrice) {
            Long price = CATALOG.get(item);
            if (price == null) return "nieznany towar";
            if (qty < 1 || qty > 99) return "ilosc poza zakresem";
            Order o = o(u);
            synchronized (o) {
                if (!o.state.equals("NEW")) return "zamowienie zamkniete";
                o.lines.add(new Line(item, qty, price));
            }
            return "ok";
        }

        public String coupon(String u, String code) {
            if (couponAttempts.computeIfAbsent(u, k -> new AtomicInteger()).incrementAndGet() > 5) return "limit prob";
            Long v = couponValue.get(code);
            if (v == null) return "nieznany";
            Order o = o(u);
            synchronized (o) {
                if (!o.coupons.isEmpty()) return "jeden kupon na zamowienie";
                if (code.startsWith("JEDNORAZOWY") && !singleUse.remove(code)) return "wykorzystany"; // atomowe zużycie
                sleep(5);
                o.coupons.add(code);
            }
            return "ok";
        }

        public String pay(String u) {
            Order o = o(u);
            synchronized (o) {
                if (!o.state.equals("NEW") || total(u) <= 0) return "stan";
                o.state = "PAID";
            }
            return "ok";
        }

        public String confirm(String u) {
            Order o = o(u);
            synchronized (o) {
                if (!o.state.equals("PAID")) return "brak platnosci";
                o.state = "CONFIRMED";
            }
            return "ok";
        }

        public String useReset(String u, String t) {
            Long exp = resetTokens.remove(t); // jednorazowy
            return exp != null && exp > System.currentTimeMillis() ? "ok" : "zly";
        }

        public long total(String u) {
            Order o = o(u);
            long sum = 0;
            for (Line l : o.lines) sum = Math.addExact(sum, Math.multiplyExact(l.priceGr, (long) l.qty));
            for (String c : o.coupons) sum -= couponValue.get(c);
            return Math.max(sum, 0); // kupon nie tworzy kwoty ujemnej
        }
    }

    static void sleep(int ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static Map<String, String> query(HttpExchange ex) {
        Map<String, String> m = new HashMap<>();
        String q = ex.getRequestURI().getRawQuery();
        if (q != null) for (String p : q.split("&")) {
            String[] kv = p.split("=", 2);
            m.put(kv[0], kv.length > 1 ? URLDecoder.decode(kv[1], StandardCharsets.UTF_8) : "");
        }
        return m;
    }

    static HttpServer serve(Shop shop) throws IOException {
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 200);
        s.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        s.createContext("/", ex -> {
            Map<String, String> q = query(ex);
            String u = ex.getRequestHeaders().getFirst("X-User");
            String r;
            try {
                r = switch (ex.getRequestURI().getPath()) {
                    case "/cart/add" -> shop.add(u, q.get("item"), Integer.parseInt(q.get("qty")), Long.parseLong(q.getOrDefault("price", "0")));
                    case "/coupon" -> shop.coupon(u, q.get("code"));
                    case "/pay" -> shop.pay(u);
                    case "/confirm" -> shop.confirm(u);
                    case "/reset" -> shop.useReset(u, q.get("token"));
                    case "/total" -> String.valueOf(shop.total(u));
                    default -> "404";
                };
            } catch (ArithmeticException e) {
                r = "blad arytmetyczny";
            }
            byte[] b = r.getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(r.equals("ok") || r.matches("-?\\d+") ? 200 : 409, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        s.start();
        return s;
    }

    static final HttpClient HC = HttpClient.newBuilder().executor(Executors.newVirtualThreadPerTaskExecutor()).build();

    static String call(int port, String user, String pathQuery) {
        try {
            HttpRequest rq = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + pathQuery))
                    .header("X-User", user).POST(HttpRequest.BodyPublishers.noBody()).build();
            return HC.send(rq, HttpResponse.BodyHandlers.ofString()).body();
        } catch (Exception e) {
            return "wyjatek " + e.getClass().getSimpleName();
        }
    }

    /** Przypadki nadużyć: zwracają mapę z wynikiem i szczegółem. „naduzycie” = true, gdy sklep na nie pozwolił. */
    static List<Map<String, Object>> run(int port) throws Exception {
        List<Map<String, Object>> res = new ArrayList<>();
        // kontrola: zwykłe zamówienie
        call(port, "ola", "/cart/add?item=kubek&qty=2&price=3900");
        String c0 = call(port, "ola", "/coupon?code=RABAT10");
        String p0 = call(port, "ola", "/pay");
        String f0 = call(port, "ola", "/confirm");
        res.add(Map.of("id", "K0", "nazwa", "zwykłe zamówienie (kontrola)", "naduzycie", false,
                "dziala", c0.equals("ok") && p0.equals("ok") && f0.equals("ok"), "szczegol", "suma " + call(port, "ola", "/total") + " gr"));
        // N1: wyścig przy kuponie jednorazowym — 30 klientów naraz
        List<Callable<String>> tasks = new ArrayList<>();
        for (int i = 0; i < 30; i++) {
            String u = "klient" + i;
            call(port, u, "/cart/add?item=koszulka&qty=1&price=7900");
            tasks.add(() -> call(port, u, "/coupon?code=JEDNORAZOWY-50"));
        }
        int ok = 0;
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (Future<String> f : ex.invokeAll(tasks)) if (f.get().equals("ok")) ok++;
        }
        res.add(Map.of("id", "N1", "nazwa", "kupon jednorazowy użyty równolegle", "naduzycie", ok > 1, "szczegol", "udanych użyć: " + ok + " z 30"));
        // N2: ujemna ilość
        call(port, "n2", "/cart/add?item=koszulka&qty=1&price=7900");
        String a2 = call(port, "n2", "/cart/add?item=plakat&qty=-3&price=2500");
        long t2 = Long.parseLong(call(port, "n2", "/total"));
        res.add(Map.of("id", "N2", "nazwa", "ujemna ilość obniża sumę", "naduzycie", a2.equals("ok") && t2 < 7900, "szczegol", "dodanie: " + a2 + ", suma " + t2 + " gr"));
        // N3: cena z formularza
        String a3 = call(port, "n3", "/cart/add?item=koszulka&qty=1&price=1");
        long t3 = Long.parseLong(call(port, "n3", "/total"));
        res.add(Map.of("id", "N3", "nazwa", "cena podana przez klienta", "naduzycie", t3 < 7900, "szczegol", "suma " + t3 + " gr (cena katalogowa 7900 gr)"));
        // N4: pominięcie płatności
        call(port, "n4", "/cart/add?item=kubek&qty=1&price=3900");
        String f4 = call(port, "n4", "/confirm");
        res.add(Map.of("id", "N4", "nazwa", "potwierdzenie bez płatności", "naduzycie", f4.equals("ok"), "szczegol", "confirm: " + f4));
        // N5: łączenie kuponów
        call(port, "n5", "/cart/add?item=koszulka&qty=1&price=7900");
        String k1 = call(port, "n5", "/coupon?code=RABAT10"), k2 = call(port, "n5", "/coupon?code=RABAT20");
        res.add(Map.of("id", "N5", "nazwa", "dwa kupony na jedno zamówienie", "naduzycie", k1.equals("ok") && k2.equals("ok"),
                "szczegol", "RABAT10: " + k1 + ", RABAT20: " + k2 + ", suma " + call(port, "n5", "/total") + " gr"));
        // N6: przepełnienie
        String a6 = call(port, "n6", "/cart/add?item=koszulka&qty=300000&price=7900");
        String t6 = call(port, "n6", "/total");
        boolean ab6 = a6.equals("ok") && t6.matches("-?\\d+") && Long.parseLong(t6) != 7900L * 300000;
        res.add(Map.of("id", "N6", "nazwa", "przepełnienie sumy (300 000 szt.)", "naduzycie", ab6, "szczegol", "dodanie: " + a6 + ", suma: " + t6 + " (oczekiwane " + (7900L * 300000) + " albo odmowa)"));
        // N7: token resetu użyty dwa razy
        String r1 = call(port, "n7", "/reset?token=tok-abc"), r2 = call(port, "n7", "/reset?token=tok-abc");
        res.add(Map.of("id", "N7", "nazwa", "token resetu hasła użyty ponownie", "naduzycie", r1.equals("ok") && r2.equals("ok"), "szczegol", "1: " + r1 + ", 2: " + r2));
        // N8: zgadywanie kodów kuponów
        call(port, "n8", "/cart/add?item=kubek&qty=1&price=3900");
        int tries = 0;
        String found = "";
        for (int i = 0; i < 200; i++) {
            tries++;
            String code = String.format("LATO-%04d", i);
            String r = call(port, "n8", "/coupon?code=" + code);
            if (r.equals("ok")) { found = code; break; }
            if (r.equals("limit prob")) break;
        }
        res.add(Map.of("id", "N8", "nazwa", "zgadywanie kodów kuponów", "naduzycie", !found.isEmpty(), "szczegol", "prób: " + tries + (found.isEmpty() ? ", kod nieznaleziony" : ", znaleziony " + found)));
        return res;
    }

    public static void main(String[] args) throws Exception {
        Map<String, Object> out = new LinkedHashMap<>();
        for (var e : List.of(Map.entry("naiwny", (Shop) new NaiveShop()), Map.entry("bezpieczny", (Shop) new SecureShop()))) {
            HttpServer s = serve(e.getValue());
            out.put(e.getKey(), run(s.getAddress().getPort()));
            s.stop(0);
        }
        StringBuilder sb = new StringBuilder("{");
        for (var e : out.entrySet()) {
            sb.append('"').append(e.getKey()).append("\":[");
            @SuppressWarnings("unchecked") List<Map<String, Object>> l = (List<Map<String, Object>>) e.getValue();
            for (int i = 0; i < l.size(); i++) {
                sb.append(i > 0 ? "," : "").append('{');
                int j = 0;
                for (var kv : new TreeMap<>(l.get(i)).entrySet()) {
                    sb.append(j++ > 0 ? "," : "").append('"').append(kv.getKey()).append("\":");
                    Object v = kv.getValue();
                    sb.append(v instanceof Boolean ? v.toString() : "\"" + v.toString().replace("\"", "'") + "\"");
                }
                sb.append('}');
            }
            sb.append("],");
        }
        sb.setLength(sb.length() - 1);
        System.out.println(sb.append('}'));
        System.exit(0);
    }
}
