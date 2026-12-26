// 06/02 InetAddress
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.net.*;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const IA = 'net.InetAddress', UH = 'net.UnknownHostException', UHE = 'UnknownHostException', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', HM = 'util.HashMap', LHM = 'util.LinkedHashMap', SET = 'util.Set', LHS = 'util.LinkedHashSet', OPT = 'util.Optional', IOE = 'io.IOException', SS = 'net.ServerSocket', SO = 'net.Socket', ISA = 'net.InetSocketAddress', CF = 'util.concurrent.CompletableFuture', TU = 'util.concurrent.TimeUnit', I4 = 'net.Inet4Address', NI = 'net.NetworkInterface';
const MS = `static long millisSince(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

`;
const RES = `// zamiast prawdziwego DNS: łatwo sprawdzić każdy przypadek, także bez internetu
interface Resolver {
    InetAddress[] resolve(String host) throws UnknownHostException;
}

static Resolver fakeDns(Map<String, List<String>> entries) {
    return host -> {
        List<String> ips = entries.get(host);
        if (ips == null) throw new UnknownHostException(host);
        InetAddress[] result = new InetAddress[ips.size()];
        for (int i = 0; i < result.length; i++) result[i] = InetAddress.getByName(ips.get(i)); // adres liczbowy, bez DNS
        return result;
    };
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz nazwę `sklep.pl`, a potrzebujesz adresu. Albo masz adres klienta i chcesz go zapisać w logu. Do tego służy klasa `InetAddress`. Wygląda niewinnie, ale niektóre jej metody pytają sieć i potrafią zatrzymać program na kilka sekund.' },
    { naglowek: 'Czym jest InetAddress', nowyNaglowek: 'Co przechowuje?', tekst: 'Obiekt `InetAddress` to **adres IP** i czasem **nazwa**. Portu tu nie ma. Tworzysz go metodami, a nie przez `new`. Adres może być typu `Inet4Address` lub `Inet6Address`, ale zwykle nie musisz ich rozróżniać.' },
    { naglowek: 'InetAddress jako książka telefoniczna z automatyczną obsługą', nowyNaglowek: 'Jak telefon do informacji', tekst: 'Mówisz nazwę firmy, a informacja podaje numer. Czasem kilka, bo firma ma kilka linii. Bywa, że mówi „nie ma takiej”: to `UnknownHostException`. A gdy sam podasz numer, nikt nigdzie nie dzwoni.' },
    { naglowek: 'Które metody łączą się z siecią, a które nie', nowyNaglowek: 'Kto pyta sieć?', tekst: 'To najważniejszy podział w tej lekcji:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Które metody mogą czekać na sieć?',
      alt: 'Bez sieci: getLoopbackAddress, getByAddress, getHostAddress. Z siecią: getByName z nazwą, getHostName, isReachable.',
      rows: [{ name: 'getHostAddress()', desc: 'zwraca adres, który już jest w obiekcie', tag: 'od razu', tone: 'ok' }, { name: 'getByName("10.0.0.5")', desc: 'zapis liczbowy, więc nie ma o co pytać', tag: 'od razu', tone: 'ok' }, { name: 'getByName("sklep.pl")', desc: 'pyta DNS o adres', tag: 'może czekać', tone: 'host' }, { name: 'getHostName()', desc: 'gdy nazwy brak, pyta DNS „od tyłu”', tag: 'może czekać', tone: 'no' }, { name: 'isReachable(500)', desc: 'wysyła próbę i czeka na odpowiedź', tag: 'do 500 ms', tone: 'vio' }], note: 'W logach używaj getHostAddress(), a nie getHostName().' }] } },
    { naglowek: 'getLoopbackAddress() — bez żadnego zapytania sieciowego', nowyNaglowek: 'Praktyka: adres bez sieci', tekst: 'Te trzy sposoby działają także w samolocie:', kod: `InetAddress me = InetAddress.getLoopbackAddress();
System.out.println(me);                  // localhost/127.0.0.1
me.getHostAddress();                     // 127.0.0.1

InetAddress.getByName("192.168.1.10");   // zapis liczbowy, bez DNS

