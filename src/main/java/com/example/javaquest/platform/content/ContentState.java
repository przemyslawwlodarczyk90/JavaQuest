package com.example.javaquest.platform.content;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Jeden wiersz: ktora wersja tresci kursow jest teraz w bazie (patrz {@link ContentRefresher}). */
@Entity
@Table(name = "content_state")
class ContentState {

    static final int ID = 1;

    @Id
    private Integer id;

    @Column(nullable = false, length = 64)
    private String fingerprint;

    @Column(name = "loaded_at", nullable = false)
    private LocalDateTime loadedAt;

    protected ContentState() {
        // wymagane przez JPA
    }

    ContentState(String fingerprint, LocalDateTime loadedAt) {
        this.id = ID;
        this.fingerprint = fingerprint;
        this.loadedAt = loadedAt;
    }

    String getFingerprint() {
        return fingerprint;
    }
}
