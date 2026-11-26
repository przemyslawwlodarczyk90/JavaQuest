package lab;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.unboundid.ldap.listener.InMemoryDirectoryServer;
import com.unboundid.ldap.listener.InMemoryDirectoryServerConfig;
import com.unboundid.ldap.listener.InMemoryListenerConfig;
import com.unboundid.ldap.sdk.LDAPConnection;
import com.unboundid.ldap.sdk.LDAPConnectionOptions;
import com.unboundid.ldap.sdk.LDAPException;
import com.unboundid.ldap.sdk.SearchScope;
import com.unboundid.ldap.sdk.SimpleBindRequest;
import com.unboundid.util.ssl.KeyStoreKeyManager;
import com.unboundid.util.ssl.SSLUtil;
import com.unboundid.util.ssl.TrustStoreTrustManager;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.ldap.support.LdapEncoder;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.ldap.DefaultSpringSecurityContextSource;
import org.springframework.security.ldap.authentication.BindAuthenticator;
import org.springframework.security.ldap.authentication.LdapAuthenticationProvider;
import org.springframework.security.ldap.search.FilterBasedLdapUserSearch;
import org.springframework.security.ldap.userdetails.DefaultLdapAuthoritiesPopulator;

import java.io.InputStream;
import java.net.InetAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Wbudowany serwer UnboundID z listenerem LDAPS (certyfikat dla localhost generowany keytoolem)
 * i zwykłym LDAP tylko do porównania filtrów. Konta i hasła są syntetyczne.
 */
class LdapLabTest {

    static final String BASE = "dc=atlas,dc=example";
    static InMemoryDirectoryServer server;
    static int ldapsPort;
    static int ldapPort;

    static void keytool(Path dir, String... args) throws Exception {
        String exe = Path.of(System.getProperty("java.home"), "bin", "keytool").toString();
        List<String> cmd = new java.util.ArrayList<>(List.of(exe));
        cmd.addAll(List.of(args));
        Process p = new ProcessBuilder(cmd).directory(dir.toFile()).redirectErrorStream(true).start();
        String out = new String(p.getInputStream().readAllBytes());
        if (p.waitFor() != 0) throw new IllegalStateException(out);
    }

    @BeforeAll
    static void start() throws Exception {
        Path dir = Files.createTempDirectory("ldap-lab");
        keytool(dir, "-genkeypair", "-alias", "ldap", "-keyalg", "RSA", "-keysize", "2048", "-dname", "CN=localhost",
            "-ext", "SAN=dns:localhost", "-validity", "2", "-keystore", "server.p12", "-storetype", "PKCS12",
            "-storepass", "changeit", "-keypass", "changeit");
        keytool(dir, "-exportcert", "-alias", "ldap", "-keystore", "server.p12", "-storepass", "changeit", "-file", "ldap.cer");
        keytool(dir, "-importcert", "-noprompt", "-alias", "ldap", "-file", "ldap.cer", "-keystore", "trust.p12",
            "-storetype", "PKCS12", "-storepass", "changeit");
        // Klient JNDI (Spring LDAP) ufa tylko certyfikatowi laboratorium.
        System.setProperty("javax.net.ssl.trustStore", dir.resolve("trust.p12").toString());
        System.setProperty("javax.net.ssl.trustStorePassword", "changeit");
        System.setProperty("javax.net.ssl.trustStoreType", "PKCS12");

        SSLUtil serverSsl = new SSLUtil(new KeyStoreKeyManager(dir.resolve("server.p12").toFile(), "changeit".toCharArray(), "PKCS12", "ldap"), null);
        SSLUtil clientSsl = new SSLUtil(new TrustStoreTrustManager(dir.resolve("trust.p12").toFile(), "changeit".toCharArray(), "PKCS12", true));
        InetAddress loopback = InetAddress.getByName("127.0.0.1");
        InMemoryDirectoryServerConfig cfg = new InMemoryDirectoryServerConfig(BASE);
        cfg.setListenerConfigs(
            InMemoryListenerConfig.createLDAPSConfig("ldaps", loopback, 0, serverSsl.createSSLServerSocketFactory(), clientSsl.createSSLSocketFactory()),
            InMemoryListenerConfig.createLDAPConfig("ldap", loopback, 0, null));
        server = new InMemoryDirectoryServer(cfg);
        try (InputStream ldif = LdapLabTest.class.getResourceAsStream("/atlas.ldif")) {
            server.importFromLDIF(true, new com.unboundid.ldif.LDIFReader(ldif));
        }
        server.startListening();
        ldapsPort = server.getListenPort("ldaps");
        ldapPort = server.getListenPort("ldap");
    }

    @AfterAll
    static void stop() {
        server.shutDown(true);
    }

