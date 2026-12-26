// 05/04 Runnable: klasa anonimowa i lambda
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const RUN = `static void runInThread(Runnable task) throws InterruptedException {
    Thread thread = new Thread(task);
    thread.start();
    thread.join();
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Osobna klasa dla zadania z jedną linią kodu to dużo pisania. Poznasz dwa krótsze zapisy: klasę anonimową i lambdę. Zobaczysz też, czemu lambda nie pozwala zmieniać zmiennych i co z tym zrobić.' },
    { naglowek: 'Czym jest interfejs funkcyjny w kontekście Runnable — i czym NIE jest', nowyNaglowek: 'Interfejs funkcyjny', tekst: 'Interfejs funkcyjny ma dokładnie jedną metodę do napisania. `Runnable` ma tylko `run()`, więc kompilator wie, że lambda to treść tej metody.\n\nMetody `default` i `static` się nie liczą, bo mają już gotowy kod. Dla `Thread` lambdy nie napiszesz, bo to klasa.' },
    { naglowek: 'Trzy sposoby podania tej samej instrukcji', nowyNaglowek: 'Instrukcja na trzy sposoby', tekst: 'Osobna klasa to wydrukowana instrukcja z tytułem: można do niej wracać. Klasa anonimowa to kartka przyklejona obok maszyny: pełna treść, ale bez tytułu. Lambda to krótkie „wciśnij zielony”.' },
    { naglowek: 'To samo zadanie, malejąca ilość kodu', nowyNaglowek: 'To samo, coraz krócej', tekst: 'Każdy zapis daje obiekt typu `Runnable`:', kod: `class Hello implements Runnable {          // 1. klasa z nazwą
    @Override
    public void run() { System.out.println("cześć"); }
}
Runnable first = new Hello();

Runnable second = new Runnable() {         // 2. klasa anonimowa
    @Override
    public void run() { System.out.println("cześć"); }
};

Runnable third = () -> System.out.println("cześć"); // 3. lambda`, grafika: { plik: 'wybor', svg: ['warstwy', { title: 'Który zapis wybrać?',
      alt: 'Lambda do krótkiego zadania, klasa anonimowa gdy potrzebne pole, klasa z nazwą do testów i wielu miejsc.',
      rows: [{ name: 'lambda', desc: 'krótkie zadanie, bez własnych pól', tag: 'najczęściej', tone: 'ok' }, { name: 'odwołanie ::', desc: 'metoda już istnieje i nie ma parametrów', tag: 'najkrócej', tone: 'ok' }, { name: 'klasa anonimowa', desc: 'potrzebne pole lub metoda pomocnicza', tag: 'rzadko', tone: 'host' }, { name: 'klasa z nazwą', desc: 'dane, wynik, testy, wiele użyć', tag: 'większe', tone: 'net' }], note: 'Zacznij od lambdy, a gdy urośnie, zamień ją na klasę.' }] } },
    { naglowek: 'Anonimowa klasa Runnable', nowyNaglowek: 'Klasa anonimowa', tekst: 'Piszesz klasę i od razu tworzysz jej jedyny obiekt. Nie ma nazwy, więc nie ma też konstruktora. Może implementować tylko jeden interfejs:', kod: `Runnable task = new Runnable() {
    private int count = 0; // własne pole

    @Override
    public void run() {
        count++;
        System.out.println("uruchomienie " + count);
    }
}; // średnik, bo to koniec instrukcji` },
    { naglowek: 'Praktyczny przypadek: lambda jako Runnable', nowyNaglowek: 'Praktyka: lambda w wątku', tekst: 'Dla kilku linii dodaj klamry. Gdy metoda już istnieje, wystarczy jej nazwa:', kod: `new Thread(() -> System.out.println("jedna linia")).start();

new Thread(() -> {
    String text = "kilka linii";
    System.out.println(text);
}).start();

new Thread(this::save).start(); // to samo co () -> save()` },
    { naglowek: 'Co dzieje się przy przechwytywaniu zmiennej przez lambdę', nowyNaglowek: 'Zmienne z otoczenia', tekst: 'Lambda może użyć zmiennej lokalnej z metody, w której powstała. Dostaje kopię jej wartości, bo metoda może się skończyć, zanim ruszy wątek.\n\nŻeby kopia i oryginał się nie rozjechały, zmienna nie może się zmieniać po przypisaniu, ani w lambdzie, ani poza nią. Słowa `final` pisać nie trzeba.\n\nJeśli zmienna wskazuje obiekt, kopiowany jest tylko odnośnik. Zawartość listy może się więc zmienić.', grafika: { plik: 'zmienne', svg: ['warstwy', { title: 'Czego może użyć lambda?',
      alt: 'Zmienna lokalna niezmieniana tak, zmieniana nie. Pole obiektu i zawartość listy można zmieniać, ale są wspólne.',
      rows: [{ name: 'niezmieniana', desc: 'zmienna lokalna, lambda ma kopię', tag: 'można', tone: 'ok' }, { name: 'zmieniana', desc: 'zmienna lokalna, np. licznik pętli', tag: 'błąd', tone: 'no' }, { name: 'pole obiektu', desc: 'czytanie i zmiana, wspólne dla wątków', tag: 'uważaj', tone: 'host' }, { name: 'zawartość listy', desc: 'list.add() działa, list = ... już nie', tag: 'uważaj', tone: 'host' }], note: 'Kompilator pilnuje zmiennej, a nie obiektu, na który ona wskazuje.' }] } },
    { naglowek: 'Lambda nie może mieć własnych pól (stanu)', nowyNaglowek: 'this i pola', tekst: 'Lambda nie ma własnych pól. `this` oznacza w niej obiekt, w którego metodzie ją napisano.\n\nW klasie anonimowej `this` to ona sama. Do obiektu na zewnątrz dostaniesz się przez jego klasę: `Shop.this.name`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zadania dla puli: `pool.execute(() -> send(mail))`.\n- Reakcja na kliknięcie przycisku.\n- Zadania wykonywane co jakiś czas.\n- Starszy kod, sprzed Javy 8, jest pełen klas anonimowych. IDE zamieni je na lambdy jednym poleceniem.' },
    { naglowek: 'Pułapka: próba użycia lambdy tam, gdzie potrzebny jest własny stan', nowyNaglowek: 'Pułapki', tekst: '- Licznik pętli `i` w lambdzie: skopiuj go do nowej zmiennej.\n- `Thread.sleep()` w lambdzie `Runnable` wymaga `try-catch`.\n- `new Thread(save())` wywoła `save()` od razu. Dobrze: `new Thread(() -> save())`.\n- `int[] count = {0}` omija kompilator, ale nie chroni przed wyścigiem wątków.\n- `var r = () -> ...` się nie skompiluje, bo nie wiadomo, jaki to interfejs.' },
    { naglowek: 'Próba zliczania uruchomień przez zmienną przechwyconą w lambdzie', nowyNaglowek: 'Źle: licznik w zmiennej lokalnej', tekst: 'Kompilator zatrzyma ten kod:', kod: `int count = 0;
Runnable task = () -> {
    count++; // błąd: zmienna musi być final lub niezmieniana
};` },
    { naglowek: 'Naprawa: anonimowa klasa z własnym polem', nowyNaglowek: 'Dobrze: AtomicInteger albo pole', tekst: '`AtomicInteger` liczy poprawnie także w wielu wątkach naraz. Zmienna `count` cały czas wskazuje ten sam obiekt:', kod: `AtomicInteger count = new AtomicInteger();
Runnable task = () -> System.out.println("uruchomienie " + count.incrementAndGet());

for (int i = 0; i < 3; i++) {
    Thread thread = new Thread(task);
    thread.start();
    thread.join();
}
// uruchomienie 1, 2, 3` },
    { naglowek: 'Kiedy który zapis wybrać', nowyNaglowek: 'Prosta zasada', tekst: 'Lambda do trzech, czterech linii. Gdy jest dłuższa, przenieś kod do metody i zostaw `() -> metoda()`. Gdy zadanie ma dane, wynik lub testy, zrób klasę z nazwą.\n\nŚlad błędu z lambdy pokaże nazwę w stylu `lambda$main$0`. Metoda z dobrą nazwą powie więcej.' },
    { naglowek: 'Podsumowanie', tekst: '`Runnable` ma jedną metodę, więc zapiszesz go lambdą. Lambda używa tylko tych zmiennych lokalnych, które się nie zmieniają, i nie ma własnych pól. Klasa anonimowa może mieć pola i własne `this`, ale tylko jeden interfejs. Do liczenia w wielu wątkach użyj `AtomicInteger`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zapisz jako lambdę zadanie z dwiema liniami: wypisz powitanie, a potem nazwę wątku. Uruchom je w nowym wątku.', hint: 'Przy więcej niż jednej instrukcji lambda potrzebuje klamer i średników.', solution: main(`Runnable task = () -> {
    System.out.println("cześć z lambdy");
    System.out.println("wątek: " + Thread.currentThread().getName());
};
Thread thread = new Thread(task, "pomocnik");
thread.start();
thread.join();`) },
    2: { prompt: 'Zapisz to samo powitanie jako klasę anonimową. Wypisz getClass().getName() klasy anonimowej, żeby zobaczyć, jak nazwał ją kompilator.', hint: 'new Runnable() { @Override public void run() { ... } }; na końcu jest średnik. Nazwa ma postać Main$1.', solution: main(`Runnable task = new Runnable() {
    @Override
    public void run() {
        System.out.println("cześć z klasy anonimowej");
    }
};
Thread thread = new Thread(task);
thread.start();
thread.join();
System.out.println(task.getClass().getName().endsWith("$1")); // true, nazwa to numer`) },
    3: { prompt: 'Użyj w lambdzie zmiennej lokalnej name. Sprawdź, co powie kompilator, gdy pod lambdą dopiszesz name = "Ola". Zostaw poprawną wersję.', hint: 'Zmienna używana w lambdzie nie może się zmieniać także po niej. Do zmiany użyj nowej zmiennej.', solution: RUN + main(`String name = "Zosia";
Runnable task = () -> System.out.println("cześć, " + name);
// name = "Ola"; // z tą linią lambda powyżej się nie skompiluje
String other = "Ola";
runInThread(task);
runInThread(() -> System.out.println("cześć, " + other));`) },
    4: { prompt: 'Zadanie wypisujące sumę dwóch liczb zapisz na cztery sposoby: klasa z nazwą, klasa anonimowa, lambda i odwołanie do metody. Uruchom wszystkie z jednej listy.', hint: 'Do odwołania potrzebujesz gotowej metody bez parametrów w jakimś obiekcie.', solution: imp('util.List') + RUN + `record Adder(int a, int b) implements Runnable {
    @Override
    public void run() {
        System.out.println("klasa: " + (a + b));
    }

    void print() {
        System.out.println("odwołanie: " + (a + b));
    }
}

` + main(`int a = 4, b = 7;
List<Runnable> tasks = List.of(
        new Adder(a, b),
        new Runnable() {
            @Override
            public void run() {
                System.out.println("anonimowa: " + (a + b));
            }
        },
        () -> System.out.println("lambda: " + (a + b)),
        new Adder(a, b)::print);
for (Runnable task : tasks) runInThread(task); // cztery razy 11`) },
    5: { prompt: 'Utwórz i uruchom wątek z lambdą bez pomocniczych zmiennych. Potem zrób to tak, żeby dało się na niego poczekać.', hint: 'start() nic nie zwraca, więc do join() potrzebujesz zmiennej typu Thread.', solution: main(`new Thread(() -> System.out.println("nikt na mnie nie czeka")).start();

Thread thread = new Thread(() -> System.out.println("na mnie czeka main"));
thread.start();
thread.join();
System.out.println("dalej");`) },
    6: { prompt: 'Napisz klasę anonimową z polem count zwiększanym w run(). Odczytaj to pole z zewnątrz po trzech uruchomieniach.', hint: 'Zmienna typu Runnable nie zna pola count. Zadeklaruj ją jako var.', solution: RUN + main(`var task = new Runnable() { // var zachowuje prawdziwy typ klasy anonimowej
    int count = 0;

    @Override
    public void run() {
        count++;
    }
};
for (int i = 0; i < 3; i++) runInThread(task);
System.out.println(task.count); // 3`) },
    7: { prompt: 'Umieść cztery lambdy w tablicy i uruchom je naraz. Poczekaj na wszystkie i wypisz „gotowe”.', hint: 'Druga tablica na wątki. Najpierw start() dla wszystkich, potem join().', solution: main(`Runnable[] tasks = {
        () -> System.out.println("pobieram"),
        () -> System.out.println("liczę"),
        () -> System.out.println("drukuję"),
        () -> System.out.println("wysyłam")
};
Thread[] threads = new Thread[tasks.length];
for (int i = 0; i < tasks.length; i++) {
    threads[i] = new Thread(tasks[i]);
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("gotowe"); // zawsze na końcu`) },
    8: { prompt: 'Napisz metodę describe(imię, wiek), która zwraca lambdę wypisującą zdanie o osobie. Pokaż, że lambda działa także po zakończeniu metody.', hint: 'Parametry metody też można użyć w lambdzie, jeśli ich nie zmieniasz.', solution: RUN + `static Runnable describe(String name, int age) {
    return () -> System.out.println(name + ", wiek " + age);
}

` + main(`Runnable kasia = describe("Kasia", 28);
Runnable adam = describe("Adam", 41); // osobna kopia danych
runInThread(kasia); // metoda describe() dawno się skończyła
runInThread(adam);`) },
    9: { prompt: 'Klasa Shop ma pole name. W jej metodzie utwórz lambdę i klasę anonimową, obie wypisujące this.name. Klasa anonimowa niech ma własne pole name.', hint: 'W lambdzie this to sklep. W klasie anonimowej do sklepu dotrzesz przez Shop.this.name.', solution: RUN + `static class Shop {
    private final String name = "sklep";

    Runnable lambda() {
        return () -> System.out.println("lambda: " + this.name);
    }

    Runnable anonymous() {
        return new Runnable() {
            private final String name = "anonimowa";

            @Override
            public void run() {
                System.out.println("this: " + this.name + ", na zewnątrz: " + Shop.this.name);
            }
        };
    }
}

` + main(`Shop shop = new Shop();
runInThread(shop.lambda());    // lambda: sklep
runInThread(shop.anonymous()); // this: anonimowa, na zewnątrz: sklep`) },
    10: { prompt: 'W pętli for od 0 do 2 utwórz lambdy wypisujące swój numer. Zrób to raz ze zwykłą pętlą i kopią zmiennej, a raz z IntStream.range() bez kopii.', hint: 'W pętli: int index = i. W IntStream parametr lambdy jest za każdym razem nową zmienną.', solution: imp('util.ArrayList', 'util.List', 'util.stream.IntStream') + RUN + main(`List<Runnable> tasks = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    int index = i; // nowa zmienna w każdym obrocie pętli
    tasks.add(() -> System.out.println("pętla " + index));
}
IntStream.range(0, 3).forEach(i -> tasks.add(() -> System.out.println("strumień " + i)));
for (Runnable task : tasks) runInThread(task);`) },
    11: { prompt: 'Policz uruchomienia zadania na dwa sposoby: polem w klasie anonimowej i AtomicInteger w lambdzie. Uruchom każde 10 000 razy w dwóch wątkach naraz i porównaj.', hint: 'Zwykłe pole może zgubić zmiany. AtomicInteger da zawsze 20 000.', solution: imp('util.concurrent.atomic.AtomicInteger') + `static void hammer(Runnable task) throws InterruptedException {
    Runnable loop = () -> {
        for (int i = 0; i < 10_000; i++) task.run();
    };
    Thread first = new Thread(loop), second = new Thread(loop);
    first.start();
    second.start();
    first.join();
    second.join();
}

` + main(`var withField = new Runnable() {
    int count = 0;

    @Override
    public void run() {
        count++;
    }
};
AtomicInteger atomic = new AtomicInteger();
Runnable withAtomic = () -> atomic.incrementAndGet();
hammer(withField);
hammer(withAtomic);
System.out.println("pole:   " + withField.count); // często mniej niż 20000
System.out.println("atomic: " + atomic.get());    // 20000`) },
    12: { prompt: 'Napisz counter(nazwa), która zwraca zadanie z własnym licznikiem. Utwórz dwa liczniki i pokaż, że są niezależne.', hint: 'Każde wywołanie metody tworzy nowy AtomicInteger, a lambda go zapamiętuje.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static Runnable counter(String name) {
    AtomicInteger count = new AtomicInteger();
    return () -> System.out.println(name + " " + count.incrementAndGet());
}

