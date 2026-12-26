// 05/03 Runnable
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const RUN = `static void runInThread(Runnable task, String name) throws InterruptedException {
    Thread thread = new Thread(task, name);
    thread.start();
    thread.join();
}

`;
const COUNTER = `static class Counter implements Runnable {
    int count = 0;

    @Override
    public void run() {
        count++;
    }
}`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'W poprzedniej lekcji zadanie i wątek były jedną klasą. `Runnable` je rozdziela: ty opisujesz pracę, a osobno decydujesz, kto ją wykona. Tak pisze się wątki w dzisiejszych projektach.' },
    { naglowek: 'Czym jest Runnable — i czym NIE jest', nowyNaglowek: 'Czym jest Runnable?', tekst: '`Runnable` to interfejs z jedną metodą `void run()`. Opisuje pracę do wykonania. Sam nie jest wątkiem i niczego nie uruchamia.\n\nTo samo zadanie możesz dać nowemu wątkowi, puli wątków albo po prostu wywołać w teście.' },
    { naglowek: 'Runnable jako przepis, Thread jako kucharz', nowyNaglowek: 'Przepis i kucharz', tekst: '`Runnable` to przepis, a `Thread` to kucharz. Przepis sam niczego nie ugotuje. Z jednego może korzystać wielu kucharzy naraz. Zwykły `Thread` dostaje jeden przepis i po nim kończy pracę, a kucharz z puli bierze następny.' },
    { naglowek: 'Oddzielenie zadania od mechanizmu wykonania', nowyNaglowek: 'Praca osobno, wykonawca osobno', tekst: 'Zmieniasz wykonawcę bez zmiany zadania:', kod: `Runnable report = new ReportTask("maj");

report.run();                         // teraz, w bieżącym wątku
new Thread(report, "raport").start(); // w nowym wątku
pool.execute(report);                 // w wątku z puli`, grafika: { plik: 'wykonawcy', svg: ['warstwy', { title: 'Jedno zadanie, różni wykonawcy',
      alt: 'run w bieżącym wątku, new Thread start w nowym, pool execute w puli, startVirtualThread w lekkim wątku.',
      rows: [{ name: 'task.run()', desc: 'bieżący wątek, np. w teście', tag: 'od razu', tone: 'brak' }, { name: 'new Thread(task)', desc: 'nowy wątek tylko dla tego zadania', tag: 'po start()', tone: 'net' }, { name: 'pool.execute(task)', desc: 'wolny wątek z puli', tag: 'z kolejki', tone: 'ok' }, { name: 'virtual thread', desc: 'lekki wątek, dobry do czekania', tag: 'Java 21', tone: 'vio' }], note: 'Klasa zadania w każdym przypadku jest ta sama.' }] } },
    { naglowek: 'Najprostszy przykład: klasa implementująca Runnable', nowyNaglowek: 'Pierwsze zadanie', tekst: 'Klasa zadania nie ma metod `start()` ani `getName()`. Należą do `Thread`:', kod: `class ReportTask implements Runnable {
    private final String month;

    ReportTask(String month) {
        this.month = month;
    }

    @Override
    public void run() {
        System.out.println("raport za " + month + ", wątek " + Thread.currentThread().getName());
    }
}

Thread thread = new Thread(new ReportTask("maj"), "raport");
thread.start();
thread.join();` },
    { naglowek: 'Praktyczny przypadek: ta sama instancja Runnable w wielu wątkach', nowyNaglowek: 'Jeden obiekt w kilku wątkach', tekst: '`Thread` nie kopiuje zadania. Dwa wątki z tym samym obiektem mają więc wspólne pola:', kod: `Counter shared = new Counter();
new Thread(shared).start();
new Thread(shared).start();        // to samo pole count

new Thread(new Counter()).start(); // własne pole count
new Thread(new Counter()).start(); // własne pole count`, grafika: { plik: 'wspolne', svg: ['warstwy', { title: 'Dwa wątki po 1000 zwiększeń',
      alt: 'Wspólny obiekt bez ochrony najwyżej 2000, dwa obiekty po 1000, zadanie bez pól bezpieczne.',
      rows: [{ name: 'jeden obiekt', desc: 'oba wątki zmieniają to samo pole', tag: 'nawet < 2000', tone: 'no' }, { name: 'dwa obiekty', desc: 'każdy wątek ma swoje pole', tag: '1000 i 1000', tone: 'ok' }, { name: 'pola final', desc: 'tylko do czytania', tag: 'bezpieczne', tone: 'ok' }, { name: 'zmienne w run()', desc: 'osobne przy każdym wywołaniu', tag: 'bezpieczne', tone: 'ok' }], note: 'Kłopot robi dopiero zmienianie wspólnego pola.' }] } },
    { naglowek: 'Co dzieje się przy new Thread(runnable).start()', nowyNaglowek: 'Krok po kroku', tekst: '1. `new Thread(task)` zapamiętuje, gdzie jest twoje zadanie.\n2. `start()` tworzy nowy wątek.\n3. Nowy wątek wywołuje `run()` z klasy `Thread`.\n4. To `run()` wywołuje `task.run()`, czyli twój kod.\n5. Gdy `task.run()` się skończy, wątek też się kończy. Obiekt zadania zostaje i można go użyć ponownie w nowym wątku.' },
    { naglowek: 'Runnable pozwala jednocześnie implementować inne interfejsy', nowyNaglowek: 'Klasa zachowuje swojego rodzica', tekst: 'Klasa zadania może dziedziczyć po innej klasie i mieć więcej interfejsów:', kod: `class PdfReport extends Report implements Runnable, Comparable<PdfReport> {
    // extends Report byłoby niemożliwe przy extends Thread
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pula wątków przyjmuje zadania, a nie wątki.\n- Planowanie: „uruchom co godzinę”.\n- Okna programów: `SwingUtilities.invokeLater(zadanie)`.\n- Sprzątanie przy zamykaniu aplikacji.\n\nGdy zadanie ma zwrócić wynik albo rzucić zwykły wyjątek, użyj `Callable`. Ma metodę `call()`.' },
    { naglowek: 'Pułapka: mylenie Runnable z gotowym wątkiem', nowyNaglowek: 'Pułapki', tekst: '- `task.run()` nie tworzy wątku.\n- `new Thread(task)` bez `start()` też niczego nie uruchomi, a błędu nie będzie.\n- Wspólny obiekt zadania to wspólne pola.\n- `run()` nic nie zwraca. Wynik odczytaj z pola po `join()`.\n- `run()` nie może mieć `throws`. Obsłuż wyjątek w środku.' },
    { naglowek: 'runnable.run() zamiast new Thread(runnable).start()', nowyNaglowek: 'Źle: zadanie robi main', tekst: 'Okno programu nie zareaguje, dopóki eksport się nie skończy:', kod: `Runnable export = new ExportTask();
export.run(); // zwykłe wywołanie metody w bieżącym wątku` },
    { naglowek: 'Naprawa: owiń w Thread i wywołaj start()', nowyNaglowek: 'Dobrze: przekaż zadanie wątkowi', tekst: 'Możesz dodać nazwę, przyda się w dzienniku:', kod: `Runnable export = new ExportTask();
new Thread(export, "eksport").start();` },
    { naglowek: 'Kiedy Runnable, a kiedy extends Thread', nowyNaglowek: 'Runnable, Callable czy Thread?', tekst: '- `Runnable`: praca bez wyniku. Domyślny wybór.\n- `Callable`: praca z wynikiem lub wyjątkiem.\n- `extends Thread`: rzadko, gdy zmieniasz zachowanie samego wątku.\n\nKrótkie zadania zapiszesz jako lambdę. Osobna klasa ma sens, gdy zadanie ma dane, wynik albo więcej niż kilka linii.' },
    { naglowek: 'Podsumowanie', tekst: '`Runnable` opisuje pracę, a wykonuje ją wątek albo pula. Samo zadanie nie działa w tle, dopóki ktoś go nie uruchomi. Jeden obiekt możesz dać wielu wątkom, ale wtedy dzielą one jego pola. Dane podawaj przez konstruktor i trzymaj w polach final.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz GreetingTask implements Runnable, która wypisuje powitanie i nazwę wątku. Uruchom to samo zadanie przez run() i w nowym wątku.', hint: 'Zadanie nie ma getName(). Użyj Thread.currentThread().getName().', solution: `static class GreetingTask implements Runnable {
    @Override
    public void run() {
        System.out.println("cześć z " + Thread.currentThread().getName());
    }
}

` + main(`Runnable task = new GreetingTask();
task.run(); // cześć z main
Thread thread = new Thread(task, "pomocnik");
thread.start(); // cześć z pomocnik
thread.join();`) },
    2: { prompt: 'Zadanie dostaje tekst w konstruktorze i go wypisuje. Nie pozwól na pusty tekst. Uruchom trzy zadania po kolei w osobnych wątkach.', hint: 'Sprawdź tekst w konstruktorze. Wyjątek dostanie wtedy main, a nie wątek.', solution: `static class MessageTask implements Runnable {
    private final String message;

    MessageTask(String message) {
        if (message == null || message.isBlank()) throw new IllegalArgumentException("pusty tekst");
        this.message = message;
    }

    @Override
    public void run() {
        System.out.println(message);
    }
}

` + main(`for (String text : new String[]{"raz", "dwa", "trzy"}) {
    Thread thread = new Thread(new MessageTask(text));
    thread.start();
    thread.join();
}
try {
    new MessageTask(" ");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // pusty tekst
}`) },
    3: { prompt: 'Przekaż jeden obiekt zadania dwóm wątkom. Pokaż przez System.identityHashCode(this), że oba używają tego samego obiektu.', hint: 'this w run() to obiekt zadania, a nie wątek.', solution: imp('util.Set', 'util.concurrent.ConcurrentHashMap') + `static class SharedTask implements Runnable {
    final Set<Integer> objects = ConcurrentHashMap.newKeySet();
    final Set<String> threads = ConcurrentHashMap.newKeySet();

    @Override
    public void run() {
        objects.add(System.identityHashCode(this));
        threads.add(Thread.currentThread().getName());
    }
}

` + main(`SharedTask task = new SharedTask();
Thread first = new Thread(task, "w1"), second = new Thread(task, "w2");
first.start();
second.start();
first.join();
second.join();
System.out.println("obiektów: " + task.objects.size() + ", wątków: " + task.threads.size()); // 1 i 2`) },
    4: { prompt: 'Zadanie zwiększa swoje pole count. Uruchom ten sam obiekt po kolei w czterech wątkach i wypisz licznik po każdym. Porównaj z nowym obiektem za każdym razem.', hint: 'Ten sam obiekt daje 1, 2, 3, 4. Nowe obiekty zawsze 1.', solution: RUN + COUNTER + '\n\n' + main(`Counter shared = new Counter();
for (int i = 1; i <= 4; i++) {
    runInThread(shared, "w" + i);
    Counter own = new Counter();
    runInThread(own, "w" + i);
    System.out.println("wspólny " + shared.count + ", własny " + own.count);
}`) },
    5: { prompt: 'Utwórz dwa wątki z tym samym zadaniem i różnymi nazwami. Wypisz nazwę przed startem i w run(). Do kogo należy nazwa: do zadania czy do wątku?', hint: 'new Thread(zadanie, "nazwa"). Nazwa należy do wątku.', solution: main(`Runnable task = () -> System.out.println("w run(): " + Thread.currentThread().getName());
for (String name : new String[]{"kopia", "wysyłka"}) {
    Thread thread = new Thread(task, name);
    System.out.println("przed:   " + thread.getName());
    thread.start();
    thread.join();
}`) },
    6: { prompt: 'Zbuduj w pętli pięć zadań wypisujących liczby 1–5 i uruchom je po kolei, każde w nowym wątku.', hint: 'Zrób w pętli kopię: int number = i. Zmiennej i lambda nie przyjmie, bo się zmienia.', solution: imp('util.ArrayList', 'util.List') + main(`List<Runnable> tasks = new ArrayList<>();
for (int i = 1; i <= 5; i++) {
    int number = i;
    tasks.add(() -> System.out.println(number));
}
for (Runnable task : tasks) {
    Thread thread = new Thread(task);
    thread.start();
    thread.join();
}`) },
    7: { prompt: 'Napisz PriorityTask implements Runnable, Comparable<PriorityTask>. Posortuj trzy zadania od najważniejszego (najwyższa liczba) i uruchom je po kolei.', hint: 'Integer.compare(other.priority, priority) daje kolejność malejącą.', solution: imp('util.ArrayList', 'util.Collections', 'util.List') + `static class PriorityTask implements Runnable, Comparable<PriorityTask> {
    private final String name;
    private final int priority;

    PriorityTask(String name, int priority) {
        this.name = name;
        this.priority = priority;
    }

    @Override
    public int compareTo(PriorityTask other) {
        return Integer.compare(other.priority, priority);
    }

    @Override
    public void run() {
        System.out.println(priority + ": " + name);
    }
}

` + main(`List<PriorityTask> tasks = new ArrayList<>(List.of(
        new PriorityTask("raport", 2), new PriorityTask("alarm", 3), new PriorityTask("sprzątanie", 1)));
Collections.sort(tasks);
for (PriorityTask task : tasks) {
    Thread thread = new Thread(task);
    thread.start();
    thread.join();
}
// alarm, raport, sprzątanie`) },
    8: { prompt: 'Zadanie liczy sumę 1–100 000 i zapisuje ją w polu. Odczytaj wynik po join(). Czemu trzeba mieć zmienną typu SumTask, a nie Runnable?', hint: 'Interfejs Runnable ma tylko run(). Metoda getResult() należy do twojej klasy.', solution: `static class SumTask implements Runnable {
    private final int max;
    private long result;

    SumTask(int max) {
        this.max = max;
    }

    @Override
    public void run() {
        long sum = 0;
        for (int i = 1; i <= max; i++) sum += i;
        result = sum;
    }

    long getResult() {
        return result;
    }
}

` + main(`SumTask task = new SumTask(100_000); // Runnable task nie miałby getResult()
Thread thread = new Thread(task);
thread.start();
thread.join();
System.out.println(task.getResult()); // 5000050000`) },
    9: { prompt: 'Napisz to samo powitanie jako extends Thread i jako Runnable. Spróbuj uruchomić każdą wersję dwa razy.', hint: 'Obiekt Thread rusza raz. Zadanie można dać następnemu wątkowi.', solution: `static class HelloThread extends Thread {
    @Override
    public void run() {
        System.out.println("cześć z podklasy Thread");
    }
}

static class HelloTask implements Runnable {
    @Override
    public void run() {
        System.out.println("cześć z zadania");
    }
}

` + main(`HelloThread thread = new HelloThread();
thread.start();
thread.join();
try {
    thread.start();
} catch (IllegalThreadStateException e) {
    System.out.println("drugi raz się nie da");
}
HelloTask task = new HelloTask();
for (int i = 0; i < 2; i++) {
    Thread worker = new Thread(task); // nowy wątek, to samo zadanie
    worker.start();
    worker.join();
}`) },
    10: { prompt: 'Zadanie odlicza od podanej liczby do zera. Liczba musi być dodatnia. Sprawdź 3 i −3. Kto dostanie wyjątek, gdy sprawdzisz to w konstruktorze, a kto, gdy w run()?', hint: 'Z konstruktora wyjątek dostaje kod tworzący zadanie. Z run() dostałby go tylko handler wątku.', solution: `static class Countdown implements Runnable {
    private final int from;

    Countdown(int from) {
        if (from <= 0) throw new IllegalArgumentException("liczba musi być dodatnia: " + from);
        this.from = from;
    }

    @Override
    public void run() {
        for (int i = from; i >= 0; i--) System.out.print(i + " ");
        System.out.println();
    }
}

` + main(`Thread thread = new Thread(new Countdown(3));
thread.start();
thread.join(); // 3 2 1 0
try {
    new Thread(new Countdown(-3)).start();
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // błąd widać od razu, przed startem
}`) },
    11: { prompt: 'Masz listę sześciu zadań po 50 ms. Wykonaj ją po kolei i naraz. Porównaj czasy.', hint: 'Po kolei: run() w pętli. Naraz: lista wątków, start() dla wszystkich, potem join().', solution: imp('util.ArrayList', 'util.Collections', 'util.List') + `static void pause() {
    try {
        Thread.sleep(50);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static void runAll(List<Runnable> tasks) throws InterruptedException {
    List<Thread> threads = new ArrayList<>();
    for (Runnable task : tasks) {
        Thread thread = new Thread(task);
        thread.start();
        threads.add(thread);
    }
    for (Thread thread : threads) thread.join();
}

` + main(`List<Runnable> tasks = Collections.nCopies(6, () -> pause());
long t0 = System.nanoTime();
for (Runnable task : tasks) task.run();
long t1 = System.nanoTime();
runAll(tasks);
long t2 = System.nanoTime();
System.out.println("po kolei: " + (t1 - t0) / 1_000_000 + " ms"); // około 300
System.out.println("naraz:    " + (t2 - t1) / 1_000_000 + " ms"); // około 50`) },
    12: { prompt: 'Jedno zadanie zwiększa swój licznik 100 000 razy. Uruchom je naraz w dwóch wątkach i porównaj wynik z 200 000. Popraw przez AtomicInteger.', hint: 'count++ to odczyt, dodanie i zapis. AtomicInteger.incrementAndGet() robi to w jednym kroku.', solution: imp('util.concurrent.atomic.AtomicInteger') + `static class CountTask implements Runnable {
    int plain = 0;
    final AtomicInteger atomic = new AtomicInteger();

    @Override
    public void run() {
        for (int i = 0; i < 100_000; i++) {
            plain++;
            atomic.incrementAndGet();
        }
    }
}

` + main(`CountTask task = new CountTask();
Thread first = new Thread(task), second = new Thread(task);
first.start();
second.start();
first.join();
second.join();
System.out.println("int:    " + task.plain);        // zwykle mniej niż 200000
System.out.println("Atomic: " + task.atomic.get()); // 200000`) },
    13: { prompt: 'Napisz metodę logged(nazwa, zadanie), która zwraca nowe zadanie: wypisuje początek, wykonuje pracę i zawsze wypisuje koniec.', hint: 'Zwróć lambdę, która wywołuje task.run() w bloku try-finally.', solution: RUN + `static Runnable logged(String name, Runnable task) {
    return () -> {
        System.out.println(name + ": początek");
        try {
            task.run(); // praca w tym samym wątku
        } finally {
            System.out.println(name + ": koniec");
        }
    };
}

` + main(`Runnable print = () -> System.out.println("drukuję fakturę");
runInThread(logged("faktura", print), "w1");
runInThread(logged("dwa razy", logged("faktura", print)), "w2"); // można składać`) },
    14: { prompt: 'Zadanie zapisuje linie do pliku i implementuje też AutoCloseable. Uruchom je w wątku, a plik zamknij przez try z zasobami. Czemu join() musi być wewnątrz try?', hint: 'Bez join() blok try skończyłby się wcześniej i zamknął plik w trakcie zapisu.', solution: imp('io.BufferedWriter', 'io.IOException', 'io.UncheckedIOException', 'nio.file.Files', 'nio.file.Path') + `static class WriteTask implements Runnable, AutoCloseable {
    private final BufferedWriter writer;

    WriteTask(Path file) throws IOException {
        writer = Files.newBufferedWriter(file);
    }

    @Override
    public void run() {
        try {
            for (int i = 1; i <= 3; i++) writer.write("linia " + i + "\\n");
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    @Override
    public void close() throws IOException {
        writer.close();
    }
}

` + main(`Path file = Files.createTempFile("zad", ".txt");
try (WriteTask task = new WriteTask(file)) {
    Thread thread = new Thread(task);
    thread.start();
    thread.join(); // najpierw koniec pracy, potem close()
}
System.out.println(Files.readAllLines(file)); // [linia 1, linia 2, linia 3]
Files.delete(file);`, 'IOException, InterruptedException') },
    15: { prompt: 'Dodawaj zadania z priorytetem do PriorityQueue, a jeden wątek niech wykonuje je od najwyższego. Dodaj wszystkie przed startem.', hint: 'poll() zwraca pierwsze zadanie albo null, gdy kolejka jest pusta.', solution: imp('util.Comparator', 'util.PriorityQueue', 'util.Queue') + `record Job(int priority, String name) implements Runnable {
    @Override
    public void run() {
        System.out.println(priority + " " + name);
    }
}

` + main(`Queue<Job> queue = new PriorityQueue<>(Comparator.comparingInt(Job::priority).reversed());
queue.add(new Job(5, "raport"));
queue.add(new Job(2, "archiwum"));
queue.add(new Job(9, "alarm"));
queue.add(new Job(8, "płatność"));
Thread worker = new Thread(() -> {
    Job job;
    while ((job = queue.poll()) != null) job.run(); // jeden wątek, wiele zadań
}, "wykonawca");
worker.start();
worker.join();
// 9 alarm, 8 płatność, 5 raport, 2 archiwum`) },
    16: { prompt: 'W jednej tablicy Runnable[] umieść: lambdę, odwołanie do metody, obiekt klasy i klasę anonimową. Uruchom wszystkie tym samym kodem.', hint: 'new Greeter()::hello to odwołanie do metody obiektu. Metoda nie może mieć parametrów, bo run() ich nie dostaje.', solution: RUN + `static class PrintTask implements Runnable {
    @Override
    public void run() {
        System.out.println("obiekt klasy");
    }
}

static class Greeter {
    void hello() {
        System.out.println("odwołanie do metody");
    }
}

` + main(`Runnable[] tasks = {
        () -> System.out.println("lambda"),
        new Greeter()::hello,
        new PrintTask(),
        new Runnable() {
            @Override
            public void run() {
                System.out.println("klasa anonimowa");
            }
        }
};
for (Runnable task : tasks) runInThread(task, "w"); // wątek nie widzi różnicy`) },
    17: { prompt: 'Napisz retry(zadanie, liczba prób), która zwraca zadanie powtarzane po wyjątku. Po ostatniej próbie ma przekazać wyjątek dalej. Sprawdź zadanie udane za trzecim razem.', hint: 'Pętla z try-catch. W ostatniej próbie rzuć złapany wyjątek ponownie.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static Runnable retry(Runnable task, int attempts) {
    return () -> {
        for (int i = 1; ; i++) {
            try {
                task.run();
                return;
            } catch (RuntimeException e) {
                System.out.println("próba " + i + ": " + e.getMessage());
                if (i == attempts) throw e;
            }
        }
    };
}

` + main(`AtomicInteger calls = new AtomicInteger();
Runnable flaky = () -> {
    if (calls.incrementAndGet() < 3) throw new IllegalStateException("brak sieci");
    System.out.println("wysłane");
};
runInThread(retry(flaky, 5), "wysyłka"); // dwie nieudane próby, potem wysłane`) },
    18: { prompt: 'Zapisz zadanie jako rekord z imieniem i listą zakupów. Zabezpiecz się przed zmianą listy z zewnątrz po utworzeniu zadania.', hint: 'Rekord może implementować Runnable. W konstruktorze zrób List.copyOf(items).', solution: imp('util.ArrayList', 'util.List') + RUN + `record ShoppingTask(String name, List<String> items) implements Runnable {
    ShoppingTask {
        items = List.copyOf(items); // własna kopia, której nikt nie zmieni
    }

    @Override
    public void run() {
        System.out.println(name + " kupuje " + items);
    }
}

` + main(`List<String> items = new ArrayList<>(List.of("chleb", "mleko"));
ShoppingTask task = new ShoppingTask("Ola", items);
items.add("telewizor");
runInThread(task, "zakupy"); // Ola kupuje [chleb, mleko]`) },
    19: { prompt: 'Zmierz czas utworzenia 10 000 zadań i czas wykonania ich przez jeden wątek. Porównaj z uruchomieniem osobnego wątku dla 1000 z nich.', hint: 'Zadania są tanie, wątki drogie. To powód istnienia puli wątków.', solution: imp('util.ArrayList', 'util.List', 'util.concurrent.atomic.AtomicInteger') + main(`AtomicInteger done = new AtomicInteger();
long t0 = System.nanoTime();
List<Runnable> tasks = new ArrayList<>();
for (int i = 0; i < 10_000; i++) tasks.add(() -> done.incrementAndGet());
long t1 = System.nanoTime();
Thread one = new Thread(() -> tasks.forEach(Runnable::run));
one.start();
one.join();
long t2 = System.nanoTime();
for (Runnable task : tasks.subList(0, 1000)) {
    Thread thread = new Thread(task);
    thread.start();
    thread.join();
}
long t3 = System.nanoTime();
System.out.println("utworzenie 10 000 zadań:   " + (t1 - t0) / 1000 + " µs");
System.out.println("10 000 w jednym wątku:     " + (t2 - t1) / 1000 + " µs");
System.out.println("1000 w osobnych wątkach:   " + (t3 - t2) / 1000 + " µs");
System.out.println(done.get()); // 11000`) },
    20: { prompt: 'Stara klasa ma metodę wykonaj(String), której nie możesz zmienić. Zrób z niej zadanie na dwa sposoby: klasą-adapterem i lambdą.', hint: 'Adapter trzyma obiekt i argument w polach, a run() wywołuje starą metodę.', solution: RUN + `static class OldPrinter {
    void wykonaj(String text) {
        System.out.println("stary kod: " + text);
    }
}

static class PrinterAdapter implements Runnable {
    private final OldPrinter printer;
    private final String text;

    PrinterAdapter(OldPrinter printer, String text) {
        this.printer = printer;
        this.text = text;
    }

    @Override
    public void run() {
        printer.wykonaj(text);
    }
}

` + main(`OldPrinter printer = new OldPrinter();
runInThread(new PrinterAdapter(printer, "adapter"), "w1");
runInThread(() -> printer.wykonaj("lambda"), "w2");`) },
    21: { prompt: 'Trzy etapy przetwarzają tekst: usuń spacje z brzegów, zamień na wielkie litery, dodaj wykrzyknik. Każdy to zadanie zapisujące wynik do swojej komórki. Czemu nie mogą działać naraz?', hint: 'Każdy etap czyta wynik poprzedniego, więc potrzebny jest join() po każdym.', solution: imp('util.Arrays') + RUN + main(`String[] steps = new String[4];
steps[0] = "  uwaga ";
Runnable[] stages = {
        () -> steps[1] = steps[0].strip(),
        () -> steps[2] = steps[1].toUpperCase(),
        () -> steps[3] = steps[2] + "!"
};
for (int i = 0; i < stages.length; i++) runInThread(stages[i], "etap-" + (i + 1));
System.out.println(Arrays.toString(steps)); // [  uwaga , uwaga, UWAGA, UWAGA!]
// Uruchomione naraz mogłyby trafić na null zamiast wyniku poprzednika.`) },
    22: { prompt: 'Napisz własną prostą kolejkę zadań: metoda submit() dodaje zadanie, a jeden wątek wykonuje je w kolejności dodania. Metoda close() ma dokończyć zadania i zatrzymać wątek.', hint: 'LinkedBlockingQueue.take() czeka na zadanie. Do zatrzymania dodaj specjalne zadanie końcowe.', solution: imp('util.concurrent.BlockingQueue', 'util.concurrent.LinkedBlockingQueue') + `static class TaskQueue {
    private static final Runnable STOP = () -> {};
    private final BlockingQueue<Runnable> queue = new LinkedBlockingQueue<>();
    private final Thread worker = new Thread(this::work, "kolejka");

    void start() {
        worker.start();
    }

    void submit(Runnable task) {
        queue.add(task);
    }

    void close() throws InterruptedException {
        queue.add(STOP);
        worker.join();
    }

    private void work() {
        try {
            while (true) {
                Runnable task = queue.take(); // czeka, gdy kolejka jest pusta
                if (task == STOP) return;
                try {
                    task.run();
                } catch (RuntimeException e) {
                    System.out.println("zadanie padło: " + e.getMessage()); // następne i tak ruszą
                }
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

` + main(`TaskQueue tasks = new TaskQueue();
tasks.start();
tasks.submit(() -> System.out.println("pierwsze w " + Thread.currentThread().getName()));
tasks.submit(() -> { throw new IllegalStateException("awaria"); });
tasks.submit(() -> System.out.println("trzecie w " + Thread.currentThread().getName()));
tasks.close();`) },
    23: { prompt: 'Policz silnie liczb 1–5 w pięciu wątkach naraz. Każde zadanie zapisuje wynik pod swoim indeksem wspólnej tablicy.', hint: 'Każde zadanie dostaje w konstruktorze liczbę i tablicę. Indeks to liczba − 1.', solution: imp('util.Arrays') + `static class FactorialTask implements Runnable {
    private final int n;
    private final long[] results;

    FactorialTask(int n, long[] results) {
        this.n = n;
        this.results = results;
    }

    @Override
    public void run() {
        long value = 1;
        for (int i = 2; i <= n; i++) value *= i;
        results[n - 1] = value;
    }
}

` + main(`long[] results = new long[5];
Thread[] threads = new Thread[5];
for (int n = 1; n <= 5; n++) {
    threads[n - 1] = new Thread(new FactorialTask(n, results));
    threads[n - 1].start();
}
for (Thread thread : threads) thread.join();
System.out.println(Arrays.toString(results)); // [1, 2, 6, 24, 120]`) },
    24: { prompt: 'Napisz TaskBuilder z metodami message(), delay() i times(), a build() niech zwraca Runnable. Zmiana buildera po build() nie może zmienić gotowego zadania.', hint: 'W build() skopiuj pola do zmiennych lokalnych i dopiero ich użyj w lambdzie.', solution: RUN + `static class TaskBuilder {
    private String message = "";
    private long delay = 0;
    private int times = 1;

    TaskBuilder message(String message) {
        this.message = message;
        return this;
    }

    TaskBuilder delay(long millis) {
        this.delay = millis;
        return this;
    }

    TaskBuilder times(int times) {
        this.times = times;
        return this;
    }

    Runnable build() {
        String text = message; // kopie z tej chwili
        long pause = delay;
        int count = times;
        return () -> {
            for (int i = 0; i < count; i++) {
                try {
                    Thread.sleep(pause);
                } catch (InterruptedException e) {
                    return;
                }
                System.out.println(text);
            }
        };
    }
}

` + main(`TaskBuilder builder = new TaskBuilder().message("tik").delay(20).times(2);
Runnable tick = builder.build();
builder.message("zmienione");
runInThread(tick, "zegar"); // tik, tik
runInThread(builder.times(1).build(), "zegar"); // zmienione`) },
    25: { prompt: 'Uruchom naraz trzy zadania, z których środkowe rzuca wyjątek. Pokaż, że pozostałe kończą pracę, i zapisz nazwę wątku, który padł.', hint: 'Handler ustaw przed start(). Nazwy zbieraj do ConcurrentLinkedQueue.', solution: imp('util.ArrayList', 'util.List', 'util.Queue', 'util.concurrent.ConcurrentLinkedQueue', 'util.concurrent.atomic.AtomicInteger') + main(`AtomicInteger finished = new AtomicInteger();
Queue<String> failed = new ConcurrentLinkedQueue<>();
Runnable good = () -> finished.incrementAndGet();
Runnable bad = () -> { throw new IllegalStateException("zły plik"); };

List<Thread> threads = new ArrayList<>();
int number = 1;
for (Runnable task : List.of(good, bad, good)) {
    Thread thread = new Thread(task, "zadanie-" + number++);
    thread.setUncaughtExceptionHandler((t, e) -> failed.add(t.getName() + ": " + e.getMessage()));
    thread.start();
    threads.add(thread);
}
for (Thread thread : threads) thread.join();
System.out.println("udane: " + finished.get()); // 2
System.out.println("nieudane: " + failed);      // [zadanie-2: zły plik]`) },
    26: { prompt: 'Napisz sequence(zadania...), która łączy kilka zadań w jedno wykonywane po kolei w jednym wątku. Pomnóż nią wartość 1 kolejno przez 2, 3 i 7.', hint: 'Lambda z pętlą po zadaniach. Wspólną wartość trzymaj w tablicy jednoelementowej.', solution: RUN + `static Runnable sequence(Runnable... tasks) {
    return () -> {
        for (Runnable task : tasks) task.run();
    };
}

` + main(`long[] value = {1};
Runnable all = sequence(
        () -> value[0] *= 2,
        () -> value[0] *= 3,
        () -> value[0] *= 7);
runInThread(all, "mnożenie");
System.out.println(value[0]); // 42`) },
    27: { prompt: 'Napisz timed(zadanie, lista), która mierzy czas zadania i dopisuje go do wspólnej listy. Uruchom 10 zadań naraz i policz średnią, minimum i maksimum.', hint: 'Collections.synchronizedList() chroni dodawanie. LongSummaryStatistics policzy wszystko naraz.', solution: imp('util.ArrayList', 'util.Collections', 'util.List', 'util.LongSummaryStatistics') + `static Runnable timed(Runnable task, List<Long> times) {
    return () -> {
        long start = System.nanoTime();
        try {
            task.run();
        } finally {
            times.add((System.nanoTime() - start) / 1_000_000);
        }
    };
}

static void pause(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

` + main(`List<Long> times = Collections.synchronizedList(new ArrayList<>());
List<Thread> threads = new ArrayList<>();
for (int i = 1; i <= 10; i++) {
    long millis = i * 10;
    Thread thread = new Thread(timed(() -> pause(millis), times));
    thread.start();
    threads.add(thread);
}
for (Thread thread : threads) thread.join();
LongSummaryStatistics stats = times.stream().mapToLong(Long::longValue).summaryStatistics();
System.out.println("pomiarów: " + stats.getCount()); // 10
System.out.println("min " + stats.getMin() + ", max " + stats.getMax() + ", średnia " + Math.round(stats.getAverage()) + " ms");`) },
    28: { prompt: 'Zadanie ma stan: CZEKA, PRACUJE, GOTOWE lub BŁĄD. Odczytaj go przed startem, w trakcie i po zakończeniu. Sprawdź też zadanie z wyjątkiem.', hint: 'Pole stanu oznacz jako volatile, bo main czyta je w trakcie pracy wątku.', solution: `enum Status { CZEKA, PRACUJE, GOTOWE, BŁĄD }

static class StatusTask implements Runnable {
    private final Runnable work;
    private volatile Status status = Status.CZEKA; // zmiany widać od razu w innych wątkach

    StatusTask(Runnable work) {
        this.work = work;
    }

    @Override
    public void run() {
        status = Status.PRACUJE;
        try {
            work.run();
            status = Status.GOTOWE;
        } catch (RuntimeException e) {
            status = Status.BŁĄD;
        }
    }
}

static void pause() {
    try {
        Thread.sleep(200);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

` + main(`StatusTask task = new StatusTask(() -> pause());
System.out.println(task.status); // CZEKA
Thread thread = new Thread(task);
thread.start();
Thread.sleep(100);
System.out.println(task.status); // PRACUJE
thread.join();
System.out.println(task.status); // GOTOWE

StatusTask broken = new StatusTask(() -> { throw new IllegalStateException(); });
broken.run(); // bez wątku też można sprawdzić
System.out.println(broken.status); // BŁĄD`) },
    29: { prompt: 'Mapa łączy nazwy poleceń z zadaniami: suma, max, min. Wykonaj listę poleceń w wątkach po kolei. Nieznane polecenie wypisz jako błąd i idź dalej.', hint: 'Map<String, Runnable> zastąpi długi switch. get() zwraca null dla nieznanego.', solution: imp('util.Arrays', 'util.List', 'util.Map') + RUN + main(`int[] data = {4, 8, 15, 16, 23, 42};
Map<String, Runnable> commands = Map.of(
        "suma", () -> System.out.println("suma " + Arrays.stream(data).sum()),
        "max", () -> System.out.println("max " + Arrays.stream(data).max().orElseThrow()),
        "min", () -> System.out.println("min " + Arrays.stream(data).min().orElseThrow()));
for (String name : List.of("suma", "max", "średnia", "min", "suma")) {
    Runnable task = commands.get(name);
    if (task == null) System.out.println("nie znam polecenia: " + name);
    else runInThread(task, name);
}`) },
    30: { prompt: 'Porównaj trzech wykonawców tego samego zadania: bieżący wątek, nowy wątek i pulę z dwoma wątkami. Przekaż wykonawcę jako Executor, a zadania policz w AtomicInteger.', hint: 'Executor ma jedną metodę execute(Runnable). Bieżący wątek to Runnable::run. Pulę zamknij przez try.', solution: imp('util.Set', 'util.concurrent.ConcurrentSkipListSet', 'util.concurrent.Executor', 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.CountDownLatch') + `static void test(String label, Executor executor) throws InterruptedException {
    Set<String> threads = new ConcurrentSkipListSet<>();
    CountDownLatch done = new CountDownLatch(6);
    for (int i = 0; i < 6; i++) {
        executor.execute(() -> {
            threads.add(Thread.currentThread().getName());
            done.countDown();
        });
    }
    done.await(); // czekaj na sześć zadań
    System.out.println(label + ": użytych wątków " + threads.size());
}

` + main(`test("bieżący", Runnable::run);                    // 1
test("nowe", task -> new Thread(task).start());    // 6
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    test("pula", pool);                            // najwyżej 2
}`) },
  },
  quiz: {
    1: Q('B', 'Ile metod trzeba napisać, implementując Runnable?', ['Zero', 'Jedną: run()', 'Dwie: run() i start()', 'Trzy: run(), start() i join()'], 'start() i join() należą do klasy Thread, a nie do zadania.'),
    2: Q('A', 'Masz Runnable task. Jak wykonać go w nowym wątku?', ['new Thread(task).start()', 'task.start()', 'task.run()', 'new Runnable(task).run()'], 'Zadanie nie ma metody start(). task.run() wykona je w bieżącym wątku.'),
    3: Q('D', 'Klasa Invoice extends Document ma działać w wątku. Co zrobić?', ['Dodać extends Thread po przecinku', 'Usunąć extends Document', 'Zmienić Document w interfejs', 'Dodać implements Runnable'], 'Rodzic może być jeden, ale interfejsów klasa może mieć wiele.'),
    4: Q('D', 'Czy klasa może implementować naraz Runnable i Comparable?', ['Nie, tylko jeden interfejs', 'Nie, wykluczają się', 'Tak, ale trzeba też extends Thread', 'Tak, wystarczy przecinek'], 'implements Runnable, Comparable<Task>. Zadania można wtedy sortować według ważności.'),
    5: Q('B', 'Czy jeden obiekt Runnable można dać dwóm wątkom?', ['Nie, drugi wątek rzuci wyjątek', 'Tak, oba wykonają jego run()', 'Tak, ale dostaną osobne kopie', 'Nie, trzeba go najpierw sklonować'], 'Wątki dostają ten sam obiekt, więc mają też wspólne pola.'),
    6: Q('B', 'Dwa wątki naraz zwiększają pole w jednym obiekcie Runnable. Co może się stać?', ['Każdy zmieni swoją kopię', 'Część zmian przepadnie', 'Drugi wątek poczeka', 'Kod się nie skompiluje'], 'Oba odczytują tę samą wartość i zapisują ten sam wynik. Pomoże AtomicInteger albo osobne obiekty.'),
    7: Q('B', 'Jak podać zadanie i nazwę wątku w jednym konstruktorze?', ['new Thread("kopia", task)', 'new Thread(task, "kopia")', 'new Thread(task).name("kopia")', 'new Runnable("kopia")'], 'Najpierw zadanie, potem nazwa. Nazwa dotyczy wątku, a nie zadania.'),
    8: Q('B', 'Czemu Runnable można zapisać lambdą?', ['Bo nie ma żadnych własnych metod', 'Bo ma jedną metodę do napisania', 'Bo jest klasą', 'Bo jest typu String'], 'Kompilator wie, że lambda to treść run(). Do Thread, który jest klasą, to nie zadziała.'),
    9: Q('A', 'Runnable to przepis, a Thread to...', ['kucharz', 'talerz', 'składnik', 'drugi przepis'], 'Przepis opisuje pracę, a wykonuje ją ktoś inny.'),
    10: Q('D', 'Zadanie implementuje Runnable i AutoCloseable. Kto wywoła close()?', ['Wątek po zakończeniu run()', 'Metoda start()', 'Garbage collector', 'Ty albo blok try z zasobami'], 'Thread zna tylko run(). Zamykaj po join(), bo inaczej zamkniesz zasób w trakcie pracy.'),
    11: Q('C', 'Która metoda zwraca gotowe zadanie?', ['static void task() { print(); }', 'static Runnable task() { print(); }', 'static Runnable task() { return () -> print(); }', 'static Thread task() { return () -> print(); }'], 'Lambda nie wykona się w tej metodzie. Zostanie zwrócona i ruszy, gdy ktoś wywoła run().'),
    12: Q('D', 'Czym Callable różni się od Runnable?', ['Callable działa zawsze w main', 'Niczym oprócz nazwy', 'Callable nie potrzebuje wątku', 'Callable zwraca wynik i może rzucić zwykły wyjątek'], 'Jego metoda to call(). Przekazuje się go do puli przez submit().'),
    13: Q('C', 'Zmieniasz pole obiektu zadania po new Thread(task), ale przed start(). Co zobaczy wątek?', ['Starą wartość', 'null', 'Nową wartość', 'Wyjątek'], 'Thread trzyma odnośnik do twojego obiektu, a nie kopię.'),
    14: Q('C', 'Co przechowuje obiekt Thread utworzony przez new Thread(task)?', ['Pełną kopię kodu zadania', 'Wynik zadania', 'Odnośnik do zadania', 'Plik .class'], 'Dlatego możesz po join() odczytać wynik z tego samego obiektu task.'),
    15: Q('C', 'Co wypisze:', ['1', '1 1', '3', '0'], 'Trzy wątki po kolei zwiększyły to samo pole tego samego obiektu.', M(COUNTER, 'Counter task = new Counter();\nfor (int i = 0; i < 3; i++) {\n    Thread thread = new Thread(task);\n    thread.start();\n    thread.join();\n}\nSystem.out.println(task.count);')),
    16: Q('C', 'Co wypisze:', ['w1', 'Thread-0', 'main', 'nic'], 'run() wywołano na zadaniu, a nie start() na wątku. Obiekt thread nie został uruchomiony.', M('', 'Runnable task = () -> System.out.println(Thread.currentThread().getName());\nThread thread = new Thread(task, "w1");\ntask.run();')),
    17: Q('B', 'Co się stanie po samym new Thread(task);?', ['Zadanie ruszy w tle', 'Nic, brakuje start()', 'Zadanie wykona main', 'Kod się nie skompiluje'], 'Nie dostaniesz żadnego ostrzeżenia. Zadanie po prostu się nie wykona.'),
    18: Q('A', 'Co zyskujesz, oddzielając zadanie od wątku?', ['Możesz zmienić wykonawcę bez zmiany zadania', 'Zadanie zajmuje mniej procesora', 'Nie trzeba już chronić wspólnych danych', 'Zadanie zawsze skończy się bez błędu'], 'Dziś nowy wątek, jutro pula, a w teście zwykłe run().'),
    19: Q('B', 'W klasie implements Runnable piszesz getName(). Co powie kompilator?', ['Nic, zwróci nazwę wątku', 'Nie znajdzie takiej metody', 'Zwróci nazwę klasy zadania', 'Każe dodać start()'], 'Ta metoda jest w Thread. Użyj Thread.currentThread().getName().'),
    20: Q('D', 'Czym jest this w run() klasy implements Runnable?', ['Bieżącym wątkiem', 'Klasą Main', 'null', 'Obiektem zadania'], 'Bieżący wątek dostaniesz przez Thread.currentThread(). W extends Thread to zwykle to samo.'),
    21: Q('A', 'Jak podać zadaniu dane do pracy?', ['Przez konstruktor klasy', 'Przez parametr metody run()', 'Przez start(dane)', 'Przez nazwę wątku'], 'run() nie przyjmuje parametrów. Lambda może też użyć zmiennej z otoczenia.'),
    22: Q('C', 'Jak odebrać wynik zadania Runnable?', ['int x = task.run()', 'int x = thread.join()', 'Z pola zadania po join()', 'Z wartości zwróconej przez start()'], 'Wszystkie te metody są void. Gdy wynik jest ważny, wygodniejszy jest Callable.'),
    23: Q('D', 'Runnable task = new SumTask(10); task.getResult(); Czemu się nie kompiluje?', ['Brakuje join()', 'getResult() jest za długie', 'SumTask nie ma konstruktora', 'Typ Runnable nie zna tej metody'], 'Kompilator patrzy na typ zmiennej. Napisz SumTask task, a przekażesz go do wątku tak samo.'),
    24: Q('A', 'Co wypisze:', ['55', '0', '10', 'nic'], 'Po join() wynik w polu zadania jest gotowy.', M('static class SumTask implements Runnable {\n    long result;\n\n    @Override\n    public void run() {\n        for (int i = 1; i <= 10; i++) result += i;\n    }\n}', 'SumTask task = new SumTask();\nThread thread = new Thread(task);\nthread.start();\nthread.join();\nSystem.out.println(task.result);')),
    25: Q('C', 'Metoda run() w Runnable wywołuje kod rzucający IOException. Co zrobić?', ['Dopisać throws IOException do run()', 'Nic', 'Obsłużyć go w środku albo użyć Callable', 'Dodać throws do klasy'], 'Runnable.run() nie ma throws, więc twoja wersja też nie może. Callable.call() pozwala na wyjątki.'),
    26: Q('A', 'Zadanie bez pól, tylko ze zmiennymi lokalnymi. Czy można je dać 10 wątkom naraz?', ['Tak, każdy wątek ma swoje zmienne lokalne', 'Nie, potrzeba 10 obiektów', 'Tak, ale tylko po kolei', 'Nie, zmienne się wymieszają'], 'Taki obiekt nic nie pamięta między wywołaniami, więc nie ma czego zepsuć.'),
    27: Q('D', 'Które pole w zadaniu jest najbezpieczniejsze przy wielu wątkach?', ['public int count', 'static int total', 'List<String> items zmieniana w run()', 'private final String url'], 'Nikt go nie zmieni, więc każdy odczyta to samo. Jeśli to lista, zrób jeszcze List.copyOf().'),
    28: Q('A', 'Dwa wątki mają liczyć niezależnie, każdy od zera. Co im przekazać?', ['Dwa osobne obiekty zadania', 'Jeden obiekt i dwie nazwy', 'Jeden obiekt z polem static', 'Ten sam obiekt dwa razy'], 'Każdy new daje własne pola. Pole static byłoby wspólne nawet dla dwóch obiektów.'),
    29: Q('D', 'Wątek z zadaniem skończył pracę. Czy to samo zadanie można uruchomić drugi raz?', ['Nie, jest zużyte', 'Tak, przez thread.start()', 'Nie, trzeba nowego programu', 'Tak, w nowym obiekcie Thread'], 'Jednorazowy jest wątek, a nie zadanie. Pamiętaj, że pola zadania mają wartości z poprzedniego razu.'),
    30: Q('C', 'Co wypisze:', ['1', '4', '2', '3'], 'Każdy obiekt ma własny licznik. Pierwszy uruchomiono dwa razy, a drugi raz.', M(COUNTER, 'Counter first = new Counter();\nCounter second = new Counter();\nfirst.run();\nfirst.run();\nsecond.run();\nSystem.out.println(first.count);')),
    31: Q('A', 'Pula wątków ma metodę execute(). Co przyjmuje?', ['Runnable', 'Thread', 'String z nazwą zadania', 'Class'], 'Wątki pula ma własne. Ty dajesz jej tylko pracę do wykonania.'),
    32: Q('A', 'pool.execute(new Thread(task)). Skompiluje się. Co się stanie?', ['Pula wywoła run(), a twój wątek nie ruszy', 'Ruszą dwa wątki', 'Pula odrzuci zadanie', 'Zadanie wykona main'], 'Thread też implementuje Runnable. Zadanie się wykona, ale tworzenie obiektu Thread nic nie daje.'),
    33: Q('A', 'Zadanie w puli rzuca wyjątek po execute(). Co dalej z pozostałymi zadaniami?', ['Wykonają się normalnie', 'Zostaną skasowane', 'Zaczną od początku', 'Wykona je main'], 'Pula w razie potrzeby zastąpi wątek nowym. Wyjątek zobaczysz na konsoli.'),
    34: Q('C', 'pool.submit(task) zamiast execute(), a zadanie rzuca wyjątek. Co zobaczysz?', ['Program się zatrzyma', 'Ślad błędu na konsoli', 'Nic, dopóki nie wywołasz get() na wyniku', 'Błąd kompilacji'], 'submit() chowa wyjątek w obiekcie Future. To częsta przyczyna „cichych” awarii.'),
    35: Q('A', 'Jak przetestować zadanie bez wątków?', ['Wywołać task.run() i sprawdzić wynik', 'Uruchomić je i zrobić sleep(5000)', 'Nie da się tego zrobić bez wątku', 'Przerobić je na extends Thread'], 'Test jest szybki i zawsze taki sam. Wyjątek z zadania trafi wprost do testu.'),
    36: Q('C', 'Kiedy osobna klasa zadania jest lepsza niż lambda?', ['Zawsze', 'Gdy zadanie ma jedną linię', 'Gdy ma dane, wynik i więcej kodu', 'Gdy zadanie nic nie robi'], 'Klasę możesz nazwać i przetestować osobno. Krótkie zadania czytelniej zapisać lambdą.'),
    37: Q('B', 'Runnable r = null; new Thread(r).start(); Co się stanie?', ['NullPointerException', 'Wątek ruszy i od razu się skończy', 'Kod się nie skompiluje', 'Program zawiśnie'], 'Thread sprawdza, czy ma zadanie. Pula jest ostrzejsza: execute(null) rzuci NullPointerException.'),
    38: Q('B', 'Klasa ma public void run(), ale bez implements Runnable. Czy new Thread(obiekt) zadziała?', ['Tak, ważna jest nazwa metody', 'Nie, kod się nie skompiluje', 'Tak, ale tylko raz', 'Nie, poleci wyjątek przy start()'], 'Java patrzy na typ, a nie na podobne metody. Możesz przekazać odwołanie: new Thread(obiekt::run).'),
    39: Q('C', 'new Thread(printer::print) — co musi być prawdą o metodzie print()?', ['Musi być static', 'Musi nazywać się tak samo, czyli run', 'Nie może mieć parametrów', 'Musi zwracać Runnable'], 'Odwołanie do metody staje się treścią run(), a ta nie dostaje danych. Dla parametrów użyj lambdy.'),
    40: Q('D', 'new Thread(service.sendAll()).start(); Co tu jest nie tak?', ['Brakuje nazwy wątku', 'Brakuje join()', 'sendAll() powinno być static', 'sendAll() wykona się od razu w main'], 'Nawiasy oznaczają wywołanie. Zapisz () -> service.sendAll() albo service::sendAll.'),
    41: Q('A', 'Zadanie działa w pętli co minutę. Jak je wykonywać regularnie bez własnego sleep()?', ['Dać je ScheduledExecutorService', 'Wywołać start() 60 razy', 'Ustawić priorytet 1', 'Użyć join(60000)'], 'Przyjmuje zwykły Runnable i odstęp czasu. Poznasz go w dalszej lekcji.'),
    42: Q('A', 'Metoda przyjmuje parametr Runnable task i wywołuje task.run(). Ile powstaje nowych wątków?', ['Zero', 'Jeden', 'Dwa', 'Zależy od liczby rdzeni'], 'Runnable bywa używany po prostu jako „kawałek kodu do wykonania”, bez związku z wątkami.'),
    43: Q('D', 'logged(task) zwraca zadanie, które wypisuje początek, wywołuje task.run() i wypisuje koniec. Co to daje?', ['Zadanie działa w dwóch wątkach', 'Zadanie działa szybciej', 'Zadanie zwraca wynik', 'Dziennik dla każdego zadania bez zmiany jego kodu'], 'Tak samo można dodać pomiar czasu albo ponawianie. Taki sposób to dekorator.'),
    44: Q('A', 'W tym opakowaniu wypisanie końca jest w finally. Czemu?', ['Wykona się także po wyjątku w zadaniu', 'Blok finally działa w osobnym wątku', 'Przyspiesza zadanie', 'Bez niego kod się nie skompiluje'], 'Inaczej po awarii w dzienniku zostałby sam początek.'),
    45: Q('C', 'Co wypisze:', ['BA', 'A', 'AB', 'nic'], 'Jedno zadanie wywołuje po kolei dwa inne, a wszystko dzieje się w jednym wątku.', M('static Runnable both(Runnable first, Runnable second) {\n    return () -> {\n        first.run();\n        second.run();\n    };\n}', 'Runnable task = both(() -> System.out.print("A"), () -> System.out.print("B"));\nThread thread = new Thread(task);\nthread.start();\nthread.join();')),
    46: Q('B', 'Zmienna sum jest lokalna w main. Lambda ma ją zwiększyć: () -> sum++. Co się stanie?', ['Zadziała', 'Kod się nie skompiluje', 'Zmieni się kopia', 'Poleci wyjątek'], 'Lambda czyta tylko zmienne, które się nie zmieniają. Użyj pola klasy zadania albo AtomicInteger.'),
    47: Q('B', 'Programiści trzymają czasem wynik w int[] result = {0} i zmieniają result[0] w lambdzie. Czemu to się kompiluje?', ['Tablice są zawsze bezpieczne', 'Zmienna wskazuje ciągle tę samą tablicę', 'Lambda kopiuje tablicę', 'int[] jest typu final'], 'Zmienia się zawartość, a nie zmienna. Przy kilku wątkach naraz nadal trzeba uważać.'),
    48: Q('C', 'Rekord może implementować Runnable?', ['Nie, rekord nie ma metod', 'Nie, rekord dziedziczy po Thread', 'Tak, i dobrze pasuje do danych tylko do odczytu', 'Tak, ale bez pól'], 'record SendTask(String to) implements Runnable. Pola są final, więc bezpiecznie dasz go wielu wątkom.'),
    49: Q('B', 'Zadanie dostaje listę, a main później dopisuje do niej elementy. Jak temu zapobiec?', ['Oznaczyć pole jako private', 'Zrobić w konstruktorze List.copyOf(list)', 'Uruchomić zadanie dwa razy', 'Zmienić nazwę listy'], 'Bez kopii zadanie i main używają tej samej listy. Czytanie jej podczas zmian może rzucić wyjątek.'),
    50: Q('B', 'final List<String> items. Czy dwa wątki mogą bezpiecznie wołać items.add()?', ['Tak, bo pole jest final', 'Nie, final chroni zmienną, a nie zawartość', 'Tak, jeśli lista jest pusta', 'Nie, bo final zabrania add()'], 'final oznacza tylko, że pole zawsze wskazuje tę samą listę.'),
    51: Q('D', 'Trzy etapy: pobierz, przetwórz, zapisz. Każdy potrzebuje wyniku poprzedniego. Jak je uruchomić?', ['Trzy wątki naraz', 'W dowolnej kolejności', 'Z trzema priorytetami', 'Po kolei, najprościej w jednym zadaniu'], 'Zależnych kroków nie da się nałożyć. Równolegle można przetwarzać różne pliki.'),
    52: Q('C', 'Jeden wątek bierze zadania z kolejki i wywołuje run() na każdym. Co to przypomina?', ['Zakleszczenie', 'Rekurencję', 'Pulę z jednym wątkiem', 'Osobny proces'], 'Tak działa Executors.newSingleThreadExecutor(). Zadania idą zawsze w kolejności dodania.'),
    53: Q('B', 'W takiej kolejce jedno zadanie rzuca wyjątek, a pętla nie ma try-catch. Co się stanie?', ['Pętla je powtórzy', 'Wątek padnie, a reszta zadań zostanie', 'Wyjątek trafi do main', 'Pozostałe zadania wykona inny wątek'], 'Każde run() trzeba tam otoczyć try-catch. Gotowe pule robią to za ciebie.'),
    54: Q('D', 'Ile obiektów Thread potrzeba, żeby wykonać 1000 zadań?', ['1000', 'Co najmniej 500', 'Zero, bo zadania ruszają same', 'Wystarczy jeden'], 'Wątek może w pętli wykonać dowolnie wiele zadań. Ważne tylko, jak długo chcesz na nie czekać.'),
    55: Q('D', 'Co jest lżejsze: 10 000 obiektów Runnable czy 10 000 uruchomionych wątków?', ['Wątki, bo nie mają pól', 'Tyle samo', 'Zależy od nazw', 'Runnable, to zwykłe małe obiekty'], 'Każdy zwykły wątek ma własny stos i obsługuje go system.'),
    56: Q('B', 'Który zapis jest błędny?', ['Runnable r = () -> {};', 'Runnable r = new Runnable();', 'Runnable r = new MyTask();', 'Runnable r = System.out::println;'], 'Interfejsu nie da się utworzyć przez new bez treści. Trzeba dopisać { public void run() { ... } }.'),
    57: Q('A', 'Klasa Thread też implementuje Runnable. Co z tego wynika?', ['Obiekt Thread można podać tam, gdzie oczekiwany jest Runnable', 'Runnable ma metodę start()', 'Każdy Runnable jest wątkiem', 'Thread nie ma metody run()'], 'Zwykle to pomyłka: wykona się samo run(), a nie nowy wątek.'),
    58: Q('D', 'Kto wywołuje task.run() po new Thread(task).start()?', ['Metoda main()', 'Kompilator', 'Metoda join()', 'Nowy wątek przez Thread.run()'], 'Thread.run() sprawdza, czy ma zadanie, i je wykonuje.'),
    59: Q('C', 'Klasa Job implements Runnable nie ma metody run(). Co się stanie?', ['Wątek nic nie zrobi', 'Poleci wyjątek przy start()', 'Kod się nie skompiluje', 'Użyta zostanie metoda main()'], 'Klasa musi napisać metodę z interfejsu albo być abstrakcyjna. W extends Thread brak run() przeszedłby po cichu.'),
    60: Q('D', 'W klasie zadania metoda to void run() bez public. Co powie kompilator?', ['Nic', 'Ostrzeże o nazwie klasy', 'Doda public', 'Zgłosi błąd: słabszy dostęp'], 'Metody interfejsu są publiczne, więc twoja też musi być.'),
    61: Q('B', 'Zadanie ma trwać długo i dać się przerwać. Co robić w jego pętli?', ['Wywoływać start()', 'Sprawdzać Thread.currentThread().isInterrupted()', 'Sprawdzać nazwę wątku', 'Wywoływać join()'], 'Ktoś z zewnątrz woła thread.interrupt(), a zadanie samo kończy pracę w dobrym momencie.'),
    62: Q('C', 'W zadaniu łapiesz InterruptedException. Co zrobić, żeby prośba o koniec nie zginęła?', ['Nic, wystarczy pusty catch', 'Wywołać sleep() jeszcze raz', 'Zakończyć pracę lub wywołać Thread.currentThread().interrupt()', 'Rzucić IOException'], 'sleep() kasuje znacznik przerwania. Pusty catch w pętli tworzy zadanie, którego nie da się zatrzymać.'),
    63: Q('C', 'Co wypisze:', ['true', 'null', 'false', 'wyjątek'], 'Zadanie nie jest wątkiem. To zwykły obiekt innej klasy.', M('static class Task implements Runnable {\n    @Override\n    public void run() {\n    }\n}', 'Object task = new Task();\nSystem.out.println(task instanceof Thread);')),
    64: Q('B', 'Object thread = new Thread(); thread instanceof Runnable. Jaki wynik?', ['false', 'true', 'Kod się nie skompiluje', 'null'], 'Klasa Thread implementuje Runnable, więc każdy wątek jest też zadaniem.'),
    65: Q('B', 'Sprzątanie przy zamykaniu programu: Runtime.getRuntime().addShutdownHook(...). Co przyjmuje?', ['Runnable', 'Nieuruchomiony Thread', 'String', 'Uruchomiony Thread'], 'Tu wyjątkowo podajesz wątek: new Thread(zadanie). JVM sama wywoła start() przy zamykaniu.'),
    66: Q('D', 'Kontroler serwera uruchamia new Thread(task).start() przy każdym żądaniu. Czego brakuje?', ['Nazwy zadania', 'Metody run()', 'Interfejsu Comparable w klasie', 'Ograniczenia liczby wątków'], 'Duży ruch utworzy tysiące wątków. Ten sam task oddaj puli.'),
    67: Q('D', 'Co się zmieni w klasie zadania przy przejściu z new Thread() na pulę?', ['Trzeba dodać extends', 'Trzeba usunąć pola', 'Trzeba zmienić nazwę run()', 'Nic'], 'Zmienia się tylko miejsce uruchomienia. To główna zaleta Runnable.'),
    68: Q('D', 'Zadanie używa Thread.currentThread().setName("raport") w puli. Na co uważać?', ['Pula się zatrzyma', 'Zadanie wykona się dwa razy', 'Nazwa zadziała w main', 'Nazwa zostanie dla następnych zadań'], 'Wątek z puli jest używany ponownie. Przywróć starą nazwę w finally.'),
    69: Q('D', 'Parametr metody jest typu Runnable, a ty masz metodę zwracającą int: () -> count(). Skompiluje się?', ['Nie, musi być void', 'Nie, trzeba return', 'Tak, ale wynik wypisze się na konsoli', 'Tak, wynik zostanie pominięty'], 'Wywołanie metody może być całą instrukcją, więc Java pozwala porzucić wynik. () -> 5 już nie przejdzie.'),
    70: Q('A', 'Które zdanie o wyniku zadania jest prawdziwe?', ['Po join() można go bezpiecznie odczytać z pola', 'Można go czytać zaraz po start()', 'run() zwraca go do main', 'Zapisuje się sam w nazwie wątku'], 'Przed join() pole może mieć jeszcze wartość początkową.'),
    71: Q('B', 'Co wypisze:', ['1 2', '2 1', '3 3', '1 1'], 'Kolejność ustala compareTo(): wyższy priorytet pierwszy.', M('record Task(int priority) implements Runnable, Comparable<Task> {\n    @Override\n    public int compareTo(Task other) {\n        return Integer.compare(other.priority, priority);\n    }\n\n    @Override\n    public void run() {\n        System.out.print(priority + " ");\n    }\n}', 'List<Task> tasks = new ArrayList<>(List.of(new Task(1), new Task(2)));\nCollections.sort(tasks);\nfor (Task task : tasks) task.run();')),
    72: Q('D', 'Stara klasa ma metodę wyslij(String adres). Jak użyć jej jako zadania?', ['new Thread(old.wyslij("a"))', 'Dodać extends Thread do starej klasy', 'Nie da się', 'new Thread(() -> old.wyslij("a"))'], 'Lambda zamienia wywołanie z parametrem na run() bez parametrów. Starej klasy nie trzeba ruszać.'),
    73: Q('C', 'Map<String, Runnable> commands. Do czego się przyda?', ['Do uruchamiania programów systemu', 'Do sortowania wątków', 'Do wybrania zadania po nazwie zamiast długiego switch', 'Do przechowywania wyników'], 'commands.get("zapisz").run(). Sprawdź null dla nieznanej nazwy.'),
    74: Q('A', 'Dwa zadania ruszają naraz i oba piszą do tego samego pliku. Czy Runnable to zabezpiecza?', ['Nie, o wspólne zasoby musisz zadbać sam', 'Tak, bo ma jedną metodę', 'Tak, jeśli pliki są małe', 'Nie, bo zadania nie mogą używać plików'], 'Linie mogą się wymieszać. Najprościej zapis oddać jednemu wątkowi.'),
    75: Q('D', 'Co wypisze:', ['2', '1', '0', '3'], 'Oba wątki wykonały zadanie po kolei, a potem jeszcze raz zrobił to main.', M(COUNTER, 'Counter task = new Counter();\nThread first = new Thread(task);\nfirst.start();\nfirst.join();\nThread second = new Thread(task);\nsecond.start();\nsecond.join();\ntask.run();\nSystem.out.println(task.count);')),
    76: Q('B', 'Zadanie w konstruktorze otwiera plik, a wątek nigdy nie startuje. Co grozi?', ['Plik się usunie', 'Plik zostanie otwarty', 'Wątek ruszy sam', 'Kod się nie skompiluje'], 'Otwieraj zasoby dopiero w run(), w bloku try z zasobami.'),
    77: Q('A', 'Gdzie najlepiej sprawdzić, czy dane zadania są poprawne?', ['W konstruktorze zadania', 'Po join()', 'W metodzie start()', 'W nazwie wątku'], 'Wyjątek dostanie od razu ten, kto podał złe dane. Z run() trafiłby tylko do handlera.'),
    78: Q('D', 'Interfejs Executor ma metodę execute(Runnable). Co da się nim zrobić w teście?', ['Zmierzyć pamięć', 'Pominąć zadanie run()', 'Zmienić kod zadania', 'Podać Runnable::run, żeby zadania szły od razu'], 'Zadania wykona wtedy bieżący wątek, więc test nie musi na nic czekać.'),
    79: Q('C', 'FutureTask to klasa, która implementuje Runnable i trzyma wynik Callable. Jak jej użyć bez puli?', ['task.start(); task.join();', 'new Callable(task).run();', 'new Thread(task).start(); task.get();', 'task.call(); task.stop();'], 'get() czeka na wynik i przekazuje wyjątek z zadania.'),
    80: Q('A', 'Co zrobi Thread.startVirtualThread(task) z Javy 21?', ['Uruchomi zadanie w lekkim wątku', 'Uruchomi je w innym programie', 'Tylko sprawdzi zadanie', 'Zapisze je do pliku'], 'Przyjmuje ten sam Runnable co zwykły wątek. Najlepsze do zadań, które głównie czekają.'),
    81: Q('B', 'Kod: new Thread(task).start(); new Thread(task).start(); a task ma pole List wypełniane w run(). Jak poprawić?', ['Dodać nazwy wątków', 'Zrobić listę zmienną lokalną w run()', 'Oznaczyć klasę jako public', 'Wywołać run() zamiast start()'], 'Każdy wątek dostanie własną listę. Jeśli wynik ma być wspólny, potrzebna jest ochrona.'),
    82: Q('D', 'Które zadanie da się bezpiecznie uruchomić drugi raz po awarii?', ['Dopisz 100 zł do konta', 'Wyślij SMS', 'Dodaj wiersz do pliku', 'Ustaw status zamówienia na „wysłane”'], 'Efekt jest taki sam po jednym i po dwóch razach. Pozostałe zostawią podwójny skutek.'),
    83: Q('C', 'Zadanie zapisuje czas startu w polu i mierzy, ile trwało. Jeden obiekt dostały dwa wątki. Co z pomiarem?', ['Będzie dokładny', 'Będzie dwa razy krótszy', 'Drugi wątek nadpisze czas pierwszego', 'Pole będzie puste'], 'Czas startu trzymaj w zmiennej lokalnej w run().'),
    84: Q('C', 'Czemu w dzienniku dobrze wypisać nazwę zadania i nazwę wątku?', ['Są zawsze takie same', 'Wymaga tego Runnable', 'W puli jeden wątek wykonuje wiele zadań', 'Bez tego dziennik jest pusty'], 'Sama nazwa pool-1-thread-2 nie mówi, nad czym akurat pracował.'),
    85: Q('A', 'Która para jest dobrana dobrze?', ['Runnable: praca bez wyniku', 'Callable: nazwa wątku', 'Thread: przepis', 'Executor: wynik zadania'], 'Callable to praca z wynikiem, Thread wykonuje pracę, a Executor przyjmuje zadania.'),
    86: Q('A', 'Czemu nie dodaje się do klasy zadania metody start()?', ['Zadanie nie powinno wiedzieć, kto je wykona', 'Interfejs tego zabrania', 'Nazwa start jest zastrzeżona', 'Zadanie ruszyłoby dwa razy'], 'Skompiluje się, ale znowu skleisz pracę z wykonawcą, jak w extends Thread.'),
    87: Q('C', 'Runnable a = () -> {}; Runnable b = () -> {}; Czy a.equals(b) da true?', ['Tak, bo kod jest ten sam', 'Tak, ale tylko w main', 'Nie licz na to, to różne obiekty', 'Kod się nie skompiluje'], 'Lambdy nie mają porównania po treści. Do szukania zadań na liście daj im nazwę lub numer.'),
    88: Q('C', 'Zadanie ma pole boolean stop, a main je ustawia. Czego brakuje, żeby wątek na pewno to zobaczył?', ['static', 'final', 'volatile', 'public'], 'Bez tego wątek może w nieskończoność widzieć starą wartość. Wyjaśni to lekcja o widoczności.'),
    89: Q('A', 'Program kończy main, a zadanie działa w zwykłym wątku. Co się stanie?', ['Zadanie dokończy pracę', 'Zadanie zostanie przerwane', 'Zadanie przejdzie do puli', 'Zadanie zacznie się od nowa'], 'JVM czeka na zwykłe wątki. To, że użyto Runnable, nic tu nie zmienia.'),
    90: Q('D', 'Co jest najlepszą nazwą klasy zadania?', ['MyRunnable', 'Thread2', 'Runner', 'SendInvoiceTask'], 'Mówi, co zadanie robi. Tego, że to Runnable, dowiesz się z deklaracji.'),
    91: Q('B', 'Wątek ma wykonać dwa zadania po kolei. Jak to zapisać?', ['new Thread(a, b)', 'new Thread(() -> { a.run(); b.run(); })', 'new Thread(a + b)', 'new Thread(a).start(b)'], 'Drugi parametr konstruktora to nazwa, a nie kolejne zadanie.'),
    92: Q('A', 'Wyjątek z a.run() w takim zadaniu. Co z b.run()?', ['Nie wykona się', 'Wykona się normalnie', 'Wykona je main', 'Wykona się przed a'], 'Wyjątek przerywa całe zadanie. Jeśli b ma ruszyć mimo wszystko, otocz a.run() blokiem try.'),
    93: Q('B', 'Co wypisze:', ['start koniec', 'koniec', 'start', 'nic'], 'Lambda została tylko utworzona. Nikt nie wywołał run(), więc „start” się nie pojawi.', M('', 'Runnable task = () -> System.out.print("start ");\nThread thread = new Thread(task);\nSystem.out.println("koniec");')),
    94: Q('A', 'Recenzent prosi: „zamień extends Thread na Runnable”. Co zmienisz?', ['Deklarację klasy i miejsce tworzenia wątku', 'Treść run() na start()', 'Wszystkie pola na static', 'Tylko nazwę klasy'], 'implements Runnable oraz new Thread(new Task()). Wywołania getName() zamień na Thread.currentThread().getName().'),
    95: Q('D', 'Zadanie ma wynik i może się nie udać. Main musi znać jedno i drugie. Co wybrać?', ['Runnable z pustym catch', 'extends Thread i sleep()', 'Runnable i println()', 'Callable i Future'], 'future.get() zwróci wynik albo rzuci ExecutionException z przyczyną.'),
    96: Q('A', 'Które zdanie o jednym zadaniu w 10 wątkach jest prawdziwe?', ['run() może działać w wielu wątkach w tej samej chwili', 'Wątki wykonają run() zawsze po kolei', 'Tylko pierwszy wątek wykona run()', 'Każdy wątek dostanie własny obiekt zadania'], 'Runnable nie pilnuje kolejności. Dodaje ją dopiero np. synchronized.'),
    97: Q('C', 'Zadanie trzyma w polu obraz 200 MB. Wątek się skończył, a zadanie nadal jest na liście. Co z pamięcią?', ['Zwolni się od razu', 'Zwolni ją join()', 'Nadal jest zajęta', 'Przejmie ją inny wątek'], 'Obiekt żyje, dopóki ktoś go trzyma. Usuń zadanie z listy albo zapisz tylko mały wynik.'),
    98: Q('B', 'Zadanie wywołuje Thread.sleep(1000) w puli z jednym wątkiem. Co z następnym zadaniem?', ['Ruszy od razu', 'Poczeka sekundę', 'Zostanie usunięte', 'Wykona je main'], 'sleep() zatrzymuje wątek, a ten jest jedyny. Długie czekanie w puli blokuje inne zadania.'),
    99: Q('B', 'Do czego służy adnotacja @FunctionalInterface przy Runnable?', ['Uruchamia wątek', 'Pilnuje, by była jedna metoda do napisania', 'Przyspiesza lambdy', 'Zabrania tworzenia klas'], 'Gdyby ktoś dodał drugą metodę abstrakcyjną, kompilator zgłosi błąd. Lambdy działają też bez niej.'),
    100: Q('C', 'Które zdanie jest prawdziwe?', ['Runnable sam tworzy wątek', 'Runnable zwraca wynik', 'Runnable opisuje pracę, a wykonuje ją ktoś inny', 'Runnable można uruchomić tylko raz'], 'Raz można uruchomić obiekt Thread. Zadanie może posłużyć wiele razy.'),
  },
  grafiki: [
    { plik: 'q-typy', pytania: [12, 22, 25, 79, 95], svg: ['warstwy', { title: 'Runnable, Callable, Thread',
      alt: 'Runnable run bez wyniku, Callable call z wynikiem i wyjątkiem, FutureTask łączy, Thread wykonuje.',
      rows: [{ name: 'Runnable', desc: 'void run(), bez throws', tag: 'praca', tone: 'host' }, { name: 'Callable<V>', desc: 'V call() throws Exception', tag: 'praca i wynik', tone: 'vio' }, { name: 'FutureTask<V>', desc: 'Runnable, z którego odbierzesz wynik', tag: 'get()', tone: 'net' }, { name: 'Thread', desc: 'wykonuje jedno zadanie', tag: 'wykonawca', tone: 'ok' }], note: 'Runnable i Callable niczego same nie uruchamiają.' }] },
    { plik: 'q-start', pytania: [2, 17, 37, 58, 93], svg: ['przeplyw', { title: 'Od zadania do wątku',
      alt: 'new Task, new Thread z zadaniem, start, nowy wątek wywołuje Thread run, a ten task run.',
      steps: [{ code: 'new Task()', lines: ['opis pracy'], tone: 'host' }, { code: 'new Thread(t)', lines: ['nadal nic', 'nie działa'], tone: 'host' }, { code: 'start()', lines: ['nowy wątek'], tone: 'net' }, { code: 'Thread.run()', lines: ['jest zadanie?'], tone: 'vio' }, { code: 't.run()', lines: ['twój kod'], tone: 'ok' }],
      note: 'Bez start() łańcuch kończy się na drugim kroku.' }] },
    { plik: 'q-pola', pytania: [5, 6, 26, 28, 81, 83], svg: ['warstwy', { title: 'Jeden obiekt zadania, dwa wątki',
      alt: 'Zwykłe pole i pole static wspólne, final bezpieczne do odczytu, zmienna lokalna własna.',
      rows: [{ name: 'int count', desc: 'wspólne, bo obiekt jest jeden', tag: 'uważaj', tone: 'no' }, { name: 'static int total', desc: 'wspólne nawet dla wielu obiektów', tag: 'uważaj', tone: 'no' }, { name: 'final String url', desc: 'wspólne, ale nikt nie zmienia', tag: 'dobrze', tone: 'ok' }, { name: 'zmienna w run()', desc: 'osobna w każdym wątku', tag: 'dobrze', tone: 'ok' }], note: 'Najprościej: osobny obiekt zadania dla każdego wątku.' }] },
    { plik: 'q-blad', pytania: [33, 34, 53, 77], svg: ['warstwy', { title: 'Gdzie trafi wyjątek z zadania?',
      alt: 'run do wywołującego, Thread start do handlera, execute na konsolę, submit do Future.',
      rows: [{ name: 'task.run()', desc: 'zwykłe wywołanie metody', tag: 'do ciebie', tone: 'ok' }, { name: 'Thread.start()', desc: 'handler wątku albo konsola', tag: 'nie do main', tone: 'host' }, { name: 'pool.execute()', desc: 'handler albo konsola', tag: 'nie do main', tone: 'host' }, { name: 'pool.submit()', desc: 'schowany, wyjdzie dopiero w get()', tag: 'cisza', tone: 'no' }], note: 'Złe dane wykryj już w konstruktorze zadania.' }] },
    { plik: 'q-opakowanie', pytania: [43, 44, 91, 92], svg: ['przeplyw', { title: 'Zadanie w opakowaniu',
      alt: 'logged run wypisuje początek, wywołuje task run, w finally wypisuje koniec.',
      steps: [{ code: 'logged.run()', lines: ['wywołuje wątek'], tone: 'net' }, { code: '„początek”', lines: ['dziennik'], tone: 'host' }, { code: 'task.run()', lines: ['prawdziwa', 'praca'], tone: 'vio' }, { code: 'finally', lines: ['„koniec”, też', 'po wyjątku'], tone: 'ok' }],
      note: 'Wszystkie kroki wykonuje ten sam wątek.' }] },
  ],
};
