// 04/20 Gson
const R = String.raw;
const G = 'com.google.gson.Gson', GB = 'com.google.gson.GsonBuilder', TT = 'com.google.gson.reflect.TypeToken', JSE = 'com.google.gson.JsonSyntaxException';
const LI = 'java.util.List', FI = 'java.nio.file.Files', PA = 'java.nio.file.Path', IOE = 'java.io.IOException', RD = 'java.io.Reader', WR = 'java.io.Writer';
const imp = (...n) => [...new Set(n)].sort().map(x => `import ${x};\n`).join('') + '\n';
const main = (body, wyj) => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const GSON = 'static final Gson GSON = new Gson();\n\n';
const BOOK = 'record Book(String title, String author, int year) {}\n\n';
const BOOKS = `List<Book> books = List.of(
        new Book("Lód", "Jacek Dukaj", 2007),
        new Book("Solaris", "Stanisław Lem", 1961),
        new Book("Empuzjon", "Olga Tokarczuk", 2022));`;
const SL = `static void save(List<Book> books, Path file) throws IOException {
    try (Writer writer = Files.newBufferedWriter(file)) {
        GSON.toJson(books, writer);
    }
}

static List<Book> load(Path file) throws IOException {
    if (Files.notExists(file)) return List.of();
    try (Reader reader = Files.newBufferedReader(file)) {
        List<Book> books = GSON.fromJson(reader, new TypeToken<List<Book>>() {});
        return books == null ? List.of() : books; // pusty plik daje null
    }
}

`;
const SLI = [G, TT, LI, FI, PA, IOE, RD, WR];
const M = (klasy, main) => 'import com.google.gson.*;\nimport com.google.gson.reflect.TypeToken;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Składanie JSON-a ręcznie psuje się na pierwszym cudzysłowie w danych. Gson zamienia obiekt na JSON i z powrotem jedną metodą. Poznasz też miejsca, w których po cichu daje coś innego, niż oczekujesz.' },
    { naglowek: 'Czym jest Gson — i czym NIE jest', nowyNaglowek: 'Biblioteka od Google', tekst: 'Gson zagląda do klasy w działającym programie, bierze nazwy pól i robi z nich nazwy w JSON. Gettery nie są potrzebne, a pola mogą być prywatne.\n\nNie jest częścią Javy. Trzeba go dopisać do `pom.xml`:', kod: `<dependency>
    <groupId>com.google.code.gson</groupId>
    <artifactId>gson</artifactId>
    <version>2.11.0</version>
</dependency>` },
    { naglowek: 'Gson jako tłumacz z aparatem rentgenowskim', nowyNaglowek: 'Jak pakowanie mebla', tekst: '`toJson()` rozkłada mebel na opisane części i pakuje do paczki. `fromJson()` składa go z powrotem, ale musisz podać, co ma powstać. Same części nie powiedzą, czy to szafa, czy biurko.' },
    { naglowek: 'Dwa kierunki konwersji', nowyNaglowek: 'Dwie metody', tekst: 'Do odczytu zawsze podajesz typ, bo w JSON-ie nie ma nazwy klasy:', kod: `String json = gson.toJson(book);           // obiekt -> tekst
Book book = gson.fromJson(json, Book.class); // tekst -> obiekt`, grafika: { plik: 'kierunki', svg: ['przeplyw', { title: 'Obiekt, tekst i znowu obiekt',
      alt: 'Obiekt przez toJson staje się tekstem, fromJson z podaną klasą tworzy nowy obiekt.',
      steps: [{ code: 'Book', lines: ['obiekt', 'w Javie'], tone: 'net' }, { code: 'toJson()', lines: ['pola na', 'nazwy'], tone: 'vio' }, { code: '{"year":2007}', lines: ['tekst, bez', 'nazwy klasy'], tone: 'host' }, { code: 'fromJson()', lines: ['podajesz', 'Book.class'], tone: 'vio' }, { code: 'nowy Book', lines: ['równy,', 'ale inny obiekt'], tone: 'ok' }],
      note: 'Klasę podajesz sam, bo w tekście jej nie ma.' }] } },
    { naglowek: 'Podstawowe toJson()/fromJson()', nowyNaglowek: 'Pierwszy przykład', tekst: 'Gson obsługuje rekordy od wersji 2.10. Rekordy mają gotowe `equals()`, więc łatwo sprawdzić wynik:', kod: `record Person(String name, int age) {}

Gson gson = new Gson();
Person ola = new Person("Ola", 30);

String json = gson.toJson(ola); // {"name":"Ola","age":30}
Person copy = gson.fromJson(json, Person.class);
System.out.println(ola.equals(copy)); // true` },
    { naglowek: 'Praktyczny przypadek: zapis i odczyt JSON-a z pliku', nowyNaglowek: 'Praktyka: zapis do pliku', tekst: 'Gson pisze prosto do pliku, bez składania całego tekstu w pamięci. `Files.newBufferedWriter()` używa UTF-8, więc polskie litery są bezpieczne.', kod: `Gson pretty = new GsonBuilder().setPrettyPrinting().create();

try (Writer writer = Files.newBufferedWriter(file)) {
    pretty.toJson(people, writer);
}
try (Reader reader = Files.newBufferedReader(file)) {
    List<Person> people = pretty.fromJson(reader, new TypeToken<List<Person>>() {});
}` },
    { naglowek: 'Co dzieje się przy deserializacji List<Osoba> BEZ TypeToken', nowyNaglowek: 'Skąd Gson ma wiedzieć, co jest na liście?', tekst: '1. Napis `List<Person>` widzi kompilator. W działającym programie zostaje samo `List`.\n2. `fromJson(json, List.class)` mówi więc tylko: „zrób listę”.\n3. Gson nie zna klasy elementów i każdy zamienia na mapę.\n4. Program się kompiluje, a wyjątek pojawia się dopiero przy użyciu elementu.\n5. `new TypeToken<List<Person>>() {}` tworzy małą podklasę, w której pełny typ zostaje zapisany. Stąd puste klamry na końcu.', grafika: { plik: 'typ', svg: ['warstwy', { title: 'Co powstanie z [{"name":"Ola"}]?',
      alt: 'List.class daje mapy, Person tablica i TypeToken dają obiekty Person.',
      rows: [{ name: 'List.class', desc: 'elementy to mapy', tag: 'źle', tone: 'no' }, { name: 'Person[].class', desc: 'tablica obiektów Person', tag: 'dobrze', tone: 'ok' }, { name: 'TypeToken', desc: 'lista obiektów Person', tag: 'dobrze', tone: 'ok' }], note: 'Pełny zapis: new TypeToken<List<Person>>() {}' }] } },
    { naglowek: 'GsonBuilder konfiguruje zachowanie Gson', nowyNaglowek: 'Ustawienia', tekst: '`new Gson()` pisze w jednej linii i pomija pola z `null`. `GsonBuilder` to zmienia:\n- `setPrettyPrinting()`: wcięcia,\n- `serializeNulls()`: pokazuj też `null`,\n- `disableHtmlEscaping()`: bez tego `&` i `<` w tekstach zamieniają się na `\\u0026` i `\\u003c`,\n- `registerTypeAdapter(...)`: własny zapis typu, np. `LocalDate`.\n\nPrzy polu możesz wpisać `@SerializedName("full_name")`, gdy w JSON-ie nazwa jest inna.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Program na komputerze zapisuje ustawienia.\n- Aplikacja na Androida czyta odpowiedzi serwera.\n- Test porównuje oczekiwane dane z pliku.\n- Małe narzędzie, w którym nie chcesz Springa.' },
    { naglowek: 'Pułapka: deserializacja typu generycznego bez TypeToken', nowyNaglowek: 'Pułapka: Gson dużo wybacza', tekst: '- Brakuje pola albo jest literówka w nazwie: dostajesz `null` lub `0`, bez błędu.\n- Nieznane pole w JSON-ie: pominięte.\n- Nieznana wartość enuma: `null`.\n- Pusty tekst: cały wynik to `null`.\n- Lista bez podanego typu elementów: mapy zamiast obiektów.\n\nDlatego po odczycie sprawdzaj wymagane pola.' },
    { naglowek: 'fromJson bez TypeToken dla listy obiektów', nowyNaglowek: 'Lista bez typu elementów', tekst: 'Kompilator tylko ostrzega. Wyjątek poleci w ostatniej linii:', kod: `String json = """
        [{"name": "Ola", "age": 30}]""";
List<Person> people = gson.fromJson(json, List.class);
Person first = people.get(0); // ClassCastException: to mapa, a nie Person` },
    { naglowek: 'Naprawa: TypeToken przechwytuje pełny typ generyczny', nowyNaglowek: 'Naprawa: podaj pełny typ', tekst: 'Dla list i map użyj `TypeToken`. Dla listy możesz też odczytać tablicę:', kod: `List<Person> people = gson.fromJson(json, new TypeToken<List<Person>>() {});
Person first = people.get(0); // Person[name=Ola, age=30]

List<Person> same = List.of(gson.fromJson(json, Person[].class));` },
    { naglowek: 'Kiedy Gson', nowyNaglowek: 'Gson czy Jackson?', tekst: 'Gson: małe programy, Android, prosty zapis i odczyt. Mało ustawień i jeden mały plik.\n\nJackson: aplikacje w Springu, bo już tam jest, oraz projekty z datami i wieloma ustawieniami. Poznasz go w następnej lekcji. Nie ma sensu używać obu naraz.' },
    { naglowek: 'Katalog metod: Gson i GsonBuilder', nowyNaglowek: 'Ściąga', tekst: 'Zapis: `toJson(obiekt)` zwraca tekst, `toJson(obiekt, writer)` pisze do pliku.\n\nOdczyt: `fromJson(tekst, Klasa.class)`, a dla list i map `fromJson(tekst, new TypeToken<...>() {})`. Zamiast tekstu możesz podać `Reader`. W starszym kodzie zobaczysz jeszcze `.getType()` na końcu, działa tak samo.\n\nBez klasy: `JsonParser.parseString(tekst)` daje drzewo, po którym chodzisz metodami `getAsJsonObject()` i `get("nazwa")`.\n\nJeden obiekt `Gson` wystarczy na cały program. Może go używać wiele wątków.', kod: `JsonObject root = JsonParser.parseString("""
        {"user": {"name": "Ola"}, "tags": ["a", "b"]}""").getAsJsonObject();

String name = root.getAsJsonObject("user").get("name").getAsString(); // Ola
int count = root.getAsJsonArray("tags").size();                       // 2
JsonElement missing = root.get("age");                                // null` },
    { naglowek: 'Podsumowanie', tekst: '`toJson()` zamienia obiekt na JSON, `fromJson()` robi odwrotnie i potrzebuje typu. Dla list i map podaj `TypeToken`. `GsonBuilder` ustawia wcięcia, `null` i własne typy. Gson nie zgłasza brakujących ani źle nazwanych pól, więc sprawdź dane po odczycie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Rekord Book ma tytuł, autora i rok. Zamień książkę „Lód” Jacka Dukaja z 2007 roku na JSON i wypisz.', hint: 'new Gson().toJson(book). Nazwy w JSON biorą się z nazw składników rekordu.', solution: imp(G) + BOOK + main(`System.out.println(new Gson().toJson(new Book("Lód", "Jacek Dukaj", 2007)));
// {"title":"Lód","author":"Jacek Dukaj","year":2007}`) },
    2: { prompt: 'Zamień JSON książki „Solaris” na obiekt. Potem podaj zepsuty JSON (brak zamykającej klamry) i wypisz własny komunikat zamiast stosu wywołań.', hint: 'Zły zapis daje JsonSyntaxException. To wyjątek, którego kompilator nie każe łapać.', solution: imp(G, JSE) + BOOK + GSON + `static void show(String json) {
    try {
        System.out.println(GSON.fromJson(json, Book.class));
    } catch (JsonSyntaxException e) {
        System.out.println("zły JSON");
    }
}

` + main(`show("""
        {"title": "Solaris", "author": "Stanisław Lem", "year": 1961}""");
show("""
        {"title": "Solaris" """);`) },
    3: { prompt: 'Zamień książkę na JSON i z powrotem. Porównaj wynik z oryginałem przez equals() i przez ==.', hint: 'Rekord porównuje pola, więc equals() daje true. Obiekt jest jednak nowy, dlatego == daje false.', solution: imp(G) + BOOK + GSON + main(`Book book = new Book("Lód", "Jacek Dukaj", 2007);
Book copy = GSON.fromJson(GSON.toJson(book), Book.class);
System.out.println(book.equals(copy)); // true
System.out.println(book == copy);      // false`) },
    4: { prompt: 'Wypisz tę samą książkę w jednej linii i z wcięciami. Sprawdź, że oba teksty dają po odczycie równe obiekty.', hint: 'new GsonBuilder().setPrettyPrinting().create(). Wcięcia nie zmieniają danych.', solution: imp(G, GB) + BOOK + main(`Gson compact = new Gson();
Gson pretty = new GsonBuilder().setPrettyPrinting().create();
Book book = new Book("Lód", "Jacek Dukaj", 2007);
System.out.println(compact.toJson(book));
System.out.println(pretty.toJson(book));
Book a = compact.fromJson(compact.toJson(book), Book.class);
Book b = compact.fromJson(pretty.toJson(book), Book.class);
System.out.println(a.equals(b)); // true`) },
    5: { prompt: 'Kontakt ma imię i e-mail równy null. Porównaj zwykły zapis z serializeNulls(). Kiedy odbiorca potrzebuje jawnego null?', hint: 'Gdy null znaczy „wyczyść pole”. Brak pola znaczyłby „bez zmian”.', solution: imp(G, GB) + `record Contact(String name, String email) {}

` + main(`Contact contact = new Contact("Jan", null);
System.out.println(new Gson().toJson(contact)); // {"name":"Jan"}
System.out.println(new GsonBuilder().serializeNulls().create().toJson(contact)); // {"name":"Jan","email":null}`) },
    6: { prompt: 'Zamień na JSON listę filmów, w tym „Thelma & Louise”. Wyjaśnij, skąd wziął się dziwny zapis, i wyłącz go. Sprawdź, że oba teksty znaczą to samo.', hint: 'Gson zamienia & < > = i apostrof na \\u0026 itd., żeby tekst był bezpieczny w stronie HTML. Służy do tego disableHtmlEscaping().', solution: imp(G, GB, LI) + main(R`List<String> movies = List.of("Matrix", "Thelma & Louise");
String safe = new Gson().toJson(movies);
String plain = new GsonBuilder().disableHtmlEscaping().create().toJson(movies);
System.out.println(safe);  // ["Matrix","Thelma \u0026 Louise"]
System.out.println(plain); // ["Matrix","Thelma & Louise"]
String[] a = new Gson().fromJson(safe, String[].class);
System.out.println(a[1]);  // Thelma & Louise`.replace(R`Thelma \u0026`, 'Thelma ' + '\\' + 'u0026')) },
    7: { prompt: 'Zamień [10, 20, 30] na int[] i policz sumę. Potem spróbuj z [10, "a"] i z [10, "20"]. Które się uda?', hint: 'Tekst "20" Gson sam zamieni na liczbę, a "a" da JsonSyntaxException.', solution: imp(G, JSE, 'java.util.Arrays', LI) + GSON + main(R`for (String json : List.of("[10, 20, 30]", "[10, \"20\"]", "[10, \"a\"]")) {
    try {
        int[] numbers = GSON.fromJson(json, int[].class);
        System.out.println(json + " -> " + Arrays.stream(numbers).sum());
    } catch (JsonSyntaxException e) {
        System.out.println(json + " -> to nie są same liczby");
    }
}`) },
    8: { prompt: 'Zamień {"id": 5, "name": "Ola"} na mapę przez Map.class. Czemu id to 5.0? Popraw to ustawieniem w GsonBuilder.', hint: 'Bez podanego typu Gson każdą liczbę zamienia na Double. Użyj setObjectToNumberStrategy(ToNumberPolicy.LONG_OR_DOUBLE).', solution: imp(G, GB, TT, 'com.google.gson.ToNumberPolicy', 'java.util.Map') + main(`String json = """
        {"id": 5, "name": "Ola"}""";
Map<?, ?> raw = new Gson().fromJson(json, Map.class);
System.out.println(raw); // {id=5.0, name=Ola}

Gson exact = new GsonBuilder().setObjectToNumberStrategy(ToNumberPolicy.LONG_OR_DOUBLE).create();
Map<String, Object> map = exact.fromJson(json, new TypeToken<Map<String, Object>>() {});
System.out.println(map); // {id=5, name=Ola}`) },
    9: { prompt: 'Produkt ma id (long), nazwę, cenę BigDecimal, kategorię enum i listę etykiet. Sprawdź, że po zamianie na JSON i z powrotem nic się nie zmienia.', hint: 'Gson zna te typy bez ustawień. Typ elementów listy bierze z definicji rekordu.', solution: imp(G, 'java.math.BigDecimal', LI) + `enum Category { FOOD, TOYS }

record Product(long id, String name, BigDecimal price, Category category, List<String> tags) {}

` + GSON + main(`Product product = new Product(9007199254740993L, "Klocki", new BigDecimal("99.90"), Category.TOYS, List.of("nowość", "3+"));
String json = GSON.toJson(product);
System.out.println(json); // cena 99.90, bez zgubionego zera
System.out.println(product.equals(GSON.fromJson(json, Product.class))); // true`) },
    10: { prompt: 'Porównaj długość JSON-a dla 1000 książek: w jednej linii i z wcięciami. O ile procent dłuższy jest drugi?', hint: 'Użyj IntStream.range(0, 1000).mapToObj(...). Do wysyłania wybierz krótszy.', solution: imp(G, GB, LI, 'java.util.stream.IntStream') + BOOK + main(`List<Book> books = IntStream.range(0, 1000).mapToObj(i -> new Book("Tom " + i, "Autor " + i, 2000 + i % 25)).toList();
int compact = new Gson().toJson(books).length();
int pretty = new GsonBuilder().setPrettyPrinting().create().toJson(books).length();
System.out.println(compact + " i " + pretty + " znaków");
System.out.printf("dłuższy o %.0f%%%n", (pretty - compact) * 100.0 / compact);`) },
    11: { prompt: 'Zapisz listę trzech książek z wcięciami. Zmień nazwy w JSON na title, written_by i year, nie zmieniając nazw w rekordzie.', hint: '@SerializedName("written_by") przed składnikiem author.', solution: imp(G, GB, 'com.google.gson.annotations.SerializedName', LI) + `record Book(String title, @SerializedName("written_by") String author, int year) {}

` + main(BOOKS + `
Gson pretty = new GsonBuilder().setPrettyPrinting().create();
String json = pretty.toJson(books);
System.out.println(json);
System.out.println(pretty.fromJson(json, Book[].class)[0]); // Book[title=Lód, author=Jacek Dukaj, year=2007]`) },
    12: { prompt: 'Zamień JSON z listą książek na List<Book> na dwa sposoby: przez TypeToken i przez tablicę. Wypisz najstarszą książkę.', hint: 'new TypeToken<List<Book>>() {} albo Book[].class i List.of(tablica).', solution: imp(G, TT, 'java.util.Comparator', LI) + BOOK + GSON + main(`String json = """
        [{"title": "Lód", "author": "Jacek Dukaj", "year": 2007},
         {"title": "Solaris", "author": "Stanisław Lem", "year": 1961}]""";
List<Book> books = GSON.fromJson(json, new TypeToken<List<Book>>() {});
List<Book> same = List.of(GSON.fromJson(json, Book[].class));
System.out.println(books.equals(same)); // true
System.out.println(books.stream().min(Comparator.comparingInt(Book::year)).orElseThrow().title()); // Solaris`) },
    13: { prompt: 'Zapisz Map<String, Book> z numerem ISBN jako kluczem i odczytaj ją. Pobierz książkę po numerze i wypisz rok.', hint: 'new TypeToken<Map<String, Book>>() {}. Klucze mapy stają się nazwami pól.', solution: imp(G, TT, 'java.util.LinkedHashMap', 'java.util.Map') + BOOK + GSON + main(`Map<String, Book> byIsbn = new LinkedHashMap<>();
byIsbn.put("978-1", new Book("Lód", "Jacek Dukaj", 2007));
byIsbn.put("978-2", new Book("Solaris", "Stanisław Lem", 1961));
String json = GSON.toJson(byIsbn);
System.out.println(json);
Map<String, Book> loaded = GSON.fromJson(json, new TypeToken<Map<String, Book>>() {});
System.out.println(loaded.get("978-2").year()); // 1961`) },
    14: { prompt: 'Odczytaj listę książek przez List.class. Pokaż klasę elementu i wyjątek przy próbie użycia go jako Book.', hint: 'Element to LinkedTreeMap. Kompilator ostrzega o niesprawdzonej zamianie, ale program się uruchomi.', solution: imp(G, LI) + BOOK + GSON + main(`String json = """
        [{"title": "Lód", "year": 2007}]""";
List<?> raw = GSON.fromJson(json, List.class);
System.out.println(raw.get(0).getClass().getSimpleName()); // LinkedTreeMap

@SuppressWarnings("unchecked")
List<Book> books = GSON.fromJson(json, List.class);
try {
    Book book = books.get(0);
    System.out.println(book);
} catch (ClassCastException e) {
    System.out.println("to nie jest Book"); // błąd dopiero tutaj
}`) },
    15: { prompt: 'Zapisz listę książek do pliku tymczasowego przez Writer i odczytaj przez Reader. Sprawdź, że polskie litery są w porządku.', hint: 'Files.newBufferedWriter() i newBufferedReader() używają UTF-8. Zamknij je przez try z zasobami, bo inaczej plik może być pusty.', solution: imp(...SLI) + BOOK + GSON + SL + main(BOOKS + `
Path file = Files.createTempFile("zad", ".json");
save(books, file);
System.out.println(load(file).equals(books));    // true
System.out.println(load(file).get(0).title());   // Lód
Files.delete(file);`, 'IOException') },
    16: { prompt: 'Książka ma autora jako osobny rekord z imieniem i krajem. Zamień ją na JSON i odczytaj z niego kraj, nie tworząc klas.', hint: 'JsonParser.parseString(json).getAsJsonObject(), potem getAsJsonObject("author") i get("country").', solution: imp(G, 'com.google.gson.JsonObject', 'com.google.gson.JsonParser') + `record Author(String name, String country) {}

record Book(String title, Author author) {}

` + main(`String json = new Gson().toJson(new Book("Lód", new Author("Jacek Dukaj", "Polska")));
System.out.println(json); // {"title":"Lód","author":{"name":"Jacek Dukaj","country":"Polska"}}
JsonObject root = JsonParser.parseString(json).getAsJsonObject();
System.out.println(root.getAsJsonObject("author").get("country").getAsString()); // Polska
System.out.println(root.has("year")); // false`) },
    17: { prompt: 'Sprawdź, gdzie Gson pomija null: w polu, w polu zagnieżdżonego obiektu, w mapie i na liście. Porównaj z serializeNulls().', hint: 'Na liście null zostaje zawsze, bo inaczej zmieniłaby się pozycja elementów.', solution: imp(G, GB, 'java.util.Arrays', 'java.util.HashMap', LI, 'java.util.Map') + `record Author(String name, String country) {}

record Book(String title, Author author, List<String> tags) {}

` + main(`Book book = new Book("Test", new Author("Anna", null), Arrays.asList("a", null));
Map<String, String> map = new HashMap<>();
map.put("x", null);
for (Gson gson : List.of(new Gson(), new GsonBuilder().serializeNulls().create())) {
    System.out.println(gson.toJson(book) + " " + gson.toJson(map));
}
// {"title":"Test","author":{"name":"Anna"},"tags":["a",null]} {}
// {"title":"Test","author":{"name":"Anna","country":null},"tags":["a",null]} {"x":null}`) },
    18: { prompt: 'W jednej książce brakuje roku, w drugiej jest literówka „yaer”, a trzecia ma dodatkowe pole. Pokaż, co zrobi Gson. Odrzuć książki bez roku.', hint: 'Zmień typ na Integer. Wtedy brak roku to null, a nie 0, które wygląda jak prawdziwa wartość.', solution: imp(G, LI) + `record Book(String title, Integer year) {}

` + main(`String json = """
        [{"title": "A"}, {"title": "B", "yaer": 2001}, {"title": "C", "year": 2002, "pages": 300}]""";
List<Book> books = List.of(new Gson().fromJson(json, Book[].class));
System.out.println(books); // rok null, null, 2002 - i żadnego wyjątku
for (Book book : books) {
    if (book.year() == null) System.out.println("odrzucam " + book.title() + ": brak roku");
}`) },
    19: { prompt: 'Napisz save(lista, plik) i load(plik). Gdy pliku nie ma albo jest pusty, load() zwraca pustą listę.', hint: 'Dla pustego pliku fromJson() zwraca null, a nie wyjątek.', solution: imp(...SLI) + BOOK + GSON + SL + main(BOOKS + `
Path file = Files.createTempFile("zad", ".json");
System.out.println(load(file)); // [] - plik jest pusty
save(books, file);
System.out.println(load(file).size()); // 3
Files.delete(file);
System.out.println(load(file)); // [] - pliku nie ma`, 'IOException') },
    20: { prompt: 'W pliku jest 10 000 książek. Policz te po 2015 roku, trzymając w pamięci tylko jedną naraz.', hint: 'JsonReader: beginArray(), pętla while (reader.hasNext()) z fromJson(reader, Book.class) i endArray().', solution: imp(G, 'com.google.gson.stream.JsonReader', IOE, WR, FI, PA) + BOOK + GSON + main(`Path file = Files.createTempFile("zad", ".json");
try (Writer writer = Files.newBufferedWriter(file)) {
    writer.write("[");
    for (int i = 0; i < 10_000; i++) {
        if (i > 0) writer.write(",");
        GSON.toJson(new Book("Tom " + i, "Autor", 2000 + i % 25), writer);
    }
    writer.write("]");
}
int count = 0;
try (JsonReader reader = new JsonReader(Files.newBufferedReader(file))) {
    reader.beginArray();
    while (reader.hasNext()) {
        Book book = GSON.fromJson(reader, Book.class);
        if (book.year() > 2015) count++;
    }
    reader.endArray();
}
System.out.println(count); // 3600
Files.delete(file);`, 'IOException') },
    21: { prompt: 'Biblioteka ma nazwę i listę książek. Zapisz ją i odczytaj przez Library.class. Czemu tu TypeToken nie jest potrzebny?', hint: 'Typ List<Book> jest zapisany w definicji rekordu Library, więc Gson może go odczytać.', solution: imp(G, LI) + BOOK + `record Library(String name, List<Book> books) {}

` + GSON + main(BOOKS + `
String json = GSON.toJson(new Library("Miejska", books));
Library loaded = GSON.fromJson(json, Library.class);
System.out.println(loaded.books().get(0).getClass().getSimpleName()); // Book
System.out.println(loaded.books().equals(books)); // true`) },
    22: { prompt: 'Napisz save(obiekt, plik) i load(plik, typ) dla dowolnego typu. Sprawdź na książce, liście i mapie.', hint: 'Parametr TypeToken<T> obsłuży wszystko. Dla zwykłej klasy użyj TypeToken.get(Book.class).', solution: imp(G, TT, IOE, RD, WR, FI, PA, LI, 'java.util.Map') + BOOK + GSON + `static void save(Object object, Path file) throws IOException {
    try (Writer writer = Files.newBufferedWriter(file)) {
        GSON.toJson(object, writer);
    }
}

static <T> T load(Path file, TypeToken<T> type) throws IOException {
    try (Reader reader = Files.newBufferedReader(file)) {
        return GSON.fromJson(reader, type);
    }
}

` + main(`Path file = Files.createTempFile("zad", ".json");
Book book = new Book("Lód", "Jacek Dukaj", 2007);
save(book, file);
System.out.println(load(file, TypeToken.get(Book.class)).title());          // Lód
save(List.of(book, book), file);
System.out.println(load(file, new TypeToken<List<Book>>() {}).size());      // 2
save(Map.of("978-1", book), file);
System.out.println(load(file, new TypeToken<Map<String, Book>>() {}).get("978-1").year()); // 2007
Files.delete(file);`, 'IOException') },
    23: { prompt: 'Serwer odpowiada tekstem {"status": "ok", "data": [książki]} albo {"status": "error", "message": "..."}. Odczytaj obie odpowiedzi i wypisz książki po 2000 roku lub komunikat.', hint: 'Rekord Response ze wszystkimi trzema polami. Te, których nie ma, będą null.', solution: imp(G, LI) + BOOK + `record Response(String status, String message, List<Book> data) {}

` + GSON + `static void show(String json) {
    Response response = GSON.fromJson(json, Response.class);
    if (!"ok".equals(response.status())) {
        System.out.println("błąd: " + response.message());
        return;
    }
    response.data().stream().filter(b -> b.year() > 2000).forEach(b -> System.out.println(b.title()));
}

` + main(`show("""
        {"status": "ok", "data": [{"title": "Lód", "year": 2007}, {"title": "Solaris", "year": 1961}]}""");
show("""
        {"status": "error", "message": "brak dostępu"}""");`) },
    24: { prompt: 'Napisz małą bazę: put(isbn, książka), find(isbn) i remove(isbn). Po każdej zmianie zapisuj mapę do pliku tak, żeby przerwany zapis nie zepsuł danych. Po ponownym otwarciu dane mają być.', hint: 'Zapisz do pliku obok i zamień go przez Files.move() z REPLACE_EXISTING.', solution: imp(G, TT, IOE, RD, WR, FI, PA, 'java.nio.file.StandardCopyOption', 'java.util.Map', 'java.util.Optional', 'java.util.TreeMap') + BOOK + GSON + `static class BookStore {
    private final Path file;
    private final Map<String, Book> books = new TreeMap<>();

    BookStore(Path file) throws IOException {
        this.file = file;
        if (Files.exists(file) && Files.size(file) > 0) {
            try (Reader reader = Files.newBufferedReader(file)) {
                books.putAll(GSON.fromJson(reader, new TypeToken<Map<String, Book>>() {}));
            }
        }
    }

    void put(String isbn, Book book) throws IOException {
        books.put(isbn, book);
        save();
    }

    Optional<Book> find(String isbn) {
        return Optional.ofNullable(books.get(isbn));
    }

    void remove(String isbn) throws IOException {
        if (books.remove(isbn) != null) save();
    }

    private void save() throws IOException {
        Path temp = file.resolveSibling(file.getFileName() + ".tmp");
        try (Writer writer = Files.newBufferedWriter(temp)) {
            GSON.toJson(books, writer);
        }
        Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING);
    }
}

` + main(`Path file = Files.createTempFile("zad", ".json");
BookStore store = new BookStore(file);
store.put("978-1", new Book("Lód", "Jacek Dukaj", 2007));
store.put("978-2", new Book("Solaris", "Stanisław Lem", 1961));
store.remove("978-1");
BookStore reopened = new BookStore(file); // jak po ponownym uruchomieniu
System.out.println(reopened.find("978-1").isPresent());          // false
System.out.println(reopened.find("978-2").orElseThrow().title()); // Solaris
Files.delete(file);`, 'IOException') },
    25: { prompt: 'Użytkownik ma login, transient String password i pole static. Sprawdź, co trafi do JSON. Co się stanie, gdy JSON od klienta zawiera pole password?', hint: 'Gson pomija transient i static w obie strony. Hasło z JSON-a też zostanie pominięte.', solution: imp(G) + `static class User {
    static int counter = 5;
    String login;
    transient String password;

    User() {}

    User(String login, String password) {
        this.login = login;
        this.password = password;
    }
}

` + main(`Gson gson = new Gson();
System.out.println(gson.toJson(new User("ola", "tajne"))); // {"login":"ola"}
User user = gson.fromJson("""
        {"login": "jan", "password": "abc"}""", User.class);
System.out.println(user.login + " " + user.password); // jan null`) },
    26: { prompt: 'Zamień List<Map<String, Object>> z liczbami, tekstem i listą na JSON i z powrotem. Czemu equals() daje false? Wypisz klasy wartości.', hint: 'Integer 1 wraca jako Double 1.0. Gdy znasz pola, użyj rekordu zamiast mapy.', solution: imp(G, TT, LI, 'java.util.Map') + GSON + main(`List<Map<String, Object>> documents = List.of(
        Map.of("id", 1),
        Map.of("tags", List.of("a", "b")));
List<Map<String, Object>> loaded = GSON.fromJson(GSON.toJson(documents), new TypeToken<List<Map<String, Object>>>() {});
System.out.println(loaded);                   // [{id=1.0}, {tags=[a, b]}]
System.out.println(documents.equals(loaded)); // false
System.out.println(loaded.get(0).get("id").getClass().getSimpleName());   // Double
System.out.println(loaded.get(1).get("tags").getClass().getSimpleName()); // ArrayList`) },
    27: { prompt: 'Połącz książki z dwóch plików w trzeci. Powtórzony tytuł weź z drugiego pliku. Kolejność ma zostać.', hint: 'LinkedHashMap z tytułem jako kluczem: put() podmieni wartość, a miejsce zostawi.', solution: imp(...SLI, 'java.util.ArrayList', 'java.util.LinkedHashMap', 'java.util.Map') + BOOK + GSON + SL + `static void merge(Path first, Path second, Path result) throws IOException {
    Map<String, Book> byTitle = new LinkedHashMap<>();
    for (Path file : List.of(first, second)) {
        for (Book book : load(file)) byTitle.put(book.title(), book);
    }
    save(new ArrayList<>(byTitle.values()), result);
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path a = dir.resolve("a.json"), b = dir.resolve("b.json"), c = dir.resolve("c.json");
save(List.of(new Book("Lód", "Dukaj", 2000), new Book("Solaris", "Lem", 1961)), a);
save(List.of(new Book("Lód", "Jacek Dukaj", 2007), new Book("Empuzjon", "Tokarczuk", 2022)), b);
merge(a, b, c);
load(c).forEach(System.out::println); // Lód z 2007, Solaris, Empuzjon
for (Path file : List.of(a, b, c, dir)) Files.delete(file);`, 'IOException') },
    28: { prompt: 'Ustawienia mają domyślny motyw „jasny” i port 8080. Stary plik ma tylko {"language": "pl"}. Sprawdź, czy wartości domyślne zadziałają w klasie z konstruktorem bez argumentów i bez niego.', hint: 'Gdy takiego konstruktora nie ma, Gson tworzy obiekt z jego pominięciem i pola są puste.', solution: imp(G) + `static class Settings {
    String theme = "jasny";
    int port = 8080;
    String language;
}

static class BrokenSettings {
    String theme = "jasny";
    int port = 8080;
    String language;

    BrokenSettings(String language) { // przez to nie ma konstruktora bez argumentów
        this.language = language;
    }
}

` + main(`String json = """
        {"language": "pl"}""";
Settings good = new Gson().fromJson(json, Settings.class);
System.out.println(good.theme + " " + good.port + " " + good.language); // jasny 8080 pl
BrokenSettings bad = new Gson().fromJson(json, BrokenSettings.class);
System.out.println(bad.theme + " " + bad.port + " " + bad.language);    // null 0 pl`) },
    29: { prompt: 'Zamówienie ma datę LocalDate. Pokaż wyjątek Gsona i popraw go, dopisując adapter zapisujący datę jako "2026-03-15". Sprawdź odczyt i datę null.', hint: 'TypeAdapter<LocalDate> z metodami write() i read(), zarejestrowany w GsonBuilder. nullSafe() zajmie się null.', solution: imp(G, GB, 'com.google.gson.JsonIOException', 'com.google.gson.TypeAdapter', 'com.google.gson.stream.JsonReader', 'com.google.gson.stream.JsonWriter', IOE, 'java.time.LocalDate') + `record Order(int id, LocalDate date) {}

static class LocalDateAdapter extends TypeAdapter<LocalDate> {
    @Override
    public void write(JsonWriter out, LocalDate date) throws IOException {
        out.value(date.toString());
    }

    @Override
    public LocalDate read(JsonReader in) throws IOException {
        return LocalDate.parse(in.nextString());
    }
}

` + main(`Order order = new Order(7, LocalDate.of(2026, 3, 15));
try {
    new Gson().toJson(order);
} catch (JsonIOException e) {
    System.out.println("Gson nie zna LocalDate"); // nie może zajrzeć do pól klasy z JDK
}
Gson gson = new GsonBuilder().registerTypeAdapter(LocalDate.class, new LocalDateAdapter().nullSafe()).create();
String json = gson.toJson(order);
System.out.println(json); // {"id":7,"date":"2026-03-15"}
System.out.println(gson.fromJson(json, Order.class).equals(order)); // true
System.out.println(gson.toJson(new Order(8, null))); // {"id":8}`) },
    30: { prompt: 'Zrób katalog sterowany poleceniami z listy: „add 978-1 Lód;Jacek Dukaj;2007”, „remove 978-1”, „list”, „save”, „load”. Błędne polecenie ma dać komunikat i nie przerwać programu.', hint: 'polecenie.split(" ", 3) i switch po pierwszym słowie. Złap NumberFormatException przy roku.', solution: imp(G, TT, IOE, RD, WR, FI, PA, LI, 'java.util.Map', 'java.util.TreeMap') + BOOK + GSON + `static class Catalog {
    private final Path file;
    private Map<String, Book> books = new TreeMap<>();

    Catalog(Path file) {
        this.file = file;
    }

    void run(String command) throws IOException {
        String[] parts = command.split(" ", 3);
        switch (parts[0]) {
            case "add" -> add(parts);
            case "remove" -> System.out.println(books.remove(parts[1]) == null ? "nie ma takiej" : "usunięto");
            case "list" -> System.out.println(books.keySet());
            case "save" -> {
                try (Writer writer = Files.newBufferedWriter(file)) {
                    GSON.toJson(books, writer);
                }
            }
            case "load" -> {
                try (Reader reader = Files.newBufferedReader(file)) {
                    books = GSON.fromJson(reader, new TypeToken<TreeMap<String, Book>>() {});
                }
            }
            default -> System.out.println("nieznane polecenie: " + parts[0]);
        }
    }

    private void add(String[] parts) {
        String[] fields = parts.length < 3 ? new String[0] : parts[2].split(";");
        if (fields.length != 3) {
            System.out.println("użycie: add ISBN tytuł;autor;rok");
            return;
        }
        try {
            books.put(parts[1], new Book(fields[0], fields[1], Integer.parseInt(fields[2])));
        } catch (NumberFormatException e) {
            System.out.println("rok musi być liczbą: " + fields[2]);
        }
    }
}

` + main(`Path file = Files.createTempFile("zad", ".json");
Catalog catalog = new Catalog(file);
for (String command : List.of("add 978-1 Lód;Jacek Dukaj;2007", "add 978-2 Solaris;Lem;dawno",
        "add 978-3 Empuzjon;Olga Tokarczuk;2022", "list", "save", "remove 978-1", "list", "load", "list", "drukuj")) {
    catalog.run(command);
}
Files.delete(file);`, 'IOException') },
  },
  quiz: {
    1: Q('C', 'Do czego służy Gson?', ['Do wysyłania plików', 'Do rysowania stron', 'Do zamiany obiektów na JSON i z powrotem', 'Do sprawdzania kodu Javy'], 'Jedna metoda w każdą stronę: toJson() i fromJson().'),
    2: Q('C', 'Skąd Gson zna nazwy pól twojej klasy?', ['Podajesz mu ich listę', 'Z pliku .json', 'Zagląda do klasy w działającym programie', 'Z komentarzy w kodzie'], 'To refleksja. Dlatego nie potrzebuje getterów i widzi też pola prywatne.'),
    3: Q('C', 'Którą metodą zamienisz obiekt na JSON?', ['gson.fromJson(obiekt)', 'gson.parse(obiekt)', 'gson.toJson(obiekt)', 'obiekt.toJson()'], 'Nazwa mówi, dokąd idą dane: do JSON-a. fromJson() działa w drugą stronę.'),
    4: Q('B', 'Jak zamienić tekst JSON na obiekt Book?', ['gson.toJson(json, Book.class)', 'gson.fromJson(json, Book.class)', 'gson.fromJson(Book.class, json)', 'new Book(json)'], 'Klasę musisz podać, bo w JSON-ie nie ma jej nazwy.'),
    5: Q('A', 'Jak najprościej utworzyć obiekt Gson?', ['new Gson()', 'Gson.open()', 'Gson.getInstance()', 'new GsonBuilder()'], 'GsonBuilder przydaje się dopiero, gdy chcesz coś ustawić, i wymaga create() na końcu.'),
    6: Q('D', 'Czy Gson zamieni rekord na JSON?', ['Nie, tylko zwykłe klasy', 'Tak, ale bez składników', 'Nie, rekord nie ma pól', 'Tak, od wersji 2.10'], 'Przy odczycie wywołuje konstruktor rekordu, więc sprawdzenia w nim też zadziałają.'),
    7: Q('B', 'Klasa Book ma prywatne pola i żadnych getterów. Co zrobi toJson()?', ['Zwróci {}', 'Zapisze wszystkie pola', 'Rzuci wyjątek', 'Zapisze tylko publiczne'], 'Gson czyta pola bezpośrednio. Jackson domyślnie patrzy na gettery, więc tu się różnią.'),
    8: Q('A', 'Czy Gson zamieni na JSON zwykłą listę liczb?', ['Tak, wyjdzie np. [1,2,3]', 'Nie, potrzebna jest klasa', 'Tak, ale jako obiekt { }', 'Nie, tylko tablicę'], 'Listy, tablice, mapy, teksty i liczby działają bez żadnych ustawień.'),
    9: Q('D', 'import com.google.gson.Gson się nie kompiluje. Czego brakuje?', ['Nowszej Javy', 'Pliku .json', 'Adnotacji w klasie', 'Biblioteki w projekcie'], 'Gson nie jest częścią Javy. Dodaj go w pom.xml lub build.gradle.'),
    10: Q('D', 'Czemu lepiej użyć Gsona niż sklejać JSON przez +?', ['Bo wynik jest krótszy', 'Bo działa bez klasy', 'Bo + jest zabroniony', 'Bo sam zabezpieczy cudzysłowy w danych'], 'Imię Jan "Janek" zepsuje ręcznie sklejony tekst. Biblioteka dopisze ukośniki.'),
    11: Q('D', 'Do czego służy GsonBuilder?', ['Do tworzenia klas', 'Do czytania plików', 'Do budowania projektu', 'Do ustawień Gsona'], 'Np. wcięcia, zapis null, własny format dat. Na końcu wywołaj create().'),
    12: Q('D', 'Jak uzyskać JSON z wcięciami?', ['toJson(obiekt, true)', 'new Gson().pretty()', 'setIndent(2)', 'setPrettyPrinting() w GsonBuilder'], 'Przydaje się w plikach czytanych przez ludzi. Do wysyłania lepszy jest krótki zapis.'),
    13: Q('B', 'Co wypisze:', ['{ "a": 1 }', '{"a":1}', '{a=1}', '{"a":1.0}'], 'Domyślnie wszystko jest w jednej linii i bez odstępów. {a=1} to wynik zwykłego toString() mapy.', M('', 'System.out.println(new Gson().toJson(Map.of("a", 1)));')),
    14: Q('C', 'Odbiorca musi zobaczyć także puste pola. Co ustawić?', ['setPrettyPrinting()', 'disableHtmlEscaping()', 'serializeNulls()', 'showAll()'], 'Wtedy zobaczy "email":null. Przydaje się, gdy null znaczy „wyczyść to pole”.'),
    15: Q('C', 'Co wypisze:', ['{"name":"Jan","email":null}', '{"name":"Jan","email":""}', '{"name":"Jan"}', '{"Jan"}'], 'Domyślnie Gson pomija pola z null. Zmienia to serializeNulls().', M('record Contact(String name, String email) {}', 'System.out.println(new Gson().toJson(new Contact("Jan", null)));')),
    16: Q('B', 'setDateFormat("yyyy-MM-dd") jest ustawione, a pole LocalDate i tak powoduje wyjątek. Czemu?', ['Format jest błędny', 'Ustawienie dotyczy starej klasy Date', 'LocalDate nie ma dnia', 'Trzeba dodać serializeNulls()'], 'Dla LocalDate dopisz własny adapter przez registerTypeAdapter().'),
    17: Q('C', 'new GsonBuilder().setPrettyPrinting() i co dalej?', ['build()', 'toJson()', 'create()', 'Nic, to już Gson'], 'Dopiero create() zwraca gotowy obiekt Gson.'),
    18: Q('A', 'Czy można połączyć setPrettyPrinting() i serializeNulls()?', ['Tak, jedno po drugim przed create()', 'Nie, tylko jedno ustawienie', 'Tak, ale w dwóch obiektach Gson', 'Nie, wykluczają się'], 'Każda metoda zwraca ten sam builder, więc ustawienia dopisujesz po kropce.'),
    19: Q('D', 'W JSON jest full_name, a w klasie name. Jak je powiązać?', ['Zmienić nazwę klasy', 'setPrettyPrinting()', 'Gson zrobi to sam', '@SerializedName("full_name") przy polu'], 'Nazwa w kodzie zostaje wygodna, a w JSON zgodna z tym, czego oczekuje serwer.'),
    20: Q('B', 'Gson zapisał Tom & Jerry jako Tom \\u0026 Jerry. Co to znaczy?', ['Dane są zepsute', 'To samo, zapisane bezpiecznie dla HTML', 'Złe kodowanie pliku', 'Brakuje serializeNulls()'], 'Po odczycie wróci zwykłe &. Jeśli to przeszkadza, użyj disableHtmlEscaping().'),
    21: Q('A', 'Czemu List<Person>.class nie istnieje?', ['W działającym programie zostaje samo List', 'Lista nie jest klasą', 'Person nie jest listą', 'To błąd starych wersji Javy'], 'Typ elementu sprawdza kompilator, a potem go usuwa. Stąd potrzeba TypeToken.'),
    22: Q('A', 'fromJson(json, List.class) na liście osób. Czym będą elementy?', ['Mapami', 'Obiektami Person', 'Tekstami', 'null'], 'Gson nie wie o klasie Person. Tworzy mapy z nazwami pól jako kluczami.'),
    23: Q('C', 'Po co jest TypeToken?', ['Żeby zaszyfrować typ', 'Żeby przyspieszyć odczyt', 'Żeby podać pełny typ, np. listę osób', 'Żeby sprawdzić, czy JSON jest poprawny'], 'Przechowuje typ razem z tym, co jest w nawiasach < >.'),
    24: Q('C', 'Który zapis poprawnie opisuje listę książek?', ['new TypeToken<List<Book>>()', 'TypeToken(List, Book)', 'new TypeToken<List<Book>>() {}', 'List<Book>.class'], 'Pierwszemu brakuje klamer { } i się nie skompiluje.'),
    25: Q('C', 'Po co w new TypeToken<List<Book>>() {} są puste klamry?', ['To pusta lista', 'To zapomniany kod', 'Tworzą podklasę, która zapamiętuje typ', 'Oznaczają pusty JSON'], 'W definicji podklasy pełny typ zostaje także po skompilowaniu.'),
    26: Q('D', 'Co wypisze:', ['Lód', 'null', 'Book', 'wyjątek'], 'Elementem jest mapa, a program chce Book. Kompilator tylko ostrzegał.', M('record Book(String title) {}', 'String json = "[{\\"title\\": \\"Lód\\"}]";\nList<Book> books = new Gson().fromJson(json, List.class);\ntry {\n    Book book = books.get(0);\n    System.out.println(book.title());\n} catch (ClassCastException e) {\n    System.out.println("wyjątek");\n}')),
    27: Q('B', 'Czytasz jeden obiekt Person. Czy potrzebny jest TypeToken?', ['Tak, zawsze', 'Nie, wystarczy Person.class', 'Tak, jeśli klasa ma pola', 'Nie, wystarczy Object.class'], 'Jest potrzebny dopiero dla typów z nawiasami < >, np. listy lub mapy.'),
    28: Q('B', 'Jak odczytać Map<String, Book>?', ['Map.class', 'new TypeToken<Map<String, Book>>() {}', 'Book.class', 'new TypeToken<Book>() {}'], 'Z Map.class wartościami byłyby kolejne mapy zamiast obiektów Book.'),
    29: Q('A', 'Klasa Library ma pole List<Book> books. Czy Library.class wystarczy do odczytu?', ['Tak, typ listy jest zapisany w klasie', 'Nie, do książek trzeba dodać TypeToken', 'Nie, lista będzie pusta', 'Tak, ale książki będą mapami'], 'Typ podany w definicji pola zostaje w skompilowanej klasie, więc Gson go odczyta.'),
    30: Q('A', 'Jak odczytać listę osób bez TypeToken?', ['Odczytać Person[].class i użyć List.of()', 'Odczytać Person.class', 'Odczytać String.class', 'Nie da się'], 'Tablica zna typ swoich elementów. Pamiętaj tylko, że List.of() nie pozwoli potem dodawać.'),
    31: Q('B', 'Lista trzech osób po toJson(). Jak wygląda?', ['{"0": {...}, "1": {...}}', '[{...},{...},{...}]', '{...}{...}{...}', '"[osoba, osoba, osoba]"'], 'Lista staje się tablicą, a każda osoba obiektem w środku.'),
    32: Q('A', 'Co stanie się z kluczami mapy w toJson()?', ['Będą nazwami pól obiektu', 'Zostaną pominięte', 'Powstanie tablica par nazw i wartości', 'Będą liczbami'], 'Klucze innego typu zostaną zamienione na tekst. Dlatego najlepiej używać String.'),
    33: Q('A', 'Czy do toJson(lista) trzeba podać typ elementów?', ['Zwykle nie, Gson widzi same obiekty', 'Tak, zawsze', 'Tak, ale tylko dla rekordów i enumów', 'Nie, bo lista jest pomijana'], 'Kłopot jest przy odczycie, gdzie obiektów jeszcze nie ma.'),
    34: Q('B', 'Co wypisze:', ['5', '5.0', '"5"', 'wyjątek'], 'Bez podanego typu Gson każdą liczbę zamienia na Double. Można to zmienić w GsonBuilder.', M('', 'Map<?, ?> map = new Gson().fromJson("{\\"id\\": 5}", Map.class);\nSystem.out.println(map.get("id"));')),
    35: Q('C', 'Czy Gson poradzi sobie z Map<String, List<Person>>?', ['Nie, to za głęboko', 'Tak, przez Map.class', 'Tak, z odpowiednim TypeToken', 'Nie, mapa nie może mieć list'], 'Głębokość nie ma znaczenia. Trzeba tylko podać pełny typ przy odczycie.'),
    36: Q('D', 'Lista zawiera null: ["a", null]. Co zapisze Gson bez ustawień?', ['["a"]', '["a",""]', 'Rzuci wyjątek', '["a",null]'], 'W polach obiektu null jest pomijany, ale na liście zostaje, bo liczy się pozycja.'),
    37: Q('B', 'JSON to {"name": "Ola"}, a prosisz o listę. Co się stanie?', ['Powstanie lista z jedną osobą', 'JsonSyntaxException', 'Pusta lista', 'null'], 'Komunikat brzmi: Expected BEGIN_ARRAY but was BEGIN_OBJECT. Zwykle znaczy, że serwer odpowiedział inaczej, niż myślisz.'),
    38: Q('C', 'Jaki typ podać, by odczytać [10, 20] jako tablicę liczb?', ['Integer.class', 'List.class', 'int[].class', 'Array.class'], 'Tablica zna swój typ, więc nic więcej nie trzeba.'),
    39: Q('C', 'Czy kolejność elementów listy zostanie po zapisie i odczycie?', ['Nie, jest losowa', 'Tylko dla liczb', 'Tak, tablica JSON ją zachowuje', 'Tylko z wcięciami'], 'Kolejność nie ma znaczenia jedynie dla pól obiektu.'),
    40: Q('B', 'Odczytana lista zachowuje się dziwnie: elementy mają get("name"), ale nie name(). Co się stało?', ['Zły plik', 'Podano List.class zamiast pełnego typu', 'Za stara Java', 'Brakuje getterów'], 'Elementy są mapami. Podaj TypeToken albo odczytaj tablicę.'),
    41: Q('B', 'Jak zapisać obiekt prosto do pliku?', ['gson.toFile(obiekt)', 'gson.toJson(obiekt, writer)', 'gson.save(obiekt, "a.json")', 'gson.toJson("a.json")'], 'Writer dostaniesz z Files.newBufferedWriter(plik). Zamknij go przez try z zasobami.'),
    42: Q('C', 'Co podać do fromJson(), żeby czytać z pliku?', ['Nazwę pliku', 'Obiekt Path', 'Reader i typ', 'Tylko Writer'], 'fromJson("a.json", ...) potraktuje nazwę pliku jak treść JSON i zgłosi błąd.'),
    43: Q('B', 'Lista ma milion książek. Czemu lepiej toJson(lista, writer) niż toJson(lista)?', ['Plik będzie krótszy', 'Nie powstaje ogromny tekst w pamięci', 'Można pominąć typ', 'Wcięcia będą równe'], 'Dane idą do pliku na bieżąco. Sama lista i tak musi się zmieścić w pamięci.'),
    44: Q('C', 'Czemu Files.newBufferedWriter() jest dobrym wyborem do JSON-a?', ['Szyfruje dane', 'Dodaje wcięcia', 'Zapisuje w UTF-8', 'Sam się zamyka'], 'JSON wymienia się w UTF-8, więc polskie litery odczyta każdy odbiorca.'),
    45: Q('D', 'Plik ustawień jest pusty. Co zwróci fromJson(reader, Settings.class)?', ['Obiekt z domyślnymi wartościami', 'Pusty obiekt', 'Wyjątek', 'null'], 'Sprawdź to po odczycie, bo inaczej NullPointerException pojawi się w innym miejscu programu.'),
    46: Q('B', 'Czytasz listę książek z pliku. Czy nadal trzeba podać TypeToken?', ['Nie, plik zawiera typy', 'Tak, źródło danych nic tu nie zmienia', 'Nie, jeśli plik ma końcówkę .json', 'Tak, ale tylko dla dużych plików'], 'W pliku jest ten sam tekst JSON, bez nazw klas.'),
    47: Q('A', 'Po toJson(obiekt, writer) plik jest pusty. Czego zabrakło?', ['Zamknięcia writera', 'Wcięć', 'TypeToken', 'Getterów'], 'Dane czekały w buforze. try z zasobami zamknie writer i dopisze resztę.'),
    48: Q('B', 'W którym miejscu utworzyć Writer?', ['W osobnej klasie', 'W nawiasie po try', 'W bloku finally', 'Po wywołaniu toJson()'], 'Zamknie się wtedy sam, także gdy toJson() rzuci wyjątek.'),
    49: Q('D', 'Plik JSON zapisany Gsonem i plik .ser. Co je różni?', ['Plik .ser przeczyta każdy język', 'Oba wymagają Serializable', 'W .ser nie ma nazwy klasy', 'JSON nie wymaga Serializable ani tej samej klasy'], 'Wystarczy, że zgadzają się nazwy pól. JSON można też poprawić w edytorze.'),
    50: Q('D', 'Plik ma 8 GB i jest tablicą obiektów. Jak go przeczytać Gsonem?', ['fromJson(tekst, List.class)', 'Wczytać przez Files.readString()', 'Zwiększyć wcięcia', 'Przez JsonReader, element po elemencie'], 'beginArray(), pętla z hasNext() i fromJson(reader, Klasa.class). W pamięci jest tylko jeden element.'),
    51: Q('C', 'Pole password jest transient. Co zrobi Gson?', ['Zapisze je', 'Zapisze je jako null', 'Pominie je', 'Zgłosi błąd'], 'Pomija też pola static. Przy odczycie również ich nie ustawia.'),
    52: Q('A', 'Klient przysłał JSON z polem password, które w klasie jest transient. Co będzie w obiekcie?', ['null', 'Hasło z JSON-a', 'Pusty tekst', 'Wyjątek'], 'Gson pomija transient w obie strony. Zostaje wartość, którą nada klasa, zwykle null.'),
    53: Q('D', 'Książka ma pole Author z imieniem i krajem. Co trzeba zrobić, by autor trafił do JSON?', ['Wywołać toJson() dla autora', 'Dodać Serializable', 'Dodać TypeToken', 'Nic, Gson sam zejdzie w głąb'], 'Obiekt w polu staje się zagnieżdżonym obiektem { }.'),
    54: Q('B', 'Dwie osoby wskazują na siebie nawzajem polem friend. Co zrobi toJson()?', ['Zapisze numery', 'StackOverflowError', 'Pominie pole friend', 'Zapisze każdą raz'], 'Gson schodzi w głąb bez końca. Oznacz jedno z pól transient albo zapisuj numer osoby.'),
    55: Q('A', 'Co wypisze:', ['0', 'null', '2007', 'wyjątek'], 'Pola year nie ma w danych, więc zostaje domyślne 0. Gson nic nie zgłasza.', M('record Book(String title, int year) {}', 'Book book = new Gson().fromJson("{\\"title\\": \\"Lód\\"}", Book.class);\nSystem.out.println(book.year());')),
    56: Q('D', 'Rok może nie występować w danych. Jak odróżnić brak od zera?', ['Nie da się', 'Użyć int', 'Użyć serializeNulls()', 'Użyć Integer zamiast int'], 'Brakujące pole da wtedy null. Zero wyglądałoby jak prawdziwa wartość.'),
    57: Q('B', 'Klasa Settings ma port = 8080 i konstruktor tylko z argumentem. W JSON nie ma portu. Co będzie w obiekcie?', ['8080', '0', 'null', 'Kod się nie skompiluje'], 'Bez konstruktora bezargumentowego Gson pomija konstruktory i wartości przy polach. Dopisz pusty konstruktor.'),
    58: Q('C', 'Chcesz pokazać tylko wybrane pola klasy. Które rozwiązanie jest najczytelniejsze?', ['Usuwać je z tekstu przez replace()', 'Ustawić im null', 'Osobny rekord z tym, co ma wyjść', 'Zmienić im nazwy'], 'Od razu widać, co trafia na zewnątrz. Nowe pole w klasie samo się wtedy nie ujawni.'),
    59: Q('A', 'Pole klasy to Optional<String>. Co zrobi Gson w nowej Javie?', ['Zgłosi JsonIOException', 'Zapisze sam tekst', 'Zapisze null', 'Pominie pole'], 'Nie może zajrzeć do prywatnych pól klas z JDK. Trzymaj String, a Optional zwracaj z metody.'),
    60: Q('C', 'JSON ma pole, którego nie ma w klasie. Co zrobi Gson?', ['Rzuci wyjątek', 'Doda pole do klasy', 'Pominie je', 'Zapisze je do mapy'], 'Dzięki temu serwer może dodać pole, a stary program dalej działa.'),
    61: Q('A', 'Jaki parametr da metodzie load() obsługę dowolnego typu, także listy?', ['TypeToken<T>', 'String', 'Object', 'Class<T>'], 'Class<T> nie opisze List<Book>. Zwykłą klasę też podasz: TypeToken.get(Book.class).'),
    62: Q('A', 'Metoda <T> ma w środku new TypeToken<List<T>>() {}. Co się stanie w Gson 2.11?', ['IllegalArgumentException', 'Zadziała poprawnie', 'Zwróci listę tekstów', 'Kod się nie skompiluje'], 'W działającym programie T nie jest znane. Przyjmij TypeToken jako parametr metody.'),
    63: Q('A', 'Serwer zwraca zawsze pola status i data. Co ułatwi odczyt?', ['Rekord z polami status i data', 'Wycinanie tekstu', 'Osobny parser', 'Dwa pliki'], 'Odczytujesz całość naraz i najpierw sprawdzasz status.'),
    64: Q('B', 'Program po każdej zmianie nadpisuje plik JSON. Awaria w połowie zapisu. Co zrobić, żeby nie stracić danych?', ['Zapisywać dwa razy', 'Zapisać obok i zamienić pliki', 'Zapisywać bez wcięć', 'Użyć transient'], 'Stary plik istnieje, dopóki nowy nie jest gotowy. Zamianę robi Files.move().'),
    65: Q('B', 'Mała baza w pliku JSON ma już 200 tys. wpisów i działa wolno. Czemu?', ['Gson ma limit', 'Każda zmiana zapisuje cały plik', 'JSON się starzeje', 'Brakuje wcięć'], 'Dopisanie jednego wpisu kosztuje tyle co zapis wszystkich. To moment na prawdziwą bazę danych.'),
    66: Q('A', 'Czemu JSON z wcięciami jest większy?', ['Ma dodatkowe spacje i nowe linie', 'Ma więcej pól', 'Zawiera nazwy klas', 'Liczby mają więcej cyfr'], 'Dane są te same. Przy wielu małych polach różnica bywa duża.'),
    67: Q('A', 'Wysyłasz dane do innego programu tysiące razy na minutę. Jaki zapis?', ['Bez wcięć', 'Z wcięciami', 'Z komentarzami', 'Obojętnie'], 'Programowi wcięcia nic nie dają, a przez sieć idzie więcej znaków.'),
    68: Q('A', 'Łączysz książki z dwóch plików i nie chcesz powtórzeń. Co pomoże?', ['Mapa z numerem ISBN jako kluczem', 'Dwie listy', 'setPrettyPrinting()', 'Połączenie tekstów przez +'], 'Dwóch dokumentów JSON nie można po prostu skleić. Odczytaj oba i połącz obiekty.'),
    69: Q('A', 'Stary plik ustawień nie ma pola theme. Klasa ma theme = "jasny" i brak konstruktorów. Jaki będzie motyw?', ['jasny', 'null', 'Pusty tekst', 'Wyjątek'], 'Gson użył domyślnego konstruktora, więc wartości przy polach zadziałały, a JSON ich nie nadpisał.'),
    70: Q('A', 'W tym samym pliku jest "theme": null. Jaki będzie motyw?', ['null', 'jasny', 'Pusty tekst', 'Wyjątek'], 'Jawny null nadpisuje wartość z klasy. Brak pola jej nie rusza.'),
    71: Q('C', 'Serwer dodał do odpowiedzi nowe pole. Co z twoim programem?', ['Przestanie działać', 'Pokaże ostrzeżenie', 'Działa jak wcześniej', 'Trzeba zmienić wersję Gsona'], 'Nieznane pola są pomijane. Kłopot byłby dopiero przy zmianie nazwy lub usunięciu pola.'),
    72: Q('B', 'W JSON jest literówka: "yaer": 2007. Co zrobi Gson?', ['Domyśli się', 'Zostawi year równe 0 i nic nie powie', 'Rzuci wyjątek z podpowiedzią', 'Doda pole yaer'], 'Nieznane pole pominie, a brakujące zostawi puste. Taki błąd łatwo przeoczyć.'),
    73: Q('D', 'Jak zauważyć brak wymaganego pola po odczycie?', ['Gson zawsze to zgłosi', 'Przez wcięcia', 'Po długości tekstu', 'Sprawdzić je samemu, np. w konstruktorze rekordu'], 'Gson wywołuje konstruktor rekordu, więc warunek z wyjątkiem zadziała przy odczycie.'),
    74: Q('C', 'Zapis i odczyt zwykłej klasy bez equals(). Co da porównanie z oryginałem?', ['true', 'Wyjątek', 'false', 'Zależy od pól'], 'Bez equals() liczy się tylko, czy to ten sam obiekt. W testach wygodniejszy jest rekord.'),
    75: Q('C', 'Ile obiektów Gson potrzebuje program?', ['Po jednym na klasę', 'Po jednym na wątek', 'Zwykle jeden na cały program', 'Nowy przy każdym zapisie'], 'Jest bezpieczny dla wielu wątków i zapamiętuje, co wie o klasach. Trzymaj go w stałej.'),
    76: Q('A', 'Chcesz zapisać LocalDate jako "2026-03-15". Czego użyć?', ['registerTypeAdapter() w GsonBuilder', 'setPrettyPrinting()', 'transient', 'Samego new Gson()'], 'Adapter mówi, jak zapisać typ i jak go odczytać. Bez niego dostaniesz JsonIOException.'),
    77: Q('A', 'Co wypisze:', ['b', 'a', 'ab', 'wyjątek'], 'Przy odczycie do klasy wygrywa ostatnia wartość. Dla mapy Gson zgłosiłby powtórzony klucz.', M('record Book(String title) {}', 'String json = "{\\"title\\": \\"a\\", \\"title\\": \\"b\\"}";\nSystem.out.println(new Gson().fromJson(json, Book.class).title());')),
    78: Q('A', 'Potrzebujesz jednej wartości z dużego, nieznanego JSON-a. Co wystarczy?', ['JsonParser i chodzenie po drzewie', 'Klasa opisująca wszystkie pola', 'split(",")', 'TypeToken<String>'], 'parseString(json).getAsJsonObject().get("nazwa") nie wymaga tworzenia klas.'),
    79: Q('B', 'root.get("age").getAsInt(), a pola age nie ma. Co się stanie?', ['0', 'NullPointerException', '-1', 'Zawsze JsonSyntaxException'], 'get() zwraca null, gdy pola nie ma. Najpierw sprawdź root.has("age").'),
    80: Q('C', 'Gson przyjął {title: "Lód"} bez cudzysłowu przy nazwie. Co z tego wynika?', ['To poprawny JSON, tylko krótszy', 'Gson zepsuł dane', 'Gson wybacza więcej, niż mówią zasady', 'Trzeba usunąć pozostałe cudzysłowy'], 'Inny program taki tekst odrzuci. Sprawdzenie przez Gsona nie dowodzi, że JSON jest poprawny.'),
    81: Q('C', 'Enum Color ma RED i GREEN, a w JSON jest "BLUE". Co będzie w polu?', ['RED', 'Wyjątek', 'null', 'BLUE'], 'Gson nie zgłasza błędu. Po odczycie sprawdź, czy pole nie jest puste.'),
    82: Q('B', 'Zapamiętaj jedną rzecz o listach w Gsonie. Którą?', ['Lista musi mieć wcięcia', 'Przy odczycie podaj typ elementów', 'Listy nie wolno zapisywać', 'Lista zawsze jest posortowana'], 'TypeToken albo Klasa[].class. Bez tego dostaniesz mapy.'),
    83: Q('D', 'Dostajesz „Expected an int but was 1.5 at path $.year”. Co poprawić?', ['Dodać TypeToken', 'Usunąć cudzysłowy', 'Zmienić nazwę pola', 'Typ pola year albo dane'], 'Ścieżka $.year mówi dokładnie, które pole jest winne. Wartość 1.5 nie mieści się w int.'),
    84: Q('B', 'fromJson() rzuca JsonSyntaxException. Co zrobić najpierw?', ['Złapać wyjątek i czytać dalej', 'Obejrzeć tekst, który przyszedł', 'Zmienić bibliotekę', 'Dodać wcięcia'], 'Często to strona HTML z błędem albo urwana odpowiedź, a nie JSON.'),
    85: Q('D', 'Projekt w Springu już używa Jacksona. Czy dodawać Gsona?', ['Tak, dla szybkości', 'Tak, oba są wymagane', 'Tak, Spring go wymaga', 'Raczej nie, wystarczy jedna biblioteka'], 'Dwie biblioteki mają różne zasady, np. dla null i dat. To przepis na trudne do znalezienia różnice.'),
    86: Q('D', 'Klasa ma pole url z tekstem https://x.pl?a=1&b=2. Jak zapisze je Gson bez ustawień?', ['Skróci adres', 'Usunie &', 'Rzuci wyjątek', 'Zamieni = i & na kody \\u003d i \\u0026'], 'Po odczycie tekst wraca bez zmian. Zwykły wygląd daje disableHtmlEscaping().'),
    87: Q('D', 'Klasa Dog dziedziczy po Animal z polem name. Czy name trafi do JSON?', ['Nie, tylko pola Dog', 'Tylko gdy jest publiczne', 'Tylko z getterem', 'Tak, pola rodzica też'], 'Gson zbiera pola z całego łańcucha dziedziczenia.'),
    88: Q('D', 'Lista List<Shape> zawiera Circle i Square. Zapis działa. Co z odczytem do List<Shape>, gdy Shape jest abstrakcyjna?', ['Gson sam rozpozna klasy', 'Powstaną same koła', 'Powstanie pusta lista', 'Wyjątek, bo nie wiadomo, co utworzyć'], 'W JSON-ie nie ma nazwy klasy. Trzeba dopisać pole z rodzajem i własny adapter.'),
    89: Q('C', 'Gson przeczytał [1, 2, ] i zwrócił trzy elementy. Jaki jest trzeci?', ['0', '2', 'null', 'Pusty tekst'], 'Przecinek na końcu tablicy Gson traktuje jak brakujący element. W obiekcie zgłosiłby błąd.'),
    90: Q('D', 'Co wypisze:', ['wyjątek', '[]', 'Book[title=null]', 'null'], 'Pusty tekst daje po prostu null. Sprawdź wynik, zanim wywołasz na nim metodę.', M('record Book(String title) {}', 'Book book = new Gson().fromJson("", Book.class);\nSystem.out.println(book);')),
    91: Q('A', 'Zamówienie wskazuje na klienta, a klient ma listę zamówień. Co zrobić przed zapisem do JSON?', ['Przerwać pętlę, np. zapisać tylko numer klienta', 'Nic, Gson to wykryje', 'Dodać Serializable', 'Zwiększyć pamięć'], 'Bez tego zapis nigdy się nie skończy i poleci StackOverflowError.'),
    92: Q('D', 'Dwie książki wskazują na ten sam obiekt autora. Ilu autorów będzie po odczycie z JSON?', ['Jeden wspólny', 'Żadnego', 'Zależy od wcięć', 'Dwóch osobnych, z tymi samymi danymi'], 'JSON nie zapisuje, że to ten sam obiekt. Zmiana jednego autora nie zmieni już drugiego.'),
    93: Q('D', 'Jak zachować w JSON informację, że książki mają wspólnego autora?', ['Gson zrobi to sam', 'Użyć transient', 'Zapisać autora dwa razy', 'Zapisać numer autora i osobną listę autorów'], 'Tak samo łączy się dane w bazie: przez numer zamiast kopii.'),
    94: Q('C', 'Co potrafi ObjectOutputStream, a czego nie zrobi Gson bez pomocy?', ['Zapisać listę', 'Zapisać tekst', 'Zapisać obiekty wskazujące na siebie', 'Zapisać liczbę'], 'Za to JSON przeczyta każdy język, a zmiana klasy rzadziej psuje stare pliki.'),
    95: Q('B', 'Co jest potrzebne, by przy odczycie zwykłej klasy działały wartości wpisane przy polach?', ['Gettery', 'Konstruktor bez argumentów', 'Serializable', 'TypeToken'], 'Klasa bez żadnego konstruktora ma go domyślnie. Znika, gdy dopiszesz własny z argumentami.'),
    96: Q('D', 'Przepisujesz dane z Person do PersonDto przez toJson() i fromJson(). Jaka jest wada?', ['Nie skompiluje się', 'Pola muszą być publiczne', 'Obiekt będzie ten sam', 'Pola o innych nazwach znikną bez ostrzeżenia'], 'Do tego jest wolniejsze niż zwykły konstruktor new PersonDto(p.name()).'),
    97: Q('B', 'Czy Gson jest za wolny do zwykłej aplikacji?', ['Tak, refleksja jest zawsze za wolna', 'Zwykle nie, więcej czasu zajmuje sieć lub dysk', 'Tak, powyżej 10 pól', 'Nie, jest szybszy niż każdy inny kod'], 'Najpierw zmierz. Częsty prawdziwy błąd to tworzenie nowego Gsona przy każdym zapisie.'),
    98: Q('D', 'Obiekt klasy zadeklarowanej w środku metody toJson() zamienia na null. Co zrobić?', ['Dodać getter', 'Dodać wcięcia', 'Dodać Serializable', 'Przenieść klasę poza metodę'], 'Gson celowo pomija klasy lokalne i anonimowe. Rekord w metodzie zadziała, bo nie zależy od otoczenia.'),
    99: Q('D', 'Metoda parse(String json) zwraca null dla pustego tekstu. Jak ułatwić życie wywołującym?', ['Zwrócić pusty tekst', 'Wypisać null', 'Nic nie zmieniać', 'Zwrócić Optional albo rzucić jasny wyjątek'], 'Inaczej NullPointerException pojawi się dużo dalej, w niezwiązanym miejscu.'),
    100: Q('C', 'Które zdanie o Gsonie jest prawdziwe?', ['Wymaga getterów', 'Zgłasza każde brakujące pole', 'Czyta pola bezpośrednio, a braki zostawia puste', 'Jest częścią Javy'], 'Dlatego jest wygodny, ale wymagane dane musisz sprawdzić sam.'),
  },
  grafiki: [
    { plik: 'q-wybacza', pytania: [55, 60, 72, 81, 90], svg: ['warstwy', { title: 'Kiedy Gson milczy, a kiedy krzyczy',
      alt: 'Brak pola, nieznane pole, zły enum i pusty tekst nie dają błędu. Zły typ i urwany JSON dają wyjątek.',
      rows: [{ name: 'brakuje pola', desc: 'zostaje null, 0 albo false', tag: 'cisza', tone: 'host' }, { name: 'nieznane pole', desc: 'pominięte, także literówka', tag: 'cisza', tone: 'host' }, { name: 'nieznany enum', desc: 'w polu null', tag: 'cisza', tone: 'host' }, { name: 'pusty tekst', desc: 'cały wynik to null', tag: 'cisza', tone: 'host' }, { name: 'zły typ', desc: 'np. "abc" zamiast liczby', tag: 'wyjątek', tone: 'no' }, { name: 'urwany JSON', desc: 'brak zamykającej klamry', tag: 'wyjątek', tone: 'no' }], note: 'To, co ciche, trzeba sprawdzić samemu.' }] },
    { plik: 'q-null', pytania: [14, 15, 36], svg: ['warstwy', { title: 'Co z null przy zapisie?',
      alt: 'W polu i mapie pominięty, na liście zostaje. Z serializeNulls wszędzie widoczny.',
      rows: [{ name: 'pole obiektu', desc: 'nie pojawi się w JSON', tag: 'pominięte', tone: 'host' }, { name: 'wartość mapy', desc: 'nie pojawi się w JSON', tag: 'pominięta', tone: 'host' }, { name: 'element listy', desc: 'liczy się jego pozycja', tag: 'zostaje', tone: 'ok' }, { name: 'serializeNulls()', desc: 'pola i mapy też go pokażą', tag: 'zostaje', tone: 'ok' }], note: 'Po odczycie brak pola i tak da null.' }] },
    { plik: 'q-domyslne', pytania: [57, 69, 70, 95], svg: ['warstwy', { title: 'Pole port = 8080, a co po odczycie?',
      alt: 'Brak pola i pusty konstruktor: 8080. Tylko konstruktor z argumentem: 0. Pole podane: wartość z JSON.',
      rows: [{ name: 'JSON ma port', desc: 'niezależnie od konstruktora', tag: 'z JSON-a', tone: 'net' }, { name: 'brak portu', desc: 'jest konstruktor bez argumentów', tag: '8080', tone: 'ok' }, { name: 'brak portu', desc: 'jest tylko konstruktor z argumentem', tag: '0', tone: 'no' }], note: 'W drugim przypadku Gson wywołał konstruktor, w trzecim go pominął.' }] },
    { plik: 'q-lista', pytania: [22, 26, 30, 40, 82], svg: ['przeplyw', { title: 'Skąd ClassCastException?',
      alt: 'List.class, elementy to mapy, przypisanie do Book rzuca wyjątek.',
      steps: [{ code: 'List.class', lines: ['typ elementów', 'nieznany'], tone: 'host' }, { code: 'fromJson()', lines: ['robi mapy,', 'bez błędu'], tone: 'host' }, { code: 'get(0)', lines: ['program chce', 'Book'], tone: 'vio' }, { code: 'wyjątek', lines: ['mapa to', 'nie Book'], tone: 'no' }],
      note: 'Błąd widać daleko od miejsca, w którym powstał.' }] },
    { plik: 'q-zapis', pytania: [47, 48, 64], svg: ['przeplyw', { title: 'Bezpieczny zapis do pliku',
      alt: 'Zapis do pliku obok, zamknięcie, zamiana na właściwy.',
      steps: [{ code: 'dane.tmp', lines: ['toJson() pisze', 'do nowego pliku'], tone: 'host' }, { code: 'close()', lines: ['bufor trafia', 'na dysk'], tone: 'net' }, { code: 'move()', lines: ['zamiana na', 'dane.json'], tone: 'ok' }],
      note: 'Awaria w połowie zostawia stary plik nietknięty.' }] },
    { plik: 'q-kopie', pytania: [54, 91, 92, 93], svg: ['warstwy', { title: 'Powiązane obiekty w JSON',
      alt: 'Wspólny autor zapisany dwa razy. Pętla kończy się StackOverflowError. Numer rozwiązuje oba przypadki.',
      rows: [{ name: 'wspólny autor', desc: 'zapisany osobno w każdej książce', tag: 'kopie', tone: 'host' }, { name: 'A do B, B do A', desc: 'schodzenie w głąb bez końca', tag: 'StackOverflow', tone: 'no' }, { name: '"authorId": 7', desc: 'numer zamiast całego obiektu', tag: 'działa', tone: 'ok' }], note: 'JSON zna tylko wartości, nie zna wskazań na obiekty.' }] },
  ],
};
