// 08/06 ograniczenia: reguly w bazie, nazwy, kilka kolumn, usuwanie, stare dane, wyscig, komunikaty
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Aplikacja sprawdza wiek, ale ktoś poprawił dane ręcznie i w tabeli jest klient, który ma -3 lata. Reguła zapisana w bazie zatrzymałaby także tę zmianę. Poznasz sześć takich reguł, dowiesz się, jak je nazywać i jak pokazać użytkownikowi ludzki komunikat.' },
    { naglowek: 'Czym są ograniczenia (constraints)', nowyNaglowek: 'Reguła zapisana w tabeli', tekst: 'Ograniczenie (po angielsku constraint) to warunek, który każdy wiersz musi spełnić. Baza sprawdza go przy każdym zapisie, nieważne, kto pisze: Twój program, drugi program czy człowiek. Zły wiersz odrzuca z błędem, a stare dane zostają bez zmian.' },
    { naglowek: 'Ograniczenia jako strażnik bramki, którego nie da się ominąć', nowyNaglowek: 'Bramka na stadionie', tekst: 'Plakat „wstęp z biletem” to walidacja w formularzu: pomaga uczciwym. Bramka sprawdza bilet każdego, także kogoś, kto przyszedł bocznym wejściem. Plakat i tak warto powiesić, bo nikt nie lubi dowiadywać się dopiero przy bramce.' },
    { naglowek: 'ON DELETE CASCADE vs ON DELETE SET NULL', nowyNaglowek: 'Sześć reguł', tekst: 'Każda odpowiada na inne pytanie:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Jaka reguła na jaki problem?',
      alt: 'PRIMARY KEY: który to wiersz. NOT NULL: czy wartość jest. UNIQUE: czy się nie powtarza. CHECK: czy ma sens. FOREIGN KEY: czy wskazany wiersz istnieje. DEFAULT: co wpisać, gdy nic nie podano.',
      rows: [{ name: 'PRIMARY KEY', desc: 'który to dokładnie wiersz?', tag: 'id', tone: 'net' }, { name: 'NOT NULL', desc: 'czy wartość w ogóle jest?', tag: 'imie', tone: 'ok' }, { name: 'UNIQUE', desc: 'czy nikt inny jej nie ma?', tag: 'email', tone: 'vio' }, { name: 'CHECK', desc: 'czy ma sens?', tag: 'wiek >= 18', tone: 'host' }, { name: 'FOREIGN KEY', desc: 'czy wskazany wiersz istnieje?', tag: 'klient_id', tone: 'net' }, { name: 'DEFAULT', desc: 'co wpisać, gdy nic nie podano?', tag: "'nowe'", tone: 'brak' }], note: 'DEFAULT niczego nie sprawdza. Tylko pomaga przy zapisie.' }] } },
    { naglowek: 'PRIMARY KEY, UNIQUE, NOT NULL, CHECK, DEFAULT na jednej tabeli', nowyNaglowek: 'Praktyka: tabela z regułami', tekst: 'Reguły z własną nazwą łatwiej rozpoznać w komunikacie błędu:', kod: `CREATE TABLE rezerwacje (
    id        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    klient_id INT NOT NULL REFERENCES klienci (id),
    stolik    INT NOT NULL,
    dzien     DATE NOT NULL,
    od        TIME NOT NULL,
    koniec    TIME NOT NULL,
    osob      INT NOT NULL,
    stan      VARCHAR(20) NOT NULL DEFAULT 'nowa',

    CONSTRAINT ck_rezerwacje_osob  CHECK (osob BETWEEN 1 AND 12),
    CONSTRAINT ck_rezerwacje_czas  CHECK (od < koniec),              -- dwie kolumny naraz
    CONSTRAINT ck_rezerwacje_stan  CHECK (stan IN ('nowa', 'potwierdzona', 'odwolana')),
    CONSTRAINT uq_rezerwacje_stolik UNIQUE (stolik, dzien, od)       -- trzy kolumny razem
);` },
    { naglowek: 'ON DELETE CASCADE w akcji', nowyNaglowek: 'Praktyka: komunikat dla człowieka', tekst: 'Nazwa reguły mówi, co napisać użytkownikowi. Resztę błędu zostaw w logach:', kod: `Map<String, String> messages = Map.of(
        "UQ_KLIENCI_EMAIL", "Ten e-mail jest już zajęty",
        "CK_KLIENCI_WIEK", "Musisz mieć co najmniej 18 lat");

try {
    insert.executeUpdate();
} catch (SQLException e) {
    if (e.getSQLState() == null || !e.getSQLState().startsWith("23")) throw e;   // 23 to złamana reguła
    String details = e.getMessage().toUpperCase(Locale.ROOT);
    String text = messages.entrySet().stream()
            .filter(entry -> details.contains(entry.getKey()))
            .map(Map.Entry::getValue)
            .findFirst()
            .orElse("Nie udało się zapisać danych");
    show(text);
}` },
    { naglowek: 'Jak dobrać ograniczenia dla nowej tabeli', nowyNaglowek: 'Pięć pytań o każdą kolumnę', tekst: 'Przejdź po kolumnach i pytaj po kolei:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Kolumna email w tabeli klientów',
      alt: 'Pytania: czy musi być, tak, NOT NULL. Czy może się powtórzyć, nie, UNIQUE. Jakie wartości są bez sensu, CHECK. Czy wskazuje na inny wiersz, nie. Czy jest wartość na start, nie.',
      steps: [{ code: 'musi być?', lines: ['tak:', 'NOT NULL'], tone: 'ok' }, { code: 'powtórki?', lines: ['nie wolno:', 'UNIQUE'], tone: 'vio' }, { code: 'co bez sensu?', lines: ['bez znaku @:', 'CHECK'], tone: 'host' }, { code: 'wskazuje?', lines: ['nie, więc bez', 'klucza obcego'], tone: 'brak' }, { code: 'na start?', lines: ['nie, więc bez', 'DEFAULT'], tone: 'brak' }], note: 'Dla kolumny stan odpowiedzi będą inne: CHECK z listą i DEFAULT.' }] } },
    { naglowek: 'ON DELETE SET NULL — usunięcie rodzica „odpina” dzieci', nowyNaglowek: 'Co z danymi, które wskazują na usuwany wiersz?', tekst: 'Usuwasz klienta, a on ma zamówienia. Domyślnie baza odmówi i często to najlepsza odpowiedź. `ON DELETE CASCADE` usunie też wiersze zależne. `ON DELETE SET NULL` zostawi je bez wskazania, więc kolumna musi przyjmować puste wartości.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Dwa kliknięcia „Zapisz” i dwa konta na jeden e-mail.\n- W logach: `violates unique constraint "uk_6dotkott2kjsp8vw4d0m25fb7"`. Której kolumny dotyczy?\n- Migracja nie przechodzi, bo stare dane łamią nową regułę.\n- Status „oplacoen” w jednym wierszu na milion.\n- Skrypt importu, który omija całą walidację w Javie.' },
    { naglowek: 'Pułapka: poleganie wyłącznie na walidacji w kodzie Java', nowyNaglowek: 'Pułapki', tekst: '- „Najpierw sprawdzę, potem zapiszę” zawodzi, gdy dwie osoby robią to naraz.\n- Reguła bez nazwy dostaje losową, np. CONSTRAINT_4.\n- `UNIQUE (imie, nazwisko)`: dwie różne Anny Nowak istnieją.\n- `CHECK` widzi tylko jeden wiersz, a nie całą tabelę.\n- Zbyt ostra reguła: kod pocztowy tylko z Polski.\n- `CASCADE` na zamówieniach: skasowany klient zabiera faktury.' },
    { naglowek: 'Walidacja unikalności tylko w kodzie Java', nowyNaglowek: 'Źle: sprawdzenie tylko w Javie', tekst: 'Między pytaniem a zapisem mija chwila i ktoś może wejść pierwszy:', kod: `// Ala i Olek klikają w tej samej chwili
if (count("SELECT COUNT(*) FROM konta WHERE login = ?", login) == 0) {
    // oboje dostali 0, więc oboje są tutaj
    insert(login);
}
// w tabeli są dwa takie same loginy` },
    { naglowek: 'Naprawa: ograniczenie UNIQUE w bazie jako ostatnia linia obrony', nowyNaglowek: 'Dobrze: baza rozstrzyga', tekst: 'Zapisuj od razu i obsłuż odmowę:', kod: `// ALTER TABLE konta ADD CONSTRAINT uq_konta_login UNIQUE (login);

boolean register(String login) throws SQLException {
    try {
        insert(login);
        return true;
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) return false;    // ktoś był szybszy
        throw e;                                               // inny problem to inny problem
    }
}` },
    { naglowek: 'Kiedy CASCADE, a kiedy SET NULL, a kiedy RESTRICT', nowyNaglowek: 'Gdzie pilnować reguły?', tekst: '- Formularz: szybka podpowiedź, np. „hasło jest za krótkie”.\n- Java: reguły, które wymagają innych danych lub decyzji.\n- Baza: to, co ma być prawdą zawsze.\n- Usuwanie: domyślna odmowa. `CASCADE` dla części całości (pozycje koszyka). `SET NULL`, gdy wiersz ma sens sam (zadanie bez opiekuna).' },
    { naglowek: 'Podsumowanie', nowyNaglowek: 'Ściąga', tekst: 'Reguły w bazie to ostatnia i najpewniejsza ochrona. Nadawaj im nazwy i łap kod 23505, 23502, 23503, 23506 lub 23513:', kod: `NOT NULL                       wymagane                   23502
UNIQUE (a, b)                  para się nie powtarza      23505
CHECK (od < koniec)            warunek w wierszu          23513
FOREIGN KEY                    brak wskazanego            23506 (PostgreSQL: 23503)
                               ktoś na niego wskazuje     23503
DEFAULT 'nowe'                 wartość na start

ALTER TABLE t ADD CONSTRAINT ck_t_wiek CHECK (wiek >= 18);
ALTER TABLE t DROP CONSTRAINT ck_t_wiek;

nazwy: pk_tabela, uq_tabela_kolumna, ck_tabela_co, fk_tabela_dokad
CHECK przepuszcza NULL, więc dodaj NOT NULL` },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób tabelę produktów z pięcioma regułami i dla każdej podaj jeden zapis, który ją złamie. Wypisz kody błędów.', hint: 'NOT NULL, UNIQUE, CHECK, PRIMARY KEY i FOREIGN KEY. Kody zaczynają się od 23.', solution: P(`CREATE TABLE kategorie (id INT PRIMARY KEY);
CREATE TABLE produkty (id INT PRIMARY KEY, kod VARCHAR(10) UNIQUE, nazwa VARCHAR(20) NOT NULL, cena INT CHECK (cena > 0), kategoria_id INT REFERENCES kategorie);
INSERT INTO kategorie VALUES (1);
INSERT INTO produkty VALUES (1, 'K1', 'kalosze', 80, 1);`, `Map<String, String> wrong = new LinkedHashMap<>();
wrong.put("to samo id", "(1, 'K2', 'kapcie', 30, 1)");
wrong.put("ten sam kod", "(2, 'K1', 'kapcie', 30, 1)");
wrong.put("brak nazwy", "(2, 'K2', NULL, 30, 1)");
wrong.put("ujemna cena", "(2, 'K2', 'kapcie', -30, 1)");
wrong.put("nieznana kategoria", "(2, 'K2', 'kapcie', 30, 9)");
wrong.forEach((name, values) -> {
    try {
        System.out.println(name + ": " + db.attempt("INSERT INTO produkty VALUES " + values));
    } catch (Exception e) {
        throw new IllegalStateException(e);
    }
});
db.show("SELECT COUNT(*) AS produktow FROM produkty"); // 1, żaden zły wiersz nie wszedł`) },
    2: { prompt: 'Login ma być unikalny bez względu na wielkość liter. Pokaż, że samo UNIQUE nie wystarczy, i dodaj regułę.', hint: 'CHECK (login = LOWER(login)) razem z UNIQUE. W PostgreSQL też indeks na LOWER(login).', solution: P('CREATE TABLE a (login VARCHAR(20) UNIQUE); CREATE TABLE b (login VARCHAR(20) UNIQUE CHECK (login = LOWER(login)));', `for (String table : List.of("a", "b")) {
    for (String login : List.of("ala", "Ala")) System.out.println(table + ", " + login + ": " + db.attempt("INSERT INTO " + table + " VALUES ('" + login + "')"));
}
// a: oba przyjęte, dwa konta prawie takie same
// b: „Ala” odrzucone, kod 23513. Program zamienia login na małe litery przed zapisem.`) },
    3: { prompt: 'Rozpoznaj po kodzie błędu, którą regułę złamano, i przetłumacz to na zdanie po polsku.', hint: 'switch po getSQLState(): 23502, 23503, 23505, 23506, 23513.', solution: P(`CREATE TABLE dzialy (id INT PRIMARY KEY);
CREATE TABLE osoby (email VARCHAR(20) NOT NULL UNIQUE, wiek INT CHECK (wiek >= 18), dzial_id INT REFERENCES dzialy);
INSERT INTO dzialy VALUES (1);
INSERT INTO osoby VALUES ('ala@x.pl', 30, 1);`, `for (String sql : List.of("INSERT INTO osoby VALUES (NULL, 20, 1)", "INSERT INTO osoby VALUES ('ala@x.pl', 20, 1)", "INSERT INTO osoby VALUES ('ewa@x.pl', 5, 1)", "INSERT INTO osoby VALUES ('jan@x.pl', 20, 7)", "DELETE FROM dzialy")) {
    try (Statement statement = db.connection.createStatement()) {
        statement.executeUpdate(sql);
    } catch (SQLException e) {
        System.out.println(explain(e));
    }
}`, `static String explain(SQLException e) {
    return switch (e.getSQLState()) {
        case "23502" -> "Brakuje wymaganej wartości";
        case "23505" -> "Taka wartość już istnieje";
        case "23513" -> "Wartość jest poza dozwolonym zakresem";
        case "23506" -> "Wskazany wiersz nie istnieje";
        case "23503" -> "Nie można usunąć: ktoś na to wskazuje";
        default -> "Błąd zapisu";
    };
}

`) },
    4: { prompt: 'Nadaj regułom nazwy i na ich podstawie pokaż użytkownikowi dokładny komunikat. Dwa CHECK-i mają ten sam kod 23513.', hint: 'Kod nie wystarczy. Sprawdź, czy getMessage() zawiera nazwę reguły.', solution: P(`CREATE TABLE konta (login VARCHAR(20), wiek INT,
    CONSTRAINT ck_konta_login CHECK (LENGTH(login) >= 3),
    CONSTRAINT ck_konta_wiek CHECK (wiek >= 18));`, `Map<String, String> messages = Map.of("CK_KONTA_LOGIN", "Login musi mieć co najmniej 3 znaki", "CK_KONTA_WIEK", "Musisz mieć co najmniej 18 lat");
for (String values : List.of("('al', 30)", "('ala', 12)")) {
    try (Statement statement = db.connection.createStatement()) {
        statement.executeUpdate("INSERT INTO konta VALUES " + values);
    } catch (SQLException e) {
        String details = e.getMessage().toUpperCase(Locale.ROOT);
        System.out.println(e.getSQLState() + ": " + messages.entrySet().stream().filter(m -> details.contains(m.getKey())).map(Map.Entry::getValue).findFirst().orElse("Błąd zapisu"));
    }
}
// 23513: Login musi mieć co najmniej 3 znaki
// 23513: Musisz mieć co najmniej 18 lat`) },
    5: { prompt: 'Zamówienie dostaje samo stan „nowe” i datę utworzenia. Dozwolone są cztery stany. Sprawdź literówkę.', hint: 'DEFAULT \'nowe\', DEFAULT CURRENT_TIMESTAMP, CHECK (stan IN (…)).', solution: P(`CREATE TABLE zamowienia (id INT PRIMARY KEY,
    stan VARCHAR(20) NOT NULL DEFAULT 'nowe' CHECK (stan IN ('nowe', 'oplacone', 'wyslane', 'anulowane')),
    utworzono TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP);`, `db.run("INSERT INTO zamowienia (id) VALUES (1)");
db.show("SELECT id, stan, utworzono IS NOT NULL AS ma_date FROM zamowienia"); // 1 nowe true
System.out.println("oplacoen: " + db.attempt("UPDATE zamowienia SET stan = 'oplacoen'")); // odrzucone, kod 23513
System.out.println("Oplacone: " + db.attempt("UPDATE zamowienia SET stan = 'Oplacone'")); // odrzucone, liczy się wielkość liter
System.out.println("oplacone: " + db.attempt("UPDATE zamowienia SET stan = 'oplacone'")); // przyjęte`) },
    6: { prompt: 'Rezerwacja stolika: koniec po początku, od 1 do 12 osób i jeden stolik na daną godzinę. Sprawdź pięć prób.', hint: 'CHECK na dwóch kolumnach i UNIQUE na trzech.', solution: P(`CREATE TABLE rezerwacje (stolik INT NOT NULL, dzien DATE NOT NULL, od TIME NOT NULL, koniec TIME NOT NULL, osob INT NOT NULL,
    CHECK (od < koniec), CHECK (osob BETWEEN 1 AND 12), UNIQUE (stolik, dzien, od));`, `for (String values : List.of("(1, '2026-05-04', '18:00:00', '20:00:00', 4)", "(1, '2026-05-04', '18:00:00', '19:00:00', 2)", "(2, '2026-05-04', '18:00:00', '20:00:00', 4)", "(3, '2026-05-04', '20:00:00', '18:00:00', 4)", "(1, '2026-05-04', '19:00:00', '21:00:00', 4)")) {
    System.out.println(values + " " + db.attempt("INSERT INTO rezerwacje VALUES " + values));
}
// przyjęte, 23505, przyjęte, 23513, przyjęte!
// Ostatnia nachodzi na pierwszą (18-20 i 19-21), a UNIQUE porównuje tylko godzinę początku.`) },
    7: { prompt: 'Dwa wątki rejestrują ten sam login. Pokaż, że „sprawdź, potem zapisz” wpuszcza oba, a UNIQUE tylko jeden.', hint: 'CountDownLatch zatrzyma oba wątki między sprawdzeniem a zapisem.', solution: P('CREATE TABLE bez_reguly (login VARCHAR(20)); CREATE TABLE z_regula (login VARCHAR(20) UNIQUE);', `for (String table : List.of("bez_reguly", "z_regula")) {
    var checked = new java.util.concurrent.CountDownLatch(2);
    var saved = new java.util.concurrent.atomic.AtomicInteger();
    List<Thread> threads = new ArrayList<>();
    for (int i = 0; i < 2; i++) {
        threads.add(Thread.startVirtualThread(() -> {
            try {
                boolean free;
                synchronized (db) { // jedno połączenie, więc pojedyncze polecenia idą po kolei
                    free = isFree(db.connection, table);
                }
                checked.countDown();
                checked.await(); // oba wątki już wiedzą, że login jest wolny
                synchronized (db) {
                    if (free && db.attempt("INSERT INTO " + table + " VALUES ('ala')").equals("przyjęte")) saved.incrementAndGet();
                }
            } catch (Exception e) {
                System.out.println(e);
            }
        }));
    }
    for (Thread thread : threads) thread.join();
    System.out.println(table + ": zapisano " + saved.get()); // 2, potem 1
}`, `static boolean isFree(Connection connection, String table) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM " + table + " WHERE login = 'ala'")) {
        rows.next();
        return rows.getInt(1) == 0;
    }
}

`) },
    8: { prompt: 'Usuń projekt, który ma zadania. Porównaj trzy ustawienia: domyślne, CASCADE i SET NULL. Ile zadań zostaje?', hint: 'Trzy pary tabel albo pętla, która tworzy je z różną końcówką.', solution: P('', `for (String rule : List.of("", "ON DELETE CASCADE", "ON DELETE SET NULL")) {
    db.run("CREATE TABLE projekty (id INT PRIMARY KEY); CREATE TABLE zadania (nazwa VARCHAR(20), projekt_id INT REFERENCES projekty (id) " + rule + ")");
    db.run("INSERT INTO projekty VALUES (1); INSERT INTO zadania VALUES ('kod', 1), ('testy', 1)");
    System.out.println((rule.isEmpty() ? "domyślnie" : rule) + ": " + db.attempt("DELETE FROM projekty WHERE id = 1"));
    db.show("SELECT nazwa, projekt_id FROM zadania ORDER BY nazwa");
    db.run("DROP TABLE zadania; DROP TABLE projekty");
}
// odrzucone i 2 zadania; przyjęte i 0 zadań; przyjęte i 2 zadania z pustym projektem`) },
    9: { prompt: 'Dodaj nową regułę do tabeli, w której są już złe dane. Wypisz je, popraw i dopiero włącz regułę.', hint: 'Złe wiersze: WHERE NOT (warunek).', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, cena INT);
