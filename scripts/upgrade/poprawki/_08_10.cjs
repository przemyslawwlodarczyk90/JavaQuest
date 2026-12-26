// 08/10 SELECT: kolumny, aliasy, obliczenia, CASE, DISTINCT, kolejnosc wykonywania, LIMIT i strony
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const prod = tab('produkty', 'id INT, nazwa VARCHAR(20), cena INT, sztuk INT', [[1, 'kalosze', 80, 5], [2, 'kapcie', 30, 0], [3, 'szal', 45, 2], [4, 'beret', 30, null]]);
const start = `CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), dzial VARCHAR(20), cena INT, sztuk INT);
INSERT INTO produkty VALUES (1, 'kalosze', 'buty', 80, 5), (2, 'kapcie', 'buty', 30, 0), (3, 'szal', 'dodatki', 45, 2), (4, 'beret', 'dodatki', 30, NULL);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Strona sklepu pokazuje nazwę, cenę po rabacie i napis „ostatnie sztuki”. W tabeli jest tylko nazwa, cena i liczba. Resztę potrafi wyliczyć zapytanie. Nauczysz się wybierać kolumny, nadawać im nazwy, liczyć na nich i pobierać wynik po kawałku.' },
    { naglowek: 'SELECT — odczyt danych', nowyNaglowek: 'SELECT buduje nową tabelkę', tekst: '`SELECT` niczego nie zmienia w bazie. Tworzy wynik: tabelkę z kolumnami, które wymienisz. `FROM` mówi, skąd wziąć wiersze, `WHERE` które, `ORDER BY` w jakiej kolejności, a `LIMIT` ile. Kolumną wyniku może być też obliczenie, np. `cena * 2`.' },
    { naglowek: 'SELECT jako zamawianie w restauracji z coraz precyzyjniejszymi życzeniami', nowyNaglowek: 'Zamówienie w restauracji', tekst: '„Poproszę wszystko z karty” to `SELECT *`: dostaniesz stół pełen talerzy, z których zjesz dwa. „Zupa i chleb” to lista kolumn. Kelner niesie mniej, przychodzi szybciej, a nowe danie w karcie nie zmieni Twojego zamówienia.' },
    { naglowek: 'LIMIT + OFFSET — mechanizm paginacji', nowyNaglowek: 'W jakiej kolejności baza czyta zapytanie?', tekst: 'Piszesz `SELECT` na początku, ale baza wykonuje je prawie na końcu:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'SELECT nazwa, cena * 2 AS podwojna FROM … WHERE … ORDER BY …',
      alt: 'Najpierw FROM bierze tabelę, WHERE wybiera wiersze, SELECT liczy kolumny i nadaje nazwy, ORDER BY sortuje, LIMIT ucina.',
      steps: [{ code: 'FROM', lines: ['skąd', 'wiersze'], tone: 'net' }, { code: 'WHERE', lines: ['które', 'zostają'], tone: 'net' }, { code: 'SELECT', lines: ['liczy kolumny', 'i nadaje nazwy'], tone: 'vio' }, { code: 'ORDER BY', lines: ['układa', 'wynik'], tone: 'host' }, { code: 'LIMIT', lines: ['bierze', 'początek'], tone: 'ok' }], note: 'Dlatego nowej nazwy „podwojna” nie zna WHERE, ale zna ją ORDER BY.' }] } },
    { naglowek: 'SELECT * vs konkretne kolumny', nowyNaglowek: 'Praktyka: kolumny, nazwy, obliczenia', tekst: 'Nowa nazwa po `AS` obowiązuje tylko w wyniku. Tabela się nie zmienia:', kod: `SELECT nazwa, cena FROM produkty;                      -- tylko to, co pokażesz

SELECT nazwa,
       cena * 0.9                AS po_rabacie,
       cena * sztuk              AS wartosc,          -- NULL, gdy sztuk jest puste
       COALESCE(sztuk, 0)        AS sztuk,
       nazwa || ', ' || cena || ' zł' AS opis
FROM produkty;

SELECT nazwa,
       CASE WHEN sztuk = 0 THEN 'brak'
            WHEN sztuk <= 2 THEN 'ostatnie sztuki'
            WHEN sztuk IS NULL THEN 'zapytaj'
            ELSE 'dostępne' END  AS napis
FROM produkty;` },
    { naglowek: 'Aliasy i DISTINCT', nowyNaglowek: 'Praktyka: odczyt w Javie', tekst: 'Do wyniku sięgasz po nazwie kolumny. Wyliczonej kolumnie nadaj więc nazwę:', kod: `String sql = "SELECT nazwa, cena * 2 AS podwojna FROM produkty WHERE cena >= ? ORDER BY id";

try (PreparedStatement query = connection.prepareStatement(sql)) {
    query.setInt(1, 40);
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) {
            System.out.println(rows.getString("nazwa") + " " + rows.getInt("podwojna"));
        }
    }
}` },
    { naglowek: 'Jak zbudować zapytanie SELECT krok po kroku', nowyNaglowek: 'Pobieranie po stronach', tekst: 'Sklep pokazuje po 3 produkty. `OFFSET` mówi, ile pominąć, `LIMIT` ile wziąć:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Strona nr p, po 3 produkty: OFFSET (p − 1) · 3',
      alt: 'Strona 1 pomija 0 i bierze produkty 1–3. Strona 2 pomija 3 i bierze 4–6. Strona 3 pomija 6 i bierze 7–8, bo więcej nie ma.',
      rows: [{ name: 'strona 1', desc: 'LIMIT 3 OFFSET 0', tag: '1, 2, 3', tone: 'net' }, { name: 'strona 2', desc: 'LIMIT 3 OFFSET 3', tag: '4, 5, 6', tone: 'vio' }, { name: 'strona 3', desc: 'LIMIT 3 OFFSET 6', tag: '7, 8', tone: 'ok' }, { name: 'strona 4', desc: 'LIMIT 3 OFFSET 9', tag: 'pusto', tone: 'brak' }], note: 'Zawsze z ORDER BY po czymś, co się nie powtarza, np. id.' }] } },
    { naglowek: 'DISTINCT działa na całym zestawie wybranych kolumn', nowyNaglowek: 'Praktyka: bez powtórek', tekst: '`DISTINCT` porównuje całe wiersze wyniku, a nie pierwszą kolumnę:', kod: `SELECT DISTINCT dzial FROM produkty;                   -- buty, dodatki

SELECT DISTINCT dzial, cena FROM produkty;             -- każda para raz
-- (buty, 80), (buty, 30), (dodatki, 45), (dodatki, 30)

SELECT COUNT(DISTINCT dzial) FROM produkty;            -- 2` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Lista produktów w sklepie: strona 1, 2, 3.\n- Rozwijana lista miast z tabeli klientów.\n- Raport z kolumną „Cena brutto”.\n- Hibernate pobiera cały obiekt z 40 kolumnami, choć ekran pokazuje dwie.' },
    { naglowek: 'Pułapka: LIMIT bez ORDER BY', nowyNaglowek: 'Pułapki', tekst: '- `LIMIT` bez `ORDER BY`: baza może oddać dowolne wiersze.\n- Sortowanie po cenie przy równych cenach: produkt może być na dwóch stronach albo na żadnej. Dopisz `, id`.\n- `7 / 2` na liczbach całkowitych daje 3.\n- Brak przecinka: `SELECT nazwa cena` to jedna kolumna o nazwie „cena”.\n- `OFFSET 1000000`: baza i tak przechodzi przez milion wierszy.\n- `DISTINCT` dopisany, „bo się powtarza”, zwykle ukrywa błędne złączenie.' },
    { naglowek: 'Paginacja bez ORDER BY', nowyNaglowek: 'Źle: gwiazdka i przypadkowa kolejność', tekst: 'Działa na dziesięciu wierszach, psuje się na prawdziwych danych:', kod: `SELECT * FROM klienci LIMIT 20 OFFSET 40;              -- bez kolejności
                                                       -- i razem z hasłem, bo jest w tabeli
SELECT DISTINCT * FROM produkty;                       -- id i tak się nie powtarza

