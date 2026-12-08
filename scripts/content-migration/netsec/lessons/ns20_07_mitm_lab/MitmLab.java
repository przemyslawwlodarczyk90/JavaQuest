import com.sun.net.httpserver.HttpsConfigurator;
import com.sun.net.httpserver.HttpsParameters;
import com.sun.net.httpserver.HttpsServer;
import com.sun.source.tree.*;
import com.sun.source.util.JavacTask;
import com.sun.source.util.TreeScanner;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;
import java.net.http.*;
import java.nio.file.*;
import java.security.*;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;
import javax.net.ssl.*;
import javax.tools.*;

/**
 * Lab 20/07: który klient Java odda sekret serwerowi podstawionemu w miejsce prawdziwego?
 * Cztery serwery HTTPS na loopback (prawdziwy, samopodpisany, zaufane CA lecz inna nazwa, CA inspekcji TLS) i sześć
 * konfiguracji klienta. Serwer liczy odebrane nagłówki Authorization. Potem mTLS i audyt kodu drzewem składni javac.
 * Uruchom: java MitmLab.java [--json]   (tylko JDK; pliki kluczy powstają w katalogu tymczasowym)
 */
public class MitmLab {
    static Path dir;
    static final char[] PW = "changeit".toCharArray();

    static void keytool(String... a) throws Exception {
        List<String> c = new ArrayList<>(List.of(Path.of(System.getProperty("java.home"), "bin", "keytool").toString()));
        c.addAll(List.of(a));
        c.addAll(List.of("-storepass", "changeit"));
        Process p = new ProcessBuilder(c).directory(dir.toFile()).redirectErrorStream(true).start();
        String o = new String(p.getInputStream().readAllBytes());
        if (p.waitFor() != 0) throw new IllegalStateException(String.join(" ", a) + "\n" + o);
    }

    static void ca(String n) throws Exception {
        keytool("-genkeypair", "-alias", n, "-keyalg", "EC", "-groupname", "secp256r1", "-dname", "CN=" + n, "-ext", "bc:c=ca:true", "-keystore", n + ".p12", "-validity", "30");
        keytool("-exportcert", "-alias", n, "-keystore", n + ".p12", "-file", n + ".crt");
    }

    static void leaf(String n, String ca, String ext, String eku) throws Exception {
        keytool("-genkeypair", "-alias", n, "-keyalg", "EC", "-groupname", "secp256r1", "-dname", "CN=" + n, "-ext", ext, "-keystore", n + ".p12", "-validity", "20");
        if (ca == null) return;
        keytool("-certreq", "-alias", n, "-keystore", n + ".p12", "-file", n + ".csr");
        keytool("-gencert", "-alias", ca, "-keystore", ca + ".p12", "-infile", n + ".csr", "-outfile", n + ".crt", "-ext", ext, "-ext", "eku=" + eku, "-validity", "20");
        keytool("-importcert", "-noprompt", "-alias", ca, "-file", ca + ".crt", "-keystore", n + ".p12");
        keytool("-importcert", "-noprompt", "-alias", n, "-file", n + ".crt", "-keystore", n + ".p12");
    }

    static KeyManager[] keys(String n) throws Exception {
        KeyStore ks = KeyStore.getInstance("PKCS12");
        try (InputStream in = Files.newInputStream(dir.resolve(n + ".p12"))) { ks.load(in, PW); }
        KeyManagerFactory f = KeyManagerFactory.getInstance("PKIX");
        f.init(ks, PW);
        return f.getKeyManagers();
    }

    static X509ExtendedTrustManager trust(String... cas) throws Exception {
        KeyStore ks = KeyStore.getInstance("PKCS12");
        ks.load(null, null);
        var cf = java.security.cert.CertificateFactory.getInstance("X.509");
        for (String c : cas) try (InputStream in = Files.newInputStream(dir.resolve(c + ".crt"))) { ks.setCertificateEntry(c, cf.generateCertificate(in)); }
        TrustManagerFactory f = TrustManagerFactory.getInstance("PKIX");
        f.init(ks);
        return (X509ExtendedTrustManager) f.getTrustManagers()[0];
    }

