// 10/22 Stronicowanie: remisy, przesuwajace sie strony, jeden wiecej zamiast COUNT, keyset z remisami i kursorem, zlaczenia, eksport, Spring Page i Slice
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const BASE = `record Product(int id, String name, int price) {
    static Product from(ResultSet row) throws SQLException {
        return new Product(row.getInt("id"), row.getString("nazwa"), row.getInt("cena"));
    }
}

record Page<T>(List<T> items, int page, int size, long total) {
    int pages() {
        return (int) ((total + size - 1) / size); // zaokrąglenie w górę bez double
    }

    boolean hasNext() {
        return page < pages();
    }
}

static Page<Product> findPage(Connection connection, int page, int size) {
    if (page < 1 || size < 1 || size > 100) throw new IllegalArgumentException("strona od 1, rozmiar od 1 do 100");
    long offset = (page - 1L) * size; // long, żeby nie przekroczyć zakresu int
    List<Product> items = query(connection, "SELECT id, nazwa, cena FROM towary ORDER BY id LIMIT ? OFFSET ?", Product::from, size, offset);
    return new Page<>(items, page, size, number(connection, "SELECT COUNT(*) FROM towary"));
}

static List<Integer> ids(List<Product> products) {
    return products.stream().map(Product::id).toList();
}

static Connection open(int rows) throws SQLException { // ceny powtarzają się co 5 towarów
    Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
    run(connection, "CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT)");
    run(connection, "INSERT INTO towary SELECT x, 'towar ' || x, 10 * (1 + MOD(x, 5)) FROM SYSTEM_RANGE(1, ?)", rows);
    return connection;
}

`;
const KEY = `record Cursor(int price, int id) { // ostatni pokazany wiersz
}

static List<Product> after(Connection connection, Cursor cursor, int size) { // null = początek
    if (cursor == null) return query(connection, "SELECT id, nazwa, cena FROM towary ORDER BY cena, id LIMIT ?", Product::from, size);
    return query(connection, "SELECT id, nazwa, cena FROM towary WHERE (cena, id) > (?, ?) ORDER BY cena, id LIMIT ?", Product::from, cursor.price(), cursor.id(), size);
}

static Cursor last(List<Product> items) {
    return items.isEmpty() ? null : new Cursor(items.getLast().price(), items.getLast().id());
}

`;
const B = QUERY + BASE, K = B + KEY;
const X = (body, klocki = B, importy = []) => A(klocki, body, 'Exception', ['java.sql.*', ...importy]);
const five = [tab('towary', 'id INT, cena INT', [[1, 20], [2, 10], [3, 30], [4, 10], [5, 20]])];
const list = sql => `ResultSet row = connection.createStatement().executeQuery("${sql}");
List<Integer> ids = new ArrayList<>();
while (row.next()) ids.add(row.getInt(1));
System.out.println(ids);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sklep ma milion towarów, a ekran mieści dwadzieścia. Nauczysz się pobierać dane po kawałku, bez gubienia i powtarzania wierszy. Poznasz też sposób, który nie zwalnia na dalekich stronach.' },
    { naglowek: 'Paginacja: LIMIT, OFFSET i totalPages', nowyNaglowek: 'Dwa sposoby', tekst: '- **Numer strony:** `LIMIT 20 OFFSET 40`, czyli „pomiń 40, daj 20”. Można skoczyć do dowolnej strony.\n- **Od ostatniego wiersza (keyset):** `WHERE id > 60 LIMIT 20`, czyli „daj 20 następnych po numerze 60”. Zawsze szybkie, ale tylko dalej lub wstecz.\n\nOba potrzebują stałej kolejności, czyli `ORDER BY`.' },
    { naglowek: 'Paginacja jak strony wyników wyszukiwarki', nowyNaglowek: 'Jak książka i zakładka', tekst: '„Otwórz na stronie 300” wymaga przekartkowania, a gdy ktoś wyrwie kartkę z początku, numery się przesuną. Zakładka zawsze wskazuje miejsce, w którym skończyłeś. `OFFSET` to numer strony, a keyset to zakładka.' },
    { naglowek: 'LIMIT/OFFSET dla kolejnych stron', nowyNaglowek: 'Co pomija OFFSET', tekst: 'Strona 3 po 5 wierszy:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'OFFSET liczy wiersze od początku',
      alt: 'Dla strony trzeciej po pięć wierszy baza przechodzi piętnaście wierszy, a oddaje pięć. Dla strony dziesięciotysięcznej przechodzi pięćdziesiąt tysięcy.',
      tables: [{ name: 'size = 5', cols: ['strona', 'OFFSET', 'baza przejdzie', 'oddasz'], rows: [['1', '0', '5', '5'], ['3', '10', '15', '5'], ['10 000', '49 995', '50 000', '5'], ['keyset, dowolna', '—', '5', '5']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'no', '3,2': 'ok' } }], note: 'OFFSET = (strona − 1) · rozmiar. Keyset potrzebuje indeksu.' }] } },
    { naglowek: 'Podstawowe zapytanie z LIMIT/OFFSET', nowyNaglowek: 'Praktyka: jedna strona', tekst: 'Sprawdź parametry i ustal górny limit rozmiaru:', kod: `static List<Product> findPage(Connection connection, int page, int size) {
    if (page < 1 || size < 1 || size > 100) throw new IllegalArgumentException();
    long offset = (page - 1L) * size;
    return query(connection,
            "SELECT id, nazwa, cena FROM towary ORDER BY id LIMIT ? OFFSET ?",
            Product::from, size, offset);
}` },
    { naglowek: 'Metoda findPage i record Page<T>', nowyNaglowek: 'Praktyka: czy jest następna?', tekst: 'Liczenie wszystkich wierszy bywa drogie. Do przycisku „dalej” wystarczy poprosić o jeden wiersz więcej:', kod: `List<Product> rows = fetch(size + 1, offset);     // prosimy o 21
boolean hasNext = rows.size() > size;             // przyszło 21? jest coś dalej
List<Product> page = rows.subList(0, Math.min(size, rows.size()));` },
    { naglowek: 'Jak zbudować stronicowany wynik', nowyNaglowek: 'Praktyka: keyset z remisami', tekst: 'Ceny się powtarzają, więc zapamiętaj cenę i numer ostatniego wiersza:', kod: `SELECT id, nazwa, cena
FROM towary
WHERE (cena, id) > (20, 57)        -- ostatni pokazany: cena 20, numer 57
ORDER BY cena, id                  -- ta sama kolejność co w warunku
LIMIT 20;

CREATE INDEX towary_cena_id ON towary (cena, id);` },
    { naglowek: 'Koszt: dwa zapytania zamiast jednego', nowyNaglowek: 'Przesuwające się strony', tekst: 'Gdy ktoś doda wiersz na początku, `OFFSET` pokaże coś drugi raz:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Nowy wpis między stroną 1 a 2',
      alt: 'Lista od najnowszych: 9, 8, 7, 6. Po stronie 9, 8 ktoś dodał 10. Strona 2 z OFFSET pokazuje 8 drugi raz. Keyset idzie dalej od 8 i pokazuje 7, 6.',
      tables: [{ name: 'od najnowszych, po 2', cols: ['krok', 'OFFSET', 'keyset'], rows: [['strona 1', '9, 8', '9, 8'], ['ktoś dodaje 10', '10, 9, 8, 7, 6', '10, 9, 8, 7, 6'], ['strona 2', '8, 7', '7, 6']], cell: { '2,1': 'no', '2,2': 'ok' } }], note: 'Gdy ktoś usunie wiersz, OFFSET pominie jeden.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Data: `Pageable`, `Page` (z liczbą wszystkich) i `Slice` (tylko „czy jest dalej”).\n- API: `?page=2&size=20` albo `?after=abc&limit=20`.\n- Przewijanie bez końca: prawie zawsze keyset.\n- Rekrutacja: „czemu strona 50 000 działa wolno?”.' },
    { naglowek: 'Pułapka: paginacja bez ORDER BY', nowyNaglowek: 'Pułapki', tekst: '- Brak `ORDER BY`: baza może oddać wiersze w dowolnej kolejności.\n- Sortowanie po cenie z remisami: ten sam towar na dwóch stronach. Dodaj `id` na końcu.\n- Brak limitu: `size=1000000`.\n- `JOIN` z pozycjami: `LIMIT` liczy wiersze złączenia, a nie zamówienia.\n- Spring liczy strony od 0, a ludzie od 1.' },
    { naglowek: 'LIMIT/OFFSET bez ORDER BY', nowyNaglowek: 'Źle: kolejność z remisami', tekst: 'Sto towarów po 10 zł. Która dwudziestka jest pierwsza? Baza wybierze sama:', kod: `SELECT id, nazwa FROM towary
ORDER BY cena                 -- remisy w dowolnej kolejności
LIMIT 20 OFFSET 20;` },
    { naglowek: 'Poprawka: ORDER BY po jednoznacznej kolumnie', nowyNaglowek: 'Dobrze: numer rozstrzyga remis', tekst: 'Ostatnia kolumna sortowania ma być niepowtarzalna:', kod: `SELECT id, nazwa FROM towary
