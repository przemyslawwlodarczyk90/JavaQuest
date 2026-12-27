// 09/11 Tworzenie i zmiana tabel z Javy: CREATE/ALTER/DROP, IF NOT EXISTS, metadane, kolejnosc, wlasny migrator, zmiany bez przestoju
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const POM = `static void run(Connection connection, String sql) throws SQLException { // polecenia zmieniające budowę tabel
    try (Statement statement = connection.createStatement()) {
        statement.execute(sql);
    }
}

static int update(Connection connection, String sql, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        return statement.executeUpdate();
    }
}

static List<String> texts(Connection connection, String sql, Object... values) throws SQLException { // pierwsza kolumna jako teksty
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        try (ResultSet rows = statement.executeQuery()) {
            List<String> result = new ArrayList<>();
            while (rows.next()) result.add(rows.getString(1));
            return result;
        }
    }
}

static List<String> columns(Connection connection, String table) throws SQLException {
    return texts(connection, "SELECT LOWER(column_name) FROM information_schema.columns WHERE LOWER(table_name) = ? ORDER BY ordinal_position", table);
}

`;
const KS = tab('ksiazki', 'id INT PRIMARY KEY, tytul VARCHAR(20)', [[1, 'Lalka'], [2, 'Potop']]);
const AUT = tab('autorzy', 'id INT PRIMARY KEY, nazwisko VARCHAR(20)', [[1, 'Prus']]);
const DZ = tab('dziela', 'id INT PRIMARY KEY, autor INT REFERENCES autorzy(id)', [[10, 1]]);
const ST = 'Statement statement = connection.createStatement();\n';
const CZ = (sel) => `ResultSet rows = statement.executeQuery("${sel}");\nrows.next();\nSystem.out.println(rows.getString(1));`;
const E = (...s) => s.map(x => `statement.execute("${x}");\n`).join('');
const KSIAZKI = "CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(50)); INSERT INTO ksiazki VALUES (1, 'Lalka'), (2, 'Potop');";
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Na Twoim komputerze program działa. Na serwerze: „nie ma kolumny telefon”, bo ktoś dodał ją ręcznie tylko u siebie. W tej lekcji nauczysz się tworzyć i zmieniać tabele z Javy tak, żeby każda baza wyglądała tak samo, a dane przetrwały zmianę.' },
    { naglowek: 'Tworzenie i kasowanie tabel z poziomu Javy', nowyNaglowek: 'Budowa i dane', tekst: '- `CREATE`, `ALTER`, `DROP` zmieniają **budowę** bazy (DDL).\n- `INSERT`, `UPDATE`, `DELETE` zmieniają **dane** (DML).\n\nJedne i drugie wysyłasz przez `Statement`. Dla DDL użyj `execute()`; zwróci `false`, bo nie ma wierszy do odczytania.' },
    { naglowek: 'DDL z kodu jako budowanie namiotu vs domu', nowyNaglowek: 'Namiot i dom', tekst: 'Namiot rozstawiasz i zwijasz, kiedy chcesz. Tak działa tabela w teście. W domu ktoś mieszka: zanim zburzysz ścianę, musisz wynieść meble i zapisać zmianę na planie. Tak działa tabela z prawdziwymi danymi, a planem są ponumerowane skrypty, czyli migracje.' },
    { naglowek: 'Cykl życia tabeli tworzonej z kodu', nowyNaglowek: 'Jeden skrypt, każda baza', tekst: 'Każda baza pamięta, które skrypty już wykonała. Przy starcie dostaje tylko brakujące:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Program startuje w trzech miejscach',
      alt: 'Nowa baza wykonuje trzy skrypty, testowa jeden brakujący, a aktualna żadnego. Na końcu wszystkie są takie same.',
      tables: [{ name: 'co wykona migrator', cols: ['skrypt', 'nowa baza', 'testowa', 'aktualna'], rows: [['V1 tabela klienci', 'wykona', 'już ma', 'już ma'], ['V2 kolumna telefon', 'wykona', 'już ma', 'już ma'], ['V3 indeks', 'wykona', 'wykona', 'już ma'], ['po starcie', 'wersja 3', 'wersja 3', 'wersja 3']], cell: { '0,1': 'net', '1,1': 'net', '2,1': 'net', '2,2': 'net', '3,1': 'ok', '3,2': 'ok', '3,3': 'ok' } }], note: 'Wykonanego skryptu już nie zmieniasz. Poprawkę piszesz jako V4.' }] } },
    { naglowek: 'CREATE TABLE i DROP TABLE z poziomu Javy', nowyNaglowek: 'Praktyka: tabela na czas testu', tekst: 'Baza w pamięci bez nazwy należy do jednego połączenia i znika razem z nim:', kod: `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
     Statement statement = connection.createStatement()) {
    statement.execute("""
            CREATE TABLE ksiazki (
                id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                tytul VARCHAR(100) NOT NULL,
                cena  DECIMAL(10, 2) CHECK (cena >= 0)
            )""");
    statement.executeUpdate("INSERT INTO ksiazki (tytul, cena) VALUES ('Lalka', 39.90)");
    // … test …
} // połączenie zamknięte, bazy już nie ma, nie trzeba DROP` },
    { naglowek: 'Bezpieczne warianty: IF NOT EXISTS, IF EXISTS, ALTER TABLE', nowyNaglowek: 'Praktyka: zmiana istniejącej tabeli', tekst: 'Tabela ma już dane, więc kolumnę wymaganą dodajesz na raty:', kod: `-- 1. najpierw bez wymagania, stare wiersze dostają NULL
ALTER TABLE klienci ADD COLUMN kraj VARCHAR(2);
-- 2. uzupełnij stare wiersze
UPDATE klienci SET kraj = 'PL' WHERE kraj IS NULL;
-- 3. dopiero teraz wymagaj
ALTER TABLE klienci ALTER COLUMN kraj SET NOT NULL;

-- gdy wystarczy jedna wartość dla wszystkich, zrobi to jedno polecenie
ALTER TABLE klienci ADD COLUMN aktywny BOOLEAN DEFAULT TRUE NOT NULL;` },
    { naglowek: 'Wzorzec setUp/tearDown w testach', nowyNaglowek: 'Zmiana nazwy bez przestoju', tekst: 'Podczas wdrożenia przez chwilę działa stary i nowy program. Dlatego nazwy nie zmienia się jednym `RENAME`:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Kolumna tel ma się nazywać telefon',
      alt: 'Najpierw dodaj nową kolumnę, potem wdroż program piszący do obu i przepisz stare dane, na końcu usuń starą kolumnę.',
      steps: [{ code: 'dodaj', lines: ['kolumna telefon', 'obok tel'], tone: 'net' }, { code: 'pisz do obu', lines: ['nowy program', 'zna obie'], tone: 'net' }, { code: 'przepisz', lines: ['stare wiersze', 'tel → telefon'], tone: 'net' }, { code: 'usuń tel', lines: ['gdy nikt', 'jej nie używa'], tone: 'ok' }], note: 'Do trzeciego kroku działa i stary, i nowy program.' }] } },
    { naglowek: 'CTAS i sprawdzanie istnienia tabeli przez metadane', nowyNaglowek: 'Zapytaj bazę, co w niej jest', tekst: 'H2 zapisuje nazwy bez cudzysłowu wielkimi literami, PostgreSQL małymi. Dlatego porównuj bez względu na wielkość liter:', kod: `static boolean tableExists(Connection connection, String name) throws SQLException {
    try (ResultSet tables = connection.getMetaData()
            .getTables(null, connection.getSchema(), "%", new String[]{"TABLE", "BASE TABLE"})) {
        while (tables.next()) {
            if (tables.getString("TABLE_NAME").equalsIgnoreCase(name)) return true;
        }
        return false;
    }
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Testy: świeża baza przed każdym testem.\n- Flyway i Liquibase: wykonują skrypty przy starcie aplikacji.\n- `ddl-auto` w Hibernate: `create-drop` w testach, `validate` na serwerze.\n- Import pliku do tabeli tymczasowej, sprawdzenie i dopiero przepisanie.' },
    { naglowek: 'Pułapka: DROP TABLE w złej kolejności', nowyNaglowek: 'Pułapki', tekst: '- `IF NOT EXISTS` patrzy tylko na nazwę. Stara tabela bez nowej kolumny też „istnieje”.\n- W H2, MySQL i Oracle `CREATE TABLE` zatwierdza otwartą transakcję. `rollback()` już nic nie cofnie.\n- Tabeli, na którą wskazuje klucz obcy, nie usuniesz pierwszej.\n- `CREATE TABLE … AS SELECT` kopiuje dane, ale bez kluczy i indeksów.\n- Nazwy tabeli nie podasz przez `?`. Bierz ją tylko z listy w kodzie.' },
    { naglowek: 'Usunięcie tabeli-rodzica przed dziećmi', nowyNaglowek: 'Źle: zmiana schowana w kodzie', tekst: 'Na nowej bazie działa, na starej nie zrobi nic:', kod: `statement.execute("""
        CREATE TABLE IF NOT EXISTS klienci (
            id      INT PRIMARY KEY,
            email   VARCHAR(100),
            telefon VARCHAR(20)      -- dopisane dzisiaj
        )""");
statement.executeUpdate("UPDATE klienci SET telefon = '600100200' WHERE id = 1");
// stara baza: tabela już jest, polecenie pominięte, a potem „nie ma kolumny telefon”` },
    { naglowek: 'Poprawka: usuwanie od "dzieci" do "rodzica"', nowyNaglowek: 'Dobrze: osobny, ponumerowany krok', tekst: 'Każda zmiana to nowy skrypt. Baza zapisuje, że już go ma:', kod: `V1__klienci.sql      CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(100));
V2__telefon.sql      ALTER TABLE klienci ADD COLUMN telefon VARCHAR(20);

for (Migration migration : migrations) {               // po kolei: 1, 2, 3 …
    if (applied.contains(migration.version())) continue; // ta baza już to ma
    statement.execute(migration.sql());
    saveVersion(connection, migration.version());
}` },
    { naglowek: 'Kiedy DDL z kodu, kiedy migracje', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Test, demo, nauka: `CREATE TABLE` wprost z kodu, baza w pamięci.\n- Dane robocze na chwilę: tabela tymczasowa.\n- Program, z którego ktoś korzysta: migracje (Flyway, Liquibase).\n- Własny migrator: tylko do nauki, żeby wiedzieć, co robią gotowe.' },
    { naglowek: 'Podsumowanie', tekst: 'Tabele da się tworzyć z Javy tak samo jak wysyłać inne polecenia. Gdy są w nich prawdziwe dane, zmieniaj je ponumerowanymi skryptami, małymi krokami i po sprawdzeniu danych. Usuwanie kolumny zostaw na koniec, gdy nikt już z niej nie korzysta.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz tabelę książek z numerem nadawanym przez bazę, ceną i datą. Dodaj dwie i odczytaj.', hint: 'GENERATED ALWAYS AS IDENTITY, DECIMAL(10, 2), DATE.', solution: M('', `run(connection, """
        CREATE TABLE ksiazki (
            id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            tytul VARCHAR(50) NOT NULL,
            cena DECIMAL(10, 2) CHECK (cena >= 0),
            dodana DATE NOT NULL
        )""");
update(connection, "INSERT INTO ksiazki (tytul, cena, dodana) VALUES (?, ?, ?)", "Lalka", new BigDecimal("39.90"), LocalDate.of(2030, 5, 1));
update(connection, "INSERT INTO ksiazki (tytul, cena, dodana) VALUES (?, ?, ?)", "Potop", new BigDecimal("55"), LocalDate.of(2030, 5, 2));
System.out.println(texts(connection, "SELECT id || ' ' || tytul || ' ' || cena || ' ' || dodana FROM ksiazki ORDER BY id")); // 1 Lalka 39.90 …`, POM) },
    2: { prompt: 'Udowodnij, że IF NOT EXISTS nie dodaje kolumny do istniejącej tabeli. Dodaj ją właściwie.', hint: 'Porównaj listę kolumn po każdym poleceniu.', solution: M('CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(50));', `run(connection, "CREATE TABLE IF NOT EXISTS klienci (id INT PRIMARY KEY, email VARCHAR(50), telefon VARCHAR(20))");
System.out.println("po IF NOT EXISTS " + columns(connection, "klienci")); // [id, email]
run(connection, "ALTER TABLE klienci ADD COLUMN telefon VARCHAR(20)");
System.out.println("po ALTER " + columns(connection, "klienci"));         // [id, email, telefon]`, POM) },
    3: { prompt: 'Dodaj do tabeli z danymi kolumnę bez DEFAULT i z DEFAULT. Porównaj stare wiersze.', hint: 'Bez DEFAULT stare wiersze mają NULL.', solution: M(KSIAZKI, `run(connection, "ALTER TABLE ksiazki ADD COLUMN ocena INT");
run(connection, "ALTER TABLE ksiazki ADD COLUMN dostepna BOOLEAN DEFAULT TRUE NOT NULL");
System.out.println("ocena " + texts(connection, "SELECT ocena FROM ksiazki"));       // [null, null]
System.out.println("dostępna " + texts(connection, "SELECT dostepna FROM ksiazki")); // [TRUE, TRUE]`, POM) },
    4: { prompt: 'Dodaj wymaganą kolumnę „kraj” bez DEFAULT. Pokaż, że od razu się nie da, i zrób to w trzech krokach.', hint: 'Dodaj, uzupełnij, ustaw NOT NULL.', solution: M("CREATE TABLE klienci (id INT PRIMARY KEY, telefon VARCHAR(15)); INSERT INTO klienci VALUES (1, '+48600100200'), (2, '+49151000000');", `try {
    run(connection, "ALTER TABLE klienci ADD COLUMN kraj VARCHAR(2) NOT NULL");
} catch (SQLException e) {
    System.out.println("odmowa " + e.getSQLState()); // stare wiersze nie mają co tam wpisać
}
run(connection, "ALTER TABLE klienci ADD COLUMN kraj VARCHAR(2)");
System.out.println("uzupełniono " + update(connection, "UPDATE klienci SET kraj = CASE WHEN telefon LIKE '+48%' THEN 'PL' ELSE 'DE' END WHERE kraj IS NULL"));
run(connection, "ALTER TABLE klienci ALTER COLUMN kraj SET NOT NULL");
System.out.println(texts(connection, "SELECT id || ' ' || kraj FROM klienci ORDER BY id")); // [1 PL, 2 DE]`, POM) },
    5: { prompt: 'Sprawdź, czy tabela istnieje, niezależnie od wielkości liter w nazwie.', hint: 'getMetaData().getTables(…) i equalsIgnoreCase.', solution: M(KSIAZKI, `for (String name : List.of("ksiazki", "KSIAZKI", "filmy")) System.out.println(name + ": " + tableExists(connection, name)); // true, true, false`, `static boolean tableExists(Connection connection, String name) throws SQLException {
    try (ResultSet tables = connection.getMetaData().getTables(null, connection.getSchema(), "%", new String[]{"TABLE", "BASE TABLE"})) {
        while (tables.next()) {
            if (tables.getString("TABLE_NAME").equalsIgnoreCase(name)) return true;
        }
        return false;
    }
}

`) },
    6: { prompt: 'Usuń wszystkie tabele w dobrej kolejności, odczytując klucze obce z bazy.', hint: 'getExportedKeys pokazuje, kto wskazuje na tabelę. Usuwaj te, na które nikt nie wskazuje.', solution: M(`CREATE TABLE autorzy (id INT PRIMARY KEY);
CREATE TABLE ksiazki (id INT PRIMARY KEY, autor INT REFERENCES autorzy(id));
CREATE TABLE opinie (id INT PRIMARY KEY, ksiazka INT REFERENCES ksiazki(id));`, `List<String> left = new ArrayList<>(texts(connection, "SELECT table_name FROM information_schema.tables WHERE table_schema = 'PUBLIC' ORDER BY table_name"));
while (!left.isEmpty()) {
    String free = left.stream().filter(table -> !isReferenced(connection, table)).findFirst()
            .orElseThrow(() -> new IllegalStateException("Tabele wskazują na siebie w kółko: " + left));
    run(connection, "DROP TABLE " + free); // nazwa pochodzi z bazy, nie od użytkownika
    left.remove(free);
    System.out.println("usunięto " + free.toLowerCase()); // opinie, ksiazki, autorzy
}`, POM + `static boolean isReferenced(Connection connection, String table) {
    try (ResultSet keys = connection.getMetaData().getExportedKeys(null, null, table)) {
        while (keys.next()) {
            if (!keys.getString("FKTABLE_NAME").equals(table)) return true; // klucz do samej siebie nie przeszkadza
        }
        return false;
    } catch (SQLException e) {
        throw new IllegalStateException(e);
    }
}

`) },
    7: { prompt: 'Napisz mały migrator: lista skryptów, tabela wersji, każdy skrypt wykonany raz. Uruchom go dwa razy.', hint: 'Pominięcie, gdy numer jest już w tabeli wersje.', solution: M('', `List<String> scripts = new ArrayList<>(List.of(
        "CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(50))",
        "ALTER TABLE klienci ADD COLUMN telefon VARCHAR(20)"));
System.out.println("wykonane " + migrate(connection, scripts)); // [1, 2]
System.out.println("wykonane " + migrate(connection, scripts)); // []
scripts.add("CREATE INDEX klienci_email ON klienci (email)");
System.out.println("wykonane " + migrate(connection, scripts)); // [3]`, POM + `static List<Integer> migrate(Connection connection, List<String> scripts) throws SQLException {
    run(connection, "CREATE TABLE IF NOT EXISTS wersje (nr INT PRIMARY KEY, kiedy TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
    List<String> applied = texts(connection, "SELECT nr FROM wersje");
    List<Integer> done = new ArrayList<>();
    for (int i = 0; i < scripts.size(); i++) {
        int version = i + 1;
        if (applied.contains(String.valueOf(version))) continue;
        run(connection, scripts.get(i));
        update(connection, "INSERT INTO wersje (nr) VALUES (?)", version);
        done.add(version);
    }
    return done;
}

`) },
    8: { prompt: 'Rozbuduj migrator: gdy ktoś zmienił treść już wykonanego skryptu, przerwij z czytelnym komunikatem.', hint: 'Zapisz skrót SHA-256 treści i porównaj przy starcie.', solution: M('CREATE TABLE wersje (nr INT PRIMARY KEY, skrot VARCHAR(64) NOT NULL);', `migrate(connection, 1, "CREATE TABLE klienci (id INT PRIMARY KEY)");
migrate(connection, 1, "CREATE TABLE klienci (id INT PRIMARY KEY)"); // bez zmian, pomija
try {
    migrate(connection, 1, "CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(50))");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}`, POM + `static void migrate(Connection connection, int version, String sql) throws Exception {
    byte[] hash = MessageDigest.getInstance("SHA-256").digest(sql.strip().replace("\\r\\n", "\\n").getBytes(StandardCharsets.UTF_8)); // koniec linii Windows i Linux ma dać ten sam skrót
    String checksum = HexFormat.of().formatHex(hash);
    List<String> saved = texts(connection, "SELECT skrot FROM wersje WHERE nr = ?", version);
    if (saved.isEmpty()) {
        run(connection, sql);
        update(connection, "INSERT INTO wersje VALUES (?, ?)", version, checksum);
        System.out.println("wykonano V" + version);
    } else if (saved.get(0).equals(checksum)) {
        System.out.println("pominięto V" + version);
    } else {
        throw new IllegalStateException("Skrypt V" + version + " zmieniono po wykonaniu. Przywróć go i dodaj nowy.");
    }
}

`, ['java.security.MessageDigest', 'java.util.HexFormat']) },
    9: { prompt: 'Migracja z dwóch poleceń pada na drugim. Sprawdź, co zostało w bazie, i zaproponuj naprawę.', hint: 'W H2 CREATE TABLE zatwierdza się od razu, więc rollback() go nie cofnie.', solution: M('', `connection.setAutoCommit(false);
try {
    run(connection, "CREATE TABLE rabaty (id INT PRIMARY KEY)");
    run(connection, "ALTER TABLE klienci ADD COLUMN rabat INT"); // nie ma takiej tabeli
    connection.commit();
} catch (SQLException e) {
    connection.rollback();
    System.out.println("błąd " + e.getSQLState());
}
System.out.println("rabaty nadal istnieje: " + !columns(connection, "rabaty").isEmpty()); // true
run(connection, "DROP TABLE IF EXISTS rabaty"); // sprzątanie połowy, dopiero potem ponowna próba
System.out.println("po sprzątaniu: " + !columns(connection, "rabaty").isEmpty());         // false
// w PostgreSQL rollback() cofnąłby oba polecenia. Gdzie indziej: jeden skrypt, jedna zmiana`, POM) },
    10: { prompt: 'Trzy serwery startują naraz. Dopilnuj, żeby migrację wykonał tylko jeden, a reszta poczekała.', hint: 'Blokada wiersza na osobnym połączeniu, bo CREATE TABLE kończy transakcję.', solution: A(POM, `String url = "jdbc:h2:mem:start;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000";
try (Connection setup = DriverManager.getConnection(url)) {
    run(setup, "CREATE TABLE blokada (id INT PRIMARY KEY); INSERT INTO blokada VALUES (1); CREATE TABLE wersje (nr INT PRIMARY KEY)");
    AtomicInteger executed = new AtomicInteger(), skipped = new AtomicInteger();
    try (ExecutorService servers = Executors.newFixedThreadPool(3)) {
        for (int i = 0; i < 3; i++) servers.submit(() -> {
            try (Connection lock = DriverManager.getConnection(url); Connection work = DriverManager.getConnection(url)) {
                lock.setAutoCommit(false);
                texts(lock, "SELECT id FROM blokada WHERE id = 1 FOR UPDATE"); // drugi i trzeci czekają tutaj
                if (texts(work, "SELECT nr FROM wersje WHERE nr = 1").isEmpty()) {
                    run(work, "CREATE TABLE klienci (id INT PRIMARY KEY)");
                    update(work, "INSERT INTO wersje VALUES (1)");
                    executed.incrementAndGet();
                } else {
                    skipped.incrementAndGet();
                }
                lock.commit();
            }
            return null;
        });
    }
    System.out.println("wykonał " + executed + ", pominęło " + skipped); // 1, 2
}`) },
    11: { prompt: 'Zmień nazwę kolumny tel na telefon tak, żeby w trakcie zmiany działał i stary, i nowy program.', hint: 'Dodaj nową, przepisz, czytaj COALESCE(telefon, tel), na końcu usuń starą.', solution: M("CREATE TABLE klienci (id INT PRIMARY KEY, tel VARCHAR(15)); INSERT INTO klienci VALUES (1, '600100200');", `String read = "SELECT COALESCE(telefon, tel) FROM klienci ORDER BY id";
run(connection, "ALTER TABLE klienci ADD COLUMN telefon VARCHAR(15)");
update(connection, "INSERT INTO klienci (id, tel) VALUES (2, '600300400')");                      // stary program nadal działa
update(connection, "INSERT INTO klienci (id, tel, telefon) VALUES (3, '600500600', '600500600')"); // nowy pisze do obu
System.out.println("czytanie w trakcie " + texts(connection, read));
System.out.println("przepisano " + update(connection, "UPDATE klienci SET telefon = tel WHERE telefon IS NULL")); // 2
run(connection, "ALTER TABLE klienci DROP COLUMN tel"); // dopiero, gdy starego programu już nie ma
System.out.println(columns(connection, "klienci") + " " + texts(connection, "SELECT telefon FROM klienci ORDER BY id"));`, POM) },
    12: { prompt: 'Kolumna rok jest tekstem. Zamień ją na liczbę, ale najpierw znajdź wartości, których się nie da.', hint: "NOT REGEXP_LIKE(rok, '^[0-9]{4}$').", solution: M("CREATE TABLE filmy (id INT PRIMARY KEY, rok VARCHAR(10)); INSERT INTO filmy VALUES (1, '1999'), (2, 'ok. 2005'), (3, '2010'), (4, NULL);", `System.out.println("do poprawy " + texts(connection, "SELECT id || ': ' || rok FROM filmy WHERE NOT REGEXP_LIKE(rok, '^[0-9]{4}$')"));
try {
    run(connection, "ALTER TABLE filmy ALTER COLUMN rok SET DATA TYPE INT");
} catch (SQLException e) {
    System.out.println("odmowa " + e.getSQLState()); // jeden zły wiersz zatrzymuje całość
}
update(connection, "UPDATE filmy SET rok = '2005' WHERE id = 2"); // decyzja człowieka
run(connection, "ALTER TABLE filmy ALTER COLUMN rok SET DATA TYPE INT");
System.out.println("średnia z trzech: " + texts(connection, "SELECT CAST(AVG(rok) AS INT) FROM filmy")); // [2005], NULL się nie liczy`, POM) },
    13: { prompt: 'Skróć kolumnę z 50 do 10 znaków, ale tylko gdy nic się nie utnie.', hint: 'SELECT MAX(LENGTH(…)).', solution: M(KSIAZKI, `System.out.println(shorten(connection, 10)); // skrócone
update(connection, "INSERT INTO ksiazki VALUES (3, 'W pustyni')");
System.out.println(shorten(connection, 8));  // za krótko, najdłuższy ma 9`, POM + `static String shorten(Connection connection, int size) throws SQLException {
    int longest = Integer.parseInt(texts(connection, "SELECT COALESCE(MAX(LENGTH(tytul)), 0) FROM ksiazki").get(0));
    if (longest > size) return "za krótko, najdłuższy tytuł ma " + longest;
    run(connection, "ALTER TABLE ksiazki ALTER COLUMN tytul SET DATA TYPE VARCHAR(" + size + ")"); // liczba typu int, więc bezpieczna
    return "skrócone do " + size;
}

`) },
    14: { prompt: 'Dodaj UNIQUE na e-mail w tabeli z danymi. Najpierw pokaż powtórki i zdecyduj, co z nimi.', hint: 'GROUP BY LOWER(email) HAVING COUNT(*) > 1.', solution: M("CREATE TABLE konta (id INT PRIMARY KEY, email VARCHAR(20)); INSERT INTO konta VALUES (1, 'ala@x.pl'), (2, 'olek@x.pl'), (3, 'Ala@x.pl');", `System.out.println("powtórki " + texts(connection, "SELECT adres || ' x' || COUNT(*) FROM (SELECT LOWER(email) AS adres FROM konta) GROUP BY adres HAVING COUNT(*) > 1")); // [ala@x.pl x2]
update(connection, "UPDATE konta SET email = 'powtorka-' || id WHERE id NOT IN (SELECT MIN(id) FROM konta GROUP BY LOWER(email))");
update(connection, "UPDATE konta SET email = LOWER(email)");
run(connection, "ALTER TABLE konta ADD CONSTRAINT konta_email UNIQUE (email)"); // własna nazwa, łatwo ją potem usunąć
try {
    update(connection, "INSERT INTO konta VALUES (4, 'ala@x.pl')");
} catch (SQLException e) {
    System.out.println("pilnuje: " + e.getSQLState()); // 23505
}
System.out.println(texts(connection, "SELECT email FROM konta ORDER BY id"));`, POM) },
    15: { prompt: 'Podziel plik SQL na polecenia. Średnik w tekście i w komentarzu nie kończy polecenia.', hint: 'Idź znak po znaku i pamiętaj, czy jesteś w apostrofach.', solution: M('', `String script = """
        CREATE TABLE notatki (tekst VARCHAR(50)); -- średnik; w komentarzu
        INSERT INTO notatki VALUES ('mleko; chleb');
        INSERT INTO notatki VALUES ('to ''cytat''; koniec');
        """;
List<String> commands = split(script);
for (String command : commands) run(connection, command);
System.out.println("poleceń " + commands.size() + ", " + texts(connection, "SELECT tekst FROM notatki"));`, POM + `static List<String> split(String script) {
    List<String> commands = new ArrayList<>();
    StringBuilder current = new StringBuilder();
    boolean quoted = false;
    for (int i = 0; i < script.length(); i++) {
        char c = script.charAt(i);
        if (!quoted && script.startsWith("--", i)) { // komentarz do końca linii
            while (i < script.length() && script.charAt(i) != '\\n') i++;
            continue;
        }
        if (c == '\\'') quoted = !quoted; // dwa apostrofy obok siebie przełączą dwa razy
        if (c == ';' && !quoted) {
            commands.add(current.toString().strip());
            current.setLength(0);
        } else {
            current.append(c);
        }
    }
    if (!current.toString().isBlank()) commands.add(current.toString().strip());
    return commands;
}

`) },
    16: { prompt: 'Zrób kopię tabeli przed ryzykowną zmianą i sprawdź, czego kopia nie ma.', hint: 'CREATE TABLE … AS SELECT nie kopiuje klucza głównego.', solution: M(KSIAZKI, `run(connection, "CREATE TABLE ksiazki_kopia AS SELECT * FROM ksiazki");
update(connection, "INSERT INTO ksiazki_kopia VALUES (1, 'drugi raz numer 1')"); // przechodzi!
System.out.println("w kopii numer 1 jest " + texts(connection, "SELECT COUNT(*) FROM ksiazki_kopia WHERE id = 1") + " razy"); // 2
update(connection, "DELETE FROM ksiazki_kopia WHERE tytul LIKE 'drugi%'");
run(connection, "ALTER TABLE ksiazki_kopia ALTER COLUMN id SET NOT NULL"); // tego kopia też nie przejęła
run(connection, "ALTER TABLE ksiazki_kopia ADD PRIMARY KEY (id)");
try {
    update(connection, "INSERT INTO ksiazki_kopia VALUES (1, 'drugi raz')");
} catch (SQLException e) {
    System.out.println("teraz odmowa " + e.getSQLState());
}`, POM) },
    17: { prompt: 'Użyj tabeli tymczasowej na listę numerów z pliku. Sprawdź, że drugie połączenie jej nie widzi.', hint: 'CREATE LOCAL TEMPORARY TABLE, a potem JOIN.', solution: A(POM, `String url = "jdbc:h2:mem:tymczasowe";
try (Connection mine = DriverManager.getConnection(url); Connection other = DriverManager.getConnection(url)) {
    run(mine, "CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(10)); INSERT INTO produkty VALUES (1, 'mleko'), (2, 'ser'), (3, 'chleb')");
    run(mine, "CREATE LOCAL TEMPORARY TABLE wybrane (id INT PRIMARY KEY)");
    for (int id : new int[]{1, 3}) update(mine, "INSERT INTO wybrane VALUES (?)", id);
    System.out.println(texts(mine, "SELECT p.nazwa FROM produkty p JOIN wybrane w ON w.id = p.id ORDER BY p.id")); // [mleko, chleb]
    try {
        texts(other, "SELECT id FROM wybrane");
    } catch (SQLException e) {
        System.out.println("drugie połączenie jej nie zna: " + e.getSQLState());
    }
}`) },
    18: { prompt: 'Dwa testy korzystają z tej samej nazwanej bazy i drugi pada. Pokaż to i napraw.', hint: 'Baza bez nazwy albo z losową nazwą dla każdego testu.', solution: A(POM + `static String test(String url) {
    try (Connection connection = DriverManager.getConnection(url)) {
        run(connection, "CREATE TABLE ksiazki (id INT PRIMARY KEY)");
        return "przeszedł";
    } catch (SQLException e) {
        return "padł, " + e.getSQLState(); // 42S01: tabela już jest
    }
}

`, `for (int i = 1; i <= 2; i++) System.out.println("wspólna baza, test " + i + " " + test("jdbc:h2:mem:testy;DB_CLOSE_DELAY=-1"));
for (int i = 1; i <= 2; i++) System.out.println("własna baza, test " + i + " " + test("jdbc:h2:mem:" + UUID.randomUUID()));`) },
    19: { prompt: 'Użytkownik wybiera tabelę do eksportu. Przyjmij nazwę tylko z dozwolonej listy.', hint: 'Set.of(…).contains(nazwa). Znak ? nie zastąpi nazwy tabeli.', solution: M(KSIAZKI, `for (String table : List.of("ksiazki", "ksiazki; DROP TABLE ksiazki")) {
    try {
        System.out.println(export(connection, table));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
System.out.println("tabela cała: " + texts(connection, "SELECT COUNT(*) FROM ksiazki"));`, POM + `static final Set<String> ALLOWED = Set.of("ksiazki", "autorzy");

static List<String> export(Connection connection, String table) throws SQLException {
    if (!ALLOWED.contains(table)) throw new IllegalArgumentException("Nie ma takiego eksportu");
    return texts(connection, "SELECT tytul FROM " + table + " ORDER BY id");
}

`) },
    20: { prompt: 'Wypisz opis tabeli: kolumna, typ, długość i czy wymagana.', hint: 'getMetaData().getColumns(…), pole IS_NULLABLE.', solution: M('CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(50) NOT NULL, saldo DECIMAL(10, 2));', `try (ResultSet column = connection.getMetaData().getColumns(null, null, "KLIENCI", "%")) { // H2: nazwy wielkimi literami
    while (column.next()) {
        System.out.println(column.getString("COLUMN_NAME").toLowerCase() + ": " + column.getString("TYPE_NAME") + "(" + column.getInt("COLUMN_SIZE") + ")"
                + ("NO".equals(column.getString("IS_NULLABLE")) ? ", wymagana" : "")); // przy INT liczba w nawiasie to bity
    }
}`) },
    21: { prompt: 'Przy starcie porównaj bazę z tym, czego oczekuje program, i wypisz wszystkie braki naraz.', hint: 'Mapa tabela → kolumny. Zbierz braki do listy, zamiast kończyć na pierwszym.', solution: M('CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(50));', `Map<String, List<String>> expected = new TreeMap<>(Map.of(
        "klienci", List.of("id", "email", "telefon"),
        "faktury", List.of("nr")));
List<String> problems = new ArrayList<>();
for (var table : expected.entrySet()) {
    List<String> real = columns(connection, table.getKey());
    if (real.isEmpty()) problems.add("brak tabeli " + table.getKey());
    else for (String column : table.getValue()) if (!real.contains(column)) problems.add("brak kolumny " + table.getKey() + "." + column);
}
System.out.println(problems); // [brak tabeli faktury, brak kolumny klienci.telefon]
// tak działa ddl-auto=validate w Hibernate, z tą różnicą, że kończy na pierwszym braku`, POM) },
    22: { prompt: 'Pokaż, że CREATE TABLE w H2 po cichu zatwierdza transakcję.', hint: 'INSERT, CREATE TABLE, rollback() i policz wiersze.', solution: M('CREATE TABLE konta (id INT PRIMARY KEY);', `connection.setAutoCommit(false);
update(connection, "INSERT INTO konta VALUES (1)");
connection.rollback();
System.out.println("sam INSERT: " + texts(connection, "SELECT COUNT(*) FROM konta"));         // [0]
update(connection, "INSERT INTO konta VALUES (1)");
run(connection, "CREATE TABLE inna (id INT)"); // zatwierdza też wcześniejszy INSERT
connection.rollback();
System.out.println("INSERT i CREATE TABLE: " + texts(connection, "SELECT COUNT(*) FROM konta")); // [1]`, POM) },
    23: { prompt: 'Napisz metodę czyszczącą bazę, która odmówi pracy na czymkolwiek poza bazą testową.', hint: 'Sprawdź connection.getMetaData().getURL(), zanim wyślesz DROP.', solution: M(KSIAZKI, `dropAll(connection.getMetaData().getURL(), connection);
System.out.println("tabel " + texts(connection, "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'PUBLIC'")); // [0]
try {
    dropAll("jdbc:postgresql://db.firma.pl/sklep", connection);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}`, POM + `static void dropAll(String url, Connection connection) throws SQLException {
    if (!url.startsWith("jdbc:h2:mem:")) throw new IllegalStateException("Odmowa: to nie jest baza testowa"); // lista dozwolonych, a nie zakazanych
    run(connection, "DROP ALL OBJECTS"); // polecenie H2
}

`) },
    24: { prompt: 'Dodaj indeks na dwóch kolumnach i odczytaj z bazy, jakie indeksy ma tabela.', hint: 'getIndexInfo zwraca po jednym wierszu na kolumnę indeksu.', solution: M('CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient INT, dzien DATE);', `run(connection, "CREATE INDEX IF NOT EXISTS zam_klient_dzien ON zamowienia (klient, dzien)");
run(connection, "CREATE INDEX IF NOT EXISTS zam_klient_dzien ON zamowienia (klient, dzien)"); // drugi raz bez błędu
Map<String, List<String>> indexes = new TreeMap<>();
try (ResultSet row = connection.getMetaData().getIndexInfo(null, null, "ZAMOWIENIA", false, false)) {
    while (row.next()) {
        boolean primary = row.getString("INDEX_NAME").startsWith("PRIMARY");
        indexes.computeIfAbsent(primary ? "klucz główny" : row.getString("INDEX_NAME").toLowerCase(), k -> new ArrayList<>()).add(row.getString("COLUMN_NAME").toLowerCase());
    }
}
System.out.println(indexes); // {klucz główny=[nr], zam_klient_dzien=[klient, dzien]}`, POM) },
    25: { prompt: 'Wypełnij słownik krajów przy każdym starcie: bez powtórek i z poprawioną nazwą.', hint: 'W H2 MERGE INTO … KEY (kod) VALUES, w PostgreSQL ON CONFLICT.', solution: M('CREATE TABLE kraje (kod CHAR(2) PRIMARY KEY, nazwa VARCHAR(20));', `seed(connection, Map.of("PL", "Polska", "DE", "Niemcy"));
seed(connection, Map.of("PL", "Polska", "DE", "Niemcy", "CZ", "Czechy")); // drugi start, nowy kraj
System.out.println(texts(connection, "SELECT kod || ' ' || nazwa FROM kraje ORDER BY kod")); // [CZ Czechy, DE Niemcy, PL Polska]`, POM + `static void seed(Connection connection, Map<String, String> countries) throws SQLException {
    for (var country : countries.entrySet()) {
        update(connection, "MERGE INTO kraje (kod, nazwa) KEY (kod) VALUES (?, ?)", country.getKey(), country.getValue());
    }
}

`) },
    26: { prompt: 'Dodaj klucz obcy do tabel z danymi. Najpierw znajdź zamówienia wskazujące na nikogo.', hint: 'LEFT JOIN … WHERE k.id IS NULL.', solution: M(`CREATE TABLE klienci (id INT PRIMARY KEY); INSERT INTO klienci VALUES (1), (2);
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient INT); INSERT INTO zamowienia VALUES (10, 1), (11, 7), (12, NULL);`, `String key = "ALTER TABLE zamowienia ADD CONSTRAINT zam_klient FOREIGN KEY (klient) REFERENCES klienci(id)";
try {
    run(connection, key);
} catch (SQLException e) {
    System.out.println("odmowa " + e.getSQLState());
}
System.out.println("sieroty " + texts(connection, "SELECT z.nr FROM zamowienia z LEFT JOIN klienci k ON k.id = z.klient WHERE z.klient IS NOT NULL AND k.id IS NULL")); // [11]
update(connection, "UPDATE zamowienia SET klient = NULL WHERE nr = 11"); // albo odtwórz klienta, to decyzja biznesu
run(connection, key);
System.out.println("klucz dodany, NULL mu nie przeszkadza");`, POM) },
    27: { prompt: 'Rozdziel kolumnę „kto” na imię i nazwisko. Wiersze, których nie da się podzielić, zostaw do ręcznej pracy.', hint: 'Dziel tylko, gdy jest dokładnie jedna spacja.', solution: M("CREATE TABLE osoby (id INT PRIMARY KEY, kto VARCHAR(40)); INSERT INTO osoby VALUES (1, 'Ala Nowak'), (2, 'Cher'), (3, 'Anna Maria Lis');", `run(connection, "ALTER TABLE osoby ADD COLUMN imie VARCHAR(20)");
run(connection, "ALTER TABLE osoby ADD COLUMN nazwisko VARCHAR(20)");
int split = 0;
List<String> manual = new ArrayList<>();
for (String id : texts(connection, "SELECT id FROM osoby ORDER BY id")) {
    String full = texts(connection, "SELECT kto FROM osoby WHERE id = ?", Integer.parseInt(id)).get(0);
    String[] parts = full.strip().split("\\\\s+");
    if (parts.length == 2) split += update(connection, "UPDATE osoby SET imie = ?, nazwisko = ? WHERE id = ?", parts[0], parts[1], Integer.parseInt(id));
    else manual.add(full);
}
System.out.println("podzielono " + split + ", ręcznie " + manual); // 1, [Cher, Anna Maria Lis]
// kolumny kto nie usuwaj, dopóki lista „ręcznie” nie jest pusta`, POM) },
    28: { prompt: 'Zaimportuj plik CSV przez tabelę przejściową: najpierw wszystko jako tekst, potem tylko poprawne wiersze.', hint: 'Tabela przejściowa ma same VARCHAR. Warunek poprawności zapisz raz.', solution: M('CREATE TABLE produkty (kod VARCHAR(5) PRIMARY KEY, cena DECIMAL(10, 2) NOT NULL);', `List<String> file = List.of("A1;4.50", "B2;tanio", "C3;12", ";7");
run(connection, "CREATE LOCAL TEMPORARY TABLE import (linia INT, kod VARCHAR(100), cena VARCHAR(100))");
for (int i = 0; i < file.size(); i++) {
    String[] parts = file.get(i).split(";", -1);
    update(connection, "INSERT INTO import VALUES (?, ?, ?)", i + 1, parts[0], parts[1]);
}
String valid = "kod <> '' AND REGEXP_LIKE(cena, '^[0-9]+([.][0-9]{1,2})?$')";
System.out.println("złe linie " + texts(connection, "SELECT linia || ': ' || kod || ';' || cena FROM import WHERE NOT (" + valid + ") ORDER BY linia"));
System.out.println("dodano " + update(connection, "INSERT INTO produkty SELECT kod, CAST(cena AS DECIMAL(10, 2)) FROM import WHERE " + valid)); // 2
System.out.println(texts(connection, "SELECT kod || ' ' || cena FROM produkty ORDER BY kod")); // [A1 4.50, C3 12.00]`, POM) },
    29: { prompt: 'Zmierz, ile razy szybciej jest opróżnić tabelę niż tworzyć ją od nowa przed każdym testem.', hint: 'Rozgrzej kod, powtórz 200 razy. Podaj wynik jako przykład, nie jako prawo.', solution: M('CREATE TABLE stala (id INT PRIMARY KEY, tekst VARCHAR(20));', `long recreate = 0, truncate = 0;
for (int round = 0; round < 3; round++) { // liczy się ostatnia runda, wcześniejsze to rozgrzewka
    long start = System.nanoTime();
    for (int i = 0; i < 200; i++) {
        run(connection, "CREATE TABLE nowa (id INT PRIMARY KEY, tekst VARCHAR(20))");
        run(connection, "DROP TABLE nowa");
    }
    recreate = System.nanoTime() - start;
    start = System.nanoTime();
    for (int i = 0; i < 200; i++) run(connection, "TRUNCATE TABLE stala");
    truncate = System.nanoTime() - start;
}
System.out.println("CREATE i DROP: " + recreate / 200_000 + " µs, TRUNCATE: " + truncate / 200_000 + " µs na jeden test"); // wynik zależy od komputera
System.out.println("zmierzono: " + (recreate > 0 && truncate > 0));`, POM) },
    30: { prompt: 'Złóż migrator czytający pliki V1__opis.sql z katalogu: dobra kolejność, skrót treści, stop na błędzie i raport.', hint: 'Sortuj po liczbie, bo jako tekst V10 jest przed V2.', solution: A(POM + `record Script(int version, String name, String sql) {
}

static List<Script> read(Path folder) throws IOException {
    Pattern pattern = Pattern.compile("V(\\\\d+)__(\\\\w+)\\\\.sql");
    List<Script> scripts = new ArrayList<>();
    try (Stream<Path> files = Files.list(folder)) {
        for (Path file : files.toList()) {
            Matcher matcher = pattern.matcher(file.getFileName().toString());
            if (!matcher.matches()) throw new IllegalStateException("Zła nazwa pliku: " + file.getFileName());
            scripts.add(new Script(Integer.parseInt(matcher.group(1)), matcher.group(2), Files.readString(file)));
        }
    }
    scripts.sort(Comparator.comparingInt(Script::version));
    return scripts;
}

static String migrate(Connection connection, List<Script> scripts) throws SQLException {
    run(connection, "CREATE TABLE IF NOT EXISTS wersje (nr INT PRIMARY KEY, nazwa VARCHAR(50), skrot INT)");
    List<String> done = new ArrayList<>();
    for (Script script : scripts) {
        int checksum = script.sql().strip().hashCode(); // w prawdziwym narzędziu CRC32 albo SHA-256
        List<String> saved = texts(connection, "SELECT skrot FROM wersje WHERE nr = ?", script.version());
        if (!saved.isEmpty()) {
            if (Integer.parseInt(saved.get(0)) != checksum) return "STOP: V" + script.version() + " zmieniono po wykonaniu";
            continue;
        }
        try {
            run(connection, script.sql());
        } catch (SQLException e) {
            return "wykonano " + done + ", STOP na V" + script.version() + " (" + e.getSQLState() + ")"; // dalszych nie próbuj
        }
        update(connection, "INSERT INTO wersje VALUES (?, ?, ?)", script.version(), script.name(), checksum);
        done.add("V" + script.version());
    }
    return "wykonano " + done;
}

`, `Path folder = Files.createTempDirectory("migracje");
Files.writeString(folder.resolve("V1__klienci.sql"), "CREATE TABLE klienci (id INT PRIMARY KEY)");
Files.writeString(folder.resolve("V2__email.sql"), "ALTER TABLE klienci ADD COLUMN email VARCHAR(50)");
Files.writeString(folder.resolve("V10__indeks.sql"), "CREATE INDEX klienci_email ON klienci (emial)"); // literówka
try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    System.out.println(migrate(connection, read(folder))); // V1, V2, STOP na V10
    Files.writeString(folder.resolve("V10__indeks.sql"), "CREATE INDEX klienci_email ON klienci (email)"); // nie wykonał się, więc wolno poprawić
    System.out.println(migrate(connection, read(folder))); // V10
    System.out.println(migrate(connection, read(folder))); // nic
    Files.writeString(folder.resolve("V1__klienci.sql"), "CREATE TABLE klienci (id BIGINT PRIMARY KEY)");
    System.out.println(migrate(connection, read(folder))); // STOP, V1 zmieniono
} finally {
    try (Stream<Path> files = Files.list(folder)) {
        for (Path file : files.toList()) Files.delete(file);
    }
    Files.delete(folder);
}`) },
  },
  quiz: {
    1: Q('B', 'Które polecenie zmienia budowę bazy, a nie dane?', ['INSERT INTO ksiazki', 'ALTER TABLE ksiazki', 'UPDATE ksiazki', 'DELETE FROM ksiazki'], 'CREATE, ALTER i DROP zmieniają tabele i kolumny, to DDL. Pozostałe trzy ruszają tylko wiersze, to DML.'),
    2: Q('D', 'Jak wysłać CREATE TABLE z Javy?', ['Osobną biblioteką do tabel', 'Przez executeQuery()', 'Tylko z konsoli bazy', 'Przez Statement i execute()'], 'Dla sterownika to zwykłe polecenie SQL. executeQuery() odpada, bo czeka na wiersze, a ich nie będzie.'),
    3: J('C', 'Co wypisze:', ['true', '1', 'false', 'Błąd'], 'execute() mówi, czy wynikiem są wiersze do odczytania. CREATE TABLE ich nie daje. To nie jest informacja o porażce.', ST + 'System.out.println(statement.execute("CREATE TABLE filmy (id INT)"));'),
    4: J('A', 'Co wypisze:', ['0', '1', '-1', 'Błąd'], 'executeUpdate() liczy zmienione wiersze, a tworzenie tabeli żadnego nie zmienia. O błędzie powiedziałby wyjątek.', ST + 'System.out.println(statement.executeUpdate("CREATE TABLE filmy (id INT)"));'),
    5: J('D', 'Co się stanie?', ['Wypisze 0', 'Zastąpi starą tabelę pustą', 'Doda drugą tabelę o tej nazwie', 'SQLException, tabela już jest'], 'Kod 42S01. Pomoże IF NOT EXISTS, ale tylko gdy budowa tabeli naprawdę się zgadza.', ST + 'System.out.println(statement.executeUpdate("CREATE TABLE ksiazki (id INT)"));', [KS], { ocz: 'BLAD 42S01' }),
    6: J('B', 'Co się stanie?', ['Wypisze null', 'SQLException, nie ma kolumny autor', 'Wypisze pusty tekst', 'Kolumna zostanie dodana'], 'Tabela już jest, więc całe CREATE zostało pominięte razem z nową kolumną. Trzeba ALTER TABLE … ADD COLUMN.', ST + E('CREATE TABLE IF NOT EXISTS ksiazki (id INT, tytul VARCHAR(20), autor VARCHAR(20))') + CZ('SELECT autor FROM ksiazki'), [KS], { ocz: 'BLAD 42S22' }),
    7: J('A', 'Co wypisze:', ['null', '0', 'Lalka', 'Błąd'], 'Kolumna doszła do gotowych wierszy, a nikt nie podał dla nich wartości. Z DEFAULT dostałyby ją od razu.', ST + E('ALTER TABLE ksiazki ADD COLUMN ocena INT') + CZ('SELECT ocena FROM ksiazki WHERE id = 1'), [KS]),
    8: J('C', 'Co wypisze:', ['null', '0', '5', 'Błąd'], 'DEFAULT podany przy dodawaniu kolumny trafia też do wierszy, które już są w tabeli.', ST + E('ALTER TABLE ksiazki ADD COLUMN ocena INT DEFAULT 5') + CZ('SELECT ocena FROM ksiazki WHERE id = 1'), [KS]),
    9: J('D', 'Tabela ma dwa wiersze. Co się stanie?', ['Wypisze null', 'Stare wiersze znikną', 'Wpisze pusty tekst', 'SQLException, stare wiersze nie mają wartości'], 'Kolumna wymagana bez DEFAULT nie wie, co wpisać starym wierszom. Dodaj ją bez NOT NULL, uzupełnij i dopiero wtedy wymagaj.', ST + E('ALTER TABLE ksiazki ADD COLUMN kraj VARCHAR(2) NOT NULL') + CZ('SELECT kraj FROM ksiazki'), [KS], { ocz: 'BLAD 23502' }),
    10: J('B', 'Co wypisze:', ['2', '0', 'null', 'Błąd'], 'DROP zabrał tabelę razem z danymi. Nowa ma tylko tę samą nazwę.', ST + E('DROP TABLE ksiazki', 'CREATE TABLE ksiazki (id INT, tytul VARCHAR(20))') + CZ('SELECT COUNT(*) FROM ksiazki'), [KS]),
    11: J('A', 'Co się stanie?', ['SQLException, dzieła wskazują na autorów', 'Znikną obie tabele', 'Zniknie tylko tabela autorzy', 'Wypisze true'], 'Klucz obcy pilnuje też całych tabel. Najpierw usuń dziela, a potem autorzy.', ST + 'System.out.println(statement.execute("DROP TABLE autorzy"));', [AUT, DZ], { ocz: 'BLAD 90107' }),
    12: J('C', 'Co wypisze:', ['1', 'Błąd', '2', '0'], 'Kopia dostała oba wiersze. CREATE TABLE … AS SELECT kopiuje kolumny i dane jednym poleceniem.', ST + E('CREATE TABLE kopia AS SELECT * FROM ksiazki') + CZ('SELECT COUNT(*) FROM kopia'), [KS]),
    13: J('D', 'W ksiazki kolumna id to klucz główny. Co wypisze:', ['Błąd, numer 1 zajęty', '2', '1', '3'], 'Kopia przez AS SELECT nie ma klucza głównego, więc przyjęła drugi raz numer 1. Klucze i indeksy dodaj do niej osobno.', ST + E('CREATE TABLE kopia AS SELECT * FROM ksiazki', "INSERT INTO kopia VALUES (1, 'Quo vadis')") + CZ('SELECT COUNT(*) FROM kopia'), [KS]),
    14: J('B', 'Baza H2. Co wypisze:', ['0', '1', 'Błąd', 'null'], 'CREATE TABLE po cichu zatwierdza otwartą transakcję, więc rollback() nie miał już czego cofać. Tak samo robi MySQL, a PostgreSQL nie.', 'connection.setAutoCommit(false);\n' + ST + E('CREATE TABLE konta (id INT)', 'INSERT INTO konta VALUES (1)', 'CREATE TABLE inna (id INT)') + 'connection.rollback();\n' + CZ('SELECT COUNT(*) FROM konta')),
    15: J('A', 'Baza H2. Co wypisze:', ['false', 'true', 'null', 'Błąd'], 'H2 zapisało nazwę jako KSIAZKI, a metadane porównują dokładnie. W PostgreSQL byłoby odwrotnie, bo tam nazwy są małymi literami.', 'ResultSet tables = connection.getMetaData()\n    .getTables(null, null, "ksiazki", null);\nSystem.out.println(tables.next());', [KS]),
    16: J('C', 'Co się stanie?', ['Wypisze Lalka', 'Wypisze null', 'SQLException, nie ma tabeli ksiazki', 'Wypisze Potop'], 'Po zmianie nazwy dane są w tabeli lektury. Każdy program ze starą nazwą w tej chwili przestaje działać.', ST + E('ALTER TABLE ksiazki RENAME TO lektury') + CZ('SELECT tytul FROM ksiazki'), [KS], { ocz: 'BLAD 42S02' }),
    17: J('D', 'Co się stanie?', ['Wypisze Lalk', 'Utnie tytuły do 4 liter', 'Usunie za długie wiersze', 'SQLException, tytuły się nie mieszczą'], 'Baza nie ucina danych po cichu. Przed skróceniem kolumny sprawdź MAX(LENGTH(tytul)).', ST + E('ALTER TABLE ksiazki ALTER COLUMN tytul SET DATA TYPE VARCHAR(4)') + CZ('SELECT tytul FROM ksiazki WHERE id = 1'), [KS], { ocz: 'BLAD 22001' }),
    18: J('B', 'Co wypisze:', ['Błąd, nie ma tabeli', 'gotowe', 'false', 'null'], 'IF EXISTS sprawia, że brak tabeli nie jest błędem. Przydaje się przy sprzątaniu przed testem.', ST + E('DROP TABLE IF EXISTS filmy') + 'System.out.println("gotowe");'),
    19: J('A', 'Co się stanie?', ['SQLException, ? nie zastąpi nazwy', 'Wypisze 2', 'Wypisze 0', 'Utworzy tabelę ksiazki'], 'Znak ? zastępuje wartość, a nazwę tabeli baza musi znać od początku. Nazwę wybierz z listy dozwolonych i doklej.', 'PreparedStatement statement = connection.prepareStatement(\n    "SELECT COUNT(*) FROM ?");\nstatement.setString(1, "ksiazki");\nSystem.out.println(statement.executeQuery().next());', [KS], { ocz: 'BLAD 42001' }),
    20: J('C', 'Co wypisze:', ['id', 'tytul', '3', '2'], 'Były dwie kolumny i doszła jedna. Metadane wyniku mówią, ile ich jest, nawet gdy nie znasz tabeli.', ST + E('ALTER TABLE ksiazki ADD COLUMN rok INT') + 'ResultSet rows = statement.executeQuery("SELECT * FROM ksiazki");\nSystem.out.println(rows.getMetaData().getColumnCount());', [KS]),
    21: J('D', 'Co się stanie?', ['Wypisze null', 'Wypisze Lalka', 'Kolumna wróci', 'SQLException, nie ma takiej kolumny'], 'DROP COLUMN usuwa kolumnę razem z danymi ze wszystkich wierszy. Cofnąć to można tylko z kopii zapasowej.', ST + E('ALTER TABLE ksiazki DROP COLUMN tytul') + CZ('SELECT tytul FROM ksiazki'), [KS], { ocz: 'BLAD 42S22' }),
    22: J('B', 'Co się stanie?', ['Wypisze 2', 'SQLException, są powtórki', 'Usunie jedną z powtórek', 'Wypisze 1'], 'Baza sprawdza też wiersze, które już są. Najpierw znajdź i usuń powtórki, potem dodaj UNIQUE.', ST + E("UPDATE ksiazki SET tytul = 'Lalka'", 'ALTER TABLE ksiazki ADD CONSTRAINT jeden_tytul UNIQUE (tytul)') + CZ('SELECT COUNT(*) FROM ksiazki'), [KS], { ocz: 'BLAD 23505' }),
    23: Q('C', 'Co sprawdza CREATE TABLE IF NOT EXISTS?', ['Nazwę i listę kolumn', 'Czy tabela jest pusta', 'Tylko nazwę tabeli', 'Czy masz prawo ją czytać'], 'Tabela o tej nazwie z innymi kolumnami też „istnieje”. Dlatego to polecenie nie zastąpi migracji.'),
    24: Q('A', 'Dodano kolumnę do CREATE TABLE IF NOT EXISTS w kodzie. Gdzie się pojawi?', ['Tylko w nowych, pustych bazach', 'We wszystkich bazach po restarcie', 'Nigdzie', 'Tylko w bazie na serwerze'], 'Na starej bazie polecenie jest pomijane. Stąd klasyczne „u mnie działa”, bo programista ma świeżą bazę.'),
    25: Q('D', 'Czym jest migracja bazy?', ['Kopią danych na inny dysk', 'Zmianą hasła do bazy', 'Przejściem z H2 na PostgreSQL', 'Ponumerowanym skryptem ze zmianą'], 'Leży w repozytorium razem z kodem. Każda baza wykonuje go raz i zapisuje, że już go ma.'),
    26: Q('B', 'Skąd Flyway wie, których skryptów nie wykonywać drugi raz?', ['Z daty pliku na dysku', 'Z tabeli w tej samej bazie', 'Z historii Git', 'Pyta programistę przy starcie'], 'To flyway_schema_history: numer, nazwa, skrót treści i wynik. Każda baza ma własną, więc każda wie, na czym stoi.'),
    27: Q('C', 'Wykonana migracja V3 ma błąd. Co zrobić?', ['Poprawić plik V3', 'Usunąć V3 z tabeli wersji', 'Dodać V4 z poprawką', 'Utworzyć wszystkie bazy od nowa'], 'Inne bazy mają już starą wersję V3 i nie wykonają jej ponownie. Flyway zauważy też zmieniony skrót i odmówi startu.'),
    28: Q('A', 'Migracja V5 padła na Twoim komputerze i nikt inny jej nie ma. Czy wolno poprawić plik?', ['Tak, nigdzie się nie wykonała', 'Nie, nigdy', 'Tylko przez dodanie V6', 'Tylko po zmianie numeru na V50'], 'Zakaz dotyczy skryptów, które ktoś już wykonał. Sprawdź jednak, czy połowa zmian nie została w Twojej bazie.'),
    29: Q('D', 'Pliki V1, V2 i V10. W jakiej kolejności mają się wykonać?', ['V1, V10, V2', 'Według daty utworzenia pliku', 'Losowo, byle każdy raz', 'V1, V2, V10'], 'Porównywać trzeba liczby. Zwykłe sortowanie tekstu stawia V10 przed V2, bo „1” jest przed „2”.'),
    30: Q('B', 'Dwie osoby dodały na swoich gałęziach skrypt V8. Co się stanie po połączeniu?', ['Wykonają się oba', 'Narzędzie odmówi z powodu powtórzonego numeru', 'Wykona się nowszy', 'Skrypty się połączą'], 'Jedna osoba zmienia numer na V9. Niektóre zespoły używają daty i godziny jako numeru, żeby tego uniknąć.'),
    31: Q('C', 'Migracja z trzema ALTER padła na drugim. Baza to MySQL. Co jest w bazie?', ['Nic z tego skryptu', 'Wszystkie trzy zmiany', 'Pierwsza zmiana', 'Pusta tabela'], 'Każdy ALTER zatwierdza się tam osobno. Dlatego w MySQL jeden skrypt to najlepiej jedna zmiana.'),
    32: Q('A', 'To samo w PostgreSQL, cały skrypt w transakcji. Co jest w bazie?', ['Nic z tego skryptu', 'Pierwsza zmiana', 'Dwie pierwsze', 'Tylko ostatnia'], 'PostgreSQL cofa też CREATE i ALTER. Możesz poprawić skrypt i uruchomić go jeszcze raz.'),
    33: Q('D', 'Trzy serwery startują naraz i każdy chce wykonać migracje. Jak to robi Flyway?', ['Każdy wykonuje jedną trzecią', 'Wykonują wszystkie, każdy po razie', 'Pierwszy wyłącza pozostałe', 'Zakłada blokadę, reszta czeka i pomija'], 'Drugi serwer po zdjęciu blokady widzi zapisane wersje i nie ma nic do zrobienia.'),
    34: Q('B', 'Czemu nie zmienić nazwy kolumny jednym RENAME na działającym serwisie?', ['RENAME gubi dane', 'Stary program jeszcze działa i pyta o starą nazwę', 'RENAME działa tylko w testach', 'Baza zapamięta obie nazwy'], 'Podczas wdrożenia przez chwilę chodzą obie wersje programu. Ta ze starą nazwą zacznie sypać błędami.'),
    35: Q('C', 'Bezpieczna zmiana nazwy kolumny zaczyna się od:', ['Usunięcia starej kolumny', 'Zatrzymania bazy', 'Dodania nowej kolumny obok starej', 'Zmiany nazwy tabeli'], 'Dodanie niczego nie psuje. Potem program pisze do obu, przepisujesz stare wiersze, a starą usuwasz na końcu.'),
    36: Q('A', 'Kiedy wolno usunąć starą kolumnę?', ['Gdy żadna działająca wersja programu jej nie używa', 'Zaraz po dodaniu nowej', 'Gdy tabela jest pusta', 'Po restarcie bazy'], 'Czyli zwykle w następnym wdrożeniu. Wtedy cofnięcie programu o jedną wersję też jeszcze zadziała.'),
    37: Q('D', 'Nowa wersja programu ma błąd i trzeba wrócić do starej. Która migracja w tym przeszkodzi?', ['Dodanie kolumny, która może być pusta', 'Dodanie indeksu', 'Dodanie nowej tabeli', 'Usunięcie kolumny, którą stara czyta'], 'Dodatki stara wersja po prostu zignoruje. Usuniętej kolumny jej nie oddasz bez kopii zapasowej.'),
    38: Q('B', 'Dodajesz wymaganą kolumnę do tabeli z danymi, a wartość zależy od wiersza. Jak?', ['NOT NULL od razu', 'Dodaj, uzupełnij, potem NOT NULL', 'Usuń dane i dodaj je jeszcze raz', 'Zapisz wartość w nazwie kolumny'], 'Stare wiersze muszą mieć co wpisać, zanim baza zacznie tego wymagać.'),
    39: Q('C', 'Kolumna rok to tekst, a ma być liczbą. Co najpierw?', ['Uruchomić ALTER od razu na serwerze', 'Usunąć kolumnę', 'Znaleźć wartości, które nie są liczbą', 'Dodać indeks'], 'Jeden wpis „ok. 2005” zatrzyma całą zmianę. O tym, co z nim zrobić, decyduje człowiek.'),
    40: Q('A', 'Dodajesz klucz obcy, a baza odmawia. Jaka jest najczęstsza przyczyna?', ['Są już wiersze wskazujące na nikogo', 'Tabela ma już zbyt wiele kolumn i kluczy', 'Klucz obcy wymaga pustej tabeli', 'Brakuje ORDER BY'], 'Znajdziesz je przez LEFT JOIN … WHERE k.id IS NULL. NULL w kolumnie wskazującej nie przeszkadza.'),
    41: Q('D', 'ALTER TABLE na ogromnej tabeli w godzinach pracy. Co może się stać?', ['Nic, ALTER nigdy nie blokuje', 'Baza sama poczeka do nocy', 'Zniknie połowa wierszy', 'Zablokuje tabelę i wszyscy będą czekać'], 'Zależy od zmiany i bazy. Dodanie kolumny bywa natychmiastowe, a zmiana typu często przepisuje całą tabelę.'),
    42: Q('B', 'CREATE INDEX na dużej tabeli w PostgreSQL blokuje zapisy. Jak tego uniknąć?', ['CREATE INDEX FAST', 'CREATE INDEX CONCURRENTLY', 'Usunąć klucz główny na ten czas', 'Zwiększyć pulę połączeń'], 'Trwa dłużej, ale inni piszą dalej. Nie działa wewnątrz transakcji, więc migracja musi ją wyłączyć.'),
    43: Q('C', 'Co ustawić w Hibernate na serwerze, gdy tabelami rządzą migracje?', ['ddl-auto=create', 'ddl-auto=create-drop', 'ddl-auto=validate', 'ddl-auto=update'], 'Program sprawdzi przy starcie, czy tabele pasują do klas, i niczego nie zmieni.'),
    44: Q('A', 'Co zrobi ddl-auto=create na bazie z danymi?', ['Usunie tabele i utworzy je puste', 'Doda tylko brakujące kolumny i tabele', 'Nic', 'Zrobi kopię i dopiero zmieni'], 'Nadaje się tylko do testów. Jedna taka linijka w konfiguracji serwera kasuje wszystkie dane przy starcie.'),
    45: Q('D', 'Czego nie zrobi ddl-auto=update?', ['Nie doda nowej tabeli dla nowej klasy encji', 'Nie doda kolumny', 'Nie połączy się z bazą', 'Nie zmieni nazwy kolumny ani nie przepisze danych'], 'Po zmianie nazwy pola doda drugą kolumnę, a stara zostanie z danymi. Migracja robi to, co naprawdę masz na myśli.'),
    46: Q('B', 'Test potrzebuje świeżej bazy. Najprościej:', ['Usuwać tabele z bazy kolegów', 'jdbc:h2:mem: bez nazwy', 'Pisać do bazy na serwerze', 'Restartować komputer'], 'Taka baza należy do jednego połączenia i znika z jego zamknięciem. Nie trzeba niczego sprzątać.'),
    47: Q('C', 'Dwa testy używają jdbc:h2:mem:test;DB_CLOSE_DELAY=-1. Drugi pada na CREATE TABLE. Dlaczego?', ['H2 pozwala na jeden test', 'Zabrakło pamięci na drugą bazę danych', 'Baza po pierwszym teście nadal żyje', 'CREATE TABLE działa raz na dzień'], 'DB_CLOSE_DELAY=-1 trzyma ją do końca programu. Daj każdemu testowi inną nazwę.'),
    48: Q('A', 'Testy przechodzą na H2, a na PostgreSQL migracja pada. Jak temu zapobiec?', ['Testować na prawdziwym PostgreSQL w kontenerze', 'Pisać migracje tylko w Javie', 'Pominąć testy migracji', 'Używać H2 także na serwerze'], 'Bazy różnią się poleceniami i typami. Testcontainers uruchamia na czas testu taką samą bazę jak na serwerze.'),
    49: Q('D', 'Do czego służy tabela tymczasowa?', ['Do trzymania haseł', 'Do przyspieszenia commit()', 'Do kopii zapasowych', 'Do danych roboczych jednego połączenia'], 'Inni jej nie widzą, a po zamknięciu połączenia znika. Dobra na listę numerów z pliku, z którą robisz JOIN.'),
    50: Q('B', 'Tabela tymczasowa i pula połączeń. Na co uważać?', ['Pula ich zabrania', 'Zostaje, gdy połączenie wraca do puli', 'Widzą ją wszyscy użytkownicy programu', 'Usuwa ją każdy commit()'], 'close() w puli nie zamyka prawdziwego połączenia. Usuń tabelę sam albo użyj ON COMMIT DROP w PostgreSQL.'),
    51: Q('C', 'Czemu import pliku zaczyna się od tabeli z samymi tekstami?', ['Teksty zajmują w bazie mniej miejsca niż liczby', 'JDBC nie zna liczb', 'Przyjmie każdy wiersz, a błędy pokażesz naraz', 'Tekst sortuje się szybciej'], 'Przy wstawianiu od razu do tabeli docelowej pierwszy zły wiersz przerwałby pracę i nie wiesz, ile jest następnych.'),
    52: Q('A', 'Czego nie kopiuje CREATE TABLE … AS SELECT?', ['Kluczy, indeksów i DEFAULT', 'Wierszy', 'Nazw kolumn', 'Typów kolumn'], 'To dobra kopia danych na chwilę, ale nie pełny zamiennik tabeli. W PostgreSQL budowę kopiuje LIKE … INCLUDING ALL.'),
    53: Q('D', 'Przed ryzykowną zmianą robisz CREATE TABLE klienci_kopia AS SELECT. O czym pamiętać?', ['Że kopia sama się usunie', 'Że oryginał zniknie', 'Że kopia zmienia się razem z oryginałem', 'Że to druga kopia danych osobowych'], 'Usuń ją, gdy zmiana się udała. Zapomniane kopie zostają latami i nikt ich nie pilnuje.'),
    54: Q('B', 'autorzy ← ksiazki ← opinie. W jakiej kolejności tworzyć tabele?', ['opinie, ksiazki, autorzy', 'autorzy, ksiazki, opinie', 'Alfabetycznie zawsze', 'Dowolnie'], 'Klucz obcy może wskazać tylko na tabelę, która już jest. Usuwa się je w odwrotnej kolejności.'),
    55: Q('C', 'Tabele a i b wskazują na siebie nawzajem. Jak je utworzyć?', ['Nie da się, trzeba zrezygnować z kluczy', 'Jednym CREATE dla obu', 'Utworzyć obie, a jeden klucz dodać przez ALTER', 'Najpierw b, potem b'], 'W chwili tworzenia pierwszej drugiej jeszcze nie ma. Klucz dodany na końcu widzi już obie.'),
    56: Q('A', 'Co robi DROP TABLE autorzy CASCADE w PostgreSQL?', ['Usuwa też klucze obce wskazujące na tabelę', 'Usuwa też wiersze we wszystkich innych tabelach', 'Usuwa całą bazę', 'Pyta o każdą tabelę'], 'Tabela ksiazki i jej wiersze zostają, ale już nikt nie pilnuje autorów. Znikną też widoki, które z niej czytały.'),
    57: Q('D', 'Nazwę tabeli do eksportu przysyła przeglądarka. Jak jej bezpiecznie użyć?', ['Wkleić do SQL', 'Podać ją przez setString() i ?', 'Usunąć z niej spacje', 'Sprawdzić, czy jest na liście w kodzie'], 'Znak ? działa tylko dla wartości. Lista dozwolonych nazw zamyka drogę do wstrzyknięcia SQL.'),
    58: Q('B', 'Konto bazy, z którego korzysta program na co dzień. Czy powinno mieć prawo do DROP TABLE?', ['Tak, inaczej nie zapisze danych', 'Nie, tabele zmienia osobne konto do migracji', 'Tak, ale tylko w nocy', 'Nie ma to znaczenia, hasło wystarczy'], 'Gdy ktoś włamie się przez program, nie skasuje tabel. Migracje uruchamia się na innym koncie.'),
    59: Q('C', 'Jak sprawdzić z Javy, jakie kolumny ma tabela?', ['Przez toString() na połączeniu', 'Tylko w konsoli', 'getMetaData().getColumns(…)', 'executeUpdate("COLUMNS")'], 'Dostajesz ResultSet z nazwą, typem i długością. To samo pokaże zapytanie do information_schema.columns.'),
    60: Q('A', 'getTables() dla nazwy „klienci” nic nie znalazło w H2, a tabela jest. Dlaczego?', ['H2 trzyma nazwę jako KLIENCI', 'Tabela jest pusta', 'Metadane działają po restarcie', 'Brakuje indeksu'], 'Porównuj bez względu na wielkość liter. W PostgreSQL zawiodłoby odwrotnie: szukanie KLIENCI.'),
    61: Q('D', 'Co się stanie po CREATE TABLE "Klienci" w cudzysłowie, a potem SELECT * FROM klienci?', ['Zadziała', 'Zwróci pustą tabelę', 'Zmieni nazwę', 'Błąd, nie ma takiej tabeli'], 'Cudzysłów zachowuje wielkość liter, więc odtąd trzeba go pisać zawsze. Najprościej nie używać go wcale.'),
    62: Q('B', 'Czemu nazwy ORDER albo USER dla tabeli to kłopot?', ['Są za krótkie', 'To słowa języka SQL', 'Można ich użyć raz', 'Baza je tłumaczy'], 'Zapytania bez cudzysłowu się nie udadzą. Wystarczy orders, users albo zamowienia.'),
    63: Q('C', 'Czemu warto nazwać ograniczenie: CONSTRAINT konta_email UNIQUE (email)?', ['Działa szybciej', 'Bez nazwy baza nie sprawdzi powtórek', 'Łatwo je potem usunąć i rozpoznać w błędzie', 'Nazwa ukrywa je przed programem'], 'Inaczej baza wymyśli własną, w każdej bazie inną. Migracja usuwająca ograniczenie nie wiedziałaby, co wpisać.'),
    64: Q('A', 'Słownik krajów ma się wypełniać przy starcie. Jak uniknąć powtórek?', ['INSERT, który aktualizuje istniejący kod', 'DELETE i INSERT przy każdym starcie', 'Zwykły INSERT w try/catch bez sprawdzania kodu', 'Wypełniać tylko ręcznie'], 'MERGE albo ON CONFLICT na kodzie kraju. Usuwanie i dodawanie od nowa rozbije się o klucze obce.'),
    65: Q('D', 'Test wstawia dane do słownika, który wypełniła migracja. Co jest rozsądne?', ['Usunąć migracje z testów', 'Zmienić migrację', 'Wyłączyć klucz główny', 'Użyć w teście innych kodów'], 'Test nie zakłada wtedy, że tabela jest pusta. Migracje w testach zostają, bo też wymagają sprawdzenia.'),
    66: Q('B', 'Kiedy własne CREATE TABLE w kodzie Javy jest w porządku?', ['W sklepie z klientami', 'W teście albo w demo', 'Gdy baza jest bardzo duża', 'Gdy pracuje kilka zespołów'], 'Tam nikt nie żałuje danych, a baza zaraz zniknie. Przy prawdziwych danych potrzebujesz historii zmian.'),
    67: Q('C', 'Plik SQL dzielisz przez split(";"). Kiedy to zawiedzie?', ['Gdy plik ma dwie linie', 'Gdy polecenie jest krótkie', "Gdy tekst w apostrofach zawiera średnik", 'Nigdy'], "Np. 'mleko; chleb' rozpadnie się na dwa kawałki. Gotowe narzędzia czytają SQL znak po znaku."),
    68: Q('A', 'Po co trzymać migracje w tym samym repozytorium co kod?', ['Wersja programu i tabel zawsze do siebie pasują', 'Żeby baza zajmowała mniej miejsca na dysku', 'Bo Git wykonuje skrypty', 'Żeby nie robić kopii zapasowych'], 'Kto pobierze wersję z marca, dostanie też tabele z marca. Zmianę bazy widać w tym samym przeglądzie kodu.'),
    69: Q('D', 'Ktoś ręcznie dodał kolumnę na serwerze. Czemu to problem?', ['Baza zwolni, bo wiersze będą dłuższe', 'Kolumna zniknie po restarcie', 'Nie ma problemu, kolumna przecież jest', 'Inne bazy jej nie mają, a migracja z tą kolumną padnie'], 'ADD COLUMN zgłosi, że kolumna już jest. Zmiany na serwerze rób tylko migracją.'),
    70: Q('B', 'Baza działa od lat bez Flyway. Jak zacząć go używać?', ['Usunąć bazę i zacząć od V1', 'Zapisać obecny stan jako wersję startową', 'Wpisać numery z głowy', 'Nie da się'], 'Służy do tego baseline: Flyway uznaje, że ta baza ma już V1, i wykona dopiero następne.'),
    71: Q('C', 'Co zrobić przed migracją usuwającą dane?', ['Wyłączyć logi, żeby nie zapisały danych', 'Zmienić hasło', 'Zrobić kopię i sprawdzić, że da się ją odtworzyć', 'Zwiększyć limit czasu'], 'Kopia, której nikt nigdy nie odtworzył, to tylko nadzieja. DROP COLUMN po commit nie ma cofnięcia.'),
    72: Q('A', 'Jak sprawdzić, ile potrwa migracja na serwerze?', ['Uruchomić ją na kopii o podobnej wielkości', 'Policzyć linie skryptu', 'Zmierzyć na pustej bazie', 'Zapytać Flyway'], 'Na 10 wierszach wszystko trwa chwilę. Przy milionach zmiana typu może zablokować tabelę na wiele minut.'),
    73: Q('D', 'UPDATE uzupełniający 50 milionów wierszy w migracji przy starcie. Co jest źle?', ['Migracja nie może mieć UPDATE', 'Flyway zna tylko CREATE', 'UPDATE zgubi klucze', 'Program nie wstanie, dopóki się nie skończy'], 'Serwer uzna go za martwy i może go zabić w połowie. Dane uzupełnij porcjami w tle, a NOT NULL dodaj później.'),
    74: Q('B', 'Typ kolumny z ceną. Co wybrać w CREATE TABLE?', ['DOUBLE', 'DECIMAL(10, 2)', 'VARCHAR(10)', 'BOOLEAN'], 'DECIMAL trzyma dokładnie dwa miejsca po przecinku. DOUBLE zaokrągla, więc sumy potrafią się nie zgadzać o grosz.'),
    75: Q('C', 'VARCHAR(10) na numer telefonu „+48 600 100 200”. Co się stanie przy INSERT?', ['Baza utnie końcówkę', 'Baza powiększy kolumnę', 'Błąd, tekst jest za długi', 'Zapisze NULL'], 'Ma 15 znaków. Zostaw zapas, bo powiększyć kolumnę jest łatwo, ale dopiero gdy ktoś zauważy błąd.'),
    76: Q('A', 'Jak powiększyć kolumnę z VARCHAR(20) na VARCHAR(50)?', ['ALTER TABLE, dane zostają', 'Tylko przez nową tabelę', 'DROP COLUMN i ADD COLUMN', 'Nie da się'], 'Dłuższy limit pasuje do wszystkich starych wartości. Odwrotna zmiana wymaga sprawdzenia danych.'),
    77: Q('D', 'DROP COLUMN i ADD COLUMN o tej samej nazwie w jednej migracji. Co z danymi?', ['Zostaną', 'Zmienią typ', 'Trafią do kopii', 'Znikną'], 'To nie jest zmiana typu, tylko nowa pusta kolumna. Użyj ALTER COLUMN albo przepisz dane przez kolumnę pomocniczą.'),
    78: Q('B', 'Kilka poleceń po średniku w jednym execute(). Czy to działa wszędzie?', ['Tak, to część JDBC', 'Nie, zależy od sterownika', 'Tak, jeśli jest commit()', 'Nie, nigdzie'], 'H2 i PostgreSQL to przyjmą, MySQL domyślnie odmówi. W przenośnym kodzie wysyłaj po jednym.'),
    79: Q('C', 'Tabelę utworzono, a program dostaje „nie ma tabeli” na serwerze. Co sprawdzić najpierw?', ['Wersję Javy', 'Rozmiar tabeli', 'Czy program łączy się z tą samą bazą i schematem', 'Liczbę indeksów'], 'Wypisz getMetaData().getURL() i getSchema(). Bardzo często tabela powstała po prostu w innej bazie.'),
    80: Q('A', 'Po co w tabeli kolumna utworzono_o TIMESTAMP DEFAULT CURRENT_TIMESTAMP?', ['Baza sama zapisze chwilę dodania', 'Żeby wiersz znikał po czasie', 'Bo wymaga jej klucz główny', 'Żeby tabela była sortowana'], 'Nie zależy to od programu ani od zegara w komputerze użytkownika. Przy pierwszej awarii bardzo się przyda.'),
    81: Q('D', 'Skrypt ma tworzyć tabele i działać też za drugim razem. Co jest najlepsze?', ['Złapać każdy wyjątek i milczeć', 'DROP TABLE na początku', 'Uruchamiać go tylko raz i pamiętać', 'Tabela wersji i pomijanie wykonanych'], 'DROP skasuje dane, a połykanie wyjątków ukryje prawdziwe błędy. IF NOT EXISTS pomaga tylko przy samym tworzeniu.'),
    82: Q('B', 'Chcesz cofnąć wykonaną migrację „dodaj kolumnę”. Jak to zwykle robi się na serwerze?', ['rollback()', 'Nową migracją usuwającą kolumnę', 'Usunięciem pliku', 'Zmianą numeru wersji'], 'Zmiana jest już zatwierdzona, więc cofnięcie to kolejna zmiana. Historia mówi wtedy prawdę.'),
    83: Q('C', 'Tabela liczy 3 wiersze, a CREATE INDEX nic nie przyspieszył. Czy to błąd?', ['Tak, indeks jest zepsuty', 'Tak, zabrakło commit() po utworzeniu indeksu', 'Nie, tak małą tabelę szybciej przeczytać całą', 'Nie, indeks działa od jutra'], 'Indeks opłaca się przy tysiącach wierszy. Sprawdzaj go na danych podobnych do prawdziwych.'),
    84: Q('A', 'Kto powinien obejrzeć migrację przed wdrożeniem?', ['Druga osoba, razem z kodem', 'Nikt, sprawdzi ją baza', 'Użytkownicy', 'Tylko autor po tygodniu'], 'Błąd w kodzie naprawia nowa wersja, a skasowanych danych już nie. Pytaj o blokady, cofnięcie i stare dane.'),
    85: Q('D', 'W teście sprawdzasz migracje od pustej bazy. Czego to nie wykryje?', ['Literówki w nazwie kolumny lub tabeli', 'Złej kolejności tabel', 'Powtórzonego numeru', 'Kłopotów z danymi, które już są na serwerze'], 'Pusta tabela przyjmie każde NOT NULL i UNIQUE. Ważne zmiany sprawdź też na kopii z danymi.'),
    86: Q('B', 'Kolumna „status” ma przyjmować tylko trzy wartości. Co dodać?', ['Komentarz w kodzie z listą wartości', "CHECK (status IN ('nowe', 'oplacone', 'wyslane'))", 'Trzy tabele', 'Indeks na status'], 'Baza odrzuci literówkę z każdego programu. Nowa wartość wymaga potem migracji zmieniającej warunek.'),
    87: Q('C', 'Dodajesz status „zwrocone”. Co wdrożyć najpierw?', ['Program, który go zapisuje', 'Oba dokładnie w tej samej chwili', 'Migrację rozszerzającą CHECK', 'Usunięcie starych statusów'], 'Baza musi przyjąć nową wartość, zanim ktoś ją wyśle. Stary program o niej nie wie i nic mu to nie zmienia.'),
    88: Q('A', 'Dwa programy korzystają z jednej tabeli. Co jest ryzykowne przy zmianie kolumny?', ['Drugi program przestanie działać bez ostrzeżenia', 'Baza zablokuje oba programy na stałe', 'Tabela się podwoi', 'Nic, każdy ma własną kopię'], 'Dlatego usługi zwykle mają osobne bazy i rozmawiają przez API. Tam zmianę można zapowiedzieć.'),
    89: Q('D', 'CREATE SCHEMA sklep. Co to daje?', ['Nową bazę na dysku', 'Wykres tabel', 'Kopię tabel', 'Osobną przestrzeń nazw na tabele'], 'sklep.klienci i magazyn.klienci to dwie różne tabele w jednej bazie. Połączenie ma jeden schemat domyślny.'),
    90: Q('B', 'Widok czyta z kolumny, którą chcesz usunąć. Co zrobi PostgreSQL?', ['Usunie ją i zepsuje widok', 'Odmówi, dopóki widok jej używa', 'Wpisze NULL w widoku', 'Zmieni widok sam'], 'Najpierw zmień widok, potem usuń kolumnę. CASCADE usunąłby widok po cichu.'),
    91: Q('C', 'Rekrutacja: „po co Flyway, skoro Hibernate sam zmienia tabele?”', ['Flyway szybciej wykonuje zapytania', 'Hibernate nie zna poleceń PostgreSQL', 'Bo daje historię, kolejność i zmianę danych', 'To nowsza wersja Hibernate'], 'ddl-auto zgaduje różnicę i nigdy nic nie przepisze. Migrację ktoś napisał, przeczytał i sprawdził.'),
    92: Q('A', 'Rekrutacja: „jak zmienić nazwę kolumny bez przestoju?”', ['Dodać nową, pisać do obu, przepisać, usunąć starą', 'RENAME w nocy, gdy nikt nie patrzy', 'Skopiować całą bazę i przełączyć adres', 'Wyłączyć serwis na chwilę'], 'Ten wzorzec nazywa się expand and contract: najpierw dokładasz, a zabierasz dopiero na końcu.'),
    93: Q('D', 'Rekrutacja: „czym się różni DROP od TRUNCATE?”', ['Niczym', 'DROP usuwa tylko wiersze', 'TRUNCATE usuwa tylko kolumny', 'DROP usuwa tabelę, TRUNCATE tylko wiersze'], 'Po TRUNCATE można od razu dodawać dane. Po DROP najpierw trzeba utworzyć tabelę.'),
    94: Q('B', 'Zmieniasz typ kolumny id z INT na BIGINT. Co jeszcze trzeba zmienić?', ['Nic więcej', 'Kolumny, które na nią wskazują, i typ w Javie', 'Nazwę tabeli', 'Hasło do bazy'], 'INT kończy się na 2 147 483 647. Klucze obce muszą pomieścić te same numery, a w Javie int zmienia się w long.'),
    95: Q('C', 'Tabela logów dostaje milion wierszy dziennie. O czym pomyśleć już przy tworzeniu?', ['O dłuższej nazwie', 'O wyłączeniu klucza głównego i indeksów', 'O podziale na partycje według daty', 'O kolumnie na każdy dzień'], 'Stary miesiąc wyrzucisz wtedy jednym poleceniem. Podział tabeli, która już ma miliardy wierszy, jest dużo trudniejszy.'),
    96: Q('A', 'Metoda „wyczyść bazę” dla testów. Jak ją zabezpieczyć?', ['Pozwolić tylko na adres bazy testowej', 'Dodać komentarz UWAGA', 'Nazwać ją clearTest()', 'Pytać użytkownika w konsoli'], 'Pomyłka w konfiguracji kończy się wtedy odmową. Sprawdzaj, że adres jest dozwolony, a nie że nie jest zakazany.'),
    97: Q('D', 'Program startuje, a w bazie brakuje kolumny. Kiedy najlepiej się o tym dowiedzieć?', ['Gdy zadzwoni klient', 'Przy pierwszym zapisie', 'W raporcie miesięcznym', 'Od razu przy starcie'], 'Niezgodna wersja nie powinna w ogóle przyjąć ruchu. Robi to validate w Hibernate i w Flyway.'),
    98: Q('B', 'Czy migracja może zmieniać dane, a nie tylko tabele?', ['Nie, tylko CREATE i ALTER', 'Tak, np. przepisać starą kolumnę do nowej', 'Tylko w H2', 'Tylko gdy tabela jest pusta'], 'Zmiana budowy i danych często idą razem. Przy ogromnych tabelach dane przepisuj osobno, porcjami.'),
    99: Q('C', 'Masz tabelę klienci z danymi. Która zmiana jest najbezpieczniejsza?', ['Usunięcie kolumny', 'Zmiana nazwy tabeli', 'Dodanie kolumny, która może być pusta', 'Skrócenie VARCHAR'], 'Stare wiersze i stary program działają dalej. Każda z pozostałych zmian może coś zepsuć albo skasować.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Zmiany tabel zapisuj w ponumerowanych skryptach', 'IF NOT EXISTS zastępuje migracje', 'Tabele najlepiej zmieniać ręcznie na serwerze', 'rollback() zawsze cofnie CREATE TABLE'], 'Dzięki temu każda baza dochodzi do tego samego stanu tą samą drogą.'),
  },
  grafiki: [
    { plik: 'q-ifnotexists', pytania: [6, 23, 24], svg: ['tabele', { title: 'CREATE TABLE IF NOT EXISTS klienci (id, email, telefon)',
      alt: 'Nowa baza dostaje trzy kolumny. Stara ma już tabelę klienci, więc polecenie jest pomijane i kolumny telefon brakuje.',
      tables: [{ name: 'to samo polecenie w dwóch bazach', cols: ['baza', 'przed', 'co się dzieje', 'po'], rows: [['nowa', 'nie ma tabeli', 'tworzy', 'id, email, telefon'], ['stara', 'id, email', 'pomija całość', 'id, email']], cell: { '0,3': 'ok', '1,3': 'no' } }], note: 'Sprawdzana jest tylko nazwa. Kolumnę doda ALTER TABLE.' }] },
    { plik: 'q-polowa', pytania: [14, 31, 32], svg: ['tabele', { title: 'Skrypt z trzech poleceń pada na drugim',
      alt: 'W MySQL i H2 pierwsze polecenie zostaje, bo zatwierdza się od razu. W PostgreSQL rollback cofa wszystko.',
      tables: [{ name: 'co zostaje w bazie po rollback()', cols: ['polecenie', 'wynik', 'MySQL, H2', 'PostgreSQL'], rows: [['ADD COLUMN kraj', 'udane', 'zostaje', 'cofnięte'], ['ADD COLUMN email', 'błąd', 'nie ma', 'nie ma'], ['ADD COLUMN rok', 'nie ruszyło', 'nie ma', 'nie ma']], cell: { '0,2': 'no', '0,3': 'ok', '1,1': 'host' } }], note: 'Tam, gdzie zmiany zatwierdzają się same: jeden skrypt, jedna zmiana.' }] },
    { plik: 'q-notnull', pytania: [9, 38], svg: ['tabele', { title: 'Wymagana kolumna w tabeli z danymi',
      alt: 'Po dodaniu kolumny stare wiersze mają NULL. UPDATE wpisuje im kraj i dopiero wtedy NOT NULL się udaje.',
      tables: [{ name: 'klienci, kolumna kraj po każdym kroku', cols: ['klient', '1. ADD COLUMN', '2. UPDATE', '3. SET NOT NULL'], rows: [['Ala', 'NULL', 'PL', 'PL'], ['Hans', 'NULL', 'DE', 'DE'], ['nowy bez kraju', 'przyjęty', 'przyjęty', 'odrzucony']], cell: { '0,1': 'host', '1,1': 'host', '0,2': 'ok', '1,2': 'ok', '2,3': 'net' } }], note: 'NOT NULL od razu w kroku 1 skończyłoby się błędem.' }] },
    { plik: 'q-kolejnosc', pytania: [11, 54], svg: ['przeplyw', { title: 'Tworzenie: od lewej. Usuwanie: od prawej',
      alt: 'Najpierw powstają autorzy, potem książki, potem opinie. Usuwa się je w odwrotnej kolejności.',
      steps: [{ code: 'autorzy', lines: ['na nikogo', 'nie wskazuje'], tone: 'net' }, { code: 'ksiazki', lines: ['wskazuje na', 'autorzy'], tone: 'net' }, { code: 'opinie', lines: ['wskazuje na', 'ksiazki'], tone: 'net' }], back: 'DROP TABLE w tę stronę', note: 'Tabeli, na którą ktoś wskazuje, baza nie pozwoli usunąć.' }] },
    { plik: 'q-wersje', pytania: [26, 27, 33], svg: ['tabele', { title: 'Baza pamięta, co już wykonała',
      alt: 'Skrypty V1 i V2 mają zgodny skrót i są pomijane, V3 ma inny skrót i zatrzymuje start, V4 nie ma w tabeli i czeka.',
      tables: [{ name: 'pliki i tabela wersji', cols: ['plik', 'skrót pliku', 'skrót w bazie', 'co zrobi migrator'], rows: [['V1', 'a41f', 'a41f', 'pominie'], ['V2', '77c0', '77c0', 'pominie'], ['V3', '9e15', '20bd', 'stop, plik zmieniono'], ['V4', 'c3d8', 'brak', 'czeka na V3']], cell: { '0,3': 'ok', '1,3': 'ok', '2,3': 'no', '3,3': 'host' } }], note: 'Przywróć V3 do dawnej treści, a poprawkę dopisz jako V5.' }] },
  ],
};
