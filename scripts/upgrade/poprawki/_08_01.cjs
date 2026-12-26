// 08/01 wstep do baz danych: po co baza, pierwsze zapytania, polaczenie, trwalosc
const { P, A, tab, S, B, Q, DB, PR, T } = require('./_08_wspolne.cjs');
const BUTY = `CREATE TABLE buty (id INT PRIMARY KEY, nazwa VARCHAR(40), cena INT);
INSERT INTO buty VALUES (1, 'kalosze', 80), (2, 'kapcie', 30), (3, 'sandały', 120);`;
const buty = tab('buty', 'nazwa VARCHAR(40), cena INT', [['kalosze', 80], ['kapcie', 30], ['sandaly', 120]]);
const klienci = tab('klienci', 'id INT PRIMARY KEY, imie VARCHAR(40), miasto VARCHAR(40)', [[1, 'Ala', 'Radom'], [2, 'Olek', 'Kielce'], [3, 'Ewa', 'Radom']]);
const jedna = `static String one(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        return rows.next() ? rows.getString(1) : "brak";
    }
}

static void run(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute(sql);
    }
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ten rozdział', tekst: 'Zamykasz program i lista zakupów znika, bo była tylko w pamięci. Baza danych zapisuje dane na dysku i odpowiada na pytania, na przykład „które buty kosztują mniej niż 100 zł?”. Pytania zadajesz w języku SQL. W tym rozdziale nauczysz się go od zera.' },
    { naglowek: 'Czym jest baza danych', tekst: 'Baza danych to uporządkowane dane i program, który ich pilnuje. Szuka, zapisuje, nie wpuszcza bzdur i godzi wiele osób naraz. Ten program nazywa się DBMS, na przykład PostgreSQL. Na co dzień mówi się po prostu „baza”.' },
    { naglowek: 'Baza danych jako profesjonalny magazyn zamiast szuflady z papierami', nowyNaglowek: 'Magazyn z magazynierem', tekst: 'Plik jest jak szuflada z kartkami: działa, dopóki kartek jest mało i zagląda jedna osoba. Baza to magazyn z magazynierem. Mówisz: „daj buty tańsze niż 100 zł”, a nie „idź do trzeciej półki”. Magazynier sam wybiera drogę i pilnuje, żeby dwie osoby nie zabrały tej samej pary.' },
    { naglowek: 'Relacyjna vs nierelacyjna baza danych', nowyNaglowek: 'Tabela i pytanie', tekst: 'W bazie relacyjnej dane leżą w tabelach. Kolumna to rodzaj informacji, a wiersz to jedna rzecz. Wynik zapytania też jest tabelą:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'SELECT nazwa, cena FROM buty WHERE cena < 100',
      alt: 'Tabela buty ma trzy wiersze: kalosze 80, kapcie 30, sandały 120. Zapytanie zwraca dwa tańsze: kalosze i kapcie.',
      tables: [{ name: 'buty', cols: ['id', 'nazwa', 'cena'], rows: [[1, 'kalosze', 80], [2, 'kapcie', 30], [3, 'sandały', 120]], mark: { 0: 'ok', 1: 'ok' } }, { name: 'wynik', cols: ['nazwa', 'cena'], rows: [['kalosze', 80], ['kapcie', 30]], tone: 'ok' }], arrow: 'cena < 100', note: 'Mówisz, co chcesz dostać. Jak to znaleźć, wymyśla baza.' }] } },
    { naglowek: 'H2 — baza działająca w tej samej JVM', nowyNaglowek: 'Praktyka: pierwsza baza', tekst: 'H2 to mała baza dla Javy. Nic nie instalujesz, wystarczy biblioteka:', kod: `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:sklep");
     Statement statement = connection.createStatement()) {

    statement.execute("CREATE TABLE buty (id INT PRIMARY KEY, nazwa VARCHAR(40), cena INT)");
    statement.execute("INSERT INTO buty VALUES (1, 'kalosze', 80), (2, 'sandały', 120)");

    try (ResultSet rows = statement.executeQuery("SELECT nazwa, cena FROM buty WHERE cena < 100")) {
        while (rows.next()) {                                                  // kolejny wiersz wyniku
            System.out.println(rows.getString("nazwa") + " " + rows.getInt("cena"));
        }
    }
}
// kalosze 80` },
    { naglowek: 'Anatomia URL połączenia H2', nowyNaglowek: 'Praktyka: adres bazy', tekst: 'Adres mówi, jaka to baza i gdzie jest:', kod: `jdbc:h2:mem:sklep                              // w pamięci, znika po zamknięciu ostatniego połączenia
jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1            // w pamięci, znika dopiero z programem
jdbc:h2:file:./dane/sklep                      // w pliku, przetrwa restart
jdbc:postgresql://baza.sklep.pl:5432/sklep     // osobny serwer: adres, port, nazwa bazy

// Hasła nie wpisuj w kodzie. Weź je z ustawień:
DriverManager.getConnection(url, "sklep_app", System.getenv("DB_PASSWORD"));` },
    { naglowek: 'Jak aplikacja Java komunikuje się z bazą danych', nowyNaglowek: 'Droga jednego pytania', tekst: 'Baza zwykle działa na innym komputerze niż aplikacja:', grafika: { plik: 'narzedzie', svg: ['osCzasu', { title: 'Kto co robi?',
      alt: 'Aplikacja łączy się z bazą, wysyła SQL, baza szuka i odsyła wiersze, aplikacja je pokazuje.',
      actors: ['aplikacja', 'baza'], steps: [{ who: 0, text: 'łączy się', tone: 'net' }, { who: 1, text: 'hasło OK', tone: 'vio' }, { who: 0, text: 'wysyła SQL', tone: 'net' }, { who: 1, text: 'szuka', tone: 'vio' }, { who: 1, text: 'oddaje wynik', tone: 'ok' }], note: 'Każde pytanie to podróż przez sieć. Sto małych pytań trwa dłużej niż jedno dobre.' }] } },
    { naglowek: 'DBMS — system zarządzania bazą danych', nowyNaglowek: 'Ściąga', tekst: 'Pierwsze polecenia i słowa:', kod: `CREATE TABLE buty (id INT, nazwa VARCHAR(40));   -- nowa tabela
INSERT INTO buty VALUES (1, 'kalosze');          -- nowy wiersz
SELECT nazwa FROM buty WHERE id = 1;             -- pytanie
UPDATE buty SET nazwa = 'klapki' WHERE id = 1;   -- zmiana
DELETE FROM buty WHERE id = 1;                   -- usunięcie

'tekst'        pojedynczy cudzysłów
"Nazwa"        podwójny jest dla nazw tabel i kolumn
-- uwaga       komentarz

DBMS           program bazy: PostgreSQL, MySQL, Oracle, SQL Server, H2, SQLite
NoSQL          inne modele: dokumenty (MongoDB), klucz i wartość (Redis), grafy (Neo4j)
schemat        opis tabel i kolumn` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Sklep, bank, dziennik szkolny, gra z rankingiem.\n- Telefon: większość aplikacji trzyma dane w SQLite.\n- W pracy: DBeaver lub zakładka Database w IntelliJ do zaglądania w dane.\n- Spring i Hibernate piszą SQL za Ciebie. Gdy coś działa wolno, i tak musisz go przeczytać.' },
    { naglowek: 'Pułapka: mylenie H2 in-memory z typowym scenariuszem produkcyjnym', nowyNaglowek: 'Pułapki', tekst: '- Baza `mem` znika razem z programem. Dobra do nauki i testów, zła na dane klientów.\n- `UPDATE` bez `WHERE` zmienia wszystkie wiersze.\n- Tekst w podwójnym cudzysłowie to dla bazy nazwa kolumny.\n- Bez `ORDER BY` kolejność wierszy jest przypadkowa.\n- H2 i PostgreSQL różnią się szczegółami. Ważne testy rób na tej bazie, której używa klient.\n- Kopia zapasowa, której nikt nie próbował odtworzyć, nie jest kopią.' },
    { naglowek: 'Założenie, że H2 in-memory zachowa dane na produkcji', nowyNaglowek: 'Źle: cała tabela w pamięci programu', tekst: 'Baza na chwilę, hasło w kodzie i filtrowanie w Javie:', kod: `Connection connection = DriverManager.getConnection("jdbc:h2:mem:zamowienia", "sa", "sa");   // zniknie po restarcie
ResultSet rows = connection.createStatement().executeQuery("SELECT * FROM zamowienia");        // milion wierszy przez sieć
while (rows.next()) {
    if (rows.getString("miasto").equals("Radom")) {                                           // baza zrobi to szybciej
        System.out.println(rows.getInt("id"));
    }
}                                                                                             // nikt nie zamknął połączenia` },
    { naglowek: 'Naprawa: trwała baza danych dla produkcji', nowyNaglowek: 'Dobrze: pytaj o to, czego potrzebujesz', tekst: 'Trwała baza, hasło z ustawień i filtr w SQL:', kod: `String url = System.getenv("DB_URL");                       // jdbc:postgresql://baza:5432/sklep
try (Connection connection = DriverManager.getConnection(url, System.getenv("DB_USER"), System.getenv("DB_PASSWORD"));
     PreparedStatement query = connection.prepareStatement("SELECT id FROM zamowienia WHERE miasto = ? ORDER BY id")) {
    query.setString(1, "Radom");                             // wartość osobno, nigdy przez sklejanie tekstu
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) {
            System.out.println(rows.getInt("id"));
        }
    }
}                                                            // wszystko zamknie się samo` },
    { naglowek: 'Kiedy relacyjna, a kiedy nierelacyjna baza danych', nowyNaglowek: 'Tabele, dokumenty czy plik?', tekst: '- Klienci, zamówienia, pieniądze: baza relacyjna. To dobry wybór na start.\n- Dane, które można stracić, na przykład wynik na 5 minut: Redis.\n- Dokumenty o bardzo różnej budowie: MongoDB albo kolumna JSON w PostgreSQL.\n- Kilka ustawień jednego programu: zwykły plik.' },
    { naglowek: 'Podsumowanie', tekst: 'Baza trwale przechowuje dane w tabelach i odpowiada na pytania w SQL. Aplikacja łączy się z nią, wysyła pytanie i dostaje wiersze. Mówisz, co chcesz, a baza wybiera sposób. H2 w pamięci służy do nauki i testów.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz tabelę książek, dodaj dwie i wypisz wszystkie. Potem wypisz sam tytuł książki numer 2.', hint: 'CREATE TABLE, INSERT INTO, SELECT. Wiersze czytasz pętlą while (rows.next()).', solution: A('', `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:biblioteka"); Statement statement = connection.createStatement()) {
    statement.execute("CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(100), autor VARCHAR(100))");
    statement.execute("INSERT INTO ksiazki VALUES (1, 'Pan Tadeusz', 'Adam Mickiewicz'), (2, 'Lalka', 'Bolesław Prus')");
    try (ResultSet rows = statement.executeQuery("SELECT id, tytul, autor FROM ksiazki ORDER BY id")) {
        while (rows.next()) System.out.println(rows.getInt("id") + ". " + rows.getString("tytul") + ", " + rows.getString("autor"));
    }
    try (ResultSet rows = statement.executeQuery("SELECT tytul FROM ksiazki WHERE id = 2")) {
        if (rows.next()) System.out.println("numer 2: " + rows.getString("tytul")); // Lalka
    }
}`) },
    2: { prompt: 'Użyj bazy jak kalkulatora: 2 + 3, 7 / 2, 7 / 2.0 i połączenie dwóch tekstów. Co Cię zaskoczyło?', hint: 'SELECT działa też bez tabeli. Teksty łączy ||.', solution: P('', `db.show("SELECT 2 + 3 AS suma, 7 / 2 AS calkowite, 7 / 2.0 AS z_ulamkiem, 'buty' || ' ' || 'zimowe' AS napis");
// 5 | 3 | 3.5… | buty zimowe
// Dwie liczby całkowite dają całkowity wynik, tak jak w Javie.`) },
    3: { prompt: 'Dodaj pięć filmów. Policz je w bazie, a nie w Javie, i wypisz trzy pierwsze według tytułu.', hint: 'SELECT COUNT(*) oraz ORDER BY tytul LIMIT 3.', solution: P(`CREATE TABLE filmy (id INT PRIMARY KEY, tytul VARCHAR(100));
INSERT INTO filmy VALUES (1, 'Shrek'), (2, 'Potop'), (3, 'Alien'), (4, 'Miś'), (5, 'Rejs');`, `db.show("SELECT COUNT(*) AS ile FROM filmy");
db.show("SELECT tytul FROM filmy ORDER BY tytul LIMIT 3"); // Alien, Miś, Potop`) },
    4: { prompt: 'Znajdź buty tańsze niż 100 zł dwa razy: czytając linie pliku i pytając bazę. Dodaj warunek na rozmiar i porównaj ilość zmian.', hint: 'Plik zasymuluj tekstem z liniami „nazwa;cena;rozmiar”.', solution: A(DB, `String file = """
        kalosze;80;39
        kapcie;30;38
        sandaly;120;39
        """;
List<String> found = new ArrayList<>();
for (String line : file.lines().toList()) {
    String[] cells = line.split(";"); // trzeba pamiętać, która kolumna jest która
    if (Integer.parseInt(cells[1]) < 100 && Integer.parseInt(cells[2]) == 39) found.add(cells[0]);
}
System.out.println("plik: " + found); // [kalosze]
try (Db db = new Db()) {
    db.run("CREATE TABLE buty (nazwa VARCHAR(40), cena INT, rozmiar INT); INSERT INTO buty VALUES ('kalosze', 80, 39), ('kapcie', 30, 38), ('sandaly', 120, 39)");
    db.show("SELECT nazwa FROM buty WHERE cena < 100 AND rozmiar = 39"); // kalosze
}
// Nowy warunek w SQL to kilka słów. Zmiana kolejności kolumn niczego nie psuje.`) },
    5: { prompt: 'Sprawdź, kiedy znika baza w pamięci: zamknij połączenie i otwórz je znowu, bez DB_CLOSE_DELAY=-1 i z tą opcją.', hint: 'Druga próba SELECT rzuci SQLException, gdy tabeli już nie ma.', solution: A(jedna, `for (String option : List.of("", ";DB_CLOSE_DELAY=-1")) {
    String url = "jdbc:h2:mem:notatki" + option;
    try (Connection first = DriverManager.getConnection(url)) {
        run(first, "CREATE TABLE notatki (tekst VARCHAR(50)); INSERT INTO notatki VALUES ('kup mleko')");
    }
    try (Connection second = DriverManager.getConnection(url)) {
        System.out.println(url + " => " + one(second, "SELECT tekst FROM notatki"));
    } catch (SQLException e) {
        System.out.println(url + " => tabela zniknęła");
    }
}
// bez opcji: tabela zniknęła; z opcją: kup mleko (do końca programu)`) },
    6: { prompt: 'Zapisz bazę w pliku, zamknij ją i otwórz ponownie. Pokaż, że dane zostały, i wypisz, jaki plik powstał.', hint: 'jdbc:h2:file:ŚCIEŻKA. Folder weź z Files.createTempDirectory().', solution: A(jedna, `Path folder = Files.createTempDirectory("baza");
String url = "jdbc:h2:file:" + folder.resolve("sklep").toAbsolutePath();
try (Connection first = DriverManager.getConnection(url)) {
    run(first, "CREATE TABLE buty (nazwa VARCHAR(40)); INSERT INTO buty VALUES ('kalosze')");
}
try (Connection second = DriverManager.getConnection(url)) { // jak po restarcie programu
    System.out.println("po ponownym otwarciu: " + one(second, "SELECT nazwa FROM buty")); // kalosze
}
try (Stream<Path> files = Files.list(folder)) {
    for (Path file : files.toList()) {
        System.out.println(file.getFileName()); // sklep.mv.db
        Files.delete(file);
    }
}
Files.delete(folder);
// Pliku bazy nie edytuj ręcznie i nie kopiuj w trakcie pracy.`) },
    7: { prompt: 'Rozłóż adresy baz na części: rodzaj, komputer, port i nazwę. Obsłuż H2 w pamięci i PostgreSQL bez podanego portu.', hint: 'Utnij „jdbc:” i użyj URI.create() dla adresów z //. Domyślny port PostgreSQL to 5432.', solution: A(`static String describe(String url) {
    String rest = url.substring("jdbc:".length());
    if (rest.startsWith("h2:mem:")) return "H2 w pamięci, nazwa " + rest.substring("h2:mem:".length()).split(";")[0];
    java.net.URI address = java.net.URI.create(rest);
    int port = address.getPort() == -1 ? 5432 : address.getPort();
    return address.getScheme() + ", komputer " + address.getHost() + ", port " + port + ", baza " + address.getPath().substring(1);
}

`, `for (String url : List.of("jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1", "jdbc:postgresql://baza.sklep.pl:6432/zamowienia", "jdbc:postgresql://localhost/sklep")) System.out.println(describe(url));
// H2 w pamięci, nazwa sklep
// postgresql, komputer baza.sklep.pl, port 6432, baza zamowienia
// postgresql, komputer localhost, port 5432, baza sklep`, '') },
    8: { prompt: 'Wypisz klientów z Radomia i policz, ilu jest z każdego miasta.', hint: 'WHERE miasto = \'Radom\' oraz GROUP BY miasto.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40), miasto VARCHAR(40));
INSERT INTO klienci VALUES (1, 'Ala', 'Radom'), (2, 'Olek', 'Kielce'), (3, 'Ewa', 'Radom'), (4, 'Jan', 'Lublin');`, `db.show("SELECT imie FROM klienci WHERE miasto = 'Radom' ORDER BY imie");              // Ala, Ewa
db.show("SELECT miasto, COUNT(*) AS ilu FROM klienci GROUP BY miasto ORDER BY miasto"); // Kielce 1, Lublin 1, Radom 2
// 'radom' małą literą nie znajdzie nikogo.`) },
    9: { prompt: 'Dodaj w bazie najniższą i najwyższą cenę (0.10 i 0.20) jako DECIMAL i jako DOUBLE. Która kolumna nadaje się na pieniądze?', hint: 'DECIMAL(10,2) liczy dokładnie. Liczby wpisuj bez cudzysłowu.', solution: P(`CREATE TABLE ceny (dokladna DECIMAL(10,2), przyblizona DOUBLE PRECISION);
INSERT INTO ceny VALUES (0.10, 0.10), (0.20, 0.20);`, `db.show("SELECT MIN(dokladna) + MAX(dokladna) AS dokladna, MIN(przyblizona) + MAX(przyblizona) AS przyblizona FROM ceny");
db.show("SELECT MIN(przyblizona) + MAX(przyblizona) = 0.3 AS rowne FROM ceny"); // false
// 0.30 i 0.30000000000000004. Pieniądze trzymaj w DECIMAL.`) },
    10: { prompt: 'Zrób trzy błędy: literówka w SELECT, zła nazwa tabeli, zła nazwa kolumny. Odróżnij je po kodzie, a nie po treści.', hint: 'e.getSQLState() działa tak samo w każdym języku systemu.', solution: P(BUTY, `Map<String, String> mistakes = new LinkedHashMap<>();
mistakes.put("literówka", "SELEKT * FROM buty");
mistakes.put("tabela", "SELECT * FROM but");
mistakes.put("kolumna", "SELECT kolor FROM buty");
mistakes.put("dobrze", "SELECT nazwa FROM buty");
mistakes.forEach((name, sql) -> System.out.println(name + ": " + db.attempt(sql)));
// 42001 błąd składni, 42S02 brak tabeli, 42S22 brak kolumny, dobrze: przyjęte
// PostgreSQL ma inne kody: 42601, 42P01, 42703. Pierwsze cyfry 42 znaczą „złe polecenie”.`) },
    11: { prompt: 'Otwórz dwa połączenia do tej samej bazy, jak dwie aplikacje. Pierwsze dodaje wiersz, drugie go czyta.', hint: 'Ta sama nazwa po jdbc:h2:mem: oznacza tę samą bazę.', solution: A(jedna, `String url = "jdbc:h2:mem:wspolna";
try (Connection shop = DriverManager.getConnection(url); Connection office = DriverManager.getConnection(url); Connection other = DriverManager.getConnection("jdbc:h2:mem:inna")) {
    run(shop, "CREATE TABLE zamowienia (id INT)");
    System.out.println("biuro przed: " + one(office, "SELECT COUNT(*) FROM zamowienia")); // 0
    run(shop, "INSERT INTO zamowienia VALUES (1)");
    System.out.println("biuro po: " + one(office, "SELECT COUNT(*) FROM zamowienia"));    // 1
    try {
        one(other, "SELECT COUNT(*) FROM zamowienia");
    } catch (SQLException e) {
        System.out.println("inna baza: nie ma takiej tabeli");
    }
}`) },
    12: { prompt: 'Sklep dodaje zamówienie, ale jeszcze go nie zatwierdza. Pokaż, co widzi biuro przed commit() i po nim.', hint: 'setAutoCommit(false), potem commit(). Drugie połączenie widzi tylko zatwierdzone dane.', solution: A(jedna, `String url = "jdbc:h2:mem:sklep";
try (Connection shop = DriverManager.getConnection(url); Connection office = DriverManager.getConnection(url)) {
    run(shop, "CREATE TABLE zamowienia (id INT)");
    shop.setAutoCommit(false);
    run(shop, "INSERT INTO zamowienia VALUES (1)");
    System.out.println("sklep widzi " + one(shop, "SELECT COUNT(*) FROM zamowienia") + ", biuro " + one(office, "SELECT COUNT(*) FROM zamowienia")); // 1, 0
    shop.commit();
    System.out.println("po commit() biuro widzi " + one(office, "SELECT COUNT(*) FROM zamowienia")); // 1
}`) },
    13: { prompt: 'Wstaw dwa razy klienta o numerze 1. Pokaż, że baza odrzuca powtórkę, a pierwszy wpis zostaje bez zmian.', hint: 'PRIMARY KEY nie pozwala na dwa takie same numery. Kod błędu: 23505.', solution: P('CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40));', `System.out.println("Ala: " + db.attempt("INSERT INTO klienci VALUES (1, 'Ala')"));   // przyjęte
System.out.println("Olek: " + db.attempt("INSERT INTO klienci VALUES (1, 'Olek')")); // odrzucone, kod 23505
System.out.println("bez numeru: " + db.attempt("INSERT INTO klienci (imie) VALUES ('Ewa')")); // odrzucone, kod 23502
db.show("SELECT * FROM klienci"); // 1 | Ala`) },
    14: { prompt: 'Trzymaj autorów i książki w dwóch tabelach. Wypisz tytuły razem z imieniem autora jednym pytaniem.', hint: 'JOIN autorzy ON autorzy.id = ksiazki.autor_id.', solution: P(`CREATE TABLE autorzy (id INT PRIMARY KEY, imie VARCHAR(60));
CREATE TABLE ksiazki (id INT PRIMARY KEY, autor_id INT, tytul VARCHAR(60));
INSERT INTO autorzy VALUES (1, 'Prus'), (2, 'Lem');
INSERT INTO ksiazki VALUES (10, 1, 'Lalka'), (11, 2, 'Solaris'), (12, 2, 'Cyberiada');`, `db.show("""
        SELECT ksiazki.tytul, autorzy.imie
        FROM ksiazki
        JOIN autorzy ON autorzy.id = ksiazki.autor_id
        ORDER BY ksiazki.tytul""");
// Cyberiada Lem, Lalka Prus, Solaris Lem. Imię Lema jest zapisane tylko raz.`) },
    15: { prompt: 'Telefon klienta jest wpisany w każdym z trzech zamówień. Zmień go w jednym i pokaż bałagan. Potem trzymaj telefon raz.', hint: 'Osobna tabela klienci i kolumna klient_id w zamówieniach.', solution: P(`CREATE TABLE stare (id INT, klient VARCHAR(20), telefon VARCHAR(20));
INSERT INTO stare VALUES (1, 'Ala', '111'), (2, 'Ala', '111'), (3, 'Ala', '111');
CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), telefon VARCHAR(20));
CREATE TABLE zamowienia (id INT, klient_id INT);
INSERT INTO klienci VALUES (7, 'Ala', '111');
INSERT INTO zamowienia VALUES (1, 7), (2, 7), (3, 7);`, `db.run("UPDATE stare SET telefon = '222' WHERE id = 3");
db.show("SELECT DISTINCT telefon AS ktory_jest_dobry FROM stare ORDER BY telefon"); // 111 i 222
db.run("UPDATE klienci SET telefon = '222' WHERE id = 7");
db.show("SELECT DISTINCT klienci.telefon FROM zamowienia JOIN klienci ON klienci.id = zamowienia.klient_id"); // 222`) },
    16: { prompt: 'Dziesięciu klientów naraz zwiększa licznik wejść. Porównaj „odczytaj, dodaj w Javie, zapisz” z jednym UPDATE.', hint: 'UPDATE licznik SET ile = ile + 1. Wątki zatrzymaj między odczytem a zapisem przez CyclicBarrier.', solution: A(jedna, `String url = "jdbc:h2:mem:licznik;DB_CLOSE_DELAY=-1";
try (Connection connection = DriverManager.getConnection(url)) {
    run(connection, "CREATE TABLE licznik (ile INT); INSERT INTO licznik VALUES (0)");
    for (boolean inDatabase : new boolean[]{false, true}) {
        run(connection, "UPDATE licznik SET ile = 0");
        CyclicBarrier together = new CyclicBarrier(10);
        List<CompletableFuture<Void>> clients = new ArrayList<>();
        try (ExecutorService threads = Executors.newFixedThreadPool(10)) {
            for (int i = 0; i < 10; i++) clients.add(CompletableFuture.runAsync(() -> {
                try (Connection own = DriverManager.getConnection(url)) { // każdy klient ma własne połączenie
                    int seen = Integer.parseInt(one(own, "SELECT ile FROM licznik"));
                    together.await(); // wszyscy już odczytali
                    run(own, inDatabase ? "UPDATE licznik SET ile = ile + 1" : "UPDATE licznik SET ile = " + (seen + 1));
                } catch (Exception e) {
                    throw new IllegalStateException(e);
                }
            }, threads));
            clients.forEach(CompletableFuture::join);
        }
        System.out.println((inDatabase ? "jeden UPDATE: " : "liczenie w Javie: ") + one(connection, "SELECT ile FROM licznik"));
    }
}
// liczenie w Javie: 1, jeden UPDATE: 10`) },
    17: { prompt: 'Szukaj klienta o nazwisku O\'Hara. Pokaż, że sklejanie SQL pęka, a przy złym tekście zwraca wszystkich. Napraw znakiem ?.', hint: 'PreparedStatement i setString(1, tekst).', solution: P(`CREATE TABLE klienci (nazwisko VARCHAR(40));
INSERT INTO klienci VALUES ('O''Hara'), ('Nowak'), ('Lis');`, `for (String typed : List.of("O'Hara", "' OR 1 = 1 --")) {
    String glued = "SELECT COUNT(*) FROM klienci WHERE nazwisko = '" + typed + "'";
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(glued)) {
        rows.next();
        System.out.println("sklejane: " + rows.getInt(1)); // 3, czyli wszyscy
    } catch (SQLException e) {
        System.out.println("sklejane: błąd");
    }
    try (PreparedStatement query = db.connection.prepareStatement("SELECT COUNT(*) FROM klienci WHERE nazwisko = ?")) {
        query.setString(1, typed);
        try (ResultSet rows = query.executeQuery()) {
            rows.next();
            System.out.println("ze znakiem ?: " + rows.getInt(1)); // 1, potem 0
        }
    }
}`) },
    18: { prompt: 'Dostajesz nieznaną bazę. Wypisz jej tabele i kolumny z typami, nie zaglądając do kodu.', hint: 'Każda baza ma INFORMATION_SCHEMA. Własne tabele są w schemacie PUBLIC.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL);
CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT, kwota DECIMAL(10,2));`, `db.show("""
        SELECT table_name AS tabela, column_name AS kolumna, data_type AS typ, is_nullable AS moze_byc_pusta
        FROM information_schema.columns
        WHERE table_schema = 'PUBLIC'
        ORDER BY table_name, ordinal_position""");
// KLIENCI | ID | INTEGER | NO … H2 zapisuje nazwy wielkimi literami, a PostgreSQL małymi.`) },
    19: { prompt: 'Zrób tabelę ustawień „nazwa → wartość”. Odczyt nieznanego ustawienia ma dać podaną wartość domyślną, a zapis drugi raz podmienić starą.', hint: 'Klucz główny na nazwie. Spróbuj UPDATE, a gdy zmienił 0 wierszy, zrób INSERT.', solution: P('CREATE TABLE ustawienia (nazwa VARCHAR(40) PRIMARY KEY, wartosc VARCHAR(100) NOT NULL);', `save(db.connection, "motyw", "jasny");
save(db.connection, "motyw", "ciemny");
System.out.println(read(db.connection, "motyw", "jasny"));  // ciemny
System.out.println(read(db.connection, "jezyk", "polski")); // polski
db.show("SELECT COUNT(*) AS wierszy FROM ustawienia");      // 1`, `static void save(Connection connection, String name, String value) throws SQLException {
    if (change(connection, "UPDATE ustawienia SET wartosc = ? WHERE nazwa = ?", value, name) == 0)
        change(connection, "INSERT INTO ustawienia (wartosc, nazwa) VALUES (?, ?)", value, name);
}

static int change(Connection connection, String sql, String... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setString(i + 1, values[i]);
        return statement.executeUpdate(); // ile wierszy zmieniono
    }
}

static String read(Connection connection, String name, String fallback) throws SQLException {
    try (PreparedStatement query = connection.prepareStatement("SELECT wartosc FROM ustawienia WHERE nazwa = ?")) {
        query.setString(1, name);
        try (ResultSet rows = query.executeQuery()) {
            return rows.next() ? rows.getString(1) : fallback;
        }
    }
}

`) },
    20: { prompt: 'W tabeli jest 100 000 zamówień. Policz, ile wierszy przejdzie do Javy, gdy filtrujesz w Javie i gdy filtruje baza.', hint: 'Dane zrób przez SYSTEM_RANGE(1, 100000). Licz obroty pętli.', solution: P(`CREATE TABLE zamowienia (id INT PRIMARY KEY, miasto VARCHAR(20));
INSERT INTO zamowienia SELECT x, CASE WHEN MOD(x, 1000) = 0 THEN 'Radom' ELSE 'Kielce' END FROM SYSTEM_RANGE(1, 100000);`, `for (String sql : List.of("SELECT id, miasto FROM zamowienia", "SELECT id, miasto FROM zamowienia WHERE miasto = 'Radom'")) {
    int received = 0;
    int fromRadom = 0;
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        while (rows.next()) {
            received++;
            if (rows.getString("miasto").equals("Radom")) fromRadom++;
        }
    }
    System.out.println("przesłano " + received + ", potrzebnych " + fromRadom);
}
// przesłano 100000, potrzebnych 100; przesłano 100, potrzebnych 100`) },
    21: { prompt: 'Uruchom skrypt z kilkoma poleceniami. Gdy trzecie jest błędne, wypisz jego numer i treść, a dwa pierwsze zostaw.', hint: 'Podziel po średniku na końcu linii i wykonuj po kolei.', solution: P('', `String script = """
        CREATE TABLE buty (nazwa VARCHAR(40));
        INSERT INTO buty VALUES ('kalosze');
        INSERT INTO buuty VALUES ('kapcie');
        INSERT INTO buty VALUES ('sandały');
        """;
String[] commands = script.split(";\\\\R");
for (int i = 0; i < commands.length; i++) {
    try {
        db.run(commands[i]);
    } catch (SQLException e) {
        System.out.println("błąd w poleceniu " + (i + 1) + ": " + commands[i].strip());
        break; // dalsze mogą zależeć od tego
    }
}
db.show("SELECT nazwa FROM buty"); // kalosze
// Średnik w środku tekstu ('a;b') zepsułby ten podział. Prawdziwe projekty używają Flyway.`) },
    22: { prompt: 'Zapisz wynik dowolnego zapytania jako CSV. Wartości z przecinkiem lub cudzysłowem otocz cudzysłowem, a brak wartości zostaw pusty.', hint: 'Nazwy kolumn: getMetaData().getColumnLabel(i). Cudzysłów w środku podwój.', solution: P(`CREATE TABLE buty (nazwa VARCHAR(40), opis VARCHAR(60), cena INT);
INSERT INTO buty VALUES ('kalosze', 'lekkie, żółte', 80), ('kapcie', 'model "Miś"', NULL);`, 'System.out.print(csv(db.connection, "SELECT nazwa, opis, cena FROM buty ORDER BY nazwa"));\n// nazwa,opis,cena\n// kalosze,"lekkie, żółte",80\n// kapcie,"model ""Miś""",', `static String csv(Connection connection, String sql) throws SQLException {
    StringBuilder text = new StringBuilder();
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        ResultSetMetaData columns = rows.getMetaData();
        for (int i = 1; i <= columns.getColumnCount(); i++) text.append(i > 1 ? "," : "").append(columns.getColumnLabel(i).toLowerCase());
        text.append("\\n");
        while (rows.next()) {
            for (int i = 1; i <= columns.getColumnCount(); i++) text.append(i > 1 ? "," : "").append(cell(rows.getString(i)));
            text.append("\\n");
        }
    }
    return text.toString();
}

static String cell(String value) {
    if (value == null) return "";
    return value.matches("(?s).*[,\\"\\\\n].*") ? '"' + value.replace("\\"", "\\"\\"") + '"' : value;
}

`) },
    23: { prompt: 'Zrób kopię bazy, usuń dane „przez pomyłkę” i odtwórz je w nowej, pustej bazie. Sprawdź liczbę wierszy.', hint: 'H2: polecenie SCRIPT oddaje całą bazę jako listę poleceń SQL.', solution: P(BUTY, `List<String> copy = new ArrayList<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SCRIPT NOPASSWORDS NOSETTINGS")) {
    while (rows.next()) copy.add(rows.getString(1));
}
System.out.println("usunięto wierszy: " + db.change("DELETE FROM buty")); // 3, bo zabrakło WHERE
try (Db restored = new Db()) {
    for (String command : copy) if (!command.startsWith("CREATE USER")) restored.run(command);
    restored.show("SELECT nazwa, cena FROM buty ORDER BY id"); // kalosze, kapcie, sandały
}
// W PostgreSQL robi to pg_dump. Odtwarzanie ćwicz regularnie, na przykład raz w miesiącu.`) },
    24: { prompt: 'Zrób raport sprzedaży: dla każdego dnia liczba zamówień i suma. Pokaż tylko dni z sumą powyżej 100.', hint: 'GROUP BY dzien i HAVING SUM(kwota) > 100.', solution: P(`CREATE TABLE zamowienia (id INT PRIMARY KEY, dzien DATE, kwota DECIMAL(10,2));
INSERT INTO zamowienia VALUES (1, '2026-05-04', 80), (2, '2026-05-04', 45.50), (3, '2026-05-05', 30), (4, '2026-05-06', 200);`, `db.show("""
        SELECT dzien, COUNT(*) AS zamowien, SUM(kwota) AS suma
        FROM zamowienia
        GROUP BY dzien
        HAVING SUM(kwota) > 100
        ORDER BY dzien""");
// 2026-05-04 2 125.50, 2026-05-06 1 200.00`) },
    25: { prompt: 'Połącz się źle na trzy sposoby: nieznany rodzaj bazy, nieistniejąca baza, zły port. Podpowiedz użytkownikowi przyczynę.', hint: 'Kod 08001 to brak sterownika lub połączenia. W H2 opcja IFEXISTS=TRUE zabrania tworzenia nowej bazy.', solution: A(`static String diagnose(String url) {
    try (Connection connection = DriverManager.getConnection(url)) {
        return "połączono";
    } catch (SQLException e) {
        String state = String.valueOf(e.getSQLState());
        if (state.equals("08001")) return "brak sterownika dla tego adresu, sprawdź początek jdbc:…";
        if (state.equals("90146")) return "taka baza nie istnieje";
        if (state.startsWith("90067")) return "serwer nie odpowiada, sprawdź adres i port";
        return "inny kod: " + state;
    }
}

`, `for (String url : List.of("jdbc:h3:mem:test", "jdbc:h2:mem:sklepp;IFEXISTS=TRUE", "jdbc:h2:tcp://localhost:1/sklep", "jdbc:h2:mem:sklep")) System.out.println(url + " => " + diagnose(url));
// W PostgreSQL: 08001 brak połączenia, 28P01 złe hasło, 3D000 brak bazy.`, '') },
    26: { prompt: 'Tabela klientów działa od roku. Dodaj kolumnę „newsletter” z wartością domyślną, nie tracąc danych.', hint: 'ALTER TABLE … ADD COLUMN … DEFAULT FALSE NOT NULL.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40));
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek');`, `System.out.println("bez wartości domyślnej: " + db.attempt("ALTER TABLE klienci ADD COLUMN telefon VARCHAR(20) NOT NULL")); // odrzucone
db.run("ALTER TABLE klienci ADD COLUMN newsletter BOOLEAN DEFAULT FALSE NOT NULL");
db.run("INSERT INTO klienci (id, imie) VALUES (3, 'Ewa')"); // stary kod nadal działa
db.show("SELECT * FROM klienci ORDER BY id"); // wszędzie false`) },
    27: { prompt: 'Wypisz kategorie bez powtórek, liczbę produktów w każdej oraz kategorię z największą liczbą.', hint: 'DISTINCT, GROUP BY, ORDER BY ile DESC LIMIT 1.', solution: P(`CREATE TABLE produkty (nazwa VARCHAR(40), kategoria VARCHAR(40));
INSERT INTO produkty VALUES ('kalosze', 'buty'), ('kapcie', 'buty'), ('beret', 'czapki'), ('klapki', 'buty'), ('szal', 'dodatki');`, `db.show("SELECT DISTINCT kategoria FROM produkty ORDER BY kategoria");
db.show("SELECT kategoria, COUNT(*) AS ile FROM produkty GROUP BY kategoria ORDER BY ile DESC, kategoria"); // buty 3, czapki 1, dodatki 1
db.show("SELECT kategoria FROM produkty GROUP BY kategoria ORDER BY COUNT(*) DESC, kategoria LIMIT 1");   // buty`) },
    28: { prompt: 'Spraw, by baza sama odrzucała złe produkty: bez nazwy, z ujemną ceną, z za długą nazwą. Sprawdź każdy przypadek.', hint: 'NOT NULL, CHECK (cena >= 0), VARCHAR(10).', solution: P('CREATE TABLE produkty (nazwa VARCHAR(10) NOT NULL, cena INT CHECK (cena >= 0));', `Map<String, String> tests = new LinkedHashMap<>();
tests.put("dobry", "('kapcie', 30)");
tests.put("bez nazwy", "(NULL, 30)");
tests.put("ujemna cena", "('kapcie', -1)");
tests.put("długa nazwa", "('kapcie domowe', 30)");
tests.forEach((name, values) -> System.out.println(name + ": " + db.attempt("INSERT INTO produkty VALUES " + values)));
db.show("SELECT COUNT(*) AS wierszy FROM produkty"); // 1
// 23502 brak wartości, 23513 zła wartość, 22001 za długi tekst`) },
    29: { prompt: 'Zapytaj bazę, jak szuka klienta: po numerze i po imieniu. Dodaj indeks na imię i zapytaj jeszcze raz.', hint: 'EXPLAIN SELECT … pokazuje plan. tableScan znaczy: czytam całą tabelę.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40));
INSERT INTO klienci SELECT x, 'klient' || x FROM SYSTEM_RANGE(1, 50000);`, `System.out.println("po numerze: " + plan(db.connection, "SELECT * FROM klienci WHERE id = 7"));                 // po indeksie
System.out.println("po imieniu: " + plan(db.connection, "SELECT * FROM klienci WHERE imie = 'klient7'"));        // cała tabela
db.run("CREATE INDEX klienci_imie ON klienci (imie)");
System.out.println("po dodaniu indeksu: " + plan(db.connection, "SELECT * FROM klienci WHERE imie = 'klient7'")); // po indeksie`, `static String plan(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("EXPLAIN " + sql)) {
        rows.next();
        return rows.getString(1).contains("tableScan") ? "czyta całą tabelę" : "idzie po indeksie";
    }
}

`) },
    30: { prompt: 'Zbuduj mały sklep: klienci, produkty, zamówienia. Sprzedaj dwie rzeczy, odrzuć zamówienie nieznanego klienta i wypisz, ile kto wydał.', hint: 'REFERENCES pilnuje, żeby klient i produkt istnieli. Klient bez zakupów też ma być w raporcie.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL);
CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(40) NOT NULL, cena DECIMAL(10,2) CHECK (cena > 0));
CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci, produkt_id INT NOT NULL REFERENCES produkty, sztuk INT CHECK (sztuk > 0));
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek');
INSERT INTO produkty VALUES (1, 'kalosze', 80), (2, 'kapcie', 29.90);`, `System.out.println(db.attempt("INSERT INTO zamowienia VALUES (1, 1, 1, 1), (2, 1, 2, 2)")); // przyjęte
System.out.println(db.attempt("INSERT INTO zamowienia VALUES (3, 99, 1, 1)"));             // odrzucone, kod 23506
db.show("""
        SELECT k.imie, COALESCE(SUM(p.cena * z.sztuk), 0) AS wydane
        FROM klienci k
        LEFT JOIN zamowienia z ON z.klient_id = k.id
        LEFT JOIN produkty p ON p.id = z.produkt_id
        GROUP BY k.id, k.imie
        ORDER BY k.imie""");
// Ala 139.80, Olek 0. LEFT JOIN zostawia klienta, który nic nie kupił.`) },
  },
  quiz: {
    1: Q('B', 'Co baza danych daje więcej niż zwykły plik?', ['Ładniejsze litery', 'Szukanie, pilnowanie reguł i pracę wielu osób naraz', 'Brak potrzeby dysku', 'Ochronę przed każdym błędem programisty'], 'Plik wystarczy dla kilku ustawień. Przy zamówieniach klientów szybko zaczyna przeszkadzać.'),
    2: Q('B', 'Co to jest DBMS?', ['Język zapytań', 'Program, który zarządza bazą', 'Rodzaj tabeli', 'Plik z hasłami do wszystkich baz'], 'Przykłady: PostgreSQL, MySQL, H2. Potocznie mówimy na niego „baza”.'),
    3: Q('D', 'Co jest typowe dla bazy relacyjnej?', ['Dane w obrazkach', 'Brak reguł', 'Jeden długi tekst', 'Tabele powiązane kluczami'], 'Kolumny i typy ustalasz z góry, a baza pilnuje, żeby dane do nich pasowały.'),
    4: Q('A', 'Co oznacza NoSQL?', ['Not Only SQL, czyli bazy o innych modelach', 'Bazę bez danych', 'SQL w wersji testowej', 'Zakaz używania języka SQL w firmie'], 'To między innymi MongoDB i Redis. Nie zastępują tabel, tylko pasują do innych zadań.'),
    5: Q('C', 'Kim jest aplikacja Java w rozmowie z bazą?', ['Serwerem', 'Dyskiem', 'Klientem', 'Administratorem, który tworzy hasła'], 'Aplikacja pyta, a baza odpowiada. Wiele aplikacji może pytać tę samą bazę.'),
    6: Q('C', 'Aplikacja się wyłączyła. Co z danymi w PostgreSQL na innym serwerze?', ['Znikają', 'Zostają w pamięci aplikacji', 'Są dalej w bazie', 'Trzeba je wysłać do bazy jeszcze raz'], 'Baza żyje niezależnie od aplikacji. Dlatego dane trzymamy w niej, a nie w liście.'),
    7: Q('C', 'Co łączy PostgreSQL i MySQL?', ['Ten sam producent', 'Brak tabel', 'Oba są relacyjne i używają SQL', 'Oba działają wyłącznie wewnątrz Javy'], 'Podstawy są te same. Różnią się szczegółami, na przykład częścią funkcji i typów.'),
    8: Q('D', 'Co jest wyjątkowego w H2 z tej lekcji?', ['Jest największa', 'Nie zna SQL', 'Działa tylko w chmurze', 'Działa w tym samym programie co Twoja Java'], 'Nie instalujesz serwera, więc nadaje się do nauki i szybkich testów.'),
    9: Q('D', 'Czy H2 w pamięci nadaje się na zamówienia klientów?', ['Tak, bo jest szybka', 'Tak, do 1000 klientów', 'Tak, z hasłem', 'Nie, dane znikną po restarcie'], 'Potrzebna jest trwała baza i kopia zapasowa.'),
    10: Q('C', 'Co robi DB_CLOSE_DELAY=-1 w adresie H2?', ['Przyspiesza zapytania', 'Zapisuje bazę na dysku', 'Baza w pamięci żyje do końca programu', 'Zamyka połączenie po jednej sekundzie'], 'Bez tej opcji znika po zamknięciu ostatniego połączenia. Restartu i tak nie przetrwa.'),
    11: S('A', 'Co zwróci zapytanie?', ['kapcie', 'kalosze', 'kapcie, kalosze', 'sandaly'], 'Warunek w WHERE spełnia tylko jeden wiersz.', 'SELECT nazwa FROM buty WHERE cena < 50', [buty]),
    12: S('D', 'Co zwróci zapytanie?', ['230', '120', '1', '3'], 'COUNT(*) liczy wiersze, a nie sumuje ceny. Suma to SUM(cena).', 'SELECT COUNT(*) FROM buty', [buty]),
    13: S('B', 'Co zwróci zapytanie?', ['30', '120', '230', '3'], 'MAX wybiera największą wartość z kolumny.', 'SELECT MAX(cena) FROM buty', [buty]),
    14: S('A', 'Co zwróci zapytanie?', ['kapcie, kalosze, sandaly', 'sandaly, kalosze, kapcie', 'kalosze, kapcie, sandaly', '30, 80, 120'], 'Bez dopisku sortuje rosnąco. DESC odwróci kolejność.', 'SELECT nazwa FROM buty ORDER BY cena', [buty]),
    15: S('B', 'Co zwróci zapytanie?', ['kapcie', 'sandaly', 'kalosze', 'sandaly, kalosze'], 'Najpierw sortowanie od najdroższych, a potem ucięcie do jednego wiersza.', 'SELECT nazwa FROM buty ORDER BY cena DESC LIMIT 1', [buty]),
    16: S('B', 'Co zwróci zapytanie?', ['3.5', '3', '4', '7'], 'Dwie liczby całkowite dają całkowity wynik. Napisz 7 / 2.0, gdy chcesz ułamek.', 'SELECT 7 / 2'),
    17: S('A', 'Co zwróci zapytanie?', ['Ala, Ewa', 'Ala', 'Olek', 'Radom, Radom'], 'Wybrane są tylko kolumny po SELECT, a wiersze wybiera WHERE.', "SELECT imie FROM klienci WHERE miasto = 'Radom' ORDER BY id", [klienci]),
    18: S('C', 'Co zwróci zapytanie?', ['Ala, Ewa', 'Olek', 'Nic', 'Błąd'], 'W H2 i PostgreSQL wielkość liter w danych ma znaczenie. To nie jest błąd, tylko pusty wynik.', "SELECT imie FROM klienci WHERE miasto = 'radom'", [klienci]),
    19: S('D', 'Co zwróci zapytanie?', ['1', '3', 'Radom', '2'], 'DISTINCT pomija powtórki, a Radom występuje dwa razy.', 'SELECT COUNT(DISTINCT miasto) FROM klienci', [klienci]),
    20: S('A', 'Co zwróci drugie polecenie?', ['10, 10, 10', '10, 30, 120', '80, 30, 120', '10'], 'UPDATE bez WHERE zmienia każdy wiersz. Tak znikają ceny w całym sklepie.', 'UPDATE buty SET cena = 10;\nSELECT cena FROM buty', [buty]),
    21: S('B', 'Co zwróci drugie polecenie?', ['3', '2', '1', '0'], 'Usunięty został jeden wiersz pasujący do warunku.', "DELETE FROM buty WHERE nazwa = 'kapcie';\nSELECT COUNT(*) FROM buty", [buty]),
    22: B('D', 'Klient numer 1 już istnieje. Co się stanie?', ['Olek zastąpi Alę', 'Będzie dwóch klientów numer 1', 'Zosia dostanie numer 4', 'Błąd, wiersz nie zostanie dodany'], 'PRIMARY KEY pilnuje, żeby numer się nie powtórzył.', "INSERT INTO klienci VALUES (1, 'Zosia', 'Radom')", [klienci]),
    23: B('C', 'Co się stanie?', ['Wypisze Radom', 'Nic nie znajdzie', 'Błąd: nie ma kolumny Radom', 'Znajdzie Alę i Ewę'], 'Podwójny cudzysłów oznacza nazwę kolumny. Tekst pisz w pojedynczym.', 'SELECT imie FROM klienci WHERE miasto = "Radom"', [klienci]),
    24: S('B', 'Co zwróci zapytanie?', ['80, 30, 120', '90, 40, 130', '10, 10, 10', '240'], 'Obliczenie dotyczy wyniku. Ceny w tabeli zostają bez zmian.', 'SELECT cena + 10 FROM buty', [buty]),
    25: S('A', 'Co zwróci zapytanie?', ['Kielce 1, Radom 2', 'Radom 1, Kielce 1, Radom 1', 'Radom 3', '3'], 'GROUP BY robi jedną grupę na każde miasto, a COUNT liczy wiersze w grupie.', 'SELECT miasto, COUNT(*) FROM klienci GROUP BY miasto ORDER BY miasto', [klienci]),
    26: S('B', 'Co zwróci zapytanie?', ['O', "O'Hara", "O''Hara", 'Błąd'], 'Apostrof w środku tekstu zapisuje się podwójnie. W Javie nie musisz o tym myśleć, gdy używasz ?.', "SELECT 'O''Hara'"),
    27: S('A', 'Co zwróci zapytanie?', ['Nic', 'kalosze', 'NULL', '0'], 'Brak wyników to pusta tabela, a nie błąd. W Javie rows.next() od razu da false.', 'SELECT nazwa FROM buty WHERE cena > 1000', [buty]),
    28: S('B', 'Co zwróci zapytanie?', ['kalosze', 'kalosze, sandaly', 'kapcie', 'sandaly'], 'BETWEEN bierze też oba końce, więc 80 i 120 pasują.', 'SELECT nazwa FROM buty WHERE cena BETWEEN 80 AND 120 ORDER BY cena', [buty]),
    29: Q('B', 'Co opisuje kolumna w tabeli klienci?', ['Jednego klienta', 'Jeden rodzaj informacji, np. miasto', 'Całą bazę', 'Jedno połączenie aplikacji z bazą'], 'Jeden klient to wiersz, a jego miasto to jedna komórka na przecięciu.'),
    30: Q('C', 'SQL mówi…', ['w której szufladzie dysku szukać', 'ile pamięci zająć', 'jaki wynik chcesz dostać', 'w jakiej kolejności czytać pliki'], 'Drogę wybiera baza. Dzięki temu po dodaniu indeksu to samo pytanie działa szybciej.'),
    31: Q('A', 'SELECT bez ORDER BY. W jakiej kolejności przyjdą wiersze?', ['W dowolnej', 'Zawsze według id', 'Alfabetycznie', 'Od najnowszego do najstarszego'], 'Często wygląda na uporządkowane, aż pewnego dnia przestanie.'),
    32: Q('A', 'Które polecenie tylko czyta dane?', ['SELECT', 'INSERT', 'UPDATE', 'DELETE'], 'Pozostałe trzy zmieniają zawartość tabeli.'),
    33: Q('D', 'Baza w pamięci H2 i dwa programy na dwóch komputerach. Czy zobaczą te same dane?', ['Tak', 'Tak, po nazwie', 'Tak, w jednej sieci', 'Nie, każdy ma własną pamięć'], 'Do wspólnych danych potrzebny jest osobny serwer bazy.'),
    34: Q('C', 'Domyślny port PostgreSQL to…', ['80', '8080', '5432', '3306'], '3306 to MySQL, a 80 i 8080 to strony WWW.'),
    35: Q('A', 'W jdbc:postgresql://baza.sklep.pl:5432/zamowienia nazwą bazy jest…', ['zamowienia', 'baza.sklep.pl', 'postgresql', '5432'], 'Przed dwukropkiem jest komputer, po nim port, a po ukośniku baza.'),
    36: Q('A', '„No suitable driver found for jdbc:postgresql:…”. Czego brakuje?', ['Biblioteki PostgreSQL w projekcie', 'Hasła', 'Tabeli', 'Internetu na komputerze klienta'], 'Java nie zna baz. Każda dostarcza własną bibliotekę, czyli sterownik.'),
    37: Q('C', '„Connection refused” przy łączeniu z bazą. Co sprawdzisz najpierw?', ['Nazwy kolumn', 'Kod Javy', 'Czy baza działa i czy port jest dobry', 'Czy zapytanie kończy się średnikiem'], 'Nikt nie odebrał połączenia, więc do SQL w ogóle nie doszło.'),
    38: Q('A', 'Gdzie trzymać hasło do bazy?', ['W ustawieniach poza kodem', 'W klasie Main', 'W komentarzu', 'W repozytorium, bo jest prywatne'], 'Kod czyta wiele osób, a z historii Gita trudno coś usunąć.'),
    39: Q('A', 'Co grozi, gdy nie zamykasz połączeń?', ['Baza przestanie przyjmować nowe', 'Dane się posortują', 'Znikną tabele', 'Zapytania zaczną zwracać stare wyniki'], 'Liczba połączeń jest ograniczona. Użyj try-with-resources.'),
    40: Q('D', 'Filtrujesz milion wierszy w Javie zamiast w SQL. Co jest najgorsze?', ['Brzydki kod', 'Więcej klas', 'Zła kolejność', 'Cała tabela jedzie przez sieć'], 'WHERE zostawi w bazie to, czego nie potrzebujesz.'),
    41: Q('C', 'Które dane pasują do pliku, a nie do bazy?', ['Zamówienia', 'Konta klientów', 'Kolor okna jednego programu', 'Stan magazynu używany przez trzy sklepy'], 'Jedna osoba, kilka wartości, brak wyszukiwania. Baza byłaby tu przesadą.'),
    42: Q('C', 'Redis trzyma dane głównie w pamięci. Do czego pasuje?', ['Do faktur', 'Do umów', 'Do wyników zapamiętanych na chwilę', 'Do jedynej kopii danych księgowych'], 'Gdy zniknie, policzysz wynik od nowa z głównej bazy.'),
    43: Q('A', 'Nowy sklep internetowy, mały zespół. Jaka baza na start?', ['Relacyjna, np. PostgreSQL', 'Pięć różnych', 'Pliki Excel', 'Grafowa, bo klienci mają znajomych'], 'Zna ją większość osób, a transakcje pilnują zamówień i pieniędzy.'),
    44: Q('D', 'Dwie osoby zmieniają to samo zamówienie w pliku. Co się dzieje?', ['Plik je połączy', 'Plik poprosi o hasło', 'Nic złego', 'Ostatni zapis kasuje pierwszy'], 'Baza potrafi ustawić takie zmiany w kolejce albo zgłosić konflikt.'),
    45: Q('B', 'Prąd zgasł w połowie przelewu. Co powinna zrobić baza?', ['Zostawić połowę', 'Cofnąć niedokończoną całość', 'Dokończyć losowo', 'Poprosić klienta o powtórzenie przelewu'], 'To zadanie transakcji: albo obie zmiany, albo żadna.'),
    46: Q('D', 'Co robi klucz główny?', ['Szyfruje tabelę', 'Otwiera bazę', 'Sortuje wyniki', 'Jednoznacznie wskazuje wiersz'], 'Dwa wiersze o tym samym numerze nie przejdą. Szukanie po nim jest szybkie.'),
    47: Q('C', 'Kolumna cena ma typ INT. Wpisujesz \'drogo\'. Co się stanie?', ['Zapisze 0', 'Zapisze drogo', 'Baza zgłosi błąd', 'Zmieni typ całej kolumny na tekst'], 'Typ kolumny to pierwsza ochrona przed bzdurami.'),
    48: Q('D', 'Czemu telefon klienta trzymać raz, a nie w każdym zamówieniu?', ['Bo telefon jest długi', 'Bo tak ładniej', 'Bo baza nie przyjmie powtórek', 'Bo po zmianie zostaną różne wersje'], 'Zamówienie przechowuje tylko numer klienta.'),
    49: Q('A', 'Do czego służy EXPLAIN?', ['Pokazuje, jak baza wykona zapytanie', 'Tłumaczy błędy na polski', 'Opisuje tabelę słowami', 'Poprawia wolne zapytanie za Ciebie'], 'Zobaczysz, czy czyta całą tabelę, czy używa indeksu.'),
    50: Q('D', 'Kopia zapasowa jest robiona co noc. Co jeszcze trzeba?', ['Nic', 'Zmienić nazwę', 'Trzymać ją na tym samym dysku', 'Sprawdzać, czy da się ją odtworzyć'], 'Trzymaj ją też w innym miejscu. Awaria dysku zabrałaby jedno i drugie.'),
    51: Q('D', 'Gdzie lepiej testować aplikację, która działa na PostgreSQL?', ['Na H2, bo jest podobna', 'Na danych klientów', 'Nigdzie', 'Na PostgreSQL w kontenerze'], 'H2 przyjmie część zapytań, które PostgreSQL odrzuci, i odwrotnie. Pomaga Testcontainers.'),
    52: Q('C', 'Kto może czytać bazę na produkcji?', ['Każdy z firmy', 'Każdy programista', 'Konto z potrzebnymi prawami', 'Każdy, kto zna adres serwera'], 'Aplikacja też nie powinna łączyć się jako administrator.'),
    53: Q('B', 'Czy port bazy powinien być dostępny z internetu?', ['Tak, dla wygody', 'Nie, tylko z sieci aplikacji', 'Tak, z hasłem admin', 'Tak, w godzinach pracy firmy'], 'Boty próbują haseł bez przerwy. Baza ma rozmawiać tylko z aplikacją.'),
    54: Q('B', 'Sklejasz SQL z tekstem od klienta. Co grozi?', ['Wolniejszy zapis', 'Klient dopisze własne polecenie', 'Zmiana czcionki', 'Baza poprosi o dłuższy tekst'], 'To SQL Injection. Wartości podawaj przez ? w PreparedStatement.'),
    55: Q('B', 'Pętla robi 200 małych zapytań. Czemu strona jest wolna?', ['SQL jest wolny', '200 podróży przez sieć', 'Java nie lubi pętli', 'Każde zapytanie tworzy nową tabelę'], 'Zapytaj raz o wszystkie potrzebne wiersze.'),
    56: Q('A', 'Co to jest schemat bazy?', ['Opis tabel, kolumn i powiązań', 'Hasło', 'Kopia zapasowa', 'Obrazek na stronie głównej projektu'], 'Zmieniaj go skryptami trzymanymi razem z kodem, np. przez Flyway.'),
    57: Q('D', 'Dodajesz kolumnę NOT NULL do tabeli z danymi. Czego potrzebujesz?', ['Nowej bazy', 'Usunięcia wierszy', 'Restartu', 'Wartości dla istniejących wierszy'], 'Najprościej podać DEFAULT. Inaczej baza nie wie, co wpisać w stare wiersze.'),
    58: Q('D', 'Na produkcji ktoś uruchomił DELETE bez WHERE. Co pomoże najbardziej?', ['Restart bazy', 'Ponowny DELETE', 'Zmiana hasła', 'Sprawdzona kopia zapasowa'], 'Przed zatwierdzeniem pomógłby ROLLBACK. Po nim zostaje kopia.'),
    59: Q('C', 'Jak bezpiecznie przygotować DELETE na ważnej tabeli?', ['Szybko', 'W piątek wieczorem', 'Najpierw SELECT z tym samym WHERE', 'Od razu, a potem policzyć, co zostało'], 'Zobaczysz, które wiersze znikną. Potem DELETE w transakcji.'),
    60: Q('B', 'Czy średnik na końcu jest potrzebny w Javie?', ['Tak, zawsze', 'Zwykle nie, konsola używa go do rozdzielania', 'Tak, inaczej dane znikną', 'Nie, średnik kasuje całą tabelę'], 'Jedno polecenie wysyłasz jako jeden tekst, więc baza wie, gdzie jest koniec.'),
    61: Q('B', 'select, SELECT, Select. Co jest prawdą?', ['Działa tylko SELECT', 'Działają wszystkie', 'Działa tylko select', 'Każde zwraca inne wiersze'], 'Wielkie litery to zwyczaj, który ułatwia czytanie.'),
    62: Q('A', 'Komentarz w SQL zaczyna się od…', ['--', '//', '#!', '<!--'], 'Baza pomija resztę linii. Dłuższą uwagę zamkniesz między /* i */.'),
    63: Q('A', 'Które narzędzie służy do zaglądania w bazę?', ['DBeaver', 'Photoshop', 'Maven', 'Notatnik z otwartym plikiem bazy'], 'IntelliJ w wersji płatnej ma podobne okno Database.'),
    64: Q('C', 'Gdzie Android trzyma dane większości aplikacji?', ['W PostgreSQL', 'W Oracle', 'W SQLite', 'W MongoDB działającym w tle'], 'SQLite to jeden plik i biblioteka, bez osobnego serwera.'),
    65: Q('C', 'Czym SQLite różni się od PostgreSQL?', ['Nie ma tabel', 'Nie zna SELECT', 'Nie ma osobnego serwera', 'Potrzebuje dwóch komputerów do pracy'], 'Świetna dla jednej aplikacji. Przy wielu piszących naraz lepszy jest serwer.'),
    66: Q('B', 'Tabela została zmieniona ręcznie na jednym komputerze. Co u innych?', ['Zmieni się u wszystkich', 'U nich nadal jest stara', 'Git przeniesie ją sam', 'Baza wyśle im wiadomość'], 'Zapisz zmianę jako skrypt w projekcie, wtedy każdy ją dostanie.'),
    67: Q('C', 'Prawdziwe dane klientów na laptopie programisty. Co o tym myślisz?', ['Wygodne', 'Obowiązkowe', 'Ryzyko, użyj danych zmyślonych', 'Dobre, jeśli laptop jest nowy'], 'Zgubiony laptop to wtedy wyciek. Do testów wystarczą dane wymyślone.'),
    68: Q('D', 'Ile wierszy może mieć tabela w PostgreSQL?', ['Do 1000', 'Do 65 536', 'Do miliona', 'Miliardy, pytanie, jak ich szukasz'], '65 536 to stary limit Excela. Przy dużych tabelach ważne są indeksy.'),
    69: Q('A', 'Dysk serwera bazy jest pełny. Pierwszy objaw?', ['Zapisy kończą się błędem', 'Dane się zmniejszają', 'Znika schemat', 'Zapytania stają się krótsze'], 'Pilnuj wolnego miejsca z alarmem, zanim do tego dojdzie.'),
    70: Q('C', 'Aplikacja startuje szybciej niż baza i pada. Co zrobić?', ['Usunąć bazę', 'Zmienić port', 'Ponawiać połączenie przez chwilę', 'Uruchamiać aplikację ręcznie co rano'], 'W Dockerze pomaga też healthcheck bazy.'),
    71: Q('B', 'Co to jest pula połączeń?', ['Lista haseł', 'Gotowe połączenia używane wiele razy', 'Kopie bazy', 'Zapytania czekające na zatwierdzenie'], 'Otwarcie nowego trwa długo. W Springu robi to HikariCP.'),
    72: Q('B', 'Baza ma 100 połączeń, a 5 kopii aplikacji ma po 30. Co się stanie?', ['Nic', 'Części zabraknie miejsca', 'Baza doda resztę', 'Każda aplikacja dostanie dokładnie 20'], '5 × 30 to 150. Policz to przed zwiększeniem liczby kopii.'),
    73: Q('D', 'Test dodaje klienta i zostawia go w bazie. Co psuje?', ['Kompilację', 'Dysk', 'Nic', 'Następne testy'], 'Czyść dane po teście albo cofaj transakcję.'),
    74: Q('B', 'Czemu każdy test może użyć własnej bazy H2 w pamięci?', ['Bo jest płatna', 'Bo powstaje w ułamku sekundy i sama znika', 'Bo testy nie znają SQL', 'Bo H2 pamięta wyniki poprzednich testów'], 'Testy nie przeszkadzają sobie nawzajem.'),
    75: Q('D', 'Liczysz sumę zamówień: pętla w Javie czy SUM w SQL?', ['Pętla, bo jest pewniejsza', 'Pętla, bo SQL zaokrągla', 'Bez różnicy', 'SUM, wraca jedna liczba'], 'Milion wierszy zostaje w bazie, a do Javy idzie sam wynik.'),
    76: Q('C', 'Kolumna na pieniądze. Jaki typ?', ['DOUBLE', 'VARCHAR', 'DECIMAL', 'REAL z zaokrągleniem na końcu'], 'DOUBLE gubi drobne części groszy. W Javie odpowiada mu BigDecimal.'),
    77: Q('C', 'Aplikacja widzi „permission denied for table klienci”. Co to znaczy?', ['Nie ma tabeli', 'Złe hasło', 'Konto nie ma prawa do tabeli', 'Tabela jest właśnie odczytywana'], 'Nadaj tylko potrzebne prawo, np. GRANT SELECT.'),
    78: Q('D', 'Hibernate pisze SQL za Ciebie. Po co znać SQL?', ['Do rozmowy o pracę', 'Nie trzeba', 'Do zmiany haseł', 'Żeby rozumieć i poprawiać wolne zapytania'], 'Hibernate łatwo robi sto zapytań tam, gdzie wystarczy jedno.'),
    79: Q('B', 'Raport miesięczny spowalnia sklep w południe. Co rozważysz?', ['Skasowanie raportu', 'Kopię bazy tylko do odczytu', 'Zakaz zakupów', 'Uruchomienie raportu dwa razy naraz'], 'Ciężkie pytania idą na kopię, a klienci używają głównej bazy.'),
    80: Q('A', 'Dane na kopii do odczytu mogą być…', ['o chwilę starsze', 'zawsze nowsze', 'losowe', 'zapisane w innym języku'], 'Klient, który właśnie coś zmienił, może jeszcze widzieć starą wartość.'),
    81: Q('D', 'Czy usunięcie wiersza z bazy usuwa go z kopii zapasowej?', ['Tak, od razu', 'Tak, po restarcie', 'Tak, w PostgreSQL', 'Nie, kopia to osobne dane'], 'Ważne przy prośbie klienta o usunięcie danych: ustal, jak długo żyją kopie.'),
    82: Q('C', 'Co lepiej zapisać: wiek czy datę urodzenia?', ['Wiek', 'Oba', 'Datę urodzenia', 'Wiek i datę następnej zmiany wieku'], 'Wiek zmienia się sam. Z daty policzysz go zawsze.'),
    83: Q('D', 'Lista produktów w kolumnie: „kalosze, kapcie, sandały”. Co utrudnia?', ['Nic', 'Druk', 'Kopie zapasowe', 'Szukanie i liczenie pojedynczych rzeczy'], 'Każdy produkt daj do osobnego wiersza w osobnej tabeli.'),
    84: Q('A', 'Czym jest wynik SELECT?', ['Tabelą z wierszami i kolumnami', 'Plikiem', 'Jedną liczbą', 'Kopią całej bazy na Twoim dysku'], 'Nawet jedna liczba to tabela 1 × 1. Dlatego w Javie wołasz rows.next().'),
    85: Q('C', 'rs.getInt("cena") przed rs.next(). Co się stanie?', ['Pierwszy wiersz', '0', 'SQLException', 'Ostatni wiersz wyniku'], 'Na początku stoisz przed pierwszym wierszem.'),
    86: Q('D', 'Zapytanie po numerze klienta, a wiersza nie ma. Jak to poznasz?', ['Po wyjątku', 'Po kodzie 404', 'Po napisie „brak”', 'rs.next() zwróci false'], 'Dopiero aplikacja zamienia to na 404 dla przeglądarki.'),
    87: Q('D', 'Dwie wersje aplikacji działają naraz podczas wdrożenia. Jaka zmiana w bazie jest bezpieczna?', ['Zmiana nazwy kolumny', 'Usunięcie kolumny', 'Zmiana typu na inny', 'Dodanie kolumny z wartością domyślną'], 'Stara wersja nie wie o nowej kolumnie i działa dalej. Usuwaj dopiero później.'),
    88: Q('A', 'Zapytanie trwa 8 sekund na produkcji, a 5 ms u Ciebie. Częsta przyczyna?', ['U Ciebie jest mało danych', 'Inny kolor konsoli', 'Za krótkie zapytanie', 'Produkcja używa innego alfabetu'], 'Sprawdź EXPLAIN i liczbę wierszy w obu bazach.'),
    89: Q('B', 'Kiedy MongoDB może być lepsza od tabel?', ['Gdy liczysz pieniądze', 'Gdy dokumenty mają bardzo różną budowę', 'Gdy masz mało danych', 'Gdy potrzebujesz wielu połączeń między danymi'], 'PostgreSQL też ma kolumnę JSON, więc często nie trzeba drugiej bazy.'),
    90: Q('A', 'Jak sprawdzić, czy baza w ogóle odpowiada?', ['SELECT 1', 'DELETE FROM klienci', 'Restart serwera', 'Utworzyć nową tabelę o nazwie test'], 'Nie dotyka żadnej tabeli. Używają tego pule połączeń i kontrole stanu.'),
    91: Q('B', 'Rekrutacja: „czym różni się baza od DBMS?”', ['Niczym', 'Baza to dane, DBMS to program', 'DBMS to dane, baza to program', 'Baza jest darmowa, a DBMS płatny'], 'Na co dzień jednym słowem nazywa się oba. Tu pytają o różnicę.'),
    92: Q('B', 'Rekrutacja: „czemu nie trzymać danych w plikach?”', ['Pliki są nielegalne', 'Trudne szukanie, wspólna praca i ochrona przed awarią', 'Java nie czyta plików', 'Pliki zajmują zawsze więcej miejsca'], 'Dodaj, kiedy plik jest dobry: ustawienia, zdjęcia, dziennik.'),
    93: Q('A', 'Rekrutacja: „SQL czy NoSQL?”', ['Zależy od danych; na start zwykle relacyjna', 'Zawsze NoSQL', 'Zawsze SQL', 'Oba naraz w każdym projekcie'], 'Pokaż przykład: zamówienia w PostgreSQL, a krótkie wyniki w Redis.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['Wyniki bez ORDER BY są zawsze ułożone po id', 'H2 może działać w pamięci', 'SQL działa też bez Javy', 'Wiersz opisuje jedną rzecz'], 'Kolejność gwarantuje tylko ORDER BY. Bez niego baza oddaje wiersze tak, jak jej wygodnie.'),
    95: Q('B', 'Co sprawdzisz najpierw w cudzym kodzie z bazą?', ['Nazwy klas', 'Czy SQL nie jest sklejany z tekstem klienta', 'Liczbę spacji', 'Czy tabele mają krótkie nazwy'], 'To dziura, przez którą można odczytać wszystko. Potem szukaj niezamkniętych połączeń.'),
    96: Q('D', '„Po restarcie aplikacji zniknęli klienci”. Co podejrzewasz?', ['Atak', 'Zły ORDER BY', 'Pełny dysk', 'Bazę w pamięci zamiast trwałej'], 'Sprawdź adres: jdbc:h2:mem w ustawieniach produkcji zdarza się częściej, niż myślisz.'),
    97: Q('D', '„Table KLIENCI not found”, a tabela jest. Co sprawdzisz?', ['Hasło', 'Pamięć', 'Wersję Javy', 'Do której bazy łączy się aplikacja'], 'Często to inna baza albo inny schemat. Wypisz adres połączenia bez hasła.'),
    98: Q('C', 'Ułóż kolejność pracy z bazą w Javie.', ['Zapytanie, połączenie, wynik', 'Wynik, zapytanie, zamknięcie', 'Połączenie, zapytanie, wynik, zamknięcie', 'Zamknięcie, połączenie, wynik'], 'try-with-resources wykona ostatni krok za Ciebie.'),
    99: Q('C', 'Klient chce „zwykłą listę klientów w Excelu”. Kiedy zaproponujesz bazę?', ['Nigdy', 'Od razu', 'Gdy wiele osób edytuje i pojawiają się pomyłki', 'Gdy lista przekroczy jedną stronę wydruku'], 'Excel też jest dobry, dopóki pracuje w nim jedna osoba.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Baza to większy plik tekstowy', 'SQL mówi, jak czytać dysk', 'Mówisz, co chcesz, a baza pilnuje danych i znajduje je', 'Dane najlepiej trzymać w pamięci programu'], 'W następnych lekcjach nauczysz się zadawać coraz lepsze pytania.'),
  },
  grafiki: [
    { plik: 'q-sortuj', pytania: [14, 15, 31], svg: ['tabele', { title: 'ORDER BY cena DESC LIMIT 1',
      alt: 'Tabela buty jest sortowana od najdroższych: sandały 120, kalosze 80, kapcie 30. LIMIT 1 zostawia tylko sandały.',
      tables: [{ name: 'buty', cols: ['nazwa', 'cena'], rows: [['kalosze', 80], ['kapcie', 30], ['sandaly', 120]] }, { name: 'po ORDER BY', cols: ['nazwa', 'cena'], rows: [['sandaly', 120], ['kalosze', 80], ['kapcie', 30]], tone: 'vio' }, { name: 'po LIMIT 1', cols: ['nazwa', 'cena'], rows: [['sandaly', 120]], tone: 'ok' }], note: 'Najpierw układanie, dopiero potem ucięcie.' }] },
    { plik: 'q-update', pytania: [20, 58, 59], svg: ['tabele', { title: 'UPDATE buty SET cena = 10',
      alt: 'Przed poleceniem ceny to 80, 30 i 120. Po UPDATE bez WHERE wszystkie trzy ceny to 10.',
      tables: [{ name: 'przed', cols: ['nazwa', 'cena'], rows: [['kalosze', 80], ['kapcie', 30], ['sandaly', 120]] }, { name: 'po, bez WHERE', cols: ['nazwa', 'cena'], rows: [['kalosze', 10], ['kapcie', 10], ['sandaly', 10]], tone: 'no', cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no' } }], arrow: 'UPDATE', note: 'Brak WHERE znaczy: zmień każdy wiersz.' }] },
    { plik: 'q-grupy', pytania: [19, 25], svg: ['tabele', { title: 'Ilu klientów jest z każdego miasta?',
      alt: 'Ala i Ewa są z Radomia, Olek z Kielc. Po GROUP BY miasto wynik to Kielce 1 i Radom 2.',
      tables: [{ name: 'klienci', cols: ['imie', 'miasto'], rows: [['Ala', 'Radom'], ['Olek', 'Kielce'], ['Ewa', 'Radom']], mark: { 0: 'ok', 1: 'host', 2: 'ok' } }, { name: 'wynik', cols: ['miasto', 'ilu'], rows: [['Kielce', 1], ['Radom', 2]], mark: { 0: 'host', 1: 'ok' }, tone: 'vio' }], arrow: 'GROUP BY', note: 'Wiersze z tym samym miastem łączą się w jeden.' }] },
    { plik: 'q-siec', pytania: [40, 55, 75], svg: ['warstwy', { title: 'Ile danych jedzie do Javy?',
      alt: 'Pobranie całej tabeli to milion wierszy. WHERE daje sto wierszy. SUM daje jedną liczbę. Pętla z dwustoma pytaniami to dwieście podróży.',
      rows: [{ name: 'SELECT *', desc: 'cała tabela, filtr w Javie', tag: '1 000 000', tone: 'no' }, { name: '200 pytań w pętli', desc: 'każde czeka na sieć', tag: '200 podróży', tone: 'no' }, { name: 'WHERE', desc: 'tylko pasujące wiersze', tag: '100', tone: 'ok' }, { name: 'SUM(kwota)', desc: 'sam wynik', tag: '1 liczba', tone: 'ok' }], note: 'Pracę zostaw bazie, a przez sieć wyślij tylko to, czego potrzebujesz.' }] },
    { plik: 'q-gdzie', pytania: [9, 10, 96], svg: ['warstwy', { title: 'Co zostanie po restarcie programu?',
      alt: 'Lista w Javie i baza H2 w pamięci znikają. Baza H2 w pliku i osobny serwer PostgreSQL zachowują dane.',
      rows: [{ name: 'List w Javie', desc: 'pamięć programu', tag: 'znika', tone: 'no' }, { name: 'jdbc:h2:mem', desc: 'też pamięć programu', tag: 'znika', tone: 'no' }, { name: 'jdbc:h2:file', desc: 'plik na dysku', tag: 'zostaje', tone: 'ok' }, { name: 'jdbc:postgresql', desc: 'osobny serwer', tag: 'zostaje', tone: 'ok' }], note: 'DB_CLOSE_DELAY=-1 pomaga tylko do końca programu.' }] },
  ],
};
