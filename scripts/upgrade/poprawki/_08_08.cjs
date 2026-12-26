// 08/08 DDL: tworzenie i zmiana tabel, DELETE/TRUNCATE/DROP, migracje, blokady, zgodnosc wersji
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const buty = "CREATE TABLE buty (id INT PRIMARY KEY, nazwa VARCHAR(20));\nINSERT INTO buty VALUES (1, 'kalosze'), (2, 'kapcie');\n";
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Po pół roku sklep chce trzymać kolor butów. W tabeli są już tysiące wierszy, a aplikacja działa bez przerwy. Jak dodać kolumnę i niczego nie popsuć? Poznasz polecenia, które budują i zmieniają tabele, oraz bezpieczną kolejność takich zmian.' },
    { naglowek: 'Czym jest DDL', nowyNaglowek: 'DDL zmienia budowę, nie dane', tekst: 'DDL (Data Definition Language) to polecenia o budowie bazy: `CREATE`, `ALTER`, `DROP`, `TRUNCATE`. DML to praca na wierszach: `INSERT`, `UPDATE`, `DELETE`. Zmiana budowy dotyka od razu wszystkich wierszy, więc pomyłka kosztuje więcej.' },
    { naglowek: 'DDL jako budowa regałów, DML jako układanie towaru', nowyNaglowek: 'Regały i towar', tekst: 'DDL stawia regał, dokłada półkę albo go rozbiera. DML układa na nim towar. Dołożenie pustej półki trwa chwilę. Zmiana szerokości wszystkich półek w pełnym magazynie wymaga zdjęcia towaru, a klienci w tym czasie czekają.' },
    { naglowek: 'TRUNCATE vs DROP vs DELETE — trzy stopnie „usuwania”', nowyNaglowek: 'Trzy rodzaje usuwania', tekst: 'Różnią się tym, co po nich zostaje:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Tabela ma 1000 butów. Co zostaje?',
      alt: 'DELETE z WHERE usuwa wybrane wiersze. DELETE bez WHERE i TRUNCATE usuwają wszystkie wiersze, tabela zostaje. DROP usuwa wiersze i tabelę.',
      tables: [{ name: 'po poleceniu', cols: ['polecenie', 'wiersze', 'tabela', 'uwaga'], rows: [['DELETE … WHERE', 'reszta', 'jest', 'wybrane wiersze'], ['DELETE', '0', 'jest', 'wiersz po wierszu'], ['TRUNCATE', '0', 'jest', 'wszystko naraz, szybko'], ['DROP', 'brak', 'nie ma', 'znika też budowa']], cell: { '3,2': 'no', '3,1': 'no', '0,1': 'ok' } }], note: 'TRUNCATE nie zna WHERE. Usuwa zawsze wszystko.' }] } },
    { naglowek: 'CREATE TABLE — definiowanie struktury', nowyNaglowek: 'Praktyka: tworzenie', tekst: 'Oprócz tabel powstają tak też indeksy, widoki i schematy:', kod: `CREATE TABLE buty (
    id        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nazwa     VARCHAR(50) NOT NULL,
    cena      DECIMAL(10,2) NOT NULL CHECK (cena > 0),
    utworzono TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS buty (id INT);     -- tabela już jest, więc nic się nie stanie

CREATE TABLE buty_kopia AS SELECT * FROM buty;   -- dane tak, klucze i reguły nie

CREATE INDEX ix_buty_nazwa ON buty (nazwa);
CREATE VIEW tanie_buty AS SELECT id, nazwa FROM buty WHERE cena < 100;` },
    { naglowek: 'ALTER TABLE — dodawanie, zmiana typu i usuwanie kolumny', nowyNaglowek: 'Praktyka: zmiana istniejącej tabeli', tekst: 'Stare wiersze muszą pasować do nowej budowy, inaczej baza odmówi:', kod: `ALTER TABLE buty ADD COLUMN kolor VARCHAR(20);                   -- stare wiersze mają NULL
ALTER TABLE buty ADD COLUMN sztuk INT NOT NULL DEFAULT 0;        -- stare wiersze mają 0
ALTER TABLE buty ADD COLUMN waga INT NOT NULL;                   -- błąd, gdy są wiersze

ALTER TABLE buty RENAME COLUMN nazwa TO model;
ALTER TABLE buty ALTER COLUMN model SET DATA TYPE VARCHAR(100);  -- dłuższy tekst: łatwo
ALTER TABLE buty ALTER COLUMN model SET DATA TYPE VARCHAR(5);    -- krótszy: błąd, gdy coś się nie mieści
ALTER TABLE buty ALTER COLUMN kolor SET NOT NULL;                -- najpierw uzupełnij puste

ALTER TABLE buty DROP COLUMN kolor;                              -- dane kolumny przepadają
ALTER TABLE buty RENAME TO obuwie;` },
    { naglowek: 'Jak bezpiecznie wykonać zmianę struktury tabeli', nowyNaglowek: 'Zmiana nazwy kolumny bez przerwy', tekst: 'Podczas wdrożenia działa naraz stara i nowa wersja aplikacji. Obie muszą znaleźć swoją kolumnę:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'nazwa zmienia się w model',
      alt: 'Dodaj nową kolumnę, zapisuj do obu, skopiuj stare dane, czytaj z nowej, na końcu usuń starą.',
      steps: [{ code: 'dodaj', lines: ['kolumna model', 'obok starej'], tone: 'net' }, { code: 'pisz do obu', lines: ['nowa wersja', 'aplikacji'], tone: 'vio' }, { code: 'kopiuj', lines: ['stare wiersze', 'partiami'], tone: 'vio' }, { code: 'czytaj nową', lines: ['stara już', 'niepotrzebna'], tone: 'host' }, { code: 'usuń starą', lines: ['tydzień', 'później'], tone: 'no' }], note: 'Do ostatniego kroku każdą zmianę można cofnąć bez utraty danych.' }] } },
    { naglowek: 'TRUNCATE TABLE vs DROP TABLE vs DELETE FROM', nowyNaglowek: 'Praktyka: plik migracji', tekst: 'Zmiany budowy zapisuje się w numerowanych plikach. Program (Flyway, Liquibase) uruchamia każdy raz i pamięta, co już zrobił:', kod: `-- V7__dodaj_kolor_butow.sql
ALTER TABLE buty ADD COLUMN kolor VARCHAR(20);

UPDATE buty SET kolor = 'czarny' WHERE kolor IS NULL;

ALTER TABLE buty ALTER COLUMN kolor SET NOT NULL;

-- Uruchomionego pliku już nie zmieniaj. Poprawkę zapisz jako V8.` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Katalog `db/migration` w projekcie Spring Boot.\n- Wdrożenie stoi, bo `ALTER TABLE` czeka na jedno długie zapytanie.\n- „U mnie działa”, bo ktoś dodał kolumnę ręcznie i nie zapisał migracji.\n- `ddl-auto=update` w Hibernate: dodaje kolumny, ale nie usuwa ani nie zmienia nazw.' },
    { naglowek: 'Pułapka: DROP TABLE na produkcji bez kopii zapasowej', nowyNaglowek: 'Pułapki', tekst: '- `DROP` w oknie podłączonym do złej bazy. Najpierw sprawdź, gdzie jesteś.\n- W MySQL, Oracle i H2 polecenie DDL samo zatwierdza transakcję. W PostgreSQL można je wycofać.\n- `CREATE TABLE IF NOT EXISTS` nie poprawi starej tabeli, tylko ją pominie.\n- `CASCADE` przy `DROP` usuwa też widoki i klucze obce innych tabel.\n- Zmiana typu na dużej tabeli może ją zablokować na minuty.\n- `TRUNCATE` w MySQL zeruje numerację, a w H2 i PostgreSQL trzeba dopisać `RESTART IDENTITY`.' },
    { naglowek: 'DROP TABLE bez zabezpieczenia', nowyNaglowek: 'Źle: wszystko naraz', tekst: 'Jeden skrypt, jedna szansa i brak drogi powrotnej:', kod: `ALTER TABLE buty RENAME COLUMN nazwa TO model;   -- stara wersja aplikacji zgłasza błędy
ALTER TABLE buty ADD COLUMN sztuk INT NOT NULL;  -- błąd: są wiersze, a nie ma wartości
DROP TABLE stare_zamowienia;                     -- „i tak nikt tego nie używa”` },
    { naglowek: 'Naprawa: transakcja z możliwością wycofania (w środowisku testowym)', nowyNaglowek: 'Dobrze: małe kroki, które można cofnąć', tekst: 'Najpierw zmień nazwę zamiast usuwać. Jeśli ktoś zgłosi błąd, wrócisz w sekundę:', kod: `ALTER TABLE buty ADD COLUMN model VARCHAR(50);
UPDATE buty SET model = nazwa WHERE model IS NULL;
ALTER TABLE buty ADD COLUMN sztuk INT NOT NULL DEFAULT 0;

ALTER TABLE stare_zamowienia RENAME TO do_usuniecia_2026_06;
-- miesiąc ciszy, kopia zapasowa sprawdzona, dopiero teraz:
DROP TABLE do_usuniecia_2026_06;` },
    { naglowek: 'Katalog: podstawowe polecenia DDL', nowyNaglowek: 'Ściąga', tekst: 'Najczęstsze polecenia i kody błędów:', kod: `CREATE TABLE t (…)                      DROP TABLE t
CREATE TABLE IF NOT EXISTS t (…)        DROP TABLE IF EXISTS t
CREATE TABLE t2 AS SELECT … FROM t      TRUNCATE TABLE t RESTART IDENTITY

ALTER TABLE t ADD COLUMN x INT          ALTER TABLE t DROP COLUMN x
ALTER TABLE t RENAME COLUMN x TO y      ALTER TABLE t RENAME TO u
ALTER TABLE t ALTER COLUMN x SET DATA TYPE BIGINT      MySQL: MODIFY COLUMN x BIGINT
ALTER TABLE t ALTER COLUMN x SET NOT NULL              … DROP NOT NULL
ALTER TABLE t ALTER COLUMN x SET DEFAULT 0             … DROP DEFAULT

w H2: 42S01 tabela już jest    42S02 nie ma tabeli
      42S21 kolumna już jest   42S22 nie ma kolumny   90107 ktoś jej używa` },
    { naglowek: 'Kiedy TRUNCATE, a kiedy DELETE, a kiedy DROP', nowyNaglowek: 'Którego usuwania użyć?', tekst: '- Część wierszy: `DELETE … WHERE`.\n- Pusta tabela przed testem lub importem: `TRUNCATE`.\n- Tabela niepotrzebna na zawsze: zmień nazwę, poczekaj, potem `DROP`.\n- Miliony starych wierszy z żywej tabeli: `DELETE` partiami, żeby nie blokować innych.' },
    { naglowek: 'Podsumowanie', tekst: '`CREATE` tworzy, `ALTER` zmienia, `DROP` usuwa razem z danymi. Zmianę zapisz w pliku migracji i sprawdź na kopii danych. Najpierw dodaj nowe, potem przełącz kod, a stare usuń na końcu. Taka kolejność działa także wtedy, gdy klienci właśnie robią zakupy.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz tabelę książek, sprawdź jej kolumny w INFORMATION_SCHEMA i spróbuj utworzyć ją drugi raz.', hint: 'Bez IF NOT EXISTS dostaniesz kod 42S01.', solution: P('', `String sql = "CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(100) NOT NULL, cena DECIMAL(10,2))";
System.out.println("pierwszy raz: " + db.attempt(sql)); // przyjęte
System.out.println("drugi raz: " + db.attempt(sql));    // odrzucone, kod 42S01
System.out.println("IF NOT EXISTS: " + db.attempt(sql.replace("TABLE", "TABLE IF NOT EXISTS"))); // przyjęte, nic nie zmienia
db.show("SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'KSIAZKI' ORDER BY ordinal_position");`) },
    2: { prompt: 'Dodaj trzy kolumny do tabeli z danymi: zwykłą, z DEFAULT i z NOT NULL bez wartości. Która się nie uda?', hint: 'Stare wiersze muszą dostać jakąś wartość.', solution: P(buty, `System.out.println("kolor: " + db.attempt("ALTER TABLE buty ADD COLUMN kolor VARCHAR(20)"));              // przyjęte
System.out.println("sztuk: " + db.attempt("ALTER TABLE buty ADD COLUMN sztuk INT DEFAULT 0 NOT NULL"));    // przyjęte
System.out.println("waga: " + db.attempt("ALTER TABLE buty ADD COLUMN waga INT NOT NULL"));                 // odrzucone, kod 23502
db.show("SELECT id, nazwa, kolor, sztuk FROM buty ORDER BY id"); // kolor null, sztuk 0`) },
    3: { prompt: 'Dodaj wymaganą kolumnę „kolor” w trzech krokach, żeby działało także na tabeli z danymi.', hint: 'ADD COLUMN, UPDATE, SET NOT NULL.', solution: P(buty, `db.run("ALTER TABLE buty ADD COLUMN kolor VARCHAR(20)");
System.out.println("za wcześnie: " + db.attempt("ALTER TABLE buty ALTER COLUMN kolor SET NOT NULL")); // odrzucone
System.out.println("uzupełnione: " + db.change("UPDATE buty SET kolor = 'nieznany' WHERE kolor IS NULL")); // 2
System.out.println("teraz: " + db.attempt("ALTER TABLE buty ALTER COLUMN kolor SET NOT NULL"));       // przyjęte
System.out.println("but bez koloru: " + db.attempt("INSERT INTO buty (id, nazwa) VALUES (3, 'sandały')")); // odrzucone, kod 23502`) },
    4: { prompt: 'Zmień typ kolumny: wydłuż tekst, skróć go i zamień na liczbę. Sprawdź dane przed każdą zmianą.', hint: 'MAX(LENGTH(kod)) powie, czy skrócenie się uda.', solution: P(`CREATE TABLE produkty (kod VARCHAR(10));
INSERT INTO produkty VALUES ('100'), ('20500');`, `db.show("SELECT MAX(LENGTH(kod)) AS najdluzszy FROM produkty"); // 5
System.out.println("VARCHAR(20): " + db.attempt("ALTER TABLE produkty ALTER COLUMN kod SET DATA TYPE VARCHAR(20)")); // przyjęte
System.out.println("VARCHAR(3): " + db.attempt("ALTER TABLE produkty ALTER COLUMN kod SET DATA TYPE VARCHAR(3)"));   // odrzucone, kod 22001
System.out.println("INT: " + db.attempt("ALTER TABLE produkty ALTER COLUMN kod SET DATA TYPE INT"));                 // przyjęte
db.show("SELECT SUM(kod) AS suma FROM produkty"); // 20600, teraz to liczby`) },
    5: { prompt: 'Porównaj DELETE, TRUNCATE i TRUNCATE z RESTART IDENTITY: jaki numer dostanie następny wiersz?', hint: 'Po każdym czyszczeniu wstaw jeden wiersz i odczytaj id.', solution: P('CREATE TABLE goscie (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(20));', `for (String clean : List.of("DELETE FROM goscie", "TRUNCATE TABLE goscie", "TRUNCATE TABLE goscie RESTART IDENTITY")) {
    db.run("INSERT INTO goscie (imie) VALUES ('Ala'), ('Olek')");
    db.run(clean);
    db.run("INSERT INTO goscie (imie) VALUES ('Ewa')");
    System.out.println(clean);
    db.show("SELECT id FROM goscie"); // 3, 6, 1
}
// W MySQL sam TRUNCATE też zacząłby od 1.`) },
    6: { prompt: 'Spróbuj wyczyścić przez TRUNCATE tabelę, na którą wskazuje klucz obcy. Zrób to poprawnie w testach.', hint: 'Kod 90106 w H2. Najpierw wyczyść tabelę, która wskazuje, albo użyj DELETE.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY);
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT REFERENCES klienci (id));
INSERT INTO klienci VALUES (1); INSERT INTO zamowienia VALUES (10, 1);`, `System.out.println("TRUNCATE klienci: " + db.attempt("TRUNCATE TABLE klienci"));       // odrzucone, nawet gdy zamówień by nie było
db.run("TRUNCATE TABLE zamowienia");
System.out.println("po czyszczeniu zamówień: " + db.attempt("TRUNCATE TABLE klienci")); // nadal odrzucone, klucz obcy istnieje
System.out.println("DELETE: " + db.attempt("DELETE FROM klienci"));                       // przyjęte
db.show("SELECT (SELECT COUNT(*) FROM klienci) AS klientow, (SELECT COUNT(*) FROM zamowienia) AS zamowien");
// PostgreSQL: TRUNCATE klienci, zamowienia; czyści obie naraz.`) },
    7: { prompt: 'Usuń tabelę, z której korzysta widok i klucz obcy. Sprawdź, co zrobi DROP, a co DROP … CASCADE.', hint: 'Po CASCADE spróbuj zapisać numer nieistniejącego klienta.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20));
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT REFERENCES klienci (id));
CREATE VIEW imiona AS SELECT imie FROM klienci;`, `System.out.println("DROP: " + db.attempt("DROP TABLE klienci"));                 // odrzucone, kod 90107
System.out.println("DROP CASCADE: " + db.attempt("DROP TABLE klienci CASCADE")); // przyjęte
System.out.println("widok: " + db.attempt("SELECT * FROM imiona"));               // odrzucone, zniknął
System.out.println("klient 99: " + db.attempt("INSERT INTO zamowienia VALUES (10, 99)")); // przyjęte, bo klucz obcy też zniknął
// Tabela zamówień została, ale już nikt nie pilnuje, czy klient istnieje.`) },
    8: { prompt: 'Sprawdź, czy w H2 da się wycofać DROP TABLE. Wyłącz autocommit, usuń tabelę i zrób rollback().', hint: 'Zapisz też wiersz przed DROP. Co się z nim stanie?', solution: P(`CREATE TABLE dziennik (wpis VARCHAR(20));
CREATE TABLE stara (id INT);`, `db.connection.setAutoCommit(false);
db.run("INSERT INTO dziennik VALUES ('przed DROP')");
db.run("DROP TABLE stara");
db.connection.rollback();
System.out.println("stara tabela: " + db.attempt("SELECT * FROM stara")); // odrzucone, nie wróciła
db.show("SELECT wpis FROM dziennik"); // jest! DROP zatwierdził też wcześniejszy zapis
// PostgreSQL wycofałby oba polecenia. MySQL i Oracle zachowują się jak H2.`) },
    9: { prompt: 'Napisz mały program migracji: lista numerowanych zmian i tabela, która pamięta, co już wykonano. Uruchom go dwa razy.', hint: 'Tabela migracje (numer). Pomijaj numery, które już w niej są.', solution: P('CREATE TABLE migracje (numer INT PRIMARY KEY, kiedy TIMESTAMP DEFAULT CURRENT_TIMESTAMP);', `Map<Integer, String> changes = new TreeMap<>();
changes.put(1, "CREATE TABLE buty (id INT PRIMARY KEY, nazwa VARCHAR(20))");
changes.put(2, "ALTER TABLE buty ADD COLUMN kolor VARCHAR(20)");
System.out.println("pierwsze uruchomienie: " + migrate(db, changes)); // [1, 2]
System.out.println("drugie: " + migrate(db, changes));                 // []
changes.put(3, "ALTER TABLE buty ADD COLUMN sztuk INT DEFAULT 0 NOT NULL");
System.out.println("po dopisaniu: " + migrate(db, changes));           // [3]
db.show("SELECT column_name FROM information_schema.columns WHERE table_name = 'BUTY' ORDER BY ordinal_position");`, `static List<Integer> migrate(Db db, Map<Integer, String> changes) throws Exception {
    Set<Integer> done = new HashSet<>();
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT numer FROM migracje")) {
        while (rows.next()) done.add(rows.getInt(1));
    }
    List<Integer> executed = new ArrayList<>();
    for (var change : changes.entrySet()) {
        if (done.contains(change.getKey())) continue;
        db.run(change.getValue());
        db.run("INSERT INTO migracje (numer) VALUES (" + change.getKey() + ")");
        executed.add(change.getKey());
    }
    return executed;
}

`) },
    10: { prompt: 'Rozbuduj migracje o skrót treści. Program ma odmówić, gdy ktoś zmieni już wykonany plik.', hint: 'Zapisz text.hashCode() obok numeru i porównaj przy starcie. Flyway robi to samo sumą CRC32.', solution: P('CREATE TABLE migracje (numer INT PRIMARY KEY, skrot INT NOT NULL);', `System.out.println(run(db, 1, "CREATE TABLE buty (id INT)"));                  // wykonana
System.out.println(run(db, 1, "CREATE TABLE buty (id INT)"));                  // już była
System.out.println(run(db, 1, "CREATE TABLE buty (id INT, kolor VARCHAR(9))")); // zmieniono wykonany plik!
System.out.println(run(db, 2, "ALTER TABLE buty ADD COLUMN kolor VARCHAR(9)")); // wykonana, tak wygląda poprawka`, `static String run(Db db, int number, String sql) throws Exception {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT skrot FROM migracje WHERE numer = " + number)) {
        if (rows.next()) return rows.getInt(1) == sql.hashCode() ? "już była" : "zmieniono wykonany plik!";
    }
    db.run(sql);
    db.run("INSERT INTO migracje VALUES (" + number + ", " + sql.hashCode() + ")");
    return "wykonana";
}

`) },
    11: { prompt: 'Zmień nazwę kolumny nazwa na model bez przerwy. Po każdym kroku sprawdź, czy działa stare i nowe zapytanie.', hint: 'Stara wersja czyta nazwa, nowa czyta model. Zwykły RENAME od razu psuje starą.', solution: P(buty, `check(db, "start");                                             // stara ok, nowa błąd
db.run("ALTER TABLE buty ADD COLUMN model VARCHAR(20)");
db.run("UPDATE buty SET model = nazwa");
check(db, "po dodaniu i skopiowaniu");                          // obie ok, teraz wdrażasz nową wersję
db.run("INSERT INTO buty (id, nazwa) VALUES (3, 'sandały')");   // stara wersja jeszcze coś zapisała
System.out.println("dogrywka: " + db.change("UPDATE buty SET model = nazwa WHERE model IS NULL")); // 1
db.run("ALTER TABLE buty DROP COLUMN nazwa");
check(db, "po usunięciu starej");                               // stara błąd, nowa ok
db.show("SELECT id, model FROM buty ORDER BY id");`, `static void check(Db db, String step) throws Exception {
    String old = db.attempt("SELECT nazwa FROM buty").equals("przyjęte") ? "ok" : "błąd";
    String fresh = db.attempt("SELECT model FROM buty").equals("przyjęte") ? "ok" : "błąd";
    System.out.println(step + ": stara wersja " + old + ", nowa " + fresh);
}

`) },
    12: { prompt: 'Rozdziel kolumnę „imię i nazwisko” na dwie. Uważaj na osoby z jednym słowem i z dwoma nazwiskami.', hint: 'Podziel w pierwszym miejscu ze spacją: LOCATE(\' \', pelne).', solution: P(`CREATE TABLE osoby (id INT PRIMARY KEY, pelne VARCHAR(60));
INSERT INTO osoby VALUES (1, 'Ala Nowak'), (2, 'Madonna'), (3, 'Ewa Lis Kowalska');`, `db.run("ALTER TABLE osoby ADD COLUMN imie VARCHAR(30); ALTER TABLE osoby ADD COLUMN nazwisko VARCHAR(60)");
db.run("UPDATE osoby SET imie = SUBSTRING(pelne, 1, LOCATE(' ', pelne) - 1), nazwisko = SUBSTRING(pelne, LOCATE(' ', pelne) + 1) WHERE LOCATE(' ', pelne) > 0");
db.run("UPDATE osoby SET imie = pelne WHERE imie IS NULL");
db.show("SELECT id, imie, nazwisko FROM osoby ORDER BY id"); // Ala Nowak, Madonna null, Ewa „Lis Kowalska”
db.show("SELECT COUNT(*) AS do_sprawdzenia FROM osoby WHERE nazwisko IS NULL OR nazwisko LIKE '% %'"); // 2
// Kolumny pelne nie usuwaj, dopóki ktoś nie obejrzy tych dwóch wierszy.`) },
    13: { prompt: 'Zrób kopię tabeli przez CREATE TABLE … AS i sprawdź, czego w kopii brakuje.', hint: 'Porównaj reguły w TABLE_CONSTRAINTS. Spróbuj wstawić powtórzone id.', solution: P(buty.replace('nazwa VARCHAR(20)', 'nazwa VARCHAR(20) NOT NULL UNIQUE'), `db.run("CREATE TABLE kopia AS SELECT * FROM buty");
db.show("SELECT table_name, COUNT(*) AS regul FROM information_schema.table_constraints WHERE table_schema = 'PUBLIC' GROUP BY table_name"); // tylko BUTY
System.out.println("drugie id 1 w oryginale: " + db.attempt("INSERT INTO buty VALUES (1, 'klapki')")); // odrzucone
System.out.println("drugie id 1 w kopii: " + db.attempt("INSERT INTO kopia VALUES (1, 'klapki')"));    // przyjęte
db.run("CREATE TABLE pusta AS SELECT * FROM buty WHERE 1 = 0"); // sama lista kolumn
db.show("SELECT COUNT(*) AS wierszy FROM pusta"); // 0`) },
    14: { prompt: 'Usuń 10 000 starych wpisów po 1000 naraz. Policz porcje i dlaczego tak jest lepiej niż jednym DELETE.', hint: 'DELETE … LIMIT 1000 w H2. PostgreSQL: WHERE id IN (SELECT id … LIMIT 1000).', solution: P('CREATE TABLE logi AS SELECT x AS id, CASE WHEN x <= 10000 THEN DATE \'2020-01-01\' ELSE DATE \'2026-05-01\' END AS dzien FROM SYSTEM_RANGE(1, 10500);', `int total = 0;
int parts = 0;
while (true) {
    int deleted = db.change("DELETE FROM logi WHERE id IN (SELECT id FROM logi WHERE dzien < DATE '2026-01-01' LIMIT 1000)");
    if (deleted == 0) break;
    total += deleted;
    parts++;
    // tu zatwierdź transakcję i odczekaj chwilę, by inni mogli pracować
}
System.out.println(parts + " porcji, usunięto " + total); // 10 porcji, usunięto 10000
db.show("SELECT COUNT(*) AS zostalo FROM logi");          // 500`) },
    15: { prompt: 'Napisz metodę tableExists() i columnExists(). Sprawdź, czy działają niezależnie od wielkości liter.', hint: 'H2 zapisuje nazwy wielkimi literami, PostgreSQL małymi. Porównuj LOWER().', solution: P(buty, `System.out.println(exists(db.connection, "buty", null) + " " + exists(db.connection, "BUTY", null) + " " + exists(db.connection, "skarpety", null)); // true true false
System.out.println(exists(db.connection, "Buty", "nazwa") + " " + exists(db.connection, "buty", "kolor")); // true false
if (!exists(db.connection, "buty", "kolor")) db.run("ALTER TABLE buty ADD COLUMN kolor VARCHAR(20)");
System.out.println(exists(db.connection, "buty", "kolor")); // true`, `static boolean exists(Connection connection, String table, String column) throws SQLException {
    String sql = "SELECT COUNT(*) FROM information_schema.columns WHERE LOWER(table_name) = LOWER(?) AND (CAST(? AS VARCHAR) IS NULL OR LOWER(column_name) = LOWER(?))";
    try (PreparedStatement query = connection.prepareStatement(sql)) {
        query.setString(1, table);
        query.setString(2, column);
        query.setString(3, column);
        try (ResultSet rows = query.executeQuery()) {
            rows.next();
            return rows.getInt(1) > 0;
        }
    }
}

`) },
    16: { prompt: 'Zamiast usuwać tabelę, zmień jej nazwę. Pokaż powrót po „telefonie z księgowości”.', hint: 'ALTER TABLE … RENAME TO … w obie strony.', solution: P(`CREATE TABLE stare_faktury (nr INT);
INSERT INTO stare_faktury VALUES (1), (2), (3);`, `db.run("ALTER TABLE stare_faktury RENAME TO do_usuniecia_2026_06");
System.out.println("raport księgowości: " + db.attempt("SELECT * FROM stare_faktury")); // odrzucone, więc ktoś jej używał
db.run("ALTER TABLE do_usuniecia_2026_06 RENAME TO stare_faktury");
db.show("SELECT COUNT(*) AS faktur FROM stare_faktury"); // 3, nic nie przepadło
System.out.println("a po DROP: " + db.attempt("DROP TABLE stare_faktury") + ", powrót tylko z kopii zapasowej");`) },
    17: { prompt: 'Opisz tabele i kolumny w samej bazie, a potem wypisz słownik: tabela, kolumna, opis. Pokaż te bez opisu.', hint: 'COMMENT ON COLUMN … IS … i kolumna REMARKS w INFORMATION_SCHEMA.COLUMNS (H2).', solution: P('CREATE TABLE zamowienia (nr INT PRIMARY KEY, stan INT, kwota DECIMAL(10,2));', `db.run("COMMENT ON COLUMN zamowienia.stan IS '1 nowe, 2 opłacone, 3 wysłane'");
db.run("COMMENT ON COLUMN zamowienia.kwota IS 'brutto, w złotych'");
db.show("SELECT column_name, COALESCE(remarks, 'BRAK OPISU') AS opis FROM information_schema.columns WHERE table_name = 'ZAMOWIENIA' ORDER BY ordinal_position");
// NR BRAK OPISU, STAN 1 nowe…, KWOTA brutto…
// Lepsza nazwa (kwota_brutto) często wystarcza zamiast opisu.`) },
    18: { prompt: 'Porównaj budowę dwóch baz: testowej i produkcyjnej. Wypisz kolumny, które są tylko w jednej.', hint: 'Dwa schematy i EXCEPT na INFORMATION_SCHEMA.COLUMNS.', solution: P(`CREATE SCHEMA test; CREATE SCHEMA produkcja;
CREATE TABLE test.buty (id INT, nazwa VARCHAR(20), kolor VARCHAR(20));
CREATE TABLE produkcja.buty (id INT, nazwa VARCHAR(50), rabat INT);`, `String columns = "SELECT table_name, column_name, data_type, character_maximum_length FROM information_schema.columns WHERE table_schema = ";
System.out.println("tylko w teście:");
db.show(columns + "'TEST' EXCEPT " + columns + "'PRODUKCJA' ORDER BY 2");     // KOLOR i NAZWA(20)
System.out.println("tylko na produkcji:");
db.show(columns + "'PRODUKCJA' EXCEPT " + columns + "'TEST' ORDER BY 2");     // NAZWA(50) i RABAT, ktoś dodał ręcznie`) },
    19: { prompt: 'Uzupełnij nową kolumnę w 5000 wierszy partiami i sprawdź po drodze, ile zostało.', hint: 'UPDATE … WHERE id BETWEEN ? AND ? w pętli.', solution: P('CREATE TABLE klienci AS SELECT x AS id, \'Osoba\' || x || \'@X.PL\' AS email FROM SYSTEM_RANGE(1, 5000);', `db.run("ALTER TABLE klienci ADD COLUMN email_maly VARCHAR(40)");
try (PreparedStatement update = db.connection.prepareStatement("UPDATE klienci SET email_maly = LOWER(email) WHERE id BETWEEN ? AND ? AND email_maly IS NULL")) {
    for (int from = 1; from <= 5000; from += 2000) {
        update.setInt(1, from);
        update.setInt(2, from + 1999);
        System.out.println("zmienione: " + update.executeUpdate()); // 2000, 2000, 1000
    }
}
db.show("SELECT COUNT(*) AS zostalo FROM klienci WHERE email_maly IS NULL"); // 0
db.show("SELECT email_maly FROM klienci WHERE id = 7"); // osoba7@x.pl
// Warunek IS NULL pozwala bezpiecznie uruchomić skrypt od nowa po awarii.`) },
    20: { prompt: 'Zmień INT na BIGINT w kluczu głównym, na który wskazuje inna tabela. Zrób to we właściwej kolejności.', hint: 'Klucz obcy musi mieć pasujący typ. Usuń go, zmień obie kolumny i dodaj z powrotem.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY);
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, CONSTRAINT fk_zam_klient FOREIGN KEY (klient_id) REFERENCES klienci (id));
INSERT INTO klienci VALUES (1); INSERT INTO zamowienia VALUES (10, 1);`, `db.run("ALTER TABLE zamowienia DROP CONSTRAINT fk_zam_klient");
db.run("ALTER TABLE klienci ALTER COLUMN id SET DATA TYPE BIGINT");
db.run("ALTER TABLE zamowienia ALTER COLUMN klient_id SET DATA TYPE BIGINT");
db.run("ALTER TABLE zamowienia ADD CONSTRAINT fk_zam_klient FOREIGN KEY (klient_id) REFERENCES klienci (id)");
System.out.println("trzy miliardy: " + db.attempt("INSERT INTO klienci VALUES (3000000000)"));            // przyjęte
System.out.println("nieznany klient: " + db.attempt("INSERT INTO zamowienia VALUES (11, 4000000000)")); // odrzucone, klucz znów pilnuje
db.show("SELECT table_name, data_type FROM information_schema.columns WHERE column_name IN ('ID', 'KLIENT_ID') ORDER BY table_name");`) },
    21: { prompt: 'Utwórz tabelę tymczasową na import, sprawdź w niej dane i przenieś dobre. Co widzi drugie połączenie?', hint: 'CREATE LOCAL TEMPORARY TABLE. Widać ją tylko w tym połączeniu.', solution: P('CREATE TABLE buty (nazwa VARCHAR(20) NOT NULL, cena INT NOT NULL CHECK (cena > 0));', `db.run("CREATE LOCAL TEMPORARY TABLE import (nazwa VARCHAR(100), cena VARCHAR(100))");
db.run("INSERT INTO import VALUES ('kalosze', '80'), ('kapcie', 'drogo'), (NULL, '30'), ('szal', '45')");
String good = "nazwa IS NOT NULL AND REGEXP_LIKE(cena, '^[1-9][0-9]*$')";
System.out.println("przeniesione: " + db.change("INSERT INTO buty SELECT nazwa, CAST(cena AS INT) FROM import WHERE " + good)); // 2
db.show("SELECT nazwa, cena FROM import WHERE NOT (" + good + ") ORDER BY cena"); // null 30, kapcie drogo
db.run("DROP TABLE import");
db.show("SELECT nazwa, cena FROM buty ORDER BY nazwa"); // kalosze 80, szal 45
// Drugie połączenie nie zobaczy tej tabeli, a po zamknięciu połączenia sama znika.`) },
    22: { prompt: 'Napisz skrypt tworzący trzy powiązane tabele i drugi, który je usuwa. Oba mają działać kilka razy z rzędu.', hint: 'Tworzenie: najpierw wskazywane. Usuwanie: odwrotnie. IF EXISTS i IF NOT EXISTS.', solution: P('', `List<String> create = List.of("CREATE TABLE IF NOT EXISTS klienci (id INT PRIMARY KEY)", "CREATE TABLE IF NOT EXISTS zamowienia (nr INT PRIMARY KEY, klient_id INT REFERENCES klienci (id))", "CREATE TABLE IF NOT EXISTS pozycje (nr INT REFERENCES zamowienia (nr), produkt VARCHAR(20))");
List<String> drop = List.of("DROP TABLE IF EXISTS pozycje", "DROP TABLE IF EXISTS zamowienia", "DROP TABLE IF EXISTS klienci");
for (int round = 1; round <= 2; round++) {
    for (String sql : create) db.run(sql);
    for (String sql : create) db.run(sql); // drugi raz bez błędu
    db.show("SELECT COUNT(*) AS tabel FROM information_schema.tables WHERE table_schema = 'PUBLIC'"); // 3
    for (String sql : drop) db.run(sql);
    for (String sql : drop) db.run(sql);
}
db.show("SELECT COUNT(*) AS tabel FROM information_schema.tables WHERE table_schema = 'PUBLIC'"); // 0
db.run(create.get(0));
db.run(create.get(1));
System.out.println("zła kolejność: " + db.attempt("DROP TABLE klienci")); // odrzucone`) },
    23: { prompt: 'Jeden zapis czeka na drugi. Pokaż, że ALTER TABLE nie przejdzie, gdy inne połączenie zmieniło tabelę i nie zatwierdziło.', hint: 'Dwa połączenia do jednej nazwanej bazy w pamięci i LOCK_TIMEOUT=200.', solution: P('', `String url = "jdbc:h2:mem:blokada;LOCK_TIMEOUT=200";
try (Connection shop = DriverManager.getConnection(url); Connection admin = DriverManager.getConnection(url);
     Statement shopSql = shop.createStatement(); Statement adminSql = admin.createStatement()) {
    shopSql.execute("CREATE TABLE buty (id INT PRIMARY KEY)");
    shop.setAutoCommit(false);
    shopSql.executeUpdate("INSERT INTO buty VALUES (1)"); // sklep jeszcze nie zatwierdził
    try {
        adminSql.execute("ALTER TABLE buty ADD COLUMN kolor VARCHAR(20)");
        System.out.println("zmienione od razu");
    } catch (SQLException e) {
        System.out.println("zmiana czekała i przepadła, kod " + e.getSQLState());
    }
    shop.commit();
    adminSql.execute("ALTER TABLE buty ADD COLUMN kolor VARCHAR(20)");
    System.out.println("po zatwierdzeniu: udało się");
}
// W PostgreSQL ustaw lock_timeout: czekający ALTER zatrzymuje też wszystkie następne zapytania do tej tabeli.`) },
    24: { prompt: 'Wykonaj listę poleceń, z których jedno jest błędne. Zatrzymaj się na nim i wypisz, co już zostało zrobione.', hint: 'W H2 wcześniejsze DDL zostają. Zapisz numer ostatniego udanego kroku.', solution: P('', `List<String> steps = List.of("CREATE TABLE a (id INT)", "ALTER TABLE a ADD COLUMN x INT", "ALTER TABLE a ADD COLUMN x INT", "CREATE TABLE b (id INT)");
int done = 0;
for (String step : steps) {
    String result = db.attempt(step);
    if (!result.equals("przyjęte")) {
        System.out.println("krok " + (done + 1) + " " + result + ": " + step); // krok 3, kod 42S21
        break;
    }
    done++;
}
System.out.println("wykonane kroki: " + done); // 2
db.show("SELECT table_name FROM information_schema.tables WHERE table_schema = 'PUBLIC'"); // A jest, B nie ma
// Dlatego w bazach bez wycofywania DDL jedna migracja to jedna zmiana.`) },
    25: { prompt: 'Zamień starą tabelę na nową w jednej chwili: zbuduj nową obok, przenieś dane, zamień nazwy.', hint: 'Dwa RENAME po sobie. Starą zostaw pod inną nazwą.', solution: P(`CREATE TABLE cennik (nazwa VARCHAR(20), cena VARCHAR(20));
INSERT INTO cennik VALUES ('kalosze', '80'), ('szal', '45');`, `db.run("CREATE TABLE cennik_nowy (nazwa VARCHAR(20) PRIMARY KEY, cena INT NOT NULL CHECK (cena > 0))");
db.run("INSERT INTO cennik_nowy SELECT nazwa, CAST(cena AS INT) FROM cennik");
db.show("SELECT (SELECT COUNT(*) FROM cennik) AS stary, (SELECT COUNT(*) FROM cennik_nowy) AS nowy"); // 2 | 2
db.run("ALTER TABLE cennik RENAME TO cennik_stary");
db.run("ALTER TABLE cennik_nowy RENAME TO cennik"); // aplikacja dalej pyta o „cennik”
db.show("SELECT SUM(cena) AS suma FROM cennik"); // 125, cena jest teraz liczbą
System.out.println("stary nadal jest: " + db.attempt("SELECT * FROM cennik_stary"));`) },
    26: { prompt: 'Wygeneruj skrypt CREATE TABLE z rekordu Javy. Obsłuż int, long, String, BigDecimal, boolean i LocalDate.', hint: 'getRecordComponents() i mapa typów. Nazwę userName zamień na user_name.', solution: P('', `String sql = createTable(Shoe.class);
System.out.println(sql);
db.run(sql);
db.show("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'SHOE' ORDER BY ordinal_position");`, `record Shoe(long id, String modelName, BigDecimal price, boolean visible, LocalDate addedOn) { }

static final Map<Class<?>, String> TYPES = Map.of(int.class, "INT", long.class, "BIGINT", String.class, "VARCHAR(255)",
        BigDecimal.class, "DECIMAL(12,2)", boolean.class, "BOOLEAN", LocalDate.class, "DATE");

static String createTable(Class<? extends Record> type) {
    StringJoiner columns = new StringJoiner(",\\n    ", "CREATE TABLE " + type.getSimpleName().toLowerCase(Locale.ROOT) + " (\\n    ", "\\n)");
    for (var component : type.getRecordComponents()) {
        String name = component.getName().replaceAll("([A-Z])", "_$1").toLowerCase(Locale.ROOT);
        String sqlType = TYPES.get(component.getType());
        if (sqlType == null) throw new IllegalArgumentException("Nieznany typ: " + component.getType());
        columns.add(name + " " + sqlType + (name.equals("id") ? " PRIMARY KEY" : ""));
    }
    return columns.toString();
}

`) },
    27: { prompt: 'Usuń kolumnę bezpiecznie: sprawdź, czy ma dane i czy używa jej widok. Dopiero potem ją usuń.', hint: 'COUNT(kolumna) liczy niepuste. Widok zgłosi błąd przy DROP COLUMN.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), faks VARCHAR(20));
INSERT INTO klienci VALUES (1, 'Ala', '111'), (2, 'Olek', NULL);
CREATE VIEW kontakty AS SELECT imie, faks FROM klienci;`, `db.show("SELECT COUNT(faks) AS z_faksem FROM klienci"); // 1, ktoś jeszcze go ma
System.out.println("usuwanie: " + db.attempt("ALTER TABLE klienci DROP COLUMN faks")); // odrzucone, używa jej widok
db.run("CREATE TABLE archiwum_faksow AS SELECT id, faks FROM klienci WHERE faks IS NOT NULL");
db.run("CREATE OR REPLACE VIEW kontakty AS SELECT imie FROM klienci");
System.out.println("drugi raz: " + db.attempt("ALTER TABLE klienci DROP COLUMN faks")); // przyjęte
db.show("SELECT * FROM archiwum_faksow"); // 1 111`) },
    28: { prompt: 'Zrób archiwum: stare zamówienia przenieś do drugiej tabeli o tej samej budowie i sprawdź, że nic nie zginęło.', hint: 'INSERT … SELECT i DELETE w jednej transakcji. Liczby wierszy muszą się zgadzać.', solution: P(`CREATE TABLE zamowienia (nr INT PRIMARY KEY, dzien DATE NOT NULL, kwota INT NOT NULL);
INSERT INTO zamowienia VALUES (1, '2020-03-01', 80), (2, '2021-07-01', 45), (3, '2026-04-01', 30);
CREATE TABLE zamowienia_archiwum AS SELECT * FROM zamowienia WHERE 1 = 0;`, `String old = "dzien < DATE '2024-01-01'";
db.connection.setAutoCommit(false);
int copied = db.change("INSERT INTO zamowienia_archiwum SELECT * FROM zamowienia WHERE " + old);
int deleted = db.change("DELETE FROM zamowienia WHERE " + old);
if (copied == deleted) db.connection.commit(); else db.connection.rollback();
System.out.println("przeniesione: " + copied + ", usunięte: " + deleted); // 2, 2
db.run("CREATE VIEW wszystkie AS SELECT * FROM zamowienia UNION ALL SELECT * FROM zamowienia_archiwum");
db.show("SELECT COUNT(*) AS razem, SUM(kwota) AS suma FROM wszystkie"); // 3 | 155`) },
    29: { prompt: 'Sprawdź przed wdrożeniem, czy migracja przejdzie na prawdziwych danych: uruchom ją na kopii tabeli i podaj wynik.', hint: 'CREATE TABLE proba AS SELECT …, potem te same ALTER na próbie.', solution: P(`CREATE TABLE klienci (id INT, telefon VARCHAR(20), wiek VARCHAR(10));
INSERT INTO klienci VALUES (1, '111', '30'), (2, NULL, '41'), (3, '333', 'ok. 50');`, `Map<String, String> changes = new LinkedHashMap<>();
changes.put("telefon wymagany", "ALTER TABLE proba ALTER COLUMN telefon SET NOT NULL");
changes.put("wiek jako liczba", "ALTER TABLE proba ALTER COLUMN wiek SET DATA TYPE INT");
changes.put("id jako klucz", "ALTER TABLE proba ALTER COLUMN id SET NOT NULL; ALTER TABLE proba ADD PRIMARY KEY (id)");
db.run("CREATE TABLE proba AS SELECT * FROM klienci");
for (var change : changes.entrySet()) {
    String result = "przejdzie";
    for (String sql : change.getValue().split(";")) if (!db.attempt(sql).equals("przyjęte")) result = "NIE PRZEJDZIE";
    System.out.println(change.getKey() + ": " + result);
}
db.run("DROP TABLE proba"); // oryginał przez cały czas był nietknięty
db.show("SELECT COUNT(*) AS bez_telefonu FROM klienci WHERE telefon IS NULL"); // 1
db.show("SELECT id, wiek FROM klienci WHERE NOT REGEXP_LIKE(wiek, '^[0-9]+$')"); // 3 ok. 50`) },
    30: { prompt: 'Przeprowadź sklep przez trzy wersje budowy: buty, rozmiary w osobnej tabeli, usunięcie starej kolumny. Po każdej wersji uruchom kontrolę.', hint: 'Lista migracji i lista zapytań kontrolnych. Suma sztuk nie może się zmienić.', solution: P('CREATE TABLE migracje (numer INT PRIMARY KEY);', `Map<Integer, List<String>> versions = new TreeMap<>();
versions.put(1, List.of("CREATE TABLE buty (id INT PRIMARY KEY, nazwa VARCHAR(20) NOT NULL, rozmiar INT, sztuk INT)", "INSERT INTO buty VALUES (1, 'kalosze', 39, 5), (2, 'kapcie', 41, 2)"));
versions.put(2, List.of("CREATE TABLE rozmiary (but_id INT NOT NULL REFERENCES buty (id), rozmiar INT NOT NULL, sztuk INT NOT NULL CHECK (sztuk >= 0), PRIMARY KEY (but_id, rozmiar))", "INSERT INTO rozmiary SELECT id, rozmiar, sztuk FROM buty"));
versions.put(3, List.of("ALTER TABLE buty DROP COLUMN rozmiar", "ALTER TABLE buty DROP COLUMN sztuk", "INSERT INTO rozmiary VALUES (1, 40, 3)"));
for (var version : versions.entrySet()) {
    for (String sql : version.getValue()) db.run(sql);
    db.run("INSERT INTO migracje VALUES (" + version.getKey() + ")");
    if (version.getKey() == 2) db.show("SELECT (SELECT SUM(sztuk) FROM buty) AS stare, (SELECT SUM(sztuk) FROM rozmiary) AS nowe"); // 7 | 7, dopiero teraz wolno usuwać
}
db.show("SELECT MAX(numer) AS wersja FROM migracje"); // 3
db.show("SELECT b.nazwa, COUNT(*) AS rozmiarow, SUM(r.sztuk) AS sztuk FROM buty b JOIN rozmiary r ON r.but_id = b.id GROUP BY b.id, b.nazwa ORDER BY b.nazwa"); // kalosze 2 8, kapcie 1 2`) },
  },
  quiz: {
    1: Q('D', 'Czym zajmuje się DDL?', ['Odczytem wierszy', 'Prawami użytkowników', 'Kopią zapasową', 'Budową bazy: tabelami i kolumnami'], 'Data Definition Language: CREATE, ALTER, DROP, TRUNCATE.'),
    2: Q('A', 'Które polecenie nie należy do DDL?', ['UPDATE', 'CREATE', 'ALTER', 'DROP TABLE z dopiskiem CASCADE'], 'UPDATE zmienia dane w wierszach, a nie budowę tabeli.'),
    3: Q('C', 'Co robi CREATE TABLE?', ['Dodaje wiersz', 'Otwiera bazę', 'Tworzy pustą tabelę z kolumnami', 'Kopiuje dane z innej tabeli do pliku'], 'Określasz nazwy kolumn, typy i reguły. Wierszy jeszcze nie ma.'),
    4: Q('A', 'Co robi ALTER TABLE … ADD COLUMN?', ['Dodaje kolumnę do istniejącej tabeli', 'Dodaje wiersz', 'Tworzy nową tabelę', 'Zmienia nazwę ostatniej kolumny'], 'Dotyczy od razu wszystkich wierszy, także starych.'),
    5: Q('C', 'Dodajesz kolumnę bez DEFAULT. Co mają w niej stare wiersze?', ['0', 'Pusty tekst', 'NULL', 'Wartość z poprzedniej kolumny'], 'Dlatego nowa kolumna NOT NULL bez wartości się nie uda, gdy w tabeli są dane.'),
    6: Q('A', 'Czym TRUNCATE różni się od DROP?', ['Po TRUNCATE tabela zostaje, tylko pusta', 'Niczym', 'DROP zostawia kolumny', 'TRUNCATE usuwa wyłącznie wybrane wiersze'], 'DROP usuwa też budowę: kolumny, reguły i indeksy.'),
    7: Q('A', 'Co się stanie przy SELECT z tabeli usuniętej przez DROP?', ['Błąd, nie ma takiej tabeli', 'Pusty wynik', 'Stare dane', 'Tabela utworzy się na nowo, pusta'], 'Pusty wynik da dopiero tabela po TRUNCATE lub DELETE.'),
    8: Q('B', 'Czym TRUNCATE różni się od DELETE bez WHERE?', ['Usuwa mniej', 'Czyści całość naraz, zwykle dużo szybciej', 'Usuwa też tabelę', 'Pyta o potwierdzenie przy każdym wierszu'], 'DELETE usuwa wiersz po wierszu. Nie zakładaj, że TRUNCATE wyzeruje numerację: zależy to od bazy.'),
    9: Q('D', 'Co robi ALTER TABLE … DROP COLUMN?', ['Czyści wartości', 'Ukrywa kolumnę', 'Zmienia typ', 'Usuwa kolumnę razem z danymi'], 'Danych nie odzyskasz inaczej niż z kopii zapasowej.'),
    10: Q('D', 'Jak zmienić typ kolumny w H2 i PostgreSQL?', ['MODIFY cena BIGINT', 'CHANGE cena BIGINT', 'UPDATE COLUMN cena BIGINT', 'ALTER COLUMN cena SET DATA TYPE BIGINT'], 'Zapis z MODIFY pochodzi z MySQL i Oracle, a w PostgreSQL da błąd składni.'),
    11: S('B', 'Co zwróci zapytanie?', ['0, 0', 'NULL, NULL', 'Nic', 'Błąd'], 'Kolumna nie ma DEFAULT, więc stare wiersze dostały NULL.', buty + 'ALTER TABLE buty ADD COLUMN sztuk INT;\nSELECT sztuk FROM buty'),
    12: S('B', 'Co zwróci zapytanie?', ['NULL, NULL', '7, 7', '7', '0, 7'], 'DEFAULT przy dodawaniu kolumny wypełnia też stare wiersze.', buty + 'ALTER TABLE buty ADD COLUMN sztuk INT DEFAULT 7;\nSELECT sztuk FROM buty'),
    13: B('A', 'W tabeli są dwa wiersze. Co się stanie?', ['Błąd, stare wiersze nie mają wagi', 'Waga będzie równa 0', 'Stare wiersze znikną', 'Reguła obejmie tylko nowe wiersze'], 'Dodaj DEFAULT albo zrób to w krokach: kolumna, uzupełnienie, SET NOT NULL.', buty + 'ALTER TABLE buty ADD COLUMN waga INT NOT NULL'),
    14: S('C', 'Jaki numer dostanie Ewa w H2?', ['1', '2', '3', '0'], 'Samo TRUNCATE nie cofa numeracji. Od 1 zaczniesz po RESTART IDENTITY.', "CREATE TABLE goscie (id INT GENERATED ALWAYS AS IDENTITY, imie VARCHAR(20));\nINSERT INTO goscie (imie) VALUES ('Ala'), ('Olek');\nTRUNCATE TABLE goscie;\nINSERT INTO goscie (imie) VALUES ('Ewa');\nSELECT id FROM goscie"),
    15: S('C', 'A teraz?', ['3', '2', '1', '0'], 'RESTART IDENTITY zeruje licznik. Przydaje się w testach.', "CREATE TABLE goscie (id INT GENERATED ALWAYS AS IDENTITY, imie VARCHAR(20));\nINSERT INTO goscie (imie) VALUES ('Ala'), ('Olek');\nTRUNCATE TABLE goscie RESTART IDENTITY;\nINSERT INTO goscie (imie) VALUES ('Ewa');\nSELECT id FROM goscie"),
    16: S('C', 'Tabela już istnieje. Ile kolumn będzie miała?', ['3', '5', '2', '0'], 'IF NOT EXISTS widzi tabelę i nic nie robi. Nowe kolumny trzeba dodać przez ALTER.', "CREATE TABLE buty (id INT, nazwa VARCHAR(20));\nCREATE TABLE IF NOT EXISTS buty (id INT, nazwa VARCHAR(20), kolor VARCHAR(20));\nSELECT COUNT(*) FROM information_schema.columns\nWHERE table_name = 'BUTY'"),
    17: B('C', 'Co się stanie?', ['Powstanie druga tabela', 'Pierwsza zostanie zastąpiona', 'Błąd, taka tabela już jest', 'Kolumny obu tabel się połączą'], 'Baza chroni istniejące dane. Kod 42S01 w H2, 42P07 w PostgreSQL.', 'CREATE TABLE buty (id INT);\nCREATE TABLE buty (id INT, nazwa VARCHAR(20))'),
    18: B('D', 'Co się stanie?', ['Długie nazwy zostaną ucięte', 'Długie wiersze znikną', 'Zmieni się typ, a dane zostaną', 'Błąd, „kalosze” się nie zmieszczą'], 'Przed skróceniem sprawdź MAX(LENGTH(nazwa)).', buty + 'ALTER TABLE buty ALTER COLUMN nazwa SET DATA TYPE VARCHAR(5)'),
    19: B('A', 'Stara wersja aplikacji nadal pyta o nazwa. Co się stanie?', ['Błąd, takiej kolumny już nie ma', 'Dostanie kolumnę model', 'Dostanie puste wartości', 'Baza zapamięta obie nazwy kolumny'], 'Dlatego podczas wdrożenia przez chwilę trzyma się obie kolumny.', buty + 'ALTER TABLE buty RENAME COLUMN nazwa TO model;\nSELECT nazwa FROM buty'),
    20: B('A', 'Co się stanie?', ['Błąd, z tabeli korzysta widok', 'Zniknie tabela i widok', 'Zniknie tylko tabela', 'Widok zapamięta stare dane tabeli'], 'Z dopiskiem CASCADE zniknęłyby oba. Najpierw sprawdź, komu widok jest potrzebny.', buty + 'CREATE VIEW nazwy AS SELECT nazwa FROM buty;\nDROP TABLE buty'),
    21: S('B', 'Ile wierszy ma kopia?', ['2', '0', '1', 'Błąd'], 'Warunek 1 = 0 nie przepuszcza wierszy, więc powstaje sama lista kolumn.', buty + 'CREATE TABLE kopia AS SELECT * FROM buty WHERE 1 = 0;\nSELECT COUNT(*) FROM kopia'),
    22: S('C', 'Ile wierszy ma kopia po dodaniu powtórzonego id?', ['2', 'Błąd', '3', '1'], 'CREATE TABLE AS kopiuje dane, ale nie klucz główny. Powtórka weszła.', buty + "CREATE TABLE kopia AS SELECT * FROM buty;\nINSERT INTO kopia VALUES (1, 'klapki');\nSELECT COUNT(*) FROM kopia"),
    23: S('C', 'Co zwróci zapytanie?', ['Błąd', '0', '2', 'Nic'], 'Zmieniła się nazwa, a dane zostały. Stare zapytania do „buty” zgłoszą jednak błąd.', buty + 'ALTER TABLE buty RENAME TO obuwie;\nSELECT COUNT(*) FROM obuwie'),
    24: B('A', 'Co się stanie?', ['Błąd, „kapcie” to nie liczba', 'Teksty staną się zerami', 'Teksty staną się puste', 'Zmieni się typ tylko dla nowych wierszy'], 'Zmiana typu przelicza wszystkie wartości. Wystarczy jedna zła.', buty + 'ALTER TABLE buty ALTER COLUMN nazwa SET DATA TYPE INT'),
    25: S('B', 'Co zwróci zapytanie?', ['kapcie', 'Nic', 'kalosze, kapcie', 'Błąd'], 'TRUNCATE usuwa wszystko. Gdy chcesz część wierszy, użyj DELETE … WHERE.', buty + 'TRUNCATE TABLE buty;\nSELECT nazwa FROM buty'),
    26: Q('A', 'Nowa kolumna sztuk ma być NOT NULL, a tabela ma dane. Najprościej?', ['Dodać DEFAULT 0', 'Usunąć dane', 'Zrobić nową bazę', 'Dodać kolumnę bez typu i poprawić później'], 'Gdy zera byłyby nieprawdą, uzupełnij prawdziwe wartości i dopiero włącz NOT NULL.'),
    27: Q('C', 'Co to jest migracja bazy?', ['Kopia zapasowa', 'Przeniesienie serwera', 'Zapisana w pliku zmiana budowy, wykonywana raz', 'Każde zapytanie, które trwa dłużej niż minutę'], 'Ten sam plik uruchomi się u każdego programisty, w testach i na produkcji.'),
    28: Q('D', 'Skąd Flyway wie, które pliki już wykonał?', ['Z daty pliku', 'Z pamięci komputera', 'Pyta programistę', 'Z tabeli flyway_schema_history w bazie'], 'Jest tam numer, nazwa, suma kontrolna i czas.'),
    29: Q('B', 'Pomyłka w wykonanej już migracji V7. Co zrobisz?', ['Poprawię V7', 'Dodam V8 z poprawką', 'Usunę V7', 'Zmienię numer V7 na V9 i uruchomię ponownie'], 'Na produkcji V7 już się nie uruchomi, a Flyway zauważy zmienioną sumę kontrolną.'),
    30: Q('B', 'Kolega dodał kolumnę ręcznie na produkcji. Jaki będzie skutek?', ['Żaden', 'Testy i nowe bazy jej nie mają, a migracja może się wywrócić', 'Flyway doda ją innym', 'Hibernate sam napisze brakujący plik'], 'Zapisz tę zmianę w migracji, np. z ADD COLUMN IF NOT EXISTS.'),
    31: Q('C', 'ddl-auto=update w Hibernate na produkcji. Czemu nie?', ['Jest płatne', 'Usuwa wszystkie dane', 'Nie zmienia nazw ani nie usuwa, a zmian nikt nie sprawdza', 'Działa wyłącznie z bazą H2 w pamięci'], 'Na produkcji ustaw validate, a budowę zmieniaj migracjami.'),
    32: Q('A', 'ddl-auto=create na produkcji. Co się stanie przy starcie?', ['Tabele znikną i powstaną puste', 'Nic', 'Powstanie kopia zapasowa', 'Dodadzą się tylko brakujące kolumny'], 'To ustawienie do nauki i testów. Jedna pomyłka w konfiguracji kasuje dane.'),
    33: Q('D', 'W której bazie można wycofać CREATE TABLE przez ROLLBACK?', ['MySQL', 'Oracle', 'H2', 'PostgreSQL'], 'Trzy pozostałe zatwierdzają transakcję przy DDL, razem z wcześniejszymi zapisami.'),
    34: Q('A', 'Transakcja w MySQL: INSERT, potem ALTER TABLE, potem ROLLBACK. Co z INSERT?', ['Zostaje, bo ALTER zatwierdził transakcję', 'Znika', 'Znika razem z ALTER', 'Zostaje w połowie, bez części kolumn'], 'Nie mieszaj danych i DDL w jednej transakcji, jeśli baza tak działa.'),
    35: Q('C', 'Migracja z trzema ALTER w MySQL psuje się na drugim. Jaki jest stan bazy?', ['Jak przed migracją', 'Jak po całej', 'Pierwsza zmiana zostaje', 'Tabela jest usunięta i trzeba ją odtworzyć'], 'Dlatego jedna migracja powinna robić jedną rzecz.'),
    36: Q('B', 'Zmieniasz nazwę kolumny jednym RENAME przy działającej aplikacji. Problem?', ['Żaden', 'Stara wersja od razu zgłasza błędy', 'Dane znikają', 'Nowa nazwa pojawi się dopiero po restarcie bazy'], 'Dodaj nową, zapisuj do obu, przełącz odczyt i dopiero usuń starą.'),
    37: Q('B', 'W jakiej kolejności usuwać kolumnę?', ['Kolumna, potem kod', 'Kod przestaje jej używać, potem kolumna', 'Jednocześnie', 'Najpierw kopia tabeli, a kodu nie trzeba ruszać'], 'Gdyby kolumna zniknęła pierwsza, działająca aplikacja zaczęłaby zgłaszać błędy.'),
    38: Q('C', 'A w jakiej dodawać?', ['Kod, potem kolumna', 'Obojętnie', 'Kolumna, potem kod', 'Kolumnę dodaje się dopiero po tygodniu testów kodu'], 'Stary kod nie zauważy nowej kolumny, jeśli może ona być pusta lub ma DEFAULT.'),
    39: Q('B', 'Po dodaniu kolumny NOT NULL bez DEFAULT stara wersja robi INSERT. Co się stanie?', ['Zapisze zero', 'Błąd, bo nie podaje tej kolumny', 'Zapisze pusty tekst', 'Zapis się uda, a baza ostrzeże w logach'], 'Do czasu pełnego wdrożenia zostaw kolumnę bez NOT NULL albo z DEFAULT.'),
    40: Q('D', 'ALTER TABLE czeka już 5 minut. Co często go trzyma?', ['Za długa nazwa', 'Brak indeksu', 'Zbyt mało kolumn', 'Otwarta, niezatwierdzona transakcja kogoś innego'], 'Znajdziesz ją w pg_stat_activity. Częsty winowajca: zapomniane okno DBeaver.'),
    41: Q('C', 'Czemu czekający ALTER w PostgreSQL zatrzymuje cały sklep?', ['Zjada procesor', 'Wyłącza sieć', 'Następne zapytania ustawiają się za nim w kolejce', 'Kasuje dane, które czekają na zapis'], 'Ustaw lock_timeout na kilka sekund i spróbuj ponownie później.'),
    42: Q('D', 'Dodajesz indeks na wielkiej tabeli PostgreSQL. Jak nie zablokować zapisów?', ['Zrobić to szybko', 'Usunąć dane', 'Zmienić nazwę tabeli', 'CREATE INDEX CONCURRENTLY'], 'Trwa dłużej i nie działa w transakcji, ale sklep w tym czasie sprzedaje.'),
    43: Q('A', 'Zmiana INT na BIGINT w PostgreSQL przy 500 mln wierszy. Czego się spodziewać?', ['Przepisania całej tabeli i długiej blokady', 'Jednej milisekundy', 'Błędu składni', 'Utraty wartości większych niż tysiąc'], 'Bezpieczniej: nowa kolumna BIGINT, kopiowanie partiami i zamiana nazw.'),
    44: Q('A', 'Dodanie kolumny z DEFAULT 0 w nowym PostgreSQL na wielkiej tabeli?', ['Szybkie, bo wartość pamięta opis tabeli', 'Trwa godziny', 'Niemożliwe', 'Szybkie, ale stare wiersze mają NULL'], 'Od wersji 11. Starsze przepisywały wszystkie wiersze.'),
    45: Q('C', 'Usuwasz 50 mln starych wierszy. Czemu partiami?', ['Baza nie liczy powyżej miliona', 'Tak jest krócej', 'Krótsze blokady i mniejszy powrót po awarii', 'Partie nie zajmują miejsca w logach bazy'], 'Jeden wielki DELETE trzyma wiersze zablokowane do końca, a jego wycofanie też trwa długo.'),
    46: Q('A', 'Usuwanie całych starych miesięcy z ogromnej tabeli. Co jest najszybsze?', ['Partycje: usunięcie jednej to chwila', 'DELETE z LIKE', 'UPDATE na NULL', 'TRUNCATE całej tabeli i wczytanie nowych'], 'Tabela podzielona na miesiące pozwala odciąć jeden kawałek bez czytania wierszy.'),
    47: Q('D', 'Przed DROP TABLE na produkcji. Co jest najważniejsze?', ['Kawa', 'Szybkie palce', 'Zamknięcie DBeaver', 'Sprawdzona kopia i pewność, że nikt nie czyta'], 'Kopia, której nikt nie próbował odtworzyć, to tylko nadzieja.'),
    48: Q('D', 'Jak najbezpieczniej sprawdzić, czy tabela jest komuś potrzebna?', ['Usunąć', 'Zapytać na czacie i usunąć po godzinie', 'Policzyć kolumny', 'Zmienić nazwę i poczekać'], 'Gdy ktoś się zgłosi, przywrócisz nazwę w sekundę.'),
    49: Q('D', 'Masz otwarte dwa okna: test i produkcja. Jak uniknąć pomyłki?', ['Pisać wolniej', 'Zapamiętać kolejność', 'Zmniejszyć okna', 'Inny kolor okna i konto tylko do odczytu'], 'Do zmian na produkcji służą migracje, a nie okno zapytań.'),
    50: Q('A', 'Jakie prawa do bazy ma mieć konto aplikacji?', ['Czytanie i zapis wierszy, bez DROP', 'Wszystkie', 'Tylko odczyt', 'Takie same jak konto administratora'], 'Migracje może uruchamiać osobne konto. Włamywacz przez aplikację nie usunie tabel.'),
    51: Q('D', 'DROP TABLE klienci CASCADE. Co zniknie oprócz tabeli?', ['Wiersze zamówień', 'Tabela zamówień', 'Nic', 'Widoki i klucze obce, które na nią wskazują'], 'Zamówienia zostają, ale mogą odtąd wskazywać klienta, którego nie ma.'),
    52: Q('A', 'Po co IF EXISTS w DROP TABLE IF EXISTS?', ['Skrypt nie przerwie się, gdy tabeli nie ma', 'Baza zapyta o zgodę', 'Usunie tylko puste', 'Usunie wszystkie tabele o podobnej nazwie'], 'Wygodne w testach. Na produkcji brak tabeli to raczej sygnał, że coś jest nie tak.'),
    53: Q('C', 'CREATE TABLE AS SELECT. Czego nie skopiuje?', ['Danych', 'Nazw kolumn', 'Kluczy, reguł i indeksów', 'Kolejności kolumn w zapytaniu'], 'PostgreSQL ma LIKE buty INCLUDING ALL, które przenosi też budowę.'),
    54: Q('C', 'Tabela tymczasowa. Kto ją widzi?', ['Wszyscy', 'Administrator', 'To połączenie, które ją utworzyło', 'Każdy, kto zna jej nazwę i hasło'], 'Uwaga na pulę połączeń: połączenie wraca do puli, a tabela może w nim zostać.'),
    55: Q('B', 'Co to jest schemat w PostgreSQL (np. sklep.buty)?', ['Rysunek tabel', 'Folder na tabele wewnątrz bazy', 'Druga kopia', 'Plik z danymi na dysku serwera'], 'Dwa schematy mogą mieć tabele o tej samej nazwie.'),
    56: Q('A', 'Czego nie robić w skrypcie testowym czyszczącym bazę?', ['Łączyć się pod adres z konfiguracji bez sprawdzenia', 'Używać TRUNCATE', 'Zerować numeracji', 'Czyścić tabel w ustalonej kolejności'], 'Sprawdź, czy adres zawiera „test” albo localhost. Znane są historie o wyczyszczonej produkcji.'),
    57: Q('D', 'ADD COLUMN IF NOT EXISTS kolor, a kolumna jest, ale innego typu. Skutek?', ['Typ się poprawi', 'Powstanie kolor2', 'Błąd', 'Nic się nie zmieni, a różnica zostanie'], 'Sprawdzana jest tylko nazwa. Budowę porównaj osobno.'),
    58: Q('C', 'Która zmiana jest zgodna ze starą wersją aplikacji?', ['Usunięcie kolumny', 'Zmiana nazwy tabeli', 'Dodanie kolumny, która może być pusta', 'Skrócenie tekstu do 10 znaków'], 'Stary kod jej nie zna i nie musi. Pozostałe zmiany zabierają coś, czego używa.'),
    59: Q('A', 'Kiedy nowa kolumna zaszkodzi staremu kodowi?', ['Gdy robi INSERT INTO buty VALUES (…) bez nazw kolumn', 'Nigdy', 'Gdy robi SELECT nazwa', 'Gdy ma więcej niż jeden wątek'], 'Liczba wartości przestaje się zgadzać. Zawsze wypisuj kolumny.'),
    60: Q('D', 'Jak sprawdzić, czy migracja przejdzie na prawdziwych danych?', ['Uruchomić od razu', 'Przeczytać ją dwa razy', 'Uruchomić na pustej bazie', 'Uruchomić na świeżej kopii produkcji'], 'Pusta baza nie ma dziwnych wierszy ani 200 mln rekordów, więc nie pokaże błędu ani czasu.'),
    61: Q('A', 'Wdrożenie się nie udało, a migracja już przeszła. Co pomoże najbardziej?', ['Budowa zgodna też ze starą wersją', 'Usunięcie bazy', 'Restart', 'Ręczne usunięcie wpisu z historii migracji'], 'Wtedy wystarczy wrócić do starej aplikacji, bez cofania bazy.'),
    62: Q('B', 'Czemu cofanie migracji „w dół” bywa złudne?', ['Trwa za krótko', 'Usuniętych danych nie przywróci', 'Jest zakazane', 'Wymaga dwóch administratorów naraz'], 'DROP COLUMN można „cofnąć” przez ADD COLUMN, ale kolumna będzie pusta.'),
    63: Q('A', 'Tabela użyta w kluczu obcym i TRUNCATE. Co zrobi większość baz?', ['Odmówi', 'Wyczyści obie', 'Wyczyści i zostawi sieroty', 'Zapyta, którą z tabel wyczyścić'], 'PostgreSQL pozwala podać obie tabele naraz albo dopisać CASCADE.'),
    64: Q('A', 'TRUNCATE a wyzwalacze (triggery) od DELETE?', ['Zwykle się nie uruchomią', 'Uruchomią się dla każdego wiersza', 'Uruchomią się dwa razy', 'Zatrzymają polecenie do czasu zgody'], 'Jeśli trigger prowadzi historię usunięć, TRUNCATE ją ominie.'),
    65: Q('D', 'Jak zmienić kolejność kolumn w tabeli PostgreSQL?', ['ALTER … MOVE', 'ORDER BY', 'RENAME', 'Nie da się bez przebudowy i zwykle nie trzeba'], 'Kolejność ustalasz w SELECT, wypisując kolumny.'),
    66: Q('B', 'Kolumna nazywa się „date” i myli się z typem. Najlepszy moment na zmianę?', ['Po roku', 'Teraz, póki używa jej niewiele miejsc', 'Nigdy', 'Tuż przed urlopem całego zespołu'], 'Z czasem rośnie liczba raportów i programów, które ją czytają.'),
    67: Q('D', 'Co zapisze COMMENT ON COLUMN?', ['Komentarz w kodzie Javy', 'Nowy wiersz', 'Wpis w logach', 'Opis kolumny w samej bazie'], 'DBeaver i inne narzędzia pokazują go obok nazwy.'),
    68: Q('A', 'Sekwencja (CREATE SEQUENCE). Do czego służy?', ['Do wydawania kolejnych numerów', 'Do sortowania', 'Do kopii', 'Do powtarzania zapytania co godzinę'], 'IDENTITY używa jej pod spodem. Osobna sekwencja może obsłużyć kilka tabel.'),
    69: Q('A', 'Nieudany INSERT zużył numer 5. Jaki dostanie następny wiersz?', ['6', '5', '1', '0'], 'Sekwencja nie cofa się po błędzie ani po ROLLBACK. Dziury są normalne.'),
    70: Q('D', 'Po imporcie z własnymi numerami INSERT zgłasza powtórzony klucz. Czemu?', ['Zły typ', 'Brak indeksu', 'Pełny dysk', 'Licznik nie wie o zaimportowanych numerach'], 'Ustaw go: ALTER TABLE … ALTER COLUMN id RESTART WITH 5001.'),
    71: Q('C', 'Dwa pliki migracji z tym samym numerem V12 na dwóch gałęziach. Skutek?', ['Wykona się szybszy', 'Wykonają się oba po kolei', 'Flyway odmówi uruchomienia', 'Git sam zmieni jeden numer na V13'], 'Pomagają numery z datą i godziną, np. V20260504_1200.'),
    72: Q('C', 'Czy w migracji używać klas Javy z projektu, np. encji?', ['Tak', 'Tak, będzie krócej', 'Lepiej nie, bo klasa się zmieni, a migracja ma zostać taka sama', 'Tak, ale wyłącznie gdy klasa ma adnotacje'], 'Czysty SQL sprzed roku zadziała tak samo na nowej bazie.'),
    73: Q('C', 'Nowa osoba w zespole uruchamia projekt. Skąd weźmie tabele?', ['Od kolegi na pendrivie', 'Z produkcji', 'Z migracji uruchomionych na pustej bazie', 'Wpisze CREATE TABLE z pamięci'], 'To też dobry test: jeśli się nie uda, w plikach czegoś brakuje.'),
    74: Q('D', 'Dodanie UNIQUE w PostgreSQL bez długiej blokady?', ['Nie da się', 'TRUNCATE', 'RENAME', 'Indeks CONCURRENTLY, potem ADD CONSTRAINT … USING INDEX'], 'Długie budowanie indeksu odbywa się obok, a sama zmiana trwa chwilę.'),
    75: Q('D', 'Która nazwa pliku migracji mówi najwięcej?', ['V8__zmiana.sql', 'V8__fix.sql', 'V8__nowe.sql', 'V8__dodaj_kolor_butow.sql'], 'Po roku lista plików czyta się jak historia bazy.'),
    76: Q('B', 'CREATE OR REPLACE VIEW. Co robi z istniejącym widokiem?', ['Zgłasza błąd', 'Podmienia zapytanie', 'Tworzy drugi', 'Usuwa także tabelę, z której widok czyta'], 'Tabela nie ma takiego polecenia, bo trzeba by coś zrobić z danymi.'),
    77: Q('C', 'Dwie wersje aplikacji zapisują: stara do nazwa, nowa do model. Co po przełączeniu?', ['Nic', 'Usunąć obie kolumny', 'Uzupełnić model tam, gdzie jest pusty', 'Przepisać wszystkie wiersze ręcznie z ekranu'], 'Ta dogrywka zbiera wiersze zapisane w ostatniej chwili przez starą wersję.'),
    78: Q('A', 'Kiedy zmiana nazwy przez RENAME jest w porządku?', ['Gdy nikt poza Tobą nie używa bazy', 'Zawsze', 'Nigdy', 'Gdy tabela ma mniej niż sto wierszy'], 'Liczba wierszy nie ma znaczenia. Ważne, czy ktoś czyta starą nazwę.'),
    79: Q('C', 'Jak wykryć, że baza testowa i produkcyjna różnią się budową?', ['Wzrokiem', 'Po rozmiarze', 'Porównać information_schema.columns', 'Porównać liczbę wierszy w każdej tabeli'], 'Różnica zwykle znaczy, że ktoś coś zmienił ręcznie.'),
    80: Q('B', 'Zmiana VARCHAR(50) na VARCHAR(100) w PostgreSQL. Jak bardzo jest groźna?', ['Bardzo, przepisuje tabelę', 'Mało, zmienia tylko opis kolumny', 'Usuwa indeksy', 'Bardzo, bo ucina wszystkie teksty'], 'W drugą stronę baza musi sprawdzić każdy wiersz.'),
    81: Q('C', 'Tabela ma 3 widoki i chcesz zmienić typ kolumny. Co może przeszkodzić?', ['Nazwa', 'Liczba wierszy', 'PostgreSQL odmówi, bo widoki jej używają', 'Widoki same się usuną i przepadną'], 'Usuń widoki, zmień typ i utwórz je z powrotem w tej samej migracji.'),
    82: Q('B', 'Kolejność tworzenia: pozycje, zamówienia, klienci. Co jest nie tak?', ['Nic', 'Pozycje wskazują na tabelę, której jeszcze nie ma', 'Nazwy', 'Tabele powinny powstać alfabetycznie'], 'Najpierw tabele wskazywane. Usuwanie w odwrotnej kolejności.'),
    83: Q('C', 'Zmiana na produkcji trwa 20 minut. Co powinno być gotowe wcześniej?', ['Nic', 'Druga klawiatura', 'Próba na kopii i plan, kiedy przerwać', 'Wyłączenie wszystkich powiadomień o błędach'], 'Z próby wiesz, ile to trwa. Gdy trwa dużo dłużej, przerywasz według planu.'),
    84: Q('D', 'DDL, DML, DCL, TCL. Do której grupy należy GRANT?', ['DDL', 'DML', 'TCL', 'DCL'], 'DCL to prawa dostępu, TCL to COMMIT i ROLLBACK. Na rozmowie wystarczy pamiętać DDL i DML.'),
    85: Q('D', 'Jak zrobić archiwum starych zamówień?', ['DROP i nadzieja', 'TRUNCATE', 'Zmienić im numery', 'Skopiować i usunąć w jednej transakcji'], 'Liczba skopiowanych i usuniętych wierszy musi być równa.'),
    86: Q('B', 'Kto zmienia budowę bazy w dobrym zespole?', ['Kto pierwszy wstanie', 'Migracja sprawdzona w przeglądzie kodu', 'Administrator z pamięci', 'Każdy ze swojego okna DBeaver'], 'Druga osoba zauważy brak DEFAULT albo blokadę, zanim zrobi to klient.'),
    87: Q('D', 'Usuwasz kolumnę w PostgreSQL. Czy miejsce na dysku wraca od razu?', ['Tak', 'Tak, po sekundzie', 'Tak, po restarcie', 'Nie, dopiero po przebudowie wierszy'], 'Samo usunięcie jest za to błyskawiczne: baza oznacza kolumnę jako usuniętą.'),
    88: Q('D', 'Dlaczego migracja działała na H2, a na PostgreSQL nie?', ['PostgreSQL jest zepsuty', 'Zły dzień', 'Za mało danych', 'Składnia i zachowanie baz się różnią'], 'Testuj migracje na tej samej bazie i wersji co produkcja, np. przez Testcontainers.'),
    89: Q('B', 'Kolumna usunięta przez pomyłkę 10 minut temu. Skąd ją wziąć?', ['Z ROLLBACK', 'Z kopii zapasowej odtworzonej obok', 'Z logów aplikacji', 'Z polecenia UNDO, które ma każda baza'], 'Odtwarzasz do osobnej bazy i przenosisz tylko tę kolumnę. Nie nadpisuj świeżych danych.'),
    90: Q('D', 'Migracja dodaje 1 mln wierszy słownika i trwa długo. Lepsze miejsce?', ['Konstruktor klasy', 'Widok', 'Komentarz', 'Osobny skrypt uruchamiany po wdrożeniu'], 'Start aplikacji czeka na migracje. Długą pracę lepiej wykonać obok, partiami.'),
    91: Q('C', 'Rekrutacja: „DELETE, TRUNCATE, DROP?”', ['To samo', 'DROP jest najwolniejszy', 'Wybrane wiersze, wszystkie wiersze, cała tabela', 'DELETE usuwa kolumny, TRUNCATE wiersze'], 'Dodaj różnicę w wycofywaniu i numeracji między bazami.'),
    92: Q('B', 'Rekrutacja: „jak zmienisz nazwę kolumny bez przerwy?”', ['RENAME w nocy', 'Nowa kolumna, zapis do obu, kopiowanie, przełączenie, usunięcie', 'Nowa baza', 'Wyłączę sklep na godzinę i zmienię wszystko naraz'], 'Nazywa się to expand and contract: najpierw rozszerz, potem zwęź.'),
    93: Q('B', 'Rekrutacja: „czemu migracje zamiast ddl-auto?”', ['Bo są modne', 'Są zapisane, sprawdzone i takie same wszędzie', 'Bo Hibernate nie umie tworzyć tabel', 'Bo działają szybciej niż zwykłe zapytania'], 'Dodaj, że update w Hibernate nie poradzi sobie ze zmianą nazwy.'),
    94: Q('B', 'Które zdanie jest fałszywe?', ['DROP usuwa też dane', 'TRUNCATE przyjmuje WHERE', 'ALTER działa na istniejącej tabeli', 'DDL w PostgreSQL można wycofać'], 'TRUNCATE czyści całość. Do wybranych wierszy służy DELETE.'),
    95: Q('B', 'Który fragment migracji jest bezpieczny dla starej wersji?', ['DROP COLUMN nazwa', 'ADD COLUMN kolor VARCHAR(20)', 'RENAME COLUMN nazwa TO model', 'ADD COLUMN waga INT NOT NULL'], 'Nowa kolumna może być pusta, więc stary kod dalej zapisuje i czyta.'),
    96: Q('D', '„Po wdrożeniu przez 3 minuty były błędy: column nazwa does not exist”. Co się stało?', ['Awaria dysku', 'Zły typ', 'Brak indeksu', 'Kolumna zniknęła, zanim zniknęła stara wersja'], 'Usuwanie przenieś do następnego wydania.'),
    97: Q('B', '„Testy działają, na produkcji: column kolor does not exist”. Co sprawdzisz?', ['Wersję Javy', 'Czy migracja jest w wydaniu i czy się wykonała', 'Pamięć', 'Czy kolumna nie jest zbyt długa'], 'Zajrzyj do flyway_schema_history. Test mógł używać ddl-auto=create.'),
    98: Q('A', 'Ułóż kolejność bezpiecznej zmiany kolumny.', ['Dodaj, pisz do obu, kopiuj, czytaj nową, usuń starą', 'Usuń, dodaj, kopiuj', 'Kopiuj, usuń, dodaj, pisz', 'Czytaj nową, dodaj ją, usuń starą i kopiuj'], 'Usuwanie jest zawsze ostatnie, bo jako jedyne niczego nie da się po nim cofnąć.'),
    99: Q('B', 'Co wybierzesz do pustej tabeli przed każdym testem?', ['DROP DATABASE', 'TRUNCATE … RESTART IDENTITY', 'UPDATE na NULL', 'DELETE wiersz po wierszu z poziomu Javy'], 'Szybko i zawsze od numeru 1, więc wyniki są powtarzalne.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Zmiany najlepiej robić ręcznie', 'Najpierw dodaj, na końcu usuwaj, a wszystko zapisz w migracji', 'DROP zawsze można cofnąć', 'Budowę bazy ustala się raz i nigdy nie zmienia'], 'Budowa będzie się zmieniać. Chodzi o to, by klient tego nie zauważył.'),
  },
  grafiki: [
    { plik: 'q-numer', pytania: [14, 15, 69], svg: ['tabele', { title: 'Ala i Olek mają numery 1 i 2. Czyścisz tabelę i dodajesz Ewę',
      alt: 'W H2 i PostgreSQL po DELETE i po TRUNCATE Ewa ma numer 3. Po TRUNCATE RESTART IDENTITY numer 1. W MySQL po samym TRUNCATE numer 1.',
      tables: [{ name: 'numer Ewy', cols: ['czyszczenie', 'H2, PostgreSQL', 'MySQL'], rows: [['DELETE', '3', '3'], ['TRUNCATE', '3', '1'], ['TRUNCATE … RESTART IDENTITY', '1', 'nie ma takiego zapisu']], cell: { '1,1': 'host', '1,2': 'host', '2,1': 'ok' } }], note: 'Licznik żyje osobno, obok wierszy.' }] },
    { plik: 'q-kolumna', pytania: [5, 11, 12, 13, 26], svg: ['warstwy', { title: 'Nowa kolumna w tabeli, która ma już wiersze',
      alt: 'ADD kolor: stare wiersze mają NULL. ADD sztuk DEFAULT 0: stare mają 0. ADD waga NOT NULL: błąd, bo nie ma czego wpisać.',
      rows: [{ name: 'ADD kolor', desc: 'nie ma wartości na start', tag: 'NULL', tone: 'brak' }, { name: 'ADD … DEFAULT 0', desc: 'baza wpisuje podaną wartość', tag: '0', tone: 'ok' }, { name: 'ADD … NOT NULL', desc: 'musi coś być, a nie ma co wpisać', tag: 'błąd', tone: 'no' }], note: 'Pytanie zawsze brzmi: co mają dostać stare wiersze?' }] },
    { plik: 'q-wersje', pytania: [19, 36, 39, 58, 95, 96], svg: ['tabele', { title: 'Podczas wdrożenia działają dwie wersje aplikacji',
      alt: 'Dodanie pustej kolumny nie przeszkadza żadnej wersji. Zmiana nazwy psuje starą. Dodanie wymaganej kolumny psuje zapis w starej. Usunięcie kolumny psuje starą.',
      tables: [{ name: 'co się stanie?', cols: ['zmiana', 'stara wersja', 'nowa wersja'], rows: [['ADD kolor', 'działa', 'działa'], ['RENAME nazwa TO model', 'błąd', 'działa'], ['ADD waga NOT NULL', 'błąd przy zapisie', 'działa'], ['DROP nazwa', 'błąd', 'działa']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'no', '3,1': 'no' } }], note: 'Najpierw zmiany, które nikomu nie przeszkadzają.' }] },
    { plik: 'q-blokada', pytania: [40, 41], svg: ['osCzasu', { title: 'Jeden czekający ALTER i cały sklep stoi',
      alt: 'Raport czyta tabelę. ALTER musi na niego czekać. Klient chce czytać tę samą tabelę i czeka za ALTER. Dopiero po raporcie rusza ALTER, a potem klient.',
      actors: ['raport', 'ALTER', 'klient'], steps: [{ who: 0, text: 'czyta 5 min', tone: 'net' }, { who: 1, text: 'czeka', tone: 'host' }, { who: 2, text: 'też czeka', tone: 'no' }, { who: 1, text: 'zmienia', tone: 'vio' }, { who: 2, text: 'czyta', tone: 'ok' }], note: 'Z lock_timeout ALTER rezygnuje po chwili i przepuszcza klientów.' }] },
    { plik: 'q-migracje', pytania: [27, 28, 29, 73], svg: ['tabele', { title: 'Pliki w projekcie i historia w bazie',
      alt: 'W projekcie są pliki V1, V2, V3 i V4. W historii bazy są V1, V2 i V3, więc uruchomi się tylko V4.',
      tables: [{ name: 'pliki', cols: ['migracja'], rows: [['V1__buty.sql'], ['V2__klienci.sql'], ['V3__kolor.sql'], ['V4__sztuk.sql']], mark: { 3: 'ok' } }, { name: 'historia w bazie', cols: ['numer', 'wynik'], rows: [['1', 'ok'], ['2', 'ok'], ['3', 'ok']], tone: 'vio' }], arrow: 'brakuje 4', note: 'Uruchomi się tylko V4. Zmiana w V2 zostanie wykryta po sumie kontrolnej.' }] },
  ],
};
