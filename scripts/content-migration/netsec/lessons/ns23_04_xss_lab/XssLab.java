import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;

/**
 * Lab 23/04: XSS (odbite, zapisane, DOM) i Content Security Policy w pięciu etapach. Serwer JDK z prostą aplikacją
 * „opinie o produkcie”. Etap wybiera parametr s w URL:
 *  A — bez CSP, bez kodowania;  B — CSP w trybie report-only (default-src 'self');
 *  D — CSP egzekwowana z nonce i strict-dynamic + Trusted Types w report-only;  E — kodowanie wyjścia, bez CSP.
 * Ładunki testowe tylko wywołują fetch('/hit?…') na tym samym serwerze — tak rejestrujemy, czy skrypt się wykonał.
 * Raporty CSP (report-uri) i trafienia zbiera serwer; GET /results zwraca je jako JSON. Uruchom: java XssLab.java PORT
 */
public class XssLab {
    static final List<String> hits = new CopyOnWriteArrayList<>();
    static final List<String> reports = new CopyOnWriteArrayList<>();
    static final SecureRandom RND = new SecureRandom();
    // opinia zapisana wcześniej przez „klienta” (stored XSS)
    static final String STORED = "Świetny kubek! <img src=x onerror=\"fetch('/hit?c=zapisany&s='+document.body.dataset.s)\">";

    static String esc(String s) { // kodowanie HTML dla treści i atrybutów w cudzysłowach
        StringBuilder b = new StringBuilder();
        for (char c : s.toCharArray()) {
            switch (c) {
                case '<' -> b.append("&lt;");
                case '>' -> b.append("&gt;");
                case '&' -> b.append("&amp;");
                case '"' -> b.append("&quot;");
                case '\'' -> b.append("&#x27;");
                default -> b.append(c);
            }
        }
        return b.toString();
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

    static void send(HttpExchange ex, int code, String type, String body) throws IOException {
        byte[] b = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", type);
        ex.sendResponseHeaders(code, b.length);
        ex.getResponseBody().write(b);
        ex.close();
    }

    static void page(HttpExchange ex) throws IOException {
        Map<String, String> q = query(ex);
        String s = q.getOrDefault("s", "A");
        String search = q.getOrDefault("q", "");
        boolean encode = s.equals("E");
        String nonce = Base64.getEncoder().encodeToString(RND.generateSeed(16));
        String ns = s.equals("D") ? " nonce=\"" + nonce + "\"" : "";
        if (s.equals("B")) ex.getResponseHeaders().set("Content-Security-Policy-Report-Only",
                "default-src 'self'; script-src 'self' 'report-sample'; report-uri /csp");
        if (s.equals("D")) {
            ex.getResponseHeaders().set("Content-Security-Policy", "script-src 'nonce-" + nonce + "' 'strict-dynamic' 'report-sample'; "
                    + "object-src 'none'; base-uri 'none'; report-uri /csp");
            ex.getResponseHeaders().set("Content-Security-Policy-Report-Only", "require-trusted-types-for 'script'; report-uri /csp");
        }
        String domSink = encode ? "out.textContent = decodeURIComponent(location.hash.slice(1));"
                : "out.innerHTML = decodeURIComponent(location.hash.slice(1));";
        String html = "<!doctype html><html><head><meta charset=utf-8><title>Sklep — opinie</title></head>"
                + "<body data-s=\"" + s + "\"><h1>Opinie o produkcie</h1>"
                + "<p>Wyniki wyszukiwania dla: " + (encode ? esc(search) : search) + "</p>"
                + "<ul><li>" + (encode ? esc(STORED) : STORED) + "</li><li>Dobra jakość, szybka dostawa.</li></ul>"
                + "<div id=out></div>"
                // skrypt aplikacji w treści strony (zgodny z etapem D dzięki nonce)
                + "<script" + ns + ">fetch('/hit?c=aplikacja&s=" + s + "'); const out = document.getElementById('out'); " + domSink + "</script>"
                + "<script src=\"/app.js?s=" + s + "\"" + ns + "></script>"
                + "</body></html>";
        send(ex, 200, "text/html; charset=utf-8", html);
    }

    public static void main(String[] a) throws Exception {
        HttpServer srv = HttpServer.create(new InetSocketAddress("127.0.0.1", Integer.parseInt(a[0])), 50);
        srv.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        srv.createContext("/opinie", XssLab::page);
        srv.createContext("/app.js", ex -> send(ex, 200, "text/javascript", "fetch('/hit?c=app.js&s=' + new URL(document.currentScript.src).searchParams.get('s'));"));
        srv.createContext("/hit", ex -> { hits.add(ex.getRequestURI().getRawQuery()); send(ex, 204 == 204 ? 200 : 200, "text/plain", "ok"); });
        srv.createContext("/csp", ex -> {
            reports.add(new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            send(ex, 200, "text/plain", "ok");
        });
        srv.createContext("/results", ex -> {
            String body = "{\"hits\":[" + String.join(",", hits.stream().map(h -> "\"" + h.replace("\"", "") + "\"").toList())
                    + "],\"reports\":[" + String.join(",", reports) + "]}";
            send(ex, 200, "application/json", body);
        });
        srv.createContext("/quit", ex -> { send(ex, 200, "text/plain", "bye"); System.exit(0); });
        srv.start();
        System.out.println("ready");
    }
}
