// 08/04 typy danych: liczby, pieniadze, teksty, daty, strefy, uuid, json, enum, zamiana typow
const { P, A, tab, S, B, Q } = require('./_08_wspolne.cjs');
const txt = tab('buty', 'nazwa VARCHAR(20), rozmiar VARCHAR(5)', [['kalosze', '9'], ['kapcie', '10'], ['sandaly', '41']]);
const wiz = tab('wizyty', 'id INT, kiedy TIMESTAMP', [[1, '2026-05-01 09:00:00'], [2, '2026-05-31 00:00:00'], [3, '2026-05-31 14:00:00']]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Do pola „cena” ktoś wpisał „drogo”, a do pola „data” 30 lutego. Typ kolumny zatrzymuje takie bzdury na wejściu. Nauczysz się wybierać typy na pieniądze, daty, teksty i numery, a także omijać kilka cichych pułapek.' },
    { naglowek: 'Typy danych w SQL — przegląd', nowyNaglowek: 'Typ mówi, co wolno wpisać', tekst: 'Typ kolumny ustala trzy rzeczy: jakie wartości przejdą, jak się sortują i co można z nimi liczyć. Liczba 9 jest mniejsza niż 10, ale tekst „9” stoi po „10”. To samo na ekranie, a inny typ i inny wynik.' },
    { naglowek: 'Typy SQL jak formularze z ograniczonymi polami', nowyNaglowek: 'Pudełka na różne rzeczy', tekst: 'W warsztacie śruby leżą w pudełku na śruby, a farba w puszce. Gdyby wszystko trafiło do jednego worka, nic by nie zginęło, ale szukanie trwałoby wieczność. Kolumna tekstowa „na wszystko” to taki worek.' },
    { naglowek: 'Mapowanie SQL → Java', nowyNaglowek: 'Typ w bazie i w Javie', tekst: 'Każdy typ kolumny ma swojego odpowiednika w Javie:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Co do czego?',
      alt: 'INT i BIGINT to int i long, DECIMAL to BigDecimal, VARCHAR to String, BOOLEAN to boolean, DATE to LocalDate, TIMESTAMP WITH TIME ZONE to OffsetDateTime.',
      rows: [{ name: 'INT, BIGINT', desc: 'sztuki, numery, liczniki', tag: 'int, long', tone: 'net' }, { name: 'DECIMAL(10,2)', desc: 'pieniądze, wagi, dokładne wartości', tag: 'BigDecimal', tone: 'ok' }, { name: 'VARCHAR, TEXT', desc: 'imiona, opisy, kody pocztowe, telefony', tag: 'String', tone: 'vio' }, { name: 'BOOLEAN', desc: 'tak albo nie', tag: 'boolean', tone: 'net' }, { name: 'DATE', desc: 'urodziny, termin', tag: 'LocalDate', tone: 'host' }, { name: 'TIMESTAMP + strefa', desc: 'kiedy coś się stało', tag: 'OffsetDateTime', tone: 'host' }], note: 'Telefon to tekst: nie dodajesz telefonów, a zero na początku jest ważne.' }] } },
    { naglowek: 'Tabela z różnymi typami danych', nowyNaglowek: 'Praktyka: tabela z typami', tekst: 'Przy każdej kolumnie zadaj pytanie: co tu nigdy nie powinno się znaleźć?', kod: `CREATE TABLE produkty (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kod         CHAR(13) NOT NULL UNIQUE,               -- kod kreskowy, zawsze 13 znaków
    nazwa       VARCHAR(100) NOT NULL,
    opis        TEXT,                                   -- długi, może go nie być
    cena        DECIMAL(10,2) NOT NULL,                 -- do 99 999 999.99
    sztuk       INT NOT NULL DEFAULT 0,
    widoczny    BOOLEAN NOT NULL DEFAULT TRUE,
    premiera    DATE,                                   -- sam dzień
    utworzono   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);` },
    { naglowek: 'Wstawianie i odczyt różnych typów przez PreparedStatement', nowyNaglowek: 'Praktyka: zapis i odczyt w Javie', tekst: 'Daty przekazuj jako obiekty, a nie jako sklejony tekst:', kod: `try (PreparedStatement insert = connection.prepareStatement(
        "INSERT INTO produkty (kod, nazwa, cena, premiera) VALUES (?, ?, ?, ?)")) {
    insert.setString(1, "5901234123457");
    insert.setString(2, "kalosze");
    insert.setBigDecimal(3, new BigDecimal("79.90"));          // z tekstu, nie z double
    insert.setObject(4, LocalDate.of(2026, 5, 4));
    insert.executeUpdate();
}

BigDecimal price = rows.getBigDecimal("cena");
LocalDate day = rows.getObject("premiera", LocalDate.class);          // null, gdy pusto
OffsetDateTime created = rows.getObject("utworzono", OffsetDateTime.class);` },
    { naglowek: 'Jak wybrać właściwy typ SQL dla nowej kolumny', nowyNaglowek: 'Jaki typ wybrać?', tekst: 'Najpierw zapytaj, co będziesz z tą wartością robić:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Pytanie prowadzi do typu',
      alt: 'Czy to pieniądze: DECIMAL. Czy będę liczyć: INT lub BIGINT. Czy to dzień: DATE. Czy to chwila: TIMESTAMP ze strefą. Czy tak lub nie: BOOLEAN. W innym razie VARCHAR.',
      rows: [{ name: 'to pieniądze?', desc: 'dokładnie co do grosza', tag: 'DECIMAL', tone: 'ok' }, { name: 'będę to dodawać?', desc: 'sztuki, punkty, wejścia', tag: 'INT, BIGINT', tone: 'net' }, { name: 'to dzień?', desc: 'bez godziny', tag: 'DATE', tone: 'host' }, { name: 'to chwila?', desc: 'z godziną i strefą', tag: 'TIMESTAMP TZ', tone: 'host' }, { name: 'tak albo nie?', desc: 'dwie odpowiedzi', tag: 'BOOLEAN', tone: 'net' }, { name: 'coś innego', desc: 'nazwa, kod, telefon', tag: 'VARCHAR', tone: 'vio' }], note: 'Pierwsze „tak” kończy szukanie.' }] } },
    { naglowek: 'Najważniejsza zasada: pieniądze zawsze jako DECIMAL/BigDecimal', nowyNaglowek: 'Pieniądze: co do grosza', tekst: '`DOUBLE` zapisuje ułamki w systemie dwójkowym, a 0,1 nie ma w nim dokładnego zapisu. Podobnie jak 1/3 w zwykłym zapisie. `DECIMAL(10,2)` pamięta 10 cyfr, w tym 2 po przecinku. Alternatywa: grosze jako `BIGINT`. Obok kwoty zapisz walutę.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Kod pocztowy 05-600 zapisany jako liczba traci zero.\n- Spotkanie o 10:00 widoczne w Londynie jako 10:00, choć tam jest 9:00.\n- Raport za maj bez zamówień z 31 maja po południu.\n- Numer INT, który się skończył po dwóch miliardach zdarzeń.\n- JSON w PostgreSQL (`jsonb`) na ustawienia o różnej budowie.' },
    { naglowek: 'Pułapka: double/float dla pieniędzy', nowyNaglowek: 'Pułapki', tekst: '- `new BigDecimal(0.1)` kopiuje błąd z `double`. Pisz `new BigDecimal("0.1")`.\n- Liczby w `VARCHAR` sortują się jak słowa: 10, 41, 9.\n- `BETWEEN \'2026-05-01\' AND \'2026-05-31\'` gubi 31 maja po północy.\n- `7 / 2` to 3. Napisz `7 / 2.0`.\n- `VARCHAR(20)` na nazwisko: ktoś się nie zmieści.\n- `TIMESTAMP` bez strefy: nie wiadomo, czyja to godzina.\n- `CHAR(10)` dopełnia tekst spacjami.' },
    { naglowek: 'double dla kwoty pieniężnej', nowyNaglowek: 'Źle: byle się zapisało', tekst: 'Każda z tych kolumn kiedyś zaboli:', kod: `CREATE TABLE zamowienia (
    id        INT PRIMARY KEY,
    kwota     DOUBLE PRECISION,        -- 0.1 + 0.2 = 0.30000000000000004
    data      VARCHAR(20),             -- '4.05.26', '2026-05-04', 'wczoraj'
    telefon   BIGINT,                  -- zero z przodu przepadło
    oplacone  VARCHAR(5)               -- 'tak', 'TAK', 'T', '1'
);` },
    { naglowek: 'Naprawa: BigDecimal dla dokładnej arytmetyki', nowyNaglowek: 'Dobrze: typ pilnuje danych', tekst: 'Baza odrzuci to, co nie pasuje:', kod: `CREATE TABLE zamowienia (
    id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kwota     DECIMAL(12,2) NOT NULL,
    waluta    CHAR(3) NOT NULL,                         -- PLN, EUR
    zlozono   TIMESTAMP WITH TIME ZONE NOT NULL,
    telefon   VARCHAR(20),
    oplacono  TIMESTAMP WITH TIME ZONE                  -- puste znaczy: jeszcze nie
);

SELECT SUM(kwota) FROM zamowienia
WHERE zlozono >= '2026-05-01' AND zlozono < '2026-06-01';   -- cały maj, co do sekundy` },
    { naglowek: 'Katalog: metody typowane PreparedStatement i ResultSet', nowyNaglowek: 'Ściąga', tekst: 'Typy, zakresy i metody:', kod: `SMALLINT          do 32 767
INT               do 2 147 483 647 (ok. 2 miliardy)
BIGINT            do 9 trylionów
DECIMAL(10,2)     10 cyfr razem, 2 po przecinku
REAL, DOUBLE      przybliżone: pomiary, nie pieniądze
VARCHAR(100)      do 100 znaków          TEXT   bez podanego limitu
CHAR(3)           zawsze 3 znaki         UUID   128 bitów, 36 znaków w zapisie

setInt      setLong      setBigDecimal      setString      setBoolean
setObject(1, localDate)              getObject("dzien", LocalDate.class)
setObject(1, uuid)                   getObject("id", UUID.class)

CAST(x AS INT)     zamiana typu           ROUND(x, 2)            zaokrąglenie
CURRENT_DATE       dzisiaj                CURRENT_TIMESTAMP      teraz
EXTRACT(YEAR FROM d)                      d + INTERVAL '7' DAY` },
    { naglowek: 'Kiedy który typ', nowyNaglowek: 'Trzy częste wybory', tekst: '- `VARCHAR(n)` czy `TEXT`? W PostgreSQL działają równie szybko. Limit dodaj, gdy wynika z reguły.\n- Numer czy `UUID`? Numer jest krótki i czytelny. `UUID` powstanie bez pytania bazy i trudno go zgadnąć.\n- Zwykłe kolumny czy JSON? Jeśli po czymś szukasz lub to liczysz, zrób kolumnę.' },
    { naglowek: 'Podsumowanie', tekst: 'Typ to pierwsza ochrona danych. Pieniądze: `DECIMAL`. Dzień: `DATE`. Chwila: `TIMESTAMP` ze strefą. Telefon i kod pocztowy: tekst. Zakres dat zapisuj jako „od włącznie, do wyłącznie”. W Javie używaj `BigDecimal`, `LocalDate` i `setObject()`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Sprawdź granice liczb: do INT wpisz 2 147 483 647 i o jeden więcej. Potem to samo zrób z BIGINT.', hint: 'db.attempt() zwraca kod błędu. Zaczyna się on od 22, czyli „zła wartość”.', solution: P('CREATE TABLE liczby (maly INT, duzy BIGINT);', `System.out.println("INT, największa: " + db.attempt("INSERT INTO liczby (maly) VALUES (2147483647)"));    // przyjęte
System.out.println("INT, o jeden więcej: " + db.attempt("INSERT INTO liczby (maly) VALUES (2147483648)")); // odrzucone, kod 22004
System.out.println("BIGINT: " + db.attempt("INSERT INTO liczby (duzy) VALUES (2147483648)"));             // przyjęte
System.out.println("dodawanie: " + db.attempt("SELECT maly + 1 FROM liczby WHERE maly IS NOT NULL"));      // odrzucone, kod 22003
int number = Integer.MAX_VALUE;
System.out.println("w Javie: " + (number + 1)); // -2147483648, bez żadnego ostrzeżenia`) },
    2: { prompt: 'Zapisz nazwy o 5 i 6 znakach w VARCHAR(5) oraz długi tekst w TEXT. Co zrobi baza z za długim tekstem?', hint: 'Baza odrzuca, a nie ucina. Liczone są znaki, więc „żółty” ma 5.', solution: P('CREATE TABLE notatki (skrot VARCHAR(5), tresc TEXT);', `for (String text : List.of("żółty", "kapcie")) System.out.println(text + ": " + db.attempt("INSERT INTO notatki (skrot) VALUES ('" + text + "')")); // przyjęte, odrzucone 22001
System.out.println("5000 znaków w TEXT: " + db.attempt("INSERT INTO notatki (tresc) VALUES ('" + "a".repeat(5000) + "')")); // przyjęte
db.show("SELECT CAST('kapcie' AS VARCHAR(3)) AS uciete, LENGTH('żółty') AS znakow, OCTET_LENGTH('żółty') AS bajtow"); // kap 5 8`) },
    3: { prompt: 'Zapisz cenę 19.99 jako BigDecimal, odczytaj i pomnóż przez 3. Zrób to samo na double i porównaj.', hint: 'setBigDecimal(), getBigDecimal(), multiply().', solution: P('CREATE TABLE produkty (cena DECIMAL(10,2));', `try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO produkty VALUES (?)")) {
    insert.setBigDecimal(1, new BigDecimal("19.99"));
    insert.executeUpdate();
}
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT cena FROM produkty")) {
    rows.next();
    System.out.println(rows.getBigDecimal(1).multiply(BigDecimal.valueOf(3))); // 59.97
    System.out.println(rows.getDouble(1) * 3);                                 // 59.97, ale z doklejoną resztką w pamięci
}
double sum = 0;
for (int i = 0; i < 10; i++) sum += 0.1;
System.out.println("10 razy 0.1: " + sum + ", równe 1: " + (sum == 1.0)); // 0.9999999999999999, false`) },
    4: { prompt: 'Zapisz, czy produkt jest widoczny, jako BOOLEAN. Policz widoczne i ukryte jednym pytaniem. Pokaż, czemu tekst „tak” byłby gorszy.', hint: 'WHERE widoczny wystarczy, bez = TRUE. Liczenie: COUNT(*) FILTER (WHERE widoczny).', solution: P(`CREATE TABLE produkty (nazwa VARCHAR(20), widoczny BOOLEAN NOT NULL);
INSERT INTO produkty VALUES ('kalosze', TRUE), ('kapcie', FALSE), ('szal', TRUE);
CREATE TABLE stare (nazwa VARCHAR(20), widoczny VARCHAR(5));
INSERT INTO stare VALUES ('kalosze', 'tak'), ('kapcie', 'nie'), ('szal', 'TAK');`, `db.show("SELECT COUNT(*) FILTER (WHERE widoczny) AS widocznych, COUNT(*) FILTER (WHERE NOT widoczny) AS ukrytych FROM produkty"); // 2 | 1
System.out.println("może: " + db.attempt("INSERT INTO produkty VALUES ('beret', 'może')")); // odrzucone, kod 22018
db.show("SELECT COUNT(*) AS widocznych FROM stare WHERE widoczny = 'tak'"); // 1, bo szal ma TAK`) },
    5: { prompt: 'Zapisz wydarzenie z dniem i godziną. Odczytaj je jako LocalDate i LocalTime, a potem wypisz po polsku, np. „4.05.2026, 18:30”.', hint: 'getObject("dzien", LocalDate.class) i DateTimeFormatter.', solution: P('CREATE TABLE wydarzenia (nazwa VARCHAR(20), dzien DATE, godzina TIME);', `try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO wydarzenia VALUES (?, ?, ?)")) {
    insert.setString(1, "koncert");
    insert.setObject(2, LocalDate.of(2026, 5, 4));
    insert.setObject(3, LocalTime.of(18, 30));
    insert.executeUpdate();
}
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT dzien, godzina FROM wydarzenia")) {
    rows.next();
    LocalDateTime start = LocalDateTime.of(rows.getObject("dzien", LocalDate.class), rows.getObject("godzina", LocalTime.class));
    System.out.println(start.format(DateTimeFormatter.ofPattern("d.MM.yyyy, HH:mm"))); // 4.05.2026, 18:30
}
System.out.println("30 lutego: " + db.attempt("INSERT INTO wydarzenia (dzien) VALUES ('2026-02-30')"));      // odrzucone, kod 22007
System.out.println("4.05.2026: " + db.attempt("INSERT INTO wydarzenia (dzien) VALUES ('4.05.2026')"));       // odrzucone, pisz rok-miesiąc-dzień`) },
    6: { prompt: 'Użyj UUID jako klucza i nadaj go w Javie przed zapisem. Znajdź wiersz po tym numerze i sprawdź tekst, który nie jest UUID.', hint: 'UUID.randomUUID(), setObject(1, uuid), getObject("id", UUID.class).', solution: P('CREATE TABLE sesje (id UUID PRIMARY KEY, imie VARCHAR(20));', `UUID id = UUID.randomUUID(); // znamy numer, zanim zapytamy bazę
try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO sesje VALUES (?, 'Ala')")) {
    insert.setObject(1, id);
    insert.executeUpdate();
}
try (PreparedStatement query = db.connection.prepareStatement("SELECT id, imie FROM sesje WHERE id = ?")) {
    query.setObject(1, id);
    try (ResultSet rows = query.executeQuery()) {
        rows.next();
        System.out.println(rows.getString("imie") + ", ten sam numer: " + rows.getObject("id", UUID.class).equals(id)); // Ala, true
    }
}
System.out.println("zły numer: " + db.attempt("INSERT INTO sesje VALUES ('abc', 'Olek')")); // odrzucone, kod 22018
System.out.println("znaków w zapisie: " + id.toString().length()); // 36, a w bazie 16 bajtów`) },
    7: { prompt: 'Posortuj rozmiary zapisane jako tekst: 9, 10, 41. Napraw wynik zamianą typu w pytaniu, a potem zmień typ kolumny na stałe.', hint: 'CAST(rozmiar AS INT) oraz ALTER TABLE … ALTER COLUMN … SET DATA TYPE INT.', solution: P(`CREATE TABLE buty (rozmiar VARCHAR(5));
INSERT INTO buty VALUES ('9'), ('10'), ('41');`, `db.show("SELECT rozmiar FROM buty ORDER BY rozmiar");              // 10, 41, 9
db.show("SELECT rozmiar FROM buty ORDER BY CAST(rozmiar AS INT)"); // 9, 10, 41
db.run("INSERT INTO buty VALUES ('M')");
System.out.println("z literą M: " + db.attempt("ALTER TABLE buty ALTER COLUMN rozmiar SET DATA TYPE INT")); // odrzucone, kod 22018
db.run("DELETE FROM buty WHERE rozmiar = 'M'"); // w prawdziwej bazie najpierw ustal, co z takimi wierszami
System.out.println("same liczby: " + db.attempt("ALTER TABLE buty ALTER COLUMN rozmiar SET DATA TYPE INT")); // przyjęte
db.show("SELECT rozmiar FROM buty ORDER BY rozmiar"); // 9, 10, 41`) },
    8: { prompt: 'Zapisz ustawienia użytkownika jako JSON. Odrzuć tekst, który nie jest JSON-em, i wypisz zapisaną wartość.', hint: 'Kolumna typu JSON, a w INSERT: ? FORMAT JSON. Odczyt przez getString().', solution: P('CREATE TABLE ustawienia (osoba VARCHAR(20), dane JSON);', `for (String text : List.of("{\\"motyw\\":\\"ciemny\\",\\"rozmiar\\":14}", "motyw=ciemny")) {
    try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO ustawienia VALUES ('Ala', ? FORMAT JSON)")) {
        insert.setString(1, text);
        insert.executeUpdate();
        System.out.println("zapisano " + text);
    } catch (SQLException e) {
        System.out.println("to nie jest JSON: " + text);
    }
}
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT dane FROM ustawienia")) {
    while (rows.next()) System.out.println("z bazy: " + rows.getString(1));
}
// W PostgreSQL użyj jsonb: tam można też szukać, np. dane ->> 'motyw' = 'ciemny'.`) },
    9: { prompt: 'Sprawdź, co DECIMAL(5,2) zrobi z liczbami: 19.99, 19.999, 999.99 i 1000. Która zostanie po cichu zmieniona?', hint: '5 cyfr razem, 2 po przecinku, czyli najwyżej 3 przed przecinkiem.', solution: P('CREATE TABLE ceny (cena DECIMAL(5,2));', `for (String price : List.of("19.99", "19.999", "999.99", "1000")) System.out.println(price + ": " + db.attempt("INSERT INTO ceny VALUES (" + price + ")"));
db.show("SELECT cena FROM ceny ORDER BY cena"); // 19.99, 20.00, 999.99
// 19.999 zostało zaokrąglone bez ostrzeżenia, a 1000 odrzucone. Zaokrąglaj sam, w Javie, według reguły firmy.`) },
    10: { prompt: 'Podziel 100 zł na trzy osoby tak, by suma się zgadzała. Zapisz części w bazie i sprawdź sumę.', hint: 'divide(3, 2, RoundingMode.DOWN), a brakujące grosze dodaj pierwszej osobie.', solution: P('CREATE TABLE czesci (osoba INT, kwota DECIMAL(10,2));', `BigDecimal total = new BigDecimal("100.00");
BigDecimal part = total.divide(BigDecimal.valueOf(3), 2, RoundingMode.DOWN); // 33.33
BigDecimal rest = total.subtract(part.multiply(BigDecimal.valueOf(3)));      // 0.01
try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO czesci VALUES (?, ?)")) {
    for (int person = 1; person <= 3; person++) {
        insert.setInt(1, person);
        insert.setBigDecimal(2, person == 1 ? part.add(rest) : part);
        insert.executeUpdate();
    }
}
db.show("SELECT osoba, kwota FROM czesci ORDER BY osoba"); // 33.34, 33.33, 33.33
db.show("SELECT SUM(kwota) AS razem FROM czesci");          // 100.00`) },
    11: { prompt: 'Policz sprzedaż za maj. Pokaż, że BETWEEN z datami gubi 31 maja po południu, i napisz dobry zakres.', hint: 'kiedy >= \'2026-05-01\' AND kiedy < \'2026-06-01\'.', solution: P(`CREATE TABLE zamowienia (kiedy TIMESTAMP, kwota INT);
INSERT INTO zamowienia VALUES ('2026-05-01 00:00:00', 10), ('2026-05-31 00:00:00', 20), ('2026-05-31 14:30:00', 40), ('2026-06-01 00:00:00', 80);`, `db.show("SELECT SUM(kwota) AS z_between FROM zamowienia WHERE kiedy BETWEEN '2026-05-01' AND '2026-05-31'");       // 30
db.show("SELECT SUM(kwota) AS dobrze FROM zamowienia WHERE kiedy >= '2026-05-01' AND kiedy < '2026-06-01'");      // 70
// Pierwszy zapis kończy się 31 maja o północy. Drugi działa dla każdego miesiąca, także lutego.`) },
    12: { prompt: 'Spotkanie w Warszawie jest 4 maja o 10:00. Zapisz je ze strefą i pokaż godzinę w Londynie i Tokio.', hint: 'OffsetDateTime do bazy, atZoneSameInstant(ZoneId.of("Europe/London")) do wyświetlenia.', solution: P('CREATE TABLE spotkania (kiedy TIMESTAMP WITH TIME ZONE);', `OffsetDateTime start = LocalDateTime.of(2026, 5, 4, 10, 0).atZone(ZoneId.of("Europe/Warsaw")).toOffsetDateTime();
try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO spotkania VALUES (?)")) {
    insert.setObject(1, start);
    insert.executeUpdate();
}
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT kiedy FROM spotkania")) {
    rows.next();
    OffsetDateTime saved = rows.getObject(1, OffsetDateTime.class);
    System.out.println("ta sama chwila: " + saved.isEqual(start));
    for (String zone : List.of("Europe/Warsaw", "Europe/London", "Asia/Tokyo")) System.out.println(zone + " " + saved.atZoneSameInstant(ZoneId.of(zone)).toLocalTime());
}
// 10:00, 09:00, 17:00. Przy spotkaniu za rok zapisz też nazwę strefy, bo przepisy o zmianie czasu mogą się zmienić.`) },
    13: { prompt: 'Telefon 012345678 i kod pocztowy 05-600 zapisz jako liczbę i jako tekst. Co zginęło?', hint: 'Kod pocztowy bez kreski: 05600.', solution: P('CREATE TABLE kontakty (telefon_liczba BIGINT, telefon_tekst VARCHAR(20), kod_liczba INT, kod_tekst CHAR(6));', `db.run("INSERT INTO kontakty VALUES (012345678, '012345678', 05600, '05-600')");
db.show("SELECT * FROM kontakty"); // 12345678 | 012345678 | 5600 | 05-600
System.out.println("telefon z +48: " + db.attempt("INSERT INTO kontakty (telefon_liczba) VALUES ('+48 123 456 789')")); // odrzucone
System.out.println("jako tekst: " + db.attempt("INSERT INTO kontakty (telefon_tekst) VALUES ('+48 123 456 789')"));      // przyjęte
// Jeśli czegoś nigdy nie dodajesz ani nie mnożysz, to zwykle nie jest liczba.`) },
    14: { prompt: 'Wypisz dziennik zdarzeń z ostatnich 7 dni licząc od 10 maja 2026, od najnowszych. Pokaż też, ile godzin temu to było.', hint: 'DATEADD albo odejmij INTERVAL \'7\' DAY. Godziny: DATEDIFF(\'HOUR\', …).', solution: P(`CREATE TABLE zdarzenia (opis VARCHAR(20), kiedy TIMESTAMP);
INSERT INTO zdarzenia VALUES ('logowanie', '2026-05-09 12:00:00'), ('zakup', '2026-05-04 08:00:00'), ('rejestracja', '2026-04-20 10:00:00');`, `// w aplikacji zamiast stałej daty: CURRENT_TIMESTAMP
db.show("""
        SELECT opis, DATEDIFF('HOUR', kiedy, TIMESTAMP '2026-05-10 12:00:00') AS godzin_temu
        FROM zdarzenia
        WHERE kiedy >= TIMESTAMP '2026-05-10 12:00:00' - INTERVAL '7' DAY
        ORDER BY kiedy DESC""");
// logowanie 24, zakup 148`) },
    15: { prompt: 'Zamiast „zrobione: tak/nie” zapisz, kiedy zadanie zrobiono. Wypisz otwarte zadania i liczbę zrobionych w maju.', hint: 'Pusta kolumna zrobiono znaczy „jeszcze nie”.', solution: P(`CREATE TABLE zadania (nazwa VARCHAR(30), zrobiono TIMESTAMP);
INSERT INTO zadania VALUES ('zakupy', '2026-05-04 17:00:00'), ('sprzątanie', NULL), ('rachunek', '2026-04-30 09:00:00');`, `db.show("SELECT nazwa AS otwarte FROM zadania WHERE zrobiono IS NULL"); // sprzątanie
db.show("SELECT COUNT(*) AS w_maju FROM zadania WHERE zrobiono >= '2026-05-01' AND zrobiono < '2026-06-01'"); // 1
db.show("SELECT nazwa, zrobiono IS NOT NULL AS zrobione FROM zadania ORDER BY nazwa"); // tak lub nie masz za darmo`) },
    16: { prompt: 'Policz średnią ocen 4 i 5 trzema sposobami: SUM/COUNT, AVG i SUM * 1.0 / COUNT. Który wynik jest zły?', hint: 'Dzielenie dwóch liczb całkowitych obcina ułamek.', solution: P(`CREATE TABLE oceny (ocena INT);
INSERT INTO oceny VALUES (4), (5);`, `db.show("SELECT SUM(ocena) / COUNT(*) AS obciete, CAST(AVG(ocena) AS DECIMAL(5,2)) AS srednia, CAST(SUM(ocena) * 1.0 / COUNT(*) AS DECIMAL(5,2)) AS z_ulamkiem FROM oceny");
// 4 | 4.50 | 4.50
db.show("SELECT 1 / 3 * 3 AS najpierw_dzielenie, 1 * 3 / 3 AS najpierw_mnozenie"); // 0 | 1`) },
    17: { prompt: 'Zaokrąglij podatek 23% od 0.50 zł trzy razy: osobno dla każdej z trzech sztuk i raz od sumy. Skąd różnica?', hint: 'ROUND(0.50 * 0.23, 2). Ustal z księgowością, na którym poziomie zaokrąglać.', solution: P(`CREATE TABLE pozycje (cena DECIMAL(10,2));
INSERT INTO pozycje VALUES (0.50), (0.50), (0.50);`, `db.show("SELECT SUM(ROUND(cena * 0.23, 2)) AS osobno, ROUND(SUM(cena * 0.23), 2) AS od_sumy FROM pozycje"); // 0.36 | 0.35
// 0.50 * 0.23 = 0.115, czyli po zaokrągleniu 0.12. Trzy razy 0.12 to 0.36.`) },
    18: { prompt: 'Zapisz daty urodzenia i policz wiek na 4 maja 2026. Uważaj na osobę, która ma urodziny jutro.', hint: 'W Javie: ChronoUnit.YEARS.between(). Zwykłe odjęcie lat da za dużo.', solution: P(`CREATE TABLE osoby (imie VARCHAR(20), urodzona DATE);
INSERT INTO osoby VALUES ('Ala', '2000-05-04'), ('Ewa', '2000-05-05');`, `db.show("SELECT imie, 2026 - EXTRACT(YEAR FROM urodzona) AS odejmowanie_lat FROM osoby ORDER BY imie"); // 26, 26
LocalDate today = LocalDate.of(2026, 5, 4); // w aplikacji LocalDate.now()
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT imie, urodzona FROM osoby ORDER BY imie")) {
    while (rows.next()) System.out.println(rows.getString(1) + " ma " + ChronoUnit.YEARS.between(rows.getObject(2, LocalDate.class), today)); // Ala 26, Ewa 25
}`) },
    19: { prompt: 'Zapisz kwoty w groszach jako BIGINT. Wypisz sumę jako „123,45 zł” i zamień tekst „12,5” na grosze.', hint: 'BigDecimal z przecinkiem zamienionym na kropkę, movePointRight(2).longValueExact().', solution: P('CREATE TABLE wplaty (grosze BIGINT NOT NULL);', `for (String typed : List.of("12,5", "110,95", "1,234")) {
    try {
        long cents = new BigDecimal(typed.replace(',', '.')).movePointRight(2).longValueExact();
        db.run("INSERT INTO wplaty VALUES (" + cents + ")");
    } catch (ArithmeticException e) {
        System.out.println(typed + ": więcej niż dwa miejsca po przecinku");
    }
}
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT SUM(grosze) FROM wplaty")) {
    rows.next();
    System.out.println(BigDecimal.valueOf(rows.getLong(1), 2).toString().replace('.', ',') + " zł"); // 123,45 zł
}`) },
    20: { prompt: 'Przelicz ceny w EUR na PLN po kursie z sześcioma miejscami. Zaokrąglaj dopiero wynik.', hint: 'kurs DECIMAL(12,6), wynik ROUND(cena * kurs, 2).', solution: P(`CREATE TABLE kursy (waluta CHAR(3) PRIMARY KEY, kurs DECIMAL(12,6) NOT NULL);
CREATE TABLE ceny (nazwa VARCHAR(20), kwota DECIMAL(10,2), waluta CHAR(3) REFERENCES kursy);
INSERT INTO kursy VALUES ('EUR', 4.283717), ('PLN', 1);
INSERT INTO ceny VALUES ('kalosze', 1000.00, 'EUR'), ('kapcie', 30.00, 'PLN');`, `db.show("SELECT c.nazwa, ROUND(c.kwota * k.kurs, 2) AS pln, ROUND(c.kwota * ROUND(k.kurs, 2), 2) AS z_kursem_zaokraglonym FROM ceny c JOIN kursy k ON k.waluta = c.waluta ORDER BY c.nazwa DESC");
// kapcie 30.00 30.00, kalosze 4283.72 4280.00
System.out.println("suma bez przeliczenia nie ma sensu, a baza i tak ją policzy:");
db.show("SELECT SUM(kwota) AS suma FROM ceny"); // 1030.00 czego?`) },
    21: { prompt: 'Zamień daty zapisane jako tekst w trzech formatach na DATE. Nieczytelne wypisz do poprawy, zamiast zgadywać.', hint: 'Próbuj kolejnych DateTimeFormatter. Kolumnę nowa DATE dodaj obok starej.', solution: P(`CREATE TABLE zamowienia (id INT PRIMARY KEY, data_tekst VARCHAR(20), dzien DATE);
INSERT INTO zamowienia (id, data_tekst) VALUES (1, '2026-05-04'), (2, '5.05.2026'), (3, '06/05/2026'), (4, 'wczoraj'), (5, '31.02.2026');`, `Map<Integer, String> texts = new TreeMap<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT id, data_tekst FROM zamowienia")) {
    while (rows.next()) texts.put(rows.getInt(1), rows.getString(2));
}
try (PreparedStatement update = db.connection.prepareStatement("UPDATE zamowienia SET dzien = ? WHERE id = ?")) {
    for (var entry : texts.entrySet()) {
        Optional<LocalDate> day = parse(entry.getValue());
        if (day.isEmpty()) {
            System.out.println("do poprawy: " + entry); // 4=wczoraj, 5=31.02.2026
            continue;
        }
        update.setObject(1, day.get());
        update.setInt(2, entry.getKey());
        update.executeUpdate();
    }
}
db.show("SELECT id, dzien FROM zamowienia WHERE dzien IS NOT NULL ORDER BY dzien"); // 4, 5 i 6 maja`, `static Optional<LocalDate> parse(String text) {
    for (String pattern : List.of("uuuu-MM-dd", "d.MM.uuuu", "dd/MM/uuuu")) {
        try {
            return Optional.of(LocalDate.parse(text, DateTimeFormatter.ofPattern(pattern).withResolverStyle(java.time.format.ResolverStyle.STRICT)));
        } catch (java.time.format.DateTimeParseException e) {
            // próbujemy następny zapis
        }
    }
    return Optional.empty();
}

`) },
    22: { prompt: 'Dwa programy dodają zdarzenia do jednej tabeli. Porównaj numery nadawane przez każdy program od 1 z UUID.', hint: 'Pierwszy sposób zderzy się na numerze 1.', solution: P('CREATE TABLE z_numerem (id INT PRIMARY KEY, zrodlo VARCHAR(10)); CREATE TABLE z_uuid (id UUID PRIMARY KEY, zrodlo VARCHAR(10));', `int rejected = 0;
for (String source : List.of("sklep", "kasa")) {
    for (int id = 1; id <= 3; id++) {
        if (!db.attempt("INSERT INTO z_numerem VALUES (" + id + ", '" + source + "')").equals("przyjęte")) rejected++;
        db.run("INSERT INTO z_uuid VALUES ('" + UUID.randomUUID() + "', '" + source + "')");
    }
}
System.out.println("numery: odrzucone " + rejected); // 3
db.show("SELECT COUNT(*) AS wierszy_uuid FROM z_uuid"); // 6
// Gdy numer nadaje sama baza (IDENTITY), też nie ma zderzeń, ale trzeba na niego poczekać.`) },
    23: { prompt: 'Napisz odczyt wiersza do rekordu Javy ze wszystkimi typami. Puste pola mają być nullem, a nie zerem.', hint: 'getObject("sztuk", Integer.class) zwróci null, a getInt() zero.', solution: P(`CREATE TABLE produkty (id BIGINT PRIMARY KEY, nazwa VARCHAR(20), cena DECIMAL(10,2), sztuk INT, widoczny BOOLEAN, premiera DATE);
INSERT INTO produkty VALUES (1, 'kalosze', 79.90, 5, TRUE, '2026-05-04'), (2, 'kapcie', 30.00, NULL, FALSE, NULL);`, `try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM produkty ORDER BY id")) {
    while (rows.next()) System.out.println(read(rows));
}
// Product[id=2, name=kapcie, price=30.00, pieces=null, visible=false, premiere=null]`, `record Product(long id, String name, BigDecimal price, Integer pieces, boolean visible, LocalDate premiere) { }

static Product read(ResultSet rows) throws SQLException {
    return new Product(rows.getLong("id"), rows.getString("nazwa"), rows.getBigDecimal("cena"),
            rows.getObject("sztuk", Integer.class), rows.getBoolean("widoczny"), rows.getObject("premiera", LocalDate.class));
}

`) },
    24: { prompt: 'Imię „Ala” i „ala ” (ze spacją) to dla bazy różne teksty. Przyjmuj e-maile tak, by nie powstały dwa konta na ten sam adres.', hint: 'Przed zapisem strip() i toLowerCase(Locale.ROOT), a w bazie UNIQUE.', solution: P('CREATE TABLE konta (email VARCHAR(100) NOT NULL UNIQUE);', `db.show("SELECT 'Ala' = 'ala' AS wielkosc_liter, 'ala' = 'ala ' AS spacja"); // false | false
for (String typed : List.of("ala@x.pl", "Ala@X.pl", " ala@x.pl ")) {
    String email = typed.strip().toLowerCase(Locale.ROOT);
    System.out.println("[" + typed + "] => " + db.attempt("INSERT INTO konta VALUES ('" + email + "')")); // przyjęte, odrzucone, odrzucone
}
db.show("SELECT COUNT(*) AS kont FROM konta"); // 1`) },
    25: { prompt: 'Znajdź termin płatności: 30 dni od wystawienia i miesiąc od 31 stycznia. Sprawdź przełom lutego.', hint: 'dzien + 30 albo + INTERVAL \'1\' MONTH. To nie jest to samo.', solution: P(`CREATE TABLE faktury (numer INT, wystawiona DATE);
INSERT INTO faktury VALUES (1, '2026-01-31'), (2, '2026-04-10');`, `db.show("SELECT numer, wystawiona + 30 AS za_30_dni, wystawiona + INTERVAL '1' MONTH AS za_miesiac FROM faktury ORDER BY numer");
// 1: 2026-03-02 i 2026-02-28; 2: 2026-05-10 i 2026-05-10
System.out.println(LocalDate.of(2026, 1, 31).plusMonths(1).plusMonths(1) + " to nie " + LocalDate.of(2026, 1, 31).plusMonths(2)); // 2026-03-28 to nie 2026-03-31`) },
    26: { prompt: 'Policz noce hotelowe i koszt pobytu z dat od i do. Odrzuć pobyt, który kończy się przed początkiem.', hint: 'DATEDIFF(\'DAY\', od, koniec) i CHECK (od < koniec).', solution: P('CREATE TABLE pobyty (id INT PRIMARY KEY, od DATE NOT NULL, koniec DATE NOT NULL, cena DECIMAL(10,2) NOT NULL, CHECK (od < koniec));', `System.out.println(db.attempt("INSERT INTO pobyty VALUES (1, '2026-02-27', '2026-03-02', 199.90)")); // przyjęte
System.out.println(db.attempt("INSERT INTO pobyty VALUES (2, '2026-05-10', '2026-05-09', 199.90)")); // odrzucone, kod 23513
db.show("SELECT DATEDIFF('DAY', od, koniec) AS nocy, DATEDIFF('DAY', od, koniec) * cena AS koszt FROM pobyty"); // 3 | 599.70`) },
    27: { prompt: 'Zrób tabelę zamian typów: dla kilku tekstów sprawdź, czy dadzą się zamienić na INT, DECIMAL, DATE i BOOLEAN.', hint: 'Złap SQLException z SELECT CAST(? AS typ).', solution: P('', `for (String text : List.of("12", "12.5", "2026-05-04", "true", "")) {
    StringJoiner line = new StringJoiner(", ", "[" + text + "] ", "");
    for (String type : List.of("INT", "DECIMAL(10,2)", "DATE", "BOOLEAN")) {
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT CAST('" + text + "' AS " + type + ")")) {
            rows.next();
            line.add(type + " = " + rows.getString(1));
        } catch (SQLException e) {
            line.add(type + " nie");
        }
    }
    System.out.println(line);
}
// Pusty tekst to nie liczba 0 ani brak wartości. Zamień go na null, zanim trafi do bazy.`) },
    28: { prompt: 'Wczytaj cennik z CSV do tabeli tymczasowej z samymi tekstami, sprawdź typy i przenieś tylko dobre wiersze.', hint: 'W Javie: BigDecimal i LocalDate w bloku try. Złe wiersze wypisz z numerem.', solution: P('CREATE TABLE cennik (nazwa VARCHAR(40) NOT NULL, cena DECIMAL(10,2) NOT NULL, od DATE NOT NULL);', `List<String> lines = List.of("kalosze;79,90;2026-05-04", "kapcie;drogo;2026-05-04", "szal;45;2026-02-30", "beret;20;2026-06-01");
try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO cennik VALUES (?, ?, ?)")) {
    for (int i = 0; i < lines.size(); i++) {
        String[] cells = lines.get(i).split(";");
        try {
            BigDecimal price = new BigDecimal(cells[1].replace(',', '.'));
            LocalDate from = LocalDate.parse(cells[2]);
            insert.setString(1, cells[0]);
            insert.setBigDecimal(2, price);
            insert.setObject(3, from);
            insert.executeUpdate();
        } catch (NumberFormatException | java.time.format.DateTimeParseException e) {
            System.out.println("linia " + (i + 1) + ": " + (e instanceof NumberFormatException ? "zła cena" : "zła data"));
        }
    }
}
db.show("SELECT nazwa, cena, od FROM cennik ORDER BY nazwa"); // beret 20.00, kalosze 79.90`) },
    29: { prompt: 'Numer zamówienia INT kończy się przy 2 miliardach. Napisz kontrolę, która pokaże, ile procent zakresu już zużyto, i zmień typ na BIGINT.', hint: 'MAX(id) * 100 / 2147483647, ale najpierw zamień na BIGINT.', solution: P(`CREATE TABLE zdarzenia (id INT PRIMARY KEY);
INSERT INTO zdarzenia VALUES (1), (1900000000);`, `System.out.println("bez zamiany: " + db.attempt("SELECT MAX(id) * 100 / 2147483647 FROM zdarzenia")); // odrzucone, kod 22003
String check = "SELECT CAST(MAX(id) AS BIGINT) * 100 / 2147483647 AS procent FROM zdarzenia";
db.show(check); // 88, czas działać
db.run("ALTER TABLE zdarzenia ALTER COLUMN id SET DATA TYPE BIGINT");
System.out.println("trzy miliardy: " + db.attempt("INSERT INTO zdarzenia VALUES (3000000000)")); // przyjęte
// W Javie zmień też int na long, inaczej błąd przeniesie się do programu.`) },
    30: { prompt: 'Zaprojektuj tabelę wpłat z dobrymi typami: numer UUID, kwota, waluta, chwila ze strefą, opis, potwierdzenie. Zapisz trzy wpłaty i zrób raport miesięczny.', hint: 'Suma osobno dla każdej waluty. Maj: od 1 maja włącznie do 1 czerwca wyłącznie, w polskiej strefie.', solution: P(`CREATE TABLE wplaty (
    id UUID PRIMARY KEY,
    kwota DECIMAL(12,2) NOT NULL CHECK (kwota > 0),
    waluta CHAR(3) NOT NULL CHECK (waluta IN ('PLN', 'EUR')),
    wplynela TIMESTAMP WITH TIME ZONE NOT NULL,
    opis VARCHAR(200),
    potwierdzono TIMESTAMP WITH TIME ZONE
);`, `ZoneId poland = ZoneId.of("Europe/Warsaw");
add(db.connection, "100.10", "PLN", OffsetDateTime.parse("2026-05-31T22:30:00Z")); // w Polsce to już 1 czerwca, 0:30
add(db.connection, "50.20", "PLN", OffsetDateTime.parse("2026-05-04T10:00:00Z"));
add(db.connection, "20.00", "EUR", OffsetDateTime.parse("2026-04-30T22:00:00Z"));  // w Polsce 1 maja, 0:00
YearMonth month = YearMonth.of(2026, 5);
try (PreparedStatement query = db.connection.prepareStatement("SELECT waluta, SUM(kwota), COUNT(*) FROM wplaty WHERE wplynela >= ? AND wplynela < ? GROUP BY waluta ORDER BY waluta")) {
    query.setObject(1, month.atDay(1).atStartOfDay(poland).toOffsetDateTime());
    query.setObject(2, month.plusMonths(1).atDay(1).atStartOfDay(poland).toOffsetDateTime());
    try (ResultSet rows = query.executeQuery()) {
        while (rows.next()) System.out.println(rows.getString(1) + " " + rows.getBigDecimal(2) + ", wpłat " + rows.getInt(3)); // EUR 20.00, PLN 50.20
    }
}
System.out.println("ujemna: " + db.attempt("INSERT INTO wplaty VALUES (RANDOM_UUID(), -5, 'PLN', CURRENT_TIMESTAMP, NULL, NULL)")); // odrzucone, kod 23513`, `static void add(Connection connection, String amount, String currency, OffsetDateTime when) throws SQLException {
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO wplaty (id, kwota, waluta, wplynela) VALUES (?, ?, ?, ?)")) {
        insert.setObject(1, UUID.randomUUID());
        insert.setBigDecimal(2, new BigDecimal(amount));
        insert.setString(3, currency);
        insert.setObject(4, when);
        insert.executeUpdate();
    }
}

`) },
  },
  quiz: {
    1: Q('B', 'Jaki typ wybrać dla liczby sztuk w magazynie?', ['VARCHAR', 'INT', 'DATE', 'DOUBLE PRECISION'], 'INT mieści do około 2 miliardów. W Javie odpowiada mu int lub Integer.'),
    2: Q('B', 'Czym VARCHAR(50) różni się od TEXT?', ['Niczym', 'Ma ustalony największy rozmiar', 'Zapisuje same cyfry', 'Zawsze zajmuje dokładnie 50 znaków'], 'Zawsze 50 znaków zajmuje CHAR(50). VARCHAR tyle, ile wpiszesz.'),
    3: Q('B', 'Jakiego typu w Javie użyjesz dla kolumny DECIMAL z ceną?', ['double', 'BigDecimal', 'String', 'float z zaokrągleniem na końcu'], 'Odczyt przez getBigDecimal(). Zamiana na double od razu gubi dokładność.'),
    4: Q('A', 'Czemu 0.1 + 0.2 na double nie daje równo 0.3?', ['0.1 nie ma dokładnego zapisu dwójkowego', 'Java źle dodaje', 'To błąd procesora', 'double pamięta tylko jedną cyfrę'], 'Podobnie 1/3 w zwykłym zapisie: 0,333… trzeba gdzieś uciąć.'),
    5: Q('C', 'Który typ Javy pasuje do kolumny DATE?', ['String', 'LocalDateTime', 'LocalDate', 'long z liczbą sekund'], 'Sam dzień, bez godziny. Odczyt: getObject("dzien", LocalDate.class).'),
    6: Q('D', 'Co przechowuje kolumna UUID?', ['Imię', 'Datę', 'Hasło', 'Bardzo długi, praktycznie niepowtarzalny numer'], 'Może go nadać sama aplikacja, bez pytania bazy o następny numer.'),
    7: Q('A', 'Jak w H2 wstawić tekst z parametru jako JSON, z kontrolą składni?', ['? FORMAT JSON', '? AS TEXT', 'JSON.parse(?)', 'Baza sama się domyśli'], 'Bez tego dopisku tekst trafi do kolumny jako zwykły napis w cudzysłowie.'),
    8: Q('B', 'Co daje jsonb w PostgreSQL ponad samo przechowanie JSON-a?', ['Kolory', 'Szukanie w środku, także z indeksem', 'Ochronę hasłem', 'Automatyczne tworzenie nowych tabel'], 'H2 potrafi dużo mniej. Test na H2 nie sprawdzi takich zapytań.'),
    9: Q('D', 'Co oznacza DECIMAL(10,2)?', ['10 cyfr i jeszcze 2 po przecinku', 'Od 2 do 10 cyfr', 'Dwie liczby po 10 cyfr', '10 cyfr razem, w tym 2 po przecinku'], 'Przed przecinkiem zmieści się więc 8 cyfr.'),
    10: Q('D', 'Jaki typ wybrać dla „czy widoczny”?', ['VARCHAR(3)', 'INT', 'CHAR(1)', 'BOOLEAN'], 'Dwie wartości, bez „tak”, „TAK” i „T”. W Javie boolean.'),
    11: S('A', 'Rozmiar jest tekstem. Co zwróci zapytanie?', ['kapcie, sandaly, kalosze', 'kalosze, kapcie, sandaly', 'sandaly, kapcie, kalosze', 'Błąd'], 'Teksty układają się jak słowa: „10”, „41”, „9”. Pomoże CAST albo zmiana typu.', 'SELECT nazwa FROM buty ORDER BY rozmiar', [txt]),
    12: S('D', 'Co zwróci zapytanie?', ['2.5', '3', '4', '2'], 'Obie liczby są całkowite, więc ułamek przepada. Napisz 10 / 4.0.', 'SELECT 10 / 4'),
    13: S('B', 'Co zwróci zapytanie?', ['19.99', '20.00', '19.999', 'Błąd'], 'Baza zaokrągliła do dwóch miejsc i nic nie powiedziała.', 'CREATE TABLE ceny (cena DECIMAL(5,2));\nINSERT INTO ceny VALUES (19.999);\nSELECT cena FROM ceny'),
    14: B('C', 'Co się stanie?', ['Zapisze 1234.56', 'Zapisze 999.99', 'Błąd, za dużo cyfr przed przecinkiem', 'Zapisze 1234 bez części po przecinku'], 'DECIMAL(5,2) ma trzy miejsca przed przecinkiem, więc mieści najwyżej 999.99.', 'CREATE TABLE ceny (cena DECIMAL(5,2));\nINSERT INTO ceny VALUES (1234.56)'),
    15: B('C', 'Co się stanie?', ['Zapisze kalos', 'Zapisze kalosze', 'Błąd, tekst jest za długi', 'Powiększy kolumnę do 7 znaków'], 'Baza woli odrzucić, niż po cichu uciąć. MySQL w starym trybie potrafił ucinać.', "CREATE TABLE buty (nazwa VARCHAR(5));\nINSERT INTO buty VALUES ('kalosze')"),
    16: B('A', 'Co się stanie?', ['Błąd, takiego dnia nie ma', 'Zapisze 1 marca', 'Zapisze 28 lutego', 'Zapisze tekst 2026-02-30'], 'Kolumna VARCHAR przyjęłaby to bez słowa. Typ DATE sprawdza kalendarz.', "CREATE TABLE wizyty (dzien DATE);\nINSERT INTO wizyty VALUES ('2026-02-30')"),
    17: S('B', 'Ile wizyt znajdzie zapytanie?', ['3', '2', '1', '0'], 'Granica to 31 maja o północy, więc wizyta o 14:00 odpadła.', "SELECT COUNT(*) FROM wizyty\nWHERE kiedy BETWEEN '2026-05-01' AND '2026-05-31'", [wiz]),
    18: S('B', 'Ile wizyt znajdzie zapytanie?', ['2', '3', '1', '0'], 'Zakres „od włącznie, do wyłącznie” obejmuje cały 31 maja.', "SELECT COUNT(*) FROM wizyty\nWHERE kiedy >= '2026-05-01' AND kiedy < '2026-06-01'", [wiz]),
    19: S('D', 'Co zwróci zapytanie?', ['2026-03-03', '2026-02-31', 'Błąd', '2026-02-28'], 'Luty nie ma 31 dni, więc wynik to ostatni dzień miesiąca. Dodanie 30 dni dałoby 2 marca.', "SELECT DATE '2026-01-31' + INTERVAL '1' MONTH"),
    20: S('C', 'Co zwróci zapytanie?', ['2', '4', '3', '10'], 'Od 10 do 13 maja są 3 noce: 10, 11 i 12.', "SELECT DATEDIFF('DAY', DATE '2026-05-10', DATE '2026-05-13')"),
    21: B('D', 'Co się stanie?', ['2147483648', '-2147483648', '0', 'Błąd, wynik nie mieści się w INT'], 'Java po cichu dałaby liczbę ujemną. Baza zgłasza błąd.', 'SELECT 2147483647 + 1'),
    22: S('C', 'Co zwróci zapytanie?', ['8 8', '4 4', '4 8', '8 4'], 'Cztery znaki, ale każda polska litera zajmuje w UTF-8 dwa bajty.', "SELECT CHAR_LENGTH('żółć'), OCTET_LENGTH('żółć')"),
    23: S('D', 'Co zwróci zapytanie?', ['12 5', '125', 'Błąd', '17'], 'CAST zamienił tekst na liczbę, więc + dodaje. Teksty łączy ||.', "SELECT CAST('12' AS INT) + 5"),
    24: S('C', 'Co zwróci zapytanie?', ['3', '2', '3 3', '2 3'], 'H2 i PostgreSQL przy zamianie na INT zaokrąglają. Java przy (int) 2.7 obcina do 2.', 'SELECT CAST(2.7 AS INT), CAST(3.2 AS INT)'),
    25: S('B', 'Czy to ta sama chwila? Co zwróci zapytanie?', ['false', 'true', '2', 'Błąd'], 'Południe w Polsce latem to 10:00 czasu UTC. Baza porównuje chwile, a nie napisy.', "SELECT TIMESTAMP WITH TIME ZONE '2026-05-04 12:00:00+02'\n     = TIMESTAMP WITH TIME ZONE '2026-05-04 10:00:00+00'"),
    26: S('B', 'Co zwróci zapytanie?', ['true', 'false', 'NULL', 'Błąd'], 'Wielkość liter w danych ma znaczenie. E-maile zapisuj małymi literami.', "SELECT 'Ala@x.pl' = 'ala@x.pl'"),
    27: S('C', 'Co zwróci zapytanie?', ['0.30000000000000004', '0.03', '0.3', '1'], 'Liczby wpisane z kropką są w SQL dokładne (DECIMAL). Błąd pojawia się dopiero w DOUBLE.', 'SELECT 0.1 + 0.2'),
    28: S('A', 'Co zwróci zapytanie?', ['2026', '4', '5', '2026-05'], 'EXTRACT wyciąga jedną część daty. Są też MONTH, DAY i HOUR.', "SELECT EXTRACT(YEAR FROM DATE '2026-05-04')"),
    29: S('C', 'Telefon jest liczbą. Co zwróci zapytanie?', ['012345678', '0', '12345678', 'Błąd'], 'Zera na początku liczba nie pamięta. Telefon i kod pocztowy to teksty.', 'CREATE TABLE k (telefon BIGINT);\nINSERT INTO k VALUES (012345678);\nSELECT telefon FROM k'),
    30: Q('C', 'Jaki typ na telefon?', ['INT', 'BIGINT', 'VARCHAR', 'DECIMAL(9,0)'], 'Bywa z +48, spacjami i zerem na początku. Nikt nie dodaje telefonów.'),
    31: Q('A', 'Jaki typ na kwotę faktury?', ['DECIMAL(12,2)', 'DOUBLE', 'REAL', 'VARCHAR z „zł” na końcu'], 'Dokładnie co do grosza. Walutę zapisz w osobnej kolumnie.'),
    32: Q('A', 'Jaki typ na datę urodzenia?', ['DATE', 'TIMESTAMP', 'INT z wiekiem', 'TIMESTAMP ze strefą czasową'], 'Ze strefą urodziny mogłyby przesunąć się o dzień.'),
    33: Q('D', 'Jaki typ na chwilę złożenia zamówienia w sklepie dla kilku krajów?', ['DATE', 'VARCHAR', 'TIME', 'TIMESTAMP WITH TIME ZONE'], 'Zapisujesz konkretną chwilę, a godzinę pokazujesz według strefy klienta.'),
    34: Q('B', 'new BigDecimal(0.1) i new BigDecimal("0.1"). Czym się różnią?', ['Niczym', 'Pierwszy kopiuje błąd z double', 'Drugi jest wolniejszy', 'Pierwszy zaokrągla do jednej cyfry'], 'Wypisz pierwszy: 0.1000000000000000055…'),
    35: Q('A', 'Czemu nie sklejać daty z tekstem SQL w Javie?', ['Format, cudzysłowy i SQL Injection', 'Baza nie zna dat', 'Daty są tajne', 'Bo daty zajmują zbyt wiele znaków'], 'setObject(1, localDate) przekazuje dzień bez zgadywania formatu.'),
    36: Q('C', '04/05/2026: 4 maja czy 5 kwietnia?', ['Zawsze 4 maja', 'Zawsze 5 kwietnia', 'Zależy od kraju', 'To nie jest poprawna data'], 'Zapis 2026-05-04 rozumieją wszyscy, a do tego dobrze się sortuje.'),
    37: Q('B', 'Kod kreskowy ma zawsze 13 cyfr. Który typ jest dobry?', ['INT', 'CHAR(13)', 'DOUBLE', 'TEXT bez żadnego sprawdzania'], 'Do INT się nie zmieści, a zero na początku by zniknęło.'),
    38: Q('B', 'Nazwisko VARCHAR(20). Co jest ryzykiem?', ['Za wolno', 'Ktoś ma dłuższe i nie założy konta', 'Za dużo miejsca', 'Baza dopisze brakujące litery'], 'VARCHAR(100) zajmie tyle samo dla krótkich nazwisk.'),
    39: Q('A', 'Czy VARCHAR(1000) zajmuje więcej niż VARCHAR(100) dla tekstu „Ala”?', ['Nie, liczy się wpisany tekst', 'Tak, 10 razy', 'Tak, w PostgreSQL', 'Tak, wolne miejsce jest rezerwowane'], 'Miejsce rezerwuje dopiero CHAR, bo dopełnia tekst spacjami do pełnej długości.'),
    40: Q('C', 'Co robi CHAR(10) z tekstem „Ala”?', ['Odrzuca', 'Powtarza go', 'Dopełnia spacjami do 10', 'Zamienia go na wielkie litery'], 'W Javie dostaniesz „Ala” i siedem spacji, więc equals("Ala") da false.'),
    41: Q('D', 'Temperatura z czujnika co sekundę. DOUBLE czy DECIMAL?', ['Tylko DECIMAL', 'VARCHAR', 'INT', 'DOUBLE wystarczy'], 'Pomiar i tak jest przybliżony. Pieniądze to co innego.'),
    42: Q('A', 'Czy porównywać DOUBLE znakiem =?', ['Lepiej sprawdzać małą różnicę', 'Tak, zawsze', 'Tak, w SQL', 'Tak, gdy obie liczby są dodatnie'], 'Dwie drogi do „tego samego” wyniku mogą różnić się na siedemnastym miejscu.'),
    43: Q('C', 'Grosze w BIGINT zamiast DECIMAL. Co trzeba pilnować?', ['Niczego', 'Sortowania', 'Żeby każdy wiedział, że to grosze', 'Żeby liczba miała zawsze osiem cyfr'], 'Nazwa kwota_grosze ratuje przed ceną sto razy za wysoką.'),
    44: Q('D', 'Suma kolumny z PLN i EUR. Co zrobi baza?', ['Przeliczy', 'Odrzuci', 'Poda dwie sumy', 'Doda liczby, jakby to było to samo'], 'Baza nie wie, co znaczy waluta. Użyj GROUP BY waluta.'),
    45: Q('B', 'Serwer w UTC, klient w Polsce kupuje 1 czerwca o 0:30. W którym miesiącu UTC?', ['W czerwcu', 'W maju', 'W obu', 'Zakup się nie zapisze'], 'W UTC jest jeszcze 31 maja, 22:30. Granice raportu licz w polskiej strefie.'),
    46: Q('C', 'Spotkanie za rok o 10:00 w Warszawie. Co zapisać?', ['Samą chwilę UTC', 'Samo „10:00”', 'Datę, godzinę i nazwę strefy', 'Liczbę sekund od dzisiaj'], 'Gdyby zmieniono przepisy o czasie letnim, zapisana chwila UTC wskazałaby 9:00 albo 11:00.'),
    47: Q('C', 'TIMESTAMP bez strefy w bazie. Co trzeba ustalić w zespole?', ['Kolor', 'Długość', 'W jakiej strefie są godziny', 'Kto wpisuje daty do tabeli'], 'Bez tego połowa kodu założy UTC, a połowa czas polski.'),
    48: Q('C', 'Dwa zdarzenia zapisane o 2:30 w noc zmiany czasu na zimowy. Co je odróżni?', ['Nic', 'Nazwa', 'Przesunięcie +02 albo +01', 'Kolejność alfabetyczna opisów'], 'Tej nocy godzina 2:30 występuje dwa razy.'),
    49: Q('A', 'Czy hasło trzymać w VARCHAR?', ['Skrót hasła tak, samo hasło nigdy', 'Tak, wprost', 'Tak, w CHAR(8)', 'Tak, jeśli kolumna ma trudną nazwę'], 'Skrót BCrypt ma 60 znaków. Zostaw zapas, np. 100.'),
    50: Q('A', 'Numer karty płatniczej w Twojej bazie?', ['Nie trzymaj, użyj operatora płatności', 'BIGINT', 'VARCHAR(16)', 'DECIMAL(16,0) z indeksem'], 'Operator daje bezpieczny numer zastępczy, a Ty masz dużo mniej wymagań PCI DSS do spełnienia.'),
    51: Q('A', 'Kiedy JSON w kolumnie ma sens?', ['Gdy budowa danych bywa różna i rzadko po nich szukasz', 'Zawsze', 'Dla cen', 'Gdy nie chcesz tworzyć żadnych tabel'], 'Przykład: ustawienia ekranu albo odpowiedź z obcego API do wglądu.'),
    52: Q('D', 'Cena i nazwa w JSON zamiast w kolumnach. Co tracisz?', ['Nic', 'Miejsce', 'Kopię', 'Typy, NOT NULL i proste sumowanie'], 'Baza nie zatrzyma ceny „drogo” ukrytej w środku.'),
    53: Q('C', 'SMALLINT mieści do…', ['255', '1000', '32 767', 'dwóch miliardów z kawałkiem'], 'Dla liczby sztuk w dużym magazynie to może być za mało.'),
    54: Q('D', 'Tabela zdarzeń rośnie o 10 mln dziennie, id to INT. Kiedy się skończy?', ['Nigdy', 'Za tydzień', 'Za 10 lat', 'Za około 7 miesięcy'], '2147 mln / 10 mln to około 215 dni. Od razu wybierz BIGINT.'),
    55: Q('A', 'Baza ma BIGINT, a w Javie czytasz getInt(). Co się stanie przy dużej liczbie?', ['Wyjątek albo zła wartość', 'Nic', 'Liczba zmieni się w tekst', 'Java sama zamieni typ zmiennej'], 'Używaj getLong(). Typ musi pasować po obu stronach.'),
    56: Q('B', 'getInt("sztuk"), a w bazie jest NULL. Co dostaniesz?', ['null', '0', 'wyjątek', '-1'], 'Zero wygląda jak prawdziwa liczba. Użyj getObject("sztuk", Integer.class).'),
    57: Q('C', 'Status „oplacone” jako VARCHAR. Jak zatrzymać literówkę „oplacoen”?', ['Komentarzem', 'Większym limitem', 'CHECK (status IN (…)) albo ENUM', 'Sortowaniem po kolumnie status'], 'W Javie dołóż enum, wtedy pomyłki nie przepuści już kompilator.'),
    58: Q('D', 'Dochodzi nowy status. Co jest łatwiejsze do zmiany?', ['Nic', 'Usunięcie tabeli', 'Nowa baza', 'CHECK lub tabela statusów'], 'Typ ENUM w bazie też można rozszerzyć, ale usunięcie wartości bywa trudne.'),
    59: Q('D', 'Zmieniasz typ kolumny w tabeli z 200 mln wierszy. Na co uważać?', ['Na nazwę', 'Na kolor', 'Na nic', 'Może przepisać całą tabelę i ją zablokować'], 'Bezpieczniej: nowa kolumna, kopiowanie partiami i przełączenie.'),
    60: Q('B', 'Kolumna tekstowa z liczbami, a jedna wartość to „M”. Co zrobi zmiana typu na INT?', ['Zamieni M na 0', 'Zgłosi błąd', 'Usunie wiersz', 'Zostawi M w kolumnie liczbowej'], 'Najpierw znajdź takie wiersze i zdecyduj, co z nimi.'),
    61: Q('B', 'Dlaczego WHERE CAST(rozmiar AS INT) = 39 może być wolne?', ['CAST kasuje dane', 'Zwykły indeks na tekście nie pomoże', 'INT jest wolny', 'Zapytanie wykonuje się dwa razy'], 'Baza musi przeliczyć każdy wiersz. Lepiej poprawić typ kolumny.'),
    62: Q('D', 'WHERE EXTRACT(YEAR FROM kiedy) = 2026 na dużej tabeli. Co lepsze?', ['LIKE \'2026%\'', 'Pętla w Javie', 'Osobna tabela', 'kiedy >= \'2026-01-01\' AND kiedy < \'2027-01-01\''], 'Zakres może użyć indeksu, a funkcja na kolumnie zwykle nie.'),
    63: Q('D', 'Rozmiar buta 39,5. Jaki typ?', ['INT', 'DATE', 'BOOLEAN', 'DECIMAL(3,1)'], 'Od 0 do 99,9 z jednym miejscem po przecinku.'),
    64: Q('D', 'Procent rabatu: 0–100. Jak go zapisać?', ['DOUBLE', 'VARCHAR „15%”', 'INT bez ograniczeń', 'DECIMAL(5,2) z CHECK od 0 do 100'], 'Sam typ przepuściłby -20 albo 500, bo sprawdza liczbę cyfr, a nie sens.'),
    65: Q('D', 'Kolumna rabat = 0.15 czy 15?', ['Zawsze 15', 'Zawsze 0.15', 'Obie naraz', 'Dowolnie, byle jedno i z jasną nazwą'], 'Najgorsza jest tabela, w której są obie wersje. Nazwa rabat_procent usuwa wątpliwość.'),
    66: Q('D', 'Zdjęcie 5 MB w kolumnie BLOB. Główny minus?', ['Nie zapisze się', 'Straci kolory', 'Zmieni nazwę', 'Rośnie baza i każda kopia zapasowa'], 'Zwykle plik leży w magazynie, a w bazie jego nazwa.'),
    67: Q('A', 'Adres IP w PostgreSQL. Najlepszy typ?', ['inet', 'INT', 'DATE', 'DOUBLE PRECISION'], 'Rozumie IPv4, IPv6 i podsieci. W innych bazach wystarczy VARCHAR(45).'),
    68: Q('A', 'Współrzędne sklepu 52.2297, 21.0122. Jaki typ?', ['DECIMAL(9,6)', 'INT', 'VARCHAR', 'DATE'], 'Sześć miejsc to dokładność około 10 cm. Do szukania w okolicy jest PostGIS.'),
    69: Q('C', 'Emoji w nazwie zapisuje się w MySQL jako błąd. Czemu?', ['Za krótka kolumna', 'Brak indeksu', 'Stare kodowanie utf8 zamiast utf8mb4', 'MySQL nie zapisuje żadnych znaków'], 'Tamto „utf8” mieści najwyżej 3 bajty na znak, a emoji ma 4.'),
    70: Q('A', 'Data „9999-12-31” jako „bezterminowo”. Co o tym myślisz?', ['Lepszy NULL z jasnym znaczeniem', 'Świetnie', 'Tak każe SQL', 'Lepszy byłby rok 3000'], 'Magiczna data psuje obliczenia, np. liczbę dni do końca.'),
    71: Q('B', 'Dwie kolumny: czy_oplacone i oplacono. Która wystarczy?', ['Pierwsza', 'Druga, puste znaczy nie', 'Obie są konieczne', 'Żadna, wystarczy kwota zamówienia'], 'Z daty odczytasz też „czy”. Dwie kolumny mogą sobie zaprzeczyć.'),
    72: Q('C', 'CURRENT_TIMESTAMP w DEFAULT. Co daje?', ['Szyfrowanie', 'Czas usunięcia', 'Czas zapisu bez pracy aplikacji', 'Zmianę czasu przy każdym odczycie'], 'Działa też przy ręcznym INSERT. Czas zmiany trzeba ustawiać osobno.'),
    73: Q('C', 'Dwa komputery mają zegary różne o 3 sekundy. Czyj czas zapisać?', ['Średni', 'Dowolny', 'Jednego źródła, np. bazy', 'Tego komputera, który ma więcej pamięci'], 'Inaczej odpowiedź może mieć datę wcześniejszą niż pytanie.'),
    74: Q('A', 'Wagę podajesz w kg, a drugi program w gramach. Co ratuje?', ['Jednostka w nazwie kolumny', 'Większy typ', 'Indeks', 'Zaokrąglenie obu wartości do pełnych'], 'waga_g albo waga_kg. Baza nie sprawdza jednostek.'),
    75: Q('C', 'Czym REAL różni się od DOUBLE?', ['Jest dokładny', 'Trzyma tekst', 'Ma mniej cyfr', 'Działa wyłącznie dla liczb dodatnich'], 'REAL pamięta około 7 cyfr, a DOUBLE około 15.'),
    76: Q('A', 'Suma 10 000 cen w DOUBLE różni się o grosz od faktury. Co zrobić?', ['Zmienić typ na DECIMAL', 'Dodać grosz ręcznie', 'Zaokrąglić fakturę', 'Sumować ceny w innej kolejności'], 'Drobne błędy się sumują. Doklejanie grosza tylko ukryje problem.'),
    77: Q('B', 'Podatek od trzech pozycji: zaokrąglać każdą czy sumę?', ['Losowo', 'Według reguły ustalonej z księgowością', 'Zawsze w dół', 'Nigdy nie zaokrąglać kwot na fakturze'], 'Obie drogi mogą różnić się o grosz. Ważne, by wszędzie była ta sama.'),
    78: Q('A', '100 zł na trzy osoby. Jak zapisać części?', ['33.34, 33.33, 33.33', '33.33 trzy razy', '33.333 trzy razy', '34 zł, 34 zł i 32 zł bez wyjaśnienia'], 'Brakujący grosz trzeba komuś dodać, żeby suma się zgadzała.'),
    79: Q('B', 'Sortowanie słów „łąka”, „lampa”, „zebra”. Od czego zależy miejsce „ł”?', ['Od długości', 'Od ustawienia języka (collation)', 'Od indeksu', 'Od kolejności dodania do tabeli'], 'Bez polskich reguł „ł” może trafić za „z”.'),
    80: Q('A', 'Pole liczby dzieci: puste czy 0?', ['Puste: nie wiemy, 0: nie ma', 'To samo', 'Zawsze 0', 'Zawsze -1, gdy nie ma odpowiedzi'], 'Średnia liczona z zer i z braków da różne wyniki.'),
    81: Q('B', 'Formularz wysyła pusty tekst w polu daty. Co zrobić przed zapisem?', ['Wstawić 1970-01-01', 'Zamienić na null', 'Zapisać spację', 'Wstawić dzisiejszą datę bez pytania'], 'Pusty tekst to nie data, więc baza by go odrzuciła.'),
    82: Q('A', 'Które zapytanie znajdzie dzisiejsze zamówienia?', ['kiedy >= CURRENT_DATE AND kiedy < CURRENT_DATE + 1', 'kiedy = CURRENT_DATE', 'kiedy LIKE CURRENT_DATE', 'kiedy > CURRENT_TIMESTAMP'], 'Znak = trafi tylko w północ, bo kolumna ma też godzinę.'),
    83: Q('C', 'Kolumna opis: VARCHAR(255) „bo zawsze tak robimy”. Skąd ta liczba?', ['To maksimum SQL', 'Wymóg Javy', 'Ślad dawnych ograniczeń baz', 'Najszybsza długość tekstu na dysku'], 'Dziś wybierz limit z powodu: tyle znaków przyjmie etykieta, formularz lub reguła.'),
    84: Q('D', 'Gdzie jeszcze sprawdzić długość tekstu poza bazą?', ['Nigdzie', 'W CSS', 'W nazwie pliku', 'W aplikacji, by dać ładny komunikat'], 'Baza to ostatnia ochrona. Klient powinien zobaczyć „najwyżej 100 znaków”.'),
    85: Q('C', 'LocalDateTime zapisany do TIMESTAMP WITH TIME ZONE. Co się dzieje?', ['Błąd zawsze', 'Nic', 'Dokleja się strefa sesji, może niewłaściwa', 'Baza zapyta użytkownika o strefę'], 'Zapisuj OffsetDateTime, wtedy niczego nie trzeba zgadywać.'),
    86: Q('C', 'W Hibernate pole ceny to double. Jaki typ kolumny powstanie domyślnie?', ['DECIMAL', 'INT', 'Przybliżony, jak DOUBLE', 'VARCHAR z dwoma miejscami'], 'Zmień pole na BigDecimal i ustaw precision oraz scale.'),
    87: Q('C', 'Test porównuje 79.9 z bazy z 79.90 przez equals() na BigDecimal. Wynik?', ['Równe', 'Wyjątek', 'Różne, bo mają inną liczbę miejsc', 'Zależy od wersji bazy danych'], 'Użyj compareTo() == 0. Metoda equals() porównuje też zapis.'),
    88: Q('D', 'Ile miejsc po przecinku ma mieć kurs waluty?', ['0', '2', 'Dowolnie', 'Więcej niż kwota, np. 6'], 'Zaokrąglij dopiero wynik. Wcześniejsze obcięcie kursu daje różnice w złotówkach.'),
    89: Q('A', 'Jaki typ na wynik ankiety 1–5?', ['SMALLINT z CHECK 1–5', 'VARCHAR', 'DOUBLE', 'BIGINT bez żadnego ograniczenia'], 'Bez CHECK ktoś zapisze 11 i popsuje średnią.'),
    90: Q('D', 'Kolumna wartosc VARCHAR na liczby, daty i teksty naraz. Skutek?', ['Elastyczność bez wad', 'Szybkość', 'Mniej kodu', 'Brak kontroli, złe sortowanie, ciągłe CAST'], 'To worek na wszystko. Użyj osobnych kolumn albo tabel.'),
    91: Q('D', 'Rekrutacja: „czemu nie double dla pieniędzy?”', ['Bo jest wolny', 'Bo zajmuje więcej', 'Bo nie ma go w SQL', 'Bo ułamki dziesiętne zapisuje w przybliżeniu'], 'Podaj przykład 0.1 + 0.2 i powiedz o DECIMAL oraz BigDecimal z tekstu.'),
    92: Q('A', 'Rekrutacja: „jak zapiszesz czas zdarzenia?”', ['Chwilę ze strefą, a pokazuję w strefie klienta', 'Tekstem', 'Czasem lokalnym serwera', 'Samą datą, bo godzina nie ma znaczenia'], 'Dodaj wyjątek: przyszłe spotkania potrzebują nazwy strefy.'),
    93: Q('D', 'Rekrutacja: „VARCHAR czy CHAR?”', ['Zawsze CHAR', 'Bez różnicy', 'Zawsze VARCHAR(255)', 'VARCHAR, a CHAR dla stałej długości, np. waluty'], 'Wspomnij o spacjach dopełnianych przez CHAR.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['BETWEEN z datami obejmuje cały ostatni dzień', 'DECIMAL liczy dokładnie', 'Tekst „10” stoi przed „9”', 'BIGINT to w Javie long'], 'Dla kolumny z godziną ostatni dzień kończy się na północy.'),
    95: Q('D', 'Co sprawdzisz najpierw w typach cudzego schematu?', ['VARCHAR i CHAR', 'Długość nazw', 'Kolejność', 'Pieniądze i daty'], 'Tu pomyłki kosztują najwięcej i najtrudniej je potem odwrócić.'),
    96: Q('B', '„Suma na ekranie to 0,30000000000000004”. Co podejrzewasz?', ['Zły CSS', 'double po drodze', 'Za długą kolumnę', 'Błąd w przeglądarce klienta'], 'Baza mogła mieć DECIMAL, a Java i tak zamieniła go na double.'),
    97: Q('B', '„Rozmiary na liście: 10, 41, 9”. Co podejrzewasz?', ['Brak danych', 'Liczby zapisane jako tekst', 'Zły JOIN', 'Losową kolejność wierszy w bazie'], 'Porządek jest alfabetyczny, a nie losowy.'),
    98: Q('B', 'Wybierz najlepszy zapis płatności.', ['kwota DOUBLE', 'kwota DECIMAL(12,2), waluta CHAR(3)', 'kwota VARCHAR(20)', 'kwota INT, waluta domyślna w głowie zespołu'], 'Liczba bez waluty nic nie mówi, a DOUBLE dokłada błędy zaokrągleń.'),
    99: Q('B', 'Kiedy wybrać TEXT zamiast VARCHAR(n)?', ['Dla kodu waluty', 'Gdy nie ma sensownego limitu, np. treść artykułu', 'Dla dat', 'Gdy tekst ma być krótszy niż 3 znaki'], 'Limit rozmiaru i tak sprawdź w aplikacji, żeby nikt nie wysłał 100 MB.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Wszystko zmieści się w VARCHAR', 'Typ zatrzymuje złe dane, zanim trafią do tabeli', 'Typy są ważne tylko w Javie', 'Pieniądze najlepiej trzymać w REAL'], 'Dobrze dobrany typ to mniej sprawdzania w kodzie.'),
  },
  grafiki: [
    { plik: 'q-tekst', pytania: [11, 60, 97], svg: ['tabele', { title: 'ORDER BY rozmiar',
      alt: 'Rozmiary jako tekst układają się 10, 41, 9. Jako liczby układają się 9, 10, 41.',
      tables: [{ name: 'VARCHAR: jak słowa', cols: ['nazwa', 'rozmiar'], rows: [['kapcie', "'10'"], ['sandaly', "'41'"], ['kalosze', "'9'"]], tone: 'no', mark: { 2: 'no' } }, { name: 'INT: jak liczby', cols: ['nazwa', 'rozmiar'], rows: [['kalosze', 9], ['kapcie', 10], ['sandaly', 41]], tone: 'ok', mark: { 0: 'ok' } }], arrow: 'zmień typ', note: 'Słowa porównuje się od pierwszego znaku: 1 jest przed 9.' }] },
    { plik: 'q-maj', pytania: [17, 18, 82, 94], svg: ['osCzasu', { title: 'Gdzie kończy się maj?',
      alt: 'Wizyty 1 maja o 9, 31 maja o północy i 31 maja o 14. BETWEEN do 31 maja obejmuje dwie pierwsze. Zakres do 1 czerwca wyłącznie obejmuje wszystkie trzy.',
      actors: ['wizyty', 'do 05-31', '< 06-01'], steps: [{ who: 0, text: '1.05 9:00', tone: 'net' }, { who: 0, text: '31.05 0:00', tone: 'net' }, { who: 1, text: 'tu koniec', tone: 'no' }, { who: 0, text: '31.05 14:00', tone: 'host' }, { who: 2, text: 'tu koniec', tone: 'ok' }], note: 'Zapis „2026-05-31” znaczy północ, czyli sam początek tego dnia.' }] },
    { plik: 'q-decimal', pytania: [9, 13, 14], svg: ['tabele', { title: 'DECIMAL(5,2): trzy cyfry, przecinek, dwie cyfry',
      alt: 'Wartość 19.99 zapisze się bez zmian. 19.999 zmieni się w 20.00. 999.99 to największa wartość. 1000 zostanie odrzucone.',
      tables: [{ name: 'co się stanie?', cols: ['wpisujesz', 'w bazie', 'uwaga'], rows: [['19.99', '19.99', 'bez zmian'], ['19.999', '20.00', 'cicho zaokrąglone'], ['999.99', '999.99', 'największa'], ['1000', 'błąd', 'cztery cyfry z przodu']], mark: { 1: 'host', 3: 'no' } }], note: 'Zaokrąglenie jest ciche, więc zrób je świadomie w Javie.' }] },
    { plik: 'q-strefa', pytania: [25, 33, 45, 92], svg: ['warstwy', { title: 'Jedna chwila, różne zegary',
      alt: 'Zakup 31 maja o 22:30 UTC to w Londynie 23:30 tego samego dnia, a w Warszawie 1 czerwca 0:30.',
      rows: [{ name: 'UTC', desc: '31 maja, 22:30', tag: 'maj', tone: 'net' }, { name: 'Londyn', desc: '31 maja, 23:30', tag: 'maj', tone: 'net' }, { name: 'Warszawa', desc: '1 czerwca, 0:30', tag: 'czerwiec', tone: 'host' }], note: 'Zapisz chwilę. Dzień i miesiąc policz w strefie, dla której robisz raport.' }] },
    { plik: 'q-double', pytania: [4, 76, 91], svg: ['warstwy', { title: '0.1 + 0.2 na dwa sposoby',
      alt: 'W DOUBLE 0.1 jest zapisane jako 0.1000000000000000055, a suma to 0.30000000000000004. W DECIMAL wszystko jest dokładne i suma to 0.3.',
      rows: [{ name: 'DOUBLE: 0.1', desc: 'naprawdę 0.1000000000000000055…', tag: 'prawie', tone: 'no' }, { name: 'DOUBLE: suma', desc: '0.30000000000000004', tag: 'nie 0.3', tone: 'no' }, { name: 'DECIMAL: 0.1', desc: 'cyfra po cyfrze: 0 , 1', tag: 'dokładnie', tone: 'ok' }, { name: 'DECIMAL: suma', desc: '0.3', tag: 'równo 0.3', tone: 'ok' }], note: 'Jedna taka różnica jest niewidoczna. Tysiąc różnic daje grosz.' }] },
  ],
};