` + main(`Runnable a = counter("A"), b = counter("B");
runInThread(a); // A 1
runInThread(a); // A 2
runInThread(b); // B 1
runInThread(a); // A 3`) },
    13: { prompt: 'Napisz klasę anonimową z prywatną metodą pomocniczą używaną w run(). Potem zapisz to samo lambdą, przenosząc pomocniczą metodę do klasy obok.', hint: 'Lambda nie ma własnych metod, ale może wywołać każdą metodę widoczną w tym miejscu.', solution: RUN + `static String line(String text) {
    return "* " + text + " *";
}

` + main(`runInThread(new Runnable() {
    private String frame(String text) {
        return "* " + text + " *";
    }

    @Override
    public void run() {
        System.out.println(frame("anonimowa"));
    }
});
runInThread(() -> System.out.println(line("lambda")));`) },
    14: { prompt: 'Zlicz trzy uruchomienia na trzy sposoby: klasa z polem, lambda z int[1] i lambda z AtomicInteger. Napisz w komentarzu, który z nich jest bezpieczny dla wielu wątków.', hint: 'int[] omija tylko ograniczenie kompilatora.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static class Counter implements Runnable {
    int count = 0;

    @Override
    public void run() {
        count++;
    }
}

` + main(`Counter counter = new Counter();         // bezpieczny tylko przy pracy po kolei
int[] box = {0};                         // tak samo
AtomicInteger atomic = new AtomicInteger(); // bezpieczny zawsze
for (int i = 0; i < 3; i++) {
    runInThread(counter);
    runInThread(() -> box[0]++);
    runInThread(() -> atomic.incrementAndGet());
}
System.out.println(counter.count + " " + box[0] + " " + atomic.get()); // 3 3 3`) },
    15: { prompt: 'Z listy nazw utwórz strumieniem listę zadań, a potem listę uruchomionych wątków o tych nazwach. Poczekaj na wszystkie.', hint: 'map(name -> new Thread(..., name)), toList(), a dopiero potem start().', solution: imp('util.List') + main(`List<Thread> threads = List.of("Alfa", "Beta", "Gamma").stream()
        .map(name -> new Thread(() -> System.out.println("pracuje " + Thread.currentThread().getName()), name))
        .toList();
threads.forEach(Thread::start);
for (Thread thread : threads) thread.join(); // zwykła pętla, bo join() rzuca InterruptedException
System.out.println("koniec");`) },
    16: { prompt: 'Klasa anonimowa nie może implementować dwóch interfejsów. Utwórz zadanie, które jest naraz Runnable i Comparable, na dwa sposoby: własnym wspólnym interfejsem i rekordem wewnątrz metody.', hint: 'interface PriorityTask extends Runnable, Comparable<PriorityTask>. Rekord można zadeklarować nawet w metodzie main.', solution: `interface PriorityTask extends Runnable, Comparable<PriorityTask> {
    int priority();

    @Override
    default int compareTo(PriorityTask other) {
        return Integer.compare(priority(), other.priority());
    }
}

` + main(`PriorityTask anonymous = new PriorityTask() { // jeden interfejs, który łączy dwa
    @Override
    public int priority() {
        return 5;
    }

    @Override
    public void run() {
        System.out.println("zadanie anonimowe");
    }
};
record Simple(int priority) implements PriorityTask {
    @Override
    public void run() {
        System.out.println("zadanie z rekordu " + priority);
    }
}
PriorityTask simple = new Simple(2);
System.out.println(anonymous.compareTo(simple) > 0); // true, 5 jest większe niż 2
anonymous.run();
simple.run();`, '') },
    17: { prompt: 'Lambda śpi 5 sekund. Przerwij ją po 50 ms i pokaż, że kończy pracę od razu, a znacznik przerwania jest ustawiony.', hint: 'W catch wywołaj Thread.currentThread().interrupt(), bo wyjątek kasuje znacznik.', solution: main(`Thread thread = new Thread(() -> {
    try {
        Thread.sleep(5000);
        System.out.println("tego nie zobaczysz");
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // przywróć znacznik
        System.out.println("przerwany: " + Thread.currentThread().isInterrupted()); // true
    }
});
long start = System.nanoTime();
thread.start();
Thread.sleep(50);
thread.interrupt();
thread.join();
System.out.println("szybciej niż 1 s: " + ((System.nanoTime() - start) / 1_000_000 < 1000)); // true`) },
    18: { prompt: 'Lambda uruchamia w środku drugi wątek z drugą lambdą. Zapisz to najpierw zagnieżdżone, a potem czytelniej, z osobnymi metodami.', hint: 'Zagnieżdżenia trudno czytać. Metody outer() i inner() uruchomisz przez () -> outer().', solution: `static void start(String name, Runnable task) {
    Thread thread = new Thread(task, name);
    thread.start();
    try {
        thread.join();
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static void inner() {
    System.out.println("wewnętrzne w " + Thread.currentThread().getName());
}

static void outer() {
    System.out.println("zewnętrzne w " + Thread.currentThread().getName());
    start("w2", () -> inner());
}

` + main(`start("w1", () -> {
    System.out.println("zewnętrzne w " + Thread.currentThread().getName());
    start("w2", () -> System.out.println("wewnętrzne w " + Thread.currentThread().getName()));
});
start("w1", () -> outer()); // ten sam wydruk`, '') },
    19: { prompt: 'Zmierz, ile minęło od utworzenia zadania do jego uruchomienia. Zapamiętaj czas w polu klasy anonimowej, a potem to samo zrób lambdą z metody pomocniczej.', hint: 'Klasa anonimowa nie ma konstruktora, ale pole może mieć wartość początkową. W lambdzie użyj zmiennej z metody.', solution: RUN + `static long since(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

static Runnable measured() {
    long created = System.nanoTime(); // zapisane przy tworzeniu zadania
    return () -> System.out.println("lambda czekała co najmniej 100 ms: " + (since(created) >= 100));
}

` + main(`Runnable anonymous = new Runnable() {
    private final long created = System.nanoTime();

    @Override
    public void run() {
        System.out.println("anonimowa czekała co najmniej 100 ms: " + (since(created) >= 100));
    }
};
Runnable lambda = measured();
Thread.sleep(110);
runInThread(anonymous);
runInThread(lambda);`) },
    20: { prompt: 'Sprawdź, czy dwa wywołania metody zwracającej lambdę dają ten sam obiekt: raz lambda bez zmiennych, raz ze zmienną z otoczenia. Czy można na tym polegać?', hint: 'Porównaj przez ==. Wynik zależy od maszyny Javy, więc program nie może na nim polegać.', solution: `static Runnable plain() {
    return () -> System.out.println("stałe");
}

static Runnable withVariable(int number) {
    return () -> System.out.println(number);
}

` + main(`System.out.println("bez zmiennych: " + (plain() == plain()));               // zwykle true, jeden obiekt
System.out.println("ze zmienną:    " + (withVariable(1) == withVariable(1))); // zwykle false
// Specyfikacja Javy nic tu nie obiecuje, więc nie porównuj lambd przez ==.`, '') },
    21: { prompt: 'Zadanie zbiera na wspólną listę nazwy wątków, które je wykonały. Uruchom je naraz w sześciu wątkach i sprawdź, że nie zginął żaden wpis.', hint: 'Collections.synchronizedList() albo ConcurrentLinkedQueue. Zwykła ArrayList może zgubić wpis.', solution: imp('util.ArrayList', 'util.Collections', 'util.List', 'util.TreeSet') + main(`List<String> history = Collections.synchronizedList(new ArrayList<>());
Runnable task = () -> history.add(Thread.currentThread().getName());
List<Thread> threads = new ArrayList<>();
for (int i = 1; i <= 6; i++) threads.add(new Thread(task, "w" + i));
for (Thread thread : threads) thread.start();
for (Thread thread : threads) thread.join();
System.out.println(history.size() + " " + new TreeSet<>(history)); // 6 [w1, w2, w3, w4, w5, w6]`) },
    22: { prompt: 'Zbuduj menu: mapa nazwa → lambda. Metoda runTask() uruchamia zadanie w nowym wątku, a dla nieznanej nazwy podaje dostępne polecenia.', hint: 'TreeMap wypisze nazwy alfabetycznie. getOrDefault() pozwala podać zadanie zastępcze.', solution: imp('util.Map', 'util.TreeMap') + `static void runTask(Map<String, Runnable> menu, String name) throws InterruptedException {
    Runnable unknown = () -> System.out.println("nie znam „" + name + "”, mam: " + menu.keySet());
    Thread thread = new Thread(menu.getOrDefault(name, unknown), name);
    thread.start();
    thread.join();
}

` + main(`Map<String, Runnable> menu = new TreeMap<>();
menu.put("zapisz", () -> System.out.println("zapisuję"));
menu.put("drukuj", () -> System.out.println("drukuję"));
menu.put("pomoc", () -> System.out.println("polecenia: " + menu.keySet()));
for (String name : new String[]{"zapisz", "pomoc", "usuń"}) runTask(menu, name);`) },
    23: { prompt: 'Zadania zapisane trzema sposobami dopisują linie do jednego StringBuilder. Uruchom je po kolei i wypisz raport. Czemu przy pracy naraz trzeba by zmienić klasę lub dodać ochronę?', hint: 'StringBuilder nie jest bezpieczny dla wielu wątków. Tu chroni nas join() po każdym zadaniu.', solution: imp('util.List') + RUN + `record Append(StringBuilder report, String text) implements Runnable {
    @Override
    public void run() {
        report.append(text).append("\\n");
    }
}

` + main(`StringBuilder report = new StringBuilder();
List<Runnable> tasks = List.of(
        new Append(report, "1. klasa"),
        () -> report.append("2. lambda\\n"),
        new Runnable() {
            @Override
            public void run() {
                report.append("3. anonimowa\\n");
            }
        });
for (Runnable task : tasks) runInThread(task); // po kolei, więc nic się nie pomiesza
System.out.print(report);`) },
    24: { prompt: 'Zadanie ma uruchomić samo siebie jeszcze dwa razy, zawsze w nowym wątku. W klasie anonimowej użyj this, a w wersji z lambdą zwykłej metody.', hint: 'Lambda nie może użyć zmiennej, której właśnie jest wartością. Metoda może wywołać samą siebie.', solution: `static void repeat(int left) {
    System.out.println("metoda, zostało " + left);
    if (left > 0) join(new Thread(() -> repeat(left - 1)));
}

static void join(Thread thread) {
    thread.start();
    try {
        thread.join();
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

` + main(`Runnable self = new Runnable() {
    private int left = 2;

    @Override
    public void run() {
        System.out.println("anonimowa, zostało " + left);
        if (left-- > 0) join(new Thread(this)); // this to to samo zadanie
    }
};
join(new Thread(self));
join(new Thread(() -> repeat(2)));`, '') },
    25: { prompt: 'Pięć lambd dodaje naraz swoje liczby do wspólnej sumy po 10 000 razy. Zrób to przez blok synchronized i przez LongAdder. Oba wyniki mają być dokładne.', hint: 'synchronized wymaga wspólnego obiektu. LongAdder jest stworzony do sumowania w wielu wątkach.', solution: imp('util.ArrayList', 'util.List', 'util.concurrent.atomic.LongAdder') + main(`long[] total = {0};
LongAdder adder = new LongAdder();
List<Thread> threads = new ArrayList<>();
for (int value = 1; value <= 5; value++) {
    int number = value;
    threads.add(new Thread(() -> {
        for (int i = 0; i < 10_000; i++) {
            synchronized (total) { // jeden wątek naraz
                total[0] += number;
            }
            adder.add(number);
        }
    }));
}
for (Thread thread : threads) thread.start();
for (Thread thread : threads) thread.join();
System.out.println(total[0] + " " + adder.sum()); // 150000 150000`) },
    26: { prompt: 'Zamień długą lambdę na czytelną: wczytanie, przetworzenie i zapis mają być osobnymi metodami. W wątku zostaw jedną linię.', hint: 'Napisz process(), która woła trzy metody, i uruchom new Thread(() -> process(dane)).', solution: imp('util.Arrays', 'util.List') + `static List<String> load(String text) {
    return Arrays.asList(text.split(","));
}

static List<String> clean(List<String> names) {
    return names.stream().map(String::strip).filter(name -> !name.isEmpty()).sorted().toList();
}

static void save(List<String> names) {
    System.out.println("zapisano " + names);
}

static void process(String text) {
    save(clean(load(text))); // każdy krok można osobno przetestować
}

` + main(`Thread thread = new Thread(() -> process("Ola, Adam,, Ewa "), "import");
thread.start();
thread.join(); // zapisano [Adam, Ewa, Ola]`) },
    27: { prompt: 'Dla każdej liczby z tablicy utwórz lambdę, która zapisze do wspólnej tablicy tekstów „parzysta” lub „nieparzysta”. Uruchom naraz i wypisz wyniki w kolejności danych.', hint: 'Każda lambda zapisuje pod własnym indeksem. Wypisz dopiero po join().', solution: main(`int[] numbers = {3, 1, 4, 1, 5, 9, 2, 6};
String[] results = new String[numbers.length];
Thread[] threads = new Thread[numbers.length];
for (int i = 0; i < numbers.length; i++) {
    int index = i;
    threads[i] = new Thread(() -> results[index] = numbers[index] % 2 == 0 ? "parzysta" : "nieparzysta");
    threads[i].start();
}
for (int i = 0; i < threads.length; i++) {
    threads[i].join();
    System.out.println(numbers[i] + " " + results[i]);
}`) },
    28: { prompt: 'Napisz unchecked(zadanie), która zamienia zadanie rzucające zwykłe wyjątki na Runnable. Dzięki temu lambda z Thread.sleep() nie będzie potrzebować try-catch.', hint: 'Własny interfejs z metodą run() throws Exception. W środku złap wyjątek i rzuć RuntimeException z przyczyną.', solution: RUN + `interface ThrowingTask {
    void run() throws Exception;
}

static Runnable unchecked(ThrowingTask task) {
    return () -> {
        try {
            task.run();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // prośba o koniec nie może zginąć
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    };
}

` + main(`runInThread(unchecked(() -> {
    Thread.sleep(20); // bez try-catch
    System.out.println("wyspany");
}));
try {
    unchecked(() -> { throw new java.io.IOException("brak pliku"); }).run();
} catch (RuntimeException e) {
    System.out.println(e.getCause().getMessage()); // brak pliku
}`) },
    29: { prompt: 'Cztery lambdy dopisują do dziennika swój krok, ale kolejność musi być 1–4. Zrób to raz przez join(), a raz jednym wątkiem, który wykonuje listę zadań.', hint: 'Drugi sposób to new Thread(() -> steps.forEach(Runnable::run)). Jest prostszy i tańszy.', solution: imp('util.ArrayList', 'util.List') + RUN + main(`StringBuilder log = new StringBuilder();
List<Runnable> steps = new ArrayList<>();
for (int i = 1; i <= 4; i++) {
    int step = i;
    steps.add(() -> log.append("krok ").append(step).append("; "));
}
for (Runnable step : steps) runInThread(step); // cztery wątki po kolei
System.out.println(log);

log.setLength(0);
runInThread(() -> steps.forEach(Runnable::run)); // jeden wątek, ten sam wynik
System.out.println(log);`) },
    30: { prompt: 'Interfejs NamedTask ma run() i name(). Lambda do niego nie pasuje. Zrób metodę named(nazwa, zadanie), która połączy nazwę z lambdą, i użyj nazwy zadania jako nazwy wątku.', hint: 'named() zwraca klasę anonimową lub rekord, który przechowuje nazwę i Runnable.', solution: imp('util.List') + `interface NamedTask extends Runnable {
    String name();
}

static NamedTask named(String name, Runnable task) {
    return new NamedTask() { // dwie metody, więc klasa anonimowa zamiast lambdy
        @Override
        public String name() {
            return name;
        }

        @Override
        public void run() {
            task.run();
        }
    };
}

` + main(`List<NamedTask> tasks = List.of(
        named("import", () -> System.out.println("wczytuję w " + Thread.currentThread().getName())),
        named("raport", () -> System.out.println("liczę w " + Thread.currentThread().getName())));
for (NamedTask task : tasks) {
    Thread thread = new Thread(task, task.name());
    thread.start();
    thread.join();
}`) },
  },
  quiz: {
    1: Q('B', 'Który zapis jest poprawną lambdą dla Runnable?', ['run -> System.out.println("a")', '() -> System.out.println("a")', '-> System.out.println("a")', 'void () { System.out.println("a"); }'], 'Puste nawiasy oznaczają brak parametrów, tak jak w run().'),
    2: Q('B', 'Czym jest klasa anonimowa?', ['Klasą z prywatnym konstruktorem', 'Klasą bez nazwy, pisaną w miejscu użycia', 'Klasą, której nie wolno uruchomić', 'Innym słowem na interfejs'], 'Od razu powstaje też jej jedyny obiekt. Kompilator nadaje jej techniczną nazwę, np. Main$1.'),
    3: Q('A', 'Ile metod do napisania może mieć interfejs, żeby użyć lambdy?', ['Dokładnie jedną', 'Dowolnie wiele', 'Co najmniej dwie', 'Żadnej'], 'Inaczej nie byłoby wiadomo, której metody treścią jest lambda.'),
    4: Q('A', 'Interfejs ma jedną zwykłą metodę i dwie metody default. Czy pasuje do niego lambda?', ['Tak, default mają już kod', 'Nie, metod jest razem trzy', 'Tak, ale tylko w main()', 'Nie, default tego zabrania'], 'Liczą się tylko metody bez treści. Tak działa np. Comparator.'),
    5: Q('D', 'Lambda ma pamiętać, ile razy ją uruchomiono. Jak to zrobić?', ['Dodać jej pole int', 'Zwiększać zmienną lokalną', 'Nazwać lambdę', 'Użyć AtomicInteger z otoczenia'], 'Lambda nie ma własnych pól, a zwykłej zmiennej lokalnej nie może zmieniać.'),
    6: Q('A', 'Kiedy lambda może użyć zmiennej lokalnej z otoczenia?', ['Gdy zmienna się nie zmienia po przypisaniu', 'Gdy zmienna jest typu String', 'Gdy zmienna ma krótką nazwę', 'Zawsze, bez żadnych warunków'], 'Słowo final nie jest potrzebne. Wystarczy, że nikt jej nie zmieni.'),
    7: Q('D', 'Co może mieć klasa anonimowa, a lambda nie?', ['Dostęp do zmiennych z otoczenia', 'Kilka linii kodu', 'Możliwość działania w wątku', 'Własne pola i metody pomocnicze'], 'To główny powód, żeby jej jeszcze czasem użyć.'),
    8: Q('D', 'Czym jest this w klasie anonimowej?', ['Klasą Main', 'Bieżącym wątkiem', 'Obiektem, w którego metodzie ją napisano', 'Obiektem tej klasy anonimowej'], 'Do obiektu na zewnątrz dostaniesz się przez jego klasę, np. Shop.this.'),
    9: Q('A', 'Czym jest this w lambdzie?', ['Obiektem, w którego metodzie ją napisano', 'Samą lambdą, bo to też jest obiekt', 'Bieżącym wątkiem', 'Zawsze null'], 'Lambda nie tworzy własnego this. W metodzie static użycie this się nie skompiluje.'),
    10: Q('B', 'for (int i = 0; i < 3; i++) i lambda używa i. Jak to naprawić?', ['Dodać final przed i', 'W pętli: int index = i, a w lambdzie index', 'Zadeklarować i przed pętlą', 'Zamienić i++ na i += 1'], 'Każdy obrót pętli tworzy nową zmienną index, która już się nie zmienia.'),
    11: Q('C', 'Która zmienna da się użyć i „zwiększać” w lambdzie?', ['int count = 0', 'final int count = 0', 'AtomicInteger count = new AtomicInteger()', 'Integer count = 0'], 'Zmienna cały czas wskazuje ten sam obiekt, a zmienia się jego zawartość.'),
    12: Q('C', 'Lambda Runnable wywołuje Thread.sleep(100). Czego wymaga kompilator?', ['Niczego', 'throws przy lambdzie', 'Obsługi wyjątku w środku', 'Nazwy wątku'], 'run() nie pozwala na zwykłe wyjątki, więc potrzebny jest try-catch w lambdzie.'),
    13: Q('D', 'Klasa anonimowa ma ustawić pole przy tworzeniu. Jak, skoro nie ma konstruktora?', ['Napisać konstruktor bez nazwy', 'Nie da się', 'Wywołać start()', 'Dać polu wartość początkową'], 'Np. private final long created = System.nanoTime(). Można też użyć bloku { } w klasie.'),
    14: Q('D', 'Lambda ma 40 linii. Co zrobić?', ['Zapisać ją w jednej linii', 'Zamienić na klasę anonimową w tym samym miejscu', 'Nic, długość nie ma znaczenia', 'Przenieść kod do metody lub klasy z nazwą'], 'W wątku zostanie () -> process(), a metodę można nazwać i przetestować.'),
    15: Q('D', 'Co wypisze:', ['1', '0', 'błąd', '2'], 'Klasa anonimowa ma własne pole, a var pozwala je odczytać.', M('', 'var task = new Runnable() {\n    int count = 0;\n\n    @Override\n    public void run() {\n        count++;\n    }\n};\ntask.run();\ntask.run();\nSystem.out.println(task.count);')),
    16: Q('D', 'Co wypisze:', ['abc', 'cba', 'nic', 'b'], 'Lambdy zostały utworzone, ale uruchomiono tylko drugą.', M('', 'Runnable first = () -> System.out.print("a");\nRunnable second = () -> System.out.print("b");\nRunnable third = () -> System.out.print("c");\nsecond.run();')),
    17: Q('B', 'Thread t = () -> System.out.println("a"); Czemu się nie kompiluje?', ['Brakuje start()', 'Thread to klasa, a nie interfejs', 'Brakuje klamer', 'println() nic nie zwraca'], 'Napisz new Thread(() -> ...). Lambda pasuje do parametru typu Runnable.'),
    18: Q('B', 'String name = "Ola"; Runnable r = () -> print(name); name = "Ewa"; Co się stanie?', ['Lambda wypisze Ewa', 'Kod się nie skompiluje', 'Lambda wypisze Ola', 'Poleci wyjątek'], 'Zmiana pod lambdą też przeszkadza. Do nowej wartości użyj nowej zmiennej.'),
    19: Q('B', 'Czemu lambda dostaje kopię zmiennej lokalnej?', ['Żeby zajmowała mniej pamięci', 'Metoda może się skończyć przed uruchomieniem zadania', 'Bo zmienne lokalne są tajne', 'Żeby można było ją zmieniać'], 'Zmienne lokalne znikają razem z metodą, a wątek może ruszyć dużo później.'),
    20: Q('C', 'Co wypisze:', ['[]', '[a]', '[a, b]', 'błąd'], 'Lambda pamięta tę samą listę, więc widzi element dodany później.', M('', 'List<String> list = new ArrayList<>();\nlist.add("a");\nRunnable task = () -> System.out.println(list);\nlist.add("b");\ntask.run();')),
    21: Q('A', 'Który zapis zastąpi () -> printer.print()?', ['printer::print', 'printer.print()', 'Printer->print', 'print::printer'], 'Odwołanie do metody działa, bo print() nie ma parametrów, tak jak run().'),
    22: Q('C', 'Kiedy zamiast lambdy nie da się użyć samego printer::print?', ['Gdy metoda jest publiczna', 'Gdy metoda nic nie zwraca', 'Gdy metoda wymaga argumentu', 'Gdy metoda ma krótką nazwę'], 'Wtedy pisz () -> printer.print("tekst"). run() nie ma skąd wziąć argumentu.'),
    23: Q('B', 'var task = () -> System.out.println("a"); Co się stanie?', ['Zadziała, typ to Runnable', 'Kod się nie skompiluje', 'Typ to Object', 'Lambda uruchomi się od razu'], 'Tej samej lambdy można użyć dla wielu interfejsów, więc typ trzeba podać: Runnable task = ...'),
    24: Q('A', 'Object o = () -> {}; Jak to poprawić?', ['Object o = (Runnable) () -> {};', 'Object o = new () -> {};', 'Object o = () -> null;', 'Object o = lambda () -> {};'], 'Object nie jest interfejsem funkcyjnym. Rzutowanie mówi, o jaki interfejs chodzi.'),
    25: Q('D', 'new Thread(save()).start(), a save() jest typu void. Co się stanie?', ['save() wykona się w nowym wątku', 'save() wykona się dwa razy', 'Wątek ruszy bez zadania', 'Kod się nie skompiluje'], 'Nawiasy to wywołanie, a void nie jest zadaniem. Napisz () -> save().'),
    26: Q('C', 'Klasa anonimowa ma być Runnable i Comparable. Co zrobić?', ['new Runnable, Comparable() { }', 'Dodać implements w klamrach', 'Napisać wspólny interfejs albo zwykłą klasę', 'Użyć dwóch lambd w jednej zmiennej'], 'Klasa anonimowa ma jeden interfejs albo jednego rodzica. Rekord zadeklarujesz nawet wewnątrz metody.'),
    27: Q('D', 'Lambda bez klamer: () -> a(); b(); Co jest nie tak?', ['Nic', 'Brakuje return', 'Lambda nie może wywoływać metod', 'b() jest już poza lambdą'], 'Dla kilku instrukcji potrzebne są klamry: () -> { a(); b(); }.'),
    28: Q('C', 'Runnable r = () -> 5; Czemu się nie kompiluje?', ['5 to za mała liczba', 'Brakuje średnika', 'run() jest void, a sama liczba nie jest instrukcją', 'Lambda musi mieć parametr'], '() -> count() już przejdzie, bo wywołanie metody jest instrukcją, a wynik zostanie pominięty.'),
    29: Q('C', 'Lambda jest w metodzie static i używa this. Co się stanie?', ['this to klasa Main', 'this to null', 'Kod się nie skompiluje', 'this to lambda'], 'Metoda static nie ma obiektu, więc lambda też nie ma skąd wziąć this.'),
    30: Q('D', 'Co wypisze:', ['anon', 'sklep anon', 'null', 'sklep'], 'W lambdzie this to obiekt Shop, w którego metodzie powstała.', M('static class Shop {\n    String name = "sklep";\n\n    Runnable task() {\n        String name = "anon";\n        return () -> System.out.println(this.name);\n    }\n}', 'new Shop().task().run();')),
    31: Q('D', 'Lokalna zmienna x istnieje w metodzie. W lambdzie piszesz int x = 2. Co się stanie?', ['Powstanie nowa zmienna x', 'Zmieni się stara', 'Poleci wyjątek', 'Kod się nie skompiluje'], 'Lambda dzieli nazwy z metodą. W klasie anonimowej można by tak napisać, bo ma ona własny zakres.'),
    32: Q('B', 'Ile interfejsów może naraz implementować klasa anonimowa?', ['Dowolnie wiele', 'Jeden', 'Dwa', 'Żadnego'], 'Zapis new Interfejs() { } nie ma miejsca na drugi. Interfejs może jednak sam rozszerzać kilka innych.'),
    33: Q('A', 'Klasa anonimowa od klasy Thread: new Thread() { public void run() {...} }. Czym jest?', ['Podklasą Thread bez nazwy', 'Lambdą typu Runnable', 'Interfejsem', 'Kopią klasy Thread'], 'Klasa anonimowa może rozszerzać klasę, a lambda nie. Zwykle wystarczy jednak new Thread(lambda).'),
    34: Q('A', 'Trzy zadania działają naraz i robią count[0]++ na tablicy int[1]. Co może się stać?', ['Część zmian przepadnie', 'Kod się nie skompiluje', 'Tablica się powiększy', 'Wynik będzie zawsze poprawny'], 'Tablica omija tylko zakaz kompilatora. Do liczenia użyj AtomicInteger.'),
    35: Q('A', 'Lambda zmienia pole obiektu: () -> this.total++. Czy to się skompiluje?', ['Tak, zakaz dotyczy zmiennych lokalnych', 'Nie, lambda niczego nie może zmieniać', 'Tak, ale zmieni się tylko kopia pola', 'Nie, w lambdzie nie wolno użyć this'], 'Pole jest wspólne dla wątków, więc przy pracy naraz trzeba je chronić.'),
    36: Q('B', 'W śladzie błędu widzisz lambda$main$0. Co to znaczy?', ['Błąd w bibliotece', 'Błąd w pierwszej lambdzie z metody main', 'Lambda ma nazwę main', 'Brakuje metody main'], 'Numer mówi niewiele, dlatego dłuższy kod lepiej trzymać w metodzie z nazwą.'),
    37: Q('A', 'Która klasa powstaje w pliku Main$1.class?', ['Pierwsza klasa anonimowa w Main', 'Pierwsza lambda w Main', 'Pierwszy wątek programu', 'Kopia zapasowa Main'], 'Lambda nie tworzy osobnego pliku .class. Java przygotowuje jej klasę podczas działania.'),
    38: Q('B', 'Runnable task = () -> task.run(); w metodzie. Czemu to się nie kompiluje?', ['run() jest prywatna', 'Zmienna task nie ma jeszcze wartości', 'Lambda nie może nic wywołać', 'Brakuje klamer'], 'Do powtarzania użyj zwykłej metody, która wywołuje samą siebie, albo this w klasie anonimowej.'),
    39: Q('A', 'pool.submit(() -> { Thread.sleep(10); return 5; }). Czemu tu nie trzeba try-catch?', ['Lambda zwraca wynik, więc to Callable', 'sleep(10) jest za krótkie na wyjątek', 'submit() wyłącza wyjątki', 'Pula nie używa wątków'], 'call() ma throws Exception. Po usunięciu return lambda stanie się Runnable i kod się nie skompiluje.'),
    40: Q('C', 'W kodzie sprzed lat jest klasa anonimowa Runnable z samym run() i jedną linią. Co zaproponujesz?', ['Zostawić, lambda jest wolniejsza', 'Dodać jej nazwę', 'Zamienić na lambdę', 'Zamienić na extends Thread'], 'IDE zrobi to automatycznie. Sprawdź tylko, czy klasa nie używa this.'),
    41: Q('A', 'Kiedy zamiana klasy anonimowej na lambdę zmieni działanie?', ['Gdy w środku używano this', 'Gdy klasa ma metodę run()', 'Gdy działa w nowym wątku', 'Gdy używa zmiennej z otoczenia'], 'this zacznie oznaczać obiekt na zewnątrz. Przy własnych polach zamiana w ogóle się nie uda.'),
    42: Q('B', 'Co wypisze:', ['3 3 3', '0 1 2', '0 0 0', 'błąd'], 'Każda lambda zapamiętała własną zmienną index.', M('', 'List<Runnable> tasks = new ArrayList<>();\nfor (int i = 0; i < 3; i++) {\n    int index = i;\n    tasks.add(() -> System.out.print(index + " "));\n}\nfor (Runnable task : tasks) task.run();')),
    43: Q('A', 'for (String name : names) i lambda używa name. Czy potrzebna jest kopia?', ['Nie, w każdym obrocie to nowa zmienna', 'Tak, tak samo jak dla i', 'Nie, bo to String', 'Tak, bo lista się zmienia'], 'W pętli for-each nikt nie zmienia name. Licznik i++ zmienia ciągle tę samą zmienną.'),
    44: Q('A', 'Lambda używa zmiennej conn z połączeniem do bazy, a metoda zamyka je zaraz po start(). Co może się stać?', ['Zadanie trafi na zamknięte połączenie', 'Lambda dostanie własne połączenie', 'Połączenie zamknie się dopiero po zadaniu', 'Kod się nie skompiluje'], 'Lambda zna tylko odnośnik do tego samego obiektu. Otwórz połączenie w zadaniu albo poczekaj przez join().'),
    45: Q('A', 'Czy lambda uruchomiona w wątku działa szybciej niż klasa anonimowa?', ['Nie, wybieraj według czytelności', 'Tak, zawsze dwa razy', 'Tak, bo nie potrzebuje wątku', 'Nie, jest dziesięć razy wolniejsza'], 'Różnica dotyczy tworzenia obiektu i jest znikoma wobec kosztu wątku.'),
    46: Q('B', 'Dwie lambdy bez zmiennych z tego samego miejsca w kodzie porównano przez ==. Czego się spodziewać?', ['Zawsze true', 'Zwykle true, ale Java tego nie obiecuje', 'Zawsze false', 'Błędu kompilacji'], 'Nie opieraj na tym programu. Gdy potrzebujesz rozróżnić zadania, daj im nazwy.'),
    47: Q('B', 'Zadanie przechowuje się na liście, by je potem usunąć. Czemu list.remove(() -> save()) nie zadziała?', ['Lista nie przyjmuje lambd', 'To nowa lambda, inna niż ta na liście', 'remove() działa tylko na liczbach', 'Lambda się uruchomi'], 'Zapamiętaj zadanie w zmiennej i podaj tę samą zmienną do add() i remove().'),
    48: Q('C', 'Co wypisze:', ['A1 A1 A1', 'A1 B2 A3', 'A1 B1 A2', 'A1 B1 A1'], 'Każde wywołanie counter() tworzy osobny licznik, a lambda pamięta swój.', M('static Runnable counter(String name) {\n    int[] count = {0};\n    return () -> System.out.print(name + ++count[0] + " ");\n}', 'Runnable a = counter("A");\nRunnable b = counter("B");\na.run();\nb.run();\na.run();')),
    49: Q('B', 'Metoda zwraca lambdę. Kiedy wykona się jej treść?', ['Przy return', 'Gdy ktoś wywoła run()', 'Przy kompilacji', 'Zaraz po zakończeniu metody'], 'Możesz ją zapisać, przekazać dalej i uruchomić dużo później, nawet wiele razy.'),
    50: Q('D', 'Runnable log = () -> print(LocalTime.now()); Uruchamiasz je rano i wieczorem. Co wypisze?', ['Dwa razy czas utworzenia lambdy', 'Dwa razy rano', 'Czas kompilacji', 'Za każdym razem aktualny czas'], 'Treść wykonuje się od nowa. Żeby zapamiętać czas utworzenia, zapisz go w zmiennej przed lambdą.'),
    51: Q('C', 'LocalTime now = LocalTime.now(); Runnable log = () -> print(now); Co wypisze po godzinie?', ['Aktualny czas', 'null', 'Czas sprzed godziny', 'Kod się nie skompiluje'], 'Lambda zapamiętała gotową wartość, a nie sposób jej liczenia.'),
    52: Q('B', 'String s = null; Runnable r = s::length; Co się stanie?', ['Wyjątek dopiero przy run()', 'NullPointerException od razu w tej linii', 'Nic, wynik to 0', 'Kod się nie skompiluje'], 'Odwołanie sprawdza obiekt przy tworzeniu. () -> s.length() rzuciłoby wyjątek dopiero przy uruchomieniu.'),
    53: Q('B', 'Metoda ma wersje process(Runnable) i process(Callable). Co wybierze process(() -> 5)?', ['Runnable', 'Callable, bo lambda daje wartość', 'Obie po kolei', 'Żadną'], 'Sama liczba nie może być treścią run(), a dla call() pasuje.'),
    54: Q('B', 'Wątek ma dostać nazwę i lambdę. Który zapis jest dobry?', ['new Thread("import", () -> load())', 'new Thread(() -> load(), "import")', 'new Thread(() -> load("import"))', 'new Thread("import") -> load()'], 'Najpierw zadanie, potem nazwa. Przy lambdach nazwa wątku jest szczególnie przydatna w dzienniku.'),
    55: Q('B', 'button.addActionListener(e -> save()). Co oznacza e?', ['Wyjątek', 'Parametr metody interfejsu', 'Wynik save()', 'Nazwę przycisku'], 'Ten interfejs ma metodę z jednym parametrem. Runnable nie ma żadnego, więc piszesz ().'),
    56: Q('C', 'Zadanie co minutę wypisuje raport, a dane do niego są w zmiennej lokalnej typu int. Czemu raport się nie zmienia?', ['Wątek jest za wolny', 'Minuta to za mało', 'Lambda ma kopię z chwili utworzenia', 'println() zapamiętuje tekst'], 'Czytaj świeże dane w środku zadania, np. przez wywołanie metody.'),
    57: Q('A', 'Lambda używa pola this.data z obiektu ekranu. Ekran zamknięto, a lambda czeka w kolejce. Co z pamięcią?', ['Ekran nadal zajmuje pamięć', 'Ekran zniknie od razu', 'Lambda zniknie z ekranem', 'Zostanie samo pole data'], 'Lambda trzyma this, czyli cały obiekt. Skopiuj potrzebną wartość do zmiennej lokalnej.'),
    58: Q('A', 'Klasa anonimowa w zwykłej metodzie nie używa niczego z obiektu na zewnątrz. Lambda też nie. Co jest pewne?', ['Lambda nie trzyma obiektu na zewnątrz', 'Obie zawsze trzymają obiekt na zewnątrz', 'Lambda kopiuje cały obiekt na zewnątrz', 'Żadna z nich nie może działać w wątku'], 'Lambda pamięta tylko to, czego używa. To kolejny drobny powód, by ją wybrać.'),
    59: Q('B', 'Co wypisze:', ['main', 'robot', 'lambda', 'nic'], 'currentThread() to wątek, który wykonuje treść lambdy, a nie ten, który ją utworzył.', M('', 'Runnable task = () -> System.out.println(Thread.currentThread().getName());\nThread thread = new Thread(task, "robot");\nthread.start();\nthread.join();')),
    60: Q('C', 'Czego brakuje na końcu: Runnable r = new Runnable() { public void run() { } }', ['Nawiasu', 'Słowa end', 'Średnika', 'Wywołania start()'], 'To zwykłe przypisanie do zmiennej, więc kończy się średnikiem.'),
    61: Q('C', 'Dodajesz do własnego interfejsu funkcyjnego drugą metodę bez treści. Co się stanie z lambdami?', ['Nic się nie zmieni', 'Wykonają obie metody', 'Przestaną się kompilować', 'Wybiorą krótszą metodę'], 'Dodaj ją jako default, wtedy stary kod nadal działa. @FunctionalInterface ostrzeże cię wcześniej.'),
    62: Q('C', 'Czym różni się Supplier od Runnable?', ['Supplier przyjmuje parametr', 'Niczym', 'Supplier zwraca wartość', 'Supplier tworzy wątek'], 'Supplier ma get(), Consumer przyjmuje wartość, a Runnable nie robi ani jednego, ani drugiego.'),
    63: Q('B', 'Metoda measure(Runnable task) mierzy czas. Jak przekazać jej sortowanie listy?', ['measure(list.sort(null))', 'measure(() -> list.sort(null))', 'measure(list::sort(null))', 'measure(new list.sort())'], 'W pierwszym zapisie sortowanie wykonałoby się przed pomiarem, a void nie jest argumentem.'),
    64: Q('D', 'W lambdzie jest pusty catch (InterruptedException e) {}. Co jest nie tak?', ['Kod się nie skompiluje', 'Lambda ruszy dwa razy', 'Wątek zmieni nazwę', 'Zginie prośba o zakończenie wątku'], 'Zakończ zadanie albo wywołaj Thread.currentThread().interrupt().'),
    65: Q('D', 'Lambda rzuca IllegalStateException bez try-catch. Skompiluje się?', ['Nie, każdy wyjątek trzeba obsłużyć', 'Nie, lambda nie może rzucać', 'Tak, ale wyjątek zniknie', 'Tak, kompilator nie pilnuje tego rodzaju'], 'Dotyczy to wyjątków dziedziczących po RuntimeException. W wątku trafi on do handlera.'),
    66: Q('B', 'Lambda w wątku rzuciła wyjątek, a start() był w bloku try. Kto go złapie?', ['Ten blok try', 'Handler wątku', 'Kompilator', 'Metoda join()'], 'Blok try dotyczy wątku main, a wyjątek powstał w innym.'),
    67: Q('C', 'Dwie klasy mają tę samą lambdę 10 linii. Co zrobić?', ['Zostawić, lambdy się nie liczą', 'Skopiować do trzeciej', 'Zrobić z niej jedną metodę lub klasę', 'Zamienić obie na klasy anonimowe'], 'Poprawkę zrobisz wtedy w jednym miejscu.'),
    68: Q('B', 'Czy lambda może wywołać prywatną metodę klasy, w której jest napisana?', ['Nie, to osobna klasa', 'Tak, jak każdy kod tej klasy', 'Tak, ale tylko metodę static', 'Nie, w wątku nie wolno'], 'Zapis new Thread(() -> save()).start() z prywatną save() jest zupełnie zwykły.'),
    69: Q('C', 'Co jest potrzebne, by przetestować kod z lambdy?', ['Nazwa lambdy', 'Drugi komputer', 'Przeniesienie go do metody, którą test wywoła', 'Wyłączenie wątków w systemie'], 'Lambdy ukrytej w środku metody test nie może wywołać osobno.'),
    70: Q('D', 'Lambda z bloku if zmienia boolean done = false na true. Co na to kompilator?', ['Zgadza się, bo to boolean', 'Zgadza się, jeśli jest final', 'Ostrzega, ale działa', 'Zgłasza błąd'], 'Do takiego znacznika służy AtomicBoolean albo pole volatile.'),
    71: Q('D', 'Która para jest dobrana dobrze?', ['Lambda: własne pola', 'Klasa anonimowa: wiele interfejsów', 'Klasa z nazwą: jedno użycie', 'Odwołanie ::  : gotowa metoda'], 'Lambda nie ma pól, klasa anonimowa ma jeden interfejs, a klasa z nazwą opłaca się przy wielu użyciach.'),
    72: Q('C', 'Co wypisze:', ['BA', 'A', 'AB', 'B'], 'Zewnętrzna lambda wypisuje A, a potem uruchamia wewnętrzną.', M('', 'Runnable inner = () -> System.out.print("B");\nRunnable outer = () -> {\n    System.out.print("A");\n    inner.run();\n};\nouter.run();')),
    73: Q('A', 'Lambda uruchamia w środku new Thread(() -> ...).start() i się kończy. Co z wewnętrznym wątkiem?', ['Działa dalej samodzielnie', 'Kończy się razem z zewnętrznym', 'Nie ruszy, bo jest zagnieżdżony', 'Przejmuje nazwę zewnętrznego'], 'Wątki nie mają nad sobą rodzica, który by na nie czekał. Do tego służy join().'),
    74: Q('A', 'Map.of("zapisz", () -> save()) jako Map<String, Runnable>. Jak uruchomić zadanie?', ['map.get("zapisz").run()', 'map.run("zapisz")', 'map.get("zapisz")', 'map.start("zapisz")'], 'Samo get() zwróci zadanie i nic nie wykona. Dla nieznanej nazwy get() da null.'),
    75: Q('D', 'Zmienna używana w lambdzie: int size; if (big) size = 10; else size = 5; Czy zadziała?', ['Nie, są dwa przypisania', 'Nie, brakuje final', 'Tak, ale size będzie równe 0', 'Tak, bo wartość nadano tylko raz'], 'Każda droga przypisuje raz i potem nic się nie zmienia. To wystarczy.'),
    76: Q('C', 'int size = 5; if (big) size = 10; i lambda używa size. Czy zadziała?', ['Tak, zawsze', 'Tak, gdy big to false', 'Nie, zmienna jest zmieniana', 'Nie, bo to int'], 'Wartość zmienia się po pierwszym przypisaniu. Popraw: int size = big ? 10 : 5.'),
    77: Q('D', 'Parametr metody: void send(String text). Czy lambda w tej metodzie może go użyć?', ['Nie, tylko zmiennych lokalnych', 'Nie, trzeba go skopiować', 'Tak, i może go zmieniać', 'Tak, jeśli metoda go nie zmienia'], 'Parametr podlega tej samej zasadzie co zmienna lokalna. text = text.trim() już przeszkodzi.'),
    78: Q('C', 'List<String> list = new ArrayList<>(); a w lambdzie list = new ArrayList<>(); Co się stanie?', ['Lista zostanie podmieniona', 'Lista się wyczyści', 'Kod się nie skompiluje', 'Nic'], 'Zmiana zmiennej jest zabroniona. list.clear() zmienia zawartość i się skompiluje.'),
    79: Q('C', 'Dwie lambdy w dwóch wątkach dodają naraz do zwykłej ArrayList. Kompilator milczy. Czy jest dobrze?', ['Tak, inaczej byłby błąd', 'Tak, bo lista nie jest zmieniana', 'Nie, lista może zgubić elementy', 'Nie, lambdy nie mogą używać list'], 'Kompilator pilnuje zmiennych, a nie bezpieczeństwa wątków. Użyj np. ConcurrentLinkedQueue.'),
    80: Q('A', 'Jak zapisać lambdę, która nic nie robi?', ['() -> {}', '() -> null', '() -> ;', '() -> void'], 'Przydaje się jako zadanie domyślne zamiast null, np. w getOrDefault().'),
    81: Q('A', 'W lambdzie piszesz return; w środku if. Co to zrobi?', ['Zakończy tylko tę lambdę', 'Zakończy metodę, w której jest lambda', 'Zakończy program', 'Nie skompiluje się'], 'Lambda ma własny return. Dla Runnable jest on bez wartości.'),
    82: Q('D', 'W pętli forEach(x -> { if (x == 0) break; ... }) użyto break. Co się stanie?', ['Pętla się zakończy', 'Pominie element', 'Zakończy lambdę', 'Kod się nie skompiluje'], 'Lambda to nie wnętrze pętli. return pominie element, a do przerwania użyj zwykłej pętli for.'),
    83: Q('C', 'threads.forEach(t -> t.join()). Czemu się nie kompiluje?', ['forEach nie działa na wątkach', 'join() zwraca wartość', 'join() rzuca wyjątek, na który lambda nie pozwala', 'Lista wątków jest final'], 'Prościej użyć zwykłej pętli for. threads.forEach(Thread::start) działa bez kłopotu.'),
    84: Q('B', 'Co wypisze:', ['wewnątrz', 'zewnątrz', 'null', 'błąd'], 'Outer.this wskazuje obiekt, w którego metodzie powstała klasa anonimowa.', M('static class Outer {\n    String name = "zewnątrz";\n\n    void go() {\n        new Runnable() {\n            String name = "wewnątrz";\n\n            @Override\n            public void run() {\n                System.out.println(Outer.this.name);\n            }\n        }.run();\n    }\n}', 'new Outer().go();')),
    85: Q('D', 'Runnable r = task ma pole count, ale r.count się nie kompiluje. Czemu?', ['Pole jest za długie', 'count jest zastrzeżone', 'Brakuje run()', 'Typ zmiennej to Runnable, który nie ma count'], 'Dla klasy anonimowej pomoże var. W większym kodzie lepiej napisać klasę z nazwą.'),
    86: Q('A', 'Która wersja jest najczytelniejsza do uruchomienia metody load() w wątku?', ['new Thread(this::load).start();', 'new Thread(new Runnable() { public void run() { load(); } }).start();', 'new Thread(() -> { this.load(); return; }).start();', 'new Thread() { public void run() { load(); } }.start();'], 'Wszystkie działają tak samo. Wygrywa ta, w której widać tylko to, co ważne.'),
    87: Q('C', 'Zadanie w wątku ma wynik typu int. Jak go odebrać z lambdy najprościej?', ['int x = new Thread(() -> 5).start()', 'return 5 w Runnable', 'Callable i Future z puli', 'Zmienna lokalna int zmieniana w lambdzie'], 'Bez puli można zapisać wynik do pola lub tablicy i odczytać po join().'),
    88: Q('A', 'Adnotacja @Override nad run() w klasie anonimowej. Po co, skoro działa bez niej?', ['Wykryje literówkę w nazwie metody', 'Uruchomi metodę w nowym wątku', 'Pozwoli rzucać zwykłe wyjątki', 'Zamieni klasę na lambdę'], 'W klasie anonimowej od Runnable brak run() i tak zauważy kompilator. Przy new Thread() { } już nie.'),
    89: Q('A', 'Dwie metody mają lokalną zmienną id. Każda tworzy lambdę, która jej używa. Czy lambdy sobie przeszkodzą?', ['Nie, każda pamięta własną wartość', 'Tak, nazwy są takie same', 'Nie, ale tylko gdy id jest równe', 'Tak, druga nadpisze pierwszą'], 'Kopia wartości należy do konkretnego obiektu lambdy.'),
    90: Q('A', 'Zadanie: „po 5 sekundach pokaż komunikat”. Użytkownik w tym czasie zmienił język. Co pokaże lambda z String text = t("hello") przed nią?', ['Tekst w starym języku', 'Tekst w nowym języku', 'Pusty tekst', 'Oba teksty'], 'Wartość ustalono przed lambdą. Przenieś t("hello") do środka, a tekst powstanie przy uruchomieniu.'),
    91: Q('C', 'Czemu Runnable w lambdzie nie ma w kodzie słowa run?', ['Lambda używa start()', 'Metoda nazywa się wtedy lambda', 'Kompilator sam wie, że chodzi o jedyną metodę', 'run() nie istnieje w lambdach'], 'Wywołujesz ją nadal przez task.run().'),
    92: Q('B', 'Ile obiektów Runnable powstanie: for (int i = 0; i < 3; i++) { int n = i; list.add(() -> print(n)); }', ['Jeden', 'Trzy, każdy z inną liczbą', 'Zero, lambdy to nie obiekty', 'Sześć'], 'Lambda ze zmienną z otoczenia musi gdzieś trzymać jej wartość, więc każda jest osobnym obiektem.'),
    93: Q('D', 'Zadanie ma ustawić napis w oknie Swing. Lambda działa w zwykłym wątku. Co zrobić?', ['Ustawić napis wprost', 'Użyć klasy anonimowej', 'Dodać sleep()', 'Przekazać zmianę: SwingUtilities.invokeLater(() -> ...)'], 'Okna można zmieniać tylko z ich własnego wątku. invokeLater() przyjmuje zwykły Runnable.'),
    94: Q('D', 'Co jest prawdą o klasie anonimowej w wątku?', ['Działa tylko w main', 'Nie widzi zmiennych z otoczenia', 'Można utworzyć drugi jej obiekt przez new i nazwę', 'Podlega tej samej zasadzie niezmienianych zmiennych'], 'Zmienna lokalna z otoczenia nie może się zmieniać ani dla lambdy, ani dla klasy anonimowej.'),
    95: Q('D', 'Runnable first = () -> a(); Runnable second = first; second.run(); Co się wykona?', ['Nic', 'Kopia zadania', 'a() dwa razy', 'a() jeden raz'], 'Obie zmienne wskazują to samo zadanie. Uruchomiono je raz.'),
    96: Q('C', 'Metoda run(Runnable... tasks). Który zapis przekaże dwa zadania?', ['run(() -> a(); () -> b())', 'run(() -> a() + b())', 'run(() -> a(), () -> b())', 'run(a(), b())'], 'Zadania oddziela przecinek. Ostatni zapis wywołałby metody od razu.'),
    97: Q('C', 'Zmienna w lambdzie nazywa się tak samo jak pole klasy: String name lokalna i this.name. Co wypisze print(name)?', ['Pole', 'Obie wartości', 'Zmienną lokalną', 'Nic, błąd'], 'Bliższa nazwa wygrywa, tak jak poza lambdą. Do pola dostaniesz się przez this.name.'),
    98: Q('D', 'Co wypisze:', ['1', '3', '0', '2'], 'AtomicInteger jest jeden, a oba wątki go zwiększyły.', M('', 'var count = new java.util.concurrent.atomic.AtomicInteger();\nRunnable task = () -> count.incrementAndGet();\nThread first = new Thread(task);\nThread second = new Thread(task);\nfirst.start();\nsecond.start();\nfirst.join();\nsecond.join();\nSystem.out.println(count.get());')),
    99: Q('D', 'Recenzent pisze: „ta lambda robi za dużo”. O co chodzi?', ['Zużywa za dużo pamięci', 'Ma za dużo nawiasów', 'Działa w za wielu wątkach', 'Łączy kilka kroków, które warto nazwać'], 'Podziel ją na metody. Zamiast czytać kod, czytasz wtedy nazwy kroków.'),
    100: Q('B', 'Które zdanie jest prawdziwe?', ['Lambda uruchamia nowy wątek', 'Lambda to krótki zapis obiektu typu Runnable', 'Lambda ma własne this', 'Lambda może zmieniać zmienne lokalne'], 'O wątku decydujesz osobno, przez Thread albo pulę.'),
  },
  grafiki: [
    { plik: 'q-this', pytania: [8, 9, 30, 41, 84], svg: ['warstwy', { title: 'Co oznacza this w metodzie klasy Shop?',
      alt: 'W lambdzie this to Shop, w klasie anonimowej ona sama, Shop.this to sklep, w static brak.',
      rows: [{ name: 'lambda: this', desc: 'to samo co poza lambdą', tag: 'obiekt Shop', tone: 'ok' }, { name: 'anonimowa: this', desc: 'jej własne pola i metody', tag: 'ona sama', tone: 'host' }, { name: 'Shop.this', desc: 'z klasy anonimowej na zewnątrz', tag: 'obiekt Shop', tone: 'net' }, { name: 'metoda static', desc: 'nie ma obiektu', tag: 'błąd', tone: 'no' }], note: 'Dlatego zamiana klasy na lambdę może zmienić działanie kodu.' }] },
    { plik: 'q-petla', pytania: [10, 42, 43, 92], svg: ['warstwy', { title: 'Zmienna z pętli w lambdzie',
      alt: 'Licznik i nie działa, kopia index działa, zmienna for-each działa, parametr IntStream działa.',
      rows: [{ name: 'for: i', desc: 'jedna zmienna, ciągle zwiększana', tag: 'błąd', tone: 'no' }, { name: 'int index = i', desc: 'nowa zmienna w każdym obrocie', tag: 'działa', tone: 'ok' }, { name: 'for-each: name', desc: 'nowa zmienna w każdym obrocie', tag: 'działa', tone: 'ok' }, { name: 'IntStream: i ->', desc: 'parametr, nowy przy każdym wywołaniu', tag: 'działa', tone: 'ok' }], note: 'Każda lambda zapamięta wtedy swoją wartość.' }] },
    { plik: 'q-kiedy', pytania: [19, 49, 50, 51, 56, 90], svg: ['przeplyw', { title: 'Kiedy powstaje wartość?',
      alt: 'Zmienna przed lambdą liczona raz, lambda ją kopiuje, metoda się kończy, run wykonuje treść i liczy od nowa tylko to, co w środku.',
      steps: [{ code: 'x = now()', lines: ['liczone raz,', 'przed lambdą'], tone: 'host' }, { code: '() -> ...', lines: ['kopia x,', 'nic nie działa'], tone: 'net' }, { code: 'koniec metody', lines: ['x znika,', 'kopia zostaje'], tone: 'brak' }, { code: 'run()', lines: ['stare x,', 'świeża treść'], tone: 'ok' }],
      note: 'Chcesz świeżej wartości? Licz ją w środku lambdy.' }] },
    { plik: 'q-licznik', pytania: [5, 11, 34, 70, 98], svg: ['warstwy', { title: 'Licznik zmieniany z lambdy',
      alt: 'int nie kompiluje się, int[] gubi zmiany, pole obiektu gubi zmiany, AtomicInteger działa.',
      rows: [{ name: 'int count', desc: 'zmienna lokalna', tag: 'błąd', tone: 'no' }, { name: 'int[] count = {0}', desc: 'kompiluje się, gubi zmiany', tag: 'po kolei', tone: 'host' }, { name: 'pole obiektu', desc: 'kompiluje się, gubi zmiany', tag: 'po kolei', tone: 'host' }, { name: 'AtomicInteger', desc: 'dobry także dla wielu wątków', tag: 'zawsze', tone: 'ok' }], note: '„Po kolei” znaczy: tylko gdy wątki nie działają naraz.' }] },
    { plik: 'q-interfejs', pytania: [3, 4, 17, 26, 32, 61], svg: ['warstwy', { title: 'Czy tu pasuje lambda?',
      alt: 'Jedna metoda tak, jedna i default tak, dwie metody nie, klasa nie, Object nie.',
      rows: [{ name: 'jedna metoda', desc: 'Runnable, Callable, Supplier', tag: 'tak', tone: 'ok' }, { name: 'jedna i default', desc: 'np. Comparator', tag: 'tak', tone: 'ok' }, { name: 'dwie metody', desc: 'użyj klasy', tag: 'nie', tone: 'no' }, { name: 'klasa, np. Thread', desc: 'new Thread(() -> ...)', tag: 'nie', tone: 'no' }, { name: 'dwa interfejsy', desc: 'wspólny interfejs albo rekord', tag: 'nie', tone: 'no' }], note: 'Klasa anonimowa też przyjmie tylko jeden interfejs.' }] },
  ],
};
