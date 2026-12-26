// 08/09 DML: INSERT, UPDATE, DELETE, WHERE, liczba zmienionych wierszy, partie, dopisz-albo-zmien, cofanie
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const prod = tab('produkty', 'id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT, sztuk INT', [[1, 'kalosze', 80, 5], [2, 'kapcie', 30, 0], [3, 'szal', 45, 2]]);
const start = `CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20) NOT NULL, cena INT NOT NULL CHECK (cena > 0), sztuk INT NOT NULL DEFAULT 0 CHECK (sztuk >= 0));
INSERT INTO produkty VALUES (1, 'kalosze', 80, 5), (2, 'kapcie', 30, 0), (3, 'szal', 45, 2);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Jedno zapomniane słowo i wszystkie produkty w sklepie kosztują 0 zł. To słowo to `WHERE`. Nauczysz się dodawać, zmieniać i usuwać wiersze tak, by dotknąć dokładnie tych, które trzeba. Zobaczysz też, jak sprawdzić skutek, zanim go zatwierdzisz.' },
    { naglowek: 'Czym jest DML', nowyNaglowek: 'Cztery polecenia do pracy z wierszami', tekst: 'DML (Data Manipulation Language) to `INSERT`, `SELECT`, `UPDATE` i `DELETE`. Budowy tabeli nie zmieniają. `UPDATE` i `DELETE` działają na wszystkich wierszach pasujących do `WHERE`. Bez `WHERE` pasują wszystkie.' },
    { naglowek: 'DML jako układanie towaru na już zbudowanych regałach', nowyNaglowek: 'Polecenie dla pomocnika', tekst: 'Mówisz pomocnikowi: „przecień rzeczy”. Przeceni cały sklep, bo tak brzmiało polecenie. „Przecień kapcie” dotyczy jednej półki. Rozsądny pomocnik najpierw zapyta: „czyli te trzy pary?”. Tę rolę pełni `SELECT` z tym samym warunkiem.' },
    { naglowek: 'Cztery polecenia DML w skrócie', nowyNaglowek: 'Co zmieni polecenie?', tekst: 'To samo `UPDATE` z warunkiem i bez:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'UPDATE produkty SET cena = 0',
      alt: 'Z warunkiem id = 2 zmienia się tylko cena kapci. Bez warunku wszystkie trzy ceny są równe 0.',
      tables: [{ name: '… WHERE id = 2', cols: ['id', 'nazwa', 'cena'], rows: [[1, 'kalosze', 80], [2, 'kapcie', 0], [3, 'szal', 45]], cell: { '1,2': 'ok' }, tone: 'ok' }, { name: 'bez WHERE', cols: ['id', 'nazwa', 'cena'], rows: [[1, 'kalosze', 0], [2, 'kapcie', 0], [3, 'szal', 0]], cell: { '0,2': 'no', '1,2': 'no', '2,2': 'no' }, tone: 'no' }], arrow: 'zapomniane', note: 'Baza nie zapyta „na pewno?”. Zrobi dokładnie to, co napisano.' }] } },
    { naglowek: 'INSERT — dodawanie wierszy', nowyNaglowek: 'Praktyka: dodawanie', tekst: 'Zawsze wypisuj kolumny. Wtedy nowa kolumna w tabeli nie zepsuje starego kodu:', kod: `INSERT INTO produkty (id, nazwa, cena) VALUES (4, 'beret', 20);        -- sztuk: z DEFAULT

INSERT INTO produkty (id, nazwa, cena)
VALUES (5, 'klapki', 25), (6, 'sandały', 60);                          -- dwa naraz

INSERT INTO archiwum (id, nazwa)                                       -- wiersze z innej tabeli
SELECT id, nazwa FROM produkty WHERE sztuk = 0;

