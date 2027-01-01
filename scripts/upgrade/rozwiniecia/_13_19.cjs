// 13/19: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co Guice robi i w którym momencie', t: 'Każdy konstruktor wypisuje swoją nazwę. Dzięki temu widać, kiedy powstają obiekty.\n\n1. **Start.** `createInjector` nie tworzy jeszcze żadnej z Twoich klas. Tylko sprawdza.\n2. **Prośba o `App`.** Kolejność jest od dołu: najpierw `Gateway`, potem `Orders`, na końcu `App`.\n3. **Druga prośba.** Wszystko powstaje od nowa, bo domyślnie nie ma wspólnych obiektów.\n4. **Podmiana.** `Modules.override` zmienia jedno wiązanie. Klasy `Orders` i `App` nawet tego nie zauważą.\n5. **Brak wiązania.** Pierwszy Injector startuje bez słowa, drugi odmawia startu. Różni je tylko wpis `bind(App.class)`.', k: `import com.google.inject.ConfigurationException;
import com.google.inject.CreationException;
import com.google.inject.Guice;
import com.google.inject.Inject;
import com.google.inject.Injector;
import com.google.inject.Module;
import com.google.inject.util.Modules;

interface Gateway {
    void charge(int amount);
}

class CardGateway implements Gateway {
    CardGateway() {
        System.out.println("  new CardGateway");
    }

    public void charge(int amount) {
        System.out.println("  karta " + amount);
    }
}

class Orders {
    private final Gateway gateway;

    @Inject
    Orders(Gateway gateway) {
        System.out.println("  new Orders");
        this.gateway = gateway;
    }

    void place(int amount) {
        gateway.charge(amount);
    }
}

class App {
    private final Orders orders;

    @Inject
    App(Orders orders) {
        System.out.println("  new App");
        this.orders = orders;
    }

    void run() {
        orders.place(50);
    }
}

Module production = binder -> binder.bind(Gateway.class).to(CardGateway.class);

System.out.println("1. createInjector");
Injector injector = Guice.createInjector(production);

System.out.println("2. pierwsza prosba");
App first = injector.getInstance(App.class);
first.run();

System.out.println("3. druga prosba");
App second = injector.getInstance(App.class);
System.out.println("  ten sam obiekt: " + (first == second));

System.out.println("4. podmiana w tescie");
Gateway fake = amount -> System.out.println("  atrapa " + amount);
Module test = Modules.override(production).with(binder -> binder.bind(Gateway.class).toInstance(fake));
Guice.createInjector(test).getInstance(App.class).run();

