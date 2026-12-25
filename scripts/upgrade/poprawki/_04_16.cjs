// 04/16 Serializacja obiektow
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
const wc = s => s.split('\n').map(x => x ? '    ' + x : x).join('\n');
// program z quizu: write() i read() sa w klasie IO
const M = (klasy, main, rw = true) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n' + (rw ? wc(RW) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n';
const B = ['io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.IOException', 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable'];
const F = ['io.IOException', 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable', 'nio.file.Files', 'nio.file.Path'];
const W = 'IOException, ClassNotFoundException';
const main = (body, wyj = W) => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const FILE = `static void save(Object object, Path file) throws IOException {
    try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
        out.writeObject(object);
    }
}

static Object load(Path file) throws IOException, ClassNotFoundException {
    try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
        return in.readObject();
    }
}

`;
const BOOK = `static class Book implements Serializable {
    private static final long serialVersionUID = 1L;
    String title, author;
    int year;

    Book(String title, String author, int year) {
        this.title = title;
        this.author = author;
        this.year = year;
    }

    @Override
    public String toString() {
        return title + ", " + author + ", " + year;
    }
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Java potrafi zamienić cały obiekt na bajty i odtworzyć go później, razem z obiektami, do których prowadzi. To **serializacja**. Zobaczysz, jak działa, co potrafi zaskoczyć i dlaczego dziś do zapisu danych zwykle wybiera się JSON.' },
    { naglowek: 'Czym jest serializacja — i czym NIE jest', nowyNaglowek: 'Serializacja i deserializacja', tekst: '**Serializacja** to zamiana obiektu na bajty, **deserializacja** to odtworzenie go z bajtów.\n\nKlasa musi mieć `implements Serializable`. Ten interfejs nie ma żadnych metod. To tylko zgoda: „obiekty tej klasy można zapisywać”. Resztą zajmuje się Java.\n\nZapisywane są wartości pól. Kod metod nie, więc przy odczycie program musi mieć tę samą klasę.' },
    { naglowek: 'Serializacja jako skanowanie 3D połączonych klocków', nowyNaglowek: 'Model z klocków', tekst: 'Fotografujesz budowlę z klocków tak dokładnie, że ktoś złoży z niej drugą, identyczną. Zachowane jest też to, które klocki były połączone. To nadal nowa budowla, a nie ta sama.' },
    { naglowek: 'Serializacja i deserializacja jako dwa symetryczne kroki', nowyNaglowek: 'W obie strony', tekst: 'Po odczycie dostajesz nowy obiekt z takimi samymi danymi:', kod: `obiekt  -> writeObject() -> bajty -> plik albo sieć
nowy obiekt <- readObject()  <- bajty <- plik albo sieć`, grafika: { plik: 'co-zapisane', svg: ['warstwy', {
      title: 'Co trafia do pliku?',
      alt: 'Zapisane są zwykłe pola i obiekty, do których prowadzą. Pomijane są pola transient, static i kod metod.',
      rows: [{ name: 'zwykłe pola', desc: 'name = "Ola", age = 30', tag: 'tak', tone: 'ok' }, { name: 'obiekty w polach', desc: 'adres, lista zamówień', tag: 'tak, w całości', tone: 'ok' }, { name: 'transient', desc: 'np. hasło', tag: 'nie', tone: 'no' }, { name: 'static', desc: 'należy do klasy, nie do obiektu', tag: 'nie', tone: 'no' }, { name: 'kod metod', desc: 'klasa musi być po obu stronach', tag: 'nie', tone: 'no' }],
      note: 'Zapisana jest też nazwa klasy, żeby było wiadomo, co odtworzyć.' }] } },
    { naglowek: 'Zapis i odczyt pojedynczego obiektu', tekst: '`readObject()` zwraca typ `Object`, więc wynik trzeba rzutować. Może też rzucić `ClassNotFoundException`, gdy program nie zna zapisanej klasy.', kod: `class Person implements Serializable {
    private static final long serialVersionUID = 1L; // numer wersji klasy
    String name;
    int age;
    Person(String name, int age) { this.name = name; this.age = age; }
}

Path file = Path.of("osoba.ser");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    out.writeObject(new Person("Ola", 30));
}
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
    Person person = (Person) in.readObject();
    System.out.println(person.name + ", " + person.age); // Ola, 30
}` },
    { naglowek: 'Praktyczny przypadek: serializacja całej kolekcji', nowyNaglowek: 'Praktyka: cała lista naraz', tekst: '`ArrayList`, `HashMap` i większość kolekcji można zapisać jednym wywołaniem. Ich elementy też muszą być `Serializable`. `String`, `Integer` i `LocalDate` już są.', kod: `List<Person> people = new ArrayList<>(List.of(new Person("Ola", 30), new Person("Jan", 25)));
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    out.writeObject(people);
}
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
    @SuppressWarnings("unchecked") // Java nie sprawdzi typu elementów
    List<Person> loaded = (List<Person>) in.readObject();
    System.out.println(loaded.size()); // 2
}` },
    { naglowek: 'Co dzieje się przy serializacji grafu obiektów ze współdzieloną referencją', nowyNaglowek: 'Wspólne obiekty zostają wspólne', tekst: '1. Zapisujesz firmę. Java zapisuje też jej pracowników i ich adresy.\n2. Dwóch pracowników ma ten sam obiekt adresu. Za drugim razem Java zapisuje tylko: „to samo, co wcześniej”.\n3. Po odczycie obaj nadal mają jeden wspólny adres.\n4. Dzięki temu działa także cykl, w którym A wskazuje na B, a B na A.\n\nUwaga: ta pamięć trwa, dopóki strumień jest otwarty. Zapisujesz obiekt, zmieniasz go i zapisujesz znowu? Drugi raz trafi tylko „to samo” i zmiana przepadnie. Pomaga `out.reset()`.', grafika: { plik: 'wspolny', svg: ['przeplyw', { title: 'Jeden adres, dwoje pracowników',
      alt: 'Ola i Jan mają ten sam adres. W pliku jest on raz, po odczycie nadal jest wspólny.',
      steps: [{ code: 'w pamięci', lines: ['Ola i Jan:', 'jeden adres'], tone: 'net' }, { code: 'w pliku', lines: ['adres zapisany', 'tylko raz'], tone: 'host' }, { code: 'po odczycie', lines: ['nowe obiekty,', 'nadal jeden adres'], tone: 'ok' }],
      note: 'ola.address == jan.address daje true przed zapisem i po odczycie.' }] } },
    { naglowek: 'transient i serialVersionUID mają własne, dedykowane lekcje', nowyNaglowek: 'Konstruktor się nie wykona', tekst: 'Przy odczycie zwykłej klasy Java nie wywołuje jej konstruktora. Sprawdzenia, które w nim masz, zostaną pominięte, więc ktoś może podrzucić plik z wiekiem `-5`.\n\nRekordy działają inaczej: zawsze powstają przez konstruktor, więc sprawdzenia działają.\n\nO polach `transient` i numerze `serialVersionUID` są osobne lekcje.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Starsze aplikacje, sesje na serwerze, dane przesyłane między programami w Javie.\n- Zapis stanu prostej gry lub edytora.\n- Szybka głęboka kopia obiektu w teście.\n- W nowych programach częściej zobaczysz JSON albo bazę danych.' },
    { naglowek: 'Pułapka: NotSerializableException dla pól nieserializowalnych klas', nowyNaglowek: 'Pułapka: jedno pole psuje wszystko', tekst: 'Sama klasa ma `Serializable`, ale typ jednego z jej pól nie. Kompilator nic nie powie. Wyjątek `NotSerializableException` poleci dopiero przy zapisie, a w komunikacie będzie nazwa winnej klasy.' },
    { naglowek: 'Pole typu klasy niebędącej Serializable', nowyNaglowek: 'Pole, którego nie da się zapisać', tekst: 'Otwartego połączenia nie da się zamienić na dane, dlatego `Socket` nie jest `Serializable`. Tak samo `Thread`, `Path`, `Optional` i strumienie.', kod: `class Connection implements Serializable {
    String name;
    Socket socket; // zapis rzuci NotSerializableException: java.net.Socket
}` },
    { naglowek: 'Naprawa: transient dla pól, których nie da się (albo nie powinno się) serializować', nowyNaglowek: 'Naprawa: pomiń albo popraw', tekst: 'Pole, którego nie trzeba zapisywać, oznacz `transient`. Po odczycie będzie miało `null` i musisz je utworzyć od nowa. Jeśli winna jest twoja klasa, której dane są potrzebne, dopisz jej `implements Serializable`.', kod: `class Connection implements Serializable {
    private static final long serialVersionUID = 1L;
    String name;
    transient Socket socket; // po odczycie null, trzeba połączyć się od nowa
}` },
    { naglowek: 'Kiedy serializacja Javy, a kiedy JSON', nowyNaglowek: 'Serializacja czy JSON?', tekst: '- Dane z zewnątrz, np. z internetu: nigdy serializacja. Podrobione bajty mogą uruchomić cudzy kod.\n- Wymiana z innym programem, zapis na lata, plik czytelny dla człowieka: JSON.\n- Dane, które tworzy i czyta ten sam program w Javie, na krótko: serializacja wystarczy.\n\nJeśli musisz odczytać niepewne dane, ogranicz dozwolone klasy przez `ObjectInputFilter`.' },
    { naglowek: 'Katalog metod: ObjectOutputStream i ObjectInputStream', nowyNaglowek: 'Najważniejsze metody i wyjątki', tekst: 'Metody:\n- `writeObject(obiekt)` i `readObject()`: cały obiekt,\n- `writeInt()`, `readInt()`, `writeUTF()`, `readUTF()`: pojedyncze wartości,\n- `reset()`: zapomnij, co już zapisano w tym strumieniu,\n- `setObjectInputFilter(filtr)`: które klasy wolno odczytać.\n\nWyjątki:\n- `NotSerializableException`: jakaś klasa nie ma `Serializable`,\n- `InvalidClassException`: klasa zmieniła się od czasu zapisu,\n- `ClassNotFoundException`: program nie ma takiej klasy,\n- `StreamCorruptedException`: to nie jest plik z obiektem albo jest uszkodzony,\n- `EOFException`: nie ma więcej obiektów.', kod: `// Wolno odczytać tylko te klasy, resztę odrzuć
