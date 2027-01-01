// 13/18: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jedna klasa, cztery różne światy', t: 'Klasa `Shop` powstaje raz i już się nie zmienia. Zmienia się tylko to, co dostaje.\n\n1. **Prawdziwa wysyłka.** `Shop` dostaje `Email`.\n2. **Atrapa.** Nic nie zostaje wysłane, ale wiemy, co **miało** być.\n3. **Awaria.** Lambda rzuca wyjątek. Zamówienie i tak zostaje zapisane, bo `Shop` się na to przygotował.\n4. **Dekorator.** Dodaje ponawianie. Ani `Shop`, ani kanał wysyłki o tym nie wiedzą.\n\nPoszukaj w klasie `Shop` słowa `Email`. Nie ma go tam.', k: `interface Notifier {
    void send(String message);
}

class Email implements Notifier {
    public void send(String message) {
        System.out.println("   e-mail: " + message);
    }
}

class Retry implements Notifier {                       // dekorator: probuje do 3 razy
    private final Notifier next;

    Retry(Notifier next) {
        this.next = next;
    }

    public void send(String message) {
        for (int attempt = 1; ; attempt++) {
            try {
                next.send(message);
                System.out.println("   udalo sie za razem nr " + attempt);
                return;
            } catch (RuntimeException e) {
                if (attempt == 3) throw e;
            }
        }
    }
}

class Shop {
    private final Notifier notifier;
    final List<String> orders = new ArrayList<>();      // zwykle dane, wiec new jest w porzadku

    Shop(Notifier notifier) {
        this.notifier = Objects.requireNonNull(notifier, "notifier");
    }

    void order(String product) {
        orders.add(product);
        try {
            notifier.send("przyjeto " + product);
        } catch (RuntimeException e) {
            System.out.println("   nie wyslano: " + e.getMessage());
        }
    }
}

System.out.println("1. aplikacja");
new Shop(new Email()).order("kubek");

System.out.println("2. atrapa");
List<String> sent = new ArrayList<>();
new Shop(sent::add).order("kubek");
System.out.println("   zapamietano: " + sent);

System.out.println("3. awaria");
Shop shop = new Shop(message -> { throw new IllegalStateException("brak sieci"); });
shop.order("kubek");
System.out.println("   zamowienie jest: " + shop.orders);