System.out.println("5. brak wiazania");
Injector silent = Guice.createInjector();
System.out.println("  pusty modul: start OK");
try {
    silent.getInstance(App.class);
} catch (ConfigurationException e) {
    System.out.println("  blad dopiero w getInstance");
}
try {
    Guice.createInjector(binder -> binder.bind(App.class));
} catch (CreationException e) {
    System.out.println("  bind(App.class): blad juz na starcie");
}
// Wynik:
// 1. createInjector
// 2. pierwsza prosba
//   new CardGateway
//   new Orders
//   new App
//   karta 50
// 3. druga prosba
//   new CardGateway
//   new Orders
//   new App
//   ten sam obiekt: false
// 4. podmiana w tescie
//   new Orders
//   new App
//   atrapa 50
// 5. brak wiazania
//   pusty modul: start OK
//   blad dopiero w getInstance
//   bind(App.class): blad juz na starcie` },
  { po: 9, h: 'Mały program od początku do końca: monitor stron z wymiennymi częściami', t: 'Program sprawdza listę stron i zawiadamia o awarii. Trzy interfejsy: skąd wziąć adresy, jak sprawdzić stronę, kogo zawiadomić.\n\n1. **`Monitor`** zawiera całą logikę: awaria to dwie nieudane próby z rzędu, a zawiadomienie idzie raz, a nie co minutę.\n2. **`AppModule`** dostaje nazwę środowiska i wybiera wiązania. Nieznana nazwa zatrzymuje start czytelnym błędem.\n3. **Środowisko „demo”** udaje sieć, więc program działa u każdego. Dla prawdziwej sieci dopiszesz klasę z `HttpClient` i jedną linię w module.\n4. **Test** podmienia dwie części przez `Modules.override`.\n\nW `main` jest jedno `getInstance`. Żadna klasa poza `main` nie wie, że istnieje Guice, jeśli nie liczyć `@Inject`.', k: `import com.google.inject.AbstractModule;
import com.google.inject.CreationException;
import com.google.inject.Guice;
import com.google.inject.Inject;
import com.google.inject.util.Modules;

interface Sites { List<String> all(); }
interface Checker { boolean isUp(String site); }
interface Alarm { void raise(String text); }

class DemoSites implements Sites {
    public List<String> all() { return List.of("sklep.pl", "blog.pl"); }
}

class DemoChecker implements Checker {                     // blog.pl nie dziala od drugiego sprawdzenia
    private int checks;
    public boolean isUp(String site) { return !site.equals("blog.pl") || ++checks < 2; }
}

class ConsoleAlarm implements Alarm {
    public void raise(String text) { System.out.println("ALARM: " + text); }
}

class Monitor {
    private final Sites sites;
    private final Checker checker;
    private final Alarm alarm;
    private final Map<String, Integer> failures = new HashMap<>();   // stan, a nie zaleznosc

    @Inject
    Monitor(Sites sites, Checker checker, Alarm alarm) {
        this.sites = sites;
        this.checker = checker;
        this.alarm = alarm;
    }

    void round() {
        for (String site : sites.all()) {
            if (checker.isUp(site)) {
                failures.remove(site);
            } else if (failures.merge(site, 1, Integer::sum) == 2) {   // dokladnie 2, wiec alarm jest raz
                alarm.raise(site + " nie odpowiada");
            }
        }
    }
}

class AppModule extends AbstractModule {
    private final String environment;

    AppModule(String environment) {
        this.environment = environment;
    }

    @Override
    protected void configure() {
        switch (environment) {
            case "demo" -> {
                bind(Sites.class).to(DemoSites.class);
                bind(Checker.class).to(DemoChecker.class);
            }
            default -> addError("nieznane srodowisko: " + environment);
        }
        bind(Alarm.class).to(ConsoleAlarm.class);
        bind(Monitor.class);                               // sprawdz cale drzewo na starcie
    }
}

// --- aplikacja ---
Monitor monitor = Guice.createInjector(new AppModule("demo")).getInstance(Monitor.class);
for (int i = 1; i <= 5; i++) {
    System.out.println("runda " + i);
    monitor.round();
}

// --- zla konfiguracja: program nie wstaje ---
try {
    Guice.createInjector(new AppModule("prodd"));
} catch (CreationException e) {
    boolean clear = e.getErrorMessages().stream().anyMatch(m -> m.getMessage().contains("nieznane srodowisko: prodd"));
    System.out.println("start nieudany, czytelny powod: " + clear);
}

// --- test: strona pada, wstaje i znowu pada ---
List<String> alarms = new ArrayList<>();
Iterator<Boolean> answers = List.of(false, true, false, false, false).iterator();
Monitor tested = Guice.createInjector(Modules.override(new AppModule("demo")).with(binder -> {
    binder.bind(Sites.class).toInstance(() -> List.of("x.pl"));
    binder.bind(Checker.class).toInstance(site -> answers.next());
    binder.bind(Alarm.class).toInstance(alarms::add);
})).getInstance(Monitor.class);
for (int i = 0; i < 5; i++) tested.round();
System.out.println(alarms.equals(List.of("x.pl nie odpowiada")) ? "test OK: jeden alarm" : "test BLAD " + alarms);
// Wynik:
// runda 1
// runda 2
// runda 3
// ALARM: blog.pl nie odpowiada
// runda 4
// runda 5
// start nieudany, czytelny powod: true
// test OK: jeden alarm` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`No implementation for X was bound`.** Brakuje `bind(X.class)`. Poniżej jest napisane, kto o to prosił.\n- **`No injectable constructor`, choć widzisz `@Inject`.** Import z `javax.inject`. Zmień na `com.google.inject` albo `jakarta.inject`.\n- **`was bound multiple times`.** Dwa moduły wskazują różne klasy. W teście użyj `Modules.override`.\n- **Program wstaje, a pada przy pierwszym użyciu.** Głównej klasy nie ma w module. Dopisz `bind(App.class)`.\n- **Adres lub nazwa jest pustym tekstem.** Niezwiązany `String`. Guice dał `""`.\n- **`Unable to provision`.** Twój konstruktor rzucił wyjątek. Szukaj „Caused by”.\n- **Podmiana w module nic nie zmienia.** Klasa prosi o `CardGateway`, a nie o interfejs.\n- **Licznik w serwisie ciągle wraca do zera.** Za każdym razem dostajesz nowy obiekt. Potrzebny `@Singleton`.\n- **`incompatible types` przy lambdzie z modułem.** Brakuje importu `com.google.inject.Module`.\n- **`CanNotProxyClass`.** Dwie klasy potrzebują siebie nawzajem.' },
];