INSERT INTO produkty VALUES (1, 80), (2, -5), (3, 0);`, `String rule = "cena > 0";
System.out.println("od razu: " + db.attempt("ALTER TABLE produkty ADD CONSTRAINT ck_produkty_cena CHECK (" + rule + ")")); // odrzucone, kod 23513
db.show("SELECT id, cena FROM produkty WHERE NOT (" + rule + ") ORDER BY id"); // 2 i 3
db.run("UPDATE produkty SET cena = 5 WHERE id = 2"); // po rozmowie ze sklepem: pomylony znak
db.run("DELETE FROM produkty WHERE id = 3");          // próbny wpis
System.out.println("po naprawie: " + db.attempt("ALTER TABLE produkty ADD CONSTRAINT ck_produkty_cena CHECK (" + rule + ")")); // przyjęte
System.out.println("nowy zły: " + db.attempt("INSERT INTO produkty VALUES (4, -1)")); // odrzucone`) },
    10: { prompt: 'Znajdź powtórzone e-maile, zostaw najstarsze konto i dodaj UNIQUE. Zamówienia z usuwanych kont przepnij.', hint: 'MIN(id) w grupie. Najpierw UPDATE zamówień, potem DELETE kont.', solution: P(`CREATE TABLE konta (id INT PRIMARY KEY, email VARCHAR(20));
CREATE TABLE zamowienia (nr INT PRIMARY KEY, konto_id INT REFERENCES konta (id));
INSERT INTO konta VALUES (1, 'ala@x.pl'), (2, 'olek@x.pl'), (3, 'ala@x.pl');
INSERT INTO zamowienia VALUES (10, 1), (11, 3), (12, 2);`, `db.show("SELECT email, COUNT(*) AS ile FROM konta GROUP BY email HAVING COUNT(*) > 1"); // ala@x.pl 2
db.connection.setAutoCommit(false); // wszystko albo nic
db.run("UPDATE zamowienia z SET konto_id = (SELECT MIN(k2.id) FROM konta k1 JOIN konta k2 ON k2.email = k1.email WHERE k1.id = z.konto_id)");
System.out.println("usunięte: " + db.change("DELETE FROM konta k WHERE EXISTS (SELECT 1 FROM konta starsze WHERE starsze.email = k.email AND starsze.id < k.id)")); // 1
db.connection.commit();
System.out.println("UNIQUE: " + db.attempt("ALTER TABLE konta ADD CONSTRAINT uq_konta_email UNIQUE (email)")); // przyjęte
db.show("SELECT nr, konto_id FROM zamowienia ORDER BY nr"); // 11 należy teraz do konta 1`) },
    11: { prompt: 'Kod pocztowy ma mieć postać 00-000. Sprawdź go wyrażeniem w CHECK dla czterech wartości.', hint: 'H2: REGEXP_LIKE(kod, \'^[0-9]{2}-[0-9]{3}$\'). PostgreSQL: kod ~ \'…\'.', solution: P(`CREATE TABLE adresy (kod VARCHAR(10) CHECK (REGEXP_LIKE(kod, '^[0-9]{2}-[0-9]{3}$')));`, `for (String code : List.of("05-600", "05600", "5-600", "AB-123")) System.out.println(code + ": " + db.attempt("INSERT INTO adresy VALUES ('" + code + "')")); // tylko pierwszy
// Sklep zaczyna wysyłać do Niemiec (10115)? Reguła wymaga zmiany w bazie. Takie sprawdzenie może lepiej pasować do Javy.`) },
    12: { prompt: 'Uczeń może mieć jedną ocenę z danego sprawdzianu. Zapisz ocenę tak, by druga próba ją poprawiała.', hint: 'UNIQUE (uczen, sprawdzian). Najpierw UPDATE, a gdy zmienił 0 wierszy, INSERT.', solution: P('CREATE TABLE oceny (uczen VARCHAR(20), sprawdzian INT, ocena INT NOT NULL CHECK (ocena BETWEEN 1 AND 6), CONSTRAINT uq_oceny UNIQUE (uczen, sprawdzian));', `for (int grade : new int[]{3, 5}) {
    int changed = db.change("UPDATE oceny SET ocena = " + grade + " WHERE uczen = 'Ala' AND sprawdzian = 1");
    if (changed == 0) db.run("INSERT INTO oceny VALUES ('Ala', 1, " + grade + ")");
    System.out.println(changed == 0 ? "dodana" : "poprawiona"); // dodana, poprawiona
}
System.out.println("druga taka sama: " + db.attempt("INSERT INTO oceny VALUES ('Ala', 1, 6)")); // odrzucone, kod 23505
System.out.println("siódemka: " + db.attempt("UPDATE oceny SET ocena = 7"));                      // odrzucone, kod 23513
db.show("SELECT uczen, sprawdzian, ocena FROM oceny"); // Ala 1 5`) },
    13: { prompt: 'Wartość pozycji to cena razy sztuki. Niech liczy ją baza, a wpisanie własnej będzie niemożliwe.', hint: 'wartosc INT GENERATED ALWAYS AS (cena * sztuk).', solution: P('CREATE TABLE pozycje (cena INT NOT NULL, sztuk INT NOT NULL, wartosc INT GENERATED ALWAYS AS (cena * sztuk));', `db.run("INSERT INTO pozycje (cena, sztuk) VALUES (80, 3)");
db.show("SELECT wartosc FROM pozycje"); // 240
db.run("UPDATE pozycje SET sztuk = 4");
db.show("SELECT wartosc FROM pozycje"); // 320, sama się przeliczyła
System.out.println("własna: " + db.attempt("INSERT INTO pozycje (cena, sztuk, wartosc) VALUES (80, 3, 1)")); // odrzucone
// PostgreSQL: GENERATED ALWAYS AS (cena * sztuk) STORED`) },
    14: { prompt: 'Zapisz trzy wiersze jednym INSERT, a trzeci łamie regułę. Ile zostanie? Porównaj z trzema osobnymi poleceniami.', hint: 'Jedno polecenie to wszystko albo nic. Osobne polecenia potrzebują transakcji.', solution: P('CREATE TABLE t (x INT CHECK (x < 10));', `System.out.println("razem: " + db.attempt("INSERT INTO t VALUES (1), (2), (99)")); // odrzucone
db.show("SELECT COUNT(*) AS po_jednym_poleceniu FROM t"); // 0
for (int x : new int[]{1, 2, 99}) db.attempt("INSERT INTO t VALUES (" + x + ")");
db.show("SELECT COUNT(*) AS po_osobnych FROM t"); // 2
db.run("DELETE FROM t");
db.connection.setAutoCommit(false);
boolean ok = true;
for (int x : new int[]{1, 2, 99}) ok &= db.attempt("INSERT INTO t VALUES (" + x + ")").equals("przyjęte");
if (ok) db.connection.commit(); else db.connection.rollback();
db.show("SELECT COUNT(*) AS w_transakcji FROM t"); // 0`) },
    15: { prompt: 'Każdy kierownik ma najwyżej jeden aktywny projekt, ale dowolnie wiele zakończonych. Zapisz to w bazie.', hint: 'UNIQUE na kolumnie, która jest pusta dla zakończonych. W PostgreSQL: częściowy indeks unikalny.', solution: P(`CREATE TABLE projekty (id INT PRIMARY KEY, kierownik INT NOT NULL, aktywny BOOLEAN NOT NULL,
    tylko_aktywny INT GENERATED ALWAYS AS (CASE WHEN aktywny THEN kierownik END), UNIQUE (tylko_aktywny));`, `System.out.println(db.attempt("INSERT INTO projekty (id, kierownik, aktywny) VALUES (1, 7, FALSE)")); // przyjęte
System.out.println(db.attempt("INSERT INTO projekty (id, kierownik, aktywny) VALUES (2, 7, FALSE)")); // przyjęte
System.out.println(db.attempt("INSERT INTO projekty (id, kierownik, aktywny) VALUES (3, 7, TRUE)"));  // przyjęte
System.out.println(db.attempt("INSERT INTO projekty (id, kierownik, aktywny) VALUES (4, 7, TRUE)"));  // odrzucone, kod 23505
System.out.println(db.attempt("UPDATE projekty SET aktywny = TRUE WHERE id = 1"));                     // odrzucone, kod 23505
// PostgreSQL: CREATE UNIQUE INDEX … ON projekty (kierownik) WHERE aktywny`) },
    16: { prompt: 'Przelew nie może zejść poniżej zera. Zrób go w transakcji i pokaż, że po odmowie oba konta są bez zmian.', hint: 'CHECK (stan >= 0) i rollback() w catch.', solution: P(`CREATE TABLE konta (osoba VARCHAR(20) PRIMARY KEY, stan INT NOT NULL CHECK (stan >= 0));
INSERT INTO konta VALUES ('Ala', 100), ('Olek', 0);`, `for (int amount : new int[]{70, 70}) {
    db.connection.setAutoCommit(false);
    try (Statement statement = db.connection.createStatement()) {
        statement.executeUpdate("UPDATE konta SET stan = stan + " + amount + " WHERE osoba = 'Olek'"); // celowo najpierw wpłata
        statement.executeUpdate("UPDATE konta SET stan = stan - " + amount + " WHERE osoba = 'Ala'");
        db.connection.commit();
        System.out.println("przelano " + amount);
    } catch (SQLException e) {
        db.connection.rollback(); // cofa także wpłatę
        System.out.println("za mało środków");
    }
}
db.show("SELECT osoba, stan FROM konta ORDER BY osoba"); // Ala 30, Olek 70`) },
    17: { prompt: 'Wysłane zamówienie musi mieć numer paczki, a nowe nie może go mieć. Zapisz zależność w CHECK.', hint: '(stan = \'wyslane\') = (paczka IS NOT NULL).', solution: P(`CREATE TABLE zamowienia (id INT PRIMARY KEY, stan VARCHAR(20) NOT NULL, paczka VARCHAR(20),
    CONSTRAINT ck_zamowienia_paczka CHECK ((stan = 'wyslane') = (paczka IS NOT NULL)));`, `for (String values : List.of("(1, 'nowe', NULL)", "(2, 'nowe', 'P7')", "(3, 'wyslane', NULL)", "(4, 'wyslane', 'P8')")) System.out.println(values + " " + db.attempt("INSERT INTO zamowienia VALUES " + values));
// przyjęte, odrzucone, odrzucone, przyjęte
System.out.println("wysyłka bez numeru: " + db.attempt("UPDATE zamowienia SET stan = 'wyslane' WHERE id = 1"));                 // odrzucone
System.out.println("oba naraz: " + db.attempt("UPDATE zamowienia SET stan = 'wyslane', paczka = 'P9' WHERE id = 1")); // przyjęte`) },
    18: { prompt: 'Stan zamówienia może iść tylko do przodu: nowe, opłacone, wysłane. Czemu CHECK tego nie dopilnuje? Zrób to w UPDATE.', hint: 'CHECK widzi nowy wiersz, a nie poprzedni. Warunek na stary stan dopisz w WHERE.', solution: P(`CREATE TABLE zamowienia (id INT PRIMARY KEY, stan VARCHAR(20) NOT NULL CHECK (stan IN ('nowe', 'oplacone', 'wyslane')));
INSERT INTO zamowienia VALUES (1, 'nowe');`, `System.out.println("od razu wyslane: " + move(db, "oplacone", "wyslane"));  // false, bo jest nowe
System.out.println("nowe na oplacone: " + move(db, "nowe", "oplacone"));    // true
System.out.println("drugi raz: " + move(db, "nowe", "oplacone"));           // false, drugi klik nic nie zrobi
System.out.println("oplacone na wyslane: " + move(db, "oplacone", "wyslane")); // true
db.show("SELECT stan FROM zamowienia"); // wyslane`, `static boolean move(Db db, String from, String to) throws Exception {
    return db.change("UPDATE zamowienia SET stan = '" + to + "' WHERE id = 1 AND stan = '" + from + "'") == 1;
}

`) },
    19: { prompt: 'Wypisz wszystkie reguły bazy: tabela, nazwa, rodzaj. Zaznacz te, którym nikt nie nadał nazwy.', hint: 'INFORMATION_SCHEMA.TABLE_CONSTRAINTS. H2 nazywa bezimienne CONSTRAINT_ i coś.', solution: P(`CREATE TABLE klienci (id INT, email VARCHAR(20) UNIQUE, wiek INT, CONSTRAINT pk_klienci PRIMARY KEY (id), CONSTRAINT ck_klienci_wiek CHECK (wiek >= 18));`, `try (Statement statement = db.connection.createStatement();
     ResultSet rows = statement.executeQuery("SELECT constraint_name, constraint_type FROM information_schema.table_constraints WHERE table_name = 'KLIENCI' ORDER BY constraint_type")) {
    while (rows.next()) {
        String name = rows.getString(1);
        System.out.println(rows.getString(2) + ": " + (name.startsWith("CONSTRAINT_") ? "bez nazwy, popraw" : name));
    }
}
// CHECK: CK_KLIENCI_WIEK, PRIMARY KEY: PK_KLIENCI, UNIQUE: bez nazwy, popraw`) },
    20: { prompt: 'Usuń regułę, zmień dozwolony wiek z 18 na 16 i dodaj ją z powrotem. Zrób to tak, by błąd nie zostawił tabeli bez reguły.', hint: 'Najpierw dodaj nową regułę pod inną nazwą, potem usuń starą.', solution: P(`CREATE TABLE osoby (wiek INT, CONSTRAINT ck_wiek_18 CHECK (wiek >= 18));
INSERT INTO osoby VALUES (20);`, `System.out.println("17 przed zmianą: " + db.attempt("INSERT INTO osoby VALUES (17)")); // odrzucone
db.run("ALTER TABLE osoby ADD CONSTRAINT ck_wiek_16 CHECK (wiek >= 16)");
db.run("ALTER TABLE osoby DROP CONSTRAINT ck_wiek_18"); // ani przez chwilę nie było bez ochrony
System.out.println("17 po zmianie: " + db.attempt("INSERT INTO osoby VALUES (17)")); // przyjęte
System.out.println("15: " + db.attempt("INSERT INTO osoby VALUES (15)"));             // odrzucone`) },
    21: { prompt: 'Zadanie ma opiekuna. Po odejściu pracownika zadania zostają bez opiekuna, a jego hasła znikają. Dobierz reguły.', hint: 'SET NULL dla zadań, CASCADE dla haseł.', solution: P(`CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(20));
CREATE TABLE zadania (nazwa VARCHAR(20), opiekun_id INT REFERENCES pracownicy (id) ON DELETE SET NULL);
CREATE TABLE hasla (pracownik_id INT PRIMARY KEY REFERENCES pracownicy (id) ON DELETE CASCADE, skrot VARCHAR(60));
INSERT INTO pracownicy VALUES (1, 'Ala'), (2, 'Olek');
INSERT INTO zadania VALUES ('raport', 1), ('testy', 2);
INSERT INTO hasla VALUES (1, 'abc'), (2, 'def');`, `db.run("DELETE FROM pracownicy WHERE id = 1");
db.show("SELECT nazwa, opiekun_id FROM zadania ORDER BY nazwa"); // raport null, testy 2
db.show("SELECT pracownik_id FROM hasla");                        // 2
db.show("SELECT nazwa AS bez_opiekuna FROM zadania WHERE opiekun_id IS NULL"); // raport, do przydzielenia
System.out.println("SET NULL z NOT NULL: " + db.attempt("CREATE TABLE x (p INT NOT NULL REFERENCES pracownicy (id) ON DELETE SET NULL)"));
db.run("INSERT INTO x VALUES (2)");
System.out.println("a usuwanie: " + db.attempt("DELETE FROM pracownicy WHERE id = 2")); // odrzucone, reguły sobie przeczą`) },
    22: { prompt: 'Zmierz, ile kosztują reguły: zapisz 20 000 wierszy do tabeli bez reguł i z trzema. Czy różnica ma znaczenie?', hint: 'addBatch() i System.nanoTime(). Pierwszy przebieg pomiń, bo Java się rozgrzewa.', solution: P(`CREATE TABLE bez (id INT, email VARCHAR(40), wiek INT);
CREATE TABLE z (id INT PRIMARY KEY, email VARCHAR(40) NOT NULL UNIQUE, wiek INT CHECK (wiek >= 18));`, `for (int round = 1; round <= 2; round++) {
    for (String table : List.of("bez", "z")) {
        db.run("DELETE FROM " + table);
        long start = System.nanoTime();
        try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO " + table + " VALUES (?, ?, 20)")) {
            for (int i = 0; i < 20_000; i++) {
                insert.setInt(1, i);
                insert.setString(2, "osoba" + i + "@x.pl");
                insert.addBatch();
            }
            insert.executeBatch();
        }
        long ms = (System.nanoTime() - start) / 1_000_000;
        if (round == 2) System.out.println(table + ": " + ms + " ms");
    }
}
db.show("SELECT COUNT(*) AS wierszy FROM z"); // 20000
// Najwięcej kosztuje UNIQUE, bo baza prowadzi indeks. Czas zależy od komputera, ale na jeden wiersz to ułamek milisekundy.`) },
    23: { prompt: 'Ten sam format e-maila powtarza się w trzech tabelach. Zapisz go raz jako własny typ i użyj wszędzie.', hint: 'CREATE DOMAIN adres_email AS VARCHAR(100) CHECK (VALUE LIKE \'%_@_%\').', solution: P(`CREATE DOMAIN adres_email AS VARCHAR(100) CHECK (VALUE LIKE '%_@_%');
CREATE TABLE klienci (email adres_email NOT NULL);
CREATE TABLE dostawcy (email adres_email);`, `for (String table : List.of("klienci", "dostawcy")) {
    for (String email : List.of("ala@x.pl", "ala.x.pl", "@")) System.out.println(table + ", " + email + ": " + db.attempt("INSERT INTO " + table + " VALUES ('" + email + "')"));
}
// tylko ala@x.pl przechodzi
// Nie próbuj sprawdzić w ten sposób, czy adres istnieje. Do tego służy wiadomość z linkiem.`) },
    24: { prompt: 'Rabat jest procentowy (1–100) albo kwotowy (więcej niż 0). Zapisz jedną regułę zależną od rodzaju.', hint: 'CHECK ((rodzaj = \'procent\' AND wartosc BETWEEN 1 AND 100) OR (rodzaj = \'kwota\' AND wartosc > 0)).', solution: P(`CREATE TABLE rabaty (rodzaj VARCHAR(10) NOT NULL, wartosc INT NOT NULL,
    CHECK ((rodzaj = 'procent' AND wartosc BETWEEN 1 AND 100) OR (rodzaj = 'kwota' AND wartosc > 0)));`, `for (String values : List.of("('procent', 20)", "('procent', 150)", "('kwota', 150)", "('kwota', -5)", "('gratis', 1)")) System.out.println(values + " " + db.attempt("INSERT INTO rabaty VALUES " + values));
// przyjęte, odrzucone, przyjęte, odrzucone, odrzucone`) },
    25: { prompt: 'Importuj 6 wierszy, z których część łamie reguły. Dobre zapisz, złe odłóż do osobnej tabeli z powodem.', hint: 'Każdy wiersz osobnym INSERT. Kod błędu zapisz w tabeli odrzuconych.', solution: P(`CREATE TABLE klienci (email VARCHAR(20) NOT NULL UNIQUE, wiek INT CHECK (wiek BETWEEN 0 AND 130));
CREATE TABLE odrzucone (linia INT, tresc VARCHAR(100), kod CHAR(5));`, `List<String> lines = List.of("ala@x.pl;30", "olek@x.pl;200", "ala@x.pl;31", "ewa@x.pl;", ";20", "jan@x.pl;40");
try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO klienci VALUES (?, ?)");
     PreparedStatement reject = db.connection.prepareStatement("INSERT INTO odrzucone VALUES (?, ?, ?)")) {
    for (int i = 0; i < lines.size(); i++) {
        String[] cells = lines.get(i).split(";", -1);
        insert.setString(1, cells[0].isBlank() ? null : cells[0]);
        insert.setObject(2, cells[1].isBlank() ? null : Integer.valueOf(cells[1]));
        try {
            insert.executeUpdate();
        } catch (SQLException e) {
            reject.setInt(1, i + 1);
            reject.setString(2, lines.get(i));
            reject.setString(3, e.getSQLState());
            reject.executeUpdate();
        }
    }
}
db.show("SELECT email, wiek FROM klienci ORDER BY email");      // ala 30, ewa null, jan 40
db.show("SELECT linia, tresc, kod FROM odrzucone ORDER BY linia"); // 2: 23513, 3: 23505, 5: 23502`) },
    26: { prompt: 'Zakup bez zmiany stanu magazynu? Zrób sprzedaż, w której sztuk nie zejdzie poniżej zera, a pozycja zawsze wskazuje istniejący produkt.', hint: 'CHECK (sztuk >= 0), klucz obcy i jedna transakcja.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, sztuk INT NOT NULL, CONSTRAINT ck_produkty_sztuk CHECK (sztuk >= 0));
CREATE TABLE sprzedaz (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, produkt_id INT NOT NULL, ile INT NOT NULL CHECK (ile > 0), CONSTRAINT fk_sprzedaz_produkt FOREIGN KEY (produkt_id) REFERENCES produkty (id));
INSERT INTO produkty VALUES (1, 3);`, `System.out.println("2 sztuki: " + sell(db, 1, 2));        // sprzedane
System.out.println("jeszcze 2: " + sell(db, 1, 2));       // za mało sztuk
System.out.println("produkt 9: " + sell(db, 9, 1));       // nie ma takiego produktu
System.out.println("minus 5: " + sell(db, 1, -5));        // zła liczba
db.show("SELECT (SELECT sztuk FROM produkty WHERE id = 1) AS zostalo, (SELECT SUM(ile) FROM sprzedaz) AS sprzedano"); // 1 | 2`, `static String sell(Db db, int product, int count) throws SQLException {
    db.connection.setAutoCommit(false);
    try (Statement statement = db.connection.createStatement()) {
        statement.executeUpdate("INSERT INTO sprzedaz (produkt_id, ile) VALUES (" + product + ", " + count + ")");
        statement.executeUpdate("UPDATE produkty SET sztuk = sztuk - " + count + " WHERE id = " + product);
        db.connection.commit();
        return "sprzedane";
    } catch (SQLException e) {
        db.connection.rollback();
        String details = e.getMessage().toUpperCase(Locale.ROOT);
        if (details.contains("CK_PRODUKTY_SZTUK")) return "za mało sztuk";
        if (details.contains("FK_SPRZEDAZ_PRODUKT")) return "nie ma takiego produktu";
        return "zła liczba";
    }
}

