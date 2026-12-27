package com.example.javaquest.platform.content;

import java.io.DataOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.security.DigestOutputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

import com.example.javaquest.platform.chapter.ChapterSeedData;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/** Suma kontrolna wszystkiego, z czego powstaje tresc w bazie: planu kursow, tytulow i plikow JSON. */
@Component
class ContentFingerprint {

    /**
     * Zwieksz, gdy zmienia sie SPOSOB zapisu tresci do bazy ({@link LessonContentLoader},
     * {@code ContentSeeder}), a same pliki zostaja te same. Inaczej istniejace bazy nie wczytaja jej ponownie.
     */
    private static final int LOADER_VERSION = 1;

    private static final String TITLES = "platform/lesson-titles-pl.txt";

    String compute() throws IOException {
        MessageDigest digest = sha256();
        try (var out = new DataOutputStream(new DigestOutputStream(OutputStream.nullOutputStream(), digest))) {
            out.writeInt(LOADER_VERSION);
            write(out, TITLES);
            for (var chapter : ChapterSeedData.CHAPTERS) {
                out.writeUTF(chapter.slug());
                out.writeUTF(chapter.title());
                out.writeUTF(chapter.track().name());
                out.writeInt(chapter.lessonSlugs().size());
                for (String lesson : chapter.lessonSlugs()) {
                    out.writeUTF(lesson);
                    write(out, "content/%s/%s.json".formatted(chapter.slug(), lesson));
                }
            }
        }
        return HexFormat.of().formatHex(digest.digest());
    }

    // Dlugosc przed trescia, zeby przesuniecie tekstu miedzy plikami tez zmienialo sume.
    private static void write(DataOutputStream out, String path) throws IOException {
        var resource = new ClassPathResource(path);
        if (!resource.exists()) {
            out.writeInt(-1);
            return;
        }
        byte[] bytes = resource.getContentAsByteArray();
        out.writeInt(bytes.length);
        out.write(bytes);
    }

    private static MessageDigest sha256() {
        try {
            return MessageDigest.getInstance("SHA-256");
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
