// 08/13 GROUP BY: liczenie, sumy, srednie, NULL, WHERE a HAVING, mnozenie wierszy przez JOIN, raporty po miesiacach
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const zam = tab('zamowienia', 'nr INT, klient VARCHAR(20), kwota INT', [[1, 'Ala', 50], [2, 'Olek', 20], [3, 'Ala', 30], [4, 'Ewa', null], [5, 'Olek', 90]]);
const start = `CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient VARCHAR(20), miasto VARCHAR(20), kwota INT, dzien DATE);
INSERT INTO zamowienia VALUES (1, 'Ala', 'Opole', 50, '2026-05-01'), (2, 'Olek', 'Łódź', 20, '2026-05-02'), (3, 'Ala', 'Opole', 30, '2026-05-02'),
    (4, 'Ewa', 'Łódź', NULL, '2026-06-01'), (5, 'Olek', 'Łódź', 90, '2026-06-03'), (6, 'Ala', 'Łódź', 40, '2026-06-03');`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Szef pyta: „ile wydał każdy klient i kto kupił więcej niż raz?”. W tabeli jest sto tysięcy zamówień. Potrzebna jest jedna linia na klienta. Nauczysz się zwijać wiersze w grupy, liczyć w nich sumy i średnie oraz wybierać tylko ciekawe grupy.' },
    { naglowek: 'GROUP BY — grupowanie wierszy i funkcje agregujące', nowyNaglowek: 'Jedna grupa, jeden wiersz', tekst: '`GROUP BY klient` zbiera razem wiersze z tym samym klientem. Z każdej grupy w wyniku zostaje jeden wiersz. `COUNT`, `SUM`, `AVG`, `MIN` i `MAX` liczą jedną wartość z całej grupy. Bez `GROUP BY` całą grupą są wszystkie wiersze.' },
    { naglowek: 'GROUP BY jako sortowanie paczek do pudełek według etykiety', nowyNaglowek: 'Drobne w słoikach', tekst: 'Wsypujesz monety do słoików: osobno złotówki, dwójki, piątki. Potem przy każdym słoiku piszesz, ile jest monet i ile są warte. Na kartce masz trzy linie, a nie dwieście monet. Pytanie „która to dokładnie moneta?” nie ma już sensu.' },
    { naglowek: 'WHERE vs HAVING — kiedy działa który filtr', nowyNaglowek: 'WHERE przed, HAVING po', tekst: 'Klienci, którzy wydali ponad 60 zł na zamówieniach od 30 zł:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'WHERE kwota >= 30 GROUP BY klient HAVING SUM(kwota) > 60',
      alt: 'Pięć zamówień. WHERE odrzuca jedno za 20 zł i zostają cztery. GROUP BY robi trzy grupy: Ala 80, Olek 90, Ewa 35. HAVING zostawia Alę i Olka.',
      steps: [{ code: '5 zamówień', lines: ['Ala 50, 30', 'Olek 20, 90, Ewa 35'], tone: 'net' }, { code: 'WHERE', lines: ['odpada wiersz', 'Olek 20'], tone: 'host' }, { code: 'GROUP BY', lines: ['Ala 80, Olek 90', 'Ewa 35'], tone: 'vio' }, { code: 'HAVING', lines: ['odpada grupa', 'Ewa 35'], tone: 'host' }, { code: 'wynik', lines: ['Ala 80', 'Olek 90'], tone: 'ok' }], note: 'WHERE wyrzuca pojedyncze wiersze, HAVING całe grupy.' }] } },
    { naglowek: 'GROUP BY + COUNT — liczba zamówień na użytkownika', nowyNaglowek: 'Praktyka: liczenie w grupach', tekst: 'W `SELECT` może stać to, po czym grupujesz, albo funkcja licząca grupę:', kod: `SELECT klient,
       COUNT(*)              AS zamowien,
       SUM(kwota)            AS razem,
       ROUND(AVG(kwota), 2)  AS srednio,
       MAX(dzien)            AS ostatnie
FROM zamowienia
GROUP BY klient
ORDER BY razem DESC, klient;

SELECT miasto, klient, COUNT(*)              -- jedna grupa na każdą parę
FROM zamowienia
GROUP BY miasto, klient;

SELECT klient, nr FROM zamowienia GROUP BY klient;   -- błąd: który z trzech numerów?` },
    { naglowek: 'HAVING — filtrowanie wyników grupowania', nowyNaglowek: 'Praktyka: filtr na grupach', tekst: 'Warunek na wierszu daj do `WHERE`, a warunek na sumie lub liczbie do `HAVING`:', kod: `SELECT klient, COUNT(*) AS zamowien
FROM zamowienia
WHERE dzien >= '2026-05-01'          -- wiersz: tylko od maja
GROUP BY klient
HAVING COUNT(*) > 1;                 -- grupa: więcej niż jedno

-- kto się powtarza?
SELECT LOWER(email), COUNT(*)
FROM klienci
GROUP BY LOWER(email)
HAVING COUNT(*) > 1;` },
    { naglowek: 'Jak zbudować zapytanie z GROUP BY i HAVING', nowyNaglowek: 'Trzy sposoby liczenia', tekst: 'Czwarte zamówienie nie ma kwoty, a Ala kupowała dwa razy:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'COUNT liczy trzy różne rzeczy',
      alt: 'Pięć zamówień: Ala 50, Olek 20, Ala 30, Ewa bez kwoty, Olek 90. COUNT(*) daje 5, COUNT(kwota) 4, COUNT(DISTINCT klient) 3.',
      tables: [{ name: 'zamowienia', cols: ['klient', 'kwota'], rows: [['Ala', 50], ['Olek', 20], ['Ala', 30], ['Ewa', 'NULL'], ['Olek', 90]], mark: { 3: 'host' } }, { name: 'wynik', cols: ['zapis', 'co liczy', 'ile'], rows: [['COUNT(*)', 'wiersze', 5], ['COUNT(kwota)', 'niepuste kwoty', 4], ['COUNT(DISTINCT klient)', 'różnych klientów', 3]], tone: 'ok' }], arrow: 'policz', note: 'SUM, AVG, MIN i MAX też pomijają puste wartości.' }] } },
    { naglowek: 'WHERE + GROUP BY + HAVING razem', nowyNaglowek: 'Praktyka: raport miesięczny', tekst: 'Grupować można też po wyliczeniu, np. po miesiącu. `CASE` w środku sumy robi z grup kolumny:', kod: `SELECT DATE_TRUNC('month', dzien) AS miesiac,        -- PostgreSQL, H2
       COUNT(*)                   AS zamowien,
       COALESCE(SUM(kwota), 0)    AS razem,
       SUM(CASE WHEN kwota >= 50 THEN 1 ELSE 0 END) AS duzych
FROM zamowienia
GROUP BY DATE_TRUNC('month', dzien)
ORDER BY miesiac;

-- sama liczba miesiąca, MONTH(dzien), połączyłaby maj 2025 z majem 2026` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- „Sprzedaż według miast” na wykresie.\n- Ocena produktu: średnia 4,6 z 210 opinii.\n- Wykrywanie powtórzonych kont.\n- Liczniki przy filtrach: buty (12), dodatki (7).' },
    { naglowek: 'Pułapka: użycie WHERE zamiast HAVING dla warunku na agregacie', nowyNaglowek: 'Pułapki', tekst: '- `AVG` pomija puste: średnia z 10 i `NULL` to 10, a nie 5.\n- `SUM` bez wierszy daje `NULL`, a nie 0. `COUNT` daje 0.\n- `JOIN` z drugą tabelą „wiele” mnoży wiersze i sumy rosną.\n- Średnia ze średnich nie jest średnią wszystkich.\n- Klient bez zamówień nie pojawi się w grupach z tabeli zamówień.\n- `GROUP BY` nie ustala kolejności. Dopisz `ORDER BY`.' },
    { naglowek: 'COUNT(*) w WHERE — błąd składni', nowyNaglowek: 'Źle: suma za duża', tekst: 'Zamówienie za 100 zł z trzema pozycjami policzy się trzy razy:', kod: `SELECT z.klient, SUM(z.kwota)                       -- 300 zamiast 100
FROM zamowienia z
JOIN pozycje p ON p.nr = z.nr
GROUP BY z.klient;

SELECT klient FROM zamowienia
WHERE COUNT(*) > 1                                  -- błąd: grup jeszcze nie ma
GROUP BY klient;` },
    { naglowek: 'Naprawa: HAVING dla warunku na agregacie', nowyNaglowek: 'Dobrze: najpierw policz, potem połącz', tekst: 'Pozycje zwiń do jednego wiersza na zamówienie, zanim dołączysz je do kwot:', kod: `SELECT z.klient, SUM(z.kwota) AS razem, SUM(p.sztuk) AS sztuk
FROM zamowienia z
JOIN (SELECT nr, SUM(sztuk) AS sztuk
      FROM pozycje GROUP BY nr) p ON p.nr = z.nr
GROUP BY z.klient;

SELECT k.imie, COUNT(z.nr) AS zamowien              -- także osoby z zerem
FROM klienci k
LEFT JOIN zamowienia z ON z.klient_id = k.id
GROUP BY k.id, k.imie;` },
    { naglowek: 'Katalog: funkcje agregujące', nowyNaglowek: 'Ściąga', tekst: 'Funkcje i kolejność wykonywania:', kod: `COUNT(*)              wiersze            SUM(x)   suma, bez wierszy NULL
COUNT(x)              niepuste x         AVG(x)   średnia z niepustych
COUNT(DISTINCT x)     różne x            MIN(x)  MAX(x)   także daty i teksty

FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT

warunkowo    SUM(CASE WHEN x > 10 THEN 1 ELSE 0 END)
             COUNT(*) FILTER (WHERE x > 10)           PostgreSQL, H2
lista        STRING_AGG(nazwa, ', ')   PostgreSQL     LISTAGG(…)   Oracle, H2
             GROUP_CONCAT(nazwa)       MySQL
podsumy      GROUP BY ROLLUP (region, miasto)         PostgreSQL, Oracle, nie w H2` },
    { naglowek: 'Kiedy WHERE, a kiedy HAVING', tekst: '- Pytasz o jeden wiersz (data, miasto, kwota): `WHERE`. Mniej wierszy do grupowania, więc szybciej.\n- Pytasz o całą grupę (liczba, suma, średnia): `HAVING`.\n- Chcesz sumę obok każdego wiersza, bez zwijania: `SUM(kwota) OVER (PARTITION BY klient)`.' },
    { naglowek: 'Podsumowanie', tekst: 'Zacznij od pytania: co ma być jednym wierszem wyniku? To wpisz do `GROUP BY`. Potem dobierz funkcje i sprawdź na małych danych, co stało się z pustymi polami i czy złączenie nie pomnożyło kwot. Suma wszystkich grup powinna równać się sumie bez grupowania.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Dla każdego klienta podaj liczbę zamówień, sumę, średnią i ostatni zakup. Najlepszy klient na górze.', hint: 'Ewa nie ma kwoty. Zobacz, co wyjdzie w sumie.', solution: P(start, `db.show("""
        SELECT klient, COUNT(*) AS zamowien, SUM(kwota) AS razem, ROUND(AVG(kwota), 2) AS srednio, MAX(dzien) AS ostatnie
        FROM zamowienia GROUP BY klient ORDER BY razem DESC NULLS LAST, klient""");
// Ala 3 120, Olek 2 110, Ewa 1 null`) },
    2: { prompt: 'Porównaj COUNT(*), COUNT(kwota), COUNT(DISTINCT klient) i COUNT(DISTINCT miasto) dla całej tabeli.', hint: 'Bez GROUP BY wszystkie wiersze to jedna grupa.', solution: P(start, `db.show("SELECT COUNT(*) AS wierszy, COUNT(kwota) AS z_kwota, COUNT(DISTINCT klient) AS klientow, COUNT(DISTINCT miasto) AS miast FROM zamowienia"); // 6 | 5 | 3 | 2
db.show("SELECT COUNT(*) AS wierszy, SUM(kwota) AS suma, MAX(kwota) AS najwyzsza FROM zamowienia WHERE klient = 'Nikt'"); // 0 | null | null`) },
    3: { prompt: 'Policz średnią, gdy brak kwoty ma się nie liczyć i gdy ma znaczyć zero. Która liczba jest prawdziwa?', hint: 'AVG(kwota) i AVG(COALESCE(kwota, 0)).', solution: P(start, `db.show("SELECT ROUND(AVG(kwota), 2) AS bez_pustych, ROUND(AVG(COALESCE(kwota, 0)), 2) AS puste_jako_zero, COUNT(*) - COUNT(kwota) AS pustych FROM zamowienia"); // 46.0 | 38.33 | 1
// Zależy, co znaczy brak: jeśli „jeszcze nie wiemy”, pomiń; jeśli „za darmo”, zapisz 0 w tabeli.`) },
    4: { prompt: 'Znajdź klientów z więcej niż jednym zamówieniem od 30 zł w górę. Zamień miejscami warunki i porównaj.', hint: 'Kwota jednego zamówienia: WHERE. Liczba zamówień: HAVING.', solution: P(start, `db.show("SELECT klient, COUNT(*) AS ile FROM zamowienia WHERE kwota >= 30 GROUP BY klient HAVING COUNT(*) > 1"); // Ala 3
db.show("SELECT klient, COUNT(*) AS ile FROM zamowienia GROUP BY klient HAVING COUNT(*) > 1 AND MIN(kwota) >= 30"); // też Ala, ale pytanie jest inne: czy wszystkie są od 30?
System.out.println("COUNT w WHERE: " + db.attempt("SELECT klient FROM zamowienia WHERE COUNT(*) > 1 GROUP BY klient")); // odrzucone, kod 90054`) },
    5: { prompt: 'Znajdź powtórzone adresy e-mail niezależnie od wielkości liter i pokaż numery kont z każdej grupy.', hint: 'GROUP BY LOWER(email) HAVING COUNT(*) > 1 i LISTAGG.', solution: P("CREATE TABLE konta (id INT, email VARCHAR(30));\nINSERT INTO konta VALUES (1, 'ala@x.pl'), (2, 'Ala@x.pl'), (3, 'olek@x.pl'), (4, 'ALA@X.PL');", `db.show("""
        SELECT LOWER(email) AS adres, COUNT(*) AS ile, LISTAGG(id, ', ') WITHIN GROUP (ORDER BY id) AS konta
        FROM konta GROUP BY LOWER(email) HAVING COUNT(*) > 1"""); // ala@x.pl 3 1, 2, 4`) },
    6: { prompt: 'Policz sprzedaż miesiąc po miesiącu. Dodaj zamówienie z maja 2025 i pokaż, czemu MONTH() nie wystarczy.', hint: 'DATE_TRUNC(\'MONTH\', dzien) albo rok i miesiąc razem.', solution: P(start + "\nINSERT INTO zamowienia VALUES (7, 'Ala', 'Opole', 1000, '2025-05-10');", `db.show("SELECT MONTH(dzien) AS m, SUM(kwota) AS razem FROM zamowienia GROUP BY MONTH(dzien) ORDER BY m"); // 5: 1100, dwa lata razem
db.show("SELECT DATE_TRUNC('MONTH', dzien) AS miesiac, SUM(kwota) AS razem FROM zamowienia GROUP BY DATE_TRUNC('MONTH', dzien) ORDER BY miesiac"); // 1000, 100, 130`) },
    7: { prompt: 'Pokaż też miesiące bez sprzedaży, z zerem. Raport ma objąć cały pierwszy kwartał.', hint: 'Najpierw lista miesięcy, potem LEFT JOIN do zamówień.', solution: P("CREATE TABLE zamowienia (kwota INT, dzien DATE);\nINSERT INTO zamowienia VALUES (100, '2026-01-10'), (50, '2026-03-31'), (20, '2026-03-01');", `db.show("""
        SELECT m.od AS miesiac, COUNT(z.kwota) AS zamowien, COALESCE(SUM(z.kwota), 0) AS razem
        FROM (VALUES (DATE '2026-01-01'), (DATE '2026-02-01'), (DATE '2026-03-01')) m (od)
        LEFT JOIN zamowienia z ON z.dzien >= m.od AND z.dzien < DATEADD('MONTH', 1, m.od)
        GROUP BY m.od ORDER BY m.od"""); // 1 100, 0 0, 2 70
// PostgreSQL utworzy listę przez generate_series.`) },
    8: { prompt: 'Wypisz wszystkich klientów z liczbą zamówień, także tych z zerem. Czemu COUNT(*) pokaże im 1?', hint: 'LEFT JOIN daje jeden wiersz z pustym zamówieniem. Licz COUNT(z.nr).', solution: P(`CREATE TABLE klienci (id INT, imie VARCHAR(20)); CREATE TABLE zamowienia (nr INT, klient_id INT);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa'); INSERT INTO zamowienia VALUES (10, 1), (11, 1), (12, 3);`, `db.show("""
        SELECT k.imie, COUNT(*) AS zle, COUNT(z.nr) AS dobrze
        FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id
        GROUP BY k.id, k.imie ORDER BY k.id"""); // Ala 2 2, Olek 1 0, Ewa 1 1`) },
    9: { prompt: 'Zamówienie za 100 zł ma trzy pozycje. Pokaż, jak JOIN zawyża sumę, i napraw to.', hint: 'Zwiń pozycje do jednego wiersza na zamówienie, zanim je dołączysz.', solution: P(`CREATE TABLE zamowienia (nr INT, klient VARCHAR(20), kwota INT); CREATE TABLE pozycje (nr INT, sztuk INT);
INSERT INTO zamowienia VALUES (1, 'Ala', 100), (2, 'Ala', 50); INSERT INTO pozycje VALUES (1, 1), (1, 2), (1, 1), (2, 5);`, `db.show("SELECT z.klient, SUM(z.kwota) AS razem, SUM(p.sztuk) AS sztuk FROM zamowienia z JOIN pozycje p ON p.nr = z.nr GROUP BY z.klient"); // 350 | 9
db.show("""
        SELECT z.klient, SUM(z.kwota) AS razem, SUM(p.sztuk) AS sztuk
        FROM zamowienia z JOIN (SELECT nr, SUM(sztuk) AS sztuk FROM pozycje GROUP BY nr) p ON p.nr = z.nr
        GROUP BY z.klient"""); // 150 | 9
db.show("SELECT SUM(kwota) AS kontrola FROM zamowienia"); // 150`) },
    10: { prompt: 'Zrób tabelę: miasta w wierszach, miesiące w kolumnach, w środku kwoty.', hint: 'SUM(CASE WHEN MONTH(dzien) = 5 THEN kwota ELSE 0 END).', solution: P(start, `db.show("""
        SELECT miasto,
               SUM(CASE WHEN MONTH(dzien) = 5 THEN kwota ELSE 0 END) AS maj,
               SUM(CASE WHEN MONTH(dzien) = 6 THEN kwota ELSE 0 END) AS czerwiec,
               COALESCE(SUM(kwota), 0) AS razem
        FROM zamowienia WHERE dzien >= '2026-01-01' AND dzien < '2027-01-01'
        GROUP BY miasto ORDER BY miasto"""); // Opole 80 0 80, Łódź 20 130 150`) },
    11: { prompt: 'Podziel produkty na przedziały cen: do 50, 51–100, powyżej, i policz je. Pokaż też pusty przedział.', hint: 'Grupuj po CASE. Pusty przedział pojawi się tylko z listy przedziałów i LEFT JOIN.', solution: P("CREATE TABLE produkty (nazwa VARCHAR(20), cena INT);\nINSERT INTO produkty VALUES ('kapcie', 30), ('szal', 50), ('kalosze', 80);", `db.show("SELECT CASE WHEN cena <= 50 THEN 'do 50' WHEN cena <= 100 THEN '51-100' ELSE 'ponad 100' END AS przedzial, COUNT(*) AS ile FROM produkty GROUP BY przedzial ORDER BY MIN(cena)"); // do 50: 2, 51-100: 1
db.show("""
        SELECT g.nazwa, COUNT(p.cena) AS ile
        FROM (VALUES (1, 'do 50', 0, 50), (2, '51-100', 51, 100), (3, 'ponad 100', 101, 2000000000)) g (lp, nazwa, od, do_ceny)
        LEFT JOIN produkty p ON p.cena BETWEEN g.od AND g.do_ceny
        GROUP BY g.lp, g.nazwa ORDER BY g.lp"""); // 2, 1, 0`) },
    12: { prompt: 'Oblicz udział każdego miasta w sprzedaży w procentach i sprawdź, czy suma daje 100.', hint: 'SUM(SUM(kwota)) OVER () to suma wszystkich grup.', solution: P(start, `db.show("""
        SELECT miasto, SUM(kwota) AS razem, ROUND(100.0 * SUM(kwota) / SUM(SUM(kwota)) OVER (), 1) AS procent
        FROM zamowienia GROUP BY miasto ORDER BY razem DESC"""); // Łódź 150 65.2, Opole 80 34.8
db.show("SELECT SUM(kwota) AS kontrola FROM zamowienia"); // 230`) },
    13: { prompt: 'Pokaż produkt z najwyższą oceną, ale tylko wśród mających przynajmniej 3 opinie.', hint: 'HAVING COUNT(*) >= 3. Jedna piątka nie powinna wygrać z setką opinii.', solution: P("CREATE TABLE opinie (produkt VARCHAR(20), ocena INT);\nINSERT INTO opinie VALUES ('szal', 5), ('kalosze', 5), ('kalosze', 4), ('kalosze', 5), ('kapcie', 3), ('kapcie', 4), ('kapcie', 4);", `db.show("SELECT produkt, COUNT(*) AS opinii, ROUND(AVG(ocena), 2) AS srednia FROM opinie GROUP BY produkt ORDER BY srednia DESC");                        // szal 1 5.0 na górze
db.show("SELECT produkt, COUNT(*) AS opinii, ROUND(AVG(ocena), 2) AS srednia FROM opinie GROUP BY produkt HAVING COUNT(*) >= 3 ORDER BY srednia DESC"); // kalosze 4.67, kapcie 3.67`) },
    14: { prompt: 'Pokaż, że średnia ze średnich to nie średnia wszystkich ocen. Podaj oba wyniki.', hint: 'Grupa z jedną opinią waży tyle samo co grupa z dziewięcioma.', solution: P("CREATE TABLE opinie (produkt VARCHAR(20), ocena INT);\nINSERT INTO opinie VALUES ('szal', 1), ('beret', 5), ('beret', 5), ('beret', 5);", `db.show("SELECT AVG(s) AS srednia_srednich FROM (SELECT AVG(ocena) AS s FROM opinie GROUP BY produkt) t"); // 3
db.show("SELECT AVG(ocena) AS srednia_wszystkich FROM opinie");                                                // 4.0
db.show("SELECT SUM(suma) * 1.0 / SUM(ile) AS z_grup FROM (SELECT SUM(ocena) AS suma, COUNT(*) AS ile FROM opinie GROUP BY produkt) t"); // 4: do łączenia trzymaj sumę i liczbę`) },
    15: { prompt: 'Znajdź klientów, którzy kupili we wszystkich miastach, w których działa sklep.', hint: 'COUNT(DISTINCT miasto) równe liczbie wszystkich miast.', solution: P(start, `db.show("""
        SELECT klient FROM zamowienia GROUP BY klient
        HAVING COUNT(DISTINCT miasto) = (SELECT COUNT(DISTINCT miasto) FROM zamowienia)"""); // Ala`) },
    16: { prompt: 'Zbuduj listę produktów każdego zamówienia w jednej linii: „beret, kapcie, szal”.', hint: 'LISTAGG(…) WITHIN GROUP (ORDER BY …) w H2, STRING_AGG w PostgreSQL.', solution: P("CREATE TABLE pozycje (nr INT, produkt VARCHAR(20), sztuk INT);\nINSERT INTO pozycje VALUES (1, 'szal', 1), (1, 'beret', 2), (2, 'kalosze', 1), (1, 'kapcie', 1);", `db.show("""
        SELECT nr, LISTAGG(produkt || CASE WHEN sztuk > 1 THEN ' x' || sztuk ELSE '' END, ', ') WITHIN GROUP (ORDER BY produkt) AS zawartosc
        FROM pozycje GROUP BY nr ORDER BY nr"""); // 1 beret x2, kapcie, szal | 2 kalosze`) },
    17: { prompt: 'Policz to samo w Javie przez groupingBy i w SQL. Porównaj wyniki i liczbę przesłanych wierszy.', hint: 'Collectors.groupingBy(…, summingInt(…)).', solution: P("CREATE TABLE sprzedaz AS SELECT x AS id, 'sklep ' || MOD(x, 3) AS sklep, MOD(x, 50) AS kwota FROM SYSTEM_RANGE(1, 20000);", `record Sale(String shop, int amount) { }
List<Sale> sales = new ArrayList<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT sklep, kwota FROM sprzedaz")) {
    while (rows.next()) sales.add(new Sale(rows.getString(1), rows.getInt(2)));
}
Map<String, Integer> inJava = new TreeMap<>();
for (Sale sale : sales) inJava.merge(sale.shop(), sale.amount(), Integer::sum);
Map<String, Integer> inSql = new TreeMap<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT sklep, SUM(kwota) FROM sprzedaz GROUP BY sklep")) {
    while (rows.next()) inSql.put(rows.getString(1), rows.getInt(2));
}
System.out.println(inSql + ", zgodne: " + inJava.equals(inSql));
System.out.println("przesłane wiersze: " + sales.size() + " i " + inSql.size()); // 20000 i 3
// merge() robi to samo, co Collectors.groupingBy z summingInt`) },
    18: { prompt: 'Sprawdź brak wierszy: SUM, COUNT i AVG dla nieznanego klienta. Odczytaj wynik bezpiecznie w Javie.', hint: 'SUM daje NULL. getInt zamieni go w 0, a getObject pokaże null.', solution: P(start, `try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*) AS ile, SUM(kwota) AS suma, COALESCE(SUM(kwota), 0) AS suma0 FROM zamowienia WHERE klient = 'Nikt'")) {
    rows.next(); // jeden wiersz jest zawsze
    System.out.println(rows.getInt("ile") + " " + rows.getObject("suma") + " " + rows.getObject("suma0")); // 0 null 0
}
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT klient, COUNT(*) FROM zamowienia WHERE klient = 'Nikt' GROUP BY klient")) {
    System.out.println("z GROUP BY są wiersze: " + rows.next()); // false: nie ma grup
}`) },
    19: { prompt: 'Zrób podsumowanie z wierszem „razem” na końcu. H2 nie zna ROLLUP, więc połącz dwa zapytania.', hint: 'UNION ALL i kolumna pomocnicza do ustawienia kolejności.', solution: P(start, `db.show("""
        SELECT miasto, razem FROM (
            SELECT 0 AS lp, miasto, SUM(kwota) AS razem FROM zamowienia GROUP BY miasto
            UNION ALL
            SELECT 1, 'razem', SUM(kwota) FROM zamowienia) t
        ORDER BY lp, miasto"""); // Opole 80, Łódź 150, razem 230
// PostgreSQL: GROUP BY ROLLUP (miasto) i GROUPING(miasto) = 1 dla wiersza razem`) },
    20: { prompt: 'Wyświetl liczniki przy filtrach: dla każdego działu liczba dostępnych produktów, także zero.', hint: 'COUNT(*) FILTER (WHERE sztuk > 0) albo SUM(CASE …). WHERE usunąłby cały dział.', solution: P("CREATE TABLE produkty (nazwa VARCHAR(20), dzial VARCHAR(20), sztuk INT);\nINSERT INTO produkty VALUES ('kalosze', 'buty', 5), ('kapcie', 'buty', 0), ('klapki', 'lato', 0), ('szal', 'dodatki', 2);", `db.show("SELECT dzial, COUNT(*) AS dostepne FROM produkty WHERE sztuk > 0 GROUP BY dzial ORDER BY dzial");          // brakuje działu lato
db.show("SELECT dzial, COUNT(*) FILTER (WHERE sztuk > 0) AS dostepne, COUNT(*) AS wszystkie FROM produkty GROUP BY dzial ORDER BY dzial"); // buty 1 2, dodatki 1 1, lato 0 1`) },
    21: { prompt: 'Znajdź najlepszego sprzedawcę w każdym regionie, z remisami.', hint: 'Najpierw sumy, potem RANK() OVER (PARTITION BY region …).', solution: P("CREATE TABLE sprzedaz (region VARCHAR(5), osoba VARCHAR(20), kwota INT);\nINSERT INTO sprzedaz VALUES ('A', 'Ala', 50), ('A', 'Ala', 30), ('A', 'Jan', 70), ('B', 'Ewa', 40), ('B', 'Olek', 40);", `db.show("""
        SELECT region, osoba, razem FROM (
            SELECT region, osoba, SUM(kwota) AS razem,
                   RANK() OVER (PARTITION BY region ORDER BY SUM(kwota) DESC) AS miejsce
            FROM sprzedaz GROUP BY region, osoba) t
        WHERE miejsce = 1 ORDER BY region, osoba"""); // A Ala 80, B Ewa 40, B Olek 40`) },
    22: { prompt: 'Policz medianę i średnią płac. Dodaj prezesa i zobacz, która liczba mniej się zmieni.', hint: 'MEDIAN(x) w H2 i Oracle, PERCENTILE_CONT(0.5) w PostgreSQL.', solution: P("CREATE TABLE place (kwota INT);\nINSERT INTO place VALUES (6000), (7000), (8000);", `db.show("SELECT AVG(kwota) AS srednia, MEDIAN(kwota) AS mediana FROM place"); // 7000 i 7000
db.run("INSERT INTO place VALUES (99000)");
db.show("SELECT AVG(kwota) AS srednia, MEDIAN(kwota) AS mediana FROM place"); // 30000 i 7500
db.show("SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY kwota) AS mediana FROM place"); // 7500`) },
    23: { prompt: 'Podziel klientów na nowych i powracających w każdym miesiącu.', hint: 'Najpierw MIN(dzien) dla każdego klienta. Nowy, gdy pierwszy zakup był w tym samym miesiącu.', solution: P(start, `db.show("""
        SELECT DATE_TRUNC('MONTH', z.dzien) AS miesiac,
               COUNT(DISTINCT CASE WHEN DATE_TRUNC('MONTH', p.pierwszy) = DATE_TRUNC('MONTH', z.dzien) THEN z.klient END) AS nowi,
               COUNT(DISTINCT CASE WHEN DATE_TRUNC('MONTH', p.pierwszy) < DATE_TRUNC('MONTH', z.dzien) THEN z.klient END) AS powracajacy
        FROM zamowienia z JOIN (SELECT klient, MIN(dzien) AS pierwszy FROM zamowienia GROUP BY klient) p ON p.klient = z.klient
        GROUP BY DATE_TRUNC('MONTH', z.dzien) ORDER BY miesiac"""); // maj 2 0, czerwiec 1 2`) },
    24: { prompt: 'Zrób przegląd magazynu dla działów: ile produktów, wartość zapasu, najtańszy, ile się kończy.', hint: 'Kilka funkcji w jednym zapytaniu. „Kończy się” to 1–3 sztuki.', solution: P("CREATE TABLE produkty (nazwa VARCHAR(20), dzial VARCHAR(20), cena INT, sztuk INT);\nINSERT INTO produkty VALUES ('kalosze', 'buty', 80, 5), ('kapcie', 'buty', 30, 2), ('szal', 'dodatki', 45, 1), ('beret', 'dodatki', 25, 0);", `db.show("""
        SELECT dzial, COUNT(*) AS produktow, SUM(cena * sztuk) AS wartosc, MIN(cena) AS od_ceny,
               COUNT(*) FILTER (WHERE sztuk BETWEEN 1 AND 3) AS konczy_sie,
               COUNT(*) FILTER (WHERE sztuk = 0) AS brak
        FROM produkty GROUP BY dzial ORDER BY dzial"""); // buty 2 460 30 1 0, dodatki 2 45 25 1 1`) },
    25: { prompt: 'Zmierz grupowanie 300 000 wierszy w bazie i w Javie, razem z pobraniem danych.', hint: 'Baza wysyła kilka wierszy zamiast wszystkich. Wyłącz pamięć wyników H2.', solution: P("CREATE TABLE sprzedaz AS SELECT x AS id, MOD(x, 100) AS sklep, MOD(x, 77) AS kwota FROM SYSTEM_RANGE(1, 300000);\nSET OPTIMIZE_REUSE_RESULTS 0;", `for (int round = 0; round < 2; round++) { // pierwszy obieg rozgrzewa
    long start = System.nanoTime();
    Map<Integer, Long> sql = new TreeMap<>();
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT sklep, SUM(kwota) FROM sprzedaz GROUP BY sklep")) {
        while (rows.next()) sql.put(rows.getInt(1), rows.getLong(2));
    }
    long middle = System.nanoTime();
    Map<Integer, Long> java = new TreeMap<>();
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT sklep, kwota FROM sprzedaz")) {
        while (rows.next()) java.merge(rows.getInt(1), rows.getLong(2), Long::sum);
    }
    long end = System.nanoTime();
    if (round == 1) System.out.println("baza " + (middle - start) / 1_000_000 + " ms, Java " + (end - middle) / 1_000_000 + " ms, zgodne: " + sql.equals(java));
}
// Tu baza działa w tym samym programie, więc Java może nawet wygrać. Przez sieć 300 000 wierszy kosztuje dużo więcej niż 100.`) },
    26: { prompt: 'Znajdź 20% klientów z największą sprzedażą i policz, jaką część obrotu dają.', hint: 'NTILE(5) OVER (ORDER BY suma DESC) dzieli na pięć równych części.', solution: P("CREATE TABLE sumy (klient INT, razem INT);\nINSERT INTO sumy VALUES (1, 800), (2, 50), (3, 40), (4, 60), (5, 50);", `db.show("""
        SELECT SUM(CASE WHEN czesc = 1 THEN razem ELSE 0 END) AS najlepsi, SUM(razem) AS wszyscy,
               ROUND(100.0 * SUM(CASE WHEN czesc = 1 THEN razem ELSE 0 END) / SUM(razem), 1) AS procent
        FROM (SELECT razem, NTILE(5) OVER (ORDER BY razem DESC) AS czesc FROM sumy) t"""); // 800 | 1000 | 80.0`) },
    27: { prompt: 'Zbuduj lejek zakupowy: ile osób obejrzało, dodało do koszyka i zapłaciło. Każdą osobę licz raz.', hint: 'COUNT(DISTINCT CASE WHEN typ = … THEN osoba END).', solution: P(`CREATE TABLE zdarzenia (osoba VARCHAR(20), typ VARCHAR(20));
INSERT INTO zdarzenia VALUES ('Ala', 'widok'), ('Ala', 'widok'), ('Ala', 'koszyk'), ('Ala', 'platnosc'), ('Olek', 'widok'), ('Olek', 'koszyk'), ('Ewa', 'widok'), ('Jan', 'widok');`, `db.show("""
        SELECT COUNT(DISTINCT CASE WHEN typ = 'widok' THEN osoba END) AS obejrzalo,
               COUNT(DISTINCT CASE WHEN typ = 'koszyk' THEN osoba END) AS koszyk,
               COUNT(DISTINCT CASE WHEN typ = 'platnosc' THEN osoba END) AS zaplacilo
        FROM zdarzenia"""); // 4 | 2 | 1
db.show("SELECT typ, COUNT(*) AS zdarzen FROM zdarzenia GROUP BY typ ORDER BY zdarzen DESC, typ"); // widok 5: zdarzenia, a nie osoby`) },
    28: { prompt: 'Porównaj stan kont z sumą operacji i wypisz konta, które się nie zgadzają. Uwzględnij konto bez operacji.', hint: 'LEFT JOIN do sum, COALESCE i warunek różnicy.', solution: P(`CREATE TABLE konta (id INT, stan INT); CREATE TABLE operacje (konto_id INT, kwota INT);
INSERT INTO konta VALUES (1, 70), (2, 100), (3, 0), (4, 15); INSERT INTO operacje VALUES (1, 100), (1, -30), (2, 90);`, `db.show("""
        SELECT k.id, k.stan, COALESCE(o.suma, 0) AS z_operacji
        FROM konta k LEFT JOIN (SELECT konto_id, SUM(kwota) AS suma FROM operacje GROUP BY konto_id) o ON o.konto_id = k.id
        WHERE k.stan <> COALESCE(o.suma, 0) ORDER BY k.id"""); // 2: 100 i 90, 4: 15 i 0`) },
    29: { prompt: 'Znajdź serie: ile dni z rzędu ktoś logował się do aplikacji.', hint: 'Data minus kolejny numer jest stała w jednej serii. Po niej grupuj.', solution: P(`CREATE TABLE logowania (osoba VARCHAR(20), dzien DATE);
INSERT INTO logowania VALUES ('Ala', '2026-05-01'), ('Ala', '2026-05-02'), ('Ala', '2026-05-03'), ('Ala', '2026-05-07'), ('Ala', '2026-05-08'), ('Olek', '2026-05-05');`, `db.show("""
        SELECT osoba, MIN(dzien) AS od, MAX(dzien) AS do_dnia, COUNT(*) AS dni
        FROM (SELECT osoba, dzien, DATEADD('DAY', -ROW_NUMBER() OVER (PARTITION BY osoba ORDER BY dzien), dzien) AS seria
              FROM (SELECT DISTINCT osoba, dzien FROM logowania) d) t
        GROUP BY osoba, seria ORDER BY osoba, od"""); // Ala 3 dni, Ala 2 dni, Olek 1 dzień`) },
    30: { prompt: 'Zrób panel sprzedaży dla wybranego okresu: obrót, liczba zamówień, średni koszyk, najlepszy klient i kontrola sumy z grup.', hint: 'Jeden okres jako dwa parametry. Suma miast musi być równa obrotowi.', solution: P(start, `System.out.println(report(db.connection, LocalDate.of(2026, 5, 1), LocalDate.of(2026, 7, 1)));
System.out.println(report(db.connection, LocalDate.of(2030, 1, 1), LocalDate.of(2030, 2, 1))); // zera i brak, bez wyjątku`, `record Report(int total, int orders, BigDecimal average, String best, Map<String, Integer> cities, boolean consistent) { }

static Report report(Connection connection, LocalDate from, LocalDate to) throws SQLException {
    String period = " FROM zamowienia WHERE dzien >= ? AND dzien < ? ";
    int total, orders;
    BigDecimal average;
    try (PreparedStatement query = prepare(connection, "SELECT COALESCE(SUM(kwota), 0), COUNT(kwota), COALESCE(ROUND(AVG(CAST(kwota AS DECIMAL(12,2))), 2), 0)" + period, from, to); ResultSet rows = query.executeQuery()) {
        rows.next();
        total = rows.getInt(1);
        orders = rows.getInt(2);
        average = rows.getBigDecimal(3);
    }
    String best = "brak";
    try (PreparedStatement query = prepare(connection, "SELECT klient" + period + "GROUP BY klient ORDER BY SUM(kwota) DESC NULLS LAST, klient LIMIT 1", from, to); ResultSet rows = query.executeQuery()) {
        if (rows.next()) best = rows.getString(1);
    }
    Map<String, Integer> cities = new TreeMap<>();
    try (PreparedStatement query = prepare(connection, "SELECT miasto, COALESCE(SUM(kwota), 0)" + period + "GROUP BY miasto", from, to); ResultSet rows = query.executeQuery()) {
        while (rows.next()) cities.put(rows.getString(1), rows.getInt(2));
    }
    int sum = cities.values().stream().mapToInt(Integer::intValue).sum();
    return new Report(total, orders, average, best, cities, sum == total);
}

static PreparedStatement prepare(Connection connection, String sql, LocalDate from, LocalDate to) throws SQLException {
    PreparedStatement query = connection.prepareStatement(sql);
    query.setObject(1, from);
    query.setObject(2, to);
    return query;
}

`) },
  },
  quiz: {
    1: Q('B', 'Co robi GROUP BY klient?', ['Sortuje klientów', 'Zbiera wiersze tego samego klienta w jeden', 'Usuwa klientów bez zamówień', 'Tworzy osobną tabelę dla każdego klienta'], 'Wynik ma tyle wierszy, ilu jest różnych klientów.'),
    2: Q('A', 'Co liczy COUNT(*)?', ['Wiersze w grupie', 'Kolumny', 'Różne wartości', 'Sumę wszystkich liczb w grupie'], 'Liczy każdy wiersz, także z pustymi polami. COUNT(kwota) pominąłby puste kwoty.'),
    3: Q('D', 'Co liczy SUM(kwota)?', ['Liczbę kwot', 'Największą kwotę', 'Średnią', 'Sumę niepustych kwot'], 'Gdy nie ma żadnej kwoty, wynikiem jest NULL, a nie 0.'),
    4: Q('B', 'Co liczy AVG(kwota)?', ['Medianę', 'Średnią z niepustych kwot', 'Sumę', 'Średnią, w której brak znaczy zero'], 'Średnia z 10 i NULL to 10. Jeśli brak ma znaczyć zero, użyj COALESCE.'),
    5: Q('C', 'Co zwracają MIN i MAX dla dat?', ['Błąd, działają na liczbach', 'Liczbę dni', 'Najwcześniejszą i najpóźniejszą', 'Pierwszą i ostatnią dodaną do tabeli'], 'MAX(dzien) to ostatni zakup klienta. Dla tekstów działa kolejność alfabetyczna.'),
    6: Q('D', 'SELECT klient, nr … GROUP BY klient. Co z kolumną nr?', ['Pokaże pierwszy numer', 'Pokaże wszystkie', 'Pokaże największy', 'Błąd, klient ma wiele numerów'], 'Użyj MAX(nr), COUNT(nr) albo dodaj nr do GROUP BY.'),
    7: Q('C', 'Czym WHERE różni się od HAVING?', ['Niczym', 'WHERE działa tylko na tekstach', 'WHERE filtruje wiersze, a HAVING grupy', 'HAVING działa przed grupowaniem'], 'Pojedyncza kwota: WHERE. Suma kwot: HAVING.'),
    8: Q('D', 'Czemu WHERE COUNT(*) > 1 nie działa?', ['Brakuje nawiasów', 'COUNT nie liczy w warunkach', 'Trzeba napisać COUNT(1)', 'WHERE działa, zanim powstaną grupy'], 'Nie ma jeszcze czego liczyć. Taki warunek trafia do HAVING.'),
    9: Q('B', 'W jakiej kolejności działają te części?', ['HAVING, GROUP BY, WHERE', 'WHERE, GROUP BY, HAVING', 'GROUP BY, WHERE, HAVING', 'WHERE, HAVING, GROUP BY'], 'Wiersze odpadają przed grupowaniem, a grupy po nim.'),
    10: Q('C', 'Co liczy COUNT(DISTINCT klient)?', ['Zamówienia', 'Klientów z jednym zamówieniem', 'Różnych klientów', 'Wiersze, w których klient jest pusty'], 'Osoba z dziesięcioma zamówieniami liczy się raz. Puste są pomijane.'),
    11: S('C', 'Co zwróci zapytanie?', ['5', '2, 2, 1', '2, 1, 2', '3'], 'Trzy grupy alfabetycznie: Ala 2, Ewa 1, Olek 2. To trzy wiersze, a nie jeden.', 'SELECT COUNT(*) FROM zamowienia GROUP BY klient ORDER BY klient', [zam]),
    12: S('A', 'Co zwróci zapytanie?', ['5 4', '5 5', '4 4', '4 5'], 'Zamówienie Ewy nie ma kwoty, więc COUNT(kwota) je pomija.', 'SELECT COUNT(*), COUNT(kwota) FROM zamowienia', [zam]),
    13: S('A', 'Co zwróci zapytanie?', ['Ala 80, Olek 110', 'Olek 110', 'Ala 80, Ewa 0, Olek 110', 'Ala 80'], 'Suma Ewy to NULL, a warunek NULL > 50 nie jest prawdą.', 'SELECT klient, SUM(kwota) FROM zamowienia\nGROUP BY klient HAVING SUM(kwota) > 50 ORDER BY klient', [zam]),
    14: S('C', 'Co zwróci zapytanie?', ['Ala 80, Olek 110', 'Olek 110', 'Ala 80, Olek 90', 'Ala 50, Olek 90'], 'WHERE usunęło zamówienie Olka za 20, zanim powstała suma.', 'SELECT klient, SUM(kwota) FROM zamowienia\nWHERE kwota >= 30 GROUP BY klient ORDER BY klient', [zam]),
    15: S('D', 'Nikt nie ma takiego numeru. Co zwróci zapytanie?', ['0 0', 'Nic', 'NULL NULL', '0 NULL'], 'Bez GROUP BY zawsze jest jeden wiersz. Liczba to 0, ale suma niczego to NULL.', 'SELECT COUNT(*), SUM(kwota) FROM zamowienia WHERE nr > 100', [zam]),
    16: S('C', 'To samo z GROUP BY. Co zwróci zapytanie?', ['0', 'NULL', 'Nic', '1'], 'Nie ma wierszy, więc nie ma grup i wynik jest pusty.', 'SELECT COUNT(*) FROM zamowienia\nWHERE nr > 100 GROUP BY klient', [zam]),
    17: S('C', 'Co zwróci zapytanie?', ['10', '20', '15', 'NULL'], 'AVG dzieli 30 przez 2, bo pusty wiersz się nie liczy.', 'SELECT CAST(AVG(x) AS INT) FROM t', [tab('t', 'x INT', [[10], [20], [null]])]),
    18: S('A', 'Brak ma znaczyć zero. Co zwróci zapytanie?', ['10', '15', '20', '30'], 'Teraz 30 dzieli się przez 3 wiersze. Ta sama tabela, a inna średnia.', 'SELECT CAST(AVG(COALESCE(x, 0)) AS INT) FROM t', [tab('t', 'x INT', [[10], [20], [null]])]),
    19: S('D', 'Zamówienie za 100 zł ma trzy pozycje. Co zwróci zapytanie?', ['100', '3', 'NULL', '300'], 'JOIN powtórzył zamówienie trzy razy, więc kwota też policzyła się trzy razy.', 'SELECT SUM(z.kwota) FROM zamowienia z\nJOIN pozycje p ON p.nr = z.nr', [tab('zamowienia', 'nr INT, kwota INT', [[1, 100]]), tab('pozycje', 'nr INT, produkt VARCHAR(20)', [[1, 'szal'], [1, 'beret'], [1, 'pasek']])]),
    20: B('A', 'Co się stanie?', ['Błąd, COUNT nie może stać w WHERE', 'Pokaże Alę', 'Pusty wynik', 'Pokaże klientów z jednym zamówieniem'], 'Zamień na GROUP BY klient HAVING COUNT(*) > 1.', "CREATE TABLE zamowienia (klient VARCHAR(20));\nINSERT INTO zamowienia VALUES ('Ala'), ('Ala');\nSELECT klient FROM zamowienia WHERE COUNT(*) > 1 GROUP BY klient"),
    21: S('C', 'Olek nic nie kupił. Co pokaże COUNT(*), a co COUNT(z.nr)?', ['0 0', '1 1', '1 0', '0 1'], 'LEFT JOIN daje Olkowi jeden wiersz z pustym zamówieniem. Dlatego licz kolumnę z drugiej tabeli.', "SELECT COUNT(*), COUNT(z.nr) FROM klienci k\nLEFT JOIN zamowienia z ON z.klient = k.imie\nWHERE k.imie = 'Olek'", [tab('klienci', 'imie VARCHAR(20)', [['Ala'], ['Olek']]), tab('zamowienia', 'nr INT, klient VARCHAR(20)', [[1, 'Ala']])]),
    22: S('C', 'Dwa miasta są puste. Co zwróci zapytanie?', ['1, 1, 2', '1', '2, 1', '3'], 'Puste wartości tworzą razem jedną grupę, tu z dwoma wierszami.', 'SELECT COUNT(*) FROM t GROUP BY miasto ORDER BY COUNT(*) DESC', [tab('t', 'miasto VARCHAR(20)', [['Opole'], [null], [null]])]),
    23: S('B', 'Ile jest dużych zamówień, od 50 zł?', ['4', '2', '1', '140'], 'CASE daje 1 dla 50 i 90, a 0 dla pozostałych, także dla pustej kwoty.', 'SELECT SUM(CASE WHEN kwota >= 50 THEN 1 ELSE 0 END) FROM zamowienia', [zam]),
    24: S('B', 'Co zwróci zapytanie?', ['Olek 90', 'Ala, Olek', 'Ala, Ewa, Olek', 'Nic'], 'Powtórzyły się dwie osoby. Tak samo szuka się podwójnych kont.', 'SELECT klient FROM zamowienia\nGROUP BY klient HAVING COUNT(*) > 1 ORDER BY klient', [zam]),
    25: S('A', 'Grupowanie po dwóch kolumnach. Ile będzie grup?', ['3', '2', '4', '1'], 'Pary: Ala Opole, Ala Lodz, Olek Lodz. Dwa wiersze „Ala Opole” są w jednej grupie.', 'SELECT COUNT(*) FROM\n    (SELECT klient, miasto FROM t GROUP BY klient, miasto) g', [tab('t', 'klient VARCHAR(20), miasto VARCHAR(20)', [['Ala', 'Opole'], ['Ala', 'Opole'], ['Ala', 'Lodz'], ['Olek', 'Lodz']])]),
    26: Q('B', 'Warunek na dacie zamówienia: WHERE czy HAVING?', ['HAVING', 'WHERE, bo dotyczy jednego wiersza', 'Obojętnie', 'Oba naraz, dla pewności'], 'Mniej wierszy trafi do grupowania, więc jest też szybciej.'),
    27: Q('B', 'Klienci z sumą ponad 1000 zł w tym roku. Gdzie są warunki?', ['Oba w WHERE', 'Rok w WHERE, suma w HAVING', 'Suma w WHERE, rok w HAVING', 'Oba w HAVING, w jednym nawiasie'], 'Rok ma każdy wiersz, a sumę dopiero cała grupa.'),
    28: Q('B', 'Raport miesięczny przez MONTH(dzien). Co się stanie po roku działania sklepu?', ['Nic', 'Maj 2025 i maj 2026 zleją się w jeden', 'Miesiące się odwrócą', 'Zapytanie przestanie działać'], 'Grupuj po roku i miesiącu albo DATE_TRUNC.'),
    29: Q('B', 'W lutym nie było sprzedaży. Co pokaże raport z GROUP BY miesiąc?', ['Luty z zerem', 'Luty zniknie z listy', 'Błąd', 'Luty z wartością ze stycznia'], 'Grupa powstaje tylko z istniejących wierszy. Dołącz listę miesięcy przez LEFT JOIN.'),
    30: Q('D', 'Średnia ocena 5,0 z jednej opinii i 4,8 z dwustu. Jak uczciwie ustawić ranking?', ['Po średniej', 'Po nazwie', 'Losowo', 'Wymagać minimum opinii, np. HAVING COUNT(*) >= 10'], 'Mała grupa łatwo ma skrajny wynik. Próg odrzuca produkty z jedną przypadkową piątką.'),
    31: Q('D', 'Masz średnie z 5 sklepów. Jak dostać średnią ze wszystkich sprzedaży?', ['Średnia ze średnich', 'Największa średnia', 'Suma średnich', 'Suma kwot podzielona przez liczbę sprzedaży'], 'Sklep z dwiema sprzedażami nie może ważyć tyle co sklep z tysiącem.'),
    32: Q('D', 'Średnia płaca 30 000, a trzy z czterech osób mają do 8 000. Co lepiej opisze zespół?', ['Maksimum', 'Suma', 'Liczba osób', 'Mediana'], 'Jedna bardzo wysoka płaca ciągnie średnią w górę, a środkowej wartości prawie nie rusza.'),
    33: Q('A', 'Jak dostać medianę w PostgreSQL?', ['PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x)', 'MEDIAN(x)', 'AVG(DISTINCT x)', 'MAX(x) / 2'], 'H2 i Oracle mają też krótkie MEDIAN(x).'),
    34: Q('B', 'Chcesz kwotę zamówienia i obok sumę klienta, bez zwijania wierszy. Co wybierzesz?', ['GROUP BY', 'SUM(kwota) OVER (PARTITION BY klient)', 'HAVING', 'DISTINCT razem z SUM(kwota)'], 'Funkcja okna dopisuje wynik do każdego wiersza.'),
    35: Q('C', 'Procent udziału miasta w całej sprzedaży. Czego brakuje do SUM(kwota)?', ['Nic', 'COUNT(*)', 'Sumy wszystkich miast', 'Największej kwoty w mieście'], 'Np. SUM(SUM(kwota)) OVER () albo podzapytanie z całą sumą.'),
    36: Q('A', 'Procent: SUM(a) / SUM(b) * 100 na INT daje 0. Czemu?', ['Dzielenie całkowite', 'Brak danych', 'Za małe liczby', 'Brak klauzuli GROUP BY'], '3 / 8 na liczbach całkowitych to 0, a 0 * 100 nadal 0. Zacznij od 100.0 * SUM(a) / SUM(b).'),
    37: Q('D', 'Licznik przy dziale ma pokazać też „lato (0)”. Co jest złe w WHERE sztuk > 0 GROUP BY dzial?', ['Nic', 'Zła kolejność', 'Zbyt wolne', 'Dział bez towaru zniknie'], 'Przenieś warunek do środka: COUNT(*) FILTER (WHERE sztuk > 0).'),
    38: Q('C', 'COUNT(*) FILTER (WHERE …) nie działa w MySQL. Czym zastąpić?', ['HAVING', 'COUNT(DISTINCT)', 'SUM(CASE WHEN … THEN 1 ELSE 0 END)', 'WHERE z dodatkowym GROUP BY'], 'Jedynki dodają się tylko dla pasujących wierszy. Ten zapis działa w każdej bazie.'),
    39: Q('B', 'COUNT(CASE WHEN x > 10 THEN 1 ELSE 0 END). Co jest źle?', ['Nic', 'Policzy wszystkie wiersze', 'Policzy zero', 'Zgłosi błąd typu'], 'COUNT liczy niepuste, a zero też jest wartością. Usuń ELSE 0 albo użyj SUM.'),
    40: Q('C', 'COUNT(1) i COUNT(*). Czym się różnią?', ['COUNT(1) jest szybszy', 'COUNT(1) liczy jedynki', 'Niczym', 'COUNT(*) pomija puste wiersze'], 'Oba liczą wiersze. To stary mit z rozmów rekrutacyjnych.'),
    41: Q('B', 'COUNT(*) na wielkiej tabeli PostgreSQL trwa długo. Czemu?', ['Liczy kolumny', 'Musi sprawdzić, które wiersze są widoczne', 'Sortuje', 'Zapisuje wynik na dysku'], 'Gdy wystarczy przybliżenie, spójrz na pg_class.reltuples.'),
    42: Q('D', 'Jak pokazać produkty zamówienia w jednej linii w PostgreSQL?', ['SUM(nazwa)', 'CONCAT(*)', 'GROUP BY nazwa', "STRING_AGG(nazwa, ', ' ORDER BY nazwa)"], 'MySQL ma GROUP_CONCAT, a H2 i Oracle LISTAGG.'),
    43: Q('A', 'GROUP_CONCAT w MySQL uciął długą listę. Czemu?', ['Domyślny limit to 1024 bajty', 'Błąd w danych', 'Za dużo grup', 'Lista zawierała polskie litery'], 'Zwiększ group_concat_max_len. Tekst jest ucinany po cichu.'),
    44: Q('B', 'Czy GROUP BY sortuje wynik?', ['Tak', 'Nie ma takiej gwarancji', 'Tylko malejąco', 'Tak, o ile jest indeks'], 'Baza może grupować bez sortowania. Dodaj ORDER BY.'),
    45: Q('B', 'GROUP BY klient i SELECT DISTINCT klient bez funkcji. Różnica w wyniku?', ['Duża', 'Żadna, oba dadzą listę klientów', 'DISTINCT pominie puste', 'GROUP BY pokaże też liczbę wierszy'], 'Gdy nic nie liczysz, DISTINCT lepiej mówi, o co chodzi.'),
    46: Q('C', 'Grupujesz po imieniu, a są dwie Ale. Co się stanie?', ['Błąd', 'Dwa wiersze', 'Zakupy obu zsumują się razem', 'Pokaże się tylko jedna z nich'], 'Grupuj po id, a imię dodaj do GROUP BY dla wyświetlenia.'),
    47: Q('D', 'GROUP BY k.id i SELECT k.imie. Kiedy PostgreSQL na to pozwoli?', ['Nigdy', 'Zawsze', 'Gdy imię jest krótkie', 'Gdy k.id to klucz główny'], 'Z klucza wynika całe imię, więc nie ma wątpliwości. Przenośnie: dopisz imię do GROUP BY.'),
    48: Q('B', 'MySQL ze starymi ustawieniami pozwala wybrać kolumnę spoza GROUP BY. Co zwróci?', ['Błąd', 'Wartość z przypadkowego wiersza grupy', 'Największą wartość', 'Wszystkie wartości po przecinku'], 'Tryb ONLY_FULL_GROUP_BY, domyślny od 5.7, to blokuje.'),
    49: Q('A', '„Najdroższe zamówienie klienta razem z numerem”. Czemu MAX(kwota), MAX(nr) jest złe?', ['Kwota i numer mogą być z różnych zamówień', 'MAX działa raz', 'Numer to nie liczba', 'Zapytanie zwróci dwa wiersze'], 'Użyj ROW_NUMBER() OVER (PARTITION BY klient ORDER BY kwota DESC).'),
    50: Q('C', 'Suma sprzedaży wyszła dwa razy za duża po dołączeniu tabeli. Co sprawdzisz?', ['Wersję bazy', 'Typ kolumny', 'Czy do jednego zamówienia pasuje kilka wierszy', 'Czy tabela ma indeks na kwocie'], 'Porównaj COUNT(*) z COUNT(DISTINCT z.nr).'),
    51: Q('D', 'Czy SUM(DISTINCT kwota) naprawi sumę zawyżoną przez JOIN?', ['Tak', 'Tak, w PostgreSQL', 'Tak, z HAVING', 'Nie, zgubi dwa różne zamówienia o tej samej kwocie'], 'Dwa zamówienia po 100 zł policzą się raz. Zwiń drugą tabelę przed złączeniem.'),
    52: Q('C', 'Klient ma zamówienia i adresy. Dołączasz obie tabele naraz i liczysz. Co wyjdzie?', ['Dobrze', 'Zero', 'Liczby pomnożą się przez siebie', 'Same adresy bez zamówień'], '3 zamówienia i 2 adresy dają 6 wierszy. Policz każdą tabelę w osobnym podzapytaniu.'),
    53: Q('C', 'GROUP BY 1, 2. Co to znaczy?', ['Dwie grupy', 'Grupy po dwa wiersze', 'Grupuj po pierwszej i drugiej kolumnie wyniku', 'Pomiń pierwszy i drugi wiersz tabeli'], 'Skrót z PostgreSQL i MySQL. W kodzie lepiej pisać nazwy.'),
    54: Q('A', 'Grupowanie po LOWER(TRIM(email)). Po co?', ['Żeby „Ala@x.pl ” i „ala@x.pl” były razem', 'Dla szybkości', 'Żeby ukryć adres', 'Żeby posortować adresy alfabetycznie'], 'Dla bazy to dwa różne teksty. Lepiej oczyścić je przy zapisie.'),
    55: Q('B', 'Grupujesz po kolumnie TIMESTAMP, żeby mieć sprzedaż dzienną. Co wyjdzie?', ['Jeden wiersz na dzień', 'Prawie każdy wiersz osobno', 'Błąd', 'Jeden wiersz na godzinę'], 'Godzina i sekundy się różnią. Zamień na datę: CAST(utworzono AS DATE).'),
    56: Q('C', 'Sprzedaż o 00:30 czasu polskiego, baza w UTC. Do którego dnia trafi przy CAST na DATE?', ['Dobrego', 'Żadnego', 'Poprzedniego', 'Następnego, bo UTC jest później'], 'W UTC to jeszcze 22:30 lub 23:30. Przelicz strefę przed grupowaniem.'),
    57: Q('A', 'Zapytanie grupujące 100 mln wierszy na stronie głównej. Co zrobić?', ['Liczyć raz na jakiś czas i zapisywać wynik', 'Dodać HAVING', 'Usunąć ORDER BY', 'Uruchamiać je przy każdym wejściu'], 'Tabela podsumowań albo widok zmaterializowany.'),
    58: Q('D', 'Który indeks przyspieszy WHERE miasto = ? GROUP BY klient?', ['(klient)', '(kwota)', '(klient, kwota)', '(miasto, klient)'], 'Najpierw filtr, potem klienci już ułożeni obok siebie.'),
    59: Q('A', 'Grupujesz w Javie po pobraniu wszystkich zamówień. Główna wada?', ['Przesyłasz tysiące wierszy, żeby pokazać trzy', 'Java źle dodaje', 'Brak HAVING', 'Mapa nie może mieć więcej niż sto kluczy'], 'Jedno SUM w bazie zwraca gotowy wynik.'),
    60: Q('B', 'Odpowiednik GROUP BY w strumieniach Javy?', ['sorted()', 'Collectors.groupingBy()', 'distinct()', 'flatMap() i potem reduce()'], 'groupingBy(Order::client, summingInt(Order::amount)).'),
    61: Q('C', 'Spring Data: jak odebrać wynik „miasto, suma”?', ['Jako encję zamówienia', 'Nie da się', 'Jako rekord lub interfejs z dwoma polami', 'Jako jeden długi tekst z przecinkami'], 'Np. SELECT new Raport(z.miasto, SUM(z.kwota)) w JPQL.'),
    62: Q('A', 'JPQL: SUM(z.kwota) dla pola int zwraca…', ['Long', 'int', 'String', 'BigDecimal, nawet dla liczb całkowitych'], 'Suma wielu int może nie zmieścić się w int. Konstruktor rekordu musi przyjąć Long.'),
    63: Q('D', 'getInt("suma"), a SUM zwróciło NULL. Co dostaniesz?', ['Wyjątek', 'null', '-1', '0'], 'Tu zwykle o to chodzi, ale lepiej napisać COALESCE(SUM(kwota), 0) wprost.'),
    64: Q('C', 'Czy HAVING może działać bez GROUP BY?', ['Nie, błąd', 'Tak, na każdym wierszu osobno', 'Tak, wszystkie wiersze są jedną grupą', 'Tak, ale wtedy znaczy to samo co WHERE'], 'SELECT SUM(kwota) FROM t HAVING SUM(kwota) > 1000 odda jeden wiersz albo żaden.'),
    65: Q('A', 'HAVING klient = \'Ala\'. Czy zadziała?', ['Tak, ale lepiej dać to do WHERE', 'Nie', 'Tylko w MySQL', 'Tak i będzie szybsze niż WHERE'], 'Baza policzyłaby najpierw grupy wszystkich klientów, żeby je zaraz wyrzucić.'),
    66: Q('D', 'Co zrobi GROUP BY ROLLUP (region, miasto)?', ['Usunie regiony', 'Połączy nazwy', 'Posortuje', 'Doda sumy regionów i sumę całości'], 'W wierszach podsumowań miasto lub region jest NULL. Rozpoznasz je przez GROUPING().'),
    67: Q('A', 'Klient, który kupił wszystkie 5 kategorii. Który warunek?', ['HAVING COUNT(DISTINCT kategoria) = 5', 'HAVING COUNT(*) = 5', 'WHERE kategoria = 5', 'HAVING SUM(kategoria) = 5'], 'Bez DISTINCT wystarczyłoby kupić pięć razy to samo.'),
    68: Q('C', 'Czy można sortować po SUM(kwota), nie pokazując jej?', ['Nie', 'Tylko w Oracle', 'Tak', 'Tak, ale trzeba ją dodać do GROUP BY'], 'ORDER BY SUM(kwota) DESC działa jak każde inne wyrażenie.'),
    69: Q('B', 'Pięciu klientów z największą sumą. Które zakończenie?', ['LIMIT 5', 'GROUP BY klient ORDER BY SUM(kwota) DESC LIMIT 5', 'HAVING SUM(kwota) = 5', 'ORDER BY kwota DESC LIMIT 5'], 'Ostatni zapis pokaże pięć największych zamówień, a nie klientów.'),
    70: Q('A', 'Największa liczba zamówień jednego klienta. Czemu MAX(COUNT(*)) nie działa?', ['Nie można liczyć funkcji z funkcji w jednym kroku', 'MAX jest za wolne', 'Brak nawiasu', 'COUNT(*) zwraca tekst zamiast liczby'], 'Najpierw COUNT w podzapytaniu, potem MAX z jego wyniku. (Oracle na to pozwala.)'),
    71: Q('D', 'Lejek: osoby, które obejrzały produkt. Czemu COUNT(*) zdarzeń jest za duże?', ['Liczy kolumny', 'Liczy boty', 'Dolicza puste', 'Jedna osoba ogląda wiele razy'], 'COUNT(DISTINCT osoba) policzy każdą raz.'),
    72: Q('B', 'Miasto „Opole” i „opole” dają dwie grupy. Najlepsza naprawa?', ['HAVING', 'Tabela miast i klucz obcy', 'ORDER BY', 'LOWER() w każdym raporcie osobno'], 'Wybór z listy usuwa problem u źródła, a LOWER trzeba by pamiętać w każdym raporcie.'),
    73: Q('B', 'Suma wszystkich grup nie równa się sumie tabeli. Co mogło się stać?', ['Zła baza', 'WHERE lub HAVING odrzuciło część albo JOIN coś zgubił', 'Za dużo grup', 'Sumy grup zawsze są trochę mniejsze'], 'Taka kontrola jest tania i łapie większość błędów w raportach.'),
    74: Q('B', 'INNER JOIN klientów z zamówieniami i COUNT. Kogo brakuje?', ['Nikogo', 'Klientów bez zamówień', 'Klientów z jednym zamówieniem', 'Zamówień o największych kwotach'], 'Nie mają pary, więc JOIN ich odrzuca. LEFT JOIN zachowa ich z zerem.'),
    75: Q('C', 'LEFT JOIN zamowienia … WHERE z.dzien >= ? i COUNT(z.nr). Czemu zniknęli klienci bez zamówień?', ['COUNT ich usuwa', 'Brak ORDER BY', 'WHERE odrzuca ich pustą datę', 'LEFT JOIN działa tylko bez COUNT'], 'NULL >= data nie jest prawdą, więc LEFT JOIN zmienia się w zwykły JOIN. Przenieś warunek do ON.'),
    76: Q('A', 'Ile różnych par (klient, miasto)? Przenośnie:', ['COUNT(*) z podzapytania z DISTINCT klient, miasto', 'COUNT(klient, miasto)', 'COUNT(klient) * COUNT(miasto)', 'COUNT(DISTINCT klient) + COUNT(DISTINCT miasto)'], 'PostgreSQL przyjmie też COUNT(DISTINCT (klient, miasto)).'),
    77: Q('B', 'AVG(ocena) w Javie jako double: 4.666666. Gdzie zaokrąglić?', ['Nigdzie', 'Przy wyświetlaniu lub ROUND(AVG(ocena), 1)', 'W każdej opinii osobno', 'W tabeli, przed dodaniem opinii'], 'Zaokrąglanie pojedynczych ocen zmieniłoby średnią.'),
    78: Q('A', 'AVG na kolumnie INT z wartościami 1 i 2 w SQL Server?', ['1, bo wynik też jest INT', '1.5', '2', 'Błąd typu przy dzieleniu'], 'H2 i PostgreSQL dadzą 1,5. W SQL Server użyj AVG(1.0 * x).'),
    79: Q('B', 'Obrót dzienny ma pokazać też dni bez sprzedaży. Czego użyć w PostgreSQL?', ['HAVING', 'generate_series i LEFT JOIN', 'DISTINCT', 'GROUP BY ROLLUP (dzien)'], 'Najpierw kalendarz, potem dołączasz sprzedaż.'),
    80: Q('C', 'Bardzo dużo grup, np. po e-mailu dla 50 mln kont. Czego może zabraknąć?', ['Kolumn', 'Kluczy', 'Pamięci na tablicę grup', 'Liter w nazwie kolumny'], 'Baza przejdzie wtedy na dysk i zwolni. Pomaga filtr w WHERE lub indeks.'),
    81: Q('D', 'Podział cen na „do 50”, „51–100”, „ponad 100”. Po czym grupować?', ['Po cenie', 'Po nazwie', 'Po MAX(cena)', 'Po CASE, który zwraca nazwę przedziału'], 'Ten sam CASE musi być w SELECT i GROUP BY.'),
    82: Q('C', 'Przedziały „do 50” i „51–100”, a cena 50,50. Gdzie trafi?', ['Do pierwszego', 'Do obu', 'Do żadnego', 'Do ostatniego, bo ma grosze'], 'Pisz granice bez dziur: <= 50 i <= 100.'),
    83: Q('D', 'Serie kolejnych dni logowania. Na czym polega sztuczka?', ['LAG z LIMIT', 'COUNT(DISTINCT)', 'MAX minus MIN', 'Data minus numer kolejny jest stała w serii'], '3 maja − 3 = 2 maja − 2. Po tej wartości się grupuje.'),
    84: Q('A', 'Sprawdzasz stan konta: suma operacji a zapisany stan. Po co?', ['Wykryć błąd lub zgubioną operację', 'Przyspieszyć przelewy', 'Zmniejszyć tabelę', 'Zastąpić kopię zapasową'], 'Taki raport uruchamia się co noc i powinien być pusty.'),
    85: Q('C', 'SUM na DOUBLE dla kwot. Co grozi?', ['Nic', 'Błąd zapytania', 'Końcówki typu 0,30000000000000004', 'Suma będzie zawsze zaokrąglona w dół'], 'DOUBLE nie zapisze dokładnie nawet 0,1. Pieniądze trzymaj w DECIMAL.'),
    86: Q('D', 'SUM(ilosc) po INT przekracza 2 miliardy. Co zrobi PostgreSQL?', ['Błąd', 'Wartość ujemna', 'Zero', 'Zwróci BIGINT, więc wynik będzie dobry'], 'Suma ma większy typ niż kolumna. W Javie odczytaj ją przez getLong, nie getInt.'),
    87: Q('C', 'Klienci, którzy kupili w maju, ale nie w czerwcu. Jak jednym grupowaniem?', ["WHERE miesiac = 5 AND miesiac <> 6", 'COUNT(*) = 1', 'HAVING z dwiema sumami CASE: maj > 0 i czerwiec = 0', 'GROUP BY miesiac HAVING miesiac = 5'], 'Każda suma liczy zamówienia jednego miesiąca.'),
    88: Q('A', 'Zapytanie z GROUP BY pokazuje za mało klientów. Od czego zaczniesz?', ['Usunę HAVING, potem WHERE i sprawdzę, kiedy wrócą', 'Dodam DISTINCT', 'Zmienię bazę', 'Zwiększę LIMIT i dodam indeks'], 'Sprawdzasz po kolei, na którym etapie zniknęli.'),
    89: Q('D', 'Test raportu: jakie dane przygotujesz?', ['Jeden wiersz', 'Same duże kwoty', 'Kopię produkcji', 'Dwie grupy, pustą kwotę, klienta bez zamówień i remis'], 'Mało wierszy, które policzysz w głowie, ale każdy sprawdza coś innego.'),
    90: Q('A', 'Klient ma NULL w mieście. W której grupie się znajdzie?', ['W grupie z pustym miastem', 'W żadnej', 'W pierwszej', 'W osobnej dla każdego takiego klienta'], 'W raporcie pokaż ją jako „nieznane” przez COALESCE.'),
    91: Q('D', 'Rekrutacja: „WHERE czy HAVING?”', ['HAVING jest nowsze', 'To samo', 'WHERE jest po grupowaniu', 'WHERE przed grupowaniem, HAVING po'], 'Dodaj przykład: kwota zamówienia i suma klienta.'),
    92: Q('B', 'Rekrutacja: „znajdź powtórzone e-maile”.', ['SELECT DISTINCT email', 'GROUP BY email HAVING COUNT(*) > 1', 'WHERE email = email', 'ORDER BY email LIMIT 2'], 'Dopowiedz o LOWER i o regule UNIQUE, która temu zapobiegnie.'),
    93: Q('A', 'Rekrutacja: „COUNT(*), COUNT(x), COUNT(DISTINCT x)?”', ['Wiersze, niepuste x, różne x', 'To samo', 'Kolumny, wiersze, grupy', 'Różne x, wiersze, puste x'], 'Pokaż na przykładzie z jednym NULL i jedną powtórką.'),
    94: Q('B', 'Które zdanie jest fałszywe?', ['AVG pomija puste', 'SUM bez wierszy daje 0', 'HAVING działa po grupowaniu', 'Puste wartości tworzą jedną grupę'], 'SUM bez wierszy daje NULL, a zero zwraca tylko COUNT. Pomaga COALESCE(SUM(x), 0).'),
    95: Q('D', 'Który SELECT jest poprawny przy GROUP BY miasto?', ['miasto, klient', 'klient, COUNT(*)', 'miasto, kwota', 'miasto, COUNT(DISTINCT klient)'], 'Miasto jest z GROUP BY, a drugą kolumnę liczy funkcja.'),
    96: Q('A', '„Obrót w panelu jest dwa razy większy niż w księgowości”. Czego szukasz?', ['Złączenia, które powiela zamówienia', 'Złej strefy czasowej', 'Braku indeksu', 'Zbyt krótkiej kolumny z nazwą'], 'Policz COUNT(*) i COUNT(DISTINCT nr) w tym samym zapytaniu.'),
    97: Q('D', '„Średnia ocen spadła, choć nikt nie dał złej”. Co mogło się zmienić?', ['Sortowanie', 'Kolor gwiazdek', 'Nazwa kolumny', 'Puste oceny zaczęto liczyć jako zero'], 'Sprawdź, czy ktoś dodał COALESCE(ocena, 0) lub DEFAULT 0.'),
    98: Q('D', 'Ułóż pytania przy budowaniu raportu.', ['Sortowanie, funkcje, wiersz', 'HAVING, WHERE, SELECT', 'Funkcje, limit, tabela, warunek', 'Co jest wierszem, które dane, co liczę, które grupy'], 'To kolejno: GROUP BY, WHERE, funkcje, HAVING.'),
    99: Q('A', 'Co wybierzesz do „ile zamówień ma każdy klient, także zero”?', ['LEFT JOIN i COUNT(z.nr)', 'JOIN i COUNT(*)', 'LEFT JOIN i COUNT(*)', 'GROUP BY na samej tabeli zamówień'], 'Klient bez zamówień ma po LEFT JOIN jeden pusty wiersz, więc COUNT(*) pokazałby 1.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Grupowanie najlepiej robić w Javie', 'HAVING zastępuje WHERE', 'Suma zawsze wychodzi dobra', 'Ustal, czym jest jeden wiersz wyniku, i sprawdź sumę'], 'Te dwa kroki wyłapują większość błędnych raportów.'),
  },
  grafiki: [
    { plik: 'q-grupy', pytania: [1, 11, 13], svg: ['tabele', { title: 'GROUP BY klient: z pięciu wierszy robią się trzy',
      alt: 'Zamówienia Ali 50 i 30, Olka 20 i 90 oraz Ewy bez kwoty zwijają się w trzy wiersze: Ala 2 zamówienia, 80; Ewa 1, NULL; Olek 2, 110.',
      tables: [{ name: 'zamowienia', cols: ['klient', 'kwota'], rows: [['Ala', 50], ['Ala', 30], ['Ewa', 'NULL'], ['Olek', 20], ['Olek', 90]], mark: { 0: 'net', 1: 'net', 2: 'host', 3: 'ok', 4: 'ok' } }, { name: 'wynik', cols: ['klient', 'COUNT(*)', 'SUM(kwota)'], rows: [['Ala', 2, 80], ['Ewa', 1, 'NULL'], ['Olek', 2, 110]], mark: { 0: 'net', 1: 'host', 2: 'ok' }, tone: 'vio' }], arrow: 'zwiń', note: 'Suma Ewy jest nieznana, więc nie przejdzie przez HAVING SUM(kwota) > 50.' }] },
    { plik: 'q-mnozenie', pytania: [19, 50, 51, 96], svg: ['tabele', { title: 'Jedno zamówienie za 100 zł, trzy pozycje',
      alt: 'Po złączeniu z trzema pozycjami kwota 100 pojawia się w trzech wierszach. SUM daje 300 zamiast 100.',
      tables: [{ name: 'zamowienia', cols: ['nr', 'kwota'], rows: [[1, 100]] }, { name: 'po JOIN pozycje', cols: ['nr', 'kwota', 'produkt'], rows: [[1, 100, 'szal'], [1, 100, 'beret'], [1, 100, 'pasek']], cell: { '1,1': 'no', '2,1': 'no' }, tone: 'no' }], arrow: 'powiela', note: 'SUM(kwota) = 300. Najpierw zwiń pozycje do jednego wiersza na zamówienie.' }] },
    { plik: 'q-zero', pytania: [21, 74, 99], svg: ['tabele', { title: 'Olek nic nie kupił. Co pokaże LEFT JOIN?',
      alt: 'Ala ma dwa zamówienia. Olek ma jeden wiersz z pustym numerem zamówienia. COUNT gwiazdka daje Olkowi 1, a COUNT z.nr daje 0.',
      tables: [{ name: 'po LEFT JOIN', cols: ['imie', 'z.nr'], rows: [['Ala', 1], ['Ala', 2], ['Olek', 'NULL']], mark: { 2: 'host' } }, { name: 'po GROUP BY', cols: ['imie', 'COUNT(*)', 'COUNT(z.nr)'], rows: [['Ala', 2, 2], ['Olek', 1, 0]], cell: { '1,1': 'no', '1,2': 'ok' }, tone: 'vio' }], arrow: 'policz', note: 'COUNT(*) liczy wiersz Olka. COUNT(z.nr) widzi, że zamówienia nie ma.' }] },
    { plik: 'q-srednia', pytania: [4, 17, 18, 97], svg: ['warstwy', { title: 'Średnia z 10, 20 i pustej wartości',
      alt: 'AVG(x) dzieli 30 przez 2 i daje 15. AVG(COALESCE(x, 0)) dzieli 30 przez 3 i daje 10.',
      rows: [{ name: 'AVG(x)', desc: '(10 + 20) / 2, pusta się nie liczy', tag: '15', tone: 'ok' }, { name: 'AVG(COALESCE(x, 0))', desc: '(10 + 20 + 0) / 3', tag: '10', tone: 'host' }], note: 'Zanim wybierzesz, ustal, co znaczy brak: „nie wiemy” czy „zero”.' }] },
    { plik: 'q-kolejnosc', pytania: [7, 8, 9, 27, 91], svg: ['warstwy', { title: 'Kto widzi co?',
      alt: 'WHERE widzi pojedynczy wiersz i nie zna sum. GROUP BY tworzy grupy. HAVING widzi grupę i jej sumę. ORDER BY sortuje gotowy wynik.',
      rows: [{ name: '1. WHERE', desc: 'jeden wiersz: kwota, data, miasto', tag: 'bez SUM', tone: 'net' }, { name: '2. GROUP BY', desc: 'zbiera wiersze w grupy', tag: 'powstaje SUM', tone: 'vio' }, { name: '3. HAVING', desc: 'cała grupa: SUM(kwota), COUNT(*)', tag: 'zna SUM', tone: 'ok' }, { name: '4. ORDER BY', desc: 'układa gotowe grupy', tag: 'zna SUM', tone: 'host' }], note: 'Pytanie o wiersz: WHERE. Pytanie o grupę: HAVING.' }] },
  ],
};
