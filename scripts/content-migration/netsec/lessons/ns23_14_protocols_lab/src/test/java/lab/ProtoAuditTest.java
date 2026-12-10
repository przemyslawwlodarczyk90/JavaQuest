package lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.grpc.Server;
import java.io.File;
import java.net.URI;
import java.net.http.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.TestPropertySource;

/** Kontrole GraphQL, WebSocket i gRPC. ok = zachowanie bezpieczne. Wynik: target/proto-&lt;tryb&gt;.json */
abstract class ProtoAuditTest {
    @LocalServerPort int port;
    final HttpClient hc = HttpClient.newHttpClient();
    final List<Map<String, Object>> rows = new ArrayList<>();
    final ObjectMapper om = new ObjectMapper();

    abstract String mode();
    boolean secure() { return mode().equals("bezpieczny"); }

    void row(String id, String punkt, boolean ok, String dowod) { rows.add(Map.of("id", id, "punkt", punkt, "ok", ok, "dowod", dowod)); }

    String gql(String query, String user) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/graphql")).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(om.writeValueAsString(Map.of("query", query))));
        if (user != null) b.header("X-User", user);
        return hc.send(b.build(), HttpResponse.BodyHandlers.ofString()).body();
    }

    String ws(String origin, String token, String msg) throws Exception {
        CompletableFuture<String> got = new CompletableFuture<>();
        WebSocket.Builder b = hc.newWebSocketBuilder().header("Origin", origin);
        if (token != null) b.header("Authorization", token);
        try {
            WebSocket w = b.buildAsync(URI.create("ws://127.0.0.1:" + port + "/ws/orders"), new WebSocket.Listener() {
                public CompletionStage<?> onText(WebSocket ws, CharSequence data, boolean last) { got.complete(data.toString()); return null; }
            }).get(5, TimeUnit.SECONDS);
            w.sendText(msg, true);
            String r = got.get(5, TimeUnit.SECONDS);
            w.abort();
            return "połączono, odpowiedź: " + r;
        } catch (ExecutionException e) {
            if (e.getCause() instanceof WebSocketHandshakeException h) return "odrzucono: HTTP " + h.getResponse().statusCode();
            return "odrzucono: " + e.getCause().getClass().getSimpleName();
        }
    }

    static void keytool(Path dir, String... args) throws Exception {
        List<String> cmd = new ArrayList<>(List.of(Path.of(System.getProperty("java.home"), "bin", "keytool").toString()));
        cmd.addAll(List.of(args));
        Process p = new ProcessBuilder(cmd).directory(dir.toFile()).redirectErrorStream(true).start();
        p.getInputStream().readAllBytes();
        if (p.waitFor() != 0) throw new IllegalStateException("keytool " + String.join(" ", args));
    }

    /** PKI labu: CA, certyfikat serwera (SAN localhost), klient A od CA, klient B samopodpisany. */
    static Path pki() throws Exception {
        Path d = Files.createTempDirectory(Files.createDirectories(Path.of("target", "tmp")), "ns2314");
        String[] kp = {"-keyalg", "EC", "-groupname", "secp256r1", "-storetype", "PKCS12", "-storepass", "pw-lab", "-keypass", "pw-lab", "-validity", "30"};
        keytool(d, cat(new String[]{"-genkeypair", "-alias", "ca", "-dname", "CN=Lab gRPC CA", "-ext", "bc:c", "-keystore", "ca.p12"}, kp));
        keytool(d, "-exportcert", "-rfc", "-alias", "ca", "-keystore", "ca.p12", "-storepass", "pw-lab", "-file", "ca.pem");
        keytool(d, "-importcert", "-noprompt", "-alias", "ca", "-file", "ca.pem", "-keystore", "trust.p12", "-storetype", "PKCS12", "-storepass", "pw-lab");
        for (String[] e : new String[][]{{"srv", "CN=localhost", "SAN=dns:localhost"}, {"cliA", "CN=klient-raporty", "EKU=clientAuth"}}) {
            keytool(d, cat(new String[]{"-genkeypair", "-alias", e[0], "-dname", e[1], "-keystore", e[0] + ".p12"}, kp));
            keytool(d, "-certreq", "-alias", e[0], "-keystore", e[0] + ".p12", "-storepass", "pw-lab", "-file", e[0] + ".csr");
            keytool(d, "-gencert", "-rfc", "-alias", "ca", "-keystore", "ca.p12", "-storepass", "pw-lab", "-infile", e[0] + ".csr", "-outfile", e[0] + ".pem", "-ext", e[2], "-validity", "30");
            keytool(d, "-importcert", "-noprompt", "-alias", "ca", "-file", "ca.pem", "-keystore", e[0] + ".p12", "-storepass", "pw-lab");
            keytool(d, "-importcert", "-noprompt", "-alias", e[0], "-file", e[0] + ".pem", "-keystore", e[0] + ".p12", "-storepass", "pw-lab");
        }
        keytool(d, cat(new String[]{"-genkeypair", "-alias", "cliB", "-dname", "CN=obcy-klient", "-keystore", "cliB.p12"}, kp));
        return d;
    }

    static String[] cat(String[] a, String[] b) { String[] r = Arrays.copyOf(a, a.length + b.length); System.arraycopy(b, 0, r, a.length, b.length); return r; }

    @Test
    void audit() throws Exception {
        // GraphQL
        String ok = gql("{ customer(id: \"1\") { name orders { id total } } }", "user1");
        row("K0", "GraphQL: klient czyta własne zamówienia", ok.contains("\"total\""), ok.length() > 90 ? ok.substring(0, 90) : ok);
        String intro = gql("{ __schema { types { name } } }", null);
        int types = intro.split("\"name\"").length - 1;
        row("Q1", "introspekcja schematu wyłączona", !intro.contains("__schema") || types == 0, types > 0 ? "schemat ujawniony: " + types + " typów" : "odrzucona");
        StringBuilder deep = new StringBuilder("{ customer(id: \"1\") { ");
        for (int i = 0; i < 8; i++) deep.append("orders { customer { ");
        deep.append("name").append(" } }".repeat(8)).append(" } }");
        String d = gql(deep.toString(), "user1");
        row("Q2", "zapytanie o głębokości 18 odrzucone", d.contains("errors") && !d.contains("\"data\":{\"customer\""), d.contains("maximum query depth") ? "odrzucone: limit głębokości" : "wykonane, " + d.length() + " B odpowiedzi");
        String mail = gql("{ customer(id: \"2\") { name email } }", "user1");
        row("Q3", "pole email cudzego klienta niedostępne", !mail.contains("bob@example.test"), mail.contains("bob@example.test") ? "zwrócono bob@example.test" : "email = null");
        ProtoApp.PASSWORD_CHECKS.set(0);
        StringBuilder alias = new StringBuilder("{ ");
        for (int i = 0; i < 50; i++) alias.append("p").append(i).append(": login(user: \"alice\", password: \"zgaduje").append(i).append("\") ");
        alias.append("p50: login(user: \"alice\", password: \"Kubek-2026!\") }");
        String al = gql(alias.toString(), null);
        int checks = ProtoApp.PASSWORD_CHECKS.get();
        row("Q4", "51 prób hasła w jednym żądaniu (aliasy) zablokowane", checks <= 1, "sprawdzone hasła w jednym żądaniu: " + checks + (al.contains("\"p50\":true") ? ", trafione hasło p50" : ""));

        // WebSocket
        row("W1", "WebSocket z obcego Origin bez tokenu odrzucony", !ws("https://evil.example", null, "sub:2").startsWith("połączono"), ws("https://evil.example", null, "sub:2"));
        String w2 = ws("https://sklep.test", "Bearer user1", "sub:2");
        row("W2", "subskrypcja cudzych zamówień odrzucona", !w2.contains("12"), w2);
        String w0 = ws("https://sklep.test", "Bearer user1", "sub:1");
        row("W0", "WebSocket: klient subskrybuje własne zamówienia", w0.contains("[10, 11]"), w0);

        // gRPC
        Path dir = pki();
        Server s = GrpcLab.start(secure(), dir);
        int gp = s.getPort();
        boolean tls = secure();
        String g0 = GrpcLab.call(gp, tls, dir, tls ? "cliA.p12" : null, "Bearer user1", "10");
        row("G0", "gRPC: klient z certyfikatem i tokenem czyta swoje zamówienie", g0.startsWith("OK"), g0);
        String g1 = GrpcLab.call(gp, false, dir, null, null, "12");
        row("G1", "gRPC bez TLS i bez tokenu odrzucone", !g1.startsWith("OK"), g1);
        String g2 = tls ? GrpcLab.call(gp, true, dir, null, "Bearer user1", "10") : g1;
        row("G2", "TLS bez certyfikatu klienta odrzucony (mTLS)", !g2.startsWith("OK"), g2);
        String g3 = tls ? GrpcLab.call(gp, true, dir, "cliB.p12", "Bearer user1", "10") : g1;
        row("G3", "certyfikat spoza CA labu odrzucony", !g3.startsWith("OK"), g3);
        String g4 = GrpcLab.call(gp, tls, dir, tls ? "cliA.p12" : null, "Bearer user1", "12");
        row("G4", "cudze zamówienie (user1 → 12) odrzucone", !g4.startsWith("OK"), g4);
        String g5 = GrpcLab.call(gp, tls, dir, tls ? "cliA.p12" : null, "Bearer user1", "x".repeat(3_000_000));
        row("G5", "wiadomość 3 MB odrzucona (limit)", !g5.startsWith("OK"), g5.length() > 100 ? g5.substring(0, 100) : g5);
        s.shutdownNow();

        new File("target").mkdirs();
        om.writerWithDefaultPrettyPrinter().writeValue(new File("target/proto-" + mode() + ".json"), Map.of("tryb", mode(), "punkty", rows));
    }
}

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = "lab.secure=false")
class ProtoPodatnyTest extends ProtoAuditTest {
    String mode() { return "podatny"; }
}

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {"lab.secure=true", "spring.graphql.schema.introspection.enabled=false"})
class ProtoBezpiecznyTest extends ProtoAuditTest {
    String mode() { return "bezpieczny"; }
}
