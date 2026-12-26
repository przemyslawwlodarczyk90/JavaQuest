// 06/01 Wstep do sieci
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.net.*;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const ISA = 'net.InetSocketAddress', IA = 'net.InetAddress', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', LHM = 'util.LinkedHashMap', SET = 'util.Set', URI = 'net.URI', SS = 'net.ServerSocket', SO = 'net.Socket', IOE = 'io.IOException';
const PARTS = `// cztery liczby adresu albo wyjątek, gdy zapis jest zły
static int[] parts(String ip) {
    String[] texts = ip.split("\\\\.", -1); // -1: nie gub pustych na końcu
    if (texts.length != 4) throw new IllegalArgumentException("zły adres: " + ip);
    int[] result = new int[4];
    for (int i = 0; i < 4; i++) {
        if (!texts[i].matches("\\\\d{1,3}")) throw new IllegalArgumentException("zły adres: " + ip);
        result[i] = Integer.parseInt(texts[i]);
        if (result[i] > 255) throw new IllegalArgumentException("zły adres: " + ip);
    }
    return result;
}

`;
const PRIV = `static boolean isPrivate(String ip) {
    int[] p = parts(ip);
    return p[0] == 10
            || p[0] == 172 && p[1] >= 16 && p[1] <= 31
            || p[0] == 192 && p[1] == 168;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ten rozdział', nowyNaglowek: 'O czym jest ta lekcja', tekst: 'Wpisujesz adres sklepu i po chwili widzisz stronę. Skąd komputer wie, gdzie jest sklep, i z którym programem ma tam rozmawiać? Poznasz adres IP, port, DNS, TCP i UDP. Bez nich dalszy kod sieciowy byłby zgadywaniem.' },
    { naglowek: 'Czym jest model klient-serwer', nowyNaglowek: 'Klient i serwer', tekst: '**Serwer** to program, który czeka. **Klient** to program, który zaczyna rozmowę: pyta i dostaje odpowiedź. To role, a nie rodzaje komputerów. Twój laptop może być jednym i drugim naraz.' },
    { naglowek: 'Serwer jako zawsze otwarta restauracja', nowyNaglowek: 'Blok i mieszkania', tekst: 'Adres IP to adres bloku, a **port** to numer mieszkania. List z samym adresem bloku nie trafi do nikogo. W jednym bloku mieszka wielu: pod 443 strona www, pod 5432 baza danych. DNS to spis: znasz nazwisko, dostajesz adres.' },
    { naglowek: 'TCP vs UDP — dwa główne protokoły transportowe', nowyNaglowek: 'TCP czy UDP?', tekst: 'To dwa sposoby przesyłania danych. TCP pilnuje wszystkiego, UDP tylko wysyła:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'TCP jak list polecony, UDP jak pocztówka',
      alt: 'Połączenie: TCP nawiązuje, UDP nie. Zgubione dane: TCP wysyła ponownie, UDP nie. Kolejność: TCP zachowuje, UDP nie.',
      rows: [{ name: 'przed wysłaniem', desc: 'TCP: trzy wiadomości na powitanie, UDP: nic', tag: 'uzgodnienie', tone: 'net' }, { name: 'coś zginęło', desc: 'TCP wysyła jeszcze raz, UDP nawet o tym nie wie', tag: 'ponowienie', tone: 'no' }, { name: 'kolejność', desc: 'TCP zachowuje, w UDP może się pomieszać', tag: 'układanie', tone: 'vio' }, { name: 'gdzie?', desc: 'TCP: strony, poczta, pliki. UDP: gry, rozmowy, DNS', tag: 'zastosowanie', tone: 'ok' }], note: 'Liczy się każdy bajt: TCP. Liczy się „teraz”: UDP.' }] } },
    { naglowek: 'InetSocketAddress — adres i port jako obiekt', nowyNaglowek: 'Praktyka: adres i port w Javie', tekst: 'Ten obiekt tylko przechowuje parę. Z nikim się nie łączy:', kod: `InetSocketAddress shop = InetSocketAddress.createUnresolved("sklep.pl", 443);
shop.getHostString();  // sklep.pl
shop.getPort();        // 443
shop.isUnresolved();   // true: nie pytano jeszcze DNS