ORDER BY cena, id             -- zawsze ta sama kolejność
LIMIT 20 OFFSET 20;` },
    { naglowek: 'Kiedy paginować, a kiedy nie', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Panel administratora, kilka tysięcy wierszy, skok do strony 7: `OFFSET`.\n- Lista bez końca, duża tabela, API dla programów: keyset.\n- Krótki słownik, np. województwa: bez stron.\n- Eksport całości: czytanie strumieniem albo keyset w pętli, nigdy `OFFSET`.' },
    { naglowek: 'Podsumowanie', tekst: 'Zawsze sortuj, a na końcu dodaj `id`. Ogranicz rozmiar strony. `OFFSET` jest prosty i pozwala skakać. Keyset nie zwalnia i nie gubi wierszy, gdy tabela się zmienia.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Pobierz pierwsze 5 z 23 towarów.', hint: 'ORDER BY id LIMIT 5.', solution: X(`try (Connection connection = open(23)) {
    System.out.println(query(connection, "SELECT id FROM towary ORDER BY id LIMIT 5", row -> row.getInt(1)));
}`) },
    2: { prompt: 'Pobierz drugą i trzecią stronę. Policz OFFSET w pętli.', hint: '(strona − 1) · rozmiar.', solution: X(`try (Connection connection = open(23)) {
    for (int page = 2; page <= 3; page++) System.out.println("strona " + page + ": " + ids(findPage(connection, page, 5).items()));
}`) },
    3: { prompt: 'Policz strony dla 0, 1, 5, 6 i 23 wierszy po 5.', hint: '(total + size − 1) / size.', solution: X(`for (long total : new long[]{0, 1, 5, 6, 23}) System.out.println(total + " wierszy: stron " + new Page<>(List.of(), 1, 5, total).pages());`) },
    4: { prompt: 'Pokaż niepełną ostatnią stronę oraz stronę za końcem.', hint: 'Pusta lista to nie błąd.', solution: X(`try (Connection connection = open(23)) {
    for (int page : new int[]{5, 6}) {
        Page<Product> result = findPage(connection, page, 5);
        System.out.println(page + ": " + ids(result.items()) + ", stron " + result.pages() + ", dalej " + result.hasNext());
    }
}`) },
    5: { prompt: 'Odrzuć stronę 0, rozmiar 0 i rozmiar milion.', hint: 'IllegalArgumentException.', solution: X(`try (Connection connection = open(3)) {
    for (int[] bad : new int[][]{{0, 5}, {1, 0}, {1, 1_000_000}}) {
        try {
            findPage(connection, bad[0], bad[1]);
        } catch (IllegalArgumentException e) {
            System.out.println("odmowa: strona " + bad[0] + ", rozmiar " + bad[1]);
        }
    }
}`) },
    6: { prompt: 'Policz OFFSET dla strony 30 000 000 po 100 w int i w long.', hint: 'int przekroczy zakres.', solution: X(`int page = 30_000_000, size = 100;
System.out.println("int: " + (page - 1) * size); // błędna liczba
System.out.println("long: " + (page - 1L) * size);`) },
    7: { prompt: 'Zsumuj wszystkie strony i sprawdź, że każdy towar był dokładnie raz.', hint: 'Pętla do hasNext().', solution: X(`try (Connection connection = open(23)) {
    List<Integer> all = new ArrayList<>();
    Page<Product> page;
    int number = 1;
    do {
        page = findPage(connection, number++, 5);
        all.addAll(ids(page.items()));
    } while (page.hasNext());
    System.out.println("wierszy " + all.size() + ", różnych " + all.stream().distinct().count()); // 23, 23
}`) },
    8: { prompt: 'Zrób stronę bez COUNT: poproś o jeden wiersz więcej.', hint: 'LIMIT size + 1.', solution: X(`try (Connection connection = open(12)) {
    int size = 5;
    for (int page = 1; page <= 3; page++) {
        List<Product> rows = query(connection, "SELECT id, nazwa, cena FROM towary ORDER BY id LIMIT ? OFFSET ?", Product::from, size + 1, (page - 1L) * size);
        System.out.println(ids(rows.subList(0, Math.min(size, rows.size()))) + ", dalej " + (rows.size() > size));
    }
}`) },
    9: { prompt: 'Pobierz stronę i liczbę wszystkich jednym zapytaniem.', hint: 'COUNT(*) OVER ().', solution: X(`try (Connection connection = open(23)) {
    for (int offset : new int[]{5, 100}) System.out.println(query(connection, "SELECT id, COUNT(*) OVER () AS razem FROM towary ORDER BY id LIMIT 3 OFFSET ?",
            row -> row.getInt("id") + " z " + row.getInt("razem"), offset)); // za końcem nie ma wiersza, więc i liczby
}`) },
    10: { prompt: 'Posortuj po cenie z rozstrzygnięciem remisów. Sprawdź, że strony się nie nakładają.', hint: 'ORDER BY cena, id.', solution: X(`try (Connection connection = open(20)) {
    List<Integer> seen = new ArrayList<>();
    for (int offset = 0; offset < 20; offset += 4) seen.addAll(query(connection, "SELECT id FROM towary ORDER BY cena, id LIMIT 4 OFFSET ?", row -> row.getInt(1), offset));
    System.out.println("pierwsze: " + seen.subList(0, 6) + ", powtórek " + (seen.size() - seen.stream().distinct().count()));
}`) },
    11: { prompt: 'Pokaż przesunięcie: po pierwszej stronie ktoś dodaje najnowszy wpis.', hint: 'ORDER BY id DESC i OFFSET.', solution: X(`try (Connection connection = open(9)) {
    String sql = "SELECT id FROM towary ORDER BY id DESC LIMIT 2 OFFSET ?";
    System.out.println("strona 1: " + query(connection, sql, row -> row.getInt(1), 0));
    run(connection, "INSERT INTO towary VALUES (10, 'nowy', 5)");
    System.out.println("strona 2: " + query(connection, sql, row -> row.getInt(1), 2)); // 8 drugi raz
}`) },
    12: { prompt: 'Powtórz zadanie 11 z keyset. Wpis 8 nie może się powtórzyć.', hint: 'WHERE id < ostatni.', solution: X(`try (Connection connection = open(9)) {
    List<Integer> first = query(connection, "SELECT id FROM towary ORDER BY id DESC LIMIT 2", row -> row.getInt(1));
    run(connection, "INSERT INTO towary VALUES (10, 'nowy', 5)");
    System.out.println(first + " → " + query(connection, "SELECT id FROM towary WHERE id < ? ORDER BY id DESC LIMIT 2", row -> row.getInt(1), first.getLast())); // [7, 6]
}`) },
    13: { prompt: 'Usuń wiersz po pierwszej stronie. Który towar pominie OFFSET?', hint: 'Wszystko przesuwa się o jeden.', solution: X(`try (Connection connection = open(6)) {
    String sql = "SELECT id FROM towary ORDER BY id LIMIT 2 OFFSET ?";
    System.out.println("strona 1: " + query(connection, sql, row -> row.getInt(1), 0));
    run(connection, "DELETE FROM towary WHERE id = 1");
    System.out.println("strona 2: " + query(connection, sql, row -> row.getInt(1), 2)); // [4, 5], a 3 nikt nie zobaczył
}`) },
    14: { prompt: 'Przejdź całą tabelę przez keyset po cenie i numerze.', hint: 'Porównanie par: (cena, id) > (?, ?).', solution: X(`try (Connection connection = open(23)) {
    List<Integer> all = new ArrayList<>();
    Cursor cursor = null;
    int requests = 0;
    while (true) {
        List<Product> items = after(connection, cursor, 5);
        requests++;
        all.addAll(ids(items));
        if (items.size() < 5) break; // niepełna strona to koniec
        cursor = last(items);
    }
    System.out.println("wierszy " + all.size() + ", różnych " + all.stream().distinct().count() + ", próśb " + requests); // 23, 23, 5
}`, K) },
    15: { prompt: 'Zrób keyset tylko po cenie. Ile towarów zniknie?', hint: 'Remisy z ostatnią ceną przepadają.', solution: X(`try (Connection connection = open(20)) { // po 4 towary w każdej cenie
    List<Integer> seen = new ArrayList<>();
    int lastPrice = 0;
    while (true) {
        List<Product> items = query(connection, "SELECT id, nazwa, cena FROM towary WHERE cena > ? ORDER BY cena, id LIMIT 3", Product::from, lastPrice);
        if (items.isEmpty()) break;
        seen.addAll(ids(items));
        lastPrice = items.getLast().price();
    }
    System.out.println("zobaczono " + seen.size() + " z 20"); // 15
}`) },
    16: { prompt: 'Zapisz warunek z parami bez porównywania par, dla baz, które go nie znają.', hint: 'cena > ? OR (cena = ? AND id > ?).', solution: X(`try (Connection connection = open(20)) {
    Cursor cursor = new Cursor(20, 6);
    List<Integer> other = query(connection, "SELECT id FROM towary WHERE cena > ? OR (cena = ? AND id > ?) ORDER BY cena, id LIMIT 4", row -> row.getInt(1), cursor.price(), cursor.price(), cursor.id());
    System.out.println(other + ", to samo co pary: " + other.equals(ids(after(connection, cursor, 4))));
}`, K) },
    17: { prompt: 'Dodaj przejście wstecz: strona przed danym wierszem.', hint: 'Odwróć warunek i sortowanie, a potem listę.', solution: X(`try (Connection connection = open(20)) {
    List<Product> first = after(connection, null, 4), second = after(connection, last(first), 4);
    Product start = second.getFirst();
    List<Integer> back = query(connection, "SELECT id FROM towary WHERE (cena, id) < (?, ?) ORDER BY cena DESC, id DESC LIMIT 4", row -> row.getInt(1), start.price(), start.id()).reversed();
    System.out.println(back + ", to pierwsza strona: " + back.equals(ids(first)));
}`, K) },
    18: { prompt: 'Zamień kursor na tekst do adresu i odczytaj go z powrotem. Odrzuć zepsuty.', hint: 'Base64.getUrlEncoder().', solution: X(`String text = encode(new Cursor(20, 57));