System.out.println("4. dekorator");
int[] calls = {0};
Notifier flaky = message -> {
    if (++calls[0] < 3) throw new IllegalStateException("chwilowy blad");
    new Email().send(message);
};
new Shop(new Retry(flaky)).order("kubek");
// Wynik:
// 1. aplikacja
//    e-mail: przyjeto kubek
// 2. atrapa
//    zapamietano: [przyjeto kubek]
// 3. awaria
//    nie wyslano: brak sieci
//    zamowienie jest: [kubek]
// 4. dekorator
//    e-mail: przyjeto kubek
//    udalo sie za razem nr 3` },
  { po: 9, h: 'Mały program od początku do końca: wypożyczalnia książek z testami', t: 'Wypożyczalnia liczy karę za spóźnienie i wysyła przypomnienia. Trzy zależności: repozytorium, powiadomienia i zegar.\n\n1. **`LoanService`** zna tylko interfejsy i `Clock`.\n2. **`main` składa aplikację.** Tutaj baza to mapa w pamięci. W prawdziwej aplikacji podmienisz jedną linię na wersję z JDBC.\n3. **Testy** tworzą ten sam serwis z atrapami. Każdy ma nowe obiekty, więc jeden nie psuje drugiego.\n4. **Czas płynie na zawołanie.** Test sprawdza dzień 14, 15 i 24 bez czekania.\n\nZwróć uwagę na test graniczny: ostatni dzień jest jeszcze bez kary. Bez wstrzykniętego zegara taki test trzeba by uruchomić dokładnie w tym jednym dniu.', k: `import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

record Loan(String book, String reader, LocalDate due) { }

interface LoanRepository {
    void save(Loan loan);
    List<Loan> findAll();
}

interface Notifier {
    void send(String reader, String message);
}

class MemoryLoanRepository implements LoanRepository {
    private final Map<String, Loan> loans = new TreeMap<>();
    public void save(Loan loan) { loans.put(loan.book(), loan); }
    public List<Loan> findAll() { return List.copyOf(loans.values()); }
}

class LoanService {
    private static final int DAYS = 14, FINE_PER_DAY = 2;
    private final LoanRepository repository;
    private final Notifier notifier;
    private final Clock clock;

    LoanService(LoanRepository repository, Notifier notifier, Clock clock) {
        this.repository = Objects.requireNonNull(repository);
        this.notifier = Objects.requireNonNull(notifier);
        this.clock = Objects.requireNonNull(clock);
    }

    void lend(String book, String reader) {
        repository.save(new Loan(book, reader, LocalDate.now(clock).plusDays(DAYS)));
    }

    int fine(Loan loan) {
        long late = ChronoUnit.DAYS.between(loan.due(), LocalDate.now(clock));
        return (int) Math.max(0, late) * FINE_PER_DAY;
    }

    void remindLate() {
        for (Loan loan : repository.findAll()) {
            if (fine(loan) > 0) notifier.send(loan.reader(), loan.book() + ": kara " + fine(loan) + " zl");
        }
    }
}

static Clock day(String date) {
    return Clock.fixed(Instant.parse(date + "T10:00:00Z"), ZoneOffset.UTC);
}

static void check(String name, Object expected, Object actual) {
    System.out.println((expected.equals(actual) ? "OK   " : "BLAD ") + name + (expected.equals(actual) ? "" : ": " + actual));
}

// --- aplikacja: jedyne miejsce, ktore zna konkretne klasy ---
LoanRepository repository = new MemoryLoanRepository();
Notifier console = (reader, message) -> System.out.println("do " + reader + " -> " + message);
LoanService march = new LoanService(repository, console, day("2027-03-01"));
march.lend("Lalka", "ola");
march.lend("Solaris", "jan");
new LoanService(repository, console, day("2027-03-20")).remindLate();

// --- testy: ten sam serwis, inne czesci ---
System.out.println();
for (String[] test : new String[][] {{"2027-03-15", "0"}, {"2027-03-16", "2"}, {"2027-03-25", "20"}}) {
    LoanService service = new LoanService(new MemoryLoanRepository(), (r, m) -> { }, day(test[0]));
    check("kara w dniu " + test[0], Integer.valueOf(test[1]), service.fine(new Loan("Lalka", "ola", LocalDate.parse("2027-03-15"))));
}

List<String> sent = new ArrayList<>();
LoanRepository loans = new MemoryLoanRepository();
loans.save(new Loan("Lalka", "ola", LocalDate.parse("2027-03-10")));
loans.save(new Loan("Potop", "jan", LocalDate.parse("2027-03-30")));
new LoanService(loans, (reader, message) -> sent.add(reader), day("2027-03-20")).remindLate();
check("przypomnienie tylko dla spoznionych", List.of("ola"), sent);
// Wynik:
// do ola -> Lalka: kara 10 zl
// do jan -> Solaris: kara 10 zl
//
// OK   kara w dniu 2027-03-15
// OK   kara w dniu 2027-03-16
// OK   kara w dniu 2027-03-25
// OK   przypomnienie tylko dla spoznionych` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **`NullPointerException` przy pierwszym użyciu zależności.** Nikt nie wywołał settera albo pole czekało na framework. Przenieś ją do konstruktora.\n- **Pole jest `null`, choć podałeś argument.** Brakuje `this.` albo całego przypisania. Dodaj `final`, a kompilator to wykryje.\n- **`variable … not initialized`.** Pole `final` nie dostało wartości w którymś konstruktorze.\n- **Test wysyła e-maile lub zmienia bazę.** W klasie jest `new` albo wywołanie statyczne.\n- **Test działa dziś, a jutro nie.** W środku jest `LocalDate.now()` bez zegara.\n- **Testy psują się nawzajem.** Dzielą jedną atrapę. Twórz nową w każdym teście.\n- **Nie da się utworzyć żadnej z dwóch klas.** Potrzebują siebie nawzajem. Wydziel trzecią.\n- **Zmiana jednej klasy wymaga poprawek w dziesięciu.** `new` jest rozsiane po programie. Zbierz je w jednym miejscu.\n- **`StackOverflowError` we własnym kontenerze.** Ta sama pętla zależności, tylko wykryta rekurencją.' },
  { po: 14, h: 'Ściąga', t: '**Wzór klasy**\n\n- `private final Notifier notifier;`\n- `Shop(Notifier notifier) { this.notifier = Objects.requireNonNull(notifier); }`\n- z Lombokiem: `@RequiredArgsConstructor` i pola `final`\n\n**Wybór sposobu**\n\n- obowiązkowa: konstruktor\n- opcjonalna: setter albo implementacja, która nic nie robi\n- pole: tylko w starym kodzie\n\n**Co wstrzykiwać**\n\n- baza, sieć, poczta, pliki, zegar, losowość\n- nie: listy, rekordy, daty, `StringBuilder`\n\n**Atrapa w jednej linii**\n\n- zapamiętuje: `new Shop(sent::add)`\n- milczy: `new Shop(m -> { })`\n- psuje się: `new Shop(m -> { throw new IllegalStateException(); })`\n\n**Kontrola**\n\n- czy w serwisie jest `new` czegoś, co działa na zewnątrz?\n- czy konstruktor prosi o interfejs?\n- czy składanie jest w jednym miejscu?' },
];
