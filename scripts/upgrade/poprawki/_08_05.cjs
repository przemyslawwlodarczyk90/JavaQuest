// 08/05 NULL: trzecia odpowiedz, porownania, liczenie, NOT IN, sortowanie, getInt i wasNull, NOT NULL
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const os = tab('osoby', 'imie VARCHAR(20), rabat INT', [['Ala', 10], ['Olek', null], ['Ewa', 20]]);
const kl = tab('klienci', 'id INT, imie VARCHAR(20)', [[1, 'Ala'], [2, 'Olek'], [3, 'Ewa']]);
const zam = tab('zamowienia', 'numer INT, klient_id INT', [[10, 1], [11, null]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient nie podał wieku. Ile ma lat? Nie zero i nie „pusty tekst”. Po prostu nie wiemy. SQL ma na to osobny znak: `NULL`. Jest pożyteczny, ale liczy i porównuje się go inaczej niż wszystko inne. Tu poznasz te różnice.' },
    { naglowek: 'Czym jest NULL', nowyNaglowek: 'NULL znaczy „nie wiadomo”', tekst: '`NULL` to brak wartości. Nie jest zerem, spacją ani pustym tekstem. Może oznaczać „nie podano”, „jeszcze nie” albo „nie dotyczy”. Baza nie wie, które z nich masz na myśli, więc ustal to w zespole.' },
    { naglowek: 'NULL jak puste pole w ankiecie, nie jak odpowiedź „zero”', nowyNaglowek: 'Dwie zamknięte koperty', tekst: 'Masz dwie zaklejone koperty z liczbami. Czy w obu jest ta sama liczba? Nie powiesz „tak” ani „nie”, tylko „nie wiem”. Dokładnie tak SQL odpowiada na `NULL = NULL`. A pytanie „czy koperta jest zamknięta?” ma prostą odpowiedź: to `IS NULL`.' },
    { naglowek: 'NULL „zaraża” wyrażenia i porównania', nowyNaglowek: 'Trzy odpowiedzi: tak, nie, nie wiadomo', tekst: '`WHERE` przepuszcza tylko wiersze z odpowiedzią „tak”:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'WHERE rabat <> 10',
      alt: 'Ala ma rabat 10, odpowiedź nie. Olek ma NULL, odpowiedź nie wiadomo. Ewa ma 20, odpowiedź tak. W wyniku jest tylko Ewa.',
      tables: [{ name: 'osoby', cols: ['imie', 'rabat', 'inny niż 10?'], rows: [['Ala', 10, 'nie'], ['Olek', 'NULL', 'nie wiadomo'], ['Ewa', 20, 'tak']], mark: { 1: 'brak', 2: 'ok' } }, { name: 'wynik', cols: ['imie'], rows: [['Ewa']], tone: 'ok' }], arrow: 'tylko „tak”', note: 'O rabacie Olka nic nie wiadomo, więc znika. Chcesz go widzieć? Dopisz OR rabat IS NULL.' }] } },
    { naglowek: 'IS NULL / IS NOT NULL / ograniczenie NOT NULL', nowyNaglowek: 'Praktyka: szukanie i zastępowanie', tekst: 'Do pustych wartości służą osobne słowa:', kod: `SELECT imie FROM osoby WHERE rabat IS NULL;          -- Olek
SELECT imie FROM osoby WHERE rabat IS NOT NULL;      -- Ala, Ewa

SELECT imie, COALESCE(rabat, 0) FROM osoby;          -- pierwsza niepusta wartość
SELECT 100 / NULLIF(sztuk, 0) FROM magazyn;          -- zero zmienia w NULL, brak błędu

SELECT imie FROM osoby
WHERE rabat IS DISTINCT FROM 10;                     -- Olek i Ewa, NULL traktuje zwyczajnie

CREATE TABLE klienci (
    imie    VARCHAR(50) NOT NULL,                    -- musi być
    telefon VARCHAR(20)                              -- może nie być
);` },
    { naglowek: 'Bezpieczny odczyt: wasNull() i getObject() + Optional', nowyNaglowek: 'Praktyka: odczyt w Javie', tekst: 'Typ `int` nie potrafi być pusty, więc `getInt()` zwraca wtedy 0:', kod: `int wrong = rows.getInt("rabat");                        // 0, choć w bazie jest NULL

Integer discount = rows.getObject("rabat", Integer.class);   // null
String text = discount == null ? "brak danych" : discount + "%";

int value = rows.getInt("rabat");                        // starszy sposób
boolean missing = rows.wasNull();                        // pytaj zaraz po odczycie

insert.setObject(1, discount);                           // null trafi do bazy jako NULL
insert.setNull(1, java.sql.Types.INTEGER);               // to samo wprost` },
    { naglowek: 'Jak bezpiecznie odczytać potencjalnie NULL-ową kolumnę', nowyNaglowek: 'Co zrobi NULL?', tekst: 'To samo `NULL` w różnych miejscach zachowuje się inaczej:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'NULL w różnych miejscach',
      alt: 'W obliczeniu wynik to NULL. W WHERE wiersz odpada. SUM i AVG pomijają puste. COUNT z gwiazdką liczy wiersz. GROUP BY i DISTINCT tworzą jedną grupę pustych.',
      rows: [{ name: '5 + NULL', desc: 'nie da się policzyć', tag: 'NULL', tone: 'no' }, { name: 'WHERE x = NULL', desc: 'nigdy nie jest „tak”', tag: 'brak wierszy', tone: 'no' }, { name: 'SUM, AVG, MAX', desc: 'liczą tylko z tego, co jest', tag: 'pomija', tone: 'host' }, { name: 'COUNT(*)', desc: 'liczy wiersze, nie wartości', tag: 'liczy wszystko', tone: 'net' }, { name: 'GROUP BY, DISTINCT', desc: 'puste trafiają razem', tag: 'jedna grupa', tone: 'vio' }], note: 'COUNT(rabat) liczy tylko wiersze z rabatem.' }] } },
    { naglowek: 'Próba wstawienia NULL do kolumny NOT NULL', nowyNaglowek: 'Ściąga', tekst: 'Najczęstsze zapisy i ich wyniki:', kod: `x IS NULL          x IS NOT NULL            zawsze tak albo nie
x = NULL           x <> NULL                zawsze nie wiadomo
5 + NULL           'a' || NULL              NULL
CONCAT('a', NULL)                           'a'
TRUE OR NULL       FALSE AND NULL           TRUE, FALSE (druga strona nic nie zmieni)

COALESCE(x, 0)     pierwsza niepusta        NULLIF(x, 0)   NULL, gdy x = 0
COUNT(*)           wszystkie wiersze        COUNT(x)       tylko niepuste
SUM(x)             NULL, gdy brak wartości  COALESCE(SUM(x), 0)

ORDER BY x NULLS LAST                       puste na końcu, w każdej bazie tak samo
x IS DISTINCT FROM y                        porównanie, które rozumie NULL

NOT NULL           baza odrzuci brak        błąd 23502
ALTER TABLE t ALTER COLUMN x SET NOT NULL   najpierw uzupełnij puste` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Raport „klienci bez rabatu 10%” bez osób, które nie mają żadnego.\n- Aplikacja pokazuje „wiek: 0”.\n- `NOT IN` nagle zwraca pustą listę, bo ktoś dodał jeden pusty wiersz.\n- `NullPointerException` po odczycie `Integer` do `int`.\n- Średnia ocen, w której brak oceny liczy się jak zero.' },
    { naglowek: 'Pułapka: getInt() na kolumnie NULL zwraca 0', nowyNaglowek: 'Pułapki', tekst: '- `= NULL` nie zgłasza błędu, tylko niczego nie znajduje.\n- `NOT IN (1, 2, NULL)` nie zwróci żadnego wiersza. Użyj `NOT EXISTS`.\n- `getInt()` zamienia brak w 0.\n- `CHECK (wiek > 0)` przepuszcza `NULL`.\n- `UNIQUE` zwykle przepuszcza wiele pustych wartości.\n- `DEFAULT 7` nie zadziała, gdy wpiszesz `NULL` wprost.\n- Pusty tekst i `NULL` to dwa różne „braki”. Trzymaj jeden.' },
    { naglowek: 'getInt() bez sprawdzenia wasNull()', nowyNaglowek: 'Źle: brak udaje wartość', tekst: 'Każdy z tych zapisów działa, ale kłamie:', kod: `SELECT imie FROM osoby WHERE rabat = NULL;             -- zawsze pusto

SELECT id FROM klienci
WHERE id NOT IN (SELECT klient_id FROM zamowienia);    -- jeden NULL i wynik jest pusty

SELECT cena - rabat FROM produkty;                     -- brak rabatu daje brak ceny

-- a w Javie:
int age = rows.getInt("wiek");                         // 0 lat?
System.out.println("Średnia: " + sum / count);         // z zerami zamiast braków` },
    { naglowek: 'Naprawa: wasNull() lub getObject()', nowyNaglowek: 'Dobrze: brak jest nazwany', tekst: 'Mówisz wprost, co robić, gdy wartości nie ma:', kod: `SELECT imie FROM osoby WHERE rabat IS NULL;

SELECT k.id FROM klienci k
WHERE NOT EXISTS (
    SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id
);

SELECT cena - COALESCE(rabat, 0) FROM produkty;

-- a w Javie:
Integer age = rows.getObject("wiek", Integer.class);
System.out.println(age == null ? "nie podano" : age + " lat");` },
    { naglowek: 'Kiedy stosować NOT NULL, a kiedy dopuszczać NULL', nowyNaglowek: 'NOT NULL czy nie?', tekst: '- Zacznij od `NOT NULL` i zdejmuj je tylko z powodem.\n- Bez tej wartości wiersz nie ma sensu: `NOT NULL`.\n- Coś dopiero się wydarzy (`oplacono`): zostaw puste.\n- Jest naturalna wartość na start (0 sztuk): `NOT NULL DEFAULT 0`.\n- Nie wpisuj -1, „brak” ani 1900-01-01. To też brak, tylko trudniejszy do znalezienia.' },
    { naglowek: 'Podsumowanie', tekst: '`NULL` to „nie wiadomo”. Szukaj go przez `IS NULL`, zastępuj przez `COALESCE`. Przy zaprzeczeniach (`<>`, `NOT IN`) zawsze sprawdź, co się dzieje z pustymi. W Javie czytaj przez `getObject()`. Tam, gdzie wartość musi być, dodaj `NOT NULL`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zapisz w tabeli zero, pusty tekst, spację i NULL. Dla każdego pokaż, czy jest pusty (IS NULL) i jaką ma długość.', hint: 'LENGTH(NULL) też jest NULL.', solution: P(`CREATE TABLE teksty (opis VARCHAR(20), wartosc VARCHAR(20));
INSERT INTO teksty VALUES ('zero', '0'), ('pusty', ''), ('spacja', ' '), ('brak', NULL);`, `db.show("SELECT opis, wartosc IS NULL AS czy_null, LENGTH(wartosc) AS dlugosc FROM teksty");
// zero false 1, pusty false 0, spacja false 1, brak true null
// Oracle jest wyjątkiem: pusty tekst zapisuje jako NULL.`) },
    2: { prompt: 'Znajdź osoby bez telefonu. Porównaj telefon = NULL i telefon IS NULL.', hint: 'Pierwsze zapytanie nie zgłosi błędu, tylko zwróci pustkę.', solution: P(`CREATE TABLE osoby (imie VARCHAR(20), telefon VARCHAR(20));
INSERT INTO osoby VALUES ('Ala', '111'), ('Olek', NULL), ('Ewa', NULL);`, `db.show("SELECT imie FROM osoby WHERE telefon = NULL");              // nic
db.show("SELECT imie FROM osoby WHERE telefon IS NULL ORDER BY imie"); // Ewa, Olek
db.show("SELECT COUNT(*) AS z_telefonem FROM osoby WHERE telefon IS NOT NULL"); // 1`) },
    3: { prompt: 'Wypisz osoby, które nie mają rabatu 10%. Popraw zapytanie, bo gubi osoby bez żadnego rabatu.', hint: 'OR rabat IS NULL albo IS DISTINCT FROM.', solution: P(`CREATE TABLE osoby (imie VARCHAR(20), rabat INT);
INSERT INTO osoby VALUES ('Ala', 10), ('Olek', NULL), ('Ewa', 20);`, `db.show("SELECT imie FROM osoby WHERE rabat <> 10");                                       // Ewa
db.show("SELECT imie FROM osoby WHERE rabat <> 10 OR rabat IS NULL ORDER BY imie");        // Ewa, Olek
db.show("SELECT imie FROM osoby WHERE rabat IS DISTINCT FROM 10 ORDER BY imie");           // to samo, krócej`) },
    4: { prompt: 'Policz cenę po rabacie, gdy rabat bywa pusty. Najpierw zobacz, co się psuje.', hint: 'cena - COALESCE(rabat, 0).', solution: P(`CREATE TABLE produkty (nazwa VARCHAR(20), cena INT NOT NULL, rabat INT);
INSERT INTO produkty VALUES ('kalosze', 80, 10), ('kapcie', 30, NULL);`, `db.show("SELECT nazwa, cena - rabat AS zle, cena - COALESCE(rabat, 0) AS dobrze FROM produkty ORDER BY nazwa"); // 70 70, null 30
db.show("SELECT SUM(cena - rabat) AS zla_suma, SUM(cena - COALESCE(rabat, 0)) AS dobra_suma FROM produkty");       // 70 | 100`) },
    5: { prompt: 'Wypisz tabelkę: co daje AND i OR dla tak, nie i „nie wiadomo”. Które wyniki są znane mimo pustej wartości?', hint: 'Dwie kopie tabeli z TRUE, FALSE i NULL połączone CROSS JOIN.', solution: P(`CREATE TABLE odp (nr INT, v BOOLEAN);
INSERT INTO odp VALUES (1, TRUE), (2, FALSE), (3, NULL);`, `db.show("SELECT a.v AS a, b.v AS b, a.v AND b.v AS a_i_b, a.v OR b.v AS a_lub_b FROM odp a CROSS JOIN odp b ORDER BY a.nr, b.nr");
// FALSE AND NULL = false: jedno „nie” wystarczy
// TRUE OR NULL = true: jedno „tak” wystarczy
db.show("SELECT nr FROM odp WHERE NOT v"); // tylko 2, zaprzeczenie „nie wiadomo” to nadal „nie wiadomo”`) },
    6: { prompt: 'Dodaj NOT NULL do imienia i sprawdź cztery zapisy: z imieniem, z NULL, bez podania kolumny i z pustym tekstem.', hint: 'Pusty tekst przejdzie. Zatrzyma go CHECK (TRIM(imie) <> \'\').', solution: P('CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(20) NOT NULL);', `System.out.println("Ala: " + db.attempt("INSERT INTO osoby VALUES (1, 'Ala')"));       // przyjęte
System.out.println("NULL: " + db.attempt("INSERT INTO osoby VALUES (2, NULL)"));        // odrzucone, kod 23502
System.out.println("pominięte: " + db.attempt("INSERT INTO osoby (id) VALUES (3)"));    // odrzucone, kod 23502
System.out.println("pusty tekst: " + db.attempt("INSERT INTO osoby VALUES (4, '')"));   // przyjęte!
db.run("DELETE FROM osoby WHERE id = 4");
db.run("ALTER TABLE osoby ADD CHECK (TRIM(imie) <> '')");
System.out.println("spacje: " + db.attempt("INSERT INTO osoby VALUES (5, '   ')"));     // odrzucone, kod 23513`) },
    7: { prompt: 'Odczytaj wiek osób przez getInt(). Potem pokaż prawdę przez wasNull() i przez getObject().', hint: 'wasNull() mówi o ostatnio odczytanej kolumnie.', solution: P(`CREATE TABLE osoby (imie VARCHAR(20), wiek INT);
INSERT INTO osoby VALUES ('Ala', 30), ('Olek', NULL), ('Zosia', 0);`, `try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT imie, wiek FROM osoby ORDER BY imie")) {
    while (rows.next()) {
        int age = rows.getInt("wiek");
        boolean missing = rows.wasNull(); // zaraz po getInt, przed getString
        Integer exact = rows.getObject("wiek", Integer.class);
        System.out.println(rows.getString("imie") + ": getInt " + age + ", brak: " + missing + ", getObject " + exact);
    }
}
// Ala: 30, false, 30; Olek: 0, true, null; Zosia (noworodek): 0, false, 0`) },
    8: { prompt: 'Napisz odczyt, który zwraca Optional. Wypisz „nie podano” dla braku i policz średnią wieku tylko ze znanych.', hint: 'Optional.ofNullable(rows.getObject(name, Integer.class)).', solution: P(`CREATE TABLE osoby (imie VARCHAR(20), wiek INT);
INSERT INTO osoby VALUES ('Ala', 30), ('Olek', NULL), ('Ewa', 40);`, `List<Integer> known = new ArrayList<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT imie, wiek FROM osoby ORDER BY imie")) {
    while (rows.next()) {
        Optional<Integer> age = number(rows, "wiek");
        System.out.println(rows.getString("imie") + ": " + age.map(a -> a + " lat").orElse("nie podano"));
        age.ifPresent(known::add);
    }
}
System.out.println("średnia: " + known.stream().mapToInt(Integer::intValue).average().orElse(0)); // 35.0
db.show("SELECT CAST(AVG(wiek) AS INT) AS z_bazy FROM osoby"); // 35, AVG też pomija puste`, `static Optional<Integer> number(ResultSet rows, String column) throws SQLException {
    return Optional.ofNullable(rows.getObject(column, Integer.class));
}

`) },
    9: { prompt: 'Zapisz osobę, której wiek może być nullem. Sprawdź, co zrobi setInt() z pustym Integer, i popraw kod.', hint: 'setInt(1, age) rozpakuje null i rzuci NullPointerException. Użyj setObject().', solution: P('CREATE TABLE osoby (imie VARCHAR(20), wiek INT);', `Integer age = null; // tak przyszło z formularza
try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO osoby VALUES (?, ?)")) {
    insert.setString(1, "Olek");
    try {
        insert.setInt(2, age);
    } catch (NullPointerException e) {
        System.out.println("setInt: NullPointerException");
    }
    insert.setObject(2, age);
    insert.executeUpdate();
    insert.setNull(2, Types.INTEGER); // to samo zapisane wprost
    insert.executeUpdate();
}
db.show("SELECT imie, wiek FROM osoby"); // dwa razy Olek null`) },
    10: { prompt: 'Szukaj klientów bez zamówień przez NOT IN. Dodaj zamówienie bez klienta i zobacz, co się stanie. Napraw.', hint: '3 <> NULL to „nie wiadomo”, więc żaden wiersz nie dostaje „tak”.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20));
CREATE TABLE zamowienia (numer INT PRIMARY KEY, klient_id INT);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');
INSERT INTO zamowienia VALUES (10, 1);`, `String notIn = "SELECT imie FROM klienci WHERE id NOT IN (SELECT klient_id FROM zamowienia) ORDER BY id";
db.show(notIn); // Olek, Ewa
db.run("INSERT INTO zamowienia VALUES (11, NULL)"); // zakup bez konta
db.show(notIn); // pusto!
db.show("SELECT imie FROM klienci k WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id) ORDER BY id"); // Olek, Ewa`) },
    11: { prompt: 'Policz oceny: ile wierszy, ile ocen, średnia i średnia z brakami jako zero. Która średnia jest uczciwa?', hint: 'COUNT(*), COUNT(ocena), AVG(ocena), AVG(COALESCE(ocena, 0)).', solution: P(`CREATE TABLE opinie (klient INT, ocena INT);
INSERT INTO opinie VALUES (1, 5), (2, 4), (3, NULL), (4, NULL);`, `db.show("SELECT COUNT(*) AS wierszy, COUNT(ocena) AS ocen, CAST(AVG(ocena) AS DECIMAL(4,2)) AS srednia, CAST(AVG(COALESCE(ocena, 0)) AS DECIMAL(4,2)) AS z_zerami FROM opinie");
// 4 | 2 | 4.50 | 2.25
// Kto nie ocenił, nie dał zera. Uczciwa jest 4.50, najlepiej z dopiskiem „z 2 ocen”.`) },
    12: { prompt: 'Policz sumę wpłat klienta, który nic nie wpłacił. Pokaż NULL, zero po COALESCE i wynik getInt().', hint: 'SUM z zera wierszy daje NULL, a COUNT daje 0.', solution: P(`CREATE TABLE wplaty (klient_id INT, kwota INT);
INSERT INTO wplaty VALUES (1, 100), (1, 50);`, `for (int client : new int[]{1, 2}) {
    db.show("SELECT SUM(kwota) AS suma, COALESCE(SUM(kwota), 0) AS bezpieczna, COUNT(*) AS wplat FROM wplaty WHERE klient_id = " + client);
}
// 150 | 150 | 2 oraz null | 0 | 0
db.show("SELECT klient_id, SUM(kwota) AS suma FROM wplaty WHERE klient_id = 2 GROUP BY klient_id"); // z GROUP BY nie ma nawet wiersza`) },
    13: { prompt: 'Klient może mieć telefon, e-mail albo nic. Wypisz jeden kontakt: najpierw telefon, potem e-mail, potem „brak”.', hint: 'COALESCE(telefon, email, \'brak\'). Puste teksty zamień przez NULLIF(telefon, \'\').', solution: P(`CREATE TABLE klienci (imie VARCHAR(20), telefon VARCHAR(20), email VARCHAR(40));
INSERT INTO klienci VALUES ('Ala', '111', 'ala@x.pl'), ('Ewa', '', 'ewa@x.pl'), ('Olek', NULL, NULL);`, `db.show("SELECT imie, COALESCE(telefon, email, 'brak') AS kontakt FROM klienci ORDER BY imie");             // 111, pusty tekst, brak
db.show("SELECT imie, COALESCE(NULLIF(telefon, ''), email, 'brak') AS kontakt FROM klienci ORDER BY imie"); // 111, ewa@x.pl, brak`) },
    14: { prompt: 'Sklej pełne imię: imię, drugie imię i nazwisko. Drugiego często nie ma. Bez podwójnych spacji.', hint: '|| z NULL daje NULL. CONCAT_WS(\' \', …) pomija puste.', solution: P(`CREATE TABLE osoby (imie VARCHAR(20), drugie VARCHAR(20), nazwisko VARCHAR(20));
INSERT INTO osoby VALUES ('Ala', 'Maria', 'Nowak'), ('Olek', NULL, 'Lis');`, `db.show("SELECT imie || ' ' || drugie || ' ' || nazwisko AS zle FROM osoby ORDER BY imie");  // Ala Maria Nowak, null
db.show("SELECT CONCAT(imie, ' ', drugie, ' ', nazwisko) AS spacje FROM osoby ORDER BY imie"); // Olek  Lis, dwie spacje
db.show("SELECT CONCAT_WS(' ', imie, drugie, nazwisko) AS dobrze FROM osoby ORDER BY imie");    // Olek Lis`) },
    15: { prompt: 'Kolumna ma DEFAULT 7. Sprawdź trzy zapisy: bez podania kolumny, z DEFAULT i z NULL.', hint: 'Wartość domyślna działa tylko wtedy, gdy nic nie podasz.', solution: P('CREATE TABLE ustawienia (id INT, dni INT DEFAULT 7);', `db.run("INSERT INTO ustawienia (id) VALUES (1)");
db.run("INSERT INTO ustawienia VALUES (2, DEFAULT)");
db.run("INSERT INTO ustawienia VALUES (3, NULL)");
db.show("SELECT id, dni FROM ustawienia ORDER BY id"); // 7, 7, null
db.run("CREATE TABLE lepsze (id INT, dni INT NOT NULL DEFAULT 7)");
System.out.println("NULL wprost: " + db.attempt("INSERT INTO lepsze VALUES (3, NULL)")); // odrzucone, kod 23502
// Hibernate wpisuje wszystkie kolumny, więc puste pole obiektu wyśle NULL i DEFAULT nie zadziała.`) },
    16: { prompt: 'E-mail jest UNIQUE, ale nie każdy go ma. Ile pustych przyjmie baza? A co z pustymi tekstami?', hint: 'Dwa NULL-e nie są sobie równe, a dwa puste teksty tak.', solution: P('CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(40) UNIQUE);', `for (int id = 1; id <= 2; id++) System.out.println("NULL nr " + id + ": " + db.attempt("INSERT INTO klienci VALUES (" + id + ", NULL)"));     // przyjęte, przyjęte
for (int id = 3; id <= 4; id++) System.out.println("pusty tekst nr " + (id - 2) + ": " + db.attempt("INSERT INTO klienci VALUES (" + id + ", '')")); // przyjęte, odrzucone 23505
db.show("SELECT COUNT(*) AS klientow, COUNT(DISTINCT email) AS roznych FROM klienci"); // 3 | 1
// SQL Server przyjmie tylko jeden NULL w kolumnie UNIQUE. PostgreSQL 15 ma do tego NULLS NOT DISTINCT.`) },
    17: { prompt: 'Zrób listę zadań według terminu. Zadania bez terminu mają być na końcu, także przy sortowaniu malejącym.', hint: 'ORDER BY termin NULLS LAST. Bez tego każda baza robi po swojemu.', solution: P(`CREATE TABLE zadania (nazwa VARCHAR(20), termin DATE);
INSERT INTO zadania VALUES ('kiedyś', NULL), ('rachunek', '2026-05-10'), ('prezent', '2026-05-04');`, `db.show("SELECT nazwa FROM zadania ORDER BY termin");                 // w H2: kiedyś, prezent, rachunek (PostgreSQL da puste na końcu)
db.show("SELECT nazwa FROM zadania ORDER BY termin NULLS LAST");       // prezent, rachunek, kiedyś
db.show("SELECT nazwa FROM zadania ORDER BY termin DESC NULLS LAST");  // rachunek, prezent, kiedyś
db.show("SELECT nazwa FROM zadania ORDER BY CASE WHEN termin IS NULL THEN 1 ELSE 0 END, termin"); // to samo w bazie bez NULLS LAST`) },
    18: { prompt: 'Policz produkty w kategoriach. Produkty bez kategorii pokaż jako „bez kategorii”.', hint: 'GROUP BY zbiera puste w jedną grupę. Nazwę da COALESCE.', solution: P(`CREATE TABLE produkty (nazwa VARCHAR(20), kategoria VARCHAR(20));
INSERT INTO produkty VALUES ('kalosze', 'buty'), ('szal', NULL), ('kapcie', 'buty'), ('kubek', NULL);`, `db.show("SELECT COALESCE(kategoria, 'bez kategorii') AS kategoria, COUNT(*) AS ile FROM produkty GROUP BY kategoria ORDER BY ile DESC, 1"); // bez kategorii 2, buty 2
db.show("SELECT COUNT(DISTINCT kategoria) AS kategorii FROM produkty"); // 1, pusta się nie liczy`) },
    19: { prompt: 'Połącz pracowników z działami tak, by nie zgubić osób bez działu. Odróżnij „nie ma działu” od „dział bez nazwy”.', hint: 'LEFT JOIN. Sprawdzaj klucz działu, a nie jego nazwę.', solution: P(`CREATE TABLE dzialy (id INT PRIMARY KEY, nazwa VARCHAR(20));
CREATE TABLE pracownicy (imie VARCHAR(20), dzial_id INT REFERENCES dzialy);
INSERT INTO dzialy VALUES (1, 'sklep'), (2, NULL);
INSERT INTO pracownicy VALUES ('Ala', 1), ('Olek', NULL), ('Ewa', 2);`, `db.show("SELECT p.imie FROM pracownicy p JOIN dzialy d ON d.id = p.dzial_id ORDER BY p.imie"); // Ala, Ewa: Olek zniknął
db.show("""
        SELECT p.imie, CASE WHEN d.id IS NULL THEN 'nie ma działu'
                            WHEN d.nazwa IS NULL THEN 'dział bez nazwy'
                            ELSE d.nazwa END AS dzial
        FROM pracownicy p
        LEFT JOIN dzialy d ON d.id = p.dzial_id
        ORDER BY p.imie"""); // sklep, dział bez nazwy, nie ma działu`) },
    20: { prompt: 'W ankiecie są trzy pytania. Znajdź osoby, które nie odpowiedziały na wszystkie, i policz odpowiedzi na każde pytanie.', hint: 'COUNT(p1), COUNT(p2), COUNT(p3) w jednym zapytaniu.', solution: P(`CREATE TABLE ankiety (osoba VARCHAR(20), p1 INT, p2 INT, p3 INT);
INSERT INTO ankiety VALUES ('Ala', 5, 4, 5), ('Olek', 3, NULL, NULL), ('Ewa', 4, 4, NULL);`, `db.show("SELECT osoba FROM ankiety WHERE p1 IS NULL OR p2 IS NULL OR p3 IS NULL ORDER BY osoba"); // Ewa, Olek
db.show("SELECT COUNT(p1) AS p1, COUNT(p2) AS p2, COUNT(p3) AS p3, COUNT(*) AS osob FROM ankiety");  // 3 | 2 | 1 | 3
db.show("SELECT osoba, p1 + p2 + p3 AS suma FROM ankiety ORDER BY osoba"); // Ala 14, Ewa null, Olek null`) },
    21: { prompt: 'Policz, jaki procent wierszy ma pusty telefon i e-mail. Zrób to dla każdej kolumny tabeli automatycznie.', hint: 'Nazwy kolumn z ResultSetMetaData, a procent z COUNT(*) - COUNT(kolumna).', solution: P(`CREATE TABLE klienci (id INT, telefon VARCHAR(20), email VARCHAR(40));
INSERT INTO klienci VALUES (1, '111', 'a@x.pl'), (2, NULL, 'b@x.pl'), (3, NULL, 'c@x.pl'), (4, NULL, NULL);`, `List<String> columns = new ArrayList<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM klienci WHERE 1 = 0")) {
    for (int i = 1; i <= rows.getMetaData().getColumnCount(); i++) columns.add(rows.getMetaData().getColumnName(i));
}
for (String column : columns) { // nazwy pochodzą z bazy, a nie od użytkownika
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT (COUNT(*) - COUNT(" + column + ")) * 100 / COUNT(*) FROM klienci")) {
        rows.next();
        System.out.println(column + ": " + rows.getInt(1) + "% pustych"); // ID 0, TELEFON 75, EMAIL 25
    }
}`) },
    22: { prompt: 'Dodaj NOT NULL do kolumny, w której są już puste wartości. Znajdź je, uzupełnij i dopiero załóż ograniczenie.', hint: 'UPDATE … WHERE … IS NULL, a potem ALTER COLUMN … SET NOT NULL.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, sztuk INT);
INSERT INTO produkty VALUES (1, 5), (2, NULL), (3, NULL);`, `System.out.println("od razu: " + db.attempt("ALTER TABLE produkty ALTER COLUMN sztuk SET NOT NULL")); // odrzucone
db.show("SELECT id FROM produkty WHERE sztuk IS NULL ORDER BY id"); // 2, 3: zapytaj magazyn, czy to na pewno zero
System.out.println("uzupełnione: " + db.change("UPDATE produkty SET sztuk = 0 WHERE sztuk IS NULL")); // 2
System.out.println("teraz: " + db.attempt("ALTER TABLE produkty ALTER COLUMN sztuk SET NOT NULL"));   // przyjęte
db.run("ALTER TABLE produkty ALTER COLUMN sztuk SET DEFAULT 0");
db.run("INSERT INTO produkty (id) VALUES (4)");
db.show("SELECT sztuk FROM produkty WHERE id = 4"); // 0`) },
    23: { prompt: 'Policz średnią cenę za sztukę, gdy sztuk bywa zero. Zapytanie nie może się wywrócić.', hint: 'NULLIF(sztuk, 0) zamienia zero w NULL, a dzielenie przez NULL daje NULL.', solution: P(`CREATE TABLE dostawy (produkt VARCHAR(20), koszt INT, sztuk INT);
INSERT INTO dostawy VALUES ('kalosze', 400, 5), ('kapcie', 0, 0);`, `System.out.println("bez ochrony: " + db.attempt("SELECT koszt / sztuk FROM dostawy")); // odrzucone, dzielenie przez zero
db.show("SELECT produkt, koszt / NULLIF(sztuk, 0) AS za_sztuke FROM dostawy ORDER BY produkt"); // 80, null
// Nie zmieniaj tego NULL na 0: „0 zł za sztukę” byłoby nieprawdą.`) },
    24: { prompt: 'Przyjmij dane z importu: „”, „-”, „brak”, „n/d” zamień na NULL. Policz, ile wartości naprawdę było.', hint: 'Metoda clean() w Javie zwraca null. Zapis przez setString(), które przyjmuje null.', solution: P('CREATE TABLE telefony (numer VARCHAR(20));', `try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO telefony VALUES (?)")) {
    for (String raw : List.of("111", "", " - ", "BRAK", "n/d", " 222 ")) {
        insert.setString(1, clean(raw));
        insert.executeUpdate();
    }
}
db.show("SELECT COUNT(*) AS wierszy, COUNT(numer) AS numerow FROM telefony"); // 6 | 2
db.show("SELECT numer FROM telefony WHERE numer IS NOT NULL ORDER BY numer"); // 111, 222`, `static String clean(String raw) {
    String text = raw == null ? "" : raw.strip();
    return Set.of("", "-", "brak", "n/d").contains(text.toLowerCase(Locale.ROOT)) ? null : text;
}

`) },
    25: { prompt: 'Filtr „miasto” w wyszukiwarce jest opcjonalny. Napisz jedno zapytanie, które działa z miastem i bez.', hint: 'WHERE (CAST(? AS VARCHAR) IS NULL OR miasto = ?). Parametr ustaw dwa razy.', solution: P(`CREATE TABLE klienci (imie VARCHAR(20), miasto VARCHAR(20));
INSERT INTO klienci VALUES ('Ala', 'Radom'), ('Olek', 'Kielce'), ('Ewa', NULL);`, `for (String city : new String[]{"Radom", null}) {
    try (PreparedStatement query = db.connection.prepareStatement("SELECT imie FROM klienci WHERE (CAST(? AS VARCHAR) IS NULL OR miasto = ?) ORDER BY imie")) {
        query.setString(1, city);
        query.setString(2, city);
        StringJoiner names = new StringJoiner(", ");
        try (ResultSet rows = query.executeQuery()) {
            while (rows.next()) names.add(rows.getString(1));
        }
        System.out.println(city + ": " + names); // Radom: Ala; null: Ala, Ewa, Olek
    }
}
// Zmiana na WHERE miasto = ? z nullem nie znalazłaby nikogo.`) },
    26: { prompt: 'Porównaj stare i nowe dane klientów i wypisz, komu zmienił się telefon. Uwzględnij dopisanie i usunięcie numeru.', hint: 'stare.telefon IS DISTINCT FROM nowe.telefon.', solution: P(`CREATE TABLE stare (id INT, telefon VARCHAR(20)); CREATE TABLE nowe (id INT, telefon VARCHAR(20));
INSERT INTO stare VALUES (1, '111'), (2, NULL), (3, '333'), (4, NULL), (5, '555');
INSERT INTO nowe VALUES (1, '111'), (2, '222'), (3, NULL), (4, NULL), (5, '777');`, `db.show("SELECT s.id FROM stare s JOIN nowe n ON n.id = s.id WHERE s.telefon <> n.telefon ORDER BY s.id"); // tylko 5
db.show("SELECT s.id, s.telefon AS bylo, n.telefon AS jest FROM stare s JOIN nowe n ON n.id = s.id WHERE s.telefon IS DISTINCT FROM n.telefon ORDER BY s.id"); // 2, 3, 5`) },
    27: { prompt: 'CHECK (wiek > 0) ma pilnować wieku. Sprawdź 30, -5 i NULL. Popraw tak, by brak też był zatrzymany.', hint: 'CHECK odrzuca tylko odpowiedź „nie”. „Nie wiadomo” przechodzi.', solution: P('CREATE TABLE a (wiek INT CHECK (wiek > 0)); CREATE TABLE b (wiek INT NOT NULL CHECK (wiek > 0));', `for (String table : List.of("a", "b")) {
    for (String age : List.of("30", "-5", "NULL")) System.out.println(table + ", " + age + ": " + db.attempt("INSERT INTO " + table + " VALUES (" + age + ")"));
}
// a: przyjęte, odrzucone 23513, przyjęte
// b: przyjęte, odrzucone 23513, odrzucone 23502
// WHERE działa odwrotnie: „nie wiadomo” odrzuca.`) },
    28: { prompt: 'Trzy powody braku telefonu: nie zapytano, nie ma, odmówiono. Zapisz je tak, by raport umiał je odróżnić.', hint: 'Druga kolumna z powodem i CHECK: numer albo powód, dokładnie jedno.', solution: P(`CREATE TABLE klienci (imie VARCHAR(20), telefon VARCHAR(20), powod_braku VARCHAR(20),
    CHECK (powod_braku IS NULL OR powod_braku IN ('nie zapytano', 'nie ma', 'odmowa')),
    CHECK ((telefon IS NULL) <> (powod_braku IS NULL)));`, `System.out.println(db.attempt("INSERT INTO klienci VALUES ('Ala', '111', NULL)"));        // przyjęte
System.out.println(db.attempt("INSERT INTO klienci VALUES ('Olek', NULL, 'odmowa')"));     // przyjęte
System.out.println(db.attempt("INSERT INTO klienci VALUES ('Ewa', NULL, 'nie ma')"));      // przyjęte
System.out.println(db.attempt("INSERT INTO klienci VALUES ('Jan', NULL, NULL)"));          // odrzucone, brak bez powodu
System.out.println(db.attempt("INSERT INTO klienci VALUES ('Iza', '222', 'odmowa')"));     // odrzucone, jedno i drugie
db.show("SELECT COALESCE(powod_braku, 'ma telefon') AS stan, COUNT(*) AS ile FROM klienci GROUP BY powod_braku ORDER BY 1");`) },
    29: { prompt: 'Zmień tylko te pola klienta, które przyszły w żądaniu. Pole z nullem zostaw bez zmian. Jak wtedy wyczyścić telefon?', hint: 'SET telefon = COALESCE(?, telefon). Do czyszczenia potrzebny jest osobny znak, np. Optional.empty().', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), telefon VARCHAR(20));
INSERT INTO klienci VALUES (1, 'Ala', '111');`, `update(db.connection, "Alicja", null);             // nie ruszaj telefonu
db.show("SELECT imie, telefon FROM klienci");       // Alicja 111
update(db.connection, null, Optional.of("222"));
db.show("SELECT imie, telefon FROM klienci");       // Alicja 222
update(db.connection, null, Optional.empty());     // wyczyść
db.show("SELECT imie, telefon FROM klienci");       // Alicja null`, `// null: pole nie przyszło, Optional.empty(): przyszło puste
static void update(Connection connection, String name, Optional<String> phone) throws SQLException {
    try (PreparedStatement update = connection.prepareStatement("UPDATE klienci SET imie = COALESCE(?, imie), telefon = CASE WHEN ? THEN CAST(? AS VARCHAR) ELSE telefon END WHERE id = 1")) {
        update.setString(1, name);
        update.setBoolean(2, phone != null);
        update.setString(3, phone == null ? null : phone.orElse(null));
        update.executeUpdate();
    }
}

`) },
    30: { prompt: 'Zrób raport jakości bazy kontaktów: ile wierszy, ile bez telefonu, bez e-maila, bez obu, i lista osób do uzupełnienia z tym, czego brakuje.', hint: 'COUNT(*) FILTER (WHERE …) i CONCAT_WS(\', \', CASE …).', solution: P(`CREATE TABLE kontakty (imie VARCHAR(20) NOT NULL, telefon VARCHAR(20), email VARCHAR(40));
INSERT INTO kontakty VALUES ('Ala', '111', 'ala@x.pl'), ('Ewa', NULL, 'ewa@x.pl'), ('Jan', ' ', NULL), ('Olek', '444', '');`, `db.run("UPDATE kontakty SET telefon = NULLIF(TRIM(telefon), ''), email = NULLIF(TRIM(email), '')"); // jeden rodzaj braku
db.show("""
        SELECT COUNT(*) AS wszystkich,
               COUNT(*) FILTER (WHERE telefon IS NULL) AS bez_telefonu,
               COUNT(*) FILTER (WHERE email IS NULL) AS bez_emaila,
               COUNT(*) FILTER (WHERE telefon IS NULL AND email IS NULL) AS bez_obu
        FROM kontakty"""); // 4 | 2 | 2 | 1
db.show("""
        SELECT imie, CONCAT_WS(', ', CASE WHEN telefon IS NULL THEN 'telefon' END, CASE WHEN email IS NULL THEN 'e-mail' END) AS brakuje
        FROM kontakty
        WHERE telefon IS NULL OR email IS NULL
        ORDER BY imie"""); // Ewa telefon; Jan telefon, e-mail; Olek e-mail`) },
  },
  quiz: {
    1: Q('B', 'Co oznacza NULL?', ['Zero', 'Brak wartości, „nie wiadomo”', 'Pusty tekst', 'Usunięty wiersz, który czeka na skasowanie'], 'Zero i pusty tekst to wartości. NULL mówi, że wartości nie ma.'),
    2: Q('B', 'Jak znaleźć wiersze bez telefonu?', ['WHERE telefon = NULL', 'WHERE telefon IS NULL', 'WHERE telefon = 0', "WHERE telefon LIKE 'NULL'"], 'Znak = z NULL nigdy nie odpowie „tak”.'),
    3: Q('C', 'Co daje porównanie kolumna = NULL?', ['Zawsze prawdę', 'Zawsze błąd', 'Zawsze NULL, czyli „nie wiadomo”', 'Prawdę tylko dla pustych wierszy'], 'WHERE przepuszcza tylko „tak”, więc wynik jest pusty.'),
    4: Q('D', 'Co robi NOT NULL przy kolumnie?', ['Wstawia zero', 'Ukrywa puste', 'Przyspiesza zapis', 'Odrzuca wiersz bez tej wartości'], 'Pusty tekst nadal przejdzie, bo jest wartością.'),
    5: Q('D', 'W bazie jest NULL. Co zwróci getInt()?', ['null', 'wyjątek', '-1', '0'], 'Typ int nie potrafi być pusty. Dlatego noworodek i brak wieku wyglądają tak samo.'),
    6: Q('C', 'Po getInt() masz 0. Jak sprawdzić, czy w bazie był NULL?', ['Porównać z null', 'Odczytać drugi raz', 'Zapytać wasNull()', 'Sprawdzić getInt() < 0'], 'Pytaj od razu, bo wasNull() mówi o ostatnio odczytanej kolumnie.'),
    7: Q('B', 'Jak odczytać liczbę, która może być pusta, bez wasNull()?', ['getInt("wiek")', 'getObject("wiek", Integer.class)', 'getString("wiek").length()', 'getInt("wiek", null)'], 'Dostaniesz Integer albo null, bez udawanego zera.'),
    8: Q('A', 'Co w Javie dobrze oddaje „może nie być wartości”?', ['Optional', 'Pusty wyjątek', 'Tablica zer', 'Wartość -1 opisana w komentarzu'], 'Optional.ofNullable(…) zmusza do odpowiedzi: co, gdy brak?'),
    9: Q('A', 'cena - rabat, a rabat jest NULL. Jaki wynik?', ['NULL', 'cena', '0', 'Błąd zapytania'], 'Od ceny odejmujesz „nie wiadomo ile”. Napisz COALESCE(rabat, 0).'),
    10: Q('D', 'Czym COUNT(*) różni się od COUNT(telefon)?', ['Niczym', 'Pierwsze jest błędem', 'Drugie liczy puste', 'Drugie pomija wiersze bez telefonu'], 'Różnica obu liczb to liczba wierszy bez telefonu.'),
    11: S('C', 'Kto nie ma rabatu 10? Co zwróci zapytanie?', ['Olek, Ewa', 'Ala', 'Ewa', 'Nic'], 'Dla Olka odpowiedź brzmi „nie wiadomo”, więc wiersz odpada.', 'SELECT imie FROM osoby WHERE rabat <> 10', [os]),
    12: S('A', 'Co zwróci zapytanie?', ['3 2', '3 3', '2 2', '2 3'], 'Są trzy wiersze, ale tylko dwa rabaty. Pusty rabat Olka liczy jedynie gwiazdka.', 'SELECT COUNT(*), COUNT(rabat) FROM osoby', [os]),
    13: S('B', 'Co zwróci zapytanie?', ['10', '15', '30', 'NULL'], 'AVG liczy (10 + 20) / 2. Pusty rabat nie jest zerem.', 'SELECT CAST(AVG(rabat) AS INT) FROM osoby', [os]),
    14: S('B', 'Co zwróci zapytanie?', ['Ala, Ewa', 'Nic', 'Olek', 'Błąd'], 'To najczęstsza pomyłka. Poprawnie: rabat IS NULL.', 'SELECT imie FROM osoby WHERE rabat = NULL', [os]),
    15: S('B', 'Co zwróci zapytanie?', ['10, NULL, 20', '10, 0, 20', '10, 20', '10, 10, 20'], 'COALESCE podstawia zero tylko tam, gdzie wartości brakuje.', 'SELECT COALESCE(rabat, 0) FROM osoby', [os]),
    16: S('D', 'Kto nie ma zamówień? Co zwróci zapytanie?', ['Olek, Ewa', 'Ala', 'Ala, Olek, Ewa', 'Nic'], 'Na liście jest NULL, więc o nikim nie można powiedzieć „na pewno go tam nie ma”.', 'SELECT imie FROM klienci\nWHERE id NOT IN (SELECT klient_id FROM zamowienia)', [kl, zam]),
    17: S('D', 'Co zwróci zapytanie?', ['Nic', 'Ala', 'Ala, Olek, Ewa', 'Olek, Ewa'], 'NOT EXISTS pyta tylko, czy jest pasujący wiersz. Pusty klient_id mu nie przeszkadza.', 'SELECT imie FROM klienci k\nWHERE NOT EXISTS (\n    SELECT 1 FROM zamowienia z\n    WHERE z.klient_id = k.id)\nORDER BY id', [kl, zam]),
    18: S('C', 'Co zwróci zapytanie?', ['0 0', 'Nic', 'NULL 0', '0 NULL'], 'Suma z zera wierszy to NULL, a ich liczba to 0. Użyj COALESCE(SUM(…), 0).', 'SELECT SUM(numer), COUNT(numer)\nFROM zamowienia\nWHERE klient_id = 99', [zam]),
    19: S('B', 'Co zwróci zapytanie?', ['true', 'NULL', 'false', 'Błąd'], 'Dwie nieznane wartości: mogą być równe albo nie.', 'SELECT NULL = NULL'),
    20: S('B', 'Co zwróci zapytanie?', ['NULL', 'true', 'false', 'Błąd'], 'Jedno „tak” wystarcza przy OR, więc druga strona nie ma znaczenia.', 'SELECT TRUE OR NULL'),
    21: S('C', 'Co zwróci zapytanie?', ['NULL', 'true', 'false', 'Błąd'], 'Jedno „nie” wystarcza przy AND. Za to TRUE AND NULL daje NULL.', 'SELECT FALSE AND NULL'),
    22: S('D', 'Co zwróci zapytanie?', ['5', '0', '5NULL', 'NULL'], 'Liczba plus „nie wiadomo ile” to dalej „nie wiadomo ile”.', 'SELECT 5 + NULL'),
    23: S('A', 'Co zwróci zapytanie?', ['80 NULL', '80 0', 'Błąd', '80'], 'NULLIF zmienił zero w NULL, więc zamiast błędu dzielenia jest brak wyniku.', 'SELECT koszt / NULLIF(sztuk, 0) AS a,\n       (koszt - 400) / NULLIF(sztuk - 5, 0) AS b\nFROM dostawy', [tab('dostawy', 'koszt INT, sztuk INT', [[400, 5]])]),
    24: S('A', 'Co zwróci zapytanie?', ['7, NULL', '7, 7', 'NULL, NULL', 'NULL, 7'], 'DEFAULT działa, gdy nic nie podasz. NULL wpisany wprost jest Twoją decyzją.', 'CREATE TABLE ust (id INT, dni INT DEFAULT 7);\nINSERT INTO ust (id) VALUES (1);\nINSERT INTO ust VALUES (2, NULL);\nSELECT dni FROM ust ORDER BY id'),
    25: S('D', 'Ile wierszy będzie w tabeli?', ['0', '1', 'Błąd przy drugim', '2'], 'Dwa NULL-e nie są sobie równe, więc UNIQUE ich nie zatrzymuje. SQL Server przyjąłby jeden.', 'CREATE TABLE konta (email VARCHAR(40) UNIQUE);\nINSERT INTO konta VALUES (NULL);\nINSERT INTO konta VALUES (NULL);\nSELECT COUNT(*) FROM konta'),
    26: S('D', 'Co zwróci zapytanie?', ['Nic', '0', 'Błąd reguły', '1'], 'CHECK odrzuca tylko „nie”. Dla NULL odpowiedź to „nie wiadomo”, więc wiersz wszedł.', 'CREATE TABLE osoby2 (wiek INT CHECK (wiek > 0));\nINSERT INTO osoby2 VALUES (NULL);\nSELECT COUNT(*) FROM osoby2'),
    27: B('D', 'Co się stanie?', ['Zapisze pusty tekst', 'Zapisze zero', 'Pominie wiersz bez słowa', 'Błąd, imię jest wymagane'], 'Pominięta kolumna bez DEFAULT dostaje NULL, a tego NOT NULL nie przepuści.', 'CREATE TABLE goscie (id INT, imie VARCHAR(20) NOT NULL);\nINSERT INTO goscie (id) VALUES (1)'),
    28: S('B', 'Co zwróci zapytanie?', ['true', 'false', 'NULL', 'Błąd'], 'Pusty tekst to wartość o długości 0. Wyjątkiem jest Oracle, który zamienia go w NULL.', "SELECT '' IS NULL"),
    29: S('C', 'Co zwróci zapytanie?', ['Ala NULL Nowak', 'Ala Nowak', 'NULL', 'Błąd'], 'Znak || z NULL daje NULL. CONCAT i CONCAT_WS pomijają puste części.', "SELECT 'Ala' || ' ' || NULL || ' Nowak'"),
    30: S('B', 'Ile grup zwróci zapytanie?', ['1', '2', '3', '4'], 'GROUP BY zbiera wszystkie puste razem: grupa „buty” i grupa pustych.', 'SELECT COUNT(*) FROM (\n    SELECT kategoria FROM produkty GROUP BY kategoria\n) x', [tab('produkty', 'nazwa VARCHAR(20), kategoria VARCHAR(20)', [['kalosze', 'buty'], ['szal', null], ['kubek', null], ['kapcie', 'buty']])]),
    31: S('A', 'Co zwróci zapytanie?', ['Olek, Ewa', 'Ewa', 'Ala', 'Nic'], 'IS DISTINCT FROM traktuje NULL jak zwykłą, inną wartość.', 'SELECT imie FROM osoby\nWHERE rabat IS DISTINCT FROM 10', [os]),
    32: S('D', 'Co zwróci zapytanie?', ['Olek, Ala, Ewa', 'Ewa, Ala, Olek', 'Ala, Olek, Ewa', 'Ala, Ewa, Olek'], 'NULLS LAST ustawia puste na końcu. Bez tego H2 i PostgreSQL robią to odwrotnie.', 'SELECT imie FROM osoby\nORDER BY rabat NULLS LAST', [os]),
    33: Q('D', 'W PostgreSQL ORDER BY termin DESC. Gdzie będą zadania bez terminu?', ['Na końcu', 'Znikną', 'W losowym miejscu', 'Na początku'], 'PostgreSQL traktuje NULL jak największą wartość. Dopisz NULLS LAST.'),
    34: Q('C', 'W bazie są wartości „”, „-”, „brak” i NULL. Jaki jest problem?', ['Żaden', 'Za dużo miejsca', 'Cztery rodzaje tego samego braku', 'Baza nie przechowuje znaku minus'], 'IS NULL znajdzie tylko jeden z nich. Przy zapisie zamień wszystkie na NULL.'),
    35: Q('C', 'Średnia wieku klientów wyszła 12 lat. Pierwsze podejrzenie?', ['Zły typ', 'Zły JOIN', 'Braki zapisane jako 0', 'Klienci to głównie uczniowie'], 'AVG pomija NULL, ale zero już liczy jak prawdziwy wiek.'),
    36: Q('D', 'Data końca umowy bezterminowej. Co wpisać?', ['9999-12-31', '1900-01-01', 'Dzisiaj', 'NULL, opisany jako „bez końca”'], 'Sztuczna data zepsuje raport „umowy kończące się w ciągu 100 lat” i średnią długość.'),
    37: Q('B', 'Czy oplacono (data) powinno być NOT NULL?', ['Tak', 'Nie, bo przed płatnością jej nie ma', 'Tak, z dzisiejszą datą', 'Tak, z datą złożenia zamówienia'], 'Tu NULL ma jasne znaczenie: jeszcze nie opłacono.'),
    38: Q('D', 'Liczba sztuk w magazynie. Jak zdefiniujesz kolumnę?', ['INT', 'INT DEFAULT NULL', 'VARCHAR', 'INT NOT NULL DEFAULT 0'], 'Nowy produkt naprawdę ma zero sztuk. Nie ma tu nic nieznanego.'),
    39: Q('D', 'Integer age = null; int a = age; Co się stanie?', ['a = 0', 'a = -1', 'Kod się nie skompiluje', 'NullPointerException'], 'Java próbuje rozpakować pusty obiekt. Baza nie ma z tym nic wspólnego.'),
    40: Q('A', 'Jak zapisać brak wieku przez PreparedStatement?', ['setObject(2, null) lub setNull(2, Types.INTEGER)', 'setInt(2, 0)', 'setString(2, "NULL")', 'setInt(2, null) bez żadnego rzutowania'], 'Tekst "NULL" to cztery litery, a nie brak.'),
    41: Q('D', 'Encja ma pole int wiek, a w kolumnie jest NULL. Co zrobi Hibernate?', ['Wpisze 0', 'Wpisze -1', 'Pominie wiersz', 'Rzuci wyjątek przy wczytaniu'], 'Pole, które może być puste, musi być typu Integer.'),
    42: Q('D', 'WHERE miasto = ? i ustawiasz parametr na null. Kogo znajdzie?', ['Osoby bez miasta', 'Wszystkich', 'Pierwszą osobę', 'Nikogo'], 'Powstaje porównanie z NULL. Dla braku potrzebne jest osobne IS NULL.'),
    43: Q('A', 'Filtr jest opcjonalny. Który warunek zadziała?', ['(? IS NULL OR miasto = ?)', 'miasto = ? OR NULL', 'miasto = COALESCE(miasto)', 'miasto <> NULL AND miasto = ?'], 'PostgreSQL może poprosić o CAST, bo sam ? nie mówi, jaki ma typ.'),
    44: Q('C', 'WHERE miasto = COALESCE(?, miasto) jako filtr opcjonalny. Kogo gubi przy null?', ['Nikogo', 'Wszystkich', 'Osoby bez miasta', 'Osoby z najdłuższą nazwą miasta'], 'Dla nich wychodzi NULL = NULL, czyli „nie wiadomo”.'),
    45: Q('A', 'Dodajesz NOT NULL do kolumny z pustymi wierszami. Co zrobi baza?', ['Odmówi', 'Wpisze zera', 'Usunie te wiersze', 'Zacznie sprawdzać od jutra'], 'Najpierw znajdź puste, zdecyduj, co w nie wpisać, i dopiero załóż regułę.'),
    46: Q('D', 'Nowa kolumna NOT NULL w tabeli z danymi. Czego potrzebujesz?', ['Restartu', 'Nowej tabeli', 'Usunięcia danych', 'DEFAULT albo uzupełnienia wierszy'], 'Stare wiersze muszą od razu mieć jakąś wartość.'),
    47: Q('B', 'Czemu nie wpisać 0 zamiast NULL „dla świętego spokoju”?', ['0 zajmuje więcej', 'Nie odróżnisz „brak danych” od prawdziwego zera', 'Baza nie sortuje zer', 'Zera nie można zapisać w kolumnie INT'], 'Temperatura 0 stopni i brak pomiaru to dwie różne wiadomości.'),
    48: Q('B', 'Trójka: „nie zapytano”, „nie ma”, „odmówiono”. Czy sam NULL wystarczy?', ['Tak', 'Nie, trzeba dodać kolumnę z powodem', 'Tak, z trzema rodzajami NULL', 'Tak, jeśli zapiszesz go trzy razy'], 'NULL jest jeden i nie mówi, dlaczego wartości brakuje.'),
    49: Q('A', 'LEFT JOIN zwrócił NULL w kolumnie d.nazwa. Co to może znaczyć?', ['Brak działu albo dział bez nazwy', 'Tylko błąd', 'Dział usunięto przed chwilą', 'Nazwa działu jest zbyt długa'], 'Sprawdzaj d.id IS NULL. Klucz główny nigdy nie jest pusty.'),
    50: Q('D', 'Po LEFT JOIN piszesz WHERE d.miasto = \'Radom\'. Co z osobami bez działu?', ['Zostaną', 'Zostaną z zerem', 'Pojawią się dwa razy', 'Znikną'], 'Ich d.miasto to NULL, więc warunek nie jest „tak”. Przenieś go do ON.'),
    51: Q('A', 'Klucz obcy klient_id jest NULL. Co na to baza?', ['Przyjmie, to znaczy „bez klienta”', 'Odrzuci', 'Utworzy klienta', 'Przypisze zamówienie do klienta numer 0'], 'Jeśli zamówienie zawsze ma klienta, dodaj NOT NULL.'),
    52: Q('D', 'Czy klucz główny może być NULL?', ['Tak', 'Tak, raz', 'Tak, w PostgreSQL', 'Nie'], 'PRIMARY KEY to NOT NULL i UNIQUE w jednym.'),
    53: Q('C', 'MAX(termin), a połowa terminów jest pusta. Wynik?', ['NULL', 'Dzisiaj', 'Najpóźniejszy ze znanych', 'Błąd z powodu pustych wartości'], 'Funkcje zbiorcze pomijają NULL. Dopiero gdy nie ma żadnej wartości, dają NULL.'),
    54: Q('B', 'SUM(cena * sztuk), a w jednym wierszu cena jest NULL. Co z sumą?', ['Cała jest NULL', 'Ten wiersz zostanie pominięty', 'Błąd', 'Cena zostanie policzona jako jeden'], 'Suma wygląda dobrze, ale jest za mała. Cicho gubi pozycję.'),
    55: Q('B', 'Jak sprawdzić, ile wierszy pominęła średnia?', ['Nie da się', 'COUNT(*) - COUNT(ocena)', 'COUNT(NULL)', 'AVG(ocena) - COUNT(*)'], 'Obok średniej warto pokazać „z ilu ocen”.'),
    56: Q('C', 'Co zwróci COUNT(NULL)?', ['NULL', '1', '0', 'Błąd składni zapytania'], 'COUNT(wyrażenie) liczy niepuste wyniki, a tu nie ma żadnego.'),
    57: Q('A', 'CASE WHEN rabat > 0 THEN \'ma\' ELSE \'nie ma\' END. Co dostanie osoba z NULL?', ["'nie ma'", 'NULL', "'ma'", 'Błąd, bo brakuje osobnego warunku'], 'Warunek nie jest „tak”, więc działa ELSE. Dopisz WHEN rabat IS NULL, jeśli to ważne.'),
    58: Q('A', 'CASE bez ELSE i żaden warunek nie pasuje. Wynik?', ['NULL', 'Pusty tekst', '0', 'Wartość z pierwszego warunku'], 'Dlatego warto pisać ELSE, choćby z napisem „inne”.'),
    59: Q('A', 'Co zwróci COALESCE(telefon, email, \'brak\')?', ['Pierwszą niepustą z trzech', 'Wszystkie sklejone', 'Ostatnią', 'Zawsze telefon, nawet gdy jest pusty'], 'Kolejność ustala, co jest ważniejsze: e-mail pojawi się tylko bez telefonu.'),
    60: Q('C', 'COALESCE(telefon, email), a telefon to pusty tekst. Co wyjdzie?', ['E-mail', 'NULL', 'Pusty tekst', 'Telefon i e-mail po przecinku'], 'Pusty tekst nie jest NULL. Pomoże COALESCE(NULLIF(telefon, \'\'), email).'),
    61: Q('B', 'Jak uniknąć dzielenia przez zero w SQL?', ['TRY', 'x / NULLIF(y, 0)', 'x / COALESCE(y, 0)', 'Zaokrąglić y w górę do jedynki'], 'COALESCE działa odwrotnie i zmieniłby brak właśnie w zero.'),
    62: Q('C', 'Kolumna NULL w JSON odpowiedzi API. Jak zwykle wygląda?', ['"telefon": "NULL"', '"telefon": 0', '"telefon": null', '"telefon": undefined'], 'Jackson może też pominąć pole. Ustal jedną wersję z frontendem.'),
    63: Q('D', 'W PATCH przyszło „telefon”: null. Co klient chce zrobić?', ['Nic', 'Zostawić stary', 'Wpisać tekst null', 'Wyczyścić telefon'], 'Brak pola znaczy „nie ruszaj”. Zwykły rekord Javy nie odróżni tych dwóch.'),
    64: Q('A', 'SET telefon = COALESCE(?, telefon). Czego tak nie zrobisz?', ['Nie wyczyścisz telefonu', 'Nie zmienisz go', 'Nie zostawisz starego', 'Nie zapiszesz nowego numeru'], 'Null oznacza tu „bez zmian”, więc brakuje sposobu na usunięcie.'),
    65: Q('B', 'rabat > 5 OR rabat <= 5. Kogo pominie?', ['Nikogo', 'Osoby bez rabatu', 'Osoby z rabatem 5', 'Osoby z rabatem ujemnym'], 'Wygląda, jakby obejmowało wszystkich, a dla NULL oba warunki to „nie wiadomo”.'),
    66: Q('D', 'Wiersze „pasujące” i „niepasujące” nie dają razem całej tabeli. Czemu?', ['Błąd bazy', 'Ktoś usunął wiersze', 'Zły indeks', 'Część odpowiedzi to „nie wiadomo”'], 'Trzecia grupa to wiersze z NULL. Pobierz ją osobno.'),
    67: Q('A', 'NOT IN z podzapytaniem. Kiedy jest bezpieczne?', ['Gdy kolumna z podzapytania jest NOT NULL', 'Zawsze', 'Nigdy się nie wykona', 'Gdy podzapytanie zwraca najwyżej 10 wierszy'], 'NOT EXISTS działa dobrze w obu przypadkach, więc zapamiętaj je jako domyślne.'),
    68: Q('B', 'IN (1, 2, NULL) dla wartości 1. Jaka odpowiedź?', ['Nie wiadomo', 'Tak', 'Nie', 'Błąd z powodu NULL na liście'], 'Trafienie jest pewne, więc NULL nie przeszkadza. Kłopot robi dopiero NOT IN.'),
    69: Q('B', 'Testy przeszły, a na produkcji NOT IN zwraca pustkę. Czego zabrakło w testach?', ['Większej tabeli', 'Wiersza z NULL', 'Indeksu', 'Wolniejszego połączenia z bazą'], 'Dodawaj do danych testowych jeden wiersz „z brakami”.'),
    70: Q('A', 'COUNT(DISTINCT miasto) dla Radom, NULL, Radom, NULL?', ['1', '2', '3', '4'], 'Powtórki znikają, a puste nie są liczone.'),
    71: Q('B', 'SELECT DISTINCT miasto dla Radom, NULL, Radom, NULL. Ile wierszy?', ['1', '2', '4', '0'], 'Tu puste tworzą jeden wspólny wiersz. DISTINCT traktuje je jak takie same.'),
    72: Q('C', 'UNIQUE (osoba_id, koniec), koniec bywa NULL. Czy zatrzyma dwie otwarte umowy osoby?', ['Tak', 'Tak, w każdej bazie', 'Nie, w PostgreSQL przejdą obie', 'Tak, bo osoba_id jest takie samo'], 'Pomoże częściowy indeks: UNIQUE (osoba_id) WHERE koniec IS NULL.'),
    73: Q('C', 'NULL w Excelu po eksporcie. Co często się dzieje?', ['Nic', 'Powstaje zero', 'Pusta komórka lub napis NULL, zależnie od programu', 'Plik nie daje się otworzyć'], 'Przy powrotnym imporcie „NULL” bywa wczytane jako zwykły tekst.'),
    74: Q('B', 'Klient o nazwisku Null nie może się zapisać. Co jest źle?', ['Nazwisko', 'Program porównuje tekst "null" z brakiem', 'Baza', 'Za krótka kolumna na nazwisko'], 'Takie osoby naprawdę istnieją. Tekst i brak to różne rzeczy.'),
    75: Q('C', 'Tabela ma 30 kolumn i wszystkie dopuszczają NULL. Co to mówi?', ['Dobry projekt', 'Szybka baza', 'Nikt nie ustalił, co jest wymagane', 'Tabela jest gotowa na przyszłość'], 'Każde zapytanie musi się wtedy bronić przed brakiem w każdej kolumnie.'),
    76: Q('D', 'Od czego zacząć przy nowej kolumnie?', ['Od NULL', 'Od VARCHAR', 'Od -1', 'Od NOT NULL, zdejmowanego z powodem'], 'Łatwiej później pozwolić na brak, niż posprzątać tysiące pustych wierszy.'),
    77: Q('C', 'Boolean, który może być NULL. Ile ma stanów?', ['Jeden', 'Dwa', 'Trzy', 'Cztery, bo pusty liczy się podwójnie'], 'Zgoda na newsletter: tak, nie, nie zapytano. Czasem tego chcesz, a czasem to przeoczenie.'),
    78: Q('B', 'WHERE aktywny = FALSE. Kogo pominie?', ['Aktywnych', 'Także tych z NULL', 'Nikogo', 'Osoby bez imienia i nazwiska'], 'Albo NOT NULL DEFAULT TRUE, albo dopisany warunek na NULL.'),
    79: Q('C', 'GREATEST(1, NULL, 3) w H2 i w PostgreSQL. Co wiadomo?', ['Oba dają 3', 'Oba dają NULL', 'H2 da NULL, a PostgreSQL 3', 'Oba zgłoszą błąd niezgodności'], 'Bazy różnią się w drobiazgach z NULL. Sprawdzaj na tej, której używasz.'),
    80: Q('C', 'Indeks na kolumnie, w której 95% wierszy to NULL. Co warto znać?', ['Nic', 'Indeks wtedy nie działa', 'Indeks częściowy WHERE x IS NOT NULL', 'Trzeba najpierw usunąć puste wiersze'], 'W PostgreSQL taki indeks jest mały i obejmuje tylko to, czego szukasz.'),
    81: Q('C', 'Program loguje „Witaj, null!”. Skąd to się wzięło?', ['Z CSS', 'Z sesji', 'Z doklejenia pustej zmiennej do tekstu w Javie', 'Z imienia zapisanego małymi literami'], 'Java zamienia null na słowo „null”, a SQL przy || dałby cały wynik NULL.'),
    82: Q('B', 'Czy NULL zajmuje dużo miejsca w PostgreSQL?', ['Tak, jak pełna wartość', 'Nie, zwykle jeden bit', 'Tak, 4 KB', 'Zależy od długości nazwy kolumny'], 'Miejsce nie jest powodem, żeby wpisywać zera.'),
    83: Q('A', 'Sumujesz w Javie Integer z bazy. Jak bezpiecznie?', ['Pominąć null albo zamienić świadomie', 'sum += value bez sprawdzania', 'Złapać NullPointerException', 'Zamienić wszystkie na String'], 'Najprościej policzyć w bazie: COALESCE(SUM(x), 0).'),
    84: Q('A', 'Funkcja zwraca listę zamówień klienta, który nie ma żadnych. Co zwrócić?', ['Pustą listę', 'null', 'Wyjątek', 'Listę z jednym pustym zamówieniem'], 'Pętla po pustej liście po prostu się nie wykona. Null trzeba by sprawdzać wszędzie.'),
    85: Q('A', 'Jak sprawdzić, czy w całej tabeli jest choć jeden brak?', ['EXISTS (SELECT 1 … WHERE x IS NULL)', 'SUM(x) = NULL', 'MAX(x) IS NULL', 'COUNT(*) = COUNT(*)'], 'MAX jest puste dopiero wtedy, gdy puste są wszystkie wiersze.'),
    86: Q('B', 'BETWEEN 1 AND 10 dla NULL?', ['Tak', 'Nie wiadomo', 'Nie', 'Błąd, bo NULL nie jest liczbą'], 'BETWEEN to dwa porównania, a każde z NULL nic nie wie.'),
    87: Q('C', 'LIKE \'%\' na kolumnie. Czego nie znajdzie?', ['Pustych tekstów', 'Długich tekstów', 'Wierszy z NULL', 'Tekstów z polskimi literami'], 'Znajdzie każdy tekst, także pusty, ale NULL nie jest tekstem.'),
    88: Q('A', 'Dwie kolumny: telefon i powod_braku. Co powinien sprawdzać CHECK?', ['Że dokładnie jedna jest wypełniona', 'Że obie są pełne', 'Że obie są puste', 'Że powód jest krótszy niż telefon'], '(telefon IS NULL) <> (powod_braku IS NULL).'),
    89: Q('D', 'Ocena 1–5 i brak oceny. Jak zapisać brak?', ['0', '3, bo to środek', '-1', 'NULL'], 'Każda liczba weszłaby do średniej, a NULL funkcja AVG pominie.'),
    90: Q('C', 'Średnia ocen 5.0 z jednej opinii. Co pokazać obok?', ['Nic', 'Liczbę produktów', 'Liczbę ocen', 'Średnią policzoną z zerami'], 'COUNT(ocena) mówi, ile ta średnia jest warta.'),
    91: Q('A', 'Rekrutacja: „czym NULL różni się od pustego tekstu?”', ['NULL to brak wartości, a „” to wartość o długości 0', 'Niczym', 'Pusty tekst jest szybszy', 'NULL to pusty tekst w dużych bazach'], 'Dodaj Oracle: tam pusty tekst staje się NULL.'),
    92: Q('C', 'Rekrutacja: „czemu NOT IN bywa groźne?”', ['Jest wolne', 'Nie działa z liczbami', 'Jeden NULL na liście daje pusty wynik', 'Usuwa wiersze spoza listy'], 'Porównanie z NULL to „nie wiadomo”. Pokaż od razu poprawkę: NOT EXISTS.'),
    93: Q('A', 'Rekrutacja: „jak odczytasz pustą liczbę w JDBC?”', ['getObject(…, Integer.class) albo wasNull()', 'getInt() i już', 'getString() i parseInt()', 'getInt() w bloku try z pustym catch'], 'getInt() zwróci 0 bez ostrzeżenia, a parseInt(null) rzuci wyjątek.'),
    94: Q('D', 'Które zdanie jest fałszywe?', ['COUNT(*) liczy wiersze z NULL', 'AVG pomija NULL', 'IS NULL zwraca tak albo nie', 'NULL = NULL daje prawdę'], 'Porównanie dwóch braków daje „nie wiadomo”, dlatego istnieje osobne IS NULL.'),
    95: Q('D', 'Które zapytanie znajdzie osoby bez rabatu lub z rabatem 0?', ['rabat = 0', 'rabat = NULL OR rabat = 0', 'rabat IS NULL', 'COALESCE(rabat, 0) = 0'], 'Działa też: rabat IS NULL OR rabat = 0. Ten zapis łatwiej użyje indeksu.'),
    96: Q('A', '„W raporcie brakuje 12 klientów”. Co sprawdzisz?', ['Czy mają NULL w kolumnie z warunku', 'Czy mają długie imiona', 'Czy działa drukarka', 'Czy raport ma właściwy tytuł'], 'Policz osobno WHERE x IS NULL. Jeśli wyjdzie 12, zagadka rozwiązana.'),
    97: Q('B', '„Wszyscy nowi klienci mają 0 lat”. Co sprawdzisz?', ['Zegar', 'getInt() albo pole typu int', 'Sortowanie', 'Datę założenia pierwszego konta'], 'W bazie jest NULL, a zero powstaje po drodze.'),
    98: Q('A', 'Wybierz najlepszą definicję kolumn klienta.', ['imie NOT NULL, telefon może być pusty', 'Wszystko NOT NULL', 'Wszystko może być puste', "telefon NOT NULL DEFAULT 'brak'"], 'Wymuszony telefon skończy się numerami 000000000.'),
    99: Q('C', 'Ktoś chce zabronić NULL w całej bazie. Co odpowiesz?', ['Świetnie', 'NULL-e są szybsze', 'Czasem wartości naprawdę nie ma', 'Bazy danych wymagają pustych pól'], 'Bez NULL pojawią się -1, „brak” i 1900-01-01.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['NULL to zero', 'NULL to błąd', 'NULL to „nie wiadomo”: szukaj przez IS NULL, zastępuj przez COALESCE', 'NULL najlepiej porównywać znakiem równości'], 'Przy każdym <> i NOT IN pomyśl o wierszach z brakami.'),
  },
  grafiki: [
    { plik: 'q-notin', pytania: [16, 67, 92], svg: ['tabele', { title: 'id NOT IN (1, NULL): czy na pewno nie ma na liście?',
      alt: 'Ala ma 1, jest na liście, odpowiedź nie. Olek 2 różni się od 1, ale czy od NULL, nie wiadomo. Tak samo Ewa. Nikt nie dostaje tak.',
      tables: [{ name: 'klienci', cols: ['imie', 'id', 'inne niż 1?', 'inne niż NULL?', 'razem'], rows: [['Ala', 1, 'nie', 'nie wiadomo', 'nie'], ['Olek', 2, 'tak', 'nie wiadomo', 'nie wiadomo'], ['Ewa', 3, 'tak', 'nie wiadomo', 'nie wiadomo']], cell: { '0,4': 'no', '1,4': 'brak', '2,4': 'brak' } }], note: 'Nikt nie ma „tak”, więc wynik jest pusty. NOT EXISTS działa dobrze.' }] },
    { plik: 'q-avg', pytania: [13, 35, 89], svg: ['tabele', { title: 'Średnia: brak to nie zero',
      alt: 'Rabaty 10, NULL, 20. AVG liczy 30 podzielone przez 2, czyli 15. Gdy brak zapiszesz jako zero, wychodzi 30 podzielone przez 3, czyli 10.',
      tables: [{ name: 'brak jako NULL', cols: ['imie', 'rabat'], rows: [['Ala', 10], ['Olek', 'NULL'], ['Ewa', 20], ['AVG', '30 / 2 = 15']], mark: { 1: 'brak', 3: 'ok' }, tone: 'ok' }, { name: 'brak jako 0', cols: ['imie', 'rabat'], rows: [['Ala', 10], ['Olek', 0], ['Ewa', 20], ['AVG', '30 / 3 = 10']], mark: { 1: 'no', 3: 'no' }, tone: 'no' }], arrow: 'a tu?', note: 'Olek nie dostał rabatu 0. Po prostu nic o nim nie wiemy.' }] },
    { plik: 'q-logika', pytania: [20, 21, 86], svg: ['warstwy', { title: 'Kiedy brak nie przeszkadza?',
      alt: 'TRUE OR NULL to tak. FALSE AND NULL to nie. TRUE AND NULL i FALSE OR NULL oraz NOT NULL to nie wiadomo.',
      rows: [{ name: 'TRUE OR NULL', desc: 'jedno „tak” już wystarcza', tag: 'tak', tone: 'ok' }, { name: 'FALSE AND NULL', desc: 'jedno „nie” już wystarcza', tag: 'nie', tone: 'no' }, { name: 'TRUE AND NULL', desc: 'zależy od nieznanej strony', tag: 'nie wiadomo', tone: 'brak' }, { name: 'FALSE OR NULL', desc: 'zależy od nieznanej strony', tag: 'nie wiadomo', tone: 'brak' }, { name: 'NOT NULL (logika)', desc: 'odwrotność nieznanego', tag: 'nie wiadomo', tone: 'brak' }], note: 'WHERE bierze tylko „tak”. CHECK odrzuca tylko „nie”.' }] },
    { plik: 'q-getint', pytania: [5, 6, 97], svg: ['warstwy', { title: 'W bazie jest NULL. Skąd się bierze „0 lat”?',
      alt: 'W bazie jest NULL. getInt zwraca 0, bo int nie może być pusty, i na stronie widać 0 lat. getObject zwraca null i można napisać nie podano.',
      rows: [{ name: 'getInt()', desc: 'int nie umie być pusty, więc na stronie „0 lat”', tag: '0', tone: 'no' }, { name: 'potem wasNull()', desc: 'mówi, że to zero jest udawane', tag: 'true', tone: 'host' }, { name: 'getObject()', desc: 'na stronie napiszesz „nie podano”', tag: 'null', tone: 'ok' }], note: 'wasNull() dotyczy ostatnio odczytanej kolumny, więc pytaj od razu.' }] },
    { plik: 'q-check', pytania: [26, 27], svg: ['tabele', { title: 'Co zatrzyma brak wieku?',
      alt: 'CHECK większe od zera: 30 przechodzi, minus 5 odrzucone, NULL przechodzi. NOT NULL razem z CHECK: NULL jest odrzucone.',
      tables: [{ name: 'trzy próby zapisu', cols: ['wiek', 'CHECK (wiek > 0)', 'NOT NULL + CHECK'], rows: [['30', 'wchodzi', 'wchodzi'], ['-5', 'odrzucone', 'odrzucone'], ['NULL', 'wchodzi', 'odrzucone']], cell: { '2,1': 'host', '2,2': 'ok' } }], note: 'CHECK odrzuca tylko pewne „nie”.' }] },
  ],
};