ObjectInputFilter filter = ObjectInputFilter.Config.createFilter(
        "app.Person;java.util.ArrayList;java.lang.*;!*");
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
    in.setObjectInputFilter(filter);
    Object data = in.readObject(); // inna klasa: InvalidClassException
}` },
    { naglowek: 'Podsumowanie', tekst: 'Serializacja zapisuje obiekt razem z tym, do czego prowadzą jego pola. Klasa i typy jej pól muszą mieć `Serializable`, a pola zbędne oznacz `transient`. Odczyt tworzy nowy obiekt bez wywołania konstruktora. Nigdy nie odczytuj tak danych z niepewnego źródła, a do wymiany i długiego przechowywania wybierz JSON.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Napisz klasę Book (tytuł, autor, rok) z Serializable. Zapisz obiekt do pliku .ser i wypisz rozmiar pliku. Zajrzyj, czy widać w nim tytuł.', hint: 'Files.readString(plik, ISO_8859_1).contains(...). Nazwy klas, pól i zwykły tekst widać gołym okiem.', solution: imp(...F, 'nio.charset.StandardCharsets') + BOOK + main(`Path file = Files.createTempFile("zad", ".ser");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    out.writeObject(new Book("Pan Tadeusz", "Adam Mickiewicz", 1834));
}
System.out.println(Files.size(file) + " bajtów");
String raw = Files.readString(file, StandardCharsets.ISO_8859_1);
System.out.println(raw.contains("Pan Tadeusz") + " " + raw.contains("author")); // true true
Files.delete(file);`, 'IOException').replace('', '') },
    2: { prompt: 'Zapisz książkę do pliku i odczytaj ją. Sprawdź przez ==, czy to ten sam obiekt, i porównaj wypisane dane.', hint: 'Wynik readObject() rzutuj na Book. Dane są takie same, ale obiekt jest nowy.', solution: imp(...F) + BOOK + FILE + main(`Path file = Files.createTempFile("zad", ".ser");
Book original = new Book("Lalka", "Bolesław Prus", 1890);
save(original, file);
Book loaded = (Book) load(file);
System.out.println(loaded);             // Lalka, Bolesław Prus, 1890
System.out.println(loaded == original); // false
Files.delete(file);`) },
    3: { prompt: 'Dodaj do klasy pole transient int views = 5 i pole String note = "brak". Zmień oba, zapisz i odczytaj obiekt. Wyjaśnij obie wartości.', hint: 'views to 0, a nie 5, bo przy odczycie nie działa ani konstruktor, ani wartości przy polach.', solution: imp(...B) + `static class Page implements Serializable {
    private static final long serialVersionUID = 1L;
    transient int views = 5;
    String note = "brak";
}

