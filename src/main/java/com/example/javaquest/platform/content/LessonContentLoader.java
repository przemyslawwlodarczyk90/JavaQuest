package com.example.javaquest.platform.content;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import com.example.javaquest.platform.chapter.ChapterSeedData;
import com.example.javaquest.platform.chapter.CourseTrack;
import com.example.javaquest.platform.chapter.Lesson;
import com.example.javaquest.platform.chapter.LessonRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Wczytuje tresc lekcji (teoria/zadania/quiz) z plikow JSON pod
 * {@code src/main/resources/content/<rozdzial>/<lekcja>.json} - patrz {@link LessonContentFile}
 * dla ksztaltu pliku. Dziala dla KAZDEJ lekcji juz zasilonej przez
 * {@link com.example.javaquest.platform.chapter.ContentSeeder}.
 *
 * <p>Wywolywana przez {@link ContentRefresher} (tylko po zmianie tresci), NIE uruchamiana tutaj
 * bezposrednio jako {@code @PostConstruct}/{@code ApplicationRunner} - {@code @Transactional}
 * ponizej dziala TYLKO, gdy ta metoda jest wywolywana Z ZEWNATRZ, przez proxy AOP wygenerowany
 * dla tego beana. Samo-wywolanie {@code @PostConstruct} na tym samym obiekcie omija proxy (Spring
 * tworzy proxy transakcyjne DOPIERO po zakonczeniu inicjalizacji beana, wiec {@code @PostConstruct}
 * wykonywalby sie na "surowym" obiekcie, bez transakcji) - stad osobny, malutki
 * {@code ContentRefresher}, ktory wstrzykuje TEN bean (dostaje juz gotowy proxy) i wywoluje
 * {@link #load()} z zewnatrz.
 */
@Component
class LessonContentLoader {

    // Co ile PRZETWORZONYCH (nie: pominietych przez "continue") lekcji odswiezyc sesje
    // Hibernate - patrz komentarz przy load() ponizej.
    private static final int SESSION_CLEAR_BATCH_SIZE = 20;

    private final LessonRepository lessonRepository;
    private final ContentBlockRepository contentBlockRepository;
    private final ExerciseRepository exerciseRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final ObjectMapper objectMapper;
    private final EntityManager entityManager;

    LessonContentLoader(LessonRepository lessonRepository, ContentBlockRepository contentBlockRepository,
                         ExerciseRepository exerciseRepository, QuizQuestionRepository quizQuestionRepository,
                         ObjectMapper objectMapper, EntityManager entityManager) {
        this.lessonRepository = lessonRepository;
        this.contentBlockRepository = contentBlockRepository;
        this.exerciseRepository = exerciseRepository;
        this.quizQuestionRepository = quizQuestionRepository;
        this.objectMapper = objectMapper;
        this.entityManager = entityManager;
    }

    // @Transactional trzyma sesje Hibernate otwarta przez CALA metode - bez tego
    // lesson.getChapter().getSlug() (LAZY) rzucalby LazyInitializationException, bo
    // sesja z lessonRepository.findAll() zamyka sie zaraz po zwroceniu wyniku (dokladnie
    // ta sama pulapka co w _23_spring_data_jpa/Lesson09).
    //
    // Zweryfikowane empirycznie (przy 850 lekcjach x ~15-20 wierszy tresci/lekcje, pierwszy
    // realny przebieg tego loadera): BEZ okresowego entityManager.clear() sesja Hibernate
    // rosnie przez CALA petle (nigdy nie jest czyszczona), a auto-flush WYKONYWANY PRZED
    // KAZDYM zapytaniem existsByLessonId() (bo sesja ma "dirty" encje z poprzednich lekcji)
    // skanuje WSZYSTKIE dotychczas zaladowane encje (StatefulPersistenceContext/Cascade) -
    // koszt tego skanowania rosnie z kazda lekcja, dajac kwadratowe spowolnienie calej
    // petli (jstack: main utrzymywal RUNNABLE/wysokie CPU w AbstractFlushingEventListener.
    // prepareEntityFlushes/Cascade.cascadeToOne, NIE w I/O - realna, narastajaca praca, nie
    // deadlock). "findAllWithChapter()" (fetch-join) + okresowe flush()+clear() utrzymuje
    // rozmiar sesji OGRANICZONY (staly narzut per partia), zamiast rosnacym z kazda lekcja -
    // "clear()" jest tu KLUCZOWY (nie tylko "flush()"): to on faktycznie USUWA encje z
    // pamieci sesji, "flush()" sam w sobie tylko wysyla SQL, nie zwalnia PersistenceContext.
    @Transactional
    void load() throws IOException {
        Map<String, List<Lesson>> lessonsByChapter = new HashMap<>();
        for (Lesson lesson : lessonRepository.findAllWithChapter()) {
            lessonsByChapter.computeIfAbsent(lesson.getChapter().getSlug(), slug -> new ArrayList<>()).add(lesson);
        }
        Map<String, ChapterSeedData.ChapterSeed> reviewChapters = new HashMap<>();
        for (var chapter : ChapterSeedData.CHAPTERS) {
            if (supportsReviews(chapter.track()) && !chapter.lessonSlugs().contains("01_FinalTraining")) {
                reviewChapters.put(chapter.slug(), chapter);
            }
        }

        for (var entry : lessonsByChapter.entrySet()) {
            loadChapter(entry.getKey(), entry.getValue(), reviewChapters.get(entry.getKey()));
        }
    }

    private void loadChapter(String chapterSlug, List<Lesson> lessons, ChapterSeedData.ChapterSeed reviewSeed)
            throws IOException {
        lessons.sort(Comparator.comparingInt(Lesson::getSortOrder));
        Map<String, LessonContentFile> sources = new LinkedHashMap<>();
        Lesson existingReview = null;
        int processedSinceClear = 0;
        for (Lesson lesson : lessons) {
            if (Lesson.CHAPTER_REVIEW_SLUG.equals(lesson.getSlug())) {
                existingReview = lesson;
                continue;
            }
            boolean alreadyLoaded = contentBlockRepository.existsByLessonId(lesson.getId());
            boolean reviewSource = reviewSeed != null && reviewSeed.lessonSlugs().contains(lesson.getSlug());
            if (alreadyLoaded && !reviewSource) {
                continue;
            }
            ClassPathResource resource = new ClassPathResource(
                    "content/%s/%s.json".formatted(chapterSlug, lesson.getSlug()));
            if (!resource.exists()) {
                continue;
            }
            LessonContentFile file;
            try (var input = resource.getInputStream()) {
                file = objectMapper.readValue(input, LessonContentFile.class);
            }
            if (!alreadyLoaded) {
                persist(lesson, file);
            }
            if (reviewSource && complete(file)) {
                sources.put(lesson.getSlug(), file);
            }

            if (++processedSinceClear >= SESSION_CLEAR_BATCH_SIZE) {
                entityManager.flush();
                entityManager.clear();
                processedSinceClear = 0;
            }
        }
        if (reviewSeed != null && !sources.isEmpty() && sources.size() == reviewSeed.lessonSlugs().size()) {
            if (existingReview == null || !contentBlockRepository.existsByLessonId(existingReview.getId())) {
                persistReview(reviewSeed, sources);
            }
        } else if (existingReview != null && lessonRepository.countMaterials(existingReview) == 0) {
            lessonRepository.delete(existingReview);
        }
        entityManager.flush();
        entityManager.clear();
    }

    private static boolean supportsReviews(CourseTrack track) {
        return switch (track) {
            case JAVA, JAVASCRIPT, REACT, LINUX -> true;
            default -> false;
        };
    }

    private static boolean complete(LessonContentFile file) {
        return !file.theory().isEmpty() && !file.exercises().isEmpty() && !file.quiz().isEmpty();
    }

    private void persistReview(ChapterSeedData.ChapterSeed chapter, Map<String, LessonContentFile> sources) {
        var source = lessonRepository.findByChapterSlugAndSlug(chapter.slug(), chapter.lessonSlugs().getFirst())
                .orElseThrow();
        String title = "Powtórka rozdziału";
        int order = chapter.lessonSlugs().size();
        var review = lessonRepository.findByChapterSlugAndSlug(chapter.slug(), Lesson.CHAPTER_REVIEW_SLUG)
                .orElseGet(() -> new Lesson(source.getChapter(), Lesson.CHAPTER_REVIEW_SLUG, title, order));
        review.synchronize(title, order);
        lessonRepository.save(review);

        var exercises = sources.values().stream().flatMap(file -> file.exercises().stream()).toList();
        int questionCount = sources.values().stream().mapToInt(file -> file.quiz().size()).sum();
        var intro = new LessonContentFile.TheoryBlockJson("INTRO", title,
                "Quiz losuje pytania z całej puli %d pytań. W zakładce Zadania znajdziesz %d zadań "
                        .formatted(questionCount, exercises.size())
                        + "ze wszystkich lekcji w losowej kolejności. Otwórz zakładkę ponownie, by przetasować zadania.",
                null, null, null);
        persist(review, new LessonContentFile(List.of(intro), exercises, List.of()));

        // Próby zapisują numery pytań, więc dodanie lekcji lub zmiana kolejności nie może ich przesunąć.
        var used = new HashSet<Integer>();
        sources.forEach((slug, file) -> file.quiz().forEach(question -> {
            int number = reviewNumber(slug, question);
            while (!used.add(number)) {
                number++;
            }
            persistQuestion(review, number, question);
        }));
    }

    /**
     * Numer zalezy tylko od lekcji, tresci pytania i kodu. Poprawka wyjasnienia, opcji, liter albo grafiki
     * nie moze go zmienic, bo uzytkownik stracilby historie odpowiedzi na to pytanie. Lekcja jest w kluczu,
     * bo to samo pytanie bywa w kilku lekcjach rozdzialu.
     */
    static int reviewNumber(String lessonSlug, LessonContentFile.QuizQuestionJson question) {
        return Objects.hash(lessonSlug, question.question(), question.code());
    }

    private void persist(Lesson lesson, LessonContentFile file) {
        int order = 0;
        for (LessonContentFile.TheoryBlockJson block : file.theory()) {
            contentBlockRepository.save(new ContentBlock(
                    lesson, order++, blockType(block), block.heading(), block.body(),
                    block.code(), block.image(), block.imageAlt()));
        }

        order = 0;
        for (LessonContentFile.ExerciseJson exercise : file.exercises()) {
            exerciseRepository.save(new Exercise(lesson, order++, exercise.prompt(), exercise.hint(),
                    exercise.solution()));
        }

        order = 0;
        for (LessonContentFile.QuizQuestionJson question : file.quiz()) {
            persistQuestion(lesson, order++, question);
        }
    }

    private static ContentBlockType blockType(LessonContentFile.TheoryBlockJson block) {
        // Lekcje sieci używają także typu EXAMPLE dla przykładów opisowych i ilustrowanych.
        if ("EXAMPLE".equals(block.type())) {
            return block.image() == null ? ContentBlockType.USAGE : ContentBlockType.VISUAL_EXAMPLE;
        }
        return ContentBlockType.valueOf(block.type());
    }

    private void persistQuestion(Lesson lesson, int number, LessonContentFile.QuizQuestionJson question) {
        quizQuestionRepository.save(new QuizQuestion(
                lesson, number, question.question(), question.code(),
                question.options().get("A"), question.options().get("B"),
                question.options().get("C"), question.options().get("D"),
                question.correct(), question.explanation(), question.image(), question.imageAlt()));
    }
}
