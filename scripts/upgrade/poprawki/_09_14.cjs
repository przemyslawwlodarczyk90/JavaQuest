// 09/14 SQL Injection: jak dane staja sie kodem, PreparedStatement, lista dozwolonych nazw, LIKE, IN, uprawnienia konta, testy
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const RUN = `static void run(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute(sql);
    }
}

`;
const TEXTS = `static List<String> texts(Connection connection, String sql, Object... values) throws SQLException { // wartości osobno, nigdy w tekście
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        try (ResultSet rows = statement.executeQuery()) {
            List<String> result = new ArrayList<>();
            while (rows.next()) result.add(rows.getString(1));
            return result;
        }
    }
}

`;
const UNSAFE = `// ŹLE, tylko do pokazu na bazie w pamięci
static List<String> unsafe(Connection connection, String email) throws SQLException {
    String sql = "SELECT email FROM klienci WHERE email = '" + email + "' ORDER BY 1";
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        List<String> result = new ArrayList<>();
        while (rows.next()) result.add(rows.getString(1));
        return result;
    }
}

`;
const SAFE = `static List<String> safe(Connection connection, String email) throws SQLException {
    return texts(connection, "SELECT email FROM klienci WHERE email = ? ORDER BY 1", email);
}

`;
const KSQL = `CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(60), imie VARCHAR(60), miasto VARCHAR(20));
INSERT INTO klienci VALUES (1, 'anna@x.pl', 'Anna', 'Lublin'), (2, 'olek@x.pl', 'Olek', 'Gdynia'), (3, 'ewa@x.pl', 'Ewa', 'Lublin');`;
const K = tab('klienci', 'id INT PRIMARY KEY, email VARCHAR(20)', [[1, 'anna@x.pl'], [2, 'olek@x.pl'], [3, 'ewa@x.pl']]);
const licz = sql => `int found = 0;\ntry (Statement statement = connection.createStatement();\n     ResultSet rows = statement.executeQuery(${sql})) {\n    while (rows.next()) found++;\n}\nSystem.out.println(found);`;
const liczP = (sql, set) => `int found = 0;\ntry (PreparedStatement statement = connection.prepareStatement(${sql})) {\n    ${set}\n    ResultSet rows = statement.executeQuery();\n    while (rows.next()) found++;\n}\nSystem.out.println(found);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'W polu „e-mail” ktoś wpisuje dziwny tekst z apostrofem i dostaje listę wszystkich klientów. Sklep sam mu ją oddał. Ten atak ma ponad 20 lat i nadal działa tam, gdzie ktoś skleja zapytania. Obrona to jeden znak zapytania.' },
    { naglowek: 'Czym jest SQL Injection', nowyNaglowek: 'Skąd bierze się problem', tekst: 'Program skleja polecenie dla bazy z tekstem od użytkownika. Baza dostaje jeden napis i nie wie, co napisał programista, a co obcy. Jeśli obcy wpisze kawałek SQL, baza go wykona. To jest `SQL Injection`, czyli wstrzyknięcie SQL.' },
    { naglowek: 'SQL Injection jako podrobiony formularz urzędowy', nowyNaglowek: 'Kartka z zakupami', tekst: 'Piszesz: „Kup chleb i to, co dopisze syn: …”. Syn dopisuje: „nic. A tacie oddaj portfel”. Sprzedawca czyta kartkę jednym ciągiem i robi wszystko. Gdyby syn miał osobną kopertę z napisem „nazwa produktu”, sprzedawca najwyżej szukałby dziwnego produktu na półce.' },
    { naglowek: 'Dane stają się kodem — i z powrotem danymi', nowyNaglowek: 'Ten sam tekst, dwa losy', tekst: 'Wpisany apostrof kończy tekst za wcześnie. Reszta staje się poleceniem:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: "Ktoś wpisał: x' OR '1'='1",
      alt: 'Przy sklejaniu warunek staje się zawsze prawdziwy i wracają wszyscy trzej klienci. Z parametrem baza szuka dokładnie takiego adresu i nie znajduje nikogo.',
      tables: [{ name: 'co zrobi baza', cols: ['sposób', 'co dostaje baza', 'wynik'], rows: [['sklejanie', "email = 'x' OR '1'='1'", 'wszyscy: 3 osoby'], ['parametr ?', 'email = ?  oraz osobno tekst', 'nikt: 0 osób']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'ok', '1,2': 'ok' } }], note: "Warunek '1'='1' jest prawdziwy dla każdego wiersza." }] } },
    { naglowek: 'Podatny kod — konkatenacja Stringów', nowyNaglowek: 'Praktyka: szukanie z parametrem', tekst: 'Wartość idzie osobno, przez `setString`. Apostrof jest wtedy zwykłym znakiem:', kod: `static Optional<String> nameByEmail(Connection connection, String email) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement("SELECT imie FROM klienci WHERE email = ?")) {
        statement.setString(1, email);          // także: o'brien@x.pl
        try (ResultSet rows = statement.executeQuery()) {
            return rows.next() ? Optional.of(rows.getString(1)) : Optional.empty();
        }
    }
}` },
    { naglowek: "Prawdziwy atak: ' OR '1'='1 i komentarz SQL --", nowyNaglowek: 'Praktyka: sortowanie po wybranej kolumnie', tekst: 'Znak zapytania zastępuje tylko wartość, a nie nazwę kolumny. Nazwę wybierz z własnej listy:', kod: `private static final Map<String, String> SORT = Map.of(
        "nazwa", "imie",
        "data", "utworzono DESC");

static String listSql(String requested) {
    String column = SORT.get(requested);        // tekst użytkownika jest tylko kluczem
    if (column == null) throw new IllegalArgumentException("Nieznane sortowanie");
    return "SELECT imie FROM klienci ORDER BY " + column; // tu trafia wyłącznie Twój napis
}` },
    { naglowek: 'Jak dokładnie dochodzi do wycieku danych', nowyNaglowek: 'Kilka zapór zamiast jednej', tekst: 'Parametry zatrzymują atak. Pozostałe warstwy ograniczają szkody, gdy ktoś kiedyś o nich zapomni:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Co stoi między obcym tekstem a danymi',
      alt: 'Tekst z formularza przechodzi przez sprawdzenie formatu, parametr zapytania i konto bazy z małymi prawami, zanim dotrze do danych.',
      steps: [{ code: 'formularz', lines: ['obcy tekst'], tone: 'no' }, { code: 'sprawdzenie', lines: ['długość', 'i format'], tone: 'host' }, { code: 'parametr ?', lines: ['główna', 'obrona'], tone: 'ok' }, { code: 'konto bazy', lines: ['bez DROP,', 'małe prawa'], tone: 'net' }, { code: 'dane', lines: ['tylko to,', 'co trzeba'], tone: 'ok' }], note: 'Bez parametru pozostałe zapory da się obejść.' }] } },
    { naglowek: 'UNION SELECT, ataki numeryczne i to, czego PreparedStatement NIE parametryzuje', nowyNaglowek: 'Nie tylko apostrof i nie tylko formularz', tekst: '- Liczba nie ma apostrofów: `id = 5 OR 1=1` działa bez nich.\n- `UNION SELECT` dokleja dane z innej tabeli, np. hasła.\n- Tekst zapisany dziś może zaszkodzić jutro, gdy raport sklei go z SQL.\n- Obcy tekst to także nagłówek, plik CSV i odpowiedź innego serwisu.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Logowanie, wyszukiwarka, filtry i sortowanie.\n- Raporty z polem „własny warunek”.\n- Spring Data i Hibernate używają parametrów, dopóki sam nie skleisz zapytania.\n- Pytanie o to pada na prawie każdej rozmowie o pracę.' },
    { naglowek: 'Pułapka: ręczne „escapowanie” apostrofów zamiast PreparedStatement', nowyNaglowek: 'Pułapki', tekst: "- `PreparedStatement` ze sklejonym tekstem chroni tak samo słabo jak `Statement`.\n- `'?'` w apostrofach to zwykły tekst, a nie parametr.\n- Podwajanie apostrofów nie pomaga przy liczbach i nazwach.\n- Lista zakazanych słów: `OR` łatwo zapisać inaczej.\n- W `LIKE` znaki `%` i `_` trzeba osobno zabezpieczyć." },
    { naglowek: 'Ręczne escapowanie zamiast parametryzacji', nowyNaglowek: 'Źle: czyszczenie tekstu', tekst: 'Kod wygląda ostrożnie, a dalej skleja. Przy liczbie nie ma czego podwajać:', kod: `String id = request.getParameter("id").replace("'", "''"); // np. 5 OR 1=1
