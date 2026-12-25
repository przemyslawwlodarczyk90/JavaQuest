// 03/13 StreamsAdvanced
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Strumień nie musi pochodzić z listy. Może sam tworzyć dane: kolejne liczby, daty, losowe wartości. Nauczysz się go zatrzymywać, wybierać z niego kawałek, rozpakowywać listy w listach i wygodnie liczyć na liczbach.' },
    { naglowek: 'Czym są prymitywne strumienie — i czym NIE są', nowyNaglowek: 'Strumienie liczb', tekst: '`IntStream`, `LongStream` i `DoubleStream` trzymają zwykłe liczby zamiast obiektów. Dzięki temu są lżejsze i mają gotowe `sum()`, `average()` i `max()`.\n\nTo osobne typy, a nie `Stream<Integer>` pod inną nazwą. Żeby przejść z jednego do drugiego, używasz `mapToInt(...)` w jedną stronę, a `boxed()` lub `mapToObj(...)` w drugą.' },
    { naglowek: 'iterate() jako maszyna licząca kolejne liczby, generate() jako automat losujący', nowyNaglowek: 'iterate() jak licznik, generate() jak kostka', tekst: '`iterate` działa jak licznik kilometrów: następna wartość powstaje z poprzedniej. `generate` działa jak rzut kostką: kolejny wynik nie pamięta poprzednich. Oba mogą działać bez końca.' },
    { naglowek: 'Cztery sposoby na strumień liczb od 1 do 5', tekst: 'Do zwykłego zakresu wybierz `rangeClosed`. `iterate` przyda się, gdy krok jest inny niż 1.', kod: `System.out.println(IntStream.range(1, 6).boxed().toList());                    // [1, 2, 3, 4, 5], bez 6
System.out.println(IntStream.rangeClosed(1, 5).boxed().toList());              // [1, 2, 3, 4, 5], razem z 5
System.out.println(Stream.iterate(1, n -> n + 1).limit(5).toList());           // [1, 2, 3, 4, 5]
System.out.println(Stream.iterate(1, n -> n <= 5, n -> n + 1).toList());       // [1, 2, 3, 4, 5]` },
    { naglowek: 'limit i skip — kontrola rozmiaru strumienia', nowyNaglowek: 'limit i skip', tekst: '`limit(n)` bierze najwyżej n pierwszych elementów. `skip(n)` pomija n pierwszych. Kolejność ma znaczenie.', kod: `List<Integer> liczby = List.of(1, 2, 3, 4, 5, 6);

System.out.println(liczby.stream().skip(2).limit(3).toList()); // [3, 4, 5]
System.out.println(liczby.stream().limit(3).skip(2).toList()); // [3]`, grafika: { plik: 'kolejnosc', svg: ['warstwy', {
      title: 'Liczby 1 do 6: skip(2) i limit(3)',
      alt: 'skip przed limit daje 3, 4, 5. limit przed skip zostawia najpierw 1, 2, 3, a po pominięciu dwóch tylko 3.',
      rows: [{ name: 'skip(2)', desc: 'zostaje 3 4 5 6', tag: 'potem limit(3)', tone: 'net' }, { name: 'wynik', desc: 'trzy pierwsze z tego', tag: '3 4 5', tone: 'ok' }, { name: 'limit(3)', desc: 'zostaje 1 2 3', tag: 'potem skip(2)', tone: 'host' }, { name: 'wynik', desc: 'bez dwóch pierwszych', tag: '3', tone: 'no' }],
      note: 'Do stronicowania zawsze: najpierw skip, potem limit.' }] } },
    { naglowek: 'Praktyczny przypadek: paginacja i spłaszczanie', nowyNaglowek: 'Strony wyników i listy w listach', tekst: 'Przed stroną nr n jest (n − 1) · rozmiar elementów i tyle trzeba pominąć. `flatMap` wysypuje zawartość wewnętrznych list do jednego strumienia.', kod: `List<Integer> numery = List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
int strona = 2, rozmiar = 3;
System.out.println(numery.stream().skip((strona - 1) * rozmiar).limit(rozmiar).toList()); // [4, 5, 6]

List<List<Integer>> listy = List.of(List.of(1, 2, 3), List.of(4, 5), List.of(6));
int suma = listy.stream()
        .flatMap(List::stream)
        .mapToInt(n -> n)
        .sum();
System.out.println(suma); // 21` },
    { naglowek: 'Co dzieje się przy Stream.iterate(seed, fn).limit(n)', nowyNaglowek: 'Co po kolei robi iterate z limitem', tekst: 'Weźmy `Stream.iterate(1, n -> n * 2).limit(4).toList()`.\n\n1. `iterate` i `limit` tylko zapisują plan.\n2. `toList()` prosi o pierwszy element i dostaje 1.\n3. Prosi o następny: 1 · 2 = 2, potem 4, potem 8.\n4. Po czwartym `limit` mówi „dość” i nikt nie pyta o kolejny.\n\nElementy powstają dopiero na żądanie. Dlatego strumień bez końca w ogóle może działać.', grafika: { plik: 'iterate', svg: ['przeplyw', {
      title: 'Stream.iterate(1, n -> n * 2).limit(4)',
      alt: 'Kolejne elementy 1, 2, 4, 8 powstają z poprzednich przez mnożenie przez 2. Po czwartym limit zatrzymuje pracę.',
      steps: [{ code: '1', lines: ['początek'], tone: 'net' }, { code: '2', lines: ['1 · 2'], tone: 'net' }, { code: '4', lines: ['2 · 2'], tone: 'net' }, { code: '8', lines: ['4 · 2'], tone: 'net' }, { code: 'limit', lines: ['dość,', '16 nie powstanie'], tone: 'ok' }],
      note: 'Bez limit() następne liczby powstawałyby bez końca.' }] } },
    { naglowek: 'iterate() z warunkiem stopu (Java 9+) nie wymaga limit()', nowyNaglowek: 'iterate() z warunkiem i takeWhile()', tekst: '`Stream.iterate(0, n -> n < 100, n -> n + 15)` działa jak pętla `for`: początek, warunek, krok. Daje 0, 15, 30, 45, 60, 75, 90.\n\n`takeWhile(warunek)` robi to samo w środku łańcucha: bierze elementy, dopóki warunek jest prawdziwy, i kończy na pierwszym niepasującym. `filter` by nie skończył, tylko szukał dalej.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Strony wyników: `skip` i `limit`.\n- Dane do testów: `generate` albo `iterate`.\n- Terminy co tydzień: `iterate` z `plusWeeks(1)`.\n- Wszystkie pozycje ze wszystkich zamówień: `flatMap`.\n- Sumy i średnie: `mapToInt` i `mapToDouble`.' },
    { naglowek: 'Pułapka: nieskończony strumień bez limit() ani warunku stopu', nowyNaglowek: 'Pułapka: strumień, który nigdy się nie kończy', tekst: '`generate` i `iterate` z dwoma argumentami nie mają końca. Gdy zabraknie `limit`, program pracuje bez przerwy, aż skończy mu się pamięć.\n\nTo samo grozi, gdy `limit` stoi za `sorted()` albo gdy filtr nie znajdzie tylu elementów, ile chcesz.' },
    { naglowek: 'iterate() bez limit() ani warunku stopu', tekst: 'Nie uruchamiaj tego: `toList()` czeka na ostatni element, którego nie ma.', kod: `List<Integer> liczby = Stream.iterate(1, n -> n + 1)
        .toList(); // nigdy nie skończy` },
    { naglowek: 'Naprawa: limit() albo wariant z warunkiem stopu', nowyNaglowek: 'Naprawa: limit() albo warunek', tekst: 'Wiesz, ile elementów chcesz? `limit`. Wiesz, do jakiej wartości? Warunek.', kod: `System.out.println(Stream.iterate(1, n -> n + 1).limit(5).toList());             // [1, 2, 3, 4, 5]
System.out.println(Stream.iterate(1, n -> n < 40, n -> n * 3).toList());         // [1, 3, 9, 27]` },
    { naglowek: 'Kiedy iterate/generate, kiedy zwykłe źródło', nowyNaglowek: 'Które źródło wybrać', tekst: '- Kolejne liczby całkowite: `IntStream.range` lub `rangeClosed`.\n- Następny element wynika z poprzedniego: `iterate`.\n- Każdy element osobno, np. losowy: `generate`.\n- Dane już są w liście: `lista.stream()`.\n- Prosta pętla `for` bywa czytelniejsza. Nie zamieniaj jej na siłę.' },
    { naglowek: 'Katalog metod: IntStream / LongStream / DoubleStream i generowanie strumieni', nowyNaglowek: 'Katalog metod', tekst: 'Źródła:\n- `IntStream.range(a, b)`: bez b,\n- `IntStream.rangeClosed(a, b)`: razem z b,\n- `IntStream.of(3, 7)`,\n- `Stream.iterate(start, krok)`: bez końca,\n- `Stream.iterate(start, warunek, krok)`: z końcem,\n- `Stream.generate(dostawca)`: bez końca.\n\nKawałek strumienia:\n- `limit(n)`, `skip(n)`,\n- `takeWhile(warunek)`: bierz, dopóki pasuje,\n- `dropWhile(warunek)`: pomijaj, dopóki pasuje.\n\nStrumienie liczb:\n- `sum()`: dla `IntStream` wynik też jest typu `int`, więc uważaj na przepełnienie,\n- `average()`, `min()`, `max()`: wynik w pudełku, bo strumień mógł być pusty,\n- `summaryStatistics()`: wszystko naraz.\n\nZamiana:\n- `mapToInt`, `mapToLong`, `mapToDouble`: na liczby,\n- `boxed()`: na obiekty `Integer`,\n- `mapToObj(f)`: na dowolne obiekty,\n- `flatMap`, `flatMapToInt`: rozpakuj.\n\nOd Javy 24 jest też `gather(...)`, np. z `Gatherers.windowFixed(5)` dzieli strumień na paczki po 5.', kod: `IntSummaryStatistics s = IntStream.rangeClosed(1, 10).summaryStatistics();
System.out.println(s.getSum() + " " + s.getAverage()); // 55 5.5

System.out.println(IntStream.rangeClosed(1, 3).mapToObj(n -> "nr " + n).toList()); // [nr 1, nr 2, nr 3]

List<Integer> oceny = List.of(5, 4, 1, 6);
System.out.println(oceny.stream().takeWhile(n -> n > 3).toList()); // [5, 4]
System.out.println(oceny.stream().dropWhile(n -> n > 3).toList()); // [1, 6]
System.out.println(oceny.stream().filter(n -> n > 3).toList());    // [5, 4, 6]

System.out.println(Stream.generate(Math::random).limit(3).count()); // 3` },
    { naglowek: 'Podsumowanie', tekst: '`iterate` tworzy następny element z poprzedniego, `generate` każdy osobno. Oba potrzebują końca: `limit`, `takeWhile` albo warunku. `skip` i `limit` wycinają stronę. `flatMap` rozpakowuje listy w listach. `IntStream` liczy na zwykłych liczbach i ma gotowe sumy i średnie.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Wypisz liczby od 1 do 10, używając Stream.iterate i limit.', hint: 'Bez limit() program nigdy by nie skończył.', solution: imp('stream.Stream') + `public static void main(String[] args) {
    Stream.iterate(1, n -> n + 1)
        .limit(10)
        .forEach(n -> System.out.print(n + " ")); // 1 2 3 4 5 6 7 8 9 10
    System.out.println();
}` },
    2: { prompt: 'Z liczb od 1 do 15 pomiń pierwsze 5 i zbierz resztę do listy.', hint: 'boxed() zamienia IntStream na Stream<Integer>, z którego można zrobić listę.', solution: imp('stream.IntStream') + `public static void main(String[] args) {
    System.out.println(IntStream.rangeClosed(1, 15).skip(5).boxed().toList()); // [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
}` },
    3: { prompt: 'Lista liczb od 1 do 20, na stronie 4 elementy. Napisz metodę page(lista, numer, rozmiar) i wypisz strony 3 i 6.', hint: 'Przed stroną 3 są dwie strony, czyli 8 elementów. Strony 6 nie ma, więc wyjdzie pusta lista.', solution: imp('List', 'stream.IntStream') + `static List<Integer> page(List<Integer> list, int number, int size) {
    return list.stream().skip((long) (number - 1) * size).limit(size).toList();
}

public static void main(String[] args) {
    List<Integer> numbers = IntStream.rangeClosed(1, 20).boxed().toList();
    System.out.println(page(numbers, 3, 4)); // [9, 10, 11, 12]
    System.out.println(page(numbers, 6, 4)); // []
}` },
    4: { prompt: 'Wypisz 10 pierwszych potęg liczby 3, zaczynając od 1. Dla ilu potęg wystarczy typ int?', hint: 'Każda następna to poprzednia razy 3. Do większej liczby potęg użyj long: zacznij od 1L.', solution: imp('stream.Stream') + `public static void main(String[] args) {
    System.out.println(Stream.iterate(1, n -> n * 3).limit(10).toList()); // [1, 3, 9, 27, 81, 243, 729, 2187, 6561, 19683]
    long fits = Stream.iterate(1L, n -> n * 3).takeWhile(n -> n <= Integer.MAX_VALUE).count();
    System.out.println(fits); // 20, dalej int się przepełnia
}` },
    5: { prompt: 'Wypisz 0, 7, 14, ... dopóki liczba jest mniejsza niż 50. Użyj iterate z trzema argumentami.', hint: 'Jak w pętli for: początek, warunek, krok.', solution: imp('stream.Stream') + `public static void main(String[] args) {
    System.out.println(Stream.iterate(0, n -> n < 50, n -> n + 7).toList()); // [0, 7, 14, 21, 28, 35, 42, 49]
}` },
    6: { prompt: 'Zrób przez Stream.generate linię z 20 znaków "-". Porównaj z metodą repeat().', hint: 'generate() i limit(20), a na końcu Collectors.joining().', solution: imp('stream.Collectors', 'stream.Stream') + `public static void main(String[] args) {
    String line = Stream.generate(() -> "-").limit(20).collect(Collectors.joining());
    System.out.println(line);
    System.out.println(line.equals("-".repeat(20))); // true, a repeat() jest prostsze
}` },
    7: { prompt: 'Wylosuj 5 liczb od 0 do 99 przez Stream.generate. Zrób to samo przez random.ints().', hint: 'nextInt(100) daje liczby od 0 do 99. ints(5, 0, 100) to gotowy strumień pięciu liczb.', solution: imp('Random', 'stream.Stream') + `public static void main(String[] args) {
    Random random = new Random();
    System.out.println(Stream.generate(() -> random.nextInt(100)).limit(5).toList());
    System.out.println(random.ints(5, 0, 100).boxed().toList());
}` },
    8: { prompt: 'Lista list {{"a","b"},{},{"c"},{"d","e","f"}}. Zrób jedną płaską listę.', hint: 'flatMap(List::stream). Pusta lista po prostu nic nie dołoży.', solution: imp('List') + `public static void main(String[] args) {
    List<List<String>> nested = List.of(List.of("a", "b"), List.of(), List.of("c"), List.of("d", "e", "f"));
    System.out.println(nested.stream().flatMap(List::stream).toList()); // [a, b, c, d, e, f]
}` },
    9: { prompt: 'Wypisz liczby z IntStream.range(1, 5) i z IntStream.rangeClosed(1, 5). Czym się różnią?', hint: 'range działa jak i < 5, a rangeClosed jak i <= 5.', solution: imp('stream.IntStream') + `public static void main(String[] args) {
    System.out.println(IntStream.range(1, 5).boxed().toList());       // [1, 2, 3, 4]
    System.out.println(IntStream.rangeClosed(1, 5).boxed().toList()); // [1, 2, 3, 4, 5]
}` },
    10: { prompt: 'Policz sumę i średnią liczb od 1 do 20. Zrób to dwoma strumieniami, a potem jednym.', hint: 'summaryStatistics() daje sumę i średnią w jednym przejściu.', solution: imp('IntSummaryStatistics', 'stream.IntStream') + `public static void main(String[] args) {
    System.out.println(IntStream.rangeClosed(1, 20).sum());                 // 210
    System.out.println(IntStream.rangeClosed(1, 20).average().orElse(0));   // 10.5
    IntSummaryStatistics stats = IntStream.rangeClosed(1, 20).summaryStatistics();
    System.out.println(stats.getSum() + " " + stats.getAverage());          // 210 10.5
}` },
    11: { prompt: 'Wypisz 15 pierwszych liczb Fibonacciego przez Stream.iterate z parą {obecna, następna}.', hint: 'Z pary {a, b} następna to {b, a + b}. Do wyniku weź pierwszą liczbę pary.', solution: imp('stream.Stream') + `public static void main(String[] args) {
    System.out.println(Stream.iterate(new long[]{ 0, 1 }, p -> new long[]{ p[1], p[0] + p[1] })
        .limit(15)
        .map(p -> p[0])
        .toList()); // [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377]
}` },
    12: { prompt: 'Zdania {"Java jest super", "Strumienie są potężne", "Kod jest czytelny"}. Rozbij je na słowa, usuń powtórki i policz słowa dłuższe niż 3 litery.', hint: 'Arrays.stream(s.split(" ")) robi strumień słów z jednego zdania. flatMap łączy je w jeden.', solution: imp('Arrays', 'List') + `public static void main(String[] args) {
    long count = List.of("Java jest super", "Strumienie są potężne", "Kod jest czytelny").stream()
        .flatMap(s -> Arrays.stream(s.split(" ")))
        .distinct()
        .filter(w -> w.length() > 3)
        .count();
    System.out.println(count); // 6: Java, jest, super, Strumienie, potężne, czytelny
}` },
    13: { prompt: 'Lista {"kot","pies","kaczka"}. Zbierz wszystkie różne litery w kolejności alfabetycznej i podaj ich liczbę.', hint: 'chars() daje liczby. mapToObj(c -> (char) c) zamieni je na znaki.', solution: imp('List') + `public static void main(String[] args) {
    List<Character> letters = List.of("kot", "pies", "kaczka").stream()
        .flatMap(w -> w.chars().mapToObj(c -> (char) c))
        .distinct()
        .sorted()
        .toList();
    System.out.println(letters + " " + letters.size()); // [a, c, e, i, k, o, p, s, t, z] 10
}` },
    14: { prompt: 'Z nieskończonego strumienia 1, 2, 3, ... wybierz 10 pierwszych liczb parzystych. Potem uzyskaj je bez filtra.', hint: 'filter przed limit. Bez filtra: zacznij od 2 i dodawaj 2.', solution: imp('stream.Stream') + `public static void main(String[] args) {
    System.out.println(Stream.iterate(1, n -> n + 1).filter(n -> n % 2 == 0).limit(10).toList());
    System.out.println(Stream.iterate(2, n -> n + 2).limit(10).toList());
    // dwa razy [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]
}` },
    15: { prompt: 'Wygeneruj 5 kolejnych numerów od 1000: przez generate() z AtomicInteger, a potem przez iterate(). Który sposób jest prostszy?', hint: 'Zwykłej zmiennej int lambda nie może zmieniać, stąd AtomicInteger. iterate() pamięta poprzedni numer samo.', solution: imp('concurrent.atomic.AtomicInteger', 'stream.Stream') + `public static void main(String[] args) {
    AtomicInteger counter = new AtomicInteger(1000);
    System.out.println(Stream.generate(counter::getAndIncrement).limit(5).toList()); // [1000, 1001, 1002, 1003, 1004]
    System.out.println(Stream.iterate(1000, n -> n + 1).limit(5).toList());          // to samo, bez licznika
}` },
    16: { prompt: 'Zrób listę napisów "Rok 1", "Rok 2", ..., "Rok 5".', hint: 'mapToObj zamienia każdą liczbę int na obiekt. Zwykłe map() na IntStream musi zwracać int.', solution: imp('stream.IntStream') + `public static void main(String[] args) {
    System.out.println(IntStream.rangeClosed(1, 5).mapToObj(n -> "Rok " + n).toList()); // [Rok 1, Rok 2, Rok 3, Rok 4, Rok 5]
}` },
    17: { prompt: 'Lista {"3","8","15","4","22","7"}. Zamień napisy na liczby i policz sumę parzystych.', hint: 'mapToInt(Integer::parseInt), filter i sum().', solution: imp('List') + `public static void main(String[] args) {
    System.out.println(List.of("3", "8", "15", "4", "22", "7").stream()
        .mapToInt(Integer::parseInt)
        .filter(n -> n % 2 == 0)
        .sum()); // 8 + 4 + 22 = 34
}` },
    18: { prompt: 'Tablica {{1,2,3},{4,5,6},{7,8,9}}. Policz sumę wszystkich liczb, a potem listę sum wierszy.', hint: 'Suma całości: flatMapToInt(Arrays::stream). Sumy wierszy: map(row -> Arrays.stream(row).sum()).', solution: imp('Arrays') + `public static void main(String[] args) {
    int[][] matrix = {{ 1, 2, 3 }, { 4, 5, 6 }, { 7, 8, 9 }};
    System.out.println(Arrays.stream(matrix).flatMapToInt(Arrays::stream).sum());            // 45
    System.out.println(Arrays.stream(matrix).map(row -> Arrays.stream(row).sum()).toList()); // [6, 15, 24]
}` },
    19: { prompt: 'Ze strumienia liczb od 1 do 100 wybierz elementy od jedenastego do dwudziestego. Sprawdź, co wyjdzie po zamianie skip z limit.', hint: 'limit(10) na początku zostawi liczby od 1 do 10, a skip(10) pominie je wszystkie.', solution: imp('stream.IntStream') + `public static void main(String[] args) {
    System.out.println(IntStream.rangeClosed(1, 100).skip(10).limit(10).boxed().toList()); // [11, 12, ..., 20]
    System.out.println(IntStream.rangeClosed(1, 100).limit(10).skip(10).boxed().toList()); // []
}` },
    20: { prompt: 'Zrób listę kwadratów liczb od 1 do 10. Nie używaj licznika poza strumieniem.', hint: 'Zakres liczb i map(n -> n * n) wystarczą. generate() z licznikiem tylko by tu przeszkadzał.', solution: imp('stream.IntStream') + `public static void main(String[] args) {
    System.out.println(IntStream.rangeClosed(1, 10).map(n -> n * n).boxed().toList());
    // [1, 4, 9, 16, 25, 36, 49, 64, 81, 100]
}` },
    21: { prompt: 'Mapa {"owoce":["jabłko","banan"], "warzywa":["marchew","banan"], "zboża":["pszenica"]}. Zbierz wszystkie słowa z list do jednej, bez powtórek i alfabetycznie.', hint: 'values().stream() daje strumień list, a flatMap(List::stream) ich zawartość.', solution: imp('List', 'Map') + `public static void main(String[] args) {
    Map<String, List<String>> categories = Map.of(
        "owoce", List.of("jabłko", "banan"),
        "warzywa", List.of("marchew", "banan"),
        "zboża", List.of("pszenica"));
    System.out.println(categories.values().stream()
        .flatMap(List::stream)
        .distinct()
        .sorted()
        .toList()); // [banan, jabłko, marchew, pszenica]
}` },
    22: { prompt: 'Do nieskończonego strumienia dodaj peek() z wypisywaniem, a potem limit(3) i forEach(). Ile razy odezwie się peek() i w jakiej kolejności?', hint: 'Elementy powstają pojedynczo, dopiero na żądanie forEach().', solution: imp('stream.Stream') + `public static void main(String[] args) {
    Stream.iterate(1, n -> n + 1)
        .peek(n -> System.out.println("powstaje " + n))
        .limit(3)
        .forEach(n -> System.out.println("  wynik " + n));
    // powstaje 1, wynik 1, powstaje 2, wynik 2, powstaje 3, wynik 3
}` },
    23: { prompt: 'Napisz isPrime(int) i wybierz 20 pierwszych liczb pierwszych z nieskończonego strumienia.', hint: 'Nie wiadomo z góry, do jakiej liczby trzeba dojść, więc iterate i limit pasują lepiej niż zakres.', solution: imp('stream.Stream') + `static boolean isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; i++)
        if (n % i == 0) return false;
    return true;
}

public static void main(String[] args) {
    System.out.println(Stream.iterate(2, n -> n + 1)
        .filter(n -> isPrime(n))
        .limit(20)
        .toList()); // [2, 3, 5, 7, ..., 67, 71]
}` },
    24: { prompt: 'Listy {1,2,3} i {"A","B"}. Zrób wszystkie pary: "1-A", "1-B", "2-A" i tak dalej.', hint: 'Dla każdej liczby zrób strumień par z całą drugą listą. flatMap połączy te strumienie.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(1, 2, 3);
    List<String> letters = List.of("A", "B");
    System.out.println(numbers.stream()
        .flatMap(n -> letters.stream().map(l -> n + "-" + l))
        .toList()); // [1-A, 1-B, 2-A, 2-B, 3-A, 3-B]
}` },
    25: { prompt: 'Lista {2,5,1,7,3}. Policz sumy narastające: {2,7,8,15,18}. Raz strumieniem z subList(), raz zwykłą pętlą. Który sposób wykonuje mniej pracy?', hint: 'subList(0, i + 1) sumuje za każdym razem od początku. Pętla pamięta poprzednią sumę.', solution: imp('ArrayList', 'List', 'stream.IntStream') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(2, 5, 1, 7, 3);

    List<Integer> slow = IntStream.range(0, numbers.size())
        .map(i -> numbers.subList(0, i + 1).stream().mapToInt(n -> n).sum())
        .boxed().toList();
    System.out.println(slow); // [2, 7, 8, 15, 18], ale 15 dodawań

    List<Integer> fast = new ArrayList<>();
    int sum = 0;
    for (int n : numbers) {
        sum += n;
        fast.add(sum);
    }
    System.out.println(fast); // to samo, 5 dodawań
}` },
    26: { prompt: 'Trzy poziomy list: {{{1,2},{3}},{{4,5,6}},{{7},{8,9}}}. Rozpakuj je do końca i policz sumę liczb.', hint: 'Jeden flatMap zdejmuje jeden poziom, więc potrzebujesz dwóch.', solution: imp('List') + `public static void main(String[] args) {
    List<List<List<Integer>>> deep = List.of(
        List.of(List.of(1, 2), List.of(3)),
        List.of(List.of(4, 5, 6)),
        List.of(List.of(7), List.of(8, 9)));
    System.out.println(deep.stream()
        .flatMap(List::stream)  // strumień list liczb
        .flatMap(List::stream)  // strumień liczb
        .mapToInt(n -> n)
        .sum()); // 45
}` },
    27: { prompt: 'Z nieskończonego strumienia 1, 2, 3, ... bierz liczby, dopóki ich kwadrat jest mniejszy niż 500. Podaj ostatnią z nich. Co by się stało z filter() zamiast takeWhile()?', hint: 'filter() po liczbie 22 szukałby dalej bez końca.', solution: imp('List', 'stream.Stream') + `public static void main(String[] args) {
    List<Integer> numbers = Stream.iterate(1, n -> n + 1)
        .takeWhile(n -> n * n < 500)
        .toList();
    System.out.println(numbers.size() + " liczb, ostatnia " + numbers.get(numbers.size() - 1)); // 22 liczb, ostatnia 22
}` },
    28: { prompt: 'Podziel liczby od 1 do 23 na paczki po 5. Napisz metodę batches(lista, rozmiar), która zwraca listę list.', hint: 'Początki paczek to 0, 5, 10, ... Koniec ostatniej ogranicz przez Math.min. Od Javy 24 robi to też gather(Gatherers.windowFixed(5)).', solution: imp('List', 'stream.IntStream') + `static <T> List<List<T>> batches(List<T> list, int size) {
    return IntStream.iterate(0, start -> start < list.size(), start -> start + size)
        .mapToObj(start -> list.subList(start, Math.min(start + size, list.size())))
        .toList();
}

public static void main(String[] args) {
    List<Integer> numbers = IntStream.rangeClosed(1, 23).boxed().toList();
    batches(numbers, 5).forEach(System.out::println); // [1, 2, 3, 4, 5] ... [21, 22, 23]
}` },
    29: { prompt: 'Wylosuj dokładnie 10 różnych liczb od 1 do 50. Użyj generate(), distinct() i limit(). Dlaczego distinct() musi stać przed limit()?', hint: 'limit(10) na początku weźmie 10 losowań, a po usunięciu powtórek może ich zostać mniej.', solution: imp('List', 'Random', 'stream.Stream') + `public static void main(String[] args) {
    Random random = new Random();
    List<Integer> numbers = Stream.generate(() -> random.nextInt(50) + 1)
        .distinct()  // pomija te, które już były
        .limit(10)   // kończy, gdy zbierze się 10 różnych
        .toList();
    System.out.println(numbers.size()); // 10
    // Uwaga: limit(60) nigdy by nie skończył, bo różnych liczb jest tylko 50
}` },
    30: { prompt: 'Zrób dwa strumienie po 5 liczb: 0, 10, 20, ... oraz 1, 11, 21, ... Wypisz je na przemian: 0, 1, 10, 11, 20, ...', hint: 'Zbierz oba do list. Dla każdego miejsca i zrób strumień z dwóch elementów i połącz je przez flatMap.', solution: imp('List', 'stream.IntStream', 'stream.Stream') + `public static void main(String[] args) {
    List<Integer> a = Stream.iterate(0, n -> n + 10).limit(5).toList();
    List<Integer> b = Stream.iterate(1, n -> n + 10).limit(5).toList();
    System.out.println(IntStream.range(0, a.size())
        .boxed()
        .flatMap(i -> Stream.of(a.get(i), b.get(i)))
        .toList()); // [0, 1, 10, 11, 20, 21, 30, 31, 40, 41]
}` },
  },
  quiz: {
    1: Q('D', 'Lista ma 100 wyników, a chcesz pokazać 10 pierwszych. Co dopiszesz do strumienia?', ['skip(10)', 'filter(10)', 'count(10)', 'limit(10)'], 'Bierze najwyżej tyle elementów. Gdy będzie ich mniej, pokaże, ile jest.'),
    2: Q('D', 'Plik ma na początku wiersz z nagłówkami. Jak go pominąć w strumieniu wierszy?', ['limit(1)', 'filter(1)', 'takeWhile(1)', 'skip(1)'], 'Pomija podaną liczbę elementów z przodu, a resztę przepuszcza.'),
    3: Q('B', 'Stream.iterate(1, n -> n + 1).toList() bez limit(). Co się stanie?', ['Dostaniesz 100 liczb', 'Program będzie zbierał bez końca', 'Dostaniesz pustą listę', 'Błąd kompilacji'], 'toList() czeka na ostatni element, którego nie ma. W końcu zabraknie pamięci.'),
    4: Q('A', 'Co wypisze:', ['[4, 5, 6]', '[3, 4, 5]', '[1, 2, 3]', '[]'], 'Pomija 1, 2 i 3, a potem bierze trzy następne.', M('', 'System.out.println(IntStream.rangeClosed(1, 10).skip(3).limit(3).boxed().toList());')),
    5: Q('D', 'Sklep pokazuje produkty stronami. Która para metod to załatwi?', ['filter i map', 'sorted i distinct', 'iterate i generate', 'skip i limit'], 'Najpierw pomijasz wcześniejsze strony, potem bierzesz jedną.'),
    6: Q('B', 'Na stronie są 4 produkty. Ile pominiesz, żeby pokazać trzecią stronę?', ['4', '8', '12', '3'], 'Przed nią są dwie strony po 4 produkty. Wzór: (numer − 1) · rozmiar.'),
    7: Q('D', 'lista.stream().skip(2).limit(3); i średnik. Co się wykonało?', ['Pominięcie i wybranie', 'Tylko pominięcie', 'Zmieniła się lista', 'Nic'], 'To kroki pośrednie. Bez końcowego, np. toList(), strumień nie rusza.'),
    8: Q('A', 'Co da limit(0)?', ['Pusty strumień', 'Wszystkie elementy', 'Wyjątek', 'Pierwszy element'], 'Najwyżej zero elementów, czyli żaden. Wyjątek poleci dopiero przy liczbie ujemnej.'),
    9: Q('A', 'Są 2 strony wyników, a ktoś prosi o dziesiątą. Co da skip() i limit()?', ['Pustą listę', 'Wyjątek', 'Ostatnią stronę', 'Pierwszą stronę'], 'Pominięto wszystko, co było. Możesz spokojnie pokazać „brak wyników”.'),
    10: Q('B', 'Co wypisze:', ['[4, 5, 6]', '[3]', '[1, 2, 3]', '[3, 4, 5]'], 'limit(3) zostawia 1, 2, 3, a skip(2) usuwa z nich dwie pierwsze.', M('', 'System.out.println(IntStream.rangeClosed(1, 6).limit(3).skip(2).boxed().toList());')),
    11: Q('C', 'Stream.iterate(5, n -> n + 5). Jakie liczby powstaną?', ['5, 5, 5…', '1, 2, 3…', '5, 10, 15…', '0, 5, 10…'], 'Pierwsza to wartość początkowa, a każda następna powstaje z poprzedniej.'),
    12: Q('B', 'Ile elementów ma strumień ze Stream.iterate(1, n -> n + 1)?', ['Dziesięć', 'Nie ma końca', 'Jeden', 'Tyle, ile pamięci'], 'O tym, ile ich naprawdę powstanie, decyduje reszta łańcucha, np. limit().'),
    13: Q('B', 'Co oznacza środkowy argument w iterate(1, n -> n < 100, n -> n * 2)?', ['Krok', 'Warunek, dopóki idziemy dalej', 'Liczbę elementów', 'Początek'], 'Układ jest taki sam jak w pętli for: początek, warunek, krok.'),
    14: Q('C', 'Co wypisze:', ['[0, 15, 30, 45]', '[0, 15]', '[0, 15, 30]', '[15, 30, 45]'], 'Następna byłaby 45, a ona nie spełnia już warunku n < 40, więc strumień się kończy.', M('', 'System.out.println(Stream.iterate(0, n -> n < 40, n -> n + 15).toList());')),
    15: Q('C', 'Czy iterate z warunkiem potrzebuje jeszcze limit()?', ['Tak, zawsze', 'Tak, przy liczbach', 'Nie, warunek sam kończy', 'Nie, bo ma 10 elementów'], 'Pod jednym względem trzeba uważać: warunek musi kiedyś przestać być prawdziwy.'),
    16: Q('C', 'Fibonacci potrzebuje dwóch poprzednich liczb. Co będzie elementem iterate()?', ['Pojedyncza liczba', 'Cała lista', 'Para liczb', 'Losowa liczba'], 'Z {a, b} robisz {b, a + b}. iterate() pamięta tylko jeden element, więc musi mieścić obie.'),
    17: Q('A', 'Stream.iterate(1, n -> n * 2). Jaki będzie piąty element?', ['16', '32', '10', '8'], 'Kolejno 1, 2, 4, 8, 16. Pierwszy element to 1, a nie 2.'),
    18: Q('C', 'Dlaczego piszesz Stream.iterate(...), a nie lista.iterate(...)?', ['Lista jest za mała', 'To skrót', 'Tworzy nowy strumień z niczego', 'Lista nie ma strumieni'], 'Dane nie pochodzą z kolekcji, tylko z wartości początkowej i kroku.'),
    19: Q('C', 'Dwa razy uruchamiasz iterate(1, n -> n + 3).limit(4). Czy wyniki będą te same?', ['Nie, są losowe', 'Drugi zacznie od 13', 'Tak', 'Drugi będzie pusty'], 'Taki sam początek i krok dają to samo. Losowość pojawia się dopiero, gdy sam ją włożysz.'),
    20: Q('B', 'Chcesz 100 pierwszych liczb pierwszych. Czemu iterate, a nie zakres?', ['Zakres nie ma filter()', 'Nie wiesz, gdzie zakres skończyć', 'iterate zna liczby pierwsze', 'Zakres jest losowy'], 'iterate idzie tak daleko, jak trzeba, a limit(100) zatrzymuje po setnej znalezionej.'),
    21: Q('A', 'Symulujesz rzuty kostką. Które źródło pasuje?', ['generate()', 'iterate()', 'range()', 'skip()'], 'Rzut nie zależy od poprzedniego. iterate() podsuwałby ci poprzedni wynik bez potrzeby.'),
    22: Q('C', 'Ile elementów ma Stream.generate(() -> "x")?', ['Jeden', 'Zero', 'Nie ma końca', 'Dziesięć'], 'Lambda będzie wołana tak długo, jak długo ktoś prosi o następny.'),
    23: Q('D', 'generate(Math::random).limit(3). Ile razy zawołane zostanie Math.random()?', ['Raz', 'Dwa razy', 'Bez końca', 'Trzy razy'], 'Osobno dla każdego elementu, dlatego liczby są różne.'),
    24: Q('C', 'double r = Math.random(); potem generate(() -> r).limit(3). Co wyjdzie?', ['Trzy różne liczby', 'Same zera', 'Trzy razy ta sama liczba', 'Błąd kompilacji'], 'Losowanie odbyło się raz, przed strumieniem. Lambda oddaje tylko zapamiętany wynik.'),
    25: Q('D', 'Potrzebujesz numerów 1000, 1001, 1002. Co jest najprostsze?', ['generate() z licznikiem', 'generate(() -> 1000)', 'random.ints()', 'iterate(1000, n -> n + 1)'], 'Następny numer wynika z poprzedniego, więc osobny licznik nie jest potrzebny.'),
    26: Q('C', 'int i = 0; generate(() -> i++). Czemu się nie kompiluje?', ['generate() nie przyjmuje liczb', 'Brakuje limit()', 'Lambda nie może zmieniać zmiennej lokalnej', 'i jest za małe'], 'Obejściem jest AtomicInteger, czyli obiekt, którego zmienna się nie zmienia. Zwykle wystarcza jednak iterate().'),
    27: Q('B', 'generate(kostka).limit(5).distinct(). Ile różnych liczb dostaniesz?', ['Zawsze 5', 'Od 1 do 5', 'Zawsze 6', 'Zero'], 'Było pięć rzutów, a część mogła się powtórzyć. Po usunięciu powtórek zostaje mniej.'),
    28: Q('A', 'A jeśli chcesz dokładnie 5 różnych wyników?', ['distinct() przed limit(5)', 'limit(5) przed distinct()', 'Dwa razy distinct()', 'limit(6)'], 'Wtedy limit liczy już tylko różne. Pilnuj, by tyle różnych w ogóle istniało, bo inaczej program nie skończy.'),
    29: Q('C', 'generate(() -> losuj(1, 6)).distinct().limit(7).toList(). Co się stanie?', ['7 liczb', '6 liczb', 'Program nie skończy', 'Wyjątek'], 'Różnych wyników jest tylko sześć, a siódmego strumień szuka bez końca.'),
    30: Q('B', 'random.nextInt(6). Czemu do rzutu kostką dodajesz 1?', ['Bo jest za wolne', 'Bo daje liczby od 0 do 5', 'Bo daje od 1 do 5', 'Bo pomija szóstkę'], 'Górna granica nigdy nie wypada. Po dodaniu masz od 1 do 6.'),
    31: Q('A', 'Każdy autor ma listę książek. Chcesz jeden strumień książek. Co wybierzesz?', ['flatMap(a -> a.ksiazki().stream())', 'map(a -> a.ksiazki())', 'filter(a -> a.ksiazki())', 'limit(a.ksiazki())'], 'map() dałby strumień list, po jednej na autora.'),
    32: Q('D', 'Co wypisze:', ['[[1], [2, 3]]', '3', '[1, 5]', '[1, 2, 3]'], 'Pusta lista nic nie dokłada, a z pozostałych wysypują się liczby.', M('', 'System.out.println(Stream.of(List.of(1), List.<Integer>of(), List.of(2, 3))\n        .flatMap(List::stream)\n        .toList());')),
    33: Q('C', 'Z listy zdań chcesz listę słów. Co zwraca lambda w flatMap?', ['Jedno słowo', 'Liczbę słów', 'Strumień słów z jednego zdania', 'Tablicę słów'], 'Np. Arrays.stream(z.split(" ")). Samej tablicy flatMap nie przyjmie.'),
    34: Q('D', 'Ile elementów może powstać z jednego w flatMap?', ['Dokładnie jeden', 'Najwyżej jeden', 'Co najmniej jeden', 'Zero, jeden lub wiele'], 'Tyle, ile jest w zwróconym strumieniu. Pusty strumień po prostu usuwa element.'),
    35: Q('D', 'Firma → działy → pracownicy, czyli listy w listach. Ile razy flatMap, by dojść z listy firm do pracowników?', ['Zero', 'Jeden', 'Trzy', 'Dwa'], 'Raz z firm do działów i raz z działów do pracowników.'),
    36: Q('C', 'Masz int[][] i chcesz od razu sum(). Czego użyjesz?', ['flatMap', 'map', 'flatMapToInt', 'boxed'], 'Dostajesz IntStream, a on ma sum(). Zwykły flatMap oddaje strumień obiektów.'),
    37: Q('B', 'Co wypisze:', ['2', '10', '[3, 7]', '4'], 'Wiersze zostały wysypane do jednego strumienia: 1 + 2 + 3 + 4.', M('', 'int[][] t = {{1, 2}, {3, 4}};\nSystem.out.println(Arrays.stream(t).flatMapToInt(Arrays::stream).sum());')),
    38: Q('D', '4 rozmiary i 3 kolory koszulek. Jak zrobić wszystkie połączenia?', ['concat(rozmiary, kolory)', 'rozmiary.map(kolory)', 'limit(12)', 'flatMap po rozmiarach, w środku map po kolorach'], 'Dla każdego rozmiaru powstaje strumień z trzema kolorami. Razem 12 par.'),
    39: Q('D', 'Strumień Optionali, część pusta. Jak zostawić same wartości?', ['map(Optional::get)', 'filter(null)', 'limit(1)', 'flatMap(Optional::stream)'], 'Puste pudełko zamienia się w pusty strumień i znika. get() rzuciłoby na nim wyjątek.'),
    40: Q('B', 'Mapa: miasto → lista osób. Jak dostać wszystkie osoby?', ['mapa.flatMap()', 'mapa.values().stream().flatMap(List::stream)', 'mapa.keySet().stream()', 'mapa.stream()'], 'values() to zbiór list, a flatMap wysypuje z nich osoby.'),
    41: Q('C', 'Po co osobny IntStream, skoro jest Stream<Integer>?', ['Żeby liczby były posortowane', 'Żeby działał bez końca', 'Bez obiektów i z gotowym sum()', 'Żeby używać go dwa razy'], 'Przy milionach liczb brak pakowania w Integer daje wyraźną różnicę.'),
    42: Q('B', 'Lista ma 5 elementów. Który zakres daje poprawne numery miejsc?', ['rangeClosed(0, 5)', 'range(0, 5)', 'range(1, 5)', 'rangeClosed(1, 5)'], 'Miejsca to 0, 1, 2, 3, 4. Z rangeClosed(0, 5) sięgniesz po miejsce, którego nie ma.'),
    43: Q('D', 'Co wypisze:', ['10', '9', '6', '15'], 'rangeClosed bierze też piątkę: 1 + 2 + 3 + 4 + 5.', M('', 'System.out.println(IntStream.rangeClosed(1, 5).sum());')),
    44: Q('C', 'Dlaczego average() nie zwraca po prostu double?', ['Bo jest za dokładna', 'Bo zwraca int', 'Bo strumień może być pusty', 'Bo trzeba ją zaokrąglić'], 'Średniej z niczego nie ma, dlatego dostajesz OptionalDouble.'),
    45: Q('A', 'Masz OptionalDouble ze średnią. Jak wyjąć liczbę, gdy na pewno jest?', ['getAsDouble()', 'get()', 'toDouble()', 'value()'], 'Pudełka dla liczb mają własne nazwy metod. Gdy pewności nie ma, lepsze orElse(0).'),
    46: Q('B', 'Z numerów 1, 2, 3 robisz obiekty Pokoj. Co wywołasz na IntStream?', ['map(Pokoj::new)', 'mapToObj(Pokoj::new)', 'boxed(Pokoj::new)', 'flatMap(Pokoj::new)'], 'map() na strumieniu liczb musi oddać liczbę.'),
    47: Q('B', 'Co wypisze:', ['[a1a2]', '[a1, a2]', '[1, 2]', '[a, a]'], 'Każda liczba zamienia się w napis z literą na początku.', M('', 'System.out.println(IntStream.of(1, 2).mapToObj(n -> "a" + n).toList());')),
    48: Q('C', 'IntStream nie ma collect(Collectors.toList()) w zwykłej postaci. Co zrobić najpierw?', ['sorted()', 'sum()', 'boxed()', 'limit()'], 'Zamienia liczby int na obiekty Integer, a takie strumienie da się już zbierać do list.'),
    49: Q('D', 'Która linia znajdzie najwyższą cenę bez komparatora?', ['p.stream().max()', 'p.stream().map(Produkt::cena).max()', 'p.max()', 'p.stream().mapToInt(Produkt::cena).max()'], 'Tylko strumień liczb ma max() bez argumentów. Dostaniesz cenę, a nie produkt.'),
    50: Q('B', 'slowa.stream().mapToInt(String::length). Jakiego typu jest wynik?', ['int', 'IntStream', 'Stream<Integer>', 'List<Integer>'], 'To dalej strumień, więc trzeba jeszcze powiedzieć, co z nim zrobić, np. sum().'),
    51: Q('A', 'iterate(2, n -> n + 1), filter(pierwsza) i limit(5). W jakiej kolejności je ustawisz?', ['iterate, filter, limit', 'iterate, limit, filter', 'filter, iterate, limit', 'limit, iterate, filter'], 'Z limitem przed filtrem sprawdzisz tylko 5 kandydatów: 2, 3, 4, 5, 6, a pierwsze są trzy.'),
    52: Q('C', 'Co wypisze:', ['1 2 3 4 5 …', '[1, 2]', '1 2 [1, 2]', '1 2 3 [1, 2]'], 'Trzeci element nigdy nie powstał, bo limit(2) nikogo więcej nie potrzebuje.', M('', 'System.out.println(Stream.iterate(1, n -> n + 1)\n        .peek(n -> System.out.print(n + " "))\n        .limit(2)\n        .toList());')),
    53: Q('A', 'Pomiary z całego roku, ułożone według daty. Chcesz tylko te do końca marca. takeWhile() czy filter()?', ['takeWhile(), bo skończy w marcu', 'filter(), bo skończy w marcu', 'Oba skończą w marcu', 'Żaden nie zadziała'], 'filter() też da dobry wynik, ale sprawdzi cały rok. takeWhile() wymaga, by dane były ułożone.'),
    54: Q('B', 'iterate(1, n -> n + 1).takeWhile(n -> n * n < 30). Jaka będzie ostatnia liczba?', ['6', '5', '29', '30'], '5 · 5 = 25 jeszcze pasuje, a 6 · 6 = 36 już nie i tu strumień się kończy.'),
    55: Q('C', 'Co wypisze:', ['[1, 2, 3]', '[10, 3]', '[1, 2]', '[1, 2, 10]'], 'Na dziesiątce warunek pękł, więc trójki nikt już nie sprawdził.', M('', 'System.out.println(Stream.of(1, 2, 10, 3).takeWhile(n -> n < 5).toList());')),
    56: Q('C', 'Wysyłasz 1000 maili w paczkach po 50. Jak znaleźć początki paczek?', ['range(0, 50)', 'limit(1000)', 'iterate(0, i -> i < 1000, i -> i + 50)', 'generate(() -> 50)'], 'Dostajesz 0, 50, 100… a paczkę wycina subList(i, i + 50). Ostatnią ogranicz przez Math.min.'),
    57: Q('C', 'Potrzebujesz liczb 0, 5, 10, 15. IntStream.range(0, 20, 5) nie istnieje. Co zamiast?', ['range(0, 5)', 'range(5, 20)', 'range(0, 4).map(i -> i * 5)', 'limit(5)'], 'range idzie zawsze co 1. Możesz pomnożyć albo użyć iterate z krokiem 5.'),
    58: Q('B', 'Co wypisze:', ['[1x, 2y]', '[1x, 1y, 2x, 2y]', '[1, 2, x, y]', '[x1, x2, y1, y2]'], 'Najpierw jedynka z każdą literą, potem dwójka z każdą.', M('', 'System.out.println(Stream.of(1, 2)\n        .flatMap(n -> Stream.of("x", "y").map(s -> n + s))\n        .toList());')),
    59: Q('A', 'Sumy narastające dla 2, 5, 1 to...', ['2, 7, 8', '2, 5, 1', '8, 6, 1', '7, 6, 8'], 'Każda to suma wszystkiego od początku: 2, potem 2 + 5, potem 2 + 5 + 1. Pętla zrobi to najprościej.'),
    60: Q('D', 'Chcesz ułożyć elementy dwóch list na przemian. Czy da to Stream.concat()?', ['Tak, zawsze', 'Tak, gdy są równe', 'Tak, z limit()', 'Nie, ustawi jedną za drugą'], 'Idź po numerach miejsc i dla każdego weź element z obu list.'),
    61: Q('A', 'Który łańcuch nigdy się nie skończy?', ['iterate(1, n -> n + 1).forEach(...)', 'iterate(1, n -> n + 1).limit(9).forEach(...)', 'iterate(1, n -> n < 9, n -> n + 1).forEach(...)', 'range(1, 9).forEach(...)'], 'Nic go nie zatrzymuje. Pozostałe mają limit, warunek albo koniec zakresu.'),
    62: Q('A', 'iterate(1, n -> n + 1).filter(n -> n % 7 == 0).limit(3). Co z tego wyjdzie?', ['7, 14, 21', '1, 2, 3', 'Nic, za mało liczb', 'Praca bez końca'], 'Filtr przepuszcza co siódmą, a limit kończy po trzeciej.'),
    63: Q('D', 'iterate(1, n -> n + 2).filter(n -> n % 2 == 0).limit(1). Co się stanie?', ['Dostaniesz 2', 'Dostaniesz 1', 'Pusty wynik', 'Będzie szukać bez końca'], 'Powstają same nieparzyste, więc żadna nie przejdzie, a limit czeka na pierwszą.'),
    64: Q('A', 'Lambda w generate() czasem rzuca wyjątek. Co się stanie ze strumieniem?', ['Przerwie pracę i odda wyjątek', 'Pominie ten element', 'Wstawi null', 'Spróbuje jeszcze raz'], 'Elementy zebrane do tej pory przepadają. Obsłuż błąd wewnątrz lambdy.'),
    65: Q('A', 'generate(licznik::getAndIncrement) na strumieniu równoległym. Na co uważać?', ['Kolejność numerów może być inna', 'Numery się powtórzą', 'Licznik się nie skompiluje', 'Nic się nie zmieni'], 'AtomicInteger wyda każdy numer raz, ale wątki odbierają je w różnym porządku.'),
    66: Q('B', 'Każdy element zamieniasz na dokładnie jeden inny. Czemu map(), a nie flatMap(x -> Stream.of(f(x)))?', ['flatMap() da zły wynik', 'map() jest prostsze i nie tworzy strumieni', 'flatMap() nie przyjmie lambdy', 'map() sortuje'], 'Wynik byłby ten sam, tylko z niepotrzebnym strumieniem dla każdego elementu.'),
    67: Q('B', 'Jaki typ może oddawać lambda w mapToObj()?', ['Tylko String', 'Dowolny obiekt', 'Tylko Integer', 'Tylko int'], 'Np. i -> new Bilet(i) albo i -> lista.get(i).'),
    68: Q('A', 'for (int i = 10; i > 0; i -= 3). Który strumień da te same liczby?', ['iterate(10, i -> i > 0, i -> i - 3)', 'range(10, 0)', 'iterate(10, i -> i - 3)', 'range(0, 10).skip(3)'], 'Początek, warunek, krok, w tej samej kolejności co w pętli. range(10, 0) jest pusty, bo nie umie iść w dół.'),
    69: Q('D', 'Czemu lepiej nie trzymać licznika poza strumieniem?', ['Zajmuje dużo pamięci', 'Lambda go nie widzi', 'Zeruje się', 'Drugie użycie zacznie od złej wartości'], 'Wynik zależy wtedy od tego, co działo się wcześniej. Stan trzymaj w samym elemencie, jak robi iterate().'),
    70: Q('A', 'Czy takeWhile() potrafi zatrzymać strumień bez końca?', ['Tak, na pierwszym niepasującym', 'Nie, tylko limit()', 'Tak, po 100 elementach', 'Nie, działa jak filter()'], 'Warunek musi kiedyś przestać być prawdziwy.'),
    71: Q('D', 'Kolejne raty: każda o 10 mniejsza od poprzedniej. iterate() czy generate()?', ['generate(), bo jest prostsze', 'generate(), bo to kwoty', 'Żadne', 'iterate(), bo liczy z poprzedniej'], 'iterate(rata, r -> r - 10). generate() nie zna poprzedniego elementu.'),
    72: Q('B', 'IntStream.range(0, 3).forEach(i -> ...). Której pętli to odpowiada?', ['for (i = 0; i <= 3; i++)', 'for (i = 0; i < 3; i++)', 'for (i = 1; i < 3; i++)', 'for (i = 3; i > 0; i--)'], 'Bez ostatniej liczby. Do wersji z <= służy rangeClosed.'),
    73: Q('D', 'Lata przestępne od 2024 do 2040, co 4 lata. Jak je zapisać?', ['range(2024, 2040)', 'generate(() -> 2024)', 'iterate(2024, r -> r + 4)', 'iterate(2024, r -> r <= 2040, r -> r + 4)'], 'Trzecia opcja nie ma końca, a pierwsza daje każdy rok.'),
    74: Q('A', 'Co wypisze:', ['[a, c]', '[a, null, c]', '[Optional[a], Optional[c]]', 'Wyjątek'], 'Puste pudełko oddaje pusty strumień, więc nie zostaje po nim ślad.', M('', 'System.out.println(Stream.of(Optional.of("a"), Optional.<String>empty(), Optional.of("c"))\n        .flatMap(Optional::stream)\n        .toList());')),
    75: Q('A', 'Trzy najtańsze produkty: sorted().limit(3) czy limit(3).sorted()?', ['sorted().limit(3)', 'limit(3).sorted()', 'Oba dadzą to samo', 'Żadne'], 'Drugi zapis weźmie trzy pierwsze z listy i dopiero je ułoży.'),
    76: Q('A', 'Czy na IntStream działają filter(), distinct() i sorted()?', ['Tak, tak samo', 'Nie, trzeba boxed()', 'Tylko filter()', 'Tylko sorted()'], 'Różnica: sorted() nie przyjmuje komparatora, a map() musi oddać int.'),
    77: Q('C', 'Która wersja policzy łączną długość napisów bez tworzenia obiektów Integer?', ['map(String::length).reduce(0, Integer::sum)', 'map(String::length).count()', 'mapToInt(String::length).sum()', 'collect(joining()).length()'], 'Pierwsza da ten sam wynik, ale każdą długość pakuje w obiekt.'),
    78: Q('D', 'Od Javy 24 można napisać gather(Gatherers.windowFixed(3)). Co to robi?', ['Bierze 3 elementy', 'Pomija 3 elementy', 'Bierze co trzeci', 'Dzieli na paczki po 3'], 'Z 1 do 7 powstaną [1, 2, 3], [4, 5, 6] i [7]. W starszej Javie zrobisz to przez subList().'),
    79: Q('A', 'Najbliższe 5 poniedziałków z nieskończonego strumienia dni. Jaki układ?', ['iterate(dziś, +1 dzień), filter(poniedziałek), limit(5)', 'limit(5), filter(poniedziałek)', 'generate(poniedziałek), limit(5)', 'filter(poniedziałek), sorted()'], 'Źródło podsuwa kandydatów, filtr wybiera, limit kończy.'),
    80: Q('D', 'Jak to możliwe, że strumień bez końca nie zajmuje całej pamięci?', ['Jest skompresowany', 'Trzyma tylko połowę', 'Zapisuje na dysk', 'Elementy powstają na żądanie'], 'W pamięci jest zwykle tylko bieżący. Zebranie wszystkich do listy już by się nie udało.'),
    81: Q('B', 'Co wypisze:', ['5000050000', '705082704', '0', 'Wyjątek'], 'Suma nie mieści się w int i po cichu się przepełnia. Pomoże LongStream.rangeClosed.', M('', 'System.out.println(IntStream.rangeClosed(1, 100_000).sum());')),
    82: Q('C', 'Stream.iterate("a", s -> s + "a").limit(3). Co powstanie?', ['Błąd, tylko liczby', 'a, a, a', 'a, aa, aaa', 'a, b, c'], 'Element może być dowolnego typu, byle krok oddawał ten sam typ.'),
    83: Q('A', 'Stream.generate(ArrayList::new).limit(3). Co powstanie?', ['Trzy osobne puste listy', 'Jedna lista trzy razy', 'Lista z trzema elementami', 'Błąd kompilacji'], 'Konstruktor jest wołany dla każdego elementu, więc listy nie są wspólne.'),
    84: Q('A', '5 koszulek i 4 pary spodni. Ile zestawów da flatMap z map w środku?', ['20', '9', '5', '4'], 'Każda koszulka z każdymi spodniami: 5 · 4. Przy dwóch listach po 10 000 byłoby to już 100 milionów.'),
    85: Q('B', 'Łańcuch ma trzy zagnieżdżone flatMap i trudno go czytać. Co jest rozsądne?', ['Dodać komentarz „nie ruszać”', 'Podzielić na metody lub użyć pętli', 'Zamienić flatMap na map', 'Dodać sorted()'], 'Strumień ma ułatwiać czytanie. Gdy tego nie robi, pętla wcale nie jest gorsza.'),
    86: Q('C', 'Czemu Fibonacci przez generate() jest niewygodny?', ['generate() nie zna liczb', 'Będzie losowy', 'Trzeba pamiętać dwie liczby poza strumieniem', 'Potrzebuje sorted()'], 'iterate() z parą trzyma je w samym elemencie, więc nic nie zostaje na zewnątrz.'),
    87: Q('D', 'AtomicInteger licznik jest używany w lambdzie, a potem piszesz licznik = new AtomicInteger(5). Co się stanie?', ['Licznik zacznie od 5', 'Nic', 'Wyjątek', 'Błąd kompilacji'], 'Zmienna używana w lambdzie nie może wskazywać czegoś nowego. Sam licznik wolno zmienić przez licznik.set(5).'),
    88: Q('A', 'Co wypisze:', ['[1, 10, 100]', '[10, 100, 1000]', '[1, 11, 21]', '[1, 10]'], 'Zaczyna od wartości początkowej, a potem dwa razy mnoży przez 10.', M('', 'System.out.println(Stream.iterate(1, n -> n * 10).limit(3).toList());')),
    89: Q('A', 'iterate(1, n -> n < 5, n -> n + 1).limit(10). Ile elementów?', ['4', '10', '5', '9'], 'Warunek kończy po 1, 2, 3, 4. limit() to tylko górna granica.'),
    90: Q('C', 'Co sprawdzisz w cudzym kodzie, gdy widzisz generate()?', ['Czy jest sorted()', 'Czy lambda jest krótka', 'Czy coś go kończy', 'Czy jest boxed()'], 'Szukaj limit(), takeWhile(), findFirst() albo anyMatch(), i to przed sorted().'),
    91: Q('D', 'Co dostaje lambda w iterate(), a czego nie dostaje w generate()?', ['Numer elementu', 'Całą listę', 'Limit', 'Poprzedni element'], 'Stąd zapis n -> n + 1 i () -> losuj(): w drugim nawiasy są puste.'),
    92: Q('B', 'iterate(1, n -> n + 1).sorted().limit(5). Czemu limit() tu nie pomoże?', ['Jest za mały', 'sorted() czeka na wszystkie elementy', 'limit() działa tylko na listach', 'iterate() go ignoruje'], 'Nie da się ułożyć czegoś, co się nie kończy. Zamień kroki miejscami.'),
    93: Q('B', 'map(k -> k.zamowienia()) dał Stream<List<Zamowienie>>. Co zrobić, by mieć Stream<Zamowienie>?', ['map() jeszcze raz', 'flatMap(List::stream)', 'filter(List::isEmpty)', 'boxed()'], 'Albo od razu flatMap(k -> k.zamowienia().stream()).'),
    94: Q('D', 'Która metoda jest w IntStream, a nie ma jej w Stream<Integer>?', ['filter()', 'limit()', 'count()', 'average()'], 'Zwykły strumień nie wie, że trzyma liczby. Zamień go przez mapToInt(n -> n).'),
    95: Q('D', 'Co wybrać: iterate z limit(20) czy iterate z warunkiem?', ['Zawsze limit', 'Zawsze warunek', 'Oba naraz', 'Zależy, czy znasz liczbę, czy granicę'], '„20 kolejnych dat” to limit. „Daty do końca roku” to warunek.'),
    96: Q('C', 'Dziennik zdarzeń zaczyna się od wpisów startowych, które chcesz pominąć aż do pierwszego innego. Co wybierzesz?', ['takeWhile(startowy)', 'filter(startowy)', 'dropWhile(startowy)', 'skip(startowy)'], 'Pomija tylko początek. Późniejszy wpis startowy zostanie, a filter() usunąłby wszystkie.'),
    97: Q('C', 'iterate(1, n -> n + 1).skip(1000).limit(1). Ile elementów naprawdę powstanie?', ['1', '1000', '1001', 'Bez końca'], 'Pominięte też trzeba policzyć, bo każdy wynika z poprzedniego.'),
    98: Q('D', 'LocalDate start. Jak dostać 12 dat co miesiąc?', ['range(1, 12)', 'generate(() -> start).limit(12)', 'start.stream().limit(12)', 'iterate(start, d -> d.plusMonths(1)).limit(12)'], 'Uwaga na 31. dzień: 31 stycznia plus miesiąc to koniec lutego, a dalej idzie już 28 lub 29.'),
    99: Q('B', 'Masz listę imion i listę ocen. W Javie nie ma gotowego zip(). Co zrobisz?', ['Stream.concat(imiona, oceny)', 'IntStream.range i get(i) z obu list', 'imiona.flatMap(oceny)', 'imiona.addAll(oceny)'], 'Numer miejsca łączy obie listy. flatMap zrobiłby pary każdy z każdym.'),
    100: Q('B', 'Jakie pytanie zadać, zanim użyjesz iterate() albo generate()?', ['Czy to jest szybkie?', 'Co to zatrzyma?', 'Czy da się posortować?', 'Ile jest wątków?'], 'Odpowiedzią ma być limit, warunek albo metoda, która kończy sama, np. findFirst().'),
  },
  grafiki: [
    { plik: 'q-strona', pytania: [4, 5, 6, 9], svg: ['warstwy', { title: 'Produkty 1 do 10, po 4 na stronie',
      alt: 'Strona 1 to produkty 1 do 4, strona 2 od 5 do 8 po pominięciu 4, strona 3 to 9 i 10 po pominięciu 8, strona 4 jest pusta.',
      rows: [{ name: 'strona 1', desc: 'skip(0).limit(4)', tag: '1 2 3 4', tone: 'net' }, { name: 'strona 2', desc: 'skip(4).limit(4)', tag: '5 6 7 8', tone: 'net' }, { name: 'strona 3', desc: 'skip(8).limit(4)', tag: '9 10', tone: 'host' }, { name: 'strona 4', desc: 'skip(12).limit(4)', tag: 'pusto', tone: 'brak' }], note: 'Ile pominąć: (numer strony − 1) · rozmiar.' }] },
    { plik: 'q-zrodla', pytania: [11, 17, 21, 23, 24, 25, 71, 86, 91], svg: ['warstwy', { title: 'iterate() i generate()',
      alt: 'iterate od 5 co 5 daje 5, 10, 15, generate z kostką daje niezależne wyniki, a generate z zapamiętaną wartością tę samą liczbę.',
      rows: [{ name: 'iterate(5, n + 5)', desc: 'następny z poprzedniego', tag: '5, 10, 15…', tone: 'net' }, { name: 'generate(kostka)', desc: 'każdy rzut osobno', tag: '4, 1, 6…', tone: 'vio' }, { name: 'generate(() -> r)', desc: 'r wylosowane raz, wcześniej', tag: '4, 4, 4…', tone: 'host' }], note: 'n -> … dostaje poprzedni element, () -> … nie dostaje nic.' }] },
    { plik: 'q-koniec', pytania: [3, 12, 22, 61, 63, 90, 92], svg: ['warstwy', { title: 'Co zatrzyma iterate(1, n -> n + 1)?',
      alt: 'limit, takeWhile i findFirst zatrzymują. sorted przed limit i samo toList nie kończą pracy.',
      rows: [{ name: 'limit(5)', desc: 'po pięciu elementach', tag: 'koniec', tone: 'ok' }, { name: 'takeWhile(n < 9)', desc: 'na pierwszym niepasującym', tag: 'koniec', tone: 'ok' }, { name: 'filter, findFirst', desc: 'gdy pasujący się pojawi', tag: 'koniec', tone: 'ok' }, { name: 'sorted, limit(5)', desc: 'sorted czeka na wszystkie', tag: 'bez końca', tone: 'no' }, { name: 'toList()', desc: 'nic nie zatrzymuje', tag: 'bez końca', tone: 'no' }], note: 'Zatrzymanie musi stać przed krokiem, który chce wszystkiego.' }] },
    { plik: 'q-while', pytania: [53, 54, 55, 70, 96], svg: ['warstwy', { title: 'Liczby 1, 2, 10, 3 i warunek n < 5',
      alt: 'takeWhile daje 1 i 2, dropWhile 10 i 3, filter 1, 2 i 3.',
      rows: [{ name: 'takeWhile', desc: 'bierz, dopóki pasuje, na 10 koniec', tag: '1 2', tone: 'ok' }, { name: 'dropWhile', desc: 'pomijaj, dopóki pasuje, dalej wszystko', tag: '10 3', tone: 'host' }, { name: 'filter', desc: 'sprawdza każdą', tag: '1 2 3', tone: 'net' }], note: 'Na danych ułożonych rosnąco takeWhile i filter dałyby to samo.' }] },
    { plik: 'q-rozne', pytania: [27, 28, 29], svg: ['warstwy', { title: 'Rzuty kostką: 4, 2, 4, 6, 2, 1, 3…',
      alt: 'limit 5 potem distinct daje 4, 2, 6, czyli trzy liczby. distinct potem limit 5 daje 4, 2, 6, 1, 3.',
      rows: [{ name: 'limit, distinct', desc: '4 2 4 6 2, potem bez powtórek', tag: '4 2 6', tone: 'host' }, { name: 'distinct, limit', desc: 'liczy tylko nowe wyniki', tag: '4 2 6 1 3', tone: 'ok' }, { name: 'limit(7)', desc: 'po distinct: siódmego nie ma', tag: 'bez końca', tone: 'no' }], note: 'Pierwsze dwa wiersze mają limit(5).' }] },
    { plik: 'q-flat', pytania: [31, 32, 34, 35, 37, 40, 93], svg: ['warstwy', { title: 'Trzy listy: [1], [], [2, 3]',
      alt: 'map z size daje 1, 0, 2. flatMap daje 1, 2, 3, a pusta lista znika.',
      rows: [{ name: '[1]', desc: 'daje jeden element', tag: '1', tone: 'net' }, { name: '[]', desc: 'nic nie dokłada', tag: 'nic', tone: 'brak' }, { name: '[2, 3]', desc: 'daje dwa elementy', tag: '2 3', tone: 'net' }, { name: 'flatMap', desc: 'wszystko w jednym strumieniu', tag: '1 2 3', tone: 'ok' }], note: 'Jeden flatMap zdejmuje jeden poziom list.' }] },
    { plik: 'q-pary', pytania: [38, 58, 84, 99], svg: ['warstwy', { title: 'Dwie listy: 1, 2 oraz x, y',
      alt: 'flatMap z map w środku daje każdy z każdym: 1x, 1y, 2x, 2y. Po numerach miejsc powstają pary 1x i 2y. concat daje 1, 2, x, y.',
      rows: [{ name: 'flatMap i map', desc: 'każdy z każdym', tag: '1x 1y 2x 2y', tone: 'ok' }, { name: 'range i get(i)', desc: 'pierwszy z pierwszym', tag: '1x 2y', tone: 'net' }, { name: 'concat', desc: 'jedna lista za drugą', tag: '1 2 x y', tone: 'host' }], note: 'Zanim wybierzesz, policz: 2 · 2 = 4 pary czy tylko 2?' }] },
    { plik: 'q-zamiana', pytania: [36, 46, 47, 48, 50, 67, 76, 94], svg: ['warstwy', { title: 'Przejścia między strumieniami',
      alt: 'mapToInt prowadzi z obiektów do liczb, mapToObj i boxed z liczb do obiektów, a map zostaje w tym samym świecie.',
      rows: [{ name: 'mapToInt(f)', desc: 'Stream<T> → IntStream', tag: 'masz sum()', tone: 'net' }, { name: 'boxed()', desc: 'IntStream → Stream<Integer>', tag: 'masz toList()', tone: 'ok' }, { name: 'mapToObj(f)', desc: 'IntStream → Stream<T>', tag: 'dowolny typ', tone: 'vio' }, { name: 'map(f)', desc: 'IntStream → IntStream', tag: 'tylko int', tone: 'host' }], note: 'Gdy czegoś brakuje w podpowiedziach, sprawdź, który to strumień.' }] },
  ],
};
