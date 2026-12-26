// 08/16 Podzapytania: jedna wartosc, lista, tabela; skorelowane, EXISTS, WITH, ANY/ALL, NOT IN i NULL, zla nazwa kolumny, UPDATE, luki, wydajnosc
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const pr = tab('produkty', 'id INT, nazwa VARCHAR(20), dzial VARCHAR(20), cena INT', [[1, 'kapcie', 'buty', 30], [2, 'kalosze', 'buty', 80], [3, 'szal', 'dodatki', 45], [4, 'beret', 'dodatki', 25]]);
const kl = tab('klienci', 'id INT, imie VARCHAR(20)', [[1, 'Ala'], [2, 'Olek'], [3, 'Ewa']]);
const za = tab('zamowienia', 'nr INT, klient_id INT, kwota INT', [[10, 1, 50], [11, 1, 30], [12, 3, 20]]);
const zaN = tab('zamowienia', 'nr INT, klient_id INT, kwota INT', [[10, 1, 50], [11, 1, 30], [12, null, 20]]);
const sklep = `CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), dzial VARCHAR(20), cena INT);
INSERT INTO produkty VALUES (1, 'kapcie', 'buty', 30), (2, 'kalosze', 'buty', 80), (3, 'szal', 'dodatki', 45), (4, 'beret', 'dodatki', 25);`;
const osoby = `CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20));
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, kwota INT, dzien DATE);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');
INSERT INTO zamowienia VALUES (10, 1, 50, '2026-05-01'), (11, 1, 30, '2026-05-04'), (12, 3, 20, '2026-05-02');`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '„Pokaż produkty droższe od średniej”. Ale ile wynosi średnia? Trzeba ją najpierw policzyć. Podzapytanie robi oba kroki naraz i zawsze bierze świeże dane. Nauczysz się używać go jako jednej liczby, jako listy i jako tabeli oraz dzielić długie zapytania na nazwane kroki.' },
    { naglowek: 'Czym jest podzapytanie (subquery)', nowyNaglowek: 'Zapytanie w nawiasach', tekst: 'Podzapytanie to `SELECT` w nawiasach, umieszczony w innym poleceniu. Pytaj, co zwraca. Jedną wartość wolno porównać znakiem `=` lub `>`. Listę sprawdzasz przez `IN`. Całą tabelę stawiasz w `FROM`. Większość błędów bierze się z pomylenia tych trzech.' },
    { naglowek: 'Pytanie pomocnicze zadane w trakcie zadawania głównego pytania', nowyNaglowek: 'Zanim odpowiesz, dopytaj', tekst: 'Trener mówi: „do drużyny wchodzą osoby wyższe od średniej”. Najpierw mierzysz wszystkich i liczysz średnią, potem porównujesz każdego. Jedno pytanie pomocnicze wystarcza na całą grupę. Ale „wyższe od średniej swojej klasy” wymaga dopytania osobno dla każdej klasy.' },
    { naglowek: 'Trzy miejsca, w których może wystąpić podzapytanie', nowyNaglowek: 'Najpierw środek, potem reszta', tekst: 'Produkty droższe od średniej ceny:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'WHERE cena > (SELECT AVG(cena) FROM produkty)',
      alt: 'Produkty kosztują 30, 80, 45 i 25. Podzapytanie daje jedną liczbę 45. Droższe od 45 są tylko kalosze.',
      tables: [{ name: 'produkty', cols: ['nazwa', 'cena'], rows: [['kapcie', 30], ['kalosze', 80], ['szal', 45], ['beret', 25]], mark: { 1: 'ok' } }, { name: 'podzapytanie', cols: ['AVG(cena)'], rows: [[45]], tone: 'vio' }, { name: 'cena > 45', cols: ['nazwa', 'cena'], rows: [['kalosze', 80]], tone: 'ok' }], note: 'Szal kosztuje dokładnie 45, więc nie jest droższy od średniej.' }] } },
    { naglowek: 'Podzapytanie w WHERE — EXISTS i NOT EXISTS', nowyNaglowek: 'Praktyka: wartość, lista, istnienie', tekst: 'Trzy sposoby użycia w `WHERE`:', kod: `SELECT nazwa FROM produkty
WHERE cena > (SELECT AVG(cena) FROM produkty);         -- jedna wartość

SELECT nazwa FROM produkty
WHERE dzial IN (SELECT dzial FROM promocje);           -- lista

SELECT k.imie FROM klienci k
WHERE EXISTS (SELECT 1 FROM zamowienia z               -- czy jest choć jeden wiersz?
              WHERE z.klient_id = k.id AND z.kwota > 100);

SELECT k.imie FROM klienci k
WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id);` },
    { naglowek: 'Podzapytanie w FROM oraz podzapytanie skorelowane w SELECT', nowyNaglowek: 'Praktyka: tabela i kolumna', tekst: 'W `FROM` wynik działa jak tabela. W `SELECT` dopisuje jedną wartość do wiersza:', kod: `SELECT AVG(t.ile) AS srednio_zamowien
FROM (SELECT klient_id, COUNT(*) AS ile
      FROM zamowienia
      GROUP BY klient_id) t;                           -- nadaj nazwę

SELECT k.imie,
       (SELECT COUNT(*) FROM zamowienia z
        WHERE z.klient_id = k.id) AS zamowien          -- osobno dla każdego klienta
FROM klienci k;` },
    { naglowek: 'Kolejność wykonania zagnieżdżonego zapytania', nowyNaglowek: 'Zwykłe czy skorelowane?', tekst: 'Sprawdź, czy środek używa kolumny z zewnątrz:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Produkty droższe od średniej w swoim dziale',
      alt: 'Średnia butów to 55, dodatków 35. Kalosze 80 i szal 45 są droższe od średniej swojego działu.',
      tables: [{ name: 'produkty x', cols: ['nazwa', 'dzial', 'cena'], rows: [['kapcie', 'buty', 30], ['kalosze', 'buty', 80], ['szal', 'dodatki', 45], ['beret', 'dodatki', 25]], mark: { 1: 'ok', 2: 'ok' } }, { name: 'średnia dla x.dzial', cols: ['średnia', 'droższy?'], rows: [[55, 'nie'], [55, 'tak'], [35, 'tak'], [35, 'nie']], mark: { 1: 'ok', 2: 'ok' }, tone: 'vio' }], arrow: 'dopytaj', note: 'Środek zależy od wiersza na zewnątrz (y.dzial = x.dzial), więc jest skorelowany.' }] } },
    { naglowek: 'Puste wyniki, COALESCE i granice tego, co da się wyrazić podzapytaniem', nowyNaglowek: 'Praktyka: WITH, czyli kroki z nazwami', tekst: 'Zagnieżdżone nawiasy trudno czytać. `WITH` pozwala zapisać je po kolei:', kod: `WITH sumy AS (
    SELECT klient_id, SUM(kwota) AS razem
    FROM zamowienia
    GROUP BY klient_id
), srednia AS (
    SELECT AVG(razem) AS s FROM sumy                   -- używa poprzedniego kroku
)
SELECT k.imie, sumy.razem
FROM sumy
JOIN klienci k ON k.id = sumy.klient_id
CROSS JOIN srednia
WHERE sumy.razem > srednia.s
ORDER BY sumy.razem DESC;` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Produkty tańsze niż rok temu.\n- Klienci, którzy przestali kupować.\n- Brakujące numery faktur i dni bez wpisu.\n- Liczba komentarzy obok każdego artykułu.' },
    { naglowek: 'Pułapka: NOT IN z podzapytaniem, które może zwrócić NULL', nowyNaglowek: 'Pułapki', tekst: '- `NOT IN` i jeden `NULL` na liście: wynik jest pusty.\n- `=` i podzapytanie z dwoma wierszami: błąd, czasem dopiero po miesiącu, gdy przybędzie danych.\n- Podzapytanie bez wierszy daje `NULL`, więc `cena > NULL` odrzuca wszystko.\n- Zła nazwa kolumny w środku może zostać wzięta z zewnątrz i warunek jest zawsze prawdziwy.\n- `UPDATE … SET x = (podzapytanie)` wpisze `NULL` tam, gdzie nie ma pary.' },
    { naglowek: 'NOT IN milczy przy NULL w podzapytaniu', nowyNaglowek: 'Źle: cicha pomyłka', tekst: 'Oba zapytania działają bez błędu i oba kłamią:', kod: `SELECT imie FROM klienci
WHERE id NOT IN (SELECT klient_id FROM zamowienia);    -- jedno zamówienie bez klienta: pusty wynik

SELECT nazwa FROM produkty
WHERE dzial IN (SELECT dzial FROM promocje);           -- tabela promocje ma kolumnę nazwa_dzialu
-- dzial pochodzi więc z produktów: każdy produkt pasuje sam do siebie` },
    { naglowek: 'Poprawka: NOT EXISTS albo jawne odfiltrowanie NULL', nowyNaglowek: 'Dobrze: EXISTS i nazwy tabel', tekst: 'Krótka nazwa przed kolumną zamienia cichą pomyłkę w błąd:', kod: `SELECT k.imie FROM klienci k
WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id);

SELECT p.nazwa FROM produkty p
WHERE p.dzial IN (SELECT m.dzial FROM promocje m);     -- błąd: nie ma kolumny m.dzial

SELECT nazwa FROM produkty
WHERE cena = (SELECT MAX(cena) FROM produkty);         -- MAX zawsze da jedną wartość` },
    { naglowek: 'Kiedy podzapytanie, kiedy JOIN, kiedy inny mechanizm', nowyNaglowek: 'Podzapytanie czy JOIN?', tekst: '- Potrzebujesz kolumn z obu tabel: `JOIN`.\n- Pytasz „czy jest?” albo „czy brakuje?”: `EXISTS`, `NOT EXISTS`.\n- Porównujesz z jedną liczbą: podzapytanie z `AVG`, `MAX`, `COUNT`.\n- Liczysz coś z wyniku liczenia: podzapytanie w `FROM` lub `WITH`.\n- Porównujesz wiersz z jego grupą: funkcja okna, np. `AVG(cena) OVER (PARTITION BY dzial)`.' },
    { naglowek: 'Podsumowanie', tekst: 'Czytaj od środka i pytaj, co wraca: wartość, lista czy tabela. Potem sprawdź dwa złe dni: co się stanie, gdy środek nie zwróci nic albo zwróci `NULL`. Do pytań o istnienie używaj `EXISTS`, długie zapytania dziel przez `WITH`, a kolumny zawsze podpisuj nazwą tabeli.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Znajdź produkty droższe od średniej, najdroższy i te najbliższe średniej.', hint: 'Podzapytanie z AVG i MAX. Najbliższy: ORDER BY ABS(cena - średnia).', solution: P(sklep, `db.show("SELECT nazwa, cena FROM produkty WHERE cena > (SELECT AVG(cena) FROM produkty)"); // kalosze 80
db.show("SELECT nazwa FROM produkty WHERE cena = (SELECT MAX(cena) FROM produkty)");       // kalosze
db.show("SELECT nazwa, cena - (SELECT AVG(cena) FROM produkty) AS roznica FROM produkty ORDER BY ABS(cena - (SELECT AVG(cena) FROM produkty)), id"); // szal 0, kapcie -15, beret -20, kalosze 35`) },
    2: { prompt: 'Wypisz klientów z zamówieniem ponad 40 zł, bez zamówień i takich, którzy mają tylko zamówienia do 40 zł.', hint: 'EXISTS, NOT EXISTS i oba razem.', solution: P(osoby, `String big = "EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id AND z.kwota > 40)";
String any = "EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)";
db.show("SELECT k.imie FROM klienci k WHERE " + big);                       // Ala
db.show("SELECT k.imie FROM klienci k WHERE NOT " + any);                   // Olek
db.show("SELECT k.imie FROM klienci k WHERE " + any + " AND NOT " + big); // Ewa`) },
    3: { prompt: 'Dopisz do klientów liczbę zamówień, sumę i dzień ostatniego zakupu, osobnymi podzapytaniami. Potem jednym złączeniem.', hint: 'Trzy podzapytania skorelowane albo LEFT JOIN z GROUP BY.', solution: P(osoby, `db.show("""
        SELECT k.imie,
               (SELECT COUNT(*) FROM zamowienia z WHERE z.klient_id = k.id) AS zamowien,
               COALESCE((SELECT SUM(z.kwota) FROM zamowienia z WHERE z.klient_id = k.id), 0) AS razem,
               (SELECT MAX(z.dzien) FROM zamowienia z WHERE z.klient_id = k.id) AS ostatnie
        FROM klienci k ORDER BY k.id"""); // Ala 2 80, Olek 0 0 null, Ewa 1 20
db.show("""
        SELECT k.imie, COUNT(z.nr) AS zamowien, COALESCE(SUM(z.kwota), 0) AS razem, MAX(z.dzien) AS ostatnie
        FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id
        GROUP BY k.id, k.imie ORDER BY k.id"""); // to samo, tabela czytana raz`) },
    4: { prompt: 'Policz średnią liczbę zamówień na klienta. Pokaż różnicę, gdy pominiesz osoby bez zamówień.', hint: 'Najpierw COUNT w grupach, potem AVG z tych liczb.', solution: P(osoby, `db.show("SELECT AVG(t.ile) AS kupujacy FROM (SELECT COUNT(*) AS ile FROM zamowienia GROUP BY klient_id) t"); // 1.5
db.show("SELECT AVG(t.ile) AS wszyscy FROM (SELECT k.id, COUNT(z.nr) AS ile FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id GROUP BY k.id) t"); // 1.0`) },
    5: { prompt: 'Znajdź produkty, których nikt nie kupił, trzema sposobami. Dodaj sprzedaż bez numeru produktu i sprawdź je ponownie.', hint: 'NOT IN przestanie działać przez jeden NULL.', solution: P(sklep + "\nCREATE TABLE sprzedaz (produkt_id INT); INSERT INTO sprzedaz VALUES (1), (2), (2);", `List<String> ways = List.of(
        "SELECT p.nazwa FROM produkty p WHERE p.id NOT IN (SELECT s.produkt_id FROM sprzedaz s) ORDER BY p.id",
        "SELECT p.nazwa FROM produkty p WHERE NOT EXISTS (SELECT 1 FROM sprzedaz s WHERE s.produkt_id = p.id) ORDER BY p.id",
        "SELECT p.nazwa FROM produkty p LEFT JOIN sprzedaz s ON s.produkt_id = p.id WHERE s.produkt_id IS NULL ORDER BY p.id");
for (String way : ways) db.show(way); // szal i beret, trzy razy
db.run("INSERT INTO sprzedaz VALUES (NULL)");
System.out.println("po dodaniu NULL:");
for (String way : ways) db.show(way); // pierwszy: nic, pozostałe bez zmian`) },
    6: { prompt: 'Znajdź produkty droższe od średniej w swoim dziale: podzapytaniem skorelowanym, przez WITH i funkcją okna.', hint: 'Każdy sposób ma dać kalosze i szal.', solution: P(sklep, `db.show("SELECT x.nazwa FROM produkty x WHERE x.cena > (SELECT AVG(y.cena) FROM produkty y WHERE y.dzial = x.dzial) ORDER BY x.id");
db.show("""
        WITH srednie AS (SELECT dzial, AVG(cena) AS s FROM produkty GROUP BY dzial)
        SELECT p.nazwa, p.cena, srednie.s AS srednia FROM produkty p JOIN srednie ON srednie.dzial = p.dzial WHERE p.cena > srednie.s ORDER BY p.id""");
db.show("SELECT nazwa FROM (SELECT produkty.*, AVG(cena) OVER (PARTITION BY dzial) AS s FROM produkty) t WHERE cena > s ORDER BY id");`) },
    7: { prompt: 'Wywołaj błąd „podzapytanie zwróciło więcej niż jeden wiersz”. Napraw go na dwa sposoby, zależnie od intencji.', hint: 'IN, gdy pasuje dowolny z listy. MAX lub MIN, gdy chodzi o jeden próg.', solution: P(sklep, `System.out.println("znak =: " + db.attempt("SELECT nazwa FROM produkty WHERE cena = (SELECT cena FROM produkty WHERE dzial = 'buty')")); // odrzucone, kod 90053
db.show("SELECT nazwa FROM produkty WHERE cena IN (SELECT cena FROM produkty WHERE dzial = 'buty') ORDER BY id");        // kapcie, kalosze
db.show("SELECT nazwa FROM produkty WHERE cena > (SELECT MIN(cena) FROM produkty WHERE dzial = 'buty') ORDER BY id");   // kalosze, szal
// Błąd pojawił się dopiero przy drugim produkcie w dziale. Z jednym wszystko działało.`) },
    8: { prompt: 'Pokaż cichą pomyłkę: zła nazwa kolumny w podzapytaniu, a wynik zawiera wszystkie produkty. Zamień ją w błąd.', hint: 'Kolumna, której nie ma w środku, jest szukana na zewnątrz.', solution: P(sklep + "\nCREATE TABLE promocje (nazwa_dzialu VARCHAR(20)); INSERT INTO promocje VALUES ('buty');", `db.show("SELECT COUNT(*) AS ile FROM produkty WHERE dzial IN (SELECT dzial FROM promocje)"); // 4: promocje nie mają kolumny dzial, więc wzięto ją z produktów
System.out.println("z nazwą tabeli: " + db.attempt("SELECT p.nazwa FROM produkty p WHERE p.dzial IN (SELECT m.dzial FROM promocje m)")); // odrzucone, kod 42S22
db.show("SELECT p.nazwa FROM produkty p WHERE p.dzial IN (SELECT m.nazwa_dzialu FROM promocje m) ORDER BY p.id"); // kapcie, kalosze`) },
    9: { prompt: 'Sprawdź zachowanie przy pustym podzapytaniu: porównanie, IN, NOT IN, EXISTS, ALL i COUNT.', hint: 'Zadaj pytanie o dział, którego nie ma.', solution: P(sklep, `String empty = "(SELECT cena FROM produkty WHERE dzial = 'nie ma')";
for (String condition : List.of("cena > " + empty, "cena IN " + empty, "cena NOT IN " + empty, "EXISTS " + empty, "cena > ALL " + empty)) {
    System.out.println(condition);
    db.show("SELECT COUNT(*) AS pasuje FROM produkty WHERE " + condition); // 0, 0, 4, 0, 4
}
db.show("SELECT (SELECT COUNT(*) FROM produkty WHERE dzial = 'nie ma') AS liczba, (SELECT MAX(cena) FROM produkty WHERE dzial = 'nie ma') AS najwyzsza"); // 0 | null`) },
    10: { prompt: 'Porównaj ANY i ALL z MIN i MAX: droższe od któregokolwiek i od wszystkich dodatków. Dodaj dodatek bez ceny.', hint: 'ALL z NULL nie potwierdzi niczego, a MAX pominie pustą cenę.', solution: P(sklep, `String prices = "(SELECT cena FROM produkty WHERE dzial = 'dodatki')";
db.show("SELECT nazwa FROM produkty WHERE cena > ANY " + prices + " ORDER BY id"); // kapcie, kalosze, szal
db.show("SELECT nazwa FROM produkty WHERE cena > ALL " + prices + " ORDER BY id"); // kalosze
db.run("INSERT INTO produkty VALUES (5, 'pasek', 'dodatki', NULL)");
db.show("SELECT COUNT(*) AS all_z_null FROM produkty WHERE cena > ALL " + prices); // 0
db.show("SELECT COUNT(*) AS max_z_null FROM produkty WHERE cena > (SELECT MAX(cena) FROM produkty WHERE dzial = 'dodatki')"); // 1`) },
    11: { prompt: 'Rozbij jedno długie zapytanie na nazwane kroki: klienci z sumą zakupów powyżej średniej sumy.', hint: 'WITH sumy, potem WITH srednia. Każdy krok uruchom osobno.', solution: P(osoby, `String sums = "sumy AS (SELECT klient_id, SUM(kwota) AS razem FROM zamowienia GROUP BY klient_id)";
db.show("WITH " + sums + " SELECT * FROM sumy ORDER BY klient_id"); // krok 1: 1 80, 3 20
db.show("WITH " + sums + ", srednia AS (SELECT AVG(razem) AS s FROM sumy) SELECT * FROM srednia"); // krok 2: 50
db.show("WITH " + sums + """
        , srednia AS (SELECT AVG(razem) AS s FROM sumy)
        SELECT k.imie, sumy.razem FROM sumy JOIN klienci k ON k.id = sumy.klient_id CROSS JOIN srednia WHERE sumy.razem > srednia.s"""); // Ala 80`) },
    12: { prompt: 'Znajdź najtańszy produkt w każdym dziale, z remisami. Użyj listy par i podzapytania skorelowanego.', hint: '(dzial, cena) IN (SELECT dzial, MIN(cena) …).', solution: P(sklep + "\nINSERT INTO produkty VALUES (5, 'klapki', 'buty', 30);", `db.show("SELECT dzial, nazwa, cena FROM produkty WHERE (dzial, cena) IN (SELECT dzial, MIN(cena) FROM produkty GROUP BY dzial) ORDER BY dzial, nazwa"); // kapcie, klapki, beret
db.show("SELECT x.dzial, x.nazwa, x.cena FROM produkty x WHERE x.cena = (SELECT MIN(y.cena) FROM produkty y WHERE y.dzial = x.dzial) ORDER BY x.dzial, x.nazwa");
db.show("SELECT nazwa FROM produkty WHERE cena IN (SELECT MIN(cena) FROM produkty GROUP BY dzial) ORDER BY nazwa"); // tu bez działu: przypadkiem też dobrze, ale 30 mogłoby kosztować coś z innego działu`) },
    13: { prompt: 'Zmień ceny na podstawie drugiej tabeli. Najpierw pokaż, jak UPDATE bez WHERE kasuje ceny produktów bez pary.', hint: 'Dodaj WHERE EXISTS z tym samym warunkiem.', solution: P(sklep + "\nCREATE TABLE cennik (id INT PRIMARY KEY, nowa INT); INSERT INTO cennik VALUES (1, 35), (3, 50);", `String update = "UPDATE produkty SET cena = (SELECT c.nowa FROM cennik c WHERE c.id = produkty.id)";
db.connection.setAutoCommit(false);
System.out.println("bez WHERE: " + db.change(update)); // 4
db.show("SELECT nazwa, cena FROM produkty ORDER BY id"); // kalosze i beret straciły cenę
db.connection.rollback();
System.out.println("z WHERE: " + db.change(update + " WHERE EXISTS (SELECT 1 FROM cennik c WHERE c.id = produkty.id)")); // 2
db.connection.commit();
db.show("SELECT nazwa, cena FROM produkty ORDER BY id"); // 35, 80, 50, 25`) },
    14: { prompt: 'Pokaż średnią ocenę produktu tak, by brak ocen wyglądał inaczej niż ocena zero.', hint: 'Sama średnia to NULL. Dodaj liczbę ocen i opis zamiast wpisywania 0.', solution: P(sklep + "\nCREATE TABLE oceny (produkt_id INT, ocena INT); INSERT INTO oceny VALUES (1, 5), (1, 4), (2, 3);", `db.show("""
        SELECT p.nazwa,
               (SELECT COUNT(*) FROM oceny o WHERE o.produkt_id = p.id) AS ocen,
               COALESCE((SELECT CAST(ROUND(AVG(o.ocena), 1) AS VARCHAR) FROM oceny o WHERE o.produkt_id = p.id), 'brak ocen') AS srednia
        FROM produkty p ORDER BY p.id"""); // kapcie 2 4.5, kalosze 1 3.0, szal 0 brak ocen, beret 0 brak ocen`) },
    15: { prompt: 'Znajdź klientów, którzy kupili coś z działu buty, choć zakupy są o dwie tabele dalej.', hint: 'EXISTS z JOIN w środku. Klient ma się pojawić raz.', solution: P(osoby + "\n" + sklep + "\nCREATE TABLE pozycje (nr INT, produkt_id INT); INSERT INTO pozycje VALUES (10, 1), (10, 2), (11, 2), (12, 3);", `db.show("""
        SELECT k.imie FROM klienci k
        WHERE EXISTS (SELECT 1 FROM zamowienia z JOIN pozycje x ON x.nr = z.nr JOIN produkty p ON p.id = x.produkt_id
                      WHERE z.klient_id = k.id AND p.dzial = 'buty')"""); // Ala
db.show("SELECT COUNT(*) AS wierszy_z_join FROM klienci k JOIN zamowienia z ON z.klient_id = k.id JOIN pozycje x ON x.nr = z.nr JOIN produkty p ON p.id = x.produkt_id WHERE p.dzial = 'buty'"); // 3: Ala trzy razy`) },
    16: { prompt: 'Wypisz działy, w których średnia cena jest wyższa od średniej wszystkich produktów.', hint: 'Podzapytanie może stać też w HAVING.', solution: P(sklep, `db.show("""
        SELECT dzial, AVG(cena) AS srednia FROM produkty
        GROUP BY dzial
        HAVING AVG(cena) > (SELECT AVG(cena) FROM produkty)"""); // buty 55.0, bo 55 > 45`) },
    17: { prompt: 'Znajdź brakujące numery faktur w ciągu 1–10 i zapisz je jako przedziały.', hint: 'Lista numerów i NOT EXISTS. Przedział: LEAD(nr) większy od nr + 1.', solution: P("CREATE TABLE faktury (nr INT PRIMARY KEY); INSERT INTO faktury VALUES (1), (2), (5), (6), (9), (10);", `db.show("SELECT n.x AS brakuje FROM SYSTEM_RANGE(1, 10) n WHERE NOT EXISTS (SELECT 1 FROM faktury f WHERE f.nr = n.x) ORDER BY n.x"); // 3, 4, 7, 8
db.show("""
        SELECT nr + 1 AS od, nastepny - 1 AS do_nr
        FROM (SELECT nr, LEAD(nr) OVER (ORDER BY nr) AS nastepny FROM faktury) t
        WHERE nastepny > nr + 1 ORDER BY nr"""); // 3–4, 7–8, także przy milionie numerów
// PostgreSQL: generate_series(1, 10) zamiast SYSTEM_RANGE`) },
    18: { prompt: 'Znajdź klientów, którzy kupowali w maju, a w czerwcu już nie.', hint: 'EXISTS dla maja i NOT EXISTS dla czerwca.', solution: P(osoby + "\nINSERT INTO zamowienia VALUES (13, 1, 40, '2026-06-03');", `db.show("""
        SELECT k.imie FROM klienci k
        WHERE EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id AND z.dzien >= '2026-05-01' AND z.dzien < '2026-06-01')
          AND NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id AND z.dzien >= '2026-06-01' AND z.dzien < '2026-07-01')"""); // Ewa`) },
    19: { prompt: 'Porównaj jedno zapytanie z podzapytaniem i dwa zapytania z Javy. Dodaj produkt między nimi i pokaż różnicę.', hint: 'Między dwoma zapytaniami dane mogą się zmienić.', solution: P(sklep, `double average;
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT AVG(cena) FROM produkty")) {
    rows.next();
    average = rows.getDouble(1); // 45
}
db.run("INSERT INTO produkty VALUES (5, 'płaszcz', 'ubrania', 400)"); // ktoś inny zapisał w tej chwili
db.show("SELECT nazwa FROM produkty WHERE cena > " + average + " ORDER BY id"); // kalosze i płaszcz, według starej średniej
db.show("SELECT nazwa FROM produkty WHERE cena > (SELECT AVG(cena) FROM produkty) ORDER BY id"); // tylko płaszcz, średnia to 116`) },
    20: { prompt: 'Zmierz podzapytanie skorelowane w SELECT, JOIN z GROUP BY i wersję z indeksem.', hint: 'Bez indeksu każdy klient oznacza czytanie całej tabeli zamówień.', solution: P("CREATE TABLE klienci (id INT PRIMARY KEY);\nINSERT INTO klienci SELECT x FROM SYSTEM_RANGE(1, 500);\nCREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 500) + 1 AS klient_id FROM SYSTEM_RANGE(1, 20000);\nSET OPTIMIZE_REUSE_RESULTS 0;", `String correlated = "SELECT k.id, (SELECT COUNT(*) FROM zamowienia z WHERE z.klient_id = k.id) AS ile FROM klienci k";
String joined = "SELECT k.id, COALESCE(t.ile, 0) AS ile FROM klienci k LEFT JOIN (SELECT klient_id, COUNT(*) AS ile FROM zamowienia GROUP BY klient_id) t ON t.klient_id = k.id";
System.out.println("skorelowane: " + time(db, correlated));
System.out.println("najpierw grupy: " + time(db, joined)); // H2 i tu przegląda grupy dla każdego klienta; PostgreSQL zrobiłby z nich mapę
db.run("CREATE INDEX ix_zam_klient ON zamowienia (klient_id)");
System.out.println("skorelowane z indeksem: " + time(db, correlated));`, `static String time(Db db, String sql) throws SQLException {
    long start = System.nanoTime(), total = 0;
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        while (rows.next()) total += rows.getLong("ile");
    }
    return (System.nanoTime() - start) / 1_000_000 + " ms, razem " + total; // 20000
}

`) },
    21: { prompt: 'Ustal miejsce produktu w rankingu cen bez funkcji okna. Sprawdź wynik przy remisie.', hint: 'Miejsce to liczba droższych produktów plus jeden.', solution: P(sklep + "\nINSERT INTO produkty VALUES (5, 'torba', 'dodatki', 80);", `db.show("SELECT x.nazwa, x.cena, (SELECT COUNT(*) FROM produkty y WHERE y.cena > x.cena) + 1 AS miejsce FROM produkty x ORDER BY miejsce, x.nazwa"); // 1 1 3 4 5
db.show("SELECT nazwa, cena, RANK() OVER (ORDER BY cena DESC) AS miejsce FROM produkty ORDER BY miejsce, nazwa"); // to samo, a tabela czytana raz`) },
    22: { prompt: 'Usuń powtórzone wiersze, zostawiając najstarszy z każdej grupy. Zacznij od podglądu.', hint: 'WHERE id NOT IN (SELECT MIN(id) … GROUP BY …). MIN(id) nie będzie NULL.', solution: P("CREATE TABLE osoby (id INT PRIMARY KEY, email VARCHAR(30)); INSERT INTO osoby VALUES (1, 'ala@x.pl'), (2, 'olek@x.pl'), (3, 'Ala@x.pl'), (4, 'ala@x.pl');", `String extra = " FROM osoby WHERE id NOT IN (SELECT MIN(id) FROM osoby GROUP BY LOWER(email))";
db.show("SELECT id, email" + extra + " ORDER BY id"); // 3 i 4
System.out.println("usunięte: " + db.change("DELETE" + extra)); // 2
db.show("SELECT id, email FROM osoby ORDER BY id"); // 1 i 2
// MySQL nie pozwala usuwać z tabeli czytanej w podzapytaniu: otocz je jeszcze jednym SELECT.`) },
    23: { prompt: 'Skopiuj do archiwum zamówienia klientów, którzy od roku nic nie kupili. Drugie uruchomienie nie może nic dodać.', hint: 'INSERT … SELECT … WHERE NOT EXISTS, dwa razy NOT EXISTS.', solution: P(osoby + "\nINSERT INTO zamowienia VALUES (1, 2, 70, '2024-01-10'); CREATE TABLE archiwum (nr INT PRIMARY KEY, klient_id INT, kwota INT, dzien DATE);", `String copy = """
        INSERT INTO archiwum
        SELECT z.nr, z.klient_id, z.kwota, z.dzien FROM zamowienia z
        WHERE NOT EXISTS (SELECT 1 FROM zamowienia n WHERE n.klient_id = z.klient_id AND n.dzien >= DATE '2025-06-01')
          AND NOT EXISTS (SELECT 1 FROM archiwum a WHERE a.nr = z.nr)""";
System.out.println("pierwszy raz: " + db.change(copy)); // 1
System.out.println("drugi raz: " + db.change(copy));    // 0
db.show("SELECT nr, klient_id FROM archiwum"); // 1 2`) },
    24: { prompt: 'Sprawdź zgodność: zapisana liczba komentarzy artykułu a prawdziwa. Napraw tylko te, które się różnią.', hint: 'Ta sama wartość w WHERE i SET.', solution: P("CREATE TABLE artykuly (id INT PRIMARY KEY, komentarzy INT); CREATE TABLE komentarze (id INT, artykul_id INT);\nINSERT INTO artykuly VALUES (1, 2), (2, 5), (3, 1); INSERT INTO komentarze VALUES (1, 1), (2, 1), (3, 2);", `String real = "(SELECT COUNT(*) FROM komentarze k WHERE k.artykul_id = artykuly.id)";
db.show("SELECT id, komentarzy AS zapisane, " + real + " AS prawdziwe FROM artykuly WHERE komentarzy <> " + real + " ORDER BY id"); // 2: 5 i 1, 3: 1 i 0
System.out.println("poprawione: " + db.change("UPDATE artykuly SET komentarzy = " + real + " WHERE komentarzy <> " + real)); // 2
db.show("SELECT id, komentarzy FROM artykuly ORDER BY id"); // 2, 1, 0`) },
    25: { prompt: 'Znajdź wolne dni i wolne pokoje w podanym terminie. Pokój jest zajęty, gdy pobyty na siebie nachodzą.', hint: 'Nachodzą: poczatek < koniec szukanego i koniec > początek szukanego. Potrzebne NOT EXISTS.', solution: P(`CREATE TABLE pokoje (nr INT PRIMARY KEY); INSERT INTO pokoje VALUES (1), (2), (3);
CREATE TABLE pobyty (pokoj INT, poczatek DATE, koniec DATE); INSERT INTO pobyty VALUES (1, '2026-07-01', '2026-07-05'), (2, '2026-07-05', '2026-07-08'), (2, '2026-07-01', '2026-07-02');`, `db.show("""
        SELECT p.nr FROM pokoje p WHERE NOT EXISTS (
            SELECT 1 FROM pobyty b WHERE b.pokoj = p.nr AND b.poczatek < DATE '2026-07-05' AND b.koniec > DATE '2026-07-03')
        ORDER BY p.nr"""); // od 3 do 5 lipca: 2 i 3
db.show("""
        SELECT DATEADD('DAY', n.x, DATE '2026-07-01') AS wolny_dzien FROM SYSTEM_RANGE(0, 7) n
        WHERE NOT EXISTS (SELECT 1 FROM pobyty b WHERE b.pokoj = 2 AND b.poczatek <= DATEADD('DAY', n.x, DATE '2026-07-01') AND b.koniec > DATEADD('DAY', n.x, DATE '2026-07-01'))
        ORDER BY wolny_dzien"""); // pokój 2: 2, 3, 4 i 8 lipca`) },
    26: { prompt: 'Znajdź osoby, które zaliczyły wszystkie obowiązkowe kursy: podwójnym NOT EXISTS i liczeniem.', hint: '„Nie ma obowiązkowego kursu, którego ta osoba nie zaliczyła”.', solution: P(`CREATE TABLE kursy (id INT, obowiazkowy BOOLEAN); CREATE TABLE zaliczenia (osoba VARCHAR(20), kurs_id INT); CREATE TABLE osoby (imie VARCHAR(20));
INSERT INTO kursy VALUES (1, TRUE), (2, TRUE), (3, FALSE); INSERT INTO osoby VALUES ('Ala'), ('Olek'), ('Ewa'); INSERT INTO zaliczenia VALUES ('Ala', 1), ('Ala', 2), ('Olek', 1), ('Olek', 3);`, `db.show("""
        SELECT o.imie FROM osoby o WHERE NOT EXISTS (
            SELECT 1 FROM kursy k WHERE k.obowiazkowy AND NOT EXISTS (
                SELECT 1 FROM zaliczenia z WHERE z.osoba = o.imie AND z.kurs_id = k.id))"""); // Ala
db.show("""
        SELECT z.osoba FROM zaliczenia z JOIN kursy k ON k.id = z.kurs_id AND k.obowiazkowy
        GROUP BY z.osoba HAVING COUNT(DISTINCT k.id) = (SELECT COUNT(*) FROM kursy WHERE obowiazkowy)"""); // Ala
// Gdy nie ma obowiązkowych kursów, pierwszy sposób zwróci wszystkich, a drugi nikogo.`) },
    27: { prompt: 'Zbuduj raport krokami WITH: sprzedaż miesięczna, zmiana względem poprzedniego miesiąca, tylko spadki.', hint: 'Krok 1: suma w miesiącu. Krok 2: LAG. Krok 3: filtr.', solution: P("CREATE TABLE sprzedaz (dzien DATE, kwota INT); INSERT INTO sprzedaz VALUES ('2026-01-10', 100), ('2026-02-05', 40), ('2026-02-20', 50), ('2026-03-03', 120), ('2026-04-01', 60);", `db.show("""
        WITH miesiace AS (
            SELECT DATE_TRUNC('MONTH', dzien) AS miesiac, SUM(kwota) AS razem FROM sprzedaz GROUP BY DATE_TRUNC('MONTH', dzien)
        ), zmiany AS (
            SELECT miesiac, razem, LAG(razem) OVER (ORDER BY miesiac) AS poprzednio FROM miesiace
        )
        SELECT miesiac, razem, razem - poprzednio AS zmiana FROM zmiany WHERE razem < poprzednio ORDER BY miesiac"""); // luty 90 -10, kwiecień 60 -60`) },
    28: { prompt: 'Policz dni robocze między datami, bez weekendów i świąt z tabeli, używając WITH RECURSIVE.', hint: 'Krok początkowy: pierwszy dzień. Następny: dzień plus jeden, dopóki nie koniec.', solution: P("CREATE TABLE swieta (dzien DATE PRIMARY KEY); INSERT INTO swieta VALUES ('2026-05-01');", `db.show("""
        WITH RECURSIVE dni(dzien) AS (
            SELECT DATE '2026-04-29'
            UNION ALL
            SELECT DATEADD('DAY', 1, dzien) FROM dni WHERE dzien < DATE '2026-05-05')
        SELECT COUNT(*) AS wszystkich,
               COUNT(*) FILTER (WHERE ISO_DAY_OF_WEEK(d.dzien) <= 5 AND NOT EXISTS (SELECT 1 FROM swieta s WHERE s.dzien = d.dzien)) AS roboczych
        FROM dni d"""); // 7 | 4: środa, czwartek, poniedziałek, wtorek
// Bez warunku końca rekurencja nie zatrzyma się sama.`) },
    29: { prompt: 'Zapisz warunek podzapytania bezpiecznie z Javy: klienci bez zakupów od podanej daty, z limitem.', hint: 'Znaki ? działają także w środku podzapytania. Liczy się ich kolejność w tekście.', solution: P(osoby, `System.out.println(inactive(db.connection, LocalDate.of(2026, 5, 3), 10)); // [Olek, Ewa]
System.out.println(inactive(db.connection, LocalDate.of(2026, 5, 3), 1));  // [Olek]
System.out.println(inactive(db.connection, LocalDate.of(2020, 1, 1), 10)); // [Olek]`, `static List<String> inactive(Connection connection, LocalDate since, int limit) throws SQLException {
    String sql = """
            SELECT k.imie FROM klienci k
            WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id AND z.dzien >= ?)
            ORDER BY k.id LIMIT ?""";
    List<String> names = new ArrayList<>();
    try (PreparedStatement query = connection.prepareStatement(sql)) {
        query.setObject(1, since);
        query.setInt(2, limit);
        try (ResultSet rows = query.executeQuery()) {
            while (rows.next()) names.add(rows.getString(1));
        }
    }
    return names;
}

`) },
    30: { prompt: 'Zbuduj segmenty klientów: „nowy”, „aktywny”, „uśpiony”, „bez zakupów”, z sumą i porównaniem do średniej. Podaj liczebność segmentów.', hint: 'WITH: dane klienta, potem segment, potem raport. Dzień raportu podaj wprost.', solution: P(osoby + "\nINSERT INTO klienci VALUES (4, 'Jan'); INSERT INTO zamowienia VALUES (1, 4, 90, '2025-01-05'), (2, 1, 10, '2025-12-01');", `String steps = """
        WITH dane AS (
            SELECT k.id, k.imie, MIN(z.dzien) AS pierwszy, MAX(z.dzien) AS ostatni, COALESCE(SUM(z.kwota), 0) AS razem
            FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id GROUP BY k.id, k.imie
        ), segmenty AS (
            SELECT dane.*, CASE WHEN ostatni IS NULL THEN 'bez zakupów'
                                WHEN pierwszy >= DATE '2026-05-01' THEN 'nowy'
                                WHEN ostatni >= DATE '2026-03-01' THEN 'aktywny'
                                ELSE 'uśpiony' END AS segment
            FROM dane
        )
        """;
db.show(steps + "SELECT imie, segment, razem, CASE WHEN razem > (SELECT AVG(razem) FROM segmenty) THEN 'powyżej' ELSE 'do średniej' END AS wynik FROM segmenty ORDER BY id"); // średnia 50: Ala aktywny 90 powyżej, Olek bez zakupów, Ewa nowy 20, Jan uśpiony 90 powyżej
db.show(steps + "SELECT segment, COUNT(*) AS osob FROM segmenty GROUP BY segment ORDER BY segment");`) },
  },
  quiz: {
    1: Q('B', 'Czym jest podzapytanie?', ['Zapytaniem z LIMIT', 'Zapytaniem w nawiasach w innym poleceniu', 'Drugim zapytaniem wysłanym z Javy', 'Zapytaniem do mniejszej tabeli'], 'Np. cena > (SELECT AVG(cena) FROM produkty). Oba kroki wykonuje baza.'),
    2: Q('B', 'Gdzie w SELECT najczęściej stoi podzapytanie?', ['Tylko w WHERE', 'W SELECT, FROM lub WHERE', 'Tylko po FROM', 'W ORDER BY albo w LIMIT'], 'Może stać też w HAVING, UPDATE, DELETE i INSERT.'),
    3: Q('A', 'Co sprawdza EXISTS (…)?', ['Czy podzapytanie zwróciło choć jeden wiersz', 'Czy tabela istnieje', 'Czy wszystkie wartości z podzapytania są niepuste', 'Czy wynik to dokładnie jeden wiersz'], 'Nieważne, co stoi po SELECT w środku. Dlatego często pisze się tam 1.'),
    4: Q('C', 'Czemu EXISTS bywa szybkie?', ['Czyta tylko indeksy', 'Pomija WHERE', 'Może przestać po pierwszym trafieniu', 'Zapamiętuje wynik na zawsze'], 'Dobre bazy często tak samo wykonają IN. Większą różnicę robi indeks na kolumnie łączącej.'),
    5: Q('C', 'Co robi NOT EXISTS?', ['Usuwa wiersze', 'Sprawdza brak tabeli', 'Zostawia wiersze, dla których środek jest pusty', 'Zostawia wiersze z NULL w kolumnie'], 'Np. klienci bez żadnego zamówienia. Wystarczy jeden wiersz w środku i klient odpada.'),
    6: Q('A', 'O czym pamiętać przy podzapytaniu w FROM?', ['Nadać mu nazwę', 'Dodać LIMIT', 'Użyć tylko jednej kolumny', 'Zakończyć je średnikiem'], 'MySQL i starszy PostgreSQL bez nazwy zgłoszą błąd. H2 i PostgreSQL 16 wybaczą.'),
    7: Q('A', 'Po co podzapytanie w FROM?', ['Żeby policzyć coś z już policzonych grup', 'Żeby szybciej czytać tabelę', 'Żeby zmienić dane', 'Żeby ukryć tabelę przed innymi'], 'Np. średnia liczba zamówień: najpierw COUNT na klienta, potem AVG z tych liczb.'),
    8: Q('D', 'Ile może zwrócić podzapytanie użyte jako kolumna w SELECT?', ['Dowolnie dużo', 'Jeden wiersz, ale dowolnie wiele kolumn', 'Dokładnie tyle, ile wierszy ma tabela', 'Najwyżej jeden wiersz i jedną kolumnę'], 'Brak wiersza daje NULL. Dwa wiersze to błąd.'),
    9: Q('B', 'Co to jest podzapytanie skorelowane?', ['Podzapytanie w podzapytaniu', 'Takie, które używa kolumny z zapytania na zewnątrz', 'Takie, które łączy dwie bazy', 'Takie, które zwraca posortowaną listę'], 'Nie da się go uruchomić samego, bo brakuje mu wartości z zewnątrz.'),
    10: Q('D', 'Produkt nie ma ocen. Co zwróci (SELECT AVG(ocena) …)?', ['0', 'Błąd', 'Pusty napis', 'NULL'], 'COUNT zwróciłby 0. Zamiana NULL na 0 udawałaby fatalną ocenę, więc lepszy jest opis „brak ocen”.'),
    11: S('D', 'Średnia cena to 45. Co zwróci zapytanie?', ['kalosze, szal', 'kapcie, kalosze', 'szal', 'kalosze'], 'Szal kosztuje dokładnie 45, a warunek to „więcej niż”.', 'SELECT nazwa FROM produkty\nWHERE cena > (SELECT AVG(cena) FROM produkty)', [pr]),
    12: S('B', 'Droższe od średniej w swoim dziale. Co zwróci zapytanie?', ['kalosze', 'kalosze, szal', 'kapcie, beret', 'kalosze, szal, kapcie'], 'Średnia butów to 55, a dodatków 35. Każdy wiersz porównuje się ze swoją.', 'SELECT x.nazwa FROM produkty x WHERE x.cena >\n    (SELECT AVG(y.cena) FROM produkty y WHERE y.dzial = x.dzial)\nORDER BY x.id', [pr]),
    13: S('C', 'Kto ma jakieś zamówienie?', ['Ala, Ala, Ewa', 'Olek', 'Ala, Ewa', 'Ala, Olek, Ewa'], 'Dwa zamówienia Ali nie powielają jej w wyniku.', 'SELECT imie FROM klienci k WHERE EXISTS\n    (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)\nORDER BY id', [kl, za]),
    14: S('A', 'Zamówienie 12 nie ma klienta. Co zwróci NOT IN?', ['Nic', 'Olek, Ewa', 'Olek', 'Ala'], 'Na liście jest NULL. „2 różne od NULL” to „nie wiadomo”, więc żaden wiersz nie przejdzie.', 'SELECT imie FROM klienci\nWHERE id NOT IN (SELECT klient_id FROM zamowienia)', [kl, zaN]),
    15: S('D', 'Te same dane, ale NOT EXISTS. Co zwróci zapytanie?', ['Nic', 'Ala', 'Olek', 'Olek, Ewa'], 'Dla Olka i Ewy środek nie znajduje żadnego wiersza. Pusty numer mu nie przeszkadza.', 'SELECT imie FROM klienci k WHERE NOT EXISTS\n    (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)\nORDER BY id', [kl, zaN]),
    16: S('B', 'Ile zamówień ma każdy klient?', ['Ala 2, Ewa 1', 'Ala 2, Olek 0, Ewa 1', 'Ala 2, Olek NULL, Ewa 1', '3'], 'Podzapytanie liczy się osobno dla każdego klienta. COUNT z niczego to 0.', 'SELECT imie, (SELECT COUNT(*) FROM zamowienia z\n              WHERE z.klient_id = k.id)\nFROM klienci k ORDER BY id', [kl, za]),
    17: S('C', 'A suma zamówień?', ['Ala 80, Olek 0, Ewa 20', 'Ala 80, Ewa 20', 'Ala 80, Olek NULL, Ewa 20', 'Ala 50, Olek NULL, Ewa 20'], 'SUM bez wierszy to NULL. Zero da COALESCE.', 'SELECT imie, (SELECT SUM(kwota) FROM zamowienia z\n              WHERE z.klient_id = k.id)\nFROM klienci k ORDER BY id', [kl, za]),
    18: B('A', 'Czemu to zapytanie się nie uda?', ['Środek zwraca dwie ceny, a = chce jednej', 'Brakuje nazwy tabeli', 'Nie wolno czytać tej samej tabeli', 'W podzapytaniu nie może być WHERE'], 'Użyj IN albo jednej wartości, np. MAX(cena).', "CREATE TABLE produkty (nazwa VARCHAR(20), dzial VARCHAR(20), cena INT);\nINSERT INTO produkty VALUES ('kapcie', 'buty', 30), ('kalosze', 'buty', 80);\nSELECT nazwa FROM produkty WHERE cena =\n    (SELECT cena FROM produkty WHERE dzial = 'buty')"),
    19: S('B', 'Nie ma działu „lato”. Co zwróci zapytanie?', ['Wszystkie produkty', 'Nic', '0', 'kalosze'], 'Pusty środek to NULL, a porównanie z NULL nigdy nie jest prawdą.', "SELECT nazwa FROM produkty WHERE cena >\n    (SELECT cena FROM produkty WHERE dzial = 'lato')", [pr]),
    20: S('B', 'Droższe od wszystkich dodatków. Co zwróci zapytanie?', ['kapcie, kalosze, szal', 'kalosze', 'szal', 'kalosze, szal'], 'Dodatki kosztują 45 i 25. Trzeba przebić obie ceny, czyli najwyższą.', "SELECT nazwa FROM produkty WHERE cena > ALL\n    (SELECT cena FROM produkty WHERE dzial = 'dodatki')", [pr]),
    21: S('D', 'Droższe od któregokolwiek dodatku. Co zwróci zapytanie?', ['kalosze', 'kalosze, szal', 'szal, beret', 'kapcie, kalosze, szal'], 'Wystarczy przebić najtańszy dodatek za 25.', "SELECT nazwa FROM produkty WHERE cena > ANY\n    (SELECT cena FROM produkty WHERE dzial = 'dodatki')\nORDER BY id", [pr]),
    22: S('D', 'Najtańszy produkt w każdym dziale. Co zwróci zapytanie?', ['beret', 'kapcie', 'kalosze, szal', 'kapcie, beret'], 'Porównuje się para (dział, cena), więc cena z butów nie trafi do dodatków.', 'SELECT nazwa FROM produkty WHERE (dzial, cena) IN\n    (SELECT dzial, MIN(cena) FROM produkty GROUP BY dzial)\nORDER BY id', [pr]),
    23: S('C', 'Tabela promocje nie ma kolumny dzial! Co zwróci zapytanie?', ['Nic', 'kapcie, kalosze', 'kapcie, kalosze, szal, beret', 'szal, beret'], 'Baza bierze dzial z produktów, więc każdy produkt pasuje sam do siebie. Pisz m.dzial, a dostaniesz błąd.', 'SELECT nazwa FROM produkty\nWHERE dzial IN (SELECT dzial FROM promocje)\nORDER BY id', [pr, tab('promocje', 'nazwa_dzialu VARCHAR(20)', [['buty']])]),
    24: S('A', 'Średnia liczba zamówień kupujących. Co zwróci zapytanie?', ['1.5', '1', '3', '2'], 'Ala ma 2, Ewa 1. Olka nie ma w zamówieniach, więc nie wchodzi do średniej.', 'SELECT CAST(AVG(t.ile) AS DECIMAL(3,1)) FROM\n    (SELECT COUNT(*) AS ile FROM zamowienia\n     GROUP BY klient_id) t', [za]),
    25: S('B', 'Co zwróci zapytanie z WITH?', ['Ala 80, Ewa 20', '1 80', '3 20', 'Nic'], 'Pierwszy krok daje sumy 80 i 20, a drugi zostawia te powyżej 50.', 'WITH sumy AS (\n    SELECT klient_id, SUM(kwota) AS razem\n    FROM zamowienia GROUP BY klient_id\n)\nSELECT klient_id, razem FROM sumy WHERE razem > 50', [za]),
    26: Q('C', 'Podzapytanie zwraca listę numerów. Którego znaku użyć?', ['=', '>', 'IN', 'LIKE'], 'Znak = działa przypadkiem, dopóki na liście jest jeden numer.'),
    27: Q('C', 'Zapytanie z = (SELECT …) działało rok i nagle daje błąd. Co się stało?', ['Baza się zestarzała', 'Zmieniła się nazwa', 'Środek po raz pierwszy zwrócił dwa wiersze', 'Podzapytania mają limit wykonań'], 'Np. pojawił się drugi klient o tym samym nazwisku. Szukaj po kluczu lub użyj IN.'),
    28: Q('D', 'Czy dodać LIMIT 1, żeby uciszyć błąd „więcej niż jeden wiersz”?', ['Zawsze', 'Tak, bez ORDER BY', 'Tak, to najszybsze', 'Tylko gdy wiadomo, który wiersz jest właściwy'], 'LIMIT 1 bez kolejności wybierze przypadkowy wiersz i ukryje problem.'),
    29: Q('B', 'Jak najłatwiej sprawdzić, czemu zapytanie z podzapytaniem daje zły wynik?', ['Dodać DISTINCT', 'Uruchomić sam środek', 'Zamienić kolejność tabel', 'Dodać jeszcze jedno podzapytanie'], 'Od razu zobaczysz, czy wraca wartość, lista, NULL czy nic. W skorelowanym wpisz przykładową wartość.'),
    30: Q('C', 'Co daje WITH?', ['Zapisuje w bazie tabelę dostępną dla innych', 'Przyspiesza każde zapytanie', 'Nazwane kroki, które czyta się od góry', 'Pozwala zmienić wynik po wykonaniu'], 'Krok istnieje tylko w tym jednym zapytaniu.'),
    31: Q('D', 'Czym WITH różni się od widoku?', ['Niczym', 'WITH jest zapisany w bazie', 'Widok działa raz', 'WITH znika po zapytaniu, widok zostaje'], 'Jeśli ten sam krok powtarza się w wielu zapytaniach, zrób widok.'),
    32: Q('B', 'Ten sam krok WITH używany dwa razy w PostgreSQL. Co się zwykle dzieje?', ['Błąd', 'Liczy się raz i wynik jest zapamiętany', 'Liczy się przy każdym wierszu', 'Drugie użycie zwraca pusty wynik'], 'Krok użyty raz baza potrafi wpleść w całość. Wymusisz wybór przez MATERIALIZED lub NOT MATERIALIZED.'),
    33: Q('A', 'Czego koniecznie potrzebuje WITH RECURSIVE?', ['Warunku, który kiedyś zatrzyma kolejne kroki', 'Klucza obcego', 'Indeksu na dacie', 'Dwóch osobnych tabel'], 'Zapytanie dokłada wiersze, dopóki następny krok coś zwraca.'),
    34: Q('D', 'Do czego przydaje się WITH RECURSIVE?', ['Do sortowania', 'Do transakcji', 'Do szybszego COUNT', 'Do drzew i ciągów, np. kolejnych dni'], 'Pierwsza część daje początek, druga dokłada następne wiersze na podstawie poprzednich.'),
    35: Q('A', 'Potrzebne są kolumny z klienta i zamówienia. JOIN czy EXISTS?', ['JOIN', 'EXISTS', 'Dwa podzapytania w WHERE', 'NOT EXISTS z odwróconym warunkiem'], 'EXISTS odpowiada tylko „tak” lub „nie”. Kolumn ze środka nie pokaże.'),
    36: Q('C', 'Lista klientów, którzy coś kupili, bez danych zakupów. Czemu EXISTS, a nie JOIN?', ['JOIN nie pozwala pokazać samego imienia klienta', 'EXISTS sortuje', 'JOIN powtórzy klienta tyle razy, ile ma zamówień', 'JOIN pominie klientów z jednym zamówieniem'], 'DISTINCT to naprawi, ale baza najpierw zrobi niepotrzebne powtórki.'),
    37: Q('B', 'Cztery podzapytania w SELECT czytają te same zamówienia. Co lepsze?', ['Piąte podzapytanie', 'Jeden LEFT JOIN do zgrupowanych zamówień', 'Cztery zapytania z Javy', 'DISTINCT w każdym z czterech'], 'Tabela przeczyta się raz zamiast cztery razy dla każdego wiersza.'),
    38: Q('D', 'Podzapytanie skorelowane na 100 000 wierszy trwa minuty. Od czego zacząć?', ['Od LIMIT', 'Od restartu', 'Od zmiany nazw', 'Od indeksu na kolumnie ze środka, np. klient_id'], 'Bez niego każdy wiersz z zewnątrz może oznaczać czytanie całej tabeli.'),
    39: Q('D', 'Strona pokazuje 20 klientów i liczbę zamówień każdego. Podzapytanie w SELECT?', ['Nigdy, zawsze jest za wolne', 'Dobre tylko wtedy, gdy nie ma indeksu', 'Tylko w nocy', 'Dobre, policzy się dla 20 wierszy'], 'Z indeksem to 20 krótkich odczytów. Grupowanie wszystkich zamówień byłoby cięższe.'),
    40: Q('A', 'Porównanie wiersza ze średnią jego działu. Co czyta tabelę tylko raz?', ['AVG(cena) OVER (PARTITION BY dzial)', 'Podzapytanie skorelowane', 'JOIN tabeli z nią samą', 'Dwa podzapytania w WHERE'], 'Funkcja okna dopisuje średnią do każdego wiersza. Filtr dodajesz krok wyżej.'),
    41: Q('C', 'Czemu nie można napisać WHERE cena > AVG(cena) OVER (…)?', ['Brakuje GROUP BY', 'AVG nie działa z OVER', 'Okna liczą się po WHERE', 'Trzeba by napisać HAVING zamiast OVER'], 'Policz okno w podzapytaniu lub WITH, a filtruj na zewnątrz.'),
    42: Q('D', 'NOT IN i lista z podzapytania. Kiedy jest bezpieczne?', ['Zawsze', 'Nigdy', 'Gdy lista jest krótka', 'Gdy kolumna na liście ma NOT NULL'], 'Np. klucz główny. W pozostałych przypadkach wybierz NOT EXISTS.'),
    43: Q('C', 'A zwykłe IN, gdy na liście jest NULL?', ['Zwraca wszystko', 'Zgłasza błąd', 'Znajduje normalnie to, co pasuje', 'Zawsze zwraca pusty wynik'], 'Do „tak” wystarczy jedno trafienie. Kłopot jest dopiero z „nie ma na liście”.'),
    44: Q('A', 'Jak zamienić cichą pomyłkę w nazwie kolumny na błąd?', ['Pisać nazwę tabeli przed każdą kolumną', 'Używać wielkich liter', 'Dodać DISTINCT', 'Nadawać kolumnom dłuższe nazwy'], 'm.dzial musi istnieć w promocjach. Samo dzial baza znajdzie też na zewnątrz.'),
    45: Q('A', 'DELETE FROM a WHERE id IN (SELECT id FROM b), a tabela b nie ma kolumny id. Skutek?', ['Zniknie cała tabela a', 'Błąd', 'Nic się nie stanie', 'Znikną wiersze z tabeli b'], 'id weźmie się z tabeli a. Zanim usuniesz, uruchom SELECT COUNT(*) z tym samym warunkiem.'),
    46: Q('C', 'UPDATE produkty SET cena = (SELECT … z cennika). Produkt nie ma wpisu w cenniku. Co dostanie?', ['Starą cenę', '0', 'NULL', 'Cenę poprzedniego wiersza'], 'Dodaj WHERE EXISTS z tym samym warunkiem.'),
    47: Q('B', 'Czy podzapytanie w UPDATE widzi ceny zmieniane w tym samym poleceniu?', ['Tak, już zmienione', 'Nie, widzi stan sprzed polecenia', 'Zależy od kolejności wierszy', 'Widzi tylko pierwszą zmianę'], 'Dlatego „podnieś o 10% tańsze od średniej” używa jednej, stałej średniej.'),
    48: Q('C', 'MySQL: DELETE z tabeli, którą czyta podzapytanie, daje błąd 1093. Obejście?', ['Usunąć WHERE', 'Dodać LIMIT', 'Otoczyć środek jeszcze jednym SELECT', 'Uruchomić polecenie dwa razy'], 'Dodatkowy poziom zmusza bazę do zapisania listy na boku.'),
    49: Q('A', 'Czemu jedno zapytanie z podzapytaniem jest pewniejsze niż dwa z Javy?', ['Oba kroki widzą te same dane', 'Java zaokrągla średnie do liczb całkowitych', 'Baza nie pozwala na dwa', 'Podzapytanie blokuje całą tabelę'], 'Między dwoma zapytaniami ktoś może dodać produkt i średnia się zmieni.'),
    50: Q('C', 'EXISTS (SELECT 1 …) czy EXISTS (SELECT * …)?', ['1 jest dwa razy szybsze', '* zwróci więcej wierszy', 'Bez różnicy', '1 sprawdza tylko pierwszy wiersz'], 'Baza patrzy tylko, czy wiersz istnieje. Liczba 1 mówi to jasno czytającemu.'),
    51: Q('A', 'EXISTS (SELECT COUNT(*) FROM zamowienia WHERE klient_id = 99). Klienta 99 nie ma. Co wyjdzie?', ['Prawda, bo COUNT zawsze zwraca wiersz', 'Fałsz', 'NULL', 'Błąd, bo COUNT to nie wiersz'], 'Wiersz z zerem to nadal wiersz. W EXISTS nie używaj COUNT.'),
    52: Q('D', 'if (count > 0) w Javie po SELECT COUNT(*). Czym zastąpić?', ['SELECT MAX(id)', 'SELECT * bez warunku', 'Dwoma COUNT', 'SELECT EXISTS (…)'], 'Do odpowiedzi „czy jest?” nie trzeba liczyć wszystkich wierszy.'),
    53: Q('D', 'Klienci, którzy kupili buty, ale nigdy dodatków. Jaki układ?', ["WHERE dzial = 'buty' AND dzial <> 'dodatki'", 'Dwa razy IN', 'JOIN i DISTINCT', 'EXISTS dla butów i NOT EXISTS dla dodatków'], 'Pierwszy zapis patrzy na jeden zakup, a pytanie dotyczy całej historii.'),
    54: Q('A', '„Osoba zaliczyła wszystkie obowiązkowe kursy”. Jak to powiedzieć przez NOT EXISTS?', ['Nie ma obowiązkowego kursu, którego nie zaliczyła', 'Nie ma zaliczonego kursu, który jest nieobowiązkowy', 'Nie ma osoby bez kursu', 'Nie ma kursu, który zaliczyli wszyscy'], 'Dwa NOT EXISTS, jeden w drugim. Prościej: porównać COUNT(DISTINCT kurs).'),
    55: Q('A', 'Wolne pokoje w terminie. Które podejście?', ['NOT EXISTS pobytu, który nachodzi na termin', 'EXISTS wolnego dnia przed początkiem pobytu gościa', 'JOIN i pusty termin', 'IN z listą wszystkich dat'], 'Jeden nachodzący pobyt wystarczy, by pokój odpadł.'),
    56: Q('B', 'Jak znaleźć luki w numerach faktur przy milionie wierszy?', ['Porównać każdą z każdą', 'LEAD(nr) i warunek następny > nr + 1', 'COUNT(*)', 'ORDER BY nr DESC LIMIT 1'], 'Jedno przejście po posortowanych numerach daje od razu przedziały.'),
    57: Q('C', 'Dni bez sprzedaży. Czego brakuje, gdy masz tylko tabelę sprzedaży?', ['Indeksu', 'Sumy', 'Listy wszystkich dni', 'Kolumny z godziną sprzedaży'], 'Brakującego dnia nie ma w danych. Potrzebny jest kalendarz lub generate_series.'),
    58: Q('C', 'Kopiujesz zamówienia do archiwum. Co chroni przed podwójnym skopiowaniem?', ['ORDER BY', 'LIMIT', 'NOT EXISTS w archiwum i klucz główny', 'Uruchamianie tylko w poniedziałki'], 'Warunek pomija skopiowane, a klucz łapie dwa równoległe uruchomienia.'),
    59: Q('B', 'Ile poziomów nawiasów to już za dużo?', ['Dwa są zabronione', 'Gdy trudno wskazać, co zwraca każdy z nich', 'Dokładnie pięć', 'Tyle, ile jest tabel w bazie'], 'Zamień je na kroki WITH i każdy sprawdź osobno.'),
    60: Q('B', 'Zapytanie z ośmioma krokami WITH. Jak je sprawdzać?', ['Tylko wynik końcowy', 'SELECT * FROM kolejny_krok po każdym', 'Przeczytać dwa razy', 'Usunąć połowę kroków i porównać czas wykonania'], 'Zatrzymujesz się na wybranym kroku i oglądasz jego dane.'),
    61: Q('D', 'JPQL w starszym Hibernate: podzapytanie w FROM nie działa. Co wybrać?', ['Pętlę zapytań', 'Usunąć średnią', 'Pobrać całą tabelę', 'Zapytanie natywne w SQL'], 'nativeQuery = true. Hibernate 6 zna już podzapytania w FROM w HQL.'),
    62: Q('B', 'Spring Data: existsByEmail(email). Co robi pod spodem?', ['Pobiera wszystkie osoby', 'Szuka najwyżej jednego wiersza', 'Liczy średnią', 'Sprawdza, czy tabela ma kolumnę email'], 'Lepsze niż findByEmail(…).isPresent(), gdy nie potrzebujesz całego obiektu.'),
    63: Q('C', 'Podzapytanie z parametrem ?. Od czego zależy numer w setInt?', ['Od nazwy tabeli', 'Od typu', 'Od kolejności znaków ? w całym tekście', 'Od tego, który nawias wykona się pierwszy'], 'Liczysz od lewej i od góry, bez względu na nawiasy.'),
    64: Q('A', 'IN z listą z Javy czy IN z podzapytaniem, gdy numery i tak są w bazie?', ['Podzapytanie, bo nie przesyłasz listy', 'Lista, bo baza nie musi jej szukać', 'Zawsze jedno i drugie', 'Lista sklejona z tekstu w jeden napis'], 'Tysiące numerów wędrowałyby tam i z powrotem.'),
    65: Q('D', 'Czy ORDER BY w podzapytaniu ustala kolejność końcowego wyniku?', ['Tak', 'Tylko malejąco', 'Tak, w MySQL', 'Nie, liczy się ORDER BY na zewnątrz'], 'W środku ma sens razem z LIMIT, np. „pięć najnowszych”.'),
    66: Q('A', 'Pięć najnowszych zamówień, ale pokazane od najstarszego. Jak?', ['Środek: DESC LIMIT 5, zewnątrz: ASC', 'ASC LIMIT 5', 'DESC LIMIT 5 i DISTINCT', 'Dwa razy ORDER BY w jednym SELECT'], 'Najpierw wybierasz pięć najnowszych, a dopiero potem układasz je do pokazania.'),
    67: Q('A', 'Ostatnie zamówienie klienta razem z kwotą. Podzapytanie z MAX(dzien). Co może się zdarzyć?', ['Dwa wiersze, gdy tego dnia były dwa zamówienia', 'Zawsze jeden wiersz, bo MAX zwraca jedną wartość', 'Błąd typu daty', 'Zamówienie innego klienta przy każdym remisie'], 'Pewniejsze: ROW_NUMBER z kolejnością dzien DESC, nr DESC.'),
    68: Q('D', 'WHERE dzien = (SELECT MAX(dzien) FROM zamowienia) bez warunku na klienta. Co zwróci dla każdego klienta?', ['Jego ostatnie zamówienie', 'Jego pierwsze', 'Wszystkie jego zamówienia', 'Tylko zamówienia z ostatniego dnia w całym sklepie'], 'Brakuje połączenia y.klient_id = x.klient_id w środku.'),
    69: Q('B', 'COALESCE wokół podzapytania czy w środku? Ma dać 0, gdy nie ma wierszy.', ['W środku: SELECT COALESCE(cena, 0)', 'Wokół: COALESCE((SELECT …), 0)', 'Obojętnie', 'W obu miejscach naraz, inaczej błąd'], 'Gdy nie ma wiersza, środek nie ma czego zamienić. Wyjątek to agregaty, np. SUM, bo zawsze dają wiersz.'),
    70: Q('C', 'cena > ALL (pusty wynik). Co wyjdzie?', ['Fałsz', 'NULL', 'Prawda dla każdego', 'Błąd braku danych'], '„Droższe od wszystkich z pustej listy” nie ma kontrprzykładu. Z MAX wyszłoby odwrotnie: nic.'),
    71: Q('C', '= ANY (SELECT …) to inaczej…', ['LIKE', 'EXISTS bez warunku', 'IN', 'BETWEEN z najmniejszą i największą'], 'A <> ALL to NOT IN, z tą samą pułapką NULL.'),
    72: Q('A', 'cena <> ANY (30, 80). Dla ilu cen to prawda?', ['Dla każdej niepustej', 'Dla żadnej', 'Tylko dla innych niż 30 i 80', 'Tylko dla 30 i 80'], 'Nawet 30 różni się od 80. „Inna niż wszystkie” to <> ALL.'),
    73: Q('D', 'PostgreSQL w Javie: WHERE id = ANY (?). Co można przekazać?', ['Tylko jeden numer', 'Nazwę tabeli', 'Całe podzapytanie jako tekst', 'Tablicę numerów'], 'connection.createArrayOf("int", ids). Jeden znak ? wystarczy na listę dowolnej długości.'),
    74: Q('B', 'Produkty tańsze niż ich poprzednia cena w historii. Czego użyć najprościej?', ['CROSS JOIN', 'LAG(cena) w podzapytaniu i filtru na zewnątrz', 'DISTINCT', 'MIN(cena) bez grupowania'], 'LAG podaje poprzednią cenę obok obecnej, a filtr okna musi stać krok wyżej.'),
    75: Q('D', 'Licznik komentarzy zapisany w artykule nie zgadza się z prawdziwym. Jak znaleźć takie wiersze?', ['ORDER BY komentarzy', 'JOIN bez warunku', 'COUNT(*) z artykułów', 'WHERE komentarzy <> (SELECT COUNT(*) …)'], 'Podzapytanie liczy prawdziwą wartość dla każdego artykułu.'),
    76: Q('D', 'Usuwasz powtórki: WHERE id NOT IN (SELECT MIN(id) … GROUP BY email). Czemu NOT IN jest tu bezpieczne?', ['Bo jest GROUP BY', 'Bo email jest unikalny', 'Nie jest', 'Bo klucz główny nigdy nie jest pusty'], 'Każda grupa ma co najmniej jedno id, więc na liście nie będzie NULL.'),
    77: Q('A', 'HAVING AVG(cena) > (SELECT AVG(cena) FROM produkty). Co znajdzie?', ['Działy droższe od średniej sklepu', 'Najdroższe produkty', 'Działy, w których jest tylko jeden produkt', 'Produkty droższe od średniej działu'], 'Po lewej jest średnia grupy, a po prawej jedna liczba dla całości.'),
    78: Q('C', 'EXPLAIN pokazuje „SubPlan … loops=50000”. Co to znaczy?', ['50 000 wierszy wyniku', '50 000 tabel', 'Podzapytanie wykonało się 50 000 razy', 'Baza poczekała 50 000 milisekund'], 'Dobry kandydat na JOIN ze zgrupowanymi danymi albo na indeks.'),
    79: Q('C', 'Czy baza musi wykonać zapytanie tak, jak je zapisano?', ['Tak, zawsze od najgłębszego nawiasu na zewnątrz', 'Tak, od góry', 'Nie, może je przerobić, byle wynik był ten sam', 'Nie, może pominąć część warunków'], 'IN i EXISTS często mają identyczny plan. Mierz, zanim przepiszesz.'),
    80: Q('D', 'Średnia ocena „0” przy nowym produkcie. Skąd się wzięła?', ['Ktoś dał zero', 'AVG tak działa', 'Błąd sortowania', 'Z COALESCE(AVG(ocena), 0)'], 'Użytkownik widzi najgorszy wynik zamiast „brak ocen”.'),
    81: Q('C', 'Podzapytanie, WITH czy tabela tymczasowa dla wyniku używanego w pięciu kolejnych poleceniach?', ['Podzapytanie', 'WITH', 'Tabela tymczasowa', 'DISTINCT'], 'WITH działa tylko w jednym poleceniu, więc krok liczyłby się pięć razy.'),
    82: Q('D', 'Lista pięciu najlepszych klientów i ich ostatnie zakupy. Od czego zacząć?', ['Od wszystkich zakupów', 'Od CROSS JOIN', 'Od DISTINCT', 'Od podzapytania, które wybierze pięciu'], 'Potem dołączasz zakupy tylko do nich, zamiast do wszystkich.'),
    83: Q('A', 'LIMIT 5 po złączeniu z zakupami zamiast w podzapytaniu. Co pójdzie źle?', ['Dostaniesz 5 wierszy, a nie 5 klientów', 'Nic, kolejność tych kroków nie ma znaczenia', 'Błąd składni', 'Klienci będą ułożeni od najgorszego'], 'Klient z pięcioma zakupami zająłby całą listę.'),
    84: Q('A', 'Test zapytania z NOT EXISTS: jaki wiersz jest najważniejszy?', ['Zamówienie z pustym klient_id', 'Zamówienie z dużą kwotą', 'Dwóch klientów o tym samym imieniu', 'Klient z bardzo długim nazwiskiem'], 'Gdy ktoś zamieni NOT EXISTS na NOT IN, test od razu to wykryje.'),
    85: Q('B', 'Zmieniasz podzapytanie na JOIN i liczba wierszy rośnie. Czemu?', ['JOIN jest zły', 'Do klienta pasuje kilka zamówień', 'Zmieniły się dane', 'JOIN dodaje puste wiersze'], 'EXISTS pyta raz, a JOIN pokazuje każdą parę.'),
    86: Q('B', 'Czy podzapytanie może stać w INSERT?', ['Nie', 'Tak: INSERT INTO a SELECT … FROM b', 'Tylko z jednym wierszem', 'Tak, ale tylko w tej samej tabeli'], 'Najszybszy sposób na skopiowanie wierszy, bo dane nie wychodzą z bazy.'),
    87: Q('D', 'SELECT MAX(cena) z cen poniżej MAX(cena). Co to znajdzie?', ['Najniższą cenę', 'Średnią', 'Zawsze NULL', 'Drugą najwyższą różną cenę'], 'WHERE cena < (SELECT MAX(cena) …) odrzuca pierwszą. Przy jednej cenie wynik to NULL.'),
    88: Q('B', '„Trzecia najwyższa pensja”. Co jest wygodniejsze niż trzy nawiasy?', ['ORDER BY pensja LIMIT 3', 'DENSE_RANK() i filtr = 3', 'MAX(3)', 'HAVING COUNT(*) = 3'], 'Działa dla dowolnego miejsca i nie gubi remisów.'),
    89: Q('A', 'Podzapytanie w CHECK, np. limit z innej tabeli. Czy zadziała w PostgreSQL?', ['Nie', 'Tak', 'Tylko z COUNT', 'Tak, gdy tabela ma klucz obcy'], 'Taką regułę sprawdza transakcja z blokadą albo wyzwalacz.'),
    90: Q('A', 'W czym podzapytanie skorelowane przypomina Javę?', ['W pętli w pętli', 'W rekurencji', 'W wyjątku', 'W dwóch wątkach działających naraz'], 'Dla każdego wiersza z zewnątrz szuka się w środku. Indeks działa jak mapa zamiast listy.'),
    91: Q('C', 'Rekrutacja: „podzapytanie skorelowane?”', ['Zwraca jedną wartość', 'Jest zawsze wolne', 'Używa kolumny z zapytania zewnętrznego', 'Stoi w klauzuli FROM'], 'Dodaj przykład: produkty droższe od średniej swojego działu.'),
    92: Q('D', 'Rekrutacja: „IN czy EXISTS?”', ['IN zawsze', 'EXISTS dla liczb', 'IN dla dużych tabel', 'Zwykle podobne, ale NOT IN psuje NULL'], 'Różnica w wyniku jest ważniejsza od różnicy w szybkości.'),
    93: Q('A', 'Rekrutacja: „druga najwyższa pensja”.', ['MAX mniejsze od MAX albo DENSE_RANK = 2', 'ORDER BY LIMIT 2', 'MIN(pensja) + 1', 'AVG(pensja) z dwóch osób'], 'Zapytaj, co z remisem na pierwszym miejscu, zanim zaczniesz pisać.'),
    94: Q('B', 'Które zdanie jest fałszywe?', ['WITH może mieć kilka kroków', 'EXISTS zwraca kolumny ze środka', 'Pusty środek po znaku > daje pusty wynik', 'Podzapytanie może stać w HAVING'], 'EXISTS mówi tylko „tak” lub „nie”. Kolumny da JOIN.'),
    95: Q('B', 'Który zapis nigdy nie zwróci dwóch wierszy?', ['SELECT cena FROM produkty', 'SELECT MAX(cena) FROM produkty', 'SELECT DISTINCT cena FROM produkty', "SELECT cena FROM produkty WHERE dzial = 'buty'"], 'Agregat bez GROUP BY to zawsze dokładnie jeden wiersz.'),
    96: Q('D', '„Raport klientów bez zamówień jest pusty, a wiem, że tacy są”. Co sprawdzisz?', ['Sortowanie', 'Uprawnienia', 'Liczbę kolumn', 'Czy jest NOT IN i pusty klient_id'], 'Policz SELECT COUNT(*) FROM zamowienia WHERE klient_id IS NULL.'),
    97: Q('B', '„Po aktualizacji cennika połowa produktów nie ma ceny”. Co zawiodło?', ['Typ kolumny', 'Brak WHERE EXISTS w UPDATE', 'Indeks', 'Za mała liczba połączeń'], 'Produkty bez wpisu w cenniku dostały NULL. NOT NULL na cenie zatrzymałoby całe polecenie.'),
    98: Q('C', 'Ułóż pracę nad podzapytaniem.', ['Całość, potem środek', 'Indeks, środek, wynik, a na końcu nazwy tabel i kolumn', 'Środek osobno, co zwraca, przypadek pusty, całość', 'Najpierw LIMIT, potem nazwy kolumn'], 'Błąd w środku łatwiej zobaczyć, zanim przykryje go reszta.'),
    99: Q('C', 'Co wybierzesz do „artykuły z liczbą komentarzy, strona po 20”?', ['20 zapytań z Javy', 'Pobranie wszystkich komentarzy', 'Podzapytanie z COUNT i indeks na artykul_id', 'CROSS JOIN artykułów z komentarzami'], 'Jedno zapytanie i 20 krótkich odczytów z indeksu.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Podzapytania są lepsze od JOIN', 'Wiedz, co zwraca środek, także gdy nie ma nic', 'Im więcej nawiasów, tym dokładniej', 'NOT IN i NOT EXISTS to zawsze dokładnie to samo'], 'Wartość, lista, tabela, NULL albo nic: od tego zależy, co wolno z tym zrobić.'),
  },
  grafiki: [
    { plik: 'q-ksztalt', pytania: [8, 18, 26, 95, 100], svg: ['warstwy', { title: 'Co zwraca środek i co wolno z tym zrobić',
      alt: 'Jedna wartość: porównanie, SELECT, SET. Lista: IN, ANY, ALL. Tabela: FROM i WITH. Pytanie czy jest: EXISTS.',
      rows: [{ name: 'jedna wartość', desc: 'SELECT MAX(cena) …', tag: '=  >  <', tone: 'net' }, { name: 'lista', desc: 'SELECT klient_id FROM zamowienia', tag: 'IN  ANY  ALL', tone: 'vio' }, { name: 'tabela', desc: 'SELECT dzial, AVG(cena) … GROUP BY dzial', tag: 'FROM  WITH', tone: 'host' }, { name: 'cokolwiek', desc: 'liczy się tylko, czy jest jakiś wiersz', tag: 'EXISTS', tone: 'ok' }], note: 'Lista po znaku = działa tylko do pojawienia się drugiego wiersza.' }] },
    { plik: 'q-notin', pytania: [14, 15, 42, 96], svg: ['tabele', { title: 'Czy Olek (id 2) jest na liście 1, 1, NULL?',
      alt: 'Dwa porównania z 1 dają prawdę, że są różne. Porównanie z NULL daje nie wiadomo. Cały warunek NOT IN nie jest prawdą.',
      tables: [{ name: '2 NOT IN (1, 1, NULL)', cols: ['porównanie', 'wynik'], rows: [['2 <> 1', 'prawda'], ['2 <> 1', 'prawda'], ['2 <> NULL', 'nie wiadomo'], ['razem (AND)', 'nie wiadomo']], cell: { '2,1': 'no', '3,1': 'no' } }, { name: 'NOT EXISTS', cols: ['pytanie', 'wynik'], rows: [['wiersz z klient_id = 2?', 'nie ma'], ['więc Olek', 'zostaje']], cell: { '1,1': 'ok' }, tone: 'ok' }], arrow: 'zamień na', note: 'WHERE przepuszcza tylko prawdę. „Nie wiadomo” odrzuca każdego klienta.' }] },
    { plik: 'q-nazwa', pytania: [23, 44, 45], svg: ['przeplyw', { title: 'Skąd baza bierze kolumnę „dzial” w środku?',
      alt: 'Baza szuka kolumny dzial w tabeli promocje, nie znajduje, sięga do produktów na zewnątrz i warunek jest zawsze prawdziwy.',
      steps: [{ code: 'promocje', lines: ['jest dzial?', 'nie ma'], tone: 'net' }, { code: 'produkty', lines: ['jest dzial?', 'tak, na zewnątrz'], tone: 'host' }, { code: 'dzial IN (dzial)', lines: ['buty = buty', 'zawsze prawda'], tone: 'no' }, { code: 'wynik', lines: ['wszystkie', 'produkty'], tone: 'no' }], note: 'Zapis m.dzial zatrzymałby bazę na pierwszym kroku i dał błąd.' }] },
    { plik: 'q-anyall', pytania: [20, 21, 71], svg: ['tabele', { title: 'Dodatki kosztują 25 i 45',
      alt: 'ALL wymaga ceny powyżej obu dodatków, ANY powyżej co najmniej jednego. Kapcie 30 spełniają tylko ANY, kalosze 80 oba, beret 25 żadnego.',
      tables: [{ name: 'porównanie z 25 i 45', cols: ['produkt', 'cena', '> ANY', '> ALL'], rows: [['kapcie', 30, 'tak', 'nie'], ['kalosze', 80, 'tak', 'tak'], ['szal', 45, 'tak', 'nie'], ['beret', 25, 'nie', 'nie']], cell: { '0,2': 'ok', '1,2': 'ok', '1,3': 'ok', '2,2': 'ok' } }], note: '> ANY to „więcej niż najmniejsza”, a > ALL to „więcej niż największa”.' }] },
    { plik: 'q-update', pytania: [46, 97], svg: ['tabele', { title: 'UPDATE z podzapytaniem, ale bez WHERE EXISTS',
      alt: 'Cennik ma nowe ceny dla produktów 1 i 3. Po aktualizacji produkty 2 i 4 mają NULL.',
      tables: [{ name: 'produkty', cols: ['id', 'cena'], rows: [[1, 30], [2, 80], [3, 45], [4, 25]] }, { name: 'cennik', cols: ['id', 'nowa'], rows: [[1, 35], [3, 50]], tone: 'vio' }, { name: 'po UPDATE', cols: ['id', 'cena'], rows: [[1, 35], [2, 'NULL'], [3, 50], [4, 'NULL']], cell: { '1,1': 'no', '3,1': 'no' }, tone: 'no' }], note: 'Brak wiersza w cenniku daje NULL i to on trafia do ceny.' }] },
  ],
};
