// 10/25 Migracje: Flyway 11 naprawde uruchamiany na H2 (CLASSPATH z narzedzia/flyway_cp.sh): historia, sumy kontrolne, nieudana migracja, baseline, widoki, zmiany bez przestoju
const { A, J, tab, Q } = require('./_10_wspolne.cjs');
const BASE = `static final String URL = "jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1"; // baza zostaje po zamknięciu połączenia

static Path folder() throws IOException { // w projekcie: src/main/resources/db/migration
    Path folder = Files.createTempDirectory("migracje");
    folder.toFile().deleteOnExit();
    return folder;
}

static void file(Path folder, String name, String sql) throws IOException {
    Path file = folder.resolve(name);
    Files.writeString(file, sql);
    file.toFile().deleteOnExit();
}

static Path shop() throws IOException { // dwie pierwsze migracje sklepu
    Path folder = folder();
    file(folder, "V1__utworz_towary.sql", "CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20));");
    file(folder, "V2__dodaj_cene.sql", "ALTER TABLE towary ADD COLUMN cena INT;");
    return folder;
}

static FluentConfiguration config(Path folder) {
    return Flyway.configure().dataSource(URL, "sa", "").locations("filesystem:" + folder);
}

static String states(Flyway flyway) {
    return Stream.of(flyway.info().all()).map(info -> info.getVersion() + " " + info.getState()).toList().toString();
}

static void sql(String text) throws SQLException {
    try (Connection connection = DriverManager.getConnection(URL, "sa", ""); Statement statement = connection.createStatement()) {
        statement.execute(text);
    }
}

static List<String> read(String text) throws SQLException { // pierwsza kolumna
    List<String> found = new ArrayList<>();
    try (Connection connection = DriverManager.getConnection(URL, "sa", ""); Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery(text)) {
        while (row.next()) found.add(row.getString(1));
    }
    return found;
}

`;
const COLS = `static List<String> columns() throws SQLException {
    return read("SELECT column_name || ' ' || data_type FROM information_schema.columns WHERE table_name = 'TOWARY' ORDER BY ordinal_position");
}

`;
const IMP = ['java.sql.*', 'java.nio.file.Files', 'java.nio.file.Path', 'java.io.IOException', 'java.util.stream.Stream', 'org.flywaydb.core.Flyway', 'org.flywaydb.core.api.configuration.FluentConfiguration'];
const X = (body, dod = '', importy = []) => A(BASE + dod, body, 'Exception', [...IMP, ...importy]);
const FE = ['org.flywaydb.core.api.FlywayException'];
const two = [tab('towary', 'id INT, nazwa VARCHAR(20)', [[1, 'kubek'], [2, 'lampa']])];
const exec = sql => `connection.createStatement().execute("${sql}");\n`;
const one = sql => `ResultSet row = connection.createStatement().executeQuery("${sql}");
row.next();
System.out.println(row.getObject(1));`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program zmienia się co tydzień, a z nim tabele. Baza klientów ma jednak dane, więc nie można jej utworzyć od nowa. Migracje to zapisane, ponumerowane zmiany tabel. Poznasz Flyway, jego błędy i sposób na zmiany bez wyłączania sklepu.' },
    { naglowek: 'Migracje: schemat jako wersjonowany kod', nowyNaglowek: 'Migracja to jeden krok', tekst: '**Migracja** to plik SQL z numerem, na przykład „dodaj kolumnę cena”. Leży w repozytorium obok kodu. **Flyway** przy starcie programu sprawdza w bazie, które numery już wykonał, i dokłada tylko brakujące.\n\nListę wykonanych trzyma w tabeli `flyway_schema_history`.' },
    { naglowek: 'Migracje jak historia commitów w Gita', nowyNaglowek: 'Jak zeszyt remontu', tekst: 'W zeszycie zapisujesz: 1) postaw ścianę, 2) wstaw okno. Drugi dom budujesz według tego samego zeszytu. Nie wymazujesz punktu 1, bo dom już stoi. Dopisujesz: 3) przesuń ścianę.' },
    { naglowek: 'Ten sam zestaw migracji na trzech środowiskach', nowyNaglowek: 'Każda baza dogania w swoim tempie', tekst: 'Pliki są te same. Różni się tylko to, ile z nich dana baza już ma:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Wdrożenie wersji z plikami V1–V4',
      alt: 'Nowa baza na laptopie dostaje V1 do V4. Testowa ma V1 do V3 i dostaje V4. Produkcja ma V1 i V2, więc dostaje V3 i V4. Wszystkie kończą na V4.',
      tables: [{ name: 'bazy', cols: ['baza', 'ma już', 'Flyway wykona', 'wynik'], rows: [['laptop, nowa', '—', 'V1, V2, V3, V4', 'V4'], ['testowa', 'V1–V3', 'V4', 'V4'], ['produkcja', 'V1, V2', 'V3, V4', 'V4']], cell: { '0,2': 'net', '1,2': 'net', '2,2': 'net', '0,3': 'ok', '1,3': 'ok', '2,3': 'ok' } }], note: 'Nikt nie pamięta z głowy, czego brakuje na produkcji.' }] } },
    { naglowek: 'Konwencja nazewnictwa plików migracji', nowyNaglowek: 'Praktyka: nazwa pliku', tekst: 'Dwa podkreślenia oddzielają numer od opisu:', kod: `src/main/resources/db/migration/
    V1__utworz_towary.sql
    V2__dodaj_cene.sql
    V2.1__indeks_na_cenie.sql
    R__widok_drogie.sql          -- R: powtarzana po każdej zmianie treści

-- V2__dodaj_cene.sql
ALTER TABLE towary ADD COLUMN cena INT;` },
    { naglowek: 'Uruchamianie migracji przez API Flyway', nowyNaglowek: 'Praktyka: uruchomienie', tekst: 'W Spring Boot dzieje się to samo przy starcie, przed pierwszą prośbą klienta:', kod: `Flyway flyway = Flyway.configure()
        .dataSource(url, user, password)
        .locations("classpath:db/migration")
        .load();

MigrateResult result = flyway.migrate();
System.out.println(result.migrationsExecuted);   // 2, a za drugim razem 0` },
    { naglowek: 'Jak Flyway aplikuje migracje przy starcie', nowyNaglowek: 'Zmiana bez wyłączania sklepu', tekst: 'Podczas wdrożenia przez chwilę działa stary i nowy program. Oba muszą rozumieć tabelę. Zmianę nazwy kolumny rozbij więc na kroki:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Zmiana nazwy: cena → cena_brutto',
      alt: 'Najpierw dodaj nową kolumnę, potem wdróż program piszący do obu i skopiuj stare dane, potem program czytający nową, a na końcu usuń starą kolumnę.',
      tables: [{ name: 'kolejne wdrożenia', cols: ['krok', 'baza', 'program', 'stary program działa?'], rows: [['1', 'dodaj cena_brutto (może być NULL)', 'bez zmian', 'tak'], ['2', 'skopiuj dane porcjami', 'pisze do obu', 'tak'], ['3', '—', 'czyta nową', 'tak'], ['4', 'usuń cena', 'nie zna starej', 'już go nie ma']], cell: { '0,3': 'ok', '1,3': 'ok', '2,3': 'ok', '3,3': 'host' } }], note: 'Najpierw rozszerz, na końcu zwęź. Każdy krok to osobne wdrożenie.' }] } },
    { naglowek: 'Nazwy w H2 są case-sensitive', nowyNaglowek: 'Tabela historii', tekst: 'Zajrzyj do niej, gdy coś nie działa. H2 wymaga cudzysłowów, bo nazwa jest małymi literami. W PostgreSQL można je pominąć:', kod: `SELECT "installed_rank", "version", "description", "checksum", "success"
FROM "flyway_schema_history"
ORDER BY "installed_rank";` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Boot z Flyway albo Liquibase: prawie każdy projekt z bazą.\n- Testy: pusta baza i wszystkie migracje przed testami.\n- Hibernate: ustaw `ddl-auto=validate`, żeby tylko sprawdzał tabele.\n- Rekrutacja: „jak zmienisz nazwę kolumny bez przestoju?” i „co się stanie, gdy zmienisz starą migrację?”.' },
    { naglowek: 'Pułapka: edycja już zastosowanej migracji', nowyNaglowek: 'Pułapki', tekst: '- Zmiana wykonanego pliku: Flyway porówna sumę kontrolną i zatrzyma start.\n- `repair` poprawia zapis w historii, a nie tabelę.\n- Nieudana migracja: PostgreSQL cofa ją całą, a H2 i MySQL zostawiają połowę zmian.\n- Kolumna `NOT NULL` bez wartości domyślnej w tabeli z danymi: błąd.\n- Zwykły `CREATE INDEX` na dużej tabeli blokuje zapisy. W PostgreSQL użyj `CONCURRENTLY`.' },
    { naglowek: 'Edycja pliku V2 po jego zastosowaniu', nowyNaglowek: 'Źle: poprawianie starego pliku', tekst: 'Na twoim laptopie działa, bo masz nową bazę. Na produkcji start się zatrzyma:', kod: `-- V1__utworz_towary.sql, wykonana miesiąc temu
CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(30));   -- było 20

-- FlywayValidateException: Migration checksum mismatch for migration version 1` },
    { naglowek: 'Poprawka: nowa migracja zamiast edycji istniejącej', nowyNaglowek: 'Dobrze: następny numer', tekst: 'Stary plik zostaje bez zmian. Poprawka to kolejny krok:', kod: `-- V3__dluzsza_nazwa.sql
ALTER TABLE towary ALTER COLUMN nazwa SET DATA TYPE VARCHAR(30);` },
    { naglowek: 'Katalog: Flyway', nowyNaglowek: 'Najważniejsze polecenia', tekst: '- `migrate()`: wykonaj brakujące.\n- `info()`: pokaż, co jest wykonane, a co czeka.\n- `validate()`: porównaj pliki z historią.\n- `baseline()`: zacznij używać Flyway na bazie, która już ma tabele.\n- `repair()`: popraw historię po nieudanej migracji.\n- `clean()`: usuń wszystko. Domyślnie wyłączone i niech tak zostanie.' },
    { naglowek: 'Kiedy warto wprowadzić migracje', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Baza z danymi, których szkoda: migracje od pierwszego dnia.\n- Prototyp na wieczór: `ddl-auto=create` wystarczy.\n- Jedna baza i czysty SQL: Flyway.\n- Kilka różnych baz lub gotowe cofanie zmian: Liquibase.\n- Miliony wierszy do przeliczenia: osobne zadanie porcjami, a nie jedna migracja przy starcie.' },
    { naglowek: 'Podsumowanie', tekst: 'Zmiana tabel to nowy plik z kolejnym numerem. Wykonanych plików nie zmieniaj. Najpierw dodawaj, a usuwaj dopiero, gdy nikt nie używa starej kolumny. Sprawdzaj migracje na kopii danych, a nie tylko na pustej bazie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wykonaj dwie migracje na pustej bazie. Wypisz ich liczbę i wersję bazy.', hint: 'migrationsExecuted i targetSchemaVersion.', solution: X(`MigrateResult result = config(shop()).load().migrate();
System.out.println("wykonano " + result.migrationsExecuted + ", wersja " + result.targetSchemaVersion);
System.out.println("towarów: " + read("SELECT COUNT(*) FROM towary"));`, '', ['org.flywaydb.core.api.output.MigrateResult']) },
    2: { prompt: 'Uruchom migracje drugi raz, potem dodaj trzeci plik i uruchom znowu.', hint: 'Flyway wykona tylko brakujące.', solution: X(`Path folder = shop();
Flyway flyway = config(folder).load();
System.out.println("pierwszy raz: " + flyway.migrate().migrationsExecuted);
System.out.println("drugi raz: " + flyway.migrate().migrationsExecuted);
file(folder, "V3__pierwsze_towary.sql", "INSERT INTO towary VALUES (1, 'kubek', 20), (2, 'lampa', 90);");
System.out.println("po dodaniu V3: " + flyway.migrate().migrationsExecuted + ", towary " + read("SELECT nazwa FROM towary ORDER BY id"));`) },
    3: { prompt: 'Przeczytaj tabelę historii.', hint: 'W H2 nazwy w cudzysłowach.', solution: X(`config(shop()).load().migrate();
String history = "SELECT \\"version\\" || ' ' || \\"script\\" || ' ' || \\"success\\" FROM \\"flyway_schema_history\\" WHERE \\"version\\" IS NOT NULL ORDER BY \\"installed_rank\\"";
read(history).forEach(System.out::println);`) },
    4: { prompt: 'Pokaż stan migracji przed uruchomieniem i po nim.', hint: 'info().all().', solution: X(`Flyway flyway = config(shop()).load();
System.out.println("przed: " + states(flyway));
flyway.migrate();
System.out.println("po: " + states(flyway));`) },
    5: { prompt: 'Sprawdź nazwy plików wzorem. Potem poproś Flyway, żeby odmówił przy złej nazwie.', hint: 'validateMigrationNaming(true).', solution: X(`for (String name : List.of("V1__init.sql", "V2.1__poprawka.sql", "R__widok.sql", "V3_zle.sql", "notatka.sql"))
    System.out.println(name + ": " + name.matches("(V[0-9]+([._][0-9]+)*|R)__.+\\\\.sql"));
Path folder = shop();
file(folder, "V3_zle.sql", "SELECT 1;");
System.out.println("domyślnie pomija po cichu: " + config(folder).load().migrate().migrationsExecuted);
try {
    config(folder).validateMigrationNaming(true).load().migrate();
} catch (FlywayException e) {
    System.out.println("odmowa: " + e.getMessage().contains("V3_zle.sql"));
}`, '', FE) },
    6: { prompt: 'Zmień treść wykonanej migracji. Zobacz odmowę i sprawdź, że kolumna się nie zmieniła.', hint: 'Suma kontrolna pliku.', solution: X(`Path folder = shop();
config(folder).load().migrate();
file(folder, "V1__utworz_towary.sql", "CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(30));");
try {
    config(folder).load().migrate();
} catch (FlywayException e) {
    System.out.println("zatrzymane: " + e.getMessage().contains("checksum mismatch"));
}
System.out.println("długość nazwy w bazie: " + read("SELECT character_maximum_length FROM information_schema.columns WHERE column_name = 'NAZWA'"));`, '', FE) },
    7: { prompt: 'Zrób to dobrze: przywróć V1 i wydłuż nazwę w V3.', hint: 'ALTER COLUMN … SET DATA TYPE.', solution: X(`Path folder = shop();
Flyway flyway = config(folder).load();
flyway.migrate();
file(folder, "V3__dluzsza_nazwa.sql", "ALTER TABLE towary ALTER COLUMN nazwa SET DATA TYPE VARCHAR(30);");
flyway.migrate();
System.out.println("długość nazwy: " + read("SELECT character_maximum_length FROM information_schema.columns WHERE column_name = 'NAZWA'"));`) },
    8: { prompt: 'Sprawdź, co naprawdę robi repair po zmianie starego pliku.', hint: 'Porównaj długość kolumny przed i po.', solution: X(`Path folder = shop();
Flyway flyway = config(folder).load();
flyway.migrate();
file(folder, "V1__utworz_towary.sql", "CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(30));");
System.out.println(flyway.repair().repairActions);
System.out.println("migracji: " + flyway.migrate().migrationsExecuted);
System.out.println("nadal " + read("SELECT character_maximum_length FROM information_schema.columns WHERE column_name = 'NAZWA'") + ", a plik mówi 30");`) },
    9: { prompt: 'Migracja psuje się w połowie. Zobacz, co zostało w H2, posprzątaj i dokończ.', hint: 'Usuń pół zmiany, popraw plik, repair, migrate.', solution: X(`Path folder = shop();
file(folder, "V3__klienci.sql", "CREATE TABLE klienci (id INT); INSERT INTO klienci VALUES ('tekst');");
Flyway flyway = config(folder).load();
try {
    flyway.migrate();
} catch (FlywayException e) {
    System.out.println("błąd, stan: " + states(flyway));
}
System.out.println("tabela została: " + read("SELECT table_name FROM information_schema.tables WHERE table_name = 'KLIENCI'")); // PostgreSQL cofnąłby całość
sql("DROP TABLE klienci");
file(folder, "V3__klienci.sql", "CREATE TABLE klienci (id INT); INSERT INTO klienci VALUES (1);");
flyway.repair();
System.out.println("wykonano " + flyway.migrate().migrationsExecuted + ", stan: " + states(flyway));`, '', FE) },
    10: { prompt: 'Baza ma już tabelę towary, ale nie zna Flyway. Dołącz ją bez tworzenia tabeli od nowa.', hint: 'baselineVersion("1").', solution: X(`sql("CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20))"); // ktoś utworzył ją ręcznie
Path folder = shop();
try {
    config(folder).load().migrate();
} catch (FlywayException e) {
    System.out.println("odmowa: baza nie jest pusta");
}
Flyway flyway = config(folder).baselineOnMigrate(true).baselineVersion("1").load(); // „V1 już tu jest”
System.out.println("wykonano " + flyway.migrate().migrationsExecuted + ": " + states(flyway));`, '', FE) },
    11: { prompt: 'Zrób widok jako migrację powtarzaną. Zmień jego treść i uruchom znowu.', hint: 'R__nazwa.sql i CREATE OR REPLACE.', solution: X(`Path folder = shop();
file(folder, "R__drogie.sql", "CREATE OR REPLACE VIEW drogie AS SELECT * FROM towary WHERE cena > 50;");
Flyway flyway = config(folder).load();
System.out.println(flyway.migrate().migrationsExecuted + ", potem " + flyway.migrate().migrationsExecuted);
file(folder, "R__drogie.sql", "CREATE OR REPLACE VIEW drogie AS SELECT * FROM towary WHERE cena > 100;");
System.out.println("po zmianie treści: " + flyway.migrate().migrationsExecuted);`) },
    12: { prompt: 'Sprawdź kolejność wersji 1, 1.1, 2 i 10.', hint: 'Flyway porównuje liczby, a nie teksty.', solution: X(`Path folder = shop();
file(folder, "V10__dziesiata.sql", "CREATE TABLE dziesiata (id INT);");
file(folder, "V1.1__miedzy.sql", "CREATE TABLE miedzy (id INT);");
Flyway flyway = config(folder).load();
flyway.migrate();
System.out.println(states(flyway));
System.out.println("jako tekst: " + Stream.of("1", "2", "10", "1.1").sorted().toList());`) },
    13: { prompt: 'Kolega dodał V3, gdy baza ma już V4. Zobacz odmowę i dwa wyjścia.', hint: 'Zmień numer na V5 albo outOfOrder(true).', solution: X(`Path folder = shop();
file(folder, "V4__opinie.sql", "CREATE TABLE opinie (id INT);");
config(folder).load().migrate();
file(folder, "V3__rabaty.sql", "CREATE TABLE rabaty (id INT);");
try {
    config(folder).load().migrate();
} catch (FlywayException e) {
    System.out.println("odmowa, stan: " + states(config(folder).load()));
}
Files.move(folder.resolve("V3__rabaty.sql"), folder.resolve("V5__rabaty.sql")); // najprościej, bo nikt jej jeszcze nie wykonał
folder.resolve("V5__rabaty.sql").toFile().deleteOnExit();
System.out.println("jako V5: " + config(folder).load().migrate().migrationsExecuted);`, '', FE) },
    14: { prompt: 'Usuń plik wykonanej migracji i zobacz, co powie Flyway.', hint: 'Stan MISSING_SUCCESS.', solution: X(`Path folder = shop();
Flyway flyway = config(folder).load();
flyway.migrate();
Files.delete(folder.resolve("V1__utworz_towary.sql"));
System.out.println(states(flyway));
try {
    flyway.migrate();
} catch (FlywayException e) {
    System.out.println("odmowa: brakuje pliku wykonanej migracji"); // nowa baza nie powstałaby poprawnie
}`, '', FE) },
    15: { prompt: 'Sprawdź, że clean jest domyślnie wyłączony. Włącz go tylko dla bazy testowej.', hint: 'cleanDisabled(false).', solution: X(`Path folder = shop();
Flyway flyway = config(folder).load();
flyway.migrate();
try {
    flyway.clean();
} catch (FlywayException e) {
    System.out.println("clean zablokowany");
}
Flyway test = config(folder).cleanDisabled(false).load(); // nigdy w ustawieniach produkcji
test.clean();
System.out.println("od nowa: " + test.migrate().migrationsExecuted);`, '', FE) },
    16: { prompt: 'Użyj wartości zastępczej w pliku SQL.', hint: 'placeholders(Map.of(…)).', solution: X(`Path folder = shop();
file(folder, "V3__sklep.sql", "INSERT INTO towary VALUES (1, 'z miasta \${miasto}', 10);");
config(folder).placeholders(Map.of("miasto", "Gdynia")).load().migrate();
System.out.println(read("SELECT nazwa FROM towary"));`) },
    17: { prompt: 'Dodaj dane testowe z osobnego folderu, którego produkcja nie używa.', hint: 'Dwa miejsca w locations.', solution: X(`Path common = shop(), onlyTests = folder();
file(onlyTests, "R__dane_testowe.sql", "MERGE INTO towary VALUES (1, 'kubek testowy', 1);");
Flyway test = Flyway.configure().dataSource(URL, "sa", "").locations("filesystem:" + common, "filesystem:" + onlyTests).load();
System.out.println("wykonano " + test.migrate().migrationsExecuted + ", towary " + read("SELECT nazwa FROM towary"));`) },
    18: { prompt: 'Wypisz informację po każdej migracji.', hint: 'Callback i Event.AFTER_EACH_MIGRATE.', solution: X(`config(shop()).callbacks(new Announcer()).load().migrate();`, `static class Announcer implements Callback {
    public boolean supports(Event event, Context context) {
        return event == Event.AFTER_EACH_MIGRATE;
    }

    public boolean canHandleInTransaction(Event event, Context context) {
        return true;
    }

    public void handle(Event event, Context context) {
        System.out.println("gotowa: " + context.getMigrationInfo().getScript());
    }

    public String getCallbackName() {
        return "announcer";
    }
}

`, ['org.flywaydb.core.api.callback.Callback', 'org.flywaydb.core.api.callback.Context', 'org.flywaydb.core.api.callback.Event']) },
    19: { prompt: 'Cztery kopie programu startują naraz. Sprawdź, że każda migracja wykona się raz.', hint: 'Zsumuj migrationsExecuted z wątków.', solution: X(`Path folder = shop();
int sum = 0;
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    List<Future<Integer>> starts = new ArrayList<>();
    for (int i = 0; i < 4; i++) starts.add(pool.submit(() -> config(folder).load().migrate().migrationsExecuted));
    for (Future<Integer> start : starts) sum += start.get();
}
System.out.println("razem wykonano " + sum); // 2: pozostałe czekały na blokadę i nie miały nic do roboty`, '', ['java.util.concurrent.*']) },
    20: { prompt: 'Dodaj obowiązkową kolumnę do tabeli z danymi. Zobacz błąd i zrób to w trzech krokach.', hint: 'Dodaj, wypełnij, SET NOT NULL.', solution: X(`Path folder = shop();
file(folder, "V3__dane.sql", "INSERT INTO towary VALUES (1, 'kubek', 20), (2, 'lampa', 90);");
config(folder).load().migrate();
try {
    sql("ALTER TABLE towary ADD COLUMN waluta CHAR(3) NOT NULL");
} catch (SQLException e) {
    System.out.println("od razu: błąd " + e.getSQLState()); // stare wiersze nie mają wartości
}
file(folder, "V4__waluta.sql", """
        ALTER TABLE towary ADD COLUMN waluta CHAR(3);
        UPDATE towary SET waluta = 'PLN' WHERE waluta IS NULL;
        ALTER TABLE towary ALTER COLUMN waluta SET NOT NULL;
        """);
System.out.println("w krokach: " + config(folder).load().migrate().migrationsExecuted + ", " + read("SELECT waluta FROM towary"));`) },
    21: { prompt: 'Zmień nazwę kolumny w krokach. Po każdym sprawdź, czy stary program jeszcze działa.', hint: 'Dodaj nową, skopiuj, dopiero potem usuń starą.', solution: X(`Path folder = shop();
file(folder, "V3__dane.sql", "INSERT INTO towary VALUES (1, 'kubek', 20);");
Flyway flyway = config(folder).load();
flyway.migrate();
Map<String, String> steps = new LinkedHashMap<>();
steps.put("V4__nowa_kolumna.sql", "ALTER TABLE towary ADD COLUMN cena_brutto INT;");
steps.put("V5__kopia.sql", "UPDATE towary SET cena_brutto = cena WHERE cena_brutto IS NULL;");
steps.put("V6__usun_stara.sql", "ALTER TABLE towary DROP COLUMN cena;");
for (Map.Entry<String, String> step : steps.entrySet()) {
    file(folder, step.getKey(), step.getValue());
    flyway.migrate();
    System.out.println(step.getKey() + ": stary program " + (works("SELECT cena FROM towary") ? "działa" : "NIE działa"));
}`, `static boolean works(String query) {
    try {
        read(query);
        return true;
    } catch (SQLException e) {
        return false;
    }
}

`) },
    22: { prompt: 'Przepisz 10 000 wierszy porcjami po 3000, każda w osobnej transakcji.', hint: 'WHERE id BETWEEN i executeUpdate.', solution: X(`config(shop()).load().migrate();
sql("INSERT INTO towary (id, nazwa) SELECT x, 'towar' FROM SYSTEM_RANGE(1, 10000)");
try (Connection connection = DriverManager.getConnection(URL, "sa", ""); PreparedStatement update = connection.prepareStatement("UPDATE towary SET cena = 10 WHERE cena IS NULL AND id > ? AND id <= ?")) {
    for (int start = 0; start < 10_000; start += 3000) {
        update.setInt(1, start);
        update.setInt(2, start + 3000);
        System.out.println("porcja: " + update.executeUpdate()); // autocommit: blokady trwają krótko, można przerwać i wznowić
    }
}
System.out.println("zostało " + read("SELECT COUNT(*) FROM towary WHERE cena IS NULL"));`) },
    23: { prompt: 'Cofnij niepotrzebną zmianę bez kasowania historii.', hint: 'Nowa migracja, która odwraca starą.', solution: X(`Path folder = shop();
file(folder, "V3__kolor.sql", "ALTER TABLE towary ADD COLUMN kolor VARCHAR(10);");
Flyway flyway = config(folder).load();
flyway.migrate();
System.out.println(columns());
file(folder, "V4__bez_koloru.sql", "ALTER TABLE towary DROP COLUMN kolor;");
flyway.migrate();
System.out.println(columns() + ", historia " + states(flyway));`, COLS) },
    24: { prompt: 'Sprawdź migrację na danych: zatrzymaj się na V2, wstaw wiersze i dopiero wykonaj V3.', hint: 'target("2").', solution: X(`Path folder = shop();
file(folder, "V3__grosze.sql", "UPDATE towary SET cena = cena * 100;");
config(folder).target("2").load().migrate();
sql("INSERT INTO towary VALUES (1, 'kubek', 20), (2, 'bez ceny', NULL)"); // dane, jakie są na produkcji
config(folder).load().migrate();
System.out.println(read("SELECT nazwa || ' ' || COALESCE(CAST(cena AS VARCHAR), 'brak') FROM towary ORDER BY id"));`) },
    25: { prompt: 'Przed dodaniem UNIQUE znajdź powtórki, bo inaczej migracja się nie uda.', hint: 'GROUP BY … HAVING COUNT(*) > 1.', solution: X(`config(shop()).load().migrate();
sql("INSERT INTO towary VALUES (1, 'kubek', 20), (2, 'lampa', 90), (3, 'kubek', 25)");
System.out.println("powtórki: " + read("SELECT nazwa FROM towary GROUP BY nazwa HAVING COUNT(*) > 1"));
try {
    sql("ALTER TABLE towary ADD CONSTRAINT towary_nazwa UNIQUE (nazwa)");
} catch (SQLException e) {
    System.out.println("nie da się: " + e.getSQLState());
}
sql("UPDATE towary SET nazwa = nazwa || ' ' || id WHERE id = 3"); // decyzję podejmuje człowiek
sql("ALTER TABLE towary ADD CONSTRAINT towary_nazwa UNIQUE (nazwa)");
System.out.println("dodane");`) },
    26: { prompt: 'Ktoś ręcznie dodał kolumnę na produkcji. Sprawdź, czy Flyway to zauważy, i wykryj różnicę sam.', hint: 'Flyway porównuje pliki z historią, a nie tabele.', solution: X(`Path folder = shop();
Flyway flyway = config(folder).load();
flyway.migrate();
List<String> expected = columns();
sql("ALTER TABLE towary ADD COLUMN reczna INT"); // obok migracji
System.out.println("Flyway: " + (flyway.validateWithResult().validationSuccessful ? "wszystko w porządku" : "różnica"));
List<String> extra = new ArrayList<>(columns());
extra.removeAll(expected);
System.out.println("dodatkowe kolumny: " + extra);`, COLS) },
    27: { prompt: 'Napisz migrację w Javie, gdy SQL nie wystarcza.', hint: 'BaseJavaMigration i nazwa klasy jak nazwa pliku.', solution: X(`Path folder = shop();
file(folder, "V3__dane.sql", "INSERT INTO towary VALUES (1, 'ŻÓŁTY kubek', 20);");
config(folder).javaMigrations(new V4__Male_litery()).load().migrate();
System.out.println(read("SELECT nazwa FROM towary"));`, `public static class V4__Male_litery extends BaseJavaMigration {
    public void migrate(Context context) throws Exception { // to połączenie zamyka i zatwierdza Flyway
        try (Statement read = context.getConnection().createStatement(); ResultSet row = read.executeQuery("SELECT id, nazwa FROM towary");
             PreparedStatement update = context.getConnection().prepareStatement("UPDATE towary SET nazwa = ? WHERE id = ?")) {
            while (row.next()) {
                update.setString(1, row.getString("nazwa").toLowerCase());
                update.setInt(2, row.getInt("id"));
                update.addBatch();
            }
            update.executeBatch();
        }
    }
}

`, ['org.flywaydb.core.api.migration.BaseJavaMigration', 'org.flywaydb.core.api.migration.Context']) },
    28: { prompt: 'Napisz własny, malutki mechanizm migracji: tabela historii i mapa zmian.', hint: 'Wykonaj tylko te numery, których nie ma w tabeli.', solution: X(`sql("CREATE TABLE historia (wersja INT PRIMARY KEY)");
Map<Integer, String> steps = new TreeMap<>(Map.of(1, "CREATE TABLE a (id INT)", 2, "ALTER TABLE a ADD COLUMN b INT"));
System.out.println("wykonano " + migrate(steps));
steps.put(3, "CREATE TABLE c (id INT)");
System.out.println("wykonano " + migrate(steps)); // Flyway dodaje do tego sumy kontrolne, blokadę i raporty`, `static List<Integer> migrate(Map<Integer, String> steps) throws SQLException {
    List<String> done = read("SELECT wersja FROM historia");
    List<Integer> executed = new ArrayList<>();
    for (Map.Entry<Integer, String> step : steps.entrySet()) {
        if (done.contains(step.getKey().toString())) continue;
        sql(step.getValue());
        sql("INSERT INTO historia VALUES (" + step.getKey() + ")"); // liczba z kodu, a nie od klienta
        executed.add(step.getKey());
    }
    return executed;
}

`) },
    29: { prompt: 'Napisz testy migracji: pusta baza, drugi start, zgodność plików, potrzebne kolumny.', hint: 'validateWithResult().', solution: X(`Flyway flyway = config(shop()).load();
check("pusta baza dostaje wszystkie", flyway.migrate().migrationsExecuted == 2);
check("drugi start nic nie robi", flyway.migrate().migrationsExecuted == 0);
check("pliki zgodne z historią", flyway.validateWithResult().validationSuccessful);
check("nic nie czeka", flyway.info().pending().length == 0);
check("kolumny jak w kodzie", columns().equals(List.of("ID INTEGER", "NAZWA CHARACTER VARYING", "CENA INTEGER")));`, COLS + `static void check(String name, boolean ok) {
    System.out.println((ok ? "OK   " : "ŹLE  ") + name);
}

`) },
    30: { prompt: 'Złóż historię sklepu: stara baza bez Flyway, dołączenie, nowa kolumna z danymi, indeks, widok i raport końcowy.', hint: 'Połącz zadania 4, 10, 11 i 20.', solution: X(`sql("CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20))");
sql("INSERT INTO towary VALUES (1, 'kubek'), (2, 'lampa')");
Path folder = shop();
file(folder, "V3__wypelnij_cene.sql", "UPDATE towary SET cena = 10 WHERE cena IS NULL; ALTER TABLE towary ALTER COLUMN cena SET NOT NULL;");
file(folder, "V4__indeks_ceny.sql", "CREATE INDEX towary_cena ON towary (cena);");
file(folder, "R__tanie.sql", "CREATE OR REPLACE VIEW tanie AS SELECT nazwa FROM towary WHERE cena < 50;");
Flyway flyway = config(folder).baselineOnMigrate(true).baselineVersion("1").load();
System.out.println("czeka przed startem: " + flyway.info().pending().length);
System.out.println("wykonano " + flyway.migrate().migrationsExecuted);
System.out.println("wersja " + flyway.info().current().getVersion() + ", czeka " + flyway.info().pending().length);
System.out.println("tanie: " + read("SELECT nazwa FROM tanie ORDER BY nazwa") + ", dane całe: " + read("SELECT COUNT(*) FROM towary"));`) },
  },
  quiz: {
    1: J('B', 'Tabela ma dwie kolumny. Ile będzie po tym poleceniu:', ['3', '2', '5', 'Wyjątek'], 'IF NOT EXISTS widzi, że tabela jest, i nic nie robi. Nie porównuje kolumn, więc nie zastąpi migracji.', exec('CREATE TABLE IF NOT EXISTS towary (id INT, nazwa VARCHAR(20), cena INT)') + `ResultSet row = connection.createStatement().executeQuery("SELECT * FROM towary");
System.out.println(row.getMetaData().getColumnCount());`, two),
    2: J('D', 'Nowa kolumna w tabeli z danymi. Co wypisze:', ['0', 'kubek', 'Wyjątek', 'null'], 'Stare wiersze dostają NULL. Program musi umieć to przyjąć, dopóki ich nie wypełnisz.', exec('ALTER TABLE towary ADD COLUMN cena INT') + one('SELECT cena FROM towary WHERE id = 1'), two),
    3: J('A', 'Kolumna NOT NULL bez wartości domyślnej, a tabela ma wiersze. Co się stanie?', ['Wyjątek SQLException', 'Stare wiersze dostaną 0', 'Stare wiersze znikną', 'Kolumna powstanie jako NULL'], 'Baza nie wie, co wpisać do starych wierszy. Na pustej bazie testowej to samo polecenie działa, dlatego testuj na danych.', exec('ALTER TABLE towary ADD COLUMN cena INT NOT NULL').trim(), two, { ocz: 'BLAD 23502' }),
    4: J('C', 'NOT NULL z wartością domyślną. Co wypisze:', ['null', 'false', 'true', 'Wyjątek'], 'Stare wiersze dostają podaną wartość. PostgreSQL od wersji 11 robi to dla stałej bez przepisywania tabeli.', exec('ALTER TABLE towary ADD COLUMN aktywny BOOLEAN DEFAULT TRUE NOT NULL') + one('SELECT aktywny FROM towary WHERE id = 1'), two),
    5: J('B', 'H2: CREATE TABLE w środku transakcji, potem rollback. Ile wierszy ma towary?', ['2', '3', '0', '1'], 'W H2 i MySQL zmiana tabel zatwierdza wcześniejsze zmiany. Wstawiony wiersz został. PostgreSQL cofnąłby wszystko.', `connection.setAutoCommit(false);
connection.createStatement().executeUpdate("INSERT INTO towary VALUES (3, 'krzesło')");
connection.createStatement().execute("CREATE TABLE inna (id INT)");
connection.rollback();
` + one('SELECT COUNT(*) FROM towary'), two),
    6: J('D', 'Jedno podkreślenie w nazwie. Co wypisze:', ['true', 'V3', 'cena', 'false'], 'Wzór wymaga dwóch podkreśleń. Flyway domyślnie pominie taki plik po cichu, więc włącz validateMigrationNaming.', `System.out.println("V3_cena.sql".matches("V[0-9.]+__.+\\\\.sql"));`),
    7: J('A', 'Numery ułożone jako teksty. Co wypisze:', ['[1, 10, 2]', '[1, 2, 10]', '[10, 2, 1]', '[2, 10, 1]'], 'Tak układa pliki edytor. Flyway porównuje liczby, więc wykona 1, 2, 10.', `System.out.println(Stream.of("10", "2", "1").sorted().toList());`),
    8: J('C', 'Zmieniono nazwę kolumny, a stary program pyta po staremu. Co się stanie?', ['Baza rozpozna starą nazwę', 'Zwróci puste wartości', 'Wyjątek SQLException', 'Zwróci nową kolumnę'], 'RENAME działa natychmiast, a stary program jeszcze chodzi. Dlatego dodaje się nową kolumnę obok starej.', exec('ALTER TABLE towary ALTER COLUMN nazwa RENAME TO tytul') + one('SELECT nazwa FROM towary'), two, { ocz: 'BLAD 42S22' }),
    9: J('B', 'UNIQUE dla kolumny z powtórkami. Co się stanie?', ['Powtórki zostaną usunięte', 'Wyjątek SQLException', 'Ograniczenie zadziała dla nowych wierszy', 'Powtórki dostaną numerki'], 'Baza sprawdza też stare wiersze. Najpierw znajdź powtórki i zdecyduj, co z nimi zrobić.', exec('ALTER TABLE maile ADD CONSTRAINT maile_adres UNIQUE (adres)').trim(), [tab('maile', 'adres VARCHAR(20)', [['a@b.pl'], ['a@b.pl']])], { ocz: 'BLAD 23505' }),
    10: J('D', 'Wypełnianie starych wierszy. Ile zmieniono?', ['0', '1', '3', '2'], 'Obie stare pozycje miały NULL. Warunek IS NULL pozwala uruchomić polecenie ponownie bez psucia danych.', exec('ALTER TABLE towary ADD COLUMN waluta CHAR(3)') + `System.out.println(connection.createStatement().executeUpdate("UPDATE towary SET waluta = 'PLN' WHERE waluta IS NULL"));`, two),
    11: J('A', 'Skrócenie kolumny z dłuższymi danymi. Co się stanie?', ['Wyjątek SQLException', 'Teksty zostaną po cichu ucięte', 'Długie wiersze znikną', 'Zmiana obejmie tylko nowe wiersze'], '„kubek” ma 5 znaków i nie mieści się w 3. Najpierw sprawdź najdłuższą wartość: MAX(LENGTH(nazwa)).', exec('ALTER TABLE towary ALTER COLUMN nazwa SET DATA TYPE VARCHAR(3)').trim(), two, { ocz: 'BLAD 22001' }),
    12: J('C', 'DEFAULT dodany później. Ile wierszy ma NULL?', ['0', '1', '2', '5'], 'Wartość domyślna działa tylko przy nowych INSERT. Stare wiersze trzeba wypełnić przez UPDATE.', exec('ALTER TABLE towary ADD COLUMN cena INT') + exec('ALTER TABLE towary ALTER COLUMN cena SET DEFAULT 5') + one('SELECT COUNT(*) FROM towary WHERE cena IS NULL'), two),
    13: Q('B', 'Skąd Flyway wie, których migracji już nie wykonywać?', ['Porównuje tabele z plikami i zgaduje', 'Z tabeli flyway_schema_history w tej samej bazie', 'Z daty zmiany plików na dysku serwera', 'Z pliku z listą, który trzeba poprawiać ręcznie'], 'Każda baza ma swoją historię, więc produkcja i laptop mogą być na różnych wersjach.'),
    14: Q('D', 'Co Flyway zrobi, gdy ktoś zmieni wykonany już plik?', ['Wykona go jeszcze raz w nowej wersji', 'Pominie zmianę bez słowa', 'Cofnie starą wersję i wykona nową', 'Zatrzyma się z błędem sumy kontrolnej'], 'Suma w historii nie zgadza się z plikiem. Lepiej stanąć, niż udawać, że bazy są takie same.'),
    15: Q('A', 'W wykonanej migracji jest literówka w nazwie kolumny. Co zrobić?', ['Dodać nową migrację z poprawką', 'Poprawić stary plik i uruchomić ponownie', 'Usunąć stary wiersz z historii', 'Usunąć bazę produkcyjną i zacząć od nowa'], 'Stary plik opisuje to, co naprawdę się stało. Poprawka to następny krok.'),
    16: Q('C', 'Plik V7 jest tylko na twojej gałęzi, nikt inny go nie wykonał. Czy można go zmienić?', ['Nie, żadnego pliku nigdy nie wolno zmieniać', 'Tak, a baza sama się dostosuje', 'Tak, ale swoją lokalną bazę trzeba odtworzyć', 'Tylko po zgodzie bazy danych'], 'Zasada dotyczy plików, które trafiły do innych. Przed połączeniem gałęzi poprawiaj swobodnie.'),
    17: Q('B', 'Co robi repair() po zmianie starego pliku?', ['Wykonuje brakujące zmiany w tabelach i dopisuje je do historii', 'Zapisuje w historii nową sumę, a tabel nie rusza', 'Przywraca starą treść pliku', 'Usuwa tabelę i tworzy ją od nowa'], 'Baza może się więc nadal różnić od pliku. Używaj tylko, gdy wiesz, że różnica nie ma znaczenia, np. zmieniono komentarz.'),
    18: Q('D', 'Dwa podkreślenia w V3__dodaj_cene.sql. Po co?', ['Oznaczają wersję testową migracji', 'Są potrzebne tylko w systemie Windows', 'Mówią, że plik ma dwa polecenia', 'Oddzielają numer od opisu'], 'Pojedyncze podkreślenie w numerze znaczy kropkę: V1_1__x.sql to wersja 1.1.'),
    19: Q('A', 'Do czego służy plik R__widok.sql?', ['Wykonuje się ponownie, gdy zmieni się jego treść', 'Cofa ostatnią migrację', 'Wykonuje się przy każdym starcie', 'Usuwa dane testowe'], 'Dobry dla widoków, funkcji i słowników. Musi dać się wykonać wiele razy, np. CREATE OR REPLACE.'),
    20: Q('C', 'Kiedy w jednym migrate wykonują się pliki R__?', ['Przed wszystkimi plikami V', 'W losowych momentach', 'Po wszystkich plikach V', 'Tylko w nocy'], 'Widok może więc korzystać z kolumny dodanej w tej samej paczce.'),
    21: Q('B', 'Baza działa od lat, ma 80 tabel i nie zna Flyway. Jak zacząć?', ['Usunąć wszystkie tabele i utworzyć je od nowa z migracji', 'Zapisać obecny stan jako V1 i zrobić baseline w wersji 1', 'Uruchomić migrate, a Flyway zgadnie', 'Zostawić ją bez migracji na zawsze'], 'Nowe bazy powstaną z V1, a stara dostanie wpis „V1 już jest”. Flyway sam odmawia pracy na niepustej bazie bez historii.'),
    22: Q('D', 'baselineOnMigrate=true zostawione na stałe. Co jest ryzykiem?', ['Każdy start usuwa historię i zaczyna liczenie wersji od zera', 'Migracje wykonują się dwa razy', 'Pliki R__ przestają działać', 'Pomyłka w adresie: niepusta, obca baza zostanie przyjęta bez pytania'], 'Zrób baseline raz i wyłącz to ustawienie.'),
    23: Q('A', 'PostgreSQL: trzecie z pięciu poleceń migracji zawiodło. Co zostaje?', ['Nic, cała migracja jest cofnięta', 'Dwa pierwsze polecenia', 'Wszystko poza trzecim', 'Uszkodzona tabela'], 'PostgreSQL obejmuje transakcją także CREATE i ALTER. Popraw plik i uruchom ponownie.'),
    24: Q('C', 'MySQL lub H2: to samo. Co trzeba zrobić?', ['Nic, baza sama posprząta', 'Tylko uruchomić program jeszcze raz', 'Usunąć połowę zmian, poprawić plik i wykonać repair', 'Zmienić numer pliku na większy'], 'Tam zmiany tabel zatwierdzają się od razu. Dlatego lepiej dawać jedną zmianę na plik.'),
    25: Q('B', 'Czemu jedna mała zmiana na plik jest wygodna?', ['Bo Flyway nie przyjmuje dłuższych plików', 'Bo po błędzie wiadomo, co się udało', 'Bo baza działa wtedy szybciej', 'Bo nazwy plików są krótsze'], 'Szczególnie tam, gdzie zmian tabel nie da się cofnąć.'),
    26: Q('D', 'Trzy kopie programu startują razem i każda uruchamia Flyway. Co się stanie?', ['Migracje wykonają się trzy razy', 'Dwie kopie zgłoszą błąd i się wyłączą', 'Baza się uszkodzi', 'Jedna wykona migracje, a pozostałe poczekają'], 'Flyway zakłada blokadę. W PostgreSQL to blokada doradcza (advisory lock).'),
    27: Q('A', 'Migracja trwa 20 minut, a platforma restartuje program, który nie wstał w 2 minuty. Co z tego wyniknie?', ['Przerwana migracja i ciągłe restarty', 'Migracja przyspieszy po każdym restarcie', 'Flyway sam wydłuży limit', 'Program ruszy bez migracji'], 'Długie zmiany uruchom osobno przed wdrożeniem albo jako zadanie w tle.'),
    28: Q('C', 'Kubernetes: gdzie uruchomić migracje przy wielu kopiach programu?', ['Ręcznie z laptopa po wdrożeniu', 'W każdej kopii programu osobno, co godzinę', 'W osobnym zadaniu przed wdrożeniem nowej wersji', 'W przeglądarce klienta'], 'Program może mieć wtedy konto bez prawa zmiany tabel. Przy małych zmianach start aplikacji też wystarczy.'),
    29: Q('B', 'Czemu nowa migracja musi działać ze starą wersją programu?', ['Bo Flyway sprawdza stary kod', 'Bo w trakcie wdrożenia przez chwilę działają obie wersje', 'Bo stara wersja uruchamia migracje', 'Bo standard SQL wymaga zgodności z poprzednią wersją'], 'Daje to też drogę powrotu: po błędzie wracasz do starego programu bez ruszania bazy.'),
    30: Q('D', 'Chcesz usunąć kolumnę cena. Bezpieczna kolejność?', ['Usunąć kolumnę, potem poprawić program', 'Usunąć kolumnę i wdrożyć nowy program dokładnie w tym samym momencie', 'Zmienić nazwę na cena_old i czekać na błędy', 'Program przestaje jej używać, a w następnym wdrożeniu kolumna znika'], 'Między krokami sprawdź logi i to, czy nie czyta jej raport albo inny system.'),
    31: Q('A', 'Zmiana nazwy kolumny jednym RENAME przy działającym sklepie. Co widzą klienci?', ['Błędy, dopóki działa stary program', 'Nic, nazwy zmieniają się wszędzie', 'Wolniejsze strony przez tydzień', 'Stare ceny'], 'Stary program pyta o kolumnę, której już nie ma. Stąd droga: dodaj, skopiuj, przełącz, usuń.'),
    32: Q('C', 'W trakcie przejścia program pisze do starej i nowej kolumny. Po co do starej?', ['Dla ozdoby, można pominąć', 'Żeby tabela była większa', 'Bo stare kopie programu nadal ją czytają', 'Bo Flyway tego wymaga'], 'Bez tego klient zmieniłby cenę w nowym programie, a stary pokazywałby poprzednią.'),
    33: Q('B', 'UPDATE na 50 mln wierszy w jednej migracji. Co jest źle?', ['Flyway przyjmuje w jednym pliku najwyżej milion wierszy', 'Długo trzyma blokady i bardzo powiększa tabelę', 'UPDATE nie działa w migracjach', 'Stare wiersze zostaną usunięte'], 'Rób porcje po kilka tysięcy, każda w osobnej transakcji, z warunkiem „jeszcze niewypełnione”.'),
    34: Q('D', 'PostgreSQL: CREATE INDEX na dużej, używanej tabeli. Czego użyć?', ['CREATE FAST INDEX', 'CREATE INDEX w środku długiej transakcji', 'DROP TABLE i ponownego wczytania', 'CREATE INDEX CONCURRENTLY'], 'Zwykły blokuje zapisy na czas budowy. Ten drugi trwa dłużej, ale sklep działa.'),
    35: Q('A', 'CREATE INDEX CONCURRENTLY nie działa w transakcji. Co z Flyway?', ['Daj go w osobnym pliku, wykonywanym bez transakcji', 'Nie da się go użyć w migracji, więc indeks trzeba dodać ręcznie', 'Dodaj BEGIN i COMMIT', 'Zmień bazę na H2'], 'Nie mieszaj go z innymi poleceniami. Transakcję wyłączysz też w pliku .sql.conf: executeInTransaction=false.'),
    36: Q('C', 'CONCURRENTLY przerwało się w połowie. Co zostaje w PostgreSQL?', ['Nic, wszystko się cofa', 'Zablokowana tabela', 'Nieważny indeks do usunięcia', 'Połowa wierszy'], 'Usuń go i utwórz ponownie. Nieważne indeksy pokaże pg_index: indisvalid = false.'),
    37: Q('B', 'ALTER TABLE trwa milisekundy, a sklep stanął na minutę. Dlaczego?', ['ALTER zawsze przepisuje całą tabelę, niezależnie od rodzaju zmiany', 'Czekał na długie zapytanie, a za nim ustawiły się wszystkie następne', 'Flyway usypia bazę', 'Indeksy przestały działać'], 'Ustaw krótki lock_timeout i ponów próbę, zamiast blokować kolejkę.'),
    38: Q('D', 'Nowy klucz obcy na dużej tabeli w PostgreSQL bez długiej blokady?', ['Dodać go w nocy i liczyć na szczęście', 'Usunąć stare wiersze', 'Sprawdzać powiązania tylko w Javie, bez ograniczenia w bazie', 'ADD CONSTRAINT … NOT VALID, a potem VALIDATE CONSTRAINT'], 'Pierwszy krok pilnuje nowych wierszy. Drugi sprawdza stare z lżejszą blokadą.'),
    39: Q('A', 'Hibernate ddl-auto=update na produkcji. Główna wada?', ['Nikt nie przegląda zmian, a zmiany nazw i danych nie obsłuży', 'Usuwa wszystkie dane przy starcie i tworzy puste tabele od nowa', 'Działa tylko z H2', 'Wymaga Flyway'], 'Zmieniona nazwa pola da nową, pustą kolumnę obok starej. Do nauki i prototypów wystarcza.'),
    40: Q('C', 'Flyway i Hibernate razem. Jakie ddl-auto?', ['create-drop', 'update', 'validate', 'create'], 'Hibernate tylko sprawdza, czy tabele pasują do klas, a zmienia je wyłącznie Flyway.'),
    41: Q('B', 'Spring Boot: co dzieje się pierwsze?', ['Prośby klientów, potem migracje', 'Migracje, potem Hibernate, na końcu prośby klientów', 'Hibernate, potem prośby klientów, a na końcu Flyway', 'Kolejność jest losowa'], 'Gdy migracja zawiedzie, program nie wstanie. To dobrze: stary nadal działa.'),
    42: Q('D', 'Flyway 10+ i PostgreSQL: „Unsupported Database”. Czego brakuje?', ['Nowszego Windowsa', 'Tabeli z historią', 'Pliku V0', 'Zależności flyway-database-postgresql'], 'Od wersji 10 obsługa wielu baz jest w osobnych bibliotekach.'),
    43: Q('A', 'Dwie osoby dodały V12 na różnych gałęziach. Co po połączeniu?', ['Flyway zgłosi powtórzony numer', 'Wykona obie w kolejności nazw', 'Wybierze nowszy plik', 'Połączy ich treść'], 'Druga osoba zmienia swój numer na V13. Test migracji w CI wykryje to przed wdrożeniem.'),
    44: Q('C', 'Zespół zamiast numerów używa dat: V2026.01.31.1200__opis.sql. Co zyskuje?', ['Szybsze migracje', 'Możliwość zmiany starych plików', 'Mniej konfliktów numerów między gałęziami', 'Automatyczne cofanie'], 'Zostaje problem kolejności: starsza data może dotrzeć później. Wtedy potrzebne jest outOfOrder.'),
    45: Q('B', 'Baza ma V4, a teraz dochodzi zapomniana V3. Co zrobi Flyway domyślnie?', ['Wykona ją po cichu', 'Odmówi, bo została pominięta', 'Cofnie V4', 'Zmieni jej numer na 5'], 'Na nowej bazie kolejność byłaby inna niż na starej. Najprościej nadać pliki nowy numer.'),
    46: Q('D', 'outOfOrder=true. Kiedy jest w miarę bezpieczne?', ['Zawsze, kolejność nie ma znaczenia', 'Gdy migracje zmieniają tę samą kolumnę', 'Tylko na produkcji', 'Gdy zmiany są od siebie niezależne'], 'Dwie tabele dodane przez dwie osoby nie przeszkadzają sobie. Flyway i tak wypisze ostrzeżenie.'),
    47: Q('A', 'Usunięto z repozytorium stary plik V1. Co się stanie na produkcji?', ['Start się zatrzyma: brakuje wykonanej migracji', 'Flyway usunie tabelę, którą utworzyła V1, razem z danymi', 'Nic, plik nie jest już potrzebny', 'Baza wróci do wersji 0'], 'Bez V1 nie da się też zbudować nowej bazy.'),
    48: Q('C', 'Po pięciu latach jest 900 migracji i testy startują wolno. Co zrobić?', ['Usunąć co drugą', 'Wyłączyć migracje w testach', 'Zebrać stare w jeden plik początkowy, a istniejące bazy oznaczyć', 'Skleić je w jeden plik pod nowym numerem i uruchomić na każdej bazie'], 'Flyway ma do tego migracje bazowe (B__). Można też raz przygotować obraz bazy dla testów.'),
    49: Q('B', 'clean() na produkcji. Co by zrobiło?', ['Usunęło stare logi', 'Usunęło wszystkie tabele i dane', 'Wyczyściło historię migracji', 'Uporządkowało indeksy'], 'Dlatego jest domyślnie wyłączone. Konto programu nie powinno mieć nawet prawa do DROP.'),
    50: Q('D', 'Cofanie zmian: undo we Flyway. Co warto wiedzieć?', ['Działa samo po każdym błędzie', 'Przywraca też usunięte dane', 'Jest w każdej wersji od początku', 'Nie ma go w wersji open source'], 'Usuniętej kolumny i tak nie odtworzy. Zwykle pisze się nową migrację w przód.'),
    51: Q('A', 'Wdrożono błędną migrację, która usunęła kolumnę z danymi. Co przywróci dane?', ['Kopia zapasowa', 'undo', 'repair', 'Nowa kolumna o tej samej nazwie'], 'Przed usuwaniem zrób kopię albo poczekaj kilka wdrożeń. Sprawdź też, czy kopię da się odtworzyć.'),
    52: Q('C', 'Czemu sprawdzać migrację na kopii prawdziwych danych?', ['Bo Flyway wymaga danych', 'Bo pusta baza jest wolniejsza', 'Bo NULL, powtórki i rozmiar tabel wychodzą dopiero tam', 'Bo tak łatwiej o ładny raport'], 'Migracja NOT NULL lub UNIQUE na pustej bazie zawsze się uda. Dane osobowe w kopii wcześniej zamaskuj.'),
    53: Q('B', 'Testy używają H2, produkcja PostgreSQL. Co może się nie zgadzać?', ['Nic, SQL jest wszędzie taki sam', 'Składnia, transakcje przy zmianach tabel i blokady', 'Tylko kolor komunikatów', 'Kolejność numerów migracji'], 'Uruchamiaj migracje na tej samej bazie, np. przez Testcontainers.'),
    54: Q('D', 'Gdzie dać dane potrzebne tylko w testach?', ['W V1 razem z tabelami', 'Na produkcji, ale z dopiskiem test', 'W kodzie kontrolera', 'W osobnym folderze, dodanym tylko w ustawieniach testów'], 'spring.flyway.locations może mieć kilka miejsc, inne dla każdego profilu.'),
    55: Q('A', 'Lista krajów potrzebna programowi do działania. Czy dać ją w migracji?', ['Tak, to dane słownikowe, takie same wszędzie', 'Nie, migracje nie mogą mieć INSERT', 'Tylko w testach', 'Tak, razem z prawdziwymi klientami'], 'Dane klientów nigdy nie powinny być w repozytorium, a stałe słowniki mogą.'),
    56: Q('C', 'Hasło administratora wpisane w V5__admin.sql. Co jest źle?', ['Hasło jest za krótkie, a baza wymaga dwunastu znaków', 'INSERT nie działa w migracji', 'Zostanie na zawsze w repozytorium i w każdej bazie', 'Flyway zaszyfruje je po swojemu'], 'Konto utwórz osobno, z hasłem podanym przy wdrożeniu. To hasło trzeba już zmienić.'),
    57: Q('B', 'Zmienna ${miasto} w pliku SQL nie ma podanej wartości. Co zrobi Flyway?', ['Wstawi pusty tekst', 'Zatrzyma się z błędem', 'Zostawi napis ${miasto}', 'Zapyta w konsoli'], 'Jeśli taki napis jest zwykłym tekstem w danych, wyłącz podstawianie: placeholderReplacement=false.'),
    58: Q('D', 'Kiedy migracja w Javie zamiast SQL?', ['Zawsze, bo jest szybsza', 'Gdy plik SQL ma ponad 10 linii albo więcej niż dwa polecenia', 'Gdy trzeba dodać kolumnę', 'Gdy trzeba przeliczyć dane kodem, np. rozebrać JSON'], 'Klasa nie powinna używać encji programu, bo te się zmienią, a migracja ma działać za rok tak samo.'),
    59: Q('A', 'Migracja w Javie nie ma sumy kontrolnej z treści. Co z tego?', ['Flyway nie zauważy, że zmieniono kod wykonanej klasy', 'Nie da się jej uruchomić', 'Wykona się przy każdym starcie programu, bo nie ma jej z czym porównać', 'Nie trafi do historii'], 'Możesz zwrócić własną wartość w getChecksum().'),
    60: Q('C', 'Czym Liquibase różni się od Flyway?', ['Nie używa bazy danych', 'Działa tylko z Oracle', 'Zmiany można opisać w XML, YAML lub SQL, z opisem cofania', 'Nie pamięta wykonanych zmian'], 'Oba rozwiązują ten sam problem. Ważne, żeby zespół używał jednego.'),
    61: Q('B', 'Kto powinien przeglądać migrację przed połączeniem gałęzi?', ['Nikt, bo Flyway sprawdzi blokady i dane przed wykonaniem', 'Inna osoba, jak zwykły kod, z pytaniem o blokady i dane', 'Tylko autor po wdrożeniu', 'Klient sklepu'], 'Błędu w kodzie łatwo się pozbyć. Usunięte dane nie wrócą same.'),
    62: Q('D', 'Ktoś dodał kolumnę ręcznie na produkcji. Czy validate to wykryje?', ['Tak, porównuje wszystkie tabele', 'Tak, ale tylko w nocy', 'Tak, bo zmieni się suma kontrolna', 'Nie, porównuje pliki z historią, a nie tabele'], 'Porównaj strukturę z czystą bazą zbudowaną z migracji. Najlepiej odebrać ludziom prawo do ręcznych zmian.'),
    63: Q('A', 'Pilna poprawka: indeks dodano ręcznie na produkcji. Co dalej?', ['Dodać migrację, która go tworzy, jeśli go nie ma', 'Zostawić, przecież działa', 'Usunąć historię migracji', 'Zmienić V1'], 'CREATE INDEX IF NOT EXISTS da ten sam wynik na każdej bazie.'),
    64: Q('C', 'IF NOT EXISTS w każdej migracji. Czy to dobry nawyk?', ['Tak, zawsze', 'Tak, bo przyspiesza start', 'Nie zawsze: ukryje, że tabela już jest i wygląda inaczej', 'Nie, bo baza tego nie zna'], 'Historia i tak pilnuje jednego wykonania. Błąd „już istnieje” bywa cenną wiadomością.'),
    65: Q('B', 'Konto bazy, którego używa sklep, a prawa do zmiany tabel. Jak najlepiej?', ['Jedno konto ze wszystkimi prawami, żeby niczego nie zabrakło', 'Osobne konto dla migracji, a program bez prawa do ALTER i DROP', 'Konto administratora bez hasła', 'Konto z prawem tylko do SELECT dla wszystkiego'], 'Włamanie przez program nie pozwoli wtedy usunąć tabel. spring.flyway.user przyjmie inne konto.'),
    66: Q('D', 'Kolumna INT z numerami zbliża się do 2 miliardów. Czemu zmiana na BIGINT jest trudna?', ['BIGINT nie może być kluczem', 'Java nie zna tak dużych liczb', 'Trzeba usunąć dane', 'PostgreSQL musi przepisać całą tabelę pod blokadą'], 'Robi się to jak zmianę nazwy: nowa kolumna, kopiowanie porcjami, przełączenie. Nowe tabele zakładaj od razu z BIGINT.'),
    67: Q('A', 'VARCHAR(50) → VARCHAR(100) w PostgreSQL. Jak droga jest zmiana?', ['Tania, zmienia się tylko opis kolumny', 'Bardzo droga, przepisuje tabelę', 'Niemożliwa', 'Wymaga usunięcia indeksów i danych'], 'W drugą stronę baza musi sprawdzić wszystkie wiersze.'),
    68: Q('C', 'W migracji potrzebna jest nowa obowiązkowa kolumna z wartością zależną od innych. Kolejność?', ['NOT NULL, potem UPDATE', 'UPDATE, potem ADD COLUMN', 'ADD COLUMN, UPDATE, potem NOT NULL', 'Tylko NOT NULL'], 'Jeśli stary program jeszcze wstawia wiersze bez tej kolumny, NOT NULL dodaj dopiero w następnym wdrożeniu.'),
    69: Q('B', 'Nowy NOT NULL i stary program, który nadal działa podczas wdrożenia. Co się zepsuje?', ['Odczyt towarów', 'Dodawanie nowych wierszy przez stary program', 'Migracje na laptopie', 'Kopie zapasowe'], 'Stary INSERT nie podaje kolumny. Pomaga DEFAULT albo odłożenie NOT NULL.'),
    70: Q('D', 'Test w CI: co najmniej?', ['Sprawdzić wielkość liter w plikach', 'Policzyć pliki SQL i sprawdzić, czy numery idą po kolei bez przerw', 'Uruchomić migracje tylko raz w roku', 'Wykonać wszystkie na pustej bazie i uruchomić program z validate'], 'Drugi, cenniejszy test: baza w wersji z produkcji plus nowe pliki.'),
    71: Q('A', 'Migracja działa lokalnie, a w CI: „permission denied for schema”. Co to?', ['Konto w CI ma mniejsze prawa', 'Zły numer wersji', 'Za długa nazwa pliku', 'Brak tabeli historii w repozytorium'], 'Lokalnie często pracujesz na koncie administratora. Testuj z prawami jak na produkcji.'),
    72: Q('C', 'Czemu w pliku V10 nie warto pisać SELECT * INTO nowa FROM stara jako kopii i zapomnieć o niej?', ['SELECT nie działa w migracjach', 'Kopia będzie pusta', 'Zostaną niepilnowane dane, często osobowe', 'Flyway usunie ją przy starcie'], 'Kopia nie ma indeksów, uprawnień ani terminu usunięcia. Dodaj od razu migrację, która ją sprzątnie.'),
    73: Q('B', 'info() pokazuje stan PENDING przy V8. Co to znaczy?', ['V8 się nie udała', 'V8 czeka na wykonanie', 'V8 trwa właśnie teraz', 'V8 jest zbędna'], 'Nieudana miałaby stan FAILED, a zbyt nowa względem target: ABOVE_TARGET.'),
    74: Q('D', 'Kod wrócił do starej wersji po błędzie, a baza ma już V9. Stare pliki kończą się na V8. Co powie Flyway?', ['Usunie V9 z bazy', 'Zmieni numer bazy na 8', 'Zawsze odmówi startu', 'Domyślnie tylko ostrzeże, że baza ma nowszą wersję'], 'Stary program ruszy, jeśli V9 była z nim zgodna. To kolejny powód, by najpierw tylko dodawać.'),
    75: Q('A', 'Blue-green: dwie wersje programu i jedna baza. Jaka zasada dla migracji?', ['Zgodna z obiema wersjami', 'Zgodna tylko z nową', 'Bez migracji przez rok', 'Osobna baza dla każdej prośby'], 'Przełączenie z powrotem ma działać bez zmiany bazy.'),
    76: Q('C', 'Ile zmian bezpiecznie połączyć: usunięcie kolumny i nowy kod w jednym wdrożeniu?', ['Tak, jeśli kolumna jest mała', 'Tak, bo Flyway działa szybko', 'Lepiej nie: usunięcie w następnym', 'Tylko w piątek po południu'], 'Między migracją a wymianą kopii programu mija czas, w którym stary kod trafia na brak kolumny.'),
    77: Q('B', 'Migracja używa NOW() do wypełnienia daty utworzenia starych zamówień. Co jest nie tak?', ['NOW() nie działa w UPDATE', 'Wymyśla dane: wszystkie będą „z dzisiaj”', 'Data będzie w złej strefie zawsze', 'Kolumna musi być tekstem'], 'Lepiej zostawić NULL albo wziąć datę z innego źródła i opisać, skąd jest.'),
    78: Q('D', 'Dlaczego migracja nie powinna wołać klas serwisu, np. PriceService?', ['Bo wywołanie klasy jest wolniejsze od zwykłego polecenia SQL i blokuje tabelę', 'Bo Flyway nie widzi klas', 'Bo serwis nie zna SQL', 'Bo klasa się zmieni i ta sama migracja da inny wynik na nowej bazie'], 'Migracja ma być zamrożona. Skopiuj do niej tyle logiki, ile potrzeba.'),
    79: Q('A', 'Gdzie w logu szukać powodu nieudanej migracji?', ['SQLState, plik i numer linii w FlywayMigrateException', 'W tabeli towary', 'W historii przeglądarki', 'W pliku pom.xml'], 'Flyway podaje dokładne miejsce i komunikat bazy. Zacznij od pierwszego błędu, a nie od ostatniego.'),
    80: Q('C', 'Kopia bazy przed migracją: co jeszcze sprawdzić?', ['Czy plik ma ładną nazwę', 'Czy kopia jest większa od bazy', 'Czy da się ją odtworzyć i ile to trwa', 'Czy jest w tym samym katalogu'], 'Kopia, której nikt nie odtworzył, to tylko nadzieja.'),
    81: Q('B', 'Czy Flyway rozumie średniki i wie, gdzie kończy się polecenie z ciałem funkcji w $$?', ['Nie, funkcje są zakazane', 'Tak, zna zapis danej bazy', 'Tylko jeśli usuniesz średniki', 'Tylko w pliku Java'], 'Zwykłe dzielenie po średniku zepsułoby funkcję. Dlatego własne „mini Flyway” szybko się komplikuje.'),
    82: Q('D', 'Zmieniono tylko końce wierszy w starym pliku (Windows → Linux). Co z sumą kontrolną?', ['Zmieni się i start się zatrzyma', 'Flyway usunie plik', 'Trzeba zawsze robić repair', 'Bez zmian: Flyway liczy ją wierszami'], 'Sprawdziliśmy na wersji 11. Dodatkowa spacja w środku wiersza już zmienia sumę.'),
    83: Q('A', 'Pusty wynik „No migrations found” i brak tabel. Co sprawdzić?', ['Czy folder zgadza się z locations', 'Czy baza ma hasło', 'Czy tabela historii ma indeks', 'Czy jest plik README'], 'To tylko ostrzeżenie. failOnMissingLocations zamieni brak folderu w błąd.'),
    84: Q('C', 'IntelliJ pokazał folder „db.migration”, utworzony jako jeden. Czemu Flyway nic nie znalazł?', ['Kropka usuwa pliki', 'Folder jest tylko do odczytu', 'Szuka folderu db, a w nim migration', 'Nazwa musi być po polsku'], 'Częsta pomyłka: to dwa zagnieżdżone foldery, db/migration.'),
    85: Q('B', 'Migracja dodaje wartość do typu ENUM w PostgreSQL i od razu jej używa. Co się może stać?', ['Nic, zawsze działa', 'Błąd: nowej wartości nie wolno użyć w tej samej transakcji', 'Stare wartości typu znikną z tabeli zaraz po dodaniu nowej', 'Tabela zmieni nazwę'], 'Podziel na dwa pliki. Usunięcie wartości z typu ENUM jest jeszcze trudniejsze, więc bywa wygodniejszy tekst z CHECK.'),
    86: Q('D', 'Wielu klientów, każdy z własnym schematem w bazie. Jak uruchamiać migracje?', ['Tylko dla pierwszego', 'Ręcznie, po telefonie od klienta', 'Jednym plikiem z tysiącem tabel', 'W pętli po schematach, każdy z własną historią'], 'Zaplanuj, co robić, gdy zawiedzie u jednego z nich. Pozostali powinni działać dalej.'),
    87: Q('A', 'Czas wykonania w historii: execution_time. Do czego się przyda?', ['Do oszacowania, ile potrwa na produkcji', 'Do sortowania klientów', 'Do obliczania sumy kontrolnej', 'Do niczego'], 'Mierz na bazie o podobnym rozmiarze. Pusta baza zawsze pokaże milisekundy.'),
    88: Q('C', 'Czy nazwa opisu ma znaczenie: V15__zmiany.sql?', ['Nie, nikt tego nie czyta', 'Tak, Flyway wykonuje opis jako dodatkowe polecenie SQL', 'Dla ludzi tak: V15__dodaj_nip_do_faktur.sql od razu mówi, co robi', 'Tak, musi mieć 10 znaków'], 'Opis trafia do historii w bazie i pomaga przy awarii.'),
    89: Q('B', 'Zmiana nazwy samego opisu w wykonanym pliku: V3__a.sql → V3__b.sql. Skutek?', ['Nic, liczy się tylko numer', 'Błąd zgodności opisu z historią', 'Migracja wykona się drugi raz', 'Numer zmieni się na 4'], 'validate porównuje też opis i rodzaj. Wykonany plik zostaw bez żadnych zmian.'),
    90: Q('D', 'Rekrutacja: „jak zmienisz typ kolumny w tabeli z 200 mln wierszy bez przestoju?”', ['ALTER TYPE w godzinach szczytu, bo wtedy baza ma najwięcej pamięci', 'Usunę tabelę i wczytam ją z kopii', 'Wyłączę sklep na weekend', 'Nowa kolumna, zapis do obu, kopiowanie porcjami, przełączenie, usunięcie'], 'Dodaj, że każdy krok to osobne wdrożenie i że sprawdzisz zgodność obu kolumn.'),
    91: Q('A', 'Wyzwalacz (trigger) kopiujący starą kolumnę do nowej podczas przejścia. Kiedy pomaga?', ['Gdy do tabeli pisze wiele programów', 'Gdy tabela jest pusta', 'Zawsze i na stałe', 'Gdy nie ma migracji'], 'Nie trzeba wtedy zmieniać wszystkich naraz. Usuń go na końcu.'),
    92: Q('C', 'Po co sprawdzić MAX(LENGTH(nazwa)) przed migracją?', ['Żeby wybrać kolor kolumny', 'Żeby policzyć wiersze', 'Żeby wiedzieć, czy dane zmieszczą się po skróceniu', 'Żeby przyspieszyć ALTER'], 'Takie pytania zadaj produkcyjnej bazie (tylko odczyt), zanim napiszesz plik.'),
    93: Q('B', 'Dwa programy używają tej samej bazy. Kto trzyma migracje?', ['Oba, każdy swoje kopie', 'Jeden właściciel albo osobne repozytorium', 'Nikt', 'Ten, który startuje później'], 'Dwie historie do tych samych tabel skończą się konfliktem. Najlepiej, gdy każdy program ma własne tabele.'),
    94: Q('D', 'Spring Boot 4 i Flyway: którą zależność dodać?', ['Sam sterownik JDBC', 'spring-boot-starter-web', 'Wystarczy folder z plikami', 'spring-boot-starter-flyway'], 'W Boot 4 sama biblioteka flyway-core nie włącza automatycznej konfiguracji. Do PostgreSQL dodaj też flyway-database-postgresql.'),
    95: Q('A', 'spring.flyway.enabled=false na produkcji, a nowy kod wymaga kolumny. Co zobaczysz?', ['Błąd przy starcie z validate albo przy pierwszym zapytaniu', 'Kolumna powstanie sama, bo Hibernate w trybie validate ją doda', 'Program użyje H2', 'Nic, SQL pominie brak'], 'validate jest lepsze: błąd pojawi się od razu, a nie u klienta.'),
    96: Q('C', 'Zadanie wypełniające dane porcjami przerwano w połowie. Co pozwala je wznowić?', ['Uruchomienie Flyway z clean', 'Zmiana numeru wersji', 'Warunek „tylko niewypełnione”', 'Ręczne odliczanie wierszy'], 'Każda porcja jest zatwierdzona, a następne uruchomienie bierze resztę.'),
    97: Q('B', 'DROP TABLE stare_logi (300 GB) w migracji. Na co uważać?', ['Trwa kilka dni', 'Krótka, ale pełna blokada i brak powrotu bez kopii', 'Usunie też inne tabele', 'PostgreSQL tego nie potrafi'], 'Najpierw zmień nazwę i poczekaj tydzień: jeśli ktoś jej używał, odezwie się błąd.'),
    98: Q('D', 'Lista kontrolna migracji. Co na niej jest?', ['Liczba autorów i kolor diagramu', 'Tylko poprawna nazwa pliku', 'Czy da się ją wykonać dwa razy dziennie i czy ma ładny opis', 'Blokady, stare dane, zgodność ze starym kodem, czas, droga powrotu'], 'Pięć pytań na pięć minut, a oszczędza nocne telefony.'),
    99: Q('A', 'Która para jest dobrze dobrana?', ['Widok: plik R; nowa kolumna: plik V', 'Widok: ręcznie; nowa kolumna: plik R', 'Obie zmiany: edycja V1', 'Nowa kolumna: clean i migrate'], 'Widok można wymienić w całości. Kolumnę z danymi trzeba zmieniać krok po kroku.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Stare migracje poprawiaj, żeby zawsze pokazywały najnowszy wygląd tabel', 'Na produkcji najbezpieczniej zmieniać tabele ręcznie, z pomocą kolegi', 'Każda zmiana to nowy, niezmienny plik, a stary program ma z nią działać', 'Flyway zabezpiecza dane, więc kopie zapasowe nie są już potrzebne'], 'Numery dają taki sam wynik wszędzie, a zgodność wstecz daje wdrożenie bez przestoju.'),
  },
  grafiki: [
    { plik: 'q-suma', pytania: [14, 15, 17, 82], svg: ['tabele', { title: 'Zmieniono wykonany plik V1',
      alt: 'Historia pamięta sumę 865098797, plik po zmianie ma 250639773, więc start się zatrzymuje. Repair zmienia sumę w historii, ale kolumna nadal ma 20 znaków.',
      tables: [{ name: 'nazwa VARCHAR(20) → VARCHAR(30)', cols: ['chwila', 'plik', 'historia', 'tabela'], rows: [['na początku', '865098797', '865098797', '20'], ['po zmianie pliku', '250639773', '865098797', '20'], ['po repair', '250639773', '250639773', 'nadal 20!']], cell: { '1,1': 'no', '1,2': 'no', '2,1': 'ok', '2,2': 'ok', '2,3': 'no' } }], note: 'Dobra droga: stary plik bez zmian i nowy V3.' }] },
    { plik: 'q-polowa', pytania: [5, 23, 24, 25], svg: ['tabele', { title: 'Drugie polecenie migracji zawiodło',
      alt: 'W PostgreSQL cofają się oba polecenia i wystarczy poprawić plik. W H2 i MySQL tabela z pierwszego polecenia zostaje i trzeba posprzątać oraz wykonać repair.',
      tables: [{ name: 'CREATE TABLE …; INSERT … (błąd)', cols: ['pytanie', 'PostgreSQL', 'H2, MySQL'], rows: [['tabela po błędzie', 'nie ma', 'została'], ['wpis w historii', 'brak', 'FAILED'], ['co zrobić', 'popraw plik', 'posprzątaj, popraw, repair']], cell: { '0,1': 'ok', '1,1': 'ok', '0,2': 'no', '1,2': 'no' } }], note: 'Jedna zmiana na plik ułatwia sprzątanie.' }] },
    { plik: 'q-notnull', pytania: [3, 4, 68, 69], svg: ['tabele', { title: 'Nowa obowiązkowa kolumna',
      alt: 'Od razu NOT NULL daje błąd w tabeli z danymi. Z wartością domyślną działa. Gdy wartość trzeba policzyć, dodaj kolumnę, wypełnij ją i dopiero potem ustaw NOT NULL.',
      tables: [{ name: 'tabela ma już wiersze', cols: ['sposób', 'wynik', 'kiedy'], rows: [['ADD … NOT NULL', 'błąd', 'tylko pusta tabela'], ['ADD … DEFAULT x NOT NULL', 'działa', 'jedna stała wartość'], ['ADD, UPDATE, SET NOT NULL', 'działa', 'wartość trzeba policzyć']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok' } }], note: 'Stary program nie zna tej kolumny. Pomyśl o jego INSERT.' }] },
    { plik: 'q-kolejnosc', pytania: [43, 44, 45, 46], svg: ['tabele', { title: 'Spóźniona migracja V3',
      alt: 'Baza ma już V4, a V3 dochodzi później. Domyślnie Flyway odmawia. Zmiana numeru na V5 działa wszędzie. outOfOrder wykona V3 po V4.',
      tables: [{ name: 'baza ma V1, V2, V4', cols: ['co zrobisz', 'wynik', 'uwaga'], rows: [['nic', 'odmowa', 'stan IGNORED'], ['zmienisz numer na V5', 'wykonana', 'najprościej'], ['outOfOrder=true', 'wykonana po V4', 'inna kolejność niż na nowej bazie']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'host' } }], note: 'Numer zmienisz tylko, gdy nikt jeszcze nie wykonał V3.' }] },
    { plik: 'q-blokada', pytania: [33, 34, 37, 38], svg: ['tabele', { title: 'Duża tabela, działający sklep (PostgreSQL)',
      alt: 'Zwykły indeks blokuje zapisy, CONCURRENTLY nie. Wielki UPDATE rozbij na porcje. Klucz obcy dodaj z NOT VALID i sprawdź później.',
      tables: [{ name: 'zmiana', cols: ['chcesz', 'groźnie', 'spokojnie'], rows: [['indeks', 'CREATE INDEX', '… CONCURRENTLY'], ['wypełnić kolumnę', 'jeden wielki UPDATE', 'porcje po kilka tysięcy'], ['klucz obcy', 'ADD CONSTRAINT', 'NOT VALID, potem VALIDATE'], ['ALTER TABLE', 'czeka bez końca', 'lock_timeout i ponowienie']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok' } }], note: 'Na pustej bazie testowej różnicy nie widać.' }] },
  ],
};
