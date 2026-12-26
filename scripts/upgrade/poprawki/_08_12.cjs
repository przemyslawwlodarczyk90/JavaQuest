// 08/12 ORDER BY: kilka kolumn, remisy, NULL, wlasna kolejnosc, polskie litery, numerowanie, najnowszy w grupie
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const prod = tab('produkty', 'id INT, nazwa VARCHAR(20), dzial VARCHAR(20), cena INT', [[1, 'kalosze', 'buty', 80], [2, 'szal', 'dodatki', 45], [3, 'kapcie', 'buty', 30], [4, 'beret', 'dodatki', 30]]);
const puste = tab('t', 'id INT, cena INT', [[1, 80], [2, null], [3, 30]]);
const start = `CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), dzial VARCHAR(20), cena INT);
INSERT INTO produkty VALUES (1, 'kalosze', 'buty', 80), (2, 'szal', 'dodatki', 45), (3, 'kapcie', 'buty', 30), (4, 'beret', 'dodatki', 30), (5, 'klapki', 'buty', NULL);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient wybiera „od najtańszych” i widzi: 100 zł, 20 zł, 9 zł. Cena była zapisana jako tekst. Nauczysz się układać wyniki tak, jak spodziewa się tego człowiek: liczby, daty, polskie nazwy, puste pola i remisy.' },
    { naglowek: 'ORDER BY — sortowanie wyników', nowyNaglowek: 'Kolejność trzeba zamówić', tekst: 'Tabela to zbiór wierszy bez kolejności. Dopiero `ORDER BY` ją ustala. `ASC` znaczy rosnąco i jest domyślne, `DESC` malejąco. Następne kolumny po przecinku rozstrzygają remisy. Bez `ORDER BY` baza może oddać wiersze za każdym razem inaczej.' },
    { naglowek: 'ORDER BY jako sortownik listów', nowyNaglowek: 'Lista w szkole', tekst: 'Nauczyciel układa uczniów według nazwisk. Trzech Nowaków? Wtedy patrzy na imię. Na nazwiska nikt już nie wraca, bo imię działa tylko wewnątrz grupy Nowaków. Tak samo działa druga kolumna w `ORDER BY nazwisko, imie`.' },
    { naglowek: 'Sortowanie po wielu kolumnach — kolejność ma znaczenie', nowyNaglowek: 'Druga kolumna rozstrzyga remis', tekst: 'Najpierw dział, a wewnątrz działu od najdroższych:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'ORDER BY dzial, cena DESC',
      alt: 'Buty są przed dodatkami. Wewnątrz butów kalosze 80 są przed kapciami 30, a wewnątrz dodatków szal 45 przed beretem 30.',
      tables: [{ name: 'tabela', cols: ['nazwa', 'dzial', 'cena'], rows: [['szal', 'dodatki', 45], ['kapcie', 'buty', 30], ['beret', 'dodatki', 30], ['kalosze', 'buty', 80]] }, { name: 'wynik', cols: ['nazwa', 'dzial', 'cena'], rows: [['kalosze', 'buty', 80], ['kapcie', 'buty', 30], ['szal', 'dodatki', 45], ['beret', 'dodatki', 30]], mark: { 0: 'net', 1: 'net', 2: 'ok', 3: 'ok' }, tone: 'vio' }], arrow: 'sortuj', note: 'Cena układa tylko wiersze z tego samego działu.' }] } },
    { naglowek: 'ASC (rosnąco) i DESC (malejąco)', nowyNaglowek: 'Praktyka: kierunek i remisy', tekst: '`DESC` dotyczy tylko kolumny, przy której stoi:', kod: `SELECT nazwa, cena FROM produkty ORDER BY cena;               -- od najtańszych
SELECT nazwa, cena FROM produkty ORDER BY cena DESC, id;      -- od najdroższych, id rozstrzyga remis

ORDER BY dzial, cena DESC            -- dział rosnąco, cena malejąco
ORDER BY dzial DESC, cena DESC       -- oba malejąco: DESC trzeba napisać dwa razy

SELECT nazwa, cena * sztuk AS wartosc
FROM produkty
ORDER BY wartosc DESC;               -- nowa nazwa tu działa

ORDER BY LENGTH(nazwa), nazwa        -- można sortować po obliczeniu` },
    { naglowek: 'NULLS FIRST i NULLS LAST', nowyNaglowek: 'Praktyka: puste pola i własna kolejność', tekst: 'Zadania bez terminu na koniec, a priorytety w kolejności, którą rozumie człowiek:', kod: `ORDER BY termin NULLS LAST, id                     -- H2, PostgreSQL, Oracle

ORDER BY CASE WHEN termin IS NULL THEN 1 ELSE 0 END, termin, id      -- każda baza

ORDER BY CASE priorytet
             WHEN 'pilne'   THEN 1
             WHEN 'zwykłe'  THEN 2
             WHEN 'kiedyś'  THEN 3
             ELSE 4 END, utworzono

-- alfabetycznie byłoby: kiedyś, pilne, zwykłe` },
    { naglowek: 'Jak zbudować poprawne sortowanie wieloetapowe', nowyNaglowek: 'Cztery pytania przed sortowaniem', tekst: 'Odpowiedz na nie, zanim napiszesz `ORDER BY`:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Lista zadań: od najpilniejszych',
      alt: 'Po czym sortować: termin. W którą stronę: rosnąco. Co z pustymi: na koniec. Co przy remisie: id.',
      rows: [{ name: 'Po czym?', desc: 'po terminie, a nie po tekście z datą', tag: 'termin', tone: 'net' }, { name: 'W którą stronę?', desc: 'najbliższy termin na górze', tag: 'ASC', tone: 'vio' }, { name: 'Co z pustymi?', desc: 'bez terminu na koniec', tag: 'NULLS LAST', tone: 'host' }, { name: 'Co przy remisie?', desc: 'coś, co się nie powtarza', tag: ', id', tone: 'ok' }], note: 'ORDER BY termin ASC NULLS LAST, id' }] } },
    { naglowek: 'Domyślne zachowanie NULL zależy od silnika', nowyNaglowek: 'Praktyka: najnowsze zamówienie każdego klienta', tekst: 'Zwykłe `LIMIT 1` da jeden wiersz dla wszystkich. Numerowanie osobno w każdej grupie da jeden na klienta:', kod: `SELECT klient_id, nr, kwota
FROM (SELECT z.*,
             ROW_NUMBER() OVER (PARTITION BY klient_id ORDER BY utworzono DESC, nr DESC) AS lp
      FROM zamowienia z) t
WHERE lp = 1
ORDER BY klient_id;

-- PostgreSQL krócej:
SELECT DISTINCT ON (klient_id) klient_id, nr, kwota
FROM zamowienia
ORDER BY klient_id, utworzono DESC, nr DESC;` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- „Sortuj: cena, nazwa, najnowsze” w sklepie.\n- Ranking graczy z remisami.\n- Lista miast, na której „Łódź” wypada po „Zakopane”.\n- Test, który raz przechodzi, a raz nie, bo zakładał kolejność.' },
    { naglowek: 'Pułapka: poleganie na niejawnej kolejności bez ORDER BY', nowyNaglowek: 'Pułapki', tekst: '- Liczby w kolumnie tekstowej: „10” jest przed „9”.\n- Puste pola: w H2 i MySQL przy `ASC` są na początku, w PostgreSQL i Oracle na końcu.\n- `ORDER BY ?`: parametr to stały tekst, więc nic nie sortuje.\n- Zwykłe porównanie kodów liter: wielkie przed małymi, a „Ł” po „Z”.\n- `ORDER BY 2` zmienia sens po dodaniu kolumny.\n- Sortowanie wewnątrz podzapytania nie ustala kolejności całego wyniku.' },
    { naglowek: 'Poleganie na przypadkowej kolejności bez ORDER BY', nowyNaglowek: 'Źle: „zawsze było po kolei”', tekst: 'Każda z tych linii kiedyś zawiedzie:', kod: `SELECT nazwa FROM produkty;                        -- liczysz na kolejność dodania

SELECT nazwa FROM produkty ORDER BY cena LIMIT 10 OFFSET 10;   -- remisy skaczą między stronami

