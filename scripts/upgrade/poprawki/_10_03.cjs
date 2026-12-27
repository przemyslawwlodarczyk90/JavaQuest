// 10/03 Interfejs DAO: umowa, wersja z baza i w pamieci, wspolny test umowy, kolejnosc i kopie, dekorator, CrudDao<T, ID>, waskie interfejsy
const { A, M, J, tab, Q, DB, ind } = require('./_10_wspolne.cjs');
const USQL = 'CREATE TABLE uzytkownicy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(50) UNIQUE);';
const API = `record User(int id, String email) {
}

static class TakenException extends RuntimeException {
}

interface UserDao { // umowa
    User insert(String email);              // powtórzony adres: TakenException

    Optional<User> findById(int id);        // brak: Optional.empty()

    List<User> findAll();                   // według numeru, nigdy null

    boolean updateEmail(int id, String email); // false, gdy numeru nie ma

    boolean deleteById(int id);             // false, gdy numeru nie ma

    default boolean existsById(int id) {    // gotowe dla każdej wersji
        return findById(id).isPresent();
    }
}

`;
const MEM = `static class MemoryUserDao implements UserDao {
    private final Map<Integer, User> rows = new TreeMap<>(); // TreeMap pilnuje kolejności numerów
    private int lastId;

    private void checkFree(String email, int ownId) { // odpowiednik UNIQUE
        if (rows.values().stream().anyMatch(user -> user.email().equals(email) && user.id() != ownId)) throw new TakenException();
    }

    public User insert(String email) {
        checkFree(email, 0);
        User user = new User(++lastId, email);
        rows.put(user.id(), user);
        return user;
    }

    public Optional<User> findById(int id) {
        return Optional.ofNullable(rows.get(id));
    }

    public List<User> findAll() {
        return List.copyOf(rows.values()); // kopia, nie środek
    }

    public boolean updateEmail(int id, String email) {
        if (!rows.containsKey(id)) return false;
        checkFree(email, id);
        rows.put(id, new User(id, email));
        return true;
    }

    public boolean deleteById(int id) {
        return rows.remove(id) != null;
    }
}

`;
const JDBC = DB + `record JdbcUserDao(Connection connection) implements UserDao {
    private static <T> T unique(Supplier<T> action) { // 23505 zamień na wyjątek z umowy
        try {
            return action.get();
        } catch (DataException e) {
            if (e.getCause() instanceof SQLException cause && "23505".equals(cause.getSQLState())) throw new TakenException();
            throw e;
        }
    }

    public User insert(String email) {
        return new User(unique(() -> insertKey(connection, "INSERT INTO uzytkownicy (email) VALUES (?)", email)), email);
    }

    public Optional<User> findById(int id) {
        return query("SELECT id, email FROM uzytkownicy WHERE id = ?", id).stream().findFirst();
    }

    public List<User> findAll() {
        return query("SELECT id, email FROM uzytkownicy ORDER BY id");
    }

    public boolean updateEmail(int id, String email) {
        return unique(() -> run(connection, "UPDATE uzytkownicy SET email = ? WHERE id = ?", email, id)) == 1;
    }

    public boolean deleteById(int id) {
        return run(connection, "DELETE FROM uzytkownicy WHERE id = ?", id) == 1;
    }

    private List<User> query(String sql, Object... values) {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            bind(statement, values);
            try (ResultSet row = statement.executeQuery()) {
                List<User> users = new ArrayList<>();
                while (row.next()) users.add(new User(row.getInt("id"), row.getString("email")));
                return users;
            }
        } catch (SQLException e) {
            throw new DataException("Błąd odczytu użytkowników", e);
        }
    }
}

`;
const SUP = ['java.util.function.Supplier'];
const BOTH = API + MEM + JDBC;
const PSQL = 'CREATE TABLE produkty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20));';
const PAPI = `interface ProductDao {
    int insert(String name);

    List<String> findNames(); // w kolejności dodania
}

`;
const PMEM = `static class MemoryProductDao implements ProductDao {
    private final List<String> names = new ArrayList<>();

    public int insert(String name) {
        names.add(name);
        return names.size();
    }

    public List<String> findNames() {
        return List.copyOf(names);
    }
}

`;
const PJDBC = DB + `record JdbcProductDao(Connection connection) implements ProductDao {
    public int insert(String name) {
        return insertKey(connection, "INSERT INTO produkty (nazwa) VALUES (?)", name);
    }

    public List<String> findNames() {
        try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT nazwa FROM produkty ORDER BY id")) {
            List<String> names = new ArrayList<>();
            while (row.next()) names.add(row.getString("nazwa"));
            return names;
        } catch (SQLException e) {
            throw new DataException("Błąd odczytu produktów", e);
        }
    }
}

`;
const CRUD = `interface CrudDao<T, ID> { // jedna umowa dla wielu typów
    T save(T value);

    Optional<T> findById(ID id);

    List<T> findAll();

    boolean deleteById(ID id);

    default boolean existsById(ID id) {
        return findById(id).isPresent();
    }
}

static class MemoryCrudDao<T, ID> implements CrudDao<T, ID> {
    private final Map<ID, T> rows = new LinkedHashMap<>();
    private final Function<T, ID> idOf;

    MemoryCrudDao(Function<T, ID> idOf) {
        this.idOf = idOf;
    }

    public T save(T value) {
        rows.put(idOf.apply(value), value);
        return value;
    }

    public Optional<T> findById(ID id) {
        return Optional.ofNullable(rows.get(id));
    }

    public List<T> findAll() {
        return List.copyOf(rows.values());
    }

    public boolean deleteById(ID id) {
        return rows.remove(id) != null;
    }
}

`;
const FN = ['java.util.function.Function'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Usługa potrzebuje danych, ale nie musi wiedzieć, skąd pochodzą. Interfejs zapisuje, co DAO potrafi, a klasa pod spodem mówi, jak to robi. Dzięki temu w teście podstawisz mapę zamiast bazy.' },
    { naglowek: 'Dlaczego DAO jako interfejs', nowyNaglowek: 'Umowa i wykonawcy', tekst: 'Interfejs `UserDao` to lista metod bez SQL. Klasa `JdbcUserDao` wykonuje je na bazie, a `MemoryUserDao` na mapie.\n\n- Usługa zna tylko `UserDao`.\n- Test podaje wersję w pamięci.\n- Sposób zapisu można zmienić bez dotykania usługi.' },
    { naglowek: 'Interfejs jako gniazdko elektryczne', nowyNaglowek: 'Jak gniazdko', tekst: 'Lampa pasuje do każdego gniazdka i nie pyta, skąd płynie prąd. Pasuje, bo wszyscy trzymają się tego samego kształtu i napięcia. Sam kształt nie wystarczy: gniazdko z innym napięciem spali lampę. Tak samo dwie klasy z tymi samymi metodami muszą się też tak samo zachowywać.' },
    { naglowek: 'Jeden interfejs, wiele implementacji', nowyNaglowek: 'Kto zna kogo', tekst: 'Usługa patrzy na umowę, a nie na klasę z SQL:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Jedna umowa, dwóch wykonawców', arrow: 'UserDao',
      alt: 'UserService zna tylko interfejs UserDao. W programie działa JdbcUserDao z bazą, a w teście MemoryUserDao z mapą.',
      tables: [{ name: 'UserService woła', cols: ['metoda z umowy'], rows: [['insert(email)'], ['findById(id)']] }, { name: 'wykonuje', cols: ['klasa', 'gdzie są dane', 'kiedy'], rows: [['JdbcUserDao', 'tabela w bazie', 'program'], ['MemoryUserDao', 'mapa w pamięci', 'test']], tone: 'ok', cell: { '0,0': 'ok', '1,0': 'net' } }], note: 'Usługa nie ma w kodzie nazwy żadnej z dwóch klas.' }] } },
    { naglowek: 'Kontrakt interfejsu UserDao', nowyNaglowek: 'Praktyka: umowa', tekst: 'Nazwy metod to połowa umowy. Drugą połową jest zachowanie, więc zapisz je w komentarzach:', kod: `interface UserDao {
    User insert(String email);              // powtórzony adres: TakenException
    Optional<User> findById(int id);        // brak: Optional.empty()
    List<User> findAll();                   // według numeru, nigdy null
    boolean deleteById(int id);             // false, gdy numeru nie ma
}` },
    { naglowek: 'Dwie implementacje tego samego interfejsu', nowyNaglowek: 'Praktyka: wersja w pamięci', tekst: 'Prosta, ale z tymi samymi obietnicami co baza:', kod: `class MemoryUserDao implements UserDao {
    private final Map<Integer, User> rows = new TreeMap<>();   // kolejność numerów, jak ORDER BY id
    private int lastId;

    public User insert(String email) {
        if (rows.values().stream().anyMatch(user -> user.email().equals(email))) throw new TakenException(); // jak UNIQUE
        User user = new User(++lastId, email);
        rows.put(user.id(), user);
        return user;
    }

    public Optional<User> findById(int id) { return Optional.ofNullable(rows.get(id)); }
    public List<User> findAll() { return List.copyOf(rows.values()); }
    public boolean deleteById(int id) { return rows.remove(id) != null; }
}` },
    { naglowek: 'Migracja danych między dowolnymi implementacjami', nowyNaglowek: 'Jeden test dla obu', tekst: 'Metoda, która przyjmuje `UserDao`, działa z każdą wersją. Najlepiej napisać tak test umowy: te same sprawdzenia uruchom na bazie i na mapie.', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Ten sam test, dwie wersje',
      alt: 'Test umowy sprawdza brak numeru, drugi taki sam adres i kolejność listy. Obie wersje muszą dać takie same wyniki.',
      tables: [{ name: 'checkContract(UserDao dao)', cols: ['sprawdzenie', 'baza', 'pamięć'], rows: [['findById(99)', 'empty', 'empty'], ['drugi taki sam adres', 'TakenException', 'TakenException'], ['deleteById drugi raz', 'false', 'false'], ['findAll()', 'według id', 'według id']], cell: { '0,1': 'ok', '0,2': 'ok', '1,1': 'ok', '1,2': 'ok', '2,1': 'ok', '2,2': 'ok', '3,1': 'ok', '3,2': 'ok' } }], note: 'Różnica w jednym polu to błąd, który w testach usługi się nie pokaże.' }] } },
    { naglowek: 'Metody default, puste listy i weryfikacja kontraktu', nowyNaglowek: 'Metody default i wąskie umowy', tekst: 'Metoda `default` ma gotową treść i korzysta z pozostałych: `existsById` woła `findById`. Klasa z bazą może ją nadpisać szybszym zapytaniem. Gdy raport tylko czyta, daj mu mały interfejs `UserReader`. Wtedy niczego przypadkiem nie skasuje.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Data: piszesz sam interfejs, a wykonawcę tworzy biblioteka.\n- `CrudDao<T, ID>`: wspólna umowa dla wielu typów.\n- Biblioteki takie jak Mockito tworzą wykonawcę na czas testu.\n- Dekorator: klasa z tym samym interfejsem, która dodaje np. pomiar czasu.' },
    { naglowek: 'Pułapka: niespójne zachowanie między implementacjami', nowyNaglowek: 'Pułapki', tekst: '- Baza oddaje `Optional.empty()`, a atrapa rzuca wyjątek.\n- Atrapa przyjmuje dwa takie same adresy, bo nie ma `UNIQUE`.\n- `HashMap` w atrapie: kolejność przypadkowa, a test raz przechodzi, raz nie.\n- Atrapa oddaje własną listę i ktoś ją zmienia z zewnątrz.\n- `throws SQLException` w interfejsie: umowa zdradza, że pod spodem jest JDBC.' },
    { naglowek: 'Dwie implementacje z różnym zachowaniem na nieistniejącym id', nowyNaglowek: 'Źle: ten sam podpis, inne zachowanie', tekst: 'Kompilator nie widzi problemu. Zobaczy go dopiero użytkownik:', kod: `// baza: brak wiersza oddaje Optional.empty()
return row.next() ? Optional.of(map(row)) : Optional.empty();

// pamięć: NullPointerException, bo of() nie przyjmuje null
return Optional.of(rows.get(id));` },
    { naglowek: 'Poprawka: identyczne zachowanie w obu implementacjach', nowyNaglowek: 'Dobrze: test umowy', tekst: 'Jedno sprawdzenie, uruchomione dla każdej wersji:', kod: `static void checkContract(UserDao dao) {
    User anna = dao.insert("a@x.pl");
    check("nowy jest na liście", dao.findAll().contains(anna));
    check("brak to empty", dao.findById(anna.id() + 100).isEmpty());
    check("drugie usunięcie to false", dao.deleteById(anna.id()) && !dao.deleteById(anna.id()));
}

checkContract(new MemoryUserDao());
checkContract(new JdbcUserDao(connection));   // na pustej bazie testowej` },
    { naglowek: 'Katalog: generyczny kontrakt CrudDao<T, ID>', nowyNaglowek: 'Wspólna umowa dla wielu typów', tekst: '`T` to typ obiektu, a `ID` to typ numeru:', kod: `interface CrudDao<T, ID> {
    T save(T value);
    Optional<T> findById(ID id);
    List<T> findAll();                       // brak danych: pusta lista
    boolean deleteById(ID id);

    default boolean existsById(ID id) {
        return findById(id).isPresent();
    }
}

interface UserDao extends CrudDao<User, Integer> {
    Optional<User> findByEmail(String email);   // to, co ma tylko użytkownik
}` },
    { naglowek: 'Kiedy Interface Segregation, kiedy Decorator', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Jedna klasa z bazą i brak testów z atrapą: interfejs możesz dodać później.\n- Usługa z zasadami do sprawdzenia: interfejs i wersja w pamięci.\n- Klasa, która tylko czyta: wąski interfejs.\n- Pomiar albo log dla każdej wersji: dekorator.' },
    { naglowek: 'Podsumowanie', tekst: 'Interfejs mówi, co można zrobić, a klasa, jak. Umowa to nie tylko nazwy metod, ale też: co przy braku danych, przy powtórce i w jakiej kolejności. Wspólny test pilnuje, żeby wersja w pamięci nie kłamała o bazie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz umowę ProductDao z dwiema metodami i wersję w pamięci.', hint: 'Metody klasy z interfejsu muszą być public.', solution: A(PAPI + PMEM, `ProductDao products = new MemoryProductDao(); // po lewej umowa, po prawej klasa
System.out.println(products.insert("kubek") + " " + products.insert("talerz")); // 1 2
System.out.println(products.findNames());`) },
    2: { prompt: 'Napisz tę samą umowę dla bazy.', hint: 'insertKey odda numer, a ORDER BY id kolejność.', solution: M(PSQL, `ProductDao products = new JdbcProductDao(connection);
System.out.println(products.insert("kubek") + " " + products.insert("talerz"));
System.out.println(products.findNames());`, PAPI + PJDBC) },
    3: { prompt: 'Napisz metodę, która wypisuje produkty z dowolnej wersji. Wywołaj ją dwa razy.', hint: 'Parametr ma typ interfejsu.', solution: M(PSQL, `fillAndPrint(new MemoryProductDao());
fillAndPrint(new JdbcProductDao(connection));`, PAPI + PMEM + PJDBC + `static void fillAndPrint(ProductDao products) {
    products.insert("kubek");
    products.insert("miska");
    System.out.println(products.getClass().getSimpleName() + " " + products.findNames());
}

`) },
    4: { prompt: 'Sprawdź pustą wersję: findNames ma oddać pustą listę, a nie null.', hint: 'Dzięki temu pętla po wyniku zawsze działa.', solution: M(PSQL, `for (ProductDao products : List.of(new MemoryProductDao(), new JdbcProductDao(connection))) {
    int seen = 0;
    for (String name : products.findNames()) seen++; // null rzuciłby NullPointerException
    System.out.println(products.getClass().getSimpleName() + ": pusta lista " + products.findNames().isEmpty() + ", obejrzanych " + seen);
}`, PAPI + PMEM + PJDBC) },
    5: { prompt: 'Zrób umowę dla zadań: dodaj, oznacz zrobione, pokaż niezrobione. Co oddać dla złego numeru?', hint: 'boolean i komentarz w interfejsie.', solution: A(`interface TaskDao {
    int insert(String title);

    boolean markDone(int id); // false, gdy numeru nie ma

    List<String> findOpen();  // w kolejności dodania
}

static class MemoryTaskDao implements TaskDao {
    private final Map<Integer, String> open = new LinkedHashMap<>();
    private final Set<Integer> done = new HashSet<>();
    private int lastId;

    public int insert(String title) {
        open.put(++lastId, title);
        return lastId;
    }

    public boolean markDone(int id) {
        if (done.contains(id)) return true; // drugi raz: nadal zrobione
        if (open.remove(id) == null) return false;
        return done.add(id);
    }

    public List<String> findOpen() {
        return List.copyOf(open.values());
    }
}

`, `TaskDao tasks = new MemoryTaskDao();
int first = tasks.insert("umyj kubek");
tasks.insert("kup chleb");
System.out.println(tasks.markDone(first) + " " + tasks.markDone(first) + " " + tasks.markDone(99)); // true true false
System.out.println(tasks.findOpen());`, 'Exception', ['java.util.Set', 'java.util.HashSet']) },
    6: { prompt: 'Uruchom pełną umowę UserDao w pamięci: dodaj, znajdź, zmień, usuń.', hint: 'Sprawdź też numer, którego nie ma.', solution: A(API + MEM, `UserDao users = new MemoryUserDao();
User anna = users.insert("a@x.pl");
System.out.println(users.findById(anna.id()) + " " + users.findById(9));
System.out.println(users.updateEmail(anna.id(), "anna@x.pl") + " " + users.updateEmail(9, "b@x.pl")); // true false
System.out.println(users.findAll());
System.out.println(users.deleteById(anna.id()) + " " + users.deleteById(anna.id())); // true false`) },
    7: { prompt: 'Uruchom ten sam ciąg na bazie i porównaj z wersją w pamięci.', hint: 'Zbierz wyniki do listy napisów.', solution: M(USQL, `List<String> memory = scenario(new MemoryUserDao());
List<String> database = scenario(new JdbcUserDao(connection));
System.out.println(database);
System.out.println("takie same: " + memory.equals(database));`, BOTH + `static List<String> scenario(UserDao users) {
    List<String> results = new ArrayList<>();
    User anna = users.insert("a@x.pl");
    results.add("jest " + users.existsById(anna.id()));
    results.add("zmiana " + users.updateEmail(anna.id(), "n@x.pl"));
    results.add("adresy " + users.findAll().stream().map(User::email).toList());
    results.add("usuwanie " + users.deleteById(anna.id()) + "/" + users.deleteById(anna.id()));
    return results;
}

`, SUP) },
    8: { prompt: 'Pokaż błąd Optional.of dla numeru, którego nie ma. Popraw go.', hint: 'of() nie przyjmuje null, ofNullable() przyjmuje.', solution: A('', `Map<Integer, String> rows = Map.of(1, "a@x.pl");
try {
    Optional.of(rows.get(9));
} catch (NullPointerException e) {
    System.out.println("of: NullPointerException");
}
System.out.println("ofNullable: " + Optional.ofNullable(rows.get(9))); // tak samo jak pusta odpowiedź bazy`) },
    9: { prompt: 'Dodaj powtórzony adres do obu wersji. Obie mają rzucić ten sam wyjątek.', hint: 'Baza ma 23505, mapa musi sprawdzić sama.', solution: M(USQL, `for (UserDao users : List.of(new MemoryUserDao(), new JdbcUserDao(connection))) {
    users.insert("a@x.pl");
    try {
        users.insert("a@x.pl");
        System.out.println("przyjęła powtórkę!");
    } catch (TakenException e) {
        System.out.println(users.getClass().getSimpleName() + ": TakenException, użytkowników " + users.findAll().size());
    }
}`, BOTH, SUP) },
    10: { prompt: 'Zobacz różnicę między HashMap a TreeMap przy liście numerów. Która pasuje do ORDER BY id?', hint: 'Użyj napisów jako kluczy i zmieszanej kolejności dodawania.', solution: A('', `Map<String, Integer> hash = new HashMap<>(), linked = new LinkedHashMap<>(), tree = new TreeMap<>();
for (String key : List.of("zamek", "arbuz", "miska", "kubek")) {
    hash.put(key, 1);
    linked.put(key, 1);
    tree.put(key, 1);
}
System.out.println("LinkedHashMap, kolejność dodania: " + linked.keySet());
System.out.println("TreeMap, kolejność klucza: " + tree.keySet());
System.out.println("HashMap ma te same klucze: " + hash.keySet().equals(tree.keySet())); // ale kolejności nie obiecuje`, 'Exception', ['java.util.HashMap']) },
    11: { prompt: 'Pokaż, co się stanie, gdy atrapa odda własną listę, a nie kopię.', hint: 'Wyczyść wynik i zapytaj jeszcze raz.', solution: A(`static class LeakyDao {
    private final List<String> rows = new ArrayList<>(List.of("kubek"));

    List<String> leaking() {
        return rows;
    }

    List<String> safe() {
        return List.copyOf(rows);
    }
}

`, `LeakyDao dao = new LeakyDao();
try {
    dao.safe().clear();
} catch (UnsupportedOperationException e) {
    System.out.println("kopii nie da się zmienić, w środku " + dao.safe().size()); // 1
}
dao.leaking().clear(); // ktoś chciał wyczyścić swój wynik
System.out.println("po wycieku w środku " + dao.safe().size()); // 0, „baza” jest pusta`) },
    12: { prompt: 'Zrób UserService, który przyjmuje UserDao, i uruchom go na obu wersjach.', hint: 'W usłudze nie ma słowa Jdbc ani Memory.', solution: M(USQL, `for (UserDao dao : List.of(new MemoryUserDao(), new JdbcUserDao(connection))) {
    UserService service = new UserService(dao);
    System.out.println(service.register("zly") + ", " + service.register("a@x.pl") + ", " + service.register("a@x.pl"));
}`, BOTH + `record UserService(UserDao users) {
    String register(String email) {
        if (!email.contains("@")) return "zły adres";
        try {
            return "nr " + users.insert(email).id();
        } catch (TakenException e) {
            return "zajęty";
        }
    }
}

`, SUP) },
    13: { prompt: 'Napisz test umowy z pięcioma sprawdzeniami i uruchom go dla obu wersji.', hint: 'Metoda check(nazwa, warunek).', solution: M(USQL, `checkContract(new MemoryUserDao());
checkContract(new JdbcUserDao(connection));`, BOTH + `static void check(String name, boolean ok) {
    System.out.println((ok ? "  OK   " : "  BŁĄD ") + name);
}

static void checkContract(UserDao users) {
    System.out.println(users.getClass().getSimpleName());
    check("na początku pusto", users.findAll().isEmpty());
    User anna = users.insert("a@x.pl"), olek = users.insert("o@x.pl");
    check("lista według numeru", users.findAll().equals(List.of(anna, olek)));
    check("brak to empty", users.findById(999).isEmpty());
    check("zmiana widoczna", users.updateEmail(anna.id(), "n@x.pl") && users.findById(anna.id()).orElseThrow().email().equals("n@x.pl"));
    check("drugie usunięcie to false", users.deleteById(olek.id()) && !users.deleteById(olek.id()));
}

`, SUP) },
    14: { prompt: 'Podziel umowę na czytanie i pisanie. Raport ma dostać tylko czytanie.', hint: 'Jedna klasa może spełniać dwa interfejsy.', solution: A(`interface NoteReader {
    List<String> findAll();
}

interface NoteWriter {
    void insert(String note);
}

static class MemoryNoteDao implements NoteReader, NoteWriter {
    private final List<String> notes = new ArrayList<>();

    public List<String> findAll() {
        return List.copyOf(notes);
    }

    public void insert(String note) {
        notes.add(note);
    }
}

static String report(NoteReader notes) { // notes.insert(…) się tu nie skompiluje
    return "notatek: " + notes.findAll().size();
}

`, `MemoryNoteDao dao = new MemoryNoteDao();
dao.insert("kup chleb");
System.out.println(report(dao));`) },
    15: { prompt: 'Zrób CrudDao<T, ID> i jedną wersję w pamięci dla dowolnego typu. Użyj jej dla książek i miast.', hint: 'Funkcja z obiektu na numer w konstruktorze.', solution: A(CRUD + `record Book(int id, String title) {
}

record City(String code, String name) {
}

`, `CrudDao<Book, Integer> books = new MemoryCrudDao<>(Book::id);
CrudDao<City, String> cities = new MemoryCrudDao<>(City::code);
books.save(new Book(1, "Lalka"));
cities.save(new City("LU", "Lublin"));
System.out.println(books.findById(1) + " " + cities.findById("LU") + " " + cities.existsById("GD"));`, 'Exception', FN) },
    16: { prompt: 'Napisz metodę generyczną, która poda liczbę wierszy dowolnego CrudDao.', hint: 'Typy nie mają znaczenia, więc wystarczy CrudDao<?, ?>.', solution: A(CRUD, `CrudDao<String, Integer> words = new MemoryCrudDao<>(String::length);
words.save("kot");
words.save("kubek");
words.save("pies");
words.save("mur"); // długość 3 już jest, więc zastąpi „kot”
System.out.println(count(words) + " " + words.findAll()); // 3 [mur, kubek, pies]`.replace('count(words)', 'words.findAll().size()'), 'Exception', FN).replace('public static void main', `static int count(CrudDao<?, ?> dao) {
        return dao.findAll().size();
    }

    public static void main`).replace('words.findAll().size() +', 'count(words) +') },
    17: { prompt: 'Rozszerz CrudDao o findByEmail tylko dla użytkowników.', hint: 'interface UserDao extends CrudDao<User, Integer>.', solution: A(CRUD + `record User(int id, String email) {
}

interface UserDao extends CrudDao<User, Integer> {
    default Optional<User> findByEmail(String email) { // działa wszędzie; baza powinna to nadpisać przez WHERE
        return findAll().stream().filter(user -> user.email().equals(email)).findFirst();
    }
}

static class MemoryUserDao extends MemoryCrudDao<User, Integer> implements UserDao {
    MemoryUserDao() {
        super(User::id);
    }
}

`, `UserDao users = new MemoryUserDao();
users.save(new User(1, "a@x.pl"));
System.out.println(users.findByEmail("a@x.pl") + " " + users.findByEmail("nikt@x.pl"));`, 'Exception', FN) },
    18: { prompt: 'Zobacz, że existsById z interfejsu działa od razu w obu wersjach. Nadpisz je w wersji z bazą.', hint: 'default można zastąpić własną metodą.', solution: M(USQL, `UserDao plain = new JdbcUserDao(connection);
int id = plain.insert("a@x.pl").id();
UserDao faster = new UserDao() { // reszta przekazana dalej, tylko existsById własne
    public User insert(String email) { return plain.insert(email); }
    public Optional<User> findById(int id) { throw new IllegalStateException("nie powinno być wołane"); }
    public List<User> findAll() { return plain.findAll(); }
    public boolean updateEmail(int id, String email) { return plain.updateEmail(id, email); }
    public boolean deleteById(int id) { return plain.deleteById(id); }
    @Override public boolean existsById(int id) { return number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE id = ?", id) > 0; }
};
System.out.println("domyślne " + plain.existsById(id) + ", własne " + faster.existsById(id) + " " + faster.existsById(99));`, BOTH, SUP) },
    19: { prompt: 'Przenieś wszystkich użytkowników z jednej wersji do drugiej. Uruchom przeniesienie dwa razy.', hint: 'Drugi raz adresy są już zajęte.', solution: M(USQL, `UserDao source = new MemoryUserDao(), target = new JdbcUserDao(connection);
source.insert("a@x.pl");
source.insert("o@x.pl");
System.out.println("przeniesione " + copy(source, target) + ", potem " + copy(source, target)); // 2, potem 0
System.out.println(target.findAll()); // numery nadaje cel, więc nie muszą być takie same`, BOTH + `static int copy(UserDao source, UserDao target) {
    int copied = 0;
    for (User user : source.findAll()) {
        try {
            target.insert(user.email());
            copied++;
        } catch (TakenException e) {
            // ten adres już jest, więc ponowne uruchomienie jest bezpieczne
        }
    }
    return copied;
}

`, SUP) },
    20: { prompt: 'Zrób DAO ocen: zapisz ocenę i policz średnią. Co oddać, gdy ocen nie ma?', hint: 'OptionalDouble zamiast zera.', solution: A(`interface ReviewDao {
    void insert(String product, int rating);

    OptionalDouble averageRating(String product); // brak ocen: empty, a nie 0
}

static class MemoryReviewDao implements ReviewDao {
    private final Map<String, List<Integer>> ratings = new HashMap<>();

    public void insert(String product, int rating) {
        ratings.computeIfAbsent(product, key -> new ArrayList<>()).add(rating);
    }

    public OptionalDouble averageRating(String product) {
        return ratings.getOrDefault(product, List.of()).stream().mapToInt(Integer::intValue).average();
    }
}

`, `ReviewDao reviews = new MemoryReviewDao();
reviews.insert("kubek", 5);
reviews.insert("kubek", 4);
System.out.println(reviews.averageRating("kubek").getAsDouble()); // 4.5
System.out.println("talerz: " + (reviews.averageRating("talerz").isEmpty() ? "brak ocen" : "oceniony")); // 0 znaczyłoby najgorszy`, 'Exception', ['java.util.HashMap', 'java.util.OptionalDouble']) },
    21: { prompt: 'Wybieraj wersję przy starcie według ustawienia. Nieznana nazwa ma dać jasny błąd.', hint: 'Metoda, która oddaje interfejs, i switch.', solution: M(PSQL, `for (String kind : List.of("memory", "jdbc", "plik")) {
    try {
        System.out.println(kind + " -> " + create(kind, connection).getClass().getSimpleName());
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`, PAPI + PMEM + PJDBC + `static ProductDao create(String kind, Connection connection) { // jedyne miejsce, które zna obie klasy
    return switch (kind) {
        case "memory" -> new MemoryProductDao();
        case "jdbc" -> new JdbcProductDao(connection);
        default -> throw new IllegalArgumentException("Nieznany rodzaj zapisu: " + kind + " (jest memory, jdbc)");
    };
}

`) },
    22: { prompt: 'Zbuduj dekorator, który wypisuje nazwę metody i czas. Ma działać z każdą wersją.', hint: 'Ten sam interfejs i pole z prawdziwym DAO.', solution: A(PAPI + PMEM + `record LoggingProductDao(ProductDao real, List<String> log) implements ProductDao {
    public int insert(String name) {
        return measured("insert", () -> real.insert(name));
    }

    public List<String> findNames() {
        return measured("findNames", real::findNames);
    }

    private <T> T measured(String method, Supplier<T> action) {
        long start = System.nanoTime();
        try {
            return action.get();
        } finally { // także przy wyjątku
            log.add(method + (System.nanoTime() - start < 1_000_000_000 ? " szybko" : " WOLNO"));
        }
    }
}

`, `List<String> log = new ArrayList<>();
ProductDao products = new LoggingProductDao(new MemoryProductDao(), log);
products.insert("kubek");
System.out.println(products.findNames()); // wynik bez zmian
System.out.println(log);`, 'Exception', SUP) },
    23: { prompt: 'Zrób dekorator z pamięcią wyników dla findById. Kiedy trzeba go czyścić?', hint: 'Po każdej zmianie i usunięciu.', solution: A(API + MEM + `static class CachingUserDao implements UserDao {
    private final UserDao real;
    private final Map<Integer, Optional<User>> cache = new LinkedHashMap<>();
    int misses;

    CachingUserDao(UserDao real) {
        this.real = real;
    }

    public Optional<User> findById(int id) {
        return cache.computeIfAbsent(id, key -> {
            misses++;
            return real.findById(key);
        });
    }

    public User insert(String email) {
        User user = real.insert(email);
        cache.remove(user.id()); // mogła tu być zapamiętana odpowiedź „nie ma”
        return user;
    }

    public List<User> findAll() {
        return real.findAll();
    }

    public boolean updateEmail(int id, String email) {
        cache.remove(id);
        return real.updateEmail(id, email);
    }

    public boolean deleteById(int id) {
        cache.remove(id);
        return real.deleteById(id);
    }
}

`, `CachingUserDao users = new CachingUserDao(new MemoryUserDao());
int id = users.insert("a@x.pl").id();
for (int i = 0; i < 5; i++) users.findById(id);
System.out.println("pięć pytań, do środka " + users.misses); // 1
users.updateEmail(id, "n@x.pl");
System.out.println(users.findById(id) + ", do środka " + users.misses); // nowy adres, 2`) },
    24: { prompt: 'Zrób atrapę, która udaje awarię bazy, i sprawdź usługę.', hint: 'Klasa anonimowa rzucająca wyjątek.', solution: A(PAPI + `static String show(ProductDao products) {
    try {
        return "produkty " + products.findNames();
    } catch (IllegalStateException e) {
        return "chwilowo niedostępne";
    }
}

`, `ProductDao broken = new ProductDao() {
    public int insert(String name) {
        throw new IllegalStateException("brak połączenia");
    }

    public List<String> findNames() {
        throw new IllegalStateException("brak połączenia");
    }
};
System.out.println(show(broken)); // prawdziwej bazy nie trzeba wyłączać`) },
    25: { prompt: 'Zrób raport z dwóch DAO: ilu użytkowników i ile zamówień. Podaj je jako lambdy.', hint: 'Interfejs z jedną metodą można zapisać lambdą.', solution: A(`@FunctionalInterface
interface Counter {
    long count();
}

record Report(Counter users, Counter orders) {
    String text() {
        long people = users.count();
        return people == 0 ? "brak użytkowników" : "zamówień na osobę: " + (double) orders.count() / people;
    }
}

`, `System.out.println(new Report(() -> 4, () -> 10).text()); // 2.5
System.out.println(new Report(() -> 0, () -> 0).text()); // bez dzielenia przez zero`) },
    26: { prompt: 'Porównaj czas 2000 odczytów z bazy w pamięci i z mapy.', hint: 'Liczy się rząd wielkości, a nie dokładny wynik.', solution: M(USQL, `UserDao memory = new MemoryUserDao(), database = new JdbcUserDao(connection);
memory.insert("a@x.pl");
database.insert("a@x.pl");
for (int i = 0; i < 3; i++) { // rozgrzewka
    time(memory);
    time(database);
}
System.out.println("mapa szybsza od bazy: " + (time(memory) < time(database)));
// H2 w pamięci to i tak najlepszy przypadek. Przez sieć różnica jest dużo większa`, BOTH + `static long time(UserDao users) {
    long start = System.nanoTime();
    for (int i = 0; i < 2_000; i++) users.findById(1).orElseThrow();
    return System.nanoTime() - start;
}

`, SUP) },
    27: { prompt: 'Zamień SQLException w umowie na własny wyjątek. Co się zmienia dla wersji w pamięci?', hint: 'throws w interfejsie dotyczy wszystkich, którzy go wołają.', solution: A(`interface BadDao {
    String find(int id) throws SQLException; // zdradza JDBC
}

interface GoodDao {
    String find(int id); // DataException jest niesprawdzany
}

`, `BadDao bad = id -> "kubek";
GoodDao good = id -> "kubek";
try { // przy mapie SQLException nigdy nie poleci, a i tak trzeba go obsłużyć
    System.out.println("zła umowa: " + bad.find(1));
} catch (SQLException e) {
    System.out.println("nie zdarzy się");
}
System.out.println("dobra umowa: " + good.find(1));`, 'Exception', ['java.sql.SQLException']) },
    28: { prompt: 'Wpuść do testu umowy celowo zepsutą wersję. Test ma ją złapać.', hint: 'Zepsuj kolejność albo powtórki.', solution: A(API + MEM + `static class BrokenUserDao extends MemoryUserDao {
    @Override
    public List<User> findAll() { // odwrotna kolejność
        List<User> users = new ArrayList<>(super.findAll());
        Collections.reverse(users);
        return users;
    }
}

static List<String> violations(UserDao users) {
    List<String> result = new ArrayList<>();
    User first = users.insert("z@x.pl"), second = users.insert("a@x.pl");
    if (!users.findAll().equals(List.of(first, second))) result.add("zła kolejność");
    try {
        users.insert("a@x.pl");
        result.add("przyjęta powtórka");
    } catch (TakenException e) {
        // tak ma być
    }
    if (users.findById(999).isPresent()) result.add("ktoś spoza listy");
    return result;
}

`, `System.out.println("dobra: " + violations(new MemoryUserDao())); // []
System.out.println("zepsuta: " + violations(new BrokenUserDao())); // [zła kolejność]`, 'Exception', ['java.util.Collections']) },
    29: { prompt: 'Policz wywołania każdej metody dowolnego DAO bez pisania dekoratora ręcznie.', hint: 'Proxy.newProxyInstance z java.lang.reflect.', solution: A(PAPI + PMEM + `static ProductDao counting(ProductDao real, Map<String, Integer> calls) {
    return (ProductDao) Proxy.newProxyInstance(ProductDao.class.getClassLoader(), new Class<?>[]{ProductDao.class}, (proxy, method, values) -> {
        calls.merge(method.getName(), 1, Integer::sum);
        return method.invoke(real, values);
    });
}

`, `Map<String, Integer> calls = new TreeMap<>();
ProductDao products = counting(new MemoryProductDao(), calls);
products.insert("kubek");
products.insert("miska");
System.out.println(products.findNames() + " " + calls); // {findNames=1, insert=2}
// podobny mechanizm stosuje Spring, np. przy @Transactional`, 'Exception', ['java.lang.reflect.Proxy']) },
    30: { prompt: 'Złóż listę zadań: umowa, dwie wersje, usługa, wspólny test umowy i dekorator z licznikiem.', hint: 'Połącz zadania 5, 12, 13 i 22.', solution: M('CREATE TABLE zadania (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tytul VARCHAR(30), zrobione BOOLEAN DEFAULT FALSE);', `System.out.println("pamięć: " + violations(new MemoryTaskDao()));
System.out.println("baza: " + violations(new JdbcTaskDao(connection)));
run(connection, "DELETE FROM zadania");
CountingTaskDao counting = new CountingTaskDao(new JdbcTaskDao(connection));
TaskService service = new TaskService(counting);
System.out.println(service.add(" ") + ", " + service.add("kup chleb"));
System.out.println(service.finish(999) + ", otwarte " + counting.findOpen() + ", wywołań " + counting.calls);`, DB + `interface TaskDao {
    int insert(String title);

    boolean markDone(int id); // false, gdy numeru nie ma

    List<String> findOpen();  // w kolejności dodania
}

static class MemoryTaskDao implements TaskDao {
    private final Map<Integer, String> titles = new TreeMap<>();
    private final Map<Integer, Boolean> done = new TreeMap<>();

    public int insert(String title) {
        int id = titles.size() + 1;
        titles.put(id, title);
        done.put(id, false);
        return id;
    }

    public boolean markDone(int id) {
        return done.replace(id, true) != null;
    }

    public List<String> findOpen() {
        return titles.entrySet().stream().filter(task -> !done.get(task.getKey())).map(Map.Entry::getValue).toList();
    }
}

record JdbcTaskDao(Connection connection) implements TaskDao {
    public int insert(String title) {
        return insertKey(connection, "INSERT INTO zadania (tytul) VALUES (?)", title);
    }

    public boolean markDone(int id) {
        return run(connection, "UPDATE zadania SET zrobione = TRUE WHERE id = ?", id) == 1;
    }

    public List<String> findOpen() {
        try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT tytul FROM zadania WHERE NOT zrobione ORDER BY id")) {
            List<String> titles = new ArrayList<>();
            while (row.next()) titles.add(row.getString("tytul"));
            return titles;
        } catch (SQLException e) {
            throw new DataException("Błąd odczytu zadań", e);
        }
    }
}

static class CountingTaskDao implements TaskDao {
    private final TaskDao real;
    int calls;

    CountingTaskDao(TaskDao real) {
        this.real = real;
    }

    public int insert(String title) {
        calls++;
        return real.insert(title);
    }

    public boolean markDone(int id) {
        calls++;
        return real.markDone(id);
    }

    public List<String> findOpen() {
        calls++;
        return real.findOpen();
    }
}

record TaskService(TaskDao tasks) {
    String add(String title) {
        return title.isBlank() ? "podaj treść" : "dodane, nr " + tasks.insert(title.strip());
    }

    String finish(int id) {
        return tasks.markDone(id) ? "zrobione" : "nie ma zadania " + id;
    }
}

static List<String> violations(TaskDao tasks) {
    List<String> result = new ArrayList<>();
    int first = tasks.insert("pierwsze");
    tasks.insert("drugie");
    if (!tasks.markDone(first) || !tasks.markDone(first)) result.add("oznaczanie dwa razy");
    if (tasks.markDone(first + 1000)) result.add("nieistniejący numer");
    if (!tasks.findOpen().equals(List.of("drugie"))) result.add("lista otwartych " + tasks.findOpen());
    return result;
}

`) },
  },
  quiz: {
    1: Q('B', 'Co jest zapisane w interfejsie UserDao?', ['Zapytania SQL i nazwy kolumn tabeli', 'Jakie operacje są dostępne, bez sposobu wykonania', 'Hasło i adres bazy danych', 'Zasady rejestracji użytkownika'], 'Sposób wykonania mieszka w klasie, np. JdbcUserDao. Dlatego może ich być kilka.'),
    2: Q('D', 'Pole w usłudze: jaki typ wybrać?', ['JdbcUserDao, bo to on naprawdę zapisuje', 'Object, żeby pasowało do wszystkiego', 'Connection, bo i tak jest potrzebne', 'UserDao, czyli sam interfejs'], 'Usługa z polem JdbcUserDao nie przyjmie w teście wersji z mapą.'),
    3: Q('A', 'Po co druga wersja DAO, na mapie?', ['Do testów usługi, które mają trwać milisekundy', 'Do trwałego przechowywania danych klientów', 'Żeby baza miała kopię zapasową', 'Bo interfejs wymaga co najmniej dwóch klas'], 'Mapa znika razem z programem. Do sprawdzenia zasad to zaleta: każdy test zaczyna od zera.'),
    4: J('C', 'Co wypisze:', ['true', 'null', 'false', 'Błąd'], 'Metoda default zawołała findById, a ta oddała pusty Optional. Klasa nie musiała pisać existsById.', `interface Dao {
    Optional<String> findById(int id);
    default boolean existsById(int id) { return findById(id).isPresent(); }
}
Dao dao = id -> id == 1 ? Optional.of("Anna") : Optional.empty();
System.out.println(dao.existsById(9));`),
    5: J('B', 'Co się stanie?', ['Wypisze Optional.empty', 'NullPointerException', 'Wypisze Optional[null]', 'Wypisze null'], 'of() nie przyjmuje null. Użyj ofNullable(), wtedy mapa zachowa się jak baza bez wiersza.', `Map<Integer, String> rows = Map.of(1, "Anna");
System.out.println(Optional.of(rows.get(9)));`, [], { ocz: 'BLAD NullPointerException' }),
    6: J('D', 'Co wypisze:', ['Optional[null]', 'null', 'Błąd', 'Optional.empty'], 'ofNullable() zamienia null na pusty Optional. Tak samo odpowiada wersja z bazą.', `Map<Integer, String> rows = Map.of(1, "Anna");
System.out.println(Optional.ofNullable(rows.get(9)));`),
    7: J('A', 'Co wypisze:', ['0', '2', '1', 'Błąd'], 'Metoda oddała swoją listę, a nie kopię. clear() z zewnątrz wyczyścił „bazę” w pamięci.', `class Dao {
    private final List<String> rows = new ArrayList<>(List.of("a", "b"));
    List<String> findAll() { return rows; }
}
Dao dao = new Dao();
dao.findAll().clear();
System.out.println(dao.findAll().size());`),
    8: J('C', 'Co się stanie?', ['Wypisze 1', 'Wypisze 0', 'UnsupportedOperationException', 'Wypisze 2'], 'List.copyOf() oddaje listę tylko do odczytu. Wnętrze DAO jest bezpieczne, a błąd widać od razu.', `class Dao {
    private final List<String> rows = new ArrayList<>(List.of("a", "b"));
    List<String> findAll() { return List.copyOf(rows); }
}
Dao dao = new Dao();
dao.findAll().clear();
System.out.println(dao.findAll().size());`, [], { ocz: 'BLAD UnsupportedOperationException' }),
    9: J('B', 'Co wypisze:', ['[3, 1, 2]', '[1, 2, 3]', '[1, 3, 2]', '[3, 2, 1]'], 'TreeMap układa według klucza, czyli tak jak ORDER BY id. Do atrapy pasuje lepiej niż HashMap.', `Map<Integer, String> rows = new TreeMap<>();
for (int id : new int[]{3, 1, 2}) rows.put(id, "x");
System.out.println(rows.keySet());`),
    10: J('D', 'Co wypisze:', ['[1, 2, 3]', '[]', '[2, 1, 3]', '[3, 1, 2]'], 'LinkedHashMap pamięta kolejność dodania. To dobra atrapa, gdy umowa mówi „w kolejności dodania”.', `Map<Integer, String> rows = new LinkedHashMap<>();
for (int id : new int[]{3, 1, 2}) rows.put(id, "x");
System.out.println(rows.keySet());`),
    11: J('A', 'Atrapa bez sprawdzania powtórek. Co wypisze:', ['2', '1', 'Błąd', '0'], 'Prawdziwa baza z UNIQUE odrzuciłaby drugi wpis. Ta atrapa kłamie i test nie wykryje brakującej obsługi.', `Map<Integer, String> rows = new TreeMap<>();
rows.put(1, "a@x.pl");
rows.put(2, "a@x.pl");
System.out.println(rows.size());`),
    12: J('C', 'Co wypisze:', ['true', '1', 'false', 'Błąd'], 'Za drugim razem nie było czego usuwać, więc remove() oddało null. Umowa mówi wtedy: false.', `Map<Integer, String> rows = new TreeMap<>(Map.of(1, "Anna"));
rows.remove(1);
System.out.println(rows.remove(1) != null);`),
    13: J('D', 'Ta sama umowa po stronie bazy. Co wypisze:', ['true', '1', 'Błąd', 'false'], 'Drugi DELETE zmienił zero wierszy. Obie wersje odpowiadają tak samo.', `connection.createStatement().executeUpdate("DELETE FROM uzytkownicy WHERE id = 1");
int removed = connection.createStatement().executeUpdate("DELETE FROM uzytkownicy WHERE id = 1");
System.out.println(removed == 1);`, [tab('uzytkownicy', 'id INT PRIMARY KEY, email VARCHAR(20)', [[1, 'a@x.pl']])]),
    14: J('B', 'Co wypisze:', ['real', 'log real', 'real log', 'log'], 'Dekorator zrobił swoje i przekazał wywołanie dalej. Kod, który woła save(), niczego nie zauważy.', `interface Dao { void save(); }
StringBuilder out = new StringBuilder();
Dao real = () -> out.append("real");
Dao logging = () -> { out.append("log "); real.save(); };
logging.save();
System.out.println(out);`),
    15: J('A', 'Co wypisze:', ['szybkie', 'domyślne', 'Błąd kompilacji', 'domyślne szybkie'], 'Klasa ma pierwszeństwo przed metodą default. Tak wersja z bazą podmienia findById na lżejsze zapytanie.', `interface Dao { default String exists() { return "domyślne"; } }
class JdbcDao implements Dao { public String exists() { return "szybkie"; } }
Dao dao = new JdbcDao();
System.out.println(dao.exists());`),
    16: J('C', 'Co wypisze:', ['Dao', 'Object', 'MemoryDao', 'Błąd'], 'Typ zmiennej to umowa, ale obiekt nadal jest konkretną klasą. Usługa nie powinna o to pytać.', `interface Dao { }
class MemoryDao implements Dao { }
Dao dao = new MemoryDao();
System.out.println(dao.getClass().getSimpleName());`),
    17: Q('D', 'Dwie klasy mają te same metody, a dla braku wiersza jedna rzuca wyjątek, a druga oddaje empty. Kto to wykryje?', ['Kompilator przy pierwszym uruchomieniu budowania', 'Interfejs, bo sprawdza zachowanie metod', 'Nikt, to jest dozwolone i bezpieczne', 'Test umowy uruchomiony na obu klasach'], 'Kompilator porównuje tylko podpisy. Zachowanie opisuje komentarz i sprawdza test.'),
    18: Q('A', 'Co warto dopisać w komentarzu przy findById?', ['Co oddaje, gdy numeru nie ma', 'Jakiego sterownika używa', 'Kto napisał tę metodę i kiedy', 'Ile linii ma jej treść'], 'To część umowy, której nie widać w samej nazwie. Autor drugiej wersji musi ją znać.'),
    19: Q('C', 'Dlaczego throws SQLException w interfejsie to kłopot?', ['Wyjątek spowalnia każde wywołanie metody', 'Interfejs nie może mieć słowa throws', 'Mapa i API też muszą udawać, że są JDBC', 'Program nie zapisze danych'], 'Usługa musi wtedy łapać wyjątek z java.sql, nawet gdy bazy nie ma. Zamień go na własny, niesprawdzany.'),
    20: Q('B', 'JdbcUserDao dostaje 23505. Co powinna zobaczyć usługa?', ['SQLException z numerem błędu, nazwą tabeli i treścią zapytania', 'Ten sam TakenException, który rzuca wersja w pamięci', 'Zwykłe null zamiast użytkownika', 'Napis „23505”'], 'Umowa mówi językiem programu. Wtedy test na mapie sprawdza też obsługę powtórki.'),
    21: Q('D', 'Interfejs z jedną klasą, bez testów. Czy zawsze warto?', ['Tak, inaczej Java nie skompiluje klasy z zapytaniami', 'Tak, bo interfejs przyspiesza zapytania', 'Nie, interfejsów nie używa się przy bazach', 'Niekoniecznie, można go dodać, gdy będzie potrzebny'], 'W większości IDE wyciągniesz interfejs z klasy jednym poleceniem. Dodaj go, gdy pojawi się druga wersja lub test z atrapą.'),
    22: Q('A', 'Jak nazwać klasy?', ['Umowa UserDao, a klasy JdbcUserDao i MemoryUserDao', 'Umowa IUser, a klasy User1 i User2', 'Wszystkie tak samo, w różnych plikach', 'Umowa UserDao, a klasa UserDaoImpl2Final'], 'Nazwa klasy mówi, czym się różni od innych. „Impl” nie mówi nic.'),
    23: Q('C', 'Raport ma tylko czytać. Jak nie dać mu kasowania?', ['Komentarzem „nie kasuj” przy polu w raporcie', 'Osobną tabelą z kopią danych', 'Interfejsem UserReader bez metod zapisu', 'Metodą delete, która nic nie robi'], 'Czego nie ma w typie, tego nie da się zawołać. Ta sama klasa może spełniać oba interfejsy.'),
    24: Q('B', 'Czym jest T w CrudDao<T, ID>?', ['Zawsze typem kolumny z tekstem', 'Typem obiektu, np. User albo Product', 'Nazwą tabeli zapisaną wielką literą', 'Skrótem od słowa Transaction'], 'UserDao extends CrudDao<User, Integer> wstawia prawdziwe typy. Kompilator pilnuje potem, by nie zapisać tam produktu.'),
    25: Q('D', 'Gdzie dodać findByEmail, gdy masz CrudDao?', ['W CrudDao, wtedy mają ją też produkty', 'W klasie User', 'W usłudze, razem z zapytaniem SQL', 'W UserDao, które rozszerza CrudDao'], 'Wspólna umowa ma tylko to, co naprawdę wspólne. Produkt nie ma adresu.'),
    26: Q('A', 'Zamówień nie wolno kasować, a CrudDao ma deleteById. Co lepiej?', ['Nie rozszerzać CrudDao, wypisać tylko dozwolone metody', 'Zostawić metodę, która po cichu nic nie robi', 'Usunąć zamówienia ze wszystkich interfejsów', 'Kasować, ale rzadko'], 'Umowa nie powinna obiecywać czegoś, czego nie wolno. Wyjątek w środku to rozwiązanie awaryjne.'),
    27: Q('C', 'Atrapa używa HashMap, a test porównuje całą listę. Co może się dziać?', ['Test zawsze pokaże błąd, bo HashMap gubi część wpisów', 'HashMap posortuje wyniki malejąco', 'Test przechodzi przypadkiem i kiedyś przestanie', 'Lista będzie pusta'], 'HashMap nie obiecuje kolejności. Weź TreeMap albo LinkedHashMap, zależnie od umowy.'),
    28: Q('B', 'Umowa mówi: findAll() według numeru. Czego potrzebuje wersja z bazą?', ['Niczego, baza zawsze oddaje wiersze po kolei', 'ORDER BY id w zapytaniu', 'Drugiej tabeli z kolejnością', 'Klasy TreeMap po stronie bazy'], 'Bez ORDER BY kolejność bywa dobra tylko przypadkiem, np. na małej tabeli.'),
    29: Q('D', 'Test usługi przechodzi z atrapą, a w programie leci błąd składni SQL. Czego zabrakło?', ['Drugiej atrapy z innymi danymi', 'Dłuższych nazw metod', 'Większej liczby testów usługi', 'Testu wersji z bazą na prawdziwej bazie'], 'Atrapa nie zna SQL. Po to jest osobny test, a najlepiej wspólny test umowy.'),
    30: Q('A', 'Jak uruchomić ten sam test umowy dla dwóch klas?', ['Napisać go tak, by przyjmował UserDao', 'Skopiować go i zmienić nazwę klasy', 'Uruchomić go dwa razy na mapie', 'Połączyć obie klasy w jedną'], 'W JUnit robi się to klasą abstrakcyjną z metodą createDao(). Każda wersja dopisuje tylko tę jedną metodę.'),
    31: Q('C', 'Czym jest dekorator DAO?', ['Klasą, która wypisuje w konsoli wyniki zapytań w postaci kolorowej tabeli', 'Interfejsem bez metod', 'Klasą z tym samym interfejsem, która coś dodaje i woła prawdziwe DAO', 'Kopią tabeli z dodatkową kolumną'], 'Np. pomiar czasu lub cache. Można je nakładać jeden na drugi, a usługa o tym nie wie.'),
    32: Q('B', 'Chcesz mierzyć czas każdej metody DAO w 12 klasach. Co jest najmniej uciążliwe?', ['Dopisać System.nanoTime() na początku i końcu każdej metody', 'Jedno proxy albo mechanizm biblioteki dla wszystkich', 'Mierzyć stoperem przed ekranem', 'Zmienić nazwy metod na wolniejsze'], 'Proxy przechwytuje każde wywołanie interfejsu. Podobnie działa AOP w Springu.'),
    33: Q('D', 'Cache w dekoratorze: updateEmail() nie czyści pamięci. Co zobaczy użytkownik?', ['Błąd zapisu przy każdej zmianie adresu', 'Puste pole zamiast adresu', 'Dwa konta z różnymi adresami', 'Stary adres, choć w bazie jest nowy'], 'Każda zmiana musi usunąć zapamiętany wpis. To najtrudniejsza część cache.'),
    34: Q('A', 'Cache zapamiętał „nie ma numeru 7”, a potem dodano numer 7. Co trzeba zrobić?', ['Usunąć wpis 7 także przy insert', 'Nic, dodawanie nie dotyczy pamięci', 'Wyłączyć nadawanie numerów', 'Poczekać, aż użytkownik wróci'], 'Zapamiętana odpowiedź „nie ma” też się starzeje.'),
    35: Q('C', 'Kto w programie zna nazwę JdbcUserDao?', ['Każda usługa, która zapisuje dane', 'Nikt, klasa tworzy się sama', 'Miejsce, które składa program przy starcie', 'Przeglądarka użytkownika'], 'Tam piszesz new UserService(new JdbcUserDao(…)). W Springu robi to kontener.'),
    36: Q('B', 'Ustawienie „zapis=pilk” z literówką. Co powinna zrobić metoda tworząca DAO?', ['Po cichu użyć wersji w pamięci', 'Zatrzymać start z jasnym komunikatem', 'Oddać null i pozwolić programowi ruszyć', 'Wybrać losowo'], 'Cicha wersja w pamięci zgubi dane po restarcie. Lepiej nie wystartować niż udawać zapis.'),
    37: Q('D', 'Dane przenosisz metodą copy(UserDao source, UserDao target). Co zyskujesz?', ['Kopiowanie bez pętli i bez pamięci', 'Pewność, że numery po przeniesieniu będą takie same', 'Automatyczne szyfrowanie po drodze', 'Jedną metodę dla każdej pary: baza, mapa, plik'], 'Numery nadaje zwykle cel, więc mogą się różnić. Gdy są ważne, przenieś je świadomie.'),
    38: Q('A', 'copy() przerwano w połowie i uruchomiono jeszcze raz. Co ułatwi sprawę?', ['Pomijanie adresów, które już są w celu', 'Skasowanie wszystkich danych źródłowych', 'Zmiana nazwy metody', 'Dodawanie bez sprawdzania'], 'Wtedy można ją powtarzać dowolną liczbę razy. Taką operację nazywa się idempotentną.'),
    39: Q('C', 'Metoda default findByEmail pobiera wszystkich i filtruje w Javie. Co z wersją dla bazy?', ['Zostawić, bo default działa zawsze dobrze', 'Usunąć metodę z interfejsu i z usług', 'Nadpisać ją zapytaniem z WHERE', 'Zmniejszyć tabelę'], 'Dla mapy z dziesięcioma wpisami jest dobra. Przy milionie wierszy pobierałaby całą tabelę.'),
    40: Q('B', 'Dodajesz nową metodę do interfejsu, a jest pięć klas. Co się stanie?', ['Nic, klasy dostaną pustą metodę i skompilują się bez zmian', 'Klasy się nie skompilują, chyba że metoda jest default', 'Klasy usuną stare metody', 'Metoda zadziała tylko w pierwszej'], 'To dobra wiadomość: kompilator pokaże każde miejsce do uzupełnienia.'),
    41: Q('D', 'Atrapa pisana ręcznie czy Mockito?', ['Zawsze Mockito, bo ręczna atrapa nie potrafi pamiętać danych', 'Zawsze ręczna, Mockito nie działa z interfejsem', 'Żadna, testy wymagają bazy', 'Obie są dobre: ręczna pamięta dane, Mockito udaje odpowiedzi'], 'Do DAO wygodna bywa mapa: zapisujesz i odczytujesz naprawdę. Mockito przydaje się np. do udawania awarii.'),
    42: Q('A', 'W teście napisano: when(dao.findById(1)).thenReturn(null). Co jest nie tak?', ['Umowa mówi Optional, więc prawdziwe DAO nigdy nie odda null', 'Mockito nie obsługuje liczb', 'findById powinno przyjmować tekst', 'Nic, null to też wynik'], 'Test sprawdza sytuację, której nie ma, a pomija prawdziwą: Optional.empty().'),
    43: Q('C', 'Jak zasymulować w teście brak połączenia z bazą?', ['Odłączyć kabel sieciowy na czas testu', 'Usunąć na chwilę tabelę w bazie używanej przez zespół', 'Podać DAO, które rzuca wyjątek w każdej metodzie', 'Nie da się tego sprawdzić'], 'Kilka linii klasy anonimowej wystarczy, żeby sprawdzić komunikat dla użytkownika.'),
    44: Q('B', 'Usługa robi: if (dao instanceof JdbcUserDao). Co to zdradza?', ['Że program jest dobrze przetestowany', 'Że umowa czegoś nie obejmuje i usługa ją omija', 'Że interfejs ma za dużo metod default', 'Że baza jest wolna'], 'Nowa wersja DAO tego if nie przejdzie. Dodaj brakującą operację do interfejsu.'),
    45: Q('D', 'Czy metody interfejsu DAO powinny przyjmować Connection?', ['Tak, każda, żeby było wiadomo, skąd dane', 'Tak, ale tylko jako ostatni parametr', 'Nie, bo Connection nie może być parametrem', 'Lepiej nie, bo mapa ani plik go nie potrzebują'], 'Połączenie to sprawa wersji JDBC. Jak dzielić je w transakcji, pokaże osobna lekcja.'),
    46: Q('A', 'findAll() oddaje null przy pustej tabeli. Co się psuje u wywołujących?', ['Każda pętla po wyniku rzuci wyjątek', 'Tabela przestanie przyjmować wiersze', 'Nic, null to pusta lista', 'Kolejność wyników'], 'Pusta lista działa w pętli, w size() i w strumieniu. Nie trzeba o niej pamiętać.'),
    47: Q('C', 'Atrapa ma obiekty z setterami. Usługa zmienia obiekt, ale zapomina zawołać update(). Co pokaże test?', ['Błąd, bo mapa sprawdza, czy obiekt został zapisany', 'Dwa różne obiekty w mapie', 'Że wszystko działa, choć w bazie nic się nie zmieni', 'Pustą listę'], 'Mapa trzyma ten sam obiekt, więc widzi zmianę. Użyj rekordów albo przechowuj kopie.'),
    48: Q('B', 'Jak zabezpieczyć się przed poprzednim błędem?', ['Usunąć test usługi, który go nie wykrył', 'Używać rekordów, których nie da się zmienić', 'Zawołać update() dwa razy', 'Dodać Thread.sleep'], 'Zmiana rekordu tworzy nowy obiekt. Bez update() mapa ma nadal stary i test pokaże błąd.'),
    49: Q('D', 'Wersja w pamięci ma własną, 300-liniową logikę zapytań. Co to oznacza?', ['Dobrą atrapę, bo robi dokładnie to samo co prawdziwa baza', 'Że trzeba ją przenieść do usługi', 'Że SQL jest już niepotrzebny', 'Za dużo pracy: lepiej testować na prawdziwej bazie'], 'Atrapa ma być prosta. Skomplikowane wyszukiwanie sprawdzaj tam, gdzie działa naprawdę.'),
    50: Q('A', 'Ile metod powinien mieć dobry interfejs DAO?', ['Tyle, ile potrzebują jego użytkownicy', 'Dokładnie pięć', 'Co najmniej dwadzieścia, na zapas', 'Jedną: execute(String sql)'], 'Metoda bez wywołań to praca dla każdej kolejnej wersji. Dodasz ją, gdy będzie potrzebna.'),
    51: Q('C', 'Interfejs ma metodę saveOrUpdate(). Co musi wyjaśnić komentarz?', ['Czy zapytanie jest pisane wielkimi literami', 'Ile milisekund trwa zapis w teście', 'Po czym poznaje, czy dodać, czy zmienić', 'Kto wymyślił nazwę'], 'Zwykle po numerze: brak numeru to nowy. Dwie metody, insert i update, są często czytelniejsze.'),
    52: Q('B', 'Umowa: updateEmail() dla złego numeru oddaje false. Autor nowej wersji rzuca wyjątek. Kto ma rację?', ['Autor nowej wersji, bo wyjątek jest dokładniejszy od false', 'Umowa, a zmienić ją można tylko dla wszystkich naraz', 'Obaj, każda klasa decyduje sama', 'Nikt, metoda powinna oddać null'], 'Kod sprawdzający false przestałby działać po podmianie wersji.'),
    53: Q('D', 'Która zasada mówi, że każdą wersję można podstawić bez niespodzianek?', ['Zasada najmniejszego hasła', 'Reguła trzech kopii: mapa, baza i plik zapasowy', 'Prawo pierwszego zapisu', 'Zasada podstawienia Liskov, litera L w SOLID'], 'W praktyce: test umowy przechodzi dla każdej klasy.'),
    54: Q('A', 'Która litera SOLID mówi o małych, wąskich interfejsach?', ['I: Interface Segregation', 'S: Single Responsibility', 'O: Open/Closed', 'D: Dependency Inversion'], 'UserReader i UserWriter to jej prosty przykład. D mówi, by zależeć od umowy, a nie od szczegółu.'),
    55: Q('C', 'Usługa zależy od UserDao, a JdbcUserDao też go implementuje. Co to daje?', ['Usługa dziedziczy po klasie z bazą', 'Obie klasy muszą być w jednym pliku', 'Usługa i SQL nie znają się nawzajem', 'Interfejs musi mieć pole connection'], 'Oba kierunki wskazują na umowę. To właśnie odwrócenie zależności.'),
    56: Q('B', 'Spring Data: piszesz tylko interface UserRepository. Skąd bierze się klasa?', ['Trzeba ją dopisać przed wdrożeniem', 'Biblioteka tworzy ją przy starcie programu', 'Generuje ją baza na podstawie tabeli', 'Kompilator dodaje ją do pliku'], 'Używa proxy, czyli tego samego pomysłu co dekorator dla dowolnego interfejsu.'),
    57: Q('D', 'Metody klasy z interfejsu napisano bez public. Co się stanie?', ['Zadziałają tylko w tym samym pakiecie', 'Staną się prywatne przy starcie', 'Nic, public jest domyślne', 'Kompilator odrzuci klasę'], 'W interfejsie są publiczne, a klasa nie może dać słabszego dostępu.'),
    58: Q('A', 'Do czego służy @Override przy metodzie z interfejsu?', ['Kompilator wykryje literówkę w nazwie lub parametrach', 'Metoda działa szybciej, bo Java pomija jej szukanie w interfejsie', 'Metoda staje się publiczna', 'Interfejs zapamięta klasę'], 'Szczególnie pomaga, gdy interfejs się zmieni, a klasa ma starą wersję metody.'),
    59: Q('C', 'Interfejs z jedną metodą count(). Jak najkrócej podać atrapę?', ['Osobnym plikiem z klasą i konstruktorem', 'Przez dziedziczenie po Object', 'Lambdą: () -> 5', 'Przez plik konfiguracyjny'], 'Interfejs z jedną metodą abstrakcyjną przyjmuje lambdę. To kolejny powód, by trzymać je małe.'),
    60: Q('B', 'Test zostawia dane w statycznej mapie atrapy. Co się stanie z następnym testem?', ['Dostanie czystą mapę, bo JUnit ją czyści', 'Zobaczy cudze dane i może się wysypać', 'Nie uruchomi się', 'Pójdzie szybciej'], 'Twórz nową atrapę w każdym teście. Bez static problem znika sam.'),
    61: Q('D', 'Prawdziwe numery z bazy: 1, 2, 5, bo dwa zapisy się nie udały. Czego nie zakładać w teście umowy?', ['Że numer jest liczbą', 'Że nowy numer jest inny niż poprzedni', 'Że da się go odczytać', 'Że numery idą bez przerw'], 'Sprawdzaj insert(...).id(), a nie wpisaną na sztywno trójkę.'),
    62: Q('A', 'Czy atrapa może nadawać numery od 1000?', ['Tak, jeśli umowa mówi tylko: każdy inny', 'Nie, numery w każdej wersji muszą zaczynać się od 1', 'Nie, baza by się pogubiła', 'Tak, ale tylko parzyste'], 'Pomaga to nawet wykryć kod, który po cichu liczy na numer 1.'),
    63: Q('C', 'Interfejs mówi: List<User> findAll(). Klasa oddaje ArrayList. Czy to w porządku?', ['Nie, typy muszą być identyczne', 'Nie, ArrayList nie jest listą', 'Tak, ArrayList spełnia List', 'Tak, ale trzeba rzutować wynik'], 'Wywołujący zna tylko List, więc możesz później zmienić rodzaj listy.'),
    64: Q('B', 'Umowa ma metodę findPage(int page, int size). Co koniecznie zapisać?', ['Ulubioną liczbę wierszy autora', 'Czy pierwsza strona to 0 czy 1', 'Nazwę tabeli z danymi', 'Rozmiar ekranu użytkownika'], 'Dwie wersje z różnym początkiem będą się różnić o całą stronę.'),
    65: Q('D', 'Co jest gorsze: brak atrapy czy atrapa, która zachowuje się inaczej niż baza?', ['Brak, bo bez atrapy testy usługi w ogóle nie ruszą', 'Obie sytuacje są takie same', 'Żadna, liczy się liczba testów', 'Atrapa, bo daje zielone testy i błędny program'], 'Fałszywa pewność trwa do pierwszego klienta. Test umowy ją usuwa.'),
    66: Q('A', 'Rekrutacja: „po co DAO jako interfejs?”', ['Żeby zmieniać i testować usługę bez bazy', 'Bo interfejs jest szybszy od klasy', 'Bo JDBC przyjmuje tylko interfejsy', 'Żeby ukryć kod przed innymi'], 'Dodaj uczciwie: przy jednej wersji i braku testów z atrapą nie jest konieczny.'),
    67: Q('C', 'Rekrutacja: „jak sprawdzisz, że atrapa nie kłamie?”', ['Porównam liczbę linii obu klas', 'Poproszę kolegę z zespołu o obejrzenie obu klas', 'Uruchomię ten sam test umowy na atrapie i na bazie', 'Użyję jej na produkcji przez tydzień'], 'Wymień, co sprawdzasz: brak wiersza, powtórkę, kolejność, liczbę zmienionych.'),
    68: Q('B', 'Zmieniasz bazę na zewnętrzne API. Co nowego musi objąć umowa?', ['Nazwy kolumn, których używa w środku obce API i jego baza', 'Zachowanie przy braku sieci i przekroczonym czasie', 'Kolor przycisków w obcym systemie', 'Nic, sieć nie ma awarii'], 'Podpisy metod zostają, ale pojawiają się nowe kłopoty. Usługa powinna wiedzieć, jaki wyjątek je oznacza.'),
    69: Q('D', 'Czy interfejs DAO powinien mieć metodę printAll()?', ['Tak, drukowanie to też odczyt', 'Tak, jeśli jest default', 'Nie, bo interfejs nie może nic drukować', 'Nie, oddaj listę, a pokaże ją ktoś inny'], 'Metoda default może drukować, ale strona i raport chcą danych, a nie konsoli.'),
    70: Q('A', 'Usługa ma w konstruktorze sześć różnych DAO. O czym to może mówić?', ['Usługa robi za dużo i warto ją podzielić', 'Interfejsów jest za mało', 'Baza ma za mało tabel', 'Konstruktor powinien być prywatny'], 'Test takiej usługi wymaga sześciu atrap. To dobry sygnał do porządków.'),
    71: Q('C', 'Domyślna metoda insertAll(lista) woła insert() w pętli. Co zrobi wersja JDBC?', ['Musi ją zostawić bez zmian', 'Usunie ją z interfejsu', 'Nadpisze ją paczką addBatch()', 'Zawoła ją dwa razy'], 'Default daje działające rozwiązanie wszystkim, a szybsze temu, kto potrafi.'),
    72: Q('B', 'insertAll() w pamięci dodał 2 z 3 osób i rzucił wyjątek przy trzeciej. Baza cofnęła wszystko. Co z tym?', ['Nic, bo test sprawdza tylko, czy metoda rzuciła wyjątek', 'Ustalić w umowie: wszystko albo nic, i poprawić atrapę', 'Usunąć transakcję z bazy', 'Dodać trzecią osobę ręcznie'], 'Sprawdź najpierw całą listę, a dopiero potem dodawaj do mapy.'),
    73: Q('D', 'Kilka wątków pisze do atrapy na TreeMap. Co grozi?', ['Nic, mapy są zawsze bezpieczne', 'Zapisy trafią do prawdziwej bazy', 'Wątki będą na siebie czekać', 'Zgubione wpisy lub popsuta mapa'], 'Do takiego testu weź ConcurrentSkipListMap i AtomicInteger albo użyj prawdziwej bazy.'),
    74: Q('A', 'Metoda usługi przyjmuje JdbcUserDao, choć używa tylko findAll(). Jak ją poprawić?', ['Zmienić typ parametru na UserReader lub UserDao', 'Dodać drugi parametr typu Connection i zapytanie', 'Zmienić nazwę metody', 'Przenieść ją do JdbcUserDao'], 'Proś o tyle, ile potrzebujesz. Metoda od razu przyjmie też atrapę.'),
    75: Q('C', 'Dwa projekty w firmie mają to samo CrudDao. Czy robić wspólną bibliotekę?', ['Tak, zawsze i od razu', 'Tak, razem ze wszystkimi tabelami', 'Najpierw sprawdź gotowe, np. Spring Data', 'Nie, kod trzeba przepisywać ręcznie'], 'Własna biblioteka to też wydawanie wersji i poprawki. Gotowa jest już sprawdzona.'),
    76: Q('B', 'Co oznacza zapis MemoryCrudDao<>(User::id)?', ['Wywołanie metody id na klasie User', 'Podanie sposobu, jak z obiektu wziąć numer', 'Utworzenie użytkownika bez numeru', 'Sortowanie według numeru'], 'Jedna klasa działa dla wielu typów, bo sama nie zna ich pól.'),
    77: Q('D', 'DAO oddaje strumień Stream<User> zamiast listy. O czym mówi umowa?', ['Że wynik jest zawsze posortowany', 'Że można go czytać wiele razy', 'Że baza nie jest potrzebna', 'Że wywołujący musi go zamknąć'], 'Pod strumieniem z bazy stoi otwarty ResultSet. Użyj try (var users = dao.stream()).'),
    78: Q('A', 'Interfejs od roku ma metodę findOld(), której nikt nie woła. Co zrobić?', ['Usunąć z interfejsu i ze wszystkich klas', 'Zostawić, bo może kiedyś się przyda', 'Przenieść do bazy', 'Zawołać ją raz dziennie'], 'Każda nowa wersja musiałaby ją napisać. Historia zmian ją pamięta.'),
    79: Q('C', 'Kiedy interfejs i klasa zmieniają się zawsze razem, co miesiąc, o jedną metodę?', ['Trzeba dodać drugi interfejs na nowe metody', 'Baza jest źle ustawiona', 'To normalne, gdy przybywa potrzeb programu', 'Interfejs jest błędem'], 'Niepokoiłoby co innego: gdy zmieniasz umowę tylko z powodu szczegółu w SQL.'),
    80: Q('B', 'W umowie jest findByQuery(String where). Dlaczego to zła umowa?', ['Słowo where jest zajęte w Javie', 'Mapa musiałaby rozumieć kawałki SQL', 'Metoda ma za krótką nazwę', 'Zwraca za dużo wierszy'], 'Do tego grozi SQL Injection. Lepszy jest obiekt z filtrami, np. UserFilter(city, active).'),
    81: Q('D', 'W umowie jest User insert(User user). Czy oddany obiekt to ten sam?', ['Tak, zawsze', 'Nie wiadomo i nie ma to znaczenia', 'Nie, oddaje stary wiersz', 'Zwykle nowy, z numerem nadanym przy zapisie'], 'Używaj wyniku, a nie argumentu. W argumencie numeru jeszcze nie ma.'),
    82: Q('A', 'Dekorator logujący i cache: w jakiej kolejności, żeby logować tylko prawdziwe pytania do bazy?', ['Cache na zewnątrz, log przy samym DAO', 'Log na zewnątrz, cache przy samym DAO', 'Kolejność nie ma znaczenia', 'Dwa logi i żadnego cache'], 'Odpowiedź z pamięci nie dojdzie wtedy do logu. Odwrotnie zobaczysz wszystkie prośby.'),
    83: Q('C', 'Kompilator: „MemoryUserDao is not abstract and does not override deleteById”. Co zrobić?', ['Usunąć deleteById z bazy', 'Dodać import java.sql', 'Dopisać brakującą metodę z umowy', 'Zmienić nazwę interfejsu'], 'Klasa musi mieć wszystkie metody bez treści domyślnej.'),
    84: Q('B', 'Atrapa deleteById() rzuca UnsupportedOperationException, bo „nikt tego nie używa”. Kiedy to w porządku?', ['Nigdy, atrapa musi umieć wszystko co prawdziwa baza', 'Gdy test jasno pokaże, że metoda jest potrzebna', 'Zawsze, w testach wolno wszystko', 'Gdy baza też tak robi'], 'Głośny wyjątek jest lepszy niż cicha, pusta metoda. Wąski interfejs byłby jeszcze lepszy.'),
    85: Q('D', 'Test umowy na bazie zostawia wiersze. Co zrobić, by następny zaczął od zera?', ['Uruchamiać go tylko raz dziennie, najlepiej w nocy przed kopią', 'Zmieniać nazwy tabel', 'Zwiększyć numery', 'Transakcja z rollback albo świeża baza na każdy test'], 'H2 w pamięci pod nową nazwą powstaje w ułamku sekundy.'),
    86: Q('A', 'Wersja na H2 przechodzi test umowy. Produkcja ma PostgreSQL. Czy to wystarczy?', ['Lepiej uruchomić go też na PostgreSQL, np. w kontenerze', 'Tak, bo wszystkie bazy z JDBC działają dokładnie tak samo', 'Tak, bo interfejs jest ten sam', 'Nie, testów nie da się powtórzyć'], 'Różnią się składnią, kodami i porównywaniem tekstu. Narzędziem do tego jest Testcontainers.'),
    87: Q('C', 'Kto powinien mieć interfejs w swoim pakiecie: usługa czy klasa z SQL?', ['Zawsze pakiet z klasą JDBC, bo tam jest SQL', 'Osobny program', 'Najlepiej strona usługi, bo to jej potrzeby', 'Sterownik'], 'Wtedy pakiet z zasadami nie importuje niczego z pakietu z bazą.'),
    88: Q('B', 'W umowie jest long countActive(). Skąd wiadomo, kto jest „aktywny”?', ['Każda wersja wybiera sama, bo zna swoje dane', 'Trzeba to opisać w umowie i sprawdzić testem', 'Z nazwy kolumny w bazie', 'Z liczby zalogowanych'], 'Inaczej mapa policzy niezablokowanych, a baza logujących się w tym miesiącu.'),
    89: Q('D', 'Metoda statyczna w klasie zamiast DAO w konstruktorze: UserDb.find(1). Co tracisz?', ['Szybkość', 'Możliwość zwrócenia wyniku', 'Dostęp do bazy', 'Możliwość podstawienia atrapy'], 'Wywołanie statyczne jest przypięte do jednej klasy. Obiekt za interfejsem można podmienić.'),
    90: Q('A', 'W projekcie są UserDao, UserRepository i UserStore o tych samych metodach. Co zrobić?', ['Zostawić jedną umowę i jedną nazwę', 'Dodać czwartą, która je łączy', 'Używać każdej w inny dzień', 'Nic, nazwy są różne'], 'Trzy umowy na to samo to trzy razy więcej poprawek i pytanie, której użyć.'),
    91: Q('C', 'Chcesz zapisywać dane do pliku w wersji na laptopa bez bazy. Ile zmian w usłudze?', ['Wszystkie metody trzeba przepisać', 'Trzeba dodać if (plik)', 'Żadnej, piszesz nową klasę FileUserDao', 'Połowa, bo plik jest wolniejszy'], 'Nową klasę sprawdzi ten sam test umowy. Zmienia się tylko miejsce, które składa program.'),
    92: Q('B', 'Atrapa pamięta, ile razy zawołano insert(). Do czego się to przyda?', ['Do mierzenia, ile pamięci zajmuje jedna atrapa w teście', 'Do sprawdzenia, że zły formularz niczego nie zapisał', 'Do nadawania numerów w bazie', 'Do sortowania wyników'], 'Nie przesadzaj: test liczący każde wywołanie psuje się przy każdej zmianie w środku.'),
    93: Q('D', 'DAO w pamięci porównuje adresy przez ==. Co się stanie?', ['Nic, bo w Javie napisy zawsze porównuje się operatorem ==', 'Kompilator zgłosi błąd', 'Baza też zacznie używać ==', 'Dwa takie same adresy mogą zostać uznane za różne'], 'Użyj equals(). Stałe w teście często przejdą, a adres z formularza już nie.'),
    94: Q('A', 'Umowa: szukanie adresu bez względu na wielkość liter. Co muszą zrobić obie wersje?', ['Sprowadzić adres do małych liter przy zapisie i szukaniu', 'Zapisywać każdy adres dwa razy: małymi i wielkimi literami', 'Zabronić wielkich liter w hasłach', 'Nic, baza zawsze ignoruje wielkość liter'], 'Najprościej zrobić to raz, w usłudze lub w typie Email. Wtedy żadna wersja się nie pomyli.'),
    95: Q('C', 'Jak długo powinien trwać test usługi z atrapą?', ['Tyle, co uruchomienie bazy', 'Około minuty', 'Milisekundy', 'Zależnie od liczby klientów'], 'Dzięki temu można uruchamiać setki takich testów po każdej zmianie.'),
    96: Q('B', 'Interfejs ma metodę setConnection(). Co to mówi?', ['Że umowa jest pełna', 'Że szczegół JDBC wyciekł do umowy', 'Że atrapa ma szybkie połączenie', 'Że DAO jest bezpieczne'], 'Połączenie albo DataSource podaj w konstruktorze klasy JDBC.'),
    97: Q('D', 'UserDao ma 45 metod, a usługa haseł używa dwóch. Co jej podać?', ['Całość, bo nieużywane metody w niczym nie przeszkadzają usłudze', 'Kopię klasy z dwiema metodami', 'Zapytania SQL w napisach', 'Mały interfejs, np. PasswordStore, spełniany przez tę samą klasę'], 'Atrapa do testu ma wtedy dwie metody zamiast 45.'),
    98: Q('A', 'Który zapis jest najlepszą umową?', ['Optional<User> findByEmail(String email)', 'User get(Object o) throws Exception', 'ResultSet users(Connection c, String sql)', 'Object doIt(String... x)'], 'Typy mówią, co podać, co wróci i że wyniku może nie być.'),
    99: Q('C', 'Test usługi przestał działać po zmianie nazwy kolumny. Co to oznacza?', ['Wszystko dobrze, zmiana tabeli zawsze psuje testy', 'Atrapa jest za szybka', 'Usługa albo jej test zna SQL, a nie powinien', 'Interfejs jest za mały'], 'Zmiana kolumny powinna dotknąć tylko klasy JDBC i jej testu.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Interfejs wystarczy, zachowanie nie ma znaczenia', 'Umowa to metody i zachowanie, a pilnuje jej wspólny test', 'Każda klasa musi mieć dwa interfejsy', 'Atrapa powinna działać inaczej niż baza'], 'Brak danych, powtórka i kolejność: te trzy rzeczy ustal zawsze.'),
  },
  grafiki: [
    { plik: 'q-brak', pytania: [5, 6, 17], svg: ['tabele', { title: 'Szukamy numeru 9, którego nie ma',
      alt: 'Baza i mapa z ofNullable oddają pusty Optional. Mapa z Optional.of rzuca NullPointerException, więc łamie umowę.',
      tables: [{ name: 'findById(9)', cols: ['wersja', 'w środku', 'wynik'], rows: [['baza', 'next() → false', 'Optional.empty'], ['mapa, ofNullable', 'get → null', 'Optional.empty'], ['mapa, of', 'get → null', 'NullPointerException']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'no' } }], note: 'Podpis metody jest wszędzie taki sam.' }] },
    { plik: 'q-lista', pytania: [7, 8, 47], svg: ['tabele', { title: 'Ktoś czyści listę, którą dostał',
      alt: 'Gdy DAO oddaje swoją listę, clear opróżnia dane w środku. Gdy oddaje kopię, dane zostają, a błąd widać od razu.',
      tables: [{ name: 'dao.findAll().clear()', cols: ['DAO oddaje', 'co się dzieje', 'w środku zostaje'], rows: [['swoją listę', 'lista wyczyszczona', '0 wierszy'], ['List.copyOf(…)', 'wyjątek', '2 wiersze']], cell: { '0,2': 'no', '1,2': 'ok' } }], note: 'Baza też oddaje kopię danych, a nie swoje pliki.' }] },
    { plik: 'q-mapy', pytania: [9, 10, 27, 28], svg: ['tabele', { title: 'Dodano kolejno numery 3, 1, 2',
      alt: 'TreeMap oddaje 1, 2, 3 jak ORDER BY id, LinkedHashMap oddaje kolejność dodania 3, 1, 2, a HashMap niczego nie obiecuje.',
      tables: [{ name: 'co wróci z atrapy', cols: ['mapa', 'kolejność', 'odpowiada'], rows: [['TreeMap', '1, 2, 3', 'ORDER BY id'], ['LinkedHashMap', '3, 1, 2', 'kolejność dodania'], ['HashMap', 'bez obietnicy', 'brak ORDER BY']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no' } }], note: 'Wybierz mapę, która mówi to samo co umowa.' }] },
    { plik: 'q-dekorator', pytania: [14, 31, 33, 82], svg: ['przeplyw', { title: 'Warstwy na jednym interfejsie',
      alt: 'Usługa woła cache, cache przy braku odpowiedzi woła log, a log woła prawdziwe DAO. Każda klasa ma ten sam interfejs.',
      steps: [{ code: 'usługa', lines: ['zna tylko', 'UserDao'], tone: 'net' }, { code: 'cache', lines: ['pamięta?', 'oddaje od razu'], tone: 'host' }, { code: 'log', lines: ['nazwa metody', 'i czas'], tone: 'host' }, { code: 'JdbcUserDao', lines: ['pyta bazę', 'SELECT'], tone: 'ok' }], note: 'W tej kolejności log pokazuje tylko prawdziwe pytania do bazy.' }] },
    { plik: 'q-wasko', pytania: [23, 54, 97], svg: ['tabele', { title: 'Kto co może zawołać?',
      alt: 'Raport dostaje UserReader i może tylko czytać. Rejestracja dostaje cały UserDao i może też zapisywać i usuwać.',
      tables: [{ name: 'jedna klasa, dwa interfejsy', cols: ['kto', 'dostaje', 'findAll', 'insert', 'deleteById'], rows: [['raport', 'UserReader', 'tak', 'nie ma', 'nie ma'], ['rejestracja', 'UserDao', 'tak', 'tak', 'tak']], cell: { '0,2': 'ok', '0,3': 'net', '0,4': 'net', '1,2': 'ok', '1,3': 'ok', '1,4': 'ok' } }], note: 'Raport nie skasuje danych, bo tej metody nie widzi.' }] },
  ],
};
