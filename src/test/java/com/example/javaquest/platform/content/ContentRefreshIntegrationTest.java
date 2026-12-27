package com.example.javaquest.platform.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.example.javaquest.platform.user.User;
import com.example.javaquest.platform.user.UserRepository;
import com.example.javaquest.web.JavaQuestApplication;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.MockMvcPrint;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/**
 * Zwykly restart nie rusza tresci, przerwane wczytywanie sie cofa, a dane uzytkownikow przezywaja zmiane.
 * Baza nioMemLZF (jak w pozostalych testach z trescia) trzyma dane skompresowane poza sterta: zwykle
 * H2 "mem" ze stara i nowa trescia w jednej transakcji nie miesci sie w 1 GB.
 */
@SpringBootTest(classes = JavaQuestApplication.class, properties = {
        "spring.datasource.url=jdbc:h2:nioMemLZF:content_refresh;DB_CLOSE_DELAY=-1",
        "spring.flyway.enabled=false",
        "spring.autoconfigure.exclude="
                + "org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration,"
                + "org.springframework.boot.autoconfigure.jms.activemq.ActiveMQAutoConfiguration,"
                + "org.springframework.boot.actuate.autoconfigure.tracing.zipkin.ZipkinAutoConfiguration"
})
@ActiveProfiles("h2")
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
class ContentRefreshIntegrationTest {

    private static final String EMAIL = "refresh@example.invalid";
    private static final String LESSON = "/api/chapters/_03_collections/lessons/08_HashMap";
    private static final List<String> CONTENT = List.of("content_blocks", "exercises", "quiz_questions");
    private static final List<String> USER_DATA = List.of("app_user", "app_user_roles", "lesson_progress",
            "quiz_attempts", "quiz_attempt_questions", "lesson_materials");

    @TempDir
    static Path attachments;

    @Autowired
    private ContentBootstrap bootstrap;
    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private UserRepository users;
    @Autowired
    private JdbcTemplate jdbc;

    @DynamicPropertySource
    static void storage(DynamicPropertyRegistry properties) {
        properties.add("platform.attachments.directory", () -> attachments.toString());
    }

    @Test
    void contentIsReloadedOnlyWhenChangedAndUserDataAlwaysSurvives() throws Exception {
        String attachmentUrl = createUserData();
        var userData = rows(USER_DATA);
        assertThat(userData.values()).as("kazda tabela uzytkownika ma dane").noneMatch(List::isEmpty);
        var contentSizes = sizes();
        String fingerprint = fingerprint();

        // Zwykly restart: te same wiersze, czyli te same (najwyzsze) identyfikatory.
        var ids = highestIds();
        bootstrap.init();
        assertThat(highestIds()).isEqualTo(ids);

        // Tresc sie zmienila, ale wczytywanie pada w polowie, juz po skasowaniu starej tresci.
        jdbc.update("update content_state set fingerprint = 'stara'");
        jdbc.update("update lessons set title = 'Stary tytul' where slug = '08_HashMap'");
        jdbc.execute("alter table quiz_questions add constraint awaria check (sort_order < 0) nocheck");
        assertThatThrownBy(bootstrap::init).isInstanceOf(Exception.class);
        assertThat(highestIds()).as("poprzednia tresc wrocila").isEqualTo(ids);
        assertThat(sizes()).isEqualTo(contentSizes);
        assertThat(fingerprint()).as("nastepny start sprobuje ponownie").isEqualTo("stara");
        assertThat(rows(USER_DATA)).isEqualTo(userData);

        // Kolejny start konczy wczytywanie.
        jdbc.execute("alter table quiz_questions drop constraint awaria");
        bootstrap.init();
        assertThat(highestIds()).isNotEqualTo(ids);
        assertThat(sizes()).isEqualTo(contentSizes);
        assertThat(fingerprint()).isEqualTo(fingerprint);
        assertThat(jdbc.queryForObject("select title from lessons where slug = '08_HashMap'", String.class))
                .isNotEqualTo("Stary tytul");
        assertThat(rows(USER_DATA)).isEqualTo(userData);
        perform(get(attachmentUrl)).andExpect(status().isOk()).andExpect(content().bytes(new byte[]{1, 2, 3}));
    }

    @Test
    void contentTablesHaveLessonIndexes() {
        for (String table : CONTENT) {
            assertThat(jdbc.queryForObject("select count(*) from information_schema.indexes "
                    + "where lower(index_name) = ?", Integer.class, table + "_lesson")).as(table).isEqualTo(1);
        }
    }

    private String createUserData() throws Exception {
        User account = new User("Refresh", "Test", EMAIL, "hash");
        account.setEnabled(true);
        users.save(account);
        perform(put(LESSON + "/progress").contentType(MediaType.APPLICATION_JSON).content("{\"completed\":true}"))
                .andExpect(status().isOk());
        JsonNode attempt = json.readTree(perform(post(LESSON + "/quiz/attempts")).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
        perform(post(LESSON + "/quiz/attempts/" + attempt.path("id").asLong() + "/answers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of(
                        "position", attempt.path("questions").get(0).path("position").asInt(), "option", "A"))))
                .andExpect(status().isOk());
        return json.readTree(perform(multipart(LESSON + "/attachments")
                .file(new MockMultipartFile("file", "notatki.bin", "application/octet-stream", new byte[]{1, 2, 3})))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()).path("url").asText();
    }

    private org.springframework.test.web.servlet.ResultActions perform(MockHttpServletRequestBuilder request)
            throws Exception {
        return mvc.perform(request.with(user(EMAIL)));
    }

    private Map<String, List<Map<String, Object>>> rows(List<String> tables) {
        var result = new LinkedHashMap<String, List<Map<String, Object>>>();
        tables.forEach(table -> result.put(table, jdbc.queryForList("select * from " + table + " order by 1")));
        return result;
    }

    private List<Long> sizes() {
        return CONTENT.stream().map(t -> jdbc.queryForObject("select count(*) from " + t, Long.class)).toList();
    }

    private List<Long> highestIds() {
        return CONTENT.stream().map(t -> jdbc.queryForObject("select max(id) from " + t, Long.class)).toList();
    }

    private String fingerprint() {
        return jdbc.queryForObject("select fingerprint from content_state", String.class);
    }
}
