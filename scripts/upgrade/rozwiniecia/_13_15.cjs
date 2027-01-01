// 13/15: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
const IMP = `import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.LoggerContext;
import ch.qos.logback.classic.encoder.PatternLayoutEncoder;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.ConsoleAppender;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;`;
const SETUP = `class Setup {                                  // w nastepnej lekcji zastapi to plik logback.xml
    static void logback(String pattern, Level level) {
        LoggerContext context = (LoggerContext) LoggerFactory.getILoggerFactory();
        context.reset();
        PatternLayoutEncoder encoder = new PatternLayoutEncoder();
        encoder.setContext(context);
        encoder.setPattern(pattern);
        encoder.start();
        ConsoleAppender<ILoggingEvent> console = new ConsoleAppender<>();
        console.setContext(context);
        console.setEncoder(encoder);
        console.start();
        context.getLogger("ROOT").addAppender(console);
        context.getLogger("ROOT").setLevel(level);
    }
}`;
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co naprawdę robi {}', t: 'Klasa `Setup` ustawia prosty wygląd wpisów, bez godziny, żeby wynik był zawsze taki sam. Nie musisz jej jeszcze rozumieć.\n\n1. **Próg INFO.** `debug` ginie, `info` przechodzi.\n2. **Liczba argumentów.** Za mało: zostaje `{}`. Za dużo: nadmiar znika. Wyjątku nie ma.\n3. **Licznik drogiej pracy** przy wyłączonym DEBUG. Sklejanie i metoda w argumencie kosztują, `{}` z obiektem i lambda nie.\n4. **Wyjątek.** Ślad stosu jest tu ukryty przez `%nopex`, żeby zmieścił się wynik. Porównaj treść: w drugim wpisie zostały gołe nawiasy.\n5. **Zmiana progu w trakcie.** Ten sam `log.debug` nagle działa. Kod się nie zmienił.', k: `${IMP}

${SETUP}

class Report {
    static int built = 0;
    static String build() { built++; return "dane"; }
    public String toString() { return build(); }
}

static void count(String name) {
    System.out.println("3. " + name + ": " + Report.built);
    Report.built = 0;
}

Setup.logback("%-5level %logger: %msg%n%nopex", Level.INFO);
Logger log = LoggerFactory.getLogger(Report.class);

log.debug("1. tego nie widac");
log.info("1. to widac");

log.info("2. {} ma {}", "Ola");
log.info("2. {}", "Ola", 30);

Report report = new Report();
log.debug("x " + report);
count("sklejanie +");
log.debug("x {}", report);
count("obiekt w {}");
log.debug("x {}", Report.build());
count("metoda w argumencie");
log.atDebug().addArgument(() -> Report.build()).log("x {}");
count("lambda");

Exception e = new IllegalStateException("brak pliku");
log.error("4. zamowienie {}", 7, e);
log.error("4. blad: {}", e);
log.error("4. blad: {}", e.getMessage());

