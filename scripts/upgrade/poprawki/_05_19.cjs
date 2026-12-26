// 05/19 ReadWriteLock
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const RWL = 'util.concurrent.locks.ReentrantReadWriteLock', LK = 'util.concurrent.locks.ReentrantLock', L = 'util.concurrent.locks.Lock', TU = 'util.concurrent.TimeUnit', AI = 'util.concurrent.atomic.AtomicInteger', CDL = 'util.concurrent.CountDownLatch', TLR = 'util.concurrent.ThreadLocalRandom';
const START = `interface Task {
    void run() throws InterruptedException;
}

static Thread start(Task task) {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    thread.start();
    return thread;
}

`;
const RUN = `interface Job {
    void run(int number) throws InterruptedException;
}

// uruchamia wątki, czeka na wszystkie i zwraca czas w ms
static long runThreads(int count, Job job) throws InterruptedException {
    long start = System.nanoTime();
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        int number = i;
        threads[i] = new Thread(() -> {
            try {
                job.run(number);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    return (System.nanoTime() - start) / 1_000_000;
}

`;
const RW = `static final ReentrantReadWriteLock RW = new ReentrantReadWriteLock();
`;
const SLOW = `static void work(Lock lock, long millis) throws InterruptedException {
    lock.lock();
    try {
        Thread.sleep(millis);
    } finally {
        lock.unlock();
    }
}

`;
const MIX = `// każdy z 8 wątków robi 20 operacji po około 1 ms, część z nich to zapisy
static long time(Lock read, Lock write, int writePercent) throws InterruptedException {
    return runThreads(8, number -> {
        for (int i = 0; i < 20; i++) {
            boolean writing = ThreadLocalRandom.current().nextInt(100) < writePercent;
            work(writing ? write : read, 1);
        }
    });
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Dwa wątki, które tylko czytają, nie przeszkadzają sobie. Zwykła blokada i tak każe im czekać. `ReadWriteLock` wpuszcza wszystkich czytających naraz, a zapisującemu daje wyłączność.' },
    { naglowek: 'Czym jest ReadWriteLock', nowyNaglowek: 'Jedna para blokad', tekst: '`ReentrantReadWriteLock` daje dwie powiązane blokady:\n\n- `readLock()`: do odczytu, może ją trzymać wiele wątków naraz.\n- `writeLock()`: do zapisu, tylko jeden wątek i żadnych czytających.\n\nObie obsługujesz tak jak `ReentrantLock`: `lock()`, `try`, a `unlock()` w `finally`.' },
    { naglowek: 'ReadWriteLock jak biblioteka z czytelnią i pokojem archiwisty', nowyNaglowek: 'Tablica w klasie', tekst: 'Cała klasa może naraz czytać z tablicy. Gdy nauczyciel ściera i pisze od nowa, wszyscy czekają, bo połowa starego zdania i połowa nowego nie ma sensu.' },
    { naglowek: 'Reguły współistnienia czytelników i pisarzy', nowyNaglowek: 'Kto z kim może?', tekst: 'Tylko odczyt z odczytem idzie w parze:', kod: `odczyt + odczyt   razem
odczyt + zapis    jeden czeka
zapis  + zapis    jeden czeka`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Ktoś już trzyma blokadę. Czy wejdę?',
      alt: 'Trwa odczyt: drugi odczyt wchodzi, zapis czeka. Trwa zapis: odczyt i zapis czekają.',
      rows: [{ name: 'trwa odczyt', desc: 'chcę czytać', tag: 'wchodzę', tone: 'ok' }, { name: 'trwa odczyt', desc: 'chcę zapisać', tag: 'czekam', tone: 'host' }, { name: 'trwa zapis', desc: 'chcę czytać', tag: 'czekam', tone: 'no' }, { name: 'trwa zapis', desc: 'chcę zapisać', tag: 'czekam', tone: 'no' }], note: 'Gdy zapisujący stoi już w kolejce, nowi czytający zwykle czekają za nim.' }] } },
    { naglowek: 'Problem: zwykły ReentrantLock serializuje nawet czytelników', nowyNaglowek: 'Bez podziału: czytający w kolejce', tekst: 'Trzy raporty czytają te same dane, każdy po 150 ms. Pod zwykłą blokadą idą po kolei:', kod: `lock.lock();
