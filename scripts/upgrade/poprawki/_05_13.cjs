// 05/13 Sekcja krytyczna
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
// runThreads(liczba, numer -> praca) zwraca czas w ms; wymaga importu IntConsumer
const F = 'util.function.IntConsumer';
const ALL = `static long runThreads(int count, IntConsumer task) throws InterruptedException {
    long start = System.nanoTime();
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        int number = i;
        threads[i] = new Thread(() -> task.accept(number));
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    return (System.nanoTime() - start) / 1_000_000; // czas w ms
}

`;
const COST = `static double cost(int size) { // praca bez wspólnych danych
    double sum = 0;
    for (int i = 1; i <= size; i++) sum += Math.sqrt(i);
    return sum;
}

`;
const S = `static void sleep(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

`;
const LOCK = `static final Object LOCK = new Object();
`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Umiesz już założyć blokadę. Teraz najważniejsze pytanie praktyczne: co ma być w środku, a co na zewnątrz? Za dużo w środku spowalnia program, a za mało go psuje.' },
    { naglowek: 'Czym jest sekcja krytyczna', nowyNaglowek: 'Sekcja krytyczna', tekst: 'To fragment, w którym naraz może być tylko jeden wątek, bo czyta lub zmienia wspólne dane. Obejmuje cały zestaw kroków, które muszą się wydarzyć razem, i nic więcej.' },
    { naglowek: 'Sekcja krytyczna jak kasa w sklepie', nowyNaglowek: 'Kasa w sklepie', tekst: 'Po sklepie chodzi naraz wielu klientów, a w kolejce stoi się tylko do kasy. Gdyby kolejka zaczynała się przy wejściu, sklep byłby prawie pusty. Płacenie i wydanie paragonu muszą jednak iść razem, bez przerwy na innego klienta.' },
    { naglowek: 'Szeroki blok vs wąski blok synchronized', nowyNaglowek: 'Za szeroko, dobrze, za wąsko', tekst: 'Przykład: sprzedaż ostatnich sztuk. Porównaj trzy wersje:', kod: `// za szeroko: mail blokuje wszystkich
synchronized (lock) { if (stock > 0) stock--; sendMail(); }

// za wąsko: stan może zejść poniżej zera
synchronized (lock) { ok = stock > 0; }
if (ok) synchronized (lock) { stock--; }

// dobrze
synchronized (lock) { ok = stock > 0; if (ok) stock--; }
if (ok) sendMail();`, grafika: { plik: 'co', svg: ['warstwy', { title: 'W bloku czy poza nim?',
      alt: 'W bloku: sprawdzenie i zmiana stanu, powiązane pola. Poza blokiem: obliczenia, sieć, pliki, logi.',
      rows: [{ name: 'sprawdź i zmień', desc: 'if (stock > 0) stock--', tag: 'w bloku', tone: 'vio' }, { name: 'powiązane pola', desc: 'suma i liczba, zawsze razem', tag: 'w bloku', tone: 'vio' }, { name: 'obliczenia', desc: 'tylko na własnych zmiennych', tag: 'poza', tone: 'ok' }, { name: 'sieć, plik, log', desc: 'wolne i bez wspólnych danych', tag: 'poza', tone: 'ok' }], note: 'Blok ma być tak krótki, jak się da, ale nie krótszy.' }] } },
    { naglowek: 'Zbyt szeroki blok synchronized', nowyNaglowek: 'Ile kosztuje szeroki blok?', tekst: 'Zadanie trwa 100 ms, z czego 10 ms to zmiana wspólnych danych. Cztery wątki wykonują po jednym zadaniu:\n\n- Wszystko w bloku: 4 · 100 = 400 ms.\n- W bloku tylko 10 ms: około 90 + 4 · 10 = 130 ms.' },
    { naglowek: 'Pomiar: szeroki vs wąski blok w praktyce', nowyNaglowek: 'Praktyka: policz u siebie, złącz raz', tekst: 'Najmniej czekania jest wtedy, gdy wątek pracuje na własnych danych, a do wspólnych sięga raz na końcu:', kod: `void countWords(List<String> words) {
    Map<String, Integer> own = new HashMap<>();
    for (String word : words) own.merge(word, 1, Integer::sum);

    synchronized (lock) { // jedno krótkie wejście
        own.forEach((word, n) -> total.merge(word, n, Integer::sum));
    }
}` },
    { naglowek: 'Jak wyznaczyć granice sekcji krytycznej', nowyNaglowek: 'Jak wyznaczyć granice?', tekst: '1. Zaznacz każdą linię, która czyta lub zmienia wspólne pola.\n2. Zaznacz też decyzje oparte na tym odczycie.\n3. Blok ma objąć wszystko od pierwszej do ostatniej zaznaczonej linii.\n4. To, co niezaznaczone, przesuń przed blok albo za niego.\n5. Sprawdź, czy w środku nie zostało czekanie.', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Wolne obliczenie na wspólnych danych',
      alt: 'Skopiuj dane w bloku, licz poza blokiem, wejdź znowu, sprawdź wersję i zapisz.',
      steps: [{ code: 'blok 1', lines: ['skopiuj dane', 'i numer wersji'], tone: 'vio' }, { code: 'poza', lines: ['licz długo', 'na kopii'], tone: 'ok' }, { code: 'blok 2', lines: ['czy wersja', 'ta sama?'], tone: 'vio' }, { code: 'wynik', lines: ['tak: zapisz,', 'nie: od nowa'], tone: 'net' }],
      note: 'Bez sprawdzenia w drugim bloku nadpiszesz cudzą zmianę.' }] } },
    { naglowek: 'Sprzężone pola muszą być aktualizowane razem', nowyNaglowek: 'Powiązane pola razem', tekst: 'Suma i liczba ocen muszą pochodzić z tej samej chwili. Dwie osobne metody `synchronized`, `addSum()` i `addCount()`, zostawiają między sobą przerwę. Zrób jedną metodę `add()`, a odczyt średniej też umieść w jednym bloku.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Rezerwacje: sprawdzenie miejsca i zapis.\n- Pamięć podręczna: pobranie brakującej wartości z sieci poza blokadą.\n- Raporty: szybka kopia danych, a potem długie liczenie.\n- Dziennik: napis budujesz poza blokiem, dopisujesz w środku.' },
    { naglowek: 'Pułapka: „dla bezpieczeństwa” obejmij wszystko', nowyNaglowek: 'Pułapki', tekst: '- Sieć, baza, plik lub `sleep()` w środku bloku.\n- Wywołanie obcego kodu z blokadą w ręku: może czekać albo zająć inną blokadę.\n- Decyzja na podstawie odczytu z poprzedniego bloku, bez ponownego sprawdzenia.\n- Wejście do blokady milion razy w pętli, gdy wystarczy raz na końcu.' },
    { naglowek: 'I/O wewnątrz sekcji krytycznej', nowyNaglowek: 'Źle: sieć w środku', tekst: 'Serwis kursów odpowiada 2 sekundy i przez ten czas nikt nie odczyta nawet gotowych cen:', kod: `synchronized double price(String code) {
    Double price = cache.get(code);
    if (price == null) {
        price = download(code); // 2 sekundy z blokadą
        cache.put(code, price);
    }
    return price;
}` },
    { naglowek: 'Naprawa: I/O poza sekcją krytyczną', nowyNaglowek: 'Dobrze: sieć poza blokiem', tekst: 'Dwa krótkie bloki. Ktoś mógł w międzyczasie zapisać cenę, więc drugi używa `putIfAbsent`:', kod: `double price(String code) {
    synchronized (lock) {
        Double price = cache.get(code);
        if (price != null) return price;
    }
    double fresh = download(code); // bez blokady
    synchronized (lock) {
        Double other = cache.putIfAbsent(code, fresh);
        return other != null ? other : fresh;
    }
}` },
    { naglowek: 'Kiedy stosować tę zasadę', nowyNaglowek: 'Kiedy skracać blok?', tekst: 'Wolne czekanie usuwaj z bloku zawsze. O pojedyncze szybkie linie nie walcz: jeśli blok trwa ułamek mikrosekundy, prosty kod jest ważniejszy. Dalej skracaj dopiero wtedy, gdy zrzuty wątków lub pomiar pokazują kolejkę.' },
    { naglowek: 'Podsumowanie', tekst: 'W sekcji krytycznej ma być cały zestaw kroków na wspólnych danych: sprawdzenie, zmiana i powiązane pola. Obliczenia, sieć i pliki wynieś. Długie liczenie rób na kopii, a przed zapisem sprawdź, czy dane się nie zmieniły.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Cztery wątki po 5000 razy liczą cost(200) i zwiększają licznik. Zmierz wersję z liczeniem w bloku i poza nim. Oba liczniki mają być dobre.', hint: 'Wynik cost() dodawaj do zmiennej lokalnej, żeby Java nie pominęła obliczeń.', solution: imp(F) + LOCK + `static int counter;

` + COST + ALL + main(`long wide = runThreads(4, number -> {
    double own = 0;
    for (int i = 0; i < 5000; i++) {
        synchronized (LOCK) {
            own += cost(200);
            counter++;
        }
    }
    if (own < 0) System.out.println(own); // nigdy, ale wynik jest użyty
});
System.out.println("szeroki " + wide + " ms, licznik " + counter); // 20000
counter = 0;
long narrow = runThreads(4, number -> {
    double own = 0;
    for (int i = 0; i < 5000; i++) {
        own += cost(200);
        synchronized (LOCK) {
            counter++;
        }
    }
    if (own < 0) System.out.println(own);
});
System.out.println("wąski   " + narrow + " ms, licznik " + counter); // 20000, zwykle szybciej`) },
    2: { prompt: 'Zadanie ma trzy kroki: odczyt własnych danych, obliczenie, dodanie do wspólnej sumy. Obejmij blokadą tylko trzeci. Sprawdź sumę dla liczb 1–4000 podniesionych do kwadratu.', hint: 'Wątek o numerze n bierze liczby od n · 1000 + 1.', solution: imp(F) + LOCK + `static long total;

` + ALL + main(`runThreads(4, number -> {
    for (int i = 1; i <= 1000; i++) {
        long value = number * 1000L + i; // krok 1: własne dane
        long square = value * value;     // krok 2: własne obliczenie
        synchronized (LOCK) {
            total += square;             // krok 3: wspólna suma
        }
    }
});
long expected = 0;
for (long i = 1; i <= 4000; i++) expected += i * i;
System.out.println(total + " " + (total == expected)); // 21341334000 true`) },
    3: { prompt: 'Zrób klasę SharedTotal z krótkimi metodami add() i get(). Wątki liczą wartość same, a potem ją oddają. Porównaj z sumą z jednego wątku.', hint: 'Metoda add() to cała sekcja krytyczna. Użyj long, żeby kolejność dodawania nie zmieniła wyniku.', solution: imp(F) + `static class SharedTotal {
    private long total;

    synchronized void add(long value) {
        total += value;
    }

    synchronized long get() {
        return total;
    }
}

static long digitsSum(long value) { // praca bez wspólnych danych
    long sum = 0;
    for (; value > 0; value /= 10) sum += value % 10;
    return sum;
}

` + ALL + main(`SharedTotal shared = new SharedTotal();
runThreads(4, number -> {
    for (int i = number; i < 40_000; i += 4) shared.add(digitsSum(i));
});
long expected = 0;
for (int i = 0; i < 40_000; i++) expected += digitsSum(i);
System.out.println(shared.get() == expected); // true`) },
    4: { prompt: 'Pokaż błąd zbyt wąskiego bloku: sprawdzenie stanu w jednym bloku, zmniejszenie w drugim. 50 wątków kupuje 10 sztuk. Napraw.', hint: 'Między blokami dodaj sleep(1), żeby błąd było widać. Stan zejdzie poniżej zera.', solution: imp(F) + LOCK + `static int stock;

` + S + ALL + `static void buyBroken() {
    boolean available;
    synchronized (LOCK) {
        available = stock > 0;
    }
    sleep(1); // w prawdziwym programie: dowolny kod
    if (available) {
        synchronized (LOCK) {
            stock--; // decyzja może być już nieaktualna
        }
    }
}

static void buy() {
    synchronized (LOCK) {
        if (stock > 0) stock--;
    }
}

` + main(`stock = 10;
runThreads(50, number -> buyBroken());
System.out.println("dwa bloki:  " + stock); // zwykle poniżej zera
stock = 10;
runThreads(50, number -> buy());
System.out.println("jeden blok: " + stock); // 0`) },
    5: { prompt: 'Zadanie trwa 40 ms: 30 ms własnej pracy i 10 ms na wspólnych danych. Policz na kartce czas 4 wątków dla szerokiego i wąskiego bloku, a potem zmierz.', hint: 'Szeroki: 4 · 40. Wąski: 30 + 4 · 10. Prace udawaj przez sleep().', solution: imp(F) + LOCK + S + ALL + main(`long wide = runThreads(4, number -> {
    synchronized (LOCK) {
        sleep(30);
        sleep(10);
    }
});
long narrow = runThreads(4, number -> {
    sleep(30);
    synchronized (LOCK) {
        sleep(10);
    }
});
System.out.println("szeroki: obliczone 160, zmierzone " + wide);
System.out.println("wąski:   obliczone 70, zmierzone " + narrow);`) },
    6: { prompt: 'Zrób dziennik: tekst wpisu powstaje poza blokiem, a w bloku jest tylko dodanie do listy. Cztery wątki dodają po 10 000 wpisów. Sprawdź liczbę i to, że nikt nie zgubił wpisu.', hint: 'Dla każdego wątku policz wpisy zaczynające się od jego numeru.', solution: imp(F, 'util.ArrayList', 'util.List') + `static class SharedLog {
    private final List<String> entries = new ArrayList<>();

    void add(int thread, int number) {
        String entry = String.format("w%d: wpis %05d", thread, number); // wolniejsze, ale własne
        synchronized (this) {
            entries.add(entry);
        }
    }

    synchronized List<String> entries() {
        return List.copyOf(entries);
    }
}

` + ALL + main(`SharedLog log = new SharedLog();
runThreads(4, number -> {
    for (int i = 0; i < 10_000; i++) log.add(number, i);
});
List<String> entries = log.entries();
System.out.println("razem " + entries.size()); // 40000
for (int i = 0; i < 4; i++) {
    String prefix = "w" + i + ":";
    System.out.println(prefix + " " + entries.stream().filter(entry -> entry.startsWith(prefix)).count()); // 10000
}`) },
    7: { prompt: 'Cztery wątki wykonują po 10 rund: 10 ms „sieci” i zwiększenie licznika. Zmierz wersję z siecią w bloku i poza nim. Wypisz, ile razy jest szybciej.', hint: 'W bloku: 40 · 10 ms. Poza nim: około 10 · 10 ms.', solution: 'import java.util.Locale;\n' + imp(F) + LOCK + `static int counter;

` + S + ALL + main(`long inside = runThreads(4, number -> {
    for (int i = 0; i < 10; i++) {
        synchronized (LOCK) {
            sleep(10); // „sieć” z blokadą w ręku
            counter++;
        }
    }
});
long outside = runThreads(4, number -> {
    for (int i = 0; i < 10; i++) {
        sleep(10);
        synchronized (LOCK) {
            counter++;
        }
    }
});
System.out.println("w bloku " + inside + " ms, poza nim " + outside + " ms, licznik " + counter); // 80
System.out.printf(Locale.US, "szybciej %.1f razy%n", (double) inside / outside); // około 4`) },
    8: { prompt: 'Popraw metodę process(zamówienie): cała jest synchronized, a robi kolejno: sprawdza dane, liczy rabat, dodaje do obrotu, pisze log. Zostaw w bloku tylko to, co trzeba.', hint: 'Wspólny jest tylko obrót. Do logu potrzebujesz jego wartości, więc zapamiętaj ją w zmiennej lokalnej.', solution: imp(F, 'util.concurrent.ConcurrentLinkedQueue') + `static class Shop {
    private final Object lock = new Object();
    private long revenue;
    final ConcurrentLinkedQueue<String> log = new ConcurrentLinkedQueue<>();

    void process(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("kwota: " + amount); // tylko parametr
        int toPay = amount >= 100 ? amount * 90 / 100 : amount;                  // tylko zmienne lokalne
        long now;
        synchronized (lock) {
            revenue += toPay;
            now = revenue; // wartość do logu, z tej samej chwili
        }
        log.add("+" + toPay + ", razem " + now);
    }

    long revenue() {
        synchronized (lock) {
            return revenue;
        }
    }
}

` + ALL + main(`Shop shop = new Shop();
runThreads(4, number -> {
    for (int i = 0; i < 1000; i++) shop.process(i % 2 == 0 ? 50 : 200);
});
System.out.println(shop.revenue()); // 4 · (500 · 50 + 500 · 180) = 460000
System.out.println("wpisów " + shop.log.size()); // 4000`) },
    9: { prompt: 'Zrób MaxTracker z metodą update(wartość): porównanie i zapis w jednym bloku. Podaj 400 000 losowych liczb z 4 wątków. Potem zmniejsz liczbę wejść do bloku do czterech.', hint: 'Każdy wątek najpierw szuka własnego maksimum w zmiennej lokalnej.', solution: imp(F, 'util.Arrays', 'util.Random') + `static class MaxTracker {
    private int max = Integer.MIN_VALUE, entries;

    synchronized void update(int value) {
        entries++;
        if (value > max) max = value; // porównanie i zapis razem
    }

    @Override
    public synchronized String toString() {
        return "max " + max + ", wejść " + entries;
    }
}

` + ALL + main(`int[] values = new Random(5).ints(400_000, 0, 1_000_000).toArray();
MaxTracker each = new MaxTracker(), once = new MaxTracker();
runThreads(4, number -> {
    for (int i = number * 100_000; i < (number + 1) * 100_000; i++) each.update(values[i]);
});
runThreads(4, number -> {
    int own = Integer.MIN_VALUE;
    for (int i = number * 100_000; i < (number + 1) * 100_000; i++) own = Math.max(own, values[i]);
    once.update(own);
});
System.out.println(each); // wejść 400000
System.out.println(once); // to samo max, wejść 4
System.out.println("oczekiwane " + Arrays.stream(values).max().getAsInt());`) },
    10: { prompt: 'Pamięć podręczna cen: brakującą cenę pobiera się 100 ms. Zrób wersję z pobieraniem poza blokadą i pokaż, że odczyt gotowej ceny nie czeka na cudze pobieranie.', hint: 'Dwa bloki: sprawdzenie i putIfAbsent(). Zmierz odczyt gotowej ceny w trakcie pobierania innej.', solution: imp('util.HashMap', 'util.Map') + `static class PriceCache {
    private final Object lock = new Object();
    private final Map<String, Integer> prices = new HashMap<>();

    int price(String code) {
        synchronized (lock) {
            Integer price = prices.get(code);
            if (price != null) return price;
        }
        int fresh = download(code); // bez blokady
        synchronized (lock) {
            Integer other = prices.putIfAbsent(code, fresh); // ktoś mógł być szybszy
            return other != null ? other : fresh;
        }
    }
}

static int download(String code) {
    sleep(100);
    return code.length() * 10;
}

` + S + main(`PriceCache cache = new PriceCache();
cache.price("kubek"); // pierwsze pobranie
Thread slow = new Thread(() -> cache.price("talerz"));
slow.start();
sleep(30); // talerz się pobiera
long start = System.nanoTime();
int price = cache.price("kubek");
long micros = (System.nanoTime() - start) / 1000;
System.out.println("kubek " + price + ", czekał poniżej 20 ms: " + (micros < 20_000)); // 50, true
slow.join();
System.out.println("talerz " + cache.price("talerz")); // 60`) },
    11: { prompt: 'Policz słowa w tekście podzielonym na 4 części. Każdy wątek liczy we własnej mapie, a na końcu raz łączy ją ze wspólną. Porównaj z liczeniem w jednym wątku.', hint: 'W bloku: own.forEach((word, n) -> total.merge(word, n, Integer::sum)).', solution: imp(F, 'util.HashMap', 'util.Map', 'util.TreeMap') + ALL + `static Map<String, Integer> count(String text) {
    Map<String, Integer> own = new HashMap<>();
    for (String word : text.split(" ")) own.merge(word, 1, Integer::sum);
    return own;
}

` + main(`String[] parts = {"kot pies kot", "ryba kot", "pies pies ryba", "kot ptak"};
Map<String, Integer> total = new HashMap<>();
runThreads(4, number -> {
    Map<String, Integer> own = count(parts[number]); // bez blokady
    synchronized (total) {
        own.forEach((word, n) -> total.merge(word, n, Integer::sum));
    }
});
System.out.println(new TreeMap<>(total)); // {kot=4, pies=3, ptak=1, ryba=2}
System.out.println(total.equals(count(String.join(" ", parts)))); // true`) },
    12: { prompt: 'Wyniki graczy są w HashMap. Cztery wątki dodają premie policzone poza blokiem. Pokaż wersję z get() i put() w osobnych blokach oraz w jednym.', hint: 'Dwa osobne bloki gubią premie. Do zapisu użyj merge() w jednym bloku.', solution: imp(F, 'util.HashMap', 'util.Map') + ALL + `static int bonus(int round) { // własne obliczenie
    return round % 10 + 1;
}

` + main(`Map<String, Integer> broken = new HashMap<>(Map.of("Ola", 0)), fixed = new HashMap<>(Map.of("Ola", 0));
runThreads(4, number -> {
    for (int i = 0; i < 100_000; i++) {
        int bonus = bonus(i);
        int current;
        synchronized (broken) {
            current = broken.get("Ola");
        }
        synchronized (broken) {
            broken.put("Ola", current + bonus); // current mogło się zestarzeć
        }
        synchronized (fixed) {
            fixed.merge("Ola", bonus, Integer::sum);
        }
    }
});
System.out.println("dwa bloki:  " + broken.get("Ola")); // zwykle mniej
System.out.println("jeden blok: " + fixed.get("Ola"));  // 2200000`) },
    13: { prompt: 'Statystyki count i sum mają zawsze spełniać sum == count · 5. Pokaż, że osobne metody synchronized to łamią, a jedna metoda add() nie. Sprawdza to main w trakcie pracy.', hint: 'Odczyt obu pól też musi być w jednym bloku.', solution: `static class Stats {
    private long count, sum;

    synchronized void addCount() {
        count++;
    }

    synchronized void addSum(int value) {
        sum += value;
    }

    synchronized void add(int value) {
        count++;
        sum += value;
    }

    synchronized boolean consistent() {
        return sum == count * 5;
    }
}

static int badReads(Stats stats, Runnable step) throws InterruptedException {
    Thread writer = new Thread(() -> {
        for (int i = 0; i < 500_000; i++) step.run();
    });
    writer.start();
    int bad = 0;
    while (writer.isAlive()) if (!stats.consistent()) bad++;
    return bad;
}

` + main(`Stats split = new Stats(), joined = new Stats();
int bad = badReads(split, () -> {
    split.addCount();
    split.addSum(5);
});
System.out.println("dwie metody, złe odczyty: " + (bad > 0)); // zwykle true
System.out.println("jedna metoda: " + badReads(joined, () -> joined.add(5))); // 0`) },
    14: { prompt: 'Osiem wątków prosi o ten sam brakujący klucz. Zrób tak, żeby wolne pobranie wykonało się raz, ale bez blokady trzymanej na całą pamięć. Użyj ConcurrentHashMap i FutureTask.', hint: 'putIfAbsent(key, task) wybiera jeden wątek, który wywoła task.run(). Pozostali czekają na get().', solution: imp(F, 'util.concurrent.ConcurrentHashMap', 'util.concurrent.ExecutionException', 'util.concurrent.FutureTask', 'util.concurrent.atomic.AtomicInteger') + S + ALL + `static final AtomicInteger DOWNLOADS = new AtomicInteger();
static final ConcurrentHashMap<String, FutureTask<String>> CACHE = new ConcurrentHashMap<>();

static String download(String key) {
    DOWNLOADS.incrementAndGet();
    sleep(50);
    return "dane " + key;
}

static String get(String key) {
    FutureTask<String> task = CACHE.get(key);
    if (task == null) {
        FutureTask<String> created = new FutureTask<>(() -> download(key));
        task = CACHE.putIfAbsent(key, created);
        if (task == null) { // to my dodaliśmy zadanie
            task = created;
            task.run();
        }
    }
    try {
        return task.get(); // czeka tylko na ten klucz
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        throw new IllegalStateException(e);
    } catch (ExecutionException e) {
        CACHE.remove(key, task); // po błędzie można spróbować znowu
        throw new IllegalStateException(e.getCause());
    }
}

` + main(`runThreads(8, number -> get("a"));
System.out.println(get("a") + ", pobrań " + DOWNLOADS.get()); // dane a, pobrań 1`) },
    15: { prompt: 'Zapisuj wpisy do pliku partiami: wątki dodają do listy w krótkim bloku, a osobny wątek zabiera całą listę i pisze poza blokiem. Sprawdź liczbę linii.', hint: 'W bloku podmień listę na nową pustą. Starą ma już tylko wątek zapisujący.', solution: imp(F, 'io.IOException', 'nio.file.Files', 'nio.file.Path', 'nio.file.StandardOpenOption', 'util.ArrayList', 'util.List') + S + ALL + `static class BatchLog {
    private List<String> waiting = new ArrayList<>();

    synchronized void add(String line) {
        waiting.add(line);
    }

    private synchronized List<String> takeAll() {
        List<String> batch = waiting;
        waiting = new ArrayList<>();
        return batch;
    }

    int flush(Path file) throws IOException {
        List<String> batch = takeAll();
        if (!batch.isEmpty()) Files.write(file, batch, StandardOpenOption.APPEND); // bez blokady
        return batch.size();
    }
}

` + main(`Path file = Files.createTempFile("dziennik", ".log");
BatchLog log = new BatchLog();
Thread writer = new Thread(() -> {
    try {
        while (!Thread.currentThread().isInterrupted()) {
            log.flush(file);
            sleep(5);
        }
    } catch (IOException e) {
        System.out.println("błąd zapisu: " + e.getMessage());
    }
});
writer.start();
runThreads(4, number -> {
    for (int i = 0; i < 5000; i++) log.add(number + ":" + i);
});
writer.interrupt();
writer.join();
log.flush(file); // reszta
try (var lines = Files.lines(file)) {
    System.out.println("linii: " + lines.count()); // 20000
}
Files.delete(file);`, 'Exception') },
    16: { prompt: 'Cztery wątki liczą skrót SHA-256 dla 2000 napisów każdy i zwiększają wspólny licznik. Porównaj czas z liczeniem w bloku i poza nim. Czemu każdy wątek ma własny MessageDigest?', hint: 'MessageDigest trzyma dane robocze w polach, więc nie wolno go dzielić bez blokady.', solution: imp(F, 'nio.charset.StandardCharsets', 'security.MessageDigest', 'security.NoSuchAlgorithmException') + LOCK + `static int processed;

` + ALL + `static MessageDigest digest() {
    try {
        return MessageDigest.getInstance("SHA-256");
    } catch (NoSuchAlgorithmException e) {
        throw new IllegalStateException(e);
    }
}

static long test(boolean inside) throws InterruptedException {
    return runThreads(4, number -> {
        MessageDigest own = digest(); // nie jest bezpieczny dla wielu wątków
        for (int i = 0; i < 2000; i++) {
            byte[] data = ("tekst " + number + " " + i).repeat(200).getBytes(StandardCharsets.UTF_8);
            if (inside) {
                synchronized (LOCK) {
                    own.digest(data);
                    processed++;
                }
            } else {
                own.digest(data);
                synchronized (LOCK) {
                    processed++;
                }
            }
        }
    });
}

` + main(`test(false); // rozgrzewka, żeby pomiar był uczciwszy
processed = 0;
System.out.println("w bloku " + test(true) + " ms");
System.out.println("poza nim " + test(false) + " ms, policzono " + processed); // 16000, zwykle szybciej`) },
    17: { prompt: 'Zrób histogram ocen 1–6: numer przedziału licz poza blokiem, a w bloku tylko zwiększaj. Sprawdź 40 000 losowych ocen z 4 wątków.', hint: 'Porównaj z tablicą policzoną w jednym wątku przez Arrays.equals().', solution: imp(F, 'util.Arrays', 'util.Random') + `static class Histogram {
    private final int[] counts = new int[6];

    void add(int percent) {
        int index = grade(percent) - 1; // własne obliczenie
        synchronized (this) {
            counts[index]++;
        }
    }

    synchronized int[] counts() {
        return counts.clone();
    }
}

static int grade(int percent) {
    if (percent < 30) return 1;
    return Math.min(6, 2 + (percent - 30) / 15);
}

` + ALL + main(`int[] results = new Random(9).ints(40_000, 0, 101).toArray();
Histogram histogram = new Histogram();
runThreads(4, number -> {
    for (int i = number; i < results.length; i += 4) histogram.add(results[i]);
});
int[] expected = new int[6];
for (int result : results) expected[grade(result) - 1]++;
System.out.println(Arrays.toString(histogram.counts()));
System.out.println(Arrays.equals(histogram.counts(), expected)); // true`) },
    18: { prompt: 'Zmierz szeroki i wąski blok dla kosztu 100, 1000 i 5000. Wypisz tabelę: koszt, czas szeroki, czas wąski.', hint: 'Im droższa praca poza wspólnymi danymi, tym większa różnica.', solution: imp(F) + LOCK + `static double sink; // wynik musi być użyty
static int counter;

` + COST + ALL + `static long test(int size, boolean wide) throws InterruptedException {
    return runThreads(4, number -> {
        double own = 0;
        for (int i = 0; i < 2000; i++) {
            if (wide) {
                synchronized (LOCK) {
                    own += cost(size);
                    counter++;
                }
            } else {
                own += cost(size);
                synchronized (LOCK) {
                    counter++;
                }
            }
        }
        synchronized (LOCK) {
            sink += own;
        }
    });
}

` + main(`System.out.println("koszt szeroki wąski");
for (int size : new int[]{100, 1000, 5000}) {
    System.out.printf("%5d %7d %5d%n", size, test(size, true), test(size, false));
}
System.out.println("licznik " + counter); // 48000`) },
    19: { prompt: 'Ile czekają wątki? Zmierz dla szerokiego i wąskiego bloku łączny czas od próby wejścia do wejścia. Cztery wątki, 20 rund, praca 2 ms.', hint: 'Zapamiętaj nanoTime() przed synchronized i odejmij zaraz po wejściu. Sumuj w LongAdder.', solution: imp(F, 'util.concurrent.atomic.LongAdder') + LOCK + S + ALL + `static void test(String name, boolean wide) throws InterruptedException {
    LongAdder waited = new LongAdder();
    runThreads(4, number -> {
        for (int i = 0; i < 20; i++) {
            if (!wide) sleep(2);
            long before = System.nanoTime();
            synchronized (LOCK) {
                waited.add(System.nanoTime() - before);
                if (wide) sleep(2);
            }
        }
    });
    System.out.println(name + waited.sum() / 1_000_000 + " ms czekania łącznie");
}

` + main(`test("szeroki: ", true);  // setki ms
test("wąski:   ", false); // zwykle blisko 0`) },
    20: { prompt: 'Porównaj trzy sposoby zliczenia 4 000 000 zdarzeń w 4 wątkach: blok przy każdym, porcje po 1000 i jeden raz na końcu.', hint: 'Porcja: zwiększaj zmienną lokalną, a co 1000 dodaj ją do wspólnej i wyzeruj.', solution: imp(F) + LOCK + `static long total;

` + ALL + `static void add(long value) {
    synchronized (LOCK) {
        total += value;
    }
}

static void test(String name, int batch) throws InterruptedException {
    total = 0;
    long time = runThreads(4, number -> {
        long own = 0;
        for (int i = 1; i <= 1_000_000; i++) {
            own++;
            if (i % batch == 0) {
                add(own);
                own = 0;
            }
        }
        add(own); // reszta, czasem 0
    });
    System.out.println(name + total + ", " + time + " ms");
}

` + main(`test("każde:       ", 1);
test("co 1000:     ", 1000);
test("raz na końcu:", 1_000_000);`) },
    21: { prompt: 'Zrób mały raport z pomiarów: rekord Result(nazwa, ms, licznik). Zmierz szeroki blok, wąski blok i własne liczniki. Posortuj po czasie i sprawdź, czy każdy wynik to 20 000.', hint: 'List.sort(Comparator.comparingLong(Result::millis)).', solution: imp(F, 'util.ArrayList', 'util.Comparator', 'util.List') + `record Result(String name, long millis, int counter) { }

` + LOCK + `static int counter;
static double sink;

` + COST + ALL + `static void work(String mode) {
    int own = 0;
    double sum = 0;
    for (int i = 0; i < 5000; i++) {
        if (mode.equals("szeroki")) {
            synchronized (LOCK) {
                sum += cost(300);
                counter++;
            }
        } else {
            sum += cost(300);
            if (mode.equals("wąski")) {
                synchronized (LOCK) {
                    counter++;
                }
            } else {
                own++;
            }
        }
    }
    synchronized (LOCK) {
        counter += own;
        sink += sum;
    }
}

` + main(`List<Result> results = new ArrayList<>();
runThreads(4, number -> work("własny")); // rozgrzewka
for (String mode : List.of("szeroki", "wąski", "własny")) {
    counter = 0;
    long time = runThreads(4, number -> work(mode));
    results.add(new Result(mode, time, counter));
}
results.sort(Comparator.comparingLong(Result::millis));
for (Result result : results) {
    System.out.printf("%-8s %4d ms %s%n", result.name(), result.millis(), result.counter() == 20_000 ? "dobry" : "zły");
}`) },
    22: { prompt: 'Zamówienia: cena liczona jest poza blokiem, a obrót i liczba zamówień rosną razem. Czytający ma w każdej chwili dostać dobrą średnią. Każde zamówienie to 2 sztuki po 15 zł.', hint: 'Metoda average() czyta oba pola w jednym bloku i obsługuje brak zamówień.', solution: imp(F, 'util.concurrent.atomic.AtomicInteger') + `static class Sales {
    private long revenue;
    private int orders;

    void order(int price, int count) {
        long value = (long) price * count; // poza blokiem
        synchronized (this) {
            revenue += value;
            orders++;
        }
    }

    synchronized double average() {
        return orders == 0 ? 0 : (double) revenue / orders;
    }
}

` + ALL + main(`Sales sales = new Sales();
System.out.println(sales.average()); // 0.0
sales.order(15, 2);
AtomicInteger bad = new AtomicInteger();
runThreads(5, number -> {
    for (int i = 0; i < 50_000; i++) {
        if (number < 4) sales.order(15, 2);
        else if (sales.average() != 30.0) bad.incrementAndGet();
    }
});
System.out.println("złych średnich: " + bad.get() + ", średnia " + sales.average()); // 0, 30.0`) },
    23: { prompt: 'Raport liczy się 100 ms na liście zamówień. Zrób wersję z kopią w krótkim bloku i pokaż, ile w tym czasie doszło nowych zamówień. Porównaj z raportem w bloku.', hint: 'W szerokiej wersji add() czeka cały raport.', solution: imp('util.ArrayList', 'util.List') + S + `static class Orders {
    private final List<Integer> amounts = new ArrayList<>(List.of(10, 20, 30));

    synchronized void add(int amount) {
        amounts.add(amount);
    }

    synchronized int size() {
        return amounts.size();
    }

    synchronized int slowReport() { // cały raport z blokadą
        return sum(amounts);
    }

    int report() {
        List<Integer> copy;
        synchronized (this) {
            copy = List.copyOf(amounts); // krótko
        }
        return sum(copy); // długo, ale bez blokady
    }

    private static int sum(List<Integer> list) {
        sleep(100);
        return list.stream().mapToInt(Integer::intValue).sum();
    }
}

` + main(`for (boolean copy : new boolean[]{false, true}) {
    Orders orders = new Orders();
    Thread report = new Thread(() -> System.out.println("raport: " + (copy ? orders.report() : orders.slowReport())));
    report.start();
    sleep(20);
    long start = System.nanoTime();
    orders.add(40);
    System.out.println((copy ? "kopia" : "blok") + ", add() czekało ms: " + (System.nanoTime() - start) / 1_000_000);
    report.join(); // raport 60: stan z chwili kopii
}`) },
    24: { prompt: 'Policz min, max i sumę miliona liczb w 4 wątkach. Każdy liczy własną część do rekordu Part, a wspólny wynik łączy jeden krótki blok. Porównaj z jednym wątkiem.', hint: 'Part.merge(inny) zwraca nowy rekord. Zacznij od Part.EMPTY.', solution: imp(F, 'util.Random') + `record Part(int min, int max, long sum) {
    static final Part EMPTY = new Part(Integer.MAX_VALUE, Integer.MIN_VALUE, 0);

    Part merge(Part other) {
        return new Part(Math.min(min, other.min), Math.max(max, other.max), sum + other.sum);
    }

    static Part of(int[] values, int from, int to) {
        int min = Integer.MAX_VALUE, max = Integer.MIN_VALUE;
        long sum = 0;
        for (int i = from; i < to; i++) {
            min = Math.min(min, values[i]);
            max = Math.max(max, values[i]);
            sum += values[i];
        }
        return new Part(min, max, sum);
    }
}

` + LOCK + `static Part total = Part.EMPTY;

` + ALL + main(`int[] values = new Random(4).ints(1_000_000, -1000, 1000).toArray();
runThreads(4, number -> {
    Part own = Part.of(values, number * 250_000, (number + 1) * 250_000);
    synchronized (LOCK) {
        total = total.merge(own);
    }
});
System.out.println(total.equals(Part.of(values, 0, values.length))); // true`) },
    25: { prompt: 'Budżet to 1000 zezwoleń. tryAcquire(ile) sprawdza i odejmuje w jednym bloku. 8 wątków prosi po 3, aż dostaną odmowę. Ile przyznano i ile zostało?', hint: '1000 nie dzieli się przez 3, więc zostanie 1.', solution: imp(F, 'util.concurrent.atomic.AtomicInteger') + `static class Budget {
    private int left;

    Budget(int permits) {
        left = permits;
    }

    synchronized boolean tryAcquire(int count) {
        if (count <= 0) throw new IllegalArgumentException("liczba: " + count);
        if (left < count) return false;
        left -= count;
        return true;
    }

    synchronized int left() {
        return left;
    }
}

` + ALL + main(`Budget budget = new Budget(1000);
AtomicInteger granted = new AtomicInteger();
runThreads(8, number -> {
    while (budget.tryAcquire(3)) granted.addAndGet(3);
});
System.out.println("przyznano " + granted.get() + ", zostało " + budget.left()); // 999, 1`) },
    26: { prompt: 'Zmiana na podstawie długiego obliczenia: odczytaj dokument i wersję, licz 5 ms bez blokady, zapisz tylko, gdy wersja się nie zmieniła. 4 wątki dopisują po 5 słów. Nic nie może zginąć.', hint: 'save(oczekiwana wersja, nowy tekst) zwraca false, gdy ktoś był szybszy. Wtedy powtórz.', solution: imp(F, 'util.concurrent.atomic.AtomicInteger') + S + ALL + `record Snapshot(String text, int version) { }

static class Document {
    private String text = "";
    private int version;

    synchronized Snapshot read() {
        return new Snapshot(text, version);
    }

    synchronized boolean save(int expectedVersion, String newText) {
        if (version != expectedVersion) return false; // dane się zestarzały
        text = newText;
        version++;
        return true;
    }
}

` + main(`Document document = new Document();
AtomicInteger retries = new AtomicInteger();
runThreads(4, number -> {
    for (int i = 0; i < 5; i++) {
        while (true) {
            Snapshot old = document.read();
            sleep(5); // długie obliczenie bez blokady
            if (document.save(old.version(), old.text() + number + i + " ")) break;
            retries.incrementAndGet();
        }
    }
});
Snapshot result = document.read();
System.out.println("słów " + result.text().trim().split(" ").length + ", wersja " + result.version()); // 20, 20
System.out.println("powtórek: " + retries.get()); // zależy od tłoku`) },
    27: { prompt: 'Kroki zadania mają znacznik, czy ruszają wspólne dane. Napisz run(kroki), które obejmuje blokiem najkrótszy ciąg od pierwszego do ostatniego oznaczonego kroku. Wypisz, co jest pod blokadą.', hint: 'Znajdź indeks pierwszego i ostatniego oznaczonego. Kroki pomiędzy też muszą być w bloku.', solution: imp('util.List') + `record Step(String name, boolean shared) {
    void run(Object lock) {
        System.out.println((Thread.holdsLock(lock) ? "[blok] " : "       ") + name);
    }
}

static void run(List<Step> steps, Object lock) {
    int first = -1, last = -1;
    for (int i = 0; i < steps.size(); i++) {
        if (steps.get(i).shared()) {
            if (first < 0) first = i;
            last = i;
        }
    }
    if (first < 0) { // nic wspólnego, blokada zbędna
        for (Step step : steps) step.run(lock);
        return;
    }
    for (Step step : steps.subList(0, first)) step.run(lock);
    synchronized (lock) {
        for (Step step : steps.subList(first, last + 1)) step.run(lock);
    }
    for (Step step : steps.subList(last + 1, steps.size())) step.run(lock);
}

` + main(`run(List.of(
        new Step("sprawdź dane klienta", false),
        new Step("czy jest towar?", true),
        new Step("policz cenę", false), // między krokami wspólnymi, można spróbować przenieść wyżej
        new Step("zdejmij towar", true),
        new Step("wyślij mail", false)), new Object());`, '') },
    28: { prompt: 'Policz ze wzoru największe przyspieszenie, gdy część pracy idzie po kolei: 50%, 10% i 1%. Zrób tabelę dla 2, 4, 16 i 1000 wątków.', hint: '1 / (s + (1 - s) / n), gdzie s to część po kolei, a n liczba wątków.', solution: 'import java.util.Locale;\n\n' + `static double speedup(double serial, int threads) {
    return 1 / (serial + (1 - serial) / threads);
}

` + main(`int[] threads = {2, 4, 16, 1000};
System.out.println("w bloku    2     4    16   1000 wątków");
for (double serial : new double[]{0.5, 0.1, 0.01}) {
    System.out.printf(Locale.US, "%4.0f%% ", serial * 100);
    for (int count : threads) System.out.printf(Locale.US, "%6.1f", speedup(serial, count));
    System.out.println();
}
// Przy 50% nawet 1000 wątków da najwyżej 2 razy szybciej.`, '') },
    29: { prompt: 'Klasa trzyma count i avg. Nowa średnia zależy od obu pól, więc zmień je razem. Podaj liczby 1–4000 z 4 wątków i sprawdź średnią 2000,5 z dokładnością do 0,000001.', hint: 'avg += (value - avg) / (count + 1). Kolejność dodawania trochę zmienia zaokrąglenia.', solution: imp(F) + `static class RunningAverage {
    private long count;
    private double average;

    synchronized void add(double value) {
        count++;
        average += (value - average) / count; // potrzebuje obu pól z tej samej chwili
    }

    synchronized double average() {
        return average;
    }

    synchronized long count() {
        return count;
    }
}

` + ALL + main(`RunningAverage average = new RunningAverage();
runThreads(4, number -> {
    for (int i = 1; i <= 1000; i++) average.add(number * 1000 + i);
});
System.out.println("liczb " + average.count()); // 4000
System.out.println("średnia dobra: " + (Math.abs(average.average() - 2000.5) < 1e-6)); // true`) },
    30: { prompt: 'Analizator logów: 4 wątki liczą poziomy INFO, WARN, ERROR w swoich częściach i zapamiętują pierwszy błąd z całego pliku (najmniejszy numer linii). Złącz wyniki w jednym krótkim bloku i porównaj z jednym wątkiem.', hint: 'Rekord Report(liczniki, pierwszy błąd) i metoda merge(). Numer linii licz od 1.', solution: imp(F, 'util.EnumMap', 'util.Map', 'util.Random') + `enum Level { INFO, WARN, ERROR }

record Report(Map<Level, Integer> counts, int firstError) {
    static final Report EMPTY = new Report(Map.of(), Integer.MAX_VALUE);

    static Report of(String[] lines, int from, int to) {
        Map<Level, Integer> counts = new EnumMap<>(Level.class);
        int firstError = Integer.MAX_VALUE;
        for (int i = from; i < to; i++) {
            Level level = Level.valueOf(lines[i].substring(0, lines[i].indexOf(' ')));
            counts.merge(level, 1, Integer::sum);
            if (level == Level.ERROR) firstError = Math.min(firstError, i + 1);
        }
        return new Report(counts, firstError);
    }

    Report merge(Report other) {
        Map<Level, Integer> sum = new EnumMap<>(Level.class);
        sum.putAll(counts);
        other.counts.forEach((level, n) -> sum.merge(level, n, Integer::sum));
        return new Report(sum, Math.min(firstError, other.firstError));
    }
}

` + LOCK + `static Report total = Report.EMPTY;

` + ALL + main(`Random random = new Random(2);
String[] lines = new String[100_000];
for (int i = 0; i < lines.length; i++) lines[i] = Level.values()[random.nextInt(3)] + " zdarzenie " + i;
runThreads(4, number -> {
    Report own = Report.of(lines, number * 25_000, (number + 1) * 25_000); // cała praca bez blokady
    synchronized (LOCK) {
        total = total.merge(own);
    }
});
System.out.println(total);
System.out.println("tyle samo: " + total.equals(Report.of(lines, 0, lines.length))); // true`) },
  },
  quiz: {
    1: Q('A', 'Czym jest sekcja krytyczna?', ['Kodem na wspólnych danych, w którym jest naraz jeden wątek', 'Najdłuższą metodą w programie', 'Kodem, który obsługuje wyjątki i błędy krytyczne', 'Fragmentem uruchamianym przed startem wątków'], 'Obejmuje cały zestaw kroków, które muszą się wydarzyć razem.'),
    2: Q('D', 'Co jest złego w zbyt szerokim bloku synchronized?', ['Wynik jest losowy', 'Blokada się nie zwalnia', 'Kod się nie kompiluje', 'Inne wątki czekają bez potrzeby'], 'Wynik będzie dobry, ale praca, która mogła iść równolegle, idzie po kolei.'),
    3: Q('D', 'Czy szerszy blok daje bardziej poprawny wynik niż dobrze dobrany wąski?', ['Tak, zawsze', 'Tak, przy ponad 4 wątkach', 'Nie, szeroki daje wynik gorszy', 'Nie, wynik jest taki sam'], 'Gdy wąski blok obejmuje wszystkie potrzebne kroki, szerszy dodaje tylko czekanie.'),
    4: Q('D', 'Którą linię wynieść z bloku?', ['if (stock > 0)', 'stock--;', 'sold++;', 'sendMail(client);'], 'Mail nie rusza wspólnych pól, a trwa długo. Pozostałe tworzą jedną całość.'),
    5: Q('A', 'Jak długi ma być blok synchronized?', ['Jak najkrótszy, ale z całym zestawem kroków', 'Zawsze jedna linia', 'Od początku do końca metody', 'Tyle linii, ile jest wspólnych pól'], 'Zbyt krótki rozrywa kroki, które muszą być razem.'),
    6: Q('A', 'Czy zapytanie do bazy powinno być w bloku synchronized?', ['Zwykle nie, bo wszyscy na nie czekają', 'Tak, baza tego wymaga', 'Tak, bo wynik zapytania jest wspólny', 'Nie, bo blokada przerwie połączenie z bazą'], 'Jedna wolna odpowiedź zatrzymałaby wszystkie wątki. Spójność w bazie zapewnia transakcja.'),
    7: Q('B', 'Każdy wątek liczy w zmiennej lokalnej i raz na końcu dodaje wynik do wspólnej sumy. Co to daje?', ['Wynik jest przybliżony', 'Do blokady wchodzi się raz na wątek', 'Nie trzeba czekać na koniec wątków', 'Suma jest znana w każdej chwili pracy'], 'Zamiast miliona wejść są cztery. Wynik jest dokładny po join().'),
    8: Q('D', 'canBuy() i buy() to dwie metody synchronized. Czemu if (canBuy()) buy(); jest błędem?', ['Metody mają różne blokady', 'canBuy() nie zwalnia blokady', 'buy() nigdy się nie wykona', 'Między nimi może kupić ktoś inny'], 'Zrób jedną metodę tryBuy(), która sprawdza i kupuje.'),
    9: Q('D', 'Pola sum i count muszą do siebie pasować. Jak je zmieniać?', ['W dwóch blokach, jeden po drugim', 'Pod dwiema różnymi blokadami', 'Najpierw sum, a count po sekundzie', 'W jednym bloku, i czytać też w jednym'], 'Inaczej ktoś policzy średnią z nowej sumy i starej liczby.'),
    10: Q('A', 'Liczysz skrót pliku ze zmiennej lokalnej. W bloku czy poza?', ['Poza, to własne dane wątku', 'W bloku, bo trwa długo', 'W bloku, bo skrót musi być dokładny', 'Obojętnie, czas będzie zawsze taki sam'], 'Im droższe obliczenie, tym więcej zyskasz, wynosząc je.'),
    11: Q('A', 'Praca bez wspólnych danych staje się 10 razy droższa. Co z różnicą między szerokim a wąskim blokiem?', ['Rośnie', 'Maleje do zera', 'Zostaje taka sama', 'Szeroki blok zaczyna być szybszy'], 'W szerokim cała ta praca idzie po kolei, a w wąskim równolegle.'),
    12: Q('B', 'Zadanie: 90 ms własnej pracy, 10 ms na wspólnych danych. Cztery wątki, wszystko w bloku. Ile to trwa?', ['100 ms', '400 ms', '130 ms', '40 ms'], 'Blok wpuszcza jednego naraz: 4 · 100 ms.'),
    13: Q('B', 'To samo zadanie (90 ms i 10 ms), ale w bloku tylko 10 ms. Ile zajmie czterem wątkom, w przybliżeniu?', ['400 ms', '130 ms', '25 ms', '360 ms'], 'Wspólne 90 ms idzie równolegle, a potem cztery razy po 10 ms w kolejce.'),
    14: Q('D', 'Co wypisze:', ['3', '0', '10', '-1'], 'Oba sprawdzenia odczytały 1, zanim którekolwiek zmniejszyło stan.', M('static int stock = 1;\n\nstatic synchronized boolean canBuy() {\n    return stock > 0;\n}\n\nstatic synchronized void buy() {\n    stock--;\n}', 'boolean first = canBuy();\nboolean second = canBuy(); // drugi klient, zanim pierwszy kupił\nif (first) buy();\nif (second) buy();\nSystem.out.println(stock);')),
    15: Q('B', 'Wątki stoją w kolejce do jednej blokady. Co skróci kolejkę najpewniej?', ['Dodanie kolejnych wątków', 'Krótsza praca w środku bloku', 'Zmiana nazwy blokady', 'Większy priorytet wszystkich wątków'], 'Czekanie zależy od tego, jak długo każdy trzyma blokadę i jak często po nią sięga.'),
    16: Q('D', 'Budujesz napis do dziennika przez String.format(). Co powinno być w bloku?', ['Budowa napisu i dodanie', 'Tylko budowa napisu', 'Nic, lista jest bezpieczna', 'Tylko dodanie do listy'], 'Napis powstaje ze zmiennych lokalnych, więc każdy wątek może go zrobić sam.'),
    17: Q('D', 'Która wersja jest za wąska?', ['Blok ze sprawdzeniem i zapisem', 'Blok z jedną linią count++', 'Blok z dwoma powiązanymi polami', 'Sprawdzenie w jednym bloku, zapis w drugim'], 'Przerwa między blokami wystarczy, żeby decyzja się zestarzała.'),
    18: Q('B', 'Thread.sleep(50) w bloku, 4 wątki, po 10 rund. Ile co najmniej to potrwa?', ['50 ms', '2000 ms', '500 ms', '200 ms'], 'Śpiący trzyma blokadę, więc 40 rund po 50 ms idzie po kolei.'),
    19: Q('A', 'Liczysz słowa w wielkim pliku z 4 wątków. Co jest najszybsze?', ['Własna mapa każdego wątku, łączona na końcu', 'Wspólna HashMap i blok przy każdym słowie', 'Wspólna HashMap bez żadnego bloku', 'Jedna mapa i sleep(1) po każdym słowie'], 'Do wspólnej mapy wchodzisz cztery razy, a nie miliony razy.'),
    20: Q('A', 'Co wypisze:', ['{a=3, b=1}', '{a=2, b=1}', '{a=1, b=1}', '{a=3}'], 'merge() dodaje liczby dla wspólnego klucza, a nowy klucz wstawia.', M('', 'Map<String, Integer> total = new TreeMap<>(Map.of("a", 1));\nMap<String, Integer> own = Map.of("a", 2, "b", 1);\nown.forEach((word, n) -> total.merge(word, n, Integer::sum));\nSystem.out.println(total);')),
    21: Q('C', 'Wolny raport liczy się na wspólnej liście. Jak nie zatrzymywać innych?', ['Liczyć w bloku, ale szybciej wypisywać', 'Liczyć na wspólnej liście bez blokady', 'Skopiować listę w bloku, liczyć na kopii', 'Zatrzymać na ten czas wszystkie inne wątki'], 'Kopia trwa krótko. Raport pokaże stan z chwili jej zrobienia.'),
    22: Q('D', 'Kopia listy ma 5 milionów elementów i robisz ją co sekundę. Jaki jest lepszy pomysł?', ['Kopiować dwa razy na sekundę', 'Czytać listę bez blokady', 'Trzymać blokadę przez cały raport', 'Trzymać na bieżąco gotową sumę'], 'Sumę zmienisz przy każdym dodaniu w tym samym krótkim bloku.'),
    23: Q('C', 'Czytasz dane w bloku, liczysz 2 s poza nim i zapisujesz w drugim bloku. O czym pamiętać?', ['Żeby drugi blok miał inną blokadę', 'Żeby liczyć dokładnie 2 sekundy', 'Żeby sprawdzić, czy dane się nie zmieniły', 'Żeby pierwszy blok był dłuższy niż drugi'], 'Porównaj numer wersji. Gdy jest inny, policz od nowa.'),
    24: Q('C', 'save(version, text) zwróciło false. Co to znaczy?', ['Dokument jest pusty', 'Zabrakło pamięci', 'Ktoś zapisał wcześniej', 'Tekst jest taki sam jak poprzednio'], 'Odczytaj nową wersję i powtórz obliczenie. Zapis na siłę skasowałby cudzą zmianę.'),
    25: Q('B', 'Połowa pracy programu odbywa się pod jedną blokadą. Ile najwyżej razy szybszy będzie z bardzo wieloma wątkami?', ['Tyle, ile jest wątków', '2 razy', '50 razy', '4 razy'], 'Nawet gdy druga połowa skróci się do zera, pierwsza zostaje.'),
    26: Q('B', 'Pod blokadą jest 10% pracy, wątków 10. Przyspieszenie to 1 / (0,1 + 0,9 / 10), czyli około:', ['10 razy', '5,3 razy', '9 razy', '2 razy'], '1 / 0,19 to około 5,3. Granica dla nieskończenie wielu wątków to 10.'),
    27: Q('D', 'Pętla 1 000 000 razy: synchronized { total++; }. Jak zmniejszyć koszt?', ['Podzielić na dwa bloki', 'Dodać Thread.yield()', 'Dać blok w osobnej metodzie', 'Liczyć lokalnie i dodać raz'], 'Każde wejście do zajętej blokady kosztuje znacznie więcej niż samo dodawanie.'),
    28: Q('B', 'Wspólną sumę oglądają na żywo użytkownicy, a dodajesz ją raz na końcu. Co im przeszkadza?', ['Suma będzie za duża', 'Długo widzą starą wartość', 'Nie mogą odczytać liczby typu long', 'Blokada nie wpuści czytających'], 'Dobry kompromis to dodawanie porcjami, np. co 1000 zdarzeń.'),
    29: Q('B', 'Co wypisze:', ['4000 4000', '4000 4', '4 4000', '4 4'], 'Suma jest pełna, a do bloku każdy z czterech wątków wszedł raz.', M('static int total, entries;\n\nstatic synchronized void add(int value) {\n    total += value;\n    entries++;\n}', 'Thread[] threads = new Thread[4];\nfor (int i = 0; i < 4; i++) {\n    threads[i] = new Thread(() -> {\n        int own = 0;\n        for (int j = 0; j < 1000; j++) own++;\n        add(own);\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(total + " " + entries);')),
    30: Q('A', 'Cena brakuje w pamięci podręcznej, a pobranie trwa 2 s. Czemu nie pobierać jej w bloku?', ['Czekaliby też ci, których ceny już są', 'Pobrana cena byłaby niewidoczna', 'Blok nie może zwracać wartości', 'Mapa usunęłaby pozostałe ceny'], 'Jedna blokada pilnuje całej mapy, więc stoją też odczyty innych kluczy.'),
    31: Q('A', 'Pobierasz cenę poza blokiem. Dwa wątki mogą pobrać tę samą. Kiedy to jest w porządku?', ['Gdy podwójne pobranie jest tylko stratą czasu', 'Gdy pobranie obciąża konto klienta', 'Nigdy, zawsze trzeba blokować wszystko', 'Gdy ceny są typu double, a nie BigDecimal'], 'Gdy pobranie ma być jedno, użyj computeIfAbsent() albo FutureTask na klucz.'),
    32: Q('B', 'Czemu drugi blok pamięci podręcznej używa putIfAbsent(), a nie put()?', ['put() nie działa w bloku', 'Ktoś mógł już zapisać wartość', 'putIfAbsent() pobiera dane z sieci', 'put() zwalnia blokadę za wcześnie'], 'Dzięki temu wszyscy dostaną tę samą, pierwszą zapisaną wartość.'),
    33: Q('C', 'ConcurrentHashMap.computeIfAbsent() z 5-sekundowym pobieraniem w środku. Jaki jest skutek?', ['Mapa zgubi inne wpisy', 'Pobranie wykona się dwa razy', 'Część innych zapisów do mapy może czekać', 'Wszystkie odczyty całego programu staną'], 'Na czas obliczenia zajęty jest fragment mapy. Długą pracę lepiej trzymać w FutureTask lub CompletableFuture.'),
    34: Q('B', 'W bloku wywołujesz listener.onSold(). Czemu to ryzykowne?', ['Słuchacz nie zobaczy zmian', 'Nie wiesz, ile potrwa i co zablokuje', 'Słuchacz wykona się dwa razy', 'Blokada przejdzie na słuchacza'], 'W bloku zapamiętaj, co się stało, a słuchacza wywołaj po wyjściu.'),
    35: Q('A', 'Po wyjściu z bloku wypisujesz do logu pole stock. Co jest nie tak?', ['Pole mogło się już zmienić', 'Pole zniknęło po wyjściu z bloku', 'Log wymaga własnej blokady', 'Nic, wartość jest na pewno ta sama'], 'W bloku zapisz wartość do zmiennej lokalnej i ją wypisz.'),
    36: Q('B', 'Co wypisze:', ['5 5', '4 5', '4 4', '5 4'], 'Zmienna lokalna zapamiętała stan po pierwszej zmianie. Pole zmieniło się dalej.', M('static int value = 3;\n\nstatic synchronized int increment() {\n    value++;\n    return value;\n}', 'int mine = increment();\nincrement(); // ktoś inny\nSystem.out.println(mine + " " + value);')),
    37: Q('C', 'Blok trwa 0,1 mikrosekundy i prawie nikt na niego nie czeka. Co zrobić?', ['Rozbić na trzy mniejsze', 'Usunąć synchronized', 'Zostawić prosty kod', 'Zamienić na wait() i notify()'], 'Skracanie ma sens, gdy jest kolejka albo coś wolnego w środku.'),
    38: Q('C', 'Która praca zawsze powinna wyjść z bloku, nawet bez pomiarów?', ['Dodawanie dwóch liczb', 'Porównanie wspólnego pola', 'Czekanie na sieć', 'Zapis do wspólnego pola typu int'], 'Sieć odpowiada w milisekundach lub sekundach, a czasem wcale.'),
    39: Q('A', 'Plik zapisujesz partiami. Co robi krótki blok?', ['Podmienia listę oczekujących na pustą', 'Zapisuje plik linia po linii', 'Czeka, aż dysk skończy zapis', 'Sortuje wpisy według czasu dodania'], 'Zabrana lista należy już do jednego wątku, więc zapis nie wymaga blokady.'),
    40: Q('C', 'W którym miejscu sprawdzać parametry metody, np. kwota > 0?', ['W bloku, na końcu', 'W bloku, po zmianie pól', 'Przed blokiem', 'W osobnym wątku, już po wykonaniu operacji'], 'Parametry są własne. Błędne żądanie nie zajmie wtedy blokady.'),
    41: Q('C', 'Co wypisze:', ['true', 'wyjątek', 'false', 'nic'], 'Wersja zmieniła się z 0 na 1, więc zapis oparty na wersji 0 jest odrzucony.', M('static int version = 0;\n\nstatic synchronized boolean save(int expected) {\n    if (version != expected) return false;\n    version++;\n    return true;\n}', 'int mine = version;\nsave(0); // ktoś inny zapisał\nSystem.out.println(save(mine));')),
    42: Q('C', 'Czemu pole sharedCounter chronisz tą samą blokadą w szerokim i wąskim wariancie?', ['Bo blokada mierzy czas', 'Bo druga blokada się nie skompiluje', 'Bo tylko wspólna blokada wyklucza wątki', 'Bo jedna klasa może mieć najwyżej jedną blokadę'], 'Zmienia się zasięg bloku, a nie to, kto pilnuje pola.'),
    43: Q('C', 'Dwa niezależne liczniki pod jedną blokadą. Kiedy je rozdzielić?', ['Zawsze', 'Gdy jeden jest typu long', 'Gdy pomiar pokazuje, że wątki czekają', 'Gdy oba muszą się zawsze zgadzać ze sobą'], 'Osobne blokady pomagają przy dużym ruchu. Powiązanych pól rozdzielać nie wolno.'),
    44: Q('D', 'Sprzedaż zmienia stan, a potem dopisuje fakturę do listy. Raport ma widzieć oba albo nic. Co w bloku?', ['Tylko stan', 'Tylko lista', 'Nic, jeśli lista jest bezpieczna', 'Stan i dopisanie do listy'], 'O granicach decyduje to, co musi się zgadzać, a nie liczba linii.'),
    45: Q('D', 'Pierwszy i ostatni krok ruszają wspólne dane, a środkowy nie. Co można zrobić, żeby skrócić blok?', ['Wyjąć środkowy i zrobić dwa bloki', 'Usunąć blokadę z ostatniego kroku', 'Uruchomić środkowy krok dwa razy', 'Wykonać środkowy wcześniej, przed blokiem'], 'Dwa bloki rozerwałyby całość. Przeniesienie działa, gdy środkowy nie zależy od pierwszego.'),
    46: Q('C', 'Kod liczy cenę na podstawie wspólnego rabatu, a rabat może się zmienić. Jak to zrobić dobrze?', ['Czytać rabat bez blokady dwa razy', 'Liczyć cenę w bloku przez 2 sekundy', 'Skopiować rabat w bloku, liczyć na kopii', 'Zakazać zmiany rabatu do końca dnia'], 'Zamówienie dostanie rabat z jednej, konkretnej chwili.'),
    47: Q('C', 'Co mierzy najlepiej, czy blok jest za długi?', ['Liczba linii w bloku', 'Rozmiar pliku z klasą', 'Czas czekania na wejście', 'Liczba pól oznaczonych jako private'], 'Pokazuje go Java Flight Recorder (zdarzenie Java Monitor Blocked) albo własny pomiar.'),
    48: Q('C', 'Pomiar pokazał, że wąska wersja nie jest szybsza. Jaki może być powód?', ['Pomiar był zbyt dokładny', 'synchronized nie działa', 'Praca poza blokiem jest bardzo tania', 'Wątki mają różne nazwy i różne numery'], 'Gdy w środku i na zewnątrz jest prawie nic, zostaje sam koszt blokady.'),
    49: Q('B', 'Pomiar uruchamiasz raz, zaraz po starcie programu. Co go zniekształca?', ['Nazwa klasy Main', 'JVM dopiero się rozgrzewa', 'Kolejność importów', 'Zbyt mała liczba komentarzy w kodzie'], 'Najpierw wykonaj próbę na rozgrzewkę, a potem kilka pomiarów. Do poważnych porównań służy JMH.'),
    50: Q('D', 'cost() liczy wynik, którego nikt nie używa. Co może zrobić JIT w teście szybkości?', ['Policzyć go dwa razy', 'Zapisać go do pliku', 'Rzucić wyjątek', 'Pominąć całe obliczenie'], 'Dodaj wynik do zmiennej i jej użyj, bo inaczej zmierzysz pustą pętlę.'),
    51: Q('A', 'Co wypisze:', ['0 zostało 1', '1 zostało 0', '1 zostało 1', '0 zostało 0'], 'Prośba o 2 sztuki przy stanie 1 została odrzucona w całości.', M('static int left = 1;\n\nstatic synchronized int take(int count) {\n    if (left < count) return 0;\n    left -= count;\n    return count;\n}', 'System.out.println(take(2) + " zostało " + left);')),
    52: Q('A', 'Rezerwujesz 3 produkty. Drugiego brakuje. Jak uniknąć zdjęcia tylko pierwszego?', ['W jednym bloku sprawdzić wszystkie, potem zdjąć', 'Zdejmować po jednym w osobnych blokach', 'Zdjąć pierwszy i wypisać ostrzeżenie', 'Zacząć od produktu o najdłuższej nazwie'], 'Najpierw wszystkie warunki, a dopiero potem zmiany.'),
    53: Q('A', 'W połowie bloku może polecieć wyjątek. Jak ułożyć kroki?', ['Najpierw to, co może zawieść, zmiany na końcu', 'Najpierw zmiany, sprawdzenia na końcu', 'Zmiany i sprawdzenia na przemian', 'Kolejność nie ma znaczenia, bo blokada cofa zmiany'], 'synchronized niczego nie cofa. Zostałby stan zmieniony do połowy.'),
    54: Q('A', 'Aktualizujesz avg i count. Czemu nie wystarczą AtomicLong i AtomicInteger?', ['Nowa średnia wymaga obu wartości z jednej chwili', 'Klasy atomowe nie potrafią dodawać', 'Średnia nie może być liczbą całkowitą', 'Klasy atomowe działają tylko w jednym wątku'], 'Między odczytem dwóch pól ktoś może zmienić jedno z nich.'),
    55: Q('D', 'Metoda ma 40 linii, z czego 3 ruszają wspólne pola. Od czego zacząć poprawkę?', ['Od synchronized na całej metodzie', 'Od podziału klasy na 40 metod', 'Od usunięcia tych trzech linii', 'Od zebrania tych linii obok siebie'], 'Gdy stoją razem, wystarczy jeden krótki blok albo mała metoda synchronized.'),
    56: Q('D', 'Co może być w bloku bez szkody dla szybkości?', ['Odczyt pliku', 'Oczekiwanie na inny wątek', 'Zapytanie do serwera', 'Kilka prostych operacji na polach'], 'Proste operacje trwają nanosekundy. Pozostałe mogą trwać dowolnie długo.'),
    57: Q('B', 'Wątek w bloku czeka na wynik innego wątku, który potrzebuje tej samej blokady. Co się stanie?', ['Drugi wejdzie poza kolejką', 'Oba utkną', 'Pierwszy odda blokadę', 'Poleci InterruptedException'], 'Nigdy nie wołaj future.get() ani join() z blokadą w ręku.'),
    58: Q('B', 'Czy sam odczyt jednego wspólnego pola int to też sekcja krytyczna?', ['Nie, odczyt niczego nie psuje', 'Tak, inaczej możesz widzieć starą wartość', 'Nie, jeśli pole jest prywatne', 'Tak, ale tylko przy ponad dwóch wątkach'], 'Weź tę samą blokadę. Gdy to jedyne pole, wystarczy volatile lub AtomicInteger.'),
    59: Q('B', 'Co wypisze:', ['1', '2', '3', '0'], 'Kopia powstała, gdy lista miała dwa elementy. Późniejsze dodanie jej nie zmienia.', M('static final List<String> ORDERS = new ArrayList<>(List.of("a", "b"));\n\nstatic List<String> copy() {\n    synchronized (ORDERS) {\n        return List.copyOf(ORDERS);\n    }\n}', 'List<String> report = copy();\nsynchronized (ORDERS) {\n    ORDERS.add("c");\n}\nSystem.out.println(report.size());')),
    60: Q('D', 'Która para kroków może być w dwóch osobnych blokach?', ['Sprawdzenie miejsca i rezerwacja', 'Odjęcie z konta A i dodanie do B', 'Zmiana sumy i liczby', 'Zwiększenie licznika odwiedzin i licznika błędów'], 'Te liczniki nie zależą od siebie. Pozostałe pary muszą być całością.'),
    61: Q('B', 'Autor obejmuje blokiem całą metodę „na wszelki wypadek”. Jak to ocenisz?', ['Świetnie, to najlepsza praktyka', 'Poprawne, ale trzeba zajrzeć, co wolnego jest w środku', 'Zawsze błędne', 'Bez znaczenia, blokada nic nie kosztuje'], 'Dla krótkiej metody to dobry wybór. Dla metody z siecią już nie.'),
    62: Q('D', 'Która blokada pasuje do pola static używanego przez wiele obiektów?', ['this', 'Zmienna lokalna', 'new Object() w metodzie', 'private static final Object'], 'Sekcja krytyczna działa tylko wtedy, gdy wszyscy używają tego samego obiektu.'),
    63: Q('A', '8 wątków, po 100 000 wejść do tej samej blokady. Zmieniasz na porcje po 100. Ile wejść zostaje razem?', ['8000', '800000', '1000', '80'], '8 · 100 000 / 100. Wspólna suma jest wtedy opóźniona najwyżej o jedną porcję na wątek.'),
    64: Q('A', 'Porcje po 1000 i wątek kończy z 300 w zmiennej lokalnej. Co zrobić?', ['Dodać resztę po pętli', 'Pominąć, to mało', 'Zaokrąglić do 1000', 'Zacząć pętlę od nowa'], 'To częsty błąd przy porcjach: ostatnia, niepełna ginie.'),
    65: Q('C', 'Co wypisze:', ['9', '10', '12', '3'], 'Trzy pełne porcje po 3 i reszta 3 dają razem wszystkie 12 zdarzeń.', M('static int total;\n\nstatic synchronized void add(int value) {\n    total += value;\n}', 'int own = 0;\nfor (int i = 1; i <= 12; i++) {\n    own++;\n    if (own == 3 && i < 12) {\n        add(own);\n        own = 0;\n    }\n}\nadd(own);\nSystem.out.println(total);')),
    66: Q('D', 'Dwa wątki łączą swoje mapy ze wspólną HashMap bez bloku. Co grozi?', ['Nic, każdy ma własną mapę', 'Mapy zamienią się miejscami', 'Kompilator zgłosi błąd', 'Zgubione wpisy we wspólnej mapie'], 'Własne mapy są bezpieczne, ale chwila łączenia to sekcja krytyczna.'),
    67: Q('C', 'Wartość ze wspólnego pola jest potrzebna w długiej pętli. Jak ją czytać?', ['W bloku obejmującym całą pętlę', 'Bez bloku przy każdym obrocie', 'Raz w bloku do zmiennej lokalnej', 'Dwa razy na obrót i porównywać'], 'Pętla pracuje wtedy na jednej, stałej wartości.'),
    68: Q('A', 'Zadanie przerwania pętli ma działać od razu, a flagę kopiujesz raz przed pętlą. Co jest źle?', ['Pętla nie zauważy późniejszej zmiany', 'Kopia flagi blokuje inne wątki', 'Flaga nie może być zmienną lokalną', 'Nic, kopia zmieni się razem z polem'], 'Kopia jest dobra dla ustawień jednego zadania, a sygnał stop czytaj w każdym obrocie z pola volatile.'),
    69: Q('C', 'Co jest lepszą nazwą metody, która sprawdza i kupuje w jednym bloku?', ['check()', 'isAvailable()', 'tryBuy()', 'getStockAndMaybeLater()'], 'Zwraca true albo false, więc wywołujący nie musi sprawdzać osobno.'),
    70: Q('D', 'Klasa ma isEmpty() i pop(), obie synchronized. Jak dać wątkom bezpieczne zdejmowanie?', ['Kazać im wołać isEmpty() dwa razy', 'Usunąć synchronized z isEmpty()', 'Dodać sleep() w pop()', 'Dodać tryPop() zwracające Optional'], 'Klasa sama łączy kroki, zamiast liczyć na pamięć każdego, kto jej używa.'),
    71: Q('C', 'Wywołujący napisał synchronized (stack) { if (!stack.isEmpty()) stack.pop(); }. Kiedy to działa?', ['Nigdy', 'Zawsze', 'Gdy stos używa this jako blokady', 'Gdy stos ma mniej niż 100 elementów'], 'Gdy stos ma prywatną blokadę, ten blok pilnuje innego obiektu.'),
    72: Q('A', 'Dwie wątpliwe linie: nie wiesz, czy ruszają wspólne dane. Co zrobić najpierw?', ['Sprawdzić, skąd są obiekty, których używają', 'Usunąć je z programu', 'Dać im osobną blokadę', 'Uruchomić program raz i zobaczyć wynik'], 'Jeśli nie da się ustalić, zostaw je w bloku. Lepszy wolniejszy niż błędny.'),
    73: Q('A', 'Zapis logu w bloku trwa 5 ms, żądań jest 1000 na sekundę. Co się stanie?', ['Kolejka będzie rosła bez końca', 'Każde żądanie potrwa dokładnie 5 ms', 'Logi zapiszą się równolegle', 'Nic, 5 ms to bardzo mało'], 'Blokada przepuści najwyżej 200 żądań na sekundę (1000 ms / 5 ms).'),
    74: Q('A', 'Blok trwa 2 ms. Ile operacji na sekundę najwyżej przejdzie przez tę blokadę?', ['500', '2000', '200', 'Tyle, ile jest wątków'], '1000 ms / 2 ms. Liczba wątków i rdzeni tego nie zmieni.'),
    75: Q('C', 'Skróciłeś blok z 2 ms do 0,5 ms. Ile operacji na sekundę może przejść?', ['500', '1000', '2000', '4000'], '1000 / 0,5. Krótszy blok podnosi granicę całego programu.'),
    76: Q('B', 'Metoda w bloku woła inną metodę klasy, a ta czyta plik. Jak to zauważyć?', ['Plik zniknie z dysku', 'Trzeba prześledzić wywołania w środku', 'Kompilator pokaże ostrzeżenie', 'Nazwa metody zawsze zawiera słowo „file”'], 'Wolna praca często ukrywa się o jedno lub dwa wywołania głębiej.'),
    77: Q('C', 'Leniwy obiekt tworzy się 3 s w bloku synchronized przy pierwszym żądaniu. Co to oznacza dla innych?', ['Dostaną null', 'Utworzą własne obiekty', 'Pierwsze żądania poczekają do 3 s', 'Wszystkie następne żądania też będą trwały 3 s'], 'Jeśli to przeszkadza, utwórz obiekt przy starcie programu.'),
    78: Q('D', 'Który opis pasuje do dobrej sekcji krytycznej?', ['Zawiera wszystkie metody klasy', 'Ma zawsze jedną linię', 'Kończy się wysłaniem wyniku', 'Zmienia stan z poprawnego w poprawny'], 'W środku dane mogą chwilowo się nie zgadzać, ale nikt tego nie zobaczy.'),
    79: Q('C', 'Kiedy suma i liczba mogą się chwilowo nie zgadzać?', ['Nigdy', 'Zawsze poza blokiem', 'Tylko w środku bloku', 'Gdy czyta je jeden wątek po zakończeniu pracy'], 'Przed wyjściem z bloku wszystko musi znów pasować.'),
    80: Q('B', 'Co wypisze:', ['true', 'false', 'wyjątek', 'różnie'], 'Po addSum() suma to 5, a liczba nadal 0. Między metodami dane się nie zgadzają.', M('static int count, sum;\n\nstatic synchronized void addSum() { sum += 5; }\n\nstatic synchronized void addCount() { count++; }\n\nstatic synchronized boolean ok() { return sum == count * 5; }', 'addSum();\nboolean between = ok(); // tu może zajrzeć inny wątek\naddCount();\nSystem.out.println(between);')),
    81: Q('D', 'Zamiast bloku na dużej mapie wątki dostają osobne zakresy kluczy. Co to daje?', ['Mapa zajmuje mniej pamięci', 'Klucze są posortowane', 'Można usunąć join()', 'Każdy ma własne dane, więc nie czeka'], 'Podział pracy bywa skuteczniejszy niż skracanie bloku.'),
    82: Q('B', 'Wspólna lista wyników, a każdy wątek zna swój numer. Jak uniknąć blokady?', ['Lista typu LinkedList', 'Tablica i zapis pod własnym numerem', 'Dodawanie na początek listy', 'Usypianie wątków na losowy czas'], 'main czyta tablicę po join(), więc widzi wszystkie zapisy.'),
    83: Q('C', 'Zadania w puli zwracają wynik przez Future, a main je sumuje. Gdzie jest sekcja krytyczna?', ['W każdym zadaniu', 'W metodzie submit()', 'Nie ma jej w Twoim kodzie', 'W pętli main, która odczytuje kolejne wyniki'], 'Sumuje jeden wątek. O przekazanie wyników dba Future.'),
    84: Q('D', 'Dwa bloki z tą samą blokadą stoją obok siebie i nic ich nie dzieli. Co zrobić?', ['Dać im różne blokady', 'Wstawić między nie sleep()', 'Zamienić je miejscami', 'Połączyć je w jeden'], 'Jedno wejście zamiast dwóch i brak przerwy, w którą ktoś mógłby wejść.'),
    85: Q('C', 'Blok ma 30 linii i sprawdza trzy powiązane warunki. Czy trzeba go skracać?', ['Tak, granica to 10 linii', 'Tak, każdy warunek do osobnego bloku', 'Nie, jeśli wszystkie muszą być razem i są szybkie', 'Nie, ale trzeba dodać drugą blokadę'], 'Liczy się czas i spójność, a nie liczba linii.'),
    86: Q('B', 'Dzielisz blokadę, a potem okazuje się, że jeden warunek dotyczy obu części. Co robić?', ['Sprawdzać go bez blokady', 'Wrócić do jednej blokady dla tych danych', 'Sprawdzać go raz dziennie', 'Dodać do klasy trzecią, niezależną blokadę'], 'Dane, które musisz porównywać ze sobą, mają mieć wspólną ochronę.'),
    87: Q('D', 'Która zmiana jest niebezpieczna?', ['Wyniesienie formatowania napisu', 'Wyniesienie sprawdzenia parametru', 'Wyniesienie wysyłki maila', 'Wyniesienie sprawdzenia stanu magazynu'], 'Decyzja o sprzedaży zależy od stanu, więc musi być razem ze zmianą.'),
    88: Q('C', 'Mail wysyłasz po bloku, a program pada między sprzedażą a mailem. Jak nie zgubić maila?', ['Wrócić z mailem do bloku', 'Wysłać mail przed sprzedażą', 'Zapisać zadanie wysyłki razem ze sprzedażą', 'Wysyłać każdy mail trzy razy na wszelki wypadek'], 'W bazie robi się to w jednej transakcji. Osobny wątek potem wysyła zapisane zadania.'),
    89: Q('B', 'Czemu lepiej mieć małą metodę synchronized add() niż bloki rozrzucone po całym programie?', ['Metody są szybsze niż bloki', 'Ochrona jest w jednym miejscu', 'Bloki nie działają poza klasą', 'Metoda nie potrzebuje żadnej blokady'], 'Nikt nie zapomni o blokadzie, bo do pola nie ma innej drogi.'),
    90: Q('A', 'Co wypisze:', ['130', '400', '100', '220'], 'Równoległe 90 ms i cztery razy 10 ms w kolejce.', M('static int estimate(int threads, int own, int locked) {\n    return own + threads * locked;\n}', 'System.out.println(estimate(4, 90, 10));')),
    91: Q('B', 'Zmierzono: blokada zajęta przez 95% czasu. Co mówi ten wynik?', ['Program działa z pełną wydajnością', 'Więcej wątków prawie nic nie da', 'Blokada jest zepsuta', 'Trzeba dodać drugi procesor'], 'Przez blokadę przechodzi już prawie tyle, ile się da.'),
    92: Q('A', 'Zamiast skracać blok, można zmienić dane. Który pomysł usuwa blokadę przy odczycie?', ['Niezmienny obiekt w polu volatile', 'Dłuższa nazwa blokady', 'Dwa takie same pola int', 'Odczyt pola w osobnym wątku'], 'Czytający biorą cały gotowy obiekt, a piszący podstawia nowy.'),
    93: Q('B', 'Wątek ma blokadę A i wchodzi do krótkiej metody synchronized innego obiektu B. Kiedy to groźne?', ['Zawsze', 'Gdy ktoś inny bierze B, a potem A', 'Gdy B ma mniej pól niż A', 'Gdy metoda B zwraca wartość'], 'Powstaje koło i zakleszczenie. Skracając blok A tak, by nie wołał B, usuwasz ryzyko.'),
    94: Q('C', 'Kto powinien decydować, czy potrzebne jest sprawdzenie i zmiana razem?', ['Użytkownik klasy przy każdym wywołaniu', 'Kompilator', 'Autor klasy, dając jedną metodę', 'Wątek, który pierwszy wejdzie do bloku'], 'Metoda withdraw() ze sprawdzeniem w środku nie zostawia miejsca na błąd.'),
    95: Q('B', 'W teście wąska wersja daje 19 998 zamiast 20 000. Co zrobiono źle?', ['Test trwał za krótko', 'Z bloku wyjęto coś, co musiało w nim być', 'Wątków było za mało', 'Zegar komputera się spóźnił'], 'Najpierw poprawność. Wróć do szerszego bloku i sprawdź każdą wyjętą linię.'),
    96: Q('A', 'Bilet trzeba zarezerwować na czas płatności (5 minut). Czy trzymać blokadę 5 minut?', ['Nie, zapisz stan „zarezerwowany do 12:05”', 'Tak, inaczej ktoś go kupi', 'Tak, ale tylko w nocy', 'Nie, wystarczy sprawdzić miejsce po płatności'], 'Rezerwacja to dane, a nie blokada. Zmiana stanu trwa chwilę, a po czasie miejsce wraca.'),
    97: Q('D', 'Dlaczego sprawdzenie po zakończeniu wątków nie wymaga bloku?', ['Bo main ma wyższy priorytet', 'Bo dane są już kopią', 'Bo blokada przestała istnieć', 'Bo po join() nikt już nie zmienia danych'], 'join() daje też widoczność zmian. Gdy inne wątki nadal pracują, blok jest potrzebny.'),
    98: Q('C', 'Który kod jest dobry dla licznika wizyt z logiem?', ['synchronized { count++; writeLog(count); }', 'count++; synchronized { writeLog(count); }', 'int n; synchronized { n = ++count; } writeLog(n);', 'synchronized { count++; } writeLog(count);'], 'Zmiana i zapamiętanie są razem, a wolny zapis poza blokiem używa własnej kopii.'),
    99: Q('D', 'Od czego zacząć, gdy program z blokadami jest za wolny?', ['Od usunięcia blokad', 'Od podwojenia liczby wątków', 'Od zamiany wszystkich na static', 'Od znalezienia blokady, na którą się czeka'], 'Kilka zrzutów wątków zwykle wystarczy, by wskazać jedno winne miejsce.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Razem to, co musi być razem, reszta poza blokiem', 'Im mniej linii w bloku, tym zawsze lepiej', 'Cała metoda w bloku, bo tak najbezpieczniej', 'Blok jest potrzebny tylko przy zapisie danych'], 'Najpierw wyznacz całość, a potem usuń z niej wszystko, co wolne i zbędne.'),
  },
  grafiki: [
    { plik: 'q-czas', pytania: [12, 13, 11, 90], svg: ['warstwy', { title: '4 wątki: 90 ms własnej pracy, 10 ms wspólnej',
      alt: 'Wszystko w bloku 400 ms, tylko wspólna część w bloku 130 ms.',
      rows: [{ name: 'wszystko w bloku', desc: '4 razy po 100 ms, po kolei', tag: '400 ms', tone: 'no' }, { name: 'w bloku 10 ms', desc: '90 ms naraz, potem 4 razy 10 ms', tag: '130 ms', tone: 'ok' }], note: 'To przybliżenie: zakłada, że wszystkie wątki dojdą do bloku razem.' }] },
    { plik: 'q-przerwa', pytania: [8, 14, 17, 87, 95], svg: ['przeplyw', { title: 'Blok za wąski: ostatnia sztuka',
      alt: 'Klient 1 widzi 1, klient 2 widzi 1, klient 1 odejmuje do 0, klient 2 do minus 1.',
      steps: [{ code: 'klient 1', lines: ['blok: stan 1,', 'jest towar'], tone: 'net' }, { code: 'klient 2', lines: ['blok: stan 1,', 'jest towar'], tone: 'host' }, { code: 'klient 1', lines: ['blok: stan 0'], tone: 'net' }, { code: 'klient 2', lines: ['blok:', 'stan -1'], tone: 'no' }],
      note: 'Każdy krok był chroniony, ale decyzja i zmiana nie były razem.' }] },
    { plik: 'q-przepustowosc', pytania: [73, 74, 75, 91], svg: ['warstwy', { title: 'Ile operacji na sekundę przepuści blokada?',
      alt: 'Blok 5 ms 200 operacji, 2 ms 500, pół milisekundy 2000.',
      rows: [{ name: 'blok 5 ms', desc: '1000 ms / 5 ms', tag: '200', tone: 'no' }, { name: 'blok 2 ms', desc: '1000 ms / 2 ms', tag: '500', tone: 'host' }, { name: 'blok 0,5 ms', desc: '1000 ms / 0,5 ms', tag: '2000', tone: 'ok' }], note: 'To górna granica, bez względu na liczbę wątków.' }] },
    { plik: 'q-granica', pytania: [25, 26], svg: ['warstwy', { title: 'Największe możliwe przyspieszenie',
      alt: 'Po kolei 50 procent: 2 razy, 10 procent: 10 razy, 1 procent: 100 razy.',
      rows: [{ name: '50% po kolei', desc: '10 wątków da 1,8 razy', tag: 'max 2 razy', tone: 'no' }, { name: '10% po kolei', desc: '10 wątków da 5,3 razy', tag: 'max 10 razy', tone: 'host' }, { name: '1% po kolei', desc: '10 wątków da 9,2 razy', tag: 'max 100 razy', tone: 'ok' }], note: 'Wzór: 1 / (s + (1 - s) / n), s to część pracy pod blokadą.' }] },
    { plik: 'q-cache', pytania: [30, 31, 32], svg: ['przeplyw', { title: 'Pobieranie poza blokadą',
      alt: 'Blok sprawdza mapę, pobieranie bez blokady, blok zapisuje putIfAbsent.',
      steps: [{ code: 'blok 1', lines: ['czy cena', 'już jest?'], tone: 'vio' }, { code: 'pobieranie', lines: ['2 s,', 'nikt nie czeka'], tone: 'ok' }, { code: 'blok 2', lines: ['putIfAbsent()'], tone: 'vio' }],
      note: 'Dwa wątki mogą pobrać to samo, ale zapisze się jedna wartość.' }] },
  ],
};
