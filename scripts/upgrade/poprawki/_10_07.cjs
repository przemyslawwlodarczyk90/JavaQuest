// 10/07 Listy z DAO: pusta zamiast null, kolejnosc, IN z lista wartosci, filtr w bazie a w Javie, kopia i zdjecie stanu, limit, powtorki po JOIN
const { A, M, J, tab, Q, DB, QUERY, dao } = require('./_10_wspolne.cjs');
const OSQL = "CREATE TABLE zamowienia (nr INT PRIMARY KEY, status VARCHAR(10), kwota INT); INSERT INTO zamowienia VALUES (1, 'nowe', 120), (2, 'wysłane', 80), (3, 'nowe', 40), (4, 'opłacone', 200), (5, 'nowe', 75);";
const EMPTY = 'CREATE TABLE zamowienia (nr INT PRIMARY KEY, status VARCHAR(10), kwota INT);';
const OD = (extra = '') => QUERY + `record Order(int number, String status, int amount) {
}

` + dao('OrderDao', `static final String SELECT = "SELECT nr, status, kwota FROM zamowienia ";
static final RowMapper<Order> MAPPER = row -> new Order(row.getInt("nr"), row.getString("status"), row.getInt("kwota"));

List<Order> findAll() {
    return query(connection, SELECT + "ORDER BY nr", MAPPER);
}

List<Order> findByStatus(String status) { // brak pasujących: pusta lista
    return query(connection, SELECT + "WHERE status = ? ORDER BY nr", MAPPER, status);
}` + (extra && '\n\n' + extra));
const NEW = 'OrderDao orders = new OrderDao(connection);\n';
const NUM = `static List<Integer> numbers(List<Order> orders) {
    return orders.stream().map(Order::number).toList();
}

`;
const IN = `List<Order> findByStatuses(List<String> statuses) {
    if (statuses.isEmpty()) return List.of(); // IN () to błąd składni w wielu bazach
    String marks = String.join(", ", Collections.nCopies(statuses.size(), "?"));
    return query(connection, SELECT + "WHERE status IN (" + marks + ") ORDER BY nr", MAPPER, statuses.toArray());
}`;
const COL = ['java.util.Collections'];
const Z = tab('zamowienia', 'nr INT PRIMARY KEY, status VARCHAR(10), kwota INT', [[1, 'nowe', 120], [2, 'wysłane', 80], [3, 'nowe', 40]]);
const LST = (sql, kol = 1) => `ResultSet row = connection.createStatement().executeQuery("${sql}");
List<Object> result = new ArrayList<>();
while (row.next()) result.add(row.getObject(${kol}));
System.out.println(result);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient może mieć zero, jedno albo sto zamówień. DAO oddaje wtedy listę. Zobaczysz, czemu ta lista nigdy nie powinna być `null`, gdzie ją filtrować i co zrobić, gdy robi się bardzo długa.' },
    { naglowek: 'List<T> jako typ zwracany dla wielu wyników', nowyNaglowek: 'Lista zawsze jest', tekst: 'Metoda, do której może pasować wiele wierszy, oddaje `List<Order>`. Nic nie pasuje? Oddaje pustą listę.\n\nDzięki temu wywołujący od razu może użyć pętli, `size()` i `isEmpty()`. Nie musi sprawdzać, czy lista w ogóle istnieje.' },
    { naglowek: 'Pusta lista jak pusty koszyk, nie brak koszyka', nowyNaglowek: 'Pusta skrzynka na listy', tekst: 'Otwierasz skrzynkę, a w niej nie ma listów. Skrzynka nadal jest: możesz zajrzeć, policzyć „zero” i pójść dalej. Gdyby zamiast skrzynki była dziura w ścianie, ręka trafiłaby w pustkę. Tak działa `null`.' },
    { naglowek: 'Pusta lista kontra null', nowyNaglowek: 'Pusta lista czy null', tekst: 'Te same trzy czynności, dwa różne skutki:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Nikt nie ma statusu „zwrot”',
      alt: 'Pusta lista pozwala na pętlę, size i isEmpty. null rzuca NullPointerException przy każdej z tych czynności.',
      tables: [{ name: 'wynik findByStatus("zwrot")', cols: ['czynność', 'pusta lista', 'null'], rows: [['for (Order o : wynik)', '0 obrotów', 'NullPointerException'], ['wynik.size()', '0', 'NullPointerException'], ['wynik.isEmpty()', 'true', 'NullPointerException']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '0,2': 'no', '1,2': 'no', '2,2': 'no' } }], note: 'Pustej listy nie trzeba sprawdzać osobno.' }] } },
    { naglowek: 'findByStatus — pusta lista zamiast null', nowyNaglowek: 'Praktyka: lista rośnie w pętli', tekst: 'Lista powstaje przed pętlą, więc bez wierszy zostaje po prostu pusta:', kod: `List<Order> findByStatus(String status) {
    List<Order> result = new ArrayList<>();
    String sql = "SELECT nr, status, kwota FROM zamowienia WHERE status = ? ORDER BY nr";
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        statement.setString(1, status);
        try (ResultSet row = statement.executeQuery()) {
            while (row.next()) result.add(mapRow(row));
        }
        return result;
    } catch (SQLException e) {
        throw new DataException("Nie odczytano zamówień", e);   // awaria to nie pusta lista
    }
}` },
    { naglowek: 'findAll i niemodyfikowalna kopia wyniku', nowyNaglowek: 'Praktyka: wiele wartości naraz', tekst: 'Znak `?` zastępuje jedną wartość. Dla listy potrzeba tylu znaków, ile wartości:', kod: `List<Order> findByStatuses(List<String> statuses) {
    if (statuses.isEmpty()) return List.of();                                   // IN () to często błąd
    String marks = String.join(", ", Collections.nCopies(statuses.size(), "?")); // "?, ?, ?"
    return query(connection, SELECT + "WHERE status IN (" + marks + ") ORDER BY nr",
            MAPPER, statuses.toArray());
}` },
    { naglowek: 'Bezpieczne użycie wyniku bez sprawdzania null', nowyNaglowek: 'Gdzie filtrować', tekst: 'Baza oddaje tylko to, o co pytasz. Lista z `findAll()` przywozi wszystko:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: '100 000 zamówień, 300 nowych',
      alt: 'Warunek WHERE przywozi 300 wierszy. findAll z filtrem w Javie przywozi 100 000 wierszy, a zostawia te same 300.',
      tables: [{ name: 'chcesz zobaczyć nowe', cols: ['sposób', 'jedzie przez sieć', 'zostaje'], rows: [['WHERE status = ?', '300 wierszy', '300'], ['findAll() i filter w Javie', '100 000 wierszy', '300']], cell: { '0,1': 'ok', '1,1': 'no' } }], note: 'W Javie filtruj to, co i tak masz już w pamięci.' }] } },
    { naglowek: 'Filtrowanie w SQL, COUNT(*) i dynamiczne WHERE IN (...)', nowyNaglowek: 'Lista to zdjęcie', tekst: 'Lista pokazuje stan z chwili odczytu. Nowe zamówienie w bazie nie pojawi się w niej samo. Usunięcie elementu z listy nie usuwa wiersza z tabeli.\n\nGdy listę oddajesz dalej, `List.copyOf(result)` zablokuje przypadkowe zmiany.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Strona z tabelą: 20 wierszy i przycisk „dalej”.\n- API: `GET /zamowienia?status=nowe` oddaje `[]`, gdy nic nie pasuje.\n- Raport: `GROUP BY` w bazie zamiast liczenia w Javie.\n- Spring Data: `List<Order> findByStatus(Status status)`.' },
    { naglowek: 'Pułapka: zwrócenie null z metody zwracającej listę', nowyNaglowek: 'Pułapki', tekst: '- `null` zamiast pustej listy.\n- Brak `ORDER BY`: kolejność zmienia się bez ostrzeżenia.\n- `findAll()` na tabeli, która rośnie.\n- `JOIN` z drugą tabelą: jeden klient pojawia się trzy razy.\n- Pusta lista w `catch`: awaria udaje brak danych.\n- `list.remove(…)` w środku pętli `for`: `ConcurrentModificationException`.' },
    { naglowek: 'Zwrócenie null zamiast pustej listy', nowyNaglowek: 'Źle: null i brak granicy', tekst: 'Pierwszy klient bez zamówień zobaczy błąd:', kod: `List<Order> findByStatus(String status) throws SQLException {
    …
    if (!row.next()) return null;                 // a wywołujący robi od razu for (…)
    …
}

