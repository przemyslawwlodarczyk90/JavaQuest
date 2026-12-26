// 08/07 normalizacja: powtorki, trzy klopoty, 1NF-3NF, rozbijanie arkusza, wykrywanie zaleznosci, swiadome kopie
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const plaska = tab('zakupy', 'nr INT, klient VARCHAR(20), miasto VARCHAR(20), produkt VARCHAR(20)', [[1, 'Ala', 'Radom', 'kalosze'], [2, 'Ala', 'Radom', 'szal'], [3, 'Olek', 'Kielce', 'szal']]);
const rozjazd = tab('zakupy', 'nr INT, klient VARCHAR(20), miasto VARCHAR(20)', [[1, 'Ala', 'Radom'], [2, 'Ala', 'Lublin'], [3, 'Olek', 'Kielce'], [4, 'Olek', 'Kielce']]);
const arkusz = `CREATE TABLE arkusz (nr INT, klient VARCHAR(20), email VARCHAR(20), produkt VARCHAR(20), cena INT, sztuk INT);
INSERT INTO arkusz VALUES (1, 'Ala', 'ala@x.pl', 'kalosze', 80, 1), (1, 'Ala', 'ala@x.pl', 'szal', 45, 2), (2, 'Olek', 'olek@x.pl', 'szal', 45, 1), (3, 'Ala', 'ala@x.pl', 'kapcie', 30, 1);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sklep prowadzi sprzedaż w jednym arkuszu. Adres Ali jest w nim w 40 wierszach. Ala się przeprowadza, ktoś poprawia 39 z nich i nikt już nie wie, gdzie wysłać paczkę. Normalizacja to układ tabel, w którym każdy fakt jest zapisany raz.' },
    { naglowek: 'Po co normalizować dane', nowyNaglowek: 'Trzy kłopoty jednego arkusza', tekst: '- Zmiana: ten sam adres trzeba poprawić w wielu miejscach.\n- Dodawanie: nowego produktu nie zapiszesz, dopóki ktoś go nie kupi.\n- Usuwanie: kasujesz jedyne zamówienie i razem z nim znika klient.\n\nŹródło wszystkich trzech jest jedno: kilka różnych rzeczy w jednym wierszu.' },
    { naglowek: 'Normalizacja jako porządkowanie biura z jednym oryginałem dokumentu', nowyNaglowek: 'Jeden numer na lodówce', tekst: 'Numer do hydraulika zapisany na dziesięciu karteczkach w całym domu? Gdy się zmieni, któraś zostanie stara. Lepiej jedna kartka na lodówce, a wszędzie indziej: „patrz lodówka”. W bazie „patrz” to klucz obcy.' },
    { naglowek: '1NF, 2NF, 3NF w skrócie', nowyNaglowek: 'Trzy stopnie porządku', tekst: 'Nazwy 1NF, 2NF i 3NF brzmią groźnie, ale to trzy proste pytania:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Od czego zależy ta kolumna?',
      alt: 'Pierwsza postać: w komórce jest jedna wartość. Druga: kolumna zależy od całego klucza, a nie od jego części. Trzecia: kolumna zależy od klucza, a nie od innej zwykłej kolumny.',
      rows: [{ name: '1NF', desc: 'czy w komórce jest jedna wartość?', tag: 'bez list', tone: 'net' }, { name: '2NF', desc: 'czy zależy od całego klucza?', tag: 'nie od połowy', tone: 'vio' }, { name: '3NF', desc: 'czy zależy tylko od klucza?', tag: 'bez pośredników', tone: 'ok' }], note: 'Zależy znaczy: znasz klucz, więc znasz wartość. Tak jak kod pocztowy wyznacza pocztę.' }] } },
    { naglowek: 'Zły projekt: duplikacja danych klienta i produktu', nowyNaglowek: 'Źle: wszystko w każdym wierszu', tekst: 'Klient, produkt i zakup to trzy różne rzeczy, a są w jednym wierszu:', kod: `CREATE TABLE arkusz (
    nr      INT,             -- zamówienie
    klient  VARCHAR(50),     -- powtarza się w każdym zakupie Ali
    email   VARCHAR(50),
    produkt VARCHAR(50),     -- powtarza się w każdym zakupie szala
    cena    DECIMAL(10,2),
    sztuk   INT
);

UPDATE arkusz SET email = 'nowy@x.pl' WHERE klient = 'Ala';
-- 40 wierszy, a do tego każda inna Ala w tabeli` },
    { naglowek: 'Lepszy projekt: users / products / orders / order_items', nowyNaglowek: 'Dobrze: każda rzecz osobno', tekst: 'Zmiana e-maila to teraz jeden wiersz:', kod: `CREATE TABLE klienci (
    id INT PRIMARY KEY, imie VARCHAR(50) NOT NULL, email VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE produkty (
    id INT PRIMARY KEY, nazwa VARCHAR(50) NOT NULL, cena DECIMAL(10,2) NOT NULL
);
CREATE TABLE zamowienia (
    nr INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id)
);
CREATE TABLE pozycje (
    zamowienie_nr INT NOT NULL REFERENCES zamowienia (nr),
    produkt_id    INT NOT NULL REFERENCES produkty (id),
    sztuk         INT NOT NULL,
    cena_zakupu   DECIMAL(10,2) NOT NULL,        -- to nie powtórka: cena z tamtego dnia
    PRIMARY KEY (zamowienie_nr, produkt_id)
);` },
    { naglowek: 'Jak znormalizować istniejący, zły schemat', nowyNaglowek: 'Jak rozbić stary arkusz?', tekst: 'Dane przenoś, zanim cokolwiek usuniesz:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Z arkusza do czterech tabel',
      alt: 'Znajdź rzeczy, sprawdź sprzeczne wartości, przenieś unikalne klientów i produkty, przenieś zakupy z numerami, porównaj sumy.',
      steps: [{ code: 'rzeczy', lines: ['klient, produkt,', 'zamówienie'], tone: 'net' }, { code: 'sprzeczne?', lines: ['dwa e-maile', 'jednej osoby'], tone: 'host' }, { code: 'DISTINCT', lines: ['każdy klient', 'jeden raz'], tone: 'vio' }, { code: 'JOIN', lines: ['imię zamień', 'na numer'], tone: 'vio' }, { code: 'sumy', lines: ['stara i nowa', 'muszą się zgodzić'], tone: 'ok' }], note: 'Stary arkusz usuń dopiero wtedy, gdy zgadzają się liczby wierszy i kwoty.' }] } },
    { naglowek: 'Weryfikacja: dane fizycznie istnieją raz', nowyNaglowek: 'Praktyka: szukanie powtórek i sprzeczności', tekst: 'Te zapytania pokażą, czy fakt jest zapisany w kilku wersjach:', kod: `-- klient z dwoma różnymi e-mailami
SELECT klient, COUNT(DISTINCT email)
FROM arkusz
GROUP BY klient
HAVING COUNT(DISTINCT email) > 1;

-- czy produkt zawsze ma tę samą cenę? (cena zależy od produktu)
SELECT produkt, MIN(cena), MAX(cena)
FROM arkusz
GROUP BY produkt
HAVING MIN(cena) <> MAX(cena);

-- czy po rozbiciu nic nie zginęło
SELECT (SELECT SUM(sztuk * cena) FROM arkusz)
     - (SELECT SUM(sztuk * cena_zakupu) FROM pozycje);      -- ma być 0` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Arkusz Excela, który przez pięć lat „jakoś działał”.\n- Dwa ekrany pokazują dwa różne adresy tej samej osoby.\n- „Usunęliśmy testowe zamówienie i zniknął produkt”.\n- Raport, w którym jest „Radom”, „radom” i „Radom ”.\n- Pytanie na rozmowie: „co to jest trzecia postać normalna?”' },
    { naglowek: 'Pułapka: nadmierna normalizacja kosztem wydajności', nowyNaglowek: 'Pułapki', tekst: '- Cena w pozycji zamówienia wygląda jak powtórka, a jest historią.\n- `SELECT DISTINCT klient, email` da dwa wiersze, gdy e-maile się różnią.\n- Scalanie po imieniu: dwie różne Ale staną się jedną.\n- Rozbijanie wszystkiego: tabela „imiona” niczego nie poprawia.\n- Kopia dla szybkości, której nikt nie odświeża.\n- Usunięcie arkusza przed porównaniem sum.' },
    { naglowek: 'Nadmierne rozbicie prostej, stałej listy słownikowej', nowyNaglowek: 'Za dużo: tabela na każde słowo', tekst: 'Trzy stałe słowa, a już dwa dodatkowe łączenia:', kod: `CREATE TABLE stany  (id INT PRIMARY KEY, nazwa VARCHAR(20));     -- nowe, oplacone, wyslane
CREATE TABLE imiona (id INT PRIMARY KEY, imie  VARCHAR(50));

SELECT z.nr, s.nazwa, i.imie
FROM zamowienia z
JOIN stany s   ON s.id = z.stan_id
JOIN klienci k ON k.id = z.klient_id
JOIN imiona i  ON i.id = k.imie_id;` },
    { naglowek: 'Naprawa: prosty CHECK zamiast osobnej tabeli dla stałej listy', nowyNaglowek: 'W sam raz', tekst: 'Imię to cecha klienta, a trzy stałe słowa wystarczy sprawdzić:', kod: `CREATE TABLE zamowienia (
    nr        INT PRIMARY KEY,
    klient_id INT NOT NULL REFERENCES klienci (id),
    stan      VARCHAR(20) NOT NULL
        CHECK (stan IN ('nowe', 'oplacone', 'wyslane'))
);

SELECT z.nr, z.stan, k.imie
FROM zamowienia z
JOIN klienci k ON k.id = z.klient_id;` },
    { naglowek: 'Kiedy normalizować w pełni, a kiedy świadomie denormalizować', nowyNaglowek: 'Kiedy powtórka jest w porządku?', tekst: '- Opisuje przeszłość: cena i adres z dnia zakupu.\n- Raport czyta miliony wierszy, a wystarczą dane z nocy: osobna tabela z podsumowaniem.\n- Pomiar pokazał, że zapytanie jest wolne, a indeks nie pomógł.\n\nZa każdym razem zapisz, gdzie jest oryginał i kto odświeża kopię.' },
    { naglowek: 'Podsumowanie', nowyNaglowek: 'Ściąga', tekst: 'Każdy fakt zapisz raz. Kolumna ma zależeć od klucza, całego klucza i tylko od klucza:', kod: `1NF   jedna wartość w komórce            telefony = '111,222'          osobna tabela
2NF   zależy od całego klucza            (zamowienie, produkt): nazwa   do produktów
3NF   nie zależy od zwykłej kolumny      klient_id, email klienta       do klientów

kłopot przy zmianie      jeden fakt w wielu wierszach
kłopot przy dodawaniu    nie ma gdzie zapisać produktu bez zakupu
kłopot przy usuwaniu     z zakupem znika jedyna wiadomość o kliencie

