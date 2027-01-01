// 13/28: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: odświeżanie pod mikroskopem', t: 'Zwykle pobieranie w tle trwa ułamek sekundy i nie widać, co po czym następuje. Tu zadania trafiają do kolejki i ruszają dopiero na Twój znak. Zegar też jest udawany.\n\n1. Pierwsze `get` pobiera wersję 1. Ta osoba **czeka**.\n2. Po 2 minutach (termin to 1 minuta) sam czas **nic** nie uruchomił.\n3. Trzy osoby pytają naraz. Wszystkie dostają wersję 1, a pobranie zlecono **jedno**.\n4. Po wykonaniu pracy w tle jest wersja 2.\n5. Następuje awaria. Odświeżanie się nie udaje, ale wersja 2 **zostaje**.\n6. Mija 11 minut ciszy. Wpis wygasł, więc osoba czeka, a że bank nadal nie działa, dostaje wyjątek.\n7. Bank wraca i kolejne `get` działa.\n\nW prawdziwym programie przy punkcie 5 zobaczysz w logu ostrzeżenie `Exception thrown during refresh`.', k: `import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.LoadingCache;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

static void runAll(Queue<Runnable> background) {
    while (!background.isEmpty()) background.poll().run();
}

AtomicLong nanos = new AtomicLong();
Queue<Runnable> background = new ArrayDeque<>();
AtomicInteger bankCalls = new AtomicInteger();
AtomicBoolean broken = new AtomicBoolean();

LoadingCache<String, String> rates = Caffeine.newBuilder()
        .maximumSize(100)
        .refreshAfterWrite(Duration.ofMinutes(1))
        .expireAfterWrite(Duration.ofMinutes(10))
        .ticker(nanos::get)
        .executor(background::add)
        .build(currency -> {
            int number = bankCalls.incrementAndGet();
            if (broken.get()) throw new IllegalStateException("bank nie odpowiada");
            return "wersja " + number;
        });

System.out.println("1. " + rates.get("EUR"));
runAll(background);

nanos.addAndGet(Duration.ofMinutes(2).toNanos());
System.out.println("2. po 2 min, pytan do banku: " + bankCalls);

System.out.println("3. " + rates.get("EUR") + ", " + rates.get("EUR") + ", " + rates.get("EUR"));
runAll(background);
System.out.println("4. " + rates.get("EUR") + ", pytan do banku: " + bankCalls);

broken.set(true);
nanos.addAndGet(Duration.ofMinutes(2).toNanos());
rates.get("EUR");
runAll(background);
System.out.println("5. awaria: " + rates.get("EUR") + ", pytan do banku: " + bankCalls);
runAll(background);

