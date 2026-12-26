// 05/10 Bezpieczeństwo wątkowe
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const RUN = `static void runInThreads(int count, Runnable task) throws InterruptedException {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        threads[i] = new Thread(task);
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
const REP = `static void repeat(int times, Runnable task) {
    for (int i = 0; i < times; i++) task.run();
}

`;
const COUNTER = `static class Counter {
    private volatile int value; // volatile nie usuwa wyścigu przy ++

    void increment() {
        value++;
    }

    int value() {
        return value;
    }
}

`;
const POINT = `record Point(int x, int y) {
    Point move(int dx, int dy) {
        return new Point(x + dx, y + dy);
    }
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Znasz już wyścig, niewidoczne zmiany i operacje przecięte w połowie. Teraz nauczysz się oceniać, czy dana klasa może być używana przez wiele wątków, i pisać kod, który w ogóle nie potrzebuje blokad.' },
    { naglowek: 'Czym jest thread-safety', nowyNaglowek: 'Klasa bezpieczna wątkowo', tekst: 'Klasa jest bezpieczna wątkowo (thread-safe), gdy działa poprawnie bez względu na to, ile wątków jej używa i w jakiej kolejności.\n\nTen, kto jej używa, nie musi dodawać własnych blokad do pojedynczych wywołań.' },
    { naglowek: 'Thread-safety jak przepis kuchenny odporny na wielu kucharzy', nowyNaglowek: 'Tablica i kartka', tekst: 'Wspólna tablica, po której każdy pisze i ściera, szybko robi się nieczytelna. Wydrukowaną kartkę może czytać sto osób naraz. A jeśli każdy ma własny notes, nikt nikomu nie przeszkadza.' },
    { naglowek: 'Trzy warunki, które razem tworzą problem', nowyNaglowek: 'Trzy warunki problemu', tekst: 'Kłopot powstaje dopiero, gdy dane są jednocześnie wspólne i zmienne, a dostęp do nich nie jest chroniony. Usuń jeden warunek i problem znika:', kod: `wspólne?  zmienne?  chronione?  wynik
nie       tak       nie         bezpieczne (własne dane wątku)
tak       nie       nie         bezpieczne (nikt nie zmienia)
tak       tak       tak         bezpieczne (blokada, Atomic)
tak       tak       nie         BŁĄD`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Trzy sposoby na bezpieczną klasę',
      alt: 'Nie dziel danych, nie zmieniaj danych albo chroń dostęp. Wspólne zmienne bez ochrony to błąd.',
      rows: [{ name: 'nie dziel', desc: 'zmienne lokalne, obiekt dla każdego wątku', tag: 'bez blokad', tone: 'ok' }, { name: 'nie zmieniaj', desc: 'record, List.copyOf(), String', tag: 'bez blokad', tone: 'ok' }, { name: 'chroń', desc: 'synchronized, Atomic, ConcurrentHashMap', tag: 'z ochroną', tone: 'net' }, { name: 'nic z tego', desc: 'wspólne, zmienne i bez ochrony', tag: 'błąd', tone: 'no' }], note: 'Próbuj w tej kolejności: od góry do dołu.' }] } },
    { naglowek: 'Mutowalny stan współdzielony — ryzykowne', nowyNaglowek: 'Błąd: pole w obsłudze żądania', tekst: 'Serwer zwykle tworzy jeden obiekt takiej klasy i wywołuje go z wielu wątków. Pole jest więc wspólne dla wszystkich klientów:', kod: `class OrderController {
    private String user; // jedno pole dla wszystkich żądań!

    String handle(String name) {
        user = name;           // Ola
        // tu inny wątek wpisuje: Jan
        return "Koszyk: " + user; // Ola widzi koszyk Jana
    }
}` },
    { naglowek: 'Rozwiązanie: niemutowalny rekord', nowyNaglowek: 'Praktyka: obiekt niezmienny', tekst: 'Niezmiennego obiektu nie da się zepsuć, bo po utworzeniu nic się w nim nie zmienia. „Zmiana” tworzy nowy obiekt:', kod: `record Point(int x, int y) {
    Point move(int dx, int dy) {
        return new Point(x + dx, y + dy);
    }
}

Point a = new Point(1, 2);
Point b = a.move(10, 10);
System.out.println(a); // Point[x=1, y=2]
System.out.println(b); // Point[x=11, y=12]` },
    { naglowek: 'Jak ocenić, czy klasa jest thread-safe', nowyNaglowek: 'Jak ocenić klasę?', tekst: '1. Wypisz pola. Nie ma pól? Klasa jest bezpieczna.\n2. Czy obiekt trafia do więcej niż jednego wątku? Jeśli nie, wystarczy.\n3. Czy pola lub to, na co wskazują, mogą się zmienić?\n4. Jeśli tak, sprawdź każdą metodę, także odczyt: czy używa tej samej ochrony?', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Cztery pytania o klasę',
      alt: 'Czy ma pola, czy jest wspólna, czy się zmienia, czy jest chroniona. Pierwsze nie w trzech pierwszych kończy ocenę.',
      steps: [{ code: 'ma pola?', lines: ['nie:', 'bezpieczna'], tone: 'net' }, { code: 'wspólna?', lines: ['nie:', 'bezpieczna'], tone: 'net' }, { code: 'zmienna?', lines: ['nie:', 'bezpieczna'], tone: 'net' }, { code: 'chroniona?', lines: ['nie:', 'błąd'], tone: 'no' }],
      note: 'Odpowiedź „tak” prowadzi do następnego pytania. Ostatnie „tak”: bezpieczna.' }] } },
    { naglowek: 'Niemutowalność to najtańsza forma thread-safety', nowyNaglowek: 'Klasy z JDK', tekst: '- Bezpieczne: `String`, `Integer`, `BigDecimal`, `LocalDate`, `DateTimeFormatter`, `ConcurrentHashMap`, `HttpClient`.\n- Niebezpieczne przy wspólnych zmianach: `ArrayList`, `HashMap`, `StringBuilder`, `SimpleDateFormat`, `Scanner`.\n\nInformację o tym znajdziesz w dokumentacji klasy. Gdy jej nie ma, przyjmij, że klasa nie jest bezpieczna.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Kontrolery i serwisy w Springu: domyślnie jeden obiekt dla wszystkich żądań.\n- Statyczne pola pomocnicze, np. formatowanie dat.\n- Ustawienia aplikacji czytane przez wiele wątków.\n- Zadania w puli wątków, które dopisują do wspólnej listy.' },
    { naglowek: 'Pułapka: pozorna niemutowalność przy mutowalnym polu wewnętrznym', nowyNaglowek: 'Pułapki', tekst: '- `final` pilnuje tylko tego, że pole wskazuje ten sam obiekt. Zawartość listy nadal można zmienić.\n- Rekord z tablicą lub `ArrayList` nie jest w pełni niezmienny.\n- `Collections.unmodifiableList()` to widok: zmiany w oryginale będą w nim widoczne.\n- Obiekt z samych bezpiecznych części nie musi być bezpieczny jako całość.\n- Nie przekazuj `this` innym wątkom z konstruktora, bo obiekt nie jest jeszcze gotowy.' },
    { naglowek: 'Pozorna niemutowalność — wyciek mutowalnej referencji', nowyNaglowek: 'Źle: lista wycieka na zewnątrz', tekst: 'Pole jest `private final`, a i tak każdy może zmienić listę:', kod: `final class Team {
    private final List<String> members;

    Team(List<String> members) {
        this.members = members; // ta sama lista, co u wywołującego
    }

    List<String> members() {
        return members; // oddaje wnętrze obiektu
    }
}

team.members().add("Obcy"); // działa` },
    { naglowek: 'Naprawa: obronna kopia / niemodyfikowalne widoki', nowyNaglowek: 'Dobrze: kopia na wejściu', tekst: '`List.copyOf()` tworzy listę, której nie da się zmienić. Można ją potem bezpiecznie oddawać:', kod: `record Team(List<String> members) {
    Team {
        members = List.copyOf(members);
    }
}

team.members().add("Obcy"); // UnsupportedOperationException` },
    { naglowek: 'Kiedy sięgać po niemutowalność, a kiedy po synchronizację', nowyNaglowek: 'Kiedy jednak chronić?', tekst: 'Gdy stan naprawdę musi być wspólny i się zmieniać: licznik odwiedzin, pamięć podręczna, stan magazynu. Najpierw poszukaj gotowej klasy z `java.util.concurrent`, a dopiero potem pisz własne blokady.' },
    { naglowek: 'Podsumowanie', tekst: 'Problem tworzą dane wspólne, zmienne i niechronione naraz. Najprościej nie dzielić danych albo ich nie zmieniać. `final` nie wystarczy, gdy pole wskazuje zmienną listę lub tablicę: zrób kopię. Gdy nie masz wyboru, chroń każdy zapis i każdy odczyt.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób klasę Counter bez ochrony i zwiększaj ją z 4 wątków po 500 000 razy. Potem napisz SafeCounter z synchronized i porównaj.', hint: 'Chroń obie metody: increment() i value().', solution: RUN + REP + COUNTER + `static class SafeCounter {
    private int value;

    synchronized void increment() {
        value++;
    }

    synchronized int value() {
        return value;
    }
}

` + main(`Counter counter = new Counter();
SafeCounter safe = new SafeCounter();
runInThreads(4, () -> repeat(500_000, () -> {
    counter.increment();
    safe.increment();
}));
System.out.println("bez ochrony: " + counter.value()); // zwykle mniej niż 2000000
System.out.println("z ochroną:   " + safe.value());    // 2000000`) },
    2: { prompt: 'W 4 wątkach policz sumę liczb od 1 do 1000 w zmiennej lokalnej. Zapisz wyniki do tablicy, każdy wątek pod swoim numerem, i pokaż, że są równe.', hint: 'Każdy wątek pisze tylko do swojego elementu, a main czyta po join().', solution: imp('util.Arrays') + `static int sum() {
    int sum = 0; // każde wywołanie ma własną zmienną
    for (int i = 1; i <= 1000; i++) sum += i;
    return sum;
}

` + main(`int[] results = new int[4];
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    int index = i;
    threads[i] = new Thread(() -> results[index] = sum());
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println(Arrays.toString(results)); // [500500, 500500, 500500, 500500]`) },
    3: { prompt: 'Utwórz wspólny rekord Point(1, 2) z metodą move(). Cztery wątki wołają move() i sprawdzają, że oryginał nadal ma sumę 3. Policz błędy.', hint: 'move() zwraca nowy obiekt i nie rusza starego.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + REP + POINT + main(`Point point = new Point(1, 2);
AtomicInteger bad = new AtomicInteger();
runInThreads(4, () -> repeat(10_000, () -> {
    Point moved = point.move(10, 10);
    if (point.x() + point.y() != 3 || moved.x() != 11) bad.incrementAndGet();
}));
System.out.println("błędów: " + bad.get() + ", oryginał " + point); // 0, Point[x=1, y=2]`) },
    4: { prompt: 'Zrób rekord Money(long cents) z metodą add(). Trzy wątki sumują po 1000 kwot 1 zł w zmiennych lokalnych. Na końcu dodaj wyniki w main.', hint: 'total = total.add(...) podmienia tylko zmienną lokalną.', solution: `record Money(long cents) {
    Money add(Money other) {
        return new Money(cents + other.cents);
    }
}

` + main(`Money[] results = new Money[3];
Thread[] threads = new Thread[3];
for (int i = 0; i < threads.length; i++) {
    int index = i;
    threads[i] = new Thread(() -> {
        Money total = new Money(0);
        for (int j = 0; j < 1000; j++) total = total.add(new Money(100));
        results[index] = total;
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
Money sum = new Money(0);
for (Money result : results) sum = sum.add(result);
System.out.println(results[0] + ", razem " + sum); // Money[cents=100000], razem Money[cents=300000]`) },
    5: { prompt: 'Opisz pięć fragmentów rekordem: nazwa, wspólny, zmienny, chroniony. Metoda ma ocenić każdy i podać powód.', hint: 'Niebezpieczny jest tylko wspólny, zmienny i niechroniony.', solution: `record Code(String name, boolean shared, boolean mutable, boolean guarded) {
    String verdict() {
        if (!shared) return "bezpieczny: używa go jeden wątek";
        if (!mutable) return "bezpieczny: nikt go nie zmienia";
        if (guarded) return "bezpieczny: dostęp jest chroniony";
        return "NIEBEZPIECZNY: wspólny, zmienny, bez ochrony";
    }
}

` + main(`Code[] codes = {
        new Code("zmienna lokalna int", false, true, false),
        new Code("static int z ++", true, true, false),
        new Code("wspólny List.of()", true, false, false),
        new Code("wspólna ArrayList", true, true, false),
        new Code("AtomicInteger", true, true, true)
};
for (Code code : codes) System.out.printf("%-20s %s%n", code.name(), code.verdict());`, '') },
    6: { prompt: 'Cztery wątki dodają po 50 000 liczb do wspólnej ArrayList. Policz wyjątki i brakujące elementy. Napraw to przez Collections.synchronizedList().', hint: 'add() może zgubić element albo rzucić ArrayIndexOutOfBoundsException. Łap wyjątek w zadaniu.', solution: imp('util.ArrayList', 'util.Collections', 'util.List', 'util.concurrent.atomic.AtomicInteger') + RUN + `static void test(String name, List<Integer> list) throws InterruptedException {
    AtomicInteger errors = new AtomicInteger();
    runInThreads(4, () -> {
        for (int i = 0; i < 50_000; i++) {
            try {
                list.add(i);
            } catch (ArrayIndexOutOfBoundsException e) {
                errors.incrementAndGet();
            }
        }
    });
    System.out.println(name + list.size() + " z 200000, wyjątków " + errors.get());
}

` + main(`test("ArrayList:        ", new ArrayList<>()); // zwykle mniej
test("synchronizedList: ", Collections.synchronizedList(new ArrayList<>())); // 200000`) },
    7: { prompt: 'Zrób rekord Config(name, maxRetries), który nie przyjmuje null ani liczby ujemnej, i metodę withName(). Pokaż, że stary obiekt się nie zmienia, a złych danych nie da się utworzyć.', hint: 'Sprawdź dane w konstruktorze kompaktowym. Potem nikt ich już nie zepsuje.', solution: imp('util.Objects') + `record Config(String name, int maxRetries) {
    Config {
        Objects.requireNonNull(name, "name");
        if (maxRetries < 0) throw new IllegalArgumentException("maxRetries: " + maxRetries);
    }

    Config withName(String newName) {
        return new Config(newName, maxRetries);
    }
}

` + main(`Config first = new Config("sklep", 3);
Config second = first.withName("magazyn");
System.out.println(first);  // Config[name=sklep, maxRetries=3]
System.out.println(second); // Config[name=magazyn, maxRetries=3]
try {
    new Config("test", -1);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // maxRetries: -1
}`, '') },
    8: { prompt: 'Zrób „kontroler” z polem user i metodą handle(name), która zapisuje pole, czeka 1 ms i zwraca powitanie. Wywołaj go z 8 wątków i policz pomyłki. Napraw przez zmienną lokalną.', hint: 'Jeden obiekt obsługuje wszystkich, więc pole jest wspólne.', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.function.UnaryOperator') + `static void pause() {
    try {
        Thread.sleep(1); // np. odczyt z bazy
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static class BrokenController {
    private volatile String user;

    String handle(String name) {
        user = name;
        pause();
        return "Witaj, " + user;
    }
}

static class GoodController {
    String handle(String name) {
        String user = name; // własna zmienna każdego żądania
        pause();
        return "Witaj, " + user;
    }
}

static int mistakes(UnaryOperator<String> controller) throws InterruptedException {
    AtomicInteger bad = new AtomicInteger();
    Thread[] threads = new Thread[8];
    for (int i = 0; i < threads.length; i++) {
        String name = "klient" + i;
        threads[i] = new Thread(() -> {
            for (int j = 0; j < 50; j++) {
                if (!controller.apply(name).equals("Witaj, " + name)) bad.incrementAndGet();
            }
        });
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    return bad.get();
}

` + main(`BrokenController broken = new BrokenController();
GoodController good = new GoodController();
System.out.println("pole:            " + mistakes(name -> broken.handle(name)) + " pomyłek z 400"); // zwykle większość
System.out.println("zmienna lokalna: " + mistakes(name -> good.handle(name)) + " pomyłek z 400"); // 0`) },
    9: { prompt: 'Napisz metodę square(int) bez żadnych pól. Cztery wątki liczą kwadraty liczb z różnych zakresów po 1000 i sprawdzają wynik. Czemu nie trzeba blokady?', hint: 'Metoda używa tylko parametru, a każdy wątek ma własny.', solution: imp('util.concurrent.atomic.AtomicInteger') + `static int square(int n) {
    return n * n;
}

` + main(`AtomicInteger correct = new AtomicInteger();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    int from = i * 1000;
    threads[i] = new Thread(() -> {
        for (int n = from; n < from + 1000; n++) {
            if (square(n) == Math.multiplyExact(n, n)) correct.incrementAndGet();
        }
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("dobrych: " + correct.get() + " z 4000"); // 4000
// Nie ma wspólnych danych, więc nie ma czego chronić.`) },
    10: { prompt: 'Policz 4 000 000 zwiększeń na dwa sposoby: wspólny licznik bez ochrony i własny licznik każdego wątku z sumowaniem na końcu. Porównaj wynik i czas.', hint: 'Własny licznik to zmienna lokalna zapisana do tablicy na końcu zadania.', solution: RUN + REP + COUNTER + main(`Counter shared = new Counter();
long start = System.nanoTime();
runInThreads(4, () -> repeat(1_000_000, shared::increment));
System.out.println("wspólny: " + shared.value() + ", ms: " + (System.nanoTime() - start) / 1_000_000);

int[] results = new int[4];
Thread[] threads = new Thread[4];
start = System.nanoTime();
for (int i = 0; i < threads.length; i++) {
    int index = i;
    threads[i] = new Thread(() -> {
        int own = 0;
        for (int j = 0; j < 1_000_000; j++) own++;
        results[index] = own;
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
int total = 0;
for (int result : results) total += result;
System.out.println("własne:  " + total + ", ms: " + (System.nanoTime() - start) / 1_000_000); // 4000000, zwykle szybciej`) },
    11: { prompt: 'Porównaj trzy sposoby zapamiętania listy: to samo odwołanie, Collections.unmodifiableList() i List.copyOf(). Potem dodaj element do oryginału i wypisz wszystkie.', hint: 'Widok pokazuje bieżący stan oryginału, a kopia już nie.', solution: imp('util.ArrayList', 'util.Collections', 'util.List') + main(`List<String> original = new ArrayList<>(List.of("a", "b"));
List<String> same = original;
List<String> view = Collections.unmodifiableList(original);
List<String> copy = List.copyOf(original);
original.add("c");
System.out.println("to samo: " + same); // [a, b, c]
System.out.println("widok:   " + view); // [a, b, c]
System.out.println("kopia:   " + copy); // [a, b]`, '') },
    12: { prompt: 'Zrób niezmienną trasę: rekord Route(List<Point>) z metodą add(Point). Trzy wątki czytają starą trasę, a main tworzy nowe. Pokaż, że czytający widzą zawsze 2 punkty.', hint: 'add() kopiuje listę, dodaje punkt i zwraca nową trasę.', solution: imp('util.ArrayList', 'util.List', 'util.concurrent.atomic.AtomicInteger') + `record Point(int x, int y) { }

record Route(List<Point> points) {
    Route {
        points = List.copyOf(points);
    }

    Route add(Point point) {
        List<Point> changed = new ArrayList<>(points);
        changed.add(point);
        return new Route(changed);
    }
}

` + main(`Route start = new Route(List.of(new Point(0, 0), new Point(1, 1)));
AtomicInteger bad = new AtomicInteger();
Thread[] readers = new Thread[3];
for (int i = 0; i < readers.length; i++) {
    readers[i] = new Thread(() -> {
        for (int j = 0; j < 50_000; j++) {
            int count = 0;
            for (Point point : start.points()) count++;
            if (count != 2) bad.incrementAndGet();
        }
    });
    readers[i].start();
}
Route current = start;
for (int i = 0; i < 1000; i++) current = current.add(new Point(i, i));
for (Thread reader : readers) reader.join();
System.out.println("błędów " + bad.get() + ", nowa trasa ma " + current.points().size()); // 0, 1002`) },
    13: { prompt: 'Cztery wątki czytają datę „2026-12-26” przez jeden wspólny SimpleDateFormat, a potem przez wspólny DateTimeFormatter. Policz złe wyniki i wyjątki.', hint: 'SimpleDateFormat trzyma dane robocze w polach. DateTimeFormatter jest niezmienny.', solution: imp('text.SimpleDateFormat', 'time.LocalDate', 'time.format.DateTimeFormatter', 'util.Date', 'util.concurrent.Callable', 'util.concurrent.atomic.AtomicInteger') + RUN + `static int errors(Callable<Boolean> test) throws InterruptedException {
    AtomicInteger bad = new AtomicInteger();
    runInThreads(4, () -> {
        for (int i = 0; i < 5000; i++) {
            try {
                if (!test.call()) bad.incrementAndGet();
            } catch (Exception e) {
                bad.incrementAndGet(); // np. NumberFormatException
            }
        }
    });
    return bad.get();
}

` + main(`SimpleDateFormat old = new SimpleDateFormat("yyyy-MM-dd");
Date expected = old.parse("2026-12-26");
DateTimeFormatter modern = DateTimeFormatter.ISO_LOCAL_DATE;
System.out.println("SimpleDateFormat:  " + errors(() -> old.parse("2026-12-26").equals(expected)) + " błędów"); // zwykle wiele
System.out.println("DateTimeFormatter: "
        + errors(() -> LocalDate.parse("2026-12-26", modern).equals(LocalDate.of(2026, 12, 26))) + " błędów"); // 0`, 'Exception') },
    14: { prompt: 'Każdy z 4 wątków zbiera 10 000 liczb do własnej listy. Po join() main łączy listy w jedną. Sprawdź rozmiar i to, czy nie ma powtórek.', hint: 'Przygotuj w main listę list, a wątkowi daj tylko jego listę.', solution: imp('util.ArrayList', 'util.HashSet', 'util.List') + main(`List<List<Integer>> parts = new ArrayList<>();
List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 4; i++) {
    int from = i * 10_000;
    List<Integer> own = new ArrayList<>();
    parts.add(own);
    Thread thread = new Thread(() -> {
        for (int n = from; n < from + 10_000; n++) own.add(n);
    });
    threads.add(thread);
    thread.start();
}
for (Thread thread : threads) thread.join();
List<Integer> all = new ArrayList<>();
for (List<Integer> part : parts) all.addAll(part);
System.out.println(all.size() + ", różnych " + new HashSet<>(all).size()); // 40000, różnych 40000`) },
    15: { prompt: 'Zrób rekord ScoreBoard z mapą wyników, której nikt nie zmieni: ani przez oryginał, ani przez scores(). Sprawdź obie drogi.', hint: 'Map.copyOf() w konstruktorze kompaktowym załatwia obie.', solution: imp('util.HashMap', 'util.Map') + `record ScoreBoard(Map<String, Integer> scores) {
    ScoreBoard {
        scores = Map.copyOf(scores);
    }
}

` + main(`Map<String, Integer> source = new HashMap<>(Map.of("Ola", 10));
ScoreBoard board = new ScoreBoard(source);
source.put("Ola", 999);
System.out.println(board.scores()); // {Ola=10}
try {
    board.scores().put("Jan", 5);
} catch (UnsupportedOperationException e) {
    System.out.println("nie da się zmienić");
}`, '') },
    16: { prompt: 'Cztery wątki dopisują po 20 000 znaków: do wspólnego StringBuilder, wspólnego StringBuffer i do własnych StringBuilder łączonych na końcu. Porównaj długości.', hint: 'StringBuffer ma metody synchronized. Wspólny StringBuilder może też rzucić wyjątek.', solution: RUN + main(`StringBuilder shared = new StringBuilder();
StringBuffer buffer = new StringBuffer();
runInThreads(4, () -> {
    for (int i = 0; i < 20_000; i++) {
        try {
            shared.append('x');
        } catch (IndexOutOfBoundsException e) {
            // kolejny skutek braku ochrony
        }
        buffer.append('x');
    }
});
StringBuilder[] own = new StringBuilder[4];
Thread[] threads = new Thread[4];
for (int i = 0; i < 4; i++) {
    StringBuilder mine = own[i] = new StringBuilder();
    threads[i] = new Thread(() -> {
        for (int j = 0; j < 20_000; j++) mine.append('x');
    });
    threads[i].start();
}
StringBuilder joined = new StringBuilder();
for (int i = 0; i < 4; i++) {
    threads[i].join();
    joined.append(own[i]);
}
System.out.println("wspólny StringBuilder: " + shared.length()); // zwykle mniej
System.out.println("wspólny StringBuffer:  " + buffer.length()); // 80000
System.out.println("własne, połączone:     " + joined.length()); // 80000`) },
    17: { prompt: 'Użyj ThreadLocal, żeby każdy wątek miał własny StringBuilder. W puli z jednym wątkiem pokaż, co zostaje po poprzednim zadaniu, gdy brakuje remove().', hint: 'Wątek z puli obsługuje wiele zadań, więc wartość przeżywa zadanie. Sprzątaj w finally.', solution: imp('util.concurrent.ExecutorService', 'util.concurrent.Executors') + `static final ThreadLocal<StringBuilder> TEXT = ThreadLocal.withInitial(StringBuilder::new);

static void broken(String name) {
    System.out.println("bez remove(): " + TEXT.get().append(name));
}

static void good(String name) {
    try {
        System.out.println("z remove():   " + TEXT.get().append(name));
    } finally {
        TEXT.remove();
    }
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    pool.submit(() -> broken("Ola"));
    pool.submit(() -> broken("Jan")); // OlaJan, dane poprzedniego klienta
    pool.submit(() -> TEXT.remove());
    pool.submit(() -> good("Ola"));
    pool.submit(() -> good("Jan")); // Jan
}`, '') },
    18: { prompt: 'Klasa Team ma private final List, ale da się ją zmienić dwiema drogami. Pokaż obie, a potem napraw klasę jedną zmianą.', hint: 'Lista przychodzi z zewnątrz i jest oddawana na zewnątrz.', solution: imp('util.ArrayList', 'util.List') + `static final class LeakyTeam {
    private final List<String> members;

    LeakyTeam(List<String> members) {
        this.members = members;
    }

    List<String> members() {
        return members;
    }
}

record Team(List<String> members) {
    Team {
        members = List.copyOf(members); // jedna zmiana zamyka obie drogi
    }
}

` + main(`List<String> source = new ArrayList<>(List.of("Ola"));
LeakyTeam leaky = new LeakyTeam(source);
Team safe = new Team(source);
source.add("droga 1");
leaky.members().add("droga 2");
System.out.println(leaky.members()); // [Ola, droga 1, droga 2]
System.out.println(safe.members());  // [Ola]
try {
    safe.members().add("droga 2");
} catch (UnsupportedOperationException e) {
    System.out.println("zablokowane");
}`, '') },
    19: { prompt: 'Zrób rekord Data(int[] values) i pokaż, że zawartość można zmienić przez oryginalną tablicę oraz przez values().', hint: 'Rekord przechowuje odnośnik do tablicy, a nie jej kopię.', solution: imp('util.Arrays') + `record Data(int[] values) { }

` + main(`int[] source = {1, 2, 3};
Data data = new Data(source);
source[0] = 999;
System.out.println(Arrays.toString(data.values())); // [999, 2, 3]
data.values()[1] = -1;
System.out.println(Arrays.toString(data.values())); // [999, -1, 3]`, '') },
    20: { prompt: 'Napraw rekord Data(int[] values): kopiuj tablicę na wejściu i na wyjściu. Pokaż też prostszą wersję z List<Integer>.', hint: 'Sama kopia w konstruktorze nie wystarczy, bo values() oddałoby wewnętrzną tablicę.', solution: imp('util.Arrays', 'util.List') + `record Data(int[] values) {
    Data {
        values = values.clone();
    }

    @Override
    public int[] values() {
        return values.clone();
    }
}

record ListData(List<Integer> values) {
    ListData {
        values = List.copyOf(values);
    }
}

` + main(`int[] source = {1, 2, 3};
Data data = new Data(source);
source[0] = 999;
data.values()[1] = -1;
System.out.println(Arrays.toString(data.values())); // [1, 2, 3]
System.out.println(new ListData(List.of(1, 2, 3))); // ListData[values=[1, 2, 3]]`, '') },
    21: { prompt: 'Zrób konto na niezmiennym rekordzie Account(balance) trzymanym w AtomicReference. Cztery wątki wpłacają po 20 000 razy 1 zł. Porównaj z kontem bez ochrony.', hint: 'account.updateAndGet(a -> a.deposit(1)).', solution: imp('util.concurrent.atomic.AtomicReference') + RUN + REP + `static class UnsafeAccount {
    volatile int balance;

    void deposit(int amount) {
        balance += amount;
    }
}

record Account(int balance) {
    Account deposit(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("kwota: " + amount);
        return new Account(balance + amount);
    }
}

` + main(`UnsafeAccount unsafe = new UnsafeAccount();
AtomicReference<Account> account = new AtomicReference<>(new Account(0));
runInThreads(4, () -> repeat(20_000, () -> {
    unsafe.deposit(1);
    account.updateAndGet(current -> current.deposit(1));
}));
System.out.println("bez ochrony: " + unsafe.balance);     // zwykle mniej niż 80000
System.out.println("rekord:      " + account.get().balance()); // 80000`) },
    22: { prompt: 'Napisz withEvent(lista, zdarzenie), które zwraca nową niezmienną listę. Dodaj 5000 zdarzeń i zmierz czas. Porównaj z ArrayList i jedną kopią na końcu.', hint: 'Kopia przy każdym dodaniu jest droga dla dużych list. Buduj lokalnie, zamroź raz.', solution: imp('util.ArrayList', 'util.List') + `static List<String> withEvent(List<String> events, String event) {
    List<String> changed = new ArrayList<>(events);
    changed.add(event);
    return List.copyOf(changed);
}

` + main(`long start = System.nanoTime();
List<String> first = List.of();
for (int i = 0; i < 5000; i++) first = withEvent(first, "e" + i);
System.out.println("kopia za każdym razem: " + (System.nanoTime() - start) / 1_000_000 + " ms");

start = System.nanoTime();
List<String> own = new ArrayList<>(); // zmienna, ale tylko lokalna
for (int i = 0; i < 5000; i++) own.add("e" + i);
List<String> second = List.copyOf(own); // od teraz niezmienna, można oddać innym
System.out.println("jedna kopia:           " + (System.nanoTime() - start) / 1_000_000 + " ms");
System.out.println(first.equals(second)); // true`, '') },
    23: { prompt: 'Jeden wątek 5 razy podmienia rekord Price(kwota, numer), a main czyta go do końca. Zadbaj, żeby czytający widział świeże i pasujące dane.', hint: 'Rekord daje pasujące dane, a volatile przy polu daje świeżość.', solution: imp('math.BigDecimal') + `record Price(BigDecimal value, int number) { }

static volatile Price current = new Price(BigDecimal.ZERO, 0);

` + main(`Thread writer = new Thread(() -> {
    for (int i = 1; i <= 5; i++) {
        current = new Price(BigDecimal.valueOf(i * 10L), i);
        try {
            Thread.sleep(20);
        } catch (InterruptedException e) {
            return;
        }
    }
});
writer.start();
int bad = 0;
while (writer.isAlive()) {
    Price price = current; // jeden odczyt pola
    if (price.value().intValue() != price.number() * 10) bad++;
}
writer.join();
System.out.println("niepasujących: " + bad + ", ostatnia " + current); // 0, Price[value=50, number=5]`) },
    24: { prompt: 'Napisz isSafe(shared, mutable, guarded) i wypisz tabelę dla wszystkich ośmiu przypadków. Ile z nich jest niebezpiecznych?', hint: 'Trzy zagnieżdżone pętle po tablicy {false, true}.', solution: `static boolean isSafe(boolean shared, boolean mutable, boolean guarded) {
    return !shared || !mutable || guarded;
}

` + main(`boolean[] options = {false, true};
int unsafe = 0;
System.out.println("wspólne zmienne chronione wynik");
for (boolean shared : options) {
    for (boolean mutable : options) {
        for (boolean guarded : options) {
            boolean safe = isSafe(shared, mutable, guarded);
            if (!safe) unsafe++;
            System.out.printf("%-7s %-7s %-9s %s%n", shared, mutable, guarded, safe ? "ok" : "BŁĄD");
        }
    }
}
System.out.println("niebezpiecznych: " + unsafe); // 1`, '') },
    25: { prompt: 'Zsumuj liczby od 1 do 1 000 000 strumieniem równoległym na dwa sposoby: źle przez forEach i wspólne pole, dobrze przez sum().', hint: 'Zadania w strumieniu równoległym działają w wielu wątkach. sum() łączy osobne wyniki.', solution: imp('util.stream.LongStream') + `static volatile long shared;

` + main(`LongStream.rangeClosed(1, 1_000_000).parallel().forEach(n -> shared += n);
long good = LongStream.rangeClosed(1, 1_000_000).parallel().sum();
System.out.println("wspólne pole: " + shared); // zwykle mniej
System.out.println("sum():        " + good);   // 500000500000`, '') },
    26: { prompt: 'Policz sumę kwadratów liczb od 0 do 39 999 w 4 wątkach. Każdy zwraca wynik przez Future, a main je dodaje. Porównaj z jednym wątkiem.', hint: 'Callable<Long> zwraca wynik, więc nie potrzeba wspólnych pól.', solution: imp('util.ArrayList', 'util.List', 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.Future') + `static long sumOfSquares(int from, int to) {
    long sum = 0;
    for (long n = from; n < to; n++) sum += n * n;
    return sum;
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    List<Future<Long>> results = new ArrayList<>();
    for (int i = 0; i < 4; i++) {
        int from = i * 10_000;
        results.add(pool.submit(() -> sumOfSquares(from, from + 10_000)));
    }
    long total = 0;
    for (Future<Long> result : results) total += result.get(); // czeka na wynik
    System.out.println(total + " " + (total == sumOfSquares(0, 40_000))); // 21332533340000 true
}`, 'Exception') },
    27: { prompt: 'Pokaż, że static final ArrayList nie jest bezpieczna dla 4 wątków. Zamień ją na kolekcję z java.util.concurrent i sprawdź rozmiar.', hint: 'final blokuje tylko podstawienie innej listy. Do samego dopisywania pasuje ConcurrentLinkedQueue.', solution: imp('util.ArrayList', 'util.Collection', 'util.List', 'util.concurrent.ConcurrentLinkedQueue') + RUN + `static final List<Integer> LIST = new ArrayList<>();
static final ConcurrentLinkedQueue<Integer> QUEUE = new ConcurrentLinkedQueue<>();

static void fill(Collection<Integer> target) throws InterruptedException {
    runInThreads(4, () -> {
        for (int i = 0; i < 50_000; i++) {
            try {
                target.add(i);
            } catch (ArrayIndexOutOfBoundsException e) {
                // zwykła ArrayList może też rzucić wyjątek
            }
        }
    });
}

` + main(`fill(LIST);
fill(QUEUE);
System.out.println("ArrayList: " + LIST.size());              // zwykle mniej niż 200000
System.out.println("ConcurrentLinkedQueue: " + QUEUE.size()); // 200000`) },
    28: { prompt: 'Porównaj trzy liczniki po 2 000 000 zwiększeń: wspólny bez ochrony, własny każdego wątku i jeden piszący wątek. Wypisz tabelę: nazwa, wynik, czy dobry.', hint: 'Przy jednym piszącym i odczycie po join() nic nie ginie.', solution: RUN + REP + COUNTER + `static void print(String name, int result) {
    System.out.printf("%-18s %8d %s%n", name, result, result == 2_000_000 ? "dobry" : "zły");
}

` + main(`Counter shared = new Counter();
runInThreads(4, () -> repeat(500_000, shared::increment));
print("wspólny", shared.value()); // zwykle zły

Counter[] own = new Counter[4];
Thread[] threads = new Thread[4];
for (int i = 0; i < 4; i++) {
    Counter mine = own[i] = new Counter();
    threads[i] = new Thread(() -> repeat(500_000, mine::increment));
    threads[i].start();
}
int total = 0;
for (int i = 0; i < 4; i++) {
    threads[i].join();
    total += own[i].value();
}
print("własne liczniki", total);

Counter single = new Counter();
runInThreads(1, () -> repeat(2_000_000, single::increment));
print("jeden piszący", single.value());`) },
    29: { prompt: 'Zrób niezmienną pamięć Cache(Map) z metodą with(klucz, wartość). Cztery wątki dopisują do wspólnej wersji w AtomicReference. Żaden wpis nie może zginąć, a pierwsza wersja ma zostać pusta.', hint: 'with() kopiuje mapę. Podmieniaj przez updateAndGet().', solution: imp('util.HashMap', 'util.Map', 'util.concurrent.atomic.AtomicReference') + `record Cache(Map<String, String> data) {
    Cache {
        data = Map.copyOf(data);
    }

    Cache with(String key, String value) {
        Map<String, String> changed = new HashMap<>(data);
        changed.put(key, value);
        return new Cache(changed);
    }
}

` + main(`Cache empty = new Cache(Map.of());
AtomicReference<Cache> current = new AtomicReference<>(empty);
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    int number = i;
    threads[i] = new Thread(() -> {
        for (int j = 0; j < 100; j++) {
            String key = number + "-" + j;
            current.updateAndGet(cache -> cache.with(key, "v"));
        }
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("wpisów " + current.get().data().size() + ", w pierwszej wersji " + empty.data().size()); // 400, 0`) },
    30: { prompt: 'Zrób serwis sklepu używany przez 8 wątków: niezmienne ustawienia z rabatem, bezpieczny licznik zamówień i kolejka opisów. Metoda order(kwota) nie może trzymać danych klienta w polu. Sprawdź wyniki.', hint: 'Każde pole chronisz inaczej: volatile z rekordem, AtomicInteger, ConcurrentLinkedQueue. Dane żądania to zmienne lokalne.', solution: imp('util.HashSet', 'util.Queue', 'util.concurrent.ConcurrentLinkedQueue', 'util.concurrent.atomic.AtomicInteger') + RUN + REP + `record Settings(int discountPercent) { }

static class ShopService {
    private volatile Settings settings = new Settings(0);      // podmieniane w całości
    private final AtomicInteger nextNumber = new AtomicInteger(1);
    private final Queue<String> history = new ConcurrentLinkedQueue<>();

    void changeDiscount(int percent) {
        settings = new Settings(percent);
    }

    int order(int amount) {
        Settings current = settings; // jedna wersja na całe zamówienie
        int number = nextNumber.getAndIncrement();
        int toPay = amount - amount * current.discountPercent() / 100;
        history.add(number + ": " + toPay + " zł");
        return toPay;
    }

    Queue<String> history() {
        return new ConcurrentLinkedQueue<>(history); // kopia, nie wnętrze
    }
}

` + main(`ShopService shop = new ShopService();
shop.changeDiscount(10);
AtomicInteger bad = new AtomicInteger();
runInThreads(8, () -> repeat(1000, () -> {
    if (shop.order(200) != 180) bad.incrementAndGet();
}));
System.out.println("złych kwot: " + bad.get()); // 0
System.out.println("zamówień: " + shop.history().size()
        + ", różnych: " + new HashSet<>(shop.history()).size()); // 8000, 8000`) },
  },
  quiz: {
    1: Q('A', 'Co znaczy, że klasa jest bezpieczna wątkowo?', ['Działa poprawnie przy wielu wątkach', 'Uruchamia własne wątki w tle i nimi zarządza', 'Nie rzuca wyjątków, nawet przy złych danych', 'Działa szybciej na komputerze z wieloma rdzeniami'], 'Wynik jest dobry bez względu na liczbę wątków i kolejność ich pracy.'),
    2: Q('C', 'Kiedy dane są zagrożone?', ['Gdy są lokalne i zmienne', 'Gdy są wspólne i niezmienne', 'Gdy są wspólne, zmienne i niechronione', 'Gdy są final i mają wiele pól w jednej klasie'], 'Wszystkie trzy warunki muszą wystąpić naraz. Wystarczy usunąć jeden.'),
    3: Q('A', 'Czy dwa wątki w tej samej metodzie dzielą jej zmienną lokalną int?', ['Nie, każde wywołanie ma swoją', 'Tak, bo wykonują ten sam kod metody', 'Tak, jeśli metoda jest static', 'Nie, chyba że metoda jest publiczna'], 'Zmienne lokalne leżą na stosie wątku. Uważaj tylko, gdy wskazują wspólny obiekt.'),
    4: Q('C', 'Czemu niezmiennego obiektu nie trzeba chronić?', ['Bo jest mały', 'Bo Java blokuje go sama przy każdym odczycie', 'Bo nikt nie może go zmienić', 'Bo każdy wątek dostaje jego osobną kopię'], 'Wyścig wymaga choć jednego zapisu. Tu po utworzeniu nie ma żadnego.'),
    5: Q('C', 'Czym najkrócej zapisać niezmienny zestaw danych w Javie?', ['Klasą z setterami', 'Mapą HashMap<String, Object>', 'Rekordem', 'Tablicą Object[] z opisem kolejnych pól'], 'Pola rekordu są final i nie ma setterów. Listy i tablice w środku trzeba jeszcze skopiować.'),
    6: Q('C', 'private final List<String> names = new ArrayList<>(). Co blokuje final?', ['Dodawanie elementów', 'Usuwanie elementów z listy', 'Podstawienie innej listy', 'Czytanie listy przez inne wątki programu'], 'names.add("x") nadal działa. final dotyczy pola, a nie zawartości listy.'),
    7: Q('B', 'Po co klasa kopiuje listę otrzymaną w konstruktorze?', ['Żeby była posortowana', 'Żeby nikt nie zmieniał jej z zewnątrz', 'Żeby zajmowała mniej pamięci niż oryginał', 'Żeby można było do niej dodawać szybciej'], 'Bez kopii ten, kto przekazał listę, nadal ma do niej dostęp.'),
    8: Q('D', 'record Data(int[] values). Czy jest w pełni niezmienny?', ['Tak, bo to rekord', 'Tak, bo pole values jest final', 'Nie, bo rekord nie może mieć tablicy', 'Nie, elementy tablicy można zmienić'], 'Zrób clone() w konstruktorze i w values(), albo użyj listy z List.copyOf().'),
    9: Q('C', 'Każdy wątek liczy własną sumę, a main dodaje wyniki po join(). Jaka jest zaleta?', ['Nie trzeba czekać na wątki', 'Wynik jest znany przed końcem pracy', 'Nie trzeba blokad', 'Wystarczy do tego jeden rdzeń procesora'], 'W trakcie pracy nic nie jest wspólne. To zwykle także najszybszy sposób.'),
    10: Q('A', 'Klasa nie ma żadnych pól, a jej metody używają tylko parametrów i zmiennych lokalnych. Co z wątkami?', ['Jest bezpieczna', 'Wymaga synchronized na każdej metodzie', 'Wymaga osobnego obiektu dla każdego wątku', 'Jest bezpieczna tylko, gdy metody są static'], 'Nie ma wspólnego stanu. Jeśli jednak parametrem jest wspólna lista, chronić musi ją wywołujący.'),
    11: Q('B', 'Cztery wątki wołają add() na jednej ArrayList. Co może się stać?', ['Nic złego', 'Zginą elementy lub poleci wyjątek', 'Lista sama włączy blokadę po pierwszym konflikcie', 'Elementy będą posortowane według nazw wątków'], 'add() zmienia tablicę i licznik rozmiaru w kilku krokach, które mogą się przeciąć.'),
    12: Q('D', 'Jak uniknąć problemu bez synchronized i klas atomowych?', ['Zmniejszyć liczbę rdzeni komputera', 'Dodać sleep() przed zapisem', 'Oznaczyć klasę jako final', 'Nie dzielić danych lub ich nie zmieniać'], 'To dwie najprostsze drogi. Blokady zostaw na przypadki, gdy stan musi być wspólny i zmienny.'),
    13: Q('C', 'Co wypisze:', ['Point[x=6, y=2]', 'Point[x=5, y=0]', 'Point[x=1, y=2]', 'błąd kompilacji'], 'move() zwróciło nowy obiekt, ale nikt go nie zapisał. Stary się nie zmienił.', M('record Point(int x, int y) {\n    Point move(int dx) {\n        return new Point(x + dx, y);\n    }\n}', 'Point p = new Point(1, 2);\np.move(5);\nSystem.out.println(p);')),
    14: Q('B', 'Co wypisze:', ['[a]', '[a, b]', '[b]', '[]'], 'unmodifiableList() to widok na tę samą listę. Pokazuje zmiany oryginału.', M('', 'List<String> list = new ArrayList<>(List.of("a"));\nList<String> view = Collections.unmodifiableList(list);\nlist.add("b");\nSystem.out.println(view);')),
    15: Q('B', 'Co wypisze:', ['[a, b]', '[a]', '[b]', 'wyjątek'], 'List.copyOf() skopiowało listę przed dodaniem „b”, więc późniejsza zmiana jej nie dotyczy.', M('', 'List<String> list = new ArrayList<>(List.of("a"));\nList<String> copy = List.copyOf(list);\nlist.add("b");\nSystem.out.println(copy);')),
    16: Q('D', 'Co wypisze:', ['1', '0', 'wyjątek', '9'], 'Rekord trzyma odnośnik do tej samej tablicy, więc widzi zmianę z zewnątrz.', M('record Data(int[] values) { }', 'int[] source = {1, 2, 3};\nData data = new Data(source);\nsource[0] = 9;\nSystem.out.println(data.values()[0]);')),
    17: Q('C', 'Ile obiektów kontrolera tworzy domyślnie Spring dla wszystkich żądań?', ['Po jednym na żądanie', 'Po jednym na każdy wątek serwera', 'Jeden', 'Po jednym na zalogowanego użytkownika'], 'Dlatego dane żądania w polu kontrolera mieszają się między klientami.'),
    18: Q('D', 'Klient widzi czasem cudze dane. Kontroler ma pole currentUser. Jak to naprawić?', ['Oznaczyć pole currentUser jako volatile', 'Oznaczyć pole jako static final', 'Zerować pole na końcu metody', 'Przekazywać użytkownika parametrem'], 'Zmienna lokalna lub parametr należy do jednego żądania. volatile tylko szybciej pokaże cudze dane.'),
    19: Q('B', 'Która data z JDK nadaje się na wspólne pole static final?', ['SimpleDateFormat', 'DateTimeFormatter', 'Calendar.getInstance()', 'new Date() zmieniane setTime()'], 'DateTimeFormatter jest niezmienny. Pozostałe mają dane, które zmieniają się przy użyciu.'),
    20: Q('D', 'Wspólny SimpleDateFormat czasem zwraca złą datę. Dlaczego?', ['Nie zna strefy czasowej serwera', 'Wzorzec daty jest za długi', 'Wątki mają różne zegary', 'Trzyma dane robocze w polach'], 'Dwa parse() naraz nadpisują sobie te same pola. Zamień go na DateTimeFormatter.'),
    21: Q('D', 'Po czym poznasz, czy klasa z biblioteki jest bezpieczna wątkowo?', ['Po tym, że jej nazwa jest krótka', 'Po liczbie metod publicznych', 'Po teście, który raz przeszedł', 'Po opisie w dokumentacji'], 'Brak informacji traktuj jako „nie jest bezpieczna”. Udany test niczego tu nie dowodzi.'),
    22: Q('D', 'Która klasa jest niezmienna?', ['StringBuilder', 'ArrayList', 'java.util.Date', 'LocalDate'], 'plusDays() zwraca nową datę. Date ma metody, które zmieniają ten sam obiekt.'),
    23: Q('B', 'Co wypisze:', ['2026-12-27', '2026-12-26', '2026-12-25', 'wyjątek'], 'plusDays() zwraca nową datę, a wynik nie został zapisany.', M('', 'var date = java.time.LocalDate.of(2026, 12, 26);\ndate.plusDays(1);\nSystem.out.println(date);')),
    24: Q('B', 'Czym różni się StringBuffer od StringBuilder?', ['Mieści dłuższy tekst', 'Ma metody synchronized', 'Jest nowszy i zalecany w nowym kodzie', 'Jest niezmienny, tak samo jak String'], 'Zwykle tekst budujesz w jednym wątku, więc StringBuilder wystarcza i jest prostszy.'),
    25: Q('C', 'Wątki mają dopisywać do wspólnego tekstu. Co jest najlepsze?', ['StringBuilder ze sleep()', 'String i operator += na polu static', 'Własny tekst każdego wątku, łączony na końcu', 'StringBuilder jako pole volatile, dopisywany z każdego wątku'], 'Nic nie jest wtedy wspólne, a Ty decydujesz o kolejności części.'),
    26: Q('A', 'Klasa ma synchronized na setCount(), ale nie na getCount(). Czy jest bezpieczna?', ['Nie, odczyt też trzeba chronić', 'Tak, odczyt niczego nie psuje', 'Tak, jeśli pole jest prywatne', 'Nie, bo settery nie mogą być synchronized'], 'Czytający bez tej samej blokady może widzieć starą wartość.'),
    27: Q('D', 'Dwa pola AtomicInteger: min i max, gdzie min ma być mniejsze od max. Czy klasa jest bezpieczna?', ['Tak, oba pola są atomowe', 'Tak, jeśli oba pola są final', 'Nie, liczby atomowe się nie porównują', 'Nie, para może przestać pasować'], 'Jeden wątek zmienia min, drugi max i oba sprawdzenia przechodzą. Para potrzebuje wspólnej ochrony.'),
    28: Q('D', 'Konstruktor uruchamia wątek, który używa this. Co jest złe?', ['Wątku nie wolno tworzyć w klasie', 'Konstruktor nie może wywoływać metod', 'Wątek nigdy się nie skończy', 'Wątek może zobaczyć niegotowy obiekt'], 'Pola ustawiane dalej mogą mieć jeszcze 0 lub null. Uruchom wątek osobną metodą start().'),
    29: Q('B', 'Co dają pola final po zakończeniu konstruktora?', ['Szybszy zapis do pól', 'Każdy wątek zobaczy je ustawione', 'Kopię obiektu w każdym wątku', 'Możliwość zmiany tylko przez jeden wątek'], 'Warunek: konstruktor nie oddał wcześniej this. Zwykłe pola nie mają takiej gwarancji.'),
    30: Q('C', 'Niezmienny rekord podmieniasz w zwykłym polu static. Czego może zabraknąć?', ['Pasujących do siebie danych w rekordzie', 'Pamięci na nowe rekordy', 'Świeżości: inni mogą widzieć stary rekord', 'Możliwości odczytu rekordu przez więcej niż jeden wątek'], 'Dodaj volatile. Rekord pilnuje spójności, a volatile widoczności podmiany.'),
    31: Q('D', 'static final List<String> ROLES = List.of("ADMIN", "USER"). Czy wiele wątków może ją czytać?', ['Nie, static jest niebezpieczne', 'Nie, potrzebna jest ConcurrentLinkedQueue', 'Tak, ale tylko po kolei', 'Tak, bez żadnej ochrony'], 'Lista z List.of() się nie zmienia, a pole final jest widoczne dla wszystkich.'),
    32: Q('B', 'Co wypisze:', ['[a, b]', 'zablokowane', '[a]', 'nic'], 'Lista z List.of() nie pozwala na zmiany i rzuca wyjątek.', M('', 'List<String> list = List.of("a");\ntry {\n    list.add("b");\n    System.out.println(list);\n} catch (UnsupportedOperationException e) {\n    System.out.println("zablokowane");\n}')),
    33: Q('B', 'List.copyOf(orders), a Order ma metodę setPrice(). Czy dane są w pełni niezmienne?', ['Tak, lista jest zamrożona', 'Nie, same zamówienia można zmienić', 'Tak, copyOf() kopiuje także zamówienia', 'Nie, do listy można dodać kolejne zamówienie'], 'Kopia obejmuje tylko listę odnośników. Elementy też muszą być niezmienne.'),
    34: Q('D', 'Która klasa ma niezmienne wszystkie części?', ['record A(int[] x)', 'record B(List<String> x) bez kopii', 'record C(StringBuilder x)', 'record D(String x, int y)'], 'String i int się nie zmieniają. Pozostałe rekordy trzymają zmienny obiekt.'),
    35: Q('A', 'Do czego służy ThreadLocal?', ['Daje każdemu wątkowi własną wartość', 'Pozwala zmieniać zmienne lokalne innego wątku', 'Blokuje pole na czas zapisu przez inny wątek', 'Zapisuje dane wątku na dysku komputera'], 'Wartość nie jest wspólna, więc nie potrzebuje blokady.'),
    36: Q('C', 'Czemu ThreadLocal w puli wątków trzeba czyścić przez remove()?', ['Bo inaczej wątek się zakleszczy', 'Bo zmienna działa tylko raz', 'Bo następne zadanie zobaczy stare dane', 'Bo pula nie przyjmie więcej niż jednego zadania'], 'Wątek żyje dłużej niż zadanie. Bez remove() dane jednego klienta mogą trafić do drugiego.'),
    37: Q('A', 'Co wypisze:', ['main: 0', 'main: 5', 'main: null', 'main: 10'], 'Drugi wątek zmienił tylko własną wartość. main ma swoją, czyli początkowe 0.', M('static final ThreadLocal<Integer> VALUE = ThreadLocal.withInitial(() -> 0);', 'Thread thread = new Thread(() -> VALUE.set(5));\nthread.start();\nthread.join();\nSystem.out.println("main: " + VALUE.get());')),
    38: Q('C', 'numbers.parallelStream().forEach(n -> list.add(n)) z ArrayList. Co jest źle?', ['forEach() nie działa na liczbach', 'Strumień nie zna kolejności liczb', 'Wiele wątków zmienia jedną listę', 'ArrayList nie może przechowywać wyników ze strumienia'], 'Użyj toList(). Strumień sam zbierze części z różnych wątków.'),
    39: Q('D', 'Co wypisze:', ['mniej niż 1000', 'wyjątek', 'różnie', '1000'], 'toList() poprawnie łączy wyniki z wielu wątków i zachowuje kolejność.', M('', 'var list = java.util.stream.IntStream.range(0, 1000)\n        .parallel().boxed().toList();\nSystem.out.println(list.size());')),
    40: Q('D', 'Pisarz jest jeden, a czytających wielu. Czy zwykłe pole int wystarczy?', ['Tak, bo zapis robi jeden wątek', 'Tak, bo int jest atomowy', 'Nie, trzeba dodać drugiego piszącego', 'Nie, potrzebne jest volatile'], 'Nic nie zginie, ale bez volatile czytający mogą nie zobaczyć zmian.'),
    41: Q('C', 'main czyta wynik po thread.join(). Czy pole wyniku musi być volatile?', ['Tak, zawsze', 'Tak, gdy to typ long lub double', 'Nie, join() zapewnia widoczność', 'Nie, main widzi wszystkie pola bez względu na to, co zrobi'], 'Po join() widać wszystkie zapisy zakończonego wątku.'),
    42: Q('A', 'Jaki jest koszt niezmiennych obiektów?', ['Zmiana tworzy nowy obiekt', 'Każdy odczyt czeka na blokadę obiektu', 'Obiektu nie można przekazać do metody', 'Nie można ich porównywać przez equals()'], 'Zwykle to mało kosztuje. Uważaj przy kopiowaniu dużych list w pętli.'),
    43: Q('C', 'Budujesz listę 100 000 elementów i chcesz ją oddać innym wątkom. Jak najlepiej?', ['Kopiować ją po każdym dodaniu', 'Oddać ArrayList od razu i dodawać dalej', 'Zbudować lokalnie, na końcu List.copyOf()', 'Podzielić ją na 100 000 list po jednym elemencie'], 'W trakcie budowy widzi ją jeden wątek, a potem już nikt jej nie zmieni.'),
    44: Q('B', 'Collections.synchronizedMap(map). Co nadal trzeba chronić samemu?', ['Pojedyncze put()', 'Przechodzenie pętlą po mapie', 'Pojedyncze get() z innego wątku', 'Tworzenie nowych kluczy typu String'], 'Bez bloku synchronized (map) zmiana w trakcie pętli może dać ConcurrentModificationException.'),
    45: Q('A', 'Która kolekcja pozwala przechodzić pętlą, gdy inny wątek dodaje elementy?', ['CopyOnWriteArrayList', 'ArrayList', 'Collections.synchronizedList() bez blokady', 'LinkedList oznaczona jako final'], 'Pętla widzi stan z chwili startu. Każdy zapis kopiuje całość, więc pasuje do rzadkich zmian.'),
    46: Q('A', 'Czy HashMap jest bezpieczna, gdy wypełnisz ją przed startem wątków, a potem tylko czytasz?', ['Tak, nikt jej już nie zmienia', 'Nie, get() zmienia układ mapy', 'Nie, HashMap wolno czytać tylko jednemu wątkowi', 'Tak, ale tylko do 16 wpisów'], 'start() przekazuje wcześniejsze zapisy nowemu wątkowi. Map.copyOf() dodatkowo pilnuje, że nikt jej nie zmieni.'),
    47: Q('C', 'Jaki jest pierwszy krok w ocenie klasy?', ['Dodać synchronized wszędzie', 'Policzyć, ile ma linii i metod', 'Wypisać jej pola', 'Uruchomić ją w stu wątkach naraz'], 'Bez pól nie ma stanu. Potem sprawdź, które pola są wspólne i zmienne.'),
    48: Q('D', 'Która klasa wymaga ochrony, gdy używa jej wiele wątków?', ['Rekord z dwoma polami int', 'Klasa z samymi metodami static bez pól', 'Enum bez pól', 'Koszyk z polem ArrayList i metodą add()'], 'Koszyk ma stan, który się zmienia. Pozostałe nie mają czego zepsuć.'),
    49: Q('A', 'Czy enum z polem int counter i metodą counter++ jest bezpieczny?', ['Nie, pole jest wspólne i zmienne', 'Tak, enum tworzy się tylko raz', 'Tak, bo Java chroni wszystkie metody enuma', 'Nie, enum nie może mieć pól'], 'Bezpieczne jest tylko samo utworzenie stałych. Późniejsze zmiany pól chronisz sam.'),
    50: Q('D', 'Metoda oddaje wewnętrzną ArrayList. Co jest ryzykowne, choć metody klasy mają synchronized?', ['Lista zostanie skasowana przez Javę', 'Metoda zwróci pustą listę', 'Blokada nie zostanie zwolniona', 'Odbiorca zmieni listę bez blokady'], 'Blokada działa tylko w metodach klasy. Oddaj List.copyOf(list).'),
    51: Q('B', 'Co wypisze:', ['1', '2', '0', 'wyjątek'], 'Metoda oddała prawdziwą listę, więc wywołujący zmienił stan koszyka.', M('static class Cart {\n    private final List<String> items = new ArrayList<>(List.of("kubek"));\n\n    List<String> items() {\n        return items;\n    }\n}', 'Cart cart = new Cart();\ncart.items().add("obcy");\nSystem.out.println(cart.items().size());')),
    52: Q('D', 'Która naprawa daje najmniej kodu do pilnowania?', ['Osobna blokada na każde pole', 'volatile przy każdym polu', 'synchronized tylko przy zapisach', 'Usunięcie zbędnego wspólnego pola'], 'Pole, którego nie ma, nie wymaga ochrony. Często wystarczy zmienna lokalna.'),
    53: Q('A', 'Metoda static void log(List<String> list) dodaje wpis do listy z parametru. Czy jest bezpieczna?', ['Zależy, czy lista jest wspólna', 'Tak, metody static są zawsze bezpieczne', 'Nie, metody static nigdy nie są bezpieczne', 'Tak, parametr jest zmienną lokalną metody'], 'Lokalny jest tylko odnośnik. Sam obiekt listy może należeć do wielu wątków.'),
    54: Q('C', 'Czy synchronized na każdej metodzie zawsze wystarczy?', ['Tak, to pełna ochrona', 'Tak, jeśli klasa jest też final', 'Nie, dwa wywołania razem nadal można przeciąć', 'Nie, bo synchronized chroni najwyżej jedną metodę w klasie'], 'if (!cart.contains(x)) cart.add(x) wymaga jednej metody addIfAbsent().'),
    55: Q('C', 'Która metoda koszyka lepiej pasuje do wielu wątków?', ['getCount() i setCount()', 'getItems() oddające wewnętrzną listę', 'addIfAbsent(item)', 'size(), potem get(size - 1) przez wywołującego'], 'Cała praca dzieje się w jednym chronionym wywołaniu.'),
    56: Q('A', 'Test z 4 wątkami przeszedł 50 razy. Co wiesz?', ['Nie trafiłeś na błąd', 'Klasa jest na pewno bezpieczna', 'Klasa działa dobrze dla 4 wątków', 'Błąd może być tylko w kodzie testu'], 'Bezpieczeństwo wynika z budowy klasy. Test może pokazać błąd, ale nie jego brak.'),
    57: Q('A', 'Co powinna zawierać dokumentacja klasy ze stanem?', ['Czy można jej używać z wielu wątków', 'Ile wątków utworzył jej autor podczas testów', 'Nazwę wątku, który ma jej używać', 'Listę wszystkich zmiennych lokalnych'], 'Bez tego każdy zgaduje i albo dodaje zbędne blokady, albo robi błąd.'),
    58: Q('B', 'W recenzji widzisz nowe pole static Map cache = new HashMap<>(). O co zapytasz najpierw?', ['Czy mapa jest posortowana', 'Kto do niej pisze i z ilu wątków', 'Czy nazwa pola nie jest zbyt krótka', 'Czy mapa ma dokładnie 16 miejsc'], 'Jeśli wątków jest wiele, potrzebna jest ConcurrentHashMap. Zapytaj też, kto usuwa stare wpisy.'),
    59: Q('B', 'Co wypisze:', ['mniej niż 2000', '2000', 'różnie', '1000'], 'Każdy wątek ma własny licznik, a main sumuje je po join().', M('', 'int[] results = new int[2];\nThread[] threads = new Thread[2];\nfor (int i = 0; i < 2; i++) {\n    int index = i;\n    threads[i] = new Thread(() -> {\n        int own = 0;\n        for (int j = 0; j < 1000; j++) own++;\n        results[index] = own;\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(results[0] + results[1]);')),
    60: Q('D', 'Dwa wątki piszą do różnych elementów jednej tablicy int[]. Czy to bezpieczne?', ['Nie, tablica jest wspólna', 'Nie, tablicę trzeba oznaczyć volatile', 'Tak, ale tylko przy parzystej długości', 'Tak, każdy rusza swój element'], 'main odczyta wyniki po join(). Problem byłby, gdyby pisały do tego samego elementu.'),
    61: Q('C', 'Dwa wątki wołają put() dla różnych kluczy w jednej HashMap. Czy to bezpieczne?', ['Tak, klucze są różne', 'Tak, jeśli klucze są typu String', 'Nie, mapa ma wspólne wnętrze', 'Nie, ale tylko gdy wartości są takie same'], 'put() może przebudować tablicę całej mapy. To co innego niż dwa elementy int[].'),
    62: Q('A', 'Czy wspólny obiekt Random jest bezpieczny wątkowo?', ['Tak, ale wątki spowalniają się nawzajem', 'Nie, zwróci liczby spoza podanego zakresu', 'Nie, rzuci wyjątek przy drugim wątku', 'Tak, każdy wątek dostaje wtedy te same liczby'], 'W wielu wątkach lepszy jest ThreadLocalRandom.current().'),
    63: Q('D', 'Gdzie nie używać ThreadLocalRandom.current()?', ['W lambdzie uruchamianej w puli', 'W pętli dłuższej niż sekunda', 'W metodzie static', 'Zapisanego do wspólnego pola'], 'Wołaj current() w tym wątku, który losuje. Do haseł i kluczy używaj SecureRandom.'),
    64: Q('B', 'Czy HttpClient z JDK można trzymać w jednym wspólnym polu?', ['Nie, tworzy się go dla każdego żądania', 'Tak, jest niezmienny po utworzeniu', 'Tak, ale tylko z synchronized na send()', 'Nie, działa tylko w wątku, który go utworzył'], 'Wspólny klient korzysta też ponownie z otwartych połączeń.'),
    65: Q('B', 'Czy jedno połączenie z bazą (Connection) dzielić między wątki?', ['Tak, to zalecane', 'Nie, bierz osobne z puli połączeń', 'Tak, jeśli zapytania są krótkie', 'Nie, program może mieć tylko jeden wątek z bazą'], 'Transakcja należy do połączenia. commit() jednego wątku zatwierdziłby też pracę drugiego.'),
    66: Q('A', 'Ustawienia mają zmieniać się w trakcie pracy programu. Co jest najprostsze?', ['volatile pole z niezmiennym rekordem', 'Osobne settery dla każdej wartości', 'Zwykłe pole i ponowne uruchamianie wątków', 'Mapa HashMap zmieniana w dowolnej chwili'], 'Zmiana podstawia nowy rekord. Czytający ma zawsze pasujący komplet.'),
    67: Q('C', 'config.host() i zaraz config.port(), gdzie config to volatile pole z rekordem. Jak uniknąć mieszanki?', ['Odczytać oba dwa razy', 'Najpierw czytać port, a potem host', 'Zapisać config do zmiennej lokalnej', 'Oznaczyć jako volatile także składniki rekordu'], 'Między dwoma odczytami pola ktoś może podmienić rekord. Zmienna lokalna trzyma jedną wersję.'),
    68: Q('A', 'Co to jest bezpieczny punkt startu dla klasy ze stanem?', ['Pola private i brak wycieku na zewnątrz', 'Pola public, aby każdy widział zmiany', 'Pola static, aby był tylko jeden stan', 'Pola protected z setterem dla każdego z nich'], 'Gdy stan zmieniają tylko metody klasy, wiesz, gdzie szukać i co chronić.'),
    69: Q('C', 'Klasa Account jest bezpieczna. Czy przelew między dwoma Account też?', ['Tak, oba konta są bezpieczne', 'Tak, jeśli przelew jest mały', 'Nie, całość wymaga wspólnej ochrony', 'Nie, bezpieczne obiekty nie mogą ze sobą współpracować'], 'Pomiędzy wypłatą a wpłatą inny wątek zobaczy brak pieniędzy.'),
    70: Q('A', 'Co wypisze:', ['[Ola]', '[Ola, Jan]', '[Jan]', 'wyjątek'], 'Konstruktor zrobił kopię, zanim oryginał się zmienił.', M('record Team(List<String> members) {\n    Team {\n        members = List.copyOf(members);\n    }\n}', 'List<String> source = new ArrayList<>(List.of("Ola"));\nTeam team = new Team(source);\nsource.add("Jan");\nSystem.out.println(team.members());')),
    71: Q('A', 'Co zrobi List.copyOf(list), gdy lista zawiera null?', ['Rzuci NullPointerException', 'Skopiuje listę razem z null', 'Pominie null i skopiuje pozostałe elementy', 'Zamieni każdy null na pusty napis'], 'Gdy null jest dozwolony, użyj Collections.unmodifiableList(new ArrayList<>(list)).'),
    72: Q('B', 'List.copyOf(x), gdzie x pochodzi z List.of(). Czy powstaje kopia?', ['Tak, zawsze powstaje nowa lista', 'Zwykle nie, bo x i tak się nie zmieni', 'Nie, metoda zwróci wtedy pustą listę', 'Tak, i to razem z kopiami elementów'], 'Dlatego kopiowanie w konstruktorze niewiele kosztuje, gdy dane już są niezmienne.'),
    73: Q('D', 'Czemu klasy niezmienne często oznacza się final?', ['Żeby działały szybciej w wątkach', 'Żeby nie dało się utworzyć obiektu', 'Żeby pola były widoczne', 'Żeby podklasa nie dodała zmian'], 'Podklasa mogłaby dodać setter. Rekordy są final same z siebie.'),
    74: Q('B', 'Klasa ma pole final Date created i getter. Jak ktoś zmieni datę?', ['Nie zmieni, bo pole jest final', 'getCreated().setTime(0)', 'Przez utworzenie nowego obiektu klasy Date', 'Przez wywołanie getCreated() z innego wątku'], 'Date jest zmienna. Użyj Instant albo LocalDateTime.'),
    75: Q('A', 'Licznik odwiedzin musi być wspólny i zmienny. Co wybrać?', ['LongAdder albo AtomicLong', 'volatile long i operator ++', 'Rekord w zwykłym polu static', 'Osobny licznik w każdej sesji klienta'], 'Tu nie unikniesz wspólnego stanu, więc weź gotową bezpieczną klasę.'),
    76: Q('D', 'Która kolejność szukania rozwiązania jest najlepsza?', ['Blokady, potem rekordy, potem zmienne lokalne', 'volatile, potem sleep()', 'Własne klasy, a na końcu te z JDK', 'Nie dziel, nie zmieniaj, dopiero potem chroń'], 'Dwa pierwsze sposoby nie mogą się zakleszczyć i nie każą nikomu czekać.'),
    77: Q('B', 'Metoda używa pola int[] buffer jako miejsca roboczego, żeby nie tworzyć tablicy. Co grozi przy wielu wątkach?', ['Tablica się powiększy', 'Wątki nadpiszą sobie dane robocze', 'Kompilator zgłosi błąd wspólnego pola', 'Java utworzy osobną tablicę dla każdego wątku'], 'Utwórz tablicę w metodzie. Mała oszczędność nie jest warta złych wyników.'),
    78: Q('C', 'Lambda dla wątku używa zmiennej lokalnej list = new ArrayList<>() z metody main. Czy lista jest wspólna?', ['Nie, to zmienna lokalna', 'Nie, lambda dostaje kopię listy', 'Tak, wątek i main mają ten sam obiekt', 'Tak, ale wątek może ją wtedy tylko czytać'], 'Kopiowany jest odnośnik, nie lista. Obiekt przestaje być lokalny, gdy trafi do innego wątku.'),
    79: Q('B', 'Czemu lambda nie może zmienić zmiennej lokalnej int z otoczenia?', ['Bo int jest za mały', 'Bo musi ona być w praktyce final', 'Bo lambda nie ma dostępu do żadnych zmiennych', 'Bo zmienne lokalne są zawsze volatile'], 'Tablica int[1] omija ten zakaz, ale tworzy wspólny, niechroniony stan.'),
    80: Q('D', 'int[] count = {0}; w wielu wątkach count[0]++. Co jest prawdą?', ['Tablica jest lokalna, więc bezpieczna', 'Kompilator doda blokadę', 'Jeden element nie może być wspólny', 'Zmiany mogą ginąć'], 'To zwykły wspólny licznik w przebraniu. Użyj AtomicInteger.'),
    81: Q('C', 'Zadanie w puli zwraca wynik przez Future zamiast pisać do pola. Co to daje?', ['Zadanie nie używa wątku', 'Wynik jest znany od razu po submit()', 'Nie ma wspólnego pola do pilnowania', 'Zadanie nie może się już skończyć błędem'], 'get() czeka na wynik i zapewnia jego widoczność.'),
    82: Q('A', 'Serwis działa na trzech serwerach. Czy bezpieczna klasa z licznikiem da wspólny wynik?', ['Nie, każdy serwer ma własny obiekt', 'Tak, AtomicLong łączy się przez sieć', 'Tak, jeśli wszystkie mają tę samą wersję Javy', 'Nie, bo serwery nie obsługują wątków'], 'Bezpieczeństwo wątkowe dotyczy jednego procesu. Wspólny stan trzymaj w bazie.'),
    83: Q('A', 'Czy wątki wirtualne zwalniają z dbania o wspólne dane?', ['Nie, zasady są te same', 'Tak, wątki wirtualne nie dzielą pamięci', 'Tak, działają zawsze jeden po drugim', 'Nie, ale dotyczy to tylko pól static'], 'Zmienia się koszt wątku, a nie sposób dzielenia obiektów. Wątków może być więcej, więc łatwiej o wyścig.'),
    84: Q('D', 'Co jest wadą trzymania dużych danych w ThreadLocal przy tysiącach wątków?', ['Dane staną się wspólne', 'Kompilator ich nie przyjmie', 'Wątki zaczną działać po kolei', 'Każdy wątek ma własną kopię w pamięci'], 'Przy wątkach wirtualnych bywa ich bardzo dużo, więc pamięć szybko rośnie.'),
    85: Q('B', 'Co wypisze:', ['Config[name=a, retries=3]', 'za mało: -1', 'Config[name=a, retries=-1]', 'nic'], 'Konstruktor kompaktowy sprawdza dane, zanim obiekt powstanie.', M('record Config(String name, int retries) {\n    Config {\n        if (retries < 0) throw new IllegalArgumentException("za mało: " + retries);\n    }\n}', 'try {\n    System.out.println(new Config("a", -1));\n} catch (IllegalArgumentException e) {\n    System.out.println(e.getMessage());\n}')),
    86: Q('D', 'Czemu warto sprawdzać dane w konstruktorze niezmiennego obiektu?', ['Bo potem można je poprawić setterem', 'Bo sprawdzenie włącza blokadę', 'Bo inaczej pola nie będą final', 'Bo potem już się nie zepsują'], 'Raz poprawny obiekt zostaje poprawny we wszystkich wątkach.'),
    87: Q('A', 'Kopiujesz listę, którą inny wątek właśnie zmienia: new ArrayList<>(shared). Co może się stać?', ['Kopia będzie błędna lub poleci wyjątek', 'Nic, kopiowanie jest zawsze bezpieczne', 'Oryginalna lista zostanie wyczyszczona', 'Drugi wątek poczeka na koniec kopiowania'], 'Kopię też rób pod tą samą blokadą co zmiany.'),
    88: Q('B', 'Wątek A buduje obiekt i wkłada go do BlockingQueue, a B go wyjmuje. Potem A już go nie rusza. Czy to bezpieczne?', ['Nie, obiekt jest wspólny', 'Tak, obiekt ma naraz jednego właściciela', 'Nie, obiekt trzeba najpierw oznaczyć volatile', 'Tak, ale tylko gdy obiekt jest niezmienny'], 'Kolejka zapewnia też widoczność. Błąd powstanie, gdy A zmieni obiekt po przekazaniu.'),
    89: Q('A', 'Program okienkowy: kto może zmieniać okna i przyciski?', ['Tylko wątek interfejsu', 'Każdy wątek, byle po kolei', 'Tylko wątek, który pobiera dane z sieci', 'Każdy wątek oznaczony jako daemon'], 'Cały stan należy do jednego wątku. Inne przekazują mu zadania, np. przez SwingUtilities.invokeLater().'),
    90: Q('C', 'Klasa trzyma wynik obliczenia w polu, żeby nie liczyć drugi raz. Czy metoda get() to tylko odczyt?', ['Tak, nazwa na to wskazuje', 'Tak, jeśli pole jest prywatne', 'Nie, pierwszy raz także zapisuje', 'Nie, bo metody get() nie mogą nic zwracać dwa razy'], 'Ukryty zapis też tworzy wyścig. Sprawdzaj kod, a nie nazwę metody.'),
    91: Q('C', 'String jest niezmienny. Czy pole String name = "a" zmieniane z wielu wątków jest bezpieczne?', ['Tak, String jest bezpieczny', 'Tak, napisy porównuje się przez equals()', 'Nie, pole nadal wymaga np. volatile', 'Nie, bo String można zmienić metodą replace()'], 'Niezmienny jest obiekt, a nie pole, które na niego wskazuje.'),
    92: Q('C', 'Które stwierdzenie o rekordach jest prawdziwe?', ['Rekord kopiuje listy sam', 'Rekord ma metody synchronized', 'Rekord nie kopiuje tego, co w nim trzymasz', 'Rekord nie może mieć własnego konstruktora ani metod'], 'Dlatego przy liście lub tablicy dopisz kopię w konstruktorze kompaktowym.'),
    93: Q('A', 'Dwa wątki czytają ten sam ArrayList i nikt go nie zmienia. Co jest potrzebne?', ['Nic, jeśli wypełniono go przed startem', 'synchronized przy każdym get()', 'Osobna kopia listy dla każdego wątku', 'Zamiana listy na CopyOnWriteArrayList'], 'Sam odczyt niczego nie psuje. Problem zaczyna się od pierwszej zmiany.'),
    94: Q('A', 'Który błąd jest najgroźniejszy w sklepie?', ['Dane klienta w polu wspólnego serwisu', 'Rekord z trzema polami typu String', 'Zmienna lokalna w metodzie serwisu', 'Lista z List.of() w polu static final'], 'Jeden klient może zobaczyć zamówienie drugiego. To wyciek danych, a nie tylko zły licznik.'),
    95: Q('D', 'Do czego służy adnotacja @GuardedBy("lock") przy polu?', ['Tworzy blokadę o podanej nazwie', 'Oznacza pole jako volatile', 'Blokuje odczyt pola', 'Mówi, która blokada chroni pole'], 'Sama niczego nie blokuje. Narzędzia takie jak Error Prone potrafią sprawdzić, czy kod jej przestrzega.'),
    96: Q('B', 'Dwie metody jednej klasy: jedna używa synchronized (lockA), druga synchronized (lockB), obie zmieniają to samo pole. Czy pole jest chronione?', ['Tak, obie mają blokadę', 'Nie, blokady są różne', 'Tak, jeśli metody są w jednej klasie', 'Nie, dopóki obie blokady nie będą static'], 'Wątki nie czekają na siebie. Jedno pole powinno mieć jedną blokadę.'),
    97: Q('B', 'Kopia obronna w getterze jest za wolna. Co zrobić?', ['Oddać oryginalną listę', 'Trzymać w środku niezmienną listę', 'Wywoływać getter z osobnego wątku', 'Kopiować tylko co drugie wywołanie gettera'], 'Niezmienną listę można oddawać bez kopiowania. Kopia powstaje tylko przy zmianie.'),
    98: Q('C', 'Która z tych klas jest bezpieczna bez żadnej zmiany?', ['class A { static int n; void add() { n++; } }', 'class B { List<String> l = new ArrayList<>(); }', 'record C(String name, LocalDate day)', 'class D { StringBuilder text = new StringBuilder(); }'], 'Oba składniki są niezmienne, więc rekord też.'),
    99: Q('D', 'Co jest lepsze: jedna blokada na trzy powiązane pola czy trzy osobne?', ['Trzy, bo jest szybciej', 'Trzy, bo każde pole musi mieć własną', 'Żadna, wystarczy volatile przy każdym', 'Jedna, bo pola muszą do siebie pasować'], 'Osobne blokady pozwolą odczytać komplet w połowie zmiany.'),
    100: Q('B', 'Które zdanie najlepiej podsumowuje lekcję?', ['Im więcej blokad, tym bezpieczniej', 'Najlepiej mieć jak najmniej wspólnych zmian', 'final przy polu rozwiązuje każdy problem', 'Klasa jest bezpieczna, jeśli przeszła test z wieloma wątkami'], 'Czego nie dzielisz albo nie zmieniasz, tego nie musisz chronić.'),
  },
  grafiki: [
    { plik: 'q-kopia', pytania: [7, 14, 15, 43, 70, 72], svg: ['warstwy', { title: 'Oryginał [a], potem original.add("b")',
      alt: 'To samo odwołanie i unmodifiableList pokażą a, b. List.copyOf pokaże a.',
      rows: [{ name: 'same = original', desc: 'to samo, można zmieniać', tag: '[a, b]', tone: 'no' }, { name: 'unmodifiableList()', desc: 'widok: nie zmienisz, ale widzisz zmiany', tag: '[a, b]', tone: 'host' }, { name: 'List.copyOf()', desc: 'osobna lista, której nikt nie zmieni', tag: '[a]', tone: 'ok' }], note: 'Do obiektu niezmiennego pasuje kopia.' }] },
    { plik: 'q-kontroler', pytania: [17, 18, 77, 94], svg: ['przeplyw', { title: 'Jedno pole, dwa żądania',
      alt: 'Ola zapisuje pole user, Jan nadpisuje, Ola czyta i dostaje dane Jana.',
      steps: [{ code: 'żądanie Oli', lines: ['user = Ola'], tone: 'net' }, { code: 'żądanie Jana', lines: ['user = Jan'], tone: 'host' }, { code: 'Ola czyta', lines: ['user to Jan'], tone: 'no' }, { code: 'odpowiedź', lines: ['Ola widzi', 'dane Jana'], tone: 'no' }],
      note: 'Dane żądania trzymaj w parametrze lub zmiennej lokalnej.' }] },
    { plik: 'q-final', pytania: [6, 8, 16, 33, 74, 91], svg: ['warstwy', { title: 'Co jest zamrożone?',
      alt: 'final List pilnuje tylko pola, record z tablicą nie chroni elementów, copyOf zamraża listę, String wszystko.',
      rows: [{ name: 'final List', desc: 'pole tak, zawartość listy nie', tag: 'częściowo', tone: 'no' }, { name: 'record z int[]', desc: 'pole tak, elementy tablicy nie', tag: 'częściowo', tone: 'no' }, { name: 'List.copyOf()', desc: 'lista tak, obiekty w środku zależnie od klasy', tag: 'prawie', tone: 'host' }, { name: 'record z String', desc: 'pola i ich zawartość', tag: 'wszystko', tone: 'ok' }], note: 'final dotyczy odnośnika, a nie obiektu, na który wskazuje.' }] },
    { plik: 'q-jdk', pytania: [19, 20, 22, 24, 62, 64, 65], svg: ['warstwy', { title: 'Czy można trzymać w jednym wspólnym polu?',
      alt: 'LocalDate, DateTimeFormatter, HttpClient tak. SimpleDateFormat, StringBuilder, ArrayList, Connection nie.',
      rows: [{ name: 'DateTimeFormatter', desc: 'niezmienny, tak jak LocalDate', tag: 'tak', tone: 'ok' }, { name: 'HttpClient', desc: 'jeden na cały program', tag: 'tak', tone: 'ok' }, { name: 'Random', desc: 'działa, ale wątki się spowalniają', tag: 'lepiej nie', tone: 'host' }, { name: 'SimpleDateFormat', desc: 'dane robocze w polach', tag: 'nie', tone: 'no' }, { name: 'Connection', desc: 'jedna transakcja naraz', tag: 'nie', tone: 'no' }], note: 'Nie wiesz? Sprawdź dokumentację, a do tego czasu przyjmij „nie”.' }] },
    { plik: 'q-wlasne', pytania: [9, 25, 59, 60, 81], svg: ['przeplyw', { title: 'Licz osobno, połącz na końcu',
      alt: 'Podział pracy, własne sumy wątków, join, dodanie w main.',
      steps: [{ code: 'podział', lines: ['każdy wątek', 'ma swój zakres'], tone: 'net' }, { code: 'praca', lines: ['własna suma', 'w zmiennej'], tone: 'ok' }, { code: 'join()', lines: ['main czeka', 'na wszystkich'], tone: 'brak' }, { code: 'wynik', lines: ['main dodaje', 'części'], tone: 'ok' }],
      note: 'W trakcie pracy nic nie jest wspólne, więc nie trzeba blokad.' }] },
  ],
};