new InetSocketAddress("sklep.pl", 443); // ten od razu pyta DNS` },
    { naglowek: 'Rozpoznawanie typowych zakresów adresów i portów', nowyNaglowek: 'Praktyka: jaki to adres?', tekst: 'Java sama rozpozna adres lokalny i prywatny:', kod: `InetAddress address = InetAddress.getByName("192.168.1.10");
address.isLoopbackAddress();  // false: to nie 127.x.x.x
address.isSiteLocalAddress(); // true: sieć domowa lub firmowa

// 127.0.0.1      ten sam komputer
// 192.168.1.10   sieć domowa
// 8.8.8.8        internet` },
    { naglowek: 'Co dzieje się, gdy wpisujesz adres w przeglądarce', nowyNaglowek: 'Od adresu do strony', tekst: 'Wpisujesz `https://sklep.pl/buty`. Cztery kroki, zwykle w ułamku sekundy:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Co się dzieje po naciśnięciu Enter?',
      alt: 'DNS zamienia nazwę na adres, TCP łączy z portem 443, TLS uzgadnia szyfrowanie, HTTP wysyła żądanie i odbiera stronę.',
      steps: [{ code: 'DNS', lines: ['sklep.pl', 'to jaki IP?'], tone: 'net' }, { code: 'TCP', lines: ['połączenie', 'z portem 443'], tone: 'vio' }, { code: 'TLS', lines: ['szyfrowanie', 'i certyfikat'], tone: 'host' }, { code: 'HTTP', lines: ['daj /buty,', 'oto strona'], tone: 'ok' }],
      note: 'Każdy krok może zawieść osobno i daje inny błąd.' }] } },
    { naglowek: 'Adresy IP i porty', nowyNaglowek: 'Adres IP, port i nazwa', tekst: '- **IPv4**: cztery liczby od 0 do 255, np. `192.168.0.1`.\n- **IPv6**: dłuższy, bo tamtych zabrakło, np. `2001:db8::1`.\n- `127.0.0.1`, czyli `localhost`: ten sam komputer.\n- `10.x`, `172.16–31.x`, `192.168.x`: sieci prywatne.\n- **Port**: od 0 do 65535. Znane: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Aplikacja pyta serwis pogody lub płatności.\n- Program łączy się z bazą: `localhost:5432`.\n- Błąd „Connection refused” podczas uruchamiania projektu.\n- Dwa projekty chcą tego samego portu 8080.' },
    { naglowek: 'Pułapka: mylenie adresu IP z portem jako „tego samego identyfikatora”', nowyNaglowek: 'Pułapki', tekst: '- `localhost` w kontenerze lub na serwerze to **tamten** komputer, a nie Twój.\n- Adresu `192.168.x.x` nie otworzy nikt spoza Twojej sieci.\n- „Unknown host” to kłopot z nazwą, a „connection refused” z portem.\n- Port zajęty: działa już inny program albo stara wersja Twojego.\n- UDP nie zgłosi, że wiadomość zginęła.' },
    { naglowek: 'Założenie, że sam adres IP wystarczy do połączenia', nowyNaglowek: 'Źle: adres rozbierany ręcznie', tekst: 'Działa dla jednego przykładu, a dla reszty nie:', kod: `String url = "https://sklep.pl/buty?rozmiar=42";
String[] parts = url.split(":");
String host = parts[1];                 // "//sklep.pl/buty?rozmiar=42"
int port = Integer.parseInt(parts[2]);  // wyjątek: portu tu nie ma` },
    { naglowek: 'Naprawa: zawsze adres + port razem', nowyNaglowek: 'Dobrze: klasa URI', tekst: 'Zna wszystkie zasady zapisu. Brak portu to `-1`, więc wstaw domyślny:', kod: `URI uri = URI.create("https://sklep.pl/buty?rozmiar=42");
String host = uri.getHost();   // sklep.pl
int port = uri.getPort();      // -1, bo nie podano
if (port == -1) {
    port = uri.getScheme().equals("https") ? 443 : 80;
}
String path = uri.getPath();   // /buty` },
    { naglowek: 'Kiedy TCP, a kiedy UDP', nowyNaglowek: 'Co wybrać?', tekst: '- **TCP**: strony, pliki, płatności, poczta, baza danych.\n- **UDP**: rozmowa głosowa, gra, krótkie pytanie do DNS.\n- W zwykłej aplikacji wybierzesz **HTTP** i nie zejdziesz niżej.\n- Najnowszy HTTP/3 działa na UDP, ale sam pilnuje zgubionych danych.' },
    { naglowek: 'Podsumowanie', tekst: 'Klient pyta, serwer czeka i odpowiada. Adres IP wskazuje komputer, a port program na nim. DNS zamienia nazwę na adres. TCP dostarcza wszystko po kolei, UDP jest szybsze, ale może coś zgubić. HTTPS to HTTP z szyfrowaniem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz adres „example.com” z portem 443 bez pytania DNS. Wypisz nazwę, port, isUnresolved() i cały obiekt.', hint: 'InetSocketAddress.createUnresolved(nazwa, port).', solution: imp(ISA) + main(`InetSocketAddress address = InetSocketAddress.createUnresolved("example.com", 443);
System.out.println(address.getHostString()); // example.com
System.out.println(address.getPort()); // 443
System.out.println(address.isUnresolved()); // true, adresu IP jeszcze nie znamy
System.out.println(address); // example.com/<unresolved>:443`, '') },
    2: { prompt: 'Utwórz InetSocketAddress dla „localhost” i portu 8080. Sprawdź, czy adres IP jest znany i czy wskazuje ten komputer. Czy program się z czymś połączył?', hint: 'getAddress().isLoopbackAddress().', solution: imp(ISA) + main(`InetSocketAddress address = new InetSocketAddress("localhost", 8080);
System.out.println("nieznany: " + address.isUnresolved()); // false
System.out.println("ten komputer: " + address.getAddress().isLoopbackAddress()); // true
System.out.println("port " + address.getPort()); // 8080
// Z niczym się nie połączył. Na porcie 8080 może nikt nie słuchać.`, '') },
    3: { prompt: 'Sprawdź, które porty przyjmie InetSocketAddress: −1, 0, 443, 65535 i 65536. Co oznacza port 0?', hint: 'Zły numer daje IllegalArgumentException.', solution: imp(ISA) + main(`for (int port : new int[]{-1, 0, 443, 65535, 65536}) {
    try {
        InetSocketAddress.createUnresolved("localhost", port);
        System.out.println(port + " dobry"); // 0, 443, 65535
    } catch (IllegalArgumentException e) {
        System.out.println(port + " zły"); // -1, 65536
    }
}
// Port ma 16 bitów, więc najwięcej 65535. Zero znaczy: „systemie, wybierz wolny”.`, '') },
    4: { prompt: 'Wypisz równą tabelę siedmiu znanych portów: 22, 25, 53, 80, 443, 3306, 5432, z nazwą usługi i opisem.', hint: 'record Service(port, nazwa, opis) i printf("%5d  %-10s %s%n", …).', solution: imp(LI) + `record Service(int port, String name, String use) { }

` + main(`List<Service> services = List.of(
        new Service(22, "SSH", "zdalna konsola"),
        new Service(25, "SMTP", "wysyłanie poczty"),
        new Service(53, "DNS", "nazwa na adres IP"),
        new Service(80, "HTTP", "strony bez szyfrowania"),
        new Service(443, "HTTPS", "strony szyfrowane"),
        new Service(3306, "MySQL", "baza danych"),
        new Service(5432, "PostgreSQL", "baza danych"));
for (Service service : services) {
    System.out.printf("%5d  %-10s %s%n", service.port(), service.name(), service.use());
}`, '') },
    5: { prompt: 'Napisz portKind(port): „znana usługa” do 1023, „zarejestrowany” do 49151, „tymczasowy” dalej, a dla złego numeru wyjątek. Sprawdź wartości na granicach.', hint: 'Granice: 1023/1024 i 49151/49152.', solution: `static String portKind(int port) {
    if (port < 0 || port > 65535) throw new IllegalArgumentException("zły port " + port);
    if (port <= 1023) return "znana usługa";
    if (port <= 49151) return "zarejestrowany";
    return "tymczasowy";
}

` + main(`for (int port : new int[]{443, 1023, 1024, 8080, 49151, 49152, 65535}) {
    System.out.println(port + " " + portKind(port));
}
try {
    portKind(70_000);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // zły port 70000
}`, '') },
    6: { prompt: 'Dla portów 22, 53, 80, 443 i 9999 wypisz usługę i to, czy używa TCP, UDP czy obu. Czemu 443 może używać też UDP?', hint: 'Mapa port → opis i getOrDefault(). HTTP/3 działa na UDP.', solution: imp(MAP) + main(`Map<Integer, String> services = Map.of(
        22, "SSH: TCP",
        53, "DNS: zwykle UDP, dla dużych odpowiedzi TCP",
        80, "HTTP: TCP",
        443, "HTTPS: TCP, a HTTP/3 przez UDP");
for (int port : new int[]{22, 53, 80, 443, 9999}) {
    System.out.println(port + " " + services.getOrDefault(port, "nie wiadomo"));
}
// Numer portu to tylko umowa. Na 9999 i na 80 może słuchać dowolny program.`, '') },
    7: { prompt: 'Zasymuluj sieć, która gubi co trzecią wysłaną paczkę. Prześlij 6 paczek jak UDP (raz) i jak TCP (do skutku). Porównaj, co doszło i ile było wysłań.', hint: 'Licznik wysłań: co trzecie zwraca false. TCP powtarza, aż będzie true.', solution: imp(LI, AL) + `static class LossyNetwork {
    int sent;

    boolean send() {
        sent++;
        return sent % 3 != 0; // co trzecia paczka ginie
    }
}

` + main(`LossyNetwork udp = new LossyNetwork();
List<Integer> udpArrived = new ArrayList<>();
for (int packet = 1; packet <= 6; packet++) {
    if (udp.send()) udpArrived.add(packet);
}
System.out.println("UDP: " + udpArrived + ", wysłań " + udp.sent); // [1, 2, 4, 5], 6

LossyNetwork tcp = new LossyNetwork();
List<Integer> tcpArrived = new ArrayList<>();
for (int packet = 1; packet <= 6; packet++) {
    while (!tcp.send()) { } // brak potwierdzenia, wyślij jeszcze raz
    tcpArrived.add(packet);
}
System.out.println("TCP: " + tcpArrived + ", wysłań " + tcp.sent); // [1, 2, 3, 4, 5, 6], 8`, '') },
    8: { prompt: 'Napisz isIPv4(tekst). Sprawdź: „192.168.0.1”, „999.1.1.1”, „1.2.3”, „1.2.3.4.”, „a.b.c.d”, „1..2.3” i pusty tekst.', hint: 'split("\\\\.", -1) nie gubi pustych części. Każda: 1–3 cyfry i najwyżej 255.', solution: `static boolean isIPv4(String text) {
    String[] parts = text.split("\\\\.", -1);
    if (parts.length != 4) return false;
    for (String part : parts) {
        if (!part.matches("\\\\d{1,3}") || Integer.parseInt(part) > 255) return false;
    }
    return true;
}

` + main(`for (String text : new String[]{"192.168.0.1", "999.1.1.1", "1.2.3", "1.2.3.4.", "a.b.c.d", "1..2.3", ""}) {
    System.out.println("„" + text + "” " + isIPv4(text)); // tylko pierwszy true
}`, '') },
    9: { prompt: 'Napisz isPrivate(ip) dla trzech zakresów prywatnych. Sprawdź też adresy tuż za granicą: 172.15.0.1 i 172.32.0.1. Porównaj z isSiteLocalAddress().', hint: 'Dla 172 druga liczba od 16 do 31. Porównuj liczby, a nie początki napisu.', solution: imp(IA, 'net.UnknownHostException') + PARTS + PRIV + main(`for (String ip : new String[]{"10.0.0.5", "172.15.0.1", "172.16.0.1", "172.31.9.9", "172.32.0.1", "192.168.1.1", "8.8.8.8"}) {
    boolean fromJava = InetAddress.getByName(ip).isSiteLocalAddress(); // zapis liczbowy, więc bez pytania DNS
    System.out.println(ip + " " + isPrivate(ip) + (isPrivate(ip) == fromJava ? "" : " RÓŻNICA"));
}
// true: 10.0.0.5, 172.16.0.1, 172.31.9.9, 192.168.1.1`, 'UnknownHostException') },
    10: { prompt: 'Utwórz dwa razy ten sam adres i port oraz trzeci z innym portem. Porównaj przez == i equals(). Policz różne w zbiorze.', hint: 'equals() patrzy na nazwę i port, więc obiekt nadaje się do Set i kluczy mapy.', solution: imp(ISA, LI, 'util.HashSet') + main(`InetSocketAddress first = InetSocketAddress.createUnresolved("sklep.test", 80);
InetSocketAddress second = InetSocketAddress.createUnresolved("SKLEP.test", 80);
InetSocketAddress other = InetSocketAddress.createUnresolved("sklep.test", 443);
System.out.println(first == second); // false
System.out.println(first.equals(second)); // true, wielkość liter w nazwie nie ma znaczenia
System.out.println(first.equals(other)); // false, inny port to inny program
System.out.println(new HashSet<>(List.of(first, second, other)).size()); // 2`, '') },
    11: { prompt: 'Napisz parse(tekst, domyślny port) dla „example.com:8080” i „example.com”. Dla „example.com:abc” i „:80” zgłoś zrozumiały błąd.', hint: 'lastIndexOf(\':\'). NumberFormatException zamień na własny komunikat.', solution: imp(ISA) + `static InetSocketAddress parse(String text, int defaultPort) {
    int colon = text.lastIndexOf(':');
    String host = colon == -1 ? text : text.substring(0, colon);
    if (host.isBlank()) throw new IllegalArgumentException("brak nazwy: " + text);
    if (colon == -1) return InetSocketAddress.createUnresolved(host, defaultPort);
    try {
        return InetSocketAddress.createUnresolved(host, Integer.parseInt(text.substring(colon + 1)));
    } catch (IllegalArgumentException e) { // zły zapis liczby albo liczba spoza zakresu
        throw new IllegalArgumentException("zły port: " + text);
    }
}

` + main(`for (String text : new String[]{"example.com:8080", "example.com", "example.com:abc", "example.com:99999", ":80"}) {
    try {
        InetSocketAddress address = parse(text, 80);
        System.out.println(address.getHostString() + " | " + address.getPort());
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
// example.com | 8080, example.com | 80, zły port: …, zły port: …, brak nazwy: :80`, '') },
    12: { prompt: 'Masz trzy usługi z nazwą, adresem i portem. Znajdź te, które słuchają na tym samym komputerze, i wypisz ich porty obok nazwy komputera.', hint: 'groupingBy() po nazwie komputera, a w środku lista portów.', solution: imp(ISA, LI, 'util.TreeMap', 'util.stream.Collectors') + `record Service(String name, InetSocketAddress address) { }

` + main(`List<Service> services = List.of(
        new Service("strona", InetSocketAddress.createUnresolved("a.example.com", 443)),
        new Service("konsola", InetSocketAddress.createUnresolved("a.example.com", 22)),
        new Service("baza", InetSocketAddress.createUnresolved("b.example.com", 5432)));
var portsByHost = services.stream().collect(Collectors.groupingBy(
        service -> service.address().getHostString(), () -> new TreeMap<>(),
        Collectors.mapping(service -> service.address().getPort(), Collectors.toList())));
System.out.println(portsByHost); // {a.example.com=[443, 22], b.example.com=[5432]}
// Jeden komputer, dwa porty: dwa różne programy.`, '') },
    13: { prompt: 'Napisz defaultPort(początek adresu) dla http, https, ftp i ssh, bez względu na wielkość liter. Nieznany ma dać wyjątek z nazwą.', hint: 'switch na toLowerCase(Locale.ROOT).', solution: imp('util.Locale') + `static int defaultPort(String scheme) {
    return switch (scheme.toLowerCase(Locale.ROOT)) {
        case "http" -> 80;
        case "https" -> 443;
        case "ftp" -> 21;
        case "ssh" -> 22;
        default -> throw new IllegalArgumentException("nie znam: " + scheme);
    };
}

` + main(`System.out.println(defaultPort("HTTPS") + " " + defaultPort("http") + " "
        + defaultPort("ftp") + " " + defaultPort("ssh")); // 443 80 21 22
try {
    defaultPort("htps"); // literówka nie może po cichu dać portu 80
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // nie znam: htps
}`, '') },
    14: { prompt: 'Opisz pięć zadań dwoma cechami: czy potrzebny jest każdy bajt i czy spóźnione dane są bezużyteczne. Dobierz TCP lub UDP i uzasadnij.', hint: 'Najpierw sprawdź, czy potrzebny jest każdy bajt.', solution: imp(LI) + `record Need(String name, boolean everyByte, boolean lateIsUseless) {
    String protocol() {
        if (everyByte) return "TCP, bo nic nie może zginąć";
        if (lateIsUseless) return "UDP, bo nie ma sensu czekać na stare dane";
        return "TCP, bo jest prostsze w użyciu";
    }
}

` + main(`List<Need> needs = List.of(
        new Need("przelew", true, false),
        new Need("pobranie pliku", true, false),
        new Need("rozmowa głosowa", false, true),
        new Need("pozycja gracza", false, true),
        new Need("dzienne statystyki", false, false));
for (Need need : needs) System.out.println(need.name() + ": " + need.protocol());`, '') },
    15: { prompt: 'Policz porty {22, 80, 443, 1024, 8080, 49152, 65000} w trzech rodzajach: do 1023, do 49151 i wyżej.', hint: 'groupingBy() i counting(). TreeMap ułoży nazwy.', solution: imp('util.Arrays', 'util.TreeMap', 'util.stream.Collectors') + `static String portKind(int port) {
    if (port <= 1023) return "znane";
    if (port <= 49151) return "zarejestrowane";
    return "tymczasowe";
}

` + main(`int[] ports = {22, 80, 443, 1024, 8080, 49152, 65000};
var counts = Arrays.stream(ports).boxed()
        .collect(Collectors.groupingBy(port -> portKind(port), () -> new TreeMap<>(), Collectors.counting()));
System.out.println(counts); // {tymczasowe=2, zarejestrowane=2, znane=3}`, '') },
    16: { prompt: 'Zrób pamięć podręczną DNS: wpis jest ważny 60 sekund. Czas podawaj jako argument. Policz prawdziwe zapytania dla chwil 0, 30, 59, 60 i 100.', hint: 'Zapisz adres i chwilę wygaśnięcia. Pytaj ponownie, gdy teraz >= wygaśnięcie.', solution: imp(MAP, 'util.HashMap') + `record Entry(String ip, long expiresAt) { }

static class DnsCache {
    private final Map<String, Entry> entries = new HashMap<>();
    int queries;

    String resolve(String host, long nowSeconds) {
        Entry entry = entries.get(host);
        if (entry == null || nowSeconds >= entry.expiresAt()) {
            entry = new Entry(askDns(host), nowSeconds + 60);
            entries.put(host, entry);
        }
        return entry.ip();
    }

    private String askDns(String host) { // udaje prawdziwe zapytanie
        queries++;
        return "192.0.2." + queries; // za każdym razem nowy adres, jak po przeprowadzce
    }
}

` + main(`DnsCache cache = new DnsCache();
for (long now : new long[]{0, 30, 59, 60, 100}) {
    System.out.println(now + " s: " + cache.resolve("sklep.test", now)); // trzy razy …1, potem dwa razy …2
}
System.out.println("zapytań " + cache.queries); // 2
// Dlatego po zmianie adresu część osób jeszcze przez chwilę trafia w stare miejsce.`, '') },
    17: { prompt: 'Posortuj pięć adresów według nazwy, a przy tej samej nazwie według portu.', hint: 'Comparator.comparing(…).thenComparingInt(…).', solution: imp(ISA, LI, AL, 'util.Comparator') + `static InetSocketAddress at(String host, int port) {
    return InetSocketAddress.createUnresolved(host, port);
}

` + main(`List<InetSocketAddress> addresses = new ArrayList<>(List.of(
        at("www", 443), at("baza", 5432), at("www", 80), at("baza", 22), at("mail", 25)));
addresses.sort(Comparator.comparing((InetSocketAddress address) -> address.getHostString())
        .thenComparingInt(address -> address.getPort()));
for (InetSocketAddress address : addresses) System.out.print(address.getHostString() + ":" + address.getPort() + " ");
System.out.println(); // baza:22 baza:5432 mail:25 www:80 www:443`, '') },
    18: { prompt: 'Rozbierz klasą URI adresy „https://sklep.pl/buty?rozmiar=42”, „http://localhost:8080/” i „https://sklep.pl”. Wypisz nazwę, port (także domyślny), ścieżkę i pytanie.', hint: 'getPort() == -1 oznacza brak portu. Pusta ścieżka to „/”.', solution: imp(URI) + main(`for (String text : new String[]{"https://sklep.pl/buty?rozmiar=42", "http://localhost:8080/", "https://sklep.pl"}) {
    URI uri = URI.create(text);
    int port = uri.getPort();
    if (port == -1) port = uri.getScheme().equals("https") ? 443 : 80;
    String path = uri.getPath().isEmpty() ? "/" : uri.getPath();
    System.out.println(uri.getHost() + " | " + port + " | " + path + " | " + uri.getQuery());
}
// sklep.pl | 443 | /buty | rozmiar=42
// localhost | 8080 | / | null
// sklep.pl | 443 | / | null`, '') },
    19: { prompt: 'Opisz adresy 127.0.0.1, 127.5.5.5, 192.168.1.1, 169.254.3.4, 8.8.8.8 i ::1: ten komputer, sieć prywatna, brak adresu z routera, internet.', hint: 'isLoopbackAddress(), isSiteLocalAddress(), isLinkLocalAddress().', solution: imp(IA, 'net.UnknownHostException') + `static String describe(String ip) throws UnknownHostException {
    InetAddress address = InetAddress.getByName(ip);
    if (address.isLoopbackAddress()) return "ten komputer";
    if (address.isLinkLocalAddress()) return "nadany sam sobie, router nie odpowiedział";
    if (address.isSiteLocalAddress()) return "sieć prywatna";
    return "internet";
}

` + main(`for (String ip : new String[]{"127.0.0.1", "127.5.5.5", "192.168.1.1", "169.254.3.4", "8.8.8.8", "::1"}) {
    System.out.println(ip + ": " + describe(ip));
}
// Cały zakres 127.x.x.x to ten komputer. ::1 to jego odpowiednik w IPv6.`, 'UnknownHostException') },
    20: { prompt: 'Droga do serwera i z powrotem trwa 40 ms. Oblicz czas pierwszej strony: DNS (20 ms), TCP, TLS 1.3 i HTTP po jednej podróży. Ile trwa druga strona na tym samym połączeniu?', hint: 'Druga strona potrzebuje tylko HTTP.', solution: main(`int roundTrip = 40, dns = 20;
int tcp = roundTrip;  // powitanie
int tls = roundTrip;  // szyfrowanie
int http = roundTrip; // pytanie i odpowiedź
System.out.println("pierwsza strona: " + (dns + tcp + tls + http) + " ms"); // 140
System.out.println("druga, to samo połączenie: " + http + " ms"); // 40
System.out.println("10 stron z nowymi połączeniami: " + (dns + 10 * (tcp + tls + http)) + " ms"); // 1220
System.out.println("10 stron jednym połączeniem: " + (dns + tcp + tls + 10 * http) + " ms"); // 500
// Dlatego przeglądarka i klient HTTP nie zamykają połączenia od razu.`, '') },
    21: { prompt: 'Wczytaj linie „www=example.com:80”, „# komentarz”, „ssh=example.com:22” i „dns=example.com” do mapy adresów. Pomiń komentarz, a złą linię zgłoś z numerem.', hint: 'Podziel po „=” i po ostatnim „:”.', solution: imp(ISA, MAP, LHM) + main(`String[] lines = {"www=example.com:80", "# komentarz", "ssh=example.com:22", "dns=example.com"};
Map<String, InetSocketAddress> services = new LinkedHashMap<>();
for (int i = 0; i < lines.length; i++) {
    String line = lines[i].strip();
    if (line.isEmpty() || line.startsWith("#")) continue;
    int equals = line.indexOf('='), colon = line.lastIndexOf(':');
    if (equals < 1 || colon < equals) {
        System.out.println("linia " + (i + 1) + ": brak portu lub nazwy"); // linia 4
        continue;
    }
    String host = line.substring(equals + 1, colon);
    int port = Integer.parseInt(line.substring(colon + 1));
    services.put(line.substring(0, equals), InetSocketAddress.createUnresolved(host, port));
}
services.forEach((name, address) -> System.out.println(name + " " + address.getPort())); // www 80, ssh 22`, '') },
    22: { prompt: 'W konfiguracji pięciu programów znajdź te, które chcą tego samego portu na tym samym komputerze.', hint: 'Mapa adres → pierwszy program. putIfAbsent() zwróci poprzedniego.', solution: imp(ISA, MAP, 'util.HashMap') + `record App(String name, String host, int port) { }

` + main(`App[] apps = {new App("sklep", "localhost", 8080), new App("baza", "localhost", 5432),
        new App("blog", "localhost", 8080), new App("sklep2", "serwer", 8080), new App("panel", "localhost", 5432)};
Map<InetSocketAddress, String> taken = new HashMap<>();
for (App app : apps) {
    String previous = taken.putIfAbsent(InetSocketAddress.createUnresolved(app.host(), app.port()), app.name());
    if (previous != null) System.out.println(app.name() + " i " + previous + ": ten sam port " + app.port());
}
// blog i sklep: 8080, panel i baza: 5432. „sklep2” działa na innym komputerze.`, '') },
    23: { prompt: 'Zajmij wolny port na swoim komputerze i spróbuj zająć go drugi raz. Jaki błąd dostaniesz? Zwolnij go i spróbuj jeszcze raz.', hint: 'new ServerSocket(0, 1, InetAddress.getLoopbackAddress()): system wybierze wolny port.', solution: imp(SS, IA, 'net.BindException', IOE) + main(`InetAddress local = InetAddress.getLoopbackAddress();
int port;
try (ServerSocket first = new ServerSocket(0, 1, local)) {
    port = first.getLocalPort();
    System.out.println("port zajęty: " + (port > 0)); // true
    try (ServerSocket second = new ServerSocket(port, 1, local)) {
        System.out.println("to się nie wypisze");
    } catch (BindException e) {
        System.out.println("drugi program nie może: BindException");
    }
}
try (ServerSocket third = new ServerSocket(port, 1, local)) {
    System.out.println("po zwolnieniu można: " + (third.getLocalPort() == port)); // true
}`, 'IOException') },
    24: { prompt: 'Napisz build(nazwa, początek adresu, port): port 0 oznacza domyślny. Zwróć cały adres, ale bez domyślnego portu w tekście.', hint: 'https://example.com:443 zapisuje się jako https://example.com.', solution: `static int defaultPort(String scheme) {
    return switch (scheme) {
        case "http" -> 80;
        case "https" -> 443;
        default -> throw new IllegalArgumentException("nie znam: " + scheme);
    };
}

static String build(String host, String scheme, int port) {
    int standard = defaultPort(scheme);
    int real = port == 0 ? standard : port;
    return scheme + "://" + host + (real == standard ? "" : ":" + real);
}

` + main(`System.out.println(build("example.com", "https", 0)); // https://example.com
System.out.println(build("example.com", "https", 443)); // https://example.com
System.out.println(build("example.com", "http", 8080)); // http://example.com:8080
System.out.println(build("example.com", "http", 443)); // http://example.com:443, dziwne, ale możliwe`, '') },
    25: { prompt: 'Przeprowadź pierwszą rozmowę TCP na swoim komputerze: serwer czeka, klient wysyła „Ala”, serwer odpowiada „cześć, Ala”.', hint: 'Serwer w osobnym wątku. BufferedReader do czytania linii, PrintWriter(…, true) do pisania.', solution: imp(SS, SO, IA, 'io.BufferedReader', 'io.InputStreamReader', 'io.PrintWriter', IOE, 'nio.charset.StandardCharsets') + `static BufferedReader reader(Socket socket) throws IOException {
    return new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
}

static PrintWriter writer(Socket socket) throws IOException {
    return new PrintWriter(socket.getOutputStream(), true, StandardCharsets.UTF_8); // true: wyślij po każdej linii
}

static void serveOne(ServerSocket server) {
    try (Socket client = server.accept()) { // czeka na klienta
        String name = reader(client).readLine();
        writer(client).println("cześć, " + name);
    } catch (IOException e) {
        System.out.println("serwer: " + e.getMessage());
    }
}

` + main(`InetAddress local = InetAddress.getLoopbackAddress();
try (ServerSocket server = new ServerSocket(0, 1, local)) {
    Thread thread = new Thread(() -> serveOne(server));
    thread.start();
    try (Socket socket = new Socket(local, server.getLocalPort())) { // klient zaczyna rozmowę
        writer(socket).println("Ala");
        System.out.println("odpowiedź: " + reader(socket).readLine()); // cześć, Ala
    }
    thread.join();
}`) },
    26: { prompt: 'Sprawdź, które adresy należą do sieci 192.168.0.0/16, a które do 192.168.1.0/24. Porównuj bity, a nie napisy. Czemu startsWith("192.168.1") myli się dla 192.168.10.5?', hint: 'Złóż adres w jedną liczbę long i przesuń w prawo o 32 − długość.', solution: PARTS + `static long toNumber(String ip) {
    long number = 0;
    for (int part : parts(ip)) number = number * 256 + part;
    return number;
}

static boolean inNetwork(String ip, String network, int bits) {
    return toNumber(ip) >> (32 - bits) == toNumber(network) >> (32 - bits); // te same pierwsze bity
}

` + main(`for (String ip : new String[]{"192.168.1.7", "192.168.10.5", "192.169.1.1"}) {
    System.out.println(ip + ": /16 " + inNetwork(ip, "192.168.0.0", 16)
            + ", /24 " + inNetwork(ip, "192.168.1.0", 24)
            + ", napis " + ip.startsWith("192.168.1"));
}
// 192.168.10.5: /16 true, /24 false, a napis mówi true, bo „192.168.1” to też początek „192.168.10”`, '') },
    27: { prompt: 'Komputer wybiera drogę według najdłuższej pasującej sieci. Zrób tablicę: 0.0.0.0/0 → internet, 10.0.0.0/8 → firma, 10.1.2.0/24 → drukarki. Sprawdź cztery adresy.', hint: 'Z pasujących wybierz tę o największej liczbie bitów. /0 pasuje do wszystkiego.', solution: imp(LI, 'util.Comparator') + PARTS + `record Route(String network, int bits, String via) {
    boolean matches(String ip) {
        return toNumber(ip) >> (32 - bits) == toNumber(network) >> (32 - bits);
    }
}

static long toNumber(String ip) {
    long number = 0;
    for (int part : parts(ip)) number = number * 256 + part;
    return number;
}

static String findRoute(List<Route> routes, String ip) {
    return routes.stream().filter(route -> route.matches(ip))
            .max(Comparator.comparingInt(route -> route.bits()))
            .map(route -> route.via()).orElse("brak drogi");
}

` + main(`List<Route> routes = List.of(new Route("0.0.0.0", 0, "internet"),
        new Route("10.0.0.0", 8, "firma"), new Route("10.1.2.0", 24, "drukarki"));
for (String ip : new String[]{"8.8.8.8", "10.9.9.9", "10.1.2.30", "10.1.3.30"}) {
    System.out.println(ip + " przez: " + findRoute(routes, ip)); // internet, firma, drukarki, firma
}`, '') },
    28: { prompt: 'Połącz się z portem swojego komputera, na którym nikt nie słucha. Jaki wyjątek dostaniesz? Porównaj z portem, na którym działa serwer.', hint: 'Zajmij port 0, zapamiętaj numer i zamknij. Potem connect() z limitem 3 s.', solution: imp(SS, SO, IA, ISA, 'net.ConnectException', IOE) + `static String tryConnect(int port) {
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 3000);
        return "połączono";
    } catch (ConnectException e) {
        return "odmowa: nikt tu nie słucha";
    } catch (IOException e) {
        return "inny kłopot: " + e.getClass().getSimpleName();
    }
}

` + main(`int port;
try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    port = server.getLocalPort();
    System.out.println("serwer działa: " + tryConnect(port)); // połączono
}
System.out.println("serwer zamknięty: " + tryConnect(port)); // odmowa: nikt tu nie słucha
// „Connection refused” to dobra wiadomość: komputer istnieje, tylko programu brak.`, 'IOException') },
    29: { prompt: 'Wyślij przez UDP wiadomość „ping” na swoim komputerze i odbierz ją. Potem wyślij drugą na port, na którym nikt nie słucha. Czy dostaniesz błąd?', hint: 'DatagramSocket i DatagramPacket. Odbiorca na porcie 0, z limitem setSoTimeout().', solution: imp('net.DatagramSocket', 'net.DatagramPacket', IA, 'nio.charset.StandardCharsets') + main(`InetAddress local = InetAddress.getLoopbackAddress();
byte[] data = "ping".getBytes(StandardCharsets.UTF_8);
int port;
try (DatagramSocket receiver = new DatagramSocket(0, local); DatagramSocket sender = new DatagramSocket()) {
    port = receiver.getLocalPort();
    receiver.setSoTimeout(1000);
    sender.send(new DatagramPacket(data, data.length, local, port)); // bez łączenia się
    DatagramPacket packet = new DatagramPacket(new byte[100], 100);
    receiver.receive(packet);
    System.out.println("odebrano: " + new String(packet.getData(), 0, packet.getLength(), StandardCharsets.UTF_8)); // ping
}
try (DatagramSocket sender = new DatagramSocket()) {
    sender.send(new DatagramPacket(data, data.length, local, port)); // odbiorcy już nie ma
    System.out.println("wysłano donikąd i bez błędu");
}`) },
    30: { prompt: 'Napisz raport dla adresów „https://sklep.pl/buty”, „http://192.168.0.10:8080/”, „http://localhost/” i „ftp://x.pl”: nazwa, port, czy trzeba DNS, czy szyfrowane i skąd dostępne.', hint: 'URI do rozbioru. Nazwę od adresu odróżnij wyrażeniem [0-9.]+. Obsłuż nieznany początek.', solution: imp(URI) + PARTS + PRIV + `record Report(String host, int port, boolean needsDns, boolean encrypted, String reach) { }

static Report describe(String text) {
    URI uri = URI.create(text);
    int standard = switch (uri.getScheme()) {
        case "http" -> 80;
        case "https" -> 443;
        default -> throw new IllegalArgumentException("tylko http i https: " + text);
    };
    String host = uri.getHost();
    boolean isIp = host.matches("[0-9.]+");
    boolean here = host.equals("localhost") || isIp && parts(host)[0] == 127;
    String reach = here ? "tylko ten komputer" : isIp && isPrivate(host) ? "tylko ta sieć" : "internet";
    return new Report(host, uri.getPort() == -1 ? standard : uri.getPort(),
            !isIp && !here, uri.getScheme().equals("https"), reach);
}

` + main(`for (String text : new String[]{"https://sklep.pl/buty", "http://192.168.0.10:8080/", "http://localhost/", "ftp://x.pl"}) {
    try {
        Report report = describe(text);
        System.out.println(report.host() + ":" + report.port() + ", DNS " + report.needsDns()
                + ", szyfrowane " + report.encrypted() + ", " + report.reach());
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
// sklep.pl:443, DNS true, szyfrowane true, internet
// 192.168.0.10:8080, DNS false, szyfrowane false, tylko ta sieć
// localhost:80, DNS false, szyfrowane false, tylko ten komputer
// tylko http i https: ftp://x.pl`, '') },
  },
  quiz: {
    1: Q('D', 'Co robi serwer?', ['Zaczyna rozmowę i zadaje pytania', 'Zamienia nazwy stron na adresy IP', 'Rysuje strony w oknie przeglądarki', 'Czeka na klientów i im odpowiada'], 'Serwer to rola programu, a nie rodzaj komputera. Zwykły laptop też może nim być.'),
    2: Q('B', 'Jak działa TCP?', ['Wysyła dane i nie sprawdza, czy doszły', 'Dostarcza dane w całości i po kolei', 'Zamienia nazwę na adres IP', 'Szyfruje dane, żeby nikt ich nie podejrzał'], 'Zgubione kawałki wysyła jeszcze raz. Samo TCP niczego nie szyfruje, robi to TLS.'),
    3: Q('C', 'Czym wyróżnia się UDP?', ['Zawsze dostarcza dane w dobrej kolejności', 'Wymaga hasła do każdej wiadomości', 'Wysyła bez połączenia i bez gwarancji', 'Działa tylko w sieci domowej, bez internetu'], 'Zgubionej wiadomości nikt nie powtórzy. Za to nie traci czasu na powitanie i potwierdzenia.'),
    4: Q('D', 'Który adres oznacza „ten sam komputer”?', ['192.168.1.1', '8.8.8.8', '255.255.255.255', '127.0.0.1'], 'Jego nazwa to localhost. Dane nie wychodzą wtedy w ogóle do sieci.'),
    5: Q('C', 'Co wskazuje port?', ['Komputer w sieci', 'Kabel, którym idą dane', 'Program na danym komputerze', 'Kraj, w którym stoi serwer'], 'Adres IP prowadzi do komputera, a port do konkretnego programu, np. bazy lub strony www.'),
    6: Q('C', 'Na jakim porcie domyślnie działa HTTP?', ['22', '443', '80', '53'], 'Dlatego http://sklep.pl i http://sklep.pl:80 to ten sam adres.'),
    7: Q('D', 'Na jakim porcie domyślnie działa HTTPS?', ['80', '8080', '25', '443'], '8080 to popularny port podczas pisania programu, ale nie domyślny dla żadnej przeglądarki.'),
    8: Q('D', 'Do czego służy DNS?', ['Szyfruje połączenie', 'Przyspiesza pobieranie dużych plików', 'Blokuje wirusy na stronach', 'Zamienia nazwę na adres IP'], 'Ludzie pamiętają sklep.pl, a komputery łączą się z adresem liczbowym.'),
    9: Q('D', 'Co daje HTTPS w porównaniu z HTTP?', ['Tylko szybsze strony', 'Dłuższy adres i więcej reklam', 'Gwarancję, że sklep jest uczciwy', 'Szyfrowanie i sprawdzenie, z kim rozmawiasz'], 'Kłódka mówi, że to naprawdę ta domena. Nie mówi, że jej właściciel jest uczciwy.'),
    10: Q('B', 'Które porty są zarezerwowane dla znanych usług?', ['1–99', '0–1023', '1024–49151', '49152–65535'], 'W Linuksie zwykły program zwykle nie może ich zająć. Dlatego podczas nauki używa się 8080.'),
    11: Q('A', 'Aplikacja pyta serwis pogody o temperaturę. Kto jest klientem?', ['Aplikacja', 'Serwis pogody', 'DNS', 'Oba programy jednocześnie, bo oba wysyłają dane'], 'Klient to ten, kto zaczyna rozmowę. Odpowiada serwer.'),
    12: Q('A', 'Czy jeden program może być i klientem, i serwerem?', ['Tak, np. sklep pytający bazę danych', 'Nie, trzeba dwóch komputerów', 'Nie, Java na to nie pozwala', 'Tak, ale tylko przy użyciu UDP'], 'Dla przeglądarki sklep jest serwerem, a dla bazy klientem.'),
    13: Q('A', 'Co wypisze:', ['sklep.pl 443', 'sklep.pl -1', 'https 443', 'null 443'], 'Obiekt przechowuje dokładnie tę nazwę i ten port, które podałeś.', M('', 'InetSocketAddress shop = InetSocketAddress.createUnresolved("sklep.pl", 443);\nSystem.out.println(shop.getHostString() + " " + shop.getPort());')),
    14: Q('C', 'Czy utworzenie InetSocketAddress łączy program z serwerem?', ['Tak, od razu', 'Tak, jeśli port jest otwarty', 'Nie, to tylko adres i port w pamięci', 'Nie, ale wysyła do serwera krótkie powitanie'], 'Konstruktor może zapytać DNS o adres. Połączenie robi dopiero Socket.'),
    15: Q('B', 'Który zapis jest poprawnym adresem IPv4?', ['192.168.1', '10.0.0.255', '256.1.1.1', '192.168.1.1.1'], 'Cztery liczby, każda od 0 do 255. 256 nie mieści się w ośmiu bitach.'),
    16: Q('D', 'Kolega podał adres 192.168.0.15, a Ty jesteś w domu w innym mieście. Otworzysz jego stronę?', ['Tak, wystarczy przeglądarka', 'Tak, jeśli dopiszesz port 443', 'Tak, ale tylko przez HTTPS', 'Nie, to adres w jego sieci prywatnej'], 'Taki sam adres może mieć urządzenie w Twojej sieci. W internecie te adresy nie działają.'),
    17: Q('D', 'Na jednym komputerze działa strona i baza. Po czym system wie, do kogo są dane?', ['Po rozmiarze danych', 'Po nazwie komputera', 'Po godzinie wysłania', 'Po numerze portu'], 'Strona słucha np. na 443, a PostgreSQL na 5432.'),
    18: Q('D', 'Uruchamiasz projekt: „Port 8080 was already in use”. Co się stało?', ['Internet nie działa', 'Port 8080 jest zabroniony', 'Program ma za mało pamięci', 'Inny program już zajął ten port'], 'Często to stara wersja Twojej aplikacji. Zamknij ją albo zmień port.'),
    19: Q('C', '„UnknownHostException: sklpe.pl”. Co sprawdzasz najpierw?', ['Numer portu', 'Certyfikat strony', 'Pisownię nazwy i DNS', 'Czy serwer ma dość pamięci'], 'Nazwy nie udało się zamienić na adres. Do żadnego serwera program jeszcze nie dotarł.'),
    20: Q('D', '„Connection refused”. Co już wiadomo?', ['Nazwa nie istnieje', 'Hasło jest złe', 'Serwer jest przeciążony i odpowie za chwilę', 'Komputer odpowiada, ale nikt nie słucha na porcie'], 'Sprawdź, czy program działa i czy port jest właściwy.'),
    21: Q('A', 'Łączenie trwa długo i kończy się „connect timed out”. Co jest prawdopodobne?', ['Zapora lub zły adres, nikt nie odpowiada', 'Port jest wolny i gotowy', 'Nazwa ma literówkę', 'Serwer odpowiedział, ale po polsku'], 'Przy odmowie odpowiedź przychodzi szybko. Tu nie przyszła żadna.'),
    22: Q('D', 'Ile wiadomości wymienia TCP na powitanie?', ['Zero', 'Jedną', 'Dziesięć', 'Trzy'], 'SYN, SYN-ACK, ACK: „słyszysz mnie?”, „tak, a ty mnie?”, „tak”. Dopiero potem idą dane.'),
    23: Q('A', 'Która strona wysyła pierwszą wiadomość powitania TCP?', ['Klient', 'Serwer', 'DNS', 'Ta, która ma niższy adres IP'], 'Serwer tylko czeka. Nie wie, kto i kiedy się odezwie.'),
    24: Q('B', 'Co wypisze:', ['80', '-1', '443', '0'], 'W adresie nie ma portu, a URI mówi o tym liczbą −1. Domyślny wstaw samodzielnie.', M('', 'System.out.println(URI.create("https://sklep.pl/buty").getPort());')),
    25: Q('C', 'Co wypisze:', ['/buty?rozmiar=42', 'sklep.pl/buty', '/buty', 'rozmiar=42'], 'Ścieżka kończy się przed znakiem zapytania. Resztę zwraca getQuery().', M('', 'System.out.println(URI.create("https://sklep.pl/buty?rozmiar=42").getPath());')),
    26: Q('A', 'W adresie http://localhost:8080/koszyk, co oznacza 8080?', ['Port', 'Numer klienta', 'Rozmiar strony', 'Wersję protokołu HTTP'], 'Podajesz go, bo różni się od domyślnego 80.'),
    27: Q('C', 'Rozmowa głosowa przez internet. Czemu UDP?', ['Bo głos musi być zaszyfrowany', 'Bo TCP nie przesyła dźwięku', 'Bo spóźniony kawałek i tak jest bezużyteczny', 'Bo UDP dba o to, żeby każde słowo dotarło w całości'], 'Lepiej usłyszeć trzask niż czekać sekundę na zgubioną sylabę.'),
    28: Q('C', 'Pobierasz plik z programem. Czemu TCP?', ['Bo plik jest duży', 'Bo UDP ma limit jednego pliku', 'Bo każdy bajt musi dotrzeć', 'Bo TCP zawsze jest szybsze od UDP'], 'Jeden brakujący bajt i program nie ruszy. TCP dopilnuje całości i kolejności.'),
    29: Q('A', 'Co wypisze:', ['true', 'false', '127', 'wyjątek'], 'Cały zakres 127.x.x.x oznacza ten sam komputer.', M('', 'System.out.println(InetAddress.getByName("127.5.5.5").isLoopbackAddress());')),
    30: Q('A', 'Czemu w internecie powstał IPv6?', ['Bo adresów IPv4 zabrakło', 'Bo IPv4 nie obsługuje obrazków', 'Bo IPv4 działa tylko w Europie', 'Bo adresy IPv4 były zbyt trudne do zapamiętania'], 'IPv4 ma około 4,3 miliarda adresów, mniej niż jest ludzi na świecie.'),
    31: Q('A', 'Jak telefon, laptop i telewizor dzielą jeden publiczny adres IP?', ['Router tłumaczy adresy (NAT)', 'Łączą się po kolei, każdy po minucie', 'Każdy używa innego DNS', 'Nie da się, każdy musi mieć własny publiczny adres'], 'Na zewnątrz widać adres routera, a on pamięta, komu oddać odpowiedź.'),
    32: Q('B', 'Program w kontenerze łączy się z localhost:5432, a baza działa na Twoim komputerze. Co się stanie?', ['Połączy się z bazą', 'Zapuka do kontenera, a nie do komputera', 'Docker sam zmieni adres', 'Poprosi o wybór komputera w osobnym oknie'], 'localhost to zawsze „ja sam”. W Docker Desktop komputer ma nazwę host.docker.internal.'),
    33: Q('A', 'Który port wybierze ServerSocket(0)?', ['Dowolny wolny, wybrany przez system', 'Port numer 0', 'Zawsze 8080', 'Pierwszy wolny poniżej 1023, licząc od jedynki'], 'Numer odczytasz przez getLocalPort(). To wygodne w testach.'),
    34: Q('A', 'Łączysz się ze sklepem na porcie 443. Jaki port ma Twoja strona połączenia?', ['Tymczasowy, wybrany przez system', 'Też 443', 'Zawsze 80', 'Żaden, port ma tylko serwer'], 'Na przykład 51734. Dzięki temu odpowiedź trafia do właściwej karty przeglądarki.'),
    35: Q('A', 'Dwie karty przeglądarki łączą się z tym samym sklepem. Czemu odpowiedzi się nie mieszają?', ['Każde połączenie ma inny port po Twojej stronie', 'Sklep odpowiada najpierw pierwszej karcie', 'Przeglądarka zgaduje po treści strony', 'Karty mają różne adresy IP nadane przez router'], 'Połączenie to cztery dane: oba adresy i oba porty.'),
    36: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], '172.32 leży tuż za zakresem prywatnym, który kończy się na 172.31.', M('', 'System.out.println(InetAddress.getByName("172.32.0.1").isSiteLocalAddress());')),
    37: Q('C', 'Które trzy zakresy są prywatne?', ['1.x, 2.x, 3.x', '8.8.x, 9.9.x, 1.1.x', '10.x, 172.16–31.x, 192.168.x', 'Wszystkie, które zaczynają się od 192'], '192.169.1.1 jest już publiczny, choć wygląda podobnie.'),
    38: Q('B', 'Zmieniono adres serwera w DNS, a część osób trafia w stare miejsce. Czemu?', ['DNS losuje adresy', 'Ich komputery pamiętają stary wpis przez jakiś czas', 'Trzeba kupić nową domenę', 'Ich przeglądarki nie obsługują nowych serwerów'], 'Każdy wpis ma czas ważności (TTL). Przed przeprowadzką warto go skrócić.'),
    39: Q('A', 'Co jest przed połączeniem TCP, gdy podasz nazwę strony?', ['Zapytanie DNS o adres IP', 'Wysłanie żądania HTTP', 'Sprawdzenie certyfikatu', 'Pobranie całej strony do pamięci podręcznej'], 'TCP łączy się z adresem, więc najpierw trzeba go poznać.'),
    40: Q('B', 'W jakiej kolejności dzieją się kroki dla https://sklep.pl?', ['HTTP, TLS, TCP, DNS', 'DNS, TCP, TLS, HTTP', 'TCP, DNS, HTTP, TLS', 'TLS, DNS, HTTP, TCP'], 'Adres, połączenie, szyfrowanie i dopiero pytanie o stronę.'),
    41: Q('C', 'Podróż do serwera i z powrotem trwa 50 ms. Ile zajmie samo powitanie TCP, zanim wyślesz dane?', ['0 ms', '25 ms', 'Około 50 ms', 'Około 500 ms'], 'Klient wysyła SYN i czeka na SYN-ACK, czyli jedną pełną podróż. ACK może iść już z danymi.'),
    42: Q('A', 'Czemu drugie żądanie do tego samego serwera bywa dużo szybsze?', ['Połączenie jest już gotowe', 'Serwer ma więcej pamięci po południu', 'DNS odpowiada z góry na wszystkie pytania', 'Druga strona jest zawsze mniejsza od pierwszej'], 'Odpada DNS, TCP i TLS. Dlatego nie twórz nowego klienta HTTP dla każdego żądania.'),
    43: Q('C', 'Co wypisze:', ['false', 'null', 'true', 'wyjątek'], 'createUnresolved() nie pyta DNS, więc adresu IP jeszcze nie ma.', M('', 'System.out.println(InetSocketAddress.createUnresolved("localhost", 80).isUnresolved());')),
    44: Q('C', 'Co zmieni new InetSocketAddress("sklep.pl", 443) w porównaniu z createUnresolved()?', ['Połączy się ze sklepem', 'Sprawdzi, czy port jest otwarty', 'Zapyta DNS o adres', 'Zaszyfruje nazwę, by nikt jej nie podejrzał'], 'Pytanie może potrwać. Gdy się nie uda, wyjątku nie będzie, a isUnresolved() zwróci true.'),
    45: Q('D', 'Jaki jest największy numer portu?', ['1023', '9999', '99999', '65535'], 'Port ma 16 bitów, więc wartości jest 65 536, licząc od zera.'),
    46: Q('D', 'Co wypisze:', ['0', '65536', 'null', 'zły port'], '65536 nie mieści się w zakresie, więc dostajesz IllegalArgumentException.', M('', 'try {\n    System.out.println(InetSocketAddress.createUnresolved("localhost", 65536).getPort());\n} catch (IllegalArgumentException e) {\n    System.out.println("zły port");\n}')),
    47: Q('A', 'Strona działa pod http://localhost:3000 u Ciebie. Wysyłasz ten adres koledze. Co zobaczy?', ['Swój własny komputer, więc pewnie błąd', 'Twoją stronę', 'Stronę bez obrazków', 'Prośbę o zgodę na połączenie z Twoim laptopem'], 'localhost oznacza u każdego jego własny komputer.'),
    48: Q('A', 'Serwer słucha na 127.0.0.1. Kto może się z nim połączyć?', ['Tylko programy na tym samym komputerze', 'Cała sieć domowa', 'Cały internet', 'Tylko komputery z tym samym systemem'], 'To dobre ustawienie dla bazy podczas nauki. Adres 0.0.0.0 otwiera ją na wszystkie sieci.'),
    49: Q('A', 'Co znaczy, że serwer słucha na 0.0.0.0?', ['Przyjmuje połączenia ze wszystkich sieci komputera', 'Nie przyjmuje nikogo', 'Nie ma jeszcze adresu z DNS', 'Przyjmuje tylko połączenia z tego samego komputera'], 'Uważaj w kawiarni: Twój testowy serwer mogą wtedy zobaczyć obcy.'),
    50: Q('B', 'Czy TCP zachowa kolejność danych?', ['Nie, trzeba je numerować samemu', 'Tak, odbiorca dostaje je po kolei', 'Tylko w sieci domowej', 'Tylko wtedy, gdy wszystkie mają ten sam rozmiar'], 'Kawałki mogą iść różnymi drogami, ale TCP ułoży je przed oddaniem programowi.'),
    51: Q('B', 'Wysyłasz przez TCP „Ala” i „Ola” osobno. Co może odebrać druga strona za jednym razem?', ['Zawsze najpierw „Ala”, potem „Ola”', '„AlaOla” albo „Al”', '„OlaAla”', 'Tylko „Ala”, bo druga wiadomość zostanie odrzucona'], 'TCP to strumień bajtów bez granic wiadomości. Granicę ustalasz sam, np. końcem linii.'),
    52: Q('C', 'Co wypisze:', ['4', '3', '5', '6'], 'Z -1 split() nie gubi pustej części po ostatniej kropce.', M('', 'System.out.println("1.2.3.4.".split("\\\\.", -1).length);')),
    53: Q('B', 'Czemu "1.2.3.4".split(".") daje pustą tablicę?', ['Bo napis jest za krótki', 'Bo kropka w wyrażeniu znaczy „dowolny znak”', 'Bo split() nie działa na cyfrach', 'Bo tablica może mieć najwyżej trzy elementy'], 'Każdy znak uznano za separator. Pisz split("\\\\.").'),
    54: Q('B', 'Sprawdzasz sieć 192.168.1.x przez startsWith("192.168.1"). Który adres wejdzie przez pomyłkę?', ['192.168.2.1', '192.168.10.5', '10.0.0.1', '192.16.81.5'], 'Dodaj kropkę na końcu albo lepiej porównuj liczby.'),
    55: Q('C', 'Co oznacza /24 w zapisie 192.168.1.0/24?', ['24 komputery w sieci', 'Port numer 24', 'Pierwsze 24 bity to numer sieci', 'Adres jest ważny przez 24 godziny od nadania'], 'Zostaje 8 bitów, czyli 256 adresów: od .0 do .255.'),
    56: Q('B', 'Ile adresów mieści sieć /24?', ['24', '256', '1024', '65 536'], '32 − 24 = 8 bitów, a 2 do potęgi 8 to 256. Dwa z nich są zwykle zarezerwowane.'),
    57: Q('B', 'Adres na laptopie: 169.254.12.7. Co to mówi?', ['Laptop jest w internecie', 'Router nie nadał adresu', 'Laptop ma bardzo szybkie łącze', 'Ktoś ustawił ten adres ręcznie w panelu operatora'], 'System nadał go sobie sam. Sprawdź kabel, Wi-Fi albo router.'),
    58: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Dwa adresy są równe, gdy zgadza się nazwa i port. Wielkość liter w nazwie nie ma znaczenia.', M('', 'var a = InetSocketAddress.createUnresolved("sklep.pl", 80);\nvar b = InetSocketAddress.createUnresolved("SKLEP.pl", 80);\nSystem.out.println(a.equals(b));')),
    59: Q('B', 'Hasło wysłane przez zwykłe HTTP w kawiarni. Co grozi?', ['Hasło nie dojdzie', 'Ktoś w tej sieci może je przeczytać', 'Serwer je odrzuci', 'Nic, bo sieć Wi-Fi ma własne hasło do logowania'], 'HTTP idzie otwartym tekstem. HTTPS szyfruje treść razem z hasłem.'),
    60: Q('B', 'Co widzi podsłuchujący przy HTTPS?', ['Hasło i treść strony', 'Z jakim serwerem się łączysz, ale nie treść', 'Zupełnie nic', 'Tylko obrazki, bo tekst jest szyfrowany osobno'], 'Adres IP, a często i nazwa domeny, są widoczne. Ścieżka i dane już nie.'),
    61: Q('C', 'Baza PostgreSQL w konfiguracji: localhost:5432. Co sprawdzasz przy „Connection refused”?', ['Nazwę domeny w DNS', 'Certyfikat strony', 'Czy baza działa na tym porcie', 'Czy tabela ma odpowiednie kolumny i klucze'], 'Tabele i hasło sprawdza się dopiero po połączeniu, a do niego nie doszło.'),
    62: Q('A', 'Co wypisze:', ['80 443', '443 80', '-1 -1', '80 -1'], 'Metoda wybiera port na podstawie początku adresu.', M('static int port(String url) {\n    URI uri = URI.create(url);\n    if (uri.getPort() != -1) return uri.getPort();\n    return uri.getScheme().equals("https") ? 443 : 80;\n}', 'System.out.println(port("http://a.pl") + " " + port("https://a.pl"));')),
    63: Q('C', 'Czemu nie rozbierać adresu URL przez split(":") i split("/")?', ['Bo split() jest zabroniony w sieci', 'Bo URL nie jest napisem', 'Bo port, ścieżka i zapytanie mogą być lub nie', 'Bo split() działa tylko dla adresów z portem 80'], 'Klasa URI zna wszystkie odmiany zapisu, także IPv6 w nawiasach.'),
    64: Q('B', 'Gra wysyła pozycję gracza 30 razy na sekundę przez UDP. Jedna zginęła. Co robić?', ['Zatrzymać grę i poprosić o powtórkę', 'Nic, za chwilę przyjdzie nowsza', 'Przełączyć grę na HTTP', 'Zapisać błąd i rozłączyć wszystkich graczy'], 'Stara pozycja jest już nieaktualna. Dlatego UDP tu wystarcza.'),
    65: Q('C', 'Program wysłał przez UDP i nie było wyjątku. Co to znaczy?', ['Wiadomość na pewno dotarła', 'Odbiorca ją przeczytał', 'Tylko tyle, że ją wysłano', 'Odbiorca istnieje, ale może być zajęty'], 'Jeśli potrzebujesz pewności, odbiorca musi odpowiedzieć, a Ty czekać z limitem.'),
    66: Q('A', 'DNS używa zwykle UDP. Czemu?', ['Pytanie i odpowiedź są krótkie', 'Bo nazwy są tajne', 'Bo TCP nie zna nazw domen', 'Bo UDP zapewnia, że odpowiedź zawsze dotrze'], 'Bez powitania odpowiedź przychodzi po jednej podróży. Gdy zginie, pyta się jeszcze raz.'),
    67: Q('B', 'HTTP/3 działa na UDP. Czy strony mogą więc gubić kawałki?', ['Tak, dlatego jest rzadko używany', 'Nie, pilnuje tego protokół QUIC', 'Tak, ale tylko obrazki', 'Nie, bo UDP w przeglądarkach działa jak TCP'], 'QUIC sam numeruje i ponawia dane, a przy okazji szybciej się łączy.'),
    68: Q('B', 'Co wypisze:', ['true', 'false', '443', 'wyjątek'], 'Ta sama nazwa, ale inny port to inny program.', M('', 'var a = InetSocketAddress.createUnresolved("sklep.pl", 80);\nvar b = InetSocketAddress.createUnresolved("sklep.pl", 443);\nSystem.out.println(a.equals(b));')),
    69: Q('C', 'Dwa programy na jednym komputerze mogą słuchać na tym samym porcie TCP i adresie?', ['Tak, dane dostaną oba', 'Tak, na zmianę', 'Nie, drugi dostanie błąd', 'Nie, a drugi automatycznie dostanie następny port'], 'W Javie to BindException: „Address already in use”.'),
    70: Q('D', 'Ilu klientów może obsłużyć serwer na jednym porcie 443?', ['Jednego', 'Dwóch', 'Najwyżej 443', 'Wielu, każde połączenie jest osobne'], 'Połączenia różnią się adresem i portem klienta. Port serwera jest wspólny.'),
    71: Q('D', 'Co sprawdza polecenie ping?', ['Czy strona www działa', 'Czy hasło jest dobre', 'Czy dany port TCP jest otwarty', 'Czy komputer odpowiada i jak szybko'], 'ping nie używa portów. Strona może nie działać, choć ping przechodzi, i odwrotnie.'),
    72: Q('D', 'ping sklep.pl działa, a strona nie. Co sprawdzić?', ['Czy laptop ma internet', 'Czy nazwa istnieje', 'Czy kabel jest podłączony', 'Czy na porcie 443 działa program'], 'DNS i sieć już działają, skoro ping odpowiedział.'),
    73: Q('D', 'Strona działa po adresie IP, a po nazwie nie. Gdzie szukasz?', ['W programie na serwerze', 'W kablu sieciowym', 'W zaporze na porcie 443', 'W DNS'], 'Serwer i port są w porządku. Nie działa zamiana nazwy na adres.'),
    74: Q('C', 'Co wypisze:', ['localhost', '8080', '/', 'null'], 'Ścieżką w tym adresie jest sam ukośnik.', M('', 'System.out.println(URI.create("http://localhost:8080/").getPath());')),
    75: Q('B', 'Serwer mieści się w jednym programie. Czemu nie zapisać jego adresu IP na stałe w kodzie?', ['Bo Java nie pozwala na adresy w kodzie', 'Bo adres może się zmienić, a nazwa zostanie', 'Bo adres IP jest dłuższy od nazwy', 'Bo z adresem IP nie działa protokół TCP'], 'Adres i port trzymaj w konfiguracji. Inne będą u Ciebie, a inne na serwerze.'),
    76: Q('D', 'Jak nazwać parę adres IP i port, np. 10.0.0.5:5432?', ['Domena', 'Protokół', 'Certyfikat', 'Punkt końcowy (endpoint, gniazdo)'], 'W Javie to InetSocketAddress. Obu części potrzebujesz, żeby się połączyć.'),
    77: Q('C', 'Czym jest protokół?', ['Kablem łączącym komputery', 'Programem do przeglądania stron', 'Umową, jak rozmawiać', 'Listą komputerów, z którymi wolno się łączyć'], 'Obie strony muszą znać te same zasady: kto zaczyna, co znaczy wiadomość i gdzie się kończy.'),
    78: Q('D', 'Wysyłasz żądanie HTTP na port bazy danych. Co się stanie?', ['Baza wyświetli stronę', 'DNS poprawi port', 'Baza zamieni żądanie na zapytanie SQL', 'Baza nie zrozumie i zerwie połączenie'], 'Połączenie TCP się uda, ale programy mówią różnymi protokołami.'),
    79: Q('C', 'Co wypisze:', ['2', '1', '3', '4'], 'Dwa pierwsze adresy są równe, więc w zbiorze zostają trzy różne.', M('static InetSocketAddress at(String host, int port) {\n    return InetSocketAddress.createUnresolved(host, port);\n}', 'Set<InetSocketAddress> set = new HashSet<>(List.of(at("a", 80), at("a", 443)));\nset.add(at("a", 80));\nset.add(at("b", 80));\nSystem.out.println(set.size());')),
    80: Q('B', 'Jak najlepiej mierzyć, czy łącze jest „szybkie” dla małych zapytań?', ['Liczbą megabitów na sekundę', 'Czasem podróży tam i z powrotem', 'Rozmiarem dysku serwera', 'Liczbą kart otwartych w przeglądarce'], 'Małe pytania głównie czekają. Megabity liczą się przy dużych plikach.'),
    81: Q('D', '100 małych zapytań po kolei, podróż trwa 50 ms. Najkrótszy czas?', ['50 ms', '100 ms', '500 ms', '5 s'], '100 razy 50 ms. Szybsze łącze nie pomoże, pomoże jedno zbiorcze pytanie albo wysyłanie naraz.'),
    82: Q('C', 'Plik ma 100 MB, a łącze 80 Mb/s. Ile potrwa pobieranie?', ['Około 1,25 s', 'Około 100 s', 'Około 10 s', 'Około 80 s'], 'Łącza podaje się w bitach: 80 Mb/s to 10 MB/s. 100 / 10 = 10 s.'),
    83: Q('D', 'Która para liter oznacza bity na sekundę?', ['MB/s', 'GB', 'ms', 'Mb/s'], 'Małe b to bit, duże B to bajt, czyli 8 bitów. Pomyłka daje wynik osiem razy inny.'),
    84: Q('C', 'Co zrobić, by program nie czekał bez końca na serwer?', ['Użyć szybszego procesora', 'Zamknąć przeglądarkę', 'Ustawić limit czasu', 'Wysyłać pytanie w kółko, aż ktoś odpowie'], 'Osobno na połączenie i osobno na odpowiedź. Bez limitu wątek może czekać nawet godzinami.'),
    85: Q('D', 'Co wypisze:', ['80', '127', '0', '3000'], 'Port podano w adresie, więc getPort() go zwraca.', M('', 'System.out.println(URI.create("http://127.0.0.1:3000").getPort());')),
    86: Q('D', 'Zapora sieciowa (firewall) blokuje port 5432 z internetu. Czy to dobrze?', ['Nie, baza przestanie działać', 'Nie, strona nie połączy się z bazą nigdy', 'Tak, bo port 5432 jest uszkodzony', 'Tak, bazy nie powinien widzieć cały świat'], 'Sklep łączy się z nią w sieci wewnętrznej. Z zewnątrz wystarczy port 443.'),
    87: Q('C', 'Ile adresów IP może mieć jeden komputer?', ['Dokładnie jeden', 'Najwyżej dwa', 'Kilka', 'Żadnego, adres należy wyłącznie do routera'], 'Osobny ma kabel, Wi-Fi, Docker i localhost. Do tego dochodzą adresy IPv6.'),
    88: Q('D', 'Czy jedna nazwa w DNS może prowadzić do kilku adresów IP?', ['Nie, jedna nazwa to jeden adres', 'Tak, ale działa tylko pierwszy', 'Nie, DNS zgłosi błąd', 'Tak, tak rozkłada się ruch na serwery'], 'W Javie zobaczysz je wszystkie przez InetAddress.getAllByName().'),
    89: Q('C', 'Co wypisze:', ['192', '1', '192.168.0.10', 'null'], 'getHost() działa także dla adresu liczbowego.', M('', 'System.out.println(URI.create("http://192.168.0.10:8080/a").getHost());')),
    90: Q('A', 'Czemu do przykładów używa się example.com i adresów 192.0.2.x?', ['Są zarezerwowane dla dokumentacji', 'Są najszybsze', 'Należą do twórców Javy', 'Działają bez dostępu do internetu na każdym komputerze'], 'Dzięki temu przykład nie wysyła ruchu na serwer przypadkowej osoby.'),
    91: Q('A', 'Klient łączy się z serwerem, a serwer jest w środku restartu. Co powinien zrobić dobry klient?', ['Spróbować kilka razy z rosnącą przerwą', 'Ponawiać tysiąc razy na sekundę', 'Czekać bez końca na pierwsze połączenie', 'Uznać, że serwer przestał istnieć na zawsze'], 'Rosnąca przerwa daje serwerowi wstać. Bez niej tłum klientów znów go przewróci.'),
    92: Q('A', 'Program działa u Ciebie, a na serwerze „UnknownHostException: baza”. Co to za nazwa?', ['Nazwa z Twojej sieci lub Dockera, nieznana na serwerze', 'Zła nazwa klasy w Javie', 'Hasło do bazy', 'Domyślna nazwa każdej bazy danych w internecie'], 'Taką nazwę zna tylko wewnętrzny DNS danej sieci. Na serwerze ustaw właściwą.'),
    93: Q('A', 'Co wypisze:', ['znana', 'zwykła', 'tymczasowa', 'wyjątek'], 'Port 443 jest poniżej 1024, więc należy do znanych usług.', M('static String kind(int port) {\n    if (port < 1024) return "znana";\n    return port < 49152 ? "zwykła" : "tymczasowa";\n}', 'System.out.println(kind(443));')),
    94: Q('B', 'W której warstwie zwykle pracuje programista aplikacji?', ['W kablach i sygnałach', 'W HTTP, czyli najwyżej', 'W numerowaniu pakietów TCP', 'W wybieraniu drogi między routerami'], 'Niższe warstwy obsługuje system. Warto je znać, żeby rozumieć błędy.'),
    95: Q('B', 'Co zrobi TCP, gdy druga strona nagle straci prąd?', ['Od razu zgłosi błąd', 'Może długo nie zauważyć', 'Wyśle dane do innego serwera', 'Zapisze dane na dysku i wyśle je jutro'], 'Cisza wygląda tak samo jak brak danych. Dlatego przy czytaniu ustawia się limit czasu.'),
    96: Q('B', 'Czemu przycisk „kup” nie powinien po błędzie sieci po prostu wysłać żądania jeszcze raz?', ['Bo TCP zabrania powtórek', 'Bo pierwsze mogło dojść, a zginęła tylko odpowiedź', 'Bo drugi raz zawsze trafi na inny serwer', 'Bo po błędzie sieci adres IP sklepu się zmienia'], 'Klient zapłaciłby dwa razy. Daj zamówieniu numer, po którym serwer pozna powtórkę.'),
    97: Q('D', 'Co wypisze:', ['140', '80', '120', '160'], 'TCP, TLS i dwa żądania po jednej podróży: cztery razy 40 ms.', M('', 'int roundTrip = 40;\nint connect = 2 * roundTrip; // TCP i TLS\nint requests = 2 * roundTrip;\nSystem.out.println(connect + requests);')),
    98: Q('D', 'Która para jest dobrana poprawnie?', ['Płatność i UDP', 'Rozmowa wideo i plik na dysku', 'Pobranie programu i UDP bez potwierdzeń', 'Strona sklepu i HTTPS'], 'Płatność i pobranie programu nie mogą zgubić ani bajta.'),
    99: Q('B', 'Kolejność sprawdzania, gdy „strona nie działa”?', ['Od razu przeinstalować system', 'Nazwa, adres, port, dopiero potem program', 'Program, a sieć tylko w ostateczności', 'Losowo, bo i tak nie wiadomo, co zawiodło'], 'Każdy krok zależy od poprzedniego. Treść błędu zwykle od razu wskazuje, który zawiódł.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['DNS daje adres, adres komputer, a port program', 'Port wskazuje komputer, a adres program', 'UDP pilnuje danych, a TCP tylko je wysyła', 'Serwer zaczyna rozmowę, a klient czeka na pytania'], 'Reszta rozdziału to rozmowa z tym programem: najpierw przez gniazda, potem przez HTTP.'),
  },
  grafiki: [
    { plik: 'q-adres', pytania: [5, 17, 26, 76], svg: ['przeplyw', { title: 'Co jest czym w http://localhost:8080/koszyk ?',
      alt: 'http to protokół, localhost to komputer, 8080 to port, koszyk to ścieżka.',
      steps: [{ code: 'http', lines: ['jak', 'rozmawiać'], tone: 'net' }, { code: 'localhost', lines: ['który', 'komputer'], tone: 'vio' }, { code: '8080', lines: ['który', 'program'], tone: 'host' }, { code: '/koszyk', lines: ['o co', 'pytasz'], tone: 'ok' }],
      note: 'Bez portu przeglądarka wstawia 80 dla http i 443 dla https.' }] },
    { plik: 'q-bledy', pytania: [19, 20, 21, 73], svg: ['warstwy', { title: 'Który krok zawiódł?',
      alt: 'UnknownHost: nazwa. Timeout: droga lub zapora. Refused: nikt nie słucha na porcie. Błąd certyfikatu: TLS.',
      rows: [{ name: 'Unknown host', desc: 'nie wiadomo, jaki adres ma ta nazwa', tag: 'DNS', tone: 'net' }, { name: 'Timed out', desc: 'cisza: zły adres albo zapora', tag: 'droga', tone: 'host' }, { name: 'Connection refused', desc: 'komputer jest, programu na porcie nie ma', tag: 'port', tone: 'no' }, { name: 'Certificate…', desc: 'połączono, ale nie wiadomo z kim', tag: 'TLS', tone: 'vio' }], note: 'Czytaj błąd, zanim zaczniesz zmieniać kod.' }] },
    { plik: 'q-zasieg', pytania: [16, 47, 48, 49], svg: ['warstwy', { title: 'Kto otworzy ten adres?',
      alt: '127.0.0.1: tylko ten komputer. 192.168.x: sieć domowa. Adres publiczny: cały internet.',
      rows: [{ name: '127.0.0.1', desc: 'localhost, u każdego jego własny komputer', tag: 'tylko Ty', tone: 'net' }, { name: '192.168.0.15', desc: 'telefon i laptop za tym samym routerem', tag: 'Twoja sieć', tone: 'host' }, { name: 'sklep.pl', desc: 'adres publiczny znaleziony przez DNS', tag: 'wszyscy', tone: 'ok' }], note: 'Koledze z innego miasta zadziała tylko ostatni.' }] },
    { plik: 'q-powitanie', pytania: [22, 23, 41], svg: ['przeplyw', { title: 'Powitanie TCP przy podróży 50 ms',
      alt: 'Klient wysyła SYN w 0 ms, serwer odpowiada SYN-ACK w 25 ms, klient w 50 ms wysyła ACK i dane.',
      steps: [{ code: 'SYN', lines: ['0 ms klient:', 'słyszysz?'], tone: 'net' }, { code: 'SYN-ACK', lines: ['25 ms serwer:', 'tak, a ty?'], tone: 'host' }, { code: 'ACK', lines: ['50 ms klient:', 'tak'], tone: 'net' }, { code: 'dane', lines: ['od razu', 'po ACK'], tone: 'ok' }],
      note: 'Jedna podróż tam i z powrotem, zanim ruszy pierwsze pytanie.' }] },
    { plik: 'q-polaczenia', pytania: [34, 35, 70], svg: ['warstwy', { title: 'Trzy połączenia z tym samym sklepem',
      alt: 'Karta 1 z portu 51734, karta 2 z portu 51735, telefon z innego adresu. Wszystkie do portu 443.',
      rows: [{ name: 'karta 1', desc: '192.168.0.15 : 51734', tag: 'sklep.pl:443', tone: 'net' }, { name: 'karta 2', desc: '192.168.0.15 : 51735', tag: 'sklep.pl:443', tone: 'vio' }, { name: 'inny klient', desc: '203.0.113.9 : 51734', tag: 'sklep.pl:443', tone: 'host' }], note: 'Połączenie to cztery dane: dwa adresy i dwa porty.' }] },
  ],
};
