// 04/18 transient
const RW = `static byte[] write(Object object) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
        out.writeObject(object);
    }
    return bytes.toByteArray();
}

static Object read(byte[] data) throws IOException, ClassNotFoundException {
    try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
        return in.readObject();
    }
}`;
const TXT = `static boolean contains(byte[] data, String text) {
    return new String(data, StandardCharsets.ISO_8859_1).contains(text);
}`;
const wc = s => s.split('\n').map(x => x ? '    ' + x : x).join('\n');
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n' + wc(RW) + '\n\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n';
const B = ['io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.IOException', 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable'];
const S = 'nio.charset.StandardCharsets';
const W = 'IOException, ClassNotFoundException';
const U = '    private static final long serialVersionUID = 1L;\n';
const main = (body, wyj = W) => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Nie każde pole obiektu powinno trafić do pliku. Hasło lepiej pominąć, otwartego połączenia zapisać się nie da, a sumę łatwo policzyć od nowa. Do pomijania pól służy słowo `transient`.' },
    { naglowek: 'Czym jest transient — i czym NIE jest', nowyNaglowek: 'Pole do pominięcia', tekst: '`transient` przy polu mówi serializacji: „tego nie zapisuj”. Po odczycie pole będzie puste.\n\nW działającym programie nic się nie zmienia. Pole ma swoją wartość, można je czytać i wypisać. `transient` nie ukrywa go i nie szyfruje.' },
    { naglowek: 'transient jako niewidzialny atrament na formularzu', nowyNaglowek: 'Karteczka na formularzu', tekst: 'Do formularza przyklejasz karteczkę z notatką dla siebie. Dopóki masz oryginał, widzisz ją. Kserokopia robiona jest bez karteczki, więc w kopii jej po prostu nie ma.' },
    { naglowek: 'Wartości domyślne pól transient po deserializacji', nowyNaglowek: 'Co jest w polu po odczycie?', tekst: 'Zawsze wartość domyślna typu, bez względu na to, co wpisano przy polu lub w konstruktorze:', kod: `int, long, double  -> 0
boolean            -> false
char               -> znak o numerze 0
String, List, Integer, tablica, każdy obiekt -> null`, grafika: { plik: 'droga', svg: ['przeplyw', { title: 'Pole transient int views = 5',
      alt: 'new ustawia 5, program zmienia na 100, zapis pomija pole, po odczycie jest 0.',
      steps: [{ code: 'new', lines: ['views = 5'], tone: 'net' }, { code: 'program', lines: ['views = 100'], tone: 'net' }, { code: 'zapis', lines: ['pole', 'pominięte'], tone: 'host' }, { code: 'odczyt', lines: ['views = 0,', 'a nie 5'], tone: 'no' }],
      note: 'Przy odczycie nie ma new, więc wartość 5 nie zostanie wpisana.' }] } },
    { naglowek: 'Najprostszy przykład: pole hasła pominięte przy serializacji', nowyNaglowek: 'Hasło, którego nie będzie w pliku', tekst: 'Login wraca po odczycie, hasło nie:', kod: `class User implements Serializable {
    private static final long serialVersionUID = 1L;
    String login;
    transient String password;
    User(String login, String password) { this.login = login; this.password = password; }
}

// po zapisie i odczycie obiektu new User("ola", "tajne123"):
// login    -> ola
// password -> null` },
    { naglowek: 'Praktyczny przypadek: dowód bezpieczeństwa — hasło nie trafia do bajtów', nowyNaglowek: 'Praktyka: sprawdź bajty', tekst: 'Możesz sam zobaczyć, czy hasło trafiło do wyniku. Zamień bajty na tekst i poszukaj go. Kodowanie `ISO_8859_1` nadaje się do tego dobrze, bo każdy bajt jest w nim jakimś znakiem.', kod: `byte[] data = write(new User("ola", "tajne123")); // write(): zapis obiektu do tablicy
String raw = new String(data, StandardCharsets.ISO_8859_1);
System.out.println(raw.contains("ola"));      // true
System.out.println(raw.contains("tajne123")); // false` },
    { naglowek: 'Co dzieje się przy deserializacji obiektu z polem transient', nowyNaglowek: 'Jak uzupełnić pole po odczycie', tekst: '1. Java tworzy obiekt bez wywołania konstruktora klasy.\n2. Wpisuje pola zapisane w pliku.\n3. Pola `transient` zostawia puste.\n4. Jeśli klasa ma prywatną metodę `readObject()`, to właśnie ona steruje krokami 2 i 3. Możesz w niej ustawić, czego brakuje.', kod: `private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
    in.defaultReadObject();     // krok 2: zwykłe pola
    history = new ArrayList<>(); // zamiast null
    total = sum(prices);         // policz z zapisanych danych
}` },
    { naglowek: 'transient na polu static jest zbędny', nowyNaglowek: 'Dziwne połączenia', tekst: '- `static transient`: zbędne, bo pól `static` i tak się nie zapisuje.\n- `transient final`: kłopot, bo w `readObject()` nie wolno zmienić pola `final`. Zostanie `null` na zawsze.\n- Rekord: `transient` w nim nie zadziała. Kod się nie skompiluje. Potrzebna jest zwykła klasa.', grafika: { plik: 'polaczenia', svg: ['warstwy', { title: 'Które pola trafią do pliku?', alt: 'Zwykłe pole trafia do pliku. Transient, static nie. Składnik rekordu zawsze trafia.', rows: [{ name: 'zwykłe pole', desc: 'wróci z tą samą wartością', tag: 'tak', tone: 'ok' }, { name: 'transient', desc: 'po odczycie 0, false albo null', tag: 'nie', tone: 'no' }, { name: 'static', desc: 'należy do klasy, a nie do obiektu', tag: 'nie', tone: 'no' }, { name: 'składnik rekordu', desc: 'zawsze, nie da się go pominąć', tag: 'tak', tone: 'ok' }], note: 'Hasła nie trzymaj w rekordzie, który zapisujesz do pliku.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Hasła, tokeny i klucze.\n- Wątki, połączenia, otwarte pliki, których nie da się zapisać.\n- Wyniki do policzenia od nowa: suma koszyka, wczytany podgląd.\n- Wnętrze `ArrayList` i `HashMap`: tablica jest `transient`, a kolekcja zapisuje same elementy, bez pustych miejsc.' },
    { naglowek: 'Pułapka: zapomnienie o transient dla pól wrażliwych albo niekompatybilnych', nowyNaglowek: 'Pułapka: lista, która staje się null', tekst: 'Pole `transient List<String> history = new ArrayList<>()` działa, dopóki obiekt powstaje przez `new`. Po odczycie z pliku jest `null` i pierwsze `history.add(...)` rzuca `NullPointerException`. Błąd wychodzi dopiero po ponownym uruchomieniu programu.' },
    { naglowek: 'Hasło bez transient', nowyNaglowek: 'Po odczycie jest null', tekst: 'Wartość przy polu daje złudne poczucie, że lista zawsze istnieje:', kod: `class Game implements Serializable {
    String player;
    transient List<String> history = new ArrayList<>();

    void move(String name) {
        history.add(name); // po odczycie z pliku: NullPointerException
    }
}` },
    { naglowek: 'Naprawa: transient dla danych wrażliwych', nowyNaglowek: 'Naprawa: readObject()', tekst: 'Metoda musi mieć dokładnie taki nagłówek. Java wywoła ją sama.', kod: `class Game implements Serializable {
    private static final long serialVersionUID = 1L;
    String player;
    transient List<String> history = new ArrayList<>();

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        history = new ArrayList<>();
    }
}` },
    { naglowek: 'Kiedy używać transient', nowyNaglowek: 'Oznaczyć pole czy nie?', tekst: 'Zapytaj, co się stanie, gdy po odczycie pole będzie puste:\n- nic, bo policzysz je od nowa: `transient`,\n- użytkownik poda je jeszcze raz (hasło): `transient`,\n- stracisz dane, których nie ma nigdzie indziej: zostaw zwykłe pole.\n\n`transient` dotyczy serializacji Javy. Hasło nadal może trafić do logu przez `toString()` albo do bazy. Biblioteki JSON mają własne zasady: Gson pomija takie pola, a w Jacksonie do pomijania służy `@JsonIgnore`.' },
    { naglowek: 'Podsumowanie', tekst: '`transient` pomija pole przy zapisie. Po odczycie jest w nim `0`, `false` albo `null`, nawet jeśli przy polu wpisano inną wartość. Brakujące wartości ustaw w prywatnej metodzie `readObject()`. Używaj go do haseł, zasobów i wyników, które można policzyć od nowa.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Konto ma numer, saldo i transient String pin. Zapisz je, odczytaj i wypisz PIN przed i po. Sprawdź też, czy oryginał w pamięci nadal go ma.', hint: 'W odczytanym obiekcie jest null. Zapis nie zmienia oryginału.', solution: imp(...B) + `static class Account implements Serializable {
${U}    int id;
    double balance;
    transient String pin;

    Account(int id, double balance, String pin) {
        this.id = id;
        this.balance = balance;
        this.pin = pin;
    }
}

` + RW + '\n\n' + main(`Account account = new Account(1, 500, "1234");
Account loaded = (Account) read(write(account));
System.out.println(loaded.id + " " + loaded.balance + " " + loaded.pin); // 1 500.0 null
System.out.println(account.pin); // 1234`) },
    2: { prompt: 'Klasa ma transient int views = 5 ustawione przy polu. Zmień views na 100, zapisz i odczytaj. Która z trzech liczb wyjdzie: 0, 5 czy 100?', hint: '0. Przy odczycie nie ma new, więc wartość 5 nie zostanie wpisana.', solution: imp(...B) + `static class Page implements Serializable {
${U}    transient int views = 5;
}

` + RW + '\n\n' + main(`Page page = new Page();
page.views = 100;
System.out.println(((Page) read(write(page))).views); // 0`) },
    3: { prompt: 'Zrób klasę z polami transient typów boolean, double, char, Integer i int[]. Ustaw wszystkie, zapisz, odczytaj i wypisz.', hint: 'false, 0.0, znak o numerze 0 (wypisz go jako liczbę), null i null.', solution: imp(...B) + `static class Sample implements Serializable {
${U}    transient boolean active = true;
    transient double rate = 2.5;
    transient char grade = 'A';
    transient Integer count = 7;
    transient int[] data = {1, 2};
}

` + RW + '\n\n' + main(`Sample s = (Sample) read(write(new Sample()));
System.out.println(s.active + " " + s.rate + " " + (int) s.grade + " " + s.count + " " + s.data); // false 0.0 0 null null`) },
    4: { prompt: 'Pracownik ma imię i pensję 8500 jako double. Poszukaj w bajtach tekstu „8500” dla zwykłego pola i dla transient. Czemu ta próba niczego nie dowodzi?', hint: 'Liczba jest zapisana jako 8 bajtów, a nie jako cyfry, więc tekstu nie będzie w żadnym wypadku. Sprawdź wartość po odczycie.', solution: imp(...B, S) + `static class Normal implements Serializable {
${U}    double salary = 8500;
}

static class Hidden implements Serializable {
${U}    transient double salary = 8500;
}

` + RW + '\n\n' + TXT + '\n\n' + main(`byte[] a = write(new Normal()), b = write(new Hidden());
System.out.println(contains(a, "8500") + " " + contains(b, "8500")); // false false
System.out.println(((Normal) read(a)).salary); // 8500.0 - jednak była w pliku
System.out.println(((Hidden) read(b)).salary); // 0.0`) },
    5: { prompt: 'Punkt ma x, y i transient double distance (odległość od środka układu). Po odczycie policz ją od nowa w metodzie, która robi to dopiero, gdy jest potrzebna.', hint: 'Użyj Double, bo null oznacza „jeszcze nie policzono”. Dla double nie odróżnisz tego od prawdziwego 0.', solution: imp(...B) + `static class Point implements Serializable {
${U}    final double x, y;
    private transient Double distance;

    Point(double x, double y) {
        this.x = x;
        this.y = y;
    }

    double distance() {
        if (distance == null) {
            System.out.println("liczę");
            distance = Math.hypot(x, y);
        }
        return distance;
    }
}

` + RW + '\n\n' + main(`Point point = new Point(3, 4);
System.out.println(point.distance()); // liczę, 5.0
System.out.println(point.distance()); // 5.0
Point loaded = (Point) read(write(point));
System.out.println(loaded.distance()); // liczę, 5.0`) },
    6: { prompt: 'Porównaj trzy pola: static, transient i zwykłe. Zapisz obiekt, zmień wszystkie trzy i odczytaj go. Wyjaśnij każdy wynik.', hint: 'static zostaje takie, jak ustawiono przed chwilą. transient jest puste. Zwykłe wraca z pliku.', solution: imp(...B) + `static class Sample implements Serializable {
${U}    static int shared = 1;
    transient int skipped = 1;
    int saved = 1;
}

` + RW + '\n\n' + main(`Sample sample = new Sample();
byte[] data = write(sample);
Sample.shared = 9;
sample.skipped = 9;
sample.saved = 9;
Sample loaded = (Sample) read(data);
System.out.println(Sample.shared);  // 9 - należy do klasy
System.out.println(loaded.skipped); // 0 - nie było go w danych
System.out.println(loaded.saved);   // 1 - z chwili zapisu`) },
    7: { prompt: 'Gra ma pole transient List<String> history = new ArrayList<>(). Odczytaj ją z bajtów i dodaj ruch. Złap wyjątek i wyjaśnij go.', hint: 'NullPointerException, bo lista po odczycie jest null.', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class Game implements Serializable {
${U}    transient List<String> history = new ArrayList<>();

    void move(String name) {
        history.add(name);
    }
}

` + RW + '\n\n' + main(`Game game = new Game();
game.move("start"); // działa
Game loaded = (Game) read(write(game));
try {
    loaded.move("dalej");
} catch (NullPointerException e) {
    System.out.println("historia jest null"); // odczyt nie wykonuje new ArrayList<>()
}`) },
    8: { prompt: 'Zapisz użytkownika z hasłem w zwykłym polu i użytkownika z hasłem transient. Sprawdź w bajtach, w którym przypadku hasło wyciekło.', hint: 'Tekst jest zapisany znak po znaku, więc wystarczy contains() na bajtach w ISO_8859_1.', solution: imp(...B, S) + `static class BadUser implements Serializable {
${U}    String password = "Sekret123";
}

static class GoodUser implements Serializable {
${U}    transient String password = "Sekret123";
}

` + RW + '\n\n' + TXT + '\n\n' + main(`System.out.println("zwykłe pole: " + contains(write(new BadUser()), "Sekret123"));  // true
System.out.println("transient:   " + contains(write(new GoodUser()), "Sekret123")); // false`, 'IOException') },
    9: { prompt: 'Spróbuj dopisać transient do rekordu, do metody i do zmiennej lokalnej. Które miejsca są dozwolone? W kodzie zostaw jedyne poprawne i sposób na „rekord” z pominiętym polem.', hint: 'transient działa tylko przy polach klasy. Rekord zapisuje wszystkie składniki, więc zrób drugi, bez wrażliwego pola.', solution: imp(...B) + `// record User(String login, transient String password) {}  // nie skompiluje się
// transient void run() {}                                  // nie skompiluje się

record User(String login, String password) {
    // To zapisujemy: rekord bez hasła
    SavedUser toSaved() {
        return new SavedUser(login);
    }
}

record SavedUser(String login) implements Serializable {}

` + RW + '\n\n' + main(`User user = new User("ola", "tajne");
System.out.println(read(write(user.toSaved()))); // SavedUser[login=ola]`) },
    10: { prompt: 'Zapisz bilet z transient String secretCode do pliku tymczasowego i odczytaj. Czy plik działa tak samo jak pamięć?', hint: 'Tak. O pomijaniu pola decyduje ObjectOutputStream, a nie miejsce zapisu.', solution: imp('io.IOException', 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable', 'nio.file.Files', 'nio.file.Path') + `static class Ticket implements Serializable {
${U}    String code = "T-1";
    transient String secretCode = "xyz";
}

` + main(`Path file = Files.createTempFile("zad", ".ser");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    out.writeObject(new Ticket());
}
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
    Ticket loaded = (Ticket) in.readObject();
    System.out.println(loaded.code + " " + loaded.secretCode); // T-1 null
}
Files.delete(file);`) },
    11: { prompt: 'Użytkownik ma transient Instant loadedAt. W readObject() ustaw w nim chwilę odczytu. Sprawdź, że pole nie jest puste.', hint: 'in.defaultReadObject(), a potem loadedAt = Instant.now().', solution: imp(...B, 'time.Instant') + `static class User implements Serializable {
${U}    String name = "ola";
    transient Instant loadedAt;

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        loadedAt = Instant.now();
    }
}

` + RW + '\n\n' + main(`User user = new User();
User loaded = (User) read(write(user));
System.out.println(user.loadedAt);           // null - ten powstał przez new
System.out.println(loaded.loadedAt != null); // true`) },
    12: { prompt: 'Koszyk ma listę cen w groszach i transient int total. Policz sumę w konstruktorze i po odczycie tą samą metodą.', hint: 'Prywatna metoda recompute() wołana z konstruktora i z readObject().', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class Cart implements Serializable {
${U}    private final List<Integer> prices;
    private transient int total;

    Cart(List<Integer> prices) {
        this.prices = new ArrayList<>(prices);
        recompute();
    }

    private void recompute() {
        total = prices.stream().mapToInt(Integer::intValue).sum();
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        recompute();
    }
}

` + RW + '\n\n' + main(`Cart loaded = (Cart) read(write(new Cart(List.of(1000, 2000, 550))));
System.out.println(loaded.total); // 3550`) },
    13: { prompt: 'Klasa trzyma adres i pole Thread worker. Pokaż wyjątek przy zapisie, potem oznacz pole transient i po odczycie utwórz nowy wątek.', hint: 'NotSerializableException: java.lang.Thread. Po odczycie worker jest null, więc utwórz go w metodzie start().', solution: imp(...B, 'io.NotSerializableException') + `static class BadJob implements Serializable {
${U}    String address = "serwer";
    Thread worker = new Thread(() -> {});
}

static class Job implements Serializable {
${U}    String address = "serwer";
    transient Thread worker;

    void start() throws InterruptedException {
        worker = new Thread(() -> System.out.println("łączę z: " + address));
        worker.start();
        worker.join();
    }
}

` + RW + '\n\n' + main(`try {
    write(new BadJob());
} catch (NotSerializableException e) {
    System.out.println("nie da się zapisać: " + e.getMessage()); // java.lang.Thread
}
Job loaded = (Job) read(write(new Job()));
loaded.start(); // łączę z: serwer`, W + ', InterruptedException') },
    14: { prompt: 'Login ma transient String password i metodę toString(), która wypisuje wszystko. Pokaż, że hasła nie ma w bajtach, ale trafia do logu. Popraw toString().', hint: 'transient działa tylko przy zapisie obiektu. W toString() zamiast hasła wypisz gwiazdki.', solution: imp(...B, S) + `static class BadLogin implements Serializable {
${U}    String user = "ola";
    transient String password = "tajne123";

    @Override
    public String toString() {
        return user + "/" + password;
    }
}

static class GoodLogin extends BadLogin {
${U}
    @Override
    public String toString() {
        return user + "/***";
    }
}

` + RW + '\n\n' + TXT + '\n\n' + main(`System.out.println("w bajtach: " + contains(write(new BadLogin()), "tajne123")); // false
System.out.println("LOG " + new BadLogin());  // LOG ola/tajne123 - wyciek
System.out.println("LOG " + new GoodLogin()); // LOG ola/***`, 'IOException') },
    15: { prompt: 'Klucz mapy ma equals() i hashCode() oparte na polu transient. Zapisz mapę, odczytaj i spróbuj znaleźć wartość. Co poszło nie tak?', hint: 'Po odczycie pole jest puste, więc klucz jest „inny”. Do equals() bierz tylko zapisywane pola.', solution: imp(...B, 'util.HashMap', 'util.Map', 'util.Objects') + `static class Key implements Serializable {
${U}    transient String code; // błąd: używane w equals()

    Key(String code) {
        this.code = code;
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Key k && Objects.equals(code, k.code);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(code);
    }
}

` + RW + '\n\n' + main(`Map<Key, String> map = new HashMap<>();
map.put(new Key("A"), "wartość");
System.out.println(map.get(new Key("A")));    // wartość
Map<?, ?> loaded = (Map<?, ?>) read(write(map));
System.out.println(loaded.get(new Key("A"))); // null
System.out.println(loaded.size());            // 1 - wpis jest, ale z pustym kluczem`) },
    16: { prompt: 'Zapisz listę trzech użytkowników z hasłem transient. Po odczycie sprawdź jednym wyrażeniem, że nikt nie ma hasła, a loginy zostały.', hint: 'stream().allMatch(u -> u.password == null).', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class User implements Serializable {
${U}    final String login;
    transient String password;

    User(String login, String password) {
        this.login = login;
        this.password = password;
    }
}

` + RW + '\n\n' + main(`List<User> users = new ArrayList<>(List.of(new User("a", "1"), new User("b", "2"), new User("c", "3")));
@SuppressWarnings("unchecked")
List<User> loaded = (List<User>) read(write(users));
System.out.println(loaded.stream().allMatch(u -> u.password == null)); // true
System.out.println(loaded.stream().map(u -> u.login).toList());        // [a, b, c]`) },
    17: { prompt: 'Pole transient ma być zapisane w innej postaci: temperatura w pamięci jest w °C jako double, a w pliku jako int w dziesiątych stopnia. Napisz writeObject() i readObject().', hint: 'Zapisz po defaultWriteObject(), a odczytaj po defaultReadObject(), w tej samej kolejności.', solution: imp(...B) + `static class Measurement implements Serializable {
${U}    final String place;
    transient double celsius;

    Measurement(String place, double celsius) {
        this.place = place;
        this.celsius = celsius;
    }

    private void writeObject(ObjectOutputStream out) throws IOException {
        out.defaultWriteObject();
        out.writeInt((int) Math.round(celsius * 10));
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        celsius = in.readInt() / 10.0;
    }
}

` + RW + '\n\n' + main(`Measurement loaded = (Measurement) read(write(new Measurement("Gdynia", 21.5)));
System.out.println(loaded.place + " " + loaded.celsius); // Gdynia 21.5`) },
    18: { prompt: 'Porównaj transient int i transient Integer. Po odczycie dodaj do każdego 1. Co się stanie?', hint: 'int ma 0 i dodawanie działa. Integer ma null, więc zamiana na int rzuca NullPointerException.', solution: imp(...B) + `static class Stats implements Serializable {
${U}    transient int raw = 42;
    transient Integer boxed = 42;
}

` + RW + '\n\n' + main(`Stats loaded = (Stats) read(write(new Stats()));
loaded.raw++;
System.out.println(loaded.raw); // 1
try {
    loaded.boxed++;
} catch (NullPointerException e) {
    System.out.println("boxed jest null");
}`) },
    19: { prompt: 'Popraw grę z historią ruchów: po odczycie lista ma być pusta, a nie null. Zrób to tak, żeby pole mogło mieć wartość początkową w jednym miejscu.', hint: 'Metoda init() wołana z konstruktora i z readObject().', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class Game implements Serializable {
${U}    final String player;
    transient List<String> history;

    Game(String player) {
        this.player = player;
        init();
    }

    private void init() {
        history = new ArrayList<>();
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        init();
    }
}

` + RW + '\n\n' + main(`Game game = new Game("Ola");
game.history.add("ruch 1");
Game loaded = (Game) read(write(game));
System.out.println(loaded.history); // []
loaded.history.add("ruch 2");
System.out.println(loaded.player + " " + loaded.history); // Ola [ruch 2]`) },
    20: { prompt: 'Klasa miała pole String note, a w nowej wersji to samo pole jest transient (numer bez zmian). Odczytaj stare dane. Co z wartością note?', hint: 'Udaj nową wersję: w bajtach zamień nazwę UserV1 na UserV2. Wartość z pliku zostanie pominięta.', solution: imp(...B, S) + `static class UserV1 implements Serializable {
${U}    String login = "ola";
    String note = "stara notatka";
}

static class UserV2 implements Serializable {
${U}    String login;
    transient String note;
}

` + RW + '\n\n' + main(`byte[] old = write(new UserV1());
byte[] renamed = new String(old, StandardCharsets.ISO_8859_1).replace("UserV1", "UserV2").getBytes(StandardCharsets.ISO_8859_1);
UserV2 user = (UserV2) read(renamed);
System.out.println(user.login + " " + user.note); // ola null
// Uwaga: w starych plikach notatka nadal jest. Hasła usuniesz z nich dopiero nowym zapisem`) },
    21: { prompt: 'Konto ma listę wpłat i wypłat (long, w groszach) i transient long balance. Zapisz do pliku, odczytaj i sprawdź saldo policzone w readObject(). Czemu nie zapisywać salda?', hint: 'Zapisane saldo mogłoby nie zgadzać się z listą, gdyby ktoś zmienił plik lub kod. Policzone zawsze pasuje.', solution: imp('io.IOException', 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable', 'nio.file.Files', 'nio.file.Path', 'util.ArrayList', 'util.List') + `static class BankAccount implements Serializable {
${U}    private final List<Long> operations;
    private transient long balance;

    BankAccount(List<Long> operations) {
        this.operations = new ArrayList<>(operations);
        balance = sum();
    }

    private long sum() {
        return operations.stream().mapToLong(Long::longValue).sum();
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        balance = sum();
    }
}

` + main(`Path file = Files.createTempFile("zad", ".ser");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    out.writeObject(new BankAccount(List.of(10_000L, -3_000L, 5_000L)));
}
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
    System.out.println(((BankAccount) in.readObject()).balance); // 12000
}
Files.delete(file);`) },
    22: { prompt: 'Zapisz tajne pole zaszyfrowane AES zamiast je pomijać. Klucz ma być poza obiektem, w statycznym polu programu. Sprawdź, że w bajtach nie ma treści, a po odczycie jest.', hint: 'Cipher.getInstance("AES/GCM/NoPadding") i nowy losowy IV (12 bajtów) przy każdym zapisie. Zapisz IV, potem szyfrogram.', solution: imp(...B, S, 'security.GeneralSecurityException', 'security.SecureRandom').trimEnd() + `
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

static SecretKey key; // w prawdziwym programie z bezpiecznego magazynu, nie z pliku obok

static byte[] crypt(int mode, byte[] iv, byte[] data) throws IOException {
    try {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(mode, key, new GCMParameterSpec(128, iv));
        return cipher.doFinal(data);
    } catch (GeneralSecurityException e) {
        throw new IOException("błąd szyfrowania", e);
    }
}

static class Credential implements Serializable {
${U}    final String user;
    transient String secret;

    Credential(String user, String secret) {
        this.user = user;
        this.secret = secret;
    }

    private void writeObject(ObjectOutputStream out) throws IOException {
        out.defaultWriteObject();
        byte[] iv = new byte[12];
        new SecureRandom().nextBytes(iv);
        out.writeObject(iv);
        out.writeObject(crypt(Cipher.ENCRYPT_MODE, iv, secret.getBytes(StandardCharsets.UTF_8)));
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        byte[] iv = (byte[]) in.readObject();
        secret = new String(crypt(Cipher.DECRYPT_MODE, iv, (byte[]) in.readObject()), StandardCharsets.UTF_8);
    }
}

` + RW + '\n\n' + TXT + '\n\n' + main(`KeyGenerator generator = KeyGenerator.getInstance("AES");
generator.init(256);
key = generator.generateKey();
byte[] data = write(new Credential("ola", "tajne123"));
System.out.println(contains(data, "tajne123"));         // false
System.out.println(((Credential) read(data)).secret);   // tajne123`, W + ', GeneralSecurityException') },
    23: { prompt: 'Zapisz listę sesji z polem transient boolean active. Po odczycie wszystkie są nieaktywne. Napisz login(nazwa), która włącza jedną, i wypisz stan.', hint: 'Domyślne false jest tu dokładnie tym, czego chcesz, więc readObject() nie jest potrzebne.', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class Session implements Serializable {
${U}    final String user;
    transient boolean active = true;

    Session(String user) {
        this.user = user;
    }
}

static class Sessions implements Serializable {
${U}    final List<Session> list = new ArrayList<>();

    void login(String user) {
        for (Session session : list) {
            if (session.user.equals(user)) session.active = true;
        }
    }

    List<String> active() {
        return list.stream().filter(s -> s.active).map(s -> s.user).toList();
    }
}

` + RW + '\n\n' + main(`Sessions sessions = new Sessions();
sessions.list.add(new Session("ola"));
sessions.list.add(new Session("jan"));
System.out.println(sessions.active()); // [ola, jan]
Sessions loaded = (Sessions) read(write(sessions));
System.out.println(loaded.active());   // []
loaded.login("jan");
System.out.println(loaded.active());   // [jan]`) },
    24: { prompt: 'Lista ma miejsce na 1000 elementów, a zajęte są 3. Porównaj rozmiar zapisu ArrayList i własnej klasy, która zapisuje całą tablicę. Potem popraw swoją klasę.', hint: 'Pole tablicy transient, a w writeObject() zapisz liczbę i tylko zajęte elementy. Tak robi ArrayList.', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class Naive implements Serializable {
${U}    String[] data = new String[1000];
    int size;
}

static class Compact implements Serializable {
${U}    transient String[] data = new String[1000];
    int size;

    private void writeObject(ObjectOutputStream out) throws IOException {
        out.defaultWriteObject(); // zapisze size
        for (int i = 0; i < size; i++) out.writeObject(data[i]);
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        data = new String[Math.max(size, 10)];
        for (int i = 0; i < size; i++) data[i] = (String) in.readObject();
    }
}

` + RW + '\n\n' + main(`List<String> list = new ArrayList<>(1000);
Naive naive = new Naive();
Compact compact = new Compact();
for (String s : List.of("a", "b", "c")) {
    list.add(s);
    naive.data[naive.size++] = s;
    compact.data[compact.size++] = s;
}
System.out.println("ArrayList: " + write(list).length);
System.out.println("cała tablica: " + write(naive).length); // ponad 1000 bajtów
System.out.println("tylko zajęte: " + write(compact).length);
System.out.println(((Compact) read(write(compact))).data[2]); // c`) },
    25: { prompt: 'Napisz printTransient(przed, po), która przez refleksję wypisuje pola transient i ich wartości w obu obiektach.', hint: 'getDeclaredFields(), Modifier.isTransient(pole.getModifiers()) i pole.setAccessible(true).', solution: imp(...B, 'lang.reflect.Field', 'lang.reflect.Modifier') + `static class User implements Serializable {
${U}    String login = "ola";
    transient String password = "tajne";
    transient int attempts = 3;
}

` + RW + `

static void printTransient(Object before, Object after) throws IllegalAccessException {
    for (Field field : before.getClass().getDeclaredFields()) {
        if (Modifier.isTransient(field.getModifiers())) {
            field.setAccessible(true);
            System.out.println(field.getName() + ": " + field.get(before) + " -> " + field.get(after));
        }
    }
}

` + main(`User user = new User();
printTransient(user, read(write(user)));
// password: tajne -> null
// attempts: 3 -> 0`, W + ', IllegalAccessException') },
    26: { prompt: 'Wpis w pamięci podręcznej ma klucz, wartość i transient long loadedAt (System.nanoTime()). Napisz isFresh(maxMillis). Czemu tego czasu nie wolno zapisywać?', hint: 'nanoTime() ma sens tylko w jednym uruchomieniu programu. Po odczycie ustaw nową wartość w readObject().', solution: imp(...B) + `static class Entry implements Serializable {
${U}    final String key, value;
    private transient long loadedAt = System.nanoTime();

    Entry(String key, String value) {
        this.key = key;
        this.value = value;
    }

    boolean isFresh(long maxMillis) {
        return System.nanoTime() - loadedAt <= maxMillis * 1_000_000;
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        loadedAt = System.nanoTime();
    }
}

` + RW + '\n\n' + main(`Entry loaded = (Entry) read(write(new Entry("pogoda", "słońce")));
System.out.println(loaded.isFresh(60_000)); // true
Thread.sleep(20);
System.out.println(loaded.isFresh(5));      // false`, W + ', InterruptedException') },
    27: { prompt: 'Dokument ma transient List<String> changes. Zapisuj tylko ostatnie 2 zmiany: writeObject() zapisuje ich liczbę i treść, a readObject() odtwarza listę.', hint: 'changes.subList(od, do) i writeUTF() w pętli. Najpierw writeInt() z liczbą, żeby odczyt wiedział, ile czytać.', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class Document implements Serializable {
${U}    String text = "";
    transient List<String> changes = new ArrayList<>();

    void add(String part) {
        text += part;
        changes.add("+" + part);
    }

    private void writeObject(ObjectOutputStream out) throws IOException {
        out.defaultWriteObject();
        List<String> last = changes.subList(Math.max(0, changes.size() - 2), changes.size());
        out.writeInt(last.size());
        for (String change : last) out.writeUTF(change);
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        changes = new ArrayList<>();
        int count = in.readInt();
        for (int i = 0; i < count; i++) changes.add(in.readUTF());
    }
}

` + RW + '\n\n' + main(`Document document = new Document();
for (String part : List.of("a", "b", "c", "d")) document.add(part);
Document loaded = (Document) read(write(document));
System.out.println(loaded.text + " " + loaded.changes); // abcd [+c, +d]`) },
    28: { prompt: 'Kolega „szyfruje” hasło przez odwrócenie tekstu i trzyma je w zwykłym polu. Pokaż, że łatwo je odczytać z bajtów. Zapisz zamiast tego skrót z solą i sprawdzaj hasło.', hint: 'SecretKeyFactory z PBKDF2WithHmacSHA256, losowa sól i dużo powtórzeń. Hasła nie trzeba nigdy odtwarzać, wystarczy porównać skróty.', solution: imp(...B, S, 'security.GeneralSecurityException', 'security.MessageDigest', 'security.SecureRandom').trimEnd() + `
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

static class Reversed implements Serializable {
${U}    String password = new StringBuilder("tajne123").reverse().toString();
}

static class User implements Serializable {
${U}    final byte[] salt = new byte[16];
    final byte[] hash;

    User(String password) throws GeneralSecurityException {
        new SecureRandom().nextBytes(salt);
        hash = hash(password);
    }

    private byte[] hash(String password) throws GeneralSecurityException {
        PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, 100_000, 256);
        return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
    }

    boolean check(String password) throws GeneralSecurityException {
        return MessageDigest.isEqual(hash, hash(password));
    }
}

` + RW + '\n\n' + TXT + '\n\n' + main(`System.out.println(contains(write(new Reversed()), "321enjat")); // true - wystarczy przeczytać od tyłu
byte[] data = write(new User("tajne123"));
System.out.println(contains(data, "tajne123"));   // false
User loaded = (User) read(data);
System.out.println(loaded.check("tajne123") + " " + loaded.check("inne")); // true false`, W + ', GeneralSecurityException') },
    29: { prompt: 'Napisz sprawdzian z wynikiem OK/BŁĄD: transient int daje 0, transient String daje null, static się nie zmienia, readObject() ustawia listę, a stała transient final int x = 10 zostaje 10.', hint: 'Ostatni przypadek zaskakuje: kompilator wstawia 10 wprost w miejsce użycia takiej stałej, więc puste pole nie ma znaczenia.', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class Sample implements Serializable {
${U}    static int shared = 1;
    transient int number = 5;
    transient String text = "a";
    transient final int constant = 10;
    transient List<String> list = new ArrayList<>();

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        list = new ArrayList<>();
    }
}

` + RW + `

static void check(String name, boolean ok) {
    System.out.println((ok ? "OK    " : "BŁĄD  ") + name);
}

` + main(`byte[] data = write(new Sample());
Sample.shared = 7;
Sample loaded = (Sample) read(data);
check("int to 0", loaded.number == 0);
check("String to null", loaded.text == null);
check("static bez zmian", Sample.shared == 7);
check("lista z readObject()", loaded.list != null && loaded.list.isEmpty());
check("stała nadal 10", loaded.constant == 10); // kompilator wstawił tu po prostu 10`) },
    30: { prompt: 'Napisz audit(Klasa.class), która ostrzega o polach o nazwie z „password”, „token” lub „secret”, które nie są ani transient, ani static, w klasach Serializable.', hint: 'Porównuj nazwę zamienioną na małe litery. Taki sprawdzian można uruchamiać jako test dla wszystkich klas projektu.', solution: imp('io.Serializable', 'lang.reflect.Field', 'lang.reflect.Modifier', 'util.List', 'util.Locale') + `static class User implements Serializable {
    static final String PASSWORD_RULE = "min. 12 znaków";
    String login;
    String userPassword;
    transient String apiToken;
}

static class NotSaved {
    String password;
}

static List<String> audit(Class<?> type) {
    if (!Serializable.class.isAssignableFrom(type)) return List.of();
    return List.of(type.getDeclaredFields()).stream()
            .filter(f -> !Modifier.isTransient(f.getModifiers()) && !Modifier.isStatic(f.getModifiers()))
            .map(Field::getName)
            .filter(name -> List.of("password", "token", "secret").stream()
                    .anyMatch(name.toLowerCase(Locale.ROOT)::contains))
            .toList();
}

` + main(`System.out.println(audit(User.class));     // [userPassword]
System.out.println(audit(NotSaved.class)); // []`, '') },
  },
  quiz: {
    1: Q('C', 'Co robi transient przy polu?', ['Szyfruje pole w pliku', 'Ukrywa pole przed innymi klasami', 'Pomija pole przy zapisie obiektu', 'Zabrania zmieniać pole'], 'Dotyczy tylko serializacji. W działającym programie pole zachowuje się zwyczajnie.'),
    2: Q('B', 'Gdzie można napisać transient?', ['Przy klasie', 'Przy polu klasy', 'Przy metodzie', 'Przy zmiennej lokalnej'], 'W pozostałych miejscach kod się nie skompiluje. Tylko pola obiektu są zapisywane.'),
    3: Q('A', 'Czy static transient int x ma sens?', ['Nie, pól static i tak się nie zapisuje', 'Tak, inaczej trafi do pliku', 'Nie, kod się nie skompiluje', 'Tak, przyspiesza zapis'], 'Pole static należy do klasy, a zapisywany jest obiekt. Kompilator na to pozwala, ale to zbędne słowo.'),
    4: Q('C', 'Które pole najlepiej oznaczyć transient?', ['Imię klienta', 'Numer zamówienia', 'Token logowania', 'Datę zakupu'], 'Kto otworzy plik z tokenem, może zalogować się jako ktoś inny. Pozostałe dane są potrzebne po odczycie.'),
    5: Q('D', 'Czemu pole Thread oznacza się transient?', ['Bo jest za duże', 'Bo jest tajne', 'Bo wątek ma nazwę', 'Bo Thread nie jest Serializable'], 'Bez tego zapis całego obiektu rzuci NotSerializableException.'),
    6: Q('D', 'Koszyk ma listę cen i sumę. Czemu suma może być transient?', ['Bo jest liczbą', 'Bo suma jest tajna', 'Bo lista zajmuje więcej miejsca', 'Bo można ją policzyć z cen'], 'Policzona po odczycie na pewno będzie zgodna z listą.'),
    7: Q('C', 'Pole „czy użytkownik jest teraz połączony”. Czy warto je zapisać?', ['Tak, zawsze', 'Tak, ale jako tekst', 'Nie, po ponownym starcie nie będzie prawdziwe', 'Nie, bo boolean się nie zapisuje'], 'Pominięte pole da false, czyli dokładnie to, co trzeba.'),
    8: Q('C', 'Klasa bez Serializable ma pole transient. Co się stanie?', ['Kod się nie skompiluje', 'Klasa sama stanie się Serializable przy zapisie', 'Nic, słowo nie ma tu wpływu na zapis', 'Pole będzie zawsze null'], 'Obiektów takiej klasy i tak nie zapiszesz przez ObjectOutputStream.'),
    9: Q('B', 'transient final List<String> tags = new ArrayList<>(). Jaki jest kłopot po odczycie?', ['Nie skompiluje się', 'Zostanie null i nie da się tego naprawić', 'Lista będzie zawierać stare elementy', 'Listy nie można wypisać'], 'W readObject() nie wolno przypisać pola final. Usuń słowo final.'),
    10: Q('B', 'Czy zapis obiektu zmienia pole transient w oryginale?', ['Tak, po zapisie ustawia w nim null', 'Nie, oryginał zostaje bez zmian', 'Tak, blokuje je', 'Nie, ale usuwa je z klasy'], 'Puste jest dopiero w nowym obiekcie, który powstał przy odczycie.'),
    11: Q('B', 'transient String name = "Ola". Co będzie po odczycie?', ['"Ola"', 'null', '""', 'Wyjątek'], 'Wartość przy polu jest wpisywana tylko przy new, a odczyt go nie używa.'),
    12: Q('D', 'Co wypisze:', ['5', '100', 'null', '0'], 'Pole jest pominięte, a wartość 5 działa tylko przy new. Zostaje domyślne 0.', M('class Page implements Serializable {\n    transient int views = 5;\n}', 'Page p = new Page();\np.views = 100;\nPage q = (Page) read(write(p));\nSystem.out.println(q.views);')),
    13: Q('B', 'transient double rate po odczycie. Jaka wartość?', ['null', '0.0', 'NaN', '1.0'], 'Typy proste nie mogą być null. Dla liczb domyślną wartością jest zero.'),
    14: Q('B', 'transient boolean active = true. Co będzie po odczycie?', ['true', 'false', 'null', 'Wyjątek'], 'Domyślna wartość boolean to false, bez względu na to, co wpisano przy polu.'),
    15: Q('C', 'Co wypisze:', ['0 0', 'null null', '0 null', '7 7'], 'int to typ prosty, więc 0. Integer to obiekt, więc null.', M('class A implements Serializable {\n    transient int a = 7;\n    transient Integer b = 7;\n}', 'A x = (A) read(write(new A()));\nSystem.out.println(x.a + " " + x.b);')),
    16: Q('C', 'Czemu konstruktor nie ustawi pola transient przy odczycie?', ['Bo jest prywatny', 'Bo działa za wolno', 'Bo dla tej klasy nie jest wywoływany', 'Bo nie widzi pola'], 'Java tworzy obiekt z pominięciem konstruktora klasy Serializable.'),
    17: Q('B', 'Po odczycie history.add("x") rzuca NullPointerException. Co jest przyczyną?', ['"x" jest null', 'Pole history jest transient', 'Lista jest pełna', 'Plik był pusty'], 'Lista utworzona przy polu istnieje tylko w obiektach z new. Utwórz ją też w readObject().'),
    18: Q('A', 'transient char grade po odczycie. Co w nim jest?', ['Znak o numerze 0', 'Spacja', 'Litera A, czyli pierwsza', 'null'], 'To nie spacja, ta ma numer 32. Na ekranie zwykle nic nie zobaczysz.'),
    19: Q('B', 'transient int[] data = {1, 2}. Co będzie po odczycie?', ['Pusta tablica', 'null', 'Tablica z zerami', '{1, 2}'], 'Tablica jest obiektem, więc pole dostaje null, a data.length rzuci wyjątek.'),
    20: Q('B', 'Stan konta 0 po odczycie. Skąd wiedzieć, czy to prawdziwe zero, czy puste pole transient?', ['Z nazwy pola', 'Z samego long się nie da', 'Z rozmiaru pliku', 'Z typu wyjątku'], 'Policz wartość w readObject() albo użyj Long, w którym puste pole to null.'),
    21: Q('A', 'Hasło w zwykłym polu, obiekt zapisany do pliku. Kto może je poznać?', ['Każdy, kto może otworzyć plik', 'Tylko ten sam program', 'Tylko administrator', 'Nikt, plik jest zapisany binarnie'], 'Tekst jest zapisany znak po znaku. Widać go nawet w notatniku.'),
    22: Q('B', 'Jak sprawdzić, czy hasło nie trafiło do zapisu?', ['Sprawdzić rozmiar pliku', 'Poszukać go w bajtach', 'Wypisać obiekt', 'Uruchomić program dwa razy'], 'Zamień bajty na tekst w ISO_8859_1 i użyj contains().'),
    23: Q('D', 'Szukasz w bajtach pensji 8500 zapisanej jako double i jej nie znajdujesz. Co to znaczy?', ['Pole jest na pewno transient', 'Pole ma null', 'Plik jest zaszyfrowany', 'Nic, liczby nie są zapisane jako cyfry'], 'Zajmuje 8 bajtów w postaci dwójkowej. Sprawdź wartość po odczycie obiektu.'),
    24: Q('C', 'Dodajesz do klasy Serializable pole apiKey. Co zrobić?', ['Nadać mu krótką nazwę', 'Nic, dopóki nikt nie zapisuje obiektów', 'Od razu oznaczyć je transient', 'Zamienić na static'], 'Ktoś inny może później zapisać ten obiekt, np. w sesji serwera, i nie zauważy klucza.'),
    25: Q('B', 'Hasło jest transient. Czy w bazie danych też go nie będzie?', ['Nie będzie, transient działa wszędzie', 'To zależy od biblioteki, sprawdź jej zasady', 'Będzie zaszyfrowane', 'Nie będzie, bo pole jest puste'], 'JPA pomija takie pole, ale zwykłe zapytanie SQL z user.password wyśle je normalnie.'),
    26: Q('B', 'Pole transient String password i program działa. Czy da się odczytać hasło z obiektu?', ['Nie, jest ukryte', 'Tak, w pamięci ma swoją wartość', 'Nie, jest null', 'Tak, ale tylko raz'], 'Puste będzie dopiero w obiekcie odczytanym z pliku.'),
    27: Q('C', 'toString() wypisuje hasło, a pole jest transient. Co pojawi się w logu?', ['null', 'Gwiazdki', 'Hasło', 'Pusty tekst'], 'transient działa tylko przy zapisie obiektu. W toString() pomiń takie pole.'),
    28: Q('D', 'Rekord User(login, password) ma wypisywać się do logu. Na co uważać?', ['Rekordu nie da się wypisać do logu', 'Trzeba dodać transient', 'Wypisze tylko login', 'Gotowe toString() pokaże hasło'], 'Napisz własne toString() bez hasła. Do rekordu transient się nie dopisze.'),
    29: Q('D', 'Obiekt trafia przez sieć do innego programu w Javie. Czy transient działa?', ['Nie, tylko przy plikach', 'Nie, sieć wysyła wszystko', 'Tak, ale tylko dla tekstu', 'Tak, pole zostanie pominięte'], 'Liczy się serializacja, a nie miejsce, do którego idą bajty.'),
    30: Q('C', 'Hasło usunięto z nowych zapisów przez transient. Co ze starymi plikami?', ['Hasło samo z nich zniknie', 'Nie da się ich otworzyć', 'Hasło nadal w nich jest', 'Hasło zostanie zaszyfrowane'], 'Zmiana klasy nie zmienia plików. Trzeba je zapisać od nowa lub usunąć, a hasło zmienić.'),
    31: Q('A', 'Gdzie ustawić pole transient po odczycie?', ['W prywatnej metodzie readObject()', 'W konstruktorze bez argumentów', 'W bloku static', 'W metodzie toString()'], 'Java wywołuje ją sama w trakcie odczytu.'),
    32: Q('D', 'Od czego zacząć metodę readObject()?', ['Od super.readObject()', 'Od new ArrayList<>()', 'Od in.close()', 'Od in.defaultReadObject()'], 'Wczytuje zwykłe pola. Dopiero potem można z nich coś policzyć.'),
    33: Q('D', 'Napisałeś readObject(), ale nic się nie dzieje. Co jest prawdopodobne?', ['Trzeba wywołać ją w main', 'Plik jest za mały', 'Klasa ma za dużo pól', 'Metoda nie jest private'], 'Musi być private, zwracać void i mieć jeden parametr ObjectInputStream. Inną Java pomija.'),
    34: Q('C', 'Co wypisze:', ['null', 'wyjątek', '[]', '[a]'], 'readObject() tworzy nową, pustą listę. Element a nie był zapisany.', M('class A implements Serializable {\n    transient List<String> list = new ArrayList<>();\n\n    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {\n        in.defaultReadObject();\n        list = new ArrayList<>();\n    }\n}', 'A x = new A();\nx.list.add("a");\nSystem.out.println(((A) read(write(x))).list);')),
    35: Q('A', 'Pole transient boolean active ma po odczycie być false. Czy pisać readObject()?', ['Nie, false będzie i tak', 'Tak, inaczej będzie null', 'Tak, inaczej zostanie true', 'Nie, bo boolean jest zapisywany'], 'Metoda jest potrzebna, gdy wartość domyślna nie wystarcza.'),
    36: Q('D', 'total = sum(prices) stoi przed in.defaultReadObject(). Co się stanie?', ['Suma będzie dobra', 'Kod się nie skompiluje', 'Suma będzie podwójna', 'NullPointerException, bo prices jeszcze nie ma'], 'Zwykłe pola wczytuje dopiero defaultReadObject(). Licz po nim.'),
    37: Q('B', 'W którym miejscu powtórzy się kod, gdy pole trzeba ustawić i przy new, i przy odczycie?', ['W main i w toString()', 'W konstruktorze i w readObject()', 'W dwóch konstruktorach', 'Nigdzie, Java robi to sama'], 'Wydziel wspólną metodę, np. init(), i wywołaj ją w obu miejscach.'),
    38: Q('D', 'Wartość pola liczysz dopiero przy pierwszym użyciu: if (x == null) x = policz(). Co po odczycie?', ['Zawsze będzie null', 'Będzie stara wartość', 'Trzeba napisać readObject()', 'Policzy się sama, gdy będzie potrzebna'], 'Puste pole i „jeszcze nie policzone” to ten sam stan. Pole musi być typu obiektowego.'),
    39: Q('D', 'Chcesz zapisać pole transient, ale zaszyfrowane. Gdzie to zrobić?', ['W getterze', 'W serialVersionUID', 'W konstruktorze', 'W prywatnej metodzie writeObject()'], 'Najpierw out.defaultWriteObject(), potem dopisz zaszyfrowane bajty. Odczyt napisz w readObject().'),
    40: Q('D', 'writeObject() dopisuje imię, a potem wiek. W jakiej kolejności czyta readObject()?', ['Wiek, potem imię', 'Dowolnej', 'Alfabetycznej', 'Imię, potem wiek'], 'Strumień nie zna nazw dopisanych wartości. Pomyłka da wyjątek albo bzdury.'),
    41: Q('B', 'Dodajesz do klasy nowe pole transient, numer wersji jest stały. Czy stare pliki się odczytają?', ['Nie, bo zmieniła się klasa', 'Tak, pola i tak nie ma w pliku', 'Tak, ale bez pozostałych pól', 'Nie, trzeba zmienić numer'], 'Po odczycie nowe pole będzie puste, jak zawsze.'),
    42: Q('C', 'Klasa nie ma wpisanego serialVersionUID, a ty dopisujesz transient do pola. Co ze starymi plikami?', ['Nic', 'Pole zostanie w nich zaszyfrowane', 'Mogą przestać się czytać', 'Skrócą się'], 'Zmiana pola zmienia wyliczony numer. Najpierw wpisz numer na stałe.'),
    43: Q('A', 'Stare pliki mają pole note, a teraz jest ono transient. Numer jest stały. Co przy odczycie?', ['Wartość z pliku zostanie pominięta', 'Wartość się wczyta', 'InvalidClassException', 'Plik zostanie poprawiony'], 'Dla odczytu to tak, jakby pola już nie było.'),
    44: Q('C', 'Po odczycie trzeba połączyć się z serwerem. Czy robić to w readObject()?', ['Tak, zawsze', 'Tak, bo tam jest najszybciej', 'Lepiej w osobnej metodzie, np. connect()', 'Nie, w konstruktorze'], 'Awaria sieci zepsułaby sam odczyt danych. Połącz się wtedy, gdy jest to potrzebne.'),
    45: Q('D', 'Historia zmian jest za duża na zapis, ale potrzebna jest jej długość. Co zrobić?', ['Zapisać całość', 'Nie zapisywać nic', 'Policzyć ją przy odczycie', 'Zapisać samą liczbę'], 'Zwykłe pole int albo out.writeInt() w writeObject(). Po odczycie nie byłoby z czego jej policzyć.'),
    46: Q('A', 'Kolega „szyfruje” hasło, odwracając tekst. Czy to wystarczy?', ['Nie, każdy odczyta je od tyłu', 'Tak, tekst jest inny', 'Tak, jeśli hasło jest długie', 'Nie, trzeba odwrócić dwa razy'], 'To samo dotyczy XOR i Base64. Do szyfrowania użyj AES z klasy Cipher.'),
    47: Q('C', 'Program ma sprawdzać hasło po odczycie z pliku. Co zapisać?', ['Hasło w zwykłym polu', 'Hasło w Base64', 'Skrót hasła z solą', 'Pierwszą literę hasła'], 'Do sprawdzenia wystarczy porównać skróty. Samego hasła nie trzeba nigdzie przechowywać.'),
    48: Q('A', 'Jak wyłapać pola z hasłami bez transient w całym projekcie?', ['Testem, który przegląda pola klas', 'Uruchamiając program i czytając log', 'Licząc klasy', 'Sprawdzając rozmiar plików'], 'Refleksja pokaże nazwę i modyfikatory każdego pola.'),
    49: Q('C', 'Klucz do szyfrowania leży w tym samym pliku co zaszyfrowane dane. Czy to bezpieczne?', ['Tak, dane są zaszyfrowane', 'Tak, jeśli klucz jest długi', 'Nie, kto ma plik, ma też klucz', 'Nie, bo plik będzie większy'], 'Klucz trzymaj osobno, np. w magazynie sekretów lub zmiennej środowiskowej.'),
    50: Q('D', 'Czy można połączyć transient z serialVersionUID?', ['Nie, wykluczają się', 'Tak, ale numer musi być transient', 'Nie, numer zastępuje transient', 'Tak, robią zupełnie różne rzeczy'], 'Numer pilnuje wersji klasy, a transient mówi, które pola pominąć.'),
    51: Q('B', 'Lista 100 użytkowników z polem transient password. Ilu po odczycie ma hasło?', ['100', '0', '1', 'Zależy od listy'], 'Słowo jest częścią klasy, więc działa dla każdego jej obiektu.'),
    52: Q('B', 'Zamówienie ma zwykłe pole client, a w kliencie jest transient pin. Co z PIN-em przy zapisie zamówienia?', ['Zapisze się', 'Zostanie pominięty', 'Będzie wyjątek', 'Zapisze się, bo client jest zwykłe'], 'Zapis przechodzi przez wszystkie obiekty i w każdym pilnuje pól transient.'),
    53: Q('B', 'transient List<Item> items. Co zostanie pominięte?', ['Tylko nazwa listy', 'Cała lista z elementami', 'Tylko puste miejsca w liście', 'Tylko pierwszy element'], 'Elementy trafią do pliku tylko wtedy, gdy prowadzi do nich inne, zwykłe pole.'),
    54: Q('C', 'Co wypisze:', ['0', '[]', 'null', 'wyjątek'], 'Klasa nie ma readObject(), więc nikt nie utworzył listy. Samo wypisanie null jest bezpieczne.', M('class A implements Serializable {\n    transient List<String> list = new ArrayList<>();\n}', 'A x = (A) read(write(new A()));\nSystem.out.println(x.list);')),
    55: Q('A', 'Test tworzy obiekt przez new i lista działa. Czemu błąd z null wyszedł dopiero u użytkownika?', ['Test nie zapisał i nie odczytał obiektu', 'Użytkownik ma starszą Javę', 'Lista była za długa', 'Test był za szybki'], 'Dodaj test, który zapisuje obiekt, odczytuje go i wywołuje jego metody.'),
    56: Q('B', 'Pole jest pamięcią podręczną: transient Map<String, String> cache. Jakie będzie po odczycie?', ['Puste, ale gotowe do użycia', 'null', 'Z tymi samymi wpisami', 'Tylko do odczytu'], 'Utwórz mapę w readObject() albo przy pierwszym użyciu.'),
    57: Q('A', 'Czemu ArrayList trzyma swoją tablicę w polu transient?', ['Zapisuje tylko zajęte miejsca', 'Tablic nie da się zapisać do pliku', 'Elementy są tajne', 'Tablica jest static'], 'Tablica zwykle ma zapas. ArrayList ma własne writeObject(), które zapisuje same elementy.'),
    58: Q('C', 'Chcesz pominąć całą klasę Connection przy zapisie. Co zrobić?', ['transient class Connection', 'Dodać Serializable', 'transient przy każdym polu tego typu', 'Usunąć jej metody'], 'Klasy nie da się tak oznaczyć. Pomija się pole w klasie, którą zapisujesz.'),
    59: Q('D', 'Klasa ma 10 pól, 3 są transient. Ile trafi do pliku?', ['10', '3', '0', '7'], 'Zakładamy, że żadne nie jest static, bo takie też są pomijane.'),
    60: Q('B', 'Rodzic ma transient int x = 5 i jest Serializable. Zapisujesz obiekt klasy pochodnej. Co z x po odczycie?', ['5', '0', 'null', 'Kod się nie skompiluje'], 'Pola rodzica podlegają tym samym zasadom. Jego konstruktor też nie jest wywołany.'),
    61: Q('C', 'Którą klasą odczytasz przez refleksję cechy pola?', ['FieldReader', 'Serializable', 'java.lang.reflect.Field', 'ObjectStream'], 'Metoda getModifiers() zwraca liczbę, w której zapisane są static, final, transient itd.'),
    62: Q('D', 'Masz Field f. Jak sprawdzić, czy pole jest transient?', ['f.isTransient()', 'f == transient', 'f.getName().contains("transient")', 'Modifier.isTransient(f.getModifiers())'], 'Klasa Modifier ma podobne metody dla static, final i innych.'),
    63: Q('C', 'Audyt zgłasza stałą static final String PASSWORD_RULE jako niezabezpieczoną. Co poprawić?', ['Dodać jej transient', 'Zmienić jej nazwę', 'Pominąć w audycie pola static', 'Usunąć stałą'], 'Takie pola nie są zapisywane, więc alarm jest fałszywy.'),
    64: Q('A', 'getDeclaredFields() czy getFields() do sprawdzania pól prywatnych?', ['getDeclaredFields()', 'getFields()', 'Obojętnie', 'Żadna'], 'Druga zwraca tylko publiczne. Pierwsza nie pokazuje za to pól rodzica.'),
    65: Q('B', 'field.get(obiekt) dla prywatnego pola rzuca IllegalAccessException. Czego brakuje?', ['transient', 'field.setAccessible(true)', 'serialVersionUID', 'Rzutowania'], 'Trzeba wprost poprosić o dostęp. Klas z JDK zwykle i tak nie otworzysz.'),
    66: Q('A', 'Czy do sprawdzenia, które pola są transient, potrzebny jest obiekt?', ['Nie, wystarczy klasa', 'Tak, zapisany w pliku', 'Tak, utworzony przez new', 'Nie, wystarczy nazwa pola'], 'Np. User.class.getDeclaredFields(). Obiekt jest potrzebny dopiero do odczytania wartości.'),
    67: Q('D', 'Test porównuje oryginał z odczytanym obiektem przez equals() i zawodzi. Pole transient jest w equals(). Co poprawić?', ['Usunąć test', 'Porównać przez ==', 'Zapisać i odczytać obiekt dwa razy', 'Usunąć to pole z equals()'], 'Po odczycie jest puste, więc obiekty wyglądają na różne. equals() i hashCode() opieraj na zapisywanych polach.'),
    68: Q('B', 'Obiekt jest kluczem w HashMap, a hashCode() używa pola transient. Co po odczycie mapy?', ['Wszystko działa', 'Nie znajdziesz wpisu pod tym kluczem', 'Mapa będzie pusta', 'Mapa się nie odczyta'], 'Klucz ma już puste pole, więc nie jest równy temu, którego szukasz.'),
    69: Q('D', 'Dopisujesz transient do pola address i nic więcej. O czym zapomniano, jeśli adres był potrzebny?', ['O nowej nazwie', 'O pliku', 'O import', 'Że po odczycie adres zniknie'], 'Zanim oznaczysz pole, sprawdź, czy tej wartości nie potrzebujesz po odczycie.'),
    70: Q('A', 'NotSerializableException: com.app.Logger. Pole logger jest potrzebne w obiekcie. Co zrobić?', ['Zrobić z niego static final', 'Zapisać logger do osobnego pliku', 'Usunąć logowanie', 'Złapać wyjątek i go pominąć'], 'Pole static nie jest zapisywane i zawsze ma wartość. Z transient po odczycie byłby null.'),
    71: Q('A', 'Które sprawdzenie pokaże, że transient działa?', ['Zapisać, odczytać i porównać pole', 'Wypisać pole tuż przed zapisem obiektu', 'Skompilować klasę', 'Zmienić pole dwa razy'], 'Skutek widać dopiero w nowym obiekcie.'),
    72: Q('A', 'Usuwasz słowo transient przy haśle, a wszystkie testy przechodzą. Czego brakuje?', ['Testu, który szuka hasła w bajtach', 'Większej liczby pól', 'Pliku z hasłem', 'Klasy Main'], 'Test powinien zawieść, gdy ktoś przypadkiem cofnie zabezpieczenie.'),
    73: Q('A', 'Zapis obiektu trwa długo, bo zawiera podgląd zdjęcia 20 MB. Zdjęcie jest też na dysku. Co zrobić?', ['Podgląd transient, zapisać ścieżkę', 'Zapisywać podgląd dwa razy', 'Usunąć zdjęcie z dysku', 'Zmienić podgląd na static'], 'Podgląd wczytasz z pliku, gdy będzie potrzebny.'),
    74: Q('D', 'Węzeł drzewa ma pole transient parent. Co zrobić po odczycie, żeby parent znów działał?', ['Nic, wróci sam', 'Zapisać drzewo dwa razy', 'Dodać static', 'Ustawić go dzieciom w readObject()'], 'Rodzic zna swoje dzieci i może wpisać im siebie. Można też nie używać transient, bo Java radzi sobie z cyklem.'),
    75: Q('C', 'Kto powinien zdecydować, czy pole numer PESEL trafi do pliku?', ['Kompilator', 'Edytor kodu', 'Człowiek, który zna wymagania', 'Java przy zapisie'], 'Żadne narzędzie nie wie, czy dane są potrzebne i czy wolno je przechowywać.'),
    76: Q('B', 'Wynik obliczeń, które trwają godzinę. transient czy zwykłe pole?', ['transient, bo da się je policzyć', 'Zwykłe, bo szkoda liczyć od nowa', 'static', 'Obojętnie'], '„Da się policzyć” to za mało. Liczy się też koszt.'),
    77: Q('C', 'Kurs waluty pobrany o 10:00. Obiekt odczytasz jutro. Co z tym polem?', ['Zapisać i używać dalej', 'Zapisać jako tekst', 'Pominąć i pobrać aktualny', 'Dodać do serialVersionUID'], 'Stary kurs wyglądałby na aktualny. Jeśli jest potrzebny do historii, zapisz go razem z datą.'),
    78: Q('B', 'Czas w System.nanoTime() zapisany do pliku i odczytany jutro. Co z nim nie tak?', ['Jest za długi', 'Ma sens tylko w tym samym uruchomieniu', 'Jest w sekundach', 'Nie mieści się w long'], 'Liczy od przypadkowego punktu. Do zapisu użyj Instant.'),
    79: Q('D', 'Pole jest transient, ale nie wiadomo dlaczego. Co ułatwi pracę następnym osobom?', ['Usunięcie słowa', 'Krótsza nazwa', 'Dodanie final', 'Krótki komentarz z powodem'], 'Np. „liczone w readObject()”. Inaczej ktoś usunie słowo, bo wygląda na zbędne.'),
    80: Q('A', 'O co zapytać, zanim oznaczysz pole transient?', ['Co się stanie, gdy po odczycie będzie puste', 'Czy nazwa jest krótka', 'Ile klasa ma metod', 'Czy pole jest prywatne'], 'Jeśli strata boli i nie ma jak odtworzyć wartości, pole musi być zapisane.'),
    81: Q('A', 'Co wypisze:', ['ola null', 'null null', 'ola tajne', 'wyjątek'], 'Login jest zwykłym polem i wraca z zapisu. Hasło zostało pominięte.', M('class User implements Serializable {\n    String login = "ola";\n    transient String password = "tajne";\n}', 'User u = (User) read(write(new User()));\nSystem.out.println(u.login + " " + u.password);')),
    82: Q('A', 'Które pole NIE powinno być transient?', ['Treść notatki użytkownika', 'Otwarte połączenie z bazą', 'Hasło wpisane przed chwilą', 'Suma liczona z listy'], 'Notatki nie ma nigdzie indziej, więc po odczycie przepadłaby na zawsze.'),
    83: Q('C', 'Zapisujesz obiekt biblioteką Gson do JSON. Co z polem transient?', ['Zapisze się z wartością null', 'Będzie wyjątek', 'Domyślnie zostanie pominięte', 'Zapisze się zaszyfrowane'], 'Gson korzysta z tego słowa. Inne biblioteki mogą działać inaczej, więc to sprawdź.'),
    84: Q('A', 'W Jacksonie pole password jest transient, ale klasa ma getPassword(). Co może się stać?', ['Hasło trafi do JSON przez getter', 'Jackson rzuci wyjątek', 'Hasło na pewno będzie pominięte', 'JSON będzie pusty'], 'Jackson patrzy na gettery. Użyj @JsonIgnore i sprawdź wynik testem.'),
    85: Q('B', 'Klasa implementuje Externalizable i ma pole transient. Kto decyduje, czy się zapisze?', ['Słowo transient', 'Twój kod w writeExternal()', 'Kompilator', 'Konstruktor'], 'Sam wypisujesz tam pola, więc transient nic nie zmienia.'),
    86: Q('B', 'Czy transient chroni pole przed zmianą z innego wątku?', ['Tak, po to powstało', 'Nie, to nie ma związku z wątkami', 'Tak, razem ze static', 'Nie, ale spowalnia zmianę'], 'O widoczność między wątkami dba volatile. Nazwy łatwo pomylić.'),
    87: Q('C', 'Które trzy słowa opisują typowe pola transient?', ['Imię, nazwisko, adres', 'Tytuł, autor, rok', 'Hasło, wątek, policzona suma', 'Numer, data, kwota'], 'Tajne, niemożliwe do zapisania i łatwe do odtworzenia. Reszta to dane, które chcesz zachować.'),
    88: Q('C', 'Zamieniasz klasę z polem transient na rekord. Co z tym polem?', ['Rekord je pominie', 'Zmieni się w static', 'Trzeba je usunąć ze składników rekordu', 'Nic, składnik też może być transient'], 'Rekord zapisuje wszystkie składniki i nie przyjmuje transient. Wynik można liczyć w metodzie.'),
    89: Q('A', 'Sprawdzasz kod: transient int total, a readObject() nie ma. Kiedy to jest w porządku?', ['Gdy total liczy się przy każdym użyciu', 'Zawsze', 'Gdy total jest prywatne', 'Gdy lista jest krótka'], 'Inaczej po odczycie program pokaże sumę 0.'),
    90: Q('A', 'Zapis się udał, ale po odczycie suma koszyka to 0. Gdzie szukać błędu?', ['W polu transient bez obliczenia po odczycie', 'W nazwie pliku', 'W kodowaniu znaków', 'W rozmiarze listy'], 'Produkty wróciły, a sumy nikt nie policzył. Zrób to w readObject().'),
    91: Q('D', 'Dwa obiekty różnią się tylko polem transient, a equals() go używa. Co zwróci equals() w działającym programie?', ['true, bo pole jest pomijane', 'Wyjątek', 'null', 'false, bo transient nie wpływa na equals()'], 'Dopóki nie ma zapisu i odczytu, to zwykłe pole. Rozbieżność pojawi się dopiero po odczycie.'),
    92: Q('A', 'Czy włączać pole transient do equals() i hashCode()?', ['Raczej nie, po odczycie będzie inne', 'Tak, to obowiązkowe dla każdego pola', 'Tak, ale tylko do hashCode()', 'Nie, kod się nie skompiluje'], 'Odczytany obiekt nie byłby równy oryginałowi, mimo tych samych danych.'),
    93: Q('D', 'writeObject() wywołuje out.writeUTF(token), a token bywa null. Co się stanie?', ['Zapisze się pusty tekst', 'Zapisze się słowo null', 'Pole zostanie pominięte', 'NullPointerException'], 'Użyj out.writeObject(token), które przyjmuje null, albo zapisz najpierw informację, czy jest.'),
    94: Q('A', 'Pole Optional<String> nick w klasie Serializable. Co z zapisem?', ['Nie uda się, Optional nie jest Serializable', 'Uda się, jeśli nick jest pusty', 'Uda się zawsze', 'Nick zapisze się jako tekst'], 'Trzymaj zwykły String, a Optional zwracaj z metody. transient zgubiłby wartość.'),
    95: Q('D', 'Co wypisze:', ['0', 'null', 'wyjątek', '10'], 'To stała: kompilator wstawia 10 wprost w miejsce użycia. Zwykłe pole final ustawione w konstruktorze miałoby 0.', M('class A implements Serializable {\n    transient final int x = 10;\n}', 'A a = (A) read(write(new A()));\nSystem.out.println(a.x);')),
    96: Q('C', 'writeObject() dopisuje token, ale nie napisano readObject(). Jaki będzie token po odczycie?', ['Zapisany', 'Pusty tekst', 'null', 'Kod się nie skompiluje'], 'Dopisane dane zostaną pominięte, bo nikt ich nie czyta. Te metody pisz parami.'),
    97: Q('C', 'Czy transient przyspiesza zwykłe działanie programu?', ['Tak, pole jest mniejsze', 'Tak, pole jest w rejestrze', 'Nie, zmienia tylko zapis obiektu', 'Nie, spowalnia odczyt pola'], 'Szybszy i krótszy może być sam zapis, bo danych jest mniej.'),
    98: Q('D', 'javac -Xlint:serial ostrzega o polu typu Object w klasie Serializable. Co robi to ostrzeżenie?', ['Blokuje kompilację', 'Dopisuje transient', 'Usuwa pole', 'Mówi, że zapis może się nie udać'], 'Object nie jest Serializable. Zmień typ albo oznacz pole transient.'),
    99: Q('D', 'Kasujesz plik po odczycie, a hasło i tak wyciekło. Którędy najpewniej, jeśli pole jest transient?', ['Przez serialVersionUID', 'Przez nazwę klasy', 'Przez konstruktor', 'Przez log lub toString()'], 'transient zamyka tylko jedną drogę. Pilnuj też logów, JSON-a i komunikatów błędów.'),
    100: Q('A', 'Które zdanie o transient jest prawdziwe?', ['Pomija pole przy zapisie, a po odczycie zostaje wartość domyślna', 'Szyfruje pole w pliku', 'Zachowuje wartość wpisaną przy polu', 'Działa tak samo w każdej bibliotece'], 'Jeśli pusta wartość nie wystarcza, ustaw ją w readObject().'),
  },
  grafiki: [
    { plik: 'q-puste', pytania: [11, 13, 15, 18, 19], svg: ['warstwy', { title: 'Co jest w polu transient po odczycie?',
      alt: 'Liczby 0, boolean false, char znak numer 0, obiekty null.',
      rows: [{ name: 'int, long, double', desc: 'typy proste liczbowe', tag: '0', tone: 'net' }, { name: 'boolean', desc: 'nawet gdy wpisano true', tag: 'false', tone: 'net' }, { name: 'char', desc: 'to nie spacja', tag: 'znak numer 0', tone: 'net' }, { name: 'obiekty', desc: 'String, Integer, List, tablica', tag: 'null', tone: 'no' }], note: 'Wartość wpisana przy polu działa tylko przy new.' }] },
    { plik: 'q-gdzie-dziala', pytania: [25, 27, 83, 84, 99], svg: ['warstwy', { title: 'Czy transient ukryje hasło?',
      alt: 'W serializacji i w Gsonie tak. W toString i logu nie. W Jacksonie niepewne.',
      rows: [{ name: 'ObjectOutputStream', desc: 'plik, sieć, sesja serwera', tag: 'tak', tone: 'ok' }, { name: 'Gson', desc: 'domyślnie pomija takie pola', tag: 'tak', tone: 'ok' }, { name: 'Jackson', desc: 'getter może je ujawnić', tag: 'sprawdź', tone: 'host' }, { name: 'toString(), log', desc: 'zwykły odczyt pola', tag: 'nie', tone: 'no' }], note: 'Słowo chroni tylko przed zapisem obiektu, a nie przed każdym wyciekiem.' }] },
    { plik: 'q-readobject', pytania: [32, 36, 37], svg: ['przeplyw', { title: 'Kolejność w readObject()',
      alt: 'Najpierw defaultReadObject wczytuje ceny, potem liczenie sumy.',
      steps: [{ code: 'start', lines: ['prices = null', 'total = 0'], tone: 'no' }, { code: 'default...()', lines: ['wczytane', 'prices'], tone: 'net' }, { code: 'total = ...', lines: ['suma z cen,', 'obiekt gotowy'], tone: 'ok' }],
      note: 'Pełna nazwa: in.defaultReadObject(). Liczenie przed nią trafi na null.' }] },
    { plik: 'q-decyzja', pytania: [69, 76, 80, 82], svg: ['warstwy', { title: 'Zapisać czy pominąć?',
      alt: 'Hasło, połączenie i szybka suma: pominąć. Notatka i godzinne obliczenia: zapisać.',
      rows: [{ name: 'hasło', desc: 'użytkownik poda je jeszcze raz', tag: 'pomiń', tone: 'ok' }, { name: 'połączenie', desc: 'i tak trzeba otworzyć nowe', tag: 'pomiń', tone: 'ok' }, { name: 'suma koszyka', desc: 'szybko policzysz z cen', tag: 'pomiń', tone: 'ok' }, { name: 'długie obliczenia', desc: 'szkoda liczyć od nowa', tag: 'zapisz', tone: 'net' }, { name: 'treść notatki', desc: 'nie ma jej nigdzie indziej', tag: 'zapisz', tone: 'net' }], note: 'Pytanie pomocnicze: co się stanie, gdy pole będzie puste?' }] },
    { plik: 'q-equals', pytania: [67, 68, 92], svg: ['warstwy', { title: 'equals() z polem transient',
      alt: 'Przed zapisem kod A równa się A. Po odczycie kod null nie równa się A.',
      rows: [{ name: 'przed zapisem', desc: 'kod = "A", szukasz "A"', tag: 'znaleziono', tone: 'ok' }, { name: 'po odczycie', desc: 'kod = null, szukasz "A"', tag: 'brak', tone: 'no' }], note: 'Do equals() i hashCode() bierz tylko pola, które są zapisywane.' }] },
    { plik: 'q-slowa', pytania: [3, 86], svg: ['warstwy', { title: 'Podobne słowa, różne zadania',
      alt: 'transient pomija przy zapisie, volatile dotyczy wątków, static klasy, final braku zmiany.',
      rows: [{ name: 'transient', desc: 'pomiń przy zapisie obiektu', tag: 'zapis', tone: 'ok' }, { name: 'volatile', desc: 'inne wątki widzą nową wartość', tag: 'wątki', tone: 'net' }, { name: 'static', desc: 'jedno wspólne dla całej klasy', tag: 'klasa', tone: 'vio' }, { name: 'final', desc: 'ustawiane tylko raz', tag: 'bez zmian', tone: 'host' }], note: 'Pole static też nie jest zapisywane, ale z innego powodu.' }] },
  ],
};
