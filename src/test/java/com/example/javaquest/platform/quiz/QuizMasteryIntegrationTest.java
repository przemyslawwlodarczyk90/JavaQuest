package com.example.javaquest.platform.quiz;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import com.example.javaquest.platform.chapter.CourseTrack;
import com.example.javaquest.platform.chapter.LessonRepository;
import com.example.javaquest.platform.content.QuizQuestion;
import com.example.javaquest.platform.content.QuizQuestionRepository;
import com.example.javaquest.platform.user.User;
import com.example.javaquest.platform.user.UserRepository;
import com.example.javaquest.web.JavaQuestApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

/**
 * Pelny przeplyw quiz -> mastery na prawdziwym kontekscie platformy (H2 w pamieci, prawdziwa tresc
 * lekcji z JSON) z przestawialnym zegarem - zaden test nie zalezy od realnej daty.
 * Kazdy test pracuje na wlasnych, swiezych uzytkownikach, bo kontekst (i baza) jest wspolny.
 */
@SpringBootTest(classes = {JavaQuestApplication.class, QuizMasteryIntegrationTest.ClockConfig.class},
        properties = {
                "spring.datasource.url=jdbc:h2:nioMemLZF:quiz_mastery;DB_CLOSE_DELAY=-1",
                "spring.flyway.enabled=false",
                "spring.autoconfigure.exclude="
                        + "org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration,"
                        + "org.springframework.boot.autoconfigure.jms.activemq.ActiveMQAutoConfiguration,"
                        + "org.springframework.boot.actuate.autoconfigure.tracing.zipkin.ZipkinAutoConfiguration"
        })
@ActiveProfiles("h2")
@org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc(print = org.springframework.boot.test.autoconfigure.web.servlet.MockMvcPrint.NONE)
class QuizMasteryIntegrationTest {

    private static final String CHAPTER = "_03_collections";
    private static final String LESSON = "08_HashMap";

