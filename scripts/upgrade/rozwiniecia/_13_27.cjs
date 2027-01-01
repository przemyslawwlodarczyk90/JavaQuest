// 13/27: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: dziesięć minut w jednej sekundzie', t: 'Program pokazuje życie kilku wpisów, a czas przesuwa sam. Nie trzeba na nic czekać i wynik zawsze jest taki sam.\n\n1. **Kurs waluty** ma termin 5 minut od zapisu. O 4:59 jeszcze jest, o 5:00 już nie. Odczyty po drodze nic nie dały.\n2. **Sesja** ma termin 5 minut od użycia. Osoba klika co 4 minuty, więc sesja żyje mimo upływu 12 minut.\n3. **Brakujący produkt**: funkcja zwróciła `null`, więc przy drugim pytaniu została wywołana ponownie.\n4. **Awaria bazy**: wyjątek przeszedł dalej i nic nie zostało zapisane. Gdy baza wróciła, następne pytanie się udało.\n5. **Limit**: do pełnego cache doszło 30 nowych wpisów. Zostało 10, a popularny klucz 1 przetrwał.', k: `import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

AtomicLong nanos = new AtomicLong();
Cache<String, String> rates = Caffeine.newBuilder().maximumSize(100).expireAfterWrite(Duration.ofMinutes(5)).ticker(nanos::get).build();
Cache<String, String> sessions = Caffeine.newBuilder().maximumSize(100).expireAfterAccess(Duration.ofMinutes(5)).ticker(nanos::get).build();

rates.put("EUR", "4.30");
nanos.addAndGet(Duration.ofSeconds(299).toNanos());
System.out.println("kurs 4:59 -> " + rates.getIfPresent("EUR"));
nanos.addAndGet(Duration.ofSeconds(1).toNanos());
System.out.println("kurs 5:00 -> " + rates.getIfPresent("EUR"));

sessions.put("anna", "koszyk: 2 rzeczy");
for (int minute = 4; minute <= 12; minute += 4) {
    nanos.addAndGet(Duration.ofMinutes(4).toNanos());
    System.out.println("sesja " + minute + ":00 -> " + sessions.getIfPresent("anna"));
}
nanos.addAndGet(Duration.ofMinutes(5).toNanos());
System.out.println("sesja po 5 min ciszy -> " + sessions.getIfPresent("anna"));

Cache<Integer, String> products = Caffeine.newBuilder().maximumSize(10).executor(Runnable::run).recordStats().build();
AtomicInteger queries = new AtomicInteger();
for (int i = 0; i < 2; i++) products.get(404, id -> { queries.incrementAndGet(); return null; });
System.out.println("zapytan o brakujacy produkt: " + queries);

try {
    products.get(1, id -> { throw new IllegalStateException("baza nie odpowiada"); });
} catch (IllegalStateException e) {
    System.out.println("awaria: " + e.getMessage() + ", w cache: " + products.getIfPresent(1));
}
System.out.println("baza wrocila: " + products.get(1, id -> "Kubek"));