    static LdapAuthenticationProvider provider(String host) {
        DefaultSpringSecurityContextSource ctx = new DefaultSpringSecurityContextSource("ldaps://" + host + ":" + ldapsPort + "/" + BASE);
        // Konto techniczne tylko do wyszukania DN użytkownika; hasło użytkownika sprawdza bind.
        ctx.setUserDn("uid=svc-reports,ou=people," + BASE);
        ctx.setPassword("svc-lab-pass-1");
        ctx.afterPropertiesSet();
        BindAuthenticator authenticator = new BindAuthenticator(ctx);
        authenticator.setUserSearch(new FilterBasedLdapUserSearch("ou=people", "(uid={0})", ctx));
        DefaultLdapAuthoritiesPopulator groups = new DefaultLdapAuthoritiesPopulator(ctx, "ou=groups");
        return new LdapAuthenticationProvider(authenticator, groups);
    }

    static Authentication login(String host, String user, String password) {
        return provider(host).authenticate(new UsernamePasswordAuthenticationToken(user, password));
    }

    @Test
    void bindOverLdapsMapsGroupsToRoles() {
        Authentication ala = login("localhost", "ala", "ala-lab-pass-1");
        Authentication adam = login("localhost", "adam", "adam-lab-pass-1");
        Authentication bartek = login("localhost", "bartek", "bartek-lab-pass-1");
        System.out.println("ala -> " + ala.getAuthorities() + ", adam -> " + adam.getAuthorities() + ", bartek -> " + bartek.getAuthorities());
        assertThat(ala.getAuthorities()).extracting(GrantedAuthority::getAuthority).containsExactly("ROLE_MENTORS");
        assertThat(adam.getAuthorities()).extracting(GrantedAuthority::getAuthority).containsExactly("ROLE_ADMINS");
        assertThat(bartek.getAuthorities()).isEmpty();
    }

    @Test
    void wrongAndEmptyPasswordsAreRejected() {
        assertThatThrownBy(() -> login("localhost", "ala", "zgadywane")).isInstanceOf(BadCredentialsException.class);
        assertThatThrownBy(() -> login("localhost", "ala", "")).isInstanceOf(BadCredentialsException.class);
        System.out.println("REJECT: złe hasło, puste hasło (BindAuthenticator)");
    }

    @Test
    void emptyPasswordBindIsUnauthenticatedNotLogin() throws Exception {
        // RFC 4513: DN + puste hasło to "unauthenticated bind". Klient UnboundID domyślnie go blokuje.
        try (LDAPConnection c = new LDAPConnection("127.0.0.1", ldapPort)) {
            assertThatThrownBy(() -> c.bind(new SimpleBindRequest("uid=ala,ou=people," + BASE, "")))
                .isInstanceOf(LDAPException.class);
        }
        LDAPConnectionOptions loose = new LDAPConnectionOptions();
        loose.setBindWithDNRequiresPassword(false);
        try (LDAPConnection c = new LDAPConnection(loose, "127.0.0.1", ldapPort)) {
            String result;
            try {
                result = c.bind(new SimpleBindRequest("uid=ala,ou=people," + BASE, "")).getResultCode().toString();
            } catch (LDAPException e) {
                result = e.getResultCode().toString();
            }
            System.out.println("UNAUTHENTICATED BIND (serwer UnboundID): " + result);
            assertThat(result).isNotEqualTo("0 (success)");
        }
    }

    @Test
    void ldapsChecksHostnameAgainstCertificate() {
        assertThatThrownBy(() -> login("127.0.0.1", "ala", "ala-lab-pass-1"))
            .rootCause().hasMessageContaining("127.0.0.1");
        System.out.println("REJECT: ldaps://127.0.0.1 — certyfikat wystawiony dla localhost");
    }

    @Test
    void filterInjectionTable() throws Exception {
        JsonNode drills = new ObjectMapper().readTree(LdapLabTest.class.getResourceAsStream("/filter-drills.json"));
        try (LDAPConnection c = new LDAPConnection("127.0.0.1", ldapPort)) {
            c.bind("uid=svc-reports,ou=people," + BASE, "svc-lab-pass-1");
            for (JsonNode d : drills) {
                String input = d.get("input").asText();
                String naive = count(c, "(&(objectClass=inetOrgPerson)(uid=" + input + "))");
                String escaped = LdapEncoder.filterEncode(input);
                String safe = count(c, "(&(objectClass=inetOrgPerson)(uid=" + escaped + "))");
                System.out.printf("%-24s naive=%-12s escaped=%-34s safe=%s%n", input, naive, escaped, safe);
                assertThat(naive).as("naive " + input).isEqualTo(d.get("naive").asText());
                assertThat(escaped).as("escaped " + input).isEqualTo(d.get("escaped").asText());
                assertThat(safe).as("safe " + input).isEqualTo(d.get("safe").asText());
            }
        }
        System.out.println("RESULT: OK");
    }

    static String count(LDAPConnection c, String filter) {
        try {
            return String.valueOf(c.search("ou=people," + BASE, SearchScope.SUB, filter, "uid").getEntryCount());
        } catch (LDAPException e) {
            return "błąd filtra";
        }
    }
}
