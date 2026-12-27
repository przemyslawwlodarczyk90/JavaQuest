package com.example.javaquest.platform.auth;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicLong;

import org.junit.jupiter.api.Test;

class LoginAttemptLimiterTest {

    private final AtomicLong nanos = new AtomicLong();
    private final LoginAttemptLimiter limiter =
            new LoginAttemptLimiter(3, 5, Duration.ofMinutes(15), nanos::get);

    @Test
    void blocksAfterTheLimitAndUnlocksAfterTheWindow() {
        fail("a", "jan", 3);
        assertBlocked("a", "jan");
        nanos.addAndGet(Duration.ofMinutes(16).toNanos());
        assertAllowed("a", "jan");
    }

    @Test
    void correctPasswordResetsTheAccountCounter() {
        fail("a", "jan", 2);
        assertAllowed("a", "jan");
        limiter.passwordAccepted("a", "jan");
        fail("a", "jan", 3);
        assertBlocked("a", "jan");
    }

    @Test
    void tryingManyAccountsFromOneAddressIsLimitedToo() {
        for (int i = 0; i < 5; i++) {
            fail("a", "konto" + i, 1);
        }
        assertBlocked("a", "nastepne");
        assertAllowed("b", "nastepne");
    }

    @Test
    void successfulLoginsNeverUseUpTheAddressLimit() {
        for (int i = 0; i < 50; i++) {
            limiter.attempt("a", "jan");
            limiter.passwordAccepted("a", "jan");
        }
        assertAllowed("a", "jan");
    }

    private void fail(String address, String email, int times) {
        for (int i = 0; i < times; i++) {
            limiter.attempt(address, email);
        }
    }

    private void assertAllowed(String address, String email) {
        assertThatCode(() -> limiter.attempt(address, email)).doesNotThrowAnyException();
    }

    private void assertBlocked(String address, String email) {
        assertThatThrownBy(() -> limiter.attempt(address, email)).isInstanceOf(AuthException.class);
    }
}