szukaj sprzeczności      GROUP BY klient HAVING COUNT(DISTINCT email) > 1
kopia jest w porządku    gdy opisuje przeszłość albo ma właściciela i odświeżanie` },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'W arkuszu zakupów zmień e-mail Ali, ale tylko w jednym wierszu, jak zrobiłby to człowiek. Pokaż sprzeczność.', hint: 'COUNT(DISTINCT email) dla klienta powinno być 1.', solution: P(arkusz, `db.run("UPDATE arkusz SET email = 'nowa@x.pl' WHERE nr = 3");
db.show("SELECT klient, COUNT(DISTINCT email) AS wersji FROM arkusz GROUP BY klient ORDER BY klient"); // Ala 2, Olek 1
db.show("SELECT DISTINCT email FROM arkusz WHERE klient = 'Ala' ORDER BY email");                       // na który wysłać?`) },
    2: { prompt: 'Pokaż dwa inne kłopoty arkusza: dopisz produkt, którego nikt nie kupił, i usuń jedyne zamówienie Olka.', hint: 'Produkt bez zakupu wymaga pustych pól. Po usunięciu policz, ile wiemy o Olku.', solution: P(arkusz.replace('nr INT,', 'nr INT NOT NULL,'), `System.out.println("beret bez zakupu: " + db.attempt("INSERT INTO arkusz (produkt, cena) VALUES ('beret', 20)")); // odrzucone, kod 23502
System.out.println("usunięte: " + db.change("DELETE FROM arkusz WHERE nr = 2"));                                      // 1
db.show("SELECT COUNT(*) AS wierszy_olka FROM arkusz WHERE klient = 'Olek'"); // 0, zniknął też jego e-mail`) },
    3: { prompt: 'Rozbij arkusz na klientów, produkty, zamówienia i pozycje. Przenieś dane i sprawdź, że suma sprzedaży się nie zmieniła.', hint: 'INSERT … SELECT DISTINCT dla klientów i produktów, a numery przez JOIN po e-mailu i nazwie.', solution: P(arkusz, `db.run("""
        CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(20) NOT NULL, email VARCHAR(20) NOT NULL UNIQUE);
        CREATE TABLE produkty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20) NOT NULL UNIQUE, cena INT NOT NULL);
        CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id));
        CREATE TABLE pozycje (zamowienie_nr INT REFERENCES zamowienia (nr), produkt_id INT REFERENCES produkty (id), sztuk INT NOT NULL, cena_zakupu INT NOT NULL, PRIMARY KEY (zamowienie_nr, produkt_id));
        INSERT INTO klienci (imie, email) SELECT DISTINCT klient, email FROM arkusz;
        INSERT INTO produkty (nazwa, cena) SELECT produkt, MAX(cena) FROM arkusz GROUP BY produkt;
        INSERT INTO zamowienia SELECT DISTINCT a.nr, k.id FROM arkusz a JOIN klienci k ON k.email = a.email;
        INSERT INTO pozycje SELECT a.nr, p.id, a.sztuk, a.cena FROM arkusz a JOIN produkty p ON p.nazwa = a.produkt""");
db.show("SELECT (SELECT COUNT(*) FROM klienci) AS klientow, (SELECT COUNT(*) FROM produkty) AS produktow, (SELECT COUNT(*) FROM zamowienia) AS zamowien, (SELECT COUNT(*) FROM pozycje) AS pozycji"); // 2 3 3 4
db.show("SELECT (SELECT SUM(cena * sztuk) FROM arkusz) AS stara_suma, (SELECT SUM(cena_zakupu * sztuk) FROM pozycje) AS nowa_suma"); // 245 | 245`) },
    4: { prompt: 'Z rozbitych tabel odtwórz widok starego arkusza, żeby stary raport działał bez zmian.', hint: 'CREATE VIEW z trzema JOIN.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), email VARCHAR(20));
CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20));
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT REFERENCES klienci);
CREATE TABLE pozycje (nr INT REFERENCES zamowienia, produkt_id INT REFERENCES produkty, sztuk INT, cena INT);
INSERT INTO klienci VALUES (1, 'Ala', 'ala@x.pl'); INSERT INTO produkty VALUES (1, 'kalosze'), (2, 'szal');
INSERT INTO zamowienia VALUES (1, 1); INSERT INTO pozycje VALUES (1, 1, 1, 80), (1, 2, 2, 45);`, `db.run("CREATE VIEW arkusz AS SELECT z.nr, k.imie AS klient, k.email, p.nazwa AS produkt, x.cena, x.sztuk FROM pozycje x JOIN zamowienia z ON z.nr = x.nr JOIN klienci k ON k.id = z.klient_id JOIN produkty p ON p.id = x.produkt_id");
db.show("SELECT * FROM arkusz ORDER BY produkt");
db.run("UPDATE klienci SET email = 'nowa@x.pl' WHERE id = 1"); // jeden wiersz
db.show("SELECT DISTINCT email FROM arkusz"); // nowa@x.pl we wszystkich zakupach`) },
    5: { prompt: 'Sprawdź na danych, czy miasto zależy od kodu pocztowego, a cena od produktu. Napisz ogólną metodę dla dwóch kolumn.', hint: 'Zależy, gdy każda wartość pierwszej ma dokładnie jedną wartość drugiej.', solution: P(`CREATE TABLE dane (kod VARCHAR(6), miasto VARCHAR(20), produkt VARCHAR(20), cena INT);
INSERT INTO dane VALUES ('26-600', 'Radom', 'szal', 45), ('26-600', 'Radom', 'kapcie', 30), ('25-001', 'Kielce', 'szal', 40), ('26-601', 'Radom', 'kapcie', 30);`, `System.out.println("kod wyznacza miasto: " + determines(db, "kod", "miasto"));     // true
System.out.println("miasto wyznacza kod: " + determines(db, "miasto", "kod"));     // false, Radom ma dwa kody
System.out.println("produkt wyznacza cenę: " + determines(db, "produkt", "cena")); // false, szal kosztował 45 i 40
// Dane mogą obalić zależność, ale jej nie dowodzą. Ostatnie słowo ma ktoś, kto zna firmę.`, `static boolean determines(Db db, String from, String to) throws SQLException {
    String sql = "SELECT COUNT(*) FROM (SELECT " + from + " FROM dane GROUP BY " + from + " HAVING COUNT(DISTINCT " + to + ") > 1) x"; // stałe nazwy z kodu
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        rows.next();
        return rows.getInt(1) == 0;
    }
}

`) },
    6: { prompt: 'Pozycja (zamówienie, produkt) ma też nazwę produktu. Znajdź kolumnę zależną od połowy klucza i przenieś ją.', hint: 'Nazwa zależy tylko od produktu. Liczba sztuk zależy od pary.', solution: P(`CREATE TABLE pozycje (zamowienie INT, produkt INT, nazwa VARCHAR(20), sztuk INT, PRIMARY KEY (zamowienie, produkt));
INSERT INTO pozycje VALUES (1, 7, 'szal', 2), (2, 7, 'szal', 1), (2, 8, 'kapcie', 1);`, `db.show("SELECT produkt, COUNT(*) AS powtorek, COUNT(DISTINCT nazwa) AS nazw FROM pozycje GROUP BY produkt ORDER BY produkt"); // 7: 2 powtórki tej samej nazwy
db.run("CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20) NOT NULL)");
db.run("INSERT INTO produkty SELECT DISTINCT produkt, nazwa FROM pozycje");
db.run("ALTER TABLE pozycje DROP COLUMN nazwa");
db.run("ALTER TABLE pozycje ADD FOREIGN KEY (produkt) REFERENCES produkty (id)");
db.run("UPDATE produkty SET nazwa = 'szal wełniany' WHERE id = 7");
db.show("SELECT x.zamowienie, p.nazwa, x.sztuk FROM pozycje x JOIN produkty p ON p.id = x.produkt ORDER BY 1, 2"); // nowa nazwa w obu zamówieniach`) },
    7: { prompt: 'W tabeli pracowników są numer działu i telefon działu. Usuń zależność przez zwykłą kolumnę.', hint: 'Telefon zależy od działu, a nie od pracownika.', solution: P(`CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(20), dzial VARCHAR(20), telefon_dzialu VARCHAR(20));
INSERT INTO pracownicy VALUES (1, 'Ala', 'sklep', '100'), (2, 'Olek', 'sklep', '100'), (3, 'Ewa', 'biuro', '200');`, `db.run("CREATE TABLE dzialy (nazwa VARCHAR(20) PRIMARY KEY, telefon VARCHAR(20) NOT NULL)");
db.run("INSERT INTO dzialy SELECT DISTINCT dzial, telefon_dzialu FROM pracownicy"); // gdyby telefony się różniły, klucz główny zgłosiłby błąd
db.run("ALTER TABLE pracownicy DROP COLUMN telefon_dzialu");
System.out.println("zmienione wiersze: " + db.change("UPDATE dzialy SET telefon = '101' WHERE nazwa = 'sklep'")); // 1 zamiast 2
db.run("INSERT INTO dzialy VALUES ('magazyn', '300')"); // dział bez pracowników też ma teraz miejsce
db.show("SELECT p.imie, d.telefon FROM pracownicy p JOIN dzialy d ON d.nazwa = p.dzial ORDER BY p.imie"); // Ala 101, Ewa 200, Olek 101`) },
    8: { prompt: 'Ala ma w arkuszu trzy wersje e-maila. Wybierz najnowszą, a resztę wypisz do sprawdzenia.', hint: 'Wiersz z największą datą dla klienta.', solution: P(`CREATE TABLE arkusz (klient_nr INT, email VARCHAR(20), kiedy DATE);
INSERT INTO arkusz VALUES (1, 'a1@x.pl', '2024-01-05'), (1, 'a2@x.pl', '2026-02-01'), (1, 'a1@x.pl', '2025-03-01'), (2, 'olek@x.pl', '2026-01-01');`, `db.run("CREATE TABLE klienci (nr INT PRIMARY KEY, email VARCHAR(20) NOT NULL)");
db.run("INSERT INTO klienci SELECT a.klient_nr, a.email FROM arkusz a WHERE a.kiedy = (SELECT MAX(kiedy) FROM arkusz WHERE klient_nr = a.klient_nr)");
db.show("SELECT nr, email FROM klienci ORDER BY nr"); // a2@x.pl, olek@x.pl
db.show("SELECT DISTINCT a.klient_nr, a.email AS odrzucony FROM arkusz a JOIN klienci k ON k.nr = a.klient_nr WHERE a.email <> k.email"); // a1@x.pl`) },
    9: { prompt: 'Miasta w arkuszu to „Radom”, „radom”, „Radom ” i „RADOM”. Uporządkuj zapis i zrób słownik miast.', hint: 'TRIM i LOWER do porównania. Do pokazania wybierz jedną ładną postać.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, miasto VARCHAR(20));
INSERT INTO klienci VALUES (1, 'Radom'), (2, 'radom'), (3, 'Radom '), (4, 'RADOM'), (5, 'Kielce');`, `db.show("SELECT COUNT(DISTINCT miasto) AS przed FROM klienci"); // 5
db.run("CREATE TABLE miasta (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20) NOT NULL UNIQUE)");
db.run("INSERT INTO miasta (nazwa) SELECT DISTINCT UPPER(SUBSTRING(TRIM(miasto), 1, 1)) || LOWER(SUBSTRING(TRIM(miasto), 2)) FROM klienci");
db.run("ALTER TABLE klienci ADD COLUMN miasto_id INT REFERENCES miasta (id)");
db.run("UPDATE klienci k SET miasto_id = (SELECT m.id FROM miasta m WHERE LOWER(m.nazwa) = LOWER(TRIM(k.miasto)))");
db.show("SELECT m.nazwa, COUNT(*) AS klientow FROM klienci k JOIN miasta m ON m.id = k.miasto_id GROUP BY m.nazwa ORDER BY m.nazwa"); // Kielce 1, Radom 4
// „Zielona Góra” potrzebuje innej reguły: pierwsza metoda zmieni ją w „Zielona góra”.`) },
    10: { prompt: 'Policz, ile znaków zajmują powtórzone dane 1000 zakupów 10 klientów w arkuszu i po rozbiciu.', hint: 'SUM(LENGTH(imie) + LENGTH(adres)). Dane utwórz przez SYSTEM_RANGE(1, 1000).', solution: P(`CREATE TABLE arkusz AS SELECT x AS nr, 'Klient' || MOD(x, 10) AS imie, 'ul. Długa ' || MOD(x, 10) || ', 26-600 Radom' AS adres FROM SYSTEM_RANGE(1, 1000);
CREATE TABLE klienci AS SELECT DISTINCT imie, adres FROM arkusz;`, `db.show("SELECT COUNT(*) AS wierszy, SUM(LENGTH(imie) + LENGTH(adres)) AS znakow FROM arkusz");  // 1000 | 32000
db.show("SELECT COUNT(*) AS wierszy, SUM(LENGTH(imie) + LENGTH(adres)) AS znakow FROM klienci"); // 10 | 320
// Miejsce to miły dodatek. Ważniejsze, że poprawiasz 1 wiersz, a nie 100.`) },
    11: { prompt: 'Cena w pozycji i cena w produkcie: pokaż, że to dwa różne fakty. Zmień cennik i sprawdź stare zamówienie.', hint: 'Bez kopii stare zamówienie pokazałoby nową cenę.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT);
CREATE TABLE pozycje (nr INT, produkt_id INT REFERENCES produkty, sztuk INT, cena_zakupu INT);
INSERT INTO produkty VALUES (1, 'szal', 45);
INSERT INTO pozycje VALUES (10, 1, 2, 45);`, `db.run("UPDATE produkty SET cena = 60 WHERE id = 1");
db.show("SELECT x.sztuk * p.cena AS bez_kopii, x.sztuk * x.cena_zakupu AS prawdziwa FROM pozycje x JOIN produkty p ON p.id = x.produkt_id"); // 120 | 90
// Klient zapłacił 90. Cena z dnia zakupu zależy od zamówienia i produktu, więc to jej właściwe miejsce.`) },
    12: { prompt: 'Zrób nocne podsumowanie sprzedaży dziennej w osobnej tabeli. Uruchom je dwa razy i dopilnuj, by nic się nie podwoiło.', hint: 'W jednej transakcji: DELETE dla dnia, potem INSERT … SELECT … GROUP BY.', solution: P(`CREATE TABLE sprzedaz (dzien DATE, kwota INT);
CREATE TABLE podsumowanie (dzien DATE PRIMARY KEY, suma INT NOT NULL, ile INT NOT NULL);
INSERT INTO sprzedaz VALUES ('2026-05-04', 80), ('2026-05-04', 45), ('2026-05-05', 30);`, `refresh(db, "2026-05-04");
db.run("INSERT INTO sprzedaz VALUES ('2026-05-04', 5)"); // spóźniony zapis
db.show("SELECT suma, ile FROM podsumowanie");           // 125 | 2, kopia jest nieświeża
refresh(db, "2026-05-04");
db.show("SELECT suma, ile FROM podsumowanie");           // 130 | 3, bez podwojenia`, `static void refresh(Db db, String day) throws Exception {
    db.connection.setAutoCommit(false);
    db.run("DELETE FROM podsumowanie WHERE dzien = '" + day + "'");
    db.run("INSERT INTO podsumowanie SELECT dzien, SUM(kwota), COUNT(*) FROM sprzedaz WHERE dzien = '" + day + "' GROUP BY dzien");
    db.connection.commit();
    db.connection.setAutoCommit(true);
}

`) },
    13: { prompt: 'Firma trzyma datę urodzenia i wiek. Pokaż, czemu wiek jest zbędny, i zastąp go obliczeniem w widoku.', hint: 'Wiek zależy od daty urodzenia i od dzisiejszego dnia.', solution: P(`CREATE TABLE osoby (imie VARCHAR(20), urodzona DATE, wiek INT);
INSERT INTO osoby VALUES ('Ala', '2000-05-04', 24), ('Ewa', '1990-12-31', 35);`, `db.run("ALTER TABLE osoby DROP COLUMN wiek"); // 24 było prawdą dwa lata temu
db.run("CREATE VIEW osoby_z_wiekiem AS SELECT imie, EXTRACT(YEAR FROM DATE '2026-05-04') - EXTRACT(YEAR FROM urodzona) - CASE WHEN FORMATDATETIME(urodzona, 'MMdd') > '0504' THEN 1 ELSE 0 END AS wiek FROM osoby");
db.show("SELECT imie, wiek FROM osoby_z_wiekiem ORDER BY imie"); // Ala 26, Ewa 35
// Stała data daje powtarzalny wynik ćwiczenia. W aplikacji użyj CURRENT_DATE.`) },
    14: { prompt: 'Zapisy na kursy: uczeń, miasto ucznia, kurs, sala kursu, ocena. Rozbij i pokaż, która kolumna gdzie trafia.', hint: 'Zapytaj każdą kolumnę: od ucznia, od kursu czy od pary?', solution: P(`CREATE TABLE arkusz (uczen VARCHAR(20), miasto VARCHAR(20), kurs VARCHAR(20), sala INT, ocena INT, PRIMARY KEY (uczen, kurs));
INSERT INTO arkusz VALUES ('Ala', 'Radom', 'Java', 12, 5), ('Ala', 'Radom', 'SQL', 7, 4), ('Olek', 'Kielce', 'SQL', 7, 3);`, `db.run("""
        CREATE TABLE uczniowie (imie VARCHAR(20) PRIMARY KEY, miasto VARCHAR(20));
        CREATE TABLE kursy (nazwa VARCHAR(20) PRIMARY KEY, sala INT);
        CREATE TABLE zapisy (uczen VARCHAR(20) REFERENCES uczniowie, kurs VARCHAR(20) REFERENCES kursy, ocena INT, PRIMARY KEY (uczen, kurs));
        INSERT INTO uczniowie SELECT DISTINCT uczen, miasto FROM arkusz;
        INSERT INTO kursy SELECT DISTINCT kurs, sala FROM arkusz;
        INSERT INTO zapisy SELECT uczen, kurs, ocena FROM arkusz""");
db.run("UPDATE kursy SET sala = 20 WHERE nazwa = 'SQL'"); // jeden wiersz, zmiana dla wszystkich uczniów
db.show("SELECT z.uczen, u.miasto, z.kurs, k.sala, z.ocena FROM zapisy z JOIN uczniowie u ON u.imie = z.uczen JOIN kursy k ON k.nazwa = z.kurs ORDER BY z.uczen, z.kurs");`) },
    15: { prompt: 'Porównaj stary arkusz z nowymi tabelami wiersz po wierszu. Wypisz, czego brakuje i co jest nadmiarowe.', hint: 'EXCEPT w obie strony.', solution: P(`CREATE TABLE stary (klient VARCHAR(20), produkt VARCHAR(20), sztuk INT);
CREATE TABLE nowy (klient VARCHAR(20), produkt VARCHAR(20), sztuk INT);
INSERT INTO stary VALUES ('Ala', 'szal', 2), ('Olek', 'szal', 1), ('Ala', 'kapcie', 1);
INSERT INTO nowy VALUES ('Ala', 'szal', 2), ('Olek', 'szal', 10);`, `db.show("SELECT * FROM stary EXCEPT SELECT * FROM nowy ORDER BY 1, 2"); // zginęło: Ala kapcie 1, Olek szal 1
db.show("SELECT * FROM nowy EXCEPT SELECT * FROM stary ORDER BY 1, 2"); // pojawiło się: Olek szal 10
// EXCEPT usuwa powtórki, więc sprawdź też liczbę wierszy w obu tabelach.`) },
    16: { prompt: 'Dwie różne osoby mają na imię Ala. Pokaż, że scalanie po imieniu miesza zakupy, a po e-mailu nie.', hint: 'Porównaj COUNT(DISTINCT klient) i COUNT(DISTINCT email).', solution: P(`CREATE TABLE arkusz (nr INT, klient VARCHAR(20), email VARCHAR(20), kwota INT);
INSERT INTO arkusz VALUES (1, 'Ala', 'ala.n@x.pl', 80), (2, 'Ala', 'ala.k@x.pl', 45), (3, 'Ala', 'ala.n@x.pl', 30);`, `db.show("SELECT klient, SUM(kwota) AS suma FROM arkusz GROUP BY klient");                     // Ala 155: dwie osoby w jednej
db.show("SELECT email, SUM(kwota) AS suma FROM arkusz GROUP BY email ORDER BY email");        // 45, 110
db.show("SELECT COUNT(DISTINCT klient) AS po_imieniu, COUNT(DISTINCT email) AS po_emailu FROM arkusz"); // 1 | 2`) },
    17: { prompt: 'Zrób z listy „szal x2; kapcie x1” w jednej komórce osobne wiersze. Nieczytelne kawałki wypisz.', hint: 'split(";") i wyrażenie (.+) x(\\\\d+).', solution: P(`CREATE TABLE arkusz (nr INT, lista VARCHAR(100));
CREATE TABLE pozycje (nr INT, produkt VARCHAR(20), sztuk INT, PRIMARY KEY (nr, produkt));
INSERT INTO arkusz VALUES (1, 'szal x2; kapcie x1'), (2, 'kalosze'), (3, 'szal x1');`, `var pattern = java.util.regex.Pattern.compile("(.+) x(\\\\d+)");
try (Statement statement = db.connection.createStatement();
     ResultSet rows = statement.executeQuery("SELECT nr, lista FROM arkusz ORDER BY nr");
     PreparedStatement insert = db.connection.prepareStatement("INSERT INTO pozycje VALUES (?, ?, ?)")) {
    while (rows.next()) {
        for (String part : rows.getString("lista").split(";")) {
            var match = pattern.matcher(part.strip());
            if (!match.matches()) {
                System.out.println("zamówienie " + rows.getInt("nr") + ": nieczytelne [" + part.strip() + "]"); // 2: kalosze
                continue;
            }
            insert.setInt(1, rows.getInt("nr"));
            insert.setString(2, match.group(1));
            insert.setInt(3, Integer.parseInt(match.group(2)));
            insert.executeUpdate();
        }
    }
}
db.show("SELECT produkt, SUM(sztuk) AS sztuk FROM pozycje GROUP BY produkt ORDER BY produkt"); // kapcie 1, szal 3`) },
    18: { prompt: 'Sprawdź, ile łączeń potrzebuje pytanie „zakupy z imieniem klienta” w obu układach, i zmierz czas dla 20 000 zakupów.', hint: 'Zmierz kilka razy i podaj najlepszy wynik. Klucz główny klientów ma już indeks.', solution: P(`CREATE TABLE klienci AS SELECT x AS id, 'Klient' || x AS imie FROM SYSTEM_RANGE(1, 100);
ALTER TABLE klienci ALTER COLUMN id SET NOT NULL;
ALTER TABLE klienci ADD PRIMARY KEY (id);
CREATE TABLE zakupy AS SELECT x AS nr, MOD(x, 100) + 1 AS klient_id, MOD(x, 7) AS kwota FROM SYSTEM_RANGE(1, 20000);
CREATE TABLE arkusz AS SELECT z.nr, k.imie, z.kwota FROM zakupy z JOIN klienci k ON k.id = z.klient_id;`, `db.run("SET OPTIMIZE_REUSE_RESULTS 0"); // bez tego H2 odda zapamiętany wynik, a nie policzy go
String joined = "SELECT k.imie, SUM(z.kwota) FROM zakupy z JOIN klienci k ON k.id = z.klient_id GROUP BY k.imie";
String flat = "SELECT imie, SUM(kwota) FROM arkusz GROUP BY imie";
System.out.println("z JOIN: " + best(db, joined) + " ms, arkusz: " + best(db, flat) + " ms"); // liczby zależą od komputera
db.show("SELECT COUNT(*) AS roznic FROM (" + joined + " EXCEPT " + flat + ") x"); // 0, ten sam wynik
// Różnica rzędu milisekund nie jest warta 20 000 powtórzonych imion.`, `static long best(Db db, String sql) throws SQLException {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 10; i++) {
        long start = System.nanoTime();
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
            while (rows.next()) rows.getInt(2);
        }
        best = Math.min(best, (System.nanoTime() - start) / 1_000_000);
    }
    return best;
}

`) },
    19: { prompt: 'Oceń gotowy schemat: tabela słów „tak” i „nie”, tabela imion i tabela krajów. Które usuniesz? Usuń jedną i uprość zapytanie.', hint: 'Czy ta rzecz ma własne cechy? Czy ktoś będzie ją zmieniał?', solution: P(`CREATE TABLE odpowiedzi (id INT PRIMARY KEY, tekst VARCHAR(5)); CREATE TABLE kraje (kod CHAR(2) PRIMARY KEY, nazwa VARCHAR(20), vat INT);
CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), newsletter_id INT REFERENCES odpowiedzi, kraj CHAR(2) REFERENCES kraje);
INSERT INTO odpowiedzi VALUES (1, 'tak'), (2, 'nie'); INSERT INTO kraje VALUES ('PL', 'Polska', 23), ('DE', 'Niemcy', 19);
INSERT INTO klienci VALUES (1, 'Ala', 1, 'PL'), (2, 'Olek', 2, 'DE');`, `db.run("ALTER TABLE klienci ADD COLUMN newsletter BOOLEAN DEFAULT FALSE NOT NULL");
db.run("UPDATE klienci SET newsletter = TRUE WHERE newsletter_id = 1");
db.run("ALTER TABLE klienci DROP COLUMN newsletter_id");
db.run("DROP TABLE odpowiedzi"); // „tak” i „nie” nie mają żadnych cech
db.show("SELECT k.imie, k.newsletter, c.nazwa, c.vat FROM klienci k JOIN kraje c ON c.kod = k.kraj ORDER BY k.id");
// Kraje zostają: mają nazwę i stawkę VAT, która może się zmienić.`) },
    20: { prompt: 'Zmień żywą tabelę bez przerwy w działaniu: dodaj nową, kopiuj, zapisuj do obu, przełącz odczyt, usuń starą kolumnę.', hint: 'Każdy krok to osobne wdrożenie. Przed usunięciem porównaj obie wersje.', solution: P(`CREATE TABLE zakupy (nr INT PRIMARY KEY, klient_email VARCHAR(20));
INSERT INTO zakupy VALUES (1, 'ala@x.pl'), (2, 'olek@x.pl'), (3, 'ala@x.pl');`, `// 1. nowe miejsce, stary kod nadal działa
db.run("CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(20) NOT NULL UNIQUE)");
db.run("ALTER TABLE zakupy ADD COLUMN klient_id INT REFERENCES klienci (id)");
// 2. kopiowanie
db.run("INSERT INTO klienci (email) SELECT DISTINCT klient_email FROM zakupy ORDER BY klient_email");
String fill = "UPDATE zakupy z SET klient_id = (SELECT id FROM klienci k WHERE k.email = z.klient_email) WHERE klient_id IS NULL";
System.out.println("uzupełnione: " + db.change(fill)); // 3
// 3. stara wersja aplikacji dopisała jeszcze jeden zakup
db.run("INSERT INTO zakupy (nr, klient_email) VALUES (4, 'olek@x.pl')");
System.out.println("dogrywka: " + db.change(fill)); // 1
// 4. kontrola i dopiero teraz sprzątanie
db.show("SELECT COUNT(*) AS roznic FROM zakupy z LEFT JOIN klienci k ON k.id = z.klient_id WHERE k.email IS NULL OR k.email <> z.klient_email"); // 0
db.run("ALTER TABLE zakupy ALTER COLUMN klient_id SET NOT NULL");
db.run("ALTER TABLE zakupy DROP COLUMN klient_email");
db.show("SELECT z.nr, k.email FROM zakupy z JOIN klienci k ON k.id = z.klient_id ORDER BY z.nr");`) },
    21: { prompt: 'Napisz kontrolę, która dla każdej pary kolumn arkusza podpowie „lewa wyznacza prawą”. Pomiń kolumny z samymi różnymi wartościami.', hint: 'Dwie pętle po nazwach i pytanie HAVING COUNT(DISTINCT prawa) > 1.', solution: P(`CREATE TABLE arkusz (nr INT, produkt VARCHAR(20), dzial VARCHAR(20), sztuk INT);
INSERT INTO arkusz VALUES (1, 'szal', 'dodatki', 2), (2, 'szal', 'dodatki', 1), (3, 'kapcie', 'buty', 1), (4, 'kalosze', 'buty', 2), (5, 'kapcie', 'buty', 3);`, `List<String> columns = List.of("nr", "produkt", "dzial", "sztuk"); // nazwy z kodu, nie od użytkownika
for (String left : columns) {
    if (number(db, "SELECT COUNT(DISTINCT " + left + ") - COUNT(*) FROM arkusz") == 0) continue; // nr wyznacza wszystko, jak klucz
    for (String right : columns) {
        if (left.equals(right)) continue;
        int broken = number(db, "SELECT COUNT(*) FROM (SELECT " + left + " FROM arkusz GROUP BY " + left + " HAVING COUNT(DISTINCT " + right + ") > 1) x");
        if (broken == 0) System.out.println(left + " wyznacza " + right); // produkt wyznacza dzial
    }
}
// Podpowiedź: dział przenieś do tabeli produktów.`, `static int number(Db db, String sql) throws SQLException {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        rows.next();
        return rows.getInt(1);
    }
}

`) },
    22: { prompt: 'Klient ma w swoim wierszu liczbę zamówień. Dodawaj zamówienie i zwiększaj licznik w jednej transakcji. Co przy błędzie?', hint: 'Oba polecenia przed commit(). Po rollback() cofa się też licznik.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, ile_zamowien INT NOT NULL DEFAULT 0);
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id));
INSERT INTO klienci (id) VALUES (1);`, `for (int number : new int[]{10, 11, 10}) { // trzecie ma zajęty numer
    db.connection.setAutoCommit(false);
    try (Statement statement = db.connection.createStatement()) {
        statement.executeUpdate("UPDATE klienci SET ile_zamowien = ile_zamowien + 1 WHERE id = 1");
        statement.executeUpdate("INSERT INTO zamowienia VALUES (" + number + ", 1)");
        db.connection.commit();
    } catch (SQLException e) {
        db.connection.rollback();
        System.out.println("odrzucone: " + number);
    }
}
db.show("SELECT ile_zamowien, (SELECT COUNT(*) FROM zamowienia WHERE klient_id = 1) AS policzone FROM klienci"); // 2 | 2`) },
    23: { prompt: 'Zrób z arkusza magazynu trzy tabele: produkty, magazyny, stany. Zapisz magazyn bez towaru i produkt bez magazynu.', hint: 'Liczba sztuk zależy od pary produkt i magazyn.', solution: P(`CREATE TABLE arkusz (produkt VARCHAR(20), magazyn VARCHAR(20), adres VARCHAR(20), sztuk INT);
INSERT INTO arkusz VALUES ('szal', 'A', 'Długa 1', 5), ('kapcie', 'A', 'Długa 1', 2), ('szal', 'B', 'Krótka 7', 1);`, `db.run("""
        CREATE TABLE produkty (nazwa VARCHAR(20) PRIMARY KEY);
        CREATE TABLE magazyny (nazwa VARCHAR(20) PRIMARY KEY, adres VARCHAR(20) NOT NULL);
        CREATE TABLE stany (produkt VARCHAR(20) REFERENCES produkty, magazyn VARCHAR(20) REFERENCES magazyny, sztuk INT NOT NULL, PRIMARY KEY (produkt, magazyn));
        INSERT INTO produkty SELECT DISTINCT produkt FROM arkusz;
        INSERT INTO magazyny SELECT DISTINCT magazyn, adres FROM arkusz;
        INSERT INTO stany SELECT produkt, magazyn, sztuk FROM arkusz;
        INSERT INTO magazyny VALUES ('C', 'Nowa 3');
        INSERT INTO produkty VALUES ('beret')""");
db.show("SELECT p.nazwa, COALESCE(SUM(s.sztuk), 0) AS sztuk FROM produkty p LEFT JOIN stany s ON s.produkt = p.nazwa GROUP BY p.nazwa ORDER BY p.nazwa"); // beret 0, kapcie 2, szal 6
db.show("SELECT m.nazwa AS puste FROM magazyny m WHERE NOT EXISTS (SELECT 1 FROM stany s WHERE s.magazyn = m.nazwa)"); // C`) },
    24: { prompt: 'Raport „top 3 klientów” ma działać na podsumowaniu, które odświeża się co noc. Pokaż użytkownikowi, z kiedy są dane.', hint: 'Obok sum trzymaj kolumnę z datą odświeżenia.', solution: P(`CREATE TABLE zakupy (klient VARCHAR(20), kwota INT);
INSERT INTO zakupy VALUES ('Ala', 100), ('Olek', 300), ('Ewa', 200), ('Jan', 50), ('Ala', 150);
CREATE TABLE ranking AS SELECT klient, SUM(kwota) AS suma, TIMESTAMP '2026-05-04 03:00:00' AS stan_na FROM zakupy GROUP BY klient;`, `db.run("INSERT INTO zakupy VALUES ('Jan', 1000)"); // dziś rano
db.show("SELECT klient, suma FROM ranking ORDER BY suma DESC LIMIT 3"); // Olek 300, Ala 250, Ewa 200
db.show("SELECT 'Stan na ' || FORMATDATETIME(MAX(stan_na), 'dd.MM.yyyy HH:mm') AS podpis FROM ranking");
db.show("SELECT klient, SUM(kwota) AS suma FROM zakupy GROUP BY klient ORDER BY suma DESC LIMIT 3"); // na żywo pierwszy jest Jan
// PostgreSQL ma do tego widok zmaterializowany: REFRESH MATERIALIZED VIEW ranking`) },
    25: { prompt: 'Rozbicie zgubiło klienta bez zakupów, bo ktoś użył JOIN. Znajdź różnicę i popraw widok.', hint: 'LEFT JOIN od strony klientów.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20)); CREATE TABLE zakupy (klient_id INT REFERENCES klienci, kwota INT);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'); INSERT INTO zakupy VALUES (1, 80);`, `db.run("CREATE VIEW zly AS SELECT k.imie, SUM(z.kwota) AS suma FROM klienci k JOIN zakupy z ON z.klient_id = k.id GROUP BY k.id, k.imie");
db.run("CREATE VIEW dobry AS SELECT k.imie, COALESCE(SUM(z.kwota), 0) AS suma FROM klienci k LEFT JOIN zakupy z ON z.klient_id = k.id GROUP BY k.id, k.imie");
db.show("SELECT imie, suma FROM zly");                  // Ala 80
db.show("SELECT imie, suma FROM dobry ORDER BY imie"); // Ala 80, Olek 0`) },
    26: { prompt: 'Adres klienta się zmienia, a stara faktura ma zostać taka sama. Zrób to z wersjami adresów zamiast kopiowania tekstu.', hint: 'Adresu nigdy nie poprawiaj, tylko dodaj nowy wiersz. Faktura wskazuje konkretną wersję.', solution: P(`CREATE TABLE adresy (id INT PRIMARY KEY, klient VARCHAR(20) NOT NULL, tekst VARCHAR(40) NOT NULL, od DATE NOT NULL);
CREATE TABLE faktury (nr INT PRIMARY KEY, adres_id INT NOT NULL REFERENCES adresy (id));
INSERT INTO adresy VALUES (1, 'Ala', 'Długa 1, Radom', '2024-01-01');
INSERT INTO faktury VALUES (100, 1);`, `db.run("INSERT INTO adresy VALUES (2, 'Ala', 'Nowa 5, Lublin', '2026-05-01')"); // przeprowadzka
db.run("INSERT INTO faktury SELECT 101, id FROM adresy WHERE klient = 'Ala' ORDER BY od DESC LIMIT 1");
db.show("SELECT f.nr, a.tekst FROM faktury f JOIN adresy a ON a.id = f.adres_id ORDER BY f.nr"); // 100 Radom, 101 Lublin`) },
    27: { prompt: 'Znajdź w bazie podejrzane powtórki: kolumny o tej samej nazwie w kilku tabelach, które nie są kluczami.', hint: 'INFORMATION_SCHEMA.COLUMNS, GROUP BY column_name. Pomiń ID i kończące się na _ID.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(20), miasto VARCHAR(20));
CREATE TABLE zamowienia (id INT PRIMARY KEY, klient_id INT REFERENCES klienci, email VARCHAR(20));
CREATE TABLE faktury (id INT PRIMARY KEY, klient_id INT, email VARCHAR(20), miasto VARCHAR(20));`, `db.show("""
        SELECT column_name, COUNT(*) AS tabel, LISTAGG(table_name, ', ') WITHIN GROUP (ORDER BY table_name) AS gdzie
        FROM information_schema.columns
        WHERE table_schema = 'PUBLIC' AND column_name <> 'ID' AND column_name NOT LIKE '%~_ID' ESCAPE '~'
        GROUP BY column_name
        HAVING COUNT(*) > 1
        ORDER BY tabel DESC, column_name"""); // EMAIL w 3, MIASTO w 2
// To lista pytań, a nie błędów: na fakturze dane z dnia wystawienia mają zostać.`) },
    28: { prompt: 'Wczytaj arkusz CSV od razu do rozbitych tabel. Klient i produkt mają powstać raz, nawet gdy są w wielu liniach.', hint: 'Metoda idOf(): najpierw SELECT, potem INSERT. Całość w transakcji.', solution: P(`CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(40) NOT NULL UNIQUE);
CREATE TABLE produkty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(40) NOT NULL UNIQUE);
CREATE TABLE zakupy (klient_id INT NOT NULL REFERENCES klienci, produkt_id INT NOT NULL REFERENCES produkty, sztuk INT NOT NULL);`, `List<String> lines = List.of("ala@x.pl;szal;2", "olek@x.pl;szal;1", "ala@x.pl;kapcie;1", " Ala@x.pl;szal;3");
db.connection.setAutoCommit(false);
for (String line : lines) {
    String[] cells = line.split(";");
    int client = idOf(db.connection, "klienci", cells[0].strip().toLowerCase(Locale.ROOT));
    int product = idOf(db.connection, "produkty", cells[1].strip());
    db.run("INSERT INTO zakupy VALUES (" + client + ", " + product + ", " + Integer.parseInt(cells[2]) + ")");
}
db.connection.commit();
db.show("SELECT k.nazwa, p.nazwa AS produkt, SUM(z.sztuk) AS sztuk FROM zakupy z JOIN klienci k ON k.id = z.klient_id JOIN produkty p ON p.id = z.produkt_id GROUP BY k.nazwa, p.nazwa ORDER BY 1, 2"); // ala kapcie 1, ala szal 5, olek szal 1`, `static int idOf(Connection connection, String table, String name) throws SQLException {
    try (PreparedStatement query = connection.prepareStatement("SELECT id FROM " + table + " WHERE nazwa = ?")) {
        query.setString(1, name);
        try (ResultSet rows = query.executeQuery()) {
            if (rows.next()) return rows.getInt(1);
        }
    }
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO " + table + " (nazwa) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
        insert.setString(1, name);
        insert.executeUpdate();
        try (ResultSet keys = insert.getGeneratedKeys()) {
            keys.next();
            return keys.getInt(1);
        }
    }
}

`) },
    29: { prompt: 'Osiem kolumn arkusza biblioteki: czytelnik, telefon, tytuł, autor, egzemplarz, półka, data wypożyczenia, data zwrotu. Zaprojektuj tabele i pokaż pytanie „co ma teraz Ala?”.', hint: 'Tytuł i egzemplarz to dwie różne rzeczy: jedna książka może mieć trzy egzemplarze.', solution: P(`CREATE TABLE czytelnicy (id INT PRIMARY KEY, imie VARCHAR(20) NOT NULL, telefon VARCHAR(20));
CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(40) NOT NULL, autor VARCHAR(40) NOT NULL);
CREATE TABLE egzemplarze (nr INT PRIMARY KEY, ksiazka_id INT NOT NULL REFERENCES ksiazki, polka VARCHAR(5) NOT NULL);
CREATE TABLE wypozyczenia (egzemplarz INT NOT NULL REFERENCES egzemplarze, czytelnik_id INT NOT NULL REFERENCES czytelnicy, od DATE NOT NULL, zwrot DATE, PRIMARY KEY (egzemplarz, od));
INSERT INTO czytelnicy VALUES (1, 'Ala', '111'), (2, 'Olek', NULL);
INSERT INTO ksiazki VALUES (1, 'Lalka', 'Bolesław Prus'), (2, 'Solaris', 'Stanisław Lem');
INSERT INTO egzemplarze VALUES (100, 1, 'A1'), (101, 1, 'A1'), (200, 2, 'B4');
INSERT INTO wypozyczenia VALUES (100, 1, '2026-04-01', '2026-04-20'), (200, 1, '2026-05-01', NULL), (101, 2, '2026-05-02', NULL);`, `db.show("SELECT k.tytul, w.od FROM wypozyczenia w JOIN egzemplarze e ON e.nr = w.egzemplarz JOIN ksiazki k ON k.id = e.ksiazka_id JOIN czytelnicy c ON c.id = w.czytelnik_id WHERE c.imie = 'Ala' AND w.zwrot IS NULL"); // Solaris
db.show("""
        SELECT k.tytul, COUNT(*) AS egzemplarzy, COUNT(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM wypozyczenia w WHERE w.egzemplarz = e.nr AND w.zwrot IS NULL)) AS na_polce
        FROM egzemplarze e
        JOIN ksiazki k ON k.id = e.ksiazka_id
        GROUP BY k.id, k.tytul
        ORDER BY k.tytul"""); // Lalka 2 1, Solaris 1 0`) },
    30: { prompt: 'Przeprowadź całą migrację arkusza sklepu: wykryj sprzeczności, rozbij, porównaj sumy, dodaj klucze i wypisz raport.', hint: 'Jeśli są sprzeczne ceny, zachowaj cenę zakupu w pozycji, a do produktu weź najnowszą.', solution: P(`CREATE TABLE arkusz (nr INT, dzien DATE, email VARCHAR(20), produkt VARCHAR(20), cena INT, sztuk INT);
INSERT INTO arkusz VALUES (1, '2026-01-05', 'ala@x.pl', 'szal', 45, 1), (2, '2026-02-01', 'olek@x.pl', 'szal', 50, 2), (3, '2026-02-03', 'ala@x.pl', 'kapcie', 30, 1), (3, '2026-02-03', 'ala@x.pl', 'szal', 50, 1);`, `db.show("SELECT produkt, MIN(cena) AS od, MAX(cena) AS do_ceny FROM arkusz GROUP BY produkt HAVING MIN(cena) <> MAX(cena)"); // szal 45 50: podwyżka, a nie pomyłka
db.connection.setAutoCommit(false);
db.run("""
        CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(20) NOT NULL UNIQUE);
        CREATE TABLE produkty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20) NOT NULL UNIQUE, cena INT NOT NULL);
        CREATE TABLE zamowienia (nr INT PRIMARY KEY, dzien DATE NOT NULL, klient_id INT NOT NULL REFERENCES klienci (id));
        CREATE TABLE pozycje (nr INT NOT NULL REFERENCES zamowienia (nr), produkt_id INT NOT NULL REFERENCES produkty (id), sztuk INT NOT NULL CHECK (sztuk > 0), cena INT NOT NULL, PRIMARY KEY (nr, produkt_id));
        INSERT INTO klienci (email) SELECT DISTINCT email FROM arkusz;
        INSERT INTO produkty (nazwa, cena) SELECT a.produkt, MAX(a.cena) FROM arkusz a WHERE a.dzien = (SELECT MAX(dzien) FROM arkusz WHERE produkt = a.produkt) GROUP BY a.produkt;
        INSERT INTO zamowienia SELECT DISTINCT a.nr, a.dzien, k.id FROM arkusz a JOIN klienci k ON k.email = a.email;
        INSERT INTO pozycje SELECT a.nr, p.id, a.sztuk, a.cena FROM arkusz a JOIN produkty p ON p.nazwa = a.produkt""");
db.connection.commit();
db.show("SELECT nazwa, cena FROM produkty ORDER BY nazwa"); // kapcie 30, szal 50
db.show("SELECT (SELECT SUM(cena * sztuk) FROM arkusz) - (SELECT SUM(cena * sztuk) FROM pozycje) AS roznica_kwot, (SELECT COUNT(*) FROM arkusz) - (SELECT COUNT(*) FROM pozycje) AS roznica_wierszy"); // 0 | 0
System.out.println("nowy klient z tym samym e-mailem: " + db.attempt("INSERT INTO klienci (email) VALUES ('ala@x.pl')")); // odrzucone, kod 23505`) },
  },
  quiz: {
    1: Q('A', 'Co to jest normalizacja bazy?', ['Układ tabel, w którym każdy fakt jest zapisany raz', 'Zmiana wszystkich nazw na małe litery', 'Sortowanie wierszy', 'Kopiowanie danych do kilku tabel, żeby szybciej je czytać'], 'Dzięki temu zmiana adresu to jeden wiersz, a nie czterdzieści.'),
    2: Q('C', 'Adres Ali jest w 40 wierszach i poprawiono 39. Jak nazywa się ten kłopot?', ['Anomalia wstawiania', 'Zakleszczenie', 'Anomalia aktualizacji', 'Utrata połączenia'], 'Aktualizacja musi trafić we wszystkie kopie. Jedna pominięta daje dwie wersje prawdy.'),
    3: Q('A', 'Nie możesz zapisać produktu, dopóki ktoś go nie kupi. Co to za kłopot?', ['Anomalia wstawiania', 'Anomalia usuwania', 'Anomalia aktualizacji', 'Brak miejsca na dysku'], 'Produkt nie ma własnej tabeli, więc żyje tylko w wierszach zakupów.'),
    4: Q('C', 'Usuwasz jedyne zamówienie Olka i znika jego e-mail. Co to za kłopot?', ['Anomalia aktualizacji', 'Anomalia wstawiania', 'Anomalia usuwania', 'Zwykłe działanie klucza głównego'], 'W jednym wierszu były dwie rzeczy: zamówienie i klient.'),
    5: Q('D', 'Czego wymaga pierwsza postać normalna (1NF)?', ['Braku NULL', 'Dwóch tabel', 'Krótkich nazw', 'Jednej wartości w każdej komórce'], 'Lista „111,222” utrudnia szukanie, liczenie i kontrolę.'),
    6: Q('B', 'Co łamie 1NF?', ["imie = 'Ala'", "telefony = '111,222'", 'wiek = NULL', "email = 'ala@x.pl'"], 'W jednej komórce są dwie wartości. Przenieś je do osobnych wierszy.'),
    7: Q('A', 'O co pyta druga postać normalna (2NF)?', ['Czy kolumna zależy od całego klucza', 'Czy tabela ma dwie kolumny', 'Czy są dwa indeksy', 'Czy dane mają drugą kopię na innym dysku'], 'W tabeli (zamówienie, produkt) nazwa zależy tylko od produktu, czyli od połowy klucza.'),
    8: Q('C', 'Kiedy 2NF może być złamana?', ['Zawsze', 'Gdy klucz jest liczbą', 'Gdy klucz ma kilka kolumn', 'Gdy tabela ma więcej niż sto wierszy'], 'Klucz z jednej kolumny nie ma „połowy”.'),
    9: Q('C', 'O co pyta trzecia postać normalna (3NF)?', ['Czy są trzy tabele', 'Czy kolumny są po polsku', 'Czy kolumna nie zależy od innej zwykłej kolumny', 'Czy każda tabela ma dokładnie trzy klucze'], 'Telefon działu zależy od działu, a nie od pracownika, więc jego miejsce jest w tabeli działów.'),
    10: Q('B', 'Zamówienie wskazuje klienta, a klient ma e-mail. Czym jest e-mail zapisany w zamówieniu?', ['Kluczem', 'Zależnością przechodnią', 'Listą', 'Drugim kluczem głównym zamówienia'], 'Numer zamówienia wyznacza klienta, a dopiero klient e-mail. To droga przez pośrednika.'),
    11: S('C', 'Ile razy zapisano miasto Ali? Co zwróci zapytanie?', ['1', '3', '2', '0'], 'Raz na każdy zakup. Przy 40 zakupach byłoby 40 kopii.', "SELECT COUNT(miasto) FROM zakupy WHERE klient = 'Ala'", [plaska]),
    12: S('D', 'Szukasz klientów z dwoma miastami. Co zwróci zapytanie?', ['Olek 2', 'Ala 2, Olek 1', 'Nic', 'Ala 2'], 'Ala ma Radom i Lublin. Olek powtarza to samo miasto, więc COUNT(DISTINCT) daje 1.', 'SELECT klient, COUNT(DISTINCT miasto)\nFROM zakupy\nGROUP BY klient\nHAVING COUNT(DISTINCT miasto) > 1', [rozjazd]),
    13: S('A', 'Ile wierszy da to przeniesienie klientów?', ['3', '2', '4', '1'], 'Ala ma dwa miasta, więc DISTINCT zostawi dwa wiersze Ali i jeden Olka. Najpierw usuń sprzeczność.', 'SELECT COUNT(*) FROM (\n    SELECT DISTINCT klient, miasto FROM zakupy\n) x', [rozjazd]),
    14: S('D', 'Usuwasz zamówienie 3. Ile wiemy potem o Olku?', ['2', '1', 'NULL', '0'], 'Razem z zakupem zniknęło jego imię i miasto.', "DELETE FROM zakupy WHERE nr = 3;\nSELECT COUNT(*) FROM zakupy WHERE klient = 'Olek'", [plaska]),
    15: S('B', 'Poprawiono miasto tylko w jednym wierszu. Co zwróci zapytanie?', ['Lublin', 'Lublin, Radom', 'Radom', 'Radom, Radom'], 'Są teraz dwie wersje i nie wiadomo, która jest prawdziwa.', "UPDATE zakupy SET miasto = 'Lublin' WHERE nr = 2;\nSELECT DISTINCT miasto FROM zakupy\nWHERE klient = 'Ala' ORDER BY miasto", [plaska]),
    16: S('C', 'Zmieniono jeden wiersz klienta. Co zobaczą oba zakupy?', ['1 Radom, 2 Lublin', '1 Radom, 2 Radom', '1 Lublin, 2 Lublin', '1 Lublin'], 'Miasto jest zapisane raz, więc każdy zakup czyta tę samą, nową wartość.', "UPDATE klienci SET miasto = 'Lublin' WHERE id = 1;\nSELECT z.nr, k.miasto\nFROM zakupy z\nJOIN klienci k ON k.id = z.klient_id\nORDER BY z.nr", [tab('klienci', 'id INT, miasto VARCHAR(20)', [[1, 'Radom']]), tab('zakupy', 'nr INT, klient_id INT', [[1, 1], [2, 1]])]),
    17: S('C', 'Cennik wzrósł do 60. Ile zapłacił klient? Co zwróci zapytanie?', ['120 120', '90 90', '120 90', '60 45'], 'Pierwsza kolumna liczy po nowej cenie i kłamie. Cena z dnia zakupu jest osobnym faktem.', 'SELECT x.sztuk * p.cena, x.sztuk * x.cena_zakupu\nFROM pozycje x\nJOIN produkty p ON p.id = x.produkt_id', [tab('produkty', 'id INT, cena INT', [[1, 60]]), tab('pozycje', 'produkt_id INT, sztuk INT, cena_zakupu INT', [[1, 2, 45]])]),
    18: S('A', 'Szukasz wierszy, które zginęły w migracji. Co zwróci zapytanie?', ['kapcie 1', 'szal 2', 'Nic', 'szal 2, kapcie 1'], 'EXCEPT zostawia to, co było w starym, a nie ma w nowym.', 'SELECT produkt, sztuk FROM stary\nEXCEPT\nSELECT produkt, sztuk FROM nowy', [tab('stary', 'produkt VARCHAR(20), sztuk INT', [['szal', 2], ['kapcie', 1]]), tab('nowy', 'produkt VARCHAR(20), sztuk INT', [['szal', 2]])]),
    19: S('D', 'Ile jest różnych miast według bazy?', ['1', '2', '3', '4'], 'Spacja i wielkość liter robią z jednego Radomia trzy. Czwarte to Kielce.', 'SELECT COUNT(DISTINCT miasto) FROM adresy', [tab('adresy', 'miasto VARCHAR(20)', [['Radom'], ['radom'], ['Radom '], ['Kielce']])]),
    20: S('D', 'A po uporządkowaniu zapisu?', ['4', '1', '3', '2'], 'TRIM usuwa spacje, LOWER wyrównuje litery. Zostają Radom i Kielce.', 'SELECT COUNT(DISTINCT LOWER(TRIM(miasto))) FROM adresy', [tab('adresy', 'miasto VARCHAR(20)', [['Radom'], ['radom'], ['Radom '], ['Kielce']])]),
    21: B('D', 'Dział „sklep” ma w danych dwa telefony. Co się stanie?', ['Zostanie pierwszy telefon', 'Zostanie drugi', 'Powstaną dwa działy sklep', 'Błąd, klucz się powtarza'], 'Klucz główny wykrył sprzeczność, zanim trafiła do nowej tabeli. To dobra wiadomość.', "CREATE TABLE osoby (dzial VARCHAR(20), telefon VARCHAR(20));\nINSERT INTO osoby VALUES ('sklep', '100'), ('sklep', '101');\nCREATE TABLE dzialy (nazwa VARCHAR(20) PRIMARY KEY, telefon VARCHAR(20));\nINSERT INTO dzialy SELECT DISTINCT dzial, telefon FROM osoby"),
    22: S('B', 'Podsumowanie zrobiono w nocy, a rano doszedł zakup. Co zwróci zapytanie?', ['130 130', '125 130', '125 125', '130 125'], 'Kopia nie zmienia się sama. Podpisz raport: „stan na 3:00”.', 'SELECT (SELECT suma FROM podsumowanie),\n       (SELECT SUM(kwota) FROM sprzedaz)', [tab('podsumowanie', 'suma INT', [[125]]), tab('sprzedaz', 'kwota INT', [[80], [45], [5]])]),
    23: S('D', 'Dwie różne osoby mają na imię Ala. Ile klientów zobaczy każde liczenie?', ['2 2', '2 1', '1 1', '1 2'], 'Po imieniu są jedną osobą, po e-mailu dwiema. Do scalania wybierz to, co naprawdę odróżnia ludzi.', 'SELECT COUNT(DISTINCT imie), COUNT(DISTINCT email)\nFROM zapisy', [tab('zapisy', 'imie VARCHAR(20), email VARCHAR(20)', [['Ala', 'a1@x.pl'], ['Ala', 'a2@x.pl'], ['Ala', 'a1@x.pl']])]),
    24: S('D', 'Klient bez zakupów po rozbiciu tabel. Co zwróci zapytanie?', ['Ala, Olek', 'Olek', 'Nic', 'Ala'], 'JOIN gubi Olka, bo nie ma on pary. Użyj LEFT JOIN, jeśli ma zostać na liście.', 'SELECT DISTINCT k.imie\nFROM klienci k\nJOIN zakupy z ON z.klient_id = k.id', [tab('klienci', 'id INT, imie VARCHAR(20)', [[1, 'Ala'], [2, 'Olek']]), tab('zakupy', 'nr INT, klient_id INT', [[1, 1], [2, 1]])]),
    25: Q('B', 'Tabela (zamówienie, produkt, sztuk, nazwa_produktu). Która kolumna jest nie na miejscu?', ['sztuk', 'nazwa_produktu', 'zamówienie', 'produkt, bo powtarza się w wierszach'], 'Nazwa zależy tylko od produktu. Liczba sztuk zależy od całej pary.'),
    26: Q('A', 'Tabela (uczeń, kurs, ocena, sala_kursu). Gdzie przenieść salę?', ['Do tabeli kursów', 'Do tabeli uczniów', 'Zostawić, sala należy do pary', 'Do osobnej tabeli z samymi ocenami'], 'Sala jest taka sama dla wszystkich uczniów kursu.'),
    27: Q('D', 'Tabela (pracownik, dział, kierownik_działu). Która postać jest złamana?', ['1NF', '2NF', 'Żadna', '3NF'], 'Kierownik zależy od działu, a dział to zwykła kolumna.'),
    28: Q('C', 'Tabela (id, imie, hobby = „rower, góry”). Która postać jest złamana?', ['3NF', '2NF', '1NF', 'Żadna, bo to jeden tekst'], 'W komórce jest lista. Osobne wiersze pozwolą znaleźć wszystkich rowerzystów.'),
    29: Q('D', 'Znasz kod pocztowy, więc znasz pocztę. Jak to nazwać?', ['Kluczem głównym', 'Powtórką', 'Indeksem', 'Zależnością: kod wyznacza pocztę'], 'Ta zależność mówi, że poczta mogłaby być w tabeli kodów.'),
    30: Q('B', 'Czy trzymanie kodu i miasta w adresie klienta to błąd?', ['Tak, zawsze', 'Zwykle nie, tak jest praktycznie', 'Tak, bo kod to liczba', 'Nie, bo miasto nie jest w ogóle daną'], 'Formalnie łamie 3NF, ale tabela wszystkich kodów to kłopot, który rzadko się opłaca. Świadoma decyzja jest w porządku.'),
    31: Q('C', 'Cena w pozycji zamówienia i cena w produkcie. Czy to zbędna powtórka?', ['Tak', 'Tak, usuń obie', 'Nie, to dwa różne fakty', 'Nie, bo mają różne nazwy kolumn'], 'Jedna mówi, ile kosztuje teraz, a druga, ile zapłacił klient.'),
    32: Q('C', 'Wartość = cena × sztuk zapisana w zwykłej kolumnie. Co grozi?', ['Nic', 'Za długa nazwa', 'Zmienisz sztuki, a wartość zostanie stara', 'Baza nie pozwoli zmienić ceny'], 'Licz ją w zapytaniu albo użyj kolumny GENERATED.'),
    33: Q('A', 'Jak sprawdzić na danych, czy produkt wyznacza cenę?', ['GROUP BY produkt HAVING COUNT(DISTINCT cena) > 1', 'ORDER BY cena', 'SELECT DISTINCT produkt', 'COUNT(*) z całej tabeli podzielone przez dwa'], 'Pusty wynik znaczy: w tych danych każdy produkt ma jedną cenę.'),
    34: Q('B', 'Dane nie przeczą, że „imię wyznacza miasto”. Czy to zależność?', ['Tak', 'Nie, to przypadek w małej próbce', 'Tak, gdy jest indeks', 'Tak, bo zapytanie zwróciło pusty wynik'], 'Jutro przyjdzie Ala z innego miasta. O zależności decyduje sens, a nie próbka.'),
    35: Q('C', 'Rozbijasz arkusz. Co zrobisz przed przeniesieniem klientów?', ['Usunę arkusz', 'Dodam indeksy', 'Sprawdzę, czy ta sama osoba nie ma różnych danych', 'Zmienię nazwy wszystkich kolumn na angielskie'], 'Sprzeczności trzeba rozstrzygnąć z kimś, kto zna klientów.'),
    36: Q('B', 'Po migracji suma sprzedaży jest mniejsza o 45 zł. Co zrobisz?', ['Nic, to drobiazg', 'Porównam wiersze przez EXCEPT', 'Dodam 45 zł', 'Usunę stary arkusz, by nie mylił'], 'Pewnie jakiś wiersz nie znalazł pary w JOIN, np. przez spację w nazwie.'),
    37: Q('C', 'Kiedy usunąć stary arkusz z bazy?', ['Przed migracją', 'W trakcie', 'Po porównaniu i kilku tygodniach działania', 'Nigdy, trzeba prowadzić oba równolegle'], 'Do tego czasu odbierz mu prawo zapisu, żeby nikt nie dopisywał po staremu.'),
    38: Q('B', 'Migracja działającego sklepu. Jaka kolejność?', ['Usuń, dodaj, kopiuj', 'Dodaj nowe, kopiuj, przełącz kod, usuń stare', 'Przełącz kod, potem dodaj tabele', 'Kopiuj, usuń, przełącz, dodaj'], 'W każdej chwili działa jakaś wersja i można się cofnąć.'),
    39: Q('D', 'Stary raport czyta tabelę arkusz, której już nie ma. Najmniejsza zmiana?', ['Przywrócić tabelę', 'Wyłączyć raport', 'Przepisać raport w tydzień', 'Zrobić widok o nazwie arkusz'], 'Widok łączy nowe tabele i udaje starą. Raport nie zauważy różnicy.'),
    40: Q('C', 'Tabela „imiona” z imie_id w kliencie. Co o niej myślisz?', ['Oszczędza miejsce i czas', 'Wymaga jej 3NF', 'Zbędna, imię to cecha osoby', 'Dobra, bo można poprawić imię wszystkim'], 'Poprawka „Ala” na „Alicja” zmieniłaby je wszystkim Alom.'),
    41: Q('C', 'Tabela krajów z kodem, nazwą i stawką VAT. Zostawić?', ['Nie, wystarczy tekst', 'Nie, bo krajów jest mało', 'Tak, kraj ma własne cechy', 'Tak, ale tylko gdy ma ponad 100 wierszy'], 'Zmiana stawki to jeden wiersz, a nie tysiące zamówień.'),
    42: Q('C', 'Strona produktu potrzebuje 12 JOIN-ów i działa 900 ms. Od czego zacząć?', ['Od jednej wielkiej tabeli', 'Od nowej bazy', 'Od planu zapytania i indeksów', 'Od usunięcia połowy kolumn z tabel'], 'Często brakuje jednego indeksu na kluczu obcym. Kopia danych to ostatni krok.'),
    43: Q('B', 'Co to jest denormalizacja?', ['Błąd w bazie', 'Świadome powtórzenie danych, zwykle dla szybkości', 'Usunięcie kluczy', 'Powrót do arkusza kalkulacyjnego w firmie'], 'Od bałaganu różni ją to, że wiadomo, gdzie jest oryginał i kto odświeża kopię.'),
    44: Q('C', 'Trzymasz kopię sumy zamówień w kliencie. Co musi być jasne?', ['Jaki ma kolor', 'Nic', 'Kto i kiedy ją odświeża', 'Ile znaków ma nazwa kolumny'], 'Bez tego po miesiącu nikt nie wie, której liczbie wierzyć.'),
    45: Q('A', 'Kopia i oryginał zmieniane jednocześnie. Jak uniknąć rozjazdu?', ['Obie zmiany w jednej transakcji', 'Zmienić kopię tydzień później', 'Najpierw kopia, a oryginał przy okazji', 'Zapisywać je z dwóch różnych programów'], 'Albo zapiszą się obie, albo żadna. Awaria w połowie niczego nie popsuje.'),
    46: Q('B', 'Co to jest widok zmaterializowany w PostgreSQL?', ['Zwykły widok', 'Zapisany wynik zapytania, odświeżany na żądanie', 'Kopia zapasowa', 'Tabela widoczna wyłącznie dla administratora'], 'REFRESH MATERIALIZED VIEW przelicza go od nowa. Do tego czasu pokazuje stare dane.'),
    47: Q('B', 'Baza do raportów (hurtownia) ma dużo powtórek. Czemu to działa?', ['To błąd projektu', 'Dane się tam nie zmieniają, są ładowane z oryginału', 'Raporty nie potrzebują prawdy', 'Hurtownie nie obsługują słowa JOIN'], 'Kłopoty z powtórkami biorą się ze zmian. Tu kopię tworzy jeden proces.'),
    48: Q('B', 'Dokument JSON z całym zamówieniem (np. MongoDB). Co trzeba przemyśleć?', ['Nic', 'Co zrobić, gdy zmieni się nazwa produktu w wielu dokumentach', 'Kolor dokumentu', 'Czy dokument zmieści się na jednej stronie'], 'To znów kopie. Dla zamówienia bywają zaletą, bo opisują przeszłość.'),
    49: Q('D', 'Ala ma w arkuszu trzy e-maile z różnych lat. Który wybrać?', ['Najkrótszy', 'Pierwszy alfabetycznie', 'Wszystkie naraz', 'Najnowszy, a resztę dać do sprawdzenia'], 'Reguła musi być zapisana, bo dotyczy tysięcy osób.'),
    50: Q('A', 'Ten sam produkt: „Szal wełniany”, „szal wełn.”, „SZAL”. Czemu DISTINCT nie pomoże?', ['Dla bazy to trzy różne teksty', 'DISTINCT działa tylko na liczbach', 'Nazwy są za długie', 'DISTINCT usuwa jedynie puste wiersze'], 'Potrzebna jest lista zamian, którą zatwierdzi człowiek.'),
    51: Q('B', 'Po normalizacji zapytanie ma 3 JOIN-y. Czy to źle?', ['Tak', 'Nie, bazy są do tego zrobione', 'Tak, limit to 2', 'Tak, każdy JOIN kopiuje całą tabelę na dysk'], 'Przy indeksach na kluczach łączenie kilku tabel trwa zwykle milisekundy.'),
    52: Q('B', 'Co zwykle daje normalizacja przy zapisie?', ['Wolniejszy zapis o połowę', 'Mniejszą zmianę: jeden wiersz', 'Brak zapisu', 'Automatyczną kopię każdej zmiany'], 'Zmiana nazwy produktu w arkuszu dotyka tysięcy wierszy i je blokuje.'),
    53: Q('A', 'Klucz obcy zamiast powtórzonego tekstu. Co jeszcze zyskujesz?', ['Baza sprawdza, czy klient istnieje', 'Krótsze hasła', 'Kolor w raporcie', 'Baza sama wymyśli brakujący e-mail klienta'], 'W arkuszu literówka „Aal” tworzy nowego klienta bez ostrzeżenia.'),
    54: Q('A', 'Tabela ma kolumny data_urodzenia i wiek. Którą usuniesz?', ['wiek', 'data_urodzenia', 'Obie', 'Żadnej, bo opisują różne rzeczy'], 'Wiek da się policzyć, a zapisany starzeje się sam.'),
    55: Q('D', 'Adres na fakturze z 2024, a klientka się przeprowadziła. Co ma pokazać faktura?', ['Nowy adres', 'Oba', 'Brak adresu', 'Adres z dnia wystawienia'], 'To fakt z przeszłości, więc kopia albo wersja adresu jest tu właściwa.'),
    56: Q('C', 'Kiedy zmiana danych klienta ma być widoczna w starych zamówieniach?', ['Zawsze', 'Nigdy', 'Zależy: telefon tak, adres dostawy nie', 'Tylko wtedy, gdy klient o to poprosi'], 'Przy każdej kolumnie zapytaj: „teraz” czy „wtedy”?'),
    57: Q('B', 'Od czego zaczniesz porządkowanie arkusza z 30 kolumnami?', ['Od usunięcia 10', 'Od pogrupowania kolumn według rzeczy, którą opisują', 'Od indeksów', 'Od posortowania kolumn alfabetycznie'], 'Grupy stają się tabelami: klient, produkt, zamówienie, dostawa.'),
    58: Q('A', 'Kolumna „uwagi”, w której są telefony, daty i rabaty. Co zrobisz?', ['Wydzielę to, po czym ktoś szuka, reszta zostaje', 'Usunę uwagi', 'Nic', 'Podzielę ją na uwagi1, uwagi2 i uwagi3'], 'Notatki są potrzebne ludziom, ale program ich nie zrozumie.'),
    59: Q('D', 'Po rozbiciu dwa ekrany nadal pokazują różne adresy. Co sprawdzisz?', ['Kable', 'Wersję Javy', 'Sortowanie', 'Czy któryś nie czyta starej tabeli albo pamięci podręcznej'], 'Pamięć podręczna to też kopia i też musi być odświeżana.'),
    60: Q('C', 'Czy tabela w 3NF może mieć powtarzające się wartości w kolumnie?', ['Nie', 'Tylko NULL', 'Tak, np. klient_id przy wielu zamówieniach', 'Tak, ale nie więcej niż dwa razy'], 'Powtarza się wskazanie, a nie sam fakt o kliencie.'),
    61: Q('D', 'Kod „PL” powtórzony w milionie wierszy. Czy trzeba go zastąpić numerem?', ['Tak, zawsze', 'Tak, dla 3NF', 'Tak, bo tekst jest zakazany', 'Nie, krótki i stały kod może być kluczem'], 'Kod „PL” się nie zmieni, a czytasz go od razu, bez JOIN.'),
    62: Q('D', 'Rozbito tabelę 1:1 na dwie, zawsze czytane razem. Co zyskano?', ['Szybkość', 'Porządek', 'Miejsce', 'Nic, doszedł tylko JOIN'], 'Dziel, gdy części mają różne prawa dostępu, rozmiar lub częstotliwość użycia.'),
    63: Q('D', 'Jak nazywa się zapis „wiersz, kolumna z listą numerów zamówień” u klienta?', ['Klucz obcy', '3NF', 'Indeks', 'Złamanie 1NF'], 'Klucz klienta zapisz w zamówieniu, wtedy lista powstaje sama z zapytania.'),
    64: Q('C', 'Wyniki ankiety: kolumny p1, p2, …, p40. Kiedy lepsze są wiersze?', ['Nigdy', 'Zawsze', 'Gdy pytania zmieniają się co miesiąc', 'Gdy ankietę wypełnia mniej niż 40 osób'], 'Nowe pytanie to wtedy nowy wiersz, a nie zmiana tabeli.'),
    65: Q('D', 'Po czym poznasz „kilka rzeczy w jednym wierszu”?', ['Po liczbie wierszy', 'Po typach', 'Po długości nazw', 'Grupy kolumn powtarzają się razem w wielu wierszach'], 'Klient, e-mail i adres zawsze pojawiają się trójkami. To osobna rzecz.'),
    66: Q('B', 'Dwie tabele: klienci i dostawcy, obie z adresem. Czy trzeba je łączyć?', ['Tak, zawsze', 'Nie, to różne rzeczy o podobnych kolumnach', 'Tak, wymaga tego 2NF', 'Tak, bo nazwy kolumn nie mogą się powtórzyć'], 'Powtarza się budowa, a nie fakt. Ta sama firma w obu rolach to osobna rozmowa.'),
    67: Q('A', 'Koszt normalizacji, o którym trzeba pamiętać?', ['Więcej łączeń i kolejność zapisu', 'Większe ryzyko sprzeczności', 'Więcej powtórek', 'Brak możliwości zrobienia raportu'], 'Najpierw klient, potem zamówienie, na końcu pozycje. Wszystko w jednej transakcji.'),
    68: Q('B', 'Boyce-Codd (BCNF), 4NF, 5NF. Co musisz wiedzieć na start?', ['Wszystko na pamięć', 'Że istnieją, a w pracy zwykle wystarcza 3NF', 'Że zastępują 3NF', 'Że bez nich baza się nie uruchomi'], 'Dotyczą rzadkich przypadków z kilkoma nakładającymi się kluczami.'),
    69: Q('D', 'Zapamiętaj 3NF jednym zdaniem.', ['Trzy tabele na projekt', 'Każda tabela ma id', 'Bez NULL', 'Kolumna zależy od klucza, całego klucza i tylko od klucza'], 'Klucz: 1NF, cały klucz: 2NF, tylko klucz: 3NF.'),
    70: Q('A', 'Encje JPA: Order ma pole customerEmail obok pola customer. O co zapytasz?', ['Czy to e-mail z chwili zakupu, czy powtórka', 'Czemu nie jest długie', 'Czy ma getter', 'Czy klasa ma właściwą liczbę adnotacji'], 'Dobra nazwa rozwiewa wątpliwość: emailAtPurchase.'),
    71: Q('A', 'Lista w Javie, List<String> tags w encji. Co zrobi @ElementCollection?', ['Osobną tabelę z wierszami', 'Tekst po przecinku', 'Nic', 'Kolumny tag1, tag2 i tag3 w tej samej tabeli'], 'W bazie zachowana jest więc 1NF, choć w kodzie to zwykła lista.'),
    72: Q('A', 'Kolega w każdej tabeli zapisuje nazwę klienta „dla wygody”. Jak go przekonasz?', ['Zapytam, co się stanie, gdy klient zmieni nazwę', 'Zabronię', 'Pokażę definicję z książki', 'Dopiszę nazwę klienta także w swoich tabelach'], 'Wygodę odczytu da widok albo gotowa metoda.'),
    73: Q('D', 'Które zapytanie jest prostsze w arkuszu niż po rozbiciu?', ['Zmiana e-maila', 'Lista produktów bez zakupów', 'Liczba klientów', '„Pokaż wszystko o zakupie nr 7”'], 'Arkusz wygrywa w jednym: czytaniu gotowego wiersza. Po rozbiciu ten sam wygląd da widok.'),
    74: Q('C', 'Przeniesiono dane i klient ma teraz dwa wiersze: „Ala” i „Ala ”. Jak uniknąć?', ['Usunąć obie', 'Dodać kolumnę ala2', 'Czyścić teksty przed DISTINCT', 'Sortować klientów przed przeniesieniem'], 'TRIM i wspólna wielkość liter, a na e-mailu UNIQUE.'),
    75: Q('A', 'Scalanie klientów po samym imieniu. Czym grozi?', ['Pomieszaniem danych różnych osób', 'Wolnym zapytaniem', 'Brakiem miejsca', 'Zbyt dużą liczbą klientów w tabeli'], 'Jedna Ala zobaczy zakupy drugiej. To także wyciek danych osobowych.'),
    76: Q('B', 'INSERT INTO zamowienia SELECT … JOIN klienci ON k.imie = a.klient. Dwie Ale w bazie. Skutek?', ['Nic', 'Każde zamówienie Ali powstanie dwa razy', 'Błąd składni', 'Zamówienia trafią zawsze do starszej Ali'], 'JOIN zwraca każdą pasującą parę. Klucz główny na numerze zgłosi wtedy błąd.'),
    77: Q('C', 'Suma po migracji jest dwa razy za duża. Pierwsze podejrzenie?', ['Inflacja', 'Zły typ', 'JOIN znalazł po dwie pary', 'Zbyt mała liczba wierszy w arkuszu'], 'Sprawdź, czy kolumna z ON jest unikalna po drugiej stronie.'),
    78: Q('D', 'Która zmiana w arkuszu jest bezpieczna bez rozbijania?', ['Zmiana e-maila w jednym wierszu', 'Usunięcie zakupu', 'Dodanie produktu bez zakupu', 'Dopisanie kolejnego zakupu istniejącego klienta'], 'Nawet ona kopiuje e-mail jeszcze raz, więc przepisanie z literówką zrobi nową osobę.'),
    79: Q('C', 'Dziennik zdarzeń zapisuje login i nazwę ekranu jako tekst. Czy to źle?', ['Tak, musi być 3NF', 'Tak, trzeba usunąć login', 'Nie, dziennik opisuje przeszłość i się nie zmienia', 'Nie, bo dzienników nikt nigdy nie czyta'], 'Po usunięciu użytkownika wpis nadal ma być czytelny.'),
    80: Q('A', 'Podsumowanie dzienne dostało spóźniony zapis. Jak je poprawić?', ['Przeliczyć cały dzień od nowa', 'Dodać ręcznie i zapomnieć', 'Zostawić', 'Usunąć spóźniony zapis ze sprzedaży'], 'DELETE dnia i INSERT z sumą w jednej transakcji można bezpiecznie powtarzać.'),
    81: Q('A', 'Trzy zdania klienta: „klient ma kartę”, „karta ma punkty”, „punkty giną po roku”. Gdzie zapiszesz punkty?', ['W osobnych wierszach z datą zdobycia', 'W jednej kolumnie punkty', 'W nazwie karty', 'W tekście z listą dat i liczb'], 'Bez daty przy każdej porcji nie wiadomo, które punkty wygasły.'),
    82: Q('C', 'Ile razy zapisujesz numer konta firmy na fakturach?', ['Raz na zawsze', 'Nigdy', 'Na każdej fakturze ten z dnia wystawienia', 'Tylko na pierwszej fakturze w miesiącu'], 'Faktura to dokument z przeszłości. Zmiana banku nie może zmienić starych.'),
    83: Q('B', 'Kto powinien rozstrzygnąć, który z dwóch adresów jest prawdziwy?', ['Programista', 'Dział obsługi albo klient', 'Baza', 'Osoba, która pierwsza zauważy różnicę'], 'Program może wskazać sprzeczność, ale prawdy nie zna.'),
    84: Q('B', 'Czemu nie zawsze robić najwyższej postaci normalnej?', ['Bo jest zakazana', 'Bo każdy podział kosztuje łączenie i pracę', 'Bo psuje dane', 'Bo baza zaokrągla wtedy wszystkie liczby'], 'Pytaj, jaki kłopot rozwiązuje dany podział. Jeśli żadnego, zostaw.'),
    85: Q('C', 'Test po migracji, który złapie najwięcej?', ['Czy strona się otwiera', 'Czy tabele mają nazwy', 'Zgodność liczby wierszy, sum i losowych klientów', 'Czy zapytania są krótsze niż przed zmianą'], 'Sama suma może się zgodzić przypadkiem, gdy dwa błędy się znoszą.'),
    86: Q('B', 'Czemu „zniknął produkt po usunięciu testowego zamówienia”?', ['Błąd dysku', 'Produkt był zapisany tylko w tym zamówieniu', 'Zadziałał indeks', 'Produkt miał zbyt długą nazwę w tabeli'], 'Anomalia usuwania. Produkt potrzebuje własnej tabeli.'),
    87: Q('A', 'Lepsza nazwa kolumny z ceną w pozycji zamówienia?', ['cena_zakupu', 'cena2', 'cena_kopia', 'cena_z_tabeli_produkty_zapisana_ponownie'], 'Mówi od razu, że to cena z tamtego dnia, i nikt jej nie „posprząta”.'),
    88: Q('B', 'Dane słownikowe (np. waluty) w pamięci aplikacji. Co to jest?', ['Normalizacja', 'Kopia, którą trzeba czasem odświeżyć', 'Klucz obcy', 'Druga baza, której nie wolno restartować'], 'Dla walut wystarczy raz dziennie albo przy starcie.'),
    89: Q('B', 'Jak wykryć, że kopia rozjechała się z oryginałem?', ['Czekać na skargę', 'Codzienne zapytanie porównujące obie', 'Restartować serwer', 'Policzyć, ile kolumn ma każda z tabel'], 'Wynik inny niż 0 wierszy to sygnał: napraw i znajdź, kto zapisał tylko w jednym miejscu.'),
    90: Q('D', 'Ile tabel powinien mieć dobry schemat sklepu?', ['Dokładnie 4', 'Jak najmniej', 'Jak najwięcej', 'Tyle, ile jest różnych rzeczy'], 'Liczba tabel nie jest celem. Celem jest jeden zapis każdego faktu.'),
    91: Q('D', 'Rekrutacja: „po co normalizacja?”', ['Żeby było więcej tabel', 'Żeby zapytania były krótsze', 'Bo tak uczą na studiach', 'Żeby fakt był w jednym miejscu i nie mógł sobie zaprzeczyć'], 'Dodaj trzy kłopoty: przy zmianie, dodawaniu i usuwaniu.'),
    92: Q('A', 'Rekrutacja: „podaj przykład złamania 3NF”', ['Telefon działu w tabeli pracowników', 'Lista telefonów w komórce', 'Brak klucza głównego', 'Tabela z trzema kolumnami liczbowymi'], 'Pracownik wyznacza dział, a dział telefon. Lista w komórce łamie 1NF.'),
    93: Q('B', 'Rekrutacja: „kiedy denormalizujesz?”', ['Na początku projektu', 'Po pomiarze, z planem odświeżania', 'Gdy nie lubię JOIN', 'Zawsze, bo dyski są dziś bardzo tanie'], 'Osobno wspomnij o danych historycznych. To nie jest denormalizacja.'),
    94: Q('D', 'Które zdanie jest fałszywe?', ['1NF zakazuje list w komórce', '2NF dotyczy kluczy z kilku kolumn', '3NF usuwa zależności przez pośrednika', '3NF zakazuje kluczy obcych'], 'Klucze obce to właśnie sposób na łączenie rozbitych tabel.'),
    95: Q('A', 'Wybierz tabelę w 3NF.', ['pozycje (zamowienie_id, produkt_id, sztuk, cena_zakupu)', 'pozycje (zamowienie_id, produkt_id, nazwa_produktu)', 'zamowienia (id, klient_id, email_klienta)', 'klienci (id, imie, telefony_po_przecinku)'], 'Sztuki i cena zakupu zależą od całej pary.'),
    96: Q('A', '„Zmieniłam nazwisko, a na liście zamówień jest stare”. Co podejrzewasz?', ['Nazwisko skopiowane do zamówień', 'Zły indeks', 'Zły JOIN', 'Zbyt długie nazwisko w formularzu'], 'Ustal, czy lista ma pokazywać stan z dnia zakupu, czy obecny.'),
    97: Q('A', '„Raport w poniedziałek różni się od systemu”. Co sprawdzisz najpierw?', ['Kiedy odświeżono dane raportu', 'Kolor wykresu', 'Wersję Excela', 'Czy system działa także w niedzielę'], 'Podpis „stan na” przy raporcie kończy większość takich zgłoszeń.'),
    98: Q('D', 'Ułóż kolejność rozbijania arkusza.', ['Usuń, zaprojektuj, przenieś', 'Przenieś, sprawdź sprzeczności, zaprojektuj', 'Klucze, usuń, sumy', 'Rzeczy, sprzeczności, przeniesienie, porównanie, usunięcie'], 'Każdy krok da się powtórzyć, dopóki stary arkusz istnieje.'),
    99: Q('A', 'Który zapis powtórki jest w porządku?', ['adres dostawy z dnia wysyłki w zamówieniu', 'e-mail klienta w każdej wizycie', 'nazwa działu przy każdym pracowniku', 'wiek obok daty urodzenia dla wygody'], 'Pierwszy opisuje przeszłość i ma się nie zmieniać.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Jedna tabela jest najszybsza', 'Każda powtórka to błąd', 'Każdy fakt zapisz raz, a kopię rób świadomie', 'Im wyższa postać normalna, tym lepsza baza'], 'Przy każdej kolumnie zapytaj: od czego zależy ta wartość?'),
  },
  grafiki: [
    { plik: 'q-zmiana', pytania: [2, 15, 16], svg: ['tabele', { title: 'Ala przeprowadza się do Lublina',
      alt: 'W arkuszu poprawiono jeden z dwóch wierszy Ali i są dwa miasta. Po rozbiciu miasto jest w jednym wierszu klienta.',
      tables: [{ name: 'arkusz: poprawiono jeden wiersz', cols: ['nr', 'klient', 'miasto'], rows: [[1, 'Ala', 'Radom'], [2, 'Ala', 'Lublin'], [3, 'Olek', 'Kielce']], cell: { '0,2': 'no', '1,2': 'no' }, tone: 'no' }, { name: 'klienci: jeden wiersz Ali', cols: ['id', 'imie', 'miasto'], rows: [[1, 'Ala', 'Lublin'], [2, 'Olek', 'Kielce']], cell: { '0,2': 'ok' }, tone: 'ok' }], arrow: 'rozbij', note: 'Po rozbiciu nie da się zapomnieć o drugim wierszu, bo go nie ma.' }] },
    { plik: 'q-usuwanie', pytania: [4, 14, 86], svg: ['tabele', { title: 'Usuwasz zamówienie 3',
      alt: 'W arkuszu razem z zamówieniem numer 3 znika jedyna wiadomość o Olku z Kielc.',
      tables: [{ name: 'arkusz', cols: ['nr', 'klient', 'miasto', 'produkt'], rows: [[1, 'Ala', 'Radom', 'kalosze'], [2, 'Ala', 'Radom', 'szal'], [3, 'Olek', 'Kielce', 'szal']], mark: { 2: 'no' }, tone: 'no' }], note: 'Chcesz usunąć zakup, a tracisz też klienta. Ala jest bezpieczna, bo ma dwa zakupy.' }] },
    { plik: 'q-zalezy', pytania: [7, 25, 26], svg: ['tabele', { title: 'Klucz to para (zamowienie, produkt)',
      alt: 'Kolumna sztuk zależy od całej pary. Kolumna nazwa zależy tylko od produktu, więc przy produkcie 7 powtarza się słowo szal.',
      tables: [{ name: 'pozycje', cols: ['zamowienie', 'produkt', 'sztuk', 'nazwa'], rows: [[1, 7, 2, 'szal'], [2, 7, 1, 'szal'], [2, 8, 1, 'kapcie']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '0,3': 'no', '1,3': 'no' } }], note: 'Sztuki zmieniają się z parą. Nazwa zależy od samego produktu, więc przenieś ją do produktów.' }] },
    { plik: 'q-posrednik', pytania: [9, 10, 27, 92], svg: ['przeplyw', { title: 'Telefon działu w tabeli pracowników',
      alt: 'Pracownik wyznacza dział, a dział wyznacza telefon. Telefon zależy od pracownika tylko przez dział.',
      steps: [{ code: 'pracownik', lines: ['Ala, klucz', 'tabeli'], tone: 'net' }, { code: 'dział', lines: ['sklep, zwykła', 'kolumna'], tone: 'host' }, { code: 'telefon', lines: ['100, zależy', 'od działu'], tone: 'no' }], note: 'Jest pośrednik, więc telefon przenieś do tabeli działów.' }] },
    { plik: 'q-kopia', pytania: [31, 55, 56, 99], svg: ['warstwy', { title: 'Powtórka czy osobny fakt?',
      alt: 'Cena w produkcie mówi, ile kosztuje teraz. Cena w pozycji, ile zapłacono wtedy. E-mail w kliencie jest aktualny, a e-mail w każdym zakupie to zbędna powtórka.',
      rows: [{ name: 'produkty.cena', desc: 'ile kosztuje teraz', tag: 'oryginał', tone: 'net' }, { name: 'pozycje.cena_zakupu', desc: 'ile zapłacono wtedy', tag: 'osobny fakt', tone: 'ok' }, { name: 'klienci.email', desc: 'gdzie pisać teraz', tag: 'oryginał', tone: 'net' }, { name: 'zakupy.email', desc: 'też „gdzie pisać teraz”', tag: 'powtórka', tone: 'no' }], note: 'Zapytaj: czy po zmianie oryginału ta wartość też ma się zmienić?' }] },
  ],
};
