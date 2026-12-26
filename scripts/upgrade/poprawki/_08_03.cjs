// 08/03 projektowanie tabel: 1:1, 1:N, M:N, nazwy, listy w komorce, historia, warianty, rezerwacje
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const lista = tab('ksiazki', 'id INT, tytul VARCHAR(20), tagi VARCHAR(40)', [[1, 'Lalka', '1,12'], [2, 'Potop', '2'], [3, 'Solaris', '12']]);
const prod = tab('produkty', 'id INT, nazwa VARCHAR(20)', [[1, 'kalosze'], [2, 'kapcie']]);
const poz = tab('pozycje', 'zamowienie_id INT, produkt_id INT, sztuk INT', [[10, 1, 1], [10, 2, 3], [11, 1, 2]]);
const ceny = tab('ceny', 'produkt_id INT, od DATE, cena INT', [[1, '2026-01-01', 80], [1, '2026-06-01', 95], [1, '2027-01-01', 99]]);
const rez = tab('rezerwacje', 'pokoj INT, od DATE, koniec DATE', [[7, '2026-05-10', '2026-05-12'], [7, '2026-05-15', '2026-05-20']]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Ktoś mówi: „potrzebuję aplikacji do rezerwacji pokoi”. Zanim powstanie kod, trzeba zdecydować, jakie będą tabele. Dobry układ sprawia, że zapytania są proste, a błędne dane w ogóle nie wejdą. Nauczysz się przechodzić od zdań klienta do tabel.' },
    { naglowek: 'Kiedy osobna tabela, a kiedy zwykła kolumna', nowyNaglowek: 'Kolumna czy tabela?', tekst: 'Zadaj dwa pytania. Czy tego może być kilka? Czy to coś ma własne cechy? Jeśli choć raz „tak”, zrób osobną tabelę. Data urodzenia jest jedna, więc to kolumna. Telefonów może być kilka, więc to tabela.' },
    { naglowek: 'Relacje jak rodzaje związków w prawdziwym życiu', nowyNaglowek: 'Szkoła na trzy sposoby', tekst: 'Uczeń i jego legitymacja: jeden do jednego. Klasa i uczniowie: jedna klasa ma wielu uczniów, a uczeń jedną klasę. Uczniowie i kółka zainteresowań: uczeń chodzi na kilka, a kółko ma wielu uczniów. Do trzeciego przypadku nauczycielka prowadzi listę zapisów. Ta lista to dodatkowa tabela.' },
    { naglowek: 'Trzy typy relacji — jak je rozpoznać technicznie', nowyNaglowek: 'Trzy rodzaje powiązań', tekst: 'Różnią się tym, gdzie leży klucz obcy:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Ile może być po każdej stronie?',
      alt: 'Jeden do jednego: klucz obcy i UNIQUE. Jeden do wielu: klucz obcy po stronie wiele. Wiele do wielu: tabela pośrednia z dwoma kluczami.',
      rows: [{ name: '1 : 1', desc: 'uczeń i legitymacja: klucz obcy z UNIQUE', tag: 'rzadko', tone: 'host' }, { name: '1 : N', desc: 'klasa i uczniowie: klucz obcy u ucznia', tag: 'najczęściej', tone: 'ok' }, { name: 'M : N', desc: 'uczniowie i kółka: tabela zapisów', tag: 'dwa klucze', tone: 'vio' }], note: 'Czytaj w obie strony: ile kółek ma uczeń, ilu uczniów ma kółko.' }] } },
    { naglowek: 'Budowa schematu z relacją 1:N', nowyNaglowek: 'Praktyka: od zdań do tabel', tekst: '„Produkt ma kilka zdjęć w ustalonej kolejności i kilka rozmiarów, każdy z liczbą sztuk”:', kod: `CREATE TABLE produkty (
    id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nazwa VARCHAR(100) NOT NULL
);

CREATE TABLE zdjecia (
    id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    produkt_id INT NOT NULL REFERENCES produkty (id),
    plik       VARCHAR(200) NOT NULL,
    kolejnosc  INT NOT NULL                       -- baza sama nie pamięta kolejności
);

CREATE TABLE rozmiary (
    produkt_id INT NOT NULL REFERENCES produkty (id),
    rozmiar    INT NOT NULL,
    sztuk      INT NOT NULL CHECK (sztuk >= 0),   -- nie sprzedasz więcej, niż masz
    PRIMARY KEY (produkt_id, rozmiar)
);` },
    { naglowek: 'Relacja M:N przez tabelę pośrednią', nowyNaglowek: 'Praktyka: tabela w środku', tekst: 'Zamówienie ma wiele produktów, a produkt trafia do wielu zamówień:', kod: `CREATE TABLE pozycje (
    zamowienie_id INT NOT NULL REFERENCES zamowienia (id),
    produkt_id    INT NOT NULL REFERENCES produkty (id),
    sztuk         INT NOT NULL CHECK (sztuk > 0),      -- należy do pary
    cena          DECIMAL(10,2) NOT NULL,              -- z dnia zakupu
    PRIMARY KEY (zamowienie_id, produkt_id)
);

SELECT p.nazwa, x.sztuk
FROM pozycje x
JOIN produkty p ON p.id = x.produkt_id
WHERE x.zamowienie_id = 10;` },
    { naglowek: 'Jak zaprojektować schemat od zera', nowyNaglowek: 'Od rozmowy do tabel', tekst: 'Weź zdanie klienta i podkreśl rzeczy:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: '„Klient rezerwuje pokój na kilka nocy”',
      alt: 'Rzeczy to klient, pokój i rezerwacja. Potem ich cechy, pytanie ile, reguły i sprawdzenie na przykładach.',
      steps: [{ code: 'rzeczy', lines: ['klient, pokój,', 'rezerwacja'], tone: 'net' }, { code: 'cechy', lines: ['imię, numer,', 'daty'], tone: 'net' }, { code: 'ile?', lines: ['pokój ma wiele', 'rezerwacji'], tone: 'vio' }, { code: 'reguły', lines: ['nocy się nie', 'nakładają'], tone: 'host' }, { code: 'próba', lines: ['wpisz trzy', 'przykłady'], tone: 'ok' }], note: 'Ostatni krok na kartce znajdzie błąd, zanim powstanie kod.' }] } },
    { naglowek: 'Dobre nazewnictwo tabel i kolumn', nowyNaglowek: 'Ściąga', tekst: 'Zasady, które spotkasz w większości projektów:', kod: `tabele      liczba mnoga, małe litery           klienci, pozycje_zamowien
kolumny     liczba pojedyncza, podkreślenia     data_urodzenia
klucz       id
klucz obcy  nazwa rzeczy + _id                  klient_id, adres_dostawy_id
tak lub nie pytanie z odpowiedzią               aktywny, czy_oplacone
czas        kiedy to było                       utworzono, oplacono

unikaj      order, user, group                  to słowa zajęte przez SQL
unikaj      "Klienci" w cudzysłowie             potem trzeba go pisać zawsze
unikaj      data1, pole2, inne                  nikt nie wie, co to
nie mieszaj polskiego i angielskiego            wybierz jeden język` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Start projektu: rysunek tabel na tablicy, zanim ktoś otworzy IntelliJ.\n- „Dodajcie drugi telefon klienta” po roku pracy aplikacji.\n- Rozmowa o pracę: „zaprojektuj tabele dla kina”.\n- Przegląd kodu: nowa migracja z kolumną na listę po przecinku.' },
    { naglowek: 'Pułapka: próba zapisania relacji M:N bez tabeli pośredniej', nowyNaglowek: 'Pułapki', tekst: '- Lista w komórce („1,12”): szukanie „1” znajdzie też „12”.\n- Kolumny `telefon1`, `telefon2`, `telefon3`: czwarty się nie zmieści.\n- Kolejność zdjęć bez kolumny `kolejnosc`: jest przypadkowa.\n- Nadpisana cena: nie wiesz, ile kosztowało w maju.\n- Tabela „wszystko” z 80 kolumnami, zwykle pustymi.\n- Tabela na jedną wartość: niepotrzebne łączenie.\n- Projekt na zapas: tabele, których nikt nigdy nie użył.' },
    { naglowek: 'Błędna próba M:N bez tabeli pośredniej', nowyNaglowek: 'Źle: wszystko w jednej tabeli', tekst: 'Lista w tekście i ponumerowane kolumny:', kod: `CREATE TABLE produkty (
    id        INT PRIMARY KEY,
    nazwa     VARCHAR(100),
    kategorie VARCHAR(200),        -- '1,12,7'
    rozmiar1  INT, sztuk1 INT,
    rozmiar2  INT, sztuk2 INT,     -- a trzeci rozmiar?
    zdjecia   VARCHAR(2000)        -- 'a.png;b.png'
);

-- Produkty z kategorii 1? To znajdzie też 12 i 21:
SELECT nazwa FROM produkty WHERE kategorie LIKE '%1%';` },
    { naglowek: 'Naprawa: tabela pośrednia dla relacji M:N', nowyNaglowek: 'Dobrze: jeden wiersz, jeden fakt', tekst: 'Każda para to osobny wiersz, więc szukanie jest proste:', kod: `CREATE TABLE produkty_kategorie (
    produkt_id   INT NOT NULL REFERENCES produkty (id),
    kategoria_id INT NOT NULL REFERENCES kategorie (id),
    PRIMARY KEY (produkt_id, kategoria_id)
);

SELECT p.nazwa                                   -- dokładnie kategoria 1
FROM produkty p
JOIN produkty_kategorie x ON x.produkt_id = p.id
WHERE x.kategoria_id = 1;

SELECT kategoria_id, COUNT(*)                    -- ile produktów w każdej
FROM produkty_kategorie
GROUP BY kategoria_id;` },
    { naglowek: 'Kiedy który typ relacji', nowyNaglowek: 'Który układ wybrać?', tekst: '- Najwyżej jedno i zawsze czytane razem: zwykłe kolumny.\n- Najwyżej jedno, ale duże, tajne lub rzadkie: osobna tabela 1:1.\n- Wiele po jednej stronie: klucz obcy.\n- Wiele po obu stronach: tabela pośrednia.\n- Trzy możliwe wartości na zawsze: `CHECK` albo enum, bez osobnej tabeli.' },
    { naglowek: 'Podsumowanie', tekst: 'Rzeczy stają się tabelami, a ich cechy kolumnami. Pytanie „ile po każdej stronie?” wybiera powiązanie. Jeden wiersz to jeden fakt, a w komórce jest jedna wartość. Zanim zapiszesz skrypt, wpisz na kartce kilka prawdziwych przykładów i zadaj im pytania klienta.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Tagi książek są zapisane w jednej kolumnie: „1,12”. Pokaż, że szukanie tagu 1 zwraca za dużo. Napraw tabelą pośrednią.', hint: 'LIKE \'%1%\' trafi też w 12. W tabeli pośredniej jest zwykłe tag_id = 1.', solution: P(`CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(20), tagi VARCHAR(40));
INSERT INTO ksiazki VALUES (1, 'Lalka', '1,12'), (2, 'Potop', '2'), (3, 'Solaris', '12');
CREATE TABLE ksiazki_tagi (ksiazka_id INT REFERENCES ksiazki, tag_id INT, PRIMARY KEY (ksiazka_id, tag_id));
INSERT INTO ksiazki_tagi VALUES (1, 1), (1, 12), (2, 2), (3, 12);`, `db.show("SELECT tytul FROM ksiazki WHERE tagi LIKE '%1%' ORDER BY id"); // Lalka, Solaris - Solaris nie ma tagu 1
db.show("SELECT k.tytul FROM ksiazki k JOIN ksiazki_tagi x ON x.ksiazka_id = k.id WHERE x.tag_id = 1"); // Lalka`) },
    2: { prompt: 'Zrób profil użytkownika w osobnej tabeli 1:1. Baza ma odrzucić drugi profil tej samej osoby i profil nieistniejącej osoby.', hint: 'uzytkownik_id może być jednocześnie kluczem głównym i obcym.', solution: P(`CREATE TABLE uzytkownicy (id INT PRIMARY KEY, email VARCHAR(60) NOT NULL);
CREATE TABLE profile (uzytkownik_id INT PRIMARY KEY REFERENCES uzytkownicy (id), opis VARCHAR(500));
INSERT INTO uzytkownicy VALUES (1, 'ala@x.pl'), (2, 'olek@x.pl');`, `System.out.println("pierwszy: " + db.attempt("INSERT INTO profile VALUES (1, 'lubię góry')")); // przyjęte
System.out.println("drugi: " + db.attempt("INSERT INTO profile VALUES (1, 'i morze')"));       // odrzucone, kod 23505
System.out.println("obcy: " + db.attempt("INSERT INTO profile VALUES (9, 'kto to?')"));        // odrzucone, kod 23506
db.show("SELECT u.email, p.opis FROM uzytkownicy u LEFT JOIN profile p ON p.uzytkownik_id = u.id ORDER BY u.id"); // Olek bez opisu`) },
    3: { prompt: 'Tabela ma kolumny telefon1 i telefon2. Przenieś numery do osobnej tabeli, pomiń puste i dodaj trzeci numer.', hint: 'INSERT INTO telefony SELECT … WHERE telefon1 IS NOT NULL UNION ALL …', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), telefon1 VARCHAR(20), telefon2 VARCHAR(20));
