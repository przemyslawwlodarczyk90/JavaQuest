// 05/17 Klasy atomowe
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const AI = 'util.concurrent.atomic.AtomicInteger', AL = 'util.concurrent.atomic.AtomicLong', AR = 'util.concurrent.atomic.AtomicReference', AB = 'util.concurrent.atomic.AtomicBoolean', LA = 'util.concurrent.atomic.LongAdder';
const F = 'util.function.IntConsumer';
const RUN = `static void runThreads(int count, IntConsumer task) throws InterruptedException {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        int number = i;
        threads[i] = new Thread(() -> task.accept(number));
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
const STACK = `static class AtomicStack<T> {
    private record Node<T>(T value, Node<T> next) { }

    private final AtomicReference<Node<T>> head = new AtomicReference<>();

    void push(T value) {
        Node<T> old;
        do {
            old = head.get();
        } while (!head.compareAndSet(old, new Node<>(value, old)));
    }

    Optional<T> pop() {
        while (true) {
            Node<T> old = head.get();
            if (old == null) return Optional.empty();
            if (head.compareAndSet(old, old.next())) return Optional.of(old.value());
        }
    }
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Licznik pod `synchronized` jest poprawny, ale wątki czekają na siebie. Klasy atomowe zmieniają jedną wartość bezpiecznie i bez usypiania wątków. Zobaczysz, jak to robią i gdzie kończą się ich możliwości.' },
    { naglowek: 'Czym są klasy Atomic*', nowyNaglowek: 'Klasy atomowe', tekst: 'Leżą w pakiecie `java.util.concurrent.atomic`. Każda trzyma jedną wartość:\n\n- `AtomicInteger`, `AtomicLong`: liczniki i numery.\n- `AtomicBoolean`: „zrób to tylko raz”.\n- `AtomicReference<T>`: podmiana całego obiektu.\n- `LongAdder`: licznik przy bardzo dużym ruchu.\n\nOdczyt jest zawsze świeży, tak jak przy `volatile`.' },
    { naglowek: 'CAS jako rezerwacja stolika ze sprawdzeniem', nowyNaglowek: 'Zakup biletu online', tekst: 'Widzisz wolne miejsce 12 i klikasz „kup”. System sprawdza, czy nadal jest wolne. Jeśli tak, jest Twoje. Jeśli nie, odświeżasz stronę i wybierasz jeszcze raz. Nikt nie zamyka sklepu na czas Twojego wyboru.' },
    { naglowek: 'synchronized (blocking) vs Atomic* (lock-free)', nowyNaglowek: 'Czekać czy próbować ponownie?', tekst: 'Przy `synchronized` drugi wątek śpi, aż blokada się zwolni. Przy klasie atomowej próbuje od razu, a gdy ktoś był szybszy, liczy jeszcze raz na świeżej wartości. Nikt nie trzyma blokady, więc nie ma też zakleszczeń.', kod: `AtomicInteger stock = new AtomicInteger(10);

stock.compareAndSet(10, 9); // true, teraz 9
stock.compareAndSet(10, 9); // false, bo nie ma już 10`, grafika: { plik: 'co', svg: ['przeplyw', { title: 'Zmiana bez blokady',
      alt: 'Odczytaj wartość, policz nową, compareAndSet: tak koniec, nie od nowa.',
      steps: [{ code: 'get()', lines: ['odczytaj', 'starą: 10'], tone: 'net' }, { code: 'old - 1', lines: ['policz nową:', '9'], tone: 'net' }, { code: 'compareAndSet', lines: ['nadal 10?', 'to wstaw 9'], tone: 'vio' }, { code: 'wynik', lines: ['true: koniec,', 'false: od nowa'], tone: 'ok' }],
      note: 'Trzeci krok jest nierozdzielny: pilnuje tego procesor.' }] } },
    { naglowek: 'AtomicInteger — naprawiona wersja bez synchronized', nowyNaglowek: 'Licznik', tekst: 'Osiem wątków, żadnej blokady i zawsze dobry wynik:', kod: `AtomicInteger visits = new AtomicInteger();

// w każdym wątku:
visits.incrementAndGet();

// na końcu:
System.out.println(visits.get());` },
    { naglowek: 'Jawne użycie compareAndSet', nowyNaglowek: 'Praktyka: kup, jeśli jest', tekst: 'Zmiana z warunkiem to pętla: odczytaj, sprawdź, spróbuj zapisać.', kod: `boolean buy() {
    while (true) {
        int old = stock.get();
        if (old == 0) return false;           // brak towaru
        if (stock.compareAndSet(old, old - 1)) return true;
    }                                         // ktoś był szybszy
}` },
    { naglowek: 'Jak działa incrementAndGet() pod spodem', nowyNaglowek: 'Gotowe metody zamiast pętli', tekst: 'Pętli zwykle nie trzeba pisać. `updateAndGet()` i `accumulateAndGet()` mają ją w środku. Funkcja może wykonać się kilka razy, więc nie rób w niej nic poza obliczeniem: żadnego wypisywania, zapisu do bazy ani zmiany innych pól.', kod: `max.accumulateAndGet(value, Math::max);
price.updateAndGet(old -> old * 2);`, grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Co zwróci metoda, gdy wartość to 5?',
      alt: 'getAndIncrement zwraca 5, incrementAndGet 6, getAndAdd(10) 5, addAndGet(10) 15.',
      rows: [{ name: 'getAndIncrement()', desc: 'get na początku: stara wartość', tag: 'zwraca 5', tone: 'net' }, { name: 'incrementAndGet()', desc: 'get na końcu: nowa wartość', tag: 'zwraca 6', tone: 'ok' }, { name: 'getAndAdd(10)', desc: 'w środku jest już 15', tag: 'zwraca 5', tone: 'net' }, { name: 'addAndGet(10)', desc: 'w środku jest 15', tag: 'zwraca 15', tone: 'ok' }], note: 'Czytaj nazwę po kolei: najpierw weź czy najpierw zmień?' }] } },
    { naglowek: 'Dlaczego to się nazywa lock-free', nowyNaglowek: 'Bez blokad (lock-free)', tekst: 'Procesor ma instrukcję „porównaj i zamień” (CAS). Gdy jednemu wątkowi się nie uda, to znaczy, że innemu się udało. Program jako całość zawsze posuwa się do przodu, nawet jeśli któryś wątek zostanie nagle wstrzymany.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Liczba żądań i błędów w statystykach.\n- Kolejne numery w obrębie jednego programu.\n- Uruchomienie lub zamknięcie dokładnie raz.\n- Podmiana ustawień w trakcie pracy.\n- Wnętrze `ConcurrentHashMap` i pul wątków.' },
    { naglowek: 'Pułapka: łączenie kilku operacji Atomic* bez synchronizacji', nowyNaglowek: 'Pułapki', tekst: '- Dwa wywołania to już nie jedna operacja: `if (x.get() > 0) x.decrementAndGet()` jest błędne.\n- Dwa pola atomowe nie zmieniają się razem.\n- `AtomicReference` porównuje przez `==`, a nie `equals()`.\n- Numery zaczynają się od nowa po restarcie programu.' },
    { naglowek: 'Błędne założenie atomowości sekwencji operacji', nowyNaglowek: 'Źle: sprawdzenie i zmiana osobno', tekst: 'Dwa wątki mogą zobaczyć 50 i oba wypłacić:', kod: `if (balance.get() >= 50) {
    balance.addAndGet(-50); // stan może zejść poniżej zera
}` },
    { naglowek: 'Naprawa: pętla CAS obejmująca całą logikę warunkową', nowyNaglowek: 'Dobrze: jedna operacja z warunkiem', tekst: 'Funkcja oddaje starą wartość, gdy nie wolno jej zmienić. Po wyniku poznasz, czy wypłata się udała:', kod: `int before = balance.getAndUpdate(
        old -> old >= 50 ? old - 50 : old);
boolean paid = before >= 50;` },
    { naglowek: 'Katalog metod: AtomicInteger / AtomicLong / AtomicBoolean / AtomicReference', nowyNaglowek: 'Metody, które warto znać', tekst: 'Wersje z `long`, `boolean` i obiektami działają tak samo. Metody liczbowe mają tylko `AtomicInteger` i `AtomicLong`.', kod: `get()                    odczytaj
set(5)                   podstaw
getAndSet(0)             podstaw 0, oddaj starą
incrementAndGet()        +1, oddaj nową
getAndIncrement()        +1, oddaj starą
decrementAndGet()        -1, oddaj nową
addAndGet(10)            +10, oddaj nową
compareAndSet(5, 6)      jeśli jest 5, wstaw 6; true/false
updateAndGet(f)          policz funkcją, oddaj nową
getAndUpdate(f)          policz funkcją, oddaj starą
accumulateAndGet(x, f)   połącz z x, np. Math::max` },
    { naglowek: 'Kiedy używać Atomic*, a kiedy synchronized', nowyNaglowek: 'Atomic czy synchronized?', tekst: '- Jedna wartość: klasa atomowa.\n- Kilka pól, które muszą się zgadzać: `synchronized` albo jeden niezmienny obiekt w `AtomicReference`.\n- Licznik z bardzo wieloma zapisami: `LongAdder`.\n- Licznik wspólny dla kilku serwerów: baza danych lub Redis.' },
    { naglowek: 'Podsumowanie', tekst: 'Klasa atomowa zmienia jedną wartość w jednym nierozdzielnym kroku, bez blokady. `compareAndSet()` zapisuje tylko wtedy, gdy nikt nie był szybszy. Dwa wywołania obok siebie to już dwa kroki, więc warunek i zmianę połącz w jednym.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Osiem wątków zwiększa AtomicInteger po 10 000 razy. Obok zwiększaj zwykły int. Wypisz oba wyniki i liczbę zgubionych zmian.', hint: 'Zwykły licznik oznacz volatile, żeby kompilator nie połączył dodawań. To i tak nie naprawia ++.', solution: imp(AI, F) + `static volatile int plain;

` + RUN + main(`AtomicInteger atomic = new AtomicInteger();
runThreads(8, number -> {
    for (int i = 0; i < 10_000; i++) {
        atomic.incrementAndGet();
        plain++; // trzy kroki
    }
});
System.out.println("atomowy " + atomic.get()); // 80000
System.out.println("zwykły zgubił " + (80_000 - plain)); // zwykle dużo`) },
    2: { prompt: 'Dla wartości 5 wywołaj kolejno getAndIncrement(), incrementAndGet(), getAndAdd(10) i addAndGet(10). Zanim uruchomisz program, zapisz na kartce, co zwróci każda metoda.', hint: 'get na początku nazwy oddaje starą wartość, get na końcu nową.', solution: imp(AI) + main(`AtomicInteger value = new AtomicInteger(5);
System.out.println(value.getAndIncrement() + " -> " + value.get()); // 5 -> 6
System.out.println(value.incrementAndGet() + " -> " + value.get()); // 7 -> 7
System.out.println(value.getAndAdd(10) + " -> " + value.get());     // 7 -> 17
System.out.println(value.addAndGet(10) + " -> " + value.get());     // 27 -> 27`, '') },
    3: { prompt: 'Cztery wątki dodają wpłaty 1000 groszy po 100 razy do AtomicLong. Sprawdź sumę i wypisz ją w złotych. Czemu grosze, a nie double?', hint: 'Dzielenie i reszta: / 100 i % 100. Dodawanie double gubi dokładność.', solution: imp(AL, F) + RUN + main(`AtomicLong total = new AtomicLong();
runThreads(4, number -> {
    for (int i = 0; i < 100; i++) total.addAndGet(1000);
});
long grosze = total.get();
System.out.println(grosze == 4 * 100 * 1000); // true
System.out.printf("%d,%02d zł%n", grosze / 100, grosze % 100); // 4000,00 zł
// 0.1 + 0.2 w double to 0.30000000000000004, a grosze są zawsze dokładne`) },
    4: { prompt: 'Zrób klasę Service z metodą start(), która uruchamia się dokładnie raz, choć woła ją 5 wątków naraz. Dodaj close() działające też tylko raz.', hint: 'compareAndSet(false, true) zwraca true tylko jednemu wątkowi.', solution: imp(AB, AI, F) + `static class Service {
    private final AtomicBoolean started = new AtomicBoolean(), closed = new AtomicBoolean();
    final AtomicInteger starts = new AtomicInteger(), closes = new AtomicInteger();

    boolean start() {
        if (!started.compareAndSet(false, true)) return false; // już ktoś uruchomił
        starts.incrementAndGet();
        return true;
    }

    void close() {
        if (started.get() && closed.compareAndSet(false, true)) closes.incrementAndGet();
    }
}

` + RUN + main(`Service service = new Service();
AtomicInteger winners = new AtomicInteger();
runThreads(5, number -> {
    if (service.start()) winners.incrementAndGet();
});
runThreads(5, number -> service.close());
System.out.println("zwycięzców " + winners.get()); // 1
System.out.println("startów " + service.starts.get() + ", zamknięć " + service.closes.get()); // 1, 1`) },
    5: { prompt: 'Sprawdź, jak AtomicReference porównuje napisy: compareAndSet("A", "B") udane i nieudane, a potem z new String("B"). Napisz wersję porównującą przez equals().', hint: 'Odczytaj bieżący obiekt, porównaj przez equals() i podaj ten sam obiekt do compareAndSet().', solution: imp(AR) + `static boolean replaceIfEqual(AtomicReference<String> ref, String expected, String newValue) {
    while (true) {
        String current = ref.get();
        if (!expected.equals(current)) return false;
        if (ref.compareAndSet(current, newValue)) return true; // ten sam obiekt, więc == zadziała
    }
}

` + main(`AtomicReference<String> ref = new AtomicReference<>("A");
System.out.println(ref.compareAndSet("A", "B") + " " + ref.get()); // true B
System.out.println(ref.compareAndSet("A", "C") + " " + ref.get()); // false B
String same = new String("B"); // równa treść, inny obiekt
System.out.println(ref.compareAndSet(same, "C") + " " + ref.get()); // false B
System.out.println(replaceIfEqual(ref, same, "C") + " " + ref.get()); // true C`, '') },
    6: { prompt: 'Zrób z compareAndSet() drzwi z trzema stanami: OPEN, CLOSED, LOCKED. Zamknąć można otwarte, zakluczyć zamknięte. Metody zwracają, czy się udało.', hint: 'Każde przejście to jedno compareAndSet(z, do) na AtomicReference<State>.', solution: imp(AR) + `enum State { OPEN, CLOSED, LOCKED }

static class Door {
    private final AtomicReference<State> state = new AtomicReference<>(State.OPEN);

    boolean close() {
        return state.compareAndSet(State.OPEN, State.CLOSED);
    }

    boolean lock() {
        return state.compareAndSet(State.CLOSED, State.LOCKED);
    }

    State state() {
        return state.get();
    }
}

` + main(`Door door = new Door();
System.out.println("zaklucz: " + door.lock());  // false, bo otwarte
System.out.println("zamknij: " + door.close()); // true
System.out.println("zamknij: " + door.close()); // false, już zamknięte
System.out.println("zaklucz: " + door.lock());  // true
System.out.println(door.state()); // LOCKED
// Stałe enum istnieją raz, więc porównanie przez == jest tu bezpieczne.`, '') },
    7: { prompt: 'W magazynie jest 50 sztuk, 4 wątki próbują kupić po 20. Porównaj samo decrementAndGet() z metodą buy(), która nie schodzi poniżej zera.', hint: 'getAndUpdate(old -> old > 0 ? old - 1 : 0) oddaje stan sprzed zakupu.', solution: imp(AI, F) + RUN + `static boolean buy(AtomicInteger stock) {
    return stock.getAndUpdate(old -> old > 0 ? old - 1 : 0) > 0;
}

` + main(`AtomicInteger unchecked = new AtomicInteger(50), stock = new AtomicInteger(50), sold = new AtomicInteger();
runThreads(4, number -> {
    for (int i = 0; i < 20; i++) {
        unchecked.decrementAndGet();
        if (buy(stock)) sold.incrementAndGet();
    }
});
System.out.println("bez sprawdzania: " + unchecked.get()); // -30
System.out.println("z buy(): stan " + stock.get() + ", sprzedano " + sold.get()); // 0, 50`) },
    8: { prompt: 'Napisz licznik zdarzeń na minutę: hit() zwiększa, a takeAndReset() oddaje liczbę i zeruje. Pokaż, czemu get() i set(0) gubią zdarzenia, a getAndSet(0) nie.', hint: 'Dwa wątki zwiększają, main odbiera w pętli. Suma odebranych ma się zgadzać.', solution: imp(AI, F) + RUN + `static int lost(boolean safe) throws InterruptedException {
    AtomicInteger counter = new AtomicInteger();
    Thread writers = new Thread(() -> {
        try {
            runThreads(2, number -> {
                for (int i = 0; i < 1_000_000; i++) counter.incrementAndGet();
            });
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    writers.start();
    int taken = 0;
    while (writers.isAlive()) {
        if (safe) {
            taken += counter.getAndSet(0); // odczyt i zerowanie razem
        } else {
            taken += counter.get();
            counter.set(0); // zdarzenia spomiędzy tych linii znikają
        }
    }
    return 2_000_000 - taken - counter.get();
}

` + main(`System.out.println("get i set:  zginęło " + lost(false)); // zwykle dużo
System.out.println("getAndSet: zginęło " + lost(true));   // 0`) },
    9: { prompt: 'Zmierz trzy liczniki przy 1 i 8 wątkach, po 500 000 zwiększeń: synchronized, AtomicInteger i LongAdder. Wypisz czasy i sprawdź wyniki.', hint: 'Metoda time(wątki, Runnable). LongAdder ma increment() i sum().', solution: imp(AI, LA, F) + RUN + `static int guarded;

static synchronized void addGuarded() {
    guarded++;
}

static long time(int threads, Runnable task) throws InterruptedException {
    long start = System.nanoTime();
    runThreads(threads, number -> {
        for (int i = 0; i < 500_000; i++) task.run();
    });
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`for (int threads : new int[]{1, 8}) {
    guarded = 0;
    AtomicInteger atomic = new AtomicInteger();
    LongAdder adder = new LongAdder();
    System.out.println("wątków " + threads + ": synchronized " + time(threads, () -> addGuarded())
            + " ms, AtomicInteger " + time(threads, () -> atomic.incrementAndGet())
            + " ms, LongAdder " + time(threads, () -> adder.increment()) + " ms");
    int expected = threads * 500_000;
    System.out.println("wyniki dobre: " + (guarded == expected && atomic.get() == expected && adder.sum() == expected)); // true
}
// Przy 8 wątkach zwykle najszybszy jest LongAdder.`) },
    10: { prompt: 'Zrób leniwą wartość na AtomicReference: pierwszy wątek wstawia obiekt przez compareAndSet(null, nowy). Policz, ile obiektów powstało przy 8 wątkach i ile różnych trafiło do użytkowników.', hint: 'Obiektów może powstać kilka, ale wszyscy mają dostać ten sam.', solution: imp(AI, AR, F, 'util.Set', 'util.concurrent.ConcurrentHashMap') + RUN + `static final AtomicInteger CREATED = new AtomicInteger();

static class Config {
    Config() {
        CREATED.incrementAndGet();
    }
}

static final AtomicReference<Config> CONFIG = new AtomicReference<>();

static Config config() {
    Config current = CONFIG.get();
    if (current != null) return current;
    Config created = new Config();
    return CONFIG.compareAndSet(null, created) ? created : CONFIG.get(); // przegrany bierze cudzy
}

` + main(`Set<Config> seen = ConcurrentHashMap.newKeySet();
runThreads(8, number -> seen.add(config()));
System.out.println("różnych u użytkowników: " + seen.size()); // 1
System.out.println("utworzono co najmniej jeden: " + (CREATED.get() >= 1)); // true, czasem więcej niż 1
// Gdy tworzenie ma być dokładnie jedno, użyj synchronized lub klasy z polem static final.`) },
    11: { prompt: 'Dwa wątki dodają po 5000, dwa odejmują po 2000. Śledź też największą wartość licznika. Sprawdź wynik i to, że maksimum mieści się w granicach.', hint: 'max.accumulateAndGet(counter.incrementAndGet(), Math::max).', solution: imp(AI, F) + RUN + main(`AtomicInteger counter = new AtomicInteger(), max = new AtomicInteger();
runThreads(4, number -> {
    if (number < 2) {
        for (int i = 0; i < 5000; i++) max.accumulateAndGet(counter.incrementAndGet(), Math::max);
    } else {
        for (int i = 0; i < 2000; i++) counter.decrementAndGet();
    }
});
System.out.println(counter.get()); // 2 · 5000 - 2 · 2000 = 6000
System.out.println("maksimum w granicach: " + (max.get() >= 6000 && max.get() <= 10_000)); // true`) },
    12: { prompt: 'Napisz własne increment(licznik) z pętlą compareAndSet() i ogólne update(licznik, funkcja). Sprawdź 6 wątków po 5000 oraz mnożenie razy 2 modulo 1000.', hint: 'Pętla: odczytaj, policz, spróbuj. Funkcja nie może nic wypisywać ani zmieniać.', solution: imp(AI, F, 'util.function.IntUnaryOperator') + RUN + `static int update(AtomicInteger counter, IntUnaryOperator change) {
    while (true) {
        int old = counter.get();
        int next = change.applyAsInt(old); // może wykonać się kilka razy
        if (counter.compareAndSet(old, next)) return next;
    }
}

static int increment(AtomicInteger counter) {
    return update(counter, old -> old + 1);
}

` + main(`AtomicInteger counter = new AtomicInteger();
runThreads(6, number -> {
    for (int i = 0; i < 5000; i++) increment(counter);
});
System.out.println(counter.get()); // 30000
AtomicInteger value = new AtomicInteger(3);
for (int i = 0; i < 10; i++) update(value, old -> old * 2 % 1000);
System.out.println(value.get()); // 3 · 1024 = 3072, modulo 1000 to 72`) },
    13: { prompt: 'Dziesięć wątków chce przygotować system. Jeden ma to zrobić (50 ms), pozostali mają poczekać na koniec, a nie tylko się dowiedzieć, że ktoś zaczął.', hint: 'AtomicBoolean wybiera jednego. Do czekania użyj CountDownLatch(1).', solution: imp(AB, AI, F, 'util.concurrent.CountDownLatch') + RUN + `static class Startup {
    private final AtomicBoolean started = new AtomicBoolean();
    private final CountDownLatch finished = new CountDownLatch(1);
    volatile boolean ready;

    void ensureReady() throws InterruptedException {
        if (started.compareAndSet(false, true)) {
            try {
                Thread.sleep(50); // przygotowanie
                ready = true;
            } finally {
                finished.countDown(); // także po błędzie, żeby nikt nie utknął
            }
        } else {
            finished.await();
        }
    }
}

` + main(`Startup startup = new Startup();
AtomicInteger tooEarly = new AtomicInteger();
runThreads(10, number -> {
    try {
        startup.ensureReady();
        if (!startup.ready) tooEarly.incrementAndGet();
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
System.out.println("ruszyło za wcześnie: " + tooEarly.get()); // 0`) },
    14: { prompt: 'Napisz stos bez blokad: niezmienny Node(value, next) i AtomicReference na szczyt. Pięć wątków wkłada po 100 liczb. Policz elementy i ich sumę.', hint: 'push(): odczytaj szczyt, utwórz węzeł wskazujący na niego, spróbuj podmienić.', solution: imp(AR, F, 'util.Optional') + STACK + RUN + main(`AtomicStack<Integer> stack = new AtomicStack<>();
runThreads(5, number -> {
    for (int i = 1; i <= 100; i++) stack.push(i);
});
int count = 0, sum = 0;
Optional<Integer> value;
while ((value = stack.pop()).isPresent()) {
    count++;
    sum += value.get();
}
System.out.println(count + " elementów, suma " + sum); // 500, 5 · 5050 = 25250`) },
    15: { prompt: 'Zrób generator numerów zamówień w postaci ZAM-000001. Sześć wątków pobiera po 500. Sprawdź, że numery są różne i bez luk. Co stanie się po restarcie programu?', hint: 'Zbiór napisów ma mieć 3000 elementów i zawierać ZAM-003000.', solution: imp(AL, F, 'util.Set', 'util.concurrent.ConcurrentHashMap') + `static class OrderNumbers {
    private final AtomicLong last;

    OrderNumbers(long lastUsed) { // np. największy numer z bazy
        last = new AtomicLong(lastUsed);
    }

    String next() {
        return String.format("ZAM-%06d", last.incrementAndGet());
    }
}

` + RUN + main(`OrderNumbers numbers = new OrderNumbers(0);
Set<String> all = ConcurrentHashMap.newKeySet();
runThreads(6, thread -> {
    for (int i = 0; i < 500; i++) all.add(numbers.next());
});
System.out.println(all.size()); // 3000
System.out.println(all.contains("ZAM-000001") && all.contains("ZAM-003000")); // true
System.out.println(new OrderNumbers(3000).next()); // ZAM-003001
// Bez podania ostatniego numeru po restarcie zaczęlibyśmy znów od 1.`) },
    16: { prompt: 'Statystyki żądań: dwa liczniki LongAdder (udane, błędne) i procent błędów. Dziesięć wątków robi po 100 operacji. Czemu odczyt w trakcie jest tylko przybliżony?', hint: 'Dwa liczniki czyta się osobno. Unikaj dzielenia przez zero.', solution: 'import java.util.Locale;\n' + imp(LA, F, 'util.concurrent.ThreadLocalRandom') + `static class Stats {
    private final LongAdder ok = new LongAdder(), failed = new LongAdder();

    void record(boolean success) {
        (success ? ok : failed).increment();
    }

    long total() {
        return ok.sum() + failed.sum(); // dwa odczyty, w trakcie pracy przybliżone
    }

    double failedPercent() {
        long total = total();
        return total == 0 ? 0 : 100.0 * failed.sum() / total;
    }
}

` + RUN + main(`Stats stats = new Stats();
System.out.println(stats.failedPercent()); // 0.0
runThreads(10, number -> {
    for (int i = 0; i < 100; i++) stats.record(ThreadLocalRandom.current().nextInt(100) >= 20);
});
System.out.println("razem " + stats.total()); // 1000
System.out.printf(Locale.US, "błędów %.1f%%%n", stats.failedPercent()); // około 20`) },
    17: { prompt: 'Użyj AtomicIntegerArray do liczenia rzutów kostką: 10 wątków po 6000 rzutów. Wypisz liczbę każdego wyniku i sprawdź sumę.', hint: 'incrementAndGet(indeks). Dla każdego wątku użyj ThreadLocalRandom.current().', solution: imp(F, 'util.concurrent.ThreadLocalRandom', 'util.concurrent.atomic.AtomicIntegerArray') + RUN + main(`AtomicIntegerArray counts = new AtomicIntegerArray(6);
runThreads(10, number -> {
    for (int i = 0; i < 6000; i++) counts.incrementAndGet(ThreadLocalRandom.current().nextInt(6));
});
int sum = 0;
for (int i = 0; i < counts.length(); i++) {
    System.out.println((i + 1) + ": " + counts.get(i)); // każdy około 10000
    sum += counts.get(i);
}
System.out.println("razem " + sum); // 60000`) },
    18: { prompt: 'Zadanie przechodzi NEW → RUNNING → DONE albo NEW → CANCELLED. Osiem wątków próbuje je uruchomić, a jeden anulować. Sprawdź, że udało się dokładnie jedno: uruchomienie albo anulowanie.', hint: 'Obie metody zaczynają od compareAndSet(NEW, …), więc wygra tylko jedna.', solution: imp(AI, AR, F) + RUN + `enum State { NEW, RUNNING, DONE, CANCELLED }

static class Job {
    private final AtomicReference<State> state = new AtomicReference<>(State.NEW);

    boolean run() {
        if (!state.compareAndSet(State.NEW, State.RUNNING)) return false;
        state.set(State.DONE); // tylko my mamy stan RUNNING, więc wystarczy set()
        return true;
    }

    boolean cancel() {
        return state.compareAndSet(State.NEW, State.CANCELLED);
    }
}

` + main(`int runs = 0, cancels = 0;
for (int round = 0; round < 200; round++) {
    Job job = new Job();
    AtomicInteger run = new AtomicInteger(), cancelled = new AtomicInteger();
    runThreads(9, number -> {
        if (number == 0) {
            if (job.cancel()) cancelled.incrementAndGet();
        } else if (job.run()) {
            run.incrementAndGet();
        }
    });
    if (run.get() + cancelled.get() != 1) System.out.println("błąd!"); // nigdy
    runs += run.get();
    cancels += cancelled.get();
}
System.out.println("razem " + (runs + cancels)); // 200
System.out.println("uruchomień " + runs + ", anulowań " + cancels); // proporcja zależy od szczęścia`) },
    19: { prompt: 'Zmierz, ile prób potrzebuje pętla compareAndSet() przy 1, 2 i 8 wątkach, po 100 000 zwiększeń. Podaj średnią liczbę prób na jedną zmianę.', hint: 'Próby licz lokalnie w wątku i na końcu dodaj do LongAdder, żeby nie zaburzać pomiaru.', solution: 'import java.util.Locale;\n' + imp(AI, LA, F) + RUN + main(`for (int threads : new int[]{1, 2, 8}) {
    AtomicInteger counter = new AtomicInteger();
    LongAdder tries = new LongAdder();
    runThreads(threads, number -> {
        long own = 0;
        for (int i = 0; i < 100_000; i++) {
            int old;
            do {
                old = counter.get();
                own++;
            } while (!counter.compareAndSet(old, old + 1));
        }
        tries.add(own);
    });
    System.out.printf(Locale.US, "wątków %d: wynik %d, prób na zmianę %.2f%n",
            threads, counter.get(), (double) tries.sum() / counter.get());
}
// Jeden wątek: 1.00. Im większy tłok, tym więcej powtórek.`) },
    20: { prompt: 'Sprawdź, że funkcja w updateAndGet() może wykonać się więcej razy niż zmian. Cztery wątki po 100 000 razy dodają 1, a w środku funkcji (celowo źle) zwiększaj drugi licznik.', hint: 'Porównaj liczbę wywołań funkcji z wynikiem.', solution: imp(AI, LA, F) + RUN + main(`AtomicInteger value = new AtomicInteger();
LongAdder calls = new LongAdder();
runThreads(4, number -> {
    for (int i = 0; i < 100_000; i++) {
        value.updateAndGet(old -> {
            calls.increment(); // źle: efekt uboczny w funkcji
            return old + 1;
        });
    }
});
System.out.println("wynik " + value.get()); // 400000
System.out.println("wywołań funkcji więcej: " + (calls.sum() > value.get())); // zwykle true
// Dlatego w tej funkcji nie wysyłaj maili i nie zapisuj do bazy.`) },
    21: { prompt: 'Sprawdź stos bez blokad przy równoczesnym wkładaniu i zdejmowaniu: 4 wątki wkładają różne liczby, 4 zdejmują. Każda liczba ma wyjść dokładnie raz.', hint: 'Zdejmujący kończą, gdy razem zdjęli wszystkie. Set.add() pokaże powtórki.', solution: imp(AI, AR, F, 'util.Optional', 'util.Set', 'util.concurrent.ConcurrentHashMap') + STACK + RUN + main(`int perThread = 5000, all = 4 * perThread;
AtomicStack<Integer> stack = new AtomicStack<>();
Set<Integer> seen = ConcurrentHashMap.newKeySet();
AtomicInteger taken = new AtomicInteger(), repeated = new AtomicInteger();
runThreads(8, number -> {
    if (number < 4) {
        for (int i = 0; i < perThread; i++) stack.push(number * perThread + i);
    } else {
        while (taken.get() < all) {
            Optional<Integer> value = stack.pop();
            if (value.isEmpty()) {
                Thread.onSpinWait(); // chwilowo pusty
                continue;
            }
            taken.incrementAndGet();
            if (!seen.add(value.get())) repeated.incrementAndGet();
        }
    }
});
System.out.println("różnych " + seen.size() + ", powtórzonych " + repeated.get()); // 20000, 0`) },
    22: { prompt: 'Konto na AtomicInteger: 1000 zł, 5 wątków wpłaca 10 razy po 100, 5 wypłaca 100 razy po 50, jeśli są środki. Sprawdź, że saldo zgadza się z liczbą udanych wypłat i nigdy nie jest ujemne.', hint: 'withdraw() oddaje boolean: getAndUpdate() i porównanie starego stanu z kwotą.', solution: imp(AI, F) + RUN + `static class Account {
    private final AtomicInteger balance;

    Account(int start) {
        balance = new AtomicInteger(start);
    }

    void deposit(int amount) {
        balance.addAndGet(amount);
    }

    boolean withdraw(int amount) {
        return balance.getAndUpdate(old -> old >= amount ? old - amount : old) >= amount;
    }

    int balance() {
        return balance.get();
    }
}

` + main(`Account account = new Account(1000);
AtomicInteger withdrawals = new AtomicInteger(), negative = new AtomicInteger();
runThreads(10, number -> {
    if (number < 5) {
        for (int i = 0; i < 10; i++) account.deposit(100);
    } else {
        for (int i = 0; i < 100; i++) {
            if (account.withdraw(50)) withdrawals.incrementAndGet();
            if (account.balance() < 0) negative.incrementAndGet();
        }
    }
});
int expected = 1000 + 5 * 10 * 100 - withdrawals.get() * 50;
System.out.println("zgodne " + (account.balance() == expected) + ", ujemnych " + negative.get()); // true, 0`) },
    23: { prompt: 'Średnia z dwóch pól atomowych bywa zła. Pokaż to: sum i count jako osobne AtomicInteger, każda wartość to 5. Potem zrób rekord Stats(sum, count) w AtomicReference.', hint: 'Czytający sprawdza sum == count * 5 w trakcie pracy dwóch wątków.', solution: imp(AI, AR) + `record Stats(int sum, int count) {
    Stats add(int value) {
        return new Stats(sum + value, count + 1);
    }

    boolean isGood() {
        return sum == count * 5;
    }
}

` + main(`AtomicInteger sum = new AtomicInteger(), count = new AtomicInteger();
AtomicReference<Stats> stats = new AtomicReference<>(new Stats(0, 0));
Runnable work = () -> {
    for (int i = 0; i < 300_000; i++) {
        sum.addAndGet(5);
        count.incrementAndGet();
        stats.updateAndGet(old -> old.add(5));
    }
};
Thread a = new Thread(work), b = new Thread(work);
a.start();
b.start();
int badPair = 0, badRecord = 0;
while (a.isAlive() || b.isAlive()) {
    if (sum.get() != count.get() * 5) badPair++;
    if (!stats.get().isGood()) badRecord++;
}
a.join();
b.join();
System.out.println("dwa pola, były złe odczyty: " + (badPair > 0)); // true
System.out.println("rekord, złych odczytów: " + badRecord); // 0
System.out.println(stats.get()); // Stats[sum=3000000, count=600000]`) },
    24: { prompt: 'Ustawienia to niezmienna mapa w AtomicReference. Pięć wątków dodaje po 20 kluczy, tworząc kopię mapy. Sprawdź, że żaden klucz nie zginął, a stara kopia u czytającego się nie zmienia.', hint: 'updateAndGet(): new HashMap<>(old), put, Map.copyOf().', solution: imp(AR, F, 'util.HashMap', 'util.Map') + RUN + `static class Settings {
    private final AtomicReference<Map<String, String>> values = new AtomicReference<>(Map.of());

    Map<String, String> all() {
        return values.get();
    }

    void put(String key, String value) {
        values.updateAndGet(old -> {
            Map<String, String> copy = new HashMap<>(old);
            copy.put(key, value);
            return Map.copyOf(copy);
        });
    }
}

` + main(`Settings settings = new Settings();
settings.put("język", "pl");
Map<String, String> before = settings.all();
runThreads(5, number -> {
    for (int i = 0; i < 20; i++) settings.put(number + "." + i, "tak");
});
System.out.println(settings.all().size()); // 101
System.out.println(before); // {język=pl}, czytający nadal ma swój stary obraz`) },
    25: { prompt: 'Policz wystąpienia słów z 4 wątków: ConcurrentHashMap i LongAdder na słowo. Porównaj wynik z wersją jednowątkową.', hint: 'counts.computeIfAbsent(word, key -> new LongAdder()).increment().', solution: imp(LA, F, 'util.Map', 'util.TreeMap', 'util.concurrent.ConcurrentHashMap') + RUN + main(`String[] words = "kot pies kot ryba pies kot".split(" ");
Map<String, LongAdder> counts = new ConcurrentHashMap<>();
runThreads(4, number -> {
    for (int i = 0; i < 10_000; i++) {
        counts.computeIfAbsent(words[i % words.length], key -> new LongAdder()).increment();
    }
});
System.out.println(new TreeMap<>(counts)); // {kot=20000, pies=13332, ryba=6668}
Map<String, Integer> expected = new TreeMap<>();
for (int i = 0; i < 10_000; i++) expected.merge(words[i % words.length], 4, Integer::sum);
System.out.println(expected); // to samo`) },
    26: { prompt: 'Pokaż problem ABA: wartość zmienia się z „A” na „B” i z powrotem, a compareAndSet() tego nie widzi. Napraw przez AtomicStampedReference.', hint: 'Do odczytu wartości i wersji naraz służy get(int[] holder). Każda zmiana zwiększa wersję.', solution: imp(AR, 'util.concurrent.atomic.AtomicStampedReference') + main(`AtomicReference<String> plain = new AtomicReference<>("A");
String seen = plain.get();
plain.set("B"); // ktoś inny
plain.set("A"); // i z powrotem
System.out.println(plain.compareAndSet(seen, "C")); // true, zmiany nie zauważono

AtomicStampedReference<String> stamped = new AtomicStampedReference<>("A", 0);
int[] version = new int[1];
String value = stamped.get(version); // wartość i wersja razem
stamped.compareAndSet("A", "B", 0, 1);
stamped.compareAndSet("B", "A", 1, 2);
System.out.println(stamped.compareAndSet(value, "C", version[0], version[0] + 1)); // false, wersja to już 2
System.out.println(stamped.getReference() + " " + stamped.getStamp()); // A 2
// Przy zwykłych licznikach ABA nie szkodzi: 5 to zawsze 5.`, '') },
    27: { prompt: 'Panel serwera: obsłużone, błędy, aktywne teraz i najwięcej aktywnych naraz. 10 wątków po 20 żądań, co dziesiąte rzuca wyjątek. Liczba aktywnych na końcu ma być 0.', hint: 'Zmniejszaj „aktywne” w finally. Największą liczbę zapamiętaj przez accumulateAndGet().', solution: imp(AI, LA, F) + RUN + `static final LongAdder HANDLED = new LongAdder(), ERRORS = new LongAdder();
static final AtomicInteger ACTIVE = new AtomicInteger(), PEAK = new AtomicInteger();

static void handle(int request) {
    PEAK.accumulateAndGet(ACTIVE.incrementAndGet(), Math::max);
    try {
        Thread.sleep(1);
        if (request % 10 == 0) throw new IllegalStateException("błąd żądania");
        HANDLED.increment();
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } catch (IllegalStateException e) {
        ERRORS.increment();
    } finally {
        ACTIVE.decrementAndGet(); // także po błędzie
    }
}

` + main(`runThreads(10, number -> {
    for (int i = 0; i < 20; i++) handle(number * 20 + i);
});
System.out.println("obsłużone " + HANDLED.sum() + ", błędy " + ERRORS.sum()); // 180, 20
System.out.println("aktywne " + ACTIVE.get()); // 0
System.out.println("najwięcej naraz: " + PEAK.get()); // od 1 do 10`) },
    28: { prompt: 'Ogranicznik: najwyżej 5 żądań na okno. tryAcquire() odmawia po limicie, a newWindow() zeruje. Dziesięć wątków próbuje w dwóch oknach. Czemu samo incrementAndGet() <= 5 też działa, ale licznik wtedy rośnie dalej?', hint: 'getAndUpdate(used -> used < limit ? used + 1 : used) < limit.', solution: imp(AI, F) + RUN + `static class Limiter {
    private final int limit;
    private final AtomicInteger used = new AtomicInteger();

    Limiter(int limit) {
        this.limit = limit;
    }

    boolean tryAcquire() {
        return used.getAndUpdate(old -> old < limit ? old + 1 : old) < limit;
    }

    void newWindow() {
        used.set(0);
    }

    int used() {
        return used.get();
    }
}

` + main(`Limiter limiter = new Limiter(5);
for (int window = 1; window <= 2; window++) {
    AtomicInteger accepted = new AtomicInteger();
    runThreads(10, number -> {
        if (limiter.tryAcquire()) accepted.incrementAndGet();
    });
    System.out.println("okno " + window + ": przyjęto " + accepted.get() + ", licznik " + limiter.used()); // 5, 5
    limiter.newWindow();
}
// incrementAndGet() <= 5 przyjęłoby też pięć, ale licznik pokazałby 10,
// czyli liczbę prób, a nie przyjętych żądań.`) },
    29: { prompt: 'Zbuduj bufor kołowy dla jednego producenta i jednego konsumenta: tablica i dwa AtomicLong (ile zapisano, ile odczytano). Przekaż liczby 1–100 000 w dobrej kolejności.', hint: 'Najpierw zapisz element do tablicy, potem zwiększ licznik. Pełny: zapisane - odczytane == długość.', solution: imp(AL) + `static class Ring {
    private final int[] items;
    private final AtomicLong written = new AtomicLong(), read = new AtomicLong();

    Ring(int capacity) {
        items = new int[capacity];
    }

    boolean offer(int value) { // woła tylko producent
        long position = written.get();
        if (position - read.get() == items.length) return false; // pełny
        items[(int) (position % items.length)] = value;
        written.set(position + 1); // na końcu: element jest już widoczny
        return true;
    }

    int poll() { // woła tylko konsument, -1 oznacza pusty
        long position = read.get();
        if (position == written.get()) return -1;
        int value = items[(int) (position % items.length)];
        read.set(position + 1); // na końcu: miejsce jest wolne
        return value;
    }
}

` + main(`Ring ring = new Ring(64);
Thread producer = new Thread(() -> {
    for (int i = 1; i <= 100_000; i++) while (!ring.offer(i)) Thread.onSpinWait();
});
producer.start();
int bad = 0;
for (int i = 1; i <= 100_000; i++) {
    int value;
    while ((value = ring.poll()) == -1) Thread.onSpinWait();
    if (value != i) bad++;
}
producer.join();
System.out.println("złych: " + bad); // 0
// Dla wielu producentów użyj ArrayBlockingQueue albo ConcurrentLinkedQueue.`) },
    30: { prompt: 'Licytacja: 10 wątków składa po 1000 ofert. Najwyższa oferta to rekord Bid(kto, kwota) w AtomicReference. Oferta przechodzi tylko, gdy jest wyższa. Zamknięcie następuje raz i po nim ofert nie ma. Sprawdź zwycięzcę.', hint: 'Zamknięcie trzymaj w tym samym rekordzie co ofertę. Osobna flaga zostawiałaby przerwę między sprawdzeniem a zapisem.', solution: imp(AI, AR, F, 'util.concurrent.ThreadLocalRandom') + RUN + `record Bid(int bidder, int amount, boolean closed) { }

static class Auction {
    private final AtomicReference<Bid> best = new AtomicReference<>(new Bid(-1, 0, false));

    boolean bid(int bidder, int amount) {
        while (true) {
            Bid old = best.get();
            if (old.closed() || amount <= old.amount()) return false;
            if (best.compareAndSet(old, new Bid(bidder, amount, false))) return true;
        }
    }

    Bid close() {
        return best.updateAndGet(old -> new Bid(old.bidder(), old.amount(), true));
    }
}

` + main(`Auction auction = new Auction();
AtomicInteger highest = new AtomicInteger(), accepted = new AtomicInteger();
runThreads(10, number -> {
    for (int i = 0; i < 1000; i++) {
        int amount = ThreadLocalRandom.current().nextInt(1, 1_000_000);
        highest.accumulateAndGet(amount, Math::max);
        if (auction.bid(number, amount)) accepted.incrementAndGet();
    }
});
Bid winner = auction.close();
System.out.println("wygrała najwyższa: " + (winner.amount() == highest.get())); // true
System.out.println("po zamknięciu: " + auction.bid(1, 2_000_000)); // false
System.out.println("przyjętych ofert dużo mniej niż 10000: " + (accepted.get() < 1000)); // true`) },
  },
  quiz: {
    1: Q('D', 'W którym pakiecie są klasy atomowe?', ['java.util', 'java.lang.atomic', 'java.util.concurrent.locks', 'java.util.concurrent.atomic'], 'Bez importu z tego pakietu AtomicInteger nie będzie znany kompilatorowi.'),
    2: Q('D', 'Czy incrementAndGet() trzeba wołać w synchronized?', ['Tak, zawsze', 'Tak, przy ponad dwóch wątkach', 'Nie, ale tylko dla typu long', 'Nie, sama jest niepodzielna'], 'Dodatkowa blokada nic nie poprawi, a zmusi wątki do czekania.'),
    3: Q('D', 'Co znaczy skrót CAS?', ['Policz i zapisz', 'Zablokuj i zwolnij', 'Skopiuj obiekt i zwróć', 'Porównaj i zamień'], 'Z angielskiego compare-and-swap. Zapis udaje się tylko, gdy wartość jest nadal taka, jakiej się spodziewasz.'),
    4: Q('C', 'compareAndSet() się nie udało. Czy wątek zasypia?', ['Tak, aż ktoś go obudzi', 'Tak, na 1 ms', 'Nie, dostaje false i może spróbować znowu', 'Nie, metoda sama kończy wątek'], 'Nie ma blokady, więc nie ma na co czekać. Próbę powtarza zwykła pętla.'),
    5: Q('B', 'x ma wartość 5. Co zwróci x.getAndIncrement()?', ['6', '5', '4', 'true'], 'Najpierw get, czyli stara wartość, a potem zwiększenie. W środku jest już 6.'),
    6: Q('B', 'Co robi compareAndSet(10, 9)?', ['Zawsze wstawia 9', 'Wstawia 9, jeśli teraz jest 10', 'Porównuje 10 z 9', 'Odejmuje 9 od 10'], 'Zwraca true, gdy zamiana się udała, a false, gdy było coś innego.'),
    7: Q('B', 'Chcesz bezpiecznie podmieniać cały obiekt ustawień. Jaka klasa?', ['AtomicInteger', 'AtomicReference<T>', 'AtomicObject', 'LongAdder'], 'Trzyma odnośnik do obiektu. Klasa AtomicObject nie istnieje.'),
    8: Q('D', 'Do czego służy started.compareAndSet(false, true)?', ['Do liczenia uruchomień', 'Do zatrzymania wątku', 'Do odczytu flagi bez zmiany', 'Do wykonania czegoś dokładnie raz'], 'Tylko jeden wątek dostanie true i to on uruchamia. Pozostali widzą, że już zrobiono.'),
    9: Q('C', 'Na czym polega problem ABA?', ['Dwa wątki czekają na siebie', 'Licznik przekracza zakres', 'Wartość zmieniła się i wróciła, a CAS tego nie widzi', 'Zmiany wykonały się w odwrotnej kolejności'], 'Było A, potem B i znów A. Porównanie mówi „bez zmian”, choć coś się działo.'),
    10: Q('A', 'Co pomaga na problem ABA?', ['AtomicStampedReference', 'AtomicBoolean', 'Podwójne compareAndSet()', 'volatile przy polu'], 'Obok wartości trzyma numer wersji, który rośnie przy każdej zmianie.'),
    11: Q('B', 'Kiedy AtomicInteger zwykle wygrywa z synchronized?', ['Przy zmianie pięciu pól naraz', 'Przy prostym, wspólnym liczniku', 'Gdy w środku jest długa praca', 'Przy czekaniu na zdarzenie'], 'Zmiana jednej liczby to pojedyncza szybka operacja bez usypiania wątków.'),
    12: Q('D', 'Co wypisze:', ['5 6', '6 6', '6 7', '5 7'], 'getAndIncrement() oddało 5 i zostawiło 6, incrementAndGet() oddało 7.', M('', 'AtomicInteger x = new AtomicInteger(5);\nint a = x.getAndIncrement();\nint b = x.incrementAndGet();\nSystem.out.println(a + " " + b);')),
    13: Q('C', 'if (x.get() > 0) x.decrementAndGet(); Dwa wątki, x równe 1. Co grozi?', ['Nic, obie metody są atomowe', 'Wyjątek przy zerze', 'x spadnie do -1', 'x zostanie równe 1'], 'Oba wątki zobaczą 1 i oba odejmą. Dwa atomowe kroki to nadal dwa kroki.'),
    14: Q('C', 'Jak kupić sztukę tak, by stan nie spadł poniżej zera?', ['decrementAndGet() i sprawdzenie później', 'get(), if, set()', 'getAndUpdate(old -> old > 0 ? old - 1 : 0) > 0', 'Dwa razy decrementAndGet()'], 'Warunek i zmiana są w jednej operacji. Stara wartość mówi, czy coś kupiono.'),
    15: Q('A', 'Czemu funkcja w updateAndGet() nie powinna wysyłać maila?', ['Może wykonać się kilka razy', 'Lambda nie może wołać metod', 'Mail wymaga synchronized', 'Metoda zignoruje wynik funkcji'], 'Gdy ktoś był szybszy, funkcja liczy od nowa. Mail poszedłby drugi raz.'),
    16: Q('D', 'AtomicReference<String> ma obiekt z treścią "A". compareAndSet(new String("A"), "B") zwróci:', ['true, treść jest równa', 'wyjątek', 'true, ale nic nie zmieni', 'false, to inny obiekt'], 'Porównanie idzie przez ==. Najpierw odczytaj bieżący obiekt i to jego podaj.'),
    17: Q('C', 'AtomicReference<Integer> ref ma 1000. Czemu ref.compareAndSet(1000, 1001) może zawieść?', ['1000 to za duża liczba dla int', 'Integer nie może być w AtomicReference', 'Druga 1000 może być innym obiektem', 'Trzeba podać 1000L'], 'Java na pewno współdzieli tylko obiekty od -128 do 127. Do liczb użyj AtomicInteger.'),
    18: Q('B', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'Po pierwszej zamianie jest 20, więc drugie porównanie z 10 się nie zgadza.', M('', 'AtomicInteger x = new AtomicInteger(10);\nboolean first = x.compareAndSet(10, 20);\nboolean second = x.compareAndSet(10, 30);\nSystem.out.println(first + " " + second);')),
    19: Q('C', 'Co oznacza „lock-free” dla całego programu?', ['Żaden wątek nigdy nie powtarza próby', 'Wątki nie mają wspólnych danych', 'Zawsze któryś wątek robi postęp', 'Program nie używa procesora podczas czekania'], 'Nieudana próba jednego oznacza udaną zmianę u innego.'),
    20: Q('C', 'Wątek z blokadą synchronized został wstrzymany przez system. A wątek w pętli CAS?', ['Też zatrzymuje wszystkich', 'Zostanie usunięty', 'Nikogo nie zatrzymuje', 'Oddaje swoją blokadę innym'], 'Nie trzyma żadnej blokady, więc pozostałe wątki działają dalej.'),
    21: Q('D', 'Jaka jest kolejność w pętli z compareAndSet()?', ['Zapisz, policz, odczytaj', 'Policz, zapisz, sprawdź', 'Zablokuj, zmień, odblokuj', 'Odczytaj, policz, spróbuj zapisać'], 'Przy niepowodzeniu wracasz do odczytu, bo stara wartość jest już nieaktualna.'),
    22: Q('A', 'Pętla CAS odczytuje wartość raz, przed pętlą. Co się stanie po nieudanej próbie?', ['Pętla bez końca', 'Podwójna zmiana', 'Wyjątek', 'Poprawny wynik, ale wolniej'], 'Będzie ciągle porównywać z tą samą, starą wartością. Odczyt musi być w pętli.'),
    23: Q('D', 'Co wypisze:', ['3', '7', '21', '9'], 'accumulateAndGet łączy starą wartość z podaną. Większa z 7 i 9 to 9.', M('', 'AtomicInteger max = new AtomicInteger(7);\nmax.accumulateAndGet(3, Math::max);\nmax.accumulateAndGet(9, Math::max);\nSystem.out.println(max.get());')),
    24: Q('B', 'Co minutę zapisujesz liczbę zdarzeń i zerujesz licznik. Co wybrać?', ['get(), potem set(0)', 'getAndSet(0)', 'compareAndSet(0, 0)', 'Nowy AtomicInteger co minutę'], 'Odczyt i zerowanie w jednym kroku nie zgubią zdarzeń, które przyszły pomiędzy.'),
    25: Q('C', 'Dwa pola AtomicInteger: sum i count. Czytasz średnią w trakcie pracy. Co może się zdarzyć?', ['Zawsze dobra średnia', 'Wyjątek przy odczycie', 'Nowa suma i stara liczba', 'Oba pola wyzerują się'], 'Każde pole jest poprawne osobno, ale nie zmieniają się w tej samej chwili.'),
    26: Q('A', 'Jak trzymać sum i count, żeby zawsze do siebie pasowały, bez blokady?', ['Jeden niezmienny rekord w AtomicReference', 'Dwa pola AtomicLong', 'Dwa pola volatile', 'Tablica int[2] w AtomicReference zmieniana w miejscu'], 'Podmieniasz cały komplet naraz. Zmiana elementów tablicy nie byłaby chroniona.'),
    27: Q('A', 'Czym LongAdder różni się od AtomicLong?', ['Rozkłada dodawanie na kilka komórek', 'Dodaje tylko liczby parzyste', 'Zawsze zwraca dokładny numer kolejny', 'Używa blokady synchronized'], 'Wątki rzadziej sobie przeszkadzają. Sumę składa dopiero sum().'),
    28: Q('D', 'Do czego LongAdder się nie nadaje?', ['Do licznika odwiedzin', 'Do liczenia błędów', 'Do sumy bajtów', 'Do nadawania unikalnych numerów'], 'increment() nic nie zwraca, a sum() w trakcie pracy jest przybliżone.'),
    29: Q('A', 'Co wypisze:', ['30000', 'mniej niż 30000', '10000', 'różnie'], 'Każde dodanie jest niepodzielne, a main czeka na wszystkie wątki.', M('', 'AtomicInteger x = new AtomicInteger();\nThread[] threads = new Thread[3];\nfor (int i = 0; i < 3; i++) {\n    threads[i] = new Thread(() -> {\n        for (int j = 0; j < 10_000; j++) x.incrementAndGet();\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(x.get());')),
    30: Q('C', 'x.set(x.get() + 1) na AtomicInteger, wiele wątków. Czy to poprawne?', ['Tak, obie metody są atomowe', 'Tak, to samo co incrementAndGet()', 'Nie, między nimi ktoś może zmienić x', 'Nie, set() nie działa w wątkach'], 'To count++ zapisane inaczej: odczyt i zapis są osobno.'),
    31: Q('A', 'Pole licznika w klasie: jak je zadeklarować?', ['private final AtomicInteger count = new AtomicInteger();', 'private volatile AtomicInteger count;', 'public AtomicInteger count = null;', 'private AtomicInteger count = 0;'], 'Obiekt jest jeden na zawsze, zmienia się tylko liczba w środku.'),
    32: Q('D', 'AtomicInteger x = 5; Co się stanie?', ['x ma wartość 5', 'x ma wartość 0', 'Wyjątek przy starcie', 'Kod się nie skompiluje'], 'To obiekt, a nie liczba. Napisz new AtomicInteger(5).'),
    33: Q('D', 'Jaką wartość ma new AtomicInteger()?', ['null', '1', '-1', '0'], 'Tak jak pole int bez podanej wartości.'),
    34: Q('A', 'Jaką wartość ma new AtomicReference<String>()?', ['null', 'pusty napis', '"null"', 'żadną, get() rzuci wyjątek'], 'Dlatego działa wzorzec compareAndSet(null, nowy): wstaw, jeśli jeszcze nic nie ma.'),
    35: Q('B', 'Leniwe tworzenie przez compareAndSet(null, new Config()) z 8 wątków. Co jest prawdą?', ['Powstanie dokładnie jeden Config', 'Może powstać kilka, używany będzie jeden', 'Każdy wątek dostanie inny', 'Wątki będą czekać na pierwszy'], 'Przegrani wyrzucają swój obiekt. Gdy konstruktor otwiera plik lub sieć, wybierz synchronized.'),
    36: Q('A', 'Wątek przegrał compareAndSet(null, created). Co ma zwrócić?', ['ref.get()', 'created', 'null', 'new Config()'], 'W środku jest już obiekt zwycięzcy i wszyscy powinni używać tego samego.'),
    37: Q('C', 'Co wypisze:', ['[1, 2, 3]', '[3, 1, 2]', '[3, 2, 1]', '[2, 1, 3]'], 'Każdy nowy węzeł trafia na szczyt, więc ostatni wychodzi pierwszy.', M('record Node(int value, Node next) { }\n\nstatic final AtomicReference<Node> HEAD = new AtomicReference<>();\n\nstatic void push(int value) {\n    Node old;\n    do {\n        old = HEAD.get();\n    } while (!HEAD.compareAndSet(old, new Node(value, old)));\n}', 'push(1);\npush(2);\npush(3);\nList<Integer> values = new ArrayList<>();\nfor (Node node = HEAD.get(); node != null; node = node.next()) values.add(node.value());\nSystem.out.println(values);')),
    38: Q('C', 'W stosie bez blokad push() nie udało się compareAndSet(). Co trzeba zrobić?', ['Dodać ten sam węzeł jeszcze raz', 'Wyczyścić stos', 'Utworzyć węzeł wskazujący na nowy szczyt', 'Zdjąć cudzy element i wstawić swój'], 'Stary węzeł wskazuje nieaktualny szczyt. Wstawienie go zgubiłoby cudzy element.'),
    39: Q('C', 'Zwykły program potrzebuje stosu dla wielu wątków. Co wybrać?', ['Własny stos z CAS', 'Klasę Stack i volatile', 'ConcurrentLinkedDeque', 'ArrayDeque bez ochrony'], 'Gotowe klasy są sprawdzone. Własne struktury bez blokad łatwo zepsuć.'),
    40: Q('B', 'Pięć wątków dodaje klucz do niezmiennej mapy w AtomicReference przez updateAndGet(). Ile kluczy przybędzie?', ['Od jednego do pięciu', 'Pięć', 'Jeden, wygra ostatni', 'Zero, bo mapa jest niezmienna'], 'Kto przegra, kopiuje mapę jeszcze raz, już z cudzym kluczem.'),
    41: Q('C', 'Ta sama mapa ma 100 000 wpisów i zmienia się tysiąc razy na sekundę. Co lepsze?', ['Kopiowanie mapy częściej', 'Dwie takie mapy', 'ConcurrentHashMap', 'HashMap w AtomicReference zmieniana w miejscu'], 'Każda zmiana kopiuje całą mapę. Podmiana pasuje do rzadkich zmian.'),
    42: Q('A', 'Numery zamówień z AtomicLong. Co stanie się po restarcie programu?', ['Zaczną się od początku', 'Będą kontynuowane', 'Program odczyta je z procesora', 'Zaczną się od liczby wątków'], 'Wartość żyje tylko w pamięci. Trwałe numery nadaje baza danych.'),
    43: Q('A', 'Aplikacja działa na 3 serwerach, każdy ma własny AtomicLong. Czy numery będą unikalne?', ['Nie, każdy serwer liczy osobno', 'Tak, AtomicLong jest wspólny', 'Tak, jeśli zaczynają od 1', 'Nie, bo AtomicLong gubi zmiany'], 'Wspólny numer musi nadawać jedno miejsce, np. sekwencja w bazie. Można też użyć losowych UUID.'),
    44: Q('C', 'AtomicInteger ma 2 147 483 647 i wołasz incrementAndGet(). Wynik?', ['Wyjątek', '2 147 483 648', '-2 147 483 648', '0'], 'Tak samo przekręca się zwykły int. Dla dużych liczników weź AtomicLong.'),
    45: Q('B', 'Co wypisze:', ['b', 'a', 'null', 'ab'], 'getAndSet() wstawia nową wartość, ale oddaje poprzednią.', M('', 'AtomicReference<String> ref = new AtomicReference<>("a");\nSystem.out.println(ref.getAndSet("b"));')),
    46: Q('D', 'Wątki rzucają kostką i liczą wyniki 1–6. Jaka struktura?', ['volatile int[6]', 'Jeden AtomicInteger', 'AtomicReference<int[]> zmieniana w miejscu', 'AtomicIntegerArray'], 'Każdy element można zwiększać niepodzielnie: incrementAndGet(indeks).'),
    47: Q('D', 'Najlepszy licznik na słowo w ConcurrentHashMap przy dużym ruchu?', ['Map<String, Integer> i put(get() + 1)', 'Map<String, int[]>', 'HashMap<String, AtomicInteger>', 'Map<String, LongAdder> i computeIfAbsent()'], 'Mapa bezpiecznie tworzy licznik raz, a LongAdder szybko dodaje.'),
    48: Q('C', 'HashMap<String, AtomicInteger> używana z wielu wątków. Co jest nie tak?', ['AtomicInteger nie może być w mapie', 'Liczniki będą za duże', 'Sama HashMap nie jest bezpieczna', 'Nic, liczniki są atomowe'], 'Dodawanie kluczy może uszkodzić mapę lub zgubić wpis. Atomowe są tylko liczby w środku.'),
    49: Q('D', 'Licznik aktywnych żądań: gdzie zmniejszać?', ['Na początku obsługi', 'Po wysłaniu odpowiedzi, przed catch', 'W osobnym wątku co sekundę', 'W finally'], 'Po wyjątku licznik też musi spaść, inaczej z czasem pokaże nieistniejące żądania.'),
    50: Q('B', 'Czemu „najwięcej naraz” liczysz z wyniku incrementAndGet(), a nie z późniejszego get()?', ['get() jest wolniejsze', 'Wartość mogła się już zmienić', 'get() zeruje licznik', 'incrementAndGet() zwraca maksimum'], 'Wynik metody to dokładnie Twoja chwila. Późniejszy odczyt może ją przegapić.'),
    51: Q('D', 'Co wypisze:', ['0', '10', '5', '15'], 'get jest na końcu nazwy, więc zwracana jest wartość po dodaniu: 5 + 10.', M('', 'AtomicInteger x = new AtomicInteger(5);\nSystem.out.println(x.addAndGet(10));')),
    52: Q('A', 'Jak odjąć 3 od AtomicInteger?', ['addAndGet(-3)', 'subtractAndGet(3)', 'x -= 3', 'decrementAndGet(3)'], 'Osobnej metody do odejmowania nie ma.'),
    53: Q('A', 'Przelew: from.addAndGet(-100); to.addAndGet(100). Co widzi ktoś, kto w tej chwili sumuje oba konta?', ['Może zobaczyć o 100 mniej', 'Zawsze dobrą sumę', 'Może dostać wyjątek', 'Może zobaczyć o 200 więcej'], 'Między dwoma krokami pieniądze są „w drodze”. Dwa konta wymagają wspólnej ochrony.'),
    54: Q('A', 'Co wybrać do przelewu między kontami w jednym programie?', ['synchronized na obu kontach w stałej kolejności', 'Dwa AtomicInteger', 'LongAdder dla każdego konta', 'volatile na saldach'], 'Zmieniają się dwie wartości i muszą się zgadzać. W prawdziwym banku robi to transakcja bazy.'),
    55: Q('B', 'Ile razy funkcja w updateAndGet() wykona się przy jednym wątku?', ['Zero', 'Zwykle raz', 'Zawsze dwa razy', 'Tyle, ile jest rdzeni'], 'Powtórki biorą się z rywalizacji, a tu nikt nie przeszkadza.'),
    56: Q('B', 'Funkcja w updateAndGet() trwa 1 s, a wątków jest 20. Co się dzieje?', ['Wątki czekają w kolejce', 'Wiele obliczeń idzie do kosza', 'Metoda przerwie je po limicie', 'Wynik będzie błędny'], 'W tym czasie prawie zawsze ktoś zdąży zmienić wartość. Tu lepsza jest blokada.'),
    57: Q('A', 'Co się dzieje z procesorem, gdy wiele wątków ciągle przegrywa CAS?', ['Pracuje na próżno', 'Odpoczywa', 'Wyłącza część rdzeni', 'Przechodzi na synchronized'], 'Próby zużywają czas. Przy dużym tłoku pomaga LongAdder albo własne sumy wątków.'),
    58: Q('C', 'Co wypisze:', ['1 1', '0 1', '1 0', '0 0'], 'Zakup przy stanie 1 się udał, a drugi nie zmienił stanu 0.', M('static final AtomicInteger STOCK = new AtomicInteger(1);\n\nstatic boolean buy() {\n    return STOCK.getAndUpdate(old -> old > 0 ? old - 1 : 0) > 0;\n}', 'int sold = 0;\nif (buy()) sold++;\nif (buy()) sold++;\nSystem.out.println(sold + " " + STOCK.get());')),
    59: Q('D', 'Stan zadania: NEW, RUNNING, CANCELLED. run() i cancel() wołane naraz. Jak wybrać jednego zwycięzcę?', ['Dwie flagi volatile', 'if (state == NEW) w obu metodach', 'sleep() przed anulowaniem', 'Oba zaczynają od compareAndSet(NEW, …)'], 'Ze stanu NEW można wyjść tylko raz. Tak działa m.in. FutureTask.'),
    60: Q('B', 'Czy AtomicReference<State> z enumem ma kłopot z porównaniem ==?', ['Tak, trzeba equals()', 'Nie, każda stała enum istnieje raz', 'Tak, przy ponad 127 stałych', 'Nie, bo porównuje nazwy'], 'Dlatego stany z enum dobrze pasują do compareAndSet().'),
    61: Q('B', 'Licytacja: przyjmij ofertę tylko, gdy jest wyższa. Jak?', ['if (offer > best.get()) best.set(offer)', 'Pętla z compareAndSet() albo accumulateAndGet()', 'best.getAndSet(offer)', 'best.incrementAndGet()'], 'W pierwszym zapisie niższa oferta mogłaby nadpisać wyższą, wpisaną chwilę wcześniej.'),
    62: Q('A', 'Zamknięcie licytacji to osobna flaga AtomicBoolean. Jaki jest problem?', ['Oferta może wejść między sprawdzeniem a zapisem', 'Flagi nie można ustawić dwa razy', 'AtomicBoolean nie jest widoczny', 'Oferty będą liczone podwójnie'], 'Najwyższą ofertę i zamknięcie trzymaj w jednym rekordzie.'),
    63: Q('C', 'Czym różnią się getAndUpdate() i updateAndGet()?', ['Pierwsza nie zmienia wartości', 'Druga używa blokady', 'Pierwsza oddaje starą, druga nową wartość', 'Druga działa tylko na obiektach'], 'Stara bywa wygodniejsza, gdy trzeba sprawdzić, czy zmiana była dozwolona.'),
    64: Q('D', 'x.updateAndGet(old -> old++) na wartości 5. Co zostanie w x?', ['6', '4', 'kod się nie skompiluje', '5'], 'old++ oddaje starą wartość. Napisz old + 1.'),
    65: Q('C', 'Co wypisze:', ['6', '10', '12', '5'], 'Funkcja dostaje bieżącą wartość 6 i zwraca jej dwukrotność.', M('', 'AtomicInteger x = new AtomicInteger(5);\nx.incrementAndGet();\nSystem.out.println(x.updateAndGet(old -> old * 2));')),
    66: Q('D', 'Czy klasy atomowe mogą doprowadzić do zakleszczenia?', ['Tak, przy dwóch licznikach', 'Tak, gdy CAS się nie uda', 'Nie, bo używają jednej blokady', 'Nie, nie trzymają żadnych blokad'], 'Zakleszczenie wymaga, by wątki trzymały coś i czekały na siebie nawzajem.'),
    67: Q('B', 'Czy zwykłe pole zapisane przed x.set(1) jest widoczne dla wątku, który odczytał x równe 1?', ['Nie, trzeba volatile', 'Tak, działa jak zapis volatile', 'Tylko gdy pole jest typu int', 'Tylko po join()'], 'Metody get() i set() mają te same obietnice co odczyt i zapis volatile.'),
    68: Q('D', 'Kiedy zwykły int wystarczy zamiast AtomicInteger?', ['Gdy wątków jest mniej niż 4', 'Gdy licznik jest mały', 'Gdy pole jest private', 'Gdy używa go tylko jeden wątek'], 'Zmienna lokalna też należy do jednego wątku, chyba że trafi do lambdy.'),
    69: Q('C', 'Lambda ma liczyć elementy: int n = 0; list.forEach(x -> n++). Czemu ludzie sięgają po AtomicInteger?', ['Bo forEach działa w wielu wątkach', 'Bo jest szybszy', 'Bo lambda nie może zmieniać zmiennej lokalnej', 'Bo int nie mieści wyniku'], 'To obejście działa, ale zwykle czytelniej napisać pętlę albo użyć count().'),
    70: Q('C', 'Co wypisze:', ['true', 'wyjątek', 'false', 'błąd kompilacji'], 'AtomicInteger nie ma własnego equals(), więc porównywane są obiekty.', M('', 'AtomicInteger a = new AtomicInteger(5), b = new AtomicInteger(5);\nSystem.out.println(a.equals(b));')),
    71: Q('B', 'Jak porównać wartości dwóch AtomicInteger?', ['a == b', 'a.get() == b.get()', 'a.equals(b)', 'a.compareAndSet(b)'], 'Porównujesz wtedy liczby. Obiekty są różne, nawet gdy trzymają to samo.'),
    72: Q('A', 'AtomicInteger jako klucz w HashMap. Czy to dobry pomysł?', ['Nie, dwa równe liczniki to dwa różne klucze', 'Tak, bo jest niezmienny', 'Tak, jest bezpieczny dla wątków', 'Nie, HashMap rzuci wyjątek'], 'Klucze powinny mieć equals() i nie zmieniać się. Użyj Integer.'),
    73: Q('B', 'Test mierzy, że AtomicInteger przy 1 wątku jest wolniejszy niż int++. Czy to dziwne?', ['Tak, to błąd JVM', 'Nie, niepodzielność coś kosztuje', 'Tak, atomowy zawsze jest szybszy', 'Nie, bo int++ jest tu błędne'], 'Przy jednym wątku nie ma czego chronić, więc zwykły int wystarczy.'),
    74: Q('C', 'Co daje własny licznik każdego wątku, dodany raz do AtomicLong?', ['Unikalne numery', 'Wynik na żywo', 'Mało rywalizacji o wspólną wartość', 'Możliwość pominięcia join()'], 'Zamiast miliona zmian wspólnej liczby jest po jednej na wątek.'),
    75: Q('D', 'Do kolekcji dodajesz element i zwiększasz AtomicInteger size. Czy zawsze się zgadzają?', ['Tak, size jest atomowy', 'Tak, przy ConcurrentHashMap', 'Nie, size będzie zawsze większy', 'Nie, ktoś może zajrzeć pomiędzy'], 'To dwie operacje. Obie potrzebują wspólnej blokady albo gotowej klasy.'),
    76: Q('B', 'Co wypisze:', ['1', '2', '0', '3'], 'Trzecia próba się nie powiodła, bo limit 2 został osiągnięty.', M('static final AtomicInteger USED = new AtomicInteger();\n\nstatic boolean tryAcquire() {\n    return USED.getAndUpdate(old -> old < 2 ? old + 1 : old) < 2;\n}', 'int accepted = 0;\nfor (int i = 0; i < 3; i++) if (tryAcquire()) accepted++;\nSystem.out.println(accepted);')),
    77: Q('A', 'Ogranicznik robi used.incrementAndGet() <= 5. Co pokaże used po 10 próbach?', ['10', '5', '6', '0'], 'Decyzje są dobre, ale licznik liczy próby. Do raportu przyjętych się nie nadaje.'),
    78: Q('B', 'Kiedy użyć gotowego Semaphore zamiast AtomicInteger?', ['Do liczenia odwiedzin', 'Gdy wątek ma poczekać na wolne miejsce', 'Do numerów zamówień', 'Gdy limit wynosi zero'], 'Klasa atomowa potrafi odmówić, ale nie potrafi uśpić i obudzić wątku.'),
    79: Q('D', 'AtomicBoolean started wybrał jeden wątek do przygotowania. Co robią pozostali, którzy potrzebują wyniku?', ['Zakładają, że już gotowe', 'Przygotowują drugi raz', 'Zerują flagę', 'Czekają np. na CountDownLatch'], 'Flaga mówi „ktoś zaczął”, a nie „skończył”.'),
    80: Q('B', 'Przygotowanie rzuciło wyjątek, a flaga started zostaje true. Jaki skutek?', ['Flaga sama się cofnie', 'Nikt nie spróbuje ponownie', 'Wszyscy spróbują naraz', 'compareAndSet() rzuci wyjątek'], 'W catch ustaw started.set(false), jeśli próbę wolno powtórzyć.'),
    81: Q('B', 'Czemu pop() w stosie bez blokad najpierw sprawdza null?', ['Bo null oznacza koniec wątku', 'Bo stos może być pusty', 'Bo compareAndSet() nie przyjmuje null', 'Bo węzeł może mieć wartość 0'], 'Bez tego old.next() na pustym stosie rzuci NullPointerException.'),
    82: Q('B', 'Co zwraca compareAndSet() po udanej zamianie?', ['Nową wartość', 'true', 'Starą wartość', 'Nic, jest typu void'], 'Dzięki temu można zapisać warunek pętli: while (!x.compareAndSet(…)).'),
    83: Q('A', 'Co wypisze:', ['A', 'C', 'B', 'null'], 'Numer wersji to już 2, więc zamiana oparta na wersji 0 jest odrzucona.', M('', 'var ref = new AtomicStampedReference<>("A", 0);\nref.compareAndSet("A", "B", 0, 1);\nref.compareAndSet("B", "A", 1, 2);\nref.compareAndSet("A", "C", 0, 1);\nSystem.out.println(ref.getReference());')),
    84: Q('D', 'Czy problem ABA szkodzi zwykłemu licznikowi?', ['Tak, zawsze', 'Tak, przy liczbach ujemnych', 'Nie, bo licznik nie używa CAS', 'Nie, liczy się tylko obecna wartość'], 'Jeśli jest 5, to 5 + 1 to 6, bez względu na historię. Szkodzi strukturom z węzłami używanymi ponownie.'),
    85: Q('D', 'Która klasa ma metodę increment(), która nic nie zwraca?', ['AtomicInteger', 'AtomicLong', 'AtomicBoolean', 'LongAdder'], 'Sumę odczytasz przez sum(), a sumThenReset() odczyta ją i wyzeruje.'),
    86: Q('A', 'Szukasz największej wartości z bardzo wielu wątków. Która klasa jest podobna do LongAdder?', ['LongAccumulator z Math::max', 'AtomicStampedReference', 'AtomicMarkableReference', 'LongAdder z ujemnymi liczbami'], 'Też rozkłada pracę na komórki, ale łączy je podaną funkcją.'),
    87: Q('C', 'BigDecimal w AtomicReference: ref.updateAndGet(old -> old.add(price)). Czy to dobre?', ['Nie, BigDecimal nie jest liczbą', 'Nie, trzeba użyć double', 'Tak, BigDecimal jest niezmienny', 'Tak, ale tylko przy jednym wątku'], 'Funkcja tworzy nowy obiekt i nic nie psuje, nawet gdy policzy się dwa razy.'),
    88: Q('A', 'ref.updateAndGet(list -> { list.add("x"); return list; }) na ArrayList. Co jest złe?', ['Zmienia wspólną listę w miejscu', 'Lista nie może być w AtomicReference', 'Funkcja musi zwracać boolean', 'Nic, updateAndGet() chroni listę'], 'Chroniony jest odnośnik, a nie wnętrze. Zwróć nową kopię z dodanym elementem.'),
    89: Q('A', 'Ile obiektów tworzy milion wywołań incrementAndGet()?', ['Zero nowych', 'Milion', 'Jeden na wątek', 'Dwa na wywołanie'], 'Zmienia się liczba w tym samym obiekcie. AtomicReference z rekordem tworzyłby nowy przy każdej zmianie.'),
    90: Q('A', 'Co wypisze:', ['1', '4', '0', 'różnie'], 'Tylko jeden wątek zastaje false, pozostałe dostają false jako wynik.', M('', 'AtomicBoolean done = new AtomicBoolean();\nAtomicInteger winners = new AtomicInteger();\nThread[] threads = new Thread[4];\nfor (int i = 0; i < 4; i++) {\n    threads[i] = new Thread(() -> {\n        if (done.compareAndSet(false, true)) winners.incrementAndGet();\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(winners.get());')),
    91: Q('C', 'Bufor kołowy dla jednego producenta: w jakiej kolejności zapis?', ['Licznik, potem element', 'Oba naraz', 'Element, potem licznik', 'Kolejność jest dowolna'], 'Licznik mówi „gotowe”. Gdyby był pierwszy, konsument odczytałby stary element.'),
    92: Q('D', 'Czemu własny bufor bez blokad dla jednego producenta psuje się przy dwóch?', ['Tablica jest za krótka', 'AtomicLong działa w jednym wątku', 'Konsument nie nadąża', 'Oba zapiszą element w tym samym miejscu'], 'Obaj odczytają tę samą pozycję. Weź ArrayBlockingQueue.'),
    93: Q('A', 'Recenzja: klasa ma 4 pola atomowe i metodę, która zmienia wszystkie. Co sprawdzić?', ['Czy czytający nie potrzebuje kompletu z jednej chwili', 'Czy pola są posortowane', 'Czy metoda jest static', 'Czy pola mają różne typy'], 'Jeśli potrzebuje, pola atomowe nie wystarczą.'),
    94: Q('B', 'Wątek wirtualny i AtomicInteger. Co się zmienia?', ['Trzeba dodać synchronized', 'Nic, działa tak samo', 'Licznik jest kopiowany', 'incrementAndGet() usypia wątek'], 'Niepodzielność zapewnia procesor, bez względu na rodzaj wątku.'),
    95: Q('C', 'Która para zadanie i klasa pasuje?', ['Czekanie na dane: AtomicBoolean w pustej pętli', 'Przelew: dwa AtomicLong', 'Zamknij raz: AtomicBoolean', 'Lista zadań: AtomicInteger'], 'Do czekania służy CountDownLatch lub kolejka, a przelew wymaga wspólnej ochrony dwóch kont.'),
    96: Q('C', 'Czemu AtomicInteger nie ma metody multiplyAndGet()?', ['Mnożenia nie da się zrobić bezpiecznie', 'Bo wynik byłby za duży', 'Wystarczy updateAndGet(x -> x * 2)', 'Trzeba użyć AtomicLong'], 'Dowolne przeliczenie zapiszesz funkcją, więc osobne metody mają tylko najczęstsze działania.'),
    97: Q('B', 'Kiedy synchronized będzie prostszy niż klasa atomowa?', ['Przy jednym liczniku', 'Gdy trzeba zmienić listę i dwa liczniki razem', 'Przy fladze „tylko raz”', 'Przy podmianie jednego obiektu'], 'Jeden blok obejmie wszystko. Sklejanie kilku operacji CAS szybko staje się nieczytelne.'),
    98: Q('D', 'Co wypisze:', ['0', '100', '99', '4950'], 'Suma liczb od 0 do 99 to 4950, a dodawanie w dowolnej kolejności daje to samo.', M('', 'LongAdder sum = new LongAdder();\nThread[] threads = new Thread[2];\nfor (int i = 0; i < 2; i++) {\n    int first = i * 50;\n    threads[i] = new Thread(() -> {\n        for (int j = first; j < first + 50; j++) sum.add(j);\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(sum.sum());')),
    99: Q('B', 'Jak wykryć w teście, że ktoś zamienił incrementAndGet() na set(get() + 1)?', ['Jednym wywołaniem metody', 'Wieloma wątkami i sprawdzeniem sumy', 'Sprawdzeniem typu pola', 'Pomiarem pamięci'], 'Przy jednym wątku obie wersje dają to samo. Różnicę widać dopiero w tłoku.'),
    100: Q('A', 'Które zdanie najlepiej podsumowuje lekcję?', ['Jedna wartość, jedna operacja: klasa atomowa', 'Klasy atomowe zastępują każdą blokadę', 'Dwie operacje atomowe tworzą jedną atomową', 'LongAdder jest najlepszy do numerów'], 'Gdy wartości jest więcej albo warunek jest osobno, połącz je w jednym obiekcie lub bloku.'),
  },
  grafiki: [
    { plik: 'q-cas', pytania: [4, 6, 21, 22, 82], svg: ['przeplyw', { title: 'Dwa wątki, jedna wartość 10',
      alt: 'A i B odczytały 10. A zamienia na 9, udane. B próbuje 10 na 9, nieudane. B odczytuje 9 i zamienia na 8.',
      steps: [{ code: 'A i B: get()', lines: ['oba widzą 10'], tone: 'net' }, { code: 'A: CAS 10, 9', lines: ['true,', 'teraz 9'], tone: 'ok' }, { code: 'B: CAS 10, 9', lines: ['false,', 'nie ma 10'], tone: 'no' }, { code: 'B: CAS 9, 8', lines: ['po nowym', 'odczycie: true'], tone: 'ok' }],
      note: 'Żadna zmiana nie zginęła i nikt nie czekał na blokadę.' }] },
    { plik: 'q-dwakroki', pytania: [13, 14, 30, 61], svg: ['warstwy', { title: 'Jeden krok czy dwa?',
      alt: 'incrementAndGet i getAndUpdate jeden krok. set(get()+1) i if get potem decrement dwa kroki.',
      rows: [{ name: 'jedna metoda', desc: 'x.incrementAndGet()', tag: 'jeden krok', tone: 'ok' }, { name: 'metoda z funkcją', desc: 'x.getAndUpdate(old -> old > 0 ? old - 1 : 0)', tag: 'jeden krok', tone: 'ok' }, { name: 'odczyt i zapis', desc: 'x.set(x.get() + 1)', tag: 'dwa kroki', tone: 'no' }, { name: 'sprawdź i zmień', desc: 'if (x.get() > 0) x.decrementAndGet()', tag: 'dwa kroki', tone: 'no' }], note: 'Między dwoma wywołaniami inny wątek może zmienić x.' }] },
    { plik: 'q-aba', pytania: [9, 10, 83], svg: ['przeplyw', { title: 'Problem ABA',
      alt: 'Wątek 1 widzi A wersja 0, wątek 2 zmienia na B i z powrotem na A, wersja 2, CAS bez wersji udaje się.',
      steps: [{ code: 'wątek 1', lines: ['widzi A,', 'wersja 0'], tone: 'net' }, { code: 'wątek 2', lines: ['A na B,', 'wersja 1'], tone: 'host' }, { code: 'wątek 2', lines: ['B na A,', 'wersja 2'], tone: 'host' }, { code: 'wątek 1', lines: ['samo A: zgoda,', 'wersja 0: nie'], tone: 'vio' }],
      note: 'AtomicStampedReference porównuje wartość i numer wersji.' }] },
    { plik: 'q-adder', pytania: [27, 28, 85, 74], svg: ['warstwy', { title: 'AtomicLong czy LongAdder?',
      alt: 'AtomicLong jedna komórka i dokładny numer, LongAdder wiele komórek i szybka suma.',
      rows: [{ name: 'AtomicLong', desc: 'jedna komórka, wszyscy w to samo miejsce', tag: 'numery', tone: 'net' }, { name: 'LongAdder', desc: 'kilka komórek, sum() je dodaje', tag: 'statystyki', tone: 'ok' }], note: 'Potrzebujesz wyniku każdej zmiany? Weź AtomicLong.' }] },
    { plik: 'q-pola', pytania: [25, 26, 53, 62, 93], svg: ['warstwy', { title: 'Kilka wartości, które muszą się zgadzać',
      alt: 'Dwa pola atomowe: nie. Rekord w AtomicReference: tak. synchronized: tak.',
      rows: [{ name: 'dwa pola atomowe', desc: 'ktoś zajrzy między zmianami', tag: 'nie', tone: 'no' }, { name: 'rekord w referencji', desc: 'podmiana kompletu przez updateAndGet()', tag: 'tak', tone: 'ok' }, { name: 'synchronized', desc: 'wszystkie zmiany w jednym bloku', tag: 'tak', tone: 'vio' }], note: 'Klasa atomowa chroni jedną wartość. Rekord robi z kilku jedną.' }] },
  ],
};
