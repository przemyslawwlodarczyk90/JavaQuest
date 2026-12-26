// 08/11 Filtrowanie: AND/OR/NOT, LIKE, BETWEEN i daty, IN, EXISTS, bezpieczne wyszukiwanie, indeksy
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const prod = tab('produkty', 'id INT, nazwa VARCHAR(20), dzial VARCHAR(20), cena INT', [[1, 'kalosze', 'buty', 80], [2, 'kapcie', 'buty', 30], [3, 'szal', 'dodatki', 45], [4, 'beret', null, null]]);
const zam = tab('zamowienia', 'nr INT, utworzono TIMESTAMP', [[1, '2026-05-01 00:00:00'], [2, '2026-05-31 00:00:00'], [3, '2026-05-31 10:00:00'], [4, '2026-06-01 00:00:00']]);
const kl = tab('klienci', 'id INT, imie VARCHAR(20)', [[1, 'Ala'], [2, 'Olek'], [3, 'Ewa']]);
const zk = tab('zamowienia', 'nr INT, klient_id INT', [[10, 1], [11, 1], [12, 3]]);
const start = `CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(30), dzial VARCHAR(20), cena INT, sztuk INT);
INSERT INTO produkty VALUES (1, 'Kalosze', 'buty', 80, 5), (2, 'kapcie', 'buty', 30, 0), (3, 'szal', 'dodatki', 45, 2), (4, 'beret', 'dodatki', 25, 7), (5, 'klapki', 'lato', 35, 0);`;
const klienci = `CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20));
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, kwota INT);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');
INSERT INTO zamowienia VALUES (10, 1, 50), (11, 1, 300), (12, 3, 40);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient klika: „buty lub dodatki, do 50 zł, dostępne od ręki”. Sklep pokazuje kozaki za 400 zł. Zabrakło jednej pary nawiasów. Nauczysz się pisać warunki, które znaczą dokładnie to, co miały znaczyć, także dla tekstów i dat.' },
    { naglowek: 'Filtrowanie danych — WHERE i operatory logiczne', nowyNaglowek: 'WHERE pyta każdy wiersz', tekst: 'Baza sprawdza warunek dla każdego wiersza i zostawia te, dla których wyszła prawda. `AND` wymaga wszystkich warunków, `OR` choć jednego, a `NOT` odwraca wynik. Gdy wartość jest pusta, wynik brzmi „nie wiadomo” i wiersz odpada.' },
    { naglowek: 'WHERE jako coraz precyzyjniejsze sito', nowyNaglowek: 'Bramka na koncercie', tekst: 'Ochroniarz pyta: „bilet i dowód?”. Każde `AND` dokłada wymaganie, więc wchodzi mniej osób. „Bilet lub zaproszenie?” to `OR`: wchodzi więcej. Kłopot zaczyna się przy poleceniu „zaproszenie lub bilet i dowód”. Czy zaproszony też musi mieć dowód?' },
    { naglowek: 'Priorytet operatorów logicznych', nowyNaglowek: 'AND łączy mocniej niż OR', tekst: 'Klient chce buty lub dodatki, ale do 50 zł:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: "dzial = 'buty' OR dzial = 'dodatki' AND cena <= 50",
      alt: 'Bez nawiasów kozaki za 400 zł przechodzą, bo warunek na cenę dotyczy tylko dodatków. Z nawiasami kozaki odpadają, a kapcie i szal zostają.',
      tables: [{ name: 'co zobaczy klient?', cols: ['nazwa', 'dzial', 'cena', 'bez nawiasów', '(… OR …) AND …'], rows: [['kozaki', 'buty', 400, 'tak', 'nie'], ['kapcie', 'buty', 30, 'tak', 'tak'], ['szal', 'dodatki', 45, 'tak', 'tak'], ['torba', 'dodatki', 90, 'nie', 'nie']], cell: { '0,3': 'no', '0,4': 'ok' } }], note: 'Mieszasz AND z OR? Zawsze dodaj nawiasy.' }] } },
    { naglowek: 'AND, OR, NOT', nowyNaglowek: 'Praktyka: warunki', tekst: 'Porównania możesz łączyć. `<>` znaczy „różne”:', kod: `SELECT nazwa FROM produkty
WHERE (dzial = 'buty' OR dzial = 'dodatki')
  AND cena <= 50
  AND sztuk > 0;

WHERE dzial IN ('buty', 'dodatki')           -- krócej niż dwa OR
WHERE cena BETWEEN 30 AND 50                 -- razem z 30 i 50
WHERE NOT (cena > 50 OR sztuk = 0)           -- to samo: cena <= 50 AND sztuk <> 0
WHERE uwagi IS NULL                          -- puste, nigdy „= NULL”` },
    { naglowek: 'LIKE — dopasowanie wzorca tekstowego', nowyNaglowek: 'Praktyka: szukanie w tekście', tekst: '`%` to dowolny ciąg znaków, także pusty. `_` to dokładnie jeden znak:', kod: `WHERE nazwa LIKE 'ka%'                       -- zaczyna się na „ka”
WHERE nazwa LIKE '%pcie'                     -- kończy się na „pcie”
WHERE nazwa LIKE '%al%'                      -- ma w środku „al”
WHERE kod LIKE 'A_1'                         -- AB1, AX1, ale nie A1

WHERE LOWER(nazwa) LIKE 'ka%'                -- Kalosze i kapcie
WHERE opis LIKE '%50!%%' ESCAPE '!'          -- prawdziwy znak %: „50%”