System.out.println(text + " → " + decode(text));
try {
    decode("zepsuty!");
} catch (IllegalArgumentException e) {
    System.out.println("zły kursor: odpowiedz kodem 400");
}`, K + `static String encode(Cursor cursor) {
    return Base64.getUrlEncoder().withoutPadding().encodeToString((cursor.price() + ":" + cursor.id()).getBytes(StandardCharsets.UTF_8));
}

static Cursor decode(String text) {
    String[] parts = new String(Base64.getUrlDecoder().decode(text), StandardCharsets.UTF_8).split(":");
    if (parts.length != 2) throw new IllegalArgumentException("zły kursor");
    return new Cursor(Integer.parseInt(parts[0]), Integer.parseInt(parts[1])); // wartości i tak idą jako parametry
}

`, ['java.util.Base64', 'java.nio.charset.StandardCharsets']) },
    19: { prompt: 'Porównaj czas dalekiej strony: OFFSET i keyset na 300 000 wierszy.', hint: 'Za każdym razem inny parametr. H2 pamięta wynik ostatniego takiego samego zapytania.', solution: X(`try (Connection connection = open(300_000)) {
    long far = best(i -> query(connection, "SELECT id FROM towary ORDER BY id LIMIT 20 OFFSET ?", row -> row.getInt(1), 299_000 + i));
    long key = best(i -> query(connection, "SELECT id FROM towary WHERE id > ? ORDER BY id LIMIT 20", row -> row.getInt(1), 299_000 + i));
    System.err.println("OFFSET " + far / 1000 + " µs, keyset " + key / 1000 + " µs"); // liczby zależą od komputera
    System.out.println("keyset co najmniej 5 razy szybszy: " + (far > 5 * key));
}`, B + `static long best(IntConsumer work) {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 10; i++) {
        long start = System.nanoTime();
        work.accept(i); // inny parametr, inaczej zmierzysz zapamiętany wynik
        best = Math.min(best, System.nanoTime() - start);
    }
    return best;
}

`, ['java.util.function.IntConsumer']) },
    20: { prompt: 'Zamówienia z pozycjami: pokaż, że LIMIT po JOIN liczy złe wiersze. Popraw.', hint: 'Najpierw strona zamówień, potem JOIN.', solution: X(`try (Connection connection = open(1)) {
    run(connection, "CREATE TABLE zamowienia (id INT PRIMARY KEY)");
    run(connection, "CREATE TABLE pozycje (zamowienie INT, towar VARCHAR(10))");
    run(connection, "INSERT INTO zamowienia VALUES (1), (2), (3)");
    run(connection, "INSERT INTO pozycje VALUES (1, 'a'), (1, 'b'), (1, 'c'), (2, 'd'), (3, 'e')");
    System.out.println("źle: " + query(connection, "SELECT z.id FROM zamowienia z JOIN pozycje p ON p.zamowienie = z.id ORDER BY z.id, p.towar LIMIT 2", row -> row.getInt(1))); // [1, 1]
    System.out.println("dobrze: " + query(connection, "SELECT z.id, p.towar FROM (SELECT id FROM zamowienia ORDER BY id LIMIT 2) z LEFT JOIN pozycje p ON p.zamowienie = z.id ORDER BY z.id, p.towar",
            row -> row.getInt(1) + row.getString(2))); // zamówienia 1 i 2 w całości
}`) },
    21: { prompt: 'Dodaj filtr ceny. Ten sam warunek musi być w liście i w COUNT.', hint: 'Jeden wspólny fragment WHERE.', solution: X(`try (Connection connection = open(23)) {
    String where = " FROM towary WHERE cena <= ?";
    List<Integer> items = query(connection, "SELECT id" + where + " ORDER BY id LIMIT 3 OFFSET 3", row -> row.getInt(1), 20);
    System.out.println(items + " z " + number(connection, "SELECT COUNT(*)" + where, 20)); // nie z 23
}`) },
    22: { prompt: 'Ogranicz liczenie: pokaż „ponad 100” zamiast dokładnej liczby.', hint: 'COUNT z podzapytania z LIMIT 101.', solution: X(`for (int rows : new int[]{40, 5000}) {
    try (Connection connection = open(rows)) {
        long counted = number(connection, "SELECT COUNT(*) FROM (SELECT 1 FROM towary LIMIT 101) t"); // baza przerwie po 101
        System.out.println(counted > 100 ? "ponad 100 wyników" : counted + " wyników");
    }
}`) },
    23: { prompt: 'Wyeksportuj 5000 wierszy w porcjach po 500, trzymając w pamięci tylko jedną porcję.', hint: 'Keyset w pętli.', solution: X(`try (Connection connection = open(5000)) {
    int lastId = 0, parts = 0;
    long sum = 0;
    while (true) {
        List<Product> part = query(connection, "SELECT id, nazwa, cena FROM towary WHERE id > ? ORDER BY id LIMIT 500", Product::from, lastId);
        if (part.isEmpty()) break;
        for (Product product : part) sum += product.price(); // tu zapis do pliku
        lastId = part.getLast().id();
        parts++;
    }
    System.out.println("porcji " + parts + ", suma zgodna: " + (sum == number(connection, "SELECT SUM(cena) FROM towary")));
}`) },
    24: { prompt: 'Przeczytaj parametry z adresu: brak, tekst i za duże wartości.', hint: 'Wartość domyślna tylko dla braku.', solution: X(`for (String[] raw : new String[][]{{null, null}, {"2", "50"}, {"abc", "20"}, {"1", "5000"}}) {
    try {
        System.out.println("strona " + read(raw[0], 1, 1_000_000) + ", rozmiar " + read(raw[1], 20, 100));
    } catch (IllegalArgumentException e) {
        System.out.println("400: " + e.getMessage());
    }
}`, `static int read(String text, int byDefault, int max) {
    if (text == null) return byDefault;
    int value;
    try {
        value = Integer.parseInt(text);
    } catch (NumberFormatException e) {
        throw new IllegalArgumentException("to nie liczba: " + text);
    }
    if (value < 1 || value > max) throw new IllegalArgumentException("dozwolone od 1 do " + max);
    return value;
}

`) },
    25: { prompt: 'Zamień numery stron: od 1 (ludzie) na od 0 (Spring).', hint: 'Odejmij jeden w jednym miejscu.', solution: X(`for (int shown : new int[]{1, 2, 10}) {
    int spring = shown - 1;
    System.out.println("ekran " + shown + " → PageRequest.of(" + spring + ", 20), OFFSET " + spring * 20);
}`) },
    26: { prompt: 'Zbuduj pasek numerów stron: bieżąca, dwie obok, pierwsza i ostatnia.', hint: 'TreeSet usuwa powtórki.', solution: X(`for (int[] example : new int[][]{{1, 10}, {5, 10}, {10, 10}, {1, 1}}) {
    int current = example[0], pages = example[1];
    TreeSet<Integer> numbers = new TreeSet<>(Set.of(1, pages));
    for (int i = Math.max(1, current - 2); i <= Math.min(pages, current + 2); i++) numbers.add(i);
    System.out.println("strona " + current + " z " + pages + ": " + numbers);
}`.replace('new TreeSet<>(Set.of(1, pages))', 'new TreeSet<>(List.of(1, pages))'), B, ['java.util.TreeSet']) },
    27: { prompt: 'Zatrzymaj obraz danych: dwie strony w jednej transakcji REPEATABLE READ, choć ktoś dopisuje.', hint: 'setTransactionIsolation.', solution: X(`String url = "jdbc:h2:mem:z27;DB_CLOSE_DELAY=-1";
