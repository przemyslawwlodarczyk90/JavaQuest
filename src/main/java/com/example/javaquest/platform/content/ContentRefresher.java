package com.example.javaquest.platform.content;

import java.io.IOException;
import java.time.LocalDateTime;

import com.example.javaquest.platform.chapter.ContentSeeder;
import jakarta.persistence.EntityManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Wczytuje tresc kursow do bazy tylko wtedy, gdy rozni sie od tej, ktora juz tam jest.
 *
 * <p>Kasowanie starej tresci, wczytanie nowej i zapis sumy kontrolnej to JEDNA transakcja. Przerwanie w
 * dowolnym momencie (blad, brak pamieci, zatrzymany kontener) cofa calosc: w bazie zostaje poprzednia
 * tresc z poprzednia suma, wiec nastepny start powtorzy wczytywanie od zera.
 *
 * <p>Kasowane sa wylacznie {@code content_blocks}, {@code exercises} i {@code quiz_questions}. Rozdzialy i
 * lekcje zachowuja identyfikatory ({@link ContentSeeder} synchronizuje je po slugach), bo odwoluja sie do
 * nich materialy uzytkownikow. Konta, postep, wyniki quizow i zalaczniki nie sa tu dotykane.
 */
@Component
class ContentRefresher {

    private static final Logger log = LoggerFactory.getLogger(ContentRefresher.class);

    private final ContentFingerprint contentFingerprint;
    private final ContentStateRepository stateRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final ExerciseRepository exerciseRepository;
    private final ContentBlockRepository contentBlockRepository;
    private final ContentSeeder contentSeeder;
    private final LessonContentLoader lessonContentLoader;
    private final EntityManager entityManager;

    ContentRefresher(ContentFingerprint contentFingerprint, ContentStateRepository stateRepository,
                     QuizQuestionRepository quizQuestionRepository, ExerciseRepository exerciseRepository,
                     ContentBlockRepository contentBlockRepository, ContentSeeder contentSeeder,
                     LessonContentLoader lessonContentLoader, EntityManager entityManager) {
        this.contentFingerprint = contentFingerprint;
        this.stateRepository = stateRepository;
        this.quizQuestionRepository = quizQuestionRepository;
        this.exerciseRepository = exerciseRepository;
        this.contentBlockRepository = contentBlockRepository;
        this.contentSeeder = contentSeeder;
        this.lessonContentLoader = lessonContentLoader;
        this.entityManager = entityManager;
    }

    // rollbackFor: domyslnie Spring ZATWIERDZA transakcje po wyjatku sprawdzanym (np. IOException).
    @Transactional(rollbackFor = Exception.class)
    boolean refreshIfChanged() throws IOException {
        String current = contentFingerprint.compute();
        boolean upToDate = stateRepository.findById(ContentState.ID)
                .map(state -> state.getFingerprint().equals(current))
                .orElse(false);
        if (upToDate) {
            log.info("Tresc kursow bez zmian - pomijam wczytywanie.");
            return false;
        }

        log.info("Tresc kursow zmieniona albo jeszcze niewczytana - wczytuje (moze potrwac kilka minut).");
        long start = System.nanoTime();
        quizQuestionRepository.deleteAllInBatch();
        exerciseRepository.deleteAllInBatch();
        contentBlockRepository.deleteAllInBatch();
        contentSeeder.seed();
        entityManager.flush();
        entityManager.clear();
        lessonContentLoader.load();
        stateRepository.save(new ContentState(current, LocalDateTime.now()));
        log.info("Tresc kursow wczytana w {} s.", (System.nanoTime() - start) / 1_000_000_000);
        return true;
    }
}
