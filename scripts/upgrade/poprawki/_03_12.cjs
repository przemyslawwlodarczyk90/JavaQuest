// 03/12 StreamsTerminal
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Strumień rusza dopiero przy kroku końcowym. Zbieranie do listy to tylko jeden z nich. Strumień może też policzyć, znaleźć jeden element, odpowiedzieć tak lub nie albo połączyć wszystko w jedną wartość. Poznasz też krótki zapis `Klasa::metoda`.' },
    { naglowek: 'Czym jest operacja terminalna — i czym NIE jest', nowyNaglowek: 'Czym jest operacja końcowa — i czym nie jest', tekst: 'Operacja końcowa (terminalna) uruchamia strumień i oddaje wynik. Po niej strumień jest zużyty.\n\nPoznasz ją po typie wyniku: liczba, `boolean`, `Optional`, lista albo nic. Operacja pośrednia zawsze oddaje kolejny strumień i sama niczego nie uruchamia.' },
    { naglowek: 'Operacja terminalna jako włącznik taśmy produkcyjnej', nowyNaglowek: 'Operacja końcowa jako zamówienie', tekst: 'Taśma w sadzie stoi, dopóki ktoś czegoś nie zamówi. „Ile jest jabłek?” wymaga obejrzenia wszystkich. „Czy jest choć jedno zielone?” kończy się na pierwszym zielonym. To zamówienie decyduje, ile taśma musi pracować.' },
    { naglowek: 'Cztery kategorie operacji terminalnych', nowyNaglowek: 'Jaki wynik chcesz dostać?', tekst: '- Kolekcja: `toList()`, `collect(...)`, `toArray(...)`.\n- Jedna wartość: `count()`, `reduce(...)`, `min(...)`, `max(...)`.\n- Jeden element: `findFirst()`, `findAny()`.\n- Tak lub nie: `anyMatch`, `allMatch`, `noneMatch`.', kod: `List<Integer> liczby = List.of(4, 9, 2);

System.out.println(liczby.stream().count());                             // 3
System.out.println(liczby.stream().max(Comparator.naturalOrder()));      // Optional[9]
System.out.println(liczby.stream().filter(n -> n > 100).findFirst());    // Optional.empty
System.out.println(liczby.stream().allMatch(n -> n < 10));               // true`, grafika: { plik: 'ile', svg: ['warstwy', {
      title: 'Liczby 4, 9, 2, 7: ile trzeba obejrzeć?',
      alt: 'count, max i reduce oglądają wszystkie cztery, anyMatch większe od 5 kończy po dwóch, findFirst po jednym.',
      rows: [{ name: 'max, reduce', desc: 'największa może być na końcu', tag: 'wszystkie 4', tone: 'host' }, { name: 'anyMatch(n > 5)', desc: '4 nie, 9 tak, koniec', tag: '2', tone: 'ok' }, { name: 'allMatch(n > 5)', desc: '4 nie, koniec', tag: '1', tone: 'ok' }, { name: 'findFirst()', desc: 'pierwszy i koniec', tag: '1', tone: 'ok' }],
      note: 'Zielone kończą, gdy tylko znają odpowiedź.' }] } },
    { naglowek: 'count() i proste dopasowanie', nowyNaglowek: 'count() razem z filter()', tekst: '`count()` zwraca liczbę typu `long`. Z `filter()` odpowiada na pytanie „ile jest takich, które…”.', kod: `List<Integer> liczby = List.of(2, 5, 8, 3, 9, 1);

long wszystkie = liczby.stream().count();
long wieksze = liczby.stream().filter(n -> n > 5).count();
System.out.println(wieksze + " z " + wszystkie); // 2 z 6` },
    { naglowek: 'reduce(): uniwersalny mechanizm agregacji', nowyNaglowek: 'reduce(): z wielu jedna', tekst: 'Mówisz, jak z dwóch wartości zrobić jedną, a `reduce` powtarza to do końca. Podasz wartość początkową? Dostaniesz zwykły wynik. Bez niej wynik jest w `Optional`.', kod: `List<Integer> ceny = List.of(50, 120, 30, 200);

int suma = ceny.stream().reduce(0, Integer::sum);
System.out.println(suma); // 400

Optional<Integer> najwyzsza = ceny.stream().reduce(Integer::max);
System.out.println(najwyzsza.orElse(0)); // 200` },
    { naglowek: 'Co dzieje się przy reduce(identity, operator)', nowyNaglowek: 'Co po kolei robi reduce(0, Integer::sum)', tekst: '1. Wynik na start to 0.\n2. Bierze 50 i liczy 0 + 50 = 50.\n3. Bierze 120 i liczy 50 + 120 = 170.\n4. Tak do ostatniej ceny: 400.\n\nWartość początkowa musi być neutralna: 0 dla dodawania, 1 dla mnożenia, `""` dla sklejania. Dla pustego strumienia to ona jest wynikiem.', grafika: { plik: 'reduce', svg: ['przeplyw', {
      title: 'reduce(0, Integer::sum) na cenach 50, 120, 30',
      alt: 'Wynik zaczyna od 0, po dodaniu 50 jest 50, po dodaniu 120 jest 170, po dodaniu 30 jest 200.',
      steps: [{ code: '0', lines: ['wartość', 'początkowa'], tone: 'brak' }, { code: '0 + 50', lines: ['= 50'], tone: 'net' }, { code: '50 + 120', lines: ['= 170'], tone: 'net' }, { code: '170 + 30', lines: ['= 200'], tone: 'ok' }],
      note: 'Każdy wynik jest lewą stroną następnego dodawania.' }] } },
    { naglowek: 'anyMatch/allMatch/noneMatch są short-circuit', nowyNaglowek: 'Metody, które kończą wcześniej', tekst: '`anyMatch`, `allMatch`, `noneMatch`, `findFirst` i `findAny` przerywają pracę, gdy znają odpowiedź. Po angielsku nazywa się to short-circuit. Dlatego działają nawet na strumieniu bez końca, o ile pasujący element w końcu się pojawi.\n\nPusty strumień bywa zaskakujący: `allMatch` i `noneMatch` dają `true`, a `anyMatch` daje `false`. Nie ma nikogo, kto łamie zasadę, i nikogo, kto pasuje.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Czy wszystkie pola formularza są wypełnione: `allMatch`.\n- Czy login jest już zajęty: `anyMatch`.\n- Najnowsze zamówienie klienta: `max` po dacie.\n- Pierwszy wolny termin: `filter` i `findFirst`.\n- Wartość koszyka: `mapToInt(...).sum()`.' },
    { naglowek: 'Pułapka: findAny() traktowane jako deterministyczne jak findFirst()', nowyNaglowek: 'Pułapka: findAny() to nie „pierwszy”', tekst: '`findFirst()` oddaje pierwszy element w kolejności strumienia. `findAny()` oddaje którykolwiek. W zwykłym strumieniu prawie zawsze jest to ten sam element, więc błąd długo się chowa. Wychodzi dopiero po zmianie na `parallelStream()`.' },
    { naglowek: 'findAny() tam, gdzie liczy się konkretny element', tekst: 'Zmienna obiecuje pierwszego, a metoda nie.', kod: `List<String> loginy = List.of("gosc", "admin1", "jan", "admin2");
Optional<String> pierwszyAdmin = loginy.parallelStream()
        .filter(u -> u.startsWith("admin"))
        .findAny(); // raz admin1, innym razem admin2` },
    { naglowek: 'Naprawa: findFirst() gdy kolejność ma znaczenie', tekst: 'Ta wersja daje ten sam wynik także w wielu wątkach.', kod: `List<String> loginy = List.of("gosc", "admin1", "jan", "admin2");
Optional<String> pierwszyAdmin = loginy.parallelStream()
        .filter(u -> u.startsWith("admin"))
        .findFirst();
System.out.println(pierwszyAdmin.orElse("brak")); // admin1` },
    { naglowek: 'Kiedy która operacja terminalna', nowyNaglowek: 'Którą operację wybrać', tekst: '- Czy ktoś pasuje: `anyMatch`, a nie `count() > 0`. Nie musi liczyć wszystkich.\n- Pierwszy pasujący: `findFirst`.\n- Najmniejszy lub największy: `min`, `max`, a nie `sorted` i `findFirst`.\n- Suma liczb: `mapToInt(...).sum()`, a nie `reduce`.\n- `reduce` zostaw na łączenie, do którego nie ma gotowej metody.' },
    { naglowek: 'Katalog metod: pozostałe operacje terminalne i referencje do metod', nowyNaglowek: 'Katalog metod i zapis Klasa::metoda', tekst: 'Jedna wartość:\n- `count()`: wynik `long`,\n- `min(komparator)`, `max(komparator)`: wynik w `Optional`,\n- `reduce(start, operacja)`: zwykła wartość,\n- `reduce(operacja)`: wynik w `Optional`.\n\nWyszukiwanie: `findFirst()`, `findAny()`.\n\nWarunki: `anyMatch`, `allMatch`, `noneMatch`.\n\nPozostałe: `forEach`, `forEachOrdered`, `toArray(String[]::new)`.\n\nStrumienie liczb (`IntStream` i podobne) mają `sum()`, `average()`, `min()` i `max()` bez komparatora.\n\nReferencja do metody to skrót lambdy, która tylko woła jedną metodę. Są cztery rodzaje:\n- `Integer::parseInt` to `s -> Integer.parseInt(s)`: metoda statyczna,\n- `System.out::println` to `x -> System.out.println(x)`: metoda konkretnego obiektu,\n- `String::length` to `s -> s.length()`: metoda elementu,\n- `StringBuilder::new` to `s -> new StringBuilder(s)`: konstruktor.', kod: `List<String> napisy = List.of("3", "1", "4");

System.out.println(napisy.stream().mapToInt(Integer::parseInt).min().getAsInt()); // 1
System.out.println(napisy.stream().map(Integer::parseInt).allMatch(n -> n > 0));  // true

Integer[] tablica = napisy.stream().map(Integer::parseInt).toArray(Integer[]::new);
System.out.println(Arrays.toString(tablica)); // [3, 1, 4]

long wykrzykniki = "hej! ho!".chars().filter(c -> c == '!').count();
System.out.println(wykrzykniki); // 2` },
    { naglowek: 'Podsumowanie', tekst: 'Operacja końcowa uruchamia strumień i oddaje wynik. `count`, `min`, `max` i `reduce` oglądają zwykle wszystko. `anyMatch`, `allMatch`, `noneMatch` i `findFirst` kończą, gdy znają odpowiedź. Gdy wyniku może nie być, dostajesz `Optional`. `Klasa::metoda` to skrót prostej lambdy.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Lista {7,2,9,4,1,8,3}. Znajdź najmniejszą i największą liczbę przez min() i max().', hint: 'Podaj Comparator.naturalOrder(). Wynik wyjmij z Optional przez orElse().', solution: imp('Comparator', 'List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(7, 2, 9, 4, 1, 8, 3);
    System.out.println(numbers.stream().min(Comparator.naturalOrder()).orElse(-1)); // 1
    System.out.println(numbers.stream().max(Comparator.naturalOrder()).orElse(-1)); // 9
}` },
    2: { prompt: 'Lista {"a","bb","ccc","dd","e"}. Wypisz liczbę wszystkich elementów i liczbę tych dłuższych niż 1 znak.', hint: 'Samo count() liczy wszystkie, a po filter() tylko pasujące.', solution: imp('List') + `public static void main(String[] args) {
    List<String> words = List.of("a", "bb", "ccc", "dd", "e");
    long all = words.stream().count();
    long longer = words.stream().filter(w -> w.length() > 1).count();
    System.out.println(all + " " + longer); // 5 3
}` },
    3: { prompt: 'Lista {1,2,3,4,5}. Policz sumę trzy razy: reduce z lambdą, reduce z Integer::sum i mapToInt z sum().', hint: 'Do zwykłej sumy najczytelniejszy jest ostatni sposób.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(1, 2, 3, 4, 5);
    int a = numbers.stream().reduce(0, (x, y) -> x + y);
    int b = numbers.stream().reduce(0, Integer::sum);
    int c = numbers.stream().mapToInt(n -> n).sum();
    System.out.println(a + " " + b + " " + c); // 15 15 15
}` },
    4: { prompt: 'Lista {5,3,8,1,9}. Znajdź największą liczbę przez reduce() bez wartości początkowej. Sprawdź też pustą listę.', hint: 'Z dwóch liczb zostaw większą. Wynik jest w Optional, bo lista mogła być pusta.', solution: imp('List', 'Optional') + `static Optional<Integer> biggest(List<Integer> numbers) {
    return numbers.stream().reduce((a, b) -> a > b ? a : b);
}

public static void main(String[] args) {
    System.out.println(biggest(List.of(5, 3, 8, 1, 9))); // Optional[9]
    System.out.println(biggest(List.of()));              // Optional.empty
}` },
    5: { prompt: 'Lista {1,2,3,4}. Policz iloczyn przez reduce().', hint: 'Zacznij od 1. Gdybyś zaczął od 0, wynikiem byłoby zawsze 0.', solution: imp('List') + `public static void main(String[] args) {
    System.out.println(List.of(1, 2, 3, 4).stream().reduce(1, (a, b) -> a * b)); // 24
}` },
    6: { prompt: 'Lista {"Bartek","Anna","Celina","Ala"}. Znajdź pierwsze imię na A. Gdy nie ma, wypisz "brak".', hint: 'filter(), findFirst() i orElse("brak").', solution: imp('List') + `public static void main(String[] args) {
    System.out.println(List.of("Bartek", "Anna", "Celina", "Ala").stream()
        .filter(n -> n.startsWith("A"))
        .findFirst()
        .orElse("brak")); // Anna
}` },
    7: { prompt: 'Lista {2,4,6,7,8}. Znajdź którąkolwiek liczbę większą od 5 przez findAny(). Kiedy to wystarczy zamiast findFirst()?', hint: 'findAny() nie obiecuje, która to będzie. Tutaj zwykle zobaczysz 6.', solution: imp('List') + `public static void main(String[] args) {
    int any = List.of(2, 4, 6, 7, 8).stream()
        .filter(n -> n > 5)
        .findAny()
        .orElse(-1);
    System.out.println(any); // 6, 7 albo 8. Wystarcza, gdy każda pasująca jest równie dobra
}` },
    8: { prompt: 'Lista {2,4,6,8}. Sprawdź, czy jest nieparzysta, czy wszystkie są parzyste i czy żadna nie jest ujemna.', hint: 'Kolejno anyMatch, allMatch i noneMatch.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(2, 4, 6, 8);
    System.out.println(numbers.stream().anyMatch(n -> n % 2 != 0)); // false
    System.out.println(numbers.stream().allMatch(n -> n % 2 == 0)); // true
    System.out.println(numbers.stream().noneMatch(n -> n < 0));     // true
}` },
    9: { prompt: 'Lista {"1","22","333"}. Wypisz długości napisów, używając tylko referencji do metod, bez lambd.', hint: 'String::length w map() i System.out::println w forEach().', solution: imp('List') + `public static void main(String[] args) {
    List.of("1", "22", "333").stream()
        .map(String::length)
        .forEach(System.out::println); // 1, 2, 3
}` },
    10: { prompt: 'Lista {"Java","jest","fajna"}. Połącz słowa w zdanie ze spacjami, używając reduce(). Czym zrobisz to prościej?', hint: 'reduce() bez wartości początkowej nie doda spacji na początku.', solution: imp('List') + `public static void main(String[] args) {
    List<String> words = List.of("Java", "jest", "fajna");
    System.out.println(words.stream().reduce((a, b) -> a + " " + b).orElse("")); // Java jest fajna
    System.out.println(String.join(" ", words)); // to samo, krócej i szybciej
}` },
    11: { prompt: 'Lista {"kot","hipopotam","pies","słoń"}. Znajdź najdłuższe słowo przez max() z komparatorem.', hint: 'Comparator.comparingInt(String::length) porównuje długości, a wynikiem jest całe słowo.', solution: imp('Comparator', 'List') + `public static void main(String[] args) {
    System.out.println(List.of("kot", "hipopotam", "pies", "słoń").stream()
        .max(Comparator.comparingInt(String::length))
        .orElse("brak")); // hipopotam
}` },
    12: { prompt: 'Policz samogłoski (a, ą, e, ę, i, o, ó, u, y) w zdaniu "Żółw ma pięć córek". Użyj chars(), filter() i count().', hint: 'chars() daje liczby, czyli kody znaków. "aąeę...".indexOf(c) >= 0 mówi, czy znak jest na liście.', solution: `public static void main(String[] args) {
    String vowels = "aąeęioóuy";
    long count = "Żółw ma pięć córek".toLowerCase().chars()
        .filter(c -> vowels.indexOf(c) >= 0)
        .count();
    System.out.println(count); // 6: ó, a, i, ę, ó, e
}` },
    13: { prompt: 'Lista {4,8,15,16,23,42}. Policz średnią z sumy i liczby elementów, a potem porównaj z gotowym average().', hint: 'Suma i count() to dwa osobne strumienie. Przed dzieleniem zamień sumę na double.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(4, 8, 15, 16, 23, 42);
    int sum = numbers.stream().reduce(0, Integer::sum);
    long count = numbers.stream().count();
    System.out.println((double) sum / count); // 18.0
    System.out.println(numbers.stream().mapToInt(n -> n).average().orElse(0)); // 18.0
}` },
    14: { prompt: 'Napisz metodę firstEven(lista), która zwraca pierwszą parzystą liczbę albo rzuca IllegalArgumentException z komunikatem. Sprawdź na {3,7,12,15} i {3,7}.', hint: 'orElseThrow(() -> new ...) tworzy wyjątek dopiero wtedy, gdy wyniku nie ma.', solution: imp('List') + `static int firstEven(List<Integer> numbers) {
    return numbers.stream()
        .filter(n -> n % 2 == 0)
        .findFirst()
        .orElseThrow(() -> new IllegalArgumentException("Brak liczby parzystej"));
}

public static void main(String[] args) {
    System.out.println(firstEven(List.of(3, 7, 12, 15))); // 12
    try {
        firstEven(List.of(3, 7));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // Brak liczby parzystej
    }
}` },
    15: { prompt: 'Lista transakcji {100,-50,200,30,-10}. Sprawdź, czy wszystkie są nieujemne. Jeśli nie, wypisz ujemne.', hint: 'allMatch() i filter() to dwa osobne strumienie z tej samej listy.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> transactions = List.of(100, -50, 200, 30, -10);
    if (transactions.stream().allMatch(n -> n >= 0)) {
        System.out.println("Bez ujemnych");
    } else {
        System.out.println("Ujemne: " + transactions.stream().filter(n -> n < 0).toList()); // [-50, -10]
    }
}` },
    16: { prompt: 'Lista {23,45,12,67,34,8}. Znajdź najwyższy wiek dwoma sposobami: reduce(Integer::max) i mapToInt z max().', hint: 'Integer.max(a, b) oddaje większą z dwóch liczb, więc pasuje do reduce().', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> ages = List.of(23, 45, 12, 67, 34, 8);
    System.out.println(ages.stream().reduce(Integer::max).orElse(0));     // 67
    System.out.println(ages.stream().mapToInt(n -> n).max().orElse(0));   // 67
}` },
    17: { prompt: 'Hasła {"abc12345","qwertyui","pass word","12345678"}. Sprawdź: czy wszystkie mają co najmniej 8 znaków, czy któreś ma cyfrę, czy żadne nie ma spacji.', hint: 'Cyfry szukaj po znakach: p.chars().anyMatch(Character::isDigit).', solution: imp('List') + `public static void main(String[] args) {
    List<String> passwords = List.of("abc12345", "qwertyui", "pass word", "12345678");
    System.out.println(passwords.stream().allMatch(p -> p.length() >= 8));                      // true
    System.out.println(passwords.stream().anyMatch(p -> p.chars().anyMatch(Character::isDigit))); // true
    System.out.println(passwords.stream().noneMatch(p -> p.contains(" ")));                     // false
}` },
    18: { prompt: 'Lista {"anna","bartek","celina"}. Zamień imiona na wielkie litery i połącz przecinkami przez reduce(). Wynik: "ANNA, BARTEK, CELINA".', hint: 'Najpierw map(String::toUpperCase), potem reduce().', solution: imp('List') + `public static void main(String[] args) {
    System.out.println(List.of("anna", "bartek", "celina").stream()
        .map(String::toUpperCase)
        .reduce((a, b) -> a + ", " + b)
        .orElse("")); // ANNA, BARTEK, CELINA
}` },
    19: { prompt: 'Lista {1,5,5,8,8,8,9,12,12,3}. Policz, ile jest różnych liczb większych od 5. Sprawdź, czy zamiana kolejności filter i distinct zmienia wynik.', hint: 'Wynik będzie ten sam. Filtr na początku zostawia distinct() mniej pracy.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(1, 5, 5, 8, 8, 8, 9, 12, 12, 3);
    System.out.println(numbers.stream().filter(n -> n > 5).distinct().count()); // 3
    System.out.println(numbers.stream().distinct().filter(n -> n > 5).count()); // 3
}` },
    20: { prompt: 'Znajdź pierwszą liczbę podzielną przez 7, a gdy jej nie ma, zwróć -1. Sprawdź na {2,4,9,14,22,28} i na {2,4,9,15,22,30}.', hint: 'filter(n -> n % 7 == 0), findFirst(), orElse(-1).', solution: imp('List') + `static int firstDivisibleBy7(List<Integer> numbers) {
    return numbers.stream().filter(n -> n % 7 == 0).findFirst().orElse(-1);
}

