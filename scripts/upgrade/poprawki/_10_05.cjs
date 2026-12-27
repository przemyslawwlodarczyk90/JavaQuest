// 10/05 CRUD: co oddaje kazda metoda, exists i count, zmiana czesci pol, wersja wiersza, miekkie usuwanie, klucz obcy, historia zmian
const { A, M, J, tab, Q, DB, QUERY, dao } = require('./_10_wspolne.cjs');
const USQL = 'CREATE TABLE uzytkownicy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(50) UNIQUE NOT NULL, imie VARCHAR(30));';
const UD = (extra = '') => QUERY + `record User(int id, String email, String name) {
}

` + dao('UserDao', `static final RowMapper<User> MAPPER = row -> new User(row.getInt("id"), row.getString("email"), row.getString("imie"));

User insert(String email, String name) { // C
    return new User(insertKey(connection, "INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)", email, name), email, name);
}

Optional<User> findById(int id) { // R
    return query(connection, "SELECT id, email, imie FROM uzytkownicy WHERE id = ?", MAPPER, id).stream().findFirst();
}

List<User> findAll() { // R
    return query(connection, "SELECT id, email, imie FROM uzytkownicy ORDER BY id", MAPPER);
}

boolean update(User user) { // U: false, gdy numeru nie ma
    return run(connection, "UPDATE uzytkownicy SET email = ?, imie = ? WHERE id = ?", user.email(), user.name(), user.id()) == 1;
}

boolean deleteById(int id) { // D: false, gdy numeru nie ma
    return run(connection, "DELETE FROM uzytkownicy WHERE id = ?", id) == 1;
}

boolean existsById(int id) {
    return number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE id = ?", id) > 0;
}

long count() {
    return number(connection, "SELECT COUNT(*) FROM uzytkownicy");
}` + (extra && '\n\n' + extra));
const NEW = 'UserDao users = new UserDao(connection);\n';
const U = tab('uzytkownicy', 'id INT PRIMARY KEY, email VARCHAR(20) UNIQUE, imie VARCHAR(10)', [[1, 'a@x.pl', 'Anna'], [2, 'o@x.pl', 'Olek'], [3, 'e@x.pl', 'Ewa']]);
const upd = (sql, l, o, w, q = 'Co wypisze:', t = [U], sp) => J(l, q, o, w, `int changed = connection.createStatement().executeUpdate("${sql}");\nSystem.out.println(changed);`, t, sp);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Prawie każdy program dodaje, czyta, zmienia i usuwa. Tych czterech czynności potrzebuje też Twoje DAO. W tej lekcji ustalisz, co każda z nich ma oddawać i co zrobić, gdy wiersza nie ma.' },
    { naglowek: 'CRUD w DAO', nowyNaglowek: 'Cztery litery', tekst: 'CRUD to skrót od **C**reate, **R**ead, **U**pdate, **D**elete:\n\n- C: dodaj, czyli `INSERT`,\n- R: czytaj, czyli `SELECT`,\n- U: zmień, czyli `UPDATE`,\n- D: usuń, czyli `DELETE`.\n\nDo tego dochodzą dwie wygodne metody: `existsById` (czy jest?) i `count` (ile ich jest?).' },
    { naglowek: 'CRUD jak cztery podstawowe czynności w archiwum', nowyNaglowek: 'Jak książka telefoniczna', tekst: 'Dopisujesz osobę, szukasz numeru, poprawiasz numer, wykreślasz osobę. Gdy chcesz wykreślić kogoś, kogo w książce nie ma, nic się nie dzieje. Ale dobrze wiedzieć, że go nie było. Tak samo DAO powinno powiedzieć „zmieniłem jeden wiersz” albo „nie było czego zmieniać”.' },
    { naglowek: 'Cztery litery, cztery metody', nowyNaglowek: 'Co oddaje każda metoda', tekst: 'Najważniejsza jest ostatnia kolumna:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'CRUD: metoda, SQL i odpowiedź',
      alt: 'insert oddaje obiekt z numerem, findById pusty Optional przy braku, a update i deleteById oddają false, gdy numeru nie ma.',
      tables: [{ name: 'UserDao', cols: ['metoda', 'SQL', 'oddaje', 'gdy numeru nie ma'], rows: [['insert', 'INSERT', 'obiekt z numerem', 'nie dotyczy'], ['findById', 'SELECT', 'Optional', 'Optional.empty'], ['update', 'UPDATE', 'boolean', 'false'], ['deleteById', 'DELETE', 'boolean', 'false']], cell: { '1,3': 'host', '2,3': 'host', '3,3': 'host' } }], note: 'Brak wiersza to nie wyjątek. Baza mówi tylko: zmieniłam 0.' }] } },
    { naglowek: 'existsById — sprawdzenie bez pobierania całego obiektu', nowyNaglowek: 'Praktyka: zmiana i usuwanie', tekst: '`executeUpdate()` oddaje liczbę zmienionych wierszy. Zamień ją na odpowiedź:', kod: `boolean update(User user) {
    return run(connection, "UPDATE uzytkownicy SET email = ?, imie = ? WHERE id = ?",
            user.email(), user.name(), user.id()) == 1;
}

boolean deleteById(int id) {
    return run(connection, "DELETE FROM uzytkownicy WHERE id = ?", id) == 1;
}
// run() to nasza metoda pomocnicza: przygotuj, wstaw wartości, executeUpdate()` },
    { naglowek: 'count — liczba wszystkich rekordów', nowyNaglowek: 'Praktyka: ile i czy jest', tekst: 'Baza liczy u siebie i odsyła jedną liczbę:', kod: `long count() {
    return number(connection, "SELECT COUNT(*) FROM uzytkownicy");
}

boolean existsById(int id) {
    return number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE id = ?", id) > 0;
}
// szukasz po czymś, co ma tysiące trafień? Lepiej: SELECT 1 … LIMIT 1` },
    { naglowek: 'Typowa kolejność demonstracji CRUD', nowyNaglowek: 'Życie jednego wiersza', tekst: 'Prześledź jednego użytkownika od dodania do usunięcia:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Od insert do delete',
      alt: 'insert nadaje numer 1, findById go odczytuje, update zmienia adres i oddaje true, delete usuwa i oddaje true, a drugi delete oddaje false.',
      steps: [{ code: 'insert', lines: ['nadany', 'numer 1'], tone: 'ok' }, { code: 'findById(1)', lines: ['jest'], tone: 'net' }, { code: 'update', lines: ['true'], tone: 'host' }, { code: 'delete', lines: ['true'], tone: 'host' }, { code: 'delete', lines: ['false:', 'już go nie ma'], tone: 'no' }], note: 'Taki ciąg to też dobry pierwszy test każdego DAO.' }] } },
    { naglowek: 'Aktualizacja/usunięcie nieistniejącego rekordu i wydajność count()', nowyNaglowek: 'Gdy dwie osoby zmieniają naraz', tekst: 'Anna i Olek otwierają ten sam formularz. Olek zapisuje ostatni i niechcący cofa zmianę Anny. Pomaga kolumna `wersja`: `UPDATE … SET wersja = wersja + 1 WHERE id = ? AND wersja = ?`. Drugi zapis zmieni 0 wierszy, więc program poprosi o odświeżenie.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `JpaRepository`: `save`, `findById`, `findAll`, `deleteById`, `existsById`, `count` masz od razu.\n- Adresy REST: `POST`, `GET`, `PUT`, `DELETE`.\n- „Miękkie” usuwanie: kolumna `usuniety` zamiast `DELETE`.\n- Historia zmian: kto, co i kiedy.' },
    { naglowek: 'Pułapka: liczenie rekordów przez findAll().size()', nowyNaglowek: 'Pułapki', tekst: '- `findAll().size()`: pobierasz wszystko, żeby poznać jedną liczbę.\n- `UPDATE` albo `DELETE` bez `WHERE`: zmieniasz całą tabelę.\n- Zignorowany wynik `update`: użytkownik myśli, że zapisał.\n- `existsById`, a potem `update`: w międzyczasie ktoś mógł usunąć wiersz.\n- `update` wszystkich pól, gdy zmieniło się jedno: cofasz cudze zmiany.' },
    { naglowek: 'Liczenie rekordów przez pobranie wszystkich danych', nowyNaglowek: 'Źle: cisza i nadmiar', tekst: 'Milion wierszy dla jednej liczby i zmiana bez odpowiedzi:', kod: `long total = users.findAll().size();     // przywozi całą tabelę

void update(User user) {                  // void: nikt się nie dowie
    run(connection, "UPDATE uzytkownicy SET email = ? WHERE id = ?", user.email(), user.id());
}` },
    { naglowek: 'Poprawka: dedykowana metoda count()', nowyNaglowek: 'Dobrze: pytaj o to, czego potrzebujesz', tekst: 'Jedna liczba z bazy i jasna odpowiedź:', kod: `long total = users.count();

if (!users.update(changed)) {
    throw new NotFoundException("Nie ma użytkownika " + changed.id());
}` },
    { naglowek: 'Kiedy existsById, kiedy count(), kiedy pełne dane', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Potrzebujesz danych: `findById`, bez wcześniejszego `existsById`.\n- Tylko „czy jest?”: `existsById`.\n- Tylko „ile?”: `count`.\n- Dane trzeba umieć przywrócić: oznaczaj jako usunięte.\n- Kilka osób zmienia to samo: kolumna `wersja`.' },
    { naglowek: 'Podsumowanie', tekst: 'CRUD to dodaj, czytaj, zmień, usuń. Dodawanie oddaje numer, odczyt `Optional` albo listę, a zmiana i usuwanie mówią, czy wiersz istniał. Do liczenia służy `COUNT`, a nie lista. Zawsze sprawdź, ile wierszy naprawdę się zmieniło.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Dodaj dwóch użytkowników i wypisz ich numery.', hint: 'insert oddaje obiekt z numerem.', solution: M(USQL, NEW + `System.out.println(users.insert("a@x.pl", "Anna"));
System.out.println(users.insert("o@x.pl", "Olek").id()); // 2`, UD()) },
    2: { prompt: 'Odczytaj jednego i wszystkich. Sprawdź numer, którego nie ma.', hint: 'findById oddaje Optional, a findAll listę.', solution: M(USQL, NEW + `for (String name : List.of("Anna", "Olek", "Ewa")) users.insert(name.toLowerCase() + "@x.pl", name);
System.out.println(users.findById(2).map(User::name).orElse("brak") + ", " + users.findById(9).map(User::name).orElse("brak"));
System.out.println(users.findAll().stream().map(User::name).toList());`, UD()) },
    3: { prompt: 'Zmień adres i sprawdź go nowym odczytem. Rekordu nie da się zmienić, więc utwórz nowy.', hint: 'new User(stary.id(), nowyAdres, stary.name()).', solution: M(USQL, NEW + `User anna = users.insert("a@x.pl", "Anna");
System.out.println(users.update(new User(anna.id(), "anna@x.pl", anna.name())));
System.out.println(users.findById(anna.id()).orElseThrow().email() + ", stary obiekt nadal " + anna.email());`, UD()) },
    4: { prompt: 'Usuń środkowego z trzech i dodaj czwartego. Czy zajmie zwolniony numer?', hint: 'Porównaj numery przed i po.', solution: M(USQL, NEW + `for (String name : List.of("Anna", "Olek", "Ewa")) users.insert(name + "@x.pl", name);
users.deleteById(2);
users.insert("jan@x.pl", "Jan");
System.out.println(users.findAll().stream().map(user -> user.id() + " " + user.name()).toList()); // 1, 3, 4: numer 2 nie wraca`, UD()) },
    5: { prompt: 'Sprawdź istnienie numeru, który jest, i takiego, którego nie ma.', hint: 'SELECT COUNT(*) … WHERE id = ?.', solution: M(USQL, NEW + `int id = users.insert("a@x.pl", "Anna").id();
System.out.println(users.existsById(id) + " " + users.existsById(999)); // true false`, UD()) },
    6: { prompt: 'Policz wiersze na pustej tabeli i po czterech zapisach.', hint: 'COUNT(*) na pustej tabeli oddaje 0, a nie NULL.', solution: M(USQL, NEW + `System.out.println(users.count()); // 0
for (int i = 1; i <= 4; i++) users.insert("u" + i + "@x.pl", "Osoba");
System.out.println(users.count()); // 4`, UD()) },
    7: { prompt: 'Przejdź całe życie jednego wiersza i zapisz odpowiedź każdej metody.', hint: 'Na końcu usuń drugi raz.', solution: M(USQL, NEW + `int id = users.insert("a@x.pl", "Anna").id();
System.out.println("jest " + users.existsById(id));
System.out.println("zmiana " + users.update(new User(id, "n@x.pl", "Anna")));
System.out.println("usuwanie " + users.deleteById(id) + ", drugi raz " + users.deleteById(id));
System.out.println("jest " + users.existsById(id) + ", zostało " + users.count());`, UD()) },
    8: { prompt: 'Napisz od zera ProductDao z pełnym CRUD. Cena w BigDecimal.', hint: 'Skopiuj układ, a zmień SQL i mapper.', solution: M('CREATE TABLE produkty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20), cena DECIMAL(10, 2));', `ProductDao products = new ProductDao(connection);
int id = products.insert("kubek", new BigDecimal("19.99")).id();
System.out.println(products.findById(id).orElseThrow());
System.out.println(products.update(new Product(id, "kubek", new BigDecimal("24.50"))) + " " + products.findAll());
System.out.println(products.deleteById(id) + " " + products.count());`, QUERY + `record Product(int id, String name, BigDecimal price) {
}

` + dao('ProductDao', `static final RowMapper<Product> MAPPER = row -> new Product(row.getInt("id"), row.getString("nazwa"), row.getBigDecimal("cena"));

Product insert(String name, BigDecimal price) {
    return new Product(insertKey(connection, "INSERT INTO produkty (nazwa, cena) VALUES (?, ?)", name, price), name, price);
}

Optional<Product> findById(int id) {
    return query(connection, "SELECT id, nazwa, cena FROM produkty WHERE id = ?", MAPPER, id).stream().findFirst();
}

List<Product> findAll() {
    return query(connection, "SELECT id, nazwa, cena FROM produkty ORDER BY id", MAPPER);
}

boolean update(Product product) {
    return run(connection, "UPDATE produkty SET nazwa = ?, cena = ? WHERE id = ?", product.name(), product.price(), product.id()) == 1;
}

boolean deleteById(int id) {
    return run(connection, "DELETE FROM produkty WHERE id = ?", id) == 1;
}

long count() {
    return number(connection, "SELECT COUNT(*) FROM produkty");
}`), ['java.math.BigDecimal']) },
    9: { prompt: 'Porównaj dwa sposoby na brakujący numer: exists przed update i wynik samego update.', hint: 'Drugi robi jedno zapytanie zamiast dwóch.', solution: M(USQL, NEW + `User missing = new User(9, "x@x.pl", "Nikt");
System.out.println(users.existsById(9) ? "zmieniam" : "exists: nie ma numeru 9");
System.out.println(users.update(missing) ? "zmienione" : "update: nie ma numeru 9"); // to samo jednym zapytaniem i bez luki w czasie`, UD()) },
    10: { prompt: 'Wypisuj liczbę wierszy po każdej operacji: trzy dodania, usunięcie, dodanie, nieudane usunięcie.', hint: 'Oczekuj 1, 2, 3, 2, 3, 3.', solution: M(USQL, NEW + `List<Long> counts = new ArrayList<>();
for (String email : List.of("a@x.pl", "b@x.pl", "c@x.pl")) {
    users.insert(email, "Osoba");
    counts.add(users.count());
}
users.deleteById(1);
counts.add(users.count());
users.insert("d@x.pl", "Osoba");
counts.add(users.count());
users.deleteById(99);
counts.add(users.count());
System.out.println(counts);`, UD()) },
    11: { prompt: 'Sprawdź w planie, ile wierszy czyta szukanie po numerze, a ile po imieniu bez indeksu.', hint: 'EXPLAIN ANALYZE i scanCount.', solution: M("CREATE TABLE uzytkownicy (id INT PRIMARY KEY, imie VARCHAR(10)); INSERT INTO uzytkownicy SELECT x, 'u' || x FROM SYSTEM_RANGE(1, 5000);", `for (String condition : List.of("id = 4000", "imie = 'u4000'")) {
    try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("EXPLAIN ANALYZE SELECT 1 FROM uzytkownicy WHERE " + condition)) {
        row.next();
        String plan = row.getString(1);
        int from = plan.indexOf("scanCount");
        System.out.println(condition + " -> " + plan.substring(from, plan.indexOf("*/", from)).strip());
    }
}
// klucz główny ma indeks, więc existsById jest tani; dla imienia potrzebny byłby osobny indeks`) },
    12: { prompt: 'Zmień numer, którego nie ma. Zamień false na jasny wyjątek w usłudze.', hint: 'DAO oddaje false, a usługa decyduje.', solution: M(USQL, `try {
    rename(new UserDao(connection), 9, "Nikt");
} catch (NoSuchElementException e) {
    System.out.println(e.getMessage());
}`, UD('boolean rename(int id, String name) {\n    return run(connection, "UPDATE uzytkownicy SET imie = ? WHERE id = ?", name, id) == 1;\n}') + `static void rename(UserDao users, int id, String name) { // usługa
    if (!users.rename(id, name)) throw new NoSuchElementException("Nie ma użytkownika nr " + id);
}

`, ['java.util.NoSuchElementException']) },
    13: { prompt: 'Usuń numer 999 i pokaż, że nic się nie zepsuło.', hint: 'Porównaj count przed i po.', solution: M(USQL, NEW + `users.insert("a@x.pl", "Anna");
long before = users.count();
boolean removed = users.deleteById(999);
System.out.println("usunięto " + removed + ", wierszy " + before + " i " + users.count());`, UD()) },
    14: { prompt: 'Usuń kilka numerów jednym zapytaniem i podaj, ilu nie było.', hint: 'IN (?, ?, ?) z tyloma znakami, ile numerów. Pusta lista osobno.', solution: M(USQL, NEW + `for (int i = 1; i <= 5; i++) users.insert("u" + i + "@x.pl", "Osoba");
System.out.println("usunięte " + users.deleteByIds(List.of(1, 3, 99)) + " z 3, zostało " + users.count()); // 2 z 3, zostało 3
System.out.println("pusta lista: " + users.deleteByIds(List.of()));`, UD(`int deleteByIds(List<Integer> ids) {
    if (ids.isEmpty()) return 0; // IN () to błąd składni w wielu bazach
    String marks = String.join(", ", Collections.nCopies(ids.size(), "?"));
    return run(connection, "DELETE FROM uzytkownicy WHERE id IN (" + marks + ")", ids.toArray());
}`), ['java.util.Collections']) },
    15: { prompt: 'Policz strony po 10 wierszy dla 0, 10, 25 i 30 wierszy.', hint: '(count + size - 1) / size.', solution: A(`static long pages(long count, int size) { // dzielenie całkowite z zaokrągleniem w górę
    return (count + size - 1) / size;
}

`, `for (long count : new long[]{0, 10, 25, 30}) System.out.println(count + " wierszy -> " + pages(count, 10)); // 0, 1, 3, 3`) },
    16: { prompt: 'Pokaż, jak zapis całego obiektu cofa cudzą zmianę. Napraw to metodą zmieniającą jedno pole.', hint: 'Najpierw dwa odczyty, potem dwa zapisy.', solution: M(USQL, NEW + `int id = users.insert("a@x.pl", "Anna").id();
User seenByAnna = users.findById(id).orElseThrow(), seenByOlek = users.findById(id).orElseThrow();
users.update(new User(id, "nowy@x.pl", seenByAnna.name()));
users.update(new User(id, seenByOlek.email(), "Ania")); // Olek chciał zmienić tylko imię
System.out.println(users.findById(id).orElseThrow()); // adres wrócił do a@x.pl
users.updateEmail(id, "nowy@x.pl");
users.updateName(id, "Anna Maria");
System.out.println(users.findById(id).orElseThrow()); // obie zmiany zostały`, UD(`boolean updateEmail(int id, String email) {
    return run(connection, "UPDATE uzytkownicy SET email = ? WHERE id = ?", email, id) == 1;
}

boolean updateName(int id, String name) {
    return run(connection, "UPDATE uzytkownicy SET imie = ? WHERE id = ?", name, id) == 1;
}`)) },
    17: { prompt: 'Nie pozwól usunąć klienta, który ma zamówienia. Złap błąd klucza obcego.', hint: 'W H2 kod 23503 przy usuwaniu.', solution: M("CREATE TABLE klienci (id INT PRIMARY KEY); CREATE TABLE zamowienia (nr INT, klient INT REFERENCES klienci (id)); INSERT INTO klienci VALUES (1), (2); INSERT INTO zamowienia VALUES (10, 1);", `for (int id : new int[]{1, 2, 9}) System.out.println("klient " + id + ": " + delete(connection, id));`, DB + `static String delete(Connection connection, int id) {
    try {
        return run(connection, "DELETE FROM klienci WHERE id = ?", id) == 1 ? "usunięty" : "nie ma takiego";
    } catch (DataException e) {
        boolean inUse = e.getCause() instanceof SQLException cause && cause.getSQLState().startsWith("23");
        if (!inUse) throw e;
        return "ma zamówienia, zostaje";
    }
}

`) },
    18: { prompt: 'Sprawdź, co zrobi UPDATE bez WHERE. Cofnij go.', hint: 'Transakcja i rollback.', solution: M(USQL + " INSERT INTO uzytkownicy (email, imie) VALUES ('a@x.pl', 'Anna'), ('o@x.pl', 'Olek'), ('e@x.pl', 'Ewa');", `connection.setAutoCommit(false);
int changed = run(connection, "UPDATE uzytkownicy SET imie = 'Test'"); // ktoś zapomniał o WHERE
System.out.println("zmienione " + changed);
if (changed > 1) connection.rollback(); // miała być jedna osoba
else connection.commit();
System.out.println(new UserDao(connection).findAll().stream().map(User::name).toList()); // imiona wróciły`, UD()) },
    19: { prompt: 'Dodaj wiersz tylko wtedy, gdy nazwy jeszcze nie ma, jednym poleceniem.', hint: 'INSERT … SELECT … WHERE NOT EXISTS.', solution: M('CREATE TABLE produkty (nazwa VARCHAR(20) UNIQUE);', `for (String name : List.of("kubek", "kubek", "miska")) {
    int added = run(connection, "INSERT INTO produkty (nazwa) SELECT CAST(? AS VARCHAR) WHERE NOT EXISTS (SELECT 1 FROM produkty WHERE nazwa = ?)", name, name);
    System.out.println(name + ": " + (added == 1 ? "dodany" : "już jest"));
}
// UNIQUE zostaje, bo dwa takie polecenia w tej samej chwili nadal mogą się minąć`, DB) },
    20: { prompt: 'Porównaj liczbę odczytanych wierszy przez count() i findAll().size().', hint: 'Policz wywołania mappera.', solution: M("CREATE TABLE liczby (n INT); INSERT INTO liczby SELECT x FROM SYSTEM_RANGE(1, 3000);", `int[] mapped = {0};
int size = query(connection, "SELECT n FROM liczby", row -> {
    mapped[0]++;
    return row.getInt(1);
}).size();
System.out.println("lista: " + size + ", przywiezionych wierszy " + mapped[0]);
System.out.println("count: " + number(connection, "SELECT COUNT(*) FROM liczby") + ", przywiezionych wierszy 1");`, QUERY) },
    21: { prompt: 'Zrób „zapisz”: bez numeru dodaj, z numerem zmień. Co przy numerze, którego nie ma?', hint: 'Integer id, który może być null.', solution: M('CREATE TABLE notatki (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tekst VARCHAR(20));', `Note note = save(connection, new Note(null, "kup chleb"));
System.out.println(note);
System.out.println(save(connection, new Note(note.id(), "kup bułki")));
try {
    save(connection, new Note(99, "?"));
} catch (NoSuchElementException e) {
    System.out.println(e.getMessage());
}
System.out.println("wierszy " + number(connection, "SELECT COUNT(*) FROM notatki")); // 1`, DB + `record Note(Integer id, String text) {
}

static Note save(Connection connection, Note note) {
    if (note.id() == null) return new Note(insertKey(connection, "INSERT INTO notatki (tekst) VALUES (?)", note.text()), note.text());
    if (run(connection, "UPDATE notatki SET tekst = ? WHERE id = ?", note.text(), note.id()) == 0) throw new NoSuchElementException("Nie ma notatki " + note.id());
    return note;
}

`, ['java.util.NoSuchElementException']) },
    22: { prompt: 'Zapisuj historię zmian razem ze zmianą. Nieudana zmiana ma nie zostawić wpisu.', hint: 'Jedna transakcja na oba zapisy.', solution: M("CREATE TABLE ceny (towar VARCHAR(10), cena INT CHECK (cena > 0)); INSERT INTO ceny VALUES ('kubek', 20); CREATE TABLE historia (towar VARCHAR(10), nowa INT, kto VARCHAR(10));", `change(connection, "kubek", 25, "Anna");
change(connection, "kubek", -5, "Olek");
System.out.println("cena " + number(connection, "SELECT cena FROM ceny") + ", wpisów " + number(connection, "SELECT COUNT(*) FROM historia")); // 25, 1`, DB + `static void change(Connection connection, String item, int price, String who) throws SQLException {
    connection.setAutoCommit(false);
    try {
        run(connection, "INSERT INTO historia VALUES (?, ?, ?)", item, price, who);
        run(connection, "UPDATE ceny SET cena = ? WHERE towar = ?", price, item);
        connection.commit();
    } catch (DataException e) {
        connection.rollback(); // znika też wpis w historii
        System.out.println(who + ": " + e.getMessage());
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    23: { prompt: 'Zmieniaj licznik z dwóch wątków: raz przez odczyt i zapis, raz jednym UPDATE. Sprawdź wynik drugiego.', hint: 'licznik = licznik + 1 liczy baza.', solution: A(DB + `static final String URL = "jdbc:h2:mem:licznik;DB_CLOSE_DELAY=-1";

static void add100() {
    try (Connection connection = DriverManager.getConnection(URL)) {
        for (int i = 0; i < 100; i++) run(connection, "UPDATE licznik SET n = n + 1"); // bez wcześniejszego SELECT
    } catch (SQLException e) {
        throw new DataException("Brak połączenia", e);
    }
}

`, `try (Connection connection = DriverManager.getConnection(URL)) {
    run(connection, "CREATE TABLE licznik (n INT)");
    run(connection, "INSERT INTO licznik VALUES (0)");
    Thread first = Thread.ofPlatform().start(() -> add100()), second = Thread.ofPlatform().start(() -> add100());
    first.join();
    second.join();
    System.out.println(number(connection, "SELECT n FROM licznik")); // 200
    // SELECT, dodanie w Javie i UPDATE gubiłyby część zmian, bo oba wątki czytałyby tę samą liczbę
}`, 'Exception', ['java.sql.*']) },
    24: { prompt: 'Zrób miękkie usuwanie: ukryj, policz widocznych, przywróć.', hint: 'Warunek NOT usuniety w każdym odczycie.', solution: M("CREATE TABLE notatki (id INT PRIMARY KEY, tekst VARCHAR(10), usuniety BOOLEAN DEFAULT FALSE); INSERT INTO notatki (id, tekst) VALUES (1, 'a'), (2, 'b');", `NoteDao notes = new NoteDao(connection);
System.out.println(notes.delete(1) + " " + notes.delete(1) + ", widać " + notes.findTexts()); // true false [b]
System.out.println(notes.restore(1) + ", widać " + notes.findTexts());
System.out.println("w tabeli cały czas " + number(connection, "SELECT COUNT(*) FROM notatki"));`, QUERY + dao('NoteDao', `boolean delete(int id) {
    return run(connection, "UPDATE notatki SET usuniety = TRUE WHERE id = ? AND NOT usuniety", id) == 1;
}

boolean restore(int id) {
    return run(connection, "UPDATE notatki SET usuniety = FALSE WHERE id = ? AND usuniety", id) == 1;
}

List<String> findTexts() {
    return query(connection, "SELECT tekst FROM notatki WHERE NOT usuniety ORDER BY id", row -> row.getString("tekst"));
}`)) },
    25: { prompt: 'Dodaj wersję wiersza. Drugi zapis ze starą wersją ma się nie udać.', hint: 'WHERE id = ? AND wersja = ?.', solution: M("CREATE TABLE produkty (id INT PRIMARY KEY, cena INT, wersja INT); INSERT INTO produkty VALUES (1, 20, 0);", `// Anna i Olek otworzyli formularz przy wersji 0
System.out.println("Anna: " + changePrice(connection, 1, 25, 0)); // true
System.out.println("Olek: " + changePrice(connection, 1, 18, 0)); // false, dane są już inne
System.out.println("cena " + number(connection, "SELECT cena FROM produkty") + ", wersja " + number(connection, "SELECT wersja FROM produkty"));
System.out.println("Olek po odświeżeniu: " + changePrice(connection, 1, 18, 1));`, DB + `static boolean changePrice(Connection connection, int id, int price, int seenVersion) {
    return run(connection, "UPDATE produkty SET cena = ?, wersja = wersja + 1 WHERE id = ? AND wersja = ?", price, id, seenVersion) == 1;
}

`) },
    26: { prompt: 'Policz osoby w każdym dziale jednym zapytaniem. Pokaż też dział bez osób.', hint: 'LEFT JOIN i COUNT(kolumny), nie COUNT(*).', solution: M("CREATE TABLE dzialy (nazwa VARCHAR(10)); CREATE TABLE osoby (imie VARCHAR(10), dzial VARCHAR(10)); INSERT INTO dzialy VALUES ('IT'), ('Biuro'), ('Magazyn'); INSERT INTO osoby VALUES ('Anna', 'IT'), ('Olek', 'IT'), ('Ewa', 'Biuro');", `System.out.println(query(connection, "SELECT d.nazwa, COUNT(o.imie) AS ile FROM dzialy d LEFT JOIN osoby o ON o.dzial = d.nazwa GROUP BY d.nazwa ORDER BY d.nazwa",
        row -> row.getString("nazwa") + " " + row.getInt("ile"))); // Magazyn 0; COUNT(*) dałoby 1`, QUERY) },
    27: { prompt: 'Zmień jedną osobę i usuń drugą w transakcji. Gdy usuwanej nie ma, cofnij też zmianę.', hint: 'false z deleteById traktuj jak błąd.', solution: M(USQL, NEW + `users.insert("a@x.pl", "Anna");
connection.setAutoCommit(false);
boolean done = users.update(new User(1, "n@x.pl", "Anna")) && users.deleteById(99);
if (done) connection.commit();
else connection.rollback();
System.out.println("razem: " + done + ", adres " + users.findById(1).orElseThrow().email()); // a@x.pl
// samo false nie cofa niczego, bo to nie wyjątek: decyzję podejmujesz Ty`, UD()) },
    28: { prompt: 'Zrób wspólny interfejs Crud<T> i sprawdzenie, które przechodzi z każdym DAO.', hint: 'Metoda generyczna przyjmuje dwa przykładowe obiekty.', solution: M('CREATE TABLE notatki (id INT PRIMARY KEY, tekst VARCHAR(10));', `System.out.println(check(new NoteDao(connection), new Note(1, "a"), 1));`, QUERY + `interface Crud<T> {
    void insert(T value);

    Optional<T> findById(int id);

    boolean deleteById(int id);

    long count();
}

record Note(int id, String text) {
}

` + dao('NoteDao', `public void insert(Note note) {
    run(connection, "INSERT INTO notatki VALUES (?, ?)", note.id(), note.text());
}

public Optional<Note> findById(int id) {
    return query(connection, "SELECT id, tekst FROM notatki WHERE id = ?", row -> new Note(row.getInt("id"), row.getString("tekst")), id).stream().findFirst();
}

public boolean deleteById(int id) {
    return run(connection, "DELETE FROM notatki WHERE id = ?", id) == 1;
}

public long count() {
    return number(connection, "SELECT COUNT(*) FROM notatki");
}`, ' implements Crud<Note>') + `static <T> String check(Crud<T> dao, T value, int id) {
    long before = dao.count();
    dao.insert(value);
    boolean ok = dao.findById(id).equals(Optional.of(value)) && dao.count() == before + 1 && dao.deleteById(id) && !dao.deleteById(id) && dao.count() == before;
    return ok ? "OK" : "BŁĄD";
}

`) },
    29: { prompt: 'Zmierz 500 pełnych cykli CRUD i podaj średni czas jednego.', hint: 'Najpierw rozgrzewka, potem pomiar.', solution: M(USQL, NEW + `long average = 0;
for (int round = 0; round < 2; round++) { // pierwsza runda to rozgrzewka
    long start = System.nanoTime();
    for (int i = 0; i < 500; i++) {
        User user = users.insert("u@x.pl", "Osoba");
        users.findById(user.id());
        users.update(new User(user.id(), "n@x.pl", "Osoba"));
        users.deleteById(user.id());
    }
    average = (System.nanoTime() - start) / 500;
}
System.out.println("zostało " + users.count() + ", zmierzono " + (average > 0)); // wypisz average / 1000 w mikrosekundach
// każdy cykl to 4 podróże: przy 2 ms przez sieć już 8 ms, bez względu na szybkość bazy`, UD()) },
    30: { prompt: 'Złóż magazyn: CRUD, wydanie sztuk bez zejścia poniżej zera, wersja przy zmianie nazwy, miękkie usuwanie i raport.', hint: 'Połącz zadania 21, 24 i 25.', solution: M('CREATE TABLE towary (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20), sztuk INT DEFAULT 0 CHECK (sztuk >= 0), wersja INT DEFAULT 0, usuniety BOOLEAN DEFAULT FALSE);', `ItemDao items = new ItemDao(connection);
int cup = items.insert("kubek", 5), plate = items.insert("talerz", 2);
System.out.println("wydanie: " + items.take(cup, 3) + " " + items.take(cup, 3)); // true false
Item seen = items.findById(cup).orElseThrow();
System.out.println("nazwa: " + items.rename(seen, "kubek duży") + " " + items.rename(seen, "kubeczek")); // druga ze starą wersją
System.out.println("usuwanie: " + items.delete(plate) + " " + items.delete(plate));
System.out.println(items.findAll() + ", widocznych " + items.count());`, QUERY + `record Item(int id, String name, int pieces, int version) {
}

` + dao('ItemDao', `static final String SELECT = "SELECT id, nazwa, sztuk, wersja FROM towary WHERE NOT usuniety ";
static final RowMapper<Item> MAPPER = row -> new Item(row.getInt("id"), row.getString("nazwa"), row.getInt("sztuk"), row.getInt("wersja"));

int insert(String name, int pieces) {
    return insertKey(connection, "INSERT INTO towary (nazwa, sztuk) VALUES (?, ?)", name, pieces);
}

Optional<Item> findById(int id) {
    return query(connection, SELECT + "AND id = ?", MAPPER, id).stream().findFirst();
}

List<Item> findAll() {
    return query(connection, SELECT + "ORDER BY id", MAPPER);
}

boolean take(int id, int pieces) { // sprawdzenie i zmiana jednym poleceniem
    return run(connection, "UPDATE towary SET sztuk = sztuk - ?, wersja = wersja + 1 WHERE id = ? AND sztuk >= ? AND NOT usuniety", pieces, id, pieces) == 1;
}

boolean rename(Item seen, String name) {
    return run(connection, "UPDATE towary SET nazwa = ?, wersja = wersja + 1 WHERE id = ? AND wersja = ? AND NOT usuniety", name, seen.id(), seen.version()) == 1;
}

boolean delete(int id) {
    return run(connection, "UPDATE towary SET usuniety = TRUE WHERE id = ? AND NOT usuniety", id) == 1;
}

long count() {
    return number(connection, "SELECT COUNT(*) FROM towary WHERE NOT usuniety");
}`)) },
  },
  quiz: {
    1: Q('C', 'Co oznacza U w skrócie CRUD?', ['Union, czyli połączenie dwóch zapytań', 'Unique, czyli pilnowanie powtórek', 'Update, czyli zmiana istniejącego wiersza', 'Undo, czyli cofnięcie ostatniej zmiany'], 'Create, Read, Update, Delete. Cofaniem zmian zajmuje się rollback, a to inny temat.'),
    2: upd('UPDATE uzytkownicy SET imie = \'Ania\' WHERE id = 9', 'A', ['0', '1', '-1', 'Błąd'], 'Nikt nie ma numeru 9, więc nic się nie zmieniło. Baza nie uważa tego za błąd, dlatego wynik trzeba sprawdzić.'),
    3: upd('UPDATE uzytkownicy SET imie = \'Test\'', 'D', ['1', '0', 'Błąd', '3'], 'Brakuje WHERE, więc zmieniła się cała tabela. Liczba większa niż 1 to sygnał, żeby zrobić rollback.'),
    4: upd('DELETE FROM uzytkownicy WHERE id IN (1, 3, 99)', 'B', ['3', '2', '1', 'Błąd'], 'Usunęły się numery 1 i 3. Numeru 99 nie było, więc wynik jest mniejszy niż długość listy.'),
    5: upd('UPDATE uzytkownicy SET imie = \'Anna\' WHERE id = 1', 'A', ['1', '0', 'Błąd', 'null'], 'Imię jest takie samo, a wiersz i tak liczy się jako dopasowany. Część baz, np. MySQL, może tu podać 0, zależnie od ustawień.'),
    6: J('C', 'Co się stanie?', ['Wypisze 1', 'Wypisze 0', 'SQLException z kodem 23505', 'Olek dostanie nowy numer'], 'Adres a@x.pl ma już Anna, a kolumna jest UNIQUE. Reguła działa też przy zmianie, nie tylko przy dodawaniu.', 'int changed = connection.createStatement().executeUpdate("UPDATE uzytkownicy SET email = \'a@x.pl\' WHERE id = 2");\nSystem.out.println(changed);', [U], { ocz: 'BLAD 23505' }),
    7: J('B', 'Co wypisze:', ['true', 'false', '0', 'Błąd'], 'Pierwszy DELETE usunął wiersz, a drugi nie miał czego. Oddanie boolean pozwala odróżnić te przypadki.', 'connection.createStatement().executeUpdate("DELETE FROM uzytkownicy WHERE id = 1");\nint second = connection.createStatement().executeUpdate("DELETE FROM uzytkownicy WHERE id = 1");\nSystem.out.println(second == 1);', [U]),
    8: J('D', 'Usunięto numer 3 i dodano nową osobę. Jaki dostanie numer?', ['3', '1', '2', '4'], 'Licznik numerów nie cofa się po usunięciu. Dzięki temu stary link do numeru 3 nie pokaże kogoś innego.', `connection.createStatement().execute("CREATE TABLE koty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(10))");
connection.createStatement().execute("INSERT INTO koty (imie) VALUES ('A'), ('B'), ('C')");
connection.createStatement().execute("DELETE FROM koty WHERE id = 3");
PreparedStatement insert = connection.prepareStatement("INSERT INTO koty (imie) VALUES ('D')", Statement.RETURN_GENERATED_KEYS);
insert.executeUpdate();
ResultSet keys = insert.getGeneratedKeys();
keys.next();
System.out.println(keys.getInt(1));`),
    9: J('A', 'Pusta tabela. Co wypisze:', ['0 null', '0 0', 'null null', 'Błąd'], 'COUNT liczy wiersze, więc daje 0. MAX nie ma z czego wybrać i oddaje NULL.', 'ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*), MAX(n) FROM liczby");\nrow.next();\nSystem.out.println(row.getObject(1) + " " + row.getObject(2));', [tab('liczby', 'n INT', [])]),
    10: J('B', 'Co wypisze:', ['3', '2', '1', '0'], 'COUNT(cena) pomija puste ceny, a COUNT(*) policzyłoby trzy wiersze.', 'ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(cena) FROM produkty");\nrow.next();\nSystem.out.println(row.getInt(1));', [tab('produkty', 'nazwa VARCHAR(10), cena INT', [['kubek', 20], ['talerz', null], ['miska', 30]])]),
    11: J('C', 'Dwie osoby zmieniają przy wersji 0. Co wypisze:', ['1 1', '0 1', '1 0', 'Błąd'], 'Pierwszy zapis podniósł wersję do 1. Drugi szukał wersji 0 i nic nie znalazł, więc nie nadpisał cudzej zmiany.', `String sql = "UPDATE produkty SET cena = 25, wersja = wersja + 1 WHERE id = 1 AND wersja = 0";
int anna = connection.createStatement().executeUpdate(sql);
int olek = connection.createStatement().executeUpdate(sql);
System.out.println(anna + " " + olek);`, [tab('produkty', 'id INT, cena INT, wersja INT', [[1, 20, 0]])]),
    12: J('D', 'Miękkie usuwanie. Co wypisze:', ['3', '1', '0', '2'], 'Wiersz Anny nadal jest w tabeli, ale odczyt go pomija. Można go przywrócić zmianą jednej kolumny.', `connection.createStatement().executeUpdate("UPDATE osoby SET usuniety = TRUE WHERE id = 1");
ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM osoby WHERE NOT usuniety");
row.next();
System.out.println(row.getInt(1));`, [tab('osoby', 'id INT, usuniety BOOLEAN', [[1, false], [2, false], [3, false]])]),
    13: J('B', 'Klient 1 ma zamówienie. Co się stanie?', ['Wypisze 1', 'SQLException, bo zamówienie wskazuje na klienta', 'Wypisze 0', 'Zamówienie też zniknie'], 'Klucz obcy nie pozwala zostawić zamówienia bez klienta. Kasowanie razem działałoby dopiero z ON DELETE CASCADE.', `connection.createStatement().execute("CREATE TABLE klienci (id INT PRIMARY KEY)");
connection.createStatement().execute("CREATE TABLE zamowienia (nr INT, klient INT REFERENCES klienci (id))");
connection.createStatement().execute("INSERT INTO klienci VALUES (1)");
connection.createStatement().execute("INSERT INTO zamowienia VALUES (10, 1)");
System.out.println(connection.createStatement().executeUpdate("DELETE FROM klienci WHERE id = 1"));`, [], { ocz: 'BLAD 23503' }),
    14: J('A', 'Co wypisze:', ['3', '2', '0', 'Błąd'], 'rollback() przywrócił skasowany wiersz. Bez wyłączonego autocommit nie byłoby czego cofać.', `connection.setAutoCommit(false);
connection.createStatement().executeUpdate("DELETE FROM uzytkownicy WHERE id = 1");
connection.rollback();
ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM uzytkownicy");
row.next();
System.out.println(row.getInt(1));`, [U]),
    15: J('C', '25 wierszy, strona ma 10. Co wypisze:', ['2', '2.5', '3', '25'], 'Trzecia strona ma pięć wierszy. Samo 25 / 10 dałoby 2 i ostatnie wiersze zniknęłyby z listy.', 'long count = 25;\nint size = 10;\nSystem.out.println((count + size - 1) / size);'),
    16: Q('D', 'Metoda update(User) ma typ void. Co jest nie tak?', ['Metoda bez wyniku nie może zmieniać wierszy', 'void sprawia, że UPDATE wykona się dwa razy', 'Nic, użytkownik i tak zobaczy zmianę', 'Nikt się nie dowie, że takiego numeru nie było'], 'Oddaj boolean albo rzuć wyjątek. Cisza przy zerze zmienionych wierszy to częsty powód zgłoszeń „nie zapisało się”.'),
    17: Q('B', 'Potrzebujesz tylko liczby użytkowników. Co wołasz?', ['findAll().size(), bo lista zna swój rozmiar', 'count() z SELECT COUNT(*)', 'findById() w pętli, aż oddaje empty', 'Największy numer w tabeli'], 'Największy numer myli, bo po usuwaniu zostają dziury. Lista przywozi wszystkie dane przez sieć.'),
    18: Q('A', 'Wołasz existsById(7), a zaraz potem findById(7). Co uprościć?', ['Zostawić samo findById, bo Optional powie, czy jest', 'Zostawić oba, bo pierwsze przygotowuje dane dla drugiego', 'Dodać między nimi krótką przerwę', 'Zamienić findById na findAll'], 'To dwa pytania o to samo. W przerwie między nimi ktoś może też usunąć wiersz.'),
    19: Q('C', 'existsById(7) oddało true, a update zmienił 0 wierszy. Skąd to?', ['UPDATE działa tylko na parzystych numerach', 'existsById zmieniło numer wiersza', 'Ktoś usunął wiersz między jednym a drugim', 'Baza jeszcze nie skończyła liczyć'], 'Sprawdzaj wynik samej zmiany. Jest dokładniejszy i oszczędza jedno zapytanie.'),
    20: Q('D', 'Formularz zmienia tylko telefon, a DAO zapisuje wszystkie pola. Czym to grozi?', ['Telefon zapisze się w kolumnie z adresem', 'Zapytanie będzie za długie dla sterownika', 'Niczym, stare wartości są przecież aktualne', 'Cofnięciem zmian, które ktoś zrobił w innych polach'], 'Pomaga metoda updatePhone() albo kolumna wersja. Dobre są też oba sposoby razem.'),
    21: Q('B', 'Jak działa kolumna wersja?', ['Zapisuje, której wersji Javy użyto', 'Zapis udaje się tylko wtedy, gdy nikt nie zmienił wiersza', 'Przechowuje w jednej kolumnie wszystkie poprzednie wartości', 'Blokuje wiersz, dopóki formularz jest otwarty'], 'Nazywa się to blokadą optymistyczną: nikt nie czeka, a spóźniony zapis dostaje 0 zmienionych wierszy.'),
    22: Q('A', 'Zapis ze starą wersją się nie udał. Co pokazać użytkownikowi?', ['„Ktoś zmienił te dane, sprawdź je i zapisz ponownie”', '„Błąd SQL numer 0”', 'Nic, tylko po cichu zapisać jeszcze raz bez sprawdzania wersji', '„Zapisano”, żeby się nie martwił'], 'Zapis bez wersji skasowałby cudzą zmianę, a po to przecież była ta kolumna.'),
    23: Q('C', 'Kiedy miękkie usuwanie jest dobrym wyborem?', ['Gdy tabela jest za duża i chcesz ją zmniejszyć', 'Gdy prawo wymaga trwałego usunięcia danych osoby', 'Gdy użytkownik ma móc cofnąć usunięcie', 'Gdy w tabeli nie ma klucza głównego'], 'Wiersz zostaje, więc przywrócisz go jedną zmianą. Tabela od tego nie maleje.'),
    24: Q('D', 'Miękkie usuwanie i UNIQUE na adresie. Osoba chce założyć konto jeszcze raz. Co się stanie?', ['Dostanie automatycznie stare konto', 'UNIQUE pominie ukryte wiersze', 'Powstaną dwa konta z tym adresem, stare i nowe', 'Baza odmówi, bo ukryty wiersz nadal zajmuje adres'], 'Możliwe wyjścia: przywrócić stare konto, zmienić ukryty adres albo dać UNIQUE tylko dla aktywnych (np. w PostgreSQL).'),
    25: Q('B', 'Jedno z dziesięciu zapytań pominęło warunek NOT usuniety. Co zobaczą użytkownicy?', ['Pustą listę', 'Usunięte osoby w jednym miejscu programu', 'Błąd składni SQL', 'Wszystkie osoby zablokowane'], 'Trzymaj warunek we wspólnej stałej SELECT albo w widoku aktywni_uzytkownicy.'),
    26: Q('A', 'Klient prosi o trwałe usunięcie swoich danych. Ma zamówienia, które trzeba zachować. Co zrobić?', ['Wymazać dane osobowe, a zamówienia zostawić', 'Ustawić usuniety = TRUE i nic więcej', 'Skasować wszystkie zamówienia z tabeli', 'Odmówić, bo klucz obcy nie pozwala'], 'Imię i adres zastąp np. „konto usunięte”. Szczegóły zależą od przepisów, więc zapytaj też prawnika.'),
    27: Q('C', 'DELETE FROM uzytkownicy bez WHERE poszedł na produkcję z autocommit. Co teraz?', ['Wystarczy zawołać rollback()', 'Trzeba wykonać DELETE jeszcze raz', 'Zostaje odtworzenie z kopii zapasowej', 'Baza zapyta o potwierdzenie'], 'Autocommit zatwierdził kasowanie od razu. Do ręcznych zmian zaczynaj od BEGIN i sprawdź liczbę wierszy.'),
    28: Q('D', 'Jak bezpieczniej wykonać ręczny UPDATE na ważnych danych?', ['Od razu na wszystkich wierszach, żeby dane były jednakowe', 'Bez WHERE, a potem poprawić resztę', 'Na wszystkich wierszach naraz', 'Najpierw SELECT z tym samym WHERE, potem UPDATE w transakcji'], 'SELECT pokaże, kogo dotkniesz. Jeśli liczba się zgadza, zrób commit.'),
    29: Q('B', 'Dlaczego insert() powinno oddawać numer albo obiekt?', ['Bo metoda musi mieć wynik', 'Bo tylko baza wie, jaki numer nadała', 'Bo inaczej wiersz nie zostanie zapisany', 'Żeby sprawdzić, czy tabela istnieje'], 'Numer przyda się do zapisu pozycji i do odpowiedzi dla użytkownika.'),
    30: Q('A', 'save(obiekt): z numerem zmienia, bez numeru dodaje. Czego trzeba dopilnować?', ['Co zrobić, gdy numer jest, ale wiersza już nie ma', 'Żeby numer był zawsze większy od liczby wierszy w tabeli', 'Żeby metoda była statyczna', 'Niczego, to zawsze działa'], 'Rzuć wyjątek zamiast po cichu nic nie zapisać. Dwie osobne metody bywają jaśniejsze.'),
    31: Q('C', 'Kasowanie przez GET /usun?id=5. Co może pójść źle?', ['GET nie potrafi przekazać liczby', 'Baza odrzuci numer, bo przyszedł z adresu strony', 'Robot lub podgląd linku wejdzie na adres i skasuje dane', 'Usunięcie zajmie więcej czasu'], 'GET ma tylko czytać. Do usuwania służy DELETE albo POST, i z uprawnieniami.'),
    32: Q('D', 'Dwa razy wysłano DELETE /uzytkownicy/5. Co odpowiedzieć za drugim razem?', ['Zawsze 500, bo wiersza nie ma', 'Trzeba usunąć następny numer', '201 z nowym numerem', '404 albo 204, ważne, by zawsze tak samo'], 'Stan jest ten sam: numeru 5 nie ma. Obie odpowiedzi się spotyka, ustalcie jedną.'),
    33: Q('B', 'Pętla: for (int id : ids) dao.deleteById(id), 5000 numerów. Jak szybciej?', ['Uruchomić ją w odwrotnej kolejności', 'Jedno DELETE … WHERE id IN (…) albo porcje', 'Pobrać najpierw wszystkie obiekty', 'Usunąć tabelę i utworzyć od nowa'], 'Każde wywołanie to podróż do bazy. Przy bardzo długich listach dziel numery na porcje.'),
    34: Q('A', 'deleteByIds z pustą listą numerów. Co zrobić w metodzie?', ['Od razu oddać 0, bez zapytania', 'Wysłać DELETE bez WHERE', 'Wysłać IN () i zobaczyć', 'Rzucić NullPointerException'], 'IN () to w wielu bazach błąd składni. A brak WHERE skasowałby wszystko.'),
    35: Q('C', 'Co lepiej pokazuje intencję: updateStatus(id, SENT) czy update(order)?', ['update(order), bo jest krótsze', 'Są takie same w każdym przypadku', 'updateStatus, bo widać, co się zmienia', 'Żadne, trzeba wysłać SQL'], 'Nie rusza innych pól i łatwiej dopisać regułę, np. tylko z „nowe” na „wysłane”.'),
    36: Q('D', 'Zamówienie wysłane, a ktoś woła updateStatus(id, NEW). Jak to zatrzymać jednym zapytaniem?', ['SELECT przed zmianą i drugi po zmianie', 'Dwoma UPDATE pod rząd', 'SELECT przed i po zmianie', 'UPDATE … WHERE nr = ? AND status = \'nowe\''], 'Zero zmienionych wierszy powie, że stan był inny. Regułę, co po czym wolno, trzymaj w usłudze.'),
    37: Q('B', 'Historia zmian: gdzie zapisać wpis o zmianie ceny?', ['W osobnej transakcji, zawsze przed zmianą', 'W tej samej transakcji co zmianę', 'W pliku na komputerze użytkownika', 'W nazwie produktu'], 'Wtedy istnieją oba albo żaden. Inaczej historia opowie o zmianie, której nie było.'),
    38: Q('A', 'Kto powinien trafić do historii jako autor zmiany?', ['Zalogowana osoba, podana przez usługę', 'Zawsze konto bazy danych', 'Autor klasy DAO', 'Ostatni wiersz tabeli użytkowników'], 'Konto bazy jest zwykle jedno dla całego programu, więc nic nie mówi.'),
    39: Q('C', 'COUNT(*) na tabeli ze 100 mln wierszy trwa długo. Strona pokazuje „około 100 mln”. Co zrobić?', ['Liczyć przy każdym odświeżeniu, ale w osobnym wątku', 'Pobrać listę i policzyć w Javie', 'Użyć szacunku bazy albo zapamiętać wynik na chwilę', 'Usunąć klucz główny'], 'Dokładna liczba rzadko jest potrzebna. PostgreSQL trzyma przybliżenie w statystykach tabeli.'),
    40: Q('D', 'Szukasz, czy klient ma jakiekolwiek zamówienie. Ma ich milion. Co jest lepsze?', ['COUNT(*) > 0', 'findAll().isEmpty()', 'MAX(nr) > 0', 'EXISTS albo SELECT 1 … LIMIT 1'], 'Baza kończy na pierwszym trafieniu. COUNT policzy cały milion.'),
    41: Q('B', 'A dla existsById po kluczu głównym: COUNT czy LIMIT 1?', ['COUNT jest tysiąc razy wolniejszy nawet przy jednym wierszu', 'Prawie bez różnicy, bo pasuje najwyżej jeden wiersz', 'LIMIT 1 nie działa z kluczem', 'Trzeba użyć obu naraz'], 'Klucz ma indeks, więc baza od razu trafia na jeden wiersz albo żaden.'),
    42: Q('A', 'Metoda deleteAll() w DAO klientów. Co o niej myślisz?', ['Usuń ją albo zostaw tylko w kodzie testów', 'Świetna, przyda się na produkcji', 'Powinna nazywać się clear()', 'Powinna być domyślna w każdym DAO'], 'Czego nie ma, tego nikt nie zawoła przez pomyłkę.'),
    43: Q('C', 'Tabela przelewów bankowych. Których metod nie dawać?', ['insert, bo przelewy powstają same', 'findById, bo dane są tajne', 'update i delete, bo historii się nie poprawia', 'count, bo liczba jest za duża'], 'Pomyłkę naprawia nowy przelew zwrotny. CRUD to zestaw do wyboru, a nie obowiązek.'),
    44: Q('D', 'Test CRUD: insert, potem findById. Co sprawdzić, żeby test miał sens?', ['Że wynik nie jest null', 'Że metoda skończyła się szybko', 'Że w konsoli coś się pojawiło', 'Że każde pole ma zapisaną wartość'], 'Porównaj cały rekord. Same „nie null” nie wykryje zamienionych kolumn.'),
    45: Q('B', 'Test update: zmieniasz osobę 1. Co jeszcze warto sprawdzić?', ['Że tabela ma nową nazwę', 'Że osoba 2 się nie zmieniła', 'Że program zajął mniej pamięci', 'Że numer 1 zmienił się na 2'], 'Brak WHERE przeszedłby test z jedną osobą w tabeli. Dodaj więc drugą.'),
    46: Q('A', 'UPDATE konta SET saldo = 130 po odczytaniu 100 i dodaniu 30. Co jest ryzykowne?', ['Ktoś zmienił saldo w międzyczasie i jego zmiana zniknie', 'Liczba 130 jest za duża', 'UPDATE nie przyjmuje liczb policzonych wcześniej w programie', 'Saldo zmieni się w tekst'], 'saldo = saldo + 30 liczy baza na aktualnej wartości, więc nic nie ginie.'),
    47: Q('C', 'insert dostał gotowy numer 7, choć tabela ma GENERATED ALWAYS. Co się stanie?', ['Numer 7 zostanie użyty bez uwag', 'Wiersz dostanie dwa numery', 'Baza odmówi, bo numer nadaje tylko ona', 'Tabela zmieni sposób numerowania'], 'GENERATED BY DEFAULT pozwala podać własny, ale licznik może potem wejść na zajęty numer.'),
    48: Q('D', 'Numery: 1, 2, 5, 9. Klient pyta: „gdzie zginęły 3 i 4?”', ['Trzeba je pilnie odtworzyć, bo luka psuje klucz główny', 'Baza jest zepsuta', 'Ktoś włamał się do tabeli', 'To normalne: cofnięte lub usunięte wiersze zostawiają dziury'], 'Numer ma być różny, a nie kolejny. Numery faktur bez dziur wymagają osobnego licznika.'),
    49: Q('B', 'Co zwróci findAll(), gdy tabela ma zero wierszy?', ['null', 'Pustą listę', 'Optional.empty()', 'Wyjątek'], 'Lista umie być pusta, więc pętla i size() działają bez dodatkowych sprawdzeń.'),
    50: Q('A', 'Pole „utworzono” ustawia insert. Co zrobić, by update go nie zmieniał?', ['Nie wpisywać tej kolumny do UPDATE', 'Wpisywać ją zawsze z dzisiejszą datą', 'Usunąć ją z tabeli', 'Zapisywać ją jako tekst'], 'UPDATE zmienia tylko wymienione kolumny. Do ostatniej zmiany dodaj osobną, np. zmieniono.'),
    51: Q('C', 'Które metody CRUD można bezpiecznie powtórzyć po zerwaniu sieci?', ['insert, bo dodanie jest szybkie', 'Żadnej, zawsze powstanie błąd', 'deleteById i update z gotową wartością', 'Wszystkie, bez wyjątku'], 'Drugie wykonanie daje ten sam stan. Powtórzony insert może dodać drugi wiersz.'),
    52: Q('D', 'Jak zabezpieczyć insert zamówienia przed podwójnym wysłaniem?', ['Dłuższą nazwą tabeli i dodatkową kolumną z datą', 'Prośbą, by klikać raz', 'Kasowaniem co drugiego wiersza', 'Unikalnym numerem prośby, zapisanym w kolumnie UNIQUE'], 'Drugi INSERT dostanie 23505, a program odda wynik pierwszego.'),
    53: Q('B', 'UPDATE … WHERE email = ? dla adresu, który mają dwie osoby. Co się stanie?', ['Zmieni się pierwsza', 'Zmienią się obie', 'Baza zapyta którą', 'Nic się nie zmieni'], 'WHERE dotyczy wszystkich pasujących. Zmieniaj po kluczu głównym.'),
    54: Q('A', 'Metoda update oddała 2, a spodziewałeś się 1. Co robisz w transakcji?', ['rollback i szukanie, czemu warunek pasuje do dwóch', 'commit, bo im więcej zmienionych wierszy, tym lepiej', 'Drugi UPDATE, żeby wyrównać', 'Ignoruję, bo 2 jest większe od 1'], 'Sprawdzenie liczby wierszy to tani bezpiecznik przy ważnych zmianach.'),
    55: Q('C', 'Klient skasowany z ON DELETE CASCADE na zamówieniach. Co zniknie?', ['Tylko klient', 'Tylko puste zamówienia', 'Klient i wszystkie jego zamówienia', 'Cała tabela zamówień'], 'Wygodne dla pozycji zamówienia, groźne dla faktur. Zastanów się, zanim dodasz kaskadę.'),
    56: Q('D', 'executeUpdate() oddał 1 po usunięciu klienta z pięcioma zamówieniami w kaskadzie. Czemu nie 6?', ['Zamówienia zostały w tabeli, bo kaskada działa tylko przy UPDATE', 'JDBC liczy najwyżej do jednego', 'Kaskada wykona się jutro', 'Liczone są wiersze tabeli z polecenia, a nie kaskady'], 'Tak liczy m.in. H2 i PostgreSQL. Liczba nie powie, ile zniknęło w innych tabelach.'),
    57: Q('B', 'Usuwasz rodzica, a dzieci mają klucz obcy bez kaskady. Jaka kolejność?', ['Najpierw rodzic, potem dzieci', 'Najpierw dzieci, potem rodzic, w jednej transakcji', 'Dowolna, baza poczeka', 'Najpierw rodzic, a potem dzieci w drugiej transakcji'], 'Przy dodawaniu odwrotnie: najpierw rodzic, bo dzieci potrzebują jego numeru.'),
    58: Q('A', 'Dlaczego lista na stronie nie powinna używać findAll()?', ['Bo z czasem wierszy przybędzie i strona zacznie się dławić', 'Bo findAll można zawołać tylko raz na jednym połączeniu z bazą', 'Bo lista nie zna kolejności', 'Bo strona nie umie pokazać listy'], 'Dodaj findPage(strona, rozmiar). W testach na 20 wierszach kłopotu nie widać.'),
    59: Q('C', 'Repozytorium Spring Data ma deleteById od razu. Czego nadal musisz pilnować?', ['Zamykania połączeń po każdej metodzie', 'Pisania zapytania DELETE', 'Czy ta osoba ma prawo usunąć właśnie ten wiersz', 'Liczby klas w pakiecie'], 'Gotowa metoda nie zna uprawnień. Sprawdza je usługa.'),
    60: Q('D', 'Adres /zamowienia/58 pokazuje cudze zamówienie. Jak poprawić odczyt?', ['Ukryć numer 58 na stronie', 'Zmienić GET na POST', 'Dodać 1000 do każdego numeru', 'Szukać WHERE nr = ? AND klient = ?'], 'Obce zamówienie zachowa się jak nieistniejące. Zgadywanie numerów nic wtedy nie da.'),
    61: Q('B', 'update zmienia imię na pustą wartość, bo formularz go nie wysłał. Jak to rozróżnić?', ['Nie da się, trzeba zawsze czyścić pole', 'Osobno traktować „nie podano” i „wyczyść”', 'Zapisywać słowo „null”', 'Usuwać wiersz'], 'Przy zmianie częściowej (PATCH) ustaw tylko podane pola. COALESCE(?, imie) zostawi starą wartość dla null.'),
    62: J('A', 'Co wypisze:', ['Anna', 'null', 'pusty tekst', 'Błąd'], 'COALESCE wziął pierwszą niepustą wartość, a pierwsza była NULL. Imię zostało bez zmian.', `connection.createStatement().executeUpdate("UPDATE uzytkownicy SET imie = COALESCE(NULL, imie) WHERE id = 1");
ResultSet row = connection.createStatement().executeQuery("SELECT imie FROM uzytkownicy WHERE id = 1");
row.next();
System.out.println(row.getString(1));`, [U]),
    63: Q('C', 'Użytkownik zgłasza: „zapisałem, a po odświeżeniu stare dane”. Od czego zaczniesz?', ['Od wymiany dysku', 'Od zmiany nazwy tabeli i ponownego uruchomienia bazy danych', 'Od sprawdzenia, ile wierszy zmienił UPDATE i czy był commit', 'Od dodania animacji'], 'Zero wierszy, brak commit albo stary cache: to trzy najczęstsze powody.'),
    64: Q('D', 'CRUD dla ustawień: jeden wiersz na osobę. Które polecenie pasuje do „zapisz”?', ['DELETE i nic więcej', 'Dwa INSERT', 'SELECT … FOR UPDATE', 'MERGE albo INSERT … ON CONFLICT DO UPDATE'], 'Jedno polecenie doda lub zmieni. Nie trzeba pytać, czy wiersz już jest.'),
    65: Q('B', 'Rekrutacja: „co zwraca Twoje update i dlaczego?”', ['void, bo zmiana zawsze się udaje, gdy numer jest liczbą', 'boolean, bo zero zmienionych wierszy nie jest wyjątkiem', 'ResultSet ze wszystkimi wierszami tabeli', 'Tekst z nazwą użytkownika'], 'Dopowiedz: usługa zamienia false na „nie znaleziono”.'),
    66: Q('A', 'Rekrutacja: „dwie osoby edytują to samo, jak nie zgubić zmian?”', ['Kolumna wersja w WHERE i komunikat dla drugiej osoby', 'Zapis co sekundę w tle, żeby każdy miał świeże dane', 'Wyłączenie drugiej osobie internetu', 'Dwie kopie tabeli'], 'W Hibernate służy do tego adnotacja @Version. Działa tak samo.'),
    67: Q('C', 'Kiedy blokada wiersza (SELECT … FOR UPDATE) jest lepsza od wersji?', ['Przy formularzu otwartym przez godzinę', 'Przy każdym odczycie listy', 'Przy krótkiej operacji, o którą wielu walczy naraz', 'Gdy tabela jest pusta'], 'Np. ostatnie miejsce w kinie. Przy długim formularzu wszyscy czekaliby na jedną osobę.'),
    68: Q('D', 'existsById to SELECT COUNT(*) z warunkiem. Czemu nie SELECT *?', ['Bo gwiazdka nie działa razem z WHERE i znakiem zapytania', 'Bo COUNT omija uprawnienia', 'Bo * zmienia kolejność', 'Bo nie potrzebujesz danych, tylko odpowiedzi tak lub nie'], 'Im mniej kolumn przywozisz, tym lepiej, szczególnie gdy w wierszu są duże teksty.'),
    69: Q('B', 'Program ma findByEmail, findByName, findByCity, findByAge i ciągle nowe. Co pomoże?', ['Jedna metoda na każdą kombinację', 'Metoda z obiektem filtra, np. find(UserFilter)', 'findAll i szukanie w Javie', 'Metoda z tekstem SQL jako parametrem'], 'Składanie warunków jest w osobnej lekcji. Wartości nadal idą przez znaki zapytania.'),
    70: Q('A', 'Co jest najlepszym pierwszym testem nowego DAO?', ['Dodaj, odczytaj, zmień, odczytaj, usuń, odczytaj', 'Tylko sprawdzenie, że klasa istnieje', 'Dodanie miliona wierszy', 'Wywołanie deleteAll na prawdziwej bazie'], 'Taki ciąg w kilka linii sprawdzi pięć zapytań i mapper.'),
    71: Q('C', 'Po usunięciu użytkownika obiekt user nadal jest w zmiennej. Co z nim?', ['Staje się null', 'Rzuci wyjątek przy pierwszym użyciu pola', 'Nadal działa, ale opisuje wiersz, którego nie ma', 'Zniknie po zamknięciu połączenia'], 'Obiekt w pamięci nie jest połączony z wierszem. Aktualny stan zna tylko baza.'),
    72: Q('D', 'Chcesz pokazać usunięty obiekt w komunikacie „Usunięto: Anna”. Jak?', ['Odczytać go po usunięciu, zanim baza go zapomni', 'Zgadnąć imię z numeru', 'Pytać o wiersz do skutku', 'Odczytać przed usunięciem w tej samej transakcji'], 'PostgreSQL potrafi też DELETE … RETURNING imie, czyli jednym poleceniem.'),
    73: Q('B', 'Kasujesz 10 milionów starych wpisów jednym DELETE. Co może się stać?', ['Nic, DELETE jest zawsze natychmiastowy', 'Długa transakcja, blokady i duży dziennik zmian', 'Numery zaczną się od zera', 'Tabela zmieni nazwę'], 'Kasuj porcjami, np. po 10 tysięcy, z commitem po każdej. Całą tabelę szybciej czyści TRUNCATE.'),
    74: Q('A', 'TRUNCATE zamiast DELETE bez WHERE. Co trzeba wiedzieć?', ['Czyści całą tabelę, nie przyjmuje WHERE, a cofnięcie zależy od bazy', 'Usuwa tylko powtórki', 'Działa jak SELECT', 'Usuwa też klasę DAO, która korzysta z tej tabeli i jej kolumn'], 'W PostgreSQL da się go cofnąć w transakcji, w Oracle i MySQL nie.'),
    75: Q('C', 'DAO oddaje false przy update. Kto zamieni to na 404?', ['Baza danych, bo zna liczbę zmienionych wierszy', 'Mapper wiersza', 'Usługa zgłosi brak, a Controller odpowie 404', 'Konstruktor rekordu'], 'Każda warstwa dokłada swoją część, jak w lekcji o warstwach.'),
    76: Q('D', 'Rekord User nie ma setterów. Jak zmienić adres przed update?', ['Nie da się zmieniać adresów', 'Przez refleksję', 'Dodać setter do rekordu, a potem zapisać go', 'Utworzyć nowy: new User(u.id(), nowy, u.name())'], 'Wygodna jest metoda withEmail(nowy) w rekordzie. Stary obiekt zostaje bez zmian.'),
    77: Q('B', 'Kto powinien nadać status „nowe” przy tworzeniu zamówienia?', ['Każda strona po swojemu, bo zna swój formularz', 'Usługa albo wartość domyślna w tabeli, ale jedno z nich', 'Użytkownik w formularzu', 'Metoda count()'], 'Dwa źródła tej samej reguły kiedyś się rozjadą.'),
    78: Q('A', 'findAll(): SELECT bez ORDER BY. Na co uważać?', ['Kolejność może się zmienić, np. po UPDATE', 'Wynik będzie posortowany malejąco', 'Zapytanie pominie ostatni wiersz', 'Baza odmówi wykonania'], 'PostgreSQL po zmianie wiersza często pokazuje go w innym miejscu. Dodaj ORDER BY id.'),
    79: Q('C', 'Co robi insert, gdy pominie kolumnę z DEFAULT?', ['Wstawia pusty tekst', 'Rzuca wyjątek', 'Baza wpisuje wartość domyślną', 'Kopiuje wartość z poprzedniego wiersza'], 'Jeśli jednak podasz NULL wprost, zapisze się NULL, a nie wartość domyślna.'),
    80: J('D', 'Kolumna status ma DEFAULT \'nowe\'. Co wypisze:', ['nowe', 'Błąd', 'pusty tekst', 'null'], 'NULL podany wprost wygrywa z wartością domyślną. DEFAULT działa, gdy kolumny nie wymienisz.', `connection.createStatement().execute("CREATE TABLE zamowienia (nr INT, status VARCHAR(10) DEFAULT 'nowe')");
connection.createStatement().executeUpdate("INSERT INTO zamowienia (nr, status) VALUES (1, NULL)");
ResultSet row = connection.createStatement().executeQuery("SELECT status FROM zamowienia");
row.next();
System.out.println(row.getString(1));`),
    81: Q('B', 'Metoda CRUD dla tabeli z 40 kolumnami. Lista potrzebuje trzech. Co zrobić?', ['Pobierać wszystkie, żeby było jednakowo', 'Osobny mały rekord i zapytanie o trzy kolumny', 'Podzielić tabelę na 13 mniejszych', 'Pobierać kolumny po jednej'], 'Pełny obiekt zostaw dla findById. Lista zyska na szybkości i czytelności.'),
    82: Q('A', 'Usługa po usunięciu konta wysyła wiadomość. Kiedy ją wysłać?', ['Gdy deleteById oddało true i był commit', 'Przed usunięciem, na wszelki wypadek', 'Zawsze, także gdy numeru nie było', 'W metodzie deleteById'], 'Inaczej wiadomość dostanie ktoś, kogo konto nadal istnieje.'),
    83: Q('C', 'Która para „metoda i wynik” jest najlepsza?', ['deleteById i List<User>', 'count i boolean', 'findById i Optional<User>', 'insert i void'], 'Numer pasuje do najwyżej jednego wiersza, a Optional mówi, że może go nie być.'),
    84: Q('D', 'Po update chcesz oddać aktualny stan, także pola ustawiane przez bazę. Co zrobisz?', ['Oddam stary obiekt, bo baza niczego nie zmienia sama', 'Oddam pusty obiekt', 'Policzę je drugi raz w Javie', 'Odczytam wiersz ponownie w tej samej transakcji'], 'Np. data zmiany albo wersja. W PostgreSQL wystarczy UPDATE … RETURNING.'),
    85: Q('B', 'Czy brak wiersza przy findById trzeba logować jako ERROR?', ['Tak, każdy brak to awaria bazy', 'Nie, ktoś mógł wpisać stary adres strony', 'Tak, i wysłać wiadomość do szefa', 'Nie, bo logów nie używa się w Javie'], 'Zostaw ERROR dla prawdziwych awarii. Nagły wzrost liczby 404 pokażą statystyki.'),
    86: Q('A', 'DAO sprawdza w Javie, czy adres jest wolny, zmieniając go. Co musi pominąć?', ['Własny wiersz tej osoby', 'Wszystkie inne osoby', 'Pierwszy wiersz w tabeli', 'Adresy z cyframi'], 'Inaczej osoba nie zapisze formularza bez zmiany adresu, bo „adres zajęty” przez nią samą. Dodaj AND id <> ?.'),
    87: Q('C', 'Metody insert i update mają po 12 parametrów. Co lepiej?', ['Podzielić każdą na 12 metod', 'Przekazać tablicę Object[]', 'Przekazać jeden rekord', 'Użyć 12 pól statycznych'], 'Nie pomylisz kolejności, a nowe pole nie zmieni podpisu metody.'),
    88: Q('D', 'Kolumna suma w zamówieniu i osobno pozycje. Kto aktualizuje sumę po dodaniu pozycji?', ['Nikt, suma w kolumnie zmieni się sama', 'Użytkownik po odświeżeniu', 'Metoda findById', 'Ta sama transakcja, która dodaje pozycję'], 'Alternatywa: nie trzymać sumy, tylko liczyć ją SUM przy odczycie.'),
    89: Q('B', 'Ktoś woła update dla usuniętego miękko wiersza. Co dopisać do zapytania?', ['ORDER BY usuniety', 'AND NOT usuniety', 'LIMIT 0', 'SET usuniety = NULL'], 'Wtedy ukryty wiersz zachowuje się tak, jakby go nie było: zmienionych 0.'),
    90: Q('A', 'Jaki indeks przyspieszy existsByEmail?', ['UNIQUE na kolumnie email już go tworzy', 'Indeks na kolumnie imie', 'Żaden, tekstu nie da się indeksować', 'Indeks na id wystarczy'], 'Ograniczenie UNIQUE pilnuje powtórek właśnie przez indeks.'),
    91: Q('C', 'Bazy H2 w testach nie czyścisz między testami. Jaki test pierwszy zacznie zawodzić?', ['Ten, który nic nie zapisuje', 'Ten z najdłuższą nazwą', 'Ten, który sprawdza count() == 1', 'Ten z rekordem'], 'Zostały wiersze z poprzedniego. Nowa baza lub rollback po każdym teście rozwiązuje kłopot.'),
    92: Q('D', 'Która sytuacja powinna skończyć się wyjątkiem, a nie wynikiem false?', ['Numeru nie ma w tabeli', 'Wiersz już usunięto', 'Wersja się zmieniła', 'Brak połączenia z bazą'], 'Trzy pierwsze to zwykłe odpowiedzi. Awaria nie może udawać, że „nie było wiersza”.'),
    93: Q('B', 'Zmieniasz 1000 cen o 10% w górę. Co jest najlepsze?', ['Pobrać 1000 obiektów i zapisać każdy', 'UPDATE produkty SET cena = cena * 1.10 WHERE …', 'Usunąć produkty i dodać droższe', 'Poprosić klientów o doliczenie'], 'Jedno zapytanie i brak luki, w której ktoś zmieni cenę. Sprawdź zaokrąglenie do groszy.'),
    94: Q('A', 'Tabela łącząca studentów z kursami ma tylko dwa numery. Które metody mają sens?', ['Dodaj zapis i usuń zapis', 'update numeru studenta', 'findById po trzecim numerze', 'Wszystkie, bo CRUD jest obowiązkowy'], 'Nie ma tu nic do zmieniania: zapis albo jest, albo go nie ma.'),
    95: Q('C', 'Zapytanie DELETE … WHERE id = ? dostało null. Ile wierszy usunie?', ['Wszystkie', 'Wiersze z pustym id', 'Zero, bo nic nie jest równe NULL', 'Jeden losowy'], 'Porównanie z NULL nigdy nie daje prawdy. Tu to szczęście, ale wynik i tak sprawdź.'),
    96: Q('D', 'Rejestrujesz osobę i ustawienia w dwóch tabelach. Druga część zawodzi. Jaki ma być stan?', ['Osoba bez ustawień', 'Ustawienia bez osoby', 'Dwie osoby', 'Jak przed rejestracją'], 'Jedna transakcja na oba INSERT. Pół rejestracji sprawi kłopot przy pierwszym logowaniu.'),
    97: Q('B', 'Dlaczego nie warto używać numeru z bazy jako tajnego linku do dokumentu?', ['Numer jest za długi', 'Kolejne numery łatwo zgadnąć', 'Numery się nie powtarzają', 'Link nie przyjmuje liczb'], 'Do linku wygeneruj losowy klucz, a uprawnienia i tak sprawdź na serwerze.'),
    98: Q('A', 'Jaka kolejność w metodzie „zmień adres” jest dobra?', ['Sprawdź format, wykonaj UPDATE, sprawdź liczbę wierszy, commit', 'commit, UPDATE, sprawdź format', 'UPDATE, commit, sprawdź format, a na końcu liczbę wierszy', 'Sprawdź liczbę wierszy, a potem UPDATE'], 'Tanie sprawdzenie na początku, a zatwierdzenie dopiero, gdy wszystko się zgadza.'),
    99: Q('C', 'Które zdanie o CRUD jest prawdziwe?', ['Każda tabela musi mieć cztery metody', 'CRUD działa tylko w Springu', 'Metody dobierasz do potrzeb, a nie do skrótu', 'Read oznacza zawsze całą tabelę'], 'Historii nie zmieniasz, słownika nie kasujesz, a dziennik tylko dopisujesz.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Każdy brak wiersza to wyjątek', 'Liczbę wierszy najlepiej poznać z listy', 'update zawsze się udaje, więc może oddawać void', 'Dodawanie oddaje numer, a zmiana i usuwanie mówią, czy wiersz był'], 'Do tego COUNT do liczenia i wersja, gdy kilka osób zmienia to samo.'),
  },
  grafiki: [
    { plik: 'q-wersja', pytania: [11, 21, 22, 66], svg: ['tabele', { title: 'Dwoje ludzi, jeden produkt, kolumna wersja',
      alt: 'Anna i Olek widzą wersję 0. Zapis Anny podnosi wersję do 1. Zapis Olka szuka wersji 0 i zmienia zero wierszy.',
      tables: [{ name: 'UPDATE … WHERE id = 1 AND wersja = 0', cols: ['krok', 'zmienione', 'cena', 'wersja'], rows: [['start', '', '20', '0'], ['Anna: cena 25', '1', '25', '1'], ['Olek: cena 18', '0', '25', '1']], cell: { '1,1': 'ok', '2,1': 'no' } }], note: 'Olek dostaje prośbę o odświeżenie, a zmiana Anny zostaje.' }] },
    { plik: 'q-nadpisanie', pytania: [20, 35], svg: ['tabele', { title: 'Zapis wszystkich pól cofa cudzą zmianę',
      alt: 'Anna zmienia adres na nowy. Olek zapisuje cały obiekt z dawnym adresem i nowym imieniem, więc adres wraca do starego.',
      tables: [{ name: 'oboje otworzyli ten sam formularz', cols: ['krok', 'email', 'imie'], rows: [['start', 'a@x.pl', 'Anna'], ['Anna zmienia adres', 'nowy@x.pl', 'Anna'], ['Olek zapisuje imię', 'a@x.pl', 'Ania']], cell: { '1,1': 'ok', '2,1': 'no', '2,2': 'ok' } }], note: 'Metoda updateName() nie dotknęłaby adresu.' }] },
    { plik: 'q-ile', pytania: [17, 40, 41], svg: ['tabele', { title: 'O co pytasz i co jedzie przez sieć?',
      alt: 'findAll().size() przywozi milion wierszy, count jedną liczbę, a exists kończy na pierwszym trafieniu.',
      tables: [{ name: 'tabela: milion wierszy', cols: ['chcesz wiedzieć', 'wywołanie', 'przywozi'], rows: [['ile?', 'findAll().size()', '1 000 000 wierszy'], ['ile?', 'count()', '1 liczbę'], ['czy jest?', 'SELECT 1 … LIMIT 1', '0 albo 1 wiersz']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok' } }], note: 'COUNT też musi przejść po wierszach, ale robi to w bazie.' }] },
    { plik: 'q-miekko', pytania: [12, 23, 24, 89], svg: ['tabele', { title: 'Usunąć naprawdę czy ukryć?',
      alt: 'DELETE usuwa wiersz i zwalnia adres, ale nie da się go cofnąć po commit. Ukrycie pozwala przywrócić, ale adres zostaje zajęty.',
      tables: [{ name: 'konto a@x.pl', cols: ['po usunięciu', 'DELETE', 'usuniety = TRUE'], rows: [['wiersz w tabeli', 'nie ma', 'jest'], ['przywrócenie', 'z kopii zapasowej', 'jedna zmiana'], ['adres dla nowego konta', 'wolny', 'nadal zajęty'], ['odczyty', 'bez zmian', 'warunek w każdym']], cell: { '1,1': 'no', '1,2': 'ok', '2,1': 'ok', '2,2': 'host', '3,1': 'ok', '3,2': 'host' } }], note: 'Ukryty wiersz nadal zawiera dane tej osoby.' }] },
    { plik: 'q-kaskada', pytania: [13, 55, 57], svg: ['tabele', { title: 'Usuwasz klienta 1, który ma zamówienia',
      alt: 'Bez kaskady baza odmawia usunięcia klienta. Z ON DELETE CASCADE znika klient i wszystkie jego zamówienia.',
      tables: [{ name: 'DELETE FROM klienci WHERE id = 1', cols: ['klucz obcy', 'klient', 'jego zamówienia'], rows: [['zwykły', 'zostaje, błąd', 'zostają'], ['ON DELETE CASCADE', 'usunięty', 'też usunięte'], ['ON DELETE SET NULL', 'usunięty', 'bez klienta']], cell: { '0,1': 'host', '1,2': 'no', '2,2': 'host' } }], note: 'Odmowa to dobra domyślna odpowiedź: zmusza do decyzji.' }] },
  ],
};
