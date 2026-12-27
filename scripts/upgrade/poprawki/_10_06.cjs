// 10/06 Optional w DAO: brak to odpowiedz, orElse a orElseGet, map i flatMap, pusta kolumna a brak wiersza, wyjatek w usludze
const { A, M, J, tab, Q, DB, QUERY, dao } = require('./_10_wspolne.cjs');
const USQL = "CREATE TABLE uzytkownicy (id INT PRIMARY KEY, email VARCHAR(30) UNIQUE, imie VARCHAR(10), telefon VARCHAR(12)); INSERT INTO uzytkownicy VALUES (1, 'a@x.pl', 'Anna', '600100200'), (2, 'o@x.pl', 'Olek', NULL);";
const UD = (extra = '') => QUERY + `record User(int id, String email, String name) {
}

` + dao('UserDao', `static final String SELECT = "SELECT id, email, imie FROM uzytkownicy ";
static final RowMapper<User> MAPPER = row -> new User(row.getInt("id"), row.getString("email"), row.getString("imie"));

Optional<User> findById(int id) {
    return query(connection, SELECT + "WHERE id = ?", MAPPER, id).stream().findFirst();
}

Optional<User> findByEmail(String email) {
    return query(connection, SELECT + "WHERE email = ?", MAPPER, email).stream().findFirst();
}` + (extra && '\n\n' + extra));
const NEW = 'UserDao users = new UserDao(connection);\n';
const NS = ['java.util.NoSuchElementException'];
const FIND = `Map<Integer, String> names = Map.of(1, "Anna", 2, "Olek");\n`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Szukasz użytkownika nr 7, a takiego nie ma. Co ma oddać DAO? W tej lekcji poznasz odpowiedź, o której nie da się zapomnieć: `Optional`. Nauczysz się też wygodnie z nim pracować.' },
    { naglowek: 'Kiedy zwracać Optional z DAO', nowyNaglowek: 'Zero albo jeden', tekst: '`Optional<User>` mówi już w typie: „może być, a może nie być”. Używaj go tam, gdzie wynik jest najwyżej jeden: `findById`, `findByEmail`.\n\n- Może być wiele wyników? Oddaj listę, choćby pustą.\n- Wynik jest zawsze, np. `count()`? Oddaj zwykłą wartość.' },
    { naglowek: 'Optional jak pudełko z przezroczystą pokrywką', nowyNaglowek: 'Jak pudełko na buty', tekst: 'Dostajesz pudełko. Buty mogą w nim być albo nie. Zanim włożysz nogę, zaglądasz do środka. Z `null` jest inaczej: ktoś podaje Ci buty, wkładasz nogę i dopiero wtedy odkrywasz, że nic tam nie ma.' },
    { naglowek: 'Trzy style obsługi Optional', nowyNaglowek: 'Co zrobić, gdy pusto', tekst: 'Najpierw odpowiedz sobie, co znaczy brak:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Brak wyniku: co chcesz zrobić?',
      alt: 'Gdy wynik musi być, użyj orElseThrow. Gdy masz zastępstwo, orElse. Gdy zastępstwo trzeba policzyć, orElseGet. Gdy nic nie robić, ifPresent.',
      tables: [{ name: 'findById(9) → Optional.empty', cols: ['brak znaczy', 'użyj', 'dostaniesz'], rows: [['to błąd', 'orElseThrow(…)', 'wyjątek z opisem'], ['mam gotowe zastępstwo', 'orElse("gość")', '„gość”'], ['zastępstwo trzeba policzyć', 'orElseGet(() -> …)', 'wynik obliczenia'], ['nic nie rób', 'ifPresent(…)', 'ciszę']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok', '3,1': 'net' } }], note: 'Wybór zależy od sensu, a nie od wygody.' }] } },
    { naglowek: 'orElseThrow() z własnym komunikatem', nowyNaglowek: 'Praktyka: musi być', tekst: 'Usługa zamienia brak na wyjątek, który mówi, czego nie znaleziono:', kod: `User user = users.findById(id)
        .orElseThrow(() -> new NoSuchElementException("Nie ma użytkownika nr " + id));` },
    { naglowek: 'ifPresent — reakcja tylko gdy jest wynik', nowyNaglowek: 'Praktyka: jeśli jest', tekst: 'Jedna gałąź albo dwie:', kod: `users.findById(id).ifPresent(user -> sendMail(user.email()));

users.findById(id).ifPresentOrElse(
        user -> System.out.println("Cześć, " + user.name()),
        () -> System.out.println("Nie znam Cię"));` },
    { naglowek: 'Transformacja wartości bez rozpakowywania — map i flatMap', nowyNaglowek: 'map i flatMap', tekst: '`map` zmienia zawartość, a puste zostawia puste. `flatMap` przydaje się, gdy funkcja sama oddaje `Optional`:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Od użytkownika do domeny adresu',
      alt: 'Dla numeru 1 kolejne map zamieniają użytkownika na adres i domenę x.pl. Dla numeru 9 każdy krok zostaje pusty, a orElse daje brak.',
      tables: [{ name: 'findById(id).map(User::email).map(domena).orElse("brak")', cols: ['krok', 'id = 1', 'id = 9'], rows: [['findById', 'User(Anna)', 'empty'], ['map(User::email)', 'a@x.pl', 'empty'], ['map(domena)', 'x.pl', 'empty'], ['orElse("brak")', 'x.pl', 'brak']], cell: { '3,1': 'ok', '3,2': 'host' } }], note: 'Puste pudełko przechodzi przez łańcuch bez żadnego if.' }] } },
    { naglowek: 'ofNullable, or() i różnica między map a flatMap', nowyNaglowek: 'Skąd bierze się Optional', tekst: '`Optional.of(x)` nie przyjmuje `null`. `Optional.ofNullable(x)` zamienia `null` na puste. `a.or(() -> b)` próbuje drugiego źródła dopiero wtedy, gdy pierwsze jest puste.\n\nUwaga: osoba bez telefonu i osoba, której nie ma, to dwie różne rzeczy. Po `map(User::phone)` obie wyglądają tak samo.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Data: `findById` oddaje `Optional`.\n- Usługa: `orElseThrow`, a Controller zamienia wyjątek na 404.\n- Strumienie: `findFirst()` i `max()` też oddają `Optional`.\n- Ustawienia: wartość z pliku albo domyślna.' },
    { naglowek: 'Pułapka: orElse() zawsze oblicza swój argument', nowyNaglowek: 'Pułapki', tekst: '- `orElse(policz())`: `policz()` rusza zawsze, także gdy wynik jest.\n- `get()` bez sprawdzenia: ten sam kłopot co z `null`.\n- `Optional` jako parametr albo pole klasy: zwykle tylko utrudnia.\n- `Optional<List<…>>`: dwa rodzaje „nic”. Wystarczy pusta lista.\n- Metoda DAO, która zamiast `Optional.empty()` oddaje `null`.' },
    { naglowek: 'orElse() z kosztowną wartością domyślną', nowyNaglowek: 'Źle: zastępstwo liczone zawsze', tekst: 'Anna jest w bazie, a mimo to powstaje niepotrzebne konto gościa:', kod: `User user = users.findById(1)
        .orElse(createGuest());        // createGuest() zapisze gościa za każdym razem

String email = users.findById(9).get().email();   // NoSuchElementException: No value present` },
    { naglowek: 'Poprawka: orElseGet z leniwym Supplierem', nowyNaglowek: 'Dobrze: tylko gdy trzeba', tekst: 'Funkcja uruchomi się wyłącznie dla pustego wyniku:', kod: `User user = users.findById(1)
        .orElseGet(() -> createGuest());

String email = users.findById(9)
        .map(User::email)
        .orElse("brak adresu");` },
    { naglowek: 'Katalog: kluczowe metody Optional<T> w kontekście DAO', nowyNaglowek: 'Ściąga', tekst: 'Metody, które przydają się po odczycie z DAO:', kod: `orElseThrow(() -> wyjątek)      // musi być
orElse(wartość)                 // gotowe zastępstwo
orElseGet(() -> policz())       // zastępstwo liczone tylko w razie potrzeby
map(User::email)                // zmień zawartość
flatMap(u -> findAddress(u))    // funkcja sama oddaje Optional
filter(User::active)            // zostaw tylko, gdy warunek spełniony
or(() -> findByEmail(e))        // spróbuj inaczej
ifPresentOrElse(jest, brak)     // dwie gałęzie
isPresent(), isEmpty()          // samo tak lub nie
stream()                        // 0 albo 1 element, np. do flatMap w strumieniu` },
    { naglowek: 'Kiedy który styl obsługi', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Numer przyszedł z adresu strony: `orElseThrow` i 404.\n- Logowanie: `filter` i jedna odpowiedź dla złego adresu i hasła.\n- Pole do pokazania: `map` i `orElse`.\n- Kilka źródeł danych: `or`.\n- Potrzebujesz tylko „czy jest”: osobne `existsBy…`.' },
    { naglowek: 'Podsumowanie', tekst: 'DAO oddaje `Optional`, gdy wynik jest najwyżej jeden, i nigdy zamiast niego nie oddaje `null`. Usługa decyduje, co znaczy brak: błąd, zastępstwo czy nic. Kosztowne zastępstwo daj do `orElseGet`, a `get()` bez sprawdzenia omijaj.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz findById, które oddaje Optional. Wypisz wynik dla numeru, który jest, i takiego, którego nie ma.', hint: 'Lista z zapytania i findFirst().', solution: M(USQL, NEW + `System.out.println(users.findById(1));
System.out.println(users.findById(9)); // Optional.empty`, UD()) },
    2: { prompt: 'Dodaj findByEmail. Czemu Optional, a nie lista?', hint: 'Adres jest UNIQUE.', solution: M(USQL, NEW + `System.out.println(users.findByEmail("o@x.pl").isPresent() + " " + users.findByEmail("nikt@x.pl").isPresent()); // true false
// adres ma UNIQUE, więc pasuje najwyżej jeden wiersz`, UD()) },
    3: { prompt: 'Pobierz istniejącego użytkownika przez orElseThrow z własnym opisem.', hint: 'Gdy jest wynik, wyjątek w ogóle nie powstaje.', solution: M(USQL, NEW + `int id = 1;
User user = users.findById(id).orElseThrow(() -> new NoSuchElementException("Nie ma użytkownika nr " + id));
System.out.println(user.name());`, UD(), NS) },
    4: { prompt: 'Zrób to samo dla numeru 999 i wypisz opis wyjątku.', hint: 'Złap NoSuchElementException.', solution: M(USQL, NEW + `int id = 999;
try {
    users.findById(id).orElseThrow(() -> new NoSuchElementException("Nie ma użytkownika nr " + id));
} catch (NoSuchElementException e) {
    System.out.println(e.getMessage());
}`, UD(), NS) },
    5: { prompt: 'Podaj gościa, gdy użytkownika nie ma.', hint: 'orElse z gotowym obiektem.', solution: M(USQL, NEW + `User guest = new User(0, "brak", "Gość");
System.out.println(users.findById(1).orElse(guest).name() + ", " + users.findById(9).orElse(guest).name()); // Anna, Gość`, UD()) },
    6: { prompt: 'Przywitaj tylko istniejące osoby. Sprawdź numery 1, 9 i 2.', hint: 'ifPresent nic nie robi dla pustego.', solution: M(USQL, NEW + `for (int id : new int[]{1, 9, 2}) users.findById(id).ifPresent(user -> System.out.println("Cześć, " + user.name()));
// dwa powitania, dla 9 cisza`, UD()) },
    7: { prompt: 'Wypisz isPresent i isEmpty dla obu przypadków.', hint: 'Zawsze są przeciwne.', solution: M(USQL, NEW + `for (int id : new int[]{1, 9}) {
    Optional<User> found = users.findById(id);
    System.out.println(id + ": jest " + found.isPresent() + ", pusto " + found.isEmpty());
}`, UD()) },
    8: { prompt: 'Zawołaj get() na pustym wyniku. Porównaj opis z własnym z zadania 4.', hint: 'Domyślny opis nie mówi, czego brakuje.', solution: M(USQL, NEW + `try {
    users.findById(9).get();
} catch (NoSuchElementException e) {
    System.out.println(e.getMessage()); // No value present: ale czego? dla jakiego numeru?
}`, UD(), NS) },
    9: { prompt: 'Wyciągnij sam adres przez map. Co wyjdzie dla brakującej osoby?', hint: 'map na pustym oddaje puste.', solution: M(USQL, NEW + `System.out.println(users.findById(1).map(User::email)); // Optional[a@x.pl]
System.out.println(users.findById(9).map(User::email)); // Optional.empty
System.out.println(users.findById(9).map(User::email).map(String::toUpperCase).orElse("brak adresu"));`, UD()) },
    10: { prompt: 'Zrób zapytanie o samo istnienie adresu. Czemu jest lżejsze niż findByEmail(…).isPresent()?', hint: 'Nie przywozi danych osoby.', solution: M(USQL, NEW + `for (String email : List.of("a@x.pl", "A@X.pl", "nikt@x.pl")) System.out.println(email + " " + users.existsByEmail(email));
// drugi też true, bo porównujemy małe litery po obu stronach`, UD(`boolean existsByEmail(String email) {
    return number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE LOWER(email) = LOWER(?)", email) > 0;
}`)) },
    11: { prompt: 'Policz, ile razy powstaje zastępstwo przy orElse i przy orElseGet, gdy wynik jest.', hint: 'Licznik w metodzie, która tworzy gościa.', solution: A(`static int created;

static String createGuest() {
    created++;
    return "Gość";
}

`, `Optional<String> found = Optional.of("Anna");
System.out.println(found.orElse(createGuest()) + ", utworzono " + created);          // Anna, 1
System.out.println(found.orElseGet(() -> createGuest()) + ", utworzono " + created); // Anna, nadal 1`) },
    12: { prompt: 'Zbuduj łańcuch: adres, tylko z domeny firma.pl, i dwie gałęzie.', hint: 'map, filter, ifPresentOrElse.', solution: M("CREATE TABLE uzytkownicy (id INT, email VARCHAR(20), imie VARCHAR(10)); INSERT INTO uzytkownicy VALUES (1, 'a@firma.pl', 'Anna'), (2, 'o@x.pl', 'Olek');", NEW + `for (int id = 1; id <= 3; id++) {
    int number = id; // lambda potrzebuje zmiennej, która się nie zmienia
    users.findById(id).map(User::email).filter(email -> email.endsWith("@firma.pl"))
            .ifPresentOrElse(email -> System.out.println(number + ": " + email), () -> System.out.println(number + ": nie z firmy albo nie ma"));
}`, UD()) },
    13: { prompt: 'Zrób własny UserNotFoundException, który sam układa opis z numeru.', hint: 'Konstruktor przyjmuje id.', solution: M(USQL, NEW + `try {
    users.findById(7).orElseThrow(() -> new UserNotFoundException(7));
} catch (UserNotFoundException e) {
    System.out.println(e.getMessage() + ", numer z pola: " + e.id);
}`, UD() + `static class UserNotFoundException extends RuntimeException {
    final int id;

    UserNotFoundException(int id) {
        super("Nie ma użytkownika nr " + id);
        this.id = id;
    }
}

`) },
    14: { prompt: 'Zarejestruj adres tylko wtedy, gdy jest wolny. Dla zajętego pokaż imię właściciela w skrócie.', hint: 'map dla zajętego, orElseGet z zapisem dla wolnego.', solution: M(USQL, NEW + `for (String email : List.of("a@x.pl", "e@x.pl")) {
    String result = users.findByEmail(email).map(user -> "zajęty przez " + user.name().charAt(0) + "***").orElseGet(() -> {
        run(connection, "INSERT INTO uzytkownicy (id, email, imie) VALUES (3, ?, 'Ewa')", email);
        return "zapisany";
    });
    System.out.println(email + ": " + result);
}
// w prawdziwej aplikacji nie zdradzaj obcym nawet inicjału; tu chodzi o orElseGet`, UD()) },
    15: { prompt: 'Odróżnij: osoba ma telefon, osoba nie ma telefonu, osoby nie ma.', hint: 'Samo map(User::phone) sklei dwa ostatnie.', solution: M(USQL, `for (int id : new int[]{1, 2, 9}) {
    Optional<Contact> person = findContact(connection, id);
    String text = person.map(contact -> contact.phone().map(phone -> "tel. " + phone).orElse("bez telefonu")).orElse("nie ma takiej osoby");
    System.out.println(id + ": " + text + " | w skrócie: " + person.flatMap(Contact::phone).orElse("pusto"));
}`, QUERY + `record Contact(String name, String phoneOrNull) {
    Optional<String> phone() { // pole zwykłe, a metoda oddaje Optional
        return Optional.ofNullable(phoneOrNull);
    }
}

static Optional<Contact> findContact(Connection connection, int id) {
    return query(connection, "SELECT imie, telefon FROM uzytkownicy WHERE id = ?", row -> new Contact(row.getString("imie"), row.getString("telefon")), id).stream().findFirst();
}

`) },
    16: { prompt: 'Dla trzech numerów pokaż trzy style obok siebie.', hint: 'orElseThrow w try, orElse i map.', solution: A('', FIND + `for (int id = 1; id <= 3; id++) {
    int number = id;
    Optional<String> found = Optional.ofNullable(names.get(id));
    String strict;
    try {
        strict = found.orElseThrow(() -> new NoSuchElementException("brak nr " + number));
    } catch (NoSuchElementException e) {
        strict = "wyjątek: " + e.getMessage();
    }
    System.out.println(id + ": " + strict + " | " + found.orElse("gość") + " | " + found.map(String::length).orElse(0));
}`, 'Exception', NS) },
    17: { prompt: 'Pokaż, gdzie wybucha null z DAO, a gdzie wymusza decyzję Optional.', hint: 'null.length() pada w innym miejscu niż szukanie.', solution: A(`static String findOrNull(Map<Integer, String> names, int id) {
    return names.get(id);
}

static Optional<String> find(Map<Integer, String> names, int id) {
    return Optional.ofNullable(names.get(id));
}

`, FIND + `String name = findOrNull(names, 9);
System.out.println("szukanie przeszło, name = " + name);
try {
    System.out.println(name.length()); // kompilator nie ostrzegł
} catch (NullPointerException e) {
    System.out.println("wybuch dopiero przy użyciu");
}
System.out.println(find(names, 9).map(String::length).orElse(0)); // find(…).length() się nie skompiluje`) },
    18: { prompt: 'Zamień wyjątek na odpowiedź 404, a inne błędy zostaw.', hint: 'Łap tylko własny typ wyjątku.', solution: M(USQL, NEW + `for (String id : List.of("1", "9", "x")) System.out.println(id + " -> " + get(users, id));`, UD() + `static class NotFoundException extends RuntimeException {
    NotFoundException(String message) {
        super(message);
    }
}

static String get(UserDao users, String text) {
    try {
        int id = Integer.parseInt(text);
        return "200 " + users.findById(id).orElseThrow(() -> new NotFoundException("nie ma użytkownika " + id)).name();
    } catch (NumberFormatException e) {
        return "400 numer ma być liczbą";
    } catch (NotFoundException e) {
        return "404 " + e.getMessage();
    }
}

`) },
    19: { prompt: 'Zmień imię po adresie. Metoda ma oddać nowego użytkownika albo puste.', hint: 'map z zapisem w środku.', solution: M(USQL, NEW + `System.out.println(rename(users, "a@x.pl", "Ania"));
System.out.println(rename(users, "nikt@x.pl", "Nikt")); // Optional.empty`, UD() + `static Optional<User> rename(UserDao users, String email, String name) {
    return users.findByEmail(email).map(user -> {
        run(users.connection(), "UPDATE uzytkownicy SET imie = ? WHERE id = ?", name, user.id());
        return new User(user.id(), user.email(), name);
    });
}

`) },
    20: { prompt: 'Szukaj najpierw po numerze, a potem po adresie. Pokaż, że drugie zapytanie rusza tylko w razie potrzeby.', hint: 'or(() -> …) i licznik.', solution: M(USQL, NEW + `int[] second = {0};
for (int id : new int[]{1, 9}) {
    String name = users.findById(id).or(() -> {
        second[0]++;
        return users.findByEmail("o@x.pl");
    }).map(User::name).orElse("nikt");
    System.out.println(id + ": " + name + ", zapytań o adres " + second[0]); // Anna 0, Olek 1
}`, UD()) },
    21: { prompt: 'Zrób logowanie: zły adres i złe hasło mają dać tę samą odpowiedź.', hint: 'filter na haśle, jeden orElse.', solution: A(`record Account(String email, String password) { // w prawdziwym programie: skrót hasła
}

static Optional<Account> findByEmail(String email) {
    return Stream.of(new Account("a@x.pl", "Kot-1234")).filter(account -> account.email().equals(email)).findFirst();
}

static String login(String email, String password) {
    return findByEmail(email).filter(account -> account.password().equals(password)).map(account -> "witaj").orElse("zły adres lub hasło");
}

`, `System.out.println(login("a@x.pl", "Kot-1234"));
System.out.println(login("a@x.pl", "zle"));
System.out.println(login("nikt@x.pl", "zle")); // ta sama treść: nie zdradzamy, czy konto istnieje`, 'Exception', ['java.util.stream.Stream']) },
    22: { prompt: 'Pobierz opis z profilu użytkownika. Brak osoby i brak profilu dają puste.', hint: 'flatMap, bo szukanie profilu oddaje Optional.', solution: M(USQL + " CREATE TABLE profile (osoba INT, opis VARCHAR(20)); INSERT INTO profile VALUES (1, 'lubię koty');", NEW + `for (int id : new int[]{1, 2, 9}) System.out.println(id + ": " + users.findById(id).flatMap(user -> findBio(connection, user.id())).orElse("brak opisu"));
// przy liście osób zrób jedno zapytanie z LEFT JOIN zamiast dwóch na osobę`, UD() + `static Optional<String> findBio(Connection connection, int userId) {
    return query(connection, "SELECT opis FROM profile WHERE osoba = ?", row -> row.getString("opis"), userId).stream().findFirst();
}

`) },
    23: { prompt: 'Dla dziesięciu numerów policz znalezionych jednym zapytaniem, a nie dziesięcioma.', hint: 'WHERE id IN (…).', solution: M(USQL, `List<Integer> ids = IntStream.rangeClosed(1, 10).boxed().toList();
String marks = String.join(", ", Collections.nCopies(ids.size(), "?"));
long found = number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE id IN (" + marks + ")", ids.toArray());
System.out.println("znalezionych " + found + ", brakuje " + (ids.size() - found)); // 2 i 8`, DB, ['java.util.Collections', 'java.util.stream.IntStream']) },
    24: { prompt: 'Zrób metodę require, której użyją dwie inne metody usługi.', hint: 'orElseThrow w jednym miejscu.', solution: M(USQL, `UserService service = new UserService(new UserDao(connection));
System.out.println(service.greeting(1) + " / " + service.contact(2));
try {
    service.contact(9);
} catch (NoSuchElementException e) {
    System.out.println(e.getMessage());
}`, UD() + `record UserService(UserDao users) {
    private User require(int id) { // jeden opis dla wszystkich
        return users.findById(id).orElseThrow(() -> new NoSuchElementException("Nie ma użytkownika nr " + id));
    }

    String greeting(int id) {
        return "Cześć, " + require(id).name();
    }

    String contact(int id) {
        return "Napisz na " + require(id).email();
    }
}

`, NS) },
    25: { prompt: 'Sprawdź, czy Optional spowalnia odczyt z bazy: zmierz samo tworzenie i całe zapytanie.', hint: 'Porównaj rzędy wielkości po rozgrzewce.', solution: M(USQL, NEW + `long wrapping = 0, reading = 0;
int seen = 0;
for (int round = 0; round < 3; round++) { // liczy się ostatnia runda
    long start = System.nanoTime();
    for (int i = 0; i < 2_000; i++) if (Optional.of(i).isPresent()) seen++;
    wrapping = System.nanoTime() - start;
    start = System.nanoTime();
    for (int i = 0; i < 2_000; i++) if (users.findById(1).isPresent()) seen++;
    reading = System.nanoTime() - start;
}
System.out.println("odczytów " + seen + ", zapytanie dużo droższe: " + (reading > 10 * wrapping));`, UD()) },
    26: { prompt: 'Znajdź najstarszą osobę. Pusta tabela ma dać puste, a remis zawsze tę samą osobę.', hint: 'ORDER BY urodzona, id LIMIT 1.', solution: M('CREATE TABLE osoby (id INT, imie VARCHAR(10), urodzona DATE);', `System.out.println(oldest(connection)); // Optional.empty
run(connection, "INSERT INTO osoby VALUES (1, 'Olek', DATE '1990-05-01'), (2, 'Anna', DATE '1985-01-10'), (3, 'Ewa', DATE '1985-01-10')");
System.out.println(oldest(connection)); // Anna: ten sam dzień co Ewa, mniejszy numer`, QUERY + `static Optional<String> oldest(Connection connection) {
    return query(connection, "SELECT imie FROM osoby ORDER BY urodzona, id LIMIT 1", row -> row.getString("imie")).stream().findFirst();
}

`) },
    27: { prompt: 'Weź ustawienie z trzech miejsc po kolei: argument, plik, wartość domyślna.', hint: 'or dla drugiego źródła, orElse na końcu.', solution: A(`static Optional<String> setting(Map<String, String> source, String key) {
    return Optional.ofNullable(source.get(key)).filter(value -> !value.isBlank()); // puste pole to też brak
}

static String port(Map<String, String> arguments, Map<String, String> file) {
    return setting(arguments, "port").or(() -> setting(file, "port")).orElse("8080");
}

`, `System.out.println(port(Map.of("port", "9000"), Map.of("port", "8500"))); // 9000
System.out.println(port(Map.of("port", " "), Map.of("port", "8500")));   // 8500
System.out.println(port(Map.of(), Map.of()));                            // 8080`) },
    28: { prompt: 'Zamień listę numerów na listę znalezionych osób przez strumień. Zapisz też, czego brakuje.', hint: 'flatMap(Optional::stream).', solution: A('', FIND + `List<Integer> ids = List.of(1, 9, 2);
List<String> found = ids.stream().map(id -> Optional.ofNullable(names.get(id))).flatMap(Optional::stream).toList();
List<Integer> missing = ids.stream().filter(id -> !names.containsKey(id)).toList();
System.out.println(found + ", brakuje " + missing);
// z bazą: jedno zapytanie z IN zamiast findById dla każdego numeru`) },
    29: { prompt: 'Zrób pamięć podręczną, która zapamięta też „nie ma”. Policz zapytania.', hint: 'Mapa z wartościami Optional.', solution: M(USQL, NEW + `Map<Integer, Optional<User>> cache = new HashMap<>();
int[] queries = {0};
for (int id : new int[]{1, 9, 1, 9, 9}) {
    cache.computeIfAbsent(id, key -> {
        queries[0]++;
        return users.findById(key);
    });
}
System.out.println("pytań 5, zapytań " + queries[0] + ", w pamięci " + cache.size()); // 2 i 2
// computeIfAbsent nie zapamięta null, a Optional.empty() tak. Po dodaniu osoby 9 trzeba usunąć jej wpis`, UD(), ['java.util.HashMap']) },
    30: { prompt: 'Złóż usługę kont: szukanie, gość, zmiana imienia, telefon z trzema odpowiedziami, 404 i jedno zdanie przy logowaniu.', hint: 'Połącz zadania 13, 15, 19 i 21.', solution: M("CREATE TABLE konta (id INT PRIMARY KEY, email VARCHAR(20) UNIQUE, imie VARCHAR(10), telefon VARCHAR(12)); INSERT INTO konta VALUES (1, 'a@x.pl', 'Anna', '600100200'), (2, 'o@x.pl', 'Olek', NULL);", `AccountService service = new AccountService(new AccountDao(connection));
System.out.println(service.displayName(1) + ", " + service.displayName(9));
for (int id : new int[]{1, 2, 9}) System.out.println(respond(() -> service.phone(id)));
System.out.println(respond(() -> service.rename(1, "Ania").toString()));
System.out.println(respond(() -> service.rename(9, "Nikt").toString()));`, QUERY + `record Account(int id, String email, String name, String phoneOrNull) {
    Optional<String> phone() {
        return Optional.ofNullable(phoneOrNull);
    }

    Account withName(String newName) {
        return new Account(id, email, newName, phoneOrNull);
    }
}

static class NotFoundException extends RuntimeException {
    NotFoundException(int id) {
        super("nie ma konta nr " + id);
    }
}

` + dao('AccountDao', `Optional<Account> findById(int id) {
    return query(connection, "SELECT id, email, imie, telefon FROM konta WHERE id = ?",
            row -> new Account(row.getInt("id"), row.getString("email"), row.getString("imie"), row.getString("telefon")), id).stream().findFirst();
}

boolean updateName(int id, String name) {
    return run(connection, "UPDATE konta SET imie = ? WHERE id = ?", name, id) == 1;
}`) + `record AccountService(AccountDao accounts) {
    private Account require(int id) {
        return accounts.findById(id).orElseThrow(() -> new NotFoundException(id));
    }

    String displayName(int id) { // na stronie głównej brak konta to nie błąd
        return accounts.findById(id).map(Account::name).orElse("Gość");
    }

    String phone(int id) {
        return require(id).phone().orElse("nie podano telefonu");
    }

    Account rename(int id, String name) {
        Account renamed = require(id).withName(name);
        if (!accounts.updateName(id, name)) throw new NotFoundException(id); // ktoś mógł usunąć konto przed chwilą
        return renamed;
    }
}

static String respond(Supplier<String> action) {
    try {
        return "200 " + action.get();
    } catch (NotFoundException e) {
        return "404 " + e.getMessage();
    }
}

`, ['java.util.function.Supplier']) },
  },
  quiz: {
    1: Q('B', 'Kiedy metoda DAO powinna oddawać Optional<User>?', ['Zawsze, także gdy pasuje wiele osób', 'Gdy pasuje najwyżej jeden wiersz', 'Tylko gdy tabela jest pusta', 'Gdy wynik jest zawsze, np. liczba wierszy'], 'findById i findByEmail pasują idealnie. Dla wielu wyników wystarczy lista, bo ona umie być pusta.'),
    2: J('A', 'Co wypisze:', ['Optional.empty', 'null', 'Optional[null]', 'Błąd'], 'Numeru 9 nie ma, więc wynik jest pusty. Ale to nadal obiekt, a nie null.', `Map<Integer, String> names = Map.of(1, "Anna");
System.out.println(Optional.ofNullable(names.get(9)));`),
    3: J('D', 'Ile razy powstanie gość?', ['0', '2', 'Błąd', '1'], 'Java oblicza argument, zanim zawoła orElse. Dzieje się to także wtedy, gdy Anna jest w środku.', `int[] created = {0};
Function<String, String> guest = name -> { created[0]++; return name; };
Optional.of("Anna").orElse(guest.apply("Gość"));
System.out.println(created[0]);`.replace('Function<String, String>', 'java.util.function.Function<String, String>')),
    4: J('B', 'A teraz z orElseGet?', ['1', '0', '2', 'Błąd'], 'orElseGet dostaje przepis, a nie gotową wartość. Wynik był, więc nikt przepisu nie użył.', `int[] created = {0};
Optional.of("Anna").orElseGet(() -> { created[0]++; return "Gość"; });
System.out.println(created[0]);`),
    5: J('C', 'Co się stanie?', ['Wypisze null', 'Wypisze pusty tekst', 'NoSuchElementException', 'Wypisze Optional.empty'], 'get() na pustym wyniku rzuca wyjątek z opisem „No value present”. Lepsze jest orElseThrow z własnym opisem.', `Optional<String> found = Optional.empty();
System.out.println(found.get());`, [], { ocz: 'BLAD NoSuchElementException' }),
    6: J('A', 'Co wypisze:', ['Optional[4]', '4', 'Optional[Anna]', 'Błąd'], 'map zmienia zawartość, ale oddaje nadal Optional. Samą liczbę wyjmiesz np. przez orElse(0).', `System.out.println(Optional.of("Anna").map(String::length));`),
    7: J('D', 'Co wypisze:', ['4', 'null', 'Błąd', '0'], 'Na pustym map nic nie robi, więc length() się nie wykona. Zostaje wartość z orElse.', `Optional<String> found = Optional.empty();
System.out.println(found.map(String::length).orElse(0));`),
    8: J('B', 'Co wypisze:', ['Optional[null]', 'Optional.empty', 'null', 'Błąd'], 'Gdy funkcja w map odda null, wynik staje się pusty. Tak samo wygląda brak telefonu i brak osoby.', `record Person(String name, String phone) { }
System.out.println(Optional.of(new Person("Olek", null)).map(Person::phone));`),
    9: J('C', 'Co wypisze:', ['Optional[600]', '600', 'Optional[Optional[600]]', 'Błąd'], 'Funkcja sama oddała Optional, a map włożył go do drugiego. Do takich funkcji służy flatMap.', `Optional<String> name = Optional.of("Anna");
System.out.println(name.map(n -> Optional.of("600")));`),
    10: J('A', 'Co wypisze:', ['Optional[600]', 'Optional[Optional[600]]', '600', 'Optional.empty'], 'flatMap nie dokłada drugiego pudełka. Przydaje się, gdy drugie DAO też oddaje Optional.', `Optional<String> name = Optional.of("Anna");
System.out.println(name.flatMap(n -> Optional.of("600")));`),
    11: J('D', 'Co wypisze:', ['a@x.pl', 'null', 'Błąd', 'brak'], 'Adres nie kończy się na @firma.pl, więc filter zrobił pusty wynik. orElse podał zastępstwo.', `System.out.println(Optional.of("a@x.pl").filter(email -> email.endsWith("@firma.pl")).orElse("brak"));`),
    12: J('B', 'Co wypisze:', ['Anna', 'Olek', 'Optional[Olek]', 'nikt'], 'Pierwsze źródło było puste, więc or() sięgnęło po drugie. Dopiero gdyby oba zawiodły, zobaczysz „nikt”.', `Optional<String> byId = Optional.empty();
System.out.println(byId.or(() -> Optional.of("Olek")).orElse("nikt"));`),
    13: J('C', 'Co wypisze:', ['[Optional[Anna], Optional.empty]', '[Anna, null]', '[Anna]', 'Błąd'], 'Optional.stream() daje jeden element albo żadnego. flatMap skleja je i puste znikają.', `List<Optional<String>> found = List.of(Optional.of("Anna"), Optional.empty());
System.out.println(found.stream().flatMap(Optional::stream).toList());`),
    14: J('A', 'Co wypisze:', ['nie znam Cię', 'cześć', 'nic', 'Błąd'], 'Wynik jest pusty, więc rusza druga funkcja. Zwykłe ifPresent nic by nie zrobiło.', `Optional<String> found = Optional.empty();
found.ifPresentOrElse(name -> System.out.println("cześć"), () -> System.out.println("nie znam Cię"));`),
    15: J('B', 'Olek jest w tabeli, ale bez telefonu. Co wypisze:', ['bez telefonu', 'nie ma osoby', 'null', 'Błąd'], 'Wiersz jest, ale telefon to NULL, więc ofNullable zrobiło puste. Program mówi „nie ma osoby”, choć Olek istnieje.', `ResultSet row = connection.createStatement().executeQuery("SELECT telefon FROM osoby WHERE id = 2");
Optional<String> phone = row.next() ? Optional.ofNullable(row.getString(1)) : Optional.empty();
System.out.println(phone.orElse("nie ma osoby"));`, [tab('osoby', 'id INT, telefon VARCHAR(10)', [[1, '600'], [2, null]])]),
    16: J('D', 'Co się stanie?', ['Wypisze Optional.empty', 'Wypisze Optional[null]', 'Wypisze null', 'NullPointerException'], 'findFirst() nie potrafi oddać Optional z null w środku. Mapper listy telefonów powinien pomijać puste albo oddawać cały rekord.', `System.out.println(java.util.Arrays.asList((String) null).stream().findFirst());`, [], { ocz: 'BLAD NullPointerException' }),
    17: Q('C', 'Czym Optional jest lepszy od null z DAO?', ['Zajmuje mniej pamięci i działa szybciej', 'Pozwala bazie pominąć zapytanie', 'Typ przypomina, że wyniku może nie być', 'Nigdy nie da się na nim zrobić błędu'], 'findById(9).email() się nie skompiluje, więc musisz zdecydować, co dalej. Z null dowiesz się dopiero przy uruchomieniu.'),
    18: Q('A', 'Usługa: „nie ma zamówienia 58”. Który zapis najlepszy?', ['orElseThrow(() -> new OrderNotFoundException(58))', 'orElse(null) i sprawdzenie później', 'get() i nadzieja, że takie zamówienie jest w bazie', 'orElse(new Order())'], 'Puste zamówienie poszłoby dalej jak prawdziwe. Wyjątek z numerem zatrzymuje sprawę tam, gdzie powstała.'),
    19: Q('D', 'Dlaczego w orElseThrow podajemy () -> new Wyjątek(…), a nie sam wyjątek?', ['Bo wyjątków nie wolno tworzyć przez new poza blokiem catch', 'Bo lambda ukrywa opis przed użytkownikiem', 'Bo tak jest krócej', 'Bo wyjątek powstanie tylko wtedy, gdy będzie potrzebny'], 'Tworzenie wyjątku zbiera ślad stosu, co kosztuje. To ta sama leniwość co w orElseGet.'),
    20: Q('B', 'Optional<List<Order>> findByCustomer(id). Co poprawić?', ['Nic, im więcej informacji, tym lepiej', 'Oddać samą listę, bo pusta mówi to samo', 'Oddać List<Optional<Order>>', 'Oddać null zamiast pustego Optional'], 'Wywołujący musiałby sprawdzać dwa rodzaje „nic”.'),
    21: Q('C', 'Czy Optional pasuje na pole rekordu zapisywanego do bazy?', ['Tak, JDBC sam zamieni pusty Optional na NULL', 'Tak, bo pole nigdy nie będzie puste', 'Lepiej zwykłe pole i metoda oddająca Optional', 'Nie, bo rekord nie może mieć metod'], 'setObject zwykle nie zna Optional, a część bibliotek do JSON wymaga dodatku.'),
    22: Q('A', 'Metoda: find(Optional<String> city). Co wygodniejsze dla wywołującego?', ['Dwie metody: findAll() i findByCity(city)', 'Trzy parametry Optional zamiast jednego', 'Przekazanie Optional.of(null)', 'Pole static z miastem'], 'Wołający nie musi niczego opakowywać. Gdy filtrów jest dużo, zrób obiekt z filtrami.'),
    23: Q('D', 'if (found.isPresent()) { use(found.get()); }. Jak to uprościć?', ['found.get(); use(found);', 'use(found.orElse(null));', 'if (found != null) use(found);', 'found.ifPresent(this::use);'], 'Oba zapisy działają. Drugi jest krótszy i nie da się w nim zgubić sprawdzenia.'),
    24: Q('B', 'found == null dla zmiennej typu Optional. Co to mówi?', ['Że w środku nie ma wartości, czyli to samo co isEmpty()', 'Że ktoś złamał umowę i oddał null zamiast empty()', 'Że baza oddała pustą kolumnę', 'Że Optional już użyto'], 'Metoda z typem Optional nigdy nie powinna oddać null. Sprawdzaj isEmpty(), a błąd popraw u źródła.'),
    25: Q('C', 'orElse(users.insertGuest()): co się stanie, gdy użytkownik istnieje?', ['Nic, insertGuest się nie uruchomi', 'Kompilator zgłosi błąd', 'W tabeli i tak powstanie nowy gość', 'Użytkownik zostanie gościem'], 'Argument liczony jest zawsze. Przy zapisie do bazy to nie tylko strata czasu, ale zbędny wiersz.'),
    26: Q('A', 'Kiedy orElse jest w porządku?', ['Gdy zastępstwo jest gotowe, np. "brak" albo 0', 'Gdy zastępstwo wymaga zapytania do bazy', 'Gdy zastępstwo wysyła wiadomość', 'Nigdy, zawsze trzeba orElseGet'], 'Dla stałej różnicy nie ma, a zapis jest krótszy.'),
    27: Q('D', 'Osoba bez telefonu i nieistniejąca osoba. Jak je odróżnić?', ['findById(id).map(User::phone).isEmpty() rozróżni oba', 'findById(id).get().phone()', 'Nie da się, to to samo', 'Najpierw sprawdzić osobę, a potem osobno telefon'], 'Po map obie sytuacje są puste. Jeśli odpowiedź ma być inna (404 albo „nie podano”), zrób dwa kroki.'),
    28: Q('B', 'Logowanie: „nie ma takiego konta” i „złe hasło” jako dwa komunikaty. Co jest nie tak?', ['Komunikaty są za długie', 'Obcy sprawdzi, czyje adresy mają konto', 'Optional nie obsługuje dwóch komunikatów', 'Nic, to pomaga użytkownikom'], 'Daj jedno zdanie: „zły adres lub hasło”. Podobnie przy przypominaniu hasła.'),
    29: Q('C', 'findByEmail(email).filter(u -> check(password, u)).orElseThrow(…). Kiedy poleci wyjątek?', ['Tylko gdy adresu nie ma', 'Tylko gdy hasło jest złe', 'Gdy nie ma adresu albo hasło jest złe', 'Zawsze'], 'filter z niepasującym warunkiem też daje puste. Dzięki temu oba przypadki kończą się tak samo.'),
    30: Q('A', 'findByCity oddaje Optional, a w mieście mieszka 300 osób. Co się stanie z 299?', ['Znikną bez śladu, metoda powinna oddać listę', 'Trafią do drugiego Optional', 'Baza zgłosi błąd liczby wierszy', 'Zostaną połączone w jeden obiekt'], 'Miasto nie jest unikalne. Optional obiecuje „najwyżej jeden”, więc nie pasuje.'),
    31: Q('D', 'findByEmail znalazło dwa wiersze i wzięło pierwszy. Jak lepiej?', ['Wziąć ostatni', 'Oddać pusty Optional', 'Usunąć po cichu nowszy wiersz', 'Zgłosić błąd i dodać UNIQUE'], 'Dwa konta z jednym adresem to zepsute dane. Cichy wybór tylko odłoży kłopot.'),
    32: Q('B', 'Optional.of(x), gdy x może być null. Co wybrać?', ['of, bo null samo zamieni się na puste', 'ofNullable, bo null zamieni na puste', 'empty(x)', 'new Optional(x)'], 'of rzuci NullPointerException. To dobre, gdy null byłby błędem programisty.'),
    33: Q('C', 'Co znaczy orElseThrow() bez argumentu?', ['To samo co orElse(null)', 'Rzuca zawsze, także przy wyniku', 'To samo co get(), ale nazwa ostrzega', 'Rzuca SQLException'], 'Opis to nadal „No value present”. W usłudze lepiej podać własny z numerem.'),
    34: Q('A', 'W teście: assertTrue(dao.findById(9).isEmpty()). Co sprawdza?', ['Że brak wiersza nie rzuca wyjątku i daje puste', 'Że tabela nie ma żadnych wierszy', 'Że numer 9 został usunięty przed chwilą', 'Że mapper działa dla wszystkich kolumn'], 'To ważna część umowy DAO. Mapper sprawdza osobny test z istniejącym wierszem.'),
    35: Q('D', 'Potrzebujesz tylko wiedzieć, czy adres jest zajęty. Co lepsze od findByEmail(…).isPresent()?', ['findAll().contains(email)', 'findByEmail(…).get()', 'count() == 1', 'existsByEmail(email)'], 'Nie przywozi danych i mówi wprost, o co pytasz.'),
    36: Q('B', 'users.findById(id).map(User::name).orElse("Gość"). Ile tu instrukcji if?', ['Jedna przed map', 'Żadnej, brak przechodzi przez łańcuch', 'Dwie, po jednej na map i orElse', 'Tyle, ile jest liter w imieniu'], 'Pusty Optional omija map i trafia do orElse.'),
    37: Q('C', 'Długi łańcuch 9 wywołań z zapisem do bazy w środku map. Co poradzisz?', ['Dodać jeszcze filter dla przejrzystości', 'Zamienić wszystkie map na flatMap', 'Rozbić go: najpierw orElseThrow, potem zwykły kod', 'Zapisać go w jednej linii'], 'map najlepiej czyta się, gdy tylko przekształca. Zapis ukryty w lambdzie łatwo przeoczyć.'),
    38: Q('A', 'Lambda w orElseThrow używa zmiennej id zmienianej w pętli. Co powie kompilator?', ['Że zmienna musi być niezmienna, zrób kopię', 'Nic, lambda widzi każdą zmienną', 'Że id musi być typu Integer', 'Że pętli nie wolno używać z Optional'], 'Pomaga int number = id; w środku pętli. W pętli for (int id : ids) zmienna jest nowa za każdym razem.'),
    39: Q('D', 'Optional.empty() dwa razy: czy są równe?', ['Nie, każde puste jest inne', 'Nie da się ich porównać', 'Tylko gdy mają ten sam typ w nawiasach', 'Tak, equals daje true'], 'Dlatego w teście możesz pisać assertEquals(Optional.empty(), wynik).'),
    40: Q('B', 'Jak najkrócej porównać wynik z oczekiwanym użytkownikiem?', ['sprawdzić, czy result.get() == expected', 'assertEquals(Optional.of(expected), result)', 'result.isPresent() == expected', 'result.toString().contains("Anna")'], 'Sprawdza naraz, że wynik jest i że ma dobre pola. Rekord ma gotowe equals.'),
    41: Q('C', 'findMax() na pustej tabeli: jaki typ wyniku?', ['int i 0, bo nic nie ma', 'int i -1 jako znak braku', 'OptionalInt albo Optional<Integer>', 'String „brak”'], 'Zero mogłoby być prawdziwym wynikiem. Typ mówi, że pustka jest możliwa.'),
    42: Q('A', 'count() powinno oddawać Optional<Long>?', ['Nie, liczba wierszy jest zawsze, choćby 0', 'Tak, bo COUNT oddaje NULL dla pustej tabeli', 'Tak, bo COUNT oddaje NULL', 'Nie, bo Optional nie zna liczb'], 'COUNT na pustej tabeli to 0. NULL mogą oddać SUM, MAX, MIN i AVG.'),
    43: Q('D', 'Rozbij: String s = opt.orElse(null). Kiedy to ma sens?', ['Zawsze, bo null najwygodniej przekazać do kolejnych metod', 'Nigdy, kompilator to odrzuca', 'Gdy metoda oddaje listę', 'Gdy stara biblioteka wymaga null, i tylko na jej granicy'], 'W środku własnego programu trzymaj Optional. null wypuść dopiero przy wywołaniu obcego kodu.'),
    44: Q('B', 'Co zrobi Spring Data, gdy metoda ma typ User zamiast Optional<User>, a wiersza nie ma?', ['Rzuci wyjątek przy starcie', 'Odda null, o czym łatwo zapomnieć', 'Utworzy pustego użytkownika', 'Odda pierwszy wiersz'], 'Wybieraj Optional<User>. Zapomnienie skończy się wtedy błędem kompilacji, a nie wyjątkiem u klienta.'),
    45: Q('C', 'Dwa źródła: pamięć i baza. Który zapis nie pyta bazy bez potrzeby?', ['cache.find(id).orElse(db.find(id).get())', 'db.find(id).or(() -> cache.find(id))', 'cache.find(id).or(() -> db.find(id))', 'db.find(id).isPresent() && cache.find(id).isPresent()'], 'or() dostaje przepis i użyje go tylko, gdy pamięć nic nie ma. Pierwszy zapis pyta bazę zawsze.'),
    46: Q('A', 'Mapa jako pamięć: computeIfAbsent(id, dao::findByIdOrNull) dla braku. Co nie zadziała?', ['null się nie zapisze, więc baza dostanie pytanie za każdym razem', 'Mapa zapamięta null na zawsze i nigdy więcej nie zapyta bazy', 'Mapa rzuci wyjątek przy odczycie', 'Program zamknie połączenie'], 'Trzymaj w mapie Optional. Pusty Optional to zwykła wartość, więc zostanie zapamiętany.'),
    47: Q('D', 'Klient bez rabatu: Optional<Integer> czy rabat 0?', ['Zawsze Optional, liczby są gorsze', 'null, bo jest krótszy', 'Tekst „brak”', '0, jeśli „bez rabatu” i „rabat zero” znaczą to samo'], 'Nie każda wartość domyślna to brak danych. Zapytaj, czy program ma je odróżniać.'),
    48: Q('B', 'Średnia ocen produktu bez ocen. Co oddać?', ['0, najgorsza ocena', 'Puste, bo nikt jeszcze nie ocenił', '5, na zachętę', 'Wyjątek'], 'Zero wyglądałoby na bardzo zły produkt. Strona pokaże „brak ocen”.'),
    49: Q('C', 'Usługa ma dziesięć razy orElseThrow z tym samym opisem. Co zrobić?', ['Zostawić, powtórki są bezpieczne', 'Zamienić na get()', 'Prywatna metoda requireUser(id)', 'Usunąć opisy'], 'Nazwa require od razu mówi, że brak skończy się wyjątkiem.'),
    50: Q('A', 'Gdzie powinno być orElseThrow z „nie znaleziono”?', ['W usłudze, bo tam wiadomo, że brak to błąd', 'W DAO, przy każdym zapytaniu', 'W mapperze wiersza', 'W konstruktorze rekordu'], 'To samo findById przy rejestracji oznacza coś dobrego: adres jest wolny.'),
    51: Q('D', 'Rejestracja: findByEmail(email) oddało puste. Co to znaczy?', ['Błąd, trzeba rzucić wyjątek', 'Baza nie działa', 'Trzeba spróbować jeszcze raz', 'Adres jest wolny, można zapisać'], 'Brak bywa dobrą wiadomością. Dlatego DAO nie ocenia, tylko odpowiada.'),
    52: Q('B', 'Baza nie odpowiada. Co powinno oddać findById?', ['Optional.empty(), bo nic nie znaleziono', 'Wyjątek, bo nie wiadomo, czy wiersz jest', 'null', 'Ostatniego użytkownika'], 'Pusty wynik mówi „sprawdziłem, nie ma”. Przy awarii nikt nie sprawdził.'),
    53: Q('C', 'catch (SQLException e) { return Optional.empty(); }. Jaki skutek zobaczy klient?', ['Komunikat o awarii i numer do zgłoszenia', 'Zwykłe działanie', '„Nie ma takiego konta”, choć konto istnieje', 'Dwa konta'], 'Awaria udaje brak danych. Rzuć własny wyjątek z przyczyną.'),
    54: Q('A', 'Optional spowalnia program?', ['Prawie wcale w porównaniu z zapytaniem do bazy', 'Tak, każde użycie dokłada około milisekundy', 'Tak, podwaja czas każdego zapytania', 'Nie, bo przyspiesza bazę'], 'To mały obiekt. Unikaj go tylko w bardzo gorących pętlach bez bazy, po zmierzeniu.'),
    55: Q('D', 'Rekrutacja: „orElse czy orElseGet?”', ['Są takie same, orElseGet to tylko dłuższa nazwa dla lambd', 'orElse działa tylko z tekstem', 'orElseGet jest przestarzałe', 'orElse liczy zastępstwo zawsze, orElseGet tylko dla pustego'], 'Dodaj przykład: orElse(insertGuest()) zapisze gościa nawet wtedy, gdy użytkownik jest.'),
    56: Q('B', 'Rekrutacja: „gdzie nie używać Optional?”', ['W wynikach metod findById i findByEmail w DAO', 'W polach, parametrach i zamiast list', 'W wyniku findFirst() ze strumienia', 'Nigdzie, używam go wszędzie'], 'Powstał jako typ wyniku metody. W innych miejscach zwykle dokłada pracy.'),
    57: Q('C', 'Metoda findNext(Task t) może nie znaleźć następnego zadania. Jak ją nazwać i jaki typ?', ['Task getNext(), null gdy brak', 'boolean next()', 'Optional<Task> findNext(Task t)', 'List<Task> z jednym elementem'], 'find i Optional razem mówią: może nie być. Nazwa get często sugeruje, że wynik jest zawsze.'),
    58: Q('A', 'Co robi Optional.map(User::email).filter(e -> !e.isBlank())?', ['Oddaje adres tylko wtedy, gdy nie jest pusty', 'Usuwa użytkowników bez adresu z bazy', 'Zamienia pusty adres na „brak”', 'Rzuca wyjątek dla pustego adresu'], 'Dzięki filter puste pole traktujesz tak samo jak brak.'),
    59: Q('D', 'users.findById(id).orElse(new User()) i potem user.email(). Jaki problem?', ['Nie skompiluje się', 'Baza przy okazji zapisze pustego użytkownika w tabeli', 'Zawsze poleci wyjątek', 'Pusty użytkownik udaje prawdziwego, a błąd wyjdzie dalej'], 'Sztuczny obiekt ma sens tylko, gdy świadomie znaczy „gość”.'),
    60: Q('B', 'isPresent() zawołane dwa razy na dwóch wywołaniach findById(id). Co poprawić?', ['Nic, wyniki są zawsze takie same', 'Zapisać wynik w zmiennej i pytać raz', 'Zawołać trzeci raz dla pewności', 'Zamienić na get()'], 'Każde findById to zapytanie do bazy, a między nimi wiersz może zniknąć.'),
    61: Q('C', 'Zadanie: „pokaż nazwę firmy klienta, jeśli ma firmę”. findCompany oddaje Optional. Co połączy oba?', ['customer.map(c -> findCompany(c.id())).get().name()', 'customer.or(findCompany)', 'customer.flatMap(c -> findCompany(c.id())).map(Company::name)', 'customer.filter(findCompany)'], 'flatMap łączy dwa „może nie być” w jedno. map na końcu wybiera nazwę.'),
    62: Q('A', 'To samo dla listy 500 klientów. Dlaczego flatMap z DAO to zły pomysł?', ['Zrobi zapytanie dla każdego klienta, lepszy LEFT JOIN', 'Lista po strumieniu nie może zawierać wartości z Optional', 'flatMap działa tylko 100 razy', 'Zgubi połowę klientów'], 'N+1 chowa się w ładnym łańcuchu. Licz zapytania, a nie linie.'),
    63: Q('D', 'Która odpowiedź HTTP pasuje do pustego findById w GET /klienci/9?', ['200 i słowo null', '500, bo nic nie ma', '201', '404'], 'Usługa rzuca „nie znaleziono”, a Controller zamienia to na 404.'),
    64: Q('B', 'A do wyszukiwania GET /klienci?miasto=Radom bez wyników?', ['404, bo nikogo nie ma', '200 i pusta lista', '400, bo miasto jest złe', '500'], 'Pytanie było poprawne, a odpowiedź to „zero osób”.'),
    65: Q('C', 'Mapper oddaje null dla niepełnego wiersza, a query() robi z listy findFirst(). Co się stanie?', ['Puste, jak przy braku wiersza', 'Pierwszy pełny wiersz', 'NullPointerException w findFirst()', 'Baza uzupełni wiersz'], 'Strumień nie pozwala na null jako pierwszy element. Mapper powinien oddać obiekt albo rzucić jasny błąd.'),
    66: Q('A', 'opt.orElseThrow(() -> new Exception("brak")). Czego zażąda kompilator?', ['Obsługi lub throws, bo to wyjątek sprawdzany', 'Niczego, bo lambda zawsze ukrywa wyjątki', 'Zamiany na orElse', 'Średnika w opisie'], 'Własne „nie znaleziono” zwykle dziedziczy po RuntimeException, żeby tego uniknąć.'),
    67: Q('D', 'Jak zapisać Optional<String> phone do kolumny, która może być pusta?', ['setObject(3, phone)', 'setString(3, phone.toString())', 'setString(3, phone.get())', 'setString(3, phone.orElse(null))'], 'toString() zapisałoby tekst „Optional[600]”. A setString z null wstawia NULL.'),
    68: Q('B', 'W tabeli znalazłeś telefon „Optional[600100200]”. Skąd się wziął?', ['Z bazy, która tak zapisuje teksty', 'Ktoś zapisał toString() od Optional', 'Z telefonu zagranicznego', 'Z indeksu na kolumnie'], 'Zdarza się przy sklejaniu tekstów. Najpierw wyjmij wartość, a potem zapisz.'),
    69: Q('C', 'findById(id).isPresent() ? update : insert. Co może się popsuć przy dwóch prośbach naraz?', ['isPresent zablokuje tabelę do końca transakcji', 'update usunie wiersz', 'Obie zobaczą „nie ma” i obie zrobią insert', 'Nic, Optional jest bezpieczny'], 'Optional nie chroni przed wyścigiem. Pomoże klucz główny i jedno polecenie MERGE lub ON CONFLICT.'),
    70: Q('A', 'Zapis user.map(User::address).map(Address::city), gdy address bywa null. Co wyjdzie?', ['Puste, bo map zamieni null na empty', 'NullPointerException', 'Tekst „null”', 'Błąd kompilacji'], 'To wygodny sposób na głębokie pola. Pamiętaj tylko, że nie dowiesz się, czego zabrakło.'),
    71: Q('D', 'Kolega zwraca Optional z metody save(). Czy to dobry pomysł?', ['Tak, bo zapis może się nie udać i wtedy wynik jest pusty', 'Tak, wtedy nie trzeba wyjątków', 'Nie, Optional nie przyjmuje obiektów z bazy', 'Raczej nie: zapis albo oddaje obiekt, albo rzuca wyjątek'], 'Puste nie powie, czemu się nie udało. Przy zapisie powód jest ważny.'),
    72: Q('B', 'Który typ dla „ustawienie motywu strony albo domyślny”?', ['Optional<Theme> oddawany aż do strony', 'Theme, a zastępstwo wybiera usługa przez orElse', 'null i sprawdzanie na każdej stronie', 'List<Theme>'], 'Decyzja o wartości domyślnej zapada w jednym miejscu, reszta dostaje gotowy motyw.'),
    73: Q('C', 'Czemu findByToken(token) z pustym wynikiem nie powinno pisać tokenu do logu?', ['Bo log ma limit 10 znaków', 'Bo pusty wynik oznacza, że tokenu nigdy nie było', 'Bo token to sekret, a logi czyta wiele osób', 'Bo pusty wynik nie ma daty'], 'Zapisz, że logowanie się nie udało, i np. kilka pierwszych znaków. Tak samo nie loguj haseł.'),
    74: Q('A', 'Strumień: users.stream().max(byAge). Co oddaje dla pustej listy?', ['Optional.empty()', 'null', '0', 'Wyjątek'], 'Biblioteka Javy używa tego samego pomysłu co Twoje DAO.'),
    75: Q('D', 'W Kotlinie i TypeScript zamiast Optional spotkasz „User?”. Co jest wspólne?', ['Baza musi być inna', 'Brak zawsze kończy program', 'Typ zmienia się w tekst', 'Typ mówi, że wartości może nie być'], 'Pomysł jest ten sam: kompilator pilnuje, żebyś obsłużył brak.'),
    76: Q('B', 'Po findById chcesz zmienić obiekt i go oddać. map czy ifPresent?', ['ifPresent, bo jest krótsze', 'map, bo oddaje wynik', 'Oba oddają wynik', 'Żadne nie może zmieniać'], 'ifPresent ma typ void, więc nic z niego nie dostaniesz.'),
    77: Q('C', 'Optional.empty() w liście: List<Optional<User>>. Jak ją oczyścić?', ['list.remove(null)', 'list.stream().map(Optional::get).toList()', 'list.stream().flatMap(Optional::stream).toList()', 'list.clear()'], 'Puste znikają, a z pełnych zostają same osoby.'),
    78: Q('A', 'Dlaczego nie porównywać Optional przez ==?', ['Porównujesz pudełka, a nie zawartość', 'Kompilator tego zabrania', 'Bo == działa tylko z wartościami z bazy', 'Bo wynik jest zawsze true'], 'Użyj equals albo porównaj wyjęte wartości.'),
    79: Q('D', 'opt.orElseThrow() w teście: kiedy wystarczy bez własnego opisu?', ['Nigdy w teście', 'Tylko dla liczb', 'Gdy opt jest null', 'Gdy brak i tak ma zatrzymać test, a ślad pokaże linię'], 'W programie opis czyta ktoś po fakcie, więc tam podaj numer.'),
    80: Q('B', 'Która zmiana jest groźna dla wywołujących: User na Optional<User> w wyniku metody?', ['Żadna, stary kod nadal się skompiluje i będzie działać tak samo', 'Wszystkie miejsca trzeba poprawić, ale wskaże je kompilator', 'Program ruszy, ale przestanie zapisywać', 'Zmieni się tabela'], 'To praca, ale bezpieczna: kompilator nie pominie ani jednego miejsca.'),
    81: Q('C', 'Metoda DAO oddaje Optional, a w środku jest return null; w jednej gałęzi. Kto to złapie?', ['Kompilator, bo null nie pasuje do typu Optional', 'Baza', 'Dopiero test tej gałęzi albo narzędzie analizy kodu', 'Optional sam zamieni null na empty'], 'null pasuje do każdego typu obiektowego, więc kompilator milczy. IDE zwykle pokazuje ostrzeżenie.'),
    82: Q('A', 'Zamówienie ma opcjonalny kod rabatowy. Klient podał kod, którego nie ma. Co zrobić?', ['Powiedzieć, że kod jest nieznany, a nie pominąć go', 'Policzyć bez rabatu i nic nie mówić', 'Dać największy rabat', 'Usunąć zamówienie'], '„Nie podał kodu” i „podał zły” to dwa różne braki. Ciche pominięcie skończy się reklamacją.'),
    83: Q('D', 'Ile zapytań wykona: findById(1).or(() -> findByEmail(e)), gdy numer 1 istnieje?', ['0', '2', '3', '1'], 'Drugi przepis czeka na pusty wynik i tu się nie uruchomi.'),
    84: Q('B', 'Co lepiej oddaje sens: findUser(id) czy requireUser(id) dla metody z orElseThrow?', ['findUser, bo szuka', 'requireUser, bo ostrzega o wyjątku', 'Oba są równie jasne', 'user1'], 'Stała umowa w nazwach (find oddaje Optional, require rzuca) oszczędza zaglądania do środka.'),
    85: Q('C', 'opt.map(u -> { save(u); return u; }) bez użycia wyniku. Co wybrać zamiast?', ['flatMap', 'filter', 'ifPresent(u -> save(u))', 'orElse(u)'], 'Nie potrzebujesz wyniku, tylko działania. Nazwa ifPresent mówi to wprost.'),
    86: Q('A', 'Jak napisać findFirst z ResultSet bez listy pośredniej?', ['return row.next() ? Optional.of(map(row)) : Optional.empty();', 'return Optional.of(row);', 'return Optional.ofNullable(row.next() ? row : null);', 'return map(row);'], 'Optional z ResultSet w środku byłby bezużyteczny, bo wynik zaraz się zamknie.'),
    87: Q('D', 'Dodać LIMIT 1 do findByEmail z UNIQUE?', ['Tak, inaczej zapytanie odda wszystkie adresy', 'Tak, bo Optional tego wymaga', 'Nie, LIMIT psuje Optional', 'Nie trzeba, UNIQUE i tak daje najwyżej jeden'], 'Bez UNIQUE LIMIT 1 tylko ukryłby powtórki.'),
    88: Q('B', 'orElse(null) trafia do JSON jako "phone": null. Klient pyta, czy to błąd. Co odpowiesz?', ['Tak, null w JSON jest zabroniony i trzeba dać tekst', 'Nie, ale ustalmy, czy brak to null, czy pominięte pole', 'Tak, trzeba wysłać tekst „null”', 'Nie, bo JSON nie ma null'], 'Obie formy są poprawne. Ważne, by zawsze była ta sama i opisana.'),
    89: Q('C', 'Która metoda powinna oddawać listę, a nie Optional?', ['findById', 'findByEmail z UNIQUE', 'findByLastName', 'findOldest'], 'Osób o nazwisku Nowak może być wiele. Najstarszą wybierasz jedną, przy remisie według numeru.'),
    90: Q('A', 'Widzisz: Optional<User> u = Optional.ofNullable(dao.find(id)); a dao.find już oddaje Optional. Co wyszło?', ['Optional w Optional, a zmienna się nie skompiluje', 'Zwykły User', 'null', 'Pusta lista'], 'Typ byłby Optional<Optional<User>>. Drugie opakowanie jest niepotrzebne.'),
    91: Q('D', 'Pusty wynik przy findById w środku transakcji usługi. Co z wcześniejszymi zapisami?', ['Cofną się same, bo pusty wynik oznacza błąd transakcji', 'Zatwierdzą się od razu', 'Znikną po minucie', 'Zostaną, jeśli nie rzucisz wyjątku lub nie zrobisz rollback'], 'Pusty Optional to nie awaria. orElseThrow zamieni go na wyjątek, a ten na cofnięcie.'),
    92: Q('B', 'Jak sprawdzić w teście, że usługa rzuca „nie ma nr 9”?', ['Uruchomić i popatrzeć na konsolę', 'assertThrows i porównanie typu oraz numeru w opisie', 'Sprawdzić, że wynik jest null', 'Usunąć wiersz 9 z bazy produkcyjnej'], 'Sam typ też wystarczy, jeśli opis często się zmienia.'),
    93: Q('C', 'findById(null) dla typu Integer. Jaki wynik jest najrozsądniejszy?', ['Pierwszy użytkownik', 'Pusty wynik bez żadnej uwagi', 'Wyjątek, bo wywołujący popełnił błąd', 'Wszyscy użytkownicy'], 'WHERE id = NULL nigdy nie pasuje, więc błąd by się ukrył. Typ int w parametrze usuwa kłopot.'),
    94: Q('A', 'Po co w usłudze Optional, gdy i tak zaraz robisz orElseThrow?', ['Bo inne metody tej samej DAO zrobią z brakiem coś innego', 'Bo orElseThrow otwiera nową transakcję w usłudze', 'Bo bez niego nie ma SELECT', 'Nie ma po co, DAO powinno rzucać'], 'Rejestracja cieszy się z braku, strona główna pokazuje gościa, a edycja zgłasza 404.'),
    95: Q('D', 'W łańcuchu trzeba wypisać do logu, że nikogo nie znaleziono, i oddać puste dalej. Co pasuje?', ['get()', 'orElse("log")', 'filter(x -> false)', 'or(() -> { log(); return Optional.empty(); })'], 'Przepis w or() uruchamia się tylko dla pustego i sam oddaje Optional.'),
    96: Q('B', 'Dlaczego Optional nie trafia zwykle do kolekcji jako klucz mapy?', ['Mapa go nie przyjmuje', 'Utrudnia czytanie, lepiej użyć zwykłej wartości', 'Jest za duży', 'Zmienia się po każdym odczycie'], 'Da się, ale nikt się tego nie spodziewa. Wartością mapy bywa sensownie, np. w pamięci „nie ma”.'),
    97: Q('C', 'Osoba usunięta miękko (usuniety = TRUE). Co powinno oddać zwykłe findById?', ['Osobę bez żadnej uwagi', 'Wyjątek SQL', 'Puste, jak dla nieistniejącej', 'null'], 'Dla administratora zrób osobną metodę, np. findByIdIncludingDeleted.'),
    98: Q('A', 'Który łańcuch da „ANNA” dla Anny i „?” dla braku?', ['opt.map(String::toUpperCase).orElse("?")', 'opt.orElse("?").map(String::toUpperCase)', 'opt.get().toUpperCase()', 'opt.filter(String::toUpperCase).orElse("?")'], 'orElse kończy łańcuch, bo oddaje już zwykły tekst. Dlatego map musi być wcześniej.'),
    99: Q('D', 'Jak rozpoznać, że Optional jest używany bez sensu?', ['W jednej linii są dwie strzałki i orElse', 'Metoda nazywa się find', 'Wynik trafia do map', 'Wszędzie widać isPresent() i zaraz get()'], 'To tylko dłuższy zapis sprawdzania null. map, orElse i ifPresent mówią to samo krócej.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Optional zastępuje listy, wyjątki i sprawdzanie awarii', 'DAO mówi „nie ma”, a usługa decyduje, co to znaczy', 'Każdy brak wiersza to awaria bazy', 'get() jest najbezpieczniejszą metodą'], 'Raz będzie to 404, raz „Gość”, a raz dobra wiadomość: adres jest wolny.'),
  },
  grafiki: [
    { plik: 'q-orelse', pytania: [3, 4, 25, 55], svg: ['tabele', { title: 'Czy funkcja createGuest() się uruchomi?',
      alt: 'orElse uruchamia tworzenie gościa zawsze, także gdy Anna jest w wyniku. orElseGet robi to tylko dla pustego wyniku.',
      tables: [{ name: 'zastępstwo: createGuest()', cols: ['zapis', 'wynik jest', 'wynik pusty'], rows: [['orElse(createGuest())', 'tak, na darmo', 'tak'], ['orElseGet(() -> createGuest())', 'nie', 'tak']], cell: { '0,1': 'no', '0,2': 'ok', '1,1': 'ok', '1,2': 'ok' } }], note: 'Gotowa wartość do orElse, obliczenie do orElseGet.' }] },
    { plik: 'q-flatmap', pytania: [9, 10, 61], svg: ['tabele', { title: 'map czy flatMap?',
      alt: 'Gdy funkcja oddaje zwykłą wartość, map daje jedno pudełko. Gdy oddaje Optional, map daje pudełko w pudełku, a flatMap jedno.',
      tables: [{ name: 'Optional.of(anna)', cols: ['funkcja oddaje', 'map', 'flatMap'], rows: [['tekst „600”', 'Optional[600]', 'nie skompiluje się'], ['Optional[600]', 'Optional[Optional[600]]', 'Optional[600]']], cell: { '0,1': 'ok', '1,1': 'no', '1,2': 'ok' } }], note: 'Drugie DAO oddaje Optional? Wtedy flatMap.' }] },
    { plik: 'q-telefon', pytania: [8, 15, 27], svg: ['tabele', { title: 'Dwa różne braki, jeden wynik',
      alt: 'Osoba bez telefonu i osoba, której nie ma, po map(User::phone) dają ten sam pusty wynik. Osobne sprawdzenie osoby pozwala je odróżnić.',
      tables: [{ name: 'findById(id).map(User::phone)', cols: ['numer', 'w tabeli', 'po map', 'co powiedzieć'], rows: [['1', 'Anna, 600', 'Optional[600]', '600'], ['2', 'Olek, NULL', 'empty', 'nie podano'], ['9', 'nie ma wiersza', 'empty', '404']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'host' } }], note: 'Jeśli odpowiedzi mają być różne, najpierw sprawdź osobę.' }] },
    { plik: 'q-awaria', pytania: [52, 53], svg: ['tabele', { title: '„Nie ma” to nie „nie wiem”',
      alt: 'Brak wiersza daje pusty Optional i 404. Awaria bazy powinna dać wyjątek i 500, a nie pusty wynik.',
      tables: [{ name: 'findById(7)', cols: ['co się stało', 'DAO', 'odpowiedź'], rows: [['sprawdzone, brak wiersza', 'Optional.empty', '404 nie ma konta'], ['baza nie odpowiada', 'wyjątek', '500 spróbuj później'], ['baza nie odpowiada', 'Optional.empty', '„nie ma konta”']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '2,2': 'no' } }], note: 'Ostatni wiersz to kłamstwo: konto istnieje.' }] },
    { plik: 'q-sens', pytania: [50, 51, 94, 100], svg: ['tabele', { title: 'Ten sam pusty wynik, trzy znaczenia', arrow: 'empty',
      alt: 'DAO oddaje pusty wynik. Rejestracja uznaje adres za wolny, strona główna pokazuje gościa, a edycja konta zgłasza 404.',
      tables: [{ name: 'DAO', cols: ['findByEmail(…)'], rows: [['Optional.empty'], ['bez oceny']] }, { name: 'usługa decyduje', cols: ['operacja', 'co znaczy brak'], rows: [['rejestracja', 'adres wolny, zapisz'], ['strona główna', 'pokaż „Gość”'], ['edycja konta', 'wyjątek i 404']], tone: 'ok', cell: { '0,1': 'ok', '1,1': 'net', '2,1': 'host' } }], note: 'Gdyby DAO rzucało wyjątek, rejestracja musiałaby go łapać.' }] },
  ],
};
