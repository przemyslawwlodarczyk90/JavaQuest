// 03/14 Optional
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Szukasz klienta o numerze 7, a takiego nie ma. Co ma oddać metoda? Kiedyś był to `null`, o którym łatwo zapomnieć, i program padał z `NullPointerException`. `Optional` mówi wprost: wyniku może nie być, zdecyduj, co wtedy.' },
    { naglowek: 'Czym jest Optional — i czym NIE jest', nowyNaglowek: 'Czym jest Optional — i czym nie jest', tekst: '`Optional<T>` to pudełko, w którym jest jedna wartość albo nic. Metoda, która go zwraca, uczciwie ostrzega, że wyniku może zabraknąć.\n\nNie jest to zamiennik każdego `null`. Pasuje do wyniku metody. Nie wkładaj go do pól klasy, parametrów ani list.' },
    { naglowek: 'Optional jako pudełko z etykietą „może być puste”', tekst: '`null` to paczka bez etykiety: dopiero po otwarciu widzisz, że nic nie przyszło. `Optional` ma na wierzchu napis „może być puste”. Zanim coś wyjmiesz, wiesz, że trzeba pomyśleć o obu przypadkach.' },
    { naglowek: 'Bez Optional a z Optional', tekst: 'Obie metody szukają tak samo. Różni je obietnica w pierwszym wierszu.', kod: `Map<Integer, String> klienci = Map.of(1, "Anna", 2, "Jan");

String a = klienci.get(7);                          // null, a typ String nic o tym nie mówi
// a.toUpperCase();                                 // NullPointerException

Optional<String> b = Optional.ofNullable(klienci.get(7));
// b.toUpperCase();                                 // nie skompiluje się, najpierw otwórz pudełko
System.out.println(b.map(String::toUpperCase).orElse("BRAK")); // BRAK` },
    { naglowek: 'Tworzenie Optional', nowyNaglowek: 'Trzy sposoby tworzenia', tekst: '`of` wybierz, gdy wartość na pewno jest. `ofNullable`, gdy może być `null`. `empty`, gdy wiesz, że wyniku nie ma.', kod: `System.out.println(Optional.of("Ala"));          // Optional[Ala]
System.out.println(Optional.ofNullable(null));   // Optional.empty
System.out.println(Optional.empty());            // Optional.empty
// Optional.of(null);                            // NullPointerException`, grafika: { plik: 'tworzenie', svg: ['warstwy', {
      title: 'Co wkładasz i co dostajesz',
      alt: 'of z wartością daje pełne pudełko, of z null rzuca wyjątek, ofNullable z null daje puste pudełko.',
      rows: [{ name: 'of("Ala")', desc: 'wartość jest', tag: 'Optional[Ala]', tone: 'ok' }, { name: 'of(null)', desc: 'obietnica złamana', tag: 'wyjątek', tone: 'no' }, { name: 'ofNullable("Ala")', desc: 'wartość jest', tag: 'Optional[Ala]', tone: 'ok' }, { name: 'ofNullable(null)', desc: 'null zamienia się w pustkę', tag: 'Optional.empty', tone: 'host' }],
      note: 'Nie wiesz, czy będzie null? Weź ofNullable.' }] } },
    { naglowek: 'Praktyczny przypadek: bezpieczne wyciąganie zagnieżdżonych pól', nowyNaglowek: 'Praktyka: użytkownik, adres, miasto', tekst: 'Adresu może nie być i miasta może nie być. Łańcuch `map` radzi sobie z oboma przypadkami bez ani jednego `if`.', kod: `record Address(String city) { }
record User(String name, Address address) { }

static String cityOf(User user) {
    return Optional.ofNullable(user)
            .map(User::address)
            .map(Address::city)
            .orElse("nieznane");
}

// cityOf(new User("Jan", new Address("Kraków"))) -> Kraków
// cityOf(new User("Ewa", null))                  -> nieznane
// cityOf(null)                                   -> nieznane` },
    { naglowek: 'Co dzieje się przy łańcuchu .map().map().orElse()', nowyNaglowek: 'Co robi łańcuch dla Ewy bez adresu', tekst: '1. Pudełko zawiera Ewę.\n2. `map(User::address)` pyta o adres i dostaje `null`. Pudełko staje się puste.\n3. `map(Address::city)` widzi puste pudełko i nic nie wywołuje.\n4. `orElse("nieznane")` nie ma czego wyjąć, więc oddaje „nieznane”.\n\nPustka przechodzi przez cały łańcuch i nigdzie nie powstaje wyjątek.', grafika: { plik: 'lancuch', svg: ['przeplyw', {
      title: 'Ewa nie ma adresu',
      alt: 'Pudełko z Ewą po pierwszym map staje się puste, drugi map nic nie robi, a orElse oddaje napis nieznane.',
      steps: [{ code: '[Ewa]', lines: ['pełne', 'pudełko'], tone: 'net' }, { code: 'map(address)', lines: ['adres to null,', 'pudełko puste'], tone: 'host' }, { code: 'map(city)', lines: ['pominięte,', 'dalej puste'], tone: 'brak' }, { code: 'orElse', lines: ['„nieznane”'], tone: 'ok' }],
      note: 'Puste pudełko przechodzi przez kolejne kroki bez wyjątku.' }] } },
    { naglowek: 'orElseGet() jest leniwy, orElse() nie jest', nowyNaglowek: 'orElse() liczy zawsze, orElseGet() w razie potrzeby', tekst: 'W `orElse(wczytajZBazy())` Java najpierw woła `wczytajZBazy()`, a dopiero potem sprawdza pudełko. Pracuje więc także wtedy, gdy wartość już jest.\n\n`orElseGet(() -> wczytajZBazy())` dostaje tylko przepis i użyje go dopiero przy pustym pudełku. Dla gotowej wartości, np. `orElse(0)`, nie ma to znaczenia.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `findById(id)` w Spring Data: rekordu może nie być.\n- `findFirst()`, `min()` i `max()` w strumieniach.\n- Odczyt ustawień: zmienna środowiska, plik, wartość domyślna.\n- Własne metody `find...`, które mogą nic nie znaleźć.' },
    { naglowek: 'Pułapka: optional.get() bez sprawdzenia obecności wartości', nowyNaglowek: 'Pułapka: get() na pustym pudełku', tekst: '`get()` na pustym pudełku rzuca `NoSuchElementException`. Zamiast jednego wyjątku masz drugi, a problem został ten sam.\n\nJest też gorsza pułapka: metoda zwracająca `Optional` nigdy nie powinna oddać `null`. Zwróć `Optional.empty()`.' },
    { naglowek: 'get() bez sprawdzenia', tekst: 'Dla nieznanego numeru program pada.', kod: `Optional<String> klient = Optional.ofNullable(Map.of(1, "Anna").get(7));
String imie = klient.get(); // NoSuchElementException: No value present` },
    { naglowek: 'Naprawa: orElse/orElseGet/orElseThrow zamiast get()', nowyNaglowek: 'Naprawa: zdecyduj, co przy braku', tekst: 'Wartość zastępcza albo czytelny wyjątek. Wybór zależy od tego, czy brak jest normalny.', kod: `Optional<String> klient = Optional.ofNullable(Map.of(1, "Anna").get(7));

System.out.println(klient.orElse("Gość")); // Gość

String imie = klient.orElseThrow(
        () -> new IllegalArgumentException("Nie ma klienta 7")); // wyjątek z jasnym opisem` },
    { naglowek: 'Kiedy Optional, a kiedy zwykły null', nowyNaglowek: 'Kiedy zwracać Optional', tekst: '- Metoda szuka i może nie znaleźć: tak.\n- Metoda zawsze ma wynik: nie, to tylko dodatkowe pudełko.\n- Metoda zwraca listę: nie, oddaj pustą listę.\n- Pole klasy: nie. Zostaw zwykłe pole, a `Optional` niech zwraca metoda odczytu.\n- Parametr metody: nie. Zrób drugą wersję metody bez tego parametru.' },
    { naglowek: 'Katalog metod: Optional', nowyNaglowek: 'Katalog metod', tekst: 'Tworzenie: `of`, `ofNullable`, `empty`.\n\nWyjmowanie:\n- `orElse(wartość)`,\n- `orElseGet(przepis)`: liczy tylko przy braku,\n- `orElseThrow()`: `NoSuchElementException`,\n- `orElseThrow(przepis)`: własny wyjątek,\n- `get()`: działa jak `orElseThrow()`, ale nazwa nie ostrzega.\n\nDziałanie:\n- `ifPresent(akcja)`,\n- `ifPresentOrElse(akcja, gdyPusto)`,\n- `isPresent()`, `isEmpty()`.\n\nPrzekształcanie, wynikiem jest nadal pudełko:\n- `map(f)`: gdy f zwraca zwykłą wartość,\n- `flatMap(f)`: gdy f sama zwraca `Optional`,\n- `filter(warunek)`: niepasująca wartość znika,\n- `or(przepis)`: przy braku weź inne pudełko.\n\n`stream()` zamienia pudełko na strumień z jednym elementem lub żadnym.\n\nDla liczb są `OptionalInt`, `OptionalLong` i `OptionalDouble`. Mają `getAsInt()` i podobne, ale nie mają `map` ani `filter`.\n\n`or`, `stream` i `ifPresentOrElse` działają od Javy 9, `orElseThrow()` bez argumentu od 10, a `isEmpty` od 11.', kod: `Optional<String> email = Optional.of("jan@example.com");
email.filter(e -> e.contains("@")).ifPresentOrElse(
        e -> System.out.println("Dobry: " + e),       // Dobry: jan@example.com
        () -> System.out.println("Zły adres"));

Optional<String> zPliku = Optional.empty();
System.out.println(zPliku.or(() -> Optional.of("pl")).orElseThrow()); // pl

List<Optional<Integer>> wyniki = List.of(Optional.of(5), Optional.empty(), Optional.of(3));
System.out.println(wyniki.stream().flatMap(Optional::stream).toList()); // [5, 3]` },
    { naglowek: 'Podsumowanie', tekst: '`Optional` to pudełko z wartością albo puste. Zwracaj go z metod, które mogą nic nie znaleźć. `map`, `flatMap` i `filter` omijają puste pudełko, a `orElse`, `orElseGet` i `orElseThrow` decydują, co przy braku. Unikaj `get()` i nigdy nie zwracaj `null` zamiast pustego pudełka.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Utwórz Optional.of("Java"). Wypisz całe pudełko, wynik isPresent() i samą wartość.', hint: 'Wartość wyjmij przez orElseThrow(). Działa jak get(), ale nazwa mówi, czym to grozi.', solution: imp('Optional') + `public static void main(String[] args) {
    Optional<String> box = Optional.of("Java");
    System.out.println(box);               // Optional[Java]
    System.out.println(box.isPresent());   // true
    System.out.println(box.orElseThrow()); // Java
}` },
    2: { prompt: 'Utwórz puste pudełko. Wypisz isPresent() i isEmpty(), a potem wywołaj get() w try/catch i wypisz komunikat wyjątku.', hint: 'Złap NoSuchElementException.', solution: imp('NoSuchElementException', 'Optional') + `public static void main(String[] args) {
    Optional<String> empty = Optional.empty();
    System.out.println(empty.isPresent()); // false
    System.out.println(empty.isEmpty());   // true
    try {
        empty.get();
    } catch (NoSuchElementException e) {
        System.out.println(e.getMessage()); // No value present
    }
}` },
    3: { prompt: 'Zmienne a = "wartość" i b = null włóż do pudełek przez ofNullable i wypisz oba. Co by się stało z Optional.of(b)?', hint: 'ofNullable zamienia null na puste pudełko.', solution: imp('Optional') + `public static void main(String[] args) {
    String a = "wartość";
    String b = null;
    System.out.println(Optional.ofNullable(a)); // Optional[wartość]
    System.out.println(Optional.ofNullable(b)); // Optional.empty
    try {
        Optional.of(b);
    } catch (NullPointerException e) {
        System.out.println("of(null) rzuca NullPointerException");
    }
}` },
    4: { prompt: 'Napisz metodę greeting(Optional<String>), która zwraca "Witaj, IMIĘ", a dla pustego pudełka "Witaj, Gość". Sprawdź oba przypadki.', hint: 'orElse("Gość"). Pudełko jest tu parametrem tylko dla ćwiczenia.', solution: imp('Optional') + `static String greeting(Optional<String> name) {
    return "Witaj, " + name.orElse("Gość");
}

public static void main(String[] args) {
    System.out.println(greeting(Optional.of("Ola"))); // Witaj, Ola
    System.out.println(greeting(Optional.empty()));   // Witaj, Gość
}` },
    5: { prompt: 'Dla pustego Optional<Integer> weź wartość 100 przez orElse i przez orElseGet. Kiedy wybrać który?', hint: 'orElseGet dostaje lambdę, czyli przepis na wartość.', solution: imp('Optional') + `public static void main(String[] args) {
    Optional<Integer> empty = Optional.empty();
    System.out.println(empty.orElse(100));          // 100
    System.out.println(empty.orElseGet(() -> 100)); // 100
    // Gotowa wartość: orElse. Coś, co trzeba dopiero policzyć lub wczytać: orElseGet
}` },
    6: { prompt: 'Dla pustego pudełka rzuć IllegalStateException z opisem "Brak danych". Złap go i wypisz opis.', hint: 'orElseThrow(() -> new IllegalStateException(...)).', solution: imp('Optional') + `public static void main(String[] args) {
    Optional<String> empty = Optional.empty();
    try {
        empty.orElseThrow(() -> new IllegalStateException("Brak danych"));
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // Brak danych
    }
}` },
    7: { prompt: 'Dla Optional.of("kot") wypisz wartość wielkimi literami przez ifPresent. Zrób to samo dla pustego pudełka.', hint: 'Przy pustym pudełku lambda nie ruszy i nic się nie wypisze.', solution: imp('Optional') + `public static void main(String[] args) {
    Optional<String> full = Optional.of("kot");
    Optional<String> empty = Optional.empty();
    full.ifPresent(v -> System.out.println(v.toUpperCase()));  // KOT
    empty.ifPresent(v -> System.out.println(v.toUpperCase())); // nic
}` },
    8: { prompt: 'Napisz metodę show(Optional<Integer>), która przez ifPresentOrElse wypisuje wartość albo "Brak wartości". Sprawdź na pełnym i pustym pudełku.', hint: 'Pierwsza lambda dostaje wartość, druga ma puste nawiasy.', solution: imp('Optional') + `static void show(Optional<Integer> box) {
    box.ifPresentOrElse(
        v -> System.out.println("Wartość: " + v),
        () -> System.out.println("Brak wartości"));
}

public static void main(String[] args) {
    show(Optional.of(5));    // Wartość: 5
    show(Optional.empty());  // Brak wartości
}` },
    9: { prompt: 'Z Optional.of("  ala  ") usuń spacje z brzegów i zamień litery na wielkie. Wypisz wynik.', hint: 'Dwa razy map(). Każde oddaje nowe pudełko.', solution: imp('Optional') + `public static void main(String[] args) {
    Optional<String> name = Optional.of("  ala  ");
    System.out.println(name.map(String::trim).map(String::toUpperCase).orElse("brak")); // ALA
}` },
    10: { prompt: 'Dla Optional.of(15) użyj filter: raz n > 10, raz n > 100. Wypisz oba pudełka, a drugie także przez orElse(-1).', hint: 'Gdy wartość nie pasuje, pudełko robi się puste.', solution: imp('Optional') + `public static void main(String[] args) {
    Optional<Integer> box = Optional.of(15);
    System.out.println(box.filter(n -> n > 10));             // Optional[15]
    System.out.println(box.filter(n -> n > 100));            // Optional.empty
    System.out.println(box.filter(n -> n > 100).orElse(-1)); // -1
}` },
    11: { prompt: 'Napisz safeDivide(a, b), która zwraca Optional<Integer>, a dla b = 0 puste pudełko. Wypisz wyniki dla (10, 2) i (10, 0).', hint: 'Nie wypisuj -1 jako „brak”, bo -1 może być prawdziwym wynikiem dzielenia. Lepszy jest napis.', solution: imp('Optional') + `static Optional<Integer> safeDivide(int a, int b) {
    return b == 0 ? Optional.empty() : Optional.of(a / b);
}

public static void main(String[] args) {
    System.out.println(safeDivide(10, 2).map(String::valueOf).orElse("nie da się")); // 5
    System.out.println(safeDivide(10, 0).map(String::valueOf).orElse("nie da się")); // nie da się
}` },
    12: { prompt: 'Lista {"Ala","Bartłomiej","Cezary","Dawid"}. Znajdź pierwsze imię dłuższe niż 6 liter, a gdy go nie ma, wypisz "brak".', hint: 'findFirst() zwraca Optional.', solution: imp('List') + `public static void main(String[] args) {
    System.out.println(List.of("Ala", "Bartłomiej", "Cezary", "Dawid").stream()
        .filter(n -> n.length() > 6)
        .findFirst()
        .orElse("brak")); // Bartłomiej
}` },
    13: { prompt: 'Rekordy Address(city) i User(name, address). Napisz cityOf(User), która zwraca miasto albo "nieznane". Sprawdź: pełne dane, brak adresu, brak miasta, brak użytkownika.', hint: 'ofNullable na początku i dwa razy map. Gdy funkcja w map odda null, pudełko robi się puste.', solution: imp('Optional') + `record Address(String city) { }
record User(String name, Address address) { }

static String cityOf(User user) {
    return Optional.ofNullable(user)
        .map(User::address)
        .map(Address::city)
        .orElse("nieznane");
}

public static void main(String[] args) {
    System.out.println(cityOf(new User("Jan", new Address("Warszawa")))); // Warszawa
    System.out.println(cityOf(new User("Ewa", null)));                    // nieznane
    System.out.println(cityOf(new User("Ola", new Address(null))));       // nieznane
    System.out.println(cityOf(null));                                     // nieznane
}` },
    14: { prompt: 'Trzy pudełka: pierwsze i drugie puste, trzecie z napisem "zapas". Wypisz pierwszą dostępną wartość, używając or().', hint: 'or() oddaje pudełko, więc można je łączyć. orElse() zakończyłoby łańcuch.', solution: imp('Optional') + `public static void main(String[] args) {
    Optional<String> first = Optional.empty();
    Optional<String> second = Optional.empty();
    Optional<String> third = Optional.of("zapas");
    System.out.println(first.or(() -> second).or(() -> third).orElse("brak")); // zapas
}` },
    15: { prompt: 'Zamień na strumień pudełko z "x" i pudełko puste. Policz elementy każdego strumienia.', hint: 'stream() daje jeden element albo żadnego.', solution: imp('Optional') + `public static void main(String[] args) {
    System.out.println(Optional.of("x").stream().count());  // 1
    System.out.println(Optional.empty().stream().count());  // 0
}` },
    16: { prompt: 'Napisz checkEmail(String), która przez filter i ifPresentOrElse wypisuje "Poprawny: ..." albo "Niepoprawny". Adres ma mieć znak @ i kropkę po nim. Sprawdź "jan@example.com", "janexample" i null.', hint: 'e.indexOf(\'.\', e.indexOf(\'@\')) szuka kropki dopiero od znaku @. Dla null użyj ofNullable.', solution: imp('Optional') + `static void checkEmail(String email) {
    Optional.ofNullable(email)
        .filter(e -> e.indexOf('@') > 0 && e.indexOf('.', e.indexOf('@')) > 0)
        .ifPresentOrElse(
            e -> System.out.println("Poprawny: " + e),
            () -> System.out.println("Niepoprawny"));
}

public static void main(String[] args) {
    checkEmail("jan@example.com"); // Poprawny: jan@example.com
    checkEmail("janexample");      // Niepoprawny
    checkEmail(null);              // Niepoprawny
}` },
    17: { prompt: 'Z Optional.of("42") zrób liczbę, pomnóż ją przez 2 i wypisz. Jaki typ ma pudełko po każdym kroku?', hint: 'map() może zmienić typ zawartości.', solution: imp('Optional') + `public static void main(String[] args) {
    Optional<String> text = Optional.of("42");
    Optional<Integer> number = text.map(Integer::parseInt);
    Optional<Integer> doubled = number.map(n -> n * 2);
    System.out.println(doubled.orElse(0)); // 84
}` },
    18: { prompt: 'Napisz computeDefault(), która wypisuje "Liczę..." i zwraca "domyślna". Na pełnym pudełku wywołaj orElse(computeDefault()) i orElseGet(() -> computeDefault()). Kiedy pojawi się napis?', hint: 'Argument metody jest liczony, zanim metoda ruszy. Lambda to tylko przepis.', solution: imp('Optional') + `static String computeDefault() {
    System.out.println("Liczę...");
    return "domyślna";
}

public static void main(String[] args) {
    Optional<String> full = Optional.of("gotowe");
    System.out.println("orElse:");
    System.out.println(full.orElse(computeDefault()));            // Liczę... i gotowe
    System.out.println("orElseGet:");
    System.out.println(full.orElseGet(() -> computeDefault()));   // samo gotowe
}` },
    19: { prompt: 'Mapa {"jabłko":10,"banan":5}. Podaj liczbę sztuk kiwi, a dla brakującego owocu 0. Zrób to przez Optional i przez getOrDefault().', hint: 'Dla samej mapy getOrDefault() jest prostsze.', solution: imp('Map', 'Optional') + `public static void main(String[] args) {
    Map<String, Integer> stock = Map.of("jabłko", 10, "banan", 5);
    System.out.println(Optional.ofNullable(stock.get("kiwi")).orElse(0)); // 0
    System.out.println(stock.getOrDefault("kiwi", 0));                    // 0
}` },
    20: { prompt: 'Napisz requireAdult(int), która oddaje wiek, a dla niepełnoletnich rzuca IllegalArgumentException. Użyj filter i orElseThrow. Sprawdź 25 i 15. Czy zwykły if byłby tu gorszy?', hint: 'filter opróżnia pudełko, gdy wiek jest za mały.', solution: imp('Optional') + `static int requireAdult(int age) {
    return Optional.of(age)
        .filter(a -> a >= 18)
        .orElseThrow(() -> new IllegalArgumentException("Niepełnoletni: " + age));
}

public static void main(String[] args) {
    for (int age : new int[]{ 25, 15 }) {
        try {
            System.out.println("Przyjęty: " + requireAdult(age)); // Przyjęty: 25
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());                   // Niepełnoletni: 15
        }
    }
    // W prawdziwym kodzie zwykły if jest tu czytelniejszy, bo wartość zawsze istnieje
}` },
    21: { prompt: 'Mapa {1:"Anna",2:"Bartek",3:"Celina"}. Napisz findUserById(int), która zwraca Optional<String>. Dla 1, 5 i 3 wypisz imię albo "Nie ma użytkownika X".', hint: 'Optional.ofNullable(users.get(id)).', solution: imp('Map', 'Optional') + `static final Map<Integer, String> USERS = Map.of(1, "Anna", 2, "Bartek", 3, "Celina");

static Optional<String> findUserById(int id) {
    return Optional.ofNullable(USERS.get(id));
}

public static void main(String[] args) {
    for (int id : new int[]{ 1, 5, 3 }) {
        findUserById(id).ifPresentOrElse(
            name -> System.out.println("Znaleziono: " + name),
            () -> System.out.println("Nie ma użytkownika " + id));
    }
}` },
    22: { prompt: 'Klasa Company ma nazwę i pole boss, które może być null. Metoda getBoss() ma zwracać Optional<Boss>. Wypisz imię szefa albo "brak szefa" dla dwóch firm. Potem weź Optional<Company> i zrób to samo.', hint: 'Pole zostaje zwykłe, a Optional tworzy metoda odczytu. Od Optional<Company> do szefa idź przez flatMap.', solution: imp('List', 'Optional') + `record Boss(String name) { }

static class Company {
    private final String name;
    private final Boss boss; // może być null

    Company(String name, Boss boss) {
        this.name = name;
        this.boss = boss;
    }

    String getName() { return name; }
    Optional<Boss> getBoss() { return Optional.ofNullable(boss); }
}

public static void main(String[] args) {
    Company a = new Company("Firma A", new Boss("Jan Kowalski"));
    Company b = new Company("Firma B", null);
    for (Company c : List.of(a, b)) {
        System.out.println(c.getName() + ": " + c.getBoss().map(Boss::name).orElse("brak szefa"));
    }

    Optional<Company> found = Optional.of(a);
    System.out.println(found.flatMap(Company::getBoss).map(Boss::name).orElse("brak szefa")); // Jan Kowalski
}` },
    23: { prompt: 'Lista {"10","abc","20","xyz","5"}. Napisz parse(String), która zwraca Optional<Integer>, i policz sumę poprawnych liczb.', hint: 'W parse złap NumberFormatException i oddaj puste pudełko. flatMap(Optional::stream) pominie puste.', solution: imp('List', 'Optional') + `static Optional<Integer> parse(String s) {
    try {
        return Optional.of(Integer.parseInt(s));
    } catch (NumberFormatException e) {
        return Optional.empty();
    }
}

public static void main(String[] args) {
    int sum = List.of("10", "abc", "20", "xyz", "5").stream()
        .map(s -> parse(s))
        .flatMap(Optional::stream)
        .mapToInt(n -> n)
        .sum();
    System.out.println(sum); // 35
}` },
    24: { prompt: 'Trzy metody szukają ustawienia: fromEnv() i fromFile() nic nie znajdują, fromDefaults() oddaje "pl". Połącz je przez or(). Niech każda wypisuje swoją nazwę, żeby było widać, które ruszyły.', hint: 'or() dostaje przepis, więc następne źródło rusza tylko wtedy, gdy poprzednie zawiodło.', solution: imp('Optional') + `static Optional<String> fromEnv() {
    System.out.println("środowisko");
    return Optional.empty();
}

static Optional<String> fromFile() {
    System.out.println("plik");
    return Optional.empty();
}

static Optional<String> fromDefaults() {
    System.out.println("domyślne");
    return Optional.of("pl");
}

public static void main(String[] args) {
    String language = fromEnv().or(() -> fromFile()).or(() -> fromDefaults()).orElseThrow();
    System.out.println("Język: " + language); // Język: pl
    // Gdyby fromEnv() coś znalazło, pozostałe metody by nie ruszyły
}` },
    25: { prompt: 'Porównaj dwa pudełka Optional.of("test") przez equals(). Dodaj oba do HashSet i sprawdź rozmiar. Dlaczego nie porównywać ich przez ==?', hint: 'equals() patrzy na zawartość, a == na to, czy to ten sam obiekt.', solution: imp('HashSet', 'Optional', 'Set') + `public static void main(String[] args) {
    Optional<String> a = Optional.of("test");
    Optional<String> b = Optional.of("test");
    System.out.println(a.equals(b)); // true

    Set<Optional<String>> set = new HashSet<>();
    set.add(a);
    set.add(b);
    System.out.println(set.size()); // 1
}` },
    26: { prompt: 'Rekord Account(int balance) z metodą withdraw(int), która zwraca Optional<Account>: nowe konto albo puste pudełko, gdy brakuje pieniędzy. Zacznij od 100 i wypłać 30, 50, 40, a potem 30, 50, 10.', hint: 'flatMap, bo withdraw() sama zwraca pudełko. Kwoty trzymaj w int, np. w groszach, bo double gubi grosze.', solution: imp('Optional') + `record Account(int balance) {
    Optional<Account> withdraw(int amount) {
        return amount > balance ? Optional.empty() : Optional.of(new Account(balance - amount));
    }
}

static void tryThree(int a, int b, int c) {
    Optional.of(new Account(100))
        .flatMap(acc -> acc.withdraw(a))
        .flatMap(acc -> acc.withdraw(b))
        .flatMap(acc -> acc.withdraw(c))
        .ifPresentOrElse(
            acc -> System.out.println("Zostało " + acc.balance()),
            () -> System.out.println("Za mało pieniędzy"));
}

public static void main(String[] args) {
    tryThree(30, 50, 40); // Za mało pieniędzy, bo było już tylko 20
    tryThree(30, 50, 10); // Zostało 10
}` },
    27: { prompt: 'Firma ma dział, dział ma kierownika, kierownik ma imię. Każdego może brakować, a metody dzial(), kierownik() i imie() zwracają Optional. Wypisz imię kierownika albo "brak danych" dla: pełnych danych, firmy bez działu, działu bez kierownika.', hint: 'Zwykłe pola mogą być null, a metody odczytu robią z nich pudełka. Dalej same flatMap.', solution: imp('List', 'Optional') + `static class Kierownik {
    private final String imie;
    Kierownik(String imie) { this.imie = imie; }
    Optional<String> imie() { return Optional.ofNullable(imie); }
}

static class Dzial {
    private final Kierownik kierownik;
    Dzial(Kierownik kierownik) { this.kierownik = kierownik; }
    Optional<Kierownik> kierownik() { return Optional.ofNullable(kierownik); }
}

static class Firma {
    private final Dzial dzial;
    Firma(Dzial dzial) { this.dzial = dzial; }
    Optional<Dzial> dzial() { return Optional.ofNullable(dzial); }
}

public static void main(String[] args) {
    List<Firma> firmy = List.of(
        new Firma(new Dzial(new Kierownik("Anna"))),
        new Firma(null),
        new Firma(new Dzial(null)));
    for (Firma f : firmy) {
        System.out.println(f.dzial()
            .flatMap(Dzial::kierownik)
            .flatMap(Kierownik::imie)
            .orElse("brak danych")); // Anna, brak danych, brak danych
    }
}` },
    28: { prompt: 'Mapa ocen {"A":[80,90,70],"B":[],"C":[60]}. Napisz averageScore(String), która zwraca OptionalDouble: puste, gdy grupy nie ma albo nie ma ocen. Sprawdź A, B i D.', hint: 'getOrDefault(group, List.of()) zamieni brak grupy na pustą listę, a average() sama poradzi sobie z pustką.', solution: imp('List', 'Map', 'OptionalDouble') + `static final Map<String, List<Integer>> SCORES = Map.of("A", List.of(80, 90, 70), "B", List.of(), "C", List.of(60));

static OptionalDouble averageScore(String group) {
    return SCORES.getOrDefault(group, List.of()).stream().mapToInt(n -> n).average();
}

public static void main(String[] args) {
    for (String group : List.of("A", "B", "D")) {
        averageScore(group).ifPresentOrElse(
            avg -> System.out.println(group + ": " + avg),       // A: 80.0
            () -> System.out.println(group + ": brak ocen"));    // B i D
    }
}` },
    29: { prompt: 'Lista prób typu Supplier<Optional<String>>: dwie pierwsze zawodzą, trzecia oddaje "sukces", czwarta nie powinna już ruszyć. Zwróć pierwszy udany wynik, a gdy wszystkie zawiodą, rzuć wyjątek.', hint: 'Strumień jest leniwy: map(Supplier::get), flatMap(Optional::stream) i findFirst() zatrzymają się na pierwszym wyniku.', solution: imp('List', 'Optional', 'function.Supplier') + `static Supplier<Optional<String>> attempt(int number, Optional<String> result) {
    return () -> {
        System.out.println("próba " + number);
        return result;
    };
}

public static void main(String[] args) {
    List<Supplier<Optional<String>>> attempts = List.of(
        attempt(1, Optional.empty()),
        attempt(2, Optional.empty()),
        attempt(3, Optional.of("sukces")),
        attempt(4, Optional.of("za późno")));

    String result = attempts.stream()
        .map(Supplier::get)
        .flatMap(Optional::stream)
        .findFirst()
        .orElseThrow(() -> new IllegalStateException("Wszystkie próby zawiodły"));
    System.out.println(result); // sukces, a próby 4 nie było
}` },
    30: { prompt: 'Lista pudełek: 5, puste, 10, puste, 3. Policz sumę obecnych wartości i liczbę pustych pudełek.', hint: 'flatMap(Optional::stream) do sumy, filter(Optional::isEmpty) do liczenia pustych.', solution: imp('List', 'Optional') + `public static void main(String[] args) {
    List<Optional<Integer>> boxes = List.of(
        Optional.of(5), Optional.empty(), Optional.of(10), Optional.empty(), Optional.of(3));
    int sum = boxes.stream().flatMap(Optional::stream).mapToInt(n -> n).sum();
    long empty = boxes.stream().filter(Optional::isEmpty).count();
    System.out.println(sum + " " + empty); // 18 2
}` },
  },
  quiz: {
    1: Q('A', 'Metoda zwraca Optional<Klient>. Co ci mówi?', ['Klienta może nie być', 'Klientów będzie wielu', 'Klient jest zawsze', 'Klient jest nieważny'], 'Pudełko zawiera jednego klienta albo nic. Musisz przewidzieć oba przypadki.'),
    2: Q('A', 'Skąd wziąć klasę Optional?', ['Z pakietu java.util', 'Z osobnej biblioteki', 'Ze Springa', 'Trzeba ją napisać'], 'Jest w Javie od wersji 8. Wystarczy import.'),
    3: Q('A', 'Czemu Optional jest lepszym wynikiem szukania niż null?', ['Widać w typie, że może brakować', 'Jest szybszy', 'Zajmuje mniej pamięci', 'Zawsze ma wartość'], 'O null łatwo zapomnieć, a pudełka nie użyjesz, dopóki go nie otworzysz.'),
    4: Q('C', 'Wartość na pewno istnieje. Jak włożyć ją do pudełka?', ['Optional.empty()', 'new Optional(x)', 'Optional.of(x)', 'Optional.get(x)'], 'Gdybyś się mylił i x było null, of od razu zgłosi to wyjątkiem. Konstruktora użyć nie można.'),
    5: Q('D', 'mapa.get(klucz) może dać null. Jak zrobić z tego Optional?', ['Optional.of(...)', 'Optional.empty()', '(Optional) ...', 'Optional.ofNullable(...)'], 'null zamieni się w puste pudełko, a wartość w pełne.'),
    6: Q('C', 'Metoda ma zwrócić Optional, ale nic nie znalazła. Co piszesz?', ['return null;', 'return Optional.of(null);', 'return Optional.empty();', 'return "";'], 'null zamiast pudełka to najgorsza opcja: ktoś wywoła na nim map() i dostanie wyjątek.'),
    7: Q('C', 'Co wypisze:', ['Optional.empty', 'null', 'wyjątek', 'Optional[null]'], 'of() obiecuje wartość, więc null jest dla niego błędem. ofNullable() dałoby puste pudełko.', M('', 'String s = null;\ntry {\n    System.out.println(Optional.of(s));\n} catch (NullPointerException e) {\n    System.out.println("wyjątek");\n}')),
    8: Q('B', 'Klient może nie mieć telefonu. Jak zapisać pole klasy?', ['Optional<String> telefon', 'String telefon', 'List<Optional> telefon', 'Object telefon'], 'Pole zostaje zwykłe, a metoda getTelefon() może zwracać Optional.ofNullable(telefon).'),
    9: Q('D', 'Część zamówień nie ma kuponu. Jaką listę kuponów zbudować?', ['List<Optional<Kupon>>', 'Listę z null', 'Optional<List<Kupon>>', 'Listę samych istniejących'], 'Lista może być krótsza, a nawet pusta. Dziury tylko utrudniają pracę.'),
    10: Q('A', 'Metoda zwraca liczbę int, której może nie być. Jaki typ pasuje bez obiektu Integer?', ['OptionalInt', 'Optional<int>', 'Int', 'IntStream'], 'Podobnie są OptionalLong i OptionalDouble. Optional<int> się nie skompiluje.'),
    11: Q('C', 'Potrzebujesz odpowiedzi tak lub nie: czy coś jest w pudełku?', ['get()', 'orElse()', 'isPresent()', 'filter()'], 'Zwraca boolean. Jeśli zaraz potem wołasz get(), krócej będzie ifPresent() albo map().'),
    12: Q('B', 'if (!wynik.isPresent()). Jak napisać to czytelniej?', ['if (wynik == null)', 'if (wynik.isEmpty())', 'if (wynik.get())', 'if (wynik.or())'], 'Znaczy to samo bez wykrzyknika. Metoda jest od Javy 11.'),
    13: Q('D', 'Co wypisze:', ['null', 'Optional.empty', 'NullPointerException', 'NoSuchElementException'], 'Nie ma czego wyjąć. Nazwa wyjątku inna niż przy null, ale program tak samo pada.', M('', 'Optional<String> puste = Optional.empty();\ntry {\n    System.out.println(puste.get());\n} catch (RuntimeException e) {\n    System.out.println(e.getClass().getSimpleName());\n}')),
    14: Q('A', 'Co wypisze:', ['Ola', 'Gość', 'Optional[Ola]', 'Ola Gość'], 'Pudełko jest pełne, więc wartość zapasowa się nie przydaje.', M('', 'System.out.println(Optional.of("Ola").orElse("Gość"));')),
    15: Q('A', 'Czym orElseGet() różni się od orElse()?', ['Liczy zapas tylko przy braku', 'Zwraca Optional', 'Rzuca wyjątek', 'Działa tylko na liczbach'], 'Dostaje lambdę, czyli przepis. orElse() dostaje już policzoną wartość.'),
    16: Q('C', 'Co wypisze:', ['A', 'licz', 'licz A', 'licz B'], 'Java najpierw liczy argument, a dopiero potem wchodzi do orElse(). Wynik B zostaje wyrzucony.', M('class Zapas {\n    static String policz() {\n        System.out.print("licz ");\n        return "B";\n    }\n}', 'System.out.println(Optional.of("A").orElse(Zapas.policz()));')),
    17: Q('A', 'Co rzuca orElseThrow() bez argumentu na pustym pudełku?', ['NoSuchElementException', 'NullPointerException', 'IllegalStateException', 'Nic'], 'Tak samo jak get(). Nazwa orElseThrow przynajmniej ostrzega czytelnika.'),
    18: Q('B', 'Brak zamówienia ma dać błąd z jego numerem. Co napiszesz?', ['orElse(new BrakZamowienia(id))', 'orElseThrow(() -> new BrakZamowienia(id))', 'get(new BrakZamowienia(id))', 'throw orElse(id)'], 'Przekazujesz przepis na wyjątek. W logach od razu widać, czego zabrakło.'),
    19: Q('B', 'orElseThrow(() -> new Blad()). Kiedy powstaje obiekt Blad?', ['Zawsze', 'Tylko przy pustym pudełku', 'Przy kompilacji', 'Tylko przy pełnym'], 'Stąd lambda, a nie gotowy obiekt. Tworzenie wyjątku kosztuje, bo zapamiętuje on, gdzie powstał.'),
    20: Q('B', 'W cudzym kodzie widzisz szukaj(id).get(). Co sugerujesz?', ['Zostawić, jest krótkie', 'Zdecydować, co przy braku, np. orElseThrow z opisem', 'Dodać drugie get()', 'Zamienić Optional na null'], 'Teraz brak wyniku da ogólny wyjątek, z którego nie wynika, czego szukano.'),
    21: Q('B', 'Jeśli klient jest, wyślij mu maila. Jeśli nie, nic nie rób. Co pasuje?', ['orElse(wyslij)', 'ifPresent(k -> wyslij(k))', 'get(wyslij)', 'isEmpty(wyslij)'], 'Lambda ruszy tylko przy pełnym pudełku i dostanie jego zawartość.'),
    22: Q('A', 'Jest klient: pokaż imię. Nie ma: pokaż „brak”. Która metoda ma miejsce na obie akcje?', ['ifPresentOrElse', 'ifPresent', 'orElseThrow', 'isPresent'], 'Jest od Javy 9. W Javie 8 pisało się if i else z isPresent().'),
    23: Q('B', 'ifPresentOrElse(v -> ..., () -> ...). Czemu druga lambda ma puste nawiasy?', ['Bo to pomyłka', 'Bo przy braku nie ma czego podać', 'Bo zwraca wynik', 'Bo rusza zawsze'], 'Pierwsza dostaje wartość z pudełka, a druga działa, gdy pudełko jest puste.'),
    24: Q('C', 'Co wypisze:', ['jest', 'null', 'brak', 'nic'], 'Pudełko jest puste, więc rusza druga lambda.', M('', 'Optional.empty().ifPresentOrElse(\n        v -> System.out.println("jest"),\n        () -> System.out.println("brak"));')),
    25: Q('A', 'String s = klient.ifPresent(k -> k.imie()); Czemu się nie kompiluje?', ['ifPresent() nic nie zwraca', 'Brakuje get()', 'imie() jest puste', 'Lambda jest za krótka'], 'Służy do wykonania czegoś. Po wartość idź przez map() i orElse().'),
    26: Q('A', 'if (o.isPresent()) { drukuj(o.get()); }. Jak to skrócić?', ['o.ifPresent(v -> drukuj(v))', 'drukuj(o)', 'o.orElse(drukuj())', 'o.map(drukuj()).get()'], 'Nie ma tu get(), więc nikt nie zapomni o sprawdzeniu.'),
    27: Q('B', 'Pudełko pełne: zwróć długość nazwy. Puste: zwróć 0. Który zapis jest najprostszy?', ['if z isPresent() i get()', 'o.map(String::length).orElse(0)', 'o.ifPresentOrElse(...)', 'o.get().length()'], 'ifPresentOrElse() niczego nie zwraca, więc tutaj nie pasuje.'),
    28: Q('C', 'ifPresent() na pustym pudełku. Co się stanie?', ['Wyjątek', 'Lambda dostanie null', 'Nic', 'Wypisze Optional.empty'], 'Lambda w ogóle nie ruszy, a program pójdzie dalej.'),
    29: Q('D', 'Gdzie w łańcuchu stoi ifPresent()?', ['Na początku', 'Przed map()', 'Przed filter()', 'Na końcu'], 'Nic nie zwraca, więc niczego już za nim nie dopiszesz.'),
    30: Q('B', 'Co wypisze:', ['ok 15', 'za młody', '15', 'Optional.empty'], '15 nie spełnia warunku, więc filter() opróżnia pudełko.', M('', 'Optional.of(15).filter(w -> w >= 18).ifPresentOrElse(\n        w -> System.out.println("ok " + w),\n        () -> System.out.println("za młody"));')),
    31: Q('D', 'Co wypisze:', ['kot', '3', 'Optional[kot]', 'Optional[3]'], 'map() przelicza zawartość, ale zostawia ją w pudełku.', M('', 'System.out.println(Optional.of("kot").map(String::length));')),
    32: Q('B', 'map() na pustym pudełku. Co zrobi z twoją funkcją?', ['Wywoła ją z null', 'Pominie ją', 'Wywoła ją dwa razy', 'Rzuci wyjątek'], 'Nie ma czego przeliczać. Wynikiem jest dalej puste pudełko.'),
    33: Q('B', 'Dziesięć razy map(), a pudełko jest puste od początku. Co dostaniesz?', ['NullPointerException', 'Puste pudełko', 'null', 'Dziesięć pustych pudełek'], 'Pustka przechodzi przez wszystkie kroki i żadna funkcja nie rusza.'),
    34: Q('B', 'Zamówienie → klient → miasto, a klienta może brakować. Co jest bezpieczne?', ['z.klient().miasto()', 'Optional.of(z).map(Z::klient).map(K::miasto)', 'Optional.of(z.klient().miasto())', 'z.klient().get().miasto()'], 'Trzecia opcja padnie, zanim powstanie pudełko, bo z.klient().miasto() liczy się wcześniej.'),
    35: Q('B', 'Co wypisze:', ['true', 'Optional[20]', '20', 'Optional.empty'], '20 pasuje, więc zostaje w pudełku. filter() nie zwraca boolean.', M('', 'System.out.println(Optional.of(20).filter(n -> n > 10));')),
    36: Q('D', 'filter() uznał, że wartość nie pasuje. Co dostajesz?', ['false', 'null', 'Wyjątek', 'Puste pudełko'], 'Dalej można pisać orElse() albo ifPresentOrElse(), tak jak przy zwykłym braku.'),
    37: Q('B', 'Co wypisze:', ['5', '-1', 'Optional[5]', '100'], 'Piątka nie jest większa od 100, więc wypada, a orElse() podstawia zapas.', M('', 'System.out.println(Optional.of(5).filter(n -> n > 100).orElse(-1));')),
    38: Q('C', 'filter(k -> k.wiek() > 18) na pustym pudełku. Czy grozi NullPointerException?', ['Tak, k będzie null', 'Tak, przy wieku', 'Nie, warunek nie ruszy', 'Nie, k będzie nowe'], 'map(), filter() i flatMap() po prostu omijają puste pudełko.'),
    39: Q('B', 'Optional<Klient> o. Jaki typ ma o.map(Klient::imie), gdy imię to String?', ['String', 'Optional<String>', 'Optional<Klient>', 'Klient'], 'Zmienia się zawartość, a pudełko zostaje. Samo imię wyjmie dopiero orElse().'),
    40: Q('A', 'Kod rabatowy k może być null albo za krótki. Jak go sprawdzić łańcuchem?', ['Optional.ofNullable(k).filter(s -> s.length() == 6)', 'Optional.of(k).filter(s -> s.length() == 6)', 'Optional.of(k.length() == 6)', 'k.filter(6)'], 'of() rzuciłoby wyjątek dla null. Oba złe przypadki kończą jako puste pudełko.'),
    41: Q('A', 'W pamięci podręcznej nie ma wyniku, więc chcesz zajrzeć do bazy, która też zwraca Optional. Co wybierzesz?', ['zCache.or(() -> zBazy())', 'zCache.orElse(zBazy())', 'zCache.map(zBazy())', 'zCache.get()'], 'or() przy braku bierze drugie pudełko. orElse() oczekuje samej wartości.'),
    42: Q('B', 'Czego możesz użyć po or(), a nie możesz po orElse()?', ['Niczego', 'map() i filter()', 'println()', 'equals()'], 'Po or() dalej masz pudełko, a po orElse() już samą wartość.'),
    43: Q('D', 'o.or("zapas") się nie kompiluje. Jak to poprawić?', ['o.or(null)', 'o.or(() -> "zapas")', 'o.or(Optional.of("zapas"))', 'o.or(() -> Optional.of("zapas"))'], 'Potrzebny jest przepis, i to na całe pudełko. Chcesz samą wartość? Użyj orElse("zapas").'),
    44: Q('A', 'Co wypisze:', ['Optional[C]', 'Optional.empty', 'C', 'Optional[Optional[C]]'], 'Pierwsze dwa źródła są puste, więc wygrywa trzecie.', M('', 'Optional<String> a = Optional.empty();\nSystem.out.println(a.or(() -> Optional.empty()).or(() -> Optional.of("C")));')),
    45: Q('D', 'Ile elementów ma strumień z o.stream()?', ['Zawsze jeden', 'Tyle, ile liter', 'Bez końca', 'Jeden albo zero'], 'Pełne pudełko daje jeden element, a puste żadnego.'),
    46: Q('D', 'Co wypisze:', ['[Optional[1], Optional[2]]', '[1, null, 2]', '3', '[1, 2]'], 'Każde pudełko zamienia się w mały strumień, a puste nic nie dokłada.', M('', 'System.out.println(Stream.of(Optional.of(1), Optional.<Integer>empty(), Optional.of(2))\n        .flatMap(Optional::stream)\n        .toList());')),
    47: Q('C', 'szukaj() zwraca Optional<String>. Co da Optional.of("k").map(k -> szukaj(k))?', ['Optional<String>', 'String', 'Pudełko w pudełku', 'Listę'], 'map() zawsze pakuje wynik, nawet jeśli wynik już jest pudełkiem.'),
    48: Q('B', 'Kiedy wybrać flatMap() zamiast map()?', ['Gdy pudełko jest puste', 'Gdy funkcja sama zwraca Optional', 'Gdy wynik jest listą', 'Gdy funkcja jest wolna'], 'flatMap() nie dokłada drugiego pudełka.'),
    49: Q('D', 'zaplac(kwota) zwraca Optional<Konto>. Jak wykonać dwie płatności jedna po drugiej?', ['map, potem map', 'orElse, potem orElse', 'or, potem or', 'flatMap, potem flatMap'], 'Druga ruszy tylko wtedy, gdy pierwsza oddała konto. or() robi odwrotnie: rusza przy braku.'),
    50: Q('D', 'zCache.or(() -> zBazy()), a w pamięci wynik jest. Czy baza zostanie zapytana?', ['Tak, zawsze', 'Tak, raz na próbę', 'Tak, w tle', 'Nie'], 'Lambda rusza tylko przy pustym pudełku.'),
    51: Q('A', 'Z mapy liczników chcesz liczbę, a przy braku klucza 0. Co jest najprostsze?', ['mapa.getOrDefault(k, 0)', 'Optional.of(mapa.get(k)).orElse(0)', 'mapa.get(k).orElse(0)', 'mapa.get(k)'], 'Mapa ma to wbudowane. Druga opcja rzuci wyjątek przy braku klucza, bo użyto of().'),
    52: Q('A', 'Dzielenie przez zero ma dać „brak wyniku”. Co zwróci metoda dla b = 0?', ['Optional.empty()', 'Optional.of(0)', 'Optional.of(null)', '-1'], 'Zero i -1 mogą być prawdziwymi wynikami, więc nie nadają się na znak braku.'),
    53: Q('D', 'Która metoda strumienia oddaje Optional?', ['toList()', 'count()', 'anyMatch()', 'findFirst()'], 'Mogło nie być żadnego pasującego. Podobnie min(), max() i reduce() bez wartości początkowej.'),
    54: Q('C', 'Optional.of(wiek).filter(w -> w >= 18).orElseThrow(...). Kiedy lepszy jest zwykły if?', ['Nigdy', 'Gdy wiek jest duży', 'Gdy wartość i tak zawsze jest', 'Gdy filter() jest wolny'], 'if (wiek < 18) throw … czyta się od razu. Pudełko ma sens, gdy wartości może brakować.'),
    55: Q('D', 'Ustawienie: najpierw środowisko, potem plik, na końcu „pl”. Jak to zapisać?', ['orElse, orElse, orElse', 'map(plik).map("pl")', 'filter(plik).orElse("pl")', 'srodowisko().or(() -> plik()).orElse("pl")'], 'Do pliku zajrzy tylko wtedy, gdy środowisko nic nie dało. orElse() kończy, bo dalej źródeł już nie ma.'),
    56: Q('C', 'Co wypisze:', ['false', 'Optional[a]', 'true', 'wyjątek'], 'equals() porównuje to, co jest w środku.', M('', 'System.out.println(Optional.of("a").equals(Optional.of("a")));')),
    57: Q('B', 'Porównujesz dwa puste pudełka przez equals(). Wynik?', ['false', 'true', 'Wyjątek', 'null'], 'Brak równa się brakowi. Puste i pełne nigdy nie są równe.'),
    58: Q('D', 'Z pliku czytasz teksty, a część nie jest liczbami. Co ma zwracać metoda parsująca, by pominąć złe?', ['0 dla złych', '-1 dla złych', 'null dla złych', 'Optional<Integer>'], 'Zera i -1 nie odróżnisz od prawdziwych danych. Puste pudełka usunie flatMap(Optional::stream).'),
    59: Q('A', 'Próbujesz po kolei trzech serwerów. Co dopisać na końcu, by brak odpowiedzi od wszystkich był błędem?', ['orElseThrow(...)', 'orElse(null)', 'isPresent()', 'or(...)'], 'or() łączy próby, a orElseThrow() zamyka łańcuch jasnym wyjątkiem.'),
    60: Q('D', 'IntStream.average() oddaje OptionalDouble, a chcesz tekst „brak ocen” przy pustce. Co jest dobre?', ['srednia.map(...)', 'srednia.toString()', '(String) srednia', 'if z isPresent() i getAsDouble()'], 'OptionalDouble nie ma map(). Dobrze sprawdzi się też ifPresentOrElse().'),
    61: Q('B', 'Czy zamiana null na Optional i wołanie wszędzie get() coś daje?', ['Tak, brak wyjątków', 'Nie, zmienia się tylko nazwa wyjątku', 'Tak, szybszy program', 'Tak, krótszy kod'], 'Zysk pojawia się dopiero, gdy świadomie obsługujesz puste pudełko.'),
    62: Q('D', 'Pole private Optional<Adres> adres; Jaki jest dodatkowy kłopot?', ['Pole nie może być prywatne', 'Optional ma limit rozmiaru', 'Adres się powieli', 'Samo pole też może być null'], 'Masz wtedy trzy stany: null, puste, pełne. Do tego Optional nie jest Serializable.'),
    63: Q('B', 'Lista ma w środku 100 pudełek, w tym 40 pustych. Czemu to zły pomysł?', ['Lista nie przyjmie pudełek', 'size() kłamie, a każdy musi omijać puste', 'Puste się skasują', 'Kolejność zginie'], 'Odsiej puste raz, przy budowaniu listy.'),
    64: Q('A', 'o.orElse(pobierzZSieci()) działa wolno, choć pudełko zwykle jest pełne. Co zmienisz?', ['Na orElseGet(() -> pobierzZSieci())', 'Na orElse(null)', 'Na get()', 'Dodasz isPresent() po nim'], 'Teraz sieć jest pytana za każdym razem, a wynik najczęściej ląduje w koszu.'),
    65: Q('A', 'Zespół chce zamienić każde null w programie na Optional. Dobry pomysł?', ['Nie, głównie w wynikach metod', 'Tak, wszędzie', 'Tak, też w polach', 'Nie, Optional jest przestarzały'], 'W polach, parametrach i listach tylko dokłada pracy.'),
    66: Q('C', 'Masz Optional<Klient> i piszesz map(k -> k.adres().miasto()). Adres bywa null. Co się stanie?', ['Puste pudełko', 'Błąd kompilacji', 'NullPointerException', 'Optional[null]'], 'Pudełko pilnuje tylko granic między krokami. Rozbij to na dwa map(): adres, potem miasto.'),
    67: Q('B', 'Co wypisze:', ['wyjątek', '?', 'null', 'Optional.empty'], 'map() dostał null z funkcji, więc zrobił puste pudełko.', M('record Adres(String miasto) { }\nrecord Osoba(Adres adres) { }', 'Osoba o = new Osoba(null);\nSystem.out.println(Optional.of(o).map(Osoba::adres).map(Adres::miasto).orElse("?"));')),
    68: Q('A', 'Metoda policzCene() zawsze ma wynik. Czy ma zwracać Optional?', ['Nie, to mylące', 'Tak, na wszelki wypadek', 'Tak, tak jest szybciej', 'Tak, z zerem w środku'], 'Każdy, kto ją wywoła, będzie obsługiwał przypadek, który nigdy nie nastąpi.'),
    69: Q('C', 'Klient nie ma zamówień. Co zwróci metoda zamowienia()?', ['Optional.empty()', 'null', 'Pustą listę', 'Optional z pustą listą'], 'Po pustej liście można od razu iść pętlą. Pudełko wokół niej nic nie wnosi.'),
    70: Q('C', 'wyslij(String tresc, Optional<String> temat). Jak to uprościć?', ['Dodać drugi Optional', 'Zwracać Optional', 'Zrobić dwie metody: z tematem i bez', 'Podawać null zamiast tematu'], 'Teraz każdy musi pakować temat w pudełko, a i tak może wpisać null.'),
    71: Q('C', 'firma.szef() zwraca Optional<Szef>. Masz Optional<Firma> f. Jak dojść do szefa?', ['f.map(Firma::szef)', 'f.get().szef().get()', 'f.flatMap(Firma::szef)', 'f.or(Firma::szef)'], 'map() dałoby Optional<Optional<Szef>>.'),
    72: Q('A', 'f.flatMap(Firma::dzial).flatMap(Dzial::szef).map(Szef::imie). Czemu ostatni krok to map()?', ['Bo imie() zwraca zwykły String', 'Bo jest ostatni', 'Bo szefa może nie być', 'Bo flatMap() działa dwa razy'], 'Liczy się to, co oddaje funkcja: pudełko to flatMap(), zwykła wartość to map().'),
    73: Q('C', 'Konto ma 100. Trzy razy flatMap(k -> k.wyplac(50)), a przy braku środków puste pudełko. Ile razy ruszy wyplac()?', ['Raz', 'Dwa razy', 'Trzy razy', 'Ani razu'], 'Po dwóch wypłatach zostaje 0. Trzecia próba rusza, bo pudełko jest pełne, i dopiero ona oddaje puste.'),
    74: Q('D', 'A gdyby po tych trzech wypłatach była czwarta?', ['Wypłaci 50', 'Rzuci wyjątek', 'Odda konto z 0', 'Nie ruszy, zostanie puste'], 'Trzecia opróżniła pudełko. Niepowodzenie zatrzymuje całą resztę.'),
    75: Q('B', 'Grupa istnieje, ale nie ma ocen. Jaka jest jej średnia?', ['0', 'Brak, czyli puste pudełko', 'null', '1'], 'Zero oznaczałoby fatalne oceny, a tu po prostu nikt ich nie wystawił.'),
    76: Q('C', 'Strumień źródeł: map(Supplier::get).flatMap(Optional::stream).findFirst(). Ile źródeł zostanie zapytanych?', ['Wszystkie', 'Tylko pierwsze', 'Do pierwszego, które coś odda', 'Żadne'], 'Strumień bierze elementy po jednym, a findFirst() kończy po pierwszym wyniku.'),
    77: Q('D', 'List<Optional<Integer>> lista. Jak policzyć sumę tego, co jest?', ['lista.stream().sum()', 'lista.stream().map(Optional::get)...', 'lista.sum()', 'flatMap(Optional::stream), mapToInt, sum()'], 'Druga opcja padnie na pierwszym pustym pudełku.'),
    78: Q('C', 'lista.stream().filter(Optional::isEmpty).count(). Co to liczy?', ['Pełne pudełka', 'Wszystkie pudełka', 'Puste pudełka', 'Sumę liczb'], 'Przechodzą tylko te, w których niczego nie ma.'),
    79: Q('D', 'W zwykłym strumieniu trafiają się null. Jak je najprościej usunąć?', ['flatMap(Optional::stream)', 'map(Optional::of)', 'filter(Optional::isPresent)', 'filter(Objects::nonNull)'], 'Pudełka nie są tu potrzebne. map(Optional::of) rzuciłoby wyjątek na pierwszym null.'),
    80: Q('D', 'Dla której metody Optional pasuje najlepiej?', ['dodaj(a, b)', 'wszyscyKlienci()', 'czyAktywny()', 'znajdzPoEmailu(email)'], 'Nieznany adres to normalna sytuacja. Pozostałe zawsze mają co zwrócić.'),
    81: Q('B', 'Co wypisze:', ['Optional[JAN]', 'Optional[jan]', 'JAN', 'Optional.empty'], 'map() oddał nowe pudełko, ale nikt go nie zapisał. Stare się nie zmienia.', M('', 'Optional<String> o = Optional.of("jan");\no.map(String::toUpperCase);\nSystem.out.println(o);')),
    82: Q('B', 'Klasa zapisywana do pliku ma pole Optional. Zapis się nie udaje. Dlaczego?', ['Pole jest puste', 'Optional nie jest Serializable', 'Plik jest za mały', 'Brakuje get()'], 'Trzymaj w polu zwykłą wartość, a Optional zwracaj z metody.'),
    83: Q('D', 'W logach widać „Klient: Optional[Jan]”. Co poszło nie tak?', ['Klient ma takie imię', 'Pudełko jest puste', 'Zły język', 'Sklejono pudełko zamiast wartości'], 'Kompilator tego nie zgłosi, bo każdy obiekt da się skleić z tekstem. Najpierw orElse().'),
    84: Q('D', 'Jak porównać dwa pudełka?', ['a == b', 'a.get() == b.get()', 'a.compareTo(b)', 'a.equals(b)'], '== pyta, czy to ten sam obiekt, i dla pudełek daje przypadkowe wyniki.'),
    85: Q('D', 'Czy możesz napisać class MojOptional extends Optional?', ['Tak', 'Tak, w java.util', 'Tak, bez get()', 'Nie, klasa jest final'], 'Pudełko ma zachowywać się wszędzie tak samo, więc nie pozwala na zmiany.'),
    86: Q('D', 'Optional.map() rusza od razu czy czeka jak w strumieniu?', ['Czeka na orElse()', 'Czeka na get()', 'Czeka na stream()', 'Od razu'], 'Nazwy są te same, ale w Optional nie ma leniwości ani kroku końcowego.'),
    87: Q('C', 'Czy tego samego Optional można użyć dwa razy?', ['Nie, jak strumienia', 'Tak, ale tylko get()', 'Tak, dowolnie', 'Nie, znika po orElse()'], 'orElse() tylko czyta zawartość, a pudełko zostaje bez zmian.'),
    88: Q('D', 'Do czego podobny jest Optional?', ['Do mapy', 'Do tablicy', 'Do pętli', 'Do listy z najwyżej jednym elementem'], 'Dlatego map(), filter() i stream() działają na nim tak naturalnie.'),
    89: Q('C', 'Czemu Optional<int> się nie kompiluje?', ['int jest za duży', 'Brakuje importu', 'W nawiasach musi być obiekt', 'Trzeba napisać OptionalInt<int>'], 'Tak samo nie ma List<int>. Użyj Optional<Integer> albo OptionalInt.'),
    90: Q('A', 'Optional.ofNullable(x).isPresent() w zwykłym if. Jak prościej?', ['x != null', 'x.isPresent()', 'x == true', 'Optional.of(x)'], 'Pudełko tworzone tylko do sprawdzenia null niczego nie ułatwia.'),
    91: Q('C', 'Czego Optional nie robi?', ['Nie pokazuje w typie braku', 'Nie pozwala na wartość zapasową', 'Nie zmusza do sensownej obsługi', 'Nie działa ze strumieniami'], 'Zawsze można wywołać get(). To, co zrobisz przy braku, dalej zależy od ciebie.'),
    92: Q('A', 'Która linia rzuci wyjątek, gdy x jest null?', ['Optional.of(x)', 'Optional.ofNullable(x)', 'Optional.empty()', 'Optional.ofNullable(x).map(...)'], 'I bywa to zaletą: błąd widać od razu tam, gdzie powstał.'),
    93: Q('C', 'Które metody przyjmują przepis i używają go tylko przy pustym pudełku?', ['map i filter', 'orElse i get', 'orElseGet i or', 'ifPresent i map'], 'map(), filter() i ifPresent() odwrotnie: ruszają tylko przy pełnym.'),
    94: Q('B', 'Masz Optional<Produkt>, a chcesz Optional z ceną. Co wywołasz?', ['filter(Produkt::cena)', 'map(Produkt::cena)', 'orElse(Produkt::cena)', 'or(Produkt::cena)'], 'filter() oczekuje warunku tak lub nie i nie zmienia zawartości.'),
    95: Q('C', 'Kompilator pokazuje typ Optional<Optional<String>>. Co poprawić?', ['Dodać get()', 'Dodać orElse()', 'map() na flatMap()', 'of() na empty()'], 'Funkcja w środku sama oddaje pudełko, a map() dołożył drugie.'),
    96: Q('A', 'Gdzie Optional pasuje najlepiej?', ['Jako wynik metody', 'Jako pole', 'Jako parametr', 'Jako klucz mapy'], 'Wynik czyta ktoś inny, kto nie musi wiedzieć, że może brakować. Typ mu to powie.'),
    97: Q('C', 'klienci.map(k -> k.telefon()) daje Stream<Optional<String>>. Jak mieć same numery?', ['map(Optional::get)', 'filter(null)', 'flatMap(Optional::stream)', 'distinct()'], 'get() padnie na kliencie bez telefonu.'),
    98: Q('A', 'or() czy orElse()? Kiedy or()?', ['Gdy zapas też może być pusty', 'Gdy zapas jest gotową wartością', 'Gdy chcesz wyjątek', 'Gdy pudełko jest pełne'], 'Zapas z or() jest kolejnym pudełkiem, więc można szukać dalej.'),
    99: Q('C', 'Optional<Klient> szukaj(int id) { return null; }. Czy kompilator to zatrzyma?', ['Tak, zawsze', 'Tak, bo id to int', 'Nie, a ktoś dostanie wyjątek', 'Nie, null zamieni się w puste'], 'Optional to zwykła klasa, więc null się zmieści. Pilnuj tego sam: Optional.empty().'),
    100: Q('A', 'Dostałeś Optional. O co pytasz najpierw?', ['Co zrobić, gdy jest puste', 'Czy jest szybkie', 'Ile ma elementów', 'Czy da się posortować'], 'Zapas: orElse. Błąd: orElseThrow. Inne źródło: or. Nic: ifPresent.'),
  },
  grafiki: [
    { plik: 'q-brak', pytania: [18, 20, 21, 59, 100], svg: ['warstwy', { title: 'Pudełko jest puste. Co dalej?',
      alt: 'Wartość zapasowa to orElse, kosztowny zapas orElseGet, błąd orElseThrow, inne źródło or, a brak działania ifPresent.',
      rows: [{ name: 'orElse(0)', desc: 'mam gotową wartość', tag: '0', tone: 'ok' }, { name: 'orElseGet(...)', desc: 'wartość trzeba policzyć', tag: 'policzona', tone: 'ok' }, { name: 'or(...)', desc: 'szukam w innym źródle', tag: 'pudełko', tone: 'net' }, { name: 'orElseThrow(...)', desc: 'brak to błąd', tag: 'wyjątek', tone: 'no' }, { name: 'ifPresent(...)', desc: 'przy braku nie robię nic', tag: 'nic', tone: 'brak' }], note: 'get() też rzuci wyjątek, tylko bez twojego opisu.' }] },
    { plik: 'q-leniwy', pytania: [15, 16, 19, 50, 64, 93], svg: ['warstwy', { title: 'Czy zapas zostanie policzony?',
      alt: 'orElse liczy zapas i przy pełnym, i przy pustym pudełku. orElseGet tylko przy pustym.',
      rows: [{ name: 'orElse, pełne', desc: 'policzony i wyrzucony', tag: 'tak', tone: 'no' }, { name: 'orElse, puste', desc: 'policzony i użyty', tag: 'tak', tone: 'ok' }, { name: 'orElseGet, pełne', desc: 'przepis nietknięty', tag: 'nie', tone: 'ok' }, { name: 'orElseGet, puste', desc: 'przepis użyty', tag: 'tak', tone: 'ok' }], note: 'Czerwony wiersz boli, gdy zapas pochodzi z bazy albo z sieci.' }] },
    { plik: 'q-flatmap', pytania: [47, 48, 71, 72, 95], svg: ['warstwy', { title: 'Co oddaje funkcja, a co dostajesz',
      alt: 'Funkcja zwracająca String z map daje Optional String. Funkcja zwracająca Optional z map daje pudełko w pudełku, a z flatMap jedno pudełko.',
      rows: [{ name: 'map', desc: 'funkcja oddaje String', tag: '[Jan]', tone: 'ok' }, { name: 'map', desc: 'funkcja oddaje Optional', tag: '[[Jan]]', tone: 'no' }, { name: 'flatMap', desc: 'funkcja oddaje Optional', tag: '[Jan]', tone: 'ok' }], note: 'Nawias kwadratowy to jedno pudełko.' }] },
    { plik: 'q-null', pytania: [34, 66, 67], svg: ['warstwy', { title: 'Klient bez adresu: gdzie powstanie wyjątek?',
      alt: 'Dwa kroki map dają puste pudełko, a jeden map z dwoma wywołaniami w środku rzuca NullPointerException.',
      rows: [{ name: 'map(K::adres)', desc: 'null zamienia się w pustkę', tag: 'puste', tone: 'host' }, { name: 'map(A::miasto)', desc: 'pominięte', tag: 'puste', tone: 'ok' }, { name: 'jeden map', desc: 'k -> k.adres().miasto()', tag: 'wyjątek', tone: 'no' }], note: 'Jedno „może nie być” to jeden krok map.' }] },
    { plik: 'q-wyplaty', pytania: [49, 73, 74], svg: ['przeplyw', { title: 'Konto 100 i cztery wypłaty po 50',
      alt: 'Po pierwszej wypłacie jest 50, po drugiej 0, trzecia oddaje puste pudełko, czwarta już nie rusza.',
      steps: [{ code: '[50]', lines: ['1. wypłata', 'udana'], tone: 'ok' }, { code: '[0]', lines: ['2. wypłata', 'udana'], tone: 'ok' }, { code: 'puste', lines: ['3. wypłata', 'brak środków'], tone: 'no' }, { code: 'puste', lines: ['4. wypłata', 'nie rusza'], tone: 'brak' }],
      note: 'flatMap idzie dalej tylko z pełnym pudełkiem.' }] },
    { plik: 'q-gdzie', pytania: [8, 9, 62, 65, 68, 69, 70, 96], svg: ['warstwy', { title: 'Gdzie używać Optional?',
      alt: 'Wynik szukania tak. Pole, parametr, lista i wynik, który zawsze istnieje, nie.',
      rows: [{ name: 'wynik szukania', desc: 'może nic nie znaleźć', tag: 'Optional<T>', tone: 'ok' }, { name: 'pole klasy', desc: 'zwykłe pole, które może być null', tag: 'T', tone: 'host' }, { name: 'parametr', desc: 'druga wersja metody', tag: 'bez niego', tone: 'host' }, { name: 'wiele wyników', desc: 'brak to pusta lista', tag: 'List<T>', tone: 'host' }], note: 'Optional to wiadomość dla tego, kto wywołuje metodę.' }] },
    { plik: 'q-kroki', pytania: [31, 32, 33, 35, 36, 38, 81], svg: ['warstwy', { title: 'Pełne i puste pudełko w map i filter',
      alt: 'map na kot daje 3, filter z pasującym warunkiem zostawia wartość, z niepasującym opróżnia pudełko, a na pustym nic nie rusza.',
      rows: [{ name: 'map(length)', desc: '[kot], funkcja rusza', tag: '[3]', tone: 'ok' }, { name: 'filter, pasuje', desc: '[kot], zostaje', tag: '[kot]', tone: 'ok' }, { name: 'filter, nie pasuje', desc: '[kot], wypada', tag: 'puste', tone: 'host' }, { name: 'cokolwiek', desc: 'puste, funkcja nie rusza', tag: 'puste', tone: 'brak' }], note: 'Za każdym razem dostajesz wynik osobno, a stare pudełko się nie zmienia.' }] },
    { plik: 'q-zrodla', pytania: [41, 42, 44, 55, 76, 98], svg: ['przeplyw', { title: 'srodowisko().or(plik).orElse("pl")',
      alt: 'Środowisko jest puste, więc rusza plik. Plik też jest pusty, więc orElse oddaje pl.',
      steps: [{ code: 'środowisko', lines: ['puste'], tone: 'brak' }, { code: 'plik', lines: ['puste'], tone: 'brak' }, { code: 'orElse', lines: ['„pl”'], tone: 'ok' }],
      note: 'Pierwsze pełne pudełko wygrywa, a dalsze źródła już nie ruszają.' }] },
  ],
};
