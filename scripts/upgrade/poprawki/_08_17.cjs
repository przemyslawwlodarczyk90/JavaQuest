// 08/17 Widoki: zapisane zapytanie z nazwa, ukrywanie kolumn, uprawnienia, zmiany tabel, zapis przez widok, widok zmaterializowany
const { P, A, tab, S, B, Q } = require('./_08_wspolne.cjs');
const za = tab('zamowienia', 'nr INT, klient VARCHAR(20), kwota INT, stan VARCHAR(10)', [[1, 'Ala', 50, 'nowe'], [2, 'Olek', 20, 'oplacone'], [3, 'Ala', 30, 'oplacone']]);
const opl = "CREATE VIEW oplacone AS\n    SELECT nr, klient, kwota FROM zamowienia\n    WHERE stan = 'oplacone';";
const start = `CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient VARCHAR(20), kwota INT, stan VARCHAR(10), dzien DATE);
INSERT INTO zamowienia VALUES (1, 'Ala', 50, 'nowe', '2026-05-01'), (2, 'Olek', 20, 'oplacone', '2026-05-02'), (3, 'Ala', 30, 'oplacone', '2026-06-01');`;
const sklep = `CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), pesel VARCHAR(11));
CREATE TABLE zakupy (nr INT PRIMARY KEY, klient_id INT REFERENCES klienci (id), kwota INT);
INSERT INTO klienci VALUES (1, 'Ala', '00000000001'), (2, 'Olek', '00000000002');
INSERT INTO zakupy VALUES (10, 1, 50), (11, 1, 30), (12, 2, 20);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'To samo długie zapytanie jest w pięciu miejscach aplikacji. Zmienia się definicja „opłaconego zamówienia” i ktoś poprawia cztery z nich. Widok trzyma takie zapytanie w bazie, pod jedną nazwą. Nauczysz się go tworzyć i zmieniać, ukrywać nim kolumny oraz rozpoznawać, kiedy nie pomoże.' },
    { naglowek: 'Czym jest widok (VIEW)', nowyNaglowek: 'Zapytanie z nazwą', tekst: '`CREATE VIEW oplacone AS SELECT …` zapisuje samo zapytanie, bez wyników. Potem piszesz `SELECT * FROM oplacone` jak do tabeli, a baza wykonuje zapisane zapytanie na obecnych danych. Nowe opłacone zamówienie pojawi się w widoku od razu.' },
    { naglowek: 'Widok jako zakładka do złożonego zapytania', nowyNaglowek: 'Okno, a nie zdjęcie', tekst: 'Przez okno widać podwórko takie, jakie jest teraz. Okno niczego nie przechowuje. Może być małe i pokazywać tylko kawałek. Zdjęcie podwórka obejrzysz szybciej, ale pokazuje chwilę, w której je zrobiono. Takim zdjęciem jest widok zmaterializowany.' },
    { naglowek: 'Widok jako warstwa nad zapytaniem, nie nad danymi', nowyNaglowek: 'Widok nie ma własnych wierszy', tekst: 'Zapytanie do widoku kończy się w tabeli:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: "oplacone = SELECT nr, klient, kwota … WHERE stan = 'oplacone'",
      alt: 'Tabela zamówień ma trzy wiersze, w tym dwa opłacone. Widok pokazuje te dwa wiersze i tylko trzy kolumny, bez stanu.',
      tables: [{ name: 'zamowienia (dane)', cols: ['nr', 'klient', 'kwota', 'stan'], rows: [[1, 'Ala', 50, 'nowe'], [2, 'Olek', 20, 'oplacone'], [3, 'Ala', 30, 'oplacone']], mark: { 0: 'brak', 1: 'ok', 2: 'ok' } }, { name: 'oplacone (widok)', cols: ['nr', 'klient', 'kwota'], rows: [[2, 'Olek', 20], [3, 'Ala', 30]], mark: { 0: 'ok', 1: 'ok' }, tone: 'vio' }], arrow: 'pokazuje', note: 'Gdy zamówienie 1 zmieni stan na „oplacone”, widok pokaże trzy wiersze.' }] } },
    { naglowek: 'Tworzenie widoku z JOIN i odpytywanie go jak tabeli', nowyNaglowek: 'Praktyka: tworzenie i użycie', tekst: 'Widok można filtrować, łączyć i grupować jak tabelę:', kod: `CREATE VIEW zamowienia_klientow AS
SELECT z.nr, k.imie AS klient, z.kwota, z.dzien
FROM zamowienia z
JOIN klienci k ON k.id = z.klient_id
WHERE z.stan <> 'anulowane';

SELECT klient, SUM(kwota) AS razem
FROM zamowienia_klientow
WHERE dzien >= '2026-05-01'
GROUP BY klient
ORDER BY razem DESC;` },
    { naglowek: 'Widok nad widokiem oraz widok ograniczający kolumny', nowyNaglowek: 'Praktyka: ukrywanie danych', tekst: 'Osoba z raportów dostaje dostęp do widoku, a nie do tabeli:', kod: `CREATE VIEW pracownicy_publicznie AS
SELECT id, imie, dzial                                -- bez pensji i numeru PESEL
FROM pracownicy
WHERE aktywny;

GRANT SELECT ON pracownicy_publicznie TO raporty;     -- żadnych praw do tabeli pracownicy

SELECT * FROM pracownicy_publicznie;                  -- działa
SELECT pensja FROM pracownicy;                        -- odmowa` },
    { naglowek: 'Co dzieje się przy odpytaniu widoku', nowyNaglowek: 'Co baza robi z nazwą widoku?', tekst: 'Wkleja jego definicję w Twoje zapytanie:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: "SELECT * FROM oplacone WHERE klient = 'Ala'",
      alt: 'Baza zamienia nazwę widoku na jego definicję, łączy oba warunki, czyta tabelę zamówień i zwraca zamówienie numer 3.',
      steps: [{ code: 'zapytanie', lines: ['FROM oplacone', "klient = 'Ala'"], tone: 'net' }, { code: 'definicja', lines: ['wkleja SELECT', 'z widoku'], tone: 'vio' }, { code: 'warunki', lines: ["klient = 'Ala'", "i stan opłacone"], tone: 'host' }, { code: 'tabela', lines: ['czyta', 'zamowienia'], tone: 'net' }, { code: 'wynik', lines: ['nr 3', '30 zł'], tone: 'ok' }], note: 'Dlatego widok nie przyspiesza. Pomaga indeks na tabeli, np. na kolumnie klient.' }] } },
    { naglowek: 'Usuwanie widoku, introspekcja przez JDBC i zmiany struktury tabeli', nowyNaglowek: 'Praktyka: zmiana i usuwanie', tekst: 'Definicję podmieniasz, a zależności sprawdzasz przed zmianą tabeli:', kod: `CREATE OR REPLACE VIEW oplacone AS
SELECT nr, klient, kwota, dzien
FROM zamowienia
WHERE stan IN ('oplacone', 'wyslane');

DROP VIEW IF EXISTS oplacone;

ALTER TABLE zamowienia DROP COLUMN kwota;   -- odmowa, dopóki widok używa tej kolumny