try {
    printReport(data); // 150 ms
} finally {
    lock.unlock();
}
// trzy wątki: około 450 ms` },
    { naglowek: 'Rozwiązanie: ReentrantReadWriteLock — czytelnicy czytają równolegle', nowyNaglowek: 'Z podziałem: czytający razem', tekst: 'Zmienia się tylko rodzaj blokady:', kod: `private final ReadWriteLock rw = new ReentrantReadWriteLock();

rw.readLock().lock();
try {
    printReport(data); // 150 ms
} finally {
    rw.readLock().unlock();
}
// trzy wątki: około 150 ms` },
    { naglowek: 'Jak wdrożyć ReadWriteLock w klasie', nowyNaglowek: 'Praktyka: cennik', tekst: 'Metoda, która tylko czyta, bierze `readLock()`. Metoda, która cokolwiek zmienia, bierze `writeLock()`. Na zewnątrz oddawaj kopię:', kod: `Integer price(String product) {
    rw.readLock().lock();
    try {
        return prices.get(product);
    } finally {
        rw.readLock().unlock();
    }
}

void change(String product, int price) {
    rw.writeLock().lock();
    try {
        prices.put(product, price);
    } finally {
        rw.writeLock().unlock();
    }
}` },
    { naglowek: 'writeLock() wyklucza wszystkich czytelników', nowyNaglowek: 'Zmiana odczytu na zapis', tekst: 'Mając `readLock()`, nie proś o `writeLock()`: wątek zaczeka na samego siebie, na zawsze. Najpierw oddaj odczyt, potem weź zapis i **sprawdź jeszcze raz**, bo ktoś mógł Cię wyprzedzić. W drugą stronę wolno: z zapisu do odczytu przejdziesz bez przerwy.', kod: `rw.readLock().unlock();  // najpierw oddaj
rw.writeLock().lock();
try {
    if (value == null) { // sprawdź ponownie
        value = load();
    }
} finally {
    rw.writeLock().unlock();
}`, grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Bezpieczne przejście z odczytu do zapisu',
      alt: 'readLock i sprawdzenie, oddanie readLock, zajęcie writeLock, ponowne sprawdzenie i zmiana.',
      steps: [{ code: 'readLock()', lines: ['sprawdź:', 'brak danych'], tone: 'net' }, { code: 'unlock()', lines: ['oddaj', 'odczyt'], tone: 'host' }, { code: 'writeLock()', lines: ['zajmij', 'zapis'], tone: 'vio' }, { code: 'sprawdź znów', lines: ['nadal brak?', 'wczytaj'], tone: 'ok' }],
      note: 'Między oddaniem a zajęciem inny wątek mógł już wczytać dane.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Ustawienia i cenniki czytane przez wiele żądań.\n- Długie raporty z danych trzymanych w pamięci.\n- Indeks wyszukiwania odświeżany co jakiś czas.\n- Mapa połączeń przeglądana częściej, niż się zmienia.' },
    { naglowek: 'Pułapka: ReadWriteLock przy częstych zapisach', nowyNaglowek: 'Pułapki', tekst: '- Częste zapisy: i tak wszyscy czekają, a blokada jest bardziej złożona.\n- Bardzo krótkie odczyty: samo zajmowanie trwa dłużej niż odczyt.\n- Zmiana danych pod `readLock()`: inni robią to w tej samej chwili.\n- Odczyt, który po cichu zmienia stan, np. licznik użyć.\n- Prośba o `writeLock()` przy trzymanym `readLock()`: program staje.' },
    { naglowek: 'ReadWriteLock przy danych modyfikowanych równie często jak czytanych', nowyNaglowek: 'Źle: zmiana pod blokadą odczytu', tekst: 'Wiele wątków naraz robi `hits++`, więc część zmian ginie:', kod: `rw.readLock().lock();
try {
    hits++; // to jest zapis!
    return prices.get(product);
} finally {
    rw.readLock().unlock();
}` },
    { naglowek: 'Naprawa: zwykły ReentrantLock albo AtomicInteger', nowyNaglowek: 'Dobrze: osobny licznik', tekst: 'Licznik ma własną ochronę, a odczyty nadal idą razem:', kod: `private final LongAdder hits = new LongAdder();

rw.readLock().lock();
try {
    hits.increment();
    return prices.get(product);
} finally {
    rw.readLock().unlock();
}` },
    { naglowek: 'Kiedy stosować ReadWriteLock', tekst: 'Gdy odczytów jest dużo więcej niż zapisów **i** odczyt trwa zauważalnie długo. Najpierw sprawdź prostsze wyjścia:\n\n- zwykła mapa klucz–wartość: `ConcurrentHashMap`,\n- cały komplet podmieniany rzadko: niezmienna mapa w polu `volatile`,\n- krótkie operacje: `synchronized`.\n\nZysk potwierdź pomiarem.' },
    { naglowek: 'Podsumowanie', tekst: '`readLock()` wpuszcza wielu czytających, `writeLock()` jednego zapisującego. Opłaca się przy długich, częstych odczytach i rzadkich zapisach. Pod blokadą odczytu niczego nie zmieniaj, a przed zajęciem zapisu oddaj odczyt i sprawdź warunek ponownie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz ReentrantReadWriteLock. Zapisz tekst pod writeLock(), odczytaj pod readLock(). W każdym miejscu wypisz isWriteLocked() i getReadLockCount().', hint: 'Obie blokady pobierasz z jednego obiektu. Każda ma własne try i finally.', solution: imp(RWL) + RW + `static String value = "";

static void show(String when) {
    System.out.println(when + ": zapis " + RW.isWriteLocked() + ", odczytów " + RW.getReadLockCount());
}

` + main(`show("na początku"); // false, 0
RW.writeLock().lock();
try {
    value = "Cześć";
    show("w zapisie"); // true, 0
} finally {
    RW.writeLock().unlock();
}
RW.readLock().lock();
try {
    System.out.println(value); // Cześć
    show("w odczycie"); // false, 1
} finally {
    RW.readLock().unlock();
}
show("na końcu"); // false, 0`, '') },
    2: { prompt: 'Trzy wątki czytają po 100 ms pod readLock(). Zmierz łączny czas i zapamiętaj, ilu czytało naraz.', hint: 'Licznik aktywnych w AtomicInteger, a największą wartość zapisz przez accumulateAndGet().', solution: imp(RWL, AI) + RUN + RW + main(`AtomicInteger active = new AtomicInteger(), max = new AtomicInteger();
long time = runThreads(3, number -> {
    RW.readLock().lock();
    try {
        max.accumulateAndGet(active.incrementAndGet(), Math::max);
        Thread.sleep(100);
        active.decrementAndGet();
    } finally {
        RW.readLock().unlock();
    }
});
System.out.println("naraz czytało " + max.get()); // 3
System.out.println("czas " + time + " ms"); // około 100, a nie 300`) },
    3: { prompt: 'Zapis trwa 100 ms i zmienia dwa pola: imię i nazwisko, z przerwą pomiędzy. Dwa wątki czytają w trakcie. Pokaż, że nie zobaczą połowy zmiany.', hint: 'Zacznij odczyt, gdy zapisujący na pewno trzyma blokadę. Pomoże CountDownLatch.', solution: imp(RWL, CDL) + START + RW + `static String first = "Jan", last = "Nowak";

static String fullName() {
    RW.readLock().lock();
    try {
        return first + " " + last;
    } finally {
        RW.readLock().unlock();
    }
}

` + main(`System.out.println(fullName()); // Jan Nowak
CountDownLatch writing = new CountDownLatch(1);
Thread writer = start(() -> {
    RW.writeLock().lock();
    try {
        first = "Anna";
        writing.countDown();
        Thread.sleep(100); // tu dane są w połowie zmienione
        last = "Kowalska";
    } finally {
        RW.writeLock().unlock();
    }
});
writing.await();
Thread a = start(() -> System.out.println(fullName())); // Anna Kowalska
Thread b = start(() -> System.out.println(fullName())); // Anna Kowalska
writer.join();
a.join();
b.join();`) },
    4: { prompt: 'Zmierz trzy odczyty po 100 ms: raz pod ReentrantLock, raz pod readLock(). Ta sama metoda ma obsłużyć oba przypadki.', hint: 'Obie blokady są typu Lock, więc przekaż blokadę jako parametr.', solution: imp(RWL, LK, L) + RUN + SLOW + main(`Lock ordinary = new ReentrantLock();
Lock read = new ReentrantReadWriteLock().readLock();
System.out.println("ReentrantLock " + runThreads(3, number -> work(ordinary, 100)) + " ms"); // około 300
System.out.println("readLock      " + runThreads(3, number -> work(read, 100)) + " ms");     // około 100`) },
    5: { prompt: 'Zmierz trzy pary po 100 ms: odczyt z odczytem, odczyt z zapisem i zapis z zapisem. Wypisz tabelkę czasów.', hint: 'Dla dwóch wątków: 100 ms znaczy razem, 200 ms znaczy po kolei.', solution: imp(RWL, L) + RUN + SLOW + `static void pair(String name, Lock a, Lock b) throws InterruptedException {
    long time = runThreads(2, number -> work(number == 0 ? a : b, 100));
    System.out.println(name + ": " + (time < 170 ? "razem" : "po kolei") + ", " + time + " ms");
}

` + main(`ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
pair("odczyt + odczyt", rw.readLock(), rw.readLock());   // razem
pair("odczyt + zapis ", rw.readLock(), rw.writeLock());  // po kolei
pair("zapis  + zapis ", rw.writeLock(), rw.writeLock()); // po kolei`) },
    6: { prompt: 'Odczyt kończy się wyjątkiem. Porównaj wersję z finally i bez: czy potem inny wątek zdobędzie writeLock()?', hint: 'Zapomniany readLock() blokuje zapisujących, ale inni nadal czytają, więc błąd długo jest niewidoczny.', solution: imp(RWL) + START + `static void read(ReentrantReadWriteLock rw, boolean withFinally) {
    rw.readLock().lock();
    if (withFinally) {
        try {
            Integer.parseInt("abc");
        } finally {
            rw.readLock().unlock();
        }
    } else {
        Integer.parseInt("abc");
        rw.readLock().unlock(); // tu nie dojdziemy
    }
}

static void check(boolean withFinally) throws InterruptedException {
    ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    try {
        read(rw, withFinally);
    } catch (NumberFormatException e) {
        System.out.println("finally: " + withFinally + ", zostało odczytów " + rw.getReadLockCount());
    }
    start(() -> {
        boolean canRead = rw.readLock().tryLock();
        if (canRead) rw.readLock().unlock();
        boolean canWrite = rw.writeLock().tryLock();
        if (canWrite) rw.writeLock().unlock();
        System.out.println("  odczyt " + canRead + ", zapis " + canWrite);
    }).join();
}

` + main(`check(true);  // 0; odczyt true, zapis true
check(false); // 1; odczyt true, zapis false`) },
    7: { prompt: 'Napisz klasę Settings: get(klucz, domyślna), set(), remove() i all(). Dobierz rodzaj blokady do każdej metody. all() ma oddać kopię.', hint: 'Zmieniają tylko set() i remove(). Kopia: Map.copyOf().', solution: imp(RWL, 'util.HashMap', 'util.Map') + `static class Settings {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private final Map<String, String> values = new HashMap<>();

    String get(String key, String defaultValue) {
        rw.readLock().lock();
        try {
            return values.getOrDefault(key, defaultValue);
        } finally {
            rw.readLock().unlock();
        }
    }

    void set(String key, String value) {
        rw.writeLock().lock();
        try {
            values.put(key, value);
        } finally {
            rw.writeLock().unlock();
        }
    }

    boolean remove(String key) {
        rw.writeLock().lock();
        try {
            return values.remove(key) != null;
        } finally {
            rw.writeLock().unlock();
        }
    }

    Map<String, String> all() {
        rw.readLock().lock();
        try {
            return Map.copyOf(values); // nie oddajemy oryginału
        } finally {
            rw.readLock().unlock();
        }
    }
}

` + main(`Settings settings = new Settings();
settings.set("język", "pl");
System.out.println(settings.get("język", "en")); // pl
System.out.println(settings.get("motyw", "jasny")); // jasny
Map<String, String> before = settings.all();
System.out.println(settings.remove("język") + " " + settings.remove("język")); // true false
System.out.println(before + " " + settings.all()); // {język=pl} {}`, '') },
    8: { prompt: 'Trzy wątki wchodzą do readLock() po dwa razy. Sprawdź, że getReadLockCount() liczy wejścia, a nie wątki, a getReadHoldCount() tylko wejścia bieżącego wątku.', hint: 'Dwa CountDownLatch: jeden mówi, że wszyscy weszli, drugi pozwala wyjść.', solution: imp(RWL, CDL) + START + RW + main(`CountDownLatch inside = new CountDownLatch(3), leave = new CountDownLatch(1);
Thread[] threads = new Thread[3];
for (int i = 0; i < 3; i++) {
    threads[i] = start(() -> {
        RW.readLock().lock();
        RW.readLock().lock(); // ponowne wejście
        try {
            inside.countDown();
            leave.await();
        } finally {
            RW.readLock().unlock();
            RW.readLock().unlock();
        }
    });
}
inside.await();
System.out.println("wszystkich wejść " + RW.getReadLockCount()); // 6, choć wątki są 3
System.out.println("moich wejść " + RW.getReadHoldCount()); // 0
leave.countDown();
for (Thread thread : threads) thread.join();
System.out.println("na końcu " + RW.getReadLockCount()); // 0`) },
    9: { prompt: 'Sprawdź przez tryLock(), co wolno temu samemu wątkowi: odczyt podczas swojego zapisu i zapis podczas swojego odczytu. Czemu nie użyć tu lock()?', hint: 'W drugim przypadku lock() czekałby na zawsze na własny odczyt.', solution: imp(RWL) + RW + main(`RW.writeLock().lock();
try {
    boolean read = RW.readLock().tryLock();
    System.out.println("mam zapis, chcę odczyt: " + read); // true
    if (read) RW.readLock().unlock();
} finally {
    RW.writeLock().unlock();
}
RW.readLock().lock();
try {
    boolean write = RW.writeLock().tryLock();
    System.out.println("mam odczyt, chcę zapis: " + write); // false
    if (write) RW.writeLock().unlock();
    // RW.writeLock().lock() zatrzymałoby program na zawsze
} finally {
    RW.readLock().unlock();
}`, '') },
    10: { prompt: 'Zmierz bardzo krótkie odczyty z mapy: 4 wątki po 300 000. Porównaj ReentrantLock, readLock() i ConcurrentHashMap. Czy podział na odczyt i zapis zawsze pomaga?', hint: 'Zsumuj odczytane wartości, żeby kompilator nie usunął pracy. Zrób trzy powtórzenia.', solution: imp(RWL, LK, L, 'util.HashMap', 'util.Map', 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.LongAdder') + RUN + `static final LongAdder SUM = new LongAdder();

static long time(Lock lock, Map<Integer, Integer> map) throws InterruptedException {
    return runThreads(4, number -> {
        long sum = 0;
        for (int i = 0; i < 300_000; i++) {
            if (lock == null) {
                sum += map.get(i & 63);
            } else {
                lock.lock();
                try {
                    sum += map.get(i & 63);
                } finally {
                    lock.unlock();
                }
            }
        }
        SUM.add(sum);
    });
}

` + main(`Map<Integer, Integer> plain = new HashMap<>();
for (int i = 0; i < 64; i++) plain.put(i, 1);
Map<Integer, Integer> concurrent = new ConcurrentHashMap<>(plain);
Lock ordinary = new ReentrantLock(), read = new ReentrantReadWriteLock().readLock();
for (int i = 1; i <= 3; i++) {
    System.out.println("próba " + i + ": ReentrantLock " + time(ordinary, plain) + " ms, readLock "
            + time(read, plain) + " ms, ConcurrentHashMap " + time(null, concurrent) + " ms");
}
System.out.println(SUM.sum()); // 3 · 3 · 4 · 300000 = 10800000
// Przy krótkim odczycie readLock() często nie pomaga, bo wątki i tak
// zmieniają wspólny licznik czytających. ConcurrentHashMap wygrywa.`) },
    11: { prompt: 'Trwa odczyt, a w kolejce czeka zapisujący. Czy nowy czytający wejdzie? Sprawdź tryLock() i tryLock(50 ms).', hint: 'hasQueuedThread(wątek) powie, kiedy zapisujący stoi już w kolejce.', solution: imp(RWL, CDL, TU) + START + RW + main(`CountDownLatch reading = new CountDownLatch(1), leave = new CountDownLatch(1);
Thread reader = start(() -> {
    RW.readLock().lock();
    try {
        reading.countDown();
        leave.await();
    } finally {
        RW.readLock().unlock();
    }
});
reading.await();
Thread writer = start(() -> {
    RW.writeLock().lock();
    RW.writeLock().unlock();
});
while (!RW.hasQueuedThread(writer)) Thread.sleep(5);

boolean pushed = RW.readLock().tryLock(); // wpycha się przed kolejkę
System.out.println("tryLock(): " + pushed); // true
if (pushed) RW.readLock().unlock();

boolean polite = RW.readLock().tryLock(50, TimeUnit.MILLISECONDS);
System.out.println("tryLock(50 ms): " + polite); // false, staje za zapisującym
if (polite) RW.readLock().unlock();

leave.countDown();
reader.join();
writer.join();
// Dzięki tej kolejności ciągły ruch czytających nie zatrzymuje zapisu na zawsze.`) },
    12: { prompt: 'Cztery wątki czytają bez przerwy po 5 ms. Zapisujący próbuje wejść 5 razy. Zmierz, ile za każdym razem czekał.', hint: 'Zatrzymaj czytających flagą volatile, gdy zapisujący skończy.', solution: imp(RWL, L) + START + SLOW + RW + `static volatile boolean running = true;

` + main(`Thread[] readers = new Thread[4];
for (int i = 0; i < 4; i++) {
    readers[i] = start(() -> {
        while (running) work(RW.readLock(), 5);
    });
}
int entered = 0;
for (int i = 1; i <= 5; i++) {
    Thread.sleep(20);
    long start = System.nanoTime();
    RW.writeLock().lock();
    try {
        entered++;
        System.out.println("zapis " + i + " czekał " + (System.nanoTime() - start) / 1_000_000 + " ms"); // zwykle kilka ms
    } finally {
        RW.writeLock().unlock();
    }
}
running = false;
for (Thread reader : readers) reader.join();
System.out.println("weszło zapisów " + entered); // 5`) },
    13: { prompt: 'Jeden wątek 50 razy podmienia rekord Rates(wersja, euro, dolar), a 5 wątków czyta. Dolar ma zawsze być o 50 mniejszy od euro, a wersja nigdy się nie cofa. Policz błędy.', hint: 'Czytający pamięta ostatnią wersję, którą widział.', solution: imp(RWL, AI) + START + RUN + RW + `static int version, euro = 430, dollar = 380; // zmieniane razem

record Rates(int version, int euro, int dollar) { }

static Rates read() {
    RW.readLock().lock();
    try {
        return new Rates(version, euro, dollar);
    } finally {
        RW.readLock().unlock();
    }
}

static void refresh(int newEuro) {
    RW.writeLock().lock();
    try {
        version++;
        euro = newEuro;
        dollar = newEuro - 50;
    } finally {
        RW.writeLock().unlock();
    }
}

` + main(`AtomicInteger bad = new AtomicInteger();
Thread writer = start(() -> {
    for (int i = 0; i < 50; i++) {
        refresh(400 + i);
        Thread.sleep(1);
    }
});
runThreads(5, number -> {
    int last = 0;
    while (last < 50) {
        Rates rates = read();
        if (rates.version() < last || rates.euro() - rates.dollar() != 50) bad.incrementAndGet();
        last = rates.version();
    }
});
writer.join();
System.out.println(read() + ", błędów " + bad.get()); // Rates[version=50, euro=449, dollar=399], błędów 0`) },
    14: { prompt: 'Leniwe wczytywanie: 8 wątków prosi o dane, których jeszcze nie ma. Wczytanie trwa 50 ms i ma się odbyć raz. Pokaż, ile razy wczyta wersja bez ponownego sprawdzenia.', hint: 'Oddaj readLock(), zajmij writeLock() i sprawdź warunek drugi raz.', solution: imp(RWL, AI) + RUN + `static class Lazy {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private final boolean checkAgain;
    private String value;
    final AtomicInteger loads = new AtomicInteger();

    Lazy(boolean checkAgain) {
        this.checkAgain = checkAgain;
    }

    String get() throws InterruptedException {
        rw.readLock().lock();
        try {
            if (value != null) return value;
        } finally {
            rw.readLock().unlock(); // oddajemy przed zapisem
        }
        rw.writeLock().lock();
        try {
            if (!checkAgain || value == null) {
                loads.incrementAndGet();
                Thread.sleep(50);
                value = "dane";
            }
            return value;
        } finally {
            rw.writeLock().unlock();
        }
    }
}

` + main(`Lazy wrong = new Lazy(false), good = new Lazy(true);
runThreads(8, number -> wrong.get());
runThreads(8, number -> good.get());
System.out.println("bez ponownego sprawdzenia: " + wrong.loads.get()); // zwykle kilka, nawet 8
System.out.println("z ponownym sprawdzeniem: " + good.loads.get());    // 1`) },
    15: { prompt: 'Zapis trwa długo. Czytający ma poczekać najwyżej 50 ms i oddać ostatnią znaną wartość z dopiskiem „stare”. Po zapisie ma dostać nową.', hint: 'readLock().tryLock(50, MILLISECONDS). Ostatnia wartość w polu volatile.', solution: imp(RWL, CDL, TU) + START + `static class Report {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private String text = "raport 1";
    private volatile String lastKnown = text;

    String read() throws InterruptedException {
        if (!rw.readLock().tryLock(50, TimeUnit.MILLISECONDS)) return lastKnown + " (stare)";
        try {
            return text;
        } finally {
            rw.readLock().unlock();
        }
    }

    void rebuild(CountDownLatch started) throws InterruptedException {
        rw.writeLock().lock();
        try {
            started.countDown();
            Thread.sleep(200);
            text = "raport 2";
            lastKnown = text;
        } finally {
            rw.writeLock().unlock();
        }
    }
}

` + main(`Report report = new Report();
System.out.println(report.read()); // raport 1
CountDownLatch started = new CountDownLatch(1);
Thread writer = start(() -> report.rebuild(started));
started.await();
System.out.println(report.read()); // raport 1 (stare)
writer.join();
System.out.println(report.read()); // raport 2`) },
    16: { prompt: 'Dwa działy mają osobne dane i osobne blokady. Pokaż, że długi zapis w jednym nie zatrzymuje odczytu w drugim, a w tym samym zatrzymuje.', hint: 'Zmierz czas odczytu, gdy zapis w dziale A trwa 100 ms.', solution: imp(RWL, CDL) + START + `static class Department {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private int value;

    int read() {
        rw.readLock().lock();
        try {
            return value;
        } finally {
            rw.readLock().unlock();
        }
    }

    void slowWrite(int newValue, CountDownLatch started) throws InterruptedException {
        rw.writeLock().lock();
        try {
            started.countDown();
            Thread.sleep(100);
            value = newValue;
        } finally {
            rw.writeLock().unlock();
        }
    }
}

static void measure(String name, Department department) {
    long start = System.nanoTime();
    int value = department.read();
    System.out.println(name + " = " + value + " po " + (System.nanoTime() - start) / 1_000_000 + " ms");
}

` + main(`Department a = new Department(), b = new Department();
CountDownLatch started = new CountDownLatch(1);
Thread writer = start(() -> a.slowWrite(7, started));
started.await();
measure("B", b); // 0 od razu
measure("A", a); // 7 po około 100 ms
writer.join();`) },
    17: { prompt: 'Książka telefoniczna: add(), find(), findByPrefix() i rename(stare, nowe). rename() ma być jedną zmianą: nikt nie zobaczy obu nazw ani żadnej. Sprawdź to wątkiem czytającym.', hint: 'Usunięcie i dodanie w jednym bloku writeLock(). Wynik wyszukiwania zbierz do nowej listy.', solution: imp(RWL, 'util.List', 'util.Map', 'util.TreeMap') + START + `static class PhoneBook {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private final Map<String, String> numbers = new TreeMap<>();

    void add(String name, String number) {
        rw.writeLock().lock();
        try {
            numbers.put(name, number);
        } finally {
            rw.writeLock().unlock();
        }
    }

    boolean rename(String oldName, String newName) {
        rw.writeLock().lock();
        try {
            if (!numbers.containsKey(oldName) || numbers.containsKey(newName)) return false;
            numbers.put(newName, numbers.remove(oldName)); // jedna zmiana dla czytających
            return true;
        } finally {
            rw.writeLock().unlock();
        }
    }

    String find(String name) {
        rw.readLock().lock();
        try {
            return numbers.getOrDefault(name, "brak");
        } finally {
            rw.readLock().unlock();
        }
    }

    List<String> findByPrefix(String prefix) {
        rw.readLock().lock();
        try {
            return numbers.keySet().stream().filter(name -> name.startsWith(prefix)).toList();
        } finally {
            rw.readLock().unlock();
        }
    }
}

` + main(`PhoneBook book = new PhoneBook();
book.add("Ala", "111");
book.add("Adam", "222");
Thread writer = start(() -> {
    for (int i = 0; i < 20_000; i++) {
        book.rename("Ala", "Alicja");
        book.rename("Alicja", "Ala");
    }
});
int bad = 0;
while (writer.isAlive()) {
    if (book.findByPrefix("Al").size() != 1) bad++;
}
writer.join();
System.out.println("złych odczytów " + bad); // 0
System.out.println(book.find("Ala") + " " + book.findByPrefix("A") + " " + book.find("Ola")); // 111 [Adam, Ala] brak`) },
    18: { prompt: 'Cennik liczy odczyty przez hits++ pod readLock(). Pokaż, że liczba się nie zgadza. Napraw to, nie rezygnując z równoległych odczytów.', hint: 'Pod readLock() jest wiele wątków naraz. LongAdder ma własną ochronę.', solution: imp(RWL, 'util.concurrent.atomic.LongAdder') + RUN + RW + `static volatile int badHits;
static final LongAdder GOOD_HITS = new LongAdder();
static final int PRICE = 100;

static int price() {
    RW.readLock().lock();
    try {
        badHits++;             // źle: zmiana pod blokadą odczytu
        GOOD_HITS.increment(); // dobrze
        return PRICE;
    } finally {
        RW.readLock().unlock();
    }
}

` + main(`runThreads(4, number -> {
    for (int i = 0; i < 100_000; i++) price();
});
System.out.println("LongAdder " + GOOD_HITS.sum()); // 400000
System.out.println("hits++ zgubiło " + (400_000 - badHits)); // zwykle dużo`) },
    19: { prompt: 'Osiem wątków robi po 20 operacji po 1 ms, z czego 10% to zapisy. Porównaj czas ze zwykłą blokadą i z podziałem na odczyt i zapis.', hint: 'Dla ReentrantLock podaj tę samą blokadę jako odczyt i zapis.', solution: imp(RWL, LK, L, TLR) + RUN + SLOW + MIX + main(`Lock ordinary = new ReentrantLock();
ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
System.out.println("ReentrantLock " + time(ordinary, ordinary, 10) + " ms");
System.out.println("odczyt/zapis  " + time(rw.readLock(), rw.writeLock(), 10) + " ms"); // zwykle kilka razy mniej`) },
    20: { prompt: 'Przy jakiej części zapisów podział przestaje się opłacać? Zmierz 0, 10, 50 i 100% zapisów dla obu rodzajów blokad.', hint: 'Pętla po tablicy procentów. Porównaj oba czasy w jednej linii.', solution: imp(RWL, LK, L, TLR) + RUN + SLOW + MIX + main(`for (int percent : new int[]{0, 10, 50, 100}) {
    Lock ordinary = new ReentrantLock();
    ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    System.out.println(percent + "% zapisów: zwykła " + time(ordinary, ordinary, percent)
            + " ms, odczyt/zapis " + time(rw.readLock(), rw.writeLock(), percent) + " ms");
}
// Im więcej zapisów, tym mniejszy zysk. Przy 100% nie ma go wcale.`) },
    21: { prompt: 'Ustawienia odświeża się w całości, a przygotowanie nowych trwa 100 ms. Zrób to tak, by zapis trzymał blokadę tylko na podmianę. Zmierz najdłuższe czekanie czytającego.', hint: 'Zbuduj nową mapę przed writeLock().lock(). W środku zostaje jedno przypisanie.', solution: imp(RWL, 'util.HashMap', 'util.Map') + START + `static class Config {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private Map<String, Integer> values = Map.of("limit", 1);

    int get(String key) {
        rw.readLock().lock();
        try {
            return values.get(key);
        } finally {
            rw.readLock().unlock();
        }
    }

    void reload() throws InterruptedException {
        Map<String, Integer> fresh = new HashMap<>();
        Thread.sleep(100); // wolne wczytywanie poza blokadą
        fresh.put("limit", 2);
        rw.writeLock().lock();
        try {
            values = fresh;
        } finally {
            rw.writeLock().unlock();
        }
    }
}

` + main(`Config config = new Config();
Thread reload = start(() -> config.reload());
long longest = 0;
while (reload.isAlive()) {
    long start = System.nanoTime();
    config.get("limit");
    longest = Math.max(longest, System.nanoTime() - start);
}
reload.join();
System.out.println("nowy limit " + config.get("limit")); // 2
System.out.println("odczyt nie czekał na wczytywanie: " + (longest < 80_000_000)); // true`) },
    22: { prompt: 'Zrób to samo bez żadnej blokady przy odczycie: niezmienna mapa w polu volatile, a zapis tworzy kopię. Dwa wątki dodają po 200 kluczy, czytający sprawdza, że widzi zawsze pełne pary.', hint: 'Metoda zapisu nadal musi być synchronized, żeby dwie kopie się nie nadpisały.', solution: imp('util.HashMap', 'util.Map', AI) + START + `static class Catalog {
    private volatile Map<String, Integer> values = Map.of();

    Map<String, Integer> all() {
        return values; // niezmienna, więc można oddać bez kopii i bez blokady
    }

    synchronized void addPair(String name, int value) { // dwa klucze naraz
        Map<String, Integer> copy = new HashMap<>(values);
        copy.put(name + ".min", value);
        copy.put(name + ".max", value);
        values = Map.copyOf(copy);
    }
}

` + main(`Catalog catalog = new Catalog();
Thread[] writers = new Thread[2];
for (int i = 0; i < 2; i++) {
    int number = i;
    writers[i] = start(() -> {
        for (int j = 0; j < 100; j++) catalog.addPair(number + "-" + j, j);
    });
}
int bad = 0;
while (writers[0].isAlive() || writers[1].isAlive()) {
    if (catalog.all().size() % 2 != 0) bad++;
}
for (Thread writer : writers) writer.join();
System.out.println(catalog.all().size() + " kluczy, złych odczytów " + bad); // 400, 0
// Dobre przy rzadkich zmianach: każda kopiuje całą mapę.`) },
    23: { prompt: 'Poznaj StampedLock: odczyt „na próbę” bez blokady. Punkt ma zawsze x == y. Jeden wątek go przesuwa, main czyta przez tryOptimisticRead() i validate(). Policz błędy i odczyty wymagające zwykłej blokady.', hint: 'Skopiuj pola do zmiennych, potem validate(stamp). Gdy false, weź readLock().', solution: imp('util.concurrent.locks.StampedLock') + START + `static class Point {
    private final StampedLock lock = new StampedLock();
    private int x, y; // zawsze równe
    int fallbacks; // używa tylko jeden czytający

    void move() {
        long stamp = lock.writeLock();
        try {
            x++;
            y++;
        } finally {
            lock.unlockWrite(stamp);
        }
    }

    int difference() {
        long stamp = lock.tryOptimisticRead(); // nikogo nie zatrzymuje
        int a = x, b = y;
        if (!lock.validate(stamp)) { // ktoś w tym czasie zapisywał
            fallbacks++;
            stamp = lock.readLock();
            try {
                a = x;
                b = y;
            } finally {
                lock.unlockRead(stamp);
            }
        }
        return a - b;
    }
}

` + main(`Point point = new Point();
Thread writer = start(() -> {
    for (int i = 0; i < 200_000; i++) point.move();
});
int bad = 0, reads = 0;
while (writer.isAlive()) {
    reads++;
    if (point.difference() != 0) bad++;
}
writer.join();
System.out.println("złych odczytów " + bad); // 0
System.out.println("odczytów " + reads + ", ze zwykłą blokadą " + point.fallbacks);
// StampedLock nie jest reentrant: ten sam wątek nie może wejść drugi raz.`) },
    24: { prompt: 'Główna wartość ma dwie kopie zapasowe. Zapisujący zmienia ją 50 razy, a dwa wątki kopiują najnowszy stan. Kopia przyjmuje tylko wersję nowszą od swojej. Na końcu wszystkie mają być równe.', hint: 'Najpierw odczyt głównej i oddanie jej blokady, potem zapis kopii. Nie trzymaj obu blokad naraz.', solution: imp(RWL, AI) + START + `record Data(int version, String text) { }

static class Store {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private Data data = new Data(0, "tekst 0");

    Data get() {
        rw.readLock().lock();
        try {
            return data;
        } finally {
            rw.readLock().unlock();
        }
    }

    boolean accept(Data newer) {
        rw.writeLock().lock();
        try {
            if (newer.version() <= data.version()) return false; // spóźniona kopia
            data = newer;
            return true;
        } finally {
            rw.writeLock().unlock();
        }
    }
}

` + main(`Store primary = new Store();
Store[] replicas = {new Store(), new Store()};
Thread writer = start(() -> {
    for (int i = 1; i <= 50; i++) {
        primary.accept(new Data(i, "tekst " + i));
        Thread.sleep(1);
    }
});
Thread[] copying = new Thread[2];
for (int i = 0; i < 2; i++) {
    Store replica = replicas[i];
    copying[i] = start(() -> {
        while (replica.get().version() < 50) {
            replica.accept(primary.get()); // blokada głównej jest już oddana
            Thread.sleep(2);
        }
    });
}
writer.join();
for (Thread thread : copying) thread.join();
System.out.println(primary.get()); // Data[version=50, text=tekst 50]
System.out.println(primary.get().equals(replicas[0].get()) && primary.get().equals(replicas[1].get())); // true
System.out.println("stara wersja przyjęta: " + replicas[0].accept(new Data(3, "stare"))); // false`) },
    25: { prompt: 'Zbieraj pomiary z 8 wątków po 50 i licz raport: liczba, średnia, największy. Wszystkie trzy wartości mają pochodzić z tej samej chwili. Obsłuż pustą listę.', hint: 'Jeden blok readLock() na cały raport. summaryStatistics() liczy wszystko naraz.', solution: 'import java.util.Locale;\n' + imp(RWL, 'util.ArrayList', 'util.IntSummaryStatistics', 'util.List', 'util.Optional') + RUN + `static class Measurements {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private final List<Integer> values = new ArrayList<>();

    void add(int value) {
        rw.writeLock().lock();
        try {
            values.add(value);
        } finally {
            rw.writeLock().unlock();
        }
    }

    Optional<String> report() {
        rw.readLock().lock();
        try {
            if (values.isEmpty()) return Optional.empty();
            IntSummaryStatistics stats = values.stream().mapToInt(x -> x).summaryStatistics();
            return Optional.of(String.format(Locale.US, "%d pomiarów, średnia %.1f, największy %d",
                    stats.getCount(), stats.getAverage(), stats.getMax()));
        } finally {
            rw.readLock().unlock();
        }
    }
}

` + main(`Measurements measurements = new Measurements();
System.out.println(measurements.report()); // Optional.empty
runThreads(8, number -> {
    for (int i = 1; i <= 50; i++) measurements.add(i);
});
System.out.println(measurements.report().orElse("brak")); // 400 pomiarów, średnia 25.5, największy 50`) },
    26: { prompt: 'Zmierz czekanie na blokadę: 8 czytających po 50 razy i 2 zapisujących po 10, praca po 1 ms. Wypisz średnie i najdłuższe czekanie osobno dla odczytu i zapisu.', hint: 'Mierz czas samego lock(). LongAccumulator z Math::max pamięta największy.', solution: 'import java.util.Locale;\n' + imp(RWL, L, 'util.concurrent.atomic.LongAccumulator', 'util.concurrent.atomic.LongAdder') + RUN + RW + `static class WaitStats {
    private final LongAdder nanos = new LongAdder(), count = new LongAdder();
    private final LongAccumulator max = new LongAccumulator(Math::max, 0);

    void lock(Lock lock) {
        long start = System.nanoTime();
        lock.lock();
        long waited = System.nanoTime() - start;
        nanos.add(waited);
        max.accumulate(waited);
        count.increment();
    }

    void print(String name) {
        System.out.printf(Locale.US, "%s: %d razy, średnio %.2f ms, najdłużej %.2f ms%n",
                name, count.sum(), nanos.sum() / 1e6 / count.sum(), max.get() / 1e6);
    }
}

static void work(WaitStats stats, Lock lock) throws InterruptedException {
    stats.lock(lock);
    try {
        Thread.sleep(1);
    } finally {
        lock.unlock();
    }
}

` + main(`WaitStats reads = new WaitStats(), writes = new WaitStats();
runThreads(10, number -> {
    if (number < 8) {
        for (int i = 0; i < 50; i++) work(reads, RW.readLock());
    } else {
        for (int i = 0; i < 10; i++) {
            work(writes, RW.writeLock());
            Thread.sleep(3);
        }
    }
});
reads.print("odczyt"); // 400 razy
writes.print("zapis "); // 20 razy`) },
    27: { prompt: 'Zejdź z zapisu do odczytu bez oddawania danych: wątek zapisuje swój numer, bierze readLock(), oddaje writeLock() i drukuje. Sprawdź, że nikt nie zmienił wartości w trakcie drukowania.', hint: 'Kolejność: write lock, read lock, write unlock, praca, read unlock.', solution: imp(RWL, AI) + RUN + RW + `static int value;

` + main(`AtomicInteger changed = new AtomicInteger();
runThreads(3, number -> {
    for (int i = 0; i < 5; i++) {
        int mine = number * 100 + i;
        RW.writeLock().lock();
        try {
            value = mine;
            RW.readLock().lock(); // jeszcze mając zapis
        } finally {
            RW.writeLock().unlock(); // inni mogą już czytać
        }
        try {
            Thread.sleep(2); // długie drukowanie
            if (value != mine) changed.incrementAndGet();
        } finally {
            RW.readLock().unlock();
        }
    }
});
System.out.println("zmian w trakcie: " + changed.get()); // 0
// Gdyby najpierw oddać zapis, inny wątek mógłby wejść przed odczytem.`) },
    28: { prompt: 'Mapa połączeń między miastami: connect(a, b) dodaje drogę w obie strony, reachable(z) zwraca miasta, do których da się dojechać. Trzy wątki dodają po 10 dróg, dwa stale przeszukują.', hint: 'Przeszukiwanie: kolejka i zbiór odwiedzonych. Cały przegląd w jednym readLock().', solution: imp(RWL, 'util.ArrayDeque', 'util.HashMap', 'util.HashSet', 'util.Map', 'util.Queue', 'util.Set') + RUN + `static class Roads {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private final Map<Integer, Set<Integer>> roads = new HashMap<>();

    void connect(int a, int b) {
        rw.writeLock().lock();
        try {
            roads.computeIfAbsent(a, key -> new HashSet<>()).add(b);
            roads.computeIfAbsent(b, key -> new HashSet<>()).add(a);
        } finally {
            rw.writeLock().unlock();
        }
    }

    Set<Integer> reachable(int start) {
        rw.readLock().lock();
        try {
            Set<Integer> visited = new HashSet<>(Set.of(start));
            Queue<Integer> queue = new ArrayDeque<>(visited);
            while (!queue.isEmpty()) {
                for (int next : roads.getOrDefault(queue.remove(), Set.of())) {
                    if (visited.add(next)) queue.add(next);
                }
            }
            return visited;
        } finally {
            rw.readLock().unlock();
        }
    }
}

` + main(`Roads roads = new Roads();
runThreads(5, number -> {
    if (number < 3) {
        for (int i = number * 10; i < number * 10 + 10; i++) roads.connect(i, i + 1);
    } else {
        int before = 0;
        for (int i = 0; i < 200; i++) {
            int now = roads.reachable(0).size();
            if (now < before) System.out.println("błąd: ubyło miast"); // nigdy
            before = now;
        }
    }
});
System.out.println(roads.reachable(0).size()); // 31 miast: od 0 do 30
System.out.println(roads.reachable(99)); // [99], brak dróg`) },
    29: { prompt: 'Wartość i czas aktualizacji muszą do siebie pasować. Porównaj odczyt w dwóch osobnych blokach readLock() z jednym wspólnym blokiem. Policz niepasujące pary.', hint: 'Między dwoma blokami zapisujący może wejść. W teście zapisuj tę samą liczbę do obu pól.', solution: imp(RWL) + START + RW + `static int value, updatedAt; // w teście zawsze równe

static int readValue() {
    RW.readLock().lock();
    try {
        return value;
    } finally {
        RW.readLock().unlock();
    }
}

static int readTime() {
    RW.readLock().lock();
    try {
        return updatedAt;
    } finally {
        RW.readLock().unlock();
    }
}

static int[] readBoth() {
    RW.readLock().lock();
    try {
        return new int[]{value, updatedAt};
    } finally {
        RW.readLock().unlock();
    }
}

` + main(`Thread writer = start(() -> {
    for (int i = 1; i <= 300_000; i++) {
        RW.writeLock().lock();
        try {
            value = i;
            updatedAt = i;
        } finally {
            RW.writeLock().unlock();
        }
    }
});
int badSeparate = 0, badTogether = 0;
while (writer.isAlive()) {
    if (readValue() != readTime()) badSeparate++;
    int[] both = readBoth();
    if (both[0] != both[1]) badTogether++;
}
writer.join();
System.out.println("dwa bloki, były złe pary: " + (badSeparate > 0)); // zwykle true
System.out.println("jeden blok, złych par: " + badTogether); // 0`) },
    30: { prompt: 'Cennik sklepu: price(), change(), raiseAll(procent) i raport tekstowy, który buduje się długo i jest zapamiętywany do następnej zmiany. Cztery wątki proszą o raport, jeden podnosi ceny. Raport ma pasować do cen i powstać raz na każdą zmianę.', hint: 'Każda zmiana kasuje raport (null). report(): odczyt, a gdy brak, zapis z ponownym sprawdzeniem.', solution: imp(RWL, AI, 'util.Map', 'util.TreeMap') + RUN + `static class PriceList {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private final Map<String, Integer> prices = new TreeMap<>();
    private String report; // null oznacza: trzeba zbudować
    final AtomicInteger built = new AtomicInteger();

    Integer price(String product) {
        rw.readLock().lock();
        try {
            return prices.get(product);
        } finally {
            rw.readLock().unlock();
        }
    }

    void change(String product, int price) {
        if (price <= 0) throw new IllegalArgumentException("cena: " + price);
        rw.writeLock().lock();
        try {
            prices.put(product, price);
            report = null;
        } finally {
            rw.writeLock().unlock();
        }
    }

    void raiseAll(int percent) {
        rw.writeLock().lock();
        try {
            prices.replaceAll((product, price) -> price + price * percent / 100);
            report = null;
        } finally {
            rw.writeLock().unlock();
        }
    }

    String report() throws InterruptedException {
        rw.readLock().lock();
        try {
            if (report != null) return report;
        } finally {
            rw.readLock().unlock();
        }
        rw.writeLock().lock();
        try {
            if (report == null) {
                Thread.sleep(20); // długie budowanie
                report = prices.toString();
                built.incrementAndGet();
            }
            return report;
        } finally {
            rw.writeLock().unlock();
        }
    }
}

` + main(`PriceList list = new PriceList();
list.change("chleb", 500);
list.change("masło", 800);
runThreads(4, number -> list.report());
System.out.println(list.report() + ", zbudowano " + list.built.get()); // {chleb=500, masło=800}, 1
runThreads(5, number -> {
    if (number == 0) {
        list.raiseAll(10);
    } else {
        for (int i = 0; i < 10; i++) {
            String report = list.report(); // stary albo nowy, nigdy mieszany
            if (!report.equals("{chleb=500, masło=800}") && !report.equals("{chleb=550, masło=880}")) System.out.println("błąd " + report);
        }
    }
});
System.out.println(list.report() + ", zbudowano " + list.built.get()); // {chleb=550, masło=880}, 2
System.out.println(list.price("masło") + " " + list.price("ser")); // 880 null`) },
  },
  quiz: {
    1: Q('C', 'Co daje ReadWriteLock, czego nie ma ReentrantLock?', ['Automatyczne zwalnianie', 'Zapis z wielu wątków naraz', 'Odczyt z wielu wątków naraz', 'Brak potrzeby użycia finally'], 'Zwykła blokada wpuszcza jednego, nawet gdy wszyscy tylko patrzą.'),
    2: Q('D', 'Trzy wątki proszą o readLock(), nikt nie zapisuje. Ile wejdzie?', ['Jeden', 'Dwa', 'Żaden', 'Trzy'], 'Odczyty sobie nie przeszkadzają, więc nikt nie musi czekać.'),
    3: Q('C', 'Trwa odczyt. Ktoś prosi o writeLock(). Co się dzieje?', ['Wchodzi od razu', 'Odczyt zostaje przerwany', 'Czeka na koniec odczytu', 'Dostaje wyjątek'], 'Inaczej czytający zobaczyłby dane w połowie zmiany.'),
    4: Q('C', 'Czy dwa wątki mogą naraz trzymać ten sam writeLock()?', ['Tak, jeśli piszą w inne pola', 'Tak, gdy nikt nie czyta', 'Nie, zapis jest zawsze wyłączny', 'Nie, chyba że blokada jest uczciwa'], 'Blokada nie wie, które pola zmieniasz. Wpuszcza po prostu jednego.'),
    5: Q('A', 'Gdzie podział na odczyt i zapis daje największy zysk?', ['Długie, częste odczyty i rzadkie zapisy', 'Same zapisy', 'Bardzo krótkie odczyty', 'Program z jednym wątkiem'], 'Liczy się i częstość, i długość odczytu. Krótki odczyt i tak nikogo długo nie zatrzymuje.'),
    6: Q('D', 'Połowa operacji to zapisy. Czego się spodziewasz po ReadWriteLock?', ['Dwa razy szybszego programu', 'Błędnych wyników', 'Zakleszczenia', 'Niewielkiego zysku albo żadnego'], 'Każdy zapis zatrzymuje wszystkich, więc czytający rzadko spotykają się razem.'),
    7: Q('D', 'Jak zająć blokadę odczytu w obiekcie rw?', ['rw.lock(false)', 'rw.read()', 'rw.getReadLock()', 'rw.readLock().lock()'], 'readLock() tylko zwraca blokadę. Dopiero lock() ją zajmuje.'),
    8: Q('D', 'Wątek trzyma readLock() i woła writeLock().lock(). Co się stanie?', ['Odczyt zamieni się w zapis', 'IllegalStateException', 'Zapis wejdzie, bo to ten sam wątek', 'Będzie czekał na zawsze'], 'Zapis czeka na koniec wszystkich odczytów, także własnego, a ten się nie skończy.'),
    9: Q('C', 'Wątek trzyma writeLock() i woła readLock().lock(). Co się stanie?', ['Zakleszczenie', 'Wyjątek', 'Wejdzie od razu', 'Najpierw straci zapis'], 'To dozwolone. Potem może oddać zapis i dalej czytać bez przerwy.'),
    10: Q('D', 'Która metoda powie, ile jest teraz zajętych wejść do odczytu?', ['getReaders()', 'readLock().size()', 'isWriteLocked()', 'getReadLockCount()'], 'Przydaje się w testach i logach. Wynik może się zmienić w każdej chwili.'),
    11: Q('C', 'Po co w ogóle blokada przy odczycie, skoro nic nie zmieniasz?', ['Żeby przyspieszyć odczyt', 'Bo kompilator jej wymaga', 'Żeby zapis nie wszedł w trakcie', 'Żeby inni nie mogli czytać'], 'Daje też widoczność zmian zrobionych wcześniej pod writeLock().'),
    12: Q('D', 'Która metoda powinna użyć writeLock()?', ['size()', 'contains(x)', 'average()', 'clear()'], 'Jako jedyna zmienia dane. Pozostałe tylko patrzą.'),
    13: Q('B', 'Pod readLock() robisz hits++. Co jest nie tak?', ['Nic, blokada chroni licznik', 'Wiele wątków robi to naraz', 'Kod rzuci wyjątek', 'Odczyty zaczną iść po kolei'], 'Blokada odczytu wpuszcza wszystkich, więc część zmian ginie. Weź LongAdder.'),
    14: Q('D', 'Metoda usuwa stare wpisy, a potem zwraca rozmiar. Jaka blokada?', ['readLock(), bo zwraca wynik', 'readLock(), a potem jeszcze raz readLock()', 'Żadna, bo wynik to int', 'writeLock(), bo usuwa'], 'Decyduje to, czy cokolwiek zmienia, a nie to, co zwraca.'),
    15: Q('A', 'Kod: if (map.get(k) == null) pod readLock(), a potem put() pod writeLock(). O czym pamiętać?', ['Sprawdzić jeszcze raz pod writeLock()', 'Nie oddawać readLock()', 'Użyć dwóch map', 'Dodać sleep() pomiędzy'], 'Między blokadami ktoś mógł już dodać wartość.'),
    16: Q('B', 'Bez ponownego sprawdzenia 8 wątków wczytuje brakujące dane. Ile razy ruszy wczytywanie?', ['Zawsze raz', 'Nawet osiem', 'Zero', 'Najwyżej dwa'], 'Wszystkie zobaczyły brak i każdy po kolei zrobi swoje. Dane będą dobre, ale praca zbędna.'),
    17: Q('A', 'Co wypisze:', ['true false', 'false false', 'true true', 'false true'], 'Trwa odczyt, więc drugi odczyt wchodzi, a zapis nie.', M('static final ReentrantReadWriteLock RW = new ReentrantReadWriteLock();', 'RW.readLock().lock();\nThread thread = new Thread(() -> {\n    boolean read = RW.readLock().tryLock();\n    if (read) RW.readLock().unlock();\n    boolean write = RW.writeLock().tryLock();\n    System.out.println(read + " " + write);\n});\nthread.start();\nthread.join();')),
    18: Q('A', 'Jak sprawdzić w teście, że bieżący wątek trzyma zapis?', ['isWriteLockedByCurrentThread()', 'isWriteLocked()', 'getReadLockCount() == 0', 'writeLock().tryLock()'], 'Druga metoda mówi tylko, że ktoś trzyma. Ostatnia sama zajmie blokadę.'),
    19: Q('D', 'Jak bezpiecznie przejść z odczytu do zapisu?', ['writeLock().lock() i dopiero potem readLock().unlock()', 'readLock().upgrade()', 'Dwa razy readLock().lock()', 'Oddać odczyt, wziąć zapis, sprawdzić ponownie'], 'Bezpośredniego przejścia nie ma. Pierwszy sposób zatrzyma wątek na zawsze.'),
    20: Q('A', 'Jaka jest kolejność przy zejściu z zapisu do odczytu?', ['zapis, odczyt, oddaj zapis, oddaj odczyt', 'zapis, oddaj zapis, odczyt, oddaj odczyt', 'odczyt, zapis, oddaj odczyt', 'odczyt, oddaj zapis, oddaj odczyt'], 'Odczyt bierzesz jeszcze przed oddaniem zapisu, więc nikt się nie wciśnie.'),
    21: Q('B', 'Ustawienia czyta tysiąc żądań na sekundę, a zmieniają się raz dziennie. Najprostsze dobre wyjście?', ['Jeden synchronized na całe żądanie', 'Niezmienna mapa w polu volatile', 'HashMap bez ochrony', 'Kopia ustawień w każdym wątku na zawsze'], 'Odczyt nie bierze żadnej blokady, a zapis podmienia cały komplet.'),
    22: Q('C', 'Zwykłe pary klucz–wartość, bez zmian kilku naraz. Co zamiast HashMap z ReadWriteLock?', ['Hashtable', 'TreeMap', 'ConcurrentHashMap', 'Dwie HashMap'], 'Odczyty nie czekają, a zapisy zwykle zajmują tylko mały fragment mapy.'),
    23: Q('B', 'Kiedy ReadWriteLock jest lepszy od ConcurrentHashMap?', ['Przy pojedynczych get() i put()', 'Gdy kilka zmian ma być widocznych razem', 'Gdy kluczem jest String', 'Przy małej liczbie kluczy'], 'Np. zmiana nazwy to usunięcie i dodanie. Pod writeLock() nikt nie zobaczy środka.'),
    24: Q('D', 'Wątki czytające wchodzą bez przerwy. Czy zapis w ReentrantReadWriteLock może się nie doczekać?', ['Tak, zawsze', 'Nie, zapis przerywa odczyty', 'Tak, jeśli czytających jest więcej niż 2', 'Zwykle się doczeka: nowi czytający stają za nim'], 'Blokada pilnuje, by nowy odczyt nie wyprzedzał zapisu, który jest pierwszy w kolejce.'),
    25: Q('D', 'Zapis czeka w kolejce, a trwający odczyt zajmie jeszcze minutę. Co widzą nowi czytający?', ['Czytają bez przeszkód', 'Dostają wyjątek', 'Czytają stare dane z kopii', 'Też czekają'], 'Jeden bardzo długi odczyt potrafi więc zatrzymać wszystkich. Skracaj go lub czytaj z kopii.'),
    26: Q('B', 'Co zrobi readLock().tryLock() bez limitu, gdy zapis czeka w kolejce, a trwa odczyt?', ['Zawsze zwróci false', 'Wejdzie przed kolejką', 'Poczeka na zapis', 'Rzuci wyjątek'], 'Ta metoda nie patrzy na kolejkę. Wersja z limitem czasu już tak.'),
    27: Q('C', 'Raport liczy średnią i maksimum w dwóch osobnych blokach readLock(). Co grozi?', ['Zakleszczenie', 'Nic, oba bloki są chronione', 'Wartości z różnych chwil', 'Podwójne dodanie danych'], 'Między blokami może wejść zapis. Policz obie wartości w jednym bloku.'),
    28: Q('D', 'Co wypisze:', ['true', 'wyjątek', 'nic', 'false'], 'main trzyma zapis, więc inny wątek nie wejdzie nawet do odczytu.', M('static final ReentrantReadWriteLock RW = new ReentrantReadWriteLock();', 'RW.writeLock().lock();\nThread thread = new Thread(() -> System.out.println(RW.readLock().tryLock()));\nthread.start();\nthread.join();\nRW.writeLock().unlock();')),
    29: Q('D', 'Zapomniano unlock() na readLock(). Jaki będzie objaw?', ['Natychmiastowy wyjątek', 'Odczyty przestaną działać od razu', 'Dane się skasują', 'Zapis nigdy nie wejdzie'], 'Dopóki nikt nie zapisuje, wszystko wygląda dobrze, więc błąd łatwo przeoczyć.'),
    30: Q('D', 'Wielokrotne wejście do readLock() z jednego wątku. Czy wolno?', ['Nie, zakleszczenie', 'Nie, wyjątek', 'Tak, ale tylko w trybie uczciwym', 'Tak, i tyle samo razy trzeba oddać'], 'Litera R w nazwie to właśnie Reentrant. Dotyczy obu blokad.'),
    31: Q('D', 'Dane przygotowujesz 2 sekundy, a podmiana to jedno przypisanie. Gdzie zająć writeLock()?', ['Przed przygotowaniem', 'W połowie przygotowania', 'Po podmianie', 'Tuż przed podmianą'], 'Czytający czekają wtedy mikrosekundy, a nie dwie sekundy.'),
    32: Q('B', 'Metoda all() zwraca wewnętrzną mapę spod readLock(). Co jest źle?', ['Mapa będzie pusta', 'Wywołujący używa jej już bez blokady', 'readLock() nie działa z mapą', 'Nic, readLock() chroni ją dalej'], 'Ochrona kończy się przy unlock(). Oddaj Map.copyOf(values).'),
    33: Q('C', 'Czy ReentrantReadWriteLock(true) ma sens?', ['Nie, taki konstruktor nie istnieje', 'Tak, przyspiesza odczyt', 'Tak, wpuszcza mniej więcej w kolejności', 'Nie, true wyłącza zapis'], 'To tryb uczciwy. Zwykle obniża liczbę operacji na sekundę.'),
    34: Q('A', 'Odczyt z mapy trwa 50 ns. Czemu readLock() może nic nie dać?', ['Zajęcie i oddanie trwa dłużej niż odczyt', 'readLock() nie działa z mapami', 'Odczyty idą wtedy po kolei', 'Mapa sama ma blokadę'], 'Każdy czytający zmienia wspólny licznik w blokadzie i o niego wątki rywalizują.'),
    35: Q('D', 'LinkedHashMap w trybie accessOrder. Jaka blokada dla get()?', ['readLock(), bo to odczyt', 'Żadna', 'readLock(), ale uczciwa', 'writeLock(), bo get() zmienia kolejność'], 'To typowa podstawa pamięci „ostatnio używane”. Odczyt przestawia w niej elementy.'),
    36: Q('D', 'Po czym poznać, że „odczyt” naprawdę jest odczytem?', ['Po nazwie zaczynającej się od get', 'Po tym, że zwraca wartość', 'Po braku parametrów', 'Po tym, że nie zmienia żadnego wspólnego stanu'], 'Pamięć podręczna, licznik użyć czy leniwe tworzenie to ukryte zapisy.'),
    37: Q('D', 'Co wypisze:', ['true', 'wyjątek', 'program zawiśnie', 'false'], 'Własny odczyt też przeszkadza w zapisie. tryLock() nie czeka, więc program się nie zatrzyma.', M('', 'ReentrantReadWriteLock rw = new ReentrantReadWriteLock();\nrw.readLock().lock();\nSystem.out.println(rw.writeLock().tryLock());')),
    38: Q('A', 'Czym jest odczyt optymistyczny w StampedLock?', ['Czytasz bez blokady i sprawdzasz, czy nikt nie zapisywał', 'Czytasz tylko nowe dane', 'Czekasz krócej niż inni', 'Zapisujesz, licząc na szczęście'], 'Gdy validate() zwróci false, wartości wyrzucasz i czytasz ze zwykłą blokadą.'),
    39: Q('B', 'Czego StampedLock nie potrafi?', ['Odczytu wielu wątków naraz', 'Ponownego wejścia tego samego wątku', 'Wyłącznego zapisu', 'Odczytu bez blokady'], 'Nie jest reentrant. Druga próba zapisu w tym samym wątku zatrzyma go na zawsze.'),
    40: Q('A', 'Po tryOptimisticRead() najpierw kopiujesz pola, a potem:', ['wołasz validate() i dopiero używasz kopii', 'od razu używasz pól', 'wołasz unlockRead()', 'zapisujesz pola z powrotem'], 'Przed sprawdzeniem kopie mogą być w połowie stare, w połowie nowe.'),
    41: Q('D', 'Pierwszy wybór w zwykłym programie, gdy odczyty są krótkie?', ['StampedLock', 'ReadWriteLock uczciwy', 'Dwie blokady', 'synchronized lub gotowa kolekcja'], 'Prostszy kod trudniej zepsuć. Po resztę sięgaj, gdy pomiar pokaże problem.'),
    42: Q('A', 'Odczyt trwa 100 ms, 5 wątków czyta naraz pod readLock(). Ile to potrwa?', ['Około 100 ms', 'Około 500 ms', 'Około 20 ms', 'Zależy od liczby zapisów w przyszłości'], 'Wszyscy pracują w tym samym czasie, tu zakładamy samo czekanie na dane.'),
    43: Q('D', 'Te same 5 odczytów po 100 ms, ale pod writeLock(). Ile?', ['100 ms', '200 ms', '20 ms', 'Około 500 ms'], 'Blokada zapisu wpuszcza po jednym, nawet gdy wątek tylko czyta.'),
    44: Q('B', 'Obliczenia na procesorze: 100 wątków czyta pod readLock(), rdzeni jest 8. Jaki najwyżej zysk?', ['100 razy', 'Około 8 razy', '2 razy', 'Żaden'], 'Blokada wpuści wszystkich, ale liczyć naraz może tylko tyle wątków, ile jest rdzeni.'),
    45: Q('B', 'Co wypisze:', ['true 1', 'false 1', 'false 0', 'true 0'], 'Zapis został oddany, a wzięty wcześniej odczyt nadal trwa.', M('', 'ReentrantReadWriteLock rw = new ReentrantReadWriteLock();\nrw.writeLock().lock();\nrw.readLock().lock();\nrw.writeLock().unlock();\nSystem.out.println(rw.isWriteLocked() + " " + rw.getReadLockCount());')),
    46: Q('C', 'Po co schodzić z zapisu do odczytu, zamiast trzymać zapis?', ['Żeby zapisać drugi raz', 'Bo zapis ma limit czasu', 'Żeby inni mogli już czytać', 'Żeby zwolnić pamięć'], 'Ty czytasz swoje świeże dane, inni też, a kolejny zapis poczeka.'),
    47: Q('A', 'Dwa niezależne zbiory danych pod jednym ReadWriteLock. Co poprawić?', ['Dać każdemu własną blokadę', 'Użyć samych writeLock()', 'Połączyć zbiory w jeden', 'Usunąć blokadę odczytu'], 'Zapis w jednym nie będzie zatrzymywał czytających drugi.'),
    48: Q('C', 'Czytasz z głównego magazynu i zapisujesz do kopii. Jak ułożyć blokady?', ['Trzymać obie przez cały czas', 'Zapis na obu', 'Odczyt głównego, oddać, potem zapis kopii', 'Żadnych blokad, bo to kopia'], 'Pobrany niezmienny obiekt można nieść bez blokady. Mniej trzymanych naraz to mniejsze ryzyko zakleszczenia.'),
    49: Q('C', 'Do kopii dociera wersja 3, a kopia ma już 5. Co zrobić?', ['Zapisać, bo jest ostatnia', 'Zatrzymać program', 'Odrzucić ją', 'Zmienić numer na 6'], 'Wątki kopiujące mogą się wyprzedzać. Numer wersji chroni przed cofnięciem danych.'),
    50: Q('B', 'Czy zmiana zrobiona pod writeLock() jest widoczna pod późniejszym readLock()?', ['Tylko gdy pole jest volatile', 'Tak, przy tej samej parze blokad', 'Nie, to różne blokady', 'Tylko po join()'], 'Oddanie zapisu i późniejsze zajęcie odczytu dają tę samą gwarancję co synchronized.'),
    51: Q('B', 'Każda metoda tworzy własny new ReentrantReadWriteLock(). Efekt?', ['Szybsza ochrona', 'Brak ochrony', 'Kod się nie skompiluje', 'Odczyty czekają na siebie'], 'Każdy wątek zajmuje inną blokadę. Musi to być jedno wspólne pole final.'),
    52: Q('A', 'Co wypisze:', ['true 1', 'false 0', 'true 2', 'false 1'], 'Wątek mający zapis może wziąć też odczyt, więc jest jedno wejście do odczytu.', M('', 'ReentrantReadWriteLock rw = new ReentrantReadWriteLock();\nrw.writeLock().lock();\nboolean read = rw.readLock().tryLock();\nSystem.out.println(read + " " + rw.getReadHoldCount());')),
    53: Q('A', 'Czym różni się getReadHoldCount() od getReadLockCount()?', ['Pierwsza liczy tylko bieżący wątek', 'Pierwsza liczy czekających', 'Druga liczy zapisy', 'Niczym'], 'Druga sumuje wejścia wszystkich wątków, razem z powtórnymi.'),
    54: Q('A', 'Trzy wątki weszły do readLock() po dwa razy. Co zwróci getReadLockCount()?', ['6', '3', '2', '1'], 'Liczone są wejścia, a nie wątki. Tyle samo musi być unlock().'),
    55: Q('C', 'Pod readLock() wołasz metodę, która bierze writeLock() tej samej pary. Co się stanie?', ['Metoda wykona się normalnie', 'Metoda zostanie pominięta', 'Wątek stanie na zawsze', 'Odczyt zamieni się w zapis'], 'Taki błąd chowa się w głębi wywołań. Prywatne metody opisz: „wołać tylko z writeLock”.'),
    56: Q('C', 'Zrzut wątków pokazuje dwa wątki czekające na writeLock(), oba trzymają odczyt. Co się stało?', ['Zwykła kolejka, zaraz ruszą', 'Za mało pamięci', 'Oba próbowały przejść z odczytu do zapisu', 'Uczciwa blokada działa wolniej'], 'Każdy czeka, aż drugi skończy odczyt. Sam też nie odda swojego.'),
    57: Q('B', 'Jak czekać na warunek przy ReadWriteLock?', ['readLock().newCondition()', 'writeLock().newCondition()', 'rw.wait()', 'Pętla sprawdzająca bez przerwy'], 'Blokada odczytu nie obsługuje Condition i rzuca UnsupportedOperationException.'),
    58: Q('C', 'Pomiar: 10% zapisów, zwykła blokada 170 ms, z podziałem 50 ms. Przy 100% zapisów oczekujesz:', ['50 ms i 170 ms', '170 ms i 17 ms', 'Podobnych czasów', 'Zawieszenia programu'], 'Same zapisy i tak idą po jednym, bez względu na rodzaj blokady.'),
    59: Q('C', 'Co mierzyć przed zamianą ReentrantLock na ReadWriteLock?', ['Liczbę klas w projekcie', 'Długość kodu', 'Czas czekania i udział odczytów', 'Rozmiar pliku jar'], 'Jeśli wątki prawie nie czekają, zamiana niczego nie przyspieszy.'),
    60: Q('B', 'Co wypisze:', ['1', '2', '0', 'program zawiśnie'], 'Ten sam wątek wszedł do odczytu dwa razy i oba wejścia są liczone.', M('', 'ReentrantReadWriteLock rw = new ReentrantReadWriteLock();\nrw.readLock().lock();\nrw.readLock().lock();\nSystem.out.println(rw.getReadLockCount());')),
    61: Q('C', 'Czytający ma czekać najwyżej 50 ms, a potem pokazać starsze dane. Czego użyć?', ['readLock().lock() i interrupt()', 'sleep(50) i odczyt bez blokady', 'readLock().tryLock(50, TimeUnit.MILLISECONDS)', 'writeLock().tryLock()'], 'Gdy zwróci false, oddaj ostatnią wartość z pola volatile i nie wołaj unlock().'),
    62: Q('C', 'W cenniku raiseAll() zmienia wszystkie ceny. Jak zająć blokadę?', ['writeLock() osobno na każdą cenę', 'readLock() na całość', 'Jeden writeLock() na całość', 'Bez blokady, bo to tylko mnożenie'], 'Przy osobnych blokadach klient zobaczyłby część cen starych i część nowych.'),
    63: Q('D', 'Raport jest zapamiętany w polu. Co ma zrobić change() po zmianie ceny?', ['Nic', 'Zmienić raport pod readLock()', 'Poczekać na czytających', 'Skasować go w tym samym writeLock()'], 'Inaczej ktoś dostałby nowe ceny i stary raport. Następny chętny zbuduje go od nowa.'),
    64: Q('A', 'Pętla przegląda 100 000 elementów pod readLock(). Co to znaczy dla zapisu?', ['Czeka przez cały przegląd', 'Wchodzi między elementami', 'Przerywa pętlę', 'Zapisuje do kopii'], 'Gdy przegląd jest bardzo długi, skopiuj dane i pracuj na kopii bez blokady.'),
    65: Q('D', 'Przegląd HashMap bez blokady, a inny wątek robi put(). Co może się zdarzyć?', ['Nic, put() dodaje na końcu', 'Zawsze dostaniesz pełne dane', 'put() poczeka', 'ConcurrentModificationException albo złe dane'], 'Wyjątek jest tylko możliwy, nie pewny. Na nim nie można polegać.'),
    66: Q('B', 'Ta sama lista: dodawanie pod writeLock(), a size() bez blokady. Czy to dobrze?', ['Tak, size() jest krótkie', 'Nie, może zwrócić starą wartość', 'Tak, bo int jest niepodzielny', 'Nie, size() zmienia listę'], 'Każdy dostęp do wspólnych danych wymaga blokady, także jednolinijkowy odczyt.'),
    67: Q('D', 'Która para metod i blokad jest poprawna?', ['remove(): readLock()', 'sort() w miejscu: readLock()', 'isEmpty(): brak blokady', 'max(): readLock()'], 'remove() i sort() zmieniają listę, a isEmpty() to też odczyt wspólnych danych.'),
    68: Q('C', 'Co wypisze:', ['jest', 'nic', 'brak', 'null'], 'Blokada odczytu nie ma poczekalni, więc metoda rzuca wyjątek.', M('', 'ReentrantReadWriteLock rw = new ReentrantReadWriteLock();\ntry {\n    rw.readLock().newCondition();\n    System.out.println("jest");\n} catch (UnsupportedOperationException e) {\n    System.out.println("brak");\n}')),
    69: Q('B', 'Pole ma typ ReadWriteLock. Której metody zabraknie?', ['readLock()', 'getReadLockCount()', 'writeLock()', 'obu readLock() i writeLock()'], 'Interfejs ma tylko dwie metody. Diagnostykę daje klasa ReentrantReadWriteLock.'),
    70: Q('B', 'finally { rw.writeLock().unlock(); } a w try użyto readLock(). Co się stanie?', ['Blokada odczytu się zwolni', 'IllegalMonitorStateException i zajęty odczyt', 'Nic', 'Kod się nie skompiluje'], 'Pomyłka po skopiowaniu metody. Zapis nie jest nasz, a odczyt zostaje zajęty.'),
    71: Q('A', 'Jak zmniejszyć ryzyko pomylenia blokad?', ['Pola read i write pobrane raz w klasie', 'Komentarz przy każdym unlock()', 'Jedna blokada na dwie klasy', 'unlock() obu w każdym finally'], 'read.lock() i read.unlock() czyta się łatwo, a pomyłkę widać od razu.'),
    72: Q('C', 'Aplikacja czyta ustawienia z bazy przy każdym żądaniu. Gdzie tu ReadWriteLock?', ['Zastąpi bazę', 'Zablokuje tabelę', 'Może chronić kopię trzymaną w pamięci', 'Przyspieszy samo zapytanie'], 'Blokada działa w jednej JVM. Bazą rządzą jej własne transakcje.'),
    73: Q('C', 'Dwa serwery mają kopie tych samych ustawień. Czy ReadWriteLock je zsynchronizuje?', ['Tak, po nazwie klasy', 'Tak, w trybie uczciwym', 'Nie, każdy ma swoją blokadę', 'Nie, trzeba dodać static'], 'O zmianie trzeba powiadomić drugi serwer albo co jakiś czas wczytywać dane od nowa.'),
    74: Q('C', 'Kopia niezmiennej mapy w polu volatile: kiedy przestaje być dobrym pomysłem?', ['Przy wielu czytających', 'Przy kluczach typu String', 'Przy dużej mapie i częstych zmianach', 'Gdy mapa ma mniej niż 10 wpisów'], 'Każda zmiana kopiuje całość. Wtedy lepsza jest ConcurrentHashMap lub blokada.'),
    75: Q('B', 'Co wypisze:', ['true', 'false', '0', 'wyjątek'], 'Między pobraniem znacznika a sprawdzeniem był zapis, więc odczyt trzeba powtórzyć.', M('', 'StampedLock lock = new StampedLock();\nlong stamp = lock.tryOptimisticRead();\nlong write = lock.writeLock();\nlock.unlockWrite(write);\nSystem.out.println(lock.validate(stamp));')),
    76: Q('A', 'Dwa wątki zapisujące tworzą kopię mapy i podmieniają pole volatile. Czego brakuje?', ['Wspólnej blokady dla zapisujących', 'Blokady dla czytających', 'Drugiego pola volatile', 'Niczego'], 'Oba mogą skopiować tę samą starą mapę i jeden wpis zginie.'),
    77: Q('B', 'Zapisujesz imię i nazwisko pod jednym writeLock(). Co zobaczy czytający pod readLock()?', ['Czasem nowe imię i stare nazwisko', 'Zawsze parę z jednej chwili', 'Tylko nowe dane', 'Tylko stare dane'], 'Wejdzie albo przed całą zmianą, albo po niej.'),
    78: Q('B', 'Kiedy można pominąć readLock()?', ['Gdy metoda ma jedną linię', 'Gdy pole jest final i niezmienne', 'Gdy metoda jest private', 'Gdy czyta tylko jeden wątek, a inny zapisuje'], 'Danych, które nigdy się nie zmieniają, nie trzeba chronić.'),
    79: Q('B', 'Zapis trwa krótko, ale jest ich 1000 na sekundę, a odczyty są długie. Co się dzieje?', ['Odczyty przyspieszają', 'Zapisy zbierają się w kolejce i wszystko zwalnia', 'Zapisy są odrzucane', 'Program pomija część odczytów'], 'Każdy zapis czeka na trwające odczyty i wstrzymuje nowe.'),
    80: Q('B', 'Jak pomóc przy bardzo wielu drobnych zapisach?', ['Dodać więcej czytających', 'Zbierać je i zapisywać partiami', 'Zapisywać pod readLock()', 'Wydłużyć każdy zapis'], 'Jedno zajęcie blokady na sto zmian przeszkadza czytającym dużo rzadziej niż sto zajęć.'),
    81: Q('A', 'Test ma pokazać, że odczyty idą razem. Co sprawdzić najpewniej?', ['Ilu czytających było w środku naraz', 'Kolejność wypisanych linii', 'Czy program się skończył', 'Liczbę wątków w JVM'], 'Czas też coś mówi, ale zależy od obciążenia komputera.'),
    82: Q('B', 'Wątek czyta pod readLock() i czeka tam na odpowiedź z sieci. Jakie jest ryzyko?', ['Inni nie mogą czytać', 'Zapis, a potem też nowi czytający staną', 'Dane się zmienią w trakcie', 'Żadne, to tylko odczyt'], 'Blokada odczytu też potrafi zatrzymać program. Pobierz dane, oddaj ją i dopiero wyślij.'),
    83: Q('D', 'Co wypisze:', ['nic', 'oddano', 'true', 'wyjątek'], 'Nie można oddać odczytu, którego się nie zajęło.', M('', 'ReentrantReadWriteLock rw = new ReentrantReadWriteLock();\ntry {\n    rw.readLock().unlock();\n    System.out.println("oddano");\n} catch (IllegalMonitorStateException e) {\n    System.out.println("wyjątek");\n}')),
    84: Q('A', 'Odczyt zajął jeden wątek. Czy drugi może go oddać?', ['Nie, dostanie wyjątek', 'Tak, odczyt jest wspólny', 'Tak, jeśli sam też kiedyś czytał', 'Nie, ale nic się nie stanie'], 'Blokada pamięta wejścia każdego wątku osobno. Oddaje ten, kto wziął.'),
    85: Q('C', 'Wyszukiwarka odświeża indeks co godzinę przez 30 sekund. Jak nie zatrzymać wyszukiwania?', ['writeLock() na 30 sekund', 'Wyłączyć wyszukiwanie', 'Zbudować nowy indeks obok i podmienić', 'Odświeżać pod readLock()'], 'Przez 30 sekund działa stary indeks, a podmiana jest natychmiastowa.'),
    86: Q('A', 'Lista zdarzeń: ciągłe dodawanie i rzadkie przeglądanie. Czy ReadWriteLock pasuje?', ['Nie, przeważają zapisy', 'Tak, bo jest odczyt', 'Tak, bo lista jest długa', 'Nie, lista nie działa z blokadą'], 'To odwrotność dobrego przypadku. Lepsza będzie kolejka, np. ConcurrentLinkedQueue.'),
    87: Q('D', 'Lista słuchaczy: czytana przy każdym zdarzeniu, zmieniana kilka razy. Co pasuje bez własnej blokady?', ['ArrayList', 'LinkedList', 'Vector z pętlą', 'CopyOnWriteArrayList'], 'Każda zmiana tworzy kopię tablicy, a przeglądanie nie wymaga blokady.'),
    88: Q('A', 'Recenzja: getOrLoad() cały czas trzyma writeLock(). Co można poprawić?', ['Najpierw sprawdzić pod readLock()', 'Usunąć finally', 'Zamienić writeLock() na readLock() w całości', 'Wczytywać dwa razy'], 'Po pierwszym wczytaniu prawie każde wywołanie to sam odczyt i nie musi czekać.'),
    89: Q('A', 'Wczytanie brakującej wartości trwa 5 s pod writeLock(). Kto czeka?', ['Wszyscy, także czytający inne klucze', 'Tylko chętni na ten klucz', 'Nikt', 'Tylko zapisujący'], 'Jedna blokada chroni całą mapę. ConcurrentHashMap.computeIfAbsent() zatrzyma zwykle tylko jej fragment.'),
    90: Q('A', 'Co wypisze:', ['[b, a]', '[a, b]', '[a]', '[b]'], 'get("a") przesunęło klucz na koniec, więc „odczyt” zmienił mapę.', M('', 'Map<String, Integer> map = new LinkedHashMap<>(16, 0.75f, true);\nmap.put("a", 1);\nmap.put("b", 2);\nmap.get("a");\nSystem.out.println(map.keySet());')),
    91: Q('B', 'Program ma jeden wątek zapisujący i jednego czytającego. Ile daje ReadWriteLock ponad zwykłą blokadę?', ['Dwa razy szybszy odczyt', 'Nic, nigdy nie ma dwóch czytających', 'Szybszy zapis', 'Mniejsze zużycie pamięci'], 'Zysk bierze się tylko z odczytów w tym samym czasie.'),
    92: Q('A', 'Czego nie robić między oddaniem readLock() a zajęciem writeLock()?', ['Zakładać, że dane się nie zmieniły', 'Tworzyć nowych obiektów', 'Wypisywać tekstu', 'Mierzyć czasu'], 'Przez chwilę nic ich nie chroni, więc wcześniejsze sprawdzenie traci ważność.'),
    93: Q('A', 'Które zdanie o czasie trzymania blokady jest prawdziwe?', ['Krótko trzymaj obie: odczytu i zapisu', 'Krótko tylko zapisu, odczyt jest darmowy', 'Czas nie ma znaczenia', 'Odczyt trzymaj przez całe żądanie'], 'Długi odczyt wstrzymuje zapis, a czekający zapis wstrzymuje nowe odczyty.'),
    94: Q('B', 'Wątek ma readLock(), a w kolejce czeka zapis. Woła readLock().lock() drugi raz. Co się stanie?', ['Zakleszczenie', 'Wejdzie, bo już czyta', 'Stanie za zapisem', 'Wyjątek'], 'Ponowne wejście jest dozwolone właśnie po to, żeby nie czekał na zapis, który czeka na niego.'),
    95: Q('C', 'Czemu StampedLock łatwiej zepsuć niż ReentrantReadWriteLock?', ['Nie ma w nim zapisu', 'Działa tylko z liczbami', 'Trzeba pilnować znaczników i ponownych wejść', 'Nie można go użyć w klasie'], 'Wybieraj go dopiero wtedy, gdy pomiar pokaże, że zwykłe blokady są za wolne.'),
    96: Q('C', 'Kod pod readLock() rzucił wyjątek. Co z blokadą, jeśli unlock() jest w finally?', ['Zostaje zajęta', 'Zamienia się w zapis', 'Jest oddana', 'Zależy od typu wyjątku'], 'finally wykona się przy każdym wyjątku i przy return.'),
    97: Q('C', 'Co wypisze:', ['2', '0', '1', 'program zawiśnie'], 'Pierwsze wywołanie wczytuje, a drugie kończy się już na odczycie.', M('static final ReentrantReadWriteLock RW = new ReentrantReadWriteLock();\nstatic String value;\nstatic int loads;\n\nstatic String get() {\n    RW.readLock().lock();\n    try {\n        if (value != null) return value;\n    } finally {\n        RW.readLock().unlock();\n    }\n    RW.writeLock().lock();\n    try {\n        if (value == null) {\n            loads++;\n            value = "dane";\n        }\n        return value;\n    } finally {\n        RW.writeLock().unlock();\n    }\n}', 'get();\nget();\nSystem.out.println(loads);')),
    98: Q('A', 'Które użycie jest najbardziej uzasadnione?', ['Raport 200 ms z danych zmienianych co minutę', 'Licznik odwiedzin', 'Kolejka zadań', 'Flaga zatrzymania'], 'Licznik to LongAdder, zadania to BlockingQueue, a flaga to volatile.'),
    99: Q('D', 'Która kolejność pytań jest rozsądna przy wyborze ochrony?', ['Najpierw StampedLock, potem reszta', 'Losowo, wszystkie działają tak samo', 'Zawsze ReadWriteLock', 'Gotowa kolekcja, synchronized, pomiar, dopiero potem ReadWriteLock'], 'Zaczynasz od najprostszego, a bardziej złożone narzędzie musi mieć powód.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Odczyt nigdy nie wymaga blokady', 'Czytający razem, zapisujący sam', 'Zapis można robić pod readLock()', 'ReadWriteLock jest zawsze szybszy'], 'Zysk pojawia się, gdy odczyty są długie i jest ich dużo więcej niż zapisów.'),
  },
  grafiki: [
    { plik: 'q-czas', pytania: [2, 5, 42, 43], svg: ['warstwy', { title: 'Trzy odczyty po 100 ms',
      alt: 'ReentrantLock około 300 ms, readLock około 100 ms, writeLock około 300 ms.',
      rows: [{ name: 'ReentrantLock', desc: 'pierwszy, drugi, trzeci: po kolei', tag: 'około 300 ms', tone: 'no' }, { name: 'readLock()', desc: 'wszystkie trzy w tym samym czasie', tag: 'około 100 ms', tone: 'ok' }, { name: 'writeLock()', desc: 'po kolei, choć nikt nic nie zmienia', tag: 'około 300 ms', tone: 'no' }], note: 'Zysk jest tym większy, im dłuższy odczyt i im rzadszy zapis.' }] },
    { plik: 'q-zmiana', pytania: [8, 9, 19, 20, 55], svg: ['warstwy', { title: 'Mam jedną blokadę, chcę drugą',
      alt: 'Z odczytu do zapisu nie wolno, z zapisu do odczytu wolno.',
      rows: [{ name: 'odczyt → zapis', desc: 'czekam na własny odczyt', tag: 'na zawsze', tone: 'no' }, { name: 'zapis → odczyt', desc: 'biorę odczyt, potem oddaję zapis', tag: 'wolno', tone: 'ok' }], note: 'Z odczytu do zapisu: oddaj, zajmij i sprawdź warunek ponownie.' }] },
    { plik: 'q-kolejka', pytania: [24, 25, 26, 82], svg: ['przeplyw', { title: 'Zapis czeka, a za nim nowi czytający',
      alt: 'Trwa długi odczyt, przychodzi zapis i czeka, przychodzą nowi czytający i też czekają, po odczycie wchodzi zapis, potem reszta.',
      steps: [{ code: 'długi odczyt', lines: ['trwa'], tone: 'net' }, { code: 'zapis', lines: ['czeka na', 'koniec odczytu'], tone: 'vio' }, { code: 'nowe odczyty', lines: ['czekają', 'za zapisem'], tone: 'host' }, { code: 'po odczycie', lines: ['zapis, potem', 'wszyscy'], tone: 'ok' }],
      note: 'Jeden długi odczyt potrafi zatrzymać cały program.' }] },
    { plik: 'q-optymistyczny', pytania: [38, 40, 75], svg: ['przeplyw', { title: 'Odczyt na próbę w StampedLock',
      alt: 'tryOptimisticRead, kopia pól, validate, true użyj kopii, false readLock i czytaj ponownie.',
      steps: [{ code: 'tryOptimistic…', lines: ['weź znacznik,', 'nie blokuj'], tone: 'net' }, { code: 'kopia pól', lines: ['a = x,', 'b = y'], tone: 'net' }, { code: 'validate()', lines: ['ktoś', 'zapisywał?'], tone: 'vio' }, { code: 'wynik', lines: ['nie: użyj,', 'tak: readLock()'], tone: 'ok' }],
      note: 'Zapisujący nie musi czekać na takiego czytającego.' }] },
    { plik: 'q-wybor', pytania: [21, 22, 23, 74, 98], svg: ['warstwy', { title: 'Co wybrać do wspólnych danych?',
      alt: 'ConcurrentHashMap do par, volatile z niezmienną mapą do rzadkich podmian, ReadWriteLock do długich odczytów i zmian razem.',
      rows: [{ name: 'ConcurrentHashMap', desc: 'pojedyncze get() i put()', tag: 'mapa', tone: 'ok' }, { name: 'volatile + kopia', desc: 'podmiana całego kompletu od czasu do czasu', tag: 'rzadkie zmiany', tone: 'net' }, { name: 'ReadWriteLock', desc: 'długie odczyty, kilka zmian razem', tag: 'raporty', tone: 'vio' }], note: 'Zacznij od góry i zejdź niżej, gdy pierwsze nie wystarcza.' }] },
  ],
};