INSERT INTO klienci VALUES (1, 'Ala', '111', '222'), (2, 'Olek', '333', NULL);
CREATE TABLE telefony (klient_id INT NOT NULL REFERENCES klienci (id), numer VARCHAR(20) NOT NULL, PRIMARY KEY (klient_id, numer));`, `db.run("INSERT INTO telefony SELECT id, telefon1 FROM klienci WHERE telefon1 IS NOT NULL UNION ALL SELECT id, telefon2 FROM klienci WHERE telefon2 IS NOT NULL");
db.run("ALTER TABLE klienci DROP COLUMN telefon1; ALTER TABLE klienci DROP COLUMN telefon2");
db.run("INSERT INTO telefony VALUES (1, '444')"); // trzeci numer bez zmiany tabeli
db.show("SELECT k.imie, COUNT(*) AS numerow FROM klienci k JOIN telefony t ON t.klient_id = k.id GROUP BY k.id, k.imie ORDER BY k.id"); // Ala 3, Olek 1`) },
    4: { prompt: 'Zamówienie ma produkty z liczbą sztuk. Wypisz wartość każdego zamówienia i trzy najczęściej kupowane produkty.', hint: 'Tabela pozycje: SUM(sztuk * cena) oraz SUM(sztuk).', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20));
CREATE TABLE pozycje (zamowienie_id INT, produkt_id INT REFERENCES produkty, sztuk INT CHECK (sztuk > 0), cena INT, PRIMARY KEY (zamowienie_id, produkt_id));
INSERT INTO produkty VALUES (1, 'kalosze'), (2, 'kapcie'), (3, 'szal');
INSERT INTO pozycje VALUES (10, 1, 1, 80), (10, 2, 3, 30), (11, 2, 1, 30), (12, 3, 2, 45);`, `db.show("SELECT zamowienie_id, SUM(sztuk * cena) AS wartosc FROM pozycje GROUP BY zamowienie_id ORDER BY zamowienie_id"); // 170, 30, 90
db.show("SELECT p.nazwa, SUM(x.sztuk) AS sztuk FROM pozycje x JOIN produkty p ON p.id = x.produkt_id GROUP BY p.id, p.nazwa ORDER BY sztuk DESC LIMIT 3"); // kapcie 4, szal 2, kalosze 1`) },
    5: { prompt: 'Sprawdź, które nazwy sprawiają kłopot: order, user, Klienci w cudzysłowie, klienci. Pokaż, jak trzeba je potem pisać.', hint: 'Nazwa w podwójnym cudzysłowie pamięta wielkość liter.', solution: P('', `for (String name : List.of("order", "user", "\\"Klienci\\"", "zamowienia")) System.out.println(name + ": " + db.attempt("CREATE TABLE " + name + " (id INT)"));
System.out.println("SELECT z Klienci: " + db.attempt("SELECT * FROM Klienci"));         // odrzucone, baza szuka KLIENCI
System.out.println("SELECT z cudzysłowem: " + db.attempt("SELECT * FROM \\"Klienci\\"")); // przyjęte
System.out.println("ZAMOWIENIA i zamowienia: " + db.attempt("SELECT * FROM ZAMOWIENIA")); // przyjęte
// order i user są zajęte przez SQL. Pisz zamowienia, uzytkownicy albo orders, app_users.`) },
    6: { prompt: 'Zamówienie ma kolumny produkt1, produkt2, produkt3. Spróbuj odpowiedzieć „ile razy kupiono kapcie?”, a potem zrób to na wierszach.', hint: 'W pierwszej wersji trzeba dodać trzy warunki. W drugiej wystarczy jeden.', solution: P(`CREATE TABLE zle (id INT, produkt1 VARCHAR(20), produkt2 VARCHAR(20), produkt3 VARCHAR(20));
INSERT INTO zle VALUES (10, 'kalosze', 'kapcie', NULL), (11, 'kapcie', NULL, NULL), (12, 'szal', 'beret', 'kapcie');
CREATE TABLE pozycje (zamowienie_id INT, produkt VARCHAR(20));
INSERT INTO pozycje VALUES (10, 'kalosze'), (10, 'kapcie'), (11, 'kapcie'), (12, 'szal'), (12, 'beret'), (12, 'kapcie');`, `db.show("SELECT COUNT(*) AS z_kolumn FROM zle WHERE produkt1 = 'kapcie' OR produkt2 = 'kapcie' OR produkt3 = 'kapcie'"); // 3
db.show("SELECT COUNT(*) AS z_wierszy FROM pozycje WHERE produkt = 'kapcie'");                                         // 3
db.show("SELECT produkt, COUNT(*) AS ile FROM pozycje GROUP BY produkt ORDER BY ile DESC, produkt");                    // cały ranking jednym pytaniem`) },
    7: { prompt: 'Buty mają rozmiary i kolory, a każda odmiana własną liczbę sztuk. Sprzedaj jedną parę 39 czarne i nie pozwól zejść poniżej zera.', hint: 'Tabela odmiany z UNIQUE (produkt_id, rozmiar, kolor) i CHECK (sztuk >= 0).', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20));
CREATE TABLE odmiany (id INT PRIMARY KEY, produkt_id INT NOT NULL REFERENCES produkty, rozmiar INT NOT NULL, kolor VARCHAR(20) NOT NULL, sztuk INT NOT NULL CHECK (sztuk >= 0),
    UNIQUE (produkt_id, rozmiar, kolor));
