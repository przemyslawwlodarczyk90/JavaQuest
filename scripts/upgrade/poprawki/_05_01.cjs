// 05/01 Wątki: wprowadzenie
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const SLEEP = `static void sleep(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

`;
const MEASURE = `interface Task {
    void run() throws InterruptedException;
}

static long measure(Task task) throws InterruptedException {
    long start = System.nanoTime();
    task.run();
    return (System.nanoTime() - start) / 1_000_000;
}

static void together(Runnable... tasks) throws InterruptedException {
    Thread[] threads = new Thread[tasks.length];
    for (int i = 0; i < tasks.length; i++) {
        threads[i] = new Thread(tasks[i]);
        threads[i].start(); // najpierw wystartuj wszystkie
    }
    for (Thread thread : threads) thread.join(); // potem czekaj na wszystkie
}

`;
const MX = 'lang.management.ManagementFactory', MXB = 'lang.management.ThreadMXBean', TI = 'lang.management.ThreadInfo';
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Dotąd twoje programy robiły jedną rzecz po drugiej. Wątki pozwalają robić kilka naraz: pobierać plik i nadal reagować na użytkownika. Zobaczysz, czym jest wątek, kiedy przyspiesza program, a kiedy tylko go komplikuje.' },
    { naglowek: 'Czym jest wątek — i czym NIE jest', nowyNaglowek: 'Proces i wątek', tekst: 'Uruchomiony program to proces. Ma własną pamięć, do której inne programy nie mają dostępu.\n\nWątek to jeden ciąg wykonywanych instrukcji wewnątrz procesu. Każdy program w Javie ma wątek `main` i może uruchomić następne. Wszystkie widzą te same obiekty, ale każdy ma własne zmienne lokalne.', grafika: { plik: 'pamiec', svg: ['warstwy', { title: 'Co wątki mają wspólne, a co własne?',
      alt: 'Wspólne: obiekty i pola static. Własne: zmienne lokalne i miejsce w kodzie. Inny proces ma osobną pamięć.',
      rows: [{ name: 'obiekty', desc: 'listy, mapy i pola twoich obiektów', tag: 'wspólne', tone: 'host' }, { name: 'pola static', desc: 'jedna wartość dla całego programu', tag: 'wspólne', tone: 'host' }, { name: 'zmienne lokalne', desc: 'każdy wątek ma swoje', tag: 'własne', tone: 'ok' }, { name: 'miejsce w kodzie', desc: 'każdy wątek jest w innej linii', tag: 'własne', tone: 'ok' }, { name: 'inny proces', desc: 'np. przeglądarka', tag: 'osobna pamięć', tone: 'net' }], note: 'Wspólne obiekty to wygoda i źródło większości błędów.' }] } },
    { naglowek: 'Proces jako budynek, wątek jako pracownik', nowyNaglowek: 'Biuro i pracownicy', tekst: 'Proces to biuro, a wątki to pracownicy. Korzystają z tych samych szaf i dokumentów, więc łatwo się dzielą pracą. Gdy dwie osoby poprawiają naraz tę samą kartkę, zmiany jednej z nich przepadną. Inne biuro ma własne szafy i trzeba do niego wysłać list.' },
    { naglowek: 'Współbieżność kontra równoległość', nowyNaglowek: 'Na zmianę czy naprawdę naraz?', tekst: 'Współbieżność: kilka zadań jest w toku, a procesor przełącza się między nimi. Wystarczy jeden rdzeń.\n\nRównoległość: zadania działają w tej samej chwili na różnych rdzeniach.', kod: `jeden rdzeń:   A A B B A B A A B      na zmianę
dwa rdzenie:   A A A A A              naraz
               B B B B` },
    { naglowek: 'Dwa zadania wykonywane współbieżnie', nowyNaglowek: 'Pierwsze dwa wątki', tekst: '`start()` uruchamia wątek i od razu wraca. `join()` czeka, aż wątek skończy:', kod: `Thread pasta = new Thread(() -> cook("makaron"), "kucharz-1");
Thread sauce = new Thread(() -> cook("sos"), "kucharz-2");

pasta.start();
sauce.start(); // oba już działają
pasta.join();
sauce.join();  // main czeka na oba
System.out.println("podano do stołu");` },
    { naglowek: 'Praktyczny przypadek: kucharz gotujący dwa dania', nowyNaglowek: 'Praktyka: dwa zapytania naraz', tekst: 'Każde czekanie trwa 100 ms. Po kolei to około 200 ms, a naraz około 100 ms, nawet na jednym rdzeniu. Czekający wątek nie zajmuje procesora.', kod: `Thread weather = new Thread(() -> download("pogoda"));  // 100 ms czekania
Thread news = new Thread(() -> download("wiadomości")); // 100 ms czekania

long start = System.nanoTime();
weather.start();
news.start();
weather.join();
news.join();
System.out.println((System.nanoTime() - start) / 1_000_000 + " ms"); // około 100`, grafika: { plik: 'czas', svg: ['warstwy', { title: 'Dwa zadania po 100 ms',
      alt: 'Czekanie po kolei 200 ms, czekanie w wątkach 100 ms, obliczenia na jednym rdzeniu 200 ms, na dwóch 100 ms.',
      rows: [{ name: 'po kolei', desc: 'jedno po drugim w main', tag: '200 ms', tone: 'host' }, { name: 'czekanie, 2 wątki', desc: 'sieć, dysk, baza; wystarczy 1 rdzeń', tag: '100 ms', tone: 'ok' }, { name: 'obliczenia, 1 rdzeń', desc: 'wątki dzielą się jednym rdzeniem', tag: '200 ms', tone: 'no' }, { name: 'obliczenia, 2 rdzenie', desc: 'każdy wątek ma swój rdzeń', tag: '100 ms', tone: 'ok' }], note: 'Do tego dochodzi mały koszt uruchomienia wątków.' }] } },
    { naglowek: 'Co dzieje się przy uruchomieniu prostego programu Hello World', nowyNaglowek: 'Nie tylko main', tekst: 'Nawet „Hello World” ma kilka wątków. JVM uruchamia pomocnicze, np. `Reference Handler` i `Common-Cleaner`, które sprzątają po obiektach. Osobne wątki ma też mechanizm zwalniania pamięci (GC) i kompilator przyspieszający kod.\n\nListę wątków Javy zobaczysz przez `Thread.getAllStackTraces().keySet()`. Wątków GC na niej nie ma, bo należą do samej JVM.' },
    { naglowek: 'Zadania I/O-bound kontra CPU-bound', nowyNaglowek: 'Czekanie czy liczenie?', tekst: 'Czekanie na sieć, dysk lub bazę (I/O): wątki pomagają zawsze, bo podczas czekania procesor jest wolny. Możesz mieć ich dużo więcej niż rdzeni.\n\nObliczenia (CPU): wątki pomagają najwyżej tyle razy, ile masz rdzeni. Więcej wątków niż rdzeni nic już nie da.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Serwer obsługuje wielu klientów, każdego w osobnym wątku.\n- Okno programu reaguje na kliknięcia, a eksport trwa w tle.\n- Pobieranie wielu plików naraz.\n- Obróbka zdjęć na wszystkich rdzeniach.' },
    { naglowek: 'Pułapka: oczekiwanie przyspieszenia obliczeń CPU-bound na jednym rdzeniu', nowyNaglowek: 'Pułapki na początek', tekst: '- Kolejność wypisywania z dwóch wątków może być za każdym razem inna.\n- `start(); join();` dla każdego wątku po kolei to praca jeden po drugim, tylko droższa.\n- Małe zadania nie zyskują. Uruchomienie wątku trwa dłużej niż dodanie kilku liczb.\n- Dwa wątki zwiększające ten sam licznik gubią część zmian. Zajmiemy się tym w lekcji o wyścigach.' },
    { naglowek: 'Wielowątkowość „na siłę” dla prostego obliczenia CPU-bound', nowyNaglowek: 'Wątki, które nic nie dają', tekst: '`join()` zaraz po `start()` sprawia, że drugi wątek rusza dopiero po pierwszym:', kod: `Thread first = new Thread(() -> download("a"));
first.start();
first.join();  // czekamy tutaj...
Thread second = new Thread(() -> download("b"));
second.start(); // ...więc to rusza za późno
second.join();  // razem 200 ms zamiast 100` },
    { naglowek: 'Naprawa: prosty, jednowątkowy kod, gdy zadanie tego nie wymaga', nowyNaglowek: 'Naprawa: najpierw start, potem join', tekst: 'Uruchom wszystkie, a dopiero później na nie czekaj:', kod: `Thread first = new Thread(() -> download("a"));
Thread second = new Thread(() -> download("b"));
first.start();
second.start();
first.join();
second.join(); // razem około 100 ms` },
    { naglowek: 'Kiedy sięgać po wielowątkowość', nowyNaglowek: 'Kiedy warto?', tekst: 'Warto, gdy program czeka na coś z zewnątrz albo ma dużo liczenia i kilka rdzeni.\n\nNie warto, gdy zwykła pętla kończy się w ułamku sekundy. Kod z wątkami trudniej sprawdzić i poprawić. Najpierw zmierz, co naprawdę jest wolne.\n\nW prawdziwych projektach rzadko pisze się `new Thread()`. Częściej używa się puli wątków, którą poznasz w dalszych lekcjach.' },
    { naglowek: 'Podsumowanie', tekst: 'Proces ma własną pamięć, a jego wątki dzielą się obiektami. `start()` uruchamia wątek, `join()` na niego czeka. Wątki skracają czekanie nawet na jednym rdzeniu, a obliczenia tylko do liczby rdzeni. Kolejności ich pracy nie da się przewidzieć.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wypisz nazwę bieżącego wątku w metodzie main, a potem w zwykłej metodzie wywołanej z main. Czy to ten sam wątek?', hint: 'Thread.currentThread().getName(). Samo wywołanie metody nie tworzy nowego wątku.', solution: `static void hello() {
    System.out.println("hello(): " + Thread.currentThread().getName());
}

` + main(`System.out.println("main(): " + Thread.currentThread().getName());
hello(); // też main`, '') },
    2: { prompt: 'Wypisz nazwy wszystkich wątków Javy działających zaraz po starcie programu. Czego na tej liście nie ma?', hint: 'Thread.getAllStackTraces().keySet(). Wątki GC należą do JVM, więc ich tu nie zobaczysz.', solution: imp('util.Set') + main(`Set<Thread> threads = Thread.getAllStackTraces().keySet();
threads.stream().map(Thread::getName).sorted().forEach(System.out::println);
System.out.println("razem: " + threads.size());
// są main, Reference Handler, Finalizer..., nie ma wątków GC`, '') },
    3: { prompt: 'Wypisz liczbę rdzeni i liczbę działających wątków. Czemu wątków może być więcej niż rdzeni?', hint: 'Większość wątków śpi albo na coś czeka i nie zajmuje rdzenia.', solution: imp(MX) + main(`int cores = Runtime.getRuntime().availableProcessors();
int threads = ManagementFactory.getThreadMXBean().getThreadCount();
System.out.println("rdzenie: " + cores + ", wątki: " + threads);
// System przydziela rdzenie tym wątkom, które akurat mają coś do zrobienia.`, '') },
    4: { prompt: 'Uruchom wątek, który wypisze powitanie i swoją nazwę. Wypisz coś w main po start() i po join(). Który napis ma pewne miejsce?', hint: 'Napis po start() może pojawić się przed powitaniem lub po nim. Napis po join() zawsze będzie ostatni.', solution: main(`Thread thread = new Thread(() -> System.out.println("cześć z " + Thread.currentThread().getName()));
thread.start();
System.out.println("main po start()"); // miejsce niepewne
thread.join();
System.out.println("main po join()");  // zawsze na końcu`) },
    5: { prompt: 'Utwórz wątek o nazwie „pobieranie”. Wywołaj na nim run(), a potem start(). Porównaj nazwy wątków, które wykonały kod.', hint: 'run() to zwykłe wywołanie metody, więc kod wykona main.', solution: main(`Thread thread = new Thread(() -> System.out.println("wykonuje: " + Thread.currentThread().getName()), "pobieranie");
thread.run();   // wykonuje: main
thread.start(); // wykonuje: pobieranie
thread.join();`) },
    6: { prompt: 'Dwa wątki wypisują litery A i B. Wymuś kolejność najpierw A, potem B. Czemu takie użycie wątków nie ma sensu?', hint: 'join() na pierwszym przed start() drugiego. Wątki pracują wtedy po kolei.', solution: main(`Thread a = new Thread(() -> System.out.println("A"));
Thread b = new Thread(() -> System.out.println("B"));
a.start();
a.join(); // dopiero teraz może ruszyć B
b.start();
b.join();
// Ten sam wynik dadzą dwa zwykłe println, bez kosztu wątków.`) },
    7: { prompt: 'Sprawdź isAlive() wątku przed startem, w trakcie i po zakończeniu. Spróbuj uruchomić go drugi raz.', hint: 'Drugi start() rzuca IllegalThreadStateException. Trzeba utworzyć nowy obiekt Thread.', solution: SLEEP + main(`Thread thread = new Thread(() -> sleep(200));
System.out.println(thread.isAlive()); // false
thread.start();
System.out.println(thread.isAlive()); // true
thread.join();
System.out.println(thread.isAlive()); // false
try {
    thread.start();
} catch (IllegalThreadStateException e) {
    System.out.println("wątek można uruchomić tylko raz");
}`) },
    8: { prompt: 'Napisz measure(zadanie), która zwraca czas w milisekundach. Zmierz dwa czekania po 100 ms wykonane po kolei.', hint: 'System.nanoTime() przed i po. Do mierzenia odcinków czasu jest lepsze niż currentTimeMillis().', solution: `interface Task {
    void run() throws InterruptedException;
}

static long measure(Task task) throws InterruptedException {
    long start = System.nanoTime();
    task.run();
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`System.out.println(measure(() -> {
    Thread.sleep(100);
    Thread.sleep(100);
}) + " ms"); // około 200`) },
    9: { prompt: 'Wykonaj te same dwa czekania w dwóch wątkach. Porównaj dobrą kolejność (start, start, join, join) ze złą (start, join, start, join).', hint: 'Tylko w dobrej kolejności oba czekania nakładają się na siebie.', solution: SLEEP + main(`long t0 = System.nanoTime();
Thread a = new Thread(() -> sleep(100)), b = new Thread(() -> sleep(100));
a.start();
b.start();
a.join();
b.join();
long t1 = System.nanoTime();
Thread c = new Thread(() -> sleep(100)), d = new Thread(() -> sleep(100));
c.start();
c.join();
d.start();
d.join();
long t2 = System.nanoTime();
System.out.println("dobra: " + (t1 - t0) / 1_000_000 + " ms"); // około 100
System.out.println("zła:   " + (t2 - t1) / 1_000_000 + " ms"); // około 200`) },
    10: { prompt: 'Uruchom trzy wątki o nazwach zaczynających się od „robot-”. Wypisz z listy wszystkich wątków tylko te trzy i linię kodu, w której są.', hint: 'Thread.getAllStackTraces() to mapa: wątek → ślad wywołań. Nazwy wątków bardzo pomagają szukać błędów.', solution: imp('util.Comparator', 'util.Map') + SLEEP + main(`for (int i = 1; i <= 3; i++) new Thread(() -> sleep(300), "robot-" + i).start();
Thread.sleep(50); // daj im chwilę na wejście w sleep()
Thread.getAllStackTraces().entrySet().stream()
        .filter(entry -> entry.getKey().getName().startsWith("robot-"))
        .sorted(Comparator.comparing(entry -> entry.getKey().getName()))
        .forEach(entry -> System.out.println(entry.getKey().getName() + " stan " + entry.getKey().getState()
                + ", na górze: " + entry.getValue()[0].getMethodName()));`) },
    11: { prompt: 'Zasymuluj trzy zapytania: 100, 150 i 200 ms. Zmierz czas po kolei i w wątkach. Od czego zależy drugi wynik?', hint: 'Po kolei to suma, a naraz czas najdłuższego.', solution: SLEEP + MEASURE + main(`int[] times = {100, 150, 200};
long inOrder = measure(() -> {
    for (int time : times) Thread.sleep(time);
});
long threads = measure(() -> together(() -> sleep(100), () -> sleep(150), () -> sleep(200)));
System.out.println("po kolei: " + inOrder + " ms"); // około 450
System.out.println("naraz:    " + threads + " ms"); // około 200, tyle co najdłuższe`) },
    12: { prompt: 'Policz sumę liczb od 1 do 400 000 000 w jednym wątku i w czterech. Sprawdź, że wyniki są równe, i porównaj czasy.', hint: 'Każdy wątek dostaje swój zakres i zapisuje wynik do własnej komórki tablicy.', solution: `static long sum(long from, long to) {
    long sum = 0;
    for (long i = from; i <= to; i++) sum += i;
    return sum;
}

` + main(`long max = 400_000_000L;
sum(1, max); // rozgrzewka, żeby pierwszy pomiar nie był gorszy
long t0 = System.nanoTime();
long single = sum(1, max);
long t1 = System.nanoTime();

int parts = 4;
long[] results = new long[parts];
Thread[] threads = new Thread[parts];
for (int i = 0; i < parts; i++) {
    int index = i;
    long from = max / parts * i + 1, to = max / parts * (i + 1);
    threads[i] = new Thread(() -> results[index] = sum(from, to));
    threads[i].start();
}
long total = 0;
for (int i = 0; i < parts; i++) {
    threads[i].join(); // po join() wynik jest gotowy i widoczny
    total += results[i];
}
long t2 = System.nanoTime();
System.out.println(single == total); // true
System.out.println("1 wątek: " + (t1 - t0) / 1_000_000 + " ms, 4 wątki: " + (t2 - t1) / 1_000_000 + " ms");
System.out.println("rdzenie: " + Runtime.getRuntime().availableProcessors());`) },
    13: { prompt: 'Pięć wątków śpi: 50, 200, 100, 150 i 80 ms. Wypisz je w kolejności zakończenia, a potem w kolejności utworzenia.', hint: 'Kolejność zakończenia zbierz w ConcurrentLinkedQueue. Zwykła ArrayList nie jest bezpieczna dla wielu wątków.', solution: imp('util.Queue', 'util.concurrent.ConcurrentLinkedQueue') + SLEEP + main(`int[] times = {50, 200, 100, 150, 80};
Queue<String> finished = new ConcurrentLinkedQueue<>();
Thread[] threads = new Thread[times.length];
for (int i = 0; i < times.length; i++) {
    int time = times[i];
    threads[i] = new Thread(() -> {
        sleep(time);
        finished.add(Thread.currentThread().getName());
    }, "wątek-" + (i + 1));
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("zakończenie: " + finished); // zwykle 1, 5, 3, 4, 2
for (int i = 0; i < times.length; i++) System.out.println(threads[i].getName() + ": " + times[i] + " ms");`) },
    14: { prompt: 'Zmierz, ile trwa uruchomienie i zakończenie 1000 pustych wątków. Porównaj z 1000 zwykłych wywołań pustej metody.', hint: 'Podziel wynik przez 1000. Wątek kosztuje dziesiątki, a nawet setki mikrosekund, a wywołanie metody prawie nic.', solution: `static int counter;

static void empty() {
    counter++;
}

` + main(`long t0 = System.nanoTime();
for (int i = 0; i < 1000; i++) {
    Thread thread = new Thread(() -> {});
    thread.start();
    thread.join();
}
long t1 = System.nanoTime();
for (int i = 0; i < 1000; i++) empty();
long t2 = System.nanoTime();
System.out.println("wątek:  " + (t1 - t0) / 1000 + " ns");
System.out.println("metoda: " + (t2 - t1) / 1000 + " ns");`) },
    15: { prompt: 'Uruchom wątek, który rzuca wyjątek. Sprawdź, czy main działa dalej i czy try-catch wokół start() coś złapie.', hint: 'Wyjątek kończy tylko swój wątek. Złapać go można w środku albo przez setUncaughtExceptionHandler().', solution: main(`Thread thread = new Thread(() -> {
    throw new IllegalStateException("bum");
});
thread.setUncaughtExceptionHandler((t, e) -> System.out.println(t.getName() + " padł: " + e.getMessage()));
try {
    thread.start();
    thread.join();
} catch (IllegalStateException e) {
    System.out.println("tego nie zobaczysz");
}
System.out.println("main działa dalej");`) },
    16: { prompt: 'Zwiększaj wspólny licznik po 100 000 razy w czterech wątkach. Porównaj wynik z oczekiwanym 400 000. Potem zlicz bez wspólnej zmiennej.', hint: 'counter++ to trzy kroki: odczyt, dodanie, zapis. Bez wspólnego licznika każdy wątek liczy u siebie, a main sumuje.', solution: `static int shared = 0;

` + main(`int[] own = new int[4];
Thread[] threads = new Thread[4];
for (int i = 0; i < 4; i++) {
    int index = i;
    threads[i] = new Thread(() -> {
        int local = 0;
        for (int j = 0; j < 100_000; j++) {
            shared++; // wątki przeszkadzają sobie nawzajem
            local++;  // zmienna lokalna, tylko tego wątku
        }
        own[index] = local;
    });
    threads[i].start();
}
int sum = 0;
for (int i = 0; i < 4; i++) {
    threads[i].join();
    sum += own[i];
}
System.out.println("wspólny: " + shared); // zwykle mniej niż 400000
System.out.println("własne:  " + sum);    // 400000`) },
    17: { prompt: 'Pogrupuj wątki po początku nazwy, np. „http-1”, „http-2”, „db-1”. Uruchom kilka takich wątków i wypisz liczby w grupach.', hint: 'Obetnij nazwę przed ostatnim myślnikiem i użyj TreeMap z merge().', solution: imp('util.Map', 'util.TreeMap') + SLEEP + main(`for (String name : new String[]{"http-1", "http-2", "http-3", "db-1"}) new Thread(() -> sleep(300), name).start();
Map<String, Integer> groups = new TreeMap<>();
for (Thread thread : Thread.getAllStackTraces().keySet()) {
    String name = thread.getName();
    if (!name.startsWith("http-") && !name.startsWith("db-")) continue;
    groups.merge(name.substring(0, name.lastIndexOf('-')), 1, Integer::sum);
}
System.out.println(groups); // {db=1, http=3}`, '') },
    18: { prompt: 'Dla 2, 4 i 8 czekań po 50 ms wypisz tabelę: liczba, czas po kolei, czas w wątkach, przyspieszenie.', hint: 'Przyspieszenie to czas po kolei podzielony przez czas w wątkach.', solution: imp('util.Arrays', 'util.Locale') + SLEEP + MEASURE + main(`System.out.println("zadań  po kolei  wątki  przyspieszenie");
for (int count : new int[]{2, 4, 8}) {
    Runnable[] tasks = new Runnable[count];
    Arrays.fill(tasks, (Runnable) () -> sleep(50));
    long inOrder = measure(() -> {
        for (Runnable task : tasks) task.run(); // run(), więc bez nowych wątków
    });
    long threads = measure(() -> together(tasks));
    System.out.println(String.format(Locale.ROOT, "%5d %9d %6d %.1fx", count, inOrder, threads, (double) inOrder / threads));
}`) },
    19: { prompt: 'Uruchom wątek i nie wołaj join(). Sprawdź, czy program czeka na niego po zakończeniu main. Zrób to samo z wątkiem daemon.', hint: 'JVM kończy się, gdy nie ma już zwykłych wątków. setDaemon(true) trzeba wywołać przed start().', solution: SLEEP + main(`Thread normal = new Thread(() -> {
    sleep(200);
    System.out.println("zwykły wątek skończył"); // to zobaczysz
});
Thread daemon = new Thread(() -> {
    sleep(2000);
    System.out.println("daemon skończył"); // tego nie, JVM już nie działa
});
daemon.setDaemon(true);
normal.start();
daemon.start();
System.out.println("main skończył");`, '') },
    20: { prompt: 'Napisz recommend(rodzaj, rdzenie), która radzi, ile wątków użyć: dla obliczeń tyle, ile rdzeni, dla czekania według wzoru rdzenie × (1 + czas czekania / czas liczenia).', hint: 'Gdy zadanie czeka 90 ms i liczy 10 ms, na 8 rdzeniach wychodzi 80 wątków. To punkt wyjścia do pomiarów.', solution: `static int recommend(int cores, double waitMillis, double computeMillis) {
    return (int) Math.max(1, Math.round(cores * (1 + waitMillis / computeMillis)));
}

` + main(`System.out.println(recommend(8, 0, 10));  // 8 - same obliczenia
System.out.println(recommend(8, 90, 10)); // 80 - głównie czekanie
System.out.println(recommend(1, 90, 10)); // 10 - nawet jeden rdzeń obsłuży kilka`, '') },
    21: { prompt: 'Kucharze gotują trzy dania: 100, 150 i 200 ms. Podaj do stołu dopiero, gdy wszystkie są gotowe. Wypisz, kto skończył ostatni.', hint: 'Każdy wątek zapisuje czas zakończenia do swojej komórki tablicy. Po join() porównaj.', solution: SLEEP + main(`String[] dishes = {"zupa", "makaron", "pieczeń"};
int[] times = {100, 150, 200};
long[] finished = new long[3];
Thread[] cooks = new Thread[3];
for (int i = 0; i < 3; i++) {
    int index = i;
    cooks[i] = new Thread(() -> {
        sleep(times[index]);
        finished[index] = System.nanoTime();
    });
    cooks[i].start();
}
for (Thread cook : cooks) cook.join();
int last = 0;
for (int i = 1; i < 3; i++) if (finished[i] > finished[last]) last = i;
System.out.println("podano do stołu, ostatnie danie: " + dishes[last]); // pieczeń`) },
    22: { prompt: 'Zsumuj tablicę 1000 liczb zwykłą pętlą i w czterech wątkach. Pokaż, że dla tak małej pracy wątki są wolniejsze.', hint: 'Powtórz pomiar kilka razy i weź najlepszy. Samo uruchomienie wątków trwa dłużej niż cała pętla.', solution: imp('util.Arrays') + `static long sum(int[] data, int from, int to) {
    long sum = 0;
    for (int i = from; i < to; i++) sum += data[i];
    return sum;
}

static long sumThreads(int[] data) throws InterruptedException {
    long[] parts = new long[4];
    Thread[] threads = new Thread[4];
    int size = data.length / 4;
    for (int i = 0; i < 4; i++) {
        int index = i;
        threads[i] = new Thread(() -> parts[index] = sum(data, index * size, index == 3 ? data.length : (index + 1) * size));
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    return Arrays.stream(parts).sum();
}

` + main(`int[] data = new int[1000];
Arrays.fill(data, 3);
long bestLoop = Long.MAX_VALUE, bestThreads = Long.MAX_VALUE;
for (int round = 0; round < 50; round++) {
    long t0 = System.nanoTime();
    long a = sum(data, 0, data.length);
    long t1 = System.nanoTime();
    long b = sumThreads(data);
    long t2 = System.nanoTime();
    if (a != b) throw new AssertionError();
    bestLoop = Math.min(bestLoop, t1 - t0);
    bestThreads = Math.min(bestThreads, t2 - t1);
}
System.out.println("pętla szybsza: " + (bestLoop < bestThreads)); // true
System.out.println(bestLoop + " ns i " + bestThreads + " ns");`) },
    23: { prompt: 'Zapisz nazwy wątków przed uruchomieniem pięciu robotników, w trakcie ich pracy i po join(). Wypisz, które doszły i czy zniknęły.', hint: 'Użyj zbiorów: kopia zbioru „w trakcie” i removeAll() ze zbiorem „przed”.', solution: imp('util.Set', 'util.TreeSet') + SLEEP + `static Set<String> names() {
    Set<String> names = new TreeSet<>();
    for (Thread thread : Thread.getAllStackTraces().keySet()) names.add(thread.getName());
    return names;
}

` + main(`Set<String> before = names();
Thread[] workers = new Thread[5];
for (int i = 0; i < 5; i++) {
    workers[i] = new Thread(() -> sleep(200), "robotnik-" + (i + 1));
    workers[i].start();
}
Set<String> added = names();
added.removeAll(before);
System.out.println("doszły: " + added);
for (Thread worker : workers) worker.join();
Set<String> after = names();
after.retainAll(added);
System.out.println("zostały: " + after); // []`) },
    24: { prompt: 'Uruchom czekanie 100 ms w tylu wątkach, ile masz rdzeni, a potem w 50 razy większej liczbie. Czemu czas prawie się nie zmienia?', hint: 'Śpiące wątki nie zajmują rdzeni. Ograniczeniem byłaby dopiero pamięć i zewnętrzny serwer.', solution: imp('util.Arrays') + SLEEP + MEASURE + main(`int cores = Runtime.getRuntime().availableProcessors();
for (int count : new int[]{cores, cores * 50}) {
    Runnable[] tasks = new Runnable[count];
    Arrays.fill(tasks, (Runnable) () -> sleep(100));
    System.out.println(count + " wątków: " + measure(() -> together(tasks)) + " ms");
}`) },
    25: { prompt: 'Policz sumę 10 000 000 losowych liczb w tylu wątkach, ile jest rdzeni. Podział ma działać też, gdy liczby nie dzielą się równo. Porównaj z pętlą.', hint: 'Początek części i to (long) n * i / części. Random z tym samym ziarnem daje te same dane.', solution: imp('util.Random') + main(`int[] data = new Random(42).ints(10_000_003, 0, 100).toArray();
long expected = 0;
for (int value : data) expected += value;

int parts = Runtime.getRuntime().availableProcessors();
long[] sums = new long[parts];
Thread[] threads = new Thread[parts];
for (int i = 0; i < parts; i++) {
    int index = i;
    int from = (int) ((long) data.length * i / parts);
    int to = (int) ((long) data.length * (i + 1) / parts);
    threads[i] = new Thread(() -> {
        long sum = 0; // zmienna lokalna, a nie sums[index] w każdej iteracji
        for (int j = from; j < to; j++) sum += data[j];
        sums[index] = sum;
    });
    threads[i].start();
}
long total = 0;
for (int i = 0; i < parts; i++) {
    threads[i].join();
    total += sums[i];
}
System.out.println(total == expected); // true`) },
    26: { prompt: 'Główny wątek ma pokazywać kropkę co 50 ms, dopóki wątek roboczy nie skończy pracy trwającej 300 ms. Użyj join() z limitem czasu.', hint: 'worker.join(50) czeka najwyżej 50 ms. Potem sprawdź isAlive().', solution: SLEEP + main(`Thread worker = new Thread(() -> sleep(300), "eksport");
worker.start();
while (worker.isAlive()) {
    worker.join(50); // wraca wcześniej, gdy wątek skończy
    System.out.print(".");
}
System.out.println(" gotowe");`) },
    27: { prompt: 'Policz teoretyczne przyspieszenie, gdy tylko część programu da się podzielić na wątki (prawo Amdahla). Wypisz je dla 90% i dla 2, 8 i 1000 rdzeni.', hint: '1 / ((1 − p) + p / n). Dla p = 0.9 nigdy nie przekroczy 10.', solution: imp('util.Locale') + `static double speedup(double parallelPart, int cores) {
    return 1 / ((1 - parallelPart) + parallelPart / cores);
}

` + main(`for (int cores : new int[]{2, 8, 1000}) {
    System.out.println(cores + " rdzeni: " + String.format(Locale.ROOT, "%.1fx", speedup(0.9, cores)));
}
// 1.8x, 4.7x, 9.9x - reszta 10% zawsze idzie po kolei`, '') },
    28: { prompt: 'Napisz report(liczba, czas), która zwraca tekst z czasem po kolei, w wątkach i przyspieszeniem. Sprawdź 2/100, 4/100 i 8/50.', hint: 'Połącz measure() i together() z wcześniejszych zadań.', solution: imp('util.Arrays', 'util.Locale') + SLEEP + MEASURE + `static String report(int count, int millis) throws InterruptedException {
    Runnable[] tasks = new Runnable[count];
    Arrays.fill(tasks, (Runnable) () -> sleep(millis));
    long inOrder = measure(() -> {
        for (Runnable task : tasks) task.run();
    });
    long threads = measure(() -> together(tasks));
    return String.format(Locale.ROOT, "%d x %d ms: po kolei %d, w wątkach %d, przyspieszenie %.1fx",
            count, millis, inOrder, threads, (double) inOrder / threads);
}

` + main(`System.out.println(report(2, 100));
System.out.println(report(4, 100));
System.out.println(report(8, 50));`) },
    29: { prompt: 'Przygotuj 10 wątków, uruchom najpierw pięć i poczekaj na nie, a potem pozostałe. Policz wykonane zadania po każdym etapie. Co zrobi join() na wątku, który nie wystartował?', hint: 'AtomicInteger bezpiecznie liczy w wielu wątkach. join() na nieuruchomionym wątku wraca od razu.', solution: imp('util.concurrent.atomic.AtomicInteger') + SLEEP + main(`AtomicInteger done = new AtomicInteger();
Thread[] threads = new Thread[10];
for (int i = 0; i < 10; i++) {
    threads[i] = new Thread(() -> {
        sleep(50);
        done.incrementAndGet();
    });
}
for (int i = 0; i < 5; i++) threads[i].start();
for (int i = 0; i < 5; i++) threads[i].join();
System.out.println("wykonane: " + done.get()); // 5
threads[9].join(); // nie wystartował, więc nie ma na co czekać
System.out.println("nadal: " + done.get());    // 5
for (int i = 5; i < 10; i++) threads[i].start();
for (int i = 5; i < 10; i++) threads[i].join();
System.out.println("wykonane: " + done.get()); // 10`) },
    30: { prompt: 'Porównaj, ile zyskują dwa rodzaje pracy na wątkach: 16 czekań po 50 ms i 16 obliczeń. Wypisz przyspieszenie dla obu i wyjaśnij różnicę.', hint: 'Czekanie przyspieszy prawie 16 razy, a obliczenia najwyżej tyle razy, ile jest rdzeni.', solution: imp('util.Arrays', 'util.Locale') + `static volatile long sink; // żeby kompilator nie usunął obliczeń

` + SLEEP + MEASURE + `static void compute() {
    long sum = 0;
    for (int i = 0; i < 40_000_000; i++) sum += i ^ (sum << 1);
    sink = sum;
}

static double speedup(Runnable task) throws InterruptedException {
    Runnable[] tasks = new Runnable[16];
    Arrays.fill(tasks, task);
    task.run(); // rozgrzewka
    long inOrder = measure(() -> {
        for (Runnable t : tasks) t.run();
    });
    return (double) inOrder / measure(() -> together(tasks));
}

` + main(`System.out.println("rdzenie:   " + Runtime.getRuntime().availableProcessors());
System.out.println(String.format(Locale.ROOT, "czekanie:  %.1fx", speedup(() -> sleep(50))));
System.out.println(String.format(Locale.ROOT, "obliczenia: %.1fx", speedup(() -> compute())));`) },
  },
  quiz: {
    1: Q('A', 'Czym jest proces?', ['Uruchomionym programem z własną pamięcią', 'Metodą uruchomioną w tle', 'Jedną instrukcją procesora', 'Plikiem .class na dysku'], 'Przeglądarka i twój program w Javie to dwa procesy. Nie widzą nawzajem swoich obiektów.'),
    2: Q('D', 'Czym jest wątek?', ['Osobnym programem z własną pamięcią', 'Klasą bez metod', 'Połączeniem z siecią', 'Ciągiem instrukcji wewnątrz procesu'], 'Proces może mieć wiele wątków i każdy wykonuje własny kod.'),
    3: Q('A', 'Co wątki jednego programu mają wspólne?', ['Obiekty i pola static', 'Zmienne lokalne metod', 'Nic, każdy ma własną pamięć', 'Miejsce w kodzie'], 'Dlatego łatwo przekazują sobie dane i równie łatwo psują je sobie nawzajem.'),
    4: Q('D', 'Jaką nazwę ma wątek, który wykonuje metodę main()?', ['Thread-0', 'root', 'java', 'main'], 'Thread-0 to domyślna nazwa pierwszego wątku utworzonego przez ciebie.'),
    5: Q('A', 'Program tylko wypisuje „Hello”. Ile wątków działa w JVM?', ['Kilka: main i pomocnicze', 'Dokładnie jeden, bo program jest prosty', 'Zero', 'Tyle, ile jest rdzeni'], 'JVM sama uruchamia wątki do sprzątania pamięci, kompilowania kodu i obsługi sygnałów.'),
    6: Q('A', 'Jak zobaczyć w kodzie listę działających wątków Javy?', ['Thread.getAllStackTraces().keySet()', 'System.getThreads()', 'Runtime.getRuntime().threads()', 'Thread.list()'], 'Dostaniesz mapę: wątek i linie kodu, w których jest. Z zewnątrz pokaże to polecenie jstack.'),
    7: Q('C', 'Czym współbieżność różni się od równoległości?', ['Niczym, to dwie nazwy tego samego', 'Współbieżność wymaga dwóch komputerów', 'Współbieżne zadania mogą iść na zmianę, a równoległe działają naraz', 'Równoległość działa tylko na jednym rdzeniu'], 'Do współbieżności wystarczy jeden rdzeń. Równoległość wymaga co najmniej dwóch.'),
    8: Q('D', 'Czy na jednym rdzeniu mogą działać dwa wątki?', ['Nie, drugi zgłosi wyjątek', 'Nie, trzeba dwóch rdzeni', 'Tak, ale tylko wątki JVM', 'Tak, system przełącza się między nimi'], 'Dzieje się to wiele razy na sekundę, więc wygląda jak działanie naraz.'),
    9: Q('D', 'Jak sprawdzić liczbę rdzeni dostępnych dla programu?', ['Thread.activeCount()', 'System.cores()', 'Thread.currentThread().getId()', 'Runtime.getRuntime().availableProcessors()'], 'W kontenerze może to być mniej niż w całym komputerze, bo JVM uwzględnia jego limit.'),
    10: Q('C', 'W której pracy wątki pomogą nawet na jednym rdzeniu?', ['Szukanie liczb pierwszych', 'Kompresja zdjęcia', 'Pobieranie 20 stron z sieci', 'Sortowanie tablicy w pamięci'], 'Program głównie czeka na odpowiedzi, a czekania mogą się nakładać.'),
    11: Q('A', 'W której pracy potrzebujesz wielu rdzeni, by wątki coś dały?', ['Obróbka tysiąca zdjęć', 'Czekanie na bazę danych', 'Pobieranie plików', 'Czekanie na kliknięcie'], 'Tu procesor cały czas liczy. Na jednym rdzeniu wątki tylko dzieliłyby się nim.'),
    12: Q('C', 'Dzielisz ciężkie obliczenia na 10 wątków, a rdzeń jest jeden. Co się stanie?', ['Przyspieszą 10 razy', 'Przyspieszą 2 razy', 'Potrwają tyle samo albo trochę dłużej', 'Program rzuci wyjątek z powodu braku rdzeni'], 'Praca do wykonania jest ta sama, a dochodzi przełączanie między wątkami.'),
    13: Q('C', 'Jak nadać wątkowi nazwę przy tworzeniu?', ['new Thread("a", zadanie)', 'Thread.named("a")', 'new Thread(zadanie, "a")', 'new Thread(zadanie).start("a")'], 'Nazwa pojawia się w dziennikach i śladach wywołań. „pobieranie-3” mówi więcej niż Thread-17.'),
    14: Q('B', 'Co robi thread.join()?', ['Uruchamia wątek', 'Czeka, aż ten wątek skończy', 'Łączy dwa wątki w jeden wspólny', 'Zatrzymuje ten wątek'], 'Czeka wątek, który wywołał join(). Ten, na który czeka, pracuje normalnie dalej.'),
    15: Q('D', 'Co robi thread.start()?', ['Wykonuje całe zadanie w bieżącym wątku', 'Czeka na koniec wątku', 'Tworzy nowy proces', 'Uruchamia nowy wątek i od razu wraca'], 'Kod po start() działa dalej, nie czekając na wynik.'),
    16: Q('C', 'Wywołujesz thread.run() zamiast start(). Co się stanie?', ['Wątek ruszy szybciej', 'Kod się nie skompiluje', 'Zadanie wykona się w bieżącym wątku', 'Zadanie wykona się dwa razy'], 'To zwykłe wywołanie metody. Program działa, tylko nic nie dzieje się naraz, więc błąd łatwo przeoczyć.'),
    17: Q('A', 'Dwa razy Thread.sleep(100), jedno po drugim. Ile to potrwa?', ['Około 200 ms', 'Około 100 ms', 'Około 50 ms', 'Dokładnie 200 ms co do mikrosekundy'], 'sleep() czeka co najmniej podany czas. Zwykle wyjdzie trochę więcej.'),
    18: Q('C', 'Dwa wątki śpią po 100 ms i startują razem. Ile to potrwa?', ['Około 200 ms', 'Około 50 ms', 'Około 100 ms', 'Zależy od liczby rdzeni'], 'Czekania się nakładają. Śpiący wątek nie potrzebuje rdzenia.'),
    19: Q('B', 'Jeden kucharz robi na zmianę zupę i sałatkę. Co to przypomina?', ['Równoległość', 'Współbieżność na jednym rdzeniu', 'Dwa procesy', 'Pracę po kolei'], 'Oba dania są w toku, choć w danej chwili kucharz robi tylko jedną czynność.'),
    20: Q('A', 'Dwóch kucharzy, każdy w tej samej chwili robi inne danie. Co to przypomina?', ['Równoległość na dwóch rdzeniach', 'Współbieżność na jednym rdzeniu', 'Pracę po kolei', 'Jeden wątek'], 'Praca naprawdę dzieje się naraz, a nie na zmianę.'),
    21: Q('C', 'Wątek A zapisał coś do wspólnej listy. Czy wątek B może ją odczytać?', ['Nie, ma własną kopię', 'Nie, trzeba ją najpierw wysłać przez sieć', 'Tak, to ten sam obiekt', 'Tak, ale tylko po ponownym uruchomieniu'], 'Trzeba jednak zadbać o kolejność i widoczność zmian, np. przez join(). Więcej w dalszych lekcjach.'),
    22: Q('B', 'Dwa wątki wykonują tę samą metodę ze zmienną lokalną int i. Ile jest zmiennych i?', ['Jedna wspólna', 'Dwie, każdy wątek ma swoją', 'Żadnej', 'Tyle, ile rdzeni'], 'Zmienne lokalne leżą na stosie, a każdy wątek ma własny stos.'),
    23: Q('D', 'Co wypisze:', ['B', 'A', 'AB', 'BA'], 'a.join() pozwala przejść dalej dopiero, gdy A jest już wypisane.', M('', 'Thread a = new Thread(() -> System.out.print("B"));\nThread b = new Thread(() -> System.out.print("A"));\na.start();\na.join();\nb.start();\nb.join();')),
    24: Q('C', 'Co wypisze:', ['robot', 'Thread-0', 'main', 'nic'], 'run() wywołano jak zwykłą metodę, więc kod wykonał wątek main.', M('', 'Thread thread = new Thread(() -> System.out.println(Thread.currentThread().getName()), "robot");\nthread.run();')),
    25: Q('C', 'Uruchamiasz trzy wątki po kolei: A, B, C. W jakiej kolejności wypiszą swoje litery?', ['Zawsze A, B, C', 'Zawsze C, B, A', 'Dowolnej, może być inna za każdym razem', 'Alfabetycznie'], 'O kolejności decyduje system. To, że dziś wyszło ABC, niczego nie gwarantuje.'),
    26: Q('A', 'Program raz wypisuje „AB”, a raz „BA”. Co najlepiej to wyjaśnia?', ['Dwa wątki ścigają się o wypisanie', 'Błąd w System.out', 'Za mało pamięci', 'Zła wersja Javy'], 'Jeśli kolejność jest ważna, wymuś ją, np. przez join().'),
    27: Q('B', 'Który kod naprawdę wykona dwa pobierania naraz?', ['a.start(); a.join(); b.start(); b.join();', 'a.start(); b.start(); a.join(); b.join();', 'a.run(); b.run();', 'a.join(); b.join(); a.start(); b.start();'], 'Najpierw uruchom wszystkie, potem czekaj. W pierwszym kodzie b rusza dopiero po zakończeniu a.'),
    28: Q('A', 'Serwer ma 8 rdzeni i 200 wątków czekających na bazę danych. Czy to błąd?', ['Nie, czekające wątki nie zajmują rdzeni', 'Tak, wątków nie może być więcej niż rdzeni', 'Tak, 192 z nich nigdy nie ruszą', 'Nie, każdy rdzeń ma 200 wątków'], 'Tak działa większość serwerów. Limit wyznacza raczej pamięć i sama baza.'),
    29: Q('D', 'Ciężkie obliczenia, 8 rdzeni. Ile wątków na początek?', ['1', '80', '1000', '8'], 'Więcej wątków niż rdzeni nie przyspieszy liczenia, a doda przełączanie.'),
    30: Q('C', 'Ile razy można uruchomić ten sam obiekt Thread?', ['Dowolnie wiele', 'Dwa razy', 'Raz', 'Tyle, ile jest rdzeni'], 'Drugi start() rzuci IllegalThreadStateException. Do ponownej pracy utwórz nowy wątek.'),
    31: Q('D', 'Metoda main() się skończyła, a zwykły wątek nadal pracuje. Co z programem?', ['Zamyka się od razu', 'Rzuca wyjątek', 'Wątek przechodzi do innego procesu', 'Działa, aż wątek skończy'], 'JVM czeka na wszystkie zwykłe wątki. Nie czeka tylko na wątki daemon.'),
    32: Q('A', 'Który wątek nie powstrzyma JVM przed zakończeniem?', ['Wątek daemon', 'Każdy wątek z nazwą', 'Wątek main', 'Wątek utworzony lambdą'], 'Ustawia się to przez setDaemon(true) przed start(). Nie powierzaj mu zapisu danych, bo może zostać przerwany.'),
    33: Q('A', 'Wątek roboczy rzucił wyjątek. Co z wątkiem main?', ['Działa dalej', 'Dostaje ten sam wyjątek', 'Zatrzymuje się i czeka', 'Uruchamia wątek ponownie'], 'Wyjątek kończy tylko swój wątek i trafia na konsolę. join() też go nie przekaże.'),
    34: Q('D', 'Otaczasz thread.start() blokiem try-catch. Czy złapie wyjątek z zadania?', ['Tak, zawsze', 'Tak, jeśli zadanie jest bardzo krótkie', 'Tak, po wywołaniu join()', 'Nie, wyjątek powstał w innym wątku'], 'Łap go wewnątrz zadania albo ustaw setUncaughtExceptionHandler().'),
    35: Q('A', 'Czemu nie tworzy się wątku do dodania dwóch liczb?', ['Uruchomienie trwa dłużej niż dodawanie', 'Wątki nie umieją dodawać', 'Wynik byłby zaokrąglony', 'Java na to nie pozwala'], 'Start wątku to dziesiątki, a czasem setki mikrosekund. Dodawanie trwa mniej niż nanosekundę.'),
    36: Q('D', 'Dwa programy w Javie działają na jednym komputerze. Czy pole static jest dla nich wspólne?', ['Tak, static jest jedno na komputer', 'Tak, jeśli klasa ma tę samą nazwę', 'Tak, ale tylko do odczytu', 'Nie, każdy proces ma własne'], 'Programy wymieniają dane przez plik, sieć albo bazę.'),
    37: Q('A', 'Czemu komunikacja wątków jest szybsza niż dwóch procesów?', ['Wątki widzą te same obiekty', 'Wątki używają szybszej sieci', 'Procesy nie mogą się komunikować', 'Wątki kompresują dane'], 'Wystarczy przekazać obiekt. Procesy muszą dane zapisać, przesłać i odczytać.'),
    38: Q('B', 'Jeden wątek w serwerze zajął całą pamięć programu. Kogo to dotknie?', ['Tylko jego', 'Wszystkie wątki programu', 'Tylko wątek main', 'Inne programy, ale nie ten'], 'Pamięć na obiekty jest wspólna, więc OutOfMemoryError może polecieć w dowolnym wątku.'),
    39: Q('C', 'Metoda bez końca wywołuje samą siebie w wątku roboczym. Co się stanie?', ['Cały program się zamknie', 'Wątek main dostanie StackOverflowError', 'Tylko ten wątek padnie ze StackOverflowError', 'Zabraknie miejsca na dysku'], 'Każdy wątek ma własny stos wywołań i przepełnia tylko swój.'),
    40: Q('B', 'Okno programu zamarza podczas eksportu. Co zrobić?', ['Dodać sleep() w eksporcie', 'Przenieść eksport do innego wątku', 'Zwiększyć okno', 'Wykonać eksport dwa razy'], 'Wątek okna musi być wolny, żeby reagować na kliknięcia.'),
    41: Q('B', 'Co się dzieje, gdy system przełącza rdzeń na inny wątek?', ['Pierwszy wątek zaczyna od nowa', 'Zapamiętuje miejsce pierwszego i wznawia drugi', 'Pierwszy wątek się kończy', 'Tworzy się nowy proces'], 'Samo przełączenie też kosztuje. Przy zbyt wielu pracujących wątkach robi się to zauważalne.'),
    42: Q('B', 'Kiedy system może przerwać wątek i dać rdzeń innemu?', ['Tylko w sleep()', 'W dowolnej chwili, nawet w połowie counter++', 'Tylko po zakończeniu metody', 'Tylko na końcu pętli'], 'Dlatego wspólne dane trzeba chronić, nawet gdy zmiana mieści się w jednej linii.'),
    43: Q('A', 'Cztery wątki po 100 000 razy wykonują counter++ na wspólnym polu. Jaki będzie wynik?', ['Najczęściej mniej niż 400 000', 'Zawsze dokładnie 400 000', 'Zawsze trochę więcej niż 400 000', 'Zawsze 100 000'], 'counter++ to odczyt, dodanie i zapis. Dwa wątki mogą odczytać tę samą wartość i jedna zmiana przepada.'),
    44: Q('C', 'Czy dwa wątki czytające tę samą, niezmienianą listę sobie przeszkadzają?', ['Tak, zawsze', 'Tak, jeśli lista jest bardzo długa', 'Nie, kłopot robią dopiero zmiany', 'Nie, bo czytają po kolei'], 'Dlatego dane, których nie da się zmienić, są bardzo wygodne przy wątkach.'),
    45: Q('A', 'Jak bezpiecznie zebrać wyniki z czterech wątków bez wspólnego licznika?', ['Każdy zapisuje do swojej komórki tablicy, main sumuje po join()', 'Każdy dodaje do jednej zmiennej static bez żadnej ochrony', 'Każdy wypisuje wynik, a main czyta konsolę', 'Każdy tworzy własny proces'], 'Nikt nie zmienia cudzej komórki, a join() gwarantuje, że wynik jest już widoczny.'),
    46: Q('A', 'Odczytujesz wynik wątku przed join(). Co może się stać?', ['Wynik może nie być gotowy', 'Zawsze poleci wyjątek', 'join() wykona się samo z siebie', 'Wynik będzie podwojony'], 'Możesz zobaczyć 0 albo null. Najpierw join(), potem odczyt.'),
    47: Q('C', 'thread.join(500). Co oznacza 500?', ['Wątek będzie spał 500 ms', 'Wątek zostanie zatrzymany po 500 ms', 'Czekaj najwyżej 500 ms', 'Uruchom wątek 500 razy'], 'Po tym czasie main idzie dalej, a wątek nadal pracuje. Sprawdź to przez isAlive().'),
    48: Q('B', 'Co zwróci isAlive() dla wątku, który jeszcze nie wystartował?', ['true', 'false', 'null', 'Rzuci wyjątek'], 'true jest dopiero od start() do końca zadania.'),
    49: Q('B', 'Co zrobi join() na wątku, którego nie uruchomiono?', ['Będzie czekać bez końca', 'Wróci od razu', 'Uruchomi go', 'Rzuci IllegalThreadStateException'], 'Nie ma na co czekać. Zapomniany start() daje więc program, który nic nie robi i nie zgłasza błędu.'),
    50: Q('C', 'Czemu zadania dla wątków dobrze mierzyć przez System.nanoTime()?', ['Podaje dokładną datę', 'Działa tylko w wątkach', 'Nie zmienia się po przestawieniu zegara', 'Jest zawsze równe zeru na początku programu'], 'currentTimeMillis() może się cofnąć, gdy system poprawi godzinę.'),
    51: Q('D', 'Pierwszy pomiar programu wyszedł 3 razy gorszy niż następne. Czemu?', ['Wątki się zmęczyły', 'Zegar był zły', 'Program ma błąd', 'JVM na początku ładuje klasy i dopiero przyspiesza kod'], 'Zrób kilka rund i pomiń pierwsze. Do dokładnych pomiarów służy JMH.'),
    52: Q('A', '90% programu da się podzielić na wątki, a 10% musi iść po kolei. Ile razy najwyżej przyspieszy?', ['10 razy', '90 razy', 'Tyle, ile jest rdzeni', 'Bez ograniczeń'], 'Nawet gdy 90% zajmie zero czasu, zostaje 10% pierwotnego. To prawo Amdahla.'),
    53: Q('A', 'Program zyskał 3,5 raza na 4 rdzeniach. Czemu nie 4?', ['Część pracy idzie po kolei i dochodzi obsługa wątków', 'Jeden rdzeń zawsze jest wyłączony', 'Java używa najwyżej trzech rdzeni', 'Pomiar musi być błędny'], '3,5 raza to dobry wynik. Idealne przyspieszenie zdarza się rzadko.'),
    54: Q('A', 'Jak podzielić 10 zadań między 3 wątki, żeby skończyły w podobnym czasie?', ['Kolejne zadanie bierze ten, kto jest wolny', 'Pierwszy dostaje 8, a pozostałe po jednym', 'Każdy robi wszystkie 10', 'Wszystkie robi jeden wątek'], 'Tak działa pula wątków z kolejką. Stały podział jest gorszy, gdy zadania mają różną długość.'),
    55: Q('B', 'Co się dzieje z procesorem, gdy wątek wykonuje Thread.sleep(1000)?', ['Rdzeń czeka razem z nim', 'Rdzeń może zająć się innym wątkiem', 'Cały program stoi', 'Komputer zwalnia'], 'Śpiący wątek nic nie liczy. Zajmuje tylko trochę pamięci.'),
    56: Q('B', 'Pętla while (!done) {} czeka na inny wątek. Co jest nie tak?', ['Nic, to dobry sposób', 'Zajmuje cały rdzeń, choć nic nie robi', 'Skończy się po sekundzie', 'Kod się nie skompiluje'], 'Użyj join() albo innych sposobów czekania. Taka pętla może też nigdy nie zauważyć zmiany.'),
    57: Q('C', 'Thread.sleep() w metodzie main(). Kto zasypia?', ['Wszystkie wątki', 'Ostatnio utworzony wątek', 'Wątek, który to wywołał', 'Cały komputer'], 'sleep() jest metodą static i zawsze dotyczy bieżącego wątku, nawet zapisane jako other.sleep().'),
    58: Q('D', 'Chcesz sprawdzić, czemu działający program stoi. Co pokaże, gdzie są jego wątki?', ['javac', 'java -version', 'Wielkość pliku .jar programu', 'jstack z numerem procesu'], 'Dostaniesz nazwę, stan i linię kodu każdego wątku. Dobre nazwy bardzo tu pomagają.'),
    59: Q('D', 'Która praca najbardziej zyska na osobnym wątku?', ['Dodanie elementu do listy', 'Porównanie dwóch liczb', 'Odczyt zmiennej', 'Wysłanie 500 e-maili'], 'Każdy e-mail to czekanie na serwer poczty. Użytkownik nie musi stać i patrzeć.'),
    60: Q('B', 'Zadania muszą być wykonane w kolejności: pobierz, przetwórz, zapisz. Co dadzą trzy wątki dla jednego pliku?', ['Trzy razy szybszą pracę', 'Nic, każdy krok czeka na poprzedni', 'Pewny błąd kompilacji', 'Zapis przed pobraniem'], 'Zysk pojawi się przy wielu plikach: jeden się pobiera, gdy drugi jest przetwarzany.'),
    61: Q('C', 'Ile mniej więcej pamięci rezerwuje się na stos zwykłego wątku?', ['Około 1 bajt', 'Około 1 KB', 'Około 1 MB', 'Około 1 GB'], 'Dlatego nie tworzy się setek tysięcy zwykłych wątków. Lżejsze są wątki wirtualne z Javy 21.'),
    62: Q('D', 'Serwer tworzy nowy wątek dla każdego żądania bez ograniczeń. Co grozi przy dużym ruchu?', ['Odpowiedzi będą po kolei', 'Nic, tak jest najlepiej', 'Pliki zmienią nazwy', 'Zabraknie pamięci albo zasobów'], 'Pula wątków ogranicza ich liczbę, a pozostałe żądania czekają w kolejce.'),
    63: Q('B', 'Co daje pula wątków w porównaniu z new Thread() dla każdego zadania?', ['Pewną kolejność zadań', 'Używa tych samych wątków wiele razy', 'Usuwa potrzebę ochrony wspólnych danych', 'Przyspiesza procesor'], 'Nie płacisz za tworzenie wątku przy każdym zadaniu i masz nad nimi kontrolę.'),
    64: Q('D', 'W Javie 21 pojawiły się wątki wirtualne. Do czego są najlepsze?', ['Do ciężkich obliczeń', 'Do rysowania okien', 'Do jednego długiego zadania', 'Do wielu zadań, które głównie czekają'], 'Można mieć ich setki tysięcy. Obliczeń nie przyspieszą, bo rdzeni nie przybywa.'),
    65: Q('D', 'Co wypisze:', ['0', '3', 'Wyjątek', '6'], 'Każdy wątek zapisał do własnej komórki, a suma jest liczona po obu join().', M('', 'int[] results = new int[2];\nThread a = new Thread(() -> results[0] = 1 + 2);\nThread b = new Thread(() -> results[1] = 3);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(results[0] + results[1]);')),
    66: Q('D', 'Czy dwie karty w przeglądarce Chrome to zwykle wątki jednego procesu?', ['Tak, zawsze', 'Tak, i dlatego dzielą obiekty', 'Nie, to osobne komputery', 'Nie, zwykle osobne procesy'], 'Awaria jednej strony nie zamyka wtedy pozostałych. Ceną jest większe zużycie pamięci.'),
    67: Q('D', 'Kiedy osobny proces jest lepszy niż wątek?', ['Gdy trzeba dzielić listę', 'Gdy zadanie trwa milisekundę', 'Zawsze', 'Gdy awaria jednej części nie może zatrzymać drugiej'], 'Procesy są od siebie odcięte. Wątki mają wspólną pamięć, więc jeden może zaszkodzić wszystkim.'),
    68: Q('D', 'Kod z wątkami przeszedł test 100 razy. Czy jest poprawny?', ['Tak, 100 razy wystarczy', 'Tak, jeśli testy były szybkie', 'Tak, bo wątki działają zawsze tak samo', 'Niekoniecznie, rzadka kolejność mogła nie wystąpić'], 'Dlatego w takim kodzie liczy się przemyślenie zasad, a nie tylko uruchamianie.'),
    69: Q('C', 'Błąd z wątkami pojawia się na serwerze, a na laptopie nie. Czemu?', ['Laptop nie ma wątków', 'Serwer używa innej składni języka Java', 'Jest tam więcej rdzeni i większy ruch', 'Serwer nie używa pamięci wspólnej'], 'Inna liczba rdzeni i obciążenie zmieniają kolejność pracy wątków.'),
    70: Q('C', 'Dodanie println() sprawiło, że błąd z wątkami zniknął. Czy jest naprawiony?', ['Tak, println() chroni dane', 'Tak, jeśli zostawisz println()', 'Nie, zmienił się tylko czas', 'Nie, println() usuwa wątki'], 'Wypisywanie spowalnia wątki i ukrywa błąd. Wróci on w innym momencie.'),
    71: Q('B', 'Zmienna użyta w lambdzie dla wątku musi być...', ['static', 'niezmieniana po przypisaniu', 'typu String', 'publiczna'], 'Lambda dostaje kopię wartości. W pętli przypisz więc int index = i; i użyj index.'),
    72: Q('C', 'for (int i = 0; i < 3; i++) new Thread(() -> System.out.println(i)).start(); Co się stanie?', ['Wypisze 0, 1, 2 po kolei', 'Wypisze 3, 3, 3', 'Kod się nie skompiluje', 'Wypisze 0, 0, 0'], 'Zmienna i się zmienia, a lambda tego nie dopuszcza. Zrób w pętli kopię.'),
    73: Q('B', 'Program pobiera 100 stron po 200 ms każda, w 10 wątkach. Ile to potrwa w przybliżeniu?', ['20 sekund', '2 sekundy', '0,2 sekundy', '200 sekund'], 'Każdy wątek pobierze 10 stron: 10 × 200 ms = 2 s. Po kolei byłoby 20 s.'),
    74: Q('A', 'Zwiększasz liczbę wątków pobierających z 10 na 1000, a serwer zaczyna odmawiać. Co się stało?', ['Przeciążasz cudzy serwer', 'Skończyły się rdzenie', 'Java zabrania 1000 wątków', 'Strony zmieniły format'], 'Granicą bywa druga strona, a nie twój komputer. Ogranicz liczbę jednoczesnych zapytań.'),
    75: Q('D', 'Wątki pomocnicze JVM, np. GC. Co robi GC?', ['Uruchamia metodę main()', 'Zapisuje pliki', 'Sprawdza składnię', 'Zwalnia pamięć po niepotrzebnych obiektach'], 'Działa w tle. Czasem na krótką chwilę wstrzymuje wątki programu.'),
    76: Q('B', 'Lista wątków z getAllStackTraces() nie zawiera wątków GC. Czemu?', ['GC jest wyłączony', 'Pokazuje tylko wątki Javy, a GC należy do JVM', 'GC działa w innym komputerze', 'Mają zbyt długie nazwy'], 'Wątki GC zobaczysz w wyniku polecenia jstack.'),
    77: Q('A', 'Uruchamiasz 4 wątki obliczeń na laptopie z 8 rdzeniami. Ile procent procesora pokaże system?', ['Około 50%', 'Około 100%', 'Około 4%', 'Zawsze 0%'], 'Pracują 4 rdzenie z 8. Jeden wątek obliczeń dałby około 12%.'),
    78: Q('C', 'Program działa wolno, a procesor pokazuje 3%. Co to sugeruje?', ['Za dużo obliczeń', 'Za wolny procesor', 'Program głównie na coś czeka', 'Za dużo rdzeni'], 'Szukaj wolnej sieci, bazy albo dysku. Tu wątki mogą pomóc.'),
    79: Q('D', 'Komu przydzielić wątek, decyduje:', ['Metoda main()', 'Kompilator javac', 'Kolejność wywołań start()', 'System operacyjny'], 'Program może tylko prosić, np. priorytetem. Nie opieraj na tym poprawności.'),
    80: Q('A', 'Czego brakuje: Thread t = new Thread(() -> save()); t.join();', ['t.start()', 't.run()', 't.close()', 't.stop()'], 'Bez start() zadanie się nie wykona, a join() wróci od razu. Program nie zgłosi żadnego błędu.'),
    81: Q('D', 'Dwa wątki wypisują tekst przez System.out.println(). Czy litery z dwóch linii mogą się wymieszać?', ['Tak, zawsze się mieszają', 'Tak, ale tylko polskie', 'Nie, wątki wypisują po kolei uruchomienia', 'Nie, ale kolejność linii może być różna'], 'Jedno println() wypisuje całą linię na raz. Dwa osobne print() mogą się już przepleść.'),
    82: Q('C', 'Kiedy wątek kończy pracę?', ['Po wywołaniu join()', 'Po jednej sekundzie', 'Gdy skończy się jego zadanie albo poleci wyjątek', 'Dopiero po zakończeniu metody main()'], 'Nie trzeba go zamykać. Pętla bez końca sprawi jednak, że nigdy się nie skończy.'),
    83: Q('B', 'Czy da się bezpiecznie zatrzymać cudzy wątek siłą przez stop()?', ['Tak, to zalecany sposób', 'Nie, trzeba go poprosić, np. przez interrupt()', 'Tak, ale tylko wątek main', 'Nie, wątków nigdy nie da się zakończyć'], 'stop() w nowych wersjach Javy rzuca wyjątek. Wątek sam sprawdza prośbę i kończy pracę porządnie.'),
    84: Q('B', 'Czemu „więcej wątków = szybciej” to zły skrót?', ['Wątki zawsze spowalniają', 'Zysk kończy się na rdzeniach, sieci lub bazie', 'Java używa jednego rdzenia', 'Wątki działają tylko w nocy'], 'Po przekroczeniu granicy wątki tylko czekają na siebie. Dlatego mierzy się różne liczby.'),
    85: Q('B', 'Baza danych ma 10 połączeń, a zapytania wysyła 100 wątków. Co się dzieje?', ['Baza przyspiesza 10 razy', '90 wątków czeka na wolne połączenie', 'Każde połączenie dzieli się na 10', 'Baza sama tworzy brakujące połączenia'], 'Najwęższe miejsce wyznacza tempo całości.'),
    86: Q('D', 'Od czego zacząć przyspieszanie wolnego programu?', ['Od dodania wątków', 'Od kupna procesora', 'Od przepisania go w innym języku', 'Od zmierzenia, co trwa najdłużej'], 'Często winne jest jedno złe zapytanie do bazy albo pętla w pętli. Wątki tego nie naprawią.'),
    87: Q('D', 'Zapis: thread.start() dwa razy z rzędu na tym samym obiekcie. Co zrobi drugi?', ['Uruchomi drugą kopię', 'Nic', 'Poczeka na pierwszy', 'Rzuci IllegalThreadStateException'], 'Do drugiej pracy utwórz nowy obiekt Thread z tym samym zadaniem.'),
    88: Q('C', 'Co wypisze:', ['true false', 'true true', 'false false', 'false true'], 'Przed start() wątek jeszcze nie działa, a po join() już nie działa.', M('', 'Thread thread = new Thread(() -> {});\nboolean before = thread.isAlive();\nthread.start();\nthread.join();\nSystem.out.println(before + " " + thread.isAlive());')),
    89: Q('B', 'Obliczasz sumę w 8 wątkach i wynik czasem jest inny. Co jest najbardziej podejrzane?', ['Zły typ long', 'Wspólna zmienna bez ochrony', 'Za dużo rdzeni', 'Metoda join()'], 'Daj każdemu wątkowi własną zmienną lokalną i zsumuj na końcu.'),
    90: Q('A', 'Pracownik biurowy to wątek, a biuro to proces. Co oznacza wspólna szafa z dokumentami?', ['Obiekty w pamięci programu', 'Zmienne lokalne', 'Procesor', 'Dysk zupełnie innego komputera'], 'Każdy może do niej sięgnąć, więc trzeba się umówić, kto i kiedy coś zmienia.'),
    91: Q('A', 'Serwer Spring Boot dostaje 50 żądań naraz. Kto je obsługuje?', ['Wątki z puli serwera, każde żądanie w swoim', 'Wątek main, jedno po drugim', '50 osobnych procesów', 'Przeglądarka użytkownika'], 'Dlatego pola w kontrolerze są wspólne dla wszystkich żądań. Nie trzymaj w nich danych jednego klienta.'),
    92: Q('C', 'W kontrolerze jest pole private String currentUser. Co może się stać przy dwóch żądaniach?', ['Nic, każde ma własne pole', 'Serwer odrzuci drugie', 'Jedna osoba zobaczy dane drugiej', 'Pole będzie zawsze puste'], 'Obiekt kontrolera jest jeden, a wątków wiele. Użyj zmiennej lokalnej.'),
    93: Q('A', 'Które dane są bezpieczne bez żadnej ochrony?', ['Zmienna lokalna typu int', 'Pole static int', 'Wspólna ArrayList', 'Pole w jednym wspólnym obiekcie'], 'Inne wątki nie mają do niej dostępu.'),
    94: Q('B', 'Trzy wątki dodają elementy do wspólnej ArrayList. Co może się stać?', ['Nic, lista jest bezpieczna', 'Zgubione elementy albo wyjątek', 'Elementy się posortują', 'Lista zmieni się w zwykłą tablicę'], 'ArrayList nie jest przygotowana na wiele wątków. Są do tego osobne kolekcje, np. ConcurrentLinkedQueue.'),
    95: Q('B', 'Test wywołuje kod uruchamiający wątek i od razu sprawdza wynik. Czemu czasem nie przechodzi?', ['JUnit w ogóle nie obsługuje wątków', 'Test nie czeka na koniec wątku', 'Wątek działa tylko w main()', 'Asercje są wolne'], 'Dodaj join() z limitem czasu. Zgadywanie przez sleep() daje testy raz dobre, raz złe.'),
    96: Q('D', 'Która para jest dobrana dobrze?', ['Pobieranie plików: dużo obliczeń', 'Szukanie liczb pierwszych: czekanie', 'Sortowanie: czekanie na sieć', 'Zapytanie do bazy: czekanie'], 'Przy bazie liczy głównie jej serwer, a twój wątek czeka na wynik.'),
    97: Q('C', 'Zadanie czeka 90 ms i liczy 10 ms. Ile takich wątków zajmie mniej więcej jeden rdzeń?', ['1', '2', '10', '100'], 'Jeden wątek używa rdzenia przez 10% czasu, więc zmieści się ich około dziesięciu.'),
    98: Q('B', 'Kolega mówi: „mamy jeden rdzeń, więc wyścigów o dane nie będzie”. Czy ma rację?', ['Tak, wyścigi wymagają dwóch rdzeni', 'Nie, przełączenie może nastąpić w połowie zmiany', 'Tak, bo wątki idą po kolei', 'Nie, bo jeden rdzeń nie uruchomi wątków'], 'counter++ może zostać przerwane między odczytem a zapisem także na jednym rdzeniu.'),
    99: Q('B', 'Jak najprościej uniknąć kłopotów ze wspólnymi danymi?', ['Dodać więcej wątków', 'Nie zmieniać wspólnych danych', 'Używać dłuższych nazw', 'Wywoływać run()'], 'Każdy wątek pracuje na swoim, a wyniki łączy jeden. Ochronę dodawaj dopiero, gdy to niemożliwe.'),
    100: Q('C', 'Które zdanie jest prawdziwe?', ['Wątki zawsze przyspieszają program', 'Każdy wątek ma własną kopię obiektów', 'start() nie czeka na koniec zadania', 'Kolejność start() to kolejność zakończenia'], 'start() tylko uruchamia wątek i od razu wraca. Do czekania służy join().'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [16, 18, 27, 80], svg: ['warstwy', { title: 'Dwa pobierania po 100 ms',
      alt: 'start start join join trwa 100 ms, start join start join 200 ms, run run 200 ms, bez start zero.',
      rows: [{ name: 'najpierw 2x start', desc: 'potem 2x join, czekania się nakładają', tag: '100 ms', tone: 'ok' }, { name: 'start i od razu join', desc: 'drugi rusza dopiero po pierwszym', tag: '200 ms', tone: 'host' }, { name: 'run, run', desc: 'wszystko robi main', tag: '200 ms', tone: 'no' }, { name: 'join bez start', desc: 'nic się nie wykona', tag: '0 ms', tone: 'no' }], note: 'Najpierw uruchom wszystkie, potem czekaj na wszystkie.' }] },
    { plik: 'q-licznik', pytania: [42, 43, 89, 98], svg: ['przeplyw', { title: 'Jak ginie jedna zmiana licznika?',
      alt: 'Oba wątki czytają 5, oba liczą 6, oba zapisują 6. Zamiast 7 jest 6.',
      steps: [{ code: 'A czyta', lines: ['counter = 5'], tone: 'net' }, { code: 'B czyta', lines: ['też 5'], tone: 'host' }, { code: 'A zapisuje', lines: ['6'], tone: 'net' }, { code: 'B zapisuje', lines: ['też 6'], tone: 'host' }, { code: 'wynik 6', lines: ['miało być 7'], tone: 'no' }],
      note: 'counter++ wygląda na jeden krok, a są to trzy.' }] },
    { plik: 'q-stos', pytania: [3, 22, 38, 39, 93], svg: ['warstwy', { title: 'Gdzie leżą dane?',
      alt: 'Stos osobny dla każdego wątku, sterta z obiektami wspólna dla wszystkich.',
      rows: [{ name: 'stos wątku A', desc: 'jego zmienne lokalne i wywołania', tag: 'tylko A', tone: 'net' }, { name: 'stos wątku B', desc: 'jego zmienne lokalne i wywołania', tag: 'tylko B', tone: 'net' }, { name: 'sterta', desc: 'obiekty, listy, pola', tag: 'A i B', tone: 'host' }], note: 'Zmienna lokalna może jednak wskazywać na wspólny obiekt ze sterty.' }] },
    { plik: 'q-ile', pytania: [28, 29, 84, 85, 97], svg: ['warstwy', { title: 'Ile wątków na 8 rdzeniach?',
      alt: 'Same obliczenia 8. Połowa czekania 16. 90 procent czekania 80. Limit może narzucić baza.',
      rows: [{ name: 'same obliczenia', desc: '0% czekania', tag: 'około 8', tone: 'host' }, { name: 'pół na pół', desc: '50% czekania', tag: 'około 16', tone: 'net' }, { name: 'głównie czekanie', desc: '90% czekania', tag: 'około 80', tone: 'ok' }, { name: 'baza: 10 połączeń', desc: 'więcej i tak czeka w kolejce', tag: '10 naraz', tone: 'no' }], note: 'To punkt startu. Ostateczną liczbę daje pomiar.' }] },
    { plik: 'q-wyjatek', pytania: [31, 32, 33, 34], svg: ['warstwy', { title: 'Kto na kogo wpływa?',
      alt: 'Koniec main nie kończy zwykłych wątków, kończy daemony. Wyjątek kończy tylko swój wątek.',
      rows: [{ name: 'main się kończy', desc: 'zwykły wątek pracuje dalej', tag: 'JVM czeka', tone: 'ok' }, { name: 'zostały daemony', desc: 'nie ma już zwykłych wątków', tag: 'JVM kończy', tone: 'host' }, { name: 'wyjątek w wątku', desc: 'pada tylko ten wątek', tag: 'main działa', tone: 'net' }, { name: 'System.exit()', desc: 'z dowolnego wątku', tag: 'koniec', tone: 'no' }], note: 'Wątek main nie dostaje cudzych wyjątków. Trafiają na konsolę lub do handlera.' }] },
  ],
};
