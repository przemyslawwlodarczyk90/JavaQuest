// 05/07 Wyścig wątków (race condition)
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const COUNTER = `static class Counter {
    // volatile nie usuwa wyścigu. Bez niego JIT może skleić wiele ++ w jedno
    // dodawanie i błąd rzadziej widać.
    volatile int value = 0;

    void increment() {
        value++; // odczyt, dodanie, zapis
    }
}

`;
const RUN = `static void runInThreads(int count, Runnable task) throws InterruptedException {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        threads[i] = new Thread(task);
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
const RACE = `static int race(int threads, int rounds) throws InterruptedException {
    Counter counter = new Counter();
    runInThreads(threads, () -> {
        for (int i = 0; i < rounds; i++) counter.increment();
    });
    return counter.value;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Cztery wątki dodają razem 4 000 000 do licznika, a wychodzi 1 216 122. Nikt nie zrobił literówki. Zobaczysz, skąd bierze się taki błąd, jak go rozpoznać w kodzie i jakie są sposoby naprawy.' },
    { naglowek: 'Czym jest race condition — i czym NIE jest', nowyNaglowek: 'Czym jest wyścig wątków?', tekst: 'Wyścig wątków (race condition) to błąd, w którym wynik zależy od tego, który wątek zdążył pierwszy.\n\nPotrzebne są trzy rzeczy naraz: wspólne dane, przynajmniej jeden wątek, który je zmienia, i brak ochrony. Kompilator tego nie zgłosi, a program zwykle nie rzuci wyjątku.' },
    { naglowek: 'Race condition jako dwie osoby edytujące ten sam dokument bez komunikacji', nowyNaglowek: 'Dwie osoby i jedna tablica', tekst: 'Na tablicy jest liczba 5. Ola i Adam patrzą na nią jednocześnie, każde dodaje w głowie 1 i zapisuje 6. Dwie osoby pracowały, a liczba wzrosła o jeden.' },
    { naglowek: 'Interleaving — jak ginie inkrementacja', nowyNaglowek: 'Jak ginie jedna zmiana', tekst: 'Oba wątki odczytały zero, zanim którykolwiek zapisał wynik:', kod: `counter = 0
A czyta 0
B czyta 0
A zapisuje 0 + 1 = 1
B zapisuje 0 + 1 = 1
counter = 1, a powinno być 2`, grafika: { plik: 'zgubiona', svg: ['przeplyw', { title: 'Dwa razy counter++, wynik 1',
      alt: 'A czyta 0, B czyta 0, A zapisuje 1, B zapisuje 1 i nadpisuje.',
      steps: [{ code: 'A czyta', lines: ['widzi 0'], tone: 'net' }, { code: 'B czyta', lines: ['też widzi 0'], tone: 'host' }, { code: 'A zapisuje', lines: ['0 + 1 = 1'], tone: 'net' }, { code: 'B zapisuje', lines: ['0 + 1 = 1,', 'zmiana A ginie'], tone: 'no' }],
      note: 'Gdyby B czytał po zapisie A, wynik byłby dobry.' }] } },
    { naglowek: 'Dlaczego counter++ nie jest atomowe', nowyNaglowek: 'counter++ to trzy kroki', tekst: 'Operacja atomowa to taka, której inny wątek nie może przeciąć w połowie. `counter++` taka nie jest:', kod: `int temp = counter; // 1. odczyt
temp = temp + 1;    // 2. dodanie
counter = temp;     // 3. zapis
// inny wątek może wejść między każde dwa kroki` },
    { naglowek: 'Praktyczny przypadek: demonstracja race condition na dużą skalę', nowyNaglowek: 'Praktyka: zobacz błąd', tekst: 'Uruchom ten kod kilka razy. Wynik zwykle jest mniejszy od 4 000 000 i za każdym razem inny:', kod: `class Counter {
    int value = 0;
    void increment() { value++; }
}

Counter counter = new Counter();
Runnable task = () -> {
    for (int i = 0; i < 1_000_000; i++) counter.increment();
};
Thread[] threads = new Thread[4];
for (int i = 0; i < 4; i++) {
    threads[i] = new Thread(task);
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println(counter.value); // np. 1216122` },
    { naglowek: 'Co dzieje się przy zgubionej aktualizacji (lost update)', nowyNaglowek: 'Dwa typowe kształty błędu', tekst: '**Odczytaj, zmień, zapisz**: `counter++`, `balance -= 50`, `text += "a"`. Druga zmiana nadpisuje pierwszą.\n\n**Sprawdź, potem zrób**: `if (balance >= 50) balance -= 50`. Między sprawdzeniem a działaniem inny wątek zmienia dane, więc dwa wątki wypłacą te same pieniądze.', grafika: { plik: 'sprawdz', svg: ['przeplyw', { title: 'Konto 100 zł, dwie wypłaty po 100 zł',
      alt: 'A sprawdza 100 wystarczy, B sprawdza 100 wystarczy, A wypłaca zostaje 0, B wypłaca zostaje minus 100.',
      steps: [{ code: 'A sprawdza', lines: ['jest 100,', 'wystarczy'], tone: 'net' }, { code: 'B sprawdza', lines: ['jest 100,', 'wystarczy'], tone: 'host' }, { code: 'A wypłaca', lines: ['zostaje 0'], tone: 'net' }, { code: 'B wypłaca', lines: ['zostaje -100'], tone: 'no' }],
      note: 'Sprawdzenie i zmiana muszą być jedną nierozdzielną całością.' }] } },
    { naglowek: 'Race condition jest niedeterministyczny', nowyNaglowek: 'Raz działa, raz nie', tekst: 'Dobry wynik jednego uruchomienia niczego nie dowodzi. Przy małej liczbie powtórzeń pierwszy wątek często kończy, zanim drugi ruszy, i błędu nie widać.\n\nTest może wykryć wyścig, ale nie udowodni, że go nie ma. Dlatego szukaj w kodzie wspólnych, zmienianych danych.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Licznik odwiedzin w polu serwisu Springa: jeden obiekt obsługuje wszystkie żądania.\n- Zwykła `ArrayList` lub `HashMap` używana przez kilka wątków.\n- Sprzedaż ostatniego biletu dwóm osobom.\n- Tworzenie obiektu „tylko raz”: `if (instance == null) instance = new ...`.' },
    { naglowek: 'Pułapka: założenie, że proste operacje (++, +=) są bezpieczne wątkowo', nowyNaglowek: 'Pułapki', tekst: '- Jedna linia kodu nie znaczy jednej operacji.\n- `volatile` nie naprawia `counter++`, bo nadal są trzy kroki.\n- Dwie bezpieczne metody jedna po drugiej nie są razem bezpieczne: `if (!map.containsKey(k)) map.put(k, v)`.\n- `sleep()` tylko zmienia czas, więc błąd rzadziej widać.' },
    { naglowek: 'Współdzielony licznik bez żadnej synchronizacji', nowyNaglowek: 'Źle: wspólne pole bez ochrony', tekst: 'Zmiana i odczyt nie są chronione:', kod: `class Tickets {
    private int left = 1;

    boolean buy() {
        if (left > 0) { // oba wątki mogą tu wejść
            left--;
            return true;
        }
        return false;
    }
}` },
    { naglowek: 'Naprawa: zapowiedź rozwiązań z kolejnych lekcji', nowyNaglowek: 'Dobrze: trzy sposoby', tekst: 'Każdy ma swoją lekcję. Tu wystarczy, że wiesz, kiedy po co sięgnąć:', kod: `// 1. Nie dziel się: własny wynik, suma po join()
results[index] = countMyPart();

// 2. Operacja atomowa: licznik
AtomicInteger counter = new AtomicInteger();
counter.incrementAndGet();

// 3. Blokada: kilka kroków jako całość
synchronized boolean buy() {
    if (left == 0) return false;
    left--;
    return true;
}` },
    { naglowek: 'Kiedy martwić się o race condition', nowyNaglowek: 'Czy tu grozi wyścig?', tekst: 'Zadaj trzy pytania. Jedno „nie” wystarczy, by być bezpiecznym:\n1. Czy te dane widzi więcej niż jeden wątek?\n2. Czy ktoś je zmienia, gdy inni już ich używają?\n3. Czy brakuje blokady lub operacji atomowej?\n\nZmienne lokalne i obiekty niezmienne są bezpieczne.' },
    { naglowek: 'Podsumowanie', tekst: 'Wyścig powstaje, gdy kilka wątków używa wspólnych danych, a któryś je zmienia bez ochrony. `counter++` to trzy kroki, a `if` i zmiana pod nim to też nie całość. Najprościej nie dzielić danych. Gdy trzeba, użyj klas atomowych albo blokady.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Cztery wątki zwiększają wspólny licznik po 1 000 000 razy przez value++. Wypisz wynik oczekiwany i prawdziwy.', hint: 'Start wszystkich, join() na wszystkich, dopiero potem odczyt.', solution: COUNTER + RUN + main(`Counter counter = new Counter();
runInThreads(4, () -> {
    for (int i = 0; i < 1_000_000; i++) counter.increment();
});
System.out.println("oczekiwane 4000000");
System.out.println("prawdziwe  " + counter.value); // zwykle mniej`) },
    2: { prompt: 'Rozpisz counter++ na trzy osobne linie i odegraj zgubioną zmianę w jednym wątku: dwie zmienne lokalne udają wątki A i B.', hint: 'Najpierw oba odczyty, potem oba zapisy. Wynik to zawsze 1.', solution: main(`int counter = 0;
int a = counter;     // A czyta 0
int b = counter;     // B czyta 0
counter = a + 1;     // A zapisuje 1
counter = b + 1;     // B też zapisuje 1
System.out.println("źle ułożone kroki: " + counter); // 1

counter = 0;
a = counter;
counter = a + 1;     // A kończy, zanim B zacznie
b = counter;
counter = b + 1;
System.out.println("po kolei: " + counter);          // 2`, '') },
    3: { prompt: 'Sprawdź, że ten sam licznik działa poprawnie w jednym wątku i w dwóch wątkach uruchomionych po kolei.', hint: 'Po kolei znaczy: start(), join(), dopiero potem następny start().', solution: COUNTER + main(`Counter counter = new Counter();
Runnable task = () -> {
    for (int i = 0; i < 200_000; i++) counter.increment();
};
task.run();
System.out.println(counter.value); // 200000
for (int i = 0; i < 2; i++) {
    Thread thread = new Thread(task);
    thread.start();
    thread.join(); // następny ruszy dopiero po tym
}
System.out.println(counter.value); // 600000, wątki nigdy nie działały naraz`) },
    4: { prompt: 'Uruchom wyścig dla 1, 2, 4 i 8 wątków. Dla każdej liczby podaj, ile zmian zginęło.', hint: 'Zgubione = wątki × powtórzenia − wynik. Dla jednego wątku zawsze 0.', solution: COUNTER + RUN + RACE + main(`int rounds = 1_000_000;
for (int threads : new int[]{1, 2, 4, 8}) {
    int expected = threads * rounds;
    System.out.println(threads + " wątków, zginęło " + (expected - race(threads, rounds)) + " z " + expected);
}`) },
    5: { prompt: 'Powtórz wyścig 4 wątków pięć razy. Policz, ile różnych wyników wyszło.', hint: 'Zbieraj wyniki do Set.', solution: imp('util.Set', 'util.TreeSet') + COUNTER + RUN + RACE + main(`Set<Integer> results = new TreeSet<>();
for (int i = 0; i < 5; i++) results.add(race(4, 1_000_000));
System.out.println(results);
System.out.println("różnych wyników: " + results.size()); // zwykle 5`) },
    6: { prompt: 'Odegraj sprzedaż ostatniego biletu dwóm osobom. Użyj CountDownLatch, żeby oba wątki na pewno sprawdziły warunek, zanim któryś zmieni liczbę biletów.', hint: 'Po if każdy wątek robi countDown() i await(). Wynik będzie zawsze błędny: 2 sprzedane bilety.', solution: imp('util.concurrent.CountDownLatch', 'util.concurrent.atomic.AtomicInteger') + RUN + `static int left = 1;

` + main(`CountDownLatch bothChecked = new CountDownLatch(2);
AtomicInteger sold = new AtomicInteger();
runInThreads(2, () -> {
    if (left > 0) {
        bothChecked.countDown();
        try {
            bothChecked.await(); // czekaj, aż drugi też sprawdzi
        } catch (InterruptedException e) {
            return;
        }
        left--;
        sold.incrementAndGet();
    }
});
System.out.println("sprzedano biletów: " + sold.get()); // 2, choć był jeden`) },
    7: { prompt: 'Dwa wątki dodają i dwa odejmują po 200 000 od wspólnego licznika. Czy wyjdzie 0? Czy wynik może być większy od zera?', hint: 'Zginąć może i dodanie, i odjęcie, więc wynik może się pomylić w obie strony.', solution: `static int value = 0;

` + main(`Runnable plus = () -> {
    for (int i = 0; i < 200_000; i++) value++;
};
Runnable minus = () -> {
    for (int i = 0; i < 200_000; i++) value--;
};
Thread[] threads = {new Thread(plus), new Thread(minus), new Thread(plus), new Thread(minus)};
for (Thread thread : threads) thread.start();
for (Thread thread : threads) thread.join();
System.out.println("powinno być 0, jest " + value); // zwykle inna liczba, dodatnia lub ujemna`) },
    8: { prompt: 'Policz, jaki procent zmian zginął przy 4 wątkach po 1 000 000. Zrób z tego metodę, która zwraca procent.', hint: '100.0 * zgubione / oczekiwane. Użyj 100.0, żeby nie dzielić liczb całkowitych.', solution: COUNTER + RUN + RACE + `static double lostPercent(int threads, int rounds) throws InterruptedException {
    int expected = threads * rounds;
    return 100.0 * (expected - race(threads, rounds)) / expected;
}

` + main(`System.out.printf("zginęło %.1f%% zmian%n", lostPercent(4, 1_000_000));
System.out.printf("jeden wątek: %.1f%%%n", lostPercent(1, 1_000_000)); // 0,0%`) },
    9: { prompt: 'Cztery wątki dodają po 10 000 elementów do zwykłej ArrayList. Złap wyjątki w zadaniu i wypisz rozmiar. Potem zamień listę na bezpieczną.', hint: 'Może polecieć ArrayIndexOutOfBoundsException. Bezpieczna wersja: Collections.synchronizedList().', solution: imp('util.ArrayList', 'util.Collections', 'util.List') + RUN + `static void fill(List<Integer> list) {
    try {
        for (int i = 0; i < 10_000; i++) list.add(i);
    } catch (ArrayIndexOutOfBoundsException e) {
        System.out.println("lista się zepsuła w trakcie powiększania");
    }
}

` + main(`List<Integer> plain = new ArrayList<>();
runInThreads(4, () -> fill(plain));
System.out.println("ArrayList: " + plain.size()); // zwykle mniej niż 40000

List<Integer> safe = Collections.synchronizedList(new ArrayList<>());
runInThreads(4, () -> fill(safe));
System.out.println("synchronizedList: " + safe.size()); // 40000`) },
    10: { prompt: 'Porównaj jeden wspólny licznik z osobnym licznikiem dla każdego wątku. Osobne zsumuj po join().', hint: 'Każdy wątek dostaje własny obiekt Counter, więc nie ma o co się ścigać.', solution: COUNTER + main(`int rounds = 100_000;
Counter shared = new Counter();
Counter[] own = new Counter[4];
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    Counter mine = own[i] = new Counter();
    threads[i] = new Thread(() -> {
        for (int j = 0; j < rounds; j++) {
            shared.increment();
            mine.increment();
        }
    });
    threads[i].start();
}
int sum = 0;
for (int i = 0; i < threads.length; i++) {
    threads[i].join();
    sum += own[i].value;
}
System.out.println("wspólny: " + shared.value); // zwykle mniej
System.out.println("osobne:  " + sum);          // 400000`) },
    11: { prompt: 'Napraw licznik trzema sposobami: AtomicInteger, metoda synchronized i wynik w zmiennej lokalnej. Każdy ma dać 400 000.', hint: 'W trzecim sposobie licz lokalnie, a do AtomicInteger dodaj raz na końcu przez addAndGet().', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static class SafeCounter {
    private int value = 0;

    synchronized void increment() {
        value++;
    }

    synchronized int get() {
        return value;
    }
}

` + main(`int rounds = 100_000;
AtomicInteger atomic = new AtomicInteger();
runInThreads(4, () -> {
    for (int i = 0; i < rounds; i++) atomic.incrementAndGet();
});
SafeCounter safe = new SafeCounter();
runInThreads(4, () -> {
    for (int i = 0; i < rounds; i++) safe.increment();
});
AtomicInteger total = new AtomicInteger();
runInThreads(4, () -> {
    int local = 0; // tylko dla tego wątku
    for (int i = 0; i < rounds; i++) local++;
    total.addAndGet(local); // jedna wspólna operacja
});
System.out.println(atomic.get() + " " + safe.get() + " " + total.get()); // 400000 400000 400000`) },
    12: { prompt: 'Sprawdź, jak liczba powtórzeń wpływa na widoczność błędu: 10, 1000, 100 000 i 1 000 000 na wątek. Czemu przy małych liczbach wynik bywa dobry?', hint: 'Krótkie zadanie kończy się, zanim ruszy następny wątek.', solution: COUNTER + RUN + RACE + main(`for (int rounds : new int[]{10, 1000, 100_000, 1_000_000}) {
    int expected = 4 * rounds;
    int actual = race(4, rounds);
    System.out.println(rounds + ": zginęło " + (expected - actual) + " z " + expected);
}
// Zero przy 10 powtórzeniach to szczęście, a nie poprawny kod.`) },
    13: { prompt: 'Sprawdź volatile int z value++ w 4 wątkach. Czy naprawia wyścig?', hint: 'volatile dba o widoczność, ale nadal są trzy kroki.', solution: RUN + `static volatile int value = 0;

` + main(`runInThreads(4, () -> {
    for (int i = 0; i < 100_000; i++) value++;
});
System.out.println("volatile: " + value); // zwykle dużo mniej niż 400000`) },
    14: { prompt: 'Cztery wątki dopisują po 1000 liter do wspólnego StringBuilder, a potem do StringBuffer. Porównaj długości.', hint: 'Metody StringBuffer są synchronized. StringBuilder może też rzucić wyjątek, więc go złap.', solution: RUN + main(`StringBuilder builder = new StringBuilder();
runInThreads(4, () -> {
    try {
        for (int i = 0; i < 1000; i++) builder.append('a');
    } catch (IndexOutOfBoundsException e) {
        System.out.println("StringBuilder się zepsuł");
    }
});
StringBuffer buffer = new StringBuffer();
runInThreads(4, () -> {
    for (int i = 0; i < 1000; i++) buffer.append('a');
});
System.out.println("StringBuilder: " + builder.length()); // może być mniej niż 4000
System.out.println("StringBuffer:  " + buffer.length());  // 4000`) },
    15: { prompt: 'Cztery wątki wstawiają po 10 000 różnych kluczy do HashMap, a potem do ConcurrentHashMap. Porównaj rozmiary.', hint: 'Nawet przy różnych kluczach HashMap psuje się przy powiększaniu tablicy.', solution: imp('util.HashMap', 'util.Map', 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.AtomicInteger') + RUN + `static int fill(Map<Integer, Integer> map) throws InterruptedException {
    AtomicInteger number = new AtomicInteger();
    runInThreads(4, () -> {
        int from = number.getAndIncrement() * 10_000; // osobny zakres dla każdego wątku
        for (int i = 0; i < 10_000; i++) map.put(from + i, i);
    });
    return map.size();
}

` + main(`System.out.println("HashMap: " + fill(new HashMap<>()));                     // zwykle błędny rozmiar
System.out.println("ConcurrentHashMap: " + fill(new ConcurrentHashMap<>())); // 40000`) },
    16: { prompt: 'Na koncie jest 1000 zł. Dziesięć wątków próbuje wypłacić po 300 zł metodą „sprawdź, potem odejmij” z krótkim snem w środku. Pokaż debet, a potem napraw metodę.', hint: 'Dodaj synchronized do całej metody. Same bezpieczne odejmowanie nie wystarczy.', solution: RUN + `static class Account {
    int balance = 1000;

    void withdrawBroken(int amount) {
        if (balance >= amount) {
            pause();
            balance -= amount;
        }
    }

    synchronized void withdraw(int amount) { // sprawdzenie i zmiana jako całość
        if (balance >= amount) {
            pause();
            balance -= amount;
        }
    }

    private void pause() {
        try {
            Thread.sleep(20);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

` + main(`Account broken = new Account(), fixed = new Account();
runInThreads(10, () -> broken.withdrawBroken(300));
runInThreads(10, () -> fixed.withdraw(300));
System.out.println("źle, debet: " + (broken.balance < 0)); // true
System.out.println("dobrze: " + fixed.balance);            // 100, udały się trzy wypłaty`) },
    17: { prompt: 'Dwa wątki zwiększają licznik 20 razy, ale między odczytem a zapisem śpią 1 ms. Porównaj z wersją bez snu.', hint: 'Sen nie tworzy błędu, tylko pokazuje go prawie za każdym razem.', solution: RUN + `static int slow = 0, fast = 0;

static void incrementSlow() {
    int temp = slow;
    try {
        Thread.sleep(1);
    } catch (InterruptedException e) {
        return;
    }
    slow = temp + 1;
}

` + main(`runInThreads(2, () -> {
    for (int i = 0; i < 20; i++) incrementSlow();
});
runInThreads(2, () -> {
    for (int i = 0; i < 20; i++) fast++;
});
System.out.println("ze snem: " + slow + " z 40"); // zwykle około 20
System.out.println("bez snu: " + fast + " z 40"); // zwykle 40, choć kod też jest błędny`) },
    18: { prompt: 'Serwis ma pole lastUser ustawiane na początku metody i czytane na końcu. Pokaż, że dwa żądania naraz mieszają dane. Napraw to bez blokady.', hint: 'Użyj zmiennej lokalnej lub parametru zamiast pola.', solution: `static class Service {
    private String lastUser; // wspólne dla wszystkich żądań

    String broken(String user) {
        lastUser = user;
        pause();
        return "dane dla " + lastUser;
    }

    String fixed(String user) {
        String current = user; // każdy wątek ma swoją
        pause();
        return "dane dla " + current;
    }

    private void pause() {
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

` + main(`Service service = new Service();
String[] results = new String[4];
Thread[] threads = {
        new Thread(() -> results[0] = service.broken("Ola")),
        new Thread(() -> results[1] = service.broken("Adam")),
        new Thread(() -> results[2] = service.fixed("Ola")),
        new Thread(() -> results[3] = service.fixed("Adam"))
};
for (Thread thread : threads) thread.start();
for (Thread thread : threads) thread.join();
System.out.println("źle:    " + results[0] + ", " + results[1]); // dwa razy ta sama osoba
System.out.println("dobrze: " + results[2] + ", " + results[3]);`) },
    19: { prompt: 'Napisz metodę report(wątki, powtórzenia), która zwraca rekord: oczekiwane, prawdziwe, zgubione i czy wynik jest dobry. Wywołaj ją dla trzech ustawień.', hint: 'Rekord może mieć metody lost() i ok() liczone z dwóch pól.', solution: COUNTER + RUN + RACE + `record Report(int threads, int expected, int actual) {
    int lost() {
        return expected - actual;
    }

    boolean ok() {
        return lost() == 0;
    }
}

static Report report(int threads, int rounds) throws InterruptedException {
    return new Report(threads, threads * rounds, race(threads, rounds));
}

` + main(`for (int threads : new int[]{1, 2, 8}) {
    Report report = report(threads, 1_000_000);
    System.out.println(report + ", zgubione " + report.lost() + ", dobrze: " + report.ok());
}`) },
    20: { prompt: 'Zmierz czas 8 wątków po 1 000 000 zwiększeń: wspólny AtomicLong, LongAdder i zmienna lokalna dodana raz na końcu. Wszystkie wyniki mają być dobre.', hint: 'Najmniej dzielenia się danymi to najmniej czekania.', solution: imp('util.concurrent.atomic.AtomicLong', 'util.concurrent.atomic.LongAdder', 'util.function.LongSupplier') + RUN + `static void measure(String name, Runnable task, LongSupplier result) throws InterruptedException {
    long start = System.nanoTime();
    runInThreads(8, task);
    System.out.println(name + result.getAsLong() + ", " + (System.nanoTime() - start) / 1_000_000 + " ms");
}

` + main(`int rounds = 1_000_000;
AtomicLong atomic = new AtomicLong(), total = new AtomicLong();
LongAdder adder = new LongAdder();
measure("AtomicLong: ", () -> {
    for (int i = 0; i < rounds; i++) atomic.incrementAndGet();
}, atomic::get);
measure("LongAdder:  ", () -> {
    for (int i = 0; i < rounds; i++) adder.increment();
}, adder::sum);
measure("lokalnie:   ", () -> {
    long local = 0;
    for (int i = 0; i < rounds; i++) local++;
    total.addAndGet(local);
}, total::get);`) },
    21: { prompt: 'Powtórz wyścig 20 razy i zrób statystykę: ile dobrych wyników, najgorszy wynik i średnia liczba zgubionych zmian.', hint: 'IntSummaryStatistics z liczby zgubionych zmian.', solution: imp('util.IntSummaryStatistics') + COUNTER + RUN + RACE + main(`int expected = 4 * 1_000_000, good = 0;
IntSummaryStatistics lost = new IntSummaryStatistics();
for (int i = 0; i < 20; i++) {
    int missing = expected - race(4, 1_000_000);
    if (missing == 0) good++;
    lost.accept(missing);
}
System.out.println("dobrych: " + good + " z 20");
System.out.println("najwięcej zgubionych: " + lost.getMax());
System.out.println("średnio: " + Math.round(lost.getAverage()));`) },
    22: { prompt: 'Program zlicza słowa w mapie w 4 wątkach: get() i put(). Pokaż, że ConcurrentHashMap z get() i put() też gubi zmiany. Napraw przez merge().', hint: 'Każda metoda osobno jest bezpieczna, ale dwie po kolei już nie. merge() robi całość naraz.', solution: imp('util.Map', 'util.concurrent.ConcurrentHashMap') + RUN + main(`Map<String, Integer> broken = new ConcurrentHashMap<>(Map.of("java", 0));
runInThreads(4, () -> {
    for (int i = 0; i < 50_000; i++) broken.put("java", broken.get("java") + 1);
});
Map<String, Integer> fixed = new ConcurrentHashMap<>();
runInThreads(4, () -> {
    for (int i = 0; i < 50_000; i++) fixed.merge("java", 1, Integer::sum);
});
System.out.println("get i put: " + broken.get("java")); // zwykle mniej niż 200000
System.out.println("merge:     " + fixed.get("java"));  // 200000`) },
    23: { prompt: 'Sześć wątków tworzy obiekt „tylko raz” przez if (instance == null). Policz, ile obiektów powstało naprawdę. Napraw przez synchronized.', hint: 'Sen w konstruktorze zwiększa szansę, że kilka wątków zobaczy null.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static final AtomicInteger CREATED = new AtomicInteger();

static class Config {
    private static Config broken, fixed;

    Config() {
        CREATED.incrementAndGet();
        try {
            Thread.sleep(50); // udaje wolne wczytywanie
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    static Config getBroken() {
        if (broken == null) broken = new Config();
        return broken;
    }

    static synchronized Config getFixed() {
        if (fixed == null) fixed = new Config();
        return fixed;
    }
}

` + main(`runInThreads(6, () -> Config.getBroken());
System.out.println("źle, więcej niż jeden: " + (CREATED.get() > 1)); // true
CREATED.set(0);
runInThreads(6, () -> Config.getFixed());
System.out.println("dobrze: " + CREATED.get()); // 1`) },
    24: { prompt: 'Obiekt ma pola sum i count, które muszą do siebie pasować. Zmień je na dwa AtomicInteger i pokaż, że czytający wątek nadal może zobaczyć niepasującą parę. Napraw to.', hint: 'Dwie operacje atomowe to nie jedna. Trzymaj parę w bloku synchronized.', solution: imp('util.concurrent.atomic.AtomicInteger') + `static class Stats {
    private final AtomicInteger sum = new AtomicInteger(), count = new AtomicInteger();

    void addBroken() { // zawsze dodaje 10, więc sum powinno być równe count * 10
        sum.addAndGet(10);
        count.incrementAndGet();
    }

    boolean matchesBroken() {
        int c = count.get();
        return sum.get() == c * 10;
    }

    synchronized void add() {
        addBroken();
    }

    synchronized boolean matches() {
        return matchesBroken();
    }
}

` + main(`Stats broken = new Stats(), fixed = new Stats();
Thread writer = new Thread(() -> {
    for (int i = 0; i < 1_000_000; i++) {
        broken.addBroken();
        fixed.add();
    }
});
writer.start();
int bad = 0, badFixed = 0;
while (writer.isAlive()) {
    if (!broken.matchesBroken()) bad++;
    if (!fixed.matches()) badFixed++;
}
System.out.println("niepasujące pary bez blokady: " + (bad > 0)); // zwykle true
System.out.println("z blokadą: " + badFixed);                     // 0`) },
    25: { prompt: 'Policz liczby parzyste w tablicy 10 000 000 losowych liczb, dzieląc ją na części dla każdego rdzenia. Porównaj z wynikiem jednego wątku.', hint: 'Każdy wątek liczy w zmiennej lokalnej i raz zapisuje do swojej komórki.', solution: imp('util.Random') + `static int countEven(int[] numbers, int from, int to) {
    int count = 0;
    for (int i = from; i < to; i++) if (numbers[i] % 2 == 0) count++;
    return count;
}

` + main(`int[] numbers = new Random(1).ints(10_000_000).toArray();
int parts = Runtime.getRuntime().availableProcessors();
int[] results = new int[parts];
Thread[] threads = new Thread[parts];
for (int i = 0; i < parts; i++) {
    int index = i;
    int from = (int) ((long) numbers.length * i / parts);
    int to = (int) ((long) numbers.length * (i + 1) / parts); // bez luk i bez reszty
    threads[i] = new Thread(() -> results[index] = countEven(numbers, from, to));
    threads[i].start();
}
int sum = 0;
for (int i = 0; i < parts; i++) {
    threads[i].join();
    sum += results[i];
}
System.out.println("tyle samo: " + (sum == countEven(numbers, 0, numbers.length))); // true`) },
    26: { prompt: 'Cztery wątki szukają największej liczby i zapisują ją przez if (value > max) max = value. Odegraj krok po kroku, jak ginie większa liczba. Potem użyj accumulateAndGet().', hint: 'A i B sprawdzają max = 0. B zapisuje 9, a potem A zapisuje 5.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + main(`int max = 0;
boolean aWrites = 5 > max; // A sprawdza
boolean bWrites = 9 > max; // B sprawdza
if (bWrites) max = 9;
if (aWrites) max = 5;      // A nadpisuje większą liczbę
System.out.println("źle: " + max); // 5

AtomicInteger safeMax = new AtomicInteger();
AtomicInteger next = new AtomicInteger();
runInThreads(4, () -> {
    for (int i = 0; i < 25_000; i++) {
        safeMax.accumulateAndGet(next.incrementAndGet(), Math::max);
    }
});
System.out.println("dobrze: " + safeMax.get()); // 100000`) },
    27: { prompt: 'Lista jest czytana i czyszczona przez dwa wątki: if (!list.isEmpty()) list.removeFirst(). Pokaż na bezpiecznej liście, że wyjątek nadal może polecieć. Zamień ją na kolejkę z poll().', hint: 'Dwa wątki widzą ostatni element, a zabrać może go jeden. poll() sprawdza i zabiera naraz.', solution: imp('util.ArrayList', 'util.Collections', 'util.List', 'util.NoSuchElementException', 'util.concurrent.ConcurrentLinkedQueue', 'util.concurrent.CyclicBarrier', 'util.concurrent.atomic.AtomicInteger') + RUN + main(`List<String> list = Collections.synchronizedList(new ArrayList<>(List.of("ostatni")));
CyclicBarrier bothChecked = new CyclicBarrier(2);
runInThreads(2, () -> {
    if (!list.isEmpty()) {
        try {
            bothChecked.await(); // oba już sprawdziły
            System.out.println("zabrany: " + list.removeFirst());
        } catch (NoSuchElementException e) {
            System.out.println("wyjątek: element zniknął");
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
});

ConcurrentLinkedQueue<String> queue = new ConcurrentLinkedQueue<>(List.of("ostatni"));
AtomicInteger taken = new AtomicInteger();
runInThreads(2, () -> {
    if (queue.poll() != null) taken.incrementAndGet(); // null oznacza pustą kolejkę
});
System.out.println("kolejka, zabrano: " + taken.get()); // 1`) },
    28: { prompt: 'Napisz findRace(zadanie, oczekiwane, próby): powtarza test, aż znajdzie zły wynik, i zwraca numer próby lub -1. Sprawdź licznik zwykły i atomowy.', hint: 'Zadanie zwraca wynik: IntSupplier. -1 nie dowodzi, że błędu nie ma.', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.function.IntSupplier') + COUNTER + `static void runInThreads(int count, Runnable task) {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        threads[i] = new Thread(task);
        threads[i].start();
    }
    try {
        for (Thread thread : threads) thread.join();
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static int findRace(IntSupplier test, int expected, int attempts) {
    for (int i = 1; i <= attempts; i++) {
        if (test.getAsInt() != expected) return i;
    }
    return -1;
}

` + main(`IntSupplier plain = () -> {
    Counter counter = new Counter();
    runInThreads(4, () -> {
        for (int i = 0; i < 50_000; i++) counter.increment();
    });
    return counter.value;
};
IntSupplier atomic = () -> {
    AtomicInteger counter = new AtomicInteger();
    runInThreads(4, () -> {
        for (int i = 0; i < 50_000; i++) counter.incrementAndGet();
    });
    return counter.get();
};
System.out.println("zwykły, zła próba: " + findRace(plain, 200_000, 50));   // zwykle 1
System.out.println("atomowy, zła próba: " + findRace(atomic, 200_000, 50)); // -1`, '') },
    29: { prompt: 'Trzy wątki ustawiają wspólne pole status na swoją nazwę. Czy grozi tu zgubiona zmiana? Uruchom 200 razy i policz, kto wygrał.', hint: 'Samo przypisanie jest jednym krokiem, więc wartość zawsze jest cała. Nieznane jest tylko, kto będzie ostatni.', solution: imp('util.Map', 'util.TreeMap') + `static String status;

` + main(`Map<String, Integer> winners = new TreeMap<>();
for (int round = 0; round < 200; round++) {
    Thread[] threads = new Thread[3];
    String[] names = {"A", "B", "C"};
    for (int i = 0; i < 3; i++) {
        String name = names[i];
        threads[i] = new Thread(() -> status = name);
    }
    for (Thread thread : threads) thread.start();
    for (Thread thread : threads) thread.join();
    winners.merge(status, 1, Integer::sum);
}
System.out.println(winners); // zwykle najczęściej C, ale nie zawsze`) },
    30: { prompt: 'Zrób sklep: 100 sztuk towaru, 20 klientów, każdy próbuje kupić 10 razy. Napisz wersję błędną i poprawną i porównaj: sprzedane sztuki plus stan ma zawsze dawać 100.', hint: 'Sprzedaż i zmiana stanu w jednej metodzie synchronized. Odczyt po join() jest bezpieczny.', solution: RUN + `static class Shop {
    int stock = 100, sold = 0;

    void buyBroken() {
        if (stock > 0) {
            Thread.yield(); // zwiększa szansę na błąd
            stock--;
            sold++;
        }
    }

    synchronized boolean buy() {
        if (stock == 0) return false;
        stock--;
        sold++;
        return true;
    }

    String report() {
        return "sprzedano " + sold + ", zostało " + stock + ", zgadza się: " + (stock >= 0 && sold + stock == 100);
    }
}

` + main(`Shop broken = new Shop(), fixed = new Shop();
runInThreads(20, () -> {
    for (int i = 0; i < 10; i++) broken.buyBroken();
});
runInThreads(20, () -> {
    for (int i = 0; i < 10; i++) fixed.buy();
});
System.out.println("bez ochrony: " + broken.report()); // wynik może się nie zgadzać
System.out.println("poprawnie:   " + fixed.report());  // sprzedano 100, zostało 0`) },
  },
  quiz: {
    1: Q('C', 'Co to jest wyścig wątków (race condition)?', ['Dwa wątki o tym samym priorytecie', 'Sposób na przyspieszenie programu', 'Błąd, w którym wynik zależy od kolejności wątków', 'Wyjątek rzucany przez Thread'], 'Raz wyjdzie dobrze, raz źle, choć kod i dane są te same.'),
    2: Q('D', 'Czemu counter++ jest niebezpieczne w kilku wątkach?', ['Bo ++ jest wolne', 'Bo kompilator nie zna tej operacji', 'Bo zmienia nazwę zmiennej', 'Bo to odczyt, dodanie i zapis'], 'Inny wątek może wejść między te kroki, choć w kodzie to jedna linia.'),
    3: Q('A', 'Co to jest zgubiona zmiana (lost update)?', ['Jeden wątek nadpisuje wynik drugiego', 'Wątek zapomina o start()', 'Zmienna znika z pamięci', 'Plik nie zostaje zapisany'], 'Oba policzyły z tej samej starej wartości, więc drugi zapis kasuje pierwszy.'),
    4: Q('B', 'Program z wyścigiem dał dobry wynik. Co to znaczy?', ['Błąd się naprawił', 'Nic, następnym razem może być źle', 'Kod jest poprawny', 'Wątki nie ruszyły'], 'Tym razem kroki ułożyły się szczęśliwie. Bezpieczeństwo ocenia się po kodzie.'),
    5: Q('D', 'Kilka wątków dodaje naraz do zwykłej ArrayList. Co może się stać?', ['Nic, lista jest na to gotowa', 'Lista sama się zablokuje na czas zmian', 'Elementy się posortują', 'Zginą elementy albo poleci wyjątek'], 'add() też ma kilka kroków: zapis do tablicy, zmiana rozmiaru, czasem powiększenie.'),
    6: Q('C', 'Jak zwykle działa zwiększenie liczby wątków i powtórzeń na wyścig?', ['Usuwa go', 'Zamienia na wyjątek', 'Łatwiej go zobaczyć', 'Nie ma znaczenia'], 'Jest więcej okazji, by kroki się przecięły. Sam błąd był w kodzie od początku.'),
    7: Q('C', 'Która klasa da poprawny licznik dla wielu wątków?', ['Integer', 'int[]', 'AtomicInteger', 'StringBuilder'], 'incrementAndGet() robi odczyt, dodanie i zapis jako całość.'),
    8: Q('C', 'Które słowo sprawi, że kilka kroków wykona naraz tylko jeden wątek?', ['static', 'final', 'synchronized', 'transient'], 'Pozostałe wątki poczekają przed blokiem na oddanie blokady.'),
    9: Q('B', 'Jak uniknąć wyścigu bez blokad i klas atomowych?', ['Dodać sleep()', 'Dać każdemu wątkowi własne dane', 'Zwiększyć priorytet', 'Użyć krótszych nazw'], 'Wyniki połącz po join(). Nie ma wspólnych danych, nie ma wyścigu.'),
    10: Q('C', 'Dwa wątki robią status = "A" i status = "B". Czego można się spodziewać?', ['Napisu pomieszanego „AB”', 'Wyjątku', 'Albo A, albo B', 'Zawsze null'], 'Przypisanie odnośnika to jeden krok. Nieznane jest tylko, który będzie ostatni.'),
    11: Q('B', 'Po dodaniu sleep(1) między odczytem a zapisem błąd widać zawsze. Czemu?', ['sleep() psuje zmienne', 'Drugi wątek ma więcej czasu, by wejść w środek', 'sleep() kasuje blokadę', 'Wątki zamieniają się nazwami'], 'To dobry sposób na pokazanie wyścigu. Błąd był tam także bez snu.'),
    12: Q('C', 'Czym wyścig różni się od problemu widoczności?', ['Niczym', 'Wyścig dotyczy plików', 'Przy widoczności wątek nie widzi nowej wartości', 'Widoczność dotyczy ekranu'], 'Przy wyścigu kroki się przecinają. Widoczność to temat następnej lekcji.'),
    13: Q('C', 'Które dane są bezpieczne bez żadnej ochrony?', ['Pole static zmieniane przez wątki', 'Wspólna HashMap', 'Zmienna lokalna typu int', 'Pole serwisu z licznikiem'], 'Każdy wątek ma swoje zmienne lokalne. Nikt inny ich nie zobaczy.'),
    14: Q('C', 'Wiele wątków tylko czyta listę wypełnioną przed ich startem. Czy grozi wyścig?', ['Tak, czytanie też jest niebezpieczne', 'Tak, gdy lista jest długa', 'Nie, nikt niczego nie zmienia', 'Nie, ale tylko dla dwóch wątków'], 'Wyścig wymaga co najmniej jednego wątku, który zmienia dane.'),
    15: Q('C', 'Co wypisze:', ['2', '0', '1', 'różnie'], 'To odegrany wyścig: oba odczyty są przed zapisami, więc jedna zmiana ginie.', M('', 'int counter = 0;\nint a = counter;\nint b = counter;\ncounter = a + 1;\ncounter = b + 1;\nSystem.out.println(counter);')),
    16: Q('A', 'if (balance >= 100) balance -= 100; w dwóch wątkach, konto ma 100. Co może się stać?', ['Obie wypłaty się udadzą', 'Zawsze uda się tylko jedna', 'Poleci wyjątek o braku środków', 'Kod się nie skompiluje'], 'Oba sprawdziły, zanim ktokolwiek odjął. Wynik to -100 albo zgubiona zmiana.'),
    17: Q('C', 'Pole ma volatile, a wątki robią na nim value++. Czy wynik będzie dobry?', ['Tak, volatile to naprawia', 'Tak, dla typu int', 'Nie, to nadal trzy kroki', 'Nie, kod się nie skompiluje'], 'volatile pomaga zobaczyć nową wartość, ale nie łączy kroków w całość.'),
    18: Q('B', 'ConcurrentHashMap: map.put(k, map.get(k) + 1). Czy to bezpieczne?', ['Tak, mapa jest bezpieczna', 'Nie, między get() i put() wejdzie inny wątek', 'Tak, dla kluczy String', 'Nie, get() rzuci wyjątek'], 'Użyj merge(k, 1, Integer::sum), które robi całość naraz.'),
    19: Q('C', 'if (!map.containsKey(k)) map.put(k, v); Czym to zastąpić w kilku wątkach?', ['map.get(k)', 'map.clear()', 'map.putIfAbsent(k, v)', 'map.size()'], 'Jedna metoda ConcurrentHashMap sprawdza i wstawia bez przerwy w środku.'),
    20: Q('D', 'Co wypisze:', ['mniej niż 2000', '1000', 'różnie', '2000'], 'AtomicInteger nie gubi zmian, a join() czeka na oba wątki.', M('', 'var count = new java.util.concurrent.atomic.AtomicInteger();\nRunnable task = () -> {\n    for (int i = 0; i < 1000; i++) count.incrementAndGet();\n};\nThread a = new Thread(task);\nThread b = new Thread(task);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(count.get());')),
    21: Q('D', 'Sprzedano ostatni bilet dwóm osobom. Gdzie szukać błędu?', ['W nazwie wątku', 'W braku join()', 'W zbyt wolnym procesorze', 'W sprawdzeniu i zmianie bez wspólnej ochrony'], 'Oba żądania zobaczyły left = 1. Całą metodę zakupu trzeba wykonać jako jedną operację.'),
    22: Q('B', 'Jeden obiekt serwisu Springa ma pole currentUser ustawiane przy każdym żądaniu. Co grozi?', ['Nic, każde żądanie ma swój obiekt', 'Użytkownik zobaczy cudze dane', 'Serwis się nie uruchomi', 'Pole będzie zawsze null'], 'Serwis jest zwykle jeden dla wszystkich. Przekaż użytkownika jako parametr.'),
    23: Q('D', 'Która zmienna jest wspólna dla wątków?', ['int w środku run()', 'Parametr metody typu int', 'Licznik pętli for', 'Pole obiektu przekazanego do obu wątków'], 'Oba wątki znają ten sam obiekt, więc widzą to samo pole.'),
    24: Q('A', 'Zmienna lokalna list wskazuje listę, a listę ma też inny wątek. Czy zawartość jest bezpieczna?', ['Nie, lista jest wspólna', 'Tak, bo zmienna jest lokalna', 'Tak, jeśli zmienna jest final', 'Nie, bo zmienne lokalne są wspólne'], 'Własny jest tylko odnośnik. Liczy się, kto może dojść do obiektu.'),
    25: Q('D', 'Dwa wątki zapisują do różnych komórek tej samej tablicy int[]. Czy jest wyścig?', ['Tak, tablica jest wspólna', 'Tak, ale tylko przy starcie', 'Nie, bo int jest mały', 'Nie, każdy ma swoją komórkę'], 'Main odczyta wyniki po join() i zobaczy je w całości.'),
    26: Q('C', 'Wynik 4 wątków po 100 000 zwiększeń to 400 000. Zmieniasz komputer i wychodzi 287 311. Czemu?', ['Nowy komputer źle liczy', 'Zmieniła się wersja kodu', 'Błąd był od początku, tylko go nie było widać', 'Pamięć jest za mała'], 'Inna liczba rdzeni i szybkość zmieniają układ kroków.'),
    27: Q('A', 'Czy na komputerze z jednym rdzeniem może wystąpić wyścig?', ['Tak, system przełącza wątki w dowolnej chwili', 'Nie, wątki działają wtedy po kolei', 'Tak, ale tylko w main', 'Nie, Java na to nie pozwala'], 'Przełączenie może wypaść między odczytem a zapisem.'),
    28: Q('A', 'Dwie metody są synchronized, a kod woła je po kolei: if (s.isFree()) s.take(). Czy to bezpieczne?', ['Nie, między nimi może wejść inny wątek', 'Tak, bo obie są synchronized', 'Tak, bo to tylko jedna linia kodu programu', 'Nie, bo takich metod nie wolno łączyć'], 'Zrób jedną metodę, np. tryTake(), która sprawdza i zmienia razem.'),
    29: Q('C', 'Czemu kolejka z metodą poll() jest lepsza niż isEmpty() i remove()?', ['Jest krótsza', 'Nigdy nie jest pusta', 'Sprawdza i zabiera w jednym kroku', 'Działa bez wątków'], 'Gdy elementu brak, poll() zwraca null. Nie ma chwili, w której ktoś go podbierze.'),
    30: Q('B', 'Co wypisze:', ['9', '5', '14', '0'], 'Oba warunki sprawdzono dla max = 0. Późniejszy zapis nadpisał większą liczbę.', M('', 'int max = 0;\nboolean a = 5 > max;\nboolean b = 9 > max;\nif (b) max = 9;\nif (a) max = 5;\nSystem.out.println(max);')),
    31: Q('A', 'Licznik ma wartość 10. Dwa wątki robią po jednym ++. Jakie wyniki są możliwe?', ['11 lub 12', 'Tylko 12', '10, 11 lub 12', 'Dowolna liczba'], '12, gdy działają po kolei, a 11, gdy oba odczytały 10.'),
    32: Q('B', 'Licznik ma wartość 10. Jeden wątek robi ++, drugi --. Jakie wyniki są możliwe?', ['Tylko 10', '9, 10 lub 11', '10 lub 11', 'Tylko 9 lub 11'], 'Gdy oba odczytały 10, wygra ostatni zapis: 11 albo 9.'),
    33: Q('D', 'Dwa wątki po 1000 razy ++. Czy wynik może być mniejszy niż 1000?', ['Nie, to niemożliwe', 'Tak, zawsze jest mniejszy', 'Nie, Java pilnuje połowy', 'Tak, stary zapis może skasować wiele zmian'], 'Wątek, który długo stał po odczycie, zapisze bardzo starą wartość. To rzadkie, ale możliwe.'),
    34: Q('C', 'Czego brakuje: licznik wspólny, 4 wątki, value++ w bloku synchronized (new Object())?', ['Niczego', 'Słowa static', 'Jednego wspólnego obiektu blokady', 'join() w bloku'], 'Każde wejście tworzy nową blokadę, więc nikt na nikogo nie czeka.'),
    35: Q('B', 'Metoda add() jest synchronized, a get() nie. Co może pójść źle przy odczycie w trakcie pracy?', ['Nic', 'Odczyt może pokazać starą wartość', 'get() rzuci wyjątek w trakcie pracy', 'add() przestanie działać'], 'Chroń każdy dostęp do pola tą samą blokadą, także odczyt.'),
    36: Q('A', 'Które rozwiązanie jest najprostsze do liczenia parzystych liczb w dużej tablicy?', ['Każdy wątek liczy swoją część', 'Wspólny int bez ochrony', 'Jeden wątek na każdą liczbę', 'sleep() po każdym zwiększeniu'], 'Każdy ma własny wynik, a sumę robisz po join().'),
    37: Q('B', 'Czemu testy jednostkowe rzadko łapią wyścig?', ['JUnit wyłącza wątki', 'Zły układ kroków zdarza się tylko czasem', 'Testy nie mogą używać pól', 'Wyścig w testach znika zawsze i na stałe'], 'Dlatego wspólnych danych szuka się przy czytaniu kodu. Są też narzędzia, np. jcstress.'),
    38: Q('C', 'Błąd zdarza się raz na tydzień, tylko przy dużym ruchu. Co jest dobrym podejrzanym?', ['Literówka w tekście komunikatu', 'Zła wersja Javy', 'Wyścig na wspólnych danych', 'Brak komentarzy'], 'Duży ruch to więcej wątków naraz. Szukaj pól zmienianych bez ochrony.'),
    39: Q('C', 'Dodano println() i błąd zniknął. Czemu?', ['println() naprawia zmienne', 'Błąd był w konsoli', 'Zmienił się czas i układ kroków', 'println() tworzy zawsze nowy wątek'], 'println() ma w środku blokadę i spowalnia wątki. Błąd wróci po usunięciu wydruku.'),
    40: Q('D', 'Co wypisze:', ['1000', 'różnie', '0', '2000'], 'Wątki działały po kolei, bo join() jest zaraz po start().', M('static int value = 0;', 'for (int i = 0; i < 2; i++) {\n    Thread thread = new Thread(() -> {\n        for (int j = 0; j < 1000; j++) value++;\n    });\n    thread.start();\n    thread.join();\n}\nSystem.out.println(value);')),
    41: Q('C', 'if (instance == null) instance = new Config(); w wielu wątkach. Co grozi?', ['instance będzie zawsze null', 'Nic, przypisanie to jeden krok', 'Powstanie kilka obiektów', 'Kod się nie skompiluje'], 'Kilka wątków zobaczy null, zanim pierwszy zapisze obiekt.'),
    42: Q('B', 'Jak najprościej bezpiecznie utworzyć jeden wspólny obiekt?', ['Sprawdzać null dwa razy', 'static final Config INSTANCE = new Config()', 'Dodać sleep() przed if', 'Tworzyć go w każdym wątku'], 'JVM sama pilnuje, żeby pole static zostało ustawione raz.'),
    43: Q('C', 'Obiekt niezmienny (np. String lub rekord z liczbami) mają wszystkie wątki. Czy trzeba go chronić?', ['Tak, zawsze', 'Tak, gdy jest duży', 'Nie, nikt go nie zmieni', 'Nie, bo wątki go kopiują'], 'Bez zmian nie ma wyścigu. To jeden z powodów, by lubić rekordy.'),
    44: Q('C', 'Rekord Order ma pole List<String> items i dostaje zwykłą ArrayList. Czy jest bezpieczny dla wątków?', ['Tak, rekord jest niezmienny', 'Nie, rekordów nie wolno dzielić między wątki', 'Nie, zawartość listy można zmienić', 'Tak, bo lista jest prywatna'], 'W konstruktorze zrób kopię: items = List.copyOf(items).'),
    45: Q('D', 'text += "a" na wspólnym polu String w dwóch wątkach. Co może się stać?', ['Nic, String jest niezmienny', 'Napis się uszkodzi', 'Poleci wyjątek', 'Zginie część liter'], 'To też odczyt, nowy napis i zapis. Niezmienny jest obiekt, a nie pole.'),
    46: Q('D', 'Wątki dopisują do wspólnego StringBuilder. Co wybrać zamiast tego?', ['Dłuższy StringBuilder', 'String i +=', 'StringBuilder jako static', 'Własny StringBuilder w każdym wątku i połączenie na końcu'], 'Jest też StringBuffer, ale kolejność dopisków i tak byłaby przypadkowa.'),
    47: Q('B', 'AtomicInteger sum i AtomicInteger count zmieniane jeden po drugim. Czy czytający zawsze zobaczy pasującą parę?', ['Tak, oba są atomowe', 'Nie, może odczytać je między zmianami', 'Tak, jeśli czyta szybko', 'Nie, bo atomowych nie wolno czytać razem'], 'Dwie całe operacje to nie jedna całość. Parę chroni wspólna blokada.'),
    48: Q('B', 'if (counter.get() < 10) counter.incrementAndGet(); Czy licznik na pewno nie przekroczy 10?', ['Tak, to AtomicInteger', 'Nie, kilka wątków zobaczy 9', 'Tak, get() blokuje licznik', 'Nie, bo get() zmienia wartość'], 'To znowu „sprawdź, potem zrób”. Pomoże updateAndGet() z warunkiem w środku.'),
    49: Q('B', 'Który zapis bezpiecznie ogranicza licznik do 10?', ['if (c.get() < 10) c.set(c.get() + 1)', 'c.updateAndGet(v -> Math.min(v + 1, 10))', 'c.set(Math.min(c.get() + 1, 10))', 'c.get() + 1 <= 10'], 'Cała zmiana dzieje się w jednej operacji, która w razie konfliktu się powtarza.'),
    50: Q('B', 'Zwiększono priorytet jednego z wątków. Czy wyścig zniknie?', ['Tak, ten wątek zawsze będzie pierwszy', 'Nie, kroki nadal mogą się przeciąć', 'Tak, ale tylko dla int', 'Nie, bo priorytet kasuje blokady'], 'Priorytet to podpowiedź dla systemu, a nie ochrona danych.'),
    51: Q('A', 'Czy użycie puli wątków zamiast new Thread() usuwa wyścig?', ['Nie, dane nadal są wspólne', 'Tak, pula pilnuje danych', 'Tak, jeśli ma dwa wątki', 'Nie, pula zawsze psuje dane'], 'Nie liczy się sposób uruchomienia, tylko to, co zadania zmieniają.'),
    52: Q('B', 'Pula ma jeden wątek i tylko jej zadania zmieniają licznik. Czy jest wyścig?', ['Tak, zadań jest wiele, a pula jedna', 'Nie, zadania działają po kolei', 'Tak, bo to pula', 'Nie, bo licznik jest mały'], 'To prosty sposób na ochronę danych: zmienia je zawsze ten sam wątek.'),
    53: Q('B', 'Lista z IntStream.range(0, 1000).parallel().forEach(list::add) ma 987 elementów. Czemu?', ['range() pominął liczby', 'Równoległe wątki zmieniały zwykłą listę', 'Lista ma limit 987', 'forEach() pomija zera'], 'Użyj .boxed().toList(). Strumień sam bezpiecznie zbierze wyniki.'),
    54: Q('D', 'Co jest najlepszym pierwszym pytaniem przy przeglądzie kodu z wątkami?', ['Ile linii ma klasa?', 'Czy wątki mają ładne nazwy?', 'Czy użyto lambd?', 'Które dane zmienia więcej niż jeden wątek?'], 'Jeśli takich nie ma, wyścigu też nie ma. Jeśli są, sprawdź, co je chroni.'),
    55: Q('A', 'Co wypisze:', ['20', '10', '0', 'różnie'], 'Każdy wątek zapisał swoją komórkę, a suma jest liczona po join().', M('', 'int[] results = new int[2];\nThread a = new Thread(() -> results[0] = 10);\nThread b = new Thread(() -> results[1] = 10);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(results[0] + results[1]);')),
    56: Q('D', 'balance = balance - 50 zamiast balance -= 50. Czy to coś zmienia dla wątków?', ['Tak, jest bezpieczne', 'Tak, jest szybsze', 'Tak, robi mniej kroków', 'Nie, kroki są te same'], 'Oba zapisy najpierw czytają pole, a potem zapisują wynik.'),
    57: Q('B', 'Dwa wątki zmieniają dwa różne pola tego samego obiektu. Każdy swoje. Czy jest zgubiona zmiana?', ['Tak, obiekt jest wspólny', 'Nie, żadnego pola nie zmieniają oba', 'Tak, jeśli pola są typu int', 'Nie, bo obiekt się blokuje'], 'Kłopot wróci, gdy pola muszą do siebie pasować albo ktoś czyta je w trakcie.'),
    58: Q('C', 'Czemu wyścig jest groźniejszy niż wyjątek?', ['Zawsze zamyka program', 'Zajmuje więcej pamięci', 'Zapisuje złe dane po cichu', 'Nie da się go w ogóle naprawić'], 'Nikt nie dostaje sygnału, a błędna liczba trafia do bazy i raportów.'),
    59: Q('A', 'Jak bezpiecznie sprzedać bilet, gdy aplikacja działa na trzech serwerach?', ['Warunek i zmiana w jednym poleceniu bazy', 'synchronized w metodzie buy()', 'AtomicInteger w każdym serwerze', 'volatile przy polu left'], 'UPDATE ... SET left = left - 1 WHERE left > 0. Blokada w Javie działa tylko w jednym procesie.'),
    60: Q('C', 'Polecenie UPDATE bilety SET left = left - 1 WHERE id = 7 AND left > 0 zmieniło 0 wierszy. Co to znaczy?', ['Baza jest zajęta', 'Trzeba powtórzyć bez warunku', 'Biletów już nie ma', 'Wątek nie wystartował'], 'Baza sprawdziła i zmieniła razem. Pokaż klientowi, że się nie udało.'),
    61: Q('B', 'Dwie osoby edytują ten sam artykuł i zapisują. Pierwsza zmiana znika. Co to za błąd?', ['Zakleszczenie', 'Zgubiona zmiana', 'Wyciek pamięci', 'Zagłodzenie'], 'Mechanizm jest ten sam, choć odczyt i zapis dzielą minuty. Pomaga numer wersji.'),
    62: Q('C', 'Jak numer wersji (np. @Version w JPA) chroni przed zgubioną zmianą?', ['Blokuje odczyt innym', 'Przyspiesza zapis', 'Odrzuca zapis oparty na starej wersji', 'Tworzy kopię bazy'], 'Drugi zapis dostanie błąd i użytkownik może wczytać świeże dane.'),
    63: Q('D', 'Które działanie jest jednym krokiem?', ['counter++', 'balance += 10', 'list.add(x)', 'flag = true'], 'Zapis boolean, int lub odnośnika nie da się przeciąć. Inne wątki mogą jednak zobaczyć go później.'),
    64: Q('B', 'Wątek czyta zwykłe pole long, gdy inny je zapisuje. Co dopuszcza specyfikacja Javy?', ['Zawsze całą wartość', 'Połowę starej i połowę nowej', 'Wyjątek', 'Zero'], 'Na zwykłych 64-bitowych komputerach tego nie zobaczysz. volatile long daje pewność.'),
    65: Q('A', 'Który z tych kodów ma wyścig?', ['Wspólny int, dwa wątki, value += 2', 'Wspólny String, dwa wątki, tylko odczyt', 'Lokalny int w każdym wątku', 'AtomicInteger i addAndGet(2)'], 'Tylko tam wspólne dane są zmieniane bez ochrony.'),
    66: Q('D', 'Naprawiono wyścig, zamykając całą metodę z pobieraniem pliku w synchronized. Co jest wadą?', ['Kod się nie kompiluje', 'Wyścig nadal jest', 'Plik się zepsuje', 'Wątki czekają na siebie przez cały czas pobierania'], 'Chroń tylko chwilę zmiany wspólnych danych. Pobieranie niech działa poza blokiem.'),
    67: Q('D', 'Licznik odwiedzin strony może się mylić o kilka sztuk. Czy warto użyć AtomicInteger?', ['Nie, zwykły int jest dokładny', 'Nie, bo zajmie cały procesor', 'Tak, inaczej strona się nie otworzy', 'Tak, kosztuje niewiele, a wynik jest pewny'], 'Zwykły int może zgubić dużo więcej niż kilka zmian.'),
    68: Q('D', 'Co wypisze:', ['100', '-200', 'różnie', '-100'], 'Oba sprawdzenia przeszły przed wypłatami. To odegrany błąd „sprawdź, potem zrób”.', M('', 'int balance = 100;\nboolean first = balance >= 100;\nboolean second = balance >= 100;\nif (first) balance -= 100;\nif (second) balance -= 100;\nSystem.out.println(balance);')),
    69: Q('B', 'HashMap używana przez kilka wątków. Co poza zgubionymi wpisami może się zdarzyć?', ['Posortowanie kluczy', 'Zły rozmiar lub uszkodzone dane w środku', 'Zamiana w TreeMap', 'Zapis na dysk'], 'Wybierz ConcurrentHashMap. Synchronizacja samego put() nie wystarczy, jeśli inni czytają.'),
    70: Q('C', 'ConcurrentModificationException w jednym wątku. Czy to dowód wyścigu?', ['Tak, zawsze', 'Tak, bo nazwa ma „Concurrent”', 'Nie, często to usuwanie w pętli for-each', 'Nie, to błąd kompilatora'], 'Ten wyjątek zna też zwykły kod bez wątków. Użyj removeIf().'),
    71: Q('A', 'Dwa wątki, każdy ma własny obiekt Counter. Czy jest wyścig?', ['Nie, pola należą do różnych obiektów', 'Tak, klasa jest ta sama', 'Tak, metoda jest ta sama', 'Nie, ale tylko przy bardzo małych liczbach'], 'Kod może być wspólny. Liczy się to, czy wspólne są dane.'),
    72: Q('C', 'To samo co wyżej, ale pole value w Counter jest static. Co się zmieni?', ['Nic', 'Kod się nie skompiluje', 'Pole będzie wspólne i pojawi się wyścig', 'Każdy wątek dostanie kopię'], 'Pole static jest jedno na klasę, niezależnie od liczby obiektów.'),
    73: Q('A', 'Który opis pasuje do „sprawdź, potem zrób”?', ['Warunek może przestać być prawdziwy przed działaniem', 'Warunek jest sprawdzany dwa razy', 'Działanie odbywa się przed sprawdzeniem', 'Wątek sprawdza własną nazwę'], 'Tak samo jest z plikami: exists(), a potem create(). Lepiej od razu tworzyć i obsłużyć błąd.'),
    74: Q('D', 'if (!Files.exists(p)) Files.createFile(p); w dwóch programach. Co zrobić lepiej?', ['Sprawdzić dwa razy', 'Dodać synchronized', 'Poczekać sekundę', 'Od razu createFile() i obsłużyć FileAlreadyExistsException'], 'System plików sam sprawdza i tworzy w jednym kroku.'),
    75: Q('A', 'Czy synchronized w Javie ochroni plik używany przez dwa osobne programy?', ['Nie, działa tylko w jednym JVM', 'Tak, w całym systemie', 'Tak, jeśli plik jest mały', 'Nie, synchronized dotyczy tylko main'], 'Między programami służy np. FileLock, baza danych albo osobna usługa.'),
    76: Q('D', 'Co jest tańsze przy bardzo częstym liczeniu w wielu wątkach?', ['Jeden wspólny int z synchronized', 'println() przy każdej zmianie', 'Nowy wątek na każdą zmianę', 'Liczenie lokalne i jedno dodanie na końcu'], 'Im rzadziej wątki dotykają wspólnych danych, tym mniej na siebie czekają.'),
    77: Q('A', 'Wynik wyścigu to zwykle mniej niż oczekiwano. Czemu nie więcej?', ['Zmiany mogą zginąć, ale się nie podwajają', 'Java obcina duże liczby', 'Wątki odejmują sobie nawzajem', 'Procesor zaokrągla w dół'], 'Tak jest przy samym dodawaniu. Gdy część wątków odejmuje, pomyłka może iść w obie strony.'),
    78: Q('A', 'Jak wymusić zły układ kroków, żeby test zawsze pokazał błąd?', ['Zatrzymać oba wątki po odczycie przez CyclicBarrier', 'Uruchomić test w nocy', 'Dać wątkom takie same nazwy', 'Użyć jednego wątku'], 'Bariera puszcza dalej dopiero, gdy oba odczytały. Dalszy ciąg jest już pewny.'),
    79: Q('A', 'Co wypisze:', ['1', '2', '0', 'różnie'], 'Bariera zmusza oba wątki do odczytu zera, zanim któryś zapisze.', M('static int value = 0;', 'var bothRead = new java.util.concurrent.CyclicBarrier(2);\nRunnable task = () -> {\n    int temp = value;\n    try {\n        bothRead.await();\n    } catch (Exception e) { }\n    value = temp + 1;\n};\nThread a = new Thread(task);\nThread b = new Thread(task);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(value);')),
    80: Q('A', 'Dwa wątki wypisują po jednej linii i kolejność się zmienia. Czy to błąd wyścigu?', ['Nie, jeśli kolejność nie jest ważna', 'Tak, każda zmienność to błąd', 'Nie, bo println() zawsze pisze po kolei startu', 'Tak, bo zginie jedna linia'], 'Wyścig jest błędem dopiero wtedy, gdy zły układ psuje wynik.'),
    81: Q('B', 'Zadanie zwiększa licznik, a main czyta go przed join(). Licznik to AtomicInteger. Co zobaczy main?', ['Zawsze pełny wynik', 'Dowolny stan pośredni', 'Zawsze 0', 'Wyjątek'], 'Licznik nie gubi zmian, ale praca jeszcze trwa. Najpierw join().'),
    82: Q('A', 'Który kod lepiej pokazuje, że dane są chronione?', ['Prywatne pole i metody, które same dbają o blokadę', 'Publiczne pole i komentarz „uważaj”', 'Publiczne pole i sleep()', 'Pole static dostępne wszędzie'], 'Gdy pole jest prywatne, nikt nie ominie ochrony przez przypadek.'),
    83: Q('D', 'Klasa ma opis „nie jest bezpieczna dla wątków”. Co to znaczy w praktyce?', ['Nie wolno jej używać w programie z wątkami', 'Działa tylko w main', 'Tworzy wątki', 'Jednego obiektu nie wolno zmieniać z kilku wątków bez ochrony'], 'Osobny obiekt dla każdego wątku jest w porządku.'),
    84: Q('A', 'SimpleDateFormat jako wspólne pole static. Czemu daty czasem są błędne?', ['Zmienia swoje pola podczas pracy', 'Używa złej strefy czasowej na starcie', 'Działa tylko z jedną datą', 'Pola static tracą wartość'], 'Zamień go na DateTimeFormatter, który jest niezmienny.'),
    85: Q('A', 'Co wypisze:', ['3', '2', '1', 'różnie'], 'merge() zwiększa wartość jako całość, więc żadna zmiana nie ginie.', M('', 'var map = new java.util.concurrent.ConcurrentHashMap<String, Integer>();\nThread[] threads = new Thread[3];\nfor (int i = 0; i < 3; i++) {\n    threads[i] = new Thread(() -> map.merge("a", 1, Integer::sum));\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(map.get("a"));')),
    86: Q('B', 'Kliknięto „Zapłać” dwa razy i pobrano dwie opłaty. Jak temu zapobiec?', ['Przyspieszyć serwer', 'Nadać płatności numer i przyjąć go tylko raz', 'Dodać sleep() po kliknięciu', 'Użyć int zamiast long'], 'Unikalny numer w bazie odrzuci drugie żądanie, także na innym serwerze.'),
    87: Q('D', 'Co jest potrzebne, żeby powstał wyścig na danych?', ['Co najmniej 8 rdzeni', 'Pula wątków', 'Pole static', 'Wspólne dane, zmiana i brak ochrony'], 'Usuń dowolną z tych trzech rzeczy, a błąd zniknie.'),
    88: Q('C', 'Które usuwa „wspólne dane” z tej listy?', ['volatile', 'Wyższy priorytet', 'Własna kopia dla każdego wątku', 'Dłuższy sleep()'], 'Każdy wątek pracuje na swoich danych. Kopię trzeba zrobić, zanim ruszą zmiany.'),
    89: Q('A', 'Które usuwa „zmianę”?', ['Obiekt niezmienny i nowa wersja przy każdej zmianie', 'Pole private zamiast public', 'Dwa wątki zamiast czterech', 'Krótsza metoda run()'], 'Tak działa String i rekord. Zapis nowej wersji do wspólnego pola też trzeba jednak przemyśleć.'),
    90: Q('D', 'Wątek main zmienia licznik w tym samym czasie co jeden pomocnik. Czy to też wyścig?', ['Nie, main jest uprzywilejowany', 'Nie, potrzeba dwóch pomocników', 'Tak, ale tylko przed start()', 'Tak, main to zwykły wątek'], 'Liczą się wszystkie wątki, które dotykają danych.'),
    91: Q('D', 'main ustawia config przed thread.start(), a potem go nie zmienia. Czy wątek zobaczy dobrą wartość?', ['Nie, bez volatile nigdy', 'Tylko przy jednym rdzeniu procesora', 'Tylko dla String', 'Tak, start() to gwarantuje'], 'Wszystko, co zrobiono przed start(), jest widoczne w nowym wątku.'),
    92: Q('D', 'Która poprawka tylko ukrywa błąd?', ['AtomicInteger zamiast int', 'synchronized na odczycie i zapisie', 'Osobne wyniki i suma po join()', 'sleep(10) przed zapisem'], 'Zmienia czas, więc błąd może pojawić się rzadziej albo częściej. Przyczyna zostaje.'),
    93: Q('B', 'Kolega mówi: „u mnie działa, puściłem 100 razy”. Co odpowiesz?', ['To wystarczy', 'To nie dowód, sprawdźmy wspólne dane', 'Trzeba puścić 101 razy', 'Trzeba zwiększyć pamięć'], 'Serwer ma inne rdzenie i ruch. Rzadki układ kroków w końcu się trafi.'),
    94: Q('A', 'Zadania tylko dodają do listy, a main czyta ją po join() wszystkich. Co musi być bezpieczne?', ['Dodawanie, bo robią je wątki naraz', 'Odczyt w main, bo jest na samym końcu', 'Nic, bo jest join()', 'Sama zmienna, bo wskazuje listę'], 'join() porządkuje tylko koniec. W trakcie pracy wątki nadal zmieniają listę razem.'),
    95: Q('B', 'Co wypisze:', ['1', '2', '0', 'różnie'], 'synchronized puszcza jeden wątek naraz, więc każdy widzi zmianę poprzedniego.', M('static int value = 0;\n\nstatic synchronized void increment() {\n    value++;\n}', 'Thread a = new Thread(() -> increment());\nThread b = new Thread(() -> increment());\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(value);')),
    96: Q('D', 'Pole userCount zmieniają metody login() i logout(). Tylko login() jest synchronized. Czy to wystarczy?', ['Tak, jedna wystarczy', 'Tak, bo logout() odejmuje', 'Nie, trzeba usunąć słowo synchronized', 'Nie, logout() nie czeka na blokadę'], 'Wszystkie zmiany tych samych danych muszą używać tej samej blokady.'),
    97: Q('A', 'Kiedy nie warto przejmować się wyścigiem?', ['Gdy każdy wątek ma własne dane', 'Gdy cały kod ma mniej niż 10 linii', 'Gdy wątki są tylko dwa', 'Gdy program działa szybko'], 'Mała skala nie chroni. Dwa wątki i jedna linia wystarczą do błędu.'),
    98: Q('A', 'Raport sumuje saldo wszystkich kont, gdy trwa przelew. Suma jest za mała o kwotę przelewu. Czemu?', ['Odczytał konta w połowie przelewu', 'Przelew zgubił pieniądze', 'Suma jest typu int', 'Raport ma za niski priorytet'], 'Przelew to dwie zmiany. Czytający też musi widzieć je jako całość.'),
    99: Q('D', 'Który sposób naprawy wybrać najpierw, jeśli się da?', ['Jedna blokada na cały program', 'volatile wszędzie', 'Mniej wątków', 'Nie dzielić zmienianych danych'], 'Czego nie dzielisz, tego nie musisz chronić. Kod jest prostszy i szybszy.'),
    100: Q('B', 'Które zdanie jest prawdziwe?', ['Jedna linia kodu to jedna operacja', 'Dwie bezpieczne metody razem mogą być niebezpieczne', 'Wyścig zawsze kończy się wyjątkiem', 'volatile naprawia counter++'], 'Między dwiema metodami jest miejsce dla innego wątku.'),
  },
  grafiki: [
    { plik: 'q-wyniki', pytania: [31, 32, 33, 77], svg: ['warstwy', { title: 'Licznik ma 10. Jakie wyniki są możliwe?',
      alt: 'Dwa razy plus: 11 lub 12. Plus i minus: 9, 10 lub 11. Atomowo zawsze 12.',
      rows: [{ name: '++ i ++, po kolei', desc: 'drugi widzi wynik pierwszego', tag: '12', tone: 'ok' }, { name: '++ i ++, naraz', desc: 'oba odczytały 10', tag: '11', tone: 'no' }, { name: '++ i --, naraz', desc: 'oba odczytały 10, wygrywa ostatni', tag: '9 lub 11', tone: 'no' }, { name: 'AtomicInteger, 2x', desc: 'kroków nie da się przeciąć', tag: 'zawsze 12', tone: 'ok' }], note: 'Dobry wynik może się trafić także przy złym kodzie.' }] },
    { plik: 'q-dane', pytania: [13, 14, 23, 24, 25, 71, 72], svg: ['warstwy', { title: 'Czy te dane są wspólne?',
      alt: 'Zmienna lokalna int nie, różne komórki tablicy nie grożą, pole wspólnego obiektu tak, pole static tak, lista znana dwóm wątkom tak.',
      rows: [{ name: 'lokalny int', desc: 'każdy wątek ma swój', tag: 'bezpieczne', tone: 'ok' }, { name: 'results[i]', desc: 'każdy pisze do swojej komórki', tag: 'bezpieczne', tone: 'ok' }, { name: 'pole obiektu', desc: 'ten sam obiekt w dwóch wątkach', tag: 'chroń', tone: 'no' }, { name: 'pole static', desc: 'jedno na całą klasę', tag: 'chroń', tone: 'no' }, { name: 'lista', desc: 'nawet gdy zmienna jest lokalna', tag: 'chroń', tone: 'no' }], note: 'Sam odczyt niezmienianych danych nie wymaga ochrony.' }] },
    { plik: 'q-calosc', pytania: [18, 19, 28, 29, 48, 49], svg: ['warstwy', { title: 'Dwa kroki zamień na jeden',
      alt: 'get i put na merge, containsKey i put na putIfAbsent, isEmpty i remove na poll, get i increment na updateAndGet.',
      rows: [{ name: 'get() i put()', desc: 'licznik w mapie', tag: 'merge()', tone: 'net' }, { name: 'containsKey(), put()', desc: 'wstaw, jeśli brak', tag: 'putIfAbsent()', tone: 'net' }, { name: 'isEmpty(), remove()', desc: 'zabierz z kolejki', tag: 'poll()', tone: 'net' }, { name: 'if i increment', desc: 'licznik z limitem', tag: 'updateAndGet()', tone: 'net' }], note: 'Po prawej: metoda, która robi całość bez przerwy w środku.' }] },
    { plik: 'q-naprawa', pytania: [9, 17, 66, 76, 92, 99], svg: ['warstwy', { title: 'Co naprawia wyścig na liczniku?',
      alt: 'Osobne wyniki tak, AtomicInteger tak, synchronized tak, volatile nie, sleep nie.',
      rows: [{ name: 'osobne wyniki', desc: 'suma po join(), najszybciej', tag: 'naprawia', tone: 'ok' }, { name: 'AtomicInteger', desc: 'jedna liczba', tag: 'naprawia', tone: 'ok' }, { name: 'synchronized', desc: 'kilka kroków lub pól', tag: 'naprawia', tone: 'ok' }, { name: 'volatile', desc: 'nadal trzy kroki', tag: 'nie', tone: 'no' }, { name: 'sleep(), priorytet', desc: 'zmienia tylko czas', tag: 'ukrywa', tone: 'no' }], note: 'Zacznij od góry listy.' }] },
    { plik: 'q-serwery', pytania: [59, 60, 62, 75, 86], svg: ['warstwy', { title: 'Jak daleko sięga ochrona?',
      alt: 'synchronized i Atomic w jednym JVM, warunek w UPDATE i numer wersji dla wszystkich serwerów z jedną bazą.',
      rows: [{ name: 'synchronized', desc: 'wątki jednego programu', tag: 'jeden JVM', tone: 'host' }, { name: 'AtomicInteger', desc: 'wątki jednego programu', tag: 'jeden JVM', tone: 'host' }, { name: 'UPDATE ... WHERE', desc: 'warunek i zmiana w bazie', tag: 'wiele serwerów', tone: 'ok' }, { name: 'numer wersji', desc: 'zapis starej wersji odrzucony', tag: 'wiele serwerów', tone: 'ok' }], note: 'Kilka serwerów? Danych musi pilnować wspólna baza.' }] },
  ],
};
