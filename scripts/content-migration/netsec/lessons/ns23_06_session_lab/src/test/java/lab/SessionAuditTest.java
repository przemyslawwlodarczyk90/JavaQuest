package lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.PlainJWT;
import com.nimbusds.jwt.SignedJWT;
import java.io.File;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.TestPropertySource;

/**
 * Audyt konfiguracji wg checklisty na działającym serwerze (Tomcat, losowy port) i kliencie HTTP z ręcznie
 * prowadzonymi ciasteczkami. Każdy punkt: ok = zachowanie bezpieczne. Wynik: target/session-&lt;tryb&gt;.json.
 */
abstract class SessionAuditTest {
    @LocalServerPort int port;
    final HttpClient hc = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).build();
    final List<Map<String, Object>> rows = new ArrayList<>();

    abstract String mode();

    class Browser {
        final Map<String, String> jar = new LinkedHashMap<>();
        final List<String> setCookies = new ArrayList<>();

        HttpResponse<String> send(String method, String path, Map<String, String> form, String bearer) throws Exception {
            HttpRequest.Builder b = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path));
            if (!jar.isEmpty()) b.header("Cookie", String.join("; ", jar.entrySet().stream().map(e -> e.getKey() + "=" + e.getValue()).toList()));
            if (bearer != null) b.header("Authorization", "Bearer " + bearer);
            if (form != null) {
                String body = String.join("&", form.entrySet().stream().map(e -> e.getKey() + "=" + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8)).toList());
                b.header("Content-Type", "application/x-www-form-urlencoded").method(method, HttpRequest.BodyPublishers.ofString(body));
            } else b.method(method, HttpRequest.BodyPublishers.noBody());
            HttpResponse<String> r = hc.send(b.build(), HttpResponse.BodyHandlers.ofString());
            for (String sc : r.headers().allValues("Set-Cookie")) {
                setCookies.add(sc);
                String[] nv = sc.split(";", 2)[0].split("=", 2);
                jar.put(nv[0], nv[1]);
            }
            return r;
        }

        String csrf(String html) {
            Matcher m = Pattern.compile("name=\"_csrf\"[^>]*value=\"([^\"]+)\"").matcher(html);
            return m.find() ? m.group(1) : null;
        }

        /** zwraca true, gdy logowanie się udało */
        boolean login(String user, String pass) throws Exception {
            String page = send("GET", "/login", null, null).body();
            Map<String, String> f = new LinkedHashMap<>(Map.of("username", user, "password", pass));
            String t = csrf(page);
            if (t != null) f.put("_csrf", t);
            HttpResponse<String> r = send("POST", "/login", f, null);
            return r.statusCode() == 302 && !r.headers().firstValue("Location").orElse("").contains("error");
        }
    }

    void row(String id, String punkt, boolean ok, String dowod) {
        rows.add(Map.of("id", id, "punkt", punkt, "ok", ok, "dowod", dowod));
    }

    static String token(JWSAlgorithm alg, RSAKey rsa, byte[] hmac, String iss, String aud, Instant exp) throws Exception {
        JWTClaimsSet c = new JWTClaimsSet.Builder().subject("alice").issuer(iss).audience(aud).issueTime(Date.from(Instant.now()))
                .expirationTime(Date.from(exp)).build();
        if (alg == null) return new PlainJWT(c).serialize();
        SignedJWT j = new SignedJWT(new JWSHeader.Builder(alg).keyID("lab-1").build(), c);
        j.sign(rsa != null ? new RSASSASigner(rsa) : new MACSigner(hmac));
        return j.serialize();
    }

    @Test
    void audit() throws Exception {
        // S1 atrybuty ciasteczka sesji
        Browser b = new Browser();
        b.login("alice", "Kubek-2026!");
        String sc = b.setCookies.stream().filter(s -> s.startsWith("JSESSIONID")).reduce((x, y) -> y).orElse("");
        boolean flags = sc.contains("HttpOnly") && sc.contains("Secure") && sc.contains("SameSite");
        row("S1", "ciasteczko sesji: HttpOnly, Secure, SameSite", flags, sc.replaceFirst("JSESSIONID=[^;]+", "JSESSIONID=…"));

        // S2 utrwalenie sesji (session fixation)
        Browser f = new Browser();
        f.send("GET", "/me", null, null); // wejście na chronioną stronę tworzy sesję (zapamiętane żądanie)
        String before = f.jar.get("JSESSIONID");
        f.login("alice", "Kubek-2026!");
        String after = f.jar.get("JSESSIONID");
        row("S2", "nowy identyfikator sesji po zalogowaniu", before != null && !before.equals(after), before == null ? "brak sesji przed logowaniem" : (before.equals(after) ? "ten sam identyfikator" : "identyfikator zmieniony"));

        // S3 CSRF: żądanie zmieniające stan bez tokenu (jak formularz z obcej strony)
        HttpResponse<String> t = b.send("POST", "/transfer", Map.of("to", "PL61 1090 0000 0000 0000 0000 0000", "amount", "5000"), null);
        row("S3", "POST bez tokenu CSRF odrzucony", t.statusCode() == 403, "HTTP " + t.statusCode() + (t.statusCode() == 200 ? ": " + t.body() : ""));

        // S4 wylogowanie unieważnia sesję
        Browser l = new Browser();
        l.login("alice", "Kubek-2026!");
        Map<String, String> old = new LinkedHashMap<>(l.jar);
        HttpResponse<String> page = l.send("GET", "/me", null, null);
        String tok = null;
        if (mode().equals("bezpieczny")) {
            tok = l.csrf(l.send("GET", "/logout", null, null).body());
            l.send("POST", "/logout", tok == null ? Map.of() : Map.of("_csrf", tok), null);
        } else l.send("GET", "/logout-naive", null, null);
        Browser replay = new Browser();
        replay.jar.putAll(old);
        HttpResponse<String> me = replay.send("GET", "/me", null, null);
        row("S4", "stare ciasteczko po wylogowaniu nie działa", me.statusCode() != 200, "GET /me ze starym ciasteczkiem: HTTP " + me.statusCode());

        // S5 zgadywanie hasła: 6 błędnych prób, potem poprawne hasło
        Browser g = new Browser();
        int fails = 0;
        for (int i = 0; i < 6; i++) if (!g.login("bob", "zgadywane" + i)) fails++;
        boolean okAfter = new Browser().login("bob", "Plakat-2026!");
        row("S5", "blokada po 5 nieudanych próbach", !okAfter, fails + " nieudanych prób, potem poprawne hasło: " + (okAfter ? "zalogowano" : "konto zablokowane"));

        // J0–J6 tokeny JWT dla /api/me
        RSAKey good = SessionApp.ISSUER_KEY, evil = new RSAKeyGenerator(2048).keyID("lab-1").generate();
        Instant soon = Instant.now().plusSeconds(600);
        Map<String, String> toks = new LinkedHashMap<>();
        toks.put("J0|poprawny token RS256", token(JWSAlgorithm.RS256, good, null, SessionApp.ISS, SessionApp.AUD, soon));
        toks.put("J1|alg none (bez podpisu)", token(null, null, null, SessionApp.ISS, SessionApp.AUD, soon));
        toks.put("J2|token wygasły godzinę temu", token(JWSAlgorithm.RS256, good, null, SessionApp.ISS, SessionApp.AUD, Instant.now().minusSeconds(3600)));
        toks.put("J3|inny odbiorca (aud)", token(JWSAlgorithm.RS256, good, null, SessionApp.ISS, "panel-admina", soon));
        toks.put("J4|inny wydawca (iss)", token(JWSAlgorithm.RS256, good, null, "https://evil.example", SessionApp.AUD, soon));
        toks.put("J5|podpis obcym kluczem RSA", token(JWSAlgorithm.RS256, evil, null, SessionApp.ISS, SessionApp.AUD, soon));
        byte[] pub = good.toRSAPublicKey().getEncoded();
        toks.put("J6|HS256 z kluczem publicznym jako sekretem", token(JWSAlgorithm.HS256, null, Arrays.copyOf(pub, Math.max(32, pub.length)), SessionApp.ISS, SessionApp.AUD, soon));
        for (var e : toks.entrySet()) {
            String[] k = e.getKey().split("\\|");
            int st = new Browser().send("GET", "/api/me", null, e.getValue()).statusCode();
            boolean ok = k[0].equals("J0") ? st == 200 : st == 401;
            row(k[0], k[1] + (k[0].equals("J0") ? " przyjęty" : " odrzucony"), ok, "HTTP " + st);
        }
        new File("target").mkdirs();
        new ObjectMapper().writerWithDefaultPrettyPrinter().writeValue(new File("target/session-" + mode() + ".json"),
                Map.of("tryb", mode(), "punkty", rows));
    }
}

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {"lab.secure=false", "server.servlet.session.cookie.http-only=false"})
class SessionPodatnyTest extends SessionAuditTest {
    String mode() { return "podatny"; }
}

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {"lab.secure=true", "server.servlet.session.cookie.http-only=true", "server.servlet.session.cookie.secure=true",
        "server.servlet.session.cookie.same-site=lax"})
class SessionBezpiecznyTest extends SessionAuditTest {
    String mode() { return "bezpieczny"; }
}
