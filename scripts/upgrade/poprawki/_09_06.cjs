// 09/06 ResultSet: kursor, NULL w liczbach, aliasy, zamiana typow, grupowanie wierszy z JOIN, metadane, przewijanie, strumien
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const UCZ = "CREATE TABLE uczniowie (id INT PRIMARY KEY, imie VARCHAR(20), klasa VARCHAR(5), punkty INT, urodziny DATE);\nINSERT INTO uczniowie VALUES (1, 'Ala', '1a', 80, DATE '2010-03-02'), (2, 'Olek', '1b', NULL, DATE '2010-11-20'), (3, 'Ewa', '1a', 95, NULL), (4, 'Jan', '1b', 60, DATE '2009-12-31');";
const ZAM = "CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient VARCHAR(20)); CREATE TABLE pozycje (nr INT, produkt VARCHAR(20), cena INT);\nINSERT INTO zamowienia VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');\nINSERT INTO pozycje VALUES (1, 'mleko', 4), (1, 'ser', 12), (3, 'chleb', 6);";
const T3 = tab('zakupy', 'id INT, nazwa VARCHAR(20), cena INT', [[1, 'mleko', 4], [2, 'chleb', 6], [3, 'ser', null]]);
const Z = (l, q, o, e, sql, java, sp) => J(l, q, o, e, `ResultSet rows = connection.createStatement().executeQuery("${sql}");\n${java}`, [T3], sp);
const R = (sql, java) => `try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("${sql}")) {\n${java.split('\n').map((x) => x ? '    ' + x : x).join('\n')}\n}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Raport pokazuje, że uczeń zdobył 0 punktów, a on w ogóle nie pisał sprawdzianu. W bazie jest brak wartości, a program zamienił go na zero. W tej lekcji nauczysz się czytać wyniki tak, żeby nic nie zginęło i nic nie zmieniło znaczenia.' },
    { naglowek: 'Czym jest ResultSet', nowyNaglowek: 'Wynik, po którym się idzie', tekst: '`ResultSet` to nie lista. To okienko, w którym widać jeden wiersz naraz. Metoda `next()` przesuwa je o wiersz dalej i mówi, czy tam coś jest. Metody `get…` czytają kolumny z wiersza, który właśnie widać.' },
    { naglowek: 'ResultSet jako taśma produkcyjna', nowyNaglowek: 'Zdrapka z okienkiem', tekst: 'Wyobraź sobie kartkę z listą i nakładkę z wąskim okienkiem. Na początku okienko jest nad listą i nic w nim nie widać. Przesuwasz je w dół i czytasz jeden wiersz. Gdy zjedziesz poniżej ostatniego, znowu nic nie widać i nie ma co czytać.' },
    { naglowek: 'Pozycja kursora w czasie', nowyNaglowek: 'Gdzie stoi kursor?', tekst: 'Na starcie kursor stoi przed pierwszym wierszem, dlatego pierwsze `next()` jest konieczne:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Dwa wiersze w wyniku i trzy wywołania next()',
      alt: 'Przed pierwszym next nie ma czego czytać. Pierwsze next pokazuje Alę, drugie Olka, a trzecie zwraca false.',
      tables: [{ name: 'kursor idzie w dół', cols: ['chwila', 'next() zwraca', 'getString("imie")'], rows: [['zaraz po SELECT', '', 'wyjątek'], ['pierwsze next()', 'true', 'Ala'], ['drugie next()', 'true', 'Olek'], ['trzecie next()', 'false', 'wyjątek']], cell: { '0,2': 'no', '1,1': 'ok', '1,2': 'ok', '2,1': 'ok', '2,2': 'ok', '3,1': 'host', '3,2': 'no' } }], note: 'while (rows.next()) kończy się dokładnie wtedy, gdy wiersze się skończą.' }] } },
    { naglowek: 'Pętla iterująca po wierszach', nowyNaglowek: 'Praktyka: trzy kształty odczytu', tekst: 'Wiele wierszy, najwyżej jeden albo jedna liczba. Każdy ma swój zapis:', kod: `while (rows.next()) names.add(rows.getString("imie"));          // wiele

if (rows.next()) return Optional.of(rows.getString("imie"));    // jeden albo żaden
return Optional.empty();

rows.next();                                                   // COUNT zawsze daje jeden wiersz
int count = rows.getInt(1);` },
    { naglowek: 'Gettery po nazwie/indeksie i mapowanie na rekord', nowyNaglowek: 'Praktyka: wiersz zamień na obiekt', tekst: 'Reszta programu nie powinna wiedzieć, że dane przyszły z bazy:', kod: `record Student(int id, String name, Integer points, LocalDate birthday) { }

static Student read(ResultSet rows) throws SQLException {
    return new Student(
            rows.getInt("id"),
            rows.getString("imie"),
            rows.getObject("punkty", Integer.class),       // null, gdy brak
            rows.getObject("urodziny", LocalDate.class));  // null, gdy brak
}` },
    { naglowek: 'Typowa struktura kodu odczytującego cały wynik', nowyNaglowek: 'Zero czy brak?', tekst: 'Typ `int` nie umie być pusty, więc `getInt()` oddaje zero:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Co dostanie Java z kolumny punkty?',
      alt: 'Dla wartości 80 obie metody dają 80, dla zera obie dają 0, a dla NULL getInt daje 0, a getObject null.',
      tables: [{ name: 'ta sama kolumna', cols: ['w bazie', 'getInt', 'getObject(…, Integer.class)'], rows: [['80', '80', '80'], ['0', '0', '0'], ['NULL', '0', 'null']], cell: { '0,1': 'ok', '0,2': 'ok', '1,1': 'ok', '1,2': 'ok', '2,1': 'no', '2,2': 'ok' } }], note: 'getInt() nie odróżnia zera od braku. Pomaga wasNull() tuż po nim.' }] } },
    { naglowek: 'ResultSet przewijalny i metadane wyniku', nowyNaglowek: 'Praktyka: wynik, którego nie znasz', tekst: 'Metadane mówią, jakie kolumny przyszły. Tak działają eksporty i konsole SQL:', kod: `ResultSetMetaData info = rows.getMetaData();
for (int i = 1; i <= info.getColumnCount(); i++) {
    System.out.println(info.getColumnLabel(i) + " " + info.getColumnTypeName(i));
}

// chodzenie w obie strony trzeba zamówić
Statement statement = connection.createStatement(
        ResultSet.TYPE_SCROLL_INSENSITIVE, ResultSet.CONCUR_READ_ONLY);
rows.last();   rows.absolute(2);   rows.previous();` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Raporty i eksporty do CSV.\n- `RowMapper` w Springu dostaje właśnie `ResultSet`.\n- Zapytania z `JOIN`, w których jedno zamówienie zajmuje kilka wierszy.\n- Błąd „no data is available” w logach początkujących aplikacji.' },
    { naglowek: 'Pułapka: getInt()/prymitywy a wartość NULL', nowyNaglowek: 'Pułapki', tekst: '- `getInt()` z pustej kolumny daje 0, a `getBoolean()` false.\n- Dwie kolumny o nazwie `id` po `JOIN`: dostaniesz pierwszą.\n- `getObject()` dla `COUNT(*)` zwraca `Long`, a nie `Integer`.\n- `SUM` z pustego zbioru to NULL, a nie 0.\n- Zamknięcie `Statement` zamyka też wynik.' },
    { naglowek: 'getInt() ukrywa NULL jako zero', nowyNaglowek: 'Źle: brak udaje zero', tekst: 'Średnia klasy spada przez kogoś, kto nie pisał sprawdzianu:', kod: `int sum = 0, count = 0;