byte[] bytes = {10, 0, 0, 5};
InetAddress.getByAddress("baza", bytes); // nazwę wpisujesz sam` },
    { naglowek: 'getByName / getAllByName — prawdziwy DNS lookup', nowyNaglowek: 'Praktyka: pytanie o nazwę', tekst: 'Nazwy może nie być, więc wyjątek trzeba obsłużyć:', kod: `try {
    InetAddress first = InetAddress.getByName("example.com");
    System.out.println(first.getHostAddress());

    for (InetAddress address : InetAddress.getAllByName("example.com")) {
        System.out.println(address.getHostAddress()); // IPv4 i IPv6
    }
} catch (UnknownHostException e) {
    System.out.println("nie znam tej nazwy albo brak sieci");
}` },
    { naglowek: 'Jak bezpiecznie sprawdzić osiągalność hosta', nowyNaglowek: 'Czy serwer działa?', tekst: '`isReachable()` tylko „puka” do komputera. O programie nic nie mówi:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Sprawdzaj po kolei',
      alt: 'Nazwa daje adres, próba połączenia z portem sprawdza program, a żądanie sprawdza, czy program działa dobrze.',
      steps: [{ code: 'getByName', lines: ['nazwa', 'ma adres?'], tone: 'net' }, { code: 'connect', lines: ['port', 'odpowiada?'], tone: 'vio' }, { code: 'żądanie', lines: ['program', 'działa?'], tone: 'ok' }],
      note: 'isReachable() można pominąć: zapory często blokują samo pukanie.' }] } },
    { naglowek: 'getCanonicalHostName() — reverse DNS lookup', nowyNaglowek: 'Pytanie od tyłu: adres na nazwę', tekst: '`getHostName()` zwraca nazwę z obiektu. Gdy jej nie ma, pyta DNS o nazwę dla adresu. `getCanonicalHostName()` pyta o pełną, główną nazwę. Wiele adresów żadnej nazwy nie ma. Dostaniesz wtedy sam adres, ale czasem dopiero **po kilku sekundach**.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zapis adresu klienta w logach.\n- Sprawdzenie przy starcie, czy nazwa bazy z konfiguracji istnieje.\n- Przepuszczanie tylko adresów z sieci firmowej.\n- Odmowa pobrania pliku z adresu, który prowadzi do środka firmy.' },
    { naglowek: 'Pułapka: isReachable() bez limitu czasu', nowyNaglowek: 'Pułapki', tekst: '- `isReachable()` = `false` nie znaczy, że strona nie działa.\n- `equals()` porównuje adresy, a nazwy pomija.\n- `getByName("127.1")` działa i daje `127.0.0.1`. To nie jest sprawdzanie zapisu.\n- Bajty w Javie mają znak: 200 to −56.\n- Java pamięta odpowiedź DNS, zwykle 30 sekund.' },
    { naglowek: 'isReachable() bez sensownego limitu czasu', nowyNaglowek: 'Źle: czekanie po kolei', tekst: 'Przy 50 niedostępnych komputerach pętla trwa 25 minut:', kod: `for (String host : hosts) {
    InetAddress address = InetAddress.getByName(host); // jedna zła nazwa przerywa wszystko
    boolean ok = address.isReachable(30_000);          // do 30 sekund na każdy
    System.out.println(address.getHostName() + " " + ok);
}` },
    { naglowek: 'Naprawa: krótki, rozsądny timeout', nowyNaglowek: 'Dobrze: naraz i z limitem', tekst: 'Każdy komputer ma swój wątek, limit i własną obsługę błędu:', kod: `static boolean isUp(String host, int port) {
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(host, port), 1000); // sprawdza program, nie tylko komputer
        return true;
    } catch (IOException e) { // także nieznana nazwa
        return false;
    }
}

try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (String host : hosts) {
        pool.submit(() -> System.out.println(host + " " + isUp(host, 443)));
    }
}` },
    { naglowek: 'Katalog metod: InetAddress', nowyNaglowek: 'Najważniejsze metody', tekst: 'Metody `is…Address()` tylko patrzą na liczby, więc są natychmiastowe:', kod: `InetAddress.getByName(host)      // jeden adres
InetAddress.getAllByName(host)   // wszystkie
InetAddress.getLocalHost()       // nazwa i adres tego komputera
InetAddress.getLoopbackAddress() // 127.0.0.1

address.getHostAddress()         // "10.0.0.5"
address.getAddress()             // bajty: 4 lub 16
address.isLoopbackAddress()      // 127.x.x.x, ::1
address.isSiteLocalAddress()     // 10.x, 172.16-31.x, 192.168.x
address.isLinkLocalAddress()     // 169.254.x.x, fe80::
address.isAnyLocalAddress()      // 0.0.0.0` },
    { naglowek: 'Kiedy używać InetAddress', nowyNaglowek: 'Kiedy go użyć?', tekst: '- Chcesz się tylko połączyć: podaj nazwę do `Socket` lub klienta HTTP. Same zapytają DNS.\n- Oceniasz adres (prywatny? lokalny?): `InetAddress`.\n- Zapisujesz, skąd przyszedł klient: `getHostAddress()`.\n- Sprawdzasz sam zapis adresu: `InetAddress.ofLiteral()` (od Javy 22), bo nigdy nie pyta DNS.' },
    { naglowek: 'Podsumowanie', tekst: '`InetAddress` to adres IP, czasem z nazwą. `getByName()` pyta DNS, chyba że podasz liczby. `getAllByName()` daje wszystkie adresy. W logach `getHostAddress()`. `isReachable()` to tylko wskazówka. O tym, czy usługa działa, mówi dopiero połączenie z portem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Weź adres własnego komputera bez pytania sieci. Wypisz cały obiekt, sam adres i to, czy jest lokalny.', hint: 'getLoopbackAddress(). Zapis obiektu to nazwa/adres.', solution: imp(IA) + main(`InetAddress me = InetAddress.getLoopbackAddress();
System.out.println(me); // localhost/127.0.0.1
System.out.println(me.getHostAddress()); // 127.0.0.1
System.out.println(me.isLoopbackAddress()); // true`, '') },
    2: { prompt: 'Sprawdź, co zwróci getByName() dla „localhost”, pustego tekstu, null i „10.0.0.5”. Czemu pusty tekst jest niebezpieczny w konfiguracji?', hint: 'Pusty tekst i null dają adres własnego komputera, bez żadnego błędu.', solution: imp(IA, UH) + main(`for (String host : new String[]{"localhost", "", null, "10.0.0.5"}) {
    System.out.println("[" + host + "] " + InetAddress.getByName(host).getHostAddress());
}
// 127.0.0.1, 127.0.0.1, 127.0.0.1, 10.0.0.5
// Brak nazwy bazy w konfiguracji po cichu zamieni się w „mój komputer”.
String host = "";
if (host.isBlank()) System.out.println("podaj nazwę serwera"); // sprawdź sam`, UHE) },
    3: { prompt: 'Wypisz nazwę i adres tego komputera przez getLocalHost(). Gdy się nie uda, użyj adresu 127.0.0.1 i to zaznacz.', hint: 'W kontenerze lub źle ustawionym systemie może polecieć UnknownHostException.', solution: imp(IA, UH) + `static InetAddress thisComputer() {
    try {
        return InetAddress.getLocalHost();
    } catch (UnknownHostException e) {
        System.out.println("własna nazwa nieznana, biorę adres lokalny");
        return InetAddress.getLoopbackAddress();
    }
}

` + main(`InetAddress computer = thisComputer();
System.out.println("jest nazwa: " + !computer.getHostName().isBlank()); // true
System.out.println("adres ma bajtów: " + computer.getAddress().length); // 4 lub 16
// Komputer z kilkoma kartami sieci ma kilka adresów, a tu dostajesz tylko jeden.`, '') },
    4: { prompt: 'Zapytaj o adres „example.com” i nazwy „nie-ma.invalid”. Program ma działać do końca także bez internetu.', hint: 'Osobny try w pętli. Końcówka .invalid nigdy nie istnieje.', solution: imp(IA, UH) + main(`for (String host : new String[]{"example.com", "nie-ma.invalid"}) {
    try {
        InetAddress address = InetAddress.getByName(host);
        System.out.println(host + " ma adres " + address.getHostAddress());
    } catch (UnknownHostException e) {
        System.out.println(host + ": nie znam tej nazwy albo brak sieci");
    }
}`, '') },
    5: { prompt: 'Pobierz wszystkie adresy „localhost” i policz osobno IPv4 i IPv6.', hint: 'getAllByName(). Typ rozpoznasz po instanceof Inet4Address.', solution: imp(IA, I4, UH) + main(`int v4 = 0, v6 = 0;
for (InetAddress address : InetAddress.getAllByName("localhost")) {
    System.out.println(address.getHostAddress()); // 127.0.0.1, zwykle też 0:0:0:0:0:0:0:1
    if (address instanceof Inet4Address) v4++;
    else v6++;
}
System.out.println("jest IPv4 lub IPv6: " + (v4 + v6 > 0)); // true
System.out.println("IPv4: " + v4 + ", IPv6: " + v6);`, UHE) },
    6: { prompt: 'Utwórz adres 10.0.0.5 z nazwą „baza” i ten sam bez nazwy. Porównaj ich toString(), getHostAddress() i equals().', hint: 'getByAddress(nazwa, bajty) i getByName("10.0.0.5").', solution: imp(IA, UH) + main(`InetAddress named = InetAddress.getByAddress("baza", new byte[]{10, 0, 0, 5});
InetAddress plain = InetAddress.getByName("10.0.0.5");
System.out.println(named); // baza/10.0.0.5
System.out.println(plain); // /10.0.0.5, przed ukośnikiem pusto
System.out.println(named.getHostAddress().equals(plain.getHostAddress())); // true
System.out.println(named.equals(plain)); // true, nazwa się nie liczy
System.out.println(named.getHostName()); // baza, bez pytania sieci`, UHE) },
    7: { prompt: 'Lista ma adresy z nazwami: a → 10.0.0.1, b → 10.0.0.1, c → 10.0.0.2. Ile to różnych komputerów? Wypisz nazwy razem dla każdego adresu.', hint: 'computeIfAbsent(adres, …). InetAddress nadaje się na klucz mapy.', solution: imp(IA, UH, MAP, LHM, LI, AL) + main(`InetAddress[] addresses = {
        InetAddress.getByAddress("a", new byte[]{10, 0, 0, 1}),
        InetAddress.getByAddress("b", new byte[]{10, 0, 0, 1}),
        InetAddress.getByAddress("c", new byte[]{10, 0, 0, 2})};
Map<InetAddress, List<String>> names = new LinkedHashMap<>();
for (InetAddress address : addresses) {
    names.computeIfAbsent(address, key -> new ArrayList<>()).add(address.getHostName());
}
System.out.println("komputerów " + names.size()); // 2
names.forEach((address, list) -> System.out.println(address.getHostAddress() + " " + list));
// 10.0.0.1 [a, b], 10.0.0.2 [c]`, UHE) },
    8: { prompt: 'Napisz find(nazwa), która zwraca Optional z adresem zamiast wyjątku. Sprawdź „localhost” i „nie-ma.invalid”.', hint: 'W catch zwróć Optional.empty().', solution: imp(IA, UH, OPT) + `static Optional<InetAddress> find(String host) {
    try {
        return Optional.of(InetAddress.getByName(host));
    } catch (UnknownHostException e) {
        return Optional.empty();
    }
}

` + main(`for (String host : new String[]{"localhost", "nie-ma.invalid"}) {
    System.out.println(host + ": " + find(host).map(address -> address.getHostAddress()).orElse("brak"));
}
// localhost: 127.0.0.1, nie-ma.invalid: brak`, '') },
    9: { prompt: 'Zamień UnknownHostException na zrozumiały błąd konfiguracji: „serwer.baza: nie znam nazwy bzaa.invalid”. Zachowaj przyczynę.', hint: 'new IllegalStateException(opis, e). Przyczynę odczytasz przez getCause().', solution: imp(IA, UH) + `static InetAddress fromConfig(String key, String host) {
    try {
        return InetAddress.getByName(host);
    } catch (UnknownHostException e) {
        throw new IllegalStateException(key + ": nie znam nazwy " + host, e);
    }
}

` + main(`System.out.println(fromConfig("serwer.www", "localhost").getHostAddress()); // 127.0.0.1
try {
    fromConfig("serwer.baza", "bzaa.invalid"); // literówka widoczna już przy starcie
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // serwer.baza: nie znam nazwy bzaa.invalid
    System.out.println(e.getCause().getClass().getSimpleName()); // UnknownHostException
}`, '') },
    10: { prompt: 'Napisz sameComputer(a, b): czy dwie nazwy mają choć jeden wspólny adres. Sprawdź „localhost” i „127.0.0.1” oraz „localhost” i „10.0.0.1”.', hint: 'Zbiór z adresów pierwszej i Collections.disjoint().', solution: imp(IA, UH, LI, 'util.Collections') + `static boolean sameComputer(String first, String second) throws UnknownHostException {
    List<InetAddress> a = List.of(InetAddress.getAllByName(first));
    List<InetAddress> b = List.of(InetAddress.getAllByName(second));
    return !Collections.disjoint(a, b); // jest coś wspólnego
}

` + main(`System.out.println(sameComputer("localhost", "127.0.0.1")); // true
System.out.println(sameComputer("localhost", "10.0.0.1")); // false
// Porównanie samego getByName() zawiedzie, gdy pierwszy adres jest akurat inny.`, UHE) },
    11: { prompt: 'Napisz describe(adres) z listą cech: lokalny, prywatny, nadany sam sobie, dowolny, grupowy. Sprawdź 127.0.0.1, 192.168.1.5, 169.254.1.1, 0.0.0.0, 224.0.0.1 i 8.8.8.8.', hint: 'Metody is…Address(). Gdy lista pusta, adres jest publiczny.', solution: imp(IA, UH, LI, AL) + `static List<String> describe(InetAddress address) {
    List<String> features = new ArrayList<>();
    if (address.isLoopbackAddress()) features.add("lokalny");
    if (address.isSiteLocalAddress()) features.add("prywatny");
    if (address.isLinkLocalAddress()) features.add("nadany sam sobie");
    if (address.isAnyLocalAddress()) features.add("dowolny");
    if (address.isMulticastAddress()) features.add("grupowy");
    if (features.isEmpty()) features.add("publiczny");
    return features;
}

` + main(`for (String ip : new String[]{"127.0.0.1", "192.168.1.5", "169.254.1.1", "0.0.0.0", "224.0.0.1", "8.8.8.8"}) {
    System.out.println(ip + " " + describe(InetAddress.getByName(ip)));
}`, UHE) },
    12: { prompt: 'Zmierz trzy kolejne pytania o „example.com”. Czemu drugie i trzecie są zwykle dużo szybsze?', hint: 'Java pamięta odpowiedź, domyślnie 30 sekund. Obsłuż brak sieci.', solution: imp(IA, UH) + main(`for (int i = 1; i <= 3; i++) {
    long begin = System.nanoTime();
    String result;
    try {
        result = InetAddress.getByName("example.com").getHostAddress();
    } catch (UnknownHostException e) {
        result = "brak odpowiedzi"; // nieudane pytania też są pamiętane, 10 sekund
    }
    long micros = (System.nanoTime() - begin) / 1000;
    System.out.println(i + ". " + result + ", " + micros + " mikrosekund"); // pierwsze zwykle tysiące, dalsze dziesiątki
}`, '') },
    13: { prompt: 'Masz mieszane adresy: 2001:db8::1, 192.0.2.7, 192.0.2.3, ::1. Ustaw IPv4 na początku, bez zmiany kolejności w grupach.', hint: 'Sortowanie listy jest stabilne: porównuj tylko typ.', solution: imp(IA, I4, UH, LI, AL, 'util.Comparator') + main(`List<InetAddress> addresses = new ArrayList<>();
for (String ip : new String[]{"2001:db8::1", "192.0.2.7", "192.0.2.3", "::1"}) addresses.add(InetAddress.getByName(ip));
addresses.sort(Comparator.comparingInt(address -> address instanceof Inet4Address ? 0 : 1));
for (InetAddress address : addresses) System.out.println(address.getHostAddress());
// 192.0.2.7, 192.0.2.3, 2001:db8:0:0:0:0:0:1, 0:0:0:0:0:0:0:1`, UHE) },
    14: { prompt: 'Sprawdź isReachable(500) dla własnego komputera i adresu 192.0.2.1, którego nikt nie używa. Zmierz czas. Co się stanie przy limicie −1?', hint: 'Limit to najdłuższe czekanie, a nie stały czas. Ujemny daje wyjątek.', solution: imp(IA, IOE) + MS + main(`for (String ip : new String[]{"127.0.0.1", "192.0.2.1"}) {
    long begin = System.nanoTime();
    boolean answered = InetAddress.getByName(ip).isReachable(500);
    System.out.println(ip + " " + answered + ", najwyżej około 500 ms: " + (millisSince(begin) < 1500));
}
// 127.0.0.1 zwykle true, 192.0.2.1 false
try {
    InetAddress.getLoopbackAddress().isReachable(-1);
} catch (IllegalArgumentException e) {
    System.out.println("limit nie może być ujemny");
}`, 'IOException') },
    15: { prompt: 'Rozwiąż listę nazw do mapy nazwa → adres lub „brak”. Jedna zła nazwa nie może przerwać reszty, a kolejność ma zostać.', hint: 'try wewnątrz pętli i LinkedHashMap.', solution: imp(IA, UH, MAP, LHM, LI) + `static Map<String, String> resolve(List<String> hosts) {
    Map<String, String> result = new LinkedHashMap<>();
    for (String host : hosts) {
        try {
            result.put(host, InetAddress.getByName(host).getHostAddress());
        } catch (UnknownHostException e) {
            result.put(host, "brak");
        }
    }
    return result;
}

` + main(`System.out.println(resolve(List.of("localhost", "nie-ma.invalid", "10.0.0.5")));
// {localhost=127.0.0.1, nie-ma.invalid=brak, 10.0.0.5=10.0.0.5}`, '') },
    16: { prompt: 'Do logu trafia adres klienta 192.0.2.1. Zapisz getHostAddress() od razu, a nazwę spróbuj ustalić w tle, z limitem 300 ms. Zmierz obie drogi.', hint: 'CompletableFuture.supplyAsync(…).completeOnTimeout("nieznana", 300, MILLISECONDS).', solution: imp(IA, UH, CF, TU) + MS + main(`InetAddress client = InetAddress.getByName("192.0.2.1");
long begin = System.nanoTime();
String line = "klient " + client.getHostAddress();
System.out.println(line + ", od razu: " + (millisSince(begin) < 100)); // true

begin = System.nanoTime();
String name = CompletableFuture.supplyAsync(() -> client.getHostName()) // pyta DNS o nazwę dla adresu
        .completeOnTimeout("nieznana", 300, TimeUnit.MILLISECONDS)
        .join();
System.out.println("nazwa: " + name + ", nie dłużej niż limit: " + (millisSince(begin) < 1000)); // zwykle nieznana, true
// Bez limitu takie pytanie potrafi trwać kilka sekund, i to przy każdym kliencie.`, UHE) },
    17: { prompt: 'Napisz isLiteral(tekst): czy to adres liczbowy, dla którego getByName() nie zapyta DNS. Sprawdź „10.0.0.5”, „::1”, „sklep.pl”, „10.0.0.500” i „cafe”.', hint: 'IPv6 ma dwukropek, a IPv4 to cztery liczby do 255. Od Javy 22 jest też InetAddress.ofLiteral().', solution: `static boolean isLiteral(String text) {
    if (text.contains(":")) return text.matches("[0-9a-fA-F:.]+"); // nazwa nie może mieć dwukropka
    String[] parts = text.split("\\\\.", -1);
    if (parts.length != 4) return false;
    for (String part : parts) {
        if (!part.matches("\\\\d{1,3}") || Integer.parseInt(part) > 255) return false;
    }
    return true;
}

` + main(`for (String text : new String[]{"10.0.0.5", "::1", "sklep.pl", "10.0.0.500", "cafe"}) {
    System.out.println(text + " " + isLiteral(text)); // true, true, false, false, false
}`, '') },
    18: { prompt: 'Zbuduj adres 192.168.1.200 z czterech liczb int. Sprawdź, co się stanie dla trzech bajtów.', hint: 'Rzutuj (byte) 200. Dozwolone są 4 bajty (IPv4) i 16 (IPv6).', solution: imp(IA, UH) + `static InetAddress of(int a, int b, int c, int d) throws UnknownHostException {
    return InetAddress.getByAddress(new byte[]{(byte) a, (byte) b, (byte) c, (byte) d});
}

` + main(`InetAddress address = of(192, 168, 1, 200);
System.out.println(address.getHostAddress()); // 192.168.1.200
System.out.println(address.getAddress()[3]); // -56, bo byte ma zakres od -128 do 127
try {
    InetAddress.getByAddress(new byte[]{10, 0, 1});
} catch (UnknownHostException e) {
    System.out.println("zła liczba bajtów"); // ten sam wyjątek, choć DNS nie brał udziału
}`, UHE) },
    19: { prompt: 'Dziesięć nazw, a odpowiedź na każdą trwa 100 ms (udawaj to przez sleep). Porównaj pytanie po kolei i naraz w wątkach wirtualnych.', hint: 'Executors.newVirtualThreadPerTaskExecutor(). close() poczeka na wszystkie.', solution: imp('util.concurrent.Executors') + MS + `static String slowLookup(int number) throws InterruptedException {
    Thread.sleep(100); // tyle trwa odpowiedź DNS
    return "192.0.2." + number;
}

` + main(`long begin = System.nanoTime();
for (int i = 1; i <= 10; i++) slowLookup(i);
System.out.println("po kolei: " + millisSince(begin) + " ms"); // ponad 1000

begin = System.nanoTime();
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 1; i <= 10; i++) {
        int number = i;
        pool.submit(() -> slowLookup(number));
    }
}
System.out.println("naraz: " + millisSince(begin) + " ms"); // zwykle 100-200`, 'InterruptedException') },
    20: { prompt: 'Sprawdź, jak getByName() rozumie „127.1”, „2130706433” i „1.2.3”. Czemu lista zakazanych napisów nie ochroni przed adresem lokalnym?', hint: 'Porównuj gotowy adres przez isLoopbackAddress(), a nie tekst.', solution: imp(IA, UH) + `static boolean badCheck(String host) {
    return host.equals("127.0.0.1") || host.equals("localhost");
}

static boolean goodCheck(String host) throws UnknownHostException {
    return InetAddress.getByName(host).isLoopbackAddress();
}

` + main(`for (String host : new String[]{"127.0.0.1", "127.1", "2130706433", "1.2.3"}) {
    System.out.println(host + " to " + InetAddress.getByName(host).getHostAddress()
            + ", tekst: " + badCheck(host) + ", adres: " + goodCheck(host));
}
// 127.0.0.1: true i true
// 127.1 to 127.0.0.1: false i true
// 2130706433 to 127.0.0.1: false i true
// 1.2.3 to 1.2.0.3: false i false`, UHE) },
    21: { prompt: 'Uruchom serwer na wolnym porcie. Napisz isUp(adres, port) z limitem 1 s i sprawdź przed zamknięciem i po. Czy isReachable() pokaże różnicę?', hint: 'Socket.connect(adres, limit). Komputer odpowiada tak samo z programem i bez niego.', solution: imp(IA, SS, SO, ISA, IOE) + `static boolean isUp(InetAddress address, int port) {
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(address, port), 1000);
        return true;
    } catch (IOException e) {
        return false;
    }
}

` + main(`InetAddress local = InetAddress.getLoopbackAddress();
int port;
try (ServerSocket server = new ServerSocket(0, 5, local)) {
    port = server.getLocalPort();
    System.out.println("działa: port " + isUp(local, port) + ", komputer " + local.isReachable(1000)); // true, true
}
System.out.println("zamknięty: port " + isUp(local, port) + ", komputer " + local.isReachable(1000)); // false, true`, 'IOException') },
    22: { prompt: 'Trzy sklepy mają po kilka adresów. Znajdź wspólne adresy każdej pary. Użyj własnego, udawanego DNS.', hint: 'Interfejs Resolver i mapa nazwa → adresy. Część wspólna to retainAll().', solution: imp(IA, UH, MAP, LI, SET, LHS) + RES + `static Set<String> common(Resolver dns, String first, String second) throws UnknownHostException {
    Set<InetAddress> shared = new LinkedHashSet<>(List.of(dns.resolve(first)));
    shared.retainAll(List.of(dns.resolve(second)));
    Set<String> result = new LinkedHashSet<>();
    for (InetAddress address : shared) result.add(address.getHostAddress());
    return result;
}

` + main(`Resolver dns = fakeDns(Map.of(
        "a.test", List.of("192.0.2.1", "192.0.2.2"),
        "b.test", List.of("192.0.2.2", "192.0.2.3"),
        "c.test", List.of("192.0.2.9")));
System.out.println(common(dns, "a.test", "b.test")); // [192.0.2.2]
System.out.println(common(dns, "a.test", "c.test")); // []
// Wspólny adres nie znaczy „ta sama firma”. Jeden serwer lub CDN obsługuje tysiące stron.`, UHE) },
    23: { prompt: 'Kolejne wyniki sprawdzania to: tak, tak, nie, tak, nie, nie, nie, tak. Ogłoś awarię dopiero po 3 porażkach z rzędu, a powrót po pierwszym sukcesie.', hint: 'Licznik porażek z rzędu i pole „awaria trwa”.', solution: `static class Monitor {
    private int failures;
    private boolean down;

    void report(int time, boolean ok) {
        failures = ok ? 0 : failures + 1;
        if (!down && failures == 3) {
            down = true;
            System.out.println(time + ". awaria"); // 7. awaria
        } else if (down && ok) {
            down = false;
            System.out.println(time + ". znowu działa"); // 8. znowu działa
        }
    }
}

` + main(`boolean[] results = {true, true, false, true, false, false, false, true};
Monitor monitor = new Monitor();
for (int i = 0; i < results.length; i++) monitor.report(i + 1, results[i]);
// Pojedyncze „nie” z próby 3 nikogo nie budzi. Zgubiona paczka to nie awaria.`, '') },
    24: { prompt: 'Zrób pamięć podręczną nazw, która pamięta też porażki: sukces 30 s, porażkę 10 s. Czas podawaj jako argument. Policz prawdziwe pytania.', hint: 'Wpis: adres lub null i chwila wygaśnięcia. Dla złej nazwy sprawdź chwile 0, 5 i 10.', solution: imp(MAP, HM, OPT, 'util.function.Function') + `record Entry(String ip, long expiresAt) { }

static class NameCache {
    private final Map<String, Entry> entries = new HashMap<>();
    private final Function<String, String> dns; // zwraca null, gdy nazwy nie ma
    int queries;

    NameCache(Function<String, String> dns) {
        this.dns = dns;
    }

    Optional<String> find(String host, long now) {
        Entry entry = entries.get(host);
        if (entry == null || now >= entry.expiresAt()) {
            queries++;
            String ip = dns.apply(host);
            entry = new Entry(ip, now + (ip == null ? 10 : 30));
            entries.put(host, entry);
        }
        return Optional.ofNullable(entry.ip());
    }
}

` + main(`NameCache cache = new NameCache(host -> host.equals("sklep.test") ? "192.0.2.1" : null);
for (long now : new long[]{0, 5, 10, 29}) cache.find("sklep.test", now);
System.out.println("dobra nazwa, pytań " + cache.queries); // 1
cache.queries = 0;
for (long now : new long[]{0, 5, 10}) cache.find("literowka.test", now);
System.out.println("zła nazwa, pytań " + cache.queries); // 2
// Krótszy czas dla porażek: nowa nazwa zacznie działać szybciej. Tak robi też Java.`, '') },
    25: { prompt: 'Wypisz działające karty sieci tego komputera, które mają adres IPv4: nazwa, adres i czy jest lokalny.', hint: 'NetworkInterface.getNetworkInterfaces(), isUp() i inetAddresses().', solution: imp(NI, IA, I4, 'util.Collections') + main(`int count = 0;
for (NetworkInterface card : Collections.list(NetworkInterface.getNetworkInterfaces())) {
    if (!card.isUp()) continue;
    for (InetAddress address : card.inetAddresses().toList()) {
        if (!(address instanceof Inet4Address)) continue;
        count++;
        System.out.println(card.getName() + " " + address.getHostAddress()
                + (address.isLoopbackAddress() ? " (lokalny)" : ""));
    }
}
System.out.println("jest co najmniej jeden: " + (count > 0)); // true
// Osobno zobaczysz Wi-Fi, kabel, Dockera i 127.0.0.1.`, 'java.net.SocketException') },
    26: { prompt: 'Użytkownik podaje adres obrazka do pobrania przez serwer. Odmów, gdy choć jeden adres tej nazwy prowadzi do środka sieci. Użyj udawanego DNS.', hint: 'Sprawdź wszystkie adresy: lokalny, prywatny, 169.254.x.x, 0.0.0.0, grupowy, a w IPv6 także fc00::/7.', solution: imp(IA, UH, MAP, LI) + RES + `static boolean internal(InetAddress address) {
    byte[] bytes = address.getAddress();
    boolean uniqueLocal = bytes.length == 16 && (bytes[0] & 0xFE) == 0xFC; // isSiteLocalAddress() tego nie wykrywa
    return address.isLoopbackAddress() || address.isSiteLocalAddress() || address.isLinkLocalAddress()
            || address.isAnyLocalAddress() || address.isMulticastAddress() || uniqueLocal;
}

static boolean allowed(Resolver dns, String host) {
    try {
        for (InetAddress address : dns.resolve(host)) {
            if (internal(address)) return false;
        }
        return true;
    } catch (UnknownHostException e) {
        return false;
    }
}

` + main(`Resolver dns = fakeDns(Map.of(
        "obrazki.test", List.of("192.0.2.10"),
        "podstep.test", List.of("192.0.2.11", "10.0.0.5"), // niewinna nazwa, adres w środku firmy
        "chmura.test", List.of("169.254.169.254"), // tu chmury trzymają dane dostępowe serwera
        "szosty.test", List.of("fd00::5")));
for (String host : List.of("obrazki.test", "podstep.test", "chmura.test", "szosty.test", "brak.test")) {
    System.out.println(host + " " + allowed(dns, host)); // tylko obrazki.test true
}
// To nie wszystko: połącz się z adresem, który sprawdziłeś, bo drugie pytanie DNS może dać inny.`, '') },
    27: { prompt: 'Usługa ma trzy adresy, a działa tylko trzeci. Napisz firstWorking(adresy, próba), która próbuje po kolei i pamięta nieudane.', hint: 'Predicate<InetAddress> jako próba. Gdy nic nie działa, zgłoś listę sprawdzonych.', solution: imp(IA, UH, LI, AL, 'util.function.Predicate') + `static InetAddress firstWorking(List<InetAddress> addresses, Predicate<InetAddress> probe) {
    List<String> failed = new ArrayList<>();
    for (InetAddress address : addresses) {
        if (probe.test(address)) {
            System.out.println("wcześniej zawiodły " + failed);
            return address;
        }
        failed.add(address.getHostAddress());
    }
    throw new IllegalStateException("nie działa żaden z " + failed);
}

` + main(`List<InetAddress> addresses = new ArrayList<>();
for (int i = 1; i <= 3; i++) addresses.add(InetAddress.getByName("192.0.2." + i));

InetAddress working = firstWorking(addresses, address -> address.getHostAddress().endsWith(".3"));
// wcześniej zawiodły [192.0.2.1, 192.0.2.2]
System.out.println("działa " + working.getHostAddress()); // 192.0.2.3
try {
    firstWorking(addresses, address -> false);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // nie działa żaden z [192.0.2.1, 192.0.2.2, 192.0.2.3]
}`, UHE) },
    28: { prompt: 'Napisz allowedAdmin(adres): panel dostępny tylko z tego komputera i z sieci 10.20.x.x. Sprawdź 127.0.0.1, 10.20.3.4, 10.21.3.4, 8.8.8.8 i ::1.', hint: 'Porównaj dwa pierwsze bajty. Najpierw sprawdź, czy bajtów jest cztery.', solution: imp(IA, UH) + `static boolean allowedAdmin(InetAddress address) {
    if (address.isLoopbackAddress()) return true;
    byte[] bytes = address.getAddress();
    return bytes.length == 4 && bytes[0] == 10 && bytes[1] == 20;
}

` + main(`for (String ip : new String[]{"127.0.0.1", "10.20.3.4", "10.21.3.4", "8.8.8.8", "::1"}) {
    System.out.println(ip + " " + allowedAdmin(InetAddress.getByName(ip))); // true, true, false, false, true
}
// Sam adres to za mało. Panel i tak potrzebuje logowania.`, UHE) },
    29: { prompt: 'Zamień bajty adresu na liczby 0–255 i na jedną liczbę long. Sprawdź 192.168.1.200 i oblicz następny adres.', hint: 'bajt & 0xFF. Składanie: liczba * 256 + bajt.', solution: imp(IA, UH, 'util.Arrays') + `static long toNumber(InetAddress address) {
    long number = 0;
    for (byte part : address.getAddress()) number = number * 256 + (part & 0xFF);
    return number;
}

static InetAddress fromNumber(long number) throws UnknownHostException {
    byte[] bytes = new byte[4];
    for (int i = 3; i >= 0; i--) {
        bytes[i] = (byte) number; // zostaje ostatnie 8 bitów
        number >>= 8;
    }
    return InetAddress.getByAddress(bytes);
}

` + main(`InetAddress address = InetAddress.getByName("192.168.1.200");
System.out.println(Arrays.toString(address.getAddress())); // [-64, -88, 1, -56]
int[] numbers = new int[4];
for (int i = 0; i < 4; i++) numbers[i] = address.getAddress()[i] & 0xFF;
System.out.println(Arrays.toString(numbers)); // [192, 168, 1, 200]
System.out.println(toNumber(address)); // 3232235976
System.out.println(fromNumber(toNumber(address) + 1).getHostAddress()); // 192.168.1.201
System.out.println(fromNumber(toNumber(InetAddress.getByName("10.0.0.255")) + 1).getHostAddress()); // 10.0.1.0`, UHE) },
    30: { prompt: 'Zrób diagnozę usługi: nazwa → adresy → połączenie z portem. Wskaż pierwszy krok, który zawiódł. Sprawdź działający serwer, zamknięty port i złą nazwę.', hint: 'Jeden port zajmij i zwolnij, drugi zostaw otwarty. Spróbuj każdego adresu.', solution: imp(IA, UH, SS, SO, ISA, IOE) + `static boolean connects(InetAddress address, int port) {
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(address, port), 1000);
        return true;
    } catch (IOException e) {
        return false;
    }
}

static String diagnose(String host, int port) {
    InetAddress[] addresses;
    try {
        addresses = InetAddress.getAllByName(host);
    } catch (UnknownHostException e) {
        return "krok 1: nazwa nieznana";
    }
    for (InetAddress address : addresses) {
        if (connects(address, port)) return "działa pod " + address.getHostAddress();
    }
    return "krok 2: nazwa dobra, ale port nie odpowiada";
}

` + main(`InetAddress local = InetAddress.getByName("127.0.0.1");
int closedPort;
try (ServerSocket server = new ServerSocket(0, 5, local)) {
    closedPort = server.getLocalPort();
} // zwolniony, nikt tu już nie słucha
try (ServerSocket server = new ServerSocket(0, 5, local)) {
    System.out.println(diagnose("localhost", server.getLocalPort())); // działa pod 127.0.0.1
    System.out.println(diagnose("localhost", closedPort)); // krok 2: nazwa dobra, ale port nie odpowiada
    System.out.println(diagnose("nie-ma.invalid", 80)); // krok 1: nazwa nieznana
}`, 'IOException') },
  },
  quiz: {
    1: Q('A', 'Co przechowuje obiekt InetAddress?', ['Adres IP i czasem nazwę', 'Adres IP razem z portem', 'Otwarte połączenie z serwerem', 'Listę wszystkich komputerów w sieci'], 'Port dodaje dopiero InetSocketAddress. Sam obiekt z nikim się nie łączy.'),
    2: Q('D', 'Co zwraca getLoopbackAddress()?', ['Adres routera', 'Adres komputera widoczny w internecie', 'Adres serwera DNS', 'Adres własnego komputera, 127.0.0.1'], 'Nie pyta sieci i nie rzuca wyjątku, więc działa zawsze.'),
    3: Q('C', 'Jaki wyjątek oznacza, że nie udało się znaleźć adresu dla nazwy?', ['NullPointerException', 'FileNotFoundException', 'UnknownHostException', 'IllegalStateException'], 'Przyczyną bywa literówka albo brak internetu. Ten wyjątek ich nie rozróżnia.'),
    4: Q('A', 'Czym różnią się getByName() i getAllByName()?', ['Pierwsza daje jeden adres, druga wszystkie', 'Pierwsza działa bez internetu, druga nie', 'Pierwsza zwraca nazwę, a druga adres', 'Niczym, druga to starsza wersja pierwszej'], 'getByName() bierze po prostu pierwszy z listy. Duże strony mają kilka adresów.'),
    5: Q('B', 'Co zwraca getLocalHost()?', ['Zawsze 127.0.0.1', 'Nazwę i adres tego komputera', 'Adres najbliższego routera', 'Adres, pod którym widzi Cię cały internet'], 'Zwykle to adres w sieci domowej lub firmowej. Adres 127.0.0.1 daje getLoopbackAddress().'),
    6: Q('B', 'Co robi getCanonicalHostName()?', ['Zmienia nazwę komputera', 'Pyta DNS o pełną nazwę dla adresu', 'Skraca nazwę do pierwszej kropki', 'Sprawdza, czy właściciel nazwy zapłacił za domenę'], 'Gdy nazwy nie znajdzie, zwraca sam adres. Może to trwać kilka sekund.'),
    7: Q('D', 'Co sprawdza isReachable(1000)?', ['Czy strona www działa', 'Czy hasło do serwera jest dobre', 'Czy pod nazwą kryje się właściwa firma', 'Czy komputer odpowie w ciągu sekundy'], 'To odpowiednik polecenia ping. O programach na tym komputerze nic nie mówi.'),
    8: Q('B', 'isReachable() zwróciło false. Co wiesz na pewno?', ['Serwer jest wyłączony', 'Tylko tyle, że nikt nie odpowiedział', 'Nazwa ma literówkę', 'Strona na tym serwerze na pewno nie działa'], 'Zapora często blokuje samo pukanie, a strona działa. Sprawdź połączenie z portem.'),
    9: Q('D', 'Co ustala liczba w isReachable(500)?', ['Numer portu', 'Liczbę prób', 'Rozmiar wysłanej wiadomości', 'Najdłuższe czekanie w milisekundach'], 'Gdy odpowiedź przyjdzie po 3 ms, nie czekasz dalej.'),
    10: Q('B', 'Czemu „localhost” działa bez internetu?', ['Bo Java wymyśla dla niego adres', 'Bo komputer zna tę nazwę sam', 'Bo router pamięta ją z poprzedniego dnia', 'Bo serwer DNS jest wbudowany w każdą przeglądarkę'], 'System ma ją zapisaną u siebie, zwykle w pliku hosts, i wskazuje nią sam siebie.'),
    11: Q('A', 'Jak utworzyć InetAddress?', ['InetAddress.getByName(…)', 'new InetAddress(…)', 'InetAddress.open(…)', 'new Inet4Address("sklep.pl", 443)'], 'Konstruktor nie jest dostępny. Metoda sama wybierze typ dla IPv4 lub IPv6.'),
    12: Q('D', 'Co wypisze:', ['127.0.0.1', 'localhost', '/127.0.0.1', 'localhost/127.0.0.1'], 'Zapis obiektu to nazwa, ukośnik i adres.', M('', 'System.out.println(InetAddress.getLoopbackAddress());')),
    13: Q('C', 'Co wypisze:', ['10.0.0.5', '10.0.0.5/10.0.0.5', '/10.0.0.5', 'null/10.0.0.5'], 'Nazwy nikt nie podał ani o nią nie pytał, więc przed ukośnikiem jest pusto.', M('', 'System.out.println(InetAddress.getByName("10.0.0.5"));')),
    14: Q('A', 'Czy getByName("192.168.1.10") pyta DNS?', ['Nie, to już jest adres', 'Tak, zawsze', 'Tak, ale tylko za pierwszym razem', 'Nie, bo adresy prywatne mają osobny, domowy DNS'], 'Metoda tylko zamienia tekst na bajty, więc zadziała bez sieci.'),
    15: Q('D', 'Co wypisze:', ['wyjątek', 'null', '0.0.0.0', '127.0.0.1'], 'Pusty tekst oznacza własny komputer. Łatwo tak ukryć brak wpisu w konfiguracji.', M('', 'System.out.println(InetAddress.getByName("").getHostAddress());')),
    16: Q('C', 'Zapisujesz w logu adres klienta. Której metody użyć?', ['getHostName()', 'getCanonicalHostName()', 'getHostAddress()', 'isReachable() z krótkim limitem czasu'], 'Dwie pierwsze mogą zapytać DNS i spowolnić każde żądanie o sekundy.'),
    17: Q('A', 'Serwer nagle odpowiada po 4 s. W kodzie logowania ktoś dodał getHostName(). Czemu to spowalnia?', ['Pyta DNS o nazwę dla każdego nowego adresu', 'Otwiera stronę klienta w przeglądarce', 'Zapisuje nazwę na dysku klienta', 'Sprawdza po kolei wszystkie porty komputera klienta'], 'Wiele adresów nie ma nazwy, więc pytanie kończy się dopiero po limicie czasu.'),
    18: Q('B', 'Co wypisze:', ['-56', '192.168.1.200', '192.168.1.-56', '200'], 'getHostAddress() samo zamienia bajty na liczby od 0 do 255.', M('', 'byte[] bytes = {(byte) 192, (byte) 168, 1, (byte) 200};\nSystem.out.println(InetAddress.getByAddress(bytes).getHostAddress());')),
    19: Q('C', 'Co wypisze:', ['200', '256', '-56', 'wyjątek'], 'byte ma zakres od −128 do 127, a 200 − 256 = −56.', M('', 'byte[] bytes = InetAddress.getByName("10.0.0.200").getAddress();\nSystem.out.println(bytes[3]);')),
    20: Q('C', 'Jak z bajtu −56 dostać 200?', ['Math.abs(b)', '(int) b', 'b & 0xFF', 'b + 128, bo tyle wynosi zakres bajtu'], 'Maska zostawia ostatnie 8 bitów. Math.abs() dałoby 56.'),
    21: Q('A', 'Co daje getByAddress("baza", bajty)?', ['Adres z nazwą, bez pytania DNS', 'Adres odczytany z bazy danych', 'Nową nazwę zapisaną w DNS', 'Sprawdzenie, czy nazwa pasuje do tych bajtów'], 'Nazwę przyjmuje na słowo. Wygodne w testach.'),
    22: Q('A', 'Czemu drugie pytanie o tę samą nazwę trwa ułamek milisekundy?', ['Java pamięta odpowiedź', 'DNS przewidział pytanie', 'Druga nazwa jest krótsza', 'Program łączy się z serwerem z góry, na zapas'], 'Domyślnie przez 30 sekund. Dopiero potem zapyta znowu.'),
    23: Q('D', 'Serwer zmienił adres w DNS. Kiedy działający program w Javie go zobaczy?', ['Nigdy, trzeba przeinstalować Javę', 'Od razu, zawsze', 'Dopiero następnego dnia', 'Gdy minie czas pamiętania odpowiedzi'], 'Ustawia go networkaddress.cache.ttl. Wartość −1 znaczy „pamiętaj na zawsze”, więc uważaj na nią.'),
    24: Q('B', 'Poprawiono DNS, a program jeszcze chwilę zgłasza nieznaną nazwę. Czemu?', ['Nazwa jest za długa', 'Java pamięta też nieudane pytania', 'Wyjątku nie da się rzucić dwa razy', 'Program trzeba skompilować z nowym adresem IP'], 'Domyślnie 10 sekund. Krócej niż dobre odpowiedzi.'),
    25: Q('B', 'Co wypisze:', ['false', 'true', '10.0.0.1', 'wyjątek'], 'equals() patrzy tylko na adres. Nazwy „a” i „b” się nie liczą.', M('', 'byte[] bytes = {10, 0, 0, 1};\nInetAddress a = InetAddress.getByAddress("a", bytes);\nInetAddress b = InetAddress.getByAddress("b", bytes);\nSystem.out.println(a.equals(b));')),
    26: Q('C', 'Czy InetAddress nadaje się na klucz HashMap?', ['Nie, bo jest zmienny', 'Nie, trzeba go zamienić na bajty', 'Tak, porównuje się po adresie IP', 'Tak, ale dwie nazwy jednego adresu to dwa klucze'], 'Zgodne są equals() i hashCode(). Dwie nazwy z tym samym adresem dadzą jeden klucz.'),
    27: Q('B', 'Dwie nazwy mają ten sam adres IP. Co to znaczy?', ['To na pewno ta sama firma', 'Obsługuje je ten sam serwer lub pośrednik', 'Jedna z nich jest fałszywa', 'DNS się pomylił i jedną z nazw trzeba usunąć'], 'Jeden serwer lub CDN może mieć tysiące stron. Rozpoznaje je po nazwie w żądaniu.'),
    28: Q('D', 'Czemu jedna nazwa ma kilka adresów?', ['Bo każdy klient dostaje własny', 'Bo stare adresy nigdy nie znikają', 'Bo tak wymaga Java', 'Bo ruch dzieli kilka serwerów'], 'Gdy jeden nie odpowiada, spróbuj następnego z getAllByName().'),
    29: Q('C', 'Co wypisze:', ['4', '8', '16', '32'], 'IPv6 ma 128 bitów, czyli 16 bajtów. IPv4 ma cztery.', M('', 'System.out.println(InetAddress.getByName("2001:db8::1").getAddress().length);')),
    30: Q('A', 'Co wypisze:', ['0:0:0:0:0:0:0:1', '::1', '127.0.0.1', 'localhost'], 'Java wypisuje pełny zapis, bez skracania zer. Porównuj obiekty, a nie napisy.', M('', 'System.out.println(InetAddress.getByName("::1").getHostAddress());')),
    31: Q('D', 'Czemu nie porównywać adresów IPv6 jako tekstu?', ['Bo tekst jest tajny', 'Bo IPv6 zmienia się co godzinę', 'Bo equals() nie działa na długich napisach', 'Bo ten sam adres ma wiele zapisów'], '::1 i 0:0:0:0:0:0:0:1 to to samo. Zamień na InetAddress i użyj equals().'),
    32: Q('C', 'Co wypisze:', ['wyjątek', '127.1', '127.0.0.1', '127.1.0.0'], 'To stary, skrócony zapis: brakujące liczby w środku są zerami.', M('', 'System.out.println(InetAddress.getByName("127.1").getHostAddress());')),
    33: Q('B', 'Chcesz zablokować adres lokalny. Czemu porównanie z tekstem "127.0.0.1" nie wystarczy?', ['Bo tekst w Javie jest zmienny', 'Bo jest wiele zapisów tego adresu', 'Bo adres lokalny zmienia się po restarcie', 'Bo equals() zawsze ignoruje kropki w tekście'], 'Działa też 127.1, 2130706433 czy ::1. Sprawdzaj isLoopbackAddress() na gotowym obiekcie.'),
    34: Q('B', 'Która metoda rozpozna 192.168.1.5 jako adres prywatny?', ['isLoopbackAddress()', 'isSiteLocalAddress()', 'isMulticastAddress()', 'isPrivateAddress(), dodana razem z IPv6'], 'Działa dla 10.x, 172.16–31.x i 192.168.x. Ostatnia metoda nie istnieje.'),
    35: Q('B', 'Co wypisze:', ['true true', 'false true', 'true false', 'false false'], '192.168.1.5 to adres prywatny, ale nie własny komputer.', M('', 'InetAddress address = InetAddress.getByName("192.168.1.5");\nSystem.out.println(address.isLoopbackAddress() + " " + address.isSiteLocalAddress());')),
    36: Q('B', 'Co oznacza adres 0.0.0.0 przy uruchamianiu serwera?', ['Serwer bez dostępu', 'Słuchaj na wszystkich adresach komputera', 'Adres serwera DNS', 'Błąd, który trzeba poprawić przed startem'], 'Rozpozna go isAnyLocalAddress(). Jako adres, z którym się łączysz, nie ma sensu.'),
    37: Q('C', 'Kopiujesz „ 10.0.0.5” ze spacją na początku i getByName() zawodzi. Co zrobić?', ['Dodać port na końcu', 'Zwiększyć limit czasu', 'Wywołać strip() przed użyciem', 'Zamienić adres na nazwę w pliku hosts'], 'Ze spacją to już nie adres, więc Java szuka takiej nazwy w DNS.'),
    38: Q('D', 'Nazwa z https:// na początku trafia do getByName(). Co się stanie?', ['Java sama usunie początek', 'Pobierze stronę', 'Zwróci port 443', 'UnknownHostException'], 'Metoda chce samej nazwy. Wyjmij ją przez URI.create(adres).getHost().'),
    39: Q('B', 'Co wypisze:', ['https://sklep.pl', 'sklep.pl', 'sklep.pl/buty', '443'], 'getHost() zwraca samą nazwę, gotową dla getByName().', M('', 'System.out.println(URI.create("https://sklep.pl/buty").getHost());')),
    40: Q('A', 'UnknownHostException jest podklasą IOException. Co z tego wynika?', ['catch (IOException e) złapie oba', 'Nie trzeba go obsługiwać', 'Dotyczy tylko plików na dysku', 'Można go złapać tylko razem z błędem zapisu pliku'], 'Gdy chcesz inny komunikat, złap UnknownHostException wcześniej.'),
    41: Q('C', 'W bloku try łapiesz IOException, a niżej UnknownHostException. Co się stanie?', ['Zadziała drugi blok', 'Zadziałają oba po kolei', 'Kod się nie skompiluje', 'Program wybierze blok dopiero podczas działania'], 'Drugi blok jest nieosiągalny. Najpierw podaj wyjątek dokładniejszy.'),
    42: Q('D', 'Chcesz połączyć się ze sklep.pl:443. Czy potrzebujesz getByName()?', ['Tak, zawsze jako pierwszy krok', 'Tak, bo Socket przyjmuje tylko bajty', 'Nie, bo sklep.pl nie ma adresu', 'Nie, Socket przyjmie nazwę i sam zapyta DNS'], 'InetAddress przydaje się, gdy chcesz adres obejrzeć albo ocenić przed połączeniem.'),
    43: Q('D', '50 komputerów, każdy sprawdzany po kolei z limitem 2 s. Ile to potrwa w najgorszym razie?', ['2 s', '10 s', '50 s', '100 s'], 'Sprawdzane naraz zajmą około 2 s, bo prawie cały czas to czekanie.'),
    44: Q('B', 'W pętli sprawdzasz 20 nazw, a program kończy się na trzeciej. Czemu?', ['getByName() działa najwyżej trzy razy', 'Wyjątek wyszedł poza pętlę', 'Trzecia nazwa była zbyt długa', 'DNS odpowiada tylko na trzy pytania w minucie'], 'Umieść try wewnątrz pętli, żeby jedna zła nazwa nie przerwała reszty.'),
    45: Q('D', 'Co wypisze:', ['1', '3', '0', '2'], 'Pierwsze dwa obiekty mają ten sam adres, więc w zbiorze są różne tylko dwa.', M('static InetAddress ip(String text) throws Exception {\n    return InetAddress.getByName(text);\n}', 'Set<InetAddress> set = new HashSet<>();\nset.add(ip("127.0.0.1"));\nset.add(ip("127.1"));\nset.add(ip("127.0.0.2"));\nSystem.out.println(set.size());')),
    46: Q('A', 'Użytkownik podaje adres obrazka, a pobiera go Twój serwer. Czego się bać?', ['Że każe mu pobrać coś ze środka firmy', 'Że obrazek będzie nieładny', 'Że DNS zapamięta użytkownika', 'Że getByName() zwróci obrazek zamiast adresu'], 'To atak SSRF. Sprawdź wszystkie adresy nazwy i odrzuć lokalne oraz prywatne.'),
    47: Q('C', 'Czemu przy takim sprawdzaniu patrzeć na wszystkie adresy z getAllByName()?', ['Bo pierwszy jest zawsze zły', 'Bo tak jest szybciej', 'Bo jeden może być publiczny, a drugi prywatny', 'Bo getByName() zwraca tylko adresy z sieci domowej'], 'Napastnik ustawia DNS swojej domeny, jak chce. Połącz się potem z tym adresem, który sprawdziłeś.'),
    48: Q('C', 'Co wypisze:', ['null', 'baza/10.0.0.5', 'baza', '10.0.0.5'], 'Nazwa jest już w obiekcie, więc nie trzeba nikogo pytać.', M('', 'InetAddress address = InetAddress.getByAddress("baza", new byte[]{10, 0, 0, 5});\nSystem.out.println(address.getHostName());')),
    49: Q('D', 'getHostName() dla adresu bez nazwy zwraca:', ['null', 'Pusty tekst', 'UnknownHostException', 'Ten sam adres jako tekst'], 'Ale zanim to zrobi, może czekać na odpowiedź DNS.'),
    50: Q('A', 'Test używa getByName("example.com") i czasem pada na serwerze testów. Lepsze wyjście?', ['Podstawić w teście własne, udawane źródło adresów', 'Powtarzać test do skutku', 'Zmienić example.com na inną popularną stronę', 'Zwiększyć limit czasu testu do dziesięciu minut'], 'Test nie zależy wtedy od internetu i sprawdzi też przypadek z brakiem nazwy.'),
    51: Q('A', 'Do czego służy końcówka .invalid, np. nie-ma.invalid?', ['Do testów: na pewno nie istnieje', 'Do stron usuniętych przez policję', 'Do nazw z polskimi znakami', 'Do adresów, które wygasły w ciągu ostatniego roku'], 'Jest zarezerwowana na zawsze. Wymyślona nazwa z .pl może kiedyś powstać.'),
    52: Q('B', 'Co wypisze:', ['127.0.0.1', 'brak', 'null', 'nie-ma.invalid'], 'Takiej nazwy nie ma, więc działa blok catch.', M('', 'try {\n    System.out.println(InetAddress.getByName("nie-ma.invalid").getHostAddress());\n} catch (UnknownHostException e) {\n    System.out.println("brak");\n}')),
    53: Q('A', 'Komputer ma Wi-Fi, kabel i Dockera. Co zwróci getLocalHost()?', ['Jeden z adresów, może nie ten, o który Ci chodzi', 'Listę trzech adresów', 'Zawsze adres Wi-Fi', 'Adres publiczny, wspólny dla wszystkich kart sieci'], 'Wszystkie karty i ich adresy pokaże NetworkInterface.getNetworkInterfaces().'),
    54: Q('C', 'Skąd program weźmie swój adres publiczny?', ['Z getLocalHost()', 'Z getLoopbackAddress()', 'Musi zapytać kogoś z zewnątrz', 'Z getAllByName("localhost"), z ostatniego miejsca listy'], 'Zna go router, a nie Twój komputer. Pokaże go np. serwis odsyłający adres, z którego pytasz.'),
    55: Q('A', 'Nowy InetAddress.ofLiteral("sklep.pl") (Java 22+). Co zrobi?', ['Zgłosi błąd, bo to nie zapis liczbowy', 'Zapyta DNS o adres', 'Zwróci 127.0.0.1', 'Utworzy adres z kodów kolejnych liter nazwy'], 'O to w niej chodzi: przyjmuje tylko liczby i nigdy nie sięga do sieci.'),
    56: Q('D', 'Co wypisze:', ['true', '16', 'IPv6', 'false'], 'Adres z kropkami to Inet4Address, a więc nie Inet6Address.', M('', 'System.out.println(InetAddress.getByName("10.0.0.5") instanceof Inet6Address);')),
    57: Q('C', 'Aplikacja startuje z błędną nazwą bazy. Kiedy najlepiej to wykryć?', ['Przy pierwszym kliencie', 'Raz w tygodniu, w raporcie', 'Przy uruchamianiu, z jasnym komunikatem', 'Nigdy, bo nazwa może się jeszcze sama pojawić'], 'Podaj w błędzie klucz konfiguracji i nazwę. Inaczej ktoś będzie szukał godzinami.'),
    58: Q('D', 'Komputer odpowiada na ping, ale isReachable() w Javie mówi false. Czy to możliwe?', ['Nie, to ta sama metoda', 'Nie, chyba że Java jest zepsuta', 'Tak, bo Java nie zna adresów IPv4', 'Tak, Java może użyć innego sposobu pukania'], 'Bez uprawnień administratora na Linuksie próbuje portu 7, który zwykle jest zablokowany.'),
    59: Q('D', 'Co lepiej powie, że sklep działa?', ['isReachable() z długim limitem', 'getByName() bez wyjątku', 'getHostName() zgodne z nazwą', 'Udane żądanie do strony sklepu'], 'Nazwa i komputer mogą być w porządku, a sam program wyłączony.'),
    60: Q('A', 'Co wypisze:', ['true', 'false', '::1', 'wyjątek'], '::1 to odpowiednik 127.0.0.1 w IPv6.', M('', 'System.out.println(InetAddress.getByName("::1").isLoopbackAddress());')),
    61: Q('D', 'localhost ma adresy 127.0.0.1 i ::1, a serwer słucha tylko na 127.0.0.1. Co może się zdarzyć?', ['Serwer sam doda drugi adres', 'Nazwa localhost przestanie działać', 'Oba adresy zamienią się miejscami', 'Program łączący się z ::1 dostanie odmowę'], 'Częsta zagadka: „u mnie działa pod 127.0.0.1, a pod localhost nie”.'),
    62: Q('A', 'Pierwszy adres serwera nie odpowiada, a ma ich trzy. Co zrobi dobry klient?', ['Spróbuje następnego', 'Zgłosi, że nazwa nie istnieje', 'Będzie czekać na pierwszy bez limitu', 'Połączy się ze wszystkimi i wyśle dane trzy razy'], 'Z krótkim limitem na każdy. Przeglądarki próbują nawet dwóch prawie naraz.'),
    63: Q('B', 'Co wypisze:', ['4', '3', '2', 'wyjątek'], 'Trzy z czterech adresów są prywatne. 172.32 leży już poza zakresem.', M('', 'int count = 0;\nfor (String ip : List.of("10.1.1.1", "172.16.0.1", "172.32.0.1", "192.168.0.1")) {\n    if (InetAddress.getByName(ip).isSiteLocalAddress()) count++;\n}\nSystem.out.println(count);')),
    64: Q('C', 'isSiteLocalAddress() dla prywatnego adresu IPv6 fd00::1 zwraca:', ['true', 'wyjątek', 'false', 'true tylko w sieci domowej'], 'Metoda zna starszy zakres fec0::. Dla fc00::/7 sprawdź pierwszy bajt samodzielnie.'),
    65: Q('D', 'Gdzie jeszcze, poza DNS, system szuka adresu dla nazwy?', ['W historii przeglądarki', 'W pliku pom.xml', 'W zmiennej JAVA_HOME', 'W pliku hosts'], 'Można tam na próbę skierować sklep.pl na 127.0.0.1. Nie zapomnij potem usunąć wpisu.'),
    66: Q('B', 'Strona działa u wszystkich poza Tobą, a nazwa daje u Ciebie 127.0.0.1. Co sprawdzić?', ['Klawiaturę', 'Plik hosts na swoim komputerze', 'Certyfikat serwera', 'Kod strony, który ładuje się u innych'], 'Zapomniany wpis z testów ma pierwszeństwo przed DNS.'),
    67: Q('B', 'Co wypisze:', ['10.0.0.255', '10.0.1.0', '10.0.0.256', '10.1.0.0'], 'Po 255 następuje przeniesienie do następnej liczby, jak przy 99 i 100.', M('', 'int c = 0, d = 255;\nd++;\nif (d == 256) {\n    d = 0;\n    c++;\n}\nSystem.out.println("10.0." + c + "." + d);')),
    68: Q('D', 'getByAddress() dostało trzy bajty. Co się stanie?', ['Brakujący bajt będzie zerem', 'Powstanie adres sieci', 'Java poprosi DNS o czwarty', 'UnknownHostException'], 'Dozwolone są 4 lub 16 bajtów. Nazwa wyjątku myli, bo DNS nie brał udziału.'),
    69: Q('C', 'Nadajesz dostęp tylko adresom z 10.20.x.x. Jak to sprawdzić najpewniej?', ['startsWith("10.20") na tekście', 'contains("10.20")', 'Porównać dwa pierwsze bajty', 'Zapytać DNS, czy nazwa zawiera słowo „firma”'], 'startsWith("10.20") przepuści 10.200.1.1.'),
    70: Q('C', 'Co wypisze:', ['false false', 'false true', 'true false', 'true true'], 'Tekst "10.200.1.1" zaczyna się od "10.20", ale drugi bajt to 200, a nie 20.', M('', 'InetAddress address = InetAddress.getByName("10.200.1.1");\nSystem.out.println(address.getHostAddress().startsWith("10.20") + " " + (address.getAddress()[1] == 20));')),
    71: Q('B', 'Serwer za pośrednikiem widzi u wszystkich klientów ten sam adres. Czemu?', ['Wszyscy klienci mieszkają razem', 'To adres pośrednika', 'getHostAddress() zwraca stałą', 'Klienci mają wyłączone nadawanie adresów IP'], 'Prawdziwy adres pośrednik dopisuje zwykle w nagłówku X-Forwarded-For.'),
    72: Q('B', 'Czy można ufać nagłówkowi X-Forwarded-For od każdego?', ['Tak, dodaje go zawsze system', 'Nie, klient może wpisać tam cokolwiek', 'Tak, jest podpisany certyfikatem', 'Nie, bo zawiera tylko adresy grupowe'], 'Bierz go tylko od własnego pośrednika, który sam ten nagłówek ustawia.'),
    73: Q('A', 'Czy adres IP jednoznacznie wskazuje osobę?', ['Nie, dzieli go wiele osób i zmienia się', 'Tak, zawsze', 'Tak, jeśli jest w wersji IPv4', 'Nie, bo adres IP to losowa liczba nadana przez Javę'], 'Cała firma może wychodzić jednym adresem. Blokada jednego IP odetnie wszystkich.'),
    74: Q('C', 'Co wypisze:', ['5', '3', '2', '1'], 'Porażki liczymy z rzędu. Sukces na trzecim miejscu wyzerował licznik.', M('', 'boolean[] results = {false, false, true, false, false};\nint failures = 0;\nfor (boolean ok : results) failures = ok ? 0 : failures + 1;\nSystem.out.println(failures);')),
    75: Q('A', 'Monitor budzi administratora po jednym nieudanym sprawdzeniu. Co poprawić?', ['Ogłaszać awarię po kilku porażkach z rzędu', 'Sprawdzać raz dziennie', 'Wyłączyć sprawdzanie w nocy', 'Wydłużyć limit czekania do jednej godziny'], 'Pojedyncza zgubiona paczka to normalna rzecz w sieci.'),
    76: Q('C', 'Co musisz obsłużyć przy isReachable()?', ['NumberFormatException', 'SQLException', 'IOException', 'Nic, metoda zawsze zwraca true lub false'], 'Brak odpowiedzi to false, a wyjątek oznacza kłopot z samą siecią.'),
    77: Q('D', 'Czemu pytania do DNS nie warto robić w wątku, który rysuje okno?', ['Bo DNS zmienia kolory', 'Bo okno ma własny adres IP', 'Bo Java na to nie pozwala', 'Bo okno zamarznie na czas czekania'], 'Zapytaj w tle, a wynik oddaj do okna, gdy będzie gotowy.'),
    78: Q('A', 'Czy getByName() ma limit czasu, który podasz jako argument?', ['Nie, trzeba ograniczyć czekanie z zewnątrz', 'Tak, w milisekundach', 'Tak, ale tylko dla adresów IPv6', 'Nie, bo DNS zawsze odpowiada natychmiast'], 'Uruchom pytanie w tle i czekaj np. przez get(1, SECONDS).'),
    79: Q('D', 'Co wypisze:', ['wyjątek', 'null', 'sklep.test', 'brak'], 'Mapa udająca DNS nie zna tej nazwy, więc dostajesz wartość domyślną.', M('', 'Map<String, String> dns = Map.of("sklep.test", "192.0.2.1");\nSystem.out.println(dns.getOrDefault("skelp.test", "brak"));')),
    80: Q('B', 'Po co w testach interfejs Resolver zamiast wprost InetAddress.getByName()?', ['Bo interfejs jest szybszy od klasy', 'Bo możesz podstawić gotowe odpowiedzi', 'Bo InetAddress nie działa w testach', 'Bo każda metoda statyczna musi mieć swój interfejs'], 'Sprawdzisz wtedy brak nazwy, kilka adresów czy zmianę adresu, bez internetu.'),
    81: Q('A', 'Kontener nie zna własnej nazwy i getLocalHost() rzuca wyjątek. Rozsądne wyjście?', ['Użyć getLoopbackAddress() i zapisać ostrzeżenie', 'Zamknąć cały system', 'Czekać w pętli bez przerwy', 'Wpisać na stałe adres komputera programisty'], 'Zwykle potrzebujesz go tylko do logu, a to nie powód, żeby nie wystartować.'),
    82: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', '224'], 'Adresy 224–239 służą do wysyłania do całej grupy odbiorców.', M('', 'System.out.println(InetAddress.getByName("224.0.0.1").isMulticastAddress());')),
    83: Q('C', 'Adres 169.254.169.254 w chmurze jest groźny w ataku SSRF. Czemu?', ['Bo to adres napastnika', 'Bo wyłącza serwer', 'Bo podaje dane dostępowe serwera', 'Bo zajmuje całe łącze serwera swoimi pytaniami'], 'isSiteLocalAddress() go nie wykryje. Potrzebne jest isLinkLocalAddress().'),
    84: Q('A', 'Co wypisze:', ['false true', 'true false', 'true true', 'false false'], '169.254.x.x to adres link-local, a nie prywatny w rozumieniu Javy.', M('', 'InetAddress address = InetAddress.getByName("169.254.169.254");\nSystem.out.println(address.isSiteLocalAddress() + " " + address.isLinkLocalAddress());')),
    85: Q('B', 'Kiedy użyć getByAddress() zamiast getByName()?', ['Gdy masz nazwę strony', 'Gdy masz bajty adresu', 'Gdy chcesz sprawdzić, czy serwer żyje', 'Gdy potrzebujesz wszystkich adresów naraz'], 'Bajty dostajesz np. z pakietu lub z obliczeń na adresach.'),
    86: Q('C', 'Czy można zmienić adres w istniejącym obiekcie InetAddress?', ['Tak, przez setAddress()', 'Tak, zmieniając tablicę z getAddress()', 'Nie, tworzysz nowy obiekt', 'Nie, chyba że serwer zmieni adres w DNS'], 'getAddress() oddaje kopię bajtów, więc jej zmiana nic nie da.'),
    87: Q('A', 'Co wypisze:', ['10.0.0.5', '99.0.0.5', 'wyjątek', '0.0.0.5'], 'Tablica z getAddress() to kopia, więc obiekt się nie zmienił.', M('', 'InetAddress address = InetAddress.getByName("10.0.0.5");\naddress.getAddress()[0] = 99;\nSystem.out.println(address.getHostAddress());')),
    88: Q('B', 'Trzymasz obiekt InetAddress przez tydzień i ciągle się z nim łączysz. Jaki kłopot?', ['Obiekt zajmuje coraz więcej pamięci', 'Nie zauważysz zmiany adresu w DNS', 'Java usunie go po dobie', 'Każde użycie wydłuża odpowiedź o jedną sekundę'], 'Przechowuj nazwę i pytaj przy nowym połączeniu. Java i tak pamięta świeżą odpowiedź.'),
    89: Q('A', '„Nieznany host” pojawia się dla wszystkich nazw, także google.com. Co sprawdzasz?', ['Internet lub ustawienia DNS', 'Pisownię każdej nazwy', 'Czy serwer google.com działa', 'Czy program ma poprawne porty w konfiguracji'], 'Jedna zła nazwa to literówka. Wszystkie naraz to sieć.'),
    90: Q('D', 'Która metoda NIE sięga do sieci?', ['isReachable()', 'getCanonicalHostName()', 'getAllByName("sklep.pl")', 'isLoopbackAddress()'], 'Patrzy tylko na liczby w obiekcie, więc kończy się natychmiast.'),
    91: Q('D', 'Co wypisze:', ['3', '1', '0', '2'], 'Pierwszy adres nie działa, drugi tak. Trzeciego już nie sprawdzamy.', M('static boolean works(String ip) {\n    return !ip.endsWith(".1");\n}', 'int tried = 0;\nfor (String ip : List.of("192.0.2.1", "192.0.2.2", "192.0.2.3")) {\n    tried++;\n    if (works(ip)) break;\n}\nSystem.out.println(tried);')),
    92: Q('B', 'Kod: if (InetAddress.getByName(tekst) != null) „poprawny adres IP”. Co jest źle?', ['Trzeba porównać z pustym tekstem', 'Przejdzie też nazwa i zapis 1.2.3', 'Metoda działa tylko dla IPv6', 'Nic, metoda zwraca null dla złego zapisu adresu'], 'Metoda nigdy nie zwraca null. A przy nazwie dodatkowo zapyta DNS.'),
    93: Q('A', 'Jak zapisać adres w bazie, żeby łatwo go porównywać?', ['W jednej, ustalonej postaci', 'Tak, jak wpisał go użytkownik', 'Jako nazwę komputera', 'Jako wynik toString() razem z nazwą i ukośnikiem'], 'Zamień tekst na InetAddress i zapisz getHostAddress(). PostgreSQL ma też gotowy typ inet.'),
    94: Q('A', 'Co wypisze:', ['true', 'false', '1.2.3.4', 'wyjątek'], '::ffff:1.2.3.4 to adres IPv4 zapisany w stylu IPv6. Java od razu zamienia go na IPv4.', M('', 'InetAddress a = InetAddress.getByName("::ffff:1.2.3.4");\nInetAddress b = InetAddress.getByName("1.2.3.4");\nSystem.out.println(a.equals(b));')),
    95: Q('D', 'Sklep używa nazwy „api” bez kropek. Działa w Dockerze, a na laptopie nie. Czemu?', ['Nazwy bez kropek są zabronione', 'Laptop ma za mało pamięci', 'Docker zmienia Javę na nowszą', 'Zna ją tylko wewnętrzny DNS Dockera'], 'Na laptopie użyj localhost i wystawionego portu, najlepiej przez konfigurację.'),
    96: Q('D', 'Która kolejność ma sens przy diagnozie?', ['Program, port, nazwa', 'Port, nazwa, kabel', 'Nazwa, hasło, adres', 'Nazwa, port, program'], 'Każdy krok wymaga poprzedniego: bez adresu nie ma portu, a bez portu programu.'),
    97: Q('B', 'Co wypisze:', ['krok 1', 'krok 2', 'działa', 'nic'], 'Nazwa ma adres, ale port nie odpowiada, więc zawiódł drugi krok.', M('static String diagnose(boolean nameOk, boolean portOk) {\n    if (!nameOk) return "krok 1";\n    return portOk ? "działa" : "krok 2";\n}', 'System.out.println(diagnose(true, false));')),
    98: Q('C', 'Rekrutacja: „czemu getHostName() bywa powolne?”', ['Bo szyfruje nazwę', 'Bo sprawdza wszystkie porty', 'Bo może pytać DNS o nazwę dla adresu', 'Bo nazwa jest zapisana na wolnym dysku serwera'], 'Dodaj, że do logów wystarcza getHostAddress(), które nikogo nie pyta.'),
    99: Q('C', 'Aplikacja ma działać dalej, gdy DNS chwilowo zawiedzie. Co pomaga?', ['Wpisanie adresów IP na stałe w kodzie', 'Wyłączenie obsługi wyjątków', 'Kilka prób z przerwą i już otwarte połączenia', 'Pytanie DNS sto razy na sekundę, aż odpowie'], 'Otwarte połączenia nie potrzebują nazwy. Krótka awaria DNS może przejść niezauważona.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['InetAddress otwiera połączenie z portem', 'isReachable() mówi, czy strona działa', 'Nazwa może kosztować pytanie do sieci, a adres nie', 'getHostName() to najlepszy wybór do każdego logu'], 'Przed użyciem metody zapytaj: czy ona tylko czyta obiekt, czy czeka na sieć?'),
  },
  grafiki: [
    { plik: 'q-log', pytania: [16, 17, 49, 98], svg: ['warstwy', { title: 'Zapis klienta 192.0.2.1 w logu',
      alt: 'getHostAddress działa od razu. getHostName pyta DNS o nazwę, której nie ma, i czeka kilka sekund.',
      rows: [{ name: 'getHostAddress()', desc: 'czyta adres z obiektu', tag: 'od razu', tone: 'ok' }, { name: 'getHostName()', desc: 'pyta DNS: jaką nazwę ma 192.0.2.1?', tag: 'pytanie', tone: 'host' }, { name: '…', desc: 'nikt nie odpowiada, wątek czeka', tag: 'do kilku s', tone: 'no' }, { name: 'wynik', desc: 'i tak sam adres: 192.0.2.1', tag: 'to samo', tone: 'vio' }], note: 'Kilka sekund czekania po to, by zapisać to samo.' }] },
    { plik: 'q-bajty', pytania: [18, 19, 20], svg: ['warstwy', { title: 'Czemu 200 zamienia się w −56?',
      alt: 'Bity 11001000 bez znaku to 200, w typie byte to minus 56, a maska 0xFF przywraca 200.',
      rows: [{ name: 'bity', desc: '1100 1000', tag: '8 bitów', tone: 'net' }, { name: 'w adresie', desc: '128 + 64 + 8', tag: '200', tone: 'ok' }, { name: 'jako byte', desc: 'pierwszy bit znaczy minus: −128 + 64 + 8', tag: '−56', tone: 'no' }, { name: 'b & 0xFF', desc: 'te same bity, ale czytane jako int', tag: '200', tone: 'ok' }], note: 'Bity się nie zmieniły. Zmienił się sposób ich czytania.' }] },
    { plik: 'q-ssrf', pytania: [46, 47, 83], svg: ['przeplyw', { title: 'Jak obcy sięga do środka firmy Twoim serwerem?',
      alt: 'Napastnik podaje adres obrazka, serwer pyta DNS, dostaje 10.0.0.5 i pobiera dane z sieci firmowej.',
      steps: [{ code: 'napastnik', lines: ['pobierz', 'podstep.test'], tone: 'no' }, { code: 'Twój serwer', lines: ['pyta DNS', 'o adres'], tone: 'net' }, { code: '10.0.0.5', lines: ['adres', 'wewnętrzny!'], tone: 'host' }, { code: 'odmowa', lines: ['sprawdź', 'wszystkie'], tone: 'ok' }],
      note: 'Bez ostatniego kroku serwer przyniesie napastnikowi dane z bazy.' }] },
    { plik: 'q-pamiec', pytania: [22, 23, 24], svg: ['przeplyw', { title: 'Adres zmieniono w 10. sekundzie',
      alt: 'W 0 s Java pyta DNS i dostaje stary adres, w 20 s używa zapamiętanego, w 30 s pyta znowu i dostaje nowy.',
      steps: [{ code: '0 s', lines: ['pyta DNS:', 'stary adres'], tone: 'net' }, { code: '10 s', lines: ['zmiana', 'w DNS'], tone: 'vio' }, { code: '20 s', lines: ['z pamięci:', 'nadal stary'], tone: 'no' }, { code: '30 s', lines: ['pyta DNS:', 'nowy adres'], tone: 'ok' }],
      note: 'Domyślnie 30 s dla znalezionych nazw i 10 s dla nieznanych.' }] },
    { plik: 'q-cechy', pytania: [34, 36, 64, 84], svg: ['warstwy', { title: 'Co powiedzą metody is…Address()?',
      alt: 'Loopback: 127.x i ::1. SiteLocal: 10.x, 172.16-31, 192.168. LinkLocal: 169.254 i fe80. AnyLocal: 0.0.0.0. fd00 nie wykrywa żadna.',
      rows: [{ name: 'isLoopback…', desc: '127.x.x.x i ::1', tag: 'ten komputer', tone: 'net' }, { name: 'isSiteLocal…', desc: '10.x, 172.16–31.x, 192.168.x', tag: 'prywatne', tone: 'ok' }, { name: 'isLinkLocal…', desc: '169.254.x.x i fe80::', tag: 'bez routera', tone: 'host' }, { name: 'isAnyLocal…', desc: '0.0.0.0 i ::', tag: 'wszystkie', tone: 'vio' }, { name: 'żadna', desc: 'prywatne IPv6, np. fd00::1', tag: 'sprawdź sam', tone: 'no' }], note: 'Przy ochronie serwera sprawdzaj wszystkie pięć przypadków.' }] },
  ],
};
