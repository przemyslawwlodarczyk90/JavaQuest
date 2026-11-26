// Laboratorium lekcji 06/11: CORS na loopbacku. Serwer API z różnymi politykami i uproszczony
// model kontroli CORS przeglądarki (Fetch Standard): preflight, Allow-Origin, Allow-Credentials,
// Allow-Methods, Allow-Headers. Nie jest to pełna implementacja Fetch (brak cache preflightu,
// trybów no-cors, przekierowań, Private Network Access). Uruchom (JDK 21+):
//   java scripts/content-migration/netsec/lessons/ns06_11_cors_lab.java [--json]
import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

public class CorsLab {

    static final String FRONT = "http://localhost:5173";

    /** Polityki serwera: cztery błędne z typowych zgłoszeń i dwie poprawne/niebezpieczne. */
    enum Policy {
        NONE("brak nagłówków CORS"),
        WILDCARD_WITH_CREDENTIALS("Allow-Origin: * i Allow-Credentials: true"),
        PREFLIGHT_WITHOUT_AUTH_HEADER("preflight bez Authorization w Allow-Headers"),
        PREFLIGHT_REQUIRES_AUTH("OPTIONS wymaga uwierzytelnienia (401)"),
        FIXED("lista dozwolonych originów, Vary: Origin"),
        REFLECT_ANY("odbija dowolny Origin z credentials");
        final String desc;
        Policy(String d) { desc = d; }
    }

    static volatile Policy policy = Policy.NONE;
    static final Set<String> ALLOWED = Set.of(FRONT, "https://app.atlas.example");