// Java: procenty dodaj do wartości, nie do zapytania
query.setString(1, "%" + text.toLowerCase(Locale.ROOT) + "%");   // … LIKE ?` },
    { naglowek: 'Jak zbudować złożony warunek filtrowania', nowyNaglowek: 'Zamówienia z maja', tekst: 'Kolumna ma też godzinę. `BETWEEN` do 31 maja kończy się o północy, na początku tego dnia:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Które zamówienia są z maja?',
      alt: 'Zamówienie z 31 maja z godziny 10:00 gubi się przy BETWEEN do 31 maja. Warunek od 1 maja i mniej niż 1 czerwca znajduje je poprawnie.',
      tables: [{ name: 'zamowienia', cols: ['utworzono', 'BETWEEN 1.05 AND 31.05', '>= 1.05 AND < 1.06'], rows: [['01.05 00:00', 'tak', 'tak'], ['31.05 00:00', 'tak', 'tak'], ['31.05 10:00', 'nie', 'tak'], ['01.06 00:00', 'nie', 'nie']], cell: { '2,1': 'no', '2,2': 'ok' } }], note: 'Od początku miesiąca (z nim) do początku następnego (bez niego).' }] } },
    { naglowek: 'BETWEEN i IN — zwięzłe alternatywy', nowyNaglowek: 'Praktyka: czy coś istnieje w drugiej tabeli?', tekst: '`EXISTS` pyta, czy znajdzie się choć jeden pasujący wiersz. Klient nie powtórzy się, nawet gdy ma dziesięć zamówień:', kod: `SELECT imie FROM klienci k                   -- kto coś zamówił
WHERE EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id);

SELECT imie FROM klienci k                   -- kto nie zamówił nic
WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id);

SELECT imie FROM klienci
WHERE id IN (SELECT klient_id FROM zamowienia);

-- uważaj: jedno puste klient_id i NOT IN nie zwróci nikogo` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Filtry w sklepie: dział, cena od i do, dostępność.\n- Wyszukiwarka: „kal” ma znaleźć „Kalosze”.\n- Raport za maj, w którym brakuje ostatniego dnia.\n- Lista klientów, którzy jeszcze nic nie kupili.' },
    { naglowek: 'Pułapka: porównanie z NULL przez =', nowyNaglowek: 'Pułapki', tekst: '- `cena <> 30` pomija też wiersze z pustą ceną.\n- `NOT IN` z listą, w której jest `NULL`, nie zwraca nic.\n- `BETWEEN 50 AND 30`: najpierw musi być mniejsza liczba, inaczej wynik jest pusty.\n- `LIKE \'%kal%\'` nie użyje zwykłego indeksu, bo początek jest nieznany.\n- `WHERE YEAR(utworzono) = 2026` liczy funkcję dla każdego wiersza.\n- Numery trzymane jako tekst: `\'10\' < \'9\'` to prawda.' },
    { naglowek: 'Porównanie NULL przez operator =', nowyNaglowek: 'Źle: warunek sklejony i bez nawiasów', tekst: 'Tekst od użytkownika staje się częścią polecenia:', kod: `String sql = "SELECT * FROM produkty WHERE nazwa LIKE '%" + text + "%'"
        + " AND dzial = 'buty' OR dzial = 'dodatki'";
// text = "' OR 1=1 --"      pokaże wszystko
// text = "100%"             znak % znaczy „cokolwiek”

WHERE MONTH(utworzono) = 5                   -- maj z każdego roku` },
    { naglowek: 'Naprawa: IS NULL zamiast = NULL', nowyNaglowek: 'Dobrze: nawiasy, parametry, przedział', tekst: 'Zapytanie jest stałe, a zmieniają się tylko wartości:', kod: `String sql = """
        SELECT id, nazwa FROM produkty
        WHERE dzial IN ('buty', 'dodatki')
          AND LOWER(nazwa) LIKE ? ESCAPE '!'
          AND dodano >= ? AND dodano < ?
        ORDER BY id""";

static String contains(String text) {
    String safe = text.toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_");
    return "%" + safe + "%";
}` },
    { naglowek: 'Katalog: operatory filtrowania WHERE', nowyNaglowek: 'Ściąga', tekst: 'Operatory i różnice między bazami:', kod: `=  <>  <  <=  >  >=                     kolejność: NOT, potem AND, potem OR
a BETWEEN 1 AND 5                       a >= 1 AND a <= 5
a IN (1, 2, 3)       a NOT IN (…)       uwaga na NULL w liście
a IS NULL            a IS NOT NULL      a IS DISTINCT FROM b   (NULL jak zwykła wartość)
a LIKE 'x%'          a LIKE '_x'        % dowolnie dużo, _ jeden znak

bez wielkości liter  LOWER(a) LIKE 'x%'      PostgreSQL, H2: a ILIKE 'x%'
wzorzec regex        PostgreSQL: a ~ '^x'    MySQL, H2: a REGEXP '^x'
cały miesiąc         d >= '2026-05-01' AND d < '2026-06-01'

EXISTS (SELECT 1 FROM … WHERE …)        NOT EXISTS (…)` },
    { naglowek: 'Kiedy który operator', tekst: '- Kilka znanych wartości: `IN`.\n- Zakres liczb: `BETWEEN`. Zakres dat z godziną: `>=` i `<`.\n- Początek słowa: `LIKE \'kal%\'`. Szukanie w długich tekstach: wyszukiwanie pełnotekstowe.\n- „Ma” lub „nie ma” w drugiej tabeli: `EXISTS`, `NOT EXISTS`.' },
    { naglowek: 'Podsumowanie', tekst: 'Czytaj warunek na głos i sprawdź go na wierszu, który nie powinien przejść. Przy `AND` z `OR` pisz nawiasy, przy datach używaj początku następnego okresu, a wartości od użytkownika podawaj przez `?`. Pamiętaj, że puste pole nie spełnia ani `=`, ani `<>`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Znajdź produkty z działu buty lub dodatki, do 50 zł, dostępne od ręki. Porównaj wersję z nawiasami i bez.', hint: 'AND liczy się przed OR.', solution: P(start, `db.show("SELECT nazwa, dzial, cena, sztuk FROM produkty WHERE dzial = 'buty' OR dzial = 'dodatki' AND cena <= 50 AND sztuk > 0 ORDER BY id"); // także Kalosze za 80 i kapcie bez zapasu
db.show("SELECT nazwa, dzial, cena, sztuk FROM produkty WHERE (dzial = 'buty' OR dzial = 'dodatki') AND cena <= 50 AND sztuk > 0 ORDER BY id"); // szal, beret
db.show("SELECT nazwa FROM produkty WHERE dzial IN ('buty', 'dodatki') AND cena <= 50 AND sztuk > 0 ORDER BY id"); // to samo, bez ryzyka`) },
    2: { prompt: 'Wypisz, co znajdzie sześć wzorców LIKE. Najpierw zgadnij wynik, potem uruchom.', hint: '% to także zero znaków, _ to dokładnie jeden.', solution: P("CREATE TABLE slowa (s VARCHAR(20));\nINSERT INTO slowa VALUES ('kot'), ('koty'), ('kotek'), ('Kot'), ('robot'), ('kt');", `for (String pattern : List.of("kot", "kot%", "kot_", "%ot", "k%t", "%o%o%")) {
    System.out.println(pattern);
    db.show("SELECT s FROM slowa WHERE s LIKE '" + pattern + "' ORDER BY s");
}
// kot: kot | kot%: kot, kotek, koty | kot_: koty | %ot: Kot, kot, robot | k%t: kot, kt | %o%o%: robot`) },
    3: { prompt: 'Napisz wyszukiwarkę, która znajdzie „Kalosze” po wpisaniu „kal”, „KAL” i „ kal ”.', hint: 'strip() i toLowerCase(Locale.ROOT) w Javie, LOWER(nazwa) w SQL.', solution: P(start, `for (String text : List.of("kal", "KAL", " kal ", "xyz")) System.out.println("[" + text + "] " + search(db.connection, text));
// trzy razy [Kalosze], potem []`, `static List<String> search(Connection connection, String text) throws SQLException {
    try (PreparedStatement query = connection.prepareStatement("SELECT nazwa FROM produkty WHERE LOWER(nazwa) LIKE ? ORDER BY id")) {
        query.setString(1, "%" + text.strip().toLowerCase(Locale.ROOT) + "%");
        try (ResultSet rows = query.executeQuery()) {
            List<String> names = new ArrayList<>();
            while (rows.next()) names.add(rows.getString(1));
            return names;
        }
    }
}

`) },
    4: { prompt: 'Użytkownik szuka „50%” i „a_b”. Sprawdź, co znajdzie zwykłe LIKE, a co wersja z ESCAPE.', hint: 'Dopisz znak ucieczki przed %, _ i przed nim samym.', solution: P("CREATE TABLE opisy (o VARCHAR(30));\nINSERT INTO opisy VALUES ('rabat 50%'), ('500 sztuk'), ('plik a_b'), ('plik axb');", `for (String text : List.of("50%", "a_b")) {
    System.out.println(text + " zwykłe: " + find(db.connection, "%" + text + "%"));
    System.out.println(text + " z ESCAPE: " + find(db.connection, contains(text)));
}`, `static String contains(String text) {
    return "%" + text.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
}

static List<String> find(Connection connection, String pattern) throws SQLException {
    try (PreparedStatement query = connection.prepareStatement("SELECT o FROM opisy WHERE o LIKE ? ESCAPE '!' ORDER BY o")) {
        query.setString(1, pattern);
        try (ResultSet rows = query.executeQuery()) {
            List<String> result = new ArrayList<>();
            while (rows.next()) result.add(rows.getString(1));
            return result; // zwykłe: po dwa wyniki, z ESCAPE: po jednym
        }
    }
}

`) },
    5: { prompt: 'Policz zamówienia z maja trzema sposobami: BETWEEN, MONTH() i przedziałem. Które gubią lub dodają wiersze?', hint: 'Dodaj zamówienie z 31 maja po południu i z maja poprzedniego roku.', solution: P(`CREATE TABLE zamowienia (nr INT, utworzono TIMESTAMP);
INSERT INTO zamowienia VALUES (1, '2026-05-01 00:00:00'), (2, '2026-05-31 15:30:00'), (3, '2026-06-01 00:00:00'), (4, '2025-05-10 12:00:00');`, `db.show("SELECT nr FROM zamowienia WHERE utworzono BETWEEN '2026-05-01' AND '2026-05-31' ORDER BY nr"); // 1, brakuje 2
db.show("SELECT nr FROM zamowienia WHERE MONTH(utworzono) = 5 ORDER BY nr");                           // 1, 2, 4: także rok 2025
YearMonth month = YearMonth.of(2026, 5);
try (PreparedStatement query = db.connection.prepareStatement("SELECT nr FROM zamowienia WHERE utworzono >= ? AND utworzono < ? ORDER BY nr")) {
    query.setObject(1, month.atDay(1).atStartOfDay());
    query.setObject(2, month.plusMonths(1).atDay(1).atStartOfDay());
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) System.out.println("przedział: " + rows.getInt(1)); // 1, 2
    }
}`) },
    6: { prompt: 'Znajdź klientów bez zamówień przez NOT IN i NOT EXISTS. Potem dodaj zamówienie bez klienta i porównaj.', hint: 'Jedno NULL na liście NOT IN daje pusty wynik.', solution: P(klienci, `String notIn = "SELECT imie FROM klienci WHERE id NOT IN (SELECT klient_id FROM zamowienia)";
String notExists = "SELECT imie FROM klienci k WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)";
db.show(notIn);     // Olek
db.show(notExists); // Olek
db.run("INSERT INTO zamowienia VALUES (13, NULL, 10)");
db.show(notIn);     // nikt!
db.show(notExists); // Olek`) },
    7: { prompt: 'Zapytaj o klientów z zamówieniem ponad 100 zł: przez EXISTS, IN i JOIN. W którym ktoś się powtórzy?', hint: 'Daj Ali dwa duże zamówienia.', solution: P(klienci + "\nINSERT INTO zamowienia VALUES (14, 1, 500);", `db.show("SELECT imie FROM klienci k WHERE EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id AND z.kwota > 100)"); // Ala
db.show("SELECT imie FROM klienci WHERE id IN (SELECT klient_id FROM zamowienia WHERE kwota > 100)");                           // Ala
db.show("SELECT imie FROM klienci k JOIN zamowienia z ON z.klient_id = k.id WHERE z.kwota > 100");                              // Ala dwa razy`) },
    8: { prompt: 'Zrób filtr, w którym każde pole jest opcjonalne: dział, cena od, cena do. Pusty filtr pokazuje wszystko.', hint: 'Lista warunków połączona przez AND i równoległa lista wartości.', solution: P(start, `System.out.println(filter(db.connection, null, null, null)); // wszystkie
System.out.println(filter(db.connection, "buty", null, 50));  // [kapcie]
System.out.println(filter(db.connection, null, 35, 50));      // [szal, klapki]`, `static List<String> filter(Connection connection, String department, Integer from, Integer to) throws SQLException {
    List<String> conditions = new ArrayList<>();
    List<Object> values = new ArrayList<>();
    add(conditions, values, "dzial = ?", department);
    add(conditions, values, "cena >= ?", from);
    add(conditions, values, "cena <= ?", to);
    String where = conditions.isEmpty() ? "" : " WHERE " + String.join(" AND ", conditions);
    try (PreparedStatement query = connection.prepareStatement("SELECT nazwa FROM produkty" + where + " ORDER BY id")) {
        for (int i = 0; i < values.size(); i++) query.setObject(i + 1, values.get(i));
        try (ResultSet rows = query.executeQuery()) {
            List<String> names = new ArrayList<>();
            while (rows.next()) names.add(rows.getString(1));
            return names;
        }
    }
}

static void add(List<String> conditions, List<Object> values, String condition, Object value) {
    if (value == null) return;
    conditions.add(condition);
    values.add(value);
}

`) },
    9: { prompt: 'Filtruj po liście działów o dowolnej długości, także pustej. Nie sklejaj wartości.', hint: 'Tyle znaków ?, ile elementów. Pusta lista to pusty wynik bez pytania bazy.', solution: P(start, `System.out.println(inDepartments(db.connection, List.of("buty")));             // [Kalosze, kapcie]
System.out.println(inDepartments(db.connection, List.of("buty", "lato")));     // [Kalosze, kapcie, klapki]
System.out.println(inDepartments(db.connection, List.of()));                   // []
System.out.println(inDepartments(db.connection, List.of("buty') OR 1=1 --"))); // []`, `static List<String> inDepartments(Connection connection, List<String> departments) throws SQLException {
    if (departments.isEmpty()) return List.of();
    String marks = String.join(", ", Collections.nCopies(departments.size(), "?"));
    try (PreparedStatement query = connection.prepareStatement("SELECT nazwa FROM produkty WHERE dzial IN (" + marks + ") ORDER BY id")) {
        for (int i = 0; i < departments.size(); i++) query.setString(i + 1, departments.get(i));
        try (ResultSet rows = query.executeQuery()) {
            List<String> names = new ArrayList<>();
            while (rows.next()) names.add(rows.getString(1));
            return names;
        }
    }
}

`) },
    10: { prompt: 'Zaprzecz warunkowi „cena > 50 lub brak w magazynie”. Zapisz to przez NOT i bez NOT i sprawdź zgodność.', hint: 'NOT (A OR B) = NOT A AND NOT B.', solution: P(start, `String withNot = "SELECT id FROM produkty WHERE NOT (cena > 50 OR sztuk = 0)";
String without = "SELECT id FROM produkty WHERE cena <= 50 AND sztuk <> 0";
db.show(withNot + " ORDER BY id"); // 3, 4
db.show("SELECT COUNT(*) AS roznic FROM (" + withNot + " EXCEPT " + without + ") t"); // 0
db.show("SELECT COUNT(*) AS bledne FROM produkty WHERE cena <= 50 OR sztuk <> 0");     // 5: częsta pomyłka, zostawione OR`) },
    11: { prompt: 'Podziel produkty na „pasuje”, „nie pasuje” i „nie wiadomo” dla warunku cena > 40, gdy część cen jest pusta.', hint: 'Suma trzech grup musi dać wszystkie wiersze.', solution: P(`CREATE TABLE produkty (nazwa VARCHAR(20), cena INT);
INSERT INTO produkty VALUES ('kalosze', 80), ('kapcie', 30), ('beret', NULL);`, `db.show("SELECT nazwa AS pasuje FROM produkty WHERE cena > 40");          // kalosze
db.show("SELECT nazwa AS nie_pasuje FROM produkty WHERE NOT cena > 40");  // kapcie
db.show("SELECT nazwa AS nie_wiadomo FROM produkty WHERE cena IS NULL");  // beret
db.show("SELECT COUNT(*) AS dwie_grupy FROM produkty WHERE cena > 40 OR cena <= 40"); // 2, a nie 3`) },
    12: { prompt: 'Zrób kontrolę danych: znajdź błędne e-maile, kody pocztowe i telefony jednym zapytaniem z nazwą błędu.', hint: 'REGEXP_LIKE i CASE albo UNION ALL dla każdej reguły.', solution: P(`CREATE TABLE klienci (id INT, email VARCHAR(30), kod VARCHAR(10), telefon VARCHAR(15));
INSERT INTO klienci VALUES (1, 'ala@x.pl', '00-950', '600100200'), (2, 'olek.x.pl', '00950', '600100200'), (3, 'ewa@x.pl', '30-001', '600-100');`, `db.show("""
        SELECT id, 'e-mail' AS blad, email AS wartosc FROM klienci WHERE email NOT LIKE '%_@_%._%'
        UNION ALL
        SELECT id, 'kod', kod FROM klienci WHERE NOT REGEXP_LIKE(kod, '^[0-9]{2}-[0-9]{3}$')
        UNION ALL
        SELECT id, 'telefon', telefon FROM klienci WHERE NOT REGEXP_LIKE(telefon, '^[0-9]{9}$')
        ORDER BY id, blad""");
// 2 e-mail, 2 kod, 3 telefon`) },
    13: { prompt: 'Znajdź rezerwacje nachodzące na podany termin. Sprawdź przypadki: wewnątrz, na zakładkę, obejmuje, tylko się stykają.', hint: 'Nachodzą, gdy od < koniec_szukany AND do > od_szukany.', solution: P(`CREATE TABLE rezerwacje (nr INT, od DATE, wyjazd DATE);
INSERT INTO rezerwacje VALUES (1, '2026-05-01', '2026-05-05'), (2, '2026-05-05', '2026-05-08'), (3, '2026-05-09', '2026-05-20'), (4, '2026-04-20', '2026-06-01');`, `// szukany pobyt: od 5 do 10 maja
db.show("SELECT nr FROM rezerwacje WHERE od < DATE '2026-05-10' AND wyjazd > DATE '2026-05-05' ORDER BY nr"); // 2, 3, 4
// 1 tylko się styka: ktoś wyjeżdża rano 5 maja, więc pokój jest wolny
db.show("SELECT nr FROM rezerwacje WHERE od BETWEEN '2026-05-05' AND '2026-05-10' ORDER BY nr"); // 2, 3: gubi pobyt, który obejmuje cały termin`) },
    14: { prompt: 'Znajdź klientów, którzy kupili kalosze, ale nie kupili szala.', hint: 'EXISTS i NOT EXISTS połączone przez AND.', solution: P(`CREATE TABLE zakupy (klient VARCHAR(20), produkt VARCHAR(20));
INSERT INTO zakupy VALUES ('Ala', 'kalosze'), ('Ala', 'szal'), ('Olek', 'kalosze'), ('Ewa', 'szal');`, `db.show("""
        SELECT DISTINCT klient FROM zakupy z
        WHERE EXISTS (SELECT 1 FROM zakupy a WHERE a.klient = z.klient AND a.produkt = 'kalosze')
          AND NOT EXISTS (SELECT 1 FROM zakupy b WHERE b.klient = z.klient AND b.produkt = 'szal')"""); // Olek
db.show("SELECT DISTINCT klient FROM zakupy WHERE produkt = 'kalosze' AND produkt <> 'szal' ORDER BY klient"); // Ala i Olek: warunek dotyczy jednego wiersza`) },
    15: { prompt: 'Znajdź klientów, którzy kupili oba produkty: kalosze i szal. Czemu produkt = A AND produkt = B nic nie zwraca?', hint: 'Jeden wiersz ma jeden produkt. Dwa EXISTS albo grupowanie z HAVING.', solution: P(`CREATE TABLE zakupy (klient VARCHAR(20), produkt VARCHAR(20));
INSERT INTO zakupy VALUES ('Ala', 'kalosze'), ('Ala', 'szal'), ('Ala', 'szal'), ('Olek', 'kalosze'), ('Ewa', 'szal');`, `db.show("SELECT klient FROM zakupy WHERE produkt = 'kalosze' AND produkt = 'szal'"); // nic
db.show("SELECT klient FROM zakupy WHERE produkt IN ('kalosze', 'szal') GROUP BY klient HAVING COUNT(DISTINCT produkt) = 2"); // Ala
db.show("SELECT klient FROM zakupy WHERE produkt IN ('kalosze', 'szal') GROUP BY klient HAVING COUNT(*) = 2");                // nic: Ala ma trzy wiersze`) },
    16: { prompt: 'Porównaj czas i plan: LIKE \'x%\' i LIKE \'%x\' na 200 000 nazw z indeksem.', hint: 'EXPLAIN pokazuje IX_… albo tableScan. Wyłącz pamięć wyników H2.', solution: P("CREATE TABLE nazwy AS SELECT x AS id, 'nazwa' || LPAD(CAST(x AS VARCHAR), 6, '0') AS nazwa FROM SYSTEM_RANGE(1, 200000);\nCREATE INDEX ix_nazwa ON nazwy (nazwa);\nSET OPTIMIZE_REUSE_RESULTS 0;", `for (String pattern : List.of("nazwa00012%", "%00012")) {
    String sql = "SELECT COUNT(*) FROM nazwy WHERE nazwa LIKE '" + pattern + "'";
    long best = Long.MAX_VALUE;
    int count = 0;
    for (int i = 0; i < 5; i++) {
        long start = System.nanoTime();
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
            rows.next();
            count = rows.getInt(1);
        }
        best = Math.min(best, System.nanoTime() - start);
    }
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("EXPLAIN " + sql)) {
        rows.next();
        String plan = rows.getString(1);
        System.out.println(pattern + ": " + count + " wierszy, " + best / 1000 + " mikrosekund, zakres w indeksie: " + plan.contains(">= 'nazwa"));
    }
}
// Znany początek: baza skacze w jedno miejsce indeksu. Nieznany: sprawdza wszystkie nazwy.`) },
    17: { prompt: 'Zamień warunek YEAR(utworzono) = 2026 na przedział i porównaj czas na 300 000 wierszy z indeksem.', hint: 'Funkcja na kolumnie wyłącza zwykły indeks.', solution: P("CREATE TABLE zamowienia AS SELECT x AS id, DATEADD('HOUR', x, TIMESTAMP '2000-01-01 00:00:00') AS utworzono FROM SYSTEM_RANGE(1, 300000);\nCREATE INDEX ix_utworzono ON zamowienia (utworzono);\nSET OPTIMIZE_REUSE_RESULTS 0;", `for (String condition : List.of("YEAR(utworzono) = 2026", "utworzono >= '2026-01-01' AND utworzono < '2027-01-01'")) {
    long best = Long.MAX_VALUE;
    int count = 0;
    for (int i = 0; i < 5; i++) {
        long start = System.nanoTime();
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM zamowienia WHERE " + condition)) {
            rows.next();
            count = rows.getInt(1);
        }
        best = Math.min(best, System.nanoTime() - start);
    }
    System.out.println(condition + ": " + count + " wierszy, " + best / 1000 + " mikrosekund"); // po 8760 wierszy
}`) },
    18: { prompt: 'Zapytaj o zamówienia: dzisiaj, wczoraj i ostatnie 7 dni. Datę „dziś” przekaż z Javy, żeby dało się to testować.', hint: 'LocalDate today jako argument metody. Przedział: od początku dnia do początku następnego.', solution: P(`CREATE TABLE zamowienia (nr INT, utworzono TIMESTAMP);
INSERT INTO zamowienia VALUES (1, '2026-05-10 23:59:59'), (2, '2026-05-10 00:00:00'), (3, '2026-05-09 12:00:00'), (4, '2026-05-04 00:00:00'), (5, '2026-05-03 23:59:59'), (6, '2026-05-11 00:00:00');`, `LocalDate today = LocalDate.of(2026, 5, 10);
System.out.println("dziś: " + between(db.connection, today, today));                    // [1, 2]
System.out.println("wczoraj: " + between(db.connection, today.minusDays(1), today.minusDays(1))); // [3]
System.out.println("7 dni z dzisiejszym: " + between(db.connection, today.minusDays(6), today));  // [1, 2, 3, 4]`, `static List<Integer> between(Connection connection, LocalDate first, LocalDate last) throws SQLException {
    try (PreparedStatement query = connection.prepareStatement("SELECT nr FROM zamowienia WHERE utworzono >= ? AND utworzono < ? ORDER BY nr")) {
        query.setObject(1, first.atStartOfDay());
        query.setObject(2, last.plusDays(1).atStartOfDay());
        try (ResultSet rows = query.executeQuery()) {
            List<Integer> result = new ArrayList<>();
            while (rows.next()) result.add(rows.getInt(1));
            return result;
        }
    }
}

`) },
    19: { prompt: 'Szukaj „lodz” tak, by znaleźć „Łódź”. Przygotuj osobną kolumnę do szukania.', hint: 'Normalizer rozkłada ó na o i kreskę, ale ł trzeba zamienić osobno.', solution: P("CREATE TABLE miasta (nazwa VARCHAR(30), szukaj VARCHAR(30));", `try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO miasta VALUES (?, ?)")) {
    for (String city : List.of("Łódź", "Świnoujście", "Opole")) {
        insert.setString(1, city);
        insert.setString(2, plain(city));
        insert.executeUpdate();
    }
}
for (String text : List.of("lodz", "ŁÓDŹ", "swin")) {
    try (PreparedStatement query = db.connection.prepareStatement("SELECT nazwa FROM miasta WHERE szukaj LIKE ?")) {
        query.setString(1, plain(text) + "%");
        try (ResultSet rows = query.executeQuery()) {
            while (rows.next()) System.out.println(text + " -> " + rows.getString(1));
        }
    }
}`, `static String plain(String text) {
    String lower = text.strip().toLowerCase(Locale.ROOT).replace('ł', 'l');
    return java.text.Normalizer.normalize(lower, java.text.Normalizer.Form.NFD).replaceAll("\\\\p{M}", "");
}

`) },
    20: { prompt: 'Pokaż atak na sklejone zapytanie logowania, a potem tę samą próbę przy PreparedStatement.', hint: "Hasło: ' OR '1'='1. Policz znalezione konta.", solution: P(`CREATE TABLE konta (login VARCHAR(20), pin VARCHAR(20));
INSERT INTO konta VALUES ('ala', '1234'), ('admin', '9999');`, `String login = "admin";
String pin = "x' OR '1'='1";
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM konta WHERE login = '" + login + "' AND pin = '" + pin + "'")) {
    rows.next();
    System.out.println("sklejone: " + rows.getInt(1)); // 2, wpuszcza
}
try (PreparedStatement query = db.connection.prepareStatement("SELECT COUNT(*) FROM konta WHERE login = ? AND pin = ?")) {
    query.setString(1, login);
    query.setString(2, pin);
    try (ResultSet rows = query.executeQuery()) {
        rows.next();
        System.out.println("z parametrami: " + rows.getInt(1)); // 0
    }
}
// Prawdziwe hasła trzymaj jako skróty bcrypt lub Argon2 i porównuj w Javie.`) },
    21: { prompt: 'Podziel klientów na grupy do wysyłki: „dorośli z Opola lub Łodzi, którzy wydali ponad 100 zł albo są tu od roku”.', hint: 'Zapisz każdą część w osobnym nawiasie i osobnej linii.', solution: P(`CREATE TABLE klienci (imie VARCHAR(20), wiek INT, miasto VARCHAR(20), wydane INT, od DATE);
INSERT INTO klienci VALUES ('Ala', 30, 'Opole', 150, '2026-04-01'), ('Olek', 17, 'Opole', 500, '2020-01-01'), ('Ewa', 40, 'Łódź', 20, '2024-02-01'), ('Jan', 50, 'Gdynia', 900, '2019-01-01'), ('Iza', 25, 'Łódź', 10, '2026-04-20');`, `LocalDate yearAgo = LocalDate.of(2026, 5, 1).minusYears(1);
try (PreparedStatement query = db.connection.prepareStatement("""
        SELECT imie FROM klienci
        WHERE wiek >= 18
          AND miasto IN ('Opole', 'Łódź')
          AND (wydane > 100 OR od <= ?)
        ORDER BY imie""")) {
    query.setObject(1, yearAgo);
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) System.out.println(rows.getString(1)); // Ala, Ewa
    }
}`) },
    22: { prompt: 'Zbuduj z warunków małą klasę: and(), or(), wartości jako parametry. Nawiasy mają pojawiać się same.', hint: 'Rekord Condition(String sql, List<Object> values). Każde połączenie bierz w nawias.', solution: P(start, `Condition condition = eq("dzial", "buty").or(eq("dzial", "dodatki")).and(new Condition("cena <= ?", List.of(50)));
System.out.println(condition.sql()); // ((dzial = ? OR dzial = ?) AND cena <= ?)
try (PreparedStatement query = db.connection.prepareStatement("SELECT nazwa FROM produkty WHERE " + condition.sql() + " ORDER BY id")) {
    for (int i = 0; i < condition.values().size(); i++) query.setObject(i + 1, condition.values().get(i));
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) System.out.println(rows.getString(1)); // kapcie, szal, beret
    }
}`, `record Condition(String sql, List<Object> values) {
    Condition and(Condition other) { return join("AND", other); }

    Condition or(Condition other) { return join("OR", other); }

    private Condition join(String operator, Condition other) {
        List<Object> all = new ArrayList<>(values);
        all.addAll(other.values);
        return new Condition("(" + sql + " " + operator + " " + other.sql + ")", all);
    }
}

// nazwa kolumny pochodzi z kodu, nigdy od użytkownika
static Condition eq(String column, Object value) {
    return new Condition(column + " = ?", List.of(value));
}

`) },
    23: { prompt: 'Ułóż wyniki wyszukiwania według trafności: dokładna nazwa, potem początek, potem środek.', hint: 'CASE w ORDER BY: 0, 1, 2.', solution: P("CREATE TABLE produkty (nazwa VARCHAR(30));\nINSERT INTO produkty VALUES ('krótki szal'), ('szalik'), ('szal'), ('beret'), ('szal zimowy');", `String text = "szal";
try (PreparedStatement query = db.connection.prepareStatement("""
        SELECT nazwa FROM produkty
        WHERE nazwa LIKE ?
        ORDER BY CASE WHEN nazwa = ? THEN 0 WHEN nazwa LIKE ? THEN 1 ELSE 2 END, nazwa""")) {
    query.setString(1, "%" + text + "%");
    query.setString(2, text);
    query.setString(3, text + "%");
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) System.out.println(rows.getString(1)); // szal, szal zimowy, szalik, krótki szal
    }
}`) },
    24: { prompt: 'Znajdź produkty, których nikt nie kupił, oraz takie, które kupił każdy klient.', hint: '„Każdy” to: nie istnieje klient, który tego nie kupił.', solution: P(`CREATE TABLE klienci (id INT); CREATE TABLE produkty (nazwa VARCHAR(20)); CREATE TABLE zakupy (klient_id INT, nazwa VARCHAR(20));
INSERT INTO klienci VALUES (1), (2); INSERT INTO produkty VALUES ('szal'), ('beret'), ('kapcie');
INSERT INTO zakupy VALUES (1, 'szal'), (2, 'szal'), (1, 'beret');`, `db.show("SELECT nazwa AS nikt FROM produkty p WHERE NOT EXISTS (SELECT 1 FROM zakupy z WHERE z.nazwa = p.nazwa)"); // kapcie
db.show("""
        SELECT nazwa AS kazdy FROM produkty p
        WHERE NOT EXISTS (
            SELECT 1 FROM klienci k
            WHERE NOT EXISTS (SELECT 1 FROM zakupy z WHERE z.klient_id = k.id AND z.nazwa = p.nazwa))"""); // szal`) },
    25: { prompt: 'Szukaj wielu słów naraz: „zielone kalosze” ma znaleźć opis z oboma słowami w dowolnej kolejności.', hint: 'Podziel tekst na słowa i dodaj po jednym LIKE połączonym przez AND.', solution: P("CREATE TABLE produkty (nazwa VARCHAR(60));\nINSERT INTO produkty VALUES ('Kalosze zielone'), ('Zielony szal'), ('Zielone kalosze dziecięce'), ('Czarne kalosze');", `System.out.println(search(db.connection, "zielone kalosze"));   // [Kalosze zielone, Zielone kalosze dziecięce]
System.out.println(search(db.connection, "  KALOSZE "));         // trzy
System.out.println(search(db.connection, "   "));                // []`, `static List<String> search(Connection connection, String text) throws SQLException {
    if (text.isBlank()) return List.of();
    String[] words = text.strip().toLowerCase(Locale.ROOT).split("\\\\s+");
    String where = String.join(" AND ", Collections.nCopies(words.length, "LOWER(nazwa) LIKE ?"));
    try (PreparedStatement query = connection.prepareStatement("SELECT nazwa FROM produkty WHERE " + where + " ORDER BY nazwa")) {
        for (int i = 0; i < words.length; i++) query.setString(i + 1, "%" + words[i] + "%");
        try (ResultSet rows = query.executeQuery()) {
            List<String> names = new ArrayList<>();
            while (rows.next()) names.add(rows.getString(1));
            return names;
        }
    }
}

`) },
    26: { prompt: 'Każdy klient widzi tylko swoje zamówienia, a pracownik wszystkie. Zapisz to tak, by nie dało się pominąć filtra.', hint: 'Warunek klient_id dokłada metoda na podstawie zalogowanej osoby, a nie parametr z adresu.', solution: P(klienci, `System.out.println(orders(db.connection, new User(1, false), null)); // [10, 11]
System.out.println(orders(db.connection, new User(1, false), 12));    // [], zamówienie Ewy
System.out.println(orders(db.connection, new User(9, true), 12));     // [12]
System.out.println(orders(db.connection, new User(9, true), null));   // [10, 11, 12]`, `record User(int id, boolean employee) { }

static List<Integer> orders(Connection connection, User user, Integer number) throws SQLException {
    String sql = "SELECT nr FROM zamowienia WHERE (? OR klient_id = ?) AND (? OR nr = ?) ORDER BY nr";
    try (PreparedStatement query = connection.prepareStatement(sql)) {
        query.setBoolean(1, user.employee());
        query.setInt(2, user.id());
        query.setBoolean(3, number == null);
        query.setInt(4, number == null ? 0 : number);
        try (ResultSet rows = query.executeQuery()) {
            List<Integer> result = new ArrayList<>();
            while (rows.next()) result.add(rows.getInt(1));
            return result;
        }
    }
}

`) },
    27: { prompt: 'Zakwalifikuj wnioski o dotację i podaj powód odrzucenia: zespół 2–10 osób, kwota do 50 000, wpłynął w terminie.', hint: 'CASE z zaprzeczeniem każdej reguły. Puste pole to osobny powód.', solution: P(`CREATE TABLE wnioski (nr INT, osob INT, kwota INT, wplynal TIMESTAMP);
INSERT INTO wnioski VALUES (1, 4, 30000, '2026-05-31 23:59:00'), (2, 1, 10000, '2026-05-01 10:00:00'), (3, 5, 80000, '2026-05-02 10:00:00'), (4, 3, 20000, '2026-06-01 00:00:00'), (5, NULL, 20000, '2026-05-05 10:00:00');`, `db.show("""
        SELECT nr,
               CASE WHEN osob IS NULL OR kwota IS NULL THEN 'brak danych'
                    WHEN osob NOT BETWEEN 2 AND 10 THEN 'zła liczba osób'
                    WHEN kwota > 50000 THEN 'za wysoka kwota'
                    WHEN wplynal >= TIMESTAMP '2026-06-01 00:00:00' THEN 'po terminie'
                    ELSE 'przyjęty' END AS wynik
        FROM wnioski ORDER BY nr""");
// przyjęty, zła liczba osób, za wysoka kwota, po terminie, brak danych`) },
    28: { prompt: 'Znajdź osoby, których wszystkie zamówienia były powyżej 100 zł. Co z osobami bez zamówień?', hint: 'NOT EXISTS tańszego zamówienia i EXISTS jakiegokolwiek.', solution: P(`CREATE TABLE klienci (id INT, imie VARCHAR(20)); CREATE TABLE zamowienia (klient_id INT, kwota INT);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa'); INSERT INTO zamowienia VALUES (1, 150), (1, 300), (2, 200), (2, 40);`, `String noCheap = "NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id AND z.kwota <= 100)";
db.show("SELECT imie FROM klienci k WHERE " + noCheap + " ORDER BY id"); // Ala i Ewa: kto nic nie kupił, ten nie ma tanich
db.show("SELECT imie FROM klienci k WHERE " + noCheap + " AND EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id) ORDER BY id"); // Ala`) },
    29: { prompt: 'Sprawdź warunek testem: przygotuj wiersze graniczne i oczekiwany wynik dla każdego, a potem porównaj z bazą.', hint: 'Dla „od 30 do 50 zł, dostępne”: ceny 29, 30, 50, 51, puste sztuki i zero.', solution: P(`CREATE TABLE proba (nr INT, cena INT, sztuk INT, oczekiwane BOOLEAN);
INSERT INTO proba VALUES (1, 29, 1, FALSE), (2, 30, 1, TRUE), (3, 50, 1, TRUE), (4, 51, 1, FALSE), (5, 40, 0, FALSE), (6, 40, NULL, FALSE), (7, NULL, 1, FALSE);`, `for (String condition : List.of("cena > 30 AND cena < 50 AND sztuk > 0", "cena BETWEEN 30 AND 50", "cena BETWEEN 30 AND 50 AND sztuk > 0")) {
    System.out.println(condition);
    db.show("SELECT nr AS zle_wiersze FROM proba WHERE COALESCE(" + condition + ", FALSE) <> oczekiwane ORDER BY nr");
}
// 2 i 3 | 5 i 6 | żaden`) },
    30: { prompt: 'Zrób pełne wyszukiwanie: tekst w nazwie lub opisie, kilka działów, zakres cen, dostępność i trafność. Sprawdź je pięcioma pytaniami.', hint: 'Każdy filtr to osobna linia z AND, a tekst w nawiasie z OR.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(30), opis VARCHAR(60), dzial VARCHAR(20), cena INT, sztuk INT);
INSERT INTO produkty VALUES (1, 'Kalosze', 'gumowe, na deszcz', 'buty', 80, 5), (2, 'Kapcie', 'miękkie', 'buty', 30, 0), (3, 'Szal', 'na deszcz i wiatr', 'dodatki', 45, 2), (4, 'Parasol', 'składany, 100% wodoodporny', 'dodatki', 60, 4);`, `System.out.println(search(db.connection, "deszcz", List.of(), null, false));         // [Kalosze, Szal]
System.out.println(search(db.connection, "deszcz", List.of("dodatki"), null, false)); // [Szal]
System.out.println(search(db.connection, "", List.of("buty"), 50, true));             // [], kapci nie ma w magazynie
System.out.println(search(db.connection, "100%", List.of(), null, true));             // [Parasol]
System.out.println(search(db.connection, "", List.of(), 60, true));                   // [Szal, Parasol]`, `static List<String> search(Connection connection, String text, List<String> departments, Integer maxPrice, boolean available) throws SQLException {
    StringBuilder sql = new StringBuilder("SELECT nazwa FROM produkty WHERE 1 = 1");
    List<Object> values = new ArrayList<>();
    if (!text.isBlank()) {
        String pattern = "%" + text.strip().toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        sql.append(" AND (LOWER(nazwa) LIKE ? ESCAPE '!' OR LOWER(opis) LIKE ? ESCAPE '!')");
        values.add(pattern);
        values.add(pattern);
    }
    if (!departments.isEmpty()) {
        sql.append(" AND dzial IN (").append(String.join(", ", Collections.nCopies(departments.size(), "?"))).append(")");
        values.addAll(departments);
    }
    if (maxPrice != null) {
        sql.append(" AND cena <= ?");
        values.add(maxPrice);
    }
    if (available) sql.append(" AND sztuk > 0");
    sql.append(" ORDER BY id");
    try (PreparedStatement query = connection.prepareStatement(sql.toString())) {
        for (int i = 0; i < values.size(); i++) query.setObject(i + 1, values.get(i));
        try (ResultSet rows = query.executeQuery()) {
            List<String> names = new ArrayList<>();
            while (rows.next()) names.add(rows.getString(1));
            return names;
        }
    }
}

`) },
  },
  quiz: {
    1: Q('A', 'Kiedy warunek A AND B jest prawdą?', ['Gdy oba są prawdą', 'Gdy choć jeden jest prawdą', 'Gdy żaden nie jest prawdą', 'Gdy tylko pierwszy jest prawdą'], 'Każde dodatkowe AND może tylko zmniejszyć liczbę wierszy.'),
    2: Q('C', 'Kiedy warunek A OR B jest prawdą?', ['Tylko gdy oba są prawdą', 'Gdy są różne', 'Gdy choć jeden jest prawdą', 'Gdy pierwszy jest fałszem'], 'Gdy prawdą są oba, też przechodzi. OR nie znaczy „albo jedno, albo drugie”.'),
    3: Q('D', 'Co baza policzy najpierw w A OR B AND C?', ['A OR B', 'Od lewej do prawej', 'Losowo', 'B AND C'], 'AND łączy mocniej, jak mnożenie w matematyce. Kolejność zmienisz nawiasami.'),
    4: Q('C', 'Co znaczy % w LIKE?', ['Procent', 'Dokładnie jeden znak', 'Dowolnie wiele znaków, także zero', 'Co najmniej jeden dowolny znak'], "Dlatego 'kot%' znajdzie też samo „kot”."),
    5: Q('D', 'Co znaczy _ w LIKE?', ['Spację', 'Dowolnie wiele znaków', 'Zero lub jeden znak', 'Dokładnie jeden znak'], "'kot_' znajdzie „koty”, ale nie „kot” ani „kotek”."),
    6: Q('A', 'Czy LIKE w PostgreSQL rozróżnia wielkość liter?', ['Tak', 'Nie', 'Tylko przy %', 'Tylko w pierwszym znaku wzorca'], 'W MySQL zależy to od ustawień kolumny i zwykle nie rozróżnia.'),
    7: Q('A', 'Czy ILIKE działa w każdej bazie?', ['Nie, mają je m.in. PostgreSQL i H2', 'Tak, to standard', 'Tylko w Oracle', 'Tak, ale wyłącznie z parametrem'], 'Zapytanie z ILIKE zgłosi błąd składni np. w MySQL.'),
    8: Q('D', 'Jak szukać bez względu na wielkość liter w każdej bazie?', ['LIKE BOTH', 'Podwójne %%', 'nazwa = ANYCASE', 'LOWER(nazwa) LIKE i wzorzec małymi literami'], 'Obie strony muszą być małe. LOWER tylko po jednej stronie nic nie da.'),
    9: Q('B', 'cena BETWEEN 30 AND 50. Które ceny przejdą?', ['Od 31 do 49', 'Od 30 do 50, z końcami', 'Tylko 30 i 50', 'Od 30 do 49, bez górnego końca'], 'To skrót od cena >= 30 AND cena <= 50.'),
    10: Q('C', "Co znaczy dzial IN ('buty', 'lato')?", ['Dział zawiera oba słowa', 'Dział zaczyna się od buty', 'Dział jest jednym z podanych', 'Dział leży alfabetycznie pomiędzy nimi'], 'To kilka porównań = połączonych przez OR.'),
    11: S('A', 'Co zwróci zapytanie?', ['kalosze, kapcie, szal', 'kapcie, szal', 'kapcie', 'szal'], 'Warunek na cenę dotyczy tylko dodatków, więc kalosze za 80 też przechodzą.', "SELECT nazwa FROM produkty\nWHERE dzial = 'buty' OR dzial = 'dodatki' AND cena <= 50\nORDER BY id", [prod]),
    12: S('C', 'A teraz, z nawiasami?', ['kalosze, kapcie, szal', 'szal', 'kapcie, szal', 'kalosze'], 'Najpierw dział, potem cena dla obu działów.', "SELECT nazwa FROM produkty\nWHERE (dzial = 'buty' OR dzial = 'dodatki') AND cena <= 50\nORDER BY id", [prod]),
    13: S('C', 'Co zwróci zapytanie?', ['kalosze, szal, beret', 'beret', 'kalosze, szal', 'kapcie'], 'Beret ma pustą cenę. Baza nie wie, czy jest różna od 30, więc go pomija.', 'SELECT nazwa FROM produkty WHERE cena <> 30 ORDER BY id', [prod]),
    14: S('C', 'Co zwróci zapytanie?', ['kapcie, beret', 'beret', 'kapcie', 'Nic'], 'Odwrócone „nie wiadomo” to nadal „nie wiadomo”, więc beret odpada.', 'SELECT nazwa FROM produkty WHERE NOT cena > 40', [prod]),
    15: S('B', 'Co zwróci zapytanie?', ['kalosze, kapcie, szal', 'Nic', 'kapcie, szal', 'Błąd'], 'Najpierw musi stać mniejsza liczba. Tu cena miałaby być co najmniej 80 i najwyżej 30.', 'SELECT nazwa FROM produkty WHERE cena BETWEEN 80 AND 30', [prod]),
    16: S('C', 'Które zamówienia znajdzie?', ['1, 2, 3', '1, 2, 3, 4', '1, 2', '2, 3'], 'Data bez godziny to północ, więc zamówienie z 31 maja o 10:00 już się nie mieści.', "SELECT nr FROM zamowienia\nWHERE utworzono BETWEEN '2026-05-01' AND '2026-05-31'\nORDER BY nr", [zam]),
    17: S('B', 'A tak zapisany maj?', ['1, 2', '1, 2, 3', '1, 2, 3, 4', '2, 3'], 'Granica to początek czerwca, ale bez niego. Działa dla każdej długości miesiąca.', "SELECT nr FROM zamowienia\nWHERE utworzono >= '2026-05-01' AND utworzono < '2026-06-01'\nORDER BY nr", [zam]),
    18: S('C', 'Co zwróci zapytanie?', ['kot', 'koty', 'kot, kotek, koty', 'kotek, koty'], 'Znak % może oznaczać też zero znaków, więc „kot” pasuje.', "SELECT s FROM slowa WHERE s LIKE 'kot%' ORDER BY s", [tab('slowa', 's VARCHAR(20)', [['kot'], ['koty'], ['kotek'], ['robot']])]),
    19: S('D', 'Co zwróci zapytanie?', ['kot, koty', 'koty, kotek', 'kot', 'koty'], 'Podkreślnik to dokładnie jeden znak po „kot”.', "SELECT s FROM slowa WHERE s LIKE 'kot_' ORDER BY s", [tab('slowa', 's VARCHAR(20)', [['kot'], ['koty'], ['kotek'], ['robot']])]),
    20: S('D', 'Co zwróci zapytanie w H2 lub PostgreSQL?', ['Kalosze, kapcie', 'Kalosze', 'Nic', 'kapcie'], 'Wielka litera K to inny znak. Pomaga LOWER(s) LIKE.', "SELECT s FROM slowa WHERE s LIKE 'ka%'", [tab('slowa', 's VARCHAR(20)', [['Kalosze'], ['kapcie']])]),
    21: S('D', 'Kto nic nie zamówił?', ['Ala, Ewa', 'Nic', 'Ewa', 'Olek'], 'NOT EXISTS zostawia klienta, dla którego nie znalazło się żadne zamówienie.', 'SELECT imie FROM klienci k WHERE NOT EXISTS\n    (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)', [kl, zk]),
    22: S('D', 'Jedno zamówienie nie ma klienta. Co zwróci zapytanie?', ['Olek', 'Olek, Ewa', 'Ala', 'Nic'], 'Na liście jest NULL, więc „nie ma go na liście” nigdy nie jest pewne. Użyj NOT EXISTS.', 'SELECT imie FROM klienci WHERE id NOT IN\n    (SELECT klient_id FROM zamowienia)', [kl, tab('zamowienia', 'nr INT, klient_id INT', [[10, 1], [11, 3], [12, null]])]),
    23: S('B', 'Ala ma dwa zamówienia. Co zwróci zapytanie?', ['Ala, Ala, Ewa', 'Ala, Ewa', 'Ala', 'Olek'], 'EXISTS odpowiada tak lub nie, więc nikt się nie powtarza. JOIN pokazałby Alę dwa razy.', 'SELECT imie FROM klienci k WHERE EXISTS\n    (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)\nORDER BY id', [kl, zk]),
    24: S('C', 'Kto kupił i kalosze, i szal?', ['Ala', 'Ala, Olek', 'Nic', 'Olek'], 'Jeden wiersz ma jeden produkt, więc nie spełni obu warunków naraz. Trzeba dwóch EXISTS albo HAVING.', "SELECT klient FROM zakupy\nWHERE produkt = 'kalosze' AND produkt = 'szal'", [tab('zakupy', 'klient VARCHAR(20), produkt VARCHAR(20)', [['Ala', 'kalosze'], ['Ala', 'szal'], ['Olek', 'szal']])]),
    25: S('B', 'Numery są zapisane jako tekst. Co zwróci zapytanie?', ['5, 9', '10', '10, 9', '5, 9, 10'], 'Tekst porównuje się znak po znaku, a „1” jest przed „5”. Liczby trzymaj w kolumnie liczbowej.', "SELECT nr FROM domy WHERE nr < '5'", [tab('domy', 'nr VARCHAR(5)', [['5'], ['9'], ['10']])]),
    26: Q('B', "Który zapis znajdzie „50%” jako zwykły tekst?", ["LIKE '%50%%'", "LIKE '%50!%%' ESCAPE '!'", "LIKE '%50%'", "= '%50%' ESCAPE '%'"], 'Znak po wykrzykniku traci swoje znaczenie. Bez tego pasowałoby też „500 sztuk”.'),
    27: Q('A', 'Użytkownik wpisał w wyszukiwarkę sam znak %. Co się stanie bez ESCAPE?', ['Zobaczy wszystko', 'Błąd', 'Nic nie znajdzie', 'Znajdzie tylko nazwy ze znakiem %'], "Wzorzec '%%%' pasuje do każdego tekstu. To nie włamanie, ale zły wynik."),
    28: Q('C', 'Gdzie dodać znaki % przy PreparedStatement?', ["W SQL: LIKE '%?%'", 'Nie da się', 'W wartości: "%" + text + "%"', 'W SQL, ale w podwójnym cudzysłowie'], "W '%?%' znak zapytania jest zwykłym tekstem, a nie miejscem na wartość."),
    29: Q('D', 'LIKE ? z wartością „kal” bez procentów. Co znajdzie?', ['Wszystko z „kal”', 'Początki „kal”', 'Błąd', 'Tylko dokładnie „kal”'], 'Bez % i _ LIKE działa jak znak równości.'),
    30: Q('A', 'Jak w WHERE sprawdzić puste pole?', ['uwagi IS NULL', 'uwagi = NULL', "uwagi = 'NULL'", 'uwagi == NULL lub EMPTY'], 'Porównanie = NULL zawsze daje „nie wiadomo” i nie zwraca nic.'),
    31: Q('D', 'cena <> 30 ma objąć też puste ceny. Jak?', ['cena != 30', 'NOT cena = 30', 'cena <> 30 AND cena IS NULL', 'cena <> 30 OR cena IS NULL'], 'Krócej w PostgreSQL i H2: cena IS DISTINCT FROM 30.'),
    32: Q('C', 'NOT (a = 1 OR b = 2) to inaczej…', ['a <> 1 OR b <> 2', 'a = 1 AND b = 2', 'a <> 1 AND b <> 2', 'a <> 1 AND b = 2'], 'Przy zaprzeczaniu OR zamienia się na AND i odwrotnie.'),
    33: Q('A', 'Filtr: „nie z działu buty ani lato”. Który jest dobry?', ["dzial NOT IN ('buty', 'lato')", "dzial <> 'buty' OR dzial <> 'lato'", "NOT dzial = 'buty' OR 'lato'", "dzial IN ('buty', 'lato') = NULL"], 'Wersja z OR przepuszcza wszystko, bo każdy dział różni się choć od jednego z dwóch.'),
    34: Q('D', "WHERE dzial = 'buty' OR 'lato'. Co jest źle?", ['Brak nawiasów', 'Zła wielkość liter', 'Za dużo spacji', "'lato' samo nie jest warunkiem"], "Kolumnę trzeba powtórzyć: dzial = 'buty' OR dzial = 'lato', albo użyć IN."),
    35: Q('D', '30 < cena < 60. Czy to zadziała?', ['Tak', 'Tylko w PostgreSQL', 'Tak, ale wolno', 'Nie, trzeba dwóch warunków z AND'], 'PostgreSQL i H2 zgłoszą błąd. MySQL policzy bzdurę: najpierw 30 < cena da 1, a 1 < 60 to prawda.'),
    36: Q('C', 'Zamówienia z dziś, kolumna z godziną. Który warunek użyje indeksu?', ['DATE(utworzono) = dziś', "utworzono LIKE '2026-05-10%'", 'utworzono >= dziś AND utworzono < jutro', 'CAST(utworzono AS DATE) = dziś'], 'Kolumna stoi sama po lewej stronie, więc baza może przejść po kawałku indeksu.'),
    37: Q('D', 'WHERE MONTH(utworzono) = 5. Jaki problem oprócz szybkości?', ['Żaden', 'Pomija niedziele', 'Zwraca błąd', 'Bierze maj z każdego roku'], 'Raport za maj po roku działania pokaże dwa maje.'),
    38: Q('C', 'BETWEEN na kolumnie DATE, bez godziny. Czy gubi ostatni dzień?', ['Tak', 'Tylko w lutym', 'Nie, bo nie ma godziny', 'Tak, jeśli miesiąc ma 31 dni'], 'Kłopot dotyczy TIMESTAMP. Zapis z >= i < działa dla obu, więc warto się go trzymać.'),
    39: Q('C', 'Dwa pobyty: od-do. Kiedy nachodzą na siebie?', ['od1 = od2', 'od1 BETWEEN od2 AND do2', 'od1 < do2 AND do1 > od2', 'do1 < od2 OR do2 < od1'], 'Sam BETWEEN gubi pobyt, który obejmuje cały drugi.'),
    40: Q('C', "Czemu LIKE '%kal%' jest wolne na milionie nazw?", ['% jest skomplikowany', 'Tekst jest za krótki', 'Zwykły indeks nie pomoże, gdy początek jest nieznany', 'Baza musi najpierw posortować wszystkie wyniki'], 'To jak szukanie w słowniku słów, które mają „kal” w środku.'),
    41: Q('C', 'Co przyspieszy szukanie w środku tekstu w PostgreSQL?', ['Zwykły indeks', 'DISTINCT', 'Indeks trigramowy (pg_trgm)', 'Druga kolumna z tym samym tekstem'], 'Dzieli tekst na trójki liter. Działa z LIKE i ILIKE.'),
    42: Q('A', 'Wyszukiwanie w długich artykułach, z odmianą słów. Co wybrać?', ['Wyszukiwanie pełnotekstowe', 'LIKE z wieloma %', 'BETWEEN', 'IN z listą wszystkich odmian słowa'], 'PostgreSQL ma je wbudowane, a przy większych potrzebach używa się np. Elasticsearch.'),
    43: Q('B', 'LOWER(email) = ? i zwykły indeks na email. Co się dzieje?', ['Indeks działa', 'Baza czyta całą tabelę', 'Błąd', 'Wynik jest pusty'], 'Pomoże indeks na wyrażeniu: CREATE INDEX … ON klienci (LOWER(email)).'),
    44: Q('D', 'EXISTS czy JOIN, gdy chcesz tylko listę klientów z zamówieniami?', ['JOIN, bo jest krótszy', 'Obojętnie', 'JOIN i usuwanie w Javie', 'EXISTS, bo nikt się nie powtórzy'], 'JOIN jest potrzebny, gdy pokazujesz też dane zamówienia.'),
    45: Q('D', 'Co wpisać po SELECT w EXISTS (SELECT … )?', ['Klucz główny', 'Zawsze *', 'COUNT(*)', 'Cokolwiek, zwykle 1'], 'Liczy się, czy wiersz istnieje. COUNT(*) byłby błędem: zawsze zwraca jeden wiersz.'),
    46: Q('D', 'EXISTS (SELECT 1 FROM zamowienia) bez warunku z k.id. Skutek?', ['Błąd', 'Klienci z zamówieniami', 'Nikt', 'Wszyscy klienci, jeśli jest choć jedno zamówienie'], 'Podzapytanie nie wie, o którego klienta chodzi.'),
    47: Q('B', 'Klient kupił kalosze, ale nie szal. Jak to zapisać?', ["produkt = 'kalosze' AND produkt <> 'szal'", 'EXISTS dla kaloszy AND NOT EXISTS dla szala', "produkt IN ('kalosze')", "produkt <> 'szal' OR produkt = 'kalosze'"], 'Pierwszy zapis pyta o jeden wiersz, a wiersz „kalosze” zawsze różni się od „szal”.'),
    48: Q('B', 'IN z pustą listą z Javy: IN (). Co się stanie w PostgreSQL?', ['Pusty wynik', 'Błąd składni', 'Wszystkie wiersze', 'Porównanie z pustym tekstem'], 'Pustą listę obsłuż w Javie, zwracając od razu pusty wynik.'),
    49: Q('A', 'Lista 3 numerów w PreparedStatement. Jaki zapis?', ['IN (?, ?, ?)', "IN (?) z tekstem '1,2,3'", 'IN ?', 'IN (?) i trzy razy setInt(1, …)'], 'Jeden znak ? to jedna wartość. W PostgreSQL można też = ANY(?) z tablicą.'),
    50: Q('A', 'Wyszukiwarka skleja tekst użytkownika z SQL. Co jest najgorsze?', ['Może zmienić sens zapytania i wyciągnąć dane', 'Jest wolna', 'Nie obsłuży polskich liter', 'Zapytanie robi się zbyt długie'], "Wpis ' OR 1=1 -- pokazuje wszystko. Parametr ? zamienia go w zwykły tekst."),
    51: Q('A', 'Opcjonalne filtry w Javie. Które podejście jest bezpieczne?', ['Dopisywać warunki z ?, a wartości do listy', 'Sklejać wartości', 'Pobrać wszystko i filtrować', 'Usuwać apostrofy z tekstu użytkownika'], 'Teksty warunków pochodzą z Twojego kodu. Od użytkownika są tylko wartości.'),
    52: Q('A', 'Po co WHERE 1 = 1 w budowanym zapytaniu?', ['Każdy następny warunek zaczyna się wtedy od AND', 'Przyspiesza', 'Usuwa puste wiersze', 'Włącza ochronę przed SQL injection'], 'Wygoda dla kodu. Baza ten warunek pomija.'),
    53: Q('B', 'Zamówienie nr 12 z adresu strony. Jaki WHERE ochroni cudze dane?', ['nr = ?', 'nr = ? AND klient_id = ? z sesji', 'nr > 0', 'nr = ? AND klient_id = ? z adresu'], 'Sam numer każdy może podmienić. Numer klienta z adresu też.'),
    54: Q('C', 'Filtr „miasto = Łódź” nie znajduje wiersza „Łódź ”. Czemu?', ['Zła baza', 'Polskie litery', 'Na końcu jest spacja', 'Słowo jest zbyt krótkie'], 'Oczyść dane przy zapisie przez strip(). TRIM w WHERE wyłącza indeks.'),
    55: Q('B', 'Jak znaleźć „Łódź” po wpisaniu „lodz”?', ['LIKE wystarczy', 'Osobna kolumna bez polskich znaków', 'ILIKE wystarczy', 'BETWEEN od „lodz” do „łódź”'], 'Wpisany tekst przerabiasz tak samo. PostgreSQL ma też rozszerzenie unaccent.'),
    56: Q('B', 'Czy LOWER(\'ŁÓDŹ\') w bazie da „łódź”?', ['Nigdy', 'Zwykle tak, zależy od ustawień bazy', 'Tylko w Oracle', 'Tak, ale bez kresek nad literami'], 'W PostgreSQL z ustawieniem C zmienią się tylko litery a–z. Sprawdź na swojej bazie.'),
    57: Q('D', 'Filtr na wyliczonej sumie: „klienci, którzy wydali ponad 100”. Czy WHERE SUM(kwota) > 100 zadziała?', ['Tak', 'Tylko z DISTINCT', 'Tylko z indeksem', 'Nie, użyj HAVING po GROUP BY'], 'WHERE działa przed grupowaniem, gdy sum jeszcze nie ma.'),
    58: Q('C', 'Warunek dla kwoty: „od 100 zł darmowa dostawa”. Który?', ['kwota > 100', 'kwota = 100', 'kwota >= 100', 'kwota BETWEEN 0 AND 100'], '„Od 100” obejmuje 100. Sprawdź test dla 99,99 i 100,00.'),
    59: Q('B', 'Jakie ceny sprawdzić w teście dla BETWEEN 30 AND 50?', ['Tylko 40', '29, 30, 50, 51 i pustą', '30 i 50', 'Tysiąc losowych cen'], 'Pomyłki siedzą na granicach, a nie w środku.'),
    60: Q('A', 'WHERE w = 1 AND w <> 1 OR w IS NULL. Co znajdzie?', ['Tylko puste', 'Wszystko', 'Nic', 'Wartości równe 1 i puste'], 'Pierwsza część nie może być prawdą, więc zostaje samo IS NULL.'),
    61: Q('A', 'Czemu indeks na kolumnie „aktywny” (99% to true) nie pomaga w WHERE aktywny?', ['Prawie wszystko i tak trzeba przeczytać', 'BOOLEAN nie ma indeksów', 'Zła nazwa', 'Indeks działa tylko na kluczu głównym'], 'Dla rzadkiego false pomoże indeks częściowy w PostgreSQL.'),
    62: Q('C', 'WHERE dzial = ? AND cena < ?. Jaki indeks jest najlepszy?', ['(cena)', '(nazwa)', '(dzial, cena)', '(cena, dzial)'], 'Najpierw kolumna z równością, potem z zakresem.'),
    63: Q('D', 'Dwa warunki z OR na różnych kolumnach. Czemu bywają wolne?', ['OR jest zepsute', 'Zawsze czytają dwa razy', 'Wymagają sortowania', 'Jeden indeks nie obejmie obu'], 'Baza może połączyć dwa indeksy. Czasem pomaga UNION dwóch prostych zapytań.'),
    64: Q('C', 'Kolejność warunków w WHERE a AND b. Czy wpływa na wynik?', ['Tak', 'Tylko w MySQL', 'Nie, baza sama wybiera kolejność', 'Tak, pierwszy warunek jest ważniejszy'], 'Nie licz też, że pierwszy warunek ochroni drugi przed dzieleniem przez zero. Użyj NULLIF lub CASE.'),
    65: Q('A', 'WHERE x <> 0 AND 10 / x > 2. Czy na pewno nie będzie dzielenia przez zero?', ['Nie na pewno, kolejność wybiera baza', 'Tak, zawsze', 'Tak, w transakcji', 'Tak, bo AND działa jak && w Javie'], 'W SQL nie ma gwarancji jak przy && w Javie. Bezpiecznie: 10 / NULLIF(x, 0) > 2.'),
    66: Q('D', 'Hasła w bazie: WHERE login = ? AND haslo = ?. Co jest źle?', ['Brak LIKE', 'Za dużo warunków', 'Brak indeksu', 'Hasło jest w bazie jawnie'], 'Trzymaj skrót bcrypt lub Argon2, pobierz go po loginie i sprawdź w Javie.'),
    67: Q('D', 'Logowanie przez LIKE: WHERE login LIKE ?. Co grozi?', ['Nic', 'Wolne logowanie', 'Błąd w nocy', 'Login „%” pasuje do każdego'], 'Parametr chroni przed zmianą SQL, ale % nadal ma znaczenie we wzorcu. Użyj =.'),
    68: Q('C', 'Pokaż aktywne i nieusunięte produkty w 20 miejscach aplikacji. Jak nie zapomnieć warunku?', ['Wkleić 20 razy', 'Pamiętać', 'Widok albo jedna wspólna metoda', 'Filtrować dopiero w przeglądarce'], 'Jedno zapomniane miejsce i usunięty produkt wraca do sklepu.'),
    69: Q('B', 'Wyniki „szal”: jak ustawić dokładną nazwę na początku?', ['DISTINCT', 'ORDER BY CASE WHEN nazwa = ? THEN 0 ELSE 1 END', 'LIMIT 1', 'WHERE nazwa = ? AND nazwa LIKE ?'], 'Trafność to zwykła liczba, po której sortujesz.'),
    70: Q('A', '„zielone kalosze”: jak znaleźć oba słowa w dowolnej kolejności?', ['Dwa LIKE połączone AND', "LIKE '%zielone kalosze%'", 'Dwa LIKE połączone OR', "LIKE '%zielone_kalosze%'"], 'OR pokazałby także zielony szal i czarne kalosze.'),
    71: Q('D', 'Co robi ~ w PostgreSQL?', ['Zaokrągla', 'Zaprzecza', 'Łączy teksty', 'Sprawdza wyrażenie regularne'], 'W MySQL i H2 jest REGEXP, w Oracle REGEXP_LIKE.'),
    72: Q('B', "email LIKE '%@%'. Czy to dobra kontrola adresu?", ['Tak, wystarczy', 'Nie, przepuści samo „@”', 'Tak, w PostgreSQL', 'Nie, odrzuci adresy z kropką'], 'Zgrubnie pomaga znaleźć śmieci. Prawdziwą kontrolą jest wysłanie wiadomości z linkiem.'),
    73: Q('D', "WHERE id = '5' przy kolumnie INT. Co zrobi większość baz?", ['Nic nie znajdzie', 'Usunie apostrofy z tabeli', 'Zawsze błąd', 'Zamieni tekst na liczbę i znajdzie'], "Odwrotnie bywa groźniej: tekstowa kolumna = 5 może czytać całą tabelę albo zgłosić błąd."),
    74: Q('D', 'telefon = 600100200, a kolumna to VARCHAR. Co zrobi H2, gdy w tabeli jest „brak”?', ['Znajdzie', 'Pominie „brak”', 'Zwróci pusty wynik', 'Błąd zamiany tekstu na liczbę'], 'Baza próbuje zamienić każdą wartość na liczbę. Tekst porównuj z tekstem: setString.'),
    75: Q('A', 'Filtr po cenie działa w Javie na liście, nie w bazie. Kiedy to się zemści?', ['Gdy tabela urośnie', 'Nigdy', 'Tylko w nocy', 'Gdy ktoś zmieni nazwę zmiennej'], 'Każde wejście pobierze wszystkie produkty, żeby pokazać pięć.'),
    76: Q('B', 'Spring Data: findByDzialAndCenaLessThan. Co powstanie?', ['Pusta metoda', 'WHERE dzial = ? AND cena < ?', 'WHERE dzial = ? OR cena < ?', 'Zapytanie, które filtruje dopiero w Javie'], 'Nazwa metody jest tłumaczona na zapytanie. Przy pięciu warunkach lepsze jest @Query.'),
    77: Q('A', 'Spring Data: findByNazwaContaining("50%"). Co z procentem?', ['Zostanie potraktowany jako zwykły znak', 'Pokaże wszystko', 'Błąd', 'Zostanie usunięty z tekstu'], 'Containing dodaje ucieczkę za Ciebie. W @Query z LIKE musisz zadbać o to samodzielnie.'),
    78: Q('D', 'JPQL: @Query z „OR” i „AND” bez nawiasów. Czy zasady są inne niż w SQL?', ['Tak', 'OR jest pierwsze', 'Zależy od bazy', 'Nie, AND też jest pierwsze'], 'JPQL zamienia się na SQL z tą samą kolejnością, więc nawiasy są potrzebne tak samo.'),
    79: Q('B', 'Filtr ma pokazać „bez działu” i „buty”. Który?', ["dzial IN ('buty', NULL)", "dzial = 'buty' OR dzial IS NULL", "dzial = 'buty' AND dzial IS NULL", "dzial IN ('buty', 'NULL')"], 'IN porównuje znakiem =, a = NULL nigdy nie jest prawdą.'),
    80: Q('D', 'Pusty tekst i NULL w polu „uwagi”. Jak znaleźć oba?', ["uwagi = ''", 'uwagi IS NULL', "uwagi LIKE '%'", "uwagi IS NULL OR uwagi = ''"], "Krócej: COALESCE(uwagi, '') = ''. W Oracle pusty tekst to i tak NULL."),
    81: Q('A', 'Klienci, których wszystkie zamówienia były ponad 100 zł: samo NOT EXISTS tańszego. Kogo doda za dużo?', ['Osoby bez zamówień', 'Osoby z jednym zamówieniem', 'Nikogo', 'Osoby z tanimi zamówieniami'], 'Kto nic nie kupił, ten nie ma też taniego zamówienia. Dodaj EXISTS jakiegokolwiek.'),
    82: Q('C', 'WHERE cena > (SELECT AVG(cena) FROM produkty). Co znajdzie?', ['Najdroższy produkt', 'Błąd', 'Produkty droższe od średniej', 'Produkty o cenie równej średniej'], 'Podzapytanie daje jedną liczbę. WHERE cena > AVG(cena) nie zadziała.'),
    83: Q('D', 'Podzapytanie po znaku = zwróciło dwa wiersze. Co się stanie?', ['Weźmie pierwszy', 'Weźmie większy', 'Pusty wynik', 'Błąd'], 'Użyj IN, jeśli może być kilka wartości.'),
    84: Q('B', 'Raport „ostatnie 7 dni” używa CURRENT_DATE w SQL. Jaka jest wada?', ['Jest wolny', 'Trudno go przetestować i zależy od strefy serwera', 'Zawsze zwraca zero', 'Nie działa w pierwszym tygodniu roku'], 'Podaj datę z Javy jako parametr. W teście ustawisz dowolny dzień.'),
    85: Q('B', '„Ostatnie 7 dni” razem z dzisiejszym. Od kiedy liczyć?', ['dziś − 7', 'dziś − 6', 'dziś − 8', 'Od ostatniego poniedziałku'], 'Dziś to już jeden dzień, więc cofasz się o sześć.'),
    86: Q('A', 'WHERE działa na aliasie z SELECT?', ['Nie, WHERE jest liczone wcześniej', 'Tak', 'Tylko w PostgreSQL', 'Tak, jeśli nazwa jest w cudzysłowie'], 'Powtórz wyrażenie albo użyj zapytania w FROM.'),
    87: Q('B', 'Filtr daje 0 wyników, a wiersz widać w tabeli. Najszybszy sposób?', ['Restart bazy', 'Usuwać warunki po jednym, aż wiersz wróci', 'Dodać DISTINCT', 'Dopisać kolejne warunki przez AND'], 'Ostatni usunięty warunek jest winny. Sprawdź w nim spacje, NULL i wielkość liter.'),
    88: Q('C', 'Klient widzi za dużo wyników. Co sprawdzisz najpierw?', ['LIMIT', 'Indeksy', 'OR bez nawiasów', 'Kolejność kolumn w SELECT'], 'Jedno OR poza nawiasem omija wszystkie pozostałe warunki po swojej drugiej stronie.'),
    89: Q('A', 'WHERE klient_id = ? AND nazwa LIKE ? OR opis LIKE ?. Co może zobaczyć klient?', ['Cudze zamówienia pasujące opisem', 'Tylko swoje', 'Nic', 'Swoje, ale tylko te bez opisu'], 'OR na końcu omija warunek na klienta. Weź oba LIKE w nawias.'),
    90: Q('A', 'Jak sprawdzić, czy warunek użył indeksu?', ['EXPLAIN', 'Policzyć wiersze', 'Zajrzeć do tabeli', 'Uruchomić zapytanie dwa razy'], 'W PostgreSQL szukaj „Index Scan”, a „Seq Scan” to czytanie całej tabeli.'),
    91: Q('C', 'Rekrutacja: „NOT IN czy NOT EXISTS?”', ['Zawsze NOT IN', 'Nie ma różnicy', 'NOT EXISTS, bo NULL w liście psuje NOT IN', 'NOT EXISTS, ale tylko dla liczb'], 'Dodaj przykład: jedno zamówienie bez klienta i wynik jest pusty.'),
    92: Q('B', 'Rekrutacja: „jak zapiszesz raport za miesiąc?”', ['BETWEEN pierwszy i ostatni dzień', 'Od pierwszego, a mniej niż pierwszy następnego', 'MONTH(data) = 5', 'LIKE z początkiem daty jako tekstem'], 'Działa z godzinami, w lutym i z indeksem.'),
    93: Q('A', 'Rekrutacja: „funkcja na kolumnie w WHERE, co z indeksem?”', ['Zwykły nie pomoże, trzeba zmienić warunek lub zrobić indeks na wyrażeniu', 'Nic się nie zmienia', 'Działa szybciej', 'Baza sama utworzy nowy indeks'], 'Przykłady: LOWER(email), YEAR(data), cena * 1.23.'),
    94: Q('C', 'Które zdanie jest fałszywe?', ['BETWEEN obejmuje końce', '% może oznaczać zero znaków', 'OR łączy mocniej niż AND', 'IN sprawdza listę wartości'], 'Jest odwrotnie: najpierw AND, dlatego przy mieszaniu dodaj nawiasy.'),
    95: Q('B', 'Który filtr pokaże tanie buty lub tanie dodatki?', ["dzial = 'buty' OR dzial = 'dodatki' AND cena < 50", "dzial IN ('buty', 'dodatki') AND cena < 50", "dzial = 'buty' AND dzial = 'dodatki' AND cena < 50", "dzial LIKE 'buty, dodatki' AND cena < 50"], 'IN zastępuje OR, więc nie ma czego pomylić.'),
    96: Q('A', '„W raporcie za maj brakuje sprzedaży z 31”. Czego szukasz?', ['BETWEEN na kolumnie z godziną', 'Złego sortowania', 'Braku indeksu', 'Zbyt krótkiego LIMIT na stronie'], 'Data 31 maja znaczy północ. Zamień warunek na >= 1 maja i < 1 czerwca.'),
    97: Q('B', '„Klienci bez zamówień: lista nagle pusta”. Co się stało?', ['Wszyscy coś kupili', 'Pojawiło się zamówienie bez klienta i jest NOT IN', 'Zniknęła tabela', 'Ktoś dodał indeks na złej kolumnie'], 'Sprawdź, czy klient_id bywa puste, i zmień na NOT EXISTS.'),
    98: Q('B', 'Ułóż od najmocniej wiążącego.', ['OR, AND, NOT', 'NOT, AND, OR', 'AND, OR, NOT', 'OR, NOT, AND'], 'Nie musisz pamiętać całości, jeśli piszesz nawiasy.'),
    99: Q('B', 'Co wybierzesz do pola „szukaj po początku nazwy” na dużej tabeli?', ["LIKE '%x%'", "LIKE 'x%' i indeks", 'SUBSTRING(nazwa, 1, 1) = ?', 'Pobranie nazw i startsWith() w Javie'], 'W PostgreSQL indeks do LIKE wymaga text_pattern_ops, jeśli baza ma polskie sortowanie.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Sprawdzaj warunek także na wierszu, który ma odpaść', 'Im więcej OR, tym lepiej', 'NULL jest równy zeru', 'Nawiasy są potrzebne tylko w matematyce'], 'Łatwo zauważyć, że czegoś brakuje. Trudniej, że czegoś jest za dużo.'),
  },
  grafiki: [
    { plik: 'q-like', pytania: [4, 5, 18, 19], svg: ['tabele', { title: '% to dowolnie wiele znaków, _ to dokładnie jeden',
      alt: "Wzorzec 'kot%' pasuje do kot, koty i kotek. Wzorzec 'kot_' pasuje tylko do koty. Żaden nie pasuje do robot.",
      tables: [{ name: 'co pasuje?', cols: ['słowo', "LIKE 'kot%'", "LIKE 'kot_'", "LIKE '%ot'"], rows: [['kot', 'tak', 'nie', 'tak'], ['koty', 'tak', 'tak', 'nie'], ['kotek', 'tak', 'nie', 'nie'], ['robot', 'nie', 'nie', 'tak']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '1,2': 'ok', '0,3': 'ok', '3,3': 'ok' } }], note: 'Wzorzec opisuje cały tekst, od pierwszego do ostatniego znaku.' }] },
    { plik: 'q-nieznane', pytania: [13, 14, 31], svg: ['tabele', { title: 'Pusta cena nie spełnia ani „= 30”, ani „<> 30”',
      alt: 'Kalosze za 80 spełniają cena różna od 30. Kapcie za 30 nie. Beret bez ceny daje wynik nie wiadomo i odpada zarówno przy równe, jak i różne.',
      tables: [{ name: 'produkty', cols: ['nazwa', 'cena', 'cena = 30', 'cena <> 30', 'IS DISTINCT FROM 30'], rows: [['kalosze', 80, 'nie', 'tak', 'tak'], ['kapcie', 30, 'tak', 'nie', 'nie'], ['beret', 'NULL', 'nie wiadomo', 'nie wiadomo', 'tak']], cell: { '2,2': 'no', '2,3': 'no', '2,4': 'ok' } }], note: 'WHERE zostawia tylko pewne „tak”.' }] },
    { plik: 'q-notin', pytania: [22, 91, 97], svg: ['warstwy', { title: 'Czy Olek (id 2) jest poza listą (1, 3, NULL)?',
      alt: 'Dwa różne od 1: tak. Dwa różne od 3: tak. Dwa różne od NULL: nie wiadomo. Całość: nie wiadomo, więc Olek odpada.',
      rows: [{ name: '2 <> 1', desc: 'to inny klient', tag: 'tak', tone: 'ok' }, { name: '2 <> 3', desc: 'to inny klient', tag: 'tak', tone: 'ok' }, { name: '2 <> NULL', desc: 'może to właśnie on?', tag: 'nie wiadomo', tone: 'host' }, { name: 'razem przez AND', desc: 'jedna niepewność psuje całość', tag: 'odpada', tone: 'no' }], note: 'NOT EXISTS pyta: „czy jest zamówienie Olka?”. Nie ma, więc Olek zostaje.' }] },
    { plik: 'q-zakladka', pytania: [39], svg: ['tabele', { title: 'Szukany pobyt: od 5 do 10 maja',
      alt: 'Pobyt 1–5 maja tylko się styka i nie koliduje. 5–8, 9–20 oraz 20 kwietnia – 1 czerwca kolidują. Sam BETWEEN na początku pobytu gubi ostatni.',
      tables: [{ name: 'rezerwacje', cols: ['od', 'wyjazd', 'koliduje?', 'od BETWEEN 5 AND 10'], rows: [['1.05', '5.05', 'nie', 'nie'], ['5.05', '8.05', 'tak', 'tak'], ['9.05', '20.05', 'tak', 'tak'], ['20.04', '1.06', 'tak', 'nie']], cell: { '3,2': 'ok', '3,3': 'no' } }], note: 'Dobrze: od < 10.05 AND wyjazd > 5.05.' }] },
    { plik: 'q-indeks', pytania: [36, 40, 43, 93, 99], svg: ['warstwy', { title: 'Kiedy indeks na kolumnie pomaga?',
      alt: 'Pomaga dla porównania z kolumną, dla znanego początku i przedziału dat. Nie pomaga dla wzorca z procentem na początku i dla funkcji na kolumnie.',
      rows: [{ name: "email = 'a@x.pl'", desc: 'skok w jedno miejsce', tag: 'tak', tone: 'ok' }, { name: "LIKE 'kal%'", desc: 'znany początek, jak w słowniku', tag: 'tak', tone: 'ok' }, { name: 'data >= … AND < …', desc: 'jeden ciągły kawałek indeksu', tag: 'tak', tone: 'ok' }, { name: "LIKE '%kal%'", desc: 'początek może być dowolny', tag: 'nie', tone: 'no' }, { name: 'LOWER(email) = …', desc: 'w indeksie jest email, a nie jego wersja małymi', tag: 'nie', tone: 'no' }], note: 'Zostaw kolumnę samą po lewej stronie, a obliczenia przenieś na prawą.' }] },
  ],
};
