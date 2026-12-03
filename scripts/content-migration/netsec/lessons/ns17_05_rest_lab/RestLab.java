import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.io.File;
import java.io.FileInputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.Key;
import java.security.KeyStore;
import java.security.SecureRandom;
import java.security.cert.Certificate;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Build Lab 17/05: szyfrowanie w tranzycie (PostgreSQL: sslmode disable/require/verify-full) i w spoczynku (kolumna PESEL
 * szyfrowana kopertowo: klucz danych z KMS w LocalStack, AES-GCM w aplikacji; pgcrypto i wyciek klucza do logu; rotacja
 * ReEncrypt; crypto-shredding przez wyłączenie klucza KMS). Wymaga Dockera; tworzy kontenery ns17pg i ns17kms i je usuwa.
 * Uruchom: java -cp "libs/*" RestLab.java [--json]
 * libs/postgresql-42.7.8.jar z Maven Central, SHA-256 2a32a9dcbc42d67a50ad3a0de5efd102c8d2be46720045f2cbd6689f160ab7c7
 */
public class RestLab {
    static final Map<String, String> OUT = new LinkedHashMap<>();
    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "") + "\""; }
    static void put(String k, Object v) { OUT.put(k, v instanceof String s ? q(s) : String.valueOf(v)); }
    static final SecureRandom RNG = new SecureRandom();
    static final HttpClient HTTP = HttpClient.newHttpClient();
    static final String KMS = "http://127.0.0.1:54566/";
    static int kmsCalls = 0;

    static String sh(String... cmd) throws Exception {
        Process p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        String o = new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        p.waitFor();
        return o.trim();
    }

    static String kms(String op, String json) throws Exception {
        kmsCalls++;
        HttpRequest r = HttpRequest.newBuilder(URI.create(KMS)).header("Content-Type", "application/x-amz-json-1.1")
                .header("X-Amz-Target", "TrentService." + op)
                .header("Authorization", "AWS4-HMAC-SHA256 Credential=test/20261203/eu-central-1/kms/aws4_request, SignedHeaders=host, Signature=0")
                .POST(HttpRequest.BodyPublishers.ofString(json)).build();
        HttpResponse<String> resp = HTTP.send(r, HttpResponse.BodyHandlers.ofString());
        if (resp.statusCode() >= 300) throw new IllegalStateException(op + " → HTTP " + resp.statusCode() + " " + resp.body());
        return resp.body();
    }
    static String js(String json, String field) {
        Matcher m = Pattern.compile("\"" + field + "\"\\s*:\\s*\"([^\"]*)\"").matcher(json);
        return m.find() ? m.group(1) : null;
    }

    static byte[] gcm(int mode, byte[] key, byte[] nonce, byte[] aad, byte[] in) throws Exception {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(mode, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, nonce));
        c.updateAAD(aad);
        return c.doFinal(in);
    }

    static String pem(String type, byte[] der) {
        return "-----BEGIN " + type + "-----\n" + Base64.getMimeEncoder(64, "\n".getBytes()).encodeToString(der) + "\n-----END " + type + "-----\n";
    }

    public static void main(String[] args) throws Exception {
        String keytool = System.getProperty("java.home") + File.separator + "bin" + File.separator + "keytool";
        Path dir = Files.createTempDirectory("ns17pki");
        String ca = dir.resolve("ca.p12").toString(), srv = dir.resolve("srv.p12").toString();
        try {
            // ---------- PKI: CA i certyfikat serwera z SAN=localhost
            sh(keytool, "-genkeypair", "-alias", "ca", "-keyalg", "EC", "-groupname", "secp256r1", "-dname", "CN=Lab17 CA", "-ext", "bc:c", "-validity", "2",
                    "-keystore", ca, "-storetype", "PKCS12", "-storepass", "changeit");
            sh(keytool, "-genkeypair", "-alias", "srv", "-keyalg", "EC", "-groupname", "secp256r1", "-dname", "CN=localhost", "-validity", "2",
                    "-keystore", srv, "-storetype", "PKCS12", "-storepass", "changeit");
            sh(keytool, "-certreq", "-alias", "srv", "-keystore", srv, "-storepass", "changeit", "-file", dir.resolve("srv.csr").toString());
            sh(keytool, "-gencert", "-alias", "ca", "-keystore", ca, "-storepass", "changeit", "-infile", dir.resolve("srv.csr").toString(),
                    "-outfile", dir.resolve("srv.crt").toString(), "-rfc", "-ext", "SAN=dns:localhost", "-validity", "2");
            sh(keytool, "-exportcert", "-alias", "ca", "-keystore", ca, "-storepass", "changeit", "-rfc", "-file", dir.resolve("ca.crt").toString());
            KeyStore ks = KeyStore.getInstance("PKCS12"); try (FileInputStream f = new FileInputStream(srv)) { ks.load(f, "changeit".toCharArray()); }
            Key k = ks.getKey("srv", "changeit".toCharArray());
            Files.writeString(dir.resolve("srv.key"), pem("PRIVATE KEY", k.getEncoded()));

            // ---------- kontenery
            sh("docker", "rm", "-f", "ns17pg", "ns17kms");
            sh("docker", "run", "-d", "--name", "ns17pg", "-e", "POSTGRES_PASSWORD=Lab17-Haslo", "-p", "127.0.0.1:55432:5432", "postgres:18.6-alpine",
                    "-c", "log_statement=all");
            sh("docker", "run", "-d", "--name", "ns17kms", "-e", "SERVICES=kms", "-p", "127.0.0.1:54566:4566", "localstack/localstack:4.9");
            for (int i = 0; i < 60 && !sh("docker", "exec", "ns17pg", "pg_isready", "-U", "postgres").contains("accepting"); i++) Thread.sleep(1000);
            Thread.sleep(2000);
            for (String fn : new String[]{"srv.crt", "srv.key"}) sh("docker", "cp", dir.resolve(fn).toString(), "ns17pg:/var/lib/postgresql/" + fn);
            sh("docker", "exec", "-u", "root", "ns17pg", "sh", "-c", "chown postgres /var/lib/postgresql/srv.* && chmod 600 /var/lib/postgresql/srv.key");
            sh("docker", "exec", "ns17pg", "psql", "-U", "postgres", "-c", "ALTER SYSTEM SET ssl_cert_file='/var/lib/postgresql/srv.crt'");
            sh("docker", "exec", "ns17pg", "psql", "-U", "postgres", "-c", "ALTER SYSTEM SET ssl_key_file='/var/lib/postgresql/srv.key'");
            sh("docker", "exec", "ns17pg", "psql", "-U", "postgres", "-c", "ALTER SYSTEM SET ssl=on");
            put("pg_reload", sh("docker", "exec", "ns17pg", "psql", "-U", "postgres", "-tAc", "SELECT pg_reload_conf()"));
            Thread.sleep(1000);

            // ---------- TLS do bazy: cztery tryby
            String url = "jdbc:postgresql://localhost:55432/postgres";
            String ssl = "SELECT ssl, version, cipher FROM pg_stat_ssl WHERE pid = pg_backend_pid()";
            String[][] modes = {{"disable", "localhost"}, {"require", "localhost"}, {"verify-full", "localhost"}, {"verify-full", "127.0.0.1"}, {"verify-ca", "127.0.0.1"}};
            StringBuilder tls = new StringBuilder();
            for (String[] m : modes) {
                Properties p = new Properties(); p.setProperty("user", "postgres"); p.setProperty("password", "Lab17-Haslo"); p.setProperty("sslmode", m[0]);
                if (m[0].startsWith("verify")) p.setProperty("sslrootcert", dir.resolve("ca.crt").toString());
                try (Connection c = DriverManager.getConnection(url.replace("localhost", m[1]), p); ResultSet rs = c.createStatement().executeQuery(ssl)) {
                    rs.next(); tls.append(m[0]).append("@").append(m[1]).append(" → ssl=").append(rs.getBoolean(1)).append(" ").append(rs.getString(2)).append(" ").append(rs.getString(3)).append(";");
                } catch (Exception e) { tls.append(m[0]).append("@").append(m[1]).append(" → ").append(e.getMessage().split("\n")[0]).append(";"); }
            }
            put("tls_modes", tls.toString());

            Properties p = new Properties(); p.setProperty("user", "postgres"); p.setProperty("password", "Lab17-Haslo");
            p.setProperty("sslmode", "verify-full"); p.setProperty("sslrootcert", dir.resolve("ca.crt").toString());
            try (Connection c = DriverManager.getConnection(url, p); Statement st = c.createStatement()) {
                // ---------- pgcrypto: klucz w zapytaniu → w logu serwera
                st.execute("CREATE EXTENSION IF NOT EXISTS pgcrypto");
                st.execute("CREATE TABLE klient_pgc (id int primary key, pesel bytea)");
                st.execute("INSERT INTO klient_pgc VALUES (1, pgp_sym_encrypt('85010112345', 'Tajny-Klucz-Kolumny'))");
                Thread.sleep(500);
                String log = sh("docker", "logs", "ns17pg");
                put("pgcrypto_log", log.lines().filter(l -> l.contains("pgp_sym_encrypt") && l.contains("INSERT")).findFirst().orElse("(brak)").replaceAll("^.*LOG:", "LOG:"));

                // ---------- KMS: klucz główny (KEK) i szyfrowanie kopertowe
                String keyId = js(kms("CreateKey", "{\"Description\":\"lab17 pesel KEK\",\"KeyUsage\":\"ENCRYPT_DECRYPT\",\"KeySpec\":\"SYMMETRIC_DEFAULT\"}"), "KeyId");
                kms("CreateAlias", "{\"AliasName\":\"alias/lab17-pesel\",\"TargetKeyId\":\"" + keyId + "\"}");
                String dk = kms("GenerateDataKey", "{\"KeyId\":\"alias/lab17-pesel\",\"KeySpec\":\"AES_256\",\"EncryptionContext\":{\"tabela\":\"klient\",\"kolumna\":\"pesel\"}}");
                byte[] dek = Base64.getDecoder().decode(js(dk, "Plaintext"));
                String dekBlob = js(dk, "CiphertextBlob");
                put("kms_key", keyId.substring(0, 8) + "…");
                put("dek_len", dek.length); put("dek_blob_len", Base64.getDecoder().decode(dekBlob).length);
                st.execute("CREATE TABLE dek (id int primary key, blob text, created timestamptz default now())");
                st.execute("CREATE TABLE klient (id int primary key, nazwisko text, pesel_ct bytea, dek_id int references dek)");
                try (PreparedStatement ps = c.prepareStatement("INSERT INTO dek(id, blob) VALUES (1, ?)")) { ps.setString(1, dekBlob); ps.execute(); }
                String[][] rows = {{"1001", "Kowalska", "85010112345"}, {"1002", "Nowak", "92072254321"}, {"1003", "Wiśniewski", "78123099887"}};
                long t0 = System.nanoTime();
                try (PreparedStatement ps = c.prepareStatement("INSERT INTO klient VALUES (?,?,?,1)")) {
                    for (String[] r : rows) {
                        byte[] nonce = new byte[12]; RNG.nextBytes(nonce);
                        byte[] ct = gcm(Cipher.ENCRYPT_MODE, dek, nonce, ("klient|pesel|" + r[0]).getBytes(), r[2].getBytes());
                        ps.setInt(1, Integer.parseInt(r[0])); ps.setString(2, r[1]); ps.setBytes(3, ByteBuffer.allocate(12 + ct.length).put(nonce).put(ct).array()); ps.execute();
                    }
                }
                put("encrypt_ms", Math.round((System.nanoTime() - t0) / 1e5) / 10.0);
                java.util.Arrays.fill(dek, (byte) 0);              // klucz danych w jawnej postaci tylko na czas użycia
                // widok administratora bazy
                StringBuilder dba = new StringBuilder();
                try (ResultSet rs = st.executeQuery("SELECT id, nazwisko, encode(pesel_ct,'hex') FROM klient ORDER BY id")) {
                    while (rs.next()) dba.append(rs.getInt(1)).append(" | ").append(rs.getString(2)).append(" | ").append(rs.getString(3), 0, 40).append("…;");
                }
                put("dba_view", dba.toString());
                // odczyt: Decrypt DEK (z kontekstem) → AES-GCM
                int before = kmsCalls;
                String blob; try (ResultSet rs = st.executeQuery("SELECT blob FROM dek WHERE id = 1")) { rs.next(); blob = rs.getString(1); }
                byte[] dek2 = Base64.getDecoder().decode(js(kms("Decrypt", "{\"CiphertextBlob\":\"" + blob + "\",\"EncryptionContext\":{\"tabela\":\"klient\",\"kolumna\":\"pesel\"}}"), "Plaintext"));
                List<String> plain = new ArrayList<>();
                try (ResultSet rs = st.executeQuery("SELECT id, pesel_ct FROM klient ORDER BY id")) {
                    while (rs.next()) { ByteBuffer b = ByteBuffer.wrap(rs.getBytes(2)); byte[] n = new byte[12]; b.get(n); byte[] ct = new byte[b.remaining()]; b.get(ct);
                        plain.add(rs.getInt(1) + "=" + new String(gcm(Cipher.DECRYPT_MODE, dek2, n, ("klient|pesel|" + rs.getInt(1)).getBytes(), ct))); }
                }
                put("app_view", String.join(", ", plain)); put("kms_calls_read", kmsCalls - before);
                // zły kontekst szyfrowania
                try { kms("Decrypt", "{\"CiphertextBlob\":\"" + blob + "\",\"EncryptionContext\":{\"tabela\":\"inna\"}}"); put("ctx_wrong", "odszyfrowano?!"); }
                catch (Exception e) { put("ctx_wrong", e.getMessage().replaceAll("\\s+", " ").substring(0, Math.min(140, e.getMessage().length()))); }
                // rotacja KEK: ReEncrypt bloba DEK, dane bez zmian
                kms("EnableKeyRotation", "{\"KeyId\":\"" + keyId + "\"}");
                put("rotation_status", js(kms("GetKeyRotationStatus", "{\"KeyId\":\"" + keyId + "\"}").replace("true", "\"true\"").replace("false", "\"false\""), "KeyRotationEnabled"));
                String ctx = "{\"tabela\":\"klient\",\"kolumna\":\"pesel\"}", re;
                try {
                    re = js(kms("ReEncrypt", "{\"CiphertextBlob\":\"" + blob + "\",\"SourceKeyId\":\"" + keyId + "\",\"DestinationKeyId\":\"" + keyId + "\",\"SourceEncryptionContext\":" + ctx + ",\"DestinationEncryptionContext\":" + ctx + "}"), "CiphertextBlob");
                    put("reencrypt_api", "ReEncrypt");
                } catch (IllegalStateException e) {   // LocalStack: ReEncrypt bywa niezaimplementowany w pełni — to samo przez Decrypt + Encrypt
                    String pt = js(kms("Decrypt", "{\"CiphertextBlob\":\"" + blob + "\",\"EncryptionContext\":" + ctx + "}"), "Plaintext");
                    re = js(kms("Encrypt", "{\"KeyId\":\"" + keyId + "\",\"Plaintext\":\"" + pt + "\",\"EncryptionContext\":" + ctx + "}"), "CiphertextBlob");
                    put("reencrypt_api", "Decrypt + Encrypt (ReEncrypt w LocalStack: " + e.getMessage().replaceAll("\s+", " ").substring(0, 60) + "…)");
                }
                put("reencrypt_changed", !re.equals(blob));
                // crypto-shredding: wyłączenie KEK
                kms("DisableKey", "{\"KeyId\":\"" + keyId + "\"}");
                try { kms("Decrypt", "{\"CiphertextBlob\":\"" + blob + "\",\"EncryptionContext\":{\"tabela\":\"klient\",\"kolumna\":\"pesel\"}}"); put("shred", "odszyfrowano?!"); }
                catch (Exception e) { put("shred", e.getMessage().replaceAll("\\s+", " ").substring(0, Math.min(140, e.getMessage().length()))); }
                put("kms_calls_total", kmsCalls);
            }
            put("pg_version", sh("docker", "exec", "ns17pg", "postgres", "--version"));
        } finally {
            sh("docker", "rm", "-f", "ns17pg", "ns17kms");
            for (File f : dir.toFile().listFiles()) f.delete();
            dir.toFile().delete();
        }
        put("java", System.getProperty("java.version"));
        if (args.length > 0 && args[0].equals("--json")) {
            StringBuilder sb = new StringBuilder("{");
            OUT.forEach((kk, v) -> sb.append(q(kk)).append(":").append(v).append(","));
            sb.setLength(sb.length() - 1);
            System.out.println(sb.append("}"));
        } else { OUT.forEach((kk, v) -> System.out.println(kk + " = " + v)); System.out.println("RESULT: OK"); }
        System.exit(0);
    }
}