nanos.addAndGet(Duration.ofMinutes(11).toNanos());
try {
    System.out.println(rates.get("EUR"));
} catch (IllegalStateException e) {
    System.out.println("6. po 11 min ciszy: " + e.getMessage());
}
broken.set(false);
System.out.println("7. bank wrocil: " + (rates.get("EUR") != null));
// Wynik:
// 1. wersja 1
// 2. po 2 min, pytan do banku: 1
// 3. wersja 1, wersja 1, wersja 1
// 4. wersja 2, pytan do banku: 2
// 5. awaria: wersja 2, pytan do banku: 3
// 6. po 11 min ciszy: bank nie odpowiada
// 7. bank wrocil: true` },
  { po: 9, h: 'Mały program od początku do końca: strona główna z czterech usług', t: 'Strona główna sklepu potrzebuje polecanych produktów, opinii, pogody dla kuriera i banera. Każda usługa jest wolna, a jedna bywa bardzo wolna.\n\n1. **Jeden cache** `AsyncLoadingCache`, a kluczem jest nazwa usługi.\n2. **Wątki wirtualne**: każde pobranie ma swój wątek.\n3. **Najpierw zamówienia, potem czekanie.** Całość trwa tyle, ile najwolniejsza usługa, a nie suma.\n4. **Limit 300 ms na część strony**, ustawiony na `copy()`. Spóźniona usługa dostaje tekst zastępczy.\n5. Spóźniona praca **trwa dalej**. Gdy się skończy, następne wejście na stronę dostanie gotowy wynik.\n6. **Usługa z błędem** też dostaje tekst zastępczy, a jej nieudana obietnica znika. Przy drugim wejściu program spróbuje ponownie.\n\nPorównaj licznik wywołań: drugie wejście pytało tylko o usługę, która wcześniej zgłosiła błąd.', k: `import com.github.benmanes.caffeine.cache.AsyncLoadingCache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.time.Duration;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.ConcurrentHashMap;

class SlowServices {
    final Map<String, Integer> calls = new ConcurrentHashMap<>();

    String fetch(String name) throws InterruptedException {
        int number = calls.merge(name, 1, Integer::sum);
        switch (name) {
            case "opinie" -> Thread.sleep(700);                       // bardzo wolna
            case "pogoda" -> {
                Thread.sleep(50);
                if (number == 1) throw new IllegalStateException("blad 503");
            }
            default -> Thread.sleep(50);
        }
        return name + " OK";
    }
}

class HomePage {
    private static final List<String> PARTS = List.of("polecane", "opinie", "pogoda", "baner");
    private final AsyncLoadingCache<String, String> cache;

    HomePage(SlowServices services, ExecutorService pool) {
        cache = Caffeine.newBuilder()
                .maximumSize(50)
                .expireAfterWrite(Duration.ofMinutes(5))
                .executor(pool)
                .buildAsync(services::fetch);
    }

    List<String> render() {
        List<CompletableFuture<String>> parts = PARTS.stream().map(this::part).toList();     // zamow wszystko
        return parts.stream().map(CompletableFuture::join).toList();                         // dopiero teraz czekaj
    }

    private CompletableFuture<String> part(String name) {
        return cache.get(name).copy()                                                        // limit tylko dla tej osoby
                .orTimeout(300, TimeUnit.MILLISECONDS)
                .exceptionally(error -> "(" + name + " wkrotce)");
    }
}

SlowServices services = new SlowServices();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    HomePage page = new HomePage(services, pool);
    System.out.println("wejscie 1: " + page.render());
    Thread.sleep(800);                                                                        // opinie zdazyly sie pobrac
    System.out.println("wejscie 2: " + page.render());
    System.out.println("wywolania: " + new TreeMap<>(services.calls));
}
// Wynik:
// wejscie 1: [polecane OK, (opinie wkrotce), (pogoda wkrotce), baner OK]
// wejscie 2: [polecane OK, opinie OK, pogoda OK, baner OK]
// wywolania: {baner=1, opinie=1, pogoda=2, polecane=1}` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`NullPointerException` po `get` z `LoadingCache`.** Loader zwrócił `null`.\n- **`CompletionException` bez jasnego opisu.** Prawdziwy błąd jest w `getCause()`.\n- **`refreshAfterWrite requires a LoadingCache`.** Brakuje funkcji w `build`.\n- **`Recursive update`.** Loader pyta ten sam cache.\n- **Stara wartość mimo upływu terminu.** To `refreshAfterWrite`. Pierwsze pytanie zawsze dostaje starą.\n- **Rano dane są sprzed wieczora.** Nikt nie pytał w nocy. Dodaj `expireAfterWrite`.\n- **Odświeżanie nigdy nie działa.** Jest dłuższe niż wygasanie.\n- **Dane przestały się zmieniać, a błędów nie widać.** Loader rzuca wyjątek w tle. Szukaj w logu `Exception thrown during refresh`.\n- **Async nie przyspieszył.** `join()` jest zaraz po każdym `get`.\n- **Losowe `TimeoutException` u osób bez limitu czasu.** Ktoś użył `orTimeout` bez `copy()`.\n- **Słuchacz milczy po terminie.** Nikt nie używał cache. Ustaw `scheduler` albo wywołaj `cleanUp()`.\n- **Test słuchacza raz przechodzi, raz nie.** Działa w innym wątku. Ustaw `executor(Runnable::run)`.\n- **W loaderze brak zalogowanej osoby.** Praca w tle nie zna kontekstu. Włóż ją do klucza.' },
];
