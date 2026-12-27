package com.example.javaquest.platform.auth;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.Ticker;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Limit blednych logowan: osobno dla pary adres klienta + konto i dla samego adresu. Konto nie jest
 * blokowane globalnie, zeby obcy nie mogl odciac wlasciciela od logowania.
 *
 * <p>Liczniki sa w pamieci jednej instancji (restart je zeruje). Okno liczy sie od pierwszej nieudanej
 * proby. Proba jest doliczana PRZED sprawdzeniem hasla, zeby rownolegle zadania nie ominely limitu.
 */
@Component
class LoginAttemptLimiter {

    private static final int MAX_TRACKED = 50_000;

    private final int maxPerAccount;
    private final int maxPerAddress;
    private final Cache<String, AtomicInteger> byAccount;
    private final Cache<String, AtomicInteger> byAddress;

    @Autowired
    LoginAttemptLimiter(@Value("${app.login.max-failures:10}") int maxPerAccount,
                        @Value("${app.login.max-failures-per-address:50}") int maxPerAddress,
                        @Value("${app.login.window:15m}") Duration window) {
        this(maxPerAccount, maxPerAddress, window, Ticker.systemTicker());
    }

    LoginAttemptLimiter(int maxPerAccount, int maxPerAddress, Duration window, Ticker ticker) {
        this.maxPerAccount = maxPerAccount;
        this.maxPerAddress = maxPerAddress;
        this.byAccount = counters(window, ticker);
        this.byAddress = counters(window, ticker);
    }

    private static Cache<String, AtomicInteger> counters(Duration window, Ticker ticker) {
        return Caffeine.newBuilder().expireAfterWrite(window).maximumSize(MAX_TRACKED).ticker(ticker).build();
    }

    /** Dolicza probe albo odrzuca ja (429), gdy limit jest juz wyczerpany. */
    void attempt(String address, String email) {
        boolean accountBlocked = increment(byAccount, accountKey(address, email)) > maxPerAccount;
        boolean addressBlocked = increment(byAddress, address) > maxPerAddress;
        if (accountBlocked || addressBlocked) {
            throw AuthException.tooManyLoginAttempts();
        }
    }

    /** Haslo bylo poprawne: konto zaczyna od zera, a z licznika adresu znika tylko ta jedna proba. */
    void passwordAccepted(String address, String email) {
        byAccount.invalidate(accountKey(address, email));
        AtomicInteger counter = byAddress.getIfPresent(address);
        if (counter != null) {
            counter.decrementAndGet();
        }
    }

    private static int increment(Cache<String, AtomicInteger> cache, String key) {
        return cache.get(key, ignored -> new AtomicInteger()).incrementAndGet();
    }

    private static String accountKey(String address, String email) {
        return address + "|" + email;
    }
}
