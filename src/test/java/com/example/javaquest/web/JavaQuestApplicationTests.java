package com.example.javaquest.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.util.LinkedMultiValueMap;

/**
 * Aplikacja uruchomiona tak jak naprawde: przez {@code main()} (ono wylacza m.in. Flyway i wlacza
 * multipart) i z prawdziwym serwerem HTTP. Baza to H2, wiec test nie wymaga dzialajacego PostgreSQL.
 */
@SpringBootTest(classes = JavaQuestApplication.class,
        useMainMethod = SpringBootTest.UseMainMethod.ALWAYS,
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "spring.datasource.url=jdbc:h2:nioMemLZF:whole_application;DB_CLOSE_DELAY=-1",
                "app.mail.confirmation-required=false",
                "app.login.max-failures=3"
        })
@ActiveProfiles("h2")
@AutoConfigureMockMvc
class JavaQuestApplicationTests {

    private static final String LESSON = "/api/chapters/_01_fundamentals/lessons/00_JavaPlatformBasics";
    private static final String PASSWORD = "Validation-Local-2026";

    @TempDir
    static Path attachments;

    @Autowired
    private TestRestTemplate http;
    @Autowired
    private MockMvc mvc;

    @DynamicPropertySource
    static void storage(DynamicPropertyRegistry properties) {
        properties.add("platform.attachments.directory", () -> attachments.toString());
    }

    // main() ustawia wlasciwosci systemowe - nie moga wyciec do innych testow w tym samym procesie.
    @AfterAll
    static void clearSystemProperties() {
        System.clearProperty("server.port");
        System.clearProperty("spring.autoconfigure.exclude");
    }

    @Test
    void contextLoads() {
        assertThat(http.getForObject("/actuator/health", JsonNode.class).path("status").asText()).isEqualTo("UP");
    }

    /** Trasy sa czytane z App.jsx, wiec nowa trasa bez wpisu w SpaFallbackController wysypie ten test. */
    @Test
    void everyFrontendRouteReturnsTheApplication() throws Exception {
        String app = Files.readString(Path.of("frontend/src/App.jsx"));
        List<String> routes = Pattern.compile("<Route path=\"([^\"]+)\"").matcher(app).results()
                .map(match -> match.group(1)).toList();
        assertThat(routes).hasSizeGreaterThan(10).contains("/", "/reset-hasla", "/rozdzial/:chapterSlug/:lessonSlug");

        for (String route : routes) {
            if (route.equals("/")) {
                continue; // strone glowna podaje Spring Boot, patrz homePageIsServed()
            }
            mvc.perform(get(route.replaceAll(":\\w+", "x")).param("token", "x"))
                    .andExpect(result -> assertThat(result.getResponse().getForwardedUrl()).as(route)
                            .isEqualTo("/index.html"));
        }
    }

    @Test
    void homePageIsServed() throws Exception {
        assumeTrue(new ClassPathResource("static/index.html").exists(), "frontend nie jest zbudowany");
        mvc.perform(get("/").accept("text/html")).andExpect(forwardedUrl("index.html"));
    }

    /** Po prawdziwym HTTP: MockMvc sam sklada multipart i nie zauwazylby wylaczonej obslugi plikow. */
    @Test
    void attachmentsWorkWithoutExtraConfiguration() {
        String token = login(register(), PASSWORD, "198.51.100.1").getBody().path("token").asText();
        byte[] bytes = "notatki".getBytes(StandardCharsets.UTF_8);
        var form = new LinkedMultiValueMap<String, Object>();
        form.add("file", new ByteArrayResource(bytes) {
            @Override
            public String getFilename() {
                return "notatki.txt";
            }
        });
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);

        var created = http.postForEntity(LESSON + "/attachments", new HttpEntity<>(form, headers), JsonNode.class);

        assertThat(created.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        var downloaded = http.exchange(created.getBody().path("url").asText(), HttpMethod.GET,
                new HttpEntity<>(headers), byte[].class);
        assertThat(downloaded.getBody()).isEqualTo(bytes);
    }

    @Test
    void failedLoginsAreLimitedPerRealClientAddress() {
        String email = register();
        for (int i = 0; i < 3; i++) {
            assertThat(loginStatus(email, "zle-haslo", "203.0.113.7")).isEqualTo(HttpStatus.UNAUTHORIZED);
        }
        assertThat(loginStatus(email, PASSWORD, "203.0.113.7")).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        // Dopisany przez klienta poczatek naglowka nic nie daje: liczy sie adres dodany przez proxy.
        assertThat(loginStatus(email, PASSWORD, "8.8.8.8, 203.0.113.7")).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        // Wlasciciel konta z innego adresu loguje sie normalnie.
        assertThat(loginStatus(email, PASSWORD, "203.0.113.8")).isEqualTo(HttpStatus.OK);
    }

    private String register() {
        String email = "app-" + UUID.randomUUID() + "@example.invalid";
        var response = http.postForEntity("/api/auth/register", Map.of("firstName", "Test", "lastName", "Test",
                "email", email, "password", PASSWORD), JsonNode.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        return email;
    }

    private HttpStatusCode loginStatus(String email, String password, String forwardedFor) {
        return login(email, password, forwardedFor).getStatusCode();
    }

    private org.springframework.http.ResponseEntity<JsonNode> login(String email, String password,
                                                                    String forwardedFor) {
        var headers = new HttpHeaders();
        headers.add("X-Forwarded-For", forwardedFor);
        return http.postForEntity("/api/auth/login",
                new HttpEntity<>(Map.of("email", email, "password", password), headers), JsonNode.class);
    }
}
