import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;

/** Lab 14/06: klient RESTCONF w czystym JDK (HttpClient, JSON RFC 7951, TLS z własnym truststore). */
public class RestconfClient {
    public static void main(String[] args) throws Exception {
        String base = "https://localhost:8443/restconf/data/ietf-interfaces:interfaces";
        String auth = "Basic " + Base64.getEncoder().encodeToString(("netconf:" + System.getenv("NC_PASS")).getBytes(StandardCharsets.UTF_8));
        HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();

        HttpRequest patch = HttpRequest.newBuilder(URI.create(base + "/interface=Gi0%2F2"))
                .timeout(Duration.ofSeconds(5)).header("Authorization", auth)
                .header("Content-Type", "application/yang-data+json")
                .method("PATCH", HttpRequest.BodyPublishers.ofString(
                        "{\"ietf-interfaces:interface\":[{\"name\":\"Gi0/2\",\"description\":\"LAN uzytkownicy (zmiana z Javy)\"}]}"))
                .build();
        HttpResponse<String> p = http.send(patch, HttpResponse.BodyHandlers.ofString());

        HttpRequest get = HttpRequest.newBuilder(URI.create(base + "/interface=Gi0%2F2"))
                .timeout(Duration.ofSeconds(5)).header("Authorization", auth)
                .header("Accept", "application/yang-data+json").GET().build();
        HttpResponse<String> g = http.send(get, HttpResponse.BodyHandlers.ofString());

        HttpRequest bad = HttpRequest.newBuilder(URI.create(base + "/interface=Gi0%2F2"))
                .timeout(Duration.ofSeconds(5)).header("Authorization", "Basic " + Base64.getEncoder().encodeToString("netconf:zle".getBytes()))
                .GET().build();
        int badCode = http.send(bad, HttpResponse.BodyHandlers.discarding()).statusCode();

        System.out.println("{\"java\":\"" + System.getProperty("java.version") + "\",\"patch\":" + p.statusCode()
                + ",\"get\":" + g.statusCode() + ",\"body\":" + g.body() + ",\"bad_auth\":" + badCode + "}");
    }
}