    /** Zegar, ktory test przestawia recznie. */
    static final class MutableClock extends Clock {
        private Instant now = Instant.parse("2026-01-05T20:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    @TestConfiguration
    static class ClockConfig {
        @Bean
        @Primary
        MutableClock testClock() {
            return new MutableClock();
        }
    }

    @Autowired
    private QuizService quizService;
    @Autowired
    private org.springframework.test.web.servlet.MockMvc mvc;
    @Autowired
    private com.example.javaquest.platform.mastery.LearningSummaryService summaryService;
    @Autowired
    private com.example.javaquest.platform.progress.LessonProgressRepository progressRepository;
    @Autowired
    private QuizAttemptRepository attemptRepository;
    @Autowired
    private LessonRepository lessonRepository;
    @Autowired
    private QuizQuestionRepository questionRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private MutableClock clock;
    @Autowired
    private TransactionTemplate transactionTemplate;
    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @Test
    void guestCanBrowseLessonsAndPreviewQuestionsWithoutAccessToScoredAttempts() throws Exception {
        String chapter = "/api/chapters/" + CHAPTER;
        String lesson = chapter + "/lessons/" + LESSON;
        mvc.perform(get("/api/chapters")).andExpect(status().isOk());
        mvc.perform(get(chapter + "/lessons")).andExpect(status().isOk());
        mvc.perform(get(lesson + "/theory")).andExpect(status().isOk());
        mvc.perform(get(lesson + "/exercises")).andExpect(status().isOk());
        mvc.perform(get(lesson + "/quiz/preview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].options.A").isString())
                .andExpect(jsonPath("$[0].correctOption").doesNotExist())
                .andExpect(jsonPath("$[0].explanation").doesNotExist());
        mvc.perform(get(lesson + "/quiz")).andExpect(status().isUnauthorized());
        mvc.perform(post(lesson + "/quiz/attempts")).andExpect(status().isUnauthorized());
        mvc.perform(post(lesson + "/quiz/attempts/1/answers")).andExpect(status().isUnauthorized());
        mvc.perform(put(lesson + "/progress")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/mastery/summary")).andExpect(status().isUnauthorized());
    }

    @Test
    void dashboardEndpointsProtectAccountsAndShowUpcomingExpiryWithConfiguredRules() throws Exception {
        String email = newUser();
        solve(email, 20);
        clock.advance(Duration.ofDays(1));
        solve(email, 20);
        clock.advance(Duration.ofDays(54));
        var requestUser = org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user(email);
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/mastery/expiring"))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isUnauthorized());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/mastery/expiring").with(requestUser))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isOk())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$[0].chapterSlug").value(CHAPTER))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$[0].daysRemaining").value(6))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$[0].boundary").doesNotExist());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/mastery/expiring")
                        .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user(newUser())))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.length()").value(0));
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/mastery/rules").with(requestUser))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.twoStarDays").value(60))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.threeStarDays").value(120));
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/mastery/quote?exclude=5").with(requestUser))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.id").value(org.hamcrest.Matchers.not(5)))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.sourceText").isNotEmpty());
    }

    private String newUser() {
        String email = UUID.randomUUID() + "@example.com";
        User user = new User("Test", "User", email, "x");
        user.setEnabled(true);
        userRepository.save(user);
        return email;
    }

    private Map<Integer, String> correctOptions() {
        Long lessonId = lessonRepository.findByChapterSlugAndSlug(CHAPTER, LESSON).orElseThrow().getId();
        return questionRepository.findByLessonIdOrderBySortOrderAsc(lessonId).stream()
                .collect(Collectors.toMap(QuizQuestion::getSortOrder, QuizQuestion::getCorrectOption));
    }

    /** position -> numer pytania w lekcji dla podejscia. */
    private Map<Integer, Integer> questionNos(Long attemptId) {
        return transactionTemplate.execute(status -> attemptRepository.findById(attemptId).orElseThrow()
                .getQuestions().stream()
                .collect(Collectors.toMap(QuizAttemptQuestion::getPosition, QuizAttemptQuestion::getQuestionNo)));
    }

    private static String wrongOption(String correct) {
        return correct.equals("A") ? "B" : "A";
    }

    /** Rozwiazuje cale podejscie: {@code correctAnswers} pierwszych pozycji poprawnie, reszta zle. */
    private QuizService.AnswerResponse solve(String email, int correctAnswers) {
        QuizService.AttemptView attempt = quizService.startAttempt(email, CHAPTER, LESSON);
        Map<Integer, String> correct = correctOptions();
        Map<Integer, Integer> nos = questionNos(attempt.id());
        QuizService.AnswerResponse last = null;
        for (QuizService.QuestionView q : attempt.questions()) {
            String right = correct.get(nos.get(q.position()));
            String option = q.position() < correctAnswers ? right : wrongOption(right);
            last = quizService.answer(email, CHAPTER, LESSON, attempt.id(), q.position(), option);
        }
        return last;
    }

    @Test
    void firstPassGivesStarButRepeatingImmediatelyDoesNot() {
        String email = newUser();
        assertThat(quizService.getStatus(email, CHAPTER, LESSON).mastery().stars()).isZero();
        assertThat(quizService.getStatus(email, CHAPTER, LESSON).masteryAvailable()).isTrue();

        QuizService.AnswerResponse first = solve(email, 20);
        assertThat(first.result().passed()).isTrue();
        assertThat(first.masteryBefore()).isZero();
        assertThat(first.masteryAfter()).isEqualTo(1);
        var user = userRepository.findByEmail(email).orElseThrow();
        progressRepository.save(new com.example.javaquest.platform.progress.LessonProgress(user, CHAPTER, LESSON));
        var summary = summaryService.forUser(user);
        assertThat(summary.points()).isEqualTo(1);
        assertThat(summary.completedLessons()).isEqualTo(1);
        assertThat(summary.totalLessons()).isGreaterThan(437);
        assertThat(summary.courses()).extracting(course -> course.track())
                .containsExactlyInAnyOrder(CourseTrack.values());

        clock.advance(Duration.ofHours(1));
        QuizService.AnswerResponse again = solve(email, 20);
        assertThat(again.result().passed()).as("quiz zaliczony i zapisany").isTrue();
        assertThat(again.masteryAfter()).as("ale gwiazdka bez zmian - za wczesnie").isEqualTo(1);

        clock.advance(Duration.ofHours(21));
        QuizService.AnswerResponse spaced = solve(email, 20);
        assertThat(spaced.masteryBefore()).isEqualTo(1);
        assertThat(spaced.masteryAfter()).isEqualTo(2);
        assertThat(quizService.getStatus(email, CHAPTER, LESSON).mastery().stars()).isEqualTo(2);
        assertThat(summaryService.forUser(user).points()).isEqualTo(2);
        clock.advance(Duration.ofDays(61));
        assertThat(summaryService.forUser(user).points()).isEqualTo(1);
    }

    @Test
    void failedQuizChangesNothingAndRetryBringsBackWrongQuestions() {
        String email = newUser();
        QuizService.AnswerResponse failed = solve(email, 10);
        assertThat(failed.result().passed()).isFalse();
        assertThat(failed.masteryBefore()).isZero();
        assertThat(failed.masteryAfter()).isZero();

        Long firstId = attemptRepository
                .findFirstByUserAndChapterSlugAndLessonSlugAndFinishedAtIsNotNullOrderByFinishedAtDesc(
                        userRepository.findByEmail(email).orElseThrow(), CHAPTER, LESSON)
                .orElseThrow().getId();
        Set<Integer> wrongBefore = questionNos(firstId).entrySet().stream()
                .filter(e -> e.getKey() >= 10).map(Map.Entry::getValue).collect(Collectors.toSet());

        QuizService.AttemptView retry = quizService.startAttempt(email, CHAPTER, LESSON);
        assertThat(retry.id()).isNotEqualTo(firstId);
        Set<Integer> retryNos = new HashSet<>(questionNos(retry.id()).values());
        retryNos.retainAll(wrongBefore);
        assertThat(retryNos).as("do 5 pytan wczesniej blednych wraca w powtorce").hasSize(5);

        // Ponowna proba moze zaliczyc - i wtedy dopiero pierwsza gwiazdka
        Map<Integer, String> correct = correctOptions();
        Map<Integer, Integer> nos = questionNos(retry.id());
        QuizService.AnswerResponse last = null;
        for (QuizService.QuestionView q : retry.questions()) {
            last = quizService.answer(email, CHAPTER, LESSON, retry.id(), q.position(),
                    correct.get(nos.get(q.position())));
        }
        assertThat(last.masteryAfter()).isEqualTo(1);
    }

    @Test
    void answeringTheSameQuestionTwiceIsRejected() {
        String email = newUser();
        QuizService.AttemptView attempt = quizService.startAttempt(email, CHAPTER, LESSON);
        quizService.answer(email, CHAPTER, LESSON, attempt.id(), 0, "A");
        assertThatThrownBy(() -> quizService.answer(email, CHAPTER, LESSON, attempt.id(), 0, "B"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
        // ponowny start nie losuje nowego podejscia, tylko wznawia to samo
        assertThat(quizService.startAttempt(email, CHAPTER, LESSON).id()).isEqualTo(attempt.id());
    }

    /** Grafika wyjasnienia zdradza odpowiedz, wiec przed odpowiedzia nie moze byc w zadnym widoku. */
    @Test
    void explanationImageIsSentOnlyAfterTheQuestionIsAnswered() throws Exception {
        Long lessonId = lessonRepository.findByChapterSlugAndSlug(CHAPTER, LESSON).orElseThrow().getId();
        jdbcTemplate.update("update quiz_questions set image = 'java/test.svg', image_alt = 'opis' where lesson_id = ?",
                lessonId);
        try {
            String email = newUser();
            String quiz = "/api/chapters/" + CHAPTER + "/lessons/" + LESSON + "/quiz";
            var user = org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user(email);
            QuizService.AttemptView attempt = quizService.startAttempt(email, CHAPTER, LESSON);
            var noImage = org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
                    .string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("java/test.svg")));
            mvc.perform(get(quiz + "/preview")).andExpect(status().isOk()).andExpect(noImage);
            mvc.perform(get(quiz).with(user)).andExpect(status().isOk()).andExpect(noImage);

            QuizService.AnswerResponse answer = quizService.answer(email, CHAPTER, LESSON, attempt.id(), 0, "A");
            assertThat(answer.image()).isEqualTo("java/test.svg");
            assertThat(answer.imageAlt()).isEqualTo("opis");
            mvc.perform(get(quiz).with(user))
                    .andExpect(jsonPath("$.activeAttempt.questions[0].answer.image").value("java/test.svg"))
                    .andExpect(jsonPath("$.activeAttempt.questions[0].answer.imageAlt").value("opis"))
                    .andExpect(jsonPath("$.activeAttempt.questions[1].answer").doesNotExist());
        } finally {
            jdbcTemplate.update("update quiz_questions set image = null, image_alt = null where lesson_id = ?", lessonId);
        }
    }

    @Test
    void finishedAttemptCannotBeSubmittedAgain() {
        String email = newUser();
        solve(email, 20);
        Long id = attemptRepository
                .findFirstByUserAndChapterSlugAndLessonSlugAndFinishedAtIsNotNullOrderByFinishedAtDesc(
                        userRepository.findByEmail(email).orElseThrow(), CHAPTER, LESSON)
                .orElseThrow().getId();
        assertThatThrownBy(() -> quizService.answer(email, CHAPTER, LESSON, id, 19, "A"))
                .isInstanceOf(ResponseStatusException.class);
        assertThat(quizService.getStatus(email, CHAPTER, LESSON).mastery().stars()).isEqualTo(1);
    }

    @Test
    void usersDoNotShareMastery() {
        String alice = newUser();
        String bob = newUser();
        solve(alice, 20);
        assertThat(quizService.getStatus(alice, CHAPTER, LESSON).mastery().stars()).isEqualTo(1);
        assertThat(quizService.getStatus(bob, CHAPTER, LESSON).mastery().stars()).isZero();
    }

    @Test
    void attemptsOfOneUserNeverTouchAnotherUsersAttempt() {
        String alice = newUser();
        String bob = newUser();
        QuizService.AttemptView attempt = quizService.startAttempt(alice, CHAPTER, LESSON);
        assertThatThrownBy(() -> quizService.answer(bob, CHAPTER, LESSON, attempt.id(), 0, "A"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
        assertThat(quizService.getStatus(bob, CHAPTER, LESSON).activeAttempt()).isNull();
    }
}
