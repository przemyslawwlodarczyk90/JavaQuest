import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.*;
import java.security.cert.*;
import java.util.*;
import java.util.concurrent.*;
import javax.net.ssl.*;

/**
 * Lab 12/12: SSLSocket i własny SSLContext (JDK 25). Pliki w /pki: ca.pem, server.p12, client.p12, impostor.p12 (hasło „lab”).
 * Nazwy server.lab i other.lab wskazują na 127.0.0.1 (--add-host).
 */
public class TlsLab {
    static final char[] PW = "lab".toCharArray();
    static final Map<String, Object> OUT = new LinkedHashMap<>();
    static volatile String lastSni = "", lastClient = "";

    public static void main(String[] a) throws Exception {
        X509Certificate ca = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(Files.newInputStream(Path.of("/pki/ca.pem")));
        SSLContext serverCtx = ctx(keyManagers("/pki/server.p12"), null);
        SSLContext impostorCtx = ctx(keyManagers("/pki/impostor.p12"), null);
        start(serverCtx, 8443, false, null);
        start(impostorCtx, 8444, false, null);
        start(ctx(keyManagers("/pki/server.p12"), trustManagers(ca, false)), 8445, true, null);          // mTLS
        start(serverCtx, 8446, false, new String[]{"TLSv1.3"});                                          // tylko TLS 1.3

        SSLContext defaultCtx = SSLContext.getDefault();                                                // cacerts JDK
        SSLContext labCtx = ctx(null, trustManagers(ca, true));                                         // cacerts + CA laboratorium
        SSLContext trustAll = ctx(null, new TrustManager[]{new X509TrustManager() {                     // ANTYWZORZEC
            public void checkClientTrusted(X509Certificate[] c, String t) { }
            public void checkServerTrusted(X509Certificate[] c, String t) { }
            public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
        }});
        SSLContext mtlsCtx = ctx(keyManagers("/pki/client.p12"), trustManagers(ca, true));

        OUT.put("server_cert", describe(firstCert("/pki/server.p12")));
        OUT.put("default_truststore", call(defaultCtx, "server.lab", 8443, true, null, null));
        OUT.put("lab_ca", call(labCtx, "server.lab", 8443, true, null, null));
        OUT.put("wrong_name_no_verification", call(labCtx, "other.lab", 8443, false, null, null));
        OUT.put("wrong_name_https_verification", call(labCtx, "other.lab", 8443, true, null, null));
        OUT.put("sni_by_name", call(labCtx, "server.lab", 8443, true, null, null) + " | SNI=" + lastSni);
        OUT.put("sni_by_ip", call(labCtx, "127.0.0.1", 8443, false, null, null) + " | SNI=" + (lastSni.isEmpty() ? "(brak)" : lastSni));
        OUT.put("impostor_lab_ca", call(labCtx, "server.lab", 8444, true, null, null));
        OUT.put("impostor_trust_all", call(trustAll, "server.lab", 8444, false, null, null));
        OUT.put("mtls_without_client_cert", call(labCtx, "server.lab", 8445, true, null, null));
        OUT.put("mtls_with_client_cert", call(mtlsCtx, "server.lab", 8445, true, null, null) + " | klient=" + lastClient);
        OUT.put("tls12_client_vs_tls13_server", call(labCtx, "server.lab", 8446, true, new String[]{"TLSv1.2"}, null));
        OUT.put("jdk_default_protocols", String.join(",", SSLContext.getDefault().getDefaultSSLParameters().getProtocols()));
        // HttpClient używa weryfikacji nazwy domyślnie — kontrast z surowym SSLSocket
        var http = java.net.http.HttpClient.newBuilder().sslContext(labCtx).build();
        try {
            http.send(java.net.http.HttpRequest.newBuilder(URI.create("https://other.lab:8443/")).build(), java.net.http.HttpResponse.BodyHandlers.ofString());
            OUT.put("httpclient_wrong_name", "OK");
        } catch (Exception e) { OUT.put("httpclient_wrong_name", e.getClass().getSimpleName() + ": " + root(e)); }
        StringBuilder sb = new StringBuilder("{");
        OUT.forEach((k, v) -> sb.append(sb.length() > 1 ? "," : "").append('"').append(k).append("\":\"").append(v.toString().replace("\\", "/").replace("\"", "'")).append('"'));
        System.out.println(sb.append('}'));
        System.exit(0);
    }

    static SSLContext ctx(KeyManager[] km, TrustManager[] tm) throws Exception {
        SSLContext c = SSLContext.getInstance("TLS");
        c.init(km, tm, null);
        return c;
    }

