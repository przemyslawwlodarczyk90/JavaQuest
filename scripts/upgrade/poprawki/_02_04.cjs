// 02/04 Słowo kluczowe static
const M = (klasy, main) => klasy + '\n\npublic class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
module.exports = {
  teoria: [
    { naglowek: 'Jedno pole klasowe, wiele osobnych obiektów', kod: `class Vehicle (poziom klasy):  static int count = 3

        v1: brand="Toyota"     v2: brand="BMW"     v3: brand="Ford"
        (każdy ma WŁASNE brand, ale WSPÓLNE count widziane przez Vehicle.count)` },
    { naglowek: 'Co dzieje się przy tworzeniu trzech obiektów Vehicle', grafika: { plik: 'licznik', svg: ['osCzasu', {
      title: 'Trzy razy new, jeden licznik',
      alt: 'Każde utworzenie pojazdu zwiększa to samo pole count, które rośnie od zera do trzech.',
      actors: ['count', 'v1', 'v2', 'v3'],
      steps: [{ who: 0, text: '0', tone: 'brak' }, { who: 1, text: '→ 1', tone: 'net' }, { who: 2, text: '→ 2', tone: 'host' }, { who: 3, text: '→ 3', tone: 'vio' }, { who: 0, text: '3', tone: 'ok' }],
      note: 'Bez słowa static każdy pojazd miałby własny licznik równy 1.' }] } },
    { naglowek: 'Metoda statyczna nie ma dostępu do this', grafika: { plik: 'dostep', svg: ['warstwy', {
      title: 'Kto co widzi bez podawania obiektu',
      alt: 'Zwykła metoda widzi pola zwykłe i static, a metoda static tylko pola static.',
      rows: [{ name: 'zwykła → zwykłe', desc: 'działa na swoim obiekcie, czyli this', tag: 'tak', tone: 'ok' }, { name: 'zwykła → static', desc: 'pole klasy jest jedno, wiadomo o które chodzi', tag: 'tak', tone: 'ok' }, { name: 'static → static', desc: 'obie rzeczy należą do klasy', tag: 'tak', tone: 'ok' }, { name: 'static → zwykłe', desc: 'nie wiadomo, którego obiektu', tag: 'błąd', tone: 'no' }],
      note: 'Ostatni przypadek naprawia parametr: printBrand(Vehicle vehicle).' }] } },
  ],
  zamiany: [
    ['z stałymi statycznymi', 'ze stałymi statycznymi'], ['z statycznym', 'ze statycznym'], ['z statyczną', 'ze statyczną'], ['klasę outer Order', 'klasę Order'],
    ['return String.format("%.2f %s", amount, symbol)', 'return String.format(java.util.Locale.US, "%.2f %s", amount, symbol)'],
    ['"Ksiazka"', '"Książka"'], ['"Dlugopis"', '"Długopis"'], ['poziom pamieci', 'poziom pamięci'], ['"POLACZENIE_DB"', '"POŁĄCZENIE_DB"'], ['otrzymal:', 'otrzymał:'], ['Uzytkownik', 'Użytkownik'], ['[PROXY] wywolanie', '[PROXY] wywołanie'], ['"JESIEN"', '"JESIEŃ"'], ['"Tresc"', '"Treść"'],
    ['odczytaj z różnych "miejsc" (różne zmienne wskazujące na singleton)', 'odczytaj przez inną zmienną'],
    ['    System.out.println(Currency.EUR().format(100));\n', '    System.out.println(Currency.EUR().format(100));\n    System.out.println(Currency.USD().format(100));\n'].map((x, i) => i ? x.replace('EUR().format(100)', 'EUR().format(100.0)') : x),
  ],
  zadania: {
    12: { solution: `class FibCache {
    static long[] memo = new long[50];
    static { memo[0] = 0; memo[1] = 1; }
    static long fib(int n) {
        if (n <= 1) return memo[n];
        if (memo[n] != 0) return memo[n];
        return memo[n] = fib(n - 1) + fib(n - 2);
    }
    static long naive(int n) { return n < 2 ? n : naive(n - 1) + naive(n - 2); }
}

public static void main(String[] args) {
    long start = System.nanoTime();
    System.out.println(FibCache.fib(40)); // 102334155
    System.out.println("z pamięcią: " + (System.nanoTime() - start) + " ns");
    start = System.nanoTime();
    System.out.println(FibCache.naive(40)); // ten sam wynik, setki milionów wywołań
    System.out.println("naiwnie: " + (System.nanoTime() - start) + " ns");
}` },
    13: { hint: 'Singleton z kilkoma polami i setterami. Obie zmienne wskazują ten sam obiekt, więc widzą te same wartości.', solution: `class AppConfig {
    private static AppConfig instance;
    private boolean debug;
    private int maxConnections;
    private String appName;
    private AppConfig() {}
    static AppConfig getInstance() {
        if (instance == null) instance = new AppConfig();
        return instance;
    }
    void setDebug(boolean debug) { this.debug = debug; }
    void setMaxConnections(int max) { this.maxConnections = max; }
    void setAppName(String name) { this.appName = name; }
    boolean isDebug() { return debug; }
    int getMaxConnections() { return maxConnections; }
    String getAppName() { return appName; }
}

public static void main(String[] args) {
    AppConfig cfg1 = AppConfig.getInstance();
    cfg1.setDebug(true);
    cfg1.setMaxConnections(20);
    cfg1.setAppName("JavaQuest");
    AppConfig cfg2 = AppConfig.getInstance();
    System.out.println(cfg2.isDebug() + " " + cfg2.getMaxConnections() + " " + cfg2.getAppName()); // true 20 JavaQuest
}` },
    16: { hint: 'NWD (algorytm Euklidesa) skraca ułamek. Mianownik 0 odrzuć, a minus przenieś do licznika, żeby 1/-2 stało się -1/2.', solution: `class Fraction {
    final int numerator, denominator;
    private Fraction(int n, int d) { numerator = n; denominator = d; }
    static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }
    static Fraction of(int n, int d) {
        if (d == 0) throw new IllegalArgumentException("Mianownik nie może być zerem");
        int g = gcd(Math.abs(n), Math.abs(d));
        if (d < 0) g = -g; // minus trafia do licznika
        return new Fraction(n / g, d / g);
    }
    Fraction add(Fraction other) {
        return Fraction.of(numerator * other.denominator + other.numerator * denominator, denominator * other.denominator);
    }
    public String toString() { return numerator + "/" + denominator; }
}

public static void main(String[] args) {
    Fraction f = Fraction.of(6, 8);
    System.out.println(f); // 3/4
    System.out.println(f.add(Fraction.of(1, 4))); // 1/1
    System.out.println(Fraction.of(1, -2)); // -1/2
}` },
    17: { hint: 'Pierwsza rusza A, ale przy B.value musi poczekać, aż B przygotuje się do końca. Dopiero wtedy A dokończy swoje pole x.', solution: `class B { static int value = 10; }
class A { static int x = B.value; }
class C {
    public static void main(String[] args) {
        System.out.println(A.x); // 10: A zaczyna, potrzebuje B, B kończy, potem kończy A
    }
}` },
    26: { solution: `class Season {
    static final Season SPRING = new Season("WIOSNA");
    static final Season SUMMER = new Season("LATO");
    static final Season AUTUMN = new Season("JESIEN");
    static final Season WINTER = new Season("ZIMA");
    String name;
    private Season(String name) { this.name = name; }
    Season nextSeason() {
        if (this == SPRING) return SUMMER;
        if (this == SUMMER) return AUTUMN;
        if (this == AUTUMN) return WINTER;
        return SPRING;
    }
    static Season fromName(String name) {
        for (Season s : new Season[]{SPRING, SUMMER, AUTUMN, WINTER}) {
            if (s.name.equals(name)) return s;
        }
        throw new IllegalArgumentException("Nieznana pora roku: " + name);
    }
}

public static void main(String[] args) {
    Season s = Season.fromName("WIOSNA");
    for (int i = 0; i < 4; i++) { System.out.println(s.name); s = s.nextSeason(); }
}` },
    30: { prompt: 'Zaimplementuj prosty DSL (Domain Specific Language) do budowania SQL: SQL.select("name, age").from("users").where("age > 18").orderBy("name").limit(10).build(). Metoda select() jest statyczna i tworzy obiekt SQL, a każda następna zwraca ten sam obiekt (this) - fluent API.', hint: 'Każda metoda dopisuje fragment i zwraca `this`. To ćwiczenie na składanie napisu: w prawdziwym programie danych od użytkownika nie doklejaj do SQL, tylko użyj parametrów (PreparedStatement).' },
  },
  quiz: {
    1: { q: 'Co oznacza static przy polu?', A: 'Każdy obiekt ma własną wartość', B: 'Pole widzi tylko metoda main', C: 'Wartości nie można zmienić', D: 'Pole jest jedno, wspólne dla całej klasy', w: 'Zmiany zabrania final, a nie static. Jak tablica ogłoszeń w holu: jedna na budynek, a nie po jednej na mieszkanie.' },
    2: { q: 'Klasa ma pole static int x. Ile takich pól jest w pamięci przy 1000 obiektów?', A: '1000', B: '1', C: '1001', D: '0', w: 'Pole leży przy klasie, a nie w obiektach. Istnieje nawet wtedy, gdy obiektów nie ma wcale.' },
    3: { q: 'Jak najlepiej odczytać statyczne pole count klasy Vehicle?', A: 'new Vehicle("X").count', B: 'this.Vehicle.count', C: 'Vehicle.count', D: 'count.Vehicle', w: 'Od razu widać, że to sprawa klasy. Wariant A się skompiluje, ale utworzy pojazd i przy okazji zwiększy licznik.' },
    4: { q: 'Co wypisze:', kod: M('class Vehicle {\n    static int count = 0;\n}', 'Vehicle a = new Vehicle();\nVehicle b = new Vehicle();\na.count = 7;\nSystem.out.println(b.count);'), A: '0', B: 'Błąd kompilacji', C: '7', D: 'null', w: 'a.count i b.count to dwa zapisy tego samego pola Vehicle.count. Właśnie dlatego lepiej pisać nazwę klasy: tu wygląda, jakby zmieniono tylko a.' },
    5: { q: 'Co wypisze:', kod: M('class Vehicle {\n    static int count = 3;\n}', 'Vehicle v = null;\nSystem.out.println(v.count);'), A: 'null', B: 'NullPointerException', C: '3', D: '0', w: 'Kompilator zamienia v.count na Vehicle.count i na obiekt w ogóle nie patrzy. Zapis przez zmienną wprowadza więc w błąd.' },
    6: { q: 'Co wypisze:', kod: M('class Counter {\n    static int total = 0;\n    Counter() { total++; }\n}', 'for (int i = 0; i < 5; i++) new Counter();\nSystem.out.println(Counter.total);'), A: '0', B: '1', C: '4', D: '5', w: 'Każdy konstruktor podbija ten sam licznik. 1 zobaczyłbyś w każdym obiekcie, gdyby zabrakło słowa static.' },
    7: { q: 'Co się stanie po Config.MAX = 200, jeśli pole to static final int MAX = 100?', A: 'Kod się nie skompiluje', B: 'MAX będzie równe 200', C: 'Poleci wyjątek', D: 'Zmieni się tylko w jednym obiekcie', w: 'final pozwala przypisać raz. Dwa słowa razem dają stałą: jedną na klasę i nie do zmiany. Nazwy stałych pisze się WIELKIMI_LITERAMI.' },
    8: { q: 'Czy zwykła metoda może użyć pola static?', A: 'Nie', B: 'Tak, ale tylko odczytać', C: 'Tylko gdy jest final', D: 'Tak, odczytać i zmienić', w: 'Pole klasy jest jedno, więc nie ma wątpliwości, o które chodzi. Kłopot jest tylko w drugą stronę: ze static do zwykłego pola.' },
    9: { q: 'Które pole powinno być static?', A: 'Imię klienta', B: 'Saldo konta', C: 'Liczba utworzonych kont', D: 'Kolor samochodu', w: 'Dotyczy wszystkich kont razem. Gdyby saldo było static, wpłata jednego klienta zmieniłaby saldo każdego.' },
    10: { q: 'Co wypisze:', kod: M('class A {\n    static int v = 5;\n}', 'A.v = 10;\nSystem.out.println(A.v);'), A: '5', B: '0', C: '10', D: 'Błąd kompilacji', w: 'Zwykłe pole static można zmieniać bez tworzenia obiektu. Błąd byłby dopiero przy static final.' },
    11: { q: 'Dlaczego w metodzie static nie ma this?', A: 'Bo this jest prywatne', B: 'Bo this działa tylko w konstruktorze', C: 'Jest, ale równe null', D: 'Bo nie wywołano jej na żadnym obiekcie', w: 'this znaczy „obiekt przed kropką”, a w Vehicle.reset() przed kropką stoi klasa. Kompilator zgłosi błąd, zanim program ruszy.' },
    12: { q: 'Czy metoda static może napisać samo brand, jeśli to zwykłe pole tej klasy?', A: 'Nie, nie wiadomo, czyje brand', B: 'Tak, weźmie pierwszy obiekt', C: 'Tak, dostanie null', D: 'Tylko gdy brand jest public', w: 'Pojazdów może być sto albo ani jednego. Podaj obiekt w parametrze i napisz vehicle.brand.' },
    13: { q: 'Klasa ma same metody static i prywatny konstruktor. Jak się taką nazywa?', A: 'Abstrakcyjna', B: 'Wewnętrzna', C: 'Narzędziowa', D: 'Niezmienna', w: 'Po angielsku utility class. To skrzynka z narzędziami, jak Math czy Arrays: bierzesz metodę, obiektu nie potrzebujesz.' },
    14: { q: 'MathUtils ma prywatny konstruktor i metodę static circleArea. Jak ją wywołać?', A: 'MathUtils.circleArea(5)', B: 'new MathUtils().circleArea(5)', C: 'MathUtils->circleArea(5)', D: 'static circleArea(5)', w: 'Klasa, kropka, metoda. Wariant B zatrzyma prywatny konstruktor.' },
    15: { q: 'Dlaczego Math.sqrt() jest static?', A: 'Bo pierwiastek jest stałą', B: 'Bo tak działa szybciej', C: 'Bo do wyniku wystarczy argument', D: 'Bo klasa Math jest abstrakcyjna', w: 'Nie ma czego pamiętać między wywołaniami, więc obiekt byłby zbędną ozdobą. Dobry test: czy metoda używa jakiegoś pola obiektu?' },
    16: { q: 'Metoda main woła zwykłą metodę start() z tej samej klasy, bez obiektu. Co się stanie?', A: 'Zadziała', B: 'Nic się nie wykona', C: 'NullPointerException', D: 'Kod się nie skompiluje', w: 'main jest static. Komunikat: non-static method start() cannot be referenced from a static context. Pomoże new Main().start() albo dopisanie static.' },
    17: { q: 'Która metoda NIE może być static?', A: 'max(int a, int b), zwraca większą', B: 'isEmpty(String s), sprawdza napis', C: 'kgToLbs(double kg), przelicza', D: 'withdraw(double kwota), zmniejsza swoje saldo', w: 'Musi wiedzieć, z którego konta wypłaca. Pozostałe wszystko, czego potrzebują, dostają w parametrach.' },
    18: { q: 'Które zdanie o metodach static jest prawdziwe?', A: 'Muszą zwracać void', B: 'Nie mogą mieć parametrów', C: 'Muszą być public', D: 'Można je przeciążać', w: 'Przeciążanie to ta sama nazwa i inne parametry, a static nic tu nie zmienia. Math ma na przykład cztery metody max().' },
    19: { q: 'Co się stanie przy new StringUtils() w innej klasie, jeśli konstruktor jest prywatny?', A: 'Kod się nie skompiluje', B: 'Powstanie pusty obiekt', C: 'Poleci wyjątek', D: 'Wyjdzie null', w: 'O to chodziło autorowi: taki obiekt nic by nie umiał. Bez prywatnego konstruktora Java dopisałaby zwykły, dostępny.' },
    20: { q: 'Jak jedna metoda static woła drugą z tej samej klasy?', A: 'Przez this.druga()', B: 'Przez new', C: 'Nie może', D: 'Samą nazwą: druga()', w: 'Kompilator szuka jej najpierw we własnej klasie. Można też napisać Klasa.druga(). this nie zadziała, bo go tu nie ma.' },
    21: { q: 'Program nigdzie nie używa klasy Config. Czy wykona się jej blok static?', A: 'Nie', B: 'Tak, przy starcie programu', C: 'Tak, na końcu programu', D: 'Tak, ale tylko połowa', w: 'Java przygotowuje klasę dopiero, gdy jest potrzebna. Nie licz więc, że blok static „sam się uruchomi”.' },
    22: { q: 'Kiedy zamiast static int x = 5; warto użyć bloku static { }?', A: 'Gdy pole jest typu int', B: 'Gdy klasa ma konstruktor', C: 'Zawsze', D: 'Gdy wartość trzeba policzyć w kilku krokach', w: 'Na przykład wypełnić tablicę pętlą albo złapać wyjątek. Gdy wystarcza jedno wyrażenie, zwykłe przypisanie jest czytelniejsze.' },
    23: { q: 'Co wypisze:', kod: M('class A {\n    static int x = 1;\n    static { x = x + 2; }\n    static { x = x * 10; }\n}', 'System.out.println(A.x);'), A: '12', B: '21', C: '30', D: '1', w: '1, potem 3, potem 30. Bloki idą w kolejności zapisania. 12 wyszłoby, gdyby najpierw mnożył drugi.' },
    24: { q: 'Co wypisze:', kod: M('class A {\n    static { System.out.print("S "); }\n    A() { System.out.print("K "); }\n}', 'new A();\nnew A();'), A: 'S K S K', B: 'K K S', C: 'K S K', D: 'S K K', w: 'Pierwsze new najpierw przygotowuje klasę, stąd jedno S na początku. Drugie zastaje ją gotową.' },
    25: { q: 'Pole static final String URL; ma wartość nadaną dopiero w bloku static. Czy to poprawne?', A: 'Nie, final wymaga wartości przy deklaracji', B: 'Tak, jeśli blok nada ją dokładnie raz', C: 'Nie, final wyklucza static', D: 'Tak, i można ją potem zmieniać', w: 'Kompilator sprawdza, czy każda droga przez blok nadaje wartość. Przydaje się, gdy adres trzeba np. odczytać z pliku.' },
    26: { q: 'Blok static rzucił wyjątek i program go przechwycił. Co się stanie przy następnym użyciu klasy?', A: 'Blok spróbuje jeszcze raz', B: 'Klasa zadziała z pustymi polami', C: 'Poleci NoClassDefFoundError', D: 'Nic szczególnego', w: 'Za pierwszym razem był ExceptionInInitializerError i tam jest prawdziwa przyczyna. Klasa zostaje oznaczona jako zepsuta na dobre, więc w logach szukaj pierwszego błędu.' },
    27: { q: 'Dlaczego blok static nie widzi zwykłych pól?', A: 'Bo są prywatne', B: 'Bo działa po konstruktorze', C: 'Bo działa w innym wątku', D: 'Bo działa dla klasy, a nie dla obiektu', w: 'To ta sama reguła co w metodach static: nie ma this. Zwykle w tej chwili nie istnieje jeszcze ani jeden obiekt.' },
    28: { q: 'Pierwsze new danej klasy. Co wykona się najpierw?', A: 'Treść konstruktora', B: 'Zwykłe pola', C: 'Zwykły blok { }', D: 'Pola i bloki static', w: 'Najpierw klasa, potem obiekt: zwykłe pola i bloki, na końcu konstruktor. Przy drugim new pierwszy etap znika.' },
    29: { q: 'Co wypisze:', kod: M('class A {\n    static { System.out.print("S "); }\n    { System.out.print("B "); }\n}', 'new A();\nnew A();\nnew A();'), A: 'S B S B S B', B: 'S B', C: 'S B B B', D: 'B B B S', w: 'Różnicę robi jedno słowo. Blok ze static przygotowuje klasę, blok bez niego każdy nowy obiekt.' },
    30: { q: 'Tablica static ma mieć kwadraty liczb od 0 do 99. Gdzie ją wypełnić?', A: 'W konstruktorze', B: 'W zwykłym bloku { }', C: 'W metodzie toString()', D: 'W bloku static', w: 'Pętla wykona się raz. W konstruktorze liczyłaby od nowa przy każdym obiekcie, a bez obiektów tablica byłaby pusta.' },
    31: { q: 'Czym jest LocalDate.now()?', A: 'Statyczną metodą, która zwraca obiekt', B: 'Konstruktorem', C: 'Polem static', D: 'Metodą, która zmienia datę', w: 'To metoda fabryczna: zamiast new LocalDate(...) wołasz metodę z nazwą. Konstruktor LocalDate jest prywatny.' },
    32: { q: 'Dlaczego Color.fromHex("#FF0000") bywa lepsze niż new Color("#FF0000")?', A: 'Działa szybciej', B: 'Zajmuje mniej pamięci', C: 'Nie może rzucić wyjątku', D: 'Nazwa mówi, co znaczy napis', w: 'Obok może stać fromName("red"), też z jednym Stringiem. Dwóch konstruktorów Color(String) mieć nie można.' },
    33: { q: 'Czy metoda fabryczna zawsze tworzy nowy obiekt?', A: 'Nie, może oddać istniejący', B: 'Tak, tak jak new', C: 'Nie, nigdy nie tworzy', D: 'Tak, i kasuje poprzedni', w: 'Wewnątrz to zwykły kod, więc może najpierw zajrzeć do tablicy gotowych obiektów. new nie ma wyboru.' },
    34: { q: 'Currency ma prywatny konstruktor i metody PLN(), EUR(), USD(). Co to daje?', A: 'Nie da się utworzyć waluty z literówką', B: 'Walut nie da się wypisać', C: 'Metody działają szybciej', D: 'Każda waluta jest inną klasą', w: 'new Currency("PNL", "zł") po prostu się nie skompiluje poza klasą. Lista walut jest zamknięta w jednym miejscu.' },
    35: { q: 'Fraction.of(6, 8) ma dać 3/4. Gdzie skrócić ułamek?', A: 'W toString()', B: 'W każdym miejscu, które woła of()', C: 'W of(), przed new', D: 'Nie trzeba', w: 'Wtedy każdy ułamek w programie jest już skrócony. W toString() poprawiłby się tylko napis, a w polach zostałoby 6 i 8.' },
    36: { q: 'Które nazwy zapowiadają metodę fabryczną?', A: 'of, from, valueOf', B: 'delete, clear, reset', C: 'run, start, stop', D: 'equals, hashCode', w: 'List.of(1, 2), Instant.from(...), Integer.valueOf("5"). Znając ten zwyczaj, szybciej znajdziesz właściwą metodę w dokumentacji.' },
    37: { q: 'Metoda Color.of(r, g, b) dostała 300. Co powinna zrobić?', A: 'Utworzyć kolor z 300', B: 'Zwrócić null', C: 'Nic, sprawdzanie jest zadaniem konstruktora', D: 'Rzucić IllegalArgumentException', w: 'Błąd wyjdzie tam, gdzie podano złą liczbę. null wybuchnie dopiero później, w zupełnie innym miejscu.' },
    38: { q: 'Co wypisze:', kod: M('class Test { }', 'Integer a = Integer.valueOf(100);\nInteger b = Integer.valueOf(100);\nSystem.out.println(a == b);'), A: 'false', B: '100', C: 'Błąd kompilacji', D: 'true', w: 'valueOf() ma gotowe obiekty dla liczb od -128 do 127 i oddaje ten sam. Dla 1000 wyszłoby zwykle false, dlatego Integer porównuj przez equals().' },
    39: { q: 'Dlaczego getInstance() musi być static?', A: 'Bo nie masz jeszcze obiektu, na którym można ją wywołać', B: 'Bo zwraca obiekt', C: 'Bo jest publiczna', D: 'Bo konstruktory też są static', w: 'Obiekt zdobywasz właśnie przez nią, a new jest zablokowane. Bez static powstałoby błędne koło.' },
    40: { q: 'Czego nie da się zrobić z konstruktorem, a z metodą static da się?', A: 'Podać mu parametrów', B: 'Nadać mu własnej nazwy', C: 'Rzucić z niego wyjątku', D: 'Przeciążyć go', w: 'Konstruktor musi się nazywać tak jak klasa. fromCelsius(20) i fromFahrenheit(20) od razu się odróżnia.' },
    41: { q: 'Po co stosuje się Singleton?', A: 'Żeby cały program korzystał z jednego obiektu', B: 'Żeby klasa nie miała pól', C: 'Żeby obiektu nie dało się zmienić', D: 'Żeby program działał szybciej', w: 'Na przykład jedna konfiguracja. Obiekt nadal może się zmieniać, a skutek zmiany widzą wszyscy.' },
    42: { q: 'Co wystarczy, by powstał najprostszy Singleton?', A: 'Publiczny konstruktor i pole final', B: 'Interfejs i klasa abstrakcyjna', C: 'Prywatny konstruktor, pole static i metoda static', D: 'Dwie klasy w osobnych plikach', w: 'Konstruktor zamyka drogę innym, pole przechowuje obiekt, metoda go oddaje. Każda z tych trzech rzeczy jest potrzebna.' },
    43: { q: 'W Singletonie ktoś zapomniał o private przy konstruktorze. Co się stanie?', A: 'Kod się nie skompiluje', B: 'Da się utworzyć drugi obiekt przez new', C: 'getInstance() zwróci null', D: 'Nic, private jest ozdobą', w: 'Program wygląda dobrze, dopóki ktoś nie napisze new. Wtedy połowa kodu czyta inną konfigurację niż reszta.' },
    44: { q: 'Co wypisze:', kod: M('class Db {\n    private static Db instance;\n    private Db() { System.out.print("nowy "); }\n    static Db getInstance() {\n        if (instance == null) instance = new Db();\n        return instance;\n    }\n}', 'Db.getInstance();\nDb.getInstance();\nSystem.out.println("koniec");'), A: 'nowy nowy koniec', B: 'koniec', C: 'koniec nowy', D: 'nowy koniec', w: 'Drugie wywołanie zastaje już wypełnione pole i pomija new. Dlatego pole musi być static: inaczej nic by nie pamiętało.' },
    45: { q: 'Dwa wątki naraz wołają pierwszy raz getInstance() z if (instance == null). Czym to grozi?', A: 'Niczym', B: 'Program się zawiesi', C: 'Pole zostanie null', D: 'Powstaną dwa obiekty', w: 'Oba sprawdzą warunek, zanim którykolwiek zapisze pole. Zdarza się rzadko, więc taki błąd potrafi przejść wszystkie testy.' },
    46: { q: 'Singleton z klasą Holder nie używa synchronized. Kto pilnuje, by powstał jeden obiekt?', A: 'Nikt', B: 'JVM, bo klasę przygotowuje tylko raz', C: 'Garbage Collector', D: 'Słowo private', w: 'Gdy dwa wątki naraz sięgają po Holder, jeden czeka, aż drugi go przygotuje. Tę gwarancję daje sam język.' },
    47: { q: 'Dlaczego enum z jedną wartością to bardzo szczelny Singleton?', A: 'Bo nawet refleksja nie utworzy drugiego obiektu', B: 'Bo enum nie może mieć pól', C: 'Bo enum działa szybciej', D: 'Bo enum nie ma konstruktora', w: 'Próba kończy się komunikatem: Cannot reflectively create enum objects. Prywatny konstruktor zwykłej klasy refleksja potrafi otworzyć.' },
    48: { q: 'Co sprawdza l1 == l2 dla dwóch zmiennych z getInstance()?', A: 'Czy pola mają równe wartości', B: 'Czy to obiekty tej samej klasy', C: 'Czy to jeden i ten sam obiekt', D: 'Nic, obiektów tak nie wolno', w: 'Dla obiektów == porównuje strzałki. Zwykle to pułapka, ale tutaj dokładnie o to pytamy.' },
    49: { q: 'Który zapis Singletona jest bezpieczny przy wielu wątkach bez dodatków?', A: 'if (instance == null) instance = new X(); w getInstance()', B: 'Żaden', C: 'Zwykłe pole instance, bez static', D: 'static final X INSTANCE = new X(); w polu', w: 'JVM tworzy obiekt raz, przy przygotowaniu klasy. Cena: powstaje od razu przy pierwszym użyciu klasy, nawet jeśli chodziło o inną metodę.' },
    50: { q: 'Dlaczego Singletony utrudniają testy?', A: 'Bo nie da się ich wywołać', B: 'Bo zajmują za dużo pamięci', C: 'Bo jeden test zostawia stan następnemu', D: 'Bo testy nie widzą metod static', w: 'Wynik zaczyna zależeć od kolejności testów. Łatwiej podać obiekt w konstruktorze i w teście wstawić inny.' },
    51: { q: 'Czym static class w środku innej klasy różni się od klasy wewnętrznej bez static?', A: 'Nie może mieć pól', B: 'Nie trzyma strzałki do obiektu zewnętrznego', C: 'Może mieć tylko jeden obiekt', D: 'Musi być prywatna', w: 'Słowo static nie znaczy tu „jedna sztuka”: takich obiektów może być tysiąc. Bez static każdy z nich trzymałby przy życiu obiekt zewnętrzny.' },
    52: { q: 'LineItem to static class w klasie Order. Jak utworzyć pozycję spoza Order?', A: 'order.new LineItem("X", 1, 2.0)', B: 'new Order.LineItem("X", 1, 2.0)', C: 'new Order().LineItem("X", 1, 2.0)', D: 'Order.LineItem("X", 1, 2.0)', w: 'Zamówienie nie jest potrzebne, a Order. to tylko adres klasy. Zapis A jest dla klas wewnętrznych bez static.' },
    53: { q: 'Dlaczego Builder zwykle jest static?', A: 'Bo tworzysz go, zanim powstanie właściwy obiekt', B: 'Bo ma być jeden na program', C: 'Bo metody Buildera są static', D: 'Bo inaczej nie miałby pól', w: 'Bez static trzeba by mieć gotowy Email, żeby zacząć budować Email. Każde new Email.Builder() to osobny budowniczy.' },
    54: { q: 'W Singletonie z klasą Holder obiekt powstaje:', A: 'przy pierwszym getInstance()', B: 'przy starcie programu', C: 'przy każdym getInstance()', D: 'przy new Holder()', w: 'Dopiero wtedy ktoś sięga po Holder.INSTANCE. Dostajesz tworzenie na żądanie i spokój z wątkami, bez synchronized.' },
    55: { q: 'Czy static class w środku innej klasy może mieć zwykłe, niestatyczne pola?', A: 'Nie, wszystko w niej jest static', B: 'Tak, jak każda klasa', C: 'Tylko final', D: 'Tylko prywatne', w: 'static mówi jedynie o związku z klasą zewnętrzną. LineItem ma nazwę, ilość i cenę, inne w każdym obiekcie.' },
    56: { q: 'Po co trzymać LineItem w środku klasy Order, a nie w osobnym pliku?', A: 'Działa szybciej', B: 'Inaczej nie miałaby konstruktora', C: 'Widać, że należy do zamówienia', D: 'Powstaje mniej plików .class', w: 'Pliki .class są i tak dwa: Order i Order$LineItem. Gdy klasa zacznie być używana wszędzie, przenieś ją do osobnego pliku.' },
    57: { q: 'Czy static class LineItem może użyć pola items z klasy Order?', A: 'Tak, wprost', B: 'Tylko przez podany obiekt Order', C: 'Nie, w żaden sposób', D: 'Tak, jeśli items jest private', w: 'Wprost się nie da, bo nie wiadomo, które zamówienie. Mając zmienną order, odczyta nawet pole prywatne, bo leży w tej samej klasie.' },
    58: { q: 'Który zapis tworzy klasę Holder ukrytą w Singletonie i niezależną od jego obiektu?', A: 'class Holder extends Singleton { }', B: 'private class Holder { }', C: 'private static class Holder { }', D: 'static Holder() { }', w: 'private ją chowa, static uniezależnia. Wariant B to klasa wewnętrzna: jej obiekt potrzebuje obiektu Singleton.' },
    59: { q: 'Jak w środku klasy Order utworzyć LineItem?', A: 'Tylko new Order.LineItem(...)', B: 'Tylko this.new LineItem(...)', C: 'Wystarczy new LineItem(...)', D: 'Nie da się', w: 'Przedrostek jest potrzebny dopiero z zewnątrz. Podobnie w domu mówisz „kuchnia”, a nie podajesz adresu.' },
    60: { q: 'Które zdanie o static class w środku innej klasy jest FAŁSZYWE?', A: 'Może istnieć tylko jeden jej obiekt', B: 'Może być prywatna', C: 'Może mieć konstruktor', D: 'Może dziedziczyć po innej klasie', w: 'To najczęstsze nieporozumienie. Przy polu static znaczy „jedno”, a przy klasie „bez związku z obiektem zewnętrznym”.' },
    61: { q: 'Co z tego uruchomi blok static klasy Config?', A: 'Config.isAllowed("PL")', B: 'Config c = null;', C: 'import app.Config;', D: 'Config[] t = new Config[3];', w: 'Wywołanie metody to prawdziwe użycie. Zmienna z null i pusta tablica nie potrzebują przygotowanej klasy, a import to tylko skrót nazwy.' },
    62: { q: 'Co wypisze:', kod: M('class B {\n    static { System.out.print("B "); }\n    static int value = 10;\n}\nclass A {\n    static { System.out.print("A "); }\n    static int x = B.value;\n}', 'System.out.println(A.x);'), A: 'B A 10', B: 'A B 10', C: 'A 10', D: 'A B 0', w: 'Rusza A, wypisuje swoje i natrafia na B.value. Czeka, aż B się przygotuje, i dopiero wtedy kończy. Pierwsza zaczyna A, pierwsza kończy B.' },
    63: { q: 'Klasa jest już przygotowana. Co robi kolejne new?', A: 'Tylko konstruktor', B: 'Pola static, potem konstruktor', C: 'Zwykłe pola i bloki, potem konstruktor', D: 'Konstruktor, potem pola', w: 'Konstruktor może dzięki temu korzystać z wartości wpisanych przy polach. Część static jest już dawno za nami.' },
    64: { q: 'Pole to static long start = System.nanoTime();. Kiedy zmieni się jego wartość?', A: 'Przy każdym new', B: 'Nigdy, ustawia się raz', C: 'Przy każdym odczycie', D: 'Raz na sekundę', w: 'Wyrażenie liczy się raz, przy przygotowaniu klasy. Chcesz aktualny czas? Zrób z tego metodę.' },
    65: { q: 'main w klasie C czyta A.x, a A.x = B.value. Która klasa pierwsza skończy się przygotowywać, nie licząc C?', A: 'A', B: 'B', C: 'Obie naraz', D: 'Żadna', w: 'A zaczyna wcześniej, ale stoi w połowie i czeka na wartość z B. Jak przepis, który każe najpierw zrobić sos z innej strony.' },
    66: { q: 'Czy Config.class uruchamia blok static klasy Config?', A: 'Tak, jak każde użycie', B: 'Nie, wczytanie klasy to jeszcze nie przygotowanie', C: 'Tak, ale dwa razy', D: 'Nie, to błąd kompilacji', w: 'JVM może klasę wczytać i nie ruszać jej pól static. Bloki zadziałają przy new, metodzie static albo zmiennym polu static.' },
    67: { q: 'Co wypisze:', kod: M('class A { static int x = B.y + 1; }\nclass B { static int y = A.x + 1; }', 'System.out.println(A.x + " " + B.y);'), A: '1 2', B: 'StackOverflowError', C: '1 1', D: '2 1', w: 'A zaczyna i prosi o B. B prosi o A.x, ale A jest w połowie, więc dostaje 0 i ustawia y = 1. Potem x = 2. Gdyby najpierw odczytać B.y, liczby by się zamieniły.' },
    68: { q: 'Klasa ma static final int MAX = 5; i blok static. Czy odczyt MAX uruchomi blok?', A: 'Tak, zawsze', B: 'Tylko za pierwszym razem', C: 'Tylko w metodzie main', D: 'Nie, kompilator wpisze od razu 5', w: 'W skompilowanym kodzie po odwołaniu do klasy nie ma śladu. Skutek uboczny: po zmianie stałej w bibliotece trzeba przebudować też kod, który jej używa.' },
    69: { q: 'Co robi Class.forName("app.Config")?', A: 'Tworzy obiekt Config', B: 'Sprawdza tylko, czy jest plik', C: 'Usuwa klasę', D: 'Wczytuje klasę i uruchamia jej blok static', w: 'Nazwa jest zwykłym napisem, więc może pochodzić z pliku ustawień. Dawniej tak właśnie włączało się sterownik bazy danych.' },
    70: { q: 'Co wypisze:', kod: M('class Rejestr {\n    static Rejestr jedyny = new Rejestr();\n    static int limit = 5;\n    int kopia;\n    Rejestr() { kopia = limit; }\n}', 'System.out.println(Rejestr.jedyny.kopia);'), A: '5', B: 'null', C: '0', D: 'Błąd kompilacji', w: 'Pola static idą od góry. Konstruktor działa, zanim limit dostał 5, więc widzi 0. Wystarczy przestawić dwie linie.' },
    71: { q: 'Co wypisze:', kod: M('class Rodzic {\n    static void opis() { System.out.println("Rodzic"); }\n}\nclass Dziecko extends Rodzic {\n    static void opis() { System.out.println("Dziecko"); }\n}', 'Rodzic r = new Dziecko();\nr.opis();'), A: 'Dziecko', B: 'Rodzic', C: 'Rodzic Dziecko', D: 'Błąd kompilacji', w: 'Kompilator patrzy na typ zmiennej i wpisuje Rodzic.opis(). Zwykła metoda dałaby „Dziecko”, bo wybiera ją obiekt.' },
    72: { q: 'Podklasa ma metodę static o tej samej nazwie i parametrach co klasa nadrzędna. Jak to się nazywa?', A: 'Nadpisywanie', B: 'Ukrywanie', C: 'Przeciążanie', D: 'Dziedziczenie', w: 'Po angielsku hiding. Obie metody istnieją i do obu dotrzesz przez nazwę klasy. Dopisz @Override, a kompilator od razu zaprotestuje.' },
    73: { q: 'Od czego zależy, która zwykła, a która statyczna metoda się wykona?', A: 'Obie zależą od obiektu', B: 'Zwykła od obiektu, statyczna od typu zmiennej', C: 'Obie zależą od typu zmiennej', D: 'Zwykła od typu zmiennej, statyczna od obiektu', w: 'Dlatego static nie nadaje się tam, gdzie podklasy mają zachowywać się różnie. Do tego służy zwykła metoda.' },
    74: { q: 'thread.sleep(1000) wywołano na zmiennej innego wątku. Kto zaśnie?', A: 'Wątek z tej zmiennej', B: 'Oba wątki', C: 'Nikt', D: 'Wątek, który to wywołał', w: 'sleep() jest static, więc zmienna przed kropką nic nie znaczy. Zapis Thread.sleep(1000) nie udaje, że jest inaczej.' },
    75: { q: 'Pole name w klasie Dog omyłkowo jest static. Co wypiszą imiona trzech psów?', A: 'Trzy różne imiona', B: 'Trzy razy imię ostatniego', C: 'Trzy razy imię pierwszego', D: 'Trzy razy null', w: 'Każdy konstruktor nadpisuje to samo pole. Taki objaw, wszystkie obiekty z danymi ostatniego, prawie zawsze oznacza zbędne static.' },
    76: { q: 'Klasa Koszyk ma pole static List<String> items. Co zobaczą dwaj klienci sklepu?', A: 'Nawzajem swoje zakupy', B: 'Każdy tylko swoje', C: 'Puste koszyki', D: 'Błąd kompilacji', w: 'Lista jest jedna na cały program. Na komputerze programisty, z jednym klientem, wszystko działa. Wychodzi dopiero na produkcji.' },
    77: { q: 'Metoda sama woła static Mailer.send(). Dlaczego trudno ją przetestować?', A: 'Bo testy nie działają z metodami static', B: 'Bo test naprawdę wyśle maila', C: 'Bo send() zwraca void', D: 'Bo klasa Mailer nie ma pól', w: 'Nie ma gdzie wstawić udawanego obiektu. Podaj Mailer w konstruktorze, a w teście daj wersję, która tylko zapisuje, co by wysłała.' },
    78: { q: 'Jakie pytanie najlepiej rozstrzyga, czy pole ma być static?', A: 'Czy wartość jest wspólna dla wszystkich obiektów?', B: 'Czy pole jest liczbą?', C: 'Czy chcę je odczytać z main?', D: 'Czy klasa ma konstruktor?', w: 'Wygodny dostęp z main to najgorszy powód: static rozlewa się wtedy po całej klasie. Utwórz obiekt i pracuj na nim.' },
    79: { q: 'Dlaczego metoda nie może być naraz abstract i static?', A: 'Bo obie muszą być final', B: 'Bo abstract działa tylko w interfejsie', C: 'Bo abstract czeka na nadpisanie, a static się nie nadpisuje', D: 'Może', w: 'Wywołanie Klasa.metoda() nie miałoby żadnego kodu do wykonania. Kompilator: illegal combination of modifiers.' },
    80: { q: 'Klasa nadrzędna ma static void m(), a podklasa void m() bez static. Co się stanie?', A: 'Zwykłe nadpisanie', B: 'Błąd kompilacji', C: 'Wykonają się obie', D: 'Wyjątek przy wywołaniu', w: 'Komunikat: overridden method is static. Raz wybierałby typ zmiennej, a raz obiekt, więc Java zabrania takiej mieszanki w obie strony.' },
    81: { q: 'Po co volatile przy polu instance, skoro jest też synchronized?', A: 'Bo inny wątek mógłby zobaczyć niegotowy obiekt', B: 'Bo pole byłoby null', C: 'Bo inaczej kod się nie skompiluje', D: 'Bo synchronized działa tylko raz', w: 'Pierwszy if czyta pole poza blokadą. Bez volatile strzałka może stać się widoczna wcześniej niż wypełnione pola obiektu.' },
    82: { q: 'Program nigdy nie potrzebował drogiego obiektu. Która wersja Singletona go nie utworzy?', A: 'Leniwa (lazy)', B: 'Zachłanna (eager), jeśli użyto innej metody klasy', C: 'Każda utworzy', D: 'Żadna nie utworzy, dopóki działa GC', w: 'Leniwa tworzy przy pierwszym getInstance(). Zachłanna już przy pierwszym użyciu klasy. Dla tanich obiektów różnica nie ma znaczenia.' },
    83: { q: 'Edytor ma milion liter w pięciu stylach. Ile obiektów stylu wystarczy, jeśli je współdzielić?', A: '5', B: '1 000 000', C: '1', D: '5 000 000', w: 'Każda litera trzyma strzałkę do jednego z pięciu. Ten pomysł to wzorzec Flyweight, a tak samo działa pula napisów w Javie.' },
    84: { q: 'Styl jest współdzielony, a ktoś zmienił w nim size. Co się stanie?', A: 'Zmienią się wszystkie teksty z tym stylem', B: 'Zmieni się tylko jeden tekst', C: 'Powstanie kopia', D: 'Poleci wyjątek', w: 'Współdzielić można bezpiecznie tylko to, co się nie zmienia. W zadaniu 23 dopisz więc final do pól.' },
    85: { q: 'Klasa pobiera bazę przez ServiceLocator.get("database"). Jaka jest wada?', A: 'Z konstruktora nie widać, czego klasa potrzebuje', B: 'Można zarejestrować tylko jedną usługę', C: 'get() tworzy nową bazę', D: 'Nie działa w metodach static', w: 'Brak rejestracji wyjdzie dopiero w czasie działania, jako null. Spring podaje takie rzeczy w konstruktorze i braki widać przy starcie.' },
    86: { q: 'Co robi ServiceProxy w zadaniu 25?', A: 'Zastępuje RealService i sam wykonuje zadanie', B: 'Tworzy nowy RealService przy każdym zadaniu', C: 'Liczy wywołanie i przekazuje je dalej', D: 'Blokuje co drugie wywołanie', w: 'Kto go używa, widzi zwykły Service i nie wie o pośredniku. Spring dokłada tak transakcje i sprawdzanie uprawnień.' },
    87: { q: 'callCount w ServiceProxy jest static. Dwa obiekty proxy wykonały po 3 zadania. Ile wynosi?', A: '3', B: '6', C: '0', D: '2', w: 'Oba dodają do jednego licznika. Gdyby każdy proxy miał liczyć osobno, static trzeba usunąć.' },
    88: { q: 'Dlaczego w SQL.select("name").from("users") tylko select() jest static?', A: 'Bo tworzy obiekt, na którym działa reszta', B: 'Bo jest pierwsza alfabetycznie', C: 'Bo nie ma parametrów', D: 'To przypadek', w: 'Na początku nie ma jeszcze obiektu, więc woła się klasę. from() dostaje już gotowy obiekt przed kropką.' },
    89: { q: 'Mapa static zbiera wyniki i nikt z niej nic nie usuwa. Co grozi po tygodniu działania?', A: 'Nic, GC ją czyści', B: 'OutOfMemoryError', C: 'Błąd kompilacji', D: 'Mapa sama się wyzeruje', w: 'Pole static trzyma mapę, a mapa wszystkie wyniki, więc dla GC są potrzebne. Pamięć podręczna musi mieć limit albo termin ważności.' },
    90: { q: 'W double-checked locking usunięto drugi if, ten wewnątrz synchronized. Co się zepsuje?', A: 'Nic', B: 'Mogą powstać dwa obiekty', C: 'getInstance() zwróci null', D: 'Program się zawiesi', w: 'Dwa wątki przechodzą pierwszy if i ustawiają się w kolejce. Drugi po wejściu nie sprawdza, że obiekt już jest, i tworzy następny.' },
    91: { q: 'Co znaczy static w zapisie public static void main?', A: 'Że main działa tylko raz', B: 'Że main niczego nie zwraca', C: 'Że Java uruchomi main bez tworzenia obiektu', D: 'Że main widzą wszyscy', w: 'Na starcie programu żadnego obiektu jeszcze nie ma. Brak wyniku to void, a widoczność to public.' },
    92: { q: 'Co wypisze:', kod: M('class Tracked {\n    static int created = 0, active = 0;\n    Tracked() { created++; active++; }\n    void destroy() { active--; }\n}', 'Tracked[] t = new Tracked[5];\nfor (int i = 0; i < 5; i++) t[i] = new Tracked();\nt[0].destroy();\nt[1].destroy();\nSystem.out.println(Tracked.created + " " + Tracked.active);'), A: '5 3', B: '5 5', C: '3 3', D: '2 3', w: 'destroy() zmniejsza tylko active: 5 - 2. Obiektów wcale nie usuwa, to zwykłe odejmowanie.' },
    93: { q: 'Każda faktura ma mieć własny numer. Które pola są potrzebne?', A: 'Tylko static int id', B: 'Tylko zwykłe int id = 1', C: 'static int id i static int nextId', D: 'Zwykłe int id i static int nextId', w: 'Numer należy do faktury, a licznik do wszystkich. Przy id static każda faktura pokazywałaby numer ostatniej.' },
    94: { q: 'W interfejsie zapisano int MAX = 5;. Co to za pole?', A: 'Zwykłe pole każdego obiektu', B: 'Błąd, interfejs nie ma pól', C: 'Prywatne', D: 'Stała: public static final', w: 'Te trzy słowa kompilator dopisuje sam. Próba zmiany MAX się nie skompiluje.' },
    95: { q: 'Dwa wątki dodają po 100 000 wpisów do jednej static ArrayList. Ile wpisów będzie?', A: 'Zawsze 200 000', B: 'Zwykle mniej, bo część się nadpisze', C: 'Zawsze 100 000', D: 'Więcej niż 200 000', w: 'W próbie do tej lekcji wyszło raz 121 484, raz 108 382. static niczego nie zabezpiecza. Pomaga Collections.synchronizedList() albo kolejka dla wątków.' },
    96: { q: 'Która metoda static zawsze da ten sam wynik dla tych samych argumentów?', A: 'IdGenerator.nextId()', B: 'System.nanoTime()', C: 'Math.max(3, 7)', D: 'Math.random()', w: 'Nie korzysta z niczego poza argumentami. Takie metody są najłatwiejsze w testach i bezpieczne przy wielu wątkach.' },
    97: { q: 'Jak w main wywołać zwykłą metodę bark() klasy Dog?', A: 'Dog.bark()', B: 'bark()', C: 'new Dog("Azor").bark()', D: 'static bark()', w: 'Zwykła metoda potrzebuje obiektu przed kropką. Kusi, by dopisać do bark() static, ale wtedy pies nie znałby swojego imienia.' },
    98: { q: 'Co by się zmieniło, gdyby PI w klasie Math nie było static?', A: 'Nic', B: 'PI można by zmienić', C: 'Trzeba by mieć obiekt Math, żeby je odczytać', D: 'PI byłoby prywatne', w: 'A każdy taki obiekt nosiłby własną kopię tej samej liczby. Przed zmianą chroni final, to osobne słowo.' },
    99: { q: 'Które pole konta powinno być zwykłe, bez static?', A: 'Oprocentowanie wspólne dla banku', B: 'Saldo', C: 'Liczba wszystkich kont', D: 'Kod banku', w: 'Tylko saldo jest inne na każdym koncie. Zmiana wspólnego oprocentowania ma działać na wszystkie konta naraz, i o to chodzi.' },
    100: { q: 'Kompilator mówi: non-static variable cannot be referenced from a static context. Jak zareagować?', A: 'Dopisać static do każdego pola', B: 'Utworzyć obiekt i użyć jego pola', C: 'Usunąć pole', D: 'Zmienić pole na public', w: 'Dopisanie static uciszy błąd, ale wszystkie obiekty zaczną dzielić jedną wartość. Zapytaj najpierw: czyje to pole?' },
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [21, 24, 28, 29, 63], svg: ['przeplyw', {
      title: 'Co działa przy new',
      alt: 'Część static działa tylko przy pierwszym użyciu klasy, a pola, bloki i konstruktor przy każdym obiekcie.',
      steps: [{ code: 'static', lines: ['pola i bloki', 'tylko raz'], tone: 'ok' }, { code: 'pola, { }', lines: ['przy każdym', 'new'], tone: 'net' }, { code: 'konstruktor', lines: ['przy każdym', 'new'], tone: 'net' }],
      note: 'Drugie i każde następne new zaczyna od środkowego kroku.' }] },
    { plik: 'q-hiding', pytania: [71, 73], svg: ['warstwy', {
      title: 'Rodzic r = new Dziecko();',
      alt: 'Metodę static wybiera typ zmiennej, a zwykłą metodę wybiera obiekt.',
      rows: [{ name: 'static opis()', desc: 'liczy się typ zmiennej r', tag: 'Rodzic', tone: 'host' }, { name: 'zwykłe opis()', desc: 'liczy się obiekt, na który wskazuje r', tag: 'Dziecko', tone: 'net' }],
      note: 'Pierwszy wybór zapada przy kompilacji, drugi w czasie działania.' }] },
    { plik: 'q-watki', pytania: [45, 90], svg: ['osCzasu', {
      title: 'Dwa wątki i jedno if',
      alt: 'Oba wątki widzą null, zanim którykolwiek zapisze pole, więc powstają dwa obiekty.',
      actors: ['wątek 1', 'wątek 2'],
      steps: [{ who: 0, text: 'null?', tone: 'net' }, { who: 1, text: 'null?', tone: 'host' }, { who: 0, text: 'new', tone: 'no' }, { who: 1, text: 'new', tone: 'no' }],
      note: 'Sprawdzenie i utworzenie muszą być jednym krokiem.' }] },
    { plik: 'q-zagniezdzona', pytania: [51, 52, 57], svg: ['pamiec', {
      title: 'Pozycja zamówienia bez zamówienia',
      alt: 'Obiekt klasy static ma tylko własne pola, a obiekt klasy wewnętrznej trzyma też strzałkę do obiektu zewnętrznego.',
      vars: [{ name: 'static', to: 0, row: 0 }, { name: 'bez static', to: 1, row: 1 }],
      objects: [{ name: 'LineItem', lines: ['nazwa, ilość, cena'], tone: 'ok', row: 0 }, { name: 'LineItem', lines: ['nazwa, ilość, cena + strzałka do Order'], tone: 'host', row: 1 }],
      note: 'Zapasowa strzałka nie pozwala usunąć zamówienia z pamięci.' }] },
    { plik: 'q-cykl', pytania: [67], svg: ['osCzasu', {
      title: 'A potrzebuje B, a B potrzebuje A',
      alt: 'A zaczyna, B odczytuje niegotowe A.x równe zero i ustawia y na 1, a potem A ustawia x na 2.',
      actors: ['A', 'B'],
      steps: [{ who: 0, text: 'start', tone: 'net' }, { who: 1, text: 'A.x: 0', tone: 'no' }, { who: 1, text: 'y = 1', tone: 'host' }, { who: 0, text: 'x = 2', tone: 'ok' }],
      note: 'Java nie zapętla się: bierze to, co w tej chwili jest w polu.' }] },
    { plik: 'q-zaleznosc', pytania: [62, 65], svg: ['osCzasu', {
      title: 'A zaczyna, B kończy pierwsza',
      alt: 'Klasa A zaczyna się przygotowywać, czeka na klasę B, a po niej kończy.',
      actors: ['A', 'B'],
      steps: [{ who: 0, text: 'start', tone: 'net' }, { who: 1, text: 'start', tone: 'host' }, { who: 1, text: 'value 10', tone: 'host' }, { who: 0, text: 'x = 10', tone: 'ok' }],
      note: 'W przerwie klasa A stoi w połowie swojego pola x.' }] },
    { plik: 'q-wybor', pytania: [9, 78, 93, 99], svg: ['warstwy', {
      title: 'Czyje to jest?',
      alt: 'Dane wspólne dla wszystkich kont są static, a dane jednego konta są zwykłymi polami.',
      rows: [{ name: 'oprocentowanie', desc: 'jedno dla wszystkich kont', tag: 'static', tone: 'ok' }, { name: 'następny numer', desc: 'licznik wspólny dla wszystkich', tag: 'static', tone: 'ok' }, { name: 'numer konta', desc: 'inny w każdym koncie', tag: 'zwykłe', tone: 'net' }, { name: 'właściciel', desc: 'inny w każdym koncie', tag: 'zwykłe', tone: 'net' }],
      note: 'Pytaj: gdy zmienię to w jednym obiekcie, czy ma się zmienić we wszystkich?' }] },
    { plik: 'q-wspolny', pytania: [38, 83, 84], svg: ['pamiec', {
      title: 'Trzy litery, dwa obiekty stylu',
      alt: 'Dwie litery z tym samym stylem wskazują jeden wspólny obiekt.',
      vars: [{ name: 'litera 1', to: 0, row: 0 }, { name: 'litera 2', to: 0, row: 1 }, { name: 'litera 3', to: 1, row: 2 }],
      objects: [{ name: 'FontStyle', lines: ['bold, 12'], tone: 'ok', row: 0 }, { name: 'FontStyle', lines: ['italic, 10'], tone: 'net', row: 2 }],
      note: 'Zmiana wspólnego stylu byłaby widoczna w obu literach.' }] },
  ],
};