try (Connection reader = DriverManager.getConnection(url); Connection writer = DriverManager.getConnection(url)) {
    run(writer, "CREATE TABLE wpisy (id INT PRIMARY KEY)");
    run(writer, "INSERT INTO wpisy VALUES (6), (7), (8), (9)");
    reader.setTransactionIsolation(Connection.TRANSACTION_REPEATABLE_READ);
    reader.setAutoCommit(false);
    String sql = "SELECT id FROM wpisy ORDER BY id DESC LIMIT 2 OFFSET ?";
    List<Integer> first = query(reader, sql, row -> row.getInt(1), 0);
    run(writer, "INSERT INTO wpisy VALUES (10)");
    System.out.println(first + " " + query(reader, sql, row -> row.getInt(1), 2)); // [9, 8] [7, 6]
    reader.rollback(); // dobre dla raportu, a nie dla człowieka, który myśli minutę
}`) },
    28: { prompt: 'Sortuj po kolumnie z NULL. Ustal, gdzie mają być puste wartości.', hint: 'NULLS LAST.', solution: X(`try (Connection connection = open(4)) {
    run(connection, "UPDATE towary SET cena = NULL WHERE id = 2");
    for (String nulls : List.of("FIRST", "LAST")) System.out.println(nulls + ": " + query(connection, "SELECT id FROM towary ORDER BY cena NULLS " + nulls + ", id LIMIT 4", row -> row.getInt(1)));
}`) },
    29: { prompt: 'Napisz testy stronicowania: suma stron, brak powtórek, granice i pusta tabela.', hint: 'Rozmiary 1, 5, 23 i 24.', solution: X(`for (int size : new int[]{1, 5, 23, 24}) {
    try (Connection connection = open(23)) {
        List<Integer> all = new ArrayList<>();
        int pages = findPage(connection, 1, size).pages();
        for (int page = 1; page <= pages; page++) all.addAll(ids(findPage(connection, page, size).items()));
        System.out.println("rozmiar " + size + ": " + (all.size() == 23 && all.stream().distinct().count() == 23 ? "OK" : "ŹLE") + ", stron " + pages);
    }
}
try (Connection connection = open(0)) {
    Page<Product> empty = findPage(connection, 1, 5);
    System.out.println("pusta tabela: " + (empty.items().isEmpty() && empty.pages() == 0 && !empty.hasNext() ? "OK" : "ŹLE"));
}`) },
    30: { prompt: 'Złóż listę dla API: filtr ceny, keyset z kursorem w tekście, „czy jest dalej” i dane dopisywane w trakcie.', hint: 'Połącz zadania 8, 14, 18 i 21.', solution: X(`try (Connection connection = open(40)) {
    List<Integer> seen = new ArrayList<>();
    String cursor = null;
    int requests = 0;
    do {
        Answer answer = search(connection, 30, cursor, 7);
        seen.addAll(ids(answer.items()));
        cursor = answer.next();
        requests++;
        run(connection, "INSERT INTO towary VALUES (?, 'nowy', 10)", -requests); // ktoś dopisuje na początku
    } while (cursor != null);
    System.out.println("próśb " + requests + ", wierszy " + seen.size() + ", powtórek " + (seen.size() - seen.stream().distinct().count())); // 4, 24, 0
}`, B + `record Answer(List<Product> items, String next) { // next = null na końcu
}

static Answer search(Connection connection, int maxPrice, String cursor, int size) {
    int price = Integer.MIN_VALUE, id = Integer.MIN_VALUE; // początek listy
    if (cursor != null) {
        String[] parts = cursor.split("_");
        price = Integer.parseInt(parts[0]);
        id = Integer.parseInt(parts[1]);
    }
    List<Product> rows = query(connection, "SELECT id, nazwa, cena FROM towary WHERE cena <= ? AND (cena, id) > (?, ?) ORDER BY cena, id LIMIT ?", Product::from, maxPrice, price, id, size + 1);
    boolean more = rows.size() > size;
    List<Product> items = more ? rows.subList(0, size) : rows;
    return new Answer(items, more ? items.getLast().price() + "_" + items.getLast().id() : null);
}

`) },
  },
  quiz: {
    1: J('B', 'Druga strona po dwa. Co wypisze:', ['[1, 2]', '[3, 4]', '[2, 3]', '[5]'], 'OFFSET 2 pomija numery 1 i 2, a LIMIT 2 oddaje dwa następne.', list('SELECT id FROM towary ORDER BY id LIMIT 2 OFFSET 2'), five),
    2: J('D', 'Strona za końcem. Co wypisze:', ['null', '[5]', 'Wyjątek SQLException', '[]'], 'Nie ma już wierszy, więc wynik jest pusty. To nie jest błąd bazy.', list('SELECT id FROM towary ORDER BY id LIMIT 2 OFFSET 10'), five),
    3: J('A', 'Sortowanie po cenie, remis rozstrzyga numer. Co wypisze:', ['[2, 4, 1]', '[4, 2, 5]', '[1, 2, 3]', '[3, 1, 5]'], 'Najtańsze są 2 i 4 (po 10), potem 1 (20, mniejszy numer niż 5).', list('SELECT id FROM towary ORDER BY cena, id LIMIT 3'), five),
    4: J('C', 'Następne po cenie 10 i numerze 2. Co wypisze:', ['[1, 5]', '[3, 5]', '[4, 1]', '[4, 5]'], 'Para (10, 4) jest większa od (10, 2). Dalej idzie (20, 1).', list('SELECT id FROM towary WHERE (cena, id) > (10, 2) ORDER BY cena, id LIMIT 2'), five),
    5: J('B', 'Keyset bez numeru, tylko po cenie. Co wypisze po towarze 2 (cena 10)?', ['[4, 1]', '[1, 5]', '[4, 5]', '[2, 4]'], 'Towar 4 też kosztuje 10, więc warunek cena > 10 go pominął. Klient nigdy go nie zobaczy.', list('SELECT id FROM towary WHERE cena > 10 ORDER BY cena, id LIMIT 2'), five),
    6: J('D', 'Liczba stron dla 23 wierszy po 5. Co wypisze:', ['4', '4.6', '3', '5'], 'Dodanie size − 1 zaokrągla w górę: 27 / 5 = 5. Ostatnia strona ma 3 wiersze.', `long total = 23;
int size = 5;
System.out.println((total + size - 1) / size);`),
    7: J('A', 'Math.ceil z dzieleniem całkowitym. Co wypisze:', ['4.0', '5.0', '4.6', '5'], '23 / 5 daje 4 jeszcze przed ceil. Trzeba dzielić przez liczbę typu double albo użyć wzoru bez ułamków.', `int total = 23, size = 5;
System.out.println(Math.ceil(total / size));`),
    8: J('C', 'Prosimy o jeden więcej. Co wypisze:', ['false', '3', 'true', 'null'], 'Przyszły 3 wiersze, choć strona ma 2, więc coś jest dalej. COUNT nie był potrzebny.', `int size = 2;
PreparedStatement select = connection.prepareStatement("SELECT id FROM towary ORDER BY id LIMIT ?");
select.setInt(1, size + 1);
ResultSet row = select.executeQuery();
int rows = 0;
while (row.next()) rows++;
System.out.println(rows > size);`, five),
    9: J('B', 'OFFSET liczony w int. Co wypisze:', ['true', 'false', 'Błąd kompilacji', 'Wyjątek'], '3 miliardy nie mieszczą się w int, więc wynik się przekręca. Zapisz (page - 1L) * size.', `int page = 30_000_001, size = 100;
int offset = (page - 1) * size;
System.out.println(offset == 3_000_000_000L);`),
    10: J('D', 'LIMIT po złączeniu z pozycjami. Które zamówienia widać?', ['[1, 2]', '[1]', '[2, 1]', '[1, 1]'], 'LIMIT policzył wiersze złączenia. Najpierw wybierz stronę zamówień, a potem dołącz pozycje.', list('SELECT z.id FROM zamowienia z JOIN pozycje p ON p.zamowienie = z.id ORDER BY z.id LIMIT 2'), [tab('zamowienia', 'id INT', [[1], [2]]), tab('pozycje', 'zamowienie INT, towar INT', [[1, 7], [1, 8], [1, 9], [2, 7]])]),
    11: J('A', 'Usunięto wiersz po pierwszej stronie. Co pokaże druga?', ['[4, 5]', '[3, 4]', '[2, 3]', '[]'], 'Zostały 2, 3, 4, 5. OFFSET 2 pomija 2 i 3, a trójki klient jeszcze nie widział.', `connection.createStatement().executeUpdate("DELETE FROM towary WHERE id = 1");
` + list('SELECT id FROM towary ORDER BY id LIMIT 2 OFFSET 2'), five),
    12: J('C', 'Liczba wszystkich obok wiersza. Co wypisze:', ['1 2', '3 2', '3 5', '3 3'], 'COUNT(*) OVER () liczy wszystkie wiersze przed LIMIT.', `ResultSet row = connection.createStatement().executeQuery("SELECT id, COUNT(*) OVER () FROM towary ORDER BY id LIMIT 2 OFFSET 2");