    static SSLContext ctx(KeyManager[] k, TrustManager... t) throws Exception {
        SSLContext c = SSLContext.getInstance("TLS");
        c.init(k, t, null);
        return c;
    }

    static final Map<String, AtomicInteger> stolen = new TreeMap<>();

    static HttpsServer server(String name, String key, boolean needClient) throws Exception {
        HttpsServer s = HttpsServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        SSLContext c = ctx(keys(key), trust("corp-ca"));
        s.setHttpsConfigurator(new HttpsConfigurator(c) {
            @Override public void configure(HttpsParameters p) {
                SSLParameters sp = c.getDefaultSSLParameters();
                sp.setNeedClientAuth(needClient);
                p.setSSLParameters(sp);
            }
        });
        stolen.put(name, new AtomicInteger());
        s.createContext("/", x -> {
            if (x.getRequestHeaders().getFirst("Authorization") != null) stolen.get(name).incrementAndGet();
            x.sendResponseHeaders(200, -1);
            x.close();
        });
        s.start();
        return s;
    }

    static String get(SSLContext c, int port) {
        try (HttpClient h = HttpClient.newBuilder().sslContext(c).build()) {
            var r = h.send(HttpRequest.newBuilder(URI.create("https://localhost:" + port + "/")).header("Authorization", "Bearer sekret").build(), HttpResponse.BodyHandlers.discarding());
            return String.valueOf(r.statusCode());
        } catch (Exception e) { return reason(e); }
    }

    static String getUrlConnection(SSLContext c, int port, HostnameVerifier v) {
        try {
            var u = (HttpsURLConnection) URI.create("https://localhost:" + port + "/").toURL().openConnection();
            u.setSSLSocketFactory(c.getSocketFactory());
            u.setHostnameVerifier(v);
            u.setRequestProperty("Authorization", "Bearer sekret");
            return String.valueOf(u.getResponseCode());
        } catch (Exception e) { return reason(e); }
    }

    static String reason(Throwable e) {
        StringBuilder all = new StringBuilder();
        for (Throwable t = e; t != null; t = t.getCause()) all.append(t.getMessage()).append('|');
        String m = all.toString();
        if (m.contains("PIN")) return "pin";
        if (m.contains("subject alternative") || m.contains("No name matching")) return "nazwa";
        if (m.contains("unable to find valid certification path")) return "zaufanie";
        if (m.contains("certificate_required") || m.contains("bad_certificate") || m.contains("handshake") || m.contains("EOF") || m.contains("reset") || m.contains("aborted")) return "brak certyfikatu klienta";
        return m;
    }

    /** Najgorszy wariant z wielu „poradników”: pusty X509TrustManager. */
    static class TrustAll implements X509TrustManager {
        public void checkClientTrusted(X509Certificate[] c, String a) { }
        public void checkServerTrusted(X509Certificate[] c, String a) { }
        public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
    }

    /** Wersja Extended dodatkowo wyłącza sprawdzanie nazwy, bo JSSE nie dokłada już własnych kontroli. */
    static class TrustAllExt extends X509ExtendedTrustManager {
        public void checkClientTrusted(X509Certificate[] c, String a) { }
        public void checkServerTrusted(X509Certificate[] c, String a) { }
        public void checkClientTrusted(X509Certificate[] c, String a, Socket s) { }
        public void checkServerTrusted(X509Certificate[] c, String a, Socket s) { }
        public void checkClientTrusted(X509Certificate[] c, String a, SSLEngine e) { }
        public void checkServerTrusted(X509Certificate[] c, String a, SSLEngine e) { }
        public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
    }

