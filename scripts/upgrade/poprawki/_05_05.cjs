// 05/05 Podstawowe metody Thread
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const SLEEP = `static void sleep(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}`;
const S = SLEEP + '\n\n';
const SINCE = `static long since(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Umiesz już uruchomić wątek. Teraz nauczysz się na niego poczekać, uśpić go, sprawdzić, czy jeszcze pracuje, i poprosić, żeby skończył wcześniej.' },
    { naglowek: 'Czym jest join() — i czym NIE jest', nowyNaglowek: 'join(): poczekaj na wątek', tekst: '`worker.join()` zatrzymuje wątek, który to wywołał, aż `worker` skończy. Samego `worker` nie uruchamia ani nie przyspiesza.\n\nDaje dwie pewności: praca jest skończona, a wszystko, co `worker` zapisał, jest już widoczne.' },
    { naglowek: 'join() jako czekanie na kuriera przed otwarciem paczki', nowyNaglowek: 'Czekanie na kuriera', tekst: '`join()` to czekanie przy drzwiach, aż kurier wróci z paczką. `join(1000)` to czekanie najwyżej sekundę: potem odchodzisz, ale kurier nadal jest w drodze. `interrupt()` to telefon do kuriera z prośbą, żeby zawrócił.' },
    { naglowek: 'Stan wątku a isAlive()', nowyNaglowek: 'Czy wątek pracuje?', tekst: '`isAlive()` odpowiada od razu, bez czekania. Śpiący wątek też jest „żywy”:', kod: `Thread worker = new Thread(() -> work());