` + RW + '\n\n' + main(`Page page = new Page();
page.views = 100;
page.note = "ważne";
Page loaded = (Page) read(write(page));
System.out.println(loaded.views); // 0
System.out.println(loaded.note);  // ważne`) },
    4: { prompt: 'Zapisz listę ArrayList z trzema napisami i odczytaj ją. Potem spróbuj zapisać jej fragment z subList(0, 2). Jak to naprawić?', hint: 'subList() to tylko widok na listę i nie jest Serializable. Zapisz nową listę: new ArrayList<>(fragment).', solution: imp(...B, 'io.NotSerializableException', 'util.ArrayList', 'util.List') + RW + '\n\n' + main(`List<String> list = new ArrayList<>(List.of("jeden", "dwa", "trzy"));
System.out.println(read(write(list))); // [jeden, dwa, trzy]
List<String> part = list.subList(0, 2);
try {
    write(part);
} catch (NotSerializableException e) {
    System.out.println("nie da się: " + e.getMessage()); // java.util.ArrayList$SubList
}
System.out.println(read(write(new ArrayList<>(part)))); // [jeden, dwa]`) },
    5: { prompt: 'Zapisz tablicę int[] z 1000 liczb i te same liczby jako ArrayList<Integer>. Porównaj liczbę bajtów i sprawdź odczyt tablicy.', hint: 'Tablice też można zapisywać. Lista trzyma osobne obiekty Integer, więc wychodzi dłuższa.', solution: imp(...B, 'util.ArrayList', 'util.Arrays', 'util.List', 'util.stream.IntStream') + RW + '\n\n' + main(`int[] array = IntStream.range(0, 1000).toArray();
List<Integer> list = new ArrayList<>(IntStream.range(0, 1000).boxed().toList());
byte[] a = write(array), b = write(list);
System.out.println("tablica: " + a.length + ", lista: " + b.length); // lista zajmuje więcej
System.out.println(Arrays.equals(array, (int[]) read(a))); // true`) },
    6: { prompt: 'Klasa Order ma Serializable, ale jej pole typu Client nie. Pokaż wyjątek i odczytaj z niego, która klasa jest winna. Potem napraw.', hint: 'getMessage() podaje nazwę klasy. Dopisz implements Serializable w Client.', solution: imp(...B, 'io.NotSerializableException') + `static class Client {
    String name = "Ola";
}

static class Order implements Serializable {
    private static final long serialVersionUID = 1L;
    Client client = new Client();
}

static class GoodClient implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "Ola";
}

static class GoodOrder implements Serializable {
    private static final long serialVersionUID = 1L;
    GoodClient client = new GoodClient();
}

` + RW + '\n\n' + main(`try {
    write(new Order());
} catch (NotSerializableException e) {
    System.out.println("winna klasa: " + e.getMessage()); // kończy się na Client
}
GoodOrder loaded = (GoodOrder) read(write(new GoodOrder()));
System.out.println(loaded.client.name); // Ola`) },
    7: { prompt: 'Zapisz zwykłą klasę i rekord z tym samym sprawdzeniem w konstruktorze (wiek nieujemny). Wypisuj tekst w konstruktorze i zobacz, który działa przy odczycie.', hint: 'Zwykła klasa omija konstruktor, a rekord zawsze go wywołuje.', solution: imp(...B) + `static class PersonClass implements Serializable {
    private static final long serialVersionUID = 1L;
    final int age;

    PersonClass(int age) {
        System.out.println("konstruktor klasy");
        if (age < 0) throw new IllegalArgumentException("wiek " + age);
        this.age = age;
    }
}

record PersonRecord(int age) implements Serializable {
    PersonRecord {
        System.out.println("konstruktor rekordu");
        if (age < 0) throw new IllegalArgumentException("wiek " + age);
    }
}

` + RW + '\n\n' + main(`byte[] a = write(new PersonClass(30));
byte[] b = write(new PersonRecord(30));
System.out.println("--- odczyt");
System.out.println(((PersonClass) read(a)).age); // sama liczba 30
System.out.println(read(b));                     // najpierw „konstruktor rekordu”`) },
    8: { prompt: 'Klasa ma pole static int count. Zapisz obiekt, zmień count i odczytaj obiekt. Czy count wróci do starej wartości?', hint: 'Nie. Pole statyczne należy do klasy, więc w pliku go nie ma.', solution: imp(...B) + `static class Ticket implements Serializable {
    private static final long serialVersionUID = 1L;
    static int count;
    final int id = ++count;
}

` + RW + '\n\n' + main(`byte[] data = write(new Ticket()); // count = 1
Ticket.count = 999;
Ticket loaded = (Ticket) read(data);
System.out.println(loaded.id);    // 1 - zwykłe pole
System.out.println(Ticket.count); // 999 - pole klasy się nie zmieniło`) },
    9: { prompt: 'Napisz klasę bez equals(), odczytaj ją dwa razy z tych samych bajtów i porównaj wyniki przez == i equals(). Powtórz dla rekordu.', hint: 'Każdy odczyt tworzy nowy obiekt. Rekord ma gotowe equals(), które porównuje pola.', solution: imp(...B) + `static class City implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "Gdynia";
}

record Point(int x, int y) implements Serializable {}

` + RW + '\n\n' + main(`byte[] city = write(new City());
Object c1 = read(city), c2 = read(city);
System.out.println((c1 == c2) + " " + c1.equals(c2)); // false false
byte[] point = write(new Point(1, 2));
Object p1 = read(point), p2 = read(point);
System.out.println((p1 == p2) + " " + p1.equals(p2)); // false true`) },
    10: { prompt: 'Napisz load(plik, Klasa.class), która zwraca obiekt od razu we właściwym typie. Gdy w pliku jest coś innego, rzuć czytelny wyjątek.', hint: 'type.isInstance(obiekt) i type.cast(obiekt). Rzutowanie (T) nic by nie sprawdziło.', solution: imp(...F, 'io.InvalidObjectException') + `static void save(Object object, Path file) throws IOException {
    try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
        out.writeObject(object);
    }
}

static <T> T load(Path file, Class<T> type) throws IOException, ClassNotFoundException {
    try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
        Object object = in.readObject();
        if (!type.isInstance(object)) {
            throw new InvalidObjectException("w pliku jest " + object.getClass().getName());
        }
        return type.cast(object);
    }
}

` + main(`Path file = Files.createTempFile("zad", ".ser");
save("tekst", file);
String text = load(file, String.class);
System.out.println(text); // tekst
try {
    load(file, Integer.class);
} catch (InvalidObjectException e) {
    System.out.println(e.getMessage()); // w pliku jest java.lang.String
}
Files.delete(file);`) },
    11: { prompt: 'Pracownik ma imię, hasło (transient) i listę umiejętności. Po zapisie i odczycie sprawdź pola, a także to, czy hasła na pewno nie ma w bajtach.', hint: 'Zamień bajty na tekst w ISO_8859_1 i poszukaj hasła.', solution: imp(...B, 'nio.charset.StandardCharsets', 'util.ArrayList', 'util.List') + `static class Employee implements Serializable {
    private static final long serialVersionUID = 1L;
    String name;
    transient String password;
    List<String> skills;

    Employee(String name, String password, List<String> skills) {
        this.name = name;
        this.password = password;
        this.skills = new ArrayList<>(skills);
    }
}

` + RW + '\n\n' + main(`byte[] data = write(new Employee("Ola", "tajne123", List.of("Java", "SQL")));
Employee loaded = (Employee) read(data);
System.out.println(loaded.skills);   // [Java, SQL]
System.out.println(loaded.password); // null
String raw = new String(data, StandardCharsets.ISO_8859_1);
System.out.println(raw.contains("Java") + " " + raw.contains("tajne123")); // true false`) },
    12: { prompt: 'Dwoje pracowników ma ten sam obiekt Address. Zapisz firmę z obojgiem, odczytaj i sprawdź, że adres jest wspólny. Potem zapisz pracowników osobno i porównaj.', hint: 'Dwa osobne zapisy nic o sobie nie wiedzą, więc powstaną dwa adresy.', solution: imp(...B, 'util.ArrayList', 'util.List') + `static class Address implements Serializable {
    private static final long serialVersionUID = 1L;
    String city = "Kraków";
}

static class Employee implements Serializable {
    private static final long serialVersionUID = 1L;
    Address address;

    Employee(Address address) {
        this.address = address;
    }
}

static class Company implements Serializable {
    private static final long serialVersionUID = 1L;
    List<Employee> employees;

    Company(List<Employee> employees) {
        this.employees = new ArrayList<>(employees);
    }
}

` + RW + '\n\n' + main(`Address shared = new Address();
Employee a = new Employee(shared), b = new Employee(shared);
Company company = (Company) read(write(new Company(List.of(a, b))));
System.out.println(company.employees.get(0).address == company.employees.get(1).address); // true

Employee a2 = (Employee) read(write(a)), b2 = (Employee) read(write(b));
System.out.println(a2.address == b2.address); // false`) },
    13: { prompt: 'Zbuduj cykl: węzeł A wskazuje na B, a B na A. Zapisz A i sprawdź po odczycie, że cykl nadal działa.', hint: 'loaded.next.next == loaded. Java pamięta, co już zapisała, więc nie wpada w nieskończoną pętlę.', solution: imp(...B) + `static class Node implements Serializable {
    private static final long serialVersionUID = 1L;
    String name;
    Node next;

    Node(String name) {
        this.name = name;
    }
}

` + RW + '\n\n' + main(`Node a = new Node("A"), b = new Node("B");
a.next = b;
b.next = a;
Node loaded = (Node) read(write(a));
System.out.println(loaded.next.name);           // B
System.out.println(loaded.next.next == loaded); // true
System.out.println(loaded == a);                // false`) },
    14: { prompt: 'Prostokąt ma pola a, b i transient pole. Dopisz prywatną metodę readObject(), która po odczycie policzy pole na nowo.', hint: 'Najpierw in.defaultReadObject(), potem area = a * b. Java znajdzie tę metodę sama.', solution: imp(...B) + `static class Rectangle implements Serializable {
    private static final long serialVersionUID = 1L;
    final int a, b;
    transient int area;

    Rectangle(int a, int b) {
        this.a = a;
        this.b = b;
        area = a * b;
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject(); // wczytaj a i b
        area = a * b;
    }
}

` + RW + '\n\n' + main(`Rectangle loaded = (Rectangle) read(write(new Rectangle(3, 4)));
System.out.println(loaded.area); // 12, a bez readObject() byłoby 0`) },
    15: { prompt: 'Zapisz i odczytaj TreeSet z porządkiem malejącym. Raz podaj porządek jako lambdę, a raz jako Comparator.reverseOrder(). Czemu tylko jedno działa?', hint: 'Porządek zapisuje się razem ze zbiorem. Zwykła lambda nie jest Serializable.', solution: imp(...B, 'io.NotSerializableException', 'util.Comparator', 'util.List', 'util.TreeSet') + RW + '\n\n' + main(`TreeSet<String> bad = new TreeSet<>((x, y) -> y.compareTo(x));
bad.addAll(List.of("a", "c", "b"));
try {
    write(bad);
} catch (NotSerializableException e) {
    System.out.println("lambda nie jest Serializable");
}
TreeSet<String> good = new TreeSet<>(Comparator.reverseOrder());
good.addAll(bad);
@SuppressWarnings("unchecked")
TreeSet<String> loaded = (TreeSet<String>) read(write(good));
loaded.add("bb");
System.out.println(loaded); // [c, bb, b, a] - nadal malejąco`) },
    16: { prompt: 'W jednym otwartym strumieniu zapisz obiekt, zmień jego pole i zapisz drugi raz. Co odczytasz? Napraw przez reset().', hint: 'Strumień pamięta zapisane obiekty i za drugim razem zapisuje tylko „to samo”. Zmiana przepada.', solution: imp(...B) + `static class Counter implements Serializable {
    private static final long serialVersionUID = 1L;
    int value = 1;
}

static String test(boolean reset) throws IOException, ClassNotFoundException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    Counter counter = new Counter();
    try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
        out.writeObject(counter);
        counter.value = 2;
        if (reset) out.reset();
        out.writeObject(counter);
    }
    try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
        return ((Counter) in.readObject()).value + " " + ((Counter) in.readObject()).value;
    }
}

` + main(`System.out.println(test(false)); // 1 1 - zmiana przepadła
System.out.println(test(true));  // 1 2`) },
    17: { prompt: 'Konto ma pole enum Status. Po odczycie porównaj je przez == ze stałą. Zrób to samo dla pola String i wyjaśnij różnicę.', hint: 'Każda stała enum istnieje raz, więc Java zapisuje jej nazwę i oddaje tę samą stałą. String po odczycie to nowy obiekt.', solution: imp(...B) + `enum Status { ACTIVE, BLOCKED }

static class Account implements Serializable {
    private static final long serialVersionUID = 1L;
    Status status = Status.ACTIVE;
    String owner = "Ola";
}

` + RW + '\n\n' + main(`Account account = new Account();
Account loaded = (Account) read(write(account));
System.out.println(loaded.status == Status.ACTIVE);     // true
System.out.println(loaded.owner == account.owner);      // false
System.out.println(loaded.owner.equals(account.owner)); // true`) },
    18: { prompt: 'Zapisz rekordy Product i Order (z listą produktów) jako listę dwóch zamówień. Po odczycie policz łączną wartość.', hint: 'Oba rekordy muszą mieć implements Serializable. Listę z List.of() też można zapisać.', solution: imp(...B, 'util.List') + `record Product(String name, int price) implements Serializable {}

record Order(int id, List<Product> items) implements Serializable {}

` + RW + '\n\n' + main(`List<Order> orders = List.of(
        new Order(1, List.of(new Product("chleb", 5))),
        new Order(2, List.of(new Product("mleko", 4), new Product("ser", 12))));
@SuppressWarnings("unchecked")
List<Order> loaded = (List<Order>) read(write(orders));
int sum = 0;
for (Order order : loaded) {
    for (Product item : order.items()) sum += item.price();
}
System.out.println(loaded.equals(orders) + " " + sum); // true 21`) },
    19: { prompt: 'Zapisz obiekt z tekstem o długości 10 000 znaków: raz w zwykłym polu, raz w transient. Porównaj liczbę bajtów.', hint: 'Pole transient w ogóle nie trafia do wyniku, nawet jako null.', solution: imp(...B) + `static class Normal implements Serializable {
    private static final long serialVersionUID = 1L;
    String text = "x".repeat(10_000);
}

static class Skipped implements Serializable {
    private static final long serialVersionUID = 1L;
    transient String text = "x".repeat(10_000);
}

` + RW + '\n\n' + main(`System.out.println("zwykłe: " + write(new Normal()).length);    // ponad 10 000
System.out.println("transient: " + write(new Skipped()).length); // kilkadziesiąt`, 'IOException') },
    20: { prompt: 'Napisz klasę Store<T extends Serializable> z save() i load(). Zapisuj najpierw do pliku .tmp, żeby awaria nie zniszczyła poprzedniej wersji.', hint: 'Files.move(tmp, plik, REPLACE_EXISTING) po udanym zapisie. Brak pliku to Optional.empty().', solution: imp(...F, 'nio.file.StandardCopyOption', 'nio.file.NoSuchFileException', 'util.Optional') + `static class Store<T extends Serializable> {
    private final Path file;

    Store(Path file) {
        this.file = file;
    }

    void save(T object) throws IOException {
        Path temp = file.resolveSibling(file.getFileName() + ".tmp");
        try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(temp))) {
            out.writeObject(object);
        } catch (IOException e) {
            Files.deleteIfExists(temp);
            throw e;
        }
        Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING);
    }

    @SuppressWarnings("unchecked")
    Optional<T> load() throws IOException, ClassNotFoundException {
        try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
            return Optional.of((T) in.readObject());
        } catch (NoSuchFileException e) {
            return Optional.empty();
        }
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Store<String> store = new Store<>(dir.resolve("stan.ser"));
System.out.println(store.load()); // Optional.empty
store.save("poziom 3");
System.out.println(store.load()); // Optional[poziom 3]
Files.delete(dir.resolve("stan.ser"));
Files.delete(dir);`) },
    21: { prompt: 'Zapisz stan gry: gracze, każdy z listą przedmiotów. Użyj rekordów i porównaj całość przez equals() po odczycie.', hint: 'Rekordy i listy porównują zawartość, więc wystarczy jedno equals() na całym stanie.', solution: imp(...F, 'util.List') + `record Item(String name) implements Serializable {}

record Player(String name, int level, List<Item> items) implements Serializable {}

record GameState(List<Player> players) implements Serializable {}

` + FILE + main(`Path file = Files.createTempFile("zad", ".ser");
GameState state = new GameState(List.of(
        new Player("Ola", 5, List.of(new Item("miecz"))),
        new Player("Jan", 3, List.of(new Item("tarcza"), new Item("eliksir")))));
save(state, file);
GameState loaded = (GameState) load(file);
System.out.println(loaded.equals(state)); // true
System.out.println(loaded.players().get(1).items().size()); // 2
Files.delete(file);`) },
    22: { prompt: 'Udawaj zmianę klasy: zapisz PersonV1 (name) i w bajtach zamień nazwę klasy na PersonV2, która ma jeszcze email. Oba numery serialVersionUID to 42. Co będzie w email?', hint: 'Zamień bajty na tekst ISO_8859_1, użyj replace() i zamień z powrotem. Nazwy mają tę samą długość. Nowe pole dostanie null.', solution: imp(...B, 'nio.charset.StandardCharsets') + `static class PersonV1 implements Serializable {
    private static final long serialVersionUID = 42L;
    String name = "Ola";
}

static class PersonV2 implements Serializable {
    private static final long serialVersionUID = 42L;
    String name;
    String email = "brak";
}

` + RW + '\n\n' + main(`String raw = new String(write(new PersonV1()), StandardCharsets.ISO_8859_1);
byte[] renamed = raw.replace("PersonV1", "PersonV2").getBytes(StandardCharsets.ISO_8859_1);
PersonV2 loaded = (PersonV2) read(renamed);
System.out.println(loaded.name);  // Ola
System.out.println(loaded.email); // null - ani z pliku, ani "brak"
// Gdyby numery były różne: InvalidClassException`) },
    23: { prompt: 'Napisz deepCopy(obiekt) przez zapis i odczyt w pamięci. Zmień listę w kopii i sprawdź oryginał. Porównaj z new ArrayList<>(lista).', hint: 'new ArrayList<>() kopiuje tylko listę, a jej elementy są wspólne. deepCopy() tworzy nowe elementy.', solution: imp(...B, 'util.ArrayList', 'util.List') + RW + `

@SuppressWarnings("unchecked")
static <T extends Serializable> T deepCopy(T object) throws IOException, ClassNotFoundException {
    return (T) read(write(object));
}

` + main(`ArrayList<ArrayList<String>> original = new ArrayList<>();
original.add(new ArrayList<>(List.of("a")));
List<ArrayList<String>> shallow = new ArrayList<>(original);
List<ArrayList<String>> deep = deepCopy(original);
deep.get(0).add("głęboka");
System.out.println(original); // [[a]]
shallow.get(0).add("płytka");
System.out.println(original); // [[a, płytka]] - wspólny element`) },
    24: { prompt: 'Zrób cofanie zmian w dokumencie z polem StringBuilder: przed każdą zmianą odłóż głęboką kopię na stos. Wykonaj 3 zmiany i 2 razy cofnij.', hint: 'Deque: push() przed zmianą i pop() przy cofaniu. Bez głębokiej kopii wszystkie wersje miałyby ten sam StringBuilder.', solution: imp(...B, 'util.ArrayDeque', 'util.Deque') + `static class Document implements Serializable {
    private static final long serialVersionUID = 1L;
    final StringBuilder text = new StringBuilder();
}

` + RW + `

static class Editor {
    private final Deque<Document> history = new ArrayDeque<>();
    private Document document = new Document();

    void type(String added) throws IOException, ClassNotFoundException {
        history.push((Document) read(write(document)));
        document.text.append(added);
    }

    void undo() {
        if (!history.isEmpty()) document = history.pop();
    }
}

` + main(`Editor editor = new Editor();
editor.type("raz ");
editor.type("dwa ");
editor.type("trzy");
System.out.println(editor.document.text); // raz dwa trzy
editor.undo();
editor.undo();
System.out.println(editor.document.text); // raz`) },
    25: { prompt: 'Zapisz do jednego pliku kilka obiektów i odczytaj je wszystkie, nie znając liczby. Potem porównaj ze sposobem, w którym zapisujesz całą listę.', hint: 'Koniec poznasz po EOFException. Lista jest prostsza: jeden zapis i jeden odczyt.', solution: imp(...F, 'io.EOFException', 'util.ArrayList', 'util.List') + FILE + main(`Path file = Files.createTempFile("zad", ".ser");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    for (String s : List.of("a", "b", "c")) out.writeObject(s);
}
List<Object> all = new ArrayList<>();
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
    while (true) all.add(in.readObject());
} catch (EOFException e) {
    System.out.println(all); // [a, b, c]
}
save(new ArrayList<>(all), file);
System.out.println(load(file)); // [a, b, c] bez pętli i wyjątku
Files.delete(file);`) },
    26: { prompt: 'Napisz ObjectCache z put(), get() i delete(), gdzie każdy klucz to osobny plik .ser. Nie pozwól, żeby klucz „../x” wyszedł poza katalog.', hint: 'Dopuść tylko litery, cyfry, _ i -: key.matches("[\\\\w-]+"). Brak pliku to Optional.empty().', solution: imp(...F, 'nio.file.NoSuchFileException', 'util.Optional') + FILE + `static class ObjectCache {
    private final Path dir;

    ObjectCache(Path dir) {
        this.dir = dir;
    }

    private Path fileFor(String key) {
        if (!key.matches("[\\\\w-]+")) throw new IllegalArgumentException("zły klucz: " + key);
        return dir.resolve(key + ".ser");
    }

    void put(String key, Serializable value) throws IOException {
        save(value, fileFor(key));
    }

    Optional<Object> get(String key) throws IOException, ClassNotFoundException {
        try {
            return Optional.of(load(fileFor(key)));
        } catch (NoSuchFileException e) {
            return Optional.empty();
        }
    }

    void delete(String key) throws IOException {
        Files.deleteIfExists(fileFor(key));
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
ObjectCache cache = new ObjectCache(dir);
cache.put("wynik", 42);
System.out.println(cache.get("wynik")); // Optional[42]
cache.delete("wynik");
System.out.println(cache.get("wynik")); // Optional.empty
try {
    cache.put("../x", 1);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // zły klucz: ../x
}
Files.delete(dir);`) },
    27: { prompt: 'Uruchom dwa razy zapis z opcją APPEND, za każdym razem z nowym ObjectOutputStream. Spróbuj odczytać oba obiekty. Zaproponuj poprawny sposób dopisywania.', hint: 'Każdy nowy strumień zaczyna od nagłówka i drugi psuje odczyt: StreamCorruptedException. Wczytaj listę, dodaj i zapisz całość.', solution: imp(...F, 'io.StreamCorruptedException', 'nio.file.StandardOpenOption', 'util.ArrayList', 'util.List') + FILE + main(`Path file = Files.createTempFile("zad", ".ser");
for (String s : List.of("pierwszy", "drugi")) {
    try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file, StandardOpenOption.APPEND))) {
        out.writeObject(s);
    }
}
try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
    System.out.println(in.readObject()); // pierwszy
    System.out.println(in.readObject());
} catch (StreamCorruptedException e) {
    System.out.println("drugi nagłówek w środku pliku");
}

save(new ArrayList<>(List.of("pierwszy")), file);
@SuppressWarnings("unchecked")
List<String> list = (List<String>) load(file);
list.add("drugi");
save(list, file);
System.out.println(load(file)); // [pierwszy, drugi]
Files.delete(file);`) },
    28: { prompt: 'Zapisz osobę przez Externalizable: writeExternal() i readExternal() piszesz sam. Porównaj liczbę bajtów z Serializable. Czego wymaga ta klasa?', hint: 'Publicznego konstruktora bez argumentów, bo Java najpierw tworzy pusty obiekt. Czytaj pola w tej samej kolejności.', solution: imp(...B, 'io.Externalizable', 'io.ObjectInput', 'io.ObjectOutput') + `public static class PersonExt implements Externalizable {
    private static final long serialVersionUID = 1L;
    String name;
    int age;

    public PersonExt() {}

    PersonExt(String name, int age) {
        this.name = name;
        this.age = age;
    }

    @Override
    public void writeExternal(ObjectOutput out) throws IOException {
        out.writeUTF(name);
        out.writeInt(age);
    }

    @Override
    public void readExternal(ObjectInput in) throws IOException {
        name = in.readUTF();
        age = in.readInt();
    }
}

static class PersonSer implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "Ola";
    int age = 30;
}

` + RW + '\n\n' + main(`byte[] a = write(new PersonExt("Ola", 30)), b = write(new PersonSer());
PersonExt loaded = (PersonExt) read(a);
System.out.println(loaded.name + " " + loaded.age); // Ola 30
System.out.println(a.length < b.length); // true - bez opisu pól`) },
    29: { prompt: 'Dodaj do klasy Person metodę readObject(), która odrzuca wiek spoza 0–150. Zapisz obiekt z polem ustawionym na 999 z pominięciem konstruktora i pokaż wyjątek.', hint: 'in.defaultReadObject(), a potem throw new InvalidObjectException(...).', solution: imp(...B, 'io.InvalidObjectException') + `static class Person implements Serializable {
    private static final long serialVersionUID = 1L;
    private int age;

    Person(int age) {
        if (!valid(age)) throw new IllegalArgumentException("wiek " + age);
        this.age = age;
    }

    private static boolean valid(int age) {
        return age >= 0 && age <= 150;
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        if (!valid(age)) throw new InvalidObjectException("wiek w pliku: " + age);
    }
}

` + RW + '\n\n' + main(`System.out.println(((Person) read(write(new Person(30)))).age); // 30
Person broken = new Person(30);
broken.age = 999; // udaje podmieniony plik
try {
    read(write(broken));
} catch (InvalidObjectException e) {
    System.out.println(e.getMessage()); // wiek w pliku: 999
}`) },
    30: { prompt: 'Napisz bezpieczny odczyt: safeRead(bajty) z filtrem, który przepuszcza tylko rekord Note, ArrayList i klasy z java.lang. Sprawdź na dobrych danych i na obiekcie innej klasy.', hint: 'ObjectInputFilter.Config.createFilter("...;!*"). Wzorzec !* odrzuca całą resztę. Odmowa to InvalidClassException.', solution: imp(...B, 'io.InvalidClassException', 'io.ObjectInputFilter', 'util.ArrayList', 'util.HashMap', 'util.List', 'util.Map') + `record Note(String text) implements Serializable {}

` + RW + `

static Object safeRead(byte[] data) throws IOException, ClassNotFoundException {
    ObjectInputFilter filter = ObjectInputFilter.Config.createFilter(
            Note.class.getName() + ";java.util.ArrayList;java.lang.*;maxbytes=10000;!*");
    try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
        in.setObjectInputFilter(filter);
        return in.readObject();
    }
}

` + main(`byte[] good = write(new ArrayList<>(List.of(new Note("kup mleko"))));
System.out.println(safeRead(good)); // [Note[text=kup mleko]]
byte[] foreign = write(new HashMap<>(Map.of("a", 1)));
try {
    safeRead(foreign);
} catch (InvalidClassException e) {
    System.out.println("odrzucone"); // HashMap nie ma na liście
}
try {
    safeRead(write(new ArrayList<>(List.of(new Note("x".repeat(20_000))))));
} catch (InvalidClassException e) {
    System.out.println("za duże");
}`) },
  },
  quiz: {
    1: Q('D', 'Czym jest serializacja?', ['Usuwaniem obiektu z pamięci', 'Porównywaniem dwóch obiektów', 'Tłumaczeniem kodu na bajty', 'Zamianą obiektu na bajty'], 'Bajty można zapisać w pliku albo wysłać. Tłumaczenie kodu na bajty to kompilacja.'),
    2: Q('B', 'Co dopisać do klasy, żeby jej obiekty można było zapisać?', ['extends Object', 'implements Serializable', '@Serializable', 'implements Cloneable'], 'Bez tego writeObject() rzuci NotSerializableException.'),
    3: Q('D', 'Ile metod trzeba napisać po dodaniu implements Serializable?', ['Dwie: write i read', 'Jedną: serialize()', 'Tyle, ile jest pól', 'Żadnej'], 'Ten interfejs jest pusty. To tylko zgoda na zapisywanie obiektów klasy.'),
    4: Q('A', 'Którą klasą zapiszesz obiekt?', ['ObjectOutputStream', 'ObjectWriter', 'FileWriter', 'ObjectInputStream'], 'Output to wyjście, czyli zapis. Owija się nią inny strumień, np. do pliku.'),
    5: Q('B', 'Którą metodą odczytasz obiekt z ObjectInputStream?', ['getObject()', 'readObject()', 'loadObject()', 'next()'], 'Każde wywołanie daje kolejny zapisany obiekt.'),
    6: Q('A', 'Person p = in.readObject(); Czemu się nie kompiluje?', ['Metoda zwraca Object, trzeba rzutować', 'Metoda nic nie zwraca', 'Trzeba podać Person.class', 'Person musi być rekordem'], 'Napisz (Person) in.readObject(). Gdy w pliku jest inna klasa, poleci ClassCastException.'),
    7: Q('A', 'Skąd Java wie, które pola zapisać?', ['Sama sprawdza, jakie pola ma klasa', 'Z metody toString()', 'Z getterów', 'Z konstruktora'], 'Bierze wszystkie pola, także prywatne, oprócz static i transient.'),
    8: Q('A', 'Czy ArrayList<String> można zapisać jednym writeObject()?', ['Tak, lista i napisy są Serializable', 'Nie, trzeba w pętli', 'Tylko po zamianie na tablicę', 'Tylko pustą'], 'Tak samo działa HashMap, HashSet i większość kolekcji.'),
    9: Q('B', 'Lista ma 10 elementów, a klasa jednego nie jest Serializable. Co się stanie przy zapisie?', ['Zapisze się 9 elementów', 'NotSerializableException', 'W jego miejscu będzie null', 'Błąd kompilacji'], 'Wyjątek przerywa zapis w połowie. Taki plik nie nadaje się do odczytu.'),
    10: Q('D', 'Czy int[] można zapisać przez writeObject()?', ['Nie, tylko obiekty', 'Tak, ale po zamianie na listę', 'Nie, trzeba writeInt() w pętli', 'Tak, tablica też jest obiektem'], 'Tablica obiektów też zadziała, jeśli jej elementy są Serializable.'),
    11: Q('C', 'Co znaczy transient przy polu?', ['Pole jest stałe', 'Pole jest wspólne dla klasy', 'Pole ma być pominięte przy zapisie', 'Pole jest widoczne w wątkach'], 'Używa się go dla haseł, połączeń i wartości, które łatwo policzyć na nowo.'),
    12: Q('B', 'Pole transient String password miało wartość „abc”. Co będzie po odczycie?', ['"abc"', 'null', '""', 'Wyjątek'], 'W pliku tego pola nie ma, więc dostaje wartość domyślną.'),
    13: Q('C', 'Co wypisze:', ['5', '7', '0', 'wyjątek'], 'Pole jest transient, a wartość 5 przy polu ustawia się tylko przy new. Zostaje domyślne 0.', M('class A implements Serializable {\n    transient int x = 5;\n}', 'A a = new A();\na.x = 7;\nA b = (A) read(write(a));\nSystem.out.println(b.x);')),
    14: Q('A', 'Czy pola static trafiają do pliku?', ['Nie, należą do klasy, a nie do obiektu', 'Tak, zawsze', 'Tak, jeśli są public', 'Tylko final static'], 'Po ponownym uruchomieniu programu będą miały wartość początkową z klasy.'),
    15: Q('C', 'Zapisujesz użytkowników do pliku razem z hasłami w zwykłym polu. Co jest nie tak?', ['Plik będzie za duży', 'Hasła się nie zapiszą', 'Każdy, kto otworzy plik, je zobaczy', 'Hasła zapiszą się zaszyfrowane'], 'Serializacja niczego nie szyfruje. Zwykły tekst widać nawet w notatniku.'),
    16: Q('C', 'Pole transient ma po odczycie mieć policzoną wartość. Gdzie ją ustawić?', ['W konstruktorze', 'W toString()', 'W prywatnej metodzie readObject()', 'W polu static'], 'Najpierw wywołaj w niej in.defaultReadObject(), a potem ustaw pole.'),
    17: Q('C', 'Pole transient final List<String> tags = new ArrayList<>(). Co będzie po odczycie?', ['Pusta lista', 'Lista sprzed zapisu', 'null', 'Błąd kompilacji'], 'Wartość przy polu nadaje się tylko przy new. Pola final nie poprawisz nawet w readObject().'),
    18: Q('D', 'Czy odczyt obiektu zwykłej klasy wywołuje jej konstruktor?', ['Tak, zawsze', 'Tak, ten bez argumentów', 'Tylko gdy jest public', 'Nie'], 'Java tworzy obiekt z pominięciem konstruktora i od razu wpisuje pola.'),
    19: Q('C', 'Konstruktor pilnuje, żeby wiek nie był ujemny. Czy po odczycie z pliku może być -5?', ['Nie, konstruktor to wykryje', 'Nie, plik nie pomieści -5', 'Tak, konstruktor nie działa przy odczycie', 'Tak, ale tylko w rekordzie'], 'Wystarczy, że ktoś zmieni plik. Sprawdzaj w readObject() albo użyj rekordu.'),
    20: Q('A', 'Jak sprawdzić dane przy odczycie zwykłej klasy?', ['W prywatnej metodzie readObject()', 'W konstruktorze', 'Przez transient', 'Przez instanceof'], 'Po defaultReadObject() sprawdź pola, a dla złych rzuć InvalidObjectException.'),
    21: Q('D', 'Co wypisze:', ['konstruktor', 'konstruktor 1', '0', '1'], 'Obiekt powstał bez konstruktora. Tekst wypisany przy new pojawiłby się wcześniej, ale tu zbieramy tylko wynik odczytu.', M('class A implements Serializable {\n    static StringBuilder log = new StringBuilder();\n    int x = 1;\n    A() { log.append("konstruktor "); }\n}', 'byte[] data = write(new A());\nA.log.setLength(0);\nA b = (A) read(data);\nSystem.out.println(A.log + "" + b.x);')),
    22: Q('C', 'Do czego służy serialVersionUID?', ['Do szyfrowania', 'Do liczenia zapisanych obiektów', 'Do sprawdzenia wersji klasy', 'Do sortowania'], 'Przy odczycie numer z pliku musi zgadzać się z numerem w klasie.'),
    23: Q('B', 'Nie podałeś serialVersionUID. Co zrobi Java?', ['Nie skompiluje takiej klasy', 'Wyliczy go z budowy klasy', 'Ustawi 0', 'Zapyta przy zapisie'], 'Każda zmiana klasy może dać inny numer i stare pliki przestaną się czytać.'),
    24: Q('A', 'Dopisałeś do klasy metodę i stare pliki się nie czytają: InvalidClassException. Jak tego uniknąć?', ['Podać serialVersionUID na stałe', 'Nie pisać metod', 'Usunąć Serializable', 'Zmienić nazwę pliku'], 'Numer wyliczany przez Javę zależy także od metod. Podany na stałe zmieniasz tylko ty.'),
    25: Q('A', 'Klasa w programie ma numer 2, a w pliku jest 1. Co się stanie?', ['InvalidClassException', 'Odczyt się uda', 'Pola będą puste', 'ClassNotFoundException'], 'Java uznaje, że to niezgodne wersje, i odmawia odczytu.'),
    26: Q('A', 'Dodałeś pole email, numer wersji bez zmian. Co będzie w nim po odczycie starego pliku?', ['null', 'Pusty tekst', 'Wartość wpisana przy polu', 'Wyjątek'], 'Pliku nie da się o nie zapytać, a wartości przy polu ustawia tylko new.'),
    27: Q('C', 'Zmieniłeś nazwę klasy z Person na User i próbujesz odczytać stary plik. Co się stanie?', ['Odczyt się uda', 'Pola będą puste', 'ClassNotFoundException', 'Powstanie obiekt Person'], 'W pliku jest zapisana pełna nazwa klasy, razem z pakietem.'),
    28: Q('D', 'Rodzic nie ma Serializable, a klasa pochodna ma. Co z polami rodzica?', ['Zapiszą się', 'Zapis rzuci wyjątek', 'Będą zawsze null', 'Ustawi je konstruktor rodzica'], 'Do pliku nie trafią. Rodzic musi mieć dostępny konstruktor bez argumentów, inaczej odczyt się nie uda.'),
    29: Q('C', 'Rodzic ma Serializable. A klasa pochodna bez tego dopisku?', ['Nie da się jej zapisać', 'Zapiszą się tylko pola rodzica', 'Też jest Serializable', 'Nie skompiluje się'], 'Interfejs się dziedziczy. Dlatego każdy wyjątek w Javie jest Serializable.'),
    30: Q('C', 'Rekord implementuje Serializable. Czym różni się jego odczyt?', ['Niczym', 'Nie da się go odczytać', 'Wywołuje konstruktor', 'Pomija pola tekstowe'], 'Dzięki temu sprawdzenia z konstruktora działają także przy odczycie.'),
    31: Q('B', 'Zapisujesz zamówienie, które ma pole client. Co z klientem?', ['Trzeba zapisać go osobnym wywołaniem', 'Zapisze się razem z zamówieniem', 'Zapisze się tylko jego nazwa', 'Będzie null'], 'Java idzie po wszystkich polach, coraz głębiej. Cała ta sieć to graf obiektów.'),
    32: Q('B', 'Zapisujesz jeden mały obiekt, a plik ma 50 MB. Co jest prawdopodobne?', ['Plik jest uszkodzony', 'Prowadzi do wielu innych obiektów', 'Serializacja dodaje 50 MB', 'Zapisał się kod programu'], 'Np. pole parent wskazuje na całą aplikację. Oznacz je transient.'),
    33: Q('D', 'Dwoje pracowników ma wspólny obiekt adresu. Zapisujesz oboje jedną listą. Co będzie po odczycie?', ['Dwa osobne adresy z tymi samymi danymi', 'Drugi będzie miał null', 'Wyjątek', 'Nadal jeden wspólny adres'], 'Adres jest w pliku raz, a drugi pracownik ma tylko odwołanie do niego.'),
    34: Q('C', 'A wskazuje na B, a B na A. Co się stanie przy zapisie?', ['Nieskończona pętla', 'StackOverflowError', 'Zapisze się poprawnie', 'NotSerializableException'], 'Java pamięta, co już zapisała, i drugi raz zapisuje tylko odwołanie.'),
    35: Q('B', 'Zapisujesz ten sam obiekt dwa razy do jednego strumienia. Ile razy są w nim jego dane?', ['Dwa razy', 'Raz', 'Ani razu', 'Zależy od rozmiaru'], 'Drugi zapis to krótkie „to samo, co wcześniej”. Oba odczyty dadzą jeden obiekt.'),
    36: Q('C', 'Co wypisze:', ['1 2', '2 2', '1 1', 'wyjątek'], 'Strumień pamięta ten obiekt i drugi raz zapisuje tylko odwołanie. Pomogłoby out.reset().', M('class A implements Serializable {\n    int x = 1;\n}', 'ByteArrayOutputStream bytes = new ByteArrayOutputStream();\nObjectOutputStream out = new ObjectOutputStream(bytes);\nA a = new A();\nout.writeObject(a);\na.x = 2;\nout.writeObject(a);\nout.close();\nObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()));\nSystem.out.println(((A) in.readObject()).x + " " + ((A) in.readObject()).x);', false)),
    37: Q('B', 'Program godzinami wysyła obiekty jednym ObjectOutputStream i zużywa coraz więcej pamięci. Czemu?', ['Plik jest w pamięci', 'Strumień pamięta wszystkie zapisane obiekty', 'Brakuje flush()', 'Obiekty są kopiowane dwa razy'], 'Robi to, żeby wykrywać powtórzenia. Co jakiś czas wywołaj reset().'),
    38: Q('D', 'Lista połączona ma 100 000 węzłów, każdy wskazuje na następny. Co grozi przy zapisie?', ['Plik będzie pusty', 'Kolejność się odwróci', 'Nic', 'StackOverflowError'], 'Java zapisuje węzeł w węźle, coraz głębiej. LinkedList tego unika, bo zapisuje elementy po kolei.'),
    39: Q('B', 'Pracowników zapisujesz osobno, każdego do innego pliku. Co z ich wspólnym adresem?', ['Pozostanie wspólny', 'Powstaną dwa osobne adresy', 'Zapisze się tylko w pierwszym', 'Będzie wyjątek'], 'Dwa strumienie nic o sobie nie wiedzą. Powiązane obiekty zapisuj razem.'),
    40: Q('D', 'Co wypisze:', ['true true', 'true false', 'false false', 'false true'], 'Odczyt tworzy nowe obiekty, ale powiązania między nimi zostają takie same.', M('class N implements Serializable {\n    N next;\n}', 'N a = new N();\na.next = a;\nN b = (N) read(write(a));\nSystem.out.println((b == a) + " " + (b.next == b));')),
    41: Q('D', 'Zapisujesz obiekt klasy bez Serializable. Co poleci?', ['ClassCastException', 'InvalidClassException', 'Nic, plik będzie pusty', 'NotSerializableException'], 'W komunikacie jest nazwa klasy, której brakuje dopisku.'),
    42: Q('B', 'Metoda wywołuje writeObject(). Co trzeba obsłużyć?', ['Nic', 'IOException', 'RuntimeException', 'SerializableException'], 'NotSerializableException jest jego rodzajem, więc jeden catch wystarczy na oba.'),
    43: Q('A', 'Pole ma typ, którego nie da się zapisać. Kiedy się o tym dowiesz?', ['Dopiero przy zapisie', 'Przy kompilacji', 'Przy new', 'Przy odczycie'], 'Dlatego warto mieć test, który zapisuje i odczytuje obiekt.'),
    44: Q('D', 'NotSerializableException: java.util.Optional. O co chodzi?', ['Optional był pusty', 'Trzeba zaimportować Optional', 'Plik jest zajęty', 'Klasa ma pole typu Optional'], 'Optional jest przeznaczony na wynik metody. W polu trzymaj zwykłą wartość, która może być null.'),
    45: Q('D', 'Jaki sprawdzany wyjątek, oprócz IOException, rzuca readObject()?', ['InterruptedException', 'NullPointerException', 'NoSuchFieldException', 'ClassNotFoundException'], 'Zapisana klasa może nie istnieć w programie, który czyta plik.'),
    46: Q('A', 'Wysyłasz plik .ser koledze. Co jeszcze musi mieć, żeby go odczytać?', ['Twoje klasy', 'Nic', 'Twój komputer', 'Hasło'], 'W pliku są dane i nazwy klas, ale nie ma ich kodu.'),
    47: Q('A', 'Klasa ma pole Thread. Jak zapisać jej obiekt?', ['Oznaczyć pole transient', 'Uruchomić wątek przed zapisem', 'Nie da się w żaden sposób', 'Rzutować Thread na Serializable'], 'Wątku nie da się zamienić na dane. Po odczycie trzeba utworzyć nowy.'),
    48: Q('A', 'Otwierasz zwykły plik tekstowy przez ObjectInputStream. Co się stanie?', ['StreamCorruptedException', 'Dostaniesz String', 'Dostaniesz null', 'ClassNotFoundException'], 'Plik z obiektami zaczyna się od stałego nagłówka. Tu go brakuje, więc wyjątek rzuci już konstruktor.'),
    49: Q('A', 'Zapisałeś trzy obiekty, a czytasz cztery razy. Co się stanie za czwartym?', ['EOFException', 'null', 'Pierwszy obiekt od nowa', 'ClassNotFoundException'], 'Prościej zapisać jedną listę. Wtedy nie trzeba znać liczby obiektów.'),
    50: Q('C', 'Dopisujesz obiekt do pliku .ser z opcją APPEND i nowym ObjectOutputStream. Co wyjdzie?', ['Dwa obiekty do odczytu', 'Pusty plik', 'Odczyt drugiego się nie uda', 'Pierwszy zostanie nadpisany'], 'Nowy strumień dopisał drugi nagłówek w środku. Wczytaj listę, dodaj element i zapisz całość.'),
    51: Q('C', 'Czym Externalizable różni się od Serializable?', ['Działa tylko w sieci', 'Zapisuje dane jako tekst', 'Sam piszesz zapis i odczyt pól', 'Szyfruje dane'], 'Więcej pracy, ale wynik bywa krótszy i masz pełną kontrolę.'),
    52: Q('C', 'W writeExternal() zapisujesz imię, a potem wiek. W readExternal() czytasz odwrotnie. Co się stanie?', ['Java dopasuje po nazwach', 'Zadziała', 'Błędne dane albo wyjątek', 'Błąd kompilacji'], 'Strumień nie zna nazw pól. Kolejność musi być taka sama.'),
    53: Q('A', 'Externalizable: „no valid constructor” przy odczycie. Czego brakuje?', ['Publicznego konstruktora bez argumentów', 'Pola serialVersionUID', 'Metody toString()', 'Konstruktora ze wszystkimi polami'], 'Java najpierw tworzy pusty obiekt, a potem wywołuje readExternal().'),
    54: Q('A', 'Po co pisać w klasie prywatną metodę writeObject(ObjectOutputStream)?', ['Żeby dodać coś do zwykłego zapisu', 'Żeby obiekt był Serializable', 'Żeby zapisać pola static', 'Żeby przyspieszyć program'], 'Np. zapisać dodatkową wartość. Zwykłe pola zapisze out.defaultWriteObject().'),
    55: Q('A', 'W readObject() zapomniałeś o in.defaultReadObject(). Jaki będzie skutek?', ['Pola zostaną puste: null i 0', 'Nic się nie zmieni', 'Kod się nie skompiluje', 'Konstruktor je ustawi'], 'To ta metoda wpisuje dane z pliku do pól. Wywołaj ją na początku.'),
    56: Q('B', 'Kto wywołuje prywatną metodę readObject() w twojej klasie?', ['Ty, po odczycie', 'ObjectInputStream', 'Konstruktor', 'Kompilator'], 'Znajduje ją po nazwie i parametrze. Literówka sprawi, że po cichu nic się nie stanie.'),
    57: Q('B', 'Jak wykryć literówkę w nazwie readObject()?', ['Zrobi to kompilator', 'Testem, który zapisuje i odczytuje obiekt', 'Dodać @Override', 'Zmienić na public'], 'Dla kompilatora to zwykła metoda prywatna. @Override by się nie skompilowało, bo nic tu nie nadpisujesz.'),
    58: Q('D', 'Klasa wewnętrzna bez static ma Serializable, a klasa otaczająca nie. Zapis obiektu się nie udaje. Czemu?', ['Klas wewnętrznych nie da się zapisać', 'Brakuje konstruktora', 'Trzeba dodać transient', 'Ma ukryte odwołanie do obiektu otaczającego'], 'Java próbuje zapisać także jego. Dodaj static, wtedy odwołania nie ma.'),
    59: Q('C', 'Co wypisze:', ['Ola 0', 'null 30', 'Ola 30', 'wyjątek'], 'Prywatne pola też się zapisują, a gettery nie są do tego potrzebne.', M('class P implements Serializable {\n    private String name = "Ola";\n    private int age = 30;\n    public String toString() { return name + " " + age; }\n}', 'System.out.println(read(write(new P())));')),
    60: Q('B', 'Serializable czy Externalizable w zwykłej klasie z danymi?', ['Externalizable, bo jest nowsze', 'Serializable, bo nie wymaga pisania zapisu', 'Oba naraz', 'Żadne, zapisze się i tak'], 'Po drugie sięga się rzadko, gdy trzeba oszczędzać miejsce.'),
    61: Q('A', 'Jak przez serializację zrobić głęboką kopię obiektu?', ['Zapisać do pamięci i od razu odczytać', 'Zapisać dwa razy', 'Użyć transient', 'Wywołać reset()'], 'Odczyt tworzy wszystkie obiekty od nowa, więc kopia nie ma nic wspólnego z oryginałem.'),
    62: Q('B', 'List<User> b = new ArrayList<>(a). Zmieniasz imię użytkownika w b. Co z listą a?', ['Nic', 'Też widzi zmianę', 'Traci tego użytkownika', 'Będzie wyjątek'], 'Listy są dwie, ale użytkownicy ci sami. To płytka kopia.'),
    63: Q('B', 'Po co przy kopiowaniu ByteArrayOutputStream?', ['Szyfruje bajty', 'Bajty zostają w pamięci, bez pliku', 'Zmniejsza obiekt', 'Pomija pola transient'], 'Jest szybciej i nie trzeba nic sprzątać z dysku.'),
    64: Q('B', 'Kopia przez serializację straciła wartość jednego pola. Czemu?', ['Pole było prywatne', 'Pole było transient', 'Pole było final', 'Pole było typu int'], 'Transient jest pomijane zawsze, także przy zapisie w pamięci.'),
    65: Q('B', 'Cofanie zmian: na stos odkładasz ten sam obiekt dokumentu, bez kopii. Co się stanie po cofnięciu?', ['Wróci stara treść', 'Nic, wszystkie wersje są tym samym obiektem', 'Dokument będzie pusty', 'Będzie wyjątek'], 'Każda zmiana zmienia też „stare” wersje. Odkładaj kopię.'),
    66: Q('B', 'Trzeba kopiować miliony małych obiektów. Czy serializacja to dobry sposób?', ['Tak, jest najszybsza', 'Nie, jest wolna, lepszy konstruktor kopiujący', 'Tak, ale tylko do pliku', 'Nie, bo gubi pola prywatne'], 'Wygodna w teście. W zwykłym kodzie szybszy i czytelniejszy jest new Punkt(stary).'),
    67: Q('D', 'Lista 100 000 rekordów w jednym pliku .ser. Dodajesz jeden. Co trzeba zrobić?', ['Dopisać go na końcu', 'Zmienić tylko nagłówek', 'Nic, zapisze się sam', 'Zapisać całą listę od nowa'], 'Przy częstych zmianach użyj bazy danych.'),
    68: Q('D', 'Czego nie da ci plik .ser, a da baza danych?', ['Zapisu tekstu', 'Zapisu liczb', 'Odczytu po restarcie', 'Wyszukiwania bez wczytania całości'], 'Baza pilnuje też zapisu przez wielu użytkowników naraz.'),
    69: Q('B', 'Nowa wersja programu nie czyta zapisanej gry sprzed roku. Jak było tego uniknąć?', ['Zapisywać częściej', 'Użyć JSON-a zamiast serializacji', 'Zapisywać w dwóch plikach', 'Nazwać plik inaczej'], 'Plik .ser jest mocno związany z budową klas. JSON zniesie zmianę nazwy klasy i pakietu.'),
    70: Q('A', 'Program zawiesił się w trakcie zapisu stan.ser i plik jest uszkodzony. Jak temu zapobiec?', ['Zapisać do .tmp i podmienić', 'Zapisywać dwa razy ten sam plik', 'Dodać transient', 'Używać większego bufora'], 'Stara wersja zostaje, dopóki nowa nie jest kompletna.'),
    71: Q('D', 'HashMap<User, String>. Co musi być Serializable, żeby zapisać mapę?', ['Tylko wartości', 'Tylko klucze', 'Nic, wystarczy sama mapa', 'Klucze i wartości'], 'Mapa zapisuje każdą parę. String już jest, a User musi mieć dopisek.'),
    72: Q('C', 'Czy enum trzeba oznaczyć implements Serializable?', ['Tak, zawsze', 'Tak, jeśli ma pola', 'Nie, każdy enum już jest', 'Nie, ale enumów nie da się zapisać'], 'Do pliku trafia tylko nazwa stałej, a przy odczycie dostajesz tę samą stałą z programu.'),
    73: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', 'null'], 'Każda stała enum istnieje w programie raz. Odczyt oddaje właśnie ją, a nie kopię.', M('enum Color { RED, GREEN }', 'Object c = read(write(Color.RED));\nSystem.out.println(c == Color.RED);')),
    74: Q('C', 'Zapisałeś stałą Status.NEW, a potem zmieniłeś jej nazwę na CREATED. Co przy odczycie?', ['Dostaniesz CREATED', 'Dostaniesz null', 'Wyjątek, bo nie ma stałej NEW', 'Dostaniesz pierwszą stałą'], 'Liczy się nazwa. Zmiana kolejności stałych nie szkodzi. Poleci InvalidObjectException.'),
    75: Q('B', 'Pole ma typ List<String>, a List nie rozszerza Serializable. Czy zapis się uda?', ['Nie, nigdy', 'Tak, jeśli obiekt w polu jest Serializable', 'Tak, zawsze', 'Tylko gdy lista jest pusta'], 'Liczy się prawdziwy obiekt, np. ArrayList, a nie typ pola.'),
    76: Q('C', 'Zapisujesz list.subList(0, 3) i dostajesz NotSerializableException. Co zrobić?', ['Wydłużyć listę', 'Dodać transient', 'Zapisać new ArrayList<>(list.subList(0, 3))', 'Rzutować na Serializable'], 'subList() to tylko widok na inną listę. Podobnie jest z keySet() i values() z mapy.'),
    77: Q('D', 'Które z tych pól uniemożliwi zapis obiektu?', ['LocalDate date', 'BigDecimal price', 'String[] tags', 'Path file'], 'Path nie jest Serializable. Trzymaj ścieżkę jako String.'),
    78: Q('A', 'TreeSet z porządkiem Comparator.reverseOrder(). Czy po odczycie nadal sortuje malejąco?', ['Tak, porządek zapisuje się razem ze zbiorem', 'Nie, wraca do rosnącego', 'Nie, elementy są w losowej kolejności', 'Zapis się nie uda'], 'Nowe elementy też trafią na właściwe miejsce.'),
    79: Q('B', 'TreeSet z porządkiem podanym jako zwykła lambda. Co się stanie przy zapisie?', ['Zapisze się bez porządku', 'NotSerializableException', 'Zapisze się poprawnie', 'Błąd kompilacji'], 'Zbiór zapisuje swój Comparator, a zwykła lambda nie jest Serializable. Użyj gotowego Comparator.reverseOrder().'),
    80: Q('B', 'Czy strumień list.stream() można zapisać do pliku .ser?', ['Tak, z elementami', 'Nie, najpierw zbierz wynik do listy', 'Tak, ale tylko raz', 'Nie, trzeba dodać @Serial'], 'Stream to przepis na przetworzenie danych, a nie dane.'),
    81: Q('C', 'Czemu readObject() na danych z internetu jest niebezpieczne?', ['Dane mogą być za krótkie', 'Połączenie bywa wolne', 'Podrobione bajty mogą uruchomić cudzy kod', 'Java ich nie rozpozna'], 'Nadawca wybiera, jakie obiekty powstaną. Ten błąd był przyczyną wielu głośnych włamań.'),
    82: Q('C', 'Rzutujesz wynik readObject() na Person. Czy to chroni przed złośliwym obiektem?', ['Tak, wyjątek go zatrzyma', 'Tak, jeśli Person jest final', 'Nie, obiekt powstaje przed rzutowaniem', 'Nie, bo Person może być null'], 'Szkoda mogła się już stać w trakcie odczytu. Klasy trzeba ograniczyć wcześniej, filtrem.'),
    83: Q('A', 'Aplikacja ma przyjmować dane od użytkowników. Co wybrać?', ['JSON', 'Serializację z rzutowaniem', 'Serializację z transient', 'Pliki .class'], 'Z JSON-a powstają tylko dane klas, które wskażesz. Same wartości i tak sprawdź.'),
    84: Q('C', 'Filtr „app.Note;java.lang.*;!*”. Co znaczy !* na końcu?', ['Przepuść wszystko', 'Przepuść Note dwa razy', 'Odrzuć całą resztę', 'Odrzuć java.lang'], 'Wzorce działają od lewej, a pierwszy pasujący decyduje. Bez końcówki inne klasy by przeszły.'),
    85: Q('D', 'Czy transient wystarczy, żeby hasło było bezpieczne?', ['Tak, zawsze', 'Tak, bo jest zaszyfrowane', 'Tak, jeśli jest też private', 'Nie, chroni tylko ten zapis'], 'Hasło nadal może trafić do logu albo do JSON-a. Przechowuj tylko jego skrót.'),
    86: Q('A', 'Czym ograniczysz klasy, które wolno odczytać?', ['ObjectInputFilter', 'transient', 'serialVersionUID', '@SuppressWarnings'], 'Można go ustawić dla jednego strumienia albo dla całego programu.'),
    87: Q('A', 'Które dane można bezpiecznie odczytać przez readObject()?', ['Zapisane przed chwilą przez ten sam program, bez dostępu innych', 'Przesłane przez użytkownika', 'Z ciasteczka w przeglądarce', 'Z załącznika do maila'], 'Zadaj sobie pytanie: czy ktoś obcy mógł zmienić te bajty?'),
    88: Q('B', 'Czy podpisanie pliku .ser hasłem w nazwie coś zabezpiecza?', ['Tak, nikt go nie otworzy', 'Nie, treść nadal można zmienić', 'Tak, Java sprawdza nazwę', 'Nie, ale szyfruje dane'], 'Nazwa pliku nie ma wpływu na jego zawartość.'),
    89: Q('D', 'Zaczynasz nowy projekt i chcesz przechowywać zamówienia. Co wybrać?', ['Plik .ser na dysku', 'Pola static', 'Zrzut pamięci', 'Bazę danych albo JSON'], 'Zamówienia przetrwają zmianę klas, a odczytają je też inne programy.'),
    90: Q('D', 'W starym projekcie widzisz readObject() na danych z sieci. Co zrobić najpierw?', ['Nic, skoro działa', 'Dodać więcej klas Serializable', 'Zmienić nazwy klas', 'Zgłosić to i ograniczyć klasy filtrem'], 'Filtr zmniejsza ryzyko od razu. Docelowo zamień to na JSON.'),
    91: Q('D', 'Co wypisze:', ['true', 'wyjątek', 'null', 'false'], 'Odczyt zawsze tworzy nowy obiekt. Zawartość porównasz przez equals().', M('', 'List<String> a = new ArrayList<>(List.of("x"));\nObject b = read(write(a));\nSystem.out.println(a == b);')),
    92: Q('A', 'Dodajesz Serializable do klasy. Co warto dopisać od razu?', ['serialVersionUID', 'transient przy każdym polu', 'Metodę serialize()', 'Pusty konstruktor'], 'Stały numer pozwoli później dodać pole bez psucia starych plików.'),
    93: Q('D', 'Java 25, plik w UTF-8. Czemu plik .ser otwarty w notatniku wygląda dziwnie?', ['Złe kodowanie tekstu', 'Plik jest uszkodzony', 'Jest zaszyfrowany', 'To dane binarne, a nie tekst'], 'Widać w nim nazwy klas i napisy, ale liczby są zapisane jako bajty.'),
    94: Q('B', 'Program w Pythonie ma czytać dane z twojego. Co zapisać?', ['Plik .ser', 'JSON', 'Plik .class', 'Wynik hashCode()'], 'Format .ser jest wewnętrzną sprawą Javy. JSON odczyta prawie każdy język.'),
    95: Q('D', 'in.readObject() rzuca ClassCastException przy rzutowaniu na List<Person>. Co jest w pliku?', ['Pusta lista', 'Lista napisów', 'Nic', 'Coś, co nie jest listą'], 'Typu elementów Java tu nie sprawdza. Lista napisów wyszłaby dopiero przy użyciu elementu.'),
    96: Q('A', '@SuppressWarnings("unchecked") przy (List<Person>) in.readObject(). Co to znaczy?', ['Wiem, że typ elementów nie jest sprawdzany', 'Wyłącz wyjątki', 'Sprawdź każdy element', 'Lista ma być tylko do odczytu'], 'Ukrywa ostrzeżenie kompilatora, ale niczego nie naprawia.'),
    97: Q('D', 'Metoda przyjmuje <T extends Serializable>. Przekazujesz ArrayList z obiektami Thread. Co się stanie?', ['Błąd kompilacji', 'Zapis się uda', 'Thread zostanie pominięty', 'NotSerializableException przy zapisie'], 'Kompilator widzi tylko listę, która jest Serializable. Do elementów nie zagląda.'),
    98: Q('C', 'Zapomniałeś zamknąć ObjectOutputStream i plik jest niepełny. Czemu?', ['Zapisuje dopiero przy odczycie', 'System go usunął', 'Część danych została w buforze', 'Brakuje serialVersionUID'], 'Użyj try z zasobami, a strumień zawsze się zamknie.'),
    99: Q('C', 'Obiekt zapisuje się poprawnie, ale po odczycie metoda rzuca NullPointerException. Co sprawdzić?', ['Rozmiar pliku', 'Nazwę pliku', 'Czy używa pola transient', 'Czy klasa jest public'], 'Takie pole jest po odczycie puste. Ustaw je w readObject().'),
    100: Q('D', 'Który opis serializacji Javy jest najlepszy?', ['Najlepszy sposób na każdy zapis', 'Zamiennik bazy danych', 'Format do wymiany z innymi językami', 'Wygodna wewnątrz jednego programu, ryzykowna na zewnątrz'], 'Zna cały obiekt i jego powiązania, ale wiąże dane z klasami i nie nadaje się do obcych danych.'),
  },
  grafiki: [
    { plik: 'q-powtorka', pytania: [35, 36, 37], svg: ['warstwy', { title: 'Ten sam obiekt zapisany dwa razy',
      alt: 'Pierwszy zapis x=1. Zmiana na 2. Drugi zapis to tylko odwołanie, więc odczyt da 1. Po reset zapisze się 2.',
      rows: [{ name: 'writeObject(a)', desc: 'a.x = 1, pełny zapis', tag: 'x = 1', tone: 'ok' }, { name: 'a.x = 2', desc: 'zmiana tylko w pamięci', tag: 'plik bez zmian', tone: 'net' }, { name: 'writeObject(a)', desc: 'zapis: to samo, co wcześniej', tag: 'nadal x = 1', tone: 'no' }, { name: 'reset() i zapis', desc: 'strumień zapomniał o obiekcie', tag: 'x = 2', tone: 'ok' }], note: 'Dzięki tej pamięci działają też cykle i wspólne obiekty.' }] },
    { plik: 'q-konstruktor', pytania: [18, 19, 21, 30], svg: ['warstwy', { title: 'Czy działa konstruktor?',
      alt: 'Przy new tak. Przy odczycie zwykłej klasy nie. Przy odczycie rekordu tak.',
      rows: [{ name: 'new Person(-5)', desc: 'sprawdzenie działa', tag: 'wyjątek', tone: 'ok' }, { name: 'odczyt klasy', desc: 'konstruktor pominięty', tag: 'wiek = -5', tone: 'no' }, { name: 'odczyt rekordu', desc: 'konstruktor wywołany', tag: 'wyjątek', tone: 'ok' }], note: 'W zwykłej klasie sprawdzaj dane w metodzie readObject().' }] },
    { plik: 'q-da-sie', pytania: [44, 47, 76, 77, 80], svg: ['warstwy', { title: 'Co można zapisać?',
      alt: 'String, liczby, daty, enumy, ArrayList i tablice tak. Optional, Path, Thread, subList i Stream nie.',
      rows: [{ name: 'wartości', desc: 'String, Integer, LocalDate, enum', tag: 'tak', tone: 'ok' }, { name: 'zbiory', desc: 'ArrayList, HashMap, List.of(), tablice', tag: 'tak', tone: 'ok' }, { name: 'widoki', desc: 'subList(), keySet(), stream()', tag: 'nie', tone: 'no' }, { name: 'zasoby', desc: 'Thread, Socket, otwarty plik', tag: 'nie', tone: 'no' }, { name: 'inne', desc: 'Optional, Path', tag: 'nie', tone: 'no' }], note: 'Zbiór da się zapisać tylko wtedy, gdy da się zapisać każdy element.' }] },
    { plik: 'q-wyjatki', pytania: [25, 27, 41, 48, 49], svg: ['warstwy', { title: 'Co mówi wyjątek?',
      alt: 'NotSerializable brak dopisku, InvalidClass inna wersja, ClassNotFound brak klasy, StreamCorrupted to nie plik z obiektem, EOF koniec.',
      rows: [{ name: 'NotSerializable', desc: 'klasa nie ma dopisku Serializable', tag: 'zapis', tone: 'host' }, { name: 'InvalidClass', desc: 'klasa zmieniła się od zapisu', tag: 'odczyt', tone: 'no' }, { name: 'ClassNotFound', desc: 'program nie ma takiej klasy', tag: 'odczyt', tone: 'no' }, { name: 'StreamCorrupted', desc: 'to nie jest plik z obiektem', tag: 'odczyt', tone: 'no' }, { name: 'EOF', desc: 'nie ma więcej obiektów', tag: 'odczyt', tone: 'net' }], note: 'Pełne nazwy kończą się na Exception.' }] },
    { plik: 'q-kopia', pytania: [61, 62, 65], svg: ['warstwy', { title: 'Trzy sposoby na „kopię” listy',
      alt: 'Przypisanie nie kopiuje niczego, new ArrayList kopiuje listę, serializacja listę i elementy.',
      rows: [{ name: 'b = a', desc: 'ta sama lista, ci sami użytkownicy', tag: 'żadna kopia', tone: 'no' }, { name: 'new ArrayList<>(a)', desc: 'nowa lista, ci sami użytkownicy', tag: 'płytka', tone: 'host' }, { name: 'zapis i odczyt', desc: 'nowa lista, nowi użytkownicy', tag: 'głęboka', tone: 'ok' }], note: 'Zmiana użytkownika nie dotknie oryginału tylko przy głębokiej kopii.' }] },
    { plik: 'q-obce', pytania: [81, 82, 87], svg: ['przeplyw', { title: 'Czemu rzutowanie nie chroni',
      alt: 'Obce bajty, readObject tworzy dowolne obiekty i uruchamia ich kod, dopiero potem rzutowanie.',
      steps: [{ code: 'obce bajty', lines: ['nadawca wybrał', 'klasy'], tone: 'host' }, { code: 'readObject()', lines: ['obiekty powstają,', 'kod już działa'], tone: 'no' }, { code: '(Person)', lines: ['sprawdzenie', 'za późno'], tone: 'net' }],
      note: 'Filtr ObjectInputFilter działa wcześniej, zanim obiekt powstanie.' }] },
  ],
};