Setup.logback("%-5level %msg%n", Level.DEBUG);
log.debug("5. teraz debug widac");
// Wynik:
// INFO  Report: 1. to widac
// INFO  Report: 2. Ola ma {}
// INFO  Report: 2. Ola
// 3. sklejanie +: 1
// 3. obiekt w {}: 0
// 3. metoda w argumencie: 1
// 3. lambda: 0
// ERROR Report: 4. zamowienie 7
// ERROR Report: 4. blad: {}
// ERROR Report: 4. blad: brak pliku
// DEBUG 5. teraz debug widac` },
  { po: 9, h: 'Mały program od początku do końca: logi, z których da się odtworzyć historię', t: 'Trzy zamówienia, trzy różne zakończenia. Spróbuj z samych logów odpowiedzieć na pytanie klienta: „co z moim zamówieniem 3?”.\n\n1. **Numer w każdym wpisie.** Jedno wyszukanie „zam. 3” daje całą historię.\n2. **Odrzucona karta to WARN.** Program zadziałał dobrze, to karta była zła.\n3. **Awaria magazynu to ERROR.** Płatność przeszła, a towaru nie ma. Ktoś musi zadzwonić.\n4. **Wyjątek zapisany raz.** Magazyn go rzuca, a loguje ten, kto podejmuje decyzję.\n5. **Karta ukryta.** W logu są tylko cztery ostatnie cyfry, a rekord `Order` ma własne `toString()`, żeby nikt nie wypisał jej przypadkiem.\n6. **Podsumowanie na końcu** zamiast wpisu dla każdej drobnostki.\n\nNa końcu program sam przeszukuje swoje logi. To samo robi `grep` na serwerze.', k: `import ch.qos.logback.classic.LoggerContext;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

record Order(long id, String card, int pieces) {
    String safeCard() { return "****" + card.substring(card.length() - 4); }
    public String toString() { return "Order[id=" + id + ", card=" + safeCard() + "]"; }
}

class Warehouse {
    private static final Logger log = LoggerFactory.getLogger(Warehouse.class);
    private int stock = 5;

    void take(long orderId, int pieces) {
        log.debug("zam. {}: stan {}, potrzeba {}", orderId, stock, pieces);
        if (pieces > stock) throw new IllegalStateException("zostalo " + stock + " szt.");   // rzuca, nie loguje
        stock -= pieces;
    }
}

class OrderService {
    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private final Warehouse warehouse = new Warehouse();

    boolean place(Order order) {
        log.info("zam. {}: przyjete, karta {}", order.id(), order.safeCard());
        if (!order.card().startsWith("4")) {
            log.warn("zam. {}: karta odrzucona", order.id());
            return false;
        }
        try {
            warehouse.take(order.id(), order.pieces());
            log.info("zam. {}: wyslane", order.id());
            return true;
        } catch (IllegalStateException e) {
            log.error("zam. {}: oplacone, ale brak towaru", order.id(), e);                  // wyjatek na koncu
            return false;
        }
    }
}

ListAppender<ILoggingEvent> memory = new ListAppender<>();      // zbiera wpisy w liscie, przydatne tez w testach
memory.start();
var root = ((LoggerContext) LoggerFactory.getILoggerFactory()).getLogger("ROOT");
root.detachAndStopAllAppenders();
root.addAppender(memory);

OrderService service = new OrderService();
List<Order> orders = List.of(new Order(1, "4111222233331111", 2), new Order(2, "9111222233332222", 1), new Order(3, "4111222233333333", 9));
long done = orders.stream().filter(service::place).count();
LoggerFactory.getLogger("Podsumowanie").info("zrealizowano {} z {}", done, orders.size());

for (ILoggingEvent event : memory.list) {
    String cause = event.getThrowableProxy() == null ? "" : " | " + event.getThrowableProxy().getMessage();
    System.out.printf("%-5s %-12s %s%s%n", event.getLevel(), event.getLoggerName(), event.getFormattedMessage(), cause);
}
System.out.println();
System.out.println("szukam 'zam. 3': " + memory.list.stream().filter(e -> e.getFormattedMessage().contains("zam. 3")).count() + " wpisy");
System.out.println("pelny numer karty w logach: " + memory.list.stream().anyMatch(e -> e.getFormattedMessage().contains("41112222")));
System.out.println(orders.get(2));
// Wynik:
// INFO  OrderService zam. 1: przyjete, karta ****1111
// DEBUG Warehouse    zam. 1: stan 5, potrzeba 2
// INFO  OrderService zam. 1: wyslane
// INFO  OrderService zam. 2: przyjete, karta ****2222
// WARN  OrderService zam. 2: karta odrzucona
// INFO  OrderService zam. 3: przyjete, karta ****3333
// DEBUG Warehouse    zam. 3: stan 3, potrzeba 9
// ERROR OrderService zam. 3: oplacone, ale brak towaru | zostalo 3 szt.
// INFO  Podsumowanie zrealizowano 1 z 3
//
// szukam 'zam. 3': 3 wpisy
// pelny numer karty w logach: false
// Order[id=3, card=****3333]` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W logu jest gołe `{}`.** Zabrakło argumentu albo ostatnim argumentem był wyjątek.\n- **Nie widać `debug`.** Próg jest wyżej. W Spring Boocie to domyślnie INFO.\n- **Nie widać niczego i jest „No SLF4J providers”.** Brakuje Logbacka.\n- **„multiple SLF4J providers”.** Dwie implementacje. Znajdź winnego przez `mvn dependency:tree`.\n- **Jest „Błąd: null” i nic więcej.** Ktoś zapisał samo `getMessage()`. Podaj cały wyjątek.\n- **Jedna awaria, trzy wpisy.** Wyjątek jest logowany i rzucany na każdej warstwie.\n- **Wpis wskazuje na klasę, która tego nie robi.** Skopiowany logger.\n- **`Report@4e50df2e`.** Brakuje `toString()`.\n- **Łańcuch `log.atInfo()…` nic nie pisze.** Na końcu nie ma `.log("…")`.\n- **Kompilator nie zna `log.debug`.** Zaimportowałeś `java.util.logging.Logger`.\n- **Program zwolnił po włączeniu DEBUG.** Wpis jest w gorącej pętli.' },
];
