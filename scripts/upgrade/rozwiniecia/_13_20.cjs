// 13/20: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: numerowane obiekty zdradzają zakres', t: 'Każdy obiekt `Box` dostaje kolejny numer. Patrząc na numery, od razu widać, czy to ten sam obiekt, czy nowy.\n\n1. **Bez zakresu:** 1, 2, 3.\n2. **Singleton:** trzy razy ten sam.\n3. **Singleton na start.** `asEagerSingleton` tworzy obiekt, zanim ktokolwiek poprosi.\n4. **Pułapka.** `Keeper` jest singletonem i dostał `Box` w konstruktorze. Trzyma go na zawsze.\n5. **Naprawa.** `Maker` ma `Provider<Box>`, więc za każdym razem bierze nowy.\n6. **Dwa interfejsy, jedna klasa.** Zakres w module daje dwa różne obiekty.\n\nPunkt 4 zapamiętaj najlepiej. W Springu wygląda identycznie i pytają o niego na rozmowach.', k: `import com.google.inject.Guice;
import com.google.inject.Inject;
import com.google.inject.Injector;
import com.google.inject.Provider;
import com.google.inject.Scopes;
import com.google.inject.Singleton;

interface Input { int nr(); }
interface Output { int nr(); }

class Box implements Input, Output {
    static int created;
    private final int nr = ++created;
    public int nr() { return nr; }
}

@Singleton
class Keeper {                                       // pulapka
    private final Box box;
    @Inject Keeper(Box box) { this.box = box; }
    int use() { return box.nr(); }
}

@Singleton
class Maker {                                        // naprawa
    private final Provider<Box> boxes;
    @Inject Maker(Provider<Box> boxes) { this.boxes = boxes; }
    int use() { return boxes.get().nr(); }
}

static String three(Injector injector) {
    return injector.getInstance(Box.class).nr() + " " + injector.getInstance(Box.class).nr() + " " + injector.getInstance(Box.class).nr();
}

System.out.println("1. bez zakresu: " + three(Guice.createInjector()));

Box.created = 0;
System.out.println("2. singleton:   " + three(Guice.createInjector(b -> b.bind(Box.class).in(Scopes.SINGLETON))));

Box.created = 0;
Guice.createInjector(b -> b.bind(Box.class).in(Scopes.SINGLETON));
System.out.print("3. po starcie istnieje: zwykly " + Box.created);
Guice.createInjector(b -> b.bind(Box.class).asEagerSingleton());
System.out.println(", eager " + Box.created);

Box.created = 0;
Injector injector = Guice.createInjector();
Keeper keeper = injector.getInstance(Keeper.class);
System.out.println("4. Keeper:      " + keeper.use() + " " + keeper.use() + " " + keeper.use());

Box.created = 0;
Maker maker = injector.getInstance(Maker.class);
System.out.println("5. Maker:       " + maker.use() + " " + maker.use() + " " + maker.use());