List<Order> fresh = orders.findAll().stream()     // 100 000 wierszy przez sieć
        .filter(order -> order.status().equals("nowe")).toList();` },
    { naglowek: 'Poprawka: zawsze inicjalizuj listę na starcie metody', nowyNaglowek: 'Dobrze: pusta lista, warunek i granica', tekst: 'Zawsze lista, zawsze ta sama kolejność i najwyżej tyle, ile trzeba:', kod: `List<Order> findByStatus(String status, int limit) {
    return query(connection,
            "SELECT nr, status, kwota FROM zamowienia WHERE status = ? ORDER BY nr LIMIT ?",
            MAPPER, status, limit);
}` },
    { naglowek: 'Kiedy List, kiedy Optional, kiedy filtrować gdzie', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Najwyżej jeden wynik: `Optional`.\n- Wiele wyników: `List`, może być pusta.\n- Tylko liczba lub suma: `COUNT`, `SUM`.\n- Miliony wierszy do pliku: czytaj po jednym, bez listy.\n- Mały słownik, np. kraje: `findAll()` jest w porządku.' },
    { naglowek: 'Podsumowanie', tekst: 'Metoda dla wielu wyników oddaje listę, a przy braku wyników pustą. Dodaj `ORDER BY` i granicę. Filtruj, licz i sumuj w bazie. Pamiętaj, że lista to zdjęcie z chwili odczytu, a pusta lista po awarii to kłamstwo.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz findAll dla zamówień i wypisz każde w osobnej linii.', hint: 'Lista rekordów i pętla for.', solution: M(OSQL, NEW + `for (Order order : orders.findAll()) System.out.println(order);`, OD()) },
    2: { prompt: 'Dodaj findByStatus. Sprawdź dwa stany.', hint: 'WHERE status = ? ORDER BY nr.', solution: M(OSQL, NEW + `System.out.println(numbers(orders.findByStatus("nowe")) + " " + numbers(orders.findByStatus("wysłane"))); // [1, 3, 5] [2]`, OD() + NUM) },
    3: { prompt: 'Zapytaj o stan, którego nikt nie ma. Sprawdź, że wynik nie jest null.', hint: 'Pętla po wierszach nie wykona się ani razu.', solution: M(OSQL, NEW + `List<Order> none = orders.findByStatus("zwrot");
System.out.println("null? " + (none == null) + ", pusta? " + none.isEmpty() + ", rozmiar " + none.size());`, OD()) },
    4: { prompt: 'Przejdź pętlą po pustej liście. Porównaj z null.', hint: 'Złap NullPointerException dla drugiego.', solution: M(OSQL, NEW + `int turns = 0;
for (Order order : orders.findByStatus("zwrot")) turns++;
System.out.println("pusta lista: obrotów " + turns);
List<Order> missing = null; // tak działałoby DAO oddające null
try {
    for (Order order : missing) turns++;
} catch (NullPointerException e) {
    System.out.println("null: NullPointerException");
}`, OD()) },
    5: { prompt: 'Zapytaj pustą tabelę o wszystko i pokaż miły komunikat.', hint: 'isEmpty() i dwie treści.', solution: M(EMPTY, `System.out.println(show(new OrderDao(connection).findAll()));
System.out.println(show(List.of(new Order(1, "nowe", 20))));`, OD() + `static String show(List<Order> orders) {
    return orders.isEmpty() ? "Nie masz jeszcze zamówień" : "Zamówień: " + orders.size();
}

`) },
    6: { prompt: 'Znajdź produkty z działu, posortowane po cenie i nazwie.', hint: 'ORDER BY cena, nazwa.', solution: M("CREATE TABLE produkty (nazwa VARCHAR(10), dzial VARCHAR(10), cena INT); INSERT INTO produkty VALUES ('talerz', 'kuchnia', 30), ('kubek', 'kuchnia', 20), ('mydło', 'łazienka', 8), ('miska', 'kuchnia', 20);", `System.out.println(findByDepartment(connection, "kuchnia")); // kubek i miska kosztują tyle samo, więc decyduje nazwa
System.out.println(findByDepartment(connection, "ogród"));`, QUERY + `static List<String> findByDepartment(Connection connection, String department) {
    return query(connection, "SELECT nazwa, cena FROM produkty WHERE dzial = ? ORDER BY cena, nazwa", row -> row.getString("nazwa") + " " + row.getInt("cena"), department);
}

`) },
    7: { prompt: 'Zrób raport liczby zamówień w każdym stanie. Raz trzema zapytaniami, raz jednym.', hint: 'GROUP BY status. Który sposób pominie stan bez zamówień?', solution: M(OSQL, NEW + `for (String status : List.of("nowe", "wysłane", "zwrot")) System.out.println(status + ": " + orders.findByStatus(status).size());
System.out.println(query(connection, "SELECT status, COUNT(*) AS ile FROM zamowienia GROUP BY status ORDER BY status", row -> row.getString("status") + " " + row.getInt("ile")));
// GROUP BY nie pokaże „zwrot 0”: takiego stanu nie ma w żadnym wierszu`, OD()) },
    8: { prompt: 'Wypisz listę z numerem porządkowym od 1.', hint: 'Pętla po indeksie albo licznik.', solution: M(OSQL, NEW + `List<Order> fresh = orders.findByStatus("nowe");
for (int i = 0; i < fresh.size(); i++) System.out.println((i + 1) + ". zamówienie " + fresh.get(i).number());`, OD()) },
    9: { prompt: 'Sprawdź, że stany razem dają całość: suma rozmiarów list równa się findAll().size().', hint: 'Weź stany z samych danych.', solution: M(OSQL, NEW + `int sum = 0;
for (String status : query(connection, "SELECT DISTINCT status FROM zamowienia", row -> row.getString(1))) sum += orders.findByStatus(status).size();
System.out.println(sum + " z " + orders.findAll().size()); // 5 z 5; wiersze ze status = NULL by tu zginęły`, OD()) },
    10: { prompt: 'Napisz metodę, która wypisuje listę i nie sprawdza null. Czemu może?', hint: 'Umowa DAO obiecuje listę.', solution: M(OSQL, NEW + `System.out.println(line(orders.findByStatus("nowe")));
System.out.println(line(orders.findByStatus("zwrot")));`, OD() + `static String line(List<Order> orders) {
    return orders.stream().map(order -> "nr " + order.number()).collect(Collectors.joining(", ", "[", "]")); // pusta lista da []
}

`, ['java.util.stream.Collectors']) },
    11: { prompt: 'Pokaż najnowsze najpierw i tylko dwa.', hint: 'ORDER BY nr DESC LIMIT ?.', solution: M(OSQL, NEW + `System.out.println(numbers(orders.findNewest(2))); // [5, 4]`, OD(`List<Order> findNewest(int limit) {
    return query(connection, SELECT + "ORDER BY nr DESC LIMIT ?", MAPPER, limit);
}`) + NUM) },
    12: { prompt: 'Policz nowe zamówienia listą i przez COUNT. Zapisz, ile wierszy przywiózł każdy sposób.', hint: 'COUNT zawsze oddaje jeden wiersz.', solution: M(OSQL, NEW + `int size = orders.findByStatus("nowe").size();
long count = number(connection, "SELECT COUNT(*) FROM zamowienia WHERE status = ?", "nowe");
System.out.println("lista: " + size + " (wierszy " + size + "), COUNT: " + count + " (wierszy 1)");`, OD()) },
    13: { prompt: 'Porównaj filtr w bazie z filtrem w Javie. Wynik ma być ten sam.', hint: 'equals na dwóch listach rekordów.', solution: M(OSQL, NEW + `List<Order> all = orders.findAll();
List<Order> inJava = all.stream().filter(order -> order.status().equals("nowe")).toList();
List<Order> inDatabase = orders.findByStatus("nowe");
System.out.println("takie same: " + inJava.equals(inDatabase) + ", przywiezione " + all.size() + " i " + inDatabase.size());`, OD()) },
    14: { prompt: 'Szukaj po liście stanów. Obsłuż pustą listę i stan z apostrofem.', hint: 'Tyle znaków ?, ile wartości.', solution: M(OSQL, NEW + `System.out.println(numbers(orders.findByStatuses(List.of("nowe", "wysłane")))); // [1, 2, 3, 5]
System.out.println(numbers(orders.findByStatuses(List.of())));
System.out.println(numbers(orders.findByStatuses(List.of("' OR 1=1 --")))); // [] : to zwykły tekst, a nie SQL`, OD(IN) + NUM, COL) },
    15: { prompt: 'Zsumuj kwoty listy w Javie i w bazie. Co wyjdzie dla pustej?', hint: 'sum() daje 0, a SUM w SQL daje NULL.', solution: M(OSQL, NEW + `for (String status : List.of("nowe", "zwrot")) {
    int inJava = orders.findByStatus(status).stream().mapToInt(Order::amount).sum();
    long inDatabase = number(connection, "SELECT COALESCE(SUM(kwota), 0) FROM zamowienia WHERE status = ?", status);
    System.out.println(status + ": " + inJava + " " + inDatabase); // 235 235, 0 0
}`, OD()) },
    16: { prompt: 'Dodaj obok siebie findByNumber i findByStatus. Uzasadnij typy.', hint: 'Numer jest kluczem, a stan nie.', solution: M(OSQL, NEW + `Optional<Order> one = orders.findByNumber(4);
List<Order> many = orders.findByStatus("opłacone");
System.out.println(one.map(Order::status).orElse("brak") + " " + many.size());
// klucz: najwyżej jeden wiersz, więc Optional. Stan: dowolnie wiele, więc List, choć dziś jest jeden`, OD(`Optional<Order> findByNumber(int number) {
    return query(connection, SELECT + "WHERE nr = ?", MAPPER, number).stream().findFirst();
}`)) },
    17: { prompt: 'Podziel 25 zamówień na strony po 10. Sprawdź ostatnią i nieistniejącą stronę.', hint: 'LIMIT ? OFFSET ?.', solution: M(EMPTY + " INSERT INTO zamowienia SELECT x, 'nowe', x FROM SYSTEM_RANGE(1, 25);", NEW + `for (int page = 0; page <= 3; page++) {
    List<Integer> found = numbers(orders.findPage(page, 10));
    System.out.println("strona " + page + ": " + (found.isEmpty() ? "pusto" : found.getFirst() + "–" + found.getLast()));
}`, OD(`List<Order> findPage(int page, int size) {
    return query(connection, SELECT + "ORDER BY nr LIMIT ? OFFSET ?", MAPPER, size, page * size);
}`) + NUM) },
    18: { prompt: 'Posortuj wynik w Javie po kwocie. Czemu sort() na liście z List.copyOf się nie uda?', hint: 'Zrób nową listę przez stream().sorted().', solution: M(OSQL, NEW + `List<Order> fixed = List.copyOf(orders.findAll());
try {
    fixed.sort(Comparator.comparingInt(Order::amount));
} catch (UnsupportedOperationException e) {
    System.out.println("tej listy nie da się zmienić");
}
System.out.println(numbers(fixed.stream().sorted(Comparator.comparingInt(Order::amount).reversed()).toList())); // [4, 1, 2, 5, 3]`, OD() + NUM, ['java.util.Comparator']) },
    19: { prompt: 'Pogrupuj listę po stanie i wypisz liczbę w każdej grupie.', hint: 'groupingBy z TreeMap, żeby kolejność była stała.', solution: M(OSQL, NEW + `Map<String, List<Order>> byStatus = orders.findAll().stream().collect(Collectors.groupingBy(Order::status, TreeMap::new, Collectors.toList()));
byStatus.forEach((status, list) -> System.out.println(status + ": " + numbers(list)));`, OD() + NUM, ['java.util.stream.Collectors']) },
    20: { prompt: 'Zrób raport dla trzech podanych stanów jednym zapytaniem, także z zerami.', hint: 'Zacznij od mapy z zerami, a potem dołóż wynik GROUP BY.', solution: M(OSQL, `Map<String, Integer> report = new LinkedHashMap<>();
for (String status : List.of("nowe", "opłacone", "zwrot")) report.put(status, 0);
query(connection, "SELECT status, COUNT(*) AS ile FROM zamowienia GROUP BY status", row -> Map.entry(row.getString("status"), row.getInt("ile")))
        .forEach(entry -> report.computeIfPresent(entry.getKey(), (status, zero) -> entry.getValue()));
System.out.println(report); // {nowe=3, opłacone=1, zwrot=0}`, QUERY) },
    21: { prompt: 'Policz średnią kwotę nowych zamówień strumieniem. Co dla pustej listy?', hint: 'average() oddaje OptionalDouble.', solution: M(OSQL, NEW + `for (String status : List.of("nowe", "zwrot")) {
    var average = orders.findByStatus(status).stream().mapToInt(Order::amount).average();
    System.out.println(status + ": " + (average.isPresent() ? String.format(Locale.ROOT, "%.2f", average.getAsDouble()) : "brak danych"));
}`, OD(), ['java.util.Locale']) },
    22: { prompt: 'Napisz sprawdzenie, że żadna metoda listowa nie oddaje null na pustej tabeli.', hint: 'Lista nazwanych wywołań.', solution: M(EMPTY, NEW + `Map<String, Supplier<List<Order>>> methods = new LinkedHashMap<>();
methods.put("findAll", orders::findAll);
methods.put("findByStatus", () -> orders.findByStatus("nowe"));
methods.put("findByStatuses", () -> orders.findByStatuses(List.of()));
methods.forEach((name, call) -> {
    List<Order> result = call.get();
    System.out.println(name + ": " + (result != null && result.isEmpty() ? "OK" : "BŁĄD"));
});`, OD(IN), ['java.util.function.Supplier', ...COL]) },
    23: { prompt: 'Przejdź po 20 000 wierszy bez budowania listy i policz sumę.', hint: 'Metoda z Consumer zamiast List.', solution: M("CREATE TABLE liczby (n INT); INSERT INTO liczby SELECT x FROM SYSTEM_RANGE(1, 20000);", `long[] sum = {0};
int rows = forEach(connection, "SELECT n FROM liczby", row -> sum[0] += row.getInt(1));
System.out.println("wierszy " + rows + ", suma " + sum[0]); // 200010000, a w pamięci jeden wiersz naraz`, DB + `interface RowAction {
    void accept(ResultSet row) throws SQLException;
}

static int forEach(Connection connection, String sql, RowAction action) {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        statement.setFetchSize(500); // porcja ze sterownika; PostgreSQL wymaga też wyłączonego autocommit
        try (ResultSet row = statement.executeQuery()) {
            int count = 0;
            while (row.next()) {
                action.accept(row);
                count++;
            }
            return count;
        }
    } catch (SQLException e) {
        throw new DataException("Błąd odczytu", e);
    }
}

`) },
    24: { prompt: 'Znajdź klientów, którzy coś kupili. Porównaj JOIN z EXISTS i liczbę wierszy.', hint: 'JOIN powtórzy klienta przy każdym zamówieniu.', solution: M("CREATE TABLE klienci (id INT, imie VARCHAR(10)); CREATE TABLE zamowienia (nr INT, klient INT); INSERT INTO klienci VALUES (1, 'Anna'), (2, 'Olek'), (3, 'Ewa'); INSERT INTO zamowienia VALUES (10, 1), (11, 1), (12, 2);", `for (String sql : List.of(
        "SELECT k.imie FROM klienci k JOIN zamowienia z ON z.klient = k.id ORDER BY k.id",
        "SELECT k.imie FROM klienci k WHERE EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient = k.id) ORDER BY k.id")) {
    System.out.println(query(connection, sql, row -> row.getString("imie"))); // [Anna, Anna, Olek], potem [Anna, Olek]
}`, QUERY) },
    25: { prompt: 'Oddaj listę tylko do odczytu i sprawdź, co się stanie przy próbie dodania.', hint: 'List.copyOf.', solution: M(OSQL, NEW + `List<Order> snapshot = List.copyOf(orders.findAll());
try {
    snapshot.add(new Order(9, "nowe", 1));
} catch (UnsupportedOperationException e) {
    System.out.println("nie da się dodać, rozmiar " + snapshot.size());
}
run(connection, "DELETE FROM zamowienia WHERE nr = 1");
System.out.println("lista " + snapshot.size() + ", baza " + orders.findAll().size()); // 5 i 4: lista to zdjęcie`, OD()) },
    26: { prompt: 'Zmień stan wszystkich nowych na „w toku”. Raz w pętli, raz jednym UPDATE.', hint: 'Policz polecenia.', solution: M(OSQL, NEW + `int commands = 0;
for (Order order : orders.findByStatus("nowe")) {
    run(connection, "UPDATE zamowienia SET status = 'w toku' WHERE nr = ? AND status = 'nowe'", order.number()); // stan mógł się zmienić
    commands++;
}
System.out.println("w pętli: 1 odczyt i zapisów " + commands);
run(connection, "UPDATE zamowienia SET status = 'nowe' WHERE status = 'w toku'");
System.out.println("jednym poleceniem zmienionych " + run(connection, "UPDATE zamowienia SET status = 'w toku' WHERE status = 'nowe'"));`, OD()) },
    27: { prompt: 'Zapamiętaj listę stanów na chwilę i wyczyść ją po zmianie.', hint: 'Pole z listą, null znaczy „nie wczytano”.', solution: M("CREATE TABLE stany (nazwa VARCHAR(10)); INSERT INTO stany VALUES ('nowe'), ('wysłane');", `StatusCache cache = new StatusCache(connection);
for (int i = 0; i < 5; i++) cache.all();
System.out.println("pięć pytań, odczytów " + cache.reads);
cache.add("zwrot");
System.out.println(cache.all() + ", odczytów " + cache.reads);`, QUERY + `static class StatusCache {
    private final Connection connection;
    private List<String> statuses;
    int reads;

    StatusCache(Connection connection) {
        this.connection = connection;
    }

    List<String> all() {
        if (statuses == null) {
            reads++;
            statuses = List.copyOf(query(connection, "SELECT nazwa FROM stany ORDER BY nazwa", row -> row.getString(1)));
        }
        return statuses;
    }

    void add(String name) {
        run(connection, "INSERT INTO stany VALUES (?)", name);
        statuses = null; // następny odczyt pójdzie do bazy
    }
}

`) },
    28: { prompt: 'Usuń elementy z listy podczas przechodzenia: pokaż błąd i dwa poprawne sposoby.', hint: 'removeIf albo nowa lista z filter.', solution: A('', `List<Integer> numbers = new ArrayList<>(List.of(1, 2, 3, 4));
try {
    for (Integer number : numbers) if (number % 2 == 0) numbers.remove(number);
} catch (ConcurrentModificationException e) {
    System.out.println("nie zmieniaj listy, po której idziesz");
}
List<Integer> copy = new ArrayList<>(List.of(1, 2, 3, 4));
copy.removeIf(number -> number % 2 == 0);
System.out.println(copy + " " + Stream.of(1, 2, 3, 4).filter(number -> number % 2 != 0).toList());
// żaden ze sposobów nie usuwa wierszy w bazie`, 'Exception', ['java.util.ConcurrentModificationException', 'java.util.stream.Stream']) },
    29: { prompt: 'Znajdź zamówienia z nieznanym lub pustym stanem. Zbadaj, czemu NOT IN pominie NULL.', hint: 'Porównanie z NULL nie daje prawdy.', solution: M("CREATE TABLE zamowienia (nr INT, status VARCHAR(10), kwota INT); INSERT INTO zamowienia VALUES (1, 'nowe', 1), (2, '', 1), (3, NULL, 1), (4, 'wyslanee', 1);", `String known = "('nowe', 'wysłane', 'opłacone')";
System.out.println(query(connection, "SELECT nr FROM zamowienia WHERE status NOT IN " + known + " ORDER BY nr", row -> row.getInt(1)));                    // [2, 4]
System.out.println(query(connection, "SELECT nr FROM zamowienia WHERE status IS NULL OR status NOT IN " + known + " ORDER BY nr", row -> row.getInt(1))); // [2, 3, 4]`, QUERY) },
    30: { prompt: 'Złóż moduł raportów: lista po stanach, strona z informacją „czy jest dalej”, podsumowanie z zerami i eksport bez listy.', hint: 'Połącz zadania 14, 17, 20 i 23. Weź o jeden wiersz więcej, by wiedzieć, czy jest dalej.', solution: M(OSQL, NEW + `System.out.println("do wysłania: " + numbers(orders.findByStatuses(List.of("nowe", "opłacone"))));
for (int page = 0; page < 3; page++) {
    Page<Order> found = orders.findPage(page, 2);
    System.out.println("strona " + page + ": " + numbers(found.items()) + (found.hasNext() ? " dalej ->" : " koniec"));
}
System.out.println(orders.countByStatus(List.of("nowe", "wysłane", "zwrot")));
StringBuilder csv = new StringBuilder("nr;kwota");
orders.forEach(order -> csv.append(" | ").append(order.number()).append(';').append(order.amount()));
System.out.println(csv);`, OD(IN + `

Page<Order> findPage(int page, int size) {
    List<Order> rows = query(connection, SELECT + "ORDER BY nr LIMIT ? OFFSET ?", MAPPER, size + 1, page * size); // jeden na zapas
    boolean hasNext = rows.size() > size;
    return new Page<>(List.copyOf(hasNext ? rows.subList(0, size) : rows), hasNext);
}

Map<String, Integer> countByStatus(List<String> statuses) {
    Map<String, Integer> result = new LinkedHashMap<>();
    for (String status : statuses) result.put(status, 0);
    query(connection, "SELECT status, COUNT(*) AS ile FROM zamowienia GROUP BY status", row -> Map.entry(row.getString("status"), row.getInt("ile")))
            .forEach(entry -> result.computeIfPresent(entry.getKey(), (status, zero) -> entry.getValue()));
    return result;
}

void forEach(Consumer<Order> action) { // wiersz po wierszu, bez listy
    try (PreparedStatement statement = connection.prepareStatement(SELECT + "ORDER BY nr"); ResultSet row = statement.executeQuery()) {
        while (row.next()) action.accept(MAPPER.map(row));
    } catch (SQLException e) {
        throw new DataException("Błąd eksportu", e);
    }
}`) + `record Page<T>(List<T> items, boolean hasNext) {
}

` + NUM, ['java.util.function.Consumer', ...COL]) },
  },
  quiz: {
    1: Q('C', 'Klient nie ma zamówień. Co powinno oddać findByCustomer(id)?', ['null, żeby było widać, że nic nie ma', 'Listę z jednym pustym zamówieniem', 'Pustą listę', 'Wyjątek „brak zamówień”'], 'Pętla, size() i isEmpty() działają wtedy od razu. Brak zamówień to zwykła sytuacja, a nie awaria.'),
    2: J('A', 'Co wypisze:', ['0', 'null', '1', 'Błąd'], 'Nikt nie pasuje, więc pętla nie dodała niczego. Lista istnieje i ma rozmiar 0.', `ResultSet row = connection.createStatement().executeQuery("SELECT nr FROM zamowienia WHERE status = 'zwrot'");
List<Integer> result = new ArrayList<>();
while (row.next()) result.add(row.getInt(1));
System.out.println(result.size());`, [Z]),
    3: J('D', 'DAO oddało null. Co się stanie?', ['Pętla wykona się zero razy', 'Wypisze koniec', 'Wypisze null', 'NullPointerException'], 'Pętla for potrzebuje listy, po której może przejść. Z pustą listą wypisałaby „koniec”.', `List<Integer> orders = null;
for (Integer order : orders) System.out.println(order);
System.out.println("koniec");`, [], { ocz: 'BLAD NullPointerException' }),
    4: J('B', 'Co wypisze:', ['[1, 2, 3]', '[1, 3]', '[3, 1]', '[2]'], 'WHERE zostawiło dwa nowe zamówienia, a ORDER BY ustawiło je według numeru.', LST("SELECT nr FROM zamowienia WHERE status = 'nowe' ORDER BY nr"), [Z]),
    5: J('C', 'Co wypisze:', ['[1, 2, 3]', '[1, 3]', '[3, 2]', '[2, 3]'], 'DESC zaczyna od największego numeru, a LIMIT 2 kończy po dwóch wierszach.', LST('SELECT nr FROM zamowienia ORDER BY nr DESC LIMIT 2'), [Z]),
    6: J('A', 'Co wypisze:', ['[]', 'null', '[1, 2, 3]', 'Błąd'], 'OFFSET 10 pomija więcej wierszy, niż jest w tabeli. Strona poza końcem to pusta lista, a nie wyjątek.', LST('SELECT nr FROM zamowienia ORDER BY nr LIMIT 2 OFFSET 10'), [Z]),
    7: J('D', 'Co się stanie?', ['Lista będzie miała 2 elementy', 'Wypisze 3', 'Wypisze 2', 'UnsupportedOperationException'], 'List.copyOf() daje listę tylko do odczytu. Chcesz zmieniać? Zrób new ArrayList<>(lista).', `List<Integer> orders = List.copyOf(List.of(1, 2, 3));
orders.remove(0);
System.out.println(orders.size());`, [], { ocz: 'BLAD UnsupportedOperationException' }),
    8: J('B', 'Co wypisze:', ['2 2', '3 2', '3 3', '2 3'], 'Lista powstała przed usunięciem i sama się nie zmieni. Aktualny stan pokaże dopiero nowe zapytanie.', `ResultSet row = connection.createStatement().executeQuery("SELECT nr FROM zamowienia");
List<Integer> list = new ArrayList<>();
while (row.next()) list.add(row.getInt(1));
connection.createStatement().executeUpdate("DELETE FROM zamowienia WHERE nr = 1");
ResultSet count = connection.createStatement().executeQuery("SELECT COUNT(*) FROM zamowienia");
count.next();
System.out.println(list.size() + " " + count.getInt(1));`, [Z]),
    9: J('C', 'Anna ma dwa zamówienia. Co wypisze:', ['[Anna, Olek]', '[Olek, Anna]', '[Anna, Anna, Olek]', 'Błąd'], 'JOIN daje wiersz na każdą parę klient i zamówienie. Do pytania „kto kupił” lepsze jest EXISTS.', `ResultSet row = connection.createStatement().executeQuery("SELECT k.imie FROM klienci k JOIN zamowienia z ON z.klient = k.id ORDER BY k.id");
List<String> names = new ArrayList<>();
while (row.next()) names.add(row.getString(1));
System.out.println(names);`, [tab('klienci', 'id INT, imie VARCHAR(10)', [[1, 'Anna'], [2, 'Olek']]), tab('zamowienia', 'nr INT, klient INT', [[10, 1], [11, 1], [12, 2]])]),
    10: J('D', 'Jeden stan jest pusty. Co wypisze:', ['[2, 3]', '[3]', '[2]', '[]'], 'Dla NULL wynik NOT IN jest nieznany, więc wiersz 2 odpada, a wiersze 1 i 3 są na liście znanych. Dopisz OR status IS NULL.', LST("SELECT nr FROM stany WHERE status NOT IN ('nowe', 'wysłane')"), [tab('stany', 'nr INT, status VARCHAR(10)', [[1, 'nowe'], [2, null], [3, 'wysłane']])]),
    11: J('A', 'Co wypisze:', ['?, ?, ?', '???', '3', 'nowe, wysłane, zwrot'], 'Trzy wartości, więc trzy znaki. Same wartości wstawiasz potem przez setString, a nie do tekstu.', `List<String> statuses = List.of("nowe", "wysłane", "zwrot");
System.out.println(String.join(", ", Collections.nCopies(statuses.size(), "?")));`),
    12: J('B', 'Jeden znak ? i cała lista jako tekst. Co wypisze:', ['[1, 2, 3]', '[]', '[1, 3]', 'Błąd'], 'Baza szukała jednego stanu o nazwie „nowe, wysłane”. Każda wartość potrzebuje własnego znaku ?.', `PreparedStatement statement = connection.prepareStatement("SELECT nr FROM zamowienia WHERE status IN (?)");
statement.setString(1, "nowe, wysłane");
ResultSet row = statement.executeQuery();
List<Integer> result = new ArrayList<>();
while (row.next()) result.add(row.getInt(1));
System.out.println(result);`, [Z]),
    13: J('C', 'Co się stanie?', ['Wypisze [1, 3]', 'Wypisze [1, 2, 3]', 'ConcurrentModificationException', 'Wypisze []'], 'Pętla zauważyła, że ktoś zmienił listę w trakcie. Użyj removeIf albo zbuduj nową listę.', `List<Integer> numbers = new ArrayList<>(List.of(2, 1, 3));
for (Integer number : numbers) {
    if (number == 2) numbers.remove(number);
}
System.out.println(numbers);`, [], { ocz: 'BLAD ConcurrentModificationException' }),
    14: J('D', 'Lista jest pusta. Co wypisze:', ['null', 'Błąd', 'NaN', '0'], 'sum() na pustym strumieniu to 0. SUM w bazie dałoby NULL, dlatego tam dodajesz COALESCE.', `List<Integer> amounts = List.of();
System.out.println(amounts.stream().mapToInt(Integer::intValue).sum());`),
    15: J('A', 'Co wypisze:', ['OptionalDouble.empty', '0.0', 'NaN', 'Błąd'], 'Średniej z niczego nie ma, więc wynik jest pusty. Zero mogłoby oznaczać prawdziwą, bardzo niską średnią.', `List<Integer> amounts = List.of();
System.out.println(amounts.stream().mapToInt(Integer::intValue).average());`),
    16: Q('B', 'Tabela ma 100 000 zamówień, a Ty potrzebujesz 300 nowych. Co jest lepsze?', ['findAll() i filter w Javie, bo kod jest krótszy', 'WHERE status = ? w zapytaniu', 'Pobranie wszystkich do pliku i szukanie w nim', '100 000 razy findById()'], 'Baza oddaje tylko pasujące, a z indeksem nie musi nawet czytać reszty.'),
    17: Q('D', 'Lista krajów: 200 wierszy, prawie się nie zmienia. Czy findAll() jest zły?', ['Tak, findAll() jest zawsze zakazane', 'Tak, bo kraje trzeba pobierać pojedynczo', 'Nie, ale trzeba je usuwać po każdym odczycie', 'Nie, a wynik można nawet zapamiętać na dłużej'], 'Kłopotem jest tabela, która rośnie. Mały słownik spokojnie zmieści się w pamięci.'),
    18: Q('C', 'Zapytanie bez ORDER BY na małej tabeli oddaje wiersze po kolei. Czy można na tym polegać?', ['Tak, baza zawsze pamięta kolejność dodania', 'Tak, jeśli tabela ma klucz główny', 'Nie, kolejność może się zmienić w każdej chwili', 'Tak, ale tylko przy mniej niż 1000 wierszy'], 'Wystarczy UPDATE, nowy indeks albo większa tabela. Napisz ORDER BY, jeśli kolejność ma znaczenie.'),
    19: Q('A', 'Stronicowanie po dacie: wiersz ze strony 1 pojawia się też na 2. Co sprawdzić?', ['Czy przy tej samej dacie jest drugi warunek, np. id', 'Czy strona ma dobry rozmiar czcionki', 'Czy OFFSET jest większy od LIMIT i dzieli się przez niego', 'Czy tabela ma polską nazwę'], 'Przy remisie baza może za każdym razem ustawić wiersze inaczej. ORDER BY data, id usuwa wątpliwość.'),
    20: Q('B', 'Do warunku IN trafia pusta lista. Co ma zrobić metoda?', ['Wysłać WHERE status IN () do bazy', 'Od razu oddać pustą listę', 'Pominąć warunek i oddać wszystkie wiersze', 'Rzucić NullPointerException'], 'Nic nie wybrano, więc nic nie pasuje. Pominięcie warunku pokazałoby całą tabelę, czyli dużo za dużo.'),
    21: Q('D', 'Ktoś buduje: "IN (\'" + String.join("\',\'", statuses) + "\')". Co grozi?', ['Lista będzie posortowana odwrotnie', 'Baza przyjmie najwyżej dwa stany, a resztę po cichu pominie', 'Zapytanie będzie działać tylko w H2', 'Wartość z apostrofem zmieni zapytanie: SQL Injection'], 'Sklejaj tylko znaki zapytania, a wartości podawaj przez set….'),
    22: Q('C', 'IN z 20 000 numerów. Co się może stać?', ['Baza sama podzieli je na strony', 'Nic, IN nie ma żadnych granic, bo to jedno zapytanie', 'Bazy i sterowniki mają limit parametrów, dziel na porcje', 'Numery zostaną zaokrąglone'], 'Np. PostgreSQL ma w protokole limit 65 535 parametrów, a Oracle długo pozwalał na 1000 w jednej liście. Przy dużych listach pomaga tabela tymczasowa.'),
    23: Q('A', 'Usunąłeś zamówienie z listy: orders.remove(0). Co z tabelą?', ['Bez zmian, trzeba wykonać DELETE', 'Wiersz znika przy najbliższym commit()', 'Wiersz dostaje status „usunięte”', 'Baza zgłosi różnicę przy następnym odczycie'], 'Lista to dane w pamięci Twojego programu. O bazie nic nie wie.'),
    24: Q('B', 'Lista z rana jest w pamięci do wieczora. Jaki problem?', ['Zniknie po godzinie', 'Pokazuje stary stan', 'Zablokuje tabelę dla innych', 'Zajmie połączenie z bazą'], 'Zapamiętuj tylko z czasem ważności albo czyść po zmianie.'),
    25: Q('D', 'catch (SQLException e) { return new ArrayList<>(); }. Dlaczego to złe?', ['ArrayList jest wolniejszy od List.of()', 'Pustej listy nie da się oddać z catch', 'Lista powinna mieć podany rozmiar', 'Awaria bazy wygląda jak „brak zamówień”'], 'Rzuć wyjątek. Pustą listę zostaw dla sytuacji, gdy naprawdę sprawdzono i nic nie ma.'),
    26: Q('C', 'GET /zamowienia?status=zwrot nic nie znalazł. Co odesłać?', ['404, bo nie ma żadnego zwrotu', '204 z nagłówkiem błędu', '200 i []', '500, bo lista jest pusta'], 'Pytanie było dobre. Klient przejdzie po pustej tablicy bez osobnej obsługi.'),
    27: Q('A', 'Strona pokazuje listę i „razem 12 345”. Skąd wziąć liczbę?', ['Z osobnego COUNT(*) z tym samym warunkiem', 'Z rozmiaru listy na stronie', 'Z największego numeru zamówienia', 'Z liczby stron pomnożonej przez dwa'], 'Lista ma tylko 20 wierszy strony. Warunek w obu zapytaniach musi być identyczny.'),
    28: Q('B', 'Liczenie wszystkiego jest wolne, a potrzebujesz tylko przycisku „dalej”. Jaki jest sposób?', ['Pokazywać przycisk zawsze, także na końcu', 'Pobrać o jeden wiersz więcej, niż pokazujesz', 'Pobierać całą tabelę i liczyć w Javie', 'Zgadywać na podstawie poprzedniego dnia'], '21. wiersz mówi, że jest dalej. Nie pokazujesz go, tylko sprawdzasz.'),
    29: Q('D', 'OFFSET 1 000 000 jest wolny. Dlaczego?', ['OFFSET sortuje tabelę milion razy', 'Milion nie mieści się w parametrze int', 'Baza wysyła pominięte wiersze do programu', 'Baza musi przejść po pominiętych wierszach'], 'Szybsze jest WHERE id > ostatni ORDER BY id LIMIT 20, czyli stronicowanie po kluczu.'),
    30: Q('C', 'findByLastName oddaje dziś zawsze jedną osobę. Jaki typ?', ['Optional, bo w praktyce wynik jest jeden', 'Sama osoba, bez opakowania', 'List, bo nazwisko może się powtórzyć', 'Map z jednym wpisem'], 'Liczy się to, na co pozwalają dane, a nie to, co w nich akurat jest.'),
    31: Q('A', 'Lista po findAll() i pętla z findCustomer(order.customerId()). Jak to się nazywa?', ['N+1: zapytanie na każdy element listy', 'Paczka poleceń', 'Stronicowanie po kluczu klienta', 'Miękki odczyt'], 'Weź klientów jednym zapytaniem z IN albo od razu przez JOIN.'),
    32: Q('B', 'Do listy potrzebujesz tylko numeru i nazwy z 30 kolumn. Co zrobić?', ['Pobrać wszystkie, bo zapytanie już istnieje', 'Osobne zapytanie i mały rekord', 'Pobrać je w 30 zapytaniach', 'Usunąć pozostałe 28 kolumn z tabeli'], 'Mniej danych jedzie przez sieć i mniej pól trzeba utrzymywać.'),
    33: Q('D', 'Dane do pliku: 5 milionów wierszy. Jak czytać?', ['findAll() i zapis całej listy naraz', 'findAll() dwa razy po połowie', 'Lista w polu static, żeby się nie zgubiła', 'Wiersz po wierszu, od razu do pliku'], 'W pamięci jest wtedy tylko mała porcja. Pamiętaj o fetchSize, a w PostgreSQL także o wyłączeniu autocommit.'),
    34: Q('C', 'Metoda oddaje Stream<Order> z otwartego ResultSet. Co musi zrobić wywołujący?', ['Nic, strumień zamyka się po pierwszym elemencie', 'Przejść po nim dwa razy', 'Zamknąć go, np. przez try (…)', 'Posortować go przed użyciem'], 'Inaczej wynik i połączenie zostaną zajęte. List jest prostsza, gdy danych jest mało.'),
    35: Q('A', 'Dwa zamówienia tego samego dnia i sortowanie tylko po dacie. Test raz przechodzi, raz nie. Co poprawić?', ['Dodać do ORDER BY numer zamówienia', 'Uruchamiać test dwa razy i brać lepszy wynik', 'Usunąć jedno zamówienie z danych testu', 'Porównywać tylko rozmiar listy'], 'Remis nie ma ustalonej kolejności. Dodatkowy warunek przyda się też użytkownikom.'),
    36: Q('B', 'Jak sprawdzić w teście całą listę?', ['assertTrue(list != null)', 'assertEquals(List.of(anna, olek), result)', 'System.out.println(result)', 'assertEquals(2, result.size()) i nic więcej'], 'Jedno porównanie sprawdza liczbę, kolejność i każde pole. Sam rozmiar nie zauważy złych osób.'),
    37: Q('D', 'W teście kolejność nie ma znaczenia. Co porównać?', ['Tylko pierwszy element', 'Teksty z toString() obu list', 'Rozmiary list', 'Zbiory albo listy posortowane tak samo'], 'Zbiór gubi powtórki, więc gdy są możliwe, lepiej posortować obie listy.'),
    38: Q('C', 'Jaki test wykryje, że metoda pomija WHERE?', ['Pusta tabela', 'Jeden pasujący wiersz w tabeli', 'Tabela z wierszami, które pasują, i takimi, które nie pasują', 'Dowolny, bo bez WHERE wynik zawsze będzie wyraźnie zły'], 'Przy samych pasujących lista wygląda dobrze nawet bez warunku.'),
    39: Q('A', 'Kiedy sortować w Javie, a nie w bazie?', ['Gdy masz już całą małą listę i zmieniasz tylko widok', 'Zawsze, bo Java sortuje dokładniej', 'Gdy pokazujesz jedną stronę z miliona wierszy', 'Gdy kolumna ma indeks'], 'Sortowanie jednej strony ustawi tylko te 20 wierszy, a nie całość.'),
    40: Q('B', 'Polskie imiona: Łukasz trafia po Zenonie. Co jest przyczyną?', ['Baza nie obsługuje liter spoza alfabetu angielskiego', 'Sortowanie według kodów znaków, a nie polskiego alfabetu', 'Brak indeksu na imieniu', 'Za krótka kolumna'], 'W bazie ustaw odpowiednie porównywanie (collation), a w Javie użyj Collator.getInstance(…).'),
    41: Q('D', 'List<Order> czy Order[] jako wynik DAO?', ['Tablica, bo jest szybsza i nie trzeba podawać jej rozmiaru', 'Obojętnie, i tak nikt nie czyta wyniku', 'Object, żeby pasowało do wszystkiego', 'List: ma wygodne metody i może być tylko do odczytu'], 'Do tego łatwo zmienić rodzaj listy w środku, a wywołujący nic nie zauważy.'),
    42: Q('C', 'Czemu typ wyniku to List, a nie ArrayList?', ['ArrayList nie da się oddać z metody', 'List zajmuje mniej pamięci niż ArrayList z tymi danymi', 'Możesz potem oddać inną listę bez zmian u innych', 'ArrayList nie działa w pętli for'], 'Wywołujący zna tylko umowę. Raz oddasz ArrayList, a raz List.copyOf().'),
    43: Q('A', 'Czy findAll() powinno mieć LIMIT?', ['Dla rosnącej tabeli tak, albo zastąp je stroną', 'Nie, LIMIT psuje kolejność', 'Tak, i koniecznie LIMIT 1', 'Nie, baza sama zatrzyma się po 1000'], 'Dziś 200 wierszy, za dwa lata 2 miliony. Ten sam kod nagle zabiera całą pamięć.'),
    44: Q('B', 'Uciąłeś wynik do 1000 wierszy. O czym trzeba pamiętać?', ['O niczym, nikt nie potrzebuje więcej', 'Powiedzieć, że to nie wszystko', 'Dodać drugi LIMIT', 'Usunąć resztę z bazy'], 'Suma policzona z uciętej listy będzie po cichu za mała.'),
    45: Q('D', 'DISTINCT usuwa powtórki po JOIN. Jaki jest minus?', ['DISTINCT działa tylko na liczbach', 'Gubi pierwszy wiersz', 'Zmienia dane w tabeli, bo usuwa z niej powtórzone wiersze', 'Baza najpierw tworzy powtórki, a potem je usuwa'], 'Gdy pytasz „kto ma choć jedno zamówienie”, EXISTS mówi to wprost i nie robi powtórek.'),
    46: Q('C', 'Raport miesięczny: 12 zapytań findByMonth(m) czy jedno?', ['12, bo każde jest krótsze', '365, po jednym na dzień', 'Jedno z GROUP BY miesiąc', 'Żadne, liczyć w arkuszu'], 'Baza policzy wszystkie grupy w jednym przejściu. Miesiące bez sprzedaży uzupełnij zerem w Javie.'),
    47: Q('A', 'GROUP BY status nie pokazuje „zwrot: 0”. Dlaczego?', ['Grupy powstają tylko z istniejących wierszy', 'Zero jest zawsze ukrywane przez JDBC', 'COUNT nie umie policzyć do zera', 'Brakuje ORDER BY'], 'Zacznij od pełnej listy stanów (mapa z zerami albo LEFT JOIN do słownika).'),
    48: Q('B', 'Dwie metody oddają listy: findByCustomer i findByCustomerAndStatus. Klient chce jeszcze datę i kwotę. Co dalej?', ['Metoda na każdą kombinację warunków', 'Jedna metoda z obiektem filtra', 'Tekst WHERE od użytkownika', 'findAll() i filtry w przeglądarce'], 'Cztery filtry to już 16 kombinacji. Składanie warunków jest w osobnej lekcji.'),
    49: Q('D', 'Ile razy można przejść po Stream z listy, a ile po samej liście?', ['Po obu raz', 'Po strumieniu wiele razy, po liście raz', 'Po obu dowolnie', 'Po strumieniu raz, po liście wiele razy'], 'Drugie użycie strumienia rzuca IllegalStateException. Lista może dać nowy strumień za każdym razem.'),
    50: Q('C', 'stream().toList() i Collectors.toList(): czym się różnią?', ['Niczym, to dwie nazwy tego samego', 'Pierwsze sortuje wynik', 'Pierwsze daje listę, której nie zmienisz', 'Drugie działa tylko z bazą'], 'Collectors.toList() dziś oddaje ArrayList, ale tego nie obiecuje. Chcesz zmieniać? Użyj new ArrayList<>(…).'),
    51: Q('A', 'List.copyOf(list) rzuciło NullPointerException. Co jest w liście?', ['Element null', 'Za dużo elementów', 'Powtórzony element', 'Zero elementów'], 'copyOf i List.of nie przyjmują null. Zdarza się to przy liście telefonów, gdy ktoś nie podał numeru.'),
    52: Q('B', 'Lista telefonów z bazy: kolumna bywa pusta. Co dopisać, jeśli puste nie są potrzebne?', ['ORDER BY telefon', 'WHERE telefon IS NOT NULL', 'LIMIT 100', 'GROUP BY imie'], 'Lepiej nie przywozić pustych, niż potem usuwać je w Javie.'),
    53: Q('D', 'orders.size() == 0 czy orders.isEmpty()?', ['size() == 0, bo jest dokładniejsze', 'isEmpty() działa tylko w testach', 'Żadne, trzeba porównać z null', 'Oba działają, isEmpty() czyta się lepiej'], 'Dla strony ważniejsze jest, żeby pokazać zdanie „nie masz jeszcze zamówień”, a nie pustą tabelę.'),
    54: Q('C', 'Administrator widzi wszystkie zamówienia, a klient swoje. Gdzie dać warunek na klienta?', ['Na stronie, ukrywając cudze wiersze', 'W pętli po findAll()', 'W zapytaniu: WHERE klient = ?', 'Nigdzie, wystarczy hasło'], 'Cudze dane nie powinny w ogóle opuścić bazy. Ukryte na stronie widać w narzędziach przeglądarki.'),
    55: Q('A', 'Lista ma 20 zamówień, a każde pozycje w osobnej tabeli. Ile zapytań wystarczy?', ['Dwa: zamówienia i pozycje dla ich numerów', '21: lista i po jednym na zamówienie', '40, po dwa na zamówienie', 'Jedno na każdą pozycję'], 'Pozycje weź przez WHERE nr IN (…) i pogrupuj w mapie. To temat następnej lekcji.'),
    56: Q('B', 'Zmieniasz 500 wierszy z listy tym samym statusem. Co jest najprostsze?', ['500 UPDATE w pętli', 'Jeden UPDATE z warunkiem', '500 DELETE i 500 INSERT', 'Zmiana listy w Javie'], 'Jedno polecenie jest szybkie i nie pominie wiersza dodanego w międzyczasie.'),
    57: Q('D', 'Pętla po liście z 100 zmianami. Zapis 60 się nie udał. Co zależy od Ciebie?', ['Nic, baza zawsze cofnie 59 poprzednich', 'Nic, baza zawsze zapisze pozostałe i sama zrobi raport', 'Tylko kolor komunikatu', 'Czy cofnąć wszystko, czy zapisać resztę i zrobić raport'], 'Transakcja daje „wszystko albo nic”. try w środku pętli daje raport z odrzuconymi.'),
    58: Q('C', 'Kolumna tagi: „java,sql,git”. Szukasz po LIKE \'%sql%\'. Co może pójść źle?', ['LIKE nie działa z przecinkiem', 'Wynik będzie pusty, bo sql nie stoi na początku', 'Znajdzie też „nosql” i nie użyje zwykłego indeksu', 'Baza rozdzieli tagi sama'], 'Lista wartości w jednej kolumnie to kłopot. Tagi trzymaj w osobnej tabeli.'),
    59: Q('A', 'findByStatus(null). Jaki będzie wynik WHERE status = ?', ['Pusta lista, bo nic nie jest równe NULL', 'Wszystkie wiersze', 'Wiersze, w których stan jest pusty', 'Wyjątek z bazy'], 'Dla pustych potrzebne jest IS NULL. Metoda może też od razu odrzucić null.'),
    60: Q('B', 'Czy metoda listowa powinna oddawać Set?', ['Zawsze, bo zbiór jest szybszy', 'Gdy kolejność nie ma znaczenia i powtórek nie ma', 'Nigdy, bo baza zna tylko listy, a zbiór gubi wiersze', 'Gdy wynik jest długi'], 'Np. zbiór uprawnień: ważne jest contains(), a nie kolejność.'),
    61: Q('D', 'Kiedy mapa id → obiekt jest lepsza od listy?', ['Gdy pokazujesz wiersze po kolei', 'Gdy wynik jest pusty', 'Gdy jest tylko jeden element', 'Gdy będziesz wiele razy szukać po numerze'], 'Szukanie w liście przegląda ją od początku. W mapie trafiasz od razu.'),
    62: Q('C', 'toMap(User::city, u -> u) rzuca IllegalStateException. Dlaczego?', ['Miasto jest tekstem i nie może być kluczem', 'Mapa jest pusta', 'Dwie osoby mieszkają w tym samym mieście', 'Zabrakło sortowania'], 'Klucze się powtarzają. Użyj groupingBy, które zbierze osoby w listy.'),
    63: Q('A', 'Zapytanie z LIKE \'%an%\' na milionie osób jest wolne. Czemu?', ['Procent na początku nie pozwala użyć zwykłego indeksu', 'LIKE zawsze najpierw sortuje całą tabelę po nazwisku', 'Wynik jest za długi do pokazania', 'Małe litery są wolniejsze'], 'Szukaj od początku słowa albo użyj wyszukiwania pełnotekstowego.'),
    64: Q('B', 'Rekrutacja: „czemu nie zwracać null zamiast listy?”', ['Bo null zajmuje więcej pamięci', 'Bo każdy wywołujący musiałby pamiętać o sprawdzeniu', 'Bo Java zabrania oddawać null z metod o typie List', 'Bo baza nie zna null'], 'Jedno zapomnienie to NullPointerException u klienta. Pusta lista nie wymaga pamiętania.'),
    65: Q('D', 'Rekrutacja: „filtrować w bazie czy w Javie?”', ['W Javie, bo kod jest w jednym miejscu', 'W bazie, ale tylko liczby', 'Tam, gdzie jest krótszy zapis', 'W bazie, chyba że dane i tak już są w pamięci'], 'Powód: mniej danych w sieci i możliwość użycia indeksu.'),
    66: Q('C', 'Zapytanie zwróciło 0 wierszy, a w konsoli bazy 5. Na co spojrzysz najpierw?', ['Na wersję Javy i sterownika', 'Na rozmiar listy', 'Na parametry i czy to ta sama baza', 'Na nazwę klasy'], 'Częste powody: inna baza w ustawieniach, spacja w wartości albo dane bez commit w konsoli.'),
    67: Q('A', 'Wynik z bazy ma status „nowe ” ze spacją. Co zrobi WHERE status = \'nowe\'?', ['Dla VARCHAR zwykle go pominie', 'Zawsze go znajdzie', 'Usunie spację w tabeli', 'Zgłosi błąd'], 'Typ CHAR może dopełniać spacjami i porównywać inaczej. Czyść dane przy zapisie: strip().'),
    68: Q('B', 'Czy lista rekordów jest bezpieczna do użycia przez dwa wątki?', ['Nie, listy nigdy nie wolno dzielić', 'Tak, jeśli lista i rekordy są niezmienne', 'Tak, każda ArrayList jest bezpieczna', 'Tylko gdy ma parzysty rozmiar'], 'Niezmiennych danych nikt nie popsuje. Zmienna ArrayList wymaga ochrony.'),
    69: Q('D', 'subList(0, 20) z listy 100 000 trzymasz w pamięci podręcznej. Co się dzieje?', ['W pamięci jest tylko 20 elementów', 'subList kasuje resztę listy', 'subList jest zawsze pusta', 'Cała duża lista zostaje w pamięci'], 'subList to widok na oryginał. Zrób List.copyOf(list.subList(0, 20)).'),
    70: Q('C', 'Dwa filtry: miasto i stan, oba opcjonalne. Jak wygląda bezpieczne zapytanie?', ['Sklejone wartości z formularza', 'Zawsze oba warunki, a puste filtry podane jako \'\'', 'Dokładane kawałki „AND miasto = ?” i lista wartości', 'Cztery kopie tej samej metody'], 'Tekst warunków pochodzi z kodu, a wartości idą przez znaki zapytania.'),
    71: Q('A', 'Lista zamówień z ostatniego tygodnia. Jaki warunek jest przyjazny dla indeksu?', ['data >= ? z policzoną wcześniej datą', 'DATEDIFF(data, dziś) < 7 dla każdego wiersza', 'CAST(data AS VARCHAR) LIKE \'%2026%\'', 'YEAR(data) = 2026'], 'Funkcja na kolumnie każe policzyć ją dla każdego wiersza i zwykle omija indeks.'),
    72: Q('B', 'BETWEEN \'2026-12-01\' AND \'2026-12-31\' dla kolumny z datą i godziną. Czego brakuje?', ['Pierwszego grudnia', 'Prawie całego 31 grudnia', 'Wszystkich niedziel', 'Niczego'], 'Koniec oznacza północ, czyli początek dnia. Pisz: >= 1 grudnia i < 1 stycznia.'),
    73: Q('D', 'Ile wierszy naraz pokazać na stronie z tabelą?', ['Wszystkie, użytkownik przewinie', 'Zawsze dokładnie jeden', 'Tyle, ile poprosi adres strony, bez ograniczeń', 'Np. 20–50 i najwyżej ustalony limit'], 'Bez górnej granicy ktoś wpisze size=10000000. Obetnij do 100.'),
    74: Q('C', 'Adres: ?size=-5. Co zrobić?', ['Wysłać LIMIT -5 do bazy, bo ona sama to poprawi', 'Oddać wszystko', '400 albo wartość domyślna, zanim zapytasz bazę', 'Wyłączyć stronicowanie'], 'Bazy różnie traktują ujemny LIMIT. Sprawdź liczby przed zapytaniem.'),
    75: Q('A', 'Usługa dostaje listę i od razu pyta orders.get(0). Co sprawdzić wcześniej?', ['Czy lista nie jest pusta', 'Czy lista ma sto elementów', 'Czy get jest publiczne', 'Czy baza ma indeks'], 'Pusta lista rzuci IndexOutOfBoundsException. stream().findFirst() odda Optional.'),
    76: Q('B', 'Lista nazw działów bez powtórek. Które zapytanie?', ['SELECT dzial FROM osoby', 'SELECT DISTINCT dzial FROM osoby ORDER BY dzial', 'SELECT dzial, COUNT(*) FROM osoby ORDER BY dzial', 'SELECT dzial FROM osoby LIMIT 1'], 'Jeszcze lepiej mieć osobną tabelę działów, bo dział bez osób też istnieje.'),
    77: Q('D', 'Strona ma pokazać listę szybciej. Zapytanie trwa 3 s bez indeksu na status. Co najpierw?', ['Zapamiętać wynik na tydzień', 'Podzielić listę na dwie', 'Zmienić ArrayList na LinkedList', 'Obejrzeć plan i dodać indeks'], 'Naprawiaj przyczynę. Pamięć podręczna doda później kłopot ze starymi danymi.'),
    78: Q('C', 'Indeks na status, a 95% wierszy to „zakończone”. Co zrobi baza dla tego stanu?', ['Zawsze użyje indeksu, skoro ktoś go założył', 'Odmówi zapytania', 'Pewnie przeczyta całą tabelę, bo tak jest taniej', 'Usunie indeks'], 'Indeks pomaga, gdy wybierasz małą część. Dla rzadkiego „nowe” zadziała świetnie.'),
    79: Q('A', 'Wynik findAll() zapisany w polu static dla wszystkich użytkowników. Co może się stać?', ['Jeden zobaczy dane drugiego albo dane sprzed godziny', 'Każdy użytkownik dostanie własną, zawsze świeżą kopię', 'Baza będzie częściej pytana', 'Lista sama się odświeży'], 'Wspólna pamięć wymaga klucza (czyje dane) i czasu ważności.'),
    80: Q('B', 'Metoda oddaje List<Object[]>. Co zrobić dla czytelności?', ['Opisać kolumny w komentarzu', 'Oddać List<OrderSummary> z nazwanymi polami', 'Oddać List<String> z przecinkami', 'Oddać ResultSet'], 'order.amount() mówi więcej niż wiersz[2], a kompilator pilnuje typów.'),
    81: Q('D', 'Dwa źródła listy: tabela bieżąca i archiwum. Jak połączyć w bazie bez usuwania powtórek?', ['JOIN bez warunku', 'UNION', 'INTERSECT', 'UNION ALL'], 'UNION dodatkowo usuwa powtórki, co kosztuje i może zgubić dwa takie same wiersze.'),
    82: Q('C', 'Łączysz listy w Javie: a.addAll(b), a pochodzi z List.of(). Co się stanie?', ['Powstanie lista z obu', 'b zostanie wyczyszczone', 'UnsupportedOperationException', 'Elementy się posortują'], 'List.of() jest niezmienna. Zacznij od new ArrayList<>(a).'),
    83: Q('A', 'equals dla dwóch list rekordów: kiedy true?', ['Gdy mają te same elementy w tej samej kolejności', 'Gdy mają ten sam rozmiar', 'Gdy to ten sam obiekt w pamięci, a nie dwie kopie', 'Gdy pochodzą z tej samej tabeli'], 'Dla list klas bez equals porównałbyś adresy w pamięci. Rekordy mają equals od razu.'),
    84: Q('B', 'Czy pustą listę trzeba logować jako ostrzeżenie?', ['Tak, za każdym razem, bo pusta lista to błąd', 'Zwykle nie, chyba że wynik powinien być zawsze', 'Tak, jako ERROR', 'Nie wolno jej logować'], 'Brak krajów w słowniku to sygnał kłopotu. Brak zamówień nowego klienta to norma.'),
    85: Q('D', 'Nocny raport działa na liście z 23:00, a kończy o 1:00. Co z zamówieniami z tego czasu?', ['Dołączą się same, bo lista śledzi zmiany w tabeli', 'Zablokują raport', 'Zostaną usunięte', 'Nie będzie ich, więc zapisz w raporcie chwilę odczytu'], 'Raport ma jasną granicę: „stan na 23:00”. Następny obejmie resztę.'),
    86: Q('C', 'Dwa zapytania raportu (lista i suma) dały niezgodne wyniki. Skąd różnica?', ['SUM zaokrągla wyniki', 'Lista ma limit w Javie', 'Między nimi ktoś dodał wiersz', 'Zapytania były w złej kolejności'], 'Policz sumę z pobranej listy albo wykonaj oba w transakcji REPEATABLE READ.'),
    87: Q('A', 'forEach na wyniku findByStatus: order -> total += order.amount(). Kompilator protestuje. Co wybrać?', ['mapToInt(Order::amount).sum()', 'total jako pole static', 'while bez warunku', 'Usunąć typ zmiennej'], 'Lambda nie może zmieniać zmiennej lokalnej. Zwykła pętla for też jest dobra.'),
    88: Q('B', 'Lista elementów trafia do JSON jako null, bo pola nie ustawiono. Co zobaczy strona?', ['Pustą tabelę', 'Błąd przy items.length lub items.map', 'Jeden pusty element na liście', 'Nic się nie zmieni'], 'Zasada „nigdy null zamiast listy” chroni też kod po drugiej stronie sieci.'),
    89: Q('D', 'W rekordzie: record Cart(List<Item> items). Jak uchronić się przed null i zmianą z zewnątrz?', ['Dodać setter, który sprawdzi listę po fakcie', 'Zrobić pole publiczne', 'Zaufać wywołującym', 'W konstruktorze: items = List.copyOf(items)'], 'copyOf rzuci wyjątek dla null i zrobi niezmienną kopię.'),
    90: Q('C', 'Która metoda potrzebuje listy, a nie Optional?', ['findByNumber(nr)', 'findByEmail(email) z UNIQUE', 'findOverdue()', 'findNewest() dla jednego'], 'Zaległych zamówień może być zero albo setki.'),
    91: Q('A', 'Zapytanie z IN i trzema numerami oddało dwa wiersze. Jak znaleźć brakujący?', ['Porównać podane numery z numerami z wyniku', 'Zapytać jeszcze raz o to samo', 'Założyć, że brakuje ostatniego', 'Dodać LIMIT 3'], 'Zbiór podanych minus zbiór znalezionych. Baza sama o braku nie powie.'),
    92: Q('B', 'IN (3, 1, 2): w jakiej kolejności wrócą wiersze?', ['Zawsze 3, 1, 2', 'Nie wiadomo bez ORDER BY', 'Zawsze od końca', 'Według długości nazw'], 'Chcesz kolejność z listy? Włóż wynik do mapy i przejdź po swojej liście numerów.'),
    93: Q('D', 'Pobierasz listę w transakcji, myślisz minutę i zapisujesz. Co jest ryzykowne?', ['Lista zniknie po 30 sekundach, bo baza kończy odczyt', 'Transakcja zmieni kolejność', 'Zapis nie zadziała po odczycie', 'Dane mogły się zmienić, a połączenie jest cały czas zajęte'], 'Czytaj krótko, zapisuj z warunkiem na stan lub wersję.'),
    94: Q('C', 'Która nazwa najlepiej mówi, co wróci?', ['getData()', 'list2()', 'findUnpaidByCustomer(int customerId)', 'doSelect(String whereAndOrderBy)'], 'Widać, czego szukasz i po czym. Typ List<Order> dopowiada resztę.'),
    95: Q('A', 'Strona 1 pokazana, ktoś dodał zamówienie na początek listy. Co zobaczysz na stronie 2 z OFFSET?', ['Ostatni wiersz strony 1 jeszcze raz', 'Dokładnie to, co miało być', 'Pustą stronę', 'Błąd OFFSET'], 'Wszystko przesunęło się o jeden. Stronicowanie po kluczu nie ma tego kłopotu.'),
    96: Q('B', 'Lista uprawnień użytkownika jest pusta, bo zapytanie padło i ktoś oddał []. Co z tego wyjdzie?', ['Użytkownik dostanie wszystkie prawa, bo nic go nie ogranicza', 'Użytkownik nagle nic nie może i nikt nie wie czemu', 'Nic, uprawnienia nie są ważne', 'Baza naprawi uprawnienia'], 'Awaria musi być widoczna. Tu akurat skończyło się na braku dostępu, ale przyczyny trzeba szukać długo.'),
    97: Q('D', 'Do czego służy setMaxRows(1000)?', ['Zwiększa tabelę do 1000 wierszy', 'Pobiera wiersze po 1000 i po kolei oddaje je wszystkie', 'Sortuje pierwsze 1000', 'Sterownik odda najwyżej 1000 wierszy, resztę po cichu pominie'], 'LIMIT w SQL jest lepszy, bo wie o nim baza. setFetchSize to co innego: wielkość porcji.'),
    98: Q('C', 'W której sytuacji Java jest dobrym miejscem na grupowanie?', ['Gdy potrzebujesz tylko liczb', 'Przy 50 milionach wierszy, bo Java liczy szybciej niż baza', 'Gdy i tak pokazujesz wszystkie pobrane wiersze, tylko w grupach', 'Nigdy'], 'Same liczby da GROUP BY. Całe obiekty w grupach wygodnie złoży groupingBy.'),
    99: Q('A', 'Która metoda jest najlepiej napisana?', ['Oddaje listę, ma WHERE, ORDER BY i LIMIT', 'Oddaje null, gdy nic nie ma', 'Pobiera wszystko, a filtruje strona', 'Łapie wyjątek i oddaje pustą listę'], 'Zawsze lista, tylko potrzebne wiersze, stała kolejność i granica.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Brak wyników najlepiej oznaczyć przez null', 'Pusta lista to dobra odpowiedź, a filtrowanie należy do bazy', 'Lista odświeża się razem z tabelą, więc wystarczy ją raz pobrać', 'Kolejność wierszy zawsze jest stała'], 'I jeszcze: awaria to wyjątek, a nie pusta lista.'),
  },
  grafiki: [
    { plik: 'q-in', pytania: [11, 12, 20, 21], svg: ['tabele', { title: 'Szukamy dwóch stanów naraz',
      alt: 'Jeden znak zapytania z tekstem nowe, wysłane nie znajduje nic. Dwa znaki znajdują oba stany. Pusta lista powinna dać pusty wynik bez zapytania.',
      tables: [{ name: 'WHERE status IN (…)', cols: ['w nawiasie', 'wartości', 'wynik'], rows: [['?', '„nowe, wysłane”', 'nic, to jeden tekst'], ['?, ?', '„nowe” i „wysłane”', 'oba stany'], ['(pusto)', 'brak', 'nie pytaj, oddaj []']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'host' } }], note: 'Znaków ? jest dokładnie tyle, ile wartości.' }] },
    { plik: 'q-join', pytania: [9, 45], svg: ['tabele', { title: 'Kto coś kupił? Anna ma dwa zamówienia', arrow: false,
      alt: 'JOIN oddaje Annę dwa razy i Olka raz. EXISTS oddaje każdą osobę raz.',
      tables: [{ name: 'JOIN zamowienia', cols: ['imie', 'nr'], rows: [['Anna', '10'], ['Anna', '11'], ['Olek', '12']], cell: { '1,0': 'no' } }, { name: 'WHERE EXISTS (…)', cols: ['imie'], rows: [['Anna'], ['Olek']], tone: 'ok', cell: { '0,0': 'ok', '1,0': 'ok' } }], note: 'JOIN liczy pary, a EXISTS pyta tylko „czy jest”.' }] },
    { plik: 'q-zdjecie', pytania: [8, 23, 24], svg: ['tabele', { title: 'Lista to zdjęcie tabeli',
      alt: 'Po odczycie lista i tabela mają po trzy wiersze. Po usunięciu wiersza w bazie lista nadal ma trzy, a tabela dwa.',
      tables: [{ name: 'co widać', cols: ['chwila', 'w tabeli', 'na liście'], rows: [['odczyt', '1, 2, 3', '1, 2, 3'], ['DELETE nr 1', '2, 3', '1, 2, 3'], ['nowy odczyt', '2, 3', '2, 3']], cell: { '1,2': 'no', '2,2': 'ok' } }], note: 'W drugą stronę też: list.remove() nie rusza tabeli.' }] },
    { plik: 'q-strona', pytania: [19, 35, 95], svg: ['tabele', { title: 'Nowy wiersz przesuwa strony',
      alt: 'Strona pierwsza pokazuje 9 i 8. Po dodaniu 10 strona druga z OFFSET 2 pokazuje 8 i 7, więc 8 widać drugi raz.',
      tables: [{ name: 'najnowsze najpierw, po 2 na stronie', cols: ['chwila', 'kolejność', 'widzisz'], rows: [['strona 1', '9, 8, 7, 6', '9, 8'], ['ktoś dodaje 10', '10, 9, 8, 7, 6', ''], ['strona 2, OFFSET 2', '10, 9, 8, 7, 6', '8, 7'], ['po kluczu: nr < 8', '10, 9, 8, 7, 6', '7, 6']], cell: { '2,2': 'no', '3,2': 'ok' } }], note: 'Pytanie „mniejsze niż ostatni” nie zależy od nowych wierszy.' }] },
    { plik: 'q-awaria', pytania: [25, 96], svg: ['tabele', { title: 'Skąd wzięła się pusta lista?',
      alt: 'Pusta lista po udanym zapytaniu mówi, że nic nie ma. Pusta lista z catch ukrywa awarię, a wyjątek ją pokazuje.',
      tables: [{ name: 'findByStatus("nowe")', cols: ['co się stało', 'DAO oddaje', 'użytkownik widzi'], rows: [['nic nie pasuje', '[]', 'nie masz zamówień'], ['awaria i catch', '[]', 'nie masz zamówień'], ['awaria i wyjątek', 'DataException', 'spróbuj później']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'ok' } }], note: 'Środkowy wiersz to nieprawda, której nie widać w logu.' }] },
  ],
};