try (ResultSet views = connection.getMetaData().getTables(null, "PUBLIC", "%", new String[]{"VIEW"})) {
    while (views.next()) System.out.println(views.getString("TABLE_NAME"));
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Raporty w Excelu lub Metabase podłączone do bazy.\n- Dział obsługi widzi klienta bez numeru PESEL.\n- Stara nazwa tabeli zostaje jako widok, dopóki wszystkie programy nie przejdą na nową.\n- Codzienne podsumowanie w widoku zmaterializowanym.' },
    { naglowek: 'Pułapka: widok NIE przyspiesza zapytań i bywa tylko do odczytu', nowyNaglowek: 'Pułapki', tekst: '- Widok nie przyspiesza zapytania, tylko je skraca w zapisie.\n- Widok na widoku na widoku ukrywa dziesięć złączeń.\n- `SELECT *` w widoku zapamiętuje kolumny z dnia utworzenia.\n- Zapis przez widok działa tylko dla prostych widoków i nie w każdej bazie.\n- Widok zmaterializowany pokazuje stare dane, dopóki go nie odświeżysz.\n- Ukrycie kolumny nic nie daje, jeśli ktoś ma prawo czytać tabelę.' },
    { naglowek: 'Próba INSERT na widoku z JOIN', nowyNaglowek: 'Źle: zapis przez widok i SELECT *', tekst: 'Baza nie wie, gdzie zapisać wiersz widoku z dwóch tabel:', kod: `INSERT INTO zamowienia_klientow (nr, klient, kwota)
VALUES (20, 'Ala', 50);                     -- błąd: nowa Ala czy istniejąca?

CREATE VIEW wszystko AS SELECT * FROM klienci;
ALTER TABLE klienci ADD COLUMN telefon VARCHAR(12);
SELECT telefon FROM wszystko;               -- błąd: widok zna stare kolumny` },
    { naglowek: 'Poprawka: modyfikacja tabeli źródłowej wprost', nowyNaglowek: 'Dobrze: zapis do tabeli, jawne kolumny', tekst: 'Zapisuj do tabeli, a widok pokaże zmianę przy następnym odczycie:', kod: `INSERT INTO zamowienia (nr, klient_id, kwota, stan, dzien)
VALUES (20, 1, 50, 'nowe', CURRENT_DATE);

CREATE OR REPLACE VIEW kontakty AS
SELECT id, imie, telefon                    -- wiadomo, co widok pokazuje
FROM klienci;` },
    { naglowek: 'Kiedy widok, kiedy prosty widok aktualizowalny, kiedy MATERIALIZED VIEW', nowyNaglowek: 'Widok, WITH czy widok zmaterializowany?', tekst: '- To samo zapytanie w kilku miejscach albo ukrywanie kolumn: widok.\n- Krok potrzebny w jednym zapytaniu: `WITH`.\n- Ciężkie podsumowanie, które może mieć kilka godzin: widok zmaterializowany.\n- Zapytanie z parametrem, np. „raport dla klienta X”: widok bez parametru i `WHERE` albo funkcja w bazie.\n- Reguła zależna od zalogowanej osoby: uprawnienia w aplikacji lub zabezpieczenia wierszy.' },
    { naglowek: 'Podsumowanie', tekst: 'Widok to nazwane zapytanie, zawsze ze świeżymi danymi i bez przyspieszenia. Trzyma jedną definicję w jednym miejscu i pozwala pokazać tylko część tabeli. Kolumny wypisuj jawnie, zapisuj do tabel, a definicje widoków trzymaj w migracjach razem z resztą schematu.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz widok opłaconych zamówień. Dodaj opłacone zamówienie do tabeli i sprawdź, czy widok je pokaże.', hint: 'Widok wykonuje zapytanie przy każdym odczycie.', solution: P(start, `db.run("CREATE VIEW oplacone AS SELECT nr, klient, kwota FROM zamowienia WHERE stan = 'oplacone'");
db.show("SELECT * FROM oplacone ORDER BY nr"); // 2 i 3
db.run("INSERT INTO zamowienia VALUES (4, 'Ewa', 90, 'oplacone', '2026-06-02')");
db.run("UPDATE zamowienia SET stan = 'zwrot' WHERE nr = 2");
db.show("SELECT * FROM oplacone ORDER BY nr"); // 3 i 4, bez zmiany widoku`) },
    2: { prompt: 'Zrób widok zakupów z imieniem klienta. Użyj go w trzech pytaniach: filtr, suma, trzy największe.', hint: 'Widok w FROM działa jak tabela.', solution: P(sklep, `db.run("CREATE VIEW zakupy_klientow AS SELECT z.nr, k.imie, z.kwota FROM zakupy z JOIN klienci k ON k.id = z.klient_id");
db.show("SELECT nr, kwota FROM zakupy_klientow WHERE imie = 'Ala' ORDER BY nr"); // 10 50, 11 30
db.show("SELECT imie, SUM(kwota) AS razem FROM zakupy_klientow GROUP BY imie ORDER BY razem DESC"); // Ala 80, Olek 20
db.show("SELECT nr, imie, kwota FROM zakupy_klientow ORDER BY kwota DESC, nr LIMIT 3");`) },
    3: { prompt: 'Ukryj PESEL przed kontem raportów. Zaloguj się na nie i sprawdź odczyt widoku, tabeli i zapis.', hint: 'GRANT SELECT tylko na widok. Drugie połączenie otwórz jako nowy użytkownik.', solution: A('', `String url = "jdbc:h2:mem:kadry";
try (Connection admin = DriverManager.getConnection(url, "sa", ""); Statement setup = admin.createStatement()) {
    setup.execute("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), pesel VARCHAR(11))");
    setup.execute("INSERT INTO klienci VALUES (1, 'Ala', '00000000001')");
    setup.execute("CREATE VIEW klienci_publicznie AS SELECT id, imie FROM klienci");
    setup.execute("CREATE USER raporty PASSWORD 'tylko-do-testu'");
    setup.execute("GRANT SELECT ON klienci_publicznie TO raporty");
    try (Connection guest = DriverManager.getConnection(url, "raporty", "tylko-do-testu"); Statement statement = guest.createStatement()) {
        for (String sql : List.of("SELECT * FROM klienci_publicznie", "SELECT pesel FROM klienci", "DELETE FROM klienci")) {
            try {
                statement.execute(sql);
                System.out.println("wolno: " + sql);
            } catch (SQLException e) {
                System.out.println("odmowa " + e.getSQLState() + ": " + sql); // 90096: brak uprawnień
            }
        }
    }
}`) },
    4: { prompt: 'Zmień definicję „opłacone”: teraz liczą się też wysłane. Zrób to w jednym miejscu i sprawdź dwa raporty.', hint: 'CREATE OR REPLACE VIEW. Oba raporty czytają widok.', solution: P(start + "\nINSERT INTO zamowienia VALUES (4, 'Ewa', 90, 'wyslane', '2026-06-02');\nCREATE VIEW oplacone AS SELECT nr, klient, kwota, dzien FROM zamowienia WHERE stan = 'oplacone';", `String total = "SELECT COUNT(*) AS ile, SUM(kwota) AS razem FROM oplacone";
String monthly = "SELECT MONTH(dzien) AS miesiac, SUM(kwota) AS razem FROM oplacone GROUP BY MONTH(dzien) ORDER BY miesiac";
db.show(total);   // 2 | 50
db.show(monthly); // 5 20, 6 30
db.run("CREATE OR REPLACE VIEW oplacone AS SELECT nr, klient, kwota, dzien FROM zamowienia WHERE stan IN ('oplacone', 'wyslane')");
db.show(total);   // 3 | 140
db.show(monthly); // 5 20, 6 120`) },
    5: { prompt: 'Spróbuj zapisać przez prosty widok i przez widok z JOIN w H2. Potem zapisz do tabeli i odczytaj widok.', hint: 'H2 nie pozwala na żaden zapis przez widok. PostgreSQL pozwoli na prosty.', solution: P(sklep, `db.run("CREATE VIEW duze AS SELECT nr, klient_id, kwota FROM zakupy WHERE kwota >= 30");
db.run("CREATE VIEW z_imieniem AS SELECT z.nr, k.imie, z.kwota FROM zakupy z JOIN klienci k ON k.id = z.klient_id");
System.out.println("prosty: " + db.attempt("UPDATE duze SET kwota = 60 WHERE nr = 10"));                  // odrzucone, kod HYC00
System.out.println("z JOIN: " + db.attempt("INSERT INTO z_imieniem VALUES (20, 'Ala', 5)"));            // odrzucone
System.out.println("tabela: " + db.change("UPDATE zakupy SET kwota = 60 WHERE nr = 10"));                 // 1
db.show("SELECT * FROM duze ORDER BY nr"); // 10 ma już 60`) },
    6: { prompt: 'Sprawdź widok z SELECT *: dodaj kolumnę do tabeli i zobacz, czy widok ją pokaże. Napraw widok.', hint: 'Lista kolumn powstała przy tworzeniu widoku.', solution: P(sklep, `db.run("CREATE VIEW wszystko AS SELECT * FROM klienci");
db.run("ALTER TABLE klienci ADD COLUMN telefon VARCHAR(12)");
System.out.println("telefon przez widok: " + db.attempt("SELECT telefon FROM wszystko")); // odrzucone, kod 42S22
db.run("CREATE OR REPLACE VIEW wszystko AS SELECT id, imie, telefon FROM klienci");
System.out.println("po naprawie: " + db.attempt("SELECT telefon FROM wszystko")); // przyjęte, a PESEL już nie wycieka`) },
    7: { prompt: 'Spróbuj usunąć kolumnę i tabelę, z których korzysta widok. Ustal, co blokuje, i zrób zmianę w dobrej kolejności.', hint: 'Najpierw nowa definicja widoku, potem DROP COLUMN.', solution: P(sklep + "\nCREATE VIEW raport AS SELECT id, imie, pesel FROM klienci;", `System.out.println("kolumna: " + db.attempt("ALTER TABLE klienci DROP COLUMN pesel")); // odrzucone, kod 90107
System.out.println("tabela: " + db.attempt("DROP TABLE zakupy; DROP TABLE klienci"));      // zakupy znikają, klienci nie: 90107
db.run("CREATE OR REPLACE VIEW raport AS SELECT id, imie FROM klienci");
System.out.println("kolumna po zmianie widoku: " + db.attempt("ALTER TABLE klienci DROP COLUMN pesel")); // przyjęte
db.show("SELECT * FROM raport ORDER BY id");`) },
    8: { prompt: 'Zmień nazwę tabeli bez zatrzymywania starych programów: nowa tabela, a pod starą nazwą widok.', hint: 'ALTER TABLE … RENAME TO, a potem CREATE VIEW o starej nazwie i starych kolumnach.', solution: P("CREATE TABLE kl (id INT PRIMARY KEY, nm VARCHAR(20)); INSERT INTO kl VALUES (1, 'Ala');", `String oldProgram = "SELECT id, nm FROM kl";
db.show(oldProgram);
db.run("ALTER TABLE kl RENAME TO klienci; ALTER TABLE klienci ALTER COLUMN nm RENAME TO imie");
System.out.println("stary program: " + db.attempt(oldProgram)); // odrzucone, nie ma tabeli
db.run("CREATE VIEW kl AS SELECT id, imie AS nm FROM klienci");
db.show(oldProgram); // znowu działa
db.run("INSERT INTO klienci VALUES (2, 'Olek')");
db.show(oldProgram); // nowe dane też. Odczyt działa, a zapisy starego programu trzeba przenieść osobno`) },
    9: { prompt: 'Zmierz to samo zapytanie wprost i przez widok, a potem dodaj indeks na tabeli. Co przyspiesza?', hint: 'Wyłącz pamięć wyników H2. Widok niczego nie zapisuje.', solution: P("CREATE TABLE zamowienia AS SELECT x AS nr, 'k' || MOD(x, 5000) AS klient, MOD(x, 90) AS kwota FROM SYSTEM_RANGE(1, 200000);\nCREATE VIEW duze AS SELECT nr, klient, kwota FROM zamowienia WHERE kwota >= 50;\nSET OPTIMIZE_REUSE_RESULTS 0;", `String direct = "SELECT COUNT(*) FROM zamowienia WHERE kwota >= 50 AND klient = 'k7'";
String view = "SELECT COUNT(*) FROM duze WHERE klient = 'k7'";
System.out.println("wprost: " + time(db, direct) + ", widok: " + time(db, view)); // podobnie
db.run("CREATE INDEX ix_klient ON zamowienia (klient)");
db.run("CREATE OR REPLACE VIEW duze AS SELECT nr, klient, kwota FROM zamowienia WHERE kwota >= 50"); // H2 pamięta plan widoku sprzed indeksu
System.out.println("z indeksem wprost: " + time(db, direct) + ", widok: " + time(db, view)); // oba szybkie`, `static String time(Db db, String sql) throws SQLException {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 5; i++) {
        long start = System.nanoTime();
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
            rows.next();
        }
        best = Math.min(best, System.nanoTime() - start);
    }
    return best / 1000 + " µs";
}

`) },
    10: { prompt: 'Utwórz widok zmaterializowany z sumą sprzedaży. Dodaj sprzedaż i porównaj go ze zwykłym widokiem, przed odświeżeniem i po nim.', hint: 'REFRESH MATERIALIZED VIEW.', solution: P(start, `db.run("CREATE VIEW suma_teraz AS SELECT COUNT(*) AS ile, SUM(kwota) AS razem FROM zamowienia");
db.run("CREATE MATERIALIZED VIEW suma_zapisana AS SELECT COUNT(*) AS ile, SUM(kwota) AS razem FROM zamowienia");
db.run("INSERT INTO zamowienia VALUES (4, 'Ewa', 100, 'nowe', '2026-06-02')");
db.show("SELECT * FROM suma_teraz");    // 4 | 200
db.show("SELECT * FROM suma_zapisana"); // 3 | 100, stan z chwili utworzenia
db.run("REFRESH MATERIALIZED VIEW suma_zapisana");
db.show("SELECT * FROM suma_zapisana"); // 4 | 200`) },
    11: { prompt: 'Zbuduj widok na widoku: suma zakupów klienta, a na nim stali klienci. Zmień próg i sprawdź, co trzeba poprawić.', hint: 'Próg jest tylko w drugim widoku.', solution: P(sklep, `db.run("CREATE VIEW sumy AS SELECT k.id, k.imie, COALESCE(SUM(z.kwota), 0) AS razem FROM klienci k LEFT JOIN zakupy z ON z.klient_id = k.id GROUP BY k.id, k.imie");
db.run("CREATE VIEW stali AS SELECT id, imie FROM sumy WHERE razem >= 50");
db.show("SELECT * FROM stali ORDER BY id"); // Ala
db.run("CREATE OR REPLACE VIEW stali AS SELECT id, imie FROM sumy WHERE razem >= 20");
db.show("SELECT * FROM stali ORDER BY id"); // Ala, Olek
System.out.println("usunięcie sumy: " + db.attempt("DROP VIEW sumy")); // odrzucone, stali z niego korzysta`) },
    12: { prompt: 'Wypisz z Javy wszystkie widoki, ich kolumny i definicje.', hint: 'getTables z typem VIEW, getColumns i INFORMATION_SCHEMA.VIEWS.', solution: P(sklep + "\nCREATE VIEW kontakty AS SELECT id, imie FROM klienci;\nCREATE VIEW duze AS SELECT nr, kwota FROM zakupy WHERE kwota >= 30;", `DatabaseMetaData data = db.connection.getMetaData();
try (ResultSet views = data.getTables(null, "PUBLIC", "%", new String[]{"VIEW"})) {
    while (views.next()) {
        String name = views.getString("TABLE_NAME");
        List<String> columns = new ArrayList<>();
        try (ResultSet rows = data.getColumns(null, "PUBLIC", name, "%")) {
            while (rows.next()) columns.add(rows.getString("COLUMN_NAME"));
        }
        System.out.println(name + " " + columns); // DUZE [NR, KWOTA], KONTAKTY [ID, IMIE]
    }
}
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT TABLE_NAME, VIEW_DEFINITION FROM INFORMATION_SCHEMA.VIEWS WHERE TABLE_SCHEMA = 'PUBLIC' ORDER BY TABLE_NAME")) {
    while (rows.next()) System.out.println(rows.getString(1) + ": " + rows.getString(2).replaceAll("\\\\s+", " "));
}`) },
    13: { prompt: 'Zrób widok, który czyści brudne dane: spacje, wielkość liter i puste napisy. Tabela ma zostać bez zmian.', hint: 'TRIM, LOWER, NULLIF.', solution: P("CREATE TABLE import_klientow (id INT, imie VARCHAR(20), email VARCHAR(30)); INSERT INTO import_klientow VALUES (1, ' Ala ', 'ALA@X.PL '), (2, 'Olek', ''), (3, 'Ewa', 'ewa@x.pl');", `db.run("CREATE VIEW klienci_czysto AS SELECT id, TRIM(imie) AS imie, NULLIF(LOWER(TRIM(email)), '') AS email FROM import_klientow");
db.show("SELECT * FROM klienci_czysto ORDER BY id");
db.show("SELECT COUNT(*) AS w_tabeli FROM import_klientow WHERE email = 'ala@x.pl'"); // 0
db.show("SELECT COUNT(*) AS w_widoku FROM klienci_czysto WHERE email = 'ala@x.pl'");   // 1
// Taki warunek nie użyje zwykłego indeksu na email. Na stałe lepiej poprawić dane w tabeli.`) },
    14: { prompt: 'Raport „zakupy klienta” potrzebuje parametru. Użyj widoku z Javy bezpiecznie, bez sklejania tekstu.', hint: 'Parametr podajesz w zapytaniu do widoku, a nie w jego definicji.', solution: P(sklep + "\nCREATE VIEW zakupy_klientow AS SELECT z.nr, z.klient_id, k.imie, z.kwota FROM zakupy z JOIN klienci k ON k.id = z.klient_id;", `for (int client : List.of(1, 2, 9)) System.out.println(client + ": " + purchases(db.connection, client)); // [10=50, 11=30], [12=20], []
System.out.println("parametr w definicji: " + db.attempt("CREATE VIEW zly AS SELECT * FROM zakupy WHERE klient_id = ?")); // odrzucone`, `static List<String> purchases(Connection connection, int client) throws SQLException {
    List<String> result = new ArrayList<>();
    try (PreparedStatement query = connection.prepareStatement("SELECT nr, kwota FROM zakupy_klientow WHERE klient_id = ? ORDER BY nr")) {
        query.setInt(1, client);
        try (ResultSet rows = query.executeQuery()) {
            while (rows.next()) result.add(rows.getInt("nr") + "=" + rows.getInt("kwota"));
        }
    }
    return result;
}

`) },
    15: { prompt: 'Zmień nazwę kolumny w tabeli i sprawdź widok, który jej używa. Napraw go, nie zmieniając nazw widocznych dla raportów.', hint: 'W H2 widok przestaje działać. AS zachowa starą nazwę na zewnątrz.', solution: P(start + "\nCREATE VIEW raport AS SELECT nr, klient, kwota FROM zamowienia;", `db.run("ALTER TABLE zamowienia ALTER COLUMN klient RENAME TO kupujacy");
System.out.println("raport: " + db.attempt("SELECT * FROM raport")); // odrzucone, kod 42S22
db.run("CREATE OR REPLACE VIEW raport AS SELECT nr, kupujacy AS klient, kwota FROM zamowienia");
db.show("SELECT nr, klient FROM raport ORDER BY nr"); // raporty nie zauważyły zmiany
// PostgreSQL sam poprawi widok, bo pamięta kolumnę, a nie jej nazwę.`) },
    16: { prompt: 'Zrób test wszystkich widoków: po każdej migracji sprawdź, czy da się z nich czytać. Zepsuj jeden i zobacz raport.', hint: 'SELECT * FROM widok WHERE FALSE niczego nie pobiera, a wykrywa błąd.', solution: P(sklep + "\nCREATE VIEW a_dobry AS SELECT id FROM klienci;\nCREATE VIEW b_zepsuty AS SELECT id, pesel FROM klienci;", `db.run("ALTER TABLE klienci ALTER COLUMN pesel RENAME TO numer"); // migracja, która zapomniała o widoku
System.out.println(broken(db)); // [B_ZEPSUTY]
db.run("CREATE OR REPLACE VIEW b_zepsuty AS SELECT id, numer AS pesel FROM klienci");
System.out.println(broken(db)); // []`, `static List<String> broken(Db db) throws SQLException {
    List<String> names = new ArrayList<>(), result = new ArrayList<>();
    try (ResultSet views = db.connection.getMetaData().getTables(null, "PUBLIC", "%", new String[]{"VIEW"})) {
        while (views.next()) names.add(views.getString("TABLE_NAME"));
    }
    for (String name : names) if (!db.attempt("SELECT * FROM \\"" + name + "\\" WHERE FALSE").equals("przyjęte")) result.add(name);
    return result;
}

`) },
    17: { prompt: 'Napisz widok, który pokazuje błędy danych: zamówienia bez klienta, ujemne kwoty, daty z przyszłości. Pusty widok znaczy, że jest dobrze.', hint: 'UNION ALL trzech zapytań z opisem błędu.', solution: P("CREATE TABLE zamowienia (nr INT, klient_id INT, kwota INT, dzien DATE); INSERT INTO zamowienia VALUES (1, 1, 50, '2026-05-01'), (2, NULL, 20, '2026-05-02'), (3, 1, -5, '2026-05-03'), (4, NULL, 10, '2999-01-01');", `db.run("""
        CREATE VIEW bledy AS
        SELECT nr, 'brak klienta' AS blad FROM zamowienia WHERE klient_id IS NULL
        UNION ALL SELECT nr, 'ujemna kwota' FROM zamowienia WHERE kwota < 0
        UNION ALL SELECT nr, 'data z przyszłości' FROM zamowienia WHERE dzien > CURRENT_DATE""");
db.show("SELECT * FROM bledy ORDER BY nr, blad"); // 2, 3, 4 i 4
db.run("DELETE FROM zamowienia WHERE nr IN (SELECT nr FROM bledy)");
db.show("SELECT COUNT(*) AS bledow FROM bledy"); // 0`) },
    18: { prompt: 'Pokaż pułapkę widoku ze złączeniem: suma kwot rośnie, gdy zamówienie ma kilka pozycji. Popraw widok.', hint: 'Jeden wiersz widoku ma znaczyć jedno zamówienie.', solution: P("CREATE TABLE zamowienia (nr INT, kwota INT); CREATE TABLE pozycje (nr INT, produkt VARCHAR(20));\nINSERT INTO zamowienia VALUES (1, 100), (2, 40); INSERT INTO pozycje VALUES (1, 'szal'), (1, 'beret'), (2, 'szal');", `db.run("CREATE VIEW zam_zle AS SELECT z.nr, z.kwota, p.produkt FROM zamowienia z JOIN pozycje p ON p.nr = z.nr");
db.show("SELECT SUM(kwota) AS razem FROM zam_zle"); // 240 zamiast 140
db.run("CREATE VIEW zam_dobrze AS SELECT z.nr, z.kwota, (SELECT COUNT(*) FROM pozycje p WHERE p.nr = z.nr) AS pozycji FROM zamowienia z");
db.show("SELECT SUM(kwota) AS razem, SUM(pozycji) AS pozycji FROM zam_dobrze"); // 140 | 3`) },
    19: { prompt: 'Pokaż różnym działom różne kolumny tej samej tabeli: sprzedaż widzi telefon, księgowość sumę, a stażysta imię.', hint: 'Trzy widoki. Wypisz nazwy kolumn każdego.', solution: P("CREATE TABLE klienci (id INT, imie VARCHAR(20), telefon VARCHAR(12), pesel VARCHAR(11), saldo INT); INSERT INTO klienci VALUES (1, 'Ala', '600100200', '00000000001', 150);", `db.run("""
        CREATE VIEW dla_sprzedazy AS SELECT id, imie, telefon FROM klienci;
        CREATE VIEW dla_ksiegowosci AS SELECT id, imie, saldo FROM klienci;
        CREATE VIEW dla_stazysty AS SELECT id, SUBSTRING(imie, 1, 1) || '.' AS imie, '*** ' || RIGHT(telefon, 3) AS telefon FROM klienci""");
for (String view : List.of("dla_sprzedazy", "dla_ksiegowosci", "dla_stazysty")) db.show("SELECT * FROM " + view); // stałe nazwy z kodu, nie od użytkownika
// Potem GRANT SELECT na odpowiedni widok i żadnych praw do tabeli klienci.`) },
    20: { prompt: 'Zrób własny „widok zmaterializowany” z tabeli: dopisuj podsumowanie dnia i podaj, z kiedy pochodzą dane.', hint: 'Transakcja: usuń dzień, wstaw nowy wynik, zapisz czas.', solution: P(start + "\nCREATE TABLE sprzedaz_dzienna (dzien DATE PRIMARY KEY, zamowien INT, razem INT, policzono TIMESTAMP);", `for (String day : List.of("2026-05-01", "2026-05-02", "2026-05-02")) refresh(db.connection, LocalDate.parse(day));
db.show("SELECT dzien, zamowien, razem FROM sprzedaz_dzienna ORDER BY dzien"); // 2 wiersze, choć 2 maja policzono dwa razy
db.show("SELECT COUNT(*) AS bez_czasu FROM sprzedaz_dzienna WHERE policzono IS NULL"); // 0`, `static void refresh(Connection connection, LocalDate day) throws SQLException {
    connection.setAutoCommit(false);
    try (PreparedStatement delete = connection.prepareStatement("DELETE FROM sprzedaz_dzienna WHERE dzien = ?");
         PreparedStatement insert = connection.prepareStatement("INSERT INTO sprzedaz_dzienna SELECT dzien, COUNT(*), SUM(kwota), CURRENT_TIMESTAMP FROM zamowienia WHERE dzien = ? GROUP BY dzien")) {
        delete.setObject(1, day);
        delete.executeUpdate();
        insert.setObject(1, day);
        insert.executeUpdate();
        connection.commit();
    } catch (SQLException e) {
        connection.rollback(); // zostaje poprzednie podsumowanie
        throw e;
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    21: { prompt: 'Połącz w widoku stare i nowe zamówienia z dwóch tabel. Sprawdź, czy filtr z zewnątrz działa na obie.', hint: 'UNION ALL i kolumna mówiąca, skąd jest wiersz.', solution: P("CREATE TABLE zam_2025 (nr INT, kwota INT); CREATE TABLE zam_2026 (nr INT, kwota INT); INSERT INTO zam_2025 VALUES (1, 10), (2, 70); INSERT INTO zam_2026 VALUES (3, 80), (4, 5);", `db.run("CREATE VIEW wszystkie AS SELECT nr, kwota, 2025 AS rok FROM zam_2025 UNION ALL SELECT nr, kwota, 2026 FROM zam_2026");
db.show("SELECT * FROM wszystkie WHERE kwota >= 50 ORDER BY nr"); // 2 i 3
db.show("SELECT rok, SUM(kwota) AS razem FROM wszystkie GROUP BY rok ORDER BY rok"); // 80, 85
// Sam UNION usunąłby powtórzone wiersze i kosztowałby porównanie wszystkich.`) },
    22: { prompt: 'Rozwiń ukryty koszt: policz, ile tabel czyta widok zbudowany na dwóch innych widokach.', hint: 'Zobacz plan przez EXPLAIN i policz tabele po słowie FROM i JOIN albo tableScan.', solution: P(sklep + "\nCREATE VIEW sumy AS SELECT klient_id, SUM(kwota) AS razem FROM zakupy GROUP BY klient_id;\nCREATE VIEW liczby AS SELECT klient_id, COUNT(*) AS ile FROM zakupy GROUP BY klient_id;\nCREATE VIEW raport AS SELECT k.imie, s.razem, l.ile FROM klienci k JOIN sumy s ON s.klient_id = k.id JOIN liczby l ON l.klient_id = k.id;", `String plan;
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("EXPLAIN SELECT ile FROM raport")) {
    rows.next();
    plan = rows.getString(1);
}
System.out.println("odczytów tabeli zakupy: " + (plan.split("FROM PUBLIC\\\\.ZAKUPY", -1).length - 1)); // 2
db.show("SELECT * FROM raport ORDER BY imie");
// Pytanie dotyczyło jednej liczby, a baza czyta zakupy dwa razy. Prościej: jeden GROUP BY z SUM i COUNT.
db.show("SELECT k.imie, SUM(z.kwota) AS razem, COUNT(*) AS ile FROM klienci k JOIN zakupy z ON z.klient_id = k.id GROUP BY k.id, k.imie ORDER BY k.imie");`) },
    23: { prompt: 'Odczytaj widok jako listę rekordów Javy. Sprawdź, że kod nie zmienia się po podmianie widoku na inną definicję.', hint: 'Program zna tylko nazwy kolumn widoku.', solution: P(sklep + "\nCREATE VIEW podsumowanie AS SELECT k.imie, SUM(z.kwota) AS razem FROM klienci k JOIN zakupy z ON z.klient_id = k.id GROUP BY k.id, k.imie;", `System.out.println(read(db.connection)); // z dwóch tabel
db.run("CREATE TABLE gotowe (imie VARCHAR(20), razem INT); INSERT INTO gotowe VALUES ('Ala', 80), ('Olek', 20)");
db.run("CREATE OR REPLACE VIEW podsumowanie AS SELECT imie, razem FROM gotowe");
System.out.println(read(db.connection)); // z jednej, a Java bez zmian`, `record Summary(String name, int total) { }

static List<Summary> read(Connection connection) throws SQLException {
    List<Summary> result = new ArrayList<>();
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT imie, razem FROM podsumowanie ORDER BY imie")) {
        while (rows.next()) result.add(new Summary(rows.getString("imie"), rows.getInt("razem")));
    }
    return result;
}

`) },
    24: { prompt: 'Sprawdź ORDER BY w definicji widoku: czy raport może na nim polegać? Zapisz wersję pewną.', hint: 'Standard nie gwarantuje kolejności. Sortuj w zapytaniu do widoku.', solution: P(start, `db.run("CREATE VIEW najwieksze AS SELECT nr, kwota FROM zamowienia ORDER BY kwota DESC LIMIT 2");
db.show("SELECT nr, kwota FROM najwieksze ORDER BY kwota DESC"); // pewna kolejność: 1 50, 3 30
db.show("SELECT nr, kwota FROM najwieksze ORDER BY nr");         // 1, 3: LIMIT wybrał wiersze, a układ jest nasz
// ORDER BY w widoku ma sens razem z LIMIT, bo wtedy wybiera, które wiersze zostaną.`) },
    25: { prompt: 'Zrób widok usuniętych i nieusuniętych produktów dla sklepu z kolumną usunieto. Sprawdź, że zapomniany warunek już nie grozi.', hint: 'Aplikacja czyta produkty_aktywne, a tabela trzyma wszystko.', solution: P("CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), usunieto DATE); INSERT INTO produkty VALUES (1, 'szal', NULL), (2, 'beret', '2026-05-01'), (3, 'kapcie', NULL);", `db.run("CREATE VIEW produkty_aktywne AS SELECT id, nazwa FROM produkty WHERE usunieto IS NULL; CREATE VIEW kosz AS SELECT id, nazwa, usunieto FROM produkty WHERE usunieto IS NOT NULL");
db.show("SELECT nazwa FROM produkty_aktywne ORDER BY nazwa"); // kapcie, szal
db.change("UPDATE produkty SET usunieto = '2026-06-01' WHERE id = 1");
db.show("SELECT nazwa FROM produkty_aktywne"); // kapcie
db.show("SELECT nazwa, usunieto FROM kosz ORDER BY usunieto"); // beret, szal`) },
    26: { prompt: 'Zbuduj ranking i zmianę miesiąc do miesiąca jako widoki i użyj ich w jednym zdaniu raportu.', hint: 'Jeden widok z sumą miesiąca, drugi z LAG na nim.', solution: P(start + "\nINSERT INTO zamowienia VALUES (4, 'Ewa', 90, 'oplacone', '2026-06-02');", `db.run("CREATE VIEW miesiace AS SELECT DATE_TRUNC('MONTH', dzien) AS miesiac, SUM(kwota) AS razem FROM zamowienia GROUP BY DATE_TRUNC('MONTH', dzien)");
db.run("CREATE VIEW zmiany AS SELECT miesiac, razem, razem - LAG(razem) OVER (ORDER BY miesiac) AS zmiana FROM miesiace");
db.show("SELECT * FROM zmiany ORDER BY miesiac"); // maj 70 null, czerwiec 120 50
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT razem, zmiana FROM zmiany ORDER BY miesiac DESC LIMIT 1")) {
    rows.next();
    System.out.println("Sprzedaż: " + rows.getInt("razem") + " zł, zmiana " + String.format("%+d", rows.getInt("zmiana")) + " zł"); // 120 zł, +50 zł
}`) },
    27: { prompt: 'Sprawdź, czy zmaterializowany widok jest za stary. Odśwież go tylko wtedy, gdy ma ponad godzinę.', hint: 'Trzymaj czas odświeżenia w małej tabeli. Zegar podaj jako parametr, łatwiej wtedy testować.', solution: P(start + "\nCREATE MATERIALIZED VIEW suma AS SELECT SUM(kwota) AS razem FROM zamowienia;\nCREATE TABLE odswiezenia (nazwa VARCHAR(20) PRIMARY KEY, kiedy TIMESTAMP);\nINSERT INTO odswiezenia VALUES ('suma', '2026-06-01 10:00:00');", `db.run("INSERT INTO zamowienia VALUES (4, 'Ewa', 100, 'nowe', '2026-06-02')");
for (String now : List.of("2026-06-01T10:30:00", "2026-06-01T11:30:00", "2026-06-01T11:40:00")) {
    System.out.println(now + " " + refreshIfOld(db, LocalDateTime.parse(now)));
    db.show("SELECT razem FROM suma"); // 100, 200, 200
}`, `static String refreshIfOld(Db db, LocalDateTime now) throws SQLException {
    try (PreparedStatement update = db.connection.prepareStatement("UPDATE odswiezenia SET kiedy = ? WHERE nazwa = 'suma' AND kiedy < ?")) {
        update.setObject(1, now);
        update.setObject(2, now.minusHours(1));
        if (update.executeUpdate() == 0) return "świeży";
    }
    db.run("REFRESH MATERIALIZED VIEW suma");
    return "odświeżony";
}

`) },
    28: { prompt: 'Porównaj zapisane saldo z sumą operacji przez widok i wypisz tylko konta z różnicą.', hint: 'Widok daje obie liczby i różnicę, a filtr podajesz z zewnątrz.', solution: P("CREATE TABLE konta (id INT PRIMARY KEY, saldo INT); CREATE TABLE operacje (konto_id INT, kwota INT); INSERT INTO konta VALUES (1, 70), (2, 100), (3, 0); INSERT INTO operacje VALUES (1, 100), (1, -30), (2, 90);", `db.run("""
        CREATE VIEW kontrola_sald AS
        SELECT k.id, k.saldo, COALESCE(SUM(o.kwota), 0) AS z_operacji, k.saldo - COALESCE(SUM(o.kwota), 0) AS roznica
        FROM konta k LEFT JOIN operacje o ON o.konto_id = k.id GROUP BY k.id, k.saldo""");
db.show("SELECT * FROM kontrola_sald ORDER BY id");
db.show("SELECT id, roznica FROM kontrola_sald WHERE roznica <> 0"); // 2 10`) },
    29: { prompt: 'Zapisz definicje widoków jako skrypt, który można uruchomić wiele razy i w dobrej kolejności.', hint: 'CREATE OR REPLACE. Najpierw widoki, z których korzystają inne.', solution: P(sklep, `List<String> views = List.of(
        "CREATE OR REPLACE VIEW sumy AS SELECT klient_id, SUM(kwota) AS razem FROM zakupy GROUP BY klient_id",
        "CREATE OR REPLACE VIEW ranking AS SELECT k.imie, s.razem, RANK() OVER (ORDER BY s.razem DESC) AS miejsce FROM sumy s JOIN klienci k ON k.id = s.klient_id");
for (int run = 1; run <= 2; run++) {
    for (String view : views) db.run(view);
    System.out.println("uruchomienie " + run + " udane");
}
db.show("SELECT * FROM ranking ORDER BY miejsce"); // Ala 80 1, Olek 20 2
// Flyway: plik R__widoki.sql uruchomi się ponownie po każdej zmianie treści.`) },
    30: { prompt: 'Zaprojektuj warstwę raportową sklepu: czyste dane, sprzedaż miesięczna, ranking klientów i kontrola. Raport ma czytać tylko widoki.', hint: 'Suma ze wszystkich miesięcy musi równać się sumie z tabeli.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), email VARCHAR(30)); CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT REFERENCES klienci (id), kwota INT, stan VARCHAR(10), dzien DATE);
INSERT INTO klienci VALUES (1, ' Ala', 'ala@x.pl'), (2, 'Olek ', 'olek@x.pl'), (3, 'Ewa', 'ewa@x.pl');
INSERT INTO zamowienia VALUES (1, 1, 50, 'oplacone', '2026-05-01'), (2, 1, 30, 'zwrot', '2026-05-03'), (3, 2, 90, 'oplacone', '2026-06-01'), (4, 1, 60, 'oplacone', '2026-06-02');`, `db.run("""
        CREATE VIEW r_sprzedaz AS SELECT z.nr, k.id AS klient_id, TRIM(k.imie) AS klient, z.kwota, z.dzien
            FROM zamowienia z JOIN klienci k ON k.id = z.klient_id WHERE z.stan = 'oplacone';
        CREATE VIEW r_miesiace AS SELECT DATE_TRUNC('MONTH', dzien) AS miesiac, COUNT(*) AS zamowien, SUM(kwota) AS razem FROM r_sprzedaz GROUP BY DATE_TRUNC('MONTH', dzien);
        CREATE VIEW r_klienci AS SELECT klient, SUM(kwota) AS razem, RANK() OVER (ORDER BY SUM(kwota) DESC) AS miejsce FROM r_sprzedaz GROUP BY klient_id, klient""");
db.show("SELECT * FROM r_miesiace ORDER BY miesiac"); // maj 1 50, czerwiec 2 150
db.show("SELECT * FROM r_klienci ORDER BY miejsce, klient"); // Ala 110 1, Olek 90 2
db.show("SELECT (SELECT SUM(razem) FROM r_miesiace) AS z_widoku, (SELECT SUM(kwota) FROM zamowienia WHERE stan = 'oplacone') AS z_tabeli"); // 200 | 200
// Konto raportów dostaje GRANT SELECT na r_miesiace i r_klienci. E-maili nie zobaczy.`) },
  },
  quiz: {
    1: Q('B', 'Czym jest widok?', ['Kopią tabeli na dysku', 'Zapisanym zapytaniem z nazwą', 'Ekranem programu do bazy', 'Tabelą, której nie można usunąć'], 'Pytasz go jak tabelę, a baza za każdym razem wykonuje jego SELECT.'),
    2: Q('D', 'Czy zwykły widok trzyma własną kopię danych?', ['Tak, na dysku', 'Tak, w pamięci', 'Tylko ostatni wynik', 'Nie, czyta tabele przy każdym pytaniu'], 'Dlatego zawsze pokazuje świeże dane. Kopię trzyma dopiero widok zmaterializowany.'),
    3: Q('C', 'Co najbardziej zyskujesz dzięki widokowi z pięcioma JOIN?', ['Szybsze zapytania', 'Mniejszą bazę', 'Jedną definicję zamiast wielu kopii', 'Automatyczne indeksy na złączeniach'], 'Zmiana reguły w jednym miejscu od razu działa we wszystkich raportach.'),
    4: Q('D', 'Czy zwykły widok przyspiesza zapytanie?', ['Tak, dwa razy', 'Tak, przy JOIN', 'Tak, po pierwszym użyciu', 'Nie, praca bazy jest taka sama'], 'Baza wkleja definicję w Twoje pytanie. Przyspiesza indeks albo widok zmaterializowany.'),
    5: Q('A', 'Czy widokiem można ukryć kolumnę z pensją?', ['Tak, dając dostęp do widoku, a nie do tabeli', 'Nie, widok pokazuje wszystko', 'Tak, sama kolumna się zaszyfruje', 'Tak, nawet gdy ktoś ma prawo czytać tabelę'], 'Bez odebrania praw do tabeli każdy ominie widok jednym SELECT.'),
    6: Q('A', 'Przez który widok nie da się zapisać danych w żadnej popularnej bazie bez dodatków?', ['Z GROUP BY', 'Z jedną tabelą', 'Z wybranymi kolumnami', 'Z prostym warunkiem WHERE'], 'Nie wiadomo, który z policzonych wierszy zmienić. Podobnie jest z DISTINCT.'),
    7: Q('C', 'Prosty widok z jednej tabeli. Czy UPDATE przez niego zadziała?', ['Nigdy', 'Zawsze, w każdej bazie', 'W PostgreSQL i MySQL tak, w H2 nie', 'Tylko gdy widok ma własny klucz główny'], 'Wiersz widoku to dokładnie jeden wiersz tabeli, więc baza wie, co zmienić. H2 wymaga wyzwalacza.'),
    8: Q('D', 'Dodajesz wiersz do tabeli. Kiedy zobaczy go zwykły widok?', ['Po REFRESH', 'Po godzinie', 'Po utworzeniu widoku od nowa', 'Od razu, przy następnym pytaniu'], 'Pod warunkiem, że wiersz spełnia WHERE z definicji i transakcja jest zatwierdzona.'),
    9: Q('D', 'Jak usunąć widok?', ['DELETE FROM widok', 'DROP TABLE widok', 'REMOVE VIEW widok', 'DROP VIEW widok'], 'Znika sama definicja. Dane w tabelach zostają.'),
    10: Q('B', 'Czy widok może korzystać z innego widoku?', ['Nie', 'Tak, jak z tabeli', 'Tylko zmaterializowanego', 'Tak, ale najwyżej z jednego'], 'Uważaj na długie łańcuchy: trudno wtedy zobaczyć, ile tabel czyta jedno pytanie.'),
    11: S('B', 'Co zwróci zapytanie?', ['1, 2, 3', '2, 3', '1', 'Nic'], 'Widok pokazuje tylko opłacone zamówienia.', 'SELECT nr FROM oplacone ORDER BY nr', [za], { przed: opl }),
    12: S('A', 'Po utworzeniu widoku zmienia się tabela. Co zwróci zapytanie?', ['3', '2', '1', '0'], 'Zamówienie 1 zostało opłacone, a widok czyta tabelę na nowo.', 'SELECT COUNT(*) FROM oplacone', [za], { przed: opl + "\nUPDATE zamowienia SET stan = 'oplacone' WHERE nr = 1;" }),
    13: S('B', 'Filtr na widoku. Co zwróci zapytanie?', ['80', '30', '50', '110'], 'Baza łączy oba warunki: opłacone i Ala. Zamówienie za 50 jest dopiero nowe.', "SELECT SUM(kwota) FROM oplacone WHERE klient = 'Ala'", [za], { przed: opl }),
    14: B('A', 'Czemu ostatnie polecenie się nie uda?', ['Widok nie ma kolumny stan', 'Tabela jest pusta', 'Widoku nie można filtrować', 'WHERE działa tylko w definicji widoku'], 'Z zewnątrz widać tylko kolumny wymienione w SELECT widoku.', "CREATE TABLE zamowienia (nr INT, stan VARCHAR(10));\nCREATE VIEW oplacone AS\n    SELECT nr FROM zamowienia WHERE stan = 'oplacone';\nSELECT nr FROM oplacone WHERE stan = 'nowe'"),
    15: S('B', 'Widok z grupowaniem. Co zwróci zapytanie?', ['Ala 50, Olek 20', 'Ala 80, Olek 20', 'Ala 80', '100'], 'Widok zwija zamówienia do jednego wiersza na klienta.', 'SELECT klient, razem FROM sumy ORDER BY klient', [za], { przed: 'CREATE VIEW sumy AS\n    SELECT klient, SUM(kwota) AS razem\n    FROM zamowienia GROUP BY klient;' }),
    16: S('B', 'Widok na widoku. Co zwróci zapytanie?', ['Olek', 'Ala', 'Ala, Olek', 'Nic'], 'Pierwszy widok liczy sumy 80 i 20, a drugi zostawia te od 50.', 'SELECT klient FROM stali', [za], { przed: 'CREATE VIEW sumy AS\n    SELECT klient, SUM(kwota) AS razem\n    FROM zamowienia GROUP BY klient;\nCREATE VIEW stali AS SELECT klient FROM sumy WHERE razem >= 50;' }),
    17: S('A', 'Widok zmaterializowany bez odświeżenia. Co zwróci zapytanie?', ['3', '4', '1', '0'], 'Pokazuje wynik zapisany przy tworzeniu. REFRESH dałby 4.', 'SELECT ile FROM licznik', [za], { przed: "CREATE MATERIALIZED VIEW licznik AS\n    SELECT COUNT(*) AS ile FROM zamowienia;\nINSERT INTO zamowienia VALUES (4, 'Ewa', 90, 'nowe');" }),
    18: S('D', 'A po odświeżeniu?', ['3', '0', '1', '4'], 'REFRESH liczy zapytanie od nowa i podmienia zapisany wynik.', 'SELECT ile FROM licznik', [za], { przed: "CREATE MATERIALIZED VIEW licznik AS\n    SELECT COUNT(*) AS ile FROM zamowienia;\nINSERT INTO zamowienia VALUES (4, 'Ewa', 90, 'nowe');\nREFRESH MATERIALIZED VIEW licznik;" }),
    19: B('C', 'Czemu ostatnie polecenie się nie uda?', ['Tabela ma za mało kolumn', 'ADD COLUMN nic nie zmienił', 'Widok zapamiętał stare kolumny', 'Widok trzeba najpierw odświeżyć przez REFRESH'], 'Gwiazdka została zamieniona na listę kolumn w chwili tworzenia widoku.', 'CREATE TABLE klienci (id INT, imie VARCHAR(20));\nCREATE VIEW wszystko AS SELECT * FROM klienci;\nALTER TABLE klienci ADD COLUMN telefon VARCHAR(12);\nSELECT telefon FROM wszystko'),
    20: B('D', 'Czemu nie można usunąć kolumny?', ['Tabela jest pusta', 'Brakuje COMMIT', 'Kolumna ma zły typ', 'Korzysta z niej widok'], 'Najpierw zmień widok przez CREATE OR REPLACE, potem usuń kolumnę.', 'CREATE TABLE klienci (id INT, imie VARCHAR(20), telefon VARCHAR(12));\nCREATE VIEW kontakty AS SELECT imie, telefon FROM klienci;\nALTER TABLE klienci DROP COLUMN telefon'),
    21: S('C', 'Zmieniona definicja. Co zwróci zapytanie?', ['2, 3', '1', '1, 3', '1, 2, 3'], 'CREATE OR REPLACE podmienił warunek. Od 30 zł są zamówienia 1 i 3.', 'SELECT nr FROM wybrane ORDER BY nr', [za], { przed: "CREATE VIEW wybrane AS\n    SELECT nr FROM zamowienia WHERE stan = 'oplacone';\nCREATE OR REPLACE VIEW wybrane AS\n    SELECT nr FROM zamowienia WHERE kwota >= 30;" }),
    22: S('A', 'Widok czyści dane. Co zwróci zapytanie?', ['1', '0', '2', 'NULL'], 'W tabeli jest „ Ala ” ze spacjami, a widok pokazuje „ala”.', "SELECT COUNT(*) FROM czyste WHERE imie = 'ala'", [tab('osoby', 'imie VARCHAR(20)', [[' Ala '], ['Olek']])], { przed: 'CREATE VIEW czyste AS\n    SELECT LOWER(TRIM(imie)) AS imie FROM osoby;' }),
    23: S('C', 'Usunięto widok. Ile zamówień zostało w tabeli?', ['0', '1', '3', '2'], 'DROP VIEW kasuje definicję, a nie dane.', 'SELECT COUNT(*) FROM zamowienia', [za], { przed: opl + '\nDROP VIEW oplacone;' }),
    24: B('D', 'Czemu ostatnie polecenie się nie uda?', ['Tabela nie istnieje', 'Widok jest pusty', 'Brakuje klucza głównego', 'Nazwa jest już zajęta przez widok'], 'Widoki i tabele mają wspólną przestrzeń nazw. Do zmiany służy CREATE OR REPLACE.', 'CREATE TABLE t (a INT);\nCREATE VIEW v AS SELECT a FROM t;\nCREATE VIEW v AS SELECT a + 1 AS b FROM t'),
    25: S('D', 'Dwie tabele w jednym widoku. Co zwróci zapytanie?', ['2', '3', '1', '4'], 'UNION ALL zostawia wszystkie wiersze, także dwa takie same z różnych lat.', 'SELECT COUNT(*) FROM wszystkie', [tab('z2025', 'kwota INT', [[10], [70]]), tab('z2026', 'kwota INT', [[70], [5]])], { przed: 'CREATE VIEW wszystkie AS\n    SELECT kwota FROM z2025 UNION ALL SELECT kwota FROM z2026;' }),
    26: Q('B', 'Zapytanie użyjesz raz, ale jest długie. Widok czy WITH?', ['Widok', 'WITH', 'Tabela', 'Widok zmaterializowany z codziennym odświeżaniem'], 'Widok zostaje w bazie i ktoś będzie musiał o nim pamiętać.'),
    27: Q('C', 'Ta sama reguła „aktywny klient” jest w ośmiu zapytaniach. Co zrobić?', ['Dodać komentarz', 'Skopiować dziewiąty raz', 'Zapisać ją w widoku', 'Wysłać definicję do zespołu e-mailem'], 'Po zmianie reguły poprawiasz jedno miejsce.'),
    28: Q('B', 'Gdzie trzymać definicje widoków?', ['Tylko w bazie produkcyjnej', 'W migracjach, w repozytorium', 'W notatkach administratora', 'W komentarzu nad zapytaniem w Javie'], 'Inaczej baza testowa i produkcyjna będą się różnić i nikt nie zauważy.'),
    29: Q('A', 'Flyway: plik R__widoki.sql. Kiedy się uruchomi?', ['Po każdej zmianie jego treści', 'Tylko raz', 'Codziennie w nocy', 'Przed każdym zapytaniem do widoku'], 'Migracje R są powtarzalne, więc pasują do CREATE OR REPLACE VIEW.'),
    30: Q('C', 'Czemu SELECT * w widoku to zły pomysł?', ['Jest zabronione', 'Zwraca jeden wiersz', 'Nie widać, co pokazuje, a nowe kolumny nie dojdą', 'Kolumny za każdym razem mają inną kolejność'], 'Po odtworzeniu widoku może też nagle ujawnić poufną kolumnę.'),
    31: Q('B', 'Czy ORDER BY w widoku gwarantuje kolejność w SELECT * FROM widok?', ['Tak', 'Nie, sortuj w zapytaniu do widoku', 'Tylko rosnącą', 'Tak, o ile tabela ma klucz główny'], 'W widoku ma sens razem z LIMIT, bo wybiera, które wiersze zostaną.'),
    32: Q('D', 'Widok zwraca zawyżone sumy. Najczęstsza przyczyna?', ['Brak REFRESH', 'Zła nazwa widoku', 'Za dużo kolumn', 'JOIN powtarza wiersze'], 'Ustal, co oznacza jeden wiersz widoku, i zapisz to w komentarzu.'),
    33: Q('C', 'Raport potrzebuje daty podanej przez użytkownika. Co zrobić z widokiem?', ['Tworzyć nowy widok dla każdej daty', 'Wpisać datę w definicję', 'Pokazać kolumnę z datą i filtrować w zapytaniu', 'Wstawić ? w CREATE VIEW'], 'Definicja widoku nie przyjmuje parametrów. Filtr z zewnątrz działa tak samo szybko.'),
    34: Q('A', 'Widok liczy sumę wszystkich lat, a Ty potrzebujesz tylko maja. Czemu filtr z zewnątrz nie pomoże?', ['Dni zniknęły w GROUP BY', 'Widoku nie da się filtrować', 'Maj trzeba zapisać liczbą', 'Filtr działa dopiero po ORDER BY w widoku'], 'Grupuj w widoku po miesiącu, wtedy można go wybrać.'),
    35: Q('B', 'Widok ma funkcję okna po całej tabeli, a pytasz o jednego klienta. Czemu to wolne?', ['Okna zawsze trwają minutę', 'Baza często musi policzyć okno dla wszystkich', 'Klient nie ma indeksu', 'Widok zapisuje najpierw wynik na dysku'], 'Filtr przed oknem zmieniłby numery wierszy, więc baza nie zawsze może go przesunąć.'),
    36: Q('C', 'Co znaczy „przesunięcie filtra” (predicate pushdown)?', ['Filtr działa na końcu', 'Filtr przechodzi do Javy', 'Warunek z zewnątrz trafia do środka widoku', 'Warunek z definicji widoku zostaje pominięty'], 'Dzięki temu WHERE klient = ? na widoku użyje indeksu tabeli.'),
    37: Q('A', 'Zapytanie do widoku jest wolne. Gdzie szukać przyczyny?', ['W planie EXPLAIN, który pokaże prawdziwe tabele', 'W nazwie widoku', 'W liczbie kolumn wyniku', 'W dacie ostatniego odświeżenia zwykłego widoku'], 'Plan rozwija definicję i pokazuje, co baza naprawdę czyta.'),
    38: Q('C', 'Widok na widoku na widoku, a Ty potrzebujesz jednej kolumny. Ryzyko?', ['Błąd składni', 'Utrata danych', 'Baza robi złączenia, których nie potrzebujesz', 'Kolumna zmieni nazwę na każdym poziomie'], 'Czasem baza usunie zbędny LEFT JOIN, ale nie zawsze. Napisz prostsze zapytanie.'),
    39: Q('D', 'Jak założyć indeks na zwykłym widoku w PostgreSQL?', ['CREATE INDEX na widoku', 'Dodać PRIMARY KEY', 'Użyć DISTINCT', 'Nie da się, zakłada się go na tabeli'], 'Widok nie ma danych, więc nie ma czego indeksować. Zmaterializowany już może mieć indeks.'),
    40: Q('B', 'Kiedy wybrać widok zmaterializowany?', ['Gdy dane muszą być co do sekundy', 'Gdy zapytanie jest ciężkie, a dane mogą być trochę stare', 'Gdy tabela ma dziesięć wierszy', 'Gdy chcesz zapisywać dane przez widok'], 'Np. ranking sprzedaży odświeżany co godzinę.'),
    41: Q('A', 'Raport z widoku zmaterializowanego różni się od tabeli. Pierwsze pytanie?', ['Kiedy był odświeżony?', 'Kto go utworzył?', 'Ile ma kolumn?', 'Czy użytkownik ma nową wersję przeglądarki?'], 'Pokazuj na raporcie „dane z godziny 6:00”, a zgłoszeń będzie mniej.'),
    42: Q('B', 'REFRESH MATERIALIZED VIEW w PostgreSQL. Co z osobami, które czytają widok?', ['Nic', 'Czekają do końca odświeżania', 'Widzą puste dane', 'Dostają błąd braku uprawnień'], 'CONCURRENTLY pozwala czytać stare dane w trakcie.'),
    43: Q('A', 'Czego wymaga REFRESH … CONCURRENTLY?', ['Indeksu unikalnego na widoku', 'Pustej tabeli', 'Wyłączenia aplikacji', 'Dwóch kopii tej samej bazy danych'], 'Po nim baza rozpoznaje, które wiersze się zmieniły.'),
    44: Q('B', 'Kto odświeża widok zmaterializowany w PostgreSQL?', ['Baza po każdym INSERT', 'Ty: zadanie okresowe lub polecenie', 'Pierwszy użytkownik rano', 'Nikt, odświeża się przy każdym SELECT'], 'Np. pg_cron albo @Scheduled w aplikacji.'),
    45: Q('C', 'Dwie instancje aplikacji odświeżają ten sam widok co minutę. Co zrobić?', ['Dodać trzecią', 'Usunąć widok', 'Zadbać, by robiła to jedna, np. blokadą', 'Ustawić w obu tę samą sekundę'], 'ShedLock lub blokada doradcza w PostgreSQL wybierze jedną.'),
    46: Q('D', 'MySQL nie ma widoków zmaterializowanych. Czym je zastąpić?', ['Zwykłym widokiem', 'DISTINCT', 'Większą pamięcią', 'Tabelą z wynikiem, odświeżaną zadaniem'], 'Usuwasz i wstawiasz podsumowanie w jednej transakcji i zapisujesz czas.'),
    47: Q('C', 'Tabela podsumowań dopisywana codziennie. Czemu przeliczać też kilka ostatnich dni?', ['Dla pewności składni', 'Żeby zwiększyć tabelę', 'Bo wczorajsze zamówienia mogły się zmienić', 'Bo baza usuwa stare podsumowania'], 'Zwrot z wczoraj zmienia wczorajszą sumę.'),
    48: Q('B', 'Użytkownik ma prawo do widoku, ale nie do tabeli. Czy przeczyta widok w PostgreSQL?', ['Nie', 'Tak, działa prawo właściciela widoku', 'Tylko pierwszą kolumnę', 'Tak, ale tylko bez warunku WHERE'], 'Od wersji 15 można to odwrócić opcją security_invoker.'),
    49: Q('B', 'Widok pokazuje „tylko moje zamówienia” według stałego numeru klienta 5. Co z klientem 6?', ['Zobaczy swoje', 'Zobaczy zamówienia klienta 5', 'Zobaczy wszystkie', 'Dostanie błąd braku uprawnień'], 'Definicja nie zna zalogowanej osoby. Potrzebny filtr w aplikacji albo zabezpieczenia wierszy (RLS).'),
    50: Q('A', 'Widok ukrywa PESEL, a aplikacja łączy się kontem z prawem do tabeli. Co to daje?', ['Porządek, ale nie zabezpieczenie', 'Pełną ochronę', 'Szyfrowanie numeru', 'Ochronę przed SQL Injection w całej aplikacji'], 'Błąd w kodzie nadal może przeczytać tabelę. Konto powinno mieć tylko potrzebne prawa.'),
    51: Q('D', 'Maskowanie: „*** 200” zamiast numeru telefonu. Gdzie je zrobić, by dotyczyło każdego raportu?', ['W Excelu', 'W CSS', 'W każdym raporcie osobno', 'W widoku, z którego czytają raporty'], 'Pełny numer w ogóle nie opuszcza bazy.'),
    52: Q('D', 'Widok prosty: WHERE stan = \'nowe\'. Przez niego ustawiasz stan na \'oplacone\'. Co z wierszem?', ['Usunie się z tabeli', 'Nic się nie zmieni', 'Będzie dwa razy', 'Zniknie z widoku, zostanie w tabeli'], 'WITH CHECK OPTION odrzuciłby taką zmianę.'),
    53: Q('A', 'Co robi WITH CHECK OPTION?', ['Odrzuca zapisy, których widok by nie pokazał', 'Sprawdza składnię', 'Liczy wiersze', 'Odświeża widok po każdym zapisie do tabeli'], 'Działa w PostgreSQL i MySQL dla widoków, przez które można zapisywać.'),
    54: Q('B', 'Zapis przez widok z JOIN jest konieczny. Co go umożliwi?', ['DISTINCT', 'Wyzwalacz INSTEAD OF', 'ORDER BY', 'Dodanie klucza głównego do widoku'], 'Ty opisujesz, co zrobić z tabelami. Zwykle prościej zapisać wprost do nich.'),
    55: Q('B', 'Czemu w kodzie zwykle zapisuje się do tabel, a nie przez widoki?', ['Widoki są płatne', 'Od razu widać, co się zmienia', 'Widok gubi polskie litery', 'Tabele przyjmują więcej kolumn'], 'Mniej zależy też od tego, jaka to baza.'),
    56: Q('D', 'Zmieniasz nazwę tabeli, a stary program zostanie jeszcze miesiąc. Co mu pomoże?', ['Kopia tabeli', 'Zmiana hasła', 'Drugi serwer', 'Widok pod starą nazwą'], 'Czyta te same dane. Po miesiącu widok można usunąć.'),
    57: Q('A', 'Jak sprawdzić, że nikt już nie używa starego widoku?', ['Przejrzeć log zapytań lub statystyki', 'Zapytać jedną osobę', 'Usunąć i czekać na telefon', 'Policzyć wiersze, które widok zwraca'], 'Można też na dzień zmienić mu nazwę, bo łatwo to cofnąć.'),
    58: Q('D', 'PostgreSQL: CREATE OR REPLACE VIEW z usuniętą kolumną daje błąd. Czemu?', ['Nie ma takiego polecenia', 'Widok jest otwarty', 'Kolumna ma dane', 'Można tylko dodać kolumny na końcu'], 'Trzeba użyć DROP VIEW i CREATE VIEW, najlepiej w jednej transakcji.'),
    59: Q('B', 'Po DROP VIEW i CREATE VIEW raporty dostają odmowę. Co zniknęło?', ['Dane', 'Nadane uprawnienia', 'Indeksy tabeli', 'Klucz główny widoku'], 'GRANT trzeba powtórzyć. OR REPLACE je zachowuje.'),
    60: Q('A', 'DROP TABLE zamowienia CASCADE, a z tabeli korzystają widoki. Skutek?', ['Znikną też te widoki', 'Błąd', 'Widoki zachowają dane', 'Widoki przejdą na inną tabelę'], 'Bez CASCADE baza odmówi i to jest przydatne ostrzeżenie.'),
    61: Q('C', 'Zmiana nazwy kolumny: widok w PostgreSQL i w H2. Co się stanie?', ['W obu przestanie działać', 'W obu zadziała', 'W PostgreSQL zadziała, w H2 nie', 'W obu kolumna dostanie nową nazwę'], 'PostgreSQL pamięta kolumnę, a H2 tekst zapytania. Testuj na tej bazie, której używasz.'),
    62: Q('C', 'Jak szybko sprawdzić po migracji, że widok działa?', ['COUNT(*) na wszystkich', 'Otworzyć definicję', 'SELECT * FROM widok WHERE FALSE', 'Uruchomić REFRESH na każdym widoku'], 'Nie pobiera danych, a wykryje brakującą kolumnę.'),
    63: Q('D', 'Skąd w Javie wziąć listę widoków?', ['Z pliku pom.xml', 'Z ResultSetMetaData', 'Z getCatalogs()', 'Z getTables(…, new String[]{"VIEW"})'], 'DatabaseMetaData działa podobnie w różnych bazach. Definicję pokaże INFORMATION_SCHEMA.VIEWS.'),
    64: Q('A', 'Czy @Entity może wskazywać na widok?', ['Tak, najlepiej tylko do odczytu', 'Nie', 'Tylko w MySQL', 'Tak, a Hibernate sam odświeży jego definicję'], 'Dodaj @Immutable i wskaż kolumnę, która jednoznacznie rozróżnia wiersze.'),
    65: Q('C', 'Encja na widoku bez niepowtarzalnego id. Co się dzieje?', ['Błąd startu', 'Brak danych', 'Hibernate pokaże kilka razy ten sam obiekt', 'Hibernate doda do widoku kolumnę id'], 'Wiersze o tym samym id uważa za jedną rzecz.'),
    66: Q('C', 'ddl-auto=update i encja na widoku. Co może się zdarzyć w pustej bazie testowej?', ['Nic', 'Powstanie widok', 'Hibernate utworzy zwykłą tabelę o tej nazwie', 'Hibernate usunie wszystkie pozostałe widoki'], 'Schemat z widokami lepiej zakładać migracjami.'),
    67: Q('C', 'Widok czy metoda w repozytorium Javy z tym samym SQL?', ['Zawsze widok', 'Zawsze Java', 'Widok, gdy z zapytania korzysta kilka programów', 'Java, gdy zapytanie ma więcej niż jeden JOIN'], 'Dla jednego programu zapytanie w kodzie łatwiej zmienić i przetestować razem z nim.'),
    68: Q('A', 'Zmieniasz widok używany przez trzy zespoły. Co zrobić najpierw?', ['Sprawdzić, kto z niego korzysta', 'Zmienić i poczekać', 'Usunąć stary', 'Zmienić nazwy wszystkich jego kolumn'], 'Widok to umowa z odbiorcami, jak API. Dodawaj kolumny, a usuwaj po uprzedzeniu.'),
    69: Q('B', 'Duża zmiana widoku bez psucia raportów. Jak?', ['W nocy i po cichu', 'Nowy widok obok starego, potem przejście', 'Zmienić tabelę', 'Odebrać raportom uprawnienia do widoku'], 'Np. sprzedaz_v2. Oba działają, dopóki wszyscy nie przejdą.'),
    70: Q('C', 'Jak opisać widok, żeby następna osoba wiedziała, co pokazuje?', ['Długą nazwą kolumny', 'W osobnym e-mailu', 'COMMENT ON VIEW i jawne kolumny', 'Dodać wiersz z opisem do tabeli'], 'Napisz, czym jest jeden wiersz i czego widok nie obejmuje, np. zwrotów.'),
    71: Q('D', 'Metabase lub Excel czyta wprost z tabel aplikacji. Czemu lepsze są widoki?', ['Są szybsze', 'Mają wykresy', 'Nie wymagają hasła', 'Tabele można zmieniać bez psucia raportów'], 'Widok zachowuje stare nazwy kolumn, nawet gdy pod spodem wszystko się zmieni.'),
    72: Q('A', 'Ciężkie raporty z widoków spowalniają sklep. Dobry ruch?', ['Skierować je do kopii bazy do odczytu', 'Dodać więcej widoków', 'Uruchamiać je częściej', 'Zmienić nazwy widoków na krótsze'], 'Widok zużywa te same zasoby co zapytanie, więc raport walczy z klientami sklepu.'),
    73: Q('D', 'Widok aktywnych produktów ukrywa usunięte. Co nadal trzeba robić uważnie?', ['Nic', 'Sortować po nazwie', 'Odświeżać widok', 'Zapytania, które czytają wprost tabelę'], 'Ktoś może sięgnąć do tabeli i zapomnieć o warunku.'),
    74: Q('C', 'Widok kontrolny „błędne zamówienia”. Kiedy jest dobrze?', ['Gdy ma dużo wierszy', 'Gdy ma jeden wiersz', 'Gdy jest pusty', 'Gdy liczba wierszy rośnie razem ze sprzedażą'], 'Można go sprawdzać codziennie i wysłać powiadomienie, gdy coś się pojawi.'),
    75: Q('B', 'UNION czy UNION ALL w widoku łączącym zamówienia z dwóch lat?', ['UNION', 'UNION ALL', 'Obojętnie', 'UNION, a potem DISTINCT dla pewności'], 'UNION usuwa jednakowe wiersze, więc mógłby zgubić dwa różne zamówienia bez numeru.'),
    76: Q('C', 'Widok zwraca kolumnę o nazwie „?column?” lub „A + B”. Czego zabrakło?', ['GROUP BY', 'Indeksu', 'Nazwy po AS', 'Typu kolumny w tabeli źródłowej'], 'Każde wyliczenie w widoku nazwij, bo inni będą się do niego odwoływać.'),
    77: Q('C', 'Widok liczy wiek z daty urodzenia. Zaleta wobec kolumny wiek?', ['Mniej miejsca na ekranie', 'Można go zmienić ręcznie', 'Zawsze jest aktualny', 'Da się po nim szybciej szukać'], 'Kolumna wiek zestarzałaby się bez Twojej zmiany.'),
    78: Q('D', 'Wyliczenie z jednego wiersza, np. brutto. Widok czy kolumna GENERATED?', ['Tylko widok', 'Tylko Java', 'Żadne', 'GENERATED, gdy chcesz po niej szukać z indeksem'], 'Obie nie pozwolą, by brutto rozjechało się z netto.'),
    79: Q('A', 'Czym różni się widok od CREATE TABLE … AS SELECT?', ['Tabela to kopia z jednej chwili', 'Niczym', 'Widok jest kopią', 'Tabela sama się odświeża po każdej zmianie'], 'Nowe zamówienia zobaczysz tylko w widoku.'),
    80: Q('D', 'Widok tymczasowy: CREATE TEMP VIEW w PostgreSQL. Jak długo istnieje?', ['Zawsze', 'Do północy', 'Do pierwszego SELECT', 'Do końca połączenia'], 'Dobry do ręcznej analizy. W aplikacji z pulą połączeń łatwo się na nim potknąć.'),
    81: Q('D', 'Ile kosztuje samo utworzenie zwykłego widoku na tabeli z miliardem wierszy?', ['Godziny', 'Miejsce na miliard wierszy', 'Tyle co kopia tabeli', 'Prawie nic, zapisuje się tekst'], 'Koszt płacisz przy każdym odczycie. Zmaterializowany płaci przy tworzeniu.'),
    82: Q('D', 'Dwa razy odczytujesz zwykły widok w jednym raporcie i liczby się różnią. Czemu?', ['Widok się zepsuł', 'Brak indeksu', 'Błąd zaokrągleń', 'Ktoś zmienił dane między odczytami'], 'Odczytaj raz albo w jednej transakcji o odpowiednim poziomie izolacji.'),
    83: Q('A', 'Test widoku: co sprawdzić?', ['Czy pokazuje dobre wiersze i pomija złe', 'Czy ma długą nazwę', 'Czy baza się uruchamia', 'Czy tabela źródłowa ma dokładnie tyle samo wierszy'], 'Przygotuj po jednym wierszu z każdego stanu, także zwrot i brak klienta.'),
    84: Q('D', 'Nazwa widoku: jak odróżnić go od tabeli?', ['Nie wolno', 'Cyfrą na początku', 'Wielkimi literami w cudzysłowie', 'Ustaloną w zespole zasadą, np. r_ dla raportów'], 'Sam przedrostek v_ mówi mało. Ważniejsze, by nazwa opisywała zawartość.'),
    85: Q('D', 'Czy widok chroni przed SQL Injection?', ['Tak', 'Tak, gdy ma WHERE', 'Tak, w PostgreSQL', 'Nie, zapytanie do widoku też trzeba parametryzować'], 'Sklejony tekst jest groźny niezależnie od tego, czy czytasz tabelę, czy widok.'),
    86: Q('B', 'Funkcja w bazie zamiast widoku. Co zyskujesz?', ['Brak uprawnień', 'Parametry', 'Automatyczny indeks', 'Zapis danych na dysku'], 'Np. zakupy_klienta(5). Trudniej ją jednak łączyć i zoptymalizować.'),
    87: Q('C', 'CREATE VIEW kończy się błędem „nie ma kolumny”. Kiedy baza sprawdza definicję?', ['Nigdy', 'Przy pierwszym SELECT', 'Przy tworzeniu', 'Dopiero przy odświeżeniu statystyk'], 'Dlatego tabela musi powstać przed widokiem, a w skrypcie liczy się kolejność.'),
    88: Q('B', 'Widoki A i B: B korzysta z A. W jakiej kolejności je usuwać?', ['A, potem B', 'B, potem A', 'Dowolnie', 'Oba naraz, bo inaczej się nie da'], 'Odwrotnie niż przy tworzeniu. DROP VIEW A bez CASCADE odmówi.'),
    89: Q('A', 'pg_dump i widok zmaterializowany. Co trafia do kopii?', ['Definicja, a dane liczą się przy odtworzeniu', 'Nic', 'Tylko dane', 'Zwykły widok o tej samej nazwie'], 'Odtwarzanie może więc trwać dłużej, niż wskazuje rozmiar pliku.'),
    90: Q('A', 'Pytanie „top 10 klientów” pada tysiąc razy na minutę. Co jest rozsądne?', ['Zapisany wynik odświeżany co minutę', 'Zwykły widok', 'Widok na widoku', 'Osobne połączenie dla każdego pytania'], 'Widok zmaterializowany, tabela podsumowań lub pamięć podręczna aplikacji.'),
    91: Q('C', 'Rekrutacja: „widok a tabela?”', ['Widok jest szybszy', 'Tabela jest nowsza', 'Tabela trzyma dane, widok trzyma zapytanie', 'Widok trzyma dane, ale tylko do odczytu'], 'Dodaj, że zmiana danych w tabeli jest od razu widoczna w widoku.'),
    92: Q('C', 'Rekrutacja: „widok a widok zmaterializowany?”', ['To samo', 'Zmaterializowany ma mniej kolumn', 'Zwykły liczy na nowo, drugi zapisuje wynik', 'Zwykły zapisuje wynik, drugi liczy na nowo'], 'Wymiana: szybszy odczyt za starsze dane i koszt odświeżania.'),
    93: Q('C', 'Rekrutacja: „po co widoki?”', ['Dla przyspieszenia', 'Dla kopii zapasowej', 'Jedna definicja, mniej kolumn, stabilne nazwy', 'Żeby zapisywać dane do kilku tabel naraz'], 'Wspomnij o wadzie: łańcuch widoków ukrywa kosztowne złączenia.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['Zwykły widok wymaga REFRESH', 'Widok może używać innego widoku', 'DROP VIEW nie usuwa danych', 'Widok może mieć mniej kolumn niż tabela'], 'REFRESH dotyczy tylko widoku zmaterializowanego.'),
    95: Q('B', 'Który opis pasuje do widoku?', ['Zdjęcie', 'Okno', 'Zapasowy klucz', 'Szuflada z kopią dokumentów'], 'Pokazuje to, co jest po drugiej stronie teraz. Zdjęcie to widok zmaterializowany.'),
    96: Q('D', '„Po dodaniu widoku raport trwa tyle samo”. Co odpowiesz?', ['Widok jest zepsuty', 'Trzeba dwóch widoków', 'Trzeba go uruchomić drugi raz', 'Tak ma być, sprawdźmy plan i indeksy'], 'Widok skrócił zapis zapytania, a nie pracę bazy.'),
    97: Q('A', '„Nowa kolumna nie pojawia się w raporcie”. Co podejrzewasz?', ['Widok utworzony wcześniej z SELECT *', 'Brak danych', 'Zły język bazy', 'Za małą liczbę wierszy w tabeli'], 'Podmień definicję przez CREATE OR REPLACE i wypisz kolumny.'),
    98: Q('B', 'Ułóż zmianę kolumny, z której korzysta widok.', ['Usunąć kolumnę, potem sprawdzić', 'Dodać nową, zmienić widok, usunąć starą', 'Usunąć widok i tabelę', 'Zmienić raporty, a tabelę i widok zostawić'], 'Raporty czytają cały czas, bo widok ma te same nazwy na zewnątrz.'),
    99: Q('A', 'Co wybierzesz do „dział obsługi ma widzieć klienta bez numeru PESEL”?', ['Widok bez tej kolumny i GRANT tylko na widok', 'SELECT * i prośbę o dyskrecję', 'Kopię tabeli raz w roku', 'Ukrycie kolumny na stronie przez CSS'], 'Dane, których konto nie może przeczytać, nie wyciekną przez błąd w programie.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Widok to szybsza tabela', 'Widok porządkuje dostęp do danych, a nie przyspiesza', 'Widok zastępuje kopię zapasową', 'Widoku używa się tylko do zapisu danych'], 'Do przyspieszania są indeksy i wyniki policzone wcześniej.'),
  },
  grafiki: [
    { plik: 'q-okno', pytania: [2, 8, 12, 92], svg: ['tabele', { title: 'Do tabeli doszło zamówienie 4. Co pokażą widoki?',
      alt: 'Tabela ma cztery zamówienia. Zwykły widok liczy cztery. Widok zmaterializowany nadal pokazuje trzy, do odświeżenia.',
      tables: [{ name: 'zamowienia', cols: ['nr', 'kiedy dodane'], rows: [[1, 'wczoraj'], [2, 'wczoraj'], [3, 'wczoraj'], [4, 'przed chwilą']], mark: { 3: 'host' } }, { name: 'SELECT COUNT(*) przez', cols: ['co', 'wynik'], rows: [['zwykły widok', 4], ['zmaterializowany', 3], ['po REFRESH', 4]], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'ok' }, tone: 'vio' }], arrow: 'pytanie', note: 'Zwykły widok zawsze sięga do tabeli. Zmaterializowany czyta zapisany wynik.' }] },
    { plik: 'q-prawa', pytania: [5, 48, 50, 99], svg: ['warstwy', { title: 'Konto raportów ma GRANT SELECT tylko na widok',
      alt: 'Odczyt widoku działa. Odczyt tabeli, odczyt numeru PESEL i usuwanie wierszy kończą się odmową.',
      rows: [{ name: 'SELECT z widoku', desc: 'id i imie, bez numeru PESEL', tag: 'wolno', tone: 'ok' }, { name: 'SELECT pesel', desc: 'wprost z tabeli klienci', tag: 'odmowa', tone: 'no' }, { name: 'SELECT * z tabeli', desc: 'obejście widoku', tag: 'odmowa', tone: 'no' }, { name: 'DELETE z tabeli', desc: 'konto tylko do czytania widoku', tag: 'odmowa', tone: 'no' }], note: 'Chroni brak praw do tabeli. Sam widok tylko pokazuje mniej kolumn.' }] },
    { plik: 'q-zapis', pytania: [6, 7, 54], svg: ['tabele', { title: 'Zapis przez widok: czy wiadomo, który wiersz zmienić?',
      alt: 'Widok z sumą Ali 80 powstał z dwóch zamówień, 50 i 30. Nie wiadomo, jak zmienić sumę na 100.',
      tables: [{ name: 'zamowienia', cols: ['nr', 'klient', 'kwota'], rows: [[1, 'Ala', 50], [3, 'Ala', 30], [2, 'Olek', 20]], mark: { 0: 'host', 1: 'host' } }, { name: 'sumy (GROUP BY)', cols: ['klient', 'razem'], rows: [['Ala', 80], ['Olek', 20]], cell: { '0,1': 'no' }, tone: 'vio' }], arrow: 'zwiń', note: 'UPDATE sumy SET razem = 100: dodać do zamówienia 1 czy 3? Baza odmawia.' }] },
    { plik: 'q-gwiazdka', pytania: [19, 30, 97], svg: ['przeplyw', { title: 'CREATE VIEW wszystko AS SELECT * FROM klienci',
      alt: 'Przy tworzeniu gwiazdka zamienia się w kolumny id i imie. Potem do tabeli dochodzi telefon. Widok nadal zna tylko id i imie.',
      steps: [{ code: 'CREATE VIEW', lines: ['* zmienia się', 'w: id, imie'], tone: 'vio' }, { code: 'ADD COLUMN', lines: ['tabela ma już', 'telefon'], tone: 'net' }, { code: 'widok', lines: ['nadal zna', 'id, imie'], tone: 'host' }, { code: 'SELECT telefon', lines: ['z widoku:', 'błąd'], tone: 'no' }], note: 'Naprawia to CREATE OR REPLACE VIEW, najlepiej z wypisanymi kolumnami.' }] },
    { plik: 'q-lancuch', pytania: [10, 38, 37], svg: ['warstwy', { title: 'Jedno krótkie pytanie, a pod spodem…',
      alt: 'SELECT ile FROM raport prowadzi do widoków sumy i liczby, a każdy z nich czyta całą tabelę zakupy.',
      rows: [{ name: 'SELECT ile', desc: 'FROM raport: wygląda na lekkie', tag: '1 kolumna', tone: 'net' }, { name: 'widok raport', desc: 'klienci JOIN sumy JOIN liczby', tag: '2 złączenia', tone: 'vio' }, { name: 'widok sumy', desc: 'grupuje całą tabelę zakupy', tag: '1. odczyt', tone: 'host' }, { name: 'widok liczby', desc: 'grupuje całą tabelę zakupy jeszcze raz', tag: '2. odczyt', tone: 'no' }], note: 'EXPLAIN rozwija widoki i pokazuje, ile razy czytana jest tabela.' }] },
  ],
};