    static KeyManager[] keyManagers(String p12) throws Exception {
        KeyStore ks = KeyStore.getInstance("PKCS12");
        ks.load(Files.newInputStream(Path.of(p12)), PW);
        KeyManagerFactory kmf = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm());
        kmf.init(ks, PW);
        return kmf.getKeyManagers();
    }

    /** Truststore: CA laboratorium, opcjonalnie razem z domyślnymi CA JDK (dodatkowe CA, nie zamiast). */
    static TrustManager[] trustManagers(X509Certificate ca, boolean withDefaults) throws Exception {
        KeyStore ts = KeyStore.getInstance("PKCS12");
        ts.load(null, null);
        if (withDefaults) {
            TrustManagerFactory d = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
            d.init((KeyStore) null);
            int i = 0;
            for (X509Certificate c : ((X509TrustManager) d.getTrustManagers()[0]).getAcceptedIssuers()) ts.setCertificateEntry("jdk-" + i++, c);
        }
        ts.setCertificateEntry("lab-ca", ca);
        TrustManagerFactory tmf = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
        tmf.init(ts);
        return tmf.getTrustManagers();
    }

    static X509Certificate firstCert(String p12) throws Exception {
        KeyStore ks = KeyStore.getInstance("PKCS12");
        ks.load(Files.newInputStream(Path.of(p12)), PW);
        return (X509Certificate) ks.getCertificate(ks.aliases().nextElement());
    }

    static String describe(X509Certificate c) throws Exception {
        return "subject=" + c.getSubjectX500Principal().getName() + ", issuer=" + c.getIssuerX500Principal().getName() + ", SAN=" + c.getSubjectAlternativeNames();
    }

    static void start(SSLContext c, int port, boolean needClientAuth, String[] protocols) throws Exception {
        SSLServerSocket ss = (SSLServerSocket) c.getServerSocketFactory().createServerSocket(port, 50, InetAddress.getLoopbackAddress());
        ss.setNeedClientAuth(needClientAuth);
        if (protocols != null) ss.setEnabledProtocols(protocols);
        Thread.ofVirtual().start(() -> {
            while (true) {
                try {
                    SSLSocket s = (SSLSocket) ss.accept();
                    Thread.ofVirtual().start(() -> handle(s));
                } catch (IOException e) { return; }
            }
        });
    }

    static void handle(SSLSocket s) {
        try (s) {
            s.setSoTimeout(3000);
            s.startHandshake();
            SSLSession sess = s.getSession();
            if (sess instanceof ExtendedSSLSession ex) {
                lastSni = ex.getRequestedServerNames().stream().map(n -> n instanceof SNIHostName h ? h.getAsciiName() : n.toString()).reduce("", String::concat);
            }
            try { lastClient = sess.getPeerPrincipal().getName(); } catch (SSLPeerUnverifiedException e) { lastClient = "(brak)"; }
            String line = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8)).readLine();
            OutputStream o = s.getOutputStream();
            if (line != null && line.startsWith("GET ")) {   // odpowiedź HTTP dla HttpClient
                o.write("HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok".getBytes());
            } else o.write(("echo:" + line + "\n").getBytes(StandardCharsets.UTF_8));
            o.flush();
        } catch (IOException e) { /* błąd uzgadniania po stronie serwera */ }
    }

    static String call(SSLContext c, String host, int port, boolean verifyName, String[] protocols, String unused) {
        lastSni = ""; lastClient = "";
        try (SSLSocket s = (SSLSocket) c.getSocketFactory().createSocket()) {
            s.connect(new InetSocketAddress(host, port), 2000);
            s.setSoTimeout(3000);
            SSLParameters p = s.getSSLParameters();
            if (verifyName) p.setEndpointIdentificationAlgorithm("HTTPS");   // bez tego SSLSocket NIE sprawdza nazwy
            if (!host.matches("[0-9.]+")) p.setServerNames(List.of(new SNIHostName(host)));
            if (protocols != null) p.setProtocols(protocols);
            s.setSSLParameters(p);
            s.startHandshake();
            SSLSession sess = s.getSession();
            s.getOutputStream().write("hello\n".getBytes());
            String r = new BufferedReader(new InputStreamReader(s.getInputStream())).readLine();
            return "OK " + sess.getProtocol() + " " + sess.getCipherSuite() + " peer=" + ((X509Certificate) sess.getPeerCertificates()[0]).getSubjectX500Principal().getName() + " odp=" + r;
        } catch (Exception e) {
            return e.getClass().getSimpleName() + ": " + root(e);
        }
    }

    static String root(Throwable e) {
        Throwable r = e;
        while (r.getCause() != null && r.getCause() != r) r = r.getCause();
        return String.valueOf(r.getMessage()).replace('\n', ' ');
    }
}
