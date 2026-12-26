// 09/08 SELECT z Javy: jeden albo wiele, Optional, liczenie w bazie, strony, N+1, uprawnienia, raporty, wyszukiwarka, pamiec podreczna
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const FILMY = "CREATE TABLE filmy (id INT PRIMARY KEY, tytul VARCHAR(30), gatunek VARCHAR(10), rok INT, ocena DECIMAL(3,1));\nINSERT INTO filmy VALUES (1, 'Rejs', 'komedia', 1970, 8.1), (2, 'Miś', 'komedia', 1980, 8.0), (3, 'Ida', 'dramat', 2013, 7.4), (4, 'Vabank', 'krymi', 1981, 8.2), (5, 'Dług', 'dramat', 1999, 8.1), (6, 'Nowy', 'dramat', 2026, NULL);";
const POM = `interface Reader<T> {
    T read(ResultSet rows) throws SQLException;
}

static <T> List<T> list(Connection connection, Reader<T> reader, String sql, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        try (ResultSet rows = statement.executeQuery()) {
            List<T> result = new ArrayList<>();
            while (rows.next()) result.add(reader.read(rows));
            return result;
        }
    }
}

static List<String> texts(Connection connection, String sql, Object... values) throws SQLException {
    return list(connection, rows -> rows.getString(1), sql, values);
}

`;
const KF = tab('filmy', 'id INT, tytul VARCHAR(20), rok INT, ocena INT', [[1, 'Rejs', 1970, 8], [2, 'Miś', 1980, 8], [3, 'Ida', 2013, 7], [4, 'Nowy', 2026, null]]);
const Z = (l, q, o, e, sql, java, sp) => J(l, q, o, e, `ResultSet rows = connection.createStatement().executeQuery("${sql}");\n${java || 'while (rows.next()) System.out.println(rows.getString(1));'}`, [KF], sp);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Lista zamówień otwiera się 12 sekund. Program pobiera wszystkie wiersze, wybiera w Javie dwadzieścia i dla każdego pyta bazę jeszcze raz o klienta. W tej lekcji nauczysz się pytać tak, żeby baza oddała dokładnie to, co pokażesz na ekranie.' },
    { naglowek: 'SELECT w JDBC — dwa główne scenariusze', nowyNaglowek: 'Jeden wiersz albo wiele', tekst: 'Szukasz po numerze: wynik jest albo go nie ma, więc metoda oddaje `Optional`. Prosisz o listę: wynik ma zero, jeden lub sto wierszy, więc oddajesz `List`, czasem pustą. Trzeci rodzaj pytania to jedna liczba: ile, suma, czy istnieje.' },
    { naglowek: 'findById vs findAll jako szukanie w segregatorze', nowyNaglowek: 'Pytanie w bibliotece', tekst: 'Możesz poprosić o „Lalkę”, a bibliotekarz przyniesie ją albo powie, że nie ma. Możesz poprosić o nowe kryminały z tego roku i dostać dziesięć. Nikt rozsądny nie prosi o wszystkie książki, żeby samemu przejrzeć je w domu.' },
    { naglowek: 'Dwie ścieżki odczytu', nowyNaglowek: 'Kto ma wybierać wiersze?', tekst: 'Baza ma indeksy i dane na miejscu. Java dostaje je dopiero po podróży:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Dwadzieścia najnowszych z miliona zamówień',
      alt: 'Wybieranie w Javie wymaga przesłania miliona wierszy, a ORDER BY z LIMIT dwudziestu.',
      tables: [{ name: 'co jedzie przez sieć', cols: ['sposób', 'wierszy', 'pamięć w Javie'], rows: [['wszystko i sort w Javie', '1 000 000', 'setki MB'], ['ORDER BY … LIMIT 20', '20', 'kilka kB']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'ok', '1,2': 'ok' } }], note: 'WHERE, ORDER BY i LIMIT to praca bazy. Java dostaje gotową stronę.' }] } },
    { naglowek: 'findById — jeden rekord jako Optional', nowyNaglowek: 'Praktyka: znajdź po numerze', tekst: '`Optional` przypomina, że wyniku może nie być:', kod: `Optional<Film> find(int id) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(
            "SELECT id, tytul, rok FROM filmy WHERE id = ?")) {
        statement.setInt(1, id);
        try (ResultSet rows = statement.executeQuery()) {
            return rows.next() ? Optional.of(read(rows)) : Optional.empty();
        }
    }
}

Film film = find(7).orElseThrow(() -> new NoSuchElementException("Nie ma filmu 7"));` },
    { naglowek: 'findAll — lista rekordów i wspólne mapowanie', nowyNaglowek: 'Praktyka: strona wyników', tekst: 'Sortowanie musi być jednoznaczne, dlatego na końcu stoi `id`:', kod: `SELECT id, tytul, rok
FROM filmy
WHERE gatunek = ?
ORDER BY rok DESC, id DESC
LIMIT 20 OFFSET 40            -- trzecia strona po 20

-- przy dalekich stronach szybciej: „dalej od tego miejsca”
WHERE gatunek = ? AND (rok, id) < (?, ?)
ORDER BY rok DESC, id DESC
LIMIT 20` },
    { naglowek: 'Bezpieczne odbieranie wyniku z Optional', nowyNaglowek: 'Zapytanie w pętli, czyli N+1', tekst: 'Jedno zapytanie o listę i po jednym na każdy jej element:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Lista 100 zamówień z nazwą klienta. Sieć: 2 ms na pytanie',
      alt: 'Pytanie o klienta w pętli to 101 zapytań i 202 ms. IN to 2 zapytania i 4 ms, a JOIN jedno i 2 ms.',
      tables: [{ name: 'ile razy pytamy', cols: ['sposób', 'zapytań', 'sama sieć'], rows: [['klient w pętli', '101', '202 ms'], ['klienci przez IN (…)', '2', '4 ms'], ['JOIN klienci', '1', '2 ms']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'ok', '1,2': 'ok', '2,1': 'ok', '2,2': 'ok' } }], note: 'U siebie z trzema wierszami tego nie zauważysz.' }] } },
    { naglowek: 'Filtrowanie, sortowanie i paginacja — rób to w SQL, nie w Javie', nowyNaglowek: 'Praktyka: liczby z bazy', tekst: 'Jedno zapytanie potrafi oddać cały pasek statystyk:', kod: `SELECT COUNT(*) AS wszystkie,
       COUNT(*) FILTER (WHERE status = 'nowe') AS nowe,
       COALESCE(SUM(kwota), 0) AS razem,
       MAX(dzien) AS ostatnie
FROM zamowienia
WHERE klient_id = ?

SELECT EXISTS (SELECT 1 FROM zamowienia WHERE klient_id = ?)    -- czy w ogóle coś kupił?` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Lista z wyszukiwarką, sortowaniem i stronami.\n- `findById` i `Page` w Spring Data.\n- Raport dla szefa: sumy po miesiącach.\n- „Podpowiedzi” pod polem wyszukiwania.' },
    { naglowek: 'Pułapka: Optional.get() bez sprawdzenia obecności', nowyNaglowek: 'Pułapki', tekst: '- `get()` na pustym `Optional` rzuca `NoSuchElementException`.\n- Strony bez jednoznacznego `ORDER BY` powtarzają lub gubią wiersze.\n- `BETWEEN` z godzinami gubi ostatni dzień miesiąca.\n- `orElse(new …)` tworzy obiekt zawsze, także niepotrzebnie.\n- Brak filtra po właścicielu pokazuje cudze dane.' },
    { naglowek: 'Bezpośrednie get() na Optional', nowyNaglowek: 'Źle: wszystko do Javy, a potem pytania w pętli', tekst: 'Trzy błędy w pięciu linijkach:', kod: `List<Order> orders = findAll();                              // cała tabela
orders.removeIf(order -> order.customerId() != userId);      // wybieranie w Javie
for (Order order : orders) {
    Customer customer = findCustomer(order.customerId()).get();   // zapytanie w pętli i get()
    System.out.println(order.number() + " " + customer.name());
}` },
    { naglowek: 'Poprawka: orElseThrow z czytelnym wyjątkiem', nowyNaglowek: 'Dobrze: jedno pytanie o to, co widać na ekranie', tekst: 'Osobny mały rekord na potrzeby listy:', kod: `record OrderLine(int number, String customer, BigDecimal total) { }

SELECT z.nr, k.nazwa, z.kwota
FROM zamowienia z JOIN klienci k ON k.id = z.klient_id
WHERE z.klient_id = ?
ORDER BY z.nr DESC
LIMIT 20` },
    { naglowek: 'Kiedy Optional, kiedy List, kiedy paginacja', nowyNaglowek: 'Kiedy co oddać', tekst: '- Szukanie po kluczu: `Optional`.\n- Lista, która może urosnąć: strona, czyli `LIMIT`.\n- Tylko „czy jest”: `boolean` z `EXISTS`.\n- Tylko liczba: `COUNT` albo `SUM` w bazie.\n- Eksport wszystkiego: czytanie po kolei, bez listy.' },
    { naglowek: 'Podsumowanie', tekst: 'Jeden wiersz to `Optional`, wiele to `List`, a pytanie „ile” albo „czy” to liczba z bazy. Filtrowanie, sortowanie i strony zostaw SQL. Nie pytaj w pętli. Do każdego zapytania o prywatne dane dodaj warunek, do kogo należą.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz find(id) i sprawdź film, który jest, oraz film, którego nie ma. Nie używaj get().', hint: 'map, orElse i orElseThrow.', solution: M(FILMY, `System.out.println(find(connection, 3).map(Film::title).orElse("nie ma takiego filmu"));  // Ida
System.out.println(find(connection, 99).map(Film::title).orElse("nie ma takiego filmu")); // nie ma
try {
    find(connection, 99).orElseThrow(() -> new NoSuchElementException("Nie ma filmu 99"));
} catch (NoSuchElementException e) {
    System.out.println(e.getMessage());
}`, POM + `record Film(int id, String title, int year) { }

static Optional<Film> find(Connection connection, int id) throws SQLException {
    return list(connection, rows -> new Film(rows.getInt("id"), rows.getString("tytul"), rows.getInt("rok")), "SELECT id, tytul, rok FROM filmy WHERE id = ?", id).stream().findFirst();
}

`, ['java.util.NoSuchElementException']) },
    2: { prompt: 'Pokaż trzy najlepsze filmy gatunku. Filmy bez oceny mają być na końcu, a remisy rozstrzyga tytuł.', hint: 'ORDER BY ocena DESC NULLS LAST, tytul LIMIT ?.', solution: M(FILMY, `for (String genre : List.of("dramat", "komedia", "western")) {
    System.out.println(genre + ": " + texts(connection, "SELECT tytul FROM filmy WHERE gatunek = ? ORDER BY ocena DESC NULLS LAST, tytul LIMIT ?", genre, 3));
} // [Dług, Ida, Nowy], [Rejs, Miś], []`, POM) },
    3: { prompt: 'Porównaj wybieranie w Javie i w bazie: 20 najnowszych ze 100 000 wierszy. Policz wiersze, które przyjechały.', hint: 'Obie listy mają być równe.', solution: M('CREATE TABLE zamowienia AS SELECT x AS nr, MOD(x * 7919, 100003) AS chwila FROM SYSTEM_RANGE(1, 100000);', `long start = System.nanoTime();
List<int[]> all = list(connection, rows -> new int[]{rows.getInt(1), rows.getInt(2)}, "SELECT nr, chwila FROM zamowienia");
List<Integer> inJava = all.stream().sorted((a, b) -> Integer.compare(b[1], a[1])).limit(20).map(row -> row[0]).toList();
long slow = (System.nanoTime() - start) / 1_000_000;
start = System.nanoTime();
List<Integer> inDatabase = list(connection, rows -> rows.getInt(1), "SELECT nr FROM zamowienia ORDER BY chwila DESC LIMIT 20");
System.out.println("te same: " + inJava.equals(inDatabase) + ", wierszy " + all.size() + " i " + inDatabase.size());
System.out.println("Java " + slow + " ms, baza " + (System.nanoTime() - start) / 1_000_000 + " ms");`, POM) },
    4: { prompt: 'Zrób stronę wyników z informacją „strona 2 z 3, razem 6”. Numer spoza zakresu przytnij do ostatniej strony.', hint: 'Osobne COUNT(*). Liczba stron to (razem + rozmiar - 1) / rozmiar.', solution: M(FILMY, `for (int number : new int[]{1, 2, 9}) System.out.println(page(connection, number, 4));`, POM + `record Page(List<String> items, int number, int pages, long total) { }

static Page page(Connection connection, int number, int size) throws SQLException {
    long total = list(connection, rows -> rows.getLong(1), "SELECT COUNT(*) FROM filmy").get(0);
    int pages = Math.max(1, (int) ((total + size - 1) / size));
    int valid = Math.min(Math.max(number, 1), pages);
    return new Page(texts(connection, "SELECT tytul FROM filmy ORDER BY rok, id LIMIT ? OFFSET ?", size, (valid - 1) * size), valid, pages, total);
}

`) },
    5: { prompt: 'Pokaż, jak nowy wiersz przesuwa strony z OFFSET, i napraw to stronicowaniem „dalej od tego miejsca”.', hint: 'Między stroną 1 a 2 dodaj nowszy wiersz. WHERE nr < ostatni.', solution: M('CREATE TABLE wpisy AS SELECT x AS nr FROM SYSTEM_RANGE(1, 9);', `List<String> first = texts(connection, "SELECT nr FROM wpisy ORDER BY nr DESC LIMIT 3");
connection.createStatement().execute("INSERT INTO wpisy VALUES (10)"); // ktoś dodał nowy wpis
System.out.println("strona 1: " + first);                                                                        // [9, 8, 7]
System.out.println("OFFSET 3: " + texts(connection, "SELECT nr FROM wpisy ORDER BY nr DESC LIMIT 3 OFFSET 3"));   // [7, 6, 5], 7 drugi raz
System.out.println("od miejsca: " + texts(connection, "SELECT nr FROM wpisy WHERE nr < ? ORDER BY nr DESC LIMIT 3", Integer.valueOf(first.get(2)))); // [6, 5, 4]`, POM) },
    6: { prompt: 'Pobierz stronę tak, by bez COUNT(*) wiedzieć, czy pokazać przycisk „Pokaż więcej”.', hint: 'Poproś o jeden wiersz więcej, niż pokażesz.', solution: M(FILMY, `int size = 4, after = 0;
boolean more = true;
while (more) {
    List<Integer> ids = list(connection, rows -> rows.getInt(1), "SELECT id FROM filmy WHERE id > ? ORDER BY id LIMIT ?", after, size + 1);
    more = ids.size() > size;
    List<Integer> shown = ids.subList(0, Math.min(size, ids.size()));
    System.out.println(shown + (more ? " [Pokaż więcej]" : " koniec listy"));
    if (!shown.isEmpty()) after = shown.get(shown.size() - 1);
}`, POM) },
    7: { prompt: 'Znajdź zapytania w pętli (N+1): policz je, a potem zamień na jedno z JOIN i na dwa z IN.', hint: 'Licznik zwiększaj w metodzie, która wysyła SQL.', solution: M("CREATE TABLE klienci (id INT PRIMARY KEY, nazwa VARCHAR(20)); INSERT INTO klienci SELECT x, 'klient' || x FROM SYSTEM_RANGE(1, 5);\nCREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 5) + 1 AS klient FROM SYSTEM_RANGE(1, 50);", `List<String> loop = new ArrayList<>();
for (int[] order : ask(connection, rows -> new int[]{rows.getInt(1), rows.getInt(2)}, "SELECT nr, klient FROM zamowienia ORDER BY nr")) {
    loop.add(order[0] + " " + ask(connection, rows -> rows.getString(1), "SELECT nazwa FROM klienci WHERE id = ?", order[1]).get(0));
}
System.out.println("pętla: zapytań " + count); // 51
count = 0;
List<String> join = ask(connection, rows -> rows.getInt(1) + " " + rows.getString(2), "SELECT z.nr, k.nazwa FROM zamowienia z JOIN klienci k ON k.id = z.klient ORDER BY z.nr");
System.out.println("JOIN: zapytań " + count + ", to samo: " + join.equals(loop)); // 1
count = 0;
List<int[]> orders = ask(connection, rows -> new int[]{rows.getInt(1), rows.getInt(2)}, "SELECT nr, klient FROM zamowienia ORDER BY nr");
Object[] ids = orders.stream().map(order -> order[1]).distinct().toArray();
Map<Integer, String> names = new HashMap<>();
ask(connection, rows -> names.put(rows.getInt(1), rows.getString(2)), "SELECT id, nazwa FROM klienci WHERE id IN (" + String.join(", ", Collections.nCopies(ids.length, "?")) + ")", ids);
System.out.println("IN: zapytań " + count + ", to samo: " + orders.stream().map(order -> order[0] + " " + names.get(order[1])).toList().equals(loop)); // 2`, POM + `static int count;

static <T> List<T> ask(Connection connection, Reader<T> reader, String sql, Object... values) throws SQLException {
    count++;
    return list(connection, reader, sql, values);
}

`) },
    8: { prompt: 'Pobierz zamówienie tylko wtedy, gdy należy do zalogowanej osoby. Cudze ma wyglądać jak nieistniejące.', hint: 'Warunek właściciela w tym samym WHERE co numer.', solution: M("CREATE TABLE zamowienia (nr INT PRIMARY KEY, wlasciciel VARCHAR(10), kwota INT); INSERT INTO zamowienia VALUES (1, 'ala', 50), (2, 'olek', 900);", `for (int number : new int[]{1, 2, 3}) {
    System.out.println("ala prosi o " + number + ": " + find(connection, number, "ala").map(sum -> "200, " + sum + " zł").orElse("404"));
}
// 404 zamiast 403: nie zdradzamy, że zamówienie nr 2 istnieje.`, POM + `static Optional<Integer> find(Connection connection, int number, String user) throws SQLException {
    return list(connection, rows -> rows.getInt(1), "SELECT kwota FROM zamowienia WHERE nr = ? AND wlasciciel = ?", number, user).stream().findFirst();
}

`) },
    9: { prompt: 'Zrób wyszukiwarkę po tytule i gatunku naraz, bez różnicy wielkości liter i polskich znaków.', hint: 'Zapisana kolumna pomocnicza bez ogonków. Tę samą metodą popraw wpisany tekst.', solution: M('CREATE TABLE filmy (tytul VARCHAR(30), gatunek VARCHAR(20), szukaj VARCHAR(60));', `for (String[] film : new String[][]{{"Żółta łódź", "Przygoda"}, {"Dług", "Dramat"}, {"Miś", "Komedia"}}) {
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO filmy VALUES (?, ?, ?)")) {
        insert.setString(1, film[0]);
        insert.setString(2, film[1]);
        insert.setString(3, simple(film[0] + " " + film[1]));
        insert.executeUpdate();
    }
}
for (String text : List.of("ZOLTA", "mis", "dra", "kosmos")) {
    System.out.println(text + ": " + texts(connection, "SELECT tytul FROM filmy WHERE szukaj LIKE ? ORDER BY tytul", "%" + simple(text) + "%"));
}`, POM + `static String simple(String text) {
    return Normalizer.normalize(text, Normalizer.Form.NFD).replaceAll("\\\\p{M}", "").replace('ł', 'l').replace('Ł', 'L').toLowerCase(Locale.ROOT); // ł nie rozkłada się na l i ogonek
}

`, ['java.text.Normalizer', 'java.util.Locale']) },
    10: { prompt: 'Zrób podpowiedzi pod polem wyszukiwania: najwyżej pięć, najpopularniejsze na górze, dopiero od dwóch liter.', hint: 'LIKE ? z wartością „tekst%”, żeby pomógł indeks.', solution: M("CREATE TABLE hasla (tekst VARCHAR(20) PRIMARY KEY, ile INT); INSERT INTO hasla VALUES ('java', 900), ('javascript', 700), ('jajko', 40), ('jazz', 300), ('jacht', 90), ('jabłko', 120), ('jawor', 5);", `for (String typed : List.of("j", "ja", "jav", " JA ")) System.out.println("[" + typed + "] " + suggest(connection, typed));`, POM + `static List<String> suggest(Connection connection, String typed) throws SQLException {
    String text = typed.strip().toLowerCase();
    if (text.length() < 2) return List.of(); // jedna litera pasuje do wszystkiego
    return texts(connection, "SELECT tekst FROM hasla WHERE tekst LIKE ? ORDER BY ile DESC, tekst LIMIT 5", text + "%");
}

`) },
    11: { prompt: 'Policz sprzedaż w maju. Pokaż, że BETWEEN z datami gubi sprzedaż z ostatniego dnia po północy.', hint: 'Zakres „od włącznie, do wyłącznie”: >= 1 maja i < 1 czerwca.', solution: M("CREATE TABLE sprzedaz (chwila TIMESTAMP, kwota INT);\nINSERT INTO sprzedaz VALUES (TIMESTAMP '2026-04-30 23:59:59', 1), (TIMESTAMP '2026-05-01 00:00:00', 10), (TIMESTAMP '2026-05-31 18:30:00', 100), (TIMESTAMP '2026-06-01 00:00:00', 1000);", `YearMonth month = YearMonth.of(2026, 5);
LocalDate from = month.atDay(1), last = month.atEndOfMonth(), next = month.plusMonths(1).atDay(1);
System.out.println("BETWEEN: " + texts(connection, "SELECT SUM(kwota) FROM sprzedaz WHERE chwila BETWEEN ? AND ?", from.atStartOfDay(), last.atStartOfDay())); // [10]
System.out.println(">= i <: " + texts(connection, "SELECT SUM(kwota) FROM sprzedaz WHERE chwila >= ? AND chwila < ?", from.atStartOfDay(), next.atStartOfDay())); // [110]`, POM, ['java.time.YearMonth']) },
    12: { prompt: 'Sprawdź, czy klient kiedykolwiek coś kupił, na trzy sposoby. Który nie czyta wszystkich jego zamówień?', hint: 'EXISTS kończy na pierwszym trafieniu.', solution: M('CREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 3) AS klient FROM SYSTEM_RANGE(1, 30000);', `for (int customer : new int[]{1, 77}) {
    int loaded = texts(connection, "SELECT nr FROM zamowienia WHERE klient = ?", customer).size(); // tyle wierszy przyjechało
    long counted = list(connection, rows -> rows.getLong(1), "SELECT COUNT(*) FROM zamowienia WHERE klient = ?", customer).get(0);
    boolean exists = list(connection, rows -> rows.getBoolean(1), "SELECT EXISTS (SELECT 1 FROM zamowienia WHERE klient = ?)", customer).get(0);
    System.out.println("klient " + customer + ": lista " + loaded + ", COUNT " + counted + ", EXISTS " + exists);
}`, POM) },
    13: { prompt: 'Wczytaj cały pasek statystyk jednym zapytaniem: liczba filmów, ocenione, średnia, najlepszy tytuł i lata od–do.', hint: 'COUNT(ocena) pomija braki. Pusta tabela też ma działać.', solution: M(FILMY + '\nCREATE TABLE puste AS SELECT * FROM filmy WHERE FALSE;', `for (String table : List.of("filmy", "puste")) { // nazwy z kodu, nie od użytkownika
    System.out.println(list(connection, rows -> new Stats(rows.getInt("ile"), rows.getInt("ocenione"), rows.getObject("srednia", BigDecimal.class), rows.getString("najlepszy"), rows.getObject("od", Integer.class)),
            "SELECT COUNT(*) AS ile, COUNT(ocena) AS ocenione, CAST(AVG(ocena) AS DECIMAL(4,2)) AS srednia, (SELECT tytul FROM " + table + " ORDER BY ocena DESC NULLS LAST, id LIMIT 1) AS najlepszy, MIN(rok) AS od FROM " + table).get(0));
}`, POM + `record Stats(int all, int rated, BigDecimal average, String best, Integer since) { }

`) },
    14: { prompt: 'Narysuj wykres słupkowy z gwiazdek: ile filmów w każdej dekadzie. Pokaż też dekady bez filmów.', hint: 'GROUP BY rok / 10 * 10, a brakujące dekady uzupełnij w Javie.', solution: M(FILMY, `Map<Integer, Integer> counts = new TreeMap<>();
list(connection, rows -> counts.put(rows.getInt(1), rows.getInt(2)), "SELECT rok / 10 * 10 AS dekada, COUNT(*) FROM filmy GROUP BY dekada");
int first = Collections.min(counts.keySet()), last = Collections.max(counts.keySet());
for (int decade = first; decade <= last; decade += 10) {
    System.out.println(decade + " " + "*".repeat(counts.getOrDefault(decade, 0)));
}`, POM) },
    15: { prompt: 'Dla każdego gatunku pokaż najlepszy film. Zrób to jednym zapytaniem.', hint: 'ROW_NUMBER() OVER (PARTITION BY gatunek ORDER BY …) = 1.', solution: M(FILMY, `list(connection, rows -> rows.getString("gatunek") + ": " + rows.getString("tytul") + " " + rows.getBigDecimal("ocena"), """
        SELECT gatunek, tytul, ocena FROM (
            SELECT gatunek, tytul, ocena, ROW_NUMBER() OVER (PARTITION BY gatunek ORDER BY ocena DESC NULLS LAST, id) AS miejsce
            FROM filmy
        ) WHERE miejsce = 1 ORDER BY gatunek
        """).forEach(System.out::println); // Dług, Rejs, Vabank`, POM) },
    16: { prompt: 'Porównaj sprzedaż miesiąca z poprzednim i podaj zmianę w procentach. Uważaj na pierwszy miesiąc i na zero.', hint: 'LAG(suma) OVER (ORDER BY miesiac). Procent policz w Javie.', solution: M("CREATE TABLE miesiace (miesiac VARCHAR(7), suma INT); INSERT INTO miesiace VALUES ('2026-01', 200), ('2026-02', 250), ('2026-03', 0), ('2026-04', 100);", `list(connection, rows -> {
    int now = rows.getInt("suma");
    Integer before = rows.getObject("poprzednia", Integer.class);
    String change = before == null ? "brak porównania" : before == 0 ? "wcześniej nic" : String.format("%+d%%", (now - before) * 100 / before);
    return rows.getString("miesiac") + ": " + now + " zł, " + change;
}, "SELECT miesiac, suma, LAG(suma) OVER (ORDER BY miesiac) AS poprzednia FROM miesiace ORDER BY miesiac").forEach(System.out::println); // +25%, -100%`, POM) },
    17: { prompt: 'Na stronie filmu pokaż „poprzedni” i „następny” według roku. Na końcach listy nie ma sąsiada.', hint: 'WHERE (rok, id) > (?, ?) ORDER BY rok, id LIMIT 1 i odwrotnie.', solution: M(FILMY, `for (int[] film : new int[][]{{1970, 1}, {1981, 4}, {2026, 6}}) {
    List<String> before = texts(connection, "SELECT tytul FROM filmy WHERE (rok, id) < (?, ?) ORDER BY rok DESC, id DESC LIMIT 1", film[0], film[1]);
    List<String> after = texts(connection, "SELECT tytul FROM filmy WHERE (rok, id) > (?, ?) ORDER BY rok, id LIMIT 1", film[0], film[1]);
    System.out.println("film " + film[1] + ": poprzedni " + (before.isEmpty() ? "-" : before.get(0)) + ", następny " + (after.isEmpty() ? "-" : after.get(0)));
}`, POM) },
    18: { prompt: 'Wylosuj film dnia: ten sam dla wszystkich przez całą dobę, inny jutro.', hint: 'Numer dnia modulo liczba filmów, potem OFFSET.', solution: M(FILMY, `for (String day : List.of("2026-05-01", "2026-05-01", "2026-05-02", "2026-05-03")) {
    long count = list(connection, rows -> rows.getLong(1), "SELECT COUNT(*) FROM filmy").get(0);
    long offset = LocalDate.parse(day).toEpochDay() % count;
    System.out.println(day + ": " + texts(connection, "SELECT tytul FROM filmy ORDER BY id LIMIT 1 OFFSET ?", offset).get(0));
}
// ORDER BY RAND() dałby każdemu co innego i musiałby przeczytać całą tabelę.`, POM) },
    19: { prompt: 'Znajdź powtórzone e-maile klientów i podaj numery kont do scalenia.', hint: 'GROUP BY LOWER(email) HAVING COUNT(*) > 1. Numery zbierze LISTAGG.', solution: M("CREATE TABLE konta (id INT, email VARCHAR(20)); INSERT INTO konta VALUES (1, 'ala@x.pl'), (2, 'olek@x.pl'), (3, 'ALA@x.pl'), (4, NULL), (5, 'Ala@X.pl'), (6, NULL);", `list(connection, rows -> rows.getString("adres") + ": konta " + rows.getString("numery") + ", zostaw " + rows.getInt("pierwsze"),
        "SELECT LOWER(email) AS adres, LISTAGG(id, ', ') WITHIN GROUP (ORDER BY id) AS numery, MIN(id) AS pierwsze FROM konta WHERE email IS NOT NULL GROUP BY adres HAVING COUNT(*) > 1")
        .forEach(System.out::println); // ala@x.pl: konta 1, 3, 5`, POM) },
    20: { prompt: 'Pokaż klientów, którzy nic nie kupili. Sprawdź, czemu NOT IN zawodzi, gdy w zamówieniach jest NULL.', hint: 'NOT EXISTS albo LEFT JOIN … IS NULL.', solution: M("CREATE TABLE klienci (id INT, imie VARCHAR(10)); INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');\nCREATE TABLE zamowienia (nr INT, klient INT); INSERT INTO zamowienia VALUES (1, 1), (2, NULL);", `System.out.println("NOT IN: " + texts(connection, "SELECT imie FROM klienci WHERE id NOT IN (SELECT klient FROM zamowienia) ORDER BY id")); // [], choć powinni być
System.out.println("NOT EXISTS: " + texts(connection, "SELECT imie FROM klienci k WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient = k.id) ORDER BY id")); // [Olek, Ewa]
System.out.println("LEFT JOIN: " + texts(connection, "SELECT k.imie FROM klienci k LEFT JOIN zamowienia z ON z.klient = k.id WHERE z.nr IS NULL ORDER BY k.id"));`, POM) },
    21: { prompt: 'Zapamiętuj odpowiedzi na 5 minut, żeby nie pytać bazy o to samo. Zegar podaj z zewnątrz.', hint: 'Mapa klucz → (wartość, chwila). Po zmianie ceny wyczyść wpis.', solution: M("CREATE TABLE ceny (kod VARCHAR(5), cena INT); INSERT INTO ceny VALUES ('A1', 10);", `Cache cache = new Cache(connection);
Instant start = Instant.parse("2026-05-01T10:00:00Z");
System.out.println(cache.price("A1", start) + ", zapytań " + cache.queries);                                // 10, 1
connection.createStatement().execute("UPDATE ceny SET cena = 12");
System.out.println(cache.price("A1", start.plus(Duration.ofMinutes(4))) + ", zapytań " + cache.queries);   // 10, 1, stara cena!
System.out.println(cache.price("A1", start.plus(Duration.ofMinutes(5))) + ", zapytań " + cache.queries);   // 12, 2
connection.createStatement().execute("UPDATE ceny SET cena = 15");
cache.forget("A1"); // kto zmienia, ten czyści
System.out.println(cache.price("A1", start.plus(Duration.ofMinutes(6))) + ", zapytań " + cache.queries);   // 15, 3`, POM + `static class Cache {
    record Entry(int value, Instant saved) { }

    private final Connection connection;
    private final Map<String, Entry> entries = new HashMap<>();
    int queries;

    Cache(Connection connection) {
        this.connection = connection;
    }

    int price(String code, Instant now) throws SQLException {
        Entry entry = entries.get(code);
        if (entry == null || !now.isBefore(entry.saved().plus(Duration.ofMinutes(5)))) {
            queries++;
            entry = new Entry(list(connection, rows -> rows.getInt(1), "SELECT cena FROM ceny WHERE kod = ?", code).get(0), now);
            entries.put(code, entry);
        }
        return entry.value();
    }

    void forget(String code) {
        entries.remove(code);
    }
}

`) },
    22: { prompt: 'Przefiltruj po kilku gatunkach i zakresie lat, a wynik posortuj według wyboru użytkownika.', hint: 'Warunki i wartości na dwóch listach. Sortowanie z mapy dozwolonych.', solution: M(FILMY, `System.out.println(search(connection, List.of("komedia", "krymi"), 1975, null, "rok"));      // [Miś, Vabank]
System.out.println(search(connection, List.of(), null, 1999, "ocena"));                       // [Vabank, Rejs, Dług, Miś]
System.out.println(search(connection, List.of("dramat"), 2000, 2020, "tytul; DROP TABLE x")); // [Ida], domyślne sortowanie`, POM + `static final Map<String, String> SORTS = Map.of("rok", "rok, id", "ocena", "ocena DESC NULLS LAST, id", "tytul", "tytul, id");

static List<String> search(Connection connection, List<String> genres, Integer from, Integer to, String sort) throws SQLException {
    StringBuilder sql = new StringBuilder("SELECT tytul FROM filmy WHERE 1 = 1");
    List<Object> values = new ArrayList<>();
    if (!genres.isEmpty()) {
        sql.append(" AND gatunek IN (").append(String.join(", ", Collections.nCopies(genres.size(), "?"))).append(")");
        values.addAll(genres);
    }
    if (from != null) {
        sql.append(" AND rok >= ?");
        values.add(from);
    }
    if (to != null) {
        sql.append(" AND rok <= ?");
        values.add(to);
    }
    sql.append(" ORDER BY ").append(SORTS.getOrDefault(sort, "id"));
    return texts(connection, sql.toString(), values.toArray());
}

`) },
    23: { prompt: 'Obok listy pokaż liczniki filtrów: ile filmów w każdym gatunku przy wybranych latach. Gatunki bez trafień pokaż z zerem.', hint: 'LEFT JOIN ze słownikiem gatunków. Warunek lat w ON, a nie w WHERE.', solution: M(FILMY + "\nCREATE TABLE gatunki (nazwa VARCHAR(10)); INSERT INTO gatunki VALUES ('dramat'), ('komedia'), ('krymi'), ('western');", `for (int from : new int[]{1900, 1990}) {
    System.out.println("od " + from + ": " + list(connection, rows -> rows.getString(1) + " (" + rows.getInt(2) + ")",
            "SELECT g.nazwa, COUNT(f.id) FROM gatunki g LEFT JOIN filmy f ON f.gatunek = g.nazwa AND f.rok >= ? GROUP BY g.nazwa ORDER BY g.nazwa", from));
}`, POM) },
    24: { prompt: 'Odczytaj konfigurację aplikacji z tabeli klucz–wartość do rekordu z typami i wartościami domyślnymi.', hint: 'Mapa tekstów, potem Integer.parseInt i getOrDefault. Złą wartość nazwij po kluczu.', solution: M("CREATE TABLE ustawienia (klucz VARCHAR(20) PRIMARY KEY, wartosc VARCHAR(20)); INSERT INTO ustawienia VALUES ('strona', '25'), ('tryb', 'ciemny');", `System.out.println(load(connection)); // Settings[pageSize=25, mode=ciemny, limit=100]
connection.createStatement().execute("UPDATE ustawienia SET wartosc = 'dużo' WHERE klucz = 'strona'");
try {
    load(connection);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}`, POM + `record Settings(int pageSize, String mode, int limit) { }

static Settings load(Connection connection) throws SQLException {
    Map<String, String> map = new HashMap<>();
    list(connection, rows -> map.put(rows.getString(1), rows.getString(2)), "SELECT klucz, wartosc FROM ustawienia");
    return new Settings(number(map, "strona", 20), map.getOrDefault("tryb", "jasny"), number(map, "limit", 100));
}

static int number(Map<String, String> map, String key, int standard) {
    String text = map.get(key);
    try {
        return text == null ? standard : Integer.parseInt(text);
    } catch (NumberFormatException e) {
        throw new IllegalStateException("Ustawienie " + key + " nie jest liczbą: " + text);
    }
}

`) },
    25: { prompt: 'Oznacz nowe wiadomości: pokaż 5 ostatnich i zaznacz nieprzeczytane od ostatniej wizyty. Policz też wszystkie nieprzeczytane.', hint: 'Warunek w SELECT: chwila > ? AS nowa. Licznik osobno, bo nie mieści się na liście.', solution: M("CREATE TABLE wiadomosci AS SELECT x AS nr, DATEADD('HOUR', x, TIMESTAMP '2026-05-01 00:00:00') AS chwila FROM SYSTEM_RANGE(1, 12);", `LocalDateTime visit = LocalDateTime.of(2026, 5, 1, 9, 30);
list(connection, rows -> (rows.getBoolean("nowa") ? "● " : "  ") + rows.getInt("nr"), "SELECT nr, chwila > ? AS nowa FROM wiadomosci ORDER BY chwila DESC LIMIT 5", visit).forEach(System.out::println);
System.out.println("nieprzeczytane: " + texts(connection, "SELECT COUNT(*) FROM wiadomosci WHERE chwila > ?", visit).get(0)); // 3`, POM) },
    26: { prompt: 'Pobierz listę bez usuniętych. Zadbaj, by żadne zapytanie o tym nie zapomniało.', hint: 'Widok z warunkiem usunieto IS NULL. Zapytania czytają widok.', solution: M("CREATE TABLE produkty (id INT, nazwa VARCHAR(20), usunieto DATE); INSERT INTO produkty VALUES (1, 'rower', NULL), (2, 'sanki', DATE '2026-01-05'), (3, 'narty', NULL);\nCREATE VIEW aktywne AS SELECT id, nazwa FROM produkty WHERE usunieto IS NULL;", `System.out.println("sklep: " + texts(connection, "SELECT nazwa FROM aktywne ORDER BY id"));            // [rower, narty]
System.out.println("po numerze 2: " + texts(connection, "SELECT nazwa FROM aktywne WHERE id = ?", 2)); // []
System.out.println("kosz: " + texts(connection, "SELECT nazwa FROM produkty WHERE usunieto IS NOT NULL")); // [sanki]`, POM) },
    27: { prompt: 'Podaj miejsce gracza w rankingu i dwie osoby przed nim oraz za nim, bez pobierania całej tabeli.', hint: 'RANK() w podzapytaniu, a na zewnątrz zakres miejsc.', solution: M('CREATE TABLE gracze AS SELECT x AS id, 1000 - x * 7 AS punkty FROM SYSTEM_RANGE(1, 100);', `int me = 42;
int place = list(connection, rows -> rows.getInt(1), "SELECT COUNT(*) + 1 FROM gracze WHERE punkty > (SELECT punkty FROM gracze WHERE id = ?)", me).get(0);
System.out.println("miejsce " + place);
list(connection, rows -> rows.getInt("miejsce") + ". gracz " + rows.getInt("id") + " " + rows.getInt("punkty") + (rows.getInt("id") == me ? " <- Ty" : ""),
        "SELECT * FROM (SELECT id, punkty, RANK() OVER (ORDER BY punkty DESC) AS miejsce FROM gracze) WHERE miejsce BETWEEN ? AND ? ORDER BY miejsce", place - 2, place + 2)
        .forEach(System.out::println);`, POM) },
    28: { prompt: 'Zbuduj odpowiedź API: strona filmów i odnośnik do następnej zapisany jako jeden nieczytelny tekst (kursor).', hint: 'Base64 z „rok:id” ostatniego wiersza. Zepsuty kursor to błąd 400.', solution: M(FILMY, `String cursor = null;
do {
    Page page = page(connection, cursor, 2);
    System.out.println(page);
    cursor = page.next();
} while (cursor != null);
try {
    page(connection, "zepsuty!", 2);
} catch (IllegalArgumentException e) {
    System.out.println("400: zły kursor");
}`, POM + `record Film(int id, String title, int year) { }

record Page(List<String> titles, String next) { }

static Page page(Connection connection, String cursor, int size) throws SQLException {
    int year = 0, id = 0;
    if (cursor != null) {
        String[] parts = new String(Base64.getUrlDecoder().decode(cursor), StandardCharsets.UTF_8).split(":");
        year = Integer.parseInt(parts[0]); // NumberFormatException to też IllegalArgumentException
        id = Integer.parseInt(parts[1]);
    }
    List<Film> films = list(connection, rows -> new Film(rows.getInt("id"), rows.getString("tytul"), rows.getInt("rok")),
            "SELECT id, tytul, rok FROM filmy WHERE (rok, id) > (?, ?) ORDER BY rok, id LIMIT ?", year, id, size + 1);
    List<Film> shown = films.subList(0, Math.min(size, films.size()));
    Film last = shown.isEmpty() ? null : shown.get(shown.size() - 1);
    String next = films.size() > size ? Base64.getUrlEncoder().withoutPadding().encodeToString((last.year() + ":" + last.id()).getBytes(StandardCharsets.UTF_8)) : null;
    return new Page(shown.stream().map(Film::title).toList(), next);
}

`, ['java.util.Base64']) },
    29: { prompt: 'Zrób raport „lejek”: ile osób weszło, dodało do koszyka i kupiło, z procentem przejścia między krokami.', hint: 'COUNT(DISTINCT osoba) FILTER (WHERE krok = …).', solution: M("CREATE TABLE zdarzenia (osoba INT, krok VARCHAR(10));\nINSERT INTO zdarzenia SELECT x, 'wejscie' FROM SYSTEM_RANGE(1, 200); INSERT INTO zdarzenia SELECT x, 'koszyk' FROM SYSTEM_RANGE(1, 50); INSERT INTO zdarzenia SELECT x, 'koszyk' FROM SYSTEM_RANGE(1, 10); INSERT INTO zdarzenia SELECT x, 'zakup' FROM SYSTEM_RANGE(1, 20);", `int[] steps = list(connection, rows -> new int[]{rows.getInt(1), rows.getInt(2), rows.getInt(3)}, """
        SELECT COUNT(DISTINCT osoba) FILTER (WHERE krok = 'wejscie'),
               COUNT(DISTINCT osoba) FILTER (WHERE krok = 'koszyk'),
               COUNT(DISTINCT osoba) FILTER (WHERE krok = 'zakup')
        FROM zdarzenia
        """).get(0);
String[] names = {"wejście", "koszyk", "zakup"};
for (int i = 0; i < 3; i++) {
    System.out.printf("%-8s %4d%s%n", names[i], steps[i], i == 0 || steps[i - 1] == 0 ? "" : "  " + steps[i] * 100 / steps[i - 1] + "% poprzedniego kroku"); // 25%, 40%
}`, POM) },
    30: { prompt: 'Zbuduj katalog filmów: szczegóły po numerze, wyszukiwanie z filtrami, sortowanie, strony i licznik zapytań. Jedno wyszukiwanie to najwyżej dwa zapytania.', hint: 'Klasa Catalog i rekordy Film, Query, Page.', solution: M(FILMY, `Catalog catalog = new Catalog(connection);
System.out.println(catalog.find(4).map(Film::title).orElse("?") + ", " + catalog.find(40).map(Film::title).orElse("nie ma"));
catalog.queries = 0;
Page page = catalog.search(new Query("", "dramat", "rok", 1, 2));
System.out.println(page + ", zapytań " + catalog.queries); // 3 filmy, 2 strony, 2 zapytania
System.out.println(catalog.search(new Query("i", null, "ocena", 1, 10)));
System.out.println(catalog.search(new Query("zzz", null, "cokolwiek", 5, 10)));`, POM + `record Film(int id, String title, int year) { }

record Query(String text, String genre, String sort, int page, int size) { }

record Page(List<String> titles, int page, int pages, int total) { }

static class Catalog {
    private static final Map<String, String> SORTS = Map.of("rok", "rok DESC, id", "ocena", "ocena DESC NULLS LAST, id");
    private final Connection connection;
    int queries;

    Catalog(Connection connection) {
        this.connection = connection;
    }

    Optional<Film> find(int id) throws SQLException {
        queries++;
        return list(connection, rows -> new Film(rows.getInt("id"), rows.getString("tytul"), rows.getInt("rok")), "SELECT id, tytul, rok FROM filmy WHERE id = ?", id).stream().findFirst();
    }

    Page search(Query query) throws SQLException {
        String where = " WHERE LOWER(tytul) LIKE ?" + (query.genre() == null ? "" : " AND gatunek = ?");
        List<Object> values = new ArrayList<>(List.of("%" + query.text().toLowerCase() + "%"));
        if (query.genre() != null) values.add(query.genre());
        queries++;
        int total = list(connection, rows -> rows.getInt(1), "SELECT COUNT(*) FROM filmy" + where, values.toArray()).get(0);
        if (total == 0) return new Page(List.of(), 1, 1, 0); // drugie zapytanie niepotrzebne
        int size = Math.min(Math.max(query.size(), 1), 50), pages = (total + size - 1) / size, page = Math.min(Math.max(query.page(), 1), pages);
        values.add(size);
        values.add((page - 1) * size);
        queries++;
        return new Page(texts(connection, "SELECT tytul FROM filmy" + where + " ORDER BY " + SORTS.getOrDefault(query.sort(), "id") + " LIMIT ? OFFSET ?", values.toArray()), page, pages, total);
    }
}

`) },
  },
  quiz: {
    1: Q('A', 'Jakie dwa kształty wyniku spotkasz najczęściej?', ['Jeden albo żaden wiersz i lista wierszy', 'Tabela i kolumna', 'Tekst i liczba', 'Wynik szybki i wynik wolny'], 'Pierwszy oddajesz jako Optional, drugi jako List. Trzeci kształt to jedna liczba, np. COUNT.'),
    2: Q('D', 'Szukasz jednego filmu po numerze. Jak przejść po wyniku?', ['for od 0', 'while i lista', 'Bez next()', 'if (rows.next())'], 'Klucz główny daje najwyżej jeden wiersz, więc pętla jest zbędna.'),
    3: Q('B', 'Pobierasz listę filmów. Jak przejść po wyniku?', ['if (rows.next())', 'while (rows.next())', 'rows.size()', 'do … while z odczytem na początku'], 'Dla pustego wyniku pętla nie wykona się ani razu i zostanie pusta lista.'),
    4: Q('C', 'Co powinna oddać metoda find(id), gdy wiersza może nie być?', ['null', 'Pusty tekst', 'Optional', 'Film z numerem 0 i pustym tytułem'], 'Typ sam przypomina, żeby obsłużyć brak.'),
    5: Q('B', 'Po co metoda read(ResultSet)?', ['Otwiera połączenie', 'Zamienia bieżący wiersz na obiekt', 'Sortuje', 'Przechodzi do następnego wiersza wyniku'], 'Nie woła next(). Dzięki temu pasuje i do if, i do while.'),
    6: Q('A', 'Czemu zamiana wiersza na obiekt jest w jednej metodzie?', ['Nowa kolumna to jedna poprawka', 'Tak chce JDBC', 'Jest szybciej', 'Bo inaczej wynik się nie zamknie'], 'Inaczej find i list zaczną się po cichu różnić.'),
    7: Q('D', 'Co zwróci optional.orElse("brak") dla pustego Optional?', ['null', 'Wyjątek', 'Pusty Optional', '"brak"'], 'To wartość zastępcza. Dla pełnego Optional orElse oddałoby jego zawartość.'),
    8: Q('C', 'orElse(…) a orElseGet(…)?', ['To samo', 'orElseGet rzuca wyjątek', 'orElse liczy wartość zawsze, orElseGet tylko gdy trzeba', 'orElse działa jedynie dla tekstów i liczb'], 'Ważne, gdy wartość zastępcza kosztuje, np. kolejne zapytanie.'),
    9: Q('A', 'Co zrobi get() na pustym Optional?', ['Rzuci NoSuchElementException', 'Odda null', 'Odda 0', 'Poczeka, aż wiersz się pojawi'], 'Lepiej orElseThrow z własnym opisem, czego nie znaleziono.'),
    10: Q('B', 'Co ogranicza liczbę wierszy w PostgreSQL i MySQL?', ['WHERE COUNT < 10', 'LIMIT', 'TOP LINES', 'STOP AFTER na końcu zapytania'], 'Zapis ze standardu to FETCH FIRST 10 ROWS ONLY.'),
    11: Z('D', 'Co wypisze:', ['Rejs', 'Ida', 'Miś', 'Nowy'], 'Sortujesz od najnowszego i bierzesz jeden wiersz.', 'SELECT tytul FROM filmy ORDER BY rok DESC LIMIT 1'),
    12: Z('B', 'Co wypisze:', ['Rejs', 'Miś', 'Ida', 'Nowy'], 'OFFSET 1 pomija najstarszy film, a LIMIT 1 bierze następny.', 'SELECT tytul FROM filmy ORDER BY rok LIMIT 1 OFFSET 1'),
    13: Z('A', 'Co wypisze:', ['3', '4', '0', 'null'], 'COUNT(ocena) pomija NULL, a COUNT(*) policzyłby wszystkie cztery.', 'SELECT COUNT(ocena) FROM filmy'),
    14: Z('B', 'Co wypisze:', ['Nowy', 'nic', 'null', 'Błąd'], 'Porównanie z NULL nigdy nie jest prawdą. Szukaj przez IS NULL.', 'SELECT tytul FROM filmy WHERE ocena = NULL', 'System.out.println(rows.next() ? rows.getString(1) : "nic");'),
    15: Z('A', 'Co wypisze:', ['Rejs Miś', 'Rejs', 'Miś Rejs', 'Rejs Miś Nowy'], 'Dwa filmy mają ocenę 8, a NULL nie pasuje do warunku.', 'SELECT tytul FROM filmy WHERE ocena >= 8 ORDER BY rok'),
    16: Z('A', 'Co wypisze:', ['true', 'false', '1', 'Rejs'], 'EXISTS odpowiada tylko, czy jest choć jeden pasujący wiersz.', 'SELECT EXISTS (SELECT 1 FROM filmy WHERE rok < 1975)', 'rows.next();\nSystem.out.println(rows.getBoolean(1));'),
    17: Z('B', 'Co wypisze:', ['4', '0', 'false', 'Błąd'], 'Żaden film nie jest starszy. COUNT i tak oddaje wiersz z zerem.', 'SELECT COUNT(*) FROM filmy WHERE rok < 1900', 'rows.next();\nSystem.out.println(rows.getInt(1));'),
    18: J('C', 'Co się stanie?', ['Wypisze null', 'Wypisze pusty tekst', 'NoSuchElementException', 'Wypisze Optional.empty'], 'Pusty Optional nie ma czego oddać. Użyj orElse albo orElseThrow.', 'Optional<String> title = Optional.empty();\nResultSet rows = connection.createStatement()\n    .executeQuery("SELECT tytul FROM filmy WHERE id = 99");\nif (rows.next()) title = Optional.of(rows.getString(1));\nSystem.out.println(title.get());', [KF], { ocz: 'BLAD NoSuchElementException' }),
    19: J('D', 'Film „Nowy” nie ma oceny. Co się stanie?', ['Wypisze Optional.empty', 'Wypisze null', 'Wypisze 0', 'NullPointerException'], 'Optional.of nie przyjmuje null. Dla kolumny, która bywa pusta, użyj ofNullable.', 'ResultSet rows = connection.createStatement()\n    .executeQuery("SELECT ocena FROM filmy WHERE id = 4");\nrows.next();\nSystem.out.println(Optional.of(rows.getString(1)));', [KF], { ocz: 'BLAD NullPointerException' }),
    20: Z('A', 'Co wypisze:', ['7 8', '8 8 7', '8 7', '7 8 null'], 'DISTINCT usuwa powtórki, a warunek odrzuca film bez oceny.', 'SELECT DISTINCT ocena FROM filmy WHERE ocena IS NOT NULL ORDER BY ocena'),
    21: Z('B', 'Co wypisze:', ['1970', '7', '8', 'null'], 'MIN pomija brak i oddaje najniższą istniejącą ocenę.', 'SELECT MIN(ocena) FROM filmy', 'rows.next();\nSystem.out.println(rows.getInt(1));'),
    22: Z('B', 'Co wypisze:', ['Miś', 'Rejs', 'Ida', 'Nowy'], 'Dwa filmy mają ocenę 8. Remis rozstrzyga rok, więc wygrywa starszy.', 'SELECT tytul FROM filmy ORDER BY ocena DESC NULLS LAST, rok LIMIT 1'),
    23: J('B', 'Co wypisze:', ['null', 'nie ma', 'Optional.empty', 'Błąd'], 'map na pustym Optional nic nie robi, a orElse podaje tekst zastępczy.', 'Optional<String> title = Optional.empty();\nResultSet rows = connection.createStatement()\n    .executeQuery("SELECT tytul FROM filmy WHERE id = 99");\nif (rows.next()) title = Optional.of(rows.getString(1));\nSystem.out.println(title.map(String::toUpperCase).orElse("nie ma"));', [KF]),
    24: Z('A', 'Co wypisze:', ['3', '2', '4', '1'], 'Warunek pomija film numer 1, zostają trzy. Tak działa też strona „dalej od numeru 1”.', 'SELECT COUNT(*) FROM filmy WHERE id > 1', 'rows.next();\nSystem.out.println(rows.getInt(1));'),
    25: Q('C', 'Pobierasz wszystkie wiersze i filtrujesz w Javie. Kiedy to zaboli?', ['Nigdy', 'Przy krótkich nazwach', 'Gdy tabela urośnie', 'Gdy użyjesz pętli for zamiast while'], 'Przy trzech wierszach nikt nie zauważy, przy milionie skończy się pamięć.'),
    26: Q('B', 'Lista 100 zamówień i osobne zapytanie o każdego klienta. Jak się to nazywa?', ['Cache', 'Problem N+1', 'Indeks złożony', 'Transakcja z odczytem'], 'Jedno zapytanie o listę i N kolejnych. Zastąp je przez JOIN lub IN.'),
    27: Q('A', 'Jak wykryć N+1?', ['Policzyć zapytania na jedno żądanie', 'Zmierzyć rozmiar tabeli', 'Sprawdzić nazwy kolumn', 'Poczekać, aż ktoś zgłosi błąd'], 'Włącz log SQL i otwórz stronę raz. Setka podobnych linii mówi wszystko.'),
    28: Q('D', 'Która strona wyników OFFSET będzie najwolniejsza?', ['Pierwsza', 'Druga', 'Wszystkie tak samo', 'Dziesięciotysięczna'], 'Baza musi znaleźć i pominąć wszystkie wcześniejsze wiersze.'),
    29: Q('A', 'Na czym polega stronicowanie „dalej od tego miejsca”?', ['WHERE id > ostatni i LIMIT', 'Większy OFFSET', 'Pobranie wszystkiego', 'Zapamiętanie numeru strony w ciasteczku'], 'Każda strona jest tak samo szybka, o ile jest indeks.'),
    30: Q('D', 'Co tracisz, rezygnując z OFFSET?', ['Sortowanie', 'Filtry', 'Limit wierszy', 'Skok od razu do strony 57'], 'Do „Pokaż więcej” i przewijania to nie przeszkadza.'),
    31: Q('D', 'Na drugiej stronie pojawia się film z pierwszej. Dlaczego?', ['Zły SELECT *', 'Za mały LIMIT', 'Zepsuty indeks', 'Remisy w sortowaniu albo ktoś dodał wiersz'], 'Dodaj id na końcu ORDER BY, a przy zmiennych danych nie używaj OFFSET.'),
    32: Q('A', 'Czemu ORDER BY rok to za mało przy stronach?', ['Filmy z tego samego roku mogą zmieniać kolejność', 'Rok to liczba', 'Sortowanie działa tylko raz', 'Bo LIMIT wymaga dwóch kolumn'], 'ORDER BY rok, id daje zawsze tę samą kolejność.'),
    33: Q('B', 'Sprawdzasz, czy klient ma zamówienia. Co wysłać?', ['SELECT * i size() > 0', 'SELECT EXISTS (…)', 'SELECT COUNT(*) z całej tabeli', 'Wszystkie zamówienia i pętlę w Javie'], 'Baza przestaje szukać po pierwszym trafieniu.'),
    34: Q('C', 'Lista pokazuje tytuł i rok, a zapytanie pobiera też opis 50 kB. Co zrobić?', ['Skrócić opisy', 'Nic', 'Wymienić tylko potrzebne kolumny', 'Pobierać opisy osobnym połączeniem'], 'Osobny mały rekord na listę to zwykła praktyka.'),
    35: Q('B', 'Kolejny film po bieżącym w tym samym porządku. Najprościej?', ['Pobrać całą listę', 'Warunek > i LIMIT 1', 'OFFSET z numerem filmu', 'Dodać jeden do numeru bieżącego filmu'], 'Numery mają dziury, więc id + 1 może nie istnieć.'),
    36: Q('D', 'Ala otwiera /zamowienia/2, które należy do Olka. Co chroni?', ['Trudny adres', 'Ukryty przycisk', 'HTTPS', 'Warunek właściciela w WHERE'], 'Numer w adresie każdy może zmienić. Ten błąd to IDOR, bardzo częsty.'),
    37: Q('D', 'Cudze zamówienie. Czemu lepiej 404 niż 403?', ['Jest krótsze', 'Przeglądarka to woli', '403 jest przestarzałe', 'Nie zdradzasz, że taki numer istnieje'], '„Brak dostępu” też jest informacją dla kogoś, kto zgaduje numery.'),
    38: Q('C', 'Zakres „cały maj” dla kolumny z godziną. Dobry warunek?', ['BETWEEN 1 maja AND 31 maja', 'MONTH(chwila) = 5', '>= 1 maja i < 1 czerwca', 'chwila LIKE z tekstem „2026-05”'], 'BETWEEN kończy się o północy 31 maja i gubi cały ostatni dzień.'),
    39: Q('A', 'WHERE YEAR(chwila) = 2026. Co z indeksem na chwila?', ['Zwykle nie pomoże', 'Będzie szybszy', 'Zostanie usunięty', 'Utworzy się nowy indeks dla roku'], 'Funkcja zasłania kolumnę. Zapisz to jako zakres dat.'),
    40: Q('A', 'Średnia ocen produktu bez żadnych opinii. Co przyjdzie z AVG?', ['NULL', '0', 'Wyjątek', 'Pusty wynik bez wiersza'], 'Odczytaj jako BigDecimal i pokaż „brak ocen” zamiast 0.'),
    41: Q('C', 'Podpowiedzi przy każdej literze. Jak nie zamęczyć bazy?', ['Wysyłać wszystko', 'Większa pula', 'Od dwóch liter, z krótką przerwą i LIMIT', 'Pobierać całą tabelę przy pierwszej literze'], 'Przeglądarka czeka np. 200 ms po ostatnim klawiszu.'),
    42: Q('B', "Który LIKE może użyć zwykłego indeksu?", ["'%ava'", "'jav%'", "'%av%'", "'_ava%' z jednym dowolnym znakiem"], 'Indeks jest jak słownik: trzeba znać początek słowa.'),
    43: Q('B', 'Szukanie w długich tekstach, z odmianą słów. Czego użyć?', ['LIKE %…%', 'Wyszukiwania pełnotekstowego', 'Większego LIMIT', 'Osobnej kolumny na każde słowo'], 'PostgreSQL ma tsvector, a duże serwisy Elasticsearch lub OpenSearch.'),
    44: Q('C', 'Dwa zapytania: strona wyników i COUNT(*). Czemu suma czasem się nie zgadza?', ['COUNT się myli', 'LIMIT zmienia dane', 'Ktoś zapisał coś pomiędzy nimi', 'Bo COUNT liczy także usunięte kolumny'], 'Zwykle to nie szkodzi. Gdy szkodzi, użyj jednej transakcji REPEATABLE READ.'),
    45: Q('B', 'COUNT(*) na 50 milionach wierszy trwa sekundy. Co pokazać?', ['Czekać', '„ponad 1000 wyników”', 'Losową liczbę', 'Zawsze zero, dopóki się nie policzy'], 'Policz najwyżej 1001 wierszy w podzapytaniu z LIMIT.'),
    46: Q('D', 'Jak poznać bez COUNT, czy jest następna strona?', ['Zgadnąć', 'Zapytać dwa razy', 'Sprawdzić MAX(id)', 'Pobrać o jeden wiersz więcej'], 'Prosisz o 21, pokazujesz 20. Jeśli przyszło 21, jest co pokazać dalej.'),
    47: Q('C', 'NOT IN (SELECT klient …) nic nie zwraca, choć powinno. Co podejrzewasz?', ['Brak indeksu', 'Za długą listę', 'NULL w podzapytaniu', 'Zły typ połączenia z bazą'], 'Porównanie z NULL daje „nie wiadomo” dla każdego. Użyj NOT EXISTS.'),
    48: Q('D', 'Najlepszy film w każdym gatunku. Które narzędzie SQL?', ['LIMIT 1', 'DISTINCT', 'HAVING', 'ROW_NUMBER() z PARTITION BY'], 'Numerujesz osobno w każdym gatunku i bierzesz numer 1.'),
    49: Q('A', 'Zapytanie zwraca 40 tysięcy wierszy do listy w przeglądarce. Co zrobić?', ['Strony lub przewijanie z dociąganiem', 'Szybszy internet', 'Mniejsza czcionka', 'Skasować starsze wiersze z bazy'], 'Nikt nie przeczyta 40 tysięcy pozycji.'),
    50: Q('B', 'Ktoś wpisał w adresie size=1000000. Jak się obronić?', ['Zaufać', 'Ograniczyć rozmiar strony w kodzie', 'Zablokować adres', 'Wyłączyć stronicowanie na stałe'], 'Np. Math.min(size, 100). Ujemne i zero też popraw.'),
    51: Q('B', 'Co pokazać, gdy ktoś prosi o stronę 99 z 3?', ['Błąd 500', 'Pustą listę albo ostatnią stronę', 'Pierwszy wiersz', 'Wszystkie wiersze ze wszystkich stron'], 'Wybierz jedno i trzymaj się tego w całej aplikacji.'),
    52: Q('C', 'Wyszukiwarka nic nie znalazła. Jaki kod HTTP dla listy?', ['404', '500', '200 i pusta lista', '204 i komunikat o błędzie serwera'], 'Pusta lista to poprawna odpowiedź. 404 pasuje do jednej, konkretnej rzeczy.'),
    53: Q('D', 'Metoda find(id) zwraca Optional. Co zrobi kontroler API?', ['get()', 'Zwróci "null"', 'Zawsze 200', 'orElse → odpowiedź 404'], 'W Springu: ResponseEntity.of(optional).'),
    54: Q('D', 'Czy lista powinna być opakowana w Optional?', ['Tak', 'Tak, dla bezpieczeństwa', 'Tylko gdy ma ponad 10 elementów', 'Nie, pusta lista już mówi, że nic nie ma'], 'Optional<List> daje dwa rodzaje pustki i zbędne sprawdzanie.'),
    55: Q('A', 'Dane rzadko się zmieniają, a pytasz o nie tysiąc razy na minutę. Co pomoże?', ['Pamięć podręczna z terminem ważności', 'Więcej połączeń', 'Dłuższe zapytanie', 'Osobna tabela dla każdego użytkownika'], 'Np. Caffeine i @Cacheable. Ustal, jak stare dane są jeszcze dopuszczalne.'),
    56: Q('D', 'Pamięć podręczna pokazuje starą cenę. Co zrobić przy zmianie?', ['Nic', 'Wyłączyć serwer', 'Podnieść limit pamięci', 'Usunąć wpis razem ze zmianą ceny'], 'Termin ważności zostaw jako zabezpieczenie, gdy ktoś zapomni.'),
    57: Q('C', 'Raport liczy sumy w pętli Javy ze wszystkich wierszy. Co lepsze?', ['Szybsza pętla', 'Strumień równoległy', 'GROUP BY i SUM w bazie', 'Większa lista na wszystkie wiersze'], 'Przez sieć pojedzie kilka wierszy z sumami.'),
    58: Q('A', 'Wykres po dniach ma dziury tam, gdzie nic nie sprzedano. Co zrobić?', ['Uzupełnić brakujące dni zerami', 'Zmienić ORDER BY', 'Usunąć te dni z kalendarza', 'Dodać puste zamówienia do tabeli'], 'GROUP BY pokazuje tylko istniejące grupy. Pomoże pętla po dniach albo tabela kalendarza.'),
    59: Q('A', 'Usunięte produkty mają datę usunięcia. Jak nie zapomnieć o filtrze?', ['Widok z samymi aktywnymi', 'Pamiętać', 'Komentarz w każdej klasie', 'Sortowanie według daty usunięcia'], 'Zapytania aplikacji czytają widok, a tabelę tylko kosz i raporty.'),
    60: Q('A', 'Jeden warunek z LEFT JOIN trafił do WHERE: WHERE f.rok > 2000. Skutek?', ['Wiersze bez pary znikają', 'Nic', 'Zapytanie jest szybsze i takie samo', 'Pojawią się wiersze podwójne'], 'NULL nie spełnia warunku. Przenieś go do ON.'),
    61: Q('D', 'Zapytanie jest wolne. Od czego zacząć?', ['Od nowego serwera', 'Od zmiany języka', 'Od usunięcia danych', 'Od EXPLAIN i liczby wierszy'], 'Plan pokaże, czy baza czyta całą tabelę i czego jej brakuje.'),
    62: Q('B', 'Indeks na (gatunek, rok). Które zapytanie skorzysta najbardziej?', ['WHERE rok = 1999', 'WHERE gatunek = ? ORDER BY rok', 'WHERE ocena > 8', 'WHERE LOWER(tytul) = ? ORDER BY ocena'], 'Najpierw kolumna z równością, potem ta do sortowania.'),
    63: Q('C', 'Po co ORDER BY … NULLS LAST?', ['Usuwa braki', 'Zmienia NULL na zero', 'Braki lądują na końcu', 'Przyspiesza sortowanie dwukrotnie'], 'PostgreSQL przy DESC domyślnie daje je na początek, więc „najlepsze” byłyby nieocenione.'),
    64: Q('D', 'Ranking: dwie osoby mają tyle samo punktów. Która funkcja da obu miejsce 1?', ['ROW_NUMBER()', 'COUNT()', 'LAG()', 'RANK()'], 'Następna osoba będzie trzecia. DENSE_RANK dałoby jej miejsce drugie.'),
    65: Q('B', 'Miejsce jednego gracza w tabeli z milionem osób. Najprościej?', ['Pobrać wszystkich i posortować', 'Policzyć osoby z większą liczbą punktów i dodać 1', 'Zgadnąć', 'Przechowywać całą listę w sesji gracza'], 'Z indeksem na punktach to szybkie zapytanie.'),
    66: Q('C', '„Film dnia” dla wszystkich taki sam. Czemu nie ORDER BY RAND()?', ['Jest zabronione', 'Zawsze zwraca pierwszy', 'Każdy dostanie inny, a baza czyta całą tabelę', 'Losowanie działa wyłącznie dla liczb'], 'Wylicz pozycję z daty albo zapisz wybór w tabeli.'),
    67: Q('D', 'Wyszukiwanie nie znajduje „Łódź” po wpisaniu „lodz”. Co pomoże?', ['ORDER BY', 'DISTINCT', 'Większy LIMIT', 'Kolumna do szukania bez polskich znaków'], 'Wpisany tekst upraszczasz tą samą metodą.'),
    68: Q('A', 'Imię z kolumny jest NULL, a Ty robisz Optional.of(imię). Co się stanie?', ['NullPointerException', 'Pusty Optional', 'Optional z null', 'Optional z pustym tekstem ""'], 'Dla wartości, której może nie być, jest Optional.ofNullable.'),
    69: Q('C', 'Czy Optional nadaje się na pole encji lub parametr metody?', ['Tak, zawsze', 'Tylko w testach', 'Raczej nie, jest do wartości zwracanych', 'Tak, bo zajmuje mniej pamięci'], 'W parametrach prostsze są dwie metody albo null obsłużony na wejściu.'),
    70: Q('C', 'orElse(wczytajDomyslny()) i pełny Optional. Ile razy wykona się wczytajDomyslny()?', ['0', 'Zależy od bazy', '1', 'Tyle razy, ile jest wierszy w tabeli'], 'Java liczy argument, zanim wywoła metodę. orElseGet(this::wczytajDomyslny) tego uniknie.'),
    71: Q('C', 'Eksport całej tabeli do pliku. Jak czytać?', ['Do listy, potem do pliku', 'Strona po stronie w przeglądarce', 'Wiersz po wierszu prosto do pliku', 'Jednym tekstem złożonym w pamięci'], 'Pamięć zostaje stała, nawet przy dziesiątkach milionów wierszy.'),
    72: Q('C', 'Zapytanie działa w 5 ms, a strona ładuje się 3 s. Co sprawdzić?', ['Indeksy', 'Typy kolumn', 'Ile razy to zapytanie się wykonuje', 'Kolejność kolumn w tabeli z danymi'], '600 × 5 ms to 3 sekundy. Klasyczne N+1.'),
    73: Q('C', 'Spring Data: findAll() na dużej tabeli. Czym zastąpić?', ['findAll().stream()', 'deleteAll()', 'findAll(PageRequest.of(0, 20))', 'findAll() uruchomione w osobnym wątku'], 'Dostajesz Page z listą, numerem strony i liczbą wszystkich.'),
    74: Q('C', 'Page a Slice w Spring Data?', ['To samo', 'Slice jest starszy', 'Slice nie liczy wszystkich wierszy', 'Page działa tylko z kluczem tekstowym'], 'Slice pobiera jeden wiersz więcej i wie tylko, czy jest dalej.'),
    75: Q('D', 'Kursor w API, np. next=MTk4MDoy. Co w nim jest?', ['Hasło', 'Numer strony', 'Cały wynik', 'Zakodowane miejsce, na którym skończyła się strona'], 'Klient ma go tylko odesłać. Sprawdź go jak każde dane z zewnątrz.'),
    76: Q('A', 'Czy Base64 ukrywa zawartość kursora?', ['Nie, każdy może ją odczytać', 'Tak', 'Tak, gdy jest krótki', 'Tak, o ile użyjesz wersji dla adresów URL'], 'To tylko inny zapis. Nie wkładaj tam tajemnic i nie ufaj zawartości.'),
    77: Q('D', 'Liczniki przy filtrach: „dramat (12)”. Skąd?', ['Z listy na stronie', 'Z pamięci', 'Z osobnego zapytania na każdy gatunek', 'Z jednego GROUP BY'], 'Zera dołoży LEFT JOIN ze słownikiem gatunków.'),
    78: Q('D', 'Co zwróci SELECT … LIMIT 10 bez ORDER BY?', ['Dziesięć najnowszych', 'Dziesięć pierwszych dodanych', 'Błąd', 'Dziesięć dowolnych wierszy'], 'Często wyglądają na pierwsze dodane, aż któregoś dnia przestaną.'),
    79: Q('A', 'Metoda repozytorium pobiera dane i wysyła e-mail. Co jest nie tak?', ['Miesza dwa zadania i trzyma połączenie', 'Nic', 'Jest za krótka', 'E-maile trzeba wysyłać z poziomu bazy'], 'Repozytorium tylko czyta i zapisuje. Resztę robi serwis.'),
    80: Q('D', 'Test metody find. Co sprawdzić oprócz znalezienia?', ['Kolor wyniku', 'Czas w nanosekundach', 'Nazwę tabeli', 'Numer, którego nie ma'], 'Pusty przypadek to najczęstsze źródło błędów.'),
    81: Q('D', 'Test sortowania wstawia filmy już w dobrej kolejności. Co jest źle?', ['Nic', 'Za mało filmów', 'Zły typ kolumny', 'Przejdzie nawet bez ORDER BY'], 'Wstawiaj dane w kolejności pomieszanej.'),
    82: Q('A', 'Ile zapytań to rozsądny wynik dla strony z listą?', ['Kilka', 'Tyle, ile wierszy', 'Setki', 'Co najmniej jedno na każdą kolumnę'], 'Lista, licznik, może słownik. Liczba nie powinna rosnąć z liczbą wierszy.'),
    83: Q('C', 'Komunikat „Nie znaleziono” czy „Nie znaleziono filmu 99”?', ['Pierwszy, bo krótszy', 'Obojętne', 'Drugi, od razu wiadomo, czego szukano', 'Żaden, wyjątki nie mają mieć tekstu'], 'W logu z nocy to różnica między minutą a godziną szukania.'),
    84: Q('A', 'Odczyt raportu blokuje zapisy? W PostgreSQL zwykły SELECT:', ['Nie blokuje zapisów', 'Blokuje całą tabelę', 'Blokuje czytane wiersze', 'Wymaga wyłączenia wszystkich użytkowników'], 'Czytający widzą swój obraz danych. Blokuje dopiero FOR UPDATE.'),
    85: Q('C', 'Gdzie puścić ciężki raport roczny?', ['Na bazie głównej w południe', 'W przeglądarce', 'Na kopii do odczytu', 'W tej samej transakcji co zakupy'], 'Kopia bywa opóźniona o sekundy, a dla raportu to bez znaczenia.'),
    86: Q('B', 'Zapisujesz komentarz i od razu czytasz z kopii do odczytu. Co grozi?', ['Nic', 'Komentarza jeszcze tam nie ma', 'Komentarz będzie podwójny', 'Kopia nadpisze dane w bazie głównej'], 'Odczyt zaraz po własnym zapisie kieruj do bazy głównej.'),
    87: Q('C', 'SELECT zwraca pieniądze jako SUM(kwota). Jaki typ w Javie?', ['int', 'double', 'BigDecimal', 'String zamieniany na liczbę przy wyświetlaniu'], 'I pamiętaj, że suma z niczego to null.'),
    88: Q('B', 'Dwie metody różnią się tylko jednym WHERE. Co zrobić?', ['Skopiować', 'Wspólna metoda na zapytanie i odczyt wiersza', 'Połączyć tabele', 'Pobierać wszystko i wybierać w obu'], 'SQL podajesz jako parametr z kodu, nigdy od użytkownika.'),
    89: Q('B', 'Kiedy filtr w Javie jest w porządku?', ['Zawsze', 'Dla małej listy, którą i tak już masz', 'Dla milionów wierszy', 'Gdy warunek dotyczy zwykłej liczby'], 'Np. słownik krajów wczytany raz do pamięci.'),
    90: Q('C', 'Która odpowiedź bazy oznacza błąd, a nie brak danych?', ['Pusta lista', 'COUNT równe 0', 'SQLException', 'Optional.empty() z metody find'], 'Nie zamieniaj wyjątku na pustą listę, bo awaria będzie wyglądać jak brak zamówień.'),
    91: Q('D', 'catch (SQLException e) { return List.of(); }. Co jest źle?', ['Nic', 'Brakuje next()', 'Lista powinna być null', 'Awaria udaje brak wyników'], 'Klient zobaczy pusty koszyk zamiast komunikatu „spróbuj później”.'),
    92: Q('B', 'Rekrutacja: „co to jest N+1?”', ['Rodzaj indeksu', 'Zapytanie o listę i po jednym na każdy element', 'Numer nowego wiersza', 'Błąd zaokrąglenia przy dodawaniu'], 'Podaj też naprawę: JOIN, IN, a w JPA fetch join.'),
    93: Q('D', 'Rekrutacja: „OFFSET czy kursor?”', ['Zawsze OFFSET', 'To to samo', 'Kursor działa tylko w MySQL', 'OFFSET do małych list, kursor do dużych i zmiennych'], 'Wspomnij o jednoznacznym sortowaniu, bo potrzebują go oba.'),
    94: Q('B', 'Rekrutacja: „Optional czy null?”', ['null, bo szybszy', 'Optional jako wynik metody, która może nic nie znaleźć', 'Optional wszędzie', 'null dla list, a Optional dla liczb'], 'Lista zostaje listą, a pole klasy zwykłym polem.'),
    95: Q('A', 'Które zdanie jest fałszywe?', ['LIMIT zastępuje ORDER BY', 'EXISTS kończy na pierwszym trafieniu', 'COUNT(*) zawsze daje wiersz', 'Pusta lista to dobry wynik'], 'LIMIT tylko ucina. O tym, które wiersze zostaną, decyduje sortowanie.'),
    96: Q('A', 'Ułóż kolejność pracy bazy.', ['WHERE, ORDER BY, LIMIT', 'LIMIT, WHERE, ORDER BY', 'ORDER BY, LIMIT, WHERE', 'LIMIT, ORDER BY, WHERE'], 'Najpierw wybór, potem kolejność, na końcu ucięcie.'),
    97: Q('B', 'Strona pokazuje 20 z 3 milionów produktów. Co ma pojechać do Javy?', ['3 miliony wierszy', '20 lub 21 wierszy i ewentualnie licznik', 'Sama liczba', 'Wszystkie numery, a reszta w pętli'], '21. wiersz zdradzi, czy pokazać „następna strona”.'),
    98: Q('C', 'Co jest najlepszą nazwą metody?', ['get()', 'data1()', 'findActiveByGenre(genre)', 'selectZBazyDanychWszystkoCoPasuje()'], 'Mówi, co i według czego, bez zaglądania do środka.'),
    99: Q('C', 'Nowa osoba dodała ORDER BY w Javie „bo prościej”. Co odpowiesz?', ['Dobrze', 'Sortowanie jest zbędne', 'Przy stronach posortuje tylko tę jedną stronę', 'W Javie nie da się sortować po dacie'], 'LIMIT bez sortowania w bazie wybiera przypadkowe wiersze.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Pobierz wszystko, wybierz w Javie', 'Każdy element pobieraj osobno', 'Brak wyniku to zawsze wyjątek', 'Pytaj o tyle, ile pokażesz, i jednym zapytaniem'], 'Baza jest od wybierania, a Java od decyzji, co z tym zrobić.'),
  },
  grafiki: [
    { plik: 'q-offset', pytania: [28, 29, 31], svg: ['tabele', { title: 'Ktoś dodał wpis 10, zanim kliknięto „strona 2”',
      alt: 'Strona pierwsza pokazała 9, 8, 7. OFFSET 3 daje 7, 6, 5, więc 7 pojawia się drugi raz. Warunek mniejsze niż 7 daje 6, 5, 4.',
      tables: [{ name: 'ORDER BY nr DESC LIMIT 3', cols: ['strona 2 przez', 'wiersze', 'skutek'], rows: [['OFFSET 3', '7, 6, 5', '7 po raz drugi'], ['WHERE nr < 7', '6, 5, 4', 'dobrze']], cell: { '0,2': 'no', '1,2': 'ok' } }], note: 'Pierwsza strona pokazała 9, 8, 7. OFFSET liczy od nowa, a „od miejsca” nie.' }] },
    { plik: 'q-zakres', pytania: [38, 39], svg: ['tabele', { title: 'Sprzedaż w maju: który wiersz się liczy?',
      alt: 'Sprzedaż 31 maja o 18:30 gubi BETWEEN do 31 maja, a zakres mniejsze niż 1 czerwca ją obejmuje.',
      tables: [{ name: 'kolumna z godziną', cols: ['chwila', 'BETWEEN 01.05 AND 31.05', '>= 01.05 i < 01.06'], rows: [['30.04 23:59', 'nie', 'nie'], ['01.05 00:00', 'tak', 'tak'], ['31.05 18:30', 'nie', 'tak'], ['01.06 00:00', 'nie', 'nie']], cell: { '1,1': 'ok', '1,2': 'ok', '2,1': 'no', '2,2': 'ok' } }], note: 'Sama data 31.05 oznacza północ, czyli początek tego dnia.' }] },
    { plik: 'q-wlasciciel', pytania: [36, 37], svg: ['tabele', { title: 'Ala zmienia numer w adresie na 2',
      alt: 'Zapytanie tylko po numerze oddaje Ali zamówienie Olka. Z warunkiem właściciela wynik jest pusty i odpowiedź to 404.',
      tables: [{ name: 'zamówienie 2 należy do Olka', cols: ['warunek', 'wynik', 'odpowiedź'], rows: [['WHERE nr = 2', 'wiersz Olka', '200, wyciek danych'], ["… AND wlasciciel = 'ala'", 'pusto', '404']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'ok', '1,2': 'ok' } }], note: 'Właściciela bierz z sesji, a nigdy z adresu.' }] },
    { plik: 'q-optional', pytania: [7, 8, 9, 18, 53], svg: ['tabele', { title: 'Co zrobi Optional?', alt: 'Dla pełnego wszystkie metody oddają film. Dla pustego orElse daje zastępnik, orElseThrow opisany wyjątek, get wyjątek bez opisu.',
      tables: [{ name: 'cztery sposoby odebrania', cols: ['metoda', 'jest film', 'nie ma filmu'], rows: [['orElse("brak")', 'film', 'brak'], ['orElseGet(…)', 'film', 'liczy zastępnik'], ['orElseThrow(…)', 'film', 'Twój wyjątek'], ['get()', 'film', 'wyjątek bez opisu']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'no' } }], note: 'Zamiast get() pisz orElseThrow z opisem, czego brakło.' }] },
    { plik: 'q-pustka', pytania: [52, 90, 91], svg: ['tabele', { title: 'Nic nie ma czy coś się zepsuło?',
      alt: 'Pusta lista to 200, brak konkretnego filmu to 404, a wyjątek bazy to 500 lub 503.',
      tables: [{ name: 'co oddać w API', cols: ['sytuacja', 'Java', 'HTTP'], rows: [['szukanie bez trafień', 'pusta lista', '200'], ['nie ma filmu 99', 'Optional.empty()', '404'], ['baza nie działa', 'SQLException', '503']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'no' } }], note: 'Nie zamieniaj trzeciego wiersza na pierwszy.' }] },
  ],
};