for (int id = 2; id <= 10; id++) products.put(id, "Stary " + id);      // cache jest pelny
for (int i = 0; i < 40; i++) products.getIfPresent(1);
for (int id = 100; id < 130; id++) products.put(id, "Nowy " + id);
System.out.println("wpisow: " + products.estimatedSize() + ", popularny zostal: " + (products.getIfPresent(1) != null));
// Wynik:
// kurs 4:59 -> 4.30
// kurs 5:00 -> null
// sesja 4:00 -> koszyk: 2 rzeczy
// sesja 8:00 -> koszyk: 2 rzeczy
// sesja 12:00 -> koszyk: 2 rzeczy
// sesja po 5 min ciszy -> null
// zapytan o brakujacy produkt: 2
// awaria: baza nie odpowiada, w cache: null
// baza wrocila: Kubek
// wpisow: 10, popularny zostal: true` },
  { po: 9, h: 'Mały program od początku do końca: ogranicznik logowań', t: 'Cache nie służy tylko do zapamiętywania wyników. Tu pilnuje, żeby nikt nie zgadywał haseł.\n\nZasada: po 3 błędnych próbach adres czeka 15 minut.\n\n1. **Klucz** to rekord z loginem i adresem IP. Sam login pozwoliłby złośliwej osobie blokować cudze konta.\n2. **Licznik** rośnie przez `asMap().merge`. To jedna niepodzielna operacja, więc równoległe próby się nie zgubią.\n3. **Termin** `expireAfterWrite` liczy od ostatniej nieudanej próby, bo każdy `merge` to nowy zapis.\n4. **Poprawne logowanie** usuwa licznik przez `invalidate`.\n5. **Limit** wpisów chroni pamięć, gdy ktoś atakuje z tysięcy adresów.\n6. **Zegar z zewnątrz** pozwala sprawdzić 15 minut bez czekania.\n\nDziała to na jednym serwerze. Przy kilku licznik musi być wspólny, np. w Redis. W prawdziwej aplikacji hasło porównuje się przez skrót, np. BCrypt.', k: `import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.Ticker;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicLong;

record Attempt(String login, String ip) { }

enum Result { OK, WRONG_PASSWORD, BLOCKED }

class LoginGuard {
    private static final int MAX_FAILURES = 3;
    private final Map<String, String> passwords = Map.of("anna", "sekret");
    private final Cache<Attempt, Integer> failures;

    LoginGuard(Ticker ticker) {
        failures = Caffeine.newBuilder()
                .maximumSize(100_000)
                .expireAfterWrite(Duration.ofMinutes(15))
                .ticker(ticker)
                .build();
    }

    Result login(String login, String ip, String password) {
        Attempt key = new Attempt(login, ip);
        Integer count = failures.getIfPresent(key);          // Integer, bo moze byc null
        if (count != null && count >= MAX_FAILURES) return Result.BLOCKED;
        if (password.equals(passwords.get(login))) {
            failures.invalidate(key);
            return Result.OK;
        }
        failures.asMap().merge(key, 1, Integer::sum);
        return Result.WRONG_PASSWORD;
    }
}

AtomicLong nanos = new AtomicLong();
LoginGuard guard = new LoginGuard(nanos::get);

for (int i = 1; i <= 3; i++) System.out.println("proba " + i + ": " + guard.login("anna", "10.0.0.5", "zgaduje" + i));
System.out.println("proba 4, dobre haslo: " + guard.login("anna", "10.0.0.5", "sekret"));
System.out.println("anna z domu: " + guard.login("anna", "192.168.0.2", "sekret"));

nanos.addAndGet(Duration.ofMinutes(14).toNanos());
System.out.println("po 14 min: " + guard.login("anna", "10.0.0.5", "sekret"));
nanos.addAndGet(Duration.ofMinutes(1).toNanos());
System.out.println("po 15 min: " + guard.login("anna", "10.0.0.5", "sekret"));

guard.login("anna", "10.0.0.5", "literowka");
guard.login("anna", "10.0.0.5", "sekret");                   // zeruje licznik
guard.login("anna", "10.0.0.5", "literowka");
guard.login("anna", "10.0.0.5", "literowka");
System.out.println("2 pomylki od ostatniego sukcesu: " + guard.login("anna", "10.0.0.5", "sekret"));
// Wynik:
// proba 1: WRONG_PASSWORD
// proba 2: WRONG_PASSWORD
// proba 3: WRONG_PASSWORD
// proba 4, dobre haslo: BLOCKED
// anna z domu: OK
// po 14 min: BLOCKED
// po 15 min: OK
// 2 pomylki od ostatniego sukcesu: OK` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Ani jednego trafienia.** Cache powstaje w metodzie, klucz nie ma `equals` albo zawiera bieżącą godzinę.\n- **Statystyki są zerowe, a hit rate to 1.0.** Brakuje `recordStats()`.\n- **Dużo wyparć i mało trafień.** Limit jest za mały.\n- **Klient widzi starą cenę.** Brakuje `invalidate` po zmianie albo zmiana poszła z innego serwera.\n- **Stara cena nie znika mimo terminu.** To `expireAfterAccess`, a ktoś ciągle ją czyta.\n- **Dane w cache same się zmieniły.** Ktoś zmienił obiekt pobrany z cache. Trzymaj niezmienne.\n- **Jedna osoba widzi dane drugiej.** W kluczu brakuje identyfikatora użytkownika.\n- **Pamięć rośnie dniami.** Brak `maximumSize`.\n- **`NullPointerException` przy `int x = cache.getIfPresent(…)`.** Pudło zwróciło `null`.\n- **`NullPointerException` przy `put`.** Wartość lub klucz to `null`.\n- **`IllegalStateException: Recursive update`.** Funkcja w `get` używa tego samego cache.\n- **`maximum size was already set`.** Podano dwa limity naraz.\n- **Test raz przechodzi, raz nie.** Porządki w tle albo `Thread.sleep`. Użyj `cleanUp()` i `ticker`.\n- **Baza pada po starcie programu.** Cache jest pusty. Rozgrzej go przez `getAll`.' },
];
