// 08/02 model relacyjny: klucz glowny, klucz obcy, usuwanie z powiazaniami, sieroty
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const SCH = `CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL);
CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id), kwota INT NOT NULL);`;
const DANE = SCH + `
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek');
INSERT INTO zamowienia VALUES (10, 1, 80), (11, 1, 30), (12, 2, 120);`;
const kl = tab('klienci', 'id INT PRIMARY KEY, imie VARCHAR(40)', [[1, 'Ala'], [2, 'Olek'], [3, 'Ewa']]);
const zam = tab('zamowienia', 'id INT PRIMARY KEY, klient_id INT REFERENCES klienci(id), kwota INT', [[10, 1, 80], [11, 1, 30], [12, 2, 120]]);
const luz = tab('zamowienia', 'id INT, klient_id INT, kwota INT', [[10, 1, 80], [11, 99, 30], [12, 2, 120]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Ala złożyła trzy zamówienia. Czy jej adres trzeba wpisać trzy razy? Nie. Zapisujesz Alę raz, a w zamówieniu tylko jej numer. Nauczysz się łączyć tabele numerami i pilnować, żeby zamówienie nigdy nie wskazywało na kogoś, kogo nie ma.' },
    { naglowek: 'Tabela, kolumna, wiersz', nowyNaglowek: 'Tabela i jej klucz', tekst: 'Wiersz to jedna rzecz, a kolumna to jedna informacja o niej. Klucz główny (`PRIMARY KEY`) to kolumna, która wskazuje dokładnie jeden wiersz. Imię się powtarza, a numer klienta nie.' },
    { naglowek: 'Tabela jako arkusz kalkulacyjny', nowyNaglowek: 'Numerek w szatni', tekst: 'W szatni dostajesz numerek. Nie nosisz przy sobie kurtki, tylko liczbę, która do niej prowadzi. Zamówienie też nie nosi całego klienta, tylko jego numer. Klucz obcy to szatniarz, który nie wyda numerka do pustego wieszaka.' },
    { naglowek: 'Klucz główny i klucz obcy — relacja między tabelami', nowyNaglowek: 'Numer, który prowadzi do wiersza', tekst: 'Kolumna `klient_id` wskazuje wiersz w tabeli klientów. To klucz obcy (`FOREIGN KEY`):', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Czyje jest zamówienie 11?',
      alt: 'Zamówienia 10 i 11 mają klient_id 1, czyli należą do Ali. Zamówienie 12 ma klient_id 2, czyli należy do Olka.',
      tables: [{ name: 'zamowienia', cols: ['id', 'klient_id', 'kwota'], rows: [[10, 1, 80], [11, 1, 30], [12, 2, 120]], mark: { 0: 'ok', 1: 'ok', 2: 'host' } }, { name: 'klienci', cols: ['id', 'imie', 'miasto'], rows: [[1, 'Ala', 'Radom'], [2, 'Olek', 'Kielce']], mark: { 0: 'ok', 1: 'host' }, tone: 'vio' }], arrow: 'klient_id', note: 'Ala zmienia miasto: poprawiasz jeden wiersz, a nie dwa zamówienia.' }] } },
    { naglowek: 'Mini-schemat sklepu: users i orders', nowyNaglowek: 'Praktyka: dwie tabele', tekst: 'Najpierw tabela, na którą wskazujesz, potem ta, która wskazuje:', kod: `CREATE TABLE klienci (
    id    INT PRIMARY KEY,
    imie  VARCHAR(40) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE          -- drugi klient z tym adresem nie przejdzie
);

CREATE TABLE zamowienia (
    id        INT PRIMARY KEY,
    klient_id INT NOT NULL,                     -- każde zamówienie ma klienta
    kwota     DECIMAL(10,2) NOT NULL,
    CONSTRAINT zamowienia_klient FOREIGN KEY (klient_id) REFERENCES klienci (id)
);

CREATE INDEX zamowienia_klient_id ON zamowienia (klient_id);   -- szybkie „zamówienia Ali”` },
    { naglowek: 'Integralność referencyjna w akcji', nowyNaglowek: 'Praktyka: baza mówi „nie”', tekst: 'Baza pilnuje powiązań z obu stron:', kod: `INSERT INTO klienci VALUES (1, 'Ala', 'ala@example.com');
INSERT INTO zamowienia VALUES (10, 1, 80);       -- dobrze

INSERT INTO zamowienia VALUES (11, 99, 30);      -- błąd: nie ma klienta 99
DELETE FROM klienci WHERE id = 1;                -- błąd: Ala ma zamówienie
DROP TABLE klienci;                              -- błąd: tabela jest potrzebna

SELECT z.id, k.imie                              -- połączenie po numerze
FROM zamowienia z
JOIN klienci k ON k.id = z.klient_id;` },
    { naglowek: 'Jak zaprojektować relację między dwiema tabelami', nowyNaglowek: 'Co z zamówieniami, gdy usuwasz klienta?', tekst: 'To decyzja, którą zapisujesz przy kluczu obcym:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'DELETE FROM klienci WHERE id = 1',
      alt: 'Bez dopisku baza odmawia. CASCADE usuwa też zamówienia. SET NULL zostawia zamówienia bez klienta.',
      rows: [{ name: 'bez dopisku', desc: 'baza odmawia usunięcia', tag: 'domyślnie', tone: 'ok' }, { name: 'ON DELETE CASCADE', desc: 'zamówienia znikają razem z klientem', tag: 'ostrożnie', tone: 'no' }, { name: 'ON DELETE SET NULL', desc: 'zamówienia zostają, ale bez klienta', tag: 'czasem', tone: 'host' }], note: 'Zdjęcia opinii mogą zniknąć razem z opinią. Faktury nie mogą.' }] } },
    { naglowek: 'Indeks i ograniczenia (constraints)', nowyNaglowek: 'Ściąga', tekst: 'Reguły, które można dopisać do tabeli:', kod: `PRIMARY KEY                         jeden, bez powtórek, nigdy pusty
FOREIGN KEY … REFERENCES t (id)     taki wiersz musi istnieć (NULL jest dozwolony)
UNIQUE                              bez powtórek
NOT NULL                            wartość wymagana
CHECK (kwota > 0)                   własny warunek

PRIMARY KEY (zamowienie_id, produkt_id)     klucz z dwóch kolumn
id INT GENERATED ALWAYS AS IDENTITY         numery nadaje baza

klucz główny   ma indeks od razu
klucz obcy     w PostgreSQL i Oracle indeks dodaj samodzielnie

Kody błędów:   23505 powtórka   23502 brak wartości   23513 CHECK
               klucz obcy: H2 23506 i 23503, PostgreSQL 23503` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Klient i zamówienia, artykuł i komentarze, klasa i uczniowie.\n- Zakładka „Diagram” w DBeaver rysuje linie na podstawie kluczy obcych.\n- W Hibernate `@ManyToOne` to właśnie kolumna z kluczem obcym.\n- Usuwanie konta: najpierw pytanie, co z jego danymi.' },
    { naglowek: 'Pułapka: brak klucza obcego prowadzi do niespójnych danych', nowyNaglowek: 'Pułapki', tekst: '- Bez klucza obcego powstają sieroty: zamówienia nieistniejących klientów.\n- E-mail jako klucz główny: klient go zmieni i ruszysz wszystkie tabele.\n- `ON DELETE CASCADE` na fakturach usunie je bez pytania.\n- Pusty klucz obcy przejdzie. Dodaj `NOT NULL`, jeśli jest wymagany.\n- Kolejność: najpierw klient, potem zamówienie. Przy usuwaniu odwrotnie.\n- Brak indeksu na kluczu obcym spowalnia łączenie i usuwanie.' },
    { naglowek: 'Tabela bez klucza obcego — brak ochrony integralności', nowyNaglowek: 'Źle: wszystko w jednej tabeli', tekst: 'Powtórki, brak klucza i brak kontroli:', kod: `CREATE TABLE zamowienia (
    id          INT,                 -- numer może się powtórzyć
    klient      VARCHAR(40),         -- która Ala?
    klient_tel  VARCHAR(20),         -- wpisany w każdym zamówieniu
    produkt_id  INT                  -- taki produkt może nie istnieć
);
-- Po zmianie telefonu stare zamówienia pokazują inny numer niż nowe.` },
    { naglowek: 'Naprawa: jawna deklaracja klucza obcego', nowyNaglowek: 'Dobrze: każda rzecz w swojej tabeli', tekst: 'Powiązania pilnuje baza, a nie pamięć programisty:', kod: `CREATE TABLE klienci (
    id      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    imie    VARCHAR(40) NOT NULL,
    telefon VARCHAR(20)
);
CREATE TABLE produkty (
    id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nazwa VARCHAR(100) NOT NULL
);
CREATE TABLE zamowienia (
    id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    klient_id  INT NOT NULL REFERENCES klienci (id),
    produkt_id INT NOT NULL REFERENCES produkty (id)
);` },
    { naglowek: 'Kiedy stosować klucze obce', nowyNaglowek: 'Czy zawsze dodawać klucz obcy?', tekst: '- Tabele w jednej bazie: tak, domyślnie.\n- Dane w innej bazie, w osobnej usłudze: nie da się, sprawdza aplikacja.\n- Dziennik zdarzeń, który ma przetrwać usunięcie klienta: zapisz sam numer.\n- „Klucz spowalnia zapis” to zwykle za mały koszt, żeby ryzykować bałagan.' },
    { naglowek: 'Podsumowanie', tekst: 'Klucz główny wskazuje jeden wiersz. Klucz obcy to numer wiersza z innej tabeli, a baza pilnuje, żeby ten wiersz istniał. Dane zapisujesz raz i łączysz po numerze. Zanim pozwolisz usuwać, zdecyduj, co ma się stać z powiązanymi wierszami.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz tabele klientów i zamówień z kluczem obcym. Dodaj dwoje klientów i trzy zamówienia, a potem wypisz każde z imieniem klienta.', hint: 'REFERENCES klienci (id), a w pytaniu JOIN klienci ON klienci.id = zamowienia.klient_id.', solution: P('', `db.run("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL)");
db.run("CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id), kwota INT NOT NULL)");
db.run("INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek')");
db.run("INSERT INTO zamowienia VALUES (10, 1, 80), (11, 1, 30), (12, 2, 120)");
db.show("SELECT zamowienia.id, klienci.imie, zamowienia.kwota FROM zamowienia JOIN klienci ON klienci.id = zamowienia.klient_id ORDER BY zamowienia.id");
// 10 Ala 80, 11 Ala 30, 12 Olek 120`) },
    2: { prompt: 'Sprawdź trzy reguły klucza głównego: powtórzony numer, brak numeru i to samo imię pod innym numerem.', hint: 'db.attempt() zwraca kod błędu. Powtórka to 23505.', solution: P("CREATE TABLE uczniowie (id INT PRIMARY KEY, imie VARCHAR(40)); INSERT INTO uczniowie VALUES (1, 'Ala');", `System.out.println("ten sam numer: " + db.attempt("INSERT INTO uczniowie VALUES (1, 'Olek')"));   // 23505
System.out.println("brak numeru: " + db.attempt("INSERT INTO uczniowie VALUES (NULL, 'Olek')"));  // 23502
System.out.println("to samo imię: " + db.attempt("INSERT INTO uczniowie VALUES (2, 'Ala')"));      // przyjęte
db.show("SELECT * FROM uczniowie ORDER BY id"); // dwie różne Ale`) },
    3: { prompt: 'Niech numery nadaje baza. Dodaj dwoje klientów, odczytaj ich numery w Javie i od razu użyj pierwszego w zamówieniu.', hint: 'GENERATED ALWAYS AS IDENTITY oraz Statement.RETURN_GENERATED_KEYS.', solution: P(`CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(40));
CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci);`, `int ala = add(db.connection, "Ala");
int olek = add(db.connection, "Olek");
System.out.println("numery: " + ala + ", " + olek); // 1, 2
db.run("INSERT INTO zamowienia (klient_id) VALUES (" + ala + ")");
db.show("SELECT * FROM zamowienia"); // 1 | 1`, `static int add(Connection connection, String name) throws SQLException {
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO klienci (imie) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
        insert.setString(1, name);
        insert.executeUpdate();
        try (ResultSet keys = insert.getGeneratedKeys()) {
            keys.next();
            return keys.getInt(1);
        }
    }
}

`) },
    4: { prompt: 'Spróbuj dodać zamówienie klienta 99, którego nie ma. Zamień błąd bazy na zdanie dla użytkownika.', hint: 'Kod 23506 w H2, a 23503 w PostgreSQL. Złap SQLException przy zapisie.', solution: P(DANE, `for (int client : new int[]{2, 99}) System.out.println(client + ": " + order(db, client));
db.show("SELECT COUNT(*) AS zamowien FROM zamowienia"); // 4`, `static String order(Db db, int client) throws SQLException {
    try {
        db.run("INSERT INTO zamowienia VALUES (" + (100 + client) + ", " + client + ", 50)");
        return "zamówienie przyjęte";
    } catch (SQLException e) {
        if (List.of("23506", "23503").contains(e.getSQLState())) return "nie ma takiego klienta";
        throw e; // innego błędu nie ukrywamy
    }
}

`) },
    5: { prompt: 'Zamień jedną tabelę z powtórzonym klientem na dwie. Przenieś dane samym SQL i sprawdź, że nic nie zginęło.', hint: 'INSERT INTO klienci … SELECT DISTINCT, potem INSERT INTO zamowienia … SELECT z połączeniem po e-mailu.', solution: P(`CREATE TABLE stare (id INT, imie VARCHAR(40), email VARCHAR(60), kwota INT);
INSERT INTO stare VALUES (1, 'Ala', 'ala@x.pl', 80), (2, 'Olek', 'olek@x.pl', 30), (3, 'Ala', 'ala@x.pl', 120);
CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(40), email VARCHAR(60) UNIQUE);
CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci, kwota INT);`, `db.run("INSERT INTO klienci (imie, email) SELECT DISTINCT imie, email FROM stare");
db.run("INSERT INTO zamowienia SELECT stare.id, klienci.id, stare.kwota FROM stare JOIN klienci ON klienci.email = stare.email");
db.show("SELECT (SELECT COUNT(*) FROM klienci) AS klientow, (SELECT COUNT(*) FROM zamowienia) AS zamowien, (SELECT SUM(kwota) FROM zamowienia) = (SELECT SUM(kwota) FROM stare) AS suma_zgodna");
// 2 | 3 | true`) },
    6: { prompt: 'Czy klucz obcy może być pusty? Sprawdź tabelę z NOT NULL i bez. Kiedy pusty klucz ma sens?', hint: 'Pomyśl o pracowniku bez szefa.', solution: P(`CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(40), szef_id INT REFERENCES pracownicy (id));
CREATE TABLE zadania (id INT PRIMARY KEY, pracownik_id INT NOT NULL REFERENCES pracownicy (id));`, `System.out.println("dyrektorka bez szefa: " + db.attempt("INSERT INTO pracownicy VALUES (1, 'Ewa', NULL)")); // przyjęte
System.out.println("pracownik z szefem: " + db.attempt("INSERT INTO pracownicy VALUES (2, 'Jan', 1)"));     // przyjęte
System.out.println("zadanie bez osoby: " + db.attempt("INSERT INTO zadania VALUES (1, NULL)"));             // odrzucone, kod 23502
db.show("SELECT p.imie, s.imie AS szef FROM pracownicy p LEFT JOIN pracownicy s ON s.id = p.szef_id ORDER BY p.id"); // Ewa null, Jan Ewa`) },
    7: { prompt: 'Zbuduj sklep z czterech tabel: klienci, produkty, zamówienia i pozycje zamówienia. Wypisz jedno zamówienie z nazwami i wartością.', hint: 'Pozycja ma dwa klucze obce: do zamówienia i do produktu.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL);
CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(40) NOT NULL, cena INT NOT NULL);
CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci);
CREATE TABLE pozycje (zamowienie_id INT REFERENCES zamowienia, produkt_id INT REFERENCES produkty, sztuk INT NOT NULL, cena INT NOT NULL,
    PRIMARY KEY (zamowienie_id, produkt_id));