row.next();
System.out.println(row.getInt(1) + " " + row.getInt(2));`, five),
    13: Q('B', 'Czemu ORDER BY jest konieczne przy stronach?', ['Bo bez niego LIMIT nie zadziała', 'Bo bez niego baza może oddać wiersze w innej kolejności za każdym razem', 'Bo przyspiesza każde zapytanie', 'Bo inaczej COUNT się pomyli'], 'Na małej tabeli zwykle „działa”. Zmieni się po UPDATE, sprzątaniu albo przy innym planie zapytania.'),
    14: Q('D', 'Sortujesz po cenie, a 100 towarów ma tę samą. Co dodać?', ['Większy LIMIT', 'DISTINCT przy SELECT, żeby każdy towar był na liście tylko raz', 'Drugie sortowanie po cenie', 'Kolumnę bez powtórek na końcu ORDER BY, np. id'], 'Remis musi coś rozstrzygnąć, inaczej towar może trafić na dwie strony albo na żadną.'),
    15: Q('A', 'Czemu strona 50 000 z OFFSET działa wolno?', ['Baza musi przejść wszystkie pomijane wiersze', 'Baza szuka każdej strony na innym dysku', 'Przeglądarka pobiera też wcześniejsze strony', 'LIMIT działa tylko do 10 000'], 'Indeks pomaga w kolejności, ale milion wpisów i tak trzeba policzyć i odrzucić.'),
    16: Q('C', 'Czemu keyset nie zwalnia na dalekich stronach?', ['Bo trzyma całą tabelę w pamięci Javy', 'Bo pomija sprawdzanie warunków i uprawnień przy dalszych wierszach', 'Bo indeks prowadzi od razu do miejsca po ostatnim wierszu', 'Bo pyta tylko raz na sesję'], 'Potrzebny jest indeks w tej samej kolejności co ORDER BY. W naszym pomiarze na H2 (300 000 wierszy) OFFSET na końcu tabeli trwał ok. 15 ms, a keyset ok. 0,06 ms.'),
    17: Q('B', 'Czego keyset nie potrafi?', ['Sortować po dwóch kolumnach', 'Skoczyć od razu na stronę 37', 'Działać na dużej tabeli', 'Zwrócić mniej niż 100 wierszy'], 'Zna tylko ostatni pokazany wiersz. Do skoków zostaje OFFSET albo filtr, np. po dacie.'),
    18: Q('D', 'Lista przewijana bez końca, na górze pojawiają się nowe wpisy. Co wybrać?', ['OFFSET, bo jest prostszy do napisania', 'Pobranie wszystkich wpisów na start', 'Losową kolejność, żeby nikt nie zauważył', 'Keyset, bo nowe wpisy nie przesuną dalszych'], 'Przy OFFSET każdy nowy wpis spycha listę i klient widzi powtórki.'),
    19: Q('A', 'Panel administratora: 3000 wierszy, skok do strony 7. Co wystarczy?', ['OFFSET z ORDER BY', 'Keyset z podpisanym kursorem', 'Osobna tabela dla każdej strony', 'Wczytanie wszystkiego do przeglądarki'], 'Przy małej tabeli koszt pomijania jest niezauważalny, a numery stron są wygodne.'),
    20: Q('C', 'Klient wysyła size=1000000. Co zrobić?', ['Spełnić prośbę, klient ma rację', 'Zwrócić pustą listę bez słowa', 'Odrzucić albo ograniczyć do ustalonego maksimum', 'Podzielić przez dwa'], 'Bez limitu jedna prośba zajmie pamięć i połączenie. Opisz limit w dokumentacji API.'),
    21: Q('B', 'Po co prosić o size + 1 wierszy?', ['Żeby ukryć błąd zaokrąglenia', 'Żeby wiedzieć, czy jest następna strona, bez COUNT', 'Żeby jeden wiersz był w zapasie na wypadek awarii', 'Żeby baza użyła indeksu'], 'Dodatkowego wiersza nie pokazujesz. Do przycisku „dalej” to wystarcza.'),
    22: Q('D', 'SELECT COUNT(*) z filtrem na 50 mln wierszy trwa 8 s. Co zaproponujesz?', ['Policzyć dwa razy i wziąć średnią', 'Usunąć filtr, bo wtedy jest szybciej', 'Liczyć w Javie po wczytaniu wierszy', 'Pokazać „ponad 1000” albo sam przycisk „dalej”'], 'Mało kto potrzebuje dokładnej liczby. COUNT z podzapytania z LIMIT 1001 kończy się wcześnie.'),
    23: Q('A', 'Skąd wziąć przybliżoną liczbę wierszy w PostgreSQL?', ['Z pg_class.reltuples', 'Z nazwy tabeli', 'Z największego id bez sprawdzania', 'Z rozmiaru strony'], 'To szacunek odświeżany przez ANALYZE. Wystarczy do napisu „około 2 mln”, ale nie działa z filtrem.'),
    24: Q('C', 'Spring Data: Page a Slice. Czym się różnią?', ['Page jest dla zapytań JDBC, a Slice tylko dla encji Hibernate', 'Slice zwraca zawsze całą tabelę', 'Page zna liczbę wszystkich, Slice tylko „czy jest dalej”', 'Niczym, to dwie nazwy'], 'Page wykonuje dodatkowe zapytanie COUNT. Slice pobiera o jeden wiersz więcej.'),
    25: Q('B', 'PageRequest.of(1, 20) w Spring Data. Która to strona dla człowieka?', ['Pierwsza', 'Druga', 'Dwudziesta', 'Ostatnia'], 'Spring liczy od zera. Zamieniaj numery w jednym miejscu, najlepiej w kontrolerze.'),
    26: Q('D', 'Spring: ?sort=password,asc w adresie. Co jest groźne?', ['Nic, sortowanie nie pokazuje danych', 'Baza ustawi hasła alfabetycznie i zmieni ich kolejność w tabeli klientów', 'Zapytanie zwróci dwie strony', 'Kolejność może zdradzać ukryte dane; dozwól tylko wybrane kolumny'], 'O bezpiecznym sortowaniu jest następna lekcja.'),
    27: Q('A', 'Hibernate ostrzega: „firstResult/maxResults specified with collection fetch; applying in memory”. Co to znaczy?', ['Wczytał wszystko i dzieli na strony w pamięci', 'Zapisał stronę w pamięci podręcznej', 'Użył indeksu z pamięci', 'Zmniejszył stronę do jednego wiersza'], 'JOIN FETCH kolekcji miesza się z LIMIT. Pobierz najpierw stronę numerów, a potem obiekty z IN.'),
    28: Q('C', 'Strona zamówień z pozycjami. Dobry sposób?', ['LIMIT na złączeniu i DISTINCT w Javie', 'Osobne zapytanie dla każdego zamówienia', 'LIMIT na zamówieniach w podzapytaniu, potem JOIN', 'Pobranie wszystkich pozycji sklepu'], 'LIMIT działa na wiersze wyniku. Trzeba go użyć, zanim pozycje je powielą.'),
    29: Q('B', 'Filtr jest w liście, a zapomniano o nim w COUNT. Co zobaczy klient?', ['Błąd składni SQL', 'Za dużo stron, a ostatnie będą puste', 'Za mało wierszy na stronie', 'Zawsze jedną stronę'], 'Trzymaj warunek w jednej zmiennej i użyj jej w obu zapytaniach.'),
    30: Q('D', 'Klient był na stronie 9 i zmienił filtr. Co powinno się stać?', ['Zostać na stronie 9', 'Przejść na stronę 10', 'Wyczyścić filtr', 'Wrócić na stronę 1'], 'Nowy wynik może mieć mniej stron. Pusta strona 9 wygląda jak brak wyników.'),
    31: Q('A', 'Indeks dla ORDER BY cena, id z keyset?', ['(cena, id)', '(id, cena)', '(nazwa)', 'Dwa osobne: (cena) i (nazwa)'], 'Kolejność kolumn w indeksie musi pasować do sortowania. Baza czyta go wtedy od właściwego miejsca.'),
    32: Q('C', 'WHERE kategoria = ? ORDER BY cena, id. Jaki indeks?', ['(cena, id, kategoria)', '(id)', '(kategoria, cena, id)', '(cena)'], 'Najpierw kolumna z równością, potem kolumny sortowania. Baza znajdzie kategorię i czyta ją już po kolei.'),
    33: Q('B', 'Sortowanie cena DESC, id ASC. Czy zwykłe porównanie par (cena, id) < (?, ?) zadziała?', ['Tak, zawsze', 'Nie, kierunki są różne; trzeba zapisu z OR', 'Tak, ale tylko dla liczb', 'Nie, bo DESC nie działa z LIMIT'], 'cena < ? OR (cena = ? AND id > ?). Najprościej sortować obie kolumny w tę samą stronę.'),
    34: Q('D', 'Co powinno być w kursorze?', ['Numer strony, rozmiar i liczba wszystkich wierszy', 'Nazwa tabeli i hasło', 'Całe zapytanie SQL', 'Wartości kolumn sortowania z ostatniego wiersza'], 'Np. cena i id. Przy zmianie sortowania stary kursor traci ważność.'),
    35: Q('A', 'Czemu API oddaje kursor jako nieczytelny tekst?', ['Żeby klienci nie zależeli od jego budowy', 'Bo adres nie przyjmuje cyfr', 'Bo Base64 szyfruje dane', 'Bo tak wymaga SQL'], 'Możesz potem zmienić zawartość. Base64 to nie szyfr, więc nie wkładaj tam tajemnic.'),
    36: Q('C', 'Klient przerobił kursor. Czy to groźne?', ['Tak, bo zmieniony kursor pozwala od razu usuwać i zmieniać dane w bazie', 'Nie, nie trzeba nic sprawdzać', 'Niegroźne, gdy wartości idą przez parametry, a uprawnienia są w WHERE', 'Tak, bo zmieni hasło bazy'], 'Najwyżej zobaczy inną część swojej listy. Zepsuty kursor kończy się kodem 400.'),
    37: Q('B', 'Ostatni pokazany wiersz usunięto. Czy keyset dalej działa?', ['Nie, kursor wskazuje na nic i trzeba zaczynać od pierwszej strony', 'Tak, porównuje wartości i nie potrzebuje tego wiersza', 'Tak, ale zacznie od początku', 'Nie, trzeba utworzyć tabelę od nowa'], 'Warunek id > 57 ma sens także wtedy, gdy numeru 57 już nie ma.'),
    38: Q('D', 'Cena towaru zmieniła się w trakcie przeglądania po cenie. Co może się stać nawet przy keyset?', ['Baza zablokuje listę', 'Kursor zmieni się sam', 'Zapytanie zgłosi wyjątek', 'Towar pojawi się drugi raz albo zostanie pominięty'], 'Przeskoczył w inne miejsce listy. Gdy to ważne, sortuj po czymś stałym, np. po id.'),
    39: Q('A', 'Eksport całej tabeli stronami przez OFFSET. Dlaczego zły pomysł?', ['Każda następna strona jest wolniejsza', 'OFFSET działa tylko dla pierwszych stu stron', 'Baza policzy opłatę za strony', 'Plik nie może mieć stron'], 'Łączna praca rośnie z kwadratem liczby stron. Użyj keyset albo czytaj jeden wynik strumieniem.'),
    40: Q('C', 'PostgreSQL i setFetchSize(500) przy eksporcie. Co jeszcze jest konieczne?', ['Indeks na każdej kolumnie', 'Tryb SERIALIZABLE', 'Wyłączony autocommit', 'Drugi serwer'], 'Inaczej sterownik i tak wczyta cały wynik do pamięci.'),
    41: Q('B', 'Nocne zadanie przetwarza wiersze ze statusem NOWE stronami z OFFSET i zmienia im status. Co się stanie?', ['Przetworzy wszystko dwa razy', 'Pominie część, bo lista skraca się w trakcie', 'Zatrzyma się na pierwszej stronie', 'Nic złego'], 'Po zmianie statusu wiersze znikają z wyniku. Zawsze bierz pierwszą stronę albo idź po id.'),
    42: Q('D', 'To samo zadanie, zawsze bierze pierwszą porcję NOWE. Jeden wiersz ciągle zawodzi. Co grozi?', ['Usunięcie wiersza', 'Brak pamięci', 'Zmiana kolejności kolumn', 'Pętla bez końca na tym samym wierszu'], 'Oznacz go jako BŁĄD z liczbą prób albo idź dalej po id.'),
    43: Q('A', 'Dwie kopie programu przetwarzają kolejkę z tabeli. Co pomoże nie brać tych samych wierszy?', ['FOR UPDATE SKIP LOCKED z LIMIT', 'OFFSET równy numerowi kopii', 'ORDER BY RANDOM()', 'Dłuższa przerwa między stronami'], 'Druga kopia pominie wiersze zablokowane przez pierwszą i weźmie następne.'),
    44: Q('C', 'ORDER BY RANDOM() LIMIT 20 OFFSET 20. Co z tego wyjdzie?', ['Druga strona losowej listy', 'Zawsze te same wiersze', 'Nowe losowanie, więc strony się powtarzają', 'Błąd składni'], 'Każde zapytanie losuje od nowa. Zapisz wylosowaną kolejność albo losuj raz na sesję.'),
    45: Q('B', 'Rekrutacja: „OFFSET czy keyset?”', ['Zawsze OFFSET, bo jest w standardzie', 'Zależy: skoki po małej liście a długie przewijanie dużej', 'Zawsze keyset, bo jest nowszy', 'Żaden, lepiej pobrać całość'], 'Powiedz o koszcie pomijania, przesuwaniu się stron i potrzebnym indeksie.'),
    46: Q('D', 'total z zapytania COUNT i lista z drugiego zapytania mogą się nie zgadzać. Dlaczego?', ['COUNT zaokrągla do dziesiątek', 'Lista pomija NULL', 'Baza liczy z opóźnieniem godziny', 'Ktoś zmienił dane między nimi'], 'Dla ekranu to drobiazg. Dla raportu użyj jednej transakcji REPEATABLE READ.'),
    47: Q('A', 'Pusta tabela: ile stron i co pokazać?', ['Zero wyników i zdanie „brak towarów”', 'Błąd 404 dla całej listy', 'Jedną stronę z pustym wierszem', 'Komunikat o awarii bazy'], 'Lista istnieje, tylko nic w niej nie ma. API oddaje 200 i pustą tablicę.'),
    48: Q('C', 'GET /towary?page=99, a stron jest 5. Jaka odpowiedź?', ['500, bo OFFSET jest za duży', '404 zawsze', '200 z pustą listą i liczbą stron', 'Przekierowanie na stronę główną'], 'Klient zobaczy, że przesadził. Ważne, żeby robić tak samo w całym API.'),
    49: Q('B', 'LIMIT podany przez doklejanie tekstu z adresu do SQL. Co jest źle?', ['LIMIT nie przyjmuje liczb', 'Można dopisać własny SQL; użyj parametru', 'Zapytanie będzie za długie', 'Nic, LIMIT jest bezpieczny'], 'Zamień tekst na int i podaj przez setInt.'),
    50: Q('D', 'SQL Server i Oracle zapisują strony inaczej. Jak?', ['PAGE 2 SIZE 20 ROWS PER PAGE', 'TOP 20 SKIP 40', 'ROWS 20 TO 40', 'OFFSET 40 ROWS FETCH NEXT 20 ROWS ONLY'], 'To zapis ze standardu SQL. PostgreSQL i H2 też go rozumieją.'),
    51: Q('A', 'LIMIT 20 na końcu zapytania z ORDER BY po kolumnie bez indeksu. Co musi zrobić baza?', ['Przejrzeć wszystkie wiersze, by znaleźć 20 najlepszych', 'Przeczytać tylko 20 wierszy', 'Utworzyć indeks sama', 'Odmówić wykonania'], 'Dlatego nawet pierwsza strona bywa wolna. Indeks na kolumnach sortowania to zmienia.'),
    52: Q('C', 'EXPLAIN pokazuje „rows removed” i Limit na końcu dużego Sort. Wniosek?', ['Za mały LIMIT', 'Za dużo stron w bazie', 'Brakuje indeksu pasującego do sortowania', 'Zapytanie jest idealne'], 'Z dobrym indeksem Sort znika, a baza czyta tylko potrzebny kawałek.'),
    53: Q('B', 'Czemu pokazywać klientom wyszukiwanie zamiast strony 5000?', ['Bo numer nie mieści się na ekranie', 'Bo nikt nie szuka towaru przez 5000 kliknięć', 'Bo baza ma limit 5000 stron', 'Bo strony są płatne'], 'Dobry filtr rozwiązuje też kłopot z wydajnością.'),
    54: Q('D', 'Maksymalny dopuszczalny OFFSET, np. 10 000. Po co niektóre API tak robią?', ['Bo SQL nie zna większych liczb', 'Żeby ukryć brak danych', 'Żeby wszystkie strony miały równą liczbę wierszy', 'Żeby jedna prośba nie przeglądała milionów wierszy'], 'Do głębokiego czytania proponują kursor.'),
    55: Q('A', 'Dwa szybkie kliknięcia „dalej”: odpowiedź na pierwszą prośbę przyszła jako druga. Co pokaże ekran?', ['Może wcześniejszą stronę zamiast późniejszej', 'Obie strony naraz', 'Zawsze poprawną', 'Błąd bazy'], 'Przeglądarka powinna anulować starą prośbę albo pominąć jej wynik.'),
    56: Q('C', 'Odpowiedź API: {"items": […], "next": "abc"}. Jak oznaczyć koniec?', ['Usunąć pole items', 'Zwrócić kod 500', 'next równe null', 'Powtórzyć ostatnią stronę'], 'Klient pyta, dopóki next istnieje. Nie musi niczego liczyć.'),
    57: Q('B', 'Lista ma od razu 20 osobnych zapytań o kategorię każdego towaru. Jak to się nazywa i co zrobić?', ['Zakleszczenie, skrócić transakcję', 'N+1, użyć JOIN albo jednego IN', 'Wyciek połączeń, zwiększyć pulę', 'Keyset, usunąć OFFSET'], 'Strona ogranicza szkody do 20, ale to nadal 21 podróży zamiast 1–2.'),
    58: Q('D', 'SELECT * dla listy, choć ekran pokazuje nazwę i cenę, a tabela ma długi opis. Co poprawić?', ['Dodać DISTINCT', 'Zmniejszyć stronę do jednego', 'Dodać drugi SELECT *', 'Wymienić tylko potrzebne kolumny'], 'Mniej danych przez sieć, a czasem wystarczy sam indeks.'),
    59: Q('A', 'Strona 1 jest oglądana tysiąc razy na minutę, dane zmieniają się rzadko. Co pomoże?', ['Krótka pamięć podręczna na pierwszą stronę', 'Losowa kolejność', 'Większy OFFSET', 'Dodatkowe COUNT'], 'Nawet 10 sekund odciąży bazę. Pamiętaj o osobnym wpisie dla każdego filtra.'),
    60: Q('C', 'Sortowanie po nazwie: „Zebra”, „żaba”, „Ala”. Od czego zależy kolejność?', ['Od długości nazwy', 'Od kolejności dodania', 'Od reguł językowych bazy (collation)', 'Od wersji sterownika'], 'Dla polskiego ustaw np. pl-PL. Sortowanie w Javie po stronie i w bazie może dać inny wynik.'),
    61: Q('B', 'Pobrano stronę z bazy i posortowano ją jeszcze raz w Javie po cenie. Co jest źle?', ['Java nie umie sortować', 'Porządek dotyczy tylko tej strony, a nie całej listy', 'Ceny się zmienią', 'Baza zabroni sortować po raz drugi to, co już wysłała'], 'Najtańszy towar może być na stronie 8. Sortuje baza, przed LIMIT.'),
    62: Q('D', 'Filtrowanie w Javie po pobraniu strony 20 wierszy. Jaki skutek?', ['Strony są zawsze pełne, tylko kolejność wierszy może być inna', 'COUNT będzie mniejszy', 'Baza użyje indeksu', 'Strona może mieć 3 wiersze albo zero, choć dalej są pasujące'], 'Warunek musi być w WHERE, zanim baza policzy LIMIT.'),
    63: Q('A', 'Uprawnienia: klient widzi tylko swoje zamówienia. Gdzie dać warunek?', ['W WHERE listy i w COUNT', 'W Javie po pobraniu strony', 'W nazwie kolumny', 'W ORDER BY'], 'Sprawdzany po pobraniu dawałby dziurawe strony i zdradzał liczbę cudzych zamówień.'),
    64: Q('C', 'Czy można użyć LIMIT w UPDATE w PostgreSQL, żeby zmieniać porcjami?', ['Tak, na końcu polecenia', 'Tak, ale tylko LIMIT 1', 'Nie wprost: WHERE id IN (SELECT id … LIMIT 1000)', 'Nie da się pracować porcjami'], 'Powtarzaj, aż zmieni 0 wierszy. Krótkie porcje nie trzymają długo blokad.'),
    65: Q('B', 'Test stronicowania używa 3 wierszy i rozmiaru 5. Czego nie wykryje?', ['Literówki w nazwie tabeli', 'Błędów na granicy stron', 'Braku kolumny', 'Zamkniętego połączenia'], 'Weź liczbę wierszy, która daje stronę pełną, niepełną i pustą, np. 23 po 5.'),
    66: Q('D', 'Jaki test wykryje remisy w sortowaniu?', ['Jeden wiersz w tabeli', 'Wiele wierszy, każdy z inną ceną, i sprawdzenie pierwszej strony', 'Tabela bez klucza', 'Wiele wierszy z tą samą ceną i suma wszystkich stron bez powtórek'], 'Na małej tabeli baza bywa „grzeczna”, więc sprawdź też, że id jest w ORDER BY.'),
    67: Q('A', 'Mapa: 500 000 punktów. Czy strony mają tu sens?', ['Lepiej pytać o widoczny obszar i grupować punkty', 'Tak, 25 000 stron po 20', 'Nie, trzeba wysłać wszystkie', 'Tak, ale bez sortowania'], 'Stronicowanie to jeden ze sposobów na „nie wysyłaj wszystkiego”. Tu lepszy jest filtr miejsca.'),
    68: Q('C', 'Czat: pokaż 50 ostatnich wiadomości, a przy przewijaniu w górę starsze. Zapytanie?', ['ORDER BY id LIMIT 50 OFFSET 50', 'ORDER BY tresc LIMIT 50', 'WHERE id < ? ORDER BY id DESC LIMIT 50', 'WHERE id > 0 bez LIMIT'], 'Na ekranie odwróć porcję, żeby najnowsza była na dole.'),
    69: Q('B', 'Keyset po dacie utworzenia bez id. Kiedy zgubi wiersze?', ['Gdy daty są z różnych lat', 'Gdy dwa wpisy mają ten sam czas', 'Gdy tabela ma indeks', 'Gdy strona ma więcej niż 10 wierszy'], 'Import potrafi nadać tysiącom wierszy tę samą chwilę. Dodaj id do pary.'),
    70: Q('D', 'Czas w bazie ma mikrosekundy, a kursor zapisał tylko sekundy. Co się stanie?', ['Nic, sekundy wystarczą', 'Baza zaokrągli dane', 'Kursor przestanie działać z błędem', 'Część wierszy się powtórzy lub zniknie'], 'Kursor musi mieć dokładnie tę wartość, po której sortuje baza.'),
    71: Q('A', 'Page<T> jest rekordem ogólnym. Co daje metoda map(Function)?', ['Zamianę elementów na DTO z zachowaniem numeru i liczby stron', 'Rysowanie mapy stron', 'Sortowanie wszystkich stron w pamięci bez pytania bazy', 'Zapis strony do bazy'], 'Spring ma Page.map. W swoim rekordzie to jedna krótka metoda.'),
    72: Q('C', 'Oddajesz z API org.springframework.data.domain.Page jako JSON. Co jest wadą?', ['JSON nie zna list', 'Strony są numerowane od dziesięciu', 'Budowa odpowiedzi zależy od klasy Springa', 'Klient nie dostanie danych'], 'Spring sam ostrzega, że ten format nie jest stały. Zrób własny rekord albo użyj PagedModel.'),
    73: Q('B', 'Dlaczego (page - 1L) * size, a nie (page - 1) * size?', ['Bo L przyspiesza mnożenie', 'Bo mnożenie w int może przekroczyć zakres', 'Bo SQL przyjmuje tylko long', 'Bo page jest tekstem'], 'Ujemny OFFSET da błąd bazy. Górny limit strony też by pomógł.'),
    74: Q('D', 'Klient widzi „strona 1 z 0”. Skąd to?', ['Z błędu sieci', 'Z ujemnego OFFSET', 'Z powtórzonego COUNT', 'Z pustego wyniku i braku osobnego widoku'], 'Dla zera wyników pokaż zdanie „nic nie znaleziono”, a pasek stron ukryj.'),
    75: Q('A', 'ORDER BY 2 LIMIT 20. Co znaczy 2?', ['Druga kolumna z SELECT', 'Druga strona', 'Sortowanie po liczbie 2', 'Dwa sortowania'], 'Działa, ale zmiana kolejności kolumn cicho zmieni sortowanie. Pisz nazwę.'),
    76: Q('C', 'Keyset i zmiana rozmiaru strony w trakcie. Czy można?', ['Nie, kursor pamięta rozmiar', 'Tak, ale trzeba zacząć od początku', 'Tak, kursor mówi tylko, gdzie skończyliśmy', 'Nie, baza zgłosi wyjątek'], 'Przy OFFSET zmiana rozmiaru wymaga przeliczenia numeru strony.'),
    77: Q('B', 'Lista z OFFSET ma kłopot z powtórkami. Prosta poprawa bez keyset?', ['Dodać DISTINCT do zapytania, żeby baza pominęła już pokazane wiersze', 'Zapamiętać czas pierwszej strony i filtrować utworzono <= ten czas', 'Zwiększyć LIMIT o 100', 'Usunąć ORDER BY'], 'Nowe wpisy nie wejdą wtedy na listę. Usunięcia nadal mogą ją przesunąć.'),
    78: Q('D', 'Deferred join: SELECT … JOIN (SELECT id … LIMIT 20 OFFSET 100000) s USING (id). Co zyskujesz?', ['Pomijanie znika całkowicie', 'Nie trzeba sortować', 'COUNT staje się zbędny, bo podzapytanie zna liczbę stron', 'Pomijane są krótkie wpisy indeksu, a nie całe wiersze'], 'Nadal trzeba przejść 100 000 wpisów, ale są małe. Prawdziwe rozwiązanie to keyset.'),
    79: Q('A', 'API ma dziś ?page, a chcesz przejść na kursor. Jak nie zepsuć klientów?', ['Dodać kursor obok, a page oznaczyć jako przestarzałe', 'Zmienić znaczenie page na kursor', 'Wyłączyć API na tydzień', 'Zwracać dwa razy te same dane'], 'Podaj termin wyłączenia i sprawdzaj, kto jeszcze używa starego sposobu.'),
    80: Q('C', 'Strona 1 trwa 5 ms, strona 20 000 trwa 900 ms. Co widać w średniej z monitoringu?', ['Dokładnie 900 ms', 'Że wszystko jest wolne', 'Prawie nic, bo daleko zagląda mało kto', 'Błąd połączenia'], 'Patrz na najwolniejsze zapytania (p99, pg_stat_statements), a nie na średnią. Często to roboty.'),
    81: Q('B', 'Robot wyszukiwarki przegląda strony aż do 40 000. Co zrobić?', ['Zablokować całą witrynę', 'Ograniczyć głębokość i dać mapę witryny', 'Zwiększyć size do 40 000', 'Usunąć indeksy'], 'Mapa witryny (sitemap) podaje adresy towarów bez przechodzenia listy.'),
    82: Q('D', 'Metoda List<Product> findAll() w DAO. Czemu ryzykowna?', ['Lista nie może mieć więcej niż 100 elementów', 'Nazwa jest za krótka', 'findAll blokuje tabelę na zawsze', 'Dziś 50 wierszy, za rok milion i brak pamięci'], 'Zostaw ją tylko dla małych słowników. Dla reszty wymagaj limitu.'),
    83: Q('A', 'Ujemny OFFSET w PostgreSQL. Wynik?', ['Błąd zapytania', 'Wiersze od końca', 'Pierwsza strona', 'Pusty wynik'], 'Sprawdź numer strony wcześniej i odpowiedz 400, zamiast czekać na wyjątek z bazy.'),
    84: Q('C', 'LIMIT 0. Co zwróci zapytanie?', ['Wszystkie wiersze', 'Błąd', 'Zero wierszy', 'Jeden wiersz'], 'Czasem używa się tego, by poznać same kolumny. W API lepiej wymagać rozmiaru od 1.'),
    85: Q('B', 'Dwie kolumny sortowania i NULL w pierwszej. Czemu keyset się psuje?', ['NULL zajmuje w indeksie miejsce na dwóch stronach i wiersz się powtarza', 'Porównanie z NULL nie daje prawdy, więc wiersze wypadają', 'NULL zawsze jest pierwszy', 'Indeks nie przyjmuje NULL'], 'Użyj NOT NULL albo COALESCE i zastąp puste wartości stałą, także w indeksie.'),
    86: Q('D', 'Ktoś prosi o „ostatnią stronę”. Jak ją pobrać tanio?', ['OFFSET równy liczbie wierszy', 'Pobrać wszystkie strony po kolei', 'ORDER BY RANDOM()', 'Odwrócić sortowanie i wziąć pierwsze wiersze'], 'ORDER BY id DESC LIMIT 20, a potem odwróć listę w Javie.'),
    87: Q('A', 'Cache liczby wszystkich wierszy na minutę. Jaki kompromis?', ['Liczba bywa trochę nieaktualna, za to baza odpoczywa', 'Lista będzie nieposortowana', 'Strony się powtórzą', 'Znikną uprawnienia'], 'Klient rzadko zauważy różnicę między 10 231 a 10 233.'),
    88: Q('C', 'WHERE id > ? ORDER BY id LIMIT 1000 w nocnym zadaniu. Co zapisać, żeby po awarii ruszyć dalej?', ['Liczbę stron', 'Godzinę startu', 'Ostatni przetworzony id', 'Rozmiar tabeli'], 'Zapisuj go w tej samej transakcji co wyniki porcji.'),
    89: Q('B', 'Strona wyników wyszukiwania pełnotekstowego sortowana po trafności. Co dodać do sortowania?', ['Nazwę tabeli', 'id, bo trafność często jest równa', 'Drugą trafność', 'LIMIT 1'], 'Bez rozstrzygnięcia remisów wyniki będą skakać między stronami.'),
    90: Q('D', 'W adresie jest ?page=2, a dane zmieniają się co sekundę. Czy zakładka do tej strony ma sens?', ['Tak, strona zawsze pokaże to samo', 'Tak, bo przeglądarka zapisze dane', 'Nie, bo adresów nie można zapisać', 'Pokaże to, co będzie wtedy na drugiej stronie'], 'Do konkretnej rzeczy daj link do niej, a nie do strony listy.'),
    91: Q('A', 'Ile zapytań wykonuje typowa strona ze Spring Data Page?', ['Zwykle dwa: dane i COUNT', 'Zawsze jedno', 'Tyle, ile wierszy', 'Żadnego, dopóki nie ma kliknięcia'], 'Spring pomija COUNT, gdy może go wyliczyć, np. gdy pierwsza strona jest niepełna.'),
    92: Q('C', '@Query z JOIN FETCH i Pageable w Spring Data. Co warto podać osobno?', ['Nazwę bazy', 'Liczbę wątków', 'countQuery bez zbędnych złączeń', 'Hasło administratora'], 'Liczenie nie potrzebuje dociągania powiązań i bywa dużo prostsze.'),
    93: Q('B', 'Keyset w Spring Data nazywa się:', ['Sort i Order', 'ScrollPosition i Window', 'Slice i Count', 'Example i Probe'], 'Metoda oddaje Window<T>, a następna prośba dostaje pozycję z ostatniego elementu.'),
    94: Q('D', 'Dlaczego numer strony w keyset podaje się czasem „na oko”?', ['Bo Java źle dodaje', 'Bo numer jest tajny', 'Bo strony mają różne rozmiary i nie da się ich policzyć', 'Bo kursor nie wie, ile wierszy było przed nim'], 'Można policzyć kliknięcia, ale zmiany w tabeli i tak to zaburzą.'),
    95: Q('A', 'Klient prosi o 20 wierszy, dostał 17, a next nie jest null. Czy to błąd?', ['Nie, jeśli umowa mówi: pytaj, dopóki jest next', 'Tak, strona zawsze ma 20', 'Tak, brakujące 3 przepadły', 'Nie, bo LIMIT jest losowy'], 'Tak bywa, gdy API odsiewa część wierszy po pobraniu. Kończ po next, a nie po liczbie.'),
    96: Q('C', 'Która para jest zgodna?', ['ORDER BY nazwa i indeks (cena)', 'WHERE cena > ? i ORDER BY id', 'WHERE (cena, id) > (?, ?) i ORDER BY cena, id', 'WHERE id < ? i ORDER BY id ASC po następną stronę'], 'Warunek, sortowanie i indeks muszą mówić o tych samych kolumnach w tej samej kolejności.'),
    97: Q('B', 'W logu: LIMIT 20 OFFSET 1999980 pojawia się co minutę. Od czego zacząć?', ['Zwiększyć limit czasu', 'Sprawdzić, kto tak głęboko czyta i po co', 'Usunąć tabelę', 'Dodać COUNT'], 'Często to eksport albo robot. Daj im kursor, a ludziom lepszy filtr.'),
    98: Q('D', 'Lista kontrolna stronicowania. Co na niej jest?', ['Kolor przycisków i liczba gwiazdek', 'Dwa zapytania COUNT na każdą stronę, brak sortowania i brak indeksów', 'Rozmiar bez limitu i OFFSET w int', 'Sortowanie z id, limit rozmiaru, ten sam filtr w COUNT, indeks'], 'Każdy z tych punktów odpowiada jednej z najczęstszych usterek.'),
    99: Q('A', 'Klient mówi: „ten towar widziałem na stronie 1 i 2”. Najczęstsze przyczyny?', ['Remisy w sortowaniu albo nowy wiersz na początku', 'Zbyt mały ekran', 'Dwa indeksy na tabeli', 'Za krótki LIMIT'], 'Sprawdź ORDER BY, a potem to, czy lista zmienia się w trakcie.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Najlepiej pobrać wszystkie wiersze i dzielić je na strony w przeglądarce', 'OFFSET zawsze jest błędem i nie wolno go używać', 'Stała kolejność z id, limit rozmiaru, a dla dużych list keyset', 'COUNT jest potrzebny w każdym zapytaniu z LIMIT'], 'OFFSET zostaje dobrym wyborem dla małych list ze skokami.'),
  },
  grafiki: [
    { plik: 'q-remis', pytania: [3, 14, 66, 99], svg: ['tabele', { title: 'Remis w sortowaniu',
      alt: 'Dla ORDER BY cena baza może ustawić towary 2 i 4 dowolnie, więc 4 trafia na obie strony. ORDER BY cena, id daje zawsze tę samą kolejność.',
      tables: [{ name: 'po jednym na stronie, oba kosztują 10', cols: ['strona', 'ORDER BY cena', 'ORDER BY cena, id'], rows: [['1', '4', '2'], ['2', '4 (znowu)', '4'], ['nikt nie zobaczy', '2', '—']], cell: { '1,1': 'no', '2,1': 'no', '0,2': 'ok', '1,2': 'ok' } }], note: 'Tak może się zdarzyć, choć nie musi. Dlatego trudno to znaleźć.' }] },
    { plik: 'q-para', pytania: [4, 5, 31, 96], svg: ['tabele', { title: 'Keyset: gdzie skończyliśmy?',
      alt: 'Lista po cenie i numerze. Ostatni pokazany to cena 10, numer 2. Sam warunek cena większa od 10 gubi towar 4. Para trafia dokładnie na niego.',
      tables: [{ name: 'po cenie i numerze', cols: ['cena', 'id', 'cena > 10', '(cena, id) > (10, 2)'], rows: [['10', '2', 'pokazany', 'pokazany'], ['10', '4', 'pominięty!', 'następny'], ['20', '1', 'następny', 'dalej'], ['20', '5', 'dalej', 'dalej']], cell: { '1,2': 'no', '1,3': 'ok', '2,2': 'host' } }], note: 'Zapamiętaj wszystkie kolumny z ORDER BY.' }] },
    { plik: 'q-join', pytania: [10, 27, 28], svg: ['tabele', { title: 'LIMIT 2 przed złączeniem czy po nim?',
      alt: 'LIMIT po złączeniu daje dwie pozycje jednego zamówienia. LIMIT w podzapytaniu daje dwa zamówienia ze wszystkimi pozycjami.',
      tables: [{ name: 'zamówienie 1 ma trzy pozycje', cols: ['gdzie LIMIT 2', 'wiersze', 'zamówień'], rows: [['na końcu, po JOIN', '1a, 1b', '1, i to niepełne'], ['w podzapytaniu', '1a, 1b, 1c, 2d', '2, pełne']], cell: { '0,2': 'no', '1,2': 'ok' } }], note: 'Najpierw wybierz stronę, potem dołącz szczegóły.' }] },
    { plik: 'q-count', pytania: [8, 21, 22, 24], svg: ['tabele', { title: 'Ile wiedzieć o reszcie listy?',
      alt: 'Jeden wiersz więcej mówi, czy jest następna strona. Liczenie do limitu daje napis ponad 1000. Pełny COUNT jest najdroższy.',
      tables: [{ name: 'od najtańszego', cols: ['sposób', 'co wiesz', 'koszt'], rows: [['size + 1', 'czy jest dalej', 'prawie zero'], ['COUNT z LIMIT 1001', '„ponad 1000”', 'mały'], ['pełny COUNT', 'dokładna liczba', 'rośnie z tabelą']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'no' } }], note: 'Slice w Springu to pierwszy sposób, Page trzeci.' }] },
    { plik: 'q-wybor', pytania: [17, 18, 19, 45], svg: ['tabele', { title: 'OFFSET czy keyset?',
      alt: 'OFFSET pozwala skakać do strony, ale zwalnia i gubi wiersze przy zmianach. Keyset jest zawsze szybki i stabilny, ale idzie tylko dalej lub wstecz.',
      tables: [{ name: 'porównanie', cols: ['cecha', 'OFFSET', 'keyset'], rows: [['skok na stronę 37', 'tak', 'nie'], ['daleka strona', 'wolna', 'szybka'], ['nowe wiersze na początku', 'powtórki', 'bez wpływu'], ['trudność', 'łatwy', 'kursor i indeks']], cell: { '0,1': 'ok', '0,2': 'no', '1,1': 'no', '1,2': 'ok', '2,1': 'no', '2,2': 'ok' } }], note: 'Mała lista: OFFSET. Długie przewijanie: keyset.' }] },
  ],
};