String third = rows.getString(3);                      // która to kolumna?` },
    { naglowek: 'Naprawa: zawsze ORDER BY z paginacją', nowyNaglowek: 'Dobrze: kolumny, stała kolejność, znacznik', tekst: 'Następna strona od ostatniego widzianego produktu działa szybko także na stronie tysięcznej:', kod: `SELECT id, nazwa, cena
FROM produkty
ORDER BY cena, id                                      -- id rozstrzyga równe ceny
LIMIT 20 OFFSET 40;

SELECT id, nazwa, cena                                 -- „pokaż więcej”
FROM produkty
WHERE id > ?                                           -- ostatnie id z poprzedniej strony
ORDER BY id
LIMIT 20;` },
    { naglowek: 'Katalog: podstawowe klauzule SELECT', nowyNaglowek: 'Ściąga', tekst: 'Kolejność pisania i przydatne funkcje:', kod: `SELECT [DISTINCT] kolumny  FROM tabela  WHERE warunek
GROUP BY …  HAVING …  ORDER BY …  LIMIT n OFFSET m

ile wierszy      LIMIT 10                         PostgreSQL, MySQL, H2
                 FETCH FIRST 10 ROWS ONLY         standard, Oracle, H2, PostgreSQL
                 SELECT TOP 10 …                  SQL Server

tekst            a || b    CONCAT(a, b)    UPPER, LOWER, TRIM, LENGTH, SUBSTRING(a, 1, 3)
liczby           ROUND(x, 2)   ABS   CEIL   FLOOR   x % 2      7 / 2 = 3    7 / 2.0 = 3.5
puste            COALESCE(a, b, 0)    NULLIF(a, 0)
wybór            CASE WHEN … THEN … ELSE … END

nazwa ze spacją: AS "Cena brutto"      tekst: 'kalosze'` },
    { naglowek: 'Kiedy SELECT *, a kiedy konkretne kolumny', nowyNaglowek: 'Kiedy gwiazdka?', tekst: '- W oknie DBeaver, żeby zajrzeć do tabeli: `SELECT * … LIMIT 10`.\n- W kodzie aplikacji: wypisz kolumny. Szybciej, czytelniej i bez przypadkowego wysłania hasła.\n- `COUNT(*)` to co innego: liczy wiersze i jest w porządku.' },
    { naglowek: 'Podsumowanie', tekst: 'Wypisz potrzebne kolumny, wyliczonym nadaj nazwy, a kolejność ustal przez `ORDER BY`. Baza najpierw wybiera wiersze, potem liczy kolumny, na końcu sortuje i ucina. Znając tę kolejność, zrozumiesz większość dziwnych błędów w zapytaniach.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Pobierz całą tabelę gwiazdką i wypisz nazwy kolumn z metadanych. Potem dodaj kolumnę i sprawdź, co się zmieniło.', hint: 'getMetaData().getColumnCount() i getColumnLabel(i).', solution: P(start, `System.out.println(columns(db, "SELECT * FROM produkty"));           // [ID, NAZWA, DZIAL, CENA, SZTUK]
System.out.println(columns(db, "SELECT nazwa, cena FROM produkty")); // [NAZWA, CENA]
db.run("ALTER TABLE produkty ADD COLUMN cena_zakupu INT");
System.out.println(columns(db, "SELECT * FROM produkty"));           // doszła CENA_ZAKUPU, której klient nie powinien widzieć
System.out.println(columns(db, "SELECT nazwa, cena FROM produkty")); // bez zmian`, `static List<String> columns(Db db, String sql) throws SQLException {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        List<String> names = new ArrayList<>();
        for (int i = 1; i <= rows.getMetaData().getColumnCount(); i++) names.add(rows.getMetaData().getColumnLabel(i));
        return names;
    }
}

`) },
    2: { prompt: 'Pokaż listę: nazwa, cena po rabacie 10% i ile się oszczędza. Zaokrąglij do groszy.', hint: 'ROUND(cena * 0.9, 2). Obie kolumny nazwij.', solution: P(start, `db.show("SELECT nazwa, ROUND(cena * 0.9, 2) AS po_rabacie, ROUND(cena * 0.1, 2) AS taniej FROM produkty ORDER BY id");
// kalosze 72.0 8.0, kapcie 27.0 3.0, szal 40.5 4.5, beret 27.0 3.0
db.show("SELECT cena FROM produkty WHERE id = 1"); // 80, tabela się nie zmieniła`) },
    3: { prompt: 'Odczytaj wyliczoną kolumnę w Javie: raz bez nazwy, raz z AS. Co się stanie przy getInt("cena")?', hint: 'Bez AS kolumna ma nazwę nadaną przez bazę.', solution: P(start, `for (String sql : List.of("SELECT cena * 2 FROM produkty WHERE id = 1", "SELECT cena * 2 AS podwojna FROM produkty WHERE id = 1")) {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        rows.next();
        System.out.println("nazwa kolumny: " + rows.getMetaData().getColumnLabel(1));
        System.out.println("podwojna = " + rows.getInt("podwojna")); // za pierwszym razem błąd
    } catch (SQLException e) {
        System.out.println("nie ma kolumny podwojna, kod " + e.getSQLState()); // 42S22
    }
}`) },
    4: { prompt: 'Napisz zapytanie, które dla każdego produktu zwraca napis: „brak”, „ostatnie sztuki”, „dostępne” lub „zapytaj”.', hint: 'CASE sprawdza warunki po kolei. Puste sztuk łap przez IS NULL.', solution: P(start, `db.show("""
        SELECT nazwa, sztuk,
               CASE WHEN sztuk IS NULL THEN 'zapytaj'
                    WHEN sztuk = 0 THEN 'brak'
                    WHEN sztuk <= 2 THEN 'ostatnie sztuki'
                    ELSE 'dostępne' END AS napis
        FROM produkty ORDER BY id""");
// dostępne, brak, ostatnie sztuki, zapytaj`) },
    5: { prompt: 'Wypisz działy bez powtórzeń, potem pary dział i cena. Policz, ile jest różnych działów.', hint: 'DISTINCT patrzy na cały wiersz wyniku. COUNT(DISTINCT kolumna).', solution: P(start + "\nINSERT INTO produkty VALUES (5, 'klapki', 'buty', 30, 9);", `db.show("SELECT DISTINCT dzial FROM produkty ORDER BY dzial");             // buty, dodatki
db.show("SELECT DISTINCT dzial, cena FROM produkty ORDER BY dzial, cena"); // 4 pary: kapcie i klapki dają tę samą
db.show("SELECT COUNT(*) AS produktow, COUNT(DISTINCT dzial) AS dzialow, COUNT(DISTINCT cena) AS cen FROM produkty"); // 5 | 2 | 3`) },
    6: { prompt: 'Użyj nowej nazwy kolumny w WHERE i w ORDER BY. Które zadziała? Napraw drugie dwoma sposobami.', hint: 'Powtórz obliczenie albo zapytaj wynik zapytania: FROM (SELECT …) t.', solution: P(start, `System.out.println("ORDER BY wartosc: " + db.attempt("SELECT nazwa, cena * sztuk AS wartosc FROM produkty ORDER BY wartosc"));      // przyjęte
System.out.println("WHERE wartosc: " + db.attempt("SELECT nazwa, cena * sztuk AS wartosc FROM produkty WHERE wartosc > 100"));    // odrzucone, kod 42S22
db.show("SELECT nazwa, cena * sztuk AS wartosc FROM produkty WHERE cena * sztuk > 80 ORDER BY id");                          // kalosze 400, szal 90
db.show("SELECT nazwa, wartosc FROM (SELECT id, nazwa, cena * sztuk AS wartosc FROM produkty) t WHERE wartosc > 80 ORDER BY id"); // to samo`) },
    7: { prompt: 'Pokaż trzy najtańsze produkty. Zadbaj o to, by przy równych cenach wynik był zawsze taki sam.', hint: 'ORDER BY cena, id. Sprawdź też FETCH FIRST … WITH TIES.', solution: P(start, `db.show("SELECT nazwa, cena FROM produkty ORDER BY cena, id LIMIT 3"); // kapcie, beret, szal
db.show("SELECT nazwa, cena FROM produkty ORDER BY cena FETCH FIRST 1 ROW WITH TIES"); // kapcie i beret, bo mają równą cenę
db.show("SELECT nazwa FROM produkty ORDER BY cena DESC, id LIMIT 1"); // kalosze`) },
    8: { prompt: 'Napisz metodę page(nr, rozmiar) dla 8 produktów po 3. Wypisz wszystkie strony, także pustą.', hint: 'OFFSET = (nr − 1) × rozmiar. LIMIT i OFFSET mogą być parametrami.', solution: P("CREATE TABLE produkty AS SELECT x AS id, 'produkt ' || x AS nazwa FROM SYSTEM_RANGE(1, 8);", `for (int number = 1; number <= 4; number++) System.out.println("strona " + number + ": " + page(db.connection, number, 3));
// [1, 2, 3], [4, 5, 6], [7, 8], []
try {
    page(db.connection, 0, 3);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`, `static List<Integer> page(Connection connection, int number, int size) throws SQLException {
    if (number < 1 || size < 1 || size > 100) throw new IllegalArgumentException("Zła strona lub rozmiar: " + number + ", " + size);
    try (PreparedStatement query = connection.prepareStatement("SELECT id FROM produkty ORDER BY id LIMIT ? OFFSET ?")) {
        query.setInt(1, size);
        query.setLong(2, (number - 1L) * size);
        try (ResultSet rows = query.executeQuery()) {
            List<Integer> result = new ArrayList<>();
            while (rows.next()) result.add(rows.getInt(1));
            return result;
        }
    }
}

`) },
    9: { prompt: 'Zamień wiersze wyniku na rekordy Javy. Obsłuż puste „sztuk”, żeby nie zamieniło się w zero.', hint: 'getObject("sztuk", Integer.class) zwraca null, a getInt zwraca 0.', solution: P(start, `try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa, cena, sztuk FROM produkty ORDER BY id")) {
    List<Product> products = new ArrayList<>();
    while (rows.next()) products.add(new Product(rows.getString("nazwa"), rows.getInt("cena"), rows.getObject("sztuk", Integer.class)));
    products.forEach(System.out::println); // beret ma count=null, kapcie count=0
}`, `record Product(String name, int price, Integer count) { }

`) },
    10: { prompt: 'Sprawdź trzy dzielenia: 7 przez 2, procent sprzedanych sztuk i dzielenie przez zero.', hint: 'Pomnóż przez 100.0 albo użyj CAST. NULLIF(x, 0) chroni przed zerem.', solution: P(`CREATE TABLE sprzedaz (nazwa VARCHAR(20), sprzedane INT, dostawa INT);
INSERT INTO sprzedaz VALUES ('kalosze', 1, 3), ('kapcie', 7, 8), ('beret', 0, 0);`, `db.show("SELECT 7 / 2 AS calkowite, 7 / 2.0 AS z_czescia"); // 3 i 3.5 (H2 dopisuje zera)
db.show("SELECT sprzedane / NULLIF(dostawa, 0) * 100 AS zle FROM sprzedaz ORDER BY nazwa"); // beret null, kalosze 0, kapcie 0
System.out.println("bez NULLIF: " + db.attempt("SELECT 100 * sprzedane / dostawa FROM sprzedaz")); // odrzucone, kod 22012
db.show("SELECT nazwa, ROUND(100.0 * sprzedane / NULLIF(dostawa, 0), 1) AS procent FROM sprzedaz ORDER BY nazwa"); // null, 33.3, 87.5`) },
    11: { prompt: 'Zbuduj opis do etykiety: „KALOSZE, 80 zł”. Dodaj skrót z trzech liter i zadbaj o puste pola.', hint: 'UPPER, ||, SUBSTRING. Jedno NULL w || psuje cały tekst.', solution: P(start, `db.show("SELECT UPPER(nazwa) || ', ' || cena || ' zł' AS etykieta, SUBSTRING(nazwa, 1, 3) AS skrot FROM produkty ORDER BY id");
db.show("SELECT nazwa || ': ' || sztuk || ' szt.' AS zle FROM produkty WHERE id = 4");                        // null
db.show("SELECT nazwa || ': ' || COALESCE(CAST(sztuk AS VARCHAR), '?') || ' szt.' AS dobrze FROM produkty WHERE id = 4"); // beret: ? szt.`) },
    12: { prompt: 'Policz cenę końcową: rabat procentowy albo kwotowy, ale nigdy mniej niż 1 zł.', hint: 'COALESCE dla brakującego rabatu, GREATEST(…, 1) dla dolnej granicy.', solution: P(`CREATE TABLE oferty (nazwa VARCHAR(20), cena INT, procent INT, kwota INT);
INSERT INTO oferty VALUES ('kalosze', 80, 25, NULL), ('kapcie', 30, NULL, 40), ('szal', 45, NULL, NULL);`, `db.show("""
        SELECT nazwa, cena,
               GREATEST(ROUND(cena * (100 - COALESCE(procent, 0)) / 100.0 - COALESCE(kwota, 0), 2), 1) AS do_zaplaty
        FROM oferty ORDER BY nazwa""");
// kalosze 60, kapcie 1 (a nie minus 10), szal 45`) },
    13: { prompt: 'Zwróć stronę razem z informacją, czy jest następna. Zrób to jednym zapytaniem, bez liczenia wszystkich wierszy.', hint: 'Poproś o jeden wiersz więcej, niż pokażesz.', solution: P("CREATE TABLE produkty AS SELECT x AS id FROM SYSTEM_RANGE(1, 7);", `for (int offset = 0; offset < 7; offset += 3) System.out.println(slice(db.connection, offset, 3));
// [1, 2, 3] dalej, [4, 5, 6] dalej, [7] koniec`, `record Slice(List<Integer> ids, boolean hasNext) { }

static Slice slice(Connection connection, int offset, int size) throws SQLException {
    try (PreparedStatement query = connection.prepareStatement("SELECT id FROM produkty ORDER BY id LIMIT ? OFFSET ?")) {
        query.setInt(1, size + 1);
        query.setInt(2, offset);
        try (ResultSet rows = query.executeQuery()) {
            List<Integer> ids = new ArrayList<>();
            while (rows.next()) ids.add(rows.getInt(1));
            boolean hasNext = ids.size() > size;
            return new Slice(hasNext ? ids.subList(0, size) : ids, hasNext);
        }
    }
}
// Tak działa Slice w Spring Data. Page dodatkowo liczy wszystkie wiersze.

`) },
    14: { prompt: 'Zrób „pokaż więcej” od ostatniego widzianego id. Dodaj w trakcie nowy produkt na początku i porównaj z OFFSET.', hint: 'WHERE id < ostatnie ORDER BY id DESC LIMIT 3.', solution: P("CREATE TABLE produkty AS SELECT x AS id FROM SYSTEM_RANGE(1, 9);", `System.out.println("strona 1: " + ids(db, "SELECT id FROM produkty ORDER BY id DESC LIMIT 3"));                      // 9 8 7
db.run("INSERT INTO produkty VALUES (10)"); // ktoś dodał nowość
System.out.println("OFFSET 3: " + ids(db, "SELECT id FROM produkty ORDER BY id DESC LIMIT 3 OFFSET 3"));            // 7 6 5, siódemka drugi raz
System.out.println("od ostatniego: " + ids(db, "SELECT id FROM produkty WHERE id < 7 ORDER BY id DESC LIMIT 3"));    // 6 5 4`, `static List<Integer> ids(Db db, String sql) throws SQLException {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        List<Integer> result = new ArrayList<>();
        while (rows.next()) result.add(rows.getInt(1));
        return result;
    }
}

`) },
    15: { prompt: 'Zrób „pokaż więcej” przy sortowaniu po cenie, gdy ceny się powtarzają. Żaden produkt nie może zginąć.', hint: 'Warunek na parę: cena > ostatnia OR (cena = ostatnia AND id > ostatnie).', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, cena INT);
