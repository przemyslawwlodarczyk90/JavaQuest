// 05/02 Klasa Thread
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const HELLO = `static class HelloThread extends Thread {
    HelloThread(String name) {
        super(name);
    }

    @Override
    public void run() {
        System.out.println("cześć z " + Thread.currentThread().getName());
    }
}`;
const LETTER = `static class Letter extends Thread {
    private final String text;

    Letter(String text) {
        this.text = text;
    }

    @Override
    public void run() {
        System.out.print(text);
    }
}`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Napiszesz własną klasę wątku: przekażesz jej dane, odbierzesz wynik i obsłużysz błąd. Poznasz też pomyłkę, przez którą program działa, ale bez żadnego nowego wątku.' },
    { naglowek: 'Czym jest klasa Thread — i czym NIE jest', nowyNaglowek: 'Klasa Thread', tekst: 'Obiekt `Thread` opisuje jeden wątek: jego nazwę, stan i zadanie. Samo `new Thread()` niczego nie uruchamia. To zwykły obiekt w pamięci.\n\nZadanie wpisujesz w metodzie `run()`, a wątek uruchamiasz metodą `start()`.' },
    { naglowek: 'run() jako samodzielne wykonanie zadania, start() jako wysłanie asystenta', nowyNaglowek: 'Zrób sam albo wyślij pomocnika', tekst: '`run()` to zrobienie zakupów osobiście: dopóki nie wrócisz, nic innego nie zrobisz. `start()` to wysłanie pomocnika z listą. On robi zakupy, a ty sprzątasz. `join()` to czekanie przy drzwiach, aż wróci.' },
    { naglowek: 'run() a start() — dwie zupełnie różne ścieżki wykonania', nowyNaglowek: 'run() i start()', tekst: 'Ta sama metoda, ale wykonuje ją inny wątek:', kod: `thread.run();   // wykonuje bieżący wątek, np. main; dalszy kod czeka
thread.start(); // nowy wątek wykona run(); dalszy kod idzie od razu`, grafika: { plik: 'run-start', svg: ['warstwy', { title: 'Kto wykona zadanie?',
      alt: 'run wykonuje main i można powtarzać, start tworzy nowy wątek i działa raz, start potem join czeka na nowy wątek.',
      rows: [{ name: 'thread.run()', desc: 'wątek main, dalszy kod czeka', tag: 'dowolnie wiele', tone: 'no' }, { name: 'thread.start()', desc: 'nowy wątek, dalszy kod idzie od razu', tag: 'tylko raz', tone: 'ok' }, { name: 'start() i join()', desc: 'nowy wątek, a main na niego czeka', tag: 'tylko raz', tone: 'net' }, { name: 'new Thread()', desc: 'nikt, powstał tylko obiekt', tag: 'nic', tone: 'brak' }], note: 'Kompilator nie ostrzeże, gdy pomylisz run() ze start().' }] } },
    { naglowek: 'Najprostszy przykład: podklasa Thread', nowyNaglowek: 'Własna klasa wątku', tekst: 'Trzy kroki: `extends Thread`, własne `run()`, wywołanie `start()`. Dane przekazujesz przez konstruktor:', kod: `class Download extends Thread {
    private final String url;

    Download(String url) {
        super("pobieranie-" + url); // nazwa wątku
        this.url = url;
    }

    @Override
    public void run() {
        System.out.println(getName() + ": start");
    }
}

Download download = new Download("a.pl");
download.start();
download.join();` },
    { naglowek: 'Praktyczny przypadek: kilka wątków uruchomionych naraz', nowyNaglowek: 'Praktyka: wynik z wątku', tekst: '`run()` nic nie zwraca. Wynik zapisz w polu i odczytaj po `join()`:', kod: `class Sum extends Thread {
    private final int from, to;
    private long result;

    Sum(int from, int to) {
        this.from = from;
        this.to = to;
    }

    @Override
    public void run() {
        for (int i = from; i <= to; i++) result += i;
    }

    long getResult() {
        return result;
    }
}

Sum first = new Sum(1, 500), second = new Sum(501, 1000);
first.start();
second.start();
first.join();
second.join();
System.out.println(first.getResult() + second.getResult()); // 500500` },
    { naglowek: 'Co dzieje się przy wywołaniu start()', nowyNaglowek: 'Krok po kroku', tekst: '1. `start()` prosi system o nowy wątek i od razu wraca.\n2. Kod po `start()` działa dalej.\n3. Gdy system przydzieli rdzeń, nowy wątek wywołuje `run()`. Może to być przed następną linią w `main` albo po niej.\n4. Koniec `run()` to koniec wątku.\n5. Obiekt zostaje w pamięci, więc możesz jeszcze odczytać z niego wynik.', grafika: { plik: 'zycie', svg: ['przeplyw', { title: 'Życie jednego wątku',
      alt: 'new Thread tworzy obiekt, start prosi system, run wykonuje zadanie, koniec run kończy wątek, wynik czytasz po join.',
      steps: [{ code: 'new', lines: ['jest obiekt,', 'nie ma wątku'], tone: 'host' }, { code: 'start()', lines: ['prośba', 'do systemu'], tone: 'net' }, { code: 'run()', lines: ['praca'], tone: 'vio' }, { code: 'koniec', lines: ['wątku już', 'nie ma'], tone: 'host' }, { code: 'getResult()', lines: ['po join()'], tone: 'ok' }],
      note: 'Drogi z powrotem nie ma: do kolejnej pracy tworzysz nowy obiekt.' }] } },
    { naglowek: 'start() można wywołać tylko raz', tekst: 'Drugi `start()` na tym samym obiekcie rzuca `IllegalThreadStateException`, także po zakończeniu pracy. Potrzebujesz powtórki? Utwórz nowy obiekt.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- W starszych projektach i w zadaniach na studiach.\n- W śladach błędów: `Exception in thread "pobieranie-3"`.\n- W narzędziach pokazujących wątki działającego programu.\n\nW nowym kodzie zadanie zwykle przekazuje się jako lambdę, a wątkami zarządza pula. Pod spodem nadal działa `Thread`.' },
    { naglowek: 'Pułapka: wywołanie run() zamiast start()', nowyNaglowek: 'Pułapki', tekst: '- `run()` zamiast `start()`: program działa, ale po kolei.\n- `start()` w konstruktorze: wątek może ruszyć, zanim konstruktor ustawi wszystkie pola.\n- `sleep()` w `run()` wymaga `try-catch`. Do `run()` nie da się dopisać `throws`.\n- Wyjątek z `run()` nie dotrze do `main`. Ustaw `setUncaughtExceptionHandler()`.\n- Priorytet to tylko podpowiedź dla systemu. Nie ustala kolejności.' },
    { naglowek: 'run() zamiast start()', nowyNaglowek: 'Źle: zadania idą po kolei', tekst: 'Każde pobieranie trwa sekundę, a robi je `main`:', kod: `for (String url : urls) {
    new Download(url).run(); // trzy adresy = trzy sekundy
}` },
    { naglowek: 'Naprawa: start() zamiast run()', nowyNaglowek: 'Dobrze: zadania idą naraz', tekst: 'Zapamiętaj wątki na liście, żeby potem na nie poczekać:', kod: `List<Download> downloads = new ArrayList<>();
for (String url : urls) {
    Download download = new Download(url);
    download.start();
    downloads.add(download);
}
for (Download download : downloads) download.join(); // razem około sekundy` },
    { naglowek: 'Kiedy extends Thread, a kiedy inne podejście', nowyNaglowek: 'Kiedy extends Thread?', tekst: 'Klasa w Javie ma tylko jednego rodzica. Jeśli dziedziczy po `Thread`, nie może już dziedziczyć po niczym innym. Do tego zadanie jest na stałe związane z wątkiem i nie przekażesz go do puli tak wygodnie.\n\nDlatego zwykle lepszy jest `Runnable` z następnej lekcji. `extends Thread` zostaw na naukę i na przypadki, gdy naprawdę zmieniasz zachowanie samego wątku.' },
    { naglowek: 'Podsumowanie', tekst: 'Zadanie wpisujesz w `run()`, a uruchamiasz przez `start()`, tylko raz. Dane dajesz przez konstruktor, wynik czytasz z pola po `join()`. Wyjątki obsługuj w środku `run()` albo w handlerze. Nadawaj wątkom nazwy.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz klasę HelloThread dziedziczącą po Thread, która wypisuje powitanie i nazwę wątku. Uruchom ją i poczekaj na koniec.', hint: 'Nadpisz public void run() z adnotacją @Override. Uruchamiasz przez start().', solution: HELLO + '\n\n' + main(`HelloThread thread = new HelloThread("pomocnik");
thread.start();
thread.join();
System.out.println("koniec main");`) },
    2: { prompt: 'Na tym samym obiekcie wywołaj run(), a potem start(). W run() wypisz getName() i Thread.currentThread().getName(). Kiedy się różnią?', hint: 'getName() to nazwa tego obiektu, a currentThread() to wątek, który właśnie wykonuje kod.', solution: `static class Info extends Thread {
    Info() {
        super("robot");
    }

    @Override
    public void run() {
        System.out.println("obiekt: " + getName() + ", wykonuje: " + Thread.currentThread().getName());
    }
}

` + main(`Info info = new Info();
info.run();   // obiekt: robot, wykonuje: main
info.start(); // obiekt: robot, wykonuje: robot
info.join();`) },
    3: { prompt: 'Uruchom naraz wątki Alfa, Beta i Gamma z nazwami podanymi w konstruktorze. Poczekaj na wszystkie. Uruchom program kilka razy i porównaj kolejność.', hint: 'super(name) w konstruktorze. Najpierw wszystkie start(), potem wszystkie join().', solution: imp('util.List') + HELLO + '\n\n' + main(`List<HelloThread> threads = List.of(new HelloThread("Alfa"), new HelloThread("Beta"), new HelloThread("Gamma"));
for (HelloThread thread : threads) thread.start();
for (HelloThread thread : threads) thread.join();
System.out.println("wszystkie skończyły"); // zawsze ostatnie, kolejność powyżej bywa różna`) },
    4: { prompt: 'Przekaż wątkowi liczbę przez konstruktor i wypisz jej kwadrat. Sprawdź 3, 7 i 50 000. Zadbaj o wynik większy niż mieści int.', hint: '(long) number * number. Pole ustaw jako final.', solution: `static class Square extends Thread {
    private final int number;

    Square(int number) {
        this.number = number;
    }

    @Override
    public void run() {
        System.out.println(number + " -> " + (long) number * number);
    }
}

` + main(`for (int number : new int[]{3, 7, 50_000}) {
    Square square = new Square(number);
    square.start();
    square.join(); // po kolei, żeby wydruk miał stałą kolejność
}`) },
    5: { prompt: 'Uruchom wątek dwa razy i złap wyjątek. Potem wykonaj to samo zadanie jeszcze raz poprawnie.', hint: 'Komunikat IllegalThreadStateException jest pusty (null), więc wypisz własny tekst. Do powtórki utwórz nowy obiekt.', solution: HELLO + '\n\n' + main(`HelloThread thread = new HelloThread("jednorazowy");
thread.start();
thread.join();
try {
    thread.start();
} catch (IllegalThreadStateException e) {
    System.out.println("ten obiekt już pracował, komunikat: " + e.getMessage()); // null
}
HelloThread again = new HelloThread("nowy");
again.start();
again.join();`) },
    6: { prompt: 'Licz w polu static, ile obiektów swojej klasy wątku utworzono. Czy ta liczba mówi, ile wątków działało?', hint: 'Konstruktory wywołuje main, więc zwykły licznik jest tu bezpieczny. W run() już by nie był.', solution: `static class Counted extends Thread {
    static int created = 0;

    Counted() {
        created++; // wszystkie konstruktory wykonuje main
    }

    @Override
    public void run() {
        System.out.println("pracuję");
    }
}

` + main(`for (int i = 0; i < 5; i++) new Counted();
Counted last = new Counted();
last.start();
last.join();
System.out.println("obiektów: " + Counted.created); // 6, a pracował tylko jeden wątek`) },
    7: { prompt: 'Cztery wątki wypisują T1–T4. Wymuś kolejność przez start() i join() dla każdego po kolei. Zmierz, ile to trwa, gdy każdy śpi 50 ms.', hint: 'Około 200 ms, czyli tyle co bez wątków.', solution: `static class Step extends Thread {
    Step(String name) {
        super(name);
    }

    @Override
    public void run() {
        try {
            Thread.sleep(50);
        } catch (InterruptedException e) {
            return;
        }
        System.out.println(getName());
    }
}

` + main(`long start = System.nanoTime();
for (int i = 1; i <= 4; i++) {
    Step step = new Step("T" + i);
    step.start();
    step.join();
}
System.out.println((System.nanoTime() - start) / 1_000_000 + " ms"); // około 200`) },
    8: { prompt: 'Wywołaj run() trzy razy na jednym obiekcie, a potem uruchom go przez start(). Czy wcześniejsze run() w czymś przeszkadza?', hint: 'run() nie zmienia stanu wątku. getState() pokaże NEW aż do start().', solution: HELLO + '\n\n' + main(`HelloThread thread = new HelloThread("robot");
for (int i = 0; i < 3; i++) thread.run(); // trzy razy: cześć z main
System.out.println(thread.getState());    // NEW
thread.start();                           // cześć z robot
thread.join();
System.out.println(thread.getState());    // TERMINATED`) },
    9: { prompt: 'Napisz wątek liczący sumę od 1 do n. Odczytaj wynik przed join() i po nim.', hint: 'Przed join() możesz dostać 0 lub coś pośredniego. Po join() wynik jest pewny.', solution: `static class Sum extends Thread {
    private final int n;
    private long result;

    Sum(int n) {
        this.n = n;
    }

    @Override
    public void run() {
        long sum = 0;
        for (int i = 1; i <= n; i++) sum += i;
        result = sum;
    }

    long getResult() {
        return result;
    }
}

` + main(`Sum sum = new Sum(1000);
sum.start();
System.out.println("za wcześnie: " + sum.getResult()); // 0 albo 500500
sum.join();
System.out.println("po join():   " + sum.getResult()); // 500500`) },
    10: { prompt: 'Zadanie śpi 100 ms. Zmierz czas, po którym main może iść dalej po run() i po start(). Potem zmierz czas do końca zadania.', hint: 'Po run() mija 100 ms, a po start() prawie nic.', solution: `static class Slow extends Thread {
    @Override
    public void run() {
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

static long since(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`long start = System.nanoTime();
new Slow().run();
System.out.println("run(): main wolny po " + since(start) + " ms"); // około 100

Slow slow = new Slow();
start = System.nanoTime();
slow.start();
System.out.println("start(): main wolny po " + since(start) + " ms"); // około 0
slow.join();
System.out.println("koniec zadania po " + since(start) + " ms"); // około 100`) },
    11: { prompt: 'Napisz abstrakcyjną klasę Worker z metodą doWork(). run() ma wypisać początek, wywołać doWork() i zawsze wypisać koniec, także po wyjątku. Zrób dwie podklasy.', hint: 'Blok finally w run(). Metodę run() oznacz jako final, żeby podklasy jej nie zmieniły.', solution: `static abstract class Worker extends Thread {
    abstract void doWork();

    @Override
    public final void run() {
        System.out.println(getClass().getSimpleName() + ": początek");
        try {
            doWork();
        } catch (RuntimeException e) {
            System.out.println("błąd: " + e.getMessage());
        } finally {
            System.out.println(getClass().getSimpleName() + ": koniec");
        }
    }
}

static class Printer extends Worker {
    @Override
    void doWork() {
        System.out.println("drukuję");
    }
}

static class Broken extends Worker {
    @Override
    void doWork() {
        throw new IllegalStateException("brak papieru");
    }
}

` + main(`for (Worker worker : new Worker[]{new Printer(), new Broken()}) {
    worker.start();
    worker.join();
}`) },
    12: { prompt: 'Zadanie ma wykonać się trzy razy, za każdym razem w nowym wątku. Napisz metodę, która to robi, i pokaż, że każdy wątek ma inną nazwę.', hint: 'Twórz obiekt wewnątrz pętli. Ponowny start() na starym obiekcie rzuciłby wyjątek.', solution: HELLO + `

static void repeat(int times) throws InterruptedException {
    for (int i = 1; i <= times; i++) {
        HelloThread thread = new HelloThread("próba-" + i); // nowy obiekt za każdym razem
        thread.start();
        thread.join();
    }
}

` + main('repeat(3);') },
    13: { prompt: 'Pięć wątków dopisuje swoją nazwę do wspólnej listy. Zabezpiecz ją blokiem synchronized. Sprawdź, że lista zawsze ma pięć nazw, choć w różnej kolejności.', hint: 'synchronized (list) { list.add(getName()); }. Dokładnie poznasz to w dalszych lekcjach.', solution: imp('util.ArrayList', 'util.List', 'util.TreeSet') + `static class Signer extends Thread {
    private final List<String> list;

    Signer(String name, List<String> list) {
        super(name);
        this.list = list;
    }

    @Override
    public void run() {
        synchronized (list) { // naraz wchodzi tylko jeden wątek
            list.add(getName());
        }
    }
}

` + main(`List<String> list = new ArrayList<>();
List<Signer> signers = new ArrayList<>();
for (int i = 1; i <= 5; i++) signers.add(new Signer("w" + i, list));
for (Signer signer : signers) signer.start();
for (Signer signer : signers) signer.join();
System.out.println("kolejność: " + list); // może być inna za każdym razem
System.out.println("komplet:   " + new TreeSet<>(list)); // [w1, w2, w3, w4, w5]`) },
    14: { prompt: 'Trzy wątki liczą długości trzech słów i zapisują je do wspólnej tablicy, każdy pod swoim indeksem. Wypisz tablicę po zakończeniu.', hint: 'Każdy pisze w inne miejsce, więc nie przeszkadzają sobie. Najpierw join() dla wszystkich.', solution: imp('util.Arrays') + `static class LengthThread extends Thread {
    private final String word;
    private final int[] results;
    private final int index;

    LengthThread(String word, int[] results, int index) {
        this.word = word;
        this.results = results;
        this.index = index;
    }

    @Override
    public void run() {
        results[index] = word.length();
    }
}

` + main(`String[] words = {"kot", "żyrafa", "słoń"};
int[] results = new int[words.length];
Thread[] threads = new Thread[words.length];
for (int i = 0; i < words.length; i++) {
    threads[i] = new LengthThread(words[i], results, i);
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println(Arrays.toString(results)); // [3, 6, 4]`) },
    15: { prompt: 'Klasa wątku ma też implementować własny interfejs Reportable z metodą report(). Uruchom wątek i po join() wypisz raport.', hint: 'extends Thread implements Reportable. Klas nadrzędnych może być jedna, interfejsów wiele.', solution: `interface Reportable {
    String report();
}

static class Cleaner extends Thread implements Reportable {
    private int removed;

    @Override
    public void run() {
        for (String file : new String[]{"a.tmp", "b.txt", "c.tmp"}) {
            if (file.endsWith(".tmp")) removed++;
        }
    }

    @Override
    public String report() {
        return "usunięto plików: " + removed;
    }
}

` + main(`Cleaner cleaner = new Cleaner();
cleaner.start();
cleaner.join();
System.out.println(cleaner.report()); // usunięto plików: 2`) },
    16: { prompt: 'Porównaj czas utworzenia 500 obiektów wątku z czasem ich uruchomienia i zakończenia. Która część jest droga?', hint: 'Sam obiekt to mikrosekundy. Prawdziwy wątek systemu powstaje dopiero przy start().', solution: main(`Thread[] threads = new Thread[500];
long t0 = System.nanoTime();
for (int i = 0; i < threads.length; i++) threads[i] = new Thread(() -> {});
long t1 = System.nanoTime();
for (Thread thread : threads) thread.start();
for (Thread thread : threads) thread.join();
long t2 = System.nanoTime();
System.out.println("utworzenie:   " + (t1 - t0) / 1000 + " µs");
System.out.println("uruchomienie: " + (t2 - t1) / 1000 + " µs");
System.out.println("uruchomienie droższe: " + (t2 - t1 > t1 - t0)); // true`) },
    17: { prompt: 'Wątek czyta liczbę z tekstu metodą, która rzuca Exception. Obsłuż błąd w run() i zapisz go w polu, żeby main mógł go sprawdzić po join().', hint: 'run() nie może mieć throws Exception. Zapisz wyjątek w polu error.', solution: `static class Parser extends Thread {
    private final String text;
    private int value;
    private Exception error;

    Parser(String text) {
        this.text = text;
    }

    static int parse(String text) throws Exception {
        if (!text.matches("\\\\d+")) throw new Exception("to nie liczba: " + text);
        return Integer.parseInt(text);
    }

    @Override
    public void run() {
        try {
            value = parse(text);
        } catch (Exception e) {
            error = e;
        }
    }
}

` + main(`for (String text : new String[]{"42", "abc"}) {
    Parser parser = new Parser(text);
    parser.start();
    parser.join();
    System.out.println(parser.error == null ? "wynik " + parser.value : parser.error.getMessage());
}`) },
    18: { prompt: 'Ustaw trzem wątkom priorytety 1, 5 i 10, uruchom je naraz i sprawdź kolejność. Co się stanie dla priorytetu 11?', hint: 'Thread.MIN_PRIORITY, NORM_PRIORITY, MAX_PRIORITY. Wartość spoza 1–10 daje IllegalArgumentException.', solution: `static class Prio extends Thread {
    Prio(int priority) {
        super("p" + priority);
        setPriority(priority);
    }

    @Override
    public void run() {
        System.out.println(getName() + " ma priorytet " + getPriority());
    }
}

` + main(`Prio[] threads = {new Prio(Thread.MIN_PRIORITY), new Prio(Thread.NORM_PRIORITY), new Prio(Thread.MAX_PRIORITY)};
for (Prio thread : threads) thread.start();
for (Prio thread : threads) thread.join(); // kolejność wydruku nie musi zgadzać się z priorytetem
try {
    new Prio(11);
} catch (IllegalArgumentException e) {
    System.out.println("priorytet musi być od 1 do 10");
}`) },
    19: { prompt: 'Wypisz domyślną nazwę wątku, zmień ją przed startem i jeszcze raz w trakcie pracy. Kto widzi nową nazwę?', hint: 'setName() działa w każdej chwili. Nazwa należy do obiektu, więc widzą ją wszyscy.', solution: main(`Thread thread = new Thread(() -> {
    System.out.println("w środku: " + Thread.currentThread().getName()); // import
    Thread.currentThread().setName("import-krok-2");
});
System.out.println("domyślna: " + thread.getName()); // np. Thread-0
thread.setName("import");
thread.start();
thread.join();
System.out.println("po pracy: " + thread.getName()); // import-krok-2`) },
    20: { prompt: 'Trzy różne klasy wątków czytają tę samą tablicę: suma, maksimum i liczba parzystych. Wypisz wspólny raport.', hint: 'Samo czytanie jest bezpieczne. Wspólne pola daj do klasy nadrzędnej.', solution: `static abstract class Stat extends Thread {
    protected final int[] data;
    protected int result;

    Stat(int[] data) {
        this.data = data;
    }
}

static class Sum extends Stat {
    Sum(int[] data) { super(data); }

    @Override
    public void run() {
        for (int value : data) result += value;
    }
}

static class Max extends Stat {
    Max(int[] data) { super(data); }

    @Override
    public void run() {
        result = data[0]; // nie 0, bo liczby mogą być ujemne
        for (int value : data) result = Math.max(result, value);
    }
}

static class Even extends Stat {
    Even(int[] data) { super(data); }

    @Override
    public void run() {
        for (int value : data) if (value % 2 == 0) result++;
    }
}

` + main(`int[] data = {4, 8, 15, 16, 23, 42, -7, 0};
Stat[] stats = {new Sum(data), new Max(data), new Even(data)};
for (Stat stat : stats) stat.start();
for (Stat stat : stats) {
    stat.join();
    System.out.println(stat.getClass().getSimpleName() + ": " + stat.result);
}
// Sum: 101, Max: 42, Even: 5`) },
    21: { prompt: 'Napisz create(rodzaj, dane), która zwraca wątek liczący „sum”, „max” lub „min”. Dla nieznanego rodzaju rzuć wyjątek od razu, a nie w wątku.', hint: 'switch z lambdą dla każdego rodzaju. Wyjątek w create() dostanie wywołujący, a z run() już nie.', solution: imp('util.Arrays', 'util.function.ToIntFunction') + `static class Calc extends Thread {
    private final int[] data;
    private final ToIntFunction<int[]> operation;
    private int result;

    Calc(int[] data, ToIntFunction<int[]> operation) {
        this.data = data;
        this.operation = operation;
    }

    @Override
    public void run() {
        result = operation.applyAsInt(data);
    }
}

static Calc create(String type, int[] data) {
    return switch (type) {
        case "sum" -> new Calc(data, d -> Arrays.stream(d).sum());
        case "max" -> new Calc(data, d -> Arrays.stream(d).max().orElseThrow());
        case "min" -> new Calc(data, d -> Arrays.stream(d).min().orElseThrow());
        default -> throw new IllegalArgumentException("nieznany rodzaj: " + type);
    };
}

` + main(`int[] data = {4, 8, 15, 16, 23, 42};
for (String type : new String[]{"sum", "max", "min"}) {
    Calc calc = create(type, data);
    calc.start();
    calc.join();
    System.out.println(type + ": " + calc.result); // 108, 42, 4
}
try {
    create("avg", data);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`) },
    22: { prompt: 'Wątek odlicza: wypisuje swój numer i uruchamia następny wątek z numerem o jeden mniejszym, aż do zera. Czyj join() na kogo czeka?', hint: 'Warunek końca: numer równy 0. main czeka na pierwszy, pierwszy na drugi i tak dalej.', solution: `static class Countdown extends Thread {
    private final int number;

    Countdown(int number) {
        super("odliczanie-" + number);
        this.number = number;
    }

    @Override
    public void run() {
        System.out.println(getName());
        if (number == 0) return;
        Countdown next = new Countdown(number - 1);
        next.start();
        try {
            next.join();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

` + main(`Countdown first = new Countdown(5);
first.start();
first.join();
System.out.println("start!"); // dopiero po całym łańcuchu`) },
    23: { prompt: 'Wątek próbuje wykonać zawodne zadanie najwyżej trzy razy, z przerwą 20, a potem 40 ms. Zapisz w polach, czy się udało i ile było prób.', hint: 'Zadanie przekaż jako BooleanSupplier, wtedy łatwo sprawdzisz sukces za trzecim razem i porażkę.', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.function.BooleanSupplier') + `static class Retry extends Thread {
    private final BooleanSupplier task;
    private boolean success;
    private int attempts;

    Retry(BooleanSupplier task) {
        this.task = task;
    }

    @Override
    public void run() {
        long pause = 20;
        while (attempts < 3 && !success) {
            attempts++;
            success = task.getAsBoolean();
            if (success || attempts == 3) return;
            try {
                Thread.sleep(pause);
            } catch (InterruptedException e) {
                return; // ktoś prosi o koniec
            }
            pause *= 2;
        }
    }
}

` + main(`AtomicInteger calls = new AtomicInteger();
Retry third = new Retry(() -> calls.incrementAndGet() == 3);
Retry never = new Retry(() -> false);
for (Retry retry : new Retry[]{third, never}) {
    retry.start();
    retry.join();
    System.out.println("sukces: " + retry.success + ", prób: " + retry.attempts);
}
// true 3, false 3`) },
    24: { prompt: 'Wątek-kierownik uruchamia trzy wątki-pracowników, czeka na nich i zbiera wyniki w jedną sumę. main rozmawia tylko z kierownikiem.', hint: 'W Javie nie ma wbudowanej relacji rodzic–dziecko. Kierownik sam trzyma listę pracowników.', solution: imp('util.ArrayList', 'util.List') + `static class Employee extends Thread {
    private final int packages;
    private int done;

    Employee(String name, int packages) {
        super(name);
        this.packages = packages;
    }

    @Override
    public void run() {
        for (int i = 0; i < packages; i++) done++;
    }
}

static class Manager extends Thread {
    private int total;

    @Override
    public void run() {
        List<Employee> team = new ArrayList<>();
        for (int i = 1; i <= 3; i++) {
            Employee employee = new Employee("pracownik-" + i, i * 10);
            employee.start();
            team.add(employee);
        }
        try {
            for (Employee employee : team) {
                employee.join();
                System.out.println(employee.getName() + ": " + employee.done);
                total += employee.done;
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

` + main(`Manager manager = new Manager();
manager.start();
manager.join();
System.out.println("razem: " + manager.total); // 60`) },
    25: { prompt: 'Uruchom wątek w konstruktorze klasy i pokaż, że widzi niegotowe pole. Potem popraw to osobną metodą create().', hint: 'Dodaj krótki sleep() w konstruktorze po start(), żeby błąd było widać za każdym razem.', solution: `static class Bad extends Thread {
    private int limit;

    Bad() throws InterruptedException {
        start();          // za wcześnie
        Thread.sleep(50); // tu konstruktor jeszcze pracuje
        limit = 100;
    }

    @Override
    public void run() {
        System.out.println("źle: limit = " + limit); // 0
    }
}

static class Good extends Thread {
    private final int limit;

    private Good() {
        limit = 100;
    }

    static Good create() {
        Good thread = new Good(); // konstruktor już skończył
        thread.start();
        return thread;
    }

    @Override
    public void run() {
        System.out.println("dobrze: limit = " + limit); // 100
    }
}

` + main(`new Bad().join();
Good.create().join();`) },
    26: { prompt: 'Podziel zakres 1..1 000 003 na 4 części, tak by nie zgubić reszty. Każdą policz w osobnym wątku i porównaj z wzorem n(n+1)/2.', hint: 'Granice: n * i / 4 + 1 oraz n * (i + 1) / 4. Licz na long.', solution: `static class RangeSum extends Thread {
    private final long from, to;
    private long result;

    RangeSum(long from, long to) {
        this.from = from;
        this.to = to;
    }

    @Override
    public void run() {
        long sum = 0;
        for (long i = from; i <= to; i++) sum += i;
        result = sum;
    }
}

` + main(`long n = 1_000_003;
RangeSum[] parts = new RangeSum[4];
for (int i = 0; i < 4; i++) {
    parts[i] = new RangeSum(n * i / 4 + 1, n * (i + 1) / 4);
    parts[i].start();
}
long total = 0;
for (RangeSum part : parts) {
    part.join();
    total += part.result;
}
System.out.println(total == n * (n + 1) / 2); // true`) },
    27: { prompt: 'Wątek liczy silnię i po skończeniu wywołuje przekazaną funkcję z wynikiem. Sprawdź, który wątek ją wykonuje. Policz 20! i 25!.', hint: 'Consumer<BigInteger>. 25! nie mieści się w long. Funkcję wykonuje ten sam wątek, który liczył.', solution: imp('math.BigInteger', 'util.function.Consumer') + `static class Factorial extends Thread {
    private final int n;
    private final Consumer<BigInteger> onDone;

    Factorial(int n, Consumer<BigInteger> onDone) {
        super("silnia-" + n);
        this.n = n;
        this.onDone = onDone;
    }

    @Override
    public void run() {
        BigInteger result = BigInteger.ONE;
        for (int i = 2; i <= n; i++) result = result.multiply(BigInteger.valueOf(i));
        onDone.accept(result);
    }
}

` + main(`for (int n : new int[]{20, 25}) {
    Factorial thread = new Factorial(n, result ->
            System.out.println(Thread.currentThread().getName() + " = " + result));
    thread.start();
    thread.join();
}`) },
    28: { prompt: 'Każdy wątek zapisuje do wspólnego dziennika czas rozpoczęcia i zakończenia. Uruchom trzy naraz i pokaż z dziennika, że praca się nakładała.', hint: 'Praca się nakłada, gdy ostatni start jest przed pierwszym końcem. Dziennik zabezpiecz przez synchronized.', solution: imp('util.ArrayList', 'util.List') + `record Entry(String thread, String event, long time) {}

static class Logged extends Thread {
    private final List<Entry> log;

    Logged(String name, List<Entry> log) {
        super(name);
        this.log = log;
    }

    private void write(String event) {
        synchronized (log) {
            log.add(new Entry(getName(), event, System.nanoTime()));
        }
    }

    @Override
    public void run() {
        write("start");
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        write("koniec");
    }
}

` + main(`List<Entry> log = new ArrayList<>();
List<Logged> threads = new ArrayList<>();
for (int i = 1; i <= 3; i++) threads.add(new Logged("w" + i, log));
for (Logged thread : threads) thread.start();
for (Logged thread : threads) thread.join();
for (Entry entry : log) System.out.println(entry.thread() + " " + entry.event());
long lastStart = log.stream().filter(e -> e.event().equals("start")).mapToLong(Entry::time).max().orElseThrow();
long firstEnd = log.stream().filter(e -> e.event().equals("koniec")).mapToLong(Entry::time).min().orElseThrow();
System.out.println("nakładały się: " + (lastStart < firstEnd)); // true`) },
    29: { prompt: 'Wątek rzuca wyjątek z run(). Złap go handlerem ustawionym dla jednego wątku, a dla pozostałych ustaw wspólny domyślny.', hint: 'setUncaughtExceptionHandler() na obiekcie i Thread.setDefaultUncaughtExceptionHandler() dla całego programu.', solution: `static class Failing extends Thread {
    Failing(String name) {
        super(name);
    }

    @Override
    public void run() {
        throw new IllegalStateException("awaria");
    }
}

` + main(`Thread.setDefaultUncaughtExceptionHandler((thread, e) ->
        System.out.println("domyślny: " + thread.getName() + " - " + e.getMessage()));
Failing own = new Failing("płatności");
own.setUncaughtExceptionHandler((thread, e) -> System.out.println("własny: alarm z " + thread.getName()));
Failing other = new Failing("raport");
own.start();
own.join();
other.start();
other.join();
System.out.println("main działa dalej");`) },
    30: { prompt: 'Napisz abstrakcyjną klasę ResultThread<T> z metodą compute(). Metoda getResult() ma sama poczekać na wynik, a błąd z wątku przekazać wywołującemu.', hint: 'W getResult() wywołaj join(), potem sprawdź zapisany wyjątek. Podobnie działa Future z dalszych lekcji.', solution: `static abstract class ResultThread<T> extends Thread {
    private T result;
    private Exception error;

    protected abstract T compute() throws Exception;

    @Override
    public final void run() {
        try {
            result = compute();
        } catch (Exception e) {
            error = e;
        }
    }

    T getResult() throws InterruptedException {
        if (getState() == State.NEW) throw new IllegalStateException("najpierw start()");
        join();
        if (error != null) throw new IllegalStateException("zadanie się nie udało", error);
        return result;
    }
}

static class Product extends ResultThread<Long> {
    @Override
    protected Long compute() {
        long product = 1;
        for (int i = 1; i <= 10; i++) product *= i;
        return product;
    }
}

static class Broken extends ResultThread<String> {
    @Override
    protected String compute() throws Exception {
        throw new Exception("brak sieci");
    }
}

` + main(`Product product = new Product();
product.start();
System.out.println(product.getResult()); // 3628800
Broken broken = new Broken();
broken.start();
try {
    broken.getResult();
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ": " + e.getCause().getMessage());
}`) },
  },
  quiz: {
    1: Q('C', 'Jak napisać własną klasę wątku?', ['implements Thread i metoda start()', 'extends Runnable i metoda main()', 'extends Thread i własna metoda run()', 'extends Process i metoda exec()'], 'Thread jest klasą, więc używasz extends. Zadanie wpisujesz w run(), a start() zostawiasz bez zmian.'),
    2: Q('A', 'Wywołujesz thread.run(). Który wątek wykona kod?', ['Ten, który wywołał run()', 'Nowy wątek', 'Wątek odśmiecania pamięci', 'Żaden'], 'To zwykła metoda. Wywołana z main() wykona się w wątku main.'),
    3: Q('D', 'Co robi thread.start()?', ['Wykonuje run() i czeka na koniec', 'Tylko zmienia nazwę wątku', 'Tworzy drugi obiekt Thread', 'Tworzy nowy wątek, który wykona run()'], 'Sam nie czeka na wynik. Kod po start() idzie od razu dalej.'),
    4: Q('D', 'Wątek skończył pracę i wywołujesz start() drugi raz. Co się stanie?', ['Wykona się ponownie', 'Nic się nie stanie', 'Kod się nie skompiluje', 'Poleci IllegalThreadStateException'], 'Jeden obiekt Thread to jedno uruchomienie. Utwórz nowy obiekt.'),
    5: Q('B', 'Czy run() można wywołać kilka razy na jednym obiekcie?', ['Nie, drugi raz rzuci wyjątek', 'Tak, bo to zwykła metoda', 'Tak, ale najwyżej dwa razy', 'Nie, bo run() jest prywatna'], 'Ograniczenie do jednego razu dotyczy start(). run() po prostu wykona kod jeszcze raz w bieżącym wątku.'),
    6: Q('D', 'Jak nadać nazwę wątkowi w konstruktorze podklasy?', ['this.name = name', 'run(name)', 'Thread.name(name)', 'super(name)'], 'Pole z nazwą jest prywatne w Thread. Ustawia je konstruktor klasy nadrzędnej albo setName().'),
    7: Q('A', 'Uruchamiasz trzy wątki bez join(). W jakiej kolejności skończą?', ['Nie da się przewidzieć', 'Zawsze w kolejności start()', 'Zawsze w odwrotnej kolejności', 'Alfabetycznie, według nazw wątków'], 'O przydziale rdzeni decyduje system. Nawet pierwszy uruchomiony może skończyć ostatni.'),
    8: Q('D', 'Czemu zadanie częściej pisze się jako Runnable niż extends Thread?', ['Runnable działa szybciej', 'Thread wycofano z Javy', 'Runnable nie potrzebuje wątku', 'Klasa może wtedy dziedziczyć po czymś innym'], 'W Javie rodzic jest jeden. Do tego Runnable można przekazać do puli wątków.'),
    9: Q('A', 'Co daje setPriority(10)?', ['Podpowiedź dla systemu, bez gwarancji', 'Pewność, że wątek skończy pierwszy', 'Osobny rdzeń tylko dla tego wątku', 'Dziesięć razy więcej pamięci dla wątku'], 'System może ją zignorować. Jeśli kolejność jest ważna, użyj join() lub innych narzędzi.'),
    10: Q('D', 'Nie podałeś nazwy wątku. Jaką dostanie?', ['null', 'main', 'Nazwę klasy', 'Np. Thread-0'], 'Numer rośnie z każdym wątkiem bez nazwy. W dziennikach nic to nie mówi, więc nadawaj własne.'),
    11: Q('A', 'W run() wywołujesz Thread.sleep(). Co musisz zrobić?', ['Otoczyć je try-catch', 'Dopisać throws InterruptedException do run()', 'Nic', 'Wywołać je przez super.sleep()'], 'run() w Thread nie ma throws, więc podklasa też nie może go dodać. Kompilator to zatrzyma.'),
    12: Q('C', 'Do czego służy setUncaughtExceptionHandler()?', ['Do ponownego uruchomienia wątku', 'Do ukrywania błędów kompilacji', 'Do reakcji na wyjątek, który wyszedł z run()', 'Do zatrzymania programu bez komunikatu'], 'Możesz tam zapisać błąd do dziennika. Wątek i tak się kończy.'),
    13: Q('D', 'Czy wątek może uruchomić inny wątek?', ['Nie, robi to tylko main', 'Nie, poleci wyjątek', 'Tak, ale tylko jeden', 'Tak, w zwykły sposób'], 'Nowy wątek jest samodzielny i może działać dłużej niż ten, który go uruchomił.'),
    14: Q('C', 'Co jest najdroższe?', ['Utworzenie obiektu String', 'Wywołanie run()', 'Wywołanie start()', 'Utworzenie obiektu Thread bez uruchomienia'], 'Dopiero start() prosi system o prawdziwy wątek z własnym stosem.'),
    15: Q('B', 'Klasa Task extends Thread ma pole static int count. Ile jest takich pól dla 5 wątków?', ['Pięć', 'Jedno wspólne', 'Zero', 'Sześć, razem z main'], 'Gdy wątki zmieniają je naraz, część zmian może przepaść. Zwykłe pola ma każdy obiekt osobno.'),
    16: Q('D', 'Co wypisze:', ['robot robot', 'main main', 'main robot', 'robot main'], 'getName() to nazwa obiektu. Kod wykonuje jednak main, bo wywołano run(), a nie start().', M('static class Robot extends Thread {\n    Robot() {\n        super("robot");\n    }\n\n    @Override\n    public void run() {\n        System.out.println(getName() + " " + Thread.currentThread().getName());\n    }\n}', 'new Robot().run();')),
    17: Q('A', 'Co wypisze:', ['AAB', 'AB', 'ABA', 'BAA'], 'Dwa razy run() w main, potem B po join(). Kolejność jest pewna, bo nic nie działa naraz.', M(LETTER, 'Letter a = new Letter("A");\na.run();\na.run();\nLetter b = new Letter("B");\nb.start();\nb.join();')),
    18: Q('C', 'Program z trzema wątkami działa tyle samo co bez nich. Co sprawdzisz najpierw?', ['Wersję Javy', 'Nazwy wątków', 'Czy nie wywołano run() zamiast start()', 'Priorytety'], 'Wypisz Thread.currentThread().getName(). Jeśli wszędzie jest main, nowe wątki nie powstały.'),
    19: Q('C', 'Kiedy nowy wątek zacznie wykonywać run()?', ['Zanim start() wróci', 'Po zakończeniu main', 'Gdy system przydzieli mu rdzeń', 'Dokładnie po 1 ms'], 'Zwykle dzieje się to niemal od razu, ale następna linia w main może być szybsza.'),
    20: Q('C', 'thread.start(); thread.start(); Co się stanie?', ['Ruszą dwa wątki', 'Drugi wątek poczeka na pierwszy', 'Drugie wywołanie rzuci wyjątek', 'Kod się nie skompiluje'], 'Nie ma znaczenia, czy wątek już skończył. Liczy się to, że raz wystartował.'),
    21: Q('A', 'Napisałeś public void Run() i start() nic nie robi. Co wychwyciłoby błąd?', ['Adnotacja @Override', 'Dłuższy sleep()', 'Wyższy priorytet', 'Drugie wywołanie start()'], 'Wielka litera tworzy nową metodę, a wątek wywołuje puste run() z klasy Thread. Z @Override kod się nie skompiluje.'),
    22: Q('C', 'Metoda ma postać public void run(int x). Co zrobi start()?', ['Wywoła ją z wartością 0', 'Poprosi o wartość', 'Nie wywoła jej', 'Rzuci wyjątek'], 'start() szuka run() bez parametrów. Dane przekaż przez konstruktor.'),
    23: Q('B', 'Jak przekazać wątkowi adres pliku do pobrania?', ['start("a.pdf")', 'Przez konstruktor do pola', 'run("a.pdf")', 'Przez nazwę klasy'], 'Pole ustaw przed start() i oznacz jako final. Wtedy nikt go nie zmieni w trakcie.'),
    24: Q('B', 'Jak odebrać wynik z klasy extends Thread?', ['int x = thread.start()', 'Z pola, po join()', 'int x = thread.run()', 'Przez return w run()'], 'run() i start() są typu void. join() daje pewność, że wynik jest gotowy i widoczny.'),
    25: Q('C', 'Kod public int run() { return 5; } w klasie extends Thread. Co się stanie?', ['start() zwróci 5', 'Wynik trafi na konsolę', 'Kod się nie skompiluje', 'Wątek ruszy dwa razy'], 'Metoda nadpisująca nie może zmienić void na int. Gdy potrzebujesz wyniku, jest też Callable.'),
    26: Q('C', 'Klasa Report extends Document. Czy może też extends Thread?', ['Tak, po przecinku', 'Tak, jeśli Document jest abstrakcyjna', 'Nie, klasa ma tylko jednego rodzica', 'Nie, bo Thread jest final'], 'Rozwiązanie: Report extends Document implements Runnable.'),
    27: Q('D', 'Kiedy można zmienić nazwę wątku przez setName()?', ['Tylko przed start()', 'Tylko w konstruktorze', 'Nigdy', 'W dowolnej chwili'], 'Pule wątków robią to, by pokazać w nazwie bieżące zadanie.'),
    28: Q('C', 'Trzy obiekty klasy Sum extends Thread mają zwykłe pole result. Czy wątki sobie przeszkodzą?', ['Tak, pole jest jedno', 'Tak, jeśli zaczną razem', 'Nie, każdy obiekt ma własne', 'Nie, bo pole jest prywatne'], 'Prywatność nic tu nie zmienia. Ważne, że każdy wątek pisze do innego obiektu.'),
    29: Q('C', 'Tworzysz 1000 obiektów Thread i żadnego nie uruchamiasz. Ile nowych wątków działa?', ['1000', '1', '0', 'Tyle, ile jest rdzeni'], 'To zwykłe obiekty w pamięci. Wątek powstaje dopiero przy start().'),
    30: Q('A', 'Co wypisze:', ['NEW TERMINATED', 'NEW NEW', 'TERMINATED TERMINATED', 'TERMINATED NEW'], 'run() nie zmienia stanu wątku, więc przed start() nadal jest NEW.', M('', 'Thread thread = new Thread(() -> {});\nthread.run();\nSystem.out.print(thread.getState() + " ");\nthread.start();\nthread.join();\nSystem.out.println(thread.getState());')),
    31: Q('C', 'Czemu nie wywoływać start() w konstruktorze?', ['Konstruktor nie może wywoływać metod', 'Wątek ruszy dwa razy', 'run() może zobaczyć nieustawione pola', 'Program się nie skompiluje'], 'Nowy wątek może wyprzedzić dalszą część konstruktora, także w podklasie. Wywołaj start() z zewnątrz.'),
    32: Q('A', 'Nadpisałeś start() i nie wywołałeś super.start(). Co się stanie?', ['Nowy wątek nie powstanie', 'Wątek ruszy normalnie', 'Poleci wyjątek', 'Wykona się dwa razy'], 'Tworzenie wątku siedzi w Thread.start(). Dlatego nadpisuje się run(), a nie start().'),
    33: Q('C', 'new Thread(() -> print("A")) { public void run() { print("B"); } }.start(); Co się wypisze?', ['A', 'AB', 'B', 'Nic'], 'Zadanie z konstruktora wykonuje oryginalne run(). Tu je zastąpiono, więc A się nie pojawi.'),
    34: Q('D', 'new Thread().start(); Co zrobi ten wątek?', ['Rzuci NullPointerException', 'Będzie działać bez końca', 'Wykona main()', 'Nic i od razu się skończy'], 'run() w klasie Thread sprawdza, czy dostała zadanie. Bez zadania nic nie robi.'),
    35: Q('B', 'Wyjątek w wątku roboczym wypisał: Exception in thread "import-3". Skąd wzięła się ta nazwa?', ['Z nazwy pliku', 'Z nazwy wątku', 'Z nazwy metody', 'Z treści wyjątku'], 'Dobra nazwa od razu mówi, która część programu padła.'),
    36: Q('A', 'Handler dla jednego wątku i domyślny dla programu są ustawione. Który zadziała?', ['Ten ustawiony dla wątku', 'Domyślny', 'Oba po kolei', 'Żaden, wykluczają się'], 'Domyślny działa tylko dla wątków bez własnego handlera.'),
    37: Q('C', 'Jak main ma się dowiedzieć, że zadanie w wątku się nie udało?', ['join() rzuci ten sam wyjątek', 'start() zwróci false', 'Zapisz wyjątek w polu i sprawdź po join()', 'Nie ma na to sposobu'], 'Tak samo, tylko gotowe, robi Future: get() rzuca ExecutionException z przyczyną.'),
    38: Q('C', 'Które pole jest najlepsze na dane wejściowe wątku?', ['public static String url', 'String url zmieniane po start()', 'private final String url', 'static final Object url = null'], 'final ustawia się raz w konstruktorze i jest bezpieczne do czytania z innych wątków.'),
    39: Q('A', 'Main zmienia pole wątku zaraz po start(). Co zobaczy wątek?', ['Starą lub nową wartość, nie wiadomo', 'Zawsze nową', 'Zawsze starą', 'Dostanie wyjątek'], 'Wątki się ścigają. Ustaw wszystko przed start(), bo wtedy wartości są na pewno widoczne.'),
    40: Q('C', 'Zmienna thread = null po uruchomieniu wątku. Co z nim?', ['Zatrzyma się', 'Usunie go GC', 'Pracuje dalej', 'Przejdzie do main'], 'Działający wątek nie znika, choć nie masz do niego zmiennej. Stracisz tylko możliwość wywołania join().'),
    41: Q('A', 'Klasa ma public final void run() w abstrakcyjnym Worker i abstrakcyjne doWork(). Co to daje?', ['Wspólny początek i koniec dla wszystkich zadań', 'Szybsze działanie wątków', 'Możliwość wielu start()', 'Brak konieczności wywołania start()'], 'Podklasa wpisuje tylko swoją pracę. Obsługę błędów i dziennik masz w jednym miejscu.'),
    42: Q('C', 'W podklasie Thread piszesz sleep(100). Kto zaśnie?', ['Obiekt, na którym to wywołano', 'main', 'Wątek wykonujący ten kod', 'Wszystkie wątki tej klasy'], 'sleep() jest static. Jeśli kod wykona main przez run(), zaśnie main.'),
    43: Q('B', 'W main() piszesz worker.sleep(1000). Kto zaśnie?', ['worker', 'main', 'Oba', 'Nikt'], 'To mylący zapis metody static. Pisz Thread.sleep(1000), wtedy widać, że chodzi o bieżący wątek.'),
    44: Q('D', 'Co wypisze:', ['0', '5', 'Wyjątek', '10'], 'Po join() pole ma już końcową wartość.', M('static class Twice extends Thread {\n    private final int number;\n    int result;\n\n    Twice(int number) {\n        this.number = number;\n    }\n\n    @Override\n    public void run() {\n        result = number * 2;\n    }\n}', 'Twice twice = new Twice(5);\ntwice.start();\ntwice.join();\nSystem.out.println(twice.result);')),
    45: Q('A', 'Zapomniano start(), a jest join() i odczyt wyniku typu int. Co zobaczysz?', ['0, bez żadnego błędu', 'Prawidłowy wynik', 'IllegalThreadStateException', 'Program zawiśnie'], 'join() na nieuruchomionym wątku wraca od razu, a pole ma wartość domyślną.'),
    46: Q('D', 'Trzy pobierania po sekundzie. Każdy wątek: start(), a zaraz potem join(). Ile to potrwa?', ['1 sekundę', '1,5 sekundy', '0 sekund', '3 sekundy'], 'Następny rusza dopiero po poprzednim. Rozdziel to na dwie pętle.'),
    47: Q('D', 'Czemu wątki trzyma się na liście po uruchomieniu?', ['Żeby działały szybciej', 'Żeby GC ich nie usunął', 'Żeby działały po kolei', 'Żeby potem wywołać join() na każdym'], 'Bez zapamiętanych obiektów nie masz na co czekać ani skąd odczytać wyniku.'),
    48: Q('D', 'Która nazwa wątku najbardziej pomoże w szukaniu błędu?', ['Thread-14', 'x', 'watek', 'faktury-pdf-2'], 'Widać, co robi i który to z kolei. Pojawi się w dzienniku i śladzie wywołań.'),
    49: Q('B', 'setDaemon(true) po start(). Co się stanie?', ['Wątek zmieni się w daemon', 'Poleci IllegalThreadStateException', 'Nic', 'Wątek się zatrzyma'], 'O tym, czy wątek ma powstrzymywać zakończenie programu, decydujesz przed uruchomieniem.'),
    50: Q('A', 'Wątek daemon tworzy nowy wątek bez żadnych ustawień. Jaki on będzie?', ['Też daemon', 'Zawsze zwykły', 'Bez nazwy', 'Z priorytetem 1'], 'Nowy wątek przejmuje od twórcy ustawienie daemon i priorytet.'),
    51: Q('B', 'Thread.currentThread() wewnątrz lambdy przekazanej do new Thread(...). Co zwróci po start()?', ['Wątek main', 'Nowy wątek', 'null', 'Obiekt lambdy'], 'Zawsze jest to wątek, który właśnie wykonuje tę linię.'),
    52: Q('B', 'W klasie extends Thread piszesz this.getName(). Co to za nazwa?', ['Nazwa klasy', 'Nazwa tego obiektu wątku', 'Zawsze nazwa bieżącego wątku', 'Nazwa programu'], 'Zwykle to to samo co currentThread().getName(). Różni się, gdy ktoś wywoła run() bezpośrednio.'),
    53: Q('D', 'Który priorytet jest domyślny w main?', ['0', '1', '10', '5'], 'To Thread.NORM_PRIORITY. Zakres to 1–10, a inna liczba daje IllegalArgumentException.'),
    54: Q('B', 'Kod polega na tym, że wątek z wyższym priorytetem skończy pierwszy. Co o tym myślisz?', ['Dobry sposób na kolejność', 'Zadziała raz tak, raz inaczej', 'Zadziała zawsze na Linuksie', 'Zadziała, jeśli różnica to 9'], 'Na wielu rdzeniach wątki i tak działają naraz, a system może pominąć priorytet.'),
    55: Q('A', 'Wątek wykonuje pętlę while (true) {} bez końca. Co zrobi thread.join() w main?', ['Będzie czekać bez końca', 'Przerwie pętlę', 'Rzuci wyjątek po minucie', 'Uruchomi go ponownie'], 'join() tylko czeka. Możesz podać limit: join(1000), a pętla powinna sprawdzać prośbę o koniec.'),
    56: Q('D', 'Co się stanie z obiektem Thread po zakończeniu wątku?', ['Od razu znika', 'Zmienia się w null', 'Rzuca wyjątek przy każdym użyciu', 'Zostaje i można czytać jego pola'], 'Skończył się wątek systemu, a obiekt to zwykły obiekt. Zniknie, gdy nikt go już nie używa.'),
    57: Q('A', 'Klasa Download ma tylko run(). Kto napisał start()?', ['Jest odziedziczona po Thread', 'Dodaje ją kompilator', 'Trzeba ją dopisać', 'Znajduje się w klasie Object'], 'Tak samo dostajesz join(), getName() i setName().'),
    58: Q('D', 'Co wypisze:', ['A', 'B', 'AB', 'BA'], 'Najpierw b do końca, potem a. Kolejność utworzenia obiektów nie ma znaczenia.', M(LETTER, 'Letter a = new Letter("A");\nLetter b = new Letter("B");\nb.start();\nb.join();\na.start();\na.join();')),
    59: Q('A', 'start() rzuca OutOfMemoryError: unable to create native thread. Co się stało?', ['Program ma za dużo wątków naraz', 'Lista jest za długa', 'Plik .class jest uszkodzony', 'Zabrakło miejsca na nazwę wątku'], 'System odmówił kolejnego wątku. Zamiast tysięcy new Thread() użyj puli.'),
    60: Q('C', 'Serwer dla każdego kliknięcia robi new Thread().start(). Co lepiej zrobić?', ['Zwiększyć priorytety', 'Wywołać run()', 'Użyć puli wątków', 'Usunąć nazwy'], 'Pula ma ustaloną liczbę wątków i używa ich ponownie. Nadmiar zadań czeka w kolejce.'),
    61: Q('B', 'Co wypisze:', ['main', 'zadanie', 'Thread-0', 'nic'], 'Lambda wypisuje nazwę wątku, który ją wykonuje, a ten nazwano „zadanie”.', M('', 'Thread thread = new Thread(() -> System.out.println(Thread.currentThread().getName()));\nthread.setName("zadanie");\nthread.start();\nthread.join();')),
    62: Q('D', 'Dwa wątki mają tę samą nazwę „import”. Czy to błąd?', ['Tak, drugi nie ruszy', 'Tak, poleci wyjątek', 'Tak, połączą się w jeden', 'Nie, ale trudno je odróżnić w dzienniku'], 'Dodaj numer na końcu. Do rozróżniania w kodzie służy threadId().'),
    63: Q('D', 'run() wywołuje metodę rzucającą IOException. Jakie rozwiązanie się skompiluje?', ['public void run() throws IOException', '@Throws(IOException.class) nad run()', 'Pominięcie obsługi', 'try-catch w run()'], 'W catch zapisz błąd albo rzuć UncheckedIOException, które trafi do handlera.'),
    64: Q('C', 'catch (Exception e) {} w run(). Czemu to zły pomysł?', ['Nie skompiluje się', 'Wątek ruszy ponownie', 'Zadanie może paść i nikt się nie dowie', 'Wyjątek trafi do main'], 'Przynajmniej zapisz błąd do dziennika. W wątkach ciche porażki trudno potem znaleźć.'),
    65: Q('D', 'Metoda join() jest w Thread oznaczona jako final. Co to znaczy dla podklasy?', ['Nie może jej wywołać', 'Musi ją nadpisać', 'Wywoła ją tylko raz', 'Nie może jej nadpisać'], 'Dzięki temu czekanie działa tak samo dla każdego wątku. run() można nadpisać.'),
    66: Q('B', 'void run() bez słowa public w klasie extends Thread. Co powie kompilator?', ['Nic, wszystko dobrze', 'Zgłosi błąd: słabszy dostęp', 'Ostrzeże o nazwie', 'Doda public sam'], 'Metoda nadpisująca nie może być mniej dostępna niż oryginalna.'),
    67: Q('B', 'Czym różni się Thread.sleep(1000) od thread.join(1000)?', ['Niczym', 'join() wróci wcześniej, gdy wątek skończy', 'sleep() czeka na inny wątek', 'join() zatrzyma wątek po sekundzie'], 'sleep() zawsze odczeka całą sekundę, choćby wynik był gotowy po 10 ms.'),
    68: Q('B', 'Czemu sleep(500) to słaby zamiennik join()?', ['sleep() jest wycofany', 'Raz czeka za krótko, a raz za długo', 'sleep() kończy inne wątki', 'sleep() działa tylko w podklasach'], 'Na wolniejszym komputerze pół sekundy może nie wystarczyć i test nagle przestanie przechodzić.'),
    69: Q('A', 'Klasa wątku ma 300 linii: pobiera, liczy i zapisuje. Jak ułatwić testy?', ['Przenieść pracę do zwykłej klasy, a w run() tylko ją wywołać', 'Testować tylko przez start() i sleep()', 'Podnieść priorytet wątku w testach', 'Dodać więcej pól static'], 'Zwykłą klasę sprawdzisz bez wątków. run() zostaje krótkie.'),
    70: Q('D', 'W teście wywołujesz task.run() zamiast start(). Czy to błąd?', ['Tak, test nie przejdzie', 'Tak, run() działa tylko raz', 'Nie, ale test będzie wolniejszy', 'Nie, tak sprawdzasz samo zadanie'], 'Wynik jest od razu, a wyjątek trafia do testu. Pracy kilku wątków naraz to jednak nie sprawdza.'),
    71: Q('C', 'Wątek ma pole ustawiane przez main już w trakcie pracy, np. boolean stop. Co jest ryzykiem?', ['Pole zniknie', 'Kod się nie skompiluje', 'Wątek może nie zauważyć zmiany', 'main się zatrzyma'], 'Takie pole oznacza się jako volatile. Zajmie się tym lekcja o widoczności zmian.'),
    72: Q('A', 'Który zapis tworzy i uruchamia wątek w jednej linii?', ['new Download("a").start();', 'Download("a").start();', 'new Download("a").run();', 'start(new Download("a"));'], 'Nie masz potem zmiennej, więc nie wywołasz join(). Przydatne, gdy na wynik nikt nie czeka.'),
    73: Q('C', 'Thread t = new Download("a").start(); Co się stanie?', ['t wskaże na wątek', 't będzie null', 'Kod się nie skompiluje', 'Wątek ruszy dwa razy'], 'start() jest typu void. Najpierw zapisz obiekt w zmiennej, potem wywołaj start().'),
    74: Q('D', 'Od Javy 21 można napisać Thread.ofPlatform().name("w-", 1).start(zadanie). Co to daje?', ['Wątek bez zadania', 'Osobny proces', 'Wątek, który działa bez końca', 'Ustawienia i uruchomienie w jednym zapisie'], 'Zapis name("w-", 1) numeruje kolejne wątki: w-1, w-2. Nie trzeba pisać podklasy.'),
    75: Q('B', 'Czym jest threadId()?', ['Nazwą wątku', 'Unikalnym numerem wątku w programie', 'Numerem rdzenia', 'Priorytetem'], 'Nazwy mogą się powtarzać, a numer nie. Starsza metoda getId() jest wycofywana.'),
    76: Q('B', 'Wątek zapisuje plik, a main się kończy. Czy plik zapisze się do końca?', ['Nie, nigdy', 'Tak, jeśli to nie jest daemon', 'Tak, ale tylko połowa', 'Nie, trzeba wywołać run()'], 'JVM czeka na zwykłe wątki. Daemon zostałby przerwany w połowie zapisu.'),
    77: Q('A', 'System.exit(0) w wątku roboczym. Co się stanie?', ['Zakończy się cały program', 'Zakończy się tylko ten wątek', 'main przejmie jego zadanie', 'Nic, wolno to tylko w main'], 'Pozostałe wątki zostaną przerwane w pół kroku. Żeby skończyć jeden wątek, wystarczy return w run().'),
    78: Q('B', 'Jak zakończyć wątek wcześniej z wnętrza run()?', ['Wywołać start()', 'Użyć return', 'Wywołać join() na sobie', 'Ustawić nazwę null'], 'Koniec metody run() to koniec wątku.'),
    79: Q('A', 'W run() wątek wywołuje join() na samym sobie. Co się stanie?', ['Będzie czekać na siebie bez końca', 'Od razu się skończy', 'Uruchomi się drugi raz', 'main go zastąpi'], 'Nie skończy, bo czeka, aż skończy. join() wywołuje ten, kto czeka na inny wątek.'),
    80: Q('B', 'Który fragment czeka na wszystkie wątki z listy?', ['for (Thread t : list) t.start();', 'for (Thread t : list) t.join();', 'list.join();', 'Thread.join(list);'], 'Kolejność join() nie szkodzi. Dla skończonych wątków wraca od razu.'),
    81: Q('B', 'Pierwszy wątek pracuje 3 s, drugi 1 s. Najpierw first.join(), potem second.join(). Ile razem?', ['4 s', '3 s', '1 s', '2 s'], 'Gdy skończy pierwszy, drugi jest już dawno gotowy i jego join() wraca od razu.'),
    82: Q('B', 'Czemu warto oddzielić zadanie od wątku?', ['Zadanie działa wtedy bez Javy', 'To samo zadanie uruchomisz w wątku, puli lub teście', 'Wątek ma wtedy więcej pamięci', 'Zadanie zawsze skończy się szybciej'], 'Klasa extends Thread łączy obie rzeczy na stałe.'),
    83: Q('D', 'Kiedy extends Thread ma sens?', ['Zawsze, gdy potrzebny jest wątek', 'Gdy klasa ma już rodzica', 'Gdy zadanie jest krótkie', 'Gdy zmieniasz zachowanie samego wątku'], 'Na przykład gdy każdy wątek twojej puli ma mieć własny bufor. Do zwykłego zadania wystarczy Runnable.'),
    84: Q('D', 'Która para jest dobrana dobrze?', ['start(): kod zadania', 'run(): czekanie na wątek', 'join(): utworzenie wątku', 'getName(): nazwa wątku'], 'Kod zadania jest w run(), wątek tworzy start(), a czeka join().'),
    85: Q('A', 'Trzy obiekty tej samej klasy wątku wykonują run() naraz. Czy zmienna lokalna w run() jest wspólna?', ['Nie, każdy wątek ma swoją', 'Tak, bo klasa jest ta sama', 'Tak, bo run() jest jedna', 'Nie, ale tylko dla typu int'], 'Kod jest jeden, a zmienne lokalne powstają osobno przy każdym wywołaniu.'),
    86: Q('B', 'Do trzech wątków przekazano ten sam obiekt ArrayList. Czy mają osobne listy?', ['Tak, bo pola są prywatne', 'Nie, to jedna wspólna lista', 'Tak, bo wątki są osobne', 'Nie, ale każdy widzi swoje elementy'], 'Pole przechowuje tylko odnośnik do listy. Zmiany trzeba chronić, np. przez synchronized.'),
    87: Q('C', 'Co wypisze:', ['0', '1', '2', '3'], 'Licznik zwiększa konstruktor, a obiekty są dwa. To, że uruchomiono tylko jeden, nic nie zmienia.', M('static class Task extends Thread {\n    static int created = 0;\n\n    Task() {\n        created++;\n    }\n}', 'Task first = new Task();\nTask second = new Task();\nfirst.start();\nfirst.join();\nSystem.out.println(Task.created);')),
    88: Q('A', 'Wątek ma zrobić przerwę i zostać przerwany w trakcie sleep(). Co dostanie?', ['InterruptedException', 'NullPointerException', 'IOException', 'Nic, sleep() trwa dalej'], 'To znak, że ktoś prosi o koniec. Zwykle sprzątasz i wychodzisz z run().'),
    89: Q('A', 'Jak sprawdzić, czy wątek jeszcze pracuje, bez czekania?', ['thread.isAlive()', 'thread.join()', 'thread.run()', 'thread == null'], 'Pokazuje stan z tej chwili. Za moment odpowiedź może być już inna.'),
    90: Q('A', 'Które zdanie o obiekcie Thread jest prawdziwe?', ['Może istnieć, choć wątek nie działa', 'Istnieje tylko podczas pracy wątku', 'Jest jeden na cały program', 'Znika po wywołaniu join()'], 'Obiekt jest przed start() i po zakończeniu run().'),
    91: Q('B', 'Wątek skończył się wyjątkiem. Co zwróci isAlive()?', ['true', 'false', 'Ten wyjątek', 'null'], 'Stan to TERMINATED, tak samo jak po zwykłym końcu. O błędzie musisz się dowiedzieć inaczej.'),
    92: Q('D', 'Chcesz mieć pewność, że wątek main ma swoją pracę zrobioną przed wątkiem. Gdzie ją wpisać?', ['Po start()', 'W run()', 'Po join()', 'Przed start()'], 'To, co zrobisz przed start(), jest gotowe i widoczne w nowym wątku.'),
    93: Q('B', 'Kolega nadpisał run(), ale w środku wywołał super.run(). Co to da w klasie extends Thread?', ['Drugi wątek', 'Nic, bo Thread.run() bez zadania jest puste', 'Pętlę bez końca', 'Wyjątek'], 'Miałoby to sens, gdyby konstruktor dostał Runnable. Wtedy super.run() je wykona.'),
    94: Q('A', 'Kod: start() wywołane na 10 wątkach w pętli. Kto wykonuje samą pętlę?', ['Wątek, który jest w tej metodzie, np. main', 'Każdy nowy wątek po trochu', 'Ostatni uruchomiony wątek', 'Osobny wątek JVM'], 'Nowe wątki wykonują tylko swoje run().'),
    95: Q('D', 'Wątek ma zapisać wynik do pliku, a main go wczytać. Co jest konieczne?', ['Wyższy priorytet wątku', 'sleep(100) w main', 'Nazwa wątku', 'join() przed wczytaniem'], 'Inaczej main może trafić na brak pliku albo na jego połowę.'),
    96: Q('C', 'Przy starcie programu 5 wątków wczytuje dane. Jeden rzuca wyjątek. Co z pozostałymi?', ['Też się zatrzymają', 'Zaczną od nowa', 'Pracują dalej', 'Przejmą jego zadanie'], 'Jeśli bez tych danych program nie ma sensu, trzeba to sprawdzić samemu po join().'),
    97: Q('B', 'Klasa anonimowa: new Thread() { public void run() { ... } }. Czym jest?', ['Zwykłym Runnable', 'Podklasą Thread bez nazwy', 'Lambdą', 'Interfejsem'], 'Działa jak extends Thread, tylko w miejscu użycia. Lambda jest krótsza.'),
    98: Q('B', 'Ile wątków wykona pracę: t.run(); t.start(); t.join(); dla jednego obiektu?', ['Jeden', 'Dwa: najpierw main, potem nowy', 'Trzy', 'Żaden'], 'Zadanie wykona się dwa razy, za każdym razem w innym wątku.'),
    99: Q('C', 'Kod po thread.start() od razu czyta thread.result i czasem działa. Jak to naprawić?', ['Uruchomić program ponownie', 'Dodać priorytet', 'Dodać join() przed odczytem', 'Zamienić int na long'], '„Czasem działa” to typowy znak wyścigu między wątkami.'),
    100: Q('C', 'Które zdanie jest prawdziwe?', ['run() tworzy nowy wątek', 'start() czeka na koniec zadania', 'join() czeka na koniec wątku', 'Jeden obiekt można uruchomić wiele razy'], 'run() to zadanie, start() je uruchamia w nowym wątku, a join() czeka.'),
  },
  grafiki: [
    { plik: 'q-run', pytania: [2, 3, 5, 18, 98], svg: ['warstwy', { title: 'run() czy start()?',
      alt: 'run: wykonuje main, można powtarzać, wyjątek trafia do main. start: nowy wątek, raz, wyjątek zostaje w wątku.',
      rows: [{ name: 'run(): kto?', desc: 'wątek, który wywołał', tag: 'main', tone: 'no' }, { name: 'run(): wyjątek', desc: 'leci do kodu wywołującego', tag: 'try-catch łapie', tone: 'no' }, { name: 'start(): kto?', desc: 'nowy wątek', tag: 'np. Thread-0', tone: 'ok' }, { name: 'start(): wyjątek', desc: 'zostaje w nowym wątku', tag: 'handler', tone: 'ok' }], note: 'run() wprost przydaje się w testach zadania.' }] },
    { plik: 'q-konstruktor', pytania: [31, 39, 92], svg: ['przeplyw', { title: 'start() w konstruktorze',
      alt: 'Konstruktor wywołuje start, wątek czyta limit równy 0, dopiero potem konstruktor ustawia 100.',
      steps: [{ code: 'konstruktor', lines: ['woła start()'], tone: 'host' }, { code: 'nowy wątek', lines: ['czyta limit:', '0'], tone: 'no' }, { code: 'konstruktor', lines: ['limit = 100'], tone: 'host' }, { code: 'za późno', lines: ['wątek ma', 'złą wartość'], tone: 'no' }],
      note: 'Najpierw dokończ konstruktor, a start() wywołaj z zewnątrz.' }] },
    { plik: 'q-dane', pytania: [23, 24, 28, 86], svg: ['warstwy', { title: 'Dane do wątku i z wątku',
      alt: 'Wejście przez konstruktor do pola final, wynik w polu po join, wspólna lista wymaga ochrony, zmienne lokalne są własne.',
      rows: [{ name: 'dane wejściowe', desc: 'konstruktor i pole final', tag: 'przed start()', tone: 'net' }, { name: 'wynik', desc: 'zwykłe pole obiektu wątku', tag: 'po join()', tone: 'ok' }, { name: 'wspólna lista', desc: 'jedna dla wszystkich wątków', tag: 'chroń zmiany', tone: 'no' }, { name: 'zmienne w run()', desc: 'każdy wątek ma swoje', tag: 'bezpieczne', tone: 'ok' }], note: 'start() i run() nie przyjmują danych i nic nie zwracają.' }] },
    { plik: 'q-kompilacja', pytania: [11, 21, 22, 25, 66], svg: ['warstwy', { title: 'Która metoda run() zadziała?',
      alt: 'public void run działa, void run i int run i throws nie kompilują się, Run i run(int) nie są wywoływane.',
      rows: [{ name: 'public void run()', desc: 'jedyny dobry zapis', tag: 'działa', tone: 'ok' }, { name: 'void run()', desc: 'brakuje public', tag: 'błąd', tone: 'no' }, { name: 'public int run()', desc: 'miało być void', tag: 'błąd', tone: 'no' }, { name: 'run() throws ...', desc: 'zamiast tego try-catch w środku', tag: 'błąd', tone: 'no' }, { name: 'Run(), run(int x)', desc: 'to inne metody', tag: 'cisza', tone: 'host' }], note: 'Ostatni przypadek wykryje dopiero @Override.' }] },
    { plik: 'q-join', pytania: [46, 67, 80, 81], svg: ['warstwy', { title: 'Wątki pracują 3 s i 1 s',
      alt: 'Oba start potem oba join trwa 3 sekundy, start i join po kolei 4 sekundy, sleep 5 zawsze 5 sekund.',
      rows: [{ name: 'najpierw 2x start', desc: 'potem 2x join, w dowolnej kolejności', tag: '3 s', tone: 'ok' }, { name: 'start i od razu join', desc: 'drugi czeka na pierwszy', tag: '4 s', tone: 'host' }, { name: 'sleep(5000)', desc: 'zgadywanie zamiast czekania na koniec', tag: 'zawsze 5 s', tone: 'no' }], note: 'join() na skończonym wątku wraca od razu.' }] },
  ],
};