INSERT INTO klienci VALUES (1, 'Ala');
INSERT INTO produkty VALUES (1, 'kalosze', 80), (2, 'kapcie', 30);
INSERT INTO zamowienia VALUES (10, 1);
INSERT INTO pozycje VALUES (10, 1, 1, 80), (10, 2, 2, 30);`, `db.run("UPDATE produkty SET cena = 99 WHERE id = 1"); // podwyżka po zakupie
db.show("""
        SELECT k.imie, p.nazwa, x.sztuk, x.sztuk * x.cena AS wartosc
        FROM pozycje x
        JOIN zamowienia z ON z.id = x.zamowienie_id
        JOIN klienci k ON k.id = z.klient_id
        JOIN produkty p ON p.id = x.produkt_id
        WHERE z.id = 10
        ORDER BY p.nazwa""");
// Ala kalosze 1 80, Ala kapcie 2 60. Cena z dnia zakupu jest zapisana w pozycji.`) },
    8: { prompt: 'Zrób tabelę zamówień bez klucza obcego i z kluczem. Wstaw do obu numer klienta z literówką i policz, ile złych wierszy zostało.', hint: 'Klient 99 nie istnieje. Pierwsza tabela przyjmie wszystko.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY);
CREATE TABLE luzne (id INT, klient_id INT);
CREATE TABLE pilnowane (id INT, klient_id INT REFERENCES klienci (id));
INSERT INTO klienci VALUES (1);`, `for (String table : List.of("luzne", "pilnowane")) {
    System.out.println(table + ": " + db.attempt("INSERT INTO " + table + " VALUES (1, 1)") + ", " + db.attempt("INSERT INTO " + table + " VALUES (2, 99)"));
    db.show("SELECT COUNT(*) AS bez_klienta FROM " + table + " WHERE klient_id NOT IN (SELECT id FROM klienci)");
}
// luzne: przyjęte, przyjęte, 1 zły wiersz; pilnowane: przyjęte, odrzucone, 0`) },
    9: { prompt: 'Znajdź sieroty: zamówienia, których klient nie istnieje. Napisz pytanie na dwa sposoby.', hint: 'LEFT JOIN z warunkiem IS NULL albo NOT EXISTS.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40));
CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT);
INSERT INTO klienci VALUES (1, 'Ala');
INSERT INTO zamowienia VALUES (10, 1), (11, 7), (12, 8);`, `db.show("SELECT z.id FROM zamowienia z LEFT JOIN klienci k ON k.id = z.klient_id WHERE k.id IS NULL ORDER BY z.id");
db.show("SELECT z.id FROM zamowienia z WHERE NOT EXISTS (SELECT 1 FROM klienci k WHERE k.id = z.klient_id) ORDER BY z.id");
// oba: 11, 12`) },
    10: { prompt: 'W starej tabeli są sieroty, a chcesz dodać klucz obcy. Pokaż, że baza odmówi, posprzątaj i dodaj klucz.', hint: 'ALTER TABLE … ADD CONSTRAINT … FOREIGN KEY. Sieroty przenieś do osobnej tabeli, zamiast je tracić.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY);
CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT);
INSERT INTO klienci VALUES (1);
INSERT INTO zamowienia VALUES (10, 1), (11, 7);`, `String key = "ALTER TABLE zamowienia ADD CONSTRAINT zamowienia_klient FOREIGN KEY (klient_id) REFERENCES klienci (id)";
System.out.println("przed: " + db.attempt(key)); // odrzucone, kod 23506
db.run("CREATE TABLE do_wyjasnienia AS SELECT * FROM zamowienia WHERE klient_id NOT IN (SELECT id FROM klienci)");
System.out.println("przeniesione: " + db.change("DELETE FROM zamowienia WHERE id IN (SELECT id FROM do_wyjasnienia)")); // 1
System.out.println("po: " + db.attempt(key));    // przyjęte
System.out.println("nowa sierota: " + db.attempt("INSERT INTO zamowienia VALUES (12, 7)")); // odrzucone`) },
    11: { prompt: 'Usuń klientkę z zamówieniami przy trzech ustawieniach: zwykłym, CASCADE i SET NULL. Porównaj, co zostało.', hint: 'Zapisz to przy kluczu: REFERENCES klienci ON DELETE CASCADE.', solution: P('', `for (String rule : List.of("", "ON DELETE CASCADE", "ON DELETE SET NULL")) {
    db.run("DROP TABLE IF EXISTS zamowienia; DROP TABLE IF EXISTS klienci");
    db.run("CREATE TABLE klienci (id INT PRIMARY KEY)");
    db.run("CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT REFERENCES klienci (id) " + rule + ")");
    db.run("INSERT INTO klienci VALUES (1); INSERT INTO zamowienia VALUES (10, 1), (11, 1)");
    System.out.println((rule.isEmpty() ? "zwykły klucz" : rule) + ": " + db.attempt("DELETE FROM klienci WHERE id = 1"));
    db.show("SELECT COUNT(*) AS zamowien, COUNT(klient_id) AS z_klientem FROM zamowienia");
}
// zwykły: odrzucone, 2 i 2; CASCADE: 0 i 0; SET NULL: 2 i 0`) },
    12: { prompt: 'Usuń klienta i jego zamówienia w dobrej kolejności, w jednej transakcji. Gdy coś się nie uda, nic nie może zniknąć.', hint: 'Najpierw zamówienia, potem klient. setAutoCommit(false) i rollback() w catch.', solution: P(DANE + `
CREATE TABLE faktury (id INT PRIMARY KEY, zamowienie_id INT NOT NULL REFERENCES zamowienia (id));
INSERT INTO faktury VALUES (1, 12);`, `for (int client : new int[]{1, 2}) System.out.println("klient " + client + ": " + (remove(db, client) ? "usunięty" : "zostaje, ma fakturę"));
db.show("SELECT (SELECT COUNT(*) FROM klienci) AS klientow, (SELECT COUNT(*) FROM zamowienia) AS zamowien"); // 1 | 1`, `static boolean remove(Db db, int client) throws SQLException {
    db.connection.setAutoCommit(false);
    try {
        db.run("DELETE FROM zamowienia WHERE klient_id = " + client);
        db.run("DELETE FROM klienci WHERE id = " + client);
        db.connection.commit();
        return true;
    } catch (SQLException e) {
        db.connection.rollback(); // wraca wszystko, co było przed
        return false;
    } finally {
        db.connection.setAutoCommit(true);
    }
}

`) },
    13: { prompt: 'Klient prosi o usunięcie konta, ale faktury muszą zostać. Usuń dane osobowe bez usuwania wiersza.', hint: 'UPDATE: imię „usunięty”, e-mail NULL, data usunięcia. Numer zostaje.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL, email VARCHAR(60) UNIQUE, usuniety DATE);
CREATE TABLE faktury (id INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id), kwota INT);
INSERT INTO klienci VALUES (1, 'Ala', 'ala@x.pl', NULL), (2, 'Olek', 'olek@x.pl', NULL);
INSERT INTO faktury VALUES (100, 1, 80), (101, 2, 30);`, `db.run("UPDATE klienci SET imie = 'konto usunięte', email = NULL, usuniety = '2026-05-04' WHERE id = 1");
db.show("SELECT f.id, k.imie, f.kwota FROM faktury f JOIN klienci k ON k.id = f.klient_id ORDER BY f.id"); // 100 konto usunięte 80, 101 Olek 30
System.out.println("ten sam e-mail znowu: " + db.attempt("INSERT INTO klienci VALUES (3, 'Ala', 'ala@x.pl', NULL)")); // przyjęte
// Ile dane na fakturze muszą zostać i jak długo, ustal z księgowością.`) },
    14: { prompt: 'Ten sam produkt trafił dwa razy do jednego zamówienia. Zablokuj to kluczem z dwóch kolumn, a dodanie zamień na zwiększenie liczby.', hint: 'PRIMARY KEY (zamowienie_id, produkt_id). Najpierw UPDATE, a przy 0 wierszach INSERT.', solution: P('CREATE TABLE pozycje (zamowienie_id INT, produkt_id INT, sztuk INT NOT NULL, PRIMARY KEY (zamowienie_id, produkt_id));', `db.run("INSERT INTO pozycje VALUES (10, 1, 1)");
System.out.println("powtórka: " + db.attempt("INSERT INTO pozycje VALUES (10, 1, 1)"));       // odrzucone, kod 23505
System.out.println("inny produkt: " + db.attempt("INSERT INTO pozycje VALUES (10, 2, 1)"));   // przyjęte
if (db.change("UPDATE pozycje SET sztuk = sztuk + 1 WHERE zamowienie_id = 10 AND produkt_id = 1") == 0)
    db.run("INSERT INTO pozycje VALUES (10, 1, 1)");
db.show("SELECT * FROM pozycje ORDER BY produkt_id"); // 10 1 2, 10 2 1`) },
    15: { prompt: 'Klient zmienia e-mail. Porównaj tabelę, w której e-mail jest kluczem głównym, z tabelą, w której kluczem jest numer.', hint: 'Klucz obcy na e-mail zablokuje zmianę, gdy są zamówienia.', solution: P(`CREATE TABLE klienci_a (email VARCHAR(60) PRIMARY KEY);
CREATE TABLE zamowienia_a (id INT, email VARCHAR(60) REFERENCES klienci_a (email));
CREATE TABLE klienci_b (id INT PRIMARY KEY, email VARCHAR(60) NOT NULL UNIQUE);
CREATE TABLE zamowienia_b (id INT, klient_id INT REFERENCES klienci_b (id));
INSERT INTO klienci_a VALUES ('ala@x.pl'); INSERT INTO zamowienia_a VALUES (1, 'ala@x.pl');
INSERT INTO klienci_b VALUES (1, 'ala@x.pl'); INSERT INTO zamowienia_b VALUES (1, 1);`, `System.out.println("e-mail jako klucz: " + db.attempt("UPDATE klienci_a SET email = 'ala@nowy.pl'")); // odrzucone
System.out.println("numer jako klucz: " + db.attempt("UPDATE klienci_b SET email = 'ala@nowy.pl'"));  // przyjęte
db.show("SELECT z.id, k.email FROM zamowienia_b z JOIN klienci_b k ON k.id = z.klient_id"); // 1 | ala@nowy.pl`) },
    16: { prompt: 'Utwórz tabele i usuń je w złej, a potem w dobrej kolejności. Co mówi baza?', hint: 'Najpierw powstaje klienci, a znika na końcu.', solution: P('', `System.out.println("zamówienia przed klientami: " + db.attempt("CREATE TABLE zamowienia (id INT, klient_id INT REFERENCES klienci (id))")); // odrzucone, 42S02
System.out.println("klienci: " + db.attempt("CREATE TABLE klienci (id INT PRIMARY KEY)"));
System.out.println("zamówienia: " + db.attempt("CREATE TABLE zamowienia (id INT, klient_id INT REFERENCES klienci (id))"));
System.out.println("usuń klientów: " + db.attempt("DROP TABLE klienci"));       // odrzucone, tabela jest potrzebna
System.out.println("usuń zamówienia: " + db.attempt("DROP TABLE zamowienia"));
System.out.println("usuń klientów: " + db.attempt("DROP TABLE klienci"));       // przyjęte`) },
    17: { prompt: 'Zaprojektuj bibliotekę: autorzy, książki, czytelnicy, wypożyczenia. Wypisz, kto ma teraz książkę i kto ją napisał.', hint: 'Wypożyczenie bez daty zwrotu (NULL) trwa.', solution: P(`CREATE TABLE autorzy (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL);
CREATE TABLE ksiazki (id INT PRIMARY KEY, autor_id INT NOT NULL REFERENCES autorzy, tytul VARCHAR(60) NOT NULL);
CREATE TABLE czytelnicy (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL);
CREATE TABLE wypozyczenia (id INT PRIMARY KEY, ksiazka_id INT NOT NULL REFERENCES ksiazki, czytelnik_id INT NOT NULL REFERENCES czytelnicy, od DATE NOT NULL, zwrot DATE);
INSERT INTO autorzy VALUES (1, 'Prus'), (2, 'Lem');
INSERT INTO ksiazki VALUES (1, 1, 'Lalka'), (2, 2, 'Solaris');
INSERT INTO czytelnicy VALUES (1, 'Ala'), (2, 'Olek');
INSERT INTO wypozyczenia VALUES (1, 1, 1, '2026-05-01', '2026-05-10'), (2, 1, 2, '2026-05-12', NULL);`, `db.show("""
        SELECT c.imie AS kto, k.tytul, a.imie AS autor
        FROM wypozyczenia w
        JOIN czytelnicy c ON c.id = w.czytelnik_id
        JOIN ksiazki k ON k.id = w.ksiazka_id
        JOIN autorzy a ON a.id = k.autor_id
        WHERE w.zwrot IS NULL""");
// Olek | Lalka | Prus`) },
    18: { prompt: 'Zrób drzewo kategorii w jednej tabeli: „Buty → Zimowe → Śniegowce”. Wypisz pełną ścieżkę każdej kategorii.', hint: 'Kolumna rodzic_id wskazuje tę samą tabelę. Ścieżkę zbuduj w Javie, idąc w górę.', solution: P(`CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(40) NOT NULL, rodzic_id INT REFERENCES kategorie (id));
INSERT INTO kategorie VALUES (1, 'Buty', NULL), (2, 'Zimowe', 1), (3, 'Śniegowce', 2), (4, 'Czapki', NULL);`, `record Category(String name, Integer parent) { }
Map<Integer, Category> all = new TreeMap<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT id, nazwa, rodzic_id FROM kategorie")) {
    while (rows.next()) all.put(rows.getInt("id"), new Category(rows.getString("nazwa"), rows.getObject("rodzic_id", Integer.class)));
}
for (Integer id : all.keySet()) {
    String path = "";
    for (Integer now = id; now != null; now = all.get(now).parent()) path = all.get(now).name() + (path.isEmpty() ? "" : " > " + path);
    System.out.println(path);
}
System.out.println("nieistniejący rodzic: " + db.attempt("INSERT INTO kategorie VALUES (5, 'Inne', 99)")); // odrzucone
// Klucz obcy nie wykryje pętli (A pod B, B pod A). To musi sprawdzić aplikacja.`) },
    19: { prompt: 'Zapytaj o zamówienia jednego klienta i sprawdź plan przed dodaniem indeksu na klient_id i po nim.', hint: 'EXPLAIN. H2 sama tworzy indeks dla klucza obcego, więc tu zrób kolumnę bez klucza.', solution: P(`CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT NOT NULL);
INSERT INTO zamowienia SELECT x, MOD(x, 1000) FROM SYSTEM_RANGE(1, 50000);`, `System.out.println("przed: " + plan(db.connection));
db.run("CREATE INDEX zamowienia_klient ON zamowienia (klient_id)");
System.out.println("po: " + plan(db.connection));
db.show("SELECT COUNT(*) AS zamowien_klienta FROM zamowienia WHERE klient_id = 7"); // 50
// PostgreSQL nie tworzy takiego indeksu przy kluczu obcym. Dodaj go w skrypcie.`, `static String plan(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("EXPLAIN SELECT * FROM zamowienia WHERE klient_id = 7")) {
        rows.next();
        return rows.getString(1).contains("tableScan") ? "czyta 50 000 wierszy" : "używa indeksu";
    }
}

`) },
    20: { prompt: 'Wypisz wszystkich klientów z liczbą zamówień i sumą. Klient bez zamówień ma mieć zera.', hint: 'LEFT JOIN, COUNT(z.id) i COALESCE(SUM(…), 0).', solution: P(DANE + "\nINSERT INTO klienci VALUES (3, 'Ewa');", `db.show("""
        SELECT k.imie, COUNT(z.id) AS zamowien, COALESCE(SUM(z.kwota), 0) AS suma
        FROM klienci k
        LEFT JOIN zamowienia z ON z.klient_id = k.id
        GROUP BY k.id, k.imie
        ORDER BY k.id""");
// Ala 2 110, Olek 1 120, Ewa 0 0. COUNT(*) dałoby Ewie 1.`) },
    21: { prompt: 'Połącz trzy poziomy: kategoria → produkt → opinia. Usuń kategorię tak, by zniknęły też produkty i opinie, ale najpierw pokaż, ile ich będzie.', hint: 'CASCADE na obu kluczach. Liczby sprawdź przed usunięciem.', solution: P(`CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(40));
CREATE TABLE produkty (id INT PRIMARY KEY, kategoria_id INT NOT NULL REFERENCES kategorie ON DELETE CASCADE);
CREATE TABLE opinie (id INT PRIMARY KEY, produkt_id INT NOT NULL REFERENCES produkty ON DELETE CASCADE);
INSERT INTO kategorie VALUES (1, 'buty'), (2, 'czapki');
INSERT INTO produkty VALUES (1, 1), (2, 1), (3, 2);
INSERT INTO opinie VALUES (1, 1), (2, 1), (3, 2), (4, 3);`, `db.show("SELECT COUNT(DISTINCT p.id) AS produktow, COUNT(o.id) AS opinii FROM produkty p LEFT JOIN opinie o ON o.produkt_id = p.id WHERE p.kategoria_id = 1"); // 2 | 3
System.out.println("usunięto wierszy: " + db.change("DELETE FROM kategorie WHERE id = 1")); // 1, reszta zniknęła po cichu
db.show("SELECT (SELECT COUNT(*) FROM produkty) AS produktow, (SELECT COUNT(*) FROM opinie) AS opinii"); // 1 | 1`) },
    22: { prompt: 'Zaimportuj listę klientów i zamówień podaną w złej kolejności. Dobre wiersze zapisz, a złe wypisz z powodem.', hint: 'Najpierw wszyscy klienci, potem zamówienia. Powód weź z kodu błędu.', solution: P(SCH, `List<String> lines = List.of("Z;10;1;80", "K;1;Ala", "Z;11;9;30", "K;1;Olek", "Z;10;1;50");
for (String type : List.of("K", "Z")) {
    for (String line : lines) {
        if (!line.startsWith(type)) continue;
        String[] cells = line.split(";");
        String sql = type.equals("K") ? "INSERT INTO klienci VALUES (?, ?)" : "INSERT INTO zamowienia VALUES (?, ?, ?)";
        try (PreparedStatement insert = db.connection.prepareStatement(sql)) {
            for (int i = 1; i < cells.length; i++) insert.setString(i, cells[i]);
            insert.executeUpdate();
        } catch (SQLException e) {
            System.out.println(line + " => " + Map.of("23505", "numer już zajęty", "23506", "nie ma takiego klienta").getOrDefault(e.getSQLState(), "inny błąd"));
        }
    }
}
db.show("SELECT (SELECT COUNT(*) FROM klienci) AS klientow, (SELECT COUNT(*) FROM zamowienia) AS zamowien"); // 1 | 1`) },
    23: { prompt: 'Klucze obce są tylko „w głowie” zespołu. Napisz sprawdzenie, które dla listy powiązań policzy sieroty.', hint: 'Rekord Link(tabela, kolumna, cel). Pytanie NOT EXISTS buduj z nazw zapisanych w kodzie.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY); CREATE TABLE produkty (id INT PRIMARY KEY);
CREATE TABLE zamowienia (id INT, klient_id INT, produkt_id INT);
INSERT INTO klienci VALUES (1); INSERT INTO produkty VALUES (1);
INSERT INTO zamowienia VALUES (1, 1, 1), (2, 5, 1), (3, 6, 7), (4, NULL, 1);`, `record Link(String table, String column, String target) { }
for (Link link : List.of(new Link("zamowienia", "klient_id", "klienci"), new Link("zamowienia", "produkt_id", "produkty"))) {
    // nazwy pochodzą z kodu, nigdy od użytkownika
    String sql = "SELECT COUNT(*) FROM " + link.table() + " a WHERE a." + link.column() + " IS NOT NULL AND NOT EXISTS (SELECT 1 FROM " + link.target() + " b WHERE b.id = a." + link.column() + ")";
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        rows.next();
        System.out.println(link.table() + "." + link.column() + " sierot: " + rows.getInt(1));
    }
}
// klient_id: 2, produkt_id: 1. Pusty numer to nie sierota.`) },
    24: { prompt: 'Wypisz wszystkie powiązania w bazie: „tabela.kolumna → tabela.kolumna”, korzystając z opisu bazy.', hint: 'connection.getMetaData().getImportedKeys(null, "PUBLIC", tabela).', solution: P(DANE + '\nCREATE TABLE faktury (id INT PRIMARY KEY, zamowienie_id INT NOT NULL REFERENCES zamowienia (id));', `DatabaseMetaData description = db.connection.getMetaData();
try (ResultSet tables = description.getTables(null, "PUBLIC", "%", new String[]{"BASE TABLE"})) {
    while (tables.next()) {
        String table = tables.getString("TABLE_NAME");
        try (ResultSet keys = description.getImportedKeys(null, "PUBLIC", table)) {
            while (keys.next()) System.out.println((table + "." + keys.getString("FKCOLUMN_NAME") + " -> " + keys.getString("PKTABLE_NAME") + "." + keys.getString("PKCOLUMN_NAME")).toLowerCase());
        }
    }
}
// faktury.zamowienie_id -> zamowienia.id, zamowienia.klient_id -> klienci.id
// Z takich danych DBeaver rysuje diagram.`) },
    25: { prompt: 'Zmiana imienia klienta nie może zmienić starej faktury. Zapisz na fakturze imię z dnia zakupu i sprawdź różnicę.', hint: 'INSERT INTO faktury … SELECT imie FROM klienci. To celowa kopia.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, nazwisko VARCHAR(40));
CREATE TABLE faktury (id INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci, nazwisko VARCHAR(40) NOT NULL);
INSERT INTO klienci VALUES (1, 'Nowak');`, `db.run("INSERT INTO faktury SELECT 100, id, nazwisko FROM klienci WHERE id = 1");
db.run("UPDATE klienci SET nazwisko = 'Lis' WHERE id = 1");
db.show("SELECT f.nazwisko AS na_fakturze, k.nazwisko AS dzisiaj FROM faktury f JOIN klienci k ON k.id = f.klient_id"); // Nowak | Lis
// Kopia jest dobra, gdy opisuje przeszłość. Zła, gdy ma pokazywać stan obecny.`) },
    26: { prompt: 'Dwa sklepy łączą bazy i mają klientów o tych samych numerach. Przenieś drugi sklep tak, by zamówienia trafiły do właściwych osób.', hint: 'Zapamiętaj stary numer i nadaj nowy, np. stary + 1000. Tak samo zmień klient_id.', solution: P(DANE + `
CREATE TABLE klienci_b (id INT PRIMARY KEY, imie VARCHAR(40));
CREATE TABLE zamowienia_b (id INT PRIMARY KEY, klient_id INT, kwota INT);
INSERT INTO klienci_b VALUES (1, 'Ewa');
INSERT INTO zamowienia_b VALUES (10, 1, 55);`, `System.out.println("wprost: " + db.attempt("INSERT INTO klienci SELECT * FROM klienci_b")); // odrzucone, kod 23505
db.run("INSERT INTO klienci SELECT id + 1000, imie FROM klienci_b");
db.run("INSERT INTO zamowienia SELECT id + 1000, klient_id + 1000, kwota FROM zamowienia_b");
db.show("SELECT z.id, k.imie, z.kwota FROM zamowienia z JOIN klienci k ON k.id = z.klient_id ORDER BY z.id"); // 1010 Ewa 55 na końcu
// UUID zamiast kolejnych liczb rozwiązuje to od początku.`) },
    27: { prompt: 'Uczeń może chodzić na wiele kursów, a kurs ma wielu uczniów. Zapisz to i wypisz kursy Ali oraz kurs bez uczniów.', hint: 'Tabela zapisy z dwoma kluczami obcymi i wspólnym kluczem głównym.', solution: P(`CREATE TABLE uczniowie (id INT PRIMARY KEY, imie VARCHAR(40));
CREATE TABLE kursy (id INT PRIMARY KEY, nazwa VARCHAR(40));
CREATE TABLE zapisy (uczen_id INT REFERENCES uczniowie, kurs_id INT REFERENCES kursy, PRIMARY KEY (uczen_id, kurs_id));
INSERT INTO uczniowie VALUES (1, 'Ala'), (2, 'Olek');
INSERT INTO kursy VALUES (1, 'Java'), (2, 'SQL'), (3, 'Docker');
INSERT INTO zapisy VALUES (1, 1), (1, 2), (2, 1);`, `db.show("SELECT k.nazwa FROM zapisy z JOIN kursy k ON k.id = z.kurs_id WHERE z.uczen_id = 1 ORDER BY k.nazwa"); // Java, SQL
db.show("SELECT nazwa AS bez_uczniow FROM kursy WHERE id NOT IN (SELECT kurs_id FROM zapisy)");               // Docker
System.out.println("drugi zapis Ali na Javę: " + db.attempt("INSERT INTO zapisy VALUES (1, 1)"));              // odrzucone`) },
    28: { prompt: 'Zapisz zamówienie z dwiema pozycjami w jednej transakcji. Jeśli jeden produkt nie istnieje, nie może zostać puste zamówienie.', hint: 'commit() po ostatniej pozycji, rollback() przy błędzie.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY);
CREATE TABLE zamowienia (id INT PRIMARY KEY);
CREATE TABLE pozycje (zamowienie_id INT NOT NULL REFERENCES zamowienia, produkt_id INT NOT NULL REFERENCES produkty);
INSERT INTO produkty VALUES (1), (2);`, `System.out.println(save(db, 10, List.of(1, 2)));  // zapisane
System.out.println(save(db, 11, List.of(1, 99))); // cofnięte
db.show("SELECT (SELECT COUNT(*) FROM zamowienia) AS zamowien, (SELECT COUNT(*) FROM pozycje) AS pozycji"); // 1 | 2`, `static String save(Db db, int order, List<Integer> products) throws SQLException {
    db.connection.setAutoCommit(false);
    try {
        db.run("INSERT INTO zamowienia VALUES (" + order + ")");
        for (int product : products) db.run("INSERT INTO pozycje VALUES (" + order + ", " + product + ")");
        db.connection.commit();
        return "zapisane";
    } catch (SQLException e) {
        db.connection.rollback();
        return "cofnięte";
    } finally {
        db.connection.setAutoCommit(true);
    }
}

`) },
    29: { prompt: 'Dwie tabele wskazują na siebie: dział ma kierownika, a pracownik ma dział. Wstaw pierwszą parę.', hint: 'Jeden z kluczy musi na chwilę być pusty. Potem UPDATE.', solution: P(`CREATE TABLE dzialy (id INT PRIMARY KEY, nazwa VARCHAR(40), kierownik_id INT);
CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(40), dzial_id INT NOT NULL REFERENCES dzialy (id));
ALTER TABLE dzialy ADD FOREIGN KEY (kierownik_id) REFERENCES pracownicy (id);`, `System.out.println("od razu z kierownikiem: " + db.attempt("INSERT INTO dzialy VALUES (1, 'IT', 7)")); // odrzucone
db.run("INSERT INTO dzialy VALUES (1, 'IT', NULL)");
db.run("INSERT INTO pracownicy VALUES (7, 'Ewa', 1)");
db.run("UPDATE dzialy SET kierownik_id = 7 WHERE id = 1");
db.show("SELECT d.nazwa, p.imie AS kierownik FROM dzialy d JOIN pracownicy p ON p.id = d.kierownik_id"); // IT | Ewa
// Wykonaj to w jednej transakcji, by nikt nie zobaczył działu bez kierownika.`) },
    30: { prompt: 'Zbuduj blog: autorzy, wpisy, komentarze i tagi. Wypisz wpisy z autorem i liczbą komentarzy, potem usuń wpis z komentarzami, ale zostaw autora i tagi.', hint: 'CASCADE tylko na kluczach, które wskazują wpis. Tagi łączą się przez tabelę pośrednią.', solution: P(`CREATE TABLE autorzy (id INT PRIMARY KEY, imie VARCHAR(40) NOT NULL);
CREATE TABLE wpisy (id INT PRIMARY KEY, autor_id INT NOT NULL REFERENCES autorzy, tytul VARCHAR(60) NOT NULL);
CREATE TABLE komentarze (id INT PRIMARY KEY, wpis_id INT NOT NULL REFERENCES wpisy ON DELETE CASCADE, tekst VARCHAR(200) NOT NULL);
CREATE TABLE tagi (id INT PRIMARY KEY, nazwa VARCHAR(20) NOT NULL UNIQUE);
CREATE TABLE wpisy_tagi (wpis_id INT REFERENCES wpisy ON DELETE CASCADE, tag_id INT REFERENCES tagi, PRIMARY KEY (wpis_id, tag_id));
INSERT INTO autorzy VALUES (1, 'Ala');
INSERT INTO wpisy VALUES (1, 1, 'Start'), (2, 1, 'Klucze');
INSERT INTO komentarze VALUES (1, 1, 'super'), (2, 1, 'dzięki');
INSERT INTO tagi VALUES (1, 'sql');
INSERT INTO wpisy_tagi VALUES (1, 1), (2, 1);`, `String report = "SELECT w.tytul, a.imie, COUNT(k.id) AS komentarzy FROM wpisy w JOIN autorzy a ON a.id = w.autor_id LEFT JOIN komentarze k ON k.wpis_id = w.id GROUP BY w.id, w.tytul, a.imie ORDER BY w.id";
db.show(report); // Start Ala 2, Klucze Ala 0
System.out.println("usuń autorkę: " + db.attempt("DELETE FROM autorzy WHERE id = 1")); // odrzucone, ma wpisy
db.run("DELETE FROM wpisy WHERE id = 1");
db.show(report); // Klucze Ala 0
db.show("SELECT (SELECT COUNT(*) FROM komentarze) AS komentarzy, (SELECT COUNT(*) FROM tagi) AS tagow, (SELECT COUNT(*) FROM wpisy_tagi) AS polaczen"); // 0 | 1 | 1`) },
  },
  quiz: {
    1: Q('A', 'Czym jest tabela w bazie relacyjnej?', ['Zbiorem wierszy o tych samych kolumnach', 'Plikiem tekstowym', 'Jednym zapytaniem', 'Połączeniem między dwoma serwerami'], 'Każdy wiersz ma te same kolumny, ale kolejność wierszy nie jest ustalona.'),
    2: Q('D', 'Czym różni się kolumna od wiersza?', ['Niczym', 'Kolumna to jedna rzecz', 'Wiersz to typ danych', 'Kolumna to rodzaj informacji, wiersz to jedna rzecz'], 'Klientka Ala to wiersz, a jej miasto to wartość w kolumnie miasto.'),
    3: Q('C', 'Co gwarantuje PRIMARY KEY?', ['Szyfrowanie', 'Kolejność wierszy', 'Wartość jest, i to bez powtórek', 'Kolejne numery bez żadnej dziury'], 'Dzięki temu WHERE id = 7 daje najwyżej jeden wiersz.'),
    4: Q('C', 'Czym jest FOREIGN KEY?', ['Kluczem z innego kraju', 'Hasłem do tabeli', 'Kolumną, która wskazuje wiersz innej tabeli', 'Drugim kluczem głównym w tej samej tabeli'], 'Baza sprawdza, czy wskazany wiersz istnieje. Może to być też wiersz tej samej tabeli.'),
    5: Q('D', 'Co daje integralność referencyjna?', ['Szybszą sieć', 'Ładne nazwy', 'Kopię zapasową', 'Żaden numer nie wskazuje brakującego wiersza'], 'Bez niej zamówienie może należeć do klienta, którego nigdy nie było.'),
    6: Q('A', 'Po co jest indeks?', ['Żeby szybciej znaleźć wiersze', 'Żeby numerować tabele', 'Żeby usunąć powtórki', 'Żeby ukryć kolumnę przed klientem'], 'Działa jak skorowidz w książce. Za to każdy zapis trwa trochę dłużej.'),
    7: Q('A', 'Czy klucz główny ma indeks?', ['Tak, od razu', 'Nie', 'Tylko w H2', 'Dopiero po dodaniu tysiąca wierszy'], 'Baza potrzebuje go, żeby szybko sprawdzić powtórkę.'),
    8: Q('B', 'Czym są ograniczenia (constraints)?', ['Limitem miejsca', 'Regułami, których pilnuje baza', 'Prawami użytkownika', 'Listą zapytań zabronionych w nocy'], 'Działają dla każdej aplikacji i dla ręcznych poprawek, a nie tylko dla Twojego kodu.'),
    9: Q('A', 'Pozycja zamówienia ma dwa klucze obce. Do czego?', ['Do zamówienia i do produktu', 'Do klienta i miasta', 'Do dwóch zamówień', 'Do produktu i do hasła klienta'], 'Klienta znajdziesz przez zamówienie, więc nie trzeba go powtarzać.'),
    10: Q('D', 'Zamówienie z numerem klienta, którego nie ma, przy kluczu obcym. Co się stanie?', ['Powstanie nowy klient', 'Zapisze się', 'Numer zmieni się na 0', 'Baza odrzuci wiersz'], 'Najpierw dodaj klienta, dopiero potem jego zamówienie.'),
    11: S('B', 'Kto złożył zamówienie 11?', ['Olek', 'Ala', 'Ewa', 'Nic'], 'W zamówieniu 11 klient_id to 1, a wiersz 1 w klientach to Ala.', 'SELECT klienci.imie\nFROM zamowienia\nJOIN klienci ON klienci.id = zamowienia.klient_id\nWHERE zamowienia.id = 11', [kl, zam]),
    12: S('D', 'Co zwróci zapytanie?', ['1', '3', '110', '2'], 'Dwa wiersze mają klient_id równe 1. Kwoty nie mają tu znaczenia.', 'SELECT COUNT(*) FROM zamowienia WHERE klient_id = 1', [kl, zam]),
    13: S('B', 'Kto nie ma żadnego zamówienia?', ['Olek', 'Ewa', 'Ala, Olek', 'Nic'], 'Numeru 3 nie ma w kolumnie klient_id. Uwaga: jeden NULL w tej kolumnie dałby pusty wynik.', 'SELECT imie FROM klienci\nWHERE id NOT IN (SELECT klient_id FROM zamowienia)', [kl, zam]),
    14: B('D', 'Zamówienia mają klucz obcy do klientów. Co się stanie?', ['Znikną zamówienia Ali', 'Ala zniknie, zamówienia zostaną', 'Ala dostanie nowy numer', 'Błąd, Ala ma zamówienia'], 'Domyślnie baza odmawia. Zmienia to dopiero ON DELETE CASCADE albo SET NULL.', 'DELETE FROM klienci WHERE id = 1', [kl, zam]),
    15: S('C', 'Co zwróci drugie polecenie?', ['3', '0', '2', 'Błąd'], 'Ewa nie ma zamówień, więc nic nie blokuje jej usunięcia.', 'DELETE FROM klienci WHERE id = 3;\nSELECT COUNT(*) FROM klienci', [kl, zam]),
    16: B('B', 'Co się stanie?', ['Powstanie zamówienie bez klienta', 'Błąd, nie ma klienta 99', 'Powstanie klient 99', 'Zamówienie trafi do Ali'], 'Klucz obcy sprawdza numer przy każdym zapisie.', 'INSERT INTO zamowienia VALUES (13, 99, 50)', [kl, zam]),
    17: S('C', 'Kolumna klient_id nie ma NOT NULL. Co zwróci drugie polecenie?', ['Błąd', '3', '4', '0'], 'Klucz obcy przepuszcza NULL, bo to „nie wiadomo kto”, a nie zły numer.', 'INSERT INTO zamowienia VALUES (13, NULL, 50);\nSELECT COUNT(*) FROM zamowienia', [kl, zam]),
    18: S('A', 'Tabele bez klucza obcego. Co zwróci zapytanie?', ['11', '10, 12', '99', 'Nic'], 'Klient 99 nie istnieje, więc to zamówienie jest sierotą.', 'SELECT z.id\nFROM zamowienia z\nLEFT JOIN klienci k ON k.id = z.klient_id\nWHERE k.id IS NULL', [kl, luz]),
    19: S('A', 'Tabele bez klucza obcego. Co zwróci zapytanie?', ['2', '3', '1', '0'], 'Zwykły JOIN po cichu pominął zamówienie klienta 99. Raport pokaże za mało.', 'SELECT COUNT(*)\nFROM zamowienia z\nJOIN klienci k ON k.id = z.klient_id', [kl, luz]),
    20: S('B', 'Co zwróci ostatnie polecenie?', ['3', '1', '0', 'Błąd'], 'CASCADE usunęło też dwa zamówienia Ali. Polecenie mówiło tylko o kliencie.', 'DELETE FROM klienci WHERE id = 1;\nSELECT COUNT(*) FROM zamowienia', [], { przed: "CREATE TABLE klienci(id INT PRIMARY KEY);CREATE TABLE zamowienia(id INT, klient_id INT REFERENCES klienci ON DELETE CASCADE);INSERT INTO klienci VALUES(1),(2);INSERT INTO zamowienia VALUES(10,1),(11,1),(12,2);" }),
    21: S('D', 'Klucz ma ON DELETE SET NULL. Co zwróci ostatnie polecenie?', ['1, 1, 2', '2', '0, 0, 2', 'NULL, NULL, 2'], 'Zamówienia zostały, ale nikt już nie wie, że były Ali.', 'DELETE FROM klienci WHERE id = 1;\nSELECT klient_id FROM zamowienia ORDER BY id', [], { przed: "CREATE TABLE klienci(id INT PRIMARY KEY);CREATE TABLE zamowienia(id INT, klient_id INT REFERENCES klienci ON DELETE SET NULL);INSERT INTO klienci VALUES(1),(2);INSERT INTO zamowienia VALUES(10,1),(11,1),(12,2);" }),
    22: B('D', 'Co się stanie przy drugim INSERT?', ['Zmieni imię na Olek', 'Doda drugi wiersz', 'Nada numer 2', 'Błąd, numer 1 jest zajęty'], 'INSERT nigdy nie podmienia. Do zmiany służy UPDATE.', "CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(20));\nINSERT INTO osoby VALUES (1, 'Ala');\nINSERT INTO osoby VALUES (1, 'Olek')"),
    23: S('D', 'Kluczem jest para kolumn. Co zwróci ostatnie polecenie?', ['Błąd', '1', '2', '3'], 'Powtórzyć nie może się cała para. Osobno 10 i 1 mogą wystąpić wiele razy.', 'CREATE TABLE pozycje (\n    zamowienie_id INT,\n    produkt_id INT,\n    PRIMARY KEY (zamowienie_id, produkt_id)\n);\nINSERT INTO pozycje VALUES (10, 1), (10, 2), (11, 1);\nSELECT COUNT(*) FROM pozycje'),
    24: S('D', 'Co zwróci ostatnie polecenie?', ['1, 2', '1', '2, 3', '1, 3'], 'Numer 2 nie wraca do użycia. Dziury w numeracji są normalne.', "CREATE TABLE osoby (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(20));\nINSERT INTO osoby (imie) VALUES ('Ala'), ('Olek');\nDELETE FROM osoby WHERE imie = 'Olek';\nINSERT INTO osoby (imie) VALUES ('Ewa');\nSELECT id FROM osoby ORDER BY id"),
    25: S('A', 'Co zwróci zapytanie?', ['Jan Ewa', 'Ewa Jan', 'Ewa NULL, Jan Ewa', 'Nic'], 'Tabela wskazuje sama na siebie. JOIN pomija Ewę, bo nie ma szefa.', 'SELECT p.imie, s.imie\nFROM pracownicy p\nJOIN pracownicy s ON s.id = p.szef_id', [tab('pracownicy', 'id INT PRIMARY KEY, imie VARCHAR(20), szef_id INT', [[1, 'Ewa', null], [2, 'Jan', 1]])]),
    26: S('B', 'Co zwróci zapytanie?', ['Ala 110, Olek 120, Ewa 0', 'Ala 110, Olek 120', 'Ala 80, Olek 120', 'Ala 2, Olek 1'], 'Ewa odpadła, bo JOIN zostawia tylko pary. LEFT JOIN by ją zachował.', 'SELECT k.imie, SUM(z.kwota)\nFROM klienci k\nJOIN zamowienia z ON z.klient_id = k.id\nGROUP BY k.id, k.imie\nORDER BY k.id', [kl, zam]),
    27: S('C', 'Co zwróci zapytanie bez warunku łączenia?', ['3', '6', '9', '0'], 'Każdy z 3 klientów połączył się z każdym z 3 zamówień. Zgubiony warunek to częsty błąd.', 'SELECT COUNT(*) FROM klienci, zamowienia', [kl, zam]),
    28: B('A', 'Zamówienia wskazują na klientów. Co się stanie?', ['Błąd, inna tabela tego potrzebuje', 'Znikną obie tabele', 'Zostanie pusta tabela', 'Zamówienia stracą kolumnę klient_id'], 'Usuń najpierw zamowienia. DROP … CASCADE usunąłby klucz bez pytania.', 'DROP TABLE klienci', [kl, zam]),
    29: Q('D', 'Czemu imię to zły klucz główny?', ['Jest za krótkie', 'Baza nie sortuje tekstu', 'Zajmuje cały dysk', 'Dwie osoby mogą mieć to samo'], 'Do tego imię można zmienić. Numer nadany przez bazę nic nie znaczy i dlatego się nie zmienia.'),
    30: Q('B', 'E-mail jest unikalny. Czemu mimo to lepszy jest osobny numer?', ['E-mail ma małpę', 'Klient może zmienić adres', 'E-mail nie może być UNIQUE', 'Numer lepiej wygląda na fakturze'], 'Przy zmianie trzeba by poprawić wszystkie tabele. Zostaw e-mail jako zwykłą kolumnę UNIQUE.'),
    31: Q('D', 'PESEL jako klucz główny klienta. Główny problem?', ['Ma 11 cyfr', 'Jest liczbą', 'Baza go nie zapisze', 'Dane osobowe trafiają do każdej tabeli i adresu'], 'Poza tym cudzoziemiec może go nie mieć, a pomyłkę trudno poprawić.'),
    32: Q('C', 'Która relacja łączy klienta i zamówienia?', ['Jeden do jednego', 'Wiele do wielu', 'Jeden do wielu', 'Żadna, to osobne światy'], 'Klient ma wiele zamówień, a zamówienie jednego klienta. Numer jest po stronie „wiele”.'),
    33: Q('A', 'Klient ma wiele zamówień. W której tabeli jest klucz obcy?', ['W zamówieniach', 'W klientach', 'W obu', 'W osobnym pliku ustawień'], 'W wierszu klienta nie zmieścisz listy numerów, a w zamówieniu wystarczy jeden.'),
    34: Q('C', 'Książka ma wielu autorów, a autor wiele książek. Co zrobić?', ['autor1, autor2, autor3', 'Lista w jednym polu', 'Tabela pośrednia z dwoma kluczami', 'Kopia książki dla każdego autora'], 'Jeden wiersz to jedna para książka i autor.'),
    35: Q('A', 'Klucz obcy w PostgreSQL. Co z indeksem na tej kolumnie?', ['Trzeba go dodać samemu', 'Powstaje sam', 'Jest zabroniony', 'Zastępuje go nazwa kolumny'], 'Bez niego szukanie zamówień klienta i jego usuwanie czyta całą tabelę.'),
    36: Q('A', 'Usuwasz klienta w tabeli z 10 mln zamówień bez indeksu na klient_id. Czemu trwa to długo?', ['Baza sprawdza, czy ma zamówienia', 'Klient jest ważny', 'DELETE zawsze trwa minutę', 'Baza wysyła klientowi wiadomość'], 'Musi przejrzeć całą tabelę zamówień. Indeks skraca to do chwili.'),
    37: Q('B', 'Gdzie ON DELETE CASCADE ma sens?', ['Klient i faktury', 'Wpis i jego komentarze', 'Kraj i klienci', 'Produkt i historia sprzedaży'], 'Komentarz bez wpisu nie ma znaczenia. Faktura bez klienta nadal jest dokumentem.'),
    38: Q('D', 'Czemu CASCADE na fakturach jest niebezpieczne?', ['Jest wolne', 'Zmienia kwoty', 'Nie działa', 'Usuwa je po cichu razem z klientem'], 'Baza podaje tylko liczbę usuniętych klientów, a nie faktur.'),
    39: Q('A', 'Klient chce usunąć konto, a faktury muszą zostać. Co zrobisz?', ['Usunę dane osobowe, a numer zostawię', 'Usunę wszystko', 'Odmówię', 'Przepiszę faktury na innego klienta'], 'Wiersz zostaje jako „konto usunięte”, więc klucze nadal się zgadzają.'),
    40: Q('D', 'W jakiej kolejności tworzysz tabele?', ['Alfabetycznie', 'Od najdłuższej', 'Dowolnie', 'Najpierw ta, na którą wskazują inne'], 'Przy usuwaniu odwrotnie. Dwie wskazujące na siebie łączysz przez ALTER TABLE.'),
    41: Q('A', 'Import: zamówienia wczytują się przed klientami. Co się stanie?', ['Klucz obcy je odrzuci', 'Nic', 'Klienci powstaną sami', 'Zamówienia poczekają w kolejce'], 'Zmień kolejność importu. Wyłączanie kluczy „na chwilę” zostawia bałagan.'),
    42: Q('A', 'Czemu nie zapisać imienia klienta w każdym zamówieniu?', ['Po zmianie będą dwie wersje', 'Imię jest tajne', 'Tekst nie zmieści się w tabeli', 'Baza sama by je usunęła'], 'Wyjątek: dokument, który ma pokazywać stan z dnia wystawienia.'),
    43: Q('D', 'Cena produktu wzrosła. Stare zamówienie pokazuje nową cenę. Czego brakło?', ['Klucza obcego', 'Indeksu', 'Sortowania', 'Ceny zapisanej w pozycji zamówienia'], 'Cena z dnia zakupu to fakt z przeszłości, więc trzeba ją skopiować.'),
    44: Q('C', 'Ile kluczy głównych może mieć tabela?', ['Dowolnie wiele', 'Dwa', 'Jeden, ale może mieć kilka kolumn', 'Tyle, ile ma kluczy obcych'], 'Inne unikalne kolumny oznacz przez UNIQUE.'),
    45: Q('B', 'Ile kluczy obcych może mieć tabela?', ['Jeden', 'Wiele', 'Dwa', 'Dokładnie tyle, ile jest kolumn'], 'Zamówienie może wskazywać klienta, adres i kuriera.'),
    46: Q('C', 'Czym UNIQUE różni się od PRIMARY KEY?', ['Niczym', 'Nie ma indeksu', 'Może być ich kilka i zwykle przyjmują NULL', 'Działa wyłącznie dla kolumn tekstowych'], 'Klucz główny jest jeden i nigdy nie jest pusty.'),
    47: Q('B', 'Dwie osoby zakładają konto na ten sam e-mail w tej samej chwili. Co uratuje dane?', ['SELECT przed INSERT', 'UNIQUE w bazie', 'Szybszy serwer', 'Poproszenie jednej osoby o cierpliwość'], 'Obie mogły zobaczyć, że adres jest wolny. Dopiero baza rozstrzyga.'),
    48: Q('B', '„Referential integrity constraint violation”. Co to znaczy?', ['Brak pamięci', 'Zły lub nadal potrzebny numer powiązania', 'Zła nazwa tabeli', 'Za długi tekst w jednej z kolumn'], 'Albo wskazujesz brakujący wiersz, albo usuwasz wiersz, na który ktoś wskazuje.'),
    49: Q('C', 'Aplikacja sprawdza, czy klient istnieje. Czy klucz obcy jest zbędny?', ['Tak', 'Tak, w Javie', 'Nie, inne programy i pomyłki ominą kod', 'Tak, jeśli testy przechodzą'], 'Ktoś może też usunąć klienta między sprawdzeniem a zapisem.'),
    50: Q('C', 'Dane klientów są w bazie innej usługi. Czy dodasz klucz obcy?', ['Tak, zawsze', 'Tak, przez internet', 'Nie da się, zostaje numer i kontrola w kodzie', 'Tak, ale tylko w nocy'], 'Klucz obcy działa w jednej bazie. Trzeba przewidzieć, że klient zniknie po drugiej stronie.'),
    51: Q('C', 'Co oznacza słowo „relacja” w teorii baz?', ['Znajomość', 'Zapytanie', 'Tabelę', 'Kabel między serwerami'], 'Na co dzień mówi się tak też o powiązaniu dwóch tabel. Zwracaj uwagę na zdanie.'),
    52: Q('C', 'Czy kolumna z kluczem obcym musi nazywać się jak tabela?', ['Tak', 'Tak, w H2', 'Nie, ale klient_id od razu wiele mówi', 'Nie, może być tylko jedna litera'], 'Gdy są dwa adresy, pisz adres_dostawy_id i adres_faktury_id.'),
    53: Q('A', 'Typ klient_id to VARCHAR, a klienci.id to INT. Co z tego?', ['Ustaw ten sam typ', 'Nic', 'Tak jest szybciej', 'VARCHAR zmieści więcej klientów'], 'Różne typy dają błędy lub wolne łączenie, bo baza zamienia każdą wartość.'),
    54: Q('C', 'Numer INT skończy się przy około 2 miliardach. Co wybrać dla zdarzeń z czujników?', ['VARCHAR', 'DATE', 'BIGINT', 'Dwie kolumny INT dodawane do siebie'], 'Zmiana typu w ogromnej tabeli to długa i ryzykowna praca.'),
    55: Q('D', 'Kiedy UUID jest lepsze od kolejnych numerów?', ['Zawsze', 'Gdy brakuje miejsca', 'Gdy numer czyta człowiek', 'Gdy numery powstają w wielu miejscach naraz'], 'Nie zderzą się i trudno je zgadnąć. Zajmują za to więcej miejsca.'),
    56: Q('C', 'Adres /zamowienie/1001 działa, więc klient próbuje 1002. Co chroni dane?', ['UUID w adresie', 'Klucz obcy', 'Sprawdzenie właściciela', 'Ukrycie paska adresu w przeglądarce'], 'Trudny numer pomaga, ale nie zastępuje kontroli praw.'),
    57: Q('B', 'Numery zamówień mają dziury: 1, 2, 5. Co się stało?', ['Atak', 'Nic złego, np. cofnięty zapis', 'Zepsuty dysk', 'Baza zgubiła dwa zamówienia'], 'Licznik nie cofa się po ROLLBACK. Numer faktury bez dziur trzeba nadawać inaczej.'),
    58: Q('B', 'Zamówienie i pozycje zapisujesz osobno, a druga pozycja się nie udała. Co chroni przed połową zamówienia?', ['Indeks', 'Transakcja', 'Klucz główny', 'Szybkie powtórzenie wszystkich zapisów'], 'Klucz obcy odrzuci złą pozycję, ale nie cofnie poprzednich.'),
    59: Q('B', 'Chcesz dodać klucz obcy do starej tabeli, a baza odmawia. Czemu?', ['Tabela jest za stara', 'Są w niej sieroty', 'Klucz dodaje się tylko raz w roku', 'Nazwa klucza jest zbyt prosta'], 'Znajdź je przez LEFT JOIN … IS NULL i wyjaśnij, zanim usuniesz.'),
    60: Q('D', 'Znalazły się sieroty. Co zrobić najpierw?', ['Usunąć', 'Nadać im klienta 1', 'Zignorować', 'Zapisać je osobno i ustalić, skąd są'], 'Mogą być śladem błędu, który nadal działa.'),
    61: Q('C', 'Ile zapytań potrzeba na 100 zamówień z imionami klientów?', ['101', '100', '1 z JOIN', 'Po jednym na każdą literę imienia'], 'Pętla „zamówienie, potem jego klient” to właśnie 101 podróży do bazy.'),
    62: Q('A', 'Pracownik wskazuje szefa w tej samej tabeli. Kto ma szef_id = NULL?', ['Osoba na szczycie', 'Nowy pracownik', 'Nikt', 'Osoba, która właśnie jest na urlopie'], 'Brak wartości ma tu znaczenie: nad tą osobą nie ma nikogo.'),
    63: Q('C', 'Kategoria A jest pod B, a B pod A. Czy klucz obcy to zatrzyma?', ['Tak', 'Tak, w PostgreSQL', 'Nie, oba wiersze istnieją', 'Tak, po włączeniu indeksu'], 'Program chodzący w górę wpadnie w pętlę. Sprawdź to przed zapisem.'),
    64: Q('D', 'Po co nadawać kluczowi obcemu nazwę, np. zamowienia_klient?', ['Dla szybkości', 'Dla ochrony', 'Wymaga tego SQL', 'Błąd od razu powie, o co chodzi'], 'Baza sama nada coś w rodzaju CONSTRAINT_7F2, a usuwanie po takiej nazwie jest trudne.'),
    65: Q('B', 'Produkt nie jest już sprzedawany, ale jest w starych zamówieniach. Co zrobić?', ['Usunąć', 'Oznaczyć jako nieaktywny', 'Usunąć zamówienia', 'Zmienić mu nazwę na puste miejsce'], 'Kolumna aktywny = FALSE ukryje go w sklepie, a historia zostanie.'),
    66: Q('A', 'Wiersze „usunięte” mają datę usunięcia. O czym łatwo zapomnieć?', ['O warunku w każdym zapytaniu', 'O nazwie tabeli', 'O haśle', 'O kolejności kolumn w tabeli'], 'Pomaga widok, który pokazuje tylko aktywne wiersze.'),
    67: Q('C', 'Klient ma dwa adresy: dostawy i faktury. Jak to zapisać w zamówieniu?', ['Jedno pole tekstowe', 'Dwa zamówienia', 'Dwa klucze obce do tabeli adresów', 'Adres dostawy w bazie, a faktury w pliku'], 'Dwie kolumny mogą wskazywać tę samą tabelę, każda inny wiersz.'),
    68: Q('D', 'Czy klucz obcy może wskazywać kolumnę inną niż klucz główny?', ['Nie', 'Tak, dowolną', 'Tak, tylko tekstową', 'Tak, jeśli jest unikalna'], 'Baza musi wiedzieć, o który jeden wiersz chodzi.'),
    69: Q('C', 'Tabela pośrednia uczen_id, kurs_id. Czemu warto dać klucz z obu kolumn?', ['Dla ozdoby', 'Bo jedna jest za krótka', 'Uczeń nie zapisze się dwa razy na to samo', 'Uczeń zapisze się tylko na jeden kurs'], 'Każda para może wystąpić raz, a uczeń może mieć wiele par.'),
    70: Q('A', 'Do zapisu na kurs dochodzi ocena. Gdzie ją dodasz?', ['Do tabeli pośredniej', 'Do uczniów', 'Do kursów', 'Do obu, żeby było bezpieczniej'], 'Ocena należy do pary: ten uczeń na tym kursie.'),
    71: Q('B', 'W Hibernate @ManyToOne Client client. Co powstaje w bazie?', ['Kopia klienta', 'Kolumna client_id', 'Lista zamówień', 'Nowa baza dla każdego klienta'], 'Obiekt w Javie, a w tabeli zwykły numer z kluczem obcym.'),
    72: Q('D', 'Test zostawia klientów i zamówienia. W jakiej kolejności czyścić?', ['Najpierw klienci', 'Dowolnie', 'Według alfabetu', 'Najpierw zamówienia'], 'Albo cofnij transakcję po teście, wtedy kolejność nie ma znaczenia.'),
    73: Q('D', 'TRUNCATE klienci, a zamówienia wskazują na tę tabelę. Co się stanie?', ['Wyczyści obie', 'Wyczyści klientów', 'Zmieni nazwę', 'Baza odmówi'], 'TRUNCATE nie sprawdza wierszy po kolei, więc baza woli nie ryzykować.'),
    74: Q('C', 'Tabela logowania ma przetrwać usunięcie użytkownika. Co z kluczem obcym?', ['CASCADE', 'Zwykły klucz', 'Sam numer bez klucza albo SET NULL', 'Zakaz usuwania logów i użytkowników'], 'To świadomy wyjątek. Opisz go w skrypcie, żeby nikt nie uznał go za pomyłkę.'),
    75: Q('B', 'Zmieniasz numer klienta z 1 na 5. Co z jego zamówieniami?', ['Zmienią się same', 'Klucz obcy zablokuje zmianę', 'Znikną', 'Zostaną przypisane do klienta 2'], 'Dlatego klucz nie powinien nic znaczyć: wtedy nie ma powodu go zmieniać.'),
    76: Q('D', 'Gdzie zobaczysz powiązania tabel w cudzym projekcie najszybciej?', ['W README', 'W logach', 'W nazwach klas', 'Na diagramie w DBeaver lub IntelliJ'], 'Diagram powstaje z kluczy obcych. Bez nich będą same osobne pudełka.'),
    77: Q('C', 'Diagram pokazuje 30 tabel bez żadnej linii. Co podejrzewasz?', ['Awarię', 'Zły ekran', 'Brak kluczy obcych', 'Bardzo szybką bazę danych'], 'Powiązania istnieją tylko w głowach i w kodzie. Zacznij od szukania sierot.'),
    78: Q('A', 'Podajesz klientowi listę wyboru miast. Skąd ją wziąć?', ['Z tabeli miast i zapisać numer', 'Wpisać w HTML', 'Z zamówień', 'Pozwolić wpisać dowolny tekst'], 'Nie pojawi się „Radom”, „radom” i „Radpm” naraz.'),
    79: Q('B', 'Kolumna status ma tylko trzy wartości. Czy potrzebna jest osobna tabela?', ['Zawsze', 'Wystarczy CHECK albo enum', 'Nigdy nie wolno', 'Tak, po jednej tabeli na status'], 'Tabela przyda się, gdy statusy ma zmieniać administrator bez programisty.'),
    80: Q('B', 'Zamówienie wskazuje klienta i miasto klienta. Co jest zbędne?', ['Klient', 'Miasto, bo wynika z klienta', 'Nic', 'Numer samego zamówienia'], 'Dwie drogi do tej samej informacji kiedyś pokażą co innego.'),
    81: Q('D', 'Po czym poznasz stronę „wiele”?', ['Ma mniej wierszy', 'Ma dłuższą nazwę', 'Nie ma klucza głównego', 'Tam leży klucz obcy'], 'Sprawdź zdaniem: jeden klient ma wiele zamówień.'),
    82: Q('D', 'Profil klienta 1:1 z klientem. Jak pilnować, by był najwyżej jeden?', ['NOT NULL', 'CHECK', 'Sortowanie', 'UNIQUE na klient_id'], 'Można też użyć klient_id jako klucza głównego profilu.'),
    83: Q('A', 'Który zapis jest dobry?', ['klient_id INT NOT NULL REFERENCES klienci (id)', 'klient_id FOREIGN INT klienci', 'REFERENCES INT klient_id', 'klient_id POINTS TO klienci (id)'], 'To krótsza forma. Długa, z CONSTRAINT, pozwala nadać nazwę.'),
    84: Q('C', 'Dodajesz klucz obcy do tabeli z 50 mln wierszy w godzinach pracy. Ryzyko?', ['Żadne', 'Zmiana danych', 'Zablokowanie zapisu na czas sprawdzania', 'Baza usunie sieroty bez pytania'], 'PostgreSQL pozwala dodać go jako NOT VALID i sprawdzić później.'),
    85: Q('C', 'Nowy kolega mówi: „klucze obce tylko przeszkadzają w testach”. Co odpowiesz?', ['Racja', 'Usuńmy testy', 'Pokazują, że test tworzy niemożliwe dane', 'Klucze działają tylko na produkcji'], 'Pomocnicza metoda tworząca klienta z zamówieniem rozwiązuje kłopot.'),
    86: Q('C', 'Jak zapisać „polub” wpis przez użytkownika?', ['Licznik we wpisie', 'Lista imion', 'Tabela polubień z parą kluczy', 'Kolumna dla każdego użytkownika'], 'Para jako klucz główny nie pozwoli polubić dwa razy. Liczbę da COUNT.'),
    87: Q('D', 'Sklep działa w dwóch krajach z osobnymi bazami i numerami od 1. Kłopot przy łączeniu?', ['Żaden', 'Za mało miejsca', 'Inny język SQL', 'Te same numery różnych klientów'], 'Trzeba nadać nowe numery i zmienić je we wszystkich powiązanych tabelach.'),
    88: Q('A', 'Zapisujesz wiersz z numerem od bazy i potrzebujesz tego numeru. Co zrobisz w JDBC?', ['getGeneratedKeys()', 'SELECT MAX(id)', 'Zgadnę kolejny', 'Poczekam sekundę i policzę wiersze'], 'MAX(id) może oddać numer dodany w tej chwili przez kogoś innego.'),
    89: Q('A', 'W PostgreSQL INSERT może od razu oddać numer. Jak?', ['INSERT … RETURNING id', 'INSERT … GIVE id', 'SELECT INSERT id', 'INSERT … ORDER BY id'], 'Jedna podróż do bazy zamiast dwóch. MySQL i H2 tego zapisu nie znają.'),
    90: Q('A', 'Kolumna klient_id ma klucz obcy i NOT NULL. Które zamówienie przejdzie?', ['Z numerem istniejącego klienta', 'Bez numeru', 'Z numerem 0', 'Z imieniem klienta zamiast numeru'], '0 to też numer, więc taki klient musiałby istnieć.'),
    91: Q('B', 'Rekrutacja: „po co klucz obcy?”', ['Dla szybkości', 'Żeby powiązania zawsze wskazywały prawdziwe wiersze', 'Żeby szyfrować numery', 'Żeby w tabeli było mniej kolumn'], 'Dodaj przykład sieroty i powiedz o ON DELETE.'),
    92: Q('A', 'Rekrutacja: „klucz naturalny czy sztuczny?”', ['Zwykle sztuczny, naturalny jako UNIQUE', 'Zawsze naturalny', 'Żaden', 'Oba jako dwa klucze główne'], 'Naturalny (e-mail, NIP) może się zmienić lub okazać błędny.'),
    93: Q('B', 'Rekrutacja: „CASCADE, tak czy nie?”', ['Zawsze', 'Tylko gdy część nie ma sensu bez całości', 'Nigdy', 'Tak, bo zmniejsza liczbę zapytań'], 'Komentarze wpisu tak, dokumenty nie. Powiedz też, że domyślnie baza odmawia.'),
    94: Q('B', 'Które zdanie jest fałszywe?', ['Klucz główny nie może być pusty', 'Klucz obcy zawsze musi mieć wartość', 'Tabela może wskazywać sama na siebie', 'Klucz może mieć dwie kolumny'], 'NULL przejdzie, dopóki nie dodasz NOT NULL.'),
    95: Q('B', 'Co sprawdzisz najpierw w cudzym schemacie?', ['Długość nazw', 'Czy są klucze główne i obce', 'Liczbę tabel', 'Kolejność kolumn w każdej tabeli'], 'Bez nich dane mogą już być zepsute. Potem szukaj powtórzonych informacji.'),
    96: Q('B', '„Raport z JOIN pokazuje mniej zamówień niż SELECT COUNT(*)”. Co podejrzewasz?', ['Zepsuty JOIN', 'Zamówienia bez klienta', 'Za dużo indeksów', 'Zaokrąglenie wyniku przez bazę'], 'JOIN pomija wiersze bez pary. LEFT JOIN je pokaże.'),
    97: Q('B', '„Nie mogę usunąć produktu, błąd klucza obcego”. Co to mówi?', ['Baza jest zepsuta', 'Ktoś go kupił lub skomentował', 'Produkt nie istnieje', 'Trzeba wyłączyć klucze i spróbować znowu'], 'Zwykle lepiej go wycofać ze sprzedaży niż usuwać.'),
    98: Q('D', 'Ułóż dobrą kolejność zapisu zakupu.', ['Pozycje, zamówienie, klient', 'Zamówienie, klient, pozycje', 'Pozycje, klient, zamówienie', 'Klient, zamówienie, pozycje'], 'Każdy krok wskazuje na to, co już istnieje. Całość w jednej transakcji.'),
    99: Q('C', 'Wybierz najlepszy opis pozycji zamówienia.', ['zamowienie_id, imię klienta, nazwa', 'produkt, produkt, produkt', 'zamowienie_id, produkt_id, sztuk, cena z dnia zakupu', 'zamowienie_id, cena_teraz, miasto'], 'Dwa klucze obce i to, co należy tylko do tej pary.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Zapisz raz, wskazuj numerem, a powiązań niech pilnuje baza', 'Klucze obce spowalniają, więc je pomijaj', 'Najlepiej trzymać wszystko w jednej tabeli', 'CASCADE rozwiązuje każdy kłopot'], 'Wyjątkiem są dane, które opisują przeszłość, jak cena na fakturze.'),
  },
  grafiki: [
    { plik: 'q-sierota', pytania: [18, 19, 59, 96], svg: ['tabele', { title: 'Zamówienie, które nie ma właściciela',
      alt: 'Zamówienie 11 ma klient_id 99, a w tabeli klienci są tylko numery 1, 2 i 3. Zwykły JOIN pominie to zamówienie.',
      tables: [{ name: 'zamowienia', cols: ['id', 'klient_id', 'kwota'], rows: [[10, 1, 80], [11, 99, 30], [12, 2, 120]], mark: { 1: 'no' }, cell: { '1,1': 'no' } }, { name: 'klienci', cols: ['id', 'imie'], rows: [[1, 'Ala'], [2, 'Olek'], [3, 'Ewa']], tone: 'vio' }], arrow: 'gdzie jest 99?', note: 'Klucz obcy nie wpuściłby takiego wiersza.' }] },
    { plik: 'q-kaskada', pytania: [20, 21, 38], svg: ['tabele', { title: 'Usuwasz Alę (id = 1). Co zostaje w zamówieniach?',
      alt: 'Przed usunięciem są trzy zamówienia. Przy CASCADE zostaje tylko zamówienie Olka. Przy SET NULL zostają trzy, ale dwa nie mają klienta.',
      tables: [{ name: 'przed', cols: ['id', 'klient_id'], rows: [[10, 1], [11, 1], [12, 2]] }, { name: 'CASCADE', cols: ['id', 'klient_id'], rows: [[12, 2]], tone: 'no' }, { name: 'SET NULL', cols: ['id', 'klient_id'], rows: [[10, 'NULL'], [11, 'NULL'], [12, 2]], tone: 'host', cell: { '0,1': 'host', '1,1': 'host' } }], note: 'Bez dopisku baza po prostu odmówi usunięcia.' }] },
    { plik: 'q-posrednia', pytania: [34, 69, 70], svg: ['tabele', { title: 'Wiele do wielu przez tabelę w środku',
      alt: 'Tabela uczniowie, tabela zapisy z parami uczeń i kurs oraz oceną, tabela kursy. Ala ma dwa zapisy.',
      tables: [{ name: 'uczniowie', cols: ['id', 'imie'], rows: [[1, 'Ala'], [2, 'Olek']], mark: { 0: 'ok' } }, { name: 'zapisy', cols: ['uczen_id', 'kurs_id', 'ocena'], rows: [[1, 1, 5], [1, 2, 4], [2, 1, 3]], mark: { 0: 'ok', 1: 'ok' }, tone: 'vio' }, { name: 'kursy', cols: ['id', 'nazwa'], rows: [[1, 'Java'], [2, 'SQL']], tone: 'host' }], note: 'Jeden wiersz w środku to jedna para. Ocena należy do pary.' }] },
    { plik: 'q-szef', pytania: [25, 62], svg: ['tabele', { title: 'Tabela, która wskazuje sama na siebie',
      alt: 'Ewa ma numer 1 i pusty szef_id. Jan i Ola mają szef_id 1, więc ich szefową jest Ewa.',
      tables: [{ name: 'pracownicy', cols: ['id', 'imie', 'szef_id'], rows: [[1, 'Ewa', 'NULL'], [2, 'Jan', 1], [3, 'Ola', 1]], mark: { 0: 'ok' }, cell: { '1,2': 'ok', '2,2': 'ok' } }], note: 'NULL przy Ewie znaczy: nad nią nie ma nikogo.' }] },
    { plik: 'q-kopia', pytania: [42, 43, 80], svg: ['warstwy', { title: 'Zapisać raz czy skopiować?',
      alt: 'Telefon i miasto klienta zapisujesz raz. Cenę z dnia zakupu i nazwisko na fakturze kopiujesz, bo opisują przeszłość.',
      rows: [{ name: 'telefon klienta', desc: 'ma być zawsze aktualny', tag: 'zapisz raz', tone: 'net' }, { name: 'miasto klienta', desc: 'wynika z numeru klienta', tag: 'zapisz raz', tone: 'net' }, { name: 'cena w zamówieniu', desc: 'ma pokazywać dzień zakupu', tag: 'skopiuj', tone: 'ok' }, { name: 'nazwisko z faktury', desc: 'dokument się nie zmienia', tag: 'skopiuj', tone: 'ok' }], note: 'Zapytaj: czy po zmianie stary zapis też ma się zmienić?' }] },
  ],
};