query = connection.prepareStatement("SELECT … ORDER BY ?");     // sortuje po stałej
String sql = "SELECT … ORDER BY " + request.getParameter("sort"); // dziura: SQL injection` },
    { naglowek: 'Naprawa: jawny ORDER BY dla każdego zależnego od kolejności zapytania', nowyNaglowek: 'Dobrze: sortowanie ze słownika', tekst: 'Użytkownik wybiera klucz, a tekst SQL pochodzi z kodu:', kod: `static final Map<String, String> SORTS = Map.of(
        "cena",     "cena NULLS LAST, id",
        "drogie",   "cena DESC NULLS LAST, id",
        "nazwa",    "nazwa, id",
        "najnowsze", "utworzono DESC, id DESC");

String order = SORTS.getOrDefault(requested, "id");
String sql = "SELECT id, nazwa, cena FROM produkty ORDER BY " + order + " LIMIT ? OFFSET ?";` },
    { naglowek: 'Katalog: składnia ORDER BY', nowyNaglowek: 'Ściąga', tekst: 'Zapisy i numerowanie:', kod: `ORDER BY a                  rosnąco            ORDER BY a DESC            malejąco
ORDER BY a, b DESC          b rozstrzyga remis ORDER BY a NULLS LAST      puste na końcu
ORDER BY LOWER(a)           bez wielkości      ORDER BY CAST(a AS INT)    tekst jak liczba
ORDER BY CASE … END         własna kolejność   ORDER BY a COLLATE "pl-x-icu"   PostgreSQL

punkty        90  90  80
ROW_NUMBER()   1   2   3     zawsze różne
RANK()         1   1   3     remis zostawia dziurę
DENSE_RANK()   1   1   2     bez dziury

puste przy ASC:   H2, MySQL, SQL Server na początku      PostgreSQL, Oracle na końcu` },
    { naglowek: 'Kiedy stosować ORDER BY', nowyNaglowek: 'Kiedy nie sortować?', tekst: '- Liczysz sumę lub liczbę wierszy: kolejność niczego nie zmienia.\n- W podzapytaniu bez `LIMIT`: baza i tak może ją pominąć.\n- Milion wierszy do pliku, w którym kolejność jest obojętna.\n- Wszędzie indziej, gdzie człowiek patrzy na listę: sortuj, i to do końca, razem z remisami.' },
    { naglowek: 'Podsumowanie', tekst: 'Kolejność wyniku istnieje tylko wtedy, gdy ją zamówisz. Wybierz kolumnę o właściwym typie, kierunek, miejsce pustych pól i rozstrzygnięcie remisu. Wybór użytkownika zamień na gotowy fragment z kodu. Wtedy lista wygląda tak samo dziś, jutro i na drugiej stronie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Ułóż produkty od najtańszych i od najdroższych. Zadbaj o remis i o produkt bez ceny.', hint: 'cena NULLS LAST, id.', solution: P(start, `db.show("SELECT nazwa, cena FROM produkty ORDER BY cena");                          // H2: klapki bez ceny na początku
db.show("SELECT nazwa, cena FROM produkty ORDER BY cena NULLS LAST, id");            // kapcie, beret, szal, kalosze, klapki
db.show("SELECT nazwa, cena FROM produkty ORDER BY cena DESC NULLS LAST, id");       // kalosze, szal, kapcie, beret, klapki`) },
    2: { prompt: 'Posortuj po dziale, a w dziale od najdroższych. Potem zamień kolumny miejscami i porównaj.', hint: 'Pierwsza kolumna rządzi, następne rozstrzygają remisy.', solution: P(start, `db.show("SELECT dzial, nazwa, cena FROM produkty WHERE cena IS NOT NULL ORDER BY dzial, cena DESC"); // buty 80, buty 30, dodatki 45, dodatki 30
db.show("SELECT dzial, nazwa, cena FROM produkty WHERE cena IS NOT NULL ORDER BY cena DESC, dzial"); // 80, 45, 30 buty, 30 dodatki: działy wymieszane`) },
    3: { prompt: 'Numery domów są zapisane jako tekst: 1, 2, 10, 10a, 9. Ułóż je tak, jak idą na ulicy.', hint: 'Najpierw liczba z początku tekstu, potem cały tekst.', solution: P("CREATE TABLE domy (nr VARCHAR(5));\nINSERT INTO domy VALUES ('1'), ('2'), ('10'), ('10a'), ('9'), ('10b');", `db.show("SELECT nr FROM domy ORDER BY nr"); // 1, 10, 10a, 10b, 2, 9
db.show("SELECT nr FROM domy ORDER BY CAST(REGEXP_REPLACE(nr, '[^0-9]', '') AS INT), nr"); // 1, 2, 9, 10, 10a, 10b`) },
    4: { prompt: 'Ułóż zgłoszenia: pilne, zwykłe, kiedyś, a przy tym samym priorytecie od najstarszych. Nieznany priorytet na koniec.', hint: 'CASE priorytet WHEN … THEN 1 … ELSE 4 END.', solution: P(`CREATE TABLE zgloszenia (nr INT, priorytet VARCHAR(10), dzien DATE);
INSERT INTO zgloszenia VALUES (1, 'zwykłe', '2026-05-01'), (2, 'kiedyś', '2026-04-01'), (3, 'pilne', '2026-05-03'), (4, 'pilne', '2026-05-02'), (5, '???', '2026-01-01');`, `db.show("SELECT nr, priorytet FROM zgloszenia ORDER BY priorytet, nr"); // alfabetycznie: ???, kiedyś, pilne, pilne, zwykłe
db.show("""
        SELECT nr, priorytet FROM zgloszenia
        ORDER BY CASE priorytet WHEN 'pilne' THEN 1 WHEN 'zwykłe' THEN 2 WHEN 'kiedyś' THEN 3 ELSE 4 END, dzien, nr""");
// 4, 3, 1, 2, 5`) },
    5: { prompt: 'Posortuj polskie nazwy: Zakopane, Łódź, Lublin, ćwiklice, Augustów. Porównaj bazę i Collator w Javie.', hint: 'Collator.getInstance(Locale.of("pl")).', solution: P("CREATE TABLE miasta (nazwa VARCHAR(20));\nINSERT INTO miasta VALUES ('Zakopane'), ('Łódź'), ('Lublin'), ('ćwiklice'), ('Augustów'), ('Mielec');", `List<String> names = new ArrayList<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa FROM miasta ORDER BY nazwa")) {
    while (rows.next()) names.add(rows.getString(1));
}
System.out.println("H2 bez ustawień: " + names); // Augustów, Lublin, Mielec, Zakopane, ćwiklice, Łódź
names.sort(java.text.Collator.getInstance(Locale.of("pl")));
System.out.println("po polsku: " + names);       // Augustów, ćwiklice, Lublin, Łódź, Mielec, Zakopane
// PostgreSQL: ORDER BY nazwa COLLATE "pl-x-icu". H2: SET COLLATION pl, zanim powstanie pierwsza tabela.`) },
    6: { prompt: 'Zrób ranking graczy: więcej punktów wyżej, a przy remisie krótszy czas. Pokaż trzy sposoby numerowania.', hint: 'ROW_NUMBER, RANK i DENSE_RANK z OVER (ORDER BY …).', solution: P(`CREATE TABLE gracze (imie VARCHAR(20), punkty INT, czas INT);
INSERT INTO gracze VALUES ('Ala', 90, 50), ('Olek', 90, 40), ('Ewa', 80, 30), ('Jan', 90, 40);`, `db.show("SELECT imie, punkty, czas FROM gracze ORDER BY punkty DESC, czas, imie"); // Jan, Olek, Ala, Ewa
db.show("""
        SELECT imie,
               ROW_NUMBER() OVER (ORDER BY punkty DESC, czas, imie) AS kolejny,
               RANK()       OVER (ORDER BY punkty DESC, czas) AS miejsce,
               DENSE_RANK() OVER (ORDER BY punkty DESC, czas) AS bez_dziur
        FROM gracze ORDER BY kolejny""");
// Jan 1 1 1, Olek 2 1 1, Ala 3 3 2, Ewa 4 4 3`) },
    7: { prompt: 'Znajdź najnowsze zamówienie każdego klienta. Pokaż też, czemu sam LIMIT 1 nie wystarczy.', hint: 'ROW_NUMBER() OVER (PARTITION BY klient ORDER BY dzien DESC, nr DESC).', solution: P(`CREATE TABLE zamowienia (nr INT, klient VARCHAR(20), dzien DATE);
INSERT INTO zamowienia VALUES (1, 'Ala', '2026-05-01'), (2, 'Ala', '2026-05-09'), (3, 'Olek', '2026-04-02'), (4, 'Ala', '2026-05-09');`, `db.show("SELECT nr, klient FROM zamowienia ORDER BY dzien DESC, nr DESC LIMIT 1"); // tylko 4 Ala
db.show("""
        SELECT klient, nr FROM (
            SELECT klient, nr, ROW_NUMBER() OVER (PARTITION BY klient ORDER BY dzien DESC, nr DESC) AS lp FROM zamowienia) t
        WHERE lp = 1 ORDER BY klient"""); // Ala 4, Olek 3`) },
    8: { prompt: 'Pokaż trzy najdroższe produkty z każdego działu.', hint: 'Numeruj w działach i zostaw numery do 3.', solution: P(`CREATE TABLE produkty (nazwa VARCHAR(20), dzial VARCHAR(20), cena INT);
INSERT INTO produkty VALUES ('kozaki', 'buty', 400), ('kalosze', 'buty', 80), ('kapcie', 'buty', 30), ('klapki', 'buty', 35), ('szal', 'dodatki', 45), ('beret', 'dodatki', 25);`, `db.show("""
        SELECT dzial, lp, nazwa, cena FROM (
            SELECT dzial, nazwa, cena, ROW_NUMBER() OVER (PARTITION BY dzial ORDER BY cena DESC, nazwa) AS lp FROM produkty) t
        WHERE lp <= 3 ORDER BY dzial, lp""");
// buty: kozaki, kalosze, klapki; dodatki: szal, beret`) },
    9: { prompt: 'Użytkownik wybiera sortowanie z listy. Przyjmij tylko znane klucze i zawsze rozstrzygaj remis.', hint: 'Mapa klucz → fragment SQL. Nieznany klucz dostaje domyślne sortowanie.', solution: P(start, `for (String sort : List.of("cena", "drogie", "nazwa", "id; DROP TABLE produkty")) System.out.println(sort + ": " + list(db, sort));`, `static final Map<String, String> SORTS = Map.of("cena", "cena NULLS LAST, id", "drogie", "cena DESC NULLS LAST, id", "nazwa", "nazwa, id");

static List<String> list(Db db, String sort) throws SQLException {
    String order = SORTS.getOrDefault(sort, "id");
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa FROM produkty ORDER BY " + order)) {
        List<String> names = new ArrayList<>();
        while (rows.next()) names.add(rows.getString(1));
        return names; // dla nieznanego klucza: kolejność id, a tabela jest cała
    }
}

`) },
    10: { prompt: 'Sprawdź, co robi ORDER BY ? z parametrem „cena”.', hint: 'Baza sortuje po stałym tekście, równym dla każdego wiersza.', solution: P(start, `try (PreparedStatement query = db.connection.prepareStatement("SELECT nazwa, cena FROM produkty ORDER BY CAST(? AS VARCHAR)")) {
    query.setString(1, "cena");
    try (ResultSet rows = query.executeQuery()) {
        List<Integer> prices = new ArrayList<>();
        while (rows.next()) prices.add(rows.getObject("cena", Integer.class));
        System.out.println(prices); // [80, 45, 30, 30, null], czyli wcale nie po cenie
    }
}
db.show("SELECT cena FROM produkty ORDER BY 'cena'"); // to samo: apostrofy to tekst, nie kolumna`) },
    11: { prompt: 'Pokaż, jak produkt ginie między stronami przy sortowaniu po samej cenie. Napraw to jednym słowem.', hint: 'Porównaj sumę dwóch stron ze wszystkimi. Drugi raz odwróć kolejność remisów.', solution: P(start, `// Baza może ułożyć remis raz tak, raz inaczej. Udajemy to dopiskiem id i id DESC:
System.out.println("strona 1: " + names(db, "ORDER BY cena NULLS LAST, id LIMIT 1"));               // [kapcie]
System.out.println("strona 2: " + names(db, "ORDER BY cena NULLS LAST, id DESC LIMIT 1 OFFSET 1")); // znowu [kapcie], beret przepadł
System.out.println("strona 1 i 2 z tym samym id: " + names(db, "ORDER BY cena NULLS LAST, id LIMIT 1") + names(db, "ORDER BY cena NULLS LAST, id LIMIT 1 OFFSET 1")); // kapcie, beret`, `static List<String> names(Db db, String order) throws SQLException {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa FROM produkty " + order)) {
        List<String> result = new ArrayList<>();
        while (rows.next()) result.add(rows.getString(1));
        return result;
    }
}

`) },
    12: { prompt: 'Uporządkuj po wartości zapasu (cena razy sztuki) i pokaż jej udział w całości.', hint: 'Nowa nazwa kolumny działa w ORDER BY. Całość weź podzapytaniem.', solution: P(`CREATE TABLE magazyn (nazwa VARCHAR(20), cena INT, sztuk INT);
INSERT INTO magazyn VALUES ('kalosze', 80, 5), ('kapcie', 30, 10), ('szal', 45, 0), ('beret', 25, 12);`, `db.show("""
        SELECT nazwa, cena * sztuk AS wartosc,
               ROUND(100.0 * cena * sztuk / (SELECT SUM(cena * sztuk) FROM magazyn), 1) AS procent
        FROM magazyn ORDER BY wartosc DESC, nazwa""");
// kalosze 400 40.0, beret 300 30.0, kapcie 300 30.0, szal 0 0.0`) },
    13: { prompt: 'Przypnij wybrany produkt na początku listy, a resztę ułóż po nazwie.', hint: 'CASE WHEN id = ? THEN 0 ELSE 1 END jako pierwsza kolumna sortowania.', solution: P(start, `for (int pinned : new int[]{2, 99}) {
    try (PreparedStatement query = db.connection.prepareStatement("SELECT nazwa FROM produkty ORDER BY CASE WHEN id = ? THEN 0 ELSE 1 END, nazwa")) {
        query.setInt(1, pinned);
        try (ResultSet rows = query.executeQuery()) {
            List<String> names = new ArrayList<>();
            while (rows.next()) names.add(rows.getString(1));
            System.out.println(names); // szal pierwszy; dla 99 zwykła kolejność
        }
    }
}`) },
    14: { prompt: 'Pozwól użytkownikowi ręcznie układać listę zadań. Przesuń zadanie z pozycji 4 na 2 i zachowaj numery 1–5.', hint: 'Kolumna pozycja. Przesuń zadania z zakresu o jeden, a potem wstaw wybrane.', solution: P(`CREATE TABLE zadania (id INT PRIMARY KEY, nazwa VARCHAR(20), pozycja INT NOT NULL);
INSERT INTO zadania VALUES (1, 'A', 1), (2, 'B', 2), (3, 'C', 3), (4, 'D', 4), (5, 'E', 5);`, `move(db, 4, 2);
db.show("SELECT nazwa, pozycja FROM zadania ORDER BY pozycja"); // A D B C E
move(db, 1, 5);
db.show("SELECT nazwa, pozycja FROM zadania ORDER BY pozycja"); // D B C E A`, `static void move(Db db, int from, int to) throws SQLException {
    // jedno polecenie: wybrane zadanie na miejsce docelowe, pozostałe z zakresu o jeden w stronę luki
    String sql = "UPDATE zadania SET pozycja = CASE WHEN pozycja = ? THEN ? WHEN ? < ? THEN pozycja - 1 ELSE pozycja + 1 END WHERE pozycja BETWEEN ? AND ?";
    try (PreparedStatement update = db.connection.prepareStatement(sql)) {
        update.setInt(1, from);
        update.setInt(2, to);
        update.setInt(3, from);
        update.setInt(4, to);
        update.setInt(5, Math.min(from, to));
        update.setInt(6, Math.max(from, to));
        update.executeUpdate();
    }
}

`) },
    15: { prompt: 'Zmierz sortowanie 300 000 wierszy z LIMIT 10: bez indeksu i z indeksem na kolumnie sortowania.', hint: 'Baza z indeksem bierze pierwsze dziesięć bez sortowania reszty.', solution: P("CREATE TABLE produkty AS SELECT x AS id, MOD(x * 7919, 100003) AS cena FROM SYSTEM_RANGE(1, 300000);\nSET OPTIMIZE_REUSE_RESULTS 0;", `System.out.println("bez indeksu: " + time(db) + " mikrosekund");
db.run("CREATE INDEX ix_cena_id ON produkty (cena, id)");
System.out.println("z indeksem: " + time(db) + " mikrosekund");
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("EXPLAIN SELECT id, cena FROM produkty ORDER BY cena, id LIMIT 10")) {
    rows.next();
    System.out.println(rows.getString(1).contains("index sorted") ? "kolejność prosto z indeksu" : "sortowanie w pamięci");
}`, `static long time(Db db) throws SQLException {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 5; i++) {
        long start = System.nanoTime();
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT id, cena FROM produkty ORDER BY cena, id LIMIT 10")) {
            while (rows.next()) rows.getInt(1);
        }
        best = Math.min(best, System.nanoTime() - start);
    }
    return best / 1000;
}

`) },
    16: { prompt: 'Lista zadań: najpierw niezrobione, w nich zaległe i najbliższe terminy, bez terminu na końcu. Zrobione od ostatnio zamkniętych.', hint: 'Pierwsza kolumna: zrobione czy nie. Drugi kierunek działa tylko dla zrobionych.', solution: P(`CREATE TABLE zadania (nazwa VARCHAR(20), termin DATE, zrobione DATE);
INSERT INTO zadania VALUES ('raport', '2026-05-20', NULL), ('mail', NULL, NULL), ('faktura', '2026-05-01', NULL), ('zakupy', '2026-05-02', '2026-05-02'), ('telefon', NULL, '2026-05-06');`, `db.show("""
        SELECT nazwa, termin, zrobione FROM zadania
        ORDER BY CASE WHEN zrobione IS NULL THEN 0 ELSE 1 END,
                 zrobione DESC,
                 termin NULLS LAST,
                 nazwa""");
// faktura, raport, mail | telefon, zakupy`) },
    17: { prompt: 'Posortuj wynik połączony z dwóch tabel: kontakty z klientów i dostawców na jednej liście alfabetycznej.', hint: 'ORDER BY stoi raz, na samym końcu, po UNION ALL.', solution: P(`CREATE TABLE klienci (imie VARCHAR(20)); CREATE TABLE dostawcy (firma VARCHAR(20));
INSERT INTO klienci VALUES ('Ola'), ('Adam'); INSERT INTO dostawcy VALUES ('Butex'), ('Wełna');`, `db.show("SELECT imie AS nazwa, 'klient' AS typ FROM klienci UNION ALL SELECT firma, 'dostawca' FROM dostawcy ORDER BY nazwa"); // Adam, Butex, Ola, Wełna
System.out.println("ORDER BY w środku: " + db.attempt("SELECT imie FROM klienci ORDER BY imie LIMIT 1 UNION ALL SELECT firma FROM dostawcy")); // odrzucone
db.show("(SELECT imie AS nazwa FROM klienci ORDER BY imie LIMIT 1) UNION ALL (SELECT firma FROM dostawcy ORDER BY firma LIMIT 1) ORDER BY nazwa"); // Adam, Butex`) },
    18: { prompt: 'Znajdź produkty o tej samej nazwie i pokaż je obok siebie, z najtańszym na początku grupy.', hint: 'COUNT(*) OVER (PARTITION BY nazwa) > 1.', solution: P(`CREATE TABLE produkty (id INT, nazwa VARCHAR(20), cena INT);
INSERT INTO produkty VALUES (1, 'szal', 45), (2, 'beret', 25), (3, 'szal', 39), (4, 'kapcie', 30), (5, 'beret', 25);`, `db.show("""
        SELECT id, nazwa, cena FROM (SELECT p.*, COUNT(*) OVER (PARTITION BY nazwa) AS ile FROM produkty p) t
        WHERE ile > 1 ORDER BY nazwa, cena, id""");
// 2 beret, 5 beret, 3 szal 39, 1 szal 45`) },
    19: { prompt: 'Sprawdź w Javie, czy wynik jest naprawdę posortowany. Metoda ma działać dla dowolnego porównania.', hint: 'Porównaj każdy element z następnym przez Comparator.', solution: P(start, `Comparator<Integer> ascending = Comparator.nullsLast(Comparator.naturalOrder());
System.out.println(isSorted(prices(db, "SELECT cena FROM produkty ORDER BY cena NULLS LAST"), ascending)); // true
System.out.println(isSorted(prices(db, "SELECT cena FROM produkty ORDER BY cena"), ascending));            // false, w H2 null jest pierwszy
System.out.println(isSorted(prices(db, "SELECT cena FROM produkty ORDER BY id"), ascending));              // false`, `static List<Integer> prices(Db db, String sql) throws SQLException {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        List<Integer> result = new ArrayList<>();
        while (rows.next()) result.add(rows.getObject(1, Integer.class));
        return result;
    }
}

static <T> boolean isSorted(List<T> list, Comparator<T> order) {
    for (int i = 1; i < list.size(); i++) if (order.compare(list.get(i - 1), list.get(i)) > 0) return false;
    return true;
}

`) },
    20: { prompt: 'Pokaż następne i poprzednie zdjęcie w galerii ułożonej po dacie i id.', hint: 'Następne: większa para (data, id), rosnąco, LIMIT 1. Poprzednie: mniejsza para, malejąco.', solution: P(`CREATE TABLE zdjecia (id INT PRIMARY KEY, dzien DATE);
INSERT INTO zdjecia VALUES (1, '2026-05-01'), (2, '2026-05-03'), (3, '2026-05-01'), (4, '2026-05-02');`, `// kolejność: 1, 3, 4, 2
System.out.println("po 3: " + neighbour(db.connection, LocalDate.of(2026, 5, 1), 3, true));       // 4
System.out.println("przed 3: " + neighbour(db.connection, LocalDate.of(2026, 5, 1), 3, false));   // 1
System.out.println("po ostatnim: " + neighbour(db.connection, LocalDate.of(2026, 5, 3), 2, true)); // brak`, `static String neighbour(Connection connection, LocalDate day, int id, boolean next) throws SQLException {
    String sign = next ? ">" : "<";
    String direction = next ? "ASC" : "DESC";
    String sql = "SELECT id FROM zdjecia WHERE dzien " + sign + " ? OR (dzien = ? AND id " + sign + " ?) ORDER BY dzien " + direction + ", id " + direction + " LIMIT 1";
    try (PreparedStatement query = connection.prepareStatement(sql)) {
        query.setObject(1, day);
        query.setObject(2, day);
        query.setInt(3, id);
        try (ResultSet rows = query.executeQuery()) {
            return rows.next() ? rows.getString(1) : "brak";
        }
    }
}

`) },
    21: { prompt: 'Zrób podium: trzy pierwsze miejsca razem z remisami. Porównaj LIMIT 3, WITH TIES i RANK() <= 3.', hint: 'Cztery osoby mogą stać na podium, gdy trzecie miejsce jest wspólne.', solution: P(`CREATE TABLE gracze (imie VARCHAR(20), punkty INT);
INSERT INTO gracze VALUES ('Ala', 90), ('Olek', 85), ('Ewa', 80), ('Jan', 80), ('Iza', 70);`, `db.show("SELECT imie FROM gracze ORDER BY punkty DESC LIMIT 3");                         // Ala, Olek i jedna z dwóch osób po 80
db.show("SELECT imie FROM gracze ORDER BY punkty DESC FETCH FIRST 3 ROWS WITH TIES");     // także druga
db.show("SELECT miejsce, imie FROM (SELECT imie, RANK() OVER (ORDER BY punkty DESC) AS miejsce FROM gracze) t WHERE miejsce <= 3 ORDER BY miejsce, imie"); // 1, 2, 3 Ewa, 3 Jan`) },
    22: { prompt: 'Policz sumę narastającą sprzedaży dzień po dniu i zmianę względem dnia poprzedniego.', hint: 'SUM(kwota) OVER (ORDER BY dzien) i LAG(kwota).', solution: P(`CREATE TABLE sprzedaz (dzien DATE, kwota INT);
INSERT INTO sprzedaz VALUES ('2026-05-02', 80), ('2026-05-01', 100), ('2026-05-03', 120);`, `db.show("""
        SELECT dzien, kwota,
               SUM(kwota) OVER (ORDER BY dzien) AS razem,
               kwota - LAG(kwota) OVER (ORDER BY dzien) AS zmiana
        FROM sprzedaz ORDER BY dzien""");
// 100 100 null, 80 180 -20, 120 300 40`) },
    23: { prompt: 'Posortuj wersje programów: 1.2.10, 1.10.0, 1.2.9, 2.0.0. Tekstowo wychodzą źle.', hint: 'W Javie podziel po kropkach i porównaj liczby. W bazie trzymaj trzy kolumny INT.', solution: P(`CREATE TABLE wersje (nazwa VARCHAR(10), a INT, b INT, c INT);
INSERT INTO wersje VALUES ('1.2.10', 1, 2, 10), ('1.10.0', 1, 10, 0), ('1.2.9', 1, 2, 9), ('2.0.0', 2, 0, 0);`, `db.show("SELECT nazwa FROM wersje ORDER BY nazwa");   // 1.10.0, 1.2.10, 1.2.9, 2.0.0
db.show("SELECT nazwa FROM wersje ORDER BY a, b, c"); // 1.2.9, 1.2.10, 1.10.0, 2.0.0
List<String> versions = new ArrayList<>(List.of("1.2.10", "1.10.0", "1.2.9", "2.0.0"));
versions.sort((x, y) -> Arrays.compare(parts(x), parts(y)));
System.out.println(versions);`, `static int[] parts(String version) {
    return Arrays.stream(version.split("\\\\.")).mapToInt(Integer::parseInt).toArray();
}

`) },
    24: { prompt: 'Pokaż sprzedawców w każdym regionie od najlepszego, a regiony od tego z największą sumą.', hint: 'SUM(kwota) OVER (PARTITION BY region) jako pierwsza kolumna sortowania.', solution: P(`CREATE TABLE sprzedaz (region VARCHAR(20), osoba VARCHAR(20), kwota INT);
INSERT INTO sprzedaz VALUES ('A', 'Ala', 50), ('B', 'Olek', 40), ('B', 'Ewa', 60), ('A', 'Jan', 20);`, `db.show("""
        SELECT region, osoba, kwota, SUM(kwota) OVER (PARTITION BY region) AS region_razem
        FROM sprzedaz
        ORDER BY region_razem DESC, region, kwota DESC, osoba""");
// B Ewa 60 100, B Olek 40 100, A Ala 50 70, A Jan 20 70`) },
    25: { prompt: 'Pozwól sortować po kilku kolumnach naraz: „dzial,-cena”. Minus oznacza malejąco. Odrzuć nieznane nazwy.', hint: 'Podziel po przecinku, sprawdź listę dozwolonych i dopisz id na końcu.', solution: P(start, `System.out.println(order("dzial,-cena")); // dzial, cena DESC, id
System.out.println(order(""));            // id
db.show("SELECT dzial, nazwa, cena FROM produkty WHERE cena IS NOT NULL ORDER BY " + order("dzial,-cena"));
for (String bad : List.of("haslo", "cena desc", "-", "cena,cena")) {
    try {
        order(bad);
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`, `static final Set<String> ALLOWED = Set.of("nazwa", "dzial", "cena");

static String order(String text) {
    if (text.isBlank()) return "id";
    Map<String, String> parts = new LinkedHashMap<>();
    for (String part : text.split(",")) {
        boolean descending = part.startsWith("-");
        String column = descending ? part.substring(1) : part;
        if (!ALLOWED.contains(column)) throw new IllegalArgumentException("Nie można sortować po: [" + column + "]");
        if (parts.put(column, column + (descending ? " DESC" : "")) != null) throw new IllegalArgumentException("Powtórzona kolumna: " + column);
    }
    return String.join(", ", parts.values()) + ", id";
}

`) },
    26: { prompt: 'Zachowaj w wyniku kolejność numerów podaną z zewnątrz: 3, 1, 4. IN jej nie gwarantuje.', hint: 'Ułóż w Javie przez mapę id → wiersz albo sortuj po CASE.', solution: P(start, `List<Integer> wanted = List.of(3, 1, 4);
Map<Integer, String> found = new HashMap<>();
try (PreparedStatement query = db.connection.prepareStatement("SELECT id, nazwa FROM produkty WHERE id IN (?, ?, ?)")) {
    for (int i = 0; i < wanted.size(); i++) query.setInt(i + 1, wanted.get(i));
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) found.put(rows.getInt("id"), rows.getString("nazwa"));
    }
}
System.out.println(wanted.stream().map(found::get).filter(Objects::nonNull).toList()); // [kapcie, kalosze, beret]
db.show("SELECT nazwa FROM produkty WHERE id IN (3, 1, 4) ORDER BY CASE id WHEN 3 THEN 1 WHEN 1 THEN 2 ELSE 3 END");
// Tak układa się wyniki z wyszukiwarki, która zwraca same numery według trafności.`) },
    27: { prompt: 'Sprawdź, czy sortowanie w Javie i w bazie da tę samą kolejność dla nazw z różną wielkością liter.', hint: 'Porównaj naturalOrder, String.CASE_INSENSITIVE_ORDER i ORDER BY LOWER().', solution: P("CREATE TABLE t (s VARCHAR(20));\nINSERT INTO t VALUES ('beret'), ('Szal'), ('apaszka'), ('Kapcie');", `List<String> java = new ArrayList<>(List.of("beret", "Szal", "apaszka", "Kapcie"));
java.sort(null);
System.out.println("Java zwykle: " + java);                 // [Kapcie, Szal, apaszka, beret]
db.show("SELECT s FROM t ORDER BY s");                       // H2 tak samo
java.sort(String.CASE_INSENSITIVE_ORDER);
System.out.println("Java bez wielkości: " + java);          // [apaszka, beret, Kapcie, Szal]
db.show("SELECT s FROM t ORDER BY LOWER(s), s");             // tak samo
// PostgreSQL z polskim sortowaniem da drugą kolejność bez LOWER.`) },
    28: { prompt: 'Ułóż klientów według sumy zakupów, od największej. Klienci bez zakupów mają być na końcu z zerem.', hint: 'LEFT JOIN, COALESCE(SUM(…), 0) i sortowanie po nowej nazwie.', solution: P(`CREATE TABLE klienci (id INT, imie VARCHAR(20)); CREATE TABLE zamowienia (klient_id INT, kwota INT);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa'); INSERT INTO zamowienia VALUES (3, 200), (1, 50), (1, 30);`, `db.show("""
        SELECT k.imie, COALESCE(SUM(z.kwota), 0) AS razem
        FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id
        GROUP BY k.id, k.imie
        ORDER BY razem DESC, k.imie""");
// Ewa 200, Ala 80, Olek 0`) },
    29: { prompt: 'Uporządkuj kategorie jak drzewo: rodzic, a pod nim jego dzieci z wcięciem.', hint: 'Zbuduj ścieżkę w WITH RECURSIVE i sortuj po niej.', solution: P(`CREATE TABLE kategorie (id INT, rodzic INT, nazwa VARCHAR(20));
INSERT INTO kategorie VALUES (1, NULL, 'odzież'), (2, NULL, 'buty'), (3, 2, 'kalosze'), (4, 1, 'szale'), (5, 2, 'kapcie'), (6, 5, 'ciepłe');`, `db.show("""
        WITH RECURSIVE drzewo(id, poziom, sciezka, nazwa) AS (
            SELECT id, 0, CAST(nazwa AS VARCHAR(200)), nazwa FROM kategorie WHERE rodzic IS NULL
            UNION ALL
            SELECT k.id, d.poziom + 1, d.sciezka || '/' || k.nazwa, k.nazwa
            FROM kategorie k JOIN drzewo d ON k.rodzic = d.id)
        SELECT REPEAT('- ', poziom) || nazwa AS menu FROM drzewo ORDER BY sciezka""");
// buty, - kalosze, - kapcie, - - ciepłe, odzież, - szale`) },
    30: { prompt: 'Zrób pełną listę pracowników: sortowanie z adresu, puste daty na końcu, strona i numer wiersza. Sprawdź, że każda osoba jest dokładnie raz.', hint: 'Zbierz id ze wszystkich stron dla każdego sortowania i porównaj ze zbiorem.', solution: P(`CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(20), dzial VARCHAR(20), pensja INT, od DATE);
INSERT INTO pracownicy VALUES (1, 'Ala', 'IT', 9000, '2020-01-01'), (2, 'Olek', 'IT', 7000, NULL), (3, 'Ewa', 'HR', 7000, '2021-05-01'), (4, 'Jan', 'HR', 7000, '2019-03-01'), (5, 'Iza', 'IT', 9000, NULL);`, `for (String sort : SORTS.keySet()) {
    List<Integer> all = new ArrayList<>();
    for (int page = 1; page <= 3; page++) all.addAll(page(db.connection, sort, page));
    System.out.println(sort + ": " + all + ", każdy raz: " + (all.size() == 5 && new HashSet<>(all).size() == 5));
}
db.show("SELECT ROW_NUMBER() OVER (ORDER BY pensja DESC, id) AS lp, imie, pensja FROM pracownicy ORDER BY pensja DESC, id LIMIT 2 OFFSET 2"); // lp 3 i 4`, `static final Map<String, String> SORTS = new TreeMap<>(Map.of("imie", "imie, id", "pensja", "pensja DESC, id", "staz", "od NULLS LAST, id", "dzial", "dzial, pensja DESC, id"));

static List<Integer> page(Connection connection, String sort, int number) throws SQLException {
    String order = SORTS.getOrDefault(sort, "id");
    try (PreparedStatement query = connection.prepareStatement("SELECT id FROM pracownicy ORDER BY " + order + " LIMIT 2 OFFSET ?")) {
        query.setInt(1, (number - 1) * 2);
        try (ResultSet rows = query.executeQuery()) {
            List<Integer> ids = new ArrayList<>();
            while (rows.next()) ids.add(rows.getInt(1));
            return ids;
        }
    }
}

`) },
  },
  quiz: {
    1: Q('A', 'Czy SELECT bez ORDER BY zawsze zwraca wiersze w tej samej kolejności?', ['Nie, baza nie daje takiej obietnicy', 'Tak, w kolejności dodania', 'Tak, po kluczu głównym', 'Tak, alfabetycznie po pierwszej kolumnie'], 'Kolejność może się zmienić po dodaniu indeksu, usunięciu wierszy lub na drugim serwerze.'),
    2: Q('C', 'ORDER BY cena bez ASC i DESC. Jaki kierunek?', ['Malejąco', 'Losowo', 'Rosnąco', 'Taki jak w poprzednim zapytaniu'], 'ASC jest domyślne, więc najmniejsze wartości są na górze.'),
    3: Q('A', 'Co robi ORDER BY cena DESC?', ['Najdroższe na górze', 'Najtańsze na górze', 'Usuwa tanie', 'Odwraca kolejność kolumn w wyniku'], 'DESC to skrót od descending, czyli malejąco.'),
    4: Q('D', 'ORDER BY dzial, cena. Kiedy liczy się cena?', ['Zawsze pierwsza', 'Nigdy', 'Gdy działy są różne', 'Gdy dwa wiersze mają ten sam dział'], 'Druga kolumna rozstrzyga tylko remisy pierwszej.'),
    5: Q('B', 'Czy jedna kolumna może być rosnąco, a druga malejąco?', ['Nie', 'Tak, kierunek piszesz przy każdej osobno', 'Tylko w PostgreSQL', 'Tak, ale tylko przy dwóch kolumnach'], 'Np. ORDER BY dzial ASC, cena DESC: działy alfabetycznie, a w nich od najdroższych.'),
    6: Q('A', 'Do czego służy NULLS LAST?', ['Stawia puste wartości na końcu', 'Usuwa puste', 'Zamienia puste na zero', 'Sortuje puste według daty dodania'], 'Zadanie bez terminu nie powinno wyprzedzać zadania na jutro.'),
    7: Q('C', 'Gdzie w H2 trafią puste ceny przy ORDER BY cena?', ['Na koniec', 'Znikną', 'Na początek', 'W losowe miejsca między innymi'], 'PostgreSQL i Oracle postawią je na końcu. Napisz NULLS LAST lub FIRST, żeby nie zgadywać.'),
    8: Q('C', 'Czy NULLS LAST działa w każdej bazie?', ['Tak', 'Tylko w H2', 'Nie, np. MySQL tego nie zna', 'Tak, ale tylko razem z DESC'], 'Wszędzie zadziała CASE WHEN x IS NULL THEN 1 ELSE 0 END na początku.'),
    9: Q('B', 'Czy można sortować po kolumnie, której nie ma w SELECT?', ['Nie', 'Tak, w zwykłym zapytaniu', 'Tylko po kluczu', 'Tak, ale pojawi się wtedy w wyniku'], 'Wyjątek to SELECT DISTINCT: tam baza nie wie, której wartości użyć.'),
    10: Q('D', 'SELECT cena * sztuk AS wartosc. Czy ORDER BY wartosc zadziała?', ['Nie, trzeba powtórzyć wzór', 'Tylko w podzapytaniu', 'Tylko w cudzysłowie', 'Tak, nazwa już wtedy istnieje'], 'Sortowanie jest po SELECT. W WHERE ta nazwa by nie zadziałała.'),
    11: S('B', 'Co zwróci zapytanie?', ['kapcie, kalosze, beret, szal', 'kalosze, kapcie, szal, beret', 'kalosze, szal, kapcie, beret', 'szal, beret, kalosze, kapcie'], 'Najpierw buty, potem dodatki, a w każdym dziale droższe wyżej.', 'SELECT nazwa FROM produkty ORDER BY dzial, cena DESC', [prod]),
    12: S('B', 'Kapcie i beret kosztują tyle samo. Co zwróci zapytanie?', ['kapcie, beret, szal, kalosze', 'beret, kapcie, szal, kalosze', 'kalosze, szal, beret, kapcie', 'beret, kalosze, kapcie, szal'], 'Remis przy cenie 30 rozstrzyga nazwa, alfabetycznie.', 'SELECT nazwa FROM produkty ORDER BY cena, nazwa', [prod]),
    13: S('B', 'DESC jest tylko przy cenie. Co zwróci zapytanie?', ['1, 2, 4, 3', '1, 2, 3, 4', '4, 3, 2, 1', '3, 4, 2, 1'], 'DESC nie dotyczy id, więc remis 3 i 4 ustawia się rosnąco.', 'SELECT id FROM produkty ORDER BY cena DESC, id', [prod]),
    14: S('B', 'Co zwróci zapytanie w H2?', ['30, 80, NULL', 'NULL, 30, 80', '80, 30, NULL', '30, 80'], 'H2 traktuje NULL jak najmniejszą wartość. PostgreSQL dałby go na końcu.', 'SELECT cena FROM t ORDER BY cena', [puste]),
    15: S('A', 'Co zwróci zapytanie?', ['80, 30, NULL', 'NULL, 80, 30', '30, 80, NULL', '80, 30'], 'Malejąco, ale puste i tak na koniec. Ten zapis znaczy to samo w H2 i PostgreSQL.', 'SELECT cena FROM t ORDER BY cena DESC NULLS LAST', [puste]),
    16: S('A', 'Numery są tekstem. Co zwróci zapytanie?', ['1, 10, 2, 9', '1, 2, 9, 10', '9, 2, 10, 1', '10, 1, 2, 9'], 'Teksty porównuje się znak po znaku, a „1” jest przed „2”.', 'SELECT nr FROM domy ORDER BY nr', [tab('domy', 'nr VARCHAR(5)', [['1'], ['2'], ['9'], ['10']])]),
    17: S('D', 'Co zwróci zapytanie?', ['1, 10, 2, 9', '10, 9, 2, 1', 'Błąd', '1, 2, 9, 10'], 'CAST zamienia tekst na liczbę tylko do porównania. Lepiej mieć w tabeli INT.', 'SELECT nr FROM domy ORDER BY CAST(nr AS INT)', [tab('domy', 'nr VARCHAR(5)', [['1'], ['2'], ['9'], ['10']])]),
    18: S('A', 'Co zwróci zapytanie w H2?', ['Szal, apaszka, beret', 'apaszka, beret, Szal', 'apaszka, Szal, beret', 'beret, apaszka, Szal'], 'Bez ustawień językowych wielkie litery mają mniejsze kody niż małe. Pomaga LOWER(s).', 'SELECT s FROM t ORDER BY s', [tab('t', 's VARCHAR(20)', [['beret'], ['Szal'], ['apaszka']])]),
    19: S('C', 'Co zwróci zapytanie?', ['kiedys, pilne, zwykle', 'zwykle, pilne, kiedys', 'pilne, zwykle, kiedys', 'pilne, kiedys, zwykle'], 'CASE zamienia słowa na liczby 1, 2 i 3, a baza sortuje po nich.', "SELECT p FROM t ORDER BY CASE p\n    WHEN 'pilne' THEN 1 WHEN 'zwykle' THEN 2 ELSE 3 END", [tab('t', 'p VARCHAR(20)', [['kiedys'], ['zwykle'], ['pilne']])]),
    20: S('C', 'Co zwróci zapytanie?', ['beret, kapcie', 'kalosze', 'kalosze, szal', 'szal, kapcie'], 'Najpierw sortowanie, potem dwa pierwsze wiersze.', 'SELECT nazwa FROM produkty ORDER BY cena DESC LIMIT 2', [prod]),
    21: S('C', 'Co znaczy liczba 2? Co zwróci zapytanie?', ['kalosze 80, szal 45', 'beret 30, kalosze 80', 'szal 45, kalosze 80', 'Błąd'], 'Dwójka to druga kolumna wyniku, czyli cena.', 'SELECT nazwa, cena FROM produkty WHERE id <= 2 ORDER BY 2', [prod]),
    22: S('A', "Nazwa kolumny jest w apostrofach. Co zwróci zapytanie w H2?", ['80, 30, 45', '30, 45, 80', '80, 45, 30', 'Błąd'], "'cena' to stały tekst, taki sam dla każdego wiersza, więc nic nie zostało posortowane.", "SELECT cena FROM t ORDER BY 'cena'", [tab('t', 'cena INT', [[80], [30], [45]])]),
    23: S('B', 'Dwie osoby mają po 90. Jakie miejsca dostaną wszyscy?', ['1, 2, 3', '1, 1, 3', '1, 1, 2', '2, 2, 3'], 'RANK po remisie zostawia dziurę. Bez dziury jest DENSE_RANK: 1, 1, 2.', 'SELECT RANK() OVER (ORDER BY pkt DESC) FROM g ORDER BY pkt DESC', [tab('g', 'pkt INT', [[90], [80], [90]])]),
    24: S('C', 'Co zwróci zapytanie?', ['4', '2, 3', '2, 4', '1, 3'], 'Numerowanie zaczyna się od nowa dla każdego klienta, od najwyższego numeru zamówienia.', 'SELECT nr FROM (\n    SELECT nr, ROW_NUMBER() OVER (PARTITION BY klient ORDER BY nr DESC) AS lp\n    FROM z) t\nWHERE lp = 1 ORDER BY nr', [tab('z', 'nr INT, klient VARCHAR(20)', [[1, 'Ala'], [2, 'Olek'], [3, 'Ala'], [4, 'Ala']])]),
    25: B('D', 'Co się stanie?', ['Posortuje po cenie', 'Pokaże też cenę', 'Usunie powtórki cen', 'Błąd, jeden dział ma wiele cen'], 'Po DISTINCT zostaje jeden wiersz „buty”. Baza nie wie, po której cenie go ustawić.', "CREATE TABLE produkty (dzial VARCHAR(20), cena INT);\nSELECT DISTINCT dzial FROM produkty ORDER BY cena"),
    26: Q('A', 'Sortowanie „od najnowszych”. Który zapis jest najlepszy?', ['ORDER BY utworzono DESC, id DESC', 'ORDER BY utworzono', 'LIMIT 10', 'ORDER BY id ASC, utworzono DESC'], 'Dwa wiersze mogą mieć ten sam czas, a wtedy rozstrzyga id.'),
    27: Q('C', 'Daty zapisane jako tekst „31.05.2026”. Co wyjdzie po sortowaniu?', ['Dobra kolejność', 'Błąd', 'Kolejność według dnia miesiąca', 'Kolejność według roku, potem miesiąca'], 'Tekst zaczyna się od dnia. Użyj typu DATE.'),
    28: Q('D', 'Tekst „2026-05-31” sortowany jako tekst. Czemu działa?', ['Przypadkiem', 'Nie działa', 'Baza rozpoznaje daty w tekście', 'Najpierw jest rok, a pola mają stałą długość'], 'Mimo to typ DATE jest lepszy: odrzuci 31 lutego i policzy dni.'),
    29: Q('C', 'Klient widzi „Łódź” po „Zakopane”. Co jest przyczyną?', ['Brak indeksu', 'Zła wielkość czcionki', 'Porównywanie kodów liter bez polskich zasad', 'Zapisanie nazwy z dodatkową spacją'], 'W PostgreSQL: ORDER BY nazwa COLLATE "pl-x-icu" albo polskie ustawienie bazy.'),
    30: Q('B', 'Czemu ORDER BY ? z parametrem „cena” nie działa?', ['Brak apostrofów', 'Parametr to wartość, a nie nazwa kolumny', 'Parametry są tylko w WHERE', 'Trzeba podać go dwa razy'], 'Każdy wiersz ma wtedy ten sam klucz sortowania.'),
    31: Q('D', 'Użytkownik wybiera kolumnę sortowania. Co jest bezpieczne?', ['Wkleić jego tekst', 'Usunąć spacje i wkleić', 'ORDER BY ?', 'Zamienić klucz na gotowy fragment z mapy'], 'Nieznany klucz dostaje domyślne sortowanie albo odpowiedź 400.'),
    32: Q('D', 'Strony po 10 z ORDER BY cena. Czego brakuje?', ['DISTINCT', 'Indeksu na nazwie', 'DESC', 'Kolumny, która się nie powtarza, np. id'], 'Przy równych cenach baza może ułożyć remis inaczej dla każdej strony.'),
    33: Q('D', 'Czy sortowanie po nazwie i id zmienia widoczną kolejność nazw?', ['Tak, miesza je', 'Tak, sortuje po id', 'Tak, odwraca', 'Nie, tylko ustala kolejność takich samych nazw'], 'Dlatego dopisanie id prawie nic nie kosztuje, a daje stały wynik.'),
    34: Q('A', 'Co jest na górze przy ORDER BY aktywny DESC (BOOLEAN)?', ['TRUE', 'FALSE', 'Losowo', 'Wiersze bez wartości, zawsze i w każdej bazie'], 'FALSE jest mniejsze od TRUE. Puste w PostgreSQL wyprzedzą TRUE, więc dodaj NULLS LAST.'),
    35: Q('C', 'Przypięte ogłoszenia na górze, reszta od najnowszych. Który zapis?', ['ORDER BY utworzono DESC, przypiete DESC', 'ORDER BY przypiete', 'ORDER BY przypiete DESC, utworzono DESC', 'ORDER BY utworzono, przypiete DESC'], 'Najważniejszy podział zawsze pierwszy.'),
    36: Q('A', 'ORDER BY cena DESC, nazwa DESC, id. Ile kolumn jest malejąco?', ['Dwie', 'Trzy', 'Jedna', 'Żadna, bo ostatnia nie ma kierunku'], 'Kierunek nie przechodzi na następne kolumny. id idzie rosnąco.'),
    37: Q('B', 'Czemu lepiej nie używać ORDER BY 3 w kodzie?', ['Jest wolne', 'Po dodaniu kolumny trójka to co innego', 'Działa tylko do trzech kolumn', 'Baza sortuje wtedy tylko trzy wiersze'], 'Sortowanie zmieni się po cichu, bez błędu. W ręcznym zapytaniu to wygodny skrót.'),
    38: Q('D', 'Sortujesz w podzapytaniu, a na zewnątrz nie. Czy wynik ma pewną kolejność?', ['Tak', 'Tak, jeśli jest klucz', 'Tak, w H2', 'Nie, liczy się zewnętrzne ORDER BY'], 'W podzapytaniu sortowanie ma sens razem z LIMIT.'),
    39: Q('D', 'UNION dwóch zapytań: gdzie postawić ORDER BY?', ['W każdym osobno', 'Przed UNION', 'W pierwszym', 'Raz, na samym końcu'], 'Sortuje połączony wynik. Kolumny nazywa pierwsze zapytanie.'),
    40: Q('B', 'Widok ma w środku ORDER BY. Czy SELECT z widoku będzie posortowany?', ['Zawsze', 'Nie ma takiej gwarancji', 'Tylko rosnąco', 'Tak, pod warunkiem że widok ma LIMIT'], 'Dopisz ORDER BY tam, gdzie wynik czyta człowiek.'),
    41: Q('D', 'Milion wierszy, sortowanie po cenie, LIMIT 10. Co pomoże?', ['Więcej kolumn', 'DISTINCT', 'OFFSET', 'Indeks na cenie'], 'Baza bierze dziesięć pierwszych z gotowej kolejności i nie sortuje reszty.'),
    42: Q('A', 'ORDER BY dzial, cena. Który indeks pasuje najlepiej?', ['(dzial, cena)', '(cena, dzial)', '(cena)', 'Dwa osobne: (dzial) i (cena)'], 'Kolejność kolumn w indeksie musi być taka sama jak w sortowaniu.'),
    43: Q('A', 'WHERE klient_id = ? ORDER BY utworzono DESC LIMIT 20. Najlepszy indeks?', ['(klient_id, utworzono)', '(utworzono)', '(klient_id)', '(utworzono, klient_id)'], 'Baza skacze do klienta i czyta jego zamówienia od końca.'),
    44: Q('C', 'Czy indeks rosnący nadaje się do ORDER BY cena DESC?', ['Nie', 'Tylko w Oracle', 'Tak, baza czyta go od końca', 'Tak, ale trzeba go najpierw przebudować'], 'Osobny kierunek ma znaczenie, gdy mieszasz: dzial ASC, cena DESC.'),
    45: Q('D', 'Plan w PostgreSQL pokazuje „external merge Disk: 300MB”. Co to znaczy?', ['Awarię dysku', 'Kopię zapasową', 'Brak uprawnień', 'Sortowanie nie zmieściło się w pamięci'], 'Pomoże indeks, mniej kolumn w wyniku albo większe work_mem.'),
    46: Q('A', 'Sortujesz w Javie listę pobraną z bazy stronami po 20. Co jest nie tak?', ['Układasz tylko te 20, a nie wszystkie', 'Nic', 'Java nie umie sortować', 'Lista po sortowaniu ma mniej elementów'], 'Najtańszy produkt może być na stronie 7. Sortuj przed LIMIT, czyli w bazie.'),
    47: Q('C', 'Kiedy sortowanie w Javie jest w porządku?', ['Zawsze', 'Nigdy', 'Gdy masz wszystkie wiersze i jest ich mało', 'Gdy tabela ma ponad milion wierszy'], 'Np. lista 15 kategorii trzymana w pamięci.'),
    48: Q('D', 'Zadania bez terminu na końcu w MySQL. Jak?', ['NULLS LAST', 'ORDER BY termin DESC', 'WHERE termin IS NOT NULL', 'ORDER BY termin IS NULL, termin'], 'W MySQL warunek daje 0 lub 1, więc wypełnione terminy są pierwsze.'),
    49: Q('D', 'COALESCE(termin, \'9999-12-31\') w ORDER BY. Co daje?', ['Zmienia dane', 'Usuwa puste', 'Błąd typu', 'Puste trafiają na koniec w każdej bazie'], 'Działa wszędzie, ale zwykły indeks na terminie już nie pomoże.'),
    50: Q('A', 'Ranking: dwie osoby po 90, trzecia 80. ROW_NUMBER da…', ['1, 2, 3', '1, 1, 3', '1, 1, 2', '1, 1, 1'], 'Numery są zawsze różne. Przy remisie dodaj coś do ORDER BY, inaczej wybór jest przypadkowy.'),
    51: Q('A', 'Na zawodach dwie osoby są pierwsze, następna trzecia. Która funkcja?', ['RANK()', 'ROW_NUMBER()', 'DENSE_RANK()', 'COUNT(*) z DISTINCT'], 'Dwa złote medale i brązowy, bez srebrnego.'),
    52: Q('C', 'Co robi PARTITION BY klient_id w OVER (…)?', ['Usuwa powtórki', 'Dzieli tabelę na dysku', 'Zaczyna numerowanie od nowa dla każdego klienta', 'Zostawia po jednym wierszu na klienta'], 'Wiersze zostają wszystkie. Dopiero WHERE lp = 1 na zewnątrz zostawia po jednym.'),
    53: Q('B', 'Czy można napisać WHERE ROW_NUMBER() OVER (…) = 1?', ['Tak', 'Nie, trzeba podzapytania', 'Tylko w PostgreSQL', 'Tak, ale wyłącznie z PARTITION BY'], 'Numery powstają po WHERE. Niektóre bazy, np. H2, mają na to QUALIFY.'),
    54: Q('B', 'Najnowszy wiersz dla każdego klienta w PostgreSQL, krótko?', ['LIMIT 1', 'DISTINCT ON (klient_id) i ORDER BY klient_id, utworzono DESC', 'GROUP BY utworzono', 'DISTINCT klient_id i ORDER BY utworzono DESC'], 'Zostaje pierwszy wiersz każdej grupy według podanej kolejności.'),
    55: Q('A', 'Suma narastająca dzień po dniu. Który zapis?', ['SUM(kwota) OVER (ORDER BY dzien)', 'SUM(kwota) ORDER BY dzien', 'GROUP BY dzien', 'SUM(kwota) OVER () ORDER BY dzien'], 'ORDER BY wewnątrz OVER mówi, do którego dnia sumować.'),
    56: Q('A', 'Różnica względem poprzedniego dnia. Która funkcja sięga po poprzedni wiersz?', ['LAG()', 'LEAD()', 'FIRST()', 'PREVIOUS()'], 'LEAD sięga po następny. Dla pierwszego dnia LAG da NULL.'),
    57: Q('B', 'IN (3, 1, 4). W jakiej kolejności przyjdą wiersze?', ['3, 1, 4', 'W dowolnej, bez ORDER BY', '1, 3, 4 zawsze', 'Od ostatnio dodanego wiersza'], 'Ułóż je w Javie przez mapę albo w SQL przez CASE.'),
    58: Q('B', 'Losowa kolejność pytań w teście. Co zapisać, by po odświeżeniu była ta sama?', ['Nic', 'Wylosowaną kolejność dla danej osoby', 'RAND() w każdym zapytaniu', 'Godzinę otwarcia strony w przeglądarce'], 'RAND() losuje od nowa przy każdym odczycie.'),
    59: Q('B', 'Ręczne układanie listy przez przeciąganie. Co dodać do tabeli?', ['Nową tabelę na każdy układ', 'Kolumnę pozycja', 'Drugi klucz główny', 'Datę ostatniego kliknięcia myszą'], 'Bez niej kolejności nie ma gdzie zapisać.'),
    60: Q('C', 'Pozycje 1, 2, 3 i wstawianie między 1 a 2. Jak uniknąć przesuwania wszystkich?', ['Nie da się', 'Dać dwie jedynki', 'Zostawiać odstępy: 100, 200, 300', 'Usunąć wszystkie wiersze i dodać je od nowa'], 'Nowy wiersz dostaje 150. Gdy zabraknie miejsca, raz przenumeruj.'),
    61: Q('A', 'Wersje „1.10” i „1.9” jako tekst. Która będzie wyżej przy ASC?', ['1.10', '1.9', 'Są równe', 'Zależy od wielkości tabeli'], 'Trzeci znak: „1” jest przed „9”. Trzymaj numery w osobnych kolumnach INT.'),
    62: Q('D', 'Nazwy zapisane raz „szal”, raz „ szal”. Co zrobi sortowanie?', ['Zignoruje spację', 'Zgłosi błąd', 'Połączy je', 'Ustawi „ szal” przed innymi'], 'Spacja ma mniejszy kod niż litery. Oczyść dane przy zapisie.'),
    63: Q('B', 'Test porównuje listę z bazy z List.of(…). Raz przechodzi, raz nie. Co zrobić?', ['Powtarzać test', 'Dodać ORDER BY lub porównać bez kolejności', 'Zwiększyć czas testu', 'Usunąć z tabeli klucz główny'], 'W AssertJ: containsExactlyInAnyOrder, jeśli kolejność nie ma znaczenia.'),
    64: Q('C', 'Spring Data: jak posortować wynik findAll?', ['findAll().sort()', 'Nie da się', 'findAll(Sort.by("cena").descending())', 'findAll("ORDER BY cena DESC") z tekstem'], 'Sort używa nazw pól klasy, a nie kolumn.'),
    65: Q('B', 'Adres ?sort=haslo w aplikacji ze Spring Data. Co grozi?', ['Nic', 'Z kolejności da się coś wywnioskować o ukrytym polu', 'Usunięcie tabeli', 'Zmiana hasła wszystkich użytkowników'], 'Dopuść tylko wybrane pola, inaczej ukryte wartości przeciekają przez kolejność.'),
    66: Q('B', 'Co sprawdzi się przy sortowaniu po dwóch kolumnach w Javie?', ['Dwa razy sort() od najważniejszej', 'Comparator.comparing(…).thenComparing(…)', 'compareTo na tekstach sklejonych', 'TreeMap z samą ceną jako kluczem'], 'thenComparing działa jak druga kolumna w ORDER BY.'),
    67: Q('B', 'TreeMap<cena, produkt> do sortowania. Jaka wada?', ['Jest nieposortowana', 'Dwa produkty o tej samej cenie: jeden zniknie', 'Działa tylko na tekstach', 'Sortuje zawsze malejąco'], 'Klucz w mapie nie może się powtórzyć, więc drugi produkt zastąpi pierwszy. Sortuj listę.'),
    68: Q('C', 'ORDER BY LENGTH(nazwa), nazwa. Co jest na górze?', ['Najdłuższe', 'Alfabetycznie pierwsze', 'Najkrótsze, a wśród nich alfabetycznie', 'Nazwy zaczynające się od wielkiej litery'], 'Sortować można po dowolnym wyliczeniu.'),
    69: Q('A', 'ORDER BY LOWER(nazwa) i zwykły indeks na nazwa. Skutek?', ['Baza sortuje sama, indeks nie pomaga', 'Indeks wystarcza', 'Błąd', 'Wynik jest pusty, dopóki nie dodasz indeksu'], 'W indeksie leży oryginalna nazwa, a nie jej wersja małymi. Pomoże indeks na LOWER(nazwa).'),
    70: Q('A', 'GROUP BY dzial. Czy wynik jest posortowany po dziale?', ['Nie ma gwarancji, dopisz ORDER BY', 'Tak, zawsze', 'Tak, malejąco', 'Tak, według liczby wierszy w grupie'], 'Baza może grupować przez tablicę haszującą, w dowolnej kolejności.'),
    71: Q('D', 'Działy od tego z największą liczbą produktów. Jak?', ['ORDER BY dzial', 'WHERE COUNT(*) DESC', 'ORDER BY MAX(id)', 'GROUP BY dzial ORDER BY COUNT(*) DESC, dzial'], 'Po grupowaniu można sortować po wyniku liczenia.'),
    72: Q('A', 'Trzy najdroższe produkty w każdym dziale. Co wybierzesz?', ['ROW_NUMBER z PARTITION BY dzial', 'LIMIT 3', 'GROUP BY dzial LIMIT 3', 'ORDER BY dzial, cena DESC LIMIT 3'], 'LIMIT ucina cały wynik, a nie każdą grupę.'),
    73: Q('C', 'Czy ORDER BY zmienia kolejność wierszy w tabeli?', ['Tak, na stałe', 'Tak, do restartu', 'Nie, tylko w wyniku', 'Tak, ale tylko przy małej tabeli'], 'Tabela nie ma kolejności, którą można by zmienić.'),
    74: Q('B', 'INSERT … SELECT … ORDER BY nazwa. Czy potem SELECT * da kolejność alfabetyczną?', ['Tak', 'Nie można na to liczyć', 'Tak, w PostgreSQL', 'Tak, dopóki nie dodasz kolumny'], 'Przyda się najwyżej do nadania numerów. Przy odczycie i tak pisz ORDER BY.'),
    75: Q('D', 'Komentarze od najstarszych, ale na ekranie tylko 5 ostatnich. Jak?', ['ORDER BY id LIMIT 5', 'ORDER BY id DESC LIMIT 5 i nic więcej', 'LIMIT 5', '5 ostatnich w podzapytaniu, na zewnątrz ORDER BY id'], 'Najpierw wybierasz najnowsze, potem odwracasz je do czytania.'),
    76: Q('C', 'Sortowanie po cenie z dostawą, liczonej w Javie. Jaki kłopot ze stronami?', ['Żaden', 'Java zaokrągla', 'Baza nie zna tej ceny, więc nie wybierze dobrej strony', 'Strony będą miały różną szerokość'], 'Policz ją w SQL albo zapisz w kolumnie.'),
    77: Q('D', 'ORDER BY cena DESC, a na górze jest pusty wiersz. Która to baza?', ['H2', 'MySQL', 'Żadna', 'PostgreSQL'], 'Traktuje NULL jak największą wartość. Dopisz NULLS LAST.'),
    78: Q('A', 'Te same dane, H2 w testach i PostgreSQL na produkcji. Co może się różnić w kolejności?', ['Puste pola i polskie litery', 'Liczby', 'Daty', 'Nic, bo ORDER BY jest w standardzie'], 'Dlatego testuj na tej samej bazie co produkcja, np. przez Testcontainers.'),
    79: Q('D', 'Emoji i cyfry w nazwach. Gdzie trafią cyfry przy zwykłym sortowaniu po kodach?', ['Na koniec', 'Między literami', 'Znikną', 'Przed literami'], 'Kody cyfr są mniejsze niż kody liter, a emoji mają kody dużo większe, więc są na końcu.'),
    80: Q('C', 'Czy sortowanie milionów wierszy tylko po to, by je policzyć, ma sens?', ['Tak, jest dokładniejsze', 'Tak, w Oracle', 'Nie, liczba nie zależy od kolejności', 'Tak, bo COUNT działa na posortowanych'], 'Usuń ORDER BY z zapytania liczącego wszystkie strony.'),
    81: Q('C', 'Użytkownik klika nagłówek „Cena” drugi raz. Co zwykle robi aplikacja?', ['Nic', 'Usuwa kolumnę', 'Odwraca kierunek', 'Sortuje po następnej kolumnie'], 'Pamiętaj, by kierunek też brać z listy: ASC albo DESC.'),
    82: Q('B', 'Kierunek z adresu: ?dir=desc; DROP TABLE x. Jak go bezpiecznie użyć?', ['Wkleić', '"desc".equals(dir) ? "DESC" : "ASC"', 'Zamienić na wielkie litery i wkleić', 'Przekazać przez setString do ORDER BY ?'], 'Do SQL trafia zawsze jeden z dwóch tekstów z Twojego kodu.'),
    83: Q('C', 'Lista „ostatnio zmienione”. Po czym sortować?', ['Po id', 'Po nazwie', 'Po dacie zmiany i id', 'Po dacie utworzenia, od najstarszych'], 'Id mówi o kolejności dodania, nie zmiany.'),
    84: Q('B', 'Czy id z IDENTITY zawsze rośnie zgodnie z czasem zatwierdzenia?', ['Tak', 'Nie, transakcje mogą się zatwierdzić w innej kolejności', 'Tylko w nocy', 'Tak, chyba że tabela ma dziury'], 'Numer 11 może pojawić się przed 10. Do listy to nie szkodzi, do pobierania „nowych od ostatniego id” już tak.'),
    85: Q('A', 'UUID losowe jako klucz. Czy ORDER BY id pokaże kolejność dodania?', ['Nie, potrzebna jest data', 'Tak', 'Tak, w PostgreSQL', 'Tak, jeśli tabela ma mniej niż milion wierszy'], 'Kolejność w czasie zachowuje UUID w wersji 7.'),
    86: Q('A', 'Stabilne sortowanie w Javie (List.sort). Co znaczy?', ['Równe elementy zachowują poprzednią kolejność', 'Nigdy nie zgłasza błędu', 'Zawsze trwa tyle samo', 'Nie zmienia oryginalnej listy'], 'Baza tego nie obiecuje, więc remisy rozstrzygaj sam przez dodatkową kolumnę.'),
    87: Q('D', 'ORDER BY cena, cena DESC. Co zrobi baza?', ['Błąd', 'Posortuje dwa razy', 'Posortuje malejąco', 'Posortuje rosnąco, druga część nic nie zmienia'], 'Remis przy tej samej cenie nadal jest remisem.'),
    88: Q('C', 'Drzewo kategorii: rodzic i pod nim dzieci. Po czym sortować?', ['Po id', 'Po nazwie', 'Po ścieżce od korzenia', 'Po liczbie dzieci, malejąco'], '„buty/kapcie” stoi zaraz po „buty”. Ścieżkę buduje WITH RECURSIVE.'),
    89: Q('C', 'Regiony od największej sumy, a w regionie osoby od najlepszej. Skąd wziąć sumę regionu przy każdej osobie?', ['Z DISTINCT', 'Z LIMIT', 'SUM(kwota) OVER (PARTITION BY region)', 'SUM(kwota) z GROUP BY osoba'], 'Funkcja okna dopisuje sumę bez zwijania wierszy.'),
    90: Q('C', 'Kolumna nazywa się „kolejnosc” i ma powtórki po dwóch edycjach naraz. Co pomoże?', ['Losowanie', 'Usunięcie kolumny', 'Zmiana w transakcji i UNIQUE', 'Sortowanie po tej kolumnie malejąco'], 'UNIQUE wykryje kłopot, a transakcja z blokadą go uniknie.'),
    91: Q('D', 'Rekrutacja: „bez ORDER BY wiersze przychodzą po id, prawda?”', ['Tak', 'Tak, w PostgreSQL', 'Tak, gdy id to klucz główny', 'Często tak wygląda, ale nikt tego nie gwarantuje'], 'Dodaj przykład: nowy indeks zmienił plan i kolejność.'),
    92: Q('B', 'Rekrutacja: „drugie najwyższe zarobki?”', ['ORDER BY pensja LIMIT 2', 'DENSE_RANK() OVER (ORDER BY pensja DESC) = 2', 'MAX(pensja) - 1', 'ORDER BY pensja DESC LIMIT 1'], 'DENSE_RANK radzi sobie z kilkoma osobami na pierwszym miejscu.'),
    93: Q('D', 'Rekrutacja: „ROW_NUMBER, RANK, DENSE_RANK dla 90, 90, 80?”', ['1 1 3, 1 2 3, 1 1 2', '1 2 3, 1 1 2, 1 1 3', 'Zawsze 1 2 3', '1 2 3, 1 1 3, 1 1 2'], 'Zapamiętaj: różne, z dziurą, bez dziury.'),
    94: Q('D', 'Które zdanie jest fałszywe?', ['ASC jest domyślne', 'Remis rozstrzyga następna kolumna', 'Można sortować po wyliczeniu', 'DESC działa na wszystkie kolumny naraz'], 'Dotyczy tylko kolumny, przy której stoi.'),
    95: Q('C', 'Która lista zadań jest ułożona najlepiej?', ['ORDER BY termin', 'ORDER BY nazwa', 'ORDER BY termin NULLS LAST, id', 'ORDER BY termin DESC NULLS FIRST'], 'Najbliższy termin na górze, puste na końcu i stały wynik.'),
    96: Q('D', '„Po przejściu na PostgreSQL zadania bez terminu są na dole”. Czemu?', ['Dane się zepsuły', 'Zmienił się typ', 'Zniknął indeks', 'Bazy inaczej ustawiają NULL'], 'H2 przy ASC stawia puste na początku. Zapisz NULLS FIRST lub LAST wprost.'),
    97: Q('A', '„Ceny sortują się 100, 20, 9”. Co sprawdzisz?', ['Czy kolumna nie jest tekstem', 'Wersję przeglądarki', 'Czy jest LIMIT', 'Czy tabela ma klucz obcy'], 'Zmień typ na DECIMAL. CAST w zapytaniu to tylko plaster.'),
    98: Q('D', 'Ułóż pytania przed napisaniem ORDER BY.', ['Remis, kierunek, kolumna, puste', 'Tylko kolumna', 'Indeks, serwer, kolumna, czcionka', 'Kolumna, kierunek, puste, remis'], 'Cztery odpowiedzi i lista zachowuje się przewidywalnie.'),
    99: Q('B', 'Który zapis nadaje się do stron w sklepie?', ['ORDER BY cena LIMIT 20', 'ORDER BY cena, id LIMIT 20', 'LIMIT 20', 'ORDER BY RAND() LIMIT 20'], 'Tylko ten ma stałą kolejność także przy równych cenach.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Baza pamięta kolejność dodania', 'Kolejność jest wtedy, gdy ją w całości określisz', 'Sortować najlepiej w przeglądarce', 'Remisy zdarzają się tylko w testach'], '„W całości” znaczy: razem z pustymi polami i remisami.'),
  },
  grafiki: [
    { plik: 'q-tekst', pytania: [16, 17, 61, 97], svg: ['tabele', { title: 'Te same numery, dwa typy kolumny',
      alt: 'Jako tekst: 1, 10, 2, 9, bo porównuje się pierwszy znak. Jako liczba: 1, 2, 9, 10.',
      tables: [{ name: 'VARCHAR', cols: ['nr', 'pierwszy znak'], rows: [['1', '1'], ['10', '1'], ['2', '2'], ['9', '9']], mark: { 1: 'no' }, tone: 'no' }, { name: 'INT', cols: ['nr'], rows: [[1], [2], [9], [10]], mark: { 3: 'ok' }, tone: 'ok' }], arrow: 'zmień typ', note: 'Dla tekstu „10” zaczyna się od „1”, więc stoi przed „2”.' }] },
    { plik: 'q-puste', pytania: [7, 14, 15, 77, 96], svg: ['tabele', { title: 'Gdzie trafi pusta cena?',
      alt: 'ORDER BY cena: H2 i MySQL stawiają NULL na początku, PostgreSQL i Oracle na końcu. Przy DESC jest odwrotnie. NULLS LAST działa tak samo w H2, PostgreSQL i Oracle.',
      tables: [{ name: 'położenie NULL', cols: ['zapis', 'H2, MySQL', 'PostgreSQL, Oracle'], rows: [['ORDER BY cena', 'na początku', 'na końcu'], ['ORDER BY cena DESC', 'na końcu', 'na początku'], ['… NULLS LAST', 'na końcu (nie MySQL)', 'na końcu']], cell: { '0,1': 'host', '1,2': 'host', '2,1': 'ok', '2,2': 'ok' } }], note: 'Zapisz to wprost, a zmiana bazy nie zmieni listy.' }] },
    { plik: 'q-miejsca', pytania: [23, 50, 51, 92, 93], svg: ['tabele', { title: 'Trzy sposoby numerowania przy remisie',
      alt: 'Dla punktów 90, 90, 80: ROW_NUMBER daje 1, 2, 3. RANK daje 1, 1, 3. DENSE_RANK daje 1, 1, 2.',
      tables: [{ name: 'OVER (ORDER BY punkty DESC)', cols: ['punkty', 'ROW_NUMBER', 'RANK', 'DENSE_RANK'], rows: [[90, 1, 1, 1], [90, 2, 1, 1], [80, 3, 3, 2]], cell: { '1,1': 'net', '2,2': 'host', '2,3': 'ok' } }], note: 'RANK jak na zawodach: po dwóch pierwszych jest trzecie miejsce.' }] },
    { plik: 'q-grupy', pytania: [24, 52, 54, 72], svg: ['tabele', { title: 'ROW_NUMBER() OVER (PARTITION BY klient ORDER BY nr DESC)',
      alt: 'Ala ma zamówienia 4, 3, 1 z numerami 1, 2, 3. Olek ma zamówienie 2 z numerem 1. Warunek lp = 1 zostawia zamówienia 4 i 2.',
      tables: [{ name: 'ponumerowane', cols: ['klient', 'nr', 'lp'], rows: [['Ala', 4, 1], ['Ala', 3, 2], ['Ala', 1, 3], ['Olek', 2, 1]], mark: { 0: 'ok', 3: 'ok' } }, { name: 'WHERE lp = 1', cols: ['klient', 'nr'], rows: [['Ala', 4], ['Olek', 2]], tone: 'ok' }], arrow: 'po jednym', note: 'Dla Olka liczenie zaczyna się od nowa.' }] },
    { plik: 'q-remis', pytania: [32, 33, 99], svg: ['tabele', { title: 'ORDER BY cena: dwa produkty za 30 zł',
      alt: 'Dla strony 1 baza ustawiła kapcie przed beretem, a dla strony 2 beret przed kapciami. Kapcie pojawiły się dwa razy, a beret ani razu.',
      tables: [{ name: 'przy stronie 1', cols: ['nazwa', 'cena', ''], rows: [['kapcie', 30, 'strona 1'], ['beret', 30, '']], mark: { 0: 'host' } }, { name: 'przy stronie 2', cols: ['nazwa', 'cena', ''], rows: [['beret', 30, ''], ['kapcie', 30, 'strona 2']], mark: { 1: 'no' }, tone: 'vio' }], arrow: 'inna kolejność', note: 'Beretu nikt nie zobaczy. ORDER BY cena, id usuwa remis.' }] },
  ],
};
