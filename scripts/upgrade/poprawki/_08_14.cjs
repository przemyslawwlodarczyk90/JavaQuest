// 08/14 JOIN: pary wierszy, INNER/LEFT/RIGHT/FULL/CROSS, warunek w ON a w WHERE, samozlaczenie, N+1, zakresy, kontrola danych
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const kl = tab('klienci', 'id INT, imie VARCHAR(20)', [[1, 'Ala'], [2, 'Olek'], [3, 'Ewa']]);
const za = tab('zamowienia', 'nr INT, klient_id INT, kwota INT', [[10, 1, 50], [11, 1, 30], [12, 3, 20], [13, null, 5]]);
const os = tab('osoby', 'id INT, imie VARCHAR(20), szef_id INT', [[1, 'Ola', null], [2, 'Jan', 1], [3, 'Iga', 1], [4, 'Leo', 2]]);
const start = `CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20));
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, kwota INT, dzien DATE);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');
INSERT INTO zamowienia VALUES (10, 1, 50, '2026-05-01'), (11, 1, 30, '2026-05-02'), (12, 3, 20, '2026-06-01'), (13, NULL, 5, '2026-06-02');`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zamówienie pamięta tylko numer klienta: 1. Na fakturze ma być „Ala”. Imię leży w innej tabeli. Nauczysz się łączyć wiersze z dwóch tabel w pary, nie gubić tych bez pary i zauważać, kiedy wynik nagle urósł do miliona wierszy.' },
    { naglowek: 'Czym jest JOIN', nowyNaglowek: 'JOIN tworzy pary wierszy', tekst: '`JOIN` zestawia wiersze dwóch tabel, a warunek po `ON` mówi, które do siebie pasują. Każda pasująca para daje jeden wiersz wyniku. Jeśli Ala ma dwa zamówienia, powstaną dwie pary i jej imię pojawi się dwa razy.' },
    { naglowek: 'JOIN jako łączenie dwóch list gości i prezentów', nowyNaglowek: 'Goście i prezenty', tekst: 'Masz listę gości i listę prezentów z numerem gościa. `JOIN`: kto co przyniósł. `LEFT JOIN`: wszyscy goście, a przy tych bez prezentu puste miejsce. Bez warunku każdy prezent zapisano by każdemu gościowi.' },
    { naglowek: 'INNER vs LEFT vs RIGHT JOIN', nowyNaglowek: 'Kto zostaje w wyniku?', tekst: 'Olek nie ma zamówień, a zamówienie 13 nie ma klienta:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Ala ma zamówienia 10 i 11, Ewa 12, a 13 jest bez klienta',
      alt: 'JOIN daje trzy pary. LEFT JOIN dodaje Olka bez zamówienia. RIGHT JOIN dodaje zamówienie 13 bez klienta. FULL JOIN dodaje oba.',
      tables: [{ name: 'które wiersze zostaną?', cols: ['para', 'JOIN', 'LEFT', 'RIGHT', 'FULL'], rows: [['Ala – 10', 'tak', 'tak', 'tak', 'tak'], ['Ala – 11', 'tak', 'tak', 'tak', 'tak'], ['Ewa – 12', 'tak', 'tak', 'tak', 'tak'], ['Olek – brak', '-', 'tak', '-', 'tak'], ['brak – 13', '-', '-', 'tak', 'tak']], cell: { '3,2': 'ok', '3,4': 'ok', '4,3': 'ok', '4,4': 'ok' } }], note: 'FROM klienci … JOIN zamowienia: klienci są z lewej, zamówienia z prawej.' }] } },
    { naglowek: 'INNER JOIN — tylko dopasowane pary', nowyNaglowek: 'Praktyka: JOIN', tekst: '`JOIN` i `INNER JOIN` to to samo. Krótkie nazwy `k` i `z` mówią, skąd jest kolumna:', kod: `SELECT z.nr, k.imie, z.kwota
FROM zamowienia z
JOIN klienci k ON k.id = z.klient_id;

SELECT z.nr, k.imie, p.nazwa, x.sztuk          -- cztery tabele, trzy złączenia
FROM zamowienia z
JOIN klienci k  ON k.id = z.klient_id
JOIN pozycje x  ON x.nr = z.nr
JOIN produkty p ON p.id = x.produkt_id
WHERE z.dzien >= '2026-05-01'
ORDER BY z.nr, p.nazwa;` },
    { naglowek: 'LEFT JOIN — wszystkie wiersze z lewej tabeli', nowyNaglowek: 'Praktyka: LEFT JOIN', tekst: 'Klient bez zamówień zostaje, a kolumny zamówienia mają `NULL`:', kod: `SELECT k.imie, z.nr
FROM klienci k
LEFT JOIN zamowienia z ON z.klient_id = k.id;

SELECT k.imie                                  -- tylko ci bez zamówień
FROM klienci k
LEFT JOIN zamowienia z ON z.klient_id = k.id
WHERE z.nr IS NULL;

SELECT k.imie, z.nr                            -- wszyscy klienci, a obok zamówienia od 40 zł
FROM klienci k
LEFT JOIN zamowienia z ON z.klient_id = k.id
                      AND z.kwota >= 40;       -- warunek w ON, nie w WHERE` },
    { naglowek: 'Jak wybrać właściwy typ JOIN', nowyNaglowek: 'ON czy WHERE?', tekst: 'Przy `LEFT JOIN` miejsce warunku zmienia wynik:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Warunek kwota >= 40 w dwóch miejscach',
      alt: 'W ON: Ala z zamówieniem 10, Olek i Ewa bez zamówienia. W WHERE: zostaje tylko Ala, bo puste kwoty odpadają.',
      tables: [{ name: 'LEFT JOIN … ON … AND kwota >= 40', cols: ['imie', 'nr'], rows: [['Ala', 10], ['Olek', 'NULL'], ['Ewa', 'NULL']], tone: 'ok' }, { name: 'LEFT JOIN … WHERE kwota >= 40', cols: ['imie', 'nr'], rows: [['Ala', 10]], tone: 'no' }], arrow: 'w WHERE', note: 'WHERE działa po złączeniu i wyrzuca wiersze z pustą kwotą.' }] } },
    { naglowek: 'FULL JOIN — pułapka przenośności', nowyNaglowek: 'Praktyka: pozostałe rodzaje', tekst: 'Tabelę można złączyć z nią samą. `FULL JOIN` nie działa w H2 ani MySQL:', kod: `SELECT p.imie, s.imie AS szef                  -- ta sama tabela dwa razy
FROM pracownicy p
LEFT JOIN pracownicy s ON s.id = p.szef_id;

SELECT r.nazwa, k.nazwa                        -- każdy rozmiar z każdym kolorem
FROM rozmiary r CROSS JOIN kolory k;

SELECT k.imie, z.nr                            -- zamiast FULL JOIN
FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id
UNION ALL
SELECT NULL, z.nr
FROM zamowienia z LEFT JOIN klienci k ON z.klient_id = k.id
WHERE k.id IS NULL;` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Faktura: klient, zamówienie, pozycje, produkty.\n- „Klienci, którzy nic nie kupili w tym roku”.\n- Aplikacja wysyła 101 zapytań, żeby pokazać 100 zamówień.\n- Pracownik i jego szef w jednej tabeli.' },
    { naglowek: 'Pułapka: przypadkowy CROSS JOIN przez zapomniany warunek ON', nowyNaglowek: 'Pułapki', tekst: '- Brak warunku: 1000 klientów i 1000 zamówień to milion wierszy.\n- Warunek na prawej tabeli w `WHERE` zamienia `LEFT JOIN` w zwykły `JOIN`.\n- Dwie tabele „wiele” naraz: 3 zamówienia i 2 adresy dają 6 wierszy.\n- `NULL` nie pasuje do niczego, nawet do innego `NULL`.\n- `NATURAL JOIN` łączy po wszystkich wspólnych nazwach, także po dodanej później kolumnie `utworzono`.\n- `DISTINCT` ukrywa powtórki, ale nie naprawia sum.' },
    { naglowek: 'JOIN bez warunku ON — przypadkowy iloczyn kartezjański', nowyNaglowek: 'Źle: zapytanie w pętli i brak warunku', tekst: 'Pierwszy fragment zwraca za dużo, drugi pyta bazę za często:', kod: `SELECT k.imie, z.nr
FROM klienci k, zamowienia z;                  -- każdy z każdym

for (Order order : orders) {                   // 100 zamówień: 100 dodatkowych zapytań
    order.setClientName(findClientName(order.clientId()));
}` },
    { naglowek: 'Naprawa: jawny warunek ON', nowyNaglowek: 'Dobrze: jedno zapytanie z warunkiem', tekst: 'Warunek zawsze zapisuj po `ON`, a wynik odczytaj raz:', kod: `String sql = """
        SELECT z.nr, z.kwota, k.imie
        FROM zamowienia z
        LEFT JOIN klienci k ON k.id = z.klient_id
        ORDER BY z.nr""";
while (rows.next()) {
    orders.add(new OrderRow(rows.getInt("nr"), rows.getInt("kwota"),
            Objects.requireNonNullElse(rows.getString("imie"), "konto usunięte")));
}` },
    { naglowek: 'Katalog: typy JOIN-ów', nowyNaglowek: 'Ściąga', tekst: 'Rodzaje złączeń i typowe pytania:', kod: `A JOIN B ON …           tylko pary
A LEFT JOIN B ON …      wszystko z A, z B to, co pasuje
A RIGHT JOIN B ON …     wszystko z B (czytelniej: zamień tabele i użyj LEFT)
A FULL JOIN B ON …      wszystko z obu     PostgreSQL, Oracle, SQL Server; nie H2, nie MySQL
A CROSS JOIN B          każdy z każdym: wiersze A × wiersze B

ON b.a_id = a.id        USING (id)         gdy kolumna ma w obu tę samą nazwę

A bez pary w B          LEFT JOIN … WHERE b.id IS NULL     albo NOT EXISTS
czy ma parę             EXISTS             nie powiela wierszy z A
przedział               ON z.dzien >= c.od AND z.dzien < c.do_dnia
pary w jednej tabeli    ON a.miasto = b.miasto AND a.id < b.id` },
    { naglowek: 'Kiedy który JOIN', tekst: '- Druga strona musi istnieć: `JOIN`.\n- Lista ma być pełna, nawet z brakami: `LEFT JOIN`.\n- Pytasz tylko „czy jest?”: `EXISTS`.\n- Potrzebujesz wszystkich kombinacji: `CROSS JOIN`, świadomie.\n- Porównujesz dwa zbiory danych: `FULL JOIN` lub jego zamiennik.' },
    { naglowek: 'Podsumowanie', tekst: 'Zacznij od tabeli, której wiersze muszą zostać. Dołączaj kolejne, zawsze z warunkiem po `ON`, i po każdej sprawdź liczbę wierszy. Urosła? Do jednego wiersza pasuje kilka. Zmalała? Ktoś nie ma pary. Te dwa pytania wyjaśniają prawie każdy dziwny wynik.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wypisz zamówienia z imieniem klienta. Potem pokaż też zamówienie bez klienta, z napisem „nieznany”.', hint: 'JOIN zgubi numer 13. LEFT JOIN od strony zamówień i COALESCE.', solution: P(start, `db.show("SELECT z.nr, k.imie, z.kwota FROM zamowienia z JOIN klienci k ON k.id = z.klient_id ORDER BY z.nr"); // 10, 11, 12
db.show("SELECT z.nr, COALESCE(k.imie, 'nieznany') AS klient, z.kwota FROM zamowienia z LEFT JOIN klienci k ON k.id = z.klient_id ORDER BY z.nr"); // także 13`) },
    2: { prompt: 'Porównaj liczbę wierszy: JOIN, LEFT JOIN, RIGHT JOIN i CROSS JOIN tych samych tabel. Wyjaśnij każdą liczbę.', hint: 'Klientów jest 3, zamówień 4, a pasujących par 3.', solution: P(start, `for (String kind : List.of("JOIN", "LEFT JOIN", "RIGHT JOIN")) {
    System.out.println(kind);
    db.show("SELECT COUNT(*) AS wierszy FROM klienci k " + kind + " zamowienia z ON z.klient_id = k.id"); // 3, 4 (Olek), 4 (numer 13)
}
db.show("SELECT COUNT(*) AS kazdy_z_kazdym FROM klienci CROSS JOIN zamowienia"); // 3 × 4 = 12`) },
    3: { prompt: 'Znajdź klientów bez zamówień na dwa sposoby i osobno zamówienia bez klienta.', hint: 'LEFT JOIN … WHERE z.nr IS NULL i NOT EXISTS.', solution: P(start, `db.show("SELECT k.imie FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id WHERE z.nr IS NULL");              // Olek
db.show("SELECT k.imie FROM klienci k WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)");         // Olek
db.show("SELECT z.nr FROM zamowienia z LEFT JOIN klienci k ON k.id = z.klient_id WHERE k.id IS NULL");                    // 13`) },
    4: { prompt: 'Pokaż wszystkich klientów i obok ich zamówienia z maja. Sprawdź, co zmieni przeniesienie warunku do WHERE.', hint: 'Warunek na zamówieniach należy do ON.', solution: P(start, `String may = "z.dzien >= '2026-05-01' AND z.dzien < '2026-06-01'";
db.show("SELECT k.imie, z.nr FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id AND " + may + " ORDER BY k.id, z.nr"); // Ala 10, Ala 11, Olek null, Ewa null
db.show("SELECT k.imie, z.nr FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id WHERE " + may + " ORDER BY k.id, z.nr"); // tylko Ala`) },
    5: { prompt: 'Wypisz pracowników z imieniem szefa i szefa szefa. Osoba bez szefa też ma być na liście.', hint: 'Ta sama tabela trzy razy, z różnymi krótkimi nazwami.', solution: P(`CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(20), szef_id INT REFERENCES pracownicy (id));
INSERT INTO pracownicy VALUES (1, 'Ola', NULL), (2, 'Jan', 1), (3, 'Iga', 1), (4, 'Leo', 2);`, `db.show("""
        SELECT p.imie, COALESCE(s.imie, '-') AS szef, COALESCE(w.imie, '-') AS szef_szefa
        FROM pracownicy p
        LEFT JOIN pracownicy s ON s.id = p.szef_id
        LEFT JOIN pracownicy w ON w.id = s.szef_id
        ORDER BY p.id"""); // Ola - -, Jan Ola -, Iga Ola -, Leo Jan Ola
db.show("SELECT s.imie, COUNT(p.id) AS podwladnych FROM pracownicy s LEFT JOIN pracownicy p ON p.szef_id = s.id GROUP BY s.id, s.imie ORDER BY s.id"); // Ola 2, Jan 1, Iga 0, Leo 0`) },
    6: { prompt: 'Zbuduj fakturę z czterech tabel: klient, zamówienie, pozycje, produkty. Dodaj wartość linii i sumę.', hint: 'Trzy złączenia. Cenę bierz z pozycji, nie z produktu.', solution: P(`CREATE TABLE klienci (id INT, imie VARCHAR(20)); CREATE TABLE zamowienia (nr INT, klient_id INT);
CREATE TABLE produkty (id INT, nazwa VARCHAR(20), cena INT); CREATE TABLE pozycje (nr INT, produkt_id INT, sztuk INT, cena INT);
INSERT INTO klienci VALUES (1, 'Ala'); INSERT INTO zamowienia VALUES (10, 1); INSERT INTO produkty VALUES (1, 'szal', 60), (2, 'beret', 25);
INSERT INTO pozycje VALUES (10, 1, 1, 45), (10, 2, 2, 25);`, `db.show("""
        SELECT z.nr, k.imie, p.nazwa, x.sztuk, x.cena, x.sztuk * x.cena AS wartosc
        FROM zamowienia z
        JOIN klienci k  ON k.id = z.klient_id
        JOIN pozycje x  ON x.nr = z.nr
        JOIN produkty p ON p.id = x.produkt_id
        WHERE z.nr = 10 ORDER BY p.nazwa"""); // beret 50, szal 45 (dziś kosztuje 60, ale kupiono po 45)
db.show("SELECT SUM(sztuk * cena) AS razem FROM pozycje WHERE nr = 10"); // 95`) },
    7: { prompt: 'Zamień wynik LEFT JOIN na obiekty: klient z listą zamówień. Klient bez zamówień ma mieć pustą listę.', hint: 'LinkedHashMap po id klienta. Sprawdź, czy z.nr jest null.', solution: P(start, `Map<Integer, Client> clients = new LinkedHashMap<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT k.id, k.imie, z.nr FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id ORDER BY k.id, z.nr")) {
    while (rows.next()) {
        int id = rows.getInt("id");
        String name = rows.getString("imie");
        Client client = clients.computeIfAbsent(id, key -> new Client(name, new ArrayList<>()));
        Integer number = rows.getObject("nr", Integer.class);
        if (number != null) client.orders().add(number);
    }
}
clients.values().forEach(System.out::println); // Ala [10, 11], Olek [], Ewa [12]`, `record Client(String name, List<Integer> orders) { }

`) },
    8: { prompt: 'Zrób zamiennik FULL JOIN: porównaj stan w systemie i w spisie z magazynu. Wypisz tylko różnice.', hint: 'LEFT JOIN w jedną stronę, UNION ALL i brakujące z drugiej strony.', solution: P(`CREATE TABLE system_mag (kod VARCHAR(10), sztuk INT); CREATE TABLE spis (kod VARCHAR(10), sztuk INT);
INSERT INTO system_mag VALUES ('A', 5), ('B', 2), ('C', 7); INSERT INTO spis VALUES ('A', 5), ('B', 3), ('D', 1);`, `System.out.println("FULL JOIN w H2: " + db.attempt("SELECT * FROM system_mag s FULL JOIN spis m ON m.kod = s.kod")); // odrzucone
db.show("""
        SELECT * FROM (
            SELECT s.kod, s.sztuk AS w_systemie, m.sztuk AS w_spisie FROM system_mag s LEFT JOIN spis m ON m.kod = s.kod
            UNION ALL
            SELECT m.kod, NULL, m.sztuk FROM spis m LEFT JOIN system_mag s ON s.kod = m.kod WHERE s.kod IS NULL) t
        WHERE w_systemie IS DISTINCT FROM w_spisie ORDER BY kod"""); // B 2 3, C 7 null, D null 1`) },
    9: { prompt: 'Zapomnij o warunku ON i policz wiersze dla 1000 klientów i 1000 zamówień. Potem dodaj warunek.', hint: 'FROM a, b bez WHERE to CROSS JOIN.', solution: P("CREATE TABLE klienci AS SELECT x AS id FROM SYSTEM_RANGE(1, 1000);\nCREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 1000) + 1 AS klient_id FROM SYSTEM_RANGE(1, 1000);", `db.show("SELECT COUNT(*) AS bez_warunku FROM klienci k, zamowienia z");                    // 1000000
db.show("SELECT COUNT(*) AS z_warunkiem FROM klienci k JOIN zamowienia z ON z.klient_id = k.id"); // 1000
// PostgreSQL i MySQL: z JOIN … ON trudniej zapomnieć warunku niż z przecinkiem (PostgreSQL wymaga ON).`) },
    10: { prompt: 'Zmierz N+1: imiona klientów do 2000 zamówień osobnymi zapytaniami i jednym JOIN.', hint: 'Policz też liczbę zapytań. Przez sieć różnica będzie dużo większa.', solution: P("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20));\nINSERT INTO klienci SELECT x, 'klient ' || x FROM SYSTEM_RANGE(1, 500);\nCREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 500) + 1 AS klient_id FROM SYSTEM_RANGE(1, 2000);", `long start = System.nanoTime();
List<String> one = new ArrayList<>();
int queries = 1;
try (Statement statement = db.connection.createStatement(); ResultSet orders = statement.executeQuery("SELECT nr, klient_id FROM zamowienia ORDER BY nr");
     PreparedStatement client = db.connection.prepareStatement("SELECT imie FROM klienci WHERE id = ?")) {
    while (orders.next()) {
        client.setInt(1, orders.getInt("klient_id"));
        queries++;
        try (ResultSet rows = client.executeQuery()) {
            rows.next();
            one.add(orders.getInt("nr") + " " + rows.getString(1));
        }
    }
}
long middle = System.nanoTime();
List<String> two = new ArrayList<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT z.nr, k.imie FROM zamowienia z JOIN klienci k ON k.id = z.klient_id ORDER BY z.nr")) {
    while (rows.next()) two.add(rows.getInt(1) + " " + rows.getString(2));
}
long end = System.nanoTime();
System.out.println(queries + " zapytań: " + (middle - start) / 1_000_000 + " ms, 1 zapytanie: " + (end - middle) / 1_000_000 + " ms, zgodne: " + one.equals(two));
System.out.println("przy 1 ms na podróż przez sieć: +" + queries + " ms i +1 ms");`) },
    11: { prompt: 'Pokaż ostatnie zamówienie każdego klienta razem z kwotą. Klient bez zamówień też ma być na liście.', hint: 'Dołącz ponumerowane zamówienia z warunkiem lp = 1 w ON.', solution: P(start, `db.show("""
        SELECT k.imie, z.nr, z.kwota
        FROM klienci k
        LEFT JOIN (SELECT zamowienia.*, ROW_NUMBER() OVER (PARTITION BY klient_id ORDER BY dzien DESC, nr DESC) AS lp FROM zamowienia) z
               ON z.klient_id = k.id AND z.lp = 1
        ORDER BY k.id"""); // Ala 11 30, Olek null null, Ewa 12 20`) },
    12: { prompt: 'Policz dla klienta zamówienia i adresy. Pokaż błędny wynik jednego JOIN i dwa poprawne sposoby.', hint: '2 zamówienia × 3 adresy = 6. Zwiń każdą tabelę osobno albo użyj COUNT(DISTINCT).', solution: P(`CREATE TABLE klienci (id INT, imie VARCHAR(20)); CREATE TABLE zamowienia (nr INT, klient_id INT, kwota INT); CREATE TABLE adresy (id INT, klient_id INT);
INSERT INTO klienci VALUES (1, 'Ala'); INSERT INTO zamowienia VALUES (10, 1, 50), (11, 1, 50); INSERT INTO adresy VALUES (1, 1), (2, 1), (3, 1);`, `db.show("SELECT COUNT(z.nr) AS zamowien, COUNT(a.id) AS adresow, SUM(z.kwota) AS razem FROM klienci k JOIN zamowienia z ON z.klient_id = k.id JOIN adresy a ON a.klient_id = k.id"); // 6 | 6 | 300
db.show("SELECT COUNT(DISTINCT z.nr) AS zamowien, COUNT(DISTINCT a.id) AS adresow FROM klienci k JOIN zamowienia z ON z.klient_id = k.id JOIN adresy a ON a.klient_id = k.id"); // 2 | 3, ale sumy tak nie naprawisz
db.show("""
        SELECT k.imie, z.zamowien, z.razem, a.adresow
        FROM klienci k
        LEFT JOIN (SELECT klient_id, COUNT(*) AS zamowien, SUM(kwota) AS razem FROM zamowienia GROUP BY klient_id) z ON z.klient_id = k.id
        LEFT JOIN (SELECT klient_id, COUNT(*) AS adresow FROM adresy GROUP BY klient_id) a ON a.klient_id = k.id"""); // 2 | 100 | 3`) },
    13: { prompt: 'Dobierz do każdego zamówienia cenę obowiązującą w dniu zakupu z tabeli cen z datami od–do.', hint: 'Warunek w ON: dzień >= od AND (dzień < koniec OR koniec IS NULL).', solution: P(`CREATE TABLE ceny (produkt VARCHAR(20), od DATE, koniec DATE, cena INT);
CREATE TABLE zakupy (nr INT, produkt VARCHAR(20), dzien DATE);
INSERT INTO ceny VALUES ('szal', '2026-01-01', '2026-05-01', 45), ('szal', '2026-05-01', NULL, 60);
INSERT INTO zakupy VALUES (1, 'szal', '2026-04-30'), (2, 'szal', '2026-05-01'), (3, 'szal', '2025-12-31');`, `db.show("""
        SELECT z.nr, z.dzien, c.cena
        FROM zakupy z
        LEFT JOIN ceny c ON c.produkt = z.produkt AND z.dzien >= c.od AND (z.dzien < c.koniec OR c.koniec IS NULL)
        ORDER BY z.nr"""); // 45, 60, null: przed pierwszym cennikiem`) },
    14: { prompt: 'Połącz studentów z kursami przez tabelę zapisów. Wypisz też kurs bez studentów i studenta bez kursu.', hint: 'Zacznij od tabeli, której wiersze muszą zostać. Dwa LEFT JOIN.', solution: P(`CREATE TABLE studenci (id INT, imie VARCHAR(20)); CREATE TABLE kursy (id INT, nazwa VARCHAR(20)); CREATE TABLE zapisy (student_id INT, kurs_id INT);
INSERT INTO studenci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa'); INSERT INTO kursy VALUES (1, 'Java'), (2, 'SQL'), (3, 'Go'); INSERT INTO zapisy VALUES (1, 1), (1, 2), (2, 2);`, `db.show("SELECT k.nazwa, s.imie FROM kursy k LEFT JOIN zapisy z ON z.kurs_id = k.id LEFT JOIN studenci s ON s.id = z.student_id ORDER BY k.nazwa, s.imie"); // Go null, Java Ala, SQL Ala, SQL Olek
db.show("SELECT s.imie, COUNT(z.kurs_id) AS kursow FROM studenci s LEFT JOIN zapisy z ON z.student_id = s.id GROUP BY s.id, s.imie ORDER BY s.id"); // 2, 1, 0
db.show("SELECT k.nazwa, s.imie FROM kursy k LEFT JOIN zapisy z ON z.kurs_id = k.id JOIN studenci s ON s.id = z.student_id ORDER BY k.nazwa, s.imie"); // Go zniknął: JOIN po LEFT JOIN usuwa puste`) },
    15: { prompt: 'Znajdź pary osób z tego samego miasta, każdą parę raz i bez par z samym sobą.', hint: 'a.id < b.id.', solution: P(`CREATE TABLE osoby (id INT, imie VARCHAR(20), miasto VARCHAR(20));
INSERT INTO osoby VALUES (1, 'Ala', 'Opole'), (2, 'Olek', 'Opole'), (3, 'Ewa', 'Łódź'), (4, 'Jan', 'Opole'), (5, 'Iza', NULL), (6, 'Leo', NULL);`, `db.show("SELECT COUNT(*) AS bez_warunku FROM osoby a JOIN osoby b ON a.miasto = b.miasto"); // 10: 9 par z Opola i Ewa sama ze sobą
db.show("SELECT a.imie, b.imie AS druga FROM osoby a JOIN osoby b ON a.miasto = b.miasto AND a.id < b.id ORDER BY a.id, b.id"); // Ala Olek, Ala Jan, Olek Jan
// Iza i Leo nie są parą: NULL nie równa się NULL`) },
    16: { prompt: 'Zbuduj wszystkie warianty koszulki: rozmiar i kolor, bez istniejących. Wstaw brakujące do tabeli.', hint: 'CROSS JOIN i LEFT JOIN … IS NULL albo NOT EXISTS.', solution: P(`CREATE TABLE rozmiary (r VARCHAR(3)); CREATE TABLE kolory (k VARCHAR(20)); CREATE TABLE warianty (r VARCHAR(3), k VARCHAR(20), PRIMARY KEY (r, k));
INSERT INTO rozmiary VALUES ('S'), ('M'); INSERT INTO kolory VALUES ('biały'), ('czarny'), ('zielony'); INSERT INTO warianty VALUES ('S', 'biały');`, `String missing = "INSERT INTO warianty SELECT r.r, k.k FROM rozmiary r CROSS JOIN kolory k WHERE NOT EXISTS (SELECT 1 FROM warianty w WHERE w.r = r.r AND w.k = k.k)";
System.out.println("dodane: " + db.change(missing)); // 5
System.out.println("drugi raz: " + db.change(missing)); // 0
db.show("SELECT COUNT(*) AS wariantow FROM warianty"); // 6`) },
    17: { prompt: 'Sprawdź pułapkę NATURAL JOIN: dodaj do obu tabel kolumnę utworzono i porównaj wyniki.', hint: 'NATURAL JOIN bierze wszystkie wspólne nazwy kolumn.', solution: P(`CREATE TABLE klienci (klient_id INT, imie VARCHAR(20)); CREATE TABLE zamowienia (nr INT, klient_id INT);
INSERT INTO klienci VALUES (1, 'Ala'); INSERT INTO zamowienia VALUES (10, 1);`, `String natural = "SELECT nr, imie FROM zamowienia NATURAL JOIN klienci";
db.show(natural); // 10 Ala
db.run("ALTER TABLE klienci ADD COLUMN utworzono DATE DEFAULT '2026-01-01'; ALTER TABLE zamowienia ADD COLUMN utworzono DATE DEFAULT '2026-05-01'");
db.show(natural); // nic: daty też muszą być równe
db.show("SELECT nr, imie FROM zamowienia JOIN klienci USING (klient_id)"); // 10 Ala`) },
    18: { prompt: 'Zmierz złączenie 20 000 zamówień z 2000 klientów: bez indeksu na klient_id i z indeksem.', hint: 'Zapytaj o zamówienia kilku klientów. Bez indeksu baza za każdym razem czyta całe zamówienia.', solution: P("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20));\nINSERT INTO klienci SELECT x, 'k' || x FROM SYSTEM_RANGE(1, 2000);\nCREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 2000) + 1 AS klient_id FROM SYSTEM_RANGE(1, 20000);\nSET OPTIMIZE_REUSE_RESULTS 0;", `System.out.println("bez indeksu: " + time(db) + " ms");
db.run("CREATE INDEX ix_zam_klient ON zamowienia (klient_id)");
System.out.println("z indeksem: " + time(db) + " ms");
db.show("SELECT COUNT(*) AS wierszy FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id WHERE k.id <= 200"); // 2000`, `static long time(Db db) throws SQLException {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 3; i++) {
        long start = System.nanoTime();
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT k.imie, z.nr FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id WHERE k.id <= 200")) {
            while (rows.next()) rows.getString(1);
        }
        best = Math.min(best, System.nanoTime() - start);
    }
    return best / 1_000_000;
}

`) },
    19: { prompt: 'Zmień dane na podstawie złączenia: klienci z zakupami powyżej 60 zł dostają znacznik stały klient.', hint: 'UPDATE … WHERE id IN (SELECT … GROUP BY … HAVING …).', solution: P(start + "\nALTER TABLE klienci ADD COLUMN staly BOOLEAN DEFAULT FALSE;", `String who = "SELECT klient_id FROM zamowienia WHERE klient_id IS NOT NULL GROUP BY klient_id HAVING SUM(kwota) > 60";
db.show("SELECT k.imie FROM klienci k WHERE k.id IN (" + who + ")"); // najpierw podgląd: Ala
System.out.println("zmienione: " + db.change("UPDATE klienci SET staly = TRUE WHERE id IN (" + who + ")")); // 1
db.show("SELECT imie, staly FROM klienci ORDER BY id");`) },
    20: { prompt: 'Po każdym dołączeniu tabeli sprawdź liczbę wierszy i wskaż, która tabela je powieliła, a która zgubiła.', hint: 'Porównaj COUNT(*) z liczbą zamówień przed dołączeniem.', solution: P(`CREATE TABLE zamowienia (nr INT, klient_id INT, kurier_id INT); CREATE TABLE klienci (id INT); CREATE TABLE pozycje (nr INT, produkt VARCHAR(20)); CREATE TABLE kurierzy (id INT);
INSERT INTO zamowienia VALUES (1, 1, 5), (2, 1, NULL), (3, 2, 5); INSERT INTO klienci VALUES (1), (2); INSERT INTO pozycje VALUES (1, 'a'), (1, 'b'), (2, 'a'), (3, 'a'); INSERT INTO kurierzy VALUES (5);`, `Map<String, String> joins = new LinkedHashMap<>();
joins.put("klienci", " JOIN klienci k ON k.id = z.klient_id");
joins.put("pozycje", " JOIN pozycje p ON p.nr = z.nr");
joins.put("kurierzy", " JOIN kurierzy u ON u.id = z.kurier_id");
int before = 3;
for (var join : joins.entrySet()) {
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(*), COUNT(DISTINCT z.nr) FROM zamowienia z" + join.getValue())) {
        rows.next();
        int count = rows.getInt(1), orders = rows.getInt(2);
        System.out.println(join.getKey() + ": wierszy " + count + ", zamówień " + orders + (count > orders ? ", powiela" : "") + (orders < before ? ", gubi" : ""));
    }
}
// klienci 3 3, pozycje 4 3 powiela, kurierzy 2 2 gubi`) },
    21: { prompt: 'Zrób raport: dla każdego klienta suma zakupów według działów, razem z działami, w których nic nie kupił.', hint: 'Najpierw CROSS JOIN klientów i działów, potem LEFT JOIN zakupów.', solution: P(`CREATE TABLE klienci (imie VARCHAR(20)); CREATE TABLE dzialy (nazwa VARCHAR(20)); CREATE TABLE zakupy (imie VARCHAR(20), dzial VARCHAR(20), kwota INT);
INSERT INTO klienci VALUES ('Ala'), ('Olek'); INSERT INTO dzialy VALUES ('buty'), ('dodatki'); INSERT INTO zakupy VALUES ('Ala', 'buty', 80), ('Ala', 'buty', 30), ('Olek', 'dodatki', 45);`, `db.show("""
        SELECT k.imie, d.nazwa, COALESCE(SUM(z.kwota), 0) AS razem
        FROM klienci k CROSS JOIN dzialy d
        LEFT JOIN zakupy z ON z.imie = k.imie AND z.dzial = d.nazwa
        GROUP BY k.imie, d.nazwa ORDER BY k.imie, d.nazwa"""); // Ala 110 0, Olek 0 45`) },
    22: { prompt: 'Wypisz całe drzewo podwładnych jednej osoby, na dowolną głębokość, z numerem poziomu.', hint: 'WITH RECURSIVE. Zwykły JOIN sięga tylko o jeden poziom.', solution: P(`CREATE TABLE pracownicy (id INT, imie VARCHAR(20), szef_id INT);
INSERT INTO pracownicy VALUES (1, 'Ola', NULL), (2, 'Jan', 1), (3, 'Iga', 1), (4, 'Leo', 2), (5, 'Mia', 4);`, `db.show("""
        WITH RECURSIVE zespol(id, imie, poziom) AS (
            SELECT id, imie, 0 FROM pracownicy WHERE id = 2
            UNION ALL
            SELECT p.id, p.imie, z.poziom + 1 FROM pracownicy p JOIN zespol z ON p.szef_id = z.id)
        SELECT poziom, imie FROM zespol ORDER BY poziom, imie"""); // 0 Jan, 1 Leo, 2 Mia`) },
    23: { prompt: 'Znajdź osierocone wiersze: pozycje bez zamówienia i zamówienia bez klienta. Zrób z tego jedną listę błędów.', hint: 'Dwa LEFT JOIN … IS NULL połączone UNION ALL. Puste klient_id opisz inaczej niż błędne.', solution: P(`CREATE TABLE klienci (id INT); CREATE TABLE zamowienia (nr INT, klient_id INT); CREATE TABLE pozycje (id INT, nr INT);
INSERT INTO klienci VALUES (1); INSERT INTO zamowienia VALUES (10, 1), (11, 99), (12, NULL); INSERT INTO pozycje VALUES (1, 10), (2, 77);`, `db.show("""
        SELECT 'zamówienie ' || z.nr AS wiersz, CASE WHEN z.klient_id IS NULL THEN 'brak klienta' ELSE 'nie ma klienta ' || z.klient_id END AS blad
        FROM zamowienia z LEFT JOIN klienci k ON k.id = z.klient_id WHERE k.id IS NULL
        UNION ALL
        SELECT 'pozycja ' || p.id, 'nie ma zamówienia ' || p.nr FROM pozycje p LEFT JOIN zamowienia z ON z.nr = p.nr WHERE z.nr IS NULL
        ORDER BY wiersz"""); // pozycja 2, zamówienie 11, zamówienie 12`) },
    24: { prompt: 'Połącz dane z dwóch systemów po adresie e-mail, który bywa zapisany różnie. Podaj, ile osób się nie dopasowało.', hint: 'Oczyść oba adresy tak samo w warunku ON.', solution: P(`CREATE TABLE sklep (email VARCHAR(30), punkty INT); CREATE TABLE newsletter (adres VARCHAR(30), zgoda BOOLEAN);
INSERT INTO sklep VALUES ('Ala@x.pl', 10), ('olek@x.pl', 20), ('ewa@x.pl', 5); INSERT INTO newsletter VALUES (' ala@x.pl', TRUE), ('OLEK@X.PL', FALSE);`, `db.show("SELECT COUNT(*) AS doslownie FROM sklep s JOIN newsletter n ON n.adres = s.email"); // 0
db.show("SELECT s.email, n.zgoda FROM sklep s LEFT JOIN newsletter n ON LOWER(TRIM(n.adres)) = LOWER(TRIM(s.email)) ORDER BY LOWER(s.email)"); // Ala true, ewa null, olek false
db.show("SELECT COUNT(*) AS bez_pary FROM sklep s WHERE NOT EXISTS (SELECT 1 FROM newsletter n WHERE LOWER(TRIM(n.adres)) = LOWER(TRIM(s.email)))"); // 1`) },
    25: { prompt: 'Podobne produkty: znajdź to, co klienci najczęściej kupują razem z kaloszami.', hint: 'Złącz pozycje z pozycjami po numerze zamówienia.', solution: P(`CREATE TABLE pozycje (nr INT, produkt VARCHAR(20));
INSERT INTO pozycje VALUES (1, 'kalosze'), (1, 'parasol'), (2, 'kalosze'), (2, 'parasol'), (2, 'szal'), (3, 'szal'), (3, 'beret');`, `db.show("""
        SELECT b.produkt, COUNT(*) AS razem
        FROM pozycje a JOIN pozycje b ON b.nr = a.nr AND b.produkt <> a.produkt
        WHERE a.produkt = 'kalosze'
        GROUP BY b.produkt ORDER BY razem DESC, b.produkt"""); // parasol 2, szal 1`) },
    26: { prompt: 'Zrób grafik: każdy dzień tygodnia i każda zmiana, z imieniem osoby albo napisem „WOLNE”.', hint: 'CROSS JOIN dni i zmian daje pełną siatkę.', solution: P(`CREATE TABLE dni (nr INT, dzien VARCHAR(5)); CREATE TABLE zmiany (nr INT, zmiana VARCHAR(10)); CREATE TABLE dyzury (dzien_nr INT, zmiana_nr INT, imie VARCHAR(20));
INSERT INTO dni VALUES (1, 'pon'), (2, 'wt'); INSERT INTO zmiany VALUES (1, 'rano'), (2, 'wieczór'); INSERT INTO dyzury VALUES (1, 1, 'Ala'), (2, 2, 'Olek');`, `db.show("""
        SELECT d.dzien, z.zmiana, COALESCE(y.imie, 'WOLNE') AS kto
        FROM dni d CROSS JOIN zmiany z
        LEFT JOIN dyzury y ON y.dzien_nr = d.nr AND y.zmiana_nr = z.nr
        ORDER BY d.nr, z.nr"""); // Ala, WOLNE, WOLNE, Olek`) },
    27: { prompt: 'Porównaj LEFT JOIN … IS NULL, NOT EXISTS i NOT IN: wyniki i czas dla 2000 klientów z indeksem.', hint: 'Dla NOT IN pomiń puste numery.', solution: P("CREATE TABLE klienci (id INT PRIMARY KEY);\nINSERT INTO klienci SELECT x FROM SYSTEM_RANGE(1, 2000);\nCREATE TABLE zamowienia AS SELECT x AS nr, x * 2 AS klient_id FROM SYSTEM_RANGE(1, 800);\nCREATE INDEX ix_k ON zamowienia (klient_id);\nSET OPTIMIZE_REUSE_RESULTS 0;", `Map<String, String> queries = new LinkedHashMap<>();
queries.put("LEFT JOIN", "SELECT COUNT(*) FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id WHERE z.nr IS NULL");
queries.put("NOT EXISTS", "SELECT COUNT(*) FROM klienci k WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)");
queries.put("NOT IN", "SELECT COUNT(*) FROM klienci k WHERE k.id NOT IN (SELECT klient_id FROM zamowienia WHERE klient_id IS NOT NULL)");
for (var query : queries.entrySet()) {
    long start = System.nanoTime();
    try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery(query.getValue())) {
        rows.next();
        System.out.println(query.getKey() + ": " + rows.getInt(1) + " klientów, " + (System.nanoTime() - start) / 1_000_000 + " ms"); // po 1200
    }
}
// Wynik jest ten sam, ale NOT IN w H2 jest wyraźnie wolniejszy. Czasy zależą od bazy, więc zmierz w swojej.`) },
    28: { prompt: 'Sprawdź w Javie, co robi JOIN: napisz go ręcznie dla dwóch list, wersją z pętlą w pętli i z mapą.', hint: 'Mapa: klucz to id klienta. Baza robi podobnie i nazywa to hash join.', solution: P('', `List<int[]> clients = new ArrayList<>();
List<int[]> orders = new ArrayList<>();
for (int i = 1; i <= 2000; i++) clients.add(new int[]{i});
for (int i = 1; i <= 10000; i++) orders.add(new int[]{i, i % 2500 + 1}); // {nr, klient}, część bez klienta
long comparisons = 0;
int pairs = 0;
for (int[] client : clients) for (int[] order : orders) {
    comparisons++;
    if (client[0] == order[1]) pairs++;
}
System.out.println("pętla w pętli: " + pairs + " par, porównań " + comparisons); // 8000 par, 20000000
Map<Integer, int[]> byId = new HashMap<>();
for (int[] client : clients) byId.put(client[0], client);
int found = 0;
for (int[] order : orders) if (byId.containsKey(order[1])) found++;
System.out.println("mapa: " + found + " par, kroków " + (clients.size() + orders.size())); // 8000 par, 12000`) },
    29: { prompt: 'Zapisz ten sam raport starym stylem z przecinkami i przez JOIN. Dodaj klientów bez zamówień. Który zapis to potrafi?', hint: 'FROM a, b WHERE … daje tylko pary.', solution: P(start, `db.show("SELECT k.imie, z.nr FROM klienci k, zamowienia z WHERE z.klient_id = k.id AND z.kwota > 10 ORDER BY z.nr");      // 10, 11, 12
db.show("SELECT k.imie, z.nr FROM klienci k JOIN zamowienia z ON z.klient_id = k.id WHERE z.kwota > 10 ORDER BY z.nr");   // to samo, ale warunek złączenia stoi osobno
db.show("SELECT k.imie, z.nr FROM klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id AND z.kwota > 10 ORDER BY k.id, z.nr"); // z Olkiem: tego zapis z przecinkiem nie umie`) },
    30: { prompt: 'Zrób pełny przegląd sklepu: klient, liczba zamówień, suma, ulubiony produkt i ostatni zakup, także dla osób bez zakupów. Sprawdź sumę.', hint: 'Osobne podzapytania dołączone przez LEFT JOIN, każde z jednym wierszem na klienta.', solution: P(`CREATE TABLE klienci (id INT, imie VARCHAR(20)); CREATE TABLE zamowienia (nr INT, klient_id INT, dzien DATE); CREATE TABLE pozycje (nr INT, produkt VARCHAR(20), sztuk INT, cena INT);
INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa'); INSERT INTO zamowienia VALUES (10, 1, '2026-05-01'), (11, 1, '2026-05-09'), (12, 3, '2026-04-01');
INSERT INTO pozycje VALUES (10, 'szal', 1, 45), (10, 'beret', 2, 25), (11, 'szal', 2, 40), (12, 'kapcie', 1, 30);`, `db.show("""
        SELECT k.imie, COALESCE(s.zamowien, 0) AS zamowien, COALESCE(s.razem, 0) AS razem, COALESCE(u.produkt, '-') AS ulubiony, s.ostatnie
        FROM klienci k
        LEFT JOIN (SELECT z.klient_id, COUNT(DISTINCT z.nr) AS zamowien, SUM(p.sztuk * p.cena) AS razem, MAX(z.dzien) AS ostatnie
                   FROM zamowienia z JOIN pozycje p ON p.nr = z.nr GROUP BY z.klient_id) s ON s.klient_id = k.id
        LEFT JOIN (SELECT z.klient_id, p.produkt, ROW_NUMBER() OVER (PARTITION BY z.klient_id ORDER BY SUM(p.sztuk) DESC, p.produkt) AS lp
                   FROM zamowienia z JOIN pozycje p ON p.nr = z.nr GROUP BY z.klient_id, p.produkt) u ON u.klient_id = k.id AND u.lp = 1
        ORDER BY razem DESC, k.imie"""); // Ala 2 175 szal, Ewa 1 30 kapcie, Olek 0 0 -
db.show("SELECT SUM(sztuk * cena) AS kontrola FROM pozycje"); // 205 = 175 + 30`) },
  },
  quiz: {
    1: Q('C', 'Które wiersze zostawia zwykły JOIN?', ['Wszystkie z lewej tabeli', 'Wszystkie z obu', 'Tylko te, które mają parę', 'Tylko te bez pary po drugiej stronie'], 'JOIN i INNER JOIN to dokładnie to samo.'),
    2: Q('C', 'Co robi LEFT JOIN?', ['Łączy tylko pierwszą kolumnę', 'Pomija wiersze bez pary', 'Zostawia wszystkie wiersze z lewej tabeli', 'Zostawia wszystkie wiersze z prawej tabeli'], 'Lewa to ta po FROM. Gdy brakuje pary, kolumny z prawej mają NULL.'),
    3: Q('D', 'Co robi RIGHT JOIN?', ['To samo co LEFT', 'Łączy od końca', 'Zostawia tylko pary', 'Zostawia wszystkie wiersze z prawej tabeli'], 'Większość osób zamienia tabele miejscami i pisze LEFT JOIN, bo łatwiej to czytać.'),
    4: Q('D', 'Co zostawia FULL JOIN?', ['Tylko pary', 'Tylko lewą tabelę', 'Każdy wiersz z każdym', 'Wszystko z obu tabel, także bez pary'], 'Przydaje się do porównania dwóch zbiorów, np. spisu z systemem.'),
    5: Q('A', 'Czy H2 zna FULL JOIN?', ['Nie, trzeba go zastąpić', 'Tak', 'Tylko w transakcji', 'Tak, ale wyłącznie z USING'], 'MySQL też go nie ma. PostgreSQL, Oracle i SQL Server mają.'),
    6: Q('B', 'Jak zastąpić FULL JOIN?', ['CROSS JOIN z DISTINCT', 'LEFT JOIN połączony z brakującymi z drugiej strony', 'Dwa razy JOIN', 'LEFT JOIN z dwoma warunkami po ON'], 'Druga część bierze wiersze z prawej tabeli, które nie mają pary.'),
    7: Q('B', 'LEFT JOIN UNION RIGHT JOIN. Czemu UNION, a nie UNION ALL?', ['Jest szybszy', 'Pary są w obu częściach i pojawiłyby się dwa razy', 'UNION ALL nie działa z JOIN', 'UNION sam sortuje wynik po kluczu'], 'Uwaga: UNION usunie też prawdziwe powtórki. Bezpieczniej: UNION ALL i w drugiej części tylko wiersze bez pary.'),
    8: Q('A', 'Co robi CROSS JOIN?', ['Łączy każdy wiersz z każdym', 'Łączy tabele na krzyż po kluczach', 'Usuwa powtórki', 'Łączy tylko wiersze o tym samym numerze'], 'Nie ma warunku ON. Przydaje się np. do wszystkich par rozmiar i kolor.'),
    9: Q('C', '3 rozmiary CROSS JOIN 4 kolory. Ile wierszy?', ['7', '4', '12', '3'], 'Każdy z trzech rozmiarów spotyka się z każdym z czterech kolorów: 3 × 4.'),
    10: Q('C', 'Co to jest self join?', ['JOIN bez warunku', 'JOIN w podzapytaniu', 'Złączenie tabeli z nią samą', 'JOIN wykonywany automatycznie przez bazę'], 'Np. pracownik i jego szef są w jednej tabeli. Potrzebne są dwie krótkie nazwy.'),
    11: S('A', 'Co zwróci zapytanie?', ['Ala 10, Ala 11, Ewa 12', 'Ala 10, Ewa 12', 'Ala 10, Olek NULL, Ewa 12', 'Ala 10, Ala 11, Ewa 12, NULL 13'], 'Ala ma dwa zamówienia, więc dwie pary. Olek i zamówienie 13 nie mają pary.', 'SELECT k.imie, z.nr FROM klienci k\nJOIN zamowienia z ON z.klient_id = k.id\nORDER BY z.nr', [kl, za]),
    12: S('A', 'Co zwróci zapytanie?', ['Ala 10, Ala 11, Olek NULL, Ewa 12', 'Ala 10, Ala 11, Ewa 12', 'Ala 10, Olek NULL, Ewa 12', 'Olek NULL'], 'Olek zostaje mimo braku zamówień, a numer jest pusty.', 'SELECT k.imie, z.nr FROM klienci k\nLEFT JOIN zamowienia z ON z.klient_id = k.id\nORDER BY k.id, z.nr', [kl, za]),
    13: S('B', 'Co zwróci zapytanie?', ['Ala, Ewa', 'Olek', 'Nic', 'Ala, Olek, Ewa'], 'Pusty numer zamówienia po LEFT JOIN znaczy: nie było pary.', 'SELECT k.imie FROM klienci k\nLEFT JOIN zamowienia z ON z.klient_id = k.id\nWHERE z.nr IS NULL', [kl, za]),
    14: S('C', 'Warunek na kwotę jest w ON. Co zwróci zapytanie?', ['Ala 10', 'Ala 10, Ala NULL, Ewa NULL', 'Ala 10, Olek NULL, Ewa NULL', 'Ala 10, Ala 11, Olek NULL, Ewa 12'], 'ON decyduje tylko, co dołączyć. Wszyscy klienci zostają.', 'SELECT k.imie, z.nr FROM klienci k\nLEFT JOIN zamowienia z ON z.klient_id = k.id AND z.kwota >= 40\nORDER BY k.id', [kl, za]),
    15: S('C', 'A teraz ten sam warunek w WHERE?', ['Ala 10, Olek NULL, Ewa NULL', 'Ala 10, Ala 11', 'Ala 10', 'Nic'], 'WHERE działa po złączeniu. Pusta kwota Olka nie spełnia >= 40, więc Olek znika.', 'SELECT k.imie, z.nr FROM klienci k\nLEFT JOIN zamowienia z ON z.klient_id = k.id\nWHERE z.kwota >= 40', [kl, za]),
    16: S('D', 'Brakuje warunku. Ile będzie wierszy?', ['3', '4', '7', '12'], 'Przecinek bez WHERE to CROSS JOIN: 3 klientów razy 4 zamówienia.', 'SELECT COUNT(*) FROM klienci k, zamowienia z', [kl, za]),
    17: S('A', 'Kto jest czyim szefem? Co zwróci zapytanie?', ['Jan Ola, Iga Ola, Leo Jan', 'Ola NULL, Jan Ola, Iga Ola, Leo Jan', 'Ola Jan, Ola Iga, Jan Leo', 'Leo Jan'], 'Ola nie ma szefa, a zwykły JOIN gubi wiersze bez pary.', 'SELECT p.imie, s.imie FROM osoby p\nJOIN osoby s ON s.id = p.szef_id\nORDER BY p.id', [os]),
    18: S('D', 'Pary osób z tym samym szefem. Co zwróci zapytanie?', ['Jan Iga, Iga Jan', 'Jan Jan, Jan Iga, Iga Jan, Iga Iga', 'Jan Leo', 'Jan Iga'], 'Warunek a.id < b.id usuwa pary z samym sobą i powtórki w odwrotnej kolejności.', 'SELECT a.imie, b.imie FROM osoby a\nJOIN osoby b ON a.szef_id = b.szef_id AND a.id < b.id', [os]),
    19: S('B', 'W obu tabelach są puste kody. Ile będzie par?', ['2', '1', '3', '0'], 'Pasuje tylko A. NULL nie równa się niczemu, nawet drugiemu NULL.', 'SELECT COUNT(*) FROM a JOIN b ON a.kod = b.kod', [tab('a', 'kod VARCHAR(5)', [['A'], [null]]), tab('b', 'kod VARCHAR(5)', [['A'], [null]])]),
    20: S('B', 'Klient ma 2 zamówienia i 3 adresy. Ile będzie wierszy?', ['5', '6', '3', '2'], 'Każde zamówienie łączy się z każdym adresem. Sumy z takiego wyniku będą zawyżone.', 'SELECT COUNT(*) FROM klienci k\nJOIN zam z ON z.klient_id = k.id\nJOIN adr a ON a.klient_id = k.id', [tab('klienci', 'id INT', [[1]]), tab('zam', 'nr INT, klient_id INT', [[10, 1], [11, 1]]), tab('adr', 'nr INT, klient_id INT', [[1, 1], [2, 1], [3, 1]])]),
    21: B('D', 'Obie tabele mają kolumnę id. Co się stanie?', ['Weźmie id z pierwszej', 'Pokaże oba', 'Pusty wynik', 'Błąd, nie wiadomo, o które id chodzi'], 'Baza nie zgaduje, nawet gdy obie wartości byłyby równe. Napisz k.id albo z.id.', "CREATE TABLE klienci (id INT, imie VARCHAR(20));\nCREATE TABLE zamowienia (id INT, klient_id INT);\nSELECT id FROM klienci k JOIN zamowienia z ON z.klient_id = k.id"),
    22: S('B', 'Drugi JOIN jest zwykły. Co zwróci zapytanie?', ['SQL Ala, Go NULL', 'SQL Ala', 'Go NULL', 'SQL Ala, Go Ala'], 'Go przeszło przez LEFT JOIN z pustym numerem studenta, ale następny JOIN nie znalazł mu pary.', 'SELECT k.nazwa, s.imie FROM kursy k\nLEFT JOIN zapisy z ON z.kurs_id = k.id\nJOIN studenci s ON s.id = z.student_id', [tab('kursy', 'id INT, nazwa VARCHAR(20)', [[1, 'SQL'], [2, 'Go']]), tab('zapisy', 'kurs_id INT, student_id INT', [[1, 7]]), tab('studenci', 'id INT, imie VARCHAR(20)', [[7, 'Ala']])]),
    23: S('D', 'Co zwróci zapytanie?', ['Ala 10, Ala 11, Ewa 12', 'Ala 10, Ala 11, Olek NULL, Ewa 12', 'NULL 13', 'Ala 10, Ala 11, Ewa 12, NULL 13'], 'Zamówienia są z prawej, więc zostają wszystkie, także 13 bez klienta.', 'SELECT k.imie, z.nr FROM klienci k\nRIGHT JOIN zamowienia z ON z.klient_id = k.id\nORDER BY z.nr', [kl, za]),
    24: S('D', 'Jaka cena obowiązywała w dniu zakupu?', ['60', '45, 60', 'Nic', '45'], 'W ON może stać też przedział. 30 kwietnia mieści się tylko w pierwszym.', 'SELECT c.cena FROM zakupy z JOIN ceny c\n    ON z.dzien >= c.od AND z.dzien < c.koniec', [tab('zakupy', 'dzien DATE', [['2026-04-30']]), tab('ceny', 'od DATE, koniec DATE, cena INT', [['2026-01-01', '2026-05-01', 45], ['2026-05-01', '2027-01-01', 60]])]),
    25: S('B', 'Kto coś kupił? Co zwróci zapytanie?', ['Ala, Ala, Ewa', 'Ala, Ewa', 'Olek', 'Ala'], 'EXISTS nie powiela Ali, choć ma dwa zamówienia. JOIN pokazałby ją dwa razy.', 'SELECT imie FROM klienci k WHERE EXISTS\n    (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)\nORDER BY id', [kl, za]),
    26: Q('D', 'Lista wszystkich klientów z liczbą zamówień, także zero. Co wybierzesz?', ['JOIN', 'CROSS JOIN', 'RIGHT JOIN od klientów', 'LEFT JOIN od klientów'], 'Zaczynasz od tabeli, której wiersze muszą zostać.'),
    27: Q('A', 'Do czego służy ON?', ['Mówi, które wiersze tworzą parę', 'Włącza złączenie', 'Wybiera kolumny', 'Sortuje pary przed pokazaniem wyniku'], 'Zwykle porównuje klucz obcy z kluczem głównym, np. z.klient_id = k.id.'),
    28: Q('A', 'Zwykły JOIN: warunek w ON czy WHERE. Różnica w wyniku?', ['Żadna', 'W ON jest dwa razy szybciej', 'W WHERE znikają wiersze', 'W ON zostają wiersze bez pary'], 'Różnica pojawia się przy LEFT JOIN. Dla czytelności: łączenie w ON, filtr w WHERE.'),
    29: Q('C', 'LEFT JOIN zamówień i WHERE z.dzien >= ?. Co się psuje?', ['Nic', 'Sortowanie', 'Znikają klienci bez zamówień', 'Pojawiają się cudze zamówienia'], 'NULL nie spełnia warunku. Przenieś go do ON.'),
    30: Q('B', 'Który warunek w WHERE jest zgodny z LEFT JOIN?', ["z.stan = 'nowe'", 'z.nr IS NULL', 'z.kwota > 0', "z.stan <> 'nowe'"], 'Szuka wierszy bez pary. Pozostałe usuwają puste zamówienia.'),
    31: Q('B', 'Po dołączeniu tabeli liczba wierszy wzrosła. Co to znaczy?', ['Błąd bazy', 'Do niektórych wierszy pasuje kilka', 'Tabela ma za dużo kolumn', 'Użyto LEFT zamiast zwykłego JOIN'], 'Dla listy pozycji to dobrze. Dla sumy zamówień źle.'),
    32: Q('B', 'Po dołączeniu tabeli wierszy jest mniej. Co to znaczy?', ['Baza usunęła dane', 'Część wierszy nie ma pary', 'Są powtórki', 'Kolumny mają różne typy danych'], 'Zwykły JOIN je odrzuca bez żadnego ostrzeżenia. Jeśli mają zostać, użyj LEFT JOIN.'),
    33: Q('A', 'Zamówienia i klienci: do jednego zamówienia pasuje najwyżej jeden klient. Czy JOIN powieli zamówienia?', ['Nie', 'Tak', 'Tylko gdy klient ma dwa adresy', 'Tak, tyle razy, ile jest klientów'], 'Złączenie w stronę klucza głównego nie zwiększa liczby wierszy.'),
    34: Q('C', 'DISTINCT usunął powtórki po JOIN. Czemu to podejrzane?', ['DISTINCT jest zakazany', 'Zmienia kolejność', 'Ukrywa skutek, a nie przyczynę', 'Usuwa także kolumny z drugiej tabeli'], 'Może chodziło o EXISTS albo brakuje części warunku ON.'),
    35: Q('D', 'Klucz obcy składa się z dwóch kolumn, a w ON jest jedna. Skutek?', ['Błąd składni', 'Pusty wynik', 'Nic', 'Za dużo par'], 'Pasują wiersze zgodne tylko w połowie klucza. Dopisz drugą kolumnę przez AND.'),
    36: Q('A', 'Na czym polega problem N+1?', ['Jedno zapytanie o listę i po jednym dla każdego wiersza', 'Za dużo kolumn', 'O jeden wiersz za dużo', 'Tabela ma więcej niż jeden klucz'], '100 zamówień to 101 zapytań. Jeden JOIN załatwia sprawę.'),
    37: Q('C', 'Jak w JPA uniknąć N+1 przy zamówieniach z klientem?', ['Więcej wątków', 'FetchType.EAGER wszędzie', 'JOIN FETCH lub @EntityGraph', 'Wywołać findAll() dwa razy z rzędu'], 'Jedno zapytanie pobiera oba obiekty. EAGER często tylko ukrywa dodatkowe zapytania.'),
    38: Q('C', 'JOIN FETCH dwóch list naraz (zamówienia i adresy). Co się dzieje?', ['Jest najszybciej', 'Listy będą puste', 'Wiersze mnożą się przez siebie', 'Hibernate pobierze tylko pierwszą listę'], '10 zamówień i 5 adresów to 50 wierszy na klienta. Pobierz listy osobnymi zapytaniami.'),
    39: Q('D', 'JOIN FETCH kolekcji i stronicowanie w Hibernate. Jaki kłopot?', ['Żaden', 'Strony są puste', 'Znika sortowanie', 'Pobiera wszystko i stronicuje w pamięci'], 'LIMIT dotyczyłby wierszy, a nie zamówień. Najpierw pobierz stronę id, potem dane.'),
    40: Q('A', 'Która kolumna najbardziej potrzebuje indeksu przy łączeniu klientów z ich zamówieniami?', ['zamowienia.klient_id', 'klienci.imie', 'zamowienia.kwota', 'klienci.id, bo klucz główny go nie ma'], 'Klucz główny ma indeks od razu. Klucz obcy w PostgreSQL i Oracle już nie.'),
    41: Q('A', 'Co to jest hash join?', ['Baza buduje mapę z mniejszej tabeli i szuka w niej par', 'Złączenie po haśle', 'Złączenie bez warunku', 'Złączenie, które szyfruje wspólną kolumnę'], 'Dobry dla dużych tabel i warunku ze znakiem =.'),
    42: Q('A', 'Co to jest nested loop?', ['Dla każdego wiersza z jednej tabeli szukanie w drugiej', 'Zapytanie w pętli Javy', 'Nieskończone zapytanie', 'Złączenie tabeli z nią samą na wielu poziomach'], 'Świetny dla kilku wierszy i indeksu. Dla dużych tabel bez indeksu bardzo wolny.'),
    43: Q('C', 'Kolejność tabel w JOIN i szybkość. Co jest prawdą?', ['Mniejsza zawsze pierwsza', 'Większa zawsze pierwsza', 'Przy zwykłym JOIN kolejność zwykle wybiera baza', 'Baza zawsze idzie dokładnie tak, jak napisano'], 'Potrzebuje do tego świeżych statystyk. Przy LEFT JOIN kolejność ma znaczenie dla wyniku.'),
    44: Q('B', 'Plan zapytania pokazuje, że baza spodziewa się 1 wiersza, a jest 500 000. Co pomoże?', ['Restart', 'Odświeżenie statystyk: ANALYZE', 'Więcej kolumn', 'Zamiana JOIN na przecinek'], 'Na złej prognozie baza wybiera zły sposób łączenia.'),
    45: Q('A', 'Kolumny w ON mają różne typy: INT i VARCHAR. Co grozi?', ['Zamiana typów wyłączy indeks albo da błąd', 'Nic', 'Baza zmieni typ kolumny', 'Pary dobiorą się losowo'], 'Klucz obcy powinien mieć ten sam typ co główny.'),
    46: Q('C', 'NATURAL JOIN. Czemu go unikać?', ['Jest wolny', 'Nie działa w PostgreSQL', 'Nowa wspólna nazwa kolumny zmieni wynik', 'Zawsze zwraca każdy wiersz z każdym'], 'Wystarczy dodać „utworzono” do obu tabel i pary znikną, bez błędu.'),
    47: Q('C', 'Co znaczy USING (klient_id)?', ['Użyj tylko tej kolumny', 'Użyj indeksu', 'Połącz po kolumnie o tej nazwie w obu tabelach', 'Dołącz tabelę o nazwie klient_id'], 'To skrót od ON a.klient_id = b.klient_id. W wyniku ta kolumna jest tylko raz.'),
    48: Q('B', 'Stary zapis FROM a, b WHERE a.id = b.a_id. Główna wada?', ['Nie działa', 'Łatwo zgubić warunek wśród filtrów', 'Jest wolniejszy', 'Zwraca kolumny w odwrotnej kolejności'], 'Nie zapisze też LEFT JOIN w standardowy sposób.'),
    49: Q('C', 'Klienci z zamówieniem ponad 100 zł, bez danych zamówienia. Co wybierzesz?', ['JOIN', 'CROSS JOIN', 'EXISTS', 'LEFT JOIN i WHERE nr IS NULL'], 'Pytasz „czy jest?”, więc nikt się nie powtórzy.'),
    50: Q('C', 'Zamówienie bez klienta, bo konto usunięto. Co pokaże lista z JOIN?', ['„NULL”', 'Pusty napis', 'Tego zamówienia nie będzie', 'Zamówienie z pierwszym klientem'], 'Użyj LEFT JOIN i pokaż „konto usunięte”.'),
    51: Q('B', 'Pracownik, szef i szef szefa. Ile razy tabela wystąpi w zapytaniu?', ['Raz', 'Trzy', 'Dwa', 'Tyle, ilu jest pracowników'], 'Każdy poziom to osobne dołączenie z inną krótką nazwą.'),
    52: Q('C', 'Drzewo o nieznanej głębokości. Czym je odczytać?', ['Dziesięcioma JOIN', 'CROSS JOIN', 'WITH RECURSIVE', 'LEFT JOIN z DISTINCT'], 'Zapytanie samo dołącza następny poziom, aż zabraknie dzieci.'),
    53: Q('C', 'W drzewie ktoś jest przypadkiem szefem własnego szefa. Co z WITH RECURSIVE?', ['Pominie go', 'Zgłosi czytelny błąd', 'Będzie się kręcić bez końca', 'Pokaże każdą osobę dokładnie raz'], 'Dodaj limit poziomu albo zapamiętuj ścieżkę. PostgreSQL 14+ ma CYCLE.'),
    54: Q('B', 'Które złączenie zbuduje pełny grafik: dni i zmiany?', ['JOIN', 'CROSS JOIN', 'LEFT JOIN', 'FULL JOIN z warunkiem na dzień'], 'Potem LEFT JOIN dyżurów pokaże, co jest nieobsadzone.'),
    55: Q('A', 'Pary osób z jednego miasta. Po co warunek a.id < b.id?', ['Usuwa pary z samym sobą i powtórki', 'Sortuje', 'Przyspiesza', 'Wybiera tylko starsze osoby'], 'Z a.id <> b.id każda para byłaby dwa razy.'),
    56: Q('A', 'Co kupowano razem z kaloszami? Jak to policzyć?', ['Pozycje złączone z pozycjami po numerze zamówienia', 'CROSS JOIN produktów', 'GROUP BY produkt', 'LEFT JOIN klientów do produktów'], 'Jedna strona to kalosze, druga to pozostałe produkty tego zamówienia.'),
    57: Q('D', 'Ostatnie zamówienie obok każdego klienta. Co dołączysz?', ['Wszystkie zamówienia i LIMIT 1', 'MAX(kwota)', 'CROSS JOIN', 'Ponumerowane zamówienia z warunkiem lp = 1 w ON'], 'W PostgreSQL może to być też LEFT JOIN LATERAL … LIMIT 1.'),
    58: Q('D', 'Co pozwala robić LATERAL w PostgreSQL?', ['Łączyć bazy', 'Szybciej sortować', 'Pomijać ON', 'Użyć w podzapytaniu kolumn z tabeli po lewej'], 'Np. „trzy ostatnie zamówienia każdego klienta”. SQL Server ma do tego APPLY.'),
    59: Q('A', 'LEFT JOIN klienci: co znaczy k.imie IS NULL, gdy imię może być puste?', ['Nie wiadomo: brak pary albo puste imię', 'Zawsze brak pary', 'Zawsze puste imię', 'Błąd w danych klienta'], 'Do sprawdzania pary używaj klucza głównego: k.id IS NULL.'),
    60: Q('D', 'Porównujesz dwa pliki z cenami. Które wiersze wymagają uwagi?', ['Tylko pary', 'Tylko lewe', 'Tylko prawe', 'Bez pary oraz pary z różną ceną'], 'IS DISTINCT FROM wychwyci je razem, także gdy jedna strona jest pusta.'),
    61: Q('B', 'Łączysz po e-mailu z dwóch systemów, a wynik jest pusty. Co sprawdzisz?', ['Indeks', 'Wielkość liter i spacje', 'LIMIT', 'Kolejność tabel w FROM'], 'Oczyść oba adresy tak samo, np. LOWER(TRIM(…)).'),
    62: Q('B', 'Łączysz osoby po imieniu i nazwisku. Czemu to ryzykowne?', ['Jest wolne', 'Dwie różne osoby mogą nazywać się tak samo', 'Tekstów nie można łączyć', 'Imię i nazwisko są w dwóch kolumnach'], 'Łącz po numerze lub innym pewnym kluczu.'),
    63: Q('A', 'Ile warunków łączących potrzeba dla 5 tabel?', ['Co najmniej 4', '5', '1', 'Co najwyżej 3'], 'Każda dołączana tabela potrzebuje swojego. Brak jednego mnoży wiersze.'),
    64: Q('C', 'Zapytanie łączy 12 tabel. Co jest rozsądne?', ['Dodać DISTINCT', 'Rozbić na 12 zapytań w pętli', 'Sprawdzić, czy wszystkie są potrzebne', 'Zamienić wszystkie na LEFT JOIN'], 'Potem budować po jednej i patrzeć na liczbę wierszy.'),
    65: Q('C', 'Wszędzie LEFT JOIN „na wszelki wypadek”. Wada?', ['Błędy składni', 'Mniej wierszy', 'Nie widać, co musi istnieć, i baza ma mniej swobody', 'Kolumny z prawej są zawsze puste'], 'Użyj JOIN, gdy para jest pewna, np. klucz obcy z NOT NULL.'),
    66: Q('A', 'Cena na fakturze: z tabeli produktów czy z pozycji zamówienia?', ['Z pozycji, bo produkt mógł podrożeć', 'Z produktów', 'Obojętnie', 'Średnia z obu tabel'], 'JOIN z produktami da nazwę, ale cenę trzeba zapisać w chwili zakupu.'),
    67: Q('D', 'SELECT * z dwóch tabel z kolumną id. Co odda rows.getInt("id")?', ['Oba', 'Błąd', 'Większe', 'Pierwsze z nich'], 'Nadaj nazwy: k.id AS klient_id, z.id AS zamowienie_id.'),
    68: Q('D', 'Wynik LEFT JOIN w Javie: klient i lista zamówień. Jak nie zrobić zamówienia z samych pustych pól?', ['DISTINCT', 'getInt', 'Usunąć klientów', 'Sprawdzić, czy numer zamówienia jest null'], 'getInt zwróciłby 0 i powstałoby zamówienie numer 0.'),
    69: Q('C', 'Klient powtarza się w wyniku tyle razy, ile ma zamówień. Jak zebrać go w jeden obiekt?', ['LIMIT 1', 'Wziąć ostatni wiersz', 'Mapa po id klienta', 'Dodać do bazy kolumnę z listą'], 'computeIfAbsent tworzy klienta raz, a potem dopisujesz zamówienia.'),
    70: Q('C', 'Zliczasz zamówienia i adresy klienta jednym zapytaniem. Najpewniejszy sposób?', ['Dwa JOIN i COUNT(*)', 'SUM(DISTINCT)', 'Dwa podzapytania, każde z jednym wierszem na klienta', 'CROSS JOIN i dzielenie wyniku'], 'Do klienta pasuje wtedy najwyżej jeden wiersz z każdej strony, więc nic się nie pomnoży.'),
    71: Q('D', 'COUNT(DISTINCT z.nr) po dwóch JOIN daje dobrą liczbę. Czemu nie SUM(DISTINCT z.kwota)?', ['DISTINCT nie działa z SUM', 'Jest za wolne', 'Kwoty to nie liczby', 'Dwa zamówienia mogą mieć tę samą kwotę'], 'Numer jest niepowtarzalny, a kwota nie.'),
    72: Q('D', 'Usuwanie: zamówienia klientów z Opola. Przenośny zapis?', ['DELETE JOIN', 'DELETE FROM zamowienia, klienci', 'TRUNCATE … JOIN', 'DELETE … WHERE klient_id IN (SELECT …)'], 'PostgreSQL ma USING, a MySQL DELETE z JOIN.'),
    73: Q('A', 'Czy przed UPDATE opartym na złączeniu warto zrobić SELECT z tym samym złączeniem?', ['Tak, pokaże, które i ile wierszy się zmieni', 'Nie', 'Tylko w MySQL', 'Nie, bo złączenie zmieni dane'], 'Powielone wiersze oznaczają, że nowa wartość będzie przypadkowa.'),
    74: Q('C', 'Tabele leżą w dwóch różnych bazach na dwóch serwerach. Jak je połączyć?', ['Zwykłym JOIN', 'Nie da się nigdy', 'Pobrać obie części i złączyć w aplikacji', 'Wystarczy podać oba adresy w ON'], 'PostgreSQL ma też foreign tables, ale bywają wolne.'),
    75: Q('B', 'Mikrousługi: zamówienia i klienci w osobnych bazach. Skąd imię na liście zamówień?', ['Z JOIN', 'Z jednego zapytania o wiele id albo z zapisanej kopii', 'Z osobnego zapytania na każdy wiersz', 'Z adresu strony użytkownika'], 'Pytanie o każdego klienta osobno to znowu N+1, tylko przez sieć.'),
    76: Q('B', 'Klucz obcy istnieje i jest NOT NULL. Czy JOIN z tabelą główną może zgubić wiersz?', ['Tak, często', 'Nie, para zawsze istnieje', 'Tylko w nocy', 'Tak, gdy w tabeli brakuje indeksu'], 'Dlatego zwykły JOIN jest wtedy bezpieczny i jasny.'),
    77: Q('A', 'Czy JOIN wymaga klucza obcego w bazie?', ['Nie, wystarczy warunek ON', 'Tak', 'Tylko LEFT JOIN', 'Tak, razem z indeksem unikalnym'], 'Klucz obcy pilnuje danych. Złączyć można po dowolnych kolumnach.'),
    78: Q('D', 'Trzeba dobrać stawkę podatku ważną w dniu faktury. Jaki warunek w ON?', ['Kraj', 'Data równa dacie', 'Największa stawka', 'Kraj oraz dzień w przedziale od–do'], 'Bez daty dostaniesz wszystkie stawki z historii.'),
    79: Q('C', 'Przedziały w cenniku nachodzą na siebie o jeden dzień. Co zrobi JOIN?', ['Weźmie nowszy', 'Zgłosi błąd', 'Da dwa wiersze dla tego dnia', 'Pominie ten dzień w wyniku'], 'Zapisuj koniec jako dzień „bez niego” i pilnuj granic.'),
    80: Q('D', 'Filtr na kraj klienta przy LEFT JOIN od klientów. Gdzie go dać?', ['Do ON', 'Obojętnie', 'Do SELECT', 'Do WHERE, bo dotyczy lewej tabeli'], 'W ON klienci z innych krajów zostaliby na liście, tylko bez zamówień.'),
    81: Q('A', 'LEFT JOIN … ON z.klient_id = k.id AND k.kraj = \'PL\'. Co z klientem z Czech?', ['Zostanie z pustym zamówieniem', 'Zniknie', 'Błąd', 'Zostanie razem ze swoimi zamówieniami'], 'ON nigdy nie usuwa wierszy z lewej tabeli.'),
    82: Q('B', 'Zapytanie z LEFT JOIN zwraca tysiąc wierszy, a klientów jest 200. Skąd reszta?', ['Z pamięci', 'Niektórzy mają po kilka zamówień', 'Z usuniętych klientów', 'Z klientów, którzy nic nie kupili'], 'LEFT JOIN gwarantuje co najmniej jeden wiersz na klienta, a nie dokładnie jeden.'),
    83: Q('D', 'Test JOIN: jakie dane przygotować?', ['Jednego klienta', 'Tysiąc losowych', 'Tylko pary', 'Klienta z 0, 1 i 2 zamówieniami oraz zamówienie bez klienta'], 'Cztery przypadki pokazują zgubione i powielone wiersze.'),
    84: Q('A', 'Widok zamowienia_z_klientem ukrywa JOIN. Zaleta?', ['Warunek łączenia jest w jednym miejscu', 'Dane są zapisane dwa razy', 'Nie potrzeba indeksów', 'Zapytanie zawsze działa szybciej'], 'Zwykły widok niczego nie przyspiesza. Oszczędza powtarzania i pomyłek.'),
    85: Q('B', 'Dołączasz tabelę tylko po to, by sprawdzić, że wiersz istnieje, a klucz obcy już tego pilnuje. Co zrobić?', ['Zostawić na szczęście', 'Usunąć ten JOIN', 'Zamienić na CROSS JOIN', 'Dodać do niego DISTINCT'], 'Mniej pracy dla bazy i mniej czytania dla ludzi.'),
    86: Q('A', 'Co znaczy „tabela sterująca” w LEFT JOIN?', ['Ta, której wiersze muszą zostać', 'Ta z największą liczbą kolumn', 'Ta z indeksem', 'Ta, którą baza czyta jako ostatnią'], 'Stawiasz ją po FROM, a pozostałe tylko dopisują do niej kolumny lub NULL.'),
    87: Q('D', 'Trzy zapytania po 1 ms czy jeden wielki JOIN na 3 s?', ['Zawsze jeden JOIN', 'Zawsze trzy', 'Zależy od liczby kolumn', 'Trzy zapytania, bo liczy się pomiar'], 'Zasada „jedno zapytanie” dotyczy pętli. Kilka małych, stałych zapytań jest w porządku.'),
    88: Q('A', 'IN (SELECT klient_id …) a JOIN. Który może powtórzyć klienta?', ['JOIN', 'IN', 'Oba', 'Żaden, bo klient ma klucz główny'], 'IN sprawdza obecność na liście, więc zachowuje się jak EXISTS.'),
    89: Q('B', 'W produkcji zapytanie zwróciło 40 mln wierszy zamiast 4000. Pierwsze podejrzenie?', ['Awaria dysku', 'Brak lub zły warunek w ON', 'Zły typ daty', 'Zbyt krótka nazwa tabeli'], 'Sprawdź, czy każda tabela jest połączona i to po właściwej kolumnie.'),
    90: Q('B', 'ON z.klient_id = z.klient_id (literówka). Co się stanie?', ['Błąd', 'Prawie każdy z każdym', 'Pusty wynik', 'Baza sama poprawi nazwę tabeli'], 'Kolumna równa się sama sobie zawsze, gdy nie jest pusta.'),
    91: Q('D', 'Rekrutacja: „INNER a LEFT JOIN?”', ['LEFT jest szybszy', 'INNER łączy więcej tabel', 'To samo', 'INNER zostawia pary, LEFT także wiersze lewej bez pary'], 'Dodaj przykład: klient bez zamówień jest w LEFT, a w INNER go nie ma.'),
    92: Q('A', 'Rekrutacja: „ON czy WHERE przy LEFT JOIN?”', ['ON decyduje, co dołączyć, WHERE usuwa gotowe wiersze', 'Bez różnicy', 'WHERE jest starsze', 'ON jest tylko dla kluczy głównych'], 'Pokaż na warunku z kwotą, jak znika klient bez zamówień.'),
    93: Q('D', 'Rekrutacja: „znajdź klientów bez zamówień”.', ['JOIN i COUNT', 'WHERE zamowienia = 0', 'CROSS JOIN', 'LEFT JOIN … IS NULL albo NOT EXISTS'], 'Wspomnij, czemu NOT IN jest ryzykowne przy pustych numerach.'),
    94: Q('C', 'Które zdanie jest fałszywe?', ['CROSS JOIN nie ma warunku', 'LEFT JOIN zostawia wiersze bez pary', 'NULL pasuje do NULL w ON', 'JOIN może powielić wiersze'], 'NULL = NULL daje „nie wiadomo”, więc pary nie ma.'),
    95: Q('D', 'Które złączenie nie zgubi żadnego zamówienia i pokaże klienta, jeśli jest?', ['klienci JOIN zamowienia', 'klienci LEFT JOIN zamowienia', 'klienci CROSS JOIN zamowienia', 'zamowienia LEFT JOIN klienci'], 'Zamówienia stoją z lewej, więc zostają wszystkie.'),
    96: Q('D', '„Na liście brakuje nowych klientów”. Czego szukasz?', ['Złego sortowania', 'Braku indeksu', 'Zbyt długich imion', 'JOIN z zamówieniami zamiast LEFT JOIN'], 'Nowi jeszcze nic nie kupili, więc nie mają pary.'),
    97: Q('B', '„Lista 50 zamówień ładuje się 2 sekundy, a w logu jest 51 zapytań”. Co robisz?', ['Zwiększam pulę połączeń', 'Dołączam klienta w pierwszym zapytaniu', 'Zmniejszam listę do pięciu', 'Uruchamiam zapytania w 50 wątkach'], 'To N+1. Szybszy serwer tylko trochę to zamaskuje.'),
    98: Q('B', 'Ułóż pracę nad dużym zapytaniem.', ['Wszystkie JOIN, potem DISTINCT', 'Tabela główna, jedno złączenie, liczba wierszy, następne', 'LIMIT, WHERE, JOIN', 'SELECT *, a potem usuwanie złych wierszy w Javie'], 'Błąd widać od razu przy złączeniu, które go wprowadziło.'),
    99: Q('B', 'Co wybierzesz do „wszystkie rozmiary i kolory, których jeszcze nie mamy”?', ['JOIN po nazwie', 'CROSS JOIN i NOT EXISTS', 'LEFT JOIN rozmiarów z kolorami', 'FULL JOIN rozmiarów z kolorami po id'], 'Najpierw wszystkie pary, potem odejmujesz istniejące.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['LEFT JOIN jest zawsze lepszy', 'Im więcej tabel, tym dokładniej', 'Wiesz, kto ma zostać, i liczysz wiersze po każdym złączeniu', 'Złączenia najlepiej robić w pętli'], 'Te dwa nawyki łapią zarówno zgubione, jak i powielone dane.'),
  },
  grafiki: [
    { plik: 'q-pary', pytania: [1, 2, 11, 12, 31], svg: ['tabele', { title: 'klienci LEFT JOIN zamowienia ON z.klient_id = k.id',
      alt: 'Ala ma dwa zamówienia, więc daje dwa wiersze. Olek nie ma pary i dostaje NULL. Ewa ma jedno zamówienie.',
      tables: [{ name: 'klienci', cols: ['id', 'imie'], rows: [[1, 'Ala'], [2, 'Olek'], [3, 'Ewa']], mark: { 0: 'net', 1: 'host', 2: 'ok' } }, { name: 'zamowienia', cols: ['nr', 'klient_id'], rows: [[10, 1], [11, 1], [12, 3]], mark: { 0: 'net', 1: 'net', 2: 'ok' } }, { name: 'wynik', cols: ['imie', 'nr'], rows: [['Ala', 10], ['Ala', 11], ['Olek', 'NULL'], ['Ewa', 12]], mark: { 0: 'net', 1: 'net', 2: 'host', 3: 'ok' }, tone: 'vio' }], note: 'Zwykły JOIN dałby to samo, tylko bez wiersza Olka.' }] },
    { plik: 'q-kazdy', pytania: [8, 9, 16, 89], svg: ['tabele', { title: 'Bez warunku każdy spotyka każdego',
      alt: 'Trzech klientów i cztery zamówienia dają 12 wierszy. Tysiąc i tysiąc daje milion. Dziesięć tysięcy i sto tysięcy daje miliard.',
      tables: [{ name: 'FROM klienci, zamowienia', cols: ['klientów', 'zamówień', 'wierszy bez warunku', 'wierszy z ON'], rows: [['3', '4', '12', 'do 4'], ['1 000', '1 000', '1 000 000', 'do 1 000'], ['10 000', '100 000', '1 000 000 000', 'do 100 000']], cell: { '1,2': 'host', '2,2': 'no' } }], note: 'Na małych danych testowych błąd wygląda niewinnie.' }] },
    { plik: 'q-szef', pytania: [10, 17, 51], svg: ['tabele', { title: 'Jedna tabela użyta dwa razy: p i s',
      alt: 'Osoby: Ola bez szefa, Jan i Iga mają szefa 1, Leo ma szefa 2. Po złączeniu s.id = p.szef_id: Jan Ola, Iga Ola, Leo Jan.',
      tables: [{ name: 'osoby p', cols: ['imie', 'szef_id'], rows: [['Ola', 'NULL'], ['Jan', 1], ['Iga', 1], ['Leo', 2]], mark: { 0: 'brak' } }, { name: 'osoby s', cols: ['id', 'imie'], rows: [[1, 'Ola'], [2, 'Jan'], [3, 'Iga'], [4, 'Leo']] }, { name: 'JOIN', cols: ['p.imie', 's.imie'], rows: [['Jan', 'Ola'], ['Iga', 'Ola'], ['Leo', 'Jan']], tone: 'ok' }], note: 'Ola nie ma szefa, więc zostaje tylko przy LEFT JOIN.' }] },
    { plik: 'q-mnozenie', pytania: [20, 38, 70], svg: ['tabele', { title: '2 zamówienia i 3 adresy jednego klienta',
      alt: 'Każde z dwóch zamówień łączy się z każdym z trzech adresów. Powstaje sześć wierszy.',
      tables: [{ name: 'po dwóch JOIN', cols: ['zamówienie', 'adres'], rows: [[10, 'dom'], [10, 'praca'], [10, 'babcia'], [11, 'dom'], [11, 'praca'], [11, 'babcia']], mark: { 0: 'net', 1: 'net', 2: 'net', 3: 'host', 4: 'host', 5: 'host' } }, { name: 'co pokaże COUNT', cols: ['zapis', 'wynik'], rows: [['COUNT(z.nr)', 6], ['COUNT(DISTINCT z.nr)', 2], ['COUNT(DISTINCT a.id)', 3]], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok' }, tone: 'vio' }], arrow: 'policz', note: 'Zamówienia i adresy nie mają ze sobą związku, więc mnożą się przez siebie.' }] },
    { plik: 'q-n1', pytania: [36, 37, 97], svg: ['osCzasu', { title: 'Trzy zamówienia, imiona pobierane w pętli',
      alt: 'Aplikacja pyta o listę zamówień, a potem osobno o klienta każdego zamówienia. Dla trzech zamówień to cztery podróże do bazy.',
      actors: ['aplikacja', 'baza'], steps: [{ who: 0, text: 'lista?', tone: 'net' }, { who: 1, text: '3 wiersze', tone: 'ok' }, { who: 0, text: 'klient 1?', tone: 'no' }, { who: 0, text: 'klient 1?', tone: 'no' }, { who: 0, text: 'klient 3?', tone: 'no' }], note: 'Przy 50 zamówieniach jest 51 podróży. Jeden JOIN to jedna podróż.' }] },
  ],
};
