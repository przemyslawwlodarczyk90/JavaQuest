// 04/22 Serializable czy JSON
const D = 'com.fasterxml.jackson.databind.', AN = 'com.fasterxml.jackson.annotation.';
const OM = D + 'ObjectMapper', JPE = 'com.fasterxml.jackson.core.JsonProcessingException', TR = 'com.fasterxml.jackson.core.type.TypeReference', JI = AN + 'JsonIgnore';
const LI = 'java.util.List', AL = 'java.util.ArrayList', FI = 'java.nio.file.Files', PA = 'java.nio.file.Path';
const BA = ['java.io.ByteArrayInputStream', 'java.io.ByteArrayOutputStream', 'java.io.IOException', 'java.io.ObjectInputStream', 'java.io.ObjectOutputStream', 'java.io.Serializable'];
const FS = ['java.io.IOException', 'java.io.ObjectInputStream', 'java.io.ObjectOutputStream', 'java.io.Serializable', FI, PA];
const imp = (...n) => [...new Set(n)].sort().map(x => `import ${x};\n`).join('') + '\n';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const MAP = 'static final ObjectMapper MAPPER = new ObjectMapper();\n\n';
const BOOK = 'record Book(String title, int pages) implements Serializable {}\n\n';
const TB = `static byte[] toBytes(Object object) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
        out.writeObject(object);
    }
    return bytes.toByteArray();
}

`;
const FB = `static Object fromBytes(byte[] bytes) throws IOException, ClassNotFoundException {
    try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes))) {
        return in.readObject();
    }
}

`;
const BA1 = BA.filter(x => !/InputStream$/.test(x));
const M = (klasy, main) => 'import com.fasterxml.jackson.annotation.*;\nimport com.fasterxml.jackson.databind.*;\nimport java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + `public class Main {
    static Object copy(Object object) throws Exception {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(object);
        return new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
    }

    public static void main(String[] args) throws Exception {
` + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Znasz już dwa sposoby zapisania obiektu: wbudowaną serializację Javy i JSON. Porównamy je na tych samych danych i ustalimy, kiedy po który sięgać. W nowym kodzie prawie zawsze wygra JSON, a tu zobaczysz dlaczego.' },
    { naglowek: 'Czym różnią się oba mechanizmy — i co mają wspólnego', nowyNaglowek: 'Dwa zapisy tego samego obiektu', tekst: 'Serializacja zapisuje bajty dla innego programu w Javie, który ma tę samą klasę. JSON zapisuje tekst, który przeczyta człowiek i każdy język programowania.\n\nW obu wypadkach dostajesz po odczycie nowy obiekt z tymi samymi danymi.', grafika: { plik: 'porownanie', svg: ['warstwy', { title: 'Serializacja i JSON obok siebie',
      alt: 'Serializacja: tylko Java, zachowuje powiązania, groźna dla obcych danych. JSON: każdy język, czytelny, bez powiązań.',
      rows: [{ name: 'kto przeczyta', desc: 'serializacja: tylko Java z tą klasą', tag: 'JSON: każdy', tone: 'ok' }, { name: 'podgląd pliku', desc: 'serializacja: bajty', tag: 'JSON: tekst', tone: 'ok' }, { name: 'zmiana klasy', desc: 'serializacja: łatwo o wyjątek', tag: 'JSON: łagodnie', tone: 'ok' }, { name: 'obce dane', desc: 'serializacja: grozi obcy kod', tag: 'JSON: dane', tone: 'ok' }, { name: 'powiązania', desc: 'serializacja: zachowuje je sama', tag: 'JSON: gubi', tone: 'host' }], note: 'Serializacja wygrywa tylko w ostatnim wierszu.' }] } },
    { naglowek: 'Zabita gwoźdźmi skrzynia kontra list w uniwersalnym języku', nowyNaglowek: 'Skrzynia i list', tekst: 'Serializacja to zabita skrzynia: wszystko w środku trzyma się razem, ale otworzy ją tylko ktoś z pasującym kluczem. JSON to list: przeczyta go każdy, za to powiązania między rzeczami musisz opisać słowami.' },
    { naglowek: 'Ten sam obiekt, dwa formaty wyjściowe', nowyNaglowek: 'Jak to wygląda w pliku', tekst: 'Jeden rekord `Book("Wiedźmin", 400)`:', kod: `Serializacja: ac ed 00 05 73 72 00 04 42 6f 6f 6b ...
JSON:         {"title":"Wiedźmin","pages":400}` },
    { naglowek: 'Zapis binarny kontra zapis JSON', nowyNaglowek: 'Zapis w obu wersjach', tekst: 'Serializacja wymaga `implements Serializable`. Jackson tego nie potrzebuje:', kod: `record Book(String title, int pages) implements Serializable {}

try (var out = new ObjectOutputStream(Files.newOutputStream(serFile))) {
    out.writeObject(book);
}

new ObjectMapper().writeValue(jsonFile.toFile(), book);` },
    { naglowek: 'Praktyczny przypadek: transient a @JsonIgnore to dwa różne mechanizmy', nowyNaglowek: 'Praktyka: hasło w obu zapisach', tekst: '`transient` jest dla serializacji. Jackson patrzy na getter, więc hasło z getterem trafi do JSON-a:', kod: `class User implements Serializable {
    private String login = "ola";
    private transient String password = "tajne";

    public String getLogin() { return login; }
    public String getPassword() { return password; }
}

mapper.writeValueAsString(new User()); // {"login":"ola","password":"tajne"}` },
    { naglowek: 'Co dzieje się, gdy zapomnisz o @JsonIgnore, polegając na transient', nowyNaglowek: 'Kto pominie pole transient?', tekst: '- `ObjectOutputStream`: pominie zawsze.\n- Gson: pominie, bo czyta pola.\n- Jackson bez gettera: pominie.\n- Jackson z getterem: zapisze.\n\nZachowanie zależy więc od biblioteki, a nawet od tego, czy ktoś dopisał getter. Nie opieraj na tym ochrony haseł.', grafika: { plik: 'transient', svg: ['warstwy', { title: 'private transient String password',
      alt: 'Serializacja i Gson pomijają. Jackson pomija bez gettera, a z getterem zapisuje hasło.',
      rows: [{ name: 'serializacja', desc: 'po odczycie null', tag: 'pominięte', tone: 'ok' }, { name: 'Gson', desc: 'czyta pola, zna transient', tag: 'pominięte', tone: 'ok' }, { name: 'Jackson bez gettera', desc: 'nic nie widać', tag: 'pominięte', tone: 'ok' }, { name: 'Jackson z getterem', desc: 'liczy się getPassword()', tag: 'wyciek', tone: 'no' }], note: 'Pewna ochrona: osobny rekord bez hasła.' }] } },
    { naglowek: 'Każdy mechanizm potrzebuje WŁASNEGO sposobu ukrywania pól', nowyNaglowek: 'Najpewniej: osobny rekord', tekst: 'Możesz oznaczyć pole podwójnie: `transient` i `@JsonIgnore`. Lepiej zrobić rekord z tym, co wolno pokazać:\n\n`record PublicUser(String login) {}`\n\nHasła w nim nie ma, więc żadna biblioteka go nie zapisze.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- API, pliki ustawień, kolejki wiadomości: JSON.\n- Starsze systemy: sesje użytkowników i pamięć podręczna zapisane serializacją.\n- Stare pliki `.ser`, które trzeba przenieść na JSON.\n- Pytania na rozmowie o pracę: „czym się różnią i co wybierzesz?”.' },
    { naglowek: 'Pułapka: poleganie wyłącznie na transient jako ogólnej ochronie danych', nowyNaglowek: 'Pułapki przy przesiadce', tekst: '- Dwa pola wskazujące ten sam obiekt: po serializacji nadal wspólny, po JSON-ie dwie kopie.\n- Obiekty wskazujące na siebie nawzajem: serializacja zapisze, Jackson rzuci wyjątek.\n- Typy: `Object` z `Long` w środku po JSON-ie może wrócić jako `Integer`.\n- Zmieniony znak w środku pliku często przejdzie niezauważony w obu formatach. Do wykrywania uszkodzeń służy suma kontrolna.' },
    { naglowek: 'Poleganie wyłącznie na transient', nowyNaglowek: 'Samo transient', tekst: 'Zadziała dla pliku `.ser`, a odpowiedź serwera pokaże hasło:', kod: `class User implements Serializable {
    private transient String password;

    public String getPassword() { return password; } // Jackson z tego skorzysta
}` },
    { naglowek: 'Naprawa: transient ORAZ @JsonIgnore razem', nowyNaglowek: 'Naprawa: na zewnątrz inny typ', tekst: 'Klasa wewnętrzna zostaje w programie, a wychodzi tylko rekord:', kod: `record PublicUser(String login) {}

PublicUser toPublic() {
    return new PublicUser(login);
}

mapper.writeValueAsString(user.toPublic()); // {"login":"ola"}` },
    { naglowek: 'Reguła praktyczna wyboru formatu', nowyNaglowek: 'Co wybrać?', tekst: 'Wybierz JSON, gdy dane:\n- czyta inny program lub człowiek,\n- mają przetrwać zmiany w kodzie,\n- przychodzą z zewnątrz.\n\nSerializację zostaw tam, gdzie wymaga jej istniejąca biblioteka, a dane nie opuszczają twojego systemu. Nigdy nie czytaj nią danych od obcych.\n\nGdy JSON jest za duży lub za wolny, sprawdź formaty binarne z opisem pól, np. Protocol Buffers.' },
    { naglowek: 'Podsumowanie', tekst: 'Serializacja zachowuje powiązania między obiektami, ale działa tylko w Javie, źle znosi zmiany klas i jest groźna dla obcych danych. JSON jest czytelny i uniwersalny. `transient` nie chroni hasła przed Jacksonem, jeśli jest getter. W nowym kodzie zacznij od JSON-a.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zapisz rekord Book("Wiedźmin", 400) serializacją do pliku tymczasowego i odczytaj go. Sprawdź equals() i ==.', hint: 'Rekord musi mieć implements Serializable. Po odczycie to równy, ale inny obiekt.', solution: imp(...FS) + BOOK + main(`Path file = Files.createTempFile("zad", ".ser");
Book book = new Book("Wiedźmin", 400);
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    out.writeObject(book);
}
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
    Book copy = (Book) in.readObject();
    System.out.println(copy);              // Book[title=Wiedźmin, pages=400]
    System.out.println(copy.equals(book)); // true
    System.out.println(copy == book);      // false
}
Files.delete(file);`) },
    2: { prompt: 'Klasa Book ma pole transient String note. Zapisz obiekt serializacją i odczytaj. Czemu note to null, choć w klasie jest note = "brak"?', hint: 'Przy odczycie konstruktor i wartości przy polach klasy Serializable są pomijane.', solution: imp(...BA) + `static class Book implements Serializable {
    String title = "?";
    transient String note = "brak";
}

` + TB + FB + main(`Book book = new Book();
book.title = "Wiedźmin";
book.note = "tajne";
Book copy = (Book) fromBytes(toBytes(book));
System.out.println(copy.title + " " + copy.note); // Wiedźmin null`) },
    3: { prompt: 'Zapisz ten sam rekord Book jako JSON i odczytaj. Usuń z rekordu Serializable i sprawdź, czy JSON nadal działa.', hint: 'Jackson nie patrzy na Serializable.', solution: imp(OM, JPE) + 'record Book(String title, int pages) {} // bez Serializable\n\n' + MAP + main(`String json = MAPPER.writeValueAsString(new Book("Wiedźmin", 400));
System.out.println(json); // {"title":"Wiedźmin","pages":400}
System.out.println(MAPPER.readValue(json, Book.class).equals(new Book("Wiedźmin", 400))); // true`, 'JsonProcessingException') },
    4: { prompt: 'Porównaj rozmiar obu zapisów dla 1, 10 i 10 000 książek. Kiedy JSON przestaje być mniejszy i dlaczego?', hint: 'Serializacja zapisuje opis klasy raz, a JSON powtarza nazwy pól przy każdej książce.', solution: imp(...BA1, OM, LI, AL) + BOOK + MAP + TB + main(`for (int count : List.of(1, 10, 10_000)) {
    List<Book> books = new ArrayList<>();
    for (int i = 0; i < count; i++) books.add(new Book("Tom " + i, 100 + i % 300));
    int ser = toBytes(books).length;
    int json = MAPPER.writeValueAsBytes(books).length;
    System.out.println(count + ": serializacja " + ser + ", JSON " + json + (json < ser ? " (mniejszy JSON)" : " (mniejsza serializacja)"));
}`) },
    5: { prompt: 'Klasa Gadget nie ma Serializable. Pokaż wyjątek przy serializacji. Potem włóż Gadget do pola rekordu Box, który ma Serializable. Co się zmieni?', hint: 'Nic: NotSerializableException poda nazwę klasy, której brakuje interfejsu, także zagnieżdżonej.', solution: imp(...BA1, 'java.io.NotSerializableException', LI) + `record Gadget(String name) {}

record Box(Gadget gadget) implements Serializable {}

` + TB + main(`for (Object object : List.of(new Gadget("zegar"), new Box(new Gadget("zegar")))) {
    try {
        toBytes(object);
    } catch (NotSerializableException e) {
        System.out.println(object.getClass().getSimpleName() + ": winna klasa " + e.getMessage());
    }
}`, 'IOException') },
    6: { prompt: 'Wypisz pierwsze 16 bajtów zapisu serializacją w postaci szesnastkowej, a obok cały JSON. Po czym rozpoznasz plik .ser?', hint: 'Zawsze zaczyna się od ac ed 00 05. Użyj HexFormat.ofDelimiter(" ").', solution: imp(...BA1, OM, 'java.util.Arrays', 'java.util.HexFormat') + BOOK + MAP + TB + main(`Book book = new Book("Wiedźmin", 400);
byte[] start = Arrays.copyOf(toBytes(book), 16);
System.out.println(HexFormat.ofDelimiter(" ").formatHex(start)); // ac ed 00 05 73 72 ...
System.out.println(MAPPER.writeValueAsString(book));             // {"title":"Wiedźmin","pages":400}`) },
    7: { prompt: 'Sprawdź numer wersji klasy bez serialVersionUID i z wpisanym 1L. Co się stanie z pierwszym numerem po dodaniu metody publicznej?', hint: 'ObjectStreamClass.lookup(Klasa.class).getSerialVersionUID(). Wyliczony numer zależy m.in. od metod i pól.', solution: imp('java.io.ObjectStreamClass', 'java.io.Serializable') + `static class Plain implements Serializable {
    String title;
}

static class PlainWithMethod implements Serializable {
    String title;

    public void print() {}
}

static class Fixed implements Serializable {
    private static final long serialVersionUID = 1L;
    String title;
}

static long version(Class<?> type) {
    return ObjectStreamClass.lookup(type).getSerialVersionUID();
}

` + main(`System.out.println(version(Plain.class));           // długa, wyliczona liczba
System.out.println(version(PlainWithMethod.class)); // inna liczba
System.out.println(version(Fixed.class));           // 1
// Zmiana wyliczonego numeru oznacza InvalidClassException przy starych plikach.`, '') },
    8: { prompt: 'Konto ma transient password z getterem. Sprawdź, co zapisze serializacja, Jackson i Gson. Potem usuń getter i sprawdź Jacksona jeszcze raz.', hint: 'Jackson patrzy na getter. Bez niego transient pominie.', solution: imp(...BA, OM, 'com.google.gson.Gson') + `static class Account implements Serializable {
    private String login = "ola";
    private transient String password = "tajne";

    public String getLogin() { return login; }
    public String getPassword() { return password; }
}

static class NoGetter {
    private String login = "ola";
    private transient String password = "tajne";

    public String getLogin() { return login; }
}

` + TB + FB + main(`Account copy = (Account) fromBytes(toBytes(new Account()));
System.out.println("serializacja: " + copy.getPassword()); // null
System.out.println("Gson:         " + new Gson().toJson(new Account())); // {"login":"ola"}
ObjectMapper mapper = new ObjectMapper();
System.out.println("Jackson:      " + mapper.writeValueAsString(new Account()));  // jest hasło!
System.out.println("bez gettera:  " + mapper.writeValueAsString(new NoGetter())); // {"login":"ola"}`) },
    9: { prompt: 'Odczytaj {"name": "Ola"} do rekordu Person(name, age). Potem odczytaj JSON z polem, którego rekord nie zna. Który przypadek jest błędem?', hint: 'Brak pola daje 0. Nieznane pole daje wyjątek, dopóki nie wyłączysz FAIL_ON_UNKNOWN_PROPERTIES.', solution: imp(OM, JPE, D + 'exc.UnrecognizedPropertyException') + `record Person(String name, int age) {}

` + MAP + main(`System.out.println(MAPPER.readValue("""
        {"name": "Ola"}""", Person.class)); // Person[name=Ola, age=0]
try {
    MAPPER.readValue("""
            {"name": "Ola", "email": "o@x.pl"}""", Person.class);
} catch (UnrecognizedPropertyException e) {
    System.out.println("nieznane pole: " + e.getPropertyName()); // email
}`, 'JsonProcessingException') },
    10: { prompt: 'Napisz metodę, która zapisuje i odczytuje obiekt oboma sposobami i sprawdza, czy wynik jest równy. Sprawdź na książce i na liście z liczbą Long w polu typu Object.', hint: 'Dla pola typu Object JSON nie pamięta typu liczby: Long 1 wróci jako Integer 1.', solution: imp(...BA, OM) + BOOK + 'record Box(Object value) implements Serializable {}\n\n' + MAP + TB + FB + `static void check(Object object) throws IOException, ClassNotFoundException {
    boolean ser = object.equals(fromBytes(toBytes(object)));
    boolean json = object.equals(MAPPER.readValue(MAPPER.writeValueAsString(object), object.getClass()));
    System.out.println(object + " serializacja: " + ser + ", JSON: " + json);
}

` + main(`check(new Book("Wiedźmin", 400)); // true, true
check(new Box("tekst"));          // true, true
check(new Box(1L));               // true, false - Long wrócił jako Integer`) },
    11: { prompt: 'Dział ma listę pracowników, a każdy pracownik wskazuje na dział. Zapisz całość serializacją i Jacksonem. Napraw Jacksona tak, by po odczycie powiązania wróciły.', hint: '@JsonManagedReference przy liście i @JsonBackReference przy polu department.', solution: imp(...BA, OM, D + 'JsonMappingException', AN + 'JsonBackReference', AN + 'JsonManagedReference', LI, AL) + `static class Department implements Serializable {
    public String name;
    public List<Employee> employees = new ArrayList<>();
}

static class Employee implements Serializable {
    public String name;
    public Department department;
}

static class SafeDepartment {
    public String name;
    @JsonManagedReference
    public List<SafeEmployee> employees = new ArrayList<>();
}

static class SafeEmployee {
    public String name;
    @JsonBackReference
    public SafeDepartment department;
}

` + MAP + TB + FB + main(`Department it = new Department();
it.name = "IT";
Employee ola = new Employee();
ola.name = "Ola";
ola.department = it;
it.employees.add(ola);

Department copy = (Department) fromBytes(toBytes(it));
System.out.println(copy.employees.get(0).department == copy); // true
try {
    MAPPER.writeValueAsString(it);
} catch (JsonMappingException e) {
    System.out.println("Jackson: pętla");
}

SafeDepartment safe = new SafeDepartment();
safe.name = "IT";
SafeEmployee jan = new SafeEmployee();
jan.name = "Jan";
jan.department = safe;
safe.employees.add(jan);
String json = MAPPER.writeValueAsString(safe);
System.out.println(json); // {"name":"IT","employees":[{"name":"Jan"}]}
SafeDepartment loaded = MAPPER.readValue(json, SafeDepartment.class);
System.out.println(loaded.employees.get(0).department == loaded); // true`) },
    12: { prompt: 'Dwa produkty mają ten sam obiekt kategorii. Zapisz listę oboma sposobami, odczytaj i sprawdź przez ==, czy kategoria nadal jest wspólna.', hint: 'JSON zapisuje kategorię dwa razy, więc powstają dwa obiekty.', solution: imp(...BA, OM, LI, AL) + `record Category(String name) implements Serializable {}

record Product(String name, Category category) implements Serializable {}

` + MAP + TB + FB + main(`Category toys = new Category("zabawki");
List<Product> products = new ArrayList<>(List.of(new Product("Miś", toys), new Product("Klocki", toys)));

List<?> fromSer = (List<?>) fromBytes(toBytes(products));
Product a = (Product) fromSer.get(0), b = (Product) fromSer.get(1);
System.out.println(a.category() == b.category()); // true

Product[] fromJson = MAPPER.readValue(MAPPER.writeValueAsString(products), Product[].class);
System.out.println(fromJson[0].category() == fromJson[1].category());      // false
System.out.println(fromJson[0].category().equals(fromJson[1].category())); // true`) },
    13: { prompt: 'Masz stary plik JSON osoby bez pola email. Odczytaj go do nowego rekordu z email i podstaw wartość domyślną. Obok opisz, co zrobiłaby serializacja.', hint: 'W konstruktorze rekordu: if (email == null) email = "brak".', solution: imp(OM, JPE) + `record Person(String name, int age, String email) {
    Person {
        if (email == null) email = "brak";
    }
}

` + MAP + main(`Person person = MAPPER.readValue("""
        {"name": "Ola", "age": 30}""", Person.class);
System.out.println(person); // Person[name=Ola, age=30, email=brak]
// Serializacja, zwykła klasa bez serialVersionUID: InvalidClassException.
// Z tym samym serialVersionUID: email = null, a konstruktor klasy się nie wykona.
// Rekord: zawsze przejdzie przez konstruktor, więc też da "brak".`, 'JsonProcessingException') },
    14: { prompt: 'Zmierz czas zapisu 10 000 książek oboma sposobami. Zrób kilka rund i pokaż ostatnią. Czemu pierwsza jest niemiarodajna?', hint: 'Na początku JVM dopiero ładuje klasy i przyspiesza kod. Do poważnych pomiarów służy JMH.', solution: imp(...BA1, OM, LI, AL) + BOOK + MAP + TB + main(`List<Book> books = new ArrayList<>();
for (int i = 0; i < 10_000; i++) books.add(new Book("Tom " + i, i));
for (int round = 1; round <= 20; round++) {
    long t0 = System.nanoTime();
    toBytes(books);
    long t1 = System.nanoTime();
    MAPPER.writeValueAsBytes(books);
    long t2 = System.nanoTime();
    if (round == 1 || round == 20) {
        System.out.println("runda " + round + ": serializacja " + (t1 - t0) / 1000 + " us, JSON " + (t2 - t1) / 1000 + " us");
    }
}`) },
    15: { prompt: 'Zrób interfejs Storage z metodami save(książka, plik) i load(plik) oraz dwie wersje: SerStorage i JsonStorage. Program ma działać z każdą bez zmian.', hint: 'Reszta programu zna tylko Storage, więc format zmienisz w jednym miejscu.', solution: imp(...FS, OM, LI) + BOOK + `interface Storage {
    void save(Book book, Path file) throws IOException;

    Book load(Path file) throws IOException;
}

static class SerStorage implements Storage {
    public void save(Book book, Path file) throws IOException {
        try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
            out.writeObject(book);
        }
    }

    public Book load(Path file) throws IOException {
        try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
            return (Book) in.readObject();
        } catch (ClassNotFoundException e) {
            throw new IOException("nieznana klasa w pliku", e);
        }
    }
}

static class JsonStorage implements Storage {
    private final ObjectMapper mapper = new ObjectMapper();

    public void save(Book book, Path file) throws IOException {
        mapper.writeValue(file.toFile(), book);
    }

    public Book load(Path file) throws IOException {
        return mapper.readValue(file.toFile(), Book.class);
    }
}

` + main(`for (Storage storage : List.of(new SerStorage(), new JsonStorage())) {
    Path file = Files.createTempFile("zad", ".dat");
    storage.save(new Book("Wiedźmin", 400), file);
    System.out.println(storage.getClass().getSimpleName() + " " + storage.load(file));
    Files.delete(file);
}`, 'IOException') },
    16: { prompt: 'Ustawienia programu (motyw, rozmiar czcionki, autozapis) trzymaj w pliku JSON. Pierwsze uruchomienie, bez pliku, ma dać wartości domyślne. Pokaż ręczną zmianę w pliku.', hint: 'Files.exists() przed odczytem. Zapisz z wcięciami, żeby plik wygodnie się edytowało.', solution: imp(OM, 'java.io.IOException', FI, PA) + `record AppSettings(String theme, int fontSize, boolean autoSave) {
    static final AppSettings DEFAULT = new AppSettings("jasny", 14, true);
}

` + MAP + `static AppSettings load(Path file) throws IOException {
    return Files.exists(file) ? MAPPER.readValue(file.toFile(), AppSettings.class) : AppSettings.DEFAULT;
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path file = dir.resolve("settings.json");
AppSettings settings = load(file);
System.out.println(settings); // wartości domyślne
MAPPER.writerWithDefaultPrettyPrinter().writeValue(file.toFile(), settings);
Files.writeString(file, Files.readString(file).replace("jasny", "ciemny")); // jak w edytorze
System.out.println(load(file).theme()); // ciemny
Files.delete(file);
Files.delete(dir);`, 'IOException') },
    17: { prompt: 'Oznacz hasło jako transient i @JsonIgnore. Napisz sprawdzenie, które szuka tekstu hasła w bajtach serializacji i w JSON-ie.', hint: 'Bajty zamień na tekst przez new String(bytes, StandardCharsets.UTF_8) i użyj contains().', solution: imp(...BA1, OM, JI, 'java.nio.charset.StandardCharsets') + `static class Credentials implements Serializable {
    private final String username;
    private final transient String password;

    Credentials(String username, String password) {
        this.username = username;
        this.password = password;
    }

    public String getUsername() { return username; }

    @JsonIgnore
    public String getPassword() { return password; }
}

` + MAP + TB + main(`Credentials credentials = new Credentials("ola", "tajne123");
String ser = new String(toBytes(credentials), StandardCharsets.UTF_8);
String json = MAPPER.writeValueAsString(credentials);
System.out.println(ser.contains("ola") + " " + ser.contains("tajne123")); // true false
System.out.println(json + " " + json.contains("tajne123"));               // {"username":"ola"} false`) },
    18: { prompt: 'Zwykła klasa Book ma działać z oboma zapisami. Sprawdź, w którym z nich przy odczycie wywoła się jej konstruktor.', hint: 'Wypisz tekst w konstruktorze bez argumentów. Serializacja go pominie, Jackson wywoła.', solution: imp(...BA, OM) + `static class Book implements Serializable {
    private String title;

    public Book() {
        System.out.println("  konstruktor");
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
}

` + MAP + TB + FB + main(`Book book = new Book();
book.setTitle("Wiedźmin");
byte[] bytes = toBytes(book);
String json = MAPPER.writeValueAsString(book);
System.out.println("serializacja:");
System.out.println(((Book) fromBytes(bytes)).getTitle());
System.out.println("JSON:");
System.out.println(MAPPER.readValue(json, Book.class).getTitle());`) },
    19: { prompt: 'Sesja ma identyfikator, login i czas ostatniego użycia (long). Zapisz ją serializacją do pliku na dysku, a do innego programu przygotuj JSON tylko z loginem. Czemu identyfikatora sesji nie wolno wysyłać?', hint: 'Kto zna identyfikator sesji, może podszyć się pod użytkownika. Zrób osobny rekord.', solution: imp(...FS, OM) + `record Session(String id, String login, long lastUsed) implements Serializable {}

record SessionInfo(String login) {}

` + main(`Session session = new Session("s-81f3", "ola", 1_750_000_000L);
Path cache = Files.createTempFile("zad", ".ser");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(cache))) {
    out.writeObject(session); // zostaje na naszym serwerze
}
System.out.println(new ObjectMapper().writeValueAsString(new SessionInfo(session.login()))); // {"login":"ola"}
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(cache))) {
    System.out.println(in.readObject().equals(session)); // true
}
Files.delete(cache);`) },
    20: { prompt: 'Zamówienie ma status enum: NEW, PAID, SHIPPED. Zobacz, jak wygląda w JSON-ie. Co się stanie, gdy stary JSON zawiera nazwę, którą usunięto z enuma?', hint: 'Oba zapisy trzymają nazwę stałej. Jackson rzuci InvalidFormatException z listą dozwolonych nazw.', solution: imp(OM, JPE, D + 'exc.InvalidFormatException') + `enum Status { NEW, PAID, SHIPPED }

record Order(int id, Status status) {}

` + MAP + main(`System.out.println(MAPPER.writeValueAsString(new Order(1, Status.PAID))); // {"id":1,"status":"PAID"}
try {
    MAPPER.readValue("""
            {"id": 2, "status": "WAITING"}""", Order.class);
} catch (InvalidFormatException e) {
    System.out.println("nieznany status: " + e.getValue()); // WAITING
}`, 'JsonProcessingException') },
    21: { prompt: 'Zapisz trzy sesje do jednego pliku: raz serializacją (kolejne writeObject), raz jako JSON, po jednym obiekcie w wierszu. Odczytaj oba pliki. Do którego łatwiej potem coś dopisać?', hint: 'Koniec pliku .ser poznasz po EOFException. Do pliku z wierszami dopiszesz przez StandardOpenOption.APPEND.', solution: imp(...FS, OM, 'java.io.EOFException', LI, 'java.nio.file.StandardOpenOption') + `record Session(String login) implements Serializable {}

` + MAP + main(`List<Session> sessions = List.of(new Session("ola"), new Session("jan"), new Session("ewa"));
Path ser = Files.createTempFile("zad", ".ser");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(ser))) {
    for (Session session : sessions) out.writeObject(session);
}
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(ser))) {
    while (true) System.out.println(in.readObject());
} catch (EOFException e) {
    System.out.println("koniec pliku .ser");
}

Path lines = Files.createTempFile("zad", ".jsonl");
for (Session session : sessions) append(lines, session);
append(lines, new Session("piotr")); // dopisanie po czasie to jeden wiersz
for (String line : Files.readAllLines(lines)) System.out.println(MAPPER.readValue(line, Session.class));
Files.delete(ser);
Files.delete(lines);`) + `

static void append(Path file, Session session) throws IOException {
    Files.writeString(file, MAPPER.writeValueAsString(session) + "\\n", StandardOpenOption.APPEND);
}` },
    22: { prompt: 'Napisz raport dla dowolnego obiektu: rozmiar w obu formatach i czy widać w nich podany sekret. Sprawdź klasę z hasłem bez żadnej ochrony.', hint: 'Oba zapisy zawierają hasło wprost. Zapis binarny nie jest szyfrowaniem.', solution: imp(...BA1, OM, 'java.nio.charset.StandardCharsets') + `record User(String login, String password) implements Serializable {}

record Report(int serSize, int jsonSize, boolean leaksInSer, boolean leaksInJson) {}

` + TB + `static Report report(Object object, String secret) throws IOException {
    byte[] ser = toBytes(object);
    byte[] json = new ObjectMapper().writeValueAsBytes(object);
    return new Report(ser.length, json.length, contains(ser, secret), contains(json, secret));
}

static boolean contains(byte[] bytes, String text) {
    return new String(bytes, StandardCharsets.UTF_8).contains(text);
}

` + main(`System.out.println(report(new User("ola", "tajne123"), "tajne123"));
// leaksInSer=true, leaksInJson=true`, 'IOException') },
    23: { prompt: 'Plik ustawień ma pole version. Wersja 1 miała "name", wersja 2 ma "firstName" i "lastName". Odczytaj oba pliki do rekordu z wersji 2.', hint: 'Wczytaj do drzewa, sprawdź version, a starą wersję przelicz ręcznie.', solution: imp(OM, JPE, D + 'JsonNode', LI) + `record Owner(String firstName, String lastName) {}

` + MAP + `static Owner load(String json) throws JsonProcessingException {
    JsonNode root = MAPPER.readTree(json);
    int version = root.path("version").asInt(1); // najstarsze pliki nie miały numeru
    return switch (version) {
        case 1 -> {
            String[] parts = root.required("name").asText().split(" ", 2);
            yield new Owner(parts[0], parts.length > 1 ? parts[1] : "");
        }
        case 2 -> new Owner(root.required("firstName").asText(), root.required("lastName").asText());
        default -> throw new IllegalArgumentException("za nowy plik: wersja " + version);
    };
}

` + main(`for (String json : List.of("""
        {"name": "Ola Kot"}""", """
        {"version": 2, "firstName": "Jan", "lastName": "Lis"}""")) {
    System.out.println(load(json));
}`, 'JsonProcessingException') },
    24: { prompt: 'Pozycja zamówienia wskazuje na swoje zamówienie. Zapisz zamówienie Jacksonem z @JsonIgnore na tym polu. Po odczycie uzupełnij powiązanie ręcznie.', hint: 'Po readValue() przejdź po pozycjach i ustaw im zamówienie.', solution: imp(OM, JPE, JI, LI, AL) + `static class Order {
    public int id;
    public List<OrderItem> items = new ArrayList<>();
}

static class OrderItem {
    public String name;
    @JsonIgnore
    public Order order;
}

` + MAP + `static Order load(String json) throws JsonProcessingException {
    Order order = MAPPER.readValue(json, Order.class);
    for (OrderItem item : order.items) item.order = order;
    return order;
}

` + main(`Order order = new Order();
order.id = 7;
OrderItem item = new OrderItem();
item.name = "Klocki";
item.order = order;
order.items.add(item);

String json = MAPPER.writeValueAsString(order);
System.out.println(json); // {"id":7,"items":[{"name":"Klocki"}]}
System.out.println(load(json).items.get(0).order.id); // 7`, 'JsonProcessingException') },
    25: { prompt: 'Zrób enum ExportFormat z wartościami SER i JSON. Każda ma końcówkę pliku i sposób zapisu. Metoda export() zapisuje obiekt do katalogu i zwraca ścieżkę.', hint: 'Enum może mieć metodę abstrakcyjną, którą każda wartość wypełnia po swojemu. Wtedy nie potrzebujesz switch.', solution: imp('java.io.IOException', 'java.io.ObjectOutputStream', 'java.io.OutputStream', 'java.io.Serializable', FI, PA, OM) + BOOK + `enum ExportFormat {
    SER {
        void write(Object object, OutputStream out) throws IOException {
            ObjectOutputStream objects = new ObjectOutputStream(out);
            objects.writeObject(object);
            objects.flush();
        }
    },
    JSON {
        void write(Object object, OutputStream out) throws IOException {
            new ObjectMapper().writeValue(out, object);
        }
    };

    abstract void write(Object object, OutputStream out) throws IOException;
}

static Path export(Object object, Path dir, String name, ExportFormat format) throws IOException {
    Path file = dir.resolve(name + "." + format.name().toLowerCase());
    try (OutputStream out = Files.newOutputStream(file)) {
        format.write(object, out);
    }
    return file;
}

` + main(`Path dir = Files.createTempDirectory("zad");
for (ExportFormat format : ExportFormat.values()) {
    Path file = export(new Book("Wiedźmin", 400), dir, "book", format);
    System.out.println(file.getFileName() + " " + (Files.size(file) > 0)); // book.ser true, book.json true
    Files.delete(file);
}
Files.delete(dir);`, 'IOException') },
    26: { prompt: 'Skompresuj GZIP-em oba zapisy 10 000 książek. Porównaj rozmiary przed i po. Co kompresja zmienia w wyborze formatu?', hint: 'Powtarzane nazwy pól w JSON-ie prawie znikają, więc różnica rozmiarów robi się mała.', solution: imp(...BA1, OM, LI, AL, 'java.util.zip.GZIPOutputStream') + BOOK + TB + `static int gzipSize(byte[] data) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (GZIPOutputStream gzip = new GZIPOutputStream(bytes)) {
        gzip.write(data);
    }
    return bytes.size();
}

` + main(`List<Book> books = new ArrayList<>();
for (int i = 0; i < 10_000; i++) books.add(new Book("Tom " + i, 100 + i % 300));
byte[] ser = toBytes(books);
byte[] json = new ObjectMapper().writeValueAsBytes(books);
System.out.println("serializacja " + ser.length + " -> " + gzipSize(ser));
System.out.println("JSON         " + json.length + " -> " + gzipSize(json));`, 'IOException') },
    27: { prompt: 'W pliku .ser jest nieznana liczba produktów. Przenieś je do tablicy JSON w nowym pliku. Sprawdź liczbę i zawartość, zanim skasujesz stary.', hint: 'Czytaj do EOFException. Porównaj listę z odczytaną ponownie z JSON-a.', solution: imp(...FS, OM, TR, 'java.io.EOFException', LI, AL) + `record Product(String name, int price) implements Serializable {}

` + MAP + `static List<Product> readAll(Path file) throws IOException, ClassNotFoundException {
    List<Product> products = new ArrayList<>();
    try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
        while (true) products.add((Product) in.readObject());
    } catch (EOFException e) {
        return products;
    }
}

` + main(`Path ser = Files.createTempFile("zad", ".ser");
Path json = Files.createTempFile("zad", ".json");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(ser))) {
    for (int i = 1; i <= 3; i++) out.writeObject(new Product("P" + i, i * 10));
}

List<Product> products = readAll(ser);
MAPPER.writeValue(json.toFile(), products);
List<Product> check = MAPPER.readValue(json.toFile(), new TypeReference<List<Product>>() {});
if (check.equals(products)) {
    Files.delete(ser); // dopiero teraz
    System.out.println("przeniesiono: " + check.size()); // 3
}
Files.delete(json);`) },
    28: { prompt: 'Zmień jeden bajt na początku i jeden na końcu zapisu .ser. Zrób to samo z JSON-em. Które zmiany zostaną wykryte? Dodaj sprawdzanie sumą kontrolną.', hint: 'Zmiana litery w tytule przechodzi w obu formatach. CRC32 z java.util.zip wykryje każdą taką podmianę.', solution: imp(...BA, OM, 'java.util.zip.CRC32') + BOOK + MAP + TB + FB + `static long checksum(byte[] data) {
    CRC32 crc = new CRC32();
    crc.update(data);
    return crc.getValue();
}

static byte[] damage(byte[] data, int index) {
    byte[] copy = data.clone();
    copy[index]++;
    return copy;
}

` + `static void tryRead(String name, byte[] data, boolean json) {
    try {
        System.out.println(name + ": " + (json ? MAPPER.readValue(data, Book.class) : fromBytes(data)));
    } catch (IOException | ClassNotFoundException e) {
        System.out.println(name + ": " + e.getClass().getSimpleName());
    }
}

` + main(`Book book = new Book("Tom A", 400);
byte[] ser = toBytes(book), json = MAPPER.writeValueAsBytes(book);
tryRead("ser, początek", damage(ser, 0), false);
tryRead("ser, koniec", damage(ser, ser.length - 1), false); // Tom B - bez wyjątku
tryRead("JSON, początek", damage(json, 0), true);
tryRead("JSON, tytuł", damage(json, 14), true);              // Tom B - bez wyjątku
System.out.println(checksum(ser) == checksum(damage(ser, ser.length - 1))); // false - wykryte`, 'IOException') },
    29: { prompt: 'Encja użytkownika ma login, skrót hasła i datę utworzenia. Zrób rekord do wysłania i metodę zamiany. Napisz sprawdzenie, że w JSON-ie są dokładnie dozwolone pola.', hint: 'MAPPER.valueToTree(obiekt).fieldNames() i porównanie z listą nazw.', solution: imp(OM, LI, AL) + `record UserEntity(String login, String passwordHash, long createdAt) {
    UserDto toDto() {
        return new UserDto(login);
    }
}

record UserDto(String login) {}

` + MAP + main(`UserEntity entity = new UserEntity("ola", "$2a$10$abc", 1_750_000_000L);
List<String> names = new ArrayList<>();
MAPPER.valueToTree(entity.toDto()).fieldNames().forEachRemaining(names::add);
System.out.println(names); // [login]
System.out.println(names.equals(List.of("login")) ? "OK" : "za dużo pól");`, '') },
    30: { prompt: 'Połącz wszystko: saveState(user, plik) zapisuje serializacją bez hasła, exportToApi(user) zwraca JSON bez hasła, a loadState(plik) przyjmuje tylko klasę User. Sprawdź wszystkie trzy.', hint: 'ObjectInputFilter.Config.createFilter("...User;java.base/*;!*") i setObjectInputFilter() przed readObject().', solution: imp(...FS, OM, JI, 'java.io.InvalidClassException', 'java.io.ObjectInputFilter', AL) + `static class User implements Serializable {
    private static final long serialVersionUID = 1L;
    private final String login;
    private final transient String password;

    User(String login, String password) {
        this.login = login;
        this.password = password;
    }

    public String getLogin() { return login; }

    @JsonIgnore
    public String getPassword() { return password; }
}

static void saveState(Object state, Path file) throws IOException {
    try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
        out.writeObject(state);
    }
}

static User loadState(Path file) throws IOException, ClassNotFoundException {
    try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
        in.setObjectInputFilter(ObjectInputFilter.Config.createFilter(User.class.getName() + ";!*"));
        return (User) in.readObject();
    }
}

static String exportToApi(User user) throws IOException {
    return new ObjectMapper().writeValueAsString(user);
}

` + main(`Path file = Files.createTempFile("zad", ".ser");
User user = new User("ola", "tajne");
saveState(user, file);
User loaded = loadState(file);
System.out.println(loaded.getLogin() + " " + loaded.getPassword()); // ola null
System.out.println(exportToApi(user)); // {"login":"ola"}

saveState(new ArrayList<>(), file); // ktoś podmienił plik na inną klasę
try {
    loadState(file);
} catch (InvalidClassException e) {
    System.out.println("odrzucono obcą klasę");
}
Files.delete(file);`) },
  },
  quiz: {
    1: Q('A', 'Czym różni się zapis serializacją od JSON-a?', ['Serializacja daje bajty dla Javy, JSON to tekst', 'Serializacja działa w przeglądarce, JSON tylko w Javie', 'JSON jest zaszyfrowany', 'Tylko końcówką pliku'], 'Pliku .ser nie odczyta sensownie ani człowiek, ani program w innym języku.'),
    2: Q('C', 'Dane ma czytać skrypt w Pythonie. Co wybrać?', ['Serializację', 'Oba formaty naraz', 'JSON', 'Plik .class'], 'Python ma gotowy moduł json. Zapis serializacją rozumie tylko Java z tą samą klasą.'),
    3: Q('B', 'Klasa nie ma implements Serializable. Co zrobi writeObject()?', ['Zapisze puste bajty', 'Rzuci NotSerializableException', 'Zapisze ją jako JSON', 'Doda interfejs sam'], 'W komunikacie jest nazwa winnej klasy. Może to być klasa pola, a nie ta, którą zapisujesz.'),
    4: Q('C', 'Pole password jest transient i ma getter. Czy Jackson je pominie?', ['Tak, zawsze', 'Tak, ale tylko w zwykłej klasie', 'Nie, potrzebne jest @JsonIgnore', 'Nie, i nie da się go ukryć'], 'Jackson patrzy na getPassword(). Słowo transient dotyczy pola.'),
    5: Q('D', 'Po co klasie serialVersionUID?', ['Jest hasłem do pliku', 'Przyspiesza zapis', 'Numeruje obiekty', 'Mówi, czy zapis pasuje do tej wersji klasy'], 'Gdy numery się różnią, odczyt kończy się InvalidClassException. JSON nie ma takiego mechanizmu.'),
    6: Q('C', 'Obiekty wskazują na siebie nawzajem. Który zapis poradzi sobie bez dodatkowych ustawień?', ['JSON przez Jacksona', 'JSON przez Gsona', 'Serializacja', 'Żaden'], 'Serializacja numeruje zapisane obiekty i przy powtórzeniu wstawia numer.'),
    7: Q('B', 'Co zrobi Jackson, gdy dział wskazuje na pracownika, a pracownik na dział?', ['Zapisze każdy obiekt raz', 'Rzuci wyjątek, bo zapis się zapętla', 'Pominie pracownika', 'Zwróci pusty tekst'], 'W wersji 2.18 to JsonMappingException o zbyt dużym zagnieżdżeniu. Starsze wersje kończyły się StackOverflowError.'),
    8: Q('B', 'Klasa dostała nowe pole. Które stare pliki odczytasz bez problemu?', ['Pliki .ser bez serialVersionUID', 'JSON', 'Żadne', 'Tylko skompresowane'], 'Brakujące pole w JSON-ie zostanie puste. Plik .ser da InvalidClassException, bo zmienił się wyliczony numer.'),
    9: Q('B', 'Stary plik .ser po zmianie klasy rzuca InvalidClassException. Co było przyczyną?', ['Plik jest za duży', 'Numer wersji klasy w pliku jest inny', 'Brakuje przecinka', 'Plik ma złą końcówkę'], 'Bez wpisanego serialVersionUID wystarczy dodać metodę, żeby numer się zmienił.'),
    10: Q('B', 'Gdzie serializacja bywa jeszcze używana?', ['W API dla aplikacji mobilnych', 'W pamięci podręcznej między serwerami w Javie', 'W plikach ustawień dla użytkownika', 'W stronach internetowych'], 'Po obu stronach jest ta sama klasa i zaufane dane. Nowe systemy i tak częściej wybierają JSON.'),
    11: Q('B', 'Aplikacja w telefonie rozmawia z serwerem w Javie. Jaki format?', ['Serializacja', 'JSON', 'Plik .class', 'toString()'], 'Telefon nie ma klas serwera, a dane z zewnątrz nie powinny trafiać do readObject().'),
    12: Q('A', 'Jedna mała książka zapisana oboma sposobami. Co zwykle jest mniejsze?', ['JSON', 'Serializacja', 'Zawsze są równe', 'Zależy od systemu'], 'Serializacja dokłada opis klasy: jej nazwę, numer wersji i pola. Dla jednego obiektu to większość pliku.'),
    13: Q('A', '10 000 książek w jednej liście. Czemu tu mniejsza jest serializacja?', ['Opis klasy zapisuje raz, a JSON powtarza nazwy pól', 'Bo kompresuje dane tym samym sposobem co pliki ZIP', 'Bo gubi część książek', 'Bo pomija tytuły'], 'W JSON-ie "title" i "pages" stoją przy każdej książce. Różnicę mocno zmniejsza kompresja.'),
    14: Q('D', 'Jak Jackson zapisze wartość enuma PAID?', ['Jako numer 1, czyli pozycję', 'Jako obiekt { }', 'Pominie ją', 'Jako tekst "PAID"'], 'Serializacja też zapisuje nazwę. Zmiana nazwy stałej psuje więc oba zapisy.'),
    15: Q('B', 'Czemu ustawienia programu lepiej trzymać w JSON-ie niż w pliku .ser?', ['JSON jest szyfrowany', 'Można je otworzyć i poprawić w edytorze', 'JSON sam się zapisuje', 'Plik .ser znika po restarcie'], 'Do tego zmiana klasy w nowej wersji programu nie unieważni pliku.'),
    16: Q('C', 'Co wypisze:', ['null', 'wyjątek', '0', '30'], 'Pola age nie ma w danych, więc int zostaje zerem. Nieznane pole w JSON-ie byłoby już wyjątkiem.', M('record Person(String name, int age) {}', 'String json = "{\\"name\\": \\"Ola\\"}";\nPerson person = new ObjectMapper().readValue(json, Person.class);\nSystem.out.println(person.age());')),
    17: Q('C', 'Jak zapisać kilka obiektów do jednego pliku .ser?', ['Nie da się', 'Dopisywać do pliku nowym ObjectOutputStream', 'Kilka razy writeObject() na tym samym strumieniu', 'Połączyć je znakiem +'], 'Nowy strumień dopisany do pliku dodałby drugi nagłówek i odczyt by się przerwał.'),
    18: Q('B', 'Po czym poznać koniec obiektów w pliku .ser?', ['readObject() zwraca null', 'Po EOFException', 'Po pustym obiekcie', 'Po numerze -1'], 'Wygodniej zapisać całą listę jako jeden obiekt, wtedy pętla nie jest potrzebna.'),
    19: Q('A', 'Czemu JSON z wieloma rekordami dobrze się kompresuje?', ['Te same nazwy pól powtarzają się wiele razy', 'Bo jest wcześniej zapisywany w postaci bajtów', 'Bo ma mało znaków', 'Bo pomija liczby'], 'Kompresja zamienia powtórzenia na krótkie odwołania. Po GZIP-ie rozmiary obu formatów są zbliżone.'),
    20: Q('A', 'Najpewniejszy sposób, by hasło nie wyszło na zewnątrz?', ['Osobny rekord bez hasła', 'Samo transient przy polu', 'Nazwanie pola secret', 'Zapis binarny'], 'Pola, którego nie ma, nie zapisze żadna biblioteka, nawet po zmianie ustawień.'),
    21: Q('D', 'Jakie metody trzeba napisać po dodaniu implements Serializable?', ['writeObject()', 'getBytes()', 'save() i load()', 'Żadnych'], 'Ten interfejs jest pusty. Mówi tylko, że klasę wolno zapisać.'),
    22: Q('C', 'Czego Jackson wymaga od rekordu Book?', ['implements Serializable', 'serialVersionUID', 'Niczego dodatkowego', 'Metody toJson()'], 'Rekord ma widoczne składniki i konstruktor, a to wystarczy.'),
    23: Q('B', 'Odczyt zwykłej klasy przez readObject(). Czy wywoła się jej konstruktor?', ['Tak, zawsze', 'Nie, pola są wpisywane wprost', 'Tak, ale z samymi wartościami null', 'Tylko gdy jest prywatny'], 'Sprawdzenia z konstruktora są więc omijane. Rekord to wyjątek, bo jego konstruktor zostanie wywołany.'),
    24: Q('A', 'Co wypisze:', ['ola null', 'ola tajne', 'null null', 'ola brak'], 'transient pomija wartość, a konstruktor i wartości przy polach się nie wykonują. Zostaje null.', M('class User implements Serializable {\n    String login = "ola";\n    transient String password = "brak";\n}', 'User user = new User();\nuser.password = "tajne";\nUser copy = (User) copy(user);\nSystem.out.println(copy.login + " " + copy.password);')),
    25: Q('D', 'Co robi @JsonIgnore przy zapisie przez ObjectOutputStream?', ['Pomija pole', 'Rzuca wyjątek', 'Szyfruje pole', 'Nic, to adnotacja Jacksona'], 'Każdy mechanizm ma swój sposób. Dla serializacji jest transient.'),
    26: Q('C', 'Dodajesz pole do klasy, która ma stałe serialVersionUID = 1L. Co ze starymi plikami .ser?', ['Rzucą InvalidClassException przy każdym odczycie', 'Plik się usunie', 'Odczytają się, a nowe pole będzie puste', 'Trzeba zmienić numer na 2L'], 'Zmiana numeru zablokowałaby stare pliki. Zmieniaj go tylko wtedy, gdy celowo chcesz je odrzucić.'),
    27: Q('C', 'Rekord Order ma Serializable, ale jego pole Address nie. Co się stanie przy writeObject()?', ['Adres będzie pusty', 'Zapisze się bez problemu', 'NotSerializableException z nazwą Address', 'Błąd kompilacji'], 'Każdy obiekt po drodze musi mieć ten interfejs. Jackson nie stawia takiego warunku.'),
    28: Q('C', 'Co jest groźne w readObject() na danych od obcego?', ['Może zwrócić null zamiast oczekiwanego przez nas obiektu', 'Jest wolne', 'Może uruchomić kod ukryty w spreparowanych danych', 'Zmienia kodowanie'], 'Napastnik wybiera, które klasy z twojego programu powstaną. Tak przejmowano całe serwery.'),
    29: Q('B', 'Plik .ser jest nieczytelny w notatniku. Czy hasło jest w nim bezpieczne?', ['Tak, jest zaszyfrowane', 'Nie, tekst widać wprost między bajtami', 'Tak, jeśli ma więcej niż osiem znaków', 'Nie, ale nikt go nie znajdzie'], 'Zapis binarny to nie szyfrowanie. Wystarczy wyszukać tekst w pliku.'),
    30: Q('D', 'Serwer odpowiada JSON-em, a ty szukasz błędu. Co ułatwia ten format?', ['Jest krótszy', 'Ma nazwy klas', 'Sam wskazuje błąd', 'Odpowiedź można przeczytać bez programu'], 'Wystarczy przeglądarka albo curl. Bajty serializacji trzeba by najpierw odczytać w Javie.'),
    31: Q('B', 'Dwa produkty wskazują na ten sam obiekt kategorii. Co po odczycie z JSON-a?', ['Kategoria nadal jest wspólna', 'Każdy ma własną kopię', 'Drugi ma null', 'Wyjątek'], 'Po serializacji byłaby wspólna. Po JSON-ie zmiana jednej nie zmieni drugiej.'),
    32: Q('D', 'Co wypisze:', ['false true', 'false false', 'true false', 'true true'], 'Serializacja zapisała kategorię raz, a przy drugim użyciu wstawiła jej numer. Stąd nadal jeden obiekt.', M('class Category implements Serializable {}', 'Category category = new Category();\nArrayList<Category> list = new ArrayList<>(List.of(category, category));\nList<?> copy = (List<?>) copy(list);\nSystem.out.println((list.get(0) == list.get(1)) + " " + (copy.get(0) == copy.get(1)));')),
    33: Q('A', 'Wysyłasz duży JSON przez sieć. Co najłatwiej zmniejszy ruch?', ['Włączenie kompresji GZIP', 'Zmiana na serializację', 'Skrócenie nazw pól do jednej litery', 'Usunięcie cudzysłowów'], 'Serwer i przeglądarka robią to same po włączeniu ustawienia. Kod i czytelność zostają bez zmian.'),
    34: Q('C', 'Co to jest DTO?', ['Rodzaj bazy danych', 'Format pliku', 'Klasa z danymi do przesłania', 'Metoda zapisu'], 'Zawiera tylko to, co ma wyjść lub wejść. Zmiany klasy wewnętrznej nie psują wtedy odbiorców.'),
    35: Q('C', 'Przenosisz dane z plików .ser do JSON-a. Co jest potrzebne?', ['Zmiana końcówki pliku', 'Konwerter online', 'Program w Javie ze starymi klasami', 'Sam notatnik'], 'Trzeba je odczytać przez readObject(), a potem zapisać. Zrób to, zanim stare klasy znikną z kodu.'),
    36: Q('B', 'Kiedy skasować stare pliki .ser po przeniesieniu do JSON-a?', ['Od razu po zapisie', 'Po sprawdzeniu, że nowe dane są takie same', 'Przed zapisem', 'Nigdy nie trzeba sprawdzać'], 'Odczytaj JSON ponownie i porównaj z oryginałem. Najlepiej zachowaj też kopię.'),
    37: Q('C', 'Pole typu Object zawiera Long 1. Co wróci po zapisie i odczycie Jacksonem?', ['Long 1', 'Tekst "1"', 'Integer 1', 'Double 1.0'], 'JSON zna tylko „liczbę”, a Jackson bierze najmniejszy pasujący typ. Dla pola typu long kłopotu nie ma.'),
    38: Q('A', 'Pole typu LocalDate. Który zapis działa bez dodatkowych ustawień?', ['Serializacja', 'Zwykły ObjectMapper', 'Zwykły Gson', 'Żaden'], 'LocalDate ma Serializable. Jackson potrzebuje modułu, a Gson adaptera.'),
    39: Q('B', 'Ktoś dopisał getPassword() do klasy z polem transient. Co się zmieni?', ['Serializacja zacznie zapisywać hasło', 'Jackson zacznie zapisywać hasło', 'Nic', 'Kod się nie skompiluje'], 'Bez gettera Jackson pomijał to pole. Taka zmiana łatwo przechodzi niezauważona.'),
    40: Q('A', 'Klasa ma private transient String token i nie ma gettera. Co zrobi Jackson?', ['Pominie token', 'Zapisze token', 'Zapisze null', 'Rzuci wyjątek z powodu transient'], 'Nie widzi ani gettera, ani publicznego pola. Lepiej jednak dopisać @JsonIgnore, żeby to było pewne.'),
    41: Q('C', 'Klasa trafia do obu zapisów i ma ukryć hasło bez osobnego rekordu. Co wpisać?', ['Samo transient', 'Samo @JsonIgnore', 'transient i @JsonIgnore', 'private, final i bez settera'], 'Każde słowo obsługuje swój mechanizm. private nie chroni przed żadnym z nich.'),
    42: Q('D', 'Rekord ma składnik password. Czy da się go oznaczyć transient?', ['Tak, jak w klasie', 'Tak, w konstruktorze', 'Tak, ale tylko dla JSON', 'Nie, trzeba zrobić rekord bez hasła'], 'Kompilator nie pozwala na transient przy składnikach rekordu.'),
    43: Q('A', 'Wspólny serwer pamięci podręcznej, a w nim obiekty zapisane serializacją. Co jest kłopotem przy wdrożeniu nowej wersji?', ['Stara i nowa wersja klasy nie odczytają swoich zapisów', 'Pamięć zapełni się kopiami wszystkich dawnych obiektów', 'Obiekty zmienią się w JSON', 'Klucze przestaną być tekstem'], 'Przez chwilę działają obie wersje programu. JSON lub zmiana klucza przy wdrożeniu usuwa ten problem.'),
    44: Q('C', 'Jak rozpoznać plik z serializacją Javy bez końcówki .ser?', ['Zaczyna się od {', 'Ma słowo „java” na samym końcu', 'Zaczyna się od bajtów ac ed 00 05', 'Jest pusty'], 'To stały początek takich danych. Szukają go też narzędzia sprawdzające bezpieczeństwo.'),
    45: Q('D', 'Dane mają być czytelne za 10 lat, w innym programie. Co wybrać?', ['Serializację z serialVersionUID', 'Zrzut pamięci', 'Plik .class', 'JSON z opisem pól'], 'Za 10 lat może nie być tych klas ani nawet Javy. Tekst z nazwami pól nadal się odczyta.'),
    46: Q('B', 'W JSON-ie jest ujemny wiek, a konstruktor rekordu go zabrania. Co zrobi Jackson?', ['Rekord powstanie mimo to', 'Odczyt zakończy się wyjątkiem', 'Wiek zmieni się na 0', 'Pole zostanie pominięte'], 'Rekord zawsze powstaje przez konstruktor, i w JSON-ie, i w serializacji.'),
    47: Q('B', 'Biblioteka wymaga, by obiekt w sesji był Serializable. Co zrobić?', ['Zamienić bibliotekę', 'Dodać interfejs i sprawdzić zapis w teście', 'Zapisać obiekt jako toString()', 'Dodać @JsonIgnore'], 'Test wykryje pola, którym brakuje interfejsu. Inaczej błąd wyjdzie dopiero na serwerze.'),
    48: Q('D', 'Czy skompresowany plik .json.gz nadal jest dobrym formatem wymiany?', ['Nie, traci dane', 'Nie, czyta go tylko Java', 'Tak, ale tylko dla samych liczb', 'Tak, GZIP zna każdy język'], 'Po rozpakowaniu to zwykły JSON. Wiele narzędzi otwiera takie pliki wprost.'),
    49: Q('B', 'Encja bazodanowa ma 20 pól, a klient potrzebuje trzech. Co wysłać?', ['Całą encję, niech wybierze', 'Rekord z trzema polami', 'Encję z @JsonIgnore na 17 polach', 'Bajty encji'], 'Przy 17 adnotacjach nowe pole samo wyjdzie na zewnątrz, gdy ktoś o nim zapomni.'),
    50: Q('A', 'Po przeniesieniu danych na JSON znikły powiązania między obiektami. Jak temu zapobiec?', ['Zapisać numery i odtworzyć powiązania po odczycie', 'Zapisać JSON dwa razy', 'Użyć wcięć', 'Dodać serialVersionUID'], 'Np. "categoryId": 3 i osobna lista kategorii, tak jak w tabelach bazy.'),
    51: Q('C', 'Co znaczy, że Serializable jest interfejsem znacznikowym?', ['Ma jedną metodę', 'Numeruje klasy', 'Nie ma metod, tylko oznacza klasę', 'Służy do adnotacji'], 'Java sprawdza jego obecność przed zapisem.'),
    52: Q('D', 'Ten sam obiekt zapisano writeObject(), zmieniono i zapisano drugi raz tym samym strumieniem. Co odczytasz jako drugi?', ['Zmienioną wersję', 'null', 'Wyjątek', 'Starą wersję'], 'Strumień pamięta obiekt i wstawia tylko jego numer. Pomaga reset() albo zapis jako JSON.'),
    53: Q('A', 'Co zwraca readObject()?', ['Object, który trzeba rzutować', 'Od razu właściwy typ obiektu', 'Tekst JSON', 'Tablicę bajtów'], 'Zła klasa da ClassCastException dopiero po odczycie. Jackson dostaje klasę z góry.'),
    54: Q('A', 'Czemu readObject() wymaga obsługi ClassNotFoundException?', ['W pliku może być klasa, której program nie ma', 'Bo plik może nie istnieć', 'Bo klasa może być pusta', 'Bo obiekt może być za duży'], 'W danych jest nazwa klasy, a nie jej kod. JSON nie podaje nazw klas, więc tego kłopotu nie ma.'),
    55: Q('B', 'Zmieniasz nazwę klasy z Book na Novel. Co ze starymi danymi?', ['.ser i JSON zadziałają', 'JSON zadziała, .ser nie', '.ser zadziała, JSON nie', 'Oba przepadną'], 'JSON nie zna nazwy klasy. Dla pliku .ser to inna klasa, więc będzie ClassNotFoundException.'),
    56: Q('A', 'Zmieniasz nazwę pola title na name. Co ze starymi danymi JSON?', ['Trzeba dopisać starą nazwę, np. przez @JsonAlias', 'Nic, zadziała samo', 'Dane się usuną', 'Jackson sam zmieni plik'], '@JsonAlias("title") przyjmie starą nazwę, a zapis będzie używał nowej.'),
    57: Q('A', 'Zmieniasz typ pola z int na String. Które stare dane odczyta Jackson?', ['Liczbę 5 zamieni na "5"', 'Żadnych', 'Tylko puste', 'Tylko ujemne'], 'Jackson domyślnie robi z liczby tekst. Serializacja uzna to za niezgodną zmianę i rzuci wyjątek.'),
    58: Q('A', 'Czemu JSON znosi zmiany klas lepiej?', ['Łączy dane po nazwach pól', 'Przechowuje kod klasy', 'Ma numer wersji', 'Zapisuje też starsze wersje'], 'Nieważna jest nazwa klasy, kolejność pól ani metody. Liczy się, czy nazwy pasują.'),
    59: Q('D', 'Przesuwasz jeden bajt w środku pliku .ser. Co się stanie przy odczycie?', ['Zawsze wyjątek', 'Zawsze odczyt bez zmian', 'Plik się naprawi', 'Albo wyjątek, albo po cichu inne dane'], 'Zmiana w opisie klasy zwykle da wyjątek, a w tekście zmieni literę. JSON zachowa się podobnie.'),
    60: Q('C', 'Jak wykryć, że plik z danymi został przypadkiem uszkodzony?', ['Po rozszerzeniu', 'Po dacie', 'Przez sumę kontrolną zapisaną obok', 'Przez wcięcia'], 'Przed celowym podmienieniem sama suma nie ochroni, bo można ją policzyć na nowo. Do tego służy podpis.'),
    61: Q('C', 'Czym różnią się @JsonManagedReference i @JsonBackReference?', ['Niczym', 'Pierwsza szyfruje dane', 'Pierwsza strona jest zapisywana, druga pomijana i odtwarzana', 'Druga służy do dat'], 'Po odczycie Jackson sam ustawi wskazanie w drugą stronę. Przy @JsonIgnore trzeba to zrobić ręcznie.'),
    62: Q('A', 'Zapis przerwano w połowie. Jak zachowa się odczyt?', ['Oba formaty rzucą wyjątek', 'JSON zwróci to, co jest', 'Serializacja uzupełni resztę', 'Oba zwrócą null'], 'Brakuje reszty danych, a w JSON-ie zamykającej klamry. Zapisuj do pliku obok i dopiero go zamieniaj.'),
    63: Q('C', 'Program ma dopisywać kolejne zdarzenia do pliku. Który układ jest najwygodniejszy?', ['Jedna duża tablica JSON', 'Plik .ser z nowym strumieniem za każdym razem', 'Jeden obiekt JSON w każdym wierszu', 'Osobny plik .class'], 'Dopisujesz wiersz bez czytania reszty. Do tablicy trzeba by wejść przed zamykający nawias.'),
    64: Q('D', 'Chcesz osobno zmieniać klasę w programie i dane w API. Co to umożliwi?', ['transient', 'Stały serialVersionUID', 'Wcięcia', 'Osobny rekord dla API'], 'Zmiana klasy wewnętrznej zatrzymuje się na metodzie, która robi z niej rekord.'),
    65: Q('C', 'Plik z danymi ma pole "version": 1. Po co?', ['Do sortowania', 'Wymaga go Jackson', 'Żeby program wiedział, jak odczytać starszy układ', 'Żeby plik był mniejszy'], 'Przy większej zmianie układu przeliczasz stare dane na nowe. Dodaj to pole od początku.'),
    66: Q('D', 'Czy klasa może działać i z serializacją, i z Jacksonem?', ['Nie, trzeba wybrać', 'Tak, ale tylko rekord', 'Tak, ale bez pól', 'Tak, wymagania się nie wykluczają'], 'Serializable dla jednej, gettery i pusty konstruktor (lub rekord) dla drugiego.'),
    67: Q('B', 'Zapis przez interfejs Storage z wersjami SerStorage i JsonStorage. Co zyskujesz?', ['Szybszy zapis', 'Zmianę formatu w jednym miejscu', 'Mniej klas', 'Szyfrowanie'], 'Reszta programu zna tylko save() i load().'),
    68: Q('B', 'Czemu ObjectInputFilter jest ważny przy starych plikach .ser?', ['Przyspiesza odczyt', 'Wpuszcza tylko wymienione klasy', 'Zamienia dane na JSON', 'Usuwa puste pola'], 'Obca klasa zostanie odrzucona, zanim powstanie jej obiekt. Bez filtra przyjmowana jest każda.'),
    69: Q('C', 'Co oznacza, że JSON „nie zna klas”?', ['Nie da się go czytać w Javie', 'Zawiera kod klas', 'To ty wskazujesz, jaka klasa ma powstać', 'Obsługuje tylko liczby'], 'Dlatego obcy JSON nie zmusi programu do utworzenia dowolnej klasy, jeśli sam na to nie pozwolisz.'),
    70: Q('A', 'Czy JSON od obcych jest całkiem bezpieczny?', ['Nie, dane trzeba sprawdzić', 'Tak, zawsze', 'Tak, jeśli da się go odczytać', 'Nie, uruchamia kod'], 'Może mieć ujemną cenę albo być ogromny. Sprawdzaj wartości i ogranicz rozmiar.'),
    71: Q('D', 'Jak serializacja zapisuje pole static?', ['Jak zwykłe pole', 'Jako null', 'Na końcu pliku', 'Wcale'], 'Należy do klasy, a nie do obiektu. Jackson i Gson też je pomijają.'),
    72: Q('A', 'Mierzysz szybkość obu zapisów w pętli po jednej próbie. Co jest nie tak?', ['Pierwsze przebiegi są wolniejsze od następnych', 'Zegar nie działa w pętli', 'Wynik zawsze będzie zerem', 'Nic'], 'JVM musi załadować klasy i przyspieszyć kod. Powtarzaj próby albo użyj JMH.'),
    73: Q('A', 'Dane są duże, JSON za wolny, a po drugiej stronie jest program w Go. Co rozważyć?', ['Protocol Buffers', 'Serializację Javy', 'Plik .class', 'toString()'], 'To format binarny z opisem pól w osobnym pliku, z którego powstaje kod dla wielu języków.'),
    74: Q('B', 'Czemu serializacja nie jest dobrym „szybszym JSON-em” między usługami?', ['Zawsze jest wolniejsza', 'Wiąże obie strony z tymi samymi klasami Javy', 'Nie działa przez sieć', 'Nie obsługuje list'], 'Zmiana klasy w jednej usłudze psuje drugą. Do tego dochodzi ryzyko przy odczycie.'),
    75: Q('D', 'W pliku ustawień brakuje jednej klamry. Co jest zaletą JSON-a?', ['Naprawi się sam', 'Wczyta resztę', 'Zignoruje błąd', 'Wyjątek poda wiersz, a błąd widać w edytorze'], 'W pliku .ser zobaczysz co najwyżej StreamCorruptedException.'),
    76: Q('C', 'Co wypisze:', ['{"login":"ola"}', '{"login":"ola","password":null}', '{"login":"ola","password":"x"}', '{}'], 'Hasło jest transient, ale Jackson korzysta z gettera.', M('class User {\n    private String login = "ola";\n    private transient String password = "x";\n\n    public String getLogin() { return login; }\n    public String getPassword() { return password; }\n}', 'System.out.println(new ObjectMapper().writeValueAsString(new User()));')),
    77: Q('C', 'Hasło w klasie jest transient. Program po restarcie odczytuje użytkownika z pliku .ser. Co z hasłem?', ['Jest odczytane', 'Jest pustym tekstem', 'Jest null i trzeba je uzyskać inaczej', 'Odczyt się nie uda'], 'Kod, który z niego korzysta, musi na to uważać. Haseł i tak nie przechowuje się wprost.'),
    78: Q('C', 'Czy GZIP chroni dane przed odczytaniem?', ['Tak, to szyfrowanie', 'Tak, jeśli plik jest dość duży', 'Nie, każdy może go rozpakować', 'Nie, ale ukrywa hasła'], 'Kompresja tylko zmniejsza rozmiar. Do ochrony służy szyfrowanie z kluczem.'),
    79: Q('A', 'Który typ po zapisie i odczycie przez JSON do pola typu Object straci swoją klasę?', ['LocalDate, wróci tekst', 'String', 'Boolean', 'Żaden'], 'JSON zna tylko teksty, liczby, prawdę i fałsz, null, listy i obiekty. Resztę określa typ pola.'),
    80: Q('D', 'Chcesz skopiować obiekt ze wszystkim w środku. Czy zapis i odczyt to dobry sposób?', ['Tak, najszybszy', 'Tak, działa dla każdej klasy', 'Nie, zawsze zgubi dane', 'Działa, ale jest wolny i ma ograniczenia'], 'Czytelniej napisać konstruktor kopiujący. Niezmiennych rekordów w ogóle nie trzeba kopiować.'),
    81: Q('A', 'Nowy projekt, dane w plikach. Od czego zacząć?', ['Od JSON-a', 'Od serializacji', 'Od własnego formatu', 'Od plików .class'], 'Jest czytelny i łatwo go zmienić. Na inny format przejdziesz, gdy pomiar pokaże potrzebę.'),
    82: Q('D', 'Lista zapisana serializacją ma typ List<Book>. Kto sprawdzi typ elementów przy odczycie?', ['Kompilator', 'readObject()', 'Plik .ser', 'Nikt, dopóki nie użyjesz elementu'], 'Rzutowanie (List<Book>) daje tylko ostrzeżenie. Zły element ujawni się przy pobraniu.'),
    83: Q('B', 'Kolega proponuje wysyłać do przeglądarki bajty z ObjectOutputStream. Co odpowiesz?', ['Dobry pomysł, będzie szybciej', 'Przeglądarka tego nie odczyta', 'Trzeba tylko dodać GZIP', 'Wystarczy zmienić nagłówek'], 'JavaScript nie zna klas Javy. JSON zamieni na obiekt jedną metodą JSON.parse().'),
    84: Q('B', 'Pole cache można policzyć od nowa z innych pól. Jak je oznaczyć w obu zapisach?', ['static', 'transient, a dla Jacksona brak gettera lub @JsonIgnore', 'final', 'public'], 'Zapis będzie mniejszy, a wartość policzysz po odczycie.'),
    85: Q('D', 'Kontroler zwraca obiekt User. Kto odpowiada za ukrycie hasła?', ['Przeglądarka', 'Baza danych', 'Słowo private', 'Ty, przez wybór typu odpowiedzi'], 'private nie przeszkadza getterowi. Najprościej zwrócić rekord bez hasła i sprawdzić to testem.'),
    86: Q('D', 'Który test najlepiej pilnuje, że stare pliki JSON nadal działają?', ['Zapis i odczyt nowego obiektu', 'Porównanie długości', 'Test wydajności', 'Odczyt starego pliku zachowanego w testach'], 'Zapis i odczyt tą samą wersją zawsze się zgodzi, nawet po zmianie nazwy pola.'),
    87: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'JSON zapisał kategorię dwa razy, więc powstały dwa obiekty.', M('record Category(String name) {}\n\nrecord Pair(Category a, Category b) {}', 'ObjectMapper mapper = new ObjectMapper();\nCategory toys = new Category("zabawki");\nString json = mapper.writeValueAsString(new Pair(toys, toys));\nPair pair = mapper.readValue(json, Pair.class);\nSystem.out.println(pair.a() == pair.b());')),
    88: Q('B', 'Klasa ma pole typu Thread i Serializable. Co się stanie przy zapisie?', ['Wątek zapisze się i wznowi', 'NotSerializableException', 'Pole będzie puste', 'Zapisze się nazwa wątku'], 'Wątków, połączeń i otwartych plików nie da się zapisać. Oznacz je transient i utwórz po odczycie.'),
    89: Q('C', 'Plik .ser z produkcji nie daje się odczytać na twoim komputerze. Co sprawdzić najpierw?', ['Wolne miejsce', 'Kodowanie znaków', 'Czy masz tę samą wersję klas', 'Nazwę pliku'], 'Komunikat InvalidClassException podaje oba numery wersji: z pliku i z klasy.'),
    90: Q('D', 'Która para jest dobrana dobrze?', ['API: serializacja', 'Ustawienia do ręcznej edycji: .ser', 'Dane od obcych: readObject()', 'Wymiana z innym językiem: JSON'], 'W pozostałych trzech miejscach serializacja szkodzi: czytelności, zgodności lub bezpieczeństwu.'),
    91: Q('A', 'Co serializacja robi wygodniej niż JSON?', ['Zachowuje powiązania między obiektami', 'Daje czytelny plik', 'Działa z innymi językami', 'Znosi zmianę nazw klas'], 'To jej główna zaleta. W JSON-ie trzeba użyć numerów lub adnotacji.'),
    92: Q('A', 'Gson czy Jackson: który pominie pole transient, nawet gdy ma getter?', ['Gson', 'Jackson', 'Oba', 'Żaden'], 'Gson czyta pola i zna transient. Zmiana biblioteki może więc odsłonić hasło.'),
    93: Q('D', 'Przechodzisz z Gsona na Jacksona, a klasy mają pola transient z getterami. Co grozi?', ['Nic', 'Brak dat', 'Wolniejszy zapis', 'Tajne pola pojawią się w JSON-ie'], 'Sprawdź odpowiedzi przed wdrożeniem. Dopisz @JsonIgnore lub użyj osobnych rekordów.'),
    94: Q('C', 'Dostajesz stary projekt z sesjami w plikach .ser. Co zrobić najpierw?', ['Usunąć pliki', 'Przepisać od razu cały projekt na JSON', 'Wpisać serialVersionUID i filtr klas', 'Zmienić końcówki plików'], 'To małe zmiany, które zmniejszają ryzyko. Przejście na JSON można potem zaplanować.'),
    95: Q('D', 'Jak bezpiecznie przejść z .ser na JSON w działającym programie?', ['Wyłączyć program na miesiąc', 'Zmienić tylko końcówki', 'Kazać użytkownikom zacząć od nowa', 'Czytać oba formaty, zapisywać już tylko JSON'], 'Pliki przejdą na nowy format przy kolejnych zapisach. Resztę przeniesie jednorazowy program.'),
    96: Q('D', 'Klasa nadrzędna ma implements Serializable. Co z klasą, która po niej dziedziczy?', ['Musi go dodać osobno', 'Nie da się jej zapisać', 'Zapisze się tylko część nadrzędna', 'Też jest Serializable'], 'Interfejs przechodzi na podklasy. Jej pola też muszą jednak dać się zapisać.'),
    97: Q('D', 'W JSON-ie data to "2026-03-15". Skąd program wie, że to data?', ['Z cudzysłowów', 'JSON ma osobny typ daty', 'Z nazwy pliku', 'Z typu pola w klasie'], 'Dla JSON-a to zwykły tekst. Pole LocalDate i moduł Jacksona robią z niego datę.'),
    98: Q('B', 'Plik ma 5 MB w JSON-ie i 3 MB w .ser. Czy to powód, by wybrać serializację?', ['Tak, rozmiar jest najważniejszy', 'Raczej nie, wystarczy kompresja', 'Tak, będzie też bezpieczniej', 'Nie, bo .ser nie da się skompresować'], 'Po GZIP-ie różnica zwykle prawie znika, a czytelność i zgodność zostają.'),
    99: Q('D', 'Rekruter pyta: „Serializable czy JSON?”. Która odpowiedź jest najlepsza?', ['Zawsze Serializable', 'To to samo', 'JSON, bo jest nowszy', 'JSON, chyba że biblioteka wymaga serializacji i dane są zaufane'], 'Podaj powody: inne języki, zmiany klas i bezpieczeństwo odczytu.'),
    100: Q('A', 'Które zdanie jest prawdziwe?', ['Zapis binarny nie ukrywa haseł', 'transient działa w każdej bibliotece', 'JSON pamięta nazwę klasy', 'Jackson wymaga Serializable'], 'Tekst w pliku .ser widać wprost. Tajne dane trzeba pominąć albo zaszyfrować.'),
  },
  grafiki: [
    { plik: 'q-zmiany', pytania: [8, 9, 26, 55, 56, 58], svg: ['warstwy', { title: 'Zmieniasz klasę. Co ze starymi danymi?',
      alt: 'Nowe pole i zmiana nazwy klasy: JSON działa, plik ser często nie. Zmiana nazwy pola: oba wymagają pracy.',
      rows: [{ name: 'nowa metoda', desc: '.ser bez stałego numeru: wyjątek', tag: 'JSON działa', tone: 'ok' }, { name: 'nowe pole', desc: '.ser: tylko ze stałym numerem', tag: 'JSON działa', tone: 'ok' }, { name: 'nazwa klasy', desc: '.ser: klasa nieznana', tag: 'JSON działa', tone: 'ok' }, { name: 'nazwa pola', desc: '.ser: po cichu puste pole', tag: 'JSON: alias', tone: 'host' }], note: 'Stały numer: serialVersionUID wpisany w klasie.' }] },
    { plik: 'q-rozmiar', pytania: [12, 13, 19, 98], svg: ['warstwy', { title: 'Rozmiar w bajtach, książki z tytułem i liczbą stron',
      alt: 'Jedna książka: ser 126, JSON 31. Dziesięć tysięcy: ser 209 tysięcy, JSON 329 tysięcy, po kompresji 28 i 30 tysięcy.',
      rows: [{ name: 'lista: 1 książka', desc: '.ser: 126', tag: 'JSON: 31', tone: 'ok' }, { name: '10 000 książek', desc: '.ser: 209 tys.', tag: 'JSON: 329 tys.', tone: 'host' }, { name: 'to samo, GZIP', desc: '.ser: 28 tys.', tag: 'JSON: 30 tys.', tone: 'net' }], note: 'Dużo powtórzeń, więc kompresja prawie wyrównuje wynik.' }] },
    { plik: 'q-powiazania', pytania: [6, 7, 31, 32, 50, 87], svg: ['warstwy', { title: 'Dwa produkty, jedna kategoria',
      alt: 'Serializacja zachowuje wspólną kategorię, JSON robi kopie, numer pozwala odtworzyć powiązanie.',
      rows: [{ name: 'serializacja', desc: 'za drugim razem zapisuje numer', tag: 'wspólna', tone: 'ok' }, { name: 'JSON wprost', desc: 'zapisuje kategorię dwa razy', tag: 'dwie kopie', tone: 'host' }, { name: '"categoryId": 3', desc: 'i osobna lista kategorii', tag: 'odtworzysz', tone: 'net' }], note: 'Przy pętli JSON wprost kończy się wyjątkiem.' }] },
    { plik: 'q-obce', pytania: [28, 68, 69, 70], svg: ['przeplyw', { title: 'Kto wybiera klasę przy odczycie?',
      alt: 'W serializacji klasę wybierają dane, w JSON program.',
      steps: [{ code: 'obcy .ser', lines: ['w środku jest', 'nazwa klasy'], tone: 'host' }, { code: 'readObject()', lines: ['tworzy', 'tę klasę'], tone: 'vio' }, { code: 'ryzyko', lines: ['może ruszyć', 'obcy kod'], tone: 'no' }],
      note: 'W JSON-ie klasę podaje twój program: readValue(json, Book.class).' }] },
    { plik: 'q-migracja', pytania: [35, 36, 95], svg: ['przeplyw', { title: 'Przejście z .ser na JSON',
      alt: 'Odczyt starymi klasami, zapis JSON, porównanie, dopiero potem usunięcie.',
      steps: [{ code: 'readObject()', lines: ['stare klasy', 'w projekcie'], tone: 'host' }, { code: 'writeValue()', lines: ['zapis', 'do JSON-a'], tone: 'net' }, { code: 'equals()', lines: ['odczyt i', 'porównanie'], tone: 'vio' }, { code: 'delete()', lines: ['dopiero teraz', 'stary plik'], tone: 'ok' }],
      note: 'Najpierw kopia zapasowa całego katalogu.' }] },
  ],
};