INSERT INTO produkty VALUES (1, 30), (2, 30), (3, 30), (4, 45), (5, 20);`, `int lastPrice = Integer.MIN_VALUE;
int lastId = 0;
try (PreparedStatement query = db.connection.prepareStatement("SELECT id, cena FROM produkty WHERE cena > ? OR (cena = ? AND id > ?) ORDER BY cena, id LIMIT 2")) {
    while (true) {
        query.setInt(1, lastPrice);
        query.setInt(2, lastPrice);
        query.setInt(3, lastId);
        List<String> page = new ArrayList<>();
        try (ResultSet rows = query.executeQuery()) {
            while (rows.next()) {
                lastId = rows.getInt("id");
                lastPrice = rows.getInt("cena");
                page.add(lastId + " za " + lastPrice);
            }
        }
        if (page.isEmpty()) break;
        System.out.println(page); // [5 za 20, 1 za 30], [2 za 30, 3 za 30], [4 za 45]
    }
}
db.show("SELECT id FROM produkty WHERE cena > 30 ORDER BY cena, id"); // sam warunek na cenę zgubiłby 2 i 3`) },
    16: { prompt: 'Pozwól użytkownikowi wybrać kolumny do eksportu. Dopuść tylko znane nazwy i zachowaj jego kolejność.', hint: 'Lista dozwolonych. Nazw kolumn nie da się podać przez ?.', solution: P(start, `db.show(select(List.of("nazwa", "cena")));
db.show(select(List.of("sztuk", "nazwa")));
for (List<String> bad : List.of(List.<String>of(), List.of("haslo"), List.of("cena FROM produkty --"))) {
    try {
        select(bad);
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`, `static final Set<String> ALLOWED = Set.of("id", "nazwa", "cena", "sztuk");

static String select(List<String> columns) {
    if (columns.isEmpty()) throw new IllegalArgumentException("Wybierz przynajmniej jedną kolumnę");
    for (String column : columns) if (!ALLOWED.contains(column)) throw new IllegalArgumentException("Nieznana kolumna: " + column);
    return "SELECT " + String.join(", ", columns) + " FROM produkty ORDER BY id";
}

`) },
    17: { prompt: 'Zapisz wynik dowolnego SELECT do CSV. Nagłówek weź z nazw po AS, a tekst ze średnikiem ujmij w cudzysłów.', hint: 'getColumnLabel zwraca nazwę po AS. Cudzysłów w środku podwój.', solution: P(`CREATE TABLE klienci (imie VARCHAR(30), uwagi VARCHAR(50));
INSERT INTO klienci VALUES ('Ala', 'dzwonić; po 18'), ('Olek', NULL), ('Ewa', 'mówi "hej"');`, `System.out.print(csv(db, "SELECT imie AS \\"Imię\\", uwagi AS \\"Uwagi\\" FROM klienci ORDER BY imie"));
// Imię;Uwagi
// Ala;"dzwonić; po 18"
// Ewa;"mówi ""hej"""
// Olek;`, `static String csv(Db db, String sql) throws SQLException {
    StringBuilder text = new StringBuilder();
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        int count = rows.getMetaData().getColumnCount();
        for (int i = 1; i <= count; i++) text.append(i > 1 ? ";" : "").append(cell(rows.getMetaData().getColumnLabel(i)));
        text.append("\\n");
        while (rows.next()) {
            for (int i = 1; i <= count; i++) text.append(i > 1 ? ";" : "").append(cell(rows.getString(i)));
            text.append("\\n");
        }
    }
    return text.toString();
}

static String cell(String value) {
    if (value == null) return "";
    if (!value.contains(";") && !value.contains("\\"") && !value.contains("\\n")) return value;
    return '"' + value.replace("\\"", "\\"\\"") + '"';
}

`) },
    18: { prompt: 'Znajdź brakujący przecinek: SELECT nazwa cena FROM produkty. Sprawdź, ile kolumn ma wynik i co w nich jest.', hint: 'Słowo AS można pominąć, więc „cena” staje się nową nazwą.', solution: P(start, `try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa cena FROM produkty WHERE id = 1")) {
    rows.next();
    System.out.println("kolumn: " + rows.getMetaData().getColumnCount()); // 1
    System.out.println("cena = " + rows.getString("cena"));               // kalosze
}
db.show("SELECT nazwa, cena FROM produkty WHERE id = 1"); // z przecinkiem: kalosze 80
// Pisząc AS zawsze, od razu zauważysz, że go tu nie planowano.`) },
    19: { prompt: 'Napisz metodę, która wypisze dowolny wynik jako równą tabelkę: szerokość kolumn dopasuj do najdłuższego tekstu.', hint: 'Najpierw zbierz wszystkie wiersze, potem policz szerokości.', solution: P(start, `printTable(db, "SELECT id, nazwa, sztuk FROM produkty ORDER BY id");
printTable(db, "SELECT dzial FROM produkty WHERE id > 100");`, `static void printTable(Db db, String sql) throws SQLException {
    List<List<String>> lines = new ArrayList<>();
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        int count = rows.getMetaData().getColumnCount();
        List<String> header = new ArrayList<>();
        for (int i = 1; i <= count; i++) header.add(rows.getMetaData().getColumnLabel(i).toLowerCase(Locale.ROOT));
        lines.add(header);
        while (rows.next()) {
            List<String> line = new ArrayList<>();
            for (int i = 1; i <= count; i++) line.add(Objects.requireNonNullElse(rows.getString(i), "-"));
            lines.add(line);
        }
    }
    int[] widths = new int[lines.get(0).size()];
    for (List<String> line : lines) for (int i = 0; i < widths.length; i++) widths[i] = Math.max(widths[i], line.get(i).length());
    for (List<String> line : lines) {
        StringBuilder text = new StringBuilder("|");
        for (int i = 0; i < widths.length; i++) text.append(' ').append(line.get(i)).append(" ".repeat(widths[i] - line.get(i).length())).append(" |");
        System.out.println(text);
    }
    if (lines.size() == 1) System.out.println("(brak wierszy)");
}

`) },
    20: { prompt: 'Pokaż, że kolejność bez ORDER BY nie jest obietnicą: usuń wiersz, dodaj go ponownie i dołóż indeks. Porównaj wyniki.', hint: 'Zapytanie „WHERE cena > 0” może po dodaniu indeksu iść w kolejności cen.', solution: P(`CREATE TABLE produkty (id INT, nazwa VARCHAR(20), cena INT);
INSERT INTO produkty VALUES (1, 'kalosze', 80), (2, 'kapcie', 30), (3, 'szal', 45);`, `String sql = "SELECT cena FROM produkty WHERE cena > 0";
db.show(sql); // zwykle w kolejności dodania
db.run("CREATE INDEX ix_cena ON produkty (cena)");
db.show(sql); // teraz H2 idzie po indeksie: 30, 45, 80
db.show(sql + " ORDER BY id"); // jedyna pewna kolejność: 80, 30, 45`) },
    21: { prompt: 'Zrób pełną odpowiedź dla listy: wiersze strony, numer, liczba stron i liczba wszystkich produktów.', hint: 'Dwa zapytania: COUNT(*) i strona. Liczba stron = zaokrąglenie w górę.', solution: P("CREATE TABLE produkty AS SELECT x AS id FROM SYSTEM_RANGE(1, 23);", `System.out.println(page(db.connection, 1, 10));  // strona 1 z 3
System.out.println(page(db.connection, 3, 10));  // 21, 22, 23
System.out.println(page(db.connection, 99, 10)); // pusta lista, nadal 3 strony`, `record Page(List<Integer> ids, int number, int pages, long total) { }

static Page page(Connection connection, int number, int size) throws SQLException {
    long total;
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM produkty")) {
        rows.next();
        total = rows.getLong(1);
    }
    List<Integer> ids = new ArrayList<>();
    try (PreparedStatement query = connection.prepareStatement("SELECT id FROM produkty ORDER BY id LIMIT ? OFFSET ?")) {
        query.setInt(1, size);
        query.setLong(2, (number - 1L) * size);
        try (ResultSet rows = query.executeQuery()) {
            while (rows.next()) ids.add(rows.getInt(1));
        }
    }
    return new Page(ids, number, (int) ((total + size - 1) / size), total);
}

`) },
    22: { prompt: 'Zamień liczby na słowa i grupy: stan zamówienia 1, 2, 3 na nazwy oraz wiek na „dziecko”, „dorosły”, „senior”.', hint: 'Dwa rodzaje CASE: CASE stan WHEN 1 … i CASE WHEN wiek < 18 ….', solution: P(`CREATE TABLE zamowienia (nr INT, stan INT, wiek INT);
INSERT INTO zamowienia VALUES (1, 1, 12), (2, 3, 40), (3, 9, 70), (4, NULL, NULL);`, `db.show("""
        SELECT nr,
               CASE stan WHEN 1 THEN 'nowe' WHEN 2 THEN 'opłacone' WHEN 3 THEN 'wysłane' ELSE 'nieznany stan' END AS stan,
               CASE WHEN wiek < 18 THEN 'dziecko' WHEN wiek < 65 THEN 'dorosły' WHEN wiek >= 65 THEN 'senior' ELSE 'brak danych' END AS grupa
        FROM zamowienia ORDER BY nr""");
// nowe dziecko, wysłane dorosły, nieznany stan senior, nieznany stan brak danych`) },
    23: { prompt: 'Porównaj zaokrąglanie: każda pozycja osobno i dopiero suma. O ile groszy różni się paragon?', hint: 'SUM(ROUND(x, 2)) i ROUND(SUM(x), 2).', solution: P(`CREATE TABLE pozycje (netto DECIMAL(10,2));
INSERT INTO pozycje VALUES (0.33), (0.33), (0.33), (0.33);`, `db.show("SELECT netto, netto * 0.23 AS vat, ROUND(netto * 0.23, 2) AS vat_zaokraglony FROM pozycje LIMIT 1"); // 0.0759 -> 0.08
db.show("SELECT SUM(ROUND(netto * 0.23, 2)) AS po_pozycji, ROUND(SUM(netto * 0.23), 2) AS na_koncu FROM pozycje"); // 0.32 | 0.30
// Obie metody bywają poprawne. Ważne, by faktura, baza i ekran używały tej samej.`) },
    24: { prompt: 'Zmierz stronę pierwszą i bardzo daleką z OFFSET, a potem to samo z warunkiem na id.', hint: 'Baza musi przejść przez wszystkie pominięte wiersze. Wyłącz pamięć wyników H2.', solution: P("CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(40));\nINSERT INTO produkty SELECT x, 'produkt ' || x FROM SYSTEM_RANGE(1, 300000);\nSET OPTIMIZE_REUSE_RESULTS 0;", `for (String sql : List.of("SELECT id, nazwa FROM produkty ORDER BY id LIMIT 20", "SELECT id, nazwa FROM produkty ORDER BY id LIMIT 20 OFFSET 299000", "SELECT id, nazwa FROM produkty WHERE id > 299000 ORDER BY id LIMIT 20")) {
    long best = Long.MAX_VALUE;
    int first = 0;
    for (int i = 0; i < 5; i++) {
        long start = System.nanoTime();
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
            rows.next();
            first = rows.getInt(1);
        }
        best = Math.min(best, System.nanoTime() - start);
    }
    System.out.println(sql.substring(sql.indexOf("produkty")) + ": pierwszy wiersz " + first + ", " + best / 1000 + " mikrosekund");
}
// OFFSET i WHERE zaczynają od tego samego wiersza 299001, ale OFFSET jest wielokrotnie wolniejszy.`) },
    25: { prompt: 'Przygotuj podgląd listy z długimi opisami: pierwsze 20 znaków i „…”, a pełny opis dopiero po kliknięciu.', hint: 'CASE WHEN LENGTH(opis) > 20. Porównaj, ile znaków przesyłasz.', solution: P(`CREATE TABLE produkty (id INT, nazwa VARCHAR(20), opis VARCHAR(5000));
INSERT INTO produkty VALUES (1, 'kalosze', 'Zielone kalosze na deszcz, z grubą podeszwą' || REPEAT('!', 3000)), (2, 'szal', 'Ciepły'), (3, 'beret', NULL);`, `db.show("SELECT nazwa, CASE WHEN LENGTH(opis) > 20 THEN SUBSTRING(opis, 1, 20) || '…' ELSE COALESCE(opis, '') END AS podglad FROM produkty ORDER BY id");
db.show("SELECT SUM(LENGTH(opis)) AS calosc, SUM(LEAST(LENGTH(opis), 21)) AS podglad FROM produkty"); // 3049 | 27`) },
    26: { prompt: 'Użytkownicy wpisali e-maile z różną wielkością liter i spacjami. Wypisz listę bez powtórek.', hint: 'DISTINCT LOWER(TRIM(email)). Porównaj z samym DISTINCT.', solution: P(`CREATE TABLE zapisy (email VARCHAR(40));
INSERT INTO zapisy VALUES ('ala@x.pl'), ('Ala@x.pl'), (' ala@x.pl '), ('olek@x.pl'), (NULL), (NULL);`, `db.show("SELECT COUNT(*) AS wszystkich FROM (SELECT DISTINCT email FROM zapisy) t"); // 5: trzy wersje Ali, Olek i jedno puste
db.show("SELECT DISTINCT LOWER(TRIM(email)) AS email FROM zapisy WHERE email IS NOT NULL ORDER BY email"); // ala, olek
db.show("SELECT COUNT(DISTINCT LOWER(TRIM(email))) AS osob FROM zapisy"); // 2, puste pominięte`) },
    27: { prompt: 'Zrób raport pracowników: pensja roczna, dodatek 10% i różnica do najwyższej pensji.', hint: 'Najwyższą pensję weź podzapytaniem w nawiasie.', solution: P(`CREATE TABLE pracownicy (imie VARCHAR(20), pensja INT);
INSERT INTO pracownicy VALUES ('Ala', 9000), ('Olek', 7000), ('Ewa', 9000);`, `db.show("""
        SELECT imie, pensja,
               pensja * 12 AS rocznie,
               pensja / 10 AS dodatek,
               (SELECT MAX(pensja) FROM pracownicy) - pensja AS do_najwyzszej
        FROM pracownicy ORDER BY pensja DESC, imie""");
// Ala 0, Ewa 0, Olek 2000`) },
    28: { prompt: 'Wylosuj 3 produkty na stronę główną. Zrób to dwoma sposobami i powiedz, który nadaje się do wielkiej tabeli.', hint: 'ORDER BY RAND() sortuje wszystko. Losowe id i WHERE id >= ? czyta kilka wierszy.', solution: P("CREATE TABLE produkty AS SELECT x AS id FROM SYSTEM_RANGE(1, 5000);\nALTER TABLE produkty ALTER COLUMN id SET NOT NULL;\nALTER TABLE produkty ADD PRIMARY KEY (id);", `System.out.println("ORDER BY RAND(): " + count(db, "SELECT id FROM produkty ORDER BY RAND() LIMIT 3") + " różne");
Set<Integer> picked = new LinkedHashSet<>();
Random random = new Random();
try (PreparedStatement query = db.connection.prepareStatement("SELECT id FROM produkty WHERE id >= ? ORDER BY id LIMIT 1")) {
    while (picked.size() < 3) {
        query.setInt(1, random.nextInt(5000) + 1);
        try (ResultSet rows = query.executeQuery()) {
            if (rows.next()) picked.add(rows.getInt(1));
        }
    }
}
System.out.println("losowe id: " + picked.size() + " różne");
// Drugi sposób czyta kilka wierszy z indeksu. Przy dziurach w numerach faworyzuje produkt za dziurą.`, `static int count(Db db, String sql) throws SQLException {
    Set<Integer> ids = new HashSet<>();
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        while (rows.next()) ids.add(rows.getInt(1));
    }
    return ids.size();
}

`) },
    29: { prompt: 'Przeczytaj 50 000 wierszy bez trzymania wszystkich w pamięci. Licz sumę w trakcie i ustaw wielkość porcji.', hint: 'setFetchSize(1000) i pętla po ResultSet, bez listy.', solution: P("CREATE TABLE sprzedaz AS SELECT x AS id, MOD(x, 100) AS kwota FROM SYSTEM_RANGE(1, 50000);", `long sum = 0;
int rowsRead = 0;
db.connection.setAutoCommit(false); // PostgreSQL wymaga tego, by czytać porcjami
try (PreparedStatement query = db.connection.prepareStatement("SELECT kwota FROM sprzedaz ORDER BY id")) {
    query.setFetchSize(1000);
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) {
            sum += rows.getInt(1);
            rowsRead++;
        }
    }
}
System.out.println(rowsRead + " wierszy, suma " + sum); // 50000 wierszy, suma 2475000
db.show("SELECT SUM(kwota) AS suma FROM sprzedaz"); // a tak najprościej: niech policzy baza`) },
    30: { prompt: 'Zrób wyszukiwarkę sklepu: część nazwy, dział, cena do, sortowanie i strona. Każdy filtr może być pominięty.', hint: 'Dopisuj warunki do listy, a wartości do parametrów. Sortowanie wybieraj ze słownika.', solution: P(start, `System.out.println(search(db.connection, new Filter("ka", null, null, "cena", 1)));       // [kapcie, kalosze]
System.out.println(search(db.connection, new Filter(null, "dodatki", 40, "nazwa", 1)));    // [beret]
System.out.println(search(db.connection, new Filter(null, null, null, "cena-malejaco", 1))); // [kalosze, szal]
System.out.println(search(db.connection, new Filter(null, null, null, "cena-malejaco", 2))); // [kapcie, beret]
System.out.println(search(db.connection, new Filter("' OR 1=1 --", null, null, "x", 1)));    // [], a nie cała tabela`, `record Filter(String text, String department, Integer maxPrice, String sort, int page) { }

static final Map<String, String> SORTS = Map.of("nazwa", "nazwa, id", "cena", "cena, id", "cena-malejaco", "cena DESC, id");
static final int SIZE = 2;

static List<String> search(Connection connection, Filter filter) throws SQLException {
    List<String> conditions = new ArrayList<>();
    List<Object> values = new ArrayList<>();
    if (filter.text() != null) {
        conditions.add("LOWER(nazwa) LIKE ?");
        values.add("%" + filter.text().toLowerCase(Locale.ROOT) + "%");
    }
    if (filter.department() != null) {
        conditions.add("dzial = ?");
        values.add(filter.department());
    }
    if (filter.maxPrice() != null) {
        conditions.add("cena <= ?");
        values.add(filter.maxPrice());
    }
    String where = conditions.isEmpty() ? "" : " WHERE " + String.join(" AND ", conditions);
    String order = SORTS.getOrDefault(filter.sort(), "id");
    values.add(SIZE);
    values.add((filter.page() - 1) * SIZE);
    try (PreparedStatement query = connection.prepareStatement("SELECT nazwa FROM produkty" + where + " ORDER BY " + order + " LIMIT ? OFFSET ?")) {
        for (int i = 0; i < values.size(); i++) query.setObject(i + 1, values.get(i));
        try (ResultSet rows = query.executeQuery()) {
            List<String> names = new ArrayList<>();
            while (rows.next()) names.add(rows.getString(1));
            return names;
        }
    }
}

`) },
  },
  quiz: {
    1: Q('A', 'Co znaczy gwiazdka w SELECT * FROM produkty?', ['Wszystkie kolumny', 'Wszystkie tabele', 'Tylko klucz główny', 'Dowolną, losowo wybraną kolumnę'], 'Kolumny przychodzą w kolejności z tabeli. Wiersze wybiera dopiero WHERE.'),
    2: Q('D', 'Czemu w kodzie aplikacji lepiej wypisać kolumny?', ['Gwiazdka jest zabroniona', 'Gwiazdka zwraca puste pola', 'Tak wymaga Java', 'Mniej danych i brak niespodzianek po zmianie tabeli'], 'Nowa kolumna, np. cena zakupu, nie trafi przypadkiem do klienta.'),
    3: Q('A', 'Co robi AS w SELECT cena * 2 AS podwojna?', ['Nadaje kolumnie nazwę w wyniku', 'Zmienia nazwę w tabeli', 'Zapisuje wynik w bazie', 'Zamienia liczbę na tekst'], 'W Javie odczytasz ją przez getInt("podwojna").'),
    4: Q('B', 'Czy przy nowej nazwie kolumny trzeba pisać AS?', ['Tak, zawsze', 'Nie, ale z AS łatwiej zauważyć pomyłkę', 'Tylko przy liczbach', 'Tak, inaczej baza zgłosi błąd'], 'SELECT nazwa cena działa i jest zwykle zapomnianym przecinkiem.'),
    5: Q('D', 'Co robi DISTINCT?', ['Sortuje', 'Usuwa puste wartości', 'Kasuje powtórki z tabeli', 'Usuwa powtórzone wiersze z wyniku'], 'Tabela się nie zmienia. Kilka wartości NULL też daje w wyniku jedną.'),
    6: Q('C', 'SELECT DISTINCT dzial, cena. Co nie może się powtórzyć?', ['Sam dział', 'Sama cena', 'Para dział i cena', 'Dział ani cena, każde osobno'], 'Dział „buty” może wystąpić kilka razy, za każdym razem z inną ceną.'),
    7: Q('B', 'Co robi WHERE?', ['Sortuje wynik', 'Zostawia wiersze spełniające warunek', 'Wybiera kolumny', 'Ogranicza wynik do podanej liczby wierszy'], 'Warunek sprawdzany jest dla każdego wiersza osobno. Kolumny wybierasz po słowie SELECT.'),
    8: Q('C', 'Co robi LIMIT 10?', ['Skraca teksty', 'Pomija 10 wierszy', 'Oddaje najwyżej 10 wierszy', 'Zatrzymuje zapytanie po 10 sekundach'], 'To górna granica: gdy pasuje tylko 7 wierszy, dostaniesz 7.'),
    9: Q('B', 'LIMIT bez ORDER BY. Czy zawsze dostaniesz te same wiersze?', ['Tak', 'Nie, baza może oddać dowolne', 'Tak, najstarsze', 'Tak, o ile tabela ma klucz główny'], 'Kolejność może się zmienić po dodaniu indeksu, usunięciu wierszy lub aktualizacji bazy.'),
    10: Q('D', 'Do czego służy OFFSET?', ['Do sortowania', 'Do przesunięcia dat', 'Do liczenia wierszy', 'Do pominięcia pierwszych wierszy'], 'LIMIT 10 OFFSET 20 pokaże wiersze od 21 do 30.'),
    11: S('D', 'Co zwróci zapytanie?', ['80 kalosze', 'kalosze', '1 kalosze 80 5', 'kalosze 80'], 'Kolumny są dokładnie takie i w takiej kolejności, jak w SELECT.', 'SELECT nazwa, cena FROM produkty WHERE id = 1', [prod]),
    12: S('C', 'Co zwróci zapytanie?', ['80, 30, 45, 30', '80, 45', '30, 45, 80', '30, 30, 45, 80'], 'Cena 30 występuje dwa razy, a w wyniku zostaje jedna.', 'SELECT DISTINCT cena FROM produkty ORDER BY cena', [prod]),
    13: S('C', 'Ile wierszy ma wynik wewnętrznego zapytania?', ['3', '2', '4', '1'], 'Obie trzydziestki mają inną liczbę sztuk (0 i NULL), więc pary się nie powtarzają.', 'SELECT COUNT(*) FROM\n    (SELECT DISTINCT cena, sztuk FROM produkty) t', [prod]),
    14: B('C', 'Co się stanie?', ['Dwa wiersze', 'Wszystkie wiersze', 'Błąd, WHERE nie zna nazwy c', 'Pusty wynik i ostrzeżenie w logach'], 'WHERE działa przed SELECT, więc nowej nazwy jeszcze nie ma. Napisz WHERE cena > 40.', 'CREATE TABLE produkty (nazwa VARCHAR(20), cena INT);\nSELECT cena AS c FROM produkty WHERE c > 40'),
    15: S('A', 'Co zwróci zapytanie?', ['160, 90, 60, 60', 'Błąd', '60, 60, 90, 160', '80, 45, 30, 30'], 'ORDER BY działa po SELECT, więc nazwa podwojna już istnieje.', 'SELECT cena * 2 AS podwojna FROM produkty\nORDER BY podwojna DESC', [prod]),
    16: S('D', 'Co zwróci zapytanie?', ['400, 0, 90, 30', '400, 0, 90, 0', 'Błąd', '400, 0, 90, NULL'], 'Beret ma puste sztuk, a obliczenie z NULL daje NULL.', 'SELECT cena * sztuk FROM produkty ORDER BY id', [prod]),
    17: S('C', 'Co zwróci zapytanie?', ['3.5', '4', '3', 'Błąd'], 'Obie liczby są całkowite, więc reszta przepada. 7 / 2.0 dałoby 3,5. MySQL odda 3,5 od razu.', 'SELECT 7 / 2'),
    18: S('D', 'Co zwróci zapytanie?', ['kalosze 80', '80', 'Błąd', 'kalosze'], 'Brakuje przecinka, więc cena stała się nową nazwą kolumny nazwa.', 'SELECT nazwa cena FROM produkty WHERE id = 1', [prod]),
    19: S('B', 'Co zwróci zapytanie?', ['jest, brak, jest, NULL', 'jest, brak, jest, brak', 'jest, jest, jest, brak', 'Błąd'], 'Warunek NULL > 0 nie jest prawdą, więc beret trafia do ELSE. To, że nie znamy liczby, warto pokazać inaczej.', "SELECT CASE WHEN sztuk > 0 THEN 'jest' ELSE 'brak' END\nFROM produkty ORDER BY id", [prod]),
    20: S('D', 'Co zwróci zapytanie?', ['jest, brak', '0, jest', 'Błąd', 'jest, NULL'], 'CASE bez ELSE daje NULL, gdy nic nie pasuje.', "SELECT CASE WHEN sztuk > 0 THEN 'jest' END\nFROM produkty WHERE id <= 2 ORDER BY id", [prod]),
    21: S('D', 'Co zwróci zapytanie?', ['kalosze, kapcie', 'szal, beret', 'kapcie', 'kapcie, szal'], 'Pomija jeden wiersz i bierze dwa następne.', 'SELECT nazwa FROM produkty\nORDER BY id LIMIT 2 OFFSET 1', [prod]),
    22: S('A', 'Co zwróci zapytanie?', ['beret, kapcie', 'kapcie, beret', 'szal, kalosze', 'kapcie, szal'], 'Dwie najniższe ceny są równe, więc rozstrzyga nazwa, alfabetycznie.', 'SELECT nazwa FROM produkty\nORDER BY cena, nazwa LIMIT 2', [prod]),
    23: S('A', 'Co zwróci zapytanie?', ['kalosze za 80', 'kalosze', 'kalosze + 80', 'Błąd'], 'Znaki || łączą teksty, a liczba 80 zamienia się na tekst. W MySQL użyj CONCAT.', "SELECT nazwa || ' za ' || cena FROM produkty WHERE id = 1", [prod]),
    24: B('D', 'Co się stanie?', ['kalosze80', '80', 'Pusty wynik', 'Błąd, plus służy do liczb'], 'H2 próbuje zamienić „kalosze” na liczbę. Teksty łączy || albo CONCAT.', "CREATE TABLE produkty (nazwa VARCHAR(20), cena INT);\nINSERT INTO produkty VALUES ('kalosze', 80);\nSELECT nazwa + cena FROM produkty"),
    25: S('A', 'Co zwróci zapytanie?', ['5, 0, 2, 0', '5, 0, 2, NULL', '5, 2', '0, 0, 0, 0'], 'COALESCE oddaje pierwszą niepustą wartość. Zero i brak danych wyglądają teraz tak samo.', 'SELECT COALESCE(sztuk, 0) FROM produkty ORDER BY id', [prod]),
    26: Q('B', 'Kiedy SELECT * jest w porządku?', ['W kodzie sklepu', 'W oknie DBeaver, żeby zajrzeć do tabeli', 'Nigdy', 'W odpowiedzi wysyłanej do przeglądarki'], 'Dodaj LIMIT 10, zwłaszcza na wielkich tabelach.'),
    27: Q('B', 'Czy COUNT(*) ma tę samą wadę co SELECT *?', ['Tak', 'Nie, liczy wiersze i nie pobiera kolumn', 'Tak, w PostgreSQL', 'Nie, ale pomija puste wiersze'], 'COUNT(kolumna) liczy co innego: wiersze z niepustą wartością.'),
    28: Q('D', 'Tabela klientów ma kolumnę z hasłem. Co grozi przy SELECT * w API?', ['Nic', 'Wolniejszy zapis', 'Błąd składni', 'Skrót hasła może trafić do odpowiedzi'], 'Zapytanie i obiekt odpowiedzi powinny mieć tylko pola do pokazania.'),
    29: Q('C', 'Ekran pokazuje 2 z 40 kolumn. Co zyskasz, wybierając dwie?', ['Nic', 'Nowszą wersję danych', 'Mniej danych w sieci i pamięci', 'Gwarancję, że zapytanie użyje indeksu'], 'Różnica rośnie, gdy wśród pozostałych są długie opisy lub zdjęcia.'),
    30: Q('B', 'Jak w Spring Data pobrać tylko nazwę i cenę?', ['findAll()', 'Projekcja: rekord lub interfejs z dwoma polami', 'Usunąć pola z encji', 'Pobrać wszystko i wyzerować resztę'], 'Zapytanie będzie miało wtedy dwie kolumny.'),
    31: Q('B', 'Strona nr 5 po 20 produktów. Jaki OFFSET?', ['100', '80', '5', '20'], '(5 − 1) × 20 = 80. Pomijasz cztery pełne strony.'),
    32: Q('A', '45 produktów po 10 na stronie. Ile stron?', ['5', '4', '4,5', '6'], 'Ostatnia ma 5 produktów. W Javie: (45 + 10 − 1) / 10 = 5.'),
    33: Q('C', 'Sortujesz strony po cenie, a wiele cen jest równych. Co się psuje?', ['Nic', 'Zapytanie zgłasza błąd', 'Produkt może być na dwóch stronach albo na żadnej', 'Produkty z równą ceną znikną z wyniku'], 'Dopisz id: ORDER BY cena, id. Wtedy kolejność jest jednoznaczna.'),
    34: Q('C', 'Czemu OFFSET 1000000 jest wolny?', ['Liczba jest za długa', 'Baza sortuje dwa razy', 'Baza przechodzi przez milion pominiętych wierszy', 'Baza wysyła je do Javy, a ta je odrzuca'], 'Lepiej: WHERE id > ostatnie ORDER BY id LIMIT 20.'),
    35: Q('A', '„Pokaż więcej” od ostatniego id. Jaka jest wada?', ['Nie da się skoczyć od razu na stronę 57', 'Jest wolne', 'Gubi wiersze', 'Wymaga dwóch połączeń z bazą'], 'Do przewijanej listy to nie przeszkadza, a działa szybko i nie powtarza wierszy.'),
    36: Q('C', 'Klient ogląda stronę 1, a ktoś dodaje nowość na początku. Co zobaczy na stronie 2 z OFFSET?', ['Same nowości', 'Nic', 'Ostatni produkt ze strony 1 jeszcze raz', 'Błąd, bo dane się zmieniły'], 'Wszystko przesunęło się o jeden. Warunek na ostatnie id tego nie ma.'),
    37: Q('D', 'Jak sprawdzić, czy jest następna strona, bez COUNT(*)?', ['Nie da się', 'Zapytać dwa razy', 'Sprawdzić zegar', 'Poprosić o jeden wiersz więcej'], 'Przychodzi 21 zamiast 20, więc jest coś dalej. Ten jeden odrzucasz.'),
    38: Q('D', 'Użytkownik wpisał rozmiar strony 1000000. Co robić?', ['Wykonać', 'Zwrócić pustą stronę', 'Zmienić na 1', 'Ograniczyć do np. 100'], 'Inaczej jedno żądanie może zająć całą pamięć aplikacji.'),
    39: Q('C', 'Jak ograniczyć wynik do 10 wierszy w SQL Server?', ['LIMIT 10', 'ROWNUM 10', 'SELECT TOP 10', 'FIRST 10 bez ORDER BY'], 'Standard zna FETCH FIRST 10 ROWS ONLY. LIMIT mają PostgreSQL, MySQL i H2.'),
    40: Q('C', 'Co robi FETCH FIRST 3 ROWS WITH TIES?', ['Bierze trzy losowe', 'Usuwa remisy', 'Bierze trzy i remisy z trzecim', 'Bierze trzy, ale każdy z inną ceną'], 'Przydaje się w rankingu, gdy dwie osoby dzielą trzecie miejsce.'),
    41: Q('D', 'DISTINCT „naprawia” powtórki po dołączeniu drugiej tabeli. Co sprawdzić?', ['Nic', 'Kolejność kolumn', 'Wielkość liter', 'Czy złączenie nie mnoży wierszy'], 'Klient z trzema zamówieniami pojawia się trzy razy. Może chodziło o EXISTS.'),
    42: Q('D', 'SELECT DISTINCT * z tabeli z kluczem głównym. Co da?', ['Mniej wierszy', 'Błąd', 'Jeden wiersz', 'To samo co bez DISTINCT, tylko wolniej'], 'Id jest zawsze inne, więc dwa takie same wiersze nie istnieją.'),
    43: Q('B', 'COUNT(DISTINCT miasto). Co z pustymi miastami?', ['Liczą się jako jedno', 'Są pomijane', 'Każde liczy się osobno', 'Zapytanie zwraca wtedy NULL'], 'A SELECT DISTINCT miasto pokaże jeden wiersz z NULL.'),
    44: Q('B', 'Jak nazwać kolumnę „Cena brutto” ze spacją?', ["AS 'Cena brutto'", 'AS "Cena brutto"', 'AS Cena brutto', 'AS (Cena brutto)'], 'Podwójny cudzysłów to nazwa, a pojedynczy to tekst. Tak jest w standardzie, w PostgreSQL i H2.'),
    45: Q('A', "WHERE nazwa = \"szal\" w PostgreSQL. Co się stanie?", ['Błąd, nie ma kolumny szal', 'Znajdzie szal', 'Pusty wynik', 'Znajdzie szal niezależnie od wielkości liter'], 'Cudzysłów oznacza nazwę kolumny. Tekst bierz w apostrofy.'),
    46: Q('A', 'Tekst z apostrofem w SQL: jak zapisać O\'Neil?', ["'O''Neil'", '"O\'Neil"', "'O\\Neil'", "'O' + 'Neil' z apostrofem"], 'Apostrof podwaja się. W Javie użyj parametru ? i nie myśl o tym wcale.'),
    47: Q('B', 'Kolumna wyliczona nie ma nazwy. Jak ją odczytać w Javie?', ['Nie da się', 'Po numerze, a najlepiej dopisać AS', 'getString("*")', 'Zmienić nazwę w tabeli'], 'Numer psuje się po zmianie kolejności kolumn. Nazwa jest bezpieczniejsza.'),
    48: Q('C', 'rows.getString(3) w starym kodzie. Co jest ryzykowne?', ['Nic', 'Numeracja od zera', 'Po zmianie kolumn numer 3 to co innego', 'getString działa tylko na tekstach'], 'Numeracja idzie od 1 według kolejności w SELECT. Nazwa jest odporna na takie zmiany.'),
    49: Q('C', 'Pusta kolumna INT i rows.getInt("sztuk"). Co dostaniesz?', ['null', 'Wyjątek', '0', '-1, które oznacza brak wartości'], 'Zero i brak wyglądają tak samo. Użyj getObject("sztuk", Integer.class).'),
    50: Q('D', 'W jakiej kolejności baza wykonuje zapytanie?', ['SELECT, FROM, WHERE', 'LIMIT, WHERE, FROM', 'ORDER BY, SELECT, FROM', 'FROM, WHERE, SELECT, ORDER BY, LIMIT'], 'Tak wygląda logiczna kolejność. Wewnątrz baza może robić to sprytniej, ale wynik musi być ten sam.'),
    51: Q('A', 'Sortowanie i LIMIT 3. Co jest pierwsze?', ['Sortowanie, potem pierwsze trzy', 'Trzy wiersze, potem ich sortowanie', 'Obojętnie', 'Zależy od wielkości tabeli'], 'Dlatego dostajesz trzy najtańsze, a nie trzy przypadkowe ułożone według ceny.'),
    52: Q('D', 'Chcesz użyć wyliczonej kolumny w WHERE bez powtarzania wzoru. Jak?', ['WHERE AS', 'ORDER BY', 'DISTINCT', 'Zapytanie w FROM albo WITH'], 'SELECT … FROM (SELECT cena * sztuk AS wartosc …) t WHERE wartosc > 100.'),
    53: Q('A', 'cena * 0.9 dla ceny 45. Co z groszami?', ['Wynik 40.5, bo 0.9 ma część ułamkową', '40', '41', 'Błąd, bo cena jest typu INT'], 'Dopiero 45 / 10 * 9 na liczbach całkowitych dałoby 36.'),
    54: Q('A', 'Procent: 100 * 1 / 3 na INT. Wynik?', ['33', '33.33', '0', '34'], 'Najpierw 100 × 1, potem dzielenie całkowite. Odwrotnie, 1 / 3 * 100, wyszłoby 0.'),
    55: Q('D', 'Dzielenie przez kolumnę, która bywa zerem. Jak się zabezpieczyć?', ['Dodać 1', 'Usunąć zera z tabeli', 'ROUND(b, 0)', 'a / NULLIF(b, 0)'], 'NULLIF zamienia zero na NULL, więc wynik jest pusty zamiast błędu.'),
    56: Q('D', 'Warunki CASE: sztuk <= 10, potem sztuk <= 2. Co jest źle?', ['Nic', 'Za dużo warunków', 'Brak przecinka', 'Drugi nigdy się nie wykona'], 'CASE bierze pierwszy pasujący. Zacznij od węższego warunku.'),
    57: Q('D', 'Jaki typ powinny mieć wszystkie wyniki w CASE?', ['Dowolny', 'Tylko tekst', 'Tylko liczba', 'Taki sam lub zgodny'], "THEN 'brak' ELSE 5 zmusza bazę do zamiany typów i często kończy się błędem."),
    58: Q('C', 'Zapytanie bez FROM, np. SELECT 1 + 2. Czy zadziała w PostgreSQL?', ['Nie', 'Tylko w transakcji', 'Tak, zwróci 3', 'Tak, ale zwróci pusty wiersz'], 'Przydaje się do sprawdzenia funkcji lub połączenia. Starsze Oracle chcą FROM dual.'),
    59: Q('B', 'Do czego pula połączeń używa SELECT 1?', ['Do liczenia', 'Do sprawdzenia, czy połączenie żyje', 'Do blokady', 'Do pobrania pierwszego wiersza z tabeli'], 'To najlżejsze zapytanie. Nowe sterowniki robią to przez isValid().'),
    60: Q('B', 'Raport sortuje milion wierszy, ale pokazuje 10. Co pomoże najbardziej?', ['DISTINCT', 'Indeks na kolumnie sortowania', 'Więcej kolumn', 'Sortowanie w Javie po pobraniu wszystkiego'], 'Z indeksem baza bierze pierwsze 10 z gotowej kolejności.'),
    61: Q('A', 'Pobrać wszystko do Javy i tam odfiltrować?', ['Nie, WHERE zrobi to w bazie i wyśle mniej', 'Tak, Java jest szybsza', 'Tak, tak jest czytelniej', 'Tak, jeśli tabela ma klucz główny'], 'Na 100 wierszach nie widać różnicy. Na milionie kończy się pamięć.'),
    62: Q('D', 'Zapytanie zwraca 2 mln wierszy do pliku. Jak nie zapchać pamięci?', ['List.of()', 'Większy monitor', 'DISTINCT', 'setFetchSize i zapis wiersz po wierszu'], 'W PostgreSQL działa to tylko z wyłączonym autocommitem.'),
    63: Q('D', 'Co zrobi MySQL przy odczycie 2 mln wierszy z domyślnymi ustawieniami?', ['Odda po 100', 'Odmówi', 'Zapisze plik', 'Sterownik wczyta wszystko do pamięci'], 'Trzeba włączyć czytanie strumieniem, np. useCursorFetch=true i fetchSize.'),
    64: Q('C', 'Wynik SELECT to 0 wierszy. Czy to błąd?', ['Tak, wyjątek', 'Tak, null', 'Nie, pusty ResultSet', 'Nie, jeden wiersz z samymi NULL'], 'Pierwsze next() zwróci false. Wyjątek: COUNT(*) zawsze oddaje jeden wiersz.'),
    65: Q('C', 'Zapomniane rows.next() przed getString(). Skutek?', ['Pierwszy wiersz', 'null', 'SQLException', 'Nazwa kolumny zamiast wartości'], 'Kursor na początku stoi przed pierwszym wierszem.'),
    66: Q('A', 'Czemu warto dać tabeli krótką nazwę: FROM produkty p?', ['Czytelniej przy kilku tabelach', 'Działa szybciej', 'Zmienia nazwę w bazie', 'Bez tego nie zadziała WHERE'], 'p.nazwa i k.nazwa od razu mówią, skąd jest kolumna.'),
    67: Q('B', 'Obie tabele mają kolumnę id, a piszesz SELECT id. Co się stanie?', ['Pierwsza tabela wygra', 'Błąd, nazwa jest niejednoznaczna', 'Dostaniesz obie', 'Baza wybierze tę z mniejszą tabelą'], 'Baza nie zgaduje, o którą kolumnę chodzi. Napisz p.id albo z.id.'),
    68: Q('A', 'SELECT p.*, k.imie. Co to znaczy?', ['Wszystkie kolumny p i imię z k', 'Wszystkie kolumny obu', 'Błąd składni', 'Tylko kolumny wspólne dla p i k'], 'Gwiazdka z nazwą tabeli dotyczy tylko tej tabeli.'),
    69: Q('B', 'Kolumna nazywa się order. Jak ją wybrać w PostgreSQL?', ['SELECT order', 'SELECT "order"', "SELECT 'order'", 'SELECT (order) AS order'], "W apostrofach dostaniesz sam tekst 'order' w każdym wierszu. Lepiej nie używać takich nazw."),
    70: Q('D', 'Cennik ma pokazać cenę z VAT 23%. Gdzie liczyć?', ['W CSS', 'W każdym widoku inaczej', 'Zawsze w przeglądarce', 'W jednym miejscu: w zapytaniu albo w klasie'], 'Ważne, by zaokrąglać wszędzie tak samo. Inaczej faktura i ekran różnią się o grosz.'),
    71: Q('B', 'SUM(ROUND(x, 2)) i ROUND(SUM(x), 2). Czy dadzą to samo?', ['Tak', 'Nie zawsze, mogą się różnić o grosze', 'Drugie zgłosi błąd', 'Tak, o ile wierszy jest mniej niż tysiąc'], 'Każde zaokrąglenie po drodze dodaje małą różnicę.'),
    72: Q('C', 'Rozwijana lista miast z tabeli klientów. Które zapytanie?', ['SELECT miasto', 'SELECT * LIMIT 10', 'SELECT DISTINCT miasto … ORDER BY miasto', 'SELECT COUNT(miasto) … ORDER BY miasto'], 'Bez powtórek i alfabetycznie. Puste usuń przez WHERE miasto IS NOT NULL.'),
    73: Q('B', 'Na liście jest „Łódź”, „łódź” i „Łódź ”. Czemu DISTINCT nie pomógł?', ['Jest zepsuty', 'Dla bazy to trzy różne teksty', 'Działa tylko na liczbach', 'Bo zabrakło klauzuli ORDER BY'], 'DISTINCT TRIM(…) pomoże doraźnie. Lepiej oczyścić dane przy zapisie.'),
    74: Q('C', 'Użytkownik wybiera sortowanie „cena”. Jak je dodać do zapytania?', ['ORDER BY ?', 'Skleić jego tekst', 'Wybrać kolumnę ze słownika w kodzie', 'Posortować w bazie, a potem jeszcze raz w Javie'], 'ORDER BY ? sortuje po stałym tekście, czyli wcale, a sklejanie to dziura.'),
    75: Q('A', 'Znajdź 5 ostatnich zamówień. Które zakończenie?', ['ORDER BY utworzono DESC, id DESC LIMIT 5', 'LIMIT 5', 'ORDER BY utworzono LIMIT 5', 'ORDER BY 5 DESC'], 'Bez DESC dostaniesz najstarsze, a bez ORDER BY przypadkowe.'),
    76: Q('C', 'ORDER BY 2 w zapytaniu. Co znaczy?', ['Dwa wiersze', 'Sortuj dwa razy', 'Sortuj po drugiej kolumnie wyniku', 'Sortuj po kolumnie, która ma wartość 2'], 'Wygodne w oknie, ryzykowne w kodzie: po zmianie kolumn sortuje po czymś innym.'),
    77: Q('B', 'Losowy produkt przez ORDER BY RANDOM() LIMIT 1 na 10 mln wierszy. Problem?', ['Żaden', 'Baza losuje i sortuje wszystkie', 'Zawsze ten sam produkt', 'Funkcja działa tylko na liczbach'], 'Szybciej wylosować id i wziąć pierwszy wiersz od niego.'),
    78: Q('C', 'SELECT nazwa, FROM produkty. Co się stanie?', ['Jedna kolumna', 'Pusta druga kolumna', 'Błąd składni', 'Kolumna o nazwie FROM'], 'Zostaje po usunięciu ostatniej kolumny z listy. Szukaj przecinka przed FROM.'),
    79: Q('D', 'SUBSTRING(nazwa, 1, 3) dla „kalosze”?', ['alo', 'kalo', 'sze', 'kal'], 'W SQL znaki liczy się od 1, a trzecia liczba to długość. W Javie substring(0, 3).'),
    80: Q('A', 'COALESCE(telefon, email, \'brak\'). Co zwróci?', ['Pierwszą niepustą wartość', 'Wszystkie połączone', 'Ostatnią wartość', 'Tekst „brak”, gdy choć jedna jest pusta'], 'Najpierw telefon, potem e-mail, na końcu napis.'),
    81: Q('B', 'Pusty tekst \'\' w telefonie i COALESCE(telefon, \'brak\'). Wynik w PostgreSQL?', ['brak', 'Pusty tekst', 'NULL', 'Błąd, bo to dwa różne typy'], "Pusty tekst to też wartość. Pomaga COALESCE(NULLIF(telefon, ''), 'brak')."),
    82: Q('A', 'Zapytanie działa 3 s. Od czego zacząć?', ['EXPLAIN', 'Restart', 'Usunięcie ORDER BY', 'Dopisanie DISTINCT na początku'], 'Plan pokaże, czy baza czyta całą tabelę i co sortuje.'),
    83: Q('A', 'Podgląd listy z długimi opisami. Co wysłać?', ['Początek opisu, a całość po kliknięciu', 'Zawsze całość', 'Same numery', 'Opis zapisany jako obrazek'], 'SUBSTRING(opis, 1, 100) zmniejsza odpowiedź kilkadziesiąt razy.'),
    84: Q('B', 'Zapytanie dla zalogowanej osoby: „moje zamówienia”. Czego nie może zabraknąć?', ['LIMIT 1', 'WHERE klient_id = ? z sesji', 'DISTINCT', 'Kolumny z hasłem do porównania'], 'Numer klienta bierz z sesji, a nie z adresu strony, bo można go tam podmienić.'),
    85: Q('C', 'Trzy zapytania w pętli dla każdego z 50 produktów. Jak to się nazywa?', ['Paginacja', 'Cache', 'Problem N+1', 'Trzecia postać normalna'], 'Zamiast 151 zapytań wystarczy jedno złączenie albo IN.'),
    86: Q('B', 'Po co WITH przed SELECT?', ['Do uprawnień', 'Do nazwania zapytania pomocniczego', 'Do zapisu', 'Do połączenia z drugim serwerem'], 'WITH drogie AS (SELECT …) SELECT … FROM drogie. Długie zapytanie czyta się krok po kroku.'),
    87: Q('B', 'Ten sam SELECT dwa razy, a wyniki różne. Czy to możliwe?', ['Nie', 'Tak, ktoś zmienił dane pomiędzy', 'Tylko przy LIMIT 0', 'Nie, baza pamięta pierwszy wynik'], 'Gdy obie liczby muszą się zgadzać, czytaj w jednej transakcji o odpowiednim poziomie.'),
    88: Q('D', 'Który wynik jest niepewny bez ORDER BY?', ['COUNT(*)', 'SUM(cena)', 'MAX(cena)', 'Pierwszy wiersz'], 'Liczba, suma i maksimum nie zależą od kolejności.'),
    89: Q('B', 'Test sprawdza: pierwszy wiersz to „kalosze”. Raz przechodzi, raz nie. Czemu?', ['Zła Java', 'W zapytaniu nie ma ORDER BY', 'Za mało pamięci', 'Test uruchamia się zbyt szybko'], 'Dodaj sortowanie albo porównuj zbiory bez kolejności.'),
    90: Q('C', 'Nazwa kolumny w H2: SELECT "nazwa", a tabelę utworzono bez cudzysłowów. Skutek?', ['Działa', 'Zwróci tekst', 'Błąd, bo kolumna to NAZWA', 'Zwróci puste wartości z ostrzeżeniem'], 'Bez cudzysłowów H2 zapisuje nazwy wielkimi literami, a cudzysłów wymaga dokładnej wielkości.'),
    91: Q('D', 'Rekrutacja: „czemu nie SELECT *?”', ['Bo zakazane', 'Bo zwraca duplikaty', 'Bo nie działa z JOIN', 'Zbędne dane, wyciek kolumn i kruchy kod'], 'Dodaj, że do podglądu ręcznego jest w porządku.'),
    92: Q('C', 'Rekrutacja: „czemu alias nie działa w WHERE?”', ['Zły cudzysłów', 'Alias jest za krótki', 'WHERE wykonuje się przed SELECT', 'Alias działa tylko dla nazw tabel'], 'W ORDER BY działa, bo sortowanie jest później.'),
    93: Q('A', 'Rekrutacja: „jak zrobisz strony na wielkiej tabeli?”', ['Od ostatniego id, z indeksem i stałą kolejnością', 'OFFSET, im większy, tym lepiej', 'Wszystko do Javy', 'Osobna tabela dla każdej strony'], 'Wspomnij, że OFFSET jest wygodny przy małych listach z numerami stron.'),
    94: Q('B', 'Które zdanie jest fałszywe?', ['SELECT nie zmienia danych', 'LIMIT sam sortuje wynik', 'AS nadaje nazwę w wyniku', 'DISTINCT porównuje całe wiersze'], 'LIMIT tylko ucina. Kolejność ustala ORDER BY.'),
    95: Q('A', 'Które zapytanie da trzy najdroższe produkty?', ['ORDER BY cena DESC, id LIMIT 3', 'LIMIT 3 ORDER BY cena', 'ORDER BY cena LIMIT 3', 'WHERE cena = MAX(cena) LIMIT 3'], 'DESC ustawia najwyższą cenę na początku. LIMIT zawsze stoi po ORDER BY.'),
    96: Q('A', '„Na stronie 2 widzę ten sam produkt co na 1”. Czego szukasz?', ['Sortowania po czymś, co się powtarza', 'Błędu sieci', 'Zbyt wielu kolumn', 'Dwóch produktów o tym samym id'], 'Dopisz id na końcu ORDER BY. Druga możliwość: ktoś dodał produkt w trakcie.'),
    97: Q('A', '„Lista działa, ale strona 5000 ładuje się 8 sekund”. Co proponujesz?', ['Stronicowanie od ostatniego id', 'DISTINCT', 'Większy LIMIT', 'Drugi ORDER BY na tej samej kolumnie'], 'Zapytaj też, czy ktokolwiek naprawdę potrzebuje strony 5000.'),
    98: Q('A', 'Ułóż poprawną kolejność pisania.', ['SELECT, FROM, WHERE, ORDER BY, LIMIT', 'FROM, SELECT, LIMIT, WHERE', 'SELECT, WHERE, FROM, LIMIT, ORDER BY', 'WHERE, FROM, SELECT, ORDER BY, LIMIT'], 'Pisze się w tej kolejności, choć baza zaczyna od FROM.'),
    99: Q('B', 'Co zwróci SELECT \'x\' FROM produkty przy 4 produktach?', ['Jeden x', 'Cztery x', 'Błąd', 'Produkty, których nazwa zaczyna się na x'], 'Stała powtarza się dla każdego wiersza z FROM.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Gwiazdka jest zawsze najlepsza', 'Kolejność wierszy jest oczywista', 'Proś tylko o to, co potrzebne, w ustalonej kolejności', 'Wszystkie obliczenia należy robić w Javie'], 'Dobre zapytanie oddaje dokładnie to, co zobaczy użytkownik.'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [14, 15, 50, 92], svg: ['warstwy', { title: 'Kto zna nazwę po AS?',
      alt: 'FROM i WHERE działają przed SELECT, więc nie znają nowej nazwy. SELECT ją tworzy. ORDER BY działa później i może jej użyć.',
      rows: [{ name: '1. FROM', desc: 'bierze wiersze z tabeli', tag: 'nie zna', tone: 'brak' }, { name: '2. WHERE', desc: 'odrzuca wiersze', tag: 'nie zna: błąd', tone: 'no' }, { name: '3. SELECT', desc: 'liczy cena * 2 AS podwojna', tag: 'tworzy nazwę', tone: 'vio' }, { name: '4. ORDER BY', desc: 'sortuje gotowe kolumny', tag: 'zna', tone: 'ok' }], note: 'W WHERE powtórz obliczenie: WHERE cena * 2 > 100.' }] },
    { plik: 'q-distinct', pytania: [6, 12, 13], svg: ['tabele', { title: 'DISTINCT patrzy na całe wiersze wyniku',
      alt: 'Cztery produkty mają ceny 80, 30, 45, 30. DISTINCT cena daje trzy wiersze. DISTINCT cena, sztuk daje cztery, bo trzydziestki mają inne sztuki.',
      tables: [{ name: 'DISTINCT cena', cols: ['cena'], rows: [[80], [30], [45]], tone: 'ok' }, { name: 'DISTINCT cena, sztuk', cols: ['cena', 'sztuk'], rows: [[80, 5], [30, 0], [45, 2], [30, 'NULL']], mark: { 1: 'host', 3: 'host' }, tone: 'vio' }], arrow: 'o kolumnę więcej', note: 'Druga trzydziestka wróciła, bo różni się liczbą sztuk.' }] },
    { plik: 'q-przesuniecie', pytania: [36, 96], svg: ['tabele', { title: 'Nowość dodana między stroną 1 a stroną 2',
      alt: 'Strona 1 pokazała produkty 9, 8, 7. Po dodaniu produktu 10 strona druga z OFFSET 3 zaczyna się od produktu 7, który już był.',
      tables: [{ name: 'strona 1', cols: ['id'], rows: [[9], [8], [7]], mark: { 2: 'no' } }, { name: 'strona 2 po dodaniu 10', cols: ['id', 'OFFSET 3'], rows: [[10, 'pominięty'], [9, 'pominięty'], [8, 'pominięty'], [7, 'drugi raz'], [6, 'pokazany'], [5, 'pokazany']], mark: { 3: 'no', 4: 'ok', 5: 'ok' }, tone: 'vio' }], arrow: 'ktoś dodał 10', note: 'WHERE id < 7 zacząłby od 6, niezależnie od nowości.' }] },
    { plik: 'q-offset', pytania: [31, 34, 93, 97], svg: ['udzialy', { title: 'LIMIT 20 OFFSET 980: co baza robi z 1000 wierszy?', alt: 'Baza przechodzi przez 1000 wierszy. 980, czyli 98%, pomija, a tylko 20, czyli 2%, oddaje.', rows: [['980 wierszy: przeczytane i pominięte', 98], ['20 wierszy: oddane', 2]], note: 'Im dalsza strona, tym więcej pracy na darmo. WHERE id > … zaczyna od razu we właściwym miejscu.' }] },
    { plik: 'q-przecinek', pytania: [4, 18], svg: ['tabele', { title: 'Jeden przecinek różnicy',
      alt: 'SELECT nazwa cena daje jedną kolumnę o nazwie cena z wartością kalosze. SELECT nazwa, cena daje dwie kolumny: kalosze i 80.',
      tables: [{ name: 'SELECT nazwa cena', cols: ['cena'], rows: [['kalosze']], tone: 'no', cell: { '0,0': 'no' } }, { name: 'SELECT nazwa, cena', cols: ['nazwa', 'cena'], rows: [['kalosze', 80]], tone: 'ok' }], arrow: 'z przecinkiem', note: 'Bez przecinka drugie słowo to nowa nazwa pierwszej kolumny.' }] },
  ],
};