Box.created = 0;
Injector two = Guice.createInjector(b -> {
    b.bind(Input.class).to(Box.class).in(Scopes.SINGLETON);
    b.bind(Output.class).to(Box.class).in(Scopes.SINGLETON);
});
System.out.println("6. Input " + two.getInstance(Input.class).nr() + ", Output " + two.getInstance(Output.class).nr() + " (dwa obiekty!)");
// Wynik:
// 1. bez zakresu: 1 2 3
// 2. singleton:   1 1 1
// 3. po starcie istnieje: zwykly 0, eager 1
// 4. Keeper:      1 1 1
// 5. Maker:       1 2 3
// 6. Input 1, Output 2 (dwa obiekty!)` },
  { po: 9, h: 'Mały program od początku do końca: kasa z zapasową bramką i regułami', t: 'Kasa sklepu używa wszystkich narzędzi z lekcji i każde ma tu swój powód.\n\n1. **Ustawienia** przychodzą z `Properties`. `Names.bindProperties` robi z każdego klucza etykietę, a limit sam zamienia się na liczbę.\n2. **`RulesModule`** zbiera reguły w `Set<Rule>`. Nową dodasz bez zmian w `Checkout`.\n3. **`PaymentModule`** ma dwie bramki z etykietami. Główna psuje się przy trzeciej płatności.\n4. **`OrderNumber`** jest z `@Provides` i bez zakresu: nowy dla każdego zamówienia. `Sequence`, z którego bierze numer, jest singletonem.\n5. **`Checkout`** jest singletonem, więc numer bierze przez `Provider`.\n\nOdrzucone zamówienie nie zużywa numeru, bo `get()` jest dopiero po sprawdzeniu reguł. Gdyby `OrderNumber` był zwykłym parametrem konstruktora, wszystkie miałyby numer 101.', k: `import com.google.inject.AbstractModule;
import com.google.inject.Guice;
import com.google.inject.Inject;
import com.google.inject.Provider;
import com.google.inject.Provides;
import com.google.inject.Singleton;
import com.google.inject.Stage;
import com.google.inject.multibindings.Multibinder;
import com.google.inject.name.Named;
import com.google.inject.name.Names;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Predicate;

record Order(String product, int amount) { }
record Rule(String error, Predicate<Order> ok) { }
record OrderNumber(int value) { }

interface Gateway { String charge(int amount); }

@Singleton
class CardGateway implements Gateway {                     // trzecia platnosc sie nie udaje
    private final AtomicInteger calls = new AtomicInteger();
    public String charge(int amount) {
        if (calls.incrementAndGet() == 3) throw new IllegalStateException("terminal nie odpowiada");
        return "karta";
    }
}

class TransferGateway implements Gateway {
    public String charge(int amount) { return "przelew"; }
}

@Singleton
class Sequence {
    private final AtomicInteger last = new AtomicInteger(100);
    int next() { return last.incrementAndGet(); }
}

class ConfigModule extends AbstractModule {
    private final Properties properties;
    ConfigModule(Properties properties) { this.properties = properties; }
    @Override protected void configure() { Names.bindProperties(binder(), properties); }
}

class RulesModule extends AbstractModule {
    @Override protected void configure() {
        Multibinder<Rule> rules = Multibinder.newSetBinder(binder(), Rule.class);
        rules.addBinding().toInstance(new Rule("brak nazwy", order -> !order.product().isBlank()));
        rules.addBinding().toProvider(LimitRule.class);    // ta regula potrzebuje ustawienia
    }
}

class LimitRule implements Provider<Rule> {
    private final int limit;
    @Inject LimitRule(@Named("order.limit") int limit) { this.limit = limit; }
    public Rule get() { return new Rule("powyzej limitu " + limit, order -> order.amount() <= limit); }
}

class PaymentModule extends AbstractModule {
    @Override protected void configure() {
        bind(Gateway.class).annotatedWith(Names.named("primary")).to(CardGateway.class);
        bind(Gateway.class).annotatedWith(Names.named("backup")).to(TransferGateway.class);
        bind(Checkout.class);
    }

    @Provides OrderNumber number(Sequence sequence) { return new OrderNumber(sequence.next()); }
}

@Singleton
class Checkout {
    private final Set<Rule> rules;
    private final Gateway primary;
    private final Gateway backup;
    private final Provider<OrderNumber> numbers;

    @Inject
    Checkout(Set<Rule> rules, @Named("primary") Gateway primary, @Named("backup") Gateway backup, Provider<OrderNumber> numbers) {
        this.rules = rules;
        this.primary = primary;
        this.backup = backup;
        this.numbers = numbers;
    }

    String buy(Order order) {
        List<String> errors = rules.stream().filter(rule -> !rule.ok().test(order)).map(Rule::error).toList();
        if (!errors.isEmpty()) return "odrzucone: " + errors;
        int number = numbers.get().value();                // swiezy numer, dopiero teraz
        try {
            return "nr " + number + ", " + primary.charge(order.amount());
        } catch (IllegalStateException e) {
            return "nr " + number + ", " + backup.charge(order.amount()) + " (" + e.getMessage() + ")";
        }
    }
}

Properties properties = new Properties();
properties.setProperty("order.limit", "500");

Checkout checkout = Guice.createInjector(Stage.PRODUCTION, new ConfigModule(properties), new RulesModule(), new PaymentModule())
        .getInstance(Checkout.class);

for (Order order : List.of(new Order("kubek", 20), new Order("", 900), new Order("lampka", 150), new Order("fotel", 499), new Order("stol", 300)))
    System.out.println(order.product() + " " + order.amount() + " -> " + checkout.buy(order));
// Wynik:
// kubek 20 -> nr 101, karta
//  900 -> odrzucone: [brak nazwy, powyzej limitu 500]
// lampka 150 -> nr 102, karta
// fotel 499 -> nr 103, przelew (terminal nie odpowiada)
// stol 300 -> nr 104, karta` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Pamięć podręczna jest zawsze pusta.** Nie jest singletonem, więc każdy ma własną.\n- **Klienci widzą dane innych.** Singleton przechowuje w polu stan jednej osoby.\n- **Wszystkie zamówienia mają ten sam numer.** Singleton dostał obiekt wprost. Wstrzyknij `Provider`.\n- **Rośnie liczba wątków lub połączeń.** `@Provides` bez `@Singleton` przy ciężkim obiekcie.\n- **Zapis przez jeden interfejs nie jest widoczny przez drugi.** Dwa wiązania z `.in(SINGLETON)`. Przenieś `@Singleton` nad klasę.\n- **`@Singleton` nie działa.** Zły import, np. z `javax.inject`, albo drugi Injector.\n- **`No implementation for String annotated with @Named`.** Literówka w etykiecie albo brak ustawienia.\n- **`null returned by binding`.** Metoda `@Provides` zwróciła `null`.\n- **Licznik w singletonie gubi wartości pod ruchem.** `value++` nie jest bezpieczne dla wątków. Użyj `AtomicInteger`.\n- **Błąd konfiguracji wychodzi dopiero przy pierwszym kliencie.** Dodaj `Stage.PRODUCTION` i `bind` głównej klasy.' },
];