    /** Pin SPKI DODANY do pełnej walidacji: najpierw PKIX i nazwa, potem porównanie skrótu klucza. */
    static class Pinned extends X509ExtendedTrustManager {
        final X509ExtendedTrustManager d;
        final Set<String> pins;
        Pinned(X509ExtendedTrustManager d, Set<String> pins) { this.d = d; this.pins = pins; }
        void pin(X509Certificate[] c) throws CertificateException {
            if (!pins.contains(spki(c[0]))) throw new CertificateException("PIN mismatch");
        }
        public void checkServerTrusted(X509Certificate[] c, String a) throws CertificateException { d.checkServerTrusted(c, a); pin(c); }
        public void checkServerTrusted(X509Certificate[] c, String a, Socket s) throws CertificateException { d.checkServerTrusted(c, a, s); pin(c); }
        public void checkServerTrusted(X509Certificate[] c, String a, SSLEngine e) throws CertificateException { d.checkServerTrusted(c, a, e); pin(c); }
        public void checkClientTrusted(X509Certificate[] c, String a) throws CertificateException { throw new CertificateException(); }
        public void checkClientTrusted(X509Certificate[] c, String a, Socket s) throws CertificateException { throw new CertificateException(); }
        public void checkClientTrusted(X509Certificate[] c, String a, SSLEngine e) throws CertificateException { throw new CertificateException(); }
        public X509Certificate[] getAcceptedIssuers() { return d.getAcceptedIssuers(); }
    }