while (rows.next()) {
    sum += rows.getInt("punkty");   // NULL zamienia się w 0
    count++;                        // i liczy się jak zwykły wynik
}
System.out.println(sum / count);    // 58 zamiast 78` },
    { naglowek: 'Poprawka: typ obiektowy albo wasNull()', nowyNaglowek: 'Dobrze: zapytaj, czy wartość jest', tekst: 'Weź typ, który umie być pusty, albo policz to w bazie:', kod: `Integer points = rows.getObject("punkty", Integer.class);
if (points != null) {
    sum += points;
    count++;
}

int raw = rows.getInt("punkty");
boolean missing = rows.wasNull();   // od razu po odczycie, zanim przeczytasz coś innego

SELECT AVG(punkty) FROM uczniowie   -- AVG samo pomija NULL` },
    { naglowek: 'Katalog: kluczowe metody ResultSet', nowyNaglowek: 'Ściąga', tekst: 'Metody, które wystarczą na co dzień:', kod: `next()                                  // następny wiersz? true albo false
getInt  getLong  getString  getBoolean  getBigDecimal
getObject("k", Integer.class)           // null, gdy brak
getObject("k", LocalDate.class)         // LocalDateTime, UUID, OffsetDateTime
wasNull()                               // czy ostatni odczyt był pusty
getMetaData()                           // kolumny: liczba, nazwy, typy
findColumn("k")                         // numer kolumny o tej nazwie

--  kolumny numerujemy od 1, wielkość liter w nazwie nie ma znaczenia
--  dwie kolumny o tej samej nazwie: nadaj AS w zapytaniu` },
    { naglowek: 'Kiedy forward-only wystarcza, kiedy potrzebny scrollable', tekst: '- Zwykła aplikacja: czytanie w dół, od początku do końca.\n- Kilka przejść po danych: zapisz je do listy.\n- Strony wyników: `LIMIT` w zapytaniu, a nie przewijanie.\n- Chodzenie w obie strony: głównie programy okienkowe i narzędzia.' },
    { naglowek: 'Podsumowanie', tekst: '`ResultSet` pokazuje jeden wiersz naraz. Najpierw `next()`, potem odczyt. Dla kolumn, które mogą być puste, bierz `getObject` z klasą. Kolumnom o tej samej nazwie nadaj aliasy. Wiersze zamieniaj na obiekty, a wynik zamykaj jak najszybciej.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wypisz uczniów w równej tabelce z nagłówkiem i numerem wiersza. Zamiast pustych punktów pokaż kreskę.', hint: 'printf z szerokością. Numer wiersza da rows.getRow().', solution: M(UCZ, `System.out.printf("%-3s %-6s %6s%n", "lp", "imię", "punkty");
` + R('SELECT imie, punkty FROM uczniowie ORDER BY imie', `while (rows.next()) {
    String points = rows.getString("punkty"); // dla tekstu brak to null
    System.out.printf("%-3d %-6s %6s%n", rows.getRow(), rows.getString("imie"), points == null ? "-" : points);
}`)) },
    2: { prompt: 'Przeczytaj wartość w trzech złych chwilach: przed next(), za ostatnim wierszem i po zamknięciu. Wypisz kody.', hint: 'Każdy przypadek w osobnym try.', solution: M(UCZ, `for (String moment : List.of("przed", "za", "zamknięty", "w środku")) {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT imie FROM uczniowie ORDER BY id")) {
        if (moment.equals("za")) while (rows.next()) { /* idziemy do końca */ }
        if (moment.equals("zamknięty") || moment.equals("w środku")) rows.next();
        if (moment.equals("zamknięty")) statement.close(); // zamyka też wynik
        System.out.println(moment + ": " + rows.getString(1)); // tylko „w środku” wypisze Ala
    } catch (SQLException e) {
        System.out.println(moment + ": " + e.getSQLState()); // 02000, 02000, 90007
    }
}`) },
    3: { prompt: 'Policz średnią punktów trzema sposobami: getInt, getObject i AVG w bazie. Znajdź ten, który kłamie.', hint: 'Olek nie pisał sprawdzianu.', solution: M(UCZ, `int badSum = 0, badCount = 0, sum = 0, count = 0;
` + R('SELECT punkty FROM uczniowie', `while (rows.next()) {
    badSum += rows.getInt("punkty");
    badCount++;
    Integer points = rows.getObject("punkty", Integer.class);
    if (points != null) {
        sum += points;
        count++;
    }
}`) + `
System.out.printf(Locale.ROOT, "getInt: %.1f z %d osób%n", (double) badSum / badCount, badCount); // 58.8 z 4
System.out.printf(Locale.ROOT, "getObject: %.1f z %d osób%n", (double) sum / count, count);       // 78.3 z 3
` + R('SELECT AVG(punkty) FROM uczniowie', `rows.next();
System.out.printf(Locale.ROOT, "AVG: %.1f%n", rows.getDouble(1)); // 78.3`), '', ['java.util.Locale']) },
    4: { prompt: 'Sprawdź pułapkę wasNull(): wywołaj go od razu po odczycie i po przeczytaniu innej kolumny.', hint: 'wasNull() mówi tylko o ostatnim odczycie.', solution: M(UCZ, R('SELECT imie, punkty FROM uczniowie WHERE id = 2', `rows.next();
int points = rows.getInt("punkty");
boolean right = rows.wasNull();
points = rows.getInt("punkty");
String name = rows.getString("imie"); // ten odczyt przykrywa poprzedni
boolean late = rows.wasNull();
System.out.println(name + " " + points + ": od razu " + right + ", po czasie " + late); // true, false`)) },
    5: { prompt: 'Pokaż „Brak uczniów” dla pustego wyniku, a listę dla niepustego. Zapytanie wyślij tylko raz.', hint: 'Najprościej: przepisz do listy i sprawdź isEmpty().', solution: M(UCZ, `for (String group : List.of("1a", "9z")) {
    List<String> names = new ArrayList<>();
    try (PreparedStatement statement = connection.prepareStatement("SELECT imie FROM uczniowie WHERE klasa = ? ORDER BY imie")) {
        statement.setString(1, group);
        try (ResultSet rows = statement.executeQuery()) {
            while (rows.next()) names.add(rows.getString("imie"));
        }
    }
    System.out.println(group + ": " + (names.isEmpty() ? "Brak uczniów" : String.join(", ", names)));
}
// Częsty błąd: if (rows.next()) { while (rows.next()) … } gubi pierwszy wiersz.`) },
    6: { prompt: 'Złącz ucznia z wychowawcą. Obie tabele mają kolumny id i imie. Odczytaj właściwe wartości.', hint: 'AS uczen_id, AS wychowawca_id. Porównaj z odczytem bez aliasów.', solution: M(UCZ + "\nCREATE TABLE wychowawcy (id INT, imie VARCHAR(20), klasa VARCHAR(5)); INSERT INTO wychowawcy VALUES (70, 'pani Maj', '1a');", R('SELECT * FROM uczniowie u JOIN wychowawcy w ON w.klasa = u.klasa WHERE u.id = 1', `rows.next();
System.out.println("bez aliasów: " + rows.getInt("id") + " " + rows.getString("imie")); // zawsze pierwsza kolumna`) + '\n' + R('SELECT u.imie AS uczen, w.id AS wychowawca_id, w.imie AS wychowawca FROM uczniowie u JOIN wychowawcy w ON w.klasa = u.klasa WHERE u.id = 1', `rows.next();
System.out.println(rows.getString("uczen") + ", wychowawca " + rows.getInt("wychowawca_id") + " " + rows.getString("wychowawca"));`)) },
    7: { prompt: 'Sprawdź, jak sterownik zamienia typy: liczba na tekst, tekst na liczbę, ułamek na int, za duża liczba.', hint: 'Każdy odczyt w osobnym try. 22018 to zła zamiana, 22003 poza zakresem.', solution: M('', `interface Reader { Object read(ResultSet rows) throws SQLException; }
Map<String, Reader> readers = new LinkedHashMap<>();
readers.put("SELECT 42", rows -> rows.getString(1) + " jako tekst");
readers.put("SELECT ' 42 '", rows -> rows.getInt(1));
readers.put("SELECT 'abc'", rows -> rows.getInt(1));
readers.put("SELECT 3.99", rows -> rows.getInt(1) + " (część baz obcina do 3)");
readers.put("SELECT 3000000000", rows -> rows.getInt(1));
readers.put("SELECT 1", rows -> rows.getBoolean(1));
try (Statement statement = connection.createStatement()) {
    for (var entry : readers.entrySet()) {
        try (ResultSet rows = statement.executeQuery(entry.getKey())) {
            rows.next();
            System.out.println(entry.getKey() + " -> " + entry.getValue().read(rows));
        } catch (SQLException e) {
            System.out.println(entry.getKey() + " -> błąd " + e.getSQLState());
        }
    }
}`) },
    8: { prompt: 'Policz sumę punktów klasy, której nie ma. Odróżnij „zero punktów” od „nie ma czego liczyć”.', hint: 'SUM bez wierszy daje NULL, COUNT daje 0.', solution: M(UCZ, `for (String group : List.of("1a", "9z")) {
    try (PreparedStatement statement = connection.prepareStatement("SELECT COUNT(punkty) AS ile, SUM(punkty) AS suma FROM uczniowie WHERE klasa = ?")) {
        statement.setString(1, group);
        try (ResultSet rows = statement.executeQuery()) {
            rows.next(); // wiersz jest zawsze
            Long sum = rows.getObject("suma", Long.class);
            System.out.println(group + ": ocen " + rows.getInt("ile") + ", suma " + (sum == null ? "nie ma czego liczyć" : sum) + ", a getInt daje " + rows.getInt("suma"));
        }
    }
}`) },
    9: { prompt: 'Zamień wiersze na rekordy Student i znajdź najstarszą osobę spośród tych, których datę urodzenia znamy.', hint: 'getObject(…, LocalDate.class) i filtr na null.', solution: M(UCZ, `List<Student> students = new ArrayList<>();
` + R('SELECT id, imie, punkty, urodziny FROM uczniowie ORDER BY id', `while (rows.next()) students.add(Student.read(rows));`) + `
students.forEach(System.out::println);
students.stream().filter(student -> student.birthday() != null).min(Comparator.comparing(Student::birthday))
        .ifPresent(oldest -> System.out.println("najstarsza osoba: " + oldest.name())); // Jan`, `record Student(int id, String name, Integer points, LocalDate birthday) {
    static Student read(ResultSet rows) throws SQLException {
        return new Student(rows.getInt("id"), rows.getString("imie"), rows.getObject("punkty", Integer.class), rows.getObject("urodziny", LocalDate.class));
    }
}

`) },
    10: { prompt: 'Z jednego zapytania z JOIN zbuduj zamówienia z listą pozycji. Zamówienie bez pozycji ma mieć pustą listę.', hint: 'LEFT JOIN i mapa numer → zamówienie. Pusty produkt oznacza brak pozycji.', solution: M(ZAM, `Map<Integer, Order> orders = new LinkedHashMap<>();
` + R('SELECT z.nr, z.klient, p.produkt FROM zamowienia z LEFT JOIN pozycje p ON p.nr = z.nr ORDER BY z.nr, p.produkt', `while (rows.next()) {
    Order order = orders.get(rows.getInt("nr"));
    if (order == null) {
        order = new Order(rows.getInt("nr"), rows.getString("klient"), new ArrayList<>());
        orders.put(order.number(), order);
    }
    String product = rows.getString("produkt");
    if (product != null) order.products().add(product);
}`) + `
orders.values().forEach(System.out::println); // Olek ma []`, `record Order(int number, String customer, List<String> products) { }

`) },
    11: { prompt: 'Wydrukuj raport z podsumowaniem po każdej klasie, czytając wiersze tylko raz.', hint: 'Zapamiętaj klasę z poprzedniego wiersza. Nie zapomnij o ostatniej grupie.', solution: M(UCZ, `String current = null;
int sum = 0;
` + R('SELECT klasa, imie, COALESCE(punkty, 0) AS punkty FROM uczniowie ORDER BY klasa, imie', `while (rows.next()) {
    String group = rows.getString("klasa");
    if (current != null && !current.equals(group)) {
        System.out.println("  razem " + current + ": " + sum);
        sum = 0;
    }
    if (!group.equals(current)) System.out.println(group);
    current = group;
    sum += rows.getInt("punkty");
    System.out.println("  " + rows.getString("imie") + " " + rows.getInt("punkty"));
}`) + `
if (current != null) System.out.println("  razem " + current + ": " + sum); // ostatnia grupa`) },
    12: { prompt: 'Znajdź najdłuższą przerwę między logowaniami, porównując każdy wiersz z poprzednim.', hint: 'Zmienna z poprzednią chwilą i Duration.between.', solution: M("CREATE TABLE logowania (chwila TIMESTAMP);\nINSERT INTO logowania VALUES (TIMESTAMP '2026-05-01 08:00:00'), (TIMESTAMP '2026-05-01 09:30:00'), (TIMESTAMP '2026-05-03 10:00:00'), (TIMESTAMP '2026-05-03 12:00:00');", `LocalDateTime previous = null, from = null;
Duration longest = Duration.ZERO;
` + R('SELECT chwila FROM logowania ORDER BY chwila', `while (rows.next()) {
    LocalDateTime moment = rows.getObject("chwila", LocalDateTime.class);
    if (previous != null && Duration.between(previous, moment).compareTo(longest) > 0) {
        longest = Duration.between(previous, moment);
        from = previous;
    }
    previous = moment;
}`) + `
System.out.println("od " + from + " przez " + longest.toHours() + " godzin"); // 48
// To samo w SQL policzy funkcja okna LAG(chwila) OVER (ORDER BY chwila).`) },
    13: { prompt: 'Zapisz dowolny wynik jako CSV. Średnik, cudzysłów i nowa linia w tekście nie mogą zepsuć pliku.', hint: 'Takie pole ujmij w cudzysłów, a cudzysłów w środku podwój. Brak wartości to puste pole.', solution: M("CREATE TABLE opinie (nr INT, tekst VARCHAR(60), ocena INT); INSERT INTO opinie VALUES (1, 'super', 5), (2, 'drogo; ale \"warto\"', 4), (3, NULL, NULL);", R('SELECT * FROM opinie ORDER BY nr', `System.out.print(toCsv(rows));`), `static String toCsv(ResultSet rows) throws SQLException {
    ResultSetMetaData info = rows.getMetaData();
    StringBuilder csv = new StringBuilder();
    for (int i = 1; i <= info.getColumnCount(); i++) csv.append(i > 1 ? ";" : "").append(info.getColumnLabel(i).toLowerCase());
    csv.append("\\n");
    while (rows.next()) {
        for (int i = 1; i <= info.getColumnCount(); i++) {
            String value = rows.getString(i);
            csv.append(i > 1 ? ";" : "");
            if (value != null) csv.append(value.matches("(?s).*[;\\"\\n].*") ? "\\"" + value.replace("\\"", "\\"\\"") + "\\"" : value);
        }
        csv.append("\\n");
    }
    return csv.toString();
}

`) },
    14: { prompt: 'Wypisz opis kolumn dowolnego zapytania: etykieta, prawdziwa nazwa, typ, klasa Javy, czy może być pusta.', hint: 'getColumnLabel zna alias, getColumnName kolumnę z tabeli.', solution: M(UCZ, R('SELECT id AS numer, imie, punkty, COUNT(*) OVER () AS wszystkich FROM uczniowie', `ResultSetMetaData info = rows.getMetaData();
for (int i = 1; i <= info.getColumnCount(); i++) {
    String empty = switch (info.isNullable(i)) {
        case ResultSetMetaData.columnNoNulls -> "zawsze wypełniona";
        case ResultSetMetaData.columnNullable -> "może być pusta";
        default -> "nie wiadomo";
    };
    System.out.println(info.getColumnLabel(i) + " (" + info.getColumnName(i) + "), " + info.getColumnTypeName(i) + ", " + info.getColumnClassName(i) + ", " + empty);
}`)) },
    15: { prompt: 'Zamień wiersze na listę map nazwa → wartość. Zachowaj kolejność kolumn i braki.', hint: 'LinkedHashMap. Map.of nie przyjmie null.', solution: M(UCZ, `List<Map<String, Object>> result = new ArrayList<>();
` + R('SELECT imie, punkty FROM uczniowie ORDER BY id LIMIT 2', `ResultSetMetaData info = rows.getMetaData();
while (rows.next()) {
    Map<String, Object> line = new LinkedHashMap<>();
    for (int i = 1; i <= info.getColumnCount(); i++) line.put(info.getColumnLabel(i).toLowerCase(), rows.getObject(i));
    result.add(line);
}`) + `
System.out.println(result); // [{imie=Ala, punkty=80}, {imie=Olek, punkty=null}]
System.out.println("klucz jest, choć wartości brak: " + result.get(1).containsKey("punkty")); // true`) },
    16: { prompt: 'Zamień wynik na JSON: liczby bez cudzysłowów, brak jako null, daty jako tekst, znaki specjalne poprzedzone ukośnikiem.', hint: 'Sprawdź typ obiektu z getObject: Number, Boolean, null, reszta to tekst.', solution: M(`CREATE TABLE ksiazki (id INT, tytul VARCHAR(40), cena DECIMAL(6,2), dostepna BOOLEAN, wydana DATE);\nINSERT INTO ksiazki VALUES (1, 'Mój "Dom"', 19.90, TRUE, DATE '2020-05-01'), (2, 'Las', NULL, FALSE, NULL);`, R('SELECT * FROM ksiazki ORDER BY id', `ResultSetMetaData info = rows.getMetaData();
List<String> objects = new ArrayList<>();
while (rows.next()) {
    List<String> fields = new ArrayList<>();
    for (int i = 1; i <= info.getColumnCount(); i++) fields.add("\\"" + info.getColumnLabel(i).toLowerCase() + "\\": " + json(rows.getObject(i)));
    objects.add("{" + String.join(", ", fields) + "}");
}
System.out.println("[" + String.join(",\\n ", objects) + "]");`) + `
// W aplikacji zamień wiersz na rekord i zostaw to bibliotece Jackson.`, `static String json(Object value) {
    if (value == null || value instanceof Number || value instanceof Boolean) return String.valueOf(value);
    return "\\"" + value.toString().replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n") + "\\"";
}

`) },
    17: { prompt: 'Poruszaj się po wyniku w obie strony: ostatni wiersz, drugi, poprzedni, drugi od końca.', hint: 'TYPE_SCROLL_INSENSITIVE, potem last(), absolute(2), previous(), absolute(-2).', solution: M(UCZ, `try (Statement statement = connection.createStatement(ResultSet.TYPE_SCROLL_INSENSITIVE, ResultSet.CONCUR_READ_ONLY);
     ResultSet rows = statement.executeQuery("SELECT imie FROM uczniowie ORDER BY id")) {
    rows.last();
    System.out.println("wierszy " + rows.getRow() + ", ostatni " + rows.getString(1)); // 4, Jan
    rows.absolute(2);
    System.out.println("drugi " + rows.getString(1));          // Olek
    rows.previous();
    System.out.println("poprzedni " + rows.getString(1));      // Ala
    rows.absolute(-2);
    System.out.println("drugi od końca " + rows.getString(1)); // Ewa
}
` + R('SELECT imie FROM uczniowie', `rows.next();
rows.previous();`).replace(/\}$/, `} catch (SQLException e) {
    System.out.println("zwykły wynik nie umie się cofać: " + e.getSQLState()); // 90128
}`)) },
    18: { prompt: 'Porównaj dwie tabele: stan w sklepie i w magazynie. Wypisz, czego brakuje i co się różni, czytając obie tylko raz.', hint: 'Oba wyniki posortowane po kodzie. Przesuwaj ten, który jest z tyłu. Potrzebne są dwa Statement.', solution: M("CREATE TABLE sklep (kod VARCHAR(5), ile INT); CREATE TABLE magazyn (kod VARCHAR(5), ile INT);\nINSERT INTO sklep VALUES ('A', 5), ('B', 2), ('D', 7); INSERT INTO magazyn VALUES ('A', 5), ('B', 3), ('C', 1), ('D', 7), ('E', 4);", `try (Statement first = connection.createStatement(); Statement second = connection.createStatement();
     ResultSet shop = first.executeQuery("SELECT kod, ile FROM sklep ORDER BY kod"); ResultSet store = second.executeQuery("SELECT kod, ile FROM magazyn ORDER BY kod")) {
    boolean inShop = shop.next(), inStore = store.next();
    while (inShop || inStore) {
        int order = !inShop ? 1 : !inStore ? -1 : shop.getString("kod").compareTo(store.getString("kod"));
        if (order == 0) {
            if (shop.getInt("ile") != store.getInt("ile")) System.out.println(shop.getString("kod") + ": sklep " + shop.getInt("ile") + ", magazyn " + store.getInt("ile"));
            inShop = shop.next();
            inStore = store.next();
        } else if (order < 0) {
            System.out.println(shop.getString("kod") + ": tylko w sklepie");
            inShop = shop.next();
        } else {
            System.out.println(store.getString("kod") + ": tylko w magazynie");
            inStore = store.next();
        }
    }
}`) },
    19: { prompt: 'Zrób z wyniku strumień (Stream), który zamyka wynik, gdy sam zostanie zamknięty.', hint: 'Spliterators.AbstractSpliterator i onClose. Strumień w try.', solution: M(UCZ, `boolean[] closed = {false};
try (Stream<String> names = stream(connection, "SELECT imie FROM uczniowie ORDER BY imie", closed)) {
    System.out.println(names.filter(name -> name.length() == 3).limit(2).toList()); // [Ala, Ewa]
}
System.out.println("wynik zamknięty: " + closed[0]); // true`, `static Stream<String> stream(Connection connection, String sql, boolean[] closed) throws SQLException {
    Statement statement = connection.createStatement();
    ResultSet rows = statement.executeQuery(sql);
    return StreamSupport.stream(new Spliterators.AbstractSpliterator<String>(Long.MAX_VALUE, Spliterator.ORDERED) {
        @Override
        public boolean tryAdvance(Consumer<? super String> action) {
            try {
                if (!rows.next()) return false;
                action.accept(rows.getString(1));
                return true;
            } catch (SQLException e) {
                throw new IllegalStateException(e); // lambda nie może rzucić SQLException
            }
        }
    }, false).onClose(() -> {
        try {
            statement.close(); // zamyka też wynik
            closed[0] = rows.isClosed();
        } catch (SQLException e) {
            throw new IllegalStateException(e);
        }
    });
}

`, ['java.util.Spliterator', 'java.util.Spliterators', 'java.util.function.Consumer', 'java.util.stream.StreamSupport']) },
    20: { prompt: 'Popraw imiona wprost w wyniku: usuń spacje i popraw wielką literę. Porównaj z jednym UPDATE.', hint: 'CONCUR_UPDATABLE, updateString i updateRow. Zapytanie musi zawierać klucz główny.', solution: M("CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(20)); INSERT INTO osoby VALUES (1, ' ala'), (2, 'Olek'), (3, 'EWA ');", `int fixed = 0;
try (Statement statement = connection.createStatement(ResultSet.TYPE_FORWARD_ONLY, ResultSet.CONCUR_UPDATABLE);
     ResultSet rows = statement.executeQuery("SELECT id, imie FROM osoby")) {
    while (rows.next()) {
        String old = rows.getString("imie"), text = old.strip();
        String good = text.substring(0, 1).toUpperCase() + text.substring(1).toLowerCase();
        if (!good.equals(old)) {
            rows.updateString("imie", good);
            rows.updateRow(); // bez tego nic się nie zapisze
            fixed++;
        }
    }
}
System.out.println("poprawione: " + fixed); // 2
` + R("SELECT LISTAGG(imie, ', ') WITHIN GROUP (ORDER BY id) FROM osoby", `rows.next();
System.out.println(rows.getString(1)); // Ala, Olek, Ewa`) + `
// Jedno polecenie robi to samo szybciej: UPDATE osoby SET imie = INITCAP(TRIM(imie)).`) },
    21: { prompt: 'Policz rozkład miliona liczb, nie trzymając ich na liście. Sprawdź, że pamięci wystarcza na sam licznik.', hint: 'SYSTEM_RANGE i tablica dziesięciu liczników.', solution: M('', `int[] buckets = new int[10];
long count = 0;
` + R('SELECT MOD(x * x, 10) FROM SYSTEM_RANGE(1, 1000000)', `while (rows.next()) {
    buckets[rows.getInt(1)]++; // wiersz przeczytany i zapomniany
    count++;
}`) + `
System.out.println("wierszy " + count);
for (int digit = 0; digit < 10; digit++) if (buckets[digit] > 0) System.out.println("kwadrat kończy się na " + digit + ": " + buckets[digit]);
// Policzyć w bazie byłoby jeszcze prościej: SELECT MOD(x * x, 10), COUNT(*) … GROUP BY 1.`) },
    22: { prompt: 'Wczytaj zamówienia ze statusem jako enum. Nieznany status nie może przerwać całego raportu.', hint: 'Zbierz złe wiersze na osobnej liście razem z numerem.', solution: M("CREATE TABLE zamowienia (nr INT, status VARCHAR(20)); INSERT INTO zamowienia VALUES (1, 'NOWE'), (2, 'wyslane'), (3, 'ZGUBIONE'), (4, NULL);", `Map<Status, Integer> counts = new TreeMap<>();
List<String> problems = new ArrayList<>();
` + R('SELECT nr, status FROM zamowienia ORDER BY nr', `while (rows.next()) {
    String text = rows.getString("status");
    try {
        counts.merge(Status.valueOf(String.valueOf(text).toUpperCase()), 1, Integer::sum);
    } catch (IllegalArgumentException e) {
        problems.add("nr " + rows.getInt("nr") + ": " + text);
    }
}`) + `
System.out.println(counts + ", do sprawdzenia " + problems); // {NOWE=1, WYSLANE=1}, [nr 3: ZGUBIONE, nr 4: null]`, `enum Status { NOWE, WYSLANE }

`) },
    23: { prompt: 'Zgrupuj wydatki po miesiącach w Javie, a potem w bazie. Oba wyniki mają być takie same.', hint: 'YearMonth.from(data). W SQL grupuj po FORMATDATETIME albo YEAR i MONTH.', solution: M("CREATE TABLE wydatki (dzien DATE, kwota DECIMAL(8,2));\nINSERT INTO wydatki VALUES (DATE '2026-01-31', 10.50), (DATE '2026-02-01', 20), (DATE '2026-02-28', 5.25), (DATE '2025-02-10', 7);", `Map<String, BigDecimal> inJava = new TreeMap<>(), inDatabase = new TreeMap<>();
` + R('SELECT dzien, kwota FROM wydatki', `while (rows.next()) inJava.merge(YearMonth.from(rows.getObject("dzien", LocalDate.class)).toString(), rows.getBigDecimal("kwota"), BigDecimal::add);`) + '\n' + R("SELECT FORMATDATETIME(dzien, 'yyyy-MM') AS miesiac, SUM(kwota) AS razem FROM wydatki GROUP BY miesiac", `while (rows.next()) inDatabase.put(rows.getString("miesiac"), rows.getBigDecimal("razem"));`) + `
System.out.println(inJava);
System.out.println("zgodne: " + inJava.equals(inDatabase)); // true`, '', ['java.time.YearMonth']) },
    24: { prompt: 'Zamień wiersze na tabelę przestawną: uczniowie w wierszach, przedmioty w kolumnach, brak oceny jako kropka.', hint: 'Mapa imię → (przedmiot → ocena) i zbiór przedmiotów.', solution: M("CREATE TABLE oceny (imie VARCHAR(20), przedmiot VARCHAR(20), ocena INT);\nINSERT INTO oceny VALUES ('Ala', 'mat', 5), ('Ala', 'pol', 4), ('Olek', 'mat', 3), ('Ewa', 'bio', 6);", `Map<String, Map<String, Integer>> table = new TreeMap<>();
Set<String> subjects = new TreeSet<>();
` + R('SELECT imie, przedmiot, ocena FROM oceny', `while (rows.next()) {
    subjects.add(rows.getString("przedmiot"));
    table.computeIfAbsent(rows.getString("imie"), key -> new HashMap<>()).put(rows.getString("przedmiot"), rows.getInt("ocena"));
}`) + `
System.out.print("      ");
for (String subject : subjects) System.out.printf("%4s", subject);
System.out.println();
for (var line : table.entrySet()) {
    System.out.printf("%-6s", line.getKey());
    for (String subject : subjects) System.out.printf("%4s", line.getValue().containsKey(subject) ? line.getValue().get(subject) : ".");
    System.out.println();
}`) },
    25: { prompt: 'Wypisz wynik jako tabelę HTML. Tekst z bazy nie może zadziałać jak znacznik.', hint: 'Zamień &, <, > i cudzysłów na encje.', solution: M("CREATE TABLE opinie (autor VARCHAR(20), tekst VARCHAR(60)); INSERT INTO opinie VALUES ('Ala', 'Tom & Jerry <3'), ('Zły', '<script>alert(1)</script>');", R('SELECT autor, tekst FROM opinie ORDER BY autor', `System.out.println("<table>");
while (rows.next()) System.out.println("  <tr><td>" + safe(rows.getString("autor")) + "</td><td>" + safe(rows.getString("tekst")) + "</td></tr>");
System.out.println("</table>");`), `static String safe(String text) {
    if (text == null) return "";
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\\"", "&quot;"); // & musi być pierwszy
}

`) },
    26: { prompt: 'Przed odczytem raportu sprawdź, czy przyszły wszystkie potrzebne kolumny. Wypisz naraz wszystkie brakujące.', hint: 'Zbiór etykiet z metadanych, bez różnicy wielkości liter.', solution: M(UCZ, `for (String sql : List.of("SELECT id, imie, punkty FROM uczniowie", "SELECT id, imie AS nazwa FROM uczniowie")) {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        Set<String> missing = new TreeSet<>(Set.of("id", "imie", "punkty"));
        ResultSetMetaData info = rows.getMetaData();
        for (int i = 1; i <= info.getColumnCount(); i++) missing.remove(info.getColumnLabel(i).toLowerCase());
        System.out.println(missing.isEmpty() ? "kolumny w porządku" : "brakuje: " + missing); // [imie, punkty]
    }
}`) },
    27: { prompt: 'Napisz metody one, maybe i many: dokładnie jeden wiersz, najwyżej jeden, dowolnie wiele. Zła liczba to wyjątek.', hint: 'Po pierwszym wierszu wywołaj next() jeszcze raz.', solution: M(UCZ, `System.out.println(one(connection, "SELECT imie FROM uczniowie WHERE id = 1"));
System.out.println(maybe(connection, "SELECT imie FROM uczniowie WHERE id = 99"));
System.out.println(many(connection, "SELECT imie FROM uczniowie WHERE klasa = '1b' ORDER BY id"));
for (String sql : List.of("SELECT imie FROM uczniowie WHERE id = 99", "SELECT imie FROM uczniowie")) {
    try {
        one(connection, sql);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}`, `static List<String> many(Connection connection, String sql) throws SQLException {
    List<String> result = new ArrayList<>();
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        while (rows.next()) result.add(rows.getString(1));
    }
    return result;
}

static Optional<String> maybe(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        if (!rows.next()) return Optional.empty();
        String value = rows.getString(1);
        if (rows.next()) throw new IllegalStateException("Miał być jeden wiersz, a jest więcej");
        return Optional.of(value);
    }
}

static String one(Connection connection, String sql) throws SQLException {
    return maybe(connection, sql).orElseThrow(() -> new IllegalStateException("Miał być jeden wiersz, a nie ma żadnego"));
}

`) },
    28: { prompt: 'Zmień tabelę w trakcie czytania wyniku. Sprawdź, czy otwarty wynik zobaczy zmianę.', hint: 'Dwa Statement: jeden czyta, drugi robi UPDATE.', solution: M(UCZ, `try (Statement reader = connection.createStatement(); Statement writer = connection.createStatement();
     ResultSet rows = reader.executeQuery("SELECT imie FROM uczniowie ORDER BY id")) {
    rows.next();
    System.out.println("pierwszy: " + rows.getString(1));
    writer.executeUpdate("UPDATE uczniowie SET imie = 'ZMIANA' WHERE id = 2");
    rows.next();
    System.out.println("drugi w otwartym wyniku: " + rows.getString(1)); // Olek, wynik jest z chwili zapytania
}
` + R('SELECT imie FROM uczniowie WHERE id = 2', `rows.next();
System.out.println("w nowym zapytaniu: " + rows.getString(1)); // ZMIANA`) + `
// H2 trzyma mały wynik w pamięci. Nie buduj na tym programu: najpierw przeczytaj, potem zmieniaj.`) },
    29: { prompt: 'Odczytaj drzewo kategorii z jednej tabeli i wypisz je z wcięciami. Wykonaj tylko jedno zapytanie.', hint: 'Mapa rodzic → dzieci, potem metoda wywołująca samą siebie. Główna kategoria ma rodzica NULL.', solution: M("CREATE TABLE kategorie (id INT, rodzic INT, nazwa VARCHAR(20));\nINSERT INTO kategorie VALUES (1, NULL, 'książki'), (2, 1, 'powieści'), (3, 1, 'komiksy'), (4, 2, 'kryminały'), (5, NULL, 'gry');", `Map<Integer, List<Category>> children = new HashMap<>();
` + R('SELECT id, rodzic, nazwa FROM kategorie ORDER BY nazwa', `while (rows.next()) {
    int parent = rows.getInt("rodzic"); // NULL da 0, a takiego numeru nie ma: tu to wygodne
    children.computeIfAbsent(parent, key -> new ArrayList<>()).add(new Category(rows.getInt("id"), rows.getString("nazwa")));
}`) + `
print(children, 0, "");`, `record Category(int id, String name) { }

static void print(Map<Integer, List<Category>> children, int parent, String indent) {
    for (Category category : children.getOrDefault(parent, List.of())) {
        System.out.println(indent + category.name());
        print(children, category.id(), indent + "  ");
    }
}

`) },
    30: { prompt: 'Zbuduj wyciąg z konta: saldo po każdej operacji, suma każdego dnia, najniższe saldo i ostrzeżenie o debecie.', hint: 'Jeden przebieg po posortowanych wierszach. Pamiętaj o ostatnim dniu.', solution: M("CREATE TABLE operacje (nr INT PRIMARY KEY, dzien DATE, opis VARCHAR(20), kwota DECIMAL(10,2));\nINSERT INTO operacje VALUES (1, DATE '2026-05-01', 'pensja', 3000), (2, DATE '2026-05-01', 'czynsz', -1800), (3, DATE '2026-05-02', 'rower', -1450.50), (4, DATE '2026-05-04', 'zwrot', 300), (5, DATE '2026-05-04', NULL, -20);", `BigDecimal balance = new BigDecimal("100.00"), lowest = balance, daySum = BigDecimal.ZERO;
LocalDate day = null, lowestDay = null;
System.out.println("saldo początkowe " + balance);
` + R('SELECT dzien, opis, kwota FROM operacje ORDER BY dzien, nr', `while (rows.next()) {
    LocalDate current = rows.getObject("dzien", LocalDate.class);
    if (!current.equals(day)) {
        if (day != null) System.out.println("  razem w dniu: " + daySum);
        System.out.println(current);
        day = current;
        daySum = BigDecimal.ZERO;
    }
    BigDecimal amount = rows.getBigDecimal("kwota");
    String title = rows.getString("opis");
    balance = balance.add(amount);
    daySum = daySum.add(amount);
    if (balance.compareTo(lowest) < 0) {
        lowest = balance;
        lowestDay = current;
    }
    System.out.printf("  %-12s %10s %10s%s%n", title == null ? "(bez opisu)" : title, amount, balance, balance.signum() < 0 ? "  debet!" : "");
}`) + `
if (day != null) System.out.println("  razem w dniu: " + daySum);
System.out.println("saldo końcowe " + balance + ", najniższe " + lowest + (lowestDay == null ? "" : " dnia " + lowestDay));`) },
  },
  quiz: {
    1: Q('A', 'Czym jest ResultSet?', ['Wynikiem zapytania, czytanym wiersz po wierszu', 'Listą w pamięci', 'Kopią tabeli', 'Poleceniem, które dopiero zostanie wysłane'], 'Widzisz jeden wiersz naraz, a next() przesuwa się do następnego.'),
    2: Q('A', 'Gdzie stoi kursor zaraz po executeQuery()?', ['Przed pierwszym wierszem', 'Na pierwszym wierszu', 'Na ostatnim wierszu', 'Za ostatnim wierszem, trzeba się cofnąć'], 'Dlatego odczyt bez next() kończy się wyjątkiem.'),
    3: Q('D', 'Co zwraca next(), gdy wierszy już nie ma?', ['null', 'Wyjątek', '-1', 'false'], 'To kończy pętlę while. Kolejne next() też da false.'),
    4: Q('C', 'Od jakiego numeru liczą się kolumny, np. w getString(…)?', ['0', '-1', '1', 'Od numeru kolumny w tabeli'], 'Liczy się kolejność w SELECT, a nie w definicji tabeli.'),
    5: Q('C', 'Co zwraca getInt() dla NULL?', ['null', 'Wyjątek', '0', '-1, czyli znak braku'], 'Typ int nie umie być pusty. To częste źródło złych średnich.'),
    6: Q('C', 'Co powie, że ostatnio przeczytana wartość była NULL?', ['isNull()', 'next()', 'wasNull()', 'getInt() == 0, bo zero to brak'], 'Wywołaj go od razu po odczycie, zanim przeczytasz inną kolumnę.'),
    7: Q('C', 'Który odczyt odda null dla pustej kolumny liczbowej?', ['getInt("wiek")', 'getLong("wiek")', 'getObject("wiek", Integer.class)', 'getDouble("wiek") po rzutowaniu na obiekt'], 'Integer to obiekt, więc może być pusty. Podobnie działa getBigDecimal().'),
    8: Q('C', 'Jak wskazać kolumnę w metodach get…?', ['Tylko nazwą', 'Tylko numerem', 'Nazwą albo numerem', 'Nazwą razem z numerem wiersza'], 'Nazwa jest czytelniejsza i nie psuje się po zmianie kolejności kolumn.'),
    9: Q('A', 'Czy zwykły wynik pozwala wrócić o wiersz?', ['Nie, tylko do przodu', 'Tak, przez previous()', 'Tak, przez next(-1)', 'Tak, ale najwyżej jeden raz'], 'Cofanie trzeba zamówić, tworząc Statement przewijany.'),
    10: Q('C', 'Jak zamówić wynik, po którym można chodzić w obie strony?', ['rows.setScroll(true)', 'ORDER BY SCROLL', 'createStatement(TYPE_SCROLL_INSENSITIVE, CONCUR_READ_ONLY)', 'executeQuery wywołane dwa razy z tym samym tekstem'], 'Typ wyniku wybiera się przy tworzeniu Statement.'),
    11: Z('B', 'Co się stanie?', ['Wypisze mleko', 'SQLException, brak wiersza', 'Wypisze null', 'Wypisze pusty tekst'], 'Kursor stoi jeszcze przed pierwszym wierszem. Zabrakło next().', 'SELECT nazwa FROM zakupy ORDER BY id', 'System.out.println(rows.getString("nazwa"));', { ocz: 'BLAD 02000' }),
    12: Z('C', 'Co wypisze:', ['3', '1', '2', '0'], 'Warunek if zjada pierwszy wiersz, więc pętla liczy tylko dwa pozostałe.', 'SELECT * FROM zakupy', 'int count = 0;\nif (rows.next()) {\n    while (rows.next()) count++;\n}\nSystem.out.println(count);'),
    13: Z('B', 'Cena sera to NULL. Co wypisze:', ['null true', '0 true', '0 false', 'Błąd przy getInt'], 'getInt() oddaje zero, a wasNull() zdradza, że wartości nie było.', "SELECT cena FROM zakupy WHERE nazwa = 'ser'", 'rows.next();\nSystem.out.println(rows.getInt("cena") + " " + rows.wasNull());'),
    14: Z('B', 'Cena sera to NULL. Co wypisze:', ['true', 'false', '0', 'Błąd'], 'wasNull() mówi o ostatnim odczycie, a ostatnia była nazwa, która istnieje.', "SELECT nazwa, cena FROM zakupy WHERE nazwa = 'ser'", 'rows.next();\nint price = rows.getInt("cena");\nString name = rows.getString("nazwa");\nSystem.out.println(rows.wasNull());'),
    15: Z('C', 'Co wypisze:', ['0', 'Błąd', 'null', 'puste miejsce'], 'getObject z klasą Integer umie oddać brak.', "SELECT cena FROM zakupy WHERE nazwa = 'ser'", 'rows.next();\nSystem.out.println(rows.getObject("cena", Integer.class));'),
    16: Z('B', 'Nie ma zakupów o id 99. Co wypisze:', ['true', 'false', 'null', 'Błąd, brak wiersza'], 'Pusty wynik to nie błąd. Po prostu nie ma na co wskazać.', 'SELECT * FROM zakupy WHERE id = 99', 'System.out.println(rows.next());'),
    17: Z('C', 'Nie ma zakupów o id 99. Co wypisze:', ['false', 'Błąd, brak wiersza', '0', 'null'], 'COUNT(*) zawsze oddaje jeden wiersz, także gdy nic nie pasuje.', 'SELECT COUNT(*) FROM zakupy WHERE id = 99', 'rows.next();\nSystem.out.println(rows.getInt(1));'),
    18: Z('B', 'Nie ma zakupów o id 99. Co wypisze:', ['0', 'null', 'false', 'Błąd'], 'SUM z niczego to NULL. getInt(1) zamieniłby to na zero.', 'SELECT SUM(cena) FROM zakupy WHERE id = 99', 'rows.next();\nSystem.out.println(rows.getObject(1));'),
    19: Z('C', 'Co się stanie?', ['Wypisze 1', 'Wypisze null', 'SQLException, nie ma takiej kolumny', 'Baza sama dopisze brakującą kolumnę'], 'W wyniku są tylko kolumny wymienione w SELECT, nawet gdy tabela ma ich więcej.', 'SELECT nazwa FROM zakupy ORDER BY id', 'rows.next();\nSystem.out.println(rows.getInt("id"));', { ocz: 'BLAD 42S22' }),
    20: Z('C', 'Co wypisze:', ['2', 'Błąd, dwie takie nazwy', '1', '12'], 'Przy powtórzonej nazwie dostajesz pierwszą kolumnę. Pomogą aliasy AS.', 'SELECT 1 AS id, 2 AS id', 'rows.next();\nSystem.out.println(rows.getInt("id"));'),
    21: Z('B', 'Co się stanie?', ['Wypisze 4', 'SQLException, zła zamiana', 'Wypisze 0', 'Wypisze 5, bo tyle liter ma mleko'], 'Tekstu „mleko” nie da się zamienić na liczbę.', 'SELECT nazwa FROM zakupy ORDER BY id', 'rows.next();\nSystem.out.println(rows.getInt("nazwa"));', { ocz: 'BLAD 22018' }),
    22: Z('D', 'Co się stanie?', ['Wypisze 3', 'Wypisze 3.0', 'SQLException', 'ClassCastException'], 'COUNT(*) to w Javie Long. Weź getInt(1) albo getObject(1, Integer.class).', 'SELECT COUNT(*) FROM zakupy', 'rows.next();\nInteger count = (Integer) rows.getObject(1);\nSystem.out.println(count);', { ocz: 'BLAD ClassCastException' }),
    23: Z('A', 'Co wypisze:', ['CENA_ZL', 'CENA', 'INTEGER', '4'], 'getColumnLabel() zna alias nadany w zapytaniu. getColumnName() oddałby CENA.', 'SELECT cena AS cena_zl FROM zakupy', 'System.out.println(rows.getMetaData().getColumnLabel(1));'),
    24: J('C', 'Co wypisze:', ['mleko', 'chleb', 'ser', 'Błąd, nie można skakać'], 'Wynik jest przewijany, a last() skacze na ostatni wiersz.', 'Statement statement = connection.createStatement(\n    ResultSet.TYPE_SCROLL_INSENSITIVE, ResultSet.CONCUR_READ_ONLY);\nResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy ORDER BY id");\nrows.last();\nSystem.out.println(rows.getString(1));', [T3]),
    25: Z('B', 'Co się stanie?', ['Wypisze mleko', 'SQLException przy previous()', 'Wypisze chleb', 'Kursor wróci przed pierwszy wiersz'], 'Zwykły wynik idzie tylko w dół. Kilka przejść? Zapisz dane do listy.', 'SELECT nazwa FROM zakupy ORDER BY id', 'rows.next();\nrows.next();\nrows.previous();\nSystem.out.println(rows.getString(1));', { ocz: 'BLAD 90128' }),
    26: Q('D', 'getString() dla pustej kolumny zwraca:', ['""', '"NULL"', 'Wyjątek', 'null'], 'Tekst może być null, więc nie ma tu pułapki z zerem. Jest za to ryzyko NullPointerException.'),
    27: Q('B', 'getBoolean() dla NULL zwraca:', ['null', 'false', 'true', 'Wyjątek o braku wartości'], '„Nie wiadomo” zamienia się w „nie”. Weź getObject("zgoda", Boolean.class).'),
    28: Q('A', 'Średnia ocen wychodzi za niska. Co podejrzewasz?', ['Braki liczone jako zera', 'Zły ORDER BY', 'Za mało kolumn', 'Zbyt szybkie zamknięcie połączenia'], 'AVG w bazie pomija NULL, a pętla z getInt() nie.'),
    29: Q('D', 'Kolumna DATE. Najwygodniejszy odczyt?', ['getString i cięcie', 'getLong', 'getInt("dzien")', 'getObject("dzien", LocalDate.class)'], 'Bez java.sql.Date i bez kłopotów ze strefą czasową.'),
    30: Q('C', 'Kolumna z kwotą. Który odczyt?', ['getDouble', 'getFloat', 'getBigDecimal', 'getInt i dzielenie przez sto na końcu'], 'BigDecimal zachowuje dokładnie to, co jest w bazie, i umie być null.'),
    31: Q('A', 'Numer czy nazwa kolumny w długim zapytaniu?', ['Nazwa, zmiana kolejności jej nie zepsuje', 'Numer, jest krótszy', 'Obojętne, byle inaczej w każdym wierszu', 'Numer, bo nazwy działają tylko w H2'], 'Numer jest dobry przy jednej kolumnie, np. COUNT(*).'),
    32: Q('D', 'Czy wielkość liter w getString("Nazwa") ma znaczenie?', ['Tak', 'Tylko w H2', 'Tylko dla polskich liter', 'Nie'], 'JDBC porównuje nazwy kolumn bez różnicy wielkości liter.'),
    33: Q('A', 'JOIN dwóch tabel, obie mają kolumnę id. Co zrobić?', ['Nadać aliasy: k.id AS klient_id', 'Czytać getInt("k.id")', 'Zmienić nazwę tabeli', 'Wywołać getInt("id") dwa razy z rzędu'], 'Etykieta w wyniku to samo „id”, bez nazwy tabeli.'),
    34: Q('D', 'Jedno zamówienie z trzema pozycjami w JOIN. Ile wierszy?', ['1', '4', '0', '3'], 'Dane zamówienia powtórzą się w każdym. W Javie łączysz je po numerze.'),
    35: Q('B', 'Jak złożyć zamówienia z pozycjami z jednego wyniku?', ['Zapytać osobno o każde', 'Mapa numer → zamówienie', 'Dodać DISTINCT', 'Wziąć tylko pierwszy wiersz z wyniku'], 'Pierwszy wiersz tworzy zamówienie, a każdy dokłada pozycję.'),
    36: Q('D', 'LEFT JOIN: zamówienie bez pozycji. Co jest w kolumnie produkt?', ['Pusty tekst', 'Zero', 'Nie ma takiego wiersza', 'NULL'], 'Sprawdź to, zanim dodasz pozycję, inaczej na liście wyląduje null.'),
    37: Q('A', 'Zamykasz Statement. Co z jego wynikiem?', ['Też jest zamknięty', 'Działa dalej', 'Zapisuje się na dysk', 'Przechodzi do następnego Statement'], 'Dlatego dane przepisz do obiektów wewnątrz bloku try.'),
    38: Q('A', 'Metoda zwraca ResultSet. Czemu to zły pomysł?', ['Ktoś musi pamiętać o zamknięciu, a połączenie czeka', 'Nie skompiluje się', 'Jest za wolny', 'Bo ResultSet można odczytać tylko w main'], 'Oddawaj listę obiektów. Połączenie wróci wtedy do puli od razu.'),
    39: Q('B', 'Wynik ma 5 milionów wierszy. Jak go przetworzyć?', ['Zapisać na liście', 'Czytać i od razu używać, z setFetchSize', 'Wczytać do jednego Stringa', 'Uruchomić program z największą możliwą pamięcią'], 'W pamięci jest wtedy tylko mała porcja. Najlepiej jednak policzyć jak najwięcej w bazie.'),
    40: Q('D', 'Chcesz tylko wiedzieć, czy są wiersze. Najtaniej?', ['Wczytać wszystkie', 'last() i getRow()', 'COUNT(*) z całej tabeli', 'SELECT 1 … LIMIT 1 i next()'], 'Baza skończy po pierwszym trafieniu. Tak samo działa EXISTS.'),
    41: Q('D', 'Potrzebujesz liczby wierszy. Co wybierzesz?', ['Pętlę z licznikiem', 'rows.size()', 'last() i getRow()', 'SELECT COUNT(*)'], 'ResultSet nie ma metody size(). Liczenie w bazie nie przewozi danych.'),
    42: Q('A', 'Co mówi getRow()?', ['Numer bieżącego wiersza, od 1', 'Liczbę wszystkich', 'Klucz główny', 'Zawartość całego wiersza jako tekst'], 'Przed pierwszym next() zwraca 0. Liczby wszystkich wierszy nie zna.'),
    43: Q('C', 'Skąd wziąć liczbę kolumn nieznanego wyniku?', ['rows.length', 'rows.getColumns()', 'rows.getMetaData().getColumnCount()', 'Policzyć przecinki w tekście zapytania'], 'Kolumny czytaj potem od 1 do tej liczby włącznie.'),
    44: Q('A', 'Pętla for (int i = 0; i < count; i++) rows.getString(i). Co jest źle?', ['Kolumny liczą się od 1', 'Powinno być while', 'getString nie zna liczb', 'Trzeba czytać od ostatniej kolumny'], 'Ma być od 1 do count włącznie. Numer 0 rzuci wyjątek.'),
    45: Q('B', 'getColumnLabel() a getColumnName()?', ['To samo', 'Label zna alias, Name kolumnę w tabeli', 'Label jest dla liczb', 'Name działa dopiero po pierwszym next()'], 'Do nagłówków raportu bierz etykietę, bo widać w niej AS z zapytania.'),
    46: Q('C', 'Raport kończy się bez podsumowania ostatniej klasy. Dlaczego?', ['Zły SELECT', 'Brak indeksu', 'Podsumowanie drukuje się tylko przy zmianie klasy', 'Baza ucięła ostatni wiersz wyniku'], 'Po pętli wypisz jeszcze raz sumę ostatniej grupy.'),
    47: Q('A', 'Grupowanie „przy zmianie klucza” wymaga od zapytania:', ['ORDER BY po tym kluczu', 'LIMIT', 'DISTINCT', 'Klucza głównego typu tekstowego'], 'Bez tego ta sama klasa pojawi się w raporcie kilka razy.'),
    48: Q('B', 'Mapę zbudowano z HashMap i raport ma losową kolejność. Co pomoże?', ['Drugie zapytanie', 'LinkedHashMap', 'Większa mapa', 'Zamiana kluczy na wielkie litery'], 'Zachowuje kolejność dodawania, czyli kolejność z ORDER BY.'),
    49: Q('B', 'W lambdzie rows.getString(1) nie kompiluje się. Czemu?', ['Lambda nie zna rows', 'SQLException trzeba złapać w środku', 'getString jest statyczne', 'Lambda działa tylko na zwykłych tekstach'], 'Funkcje ze Stream API nie deklarują tego wyjątku. Zamień go na wyjątek niesprawdzany.'),
    50: Q('C', 'Własny Stream z ResultSet. O czym łatwo zapomnieć?', ['O sortowaniu', 'O liczbie kolumn', 'O zamknięciu, np. przez onClose i try', 'O wywołaniu next() przed utworzeniem'], 'Strumień sam nie wie, że trzyma połączenie z bazą.'),
    51: Q('A', 'Co to jest wynik CONCUR_UPDATABLE?', ['Taki, w którym można zmieniać wiersze', 'Odświeżający się sam', 'Szybszy', 'Taki, który czyta wiele wątków'], 'updateString i updateRow. Rzadko używane, zwykle prościej wysłać UPDATE.'),
    52: Q('C', 'updateString("imie", "Ala") i nic więcej. Co w bazie?', ['Ala', 'NULL', 'Bez zmian', 'Zmieni się dopiero po wyłączeniu programu'], 'Zmianę zapisuje dopiero updateRow(). Do tej chwili istnieje tylko w pamięci programu.'),
    53: Q('A', 'Domyślny ResultSet to:', ['Tylko do przodu i tylko do odczytu', 'Przewijany i do zmian', 'Przewijany, do odczytu', 'Tylko do przodu, ale z zapisem zmian'], 'TYPE_FORWARD_ONLY i CONCUR_READ_ONLY. To najtańszy wariant.'),
    54: Q('B', 'Do stronicowania wyników w sklepie użyjesz:', ['absolute(500)', 'LIMIT w zapytaniu', 'Listy ze wszystkimi produktami', 'Osobnego połączenia dla każdej strony'], 'Przewijanie i tak wymaga znalezienia wszystkich wcześniejszych wierszy.'),
    55: Q('D', 'getInt() na kolumnie z liczbą 3 000 000 000?', ['Wypisze ją', 'Zwróci 0', 'Obetnie do 3', 'Wyjątek, nie mieści się w int'], 'int kończy się na ok. 2,1 miliarda. Użyj getLong().'),
    56: Q('C', 'Kolumna DECIMAL z 3,99 i getInt(). Co dostaniesz?', ['Zawsze 3', 'Zawsze 4', 'Zależy od sterownika', 'Zawsze wyjątek, bo jest przecinek'], 'H2 zaokrągla do 4, inne obcinają do 3. Weź BigDecimal i zdecyduj sam.'),
    57: Q('B', 'Status w bazie to „WYSŁANE”, a enum ma WYSLANE. Co zrobi valueOf?', ['Dopasuje', 'Rzuci IllegalArgumentException', 'Zwróci null', 'Doda nową wartość do enuma'], 'Zdecyduj, co z nieznanym tekstem: osobna lista błędów albo wartość NIEZNANY.'),
    58: Q('D', 'Rekord ma pole int punkty, a kolumna może być pusta. Co zmienić?', ['Nic', 'Nazwę kolumny', 'Typ na String', 'Typ pola na Integer'], 'I czytać przez getObject. Inaczej brak zamieni się w 0.'),
    59: Q('B', 'Gdzie najlepiej trzymać zamianę wiersza na obiekt?', ['W każdej pętli', 'W jednej metodzie, np. read(rows)', 'W main', 'W komentarzu nad definicją tabeli'], 'Nowa kolumna to wtedy zmiana w jednym miejscu.'),
    60: Q('D', 'Metoda read(rows) wywołuje w środku rows.next(). Co się stanie?', ['Nic', 'Będzie szybciej', 'Błąd kompilacji', 'Co drugi wiersz zginie'], 'Przesuwa kursor pętla, a metoda czyta tylko bieżący wiersz.'),
    61: Q('A', 'Zapytanie po e-mailu ma dać jedną osobę, a dało dwie. Co zrobić?', ['Zgłosić błąd i dodać UNIQUE', 'Wziąć pierwszą', 'Dodać LIMIT 1', 'Wybrać losowo, bo obie pasują'], 'LIMIT 1 ukryłby zepsute dane, a ktoś zobaczyłby cudze konto.'),
    62: Q('C', 'Co lepiej zwrócić, gdy osoby nie ma?', ['Pusty obiekt', 'null', 'Optional.empty()', 'Osobę o numerze 0 i pustym imieniu'], 'Kto woła metodę, od razu widzi, że wyniku może nie być.'),
    63: Q('D', 'Metoda zwraca listę, a wyników brak. Co oddać?', ['null', 'Wyjątek', 'Listę z null', 'Pustą listę'], 'Pętla po pustej liście po prostu nic nie zrobi.'),
    64: Q('A', 'Czemu SELECT * bywa kłopotliwe przy odczycie po numerach?', ['Nowa kolumna przesunie numery', 'Jest zabronione', 'Nie zwraca liczb', 'Zwraca wiersze w odwrotnej kolejności'], 'getString(3) zacznie oddawać coś innego. Wymień kolumny i czytaj po nazwach.'),
    65: Q('D', 'Otwarty wynik, a w tym czasie ktoś zmienił tabelę. Co zobaczysz?', ['Zawsze nowe dane', 'Wyjątek', 'Mieszankę', 'Zwykle dane z chwili zapytania'], 'Bazy trzymają obraz z początku zapytania. Świeże dane da nowy SELECT.'),
    66: Q('B', 'Czytasz wynik i tym samym Statement robisz UPDATE. Co z wynikiem?', ['Nic', 'Zamknie się', 'Odświeży się', 'Przesunie się o jeden wiersz dalej'], 'Użyj drugiego Statement albo najpierw przeczytaj wszystko do listy.'),
    67: Q('C', 'Eksport CSV: pole zawiera średnik. Co zrobić?', ['Usunąć średnik', 'Pominąć wiersz', 'Ująć pole w cudzysłów', 'Zamienić go na dwa średniki obok siebie'], 'Cudzysłów w środku podwajasz. Excel to zrozumie.'),
    68: Q('C', 'Pole CSV zaczyna się od „=”. Czemu uważać?', ['Zniknie', 'Zepsuje średniki', 'Excel wykona je jako formułę', 'Baza nie przyjmie takiego tekstu'], 'Ktoś może wpisać formułę w formularzu. Poprzedź taki tekst apostrofem.'),
    69: Q('A', 'Tekst z bazy trafia na stronę HTML. Co zrobić?', ['Zamienić znaki < > & na encje', 'Nic, baza jest bezpieczna', 'Usunąć polskie litery', 'Skrócić każdy tekst do dwudziestu znaków'], 'Inaczej wpisany kiedyś <script> uruchomi się u innych. To atak XSS.'),
    70: Q('D', 'Drzewo kategorii: 200 zapytań o dzieci każdej. Jak lepiej?', ['200 połączeń', 'Większa pula', 'Osobna tabela dla każdego poziomu', 'Jedno zapytanie i mapa rodzic → dzieci'], 'Wszystkie wiersze naraz, a drzewo składasz w pamięci.'),
    71: Q('D', 'Która metoda NIE istnieje w ResultSet?', ['getLong()', 'wasNull()', 'findColumn()', 'size()'], 'Wynik nie zna swojej długości, dopóki nie dojdziesz do końca.'),
    72: Q('A', 'Różnica między getObject(1) a getObject(1, LocalDate.class)?', ['Druga oddaje typ, o który prosisz', 'Żadna', 'Pierwsza jest nowsza', 'Druga działa tylko na ostatnim wierszu'], 'Pierwsza oddaje domyślny typ sterownika, np. java.sql.Date.'),
    73: Q('A', 'Co zwraca getObject(1) dla kolumny DATE w większości sterowników?', ['java.sql.Date', 'String', 'Long', 'Date z pakietu java.time.chrono'], 'Stary typ. Wygodniej od razu poprosić o LocalDate.'),
    74: Q('B', 'TIMESTAMP czytany jako getTimestamp().toString() różni się na dwóch serwerach. Co podejrzewasz?', ['Zły dysk', 'Różne strefy czasowe', 'Za długi tekst', 'Różne wersje systemu plików'], 'Dla chwil używaj TIMESTAMP WITH TIME ZONE i OffsetDateTime.'),
    75: Q('D', 'CHAR(10) z tekstem „Ala”. Co może oddać getString()?', ['"Ala" zawsze', 'null', '"A"', '"Ala" i siedem spacji'], 'CHAR dopełnia spacjami. Do zwykłych tekstów używaj VARCHAR.'),
    76: Q('A', 'Test sprawdza listę z zapytania bez ORDER BY. Co grozi?', ['Raz przejdzie, raz nie', 'Nic', 'Błąd kompilacji', 'Test będzie zawsze pokazywał sukces'], 'Baza nie obiecuje żadnej kolejności. Dodaj ORDER BY albo porównuj zbiory.'),
    77: Q('D', 'Ile razy można przejść po zwykłym ResultSet?', ['Bez ograniczeń', 'Dwa', 'Tyle, ile ma wierszy', 'Raz'], 'Drugi raz to nowe zapytanie albo lista w pamięci.'),
    78: Q('D', 'Pierwszy getString(3), potem getString(1). Czy to problem?', ['Nigdy nie działa', 'Zamyka wynik', 'Zmienia dane', 'Zwykle nie, ale niektóre sterowniki wolą po kolei'], 'Najbardziej przenośnie: kolumny od lewej do prawej, każda jeden raz.'),
    79: Q('C', 'Kolumna BLOB ze zdjęciem 200 MB. Jak czytać?', ['getString', 'getBytes', 'getBinaryStream i kopiowanie po kawałku', 'getInt w pętli dla każdego bajta osobno'], 'getBytes() wczytałby całość do pamięci naraz.'),
    80: Q('B', 'Lista z bazy ma same te same obiekty. Typowy błąd?', ['Brak ORDER BY', 'Jeden obiekt utworzony przed pętlą', 'Za mała lista', 'Zły typ klucza głównego w tabeli'], 'Nowy obiekt twórz w każdym obrocie. Z rekordem ten błąd się nie zdarzy.'),
    81: Q('B', 'Zapytanie trwa 10 ms, a odczyt 20 s. Czego szukać?', ['Zepsutego sterownika', 'Ogromnej liczby wierszy lub zapytań w pętli', 'Złego hasła', 'Zbyt krótkich nazw kolumn w tabeli'], 'Pobierz tylko potrzebne kolumny i wiersze.'),
    82: Q('B', 'Po co wypisywać kolumny zamiast SELECT *, gdy tabela ma opis 100 kB?', ['Dla urody', 'Opis nie pojedzie przez sieć', 'Baza tego wymaga', 'Żeby można było użyć metody next()'], 'Na liście produktów opis i tak się nie pokaże.'),
    83: Q('D', 'Wynik mapujesz na List<Map<String, Object>>. Jaka wada?', ['Nie działa z NULL', 'Traci kolejność zawsze', 'Jest zabronione', 'Literówka w nazwie wyjdzie dopiero w działaniu'], 'Rekord sprawdzi nazwy i typy podczas kompilacji.'),
    84: Q('D', 'Kiedy mapa zamiast rekordu ma sens?', ['Zawsze', 'Przy logowaniu', 'Gdy są daty', 'Gdy kolumny poznajesz dopiero w trakcie, np. w konsoli SQL'], 'Do zwykłych danych aplikacji bierz rekord.'),
    85: Q('D', 'Co się stanie, gdy w while (rows.next()) wyjdziesz przez break?', ['Wyjątek', 'Stracisz dane', 'Reszta się przeczyta', 'Nic złego, try i tak zamknie wynik'], 'Ale lepiej poprosić bazę o mniej wierszy przez LIMIT.'),
    86: Q('D', 'Spring RowMapper: co dostaje metoda mapRow?', ['Połączenie', 'Tekst SQL', 'Listę wierszy', 'ResultSet stojący na bieżącym wierszu'], 'next() wywołuje Spring. Ty tylko czytasz kolumny.'),
    87: Q('A', 'Co zrobi JPA zamiast Ciebie?', ['Zamieni wiersze na obiekty', 'Usunie potrzebę SQL na serwerze', 'Zastąpi bazę', 'Przyspieszy każde zapytanie dwa razy'], 'Pod spodem nadal jest ResultSet, więc te same zasady o NULL i typach.'),
    88: Q('D', 'Encja ma pole int, a w kolumnie jest NULL. Co zrobi Hibernate?', ['Wpisze 0', 'Pominie wiersz', 'Zmieni bazę', 'Zwykle rzuci wyjątek przy odczycie'], 'Lepiej niż ciche zero. Pole zmień na Integer.'),
    89: Q('C', 'Wynik ma kolumnę SUM(cena). Jak ją wygodnie odczytać?', ['getInt("SUM")', 'getInt("cena")', 'SUM(cena) AS razem i getInt("razem")', 'Bez aliasu nie da się jej odczytać wcale'], 'Bez aliasu zostaje numer kolumny albo nazwa zależna od bazy.'),
    90: Q('C', 'Kolejne wiersze porównujesz z poprzednim. Co jest potrzebne na starcie?', ['previous()', 'Wynik przewijany', 'Zmienna z null, bo poprzedniego jeszcze nie ma', 'Drugie zapytanie z numerem o jeden mniejszym'], 'Pierwszy wiersz tylko zapamiętujesz. W SQL to samo zrobi funkcja LAG().'),
    91: Q('D', 'Rekrutacja: „co zwróci getInt dla NULL?”', ['null', 'Wyjątek', '-1', '0, a wasNull() powie true'], 'Dodaj, że wolisz getObject(…, Integer.class).'),
    92: Q('C', 'Rekrutacja: „gdzie stoi kursor na początku?”', ['Na pierwszym wierszu', 'Na ostatnim', 'Przed pierwszym wierszem', 'Zależy od liczby kolumn w wyniku'], 'Dzięki temu jedna pętla while obsługuje też pusty wynik.'),
    93: Q('B', 'Rekrutacja: „jak wczytać milion wierszy?”', ['getAll()', 'Porcjami, bez trzymania wszystkiego w pamięci', 'Dużą listą', 'Milionem zapytań o pojedynczy wiersz'], 'setFetchSize i przetwarzanie w pętli, a najlepiej obliczenia w bazie.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['ResultSet zna swoją liczbę wierszy', 'next() przesuwa kursor', 'Kolumny liczą się od 1', 'Pusty wynik to nie wyjątek'], 'Nie ma metody size(). Liczbę da COUNT(*) albo przejście do końca.'),
    95: Q('B', 'Cena 0 zł na stronie sklepu, choć w bazie jest pusta. Co poprawić?', ['Wpisać do bazy 0', 'Odczyt przez getBigDecimal i komunikat „zapytaj o cenę”', 'Ukryć produkt na zawsze', 'Zamienić getInt na getDouble w tym miejscu'], 'getDouble() też zamieniłby brak na zero.'),
    96: Q('A', 'Ułóż poprawną kolejność.', ['executeQuery, next, get…, close', 'next, executeQuery, get…', 'executeQuery, get…, next, close', 'executeQuery, close, next, get…'], 'Najpierw krok do wiersza, potem odczyt.'),
    97: Q('B', 'Kto powinien przesuwać kursor?', ['Metoda zamieniająca wiersz na obiekt', 'Jedna pętla while', 'Każdy, kto dostanie rows', 'Sterownik po każdym odczycie kolumny'], 'Jedno miejsce z next() i żaden wiersz nie zginie.'),
    98: Q('B', 'Kolumna „wiek” zawiera NULL i 0. Co pozwoli je odróżnić?', ['getInt', 'getObject z Integer.class', 'getDouble', 'getInt wywołane dwa razy z rzędu'], 'Brak da null, a zero 0. Drugi sposób to getInt() i od razu wasNull().'),
    99: Q('A', 'Najlepszy nawyk przy kolumnach, które mogą być puste?', ['Typ obiektowy i jasna decyzja, co pokazać', 'Zawsze zero', 'Pomijać takie wiersze', 'Zapisywać w bazie tekst „brak danych”'], 'Kreska, „nie podano” albo pominięcie w średniej. Byle świadomie.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Krok, odczyt, sprawdzenie braku, zamknięcie', 'Odczyt, krok, zamknięcie', 'Wczytaj wszystko, potem pomyśl', 'Zawsze używaj getInt i numerów kolumn'], 'Ten sam rytm znajdziesz w Springu i Hibernate, tylko schowany.'),
  },
  grafiki: [
    { plik: 'q-gubi', pytania: [12, 60, 97], svg: ['tabele', { title: 'if (rows.next()) { while (rows.next()) … }',
      alt: 'Pierwsze next w if przechodzi na mleko i nikt go nie czyta. Pętla widzi dopiero chleb i ser.',
      tables: [{ name: 'trzy wiersze', cols: ['kto wywołał next()', 'wiersz', 'przeczytany?'], rows: [['if', 'mleko', 'nie'], ['while', 'chleb', 'tak'], ['while', 'ser', 'tak'], ['while', 'koniec', '']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok' } }], note: 'Każde next() to krok. Wołaj je tylko w jednym miejscu.' }] },
    { plik: 'q-join', pytania: [34, 35, 36], svg: ['tabele', { title: 'Z wierszy LEFT JOIN robią się zamówienia',
      alt: 'Cztery wiersze: Ala mleko, Ala ser, Olek NULL, Ewa chleb. Powstają trzy zamówienia, a Olek ma pustą listę.',
      tables: [{ name: 'wynik zapytania', cols: ['nr', 'klient', 'produkt'], rows: [['1', 'Ala', 'mleko'], ['1', 'Ala', 'ser'], ['2', 'Olek', 'NULL'], ['3', 'Ewa', 'chleb']], cell: { '2,2': 'host' } }, { name: 'obiekty w Javie', cols: ['nr', 'produkty'], rows: [['1', '[mleko, ser]'], ['2', '[]'], ['3', '[chleb]']], tone: 'ok' }], arrow: 'mapa', note: 'Kluczem mapy jest numer zamówienia.' }] },
    { plik: 'q-pusto', pytania: [16, 17, 18, 63], svg: ['tabele', { title: 'Nic nie pasuje do WHERE. Co przyjdzie?',
      alt: 'Zwykły SELECT nie daje wierszy, COUNT daje jeden wiersz z zerem, SUM jeden wiersz z NULL.',
      tables: [{ name: '… WHERE id = 99', cols: ['zapytanie', 'pierwsze next()', 'wartość'], rows: [['SELECT nazwa', 'false', 'nie ma wiersza'], ['SELECT COUNT(*)', 'true', '0'], ['SELECT SUM(cena)', 'true', 'NULL']], cell: { '0,1': 'host', '1,1': 'ok', '2,1': 'ok', '2,2': 'host' } }], note: 'Funkcje liczące bez GROUP BY zawsze oddają jeden wiersz.' }] },
    { plik: 'q-typy', pytania: [7, 29, 30, 58], svg: ['tabele', { title: 'Kolumna i jej odczyt', alt: 'INT z brakami czytaj przez getObject Integer, DECIMAL przez getBigDecimal, DATE przez getObject LocalDate, BOOLEAN z brakami przez getObject Boolean.',
      tables: [{ name: 'co wybrać', cols: ['kolumna', 'odczyt', 'gdy NULL'], rows: [['INT NOT NULL', 'getInt', 'nie wystąpi'], ['INT', 'getObject(…, Integer.class)', 'null'], ['DECIMAL', 'getBigDecimal', 'null'], ['DATE', 'getObject(…, LocalDate.class)', 'null'], ['INT', 'getInt', '0, uwaga']], cell: { '1,2': 'ok', '2,2': 'ok', '3,2': 'ok', '4,2': 'no' } }], note: 'Typ pola w rekordzie też musi umieć być pusty.' }] },
    { plik: 'q-alias', pytania: [20, 33, 45, 89], svg: ['tabele', { title: 'Dwie kolumny „id” po JOIN',
      alt: 'Bez aliasów getInt id oddaje zawsze 1, czyli id ucznia. Z aliasami dostępne są obie wartości.',
      tables: [{ name: 'SELECT *', cols: ['id', 'imie', 'id', 'imie'], rows: [['1', 'Ala', '70', 'pani Maj']], cell: { '0,0': 'ok', '0,1': 'ok', '0,2': 'no', '0,3': 'no' }, tone: 'no' }, { name: 'z AS', cols: ['uczen_id', 'wychowawca_id'], rows: [['1', '70']], cell: { '0,0': 'ok', '0,1': 'ok' }, tone: 'ok' }], arrow: 'AS', note: 'Po lewej getInt("id") zawsze trafi w pierwszą kolumnę.' }] },
  ],
};
