package com.example.javaquest.platform.content;

import java.util.List;
import java.util.Map;

/**
 * Ksztalt pliku JSON z tresc lekcji (patrz
 * {@code src/main/resources/content/<rozdzial>/<lekcja>.json}). Parsowany przez Jacksona
 * (rekordy Javy sa wspierane natywnie od Jacksona 2.12+).
 *
 * <p>Przyklad:
 * <pre>{@code
 * {
 *   "theory": [
 *     { "type": "ANALOGY", "heading": "...", "body": "..." },
 *     { "type": "CODE_EXAMPLE", "heading": "...", "body": "...", "code": "..." }
 *   ],
 *   "exercises": [
 *     { "prompt": "...", "hint": "...", "solution": "..." }
 *   ],
 *   "quiz": [
 *     { "question": "...", "code": "...", "options": {"A": "...", "B": "...", "C": "...", "D": "..."},
 *       "correct": "B", "explanation": "..." }
 *   ]
 * }
 * }</pre>
 */
public record

LessonContentFile(
        List<TheoryBlockJson> theory,
        List<ExerciseJson> exercises,
        List<QuizQuestionJson> quiz) {

    /**
     * {@code code} jest opcjonalny (null) dla blokow innych niz CODE_EXAMPLE. {@code image} (opcjonalny) to
     * sciezka ilustracji wzgledem {@code frontend/public/lesson-assets/} (np. {@code netsec/mask-ruler.svg}),
     * {@code imageAlt} - jej tekst alternatywny.
     */
    public record TheoryBlockJson(String type, String heading, String body, String code, String image,
                                  String imageAlt) {
    }

    public record ExerciseJson(String prompt, String hint, String solution) {
    }

    /**
     * {@code code} jest opcjonalny (null) - fragment kodu wyswietlany pod trescia pytania. {@code image}
     * i {@code imageAlt} (opcjonalne, jak w {@link TheoryBlockJson}) to grafika do WYJASNIENIA: pokazuje
     * odpowiedz, wiec serwer wysyla ja dopiero po jej udzieleniu.
     */
    public record QuizQuestionJson(String question, String code, Map<String, String> options, String correct,
                                    String explanation, String image, String imageAlt) {
    }
}