    static String spki(X509Certificate c) {
        try { return Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-256").digest(c.getPublicKey().getEncoded())); }
        catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }

    // ------------------------------------------------ audyt kodu drzewem składni javac
    record Finding(String file, long line, String rule) { }

    static List<Finding> audit(Path src) throws Exception {
        List<Finding> out = new ArrayList<>();
        JavaCompiler jc = ToolProvider.getSystemJavaCompiler();
        try (var fm = jc.getStandardFileManager(null, null, null); var fs = Files.list(src)) {
            var files = fs.filter(p -> p.toString().endsWith(".txt") || p.toString().endsWith(".java")).sorted().toList();
            for (Path p : files) {
                String text = Files.readString(p), name = p.getFileName().toString().replace(".txt", "");
                var unit = new SimpleJavaFileObject(URI.create("string:///" + name), JavaFileObject.Kind.SOURCE) {
                    @Override public CharSequence getCharContent(boolean b) { return text; }
                };
                JavacTask task = (JavacTask) jc.getTask(null, fm, d -> { }, null, null, List.of(unit));
                var pos = com.sun.source.util.Trees.instance(task).getSourcePositions();
                for (CompilationUnitTree cu : task.parse()) cu.accept(new TreeScanner<Void, Void>() {
                    void add(Tree t, String r) { out.add(new Finding(name, cu.getLineMap().getLineNumber(pos.getStartPosition(cu, t)), r)); }
                    @Override public Void visitMethod(MethodTree m, Void v) {
                        if (m.getName().contentEquals("checkServerTrusted") && m.getBody() != null && m.getBody().getStatements().isEmpty()) add(m, "pusty checkServerTrusted");
                        if (m.getName().contentEquals("verify") && m.getParameters().size() == 2 && m.getBody() != null && m.getBody().toString().replaceAll("\\s", "").equals("{returntrue;}")) add(m, "verify zwraca true");
                        return super.visitMethod(m, v);
                    }
                    @Override public Void visitLambdaExpression(LambdaExpressionTree l, Void v) {
                        if (l.getParameters().size() == 2 && l.getBody().toString().equals("true")) add(l, "lambda HostnameVerifier → true");
                        return super.visitLambdaExpression(l, v);
                    }
                    @Override public Void visitIdentifier(IdentifierTree i, Void v) {
                        if (Set.of("NoopHostnameVerifier", "TrustAllStrategy", "InsecureTrustManagerFactory").contains(i.getName().toString())) add(i, i.getName().toString());
                        return super.visitIdentifier(i, v);
                    }
                    @Override public Void visitLiteral(LiteralTree l, Void v) {
                        if ("jdk.internal.httpclient.disableHostnameVerification".equals(l.getValue())) add(l, "disableHostnameVerification");
                        return super.visitLiteral(l, v);
                    }
                    @Override public Void visitImport(ImportTree i, Void v) { return null; }
                }, null);
            }
        }
        return out;
    }

    static String q(Object o) { return "\"" + String.valueOf(o).replace("\\", "\\\\").replace("\"", "\\\"") + "\""; }

    public static void main(String[] a) throws Exception {
        dir = Files.createTempDirectory("mitmlab");
        ca("corp-ca");
        ca("inspection-ca");
        leaf("real", "corp-ca", "san=dns:localhost", "serverAuth");
        leaf("selfsigned", null, "san=dns:localhost", null);
        leaf("wrongname", "corp-ca", "san=dns:other.lab", "serverAuth");
        leaf("inspected", "inspection-ca", "san=dns:localhost", "serverAuth");
        leaf("client", "corp-ca", "san=dns:orders", "clientAuth");

        Map<String, HttpsServer> servers = new LinkedHashMap<>();
        for (String n : List.of("real", "selfsigned", "wrongname", "inspected")) servers.put(n, server(n, n, false));
        KeyStore rk = KeyStore.getInstance("PKCS12");
        try (InputStream in = Files.newInputStream(dir.resolve("real.p12"))) { rk.load(in, PW); }
        Set<String> pins = Set.of(spki((X509Certificate) rk.getCertificate("real")));

        interface Client { String call(int port) throws Exception; }
        Map<String, Client> clients = new LinkedHashMap<>();
        SSLContext def = ctx(null, trust("corp-ca")), managed = ctx(null, trust("corp-ca", "inspection-ca"));
        SSLContext all = ctx(null, new TrustAll()), allExt = ctx(null, new TrustAllExt());
        SSLContext pinned = ctx(null, new Pinned(trust("corp-ca", "inspection-ca"), pins));
        clients.put("domyslny", p -> get(def, p));
        clients.put("trustAll", p -> get(all, p));
        clients.put("trustAllExt", p -> get(allExt, p));
        clients.put("verifierTrue", p -> getUrlConnection(def, p, (h, s) -> true));
        clients.put("zarzadzany", p -> get(managed, p));
        clients.put("zarzadzanyPin", p -> get(pinned, p));

        Map<String, Map<String, String>> m = new LinkedHashMap<>();
        for (var c : clients.entrySet()) {
            Map<String, String> row = new LinkedHashMap<>();
            for (var s : servers.entrySet()) row.put(s.getKey(), c.getValue().call(s.getValue().getAddress().getPort()));
            m.put(c.getKey(), row);
        }
        HttpsServer mtls = server("mtls", "real", true);
        String without = get(def, mtls.getAddress().getPort()), with = get(ctx(keys("client"), trust("corp-ca")), mtls.getAddress().getPort());

        Path src = Path.of(a.length > 0 && !a[0].startsWith("--") ? a[0] : "scripts/content-migration/netsec/lessons/ns20_07_mitm_lab/samples");
        List<Finding> f = audit(src);
        int grep = 0;
        try (var fs = Files.list(src)) { for (Path p : fs.toList()) for (String l : Files.readAllLines(p)) if (l.matches(".*(checkServerTrusted|HostnameVerifier|TrustAll).*")) grep++; }

        String json = "{\"matrix\":{" + m.entrySet().stream().map(e -> q(e.getKey()) + ":{" + e.getValue().entrySet().stream().map(x -> q(x.getKey()) + ":" + q(x.getValue())).collect(Collectors.joining(",")) + "}").collect(Collectors.joining(","))
            + "},\"secrets\":{" + stolen.entrySet().stream().map(e -> q(e.getKey()) + ":" + e.getValue()).collect(Collectors.joining(","))
            + "},\"mtls\":{\"without\":" + q(without) + ",\"with\":" + q(with) + "},\"grep\":" + grep + ",\"findings\":["
            + f.stream().map(x -> "{\"file\":" + q(x.file()) + ",\"line\":" + x.line() + ",\"rule\":" + q(x.rule()) + "}").collect(Collectors.joining(",")) + "]}";
        System.out.println(json);
        try (var w = Files.walk(dir)) { w.sorted(Comparator.reverseOrder()).forEach(p -> p.toFile().delete()); }
        System.exit(0);
    }
}
