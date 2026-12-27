// 10/21 Walidacja przed zapisem: porzadkowanie danych, lista regul, typy ktore pilnuja sie same, granice kolumn, NULL w CHECK, UNIQUE bez wielkosci liter, brudne dane
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const CON = 'java.util.concurrent.';
const RULES = `record Form(String email, String name, int age) {
}

record Problem(String field, String text) {
}

interface Rule {
    Optional<Problem> check(Form form);

    static Rule of(String field, String text, Predicate<Form> ok) {
        return form -> ok.test(form) ? Optional.empty() : Optional.of(new Problem(field, text));
    }
}

static final List<Rule> RULES = List.of(
        Rule.of("email", "podaj adres z @", form -> form.email() != null && form.email().matches("[^@\\\\s]+@[^@\\\\s]+")),
        Rule.of("email", "najwyżej 30 znaków", form -> form.email() == null || form.email().length() <= 30),
        Rule.of("imię", "wpisz imię", form -> form.name() != null && !form.name().isBlank()),
        Rule.of("wiek", "od 0 do 150", form -> form.age() >= 0 && form.age() <= 150));

static List<Problem> validate(Form form) {
    return RULES.stream().flatMap(rule -> rule.check(form).stream()).toList();
}

static Form clean(Form form) { // najpierw porządki, potem reguły
    return new Form(form.email() == null ? null : form.email().strip().toLowerCase(Locale.ROOT), form.name() == null ? null : form.name().strip(), form.age());
}

`;
const BASE = `static Connection open(String name) throws SQLException {
    Connection connection = DriverManager.getConnection("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1");
    run(connection, "CREATE TABLE IF NOT EXISTS klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(30) NOT NULL UNIQUE, imie VARCHAR(20) NOT NULL, wiek INT NOT NULL CHECK (wiek BETWEEN 0 AND 150))");
    return connection;
}

static String state(DataException e) {
    return ((SQLException) e.getCause()).getSQLState();
}

static int save(Connection connection, Form form) {
    return insertKey(connection, "INSERT INTO klienci (email, imie, wiek) VALUES (?, ?, ?)", form.email(), form.name(), form.age());
}

static String register(Connection connection, Form raw) {
    Form form = clean(raw);
    List<Problem> problems = validate(form);
    if (!problems.isEmpty()) return "popraw: " + problems;
    try {
        return "konto " + save(connection, form);
    } catch (DataException e) {
        if (state(e).equals("23505")) return "ten e-mail ma już konto";
        throw e; // awaria, a nie zła odpowiedź klienta
    }
}

`;
const RI = ['java.util.function.Predicate', 'java.util.Locale'];
const R = QUERY + RULES, B = R + BASE;
const X = (body, klocki = B, importy = []) => A(klocki, body, 'Exception', ['java.sql.*', ...RI, ...importy]);
const N_ = (body, klocki = '', importy = []) => A(klocki, body, 'Exception', importy);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Dane od klienta bywają puste, za długie, pomylone albo złośliwe. Sprawdzasz je dwa razy. Program robi to, żeby pomóc klientowi. Baza robi to, żeby nic złego nie zostało zapisane.' },
    { naglowek: 'Dwie linie obrony: walidacja w Service i w bazie', nowyNaglowek: 'Dwa miejsca, dwa cele', tekst: '- **Program:** szybka i miła odpowiedź. Pokazuje wszystkie błędy naraz i nazwy pól.\n- **Baza:** ostateczna pewność. `NOT NULL`, `UNIQUE`, `CHECK` i klucze obce działają także wtedy, gdy ktoś zapisuje dane skryptem.\n\nSprawdzanie w przeglądarce to tylko wygoda. Każdy może je ominąć.' },
    { naglowek: 'Dwie linie obrony jak bramka i siatka bezpieczeństwa', nowyNaglowek: 'Jak na lotnisku', tekst: 'Przy okienku ktoś mówi: „w paszporcie brakuje podpisu, proszę uzupełnić”. To miła pomoc. Przy samolocie bramka i tak wpuszcza tylko z ważną kartą. Nie dyskutuje, ale nikogo nie przepuści.' },
    { naglowek: 'Dane przechodzące przez dwie linie obrony', nowyNaglowek: 'Droga danych', tekst: 'Najpierw porządki, dopiero potem sprawdzanie:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Od formularza do tabeli',
      alt: 'Dane są najpierw porządkowane, potem sprawdzane przez reguły w programie, a na końcu przez ograniczenia w bazie.',
      steps: [{ code: 'formularz', lines: ['„ Anna@X.PL ”', 'wiek 20'], tone: 'host' }, { code: 'porządki', lines: ['strip, małe litery:', 'anna@x.pl'], tone: 'net' }, { code: 'reguły', lines: ['wszystkie błędy', 'naraz'], tone: 'net' }, { code: 'baza', lines: ['UNIQUE, CHECK,', 'NOT NULL'], tone: 'ok' }], note: 'Bez porządków „Anna@X.PL ” i „anna@x.pl” to dwa konta.' }] } },
    { naglowek: 'Walidacja w Service — pierwsza linia obrony', nowyNaglowek: 'Praktyka: lista reguł', tekst: 'Reguły na liście łatwo dopisać i przetestować. Zbierz wszystkie problemy, a nie tylko pierwszy:', kod: `static final List<Rule> RULES = List.of(
    Rule.of("email", "podaj adres z @", form -> form.email().contains("@")),
    Rule.of("imię",  "wpisz imię",      form -> !form.name().isBlank()),
    Rule.of("wiek",  "od 0 do 150",     form -> form.age() >= 0 && form.age() <= 150));

List<Problem> problems = RULES.stream()
        .flatMap(rule -> rule.check(form).stream())
        .toList();` },
    { naglowek: 'Ograniczenia bazy — ostatnia linia obrony', nowyNaglowek: 'Praktyka: ograniczenia w bazie', tekst: 'Nazwij je. Po nazwie poznasz, które pole jest złe:', kod: `CREATE TABLE klienci (
    id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email  VARCHAR(254) NOT NULL,
    wiek   INT NOT NULL,                              -- bez NOT NULL przejdzie pusty
    CONSTRAINT ck_wiek CHECK (wiek BETWEEN 0 AND 150)
);
CREATE UNIQUE INDEX uq_email ON klienci (LOWER(email));   -- PostgreSQL: Anna = anna` },
    { naglowek: 'Tłumaczenie błędów bazy na czytelny komunikat', nowyNaglowek: 'Typ, który nie przyjmie złych danych', tekst: 'Sprawdź raz, przy tworzeniu. Dalej metoda dostaje `Email`, więc nie musi pytać, czy jest poprawny:', kod: `record Email(String value) {
    Email {
        value = value.strip().toLowerCase(Locale.ROOT);
        if (!value.matches("[^@\\\\s]+@[^@\\\\s]+")) throw new IllegalArgumentException("zły e-mail");
    }
}

void register(Email email, Age age) { … }      // nie da się pomylić kolejności` },
    { naglowek: 'Dlaczego SELECT przed INSERT nie wystarczy', nowyNaglowek: 'Co sprawdzić gdzie', tekst: 'Reguły o jednym formularzu sprawdzi program. Reguły o całej tabeli musi domknąć baza:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Kto pilnuje reguły?',
      alt: 'Format sprawdza program. Zakres program i CHECK. Powtórkę i istnienie rodzica ostatecznie musi sprawdzić baza, bo dane zmieniają inni.',
      tables: [{ name: 'reguła', cols: ['przykład', 'program', 'baza'], rows: [['format', 'adres ma @', 'zwykle nie'], ['zakres', 'wiek od 0 do 150', 'CHECK'], ['wymagane pole', 'wpisz imię', 'NOT NULL'], ['bez powtórek', 'miły komunikat', 'UNIQUE, konieczne'], ['istnieje towar', 'miły komunikat', 'klucz obcy, konieczny']], cell: { '0,1': 'ok', '1,1': 'ok', '1,2': 'ok', '2,1': 'ok', '2,2': 'ok', '3,2': 'net', '4,2': 'net' } }], note: 'Między SELECT a INSERT ktoś może zająć ten sam e-mail.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring: `@Valid` oraz `@NotBlank`, `@Size`, `@Email` w klasie prośby.\n- Hibernate: te same adnotacje sprawdza jeszcze raz przed zapisem.\n- OpenAPI: długości i zakresy trafiają do opisu API.\n- Rekrutacja: „czy SELECT przed INSERT chroni przed duplikatem?”.' },
    { naglowek: 'Pułapka: poleganie wyłącznie na walidacji Service', nowyNaglowek: 'Pułapki', tekst: '- `CHECK (wiek > 0)` przepuszcza `NULL`. Dodaj `NOT NULL`.\n- `trim()` i pusty tekst: spacja to nie imię, użyj `isBlank()`.\n- Limit w programie większy niż w kolumnie: błąd dopiero z bazy.\n- Zbyt surowe reguły: nazwiska mają łączniki, apostrofy i polskie znaki.\n- `double` do pieniędzy.\n- Sprawdzanie nie zastępuje `PreparedStatement`.' },
    { naglowek: 'Sprawdzenie unikalności tylko przez SELECT (bez UNIQUE w bazie)', nowyNaglowek: 'Źle: sprawdzam i dopiero zapisuję', tekst: 'Dwie osoby mogą przejść sprawdzenie w tej samej chwili:', kod: `if (!dao.emailExists(email)) {      // obie prośby widzą: wolny
    dao.insert(email, name);        // obie zapisują: dwa konta
}` },
    { naglowek: 'Poprawka: UNIQUE w bazie jako ostateczna gwarancja', nowyNaglowek: 'Dobrze: zapisuję i czytam odpowiedź bazy', tekst: '`UNIQUE` wpuści tylko jedną z nich:', kod: `try {
    return new Registered(dao.insert(email, name));
} catch (ConflictException e) {     // kod 23505
    return new EmailTaken(email);
}` },
    { naglowek: 'Kiedy sama walidacja Service wystarcza', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Reguła prawdziwa zawsze (wiek nieujemny): program i `CHECK`.\n- Reguła, która często się zmienia (rabat do 20%): tylko program.\n- Reguła o innych wierszach: `UNIQUE`, klucz obcy albo warunek w samym `UPDATE`.\n- Reguła wymagająca obcej usługi (czy adres istnieje): poza transakcją, z planem na awarię.' },
    { naglowek: 'Podsumowanie', tekst: 'Uporządkuj dane, sprawdź je listą reguł i pokaż wszystkie problemy naraz. Ostatnie słowo zostaw bazie. Tam, gdzie się da, użyj typu, którego nie można utworzyć ze złą wartością.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Odrzuć pusty e-mail i imię z samych spacji. Porównaj isEmpty i isBlank.', hint: 'Spacja to znak, więc isEmpty jej nie wykryje.', solution: N_(`for (String text : List.of("", "   ", "\\t", "Anna")) System.out.println("[" + text.replace("\\t", "tab") + "] isEmpty " + text.isEmpty() + ", isBlank " + text.isBlank());`) },
    2: { prompt: 'Sprawdź formularz listą reguł i pokaż wszystkie problemy naraz.', hint: 'flatMap po wynikach reguł.', solution: X(`validate(new Form("bez-malpy", " ", 200)).forEach(problem -> System.out.println(problem.field() + ": " + problem.text()));
System.out.println("poprawny: " + validate(new Form("anna@x.pl", "Anna", 20)).isEmpty());`, R) },
    3: { prompt: 'Zarejestruj poprawnego klienta. Dane mają zbędne spacje i duże litery.', hint: 'Najpierw clean, potem validate.', solution: X(`try (Connection connection = open("z3")) {
    System.out.println(register(connection, new Form("  Anna@X.PL ", " Anna ", 20)));
    System.out.println(query(connection, "SELECT email || '|' || imie FROM klienci", row -> row.getString(1))); // [anna@x.pl|Anna]
}`) },
    4: { prompt: 'Zarejestruj dwa razy ten sam adres, raz dużymi literami. Drugi raz ma być odmowa.', hint: 'Po clean oba adresy są równe.', solution: X(`try (Connection connection = open("z4")) {
    System.out.println(register(connection, new Form("anna@x.pl", "Anna", 20)));
    System.out.println(register(connection, new Form("ANNA@x.pl", "Anna", 20)));
}`) },
    5: { prompt: 'Omiń program i zapisz złe dane wprost do bazy. Co zatrzyma każdą z nich?', hint: 'Wypisz SQLState.', solution: X(`try (Connection connection = open("z5")) {
    run(connection, "INSERT INTO klienci (email, imie, wiek) VALUES ('a@x.pl', 'Anna', 20)");
    for (String values : List.of("('a@x.pl', 'Ola', 20)", "('b@x.pl', NULL, 20)", "('c@x.pl', 'Ola', -5)", "('" + "d".repeat(40) + "', 'Ola', 5)")) {
        try {
            run(connection, "INSERT INTO klienci (email, imie, wiek) VALUES " + values);
        } catch (DataException e) {
            System.out.println(state(e)); // UNIQUE, NOT NULL, CHECK, za długi tekst
        }
    }
}`) },
    6: { prompt: 'Pokaż, że CHECK przepuszcza NULL. Popraw tabelę.', hint: 'Warunek z NULL nie jest fałszywy, tylko nieznany.', solution: X(`try (Connection connection = open("z6")) {
    run(connection, "CREATE TABLE ceny (cena INT CHECK (cena > 0))");
    System.out.println("bez NOT NULL zapisano " + run(connection, "INSERT INTO ceny VALUES (NULL)"));
    run(connection, "DELETE FROM ceny");
    run(connection, "ALTER TABLE ceny ALTER COLUMN cena SET NOT NULL");
    try {
        run(connection, "INSERT INTO ceny VALUES (NULL)");
    } catch (DataException e) {
        System.out.println("z NOT NULL odmowa " + state(e));
    }
}`) },
    7: { prompt: 'Uruchom 10 wątków z tym samym e-mailem. Ile kont powstanie bez UNIQUE i z UNIQUE?', hint: 'SELECT, bariera, INSERT.', solution: X(`for (boolean unique : new boolean[]{false, true}) {
    String url = "jdbc:h2:mem:z7" + unique + ";DB_CLOSE_DELAY=-1";
    try (Connection connection = DriverManager.getConnection(url)) {
        run(connection, "CREATE TABLE konta (email VARCHAR(30)" + (unique ? " UNIQUE" : "") + ")");
    }
    CyclicBarrier allChecked = new CyclicBarrier(10);
    try (var threads = Executors.newFixedThreadPool(10)) {
        for (int i = 0; i < 10; i++) threads.submit(() -> {
            try (Connection connection = DriverManager.getConnection(url)) {
                boolean free = number(connection, "SELECT COUNT(*) FROM konta WHERE email = 'a@x.pl'") == 0;
                allChecked.await(); // wszyscy już sprawdzili, nikt jeszcze nie zapisał
                if (free) run(connection, "INSERT INTO konta VALUES ('a@x.pl')");
            } catch (DataException e) {
                // odmowa bazy: ktoś był szybszy
            }
            return null;
        });
    }
    try (Connection connection = DriverManager.getConnection(url)) {
        System.out.println((unique ? "z UNIQUE: " : "bez UNIQUE: ") + number(connection, "SELECT COUNT(*) FROM konta")); // 10, 1
    }
}`, QUERY, [CON + 'CyclicBarrier', CON + 'Executors']) },
    8: { prompt: 'Zrób typ Email, którego nie da się utworzyć ze złą wartością.', hint: 'Kompaktowy konstruktor rekordu.', solution: N_(`System.out.println(new Email("  Anna@X.PL "));
System.out.println(new Email("anna@x.pl").equals(new Email("ANNA@x.pl"))); // true
try {
    new Email("bez-malpy");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`, `record Email(String value) {
    Email {
        value = value.strip().toLowerCase(Locale.ROOT);
        if (!value.matches("[^@\\\\s]+@[^@\\\\s]+")) throw new IllegalArgumentException("zły e-mail: " + value);
    }
}

`, ['java.util.Locale']) },
    9: { prompt: 'Zamień tekst z formularza na liczbę bez wywracania programu.', hint: 'NumberFormatException to odmowa.', solution: N_(`for (String text : List.of("20", " 7 ", "abc", "", "99999999999", "2.5")) System.out.println("[" + text + "] → " + parse(text).map(String::valueOf).orElse("wpisz liczbę całkowitą"));`, `static Optional<Integer> parse(String text) {
    try {
        return Optional.of(Integer.parseInt(text.strip()));
    } catch (NumberFormatException e) {
        return Optional.empty();
    }
}

`) },
    10: { prompt: 'Sprawdź cenę: dodatnia, najwyżej dwa miejsca po przecinku, najwyżej 9999,99.', hint: 'BigDecimal i stripTrailingZeros().scale().', solution: N_(`for (String text : List.of("19.99", "5", "10.000", "0", "1.999", "10000")) System.out.println(text + ": " + check(new BigDecimal(text)));`, `static String check(BigDecimal price) {
    if (price.signum() <= 0) return "musi być większa od zera";
    if (price.stripTrailingZeros().scale() > 2) return "najwyżej dwa miejsca po przecinku";
    if (price.compareTo(new BigDecimal("9999.99")) > 0) return "za duża";
    return "ok";
}

`, ['java.math.BigDecimal']) },
    11: { prompt: 'Policz, ile razy pytano bazę przy 10 formularzach, z których 6 jest złych.', hint: 'Licz wejścia do save.', solution: X(`try (Connection connection = open("z11")) {
    int saves = 0;
    for (int i = 0; i < 10; i++) {
        Form form = clean(new Form(i < 6 ? "zły" + i : "k" + i + "@x.pl", "Ola", 20));
        if (validate(form).isEmpty()) {
            saves++;
            save(connection, form);
        }
    }
    System.out.println("zapytań do bazy " + saves); // 4
}`) },
    12: { prompt: 'Sprawdź regułę łączącą dwa pola: koniec urlopu nie może być przed początkiem.', hint: 'LocalDate.isBefore.', solution: N_(`System.out.println(new Leave(LocalDate.of(2027, 7, 1), LocalDate.of(2027, 7, 10)).days() + " dni");
try {
    new Leave(LocalDate.of(2027, 7, 10), LocalDate.of(2027, 7, 1));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`, `record Leave(LocalDate from, LocalDate to) {
    Leave {
        if (to.isBefore(from)) throw new IllegalArgumentException("koniec jest przed początkiem");
    }

    long days() {
        return ChronoUnit.DAYS.between(from, to) + 1;
    }
}

`, ['java.time.LocalDate', 'java.time.temporal.ChronoUnit']) },
    13: { prompt: 'Dodaj tę samą regułę o datach do bazy.', hint: 'CHECK na dwóch kolumnach.', solution: X(`try (Connection connection = open("z13")) {
    run(connection, "CREATE TABLE urlopy (od DATE NOT NULL, do_dnia DATE NOT NULL, CONSTRAINT ck_daty CHECK (do_dnia >= od))");
    System.out.println("zapisano " + run(connection, "INSERT INTO urlopy VALUES (DATE '2027-07-01', DATE '2027-07-10')"));
    try {
        run(connection, "INSERT INTO urlopy VALUES (DATE '2027-07-10', DATE '2027-07-01')");
    } catch (DataException e) {
        System.out.println("odmowa " + state(e) + ", widać nazwę: " + e.getCause().getMessage().toUpperCase().contains("CK_DATY"));
    }
}`) },
    14: { prompt: 'Dopuść tylko daty, które istnieją. Sprawdź 30 lutego.', hint: 'ISO_LOCAL_DATE jest ścisłe.', solution: N_(`for (String text : List.of("2028-02-29", "2027-02-29", "2027-02-30", "1.5.2027")) {
    try {
        System.out.println(LocalDate.parse(text) + " ok");
    } catch (DateTimeParseException e) {
        System.out.println(text + ": nie ma takiej daty albo zły zapis");
    }
}`, '', ['java.time.LocalDate', 'java.time.format.DateTimeParseException']) },
    15: { prompt: 'Przyjmij status tylko z listy dozwolonych.', hint: 'enum i valueOf.', solution: N_(`for (String text : List.of("NOWE", "nowe", "USUN_WSZYSTKO")) System.out.println(text + " → " + parse(text).map(Enum::name).orElse("dozwolone: " + List.of(Status.values())));`, `enum Status {
    NOWE, OPLACONE, WYSLANE
}

static Optional<Status> parse(String text) {
    return List.of(Status.values()).stream().filter(status -> status.name().equalsIgnoreCase(text)).findFirst();
}

`) },
    16: { prompt: 'Weź z prośby tylko dozwolone pola. Klient dopisał „admin”: true.', hint: 'Osobny rekord prośby bez pola admin.', solution: N_(`Map<String, String> request = Map.of("name", "Anna", "admin", "true", "email", "anna@x.pl");
Set<String> allowed = Set.of("name", "email");
Set<String> unknown = new TreeSet<>(request.keySet());
unknown.removeAll(allowed);
System.out.println("nieznane pola: " + unknown);
System.out.println(new Register(request.get("email"), request.get("name"))); // admin nie ma jak przejść`, `record Register(String email, String name) {
}

`, ['java.util.Set', 'java.util.TreeSet']) },
    17: { prompt: 'Policz długość tekstu z emoji trzema sposobami. Który pasuje do kolumny?', hint: 'length, codePointCount, bajty UTF-8.', solution: N_(`String text = "żaba🐸";
System.out.println("length " + text.length() + ", znaków " + text.codePointCount(0, text.length()) + ", bajtów " + text.getBytes(StandardCharsets.UTF_8).length);
// PostgreSQL: VARCHAR(5) liczy znaki, więc ten tekst się zmieści`, '', ['java.nio.charset.StandardCharsets']) },
    18: { prompt: 'Dwa tak samo wyglądające napisy „ż” nie są równe. Napraw to przed zapisem.', hint: 'Normalizer.Form.NFC.', solution: N_(`String one = "\\u017c", two = "z\\u0307"; // jeden znak oraz z i kropka
System.out.println("równe: " + one.equals(two));
System.out.println("po ujednoliceniu: " + one.equals(Normalizer.normalize(two, Normalizer.Form.NFC)));`, '', ['java.text.Normalizer']) },
    19: { prompt: 'Sprawdź, czy limity w programie zgadzają się z kolumnami w bazie.', hint: 'DatabaseMetaData.getColumns i COLUMN_SIZE.', solution: X(`Map<String, Integer> limits = new TreeMap<>(Map.of("EMAIL", 30, "IMIE", 50)); // 50 to pomyłka
try (Connection connection = open("z19"); ResultSet columns = connection.getMetaData().getColumns(null, null, "KLIENCI", null)) {
    while (columns.next()) {
        Integer limit = limits.get(columns.getString("COLUMN_NAME"));
        if (limit != null) System.out.println(columns.getString("COLUMN_NAME") + ": program " + limit + ", baza " + columns.getInt("COLUMN_SIZE") + (limit <= columns.getInt("COLUMN_SIZE") ? " ok" : " ŹLE"));
    }
}`) },
    20: { prompt: 'Zabroń w bazie dwóch adresów różniących się tylko wielkością liter.', hint: 'Kolumna wyliczana LOWER(email) z UNIQUE.', solution: X(`try (Connection connection = open("z20")) {
    run(connection, "CREATE TABLE konta (email VARCHAR(30) NOT NULL, email_klucz VARCHAR(30) GENERATED ALWAYS AS (LOWER(email)), UNIQUE (email_klucz))");
    run(connection, "INSERT INTO konta (email) VALUES ('Anna@x.pl')");
    try {
        run(connection, "INSERT INTO konta (email) VALUES ('anna@X.pl')"); // w PostgreSQL wystarczy indeks na LOWER(email)
    } catch (DataException e) {
        System.out.println("odmowa " + state(e));
    }
}`) },
    21: { prompt: 'Dodaj CHECK do tabeli, w której są już złe dane. Najpierw je znajdź i popraw.', hint: 'ALTER TABLE sprawdza stare wiersze.', solution: X(`try (Connection connection = open("z21")) {
    run(connection, "CREATE TABLE towary (id INT, cena INT)");
    run(connection, "INSERT INTO towary VALUES (1, 20), (2, -5), (3, NULL)");
    String add = "ALTER TABLE towary ADD CONSTRAINT ck_cena CHECK (cena IS NOT NULL AND cena > 0)";
    try {
        run(connection, add);
    } catch (DataException e) {
        System.out.println("odmowa " + state(e) + ", złe wiersze " + query(connection, "SELECT id FROM towary WHERE cena IS NULL OR cena <= 0 ORDER BY id", row -> row.getInt(1)));
    }
    run(connection, "UPDATE towary SET cena = 1 WHERE cena IS NULL OR cena <= 0"); // prawdziwą wartość ustal z właścicielem danych
    run(connection, add);
    System.out.println("ograniczenie dodane");
}`) },
    22: { prompt: 'Sprawdź regułę o wielu wierszach: najwyżej 3 zamówienia na klienta, także przy 10 wątkach.', hint: 'Zablokuj wiersz klienta przez FOR UPDATE.', solution: X(`String url = "jdbc:h2:mem:z22;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=5000";
try (Connection connection = DriverManager.getConnection(url)) {
    run(connection, "CREATE TABLE klienci (id INT PRIMARY KEY)");
    run(connection, "CREATE TABLE zamowienia (klient INT REFERENCES klienci)");
    run(connection, "INSERT INTO klienci VALUES (1)");
}
try (var threads = Executors.newFixedThreadPool(10)) {
    for (int i = 0; i < 10; i++) threads.submit(() -> {
        try (Connection connection = DriverManager.getConnection(url)) {
            connection.setAutoCommit(false);
            query(connection, "SELECT id FROM klienci WHERE id = 1 FOR UPDATE", row -> row.getInt(1)); // inni czekają
            if (number(connection, "SELECT COUNT(*) FROM zamowienia WHERE klient = 1") < 3) run(connection, "INSERT INTO zamowienia VALUES (1)");
            connection.commit();
        }
        return null;
    });
}
try (Connection connection = DriverManager.getConnection(url)) {
    System.out.println("zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia")); // 3
}`, QUERY, [CON + 'Executors']) },
    23: { prompt: 'Znajdź zbyt surową regułę: przepuść prawdziwe nazwiska, odrzuć puste i z cyframi.', hint: '\\p{L} to dowolna litera.', solution: N_(`Pattern strict = Pattern.compile("[A-Za-z]+"), fair = Pattern.compile("\\\\p{L}[\\\\p{L} .'’-]*");
for (String name : List.of("Nowak", "Żółć", "Nowak-Kos", "O'Brien", "R2D2", " "))
    System.out.println("[" + name + "] surowa " + strict.matcher(name).matches() + ", rozsądna " + fair.matcher(name).matches());`, '', ['java.util.regex.Pattern']) },
    24: { prompt: 'Pokaż, że walidacja nie zastępuje PreparedStatement: nazwisko O\'Brien.', hint: 'Apostrof kończy napis w SQL.', solution: X(`try (Connection connection = open("z24")) {
    String name = "O'Brien"; // poprawne nazwisko
    try {
        connection.createStatement().execute("INSERT INTO klienci (email, imie, wiek) VALUES ('o@x.pl', '" + name + "', 30)");
    } catch (SQLException e) {
        System.out.println("sklejanie: " + e.getSQLState());
    }
    System.out.println("parametr: konto " + save(connection, new Form("o@x.pl", name, 30)));
}`) },
    25: { prompt: 'Zapisz odrzucone formularze do statystyki: które pole najczęściej jest złe.', hint: 'Mapa pole → liczba, bez danych osobowych.', solution: X(`Map<String, Integer> statistics = new TreeMap<>();
for (Form form : List.of(new Form("zły", "Ola", 20), new Form("zły", "", 20), new Form("ok@x.pl", "", 999)))
    validate(form).forEach(problem -> statistics.merge(problem.field(), 1, Integer::sum));
System.out.println(statistics); // {email=2, imię=2, wiek=1}`, R) },
    26: { prompt: 'Zaproponuj wolny login, gdy ten jest zajęty. Wyścig ma być bezpieczny.', hint: 'Próbuj INSERT, a nie SELECT.', solution: X(`try (Connection connection = open("z26")) {
    run(connection, "CREATE TABLE loginy (login VARCHAR(20) PRIMARY KEY)");
    for (int i = 0; i < 3; i++) System.out.println(create(connection, "anna"));
}`, B + `static String create(Connection connection, String wanted) {
    for (int i = 1; i <= 100; i++) {
        String login = i == 1 ? wanted : wanted + i;
        try {
            run(connection, "INSERT INTO loginy VALUES (?)", login);
            return login; // anna, anna2, anna3
        } catch (DataException e) {
            if (!state(e).equals("23505")) throw e;
        }
    }
    throw new IllegalStateException("brak wolnych loginów");
}

`) },
    27: { prompt: 'Wczytaj plik z klientami. Zapisz dobre wiersze, a dla złych podaj numer i powód.', hint: 'Numer wiersza w raporcie.', solution: X(`List<String> lines = List.of("anna@x.pl;Anna;20", "zły;Ola;30", "ola@x.pl;Ola", "ela@x.pl;Ela;x", "Anna@x.pl;Anna;21", "iga@x.pl;Iga;9");
try (Connection connection = open("z27")) {
    int saved = 0;
    for (int i = 0; i < lines.size(); i++) {
        String[] parts = lines.get(i).split(";", -1);
        String result;
        if (parts.length != 3) result = "powinny być 3 pola";
        else if (!parts[2].matches("\\\\d{1,3}")) result = "wiek nie jest liczbą";
        else result = register(connection, new Form(parts[0], parts[1], Integer.parseInt(parts[2])));
        if (result.startsWith("konto")) saved++;
        else System.out.println("wiersz " + (i + 1) + ": " + result);
    }
    System.out.println("zapisano " + saved); // 2
}`) },
    28: { prompt: 'Cofnij konto, gdy drugi zapis (bonus) nie przejdzie ograniczenia.', hint: 'Oba zapisy w jednej transakcji.', solution: X(`try (Connection connection = open("z28")) {
    run(connection, "CREATE TABLE bonusy (klient INT REFERENCES klienci, kwota INT NOT NULL CHECK (kwota BETWEEN 1 AND 100))");
    connection.setAutoCommit(false);
    for (int bonus : new int[]{50, 5000}) {
        try {
            int id = save(connection, new Form("k" + bonus + "@x.pl", "Ola", 20));
            run(connection, "INSERT INTO bonusy VALUES (?, ?)", id, bonus);
            connection.commit();
            System.out.println("bonus " + bonus + " przyznany");
        } catch (DataException e) {
            connection.rollback();
            System.out.println("bonus " + bonus + ": " + state(e) + ", klientów " + number(connection, "SELECT COUNT(*) FROM klienci")); // 1
        }
    }
}`) },
    29: { prompt: 'Przetestuj reguły na granicach: -1, 0, 150, 151 oraz adres mający 30 i 31 znaków.', hint: 'Błędy siedzą na granicach.', solution: X(`Map<Integer, Boolean> ages = new TreeMap<>(Map.of(-1, false, 0, true, 150, true, 151, false));
ages.forEach((age, expected) -> System.out.println("wiek " + age + ": " + (validate(new Form("a@x.pl", "Ola", age)).isEmpty() == expected ? "OK" : "ŹLE")));
for (int length : new int[]{30, 31}) {
    String email = "a".repeat(length - 5) + "@x.pl";
    System.out.println("adres " + length + ": " + (validate(new Form(email, "Ola", 20)).isEmpty() == (length <= 30) ? "OK" : "ŹLE"));
}`, R) },
    30: { prompt: 'Złóż rejestrację: porządki, reguły, typ Email, zapis, tłumaczenie UNIQUE, statystyka i test z 8 wątkami.', hint: 'Suma wyników musi się zgadzać.', solution: X(`String url = "jdbc:h2:mem:z30;DB_CLOSE_DELAY=-1";
open("z30").close();
List<Form> forms = new ArrayList<>();
for (int i = 0; i < 40; i++) forms.add(i % 4 == 0 ? new Form("zły", "", -1) : new Form(" K" + i % 10 + "@X.pl ", "Ola", 20));
Map<String, Integer> results = new ConcurrentSkipListMap<>();
try (var threads = Executors.newFixedThreadPool(8)) {
    for (Form form : forms) threads.submit(() -> {
        try (Connection connection = DriverManager.getConnection(url)) {
            String result = register(connection, form);
            results.merge(result.startsWith("konto") ? "konto" : result.startsWith("popraw") ? "popraw dane" : "zajęty", 1, Integer::sum);
        }
        return null;
    });
}
try (Connection connection = DriverManager.getConnection(url)) {
    long rows = number(connection, "SELECT COUNT(*) FROM klienci");
    System.out.println(results + ", suma 40: " + (results.values().stream().mapToInt(Integer::intValue).sum() == 40));
    System.out.println("wierszy tyle co kont: " + (rows == results.get("konto")) + ", bez powtórek: " + (rows == number(connection, "SELECT COUNT(DISTINCT LOWER(email)) FROM klienci")));
}`, B, [CON + 'ConcurrentSkipListMap', CON + 'Executors']) },
  },
  quiz: {
    1: J('B', 'CHECK i pusta wartość. Co wypisze:', ['0', '1', 'Błąd 23513', 'null'], 'Porównanie NULL > 0 daje „nie wiadomo”, a CHECK odrzuca tylko fałsz. Dodaj NOT NULL.', `Statement s = connection.createStatement();
s.execute("CREATE TABLE ceny (cena INT CHECK (cena > 0))");
System.out.println(s.executeUpdate("INSERT INTO ceny VALUES (NULL)"));`),
    2: J('D', 'Dwa razy NULL w kolumnie UNIQUE. Ile wierszy będzie?', ['0', '1', 'Błąd 23505', '2'], 'NULL nie jest równy innemu NULL, więc UNIQUE go przepuszcza. Od PostgreSQL 15 można dodać NULLS NOT DISTINCT.', `Statement s = connection.createStatement();
s.execute("CREATE TABLE k (email VARCHAR(20) UNIQUE)");
s.executeUpdate("INSERT INTO k VALUES (NULL)");
s.executeUpdate("INSERT INTO k VALUES (NULL)");
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM k");
row.next();
System.out.println(row.getInt(1));`),
    3: J('A', 'Adresy różnią się wielkością liter. Ile wierszy będzie?', ['2', '1', '0', 'Błąd 23505'], 'Dla UNIQUE to dwa różne teksty. Zamieniaj adres na małe litery albo zrób indeks na LOWER(email).', `Statement s = connection.createStatement();
s.execute("CREATE TABLE k (email VARCHAR(20) UNIQUE)");
s.executeUpdate("INSERT INTO k VALUES ('Anna@x.pl')");
s.executeUpdate("INSERT INTO k VALUES ('anna@x.pl')");
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM k");
row.next();
System.out.println(row.getInt(1));`),
    4: J('C', 'Tekst z samych spacji. Co wypisze:', ['true true', 'false false', 'false true', 'true false'], 'Spacje to znaki, więc tekst nie jest pusty. isBlank() sprawdza, czy jest w nim coś poza spacjami.', `String name = "   ";
System.out.println(name.isEmpty() + " " + name.isBlank());`),
    5: J('B', 'Za długi tekst dla kolumny. Co się stanie?', ['Baza zapisze pierwsze 5 znaków', 'Wyjątek o kodzie 22001', 'Kolumna sama się powiększy', 'Zapisze się NULL'], 'H2 i PostgreSQL odrzucają za długi tekst. Sprawdź długość wcześniej, żeby odpowiedzieć po ludzku.', `Statement s = connection.createStatement();
s.execute("CREATE TABLE k (imie VARCHAR(5))");
s.executeUpdate("INSERT INTO k VALUES ('Aleksandra')");`, [], { ocz: 'BLAD 22001' }),
    6: J('D', 'Cena z trzema miejscami po przecinku w kolumnie DECIMAL(10,2). Co wypisze:', ['1.999', '1.99', 'Błąd', '2.00'], 'Baza po cichu zaokrągla. Jeśli tego nie chcesz, sprawdź liczbę miejsc przed zapisem.', `Statement s = connection.createStatement();
s.execute("CREATE TABLE ceny (cena DECIMAL(10,2))");
s.executeUpdate("INSERT INTO ceny VALUES (1.999)");
ResultSet row = s.executeQuery("SELECT cena FROM ceny");
row.next();
System.out.println(row.getBigDecimal(1));`),
    7: J('A', 'Porządki przed zapisem. Co wypisze:', ['[anna@x.pl]', '[ Anna@X.PL ]', '[Anna@X.PL]', '[ANNA@X.PL]'], 'strip() usuwa spacje z brzegów, a toLowerCase() zamienia litery na małe.', `String email = " Anna@X.PL ";
System.out.println("[" + email.strip().toLowerCase(java.util.Locale.ROOT) + "]");`),
    8: J('C', 'Długość napisu z emoji. Co wypisze:', ['1 1', '1 2', '2 1', '2 2'], 'length() liczy jednostki UTF-16, a żaba zajmuje dwie. Prawdziwą liczbę znaków poda codePointCount.', `String frog = "🐸";
System.out.println(frog.length() + " " + frog.codePointCount(0, frog.length()));`),
    9: J('B', 'Zbieranie problemów. Co wypisze:', ['[e-mail]', '[e-mail, wiek]', '[wiek]', '[]'], 'Brak return po pierwszym problemie sprawia, że klient zobaczy wszystkie naraz.', `String email = "";
int age = -1;
List<String> problems = new ArrayList<>();
if (email.isBlank()) problems.add("e-mail");
if (age < 0) problems.add("wiek");
System.out.println(problems);`),
    10: J('D', 'Tekst zamiast liczby. Co się stanie?', ['Wypisze 0', 'Wypisze null', 'Błąd kompilacji', 'NumberFormatException'], 'To zwykła pomyłka klienta. Złap ją i odpowiedz „wpisz liczbę”, a nie kodem 500.', `String fromForm = "dwadzieścia";
System.out.println(Integer.parseInt(fromForm));`, [], { ocz: 'BLAD NumberFormatException' }),
    11: J('A', 'Regex na nazwisko. Co wypisze:', ['false true', 'true true', 'true false', 'false false'], '[A-Za-z] nie zna polskich liter. \\p{L} oznacza dowolną literę w dowolnym alfabecie.', `String name = "Żółć";
System.out.println(name.matches("[A-Za-z]+") + " " + name.matches("\\\\p{L}+"));`),
    12: J('C', 'Wzór bez pełnego dopasowania. Co wypisze:', ['false false', 'true true', 'false true', 'true false'], 'matches() wymaga, by pasował cały tekst. find() szuka fragmentu, więc do sprawdzania danych się nie nadaje.', `String code = "00-123; DROP";
var matcher = java.util.regex.Pattern.compile("\\\\d{2}-\\\\d{3}").matcher(code);
System.out.println(matcher.matches() + " " + matcher.reset().find());`),
    13: Q('B', 'Po co sprawdzać dane w programie, skoro baza i tak odrzuci złe?', ['Bo baza nie zna liczb ujemnych', 'Bo program poda jasny opis wszystkich błędów naraz', 'Bo ograniczenia w bazie działają tylko nocą', 'Bo bez tego INSERT się nie skompiluje'], 'Baza zatrzyma się na pierwszym błędzie i opisze go swoim językiem.'),
    14: Q('D', 'Po co ograniczenia w bazie, skoro program sprawdza dane?', ['Żeby zapytania SELECT były krótsze', 'Żeby program nie musiał już używać transakcji ani sprawdzać danych', 'Żeby klient widział nazwy tabel', 'Bo do bazy piszą też skrypty, inne programy i kod z błędem'], 'Ograniczenie działa zawsze, niezależnie od tego, kto zapisuje.'),
    15: Q('A', 'Czy sprawdzanie w przeglądarce wystarczy?', ['Nie, prośbę można wysłać z pominięciem formularza', 'Tak, przeglądarka blokuje złe prośby na serwerze', 'Tak, jeśli formularz ma atrybut required', 'Nie, bo przeglądarka nie zna regexów'], 'Wystarczy curl albo Postman. W przeglądarce sprawdzasz dla wygody klienta.'),
    16: Q('C', 'Co zrobić najpierw: strip() czy sprawdzenie długości?', ['Sprawdzenie, bo strip zmienia dane klienta', 'Kolejność nie ma znaczenia dla wyniku', 'strip(), bo sprawdzasz to, co zapiszesz', 'Sprawdzenie, a strip dopiero w bazie'], 'Inaczej spacja na końcu może odrzucić dobry adres albo przepuścić puste imię.'),
    17: Q('B', 'Czy hasło też wolno potraktować strip() i toLowerCase()?', ['Tak, ułatwi to klientom logowanie', 'Nie, to zmieni hasło i je osłabi', 'Tak, ale tylko przy rejestracji', 'Nie, bo hasło nie jest tekstem'], 'Porządkuj tylko pola, w których to nic nie znaczy. Hasło przyjmij dokładnie takie, jakie wpisano.'),
    18: Q('D', 'SELECT pokazał, że e-mail jest wolny. Czy INSERT na pewno się uda?', ['Tak, SELECT rezerwuje wartość dla tej prośby', 'Tak, jeśli oba są w tej samej metodzie', 'Tak, o ile tabela ma klucz główny', 'Nie, ktoś mógł zająć go w międzyczasie'], 'Pewność daje tylko UNIQUE. SELECT może służyć do szybkiej podpowiedzi.'),
    19: Q('A', 'Jak ma wyglądać odpowiedź na złe dane?', ['Lista: pole i co poprawić', 'Jedno zdanie „błędne dane”', 'Tekst wyjątku z bazy', 'Kod 500 i przeprosiny'], 'Formularz może wtedy podświetlić właściwe pola.'),
    20: Q('C', 'Limit w programie to 100 znaków, a kolumna ma 50. Co się stanie przy 80 znakach?', ['Baza powiększy kolumnę do 80', 'Program sam skróci tekst do 50', 'Program przepuści, a baza zgłosi błąd', 'Zapisze się połowa tekstu'], 'Klient zobaczy awarię zamiast podpowiedzi. Trzymaj limity zgodne i pilnuj tego testem.'),
    21: Q('B', 'Co daje typ Email zamiast String?', ['Szybszy zapis do bazy', 'Pewność, że wartość jest już sprawdzona', 'Automatyczne wysyłanie wiadomości', 'Możliwość zapisania dwóch adresów'], 'Kompilator nie pozwoli też pomylić adresu z imieniem w parametrach.'),
    22: Q('D', 'Hasło „parse, don\'t validate” zachęca, żeby:', ['nie sprawdzać danych w programie, tylko od razu je zapisywać', 'sprawdzać te same dane w każdej metodzie', 'zamieniać wszystko na tekst', 'zamienić surowy tekst na typ, który gwarantuje poprawność'], 'Sprawdzasz raz, na wejściu. Dalej nie trzeba pamiętać, czy ktoś już sprawdził.'),
    23: Q('A', 'Spring: co uruchamia adnotacje @NotBlank i @Size w klasie prośby?', ['@Valid przy parametrze kontrolera', 'Samo dodanie ich do pól', '@Transactional na usłudze', 'Klucz główny w tabeli'], 'Bez @Valid (lub @Validated) adnotacje nic nie robią. To częsta przyczyna „niedziałającej walidacji”.'),
    24: Q('C', 'Spring: @Valid znalazł błędy. Jaki wyjątek i kod domyślnie?', ['SQLException i 500', 'NullPointerException i 404', 'MethodArgumentNotValidException i 400', 'IOException i 503'], 'Obsłuż go w @RestControllerAdvice, żeby oddać listę pól w swoim formacie.'),
    25: Q('B', '@NotNull, @NotEmpty, @NotBlank. Która odrzuci "   "?', ['@NotNull', '@NotBlank', '@NotEmpty', 'Żadna z nich'], '@NotEmpty wymaga długości większej od zera, a trzy spacje ją mają.'),
    26: Q('D', '@Size(max = 10) i wartość null. Wynik?', ['Błąd, bo null ma mniej niż jeden znak', 'NullPointerException', 'Zamiana na pusty tekst', 'Przejdzie, trzeba dodać @NotNull'], 'Większość adnotacji pomija null, tak jak CHECK w bazie. Obowiązkowość to osobna reguła.'),
    27: Q('A', 'Lista pozycji w zamówieniu: jak sprawdzić każdą pozycję?', ['List<@Valid Item> w klasie prośby', 'Wystarczy @Size na liście', 'Dodać @Id do pozycji', 'Zamienić listę na jeden tekst'], 'Bez @Valid sprawdzona będzie tylko sama lista, a nie jej elementy.'),
    28: Q('C', 'Która reguła pasuje do CHECK w bazie?', ['Rabat w tym tygodniu najwyżej 15%', 'Adres e-mail naprawdę istnieje', 'Ilość towaru nie może być ujemna', 'Klient ma najwyżej trzy otwarte zamówienia'], 'Jest prawdziwa zawsze i dotyczy jednego wiersza. Zmienne promocje lepiej trzymać w programie.'),
    29: Q('B', 'Czy CHECK może sprawdzić inne wiersze tabeli?', ['Tak, to jego główne zadanie', 'W praktyce nie, służy do jednego wiersza', 'Tak, ale tylko w PostgreSQL przez podzapytanie', 'Nie, bo CHECK działa tylko na liczbach'], 'PostgreSQL nie pozwala na podzapytania w CHECK. Użyj UNIQUE, klucza obcego, blokady albo EXCLUDE.'),
    30: Q('D', 'Rezerwacje tego samego pokoju nie mogą się nakładać. Co pomoże w PostgreSQL?', ['NOT NULL na obu datach', 'UNIQUE (pokój)', 'CHECK (od < do)', 'EXCLUDE USING gist z zakresem dat'], 'To ograniczenie porównuje zakresy między wierszami. Dwie osoby nie zarezerwują tych samych dni.'),
    31: Q('A', 'Tylko jeden aktywny koszyk na klienta. Jak zapisać to w PostgreSQL?', ['Indeks UNIQUE z warunkiem WHERE aktywny', 'CHECK (aktywny = 1)', 'NOT NULL na kolumnie aktywny', 'DEFAULT true na kolumnie aktywny'], 'Indeks częściowy obejmuje tylko aktywne koszyki. Starych może być wiele.'),
    32: Q('C', 'Tabela ma 50 mln wierszy, dodajesz CHECK w PostgreSQL. Jak nie zablokować jej na długo?', ['Dodać go w południe', 'Usunąć tabelę i utworzyć od nowa', 'ADD CONSTRAINT … NOT VALID, potem VALIDATE CONSTRAINT', 'Zamienić CHECK na komentarz'], 'NOT VALID pilnuje nowych wierszy od razu, a stare sprawdza osobny krok z lżejszą blokadą.'),
    33: Q('B', 'Baza odrzuca nowe ograniczenie z powodu starych danych. Co zrobić?', ['Zrezygnować z ograniczenia, bo starych danych nie wolno zmieniać', 'Znaleźć złe wiersze, ustalić poprawne wartości i poprawić', 'Usunąć wszystkie wiersze z tabeli', 'Wstawić zera bez pytania'], 'Właściciel danych powinien zdecydować, co jest poprawne. Kopię złych wierszy zachowaj.'),
    34: Q('D', 'Czy walidacja chroni przed SQL injection?', ['Tak, wystarczy zakazać słowa DROP', 'Tak, jeśli tekst ma mniej niż 50 znaków', 'Tak, po zamianie na małe litery', 'Nie, chroni PreparedStatement'], 'O\'Brien to dobre nazwisko, a i tak zepsuje sklejone zapytanie.'),
    35: Q('A', 'Klient wpisał <script> w komentarzu. Gdzie zadziałać?', ['Przy wyświetlaniu: zamienić znaki HTML', 'Przy zapisie: usunąć wszystkie znaki <', 'W bazie: dodać UNIQUE', 'W adresie URL strony'], 'Komentarz „2 < 3” jest poprawny. React i szablony robią taką zamianę domyślnie.'),
    36: Q('C', 'Prośba zawiera dodatkowe pole "admin": true, a kontroler wczytuje ją wprost do encji. Co grozi?', ['Nic, nieznane pola są zawsze pomijane', 'Baza odrzuci słowo admin', 'Klient może sam nadać sobie uprawnienia', 'Encja straci swój numer'], 'To mass assignment. Przyjmuj osobną klasę tylko z dozwolonymi polami.'),
    37: Q('B', 'Lista dozwolonych wartości czy lista zakazanych?', ['Zakazanych, bo jest krótsza i łatwiej ją przeczytać', 'Dozwolonych, bo nie trzeba przewidzieć każdego zła', 'Obie są tak samo dobre', 'Żadna, wystarczy długość'], 'Zakazaną wartość zawsze da się zapisać inaczej. Dozwolonych jest skończenie wiele.'),
    38: Q('D', 'Jak zapisać regułę „dozwolone statusy” w kodzie?', ['Komentarzem nad polem', 'Tekstem w pliku README', 'Zmienną typu Object', 'Typem enum'], 'Kompilator nie przepuści literówki. W bazie dodaj CHECK (status IN (…)).'),
    39: Q('A', 'Do pieniędzy użyto double. Która walidacja zawiedzie?', ['Najwyżej dwa miejsca po przecinku', 'Większa od zera', 'Mniejsza od miliona', 'Pole nie jest puste'], '0.1 nie ma dokładnego zapisu w double, więc nie wiadomo, ile jest miejsc. Użyj BigDecimal albo groszy.'),
    40: Q('C', 'BigDecimal("2.50").equals(new BigDecimal("2.5")). Czemu trzeba uważać?', ['Bo zgłosi wyjątek', 'Bo wynik jest losowy', 'Bo odda false: liczy się też liczba miejsc', 'Bo porównuje tylko całości'], 'Wartości porównuj przez compareTo(…) == 0.'),
    41: Q('B', 'Data z formularza: 30 lutego. Co powinno ją zatrzymać?', ['Baza zamieni ją na 2 marca', 'LocalDate.parse zgłosi wyjątek', 'Przeglądarka zawsze ją poprawi', 'Nic, to poprawna data'], 'Uważaj na stare SimpleDateFormat: domyślnie po cichu przesuwa ją na marzec.'),
    42: Q('D', '„Data urodzenia nie może być z przyszłości”. Co podać regule, żeby dało się ją testować?', ['Datę wpisaną na stałe w kodzie', 'Strefę czasową klienta z ciasteczka', 'Liczbę dni od 1900 roku', 'Zegar (Clock) jako parametr'], 'W teście ustawisz dowolny dzień. LocalDate.now() wewnątrz reguły tego nie pozwala.'),
    43: Q('A', 'Które wartości najlepiej przetestować dla „od 0 do 150”?', ['-1, 0, 150, 151', '10, 20, 30, 40', '75 i jeszcze raz 75', 'Tylko 0'], 'Pomyłki < zamiast <= wychodzą właśnie na granicach.'),
    44: Q('C', 'Regex na e-mail ma 400 znaków i odrzuca adresy z plusem. Co zrobić?', ['Wydłużyć go do 800 znaków', 'Zakazać plusów w regulaminie', 'Prosta reguła z @, a istnienie potwierdzić wiadomością', 'Usunąć pole e-mail'], 'anna+sklep@x.pl to poprawny adres. Tylko kliknięcie w link dowodzi, że należy do klienta.'),
    45: Q('B', 'Co to jest ReDoS?', ['Atak usuwający regexy z kodu', 'Zły wzór, który dla pewnych tekstów liczy się bardzo długo', 'Podwójne wysłanie formularza, zanim serwer sprawdzi pierwszy', 'Błąd w nazwie kolumny'], 'Wzory typu (a+)+ są groźne. Ogranicz długość tekstu przed sprawdzaniem i trzymaj proste wzory.'),
    46: Q('D', 'Reguła wymaga zapytania do obcej usługi (sprawdzenie NIP). Gdzie ją zrobić?', ['W środku transakcji, zaraz po INSERT, żeby mieć numer klienta', 'W CHECK w bazie danych', 'W konstruktorze rekordu', 'Przed transakcją, z limitem czasu i planem na awarię'], 'Obca usługa może odpowiadać długo. Nie trzymaj wtedy blokad.'),
    47: Q('A', 'Obca usługa sprawdzająca NIP nie działa. Czy odrzucić klienta?', ['To decyzja biznesowa, np. przyjąć i sprawdzić później', 'Zawsze tak, bez wyjątku', 'Zawsze uznać NIP za poprawny na stałe', 'Zamknąć rejestrację na miesiąc'], 'Zapisz stan „do sprawdzenia”, żeby ktoś do tego wrócił.'),
    48: Q('C', 'Rekrutacja: „jak zapewnić unikalny e-mail?”', ['Sprawdzić SELECT-em i dodać synchronized', 'Zapisywać e-maile w HashSet', 'UNIQUE w bazie, ujednolicony zapis i obsługa 23505', 'Prosić klientów o różne adresy'], 'Dodaj, że SELECT wcześniej jest tylko dla wygody, a synchronized nie działa między kopiami programu.'),
    49: Q('B', 'Gdzie umieścić regułę „koniec po początku”, żeby nikt jej nie pominął?', ['W kontrolerze każdej strony osobno', 'W konstruktorze typu i w CHECK', 'W komentarzu przy tabeli', 'W teście, bez kodu w programie'], 'Obiekt ze złymi datami w ogóle nie powstanie, a baza zatrzyma resztę.'),
    50: Q('D', 'Walidator jest klasą z listą reguł. Jaka jest z tego korzyść?', ['Reguły działają równolegle na wielu serwerach', 'Baza nie potrzebuje ograniczeń', 'Błędy naprawiają się same', 'Każdą regułę można osobno testować i dopisać'], 'Nie trzeba ruszać długiej metody z wieloma if.'),
    51: Q('A', 'Reguła rzuca wyjątek przy pierwszym problemie. Kiedy to wystarczy?', ['Gdy dane tworzy program, a nie człowiek', 'Gdy formularz ma dwadzieścia pól', 'Gdy klient jest na telefonie', 'Nigdy'], 'Przy błędzie programisty wystarczy pierwszy. Człowiekowi pokaż wszystkie.'),
    52: Q('C', 'Walidator w metodzie check() dodatkowo zapisuje dane w bazie. Co jest źle?', ['Zapis powinien być przed sprawdzeniem', 'Nic, to oszczędza jedną metodę', 'Sprawdzanie powinno tylko odpowiadać, bez skutków', 'Walidator nie może mieć metody check'], 'Ktoś wywoła go dwa razy albo tylko dla podglądu i zmieni dane.'),
    53: Q('B', 'Domyślna wartość zamiast błędu: pusty wiek → 0. Czy to dobry pomysł?', ['Tak, baza nie lubi pustych pól', 'Nie, powstaje fałszywa informacja', 'Tak, bo klient nie zobaczy błędu i szybciej skończy', 'Nie, bo 0 nie jest liczbą'], 'Średnia wieku od razu będzie zła. Zapytaj klienta albo zapisz NULL, jeśli wiek nie jest konieczny.'),
    54: Q('D', 'Pole „telefon”: klienci wpisują spacje i myślniki. Co zrobić?', ['Odrzucać każdy taki numer', 'Zapisywać dokładnie tak, jak wpisano, i nic więcej', 'Zakazać klawisza spacji', 'Usunąć je i zapisać w jednym formacie'], 'Np. +48123456789. Wtedy łatwo znaleźć numer i wykryć powtórkę.'),
    55: Q('A', 'Aktualizacja klienta: czy sprawdzać dane tak samo jak przy tworzeniu?', ['Tak, tymi samymi regułami dla zmienianych pól', 'Nie, bo stare dane były już sprawdzone przy tworzeniu konta', 'Nie, bo UPDATE nie zna CHECK', 'Tak, ale tylko raz w roku'], 'Częsty błąd: porządny formularz rejestracji i edycja bez żadnych reguł.'),
    56: Q('C', 'PATCH: brak pola a pole równe null. Czemu trzeba je odróżnić?', ['Bo JSON nie pozwala na null', 'Bo oba oznaczają usunięcie klienta', 'Brak znaczy „nie zmieniaj”, a null „wyczyść”', 'Bo null zajmuje więcej miejsca'], 'Zwykły rekord ma w obu przypadkach null. Potrzebna jest np. mapa pól albo osobny typ.'),
    57: Q('B', 'Klient podaje cenę towaru w prośbie zakupu. Jak ją sprawdzić?', ['Czy jest większa od zera', 'Nie ufać jej, wziąć cenę z bazy', 'Czy ma dwa miejsca po przecinku', 'Czy zgadza się z reklamą'], 'Inaczej ktoś kupi telefon za złotówkę. Od klienta przyjmij numer towaru i ilość.'),
    58: Q('D', 'Numer zamówienia jest poprawną liczbą. Czego jeszcze trzeba dopilnować?', ['Żeby był parzysty', 'Żeby miał pięć cyfr', 'Żeby był większy od poprzedniego', 'Żeby zamówienie należało do tego klienta'], 'Poprawny format to nie uprawnienie. Dodaj AND klient = ? do zapytania.'),
    59: Q('A', 'Ilość = 2 000 000 000 i cena = 20 w typie int. Co z sumą?', ['Przekroczy zakres i wyjdzie błędna, nawet ujemna', 'Java zamieni ją na long', 'Będzie poprawna, tylko wolniejsza', 'Baza ją poprawi'], 'Ustal rozsądny górny limit. Do mnożenia użyj Math.multiplyExact albo long.'),
    60: Q('C', 'Po co górny limit długości listy w prośbie (np. 100 pozycji)?', ['Bo JSON nie obsługuje dłuższych list', 'Bo baza zapisuje najwyżej 100 wierszy', 'Bo ktoś może wysłać milion i zająć serwer', 'Bo dłuższe listy są niegrzeczne'], 'Każda rzecz od klienta potrzebuje górnej granicy: tekst, lista, plik, rozmiar strony.'),
    61: Q('B', 'Plik wysłany jako zdjecie.png. Czy nazwa dowodzi, że to obraz?', ['Tak, system sprawdził rozszerzenie', 'Nie, trzeba sprawdzić zawartość i rozmiar', 'Tak, jeśli waży mniej niż 1 MB', 'Nie, bo PNG nie jest obrazem'], 'Nazwę i typ podaje klient. Nadaj też własną nazwę pliku, żeby nie wyszedł poza katalog.'),
    62: Q('D', 'Dwa razy wciśnięty przycisk „Wyślij”. Dane są poprawne. Co chroni przed dwoma zamówieniami?', ['Sprawdzenie długości pól', 'NOT NULL na ilości', 'Regex na numer zamówienia', 'Klucz prośby z UNIQUE'], 'Walidacja pyta, czy dane są dobre, a nie, czy już je widziała.'),
    63: Q('A', 'UPDATE stan = stan − ? WHERE stan >= ?. Co tu jest regułą?', ['Warunek w WHERE, sprawdzany razem z zapisem', 'Nazwa tabeli', 'Kolejność parametrów', 'Słowo SET'], 'Nie ma przerwy między sprawdzeniem a zmianą. Zero wierszy oznacza odmowę.'),
    64: Q('C', 'Kiedy użyć wyzwalacza (trigger) do sprawdzania danych?', ['Zawsze zamiast CHECK, bo wyzwalacz potrafi dokładnie to samo i więcej', 'Do każdej reguły z formularza', 'Gdy CHECK i UNIQUE nie wystarczą, a do bazy pisze wiele programów', 'Gdy chcesz ukryć regułę przed zespołem'], 'Wyzwalacz łatwo przeoczyć i trudniej testować, więc zostaw go na wyjątki.'),
    65: Q('B', 'Reguły w programie i w bazie są podobne. Czy to zła powtórka?', ['Tak, trzeba usunąć te z bazy, bo spowalniają zapis', 'Nie, mają inne cele; pilnuj tylko, żeby były zgodne', 'Tak, trzeba usunąć te z programu', 'Nie, bo nikt ich nie czyta'], 'Test, który porównuje limity z opisem kolumn, wykryje rozjazd.'),
    66: Q('D', 'Baza zgłosiła 23502. Co to było?', ['Powtórzona wartość', 'Zerwane połączenie', 'Za długi tekst', 'Pusta wartość w kolumnie NOT NULL'], 'Skoro doszło do bazy, w programie brakuje reguły dla tego pola.'),
    67: Q('A', 'Często widzisz w logu 22001 (za długi tekst). Co to mówi?', ['Program nie sprawdza długości albo ma zły limit', 'Baza ma za mało miejsca na dysku', 'Klienci mają za szybki internet', 'Sterownik jest za nowy'], 'Dodaj regułę i podaj limit przy polu formularza.'),
    68: Q('C', 'Czy zapisać w logu cały odrzucony formularz?', ['Tak, zawsze pomaga', 'Tak, ale tylko z hasłem', 'Nie, wystarczą nazwy pól i powody', 'Nie, bo log przyjmuje tylko liczby'], 'Formularz zawiera dane osobowe, a czasem hasło wpisane w złe pole.'),
    69: Q('B', 'Statystyka: 40% formularzy odpada na polu „telefon”. Co to może znaczyć?', ['Że klienci nie mają telefonów', 'Że reguła jest za surowa albo opis niejasny', 'Że baza działa za wolno', 'Że trzeba dodać drugie pole telefon'], 'Zobacz przykłady odrzuconych zapisów. Może wystarczy usunąć spacje.'),
    70: Q('D', 'Rekord z kompaktowym konstruktorem sprawdza dane. Czy da się utworzyć zły obiekt przez new?', ['Tak, przez podanie null zamiast tekstu', 'Tak, gdy pole jest typu int', 'Tak, jeśli nie zawoła się validate()', 'Nie, każdy new przechodzi przez ten konstruktor'], 'Dlatego obiekt od początku jest poprawny. Pamiętaj tylko o regule dla null.'),
    71: Q('A', 'Rekord ma pole List<Item>. Co jeszcze zrobić w konstruktorze?', ['List.copyOf(items), żeby nikt nie zmienił listy później', 'Posortować ją alfabetycznie, żeby porównanie działało szybciej', 'Zamienić na tablicę', 'Nic, rekord sam kopiuje listy'], 'Sprawdzona lista mogłaby się zmienić już po sprawdzeniu.'),
    72: Q('C', 'Wczytujesz stary, zły wiersz z bazy do typu Email. Co się stanie?', ['Zapisze się poprawny adres', 'Wiersz zostanie usunięty', 'Konstruktor rzuci wyjątek przy odczycie', 'Pole będzie puste'], 'Najpierw posprzątaj stare dane. Do ich naprawy użyj osobnego, prostego odczytu.'),
    73: Q('B', 'Adres: „Firma sp. z o.o.; ul. Długa 5”. Reguła zakazuje średnika „ze względów bezpieczeństwa”. Ocena?', ['Dobra, średnik niszczy bazę', 'Zła: przy parametrach średnik jest niegroźny', 'Dobra, ale trzeba zakazać też kropek', 'Zła, bo średnik jest wymagany'], 'Takie zakazy szkodzą klientom, a przed atakiem chroni PreparedStatement.'),
    74: Q('D', 'Czemu Locale.ROOT w toLowerCase dla e-maila?', ['Bo działa szybciej', 'Bo inaczej usunie znak @', 'Bo baza wymaga locale', 'Bo w tureckim ustawieniu I zamienia się w ı'], 'Na serwerze z innym językiem ten sam adres dałby inny wynik.'),
    75: Q('A', 'Dwa napisy wyglądają tak samo („ż”), ale equals daje false. Co pomoże?', ['Normalizer w formie NFC przed zapisem', 'Większa czcionka', 'Zamiana na wielkie litery', 'Podwójne strip()'], 'Ten sam znak można zapisać jednym kodem albo literą i kropką. Tak bywa np. w nazwach plików z macOS.'),
    76: Q('C', 'Imię skopiowane z internetu ma niewidoczny znak na końcu. Czemu trim() może nie pomóc?', ['trim() działa tylko na liczbach', 'trim() usuwa tylko pierwszy znak', 'trim() usuwa zwykłe spacje, a nie wszystkie niewidoczne znaki', 'trim() dodaje własną spację'], 'strip() zna więcej znaków, ale też nie wszystkie, np. nie usunie spacji nierozdzielającej ani zerowej szerokości.'),
    77: Q('B', 'Reguła biznesowa „najwyżej 3 zamówienia” i dwie prośby naraz. Sam COUNT przed INSERT?', ['Wystarczy, COUNT blokuje tabelę', 'Nie wystarczy, obie mogą zobaczyć 2', 'Wystarczy na READ COMMITTED', 'Nie wystarczy, bo COUNT się myli'], 'Zablokuj wiersz klienta przez FOR UPDATE albo użyj SERIALIZABLE z powtórką.'),
    78: Q('D', 'Sprawdzenie, czy towar istnieje, przed zapisem pozycji. A gdy ktoś go właśnie usunie?', ['Pozycja zapisze się bez towaru zawsze', 'Baza odtworzy towar', 'Program poczeka na jego powrót', 'Klucz obcy odrzuci zapis'], 'SELECT dał miłą odpowiedź, a klucz obcy daje pewność.'),
    79: Q('A', 'Co jest najlepszą odpowiedzią na 23505, gdy sprawdzałeś e-mail wcześniej?', ['Ten sam komunikat co przy sprawdzeniu: adres zajęty', 'Błąd 500, bo sprawdzenie zawiodło', 'Powtórka INSERT do skutku', 'Usunięcie starszego konta'], 'Dla klienta to ta sama sytuacja, tylko wykryta chwilę później.'),
    80: Q('C', 'Walidacja importu: 10 000 wierszy, 12 złych. Co jest rozsądne?', ['Odrzucić plik z opisem „błąd”', 'Zapisać wszystko, złe wartości zamienić na 0', 'Zapisać dobre i oddać raport 12 złych z numerami', 'Zapisać tylko pierwszy wiersz'], 'Chyba że plik ma sens tylko w całości. Wtedy odrzuć go, ale z pełną listą błędów.'),
    81: Q('B', 'Hibernate sprawdził @Size przed zapisem i rzucił ConstraintViolationException. Czemu kod to 500?', ['Bo @Size nie działa z bazą', 'Bo dane nie były sprawdzone na wejściu (brak @Valid)', 'Bo tabela jest pusta', 'Bo Hibernate nie zna kodu 400'], 'To druga linia obrony. Klient powinien dostać 400 już w kontrolerze.'),
    82: Q('D', 'W Javie są dwie klasy ConstraintViolationException. Czemu uważać na import?', ['Obie są takie same', 'Jedna działa tylko w testach', 'Jedna jest z JavaFX, a druga z biblioteki do testów jednostkowych', 'Jedna jest z Bean Validation, druga z Hibernate dla błędów bazy'], 'jakarta.validation dotyczy adnotacji, a org.hibernate.exception ograniczeń w bazie.'),
    83: Q('A', 'Własna adnotacja @ValidNip w Springu. Z czego się składa?', ['Z adnotacji i klasy ConstraintValidator', 'Z tabeli i wyzwalacza', 'Z samego komentarza', 'Z kontrolera i widoku'], 'Metoda isValid zwraca true albo false, a tekst błędu podajesz w message.'),
    84: Q('C', 'Suma kontrolna w PESEL lub numerze konta. Przed czym chroni?', ['Przed podaniem cudzego numeru', 'Przed kradzieżą danych', 'Przed literówką przy wpisywaniu', 'Przed powtórzeniem numeru'], 'Cudzy, ale prawdziwy numer przejdzie. Tożsamość sprawdza się inaczej.'),
    85: Q('B', 'Czemu komunikat „pole nr 3 jest błędne” jest słaby?', ['Bo ma cyfrę w środku', 'Bo nie mówi, które to pole i co poprawić', 'Bo jest za krótki dla bazy', 'Bo nie ma kodu SQLState'], 'Lepiej: „Wiek: wpisz liczbę od 0 do 150”.'),
    86: Q('D', 'Dane przyszły z własnej bazy, a nie od klienta. Czy trzeba je znowu sprawdzać?', ['Tak, wszystkie reguły przy każdym odczycie', 'Tak, bo baza zmienia dane', 'Nie, bo baza sprawdza też treść zdań', 'Zwykle nie, jeśli wejście i ograniczenia są szczelne'], 'Zamieniając je na własne typy, i tak dostaniesz podstawową kontrolę.'),
    87: Q('A', 'Wiadomość z kolejki od innego zespołu. Traktować ją jak dane od klienta?', ['Tak, to też dane z zewnątrz', 'Nie, w firmie nikt się nie myli', 'Nie, kolejka je sprawdza', 'Tak, ale tylko w piątki'], 'Złą odłóż do kolejki błędów z powodem, zamiast próbować w kółko.'),
    88: Q('C', 'Kod reguły używa assert age >= 0;. Czemu to nie walidacja?', ['Bo assert działa tylko na tekstach', 'Bo assert zapisuje dane', 'Bo asercje są domyślnie wyłączone', 'Bo assert jest dla bazy'], 'Bez opcji -ea linia nic nie robi. Użyj if i wyjątku.'),
    89: Q('B', 'Objects.requireNonNull(email, "email") w konstruktorze. Do czego się nadaje?', ['Do odpowiedzi dla klienta z listą pól', 'Do wykrycia błędu programisty od razu', 'Do sprawdzania formatu adresu', 'Do zamiany null na pusty tekst'], 'Rzuca NullPointerException z nazwą pola, blisko miejsca pomyłki.'),
    90: Q('D', 'Reguła „imię najwyżej 20 znaków”, bo tyle ma kolumna. Klientka ma dłuższe imię. Co zmienić?', ['Poprosić o skrócenie imienia', 'Uciąć je po cichu', 'Zapisać dwa razy po połowie', 'Limit w kolumnie i w programie'], 'Limit miał chronić przed nadużyciem, a nie przed ludźmi. W PostgreSQL dłuższy VARCHAR nic nie kosztuje.'),
    91: Q('A', 'Która reguła NIE powinna być sprawdzana tylko w programie?', ['Unikalny login', 'Ładny format numeru telefonu', 'Zgoda na regulamin zaznaczona w formularzu', 'Potwierdzenie hasła takie samo jak hasło'], 'Zależy od tego, co w tej samej chwili robią inni.'),
    92: Q('C', '„Potwierdź hasło” różni się od hasła. Gdzie to sprawdzić?', ['W bazie, przez CHECK porównujący oba hasła', 'W wyzwalaczu', 'W programie, bo potwierdzenia się nie zapisuje', 'Nigdzie, to ozdoba'], 'Baza w ogóle nie zna tego pola. Samo hasło zapisz jako hash.'),
    93: Q('B', 'Najkrótsza rozsądna reguła dla hasła dziś?', ['Dokładnie 8 znaków, w tym symbol', 'Długość co najmniej kilkanaście i brak na liście wycieków', 'Zmiana co 30 dni', 'Tylko cyfry, bo łatwo zapamiętać'], 'Zalecenia NIST stawiają na długość, a nie na wymuszone symbole i częste zmiany.'),
    94: Q('D', 'Test wysyła same poprawne dane. Czego nie sprawdza?', ['Czy INSERT działa', 'Czy tabela istnieje', 'Czy program się uruchamia', 'Czy złe dane są odrzucane'], 'Dla każdej reguły dodaj co najmniej jeden przypadek, który ją łamie.'),
    95: Q('A', 'Jak sprawdzić, że ograniczenia w bazie naprawdę istnieją?', ['Test zapisuje złe dane prosto przez JDBC i oczekuje odmowy', 'Przeczytać formularz i sprawdzić, czy ma te same reguły', 'Policzyć tabele', 'Zapytać klienta'], 'Test przez usługę do nich nie dotrze, bo wcześniej zatrzyma go program.'),
    96: Q('C', 'Klucz „email” w odpowiedzi 400, a formularz ma pole „userEmail”. Skutek?', ['Baza odrzuci odpowiedź', 'Nic, nazwy są podobne', 'Błąd nie pokaże się przy właściwym polu', 'Formularz wyśle się ponownie'], 'Nazwy pól w błędach to część umowy z frontendem.'),
    97: Q('B', 'Ten sam zestaw reguł dla rejestracji i dla panelu administratora, który może więcej. Jak to zrobić?', ['Skopiować walidator i go zmieniać', 'Wspólna lista reguł i osobno te dodatkowe', 'Wyłączyć reguły dla administratora', 'Jeden wielki if na 200 linii'], 'Listy łatwo łączyć. Ograniczenia w bazie i tak obowiązują wszystkich.'),
    98: Q('D', 'Która kolejność jest najlepsza?', ['Zapis, reguły, porządki, usunięcie złych', 'Reguły, porządki, reguły w przeglądarce', 'Obca usługa, zapis do bazy, długość pól, a na końcu porządki', 'Porządki, tanie reguły, reguły z bazą, zapis z ograniczeniami'], 'Tanie sprawdzenia odsiewają większość pomyłek, zanim ktoś zajmie połączenie.'),
    99: Q('A', 'Który zestaw dobrze chroni pole „wiek”?', ['Reguła 0–150 w programie, NOT NULL i CHECK w bazie', 'Sam opis przy polu formularza i czerwona gwiazdka obok nazwy', 'VARCHAR(3) i nic więcej', 'UNIQUE na wieku'], 'Program pomaga człowiekowi, a baza niczego złego nie wpuści.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Dobre sprawdzanie w przeglądarce zastępuje resztę', 'Baza powinna przyjmować wszystko, a program poprawi później', 'Program pomaga poprawić dane, a baza pilnuje, żeby złe nie weszły', 'Im więcej zakazanych znaków, tym bezpieczniejszy sklep'], 'Obie linie są potrzebne, bo mają inne zadania.'),
  },
  grafiki: [
    { plik: 'q-null', pytania: [1, 2, 26], svg: ['tabele', { title: 'NULL prześlizguje się przez reguły',
      alt: 'CHECK większe od zera przepuszcza NULL. UNIQUE pozwala na wiele NULL. Dopiero NOT NULL go zatrzymuje.',
      tables: [{ name: 'próba zapisu', cols: ['ograniczenie', '5', '−5', 'NULL'], rows: [['CHECK (x > 0)', 'tak', 'odmowa', 'przejdzie!'], ['UNIQUE, drugi raz', 'odmowa', 'odmowa', 'przejdzie!'], ['NOT NULL', 'tak', 'tak', 'odmowa']], cell: { '0,3': 'no', '1,3': 'no', '2,3': 'ok' } }], note: 'Obowiązkowe pole zawsze oznacz przez NOT NULL.' }] },
    { plik: 'q-wyscig', pytania: [18, 48, 79], svg: ['tabele', { title: 'Dwie rejestracje tego samego adresu',
      alt: 'Anna i Olek widzą wolny adres. Bez UNIQUE powstają dwa konta. Z UNIQUE drugi zapis dostaje odmowę 23505.',
      tables: [{ name: 'w tej samej sekundzie', cols: ['krok', 'prośba 1', 'prośba 2'], rows: [['SELECT', 'wolny', 'wolny'], ['INSERT bez UNIQUE', 'zapisany', 'zapisany!'], ['INSERT z UNIQUE', 'zapisany', 'odmowa 23505']], cell: { '1,2': 'no', '2,1': 'ok', '2,2': 'ok' } }], note: 'SELECT to podpowiedź. Gwarancję daje UNIQUE.' }] },
    { plik: 'q-typ', pytania: [21, 22, 49, 70], svg: ['tabele', { title: 'String czy własny typ?',
      alt: 'Metoda ze String musi sprawdzać dane i pozwala pomylić kolejność. Metoda z typami Email i Name dostaje tylko poprawne wartości.',
      tables: [{ name: 'register(…)', cols: ['pytanie', '(String, String)', '(Email, Name)'], rows: [['czy adres jest poprawny?', 'nie wiadomo', 'tak, zawsze'], ['zamienione argumenty', 'działa, źle', 'błąd kompilacji'], ['gdzie reguła?', 'w każdej metodzie', 'w konstruktorze']], cell: { '0,1': 'no', '1,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok' } }], note: 'Sprawdź raz, na wejściu.' }] },
    { plik: 'q-ufaj', pytania: [15, 36, 57, 58], svg: ['tabele', { title: 'Czemu nie ufać prośbie?',
      alt: 'Cenę trzeba wziąć z bazy, pole admin pominąć, a numer cudzego zamówienia sprawdzić po właścicielu.',
      tables: [{ name: 'klient wysłał', cols: ['pole', 'format', 'co zrobić'], rows: [['cena: 1', 'poprawny', 'wziąć cenę z bazy'], ['admin: true', 'poprawny', 'pominąć, nie ma go w klasie'], ['zamówienie: 8 (cudze)', 'poprawny', 'AND klient = ?'], ['ilość: 2', 'poprawny', 'użyć']], cell: { '0,2': 'no', '1,2': 'no', '2,2': 'host', '3,2': 'ok' } }], note: 'Dobry format to jeszcze nie prawo do użycia.' }] },
    { plik: 'q-stare', pytania: [32, 33, 72], svg: ['przeplyw', { title: 'Nowa reguła, stare dane',
      alt: 'Najpierw znajdź złe wiersze, potem popraw je z właścicielem danych, a na końcu dodaj ograniczenie.',
      steps: [{ code: 'SELECT', lines: ['znajdź', 'złe wiersze'], tone: 'host' }, { code: 'UPDATE', lines: ['popraw,', 'zachowaj kopię'], tone: 'net' }, { code: 'ADD CONSTRAINT', lines: ['pilnuje', 'od teraz'], tone: 'ok' }], note: 'Duża tabela w PostgreSQL: NOT VALID, a potem VALIDATE.' }] },
  ],
};