`) },
    27: { prompt: 'Zapisz test reguł tabeli: lista zapisów z oczekiwanym wynikiem. Test ma wskazać regułę, której ktoś zapomniał.', hint: 'Mapa: zapis i oczekiwany kod. Porównaj z db.attempt().', solution: P('CREATE TABLE osoby (email VARCHAR(20) NOT NULL, wiek INT CHECK (wiek >= 0));', `Map<String, String> expected = new LinkedHashMap<>();
expected.put("INSERT INTO osoby VALUES ('a@x.pl', 20)", "przyjęte");
expected.put("INSERT INTO osoby VALUES (NULL, 20)", "odrzucone, kod 23502");
expected.put("INSERT INTO osoby VALUES ('b@x.pl', -1)", "odrzucone, kod 23513");
expected.put("INSERT INTO osoby VALUES ('a@x.pl', 30)", "odrzucone, kod 23505"); // brakuje UNIQUE
int failed = 0;
for (var test : expected.entrySet()) {
    String result = db.attempt(test.getKey());
    if (!result.equals(test.getValue())) {
        failed++;
        System.out.println(test.getKey() + ": miało być [" + test.getValue() + "], jest [" + result + "]");
    }
}
System.out.println("nieudane testy: " + failed); // 1`) },
    28: { prompt: 'Zaprojektuj reguły dla wypożyczalni rowerów: jeden rower naraz u jednej osoby, zwrot po wypożyczeniu, opłata nieujemna. Sprawdź pięć prób.', hint: 'Dla otwartego wypożyczenia zwrot jest pusty. Użyj kolumny liczonej, która ma numer roweru tylko wtedy.', solution: P(`CREATE TABLE wypozyczenia (id INT PRIMARY KEY, rower INT NOT NULL, osoba VARCHAR(20) NOT NULL, od TIMESTAMP NOT NULL, zwrot TIMESTAMP, oplata INT NOT NULL DEFAULT 0,
    rower_w_drodze INT GENERATED ALWAYS AS (CASE WHEN zwrot IS NULL THEN rower END),
    CONSTRAINT uq_rower_w_drodze UNIQUE (rower_w_drodze),
    CONSTRAINT ck_zwrot CHECK (zwrot > od),
    CONSTRAINT ck_oplata CHECK (oplata >= 0));`, `String start = "INSERT INTO wypozyczenia (id, rower, osoba, od) VALUES ";
System.out.println("Ala bierze 7: " + db.attempt(start + "(1, 7, 'Ala', '2026-05-04 10:00:00')"));       // przyjęte
System.out.println("Olek bierze 7: " + db.attempt(start + "(2, 7, 'Olek', '2026-05-04 11:00:00')"));     // odrzucone, kod 23505
System.out.println("zwrot przed: " + db.attempt("UPDATE wypozyczenia SET zwrot = '2026-05-04 09:00:00' WHERE id = 1"));             // odrzucone, kod 23513
System.out.println("zwrot: " + db.attempt("UPDATE wypozyczenia SET zwrot = '2026-05-04 12:00:00', oplata = 20 WHERE id = 1"));     // przyjęte
System.out.println("teraz Olek: " + db.attempt(start + "(2, 7, 'Olek', '2026-05-04 12:30:00')"));        // przyjęte`) },
    29: { prompt: 'Osoba ma ulubione zdjęcie, a zdjęcie należy do osoby. Zapisz oba wiersze, choć każdy wskazuje na drugi.', hint: 'Najpierw osoba z pustym ulubionym, potem zdjęcie, na końcu UPDATE. W PostgreSQL pomoże też DEFERRABLE.', solution: P(`CREATE TABLE osoby (id INT PRIMARY KEY, ulubione_id INT);
CREATE TABLE zdjecia (id INT PRIMARY KEY, osoba_id INT NOT NULL REFERENCES osoby (id));
ALTER TABLE osoby ADD CONSTRAINT fk_osoby_ulubione FOREIGN KEY (ulubione_id) REFERENCES zdjecia (id) ON DELETE SET NULL;`, `System.out.println("od razu z ulubionym: " + db.attempt("INSERT INTO osoby VALUES (1, 5)")); // odrzucone, zdjęcia jeszcze nie ma
db.connection.setAutoCommit(false);
db.run("INSERT INTO osoby VALUES (1, NULL)");
db.run("INSERT INTO zdjecia VALUES (5, 1)");
db.run("UPDATE osoby SET ulubione_id = 5 WHERE id = 1");
db.connection.commit();
db.show("SELECT id, ulubione_id FROM osoby"); // 1 5
db.run("DELETE FROM zdjecia WHERE id = 5");
db.connection.commit();
db.show("SELECT id, ulubione_id FROM osoby"); // 1 null, osoba została`) },
    30: { prompt: 'Zrób mały bank: klienci, konta, operacje. Dobierz komplet reguł z nazwami i napisz wpłatę, wypłatę i przelew z ludzkimi komunikatami.', hint: 'Nazwa reguły prowadzi do komunikatu. Kwota zawsze dodatnia, stan nigdy ujemny, dwa różne konta.', solution: P(`CREATE TABLE konta (numer INT PRIMARY KEY, osoba VARCHAR(20) NOT NULL, stan INT NOT NULL DEFAULT 0, CONSTRAINT ck_stan CHECK (stan >= 0));
CREATE TABLE przelewy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, z_konta INT NOT NULL, na_konto INT NOT NULL, kwota INT NOT NULL,
    CONSTRAINT fk_z_konta FOREIGN KEY (z_konta) REFERENCES konta (numer),
    CONSTRAINT fk_na_konto FOREIGN KEY (na_konto) REFERENCES konta (numer),
    CONSTRAINT ck_kwota CHECK (kwota > 0),
    CONSTRAINT ck_rozne_konta CHECK (z_konta <> na_konto));
INSERT INTO konta VALUES (1, 'Ala', 100), (2, 'Olek', 0);`, `int[][] transfers = {{1, 2, 60}, {1, 2, 60}, {1, 1, 10}, {1, 9, 10}, {1, 2, -5}};
for (int[] t : transfers) System.out.println(t[0] + " na " + t[1] + ", " + t[2] + " zł: " + transfer(db, t[0], t[1], t[2]));
db.show("SELECT osoba, stan FROM konta ORDER BY numer");   // Ala 40, Olek 60
db.show("SELECT COUNT(*) AS przelewow FROM przelewy");      // 1, nieudane nie zostawiły śladu`, `static final Map<String, String> MESSAGES = Map.of("CK_STAN", "za mało pieniędzy", "CK_KWOTA", "kwota musi być większa od zera",
        "CK_ROZNE_KONTA", "to jest to samo konto", "FK_NA_KONTO", "nie ma takiego konta");

static String transfer(Db db, int from, int to, int amount) throws SQLException {
    db.connection.setAutoCommit(false);
    try (Statement statement = db.connection.createStatement()) {
        statement.executeUpdate("INSERT INTO przelewy (z_konta, na_konto, kwota) VALUES (" + from + ", " + to + ", " + amount + ")");
        statement.executeUpdate("UPDATE konta SET stan = stan - " + amount + " WHERE numer = " + from);
        statement.executeUpdate("UPDATE konta SET stan = stan + " + amount + " WHERE numer = " + to);
        db.connection.commit();
        return "wykonany";
    } catch (SQLException e) {
        db.connection.rollback();
        String details = e.getMessage().toUpperCase(Locale.ROOT);
        return MESSAGES.entrySet().stream().filter(m -> details.contains(m.getKey())).map(Map.Entry::getValue).findFirst().orElse("błąd zapisu");
    }
}

`) },
  },
  quiz: {
    1: Q('A', 'Która reguła daje naraz „musi być” i „nie może się powtórzyć”?', ['PRIMARY KEY', 'UNIQUE', 'CHECK', 'DEFAULT razem z FOREIGN KEY'], 'UNIQUE pilnuje tylko powtórek i przepuszcza brak wartości.'),
    2: Q('C', 'Czy kolumna z UNIQUE przyjmie NULL?', ['Nigdy', 'Tak, ale zamieni go na 0', 'Tak, chyba że dodasz NOT NULL', 'Tak, lecz wyłącznie w pustej tabeli'], 'W PostgreSQL i H2 nawet wiele razy, bo dwa braki nie są sobie równe.'),
    3: Q('C', 'Co robi CHECK (cena > 0)?', ['Zmienia ujemną na dodatnią', 'Ukrywa ujemne', 'Odrzuca zapis z ceną 0 lub mniejszą', 'Wypisuje ostrzeżenie i zapisuje wiersz'], 'Działa przy INSERT i przy UPDATE. Niczego sam nie poprawia, tylko odmawia.'),
    4: Q('C', 'Kiedy zadziała DEFAULT?', ['Przy każdym odczycie', 'Gdy wpiszesz NULL', 'Gdy nie podasz tej kolumny w INSERT', 'Gdy podana wartość jest nieprawidłowa'], 'NULL wpisany wprost to też podana wartość.'),
    5: Q('D', 'Czego pilnuje FOREIGN KEY?', ['Długości tekstu', 'Kolejności', 'Hasła', 'Czy wskazany wiersz istnieje'], 'Nie zapiszesz zamówienia klienta numer 99, jeśli takiego klienta nie ma.'),
    6: Q('C', 'ON DELETE CASCADE: usuwasz klienta. Co z jego wierszami w drugiej tabeli?', ['Zostają', 'Dostają NULL', 'Też znikają', 'Przechodzą do następnego klienta'], 'Bez pytania i bez ostrzeżenia, dlatego ostrożnie z ważnymi danymi.'),
    7: Q('D', 'ON DELETE SET NULL: usuwasz opiekuna. Co z jego zadaniami?', ['Znikają', 'Nic, usuwanie jest zabronione', 'Dostają opiekuna 0', 'Zostają bez opiekuna'], 'Dobre dla rzeczy, które mają sens same.'),
    8: Q('D', 'Czego wymaga ON DELETE SET NULL?', ['Indeksu', 'Pustej tabeli', 'Klucza z dwóch kolumn', 'By kolumna przyjmowała NULL'], 'Z NOT NULL reguły sobie przeczą i usuwanie się nie uda.'),
    9: Q('D', 'Zapis łamie regułę. Co zrobi baza?', ['Poprawi dane', 'Zapisze i ostrzeże', 'Zapisze tylko dobre kolumny', 'Odrzuci całe polecenie z błędem'], 'W Javie dostaniesz SQLException z kodem zaczynającym się od 23.'),
    10: Q('D', 'Czym UNIQUE różni się od PRIMARY KEY?', ['Niczym', 'UNIQUE jest szybsze', 'UNIQUE działa na liczbach', 'UNIQUE może być wiele i dopuszcza NULL'], 'Klucz główny jest jeden i nigdy nie jest pusty.'),
    11: S('B', 'Ile wierszy zostanie w tabeli?', ['3', '0', '2', '1'], 'Jedno polecenie to wszystko albo nic. Jeden zły wiersz cofa pozostałe dwa.', 'CREATE TABLE oceny (ocena INT CHECK (ocena <= 6));\nINSERT INTO oceny VALUES (5), (4), (9);   -- odrzucone\nSELECT COUNT(*) FROM oceny', [], { przed: 'CREATE TABLE oceny (ocena INT CHECK (ocena <= 6));', kod: 'SELECT COUNT(*) FROM oceny' }),
    12: B('D', 'Co się stanie?', ['Oba wejdą', 'Drugi zastąpi pierwszy', 'Zostanie jeden bez błędu', 'Błąd, ta para już jest'], 'Powtórzyła się cała para: uczeń i sprawdzian.', "CREATE TABLE oceny (uczen VARCHAR(20), sprawdzian INT, UNIQUE (uczen, sprawdzian));\nINSERT INTO oceny VALUES ('Ala', 1);\nINSERT INTO oceny VALUES ('Ala', 1)"),
    13: S('B', 'Ile wierszy będzie w tabeli?', ['1', '3', '2', 'Błąd przy drugim'], 'Powtarzają się pojedyncze wartości, ale żadna para. Wszystkie trzy wejdą.', "CREATE TABLE oceny (uczen VARCHAR(20), sprawdzian INT, UNIQUE (uczen, sprawdzian));\nINSERT INTO oceny VALUES ('Ala', 1);\nINSERT INTO oceny VALUES ('Ala', 2);\nINSERT INTO oceny VALUES ('Olek', 1);\nSELECT COUNT(*) FROM oceny"),
    14: B('D', 'Co się stanie?', ['Zamieni daty miejscami', 'Zapisze jeden dzień', 'Zapisze bez zmian', 'Błąd, koniec jest przed początkiem'], 'CHECK może porównać dwie kolumny tego samego wiersza.', "CREATE TABLE urlopy (od DATE, koniec DATE, CHECK (od < koniec));\nINSERT INTO urlopy VALUES ('2026-05-10', '2026-05-01')"),
    15: S('D', 'Co zwróci zapytanie?', ['3', '99', 'NULL', '20'], 'Kolumna liczona zmienia się razem z danymi: 5 razy 4.', 'CREATE TABLE poz (cena INT, sztuk INT,\n    wartosc INT GENERATED ALWAYS AS (cena * sztuk));\nINSERT INTO poz (cena, sztuk) VALUES (5, 3);\nUPDATE poz SET sztuk = 4;\nSELECT wartosc FROM poz'),
    16: S('D', 'Co zwróci zapytanie?', ['NULL', 'Błąd', 'oplacone', 'nowe'], 'Nie podano stanu, więc baza wpisała wartość domyślną.', "CREATE TABLE zam (id INT, stan VARCHAR(20) DEFAULT 'nowe');\nINSERT INTO zam (id) VALUES (1);\nSELECT stan FROM zam"),
    17: S('A', 'Ile zadań zostanie?', ['0', '2', '1', 'Błąd przy usuwaniu'], 'CASCADE usuwa także wiersze zależne, więc oba zadania zniknęły z projektem.', 'CREATE TABLE projekty (id INT PRIMARY KEY);\nCREATE TABLE zadania (projekt_id INT REFERENCES projekty ON DELETE CASCADE);\nINSERT INTO projekty VALUES (1);\nINSERT INTO zadania VALUES (1), (1);\nDELETE FROM projekty WHERE id = 1;\nSELECT COUNT(*) FROM zadania'),
    18: S('B', 'Co zwróci zapytanie?', ['1', 'NULL', 'Nic', '0'], 'Zadanie zostało, ale nie wskazuje już żadnego projektu.', 'CREATE TABLE projekty (id INT PRIMARY KEY);\nCREATE TABLE zadania (projekt_id INT REFERENCES projekty ON DELETE SET NULL);\nINSERT INTO projekty VALUES (1);\nINSERT INTO zadania VALUES (1);\nDELETE FROM projekty WHERE id = 1;\nSELECT projekt_id FROM zadania'),
    19: B('A', 'Klucz obcy bez żadnych dopisków. Co się stanie?', ['Błąd, zadanie wskazuje na projekt', 'Zniknie projekt i zadanie', 'Zniknie sam projekt', 'Zadanie dostanie numer 0'], 'Domyślna odmowa jest bezpieczna: najpierw zdecyduj, co z zadaniami.', 'CREATE TABLE projekty (id INT PRIMARY KEY);\nCREATE TABLE zadania (projekt_id INT REFERENCES projekty);\nINSERT INTO projekty VALUES (1);\nINSERT INTO zadania VALUES (1);\nDELETE FROM projekty WHERE id = 1'),
    20: S('C', 'Ile kont powstanie?', ['1', '0', '2', 'Błąd przy drugim'], '„Ala” i „ala” to dla bazy dwa teksty. Dodaj CHECK (login = LOWER(login)).', "CREATE TABLE konta (login VARCHAR(20) UNIQUE);\nINSERT INTO konta VALUES ('Ala');\nINSERT INTO konta VALUES ('ala');\nSELECT COUNT(*) FROM konta"),
    21: B('D', 'W tabeli jest już cena -5. Co się stanie?', ['Reguła powstanie, -5 zostanie', 'Cena zmieni się na 0', 'Zły wiersz zniknie', 'Błąd, stare dane łamią regułę'], 'Najpierw znajdź złe wiersze: WHERE NOT (cena > 0).', 'CREATE TABLE prod (cena INT);\nINSERT INTO prod VALUES (-5);\nALTER TABLE prod ADD CONSTRAINT ck_cena CHECK (cena > 0)'),
    22: B('A', 'Jest 5 sztuk, sprzedajesz 7. Co się stanie?', ['Błąd, stan nie może być ujemny', 'Zostanie -2', 'Zostanie 0', 'Sprzeda się tylko 5 sztuk'], 'CHECK chroni także przy UPDATE. Złap kod 23513 i pokaż „za mało sztuk”.', 'CREATE TABLE prod (sztuk INT CHECK (sztuk >= 0));\nINSERT INTO prod VALUES (5);\nUPDATE prod SET sztuk = sztuk - 7'),
    23: B('D', 'Co się stanie?', ['Zapisze 99', 'Zapisze 15', 'Zapisze oba', 'Błąd, tej kolumny nie wolno wpisywać'], 'GENERATED ALWAYS znaczy: wartość zawsze liczy baza.', 'CREATE TABLE poz (cena INT, sztuk INT,\n    wartosc INT GENERATED ALWAYS AS (cena * sztuk));\nINSERT INTO poz VALUES (5, 3, 99)'),
    24: B('A', 'Co się stanie?', ['Błąd, „drogi” nie ma na liście', 'Zapisze „drogi”', 'Zapisze „nowy”', 'Zapisze pustą wartość'], 'CHECK z IN dopuszcza tylko podane słowa, z dokładną wielkością liter.', "CREATE TABLE stany (stan VARCHAR(10) CHECK (stan IN ('nowy', 'stary')));\nINSERT INTO stany VALUES ('drogi')"),
    25: S('B', 'Co zwróci zapytanie?', ['5', '17', '20', 'Błąd'], 'Reguła zniknęła, więc 17 przeszło. DROP CONSTRAINT nie rusza danych.', 'CREATE TABLE os (wiek INT, CONSTRAINT ck_wiek CHECK (wiek >= 18));\nINSERT INTO os VALUES (20);\nALTER TABLE os DROP CONSTRAINT ck_wiek;\nUPDATE os SET wiek = 17;\nSELECT wiek FROM os'),
    26: Q('C', 'Po co nadawać regule nazwę ck_klienci_wiek?', ['Bez niej nie działa', 'Dla szybkości', 'Widać ją w błędzie i łatwo ją usunąć', 'Żeby schować regułę przed użytkownikiem'], 'Bezimienna dostaje coś w rodzaju CONSTRAINT_4, inne na każdej bazie.'),
    27: Q('C', 'Formularz już sprawdza wiek. Czy reguła w bazie jest zbędna?', ['Tak', 'Tak, gdy formularz jest ładny', 'Nie, dane wchodzą też innymi drogami', 'Tak, bo baza sprawdza to wolniej'], 'Import, skrypt, drugi program, ręczna poprawka. Baza widzi je wszystkie.'),
    28: Q('B', 'A czy sama reguła w bazie wystarczy, bez formularza?', ['Tak', 'Działa, ale użytkownik dowie się o błędzie późno', 'Nie, baza jej nie sprawdzi', 'Tak, bo komunikaty bazy są przyjazne'], 'Formularz pomaga człowiekowi, baza chroni dane.'),
    29: Q('A', 'Dwie osoby jednocześnie rejestrują login „ala”. Co je rozdzieli?', ['UNIQUE w bazie', 'SELECT przed INSERT', 'Dłuższy formularz', 'Sprawdzenie loginu w przeglądarce'], 'Obie mogły zobaczyć „wolny”. Dopiero zapis rozstrzyga.'),
    30: Q('A', 'Czego CHECK nie sprawdzi?', ['Czy w tabeli jest najwyżej 10 wierszy', 'Czy cena > 0', 'Czy od < koniec', 'Czy stan jest na liście pięciu słów'], 'CHECK widzi jeden wiersz. Do zliczania potrzebny jest inny układ albo kod w transakcji.'),
    31: Q('D', 'Jak zapisać w bazie „najwyżej 3 zdjęcia na produkt”?', ['CHECK (COUNT(*) <= 3)', 'UNIQUE (produkt_id)', 'DEFAULT 3', 'Kolumna pozycja 1–3 z UNIQUE (produkt_id, pozycja)'], 'Sprytny układ zamienia zliczanie w dwie proste reguły.'),
    32: Q('B', 'CHECK (termin > CURRENT_DATE). Jaki jest problem?', ['Żaden', 'Jutro ten sam wiersz może łamać regułę', 'Data nie da się porównać', 'Reguła będzie działała tylko w nocy'], 'Zmiana opisu starego zadania nagle się nie uda. „Dziś” sprawdzaj w Javie.'),
    33: Q('D', 'UNIQUE (imie, nazwisko) w tabeli klientów. Co się stanie?', ['Nic złego, tak się robi', 'Szukanie po nazwisku zwolni', 'Baza połączy oba konta w jedno', 'Druga Anna Nowak nie założy konta'], 'Imię i nazwisko nie są niepowtarzalne. E-mail albo numer klienta już tak.'),
    34: Q('D', 'E-mail UNIQUE, a usunięte konta tylko oznaczasz. Problem?', ['Brak', 'Usunięte znikną', 'Rosną koszty', 'Ta osoba nie założy konta od nowa'], 'Pomoże indeks częściowy: unikalny tylko dla nieusuniętych.'),
    35: Q('B', 'Pozycje koszyka po usunięciu koszyka. Jaka reguła?', ['Odmowa', 'CASCADE', 'SET NULL', 'SET DEFAULT z numerem pustego koszyka'], 'Pozycja bez koszyka nie ma sensu, jest jego częścią.'),
    36: Q('A', 'Faktury klienta, który usuwa konto. Jaka reguła?', ['Odmowa, a w kliencie zaciera się dane osobowe', 'CASCADE, żeby po kliencie nie został żaden ślad', 'SET NULL bez zastanowienia', 'Osobna baza dla każdego klienta'], 'Faktury trzeba przechowywać przez lata. CASCADE skasowałoby je w sekundę.'),
    37: Q('B', 'Zadanie po odejściu pracownika. Jaka reguła?', ['CASCADE', 'SET NULL', 'Odmowa', 'Zadania zawsze usuwa się ręcznie'], 'Zadanie wciąż trzeba zrobić, tylko brakuje mu opiekuna.'),
    38: Q('B', 'Usunięcie jednego wiersza skasowało 40 000 innych. Co było ustawione?', ['SET NULL', 'CASCADE na kilku poziomach', 'UNIQUE', 'DEFAULT na kluczu obcym'], 'Przed DELETE policz SELECT-em, co pójdzie razem z wierszem.'),
    39: Q('B', 'Klient dostał na ekranie: „violates unique constraint uq_konta_email”. Co poprawisz?', ['Nazwę reguły', 'Złapię błąd i pokażę „E-mail jest już zajęty”', 'Usunę regułę', 'Przetłumaczę nazwę tabeli na polski'], 'Nazwy tabel to też wskazówka dla włamywacza. Zostaw je w logach.'),
    40: Q('B', 'Dwa CHECK-i dają ten sam kod 23513. Jak je rozróżnić?', ['Nie da się', 'Po nazwie reguły w błędzie', 'Po długości komunikatu', 'Po czasie wykonania zapytania'], 'W PostgreSQL nazwę da się też pobrać z PSQLException, bez szukania w tekście.'),
    41: Q('D', 'Rejestracja: „ten e-mail ma już konto”. Co to mówi obcej osobie?', ['Nic', 'Hasło', 'Adres domu', 'Że ta osoba ma u nas konto'], 'Wrażliwe serwisy piszą „wysłaliśmy wiadomość”, a szczegóły są w e-mailu.'),
    42: Q('B', 'Który wyjątek Springa odpowiada złamanej regule?', ['NullPointerException', 'DataIntegrityViolationException', 'IOException', 'IllegalStateException z kodem 404'], 'Spring tłumaczy kody różnych baz na wspólne wyjątki.'),
    43: Q('B', '@Column(nullable = false) w encji. Kiedy działa jak reguła bazy?', ['Zawsze', 'Gdy trafi do schematu: z Hibernate lub migracji', 'Nigdy', 'Gdy kolumna jest typu String'], 'Jeśli tabelę tworzy Flyway, NOT NULL musi być w skrypcie.'),
    44: Q('C', '@NotBlank na polu imie. Czego nie zrobi?', ['Nie sprawdzi formularza', 'Nie sprawdzi spacji', 'Nie zatrzyma INSERT-a wpisanego w DBeaver', 'Nie zwróci komunikatu użytkownikowi'], 'Adnotacja działa w Twoim programie, a nie w bazie.'),
    45: Q('B', 'PostgreSQL: ADD CONSTRAINT … NOT VALID. Po co?', ['Żeby reguła nie działała', 'Pilnuje nowych wierszy, a stare sprawdzisz później', 'Żeby usunąć stare', 'Żeby wyłączyć wszystkie inne reguły'], 'Na dużej tabeli unikasz długiej blokady. Potem: VALIDATE CONSTRAINT.'),
    46: Q('C', 'Nowa reguła i wdrożenie. Co najpierw?', ['Reguła, potem poprawa danych, a na końcu nowa wersja kodu', 'Usunięcie danych', 'Kod, który już nie zapisuje złych, potem czyszczenie i reguła', 'Wszystko naraz w piątek po południu'], 'Inaczej stara wersja programu zacznie dostawać błędy przy zapisie.'),
    47: Q('B', 'Dwa wiersze wskazują na siebie nawzajem. Jak je zapisać?', ['Nie da się', 'Pierwszy z NULL, drugi, a potem UPDATE pierwszego', 'Jednym INSERT', 'Wyłączyć bazę na czas zapisu'], 'PostgreSQL umie też odłożyć sprawdzenie do COMMIT: DEFERRABLE INITIALLY DEFERRED.'),
    48: Q('A', 'Zamiana kolejności dwóch zdjęć przy UNIQUE (produkt, pozycja). Co może się stać?', ['Chwilowe powtórzenie da błąd', 'Nic', 'Zdjęcia znikną', 'Baza sama ustawi nową kolejność'], 'Pomaga pozycja tymczasowa, np. -1, albo reguła odkładana do COMMIT.'),
    49: Q('C', 'Czy UNIQUE przyspiesza wyszukiwanie po tej kolumnie?', ['Nie', 'Tylko w nocy', 'Tak, bo tworzy indeks', 'Tylko gdy kolumna jest liczbą'], 'Drugi, ręcznie dodany indeks na tym samym jest zbędny.'),
    50: Q('D', 'Ile kosztuje CHECK przy zapisie?', ['Sekundę', 'Tyle, co dysk', 'Tyle, co cały SELECT', 'Bardzo mało'], 'To jedno porównanie. Klucz obcy i UNIQUE muszą zajrzeć do indeksu, więc kosztują więcej.'),
    51: Q('B', 'Import 50 mln wierszy trwa długo przez klucze i UNIQUE. Co robią doświadczeni?', ['Rezygnują z reguł', 'Usuwają je na czas importu i zakładają po nim', 'Importują po jednym', 'Kupują nową klawiaturę'], 'Założenie reguły na końcu sprawdzi wszystko naraz i wykryje błędy.'),
    52: Q('C', 'MySQL 5.7 i CHECK. Na co uważać?', ['Na nic', 'Działa podwójnie', 'Starsza wersja przyjmuje zapis i go ignoruje', 'CHECK usuwa tam złe wiersze'], 'Działa od wersji 8.0.16. Zawsze przetestuj regułę złym wierszem.'),
    53: Q('A', 'SQLite i klucze obce. O czym się zapomina?', ['Trzeba włączyć PRAGMA foreign_keys = ON', 'Nie ma ich wcale', 'Są tylko dla tekstu', 'Działają wyłącznie w telefonach'], 'Domyślnie są zapisane w schemacie, ale nikt ich nie sprawdza.'),
    54: Q('D', 'Po czym poznasz, że reguła naprawdę działa?', ['Po nazwie', 'Po braku błędów', 'Po dokumentacji', 'Po teście ze złym wierszem'], 'Dopiero odrzucony zapis to dowód. Reguła mogła trafić na inną kolumnę.'),
    55: Q('B', 'Test na H2 przechodzi, a na PostgreSQL reguła zgłasza inny kod. Co zrobisz?', ['Usunę regułę', 'Przetestuję na PostgreSQL, np. Testcontainers', 'Wyłączę test', 'Zmienię produkcyjną bazę na H2'], 'Brak wskazanego wiersza: H2 daje 23506, a PostgreSQL 23503.'),
    56: Q('D', 'CREATE DOMAIN. Co daje?', ['Adres strony', 'Nową bazę', 'Szybszy dysk', 'Własny typ z regułą do wielu tabel'], 'Jedna definicja e-maila zamiast trzech takich samych CHECK.'),
    57: Q('A', 'Czy sprawdzać e-mail bardzo długim wyrażeniem w CHECK?', ['Nie, wystarczy prosty warunek i wiadomość z linkiem', 'Tak, im dłuższe, tym lepiej, bo wykryje każdą literówkę', 'Tak, z listą wszystkich domen', 'Tak, bo baza sprawdzi istnienie skrzynki'], 'Zbyt ostre wyrażenie odrzuci prawdziwe adresy.'),
    58: Q('C', 'Kiedy trigger zamiast CHECK?', ['Zawsze', 'Nigdy', 'Gdy trzeba porównać starą i nową wartość', 'Gdy tabela ma mniej niż trzy kolumny'], 'Triggery działają w ukryciu, więc trudniej znaleźć przyczynę problemu. Używaj rzadko.'),
    59: Q('A', 'Stan „wysłane” wymaga numeru paczki. Jak to zapisać?', ["CHECK ((stan = 'wyslane') = (paczka IS NOT NULL))", 'NOT NULL na paczce', 'UNIQUE na paczce', "DEFAULT 'brak' na paczce"], 'Samo NOT NULL zablokowałoby nowe zamówienia, które paczki jeszcze nie mają.'),
    60: Q('A', 'Stan ma iść tylko do przodu. Jak to zrobić bez triggera?', ["UPDATE … WHERE id = ? AND stan = 'nowe'", 'CHECK (stan > stary)', 'UNIQUE (stan)', 'SELECT i nadzieja, że nikt nie zmieni'], 'Zero zmienionych wierszy znaczy: ktoś był szybszy albo stan się nie zgadza.'),
    61: Q('B', 'W tabeli jest CHECK (waga > 0), a dostajesz wiersz z pustą wagą. Co go zatrzyma?', ['CHECK', 'NOT NULL', 'DEFAULT 0', 'Klucz główny'], 'CHECK odrzuca tylko pewne „nie”. DEFAULT 0 dopiero złamałby regułę.'),
    62: Q('C', 'Reguła biznesowa zmienia się co miesiąc (np. maksymalny rabat). Gdzie ją trzymać?', ['W CHECK', 'W nazwie kolumny', 'W kodzie albo w tabeli ustawień', 'W komentarzu na końcu skryptu'], 'Baza niech pilnuje tego, co stałe: rabat od 0 do 100.'),
    63: Q('B', 'Sprawdzenie „czy klient ma mniej niż 5 wypożyczeń”. Co jest potrzebne?', ['Sam CHECK', 'Transakcja z blokadą wiersza klienta', 'UNIQUE', 'Większa liczba kolumn w tabeli'], 'Bez blokady dwie prośby naraz zobaczą po 4 i zrobi się 6.'),
    64: Q('C', 'W logach masz „CONSTRAINT_4”. Jak szybko ustalić, co to?', ['Zgadnąć', 'Zrestartować bazę', 'Zapytać information_schema.table_constraints', 'Policzyć czwartą kolumnę od lewej'], 'A potem nadać jej nazwę, by następnym razem nie szukać.'),
    65: Q('A', 'Co jest dobrym przykładem reguły w bazie?', ['sztuk >= 0', 'hasło zawiera wielką literę', 'użytkownik zaakceptował plakat', 'promocja działa tylko w piątki'], 'To prawda zawsze i dla każdego programu. Hasła i tak nie ma w bazie, jest tylko skrót.'),
    66: Q('B', 'Kolega proponuje usunąć klucze obce „bo przeszkadzają w testach”. Co odpowiesz?', ['Zgoda', 'Testy mogą dodawać dane we właściwej kolejności', 'Usuńmy testy', 'Usuńmy tylko te na produkcji'], 'Klucz obcy mówi właśnie, że dane testowe są niepełne.'),
    67: Q('C', 'Kody błędów PostgreSQL zaczynające się od 23 to…', ['brak połączenia', 'zła składnia', 'złamana reguła danych', 'brak uprawnień do tabeli'], '08 to połączenie, 42 to składnia i nazwy.'),
    68: Q('D', 'Po błędzie 23505 w PostgreSQL w środku transakcji. Co dalej?', ['Można działać dalej', 'Sama się powtórzy', 'Baza się wyłączy', 'Trzeba zrobić ROLLBACK, bo reszta poleceń się nie uda'], 'Komunikat: current transaction is aborted. Pomaga też SAVEPOINT.'),
    69: Q('A', 'Zapis bez błędu przy powtórce w PostgreSQL?', ['INSERT … ON CONFLICT DO NOTHING', 'INSERT IGNORE NULL', 'INSERT … TRY', 'INSERT z pustym blokiem catch w SQL'], 'Zwraca 0 zmienionych wierszy. DO UPDATE pozwala od razu poprawić istniejący.'),
    70: Q('C', 'Czy usuwać regułę, bo „blokuje klienta na produkcji”?', ['Tak, od razu', 'Tak, na zawsze', 'Najpierw sprawdzić, które dane i dlaczego ją łamią', 'Tak, ale tylko dla tego jednego klienta'], 'Reguła często pokazuje prawdziwy błąd w programie.'),
    71: Q('A', 'Numer ucznia na liście ma być unikalny w klasie. Jak?', ['UNIQUE (klasa_id, numer)', 'UNIQUE (numer)', 'UNIQUE (klasa_id)', 'PRIMARY KEY (numer)'], 'Numer 1 jest w każdej klasie, ale w jednej klasie tylko raz.'),
    72: Q('C', 'Kolejność kolumn w UNIQUE (a, b) czy (b, a). Co zmienia?', ['Regułę', 'Nic', 'To, w których zapytaniach pomoże indeks', 'Liczbę wierszy, które można zapisać'], 'Reguła jest ta sama. Indeks (a, b) pomaga, gdy szukasz po a.'),
    73: Q('A', 'Klucz obcy wskazuje kolumnę email zamiast id. Czego wymaga?', ['UNIQUE na email', 'Niczego', 'CHECK z małpą', 'Tekstu krótszego niż 20 znaków'], 'Baza musi wiedzieć, na który jeden wiersz wskazujesz. A zmiana e-maila będzie kłopotem.'),
    74: Q('C', 'ON UPDATE CASCADE. Co robi?', ['Usuwa wiersze', 'Kopiuje tabelę', 'Zmienia klucze obce, gdy zmieni się klucz główny', 'Uruchamia każdy UPDATE dwa razy'], 'Przy sztucznym id prawie nigdy nie jest potrzebne, bo id się nie zmienia.'),
    75: Q('C', 'W której kolejności tworzyć tabele z kluczami obcymi?', ['Dowolnie', 'Alfabetycznie', 'Najpierw wskazywana, potem wskazująca', 'Od tej z największą liczbą kolumn'], 'Przy usuwaniu odwrotnie. Zamknięte koło rozwiążesz przez ALTER TABLE.'),
    76: Q('C', 'Tabela ma 12 reguł CHECK. Czy to za dużo?', ['Tak, limit to 5', 'Tak, bo zwolni SELECT', 'Nie, jeśli każda opisuje stałą prawdę', 'Nie, ale tylko gdy nie mają nazw'], 'SELECT ich nie sprawdza. Kosztują tylko zapis i to niewiele.'),
    77: Q('B', 'Klucz obcy na inną bazę, np. serwis klientów ma własną. Co zrobisz?', ['Zwykły REFERENCES z nazwą drugiej bazy', 'Zapiszę samo id i obsłużę brak w kodzie', 'Połączę wszystkie bazy', 'Skopiuję całą bazę klientów co minutę'], 'Bazy nie pilnują się nawzajem. To jeden z kosztów mikroserwisów.'),
    78: Q('A', 'Które dane testowe najlepiej sprawdzą reguły?', ['Na granicy: 17, 18, 0, -1, NULL', 'Tylko poprawne', 'Losowe', 'Skopiowane z produkcji razem z e-mailami'], 'Pomyłki siedzą na granicy, np. przy > zamiast >=.'),
    79: Q('A', 'CHECK (wiek > 18), a miało być „od 18 lat”. Kto ucierpi?', ['Osoby mające dokładnie 18', 'Osoby mające 17', 'Osoby mające 19', 'Wszyscy pełnoletni klienci sklepu'], 'Poprawnie: >= 18. Test z wartością graniczną pokazałby to od razu.'),
    80: Q('D', 'Czy CHECK może wywołać podzapytanie, np. do innej tabeli?', ['Tak, zawsze', 'Tak, w PostgreSQL', 'Tak, ale wolno', 'W PostgreSQL nie'], 'Do innej tabeli służy klucz obcy, trigger albo kod w transakcji.'),
    81: Q('D', 'EXCLUDE w PostgreSQL. Do czego się przydaje?', ['Do ukrywania kolumn', 'Do kopii', 'Do haseł', 'Do zakazu nachodzących na siebie rezerwacji'], 'UNIQUE porównuje tylko równość, a tu trzeba sprawdzić przedziały.'),
    82: Q('C', 'Jak wymusić najwyżej jeden aktywny projekt na osobę w PostgreSQL?', ['UNIQUE (osoba)', 'CHECK (aktywny)', 'UNIQUE INDEX (osoba) WHERE aktywny', 'DEFAULT FALSE na kolumnie aktywny'], 'Zwykłe UNIQUE zabroniłoby też drugiego zakończonego.'),
    83: Q('D', 'Zostawiasz w tabeli stan i date oplacono. Jak mogą sobie zaprzeczyć?', ['Nie mogą', 'Przez indeks', 'Przez sortowanie', 'stan = nowe, a oplacono wypełnione'], 'Zapisz tylko datę albo powiąż obie kolumny w CHECK.'),
    84: Q('B', 'W kodzie: catch (SQLException e) { return false; } przy rejestracji. Co jest źle?', ['Nic', 'Awaria bazy też powie „login zajęty”', 'Brakuje finally', 'Metoda powinna zwracać liczbę wierszy'], 'Sprawdzaj kod 23505, a resztę rzuć dalej.'),
    85: Q('C', 'Najkrótsza bezpieczna rejestracja to…', ['SELECT, potem INSERT', 'Sam SELECT', 'INSERT i obsługa 23505', 'INSERT w dwóch osobnych wątkach'], 'Jedno polecenie, jedna decyzja bazy. SELECT wcześniej może tylko dać szybszą podpowiedź.'),
    86: Q('B', 'Czy ograniczenia zastąpią testy programu?', ['Tak', 'Nie, pilnują danych, a nie działania', 'Tak, w małej firmie', 'Tak, gdy jest ich więcej niż dziesięć'], 'Reguła nie wykryje, że zapisujesz poprawną, ale nie tę cenę.'),
    87: Q('C', 'Gdzie zapisać nowe reguły, by miał je cały zespół?', ['Na czacie', 'W DBeaver u siebie', 'W pliku migracji, np. Flyway', 'W prywatnym notatniku administratora'], 'Każda baza, także testowa, dostanie dokładnie to samo.'),
    88: Q('A', 'Co oznacza RESTRICT przy usuwaniu?', ['Odmowę, gdy ktoś wskazuje na wiersz', 'Usunięcie wszystkiego', 'Zapis NULL', 'Usunięcie po potwierdzeniu hasłem'], 'Domyślne NO ACTION działa prawie tak samo.'),
    89: Q('B', 'Kategoria ma produkty, a ktoś klika „usuń kategorię”. Jaki komunikat?', ['Błąd 23503', '„Najpierw przenieś 12 produktów”', '„Coś poszło nie tak”', '„Skontaktuj się z administratorem bazy”'], 'Policz produkty i powiedz, co zrobić dalej.'),
    90: Q('C', 'Czy CHECK działa przy INSERT … SELECT na milion wierszy?', ['Nie', 'Tylko dla pierwszego', 'Tak, dla każdego wiersza', 'Tylko gdy dodasz słowo VERIFY'], 'Jeden zły wiersz cofnie cały milion. Najpierw sprawdź dane SELECT-em.'),
    91: Q('A', 'Rekrutacja: „czym różni się walidacja w Javie od reguły w bazie?”', ['Java pomaga użytkownikowi, baza chroni dane zawsze', 'Niczym', 'Baza sprawdza tylko klucze', 'Java jest pewniejsza, bo działa pierwsza i zna użytkownika'], 'Dodaj przykład dwóch równoczesnych rejestracji.'),
    92: Q('A', 'Rekrutacja: „CASCADE czy odmowa?”', ['Zależy, czy wiersz ma sens bez rodzica', 'Zawsze CASCADE', 'Zawsze odmowa', 'Zależy od liczby kolumn w tabeli'], 'Przykłady: pozycje koszyka mogą zniknąć razem z koszykiem, faktury nie.'),
    93: Q('A', 'Rekrutacja: „jak dodasz UNIQUE do tabeli z powtórkami?”', ['Znajdę je, scalę, przepnę powiązania, dodam regułę', 'Usunę tabelę', 'Dodam i zobaczę', 'Zmienię powtórki na losowe wartości i dodam regułę'], 'Powtórki znajdziesz przez GROUP BY … HAVING COUNT(*) > 1.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['CHECK sprawdza całą tabelę', 'UNIQUE może obejmować kilka kolumn', 'Klucz obcy sprawdza istnienie', 'DEFAULT niczego nie odrzuca'], 'CHECK widzi tylko zapisywany wiersz, dlatego nie policzy pozostałych.'),
    95: Q('A', 'Która definicja najlepiej pilnuje ceny?', ['cena DECIMAL(10,2) NOT NULL CHECK (cena > 0)', 'cena DECIMAL(10,2)', 'cena DOUBLE CHECK (cena > 0)', 'cena VARCHAR(20) NOT NULL UNIQUE'], 'Dobry typ, zakaz braku i zakaz bzdur. Produkt za darmo? Wtedy >= 0.'),
    96: Q('C', '„Mamy dwa konta na jeden e-mail”. Czego szukasz w schemacie?', ['Indeksu na dacie', 'NOT NULL', 'Brakującego UNIQUE', 'Brakującej tabeli z hasłami'], 'Sprawdź też różnice w wielkości liter i spacje.'),
    97: Q('B', '„Po usunięciu klienta zniknęły faktury”. Czego szukasz?', ['DEFAULT', 'ON DELETE CASCADE', 'CHECK', 'Zbyt krótkiej nazwy klienta'], 'Zmień na odmowę, a dane odzyskaj z kopii.'),
    98: Q('D', 'Ułóż kolejność dodania reguły do żywej tabeli.', ['Reguła, dane, kod, a na końcu ogłoszenie w zespole', 'Dane, reguła, kod', 'Kod, reguła, dane', 'Kod, szukanie złych danych, poprawa, reguła'], 'Gdyby kod dalej psuł dane, poprawiałoby się je w kółko.'),
    99: Q('D', 'Wybierz najlepszą nazwę reguły.', ['c1', 'regula', 'CONSTRAINT_4', 'uq_konta_email'], 'Mówi, co to za rodzaj, jaka tabela i jaka kolumna.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Walidacja w Javie wystarczy', 'Reguły spowalniają zapis, więc unikaj ich, jak długo się da', 'Im więcej CASCADE, tym lepiej', 'Co ma być prawdą zawsze, zapisz w bazie i nazwij'], 'Program się zmienia, a dane i ich reguły zostają na lata.'),
  },
  grafiki: [
    { plik: 'q-wyscig', pytania: [29, 63, 85], svg: ['osCzasu', { title: 'Dwie rejestracje loginu „ala” w tej samej chwili',
      alt: 'Ala pyta, czy login jest wolny: tak. Olek pyta: też tak. Ala zapisuje. Olek zapisuje i dopiero UNIQUE odrzuca jego zapis.',
      actors: ['Ala', 'Olek'], steps: [{ who: 0, text: 'wolny? tak', tone: 'net' }, { who: 1, text: 'wolny? tak', tone: 'net' }, { who: 0, text: 'INSERT: ok', tone: 'ok' }, { who: 1, text: 'INSERT: 23505', tone: 'no' }], note: 'Bez UNIQUE w kroku 4 powstałoby drugie takie samo konto.' }] },
    { plik: 'q-usuwanie', pytania: [6, 7, 17, 18, 19], svg: ['warstwy', { title: 'Usuwasz projekt, który ma dwa zadania',
      alt: 'Bez dopisku baza odmawia i nic nie znika. CASCADE usuwa projekt i zadania. SET NULL usuwa projekt, a zadania zostają z pustym projektem.',
      rows: [{ name: 'bez dopisku', desc: 'odmowa, wszystko zostaje', tag: 'błąd 23503', tone: 'host' }, { name: 'CASCADE', desc: 'znika projekt i oba zadania', tag: '0 zadań', tone: 'no' }, { name: 'SET NULL', desc: 'znika projekt, zadania są bez projektu', tag: '2 zadania', tone: 'ok' }], note: 'Zapytaj: czy zadanie ma sens bez projektu?' }] },
    { plik: 'q-para', pytania: [12, 13, 71], svg: ['tabele', { title: 'UNIQUE (uczen, sprawdzian): liczy się para',
      alt: 'Ala i sprawdzian 1, Ala i sprawdzian 2, Olek i sprawdzian 1 wchodzą. Drugi raz Ala i sprawdzian 1 jest odrzucone.',
      tables: [{ name: 'oceny', cols: ['uczen', 'sprawdzian', 'wynik zapisu'], rows: [['Ala', 1, 'wchodzi'], ['Ala', 2, 'wchodzi, inny sprawdzian'], ['Olek', 1, 'wchodzi, inny uczeń'], ['Ala', 1, 'odrzucone, ta para już jest']], mark: { 0: 'ok', 1: 'ok', 2: 'ok', 3: 'no' } }], note: 'Same powtórzenia w jednej kolumnie są w porządku.' }] },
    { plik: 'q-gdzie', pytania: [27, 28, 44, 91], svg: ['warstwy', { title: 'Kto zatrzyma wiek -3?',
      alt: 'Formularz sprawdza tylko osoby korzystające ze strony. Kod w Javie sprawdza wszystko, co przechodzi przez aplikację. Baza sprawdza każdy zapis, także import i ręczne poprawki.',
      rows: [{ name: 'formularz', desc: 'strona w przeglądarce', tag: 'podpowiedź', tone: 'net' }, { name: 'Java', desc: 'wszystko, co idzie przez aplikację', tag: 'reguły firmy', tone: 'vio' }, { name: 'baza', desc: 'także import, skrypt i ręczna poprawka', tag: 'każdy zapis', tone: 'ok' }], note: 'Każda warstwa ma swoje zadanie. Żadna nie zastępuje pozostałych.' }] },
    { plik: 'q-stare', pytania: [21, 46, 98], svg: ['przeplyw', { title: 'Nowa reguła w tabeli ze starymi danymi',
      alt: 'Najpierw kod przestaje zapisywać złe dane. Potem SELECT znajduje złe wiersze. Potem je poprawiasz. Na końcu ALTER TABLE dodaje regułę.',
      steps: [{ code: 'kod', lines: ['nie zapisuje już', 'złych cen'], tone: 'net' }, { code: 'SELECT', lines: ['WHERE NOT', '(cena > 0)'], tone: 'host' }, { code: 'UPDATE', lines: ['poprawa złych', 'wierszy'], tone: 'vio' }, { code: 'ALTER TABLE', lines: ['dodaje regułę', 'na zawsze'], tone: 'ok' }], note: 'Odwrotna kolejność kończy się błędem migracji.' }] },
  ],
};