INSERT INTO produkty VALUES (1, 'kalosze');
INSERT INTO odmiany VALUES (1, 1, 39, 'czarne', 1), (2, 1, 39, 'żółte', 5), (3, 1, 40, 'czarne', 0);`, `String sell = "UPDATE odmiany SET sztuk = sztuk - 1 WHERE produkt_id = 1 AND rozmiar = 39 AND kolor = 'czarne'";
System.out.println("pierwsza para: " + db.attempt(sell)); // przyjęte
System.out.println("druga para: " + db.attempt(sell));    // odrzucone, kod 23513
System.out.println("ta sama odmiana drugi raz: " + db.attempt("INSERT INTO odmiany VALUES (4, 1, 39, 'żółte', 9)")); // odrzucone, kod 23505
db.show("SELECT rozmiar, kolor FROM odmiany WHERE sztuk > 0 ORDER BY rozmiar, kolor"); // 39 żółte`) },
    8: { prompt: 'Zdjęcia produktu mają kolejność, a pierwsze jest główne. Zamień miejscami pierwsze z trzecim i pokaż listę.', hint: 'Kolumna kolejnosc. Zamiana jednym UPDATE z CASE.', solution: P(`CREATE TABLE zdjecia (id INT PRIMARY KEY, produkt_id INT NOT NULL, plik VARCHAR(20) NOT NULL, kolejnosc INT NOT NULL);
INSERT INTO zdjecia VALUES (1, 7, 'przod.png', 1), (2, 7, 'bok.png', 2), (3, 7, 'spod.png', 3);`, `db.run("UPDATE zdjecia SET kolejnosc = CASE kolejnosc WHEN 1 THEN 3 WHEN 3 THEN 1 END WHERE produkt_id = 7 AND kolejnosc IN (1, 3)");
db.show("SELECT plik FROM zdjecia WHERE produkt_id = 7 ORDER BY kolejnosc");         // spod, bok, przod
db.show("SELECT plik AS glowne FROM zdjecia WHERE produkt_id = 7 ORDER BY kolejnosc LIMIT 1"); // spod.png
// Osobna kolumna „główne” mogłaby wskazać dwa zdjęcia naraz albo żadnego.`) },
    9: { prompt: 'Zapisuj historię cen zamiast nadpisywać. Odpowiedz, ile produkt kosztował 1 maja i ile kosztuje 1 lipca.', hint: 'Wiersz: produkt, od kiedy, cena. Szukaj ostatniego wiersza z datą „od” nie późniejszą niż podana.', solution: P(`CREATE TABLE ceny (produkt_id INT NOT NULL, od DATE NOT NULL, cena INT NOT NULL, PRIMARY KEY (produkt_id, od));
INSERT INTO ceny VALUES (1, '2026-01-01', 80), (1, '2026-06-01', 95), (1, '2027-01-01', 99);`, `for (String day : List.of("2026-05-01", "2026-07-01", "2025-12-31")) {
    try (PreparedStatement query = db.connection.prepareStatement("SELECT cena FROM ceny WHERE produkt_id = 1 AND od <= ? ORDER BY od DESC LIMIT 1")) {
        query.setObject(1, LocalDate.parse(day));
        try (ResultSet rows = query.executeQuery()) {
            System.out.println(day + ": " + (rows.next() ? rows.getInt(1) + " zł" : "jeszcze nie sprzedawany"));
        }
    }
}
// 80 zł, 95 zł, jeszcze nie sprzedawany. Podwyżka na nowy rok jest już wpisana i zadziała sama.`) },
    10: { prompt: 'Klientka ma kilka adresów i jeden domyślny. Nie pozwól, by domyślne były dwa, i zmień domyślny jednym poleceniem.', hint: 'Zamiast znacznika przy adresie trzymaj w kliencie domyslny_adres_id.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), domyslny_adres_id INT);
CREATE TABLE adresy (id INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci, miasto VARCHAR(20), UNIQUE (id, klient_id));
ALTER TABLE klienci ADD FOREIGN KEY (domyslny_adres_id, id) REFERENCES adresy (id, klient_id);
INSERT INTO klienci VALUES (1, 'Ala', NULL), (2, 'Olek', NULL);
INSERT INTO adresy VALUES (10, 1, 'Radom'), (11, 1, 'Kielce'), (12, 2, 'Lublin');`, `db.run("UPDATE klienci SET domyslny_adres_id = 10 WHERE id = 1");
db.run("UPDATE klienci SET domyslny_adres_id = 11 WHERE id = 1"); // jedna kolumna, więc zawsze jeden domyślny
System.out.println("cudzy adres: " + db.attempt("UPDATE klienci SET domyslny_adres_id = 12 WHERE id = 1")); // odrzucone
db.show("SELECT k.imie, a.miasto FROM klienci k LEFT JOIN adresy a ON a.id = k.domyslny_adres_id ORDER BY k.id"); // Ala Kielce, Olek null
// Klucz obcy z dwóch kolumn pilnuje, by adres należał do tej samej osoby.`) },
    11: { prompt: 'Zapisuj każdą zmianę stanu paczki z datą. Wypisz obecny stan każdej paczki i czas od nadania do doręczenia.', hint: 'Obecny stan to wiersz z największą datą dla paczki.', solution: P(`CREATE TABLE stany (paczka_id INT NOT NULL, kiedy TIMESTAMP NOT NULL, stan VARCHAR(20) NOT NULL, PRIMARY KEY (paczka_id, kiedy));
INSERT INTO stany VALUES (1, '2026-05-04 10:00:00', 'nadana'), (1, '2026-05-05 08:00:00', 'w drodze'), (1, '2026-05-06 12:00:00', 'doręczona'), (2, '2026-05-06 09:00:00', 'nadana');`, `db.show("""
        SELECT s.paczka_id, s.stan
        FROM stany s
        WHERE s.kiedy = (SELECT MAX(kiedy) FROM stany WHERE paczka_id = s.paczka_id)
        ORDER BY s.paczka_id"""); // 1 doręczona, 2 nadana
db.show("SELECT paczka_id, DATEDIFF('HOUR', MIN(kiedy), MAX(kiedy)) AS godzin FROM stany GROUP BY paczka_id HAVING MAX(CASE WHEN stan = 'doręczona' THEN 1 ELSE 0 END) = 1"); // 1 | 50`) },
    12: { prompt: 'Zapisz godziny otwarcia z przerwą obiadową. Sprawdź, czy sklep jest otwarty we wtorek o 10:00, 13:30 i w niedzielę.', hint: 'Jeden wiersz to jeden przedział: dzien, od, koniec. Przerwa to dwa wiersze tego samego dnia.', solution: P(`CREATE TABLE godziny (dzien INT NOT NULL CHECK (dzien BETWEEN 1 AND 7), od TIME NOT NULL, koniec TIME NOT NULL, CHECK (od < koniec));
INSERT INTO godziny VALUES (2, '08:00:00', '13:00:00'), (2, '14:00:00', '18:00:00');`, `for (LocalDateTime when : List.of(LocalDateTime.of(2026, 5, 5, 10, 0), LocalDateTime.of(2026, 5, 5, 13, 30), LocalDateTime.of(2026, 5, 5, 18, 0), LocalDateTime.of(2026, 5, 10, 10, 0))) {
    try (PreparedStatement query = db.connection.prepareStatement("SELECT COUNT(*) FROM godziny WHERE dzien = ? AND od <= ? AND koniec > ?")) {
        query.setInt(1, when.getDayOfWeek().getValue()); // 1 to poniedziałek
        query.setObject(2, when.toLocalTime());
        query.setObject(3, when.toLocalTime());
        try (ResultSet rows = query.executeQuery()) {
            rows.next();
            System.out.println(when + ": " + (rows.getInt(1) > 0 ? "otwarte" : "zamknięte"));
        }
    }
}
// 10:00 otwarte, 13:30 zamknięte, 18:00 zamknięte, niedziela zamknięte (brak wiersza)`) },
    13: { prompt: 'Pokój jest zajęty 10–12 maja. Sprawdź, które prośby kolidują: 8–10, 11–14, 9–20, 12–13. Dzień wyjazdu jest wolny.', hint: 'Dwa pobyty nachodzą na siebie, gdy od1 < koniec2 i od2 < koniec1.', solution: P(`CREATE TABLE rezerwacje (id INT PRIMARY KEY, pokoj INT NOT NULL, od DATE NOT NULL, koniec DATE NOT NULL, CHECK (od < koniec));
INSERT INTO rezerwacje VALUES (1, 7, '2026-05-10', '2026-05-12');`, `for (int[] days : new int[][]{{8, 10}, {11, 14}, {9, 20}, {12, 13}}) {
    LocalDate from = LocalDate.of(2026, 5, days[0]);
    LocalDate to = LocalDate.of(2026, 5, days[1]);
    try (PreparedStatement query = db.connection.prepareStatement("SELECT COUNT(*) FROM rezerwacje WHERE pokoj = 7 AND od < ? AND koniec > ?")) {
        query.setObject(1, to);
        query.setObject(2, from);
        try (ResultSet rows = query.executeQuery()) {
            rows.next();
            System.out.println(days[0] + "-" + days[1] + ": " + (rows.getInt(1) == 0 ? "wolny" : "zajęty"));
        }
    }
}
// 8-10 wolny, 11-14 zajęty, 9-20 zajęty, 12-13 wolny`) },
    14: { prompt: 'Dwie osoby rezerwują ten sam pokój jednocześnie i obie widzą „wolny”. Zmień układ tak, by baza sama odrzuciła drugą.', hint: 'Jeden wiersz na każdą noc i UNIQUE (pokoj, noc).', solution: P('CREATE TABLE noce (rezerwacja_id INT NOT NULL, pokoj INT NOT NULL, noc DATE NOT NULL, PRIMARY KEY (pokoj, noc));', `System.out.println("Ala 10-12: " + book(db, 1, LocalDate.of(2026, 5, 10), LocalDate.of(2026, 5, 12)));  // zarezerwowane
System.out.println("Olek 11-14: " + book(db, 2, LocalDate.of(2026, 5, 11), LocalDate.of(2026, 5, 14))); // ktoś był szybszy
System.out.println("Ewa 12-13: " + book(db, 3, LocalDate.of(2026, 5, 12), LocalDate.of(2026, 5, 13)));  // zarezerwowane
db.show("SELECT rezerwacja_id, COUNT(*) AS nocy FROM noce GROUP BY rezerwacja_id ORDER BY rezerwacja_id"); // 1 2, 3 1`, `static String book(Db db, int id, LocalDate from, LocalDate to) throws SQLException {
    db.connection.setAutoCommit(false);
    try (PreparedStatement insert = db.connection.prepareStatement("INSERT INTO noce VALUES (?, 7, ?)")) {
        for (LocalDate night : from.datesUntil(to).toList()) { // bez dnia wyjazdu
            insert.setInt(1, id);
            insert.setObject(2, night);
            insert.executeUpdate();
        }
        db.connection.commit();
        return "zarezerwowane";
    } catch (SQLException e) {
        db.connection.rollback(); // żadnej pojedynczej nocy
        return "ktoś był szybszy";
    } finally {
        db.connection.setAutoCommit(true);
    }
}

`) },
    15: { prompt: 'Użytkownicy obserwują się nawzajem. Wypisz, kogo obserwuje Ala, kto obserwuje ją, i pary, które obserwują się wzajemnie.', hint: 'Tabela obserwacje (kto_id, kogo_id): oba klucze wskazują tę samą tabelę.', solution: P(`CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(20));
CREATE TABLE obserwacje (kto_id INT REFERENCES osoby, kogo_id INT REFERENCES osoby, PRIMARY KEY (kto_id, kogo_id), CHECK (kto_id <> kogo_id));
INSERT INTO osoby VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');
INSERT INTO obserwacje VALUES (1, 2), (2, 1), (1, 3);`, `db.show("SELECT o.imie AS ala_obserwuje FROM obserwacje x JOIN osoby o ON o.id = x.kogo_id WHERE x.kto_id = 1 ORDER BY o.id"); // Olek, Ewa
db.show("SELECT o.imie AS obserwuja_ale FROM obserwacje x JOIN osoby o ON o.id = x.kto_id WHERE x.kogo_id = 1");               // Olek
db.show("SELECT a.imie, b.imie AS i FROM obserwacje x JOIN obserwacje y ON y.kto_id = x.kogo_id AND y.kogo_id = x.kto_id JOIN osoby a ON a.id = x.kto_id JOIN osoby b ON b.id = x.kogo_id WHERE x.kto_id < x.kogo_id"); // Ala Olek
System.out.println("siebie: " + db.attempt("INSERT INTO obserwacje VALUES (1, 1)")); // odrzucone`) },
    16: { prompt: 'Znajomość działa w obie strony. Zapisz parę tylko raz i nie pozwól dodać jej drugi raz w odwrotnej kolejności.', hint: 'CHECK (a_id < b_id) i zamiana miejsc w Javie przed zapisem.', solution: P('CREATE TABLE znajomosci (a_id INT, b_id INT, PRIMARY KEY (a_id, b_id), CHECK (a_id < b_id));', `for (int[] pair : new int[][]{{1, 2}, {2, 1}, {3, 1}}) {
    int first = Math.min(pair[0], pair[1]);
    int second = Math.max(pair[0], pair[1]);
    System.out.println(pair[0] + " i " + pair[1] + ": " + db.attempt("INSERT INTO znajomosci VALUES (" + first + ", " + second + ")"));
}
db.show("SELECT CASE WHEN a_id = 1 THEN b_id ELSE a_id END AS znajomi_jedynki FROM znajomosci WHERE a_id = 1 OR b_id = 1 ORDER BY 1"); // 2, 3
// 1 i 2: przyjęte, 2 i 1: odrzucone, 3 i 1: przyjęte`) },
    17: { prompt: 'Osoba ma role, a rola uprawnienia. Sprawdź, czy Olek może usuwać produkty. Dodaj mu rolę i sprawdź znowu.', hint: 'Dwie tabele pośrednie: osoby_role i role_uprawnienia.', solution: P(`CREATE TABLE osoby_role (osoba VARCHAR(20), rola VARCHAR(20), PRIMARY KEY (osoba, rola));
CREATE TABLE role_uprawnienia (rola VARCHAR(20), uprawnienie VARCHAR(30), PRIMARY KEY (rola, uprawnienie));
INSERT INTO osoby_role VALUES ('Olek', 'sprzedawca'), ('Ala', 'kierownik');
INSERT INTO role_uprawnienia VALUES ('sprzedawca', 'produkt.czytaj'), ('kierownik', 'produkt.czytaj'), ('kierownik', 'produkt.usun');`, `System.out.println("Olek usuwa: " + can(db.connection, "Olek", "produkt.usun")); // false
db.run("INSERT INTO osoby_role VALUES ('Olek', 'kierownik')");
System.out.println("Olek usuwa: " + can(db.connection, "Olek", "produkt.usun")); // true
System.out.println("nieznana osoba: " + can(db.connection, "Jan", "produkt.usun")); // false`, `static boolean can(Connection connection, String person, String permission) throws SQLException {
    String sql = "SELECT COUNT(*) FROM osoby_role o JOIN role_uprawnienia r ON r.rola = o.rola WHERE o.osoba = ? AND r.uprawnienie = ?";
    try (PreparedStatement query = connection.prepareStatement(sql)) {
        query.setString(1, person);
        query.setString(2, permission);
        try (ResultSet rows = query.executeQuery()) {
            rows.next();
            return rows.getInt(1) > 0;
        }
    }
}

`) },
    18: { prompt: 'Nazwy produktów mają być po polsku i angielsku. Gdy brakuje tłumaczenia, pokaż polską nazwę.', hint: 'Tabela nazwy (produkt_id, jezyk, nazwa). Dwa LEFT JOIN i COALESCE.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY);
CREATE TABLE nazwy (produkt_id INT REFERENCES produkty, jezyk CHAR(2), nazwa VARCHAR(40) NOT NULL, PRIMARY KEY (produkt_id, jezyk));
INSERT INTO produkty VALUES (1), (2);
INSERT INTO nazwy VALUES (1, 'pl', 'kalosze'), (1, 'en', 'rain boots'), (2, 'pl', 'kapcie');`, `for (String language : List.of("pl", "en", "de")) {
    db.show("SELECT p.id, COALESCE(n.nazwa, pl.nazwa) AS nazwa_" + language + " FROM produkty p LEFT JOIN nazwy n ON n.produkt_id = p.id AND n.jezyk = '" + language + "' LEFT JOIN nazwy pl ON pl.produkt_id = p.id AND pl.jezyk = 'pl' ORDER BY p.id");
}
// pl: kalosze, kapcie; en: rain boots, kapcie; de: kalosze, kapcie
// Kolumny nazwa_pl, nazwa_en wymagałyby zmiany tabeli przy każdym nowym języku.`) },
    19: { prompt: 'Zaprojektuj ankietę: pytania, możliwe odpowiedzi i głosy. Jedna osoba głosuje raz na pytanie. Wypisz wyniki, także zera.', hint: 'Klucz głosu: (pytanie_id, osoba). Wyniki od strony odpowiedzi przez LEFT JOIN.', solution: P(`CREATE TABLE odpowiedzi (id INT PRIMARY KEY, pytanie_id INT NOT NULL, tekst VARCHAR(40) NOT NULL, UNIQUE (pytanie_id, id));
CREATE TABLE glosy (pytanie_id INT, osoba VARCHAR(20), odpowiedz_id INT NOT NULL, PRIMARY KEY (pytanie_id, osoba), FOREIGN KEY (pytanie_id, odpowiedz_id) REFERENCES odpowiedzi (pytanie_id, id));
INSERT INTO odpowiedzi VALUES (1, 1, 'góry'), (2, 1, 'morze'), (3, 1, 'dom'), (4, 2, 'tak');
INSERT INTO glosy VALUES (1, 'Ala', 1), (1, 'Olek', 1), (1, 'Ewa', 2);`, `System.out.println("drugi głos Ali: " + db.attempt("INSERT INTO glosy VALUES (1, 'Ala', 2)"));             // odrzucone, kod 23505
System.out.println("odpowiedź z innego pytania: " + db.attempt("INSERT INTO glosy VALUES (1, 'Jan', 4)")); // odrzucone, kod 23506
db.show("SELECT o.tekst, COUNT(g.osoba) AS glosow FROM odpowiedzi o LEFT JOIN glosy g ON g.odpowiedz_id = o.id WHERE o.pytanie_id = 1 GROUP BY o.id, o.tekst ORDER BY glosow DESC, o.tekst"); // góry 2, morze 1, dom 0`) },
    20: { prompt: 'Zrób koszyk: dodanie tego samego produktu zwiększa liczbę sztuk. Zapisz to jednym poleceniem bazy.', hint: 'W H2 działa MERGE INTO … USING. W PostgreSQL: INSERT … ON CONFLICT DO UPDATE.', solution: P('CREATE TABLE koszyk (klient_id INT, produkt_id INT, sztuk INT NOT NULL CHECK (sztuk > 0), PRIMARY KEY (klient_id, produkt_id));', `for (int product : new int[]{1, 2, 1, 1}) add(db.connection, 7, product);
db.show("SELECT produkt_id, sztuk FROM koszyk WHERE klient_id = 7 ORDER BY produkt_id"); // 1 3, 2 1`, `static void add(Connection connection, int client, int product) throws SQLException {
    String sql = """
            MERGE INTO koszyk k
            USING (VALUES (CAST(? AS INT), CAST(? AS INT))) n (klient_id, produkt_id)
            ON k.klient_id = n.klient_id AND k.produkt_id = n.produkt_id
            WHEN MATCHED THEN UPDATE SET sztuk = k.sztuk + 1
            WHEN NOT MATCHED THEN INSERT VALUES (n.klient_id, n.produkt_id, 1)""";
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        statement.setInt(1, client);
        statement.setInt(2, product);
        statement.executeUpdate();
    }
}

`) },
    21: { prompt: 'Produkty mają bardzo różne cechy (kolor, moc, rozmiar). Zapisz je jako wiersze „cecha → wartość” i znajdź produkty czarne o rozmiarze 39.', hint: 'Warunki leżą w różnych wierszach, więc połącz tabelę cech dwa razy.', solution: P(`CREATE TABLE cechy (produkt VARCHAR(20), cecha VARCHAR(20), wartosc VARCHAR(20), PRIMARY KEY (produkt, cecha));
INSERT INTO cechy VALUES ('kalosze', 'kolor', 'czarny'), ('kalosze', 'rozmiar', '39'), ('kapcie', 'kolor', 'czarny'), ('kapcie', 'rozmiar', '41'), ('lampa', 'moc', '60');`, `db.show("SELECT COUNT(*) AS jeden_wiersz FROM cechy WHERE cecha = 'kolor' AND cecha = 'rozmiar'"); // 0, wiersz ma jedną cechę
db.show("""
        SELECT a.produkt
        FROM cechy a
        JOIN cechy b ON b.produkt = a.produkt
        WHERE a.cecha = 'kolor' AND a.wartosc = 'czarny' AND b.cecha = 'rozmiar' AND b.wartosc = '39'"""); // kalosze
System.out.println("rozmiar 'duży': " + db.attempt("INSERT INTO cechy VALUES ('szal', 'rozmiar', 'duży')")); // przyjęte, bo wszystko jest tekstem
// Elastyczne, ale bez typów i kontroli. Stałe cechy trzymaj w zwykłych kolumnach.`) },
    22: { prompt: 'Komentarz może dotyczyć produktu albo artykułu, ale zawsze dokładnie jednego. Niech pilnuje tego baza.', hint: 'Dwa puste klucze obce i CHECK, że dokładnie jeden ma wartość.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY); CREATE TABLE artykuly (id INT PRIMARY KEY);
CREATE TABLE komentarze (id INT PRIMARY KEY, produkt_id INT REFERENCES produkty, artykul_id INT REFERENCES artykuly, tekst VARCHAR(100) NOT NULL,
    CHECK ((produkt_id IS NULL) <> (artykul_id IS NULL)));
INSERT INTO produkty VALUES (1); INSERT INTO artykuly VALUES (1);`, `System.out.println("do produktu: " + db.attempt("INSERT INTO komentarze VALUES (1, 1, NULL, 'super')"));   // przyjęte
System.out.println("do artykułu: " + db.attempt("INSERT INTO komentarze VALUES (2, NULL, 1, 'ciekawe')")); // przyjęte
System.out.println("do obu: " + db.attempt("INSERT INTO komentarze VALUES (3, 1, 1, 'hm')"));               // odrzucone
System.out.println("do niczego: " + db.attempt("INSERT INTO komentarze VALUES (4, NULL, NULL, 'hm')"));     // odrzucone
// Zapis „rodzaj + numer” w jednej kolumnie nie pozwoliłby na klucz obcy.`) },
    23: { prompt: 'Wpis trzyma liczbę komentarzy, żeby nie liczyć jej za każdym razem. Napisz kontrolę, która znajdzie i naprawi rozjechane liczniki.', hint: 'Porównaj kolumnę z COUNT(*) z tabeli komentarzy.', solution: P(`CREATE TABLE wpisy (id INT PRIMARY KEY, ile_komentarzy INT NOT NULL);
CREATE TABLE komentarze (id INT PRIMARY KEY, wpis_id INT NOT NULL REFERENCES wpisy);
INSERT INTO wpisy VALUES (1, 2), (2, 5), (3, 0);
INSERT INTO komentarze VALUES (1, 1), (2, 1), (3, 2);`, `String wrong = "SELECT w.id, w.ile_komentarzy AS zapisane, (SELECT COUNT(*) FROM komentarze k WHERE k.wpis_id = w.id) AS prawdziwe FROM wpisy w WHERE w.ile_komentarzy <> (SELECT COUNT(*) FROM komentarze k WHERE k.wpis_id = w.id)";
db.show(wrong); // 2 | 5 | 1
System.out.println("naprawione: " + db.change("UPDATE wpisy w SET ile_komentarzy = (SELECT COUNT(*) FROM komentarze k WHERE k.wpis_id = w.id) WHERE id IN (SELECT id FROM (" + wrong + ") x)")); // 1
db.show("SELECT id, ile_komentarzy FROM wpisy ORDER BY id"); // 2, 1, 0
// Taka kopia opłaca się dopiero wtedy, gdy liczenie naprawdę jest za wolne.`) },
    24: { prompt: 'Lista utworów ma kolejność. Wstaw nowy utwór na drugie miejsce, przesuwając resztę, i usuń pierwszy bez zostawiania dziury.', hint: 'UPDATE … SET miejsce = miejsce + 1 WHERE miejsce >= 2, a potem INSERT.', solution: P(`CREATE TABLE lista (utwor VARCHAR(20) PRIMARY KEY, miejsce INT NOT NULL);
INSERT INTO lista VALUES ('Orawa', 1), ('Mazurek', 2), ('Walc', 3);`, `db.connection.setAutoCommit(false); // nikt nie zobaczy listy w połowie zmiany
db.run("UPDATE lista SET miejsce = miejsce + 1 WHERE miejsce >= 2");
db.run("INSERT INTO lista VALUES ('Polka', 2)");
db.connection.commit();
db.show("SELECT miejsce, utwor FROM lista ORDER BY miejsce"); // Orawa, Polka, Mazurek, Walc
db.run("DELETE FROM lista WHERE miejsce = 1");
db.run("UPDATE lista SET miejsce = miejsce - 1 WHERE miejsce > 1");
db.connection.commit();
db.show("SELECT miejsce, utwor FROM lista ORDER BY miejsce"); // 1 Polka, 2 Mazurek, 3 Walc`) },
    25: { prompt: 'Sprzedawaj miejsca w kinie. Dwie osoby nie mogą kupić tego samego miejsca na ten sam seans. Wypisz wolne miejsca.', hint: 'UNIQUE (seans_id, miejsce). Wolne: wszystkie miejsca sali bez sprzedanych.', solution: P(`CREATE TABLE miejsca (nazwa VARCHAR(3) PRIMARY KEY);
CREATE TABLE bilety (seans_id INT, miejsce VARCHAR(3) REFERENCES miejsca, osoba VARCHAR(20) NOT NULL, PRIMARY KEY (seans_id, miejsce));
INSERT INTO miejsca VALUES ('A1'), ('A2'), ('A3');`, `System.out.println("Ala, seans 1, A1: " + db.attempt("INSERT INTO bilety VALUES (1, 'A1', 'Ala')"));   // przyjęte
System.out.println("Olek, seans 1, A1: " + db.attempt("INSERT INTO bilety VALUES (1, 'A1', 'Olek')")); // odrzucone, kod 23505
System.out.println("Olek, seans 2, A1: " + db.attempt("INSERT INTO bilety VALUES (2, 'A1', 'Olek')")); // przyjęte
System.out.println("miejsce Z9: " + db.attempt("INSERT INTO bilety VALUES (1, 'Z9', 'Ewa')"));          // odrzucone, kod 23506
db.show("SELECT m.nazwa AS wolne FROM miejsca m WHERE NOT EXISTS (SELECT 1 FROM bilety b WHERE b.seans_id = 1 AND b.miejsce = m.nazwa) ORDER BY m.nazwa"); // A2, A3`) },
    26: { prompt: 'Napisz kontrolę nazw w bazie: wypisz kolumny ze spacją lub polskim znakiem, kolumny z numerem na końcu i tabele bez klucza głównego.', hint: 'INFORMATION_SCHEMA.COLUMNS i getMetaData().getPrimaryKeys().', solution: P('CREATE TABLE klienci (id INT PRIMARY KEY, telefon1 VARCHAR(20), telefon2 VARCHAR(20)); CREATE TABLE dziennik (kiedy TIMESTAMP, "Co się stało" VARCHAR(100));', `try (Statement statement = db.connection.createStatement();
     ResultSet rows = statement.executeQuery("SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'PUBLIC' ORDER BY table_name, ordinal_position")) {
    while (rows.next()) {
        String column = rows.getString(2);
        if (!column.matches("[A-Z0-9_]+")) System.out.println(rows.getString(1) + ": zła nazwa [" + column + "]");
        if (column.matches(".*[0-9]")) System.out.println(rows.getString(1) + ": " + column + " wygląda na powtórzoną kolumnę");
    }
}
for (String table : List.of("KLIENCI", "DZIENNIK")) {
    try (ResultSet keys = db.connection.getMetaData().getPrimaryKeys(null, "PUBLIC", table)) {
        if (!keys.next()) System.out.println(table + ": brak klucza głównego");
    }
}`) },
    27: { prompt: 'Faktury mają numery „1/2026, 2/2026”, a w nowym roku od 1. Nadaj numer w transakcji i nie pozwól na dwa takie same.', hint: 'UNIQUE (rok, numer) i osobna tabela liczników zmieniana przez UPDATE.', solution: P(`CREATE TABLE liczniki (rok INT PRIMARY KEY, ostatni INT NOT NULL);
CREATE TABLE faktury (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, rok INT NOT NULL, numer INT NOT NULL, UNIQUE (rok, numer));
INSERT INTO liczniki VALUES (2026, 0), (2027, 0);`, `db.connection.setAutoCommit(false);
for (int year : new int[]{2026, 2026, 2027, 2026}) {
    db.run("UPDATE liczniki SET ostatni = ostatni + 1 WHERE rok = " + year); // inni poczekają na commit
    db.run("INSERT INTO faktury (rok, numer) SELECT rok, ostatni FROM liczniki WHERE rok = " + year);
    db.connection.commit();
}
db.run("UPDATE liczniki SET ostatni = ostatni + 1 WHERE rok = 2026");
db.connection.rollback(); // nieudana faktura nie zostawia dziury
db.show("SELECT numer || '/' || rok AS faktura FROM faktury ORDER BY rok, numer"); // 1/2026, 2/2026, 3/2026, 1/2027
db.show("SELECT ostatni FROM liczniki WHERE rok = 2026"); // 3`) },
    28: { prompt: 'Zaprojektuj przychodnię: lekarze, pacjenci, wizyty. Lekarz ma najwyżej jedną wizytę o danej godzinie, pacjent też. Wypisz plan dnia.', hint: 'Dwa UNIQUE: (lekarz_id, kiedy) i (pacjent_id, kiedy).', solution: P(`CREATE TABLE lekarze (id INT PRIMARY KEY, nazwisko VARCHAR(40) NOT NULL);
CREATE TABLE pacjenci (id INT PRIMARY KEY, nazwisko VARCHAR(40) NOT NULL);
CREATE TABLE wizyty (id INT PRIMARY KEY, lekarz_id INT NOT NULL REFERENCES lekarze, pacjent_id INT NOT NULL REFERENCES pacjenci, kiedy TIMESTAMP NOT NULL,
    UNIQUE (lekarz_id, kiedy), UNIQUE (pacjent_id, kiedy));
INSERT INTO lekarze VALUES (1, 'Lis'), (2, 'Kos');
INSERT INTO pacjenci VALUES (1, 'Nowak'), (2, 'Wrona');`, `System.out.println("Nowak u Lisa 9:00: " + db.attempt("INSERT INTO wizyty VALUES (1, 1, 1, '2026-05-04 09:00:00')")); // przyjęte
System.out.println("Wrona u Lisa 9:00: " + db.attempt("INSERT INTO wizyty VALUES (2, 1, 2, '2026-05-04 09:00:00')")); // odrzucone
System.out.println("Nowak u Kosa 9:00: " + db.attempt("INSERT INTO wizyty VALUES (3, 2, 1, '2026-05-04 09:00:00')")); // odrzucone
System.out.println("Wrona u Lisa 9:30: " + db.attempt("INSERT INTO wizyty VALUES (4, 1, 2, '2026-05-04 09:30:00')")); // przyjęte
db.show("SELECT FORMATDATETIME(w.kiedy, 'HH:mm') AS godzina, l.nazwisko AS lekarz, p.nazwisko AS pacjent FROM wizyty w JOIN lekarze l ON l.id = w.lekarz_id JOIN pacjenci p ON p.id = w.pacjent_id ORDER BY w.kiedy");`) },
    29: { prompt: 'Dotąd produkt miał jedną kategorię, teraz ma mieć wiele. Przenieś dane do tabeli pośredniej, sprawdź liczby i usuń starą kolumnę.', hint: 'INSERT … SELECT id, kategoria_id. Kolumnę usuń na końcu, po sprawdzeniu.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), kategoria_id INT);
INSERT INTO produkty VALUES (1, 'kalosze', 5), (2, 'kapcie', 6), (3, 'szal', NULL);`, `db.run("CREATE TABLE produkty_kategorie (produkt_id INT REFERENCES produkty, kategoria_id INT, PRIMARY KEY (produkt_id, kategoria_id))");
int moved = db.change("INSERT INTO produkty_kategorie SELECT id, kategoria_id FROM produkty WHERE kategoria_id IS NOT NULL");
System.out.println("przeniesione: " + moved); // 2, tyle samo co wypełnionych
db.run("ALTER TABLE produkty DROP COLUMN kategoria_id");
db.run("INSERT INTO produkty_kategorie VALUES (1, 6)"); // druga kategoria kaloszy
db.show("SELECT p.nazwa, COUNT(x.kategoria_id) AS kategorii FROM produkty p LEFT JOIN produkty_kategorie x ON x.produkt_id = p.id GROUP BY p.id, p.nazwa ORDER BY p.id"); // 2, 1, 0
// Na produkcji kolumnę usuń dopiero w następnym wydaniu, gdy nikt już jej nie czyta.`) },
    30: { prompt: 'Zaprojektuj hotel: goście, pokoje, rezerwacje i dodatki (śniadanie, parking). Zapisz pobyt, odrzuć za małą liczbę miejsc i wypisz rachunek.', hint: 'Dodatki to wiele do wielu z ceną. Liczbę miejsc porównaj przy zapisie w jednym INSERT … SELECT … WHERE.', solution: P(`CREATE TABLE goscie (id INT PRIMARY KEY, nazwisko VARCHAR(40) NOT NULL);
CREATE TABLE pokoje (numer INT PRIMARY KEY, miejsc INT NOT NULL, cena INT NOT NULL);
CREATE TABLE dodatki (id INT PRIMARY KEY, nazwa VARCHAR(20) NOT NULL, cena INT NOT NULL);
CREATE TABLE rezerwacje (id INT PRIMARY KEY, gosc_id INT NOT NULL REFERENCES goscie, pokoj INT NOT NULL REFERENCES pokoje, osob INT NOT NULL, od DATE NOT NULL, koniec DATE NOT NULL, cena_za_noc INT NOT NULL, CHECK (od < koniec));
CREATE TABLE rezerwacje_dodatki (rezerwacja_id INT REFERENCES rezerwacje, dodatek_id INT REFERENCES dodatki, cena INT NOT NULL, PRIMARY KEY (rezerwacja_id, dodatek_id));
INSERT INTO goscie VALUES (1, 'Nowak');
INSERT INTO pokoje VALUES (7, 2, 200), (8, 4, 350);
INSERT INTO dodatki VALUES (1, 'śniadanie', 40), (2, 'parking', 30);`, `for (int people : new int[]{5, 2}) {
    int saved = db.change("INSERT INTO rezerwacje SELECT 1, 1, numer, " + people + ", '2026-05-10', '2026-05-13', cena FROM pokoje WHERE numer = 7 AND miejsc >= " + people);
    System.out.println(people + " osób: " + (saved == 1 ? "zapisane" : "pokój za mały")); // za mały, zapisane
}
db.run("INSERT INTO rezerwacje_dodatki SELECT 1, id, cena FROM dodatki WHERE nazwa = 'śniadanie'");
db.run("UPDATE pokoje SET cena = 999"); // podwyżka nie zmienia starej rezerwacji
db.show("""
        SELECT g.nazwisko, DATEDIFF('DAY', r.od, r.koniec) AS nocy,
               DATEDIFF('DAY', r.od, r.koniec) * (r.cena_za_noc + COALESCE((SELECT SUM(cena) FROM rezerwacje_dodatki d WHERE d.rezerwacja_id = r.id), 0)) AS do_zaplaty
        FROM rezerwacje r
        JOIN goscie g ON g.id = r.gosc_id""");
// Nowak 3 noce, 3 * (200 + 40) = 720`) },
  },
  quiz: {
    1: Q('D', 'Kiedy coś powinno być zwykłą kolumną, a nie osobną tabelą?', ['Zawsze', 'Gdy ma długą nazwę', 'Gdy może być tego kilka', 'Gdy jest najwyżej jedno i nie ma własnych cech'], 'Data urodzenia to kolumna. Telefony, których może być kilka, to tabela.'),
    2: Q('C', 'Co pilnuje relacji jeden do jednego?', ['NOT NULL', 'Dwa indeksy', 'Klucz obcy z UNIQUE', 'Taka sama liczba wierszy w tabelach'], 'UNIQUE nie pozwoli, by dwa wiersze wskazały tę samą osobę.'),
    3: Q('A', 'Która relacja występuje najczęściej?', ['Jeden do wielu', 'Jeden do jednego', 'Wiele do wielu', 'Każda dokładnie tak samo często'], 'Klient i zamówienia, klasa i uczniowie, wpis i komentarze.'),
    4: Q('B', 'Jak zapisać wiele do wielu?', ['Listą w komórce', 'Tabelą pośrednią', 'Kluczem obcym w jednej tabeli', 'Powtarzając wiersze w obu tabelach'], 'Każdy jej wiersz to jedna para. Lista numerów w komórce utrudni szukanie i kontrolę.'),
    5: Q('A', 'Co zawiera tabela pośrednia?', ['Dwa klucze obce i czasem cechy pary', 'Kopie obu tabel', 'Same nazwy', 'Zapytania łączące dwie tabele'], 'Liczba sztuk albo ocena należy do pary, więc też trafia tutaj.'),
    6: Q('B', 'Jaka nazwa tabeli pasuje do przyjętej zasady?', ['Klient', 'klienci', '"Tabela Klientów"', 'tblKlientTabela'], 'Liczba mnoga i małe litery. Ważniejsze od samej zasady jest trzymanie się jednej.'),
    7: Q('C', 'Jak nazwać kolumnę z datą urodzenia?', ['DataUrodzenia', 'data urodzenia', 'data_urodzenia', '"Data-Urodzenia"'], 'Spacje i wielkie litery wymuszają cudzysłów w każdym zapytaniu.'),
    8: Q('B', 'Jak nazwać klucz obcy do klientów?', ['klienci', 'klient_id', 'id2', 'klucz_obcy_numer_jeden'], 'Od razu wiadomo, dokąd prowadzi. Przy dwóch: adres_dostawy_id, adres_faktury_id.'),
    9: Q('C', 'Jaka relacja łączy zamówienia i produkty?', ['Jeden do jednego', 'Jeden do wielu', 'Wiele do wielu', 'Żadna, bo łączy je klient'], 'Zamówienie ma wiele produktów, a produkt jest w wielu zamówieniach.'),
    10: Q('A', 'Jak zwykle nazywa się klucz główny?', ['id', 'klucz', 'numer_wiersza', 'primary_key_tabeli'], 'Krótko i tak samo w każdej tabeli. Spotkasz też klient_id także w samej tabeli klientów.'),
    11: S('D', 'Szukasz tagu 1. Co zwróci zapytanie?', ['Lalka', 'Solaris', 'Nic', 'Lalka, Solaris'], 'Solaris ma tylko tag 12, ale tekst „12” zawiera „1”. Dlatego list nie trzyma się w komórce.', "SELECT tytul FROM ksiazki WHERE tagi LIKE '%1%' ORDER BY id", [lista]),
    12: S('C', 'Co zwróci zapytanie?', ['kalosze 1, kapcie 3', 'kalosze 2, kapcie 1', 'kalosze 3, kapcie 3', '6'], 'Kalosze: 1 + 2, kapcie: 3. Każda para ma własną liczbę sztuk.', 'SELECT p.nazwa, SUM(x.sztuk)\nFROM pozycje x\nJOIN produkty p ON p.id = x.produkt_id\nGROUP BY p.id, p.nazwa\nORDER BY p.id', [prod, poz]),
    13: S('A', 'Cena obowiązuje od podanej daty. Co zwróci zapytanie?', ['95', '80', '99', '80, 95'], 'Pasują dwa wiersze, a ostatni przed 1 sierpnia to 95.', "SELECT cena FROM ceny\nWHERE produkt_id = 1 AND od <= '2026-08-01'\nORDER BY od DESC LIMIT 1", [ceny]),
    14: S('A', 'Szukasz pobytów, które kolidują z 11–16 maja. Ile ich jest?', ['2', '1', '0', '3'], 'Pierwszy kończy się 12 maja, a drugi zaczyna 15, więc oba nachodzą.', "SELECT COUNT(*) FROM rezerwacje\nWHERE pokoj = 7\n  AND od < '2026-05-16' AND koniec > '2026-05-11'", [rez]),
    15: S('D', 'Czy pokój jest wolny 12–15 maja? Co zwróci zapytanie o kolizje?', ['2', '1', '3', '0'], 'Dzień wyjazdu jednej osoby może być dniem przyjazdu drugiej, dlatego są tu znaki < i >.', "SELECT COUNT(*) FROM rezerwacje\nWHERE pokoj = 7\n  AND od < '2026-05-15' AND koniec > '2026-05-12'", [rez]),
    16: B('C', 'Co się stanie?', ['Powstaną dwa profile', 'Drugi profil zastąpi pierwszy', 'Błąd, ta osoba ma już profil', 'Profil trafi do osoby o numerze 2'], 'Ta sama kolumna jest kluczem głównym, więc jedna osoba ma najwyżej jeden profil.', "CREATE TABLE profile (osoba_id INT PRIMARY KEY, opis VARCHAR(50));\nINSERT INTO profile VALUES (1, 'lubi góry');\nINSERT INTO profile VALUES (1, 'lubi morze')"),
    17: B('C', 'Co się stanie?', ['Powstanie tabela order', 'Powstanie pusta tabela', 'Błąd, to słowo jest zajęte', 'Baza zmieni nazwę na orders'], 'ORDER jest częścią ORDER BY. Nazwij tabelę zamowienia albo orders.', 'CREATE TABLE order (id INT PRIMARY KEY)'),
    18: B('C', 'Co się stanie?', ['Pusty wynik', 'Wynik z jednym wierszem', 'Błąd, baza nie znajdzie tabeli', 'Baza sama poprawi wielkość liter'], 'Nazwa w cudzysłowie pamięta wielkość liter. Bez niego baza szuka KLIENCI.', 'CREATE TABLE "Klienci" (id INT);\nSELECT * FROM Klienci'),
    19: B('C', 'Zostało zero sztuk. Co się stanie?', ['Będzie -1', 'Zostanie 0 bez błędu', 'Błąd, reguła zabrania ujemnych', 'Wiersz zniknie z tabeli odmian'], 'CHECK działa także przy UPDATE. Sprzedaż ponad stan jest niemożliwa.', 'CREATE TABLE odmiany (rozmiar INT, sztuk INT CHECK (sztuk >= 0));\nINSERT INTO odmiany VALUES (39, 0);\nUPDATE odmiany SET sztuk = sztuk - 1 WHERE rozmiar = 39'),
    20: S('C', 'Co zwróci zapytanie?', ['spod, bok, przod', 'bok, przod, spod', 'przod, bok, spod', '1, 2, 3'], 'Kolejność wynika z kolumny kolejnosc, a nie z numeru ani momentu dodania.', 'SELECT plik FROM zdjecia ORDER BY kolejnosc', [tab('zdjecia', 'id INT, plik VARCHAR(20), kolejnosc INT', [[1, 'spod', 3], [2, 'przod', 1], [3, 'bok', 2]])]),
    21: S('B', 'Co zwróci zapytanie?', ['kapcie NULL', 'kalosze rain boots, kapcie kapcie', 'kalosze NULL, kapcie kapcie', 'rain boots'], 'COALESCE bierze pierwszą niepustą wartość, więc brak tłumaczenia zastępuje polska nazwa.', "SELECT p.nazwa, COALESCE(t.nazwa, p.nazwa)\nFROM produkty p\nLEFT JOIN tlumaczenia t ON t.produkt_id = p.id\nORDER BY p.id", [prod, tab('tlumaczenia', 'produkt_id INT, nazwa VARCHAR(20)', [[1, 'rain boots']])]),
    22: S('D', 'Kto odwzajemnia obserwowanie osobie 1? Co zwróci zapytanie?', ['1', '3', '2, 3', '2'], 'Tylko 1 i 2 mają wiersz w obie strony. Osoba 3 nie odwzajemnia.', 'SELECT x.kogo_id\nFROM obserwacje x\nJOIN obserwacje y ON y.kto_id = x.kogo_id AND y.kogo_id = x.kto_id\nWHERE x.kto_id = 1', [tab('obserwacje', 'kto_id INT, kogo_id INT', [[1, 2], [2, 1], [1, 3]])]),
    23: S('A', 'Szukasz produktu czarnego i w rozmiarze 39. Co zwróci zapytanie?', ['Nic', 'kalosze', 'kalosze, kalosze', 'kapcie'], 'Jeden wiersz ma jedną cechę, więc nie spełni obu warunków. Trzeba połączyć tabelę dwa razy.', "SELECT produkt FROM cechy\nWHERE wartosc = 'czarny' AND wartosc = '39'", [tab('cechy', 'produkt VARCHAR(20), cecha VARCHAR(20), wartosc VARCHAR(20)', [['kalosze', 'kolor', 'czarny'], ['kalosze', 'rozmiar', '39'], ['kapcie', 'kolor', 'czarny']])]),
    24: S('C', 'Obecny stan paczki 1 to…', ['nadana', 'nadana, dostarczona', 'dostarczona', '2026-05-06'], 'Obecny stan to wiersz z najpóźniejszą datą. Starsze zostają jako historia.', "SELECT stan FROM stany\nWHERE paczka_id = 1\nORDER BY kiedy DESC LIMIT 1", [tab('stany', 'paczka_id INT, kiedy DATE, stan VARCHAR(20)', [[1, '2026-05-04', 'nadana'], [1, '2026-05-06', 'dostarczona'], [2, '2026-05-07', 'nadana']])]),
    25: B('D', 'Bilet na to samo miejsce i ten sam seans. Co się stanie?', ['Dwa bilety na jedno miejsce', 'Pierwszy bilet zniknie', 'Bilet na inne miejsce', 'Błąd przy drugim bilecie'], 'Regułę „jedno miejsce, jedna osoba” zapisuje klucz z dwóch kolumn.', "CREATE TABLE bilety (seans_id INT, miejsce VARCHAR(3), PRIMARY KEY (seans_id, miejsce));\nINSERT INTO bilety VALUES (1, 'A1');\nINSERT INTO bilety VALUES (1, 'A1')"),
    26: Q('B', 'Klient mówi: „nauczyciel uczy wielu klas, a klasa ma wielu nauczycieli”. Jaki układ?', ['Klucz obcy u nauczyciela', 'Tabela pośrednia', 'Klucz obcy w klasie', 'Jedna tabela z kolumnami nauczyciel1–10'], 'Zdanie „wielu” po obu stronach zawsze prowadzi do tabeli w środku.'),
    27: Q('D', 'W komórce jest „a.png;b.png;c.png”. Co będzie trudne?', ['Odczytanie całości', 'Zapisanie', 'Kopia zapasowa', 'Usunięcie jednego zdjęcia i zmiana kolejności'], 'Program musi rozciąć tekst, poprawić go i zapisać całość od nowa.'),
    28: Q('D', 'Kolumny telefon1, telefon2, telefon3. Czego się nie da?', ['Zapisać dwóch numerów', 'Odczytać numeru', 'Zmienić numeru', 'Łatwo dodać czwartego i szukać po numerze'], 'Szukanie wymaga trzech warunków, a większość pól jest pusta.'),
    29: Q('A', 'Kiedy osobna tabela 1:1 ma sens?', ['Gdy dane są duże, tajne lub rzadko czytane', 'Zawsze', 'Gdy tabela ma mniej niż 5 kolumn', 'Gdy obie tabele czytasz zawsze razem'], 'Przykład: zdjęcie dokumentu, które czyta tylko jeden ekran.'),
    30: Q('C', 'Zdjęcia mają kolejność ustawioną przez klienta. Jak ją zapisać?', ['Kolejnością dodania', 'Nazwą pliku', 'Kolumną kolejnosc', 'Sortowaniem po rozmiarze każdego pliku'], 'Bez ORDER BY po tej kolumnie baza odda je dowolnie.'),
    31: Q('D', 'Cena produktu się zmienia, a szef pyta o cenę z marca. Co było potrzebne?', ['Większy dysk', 'Druga baza', 'Kolumna cena2', 'Historia cen z datą „od”'], 'Nadpisana wartość znika na zawsze, a z historii odczytasz cenę na dowolny dzień.'),
    32: Q('A', 'Podwyżka od 1 stycznia ma zadziałać sama. Jak pomoże tabela cen?', ['Wpiszesz wiersz z przyszłą datą', 'Ustawisz budzik', 'Zmienisz kod w Sylwestra', 'Dodasz ją ręcznie zaraz po północy'], 'Zapytanie bierze ostatnią cenę z datą nie późniejszą niż dziś.'),
    33: Q('D', 'Dwie rezerwacje: 10–12 i 12–14 maja. Czy kolidują w hotelu?', ['Tak', 'Tak, bo 12 się powtarza', 'Zależy od pokoju obok', 'Nie, w dniu wyjazdu pokój się zwalnia'], 'Liczą się noce: 10 i 11 oraz 12 i 13. Żadna się nie powtarza.'),
    34: Q('A', 'Kiedy dwa pobyty nachodzą na siebie?', ['od1 < koniec2 i od2 < koniec1', 'od1 = od2', 'koniec1 = koniec2', 'od1 > koniec2 lub od2 > koniec1'], 'Ostatnia opcja to warunek odwrotny: wtedy na pewno się mijają.'),
    35: Q('C', 'Oboje sprawdzili „wolny” i oboje zapisali. Jak temu zapobiec w bazie?', ['Sprawdzić dwa razy', 'Zwolnić serwer', 'Unikalny wiersz na pokój i noc', 'Pokazać klientom kolejkę na stronie'], 'PostgreSQL ma też EXCLUDE, który pilnuje przedziałów dat.'),
    36: Q('A', 'Znajomość działa w obie strony. Jak uniknąć pary zapisanej dwa razy?', ['CHECK (a_id < b_id) i klucz z pary', 'Kasować w nocy', 'Zapisywać imiona', 'Trzymać obie wersje i liczyć przez dwa'], 'Mniejszy numer zawsze pierwszy, więc (2, 1) nie przejdzie.'),
    37: Q('C', 'Obserwowanie działa w jedną stronę. Czy CHECK (kto < kogo) jest dobry?', ['Tak', 'Tak, dla szybkości', 'Nie, 2 nie mógłby obserwować 1', 'Tak, bo usuwa powtórki par'], 'Kierunek ma tu znaczenie. Zostaw tylko zakaz obserwowania siebie.'),
    38: Q('B', 'Buty mają rozmiar i kolor, każda odmiana własny stan. Co jest kluczem odmiany?', ['Sam rozmiar', 'Produkt, rozmiar i kolor', 'Sam kolor', 'Liczba sztuk razem z kolorem'], 'Jedna kolumna sztuk przy produkcie nie powie, czy są czarne 39.'),
    39: Q('D', 'Komentarz dotyczy produktu albo artykułu. Kolumny: rodzaj, numer. Co tracisz?', ['Szybkość', 'Tekst komentarza', 'Datę', 'Klucz obcy'], 'Baza nie wie, którą tabelę sprawdzić. Dwa klucze obce i CHECK rozwiązują problem.'),
    40: Q('D', 'Kiedy cechy trzymać jako wiersze „nazwa, wartość”?', ['Zawsze', 'Dla ceny i nazwy', 'Gdy jest ich dwie', 'Gdy każdy produkt ma inne, wciąż nowe'], 'Płacisz brakiem typów i trudniejszym szukaniem. Rozważ też kolumnę JSON.'),
    41: Q('D', 'Nazwy po polsku, angielsku i niemiecku. Co jest najłatwiejsze w rozbudowie?', ['nazwa_pl, nazwa_en', 'Trzy bazy', 'Tekst „pl:…;en:…”', 'Tabela tłumaczeń z językiem w wierszu'], 'Nowy język to nowe wiersze, bez zmiany tabeli i kodu.'),
    42: Q('D', 'Sklep zamknięty 13–14 na przerwę. Jak zapisać godziny?', ['Tekst „8-13,14-18”', 'Kolumna przerwa', 'Średnia z godzin', 'Dwa wiersze na ten sam dzień'], 'Jeden wiersz to jeden przedział. Niedziela bez wierszy znaczy zamknięte.'),
    43: Q('B', 'Zamówienie wskazuje adres_id, a klientka poprawia ten adres. Co z dawną paczką?', ['Nic', 'Historia pokaże nowy adres', 'Paczka zawróci', 'Adres skopiuje się sam do paczki'], 'Zapisz adres w zamówieniu albo twórz nową wersję zamiast poprawiać starą.'),
    44: Q('A', 'Kolumna wiek w tabeli klientów. Co jest nie tak?', ['Za rok będzie nieprawdziwa', 'Jest za krótka', 'To liczba', 'Baza nie potrafi sortować po wieku'], 'Zapisuj to, co się nie zmienia: datę urodzenia.'),
    45: Q('D', 'Suma zamówienia zapisana obok pozycji. Ryzyko?', ['Brak', 'Za duża liczba', 'Zły typ', 'Suma i pozycje kiedyś się rozjadą'], 'Licz ją z pozycji. Jeśli musi być zapisana, zmieniaj obie rzeczy w jednej transakcji.'),
    46: Q('B', 'Licznik polubień trzymasz we wpisie. Kiedy to ma sens?', ['Zawsze', 'Gdy liczenie jest zmierzone i za wolne', 'Nigdy', 'Gdy tabela ma ładniejszą nazwę'], 'Dopisz też zadanie, które co jakiś czas porówna licznik z prawdą.'),
    47: Q('B', 'Kolumny czy_nowe, czy_oplacone, czy_wyslane, czy_zwrocone. Jaki kłopot?', ['Za mało kolumn', 'Możliwe sprzeczne układy, np. wysłane i nowe', 'Żaden', 'Baza nie zapisze czterech wartości'], 'Jedna kolumna status ma zawsze jedną wartość. Daty zdarzeń dodaj osobno.'),
    48: Q('D', 'Status zamówienia ma pięć stałych wartości. Co wybierzesz?', ['Dowolny tekst', 'Pięć tabel', 'Liczby 1–5 bez opisu', 'Tekst z CHECK albo enum'], 'Literówka „oplacoen” nie przejdzie, a odczyt jest zrozumiały.'),
    49: Q('B', 'Listę kategorii ma zmieniać kierownik sklepu, bez programisty. Co wybierzesz?', ['Enum w Javie', 'Tabelę kategorii', 'CHECK', 'Stałą wpisaną w pliku CSS'], 'Dane zmieniane przez ludzi trzymaj w tabeli, a nie w kodzie.'),
    50: Q('A', 'Tabela ma 80 kolumn, a w wierszu wypełnionych jest zwykle 10. Co podejrzewasz?', ['Kilka różnych rzeczy w jednej tabeli', 'Za mały dysk', 'Dobry projekt', 'Zbyt krótkie nazwy wszystkich kolumn'], 'Poszukaj grup kolumn, które są wypełnione razem.'),
    51: Q('D', 'Osobna tabela „imiona”, a w kliencie imie_id. Co o tym myślisz?', ['Świetnie', 'Tak trzeba', 'Szybciej', 'Zbędna, imię to zwykła cecha klienta'], 'Poprawka jednego imienia zmieniłaby je wszystkim Alom.'),
    52: Q('B', 'Która nazwa kolumny najwięcej mówi?', ['data', 'oplacono_dnia', 'data2', 'd'], 'Sama „data” zmusza do zgadywania: utworzenia, płatności czy wysyłki?'),
    53: Q('D', 'Kolumna kwota. O czym warto zdecydować i to zapisać?', ['O kolorze', 'O długości nazwy', 'O sortowaniu', 'O walucie i czy to brutto'], 'Nazwa kwota_brutto i osobna kolumna waluta oszczędzą pomyłek.'),
    54: Q('C', 'Kolumna czas_trwania = 90. Czego brakuje?', ['Indeksu', 'Klucza', 'Jednostki', 'Miejsca na więcej cyfr'], 'Minuty czy sekundy? Napisz czas_trwania_min.'),
    55: Q('B', 'Skąd wziąć tabele, gdy masz opis od klienta?', ['Z cudzego projektu', 'Z rzeczowników, a potem pytać „ile?”', 'Z listy ekranów, po jednej', 'Z alfabetu, od najkrótszej nazwy'], '„Klient rezerwuje pokój”: klient, pokój, rezerwacja.'),
    56: Q('B', 'Czasownik „rezerwuje” często staje się…', ['kolumną', 'osobną tabelą', 'indeksem', 'nazwą całej bazy'], 'Rezerwacja ma własne cechy: daty, cenę, liczbę osób.'),
    57: Q('C', 'Projekt tabel gotowy. Jak najtaniej znaleźć błędy?', ['Wdrożyć', 'Poczekać', 'Wpisać na kartce kilka przykładów i pytań', 'Dodać indeks do każdej kolumny'], 'Sprawdź też dziwne przypadki: klient bez zamówień, zamówienie zwrócone.'),
    58: Q('C', 'Czy dodawać tabelę „na przyszłość, może się przyda”?', ['Tak', 'Tak, po dwie', 'Nie, dodasz ją, gdy będzie potrzebna', 'Tak, bo później się nie da'], 'Nowa tabela to łatwa zmiana. Trudniej usunąć coś, czego już ktoś używa.'),
    59: Q('C', 'Produkt ma teraz jedną kategorię, a ma mieć wiele. Pierwszy krok?', ['Usunąć kolumnę', 'Usunąć produkty', 'Tabela pośrednia i skopiowanie danych', 'Dodać kolumny kategoria2 i kategoria3'], 'Starą kolumnę usuń na końcu, gdy nowa wersja aplikacji już działa.'),
    60: Q('A', 'Czemu starą kolumnę usuwa się dopiero w następnym wydaniu?', ['Stara wersja aplikacji może ją jeszcze czytać', 'Baza potrzebuje odpocząć', 'Kolumny usuwa się raz w roku', 'Nowa tabela musi najpierw się zestarzeć'], 'Dzięki temu można też wrócić do poprzedniej wersji.'),
    61: Q('D', 'Uczeń ma jedną klasę, ale zmienia ją co rok, a historia jest potrzebna. Jaki układ?', ['klasa_id u ucznia', 'Kopia ucznia co rok', 'Nazwa klasy w uwagach', 'Tabela przydziałów z rokiem'], 'Z czasem „jeden do wielu” staje się „wiele do wielu z datą”.'),
    62: Q('B', 'Czy usunąć kurs z tabeli, gdy ma stare zapisy uczniów?', ['Tak', 'Lepiej oznaczyć jako zakończony', 'Tak, razem z uczniami', 'Tak, zapisy odtworzy baza'], 'Historia ocen nadal wskazuje ten kurs.'),
    63: Q('A', 'Numer faktury 1/2026 ma być unikalny w roku. Jak?', ['UNIQUE (rok, numer)', 'UNIQUE (numer)', 'UNIQUE (rok)', 'Sprawdzić wzrokiem przed wydrukiem'], 'Samo UNIQUE (numer) zabroniłoby numeru 1 w następnym roku.'),
    64: Q('A', 'Numery faktur nie mogą mieć dziur. Czemu IDENTITY nie wystarczy?', ['Cofnięty zapis zostawia dziurę', 'Zaczyna od zera', 'Jest losowe', 'Nie zapisuje liczb większych niż 99'], 'Użyj licznika zmienianego w tej samej transakcji co faktura.'),
    65: Q('C', 'Kino: miejsca, seanse, bilety. Do czego należy bilet?', ['Do sali', 'Do filmu', 'Do pary seans i miejsce', 'Do samego klienta kupującego bilet'], 'Ta para musi być unikalna. Film i salę znajdziesz przez seans.'),
    66: Q('C', 'Wizyta u lekarza: co ma być unikalne?', ['Data', 'Lekarz', 'Lekarz i godzina', 'Pacjent, więc jedna wizyta w życiu'], 'Drugi UNIQUE na pacjencie i godzinie zatrzyma podwójną wizytę.'),
    67: Q('D', 'Osoba ma role, rola ma uprawnienia. Ile tabel pośrednich?', ['Zero', 'Jedna', 'Trzy', 'Dwie'], 'Osoby i role oraz role i uprawnienia. Nowe uprawnienie roli dostają wszyscy naraz.'),
    68: Q('C', 'Lista zadań ma kolejność przeciąganą myszą, po 1000 pozycji. Czemu numery 10, 20, 30?', ['Ładniej wyglądają', 'Baza tak każe', 'Nowe miejsce wstawisz bez zmiany reszty', 'Numery muszą być podzielne przez dziesięć'], 'Między 10 a 20 jest miejsce na 15. Co jakiś czas numerujesz od nowa.'),
    69: Q('B', 'Kto utworzył i kto ostatnio zmienił wiersz. Jak to zapisać?', ['Nie da się', 'Kolumny utworzyl_id, utworzono, zmienil_id, zmieniono', 'W nazwie tabeli', 'W osobnym pliku tekstowym na serwerze'], 'W Springu wypełnią je @CreatedBy i @LastModifiedDate.'),
    70: Q('D', 'Potrzebna jest pełna historia zmian ceny i opisu. Gdzie ją trzymać?', ['W logach', 'W kolumnach stara1, stara2', 'W pamięci', 'W osobnej tabeli zmian'], 'Kto, kiedy, co i jaka była wartość. Logi znikają po kilku tygodniach.'),
    71: Q('A', 'Zdjęcia: w bazie czy na dysku?', ['Zwykle na dysku lub w S3, a w bazie nazwa pliku', 'Zawsze w bazie', 'W kolumnie VARCHAR(100)', 'W adresie strony jako długi tekst'], 'Duże pliki powiększają bazę i kopie zapasowe.'),
    72: Q('D', 'Duży opis wczytuje się razem z listą 500 produktów, choć go nie widać. Najprościej?', ['Usunąć opis', 'Skrócić nazwę', 'Dodać RAM', 'Nie wybierać tej kolumny w SELECT'], 'Osobna tabela 1:1 pomaga, gdy ktoś ciągle pisze SELECT *.'),
    73: Q('B', 'Tabela klienci_2025, klienci_2026… Co utrudnia?', ['Nic', 'Pytania o wszystkie lata', 'Nazwy', 'Zapisywanie danych w styczniu'], 'Rok to dana, więc niech będzie kolumną. Przy ogromnych tabelach użyj partycji.'),
    74: Q('D', 'Nazwy: Klient, tbl_zamowienia, PRODUCT, adr. Co jest problemem?', ['Są krótkie', 'Są długie', 'Nic', 'Każda według innej zasady'], 'Przy każdym zapytaniu trzeba sprawdzać, jak to się pisze.'),
    75: Q('B', 'Zmiana nazwy kolumny w działającej aplikacji. Jak bezpiecznie?', ['ALTER i już', 'Dodać nową, kopiować, przełączyć kod, usunąć starą', 'Zmienić w weekend', 'Zmienić nazwę i czekać na zgłoszenia'], 'Podczas wdrożenia stara i nowa wersja działają jednocześnie.'),
    76: Q('A', 'Koszyk: ten sam produkt kliknięty dwa razy. Co ma być w bazie?', ['Jeden wiersz, sztuk 2', 'Dwa wiersze', 'Jeden wiersz, sztuk 1', 'Błąd pokazany klientowi na stronie'], 'Klucz (klient, produkt) i zwiększanie liczby jednym poleceniem.'),
    77: Q('C', 'Ankieta: jedna osoba, jeden głos na pytanie. Jaki klucz?', ['(osoba)', '(odpowiedz)', '(pytanie, osoba)', '(pytanie, osoba, odpowiedz)'], 'Ostatni pozwoliłby zagłosować na każdą odpowiedź po razie.'),
    78: Q('A', 'Formularz ma 30 pól. Czy tabela musi mieć te same 30 kolumn?', ['Nie, tabele opisują rzeczy, nie ekrany', 'Tak', 'Tak, w tej samej kolejności', 'Tak, inaczej formularz się nie zapisze'], 'Jeden ekran może zapisać klienta, adres i zgodę do trzech tabel.'),
    79: Q('C', 'Wpis ma tagi. Użytkownik wpisuje „Java”, „java”, „JAVA”. Co zrobisz?', ['Trzy tagi', 'Zabronię tagów', 'Zamienię na małe litery i dam UNIQUE', 'Poproszę użytkownika o wybór wersji'], 'Oryginalny zapis możesz trzymać obok, do pokazania.'),
    80: Q('B', 'Jedno pole „adres” na cały adres. Kiedy to za mało?', ['Nigdy', 'Gdy szukasz po mieście albo drukujesz etykiety', 'Gdy ulica jest krótka', 'Gdy klient mieszka na parterze'], 'Dziel na tyle części, ile naprawdę używasz osobno.'),
    81: Q('D', 'Imię i nazwisko: jedno pole czy dwa?', ['Zawsze jedno', 'Zawsze dwa', 'Trzy', 'Zależy, czy używasz ich osobno'], 'Sortowanie po nazwisku wymaga dwóch. Nie każdy na świecie ma jednak taki podział.'),
    82: Q('A', 'Płeć jako kolumna NOT NULL z dwiema wartościami. O co zapytasz klienta?', ['Do czego jest potrzebna', 'O kolor', 'O długość', 'O kolejność liter w bazie'], 'Nie zbieraj danych, których nie używasz. Nie wyciekną i nie trzeba ich chronić.'),
    83: Q('B', 'Po czym poznasz, że tabela pośrednia zasługuje na własną nazwę, np. „zapisy”?', ['Po liczbie wierszy', 'Ma własne cechy: datę, ocenę, status', 'Po długości nazwy', 'Zawsze ma nazwę z obu tabel'], 'uczniowie_kursy też jest poprawne, dopóki to sama para.'),
    84: Q('B', 'Klucz tabeli pośredniej: para kolumn czy osobne id?', ['Zawsze id', 'Para, a id gdy ktoś wskazuje na ten wiersz', 'Żaden', 'Oba jako dwa klucze główne'], 'Z osobnym id nadal potrzebujesz UNIQUE na parze.'),
    85: Q('A', 'Klucz (uczen_id, kurs_id). Które pytanie potrzebuje dodatkowego indeksu?', ['Kto chodzi na kurs 7?', 'Na co chodzi uczeń 1?', 'Czy uczeń 1 chodzi na kurs 7?', 'Żadne, klucz przyspiesza wszystkie'], 'Indeks jest ułożony najpierw według ucznia, jak książka telefoniczna według nazwisk.'),
    86: Q('B', 'Kolega zapisuje status liczbą 7. Co mu poradzisz?', ['Nic', 'Czytelny tekst albo tabelę z opisem', 'Liczbę 8', 'Zapisać znaczenie na kartce przy biurku'], 'Za rok nikt nie pamięta, czym było 7, a w raporcie zobaczysz samą liczbę.'),
    87: Q('B', 'Każdy klient ma dostać własną tabelę zamówień. Czemu to zły pomysł?', ['Brakuje nazw', 'Tysiące tabel i zmiana w każdej', 'Za szybko', 'Baza pozwala mieć tylko 10 tabel'], 'Wystarczy kolumna klient_id. Pytanie o wszystkich klientów to wtedy jedno SELECT.'),
    88: Q('A', 'Dwa działy mówią „klient”, ale jeden ma na myśli firmę, a drugi osobę. Co zrobisz?', ['Ustalę słowa i zrobię dwie tabele', 'Wybiorę jeden dział', 'Jedną tabelę bez opisu', 'Dodam kolumnę na nazwę działu'], 'Większość złych schematów zaczyna się od niejasnych słów, a nie od SQL.'),
    89: Q('A', 'Skąd nowa osoba w zespole ma wiedzieć, co znaczy kolumna flaga_x?', ['Z lepszej nazwy lub COMMENT ON COLUMN', 'Z domysłu', 'Z pamięci szefa', 'Z najstarszego wiersza w tabeli'], 'Opis w bazie widać w DBeaver obok kolumny.'),
    90: Q('C', 'Najlepszy moment na zmianę złego układu tabel?', ['Po pierwszym milionie wierszy', 'Nigdy', 'Jak najwcześniej', 'Gdy wszyscy są na urlopie'], 'Z każdym rokiem rośnie liczba danych, raportów i programów, które na nim polegają.'),
    91: Q('D', 'Rekrutacja: „zaprojektuj tabele dla kina”. Od czego zaczniesz?', ['Od CREATE TABLE', 'Od indeksów', 'Od typów', 'Od pytań, co system ma umieć'], 'Czy miejsca są numerowane? Czy są zniżki? Od tego zależy układ.'),
    92: Q('A', 'Rekrutacja: „jak zapisać wiele do wielu?”', ['Tabela pośrednia z dwoma kluczami i kluczem z pary', 'Lista po przecinku', 'Dwa klucze obce na krzyż', 'Kopiowanie wierszy do obu tabel'], 'Dodaj, że cechy pary, np. liczba sztuk, też tam trafiają.'),
    93: Q('C', 'Rekrutacja: „kiedy świadomie powtórzysz dane?”', ['Nigdy', 'Gdy nie chce mi się pisać JOIN', 'Gdy opisują przeszłość albo zmierzona szybkość tego wymaga', 'Gdy tabela ma mniej niż sto wierszy'], 'Przykłady: cena w zamówieniu, licznik komentarzy.'),
    94: Q('B', 'Które zdanie jest fałszywe?', ['1:N to najczęstsza relacja', 'M:N zapiszesz jednym kluczem obcym', '1:1 wymaga UNIQUE', 'Kolejność trzeba zapisać w kolumnie'], 'Jeden klucz obcy pozwala wskazać tylko jeden wiersz.'),
    95: Q('B', 'Co sprawdzisz najpierw w nowym skrypcie z tabelami?', ['Wielkość liter', 'Listy w komórkach i ponumerowane kolumny', 'Liczbę komentarzy', 'Czy plik ma polską nazwę'], 'Potem brakujące UNIQUE: jaka para nie może się powtórzyć?'),
    96: Q('A', '„Szukam kategorii 1, a dostaję też 12”. Co podejrzewasz?', ['Listę numerów w jednej kolumnie', 'Zły indeks', 'Zły JOIN', 'Pomyłkę w numerach kategorii'], 'LIKE \'%1%\' szuka znaku, a nie numeru. Pomoże tabela pośrednia.'),
    97: Q('A', '„Raz na miesiąc dwie osoby mają ten sam pokój”. Czego brakuje?', ['Reguły w bazie', 'Szybszego serwera', 'Drugiego hotelu', 'Dłuższej nazwy tabeli rezerwacji'], 'Sprawdzenie w kodzie przegrywa, gdy dwie osoby klikną naraz.'),
    98: Q('B', 'Ułóż kolejność projektowania.', ['Tabele, rozmowa, kod', 'Rozmowa, rzeczy i cechy, „ile?”, reguły, próba na przykładach', 'Kod, tabele, reguły', 'Indeksy, nazwy, rozmowa, przykłady'], 'Zmiana na kartce trwa minutę, a w działającej bazie tydzień.'),
    99: Q('C', 'Wybierz najlepszy zapis rozmiarów butów.', ['rozmiary = „38,39,40”', 'rozmiar38, rozmiar39, rozmiar40', 'wiersze: produkt_id, rozmiar, sztuk', 'osobna tabela dla każdego rozmiaru'], 'Każdy rozmiar ma własną liczbę sztuk i łatwo dodać kolejny.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Im więcej tabel, tym lepiej', 'Jedna tabela wystarczy', 'Najpierw kod, potem tabele', 'Jeden wiersz to jeden fakt, a „ile?” wybiera powiązanie'], 'W następnej lekcji dobierzesz typy do kolumn.'),
  },
  grafiki: [
    { plik: 'q-lista', pytania: [11, 27, 96], svg: ['tabele', { title: 'Szukasz książek z tagiem 1',
      alt: 'W kolumnie z listą tekst 12 zawiera znak 1, więc Solaris trafia do wyniku przez pomyłkę. W tabeli par numer 1 ma tylko Lalka.',
      tables: [{ name: 'lista w komórce', cols: ['tytul', 'tagi'], rows: [['Lalka', '1,12'], ['Potop', '2'], ['Solaris', '12']], mark: { 0: 'ok', 2: 'no' }, tone: 'no' }, { name: 'wiersz na każdą parę', cols: ['tytul', 'tag_id'], rows: [['Lalka', 1], ['Lalka', 12], ['Potop', 2], ['Solaris', 12]], mark: { 0: 'ok' }, tone: 'ok' }], arrow: 'napraw', note: 'Po lewej baza szuka znaku, po prawej liczby.' }] },
    { plik: 'q-kolizja', pytania: [14, 15, 33, 34], svg: ['osCzasu', { title: 'Pokój 7: które pobyty kolidują z pobytem Ali (10–12 maja)?',
      alt: 'Kolumny to noce 8, 9, 10, 11, 12, 13. Ala zajmuje noce 10 i 11. Olek chce noce 8 i 9, więc nie koliduje.',
      actors: ['Ala', 'Olek', 'Ewa'], steps: [{ who: 1, text: 'noc 8', tone: 'ok' }, { who: 1, text: 'noc 9', tone: 'ok' }, { who: 0, text: 'noc 10', tone: 'net' }, { who: 0, text: 'noc 11', tone: 'net' }, { who: 2, text: 'noc 12', tone: 'ok' }, { who: 2, text: 'noc 13', tone: 'ok' }], note: 'Licz noce, a nie dni. W dniu wyjazdu pokój jest już wolny.' }] },
    { plik: 'q-ceny', pytania: [13, 31, 32], svg: ['tabele', { title: 'Ile kosztowały kalosze 1 sierpnia 2026?',
      alt: 'Trzy ceny z datami od: 1 stycznia 80, 1 czerwca 95, 1 stycznia następnego roku 99. Na 1 sierpnia obowiązuje 95.',
      tables: [{ name: 'ceny', cols: ['od', 'cena', 'na 1 sierpnia'], rows: [['2026-01-01', 80, 'już nieaktualna'], ['2026-06-01', 95, 'obowiązuje'], ['2027-01-01', 99, 'jeszcze nie']], mark: { 1: 'ok' } }], note: 'Bierzesz ostatnią cenę, której data już minęła.' }] },
    { plik: 'q-kolumny', pytania: [28, 38, 99], svg: ['tabele', { title: 'Rozmiary: kolumny czy wiersze?',
      alt: 'Po lewej kolumny rozmiar 38, 39 i 40. Po prawej wiersze z numerem produktu, rozmiarem i liczbą sztuk.',
      tables: [{ name: 'kolumny: gdzie rozmiar 41?', cols: ['nazwa', 'r38', 'r39', 'r40'], rows: [['kalosze', 2, 0, 5]], tone: 'no' }, { name: 'wiersze', cols: ['nazwa', 'rozmiar', 'sztuk'], rows: [['kalosze', 38, 2], ['kalosze', 39, 0], ['kalosze', 40, 5], ['kalosze', 41, 3]], mark: { 3: 'ok' }, tone: 'ok' }], note: 'Nowy rozmiar to nowy wiersz, a nie zmiana tabeli i kodu.' }] },
    { plik: 'q-ile', pytania: [1, 26, 55], svg: ['warstwy', { title: 'Pytanie „ile?”, które wybiera układ',
      alt: 'Klient ma wiele zamówień, zamówienie jednego klienta: klucz obcy. Zamówienie ma wiele produktów i odwrotnie: tabela pośrednia. Jedno i jedno: kolumna.',
      rows: [{ name: 'jedno i jedno', desc: 'klient i data urodzenia', tag: 'kolumna', tone: 'net' }, { name: 'jedno i wiele', desc: 'klient i jego zamówienia', tag: 'klucz obcy', tone: 'ok' }, { name: 'wiele i wiele', desc: 'zamówienia i produkty', tag: 'nowa tabela', tone: 'vio' }], note: 'Zadaj pytanie „ile?” z obu stron, zanim narysujesz tabelę.' }] },
  ],
};
