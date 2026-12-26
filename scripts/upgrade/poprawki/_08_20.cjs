// 08/20 Poziomy izolacji: co widza rownolegle transakcje, trzy anomalie, zgubiona aktualizacja, wersja, FOR UPDATE, SKIP LOCKED, zakleszczenie
const { A, T, wciecie, tab, Q } = require('./_08_wspolne.cjs');
const KLOCKI = `static final int COMMITTED = Connection.TRANSACTION_READ_COMMITTED, REPEATABLE = Connection.TRANSACTION_REPEATABLE_READ;

// osobne połączenie z rozpoczętą transakcją na podanym poziomie
static Connection open(int level) throws SQLException {
    Connection connection = DriverManager.getConnection("jdbc:h2:mem:sklep;LOCK_TIMEOUT=300");
    connection.setTransactionIsolation(level); // przed pierwszym zapytaniem
    connection.setAutoCommit(false);
    return connection;
}

static int run(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute(sql);
        return statement.getUpdateCount();
    }
}

static int number(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        return rows.next() ? rows.getInt(1) : -1;
    }
}

static String attempt(Connection connection, String sql) {
    try {
        return "zmieniono " + run(connection, sql);
    } catch (SQLException e) {
        return "odmowa " + e.getSQLState();
    }
}

`;
const ROWNO = `interface Job {
    void run(int worker) throws Exception;
}

// wszyscy ruszają w tej samej chwili
static void parallel(int workers, Job job) throws Exception {
    CyclicBarrier start = new CyclicBarrier(workers);
    List<Future<Void>> results = new ArrayList<>();
    try (ExecutorService pool = Executors.newFixedThreadPool(workers)) {
        for (int i = 1; i <= workers; i++) {
            int worker = i;
            results.add(pool.submit(() -> {
                start.await();
                job.run(worker);
                return null;
            }));
        }
        for (Future<Void> result : results) result.get(); // pokaże wyjątek z wątku
    }
}

`;
const X = (start, body, extra = '', dod = []) => A(KLOCKI + extra, `try (Connection db = open(COMMITTED)) {\n    db.setAutoCommit(true); // to połączenie tylko przygotowuje i sprawdza dane\n    run(db, ${T(start, 12)});\n${wciecie(body, 4)}\n}`, 'Exception', dod);
const konta = 'CREATE TABLE konta (id INT PRIMARY KEY, saldo INT NOT NULL); INSERT INTO konta VALUES (1, 100), (2, 50);';
const lekarze = "CREATE TABLE lekarze (imie VARCHAR(20) PRIMARY KEY, dyzur BOOLEAN); INSERT INTO lekarze VALUES ('Ala', TRUE), ('Olek', TRUE);";
const k = tab('konta', 'id INT PRIMARY KEY, saldo INT', [[1, 100], [2, 50]]);
const NAZWA = { 1: 'READ UNCOMMITTED', 2: 'READ COMMITTED', 4: 'REPEATABLE READ', 8: 'SERIALIZABLE' };
// D: dwie transakcje, linie A: i B: wykonuje dwa_spr.cjs
const D = (l, q, o, w, poziom, linie, tabele = [k], sp = {}) => Q(l, q, o, w, tabele.map(t => t.opis).join('') + `-- A i B: ${NAZWA[poziom]}\n` + linie, { dwa: poziom, przed: tabele.map(t => t.sql).join(''), ...sp });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Raport liczy sumę zamówień, a w tej samej chwili ktoś dodaje nowe. Czy raport je zobaczy? A co, gdy dwie osoby naraz kupują ostatni bilet? Odpowiedź zależy od poziomu izolacji i od tego, jak piszesz `UPDATE`. Zobaczysz te sytuacje na dwóch połączeniach naraz.' },
    { naglowek: 'Czym jest poziom izolacji transakcji', nowyNaglowek: 'Ile widzisz z cudzej pracy?', tekst: 'Poziom izolacji to ustawienie transakcji. Mówi, które zmiany innych osób mogą pojawić się w Twoich odczytach, zanim skończysz. Wyższy poziom daje mniej niespodzianek. W zamian częściej usłyszysz od bazy: „był konflikt, spróbuj jeszcze raz”.' },
    { naglowek: 'Poziomy izolacji jako grubość ścian w hotelu', nowyNaglowek: 'Kamera czy zdjęcie?', tekst: 'Liczysz ludzi na placu. Możesz patrzeć przez kamerę: za każdym spojrzeniem widać aktualny tłum, więc dwa liczenia dadzą różne wyniki. Możesz też zrobić zdjęcie i liczyć na nim: wynik zawsze ten sam, choć ludzie dawno się rozeszli. `READ COMMITTED` to kamera, a `REPEATABLE READ` to zdjęcie.' },
    { naglowek: 'Cztery poziomy i anomalie, które eliminują', nowyNaglowek: 'Cztery poziomy', tekst: 'Standard SQL opisuje poziomy przez to, na co pozwalają:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Co może się zdarzyć na danym poziomie?',
      alt: 'Read uncommitted dopuszcza wszystkie trzy anomalie, read committed dwie, repeatable read tylko fantomy, serializable żadnej.',
      tables: [{ name: 'według standardu SQL', cols: ['poziom', 'brudny odczyt', 'inny wynik', 'fantom'], rows: [['READ UNCOMMITTED', 'tak', 'tak', 'tak'], ['READ COMMITTED', 'nie', 'tak', 'tak'], ['REPEATABLE READ', 'nie', 'nie', 'tak'], ['SERIALIZABLE', 'nie', 'nie', 'nie']], cell: { '0,1': 'no', '0,2': 'no', '0,3': 'no', '1,1': 'ok', '1,2': 'no', '1,3': 'no', '2,1': 'ok', '2,2': 'ok', '2,3': 'host', '3,1': 'ok', '3,2': 'ok', '3,3': 'ok' } }], note: 'Bazy bywają lepsze: PostgreSQL i H2 na REPEATABLE READ nie pokażą fantomów.' }] } },
    { naglowek: 'Ustawianie poziomu izolacji przez JDBC', nowyNaglowek: 'Praktyka: ustaw poziom', tekst: 'Zrób to przed pierwszym zapytaniem transakcji:', kod: `connection.setTransactionIsolation(Connection.TRANSACTION_REPEATABLE_READ);
connection.setAutoCommit(false);

BEGIN ISOLATION LEVEL REPEATABLE READ;                      -- PostgreSQL, w konsoli

@Transactional(isolation = Isolation.REPEATABLE_READ)       // Spring
public Report monthlyReport() { … }` },
    { naglowek: 'Demo: dirty read pod READ_UNCOMMITTED', nowyNaglowek: 'Praktyka: dwa odczyty, dwa wyniki', tekst: 'Ten sam `SELECT` w jednej transakcji, a między nimi ktoś zatwierdza zmianę:', kod: `--  A (raport)                          B (sklep)
BEGIN;
SELECT SUM(kwota) FROM zamowienia;   -- 900
                                       INSERT INTO zamowienia VALUES (7, 100); COMMIT;
SELECT COUNT(*) FROM zamowienia;     -- READ COMMITTED: 7, choć suma była dla 6
                                     -- REPEATABLE READ: 6, zgodnie z sumą
COMMIT;` },
    { naglowek: 'Trzy klasyczne anomalie współbieżności', nowyNaglowek: 'Trzy niespodzianki', tekst: 'Każda z nich polega na czym innym:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Co może zaskoczyć Twoją transakcję?',
      alt: 'Brudny odczyt pokazuje zmianę, która zostanie cofnięta. Inny wynik to zmieniony wiersz przy drugim odczycie. Fantom to nowy wiersz.',
      rows: [{ name: 'brudny odczyt', desc: 'widzisz zmianę, której ktoś nie zatwierdził', tag: 'może zniknąć', tone: 'no' }, { name: 'inny wynik', desc: 'ten sam wiersz ma przy drugim odczycie inną wartość', tag: '100, potem 70', tone: 'host' }, { name: 'fantom', desc: 'przy drugim odczycie przybył nowy wiersz', tag: '2, potem 3', tone: 'vio' }], note: 'Po angielsku: dirty read, non-repeatable read, phantom read.' }] } },
    { naglowek: 'Specyfika H2: domyślny poziom, LOCK_TIMEOUT i granice obserwowalności', nowyNaglowek: 'Praktyka: każda baza ma swoje zwyczaje', tekst: 'Ta sama nazwa poziomu może znaczyć coś trochę innego:', kod: `--               domyślnie          dwie osoby zmieniają ten sam wiersz na REPEATABLE READ
--  PostgreSQL   READ COMMITTED     druga dostaje błąd 40001
--  H2           READ COMMITTED     druga dostaje błąd 40001
--  MySQL        REPEATABLE READ    druga po cichu nadpisuje!
--  Oracle       READ COMMITTED     nie ma tego poziomu, jest SERIALIZABLE

SHOW transaction_isolation;          -- PostgreSQL
SELECT @@transaction_isolation;      -- MySQL` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Ostatni bilet, pokój hotelowy, sztuka w magazynie.\n- Raport, w którym suma nie zgadza się z listą.\n- Dwie osoby edytują ten sam artykuł.\n- Kilka kopii aplikacji bierze zadania z jednej tabeli.' },
    { naglowek: 'Pułapka: lost update (zgubiona aktualizacja)', nowyNaglowek: 'Pułapki', tekst: '- Domyślny poziom nie chroni wzoru „odczytaj, policz w Javie, zapisz”.\n- Na wyższym poziomie błąd 40001 jest normalny. Ponów całą transakcję.\n- Zmiana poziomu zostaje na połączeniu, które wraca do puli.\n- `synchronized` w Javie nie pomoże, gdy działają dwie kopie aplikacji.\n- Blokady zakładaj zawsze w tej samej kolejności.\n- `SERIALIZABLE` w H2 nie wykrywa wszystkich konfliktów, w PostgreSQL tak.' },
    { naglowek: 'Naiwny odczyt-modyfikacja-zapis bez ochrony przed konfliktem', nowyNaglowek: 'Źle: odczytaj, policz, zapisz', tekst: 'Między odczytem i zapisem ktoś inny zdążył kupić:', kod: `int free = number("SELECT wolne FROM koncerty WHERE id = 1");     // 1, a obok ktoś też widzi 1
if (free > 0) {
    run("UPDATE koncerty SET wolne = " + (free - 1) + " WHERE id = 1");
    run("INSERT INTO bilety VALUES (1, 'Ala')");                   // sprzedane dwa bilety na jedno miejsce
}` },
    { naglowek: 'Poprawka: blokada pesymistyczna albo optymistyczna', nowyNaglowek: 'Dobrze: trzy sposoby', tekst: 'Wystarczy jeden, dobrany do sytuacji:', kod: `-- 1. warunek w UPDATE: zero zmienionych wierszy znaczy „brak miejsc”
UPDATE koncerty SET wolne = wolne - 1 WHERE id = 1 AND wolne > 0;

-- 2. blokada wiersza: inni czekają do COMMIT
SELECT wolne FROM koncerty WHERE id = 1 FOR UPDATE;

-- 3. numer wersji: zero wierszy znaczy „ktoś był szybszy”
UPDATE artykuly SET tresc = ?, wersja = wersja + 1 WHERE id = ? AND wersja = ?;` },
    { naglowek: 'Kiedy blokada pesymistyczna, kiedy optymistyczna, kiedy wyższy poziom izolacji', nowyNaglowek: 'Kiedy co?', tekst: '- Licznik, stan, saldo: warunek w `UPDATE`.\n- Decyzja wymaga kilku odczytów, a chętnych jest wielu: `FOR UPDATE`.\n- Człowiek edytuje formularz: numer wersji.\n- Raport z kilku zapytań: `REPEATABLE READ`.\n- Reguła obejmuje wiele wierszy: `SERIALIZABLE` w PostgreSQL i ponawianie.' },
    { naglowek: 'Podsumowanie', tekst: 'Na `READ COMMITTED` każde zapytanie widzi najnowsze zatwierdzone dane, a na `REPEATABLE READ` cała transakcja widzi jedną chwilę. Sam poziom rzadko wystarcza przy zapisie: dodaj warunek, blokadę albo wersję. Kod, który może trafić na konflikt, musi umieć zacząć od nowa.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wypisz domyślny poziom izolacji bazy, jego nazwę i to, które poziomy baza obsługuje.', hint: 'getTransactionIsolation() i DatabaseMetaData.supportsTransactionIsolationLevel().', solution: X('CREATE TABLE t (a INT);', `Map<Integer, String> names = new LinkedHashMap<>();
names.put(Connection.TRANSACTION_READ_UNCOMMITTED, "READ UNCOMMITTED");
names.put(Connection.TRANSACTION_READ_COMMITTED, "READ COMMITTED");
names.put(Connection.TRANSACTION_REPEATABLE_READ, "REPEATABLE READ");
names.put(Connection.TRANSACTION_SERIALIZABLE, "SERIALIZABLE");
DatabaseMetaData info = db.getMetaData();
System.out.println("domyślny: " + names.get(info.getDefaultTransactionIsolation()));
for (var level : names.entrySet()) System.out.println(level.getKey() + " " + level.getValue() + ": " + info.supportsTransactionIsolationLevel(level.getKey()));`) },
    2: { prompt: 'Pokaż brudny odczyt: ktoś zmienia saldo i cofa. Co zobaczy druga osoba na dwóch najniższych poziomach?', hint: 'Odczytaj przed rollback() i po nim.', solution: X(konta, `String sql = "SELECT saldo FROM konta WHERE id = 1";
for (int level : new int[]{Connection.TRANSACTION_READ_UNCOMMITTED, COMMITTED}) {
    try (Connection writer = open(COMMITTED); Connection reader = open(level)) {
        run(writer, "UPDATE konta SET saldo = 999999 WHERE id = 1");
        int during = number(reader, sql);
        writer.rollback();
        System.out.println("poziom " + level + ": w trakcie " + during + ", po cofnięciu " + number(reader, sql));
    }
}
// Poziom 1 pokazał pieniądze, których nigdy nie było. PostgreSQL w ogóle na to nie pozwala.`) },
    3: { prompt: 'Odczytaj saldo dwa razy w jednej transakcji, a między odczytami zmień je z innego połączenia. Porównaj dwa poziomy.', hint: 'READ COMMITTED to kamera, REPEATABLE READ to zdjęcie.', solution: X(konta, `String sql = "SELECT saldo FROM konta WHERE id = 1";
for (int level : new int[]{COMMITTED, REPEATABLE}) {
    run(db, "UPDATE konta SET saldo = 100 WHERE id = 1");
    try (Connection reader = open(level)) {
        int first = number(reader, sql);
        run(db, "UPDATE konta SET saldo = 70 WHERE id = 1"); // od razu zatwierdzone
        System.out.println("poziom " + level + ": " + first + ", potem " + number(reader, sql)); // 2: 100 i 70, 4: 100 i 100
        reader.commit();
        System.out.println("  w nowej transakcji: " + number(reader, sql)); // 70
    }
}`) },
    4: { prompt: 'Pokaż fantom: policz konta, dodaj jedno z innego połączenia i policz jeszcze raz.', hint: 'Sprawdź oba poziomy. H2 na REPEATABLE READ fantomów nie pokazuje.', solution: X(konta, `for (int level : new int[]{COMMITTED, REPEATABLE}) {
    run(db, "DELETE FROM konta WHERE id = 3");
    try (Connection reader = open(level)) {
        int first = number(reader, "SELECT COUNT(*) FROM konta");
        run(db, "INSERT INTO konta VALUES (3, 5)");
        System.out.println("poziom " + level + ": " + first + ", potem " + number(reader, "SELECT COUNT(*) FROM konta")); // 2: 2 i 3, 4: 2 i 2
    }
}`) },
    5: { prompt: 'Zbuduj tabelę sprawdzoną w praktyce: które z trzech niespodzianek zdarzają się w H2 na każdym poziomie?', hint: 'Dla każdego poziomu wykonaj trzy próby i porównaj dwa odczyty.', solution: X(konta, `System.out.println("poziom | brudny | inny wynik | fantom");
for (int level : new int[]{1, 2, 4, 8}) {
    StringJoiner line = new StringJoiner(" | ").add(String.valueOf(level));
    for (String change : List.of("UPDATE konta SET saldo = saldo + 1 WHERE id = 1", "UPDATE konta SET saldo = saldo + 1 WHERE id = 1", "INSERT INTO konta VALUES (3, 5)")) {
        String sql = change.startsWith("INSERT") ? "SELECT COUNT(*) FROM konta" : "SELECT saldo FROM konta WHERE id = 1";
        boolean dirty = line.toString().length() == 1; // pierwsza próba: bez zatwierdzania
        try (Connection reader = open(level); Connection writer = open(COMMITTED)) {
            int first = number(reader, sql);
            run(writer, change);
            if (!dirty) writer.commit();
            line.add(first == number(reader, sql) ? "nie" : "tak");
        } // zamknięcie cofa niezatwierdzone
    }
    run(db, "DELETE FROM konta WHERE id = 3");
    System.out.println(line);
}`) },
    6: { prompt: 'Zrób raport z dwóch zapytań: sumy i liczby zamówień. Pokaż, że na niższym poziomie średnia może być bzdurą.', hint: 'Między zapytaniami ktoś dodaje duże zamówienie.', solution: X('CREATE TABLE zamowienia (nr INT PRIMARY KEY, kwota INT); INSERT INTO zamowienia VALUES (1, 100), (2, 100);', `for (int level : new int[]{COMMITTED, REPEATABLE}) {
    run(db, "DELETE FROM zamowienia WHERE nr > 2");
    try (Connection report = open(level)) {
        int count = number(report, "SELECT COUNT(*) FROM zamowienia");
        run(db, "INSERT INTO zamowienia VALUES (3, 1000)");
        int sum = number(report, "SELECT SUM(kwota) FROM zamowienia");
        System.out.println("poziom " + level + ": zamówień " + count + ", suma " + sum + ", średnia " + sum / count); // 600 albo 100
    }
}
try (Connection report = open(COMMITTED)) { // jedno zapytanie też widzi jedną chwilę
    System.out.println("jednym zapytaniem: " + number(report, "SELECT SUM(kwota) / COUNT(*) FROM zamowienia")); // 400
}`) },
    7: { prompt: 'Ustaw wyższy poziom tylko na czas jednej pracy i przywróć poprzedni, zanim połączenie wróci do puli.', hint: 'Zapamiętaj poziom, zmień, a w finally przywróć.', solution: X(konta, `System.out.println("suma: " + atLevel(db, REPEATABLE, connection -> number(connection, "SELECT SUM(saldo) FROM konta")));
System.out.println("po pracy poziom: " + db.getTransactionIsolation() + ", autocommit " + db.getAutoCommit()); // 2 i true`, `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static <T> T atLevel(Connection connection, int level, Work<T> work) throws SQLException {
    int previous = connection.getTransactionIsolation();
    connection.setTransactionIsolation(level); // przed rozpoczęciem transakcji
    connection.setAutoCommit(false);
    try {
        T result = work.run(connection);
        connection.commit();
        return result;
    } catch (SQLException | RuntimeException e) {
        connection.rollback();
        throw e;
    } finally {
        connection.setAutoCommit(true);
        connection.setTransactionIsolation(previous);
    }
}

`) },
    8: { prompt: 'Dwie osoby czytają saldo 100 i zapisują gotową liczbę. Porównaj wynik na READ COMMITTED i REPEATABLE READ.', hint: 'Na wyższym poziomie drugi UPDATE dostanie 40001.', solution: X(konta, `for (int level : new int[]{COMMITTED, REPEATABLE}) {
    run(db, "UPDATE konta SET saldo = 100 WHERE id = 1");
    try (Connection ala = open(level); Connection olek = open(level)) {
        int first = number(ala, "SELECT saldo FROM konta WHERE id = 1"), second = number(olek, "SELECT saldo FROM konta WHERE id = 1");
        run(ala, "UPDATE konta SET saldo = " + (first - 10) + " WHERE id = 1");
        ala.commit();
        System.out.println("poziom " + level + ", Olek: " + attempt(olek, "UPDATE konta SET saldo = " + (second - 20) + " WHERE id = 1"));
        olek.commit();
    }
    System.out.println("  saldo: " + number(db, "SELECT saldo FROM konta WHERE id = 1")); // 80, wypłata Ali zgubiona; potem 90, Olek musi ponowić
}`) },
    9: { prompt: 'Ponawiaj transakcję po konflikcie 40001. Odczyt i obliczenia mają być za każdym razem od nowa.', hint: 'Cała praca w pętli, nie tylko UPDATE.', solution: X(konta, `boolean[] disturbed = {false};
try (Connection olek = open(REPEATABLE)) {
    for (int attempt = 1; attempt <= 3; attempt++) {
        try {
            int balance = number(olek, "SELECT saldo FROM konta WHERE id = 1");
            if (!disturbed[0]) { // ktoś zdąży w środku pierwszej próby
                run(db, "UPDATE konta SET saldo = saldo - 10 WHERE id = 1");
                disturbed[0] = true;
            }
            run(olek, "UPDATE konta SET saldo = " + (balance - 20) + " WHERE id = 1");
            olek.commit();
            System.out.println("udało się w próbie " + attempt);
            break;
        } catch (SQLException e) {
            olek.rollback();
            if (!"40001".equals(e.getSQLState()) || attempt == 3) throw e;
            System.out.println("konflikt w próbie " + attempt);
        }
    }
}
System.out.println("saldo: " + number(db, "SELECT saldo FROM konta WHERE id = 1")); // 70, nic nie zginęło`) },
    10: { prompt: 'Na dyżurze musi zostać ktoś. Ala i Olek naraz sprawdzają, że jest ich dwoje, i oboje schodzą. Pokaż problem.', hint: 'Zmieniają różne wiersze, więc REPEATABLE READ nie widzi konfliktu.', solution: X(lekarze, `String count = "SELECT COUNT(*) FROM lekarze WHERE dyzur";
try (Connection ala = open(REPEATABLE); Connection olek = open(REPEATABLE)) {
    System.out.println("Ala widzi " + number(ala, count) + ", Olek widzi " + number(olek, count)); // 2 i 2
    System.out.println("Ala schodzi: " + attempt(ala, "UPDATE lekarze SET dyzur = FALSE WHERE imie = 'Ala'"));
    System.out.println("Olek schodzi: " + attempt(olek, "UPDATE lekarze SET dyzur = FALSE WHERE imie = 'Olek'"));
    ala.commit();
    olek.commit();
}
System.out.println("na dyżurze: " + number(db, count)); // 0!
// Ta anomalia to write skew. SERIALIZABLE w PostgreSQL przerwie jedną transakcję błędem 40001, w H2 nie.`) },
    11: { prompt: 'Napraw schodzenie z dyżuru: przed sprawdzeniem zablokuj wszystkie wiersze, od których zależy decyzja.', hint: 'SELECT … FOR UPDATE na dyżurnych, w stałej kolejności. Zliczaj w Javie.', solution: X(lekarze, `parallel(2, worker -> {
    String who = worker == 1 ? "Ala" : "Olek";
    try (Connection connection = open(COMMITTED)) {
        run(connection, "SET LOCK_TIMEOUT 5000");
        int onDuty = 0;
        try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT imie FROM lekarze WHERE dyzur ORDER BY imie FOR UPDATE")) {
            while (rows.next()) onDuty++;
        }
        if (onDuty > 1) run(connection, "UPDATE lekarze SET dyzur = FALSE WHERE imie = '" + who + "'");
        connection.commit();
    }
});
System.out.println("na dyżurze: " + number(db, "SELECT COUNT(*) FROM lekarze WHERE dyzur")); // 1, zostaje ten, kto przyszedł drugi`, ROWNO) },
    12: { prompt: 'Zabezpiecz edycję artykułu numerem wersji. Druga osoba ma dostać informację, a nie nadpisać tekst.', hint: 'WHERE id = ? AND wersja = ?. Zero zmian to konflikt.', solution: X("CREATE TABLE artykuly (id INT PRIMARY KEY, tresc VARCHAR(60), wersja INT); INSERT INTO artykuly VALUES (1, 'Szkic', 1);", `int alaVersion = number(db, "SELECT wersja FROM artykuly WHERE id = 1");
int olekVersion = number(db, "SELECT wersja FROM artykuly WHERE id = 1"); // oboje otworzyli wersję 1
System.out.println("Ala: " + save(db, 1, "Tekst Ali", alaVersion));       // zapisane
System.out.println("Olek: " + save(db, 1, "Tekst Olka", olekVersion));    // ktoś zmienił
System.out.println("Olek po odświeżeniu: " + save(db, 1, "Tekst obojga", number(db, "SELECT wersja FROM artykuly WHERE id = 1")));
System.out.println("wersja: " + number(db, "SELECT wersja FROM artykuly WHERE id = 1")); // 3`, `static String save(Connection connection, int id, String text, int version) throws SQLException {
    try (PreparedStatement update = connection.prepareStatement("UPDATE artykuly SET tresc = ?, wersja = wersja + 1 WHERE id = ? AND wersja = ?")) {
        update.setString(1, text);
        update.setInt(2, id);
        update.setInt(3, version);
        return update.executeUpdate() == 1 ? "zapisane" : "ktoś zmienił artykuł, odśwież";
    }
}

`) },
    13: { prompt: 'Przy konflikcie wersji połącz zmiany różnych pól, a pytaj tylko wtedy, gdy obie osoby zmieniły to samo.', hint: 'Porównaj trzy stany: początkowy, w bazie i z formularza.', solution: A('', `Map<String, String> start = Map.of("imie", "Ala", "telefon", "111", "miasto", "Opole");
Map<String, String> inDatabase = Map.of("imie", "Ala", "telefon", "222", "miasto", "Opole"); // ktoś zmienił telefon
for (Map<String, String> form : List.of(Map.of("imie", "Ala", "telefon", "111", "miasto", "Kielce"), Map.of("imie", "Ala", "telefon", "333", "miasto", "Opole"))) {
    Map<String, String> merged = new TreeMap<>();
    List<String> conflicts = new ArrayList<>();
    for (String field : start.keySet()) {
        boolean mine = !form.get(field).equals(start.get(field)), theirs = !inDatabase.get(field).equals(start.get(field));
        if (mine && theirs && !form.get(field).equals(inDatabase.get(field))) conflicts.add(field);
        merged.put(field, mine ? form.get(field) : inDatabase.get(field));
    }
    System.out.println(conflicts.isEmpty() ? "połączone: " + merged : "zapytaj o pole: " + conflicts);
}`) },
    14: { prompt: 'Zablokuj wiersz przez FOR UPDATE. Sprawdź, co może druga osoba: zwykły odczyt, odczyt z blokadą i zmianę innego wiersza.', hint: 'Czekanie skończy się po 300 ms kodem HYT00.', solution: X(konta, `try (Connection ala = open(COMMITTED); Connection olek = open(COMMITTED)) {
    System.out.println("Ala blokuje, saldo " + number(ala, "SELECT saldo FROM konta WHERE id = 1 FOR UPDATE"));
    System.out.println("Olek czyta: " + number(olek, "SELECT saldo FROM konta WHERE id = 1")); // 100, bez czekania
    System.out.println("Olek zmienia ten wiersz: " + attempt(olek, "UPDATE konta SET saldo = 0 WHERE id = 1")); // HYT00
    System.out.println("Olek zmienia inny: " + attempt(olek, "UPDATE konta SET saldo = 0 WHERE id = 2"));
    ala.commit();
    System.out.println("po COMMIT Ali: " + attempt(olek, "UPDATE konta SET saldo = 0 WHERE id = 1"));
}`) },
    15: { prompt: 'Zamień czekanie na natychmiastową odpowiedź „ktoś właśnie to edytuje”. Zmierz różnicę.', hint: 'FOR UPDATE NOWAIT.', solution: X(konta, `try (Connection ala = open(COMMITTED); Connection olek = open(COMMITTED)) {
    number(ala, "SELECT saldo FROM konta WHERE id = 1 FOR UPDATE");
    for (String ending : List.of("FOR UPDATE", "FOR UPDATE NOWAIT")) {
        long start = System.nanoTime();
        try {
            number(olek, "SELECT saldo FROM konta WHERE id = 1 " + ending);
        } catch (SQLException e) {
            long ms = (System.nanoTime() - start) / 1_000_000;
            System.out.println(ending + ": ktoś właśnie to edytuje, " + (ms >= 250 ? "odpowiedź po chwili" : "odpowiedź od razu"));
        }
        olek.rollback();
    }
}`) },
    16: { prompt: 'Trzej pracownicy biorą zadania z jednej tabeli. Nikt nie może wziąć cudzego ani czekać.', hint: 'FOR UPDATE SKIP LOCKED i jedno zadanie na transakcję.', solution: X('CREATE TABLE zadania (id INT PRIMARY KEY, kto INT); INSERT INTO zadania SELECT x, NULL FROM SYSTEM_RANGE(1, 30);\nCREATE TABLE dziennik (zadanie INT);', `parallel(3, worker -> {
    try (Connection connection = open(COMMITTED)) {
        while (true) {
            int task = number(connection, "SELECT id FROM zadania WHERE kto IS NULL ORDER BY id FETCH FIRST 1 ROW ONLY FOR UPDATE SKIP LOCKED");
            if (task == -1) {
                connection.rollback();
                if (number(connection, "SELECT COUNT(*) FROM zadania WHERE kto IS NULL") == 0) return;
                connection.rollback();
                continue; // ostatnie zadania trzyma ktoś inny
            }
            Thread.sleep(2); // praca
            run(connection, "INSERT INTO dziennik VALUES (" + task + ")");
            run(connection, "UPDATE zadania SET kto = " + worker + " WHERE id = " + task);
            connection.commit();
        }
    }
});
System.out.println("wykonań: " + number(db, "SELECT COUNT(*) FROM dziennik") + ", różnych zadań: " + number(db, "SELECT COUNT(DISTINCT zadanie) FROM dziennik")); // 30 i 30
System.out.println("pracowało osób: " + number(db, "SELECT COUNT(DISTINCT kto) FROM zadania"));`, ROWNO) },
    17: { prompt: 'Doprowadź do zakleszczenia: dwie transakcje blokują dwa konta w odwrotnej kolejności. Co zrobi baza?', hint: 'Spotkanie po pierwszym UPDATE zapewni CyclicBarrier.', solution: X(konta, `CyclicBarrier bothHoldOne = new CyclicBarrier(2);
List<String> results = Collections.synchronizedList(new ArrayList<>());
parallel(2, worker -> {
    try (Connection connection = open(COMMITTED)) {
        run(connection, "SET LOCK_TIMEOUT 5000");
        run(connection, "UPDATE konta SET saldo = saldo + 1 WHERE id = " + worker);
        bothHoldOne.await();
        String result = attempt(connection, "UPDATE konta SET saldo = saldo + 1 WHERE id = " + (3 - worker));
        if (result.startsWith("odmowa")) connection.rollback();
        else connection.commit();
        results.add(result);
    }
});
Collections.sort(results);
System.out.println(results); // [odmowa 40001, zmieniono 1]: jedna osoba przerwana, druga skończyła
System.out.println("suma: " + number(db, "SELECT SUM(saldo) FROM konta")); // 152`, ROWNO) },
    18: { prompt: 'Zrób setki przelewów w obie strony z czterech wątków bez jednego zakleszczenia.', hint: 'Najpierw zawsze zmieniaj konto o mniejszym numerze.', solution: X(konta.replace('(1, 100), (2, 50)', '(1, 10000), (2, 10000)'), `AtomicInteger failed = new AtomicInteger();
parallel(4, worker -> {
    int from = worker % 2 + 1, to = 3 - from; // połowa w jedną stronę, połowa w drugą
    try (Connection connection = open(COMMITTED)) {
        run(connection, "SET LOCK_TIMEOUT 10000");
        for (int i = 0; i < 100; i++) {
            try {
                for (int id = Math.min(from, to); id <= Math.max(from, to); id++) { // stała kolejność
                    run(connection, "UPDATE konta SET saldo = saldo + " + (id == from ? -1 : 1) + " WHERE id = " + id);
                }
                connection.commit();
            } catch (SQLException e) {
                connection.rollback();
                failed.incrementAndGet();
            }
        }
    }
});
System.out.println("nieudane: " + failed + ", suma: " + number(db, "SELECT SUM(saldo) FROM konta")); // 0 i 20000`, ROWNO) },
    19: { prompt: 'Dwie osoby zakładają ten sam login. Sprawdź, czy wcześniejszy SELECT pomaga i co naprawdę zatrzymuje drugą.', hint: 'Obie widzą zero wierszy. Zadziała klucz.', solution: X('CREATE TABLE osoby (login VARCHAR(20) PRIMARY KEY);', `AtomicInteger sawFree = new AtomicInteger();
CyclicBarrier bothChecked = new CyclicBarrier(2);
List<String> results = Collections.synchronizedList(new ArrayList<>());
parallel(2, worker -> {
    try (Connection connection = open(COMMITTED)) {
        run(connection, "SET LOCK_TIMEOUT 5000");
        if (number(connection, "SELECT COUNT(*) FROM osoby WHERE login = 'kot'") == 0) sawFree.incrementAndGet();
        bothChecked.await();
        String result = attempt(connection, "INSERT INTO osoby VALUES ('kot')"); // druga osoba czeka na decyzję pierwszej
        connection.commit();
        results.add(result);
    }
});
Collections.sort(results);
System.out.println("uznało login za wolny: " + sawFree + ", wynik: " + results); // 2, [odmowa 23505, zmieniono 1]`, ROWNO) },
    20: { prompt: 'Zwiększaj licznik z czterech wątków na trzy sposoby: odczyt i zapis, FOR UPDATE, licznik = licznik + 1.', hint: 'Powinno wyjść 400. Pierwszy sposób coś zgubi.', solution: X('CREATE TABLE liczniki (id INT PRIMARY KEY, ile INT); INSERT INTO liczniki VALUES (1, 0);', `for (String way : List.of("odczyt i zapis", "FOR UPDATE", "ile = ile + 1")) {
    run(db, "UPDATE liczniki SET ile = 0");
    parallel(4, worker -> {
        try (Connection connection = open(COMMITTED)) {
            run(connection, "SET LOCK_TIMEOUT 10000");
            for (int i = 0; i < 100; i++) {
                if (way.startsWith("ile")) {
                    run(connection, "UPDATE liczniki SET ile = ile + 1 WHERE id = 1");
                } else {
                    int value = number(connection, "SELECT ile FROM liczniki WHERE id = 1" + (way.startsWith("FOR") ? " FOR UPDATE" : ""));
                    run(connection, "UPDATE liczniki SET ile = " + (value + 1) + " WHERE id = 1");
                }
                connection.commit();
            }
        }
    });
    int result = number(db, "SELECT ile FROM liczniki");
    System.out.println(way + ": " + (result == 400 ? "400, dobrze" : "mniej niż 400, zgubione zapisy"));
}`, ROWNO) },
    21: { prompt: 'Ten sam licznik zabezpiecz poziomem REPEATABLE READ z ponawianiem. Policz konflikty.', hint: 'Łap 40001 i HYT00, cofaj i zaczynaj od odczytu.', solution: X('CREATE TABLE liczniki (id INT PRIMARY KEY, ile INT); INSERT INTO liczniki VALUES (1, 0);', `AtomicInteger conflicts = new AtomicInteger();
parallel(4, worker -> {
    try (Connection connection = open(REPEATABLE)) {
        for (int done = 0; done < 50; ) {
            try {
                int value = number(connection, "SELECT ile FROM liczniki WHERE id = 1");
                run(connection, "UPDATE liczniki SET ile = " + (value + 1) + " WHERE id = 1");
                connection.commit();
                done++;
            } catch (SQLException e) {
                connection.rollback();
                if (!List.of("40001", "HYT00").contains(e.getSQLState())) throw e;
                conflicts.incrementAndGet();
            }
        }
    }
});
System.out.println("licznik: " + number(db, "SELECT ile FROM liczniki")); // 200
System.out.println("były konflikty: " + (conflicts.get() > 0) + ", każdy kosztował powtórkę");`, ROWNO) },
    22: { prompt: 'Dwadzieścia osób kupuje naraz pięć ostatnich biletów. Sprzedaj dokładnie pięć.', hint: 'UPDATE z warunkiem wolne > 0 i INSERT biletu w tej samej transakcji.', solution: X('CREATE TABLE koncerty (id INT PRIMARY KEY, wolne INT); INSERT INTO koncerty VALUES (1, 5);\nCREATE TABLE bilety (osoba INT);', `AtomicInteger refused = new AtomicInteger();
parallel(20, person -> {
    try (Connection connection = open(COMMITTED)) {
        run(connection, "SET LOCK_TIMEOUT 10000");
        if (run(connection, "UPDATE koncerty SET wolne = wolne - 1 WHERE id = 1 AND wolne > 0") == 1) {
            run(connection, "INSERT INTO bilety VALUES (" + person + ")");
            connection.commit();
        } else {
            connection.rollback();
            refused.incrementAndGet();
        }
    }
});
System.out.println("bilety: " + number(db, "SELECT COUNT(*) FROM bilety") + ", odmowy: " + refused + ", wolne: " + number(db, "SELECT wolne FROM koncerty")); // 5, 15, 0`, ROWNO) },
    23: { prompt: 'Zarezerwuj miejsce na 10 minut na czas płacenia, bez trzymania transakcji. Wygasłą rezerwację może przejąć ktoś inny.', hint: 'Kolumny kto i do_kiedy. Warunek: wolne, wygasłe albo moje.', solution: X('CREATE TABLE miejsca (nr INT PRIMARY KEY, kto VARCHAR(20), do_kiedy TIMESTAMP); INSERT INTO miejsca (nr) VALUES (12);', `System.out.println("Ala 12:00: " + hold(db, 12, "Ala", LocalDateTime.of(2026, 5, 1, 12, 0)));
System.out.println("Olek 12:05: " + hold(db, 12, "Olek", LocalDateTime.of(2026, 5, 1, 12, 5)));   // zajęte
System.out.println("Ala 12:08: " + hold(db, 12, "Ala", LocalDateTime.of(2026, 5, 1, 12, 8)));     // przedłuża do 12:18
System.out.println("Olek 12:11: " + hold(db, 12, "Olek", LocalDateTime.of(2026, 5, 1, 12, 11))); // nadal zajęte
System.out.println("Olek 12:18: " + hold(db, 12, "Olek", LocalDateTime.of(2026, 5, 1, 12, 18))); // przejmuje`, `static boolean hold(Connection connection, int seat, String who, LocalDateTime now) throws SQLException {
    try (PreparedStatement update = connection.prepareStatement(
            "UPDATE miejsca SET kto = ?, do_kiedy = ? WHERE nr = ? AND (kto IS NULL OR do_kiedy <= ? OR kto = ?)")) {
        update.setString(1, who);
        update.setObject(2, now.plusMinutes(10));
        update.setInt(3, seat);
        update.setObject(4, now);
        update.setString(5, who);
        return update.executeUpdate() == 1;
    }
}

`) },
    24: { prompt: 'Trzy kopie aplikacji budzą się o tej samej porze. Nocne zadanie ma wykonać tylko jedna.', hint: 'Wpis na dany dzień z kluczem głównym (zadanie, dzień).', solution: X('CREATE TABLE uruchomienia (zadanie VARCHAR(30), dzien DATE, kopia INT, PRIMARY KEY (zadanie, dzien));', `AtomicInteger executed = new AtomicInteger();
for (String day : List.of("2026-05-01", "2026-05-02")) {
    parallel(3, copy -> {
        try (Connection connection = open(COMMITTED)) {
            run(connection, "SET LOCK_TIMEOUT 5000");
            String result = attempt(connection, "INSERT INTO uruchomienia VALUES ('faktury', '" + day + "', " + copy + ")");
            if (result.equals("zmieniono 1")) {
                executed.incrementAndGet(); // tu właściwa praca
                connection.commit();
            } else {
                connection.rollback();      // 23505: ktoś już to robi albo zrobił
            }
        }
    });
}
System.out.println("dwa dni, wykonań: " + executed); // 2
// Gdy praca padnie, ROLLBACK usunie wpis i inna kopia będzie mogła spróbować.`, ROWNO) },
    25: { prompt: 'Zmierz 400 zwiększeń jednego licznika z czterech wątków: blokada FOR UPDATE i numer wersji z ponawianiem.', hint: 'Przy tłoku na jednym wierszu wersja oznacza wiele powtórek.', solution: X('CREATE TABLE liczniki (id INT PRIMARY KEY, ile INT, wersja INT); INSERT INTO liczniki VALUES (1, 0, 0);', `for (boolean lock : new boolean[]{true, false}) {
    run(db, "UPDATE liczniki SET ile = 0, wersja = 0");
    AtomicInteger repeats = new AtomicInteger();
    long start = System.nanoTime();
    parallel(4, worker -> {
        try (Connection connection = open(COMMITTED)) {
            run(connection, "SET LOCK_TIMEOUT 10000");
            for (int done = 0; done < 100; ) {
                int version = number(connection, "SELECT wersja FROM liczniki WHERE id = 1" + (lock ? " FOR UPDATE" : ""));
                int changed = run(connection, "UPDATE liczniki SET ile = ile + 1, wersja = wersja + 1 WHERE id = 1 AND wersja = " + version);
                connection.commit();
                if (changed == 1) done++;
                else repeats.incrementAndGet();
            }
        }
    });
    System.out.println((lock ? "blokada: " : "wersja: ") + number(db, "SELECT ile FROM liczniki") + " zwiększeń, powtórek " + repeats + ", " + (System.nanoTime() - start) / 1_000_000 + " ms");
}
// Tu powtórka jest bardzo tania, więc wersja może wygrać z czekaniem. Gdy praca przed zapisem trwa sekundę, setki powtórek zabolą.
// Gdy każdy zmienia inny wiersz, powtórek nie ma wcale.`, ROWNO) },
    26: { prompt: 'Sprawdź, kiedy powstaje „zdjęcie” na REPEATABLE READ: przy rozpoczęciu transakcji czy przy pierwszym odczycie.', hint: 'Zmień saldo po setAutoCommit(false), ale przed pierwszym SELECT.', solution: X(konta, `String sql = "SELECT saldo FROM konta WHERE id = 1";
try (Connection reader = open(REPEATABLE)) {
    run(db, "UPDATE konta SET saldo = 70 WHERE id = 1");
    System.out.println("pierwszy odczyt: " + number(reader, sql)); // 70: zdjęcia jeszcze nie było
    run(db, "UPDATE konta SET saldo = 40 WHERE id = 1");
    System.out.println("drugi odczyt: " + number(reader, sql));    // 70: zdjęcie już jest
    reader.commit();
    System.out.println("po COMMIT: " + number(reader, sql));       // 40
}`) },
    27: { prompt: 'Sprawdź, co widzisz na REPEATABLE READ po własnej zmianie i po cudzej.', hint: 'Zdjęcie nie obejmuje cudzych zmian, ale własne tak.', solution: X(konta, `try (Connection me = open(REPEATABLE)) {
    System.out.println("początek: " + number(me, "SELECT SUM(saldo) FROM konta"));      // 150
    run(db, "UPDATE konta SET saldo = 1000 WHERE id = 2");                             // ktoś inny
    run(me, "UPDATE konta SET saldo = 90 WHERE id = 1");                               // ja
    System.out.println("moja zmiana tak, cudza nie: " + number(me, "SELECT SUM(saldo) FROM konta")); // 140
    me.commit();
    System.out.println("naprawdę w bazie: " + number(me, "SELECT SUM(saldo) FROM konta"));           // 1090
}`) },
    28: { prompt: 'Eksportuj dane stronami, gdy ktoś w tym czasie usuwa wiersze. Porównaj OFFSET na obu poziomach.', hint: 'Usunięcie z pierwszej strony przesuwa dalsze wiersze.', solution: X('CREATE TABLE t (nr INT PRIMARY KEY);', `for (int level : new int[]{COMMITTED, REPEATABLE}) {
    run(db, "DELETE FROM t; INSERT INTO t SELECT x FROM SYSTEM_RANGE(1, 9)");
    List<Integer> exported = new ArrayList<>();
    try (Connection export = open(level)) {
        for (int page = 0; page < 3; page++) {
            try (Statement statement = export.createStatement(); ResultSet rows = statement.executeQuery("SELECT nr FROM t ORDER BY nr LIMIT 3 OFFSET " + page * 3)) {
                while (rows.next()) exported.add(rows.getInt(1));
            }
            if (page == 0) run(db, "DELETE FROM t WHERE nr = 1");
        }
    }
    System.out.println("poziom " + level + ": " + exported); // 2: brakuje 4, 4: komplet
}
// Na niższym poziomie pomaga też WHERE nr > ostatni zamiast OFFSET.`) },
    29: { prompt: 'Napisz test, który wykrywa wyścig: uruchom wypłatę wiele razy naraz i sprawdź regułę „saldo i wypłaty dają 100”.', hint: 'Tę samą próbę puść na wersji niebezpiecznej i bezpiecznej.', solution: X('CREATE TABLE konta (id INT PRIMARY KEY, saldo INT); CREATE TABLE wyplaty (kwota INT);', `for (boolean safe : new boolean[]{false, true}) {
    boolean broken = false;
    for (int round = 0; round < 20 && !broken; round++) {
        run(db, "DELETE FROM konta; DELETE FROM wyplaty; INSERT INTO konta VALUES (1, 100)");
        parallel(8, worker -> {
            try (Connection connection = open(COMMITTED)) {
                run(connection, "SET LOCK_TIMEOUT 10000");
                withdraw(connection, 30, safe);
                connection.commit();
            }
        });
        broken = number(db, "SELECT saldo + (SELECT COALESCE(SUM(kwota), 0) FROM wyplaty) FROM konta") != 100;
    }
    System.out.println((safe ? "bezpieczna: " : "niebezpieczna: ") + (broken ? "test wykrył błąd" : "20 rund bez błędu"));
}`, ROWNO + `static void withdraw(Connection connection, int amount, boolean safe) throws Exception {
    boolean ok;
    if (safe) {
        ok = run(connection, "UPDATE konta SET saldo = saldo - " + amount + " WHERE id = 1 AND saldo >= " + amount) == 1;
    } else {
        int balance = number(connection, "SELECT saldo FROM konta WHERE id = 1");
        Thread.sleep(1); // dłuższa przerwa ułatwia złapanie wyścigu
        ok = balance >= amount;
        if (ok) run(connection, "UPDATE konta SET saldo = " + (balance - amount) + " WHERE id = 1");
    }
    if (ok) run(connection, "INSERT INTO wyplaty VALUES (" + amount + ")");
}

`) },
    30: { prompt: 'Sprzedaj 10 biletów: najwyżej 2 na osobę i nie więcej niż jest miejsc. Każda z 6 osób klika 5 razy naraz.', hint: 'Limit osoby liczysz z wielu wierszy, więc zablokuj wiersz osoby. Kolejność blokad: osoba, potem koncert.', solution: X('CREATE TABLE osoby (id INT PRIMARY KEY); INSERT INTO osoby SELECT x FROM SYSTEM_RANGE(1, 6);\nCREATE TABLE koncerty (id INT PRIMARY KEY, wolne INT); INSERT INTO koncerty VALUES (1, 10);\nCREATE TABLE bilety (osoba INT, koncert INT);', `AtomicInteger sold = new AtomicInteger(), limit = new AtomicInteger(), none = new AtomicInteger();
parallel(30, click -> {
    int person = click % 6 + 1;
    try (Connection connection = open(COMMITTED)) {
        run(connection, "SET LOCK_TIMEOUT 10000");
        number(connection, "SELECT id FROM osoby WHERE id = " + person + " FOR UPDATE"); // kliknięcia jednej osoby idą po kolei
        if (number(connection, "SELECT COUNT(*) FROM bilety WHERE osoba = " + person) >= 2) {
            limit.incrementAndGet();
        } else if (run(connection, "UPDATE koncerty SET wolne = wolne - 1 WHERE id = 1 AND wolne > 0") == 0) {
            none.incrementAndGet();
        } else {
            run(connection, "INSERT INTO bilety VALUES (" + person + ", 1)");
            sold.incrementAndGet();
        }
        connection.commit();
    }
});
System.out.println("sprzedane: " + sold + ", odmowy razem: " + (limit.get() + none.get())); // 10 i 20
System.out.println("najwięcej na osobę: " + number(db, "SELECT MAX(ile) FROM (SELECT COUNT(*) AS ile FROM bilety GROUP BY osoba) t")); // 2
System.out.println("wolne: " + number(db, "SELECT wolne FROM koncerty")); // 0`, ROWNO) },
  },
  quiz: {
    1: Q('A', 'Co ustala poziom izolacji?', ['Które cudze zmiany zobaczy Twoja transakcja', 'Kto ma dostęp do tabeli', 'Ile trwa COMMIT', 'Ile osób może połączyć się z bazą naraz'], 'Dotyczy zmian innych transakcji. Własne widzisz na każdym poziomie.'),
    2: Q('C', 'Jaki poziom jest domyślny w H2, PostgreSQL i Oracle?', ['READ UNCOMMITTED', 'SERIALIZABLE', 'READ COMMITTED', 'REPEATABLE READ na każdej tabeli'], 'MySQL jest wyjątkiem: tam domyślnie działa REPEATABLE READ.'),
    3: Q('D', 'Co to jest brudny odczyt?', ['Odczyt pustych pól', 'Odczyt bez indeksu', 'Dwa takie same wiersze', 'Odczyt zmiany, której nikt nie zatwierdził'], 'Jeśli tamta osoba zrobi ROLLBACK, użyjesz danych, których nigdy nie było.'),
    4: Q('C', 'Co to jest „inny wynik” (non-repeatable read)?', ['Dwa błędy z rzędu', 'Wynik bez ORDER BY', 'Ten sam wiersz ma przy drugim odczycie inną wartość', 'Zapytanie, którego nie da się powtórzyć w konsoli'], 'Między odczytami ktoś zmienił wiersz i zatwierdził.'),
    5: Q('D', 'Co to jest fantom?', ['Usunięta tabela', 'Wiersz z NULL', 'Wiersz zapisany dwa razy', 'Nowy wiersz, który pojawił się przy drugim odczycie'], 'Zmienia się zbiór wierszy pasujących do warunku, a nie wartość jednego z nich.'),
    6: Q('C', 'Który poziom jest najsłabszy?', ['SERIALIZABLE', 'READ COMMITTED', 'READ UNCOMMITTED', 'REPEATABLE READ'], 'Pozwala nawet na brudny odczyt. PostgreSQL traktuje go tak jak READ COMMITTED.'),
    7: Q('D', 'Który poziom jest najsilniejszy?', ['READ COMMITTED', 'REPEATABLE READ', 'READ UNCOMMITTED', 'SERIALIZABLE'], 'Wynik ma być taki, jakby transakcje szły jedna po drugiej.'),
    8: Q('B', 'Jak ustawić poziom w JDBC?', ['setIsolation("HIGH")', 'connection.setTransactionIsolation(…)', 'statement.setLevel(4)', 'Parametrem metody executeQuery()'], 'Podajesz stałą z klasy Connection, np. TRANSACTION_REPEATABLE_READ.'),
    9: Q('B', 'Która stała oznacza najsilniejszy poziom?', ['TRANSACTION_MAX', 'TRANSACTION_SERIALIZABLE', 'TRANSACTION_REPEATABLE_READ', 'TRANSACTION_NONE'], 'TRANSACTION_NONE znaczy, że sterownik w ogóle nie obsługuje transakcji.'),
    10: Q('A', 'Czy REPEATABLE READ chroni przed inną wartością przy drugim odczycie?', ['Tak', 'Nie', 'Tylko w Oracle', 'Tylko wtedy, gdy wiersz ma indeks'], 'Od tego pochodzi nazwa: odczyt da się powtórzyć z tym samym wynikiem.'),
    11: D('D', 'Co zwróci ostatni SELECT?', ['100', 'Nic', '30', '70'], 'Na READ COMMITTED każde zapytanie widzi najnowsze zatwierdzone dane, a B już zatwierdził.', 2, 'A: SELECT saldo FROM konta WHERE id = 1;\nB: UPDATE konta SET saldo = 70 WHERE id = 1;\nB: COMMIT;\nA: SELECT saldo FROM konta WHERE id = 1'),
    12: D('A', 'Co zwróci ostatni SELECT?', ['100', '70', 'Nic', '170'], 'Pierwszy odczyt zrobił „zdjęcie”. Zmiany B zobaczysz dopiero w następnej transakcji.', 4, 'A: SELECT saldo FROM konta WHERE id = 1;\nB: UPDATE konta SET saldo = 70 WHERE id = 1;\nB: COMMIT;\nA: SELECT saldo FROM konta WHERE id = 1'),
    13: D('A', 'B jeszcze nie zatwierdził. Co zobaczy A?', ['100', '70', 'Nic', 'Czeka na COMMIT transakcji B'], 'Zwykły odczyt bierze ostatnią zatwierdzoną wersję i nie czeka na piszącego.', 2, 'B: UPDATE konta SET saldo = 70 WHERE id = 1;\nA: SELECT saldo FROM konta WHERE id = 1'),
    14: D('C', 'H2: B jeszcze nie zatwierdził. Co zobaczy A?', ['100', 'Nic', '70', 'Błąd zajętego wiersza'], 'To brudny odczyt. Po ROLLBACK w B wartość 70 nigdy nie istniała.', 1, 'B: UPDATE konta SET saldo = 70 WHERE id = 1;\nA: SELECT saldo FROM konta WHERE id = 1'),
    15: D('D', 'Co zwróci ostatni SELECT?', ['2', '1', '0', '3'], 'Pojawił się fantom: nowy wiersz między dwoma odczytami jednej transakcji.', 2, 'A: SELECT COUNT(*) FROM konta;\nB: INSERT INTO konta VALUES (3, 5);\nB: COMMIT;\nA: SELECT COUNT(*) FROM konta'),
    16: D('B', 'H2 lub PostgreSQL. Co zwróci ostatni SELECT?', ['3', '2', '1', '0'], 'Standard pozwala tu na fantomy, ale te bazy czytają całą transakcję z jednego „zdjęcia”.', 4, 'A: SELECT COUNT(*) FROM konta;\nB: INSERT INTO konta VALUES (3, 5);\nB: COMMIT;\nA: SELECT COUNT(*) FROM konta'),
    17: D('C', 'Oboje odczytali 100 i zapisują gotową liczbę. Ile zostanie?', ['70', '90', '80', '100'], 'B nadpisał wypłatę A. Powinno zostać 70, a zgubiło się 10.', 2, 'A: SELECT saldo FROM konta WHERE id = 1;\nB: SELECT saldo FROM konta WHERE id = 1;\nA: UPDATE konta SET saldo = 90 WHERE id = 1;\nA: COMMIT;\nB: UPDATE konta SET saldo = 80 WHERE id = 1;\nB: COMMIT;\nA: SELECT saldo FROM konta WHERE id = 1'),
    18: D('B', 'Co się stanie przy ostatnim poleceniu w H2 i PostgreSQL?', ['Saldo będzie 80', 'Błąd 40001', 'Zero zmienionych wierszy', 'Zapis poczeka na następny COMMIT'], 'Wiersz zmienił się po „zdjęciu” B. Baza przerywa, zamiast zgubić wypłatę. Ponów transakcję.', 4, 'A: SELECT saldo FROM konta WHERE id = 1;\nB: SELECT saldo FROM konta WHERE id = 1;\nA: UPDATE konta SET saldo = 90 WHERE id = 1;\nA: COMMIT;\nB: UPDATE konta SET saldo = 80 WHERE id = 1', [k], { ocz: 'BLAD 40001' }),
    19: D('A', 'Tym razem liczy baza. Ile zostanie?', ['70', '80', '90', '100'], 'saldo - 20 liczy się od najnowszej wartości 90, więc nic nie ginie.', 2, 'A: UPDATE konta SET saldo = saldo - 10 WHERE id = 1;\nA: COMMIT;\nB: UPDATE konta SET saldo = saldo - 20 WHERE id = 1;\nB: COMMIT;\nA: SELECT saldo FROM konta WHERE id = 1'),
    20: D('A', 'A trzyma blokadę. Co zrobi B?', ['Poczeka, a po czasie dostanie błąd', 'Zmieni wiersz od razu', 'Zmieni zero wierszy', 'Odbierze blokadę transakcji A'], 'FOR UPDATE blokuje zmianę wiersza do końca transakcji A.', 2, 'A: SELECT saldo FROM konta WHERE id = 1 FOR UPDATE;\nB: UPDATE konta SET saldo = 0 WHERE id = 1', [k], { ocz: 'BLAD HYT00' }),
    21: D('B', 'A trzyma blokadę, a B tylko czyta. Co zobaczy?', ['Nic', '100', 'Czeka', 'Błąd zajętego wiersza'], 'Zwykły SELECT nie czeka na blokadę wiersza. Dopiero SELECT … FOR UPDATE by czekał.', 2, 'A: SELECT saldo FROM konta WHERE id = 1 FOR UPDATE;\nB: SELECT saldo FROM konta WHERE id = 1'),
    22: D('D', 'A zablokował zadanie 1. Które weźmie B?', ['1', 'Żadnego, bo czeka', '1 i 2', '2'], 'SKIP LOCKED pomija zajęte wiersze, więc pracownicy się nie blokują.', 2, 'A: SELECT id FROM zadania WHERE id = 1 FOR UPDATE;\nB: SELECT id FROM zadania ORDER BY id FETCH FIRST 1 ROW ONLY FOR UPDATE SKIP LOCKED', [tab('zadania', 'id INT PRIMARY KEY', [[1], [2], [3]])]),
    23: D('B', 'Dwoje na dyżurze, każde sprawdza liczbę i schodzi. Ile osób zostanie?', ['1', '0', '2', 'Błąd 40001 w transakcji B'], 'Zmieniają różne wiersze, więc konfliktu nie widać. To write skew.', 4, 'A: SELECT COUNT(*) FROM lekarze WHERE dyzur;\nB: SELECT COUNT(*) FROM lekarze WHERE dyzur;\nA: UPDATE lekarze SET dyzur = FALSE WHERE imie = \'Ala\';\nB: UPDATE lekarze SET dyzur = FALSE WHERE imie = \'Olek\';\nA: COMMIT;\nB: COMMIT;\nA: SELECT COUNT(*) FROM lekarze WHERE dyzur', [tab('lekarze', 'imie VARCHAR(20) PRIMARY KEY, dyzur BOOLEAN', [['Ala', true], ['Olek', true]])]),
    24: D('B', 'Zapis z numerem wersji. Co zobaczy ostatni SELECT?', ['tekst B', 'tekst A', 'szkic', 'tekst A i tekst B'], 'B zmienił zero wierszy, bo wersja to już 2. Aplikacja powinna to zauważyć i powiedzieć osobie B.', 2, "A: UPDATE artykuly SET tresc = 'tekst A', wersja = 2 WHERE wersja = 1;\nA: COMMIT;\nB: UPDATE artykuly SET tresc = 'tekst B', wersja = 2 WHERE wersja = 1;\nB: COMMIT;\nA: SELECT tresc FROM artykuly", [tab('artykuly', 'tresc VARCHAR(20), wersja INT', [['szkic', 1]])]),
    25: D('B', 'Ostatni bilet i dwie osoby. Ile będzie wolnych?', ['-1', '0', '1', '2'], 'Drugi UPDATE nie pasuje do warunku i zmienia zero wierszy. Po tym poznasz brak miejsc.', 2, 'A: UPDATE koncerty SET wolne = wolne - 1 WHERE wolne > 0;\nA: COMMIT;\nB: UPDATE koncerty SET wolne = wolne - 1 WHERE wolne > 0;\nB: COMMIT;\nA: SELECT wolne FROM koncerty', [tab('koncerty', 'id INT, wolne INT', [[1, 1]])]),
    26: D('A', 'Kiedy powstaje „zdjęcie”? Co zwróci SELECT w A?', ['70', '100', 'Nic', '30'], 'A nic wcześniej nie czytała. Zdjęcie powstaje przy pierwszym zapytaniu, a nie na początku transakcji.', 4, 'B: UPDATE konta SET saldo = 70 WHERE id = 1;\nB: COMMIT;\nA: SELECT saldo FROM konta WHERE id = 1'),
    27: Q('C', 'Kiedy ustawić poziom izolacji?', ['Po COMMIT', 'Po pierwszym SELECT', 'Przed pierwszym zapytaniem transakcji', 'W dowolnej chwili przed końcem transakcji'], 'PostgreSQL odmówi zmiany po pierwszym zapytaniu, a w innych bazach skutek bywa różny.'),
    28: Q('D', 'Ustawiono SERIALIZABLE i połączenie wróciło do puli. Co grozi?', ['Nic', 'Pula się zamknie', 'Baza zmieni domyślny poziom', 'Następny kod pobierze połączenie z tym poziomem'], 'Dobre pule przywracają ustawienie, ale przy własnym kodzie zrób to w finally.'),
    29: Q('C', 'Raport składa się z trzech zapytań i liczby mają się zgadzać. Jaki poziom?', ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'Dowolny, jeśli raport ma ORDER BY'], 'Wszystkie trzy zobaczą tę samą chwilę.'),
    30: Q('B', 'Jedno zapytanie SELECT na READ COMMITTED. Czy może pomieszać dwie chwile w PostgreSQL?', ['Tak, zawsze', 'Nie, widzi stan z początku zapytania', 'Tak, przy JOIN', 'Tak, gdy trwa dłużej niż sekundę'], 'Dlatego sumę i liczbę warto policzyć w jednym zapytaniu.'),
    31: Q('A', 'Co zrobić po błędzie 40001?', ['Cofnąć i powtórzyć całą transakcję', 'Zignorować', 'Powtórzyć ostatni UPDATE', 'Zmienić typ kolumny, której dotyczył konflikt'], 'Odczytane dane są nieaktualne, więc decyzję trzeba podjąć od nowa.'),
    32: Q('D', 'Czemu ponawianie ma mieć limit prób?', ['Baza liczy próby', 'Każda próba usuwa dane', 'Java tego wymaga', 'Przy dużym tłoku pętla mogłaby nie skończyć się nigdy'], 'Kilka prób z krótką, losową przerwą. Potem uczciwy komunikat.'),
    33: Q('C', 'Czemu nie ustawić SERIALIZABLE wszędzie?', ['Nie działa z JOIN', 'Usuwa indeksy', 'Więcej przerwanych transakcji i powtórek', 'Zabrania używania SELECT w aplikacji'], 'Każda transakcja musiałaby umieć się powtórzyć, nawet ta, której nic nie grozi.'),
    34: Q('D', 'Jak PostgreSQL realizuje SERIALIZABLE?', ['Blokuje całą bazę', 'Kolejką', 'Nie ma tego poziomu', 'Śledzi zależności i przerywa transakcje, które się wykluczają'], 'Transakcje działają równolegle, a przy groźnym układzie jedna dostaje 40001.'),
    35: Q('A', 'Co to jest MVCC?', ['Trzymanie kilku wersji wiersza', 'Rodzaj indeksu', 'Kopia zapasowa', 'Szyfrowanie połączeń z wieloma klientami'], 'Czytający dostaje starszą wersję i nie przeszkadza piszącemu.'),
    36: Q('D', 'Co jest ceną MVCC w PostgreSQL?', ['Brak transakcji', 'Wolny SELECT 1', 'Brak kluczy obcych', 'Stare wersje trzeba sprzątać (VACUUM)'], 'Długa transakcja wstrzymuje sprzątanie, bo może jeszcze potrzebować starych wersji.'),
    37: Q('A', 'Czym jest blokada pesymistyczna?', ['Blokuję wiersz, zanim zacznę liczyć', 'Sprawdzam konflikt przy zapisie', 'Nie używam transakcji', 'Zakładam, że konflikt się nie zdarzy'], 'SELECT … FOR UPDATE. Dobre, gdy chętnych na ten sam wiersz jest wielu.'),
    38: Q('A', 'Czym jest blokada optymistyczna?', ['Sprawdzam przy zapisie, czy ktoś był szybszy', 'Blokuję tabelę', 'Ustawiam SERIALIZABLE', 'Blokuję wiersz na cały czas edycji'], 'Zwykle przez numer wersji. Dobre, gdy konflikty są rzadkie.'),
    39: Q('A', 'Formularz jest otwarty 20 minut. Co wybierzesz?', ['Numer wersji', 'FOR UPDATE', 'Transakcję na 20 minut', 'SERIALIZABLE od otwarcia do zapisu'], 'Nikt nie powinien czekać na wiersz, bo ktoś poszedł po kawę.'),
    40: Q('A', 'Gdzie trzymać numer wersji między otwarciem i zapisem formularza?', ['W formularzu, np. w ukrytym polu', 'W nazwie tabeli', 'Nigdzie, odczytać go przy zapisie', 'W zmiennej statycznej na serwerze'], 'Odczyt przy zapisie dałby zawsze najnowszą wersję i konfliktu nie byłoby widać.'),
    41: Q('C', 'Czemu lepszy jest numer wersji niż data zmiany?', ['Data zajmuje więcej', 'Baza nie zna dat', 'Dwie zmiany w tej samej chwili mają tę samą datę', 'Numer wersji sam blokuje wiersz w bazie'], 'Licznik zmienia się zawsze o jeden, niezależnie od zegarów.'),
    42: Q('B', 'Co robi adnotacja @Version w JPA?', ['Zapisuje historię', 'Dodaje wersję do WHERE i zgłasza wyjątek przy konflikcie', 'Blokuje tabelę', 'Zwiększa poziom izolacji transakcji o jeden'], 'Dostaniesz OptimisticLockException. Pokaż wtedy: „ktoś zmienił te dane”.'),
    43: Q('D', 'Jak w Spring Data JPA dostać SELECT … FOR UPDATE?', ['@Version', '@Transactional(readOnly = true)', '@Query("LOCK")', '@Lock(LockModeType.PESSIMISTIC_WRITE)'], 'Metoda musi działać w transakcji, inaczej blokada znika od razu.'),
    44: Q('A', 'Czemu synchronized nie rozwiązuje sprzedaży ostatniego biletu?', ['Druga kopia aplikacji ma własną blokadę', 'Jest za wolne', 'Nie działa w Javie 21', 'Zatrzymuje tylko wątki czytające dane z bazy'], 'Reguły pilnuj tam, gdzie jest jedno źródło prawdy, czyli w bazie.'),
    45: Q('D', 'Co to jest zakleszczenie?', ['Za duża tabela', 'Bardzo wolne zapytanie', 'Brak miejsca na dysku', 'Dwie transakcje czekają na siebie nawzajem'], 'Baza wykrywa pętlę i przerywa jedną z nich.'),
    46: Q('C', 'Jak uniknąć zakleszczeń przy przelewach?', ['Większy LOCK_TIMEOUT', 'READ UNCOMMITTED', 'Blokować konta zawsze od mniejszego numeru', 'Blokować zawsze najpierw konto nadawcy'], 'Przy przelewach w obie strony nadawca bywa raz pierwszym, raz drugim kontem.'),
    47: Q('C', 'Baza przerwała transakcję z powodu zakleszczenia. Kto zawinił?', ['Baza', 'Sieć', 'Zwykle kod, który blokuje w różnej kolejności', 'Osoba, która kliknęła jako druga'], 'Pojedynczy przypadek wystarczy ponowić. Częste wymagają zmiany kolejności.'),
    48: Q('A', 'Dwa UPDATE po 1000 wierszy, każdy w innej kolejności. Co może się stać?', ['Zakleszczenie', 'Nic', 'Utrata tabeli', 'Każdy UPDATE zmieni dokładnie połowę wierszy'], 'Blokady powstają wiersz po wierszu. Zablokuj najpierw SELECT … ORDER BY id FOR UPDATE.'),
    49: Q('B', 'Czym różni się czekanie na blokadę od zakleszczenia?', ['Niczym', 'Czekanie samo się skończy, zakleszczenie nie', 'Zakleszczenie trwa krócej', 'Czekanie dotyczy tylko odczytu danych'], 'W zakleszczeniu ktoś musi zostać przerwany, w zwykłej kolejce nie.'),
    50: Q('B', 'Po co LOCK_TIMEOUT?', ['Przyspiesza zapytania', 'Kończy zbyt długie czekanie błędem', 'Skraca COMMIT', 'Usuwa blokady innych transakcji po czasie'], 'Lepiej po 2 sekundach powiedzieć „spróbuj ponownie”, niż wisieć minutę.'),
    51: Q('B', 'Dwie osoby zakładają login „kot”. SELECT u obu nic nie znalazł. Co zatrzyma drugą?', ['REPEATABLE READ', 'Klucz UNIQUE', 'Drugi SELECT', 'FOR UPDATE na wierszu, którego jeszcze nie ma'], 'Nie da się zablokować wiersza, którego nie ma. Klucz działa zawsze.'),
    52: Q('C', 'Pokój nie może mieć nakładających się rezerwacji. Najpewniejsza ochrona w PostgreSQL?', ['SELECT przed INSERT', 'Sortowanie dat', 'Ograniczenie EXCLUDE na przedziałach', 'Dłuższa transakcja z podwójnym sprawdzeniem'], 'W innych bazach zablokuj wiersz pokoju i dopiero wtedy sprawdź terminy.'),
    53: Q('D', 'Limit: 2 bilety na osobę. Czemu warunek w jednym UPDATE nie wystarczy?', ['UPDATE nie zna liczb', 'Bilety nie mają klucza', 'WHERE nie działa z COUNT', 'Limit liczysz z wielu wierszy, które ktoś właśnie dodaje'], 'Zablokuj wspólny wiersz, np. osoby, żeby jej kliknięcia szły po kolei.'),
    54: Q('B', 'Co zrobi MySQL na REPEATABLE READ, gdy dwie osoby zapiszą gotową liczbę?', ['Zgłosi 40001', 'Po cichu zostawi ostatnią', 'Zapisze obie', 'Zablokuje tabelę do końca dnia'], 'Ta sama nazwa poziomu, inne zachowanie niż w PostgreSQL. Zabezpiecz sam zapis.'),
    55: Q('B', 'Kod działał w PostgreSQL, a po przeniesieniu do MySQL gubi zmiany. Co podejrzewasz?', ['Zły sterownik', 'Poleganie na błędzie 40001', 'Brak indeksu', 'Inną kolejność kolumn w tabeli'], 'Warunek w UPDATE, wersja i FOR UPDATE działają tak samo w obu bazach.'),
    56: Q('D', 'Czy test na jednym wątku wykryje zgubioną aktualizację?', ['Tak', 'Tak, w H2', 'Tak, z SERIALIZABLE', 'Tylko gdy sam ustawisz kolejność kroków na dwóch połączeniach'], 'Dwa połączenia i ręczny przeplot dają powtarzalny wynik, bez liczenia na szczęście.'),
    57: Q('C', 'Test z ośmioma wątkami przeszedł raz. Czy kod jest bezpieczny?', ['Tak', 'Tak, jeśli był zielony', 'Nie wiadomo, wyścig mógł się nie zdarzyć', 'Tak, bo osiem wątków to największa możliwa liczba'], 'Powtarzaj rundy, startuj wątki razem i sprawdzaj regułę, np. sumę.'),
    58: Q('D', 'Co sprawdzać po teście współbieżnym?', ['Kolejność wątków', 'Czas trwania', 'Liczbę połączeń', 'Regułę, która musi być prawdziwa zawsze'], 'Np. saldo + wypłaty = 100 albo bilety <= miejsca.'),
    59: Q('D', 'Rezerwacja miejsca na czas płacenia, 10 minut. Jak?', ['FOR UPDATE przez 10 minut', 'SERIALIZABLE', 'Wątek, który śpi', 'Kolumny „kto” i „do kiedy”'], 'Transakcja trwa milisekundy, a rezerwacja jest zwykłą daną, która wygasa.'),
    60: Q('A', 'Aplikacja padła, a rezerwacja została. Czemu to nie problem przy kolumnie „do kiedy”?', ['Sama wygaśnie', 'Baza ją cofnie', 'Usunie ją sieć', 'Następna osoba dostanie dwa miejsca'], 'Warunek do_kiedy <= teraz pozwala przejąć miejsce bez sprzątania.'),
    61: Q('A', 'Trzy kopie aplikacji mają wykonać nocne zadanie raz. Najprostszy sposób?', ['INSERT z kluczem (zadanie, dzień)', 'synchronized', 'Trzy różne godziny', 'READ UNCOMMITTED we wszystkich trzech kopiach'], 'Uda się tylko jednej. Gotowe narzędzie do tego to ShedLock.'),
    62: Q('B', 'Kolejka zadań w tabeli i wielu pracowników. Czego użyć?', ['SELECT bez blokady', 'FOR UPDATE SKIP LOCKED', 'SERIALIZABLE', 'ORDER BY RANDOM() i nadziei na brak powtórek'], 'Każdy bierze inny wolny wiersz i nikt nie stoi w kolejce.'),
    63: Q('C', 'Pracownik wziął zadanie z FOR UPDATE i padł. Co z zadaniem?', ['Przepadło', 'Jest zablokowane na zawsze', 'Blokada znika i weźmie je ktoś inny', 'Zostanie oznaczone jako wykonane'], 'Zerwane połączenie to ROLLBACK, więc wiersz znów jest wolny.'),
    64: Q('A', 'Zadanie trwa 20 minut. Czy trzymać blokadę przez cały czas?', ['Lepiej oznaczyć „w toku” z terminem i zrobić COMMIT', 'Tak, zawsze', 'Tak, z SKIP LOCKED', 'Tak, jeśli innych pracowników jest mało'], 'Długa transakcja szkodzi całej bazie. Po terminie zadanie może przejąć ktoś inny.'),
    65: Q('C', 'Co to jest write skew?', ['Zły typ kolumny', 'Dwa zapisy tego samego wiersza', 'Dwie decyzje z tych samych danych, zapisane w różnych wierszach', 'Zapis wierszy w innej kolejności niż w kodzie'], 'Każda osobno jest poprawna, a razem łamią regułę, np. pusty dyżur.'),
    66: Q('A', 'Jak naprawić pusty dyżur bez zmiany poziomu?', ['Zablokować wszystkie wiersze użyte w decyzji', 'Dodać indeks', 'Czytać dwa razy', 'Zmieniać oba wiersze w osobnych transakcjach'], 'Druga osoba poczeka i policzy dyżurnych jeszcze raz, po zmianie.'),
    67: Q('A', 'Blokujesz lekarzy na dyżurze, a decyzja zależy od liczby wierszy. Czego FOR UPDATE nie obejmie?', ['Nowych wierszy dodanych później', 'Wierszy z NULL', 'Zmian imienia', 'Wierszy, które przeczytano jako pierwsze'], 'Gdy przybywanie też szkodzi, blokuj wspólny wiersz-rodzic, np. dzień dyżuru.'),
    68: Q('B', 'Co daje FOR SHARE w PostgreSQL?', ['To samo co FOR UPDATE', 'Inni też mogą czytać z FOR SHARE, ale nikt nie zmieni', 'Udostępnia wiersz innym bazom', 'Pozwala wszystkim zmieniać wiersz jednocześnie'], 'Przydatne, gdy tylko pilnujesz, by rodzic nie zniknął.'),
    69: Q('B', 'Czy FOR UPDATE blokuje zwykłe SELECT innych osób w PostgreSQL?', ['Tak', 'Nie', 'Tylko w tej samej tabeli', 'Tak, gdy czytają bez indeksu'], 'Czekają tylko ci, którzy chcą zmienić wiersz albo też go zablokować.'),
    70: Q('D', 'Ile wierszy blokuje FOR UPDATE bez WHERE?', ['Jeden', 'Żadnego', 'Pierwsze sto', 'Wszystkie'], 'Podawaj dokładny warunek, najlepiej klucz główny.'),
    71: Q('C', 'Czemu warunek FOR UPDATE powinien trafiać w indeks w MySQL?', ['Dla ORDER BY', 'Bez indeksu to błąd', 'Bez indeksu zablokuje dużo więcej wierszy', 'Indeks zastępuje wtedy całą blokadę'], 'InnoDB blokuje to, co przejrzy, a nie tylko to, co pasuje.'),
    72: Q('C', 'Kod: SELECT … FOR UPDATE, pytanie do innego serwera, UPDATE. Co poprawisz?', ['Dodam drugi SELECT', 'Wydłużę LOCK_TIMEOUT', 'Zapytam serwer przed blokadą', 'Zamienię UPDATE na DELETE i INSERT'], 'Blokada ma trwać milisekundy, a nie tyle, ile odpowiedź z internetu.'),
    73: Q('C', 'Czy SELECT po własnym UPDATE w tej samej transakcji widzi zmianę na REPEATABLE READ?', ['Nie', 'Dopiero po COMMIT', 'Tak', 'Tylko, jeśli UPDATE zmienił jeden wiersz'], '„Zdjęcie” nie obejmuje cudzych zmian, ale własne są zawsze widoczne.'),
    74: Q('B', 'Długi raport na REPEATABLE READ w PostgreSQL. Czy blokuje sprzedaż?', ['Tak, cały czas', 'Nie, ale wstrzymuje sprzątanie starych wersji', 'Tak, na zapis', 'Nie, bo raport widzi tylko puste tabele'], 'Godzinny raport lepiej uruchomić na kopii do odczytu.'),
    75: Q('D', 'Kopia bazy do odczytu jest opóźniona o sekundę. Co może zaskoczyć?', ['Brak indeksów', 'Inny SQL', 'Fantomowe tabele', 'Po zapisie nie widać jeszcze swojej zmiany'], 'Odczyt tuż po zapisie kieruj do głównej bazy.'),
    76: Q('B', 'Eksport stronami z OFFSET, a ktoś usuwa wiersze. Co się stanie na READ COMMITTED?', ['Nic', 'Część wierszy zostanie pominięta', 'Eksport się zablokuje', 'Usunięte wiersze wrócą na ostatniej stronie'], 'Po usunięciu dalsze wiersze przesuwają się na wcześniejsze strony.'),
    77: Q('D', 'Jak zrobić spójny eksport kilku tabel z PostgreSQL?', ['Cztery osobne połączenia', 'READ UNCOMMITTED', 'Eksport w nocy', 'Jedna transakcja REPEATABLE READ'], 'Tak działa pg_dump: cała kopia pochodzi z jednej chwili.'),
    78: Q('C', 'Spring: @Transactional(isolation = REPEATABLE_READ) na metodzie wołanej z trwającej transakcji. Co się stanie?', ['Poziom się zmieni', 'Powstaną dwie transakcje', 'Domyślnie dołączy i użyje poziomu zewnętrznej', 'Zewnętrzna transakcja zostanie zatwierdzona'], 'Poziom ustaw tam, gdzie transakcja się zaczyna.'),
    79: Q('C', 'Gdzie ponawiać po konflikcie w Springu?', ['W repozytorium', 'W środku metody z @Transactional', 'Na zewnątrz metody z @Transactional', 'W bloku finally tej samej transakcji'], 'Każda próba potrzebuje nowej transakcji. Pomaga @Retryable.'),
    80: Q('B', 'Po ilu sekundach połączenia „znika” blokada, gdy zapomnisz COMMIT?', ['Po 5', 'Sama nie znika, dopóki trwa transakcja', 'Po 60', 'Zaraz po zakończeniu polecenia UPDATE'], 'Dlatego ustawia się limity po stronie bazy i puli.'),
    81: Q('C', 'Kto blokuje kogo? Gdzie to sprawdzić w PostgreSQL?', ['EXPLAIN', 'pg_indexes', 'pg_blocking_pids() i pg_stat_activity', 'W logu aplikacji na poziomie INFO'], 'Zobaczysz numer sesji, jej zapytanie i od kiedy trwa transakcja.'),
    82: Q('D', 'Jedna transakcja blokuje pół sklepu od 10 minut. Co robisz najpierw?', ['Restart bazy', 'Usuwam tabelę', 'Zwiększam pulę', 'Sprawdzam, czyja jest, i kończę tę jedną sesję'], 'Służy do tego pg_terminate_backend(pid). Potem szukasz miejsca w kodzie bez COMMIT.'),
    83: Q('B', 'Licznik odsłon na jednym wierszu, 2000 zmian na sekundę. Co boli?', ['Za mało pamięci', 'Wszyscy stoją w kolejce do jednego wiersza', 'Brak SELECT', 'Licznik osiąga limit typu INT co godzinę'], 'Zbieraj w pamięci i zapisuj co kilka sekund albo rozbij licznik na kilka wierszy.'),
    84: Q('C', 'Numer faktury bez dziur. Jak go nadać?', ['IDENTITY', 'MAX(nr) + 1', 'Osobny licznik zmieniany w tej samej transakcji', 'UUID zamieniony na kolejną liczbę'], 'ROLLBACK cofnie też licznik. Ceną jest kolejka przy wystawianiu faktur.'),
    85: Q('A', 'Czemu MAX(nr) + 1 jest niebezpieczne?', ['Dwie osoby dostaną ten sam numer', 'MAX jest wolne', 'MAX pomija liczby parzyste', 'MAX zwraca numer z innej tabeli'], 'Obie widzą to samo maksimum, bo żadna jeszcze nie zapisała.'),
    86: Q('A', 'Czy REPEATABLE READ w PostgreSQL chroni przed write skew?', ['Nie, dopiero SERIALIZABLE', 'Tak', 'Tak, z indeksem', 'Tak, gdy transakcje trwają krótko'], 'Konflikt wykrywany jest tylko na tym samym wierszu.'),
    87: Q('A', 'Zmieniasz stan zamówienia: „nowe” na „opłacone”. Jaki UPDATE jest odporny na dwa kliknięcia?', ["… SET stan = 'oplacone' WHERE nr = 7 AND stan = 'nowe'", "… SET stan = 'oplacone' WHERE nr = 7", "SELECT stan, potem UPDATE", "… SET stan = 'oplacone' WHERE stan IS NOT NULL"], 'Za drugim razem zmienia zero wierszy, więc nie wyślesz drugiego e-maila.'),
    88: Q('D', 'Saldo policzone z historii wpłat zamiast jednej liczby. Co zyskujesz?', ['Szybszy odczyt', 'Mniej wierszy', 'Brak potrzeby transakcji', 'Wpłaty nie walczą o jeden wiersz'], 'Każda wpłata to nowy INSERT. Pilnowanie salda przy wypłacie nadal wymaga blokady.'),
    89: Q('B', 'Bank robi SELECT saldo … FOR UPDATE na obu kontach. Jakie ORDER BY dodasz?', ['saldo DESC', 'id', 'RANDOM()', 'Nadawca przed odbiorcą'], 'Stała kolejność blokad nie pozwala na zakleszczenie.'),
    90: Q('D', 'Rekrutacja: „jakie znasz poziomy izolacji?”', ['LOW, MEDIUM, HIGH', 'COMMIT i ROLLBACK', 'Pesymistyczny i optymistyczny', 'READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE'], 'Dodaj, co każdy dopuszcza i jaki jest domyślny w Twojej bazie.'),
    91: Q('D', 'Rekrutacja: „fantom a inny wynik przy drugim odczycie?”', ['To samo', 'Fantom to błąd bazy', 'Fantom dotyczy tylko DELETE', 'Fantom to nowe wiersze, a tamto to zmieniona wartość'], 'Pierwszy zmienia COUNT(*), drugi saldo konkretnego konta.'),
    92: Q('D', 'Rekrutacja: „jak sprzedać ostatni bilet jednej osobie?”', ['synchronized', 'SELECT i if', 'READ COMMITTED wystarczy', 'UPDATE z warunkiem wolne > 0 i sprawdzenie liczby wierszy'], 'Wspomnij, że blokada w Javie nie działa przy dwóch kopiach aplikacji.'),
    93: Q('A', 'Rekrutacja: „optymistyczna czy pesymistyczna?”', ['Rzadkie konflikty: optymistyczna, częste: pesymistyczna', 'Zawsze optymistyczna', 'Zawsze pesymistyczna', 'Optymistyczna w PostgreSQL, pesymistyczna w MySQL'], 'Przy tłoku na jednym wierszu tę samą pracę trzeba by powtarzać wiele razy. Im jest droższa, tym bardziej opłaca się kolejka.'),
    94: Q('B', 'Które zdanie jest fałszywe?', ['Własne zmiany widać od razu', 'Domyślny poziom chroni przed zgubioną aktualizacją', 'Fantom to nowy wiersz', 'Po 40001 ponawia się całą transakcję'], 'READ COMMITTED pozwala nadpisać cudzy wynik gotową liczbą.'),
    95: Q('D', '„W raporcie suma nie zgadza się z listą, ale tylko czasem”. Co podejrzewasz?', ['Zły typ kwoty', 'Brak klucza', 'Błąd w Excelu', 'Dwa zapytania na READ COMMITTED w ruchliwej chwili'], 'Jedna transakcja REPEATABLE READ albo jedno zapytanie rozwiąże sprawę.'),
    96: Q('A', '„Sprzedaliśmy 103 bilety na 100 miejsc”. Co podejrzewasz?', ['Sprawdzenie i zapis w osobnych krokach', 'Zły indeks', 'Zbyt wysoki poziom izolacji', 'Klientów, którzy zwrócili bilety po koncercie'], 'Dodaj warunek do UPDATE, a do tego CHECK (wolne >= 0) jako ostatnią linię obrony.'),
    97: Q('C', 'Zmiany znikają, gdy dwie osoby edytują ten sam profil. Co dodasz?', ['Indeks', 'Dłuższą sesję', 'Kolumnę wersji', 'Automatyczny zapis co sekundę'], 'Druga osoba dostanie informację i odświeżone dane, zamiast skasować pracę pierwszej.'),
    98: Q('B', 'Ułóż bezpieczną zmianę, która wymaga kilku odczytów.', ['Odczyt, COMMIT, zapis', 'Blokada, odczyt, decyzja, zapis, COMMIT', 'Zapis, odczyt, blokada, COMMIT', 'Odczyt, decyzja, blokada, zapis, COMMIT'], 'Odczyt sprzed blokady może być już nieaktualny.'),
    99: Q('C', 'Od czego zacząć, gdy podejrzewasz wyścig?', ['Od SERIALIZABLE wszędzie', 'Od większej puli', 'Od odtworzenia go na dwóch połączeniach, krok po kroku', 'Od dodania Thread.sleep() na produkcji'], 'Gdy umiesz go pokazać w teście, wiesz też, czy poprawka działa.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Najwyższy poziom rozwiązuje wszystko', 'Wyścigi zdarzają się tylko w bankach', 'Poznaj, co widzi transakcja, i zabezpiecz sam zapis', 'Jeden użytkownik naraz to najlepsza izolacja'], 'Warunek w UPDATE, blokada albo wersja, a do tego gotowość do powtórki.'),
  },
  grafiki: [
    { plik: 'q-kamera', pytania: [11, 12, 29, 95], svg: ['tabele', { title: 'Transakcja A czyta saldo trzy razy, a B w środku je zmienia',
      alt: 'Na read committed A widzi 100, 70, 70. Na repeatable read widzi 100, 100, a 70 dopiero po własnym COMMIT.',
      tables: [{ name: 'co widzi A', cols: ['chwila', 'READ COMMITTED', 'REPEATABLE READ'], rows: [['pierwszy odczyt', '100', '100'], ['B zmienia na 70, COMMIT', '', ''], ['drugi odczyt', '70', '100'], ['po COMMIT w A', '70', '70']], cell: { '2,1': 'host', '2,2': 'vio', '3,1': 'ok', '3,2': 'ok' } }], note: 'Pierwsza kolumna to kamera, druga to zdjęcie z chwili pierwszego odczytu.' }] },
    { plik: 'q-nadpisanie', pytania: [17, 18, 54], svg: ['tabele', { title: 'Oboje odczytali 100. A wypłaca 10, B wypłaca 20',
      alt: 'Na read committed zostaje 80 i wypłata A ginie. Na repeatable read B dostaje błąd 40001, ponawia i zostaje 70.',
      tables: [{ name: 'gotowa liczba w UPDATE', cols: ['krok', 'READ COMMITTED', 'REPEATABLE READ'], rows: [['A zapisuje 90', '90', '90'], ['B zapisuje 80', '80', 'błąd 40001'], ['B ponawia od odczytu', '', '90 - 20'], ['wynik', '80', '70']], cell: { '1,2': 'host', '3,1': 'no', '3,2': 'ok' } }], note: 'Prawa kolumna: H2 i PostgreSQL. MySQL zachowa się jak lewa.' }] },
    { plik: 'q-dyzur', pytania: [23, 65, 66, 86], svg: ['tabele', { title: 'Reguła: ktoś musi zostać na dyżurze',
      alt: 'Ala i Olek widzą po dwie osoby, oboje schodzą, dyżur zostaje pusty.',
      tables: [{ name: 'dwie transakcje', cols: ['Ala', 'Olek', 'na dyżurze'], rows: [['widzi 2 osoby', 'widzi 2 osoby', '2'], ['„mogę zejść”', '„mogę zejść”', '2'], ['zmienia swój wiersz', 'zmienia swój wiersz', ''], ['COMMIT', 'COMMIT', '0']], cell: { '3,2': 'no' } }], note: 'Każde zmienia inny wiersz, więc baza nie widzi konfliktu.' }] },
    { plik: 'q-petla', pytania: [45, 46, 89], svg: ['tabele', { title: 'Zakleszczenie i stała kolejność blokad',
      alt: 'Gdy A blokuje 1 potem 2, a B 2 potem 1, czekają na siebie. Gdy oboje zaczynają od 1, B tylko czeka na swoją kolej.',
      tables: [{ name: 'różna kolejność', cols: ['A', 'B'], rows: [['ma konto 1', 'ma konto 2'], ['czeka na 2', 'czeka na 1']], cell: { '1,0': 'no', '1,1': 'no' }, tone: 'no' }, { name: 'zawsze od mniejszego', cols: ['A', 'B'], rows: [['ma konto 1', 'czeka na 1'], ['ma konto 2, COMMIT', 'rusza']], cell: { '0,1': 'host', '1,0': 'ok', '1,1': 'ok' }, tone: 'ok' }], arrow: 'popraw', note: 'Po lewej nikt nie ustąpi, więc baza musi kogoś przerwać.' }] },
    { plik: 'q-pracownicy', pytania: [22, 62, 63], svg: ['tabele', { title: 'Trzech pracowników i jedna tabela zadań',
      alt: 'Bez SKIP LOCKED drugi i trzeci czekają na zadanie 1. Ze SKIP LOCKED biorą zadania 2 i 3.',
      tables: [{ name: 'FOR UPDATE', cols: ['pracownik', 'co robi'], rows: [['1', 'zadanie 1'], ['2', 'czeka na zadanie 1'], ['3', 'czeka na zadanie 1']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'no' }, tone: 'no' }, { name: 'z SKIP LOCKED', cols: ['pracownik', 'co robi'], rows: [['1', 'zadanie 1'], ['2', 'zadanie 2'], ['3', 'zadanie 3']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok' }, tone: 'ok' }], arrow: 'dodaj', note: 'Zajęty wiersz jest pomijany, a po awarii pracownika znów staje się wolny.' }] },
  ],
};
