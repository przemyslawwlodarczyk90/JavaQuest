// 09/10 DELETE przez JDBC: liczba usunietych, brak WHERE, klucze obce, kosz (soft delete), UNIQUE, dane osobowe, porcje, wyscigi
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const POM = `static int update(Connection connection, String sql, Object... values) throws SQLException {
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

static int number(Connection connection, String sql, Object... values) throws SQLException {
    return Integer.parseInt(texts(connection, sql, values).get(0));
}

`;
const KLI = tab('klienci', 'id INT PRIMARY KEY, imie VARCHAR(10), miasto VARCHAR(10)', [[1, 'Ala', 'Gdynia'], [2, 'Olek', 'Radom'], [3, 'Ewa', null]]);
const ZAM = tab('zamowienia', 'nr INT PRIMARY KEY, klient INT REFERENCES klienci(id), kwota INT', [[10, 1, 50], [11, 1, 20], [12, 2, 70]]);
const ZAMK = tab('zamowienia', 'nr INT PRIMARY KEY, klient INT REFERENCES klienci(id) ON DELETE CASCADE, kwota INT', [[10, 1, 50], [11, 1, 20], [12, 2, 70]]);
const ZAMN = tab('zamowienia', 'nr INT PRIMARY KEY, klient INT REFERENCES klienci(id) ON DELETE SET NULL, kwota INT', [[10, 1, 50], [11, 1, 20], [12, 2, 70]]);
const KOSZ = tab('konta', 'id INT PRIMARY KEY, email VARCHAR(20) UNIQUE, aktywne BOOLEAN', [[1, 'ala@x.pl', true], [2, 'olek@x.pl', false]]);
// ile wierszy usunieto
const DE = (l, q, o, e, sql, t, sp) => J(l, q, o, e, `System.out.println(connection.createStatement().executeUpdate(\n    "${sql}"));`, t, sp);
// usun, potem odczytaj jedna wartosc
const PO = (l, q, o, e, sql, sel, t, sp) => J(l, q, o, e, `Statement statement = connection.createStatement();\nstatement.executeUpdate("${sql}");\nResultSet rows = statement.executeQuery("${sel}");\nrows.next();\nSystem.out.println(rows.getString(1));`, t, sp);
const KZ = `CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20)); INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek');\nCREATE TABLE zamowienia (nr INT PRIMARY KEY, klient INT NOT NULL REFERENCES klienci(id)); INSERT INTO zamowienia VALUES (10, 1), (11, 1), (12, 1);`;
const NOTATKI = "CREATE TABLE notatki (id INT PRIMARY KEY, tekst VARCHAR(20), usunieta_o TIMESTAMP);\nINSERT INTO notatki VALUES (1, 'zakupy', NULL), (2, 'urlop', NULL), (3, 'prezent', NULL);";
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient kliknął „Usuń konto”, a po godzinie dzwoni, że to pomyłka. Albo odwrotnie: żąda usunięcia danych, a one dalej wiszą w bazie. W tej lekcji nauczysz się usuwać tak, żeby zniknęło dokładnie to, co miało zniknąć, i żeby dało się naprawić pomyłkę.' },
    { naglowek: 'DELETE w JDBC', nowyNaglowek: 'Usunięcie i kosz', tekst: '`DELETE` wysyłasz przez `executeUpdate()` i dostajesz liczbę usuniętych wierszy.\n- **Usunięcie na stałe** (hard delete): wiersza już nie ma.\n- **Kosz** (soft delete): zwykły `UPDATE`, który wpisuje datę usunięcia. Wiersz zostaje, tylko program go nie pokazuje.' },
    { naglowek: 'Hard delete vs soft delete jako niszczarka i archiwum', nowyNaglowek: 'Niszczarka i szuflada', tekst: 'Niszczarka: kartki nie ma i nikt jej nie sklei. Szuflada „nieaktualne”: kartka nie leży na biurku, ale możesz po nią wrócić. Szuflada ma dwie wady: z czasem się zapycha, a dane w niej nadal są, więc nadal trzeba je chronić.' },
    { naglowek: 'Ten sam wiersz, dwa różne losy', nowyNaglowek: 'Co zostaje w tabeli', tekst: 'Ola usuwa notatkę „urlop”:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Dwa sposoby na „usuń”',
      alt: 'DELETE zabiera wiersz z tabeli. Kosz zostawia wiersz z wpisaną datą usunięcia, więc można go przywrócić.',
      arrow: false, tables: [{ name: 'DELETE … WHERE id = 2', cols: ['id', 'tekst'], rows: [['1', 'zakupy'], ['3', 'prezent']], tone: 'no' }, { name: 'UPDATE … SET usunieta_o = teraz', cols: ['id', 'tekst', 'usunieta_o'], rows: [['1', 'zakupy', 'NULL'], ['2', 'urlop', '12:30'], ['3', 'prezent', 'NULL']], cell: { '1,2': 'host' }, tone: 'ok' }], note: 'Po prawej każdy SELECT musi pamiętać: WHERE usunieta_o IS NULL.' }] } },
    { naglowek: 'HARD DELETE — fizyczne usunięcie wiersza', nowyNaglowek: 'Praktyka: usuń swoje', tekst: 'Właściciel jest w warunku, więc nikt nie usunie cudzej notatki:', kod: `static boolean deleteNote(Connection connection, int id, int ownerId) throws SQLException {
    String sql = "DELETE FROM notatki WHERE id = ? AND wlasciciel = ?";
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        statement.setInt(1, id);
        statement.setInt(2, ownerId);          // z sesji, nigdy z formularza
        return statement.executeUpdate() == 1; // false: nie ma jej albo jest cudza
    }
}` },
    { naglowek: 'SOFT DELETE — logiczne „usunięcie”', nowyNaglowek: 'Praktyka: kosz', tekst: 'Data mówi więcej niż `true/false`: wiadomo, kiedy opróżnić kosz.', kod: `-- do kosza
UPDATE notatki SET usunieta_o = CURRENT_TIMESTAMP WHERE id = ? AND usunieta_o IS NULL

-- z powrotem
UPDATE notatki SET usunieta_o = NULL WHERE id = ? AND usunieta_o IS NOT NULL

-- widok dla programu, żeby nikt nie zapomniał o warunku
CREATE VIEW widoczne_notatki AS SELECT * FROM notatki WHERE usunieta_o IS NULL

-- co noc: na stałe po 30 dniach
DELETE FROM notatki WHERE usunieta_o < ?` },
    { naglowek: 'Wzorzec smartDelete — świadomy wybór między soft a hard', nowyNaglowek: 'Gdy coś wskazuje na usuwany wiersz', tekst: 'Klient ma zamówienia. Klucz obcy pilnuje, żeby zamówienie nie wskazywało na nikogo. Przy tworzeniu tabeli wybierasz jedną z trzech reakcji:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'DELETE FROM klienci WHERE id = 1',
      alt: 'Zwykły klucz obcy odmawia usunięcia klienta, CASCADE usuwa też jego zamówienia, a SET NULL zostawia zamówienia bez klienta.',
      tables: [{ name: 'co się stanie z zamówieniami klienta 1', cols: ['klucz obcy', 'klient', 'zamówienia', 'pasuje do'], rows: [['zwykły', 'zostaje, błąd', 'zostają', 'faktury'], ['ON DELETE CASCADE', 'znika', 'znikają', 'pozycje koszyka'], ['ON DELETE SET NULL', 'znika', 'klient = NULL', 'autor wpisu']], cell: { '0,1': 'host', '1,2': 'no', '2,2': 'net' } }], note: 'CASCADE działa po cichu. Liczba z executeUpdate() nie obejmuje zamówień.' }] } },
    { naglowek: 'DELETE bez WHERE, idempotencja i dziury w numeracji', nowyNaglowek: 'Warto wiedzieć', tekst: '- `DELETE FROM notatki` bez `WHERE` usuwa wszystko.\n- Drugie usunięcie tego samego wiersza zwraca 0, bez błędu.\n- Numer po usuniętym wierszu nie wraca. Dziury w numeracji są normalne.\n- `TRUNCATE` opróżnia całą tabelę szybciej, ale nie przyjmuje `WHERE`.\n- Do `commit()` pomyłkę cofa `rollback()`. Potem zostaje kopia zapasowa.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Kosz w poczcie i na dysku: 30 dni na zmianę zdania.\n- Usunięcie konta: dane osobowe znikają, faktury zostają.\n- Nocne sprzątanie wygasłych sesji i linków.\n- Porządki po testach.' },
    { naglowek: 'Pułapka: soft delete a ograniczenie UNIQUE', nowyNaglowek: 'Pułapki kosza', tekst: '- Wiersz w koszu dalej zajmuje swój e-mail w kolumnie `UNIQUE`.\n- Jeden `SELECT` bez warunku i usunięte dane wracają na ekran.\n- Klucz obcy nie wie o koszu, więc pozwoli dodać zamówienie „usuniętemu” klientowi.\n- Kosz to nie jest usunięcie danych osobowych.' },
    { naglowek: 'Próba ponownej rejestracji po soft delete', nowyNaglowek: 'Źle: e-mail zajęty przez ducha', tekst: 'Ala usunęła konto i chce założyć nowe:', kod: `update(connection, "UPDATE konta SET usuniete_o = CURRENT_TIMESTAMP WHERE email = ?", "ala@x.pl");

update(connection, "INSERT INTO konta (email) VALUES (?)", "ala@x.pl");
// SQLException 23505: stary wiersz nadal jest w tabeli i trzyma ten adres` },
    { naglowek: 'Poprawka: zwolnienie unikalnej wartości przy soft delete', nowyNaglowek: 'Dobrze: adres pilnowany tylko wśród czynnych', tekst: 'Baza sprawdza powtórki tylko dla kont, które nie są w koszu:', kod: `-- PostgreSQL: indeks tylko na części wierszy
CREATE UNIQUE INDEX konta_email ON konta (email) WHERE usuniete_o IS NULL;

-- H2 i MySQL: kolumna wyliczana, w koszu jest NULL, a NULL-e się nie powtarzają
czynny_email VARCHAR(50) GENERATED ALWAYS AS
    (CASE WHEN usuniete_o IS NULL THEN email END) UNIQUE` },
    { naglowek: 'Kiedy hard delete, kiedy soft delete', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Sesje, linki, dane tymczasowe: `DELETE`.\n- Ktoś może zmienić zdanie: kosz i sprzątanie po kilku tygodniach.\n- Faktury i płatności: nie usuwaj, zmień status.\n- Żądanie usunięcia danych osobowych: `DELETE` albo trwałe zamazanie danych w wierszach, które muszą zostać.' },
    { naglowek: 'Podsumowanie', tekst: 'Przed `DELETE` policz wiersze tym samym warunkiem, a po nim sprawdź wynik. Usuwaj w transakcji, od dzieci do rodzica. Kosz daje czas na pomyłkę, ale wymaga warunku w każdym odczycie i sprzątania. Dane osobowe usuń naprawdę.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Usuń notatkę zalogowanej osoby. Cudza i nieistniejąca notatka mają dać tę samą odpowiedź.', hint: 'WHERE id = ? AND wlasciciel = ?. Wynik 0 to „nie znaleziono”.', solution: M("CREATE TABLE notatki (id INT PRIMARY KEY, wlasciciel INT); INSERT INTO notatki VALUES (1, 7), (2, 8);", `for (int id : new int[]{1, 2, 99}) {
    boolean deleted = update(connection, "DELETE FROM notatki WHERE id = ? AND wlasciciel = ?", id, 7) == 1;
    System.out.println(id + ": " + (deleted ? "usunięta" : "nie znaleziono"));
}
System.out.println("zostały " + texts(connection, "SELECT id FROM notatki")); // [2]`, POM) },
    2: { prompt: 'Zrób bezpiecznik: usuwaj w transakcji, a gdy zniknęłoby więcej wierszy, niż wolno, cofnij.', hint: 'Porównaj wynik executeUpdate() z limitem przed commit().', solution: M("CREATE TABLE logi (id INT PRIMARY KEY, poziom VARCHAR(5)); INSERT INTO logi SELECT x, CASE WHEN x <= 3 THEN 'DEBUG' ELSE 'INFO' END FROM SYSTEM_RANGE(1, 500);", `System.out.println(delete(connection, 10, "DELETE FROM logi WHERE poziom = 'DEBUG'")); // usunięto 3
System.out.println(delete(connection, 10, "DELETE FROM logi"));                          // cofnięte
System.out.println("zostało " + number(connection, "SELECT COUNT(*) FROM logi"));        // 497`, POM + `static String delete(Connection connection, int limit, String sql) throws SQLException {
    connection.setAutoCommit(false);
    int deleted = update(connection, sql);
    if (deleted > limit) {
        connection.rollback();
        return "cofnięte: zniknęłoby " + deleted + ", wolno " + limit;
    }
    connection.commit();
    return "usunięto " + deleted;
}

`) },
    3: { prompt: 'Zrób kosz na notatki: usuń, pokaż kosz, przywróć. Drugie kliknięcie „usuń” nie może zmienić daty.', hint: 'usunieta_o IS NULL w WHERE.', solution: M(NOTATKI, `System.out.println(trash(connection, 2, "2030-05-01 10:00")); // true
System.out.println(trash(connection, 2, "2030-05-01 10:05")); // false, już jest w koszu
System.out.println("widać " + texts(connection, "SELECT tekst FROM notatki WHERE usunieta_o IS NULL ORDER BY id"));
System.out.println("kosz " + texts(connection, "SELECT tekst || ' ' || FORMATDATETIME(usunieta_o, 'HH:mm') FROM notatki WHERE usunieta_o IS NOT NULL"));
System.out.println(restore(connection, 2)); // true
System.out.println("widać " + number(connection, "SELECT COUNT(*) FROM notatki WHERE usunieta_o IS NULL")); // 3`, POM + `static boolean trash(Connection connection, int id, String now) throws SQLException {
    return update(connection, "UPDATE notatki SET usunieta_o = ? WHERE id = ? AND usunieta_o IS NULL", Timestamp.valueOf(now + ":00"), id) == 1;
}

static boolean restore(Connection connection, int id) throws SQLException {
    return update(connection, "UPDATE notatki SET usunieta_o = NULL WHERE id = ? AND usunieta_o IS NOT NULL", id) == 1;
}

`) },
    4: { prompt: 'Opróżnij kosz z rzeczy starszych niż 30 dni. Czas podaj z zewnątrz, żeby dało się to przetestować.', hint: 'now.minusDays(30) policz w Javie i przekaż jako parametr.', solution: M(NOTATKI, `LocalDateTime now = LocalDateTime.of(2030, 6, 30, 3, 0);
update(connection, "UPDATE notatki SET usunieta_o = ? WHERE id = 1", now.minusDays(31));
update(connection, "UPDATE notatki SET usunieta_o = ? WHERE id = 2", now.minusDays(29));
System.out.println("usunięto " + emptyTrash(connection, now)); // 1
System.out.println(texts(connection, "SELECT tekst FROM notatki ORDER BY id")); // [urlop, prezent]`, POM + `static int emptyTrash(Connection connection, LocalDateTime now) throws SQLException {
    return update(connection, "DELETE FROM notatki WHERE usunieta_o < ?", now.minusDays(30)); // NULL nie pasuje, więc czynne są bezpieczne
}

`) },
    5: { prompt: 'Usuń klienta, który ma zamówienia. Złap odmowę bazy i pokaż zrozumiały komunikat z ich liczbą.', hint: 'SQLState 23503 to klucz obcy.', solution: M(KZ, `System.out.println(deleteCustomer(connection, 2)); // usunięty
System.out.println(deleteCustomer(connection, 1)); // ma 3 zamówienia
System.out.println(deleteCustomer(connection, 9)); // nie ma takiego`, POM + `static String deleteCustomer(Connection connection, int id) throws SQLException {
    try {
        return update(connection, "DELETE FROM klienci WHERE id = ?", id) == 1 ? "usunięty" : "nie ma takiego klienta";
    } catch (SQLException e) {
        if (!"23503".equals(e.getSQLState())) throw e; // inny błąd leci dalej
        return "klient ma " + number(connection, "SELECT COUNT(*) FROM zamowienia WHERE klient = ?", id) + " zamówienia, nie można go usunąć";
    }
}

`) },
    6: { prompt: 'Usuń projekt razem z zadaniami i komentarzami. Gdy coś się nie uda, ma zostać wszystko.', hint: 'Jedna transakcja, kolejność: komentarze, zadania, projekt.', solution: M(`CREATE TABLE projekty (id INT PRIMARY KEY); INSERT INTO projekty VALUES (1), (2);
CREATE TABLE zadania (id INT PRIMARY KEY, projekt INT REFERENCES projekty(id)); INSERT INTO zadania VALUES (10, 1), (11, 1), (20, 2);
CREATE TABLE komentarze (id INT PRIMARY KEY, zadanie INT REFERENCES zadania(id)); INSERT INTO komentarze VALUES (100, 10), (101, 10), (102, 11), (200, 20);
CREATE TABLE faktury (id INT PRIMARY KEY, projekt INT REFERENCES projekty(id)); INSERT INTO faktury VALUES (1, 2);`, `System.out.println(deleteProject(connection, 1)); // komentarze 3, zadania 2, projekt 1
System.out.println(deleteProject(connection, 2)); // cofnięte, blokuje faktura
System.out.println("komentarze " + texts(connection, "SELECT id FROM komentarze")); // [200] wróciły`, POM + `static String deleteProject(Connection connection, int id) throws SQLException {
    connection.setAutoCommit(false);
    try {
        int comments = update(connection, "DELETE FROM komentarze WHERE zadanie IN (SELECT id FROM zadania WHERE projekt = ?)", id);
        int tasks = update(connection, "DELETE FROM zadania WHERE projekt = ?", id);
        int projects = update(connection, "DELETE FROM projekty WHERE id = ?", id);
        connection.commit();
        return "komentarze " + comments + ", zadania " + tasks + ", projekt " + projects;
    } catch (SQLException e) {
        connection.rollback();
        return "cofnięte, kod " + e.getSQLState();
    }
}

`) },
    7: { prompt: 'Porównaj zwykły klucz obcy, CASCADE i SET NULL na tym samym usunięciu.', hint: 'Dla każdej wersji utwórz świeżą bazę.', solution: A(POM, `for (String rule : List.of("", "ON DELETE CASCADE", "ON DELETE SET NULL")) {
    try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
        connection.createStatement().execute("CREATE TABLE klienci (id INT PRIMARY KEY); INSERT INTO klienci VALUES (1);"
                + "CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient INT REFERENCES klienci(id) " + rule + "); INSERT INTO zamowienia VALUES (10, 1), (11, 1);");
        String result;
        try {
            result = "wynik " + update(connection, "DELETE FROM klienci WHERE id = 1"); // zamówienia nie są tu liczone
        } catch (SQLException e) {
            result = "odmowa " + e.getSQLState();
        }
        System.out.println((rule.isEmpty() ? "zwykły" : rule) + ": " + result + ", klient w zamówieniach " + texts(connection, "SELECT klient FROM zamowienia ORDER BY nr"));
    }
}`) },
    8: { prompt: 'Pozwól założyć konto na ten sam e-mail, gdy stare jest w koszu, ale nadal nie wpuszczaj dwóch czynnych.', hint: 'Kolumna wyliczana: e-mail czynnego konta albo NULL, z UNIQUE.', solution: M(`CREATE TABLE konta (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(50) NOT NULL, usuniete_o TIMESTAMP,
    czynny_email VARCHAR(50) GENERATED ALWAYS AS (CASE WHEN usuniete_o IS NULL THEN email END) UNIQUE);`, `System.out.println(register(connection, "ala@x.pl")); // założone
System.out.println(register(connection, "ala@x.pl")); // zajęty
update(connection, "UPDATE konta SET usuniete_o = CURRENT_TIMESTAMP WHERE email = ?", "ala@x.pl");
System.out.println(register(connection, "ala@x.pl")); // założone
System.out.println("wierszy z tym adresem: " + number(connection, "SELECT COUNT(*) FROM konta WHERE email = ?", "ala@x.pl")); // 2`, POM + `static String register(Connection connection, String email) throws SQLException {
    try {
        update(connection, "INSERT INTO konta (email) VALUES (?)", email);
        return "założone";
    } catch (SQLException e) {
        if (!"23505".equals(e.getSQLState())) throw e;
        return "adres zajęty";
    }
}

`) },
    9: { prompt: 'Przywracasz konto z kosza, ale ktoś w międzyczasie zajął ten e-mail. Obsłuż to.', hint: 'UPDATE też może złamać UNIQUE, kod 23505.', solution: M(`CREATE TABLE konta (id INT PRIMARY KEY, email VARCHAR(50) NOT NULL, usuniete_o TIMESTAMP,
    czynny_email VARCHAR(50) GENERATED ALWAYS AS (CASE WHEN usuniete_o IS NULL THEN email END) UNIQUE);
INSERT INTO konta (id, email, usuniete_o) VALUES (1, 'ala@x.pl', CURRENT_TIMESTAMP), (2, 'ala@x.pl', NULL), (3, 'olek@x.pl', CURRENT_TIMESTAMP);`, `for (int id : new int[]{1, 3, 2}) System.out.println(id + ": " + restore(connection, id));`, POM + `static String restore(Connection connection, int id) throws SQLException {
    try {
        return update(connection, "UPDATE konta SET usuniete_o = NULL WHERE id = ? AND usuniete_o IS NOT NULL", id) == 1 ? "przywrócone" : "nie ma w koszu";
    } catch (SQLException e) {
        if (!"23505".equals(e.getSQLState())) throw e;
        return "adres ma już inne konto, podaj nowy";
    }
}

`) },
    10: { prompt: 'Klient żąda usunięcia danych, ale faktury muszą zostać. Usuń, co się da, a resztę zamaż.', hint: 'DELETE koszyka i adresów, a w wierszu klienta imię i e-mail na wartości bez znaczenia.', solution: M(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), email VARCHAR(50) UNIQUE, zamazany BOOLEAN DEFAULT FALSE); INSERT INTO klienci (id, imie, email) VALUES (1, 'Ala', 'ala@x.pl');
CREATE TABLE adresy (klient INT REFERENCES klienci(id), ulica VARCHAR(20)); INSERT INTO adresy VALUES (1, 'Leśna 2'), (1, 'Polna 5');
CREATE TABLE faktury (nr INT PRIMARY KEY, klient INT REFERENCES klienci(id), kwota INT); INSERT INTO faktury VALUES (100, 1, 250);`, `connection.setAutoCommit(false);
int addresses = update(connection, "DELETE FROM adresy WHERE klient = ?", 1);
int customers = update(connection, "UPDATE klienci SET imie = 'usunięty', email = 'usuniety-' || id, zamazany = TRUE WHERE id = ? AND NOT zamazany", 1);
connection.commit();
System.out.println("adresy " + addresses + ", zamazani " + customers);
System.out.println(texts(connection, "SELECT f.nr || ' ' || k.imie || ' ' || k.email || ' ' || f.kwota FROM faktury f JOIN klienci k ON k.id = f.klient")); // [100 usunięty usuniety-1 250]
// zakres i czas trzymania danych na fakturach ustala prawo, a nie programista`, POM) },
    11: { prompt: 'Usuń stare logi porcjami po 1000 i policz porcje.', hint: 'Podzapytanie z LIMIT wybiera numery. Kończ, gdy porcja jest pusta.', solution: M("CREATE TABLE logi (id INT PRIMARY KEY, dzien DATE); INSERT INTO logi SELECT x, DATEADD('DAY', -MOD(x, 100), DATE '2030-06-30') FROM SYSTEM_RANGE(1, 5000);", `connection.setAutoCommit(false);
int batches = 0, total = 0, deleted;
do {
    deleted = update(connection, "DELETE FROM logi WHERE id IN (SELECT id FROM logi WHERE dzien < ? ORDER BY id LIMIT 1000)", LocalDate.of(2030, 6, 1));
    connection.commit(); // blokady puszczone między porcjami
    if (deleted > 0) batches++;
    total += deleted;
} while (deleted > 0);
System.out.println("usunięto " + total + " w " + batches + " porcjach, zostało " + number(connection, "SELECT COUNT(*) FROM logi"));`, POM) },
    12: { prompt: 'Przenieś zamknięte zgłoszenia do archiwum tak, żeby żadne nie zginęło i się nie powtórzyło.', hint: 'INSERT … SELECT i DELETE w jednej transakcji. Obie liczby muszą się zgadzać.', solution: M(`CREATE TABLE zgloszenia (id INT PRIMARY KEY, stan VARCHAR(10)); INSERT INTO zgloszenia VALUES (1, 'nowe'), (2, 'zamkniete'), (3, 'zamkniete');
CREATE TABLE archiwum (id INT PRIMARY KEY, stan VARCHAR(10));`, `for (int run = 1; run <= 2; run++) System.out.println("bieg " + run + ": przeniesiono " + archive(connection)); // 2, potem 0
System.out.println("zgłoszenia " + texts(connection, "SELECT id FROM zgloszenia") + ", archiwum " + texts(connection, "SELECT id FROM archiwum ORDER BY id"));`, POM + `static int archive(Connection connection) throws SQLException {
    connection.setAutoCommit(false);
    int copied = update(connection, "INSERT INTO archiwum SELECT id, stan FROM zgloszenia WHERE stan = 'zamkniete'");
    int deleted = update(connection, "DELETE FROM zgloszenia WHERE id IN (SELECT id FROM archiwum)"); // usuwaj tylko to, co skopiowane
    if (copied != deleted) {
        connection.rollback();
        throw new IllegalStateException("skopiowano " + copied + ", usunięto " + deleted);
    }
    connection.commit();
    return deleted;
}

`) },
    13: { prompt: 'Usuń powtórzone adresy z listy mailingowej, zostawiając najstarszy wpis.', hint: 'Zostają najmniejsze id w każdej grupie LOWER(email).', solution: M("CREATE TABLE lista (id INT PRIMARY KEY, email VARCHAR(20)); INSERT INTO lista VALUES (1, 'ala@x.pl'), (2, 'olek@x.pl'), (3, 'ALA@x.pl'), (4, 'ala@x.pl');", `String keep = "SELECT MIN(id) FROM lista GROUP BY LOWER(email)";
System.out.println("do usunięcia " + texts(connection, "SELECT id FROM lista WHERE id NOT IN (" + keep + ") ORDER BY id")); // [3, 4]
System.out.println("usunięto " + update(connection, "DELETE FROM lista WHERE id NOT IN (" + keep + ")"));               // 2
System.out.println(texts(connection, "SELECT email FROM lista ORDER BY id"));
update(connection, "CREATE UNIQUE INDEX lista_email ON lista (email)"); // żeby problem nie wrócił`, POM) },
    14: { prompt: 'Pokaż pułapkę NOT IN z NULL przy usuwaniu klientów bez zamówień i napraw ją.', hint: 'Jedno zamówienie bez klienta wystarczy, żeby NOT IN nie usunęło nikogo. Użyj NOT EXISTS.', solution: M(`CREATE TABLE klienci (id INT PRIMARY KEY); INSERT INTO klienci VALUES (1), (2), (3);
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient INT); INSERT INTO zamowienia VALUES (10, 1), (11, NULL);`, `System.out.println("NOT IN: " + update(connection, "DELETE FROM klienci WHERE id NOT IN (SELECT klient FROM zamowienia)")); // 0
System.out.println("NOT EXISTS: " + update(connection, "DELETE FROM klienci k WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient = k.id)")); // 2
System.out.println(texts(connection, "SELECT id FROM klienci")); // [1]`, POM) },
    15: { prompt: 'Zapisz w historii, kto i co usunął, razem z treścią usuniętego wiersza.', hint: 'INSERT … SELECT do historii przed DELETE, w jednej transakcji.', solution: M(`CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT); INSERT INTO produkty VALUES (1, 'mleko', 4), (2, 'ser', 20);
CREATE TABLE historia (produkt INT, opis VARCHAR(50), kto VARCHAR(20) NOT NULL);`, `System.out.println(delete(connection, 2, "ola"));  // usunięty
System.out.println(delete(connection, 2, "jan"));  // nie ma, bez wpisu
System.out.println(delete(connection, 1, null));   // cofnięte, bo nie wiadomo kto
System.out.println("historia " + texts(connection, "SELECT kto || ' usunęła: ' || opis FROM historia") + ", produkty " + texts(connection, "SELECT nazwa FROM produkty"));`, POM + `static String delete(Connection connection, int id, String who) throws SQLException {
    connection.setAutoCommit(false);
    try {
        update(connection, "INSERT INTO historia SELECT id, nazwa || ' ' || cena, CAST(? AS VARCHAR(20)) FROM produkty WHERE id = ?", who, id);
        int deleted = update(connection, "DELETE FROM produkty WHERE id = ?", id);
        connection.commit();
        return deleted == 1 ? "usunięty" : "nie ma takiego";
    } catch (SQLException e) {
        connection.rollback();
        return "cofnięte, " + e.getSQLState();
    }
}

`) },
    16: { prompt: 'Usuń zaznaczone na liście pozycje jednym poleceniem i powiedz, których nie było.', hint: 'Tyle znaków ?, ile numerów. Pusta lista kończy pracę od razu.', solution: M("CREATE TABLE pozycje (id INT PRIMARY KEY, wlasciciel INT); INSERT INTO pozycje VALUES (1, 7), (2, 7), (3, 8), (4, 7);", `System.out.println(deleteAll(connection, 7, List.of(1, 3, 4, 50))); // usunięto [1, 4], pominięto [3, 50]
System.out.println(deleteAll(connection, 7, List.of()));            // nic
System.out.println("zostały " + texts(connection, "SELECT id FROM pozycje ORDER BY id"));`, POM + `static String deleteAll(Connection connection, int owner, List<Integer> ids) throws SQLException {
    if (ids.isEmpty()) return "nic nie zaznaczono"; // IN () to błąd składni w wielu bazach
    String marks = String.join(", ", Collections.nCopies(ids.size(), "?"));
    List<Object> values = new ArrayList<>(ids);
    values.add(owner);
    connection.setAutoCommit(false);
    List<String> own = texts(connection, "SELECT id FROM pozycje WHERE id IN (" + marks + ") AND wlasciciel = ? ORDER BY id FOR UPDATE", values.toArray());
    int deleted = update(connection, "DELETE FROM pozycje WHERE id IN (" + marks + ") AND wlasciciel = ?", values.toArray());
    connection.commit();
    List<Integer> skipped = ids.stream().filter(id -> !own.contains(String.valueOf(id))).toList();
    return "usunięto " + deleted + " " + own + ", pominięto " + skipped;
}

`) },
    17: { prompt: 'Dziesięć wątków usuwa ten sam wiersz. Sprawdź, że udało się to dokładnie jednemu.', hint: 'Suma wyników executeUpdate() ma być równa 1.', solution: A(POM, `String url = "jdbc:h2:mem:bilety;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000";
try (Connection connection = DriverManager.getConnection(url)) {
    connection.createStatement().execute("CREATE TABLE kupony (kod VARCHAR(10) PRIMARY KEY); INSERT INTO kupony VALUES ('RABAT10')");
    AtomicInteger winners = new AtomicInteger();
    CyclicBarrier together = new CyclicBarrier(10);
    try (ExecutorService pool = Executors.newFixedThreadPool(10)) {
        for (int i = 0; i < 10; i++) pool.submit(() -> {
            try (Connection own = DriverManager.getConnection(url)) {
                together.await();
                winners.addAndGet(update(own, "DELETE FROM kupony WHERE kod = 'RABAT10'")); // kto usunął, ten ma rabat
            }
            return null;
        });
    }
    System.out.println("rabat dostało osób: " + winners); // 1
}`) },
    18: { prompt: 'Wyloguj osobę ze wszystkich urządzeń oprócz tego, na którym siedzi.', hint: 'WHERE konto = ? AND kod <> ?.', solution: M("CREATE TABLE sesje (kod VARCHAR(10) PRIMARY KEY, konto INT, urzadzenie VARCHAR(10)); INSERT INTO sesje VALUES ('a', 1, 'laptop'), ('b', 1, 'telefon'), ('c', 1, 'tablet'), ('d', 2, 'telefon');", `System.out.println("wylogowano " + update(connection, "DELETE FROM sesje WHERE konto = ? AND kod <> ?", 1, "a")); // 2
System.out.println(texts(connection, "SELECT konto || ' ' || urzadzenie FROM sesje ORDER BY kod")); // [1 laptop, 2 telefon]`, POM) },
    19: { prompt: 'Zdecyduj sam: klienta bez zamówień usuń, a tego z zamówieniami przenieś do kosza. Bez wyścigu.', hint: 'Najpierw spróbuj DELETE. Odmowa 23503 znaczy, że ma zamówienia.', solution: M(`CREATE TABLE klienci (id INT PRIMARY KEY, usuniety_o TIMESTAMP); INSERT INTO klienci (id) VALUES (1), (2);
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient INT REFERENCES klienci(id)); INSERT INTO zamowienia VALUES (10, 1);`, `for (int id : new int[]{1, 2, 3, 1}) System.out.println(id + ": " + remove(connection, id));
System.out.println("w tabeli " + texts(connection, "SELECT id FROM klienci")); // [1]`, POM + `static String remove(Connection connection, int id) throws SQLException {
    try {
        return update(connection, "DELETE FROM klienci WHERE id = ?", id) == 1 ? "usunięty na stałe" : "nie ma";
    } catch (SQLException e) {
        if (!"23503".equals(e.getSQLState())) throw e; // w PostgreSQL wewnątrz transakcji potrzebny tu Savepoint
        return update(connection, "UPDATE klienci SET usuniety_o = CURRENT_TIMESTAMP WHERE id = ? AND usuniety_o IS NULL", id) == 1 ? "w koszu, ma zamówienia" : "już był w koszu";
    }
}

`) },
    20: { prompt: 'Ukryj kosz za widokiem, żeby nikt nie musiał pamiętać o warunku.', hint: 'CREATE VIEW … WHERE usunieta_o IS NULL. Program czyta tylko widok.', solution: M(NOTATKI + "\nCREATE VIEW widoczne AS SELECT id, tekst FROM notatki WHERE usunieta_o IS NULL;", `System.out.println("przed " + texts(connection, "SELECT tekst FROM widoczne ORDER BY id"));
update(connection, "UPDATE notatki SET usunieta_o = CURRENT_TIMESTAMP WHERE id = ?", 1);
System.out.println("po " + texts(connection, "SELECT tekst FROM widoczne ORDER BY id"));   // [urlop, prezent]
System.out.println("w tabeli nadal " + number(connection, "SELECT COUNT(*) FROM notatki")); // 3`, POM) },
    21: { prompt: 'Usuń kategorię, ale najpierw przepnij jej produkty do kategorii „inne”.', hint: 'UPDATE produktów, potem DELETE kategorii. Kategorii „inne” usunąć nie wolno.', solution: M(`CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(10)); INSERT INTO kategorie VALUES (0, 'inne'), (1, 'nabiał'), (2, 'pieczywo');
CREATE TABLE produkty (nazwa VARCHAR(10), kategoria INT NOT NULL REFERENCES kategorie(id)); INSERT INTO produkty VALUES ('mleko', 1), ('ser', 1), ('chleb', 2);`, `System.out.println("przepięto " + deleteCategory(connection, 1)); // 2
System.out.println(texts(connection, "SELECT p.nazwa || ': ' || k.nazwa FROM produkty p JOIN kategorie k ON k.id = p.kategoria ORDER BY p.nazwa"));
try {
    deleteCategory(connection, 0);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`, POM + `static int deleteCategory(Connection connection, int id) throws SQLException {
    if (id == 0) throw new IllegalArgumentException("Kategorii „inne” nie można usunąć");
    connection.setAutoCommit(false);
    try {
        int moved = update(connection, "UPDATE produkty SET kategoria = 0 WHERE kategoria = ?", id);
        update(connection, "DELETE FROM kategorie WHERE id = ?", id);
        connection.commit();
        return moved;
    } catch (SQLException e) {
        connection.rollback();
        throw e;
    }
}

`) },
    22: { prompt: 'Usuń zdjęcie z bazy i z dysku. Plik kasuj dopiero po commit().', hint: 'Bazy nie da się cofnąć razem z plikiem. Zbędny plik jest mniej groźny niż wpis bez pliku.', solution: M("CREATE TABLE zdjecia (id INT PRIMARY KEY, plik VARCHAR(200));", `Path file = Files.createTempFile("zdjecie", ".jpg");
update(connection, "INSERT INTO zdjecia VALUES (1, ?)", file.toString());

connection.setAutoCommit(false);
String path = texts(connection, "SELECT plik FROM zdjecia WHERE id = 1 FOR UPDATE").get(0); // zapamiętaj, zanim wiersz zniknie
update(connection, "DELETE FROM zdjecia WHERE id = 1");
System.out.println("przed commit plik istnieje: " + Files.exists(file)); // true
connection.commit();
System.out.println("skasowany po commit: " + Files.deleteIfExists(Path.of(path))); // true
System.out.println("wierszy " + number(connection, "SELECT COUNT(*) FROM zdjecia")); // 0
// pliki, których nie udało się skasować, zbierze nocne sprzątanie`, POM) },
    23: { prompt: 'Sprawdź, czy numer usuniętego wiersza wróci. Porównaj DELETE i TRUNCATE … RESTART IDENTITY.', hint: 'Po każdym czyszczeniu dodaj wiersz i odczytaj jego numer.', solution: M("CREATE TABLE bilety (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, kto VARCHAR(10)); INSERT INTO bilety (kto) VALUES ('Ala'), ('Olek'), ('Ewa');", `update(connection, "DELETE FROM bilety WHERE nr = 3");
System.out.println("po DELETE nowy numer " + add(connection));       // 4, trójka nie wraca
update(connection, "DELETE FROM bilety");
System.out.println("po DELETE wszystkiego " + add(connection));      // 5
update(connection, "TRUNCATE TABLE bilety RESTART IDENTITY");
System.out.println("po RESTART IDENTITY " + add(connection));        // 1`, POM + `static int add(Connection connection) throws SQLException {
    update(connection, "INSERT INTO bilety (kto) VALUES ('Nowy')");
    return number(connection, "SELECT MAX(nr) FROM bilety");
}

`) },
    24: { prompt: 'Napisz „Cofnij” po usunięciu: przez 10 sekund można przywrócić notatkę kodem.', hint: 'W koszu zapisz kod i czas. Oba sprawdź w WHERE.', solution: M("CREATE TABLE notatki (id INT PRIMARY KEY, tekst VARCHAR(20), usunieta_o TIMESTAMP, kod VARCHAR(36)); INSERT INTO notatki (id, tekst) VALUES (1, 'zakupy'), (2, 'urlop');", `LocalDateTime noon = LocalDateTime.of(2030, 5, 1, 12, 0);
String first = delete(connection, 1, noon), second = delete(connection, 2, noon);
System.out.println(undo(connection, "zgadywany", noon.plusSeconds(3))); // false
System.out.println(undo(connection, first, noon.plusSeconds(5)));       // true
System.out.println(undo(connection, first, noon.plusSeconds(6)));       // false, kod już zużyty
System.out.println(undo(connection, second, noon.plusSeconds(11)));     // false, za późno
System.out.println(texts(connection, "SELECT tekst FROM notatki WHERE usunieta_o IS NULL")); // [zakupy]`, POM + `static String delete(Connection connection, int id, LocalDateTime now) throws SQLException {
    String code = UUID.randomUUID().toString();
    update(connection, "UPDATE notatki SET usunieta_o = ?, kod = ? WHERE id = ? AND usunieta_o IS NULL", now, code, id);
    return code;
}

static boolean undo(Connection connection, String code, LocalDateTime now) throws SQLException {
    return update(connection, "UPDATE notatki SET usunieta_o = NULL, kod = NULL WHERE kod = ? AND usunieta_o >= ?", code, now.minusSeconds(10)) == 1;
}

`) },
    25: { prompt: 'Usuń pozycję z listy i zamknij dziurę w kolejności.', hint: 'Zapamiętaj pozycję, usuń, a dalszym odejmij 1.', solution: M("CREATE TABLE utwory (nazwa VARCHAR(5) PRIMARY KEY, pozycja INT); INSERT INTO utwory VALUES ('A', 1), ('B', 2), ('C', 3), ('D', 4);", `System.out.println(remove(connection, "B")); // true
System.out.println(remove(connection, "X")); // false
System.out.println(texts(connection, "SELECT pozycja || nazwa FROM utwory ORDER BY pozycja")); // [1A, 2C, 3D]`, POM + `static boolean remove(Connection connection, String name) throws SQLException {
    connection.setAutoCommit(false);
    List<String> found = texts(connection, "SELECT pozycja FROM utwory WHERE nazwa = ? FOR UPDATE", name);
    if (!found.isEmpty()) {
        update(connection, "DELETE FROM utwory WHERE nazwa = ?", name);
        update(connection, "UPDATE utwory SET pozycja = pozycja - 1 WHERE pozycja > ?", Integer.parseInt(found.get(0)));
    }
    connection.commit();
    return !found.isEmpty();
}

`) },
    26: { prompt: 'Przygotuj podgląd przed usunięciem klienta: ile rzeczy zniknie w każdej tabeli.', hint: 'COUNT(*) dla tabel wskazujących na klienta. Nazwy tabel tylko z listy w kodzie.', solution: M(`CREATE TABLE klienci (id INT PRIMARY KEY); INSERT INTO klienci VALUES (1), (2);
CREATE TABLE zamowienia (klient INT); INSERT INTO zamowienia VALUES (1), (1), (2);
CREATE TABLE adresy (klient INT); INSERT INTO adresy VALUES (1);
CREATE TABLE opinie (klient INT);`, `for (int id = 1; id <= 2; id++) System.out.println("klient " + id + ": " + preview(connection, id));`, POM + `static Map<String, Integer> preview(Connection connection, int customer) throws SQLException {
    Map<String, Integer> counts = new LinkedHashMap<>();
    for (String table : List.of("zamowienia", "adresy", "opinie")) { // stała lista, nic od użytkownika
        int count = number(connection, "SELECT COUNT(*) FROM " + table + " WHERE klient = ?", customer);
        if (count > 0) counts.put(table, count);
    }
    return counts;
}

`) },
    27: { prompt: 'Napisz test, który wykryje brak WHERE i brak sprawdzenia właściciela w metodzie usuwającej.', hint: 'Trzy wiersze: mój, mój drugi i cudzy. Sprawdź, co zostało.', solution: A(`interface Remover {
    int remove(Connection connection, int id, int owner) throws SQLException;
}

` + POM + `static String check(Remover remover) throws SQLException {
    try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
        connection.createStatement().execute("CREATE TABLE notatki (id INT PRIMARY KEY, wlasciciel INT); INSERT INTO notatki VALUES (1, 7), (2, 7), (3, 8)");
        remover.remove(connection, 1, 7); // moja
        remover.remove(connection, 3, 7); // cudza, ma zostać
        List<String> left = texts(connection, "SELECT id FROM notatki ORDER BY id");
        return left.equals(List.of("2", "3")) ? "dobrze" : "BŁĄD, zostało " + left;
    }
}

`, `System.out.println(check((c, id, owner) -> update(c, "DELETE FROM notatki WHERE id = ? AND wlasciciel = ?", id, owner))); // dobrze
System.out.println(check((c, id, owner) -> update(c, "DELETE FROM notatki WHERE id = ?", id)));                             // znikła cudza
System.out.println(check((c, id, owner) -> update(c, "DELETE FROM notatki")));                                              // znikło wszystko`) },
    28: { prompt: 'Wyczyść wszystkie tabele między testami, nie znając kolejności kluczy obcych.', hint: 'W H2: SET REFERENTIAL_INTEGRITY FALSE, TRUNCATE każdej tabeli, TRUE.', solution: M(KZ, `List<String> tables = texts(connection, "SELECT table_name FROM information_schema.tables WHERE table_schema = 'PUBLIC' ORDER BY table_name");
try {
    update(connection, "DELETE FROM klienci");
} catch (SQLException e) {
    System.out.println("w złej kolejności: " + e.getSQLState()); // 23503
}
update(connection, "SET REFERENTIAL_INTEGRITY FALSE"); // tylko w bazie testowej!
for (String table : tables) update(connection, "TRUNCATE TABLE " + table);
update(connection, "SET REFERENTIAL_INTEGRITY TRUE");
for (String table : tables) System.out.println(table.toLowerCase() + ": " + number(connection, "SELECT COUNT(*) FROM " + table));
// w PostgreSQL: TRUNCATE klienci, zamowienia RESTART IDENTITY CASCADE`, POM) },
    29: { prompt: 'Zwróć odpowiedzi HTTP dla usuwania zamówienia: 204, 404 albo 409, gdy już wysłane.', hint: 'Zasada w WHERE. Przy zerze sprawdź, dlaczego.', solution: M("CREATE TABLE zamowienia (nr INT PRIMARY KEY, stan VARCHAR(10)); INSERT INTO zamowienia VALUES (1, 'nowe'), (2, 'wyslane');", `for (int id : new int[]{1, 1, 2}) System.out.println("DELETE /zamowienia/" + id + " -> " + delete(connection, id)); // 204, 404, 409`, POM + `static int delete(Connection connection, int id) throws SQLException {
    if (update(connection, "DELETE FROM zamowienia WHERE nr = ? AND stan = 'nowe'", id) == 1) return 204; // brak treści
    return texts(connection, "SELECT nr FROM zamowienia WHERE nr = ?", id).isEmpty() ? 404 : 409;
}

`) },
    30: { prompt: 'Złóż usuwanie konta: hasło, kosz na 14 dni, przywrócenie, a potem trwałe usunięcie z sesjami i zamazaniem płatności.', hint: 'Cztery metody. Sprzątanie działa w jednej transakcji i można je bezpiecznie powtórzyć.', solution: M(`CREATE TABLE konta (id INT PRIMARY KEY, email VARCHAR(20), haslo VARCHAR(20), usuniete_o TIMESTAMP); INSERT INTO konta VALUES (1, 'ala@x.pl', 'a', NULL), (2, 'olek@x.pl', 'o', NULL);
CREATE TABLE sesje (konto INT REFERENCES konta(id)); INSERT INTO sesje VALUES (1), (1), (2);
CREATE TABLE platnosci (nr INT PRIMARY KEY, konto INT REFERENCES konta(id) ON DELETE SET NULL, kwota INT); INSERT INTO platnosci VALUES (100, 1, 50), (101, 2, 70);`, `LocalDateTime day = LocalDateTime.of(2030, 3, 1, 12, 0);
System.out.println("złe hasło: " + close(connection, 1, "x", day));             // false
System.out.println("Ala usuwa: " + close(connection, 1, "a", day));             // true
System.out.println("Olek usuwa: " + close(connection, 2, "o", day));            // true
System.out.println("Olek wraca: " + reopen(connection, 2, day.plusDays(13)));   // true
System.out.println("Ala za późno: " + reopen(connection, 1, day.plusDays(15))); // false
System.out.println("sprzątanie: " + purge(connection, day.plusDays(15)) + ", ponownie: " + purge(connection, day.plusDays(15))); // 1, 0
System.out.println("konta " + texts(connection, "SELECT email FROM konta") + ", płatności " + texts(connection, "SELECT nr || ' ' || kwota || ' ' || COALESCE(CAST(konto AS VARCHAR), 'bez konta') FROM platnosci ORDER BY nr"));`, POM + `static boolean close(Connection connection, int id, String password, LocalDateTime now) throws SQLException {
    connection.setAutoCommit(false);
    // w prawdziwym programie hasło sprawdza BCrypt w Javie, w bazie leży tylko skrót
    boolean closed = update(connection, "UPDATE konta SET usuniete_o = ? WHERE id = ? AND haslo = ? AND usuniete_o IS NULL", now, id, password) == 1;
    if (closed) update(connection, "DELETE FROM sesje WHERE konto = ?", id); // od razu wylogowane wszędzie
    connection.commit();
    return closed;
}

static boolean reopen(Connection connection, int id, LocalDateTime now) throws SQLException {
    boolean reopened = update(connection, "UPDATE konta SET usuniete_o = NULL WHERE id = ? AND usuniete_o >= ?", id, now.minusDays(14)) == 1;
    connection.commit();
    return reopened;
}

static int purge(Connection connection, LocalDateTime now) throws SQLException {
    int deleted = update(connection, "DELETE FROM konta WHERE usuniete_o < ?", now.minusDays(14)); // płatności dostają konto = NULL
    connection.commit();
    return deleted;
}

`) },
  },
  quiz: {
    1: Q('C', 'Co zwraca executeUpdate() po DELETE?', ['true, gdy coś usunięto', 'Usunięte wiersze', 'Liczbę usuniętych wierszy', 'Liczbę wierszy, które zostały'], 'Tak samo jak przy UPDATE. Samych danych już nie odczytasz, więc jeśli są potrzebne, pobierz je przed usunięciem.'),
    2: Q('A', 'Co robi DELETE FROM klienci bez WHERE?', ['Usuwa wszystkie wiersze, tabela zostaje', 'Usuwa całą tabelę razem z kolumnami', 'Zgłasza błąd składni', 'Usuwa pierwszy wiersz'], 'Pusta tabela dalej istnieje. Razem z definicją usuwa ją dopiero DROP TABLE.'),
    3: Q('D', 'Usuwasz drugi raz ten sam wiersz. Co się stanie?', ['SQLException, bo wiersza już nie ma', 'Zniknie następny wiersz', 'Wiersz wróci', 'Wynik 0 i żadnego błędu'], 'Warunek do niczego nie pasuje, a to dla bazy zwykła sytuacja. Dlatego usuwanie można bezpiecznie powtórzyć po zerwaniu sieci.'),
    4: Q('B', 'Czym jest soft delete, czyli kosz?', ['Usunięciem z opóźnieniem jednej minuty', 'Wpisaniem daty usunięcia, a wiersz zostaje', 'Usunięciem w transakcji', 'Przeniesieniem wiersza do pliku na dysku'], 'To zwykły UPDATE. O tym, że wiersz jest „usunięty”, wie tylko program, bo to on pomija go w zapytaniach.'),
    5: Q('C', 'Co daje kosz, czego nie da zwykły DELETE?', ['Mniejszą tabelę', 'Szybsze zapytania', 'Łatwe cofnięcie pomyłki', 'Zgodność z żądaniem usunięcia danych'], 'Wystarczy wyczyścić datę usunięcia. Po DELETE i commit() zostaje tylko odtwarzanie z kopii zapasowej.'),
    6: Q('D', 'Jaka jest cena kosza?', ['Nie da się go opróżnić', 'Nie działa z kluczem głównym', 'Wymaga osobnego serwera', 'Każdy odczyt musi pomijać usunięte'], 'Jedno zapomniane WHERE i usunięte dane wracają na ekran albo do raportu. Tabela też rośnie, dopóki nikt nie sprząta.'),
    7: DE('B', 'Co wypisze:', ['0', '1', '3', '2'], 'Tylko Olek jest z Radomia. Ewa ma w mieście NULL, więc nie pasuje.', "DELETE FROM klienci WHERE miasto = 'Radom'", [KLI]),
    8: DE('A', 'Co wypisze:', ['1', '2', '0', '3'], 'Pasuje tylko Olek. Dla Ewy NULL <> \'Gdynia\' daje „nie wiadomo”, a DELETE bierze tylko pewną prawdę.', "DELETE FROM klienci WHERE miasto <> 'Gdynia'", [KLI]),
    9: DE('D', 'Co wypisze:', ['1', '3', 'Błąd', '0'], 'Porównanie = NULL nigdy nie jest prawdą. Braku wartości szuka się przez IS NULL.', 'DELETE FROM klienci WHERE miasto = NULL', [KLI]),
    10: DE('C', 'Kolumna klient to zwykły klucz obcy do klienci. Co się stanie?', ['Wypisze 1', 'Wypisze 3', 'SQLException, klient ma zamówienia', 'Wypisze 0'], 'Zamówienia 10 i 11 wskazywałyby na nikogo, więc baza odmawia z kodem 23503 i nic nie znika.', 'DELETE FROM klienci WHERE id = 1', [KLI, ZAM], { ocz: 'BLAD 23503' }),
    11: DE('B', 'Kolumna klient to zwykły klucz obcy do klienci. Co wypisze:', ['0', '1', 'Błąd', '2'], 'Ewa nie ma zamówień, więc nic nie broni jej wiersza. Klucz obcy przeszkadza tylko wtedy, gdy ktoś na wiersz wskazuje.', 'DELETE FROM klienci WHERE id = 3', [KLI, ZAM]),
    12: DE('A', 'Kolumna klient ma ON DELETE CASCADE. Co wypisze:', ['1', '3', '2', 'Błąd'], 'Zniknął też komplet zamówień Ali, ale executeUpdate() liczy tylko wiersze z tabeli wymienionej w DELETE.', 'DELETE FROM klienci WHERE id = 1', [KLI, ZAMK]),
    13: PO('C', 'Kolumna klient ma ON DELETE CASCADE. Ile zamówień zostanie?', ['3', '0', '1', '2'], 'Zamówienia 10 i 11 należały do Ali i zniknęły razem z nią. Zostało zamówienie 12 Olka.', 'DELETE FROM klienci WHERE id = 1', 'SELECT COUNT(*) FROM zamowienia', [KLI, ZAMK]),
    14: PO('B', 'Kolumna klient ma ON DELETE SET NULL. Co wypisze:', ['1', 'null', 'Błąd', '0'], 'Zamówienie zostało, ale straciło wskazanie na klienta. Gdyby kolumna była NOT NULL, usunięcie by się nie udało.', 'DELETE FROM klienci WHERE id = 1', 'SELECT klient FROM zamowienia WHERE nr = 10', [KLI, ZAMN]),
    15: J('D', 'Co wypisze:', ['0', '1', '2', '3'], 'rollback() oddał wszystkie wiersze. Przed commit() nawet DELETE bez WHERE da się cofnąć.', 'connection.setAutoCommit(false);\nStatement statement = connection.createStatement();\nstatement.executeUpdate("DELETE FROM klienci");\nconnection.rollback();\nResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM klienci");\nrows.next();\nSystem.out.println(rows.getInt(1));', [KLI]),
    16: J('A', 'Kolumna email jest UNIQUE, a konto 2 leży w koszu. Co się stanie?', ['SQLException, adres zajęty', 'Wypisze 1', 'Wypisze 0', 'Stare konto zostanie zastąpione'], 'Dla bazy konto 2 to zwykły wiersz, który trzyma ten adres. O koszu wie tylko program.', 'System.out.println(connection.createStatement().executeUpdate(\n    "INSERT INTO konta VALUES (3, \'olek@x.pl\', TRUE)"));', [KOSZ], { ocz: 'BLAD 23505' }),
    17: J('B', 'Co wypisze:', ['1', '2', '0', 'Błąd'], 'UPDATE tylko zmienił flagę, więc oba wiersze dalej są w tabeli. Czynne policzyłbyś z WHERE aktywne.', 'Statement statement = connection.createStatement();\nstatement.executeUpdate("UPDATE konta SET aktywne = FALSE WHERE id = 1");\nResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM konta");\nrows.next();\nSystem.out.println(rows.getInt(1));', [KOSZ]),
    18: J('D', 'Co wypisze:', ['1', '2', '3', '4'], 'Usunięcie trójki nie cofa licznika numerów. Numer 3 już nie wróci i to jest w porządku.', 'Statement statement = connection.createStatement();\nstatement.execute("CREATE TABLE bilety (nr INT GENERATED ALWAYS AS IDENTITY, kto VARCHAR(10))");\nstatement.executeUpdate("INSERT INTO bilety (kto) VALUES (\'Ala\'), (\'Olek\'), (\'Ewa\')");\nstatement.executeUpdate("DELETE FROM bilety WHERE nr = 3");\nstatement.executeUpdate("INSERT INTO bilety (kto) VALUES (\'Jan\')");\nResultSet rows = statement.executeQuery("SELECT MAX(nr) FROM bilety");\nrows.next();\nSystem.out.println(rows.getInt(1));'),
    19: J('C', 'Zamówienie 13 nie ma klienta. Co wypisze:', ['1', '2', '0', 'Błąd'], 'Ewa nie ma zamówień, a mimo to zostaje. Lista z NULL sprawia, że NOT IN nigdy nie jest prawdą. Pomoże NOT EXISTS.', 'Statement statement = connection.createStatement();\nstatement.executeUpdate("INSERT INTO zamowienia VALUES (13, NULL, 5)");\nSystem.out.println(statement.executeUpdate(\n    "DELETE FROM klienci WHERE id NOT IN (SELECT klient FROM zamowienia)"));', [KLI, ZAM]),
    20: J('B', 'Co wypisze:', ['1', '2', '3', '0'], 'Parametr jest tekstem, nie kawałkiem SQL, więc apostrof w nim nic nie psuje. Pierwsze wywołanie nie trafia, a drugie i trzecie po jednym wierszu.', 'int deleted = 0;\ntry (PreparedStatement statement = connection.prepareStatement(\n        "DELETE FROM klienci WHERE imie = ?")) {\n    for (String name : new String[]{"x\' OR \'1\'=\'1", "Ala", "Ewa"}) {\n        statement.setString(1, name);\n        deleted += statement.executeUpdate();\n    }\n}\nSystem.out.println(deleted);', [KLI]),
    21: J('A', 'Co wypisze:', ['1 0 1', '1 1 1', '2', 'Błąd'], 'Wyniki są w kolejności addBatch(). Klienta 9 nie ma, więc w środku jest 0, a reszta paczki działa dalej.', 'PreparedStatement statement = connection.prepareStatement(\n    "DELETE FROM klienci WHERE id = ?");\nfor (int id : new int[]{1, 9, 3}) {\n    statement.setInt(1, id);\n    statement.addBatch();\n}\nfor (int count : statement.executeBatch()) System.out.println(count);', [KLI]),
    22: J('C', 'Co się stanie?', ['Wypisze 3', 'Usunie wiersze i wypisze true', 'SQLException, executeQuery() czeka na wiersze', 'Wypisze 0'], 'DELETE nie oddaje wierszy, więc potrzebuje executeUpdate(). H2 odmawia, zanim cokolwiek usunie.', 'ResultSet rows = connection.createStatement()\n    .executeQuery("DELETE FROM klienci");\nSystem.out.println(rows.next());', [KLI], { ocz: 'BLAD 90002' }),
    23: J('D', 'Kolumna klient to zwykły klucz obcy do klienci. Co wypisze:', ['1', '2', 'Błąd', '3'], 'Najpierw znikają 2 zamówienia Ali, potem ona sama. W tej kolejności klucz obcy nie ma czego bronić.', 'Statement statement = connection.createStatement();\nint orders = statement.executeUpdate("DELETE FROM zamowienia WHERE klient = 1");\nint customers = statement.executeUpdate("DELETE FROM klienci WHERE id = 1");\nSystem.out.println(orders + customers);', [KLI, ZAM]),
    24: J('A', 'Co wypisze:', ['Olek Ewa', 'Ala Olek Ewa', 'Ala', 'Błąd'], 'Zniknął tylko klient 1. Pozostałe wiersze zachowują swoje numery i dane.', 'Statement statement = connection.createStatement();\nstatement.executeUpdate("DELETE FROM klienci WHERE id < 2");\nResultSet rows = statement.executeQuery("SELECT imie FROM klienci ORDER BY id");\nwhile (rows.next()) System.out.println(rows.getString(1));', [KLI]),
    25: Q('B', 'Co zrobić, zanim uruchomisz DELETE na prawdziwej bazie?', ['Wyłączyć klucze obce', 'SELECT z tym samym warunkiem', 'Usunąć stare kopie zapasowe', 'Zmienić nazwę tabeli'], 'Zobaczysz, które wiersze znikną i ile ich jest. Potem BEGIN, DELETE, porównanie liczby i dopiero commit.'),
    26: Q('C', 'Usunięto o 5000 wierszy za dużo, a commit() już był. Co zostaje?', ['rollback()', 'Drugi DELETE z odwrotnym warunkiem', 'Odtworzenie z kopii zapasowej', 'Ponowne połączenie z bazą'], 'Po zatwierdzeniu transakcji nie ma czego cofać. Dane odzyskuje się na osobnej bazie z kopii i dokłada tylko brakujące wiersze.'),
    27: Q('A', 'Kiedy zwykły klucz obcy jest lepszy od CASCADE?', ['Gdy znikające dane są cenne, np. faktury', 'Gdy tabela jest mała', 'Gdy dzieci to pozycje koszyka', 'Nigdy, CASCADE jest wygodniejszy'], 'Odmowa zmusza do świadomej decyzji. CASCADE skasowałby faktury po cichu, przy okazji usuwania klienta.'),
    28: Q('D', 'Gdzie ON DELETE CASCADE pasuje najlepiej?', ['Klient i jego faktury', 'Dział i jego pracownicy', 'Autor i jego książki', 'Koszyk i pozycje koszyka'], 'Pozycja koszyka bez koszyka nie ma sensu. Pracownicy, książki i faktury żyją własnym życiem.'),
    29: Q('B', 'Usunięto autora, a wpisy na forum mają zostać z podpisem „konto usunięte”. Co wybrać?', ['ON DELETE CASCADE', 'ON DELETE SET NULL', 'Zwykły klucz obcy', 'Brak klucza obcego'], 'Wpis z autorem NULL program pokaże jako „konto usunięte”. Kolumna z autorem musi pozwalać na NULL.'),
    30: Q('C', 'Usuwasz projekt, zadania i komentarze bez CASCADE. W jakiej kolejności?', ['Projekt, zadania, komentarze', 'Dowolnej, bo to jedna transakcja', 'Komentarze, zadania, projekt', 'Zadania, projekt, komentarze'], 'Zawsze od tych, na które nikt nie wskazuje. Transakcja nie zmienia kolejności, klucz obcy sprawdzany jest zwykle po każdym poleceniu.'),
    31: Q('A', 'Zadania usunięte, a przy projekcie wyskoczył błąd. Bez transakcji zostaje:', ['Projekt bez zadań', 'Wszystko jak przed usunięciem', 'Zadania bez projektu', 'Pusta baza'], 'Przy auto-commit pierwszy DELETE jest już zatwierdzony. W transakcji rollback() oddałby zadania.'),
    32: Q('D', 'Program sprawdza, że klient nie ma zamówień, a potem go usuwa. Co może pójść źle?', ['Nic, wcześniejsze sprawdzenie zawsze wystarczy', 'SELECT zablokuje całą tabelę', 'DELETE zapomni o wyniku SELECT', 'Zamówienie wpadnie między sprawdzeniem a usunięciem'], 'Zwykły klucz obcy wtedy odmówi, a CASCADE skasuje świeże zamówienie. Najprościej spróbować usunąć i obsłużyć odmowę 23503.'),
    33: Q('B', 'Kod błędu 23503 przy DELETE. Co pokazać użytkownikowi?', ['„Błąd 500, spróbuj ponownie za kilka minut”', '„Nie można usunąć, są powiązane zamówienia”', '„Usunięto”', 'Pełną treść wyjątku z nazwami tabel'], 'To zwykła reguła, nie awaria. Treść wyjątku zostaw w logu, bo zdradza budowę bazy.'),
    34: Q('A', 'Formularz „usuń” przysłał numer notatki. Jak nie usunąć cudzej?', ['Dodać właściciela z sesji do WHERE', 'Ukryć przycisk przy cudzych notatkach', 'Przysłać też numer właściciela', 'Używać długich numerów'], 'Numer w żądaniu każdy może podmienić. Warunek AND wlasciciel = ? sprawdza to baza, w tym samym poleceniu.'),
    35: Q('C', 'Ktoś próbuje usunąć cudzą notatkę. Czemu lepiej odpowiedzieć 404 niż 403?', ['Bo 403 jest wolniejsze', 'Bo 403 nie działa z DELETE', '403 zdradza, że taka notatka istnieje', 'Bo 404 usuwa notatkę z pamięci przeglądarki'], 'Zgadujący numery nie dowie się nawet, które są zajęte. W logu możesz zapisać prawdziwy powód.'),
    36: Q('D', 'Co oznacza odpowiedź HTTP 204 po DELETE?', ['Nie znaleziono', 'Usuwanie trwa', 'Brak uprawnień', 'Udało się, treści nie ma'], 'Usuniętego zasobu nie ma co odsyłać. Gdy praca dopiero ruszy w tle, pasuje 202.'),
    37: Q('B', 'Drugie takie samo żądanie DELETE dostało 404. Czy usuwanie jest idempotentne?', ['Nie, bo kody się różnią', 'Tak, bo stan po obu jest ten sam', 'Nie, idempotentny jest tylko GET', 'Tylko gdy użyto kosza'], 'Idempotentność dotyczy skutku, a nie kodu odpowiedzi. Po jednym i po pięciu żądaniach zasobu nie ma.'),
    38: Q('C', 'Czemu usuwania nie wolno podpiąć pod zwykły link (GET)?', ['Link jest za krótki', 'GET nie przyjmuje numeru', 'Robot lub podgląd strony otworzy go sam', 'Przeglądarka blokuje takie linki'], 'GET ma tylko czytać. Znane są przypadki, gdy robot wyszukiwarki „przeklikał” wszystkie linki usuń.'),
    39: Q('A', 'Czemu lepiej trzymać datę usunięcia niż flagę true/false?', ['Wiadomo, kiedy opróżnić kosz', 'Data zajmuje mniej miejsca', 'Flagi nie da się zmienić z powrotem', 'Data działa bez WHERE'], 'NULL znaczy „czynny”, a data mówi, od kiedy wiersz leży w koszu. Flaga nie pozwoli usunąć „starszych niż 30 dni”.'),
    40: Q('D', 'Kosz ma się sam opróżniać po 30 dniach. Jak to zrobić?', ['Ustawić limit wielkości tabeli', 'Liczyć na sterownik JDBC', 'Usuwać przy każdym SELECT', 'Uruchamiać co noc DELETE z datą w warunku'], 'Baza sama nie sprząta. Zadanie okresowe usuwa wiersze ze starą datą usunięcia, najlepiej porcjami.'),
    41: Q('B', 'Jak sprawić, by nikt nie zapomniał o WHERE usuniety_o IS NULL?', ['Komentarzem w kodzie', 'Widokiem, z którego czyta program', 'Nazwą tabeli z dużej litery', 'Dodatkowym indeksem'], 'Widok ma warunek w środku. W Hibernate podobnie działa @SQLRestriction albo wbudowane @SoftDelete.'),
    42: Q('C', 'Ala usunęła konto do kosza i rejestruje się znowu. E-mail jest UNIQUE. Najlepsze wyjście?', ['Usunąć UNIQUE z tabeli', 'Poprosić ją o podanie innego adresu', 'UNIQUE tylko dla czynnych kont', 'Wyłączyć rejestrację na 30 dni'], 'W PostgreSQL to indeks UNIQUE z WHERE. Bez UNIQUE powstałyby dwa czynne konta z tym samym adresem.'),
    43: Q('A', 'Przywracasz konto z kosza, a adres ma już nowe konto. Co się stanie przy UNIQUE dla czynnych?', ['Baza odmówi z kodem 23505', 'Konta się połączą', 'Nowe konto trafi do kosza', 'Oba będą czynne'], 'UPDATE też łamie UNIQUE. Poproś o inny adres albo zaproponuj połączenie kont.'),
    44: Q('D', 'Klient w koszu, a ktoś dodaje mu zamówienie. Co zrobi klucz obcy?', ['Odmówi', 'Przywróci klienta', 'Wpisze NULL', 'Przepuści, bo wiersz istnieje'], 'Klucz obcy sprawdza tylko, czy wiersz jest w tabeli. Kosz musi sprawdzić program, np. warunkiem w INSERT … SELECT.'),
    45: Q('B', 'Czy przeniesienie do kosza spełnia żądanie usunięcia danych osobowych?', ['Tak, bo program ich nie pokazuje', 'Nie, bo dane nadal są w bazie', 'Tak, po odświeżeniu strony', 'Tak, jeśli kosz ma indeks'], 'Każdy z dostępem do bazy dalej je przeczyta. Trzeba je naprawdę usunąć albo trwale zamazać.'),
    46: Q('C', 'Klient żąda usunięcia danych, ale prawo każe trzymać faktury. Co zrobić?', ['Odmówić, bo prawo zabrania usuwać dane', 'Usunąć też faktury, bo są w nich dane', 'Usunąć resztę, a faktury trzymać tyle, ile trzeba', 'Przenieść wszystko do kosza'], 'Dane, na które nie ma podstawy, znikają od razu. Zakres i czas dla faktur ustala prawnik lub księgowość.'),
    47: Q('A', 'Zamazanie danych polega na:', ['Nadpisaniu ich wartościami, które nic nie mówią', 'Ukryciu kolumny w widoku', 'Zmianie nazwy tabeli', 'Zaszyfrowaniu hasłem znanym programowi'], 'Np. imię „usunięty”, e-mail „usuniety-17”. Jeśli da się to odwrócić, dane nadal są osobowe.'),
    48: Q('D', 'Dane usunięte z bazy są jeszcze w:', ['Definicji tabeli i nazwach jej kolumn', 'Sterowniku JDBC do czasu restartu', 'Kluczu głównym', 'Kopiach zapasowych, logach i pamięci podręcznej'], 'Dlatego kopie mają termin ważności, a do logów nie wpisuje się danych osobowych.'),
    49: Q('B', 'Tabela ma 50 milionów starych logów do usunięcia. Jak?', ['Jednym DELETE w południe', 'Porcjami, z commit() po każdej', 'Po jednym wierszu z Javy', 'Usuwając indeksy razem z danymi'], 'Jeden wielki DELETE długo trzyma blokady i zapełnia dziennik bazy. Porcje pozwalają innym pracować i dają się przerwać.'),
    50: Q('C', 'Jak w PostgreSQL usunąć najwyżej 1000 wierszy naraz?', ['DELETE … LIMIT 1000', 'DELETE TOP 1000', 'WHERE id IN (SELECT id … LIMIT 1000)', 'setMaxRows(1000)'], 'DELETE nie ma tam LIMIT, ale podzapytanie już tak. setMaxRows() ogranicza tylko odczytywane wiersze.'),
    51: Q('A', 'Pętla usuwa porcjami. Kiedy skończyć?', ['Gdy executeUpdate() odda 0', 'Po 10 powtórzeniach', 'Gdy poleci wyjątek', 'Po minucie'], 'Zero znaczy, że nie ma już pasujących wierszy. Liczby powtórzeń nie zgadniesz, bo danych przybywa.'),
    52: Q('D', 'Logi trzymasz według miesięcy i usuwasz całe miesiące. Co jest najszybsze?', ['DELETE z indeksem na dacie', 'DELETE po jednym dniu', 'UPDATE z datą usunięcia', 'Usunięcie całej partycji'], 'Tabela podzielona na części pozwala wyrzucić miesiąc jednym poleceniem, bez przeglądania wierszy.'),
    53: Q('B', 'Usuwanie klienta trwa 20 s, a zamówień jest 10 milionów. Czego brakuje?', ['Klucza głównego klientów', 'Indeksu na zamowienia.klient', 'Większej puli połączeń', 'Kolumny z datą'], 'Baza musi sprawdzić, czy ktoś wskazuje na klienta. PostgreSQL nie zakłada takiego indeksu sam.'),
    54: Q('C', 'Czym TRUNCATE różni się od DELETE bez WHERE?', ['Usuwa też definicję tabeli', 'Pozwala podać warunek', 'Opróżnia tabelę naraz, zamiast po wierszu', 'Zostawia ostatni wiersz'], 'Dlatego jest szybki. Bierze za to mocną blokadę i zwykle nie działa, gdy inne tabele wskazują na tę.'),
    55: Q('A', 'Czy TRUNCATE da się cofnąć?', ['W PostgreSQL tak, w MySQL nie', 'Nigdzie', 'Wszędzie', 'Tylko przy pustej tabeli'], 'W MySQL i Oracle TRUNCATE zatwierdza transakcję od razu. Sprawdź to dla swojej bazy, zanim zaufasz rollback().'),
    56: Q('D', 'Po DELETE miliona wierszy plik bazy PostgreSQL nie zmalał. Dlaczego?', ['DELETE tylko oznaczył wiersze jako kosz', 'Zabrakło commit(), więc nic nie zniknęło', 'Dane są w koszu', 'Miejsce zostało do użycia przez nowe wiersze'], 'Porządkuje je VACUUM. Dysk zwykle oddaje dopiero VACUUM FULL, który na ten czas blokuje tabelę.'),
    57: Q('B', 'Usuwasz zdjęcie z bazy i z dysku. Co najpierw?', ['Plik, potem wiersz', 'Wiersz z commit(), potem plik', 'Kolejność nie ma znaczenia przy transakcji', 'Oba w jednym poleceniu SQL'], 'Po błędzie zostanie najwyżej zbędny plik, który posprząta zadanie nocne. Odwrotnie miałbyś wpis wskazujący na nic.'),
    58: Q('C', 'Jeden kupon, dwie osoby i DELETE FROM kupony WHERE kod = ?. Kto dostaje rabat?', ['Obie', 'Żadna', 'Ta, której wynik to 1', 'Ta, która zapytała pierwsza przez SELECT'], 'Druga czeka na pierwszą, a potem nie ma już czego usunąć i dostaje 0. Osobny SELECT wpuściłby obie.'),
    59: Q('A', 'Ty usuwasz wiersz, a ktoś go w tej chwili zmienia. Co się stanie?', ['Drugi poczeka na koniec pierwszej transakcji', 'Oba polecenia zginą', 'Wiersz się podwoi', 'Baza zapyta, kto ma rację'], 'Zmiana i usunięcie blokują ten sam wiersz. Jeśli usunięcie wygra, późniejszy UPDATE zmieni 0 wierszy.'),
    60: Q('D', 'Marek otworzył formularz klienta, Ola go w tym czasie usunęła. Marek zapisuje. Co zwróci UPDATE?', ['1', 'Błąd składni', '-1', '0'], 'Wiersza nie ma. Powiedz Markowi, że klient został usunięty, zamiast pisać „zapisano”.'),
    61: Q('B', 'Jak zapisać w historii treść usuniętego wiersza?', ['Odczytać ją zwykłym SELECT zaraz po DELETE', 'INSERT … SELECT przed DELETE, w jednej transakcji', 'Z wyniku executeUpdate()', 'Z treści wyjątku'], 'Po usunięciu nie ma skąd jej wziąć. Transakcja pilnuje, żeby nie było wpisu bez usunięcia ani odwrotnie.'),
    62: Q('C', 'Jak w PostgreSQL dostać usunięte wiersze jednym poleceniem?', ['getGeneratedKeys() bez parametrów', 'SELECT DELETED', 'DELETE … RETURNING *', 'executeUpdate(true)'], 'Uruchamiasz to przez executeQuery() i czytasz jak SELECT. Przydaje się do historii i do kolejek zadań.'),
    63: Q('A', 'Archiwizacja: kopiujesz stare wiersze i usuwasz je. Czemu w jednej transakcji?', ['Żeby po awarii nic nie zginęło ani się nie powtórzyło', 'Żeby kopiowanie działało szybciej', 'Bo INSERT … SELECT nie działa przy auto-commit', 'Żeby archiwum miało te same numery'], 'Bez niej po awarii między krokami dane są w obu tabelach. Przy odwrotnej kolejności nie ma ich nigdzie.'),
    64: Q('D', 'Archiwizacja: DELETE … WHERE stan = \'zamkniete\' po skopiowaniu. Co jest ryzykowne?', ['Zbyt wolne wyszukiwanie po tekście', 'Brak ORDER BY', 'Nic', 'Usunie też wiersz zamknięty po kopiowaniu'], 'Między poleceniami mógł przybyć nowy zamknięty wiersz. Usuwaj po numerach, które naprawdę są w archiwum.'),
    65: Q('B', 'Chcesz usunąć powtórzone adresy i zostawić najstarszy wpis. Co usuwasz?', ['WHERE id = MIN(id)', 'WHERE id NOT IN (SELECT MIN(id) … GROUP BY email)', 'WHERE email IN (SELECT email … HAVING COUNT(*) > 1)', 'GROUP BY email'], 'Podzapytanie wybiera po jednym numerze na adres. Reszta to powtórki. Na koniec załóż UNIQUE, żeby nie wróciły.'),
    66: Q('C', 'Chcesz usunąć klientów bez zamówień. Który warunek jest bezpieczny także przy NULL?', ['id NOT IN (SELECT klient …)', 'id <> ANY (SELECT klient …)', 'NOT EXISTS (SELECT 1 … WHERE z.klient = k.id)', 'id IS NOT NULL'], 'NOT IN z choć jednym NULL na liście nie usunie nikogo. <> ANY usunie prawie wszystkich.'),
    67: Q('A', 'Zaznaczono 3 pozycje do usunięcia. Jak zrobić to jednym poleceniem?', ['WHERE id IN (?, ?, ?)', 'WHERE id = ? OR ?', 'WHERE id IN ("1,2,3")', 'Trzy średniki w jednym tekście'], 'Tyle znaków zapytania, ile numerów. Dla pustej listy zakończ wcześniej, bo IN () zwykle jest błędem.'),
    68: Q('D', 'Usunięto pozycję 2 z listy 1, 2, 3, 4. Co zrobić, by numery były po kolei?', ['Nic, baza przesunie je sama', 'Usunąć też 3 i 4', 'Dodać pustą pozycję 2', 'Odjąć 1 pozycjom większym od 2'], 'Zrób to w tej samej transakcji. Jeśli liczy się tylko kolejność, dziura w niczym nie przeszkadza.'),
    69: Q('B', 'Numery faktur mają być bez dziur. Czy IDENTITY i DELETE to dobry pomysł?', ['Tak, dziury same znikają', 'Nie, numer nadaj osobno, a faktury nie usuwaj', 'Tak, po TRUNCATE', 'Tak, jeśli usuwasz tylko ostatnią'], 'Dziury robi też wycofany INSERT. Błędną fakturę się koryguje, a nie kasuje.'),
    70: Q('C', 'Kiedy zamiast usuwać lepiej zmienić status?', ['Gdy tabela jest mała i szybko się ją czyta', 'Dla wygasłych sesji i jednorazowych linków', 'Gdy to zdarzenie, które miało miejsce, np. płatność', 'Dla danych testowych'], 'Anulowane zamówienie nadal było złożone. Status „anulowane” mówi prawdę, a brak wiersza ją ukrywa.'),
    71: Q('A', 'Jak wylogować osobę ze wszystkich urządzeń oprócz bieżącego?', ['DELETE … WHERE konto = ? AND kod <> ?', 'DELETE … WHERE konto = ?', 'DELETE … WHERE kod = ?', 'TRUNCATE sesje'], 'Warunek zostawia sesję, z której przyszło żądanie. Bez niego osoba wylogowałaby też siebie.'),
    72: Q('D', 'Użytkownik zmienił hasło. Co usunąć?', ['Konto i założyć je od nowa', 'Historię jego zamówień i logowań', 'Nic', 'Jego pozostałe sesje i linki do zmiany hasła'], 'Jeśli ktoś ukradł sesję, straci dostęp. Stary link też nie może już działać.'),
    73: Q('B', 'Wygasłe sesje leżą w tabeli, bo sprzątanie działa raz na dobę. Czy ktoś się na nie zaloguje?', ['Tak, do czasu sprzątania', 'Nie, jeśli odczyt sprawdza datę ważności', 'Nie, baza je ukrywa', 'Tak, ale tylko administrator'], 'O ważności decyduje warunek przy odczycie. DELETE tylko robi porządek.'),
    74: Q('C', 'Przed testem DELETE FROM klienci daje 23503. Jak posprzątać?', ['Uruchomić test drugi raz', 'Usunąć klucze obce z projektu', 'Najpierw usunąć zamówienia', 'Złapać wyjątek i iść dalej'], 'Od dzieci do rodziców. W PostgreSQL wystarczy TRUNCATE … CASCADE, ale tylko na bazie testowej.'),
    75: Q('A', 'Test metody deleteNote ma w tabeli jedną notatkę. Czego nie wykryje?', ['Braku WHERE', 'Literówki w nazwie tabeli', 'Braku połączenia', 'Złego typu parametru'], 'Po usunięciu wszystkiego też zostanie zero wierszy. Dodaj drugą notatkę i cudzą, a potem sprawdź, że zostały.'),
    76: Q('D', 'Który komunikat przed usunięciem jest najlepszy?', ['„Czy na pewno chcesz to zrobić?”', '„Wykonać wybraną operację?”', '„OK?”', '„Usunąć projekt Sklep i 42 zadania?”'], 'Konkret pozwala zauważyć pomyłkę. „Czy na pewno” każdy klika bez czytania.'),
    77: Q('B', 'Co jest wygodniejsze dla ludzi niż pytanie „czy na pewno”?', ['Dwa takie pytania', 'Przycisk „Cofnij” po usunięciu', 'Brak przycisku usuń', 'Usuwanie dopiero w nocy'], 'Kosz robi to tanio: „Cofnij” tylko czyści datę usunięcia. Pytanie zostaw dla rzeczy nieodwracalnych.'),
    78: Q('C', 'Konto bazy, z którego korzysta program, nie ma prawa do DELETE na fakturach. Po co?', ['Żeby zapytania były krótsze', 'Bo DELETE jest wolniejszy niż zmiana statusu', 'Błąd ani włamanie do programu ich nie skasuje', 'Żeby działał CASCADE'], 'Każde konto dostaje tylko to, czego potrzebuje. Zasady w kodzie da się ominąć, uprawnień w bazie nie tak łatwo.'),
    79: Q('A', 'Usuwasz encję przez repozytorium Spring Data: deleteById(99), a wiersza nie ma. Od Spring Data 3:', ['Nic się nie dzieje', 'Zwraca false', 'Tworzy pusty wiersz', 'Rzuca SQLException'], 'Dawniej leciał EmptyResultDataAccessException. Jeśli chcesz oddać 404, najpierw sprawdź, czy wiersz jest.'),
    80: Q('D', 'cascade = CascadeType.REMOVE w JPA a ON DELETE CASCADE w bazie. Różnica?', ['Żadna, to dwie nazwy tego samego', 'JPA działa tylko w bazach testowych', 'Baza usuwa wolniej', 'JPA wczytuje dzieci i usuwa je po jednym'], 'Przy tysiącu dzieci to tysiąc poleceń. Baza zrobi to sama, ale nie uruchomi metod @PreRemove.'),
    81: Q('B', 'orphanRemoval = true w JPA. Usuwasz pozycję z listy zamówienia. Co zrobi Hibernate?', ['Tylko zapomni o niej w Javie', 'Usunie jej wiersz z bazy', 'Usunie całe zamówienie', 'Przeniesie ją do kosza'], 'Pozycja bez zamówienia jest „sierotą”. Bez tego ustawienia sama zmiana listy nie kasuje wiersza.'),
    82: Q('C', 'Usuwanie klienta zwolniło, odkąd dodano 8 indeksów. Dlaczego?', ['DELETE nie używa indeksów', 'Indeksy zajęły całą pamięć', 'Wpis trzeba usunąć też z indeksów', 'Indeksy blokują klucz główny'], 'Indeks przyspiesza znalezienie wiersza, ale każdy trzeba potem uporządkować. Nieużywane indeksy tylko kosztują.'),
    83: Q('A', 'W tabeli 95% wierszy leży w koszu. Co pomoże zapytaniom o czynne?', ['Indeks tylko na czynnych i opróżnianie kosza', 'Więcej kolumn z datą', 'SELECT * zamiast wymieniania nazw kolumn', 'Częstszy commit()'], 'Taki indeks jest mały, bo pomija kosz. W PostgreSQL to CREATE INDEX … WHERE usuniety_o IS NULL.'),
    84: Q('D', 'Usunięto produkt, a w wyszukiwarce sklepu nadal jest. Skąd?', ['DELETE działa z opóźnieniem', 'Baza go przywróciła', 'Zabrakło indeksu', 'Wyszukiwarka ma własną kopię danych'], 'Po usunięciu z bazy trzeba usunąć też kopie: wyszukiwarkę, pamięć podręczną i pliki.'),
    85: Q('B', 'W transakcji usuwasz wiersz i od razu wysyłasz e-mail „usunięto”. Co jest źle?', ['E-mail może wyjść dopiero po zamknięciu połączenia', 'rollback() nie cofnie wysłanego e-maila', 'Nic', 'DELETE musi być po e-mailu'], 'Najpierw commit(), potem wiadomość. Pewniejszy sposób to zapis zadania „wyślij” w tej samej transakcji.'),
    86: Q('C', 'Który typ warunku zagraża najbardziej, gdy wartość jest pusta?', ['WHERE id = ?', 'WHERE kod = ? AND konto = ?', "WHERE nazwa LIKE ? || '%'", 'WHERE id = ? AND stan = ?'], 'Dla pustego tekstu wzorzec to samo %, które pasuje do wszystkich niepustych nazw. Sprawdź wartość przed DELETE.'),
    87: Q('A', 'Skrypt buduje warunek tylko wtedy, gdy podano filtr. Co przy braku filtra?', ['DELETE bez WHERE usunie wszystko', 'Baza poprosi o filtr', 'Wynik będzie 0', 'JDBC doda WHERE FALSE'], 'Brak filtra ma kończyć program błędem. Pomaga też limit liczby usuwanych wierszy i rollback().'),
    88: Q('D', 'W aplikacji testowej usuwasz tabelę klientów, a znikają prawdziwi klienci. Jak temu zapobiec?', ['Czytać uważniej polecenia przed wysłaniem', 'Usuwać tylko wtedy, gdy ktoś patrzy', 'Zmienić kolory konsoli', 'Osobne konta i hasła dla każdego środowiska'], 'Testy nie powinny znać hasła do prawdziwej bazy. Wtedy pomyłka w adresie kończy się odmową.'),
    89: Q('B', 'Jak nazwać metodę, która tylko ustawia datę usunięcia?', ['delete()', 'moveToTrash()', 'remove2()', 'updateDate()'], 'Nazwa ma mówić, że dane zostają. Po delete() ktoś uzna, że dane osobowe zniknęły.'),
    90: Q('C', 'Metoda delete zwraca boolean. Co ma znaczyć false?', ['Baza nie działa', 'Usunięto kilka wierszy', 'Nie było czego usunąć', 'Transakcja trwa'], 'Awarię zgłasza wyjątek. Dzięki temu wywołujący nie pomyli „nie ma” z „nie wiadomo”.'),
    91: Q('A', 'Rekrutacja: „soft delete czy hard delete?”', ['Zależy: cofanie i historia albo prawdziwe usunięcie', 'Zawsze soft, bo nic nie ginie', 'Zawsze hard, bo jest krótszy', 'To dwie nazwy tego samego'], 'Dobra odpowiedź wymienia koszty kosza: warunek wszędzie, UNIQUE, rosnącą tabelę i dane osobowe.'),
    92: Q('D', 'Rekrutacja: „DELETE, TRUNCATE i DROP”. Co robi DROP?', ['Usuwa wybrane wiersze', 'Usuwa wszystkie wiersze', 'Usuwa tylko indeksy', 'Usuwa tabelę razem z danymi'], 'DELETE usuwa wybrane wiersze, TRUNCATE opróżnia tabelę, a po DROP trzeba ją tworzyć od nowa.'),
    93: Q('B', 'Usunięto klienta przez DELETE, a po rollback() wrócił. Czy wróciły też zamówienia skasowane przez CASCADE?', ['Nie, kaskada jest ostateczna', 'Tak, to część tej samej transakcji', 'Tylko pierwsze', 'Tylko po ponownym połączeniu'], 'Wszystko, co zrobiło polecenie, należy do transakcji: kaskada, wyzwalacze i zmiany w indeksach.'),
    94: Q('A', 'Baza ma klucz ON DELETE RESTRICT. Jak się zachowa?', ['Odmówi, gdy ktoś wskazuje na wiersz', 'Usunie dzieci', 'Wpisze NULL dzieciom', 'Usunie po 30 dniach'], 'Podobnie działa domyślne NO ACTION. W PostgreSQL to drugie pozwala odłożyć sprawdzenie na koniec transakcji.'),
    95: Q('C', 'Kasujesz pracownika, który jest szefem innych. Kolumna szef wskazuje na tę samą tabelę. Co najpierw?', ['Usunąć całą tabelę', 'Usunąć jego podwładnych', 'Wskazać podwładnym nowego szefa', 'Zmienić mu numer na taki, którego nikt nie używa'], 'Bez tego klucz obcy odmówi, a przy CASCADE zniknęłaby cała gałąź firmy.'),
    96: Q('D', 'Usuwasz kategorię, której produkty mają zostać. Co jest najlepsze?', ['ON DELETE CASCADE', 'Usunięcie klucza obcego', 'DELETE produktów i wpisanie ich ręcznie jeszcze raz', 'Przepięcie do „inne” i DELETE w jednej transakcji'], 'Produkty przez cały czas mają kategorię. CASCADE skasowałby je razem z nią.'),
    97: Q('B', 'Pracownik bierze zadanie z kolejki przez DELETE … RETURNING i pada przed commit(). Co z zadaniem?', ['Przepadło', 'Wróci do kolejki', 'Wykona się dwa razy od razu', 'Zostanie zablokowane na zawsze'], 'Zerwane połączenie oznacza rollback, więc wiersz znowu jest widoczny i weźmie go ktoś inny.'),
    98: Q('C', 'Ktoś woła: „usunęło nie to, co trzeba!”. Od czego zacząć?', ['Od uruchomienia DELETE z poprawionym warunkiem', 'Od usunięcia logów', 'Od zatrzymania zmian i sprawdzenia, czy był commit', 'Od TRUNCATE'], 'Bez commit wystarczy rollback(). Po nim każda nowa zmiana utrudnia odtwarzanie z kopii.'),
    99: Q('A', 'Które dane najlepiej usuwać zwykłym DELETE?', ['Wygasłe sesje i jednorazowe linki', 'Faktury', 'Zapisy płatności', 'Historię zmian cen'], 'Nikt do nich nie wróci i nic nie dokumentują. Pozostałe są dowodem tego, co się wydarzyło.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Kosz zastępuje kopie zapasowe', 'Klucze obce tylko przeszkadzają', 'Brak wyjątku znaczy, że coś usunięto', 'Policz, usuń w transakcji, sprawdź wynik'], 'Dopiero liczba wierszy mówi, co się stało. Przed commit() pomyłkę cofasz jednym poleceniem.'),
  },
  grafiki: [
    { plik: 'q-kaskada', pytania: [12, 13, 93], svg: ['tabele', { title: 'Ala znika, a jej zamówienia razem z nią',
      alt: 'DELETE klienta 1 z CASCADE usuwa też zamówienia 10 i 11. executeUpdate() zwraca 1, bo liczy tylko klientów.',
      arrow: false, tables: [{ name: 'klienci: wynik 1', cols: ['id', 'imie', 'po DELETE'], rows: [['1', 'Ala', 'usunięta'], ['2', 'Olek', 'zostaje'], ['3', 'Ewa', 'zostaje']], cell: { '0,2': 'no' } }, { name: 'zamowienia: znikły po cichu 2', cols: ['nr', 'klient', 'po DELETE'], rows: [['10', '1', 'usunięte'], ['11', '1', 'usunięte'], ['12', '2', 'zostaje']], cell: { '0,2': 'no', '1,2': 'no' } }], note: 'Wszystko dzieje się w jednej transakcji, więc rollback() cofa całość.' }] },
    { plik: 'q-kolejnosc', pytania: [23, 30, 31], svg: ['przeplyw', { title: 'Usuwanie bez CASCADE: od dzieci do rodzica',
      alt: 'Najpierw komentarze, potem zadania, na końcu projekt i commit. Błąd po drodze cofa wszystko przez rollback.',
      steps: [{ code: 'komentarze', lines: ['nic na nie', 'nie wskazuje'], tone: 'net' }, { code: 'zadania', lines: ['już bez', 'komentarzy'], tone: 'net' }, { code: 'projekt', lines: ['już', 'bez zadań'], tone: 'net' }, { code: 'commit()', lines: ['a po błędzie', 'rollback()'], tone: 'ok' }], note: 'Zacznij od projektu, a klucz obcy odmówi z kodem 23503.' }] },
    { plik: 'q-null', pytania: [8, 19, 66], svg: ['tabele', { title: 'Kto zniknie? Zamówienia mają klientów 1, 2 i NULL',
      alt: 'NOT IN daje dla Ewy „nie wiadomo” przez NULL na liście i nie usuwa nikogo. NOT EXISTS usuwa Ewę.',
      tables: [{ name: 'szukamy klientów bez zamówień', cols: ['klient', 'NOT IN (1, 2, NULL)', 'NOT EXISTS'], rows: [['1 Ala', 'fałsz', 'fałsz'], ['2 Olek', 'fałsz', 'fałsz'], ['3 Ewa', 'nie wiadomo', 'prawda']], cell: { '2,1': 'no', '2,2': 'ok' } }], note: 'DELETE bierze tylko wiersze, dla których warunek jest prawdą.' }] },
    { plik: 'q-unique', pytania: [16, 42, 43], svg: ['tabele', { title: 'Czy ala@x.pl jest wolny?',
      alt: 'Zwykły UNIQUE widzi też konto z kosza i blokuje nowe. UNIQUE dla czynnych pomija kosz, więc pozwala założyć konto.',
      tables: [{ name: 'to samo dodanie nowego konta', cols: ['konta w tabeli', 'zwykły UNIQUE', 'UNIQUE dla czynnych'], rows: [['ala@x.pl w koszu', 'zajęty', 'wolny'], ['ala@x.pl czynne', 'zajęty', 'zajęty'], ['brak', 'wolny', 'wolny']], cell: { '0,1': 'no', '0,2': 'ok' } }], note: 'Dwa czynne konta z tym samym adresem nadal są niemożliwe.' }] },
    { plik: 'q-kupon', pytania: [58, 59], svg: ['tabele', { title: 'Jeden kupon, dwie osoby',
      alt: 'Ala usuwa kupon i dostaje 1, Olek czeka na jej commit, a potem dostaje 0, więc rabat ma tylko Ala.',
      tables: [{ name: "DELETE FROM kupony WHERE kod = 'RABAT10'", cols: ['krok', 'Ala', 'Olek', 'kupon'], rows: [['1', 'DELETE, wynik 1', '', 'zablokowany'], ['2', '', 'czeka', 'zablokowany'], ['3', 'commit()', '', 'nie ma'], ['4', '', 'wynik 0', 'nie ma']], cell: { '0,1': 'ok', '1,2': 'host', '3,2': 'no' } }], note: 'Wynik polecenia rozstrzyga wyścig. Osobny SELECT by go nie rozstrzygnął.' }] },
  ],
};