    static void handle(HttpExchange ex) throws java.io.IOException {
        Headers in = ex.getRequestHeaders(), out = ex.getResponseHeaders();
        String origin = in.getFirst("Origin");
        boolean preflight = ex.getRequestMethod().equals("OPTIONS") && in.containsKey("Access-Control-Request-Method");
        int status = 200;
        switch (policy) {
            case NONE -> { }
            case WILDCARD_WITH_CREDENTIALS -> {
                out.add("Access-Control-Allow-Origin", "*");
                out.add("Access-Control-Allow-Credentials", "true");
                if (preflight) { out.add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE"); out.add("Access-Control-Allow-Headers", "Authorization, Content-Type"); }
            }
            case PREFLIGHT_WITHOUT_AUTH_HEADER -> {
                out.add("Access-Control-Allow-Origin", FRONT);
                if (preflight) { out.add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE"); out.add("Access-Control-Allow-Headers", "Content-Type"); }
            }
            case PREFLIGHT_REQUIRES_AUTH -> {
                if (in.getFirst("Authorization") == null) status = 401;
                out.add("Access-Control-Allow-Origin", FRONT);
                if (preflight) { out.add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE"); out.add("Access-Control-Allow-Headers", "Authorization, Content-Type"); }
            }
            case FIXED -> {
                out.add("Vary", "Origin");
                if (origin != null && ALLOWED.contains(origin)) {
                    out.add("Access-Control-Allow-Origin", origin);
                    out.add("Access-Control-Allow-Credentials", "true");
                    out.add("Access-Control-Expose-Headers", "X-Request-Id");
                    if (preflight) {
                        out.add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
                        out.add("Access-Control-Allow-Headers", "Authorization, Content-Type");
                        out.add("Access-Control-Max-Age", "600");
                    }
                }
                if (!preflight && in.getFirst("Authorization") == null && in.getFirst("Cookie") == null) status = 401;
            }
            case REFLECT_ANY -> {
                if (origin != null) {
                    out.add("Access-Control-Allow-Origin", origin);
                    out.add("Access-Control-Allow-Credentials", "true");
                    if (preflight) { out.add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE"); out.add("Access-Control-Allow-Headers", "Authorization, Content-Type"); }
                }
            }
        }
        if (preflight && status == 200) status = 204;
        out.add("X-Request-Id", "req-42");
        ex.getRequestBody().readAllBytes();
        byte[] body = preflight ? new byte[0] : "{\"reports\":3}".getBytes();
        ex.sendResponseHeaders(status, body.length == 0 ? -1 : body.length);
        if (body.length > 0) ex.getResponseBody().write(body);
        ex.close();
    }

    record Call(String label, Policy policy, String origin, String method, Map<String, String> headers, boolean credentials) {}
    record Result(boolean preflight, String outcome) {}

    static final Set<String> SAFE_METHODS = Set.of("GET", "HEAD", "POST");
    static final Set<String> SAFE_HEADERS = Set.of("accept", "accept-language", "content-language", "content-type");
    static final Set<String> SAFE_CT = Set.of("application/x-www-form-urlencoded", "multipart/form-data", "text/plain");

    static boolean needsPreflight(Call c) {
        if (!SAFE_METHODS.contains(c.method())) return true;
        for (var h : c.headers().entrySet()) {
            String name = h.getKey().toLowerCase(Locale.ROOT);
            if (!SAFE_HEADERS.contains(name)) return true;
            if (name.equals("content-type") && !SAFE_CT.contains(h.getValue().split(";")[0].trim().toLowerCase(Locale.ROOT))) return true;
        }
        return false;
    }

    static List<String> list(HttpResponse<?> r, String name) {
        return r.headers().allValues(name).stream().flatMap(v -> Arrays.stream(v.split(",")))
            .map(String::trim).filter(s -> !s.isEmpty()).collect(Collectors.toList());
    }

    /** Kontrola dostępu dla odpowiedzi (CORS check z Fetch Standard, w uproszczeniu). */
    static String corsCheck(HttpResponse<?> r, Call c) {
        List<String> acao = r.headers().allValues("Access-Control-Allow-Origin");
        if (acao.isEmpty()) return "brak Access-Control-Allow-Origin";
        if (acao.size() > 1) return "wiele wartości Access-Control-Allow-Origin";
        String v = acao.get(0);
        if (c.credentials() && v.equals("*")) return "gwiazdka przy credentials";
        if (!v.equals("*") && !v.equals(c.origin())) return "Allow-Origin nie pasuje do originu";
        if (c.credentials() && !"true".equals(r.headers().firstValue("Access-Control-Allow-Credentials").orElse(null)))
            return "brak Access-Control-Allow-Credentials: true";
        return null;
    }

    static Result run(HttpClient http, String base, Call c) throws Exception {
        policy = c.policy();
        boolean pre = needsPreflight(c);
        if (pre) {
            List<String> nonSafe = c.headers().keySet().stream().map(h -> h.toLowerCase(Locale.ROOT))
                .filter(h -> !SAFE_HEADERS.contains(h) || h.equals("content-type")).sorted().toList();
            HttpRequest.Builder p = HttpRequest.newBuilder(URI.create(base))
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
                .header("Origin", c.origin()).header("Access-Control-Request-Method", c.method());
            if (!nonSafe.isEmpty()) p.header("Access-Control-Request-Headers", String.join(",", nonSafe));
            HttpResponse<Void> pr = http.send(p.build(), HttpResponse.BodyHandlers.discarding());
            String err = corsCheck(pr, c);
            if (err != null) return new Result(true, "błąd preflightu: " + err);
            if (pr.statusCode() < 200 || pr.statusCode() > 299) return new Result(true, "błąd preflightu: status " + pr.statusCode() + " zamiast 2xx");
            List<String> methods = list(pr, "Access-Control-Allow-Methods");
            boolean methodOk = SAFE_METHODS.contains(c.method()) || methods.contains(c.method()) || (!c.credentials() && methods.contains("*"));
            if (!methodOk) return new Result(true, "błąd preflightu: metoda " + c.method() + " niedozwolona");
            List<String> allowedHeaders = list(pr, "Access-Control-Allow-Headers").stream().map(h -> h.toLowerCase(Locale.ROOT)).toList();
            for (String h : nonSafe)
                if (!allowedHeaders.contains(h) && !(!c.credentials() && allowedHeaders.contains("*") && !h.equals("authorization")))
                    return new Result(true, "błąd preflightu: nagłówek " + h + " niedozwolony");
        }
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(base)).header("Origin", c.origin());
        c.headers().forEach(b::header);
        if (c.credentials()) b.header("Cookie", "SESSION=synthetic");
        b.method(c.method(), c.method().equals("GET") ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString("{}"));
        HttpResponse<String> r = http.send(b.build(), HttpResponse.BodyHandlers.ofString());
        String err = corsCheck(r, c);
        if (err != null) return new Result(pre, "błąd odpowiedzi: " + err);
        return new Result(pre, "OK: JS czyta status " + r.statusCode());
    }

    static final Map<String, String> JSON_AUTH = Map.of("Authorization", "Bearer synthetic", "Content-Type", "application/json");
    static final List<Call> CALLS = List.of(
        new Call("Prosty GET, serwer bez CORS", Policy.NONE, FRONT, "GET", Map.of(), false),
        new Call("GET z cookie i gwiazdką", Policy.WILDCARD_WITH_CREDENTIALS, FRONT, "GET", Map.of(), true),
        new Call("POST JSON z Bearer, brak Authorization w Allow-Headers", Policy.PREFLIGHT_WITHOUT_AUTH_HEADER, FRONT, "POST", JSON_AUTH, false),
        new Call("PUT z Bearer, OPTIONS za uwierzytelnieniem", Policy.PREFLIGHT_REQUIRES_AUTH, FRONT, "PUT", JSON_AUTH, false),
        new Call("POST JSON z Bearer, poprawna polityka", Policy.FIXED, FRONT, "POST", JSON_AUTH, true),
        new Call("Formularz text/plain, poprawna polityka", Policy.FIXED, FRONT, "POST", Map.of("Content-Type", "text/plain"), true),
        new Call("Obcy origin, poprawna polityka", Policy.FIXED, "https://evil.example", "GET", Map.of(), true),
        new Call("Obcy origin, odbijanie Origin", Policy.REFLECT_ANY, "https://evil.example", "GET", Map.of(), true),
        new Call("DELETE bez nagłówków, poprawna polityka", Policy.FIXED, FRONT, "DELETE", Map.of(), true),
        new Call("GET z cookie bez Allow-Credentials", Policy.PREFLIGHT_WITHOUT_AUTH_HEADER, FRONT, "GET", Map.of(), true));

    static String q(String s) { return "\"" + s.replace("\"", "\\\"") + "\""; }

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/reports", CorsLab::handle);
        server.start();
        String base = "http://127.0.0.1:" + server.getAddress().getPort() + "/api/reports";
        HttpClient http = HttpClient.newHttpClient();
        List<String> json = new ArrayList<>();
        int checks = 0;
        try {
            String[] expected = {
                "błąd odpowiedzi: brak Access-Control-Allow-Origin",
                "błąd odpowiedzi: gwiazdka przy credentials",
                "błąd preflightu: nagłówek authorization niedozwolony",
                "błąd preflightu: status 401 zamiast 2xx",
                "OK: JS czyta status 200",
                "OK: JS czyta status 200",
                "błąd odpowiedzi: brak Access-Control-Allow-Origin",
                "OK: JS czyta status 200",
                "OK: JS czyta status 200",
                "błąd odpowiedzi: brak Access-Control-Allow-Credentials: true"};
            for (int i = 0; i < CALLS.size(); i++) {
                Call c = CALLS.get(i);
                Result r = run(http, base, c);
                json.add("{\"label\":" + q(c.label()) + ",\"policy\":" + q(c.policy().desc) + ",\"origin\":" + q(c.origin())
                    + ",\"method\":" + q(c.method()) + ",\"headers\":" + q(String.join(", ", c.headers().keySet().stream().sorted().toList()))
                    + ",\"credentials\":" + c.credentials() + ",\"preflight\":" + r.preflight() + ",\"outcome\":" + q(r.outcome()) + "}");
                if (args.length == 0)
                    System.out.printf("%-56s preflight=%-5s %s%n", c.label(), r.preflight(), r.outcome());
                if (!r.outcome().equals(expected[i])) throw new AssertionError(c.label() + ": " + r.outcome());
                checks++;
            }
            // Vary: Origin przy polityce z listą — cache nie może podać odpowiedzi jednego originu innemu.
            policy = Policy.FIXED;
            HttpResponse<Void> v = http.send(HttpRequest.newBuilder(URI.create(base)).header("Origin", FRONT).header("Cookie", "SESSION=s").build(),
                HttpResponse.BodyHandlers.discarding());
            if (!v.headers().firstValue("Vary").orElse("").contains("Origin")) throw new AssertionError("Vary");
            checks++;
            // CORS nie chroni serwera: żądanie bez Origin (curl, inny backend) i tak dostaje dane.
            policy = Policy.NONE;
            HttpResponse<String> curl = http.send(HttpRequest.newBuilder(URI.create(base)).build(), HttpResponse.BodyHandlers.ofString());
            if (curl.statusCode() != 200 || !curl.body().contains("reports")) throw new AssertionError("curl");
            checks++;
            if (args.length == 0) System.out.println("Bez przeglądarki (curl, backend): status " + curl.statusCode() + ", treść " + curl.body());
        } finally {
            server.stop(0);
        }
        if (args.length > 0 && args[0].equals("--json")) System.out.println("[" + String.join(",\n", json) + "]");
        else System.out.println("\nchecks=" + checks + "\nRESULT: OK");
    }
}