public static void main(String[] args) {
    System.out.println(firstDivisibleBy7(List.of(2, 4, 9, 14, 22, 28))); // 14
    System.out.println(firstDivisibleBy7(List.of(2, 4, 9, 15, 22, 30))); // -1
}` },
    21: { prompt: 'Lista {"kot","pies","kot","ptak","kot","pies"}. Policz słowa w mapie przez merge(), a potem znajdź najczęstsze przez max() na entrySet().', hint: 'Wpisy porówna Map.Entry.comparingByValue().', solution: imp('HashMap', 'List', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> counts = new HashMap<>();
    for (String w : List.of("kot", "pies", "kot", "ptak", "kot", "pies")) counts.merge(w, 1, Integer::sum);
    System.out.println(counts.entrySet().stream()
        .max(Map.Entry.comparingByValue())
        .map(Map.Entry::getKey)
        .orElse("brak")); // kot
}` },
    22: { prompt: 'Rekord Product(name, price) i 5 produktów. Policz wartość koszyka przez reduce z trzema argumentami, a potem przez mapToInt i sum().', hint: 'Suma to liczba, a element to produkt. Przy różnych typach trzeci argument mówi, jak połączyć dwie sumy częściowe.', solution: imp('List') + `record Product(String name, int price) { }

public static void main(String[] args) {
    List<Product> cart = List.of(new Product("Chleb", 5), new Product("Masło", 8), new Product("Ser", 25),
        new Product("Kawa", 32), new Product("Woda", 2));
    int a = cart.stream().reduce(0, (sum, p) -> sum + p.price(), Integer::sum);
    int b = cart.stream().mapToInt(Product::price).sum();
    System.out.println(a + " " + b); // 72 72
}` },
    23: { prompt: 'Policz sumę liczb od 1 do 5 000 000 zwykłym strumieniem i równoległym. Porównaj wyniki i zmierz czas przez System.nanoTime(). Uważaj na typ sumy.', hint: 'Suma nie mieści się w int, więc użyj LongStream. Pojedynczy pomiar jest tylko orientacyjny.', solution: imp('stream.LongStream') + `public static void main(String[] args) {
    long n = 5_000_000;
    long start = System.nanoTime();
    long one = LongStream.rangeClosed(1, n).sum();
    long middle = System.nanoTime();
    long many = LongStream.rangeClosed(1, n).parallel().sum();
    long end = System.nanoTime();

    System.out.println(one + " " + (one == many)); // 12500002500000 true
    System.out.println("Zwykły: " + (middle - start) / 1000 + " µs, równoległy: " + (end - middle) / 1000 + " µs");
}` },
    24: { prompt: 'Lista liczb od 1 do 10. Dodaj peek() z wypisywaniem, a potem anyMatch(n -> n == 4). Które liczby zostaną wypisane?', hint: 'anyMatch() kończy na pierwszej pasującej, więc dalszych nikt nie bierze.', solution: imp('List') + `public static void main(String[] args) {
    boolean found = List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10).stream()
        .peek(n -> System.out.print(n + " ")) // 1 2 3 4
        .anyMatch(n -> n == 4);
    System.out.println("\\nZnaleziono: " + found); // true
}` },
    25: { prompt: 'Rekord Employee(name, salary) i 6 osób. Znajdź osobę z najniższą i najwyższą pensją. Wypisz ich imiona.', hint: 'Komparator zapisz w zmiennej i użyj go w min() oraz max().', solution: imp('Comparator', 'List') + `record Employee(String name, int salary) { }

public static void main(String[] args) {
    List<Employee> employees = List.of(new Employee("Ewa", 8000), new Employee("Adam", 6000),
        new Employee("Beata", 9500), new Employee("Cezary", 7000),
        new Employee("Dawid", 6500), new Employee("Franek", 7800));
    Comparator<Employee> bySalary = Comparator.comparingInt(Employee::salary);
    System.out.println(employees.stream().min(bySalary).map(Employee::name).orElse("brak")); // Adam
    System.out.println(employees.stream().max(bySalary).map(Employee::name).orElse("brak")); // Beata
}` },
    26: { prompt: 'Z listy {1,2,3,4,5} zrób przez reduce() napis "[1, 2, 3, 4, 5]". Dla pustej listy ma wyjść "[]".', hint: 'Zamień liczby na napisy, połącz przecinkami, a nawiasy dodaj na końcu.', solution: imp('List') + `static String describe(List<Integer> numbers) {
    return "[" + numbers.stream()
        .map(String::valueOf)
        .reduce((a, b) -> a + ", " + b)
        .orElse("") + "]";
}

public static void main(String[] args) {
    System.out.println(describe(List.of(1, 2, 3, 4, 5))); // [1, 2, 3, 4, 5]
    System.out.println(describe(List.of()));              // []
}` },
    27: { prompt: 'Lista {9,3,7,1,8,2,15,4}. Znajdź najmniejszą liczbę większą od 7: raz przez sorted() i findFirst(), raz przez min().', hint: 'min() nie musi układać całej listy, więc to lepszy sposób.', solution: imp('Comparator', 'List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(9, 3, 7, 1, 8, 2, 15, 4);
    System.out.println(numbers.stream().sorted().filter(n -> n > 7).findFirst().orElse(-1)); // 8
    System.out.println(numbers.stream().filter(n -> n > 7).min(Comparator.naturalOrder()).orElse(-1)); // 8
}` },
    28: { prompt: 'Magazyn {"jabłka":12,"banany":0,"gruszki":5,"śliwki":0}. Sprawdź, czy czegoś brakuje i czy żadna ilość nie jest ujemna. Wypisz alfabetycznie towary, których jest mniej niż 10.', hint: 'Do samych ilości wystarczy values().stream(), a do nazw potrzebny jest entrySet().', solution: imp('List', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> stock = Map.of("jabłka", 12, "banany", 0, "gruszki", 5, "śliwki", 0);
    System.out.println(stock.values().stream().anyMatch(n -> n == 0)); // true
    System.out.println(stock.values().stream().noneMatch(n -> n < 0)); // true
    List<String> low = stock.entrySet().stream()
        .filter(e -> e.getValue() < 10)
        .map(Map.Entry::getKey)
        .sorted()
        .toList();
    System.out.println(low); // [banany, gruszki, śliwki]
}` },
    29: { prompt: 'Listy a = {1,2,3,4} i b = {10,20,30,40}. Zbuduj listę sum par {11,22,33,44} i policz ich łączną sumę. Metoda ma działać też dla list różnej długości.', hint: 'IntStream.range(0, n) daje numery miejsc. n to krótsza z długości.', solution: imp('List', 'stream.IntStream') + `static List<Integer> addPairs(List<Integer> a, List<Integer> b) {
    int n = Math.min(a.size(), b.size());
    return IntStream.range(0, n).mapToObj(i -> a.get(i) + b.get(i)).toList();
}

public static void main(String[] args) {
    List<Integer> sums = addPairs(List.of(1, 2, 3, 4), List.of(10, 20, 30, 40));
    System.out.println(sums);                                    // [11, 22, 33, 44]
    System.out.println(sums.stream().reduce(0, Integer::sum));   // 110
    System.out.println(addPairs(List.of(1, 2), List.of(5)));     // [6]
}` },
    30: { prompt: 'Lista {5,1,9,3,8,2,9,4,6}. Znajdź 3 największe liczby bez sorted(): szukaj największej w kopii listy, zapisz ją i usuń. Metoda ma działać też wtedy, gdy liczb jest mniej niż 3.', hint: 'Usuwaj obiekt, a nie miejsce: remove(Integer) i remove(int) to dwie różne metody.', solution: imp('ArrayList', 'Comparator', 'List') + `static List<Integer> top(List<Integer> numbers, int k) {
    List<Integer> copy = new ArrayList<>(numbers);
    List<Integer> result = new ArrayList<>();
    while (result.size() < k && !copy.isEmpty()) {
        Integer max = copy.stream().max(Comparator.naturalOrder()).orElseThrow();
        result.add(max);
        copy.remove(max); // Integer, więc usuwa wartość, a nie miejsce
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(top(List.of(5, 1, 9, 3, 8, 2, 9, 4, 6), 3)); // [9, 9, 8]
    System.out.println(top(List.of(4, 7), 3));                      // [7, 4]
}` },
  },
  quiz: {
    1: Q('B', 'Szukasz najtańszego produktu przez min(). Co dostaniesz?', ['Produkt', 'Optional z produktem', 'Cenę', 'Listę produktów'], 'Lista mogła być pusta, a wtedy najtańszego nie ma. Cenę odczytasz dopiero z produktu.'),
    2: Q('A', 'produkty.stream().max() się nie kompiluje. Czego brakuje?', ['Komparatora', 'sorted()', 'Wartości początkowej', 'collect()'], 'Java nie wie, co znaczy „największy produkt”: najdroższy, najcięższy czy najnowszy.'),
    3: Q('A', 'A dlaczego IntStream ma max() bez argumentów?', ['Liczby mają jeden oczywisty porządek', 'Zawsze zwraca pierwszą', 'Sam prosi o komparator', 'Zwraca 0'], 'Dla zwykłych int nie ma czego wybierać.'),
    4: Q('D', 'Co wypisze:', ['3', 'Optional[3]', '0', 'OptionalInt[3]'], 'Strumień liczb ma własne pudełko. Samą liczbę wyjmie z niego getAsInt() albo orElse(0).', M('', 'System.out.println(IntStream.of(5, 3, 8).min());')),
    5: Q('B', 'Masz OptionalInt wynik. Jak wyjąć liczbę, a gdy jej nie ma, dostać 0?', ['wynik.get()', 'wynik.orElse(0)', 'wynik.value()', '(int) wynik'], 'getAsInt() też wyjmie liczbę, ale na pustym rzuci wyjątek.'),
    6: Q('B', 'int ile = lista.stream().count(); Czemu się nie kompiluje?', ['count() zwraca Integer', 'count() zwraca long', 'Brakuje filter()', 'count() nic nie zwraca'], 'Większy typ nie wejdzie sam do int. Zmień typ zmiennej na long.'),
    7: Q('A', 'Co wypisze:', ['2', '3', '[5, 9]', '14'], 'Warunek spełniają 5 i 9, a count() podaje, ile ich jest.', M('', 'System.out.println(Stream.of(2, 5, 9).filter(n -> n > 4).count());')),
    8: Q('D', 'Czy po count() można dopisać map()?', ['Tak, zawsze', 'Tak, na liczbach', 'Tak, raz', 'Nie, bo to już liczba'], 'Operacja końcowa oddaje wynik, a nie strumień. map() musi stać wcześniej.'),
    9: Q('A', 'Czy max() może skończyć po obejrzeniu połowy listy?', ['Nie, największy może być na końcu', 'Tak, zawsze', 'Tak, gdy trafi na dużą liczbę', 'Tak, przy napisach'], 'Dlatego na strumieniu bez końca max() nigdy nie odpowie.'),
    10: Q('C', 'Chcesz wiedzieć, czy jest choć jeden dłużnik. Czemu lepsze anyMatch() niż filter().count() > 0?', ['Daje dokładną liczbę', 'Sortuje dłużników', 'Kończy na pierwszym', 'Zużywa listę'], 'count() ogląda wszystkich, choć odpowiedź znasz już po jednym.'),
    11: Q('D', 'Która para zapisów reduce jest poprawna?', ['reduce() i reduce(0)', 'reduce(+) i reduce(*)', 'reduce(max) i reduce(min)', 'reduce(0, f) i reduce(f)'], 'f mówi, jak połączyć dwie wartości. Wartość początkową możesz podać, ale nie musisz.'),
    12: Q('B', 'reduce(0, Integer::sum) na liście liczb. Jaki typ ma wynik?', ['Optional<Integer>', 'Integer', 'List<Integer>', 'IntStream'], 'Pudełko nie jest potrzebne: nawet dla pustej listy wynikiem będzie 0.'),
    13: Q('D', 'reduce(Integer::sum) bez wartości początkowej, a lista jest pusta. Co dostaniesz?', ['0', 'null', 'Wyjątek', 'Pusty Optional'], 'Nie ma od czego zacząć i nie ma czego zwrócić.'),
    14: Q('D', 'Co wypisze:', ['6', '0', '100', '106'], 'Zaczyna od 100 i dodaje 1, 2 i 3. Do zwykłej sumy zacznij od 0.', M('', 'System.out.println(Stream.of(1, 2, 3).reduce(100, Integer::sum));')),
    15: Q('B', 'Od czego zacząć reduce przy mnożeniu?', ['Od 0', 'Od 1', 'Od pierwszej liczby', 'Od -1'], 'Mnożenie przez 1 niczego nie zmienia. Zero wyzerowałoby cały wynik.'),
    16: Q('C', 'A od czego przy sklejaniu napisów?', ['Od "0"', 'Od null', 'Od ""', 'Od " "'], 'Pusty napis nic nie dokłada. Z null na początku stałoby słowo „null”.'),
    17: Q('A', 'Co wypisze:', ['abc', 'cba', 'a b c', '[a, b, c]'], 'Każdy wynik jest lewą stroną następnego łączenia: "" + a, potem a + b, potem ab + c.', M('', 'System.out.println(Stream.of("a", "b", "c").reduce("", (x, y) -> x + y));')),
    18: Q('B', 'reduce((a, b) -> a > b ? a : b). Czego to szuka?', ['Najmniejszej', 'Największej', 'Ostatniej', 'Sumy'], 'Z każdej pary zostaje większa. Krócej: reduce(Integer::max).'),
    19: Q('D', 'reduce(0, (suma, p) -> suma + p.cena(), Integer::sum). Po co trzeci argument?', ['Podaje wynik dla pustej listy', 'Sortuje ceny', 'Zamienia produkt na cenę', 'Łączy dwie sumy częściowe'], 'Suma to liczba, a element to produkt, więc drugi argument nie umie dodać sumy do sumy.'),
    20: Q('B', 'Kiedy ten trzeci argument naprawdę pracuje?', ['Zawsze', 'W strumieniu równoległym', 'Przy pustej liście', 'Przy sortowaniu'], 'Każdy wątek liczy swój kawałek, a kawałki trzeba na końcu złożyć.'),
    21: Q('B', 'Wyniki wyszukiwania są ułożone od najlepszego. Chcesz najlepszy. Co wywołasz?', ['findAny()', 'findFirst()', 'count()', 'anyMatch()'], 'findAny() może oddać dowolny z listy, zwłaszcza przy wielu wątkach.'),
    22: Q('D', 'Test z findAny() zawsze daje pierwszy element. Czy można na tym polegać?', ['Tak, to zasada', 'Tak, na listach', 'Tak, przy liczbach', 'Nie, tak tylko zwykle bywa'], 'Po zmianie na parallelStream() wynik może się zmieniać z uruchomienia na uruchomienie.'),
    23: Q('D', 'if (lista.stream().???(n -> n < 0)). Która metoda pasuje w miejsce znaków?', ['filter', 'findFirst', 'map', 'anyMatch'], 'if potrzebuje boolean. Pozostałe oddają strumień albo Optional, a findFirst nie przyjmuje warunku.'),
    24: Q('C', 'W dokumentacji metoda jest „short-circuiting”. Co to znaczy?', ['Może się zawiesić', 'Działa tylko raz', 'Może skończyć przed końcem danych', 'Zwraca krótki wynik'], 'Gdy odpowiedź jest pewna, reszta elementów nie jest już brana.'),
    25: Q('D', 'Która metoda musi poznać wszystkie elementy?', ['anyMatch()', 'findFirst()', 'noneMatch()', 'reduce()'], 'Każdy kolejny element może zmienić wynik. Pozostałe potrafią przerwać.'),
    26: Q('C', 'Co wypisze:', ['1 2 3 4 true', '3 true', '1 2 3 true', 'true'], 'Po trójce odpowiedź jest znana, więc czwórki nikt już nie bierze.', M('', 'boolean jest = Stream.of(1, 2, 3, 4)\n        .peek(n -> System.out.print(n + " "))\n        .anyMatch(n -> n == 3);\nSystem.out.println(jest);')),
    27: Q('A', 'Lista zadań jest pusta. Co zwróci allMatch(Zadanie::zrobione)?', ['true', 'false', 'null', 'Wyjątek'], 'Nie ma zadania, które łamie warunek. Jeśli pustą listę traktujesz inaczej, sprawdź ją osobno.'),
    28: Q('A', 'A co na pustej liście zwróci anyMatch()?', ['false', 'true', 'null', 'Wyjątek'], 'Szuka choć jednego pasującego, a nie ma żadnego.'),
    29: Q('C', 'Co wypisze:', ['false false true', 'true true true', 'true false true', 'false true false'], 'Kolejno: nikt nie łamie zasady, nikt nie pasuje, nikt nie przeszkadza.', M('', 'List<Integer> pusta = List.of();\nSystem.out.println(pusta.stream().allMatch(n -> n > 0) + " "\n        + pusta.stream().anyMatch(n -> n > 0) + " "\n        + pusta.stream().noneMatch(n -> n > 0));')),
    30: Q('B', 'Gdy klienta nie ma, chcesz własny wyjątek z numerem klienta. Co po findFirst()?', ['.get()', '.orElseThrow(() -> new BrakKlienta(id))', '.orElse(null)', '.orElseThrow()'], 'Wersja bez argumentu rzuca ogólny NoSuchElementException, z którego nie wiadomo, kogo szukałeś.'),
    31: Q('D', 'Kiedy lambdę można zamienić na zapis z dwoma dwukropkami?', ['Zawsze', 'Gdy ma dwie linie', 'Gdy zwraca liczbę', 'Gdy tylko woła jedną metodę'], 'Np. s -> s.trim() to String::trim. Przy s -> s.trim() + "!" już się nie da.'),
    32: Q('B', 'Ile jest rodzajów referencji do metod?', ['Dwa', 'Cztery', 'Trzy', 'Sześć'], 'Metoda statyczna, metoda konkretnego obiektu, metoda elementu i konstruktor.'),
    33: Q('C', 'Integer::parseInt. Kto wykonuje metodę?', ['Element strumienia', 'Obiekt System.out', 'Klasa Integer, element jest argumentem', 'Nowy obiekt'], 'To metoda statyczna: s -> Integer.parseInt(s).'),
    34: Q('A', 'System.out::println. Kto wykonuje metodę?', ['Obiekt System.out, element jest argumentem', 'Element strumienia', 'Klasa System', 'Nowy obiekt'], 'Po lewej stoi konkretny obiekt, a nie nazwa klasy: x -> System.out.println(x).'),
    35: Q('C', 'String::trim. Kto wykonuje metodę?', ['Klasa String', 'Obiekt System.out', 'Każdy element na sobie', 'Nowy napis'], 'Wygląda jak metoda statyczna, ale trim() nią nie jest, więc wykonuje ją element.'),
    36: Q('A', 'Która lambda znaczy to samo co String::isBlank?', ['s -> s.isBlank()', 's -> String.isBlank(s)', '() -> isBlank()', 's -> new String(s)'], 'Metodę wywołujemy na elemencie. Druga wersja byłaby dobra, gdyby metoda była statyczna.'),
    37: Q('A', 'A która znaczy to samo co Math::abs?', ['n -> Math.abs(n)', 'n -> n.abs()', '() -> Math.abs()', 'n -> new Math(n)'], 'abs jest statyczne, więc element trafia do nawiasu.'),
    38: Q('D', 'nazwy.stream().map(Plik::new). Co powstanie?', ['Jeden obiekt Plik', 'Lista nazw', 'Klasa Plik', 'Obiekt Plik z każdej nazwy'], 'To skrót n -> new Plik(n). Konstruktor musi przyjmować taki argument.'),
    39: Q('C', 'Czym w działaniu różni się String::length od s -> s.length()?', ['Jest szybsze', 'Zwraca long', 'Niczym', 'Działa tylko w map()'], 'To dwa zapisy tego samego. Wybierz ten, który łatwiej przeczytać.'),
    40: Q('D', 'Którą lambdę warto zamienić na referencję?', ['n -> n * 2', 's -> s.length() > 3', '(a, b) -> a + "-" + b', 'k -> k.nazwa()'], 'Tylko ona po prostu woła metodę. Zapis będzie krótszy: Klient::nazwa.'),
    41: Q('D', 'Ile razy w napisie t występuje litera „a”? Który zapis działa?', ['t.count("a")', 't.stream().count()', 't.chars().sum()', 't.chars().filter(c -> c == \'a\').count()'], 'chars() daje strumień kodów znaków. Napis nie ma metody stream().'),
    42: Q('A', 'Potrzebujesz sumy i liczby elementów z jednej listy. Czemu piszesz lista.stream() dwa razy?', ['Strumień działa raz', 'Suma zmienia listę', 'count() zeruje sumę', 'Dla szybkości'], 'Można też raz: mapToInt(...).summaryStatistics() ma obie liczby.'),
    43: Q('B', 'orElseThrow(() -> new Blad()), a wartość jest. Co się stanie?', ['Poleci Blad', 'Dostaniesz wartość', 'Powstanie i zniknie Blad', 'Dostaniesz null'], 'Lambda nawet nie zostanie wywołana. Dlatego podaje się przepis na wyjątek, a nie gotowy wyjątek.'),
    44: Q('A', 'Nie wszystkie wpłaty są dodatnie i chcesz pokazać te złe. Co zrobić po allMatch()?', ['Nowy strumień z filter()', 'Dopisać filter() do wyniku', 'Wywołać allMatch() ponownie', 'Odczytać je z wyniku'], 'allMatch() oddaje samo false i nie mówi, kto zawinił.'),
    45: Q('A', 'Co wypisze:', ['Optional[9]', '9', 'Optional[4]', '17'], 'Z każdej pary zostaje większa. Nie ma wartości początkowej, więc wynik jest w pudełku.', M('', 'System.out.println(Stream.of(4, 9, 4).reduce(Integer::max));')),
    46: Q('A', 'Czy w haśle p jest cyfra?', ['p.chars().anyMatch(Character::isDigit)', 'p.anyMatch(isDigit)', 'p.contains(Character)', 'p.chars().count() > 0'], 'Sprawdza znak po znaku i kończy na pierwszej cyfrze.'),
    47: Q('D', 'Z listy produktów chcesz łączną cenę. Jaka kolejność?', ['reduce(), potem map()', 'Samo reduce(Integer::sum)', 'sorted(), potem reduce()', 'map(cena), potem reduce(0, sum)'], 'Produktów nie da się dodać, dopóki nie zamienisz ich na liczby. Krócej: mapToInt(...).sum().'),
    48: Q('C', 'Masz listy imion i nazwisk tej samej długości. Jak je połączyć parami?', ['Stream.concat(imiona, nazwiska)', 'imiona.zip(nazwiska)', 'IntStream.range(0, n) i oba get(i)', 'imiona.addAll(nazwiska)'], 'Strumień numerów miejsc pozwala sięgnąć do obu list. concat ustawiłby je jedna za drugą.'),
    49: Q('B', 'Szukasz jednej największej liczby. Czemu max() zamiast sorted() i ostatniego elementu?', ['sorted() się myli', 'Wystarczy raz przejrzeć dane', 'max() zmienia listę', 'sorted() działa tylko na napisach'], 'Układanie całej listy to dużo zbędnej pracy.'),
    50: Q('A', 'reduce(0, (s, x) -> s + x.length()) na napisach się nie kompiluje. Dlaczego?', ['Wynik ma inny typ niż elementy', 'length() jest za długie', 'Zero musi być napisem', 'Brakuje filter()'], 'Wersja z dwoma argumentami wymaga jednego typu. Zrób najpierw mapToInt(String::length).'),
    51: Q('B', 'Stream s jest w zmiennej. Wołasz s.reduce(...), a potem s.count(). Co się stanie?', ['Oba wyniki', 'IllegalStateException', 'count() da 0', 'Błąd kompilacji'], 'reduce() już zużył ten strumień. Trzymaj w zmiennej listę.'),
    52: Q('B', 'Chcesz zobaczyć, ile elementów obejrzał findFirst(). Co pomoże?', ['count() po nim', 'peek() z println przed nim', 'sorted() przed nim', 'Dwa razy findFirst()'], 'peek() wypisze każdy element, który naprawdę ruszył.'),
    53: Q('C', 'lista.stream().map(drogaMetoda).findFirst(). Lista ma 1000 elementów. Ile razy ruszy drogaMetoda?', ['1000 razy', '500 razy', 'Raz', 'Ani razu'], 'Elementy idą pojedynczo, a pierwszy wystarczy. Gdyby stało tam sorted(), potrzebne byłyby wszystkie.'),
    54: Q('B', 'Pokój jest dostępny, gdy żadna rezerwacja nie zachodzi na datę. Rezerwacji nie ma. Co da noneMatch()?', ['false, bo brak danych', 'true, pokój wolny', 'null', 'Wyjątek'], 'Tutaj odpowiedź dla pustej listy jest dokładnie taka, jakiej chcesz.'),
    55: Q('C', 'Lista ma 20 elementów. Czy parallelStream() przyspieszy sumowanie?', ['Tak, wielokrotnie', 'Tak, dwa razy', 'Raczej spowolni', 'Zmieni wynik'], 'Rozdzielenie pracy na wątki kosztuje więcej niż dodanie 20 liczb.'),
    56: Q('D', 'Suma liczb całkowitych zwykłym i równoległym reduce. Czy wyniki mogą się różnić?', ['Tak, zawsze', 'Tak, przy dużych listach', 'Tak, losowo', 'Nie'], '(1 + 2) + 3 to tyle samo co 1 + (2 + 3), więc podział na kawałki nie szkodzi.'),
    57: Q('D', 'Jaką cechę musi mieć operacja w równoległym reduce?', ['Być szybka', 'Dawać liczby dodatnie', 'Zwracać Optional', 'Nie zależeć od ustawienia nawiasów'], 'Kawałki są łączone w grupach. Dodawanie, max i sklejanie to wytrzymują, odejmowanie nie.'),
    58: Q('B', '(10 − 3) − 2 a 10 − (3 − 2). Co z tego wynika dla równoległego reduce z odejmowaniem?', ['Będzie szybsze', 'Wynik może być błędny', 'Nic, wyniki są równe', 'Nie skompiluje się'], 'Pierwsze daje 5, drugie 9. Bezpieczniej zsumować liczby i odjąć raz.'),
    59: Q('A', 'Chcesz wypisać znalezionego klienta, a gdy go nie ma, nie robić nic. Co po findFirst()?', ['.ifPresent(System.out::println)', '.get()', '.forEach(System.out::println)', '.orElseThrow()'], 'Działa tylko przy pełnym pudełku. get() na pustym rzuciłby wyjątek.'),
    60: Q('C', 'filter(String::isEmpty). Czemu to pasuje do filter()?', ['Bo isEmpty jest statyczne', 'Bo każda metoda pasuje', 'Bo dla elementu daje boolean', 'Bo zwraca napis'], 'Liczy się to, co wchodzi i co wychodzi. String::length by nie pasowało, bo daje liczbę.'),
    61: Q('B', 'Potrzebujesz najniższej i najwyższej pensji jednym przejściem. Co wybierzesz?', ['min() i max() na jednym strumieniu', 'mapToInt(...).summaryStatistics()', 'sorted() i count()', 'findFirst() i findAny()'], 'Pierwsza opcja nie zadziała: po min() strumień jest zużyty.'),
    62: Q('D', 'reduce("", (a, b) -> a + ", " + b) na „x”, „y”. Co wyjdzie?', ['x, y', 'x, y,', 'xy', ', x, y'], 'Pierwsze łączenie to "" + ", " + "x". Pomoże wersja bez wartości początkowej albo joining.'),
    63: Q('B', 'filter() przed sorted() czy po nim? Wynik jest ten sam. Co jest lepsze?', ['Po, bo dane są już ułożone', 'Przed, bo mniej jest do sortowania', 'Bez różnicy nawet w pracy', 'Dwa razy'], 'Odrzuć niepotrzebne, zanim zaczniesz układać resztę.'),
    64: Q('B', 'sorted().filter(n -> n > 7).findFirst(). Czego to szuka?', ['Pierwszej w liście większej od 7', 'Najmniejszej większej od 7', 'Największej', 'Siódmej liczby'], 'Po sortowaniu rosnąco pierwsza pasująca jest najmniejszą. Prościej: filter i min().'),
    65: Q('D', 'mapa.entrySet().stream(). Co płynie w strumieniu?', ['Same klucze', 'Same wartości', 'Mapy', 'Wpisy z kluczem i wartością'], 'Używasz potem e.getKey() i e.getValue().'),
    66: Q('C', 'Potrzebujesz numeru elementu obok jego wartości. Co zrobisz?', ['lista.stream().index()', 'Doliczysz w forEach zmienną lokalną', 'IntStream.range(0, lista.size())', 'findFirst()'], 'Strumień nie zna numerów, więc idziesz po numerach i bierzesz lista.get(i). Zmiennej lokalnej lambda nie zmieni.'),
    67: Q('C', 'range(0, a.size()) i b.get(i), a lista b jest krótsza. Co grozi?', ['Puste miejsca', 'Pominięcie reszty', 'IndexOutOfBoundsException', 'Nic'], 'Idź tylko do Math.min(a.size(), b.size()).'),
    68: Q('C', 'Co wypisze:', ['Optional[3]', '1', 'Optional[1]', '3'], 'Komparator jest odwrócony, więc „największa” to ta, która normalnie jest najmniejsza.', M('', 'System.out.println(Stream.of(3, 1, 2).max(Comparator.reverseOrder()));')),
    69: Q('A', 'Dwie osoby mają tę samą najwyższą pensję. Ile osób odda max()?', ['Jedną', 'Dwie', 'Żadnej', 'Listę'], 'Chcesz wszystkich rekordzistów? Najpierw znajdź kwotę, potem odfiltruj osoby z taką pensją.'),
    70: Q('B', 'max(...) dał Optional<Klient>, a ty chcesz imię. Co jest najbezpieczniejsze?', ['.get().imie()', '.map(Klient::imie).orElse("brak")', '.toString()', '(String) wynik'], 'map() na pudełku działa tylko, gdy coś w nim jest. get() mogłoby rzucić wyjątek.'),
    71: Q('A', 'Po czym najszybciej poznać operację końcową?', ['Nie zwraca strumienia', 'Ma krótką nazwę', 'Przyjmuje lambdę', 'Zwraca liczbę'], 'filter() też przyjmuje lambdę, a toList() nie zwraca liczby. Liczy się to, czy łańcuch może iść dalej.'),
    72: Q('D', 'Pierwszy element pasuje od razu. Ile obejrzy findFirst()?', ['Wszystkie', 'Połowę', 'Dwa', 'Jeden'], 'Nie ma po co iść dalej. Dlatego warto filtrować strumieniem, a nie budować najpierw całą listę.'),
    73: Q('C', 'map(Integer::toString) na Stream<Integer> się nie kompiluje. Dlaczego?', ['Integer nie ma toString()', 'map() nie zwraca napisów', 'Pasują dwie metody naraz', 'Brakuje nawiasów'], 'Jest statyczne toString(int) i zwykłe toString(). Napisz String::valueOf albo n -> n.toString().'),
    74: Q('A', 'comparing(Klient::nazwisko). Na czym zostanie wywołane nazwisko()?', ['Na każdym porównywanym kliencie', 'Na klasie Klient', 'Na komparatorze', 'Na pierwszym kliencie listy'], 'To metoda elementu, czyli k -> k.nazwisko().'),
    75: Q('C', 'Która referencja tworzy nowe obiekty?', ['String::length', 'System.out::println', 'ArrayList::new', 'Integer::parseInt'], 'Po dwukropkach stoi new zamiast nazwy metody.'),
    76: Q('D', 'Czy wcześniejsze kończenie przydaje się przy krótkiej liście?', ['Nie, nigdy', 'Tylko od 1000 elementów', 'Tylko bez końca', 'Tak, gdy krok jest kosztowny'], 'Jeśli dla każdego elementu pytasz serwer, nawet 5 zamiast 10 pytań to duża oszczędność.'),
    77: Q('A', 'Czy wśród opłaconych zamówień jest jakieś powyżej 1000? Jak to zapisać?', ['filter(oplacone).anyMatch(k > 1000)', 'anyMatch(oplacone).filter(k > 1000)', 'count(oplacone, 1000)', 'findFirst(k > 1000)'], 'Najpierw kroki pośrednie, na końcu pytanie. Po anyMatch() masz już tylko boolean.'),
    78: Q('B', 'Masz Comparator<Osoba> po wieku do sorted(). Czy max() go przyjmie?', ['Nie, potrzebuje innego', 'Tak, bez zmian', 'Tak, odwrócony', 'Tylko z Optional'], 'max() odda osobę, która po sortowaniu byłaby ostatnia, czyli najstarszą.'),
    79: Q('B', 'Co wypisze:', ['ab', '97 98', 'a b', '1 2'], 'chars() daje liczby int, czyli kody znaków: a to 97, b to 98.', M('', 'String wynik = "ab".chars().mapToObj(String::valueOf).collect(Collectors.joining(" "));\nSystem.out.println(wynik);')),
    80: Q('D', 'Jak z tekstu dostać strumień znaków, a nie liczb?', ['t.chars()', 't.stream()', 't.chars().boxed()', 't.chars().mapToObj(c -> (char) c)'], 'boxed() zrobi z int obiekty Integer, więc dalej będą to liczby.'),
    81: Q('A', 'Metoda zwraca OptionalInt. Czy przypiszesz to do Optional<Integer>?', ['Nie, to inny typ', 'Tak, Java zamieni', 'Tak, przez get()', 'Tylko pusty'], 'OptionalInt trzyma zwykły int. Zamianę da boxed() przed szukaniem.'),
    82: Q('C', 'Średnia ocen: mapToInt(...).average(). Lista może być pusta. Co dopiszesz?', ['.get()', '.sum()', '.orElse(0)', '.toList()'], 'average() daje OptionalDouble. Zastanów się tylko, czy 0 nie wprowadzi kogoś w błąd.'),
    83: Q('B', 'Co wypisze:', ['7', '3', '-3', '13'], 'Zwykły strumień liczy od lewej: 10 − 5 = 5, potem 5 − 2 = 3. W równoległym nie byłoby pewności.', M('', 'System.out.println(Stream.of(5, 2).reduce(10, (a, b) -> a - b));')),
    84: Q('C', 'Średnią liczysz przez równoległe reduce((a, b) -> (a + b) / 2). Co jest źle?', ['Nic', 'Za wolne', 'Wynik zależy od kolejności łączenia', 'Zawsze da 0'], 'Dla 1, 2, 9 raz wyjdzie (1,5 + 9) / 2, a raz (1 + 5,5) / 2. Prawdziwa średnia to 4.'),
    85: Q('D', 'Która operacja nadaje się do równoległego reduce?', ['a - b', 'a / b', '(a + b) / 2', 'Math.max(a, b)'], 'Największa jest ta sama, niezależnie od tego, które pary porównasz najpierw.'),
    86: Q('A', 'Mierzysz strumień raz przez System.nanoTime(). Czemu wynikowi nie wierzyć?', ['Pierwsze uruchomienie jest wolniejsze', 'nanoTime() losuje', 'Strumienie nie mają czasu', 'Trzeba mierzyć w dniach'], 'Java przyspiesza kod w trakcie pracy. Do porządnych pomiarów służy narzędzie JMH.'),
    87: Q('D', 'Pięć razy wołasz lista.stream(). Ile razy kopiowana jest lista?', ['Pięć', 'Raz', 'Cztery', 'Ani razu'], 'Strumień tylko z niej czyta. Dlatego nie warto oszczędzać na tworzeniu nowego.'),
    88: Q('D', 'Chcesz oddać z metody coś, z czego wielu odbiorców zrobi strumień. Co zwrócisz?', ['Stream', 'Optional<Stream>', 'boolean', 'Listę'], 'Listy nic nie zużyje, a każdy zrobi sobie z niej własny strumień.'),
    89: Q('A', 'Najtańszy i najdroższy produkt. Ile komparatorów napiszesz?', ['Jeden, do min() i max()', 'Dwa różne', 'Żadnego', 'Po jednym na produkt'], 'Zapisz go w zmiennej: poCenie. Te same zasady porównania służą obu metodom.'),
    90: Q('C', 'Stream.iterate(1, n -> n * 2).filter(n -> n > 100).findFirst(). Co się stanie?', ['Program się nie skończy', 'Błąd kompilacji', 'Dostaniesz 128', 'Dostaniesz 100'], 'Liczby 1, 2, 4… rosną, aż 128 przejdzie filtr. findFirst() wtedy przerywa.'),
    91: Q('C', 'Która para zawiera tylko metody kończące wcześniej?', ['count i max', 'min i reduce', 'findFirst i anyMatch', 'reduce i allMatch'], 'Czasem wystarczy im jeden element. count, max, min i reduce potrzebują zwykle całości.'),
    92: Q('D', 'Lista równoległa, a wynik ma być zawsze ten sam pierwszy pasujący. Co wybierzesz?', ['findAny()', 'anyMatch()', 'forEach()', 'findFirst()'], 'Pilnuje kolejności nawet przy wielu wątkach, choć trochę na tym traci.'),
    93: Q('A', 'Kiedy reduce() z wartością początkową jest wygodniejsze?', ['Gdy dla pustej listy jest sensowny wynik', 'Gdy lista jest długa', 'Gdy szukasz największej', 'Gdy nie znasz typu'], 'Suma niczego to 0. Dla największej takiej wartości nie ma, więc lepszy jest Optional.'),
    94: Q('C', 'forEach(System.out::println). Co jest po lewej stronie dwukropków?', ['Klasa', 'Konstruktor', 'Konkretny obiekt', 'Element strumienia'], 'System.out to obiekt, który umie wypisywać. Elementy trafiają do nawiasu println.'),
    95: Q('B', 'Kiedy zwykła lambda jest lepsza od referencji?', ['Nigdy', 'Gdy trzeba zrobić coś więcej niż wywołanie', 'Przy napisach', 'W filter()'], 'Np. s -> s.length() > 3. Nie twórz metody tylko po to, żeby użyć dwukropków.'),
    96: Q('C', 'lista.stream().count() dla listy z milionem elementów. Skąd wynik może być prawie od razu?', ['Liczy tylko połowę', 'Zgaduje', 'Java zna rozmiar listy', 'Używa sorted()'], 'Bez filtra nie trzeba przeglądać elementów. Dlatego peek() przed takim count() może nic nie wypisać.'),
    97: Q('C', 'IntStream.empty().max().getAsInt(). Co się stanie?', ['0', 'Integer.MIN_VALUE', 'NoSuchElementException', 'null'], 'Pudełko jest puste. Bezpieczniej: orElse(0).'),
    98: Q('C', 'forEach() na parallelStream() wypisuje liczby w dziwnej kolejności. Czego użyć?', ['peek()', 'sorted()', 'forEachOrdered()', 'findFirst()'], 'forEach nie obiecuje kolejności przy wielu wątkach. sorted() przed nim też by nie pomogło.'),
    99: Q('A', 'Terminy nie są ułożone. Szukasz najbliższego wolnego. Co zrobisz?', ['filter(wolny).min(poDacie)', 'filter(wolny).findFirst()', 'filter(wolny).findAny()', 'filter(wolny).count()'], 'findFirst() odda pierwszy na liście, a on wcale nie musi być najwcześniejszy.'),
    100: Q('B', 'Od czego zacząć wybór operacji końcowej?', ['Od liczby elementów', 'Od tego, jaki wynik chcesz mieć', 'Od typu listy', 'Od liczby filtrów'], 'Tak lub nie: Match. Jeden element: find, min, max. Wiele: toList() albo collect().'),
  },
  grafiki: [
    { plik: 'q-pudelko', pytania: [1, 4, 5, 12, 13, 81, 82, 97], svg: ['warstwy', { title: 'Co oddadzą te metody dla pustej listy?',
      alt: 'count daje 0, reduce z zerem daje 0, reduce bez wartości, max i findFirst dają pusty Optional, a average pusty OptionalDouble.',
      rows: [{ name: 'count()', desc: 'zero elementów', tag: '0', tone: 'ok' }, { name: 'reduce(0, sum)', desc: 'wartość początkowa', tag: '0', tone: 'ok' }, { name: 'max, findFirst', desc: 'nie ma czego oddać', tag: 'Optional.empty', tone: 'host' }, { name: 'average()', desc: 'na strumieniu liczb', tag: 'puste pudełko', tone: 'host' }], note: 'Z pudełka bezpiecznie wyjmuje orElse(...).' }] },
    { plik: 'q-pusta', pytania: [27, 28, 29, 54], svg: ['warstwy', { title: 'Pusta lista i pytania tak lub nie',
      alt: 'allMatch true, bo nikt nie łamie warunku, noneMatch true, bo nikt nie pasuje, anyMatch false, bo nikt nie pasuje.',
      rows: [{ name: 'allMatch', desc: 'czy ktoś łamie zasadę? nikt', tag: 'true', tone: 'ok' }, { name: 'noneMatch', desc: 'czy ktoś pasuje? nikt', tag: 'true', tone: 'ok' }, { name: 'anyMatch', desc: 'czy ktoś pasuje? nikt', tag: 'false', tone: 'no' }], note: 'Pusta lista ma znaczyć „nie”? Sprawdź isEmpty() osobno.' }] },
    { plik: 'q-koniec', pytania: [9, 10, 24, 25, 26, 53, 72, 91], svg: ['warstwy', { title: 'Liczby 1, 2, 3, 4: co obejrzy strumień?',
      alt: 'anyMatch równe 3 obejrzy 1, 2, 3. findFirst obejrzy 1. max obejrzy wszystkie cztery.',
      rows: [{ name: 'findFirst()', desc: 'pierwszy wystarczy', tag: '1', tone: 'ok' }, { name: 'anyMatch(n == 3)', desc: 'do pierwszej pasującej', tag: '1 2 3', tone: 'ok' }, { name: 'max(...)', desc: 'następna może być większa', tag: '1 2 3 4', tone: 'host' }], note: 'sorted() po drodze i tak musi zebrać wszystkie.' }] },
    { plik: 'q-start', pytania: [14, 15, 16, 17, 62], svg: ['warstwy', { title: 'Od czego zacząć reduce?',
      alt: 'Dodawanie od 0, mnożenie od 1, sklejanie od pustego napisu, a przy przecinkach lepiej bez wartości początkowej.',
      rows: [{ name: 'dodawanie', desc: '0 + x to dalej x', tag: '0', tone: 'ok' }, { name: 'mnożenie', desc: '1 · x to dalej x', tag: '1', tone: 'ok' }, { name: 'sklejanie', desc: 'pusty napis nic nie dokłada', tag: '""', tone: 'ok' }, { name: 'z przecinkiem', desc: '"" dałoby: , x, y', tag: 'bez wartości', tone: 'no' }], note: 'Dobra wartość początkowa niczego nie zmienia.' }] },
    { plik: 'q-refy', pytania: [31, 32, 33, 34, 35, 36, 37, 38, 74, 75, 94], svg: ['warstwy', { title: 'Cztery rodzaje referencji do metod',
      alt: 'Integer::parseInt woła metodę klasy, System.out::println metodę obiektu, String::trim metodę elementu, Plik::new konstruktor.',
      rows: [{ name: 'Integer::parseInt', desc: 's -> Integer.parseInt(s)', tag: 'statyczna', tone: 'net' }, { name: 'out::println', desc: 'x -> System.out.println(x)', tag: 'obiektu', tone: 'host' }, { name: 'String::trim', desc: 's -> s.trim()', tag: 'elementu', tone: 'ok' }, { name: 'Plik::new', desc: 'n -> new Plik(n)', tag: 'konstruktor', tone: 'vio' }], note: 'Zamień zapis z powrotem na lambdę, a od razu widać, kto co woła.' }] },
    { plik: 'q-rownolegle', pytania: [19, 20, 56, 57, 58, 83, 84, 85], svg: ['warstwy', { title: 'Liczby 10, 3, 2 podzielone między dwa wątki',
      alt: 'Dodawanie od lewej i w kawałkach daje 15. Odejmowanie od lewej daje 5, a w kawałkach 9.',
      rows: [{ name: 'suma po kolei', desc: '(10 + 3) + 2', tag: '15', tone: 'ok' }, { name: 'suma w kawałkach', desc: '10 + (3 + 2)', tag: '15', tone: 'ok' }, { name: 'odejmowanie', desc: '(10 - 3) - 2', tag: '5', tone: 'net' }, { name: 'w kawałkach', desc: '10 - (3 - 2)', tag: '9', tone: 'no' }], note: 'Do pracy równoległej nadają się tylko działania niezależne od nawiasów.' }] },
    { plik: 'q-first', pytania: [21, 22, 64, 92, 99], svg: ['warstwy', { title: 'Terminy: 20 maja, 5 maja, 12 maja',
      alt: 'findFirst daje 20 maja, bo jest pierwszy na liście, findAny dowolny, a min po dacie 5 maja.',
      rows: [{ name: 'findFirst()', desc: 'pierwszy na liście', tag: '20 maja', tone: 'host' }, { name: 'findAny()', desc: 'którykolwiek', tag: 'nie wiadomo', tone: 'brak' }, { name: 'min(poDacie)', desc: 'najwcześniejszy', tag: '5 maja', tone: 'ok' }], note: 'Pierwszy na liście to nie to samo co najwcześniejszy.' }] },
    { plik: 'q-znaki', pytania: [41, 46, 79, 80], svg: ['warstwy', { title: '"ab".chars() i co dalej',
      alt: 'chars daje 97 i 98, mapToObj z rzutowaniem na char daje a i b, a boxed dalej liczby.',
      rows: [{ name: 'chars()', desc: 'strumień liczb int', tag: '97 98', tone: 'net' }, { name: 'boxed()', desc: 'te same liczby jako Integer', tag: '97 98', tone: 'host' }, { name: 'mapToObj', desc: 'c -> (char) c', tag: 'a b', tone: 'ok' }], note: 'Porównanie c == \'a\' działa bez zamiany.' }] },
  ],
};