-- Java: numer nadany przez bazę
try (PreparedStatement insert = connection.prepareStatement(
        "INSERT INTO klienci (imie) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
    insert.setString(1, name);
    insert.executeUpdate();
    try (ResultSet keys = insert.getGeneratedKeys()) {
        keys.next();
        long id = keys.getLong(1);
    }
}` },
    { naglowek: 'UPDATE — modyfikacja z bezpiecznym wzorcem SELECT-przed-UPDATE', nowyNaglowek: 'Praktyka: zmiana i usuwanie', tekst: 'Po prawej stronie `=` stoi stara wartość, więc możesz jej użyć w obliczeniu:', kod: `UPDATE produkty SET cena = cena + 5 WHERE id = 3;
UPDATE produkty SET cena = 70, sztuk = sztuk - 1 WHERE id = 1;         -- dwie kolumny
DELETE FROM produkty WHERE sztuk = 0;

-- Java: executeUpdate() mówi, ile wierszy zmieniono
int changed = update.executeUpdate();
if (changed == 0) throw new NoSuchElementException("Nie ma produktu " + id);

-- sprzedaż bezpieczna także przy dwóch klientach naraz
UPDATE produkty SET sztuk = sztuk - 1 WHERE id = 1 AND sztuk >= 1;     -- 0 wierszy: brak towaru` },
    { naglowek: 'Jak bezpiecznie wykonać UPDATE/DELETE na produkcji', nowyNaglowek: 'Ręczna poprawka na produkcji', tekst: 'Najpierw obejrzyj wiersze, a zmianę zatwierdź dopiero, gdy zgadza się ich liczba:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Poprawka, którą można cofnąć',
      alt: 'SELECT z warunkiem pokazuje 3 wiersze. BEGIN otwiera transakcję. UPDATE z tym samym warunkiem zmienia 3 wiersze. Jeśli liczba się zgadza, COMMIT, jeśli nie, ROLLBACK.',
      steps: [{ code: 'SELECT', lines: ['ten sam WHERE:', '3 wiersze'], tone: 'net' }, { code: 'BEGIN', lines: ['otwiera', 'transakcję'], tone: 'vio' }, { code: 'UPDATE', lines: ['zmienione: 3', 'zgadza się?'], tone: 'host' }, { code: 'decyzja', lines: ['tak: COMMIT', 'nie: ROLLBACK'], tone: 'ok' }], note: 'Nie odchodź od komputera z otwartą transakcją, bo blokuje innych.' }] } },
    { naglowek: 'DELETE vs DROP TABLE vs TRUNCATE — trzy różne mechanizmy', nowyNaglowek: 'Dodaj albo zmień', tekst: 'Wiersz może już być, a może go nie być. Jedno polecenie załatwia oba przypadki:', kod: `-- PostgreSQL
INSERT INTO koszyk (klient_id, produkt_id, sztuk) VALUES (7, 1, 1)
ON CONFLICT (klient_id, produkt_id)
DO UPDATE SET sztuk = koszyk.sztuk + 1;

-- MySQL
INSERT INTO koszyk … ON DUPLICATE KEY UPDATE sztuk = sztuk + 1;

-- H2, Oracle, SQL Server, PostgreSQL od wersji 15
MERGE INTO koszyk k
USING (VALUES (7, 1)) n (klient_id, produkt_id)
ON k.klient_id = n.klient_id AND k.produkt_id = n.produkt_id
WHEN MATCHED THEN UPDATE SET sztuk = k.sztuk + 1
WHEN NOT MATCHED THEN INSERT VALUES (n.klient_id, n.produkt_id, 1);` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- „Proszę przywrócić ceny sprzed godziny”.\n- Formularz edycji nadpisał zmiany koleżanki.\n- Import 100 tysięcy produktów, po jednym `INSERT`, trwa godzinę.\n- `save()` w Spring Data: pod spodem jest `INSERT` albo `UPDATE`.' },
    { naglowek: 'Pułapka: UPDATE/DELETE bez WHERE', nowyNaglowek: 'Pułapki', tekst: '- Zaznaczony fragment w edytorze: uruchamia się `UPDATE` bez ostatniej linii z `WHERE`.\n- `WHERE a = 1 OR b = 2 AND c = 3`: `AND` łączy mocniej niż `OR`. Dodaj nawiasy.\n- Zero zmienionych wierszy to nie błąd. Trzeba to sprawdzić.\n- Odczyt, obliczenie w Javie i zapis: dwie osoby nadpiszą sobie wynik.\n- `INSERT` bez nazw kolumn psuje się po dodaniu kolumny.\n- Podwyżka uruchomiona dwa razy to dwie podwyżki.' },
    { naglowek: 'UPDATE bez WHERE — katastrofa na całej tabeli', nowyNaglowek: 'Źle: byle się wykonało', tekst: 'Każdy z tych fragmentów działa, dopóki nie zdarzy się coś zwykłego:', kod: `UPDATE produkty SET cena = 0;                          -- wszystkie produkty

INSERT INTO produkty VALUES (4, 'beret', 20, 0);       -- co, gdy dojdzie kolumna?

// odczyt i zapis osobno: dwóch klientów kupi ostatnią sztukę
int count = readCount(id);
if (count > 0) statement.executeUpdate(
        "UPDATE produkty SET sztuk = " + (count - 1) + " WHERE id = " + id);

// wynik zignorowany: klient widzi „zapisano”, choć nic się nie zmieniło
update.executeUpdate();` },
    { naglowek: 'Naprawa: zawsze jawny warunek WHERE', nowyNaglowek: 'Dobrze: warunek, parametr, wynik', tekst: 'Baza odejmuje sztuki sama, a program sprawdza, czy się udało:', kod: `boolean sell(Connection connection, int id, int count) throws SQLException {
    String sql = "UPDATE produkty SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?";
    try (PreparedStatement update = connection.prepareStatement(sql)) {
        update.setInt(1, count);
        update.setInt(2, id);
        update.setInt(3, count);
        return update.executeUpdate() == 1;            // false: nie ma produktu albo sztuk
    }
}` },
    { naglowek: 'Katalog: cztery podstawowe polecenia DML', nowyNaglowek: 'Ściąga', tekst: 'Polecenia i metody JDBC:', kod: `INSERT INTO t (a, b) VALUES (1, 2), (3, 4)      INSERT INTO t (a) SELECT x FROM u
UPDATE t SET a = 1, b = b + 1 WHERE id = 7      DELETE FROM t WHERE id = 7

executeQuery()      SELECT, zwraca ResultSet
executeUpdate()     INSERT, UPDATE, DELETE: ile wierszy
addBatch(), executeBatch()     wiele zapisów w jednej wysyłce

PostgreSQL:  UPDATE … RETURNING id, cena        oddaje zmienione wiersze
             INSERT … ON CONFLICT DO NOTHING    pomija powtórki

przed zmianą    SELECT COUNT(*) FROM t WHERE …  z tym samym warunkiem
wycofanie       BEGIN; … ROLLBACK;              tylko przed COMMIT` },
    { naglowek: 'Kiedy które polecenie', nowyNaglowek: 'Usunąć czy oznaczyć?', tekst: '- `DELETE`: pomyłki, koszyk, dane do skasowania na prośbę klienta.\n- Znacznik `usunieto` z datą: gdy ktoś może chcieć przywrócić albo jest historia. Pamiętaj wtedy o warunku w każdym `SELECT`.\n- Przeniesienie do archiwum: stare dane, które rzadko ktoś czyta.' },
    { naglowek: 'Podsumowanie', tekst: '`WHERE` decyduje, co zmienisz. Sprawdź je przez `SELECT`, zmianę zrób w transakcji i porównaj liczbę wierszy. W Javie zawsze czytaj wynik `executeUpdate()`. Obliczenia typu „o jeden mniej” zostaw bazie, bo wtedy dwie osoby naraz nie zepsują stanu.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Dodaj produkty trzema sposobami: jeden wiersz, kilka naraz, z innej tabeli. Po każdym wypisz, ile dodano.', hint: 'db.change() zwraca liczbę wierszy, tak jak executeUpdate().', solution: P(start + "\nCREATE TABLE dostawa (nazwa VARCHAR(20), cena INT);\nINSERT INTO dostawa VALUES ('beret', 20), ('pasek', 35);", `System.out.println(db.change("INSERT INTO produkty (id, nazwa, cena) VALUES (4, 'klapki', 25)"));                  // 1
System.out.println(db.change("INSERT INTO produkty (id, nazwa, cena) VALUES (5, 'sandały', 60), (6, 'trapki', 90)")); // 2
System.out.println(db.change("INSERT INTO produkty (id, nazwa, cena) SELECT 6 + ROW_NUMBER() OVER (ORDER BY nazwa), nazwa, cena FROM dostawa")); // 2
db.show("SELECT id, nazwa, cena, sztuk FROM produkty WHERE id > 3 ORDER BY id"); // sztuk wszędzie 0 z DEFAULT`) },
    2: { prompt: 'Dodaj kolumnę do tabeli i sprawdź, który stary INSERT przestał działać: z nazwami kolumn czy bez.', hint: 'Bez nazw liczba wartości musi się równać liczbie kolumn.', solution: P(start, `String withNames = "INSERT INTO produkty (id, nazwa, cena, sztuk) VALUES (4, 'beret', 20, 1)";
String without = "INSERT INTO produkty VALUES (5, 'pasek', 35, 1)";
db.run("ALTER TABLE produkty ADD COLUMN kolor VARCHAR(20)");
System.out.println("z nazwami: " + db.attempt(withNames)); // przyjęte
System.out.println("bez nazw: " + db.attempt(without));     // odrzucone, kod 21S02`) },
    3: { prompt: 'Przeceń o 10 zł produkty droższe niż 40. Najpierw obejrzyj, co się zmieni, potem zmień i porównaj liczby.', hint: 'Warunek trzymaj w jednej zmiennej, wtedy oba polecenia mają identyczny.', solution: P(start, `String condition = "cena > 40";
db.show("SELECT id, nazwa, cena, cena - 10 AS po_zmianie FROM produkty WHERE " + condition + " ORDER BY id"); // kalosze 70, szal 35
System.out.println("zmienione: " + db.change("UPDATE produkty SET cena = cena - 10 WHERE " + condition));      // 2
db.show("SELECT nazwa, cena FROM produkty ORDER BY id"); // 70, 30, 35`) },
    4: { prompt: 'Zrób poprawkę w transakcji: jeśli liczba zmienionych wierszy jest inna niż oczekiwana, cofnij ją.', hint: 'setAutoCommit(false), porównanie i commit() albo rollback().', solution: P(start, `fix(db, "UPDATE produkty SET cena = 0 + 1 WHERE id = 2", 1);  // zatwierdzone
fix(db, "UPDATE produkty SET cena = 0 + 1", 1);               // miało być 1, jest 3: cofnięte
db.show("SELECT id, cena FROM produkty ORDER BY id");         // 80, 1, 45`, `static void fix(Db db, String sql, int expected) throws Exception {
    db.connection.setAutoCommit(false);
    int changed = db.change(sql);
    if (changed == expected) {
        db.connection.commit();
        System.out.println("zatwierdzone: " + changed);
    } else {
        db.connection.rollback();
        System.out.println("miało być " + expected + ", jest " + changed + ": cofnięte");
    }
}

`) },
    5: { prompt: 'Napisz sprzedaż jednym UPDATE. Sprzedaj 3, potem jeszcze 3 z zapasu 5 sztuk i produkt, którego nie ma.', hint: 'WHERE id = ? AND sztuk >= ?. Wynik 0 znaczy, że się nie udało.', solution: P(start, `System.out.println("3 sztuki: " + sell(db.connection, 1, 3));       // true
System.out.println("jeszcze 3: " + sell(db.connection, 1, 3));      // false, zostały 2
System.out.println("produkt 99: " + sell(db.connection, 99, 1));    // false
db.show("SELECT sztuk FROM produkty WHERE id = 1"); // 2`, `static boolean sell(Connection connection, int id, int count) throws SQLException {
    try (PreparedStatement update = connection.prepareStatement("UPDATE produkty SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?")) {
        update.setInt(1, count);
        update.setInt(2, id);
        update.setInt(3, count);
        return update.executeUpdate() == 1;
    }
}

`) },
    6: { prompt: 'Dwie osoby czytają stan 5 i każda zapisuje wynik po sprzedaży jednej sztuki. Pokaż, że znika jedna sprzedaż, i napraw.', hint: 'Zapis obliczonej liczby kontra sztuk = sztuk - 1.', solution: P(start, `int seenByAla = read(db);
int seenByOlek = read(db); // oboje widzą 5
db.run("UPDATE produkty SET sztuk = " + (seenByAla - 1) + " WHERE id = 1");
db.run("UPDATE produkty SET sztuk = " + (seenByOlek - 1) + " WHERE id = 1");
System.out.println("obliczone w Javie: " + read(db)); // 4, a sprzedano 2
db.run("UPDATE produkty SET sztuk = 5 WHERE id = 1");
for (int i = 0; i < 2; i++) db.run("UPDATE produkty SET sztuk = sztuk - 1 WHERE id = 1");
System.out.println("obliczone w bazie: " + read(db)); // 3`, `static int read(Db db) throws SQLException {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT sztuk FROM produkty WHERE id = 1")) {
        rows.next();
        return rows.getInt(1);
    }
}

`) },
    7: { prompt: 'Dwie osoby edytują ten sam produkt w formularzu. Druga ma dostać komunikat zamiast nadpisać pierwszą.', hint: 'Kolumna wersja: UPDATE … SET wersja = wersja + 1 WHERE id = ? AND wersja = ?.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), wersja INT NOT NULL);
INSERT INTO produkty VALUES (1, 'kalosze', 1);`, `// obie osoby otworzyły formularz z wersją 1
System.out.println("Ala: " + save(db.connection, "kalosze zielone", 1)); // zapisane
System.out.println("Olek: " + save(db.connection, "kalosze XL", 1));     // ktoś zmienił ten produkt
System.out.println("Olek po odświeżeniu: " + save(db.connection, "kalosze zielone XL", 2)); // zapisane
db.show("SELECT nazwa, wersja FROM produkty"); // kalosze zielone XL, 3
// Tak działa @Version w JPA.`, `static String save(Connection connection, String name, int version) throws SQLException {
    try (PreparedStatement update = connection.prepareStatement("UPDATE produkty SET nazwa = ?, wersja = wersja + 1 WHERE id = 1 AND wersja = ?")) {
        update.setString(1, name);
        update.setInt(2, version);
        return update.executeUpdate() == 1 ? "zapisane" : "ktoś zmienił ten produkt, odśwież stronę";
    }
}

`) },
    8: { prompt: 'Dodaj klienta i jego zamówienie. Numer klienta nadaje baza, a zamówienie musi go poznać.', hint: 'RETURN_GENERATED_KEYS i getGeneratedKeys(). Oba zapisy w jednej transakcji.', solution: P(`CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY (START WITH 100) PRIMARY KEY, imie VARCHAR(20) NOT NULL);
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id));`, `db.connection.setAutoCommit(false);
try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO klienci (imie) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
    insert.setString(1, "Ala");
    insert.executeUpdate();
    try (ResultSet keys = insert.getGeneratedKeys()) {
        keys.next();
        int id = keys.getInt(1);
        System.out.println("numer klienta: " + id); // 100
        db.run("INSERT INTO zamowienia VALUES (1, " + id + ")");
    }
}
db.connection.commit();
db.show("SELECT z.nr, k.imie FROM zamowienia z JOIN klienci k ON k.id = z.klient_id"); // 1 Ala
// SELECT MAX(id) byłby błędem: w tej samej chwili ktoś inny mógł dodać klienta.`) },
    9: { prompt: 'Wstaw 5000 produktów po jednym i partią przez addBatch(). Porównaj czas i liczbę wierszy.', hint: 'Wyłącz autocommit w obu wersjach, żeby porównać tylko sposób wysyłania.', solution: P('CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20));', `db.connection.setAutoCommit(false);
for (boolean batch : new boolean[]{false, true}) {
    db.run("DELETE FROM produkty");
    long start = System.nanoTime();
    try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO produkty VALUES (?, ?)")) {
        for (int i = 1; i <= 5000; i++) {
            insert.setInt(1, i);
            insert.setString(2, "produkt " + i);
            if (batch) insert.addBatch(); else insert.executeUpdate();
            if (batch && i % 1000 == 0) insert.executeBatch(); // wysyłka co 1000
        }
    }
    db.connection.commit();
    System.out.println((batch ? "partie: " : "po jednym: ") + (System.nanoTime() - start) / 1_000_000 + " ms");
}
db.show("SELECT COUNT(*) AS wierszy FROM produkty"); // 5000
// Tu baza jest w tym samym programie. Prawdziwy zysk widać przez sieć: 5 wysyłek zamiast 5000.`) },
    10: { prompt: 'Jeden z 4 zapisów w partii jest błędny. Sprawdź, ile weszło, i zapisz dobre, a zły wypisz.', hint: 'BatchUpdateException.getUpdateCounts(). H2 wykonuje resztę partii, PostgreSQL przerywa.', solution: P(start, `List<String> names = Arrays.asList("beret", "pasek", null, "czapka");
try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO produkty (id, nazwa, cena) VALUES (?, ?, 10)")) {
    for (int i = 0; i < names.size(); i++) {
        insert.setInt(1, 10 + i);
        insert.setString(2, names.get(i));
        insert.addBatch();
    }
    insert.executeBatch();
} catch (java.sql.BatchUpdateException e) {
    int[] counts = e.getUpdateCounts();
    for (int i = 0; i < counts.length; i++) {
        if (counts[i] == Statement.EXECUTE_FAILED) System.out.println("zły wiersz nr " + (i + 1) + ", kod " + e.getSQLState()); // 3
    }
}
db.show("SELECT id, nazwa FROM produkty WHERE id >= 10 ORDER BY id"); // beret, pasek, czapka`) },
    11: { prompt: 'Zaktualizuj ceny z tabeli z cennikiem. Produktów spoza cennika nie ruszaj.', hint: 'Podzapytanie w SET i EXISTS w WHERE. Bez EXISTS brakujące dostałyby NULL.', solution: P(start + "\nCREATE TABLE cennik (produkt_id INT PRIMARY KEY, cena INT NOT NULL);\nINSERT INTO cennik VALUES (1, 85), (3, 40);", `System.out.println("bez EXISTS: " + db.attempt("UPDATE produkty p SET cena = (SELECT c.cena FROM cennik c WHERE c.produkt_id = p.id)")); // odrzucone: kapcie dostałyby NULL
System.out.println("zmienione: " + db.change("UPDATE produkty p SET cena = (SELECT c.cena FROM cennik c WHERE c.produkt_id = p.id) WHERE EXISTS (SELECT 1 FROM cennik c WHERE c.produkt_id = p.id)")); // 2
db.show("SELECT nazwa, cena FROM produkty ORDER BY id"); // 85, 30, 40
// PostgreSQL: UPDATE produkty p SET cena = c.cena FROM cennik c WHERE c.produkt_id = p.id`) },
    12: { prompt: 'Zmień ceny różnie: do 40 zł plus 5, powyżej minus 10. Zrób to jednym UPDATE i pokaż, czemu dwa osobne są błędne.', hint: 'CASE WHEN. Przy dwóch poleceniach drugie zobaczy ceny zmienione przez pierwsze.', solution: P(`CREATE TABLE t (id INT, cena INT);
INSERT INTO t VALUES (1, 38), (2, 80);
CREATE TABLE u AS SELECT * FROM t;`, `db.run("UPDATE t SET cena = cena + 5 WHERE cena <= 40");
db.run("UPDATE t SET cena = cena - 10 WHERE cena > 40");
db.show("SELECT id, cena FROM t ORDER BY id"); // 33, 70: pierwszy produkt dostał obie zmiany
db.run("UPDATE u SET cena = CASE WHEN cena <= 40 THEN cena + 5 ELSE cena - 10 END");
db.show("SELECT id, cena FROM u ORDER BY id"); // 43, 70`) },
    13: { prompt: 'Zamień miejscami wartości dwóch kolumn, od i do, tam gdzie są w złej kolejności. Bez kolumny pomocniczej.', hint: 'Prawa strona widzi stare wartości: SET od = koniec, koniec = od.', solution: P(`CREATE TABLE urlopy (id INT, od DATE, koniec DATE);
INSERT INTO urlopy VALUES (1, '2026-05-10', '2026-05-01'), (2, '2026-06-01', '2026-06-05');`, `System.out.println("poprawione: " + db.change("UPDATE urlopy SET od = koniec, koniec = od WHERE od > koniec")); // 1
db.show("SELECT id, od, koniec FROM urlopy ORDER BY id"); // 1: 2026-05-01 i 2026-05-10
// MySQL liczy kolumny po kolei i dałby dwa razy tę samą datę.`) },
    14: { prompt: 'Zamiast usuwać klienta, oznacz go datą usunięcia. Zrób przywracanie i listę bez usuniętych.', hint: 'usunieto TIMESTAMP. Widok aktywni oszczędza powtarzania warunku.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), usunieto TIMESTAMP);
INSERT INTO klienci (id, imie) VALUES (1, 'Ala'), (2, 'Olek');
CREATE VIEW aktywni AS SELECT id, imie FROM klienci WHERE usunieto IS NULL;`, `String delete = "UPDATE klienci SET usunieto = CURRENT_TIMESTAMP WHERE id = 1 AND usunieto IS NULL";
System.out.println("usunięcie: " + db.change(delete)); // 1
System.out.println("drugi raz: " + db.change(delete)); // 0, data pierwszego usunięcia zostaje
db.show("SELECT imie FROM aktywni"); // Olek
db.run("UPDATE klienci SET usunieto = NULL WHERE id = 1");
db.show("SELECT imie FROM aktywni ORDER BY imie"); // Ala, Olek`) },
    15: { prompt: 'Napisz „dodaj albo zmień” dla ustawień użytkownika. Wykonaj zapis trzy razy i policz wiersze.', hint: 'MERGE INTO … USING w H2.', solution: P('CREATE TABLE ustawienia (osoba VARCHAR(20), klucz VARCHAR(20), wartosc VARCHAR(20) NOT NULL, PRIMARY KEY (osoba, klucz));', `save(db.connection, "Ala", "motyw", "jasny");
save(db.connection, "Ala", "motyw", "ciemny");
save(db.connection, "Ala", "jezyk", "pl");
db.show("SELECT klucz, wartosc FROM ustawienia WHERE osoba = 'Ala' ORDER BY klucz"); // jezyk pl, motyw ciemny`, `static void save(Connection connection, String person, String key, String value) throws SQLException {
    String sql = """
            MERGE INTO ustawienia u
            USING (VALUES (CAST(? AS VARCHAR), CAST(? AS VARCHAR), CAST(? AS VARCHAR))) n (osoba, klucz, wartosc)
            ON u.osoba = n.osoba AND u.klucz = n.klucz
            WHEN MATCHED THEN UPDATE SET wartosc = n.wartosc
            WHEN NOT MATCHED THEN INSERT VALUES (n.osoba, n.klucz, n.wartosc)""";
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        statement.setString(1, person);
        statement.setString(2, key);
        statement.setString(3, value);
        statement.executeUpdate();
    }
}

`) },
    16: { prompt: 'Usuń powtórzone wpisy, zostawiając najstarszy z każdej grupy. Najpierw pokaż, co zniknie.', hint: 'Usuń wiersz, jeśli istnieje taki sam z mniejszym id.', solution: P(`CREATE TABLE zgloszenia (id INT PRIMARY KEY, email VARCHAR(20), temat VARCHAR(20));
INSERT INTO zgloszenia VALUES (1, 'ala@x.pl', 'faktura'), (2, 'ala@x.pl', 'faktura'), (3, 'olek@x.pl', 'faktura'), (4, 'ala@x.pl', 'faktura');`, `String duplicate = "EXISTS (SELECT 1 FROM zgloszenia s WHERE s.email = z.email AND s.temat = z.temat AND s.id < z.id)";
db.show("SELECT id, email FROM zgloszenia z WHERE " + duplicate + " ORDER BY id");     // 2 i 4
System.out.println("usunięte: " + db.change("DELETE FROM zgloszenia z WHERE " + duplicate)); // 2
db.show("SELECT id FROM zgloszenia ORDER BY id"); // 1, 3`) },
    17: { prompt: 'Podwyżka o 10% nie może wykonać się dwa razy, nawet gdy ktoś uruchomi skrypt ponownie.', hint: 'Zapisz nazwę wykonanej akcji w tabeli z kluczem głównym, w tej samej transakcji.', solution: P(start + '\nCREATE TABLE wykonane (nazwa VARCHAR(40) PRIMARY KEY, kiedy TIMESTAMP DEFAULT CURRENT_TIMESTAMP);', `for (int i = 1; i <= 2; i++) System.out.println("próba " + i + ": " + once(db, "podwyzka-2026-06", "UPDATE produkty SET cena = ROUND(cena * 1.1)")); // zmieniono 3, już wykonane
db.show("SELECT nazwa, cena FROM produkty ORDER BY id"); // 88, 33, 50`, `static String once(Db db, String name, String sql) throws SQLException {
    db.connection.setAutoCommit(false);
    try (PreparedStatement mark = db.connection.prepareStatement("INSERT INTO wykonane (nazwa) VALUES (?)"); Statement statement = db.connection.createStatement()) {
        mark.setString(1, name);
        mark.executeUpdate(); // drugi raz odrzuci klucz główny
        int changed = statement.executeUpdate(sql);
        db.connection.commit();
        return "zmieniono " + changed;
    } catch (SQLException e) {
        db.connection.rollback();
        if ("23505".equals(e.getSQLState())) return "już wykonane";
        throw e;
    }
}

`) },
    18: { prompt: 'Zapisuj, kto i na co zmienił cenę: stara wartość, nowa, osoba. Zmiana i wpis razem albo wcale.', hint: 'INSERT … SELECT starej ceny przed UPDATE, w jednej transakcji.', solution: P(start + '\nCREATE TABLE historia (produkt_id INT, stara INT, nowa INT, kto VARCHAR(20));', `changePrice(db, 1, 90, "Ala");
changePrice(db, 1, 90, "Olek"); // ta sama cena, nic do zapisania
changePrice(db, 1, -5, "Olek"); // łamie regułę, więc wpis też znika
db.show("SELECT produkt_id, stara, nowa, kto FROM historia"); // 1 80 90 Ala
db.show("SELECT cena FROM produkty WHERE id = 1");             // 90`, `static void changePrice(Db db, int id, int price, String who) throws SQLException {
    db.connection.setAutoCommit(false);
    try (PreparedStatement log = db.connection.prepareStatement("INSERT INTO historia SELECT id, cena, CAST(? AS INT), CAST(? AS VARCHAR) FROM produkty WHERE id = ? AND cena <> ?");
         PreparedStatement update = db.connection.prepareStatement("UPDATE produkty SET cena = ? WHERE id = ?")) {
        log.setInt(1, price);
        log.setString(2, who);
        log.setInt(3, id);
        log.setInt(4, price);
        log.executeUpdate();
        update.setInt(1, price);
        update.setInt(2, id);
        update.executeUpdate();
        db.connection.commit();
    } catch (SQLException e) {
        db.connection.rollback();
        System.out.println("odrzucone: " + price);
    }
}

`) },
    19: { prompt: 'Sprawdź pułapkę OR i AND: usuń buty bez zapasu z kategorii „zima” lub „lato”. Ile wierszy usunie wersja bez nawiasów?', hint: 'AND wiąże mocniej. Policz SELECT-em obie wersje, zanim coś usuniesz.', solution: P(`CREATE TABLE buty (nazwa VARCHAR(20), kategoria VARCHAR(20), sztuk INT);
INSERT INTO buty VALUES ('kozaki', 'zima', 9), ('śniegowce', 'zima', 0), ('klapki', 'lato', 0), ('sandały', 'lato', 4);`, `String wrong = "kategoria = 'zima' OR kategoria = 'lato' AND sztuk = 0";
String right = "(kategoria = 'zima' OR kategoria = 'lato') AND sztuk = 0";
db.show("SELECT nazwa AS bez_nawiasow FROM buty WHERE " + wrong + " ORDER BY nazwa"); // klapki, kozaki, śniegowce
db.show("SELECT nazwa AS z_nawiasami FROM buty WHERE " + right + " ORDER BY nazwa");  // klapki, śniegowce
System.out.println("usunięte: " + db.change("DELETE FROM buty WHERE " + right)); // 2, dziewięć par kozaków ocalało`) },
    20: { prompt: 'Zmień tylko te pola, które podał użytkownik. Zbuduj UPDATE z mapy, ale nazwy kolumn bierz z listy dozwolonych.', hint: 'StringJoiner dla „kolumna = ?”. Wartości zawsze jako parametry.', solution: P(start, `System.out.println(update(db.connection, 1, new TreeMap<>(Map.of("cena", 75, "sztuk", 9)))); // 1
System.out.println(update(db.connection, 1, new TreeMap<>()));                               // 0, nie ma czego zmieniać
try {
    update(db.connection, 1, new TreeMap<>(Map.of("cena = 0 --", 1)));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // Nieznane pole: cena = 0 --
}
db.show("SELECT nazwa, cena, sztuk FROM produkty WHERE id = 1"); // kalosze 75 9`, `static final Set<String> ALLOWED = Set.of("nazwa", "cena", "sztuk");

static int update(Connection connection, int id, Map<String, Object> changes) throws SQLException {
    if (changes.isEmpty()) return 0;
    StringJoiner set = new StringJoiner(", ");
    for (String column : changes.keySet()) {
        if (!ALLOWED.contains(column)) throw new IllegalArgumentException("Nieznane pole: " + column);
        set.add(column + " = ?");
    }
    try (PreparedStatement update = connection.prepareStatement("UPDATE produkty SET " + set + " WHERE id = ?")) {
        int index = 1;
        for (Object value : changes.values()) update.setObject(index++, value);
        update.setInt(index, id);
        return update.executeUpdate();
    }
}

`) },
    21: { prompt: 'Napisz klasę z metodami add, find, rename i remove dla produktów. Brak produktu ma być widoczny w wyniku.', hint: 'Optional dla find, boolean dla rename i remove.', solution: P(start, `Products products = new Products(db.connection);
products.add(4, "beret", 20);
System.out.println(products.find(4) + " " + products.find(99));              // Optional[beret] Optional.empty
System.out.println(products.rename(4, "beret wełniany") + " " + products.rename(99, "x")); // true false
System.out.println(products.remove(4) + " " + products.remove(4));           // true false
db.show("SELECT COUNT(*) AS produktow FROM produkty"); // 3`, `record Products(Connection connection) {
    void add(int id, String name, int price) throws SQLException {
        change("INSERT INTO produkty (id, nazwa, cena) VALUES (?, ?, ?)", id, name, price);
    }

    Optional<String> find(int id) throws SQLException {
        try (PreparedStatement query = connection.prepareStatement("SELECT nazwa FROM produkty WHERE id = ?")) {
            query.setInt(1, id);
            try (ResultSet rows = query.executeQuery()) {
                return rows.next() ? Optional.of(rows.getString(1)) : Optional.empty();
            }
        }
    }

    boolean rename(int id, String name) throws SQLException {
        return change("UPDATE produkty SET nazwa = ? WHERE id = ?", name, id) == 1;
    }

    boolean remove(int id) throws SQLException {
        return change("DELETE FROM produkty WHERE id = ?", id) == 1;
    }

    private int change(String sql, Object... values) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
            return statement.executeUpdate();
        }
    }
}

`) },
    22: { prompt: 'Obniż trzy ceny jednym poleceniem. Jedna z nich spadłaby poniżej zera. Ile wierszy się zmieni?', hint: 'Jedno polecenie to wszystko albo nic, nawet bez własnej transakcji.', solution: P(start, `System.out.println("minus 40: " + db.attempt("UPDATE produkty SET cena = cena - 40")); // odrzucone, kapcie miałyby -10
db.show("SELECT nazwa, cena FROM produkty ORDER BY id"); // 80, 30, 45: nic się nie zmieniło
System.out.println("tylko możliwe: " + db.change("UPDATE produkty SET cena = cena - 40 WHERE cena > 40")); // 2
db.show("SELECT nazwa, cena FROM produkty ORDER BY id"); // 40, 30, 5`) },
    23: { prompt: 'Usuń zamówienie z pozycjami bez CASCADE. Zrób to we właściwej kolejności i sprawdź, czy nic nie zostało.', hint: 'Najpierw pozycje, potem zamówienie, w jednej transakcji.', solution: P(`CREATE TABLE zamowienia (nr INT PRIMARY KEY);
CREATE TABLE pozycje (nr INT NOT NULL REFERENCES zamowienia (nr), produkt VARCHAR(20));
INSERT INTO zamowienia VALUES (1), (2); INSERT INTO pozycje VALUES (1, 'szal'), (1, 'beret'), (2, 'szal');`, `System.out.println("od razu zamówienie: " + db.attempt("DELETE FROM zamowienia WHERE nr = 1")); // odrzucone, kod 23503
db.connection.setAutoCommit(false);
System.out.println("pozycje: " + db.change("DELETE FROM pozycje WHERE nr = 1"));       // 2
System.out.println("zamówienie: " + db.change("DELETE FROM zamowienia WHERE nr = 1")); // 1
db.connection.commit();
db.show("SELECT (SELECT COUNT(*) FROM zamowienia) AS zamowien, (SELECT COUNT(*) FROM pozycje) AS pozycji"); // 1 | 1`) },
    24: { prompt: 'Przelej punkty między dwiema osobami. Uzależnij drugie polecenie od wyniku pierwszego.', hint: 'UPDATE … WHERE punkty >= ?. Gdy zmieni 0 wierszy, zrób rollback().', solution: P(`CREATE TABLE konta (osoba VARCHAR(20) PRIMARY KEY, punkty INT NOT NULL);
INSERT INTO konta VALUES ('Ala', 100), ('Olek', 10);`, `System.out.println(transfer(db, "Ala", "Olek", 60)); // przekazane
System.out.println(transfer(db, "Ala", "Olek", 60)); // za mało punktów
System.out.println(transfer(db, "Ala", "Jan", 10));  // nie ma takiej osoby
db.show("SELECT osoba, punkty FROM konta ORDER BY osoba"); // Ala 40, Olek 70`, `static String transfer(Db db, String from, String to, int points) throws Exception {
    db.connection.setAutoCommit(false);
    if (db.change("UPDATE konta SET punkty = punkty - " + points + " WHERE osoba = '" + from + "' AND punkty >= " + points) == 0) { // stałe wartości z ćwiczenia
        db.connection.rollback();
        return "za mało punktów";
    }
    if (db.change("UPDATE konta SET punkty = punkty + " + points + " WHERE osoba = '" + to + "'") == 0) {
        db.connection.rollback(); // cofa też odjęcie
        return "nie ma takiej osoby";
    }
    db.connection.commit();
    return "przekazane";
}

`) },
    25: { prompt: 'Zrób kolejkę zadań w tabeli: kolejny pracownik bierze najstarsze wolne zadanie i oznacza je swoim imieniem.', hint: 'UPDATE z warunkiem „jeszcze wolne”. Jeśli zmieni 0 wierszy, ktoś był szybszy.', solution: P(`CREATE TABLE zadania (id INT PRIMARY KEY, nazwa VARCHAR(20), kto VARCHAR(20));
INSERT INTO zadania (id, nazwa) VALUES (1, 'faktura'), (2, 'paczka');`, `for (String worker : List.of("Ala", "Olek", "Ewa")) System.out.println(worker + ": " + take(db, worker)); // 1, 2, brak zadań
System.out.println("podebranie zadania 1: " + db.change("UPDATE zadania SET kto = 'Ewa' WHERE id = 1 AND kto IS NULL")); // 0
db.show("SELECT id, kto FROM zadania ORDER BY id");`, `static String take(Db db, String worker) throws Exception {
    while (true) {
        int id;
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT id FROM zadania WHERE kto IS NULL ORDER BY id LIMIT 1")) {
            if (!rows.next()) return "brak zadań";
            id = rows.getInt(1);
        }
        if (db.change("UPDATE zadania SET kto = '" + worker + "' WHERE id = " + id + " AND kto IS NULL") == 1) return "zadanie " + id;
        // ktoś był szybszy, szukamy następnego
    }
}
// PostgreSQL: SELECT … FOR UPDATE SKIP LOCKED

`) },
    26: { prompt: 'Ta sama wiadomość „zapłacono” przychodzi dwa razy. Dolicz wpłatę tylko raz.', hint: 'Numer wiadomości jako klucz główny. Powtórka da 23505.', solution: P(`CREATE TABLE wiadomosci (id VARCHAR(20) PRIMARY KEY);
CREATE TABLE konta (osoba VARCHAR(20) PRIMARY KEY, stan INT NOT NULL);
INSERT INTO konta VALUES ('Ala', 0);`, `for (String message : List.of("m-1", "m-2", "m-1")) System.out.println(message + ": " + handle(db, message, 50)); // przyjęta, przyjęta, powtórka
db.show("SELECT stan FROM konta"); // 100, a nie 150`, `static String handle(Db db, String id, int amount) throws SQLException {
    db.connection.setAutoCommit(false);
    try (PreparedStatement seen = db.connection.prepareStatement("INSERT INTO wiadomosci VALUES (?)"); PreparedStatement pay = db.connection.prepareStatement("UPDATE konta SET stan = stan + ? WHERE osoba = 'Ala'")) {
        seen.setString(1, id);
        seen.executeUpdate();
        pay.setInt(1, amount);
        pay.executeUpdate();
        db.connection.commit();
        return "przyjęta";
    } catch (SQLException e) {
        db.connection.rollback();
        if ("23505".equals(e.getSQLState())) return "powtórka";
        throw e;
    }
}

`) },
    27: { prompt: 'Zsynchronizuj tabelę z plikiem dostawcy: nowe dodaj, zmienione popraw, brakujące wyzeruj. Wypisz trzy liczby.', hint: 'INSERT … NOT EXISTS, UPDATE … EXISTS z różnicą, UPDATE … NOT EXISTS.', solution: P(start + "\nCREATE TABLE plik (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT, sztuk INT);\nUPDATE produkty SET sztuk = 4 WHERE id = 2;\nINSERT INTO plik VALUES (1, 'kalosze', 80, 5), (3, 'szal', 50, 7), (4, 'beret', 20, 3);", `db.connection.setAutoCommit(false);
int zeroed = db.change("UPDATE produkty p SET sztuk = 0 WHERE sztuk <> 0 AND NOT EXISTS (SELECT 1 FROM plik f WHERE f.id = p.id)");
int changed = db.change("UPDATE produkty p SET (nazwa, cena, sztuk) = (SELECT f.nazwa, f.cena, f.sztuk FROM plik f WHERE f.id = p.id) WHERE EXISTS (SELECT 1 FROM plik f WHERE f.id = p.id AND (f.nazwa <> p.nazwa OR f.cena <> p.cena OR f.sztuk <> p.sztuk))");
int added = db.change("INSERT INTO produkty (id, nazwa, cena, sztuk) SELECT id, nazwa, cena, sztuk FROM plik f WHERE NOT EXISTS (SELECT 1 FROM produkty p WHERE p.id = f.id)");
db.connection.commit();
System.out.println("nowe " + added + ", zmienione " + changed + ", wyzerowane " + zeroed); // 1, 1, 1
db.show("SELECT id, nazwa, cena, sztuk FROM produkty ORDER BY id");`) },
    28: { prompt: 'Zapisz, co usuwasz: przed DELETE skopiuj wiersze do kosza, a potem przywróć jeden z nich.', hint: 'INSERT INTO kosz SELECT … z tym samym warunkiem co DELETE.', solution: P(start + '\nCREATE TABLE kosz (id INT, nazwa VARCHAR(20), cena INT, sztuk INT, usunieto TIMESTAMP DEFAULT CURRENT_TIMESTAMP);', `String condition = "cena < 50";
db.connection.setAutoCommit(false);
int copied = db.change("INSERT INTO kosz (id, nazwa, cena, sztuk) SELECT id, nazwa, cena, sztuk FROM produkty WHERE " + condition);
int deleted = db.change("DELETE FROM produkty WHERE " + condition);
if (copied == deleted) db.connection.commit(); else db.connection.rollback();
System.out.println("w koszu: " + copied); // 2
db.run("INSERT INTO produkty (id, nazwa, cena, sztuk) SELECT id, nazwa, cena, sztuk FROM kosz WHERE id = 3");
db.run("DELETE FROM kosz WHERE id = 3");
db.connection.commit();
db.show("SELECT id, nazwa FROM produkty ORDER BY id"); // kalosze, szal
db.show("SELECT id, nazwa FROM kosz");                 // kapcie`) },
    29: { prompt: 'Napisz strażnika, który nie wykona UPDATE ani DELETE bez WHERE i ostrzeże, gdy zmiana dotyczy ponad połowy tabeli.', hint: 'Sprawdź tekst polecenia, wykonaj w transakcji i porównaj z COUNT(*).', solution: P(start, `for (String sql : List.of("DELETE FROM produkty", "UPDATE produkty SET cena = 1 WHERE cena > 0", "UPDATE produkty SET cena = 79 WHERE id = 1")) System.out.println(guarded(db, sql));
db.show("SELECT id, cena FROM produkty ORDER BY id"); // 79, 30, 45`, `static String guarded(Db db, String sql) throws Exception {
    if (sql.matches("(?is)\\\\s*(update|delete)\\\\b.*") && !sql.matches("(?is).*\\\\bwhere\\\\b.*")) return "odmowa: brak WHERE";
    int all;
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM produkty")) {
        rows.next();
        all = rows.getInt(1);
    }
    db.connection.setAutoCommit(false);
    int changed = db.change(sql);
    if (changed * 2 > all) {
        db.connection.rollback();
        return "cofnięte: " + changed + " z " + all + " wierszy";
    }
    db.connection.commit();
    return "wykonane: " + changed;
}

`) },
    30: { prompt: 'Zrób obsługę zamówienia: zapis, zdjęcie towaru z magazynu, zmiana stanu i anulowanie z oddaniem sztuk. Pokaż, że stan się zgadza.', hint: 'Każda operacja w transakcji. Anulować można tylko nowe zamówienie i tylko raz.', solution: P(start + "\nCREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, produkt_id INT NOT NULL REFERENCES produkty (id), ile INT NOT NULL CHECK (ile > 0), stan VARCHAR(20) NOT NULL DEFAULT 'nowe');", `System.out.println("4 pary: " + order(db, 1, 4));          // true
System.out.println("jeszcze 4: " + order(db, 1, 4));       // false, został 1
System.out.println("anulowanie: " + cancel(db, 1));        // true
System.out.println("drugi raz: " + cancel(db, 1));         // false, towar nie wróci dwa razy
System.out.println("znów 4: " + order(db, 1, 4));          // true
db.show("SELECT nr, ile, stan FROM zamowienia ORDER BY nr");
db.show("SELECT p.sztuk AS w_magazynie, (SELECT SUM(ile) FROM zamowienia WHERE stan = 'nowe') AS zamowione FROM produkty p WHERE id = 1"); // 1 | 4, razem nadal 5`, `static boolean order(Db db, int product, int count) throws Exception {
    db.connection.setAutoCommit(false);
    if (db.change("UPDATE produkty SET sztuk = sztuk - " + count + " WHERE id = " + product + " AND sztuk >= " + count) == 0) {
        db.connection.rollback();
        return false;
    }
    db.run("INSERT INTO zamowienia (produkt_id, ile) VALUES (" + product + ", " + count + ")");
    db.connection.commit();
    return true;
}

static boolean cancel(Db db, int number) throws Exception {
    db.connection.setAutoCommit(false);
    if (db.change("UPDATE zamowienia SET stan = 'anulowane' WHERE stan = 'nowe' AND nr = " + number) == 0) {
        db.connection.rollback();
        return false;
    }
    db.run("UPDATE produkty p SET sztuk = sztuk + (SELECT ile FROM zamowienia WHERE nr = " + number + ") WHERE id = (SELECT produkt_id FROM zamowienia WHERE nr = " + number + ")");
    db.connection.commit();
    return true;
}

`) },
  },
  quiz: {
    1: Q('A', 'Czym zajmuje się DML?', ['Pracą na wierszach', 'Budową tabel', 'Prawami dostępu', 'Połączeniem z serwerem bazy'], 'Data Manipulation Language: INSERT, SELECT, UPDATE, DELETE.'),
    2: Q('B', 'Które polecenie nie należy do DML?', ['INSERT', 'ALTER TABLE', 'DELETE', 'UPDATE z kilkoma kolumnami'], 'ALTER zmienia budowę tabeli, więc to DDL.'),
    3: Q('B', 'Które z poleceń niczego nie zmienia?', ['INSERT', 'SELECT', 'UPDATE', 'DELETE z warunkiem WHERE'], 'Dlatego SELECT z tym samym warunkiem to dobra próba przed zmianą.'),
    4: Q('D', 'UPDATE produkty SET cena = 0. Co się stanie?', ['Błąd, brakuje WHERE', 'Zmieni się pierwszy produkt', 'Baza zapyta o zgodę', 'Wszystkie ceny będą równe 0'], 'Bez WHERE pasuje każdy wiersz. Składnia jest poprawna, więc baza nie protestuje.'),
    5: Q('C', 'Co zrobić przed UPDATE z warunkiem na produkcji?', ['Restart', 'Policzyć kolumny', 'SELECT z tym samym WHERE', 'Usunąć stare wiersze z tabeli'], 'Zobaczysz, których wierszy i ilu to dotyczy.'),
    6: Q('C', 'DELETE FROM produkty bez WHERE. Co zostanie?', ['Nic, tabela zniknie', 'Pierwszy wiersz', 'Pusta tabela', 'Wiersze, które mają klucz główny'], 'Znikają wszystkie wiersze. Tabela, kolumny i reguły zostają.'),
    7: Q('A', 'Czym DELETE bez WHERE różni się od DROP TABLE?', ['Po DELETE tabela nadal istnieje', 'Niczym', 'DELETE usuwa kolumny', 'DROP usuwa mniej niż DELETE'], 'Po DELETE możesz od razu wstawiać nowe wiersze.'),
    8: Q('C', 'Czemu pisać INSERT INTO t (a, b), a nie samo INSERT INTO t?', ['Działa szybciej', 'Tak każe Java', 'Nowa kolumna nie zepsuje polecenia', 'Baza nie zna domyślnej kolejności kolumn'], 'Widać też od razu, która wartość do czego należy.'),
    9: Q('C', 'Co zwraca executeUpdate() po UPDATE?', ['Zmienione wiersze', 'Czas', 'Liczbę zmienionych wierszy', 'true, jeśli polecenie nie miało błędu'], 'Zero znaczy, że nic nie pasowało do WHERE. To nie jest wyjątek.'),
    10: Q('B', 'Która metoda JDBC uruchamia SELECT i oddaje wiersze?', ['executeUpdate()', 'executeQuery()', 'addBatch()', 'prepareSelect() z parametrami'], 'Zwraca ResultSet, po którym idziesz metodą next().'),
    11: S('C', 'Co zwróci zapytanie?', ['80, 30, 45', '85, 35, 50', '80, 30, 50', '5, 5, 5'], 'Warunek wybrał tylko szal, a cena wzrosła o 5.', 'UPDATE produkty SET cena = cena + 5 WHERE id = 3;\nSELECT cena FROM produkty ORDER BY id', [prod]),
    12: S('B', 'Co zwróci zapytanie?', ['0', '2', '1', '3'], 'Zniknęły tylko kapcie, które mają 0 sztuk.', 'DELETE FROM produkty WHERE sztuk = 0;\nSELECT COUNT(*) FROM produkty', [prod]),
    13: S('D', 'Co zwróci zapytanie?', ['kalosze', 'Błąd', 'Nic', 'kalosze, kapcie, szal'], 'Warunek do niczego nie pasował, więc nic nie zniknęło. Błędu też nie ma.', 'DELETE FROM produkty WHERE id = 99;\nSELECT nazwa FROM produkty ORDER BY id', [prod]),
    14: S('C', 'Co zwróci zapytanie?', ['1 1', '80 80', '1 80', '80 1'], 'Prawa strona widzi stare wartości, więc sztuk dostało dawną cenę.', 'UPDATE produkty SET cena = 1, sztuk = cena WHERE id = 1;\nSELECT cena, sztuk FROM produkty WHERE id = 1', [prod]),
    15: S('D', 'Dwa polecenia po kolei. Co zwróci zapytanie?', ['43', '38', '28', '33'], 'Po dodaniu 5 cena 43 pasuje już do drugiego warunku i spada o 10. Użyj jednego UPDATE z CASE.', 'UPDATE t SET cena = cena + 5 WHERE cena <= 40;\nUPDATE t SET cena = cena - 10 WHERE cena > 40;\nSELECT cena FROM t', [tab('t', 'cena INT', [[38]])]),
    16: S('D', 'Usuwasz „zima lub lato, bez zapasu”. Co zostanie?', ['kozaki, sandaly', 'Nic', 'kozaki', 'sandaly'], 'AND wiąże mocniej niż OR, więc zniknęła cała zima, także kozaki z zapasem. Zabrakło nawiasów.', "DELETE FROM buty\nWHERE kategoria = 'zima' OR kategoria = 'lato' AND sztuk = 0;\nSELECT nazwa FROM buty", [tab('buty', 'nazwa VARCHAR(20), kategoria VARCHAR(20), sztuk INT', [['kozaki', 'zima', 9], ['klapki', 'lato', 0], ['sandaly', 'lato', 4]])]),
    17: B('C', 'Tabela ma cztery kolumny. Co się stanie?', ['Czwarta będzie pusta', 'Czwarta dostanie 0', 'Błąd, brakuje wartości', 'Wiersz wejdzie, a baza ostrzeże'], 'Bez nazw kolumn trzeba podać wszystkie wartości po kolei.', "CREATE TABLE produkty (id INT, nazwa VARCHAR(20), cena INT, sztuk INT);\nINSERT INTO produkty VALUES (4, 'beret', 20)"),
    18: S('D', 'Co zwróci zapytanie?', ['3', '4', '2', '5'], 'Jedno polecenie dodało dwa wiersze do trzech istniejących.', "INSERT INTO produkty (id, nazwa) VALUES (4, 'beret'), (5, 'pasek');\nSELECT COUNT(*) FROM produkty", [prod]),
    19: S('B', 'Co trafi do archiwum?', ['kalosze', 'kapcie', 'szal', 'kalosze, szal'], 'INSERT … SELECT kopiuje wynik zapytania, tu produkty bez zapasu.', 'CREATE TABLE archiwum (nazwa VARCHAR(20));\nINSERT INTO archiwum SELECT nazwa FROM produkty WHERE sztuk = 0;\nSELECT nazwa FROM archiwum', [prod]),
    20: S('C', 'Zostały 2 szale, klient chce 3. Co zwróci zapytanie?', ['-1', '0', '2', 'Błąd'], 'Warunek sztuk >= 3 nie pasuje, więc nic się nie zmienia, a executeUpdate() zwraca 0.', 'UPDATE produkty SET sztuk = sztuk - 3\nWHERE id = 3 AND sztuk >= 3;\nSELECT sztuk FROM produkty WHERE id = 3', [prod]),
    21: B('C', 'Co się stanie?', ['Nadpisze kalosze', 'Doda drugi wiersz z id 1', 'Błąd, id 1 jest zajęte', 'Nada wierszowi następny wolny numer'], 'Klucz główny się nie powtarza. „Dodaj albo zmień” to ON CONFLICT lub MERGE.', "CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20));\nINSERT INTO produkty VALUES (1, 'kalosze');\nINSERT INTO produkty VALUES (1, 'beret')"),
    22: S('A', 'Co zwróci zapytanie?', ['ciemny', 'jasny', 'jasny, ciemny', 'Błąd'], 'Klucz już był, więc MERGE poprawił istniejący wiersz.', "CREATE TABLE ust (klucz VARCHAR(20) PRIMARY KEY, wartosc VARCHAR(20));\nINSERT INTO ust VALUES ('motyw', 'jasny');\nMERGE INTO ust KEY (klucz) VALUES ('motyw', 'ciemny');\nSELECT wartosc FROM ust"),
    23: S('B', 'Produktu 2 nie ma w cenniku. Co zwróci zapytanie?', ['85, 30, 40', '85, NULL, 40', '85, 0, 40', 'Błąd'], 'Podzapytanie bez wyniku daje NULL i nadpisuje starą cenę. Dodaj WHERE EXISTS.', 'UPDATE produkty p SET cena =\n    (SELECT c.cena FROM cennik c WHERE c.id = p.id);\nSELECT cena FROM produkty ORDER BY id', [prod, tab('cennik', 'id INT, cena INT', [[1, 85], [3, 40]])]),
    24: S('A', 'Co zwróci zapytanie?', ['2026-05-01 2026-05-10', '2026-05-10 2026-05-10', '2026-05-01 2026-05-01', '2026-05-10 2026-05-01'], 'Obie strony widzą stare wartości, więc daty zamieniają się miejscami. MySQL zadziałałby inaczej.', 'UPDATE urlopy SET od = koniec, koniec = od;\nSELECT od, koniec FROM urlopy', [tab('urlopy', 'od DATE, koniec DATE', [['2026-05-10', '2026-05-01']])]),
    25: S('A', 'Co zwróci zapytanie?', ['80, 45', '80, 30, 45', '30', 'Nic'], 'Wiersz nadal jest w tabeli, ale warunek go pomija. Tak działa usuwanie przez znacznik.', "ALTER TABLE produkty ADD COLUMN usunieto DATE;\nUPDATE produkty SET usunieto = '2026-05-04' WHERE id = 2;\nSELECT cena FROM produkty WHERE usunieto IS NULL ORDER BY id", [prod]),
    26: Q('D', 'executeUpdate() zwrócił 0 przy zapisie formularza. Co pokazać?', ['„Zapisano”', 'Nic', 'Białą stronę', '„Tego produktu już nie ma” albo 404'], 'Zignorowane zero to jedna z najczęstszych cichych pomyłek.'),
    27: Q('D', 'Dwóch klientów kupuje ostatnią sztukę. Co jest bezpieczne?', ['SELECT, a potem UPDATE', 'Szybszy serwer', 'Sprawdzenie w przeglądarce', 'UPDATE … WHERE sztuk >= 1 i sprawdzenie wyniku'], 'Baza wykona je po kolei, więc drugie zobaczy zero i zmieni 0 wierszy.'),
    28: Q('C', 'Czemu sztuk = sztuk - 1 jest lepsze niż zapis policzony w Javie?', ['Jest krótsze', 'Java źle odejmuje', 'Nikt nie wejdzie między odczyt a zapis', 'Baza zaokrągla wynik do pełnych sztuk'], 'Inaczej dwie osoby odczytają 5 i obie zapiszą 4.'),
    29: Q('D', 'Dwie osoby edytują ten sam opis. Jak nie zgubić zmian pierwszej?', ['Zapisać dwa razy', 'Zamknąć drugą stronę', 'Prosić, by się umawiały', 'Kolumna wersja w WHERE'], 'Druga osoba zmieni 0 wierszy i dowie się, że trzeba odświeżyć. W JPA: @Version.'),
    30: Q('D', 'Skąd wziąć numer nadany przez bazę po INSERT?', ['SELECT MAX(id)', 'Policzyć wiersze', 'Zgadnąć', 'getGeneratedKeys() albo RETURNING'], 'MAX(id) może już należeć do kogoś innego.'),
    31: Q('A', 'Import 100 000 wierszy po jednym INSERT trwa godzinę. Co przyspieszy najbardziej?', ['Partie i jedna transakcja na kilka tysięcy', 'Dłuższe nazwy', 'Więcej kolumn', 'Osobne połączenie dla każdego wiersza'], 'Większość czasu to podróż przez sieć i osobne zatwierdzanie.'),
    32: Q('C', 'PostgreSQL ma polecenie na ogromne importy. Które?', ['INSERT ALL', 'BULK', 'COPY', 'LOAD EVERYTHING FAST'], 'Czyta strumień lub plik i bywa wielokrotnie szybsze niż INSERT.'),
    33: Q('A', 'W PostgreSQL jeden wiersz w partii jest zły. Co z resztą transakcji?', ['Trzeba ją cofnąć', 'Reszta zapisze się sama', 'Zły wiersz znika', 'Baza poprawi go na podstawie poprzedniego'], 'Pomagają: sprawdzenie danych wcześniej, ON CONFLICT albo SAVEPOINT.'),
    34: Q('C', 'INSERT … ON CONFLICT DO NOTHING. Co zwróci przy powtórce?', ['Błąd', '1', '0 zmienionych wierszy', 'Stary wiersz w całości'], 'Stary wiersz zostaje bez zmian, a program idzie dalej.'),
    35: Q('D', 'INSERT … ON CONFLICT DO UPDATE. Czego wymaga?', ['Pustej tabeli', 'Transakcji z hasłem', 'Dwóch połączeń', 'UNIQUE lub klucza na podanych kolumnach'], 'Bez tej reguły baza nie wie, co znaczy „już jest”.'),
    36: Q('D', 'Zaznaczasz w edytorze dwie linie UPDATE bez trzeciej z WHERE i uruchamiasz. Skutek?', ['Błąd', 'Nic', 'Edytor doda WHERE', 'Zmienią się wszystkie wiersze'], 'Wielu pisze najpierw WHERE, a dopiero potem resztę. Transakcja pozwala się cofnąć.'),
    37: Q('A', 'UPDATE bez WHERE już zatwierdzony. Co teraz?', ['Kopia zapasowa odtworzona obok i przeniesienie wartości', 'ROLLBACK', 'UPDATE z minusem', 'Zamknąć okno i uruchomić je ponownie'], 'Po COMMIT nie ma cofania. Niektóre bazy mają historię wierszy, ale trzeba ją włączyć wcześniej.'),
    38: Q('B', 'Autocommit w JDBC jest domyślnie…', ['wyłączony', 'włączony: każde polecenie zatwierdza się samo', 'losowy', 'włączony tylko dla poleceń SELECT'], 'Dlatego przed ręczną poprawką otwórz transakcję.'),
    39: Q('D', 'Po poprawce okno z transakcją zostało otwarte na noc. Co się dzieje?', ['Nic', 'Zatwierdzi się o północy', 'Wiersze się skopiują', 'Zmienione wiersze są zablokowane dla innych'], 'Zapisy innych osób czekają. Zawsze kończ COMMIT albo ROLLBACK.'),
    40: Q('A', 'Skrypt z podwyżką o 10% uruchomił się dwa razy. Jaka jest cena 100 zł?', ['121', '110', '120', '100, bo drugi raz nic nie zmieni'], '100 × 1,1 × 1,1. Zapisuj wykonane akcje, żeby drugi raz się nie udał.'),
    41: Q('D', 'Które polecenie można bezpiecznie powtórzyć?', ['SET cena = cena + 5', 'SET sztuk = sztuk - 1', 'INSERT bez klucza', "SET stan = 'oplacone' WHERE id = 7"], 'Wynik po dwóch razach jest taki sam jak po jednym.'),
    42: Q('A', 'Usunąć klienta czy oznaczyć jako usuniętego? Co przemawia za oznaczeniem?', ['Można przywrócić, a historia zostaje', 'Zwalnia miejsce', 'Usuwa dane osobowe', 'Skraca każde zapytanie w aplikacji'], 'Wadą jest warunek usunieto IS NULL, o którym trzeba pamiętać wszędzie.'),
    43: Q('C', 'Klient żąda usunięcia danych osobowych. Czy znacznik „usunieto” wystarczy?', ['Tak', 'Tak, po 30 dniach', 'Nie, dane trzeba skasować lub zamazać', 'Nie, trzeba usunąć całą tabelę'], 'Faktury zostają przez okres wymagany prawem, resztę danych usuń.'),
    44: Q('B', 'Usuwasz zamówienie, ale są pozycje z kluczem obcym. Kolejność?', ['Zamówienie, pozycje', 'Pozycje, zamówienie', 'Obojętnie', 'Najpierw klient, potem jego pozycje'], 'Odwrotnie baza odmówi kodem 23503. Całość w jednej transakcji.'),
    45: Q('A', 'Co robi UPDATE … RETURNING w PostgreSQL?', ['Zmienia i od razu oddaje zmienione wiersze', 'Cofa zmianę', 'Zwraca starą tabelę', 'Zapisuje kopię zmienionych wierszy do pliku na serwerze'], 'Oszczędza drugi SELECT. Działa też z INSERT i DELETE.'),
    46: Q('C', 'Kto zmienił cenę i kiedy? Gdzie to zapisać?', ['W nazwie produktu', 'Nigdzie', 'W tabeli historii, w tej samej transakcji', 'W osobnym arkuszu wysyłanym w piątek'], 'Zmiana i ślad po niej powstają razem albo wcale.'),
    47: Q('B', 'Zmiana miliona wierszy jednym UPDATE na żywej bazie. Ryzyko?', ['Brak', 'Długo zablokowane wiersze', 'Zmiana typów', 'Baza zmieni tylko pierwszy tysiąc'], 'Zmieniaj partiami, np. po 5000, i zatwierdzaj po każdej.'),
    48: Q('D', 'UPDATE t SET x = 5 WHERE x = 5. Czy to coś kosztuje?', ['Nie', 'Tylko w MySQL', 'Tylko bez indeksu', 'Tak, baza i tak zapisuje wiersz'], 'W PostgreSQL powstaje nowa wersja wiersza. Dodaj warunek, by zmieniać tylko różne.'),
    49: Q('A', 'W UPDATE wartości przychodzą od użytkownika. Jak je podać?', ['Przez parametry ?', 'Sklejając tekst', 'W cudzysłowach', 'Po usunięciu wszystkich spacji'], "Sklejone O'Neil psuje zapytanie, a złośliwy tekst może zmienić jego sens."),
    50: Q('B', 'Czy nazwę kolumny można podać przez ?', ['Tak', 'Nie, sprawdź ją z listą dozwolonych', 'Tak, w cudzysłowie', 'Tak, ale tylko w poleceniu DELETE'], 'Znak ? zastępuje wartości. Nazwy wybierasz w kodzie z gotowej listy.'),
    51: Q('B', 'save() w Spring Data dla nowego obiektu bez id. Co zrobi?', ['UPDATE', 'INSERT', 'SELECT', 'DELETE i zaraz potem INSERT'], 'Z ustawionym id Hibernate najpierw sprawdzi, czy taki wiersz istnieje.'),
    52: Q('D', 'W Spring Data usuwasz 10 000 obiektów przez deleteAll(lista). Czemu to wolne?', ['Baza śpi', 'Lista jest za krótka', 'Brakuje nazw', 'Osobny DELETE dla każdego obiektu'], 'Zapytanie @Modifying z jednym DELETE … WHERE zrobi to naraz.'),
    53: Q('B', 'INSERT z pętli dla 1 mln wierszy w jednej transakcji i jeden błąd na końcu. Skutek?', ['Zostanie 999 999', 'Wszystko się cofnie', 'Błędny wiersz zniknie', 'Zostanie pierwsza połowa wierszy'], 'Większe partie są szybsze, ale więcej się powtarza po błędzie. Kilka tysięcy to dobry kompromis.'),
    54: Q('B', 'DELETE FROM t WHERE id IN (…) z 5000 numerów w tekście. Lepiej?', ['Dopisać jeszcze 5000', 'Numery do tabeli tymczasowej i JOIN lub EXISTS', '5000 osobnych połączeń', 'Zapisać numery w nazwie tabeli'], 'Bazy mają limity liczby parametrów i długo czytają takie zapytania.'),
    55: Q('B', 'Kolejka zadań w tabeli i trzech pracowników. Jak uniknąć podwójnego wzięcia?', ['SELECT i nadzieja', 'UPDATE … WHERE kto IS NULL i sprawdzenie wyniku', 'Losowy wybór', 'Uruchamiać pracowników co godzinę, zawsze po kolei i pojedynczo'], 'Kto zmienił 1 wiersz, ten ma zadanie. PostgreSQL ma do tego FOR UPDATE SKIP LOCKED.'),
    56: Q('D', 'Ta sama wiadomość o płatności przyszła dwa razy. Jak nie doliczyć podwójnie?', ['Sprawdzić zegar', 'Usunąć obie', 'Odjąć w nocy', 'Zapisać jej numer jako klucz w tej samej transakcji'], 'Powtórka da 23505, a cała transakcja się cofnie.'),
    57: Q('A', 'Zmiana stanu zamówienia z „nowe” na „oplacone”. Najbezpieczniejszy warunek?', ["WHERE id = ? AND stan = 'nowe'", 'WHERE id = ?', "WHERE stan = 'nowe'", 'WHERE id > ? AND stan IS NOT NULL'], 'Anulowane w międzyczasie zamówienie nie zmieni się w opłacone.'),
    58: Q('C', 'Która wartość domyślna zadziała przy INSERT z pominiętą kolumną?', ['Zero', 'Pusty tekst', 'Ta z DEFAULT, a bez niej NULL', 'Wartość z ostatnio dodanego wiersza'], 'Gdy kolumna jest NOT NULL i nie ma DEFAULT, zapis się nie uda.'),
    59: Q('A', 'UPDATE produkty SET cena = 70 WHERE nazwa = \'szal\', a szali jest 12. Ile zmieni?', ['12', '1', '0', 'Tylko ostatnio dodany'], 'Do zmiany jednego wiersza używaj klucza, a nie nazwy.'),
    60: Q('B', 'Polecenie zmieniło 12 wierszy, a miało 1. Jesteś przed COMMIT. Co robisz?', ['COMMIT', 'ROLLBACK', 'Drugi UPDATE z minusem', 'Usuwam jedenaście pozostałych wierszy'], 'I dopiero teraz szukasz lepszego warunku, bez pośpiechu.'),
    61: Q('C', 'Czy SELECT … FOR UPDATE coś zmienia w danych?', ['Tak', 'Usuwa wiersze', 'Nie, ale blokuje wybrane wiersze dla innych', 'Nie, to zwykły SELECT o dłuższej nazwie'], 'Przydaje się, gdy przed zmianą trzeba coś sprawdzić w Javie.'),
    62: Q('D', 'Jak dodać brakujące produkty z pliku, a istniejące zostawić?', ['UPDATE', 'DELETE, potem INSERT', 'TRUNCATE i import', 'INSERT … SELECT … WHERE NOT EXISTS'], 'W PostgreSQL krócej: ON CONFLICT DO NOTHING.'),
    63: Q('C', 'DELETE i ponowny INSERT zamiast UPDATE. Jaki kłopot?', ['Żaden', 'Za szybko', 'Znikną powiązane wiersze z CASCADE lub baza odmówi', 'Nowy wiersz będzie miał mniej kolumn'], 'Tak działa REPLACE INTO w MySQL, dlatego trzeba z nim uważać.'),
    64: Q('D', 'Import ma 3 złe wiersze na 10 000. Najlepsze podejście?', ['Przerwać i milczeć', 'Zapisać je jako puste', 'Usunąć regułę', 'Zapisać dobre, a złe wypisać z numerem i powodem'], 'Ktoś poprawi trzy linie zamiast szukać w dziesięciu tysiącach.'),
    65: Q('B', 'Co sprawdza test metody sell()?', ['Tylko udaną sprzedaż', 'Udaną, brak sztuk, brak produktu i stan po każdej', 'Czy metoda ma krótką nazwę', 'Czy w teście użyto prawdziwego klienta'], 'Najważniejsze, że po nieudanej próbie stan się nie zmienił.'),
    66: Q('B', 'Data ostatniej zmiany w tabeli. Kto ją ustawi?', ['DEFAULT CURRENT_TIMESTAMP', 'Trzeba ją zmieniać w każdym UPDATE lub triggerem', 'Baza sama z siebie', 'Pierwszy SELECT wykonany po zmianie'], 'DEFAULT działa tylko przy INSERT. MySQL ma dodatek ON UPDATE CURRENT_TIMESTAMP.'),
    67: Q('C', 'DELETE z tabeli PostgreSQL usunął 90% wierszy, a plik jest tak samo duży. Czemu?', ['Błąd', 'DELETE nie zadziałał', 'Miejsce czeka na nowe wiersze', 'Baza trzyma je na wypadek polecenia UNDO'], 'VACUUM oznacza je jako wolne. Zmniejsza plik dopiero VACUUM FULL, które blokuje tabelę.'),
    68: Q('D', 'Zmieniasz klucz główny wiersza przez UPDATE. Czemu to zły pomysł?', ['Baza zabrania', 'Jest wolne', 'Klucz się wydłuży', 'Wskazują na niego inne tabele i zapisane linki'], 'Klucz powinien być stały. To, co się zmienia, trzymaj w zwykłej kolumnie.'),
    69: Q('D', 'Który zapis dodaje wiersz tylko raz, nawet przy dwóch kliknięciach?', ['Dwa INSERT-y', 'INSERT i DELETE', 'SELECT przed INSERT', 'INSERT z numerem żądania w kolumnie UNIQUE'], 'Zablokowany przycisk na stronie też pomaga, ale nie zastąpi reguły.'),
    70: Q('C', 'Czy kolejność wierszy w INSERT decyduje o kolejności w SELECT?', ['Tak', 'Tak, bez klucza', 'Nie, porządek daje tylko ORDER BY', 'Tak, dopóki tabela jest mała'], 'Po kilku zmianach baza może oddać wiersze zupełnie inaczej.'),
    71: Q('C', 'UPDATE produkty SET cena = cena * 1.1 na kolumnie INT z ceną 45. Co wyjdzie w H2?', ['49.5', '49', '50', 'Błąd'], '49,5 zaokrągla się do całości. Na ceny lepszy jest DECIMAL(10,2).'),
    72: Q('B', 'Polecenie zmienia wiersze w dwóch tabelach. Ile UPDATE-ów trzeba?', ['Jeden', 'Dwa, w jednej transakcji', 'Zero', 'Dwa, w dwóch osobnych transakcjach'], 'Standardowy UPDATE zmienia jedną tabelę. Transakcja pilnuje, by nie zostać w połowie.'),
    73: Q('C', 'Masz poprawić 7 wierszy o znanych numerach. Najlepszy warunek?', ['WHERE cena > 0', "WHERE nazwa LIKE '%'", 'WHERE id IN (3, 8, 12, 15, 20, 21, 40)', 'WHERE id BETWEEN 3 AND 40'], 'BETWEEN objąłby też wszystkie numery pomiędzy. Oczekiwany wynik: 7.'),
    74: Q('A', 'Jak przygotować ręczną poprawkę dla kolegi z uprawnieniami?', ['SELECT, UPDATE w transakcji i oczekiwana liczba wierszy', 'Sam UPDATE', 'Opis słowny', 'Zrzut ekranu z tabelą przed zmianą i prośba o szybkie poprawienie'], 'Kolega porówna liczbę i zdecyduje: COMMIT czy ROLLBACK.'),
    75: Q('B', 'Czemu warto zapisywać stare wartości przed poprawką?', ['Dla ozdoby', 'Łatwo je przywrócić, gdy poprawka była zła', 'Bo wymaga tego SQL', 'Bo UPDATE nie działa bez kopii'], 'Wystarczy CREATE TABLE kopia AS SELECT … z tym samym warunkiem.'),
    76: Q('C', 'Klient kliknął „zapisz” i zerwał internet. Czy zapis się udał?', ['Na pewno nie', 'Na pewno tak', 'Nie wiadomo, trzeba to sprawdzić lub móc powtórzyć', 'Udała się połowa kolumn'], 'Dlatego operacje projektuje się tak, by powtórka nie szkodziła.'),
    77: Q('D', 'UPDATE z JOIN w PostgreSQL. Jaki zapis?', ['UPDATE JOIN', 'UPDATE … INNER', 'MERGE JOIN UPDATE', 'UPDATE p SET … FROM cennik c WHERE c.id = p.id'], 'W standardzie SQL jest podzapytanie, a MySQL pozwala na UPDATE … JOIN.'),
    78: Q('B', 'UPDATE p SET … FROM cennik c bez warunku łączącego. Skutek?', ['Błąd', 'Każdy produkt dostanie jakąś cenę z cennika', 'Nic', 'Zmienią się tylko produkty spoza cennika'], 'Powstają wszystkie pary. Sprawdź najpierw taki sam SELECT z JOIN.'),
    79: Q('A', 'Zamówienie anulowane dwa razy. Co pilnuje, by towar wrócił raz?', ["Warunek stan = 'nowe' i sprawdzenie, czy zmieniono 1 wiersz", 'Data', 'Kolejność kolumn', 'Dwa osobne połączenia do bazy, jedno na zapis, drugie na odczyt'], 'Druga próba zmienia 0 wierszy, więc towaru już nie oddajemy.'),
    80: Q('A', 'Czy INSERT może się udać, a dane i tak znikną?', ['Tak, gdy transakcja zostanie cofnięta', 'Nie', 'Tak, po godzinie', 'Tak, jeśli nikt ich nie odczyta'], 'Udane polecenie to jeszcze nie COMMIT.'),
    81: Q('D', 'W Javie: catch (SQLException e) {} przy zapisie. Co jest źle?', ['Nic', 'Zła nazwa', 'Brak finally', 'Użytkownik myśli, że zapisano, a błąd zniknął'], 'Zaloguj i rzuć dalej albo pokaż komunikat.'),
    82: Q('A', 'Zapisy do bazy tylko do odczytu (replika). Co się stanie?', ['Błąd, zapis musi iść do głównej', 'Zapis poczeka', 'Zapis przejdzie do głównej sam', 'Replika zapisze go i wyśle w nocy'], 'Odczyty można rozdzielić na kopie, zapisy trafiają w jedno miejsce.'),
    83: Q('B', 'Po zapisie strona pokazuje jeszcze stare dane. Możliwa przyczyna?', ['Zły INSERT', 'Odczyt z repliki lub pamięci podręcznej', 'Brak WHERE', 'Za mało kolumn w tabeli'], 'Kopia nadąża z opóźnieniem. Tuż po zapisie czytaj z głównej bazy.'),
    84: Q('C', 'Kiedy TRUNCATE zamiast DELETE bez WHERE?', ['Zawsze', 'Na produkcji co noc', 'Gdy świadomie czyścisz całą tabelę, np. w testach', 'Gdy chcesz zachować połowę wierszy'], 'Zwykle jest dużo szybsze, ale w części baz nie da się go cofnąć.'),
    85: Q('A', 'Jak dopisać tekst na końcu istniejącej notatki?', ["SET uwagi = COALESCE(uwagi, '') || ' nowe'", "SET uwagi + ' nowe'", 'INSERT INTO uwagi', "SET uwagi = ' nowe' WHERE uwagi IS NULL"], 'Bez COALESCE pusta notatka zostałaby pusta, bo NULL || tekst daje NULL.'),
    86: Q('C', 'Skrypt ma INSERT danych startowych. Jak go uczynić powtarzalnym?', ['Uruchamiać raz i uważać', 'Losowe id', 'WHERE NOT EXISTS lub ON CONFLICT DO NOTHING', 'Usuwać całą bazę przed każdym startem'], 'Drugi raz niczego nie doda i nie zgłosi błędu.'),
    87: Q('D', 'Kolumna dostaje wartość z formularza: „ 80 zł ”. Gdzie to oczyścić?', ['W CSS', 'W SELECT przy każdym odczycie', 'Nigdzie', 'W Javie, przed zapisem'], 'W bazie ma być liczba 80. Wtedy działają sumy i sortowanie.'),
    88: Q('B', 'Zmiana ceny ma działać od jutra. Jak ją zapisać?', ['UPDATE o północy z budzikiem', 'INSERT do tabeli cen z jutrzejszą datą', 'UPDATE dzisiaj', 'Zapisać w notatkach i zmienić rano'], 'Zapytanie samo wybierze cenę obowiązującą danego dnia.'),
    89: Q('A', 'Po co przy masowej zmianie ORDER BY id w partiach?', ['Wiadomo, gdzie wznowić po przerwie', 'Baza tego wymaga', 'Żeby ładniej wyglądało', 'Żeby wiersze dostały nowe numery, kolejno od jedynki'], 'Zapisz ostatni zmieniony numer i ruszaj od następnego.'),
    90: Q('D', 'Jak sprawdzić, czy UPDATE użyje indeksu?', ['Uruchomić go trzy razy', 'Zapytać kolegę', 'Policzyć litery', 'EXPLAIN pokazuje plan także dla UPDATE'], 'Bez indeksu na kolumnie z WHERE baza czyta całą tabelę. Uwaga: EXPLAIN ANALYZE naprawdę wykona zmianę.'),
    91: Q('A', 'Rekrutacja: „jak bezpiecznie poprawisz dane na produkcji?”', ['SELECT, transakcja, porównanie liczby, COMMIT', 'Szybko i w nocy', 'UPDATE i sprawdzę potem', 'Poproszę klienta, żeby poprawił sam'], 'Dodaj kopię starych wartości i drugą parę oczu.'),
    92: Q('A', 'Rekrutacja: „co to jest lost update?”', ['Dwie osoby czytają to samo, a drugi zapis kasuje pierwszy', 'Zerwane połączenie', 'UPDATE bez WHERE', 'Zmiana, której nie zapisano w logach aplikacji ani w historii bazy'], 'Rozwiązania: obliczenie w bazie, kolumna wersja albo blokada wiersza.'),
    93: Q('B', 'Rekrutacja: „jak wstawisz milion wierszy?”', ['W pętli po jednym', 'Partiami, w transakcjach, a w PostgreSQL przez COPY', 'Jednym INSERT z milionem parametrów', 'W milionie wątków jednocześnie'], 'Wspomnij, że złe wiersze trafiają do raportu.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['UPDATE bez WHERE zgłasza błąd', 'DELETE zostawia tabelę', 'executeUpdate() zwraca liczbę wierszy', 'INSERT może dodać kilka wierszy'], 'Działa bez ostrzeżenia i zmienia wszystko.'),
    95: Q('B', 'Który zapis sprzedaży jest najlepszy?', ['UPDATE t SET sztuk = 4', 'UPDATE t SET sztuk = sztuk - 1 WHERE id = ? AND sztuk >= 1', 'UPDATE t SET sztuk = sztuk - 1', 'UPDATE t SET sztuk = ? WHERE id = ?'], 'Dotyczy jednego produktu, liczy w bazie i nie zejdzie poniżej zera.'),
    96: Q('D', '„Klikam zapisz, jest »zapisano«, a dane stare”. Co sprawdzisz?', ['Monitor', 'Sortowanie', 'Kolor przycisku', 'Czy kod sprawdza wynik executeUpdate() i robi COMMIT'], 'Zero zmienionych wierszy i brak zatwierdzenia wyglądają dla użytkownika tak samo.'),
    97: Q('A', '„W nocy wszystkie rabaty zmieniły się na 20%”. Czego szukasz?', ['Polecenia UPDATE bez WHERE lub z za szerokim warunkiem', 'Awarii prądu', 'Zmiany typu kolumny', 'Zbyt długiego zapytania SELECT'], 'Zacznij od zadań nocnych i historii zmian.'),
    98: Q('A', 'Ułóż kolejność poprawki.', ['SELECT, BEGIN, UPDATE, sprawdzenie, COMMIT', 'UPDATE, SELECT, BEGIN, COMMIT', 'BEGIN, COMMIT, UPDATE, SELECT', 'COMMIT, UPDATE, SELECT, ROLLBACK'], 'BEGIN musi być przed UPDATE, inaczej nie będzie czego cofać.'),
    99: Q('C', 'Co wybierzesz do „dodaj do koszyka”?', ['Sam INSERT', 'Sam UPDATE', 'Dodaj albo zwiększ: ON CONFLICT lub MERGE', 'DELETE, a potem zawsze nowy INSERT'], 'Pierwsze kliknięcie doda wiersz, następne zwiększą liczbę.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Szybki UPDATE to dobry UPDATE', 'Najpierw sprawdź WHERE, potem zmieniaj i policz wiersze', 'Baza sama zatrzyma pomyłkę', 'DELETE zawsze można cofnąć następnego dnia'], 'Te trzy nawyki oszczędzają większości nocnych telefonów.'),
  },
  grafiki: [
    { plik: 'q-zgubiony', pytania: [28, 29, 92], svg: ['osCzasu', { title: 'Zostało 5 sztuk. Ala i Olek sprzedają po jednej',
      alt: 'Ala czyta 5, Olek czyta 5. Ala zapisuje 4, Olek zapisuje 4. Sprzedano dwie sztuki, a stan zmalał o jedną.',
      actors: ['Ala', 'Olek'], steps: [{ who: 0, text: 'czyta 5', tone: 'net' }, { who: 1, text: 'czyta 5', tone: 'net' }, { who: 0, text: 'zapisuje 4', tone: 'host' }, { who: 1, text: 'zapisuje 4', tone: 'no' }], note: 'Powinno być 3. SET sztuk = sztuk - 1 policzy to dobrze.' }] },
    { plik: 'q-stare', pytania: [14, 24], svg: ['tabele', { title: 'SET cena = 1, sztuk = cena',
      alt: 'Przed zmianą cena 80 i sztuk 5. Po zmianie cena 1 i sztuk 80, bo prawa strona czyta stary wiersz.',
      tables: [{ name: 'stary wiersz', cols: ['cena', 'sztuk'], rows: [[80, 5]], cell: { '0,0': 'host' } }, { name: 'nowy wiersz', cols: ['cena', 'sztuk'], rows: [[1, 80]], cell: { '0,1': 'host' }, tone: 'ok' }], arrow: 'liczy ze starego', note: 'Wszystkie wartości po prawej pochodzą ze starego wiersza (wyjątek: MySQL).' }] },
    { plik: 'q-nawiasy', pytania: [16], svg: ['tabele', { title: "kategoria = 'zima' OR kategoria = 'lato' AND sztuk = 0",
      alt: 'Kozaki zimowe mają 9 sztuk i zostają usunięte bez nawiasów, choć z nawiasami by zostały. Klapki znikają w obu wersjach, sandały zostają.',
      tables: [{ name: 'co zniknie?', cols: ['nazwa', 'kategoria', 'sztuk', 'bez nawiasów', '(… OR …) AND …'], rows: [['kozaki', 'zima', 9, 'zniknie', 'zostanie'], ['klapki', 'lato', 0, 'zniknie', 'zniknie'], ['sandaly', 'lato', 4, 'zostanie', 'zostanie']], cell: { '0,3': 'no', '0,4': 'ok' } }], note: 'Najpierw liczy się AND, więc „zima” stoi sama, bez warunku na sztuki.' }] },
    { plik: 'q-wersja', pytania: [26, 57, 79], svg: ['warstwy', { title: 'Co mówi wynik executeUpdate()?',
      alt: 'Zero: nic nie pasowało, wiersza nie ma albo ktoś był szybszy. Jeden: zmieniono dokładnie ten wiersz. Więcej niż oczekiwano: warunek jest za szeroki.',
      rows: [{ name: '0', desc: 'nie ma wiersza albo ktoś był szybszy', tag: 'powiedz o tym', tone: 'host' }, { name: '1', desc: 'zmieniony dokładnie ten jeden', tag: 'zatwierdź', tone: 'ok' }, { name: '12, a miał być 1', desc: 'warunek pasuje do zbyt wielu', tag: 'cofnij', tone: 'no' }], note: 'Żaden z tych wyników nie jest wyjątkiem. Trzeba go sprawdzić samemu.' }] },
    { plik: 'q-dwieceny', pytania: [15], svg: ['przeplyw', { title: 'Cena 38: dwa polecenia po kolei',
      alt: 'Cena 38 rośnie o 5 do 43. Teraz pasuje do warunku ponad 40 i spada o 10 do 33.',
      steps: [{ code: '38', lines: ['do 40:', 'plus 5'], tone: 'net' }, { code: '43', lines: ['teraz ponad 40:', 'minus 10'], tone: 'host' }, { code: '33', lines: ['a miało', 'być 43'], tone: 'no' }], note: 'Jedno UPDATE z CASE ocenia każdy wiersz raz.' }] },
  ],
};