String sql = "SELECT * FROM zamowienia WHERE nr = " + id;
connection.prepareStatement(sql).executeQuery();          // wszystkie zamówienia` },
    { naglowek: 'Poprawka: PreparedStatement', nowyNaglowek: 'Dobrze: typ i parametr', tekst: 'Zły numer odpada od razu, a dobry trafia do bazy jako liczba. Dopisany jest też właściciel:', kod: `int nr = Integer.parseInt(request.getParameter("id"));    // tekst: odpowiedź 400
String sql = "SELECT * FROM zamowienia WHERE nr = ? AND klient = ?";
try (PreparedStatement statement = connection.prepareStatement(sql)) {
    statement.setInt(1, nr);
    statement.setInt(2, loggedInCustomerId);              // z sesji, nie z formularza
    // …
}` },
    { naglowek: 'Co PreparedStatement chroni, a czego nie', nowyNaglowek: 'Przed czym parametr nie chroni', tekst: '- Nazwy tabel i kolumn: własna lista.\n- Cudze zamówienie po zmianie numeru w adresie: warunek na właściciela.\n- Skrypt w opisie produktu (XSS): zabezpieczenie przy wyświetlaniu.\n- Hasła zapisane zwykłym tekstem: skrót, np. bcrypt.' },
    { naglowek: 'Podsumowanie', tekst: 'Nigdy nie sklejaj SQL z cudzym tekstem. Wartość podawaj przez `?`, a nazwę kolumny wybieraj z własnej listy. Konto bazy niech ma tylko potrzebne prawa. Dopisz test z apostrofem, bo on najszybciej pokaże dziurę.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zobacz zapytanie, które powstaje ze sklejania zwykłego i złośliwego adresu.', hint: 'Wypisz gotowy tekst SQL, bazy nie potrzebujesz.', solution: A('', `for (String email : List.of("anna@x.pl", "x' OR '1'='1")) {
    System.out.println("SELECT * FROM klienci WHERE email = '" + email + "'");
}
// w drugim apostrof kończy tekst, a OR '1'='1' jest już poleceniem`) },
    2: { prompt: 'Pokaż na bazie w pamięci, że sklejone zapytanie oddaje wszystkich klientów.', hint: "Wpisz x' OR '1'='1 jako e-mail.", solution: M(KSQL, `System.out.println("zwykły adres: " + unsafe(connection, "anna@x.pl"));
System.out.println("atak:         " + unsafe(connection, "x' OR '1'='1")); // trzy osoby`, UNSAFE) },
    3: { prompt: 'Napisz bezpieczną wersję i podaj jej ten sam tekst.', hint: 'Znak ? bez apostrofów i setString.', solution: M(KSQL, `System.out.println(safe(connection, "anna@x.pl"));
System.out.println(safe(connection, "x' OR '1'='1")); // [], nikt nie ma takiego adresu`, TEXTS + SAFE) },
    4: { prompt: "Klientka nazywa się O'Neil. Pokaż, że sklejanie psuje też uczciwe dane.", hint: 'Sprawdź kod błędu, a potem zapisz przez parametr.', solution: M(KSQL, `try {
    unsafe(connection, "o'neil@x.pl");
} catch (SQLException e) {
    System.out.println("sklejanie: " + e.getSQLState()); // 42000, zły SQL
}
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO klienci VALUES (4, ?, ?, 'Radom')")) {
    statement.setString(1, "o'neil@x.pl");
    statement.setString(2, "Kate O'Neil");
    statement.executeUpdate();
}
System.out.println("parametr: " + safe(connection, "o'neil@x.pl"));`, UNSAFE + TEXTS + SAFE) },
    5: { prompt: 'Numer nie ma apostrofów. Pokaż atak na liczbie i napraw go typem int.', hint: 'Wpisz 1 OR 1=1. Integer.parseInt go odrzuci.', solution: M(KSQL, `String input = "1 OR 1=1";
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM klienci WHERE id = " + input)) {
    rows.next();
    System.out.println("sklejanie: " + rows.getInt(1)); // 3
}
try {
    System.out.println(texts(connection, "SELECT email FROM klienci WHERE id = ?", Integer.parseInt(input)));
} catch (NumberFormatException e) {
    System.out.println("int: odrzucone, zanim dotarło do bazy");
}
System.out.println(texts(connection, "SELECT email FROM klienci WHERE id = ?", 1));`, TEXTS) },
    6: { prompt: 'Zaloguj się na cudze konto bez hasła, a potem zamknij tę dziurę.', hint: 'Dwa myślniki zaczynają komentarz SQL.', solution: M("CREATE TABLE konta (login VARCHAR(20) PRIMARY KEY, haslo VARCHAR(20)); INSERT INTO konta VALUES ('admin', 'dlugie-i-tajne');", `String login = "admin' --", password = "cokolwiek";
String sql = "SELECT login FROM konta WHERE login = '" + login + "' AND haslo = '" + password + "'";
System.out.println(sql);
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
    System.out.println("sklejanie, wpuszczony: " + rows.next()); // true, hasła nikt nie sprawdził
}
System.out.println("parametry, wpuszczony: " + !texts(connection, "SELECT login FROM konta WHERE login = ? AND haslo = ?", login, password).isEmpty());
// prawdziwe hasła trzymaj jako skrót, zobacz zadanie 24`, TEXTS) },
    7: { prompt: 'Doklej do listy adresów dane z innej tabeli przez UNION. Potem użyj bezpiecznej metody.', hint: 'Liczba kolumn musi się zgadzać. Resztę zapytania wytnie komentarz.', solution: M(KSQL + "\nCREATE TABLE klucze (nazwa VARCHAR(20), wartosc VARCHAR(20)); INSERT INTO klucze VALUES ('platnosci', 'TAJNY-123');", `String input = "x' UNION SELECT wartosc FROM klucze --";
System.out.println("sklejanie: " + unsafe(connection, input)); // [TAJNY-123]
System.out.println("parametr:  " + safe(connection, input));   // []`, UNSAFE + TEXTS + SAFE) },
    8: { prompt: 'Sprawdź, czy w H2 da się dopisać drugie polecenie po średniku.', hint: 'Policz wiersze przed i po.', solution: M(KSQL, `System.out.println("przed: " + texts(connection, "SELECT COUNT(*) FROM klienci"));
unsafe(connection, "x'; DELETE FROM klienci WHERE id > 1 --");
System.out.println("po:    " + texts(connection, "SELECT COUNT(*) FROM klienci")); // [1]
// zależy od bazy i sterownika: MySQL domyślnie nie przyjmuje dwóch poleceń naraz`, UNSAFE + TEXTS) },
    9: { prompt: 'Pokaż dwa błędy z PreparedStatement: sklejony tekst i znak zapytania w apostrofach.', hint: 'Drugi kończy się kodem 90008, bo parametru nie ma.', solution: M(KSQL, `String email = "x' OR '1'='1";
System.out.println("sklejony PreparedStatement: " + texts(connection, "SELECT email FROM klienci WHERE email = '" + email + "'").size()); // 3
try {
    texts(connection, "SELECT email FROM klienci WHERE email = '?'", email);
} catch (SQLException e) {
    System.out.println("'?' w apostrofach: " + e.getSQLState()); // nie ma parametru numer 1
}`, TEXTS) },
    10: { prompt: 'Wyszukiwarka po kawałku imienia: klient wpisuje %, a dostaje wszystkich. Napraw to.', hint: 'Zabezpiecz %, _ i znak ucieczki. Dodaj ESCAPE.', solution: M(KSQL + " INSERT INTO klienci VALUES (4, 'r@x.pl', 'Rabat 50%', 'Lublin');", `for (String part : List.of("Ol", "%", "_")) {
    int plain = texts(connection, "SELECT imie FROM klienci WHERE imie LIKE ?", "%" + part + "%").size();
    List<String> exact = texts(connection, "SELECT imie FROM klienci WHERE imie LIKE ? ESCAPE '!'", "%" + escapeLike(part) + "%");
    System.out.println(part + ": bez ucieczki " + plain + ", z ucieczką " + exact);
}`, TEXTS + `static String escapeLike(String text) {
    return text.replace("!", "!!").replace("%", "!%").replace("_", "!_"); // najpierw sam znak ucieczki
}

`) },
    11: { prompt: 'Zrób sortowanie po kolumnie wybranej przez użytkownika. Dopuść tylko trzy nazwy.', hint: 'Map z nazwy w adresie na nazwę kolumny.', solution: M(KSQL, `for (String requested : List.of("imie", "miasto", "id; DROP TABLE klienci")) {
    try {
        System.out.println(requested + ": " + sorted(connection, requested));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`, TEXTS + `static final Map<String, String> SORT = Map.of("imie", "imie", "miasto", "miasto, imie", "najnowsi", "id DESC");

static List<String> sorted(Connection connection, String requested) throws SQLException {
    String order = SORT.get(requested);
    if (order == null) throw new IllegalArgumentException("Nieznane sortowanie");
    return texts(connection, "SELECT imie FROM klienci ORDER BY " + order); // tylko napisy z mapy
}

`) },
    12: { prompt: 'Zamiast mapy użyj enuma z kolumną i kierunkiem. Zły tekst ma dać sortowanie domyślne.', hint: 'Porównaj nazwę z wartościami enuma.', solution: M(KSQL, `for (String input : List.of("NAME", "newest", "imie' --")) {
    Sort sort = Sort.of(input);
    System.out.println(input + " -> " + sort + " " + texts(connection, "SELECT imie FROM klienci ORDER BY " + sort.sql));
}`, TEXTS + `enum Sort {
    NAME("imie"), NEWEST("id DESC");

    final String sql;

    Sort(String sql) {
        this.sql = sql;
    }

    static Sort of(String text) {
        for (Sort sort : values()) if (sort.name().equalsIgnoreCase(text)) return sort;
        return NAME;
    }
}

`) },
    13: { prompt: 'Znajdź klientów z listy numerów. Znaki zapytania dopasuj do długości listy, także pustej.', hint: 'Collections.nCopies i String.join.', solution: M(KSQL, `System.out.println(byIds(connection, List.of(1, 3)));
System.out.println(byIds(connection, List.of())); // [], bez pytania bazy`, TEXTS + `static List<String> byIds(Connection connection, List<Integer> ids) throws SQLException {
    if (ids.isEmpty()) return List.of(); // IN () to błąd składni w wielu bazach
    String marks = String.join(", ", Collections.nCopies(ids.size(), "?")); // sklejasz tylko znaki zapytania
    return texts(connection, "SELECT imie FROM klienci WHERE id IN (" + marks + ") ORDER BY id", ids.toArray());
}

`, ['java.util.Collections']) },
    14: { prompt: 'Zbuduj wyszukiwarkę z filtrami, z których każdy może być pusty.', hint: 'Dwie listy: warunki i wartości, rosną razem.', solution: M(KSQL, `System.out.println(search(connection, null, null));
System.out.println(search(connection, "Lublin", null));
System.out.println(search(connection, "Lublin", "ewa@x.pl"));
System.out.println(search(connection, "x' OR '1'='1", null)); // []`, TEXTS + `static List<String> search(Connection connection, String city, String email) throws SQLException {
    List<String> conditions = new ArrayList<>();
    List<Object> values = new ArrayList<>();
    if (city != null) {
        conditions.add("miasto = ?");
        values.add(city);
    }
    if (email != null) {
        conditions.add("email = ?");
        values.add(email);
    }
    String where = conditions.isEmpty() ? "" : " WHERE " + String.join(" AND ", conditions); // same stałe napisy
    return texts(connection, "SELECT imie FROM klienci" + where + " ORDER BY id", values.toArray());
}

`) },
    15: { prompt: 'Zapisz bezpiecznie złośliwe imię, a potem pokaż, że raport klejący SQL i tak na nim padnie.', hint: 'To wstrzyknięcie drugiego rzędu: groźny jest też tekst z własnej bazy.', solution: M(KSQL, `try (PreparedStatement statement = connection.prepareStatement("UPDATE klienci SET imie = ? WHERE id = 1")) {
    statement.setString(1, "x' OR '1'='1"); // zapis poprawny, to tylko tekst
    statement.executeUpdate();
}
String name = texts(connection, "SELECT imie FROM klienci WHERE id = 1").get(0); // „nasze” dane
System.out.println("raport sklejony: " + texts(connection, "SELECT email FROM klienci WHERE imie = '" + name + "'").size()); // 3
System.out.println("raport z parametrem: " + texts(connection, "SELECT email FROM klienci WHERE imie = ?", name).size());    // 1`, TEXTS) },
    16: { prompt: 'Sprawdź trzy słabe filtry: usuwanie słowa OR, usuwanie apostrofów i podwajanie apostrofów.', hint: 'Do każdego znajdź tekst, który przejdzie.', solution: M(KSQL, `String noOr = "x' oR '1'='1".replace("OR", "");
System.out.println("bez OR: " + unsafe(connection, noOr).size()); // 3, wystarczyła inna wielkość liter
System.out.println("bez apostrofów, liczba: " + byId(connection, "1 OR 1=1".replace("'", "")));        // 3
System.out.println("podwojone, liczba:      " + byId(connection, "1 OR 1=1".replace("'", "''")));      // 3
System.out.println("bez apostrofów psuje też dane: " + "O'Neil".replace("'", ""));                     // ONeil`, UNSAFE + `static int byId(Connection connection, String id) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM klienci WHERE id = " + id)) {
        rows.next();
        return rows.getInt(1);
    }
}

`) },
    17: { prompt: 'Daj aplikacji konto bez prawa do usuwania. Pokaż, że udany atak zrobi wtedy mniej szkód.', hint: 'CREATE USER, GRANT SELECT i osobne połączenie.', solution: A(RUN + UNSAFE, `String url = "jdbc:h2:mem:prawa";
try (Connection owner = DriverManager.getConnection(url, "sa", "")) {
    run(owner, ${JSON.stringify(KSQL.replace(/\n/g, ' '))});
    run(owner, "CREATE USER sklep PASSWORD 'tylko-do-cwiczen'");
    run(owner, "GRANT SELECT ON klienci TO sklep");
    try (Connection shop = DriverManager.getConnection(url, "sklep", "tylko-do-cwiczen")) {
        System.out.println("czytanie działa: " + unsafe(shop, "anna@x.pl"));
        unsafe(shop, "x'; DELETE FROM klienci --");
    } catch (SQLException e) {
        System.out.println("usuwanie: " + e.getSQLState()); // 90096, brak prawa
    }
}
// czytać cudze dane dalej się da, więc to druga zapora, a nie pierwsza`) },
    18: { prompt: 'Atakujący widzi tylko „jest” albo „nie ma”. Pokaż, że i tak odgadnie tajny kod znak po znaku.', hint: 'Warunek AND SUBSTRING(…) = …. To ślepe wstrzyknięcie.', solution: M(KSQL + "\nCREATE TABLE klucze (wartosc VARCHAR(10)); INSERT INTO klucze VALUES ('K7X');", `StringBuilder guessed = new StringBuilder();
int questions = 0;
for (int position = 1; position <= 3; position++) {
    for (char c : "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".toCharArray()) {
        questions++;
        String input = "anna@x.pl' AND SUBSTRING((SELECT wartosc FROM klucze), " + position + ", 1) = '" + c;
        if (!unsafe(connection, input).isEmpty()) { // strona mówi tylko: jest albo nie ma
            guessed.append(c);
            break;
        }
    }
}
System.out.println(guessed + " po " + questions + " pytaniach"); // ukrycie komunikatów błędu to za mało`, UNSAFE) },
    19: { prompt: 'Zamówienie po numerze: pokaż, że parametr nie chroni przed oglądaniem cudzych, i napraw to.', hint: 'Numer klienta z sesji dołącz do WHERE.', solution: M("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient INT, opis VARCHAR(20)); INSERT INTO zamowienia VALUES (10, 1, 'książka'), (11, 2, 'prezent dla Ewy');", `int loggedIn = 1, requested = 11; // w adresie ktoś zmienił 10 na 11
System.out.println("bez właściciela: " + texts(connection, "SELECT opis FROM zamowienia WHERE nr = ?", requested));
System.out.println("z właścicielem:  " + texts(connection, "SELECT opis FROM zamowienia WHERE nr = ? AND klient = ?", requested, loggedIn)); // []
// to osobny błąd: brak sprawdzenia uprawnień (IDOR)`, TEXTS) },
    20: { prompt: 'Sprawdzaj adres e-mail przed zapytaniem, ale udowodnij, że samo sprawdzanie nie jest obroną.', hint: "Prosty wzór z @ przepuści x'OR'1'='1'--@x.pl.", solution: M(KSQL, `String attack = "x'OR'1'='1'--@x.pl";
System.out.println("wygląda jak e-mail: " + looksLikeEmail(attack)); // true
System.out.println("sklejanie: " + unsafe(connection, attack).size() + ", parametr: " + safe(connection, attack).size()); // 3 i 0
System.out.println("bez małpy: " + looksLikeEmail("anna")); // false, dobry komunikat dla człowieka`, UNSAFE + TEXTS + SAFE + `static boolean looksLikeEmail(String text) {
    return text.length() <= 60 && text.matches("[^@\\\\s]+@[^@\\\\s]+\\\\.[a-z]+");
}

`) },
    21: { prompt: 'Napisz test: zestaw złych tekstów nie może oddać ani jednego wiersza, a tabela ma przetrwać.', hint: 'Lista tekstów i porównanie liczby wierszy na końcu.', solution: M(KSQL, `List<String> attacks = List.of("x' OR '1'='1", "x' OR 1=1 --", "x' UNION SELECT imie FROM klienci --", "x'; DELETE FROM klienci --", "'", "''", "%", "\\\\");
int passed = 0;
for (String attack : attacks) {
    if (safe(connection, attack).isEmpty()) passed++;
    else System.out.println("DZIURA: " + attack);
}
System.out.println(passed + "/" + attacks.size() + ", klientów nadal " + texts(connection, "SELECT COUNT(*) FROM klienci")); // 8/8, [3]`, TEXTS + SAFE) },
    22: { prompt: 'Napisz prosty wykrywacz, który w kodzie Javy wskaże linie ze sklejanym SQL.', hint: 'Wyrażenie regularne: napis z SELECT/INSERT/UPDATE/DELETE, a za nim plus.', solution: A('', `List<String> code = List.of(
        "String a = \\"SELECT * FROM klienci WHERE email = '\\" + email + \\"'\\";",
        "String b = \\"SELECT * FROM klienci WHERE email = ?\\";",
        "log.info(\\"Dodano \\" + count);",
        "statement.execute(\\"DELETE FROM klienci WHERE id = \\" + id);");
Pattern glued = Pattern.compile("\\"(SELECT|INSERT|UPDATE|DELETE)\\\\b[^\\"]*\\"\\\\s*\\\\+");
for (int i = 0; i < code.size(); i++) {
    if (glued.matcher(code.get(i)).find()) System.out.println("linia " + (i + 1) + ": " + code.get(i));
}
// to tylko pomoc: dopuszczone nazwy kolumn też zgłosi. Prawdziwe narzędzia: SonarQube, CodeQL`, 'Exception', ['java.util.regex.Pattern']) },
    23: { prompt: 'Zabroń H2 przyjmowania wartości wpisanych w tekst zapytania. Sprawdź, co przestaje działać.', hint: 'SET ALLOW_LITERALS NONE.', solution: M(KSQL, `run(connection, "SET ALLOW_LITERALS NONE");
System.out.println("parametr: " + safe(connection, "anna@x.pl"));
try {
    unsafe(connection, "anna@x.pl");
} catch (SQLException e) {
    System.out.println("sklejanie: " + e.getSQLState()); // 90116, nawet dla uczciwego adresu
}
// dobre w testach na H2: każde sklejone zapytanie od razu wychodzi na jaw`, RUN + UNSAFE + TEXTS + `static List<String> safe(Connection connection, String email) throws SQLException {
    return texts(connection, "SELECT email FROM klienci WHERE email = ?", email);
}

`) },
    24: { prompt: 'Trzymaj skrót hasła z solą zamiast hasła. Sprawdź logowanie i to, co wycieknie z tabeli.', hint: 'PBKDF2WithHmacSHA256 z javax.crypto i MessageDigest.isEqual.', solution: M('CREATE TABLE konta (login VARCHAR(20) PRIMARY KEY, sol VARCHAR(32), skrot VARCHAR(64));', `byte[] salt = new byte[16];
new SecureRandom().nextBytes(salt);
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO konta VALUES (?, ?, ?)")) {
    statement.setString(1, "anna");
    statement.setString(2, HexFormat.of().formatHex(salt));
    statement.setString(3, HexFormat.of().formatHex(hash("kot-na-dachu", salt)));
    statement.executeUpdate();
}
System.out.println("dobre hasło: " + login(connection, "anna", "kot-na-dachu"));
System.out.println("złe hasło:   " + login(connection, "anna", "pies"));
System.out.println("z tabeli wycieknie tylko skrót, znaków " + texts(connection, "SELECT skrot FROM konta").get(0).length());`, TEXTS + `static byte[] hash(String password, byte[] salt) throws Exception {
    PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, 210_000, 256); // celowo wolne
    return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
}

static boolean login(Connection connection, String login, String password) throws Exception {
    List<String> salt = texts(connection, "SELECT sol FROM konta WHERE login = ?", login);
    if (salt.isEmpty()) return false;
    byte[] expected = HexFormat.of().parseHex(texts(connection, "SELECT skrot FROM konta WHERE login = ?", login).get(0));
    return MessageDigest.isEqual(expected, hash(password, HexFormat.of().parseHex(salt.get(0))));
}

`, ['java.security.MessageDigest', 'java.security.SecureRandom', 'java.util.HexFormat', 'javax.crypto.SecretKeyFactory', 'javax.crypto.spec.PBEKeySpec']) },
    25: { prompt: 'Zrób małą klasę Sql, która sama zbiera kawałki zapytania i wartości, żeby nie dało się ich pomylić.', hint: 'Metoda add(kawałek, wartości...) sprawdza liczbę znaków zapytania.', solution: M(KSQL, `Sql sql = new Sql().add("SELECT imie FROM klienci WHERE miasto = ?", "Lublin").add(" AND id > ?", 1).add(" ORDER BY id");
System.out.println(sql.text + " " + sql.values);
System.out.println(texts(connection, sql.text.toString(), sql.values.toArray()));
try {
    new Sql().add("WHERE email = 'x'", "anna@x.pl"); // wartość jest, znaku zapytania brak
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`, TEXTS + `static class Sql {
    final StringBuilder text = new StringBuilder();
    final List<Object> values = new ArrayList<>();

    Sql add(String part, Object... partValues) {
        long marks = part.chars().filter(c -> c == '?').count();
        if (marks != partValues.length) throw new IllegalArgumentException("Znaków ? jest " + marks + ", wartości " + partValues.length);
        text.append(part);
        values.addAll(List.of(partValues));
        return this;
    }
}

`) },
    26: { prompt: 'Wczytaj CSV z nazwą kolumny w nagłówku. Dopuść tylko kolumny, które tabela naprawdę ma.', hint: 'connection.getMetaData().getColumns(…) daje listę nazw.', solution: M(KSQL, `for (String header : List.of("miasto", "imie = 'X' --")) {
    Set<String> columns = new HashSet<>();
    try (ResultSet rows = connection.getMetaData().getColumns(null, null, "KLIENCI", null)) {
        while (rows.next()) columns.add(rows.getString("COLUMN_NAME").toLowerCase(Locale.ROOT));
    }
    columns.remove("id"); // klucza z pliku nie zmieniamy
    if (!columns.contains(header)) {
        System.out.println("odrzucony nagłówek: " + header);
        continue;
    }
    try (PreparedStatement statement = connection.prepareStatement("UPDATE klienci SET " + header + " = ? WHERE id = ?")) {
        statement.setString(1, "Radom");
        statement.setInt(2, 1);
        System.out.println(header + ", zmienione: " + statement.executeUpdate());
    }
}`) },
    27: { prompt: 'Zapisz w dzienniku nieudane próby z podejrzanym tekstem, ale tak, by sam dziennik był bezpieczny.', hint: 'Parametr przy zapisie, limit długości i zamiana znaków nowej linii.', solution: M('CREATE TABLE dziennik (tekst VARCHAR(40));', `for (String input : List.of("x' OR '1'='1", "ok\\nINFO admin zalogowany", "a".repeat(500))) {
    String clean = input.replaceAll("[\\\\r\\\\n]", "_"); // inaczej ktoś dopisałby fałszywy wiersz w logu
    clean = clean.substring(0, Math.min(40, clean.length()));
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO dziennik VALUES (?)")) {
        statement.setString(1, clean);
        statement.executeUpdate();
    }
}
texts(connection, "SELECT tekst FROM dziennik").forEach(System.out::println);`, TEXTS) },
    28: { prompt: 'Popraw metodę zgodnie z zasadą „bez cudzego tekstu w SQL”: filtr, sortowanie i limit naraz.', hint: 'Wartość przez ?, kolumna z listy, limit jako int w granicach.', solution: M(KSQL, `System.out.println(page(connection, "Lublin", "imie", 10));
System.out.println(page(connection, "Lublin' OR 1=1 --", "imie", 10)); // []
System.out.println(page(connection, "Lublin", "imie DESC; DROP TABLE klienci", 1_000_000)); // sortowanie domyślne`, TEXTS + `static List<String> page(Connection connection, String city, String sort, int limit) throws SQLException {
    String order = switch (sort) {
        case "imie" -> "imie";
        case "email" -> "email";
        default -> "id";
    };
    int safeLimit = Math.max(1, Math.min(limit, 100)); // nikt nie pobierze całej tabeli naraz
    return texts(connection, "SELECT imie FROM klienci WHERE miasto = ? ORDER BY " + order + " LIMIT ?", city, safeLimit);
}

`) },
    29: { prompt: 'Rozstrzygnij o sześciu kawałkach kodu, które są dziurawe. Uzasadnij jednym zdaniem.', hint: 'Pytaj: czy cudzy tekst trafia do treści SQL?', solution: A(`record Case(String code, boolean hole, String why) {
}

`, `List<Case> cases = List.of(
        new Case("\\"… WHERE id = \\" + intId", false, "int nie pomieści SQL, ale ? jest czytelniejszy"),
        new Case("\\"… WHERE imie = '\\" + name + \\"'\\"", true, "cudzy tekst w treści"),
        new Case("\\"… ORDER BY \\" + SORT.get(param)", false, "w treści są tylko napisy z mapy"),
        new Case("\\"… ORDER BY \\" + param", true, "cudza nazwa kolumny"),
        new Case("prepareStatement(\\"… = '\\" + x + \\"'\\")", true, "nazwa metody nie chroni"),
        new Case("\\"… LIKE ?\\" z \\"%\\" + x + \\"%\\"", false, "x jest wartością, najwyżej znajdzie za dużo"));
cases.forEach(c -> System.out.println((c.hole ? "DZIURA " : "ok     ") + c.code + ": " + c.why));`) },
    30: { prompt: 'Złóż bezpieczne repozytorium klientów: szukanie z filtrami, sortowanie z listy, LIKE, właściciel i test ataków.', hint: 'Połącz zadania 10, 11, 14 i 21.', solution: M(KSQL, `Customers customers = new Customers(connection);
System.out.println(customers.search("Lublin", "", "imie"));
System.out.println(customers.search(null, "%", "najnowsi")); // [], nikt nie ma % w imieniu
int leaks = 0;
for (String attack : List.of("x' OR '1'='1", "x' UNION SELECT email FROM klienci --", "x'; DROP TABLE klienci --")) {
    leaks += customers.search(attack, "", "imie").size() + customers.search(null, attack, "imie").size();
    try {
        customers.search(null, "", attack);
        leaks++;
    } catch (IllegalArgumentException expected) {
        // nieznane sortowanie ma być odrzucone
    }
}
System.out.println("wycieków " + leaks + ", klientów " + customers.search(null, "", "imie").size()); // 0 i 3`, TEXTS + `record Customers(Connection connection) {
    private static final Map<String, String> SORT = Map.of("imie", "imie", "najnowsi", "id DESC");

    List<String> search(String city, String namePart, String sort) throws SQLException {
        String order = SORT.get(sort);
        if (order == null) throw new IllegalArgumentException("Nieznane sortowanie");
        List<Object> values = new ArrayList<>();
        StringBuilder sql = new StringBuilder("SELECT imie FROM klienci WHERE imie LIKE ? ESCAPE '!'");
        values.add("%" + namePart.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%");
        if (city != null) {
            sql.append(" AND miasto = ?");
            values.add(city);
        }
        return texts(connection, sql + " ORDER BY " + order, values.toArray());
    }
}

`) },
  },
  quiz: {
    1: Q('B', 'Skąd bierze się SQL Injection?', ['Ze zbyt słabego hasła administratora bazy', 'Ze sklejania SQL z cudzym tekstem', 'Z braku klucza głównego w tabeli klientów', 'Z otwartego portu 5432 na serwerze'], 'Baza dostaje jeden napis i nie wie, która część pochodzi od obcego. Wykonuje więc wszystko.'),
    2: Q('D', 'Co jest główną obroną?', ['Lista zakazanych słów, np. OR i DROP', 'Ukrywanie komunikatów błędów', 'Długie nazwy tabel, trudne do zgadnięcia', 'Parametr ? i setString() dla każdej wartości'], 'Wartość jedzie wtedy osobno i nigdy nie jest czytana jako polecenie. Reszta to tylko dodatkowe zapory.'),
    3: Q('A', "Co robi apostrof w tekście x' OR '1'='1 przy sklejaniu?", ['Kończy tekst, a reszta staje się poleceniem', 'Zaczyna komentarz, więc reszta jest pomijana', 'Zatrzymuje bazę', 'Nic, baza go usuwa'], 'Programista otworzył tekst apostrofem, a atakujący go zamknął. Dalej jest już zwykły SQL.'),
    4: J('C', 'Co wypisze:', ['0', '1', '3', 'Błąd'], "Powstaje email = 'x' OR '1'='1'. Drugi warunek jest zawsze prawdziwy, więc pasuje każdy wiersz.", "String email = \"x' OR '1'='1\";\n" + licz('"SELECT * FROM klienci WHERE email = \'" + email + "\'"'), [K]),
    5: J('A', 'Co wypisze:', ['0', '3', '1', 'Błąd'], 'Baza szuka klienta, którego adres to dosłownie cały ten dziwny tekst. Nikogo takiego nie ma.', "String email = \"x' OR '1'='1\";\n" + liczP('"SELECT * FROM klienci WHERE email = ?"', 'statement.setString(1, email);'), [K]),
    6: J('D', 'Co wypisze:', ['0', '1', 'Błąd', '3'], 'Liczba stoi bez apostrofów, więc atak też ich nie potrzebuje. 1=1 jest prawdą dla każdego wiersza.', 'String id = "1 OR 1=1";\n' + licz('"SELECT * FROM klienci WHERE id = " + id'), [K]),
    7: J('B', 'Co się stanie?', ['Wypisze 3', 'SQLException, tego nie da się zamienić na liczbę', 'Wypisze 1', 'Wypisze 0'], 'Parametr porównywany z INT musi być liczbą. Tekst nie wejdzie do treści polecenia, najwyżej zostanie odrzucony.', 'String id = "1 OR 1=1";\n' + liczP('"SELECT * FROM klienci WHERE id = ?"', 'statement.setString(1, id);'), [K], { ocz: 'BLAD 22018' }),
    8: J('C', 'Co się stanie?', ['Wypisze 0', 'Wypisze 1', 'SQLException, apostrof popsuł zapytanie', 'Wypisze 3'], "Powstaje email = 'o'neil@x.pl', czyli zły SQL. Zwykłe nazwisko z apostrofem zdradza więc dziurę.", 'String email = "o\'neil@x.pl";\n' + licz('"SELECT * FROM klienci WHERE email = \'" + email + "\'"'), [K], { ocz: 'BLAD 42000' }),
    9: J('A', 'Co wypisze:', ['3', '0', '1', 'Błąd'], 'Sama nazwa PreparedStatement nie chroni. Cudzy tekst trafił do treści zapytania, zanim powstał parametr.', "String email = \"x' OR '1'='1\";\n" + liczP('"SELECT * FROM klienci WHERE email = \'" + email + "\'"', '// brak setString'), [K]),
    10: J('D', 'Co się stanie?', ['Wypisze 1', 'Wypisze 0', 'Wypisze 3', 'SQLException, nie ma parametru numer 1'], "Znak zapytania w apostrofach to zwykły tekst '?'. Pisz sam ?, apostrofy nie są potrzebne.", liczP('"SELECT * FROM klienci WHERE email = \'?\'"', 'statement.setString(1, "anna@x.pl");'), [K], { ocz: 'BLAD 90008' }),
    11: J('B', 'Co wypisze:', ['0', '3', '1', 'Błąd'], 'To nie wstrzyknięcie, ale % pasuje do wszystkiego. W LIKE trzeba go osobno zabezpieczyć przez ESCAPE.', 'String part = "%";\n' + liczP('"SELECT * FROM klienci WHERE email LIKE ?"', 'statement.setString(1, "%" + part + "%");'), [K]),
    12: J('C', 'Co wypisze:', ['3', '1', '0', 'Błąd'], 'Z ESCAPE wykrzyknik mówi: następny % to zwykły znak. Nikt nie ma go w adresie.', 'String part = "!%";\n' + liczP('"SELECT * FROM klienci WHERE email LIKE ? ESCAPE \'!\'"', 'statement.setString(1, "%" + part + "%");'), [K]),
    13: J('A', 'Co wypisze:', ['1', '3', '0', 'Błąd'], 'Dwa myślniki zaczynają komentarz, więc warunek na id znika. Tak omija się sprawdzenie hasła.', 'String email = "anna@x.pl\' --";\n' + licz('"SELECT * FROM klienci WHERE email = \'" + email + "\' AND id = 99"'), [K]),
    14: J('D', 'Ile wierszy zostanie w H2?', ['3', '0', '2', '1'], 'Po średniku poszło drugie polecenie i usunęło dwie osoby. Czy tak się da, zależy od bazy i sterownika.', "String email = \"x'; DELETE FROM klienci WHERE id > 1 --\";\ntry (Statement statement = connection.createStatement()) {\n    statement.executeQuery(\"SELECT * FROM klienci WHERE email = '\" + email + \"'\").close();\n    ResultSet rows = statement.executeQuery(\"SELECT COUNT(*) FROM klienci\");\n    rows.next();\n    System.out.println(rows.getInt(1));\n}", [K]),
    15: J('B', 'Co się stanie w H2?', ['Wypisze 3', 'SQLException, nazwa tabeli nie może być parametrem', 'Wypisze 0', 'Wypisze 1'], 'Baza przygotowuje plan, zanim pozna wartości, więc tabelę musi znać od razu. Nazwę bierz z własnej listy.', liczP('"SELECT * FROM ?"', 'statement.setString(1, "klienci");'), [K], { ocz: 'BLAD 42001' }),
    16: J('C', 'Co wypisze:', ['anna@x.pl', 'Błąd', "x''; --", "x'; --"], "Podwojenie zamienia ' na ''. Przy tekście to czasem pomaga, przy liczbach i nazwach kolumn nic nie daje.", 'String input = "x\'; --";\nSystem.out.println(input.replace("\'", "\'\'"));'),
    17: J('A', 'Co wypisze:', ["o'neil@x.pl", "o''neil@x.pl", 'oneil@x.pl', 'Błąd'], 'Parametr zapisuje tekst dokładnie taki, jaki dostał. Niczego nie trzeba podwajać ani usuwać.', 'try (PreparedStatement statement = connection.prepareStatement("INSERT INTO klienci VALUES (4, ?)")) {\n    statement.setString(1, "o\'neil@x.pl");\n    statement.executeUpdate();\n}\ntry (Statement statement = connection.createStatement();\n     ResultSet rows = statement.executeQuery("SELECT email FROM klienci WHERE id = 4")) {\n    rows.next();\n    System.out.println(rows.getString(1));\n}', [K]),
    18: J('D', 'Co wypisze:', ['imie', 'null', 'id; DROP TABLE klienci', 'id'], 'Nieznany klucz daje wartość domyślną. Do SQL trafi tylko napis, który sam wpisałeś do mapy.', 'java.util.Map<String, String> sort = java.util.Map.of("nazwa", "imie");\nString param = "id; DROP TABLE klienci";\nSystem.out.println(sort.getOrDefault(param, "id"));'),
    19: J('B', 'Co wypisze:', ['?, ?', '?, ?, ?', '1, 2, 3', '???'], 'Sklejasz same znaki zapytania, a numery podajesz przez setInt. Tak robi się bezpieczne IN.', 'List<Integer> ids = List.of(7, 8, 9);\nSystem.out.println(String.join(", ", java.util.Collections.nCopies(ids.size(), "?")));'),
    20: J('C', 'Co wypisze w H2:', ['1', '0', '2', 'Błąd'], 'UNION dokłada do wyniku wiersze z drugiego SELECT. Tak wyciąga się dane z zupełnie innej tabeli.', "String email = \"x' UNION SELECT haslo FROM konta --\";\nint found = 0;\ntry (Statement statement = connection.createStatement();\n     ResultSet rows = statement.executeQuery(\"SELECT email FROM klienci WHERE email = '\" + email + \"'\")) {\n    while (rows.next()) found++;\n}\nSystem.out.println(found);", [K, tab('konta', 'login VARCHAR(10), haslo VARCHAR(10)', [['admin', 'abc'], ['ewa', 'xyz']])]),
    21: Q('B', 'Czemu parametr jest bezpieczny?', ['Bo sterownik usuwa z niego apostrofy', 'Bo baza zna budowę polecenia, zanim zobaczy wartość', 'Bo wartość jest szyfrowana po drodze', 'Bo Java sprawdza, czy tekst zawiera SQL'], 'Wartość trafia w gotowe miejsce i może być już tylko wartością. Tekst zostaje przy tym nietknięty.'),
    22: Q('D', 'Użytkownik wybiera kolumnę do sortowania. Jak to zrobić?', ['ORDER BY ? i setString(1, kolumna)', 'ORDER BY " + kolumna, bo to nie jest wartość', 'Usunąć z nazwy średniki i skleić', 'Zamienić jego wybór na nazwę z własnej listy'], 'Parametr oznacza wartość, więc sortowałby po stałym tekście albo dał błąd. Lista przepuszcza tylko Twoje napisy.'),
    23: Q('A', 'Aplikacja usuwa z tekstu słowo OR. Co na to atakujący?', ['Napisze oR, || albo użyje UNION', 'Musi zrezygnować z tego rodzaju ataku', 'Zmieni przeglądarkę', 'Poda dłuższe hasło'], 'Sposobów zapisu jest zbyt wiele, by je wyliczyć. Przy okazji taki filtr zepsuje nazwisko ORLIK.'),
    24: Q('C', "Pole jest liczbą. Czy podwajanie apostrofów w id=5 OR 1=1 pomoże?", ['Tak, każdy atak wymaga apostrofu', 'Tak, jeśli liczba jest dodatnia', 'Nie, w tym tekście nie ma żadnego apostrofu', 'Nie, bo trzeba podwajać cyfry'], 'Zamień tekst na int i podaj przez setInt(). Zły numer odpadnie, zanim dotrze do bazy.'),
    25: Q('B', 'Na czym polega wstrzyknięcie drugiego rzędu?', ['Atak jest powtarzany dwa razy', 'Zapisany wcześniej tekst szkodzi, gdy inny kod go skleja', 'Atakuje dwie bazy jednocześnie, główną i zapasową', 'Wymaga dwóch apostrofów obok siebie'], 'Zapis był poprawny, zawinił późniejszy raport. Dane z własnej bazy też podawaj przez parametr.'),
    26: Q('D', 'Komunikaty błędów są ukryte, strona mówi tylko „znaleziono” albo nie. Czy dziura jest groźna?', ['Nie, bez komunikatu atak nie działa', 'Nie, atakujący nie widzi wtedy tabel', 'Tylko gdy baza jest duża', 'Tak, można zgadywać dane znak po znaku'], 'To ślepe wstrzyknięcie: każde pytanie daje odpowiedź tak lub nie. Automat zada ich tysiące.'),
    27: Q('A', 'Jak ślepy atak działa, gdy strona zawsze wygląda tak samo?', ['Mierzy czas odpowiedzi, np. z poleceniem czekania', 'Nie działa nigdy', 'Czyta plik konfiguracji z przeglądarki', 'Zgaduje hasło administratora całego systemu'], '„Jeśli pierwsza litera to A, poczekaj 5 sekund”. Samo opóźnienie jest odpowiedzią.'),
    28: Q('C', 'Czy Hibernate i Spring Data chronią przed tym atakiem?', ['Tak, zawsze i bez wyjątków', 'Nie, nigdy', 'Tak, dopóki sam nie skleisz zapytania', 'Tylko przy bazie H2'], 'Pod spodem są parametry. createQuery("… = \'" + x + "\'") i nativeQuery ze sklejaniem są tak samo dziurawe jak JDBC.'),
    29: Q('B', '@Query("select k from Klient k where k.email = :email"). Czy to bezpieczne?', ['Nie, brakuje znaku zapytania', 'Tak, :email to parametr z nazwą', 'Nie, bo JPQL nie obsługuje żadnych parametrów', 'Tylko dla liczb'], 'Nazwa po dwukropku działa jak ?, tylko czytelniej. Wartość podajesz w argumencie metody.'),
    30: Q('D', 'JPQL sklejony z cudzym tekstem. Czy to groźne, skoro to nie SQL?', ['Nie, JPQL nie trafia do bazy', 'Nie, Hibernate wycina apostrofy', 'Tylko przy zapisie danych', 'Tak, warunek też da się dopisać'], 'Nie wykonasz tak dowolnego SQL, ale OR 1=1 zwróci wszystkich. Używaj parametrów także tutaj.'),
    31: Q('A', 'Które dane trzeba traktować jak obce?', ['Wszystko spoza kodu: formularz, nagłówek, plik, inne API', 'Tylko pola widoczne w formularzu na stronie', 'Tylko dane od niezalogowanych użytkowników', 'Tylko teksty od nieznanych osób, i to dłuższe niż 100 znaków'], 'Nagłówek User-Agent i nazwa pliku też są pod kontrolą nadawcy. Parametr nic nie kosztuje, więc dawaj go zawsze.'),
    32: Q('C', 'Pole jest listą rozwijaną z trzema miastami. Czy trzeba parametru?', ['Nie, użytkownik nie wpisze nic innego', 'Nie, przeglądarka to sprawdzi', 'Tak, żądanie można wysłać z pominięciem strony', 'Tylko w starych przeglądarkach'], 'curl wyśle dowolny tekst. Strona pomaga uczciwemu użytkownikowi, a nie zatrzymuje atakującego.'),
    33: Q('B', 'Aplikacja łączy się z bazą jako właściciel wszystkich tabel. Co poprawić?', ['Nic, tak jest najwygodniej przy wdrażaniu', 'Dać jej konto tylko z potrzebnymi prawami', 'Dać jej konto administratora systemu', 'Zmieniać jej nazwę co tydzień'], 'Bez prawa DROP i dostępu do cudzych tabel udany atak zrobi mniej. To druga zapora, nie zamiast parametrów.'),
    34: Q('D', 'Migracje potrzebują ALTER TABLE, a aplikacja nie. Jak to ustawić?', ['Dać aplikacji wszystkie prawa', 'Robić migracje ręcznie z telefonu', 'Wyłączyć prawa w bazie', 'Dwa konta: jedno do migracji, drugie do pracy'], 'Konto z dużymi prawami działa tylko przez chwilę przy wdrożeniu. Na co dzień używane jest słabsze.'),
    35: Q('A', 'Zamówienie /zamowienia/11 pokazuje cudze dane, choć zapytanie ma parametr. Co to za błąd?', ['Brak sprawdzenia, czy zamówienie jest moje', 'SQL Injection', 'Za długi numer w adresie', 'Zły typ kolumny z numerem zamówienia'], 'Numer jest poprawny, tylko nie Twój (IDOR). Dodaj AND klient = ? z numerem z sesji.'),
    36: Q('C', 'Skąd wziąć numer klienta do warunku AND klient = ?', ['Z ukrytego pola formularza', 'Z adresu strony', 'Z sesji albo tokenu po stronie serwera', 'Z ciasteczka z numerem wpisanym jawnie'], 'Pole ukryte i adres zmieni każdy. Serwer sam wie, kto jest zalogowany.'),
    37: Q('B', 'Opis produktu zawiera <script>. Czy PreparedStatement go zatrzyma?', ['Tak, usunie znaczniki', 'Nie, zapisze tekst, a chronić trzeba przy wyświetlaniu', 'Tak, bo script to zakazane słowo', 'Nie, bo skrypty nie mieszczą się w bazie'], 'Dla bazy to zwykły tekst. Atak XSS działa dopiero w przeglądarce, React i Thymeleaf domyślnie go neutralizują.'),
    38: Q('D', 'Metoda przyjmuje int id i skleja "WHERE id = " + id. Czy to dziura?', ['Tak, zawsze', 'Tak, gdy id jest ujemne', 'Tak, przy liczbach większych niż milion, bo zmienią się w tekst', 'Nie, int nie pomieści SQL, ale ? i tak jest lepszy'], 'Ktoś kiedyś zmieni typ na String i dziura się otworzy. Parametr pozwala też bazie użyć tego samego planu.'),
    39: Q('A', 'Jak bezpiecznie zapytać o listę numerów w IN?', ['Dokleić tyle znaków ?, ile jest numerów', 'Wstawić listę przez jeden setString()', 'Skleić numery przecinkami z tekstu użytkownika', 'Wysłać listę w komentarzu'], 'Jeden ? to jedna wartość, więc „1,2,3” byłoby jednym tekstem. PostgreSQL zna też = ANY(?) z tablicą.'),
    40: Q('C', 'Pusta lista w IN (). Co zrobić?', ['Wysłać IN (), baza zwróci zero wierszy', 'Wstawić IN (NULL, NULL)', 'Oddać pustą listę bez pytania bazy', 'Usunąć cały warunek z zapytania'], 'IN () bywa błędem składni. Usunięcie warunku oddałoby wszystkich, czyli dokładnie odwrotność.'),
    41: Q('B', 'Filtry są opcjonalne. Czy dopisywanie „ AND miasto = ?” do StringBuildera jest bezpieczne?', ['Nie, każde sklejanie to dziura', 'Tak, bo dopisujesz stały napis, a wartość idzie osobno', 'Nie, do warunków trzeba używać zwykłego plusa zamiast klasy', 'Tak, StringBuilder sam zabezpiecza tekst'], 'Ważne, co sklejasz, a nie czym. Cudzy tekst ma trafić wyłącznie do listy wartości.'),
    42: Q('D', 'Test wyszukiwarki. Jaki jeden znak najszybciej pokaże dziurę?', ['Kropka', 'Spacja', 'Myślnik', 'Apostrof'], 'Błąd 500 po wpisaniu apostrofu prawie zawsze znaczy sklejanie. Dodaj taki przypadek do testów.'),
    43: Q('A', 'W logu widzisz mnóstwo błędów 42000 i tekstów z UNION. Co się dzieje?', ['Ktoś szuka dziury automatem', 'Baza potrzebuje indeksu', 'Skończyło się miejsce na dysku', 'Użytkownicy mylą się w nazwiskach'], 'Jeśli zapytania w ogóle się psują, sklejanie gdzieś jest. Znajdź to miejsce od razu, zanim automat je wykorzysta.'),
    44: Q('C', 'Zapora aplikacyjna (WAF) blokuje typowe ataki. Czy można zostawić sklejanie?', ['Tak, od tego jest WAF', 'Tak, dopóki producent WAF ją aktualizuje', 'Nie, da się ją obejść, więc to tylko dodatek', 'Nie, bo WAF wymaga sklejania'], 'WAF rozpoznaje znane wzory i daje czas na poprawkę. Przyczyna zostaje w kodzie.'),
    45: Q('B', 'Znalazłeś sklejanie w kodzie na produkcji. Co najpierw?', ['Dodać komentarz TODO i wrócić do tego w wolnej chwili', 'Zamienić na parametr i sprawdzić logi z tego miejsca', 'Zmienić nazwy tabel', 'Wyłączyć logi, żeby nie zdradzały dziury'], 'Trzeba też wiedzieć, czy ktoś już z tego skorzystał. Jeśli wyciekły dane osobowe, w grę wchodzi zgłoszenie do urzędu.'),
    46: Q('D', 'Czy wolno sprawdzać takie dziury na cudzej stronie?', ['Tak, jeśli niczego nie usuniesz', 'Tak, w nocy', 'Tak, gdy strona jest publiczna', 'Nie, bez zgody właściciela to przestępstwo'], 'Ćwicz na własnej bazie albo w miejscach do nauki, np. OWASP Juice Shop. Firmy dają zgodę w programach bug bounty.'),
    47: Q('A', 'PreparedStatement jest też często szybszy. Dlaczego?', ['Baza może użyć tego samego planu dla innych wartości', 'Wartości nie są wysyłane do bazy', 'Pomija sprawdzanie praw użytkownika do tabeli', 'Działa bez połączenia'], 'Tekst zapytania się nie zmienia. Sklejone zapytania są za każdym razem inne i trzeba je analizować od nowa.'),
    48: Q('C', 'setString() dla kolumny z datą. Co lepiej?', ['Skleić datę, bo to nie tekst użytkownika', 'Wpisać datę w apostrofach obok ?', 'setObject() z LocalDate', 'Zmienić kolumnę na VARCHAR'], 'Typ z Javy pasuje do typu w bazie i nie zależy od formatu zapisu. To nadal parametr, więc jest bezpiecznie.'),
    49: Q('B', 'Wartość null jako parametr w WHERE miasto = ?. Co wróci?', ['Wiersze bez miasta', 'Zero wierszy', 'Wszystkie wiersze', 'Wyjątek o SQL Injection'], 'Porównanie z NULL nigdy nie jest prawdą. Do braku wartości potrzebne jest IS NULL.'),
    50: Q('D', 'LIKE z parametrem, a klient wpisał samo %. Czy to SQL Injection?', ['Tak, bo zmienił zapytanie', 'Tak, bo % to komentarz', 'Nie, bo LIKE nie działa z parametrem', 'Nie, ale zobaczy więcej, niż powinien'], 'Budowa polecenia się nie zmieniła. Na dużej tabeli takie szukanie potrafi też mocno obciążyć bazę.'),
    51: Q('A', 'W LIKE … ESCAPE \'!\' klient wpisuje !. Co trzeba zrobić z tym znakiem?', ['Zamienić na !!, i to jako pierwszy', 'Usunąć go', 'Zamienić na %', 'Nic, jest zwykłym znakiem'], 'Gdybyś zaczął od %, dodane przez Ciebie ! zostałyby potem podwojone. Kolejność ma znaczenie.'),
    52: Q('C', 'Procedura składowana w bazie. Czy samo jej użycie chroni?', ['Tak, zawsze', 'Tak, bo nie ma SQL w Javie', 'Nie, jeśli w środku skleja tekst i go wykonuje', 'Nie, procedury w bazie nie przyjmują parametrów'], 'EXECUTE ze sklejonym napisem ma tę samą dziurę, tylko w innym miejscu. Wywołuj przez CallableStatement z ?.'),
    53: Q('B', 'Skrót hasła zamiast hasła w tabeli. Co daje przy wycieku?', ['Atakujący nic nie dostanie', 'Haseł nie widać wprost, trzeba je zgadywać', 'Baza sama zmieni hasła', 'Wyciek staje się legalny'], 'Wolny skrót z solą, np. bcrypt, mocno to utrudnia. Słabe hasła i tak ktoś zgadnie.'),
    54: Q('D', 'Logowanie: WHERE login = ? AND haslo = ? z hasłem w tabeli. Co jest źle?', ['Są dwa parametry zamiast jednego', 'Brakuje apostrofów', 'Trzeba użyć LIKE', 'Baza trzyma prawdziwe hasło'], 'Dziury SQL tu nie ma, ale wyciek tabeli odda wszystkie hasła. Pobierz skrót po loginie i porównaj w Javie.'),
    55: Q('A', 'Klient widzi: „Syntax error near \'\'\' in SELECT * FROM klienci WHERE…”. Co jest nie tak?', ['Zdradzamy budowę zapytania i samą dziurę', 'Za krótki komunikat', 'Komunikat powinien być po polsku', 'Nic, taki opis pomaga użytkownikowi poprawić dane'], 'Pokaż zwykłe zdanie, a szczegóły zostaw w logu. Potem napraw sklejanie, bo ukrycie nie wystarczy.'),
    56: Q('C', 'Ktoś mówi: „u nas to niemożliwe, mamy długość pola 50 znaków”. Prawda?', ['Tak, ataki są dłuższe', 'Tak, jeśli limit jest w HTML', 'Nie, x\' OR 1=1 -- ma kilkanaście znaków', 'Nie, bo limitu nie da się ustawić'], 'Limit warto mieć z innych powodów. Przed sklejaniem nie chroni.'),
    57: Q('B', 'Panel administratora używa tylko dwóch osób z firmy. Czy tam też parametry?', ['Nie, ufamy tym osobom i znamy je z imienia i nazwiska', 'Tak, konto można przejąć, a nazwisko może mieć apostrof', 'Nie, panel nie ma bazy', 'Tylko gdy panel jest w internecie'], 'Panel ma zwykle największe prawa, więc dziura jest tam najgroźniejsza. Parametr to też zwykła poprawność.'),
    58: Q('D', 'Pole „własny warunek SQL” w raportach. Jak to zrobić bezpieczniej?', ['Parametrem: WHERE ?', 'Wycinać słowo DROP', 'Ukryć pole przed gośćmi i wycinać słowo DROP z tekstu', 'Dać listę gotowych filtrów i konto tylko do odczytu'], 'Całego warunku nie da się podać jako wartości. Jeśli już musi być dowolny SQL, to na osobnym koncie i kopii danych.'),
    59: Q('A', 'Narzędzie zgłasza sklejanie, a doklejasz nazwę kolumny z enuma. Co zrobić?', ['Sprawdzić, że nic obcego tam nie trafi, i opisać wyjątek', 'Wyłączyć narzędzie w całym projekcie, bo się pomyliło', 'Zmienić enum na String', 'Usunąć sortowanie'], 'To fałszywy alarm, ale oceń każdy osobno. Krótki komentarz oszczędzi pytań następnej osobie.'),
    60: Q('C', 'Na przeglądzie kodu widzisz String.format("… WHERE email = \'%s\'", email). Ocena?', ['Dobrze, format zabezpiecza tekst', 'Dobrze, bo nie ma plusa', 'Dziura, to też sklejanie', 'Źle tylko dla liczb'], 'format, concat, + i StringBuilder z cudzym tekstem dają ten sam wynik. Liczy się to, co trafia do SQL.'),
    61: Q('B', 'Bloki tekstowy """…""" z formatted(email). Bezpieczny?', ['Tak, blok tekstowy oddziela dane', 'Nie, formatted wkleja tekst tak samo jak plus', 'Tak, od Javy 21', 'Nie, bo bloki tekstowe nie działają z zapytaniami SQL'], 'Blok tekstowy świetnie nadaje się do długiego SQL ze znakami ?. Samo wklejanie wartości zostaw parametrom.'),
    62: Q('D', 'Czy trzeba parametru dla stałej, np. WHERE status = \'NOWE\' wpisanej w kodzie?', ['Tak, zawsze', 'Tak, inaczej to dziura', 'Tylko gdy status ma polskie znaki', 'Nie, nikt obcy jej nie zmieni'], 'Stała napisana przez Ciebie jest częścią polecenia. Parametr jest dla tego, co przychodzi z zewnątrz lub się zmienia.'),
    63: Q('A', 'Bazy NoSQL, np. MongoDB. Czy problem znika?', ['Nie, zapytania sklejone z tekstu też można zmienić', 'Tak, bo nie ma w nich SQL', 'Tak, bo nie mają tabel', 'Nie, bo MongoDB pod spodem też używa języka SQL'], 'Nazywa się to NoSQL Injection. Zasada jest ta sama: dane osobno, polecenie osobno.'),
    64: Q('C', 'Runtime.exec("ping " + adres) z cudzym adresem. Jaki to rodzaj błędu?', ['Żaden, bo to nie jest zapytanie do bazy danych', 'SQL Injection', 'Ten sam pomysł: cudzy tekst staje się poleceniem', 'Zła nazwa zmiennej'], 'To wstrzyknięcie poleceń systemu. Podaj argumenty jako osobną listę w ProcessBuilder i sprawdź adres.'),
    65: Q('B', 'Gdzie na liście OWASP Top 10 szukać tego błędu?', ['W ogóle go tam nie ma', 'W kategorii Injection, czyli wstrzyknięcia', 'W kategorii „logowanie i nadzór”', 'W kategorii „słabe hasła”'], 'Ta grupa jest na liście od początku. Są tam też wstrzyknięcia poleceń systemu, a w nowszych wydaniach także XSS.'),
    66: Q('D', 'Kto odpowiada za brak tej dziury w Twojej metodzie?', ['Administrator bazy', 'Producent sterownika', 'Dostawca serwera', 'Ty, bo to Ty budujesz zapytanie'], 'Baza wykona wszystko, co jej wyślesz. Reszta zespołu może tylko ograniczyć szkody.'),
    67: Q('A', 'Zapytanie z parametrami trafia do logu razem z wartościami. O czym pamiętać?', ['Nie zapisywać haseł i danych osobowych', 'Zamieniać ? na apostrofy', 'Wyłączyć parametry na czas logowania', 'Log musi być w tej samej bazie'], 'Podgląd w logu jest tylko do czytania. Nie kopiuj z niego gotowych, sklejonych zapytań do kodu.'),
    68: Q('C', 'Tekst z nową linią w logu: „ok\\nINFO admin zalogowany”. Co można nim zrobić?', ['Skasować tabelę', 'Zmienić hasło', 'Podrobić wpis w dzienniku', 'Zatrzymać serwer'], 'To wstrzyknięcie do logów. Zamieniaj znaki nowej linii albo zapisuj log jako JSON.'),
    69: Q('B', 'setMaxRows(100) albo LIMIT. Jak to pomaga przy wycieku?', ['Zatrzymuje każdy atak', 'Jedno żądanie nie odda całej tabeli', 'Usuwa apostrofy z tekstu', 'Szyfruje wynik'], 'To tylko spowalnia, bo można pytać wiele razy. Przy okazji chroni pamięć serwera.'),
    70: Q('D', 'Jaki test najlepiej pilnuje bezpiecznej metody na przyszłość?', ['Test, że metoda ma krótką nazwę', 'Test czasu działania', 'Ręczne klikanie po stronie przed każdym wydaniem nowej wersji', 'Test z apostrofem i atakiem, który oczekuje zera wierszy'], 'Gdy ktoś kiedyś wróci do sklejania, test padnie od razu. Działa przy każdym budowaniu projektu.'),
    71: Q('A', 'Podałeś przez parametr tekst DROP TABLE klienci. Co zrobi baza?', ['Potraktuje go jak zwykłą wartość', 'Usunie tabelę', 'Odrzuci połączenie', 'Zapyta o potwierdzenie'], 'Możesz go nawet zapisać jako imię. Groźny jest dopiero wtedy, gdy trafi do treści polecenia.'),
    72: Q('C', 'Czemu nie usuwać apostrofów z każdego tekstu „na wszelki wypadek”?', ['Bo przeglądanie każdego tekstu znak po znaku trwa zbyt długo', 'Bo apostrofy są potrzebne bazie', 'Bo psuje dane, np. O\'Neil, a nie chroni przy liczbach', 'Bo Java tego nie potrafi'], 'Parametr zostawia tekst bez zmian i chroni w obu przypadkach. Nic nie trzeba czyścić.'),
    73: Q('B', 'Statement zamiast PreparedStatement. Kiedy jest w porządku?', ['Nigdy, należy go unikać za wszelką cenę', 'Gdy całe polecenie to stały napis z kodu', 'Gdy użytkownik jest zalogowany', 'Gdy tabela ma mniej niż 100 wierszy'], 'Np. SELECT COUNT(*) FROM klienci. Wielu i tak pisze zawsze PreparedStatement, żeby nie musieć się zastanawiać.'),
    74: Q('D', 'Nazwa tabeli zależy od roku: zamowienia_2026. Rok przychodzi z adresu. Co zrobić?', ['Wstawić przez FROM ?', 'Skleić, bo rok to przecież liczba, a nie tekst', 'Usunąć z roku spacje', 'Zamienić na int, sprawdzić zakres i dopiero skleić'], 'Liczba z zakresu 2020–2030 niczego nie wstrzyknie. Lepiej jednak mieć jedną tabelę z kolumną z datą.'),
    75: Q('A', 'Cudzysłów wokół nazwy: "ORDER BY \\"" + kolumna + "\\"". Czy to wystarczy?', ['Nie, cudzysłów w tekście go zamknie, użyj listy', 'Tak, cudzysłów zabezpiecza wszystko', 'Tak, ale tylko w PostgreSQL', 'Nie, bo cudzysłów jest zabroniony w SQL'], 'To ten sam problem co z apostrofem. Są funkcje do cytowania nazw, ale własna lista jest prostsza i pewniejsza.'),
    76: Q('C', 'Atak wymaga zgodnej liczby kolumn w UNION. Czy dodatkowe kolumny go zatrzymają?', ['Tak, na zawsze', 'Tak, jeśli jest ich ponad 10', 'Nie, atakujący sprawdzi po kolei 1, 2, 3…', 'Nie, UNION nie patrzy na kolumny'], 'Dopisuje NULL tyle razy, aż błąd zniknie. Automaty robią to w kilka sekund.'),
    77: Q('B', 'Jakie prawa dać aplikacji, która tylko pokazuje katalog książek?', ['ALL PRIVILEGES na wszystko', 'SELECT na tabelach katalogu', 'DELETE, żeby mogła sprzątać', 'Prawa administratora serwera'], 'Nawet udany atak nie zmieni wtedy cen ani nie zajrzy do klientów. To zasada najmniejszych uprawnień.'),
    78: Q('D', 'Odczytałeś z bazy nazwę produktu i sklejasz z nią drugie zapytanie. Dopuszczalne?', ['Tak, to nasze dane', 'Tak, jeśli pierwsze zapytanie miało ?', 'Tylko dla krótkich nazw', 'Nie, ktoś kiedyś wpisał ją w formularzu'], 'Dane nie stają się bezpieczne przez to, że leżały w bazie. Każde zapytanie ma mieć własne parametry.'),
    79: Q('A', 'Czym różni się sprawdzanie danych od parametrów?', ['Sprawdzanie pilnuje sensu, parametr pilnuje budowy SQL', 'Niczym, wystarczy jedno z nich', 'Sprawdzanie działa tylko w przeglądarce', 'Parametr sprawdza też format adresu e-mail i zakres wieku'], 'Wiek 200 to zły sens, ale bezpieczny SQL. O\'Neil to dobry sens, a bez parametru psuje zapytanie.'),
    80: Q('C', 'Nowy kolega pyta, kiedy użyć znaku zapytania. Najprostsza zasada?', ['Gdy tekst ma apostrof', 'Gdy tabela jest ważna', 'Zawsze, gdy wartość jest w zmiennej', 'Gdy poprosi o to klient'], 'Nie musi wtedy oceniać, skąd zmienna pochodzi. Mniej decyzji to mniej pomyłek.'),
    81: Q('B', 'Biblioteka jOOQ albo Criteria API buduje zapytanie z metod. Co z wartościami?', ['Są wklejane w tekst', 'Stają się parametrami same', 'Trzeba je zabezpieczać ręcznie', 'Trafiają do komentarza'], 'Dlatego dobrze nadają się do filtrów, które mogą być puste. Uważaj na metody przyjmujące czysty SQL w tekście.'),
    82: Q('D', 'NamedParameterJdbcTemplate i :miasto. Czym to jest pod spodem?', ['Sklejaniem tekstu z mapą', 'Zapytaniem bez parametrów', 'Innym rodzajem bazy', 'PreparedStatement ze znakami ?'], 'Spring zamienia nazwy na ? i pilnuje kolejności. Listę w IN (:ids) sam rozpisze na kilka znaków.'),
    83: Q('A', 'jdbcTemplate.query("… WHERE miasto = \'" + city + "\'", mapper). Czy Spring to uratuje?', ['Nie, dostaje już sklejony tekst', 'Tak, JdbcTemplate zawsze używa parametrów', 'Tak, jeśli mapper jest rekordem', 'Tak, ale tylko dla SELECT'], 'Wartość podaj jako argument: query("… = ?", mapper, city). Biblioteka nie odróżni Twojego tekstu od cudzego.'),
    84: Q('C', 'Co najczęściej ujawnia sklejanie, zanim zrobi to atakujący?', ['Brak indeksu', 'Zbyt mały ekran', 'Klient z apostrofem w nazwisku', 'Zmiana czasu na letni'], 'Zgłoszenie „nie mogę założyć konta jako O\'Connor” potraktuj jak alarm bezpieczeństwa.'),
    85: Q('B', 'Atakujący odczytał tabelę kluczy do płatności. Co poza załataniem dziury?', ['Nic, dziura jest zamknięta', 'Wymienić wszystkie klucze i hasła, które tam były', 'Zmienić nazwę tabeli', 'Ponownie uruchomić serwer'], 'Skopiowany klucz działa dalej. Najlepiej w ogóle nie trzymać takich sekretów w zwykłej tabeli.'),
    86: Q('D', 'Czy szyfrowane połączenie (HTTPS, TLS do bazy) chroni przed tym atakiem?', ['Tak, tekst jest zaszyfrowany', 'Tak, ale tylko od strony bazy', 'Tak, jeśli certyfikat jest ważny', 'Nie, atak jedzie bezpiecznym kanałem jak każde żądanie'], 'Szyfrowanie chroni przed podsłuchem po drodze. Treść żądania i tak przygotowuje nadawca.'),
    87: Q('A', 'Pole liczby przychodzi jako tekst „12abc”. Co powinna odpowiedzieć aplikacja?', ['400 z prośbą o poprawny numer', '500 i ślad wyjątku', '200 i pustą stronę', 'Zapytać bazę i zobaczyć, co się stanie'], 'Integer.parseInt rzuci NumberFormatException. Złap go i pokaż jasny komunikat, zanim użyjesz bazy.'),
    88: Q('C', 'Rekrutacja: „jak bronisz się przed SQL Injection?” Najlepsza odpowiedź?', ['Usuwam apostrofy i słowo DROP', 'Używam długich nazw tabel i zapory', 'Parametry, lista dozwolonych nazw, małe prawa konta', 'Trzymam bazę na osobnym serwerze'], 'Dodaj, że parametr nie działa dla nazw kolumn. To odróżnia zrozumienie od wyuczonej regułki.'),
    89: Q('B', 'Rekrutacja: „czy PreparedStatement wystarczy zawsze?”', ['Tak, to pełna ochrona aplikacji', 'Dla wartości tak, dla nazw kolumn i uprawnień nie', 'Nie, trzeba dodać usuwanie apostrofów', 'Nie, bo działa tylko z SELECT'], 'Podaj przykład sortowania i cudzego zamówienia. Oba wymagają osobnego rozwiązania.'),
    90: Q('D', 'W projekcie jest 40 sklejonych zapytań. Od których zacząć?', ['Od najkrótszych', 'Od najstarszych plików', 'Od tych w testach', 'Od dostępnych z internetu bez logowania'], 'Tam atakujący dotrze najłatwiej. Równolegle włącz w budowaniu projektu regułę, która nie wpuści nowych.'),
    91: Q('A', 'H2 z ALLOW_LITERALS NONE w testach. Co daje?', ['Zapytania z wartością wpisaną w tekst od razu padają', 'Zapytania działają szybciej', 'Baza przyjmuje tylko liczby', 'Testy nie potrzebują danych'], 'Sklejanie wychodzi na jaw nawet przy zwykłych danych. Trzeba wtedy usunąć też własne stałe z zapytań.'),
    92: Q('C', 'Czy atak może zmienić dane przez zapytanie SELECT?', ['Nie, SELECT tylko czyta', 'Tak, zawsze i w każdej bazie', 'Czasem, gdy baza przyjmie drugie polecenie po średniku', 'Tylko gdy tabela jest pusta'], 'W H2 i w PostgreSQL zwykłe Statement to dopuszcza, MySQL domyślnie nie. Samo czytanie cudzych danych i tak wystarczy na katastrofę.'),
    93: Q('B', 'Program tworzy użytkownika bazy: CREATE USER " + nazwa. Czy da się tu użyć ?', ['Tak, jak w SELECT', 'Zwykle nie, więc sprawdź nazwę ścisłym wzorem', 'Tak, ale tylko z setInt()', 'Nie, więc sklejaj bez sprawdzania'], 'Polecenia zmieniające budowę bazy zazwyczaj nie przyjmują parametrów. Wzór [a-z][a-z0-9_]{0,30} nie przepuści niczego groźnego.'),
    94: Q('D', 'Która zmiana naprawdę usuwa dziurę?', ['Krótszy limit pola', 'Ukryty komunikat o błędzie', 'Nowa zapora przed serwerem', 'Zamiana sklejania na ?'], 'Pozostałe utrudniają atak albo ograniczają skutki. Przyczyna to mieszanie poleceń z danymi.'),
    95: Q('A', 'Co zobaczysz w bazie po bezpiecznym zapisie tekstu x\' OR \'1\'=\'1?', ['Dokładnie ten tekst', 'Tekst bez apostrofów', 'Pusty wiersz', 'Wynik porównania, czyli TRUE'], 'Nic nie zostało zmienione ani wykonane. Dalej uważaj na raporty, które mogłyby go skleić.'),
    96: Q('C', 'Czemu lista dozwolonych jest lepsza od listy zakazanych?', ['Jest krótsza w zapisie', 'Działa bez kodu', 'Nieznane odrzuca, a nie przepuszcza', 'Nie trzeba jej nigdy zmieniać'], 'Przy zakazach musisz przewidzieć każdy pomysł atakującego. Przy zgodach wystarczy znać własne potrzeby.'),
    97: Q('B', 'Kod z internetu ma sklejone zapytanie „dla prostoty przykładu”. Co zrobić?', ['Wkleić, przykład przecież działa', 'Przepisać na parametry przed użyciem', 'Dodać komentarz z linkiem', 'Zmienić nazwy zmiennych'], 'Tak dziury trafiają na produkcję. To samo dotyczy kodu podpowiedzianego przez narzędzia AI.'),
    98: Q('D', 'Zapytanie ma 3 znaki ?, a ustawiłeś 2 wartości. Co się stanie?', ['Trzecia będzie pusta i znajdzie wszystko', 'Trzecia przyjmie wartość drugiej', 'Atakujący ustawi trzecią', 'SQLException przy wykonaniu'], 'Baza nie zgaduje. Numeracja zaczyna się od 1, a nie od 0, i to najczęstsza przyczyna tego błędu.'),
    99: Q('A', 'Który kod jest bezpieczny?', ['prepareStatement("… = ?") i setString(1, x)', 'prepareStatement("… = \'" + x + "\'")', 'createStatement() i "… = \'%s\'".formatted(x)', 'createStatement() i x.replace("\'", "")'], 'Tylko w pierwszym x nigdy nie wchodzi do treści polecenia. W pozostałych trzech trafia tam, choć inną drogą.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Dobre hasło do bazy załatwia sprawę', 'Czyść tekst, aż będzie bezpieczny', 'Polecenie pisze programista, użytkownik podaje tylko wartości', 'Atakują tylko duże firmy'], 'Pilnuje tego znak zapytania. Tam, gdzie nie działa, wybierasz z własnej listy.'),
  },
  grafiki: [
    { plik: 'q-login', pytania: [13], svg: ['tabele', { title: "Logowanie bez hasła: login admin' --",
      alt: 'Po wpisaniu admin, apostrofu i dwóch myślników warunek na hasło staje się komentarzem i baza go pomija.',
      tables: [{ name: 'jak baza czyta sklejone zapytanie', cols: ['kawałek', 'kto napisał', 'co robi'], rows: [["WHERE login = '", 'programista', 'zaczyna tekst'], ["admin'", 'atakujący', 'kończy tekst'], ['--', 'atakujący', 'zaczyna komentarz'], ["' AND haslo = '…'", 'programista', 'pominięte']], cell: { '1,1': 'no', '2,1': 'no', '3,2': 'host' } }], note: "Zostaje samo: WHERE login = 'admin'. Hasła nikt nie sprawdza." }] },
    { plik: 'q-union', pytania: [20, 76], svg: ['tabele', { title: 'UNION dokleja wiersze z innej tabeli', arrow: false,
      alt: 'Szukanie adresu nic nie znalazło, ale UNION dołączył do wyniku hasła z tabeli konta.',
      tables: [{ name: 'konta', cols: ['login', 'haslo'], rows: [['admin', 'abc'], ['ewa', 'xyz']], cell: { '0,1': 'no', '1,1': 'no' } }, { name: 'co zobaczy atakujący', cols: ['email'], rows: [['abc'], ['xyz']], cell: { '0,0': 'no', '1,0': 'no' } }], note: 'Hasła wyszły w kolumnie, w której miały być adresy.' }] },
    { plik: 'q-gdzie', pytania: [15, 22, 39], svg: ['tabele', { title: 'Gdzie działa znak zapytania',
      alt: 'Parametr działa dla wartości w WHERE, INSERT i LIMIT. Dla nazw tabel, kolumn i kierunku sortowania potrzebna jest własna lista.',
      tables: [{ name: 'część zapytania', cols: ['co się zmienia', 'przykład', 'jak podać'], rows: [['wartość', 'WHERE miasto = ?', 'parametr'], ['lista wartości', 'WHERE id IN (?, ?, ?)', 'parametr na każdą'], ['kolumna', 'ORDER BY imie', 'własna lista nazw'], ['kierunek', 'DESC', 'własna lista nazw'], ['tabela', 'FROM klienci', 'własna lista nazw']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'host', '3,2': 'host', '4,2': 'host' } }], note: 'Nazwy baza musi znać od razu, wartości mogą przyjść później.' }] },
    { plik: 'q-filtry', pytania: [23, 24, 72], svg: ['tabele', { title: 'Czyszczenie tekstu kontra parametr',
      alt: 'Każdy sposób czyszczenia ma tekst, który go omija albo psuje dane. Parametr radzi sobie ze wszystkimi.',
      tables: [{ name: 'co się stanie', cols: ['sposób', 'co przejdzie', "nazwisko O'Neil"], rows: [['usuń słowo OR', 'oR, ||, UNION', 'psuje zapytanie'], ["usuń '", '5 OR 1=1', 'ONeil'], ["podwój '", '5 OR 1=1', 'dobrze'], ['parametr ?', 'nic', 'dobrze']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'ok', '0,2': 'no', '1,2': 'no', '2,2': 'ok', '3,2': 'ok' } }], note: 'Tylko ostatni wiersz jest zielony w obu kolumnach.' }] },
    { plik: 'q-drugi', pytania: [25, 78], svg: ['przeplyw', { title: 'Groźny tekst może poczekać w bazie',
      alt: 'Formularz zapisuje złośliwy tekst poprawnie, przez parametr. Miesiąc później raport skleja go z SQL i dopiero wtedy atak działa.',
      steps: [{ code: 'formularz', lines: ['imię:', "x' OR '1'='1"], tone: 'no' }, { code: 'zapis z ?', lines: ['poprawny,', 'nic się nie dzieje'], tone: 'ok' }, { code: 'baza', lines: ['zwykły tekst', 'w kolumnie'], tone: 'net' }, { code: 'raport', lines: ['skleja SQL', 'i oddaje wszystko'], tone: 'no' }], note: 'Naprawić trzeba raport, bo zapis był dobry.' }] },
  ],
};