worker.isAlive(); // false, jeszcze nie ruszył
worker.start();
worker.isAlive(); // true, dopóki nie skończy
worker.join();
worker.isAlive(); // false, skończył` },
    { naglowek: 'Nazwa wątku i Thread.currentThread()', nowyNaglowek: 'Kto wykonuje ten kod?', tekst: '`Thread.currentThread()` zwraca wątek, który właśnie wykonuje tę linię. Tak wątek może sprawdzić swoją nazwę albo ją zmienić:', kod: `Thread worker = new Thread(() -> {
    Thread me = Thread.currentThread();
    System.out.println(me.getName()); // import
}, "import");
worker.start();` },
    { naglowek: 'Praktyczny przypadek: bezpieczny odczyt wyniku po join()', nowyNaglowek: 'Praktyka: wynik po join()', tekst: 'Najpierw uruchom wszystkie wątki, potem poczekaj, a na końcu czytaj wyniki:', kod: `long[] results = new long[2];
Thread first = new Thread(() -> results[0] = sum(1, 500));
Thread second = new Thread(() -> results[1] = sum(501, 1000));
first.start();
second.start();
first.join();
second.join();
System.out.println(results[0] + results[1]); // 500500` },
    { naglowek: 'Co dzieje się przy join(limit) z upływem czasu', nowyNaglowek: 'join() z limitem czasu', tekst: '`join(1000)` wraca, gdy wątek skończy albo gdy minie sekunda. Nie mówi, co się stało, i nie zatrzymuje wątku. Sprawdź to przez `isAlive()`.\n\nOd Javy 19 jest wersja, która odpowiada wprost: `join(Duration.ofSeconds(1))` zwraca `true`, gdy wątek skończył.\n\nUwaga: `join(0)` oznacza czekanie bez limitu.', grafika: { plik: 'limit', svg: ['warstwy', { title: 'Wątek pracuje 300 ms',
      alt: 'join bez limitu czeka 300 ms, join 100 wraca po 100 a wątek działa, join 1000 wraca po 300, join 0 czeka 300.',
      rows: [{ name: 'join()', desc: 'wątek skończył', tag: '300 ms', tone: 'ok' }, { name: 'join(100)', desc: 'limit minął, wątek nadal pracuje', tag: '100 ms', tone: 'no' }, { name: 'join(1000)', desc: 'wątek skończył przed limitem', tag: '300 ms', tone: 'ok' }, { name: 'join(0)', desc: 'zero znaczy bez limitu', tag: '300 ms', tone: 'host' }], note: 'Po join z limitem zawsze sprawdź isAlive().' }] } },
    { naglowek: 'sleep() NIE zwalnia trzymanych blokad', nowyNaglowek: 'sleep(): przerwa bieżącego wątku', tekst: '`Thread.sleep(500)` usypia wątek, który wykonuje tę linię, na co najmniej 500 ms. Śpiący wątek nie zajmuje procesora.\n\nJeśli jest w bloku `synchronized`, trzyma blokadę także podczas snu. Inne wątki czekają wtedy razem z nim.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Program czeka na kilka obliczeń i składa wynik.\n- Ponawianie połączenia po krótkiej przerwie.\n- Zamykanie aplikacji: prośba o koniec i czekanie z limitem.\n- Nazwy wątków w dziennikach i śladach błędów.' },
    { naglowek: 'Pułapka: użycie wyniku wątku przed wywołaniem join()', nowyNaglowek: 'interrupt(): prośba o koniec', tekst: '`worker.interrupt()` nie zabija wątku. Ustawia znacznik, a wątek sam decyduje, co z nim zrobić:\n- gdy śpi lub czeka, dostaje od razu `InterruptedException`, a znacznik się kasuje,\n- gdy liczy, musi sam sprawdzać `Thread.currentThread().isInterrupted()`.\n\nPo złapaniu wyjątku zakończ pracę albo ustaw znacznik jeszcze raz.', grafika: { plik: 'interrupt', svg: ['warstwy', { title: 'Co zrobi worker.interrupt()?',
      alt: 'Podczas sleep lub join wyjątek od razu, w pętli z isInterrupted koniec pętli, bez sprawdzania nic, pusty catch gubi prośbę.',
      rows: [{ name: 'sleep(), join()', desc: 'InterruptedException', tag: 'od razu', tone: 'ok' }, { name: 'pętla ze znacznikiem', desc: 'while (!isInterrupted())', tag: 'po obrocie', tone: 'ok' }, { name: 'pętla bez znacznika', desc: 'wątek nie zauważy prośby', tag: 'nic', tone: 'no' }, { name: 'pusty catch', desc: 'prośba ginie i wątek pracuje dalej', tag: 'nic', tone: 'no' }], note: 'interrupt() prosi. Kończy zawsze sam wątek.' }] } },
    { naglowek: 'Odczyt wyniku bez join()', nowyNaglowek: 'Źle: wynik za wcześnie', tekst: '`start()` wraca od razu, więc `main` może wyprzedzić obliczenia:', kod: `long[] result = new long[1];
Thread worker = new Thread(() -> result[0] = sum(1, 1_000_000));
worker.start();
System.out.println(result[0]); // często 0` },
    { naglowek: 'Naprawa: join() przed odczytem wyniku', nowyNaglowek: 'Dobrze: poczekaj, z limitem', tekst: 'Gdy nie chcesz czekać bez końca, podaj limit i obsłuż spóźnienie:', kod: `worker.start();
if (worker.join(Duration.ofSeconds(2))) {
    System.out.println(result[0]);
} else {
    worker.interrupt(); // poproś o koniec
    System.out.println("za długo");
}` },
    { naglowek: 'Kiedy join(), a kiedy inne narzędzia', nowyNaglowek: 'Kiedy co wybrać?', tekst: '- Czekasz na koniec wątku: `join()`.\n- Chcesz wyniku lub masz dużo zadań: pula i `Future`.\n- Chcesz zrobić przerwę: `sleep()`.\n- Czekasz na zdarzenie z innego wątku: nie zgaduj przez `sleep()`. Służą do tego np. `CountDownLatch` i kolejki.' },
    { naglowek: 'Katalog metod: podstawowe API klasy Thread', nowyNaglowek: 'Ściąga', tekst: 'Dotyczą bieżącego wątku: `Thread.currentThread()`, `Thread.sleep()`, `Thread.interrupted()`.\n\nDotyczą wskazanego wątku: `join()`, `isAlive()`, `getState()`, `interrupt()`, `isInterrupted()`, `getName()`, `threadId()`.\n\n`Thread.interrupted()` odczytuje znacznik i go kasuje, a `isInterrupted()` tylko odczytuje.\n\nPriorytet od 1 do 10 (domyślnie 5) jest podpowiedzią dla systemu. `stop()` w nowych wersjach rzuca wyjątek.', kod: `Thread worker = new Thread(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        doOneStep();
    }
    System.out.println("sprzątam i kończę");
});
worker.start();
worker.interrupt();
worker.join();` },
    { naglowek: 'Podsumowanie', tekst: '`join()` czeka na koniec wątku i dopiero po nim czytaj wynik. Po `join(limit)` sprawdź `isAlive()`. `sleep()` usypia bieżący wątek i nie oddaje blokady. `interrupt()` to prośba, którą wątek musi obsłużyć. Nie zgaduj czasu przez `sleep()`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz wątek bez nazwy, wypisz jego domyślną nazwę, zmień ją przed startem i wypisz z wnętrza wątku.', hint: 'setName() na obiekcie, a w środku Thread.currentThread().getName().', solution: main(`Thread thread = new Thread(() -> System.out.println("w środku: " + Thread.currentThread().getName()));
System.out.println("domyślna: " + thread.getName()); // np. Thread-0
thread.setName("raport");
thread.start();
thread.join();`) },
    2: { prompt: 'Napisz metodę whoAmI(), która wypisuje nazwę i numer bieżącego wątku. Wywołaj ją z main i z nowego wątku.', hint: 'Ta sama metoda da różne wyniki, bo wykonuje ją inny wątek. Numer daje threadId().', solution: `static void whoAmI() {
    Thread me = Thread.currentThread();
    System.out.println(me.getName() + ", numer " + me.threadId());
}

` + main(`whoAmI();
Thread thread = new Thread(() -> whoAmI(), "pomocnik");
thread.start();
thread.join();`) },
    3: { prompt: 'Zmierz, ile naprawdę trwa Thread.sleep(300). Zrób to przez System.nanoTime() i sprawdź, że nie krócej niż 300 ms.', hint: 'sleep() obiecuje co najmniej podany czas. Zwykle wychodzi trochę więcej.', solution: main(`long start = System.nanoTime();
Thread.sleep(300);
double millis = (System.nanoTime() - start) / 1_000_000.0;
System.out.println("trwało " + Math.round(millis) + " ms");
System.out.println("około 300 ms: " + (millis > 295 && millis < 400));`) },
    4: { prompt: 'Wątek śpi 200 ms i wypisuje „gotowe”. Pokaż wydruk z join() i bez niego.', hint: 'Bez join() napis z main pojawi się pierwszy.', solution: S + main(`Thread first = new Thread(() -> {
    sleep(200);
    System.out.println("gotowe");
});
first.start();
System.out.println("bez join(): main jest szybszy");
first.join();

Thread second = new Thread(() -> {
    sleep(200);
    System.out.println("gotowe");
});
second.start();
second.join();
System.out.println("po join(): main czekał");`) },
    5: { prompt: 'Wątek śpi 500 ms. Poczekaj najwyżej 100 ms i sprawdź, czy skończył. Potem poczekaj do końca.', hint: 'join(100) wraca bez wyjątku. O wyniku mówi isAlive().', solution: S + main(`Thread thread = new Thread(() -> sleep(500));
thread.start();
thread.join(100);
System.out.println("nadal pracuje: " + thread.isAlive()); // true
thread.join();
System.out.println("nadal pracuje: " + thread.isAlive()); // false`) },
    6: { prompt: 'Zrób to samo przez join(Duration) z Javy 19. Wypisz zwróconą wartość dla limitu 50 ms i 2 s.', hint: 'true oznacza, że wątek skończył przed limitem.', solution: imp('time.Duration') + S + main(`Thread thread = new Thread(() -> sleep(300));
thread.start();
System.out.println(thread.join(Duration.ofMillis(50))); // false
System.out.println(thread.join(Duration.ofSeconds(2))); // true, wraca po około 250 ms`) },
    7: { prompt: 'Sprawdź isAlive() przed startem, podczas snu wątku i po join(). Wyjaśnij wynik podczas snu.', hint: 'Śpiący wątek jeszcze nie skończył, więc isAlive() daje true.', solution: S + main(`Thread thread = new Thread(() -> sleep(200));
System.out.println("przed: " + thread.isAlive()); // false
thread.start();
Thread.sleep(50);
System.out.println("śpi: " + thread.isAlive() + ", stan " + thread.getState()); // true, TIMED_WAITING
thread.join();
System.out.println("po: " + thread.isAlive()); // false`) },
    8: { prompt: 'Sprawdź domyślny priorytet trzech wątków. Potem utwórz wątek w środku wątku o priorytecie 8. Jaki dostał?', hint: 'Nowy wątek przejmuje priorytet od tego, który go tworzy.', solution: main(`for (int i = 0; i < 3; i++) System.out.println(new Thread().getPriority()); // 5
Thread parent = new Thread(() -> System.out.println("dziecko: " + new Thread().getPriority())); // 8
parent.setPriority(8);
parent.start();
parent.join();`) },
    9: { prompt: 'Ustaw priorytety stałymi MIN_PRIORITY i MAX_PRIORITY, a potem spróbuj ustawić 0 i 11.', hint: 'Zakres to 1–10. Poza nim jest IllegalArgumentException.', solution: main(`Thread low = new Thread(), high = new Thread();
low.setPriority(Thread.MIN_PRIORITY);
high.setPriority(Thread.MAX_PRIORITY);
System.out.println(low.getPriority() + " " + high.getPriority()); // 1 10
for (int priority : new int[]{0, 11}) {
    try {
        low.setPriority(priority);
    } catch (IllegalArgumentException e) {
        System.out.println("nie można ustawić " + priority);
    }
}`, '') },
    10: { prompt: 'Uruchom naraz pięć wątków Zadanie-1 do Zadanie-5. Poczekaj na wszystkie i wypisz „komplet”.', hint: 'Dwie pętle: jedna ze start(), druga z join().', solution: main(`Thread[] threads = new Thread[5];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> System.out.println(Thread.currentThread().getName()), "Zadanie-" + (i + 1));
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("komplet"); // zawsze ostatnie`) },
    11: { prompt: 'Zmierz trzy przerwy: 100, 150 i 200 ms wykonane po kolei w main, a potem w trzech wątkach. Porównaj z sumą i maksimum.', hint: 'Po kolei 450 ms, naraz około 200 ms.', solution: S + SINCE + main(`int[] times = {100, 150, 200};
long start = System.nanoTime();
for (int time : times) Thread.sleep(time);
System.out.println("po kolei: " + since(start) + " ms"); // około 450

start = System.nanoTime();
Thread[] threads = new Thread[times.length];
for (int i = 0; i < times.length; i++) {
    int time = times[i];
    threads[i] = new Thread(() -> sleep(time));
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("naraz: " + since(start) + " ms"); // około 200`) },
    12: { prompt: 'Wątek pracuje 450 ms. Pokazuj co 100 ms napis „czekam”, a gdy skończy, wypisz „koniec” bez zbędnego czekania.', hint: 'Pętla while (!thread.join(Duration.ofMillis(100))). Ostatnie join() wróci od razu po zakończeniu wątku.', solution: imp('time.Duration') + S + SINCE + main(`Thread thread = new Thread(() -> sleep(450));
long start = System.nanoTime();
thread.start();
while (!thread.join(Duration.ofMillis(100))) {
    System.out.println("czekam");
}
System.out.println("koniec, mniej niż 550 ms: " + (since(start) < 550));`) },
    13: { prompt: 'Policz 10! w wątku i odczytaj wynik po join(). Sprawdź też, co zwróci odczyt od razu po start().', hint: 'Wynik zapisz w tablicy long[1]. Przed join() może tam być jeszcze 0.', solution: S + main(`long[] result = new long[1];
Thread thread = new Thread(() -> {
    sleep(50); // udaje dłuższą pracę
    long value = 1;
    for (int i = 2; i <= 10; i++) value *= i;
    result[0] = value;
});
thread.start();
System.out.println("za wcześnie: " + result[0]); // 0
thread.join();
System.out.println("po join(): " + result[0]);   // 3628800`) },
    14: { prompt: 'Uruchom naraz pięć wątków o priorytetach 1, 3, 5, 7, 10 i zapisz kolejność zakończenia. Powtórz trzy razy.', hint: 'Kolejność zbieraj w ConcurrentLinkedQueue. Nie musi zgadzać się z priorytetem.', solution: imp('util.Queue', 'util.concurrent.ConcurrentLinkedQueue') + main(`int[] priorities = {1, 3, 5, 7, 10};
for (int round = 1; round <= 3; round++) {
    Queue<Integer> finished = new ConcurrentLinkedQueue<>();
    Thread[] threads = new Thread[priorities.length];
    for (int i = 0; i < threads.length; i++) {
        int priority = priorities[i];
        threads[i] = new Thread(() -> finished.add(priority));
        threads[i].setPriority(priority);
    }
    for (Thread thread : threads) thread.start();
    for (Thread thread : threads) thread.join();
    System.out.println("runda " + round + ": " + finished);
}
// Wysoki priorytet nie daje pierwszego miejsca.`) },
    15: { prompt: 'Wątek przechodzi przez etapy: pobieranie, liczenie, zapis. Niech zmienia swoją nazwę na nazwę etapu, a main niech ją podgląda.', hint: 'Thread.currentThread().setName(). Podglądaj w połowie każdego etapu.', solution: S + main(`Thread thread = new Thread(() -> {
    for (String step : new String[]{"pobieranie", "liczenie", "zapis"}) {
        Thread.currentThread().setName("raport-" + step);
        sleep(200);
    }
});
thread.start();
Thread.sleep(100); // środek pierwszego etapu
for (int i = 0; i < 3; i++) {
    System.out.println(thread.getName());
    Thread.sleep(200);
}
thread.join();`) },
    16: { prompt: 'Wywołaj join() dwa razy na wątku śpiącym 200 ms i zmierz oba wywołania. Co z join() na wątku, który nigdy nie wystartował?', hint: 'Na skończonym i na nieuruchomionym wątku join() wraca od razu.', solution: S + SINCE + main(`Thread thread = new Thread(() -> sleep(200));
thread.start();
long start = System.nanoTime();
thread.join();
System.out.println("pierwsze czekało: " + (since(start) >= 150)); // true
start = System.nanoTime();
thread.join();
System.out.println("drugie od razu: " + (since(start) < 50));     // true
start = System.nanoTime();
new Thread(() -> sleep(200)).join(); // zapomniany start()
System.out.println("bez startu od razu: " + (since(start) < 50)); // true`) },
    17: { prompt: 'Wątek ma spać 5 sekund. Obudź go po 100 ms przez interrupt() i zmierz czas. Wypisz znacznik przerwania w bloku catch.', hint: 'Wyjątek kasuje znacznik, więc isInterrupted() da false.', solution: SINCE + main(`Thread thread = new Thread(() -> {
    try {
        Thread.sleep(5000);
    } catch (InterruptedException e) {
        System.out.println("obudzony, znacznik: " + Thread.currentThread().isInterrupted()); // false
    }
});
long start = System.nanoTime();
thread.start();
Thread.sleep(100);
thread.interrupt();
thread.join();
System.out.println("szybciej niż 1 s: " + (since(start) < 1000)); // true`) },
    18: { prompt: 'Jedno zadanie działa inaczej zależnie od nazwy wątku: „IO-” wypisuje czekanie, „CPU-” liczenie. Zrób to, a potem lepiej: przekaż rodzaj w parametrze.', hint: 'Nazwa służy ludziom. Działanie programu nie powinno od niej zależeć.', solution: `static void byName() {
    String name = Thread.currentThread().getName();
    System.out.println(name + (name.startsWith("IO-") ? ": czekam" : ": liczę"));
}

enum Kind { IO, CPU }

static Runnable task(Kind kind) {
    return () -> System.out.println(kind + (kind == Kind.IO ? ": czekam" : ": liczę"));
}

static void run(Runnable task, String name) throws InterruptedException {
    Thread thread = new Thread(task, name);
    thread.start();
    thread.join();
}

` + main(`run(() -> byName(), "IO-1");
run(() -> byName(), "CPU-1");
run(task(Kind.IO), "dowolna");  // zmiana nazwy niczego nie zepsuje
run(task(Kind.CPU), "dowolna");`) },
    19: { prompt: 'Trzy wątki pracują 100, 500 i 1000 ms. Masz na wszystkie razem 300 ms. Wypisz, kto zdążył. Czemu join(300) na każdym po kolei to nie to samo?', hint: 'Zapisz chwilę końca i za każdym razem licz, ile czasu zostało. Inaczej limity się sumują.', solution: S + main(`int[] times = {100, 500, 1000};
Thread[] threads = new Thread[times.length];
for (int i = 0; i < times.length; i++) {
    int time = times[i];
    threads[i] = new Thread(() -> sleep(time), time + " ms");
    threads[i].start();
}
long deadline = System.nanoTime() + 300_000_000L;
for (Thread thread : threads) {
    long left = (deadline - System.nanoTime()) / 1_000_000;
    if (left > 0) thread.join(left); // join(0) czekałoby bez końca
    System.out.println(thread.getName() + " zdążył: " + !thread.isAlive()); // true, false, false
}
for (Thread thread : threads) thread.join();`) },
    20: { prompt: 'Uruchom cztery wątki i napisz metodę report(), która zwraca tabelę: nazwa, priorytet, stan. Wypisz ją w trakcie i po zakończeniu.', hint: 'String.format("%-10s %3d %s%n", ...) wyrówna kolumny.', solution: S + `static String report(Thread[] threads) {
    StringBuilder text = new StringBuilder();
    for (Thread thread : threads) {
        text.append(String.format("%-8s %3d %s%n", thread.getName(), thread.getPriority(), thread.getState()));
    }
    return text.toString();
}

` + main(`Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> sleep(300), "robot-" + (i + 1));
    threads[i].setPriority(i + 3);
    threads[i].start();
}
Thread.sleep(100);
System.out.print(report(threads)); // TIMED_WAITING, bo śpią
for (Thread thread : threads) thread.join();
System.out.print(report(threads)); // TERMINATED`) },
    21: { prompt: 'Pięć wątków pracuje 100–500 ms. Co 100 ms wypisuj, ile jeszcze działa, aż do zera.', hint: 'Policz isAlive() strumieniem. Zacznij podgląd po 50 ms, wtedy liczby wyjdą równo.', solution: imp('util.ArrayList', 'util.List') + S + `static long alive(List<Thread> threads) {
    return threads.stream().filter(Thread::isAlive).count();
}

` + main(`List<Thread> threads = new ArrayList<>();
for (int i = 1; i <= 5; i++) {
    long time = i * 100;
    threads.add(new Thread(() -> sleep(time)));
}
for (Thread thread : threads) thread.start();
Thread.sleep(50);
long left;
while ((left = alive(threads)) > 0) {
    System.out.println("działa: " + left); // zwykle 5, 4, 3, 2, 1
    Thread.sleep(100);
}
System.out.println("wszystkie skończyły");`) },
    22: { prompt: 'Zmierz 20 razy Thread.sleep(10). Podaj najkrótszy, najdłuższy i średni czas. Czy sleep() nadaje się do odmierzania dokładnego rytmu?', hint: 'LongSummaryStatistics na mikrosekundach. Błędy się sumują, więc do rytmu służy ScheduledExecutorService.', solution: imp('util.LongSummaryStatistics') + main(`LongSummaryStatistics stats = new LongSummaryStatistics();
for (int i = 0; i < 20; i++) {
    long start = System.nanoTime();
    Thread.sleep(10);
    stats.accept((System.nanoTime() - start) / 1000);
}
System.out.println("min " + stats.getMin() + " µs, max " + stats.getMax() + " µs, średnio " + Math.round(stats.getAverage()) + " µs");
System.out.println("razem zamiast 200 ms: " + stats.getSum() / 1000 + " ms");`) },
    23: { prompt: 'Wątek liczy w pętli bez żadnego sleep(). Zatrzymaj go po 50 ms przez interrupt(). Potem dodaj w pętli sleep() i zatrzymaj go równie poprawnie.', hint: 'Pierwsza wersja sprawdza isInterrupted(). W drugiej po wyjątku trzeba wyjść z pętli.', solution: main(`Thread counting = new Thread(() -> {
    long steps = 0;
    while (!Thread.currentThread().isInterrupted()) steps++;
    System.out.println("licząca skończyła, zrobiła coś: " + (steps > 0));
});
Thread sleeping = new Thread(() -> {
    while (true) {
        try {
            Thread.sleep(10);
        } catch (InterruptedException e) {
            break; // znacznik skasowany, więc wychodzimy tutaj
        }
    }
    System.out.println("śpiąca skończyła");
});
for (Thread thread : new Thread[]{counting, sleeping}) {
    thread.start();
    Thread.sleep(50);
    thread.interrupt();
    thread.join();
}`) },
    24: { prompt: 'Pokaż błąd z pustym catch: pętla ma działać do przerwania, ale prośba ginie. Policz, ile obrotów zrobi, choć przerwiesz ją w pierwszym, a potem napraw kod.', hint: 'W złej wersji ogranicz pętlę do 5 obrotów, żeby program się skończył.', solution: `static int loop(boolean fixed) {
    int rounds = 0;
    while (!Thread.currentThread().isInterrupted() && rounds < 5) {
        rounds++; // każdy obrót to 100 ms snu
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            if (fixed) Thread.currentThread().interrupt(); // przywróć znacznik
        }
    }
    return rounds;
}

static int roundsAfterInterrupt(boolean fixed) throws InterruptedException {
    int[] rounds = new int[1];
    Thread thread = new Thread(() -> rounds[0] = loop(fixed));
    thread.start();
    Thread.sleep(50); // niech zacznie pierwszy obrót
    thread.interrupt();
    thread.join();
    return rounds[0];
}

` + main(`System.out.println("pusty catch: " + roundsAfterInterrupt(false) + " obrotów"); // 5, prośba zginęła
System.out.println("poprawnie: " + roundsAfterInterrupt(true) + " obrót");`) },
    25: { prompt: 'Uruchom cztery zadania o czasach 300, 100, 400 i 200 ms. Wypisuj ich nazwy od razu, gdy się kończą, a nie w kolejności uruchomienia.', hint: 'Zadanie po pracy wkłada swoją nazwę do LinkedBlockingQueue, a main czeka na take().', solution: imp('util.concurrent.BlockingQueue', 'util.concurrent.LinkedBlockingQueue') + S + main(`int[] times = {300, 100, 400, 200};
BlockingQueue<String> finished = new LinkedBlockingQueue<>();
for (int time : times) {
    new Thread(() -> {
        sleep(time);
        finished.add(time + " ms");
    }).start();
}
for (int i = 0; i < times.length; i++) {
    System.out.println("skończyło: " + finished.take()); // zwykle 100, 200, 300, 400
}
// join() w kolejności uruchomienia pokazałby 300 jako pierwsze.`) },
    26: { prompt: 'Napisz waitFor(mapa, nazwa, limit), która zwraca true, gdy wątek o tej nazwie skończył w limicie. Dla nieznanej nazwy rzuć wyjątek.', hint: 'Mapa nazwa → Thread. Skorzystaj z join(Duration).', solution: imp('time.Duration', 'util.Map') + S + `static boolean waitFor(Map<String, Thread> threads, String name, Duration limit) throws InterruptedException {
    Thread thread = threads.get(name);
    if (thread == null) throw new IllegalArgumentException("nie ma wątku: " + name);
    return thread.join(limit);
}

` + main(`Map<String, Thread> threads = Map.of("szybki", new Thread(() -> sleep(50)), "wolny", new Thread(() -> sleep(600)));
for (Thread thread : threads.values()) thread.start();
System.out.println(waitFor(threads, "szybki", Duration.ofMillis(300))); // true
System.out.println(waitFor(threads, "wolny", Duration.ofMillis(100)));  // false
try {
    waitFor(threads, "obcy", Duration.ofMillis(10));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`) },
    27: { prompt: 'Wyślij pięć wiadomości z przerwą 50 ms między nimi. Ile jest przerw? Zmierz czas i sprawdź.', hint: 'Przerw jest o jedną mniej niż wiadomości. Nie śpij po ostatniej.', solution: SINCE + main(`long start = System.nanoTime();
for (int i = 1; i <= 5; i++) {
    if (i > 1) Thread.sleep(50); // przerwa przed drugą i kolejnymi
    System.out.println("wiadomość " + i);
}
long time = since(start);
System.out.println("około 200 ms, a nie 250: " + (time >= 195 && time < 245));`) },
    28: { prompt: 'Pokaż, że sleep() w bloku synchronized nie oddaje blokady. Jeden wątek śpi w bloku 200 ms, a main mierzy, ile czeka na wejście.', hint: 'Oba używają tego samego obiektu lock. Przenieś sleep() poza blok i zmierz jeszcze raz.', solution: S + `static final Object LOCK = new Object();

static long waitingTime(boolean sleepInside) throws InterruptedException {
    Thread thread = new Thread(() -> {
        synchronized (LOCK) {
            if (sleepInside) sleep(200);
        }
        if (!sleepInside) sleep(200);
    });
    thread.start();
    Thread.sleep(50); // niech wątek wejdzie do bloku pierwszy
    long start = System.nanoTime();
    synchronized (LOCK) {
        long millis = (System.nanoTime() - start) / 1_000_000;
        return millis;
    }
}

` + main(`System.out.println("sleep w bloku, długie czekanie: " + (waitingTime(true) >= 100)); // true
System.out.println("sleep poza blokiem, krótkie:   " + (waitingTime(false) < 50));   // true`) },
    29: { prompt: 'Wątek A czeka przez join() na wątek B. Przerwij A. Kto dostanie wyjątek i co z B?', hint: 'InterruptedException dostaje ten, kto czeka. B pracuje dalej, dopóki sam nie zostanie poproszony o koniec.', solution: S + main(`Thread b = new Thread(() -> sleep(3000), "B");
Thread a = new Thread(() -> {
    try {
        b.join();
    } catch (InterruptedException e) {
        System.out.println("A przestał czekać, B pracuje: " + b.isAlive()); // true
    }
}, "A");
b.start();
a.start();
Thread.sleep(100);
a.interrupt();
a.join();
b.interrupt(); // osobna prośba dla B
b.join();
System.out.println("B pracuje: " + b.isAlive()); // false`) },
    30: { prompt: 'Zamknij program porządnie: poproś trzy wątki o koniec, poczekaj na nie łącznie najwyżej sekundę i wypisz te, które nie posłuchały.', hint: 'Najpierw interrupt() dla wszystkich, potem join() ze wspólnym terminem. Upartego ustaw jako daemon, żeby nie zatrzymał JVM.', solution: imp('util.ArrayList', 'util.List') + `static void polite() {
    while (!Thread.currentThread().isInterrupted()) {
        try {
            Thread.sleep(50);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

static void stubborn() {
    while (true) {
        try {
            Thread.sleep(50);
        } catch (InterruptedException e) {
            // zła obsługa: prośba ginie
        }
    }
}

static List<String> shutdown(List<Thread> threads, long limitMillis) throws InterruptedException {
    for (Thread thread : threads) thread.interrupt();
    long deadline = System.nanoTime() + limitMillis * 1_000_000;
    List<String> left = new ArrayList<>();
    for (Thread thread : threads) {
        long millis = (deadline - System.nanoTime()) / 1_000_000;
        if (millis > 0) thread.join(millis);
        if (thread.isAlive()) left.add(thread.getName());
    }
    return left;
}

` + main(`List<Thread> threads = List.of(
        new Thread(() -> polite(), "poczta"),
        new Thread(() -> stubborn(), "uparty"),
        new Thread(() -> polite(), "raport"));
for (Thread thread : threads) {
    thread.setDaemon(true); // uparty nie zablokuje końca programu
    thread.start();
}
Thread.sleep(100);
System.out.println("nie skończyły: " + shutdown(threads, 1000)); // [uparty]`) },
  },
  quiz: {
    1: Q('B', 'Co zrobi main po wywołaniu worker.join()?', ['Uruchomi worker', 'Poczeka, aż worker skończy', 'Zatrzyma worker', 'Zamieni się z nim miejscami'], 'Czeka ten, kto wywołał join(). Worker pracuje w tym czasie normalnie.'),
    2: Q('D', 'Która metoda zwraca wątek wykonujący bieżącą linię?', ['Thread.getName()', 'this.getThread()', 'Thread.main()', 'Thread.currentThread()'], 'W main() zwróci wątek main, a w zadaniu ten, który je wykonuje.'),
    3: Q('A', 'Kogo usypia Thread.sleep(500)?', ['Wątek, który wykonuje tę linię', 'Wszystkie wątki', 'Ostatnio uruchomiony wątek', 'Zawsze wątek main, nawet z innego wątku'], 'Pozostałe wątki pracują dalej, a rdzeń jest wolny dla innych.'),
    4: Q('C', 'Jaki wyjątek trzeba obsłużyć przy Thread.sleep()?', ['IOException', 'TimeoutException', 'InterruptedException', 'Żaden'], 'Poleci, gdy ktoś poprosi śpiący wątek o koniec przez interrupt().'),
    5: Q('B', 'Wątek śpi wewnątrz bloku synchronized. Co z blokadą?', ['Oddaje ją na czas swojego snu', 'Trzyma ją przez cały sen', 'Oddaje ją po sekundzie', 'Blokada się psuje'], 'Inne wątki stoją wtedy przed blokiem. Przenieś sleep() poza blok.'),
    6: Q('C', 'Co daje pewność, że wynik zapisany przez wątek jest gotowy i widoczny?', ['sleep(1000) w main', 'Wysoki priorytet wątku', 'join() przed odczytem', 'Nazwa wątku'], 'sleep() tylko zgaduje, ile potrwa praca. join() czeka dokładnie do końca.'),
    7: Q('A', 'Minął limit w worker.join(100), a worker nadal pracuje. Co się stanie?', ['join() po prostu wróci', 'Poleci TimeoutException', 'Worker zostanie zatrzymany', 'main zacznie od nowa'], 'Nie dostaniesz żadnego sygnału. Sprawdź isAlive().'),
    8: Q('B', 'Jak po join(100) sprawdzić, czy wątek skończył?', ['Wywołać start()', 'Sprawdzić, czy isAlive() daje false', 'Porównać nazwę z null', 'Sprawdzić priorytet'], 'Od Javy 19 możesz użyć join(Duration), które samo zwraca true albo false.'),
    9: Q('D', 'Co zwraca isAlive() przed start()?', ['true', 'null', 'Wyjątek', 'false'], 'Obiekt już jest, ale wątek jeszcze nie działa.'),
    10: Q('C', 'Jaki priorytet ma nowy wątek utworzony w main?', ['1', '10', '5', '0'], 'Przejmuje go od wątku, który go tworzy. Main ma domyślnie 5.'),
    11: Q('B', 'Wątek A ma priorytet 10, a B priorytet 1. Kto skończy pierwszy?', ['Zawsze A', 'Nie wiadomo', 'Zawsze B', 'Skończą równo'], 'Priorytet to podpowiedź. Na wielu rdzeniach i tak działają naraz.'),
    12: Q('D', 'setPriority(11). Co się stanie?', ['Ustawi się 10', 'Ustawi się 11', 'Nic', 'Poleci IllegalArgumentException'], 'Dozwolony zakres to 1–10. Tę samą odpowiedź dostaniesz dla 0.'),
    13: Q('D', 'Czy wątek może zmienić własną nazwę w trakcie pracy?', ['Nie, nazwa jest stała', 'Tak, ale tylko raz', 'Nie, robi to tylko main', 'Tak, przez currentThread().setName()'], 'Przydaje się, by pokazać w dzienniku bieżący etap pracy.'),
    14: Q('D', 'Wywołujesz join() na wątku, który już skończył. Co się stanie?', ['Poleci wyjątek', 'main zawiśnie', 'Wątek ruszy ponownie', 'join() wróci od razu'], 'Dlatego kolejność wywołań join() na kilku wątkach nie ma znaczenia.'),
    15: Q('A', 'Co wypisze:', ['true false', 'true true', 'false false', 'false true'], 'Po 50 ms wątek jeszcze śpi, a śpiący wątek jest żywy. Po join() już nie.', M(SLEEP, 'Thread thread = new Thread(() -> sleep(500));\nthread.start();\nthread.join(50);\nboolean first = thread.isAlive();\nthread.join();\nSystem.out.println(first + " " + thread.isAlive());')),
    16: Q('D', 'Co oznacza worker.join(0)?', ['Nie czekaj wcale', 'Czekaj 0 sekund i rzuć wyjątek', 'Zatrzymaj wątek od razu', 'Czekaj bez limitu'], 'Uważaj, gdy limit liczysz: jeśli wyjdzie 0, program może czekać bez końca.'),
    17: Q('D', 'Co robi worker.interrupt()?', ['Natychmiast zabija ten wątek', 'Usypia wątek', 'Zamyka cały program', 'Prosi wątek o zakończenie'], 'Ustawia znacznik albo budzi wątek wyjątkiem. Kończy sam wątek.'),
    18: Q('A', 'Wątek śpi i dostaje interrupt(). Co się stanie?', ['sleep() rzuci InterruptedException', 'Dośpi do końca i skończy', 'Zacznie spać od nowa', 'Zniknie bez śladu'], 'Dzięki temu nie trzeba czekać na koniec długiej przerwy.'),
    19: Q('C', 'Wątek liczy w pętli bez sleep() i dostaje interrupt(). Pętla nie sprawdza znacznika. Co się stanie?', ['Pętla sama się przerwie przy interrupt()', 'Poleci wyjątek', 'Nic, będzie liczyć dalej', 'Program sam się zamknie'], 'Dodaj do warunku: !Thread.currentThread().isInterrupted().'),
    20: Q('A', 'Co wypisze:', ['false', 'true', 'null', 'nic'], 'sleep() rzuca wyjątek i kasuje znacznik. Dlatego w catch często ustawia się go ponownie.', M('', 'Thread.currentThread().interrupt();\ntry {\n    Thread.sleep(1000);\n} catch (InterruptedException e) {\n    System.out.println(Thread.currentThread().isInterrupted());\n}')),
    21: Q('C', 'Czym różni się Thread.interrupted() od isInterrupted()?', ['Niczym', 'Pierwsza zabija wątek', 'Pierwsza kasuje znacznik po odczycie', 'Druga działa tylko w main'], 'isInterrupted() tylko patrzy. Do warunku pętli zwykle chcesz właśnie jej.'),
    22: Q('B', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'Pierwsze wywołanie odczytało i skasowało znacznik, więc drugie go już nie widzi.', M('', 'Thread.currentThread().interrupt();\nboolean first = Thread.interrupted();\nboolean second = Thread.interrupted();\nSystem.out.println(first + " " + second);')),
    23: Q('B', 'W pętli while (!isInterrupted()) jest sleep() z pustym catch. Czemu wątek nie kończy po interrupt()?', ['Pętla jest za szybka', 'Wyjątek skasował znacznik', 'interrupt() działa tylko raz dziennie', 'sleep() blokuje znacznik na stałe'], 'W catch wyjdź z pętli albo wywołaj Thread.currentThread().interrupt().'),
    24: Q('A', 'A czeka przez b.join(). Ktoś wywołuje a.interrupt(). Kto dostanie wyjątek?', ['A, bo to on czeka', 'B, bo na niego czekano', 'Oba wątki', 'Wątek main'], 'B o niczym nie wie i pracuje dalej. Trzeba go poprosić osobno.'),
    25: Q('A', 'Trzy wątki trwają 1, 2 i 3 s, ruszyły razem. Wywołujesz join() na każdym po kolei. Ile to potrwa?', ['3 s', '6 s', '1 s', '2 s'], 'Czekania się nakładają, więc liczy się najdłuższy.'),
    26: Q('B', 'Te same wątki, ale join(1000) na każdym po kolei. Najwyżej ile możesz czekać?', ['1 s', '3 s', '0 s', '6 s'], 'Każde join() ma własny limit i one się sumują. Dla wspólnego limitu licz czas do ustalonej chwili.'),
    27: Q('A', 'Test robi worker.start(), Thread.sleep(200) i sprawdza wynik. Co jest nie tak?', ['Na wolnym komputerze 200 ms może nie wystarczyć', 'sleep() nie działa w testach', 'Wątek nie ruszy bez join()', 'Test trwa za krótko, by się policzył'], 'join() z limitem czeka tylko tyle, ile trzeba, i nie zgaduje.'),
    28: Q('C', 'Ile trwa Thread.sleep(100)?', ['Dokładnie 100 ms', 'Najwyżej 100 ms, czasem trochę krócej', 'Około 100 ms, zwykle trochę dłużej', 'Zależy od liczby wątków w kodzie'], 'System budzi wątek, gdy ma na to czas. Do dokładnego rytmu są inne narzędzia.'),
    29: Q('D', 'Thread.sleep(-1). Co się stanie?', ['Nic', 'Sen bez końca', 'Sen 1 ms', 'IllegalArgumentException'], 'Może się zdarzyć, gdy czas przerwy obliczasz. Sprawdź, czy wyszła liczba dodatnia.'),
    30: Q('C', 'worker.sleep(1000) wywołane w main. Kto zaśnie?', ['worker', 'Oba', 'main', 'Nikt'], 'sleep() jest static, więc zawsze dotyczy bieżącego wątku. Pisz Thread.sleep().'),
    31: Q('B', 'Jak czytelnie zapisać przerwę dwóch minut?', ['Thread.sleep(2)', 'Thread.sleep(Duration.ofMinutes(2))', 'Thread.sleep("2 min")', 'Thread.sleep(2, 0)'], 'Od Javy 19 sleep() przyjmuje Duration. Liczba oznacza milisekundy, więc 2 to prawie nic.'),
    32: Q('B', 'Zapomniałeś o start() i wywołujesz worker.join(). Co się stanie?', ['Program zawiśnie', 'join() wróci od razu', 'join() uruchomi wątek', 'Kod się nie skompiluje'], 'Błąd jest cichy: praca się nie wykonała. Wersja join(Duration) rzuci w tym przypadku wyjątek.'),
    33: Q('C', 'Wątek main wywołuje Thread.currentThread().join(). Co się stanie?', ['Nic', 'Poleci wyjątek', 'Będzie czekać na siebie bez końca', 'Program się zamknie'], 'main czeka, aż skończy main. Pomoże dopiero interrupt() z innego wątku.'),
    34: Q('D', 'Która metoda pokaże dokładniej niż isAlive(), co robi wątek?', ['getName()', 'getPriority()', 'threadId()', 'getState()'], 'Zwraca np. RUNNABLE, TIMED_WAITING albo TERMINATED. Opisze je następna lekcja.'),
    35: Q('B', 'Wątek wykonuje sleep(1000). Jaki ma stan?', ['TERMINATED', 'TIMED_WAITING', 'NEW', 'RUNNABLE'], 'Czeka z ustalonym limitem czasu. Przy join() bez limitu byłoby WAITING.'),
    36: Q('D', 'Czemu nie używać worker.stop()?', ['Jest wolna', 'Działa tylko na main', 'Wymaga hasła', 'W nowych wersjach Javy rzuca wyjątek'], 'Dawniej przerywała wątek w pół kroku i psuła dane. Zamiast tego jest interrupt().'),
    37: Q('A', 'Co wypisze:', ['BA', 'AB', 'A', 'B'], 'Main czeka na wątek, zanim wypisze A.', M('', 'Thread thread = new Thread(() -> System.out.print("B"));\nthread.start();\nthread.join();\nSystem.out.print("A");')),
    38: Q('C', 'Program ponawia połączenie po błędzie. Czemu między próbami jest sleep()?', ['Bo tego wymaga Java', 'Żeby wątek zmienił nazwę', 'Żeby serwer miał czas wrócić do działania', 'Żeby zwiększyć priorytet'], 'Często każda przerwa jest dwa razy dłuższa od poprzedniej: 1, 2, 4 sekundy.'),
    39: Q('D', 'while (!done) { Thread.sleep(10); } — co jest słabością takiego czekania?', ['Kod się nie skompiluje', 'Zajmuje cały procesor', 'Zatrzymuje inne wątki', 'Budzi się na próżno i reaguje z opóźnieniem'], 'Lepiej czekać na zdarzenie przez join(), CountDownLatch albo kolejkę.'),
    40: Q('C', 'while (worker.isAlive()) {} w main. Co jest nie tak?', ['Pętla skończy się za wcześnie', 'worker się zatrzyma', 'Zajmuje cały rdzeń na samo sprawdzanie', 'isAlive() rzuci wyjątek'], 'worker.join() robi to samo, nie używając procesora.'),
    41: Q('C', 'Metoda ma throws InterruptedException. Kiedy to dobry wybór zamiast catch?', ['Nigdy', 'Tylko w run()', 'Gdy decyzję może podjąć kod wywołujący', 'Gdy metoda nic nie robi'], 'Tak jest najprościej w zwykłych metodach. W run() się nie da, bo nie ma tam throws.'),
    42: Q('A', 'Który blok catch dobrze obsługuje przerwanie w zadaniu?', ['Thread.currentThread().interrupt(); return;', 'e.getMessage();', '// nic się nie stało', 'Thread.sleep(1000);'], 'Zadanie się kończy, a wywołujący nadal widzi, że była prośba.'),
    43: Q('D', 'Wątek zapisuje plik i dostaje interrupt(). Co powinien zrobić?', ['Zostawić plik w połowie', 'Zawsze zignorować prośbę', 'Uruchomić się ponownie', 'Dokończyć lub cofnąć zapis i wyjść'], 'To zaleta prośby zamiast zabijania: wątek może zostawić po sobie porządek.'),
    44: Q('B', 'Pętla przetwarza milion plików. Gdzie sprawdzać isInterrupted()?', ['Raz, tuż przed pętlą', 'W każdym obrocie pętli', 'Po zakończeniu pętli', 'W konstruktorze'], 'Reakcja przyjdzie po bieżącym pliku. Samo sprawdzenie prawie nic nie kosztuje.'),
    45: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Wątek miał spać 300 ms, a join(Duration) czekał tylko 20 ms.', M(SLEEP, 'Thread thread = new Thread(() -> sleep(300));\nthread.start();\nSystem.out.println(thread.join(java.time.Duration.ofMillis(20)));')),
    46: Q('A', 'Czemu w dzienniku warto mieć nazwę wątku?', ['Widać, które linie należą do jednego zadania', 'Dziennik zapisuje się szybciej i zajmuje mniej', 'Wątek nie może wtedy rzucić wyjątku', 'Bez niej plik dziennika nie powstanie'], 'Linie z wielu wątków są wymieszane. Po nazwie da się je rozdzielić.'),
    47: Q('A', 'Co różni nazwę wątku od threadId()?', ['Nazwy mogą się powtarzać, numer nie', 'Numer można zmienić, a nazwy już nie', 'Nazwę ma tylko wątek main', 'Numer jest losowany co sekundę'], 'Do rozróżniania w kodzie użyj numeru, a dla ludzi nazwy.'),
    48: Q('B', 'Zmierzyłeś czas od start() do końca join(). Co dokładnie zmierzyłeś?', ['Tylko czas samego join()', 'Uruchomienie wątku i całą jego pracę', 'Czas działania procesora', 'Czas kompilacji'], 'Jeśli wątek czekał na rdzeń lub sieć, to też jest w wyniku.'),
    49: Q('B', 'main robi: start(), 2 s własnej pracy, join(). Wątek pracuje 3 s. Ile potrwa samo join()?', ['3 s', 'Około 1 s', '5 s', '0 s'], 'Przez dwie sekundy pracowali równocześnie. Zostaje reszta pracy wątku.'),
    50: Q('A', 'main robi: start(), 5 s własnej pracy, join(). Wątek pracuje 3 s. Ile potrwa join()?', ['Prawie nic', '3 s', '2 s', '8 s'], 'Wątek dawno skończył, więc join() wraca od razu.'),
    51: Q('B', 'Czy worker.join() łapie wyjątek, którym skończył się worker?', ['Tak, rzuca go dalej', 'Nie, wraca normalnie', 'Tak, jako InterruptedException', 'Nie, wtedy czeka bez końca'], 'O błędzie dowiesz się z handlera, z pola zadania albo z Future.'),
    52: Q('A', 'Zamykasz aplikację. Jaka kolejność jest dobra dla wielu wątków?', ['interrupt() dla wszystkich, potem join() z limitem', 'join() dla wszystkich, potem interrupt()', 'stop() dla wszystkich, potem sleep()', 'System.exit(), potem interrupt()'], 'Wszystkie kończą wtedy naraz. Wątek, który nie posłucha, nie zatrzyma cię na zawsze.'),
    53: Q('D', 'interrupt() wywołany na wątku, który akurat nie śpi. Potem wątek dochodzi do sleep(). Co się stanie?', ['Zaśnie normalnie na cały czas', 'Znacznik dawno zniknął', 'Zaśnie na połowę czasu', 'sleep() od razu rzuci wyjątek'], 'Znacznik czeka, więc prośba nie zginie, nawet gdy przyszła wcześniej.'),
    54: Q('C', 'Co zwraca Thread.currentThread().getName() w lambdzie wykonanej przez run() z main?', ['Nazwę lambdy', 'Thread-0', 'main', 'null'], 'Liczy się, kto wykonuje kod. run() nie tworzy nowego wątku.'),
    55: Q('D', 'Chcesz, żeby wątek powtarzał coś co 5 s aż do zamknięcia programu. Co wybierzesz?', ['5000 wątków', 'join(5000) na sobie', 'setPriority(5)', 'ScheduledExecutorService'], 'Pętla ze sleep() też zadziała, ale sam musisz obsłużyć przerwanie, błędy i opóźnienia.'),
    56: Q('A', 'Wątek z oknem programu wykonuje Thread.sleep(5000). Co zobaczy użytkownik?', ['Okno zamarznie na 5 sekund', 'Nic, sen dotyczy tylko tła', 'Okno się zamknie', 'Okno będzie działać szybciej'], 'Ten wątek obsługuje kliknięcia i rysowanie. Czekanie przenieś do innego wątku.'),
    57: Q('C', 'worker.join() w wątku okna programu. Czemu to zły pomysł?', ['join() działa tylko w main', 'worker przejmie okno', 'Okno nie zareaguje, dopóki worker nie skończy', 'worker się zatrzyma'], 'Niech worker po skończeniu sam przekaże wynik oknu.'),
    58: Q('A', 'Co wypisze:', ['TERMINATED', 'NEW', 'RUNNABLE', 'WAITING'], 'Po join() wątek na pewno się zakończył.', M('', 'Thread thread = new Thread(() -> {});\nthread.start();\nthread.join();\nSystem.out.println(thread.getState());')),
    59: Q('D', 'Dwa wątki wywołują sleep(100) naraz. Ile potrwa, aż oba się obudzą?', ['200 ms', '50 ms', 'Zależy od rdzeni: 100 lub 200 ms', 'Około 100 ms'], 'Śpią równocześnie i żaden nie potrzebuje rdzenia.'),
    60: Q('A', 'Dwa wątki po kolei wchodzą do tego samego bloku synchronized i śpią w nim 100 ms. Ile to potrwa?', ['Około 200 ms', 'Około 100 ms', 'Około 50 ms', '0 ms'], 'Drugi nie wejdzie, dopóki pierwszy śpi z blokadą.'),
    61: Q('B', 'Który zapis czeka na wątek najwyżej 2 sekundy?', ['worker.join(2)', 'worker.join(2000)', 'Thread.sleep(2000)', 'worker.wait(2)'], 'Czas podaje się w milisekundach. sleep() czekałby pełne 2 sekundy, nawet gdyby wątek skończył wcześniej.'),
    62: Q('D', 'Po limicie wątek nadal pracuje, a wynik jest już niepotrzebny. Co zrobić?', ['Ustawić zmienną na null', 'Wywołać start()', 'Zmienić nazwę wątku', 'Poprosić go o koniec: interrupt()'], 'Inaczej dalej zajmie rdzeń i pamięć, choć nikt na niego nie czeka.'),
    63: Q('D', 'Zmienna worker ma wartość null, ale wątek pracuje. Czy zostanie zatrzymany?', ['Tak, od razu', 'Tak, przy następnym sprzątaniu pamięci', 'Tak, po minucie', 'Nie, działający wątek nie znika'], 'Tracisz tylko możliwość wywołania join() i interrupt().'),
    64: Q('D', 'Kto może wywołać worker.interrupt()?', ['Tylko main', 'Tylko sam worker', 'Tylko JVM', 'Każdy wątek, który ma ten obiekt'], 'Zwykle robi to kod, który uruchomił wątek i odpowiada za jego zakończenie.'),
    65: Q('A', 'Wątek czeka na dane z gniazda sieciowego: in.read(). Czy interrupt() go obudzi?', ['Zwykle nie, trzeba zamknąć gniazdo', 'Tak, zawsze od razu, wyjątkiem', 'Tak, po sekundzie', 'Nie, i nie ma na to sposobu'], 'Zwykłe czytanie nie reaguje na znacznik. Ustaw też limit czasu przez setSoTimeout().'),
    66: Q('C', 'Które wywołanie zareaguje na interrupt() wyjątkiem?', ['Math.sqrt(2)', 'list.add("a")', 'Thread.sleep(1000)', 'System.out.println()'], 'Poznasz to po throws InterruptedException w opisie metody. Tak samo działają join() i wait().'),
    67: Q('B', 'IDE proponuje: catch (InterruptedException e) { throw new RuntimeException(e); }. Co warto dodać?', ['Nic', 'Thread.currentThread().interrupt() przed throw', 'Drugie sleep()', 'System.exit(0)'], 'Wyjątek przerwie zadanie, ale znacznik zostałby skasowany i inni nie zobaczyliby prośby.'),
    68: Q('C', 'Co wypisze:', ['0', '1', '3', '2'], 'Każdy wątek zapisał swoją komórkę, a main sumuje po wszystkich join().', M('', 'int[] results = new int[3];\nThread[] threads = new Thread[3];\nfor (int i = 0; i < 3; i++) {\n    int index = i;\n    threads[i] = new Thread(() -> results[index] = 1);\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(Arrays.stream(results).sum());')),
    69: Q('D', 'Wątek ma działać najwyżej 10 s, potem ma przestać. Który plan jest dobry?', ['sleep(10000) w wątku', 'setPriority(10)', 'join(10), potem start()', 'join(10000), a jeśli żyje, interrupt()'], 'Zadanie musi też samo reagować na przerwanie. Inaczej prośba nic nie da.'),
    70: Q('B', 'isAlive() zwróciło true. Czy w następnej linii wątek na pewno jeszcze działa?', ['Tak, bo właśnie to sprawdziłeś', 'Nie, mógł skończyć chwilę później', 'Tak, przez co najmniej sekundę', 'Nie, sprawdzenie go zatrzymuje'], 'Odpowiedź false jest za to ostateczna dla uruchomionego wątku.'),
    71: Q('A', 'Co jest pewne po powrocie z worker.join() bez limitu?', ['worker skończył, z wynikiem albo z błędem', 'worker skończył bez błędu', 'Wszystkie inne wątki skończyły', 'Program zaraz się zamknie'], 'join() nie mówi, czy praca się udała. To sprawdź osobno.'),
    72: Q('C', 'Pętla: for (Thread t : threads) { t.start(); t.join(); }. Jaki jest skutek?', ['Wątki działają naraz', 'Drugi wątek nie ruszy', 'Wątki działają po kolei', 'Poleci wyjątek'], 'Każdy start() czeka na koniec poprzedniego. Rozdziel to na dwie pętle.'),
    73: Q('C', 'Raport zbiera dane z trzech wątków, a jeden czasem się spóźnia. Co jest rozsądne?', ['Czekać bez limitu', 'Nie używać join()', 'Czekać z limitem i zaznaczyć brak danych', 'Uruchomić raport trzy razy'], 'Jedno wolne źródło nie zablokuje wtedy całego raportu.'),
    74: Q('B', 'Dwa wątki czekają na siebie nawzajem: a robi b.join(), b robi a.join(). Co się stanie?', ['Skończą razem', 'Będą czekać bez końca', 'Pierwszy wygra', 'Kod się nie skompiluje'], 'Żaden nie skończy, bo czeka na drugiego. To zakleszczenie, o którym jest osobna lekcja.'),
    75: Q('D', 'Co jest potrzebne, żeby main poczekał na wątek utworzony jako new Thread(task).start()?', ['Nic, main czeka sam', 'Nazwa wątku', 'Drugi start()', 'Zmienna z obiektem wątku'], 'start() nic nie zwraca. Zapisz: Thread t = new Thread(task); t.start(); t.join().'),
    76: Q('C', 'main się skończył, a zwykły wątek śpi 10 s. Kiedy zamknie się program?', ['Od razu', 'Po 1 s', 'Po zakończeniu tego wątku', 'Nigdy'], 'JVM czeka na zwykłe wątki także bez join(). Nie czeka na wątki daemon.'),
    77: Q('B', 'Ile obiektów wątku opisuje Thread.currentThread() wywołane 3 razy w main?', ['Trzy różne', 'Jeden ten sam', 'Zero', 'Zależy od rdzeni'], 'Metoda nie tworzy wątku. Zwraca obiekt tego, który już działa.'),
    78: Q('D', 'Test czeka na wątek przez join() bez limitu, a w kodzie jest błąd i wątek nie kończy. Co się stanie?', ['Test od razu nie przejdzie', 'Test przejdzie', 'JUnit przerwie wątek po sekundzie', 'Test zawiśnie'], 'Użyj join(limit) i sprawdź isAlive(), albo dodaj @Timeout do testu.'),
    79: Q('C', 'Co zmienia Thread.yield()?', ['Kończy wątek', 'Usypia go na sekundę', 'Podpowiada, że wątek może oddać rdzeń', 'Oddaje blokadę'], 'System może to zignorować. W zwykłym kodzie nie jest potrzebne.'),
    80: Q('D', 'Która para jest dobrana dobrze?', ['join(): przerwa bieżącego wątku', 'sleep(): czekanie na koniec wątku', 'isAlive(): prośba o koniec', 'interrupt(): prośba o koniec'], 'sleep() robi przerwę, join() czeka na koniec, a isAlive() tylko sprawdza.'),
    81: Q('C', 'Trzy wątki trzeba uruchomić dokładnie po kolei. Najprostsze poprawne rozwiązanie?', ['Trzy priorytety', 'sleep(100) między startami', 'Jeden wątek wykonujący trzy zadania', 'Trzy wątki i trzy nazwy'], 'Skoro nic nie dzieje się naraz, kilka wątków tylko komplikuje kod.'),
    82: Q('B', 'Czemu do mierzenia przerw lepsze jest nanoTime() niż currentTimeMillis()?', ['Zawsze zaczyna od zera', 'Nie cofa się po zmianie zegara', 'Zwraca tekst', 'Pokazuje bieżącą datę i godzinę'], 'Synchronizacja zegara w trakcie pomiaru mogłaby dać nawet ujemny wynik.'),
    83: Q('B', 'Laptop został uśpiony w trakcie Thread.sleep(1000). Co z wątkiem?', ['Obudzi laptop po sekundzie', 'Pójdzie dalej dopiero po wybudzeniu laptopa', 'Zniknie', 'Rzuci InterruptedException'], 'Uśpiony komputer nie wykonuje programów. Dlatego sen może potrwać znacznie dłużej niż podano.'),
    84: Q('B', 'Po catch (InterruptedException e) wątek ma jeszcze coś ważnego do zapisania. Co zrobić?', ['Porzucić dane', 'Zapisać i ustawić znacznik ponownie', 'Zasnąć jeszcze raz', 'Wywołać stop()'], 'Jeśli ustawisz znacznik przed zapisem, metody reagujące na przerwanie mogą od razu rzucić wyjątek.'),
    85: Q('A', 'Co wypisze:', ['przerwany', 'wyspany', 'nic', 'wyspany przerwany'], 'interrupt() obudził wątek dużo wcześniej niż po 5 sekundach.', M('', 'Thread thread = new Thread(() -> {\n    try {\n        Thread.sleep(5000);\n        System.out.println("wyspany");\n    } catch (InterruptedException e) {\n        System.out.println("przerwany");\n    }\n});\nthread.start();\nthread.interrupt();\nthread.join();')),
    86: Q('C', 'Zadanie w puli dostało przerwanie. Czemu nie wolno po prostu zgubić znacznika?', ['Pula zmieni nazwę', 'Zadanie wykona się drugi raz', 'Pula może nie zauważyć, że ma się zamknąć', 'Wątek straci priorytet'], 'Wątek należy do puli, a nie do zadania. Przywróć znacznik, żeby mogła zareagować.'),
    87: Q('C', 'Ile razy trzeba wywołać start(), jeśli chcesz wywołać join() dwa razy?', ['Dwa', 'Zero', 'Raz', 'Trzy'], 'join() można powtarzać. start() na jednym obiekcie działa tylko raz.'),
    88: Q('A', 'Wątek czeka na zdarzenie, np. „plik gotowy”. Co wybrać zamiast pętli ze sleep()?', ['CountDownLatch', 'Wyższy priorytet', 'Dłuższą nazwę', 'yield()'], 'Wątek obudzi się od razu po zdarzeniu. Poznasz go w lekcji o synchronizatorach.'),
    89: Q('A', 'Co jest prawdą o join() z limitem i o sleep() z tym samym czasem?', ['join() może wrócić wcześniej', 'sleep() może wrócić, gdy wątek skończy', 'Oba czekają zawsze tyle samo', 'join() zawsze trwa dłużej'], 'join() reaguje na koniec wątku, a sleep() nic o nim nie wie.'),
    90: Q('C', 'worker.setName("a") i worker2.setName("a"). Co się stanie?', ['Drugi wywoła wyjątek', 'Pierwszy straci nazwę', 'Oba będą miały tę samą nazwę', 'Połączą się'], 'Java na to pozwala, ale w dzienniku ich nie rozróżnisz.'),
    91: Q('A', 'Pętla ze sleep(1000) ma wykonywać pracę „co sekundę”, a praca trwa 300 ms. Jaki jest prawdziwy odstęp?', ['Około 1,3 s', 'Dokładnie 1 s', '0,7 s', '0,3 s'], 'Przerwa dolicza się do pracy. ScheduledExecutorService ma tryb stałego rytmu: scheduleAtFixedRate().'),
    92: Q('D', 'Co powinna zrobić metoda biblioteczna, która śpi i dostała przerwanie?', ['Wypisać błąd i spać dalej', 'Zamknąć program', 'Zwrócić null', 'Przekazać InterruptedException wyżej'], 'Biblioteka nie wie, co ma zrobić cały program. Decyzję zostawia wywołującemu.'),
    93: Q('D', 'Wynik zapisany w zwykłym polu przez wątek. Main czyta go w pętli bez join(). Co może się stać?', ['Zawsze od razu zobaczy nowy wynik', 'Pole zniknie', 'Poleci wyjątek', 'Może nigdy nie zobaczyć zmiany'], 'Bez join(), volatile lub synchronized Java nie obiecuje, że zmiana będzie widoczna.'),
    94: Q('D', 'Która linia uruchomi wątek i poczeka na niego?', ['worker.join();', 'worker.start().join();', 'worker.run(); worker.join();', 'worker.start(); worker.join();'], 'start() nic nie zwraca, więc nie można dopisać .join() w tym samym wywołaniu.'),
    95: Q('A', 'Zwiększono priorytet wolnego wątku i nic to nie dało. Co jest najbardziej prawdopodobne?', ['Wątek czeka na sieć lub dysk', 'Priorytet trzeba ustawić dwa razy', 'Priorytet działa tylko na main', 'Wątek ma złą nazwę'], 'Priorytet dotyczy przydziału procesora. Czekania nie przyspieszy.'),
    96: Q('C', 'Co zrobi worker.join(500), gdy worker skończy po 20 ms?', ['Poczeka pełne 500 ms', 'Rzuci wyjątek', 'Wróci po około 20 ms', 'Uruchomi go jeszcze raz'], '500 to górna granica, a nie czas czekania.'),
    97: Q('C', 'Wątek po interrupt() ma isAlive() równe true. Czy interrupt() zawiódł?', ['Tak, trzeba go powtórzyć kilka razy', 'Tak, wątek jest uszkodzony', 'Nie, wątek może jeszcze sprzątać', 'Nie, isAlive() zawsze kłamie'], 'interrupt() nie czeka na koniec. Po nim wywołaj join() z limitem.'),
    98: Q('B', 'Dlaczego join() rzuca InterruptedException, choć nikt nie śpi?', ['Bo wątek, na który czekasz, padł', 'Bo ktoś mógł poprosić czekającego o koniec', 'Bo minął limit', 'Bo wątek ma złą nazwę'], 'Dzięki temu czekanie też da się przerwać.'),
    99: Q('A', 'Co najlepiej opisuje sleep() w kodzie produkcyjnym?', ['Dobry do przerw, zły do zgadywania końca pracy', 'Dobry zamiennik join()', 'Dobry sposób na kolejność wątków', 'Zawsze błąd'], 'Przerwa między próbami połączenia ma sens. Czekanie „na oko” raz zawiedzie.'),
    100: Q('B', 'Które zdanie jest prawdziwe?', ['interrupt() od razu kończy każdy wątek', 'join() czeka, a interrupt() prosi', 'sleep() oddaje blokady', 'isAlive() czeka na koniec wątku'], 'Zakończenie zawsze zależy od kodu samego wątku.'),
  },
  grafiki: [
    { plik: 'q-metody', pytania: [1, 3, 17, 30, 80], svg: ['warstwy', { title: 'main wywołuje metodę. Kogo dotyczy?',
      alt: 'worker.join zatrzymuje main, Thread.sleep usypia main, worker.interrupt prosi workera, worker.isAlive nikogo nie zatrzymuje.',
      rows: [{ name: 'worker.join()', desc: 'main czeka na koniec workera', tag: 'main stoi', tone: 'host' }, { name: 'Thread.sleep()', desc: 'main śpi, worker pracuje', tag: 'main stoi', tone: 'host' }, { name: 'worker.interrupt()', desc: 'prośba do workera o koniec', tag: 'worker', tone: 'vio' }, { name: 'worker.isAlive()', desc: 'samo pytanie, bez czekania', tag: 'nikt nie stoi', tone: 'ok' }], note: 'worker.sleep() też uśpiłoby main, bo sleep() jest static.' }] },
    { plik: 'q-znacznik', pytania: [18, 20, 23, 42, 53], svg: ['przeplyw', { title: 'Prośba o koniec krok po kroku',
      alt: 'interrupt ustawia znacznik, sleep rzuca wyjątek i kasuje znacznik, catch ustawia go ponownie, pętla się kończy.',
      steps: [{ code: 'interrupt()', lines: ['znacznik:', 'true'], tone: 'vio' }, { code: 'sleep()', lines: ['wyjątek,', 'znacznik: false'], tone: 'no' }, { code: 'catch', lines: ['interrupt(),', 'znacznik: true'], tone: 'net' }, { code: 'while', lines: ['widzi znacznik,', 'koniec pętli'], tone: 'ok' }],
      note: 'Przy pustym catch łańcuch urywa się na drugim kroku.' }] },
    { plik: 'q-czas', pytania: [25, 26, 49, 50, 96], svg: ['warstwy', { title: 'Ile czeka main?',
      alt: 'Wątki 1, 2, 3 s: join razem 3 s, start i join po kolei 6 s. main zajęty 2 s przy wątku 3 s czeka 1 s, zajęty 5 s czeka 0.',
      rows: [{ name: 'wątki 1, 2, 3 s', desc: 'ruszyły razem, potem 3x join()', tag: '3 s', tone: 'ok' }, { name: 'wątki 1, 2, 3 s', desc: 'start i od razu join dla każdego', tag: '6 s', tone: 'no' }, { name: 'wątek 3 s', desc: 'main najpierw pracował 2 s', tag: '1 s', tone: 'net' }, { name: 'wątek 3 s', desc: 'main najpierw pracował 5 s', tag: '0 s', tone: 'net' }], note: 'join() czeka tylko na to, co zostało do zrobienia.' }] },
    { plik: 'q-blokada', pytania: [5, 60], svg: ['przeplyw', { title: 'Sen z blokadą w ręku',
      alt: 'A wchodzi do bloku i śpi 100 ms, B czeka przed blokiem, A wychodzi, dopiero teraz wchodzi B.',
      steps: [{ code: 'A wchodzi', lines: ['bierze', 'blokadę'], tone: 'net' }, { code: 'A śpi', lines: ['100 ms,', 'nie oddaje jej'], tone: 'host' }, { code: 'B czeka', lines: ['cały ten czas'], tone: 'no' }, { code: 'A wychodzi', lines: ['oddaje', 'blokadę'], tone: 'net' }, { code: 'B wchodzi', lines: ['dopiero teraz'], tone: 'ok' }],
      note: 'Przenieś sleep() poza blok synchronized.' }] },
    { plik: 'q-czekanie', pytania: [6, 27, 39, 40, 88], svg: ['warstwy', { title: 'Sposoby czekania na wynik',
      alt: 'Pusta pętla zajmuje rdzeń, sleep zgaduje, join czeka do końca wątku, CountDownLatch na zdarzenie.',
      rows: [{ name: 'while (isAlive())', desc: 'zajmuje cały rdzeń', tag: 'źle', tone: 'no' }, { name: 'sleep(200)', desc: 'za krótko albo za długo', tag: 'zgadywanie', tone: 'no' }, { name: 'join()', desc: 'dokładnie do końca wątku', tag: 'dobrze', tone: 'ok' }, { name: 'CountDownLatch', desc: 'zdarzenie, gdy wątek pracuje dalej', tag: 'dobrze', tone: 'ok' }], note: 'Dodaj limit, jeśli wynik może nie nadejść.' }] },
  ],
};
