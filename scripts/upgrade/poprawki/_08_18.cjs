// 08/18 Indeksy: skorowidz, EXPLAIN ANALYZE i liczba przejrzanych wierszy, kolejnosc kolumn, funkcja na kolumnie, UNIQUE, koszt zapisu, strony po kluczu
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const SCAN = `// którą drogą poszła baza i ile wierszy przejrzała (H2 dolicza jeden na końcu)
static String scan(Db db, String sql) throws SQLException {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("EXPLAIN ANALYZE " + sql)) {
        rows.next();
        Matcher way = Pattern.compile("/\\\\* PUBLIC\\\\.([\\\\w.]+)").matcher(rows.getString(1));
        Matcher count = Pattern.compile("scanCount: (\\\\d+)").matcher(rows.getString(1));
        return (way.find() ? way.group(1) : "?") + ", przejrzane: " + (count.find() ? count.group(1) : "0");
    }
}

`;
const duza = `CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, kwota INT, stan VARCHAR(10), dzien DATE);
INSERT INTO zamowienia SELECT x, MOD(x, 1000), MOD(x, 90), CASE WHEN MOD(x, 100) = 0 THEN 'nowe' ELSE 'wyslane' END, DATEADD('DAY', MOD(x, 700), DATE '2025-01-01') FROM SYSTEM_RANGE(1, 20000);`;
const os = tab('osoby', 'id INT, email VARCHAR(30)', [[1, 'ala@x.pl'], [2, 'olek@x.pl'], [3, null], [4, null]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Na Twoim komputerze strona działa w mgnieniu oka, a po roku na produkcji ładuje się osiem sekund. Kod jest ten sam, tylko zamówień jest milion. Baza czyta je wszystkie, żeby znaleźć trzy. Nauczysz się to zobaczyć w planie zapytania i naprawić jednym indeksem, a także poznasz jego cenę.' },
    { naglowek: 'Czym jest indeks', nowyNaglowek: 'Posortowany spis z adresami', tekst: 'Indeks to osobny, posortowany spis wartości z kolumny. Przy każdej wartości stoi adres wiersza. Zwykle ma budowę drzewa: baza zaczyna od góry i w kilku krokach trafia we właściwe miejsce, nawet przy milionach wierszy. Każdy zapis do tabeli musi poprawić także spis.' },
    { naglowek: 'Indeks jak skorowidz na końcu grubej książki', nowyNaglowek: 'Skorowidz w książce', tekst: 'Szukasz słowa „borsuk” w książce o lesie. Bez skorowidza czytasz 400 stron. W skorowidzu otwierasz literę B i widzisz: strona 212. Ale jeśli szukasz słów kończących się na „-suk”, układ alfabetyczny nic nie da. I tak czytasz cały spis.' },
    { naglowek: 'Table scan kontra wyszukiwanie przez indeks', nowyNaglowek: 'Droga przez drzewo', tekst: 'Szukamy zamówień klienta 507 wśród miliona wierszy:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'WHERE klient_id = 507, indeks na klient_id',
      alt: 'Z góry drzewa baza idzie do przedziału 501–750, potem do 501–520, tam znajduje 507 z adresami i czyta trzy wiersze tabeli.',
      steps: [{ code: 'góra', lines: ['507 to drugi', 'przedział'], tone: 'vio' }, { code: '501–750', lines: ['idź do', '501–520'], tone: 'vio' }, { code: '501–520', lines: ['jest 507', 'i 3 adresy'], tone: 'host' }, { code: 'tabela', lines: ['czyta tylko', '3 wiersze'], tone: 'ok' }], note: 'Bez indeksu baza sprawdziłaby milion wierszy, po jednym.' }] } },
    { naglowek: 'EXPLAIN — plan zapytania przed i po indeksie', nowyNaglowek: 'Praktyka: zobacz plan', tekst: 'Najpierw plan, potem indeks i jeszcze raz plan. `ANALYZE` naprawdę wykonuje zapytanie:', kod: `EXPLAIN ANALYZE SELECT * FROM zamowienia WHERE klient_id = 507;
--  H2:          tableScan, scanCount: 20001
--  PostgreSQL:  Seq Scan on zamowienia … Rows Removed by Filter: 19980

CREATE INDEX ix_zam_klient ON zamowienia (klient_id);

EXPLAIN ANALYZE SELECT * FROM zamowienia WHERE klient_id = 507;
--  H2:          IX_ZAM_KLIENT: KLIENT_ID = 507, scanCount: 21
--  PostgreSQL:  Index Scan (albo Bitmap Heap Scan) using ix_zam_klient` },
    { naglowek: 'Indeks wielokolumnowy i UNIQUE INDEX', nowyNaglowek: 'Praktyka: kilka kolumn i UNIQUE', tekst: 'Najpierw kolumna porównywana przez `=`, potem ta z przedziałem lub sortowaniem:', kod: `CREATE INDEX ix_zam_klient_dzien ON zamowienia (klient_id, dzien);

WHERE klient_id = 507                             -- pomaga
WHERE klient_id = 507 AND dzien >= '2026-05-01'   -- pomaga najbardziej
WHERE dzien >= '2026-05-01'                       -- nie pomaga: brak pierwszej kolumny

CREATE UNIQUE INDEX uq_osoby_email ON osoby (email);   -- szukanie i zakaz powtórek naraz

DROP INDEX ix_zam_klient;    -- zbędny, zastępuje go indeks (klient_id, dzien)` },
    { naglowek: 'Jak baza decyduje o użyciu indeksu', nowyNaglowek: 'Kolejność kolumn w indeksie', tekst: 'Indeks na parze jest ułożony jak książka telefoniczna: nazwisko, potem imię:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Indeks (klient_id, dzien)',
      alt: 'Wpisy klienta 5 stoją razem, ułożone datami. Wpisy z dnia 2 maja są rozrzucone po całym spisie.',
      tables: [{ name: 'szukasz klienta 5', cols: ['klient_id', 'dzien'], rows: [[4, '05-02'], [5, '05-01'], [5, '05-02'], [5, '05-09'], [6, '05-02']], mark: { 1: 'ok', 2: 'ok', 3: 'ok' }, tone: 'ok' }, { name: 'szukasz dnia 05-02', cols: ['klient_id', 'dzien'], rows: [[4, '05-02'], [5, '05-01'], [5, '05-02'], [5, '05-09'], [6, '05-02']], cell: { '0,1': 'no', '2,1': 'no', '4,1': 'no' }, tone: 'no' }], arrow: 'ten sam spis', note: 'Klient 5 to jeden ciągły kawałek. Dzień 05-02 trzeba zbierać z całości.' }] } },
    { naglowek: 'Automatyczny indeks PRIMARY KEY, DROP INDEX i introspekcja przez JDBC', nowyNaglowek: 'Praktyka: co już mam?', tekst: 'Klucz główny i `UNIQUE` mają indeks od razu. Klucz obcy w PostgreSQL i Oracle go nie ma:', kod: `SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'zamowienia';    -- PostgreSQL

SELECT indexrelname, idx_scan FROM pg_stat_user_indexes ORDER BY idx_scan;     -- nieużywane na górze

try (ResultSet rows = connection.getMetaData().getIndexInfo(null, "PUBLIC", "ZAMOWIENIA", false, true)) {
    while (rows.next()) {
        System.out.println(rows.getString("INDEX_NAME") + " " + rows.getString("COLUMN_NAME"));
    }
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Logowanie po adresie e-mail.\n- Lista zamówień jednego klienta, najnowsze na górze.\n- Usuwanie rodzica, gdy baza szuka jego dzieci.\n- Zapytanie, które „nagle” zwolniło, bo tabela urosła.' },
    { naglowek: 'Pułapka: koszt indeksu i funkcja zastosowana do zaindeksowanej kolumny', nowyNaglowek: 'Pułapki', tekst: '- `LOWER(email) = ?` nie użyje indeksu na `email`.\n- `LIKE \'%kot\'` nie ma od czego zacząć w spisie.\n- Porównanie tekstu z liczbą zamienia typ i omija indeks.\n- Każdy indeks spowalnia zapis i zajmuje miejsce.\n- Na małej tabeli baza słusznie czyta całość.\n- Indeks `(a)` jest zbędny, gdy masz `(a, b)`.' },
    { naglowek: 'Funkcja na zaindeksowanej kolumnie psuje wykorzystanie indeksu', nowyNaglowek: 'Źle: kolumna schowana w wyliczeniu', tekst: 'Spis ułożono według kolumny, a nie według wyniku funkcji:', kod: `WHERE LOWER(email) = 'ala@x.pl'
WHERE YEAR(dzien) = 2026
WHERE kwota * 100 > 5000
WHERE CAST(nr AS VARCHAR) = '507'
WHERE nazwisko LIKE '%ski'` },
    { naglowek: 'Poprawka: porównanie bez owijania kolumny funkcją', nowyNaglowek: 'Dobrze: kolumna sama po lewej', tekst: 'Przelicz drugą stronę albo załóż indeks na samym wyliczeniu:', kod: `WHERE dzien >= '2026-01-01' AND dzien < '2027-01-01'
WHERE kwota > 50
WHERE nr = 507

CREATE INDEX ix_osoby_email ON osoby (LOWER(email));      -- PostgreSQL, Oracle

ALTER TABLE osoby ADD COLUMN email_maly VARCHAR(150)      -- H2, MySQL: kolumna wyliczana
    GENERATED ALWAYS AS (LOWER(email));
CREATE INDEX ix_osoby_email_maly ON osoby (email_maly);` },
    { naglowek: 'Kiedy zakładać indeks, a kiedy nie', tekst: '- Tak: klucze obce, kolumny z częstego `WHERE`, sortowanie list.\n- Tak: gdy zapytanie wybiera mały kawałek dużej tabeli.\n- Nie: tabela ma kilkaset wierszy.\n- Nie: warunek pasuje do większości wierszy, np. `aktywny = TRUE`.\n- Nie „na wszelki wypadek”. Najpierw plan prawdziwego zapytania.' },
    { naglowek: 'Podsumowanie', tekst: 'Indeks to posortowany spis: pomaga, gdy szukasz od początku wartości i trafiasz w niewiele wierszy. Zmierz zapytanie na dużych danych, obejrzyj plan, dodaj jeden indeks i porównaj liczbę przejrzanych wierszy. Jeśli nic się nie zmieniło, usuń go, bo płacisz za niego przy każdym zapisie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Sprawdź, ile wierszy przejrzy baza, szukając zamówień klienta 507: bez indeksu i z indeksem.', hint: 'EXPLAIN ANALYZE w H2 podaje scanCount.', solution: P(duza, `String sql = "SELECT * FROM zamowienia WHERE klient_id = 507";
System.out.println(scan(db, sql)); // ZAMOWIENIA.tableScan, 20001
db.run("CREATE INDEX ix_klient ON zamowienia (klient_id)");
System.out.println(scan(db, sql)); // IX_KLIENT, 21: dwadzieścia zamówień i jeden krok na sprawdzenie końca`, SCAN) },
    2: { prompt: 'Porównaj czas tego samego zapytania bez indeksu i z indeksem na 200 000 wierszy.', hint: 'Powtórz pomiar i weź najlepszy. Wyłącz pamięć wyników H2.', solution: P("CREATE TABLE osoby AS SELECT x AS id, 'osoba' || x || '@x.pl' AS email FROM SYSTEM_RANGE(1, 200000);\nSET OPTIMIZE_REUSE_RESULTS 0;", `System.out.println("bez indeksu: " + best(db) + " µs");
db.run("CREATE INDEX ix_email ON osoby (email)");
System.out.println("z indeksem: " + best(db) + " µs");`, `static long best(Db db) throws SQLException {
    long best = Long.MAX_VALUE;
    try (PreparedStatement query = db.connection.prepareStatement("SELECT id FROM osoby WHERE email = ?")) {
        for (int i = 1; i <= 10; i++) {
            query.setString(1, "osoba" + i * 1000 + "@x.pl");
            long start = System.nanoTime();
            try (ResultSet rows = query.executeQuery()) {
                if (!rows.next()) throw new IllegalStateException("brak osoby");
            }
            best = Math.min(best, System.nanoTime() - start);
        }
    }
    return best / 1000;
}

`) },
    3: { prompt: 'Sprawdź pięć warunków na kolumnie z indeksem i ustal, które z niego korzystają: =, LIKE od początku, LIKE od końca, LOWER, <>.', hint: 'Patrz na liczbę przejrzanych wierszy, a nie tylko na nazwę indeksu.', solution: P("CREATE TABLE osoby (id INT PRIMARY KEY, email VARCHAR(30)); INSERT INTO osoby SELECT x, 'osoba' || x || '@x.pl' FROM SYSTEM_RANGE(1, 5000);\nCREATE INDEX ix_email ON osoby (email);", `for (String condition : List.of("email = 'osoba77@x.pl'", "email LIKE 'osoba77%'", "email LIKE '%77@x.pl'", "LOWER(email) = 'osoba77@x.pl'", "email <> 'osoba77@x.pl'")) {
    System.out.println(condition + " -> " + scan(db, "SELECT * FROM osoby WHERE " + condition));
}
// Pierwsze dwa czytają kawałek, pozostałe całość. <> pokazuje indeks w planie, ale przechodzi go od początku do końca.`, SCAN) },
    4: { prompt: 'Zmierz indeks (klient_id, dzien) dla trzech pytań: klient, klient i dzień, sam dzień.', hint: 'Sam dzień nie jest na początku indeksu.', solution: P(duza + "\nCREATE INDEX ix_klient_dzien ON zamowienia (klient_id, dzien);", `for (String condition : List.of("klient_id = 7", "klient_id = 7 AND dzien >= '2026-06-01'", "dzien = '2026-06-01'")) {
    System.out.println(condition + " -> " + scan(db, "SELECT * FROM zamowienia WHERE " + condition));
}
db.run("CREATE INDEX ix_dzien ON zamowienia (dzien)");
System.out.println("osobny indeks na dzień -> " + scan(db, "SELECT * FROM zamowienia WHERE dzien = '2026-06-01'"));`, SCAN) },
    5: { prompt: 'Załóż UNIQUE INDEX na e-mail. Sprawdź powtórkę, inną wielkość liter i dwa puste adresy.', hint: 'Ala@x.pl i ala@x.pl to dla indeksu dwie różne wartości.', solution: P("CREATE TABLE osoby (id INT PRIMARY KEY, email VARCHAR(30)); CREATE UNIQUE INDEX uq_email ON osoby (email); INSERT INTO osoby VALUES (1, 'ala@x.pl');", `System.out.println("powtórka: " + db.attempt("INSERT INTO osoby VALUES (2, 'ala@x.pl')"));       // 23505
System.out.println("inna wielkość: " + db.attempt("INSERT INTO osoby VALUES (3, 'Ala@x.pl')")); // przyjęte, a to pewnie ta sama osoba
System.out.println("pusty: " + db.attempt("INSERT INTO osoby VALUES (4, NULL)"));
System.out.println("drugi pusty: " + db.attempt("INSERT INTO osoby VALUES (5, NULL)"));           // przyjęte
// PostgreSQL: CREATE UNIQUE INDEX … ON osoby (LOWER(email)). H2: UNIQUE na kolumnie wyliczanej.`) },
    6: { prompt: 'Napraw szukanie bez względu na wielkość liter: kolumna wyliczana i indeks. Porównaj liczbę przejrzanych wierszy.', hint: 'GENERATED ALWAYS AS (LOWER(email)).', solution: P("CREATE TABLE osoby (id INT PRIMARY KEY, email VARCHAR(30)); INSERT INTO osoby SELECT x, 'Osoba' || x || '@X.pl' FROM SYSTEM_RANGE(1, 5000);\nCREATE INDEX ix_email ON osoby (email);", `System.out.println(scan(db, "SELECT * FROM osoby WHERE LOWER(email) = 'osoba77@x.pl'")); // 5001
db.run("ALTER TABLE osoby ADD COLUMN email_maly VARCHAR(30) GENERATED ALWAYS AS (LOWER(email)); CREATE INDEX ix_maly ON osoby (email_maly)");
System.out.println(scan(db, "SELECT * FROM osoby WHERE email_maly = 'osoba77@x.pl'"));    // 2
db.show("SELECT id, email FROM osoby WHERE email_maly = 'osoba77@x.pl'");                  // na ekranie zostaje oryginalny zapis`, SCAN) },
    7: { prompt: 'Zamień warunek YEAR(dzien) = 2026 na przedział. Sprawdź, że wynik jest ten sam, a pracy mniej.', hint: 'Od 1 stycznia włącznie do 1 stycznia następnego roku bez niego.', solution: P(duza + "\nCREATE INDEX ix_dzien ON zamowienia (dzien);", `String slow = "WHERE YEAR(dzien) = 2026 AND MONTH(dzien) = 3";
String fast = "WHERE dzien >= '2026-03-01' AND dzien < '2026-04-01'";
for (String condition : List.of(slow, fast)) {
    db.show("SELECT COUNT(*) AS ile FROM zamowienia " + condition);
    System.out.println(scan(db, "SELECT * FROM zamowienia " + condition));
}`, SCAN) },
    8: { prompt: 'Wypisz z Javy indeksy tabeli razem z kolumnami i informacją, czy zakazują powtórek.', hint: 'getIndexInfo daje jeden wiersz na kolumnę. Zbierz je w mapę.', solution: P(duza + "\nCREATE INDEX ix_klient_dzien ON zamowienia (klient_id, dzien);", `Map<String, List<String>> indexes = new TreeMap<>();
try (ResultSet rows = db.connection.getMetaData().getIndexInfo(null, "PUBLIC", "ZAMOWIENIA", false, true)) {
    while (rows.next()) {
        String name = rows.getString("INDEX_NAME") + (rows.getBoolean("NON_UNIQUE") ? "" : " (bez powtórek)");
        indexes.computeIfAbsent(name, key -> new ArrayList<>()).add(rows.getString("COLUMN_NAME"));
    }
}
indexes.forEach((name, columns) -> System.out.println(name + ": " + columns)); // klucz główny ma indeks, choć nikt go nie zakładał`) },
    9: { prompt: 'Zmierz koszt zapisu: 50 000 wierszy do tabeli bez indeksów i do takiej samej z czterema.', hint: 'PreparedStatement z partiami. Pierwszy przebieg tylko rozgrzewa.', solution: P('', `for (int round = 0; round < 2; round++) {
    for (int indexes : new int[]{0, 4}) {
        db.run("DROP TABLE IF EXISTS t; CREATE TABLE t (a INT, b INT, c INT, d INT)");
        for (String column : List.of("a", "b", "c", "d").subList(0, indexes)) db.run("CREATE INDEX ix_" + column + " ON t (" + column + ")");
        Random random = new Random(1);
        long start = System.nanoTime();
        try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO t VALUES (?, ?, ?, ?)")) {
            for (int i = 1; i <= 50_000; i++) {
                for (int k = 1; k <= 4; k++) insert.setInt(k, random.nextInt());
                insert.addBatch();
                if (i % 1000 == 0) insert.executeBatch();
            }
        }
        if (round == 1) System.out.println("indeksów " + indexes + ": " + (System.nanoTime() - start) / 1_000_000 + " ms");
    }
}
// Każdy wiersz trzeba dopisać także do czterech spisów, za każdym razem w innym miejscu.`) },
    10: { prompt: 'Zajrzyj do planu listy „20 najnowszych”: sortowanie po kolumnie bez indeksu i po kluczu głównym.', hint: 'Z posortowanym spisem baza może skończyć po 20 wierszach.', solution: P(duza, `System.out.println("po kwocie: " + scan(db, "SELECT * FROM zamowienia ORDER BY kwota LIMIT 20")); // 20001: trzeba obejrzeć wszystko
System.out.println("po numerze: " + scan(db, "SELECT * FROM zamowienia ORDER BY nr LIMIT 20"));     // 20
db.run("CREATE INDEX ix_kwota ON zamowienia (kwota)");
System.out.println("po kwocie z indeksem: " + scan(db, "SELECT * FROM zamowienia ORDER BY kwota LIMIT 20")); // 20`, SCAN) },
    11: { prompt: 'Porównaj stronę numer 900 przez OFFSET i przez „większe od ostatniego numeru”.', hint: 'OFFSET przechodzi przez wszystkie pominięte wiersze.', solution: P(duza, `System.out.println(scan(db, "SELECT nr FROM zamowienia ORDER BY nr LIMIT 20 OFFSET 17980")); // 18000
System.out.println(scan(db, "SELECT nr FROM zamowienia WHERE nr > 17980 ORDER BY nr LIMIT 20")); // około 21
db.show("SELECT MIN(nr) AS od, MAX(nr) AS do_nr FROM (SELECT nr FROM zamowienia ORDER BY nr LIMIT 20 OFFSET 17980) t");
db.show("SELECT MIN(nr) AS od, MAX(nr) AS do_nr FROM (SELECT nr FROM zamowienia WHERE nr > 17980 ORDER BY nr LIMIT 20) t"); // te same wiersze`, SCAN) },
    12: { prompt: 'Znajdź klucze obce bez indeksu. Pokaż koszt szukania zamówień klienta przed dodaniem indeksu i po nim.', hint: 'H2 zakłada taki indeks sama, więc użyj tabeli bez ograniczenia, jak w PostgreSQL bez indeksu.', solution: P("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20)); INSERT INTO klienci SELECT x, 'k' || x FROM SYSTEM_RANGE(1, 1000);\nCREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 1000) + 1 AS klient_id FROM SYSTEM_RANGE(1, 20000);", `String search = "SELECT nr FROM zamowienia WHERE klient_id = 50"; // to samo robi baza przy usuwaniu klienta 50
System.out.println(scan(db, search)); // tableScan, 20001
db.run("CREATE INDEX ix_zam_klient ON zamowienia (klient_id)");
System.out.println(scan(db, search)); // IX_ZAM_KLIENT, 21
// PostgreSQL: porównaj pg_constraint (contype = 'f') z pg_index, aby znaleźć takie klucze w całej bazie.`, SCAN) },
    13: { prompt: 'Sprawdź, czy indeks opłaca się dla stanu „wyslane” (99% wierszy) i dla „nowe” (1%).', hint: 'Policz, ile wierszy pasuje i ile przejrzano.', solution: P(duza + "\nCREATE INDEX ix_stan ON zamowienia (stan); ANALYZE;", `db.show("SELECT stan, COUNT(*) AS ile FROM zamowienia GROUP BY stan ORDER BY ile"); // nowe 200, wyslane 19800
System.out.println("nowe: " + scan(db, "SELECT * FROM zamowienia WHERE stan = 'nowe'"));       // około 201 z 20000
System.out.println("wyslane: " + scan(db, "SELECT * FROM zamowienia WHERE stan = 'wyslane'")); // prawie wszystkie, indeks nic nie daje
// PostgreSQL: CREATE INDEX … ON zamowienia (dzien) WHERE stan = 'nowe' trzyma tylko ten 1%.`, SCAN) },
    14: { prompt: 'Pokaż pułapkę typów: numer zapisany jako tekst, a w warunku liczba. Porównaj z setString i setInt.', hint: 'txt = 500 zmusza bazę do zamiany każdej wartości.', solution: P("CREATE TABLE paczki (numer VARCHAR(10)); INSERT INTO paczki SELECT CAST(x AS VARCHAR) FROM SYSTEM_RANGE(1, 5000); CREATE INDEX ix_numer ON paczki (numer);", `System.out.println("tekst: " + scan(db, "SELECT * FROM paczki WHERE numer = '500'")); // 2
System.out.println("liczba: " + scan(db, "SELECT * FROM paczki WHERE numer = 500"));   // 5001
try (PreparedStatement query = db.connection.prepareStatement("SELECT COUNT(*) FROM paczki WHERE numer = ?")) {
    query.setString(1, "500"); // typ taki jak w kolumnie
    try (ResultSet rows = query.executeQuery()) {
        rows.next();
        System.out.println("znalezione: " + rows.getInt(1));
    }
}`, SCAN) },
    15: { prompt: 'Wybierz lepszy z dwóch indeksów dla pytania „klient 7, od czerwca”: (dzien, klient_id) czy (klient_id, dzien).', hint: 'Równość pierwsza, przedział drugi. Załóż każdy osobno.', solution: P(duza, `String sql = "SELECT * FROM zamowienia WHERE klient_id = 7 AND dzien >= '2025-06-01'";
for (String columns : List.of("dzien, klient_id", "klient_id, dzien")) {
    db.run("CREATE INDEX ix_proba ON zamowienia (" + columns + ")");
    System.out.println("(" + columns + "): " + scan(db, sql));
    db.run("DROP INDEX ix_proba");
}
// W pierwszym spisie klient 7 jest rozrzucony po wszystkich dniach od czerwca.`, SCAN) },
    16: { prompt: 'Napisz wyszukiwanie w posortowanej tablicy i policz kroki dla tysiąca, miliona i miliarda elementów.', hint: 'Za każdym razem odpada połowa. Drzewo w bazie dzieli na setki części, więc ma jeszcze mniej kroków.', solution: P('', `for (long size : new long[]{1_000, 1_000_000, 1_000_000_000}) {
    long low = 0, high = size - 1, wanted = size / 3, steps = 0;
    while (low <= high) {
        steps++;
        long middle = (low + high) / 2;
        if (middle == wanted) break;
        if (middle < wanted) low = middle + 1;
        else high = middle - 1;
    }
    System.out.println(size + " elementów: najwyżej " + (64 - Long.numberOfLeadingZeros(size)) + " kroków, tu " + steps
            + ", w drzewie po 200 gałęzi " + (int) Math.ceil(Math.log(size) / Math.log(200)) + " poziomy");
}`) },
    17: { prompt: 'Zmierz szukanie fragmentu w środku tekstu i zbuduj prosty własny spis słów, który to przyspieszy.', hint: 'Tabela slowa (slowo, produkt_id) z indeksem na słowie.', solution: P("CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(60)); INSERT INTO produkty SELECT x, CASE WHEN MOD(x, 500) = 0 THEN 'ciepły szal nr ' ELSE 'zwykły kubek nr ' END || x FROM SYSTEM_RANGE(1, 5000);\nCREATE TABLE slowa (slowo VARCHAR(30), produkt_id INT);", `try (Statement read = db.connection.createStatement(); ResultSet rows = read.executeQuery("SELECT id, nazwa FROM produkty");
     PreparedStatement insert = db.connection.prepareStatement("INSERT INTO slowa VALUES (?, ?)")) {
    while (rows.next()) for (String word : new HashSet<>(Arrays.asList(rows.getString("nazwa").toLowerCase().split(" ")))) {
        insert.setString(1, word);
        insert.setInt(2, rows.getInt("id"));
        insert.addBatch();
    }
    insert.executeBatch();
}
db.run("CREATE INDEX ix_slowo ON slowa (slowo)");
System.out.println("LIKE: " + scan(db, "SELECT id FROM produkty WHERE nazwa LIKE '%szal%'"));     // 5001
System.out.println("spis słów: " + scan(db, "SELECT produkt_id FROM slowa WHERE slowo = 'szal'")); // 11
// Tak działa indeks GIN i pełnotekstowe wyszukiwanie w PostgreSQL, tylko z odmianą słów.`, SCAN) },
    18: { prompt: 'Znajdź zbędne indeksy: takie, których kolumny są początkiem innego indeksu.', hint: 'Zbierz listy kolumn. (klient_id) jest początkiem (klient_id, dzien).', solution: P(duza + "\nCREATE INDEX ix_a ON zamowienia (klient_id); CREATE INDEX ix_b ON zamowienia (klient_id, dzien); CREATE INDEX ix_c ON zamowienia (dzien);", `Map<String, List<String>> indexes = new TreeMap<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT INDEX_NAME, COLUMN_NAME FROM INFORMATION_SCHEMA.INDEX_COLUMNS WHERE TABLE_NAME = 'ZAMOWIENIA' ORDER BY INDEX_NAME, ORDINAL_POSITION")) {
    while (rows.next()) indexes.computeIfAbsent(rows.getString(1), key -> new ArrayList<>()).add(rows.getString(2));
}
indexes.forEach((name, columns) -> indexes.forEach((other, longer) -> {
    if (!name.equals(other) && longer.size() > columns.size() && longer.subList(0, columns.size()).equals(columns)) System.out.println(name + " jest zbędny, wystarczy " + other); // IX_A jest zbędny, wystarczy IX_B
}));
// Uwaga: indeksu UNIQUE nie usuwaj, nawet gdy jest początkiem innego. Pilnuje danych.`) },
    19: { prompt: 'Zbadaj warunek z OR na dwóch kolumnach. Zamień go na UNION i porównaj liczbę przejrzanych wierszy.', hint: 'Każda część UNION może użyć swojego indeksu.', solution: P(duza + "\nCREATE INDEX ix_klient ON zamowienia (klient_id); CREATE INDEX ix_dzien ON zamowienia (dzien);", `String client = "SELECT nr FROM zamowienia WHERE klient_id = 7", day = "SELECT nr FROM zamowienia WHERE dzien = '2025-01-08'";
System.out.println("OR: " + scan(db, client + " OR dzien = '2025-01-08'")); // 20001
System.out.println("pierwsza część: " + scan(db, client) + ", druga: " + scan(db, day)); // razem około 50
db.show("SELECT COUNT(*) AS przez_or FROM zamowienia WHERE klient_id = 7 OR dzien = '2025-01-08'");
db.show("SELECT COUNT(*) AS przez_union FROM (" + client + " UNION " + day + ") t"); // tyle samo, UNION usuwa powtórki
// PostgreSQL sam połączy dwa indeksy (BitmapOr), więc tam najpierw sprawdź plan.`, SCAN) },
    20: { prompt: 'Sprawdź, czy w planie złączenia druga tabela jest czytana przez indeks. Porównaj przed i po.', hint: 'W EXPLAIN ANALYZE jest scanCount dla każdej tabeli.', solution: P("CREATE TABLE klienci (id INT PRIMARY KEY, miasto VARCHAR(20)); INSERT INTO klienci SELECT x, CASE WHEN x <= 3 THEN 'Opole' ELSE 'inne' END FROM SYSTEM_RANGE(1, 1000);\nCREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 1000) + 1 AS klient_id FROM SYSTEM_RANGE(1, 10000);", `String sql = "SELECT z.nr FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id WHERE k.miasto = 'Opole'";
System.out.println(counts(db, sql)); // [1001, 30003]: zamówienia czytane trzy razy w całości
db.run("CREATE INDEX ix_klient ON zamowienia (klient_id)");
System.out.println(counts(db, sql)); // [1001, 33]`, `static List<Integer> counts(Db db, String sql) throws SQLException {
    List<Integer> result = new ArrayList<>();
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("EXPLAIN ANALYZE " + sql)) {
        rows.next();
        Matcher matcher = Pattern.compile("scanCount: (\\\\d+)").matcher(rows.getString(1));
        while (matcher.find()) result.add(Integer.parseInt(matcher.group(1)));
    }
    return result;
}

`) },
    21: { prompt: 'Dobierz indeksy do trzech najczęstszych pytań sklepu. Załóż najmniej, jak się da, i pokaż plan każdego.', hint: 'Zamówienia klienta od daty, logowanie po e-mailu, nowe zamówienia. Jeden indeks może obsłużyć kilka pytań.', solution: P(duza + "\nCREATE TABLE osoby (id INT PRIMARY KEY, email VARCHAR(30) UNIQUE); INSERT INTO osoby SELECT x, 'o' || x || '@x.pl' FROM SYSTEM_RANGE(1, 5000);", `List<String> questions = List.of(
        "SELECT * FROM zamowienia WHERE klient_id = 7 AND dzien >= '2026-01-01'",
        "SELECT * FROM osoby WHERE email = 'o77@x.pl'", // UNIQUE już ma indeks
        "SELECT * FROM zamowienia WHERE stan = 'nowe' AND dzien >= '2026-08-01'");
for (String question : questions) System.out.println("przed: " + scan(db, question));
db.run("CREATE INDEX ix_klient_dzien ON zamowienia (klient_id, dzien); CREATE INDEX ix_stan_dzien ON zamowienia (stan, dzien)");
for (String question : questions) System.out.println("po: " + scan(db, question)); // dwa nowe indeksy wystarczą`, SCAN) },
    22: { prompt: 'Zrób import na dwa sposoby: z indeksami od początku i z indeksem założonym po wczytaniu.', hint: 'Budowanie gotowego spisu raz bywa tańsze niż poprawianie go przy każdym wierszu.', solution: P('', `for (int round = 0; round < 2; round++) {
    for (boolean before : new boolean[]{true, false}) {
        db.run("DROP TABLE IF EXISTS t; CREATE TABLE t (klucz VARCHAR(40), liczba INT)");
        String index = "CREATE INDEX ix_t ON t (klucz)";
        long start = System.nanoTime();
        if (before) db.run(index);
        db.run("INSERT INTO t SELECT CAST(RANDOM_UUID() AS VARCHAR), x FROM SYSTEM_RANGE(1, 60000)"); // losowe klucze, jak w prawdziwym imporcie
        if (!before) db.run(index);
        if (round == 1) System.out.println((before ? "indeks przed: " : "indeks po: ") + (System.nanoTime() - start) / 1_000_000 + " ms");
    }
}
// Różnica zależy od bazy i rozmiaru. Indeksów UNIQUE lepiej nie zdejmować: bez nich wejdą powtórki.`) },
    23: { prompt: 'Zaprojektuj szukanie z opcjonalnymi filtrami i sprawdź, przy jakich zestawach pomaga indeks (klient_id, stan, dzien).', hint: 'Brak pierwszej kolumny w warunku wyłącza szukanie od góry spisu.', solution: P(duza + "\nCREATE INDEX ix_trzy ON zamowienia (klient_id, stan, dzien);", `for (String condition : List.of("klient_id = 7", "klient_id = 7 AND stan = 'wyslane'", "klient_id = 7 AND dzien = '2025-01-08'", "stan = 'nowe'", "stan = 'nowe' AND dzien = '2025-01-08'")) {
    System.out.println(condition + " -> " + scan(db, "SELECT * FROM zamowienia WHERE " + condition));
}`, SCAN) },
    24: { prompt: 'Sprawdź, które zapytanie z listy czyta za dużo. Napisz strażnika, który zgłosi pełne przejrzenie dużej tabeli.', hint: 'Porównaj liczbę przejrzanych wierszy z progiem. Taki test uruchamiaj na większych danych.', solution: P(duza + "\nCREATE INDEX ix_klient ON zamowienia (klient_id);", `Map<String, String> queries = new LinkedHashMap<>();
queries.put("zamówienia klienta", "SELECT * FROM zamowienia WHERE klient_id = 7");
queries.put("szczegóły", "SELECT * FROM zamowienia WHERE nr = 7");
queries.put("raport dnia", "SELECT * FROM zamowienia WHERE dzien = '2025-05-01'");
for (var query : queries.entrySet()) {
    String plan = scan(db, query.getValue());
    int scanned = Integer.parseInt(plan.substring(plan.lastIndexOf(' ') + 1));
    System.out.println((scanned > 1000 ? "ZA DUŻO " : "dobrze  ") + query.getKey() + ": " + plan);
}`, SCAN) },
    25: { prompt: 'Zapewnij, że klient ma najwyżej jeden aktywny koszyk, a zamkniętych dowolnie wiele.', hint: 'H2: kolumna wyliczana z NULL dla zamkniętych i UNIQUE. PostgreSQL: indeks z WHERE.', solution: P("CREATE TABLE koszyki (id INT PRIMARY KEY, klient_id INT NOT NULL, aktywny BOOLEAN NOT NULL,\n    klucz INT GENERATED ALWAYS AS (CASE WHEN aktywny THEN klient_id END));\nCREATE UNIQUE INDEX uq_aktywny ON koszyki (klucz);", `System.out.println("zamknięty: " + db.attempt("INSERT INTO koszyki (id, klient_id, aktywny) VALUES (1, 7, FALSE)"));
System.out.println("drugi zamknięty: " + db.attempt("INSERT INTO koszyki (id, klient_id, aktywny) VALUES (2, 7, FALSE)"));
System.out.println("aktywny: " + db.attempt("INSERT INTO koszyki (id, klient_id, aktywny) VALUES (3, 7, TRUE)"));
System.out.println("drugi aktywny: " + db.attempt("INSERT INTO koszyki (id, klient_id, aktywny) VALUES (4, 7, TRUE)")); // 23505
// PostgreSQL: CREATE UNIQUE INDEX uq_aktywny ON koszyki (klient_id) WHERE aktywny`) },
    26: { prompt: 'Zmierz losowe i rosnące klucze główne: wstaw 50 000 wierszy z UUID i z numerem.', hint: 'Rosnący numer trafia zawsze na koniec spisu, a losowy w dowolne miejsce.', solution: P('', `for (int round = 0; round < 2; round++) {
    for (boolean random : new boolean[]{true, false}) {
        db.run("DROP TABLE IF EXISTS t; CREATE TABLE t (id " + (random ? "UUID" : "BIGINT") + " PRIMARY KEY, dane VARCHAR(20))");
        long start = System.nanoTime();
        try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO t VALUES (?, 'x')")) {
            for (int i = 1; i <= 50_000; i++) {
                insert.setObject(1, random ? UUID.randomUUID() : (Object) (long) i);
                insert.addBatch();
                if (i % 1000 == 0) insert.executeBatch();
            }
        }
        if (round == 1) System.out.println((random ? "UUID losowe: " : "numer: ") + (System.nanoTime() - start) / 1_000_000 + " ms");
    }
}
// Na dysku różnica rośnie, bo losowe miejsca nie mieszczą się w pamięci. Pomaga UUID w wersji 7, z czasem na początku.`) },
    27: { prompt: 'Zmierz selektywność kolumn: ile różnych wartości przypada na liczbę wierszy. Która nadaje się na indeks?', hint: 'COUNT(DISTINCT kolumna) / COUNT(*). Bliżej 1 znaczy lepiej.', solution: P(duza, `for (String column : List.of("nr", "klient_id", "dzien", "kwota", "stan")) {
    db.show("SELECT '" + column + "' AS kolumna, COUNT(DISTINCT " + column + ") AS roznych, COUNT(*) / COUNT(DISTINCT " + column + ") AS wierszy_na_wartosc FROM zamowienia"); // 1, 20, 28, 222, 10000
}
// Średnia nie mówi wszystkiego: „nowe” to 200 wierszy, a „wyslane” 19 800.`) },
    28: { prompt: 'Usuń nieużywany indeks bezpiecznie: zapisz jego definicję, usuń, zmierz ważne pytania i w razie potrzeby przywróć.', hint: 'Porównaj liczbę przejrzanych wierszy przed i po.', solution: P(duza + "\nCREATE INDEX ix_klient ON zamowienia (klient_id); CREATE INDEX ix_kwota ON zamowienia (kwota);", `String important = "SELECT * FROM zamowienia WHERE klient_id = 7";
Map<String, String> definitions = Map.of("ix_kwota", "CREATE INDEX ix_kwota ON zamowienia (kwota)", "ix_klient", "CREATE INDEX ix_klient ON zamowienia (klient_id)");
for (String name : new TreeSet<>(definitions.keySet())) {
    String before = scan(db, important);
    db.run("DROP INDEX " + name);
    String after = scan(db, important);
    boolean needed = !before.equals(after);
    if (needed) db.run(definitions.get(name));
    System.out.println(name + ": " + (needed ? "potrzebny, przywrócony" : "można usunąć"));
}
System.out.println(scan(db, important)); // nadal przez IX_KLIENT`, SCAN) },
    29: { prompt: 'Sprawdź listę „10 ostatnich zamówień klienta”: jaki indeks obsłuży filtr i sortowanie naraz?', hint: 'Kolumna z = pierwsza, sortowana druga. Porównaj z indeksem na samej dacie.', solution: P(duza, `String sql = "SELECT nr, dzien FROM zamowienia WHERE klient_id = 7 ORDER BY klient_id, dzien, nr LIMIT 10";
System.out.println("bez indeksu: " + scan(db, sql)); // 20001
db.run("CREATE INDEX ix_klient ON zamowienia (klient_id)");
System.out.println("sam klient: " + scan(db, sql));  // 21, potem sortowanie
db.run("CREATE INDEX ix_klient_dzien_nr ON zamowienia (klient_id, dzien, nr); DROP INDEX ix_klient");
System.out.println("klient, dzień, numer: " + scan(db, sql)); // 10: wiersze leżą już w kolejności
db.show(sql);`, SCAN) },
    30: { prompt: 'Przeprowadź całą diagnozę wolnej strony: zmierz, zobacz plan, załóż indeks, potwierdź wynik i zapisz krótki raport.', hint: 'Wynik zapytania przed i po musi być ten sam.', solution: P(duza + "\nSET OPTIMIZE_REUSE_RESULTS 0;", `String sql = "SELECT nr, kwota FROM zamowienia WHERE stan = 'nowe' AND dzien >= '2026-01-01' ORDER BY nr";
Check before = check(db, sql);
db.run("CREATE INDEX ix_stan_dzien ON zamowienia (stan, dzien)");
Check after = check(db, sql);
if (!before.rows().equals(after.rows())) throw new IllegalStateException("Indeks nie może zmienić wyniku");
System.out.println("przed: " + before.plan() + ", " + before.micros() + " µs");
System.out.println("po:    " + after.plan() + ", " + after.micros() + " µs");
System.out.println("wierszy wyniku: " + after.rows().size() + ", koszt: jeden spis więcej do poprawiania przy zapisie");`, SCAN + `record Check(String plan, long micros, List<Integer> rows) { }

static Check check(Db db, String sql) throws SQLException {
    long best = Long.MAX_VALUE;
    List<Integer> result = List.of();
    for (int i = 0; i < 10; i++) {
        long start = System.nanoTime();
        List<Integer> numbers = new ArrayList<>();
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
            while (rows.next()) numbers.add(rows.getInt("nr"));
        }
        best = Math.min(best, System.nanoTime() - start);
        result = numbers;
    }
    return new Check(scan(db, sql), best / 1000, result);
}

`) },
  },
  quiz: {
    1: Q('D', 'Czym jest indeks w bazie?', ['Numerem wiersza w tabeli', 'Kopią zapasową tabeli', 'Listą nazw kolumn', 'Posortowanym spisem wartości z adresami wierszy'], 'Baza szuka w spisie, a potem czyta tylko wskazane wiersze.'),
    2: Q('D', 'Do czego podobny jest indeks?', ['Do okładki książki', 'Do numerów stron', 'Do streszczenia rozdziału', 'Do skorowidza na końcu książki'], 'Znajdujesz słowo alfabetycznie i od razu znasz stronę, zamiast czytać całość.'),
    3: Q('A', 'Brak indeksu na kolumnie z WHERE. Co robi baza?', ['Sprawdza każdy wiersz tabeli', 'Zgłasza błąd', 'Zakłada indeks sama', 'Czyta tylko pierwszą połowę tabeli'], 'To pełne przejrzenie: tableScan w H2, Seq Scan w PostgreSQL.'),
    4: Q('B', 'Jak zobaczyć, czy zapytanie używa indeksu?', ['SHOW INDEX', 'EXPLAIN', 'SELECT INDEX', 'Zmierzyć długość tekstu zapytania'], 'EXPLAIN pokazuje plan, a EXPLAIN ANALYZE dodatkowo wykonuje zapytanie i podaje prawdziwe liczby.'),
    5: Q('B', 'Co przyspiesza dobrze dobrany indeks?', ['Każde polecenie', 'WHERE, JOIN i ORDER BY na jego kolumnach', 'Tylko INSERT', 'Połączenie aplikacji z bazą danych'], 'We wszystkich trzech przydaje się to, że wartości są już ułożone.'),
    6: Q('D', 'Jaka jest cena indeksu?', ['Żadna', 'Wolniejsze SELECT', 'Utrata kolejności wierszy', 'Miejsce i wolniejszy zapis'], 'Każdy INSERT i DELETE musi poprawić także spis, a UPDATE zwykle wtedy, gdy zmienia jego kolumnę.'),
    7: Q('D', 'Czy klucz główny ma indeks?', ['Nie', 'Tylko gdy jest liczbą', 'Tylko w MySQL', 'Tak, powstaje razem z nim'], 'Bez niego sprawdzenie „czy taki numer już jest?” wymagałoby czytania całej tabeli.'),
    8: Q('C', 'Co jeszcze robi UNIQUE INDEX poza szukaniem?', ['Sortuje tabelę', 'Usuwa istniejące powtórki', 'Nie pozwala dodać powtórki', 'Zamienia wielkie litery na małe'], 'Baza i tak znajduje miejsce na nową wartość, więc od razu widzi, że jest zajęte.'),
    9: Q('C', 'Czym jest indeks na (klient_id, dzien)?', ['Dwoma osobnymi indeksami', 'Indeksem na sumie kolumn', 'Jednym spisem ułożonym po kliencie, a potem po dniu', 'Spisem ułożonym po dniu, a potem po kliencie'], 'Jak książka telefoniczna: nazwisko, a w obrębie nazwiska imię.'),
    10: Q('C', 'Czy kolejność kolumn w indeksie ma znaczenie?', ['Nie', 'Tylko przy sortowaniu', 'Tak, szukanie zaczyna się od pierwszej', 'Tak, pierwsza musi być liczbą całkowitą'], 'Indeks (klient_id, dzien) słabo pomoże w pytaniu o sam dzień.'),
    11: S('B', 'Po dodaniu indeksu. Co zwróci zapytanie?', ['Nic', '1', '1, 2', 'olek@x.pl'], 'Indeks zmienia drogę do danych, a nie wynik. Dlatego można go dodać bez zmian w kodzie aplikacji.', "SELECT id FROM osoby WHERE email = 'ala@x.pl'", [os], { przed: 'CREATE INDEX ix_email ON osoby (email);' }),
    12: B('C', 'Czemu ostatnie polecenie się nie uda?', ['Brakuje klucza głównego', 'Tabela ma tylko dwa wiersze', 'W kolumnie są już powtórki', 'Indeks trzeba założyć przed dodaniem danych'], 'Najpierw znajdź je przez GROUP BY … HAVING COUNT(*) > 1.', "CREATE TABLE osoby (id INT, email VARCHAR(30));\nINSERT INTO osoby VALUES (1, 'ala@x.pl'), (2, 'ala@x.pl');\nCREATE UNIQUE INDEX uq_email ON osoby (email)"),
    13: S('C', 'UNIQUE INDEX i dwa puste adresy. Ile będzie wierszy?', ['2', '3', '4', '0'], 'NULL nie równa się NULL, więc pustych może być wiele. Tak działa też PostgreSQL.', 'SELECT COUNT(*) FROM osoby', [os], { przed: 'CREATE UNIQUE INDEX uq_email ON osoby (email);' }),
    14: B('D', 'Czemu ostatnie polecenie się nie uda?', ['Uczeń 1 nie istnieje', 'Kurs 1 ma już ucznia', 'Indeks przyjmuje jedną kolumnę', 'Taka para uczeń–kurs już jest'], 'UNIQUE na dwóch kolumnach zakazuje powtórzenia pary. Sam uczeń może się powtarzać.', 'CREATE TABLE zapisy (uczen INT, kurs INT);\nCREATE UNIQUE INDEX uq_para ON zapisy (uczen, kurs);\nINSERT INTO zapisy VALUES (1, 1), (1, 2);\nINSERT INTO zapisy VALUES (1, 1)'),
    15: S('B', 'Indeks usunięto. Co zwróci zapytanie?', ['Nic', '2', '1', '2, 3'], 'DROP INDEX kasuje spis, a nie dane. Baza przejrzy tabelę.', "SELECT id FROM osoby WHERE email = 'olek@x.pl'", [os], { przed: 'CREATE INDEX ix_email ON osoby (email);\nDROP INDEX ix_email;' }),
    16: B('C', 'Czemu ostatnie polecenie się nie uda?', ['Tabela jest pusta', 'Kolumna b nie istnieje', 'Ta nazwa indeksu jest zajęta', 'Tabela może mieć tylko jeden indeks'], 'Nadawaj nazwy z tabelą i kolumną, np. ix_t_b.', 'CREATE TABLE t (a INT, b INT);\nCREATE INDEX ix_t ON t (a);\nCREATE INDEX ix_t ON t (b)'),
    17: S('D', 'Następna strona po numerze 3. Co zwróci zapytanie?', ['3, 4', '5, 6', '1, 2', '4, 5'], 'Z indeksem baza skacze od razu za numer 3 i czyta dwa wiersze.', 'SELECT nr FROM t WHERE nr > 3 ORDER BY nr LIMIT 2', [tab('t', 'nr INT', [[1], [2], [3], [4], [5], [6]])]),
    18: S('A', 'Kolumna wyliczana z małymi literami. Co zwróci zapytanie?', ['1', 'Nic', '0', '2'], 'Szukasz po zapisanych małych literach, więc indeks na email_maly pomoże.', "SELECT id FROM osoby WHERE email_maly = 'ala@x.pl'", [], { przed: "CREATE TABLE osoby (id INT, email VARCHAR(30),\n    email_maly VARCHAR(30) GENERATED ALWAYS AS (LOWER(email)));\nINSERT INTO osoby (id, email) VALUES (1, 'Ala@X.pl'), (2, 'olek@x.pl');" }),
    19: Q('A', 'Indeks na email. Który warunek NIE skorzysta z niego dobrze?', ["LOWER(email) = 'ala@x.pl'", "email = 'ala@x.pl'", "email LIKE 'ala%'", "email IN ('ala@x.pl', 'olek@x.pl')"], 'Spis ułożono według email, a nie według LOWER(email).'),
    20: Q('B', 'Czemu LIKE \'%kot\' jest wolne mimo indeksu?', ['LIKE nigdy nie używa indeksu', 'Nie znasz początku słowa', 'Procent to znak specjalny', 'Indeks nie działa na tekstach'], 'Spis jest alfabetyczny. „kot%” wskazuje jedno miejsce, a „%kot” żadnego.'),
    21: Q('B', 'Jak poprawić WHERE YEAR(dzien) = 2026?', ['Dodać DISTINCT', "dzien >= '2026-01-01' AND dzien < '2027-01-01'", "dzien LIKE '2026%'", 'YEAR(dzien) BETWEEN 2026 AND 2026'], 'Kolumna stoi sama, więc baza znajdzie początek i koniec przedziału w spisie.'),
    22: Q('B', 'Indeks (klient_id, dzien). Które pytanie obsłuży najlepiej?', ['Zamówienia z 1 maja', 'Zamówienia klienta 7 z maja', 'Zamówienia powyżej 100 zł', 'Zamówienia z maja wszystkich klientów'], 'Najpierw trafia w klienta, a w jego wpisach w przedział dat.'),
    23: Q('D', 'Pytanie: klient = 7 i dzień od 1 maja. Jaki indeks?', ['(dzien)', '(dzien, klient_id)', '(kwota, klient_id)', '(klient_id, dzien)'], 'Najpierw równość, potem przedział. Odwrotnie klient 7 byłby rozrzucony po wszystkich dniach.'),
    24: Q('A', 'Masz indeksy (a) i (a, b). Który jest zwykle zbędny?', ['(a)', '(a, b)', 'Żaden', 'Oba, gdy tabela ma klucz główny'], 'Spis po parze jest też ułożony po a. Wyjątek: indeks (a) z UNIQUE pilnuje danych.'),
    25: Q('A', 'Tabela ma 200 wierszy, a baza ignoruje indeks. Czemu?', ['Przeczytanie całości jest tańsze', 'Indeks jest zepsuty', 'Indeks działa od miliona', 'Baza nie zauważyła jeszcze indeksu'], 'Mała tabela mieści się w kilku blokach. Dlatego testuj na dużych danych.'),
    26: Q('A', 'Warunek pasuje do 80% wierszy. Co zwykle zrobi baza?', ['Przejrzy całą tabelę', 'Użyje indeksu', 'Zgłosi ostrzeżenie', 'Podzieli zapytanie na cztery części'], 'Skakanie ze spisu do prawie każdego wiersza kosztuje więcej niż czytanie po kolei.'),
    27: Q('D', 'Która kolumna najlepiej nadaje się na indeks do szukania?', ['Płeć', 'Czy aktywny', 'Kraj, gdy 95% jest z Polski', 'Adres e-mail'], 'Jedna wartość wskazuje jeden wiersz. To wysoka selektywność.'),
    28: Q('B', 'Zamówień „nowych” jest 1%, a aplikacja pyta tylko o nie. Najmniejszy indeks w PostgreSQL?', ['Na wszystkich kolumnach', "Z warunkiem WHERE stan = 'nowe'", 'Na kluczu głównym', 'Osobny na każdy możliwy stan zamówienia'], 'Indeks częściowy trzyma tylko te wiersze, więc jest mały i tani w zapisie.'),
    29: Q('B', 'Czy klucz obcy ma automatycznie indeks w PostgreSQL?', ['Tak', 'Nie, trzeba go założyć', 'Tylko z CASCADE', 'Tak, ale dopiero przy pierwszym JOIN'], 'MySQL zakłada go sam. Bez niego wolne są złączenia i usuwanie rodzica.'),
    30: Q('D', 'Usuwanie jednego klienta trwa 4 sekundy. Czego szukasz?', ['Braku klucza głównego', 'Za długiej nazwy', 'Zbyt wielu kolumn w tabeli klientów', 'Kluczy obcych bez indeksu'], 'Baza musi sprawdzić, czy ktoś wskazuje na klienta, i czyta całe tabele dzieci.'),
    31: Q('D', 'W planie jest „Seq Scan … Rows Removed by Filter: 999 997”. Co to mówi?', ['Usunięto dane', 'Zapytanie jest błędne', 'Indeks działa świetnie', 'Przeczytano milion wierszy, by znaleźć trzy'], 'Filtr odrzucił prawie wszystko dopiero po odczytaniu. To klasyczny kandydat na indeks.'),
    32: Q('A', 'Czym różni się EXPLAIN od EXPLAIN ANALYZE?', ['ANALYZE naprawdę wykonuje zapytanie', 'ANALYZE zakłada indeks', 'EXPLAIN jest dokładniejszy', 'EXPLAIN działa tylko dla SELECT bez JOIN'], 'Dlatego EXPLAIN ANALYZE DELETE… usunie wiersze. Otocz je transakcją i wycofaj.'),
    33: Q('A', 'Plan przewiduje 10 wierszy, a jest 200 000. Co zrobić najpierw?', ['Odświeżyć statystyki: ANALYZE', 'Dodać DISTINCT', 'Zmienić typ kolumny', 'Usunąć wszystkie indeksy z tabeli'], 'Na błędnej prognozie baza wybiera złą drogę, np. złączenie w pętli.'),
    34: Q('A', 'Co to jest Index Only Scan?', ['Wszystkie potrzebne kolumny są w indeksie', 'Tabela ma jeden indeks', 'Indeks bez tabeli', 'Zapytanie, które sprawdza tylko poprawność'], 'Baza nie musi zaglądać do tabeli. W PostgreSQL pomaga w tym INCLUDE.'),
    35: Q('A', 'Indeks (klient_id) INCLUDE (kwota). Co daje kwota?', ['Można ją odczytać bez sięgania do tabeli', 'Szukanie po kwocie', 'Sortowanie po kwocie', 'Zakaz dwóch zamówień o tej samej kwocie'], 'Kolumna jest tylko dołączona, spis nie jest po niej ułożony.'),
    36: Q('B', 'Co znaczy Bitmap Heap Scan w PostgreSQL?', ['Błąd indeksu', 'Zebranie adresów z indeksu i czytanie tabeli po kolei', 'Czytanie obrazków', 'Pełne przejrzenie tabeli bez użycia indeksu'], 'Dobre, gdy pasuje sporo wierszy, ale nie większość.'),
    37: Q('C', 'Lista: 10 ostatnich zamówień klienta. Jaki indeks?', ['(dzien)', '(kwota)', '(klient_id, dzien)', '(dzien, kwota, klient_id)'], 'Wpisy klienta leżą już ułożone po dacie, więc wystarczy przeczytać dziesięć z końca.'),
    38: Q('B', 'ORDER BY z LIMIT 20, bez indeksu na sortowanej kolumnie. Ile wierszy przeczyta baza?', ['20', 'Wszystkie', '21', 'Tyle, ile zmieści się na ekranie'], 'Najmniejszy może być ostatni. Z indeksem wystarczy pierwszych 20 wpisów.'),
    39: Q('D', 'Czemu OFFSET 100000 jest wolne nawet z indeksem?', ['Indeks nie sortuje', 'OFFSET blokuje tabelę', 'LIMIT go wyłącza', 'Baza przechodzi przez 100 000 pominiętych'], 'Lepiej zapamiętać ostatni numer: WHERE nr > ? ORDER BY nr LIMIT 20.'),
    40: S('A', 'Numer jest tekstem, a w warunku stoi liczba. Co zwróci H2?', ['2', '1', '3', '0'], 'H2 zamienia każdy tekst na liczbę, więc 007 też pasuje, a indeks na tekście nie skróci szukania. PostgreSQL odmówi takiego porównania.', 'SELECT COUNT(*) FROM paczki WHERE numer = 7', [tab('paczki', 'numer VARCHAR(10)', [['7'], ['007'], ['70']])]),
    41: Q('D', 'Dziesięć indeksów na tabeli z logami, do której piszesz bez przerwy. Skutek?', ['Szybszy zapis', 'Brak różnicy', 'Mniejsza tabela', 'Wolny zapis i dużo miejsca'], 'Jeden wiersz to wpis do tabeli i do dziesięciu spisów.'),
    42: Q('C', 'Jak znaleźć nieużywane indeksy w PostgreSQL?', ['EXPLAIN', 'Po nazwie', 'pg_stat_user_indexes, idx_scan = 0', 'Usuwać po jednym i czekać na skargi'], 'Sprawdź też kopie do odczytu i raporty raz w miesiącu. UNIQUE zostaw.'),
    43: Q('B', 'Nowy indeks na dużej, używanej tabeli PostgreSQL. Jak nie zablokować zapisu?', ['CREATE INDEX w dzień', 'CREATE INDEX CONCURRENTLY', 'Usunąć tabelę', 'Podzielić CREATE INDEX na dwie transakcje'], 'Trwa dłużej, ale zapisy działają. Nie może stać w transakcji, więc daj mu osobną migrację.'),
    44: Q('C', 'CREATE INDEX CONCURRENTLY przerwano. Co sprawdzić?', ['Nic', 'Czy tabela istnieje', 'Czy został indeks oznaczony INVALID', 'Czy dane w tabeli są posortowane'], 'Zajmuje miejsce i spowalnia zapis, a nie pomaga. Usuń go i załóż ponownie.'),
    45: Q('B', 'Ile poziomów ma zwykle drzewo indeksu dla miliona wierszy?', ['Milion', '3–4', '20', 'Tyle, ile kolumn ma tabela'], 'Każdy węzeł ma setki gałęzi, więc drzewo jest bardzo płaskie.'),
    46: Q('A', 'Tabela rośnie dziesięć razy. O ile dłużej szuka się po indeksie jednej wartości?', ['Prawie wcale', 'Dziesięć razy', 'Sto razy', 'Dwa razy na każdą kolumnę w tabeli'], 'Najwyżej dochodzi jeden poziom drzewa. Pełne przejrzenie zwolni dziesięciokrotnie.'),
    47: Q('D', 'Do czego służy indeks GIN w PostgreSQL?', ['Do liczb', 'Do kluczy głównych', 'Do dat', 'Do szukania słów, tablic i pól JSONB'], 'Dla każdego słowa trzyma listę wierszy, w których ono występuje.'),
    48: Q('C', 'Szukanie fragmentu „%szal%” na dużej tabeli. Co pomoże w PostgreSQL?', ['Zwykły indeks', 'Większy LIMIT', 'Rozszerzenie pg_trgm i indeks GIN', 'Zamiana LIKE na znak równości z procentem'], 'Teksty dzielone są na trójki liter, więc środek słowa też da się znaleźć.'),
    49: Q('D', 'Losowe UUID jako klucz główny. Co cierpi przy dużej tabeli?', ['Unikalność', 'Czytelność SQL', 'Liczba kolumn', 'Zapis, bo wpisy trafiają w losowe miejsca'], 'UUID w wersji 7 zaczyna się od czasu, więc nowe wpisy trafiają na koniec.'),
    50: Q('D', 'MySQL InnoDB: tabela jest ułożona według…', ['Kolejności dodania', 'Ostatniego indeksu', 'Pierwszej kolumny tekstowej', 'Klucza głównego'], 'Pozostałe indeksy zawierają klucz główny, dlatego powinien być krótki.'),
    51: Q('C', 'Czy indeks może zmienić wynik zapytania z ORDER BY i jednoznaczną kolejnością?', ['Tak', 'Tak, w PostgreSQL', 'Nie, zmienia tylko szybkość', 'Tak, bo dodaje wiersze z NULL'], 'Bez ORDER BY po dodaniu indeksu może się zmienić kolejność wierszy, i to wychodzi na jaw jako „błąd”.'),
    52: Q('B', 'Warunek: klient_id = 7 OR dzien = \'2026-05-01\'. Jaki problem?', ['OR jest zabronione', 'Jeden indeks nie obejmie obu części', 'Daty nie można indeksować', 'Baza zawsze wykona tylko pierwszą część'], 'PostgreSQL potrafi połączyć dwa indeksy. Gdzie indziej pomaga UNION.'),
    53: S('B', 'Indeks na email i szukanie pustych. Co zwróci zapytanie?', ['Nic', '3, 4', '1, 2', '1, 2, 3, 4'], 'W H2 i PostgreSQL puste wartości też są w spisie, więc indeks może tu pomóc. Oracle w zwykłym indeksie na jednej kolumnie pomija wiersze z samym NULL.', 'SELECT id FROM osoby WHERE email IS NULL ORDER BY id', [os], { przed: 'CREATE INDEX ix_email ON osoby (email);' }),
    54: Q('C', 'Warunek kolumna <> \'x\'. Czemu indeks rzadko pomaga?', ['<> to błąd', 'Indeks nie zna x', 'Pasuje prawie wszystko', 'Trzeba by użyć znaku !='], 'Chcesz wszystkiego poza jednym kawałkiem spisu, więc i tak czytasz prawie całość.'),
    55: S('A', 'Co zwróci zapytanie, które z indeksem czyta tylko dwa wpisy?', ['3 40', '40 3', '12 7', '3 7'], 'Spis jest posortowany: najmniejszy stoi pierwszy, a największy ostatni. Reszty nie trzeba czytać.', 'SELECT MIN(nr), MAX(nr) FROM t', [tab('t', 'nr INT', [[12], [3], [40], [7]])], { przed: 'CREATE INDEX ix_t_nr ON t (nr);' }),
    56: Q('A', 'Liczenie COUNT(*) całej tabeli w PostgreSQL. Czy indeks sprawi, że będzie natychmiast?', ['Nie, trzeba sprawdzić wszystkie wiersze', 'Tak', 'Tak, z UNIQUE', 'Tak, bo indeks przechowuje liczbę wierszy'], 'Może czytać mniejszy indeks zamiast tabeli, ale nadal cały. Do przybliżenia jest pg_class.reltuples.'),
    57: Q('C', 'Zapytanie z Hibernate jest wolne. Skąd wziąć SQL do EXPLAIN?', ['Z nazwy metody', 'Z klasy encji', 'Z logu SQL z wartościami parametrów', 'Z adnotacji @Transactional'], 'Plan może zależeć od wartości: „nowe” to 1% wierszy, a „wyslane” 99%.'),
    58: Q('C', 'Jak w JPA zapisać, że tabela ma mieć indeks?', ['@Id', '@Column(index = true)', '@Table(indexes = @Index(columnList = "klient_id"))', 'Nazwać pole tak samo jak indeks w bazie'], 'Działa tylko przy tworzeniu schematu przez Hibernate. Na produkcji zapisz indeks w migracji.'),
    59: Q('B', 'Wolne zapytania na produkcji. Gdzie je znaleźć w PostgreSQL?', ['W pg_indexes', 'W pg_stat_statements', 'W pom.xml', 'W tabeli flyway_schema_history'], 'Sortuj po łącznym czasie: 5 ms wykonywane milion razy kosztuje więcej niż jedna wolna minuta.'),
    60: Q('C', 'Na Twoim komputerze szybko, na produkcji wolno. Co jest najczęściej inne?', ['Wersja SQL', 'Nazwy kolumn', 'Liczba wierszy', 'Kolejność kolumn w SELECT'], 'Wygeneruj w testach sto tysięcy wierszy, a problem zobaczysz przed wdrożeniem.'),
    61: Q('D', 'Dodano indeks, a plan się nie zmienił. Pierwsze sprawdzenie?', ['Restart bazy', 'Drugi taki sam indeks', 'Zmiana nazwy', 'Czy kolumna stoi sama i ma ten sam typ'], 'Potem: czy tabela jest duża, ile wierszy pasuje i czy statystyki są świeże.'),
    62: Q('A', 'Indeks nie pomógł w niczym. Co z nim zrobić?', ['Usunąć', 'Zostawić na przyszłość', 'Dodać UNIQUE', 'Przenieść do innej tabeli'], 'Bezużyteczny indeks nadal spowalnia każdy zapis.'),
    63: Q('D', 'Import 10 mln wierszy do nowej, pustej tabeli. Kiedy założyć zwykłe indeksy?', ['Przed importem', 'W połowie', 'Nigdy', 'Po imporcie'], 'Zbudowanie spisu raz, z posortowanych danych, jest tańsze niż 10 mln poprawek.'),
    64: Q('A', 'Czemu nie zdejmować UNIQUE na czas importu?', ['Wejdą powtórki i nie da się go założyć', 'Import się zatrzyma', 'Znikną dane', 'Baza sama usunie wtedy klucz główny'], 'Albo wczytaj do tabeli pomocniczej, oczyść i dopiero przenieś.'),
    65: Q('A', 'UPDATE zmienia kolumnę, której nie ma w żadnym indeksie. Co ze spisami w PostgreSQL?', ['Często nie trzeba ich ruszać', 'Zawsze wszystkie', 'Znikają', 'Trzeba je potem założyć od nowa'], 'To aktualizacja HOT. Jeden zbędny indeks na często zmienianej kolumnie potrafi ją wyłączyć.'),
    66: Q('D', 'Kolumna ostatnio_widziany zmienia się co minutę dla każdej osoby. Indeks na niej?', ['Tak, zawsze', 'Tak, UNIQUE', 'Tak, razem z imieniem', 'Tylko gdy bardzo potrzebny, bo zapis zdrożeje'], 'Zmiana wartości przenosi wpis w inne miejsce spisu.'),
    67: Q('B', 'Czym różni się indeks HASH od zwykłego B-tree?', ['Sortuje szybciej', 'Znajduje tylko dokładną wartość', 'Działa na wielu kolumnach', 'Lepiej obsługuje przedziały dat'], 'Nie pomoże w <, BETWEEN ani ORDER BY. Zwykły indeks prawie zawsze wystarcza.'),
    68: Q('B', 'Tabela pomiarów rośnie datami i ma miliard wierszy. Bardzo mały indeks na datę?', ['UNIQUE', 'BRIN', 'HASH', 'GIN z rozszerzeniem pg_trgm'], 'Pamięta tylko najmniejszą i największą datę w grupie bloków. Działa, gdy dane leżą w kolejności dat.'),
    69: Q('B', 'Lista z filtrem po kliencie, stanie i dacie, ale filtry są opcjonalne. Jaki plan na indeksy?', ['Po jednym na każdy zestaw', 'Pod najczęstsze zestawy z logów', 'Jeden na wszystkich kolumnach', 'Żadnych, bo filtry są opcjonalne'], 'Trzy filtry to osiem zestawów. Zwykle dwa indeksy obsłużą prawie cały ruch.'),
    70: Q('A', 'Indeks (klient_id, stan, dzien), a w warunku klient_id i dzien. Co zrobi baza?', ['Trafi w klienta, a dzień sprawdzi wpis po wpisie', 'Nie użyje indeksu', 'Zgłosi błąd', 'Pominie warunek na dzień'], 'Brak środkowej kolumny przerywa zawężanie. Nadal czyta tylko wpisy klienta.'),
    71: Q('D', 'Indeks na 8 kolumnach „żeby pasował do wszystkiego”. Co jest źle?', ['Nic', 'Baza zna najwyżej 4', 'Nie da się go usunąć', 'Jest wielki, a pomaga tylko od pierwszej kolumny'], 'Lepiej dwa krótkie, dobrane do prawdziwych pytań.'),
    72: Q('C', 'WHERE klient_id = ? ORDER BY dzien DESC. Czy potrzebny jest indeks z DESC?', ['Zawsze', 'Tak, bo inaczej błąd', 'Zwykle nie, spis można czytać od końca', 'Nie, bo indeks nie ma wpływu na sortowanie'], 'DESC ma sens przy mieszanych kierunkach, np. dzien DESC, nr ASC.'),
    73: Q('C', 'Czemu indeks bywa za duży, choć tabela się nie zmienia co do liczby wierszy?', ['Rośnie sam z czasem', 'Kopiuje całą tabelę', 'Zostają dziury po zmianach i usunięciach', 'Baza dodaje do niego nowe kolumny'], 'REINDEX CONCURRENTLY w PostgreSQL buduje go od nowa bez długiej blokady.'),
    74: Q('B', 'Złączenie zamówień z klientami. Która kolumna potrzebuje dodatkowego indeksu w PostgreSQL?', ['klienci.id', 'zamowienia.klient_id', 'klienci.imie', 'Żadna, bo JOIN sam zakłada indeks'], 'Kolumna klienci.id ma już indeks z klucza głównego, a klucz obcy trzeba dopisać samemu.'),
    75: Q('C', 'Dwie osoby zakładają konto z tym samym e-mailem w tej samej chwili. Co je zatrzyma?', ['SELECT przed INSERT', 'Zwykły indeks', 'UNIQUE INDEX', 'Sprawdzenie w formularzu na stronie'], 'Obie mogą przejść sprawdzenie, ale tylko jeden zapis trafi do spisu.'),
    76: Q('C', 'UNIQUE na email, a ludzie wpisują „Ala@x.pl” i „ala@x.pl”. Jak zakazać obu naraz?', ['Dłuższa kolumna', 'Dwa indeksy', 'Unikalny indeks na LOWER(email)', 'Sortowanie bez polskich znaków'], 'Albo zapisuj zawsze małymi literami. Wtedy wystarczy zwykły UNIQUE.'),
    77: Q('D', '„Najwyżej jeden aktywny koszyk na klienta”. Jaki indeks w PostgreSQL?', ['UNIQUE (klient_id)', 'UNIQUE (aktywny)', '(klient_id, aktywny)', 'UNIQUE (klient_id) WHERE aktywny'], 'Zamkniętych koszyków może być wiele, bo nie trafiają do spisu.'),
    78: Q('B', 'Miękkie usuwanie: kolumna usunieto. E-mail ma być wolny po usunięciu konta. Jak?', ['UNIQUE (email)', 'UNIQUE (email) WHERE usunieto IS NULL', 'Bez indeksu', 'UNIQUE (email, id)'], 'Zwykły UNIQUE blokowałby adres na zawsze.'),
    79: Q('A', 'Test w bazie z dziesięcioma wierszami pokazuje Seq Scan. Czy to problem?', ['Nie, na tylu wierszach to najszybsze', 'Tak, brakuje indeksu', 'Tak, zapytanie jest złe', 'Tak, trzeba wyłączyć statystyki bazy'], 'Plan oceniaj na danych podobnych rozmiarem do produkcji.'),
    80: Q('D', 'Pierwsze uruchomienie zapytania 900 ms, drugie 15 ms. Skąd różnica?', ['Baza nauczyła się wyniku', 'Zmienił się plan', 'Założył się indeks', 'Dane są już w pamięci'], 'Mierz kilka razy i patrz też na liczbę przeczytanych bloków: EXPLAIN (ANALYZE, BUFFERS).'),
    81: Q('A', 'Czy indeks na kolumnie BOOLEAN ma sens?', ['Czasem, gdy szukasz rzadkiej wartości', 'Zawsze', 'Nigdy', 'Tylko gdy kolumna ma ograniczenie UNIQUE'], 'Np. 50 nieprzeczytanych na milion. Wtedy lepszy jest indeks częściowy.'),
    82: S('C', 'Grupowanie po kolumnie z indeksem. Co zwróci zapytanie?', ['1, 2', '5 1, 8 1', '5 2, 8 1', '5 1, 5 1, 8 1'], 'W spisie wpisy klienta 5 leżą obok siebie, więc baza liczy grupę po grupie i nie musi sortować.', 'SELECT klient_id, COUNT(*) FROM zamowienia GROUP BY klient_id ORDER BY klient_id', [tab('zamowienia', 'nr INT, klient_id INT', [[1, 5], [2, 8], [3, 5]])], { przed: 'CREATE INDEX ix_klient ON zamowienia (klient_id);' }),
    83: Q('A', 'Raport miesięczny czyta 60% tabeli. Czy indeks go uratuje?', ['Nie, lepiej policzyć wyniki wcześniej', 'Tak, na dacie', 'Tak, UNIQUE', 'Tak, jeśli będzie na wszystkich kolumnach'], 'Indeks pomaga przy małym kawałku. Tu lepszy jest widok zmaterializowany lub tabela dzienna.'),
    84: Q('D', 'Co to jest „pokrywający” indeks?', ['Założony na każdej kolumnie', 'Szyfrowany', 'Założony na widoku', 'Taki, który ma wszystkie kolumny zapytania'], 'Zapytanie kończy się w spisie. SELECT * zwykle to psuje.'),
    85: Q('B', 'Czemu SELECT * może uniemożliwić Index Only Scan?', ['Gwiazdka jest wolna w Javie', 'Potrzebne są kolumny spoza indeksu', 'Zmienia kolejność', 'Gwiazdka wyłącza wszystkie warunki z WHERE'], 'Dla każdego trafienia baza musi zajrzeć do tabeli. Wypisz tylko te kolumny, których używasz.'),
    86: Q('C', 'Indeks na dużej kolumnie z opisem (tekst 5000 znaków). Co jest źle?', ['Nic', 'Tekstu nie wolno', 'Spis jest ogromny i rzadko przydatny', 'Opis zostanie ucięty w tabeli'], 'Do dokładnego porównania wystarczy skrót tekstu, a do słów wyszukiwanie pełnotekstowe.'),
    87: Q('D', 'Jak sprawdzić, które zapytania skorzystają z nowego indeksu, bez zakładania go w PostgreSQL?', ['Zapytać bazę o opinię', 'EXPLAIN VERBOSE', 'Nie da się', 'Rozszerzenie hypopg, indeks na niby'], 'Pokaże plan tak, jakby indeks istniał. Prawdziwy czas i tak trzeba zmierzyć.'),
    88: Q('A', 'Zapytanie z LIMIT 1 bez ORDER BY nagle zwraca inny wiersz po dodaniu indeksu. Kto zawinił?', ['Zapytanie, bo nie określa, który wiersz', 'Indeks', 'Baza', 'Sterownik JDBC, który zmienia kolejność'], 'Baza może iść inną drogą i pierwszy trafi się inny wiersz.'),
    89: Q('A', 'Czy podczas SELECT czytany jest zwykle więcej niż jeden indeks tej samej tabeli?', ['Zwykle jeden, najlepiej dobrany', 'Zawsze wszystkie', 'Dokładnie dwa', 'Tyle, ile jest kolumn w SELECT'], 'Dlatego jeden indeks na dwóch kolumnach bywa lepszy niż dwa osobne.'),
    90: Q('A', 'Kto powinien decydować o indeksach?', ['Osoba, która zna zapytania i zmierzyła plan', 'Kto pierwszy zauważy tabelę', 'Zawsze Hibernate', 'Generator, który zakłada je na każdej kolumnie'], 'Indeks odpowiada na konkretne pytanie. Zapisz w migracji, na jakie.'),
    91: Q('B', 'Rekrutacja: „czym jest indeks?”', ['Kopią tabeli', 'Posortowanym spisem, który skraca szukanie kosztem zapisu', 'Rodzajem klucza obcego', 'Numerem kolejnym nadawanym każdemu wierszowi'], 'Dodaj przykład z planem: 20 001 przejrzanych wierszy przed i 21 po.'),
    92: Q('D', 'Rekrutacja: „czemu nie indeksować wszystkiego?”', ['Bo jest limit pięciu', 'Bo indeksy psują dane', 'Bo SELECT zwolni', 'Bo każdy zapis zdrożeje, a miejsce się skończy'], 'Wspomnij też o indeksach, których nikt nie używa.'),
    93: Q('A', 'Rekrutacja: „indeks (a, b) i WHERE b = 5?”', ['Zwykle nie pomoże, bo brakuje a', 'Pomoże tak samo', 'Zgłosi błąd', 'Pomoże, jeśli b jest liczbą całkowitą'], 'Książka telefoniczna ułożona po nazwisku nie znajdzie wszystkich Janów.'),
    94: Q('C', 'Które zdanie jest fałszywe?', ['Klucz główny ma indeks', 'Indeks spowalnia INSERT', 'Indeks zawsze przyspiesza SELECT', 'Funkcja na kolumnie może wyłączyć indeks'], 'Przy małej tabeli albo słabym warunku nie da nic.'),
    95: Q('B', 'Który warunek najlepiej użyje indeksu na dzien?', ["CAST(dzien AS VARCHAR) = '2026-05-01'", "dzien = '2026-05-01'", 'MONTH(dzien) = 5', 'dzien + 1 > CURRENT_DATE'], 'Kolumna stoi sama, a po drugiej stronie jest gotowa wartość.'),
    96: Q('C', '„Lista zamówień klienta zwalnia z każdym miesiącem”. Co podejrzewasz?', ['Za dużo indeksów', 'Zły typ kwoty', 'Pełne przejrzenie rosnącej tabeli', 'Klienta, który za często odświeża stronę'], 'Czas rośnie razem z liczbą wszystkich zamówień, a nie zamówień tego klienta.'),
    97: Q('D', '„Po dodaniu pięciu indeksów import trwa trzy razy dłużej”. Co robisz?', ['Dodaję szósty', 'Kupuję dysk', 'Dzielę import na dwie noce', 'Usuwam te, których nie używa żadne ważne zapytanie'], 'Sprawdź statystyki użycia, zanim cokolwiek skasujesz.'),
    98: Q('B', 'Ułóż pracę nad wolnym zapytaniem.', ['Indeks, plan, pomiar', 'Pomiar, plan, jeden indeks, pomiar', 'Restart, indeks na każdej kolumnie', 'Pięć indeksów naraz, potem jeden pomiar'], 'Zmieniaj jedną rzecz na raz, inaczej nie wiesz, co pomogło.'),
    99: Q('C', 'Co założysz dla „WHERE klient_id = ? AND stan = ? ORDER BY dzien”?', ['(dzien)', '(stan) i (dzien) osobno', '(klient_id, stan, dzien)', '(dzien, stan, klient_id)'], 'Dwie równości na początku, a sortowana kolumna na końcu.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Im więcej indeksów, tym lepiej', 'Indeksy zakłada się na końcu projektu', 'Indeks odpowiada na konkretne pytanie i ma swoją cenę', 'Dobra baza sama wie, jakie indeksy założyć'], 'Pytanie znajdziesz w logach, a cenę w czasie zapisu.'),
  },
  grafiki: [
    { plik: 'q-przejrzane', pytania: [3, 31, 91, 96], svg: ['tabele', { title: 'Ile wierszy przejrzy baza, by znaleźć 20 zamówień klienta?',
      alt: 'Bez indeksu przegląda całą tabelę: 20 tysięcy, 200 tysięcy, 2 miliony. Z indeksem zawsze około 20.',
      tables: [{ name: 'WHERE klient_id = 507', cols: ['wierszy w tabeli', 'bez indeksu', 'z indeksem'], rows: [['20 000', '20 000', '20'], ['200 000', '200 000', '20'], ['2 000 000', '2 000 000', '20']], cell: { '0,1': 'host', '1,1': 'host', '2,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok' } }], note: 'Bez indeksu praca rośnie razem z tabelą. Z indeksem zależy od liczby trafień.' }] },
    { plik: 'q-funkcja', pytania: [19, 21, 95], svg: ['tabele', { title: "Szukasz LOWER(email) = 'ala@x.pl' w spisie ułożonym po email",
      alt: 'Spis po email: Ala@x.pl, Zenek@x.pl, ala@x.pl, olek@x.pl. Dwie Ale stoją w różnych miejscach. W spisie po LOWER(email) stoją obok siebie.',
      tables: [{ name: 'indeks na email', cols: ['wpis'], rows: [['Ala@x.pl'], ['Zenek@x.pl'], ['ala@x.pl'], ['olek@x.pl']], mark: { 0: 'no', 2: 'no' }, tone: 'no' }, { name: 'indeks na LOWER(email)', cols: ['wpis', 'prowadzi do'], rows: [['ala@x.pl', 'Ala@x.pl'], ['ala@x.pl', 'ala@x.pl'], ['olek@x.pl', 'olek@x.pl'], ['zenek@x.pl', 'Zenek@x.pl']], mark: { 0: 'ok', 1: 'ok' }, tone: 'ok' }], arrow: 'załóż', note: 'W pierwszym spisie wielkie litery stoją osobno, więc trzeba przejrzeć całość.' }] },
    { plik: 'q-zapis', pytania: [6, 41, 92, 97], svg: ['warstwy', { title: 'INSERT jednego zamówienia do tabeli z trzema indeksami',
      alt: 'Jeden INSERT to cztery zapisy: do tabeli i do trzech indeksów.',
      rows: [{ name: 'tabela', desc: 'nowy wiersz', tag: 'zapis 1', tone: 'net' }, { name: 'klucz główny (nr)', desc: 'wpis na końcu spisu', tag: 'zapis 2', tone: 'host' }, { name: 'ix_klient_dzien', desc: 'wpis w środku, przy kliencie 507', tag: 'zapis 3', tone: 'host' }, { name: 'ix_stan', desc: 'wpis przy stanie „nowe”', tag: 'zapis 4', tone: 'host' }], note: 'Dziesięć indeksów to jedenaście zapisów. Każdy musi na siebie zarobić.' }] },
    { plik: 'q-offset', pytania: [17, 38, 39], svg: ['warstwy', { title: 'Strona 900 po 20 wierszy, indeks na nr',
      alt: 'OFFSET 17980 przechodzi przez 18 000 wpisów. Warunek nr większe od 17980 czyta około 20.',
      rows: [{ name: 'OFFSET 17980', desc: 'liczy pominięte wpisy jeden po drugim', tag: '18 000', tone: 'no' }, { name: 'nr > 17980', desc: 'schodzi drzewem prosto do 17981', tag: 'około 20', tone: 'ok' }], note: 'Liczby po prawej to przejrzane wpisy. Drugi sposób musi znać ostatni numer z poprzedniej strony.' }] },
    { plik: 'q-udzial', pytania: [26, 28, 81], svg: ['udzialy', { title: 'Zamówienia według stanu: kiedy indeks się opłaca?',
      alt: 'Wysłane stanowią 99 procent, nowe 1 procent. Indeks pomaga przy nowych.',
      rows: [['wyslane', 99], ['nowe', 1]], note: 'Szukasz „nowe”: indeks omija 99% tabeli. Szukasz „wyslane”: i tak czytasz prawie wszystko.' }] },
  ],
};
