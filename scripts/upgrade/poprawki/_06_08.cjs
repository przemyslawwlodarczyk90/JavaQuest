// 06/08 URL i URI
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = '') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.net.*;\nimport java.nio.charset.StandardCharsets;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
// jeden adres i jedna linia wyniku
const U = (adres, wynik) => M('', `URI uri = URI.create("${adres}");\nSystem.out.println(${wynik});`);
const URI = 'net.URI', URL = 'net.URL', USE = 'net.URISyntaxException', MUE = 'net.MalformedURLException', UE = 'net.URLEncoder', UD = 'net.URLDecoder', SC = 'nio.charset.StandardCharsets', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', LHM = 'util.LinkedHashMap', TM = 'util.TreeMap', SET = 'util.Set';
const PARSE = `// najpierw podział, potem rozkodowanie
static Map<String, List<String>> params(URI uri) {
    Map<String, List<String>> result = new LinkedHashMap<>();
    String query = uri.getRawQuery();
    if (query == null) return result;
    for (String pair : query.split("&")) {
        if (pair.isEmpty()) continue; // np. a=1&&b=2
        String[] parts = pair.split("=", 2);
        String name = URLDecoder.decode(parts[0], StandardCharsets.UTF_8);
        String value = parts.length == 2 ? URLDecoder.decode(parts[1], StandardCharsets.UTF_8) : "";
        result.computeIfAbsent(name, key -> new ArrayList<>()).add(value);
    }
    return result;
}

`;
const P_IMP = [URI, UD, SC, LI, AL, MAP, LHM];
const ENC = `static String encode(String value) {
    return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20"); // %20 działa w ścieżce i w pytaniu
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Adres strony wygląda jak zwykły tekst, ale sklejanie i cięcie go ręcznie kończy się błędami. Java ma do tego klasę `URI`. Rozbierzesz adres na części, zbudujesz nowy, poprawnie zakodujesz znaki i sprawdzisz link od użytkownika. Bez łączenia się z siecią.' },
    { naglowek: 'Czym jest URL — anatomia adresu', nowyNaglowek: 'URI i URL', tekst: '**URL** mówi, gdzie coś jest i jak się tam dostać. **URI** to szersze pojęcie: dowolny identyfikator, także `mailto:ala@sklep.pl`. W Javie zapamiętaj prościej: `URI` służy do pracy z adresem, a `URL` do otwierania połączenia.' },
    { naglowek: 'URL jako pełny adres pocztowy z instrukcją dostawy', nowyNaglowek: 'Jak adres na paczce', tekst: 'Schemat to rodzaj przesyłki, host to budynek, port to wejście, a ścieżka to pokój. Pytanie po `?` to uwagi dla odbiorcy. Fragment po `#` to zakładka w książce: listonosz jej nie ogląda, bo korzysta z niej dopiero czytelnik.' },
    { naglowek: 'Znaczenie poszczególnych części adresu', nowyNaglowek: 'Części adresu', tekst: 'Rozbieramy `https://sklep.pl:8443/buty/zimowe?rozmiar=42#opinie`:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'https://sklep.pl:8443/buty/zimowe?rozmiar=42#opinie',
      alt: 'Schemat https, host sklep.pl, port 8443, ścieżka /buty/zimowe, pytanie rozmiar=42, fragment opinie, którego serwer nie dostaje.',
      rows: [{ name: 'https', desc: 'schemat: jak rozmawiać', tag: 'getScheme()', tone: 'net' }, { name: 'sklep.pl', desc: 'host: z kim', tag: 'getHost()', tone: 'vio' }, { name: '8443', desc: 'port, a −1, gdy go nie podano', tag: 'getPort()', tone: 'vio' }, { name: '/buty/zimowe', desc: 'ścieżka: co', tag: 'getPath()', tone: 'ok' }, { name: 'rozmiar=42', desc: 'pytanie: szczegóły', tag: 'getQuery()', tone: 'host' }, { name: 'opinie', desc: 'fragment: zostaje w przeglądarce', tag: 'getFragment()', tone: 'no' }], note: 'Serwer dostaje host, ścieżkę i pytanie. Fragmentu nie dostaje.' }] } },
    { naglowek: 'Dobra praktyka: URI -> toURL(), nie new URL(String)', nowyNaglowek: 'Praktyka: tworzenie', tekst: 'Dla adresu wpisanego w kodzie wystarczy `create()`. Dla tekstu od użytkownika użyj konstruktora, bo zmusza do obsługi błędu:', kod: `URI home = URI.create("https://sklep.pl/buty");   // błąd to IllegalArgumentException

try {
    URI fromUser = new URI(text);                 // błąd to URISyntaxException
} catch (URISyntaxException e) {
    show("To nie jest poprawny adres");
}

URL url = home.toURL();                           // tylko gdy starsza metoda wymaga URL` },
    { naglowek: 'Gettery URL i URI — rozbiór na części', nowyNaglowek: 'Praktyka: znaki specjalne', tekst: 'Metody z `Raw` oddają adres bez rozkodowania. Do dzielenia pytania używaj tylko ich:', kod: `URI uri = URI.create("https://a.pl/s?q=buty%26czapki&x=1");

uri.getQuery();     // q=buty&czapki&x=1    podział po & da trzy części
uri.getRawQuery();  // q=buty%26czapki&x=1  podział po & da dwie

String value = URLEncoder.encode("buty & czapki", UTF_8); // buty+%26+czapki
URI search = URI.create("https://a.pl/s?q=" + value);` },
    { naglowek: 'Jak bezpiecznie sparsować i użyć adresu URL', nowyNaglowek: 'Adres względny', tekst: '`resolve()` działa jak kliknięcie linku na stronie. Końcowy ukośnik zmienia wynik:', kod: '', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Jesteś na https://a.pl/kursy/java/ i klikasz link',
      alt: 'testy.html trafia do kursy/java, /testy.html na początek, ../sql do kursy, pełny adres zastępuje wszystko.',
      rows: [{ name: 'testy.html', desc: 'a.pl/kursy/java/testy.html', tag: 'obok', tone: 'ok' }, { name: '/testy.html', desc: 'a.pl/testy.html', tag: 'od początku', tone: 'net' }, { name: '../sql', desc: 'a.pl/kursy/sql', tag: 'poziom wyżej', tone: 'vio' }, { name: 'https://b.pl/x', desc: 'b.pl/x', tag: 'całkiem nowy', tone: 'host' }], note: 'Bez końcowego / pierwszy link dałby a.pl/kursy/testy.html.' }] } },
    { naglowek: 'java.net.URI vs java.net.URL', nowyNaglowek: 'Czemu nie sama klasa URL?', tekst: '`new URL("https://a.pl/x y")` przyjmie spację bez słowa. Porównanie dwóch obiektów `URL` potrafi zapytać DNS, więc jest wolne i zaskakujące. Dlatego konstruktory `URL` są od Javy 20 przestarzałe. Trzymaj adresy jako `URI`, także w zbiorach i mapach.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `HttpRequest.newBuilder(uri)` przyjmuje `URI`.\n- Link aktywacyjny w mailu: imię lub token z `+` bez kodowania psuje się u odbiorcy.\n- Przekierowanie po logowaniu na adres z parametru.\n- Podgląd linku wklejonego na czacie.\n- Ścieżki plików: `path.toUri()`.' },
    { naglowek: 'Pułapka: new URL(String) na niezaufanym tekście', nowyNaglowek: 'Pułapki', tekst: '- `new URI("sklep.pl/buty")` nie ma hosta. To sama ścieżka.\n- `localhost:8080` ma schemat `localhost`.\n- `getHost()` bywa `null`, np. przy podkreśleniu w nazwie.\n- Dwa razy zakodowany tekst: `%20` staje się `%2520`.\n- `https://bank.pl@zly.example` prowadzi do `zly.example`.\n- `https://a.pl` i `https://a.pl/` to dla `equals()` różne adresy.' },
    { naglowek: 'Bezpośrednie użycie new URL(String) na danych od użytkownika', nowyNaglowek: 'Źle: sprawdzanie początku tekstu', tekst: 'Trzy linki przejdą ten test, a prowadzą na obcą stronę:', kod: `if (text.startsWith("https://bank.pl")) {
    redirect(text);
}
// https://bank.pl.zly.example/       host to bank.pl.zly.example
// https://bank.pl@zly.example/       bank.pl to tylko „login”
// https://bank.plus.example/         całkiem inna domena` },
    { naglowek: 'Naprawa: walidacja przez URI przed konwersją', nowyNaglowek: 'Dobrze: sprawdzanie części', tekst: 'Porównaj cały host i schemat z listą dozwolonych:', kod: `static final Set<String> HOSTS = Set.of("bank.pl", "www.bank.pl");

static boolean allowed(String text) {
    try {
        URI uri = new URI(text);
        return "https".equalsIgnoreCase(uri.getScheme())
                && uri.getHost() != null
                && HOSTS.contains(uri.getHost().toLowerCase(Locale.ROOT))
                && uri.getUserInfo() == null;
    } catch (URISyntaxException e) {
        return false;
    }
}` },
    { naglowek: 'Katalog metod: URL i URI', nowyNaglowek: 'Najważniejsze metody', tekst: 'Prawie wszystko robisz klasą `URI`:', kod: `URI.create(text)              // adres z kodu programu
new URI(text)                 // adres od użytkownika
getScheme() getHost() getPort() getPath() getFragment()
getRawQuery() getRawPath()    // bez rozkodowania
resolve("../sql")             // adres względny
normalize()                   // usuwa . oraz ..
toASCIIString()               // polskie litery jako %C5%81
URLEncoder.encode(v, UTF_8)   // jedna wartość w pytaniu
URLDecoder.decode(v, UTF_8)   // i z powrotem` },
    { naglowek: 'Kiedy używać URI, a kiedy URL', nowyNaglowek: 'Kiedy co wybrać?', tekst: '- Sprawdzanie, porównywanie, budowanie: `URI`.\n- Zapytania przez `HttpClient`: `URI`.\n- Stara biblioteka chce `URL`: `uri.toURL()` w ostatniej chwili.\n- Dużo parametrów w Springu: `UriComponentsBuilder`.\n- Plik na dysku: `Path`, a nie adres sklejany z ukośników.' },
    { naglowek: 'Podsumowanie', tekst: 'Adres to schemat, host, port, ścieżka, pytanie i fragment. Rozbieraj go klasą `URI`. Pytanie dziel z `getRawQuery()`, a wartości koduj pojedynczo przez `URLEncoder`. Linki względne łącz przez `resolve()`. Link od użytkownika sprawdzaj po schemacie i całym hoście.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Rozbierz https://sklep.pl:8443/buty?rozmiar=42&kolor=czarny#opinie na schemat, host, port, ścieżkę, pytanie i fragment.', hint: 'URI.create() i metody get…().', solution: imp(URI) + main(`URI uri = URI.create("https://sklep.pl:8443/buty?rozmiar=42&kolor=czarny#opinie");
System.out.println("schemat: " + uri.getScheme()); // https
System.out.println("host: " + uri.getHost()); // sklep.pl
System.out.println("port: " + uri.getPort()); // 8443
System.out.println("ścieżka: " + uri.getPath()); // /buty
System.out.println("pytanie: " + uri.getQuery()); // rozmiar=42&kolor=czarny
System.out.println("fragment: " + uri.getFragment()); // opinie`) },
    2: { prompt: 'Zamień URI na URL. Potem spróbuj tego samego dla „/buty” i „abc://sklep.pl”. Nazwij oba błędy.', hint: 'Brak schematu to IllegalArgumentException, a nieznany to MalformedURLException.', solution: imp(URI, URL, MUE) + main(`for (String text : new String[]{"https://sklep.pl/buty", "/buty", "abc://sklep.pl"}) {
    try {
        URL url = URI.create(text).toURL(); // nie łączy się z siecią
        System.out.println(text + " -> " + url.getClass().getSimpleName()); // URL
    } catch (MalformedURLException e) {
        System.out.println(text + " -> Java nie zna tego protokołu");
    } catch (IllegalArgumentException e) {
        System.out.println(text + " -> brak schematu, to adres względny");
    }
}`) },
    3: { prompt: 'Porównaj getQuery() i getRawQuery() dla ?q=buty%26czapki&strona=2. Policz części po podziale na znaku &.', hint: '%26 to zakodowany znak &, który należy do wartości.', solution: imp(URI) + main(`URI uri = URI.create("https://sklep.pl/szukaj?q=buty%26czapki&strona=2");
System.out.println(uri.getQuery() + " -> części " + uri.getQuery().split("&").length); // 3, źle
System.out.println(uri.getRawQuery() + " -> części " + uri.getRawQuery().split("&").length); // 2, dobrze
// getQuery() nadaje się do pokazania człowiekowi, a nie do rozbierania.`) },
    4: { prompt: 'Napisz withoutFragment(uri), które usuwa część po #. Sprawdź adres z fragmentem i bez niego. Po co to robić przed zapisem linku?', hint: 'Pozostałe części zostaw zakodowane: utnij tekst na znaku #.', solution: imp(URI, SET, 'util.HashSet') + `static URI withoutFragment(URI uri) {
    String text = uri.toString();
    int hash = text.indexOf('#');
    return hash == -1 ? uri : URI.create(text.substring(0, hash));
}

` + main(`Set<URI> pages = new HashSet<>();
for (String text : new String[]{"https://a.pl/kurs#lekcja2", "https://a.pl/kurs#quiz", "https://a.pl/kurs"}) {
    pages.add(withoutFragment(URI.create(text)));
}
System.out.println(pages); // [https://a.pl/kurs]
// Fragment wskazuje miejsce na stronie, więc to wciąż jedna strona do pobrania.`) },
    5: { prompt: 'Napisz port(uri), które zwraca podany port albo domyślny: 80 dla http i 443 dla https. Inny schemat bez portu ma dać błąd.', hint: 'getPort() zwraca −1, gdy portu nie ma.', solution: imp(URI) + `static int port(URI uri) {
    if (uri.getPort() != -1) return uri.getPort();
    return switch (uri.getScheme().toLowerCase()) {
        case "http" -> 80;
        case "https" -> 443;
        default -> throw new IllegalArgumentException("nie znam portu dla " + uri.getScheme());
    };
}

` + main(`for (String text : new String[]{"http://a.pl", "https://a.pl/x", "https://a.pl:8443", "abc://a.pl"}) {
    try {
        System.out.println(text + " -> " + port(URI.create(text))); // 80, 443, 8443
    } catch (IllegalArgumentException e) {
        System.out.println(text + " -> " + e.getMessage());
    }
}`) },
    6: { prompt: 'Sprawdź, dokąd naprawdę prowadzą: https://bank.pl@zly.example/, https://bank.pl.zly.example/ i https://bank.pl/konto. Wypisz host i część przed @.', hint: 'getHost() i getUserInfo().', solution: imp(URI) + main(`for (String text : new String[]{"https://bank.pl@zly.example/", "https://bank.pl.zly.example/", "https://bank.pl/konto"}) {
    URI uri = URI.create(text);
    boolean real = "bank.pl".equalsIgnoreCase(uri.getHost()) && uri.getUserInfo() == null;
    System.out.println(uri.getHost() + ", przed @: " + uri.getUserInfo() + ", bank: " + real);
}
// zly.example i bank.pl, false; bank.pl.zly.example i null, false; bank.pl i null, true
// Wszystkie trzy zaczynają się od „https://bank.pl”.`) },
    7: { prompt: 'Napisz requestTarget(uri): to, co trafia do pierwszej linii HTTP, czyli ścieżka i pytanie. Pusta ścieżka ma dać „/”, a fragment ma zniknąć.', hint: 'getRawPath() i getRawQuery(), bo spacja musi zostać jako %20.', solution: imp(URI) + `static String requestTarget(URI uri) {
    String path = uri.getRawPath().isEmpty() ? "/" : uri.getRawPath();
    return uri.getRawQuery() == null ? path : path + "?" + uri.getRawQuery();
}

` + main(`for (String text : new String[]{"https://a.pl", "https://a.pl/moje%20buty?q=a%26b#opis", "https://a.pl?x=1"}) {
    System.out.println("GET " + requestTarget(URI.create(text)) + " HTTP/1.1");
}
// GET / …, GET /moje%20buty?q=a%26b …, GET /?x=1 …`) },
    8: { prompt: 'Napisz check(tekst), które mówi użytkownikowi, w którym miejscu adres jest zły. Sprawdź spację, klamrę i poprawny adres.', hint: 'URISyntaxException ma getIndex(). Postaw ^ pod złym znakiem.', solution: imp(URI, USE) + `static void check(String text) {
    try {
        new URI(text);
        System.out.println("dobry: " + text);
    } catch (URISyntaxException e) {
        System.out.println("zły:   " + text);
        System.out.println(" ".repeat(7 + e.getIndex()) + "^");
    }
}

` + main(`check("https://a.pl/moje buty"); // ^ pod spacją
check("https://a.pl/{id}"); // ^ pod {
check("https://a.pl/moje%20buty");
// Poprawna składnia nie znaczy, że strona istnieje.`) },
    9: { prompt: 'Sprawdź equals() dla par: różna wielkość liter w hoście, w ścieżce, końcowy ukośnik i port 443. Która para jest równa?', hint: 'URI porównuje zapis. Wielkość liter pomija tylko w schemacie i hoście.', solution: imp(URI) + `static void compare(String a, String b) {
    System.out.println(a + " = " + b + ": " + URI.create(a).equals(URI.create(b)));
}

` + main(`compare("HTTPS://A.PL/x", "https://a.pl/x"); // true
compare("https://a.pl/X", "https://a.pl/x"); // false, ścieżki mogą się różnić
compare("https://a.pl", "https://a.pl/"); // false, choć to ta sama strona
compare("https://a.pl/", "https://a.pl:443/"); // false, choć to ten sam port`) },
    10: { prompt: 'Napisz normal(tekst), które sprowadza adresy tej samej strony do jednej postaci. Połącz sześć zapisów w dwa.', hint: 'Małe litery w schemacie i hoście, bez portu domyślnego, „/” zamiast pustej ścieżki, normalize(), bez fragmentu.', solution: imp(URI, SET, 'util.LinkedHashSet', 'util.Locale') + `static URI normal(String text) {
    URI uri = URI.create(text).normalize();
    String scheme = uri.getScheme().toLowerCase(Locale.ROOT);
    int port = uri.getPort();
    boolean usual = port == -1 || (scheme.equals("https") && port == 443) || (scheme.equals("http") && port == 80);
    String path = uri.getRawPath().isEmpty() ? "/" : uri.getRawPath();
    return URI.create(scheme + "://" + uri.getHost().toLowerCase(Locale.ROOT) + (usual ? "" : ":" + port)
            + path + (uri.getRawQuery() == null ? "" : "?" + uri.getRawQuery()));
}

` + main(`Set<URI> pages = new LinkedHashSet<>();
for (String text : new String[]{"https://a.pl", "HTTPS://A.PL/", "https://a.pl:443/#start",
        "https://a.pl/x/../buty", "https://a.pl/./buty", "https://a.pl/buty#opis"}) {
    pages.add(normal(text));
}
System.out.println(pages); // [https://a.pl/, https://a.pl/buty]
// http i https zostają osobno. Końcowego ukośnika w /buty/ też nie usuwaj: to może być inna strona.`) },
    11: { prompt: 'Rozbierz pytanie ?q=buty+zimowe&tag=skóra&tag=czarne&promo&&x=a%3Db na mapę nazwa → lista wartości.', hint: 'Podziel getRawQuery() po &, potem split("=", 2), na końcu rozkoduj.', solution: imp(...P_IMP) + PARSE + main(`URI uri = URI.create("https://a.pl/s?q=buty+zimowe&tag=sk%C3%B3ra&tag=czarne&promo&&x=a%3Db");
System.out.println(params(uri)); // {q=[buty zimowe], tag=[skóra, czarne], promo=[], x=[a=b]}
System.out.println("promo jest: " + params(uri).containsKey("promo")); // true, z pustą wartością
System.out.println(params(URI.create("https://a.pl/s"))); // {}`) },
    12: { prompt: 'Zbuduj adres konstruktorem URI z części: https, sklep.pl, „/moje buty”, „q=a b”. Pokaż, co się stanie, gdy podasz ścieżkę już zakodowaną.', hint: 'Konstruktor wieloczęściowy sam koduje i zamienia % na %25.', solution: imp(URI, USE) + main(`System.out.println(new URI("https", "sklep.pl", "/moje buty", "q=a b", null));
// https://sklep.pl/moje%20buty?q=a%20b
System.out.println(new URI("https", "sklep.pl", "/moje%20buty", null));
// https://sklep.pl/moje%2520buty, zakodowane dwa razy
System.out.println(new URI("https", "sklep.pl", "/s", "q=buty&czapki", null).getRawQuery());
// q=buty&czapki: nie wie, że & należy do wartości, więc wartości koduj sam`, 'URISyntaxException') },
    13: { prompt: 'Napisz fix(tekst) dla pola „adres strony”: usuń spacje z brzegów i dopisz https://, gdy brak schematu. Sprawdź „ sklep.pl/buty ”, „localhost:8080” i „http://a.pl”.', hint: 'Szukaj „://”. Samo getScheme() dla localhost:8080 zwróci „localhost”.', solution: imp(URI) + `static URI fix(String text) {
    String clean = text.strip();
    return URI.create(clean.contains("://") ? clean : "https://" + clean);
}

` + main(`System.out.println("bez naprawy: host " + URI.create("sklep.pl/buty").getHost()
        + ", schemat " + URI.create("localhost:8080").getScheme()); // null, localhost
for (String text : new String[]{" sklep.pl/buty ", "localhost:8080", "http://a.pl"}) {
    URI uri = fix(text);
    System.out.println(uri + " -> host " + uri.getHost() + ", port " + uri.getPort());
}
// https://sklep.pl/buty, https://localhost:8080 i http://a.pl bez zmian`) },
    14: { prompt: 'Policz adresy według schematu. Na liście są http, HTTPS, mailto, plik i adres względny. Wielkość liter nie ma znaczenia.', hint: 'getScheme() dla adresu względnego to null.', solution: imp(URI, LI, MAP, TM, 'util.Locale') + main(`Map<String, Integer> counts = new TreeMap<>();
for (String text : List.of("https://a.pl", "HTTPS://b.pl", "http://c.pl", "mailto:ala@a.pl", "file:///C:/dane.txt", "/buty")) {
    String scheme = URI.create(text).getScheme();
    counts.merge(scheme == null ? "(względny)" : scheme.toLowerCase(Locale.ROOT), 1, Integer::sum);
}
System.out.println(counts); // {(względny)=1, file=1, http=1, https=2, mailto=1}`) },
    15: { prompt: 'Podziel ścieżkę /pliki/a%2Fb/raport%20maj na części. Pokaż, czemu trzeba dzielić przed rozkodowaniem.', hint: '%2F to ukośnik należący do nazwy.', solution: imp(URI, UD, SC, LI, AL) + `static List<String> segments(URI uri) {
    List<String> result = new ArrayList<>();
    for (String part : uri.getRawPath().split("/")) {
        // plus w ścieżce to zwykły plus, a URLDecoder zrobiłby z niego spację
        if (!part.isEmpty()) result.add(URLDecoder.decode(part.replace("+", "%2B"), StandardCharsets.UTF_8));
    }
    return result;
}

` + main(`URI uri = URI.create("https://a.pl/pliki/a%2Fb/raport%20maj");
System.out.println(segments(uri)); // [pliki, a/b, raport maj]
System.out.println(List.of(uri.getPath().split("/"))); // [, pliki, a, b, raport maj], o jedną część za dużo
System.out.println(segments(URI.create("https://a.pl/c++"))); // [c++]`) },
    16: { prompt: 'Porównaj, co mówią URI i URL o adresie https://ala:tajne@a.pl/x?y=1#z. Które metody nazywają się inaczej? Wypisz też adres bez hasła do logu.', hint: 'getScheme/getProtocol, getFragment/getRef.', solution: imp(URI, URL, MUE) + `static String forLog(URI uri) {
    String login = uri.getRawUserInfo();
    return login == null ? uri.toString() : uri.toString().replace(login + "@", "***@");
}

` + main(`URI uri = URI.create("https://ala:tajne@a.pl/x?y=1#z");
URL url = uri.toURL();
System.out.println(uri.getScheme() + " = " + url.getProtocol()); // https
System.out.println(uri.getFragment() + " = " + url.getRef()); // z
System.out.println(uri.getPort() + ", domyślny " + url.getDefaultPort()); // -1, 443: tylko URL zna domyślny
System.out.println(url.getFile()); // /x?y=1
System.out.println(forLog(uri)); // https://***@a.pl/x?y=1#z`, 'MalformedURLException') },
    17: { prompt: 'Napisz sameOrigin(a, b): ten sam schemat, host i port. Przeglądarka używa tej reguły, by oddzielić strony od siebie. Sprawdź pięć par.', hint: 'Port domyślny policz jak podany. Subdomena to inny host.', solution: imp(URI) + `static int port(URI uri) {
    return uri.getPort() != -1 ? uri.getPort() : uri.getScheme().equalsIgnoreCase("https") ? 443 : 80;
}

static boolean sameOrigin(String first, String second) {
    URI a = URI.create(first), b = URI.create(second);
    return a.getScheme().equalsIgnoreCase(b.getScheme())
            && a.getHost().equalsIgnoreCase(b.getHost())
            && port(a) == port(b);
}

` + main(`String page = "https://sklep.pl/buty";
System.out.println(sameOrigin(page, "https://sklep.pl:443/koszyk")); // true
System.out.println(sameOrigin(page, "https://SKLEP.pl")); // true
System.out.println(sameOrigin(page, "http://sklep.pl/buty")); // false, inny schemat i port
System.out.println(sameOrigin(page, "https://api.sklep.pl/buty")); // false, inny host
System.out.println(sameOrigin(page, "https://sklep.pl:8443/buty")); // false, inny port`) },
    18: { prompt: 'Utwórz rekord Link(host, port, path), który sam sprawdza dane: tylko http i https, host obowiązkowy. Sprawdź dobry adres, mailto i „sklep.pl”.', hint: 'Metoda statyczna parse(tekst). Każdy błąd ma dać jeden rodzaj wyjątku.', solution: imp(URI) + `record Link(String host, int port, String path) {
    static Link parse(String text) {
        URI uri = URI.create(text); // zła składnia też da IllegalArgumentException
        String scheme = uri.getScheme();
        if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
            throw new IllegalArgumentException("tylko http i https");
        }
        if (uri.getHost() == null) throw new IllegalArgumentException("brak hosta");
        int port = uri.getPort() != -1 ? uri.getPort() : scheme.equalsIgnoreCase("https") ? 443 : 80;
        return new Link(uri.getHost(), port, uri.getPath().isEmpty() ? "/" : uri.getPath());
    }
}

` + main(`for (String text : new String[]{"https://sklep.pl", "mailto:ala@sklep.pl", "sklep.pl", "https:///buty"}) {
    try {
        System.out.println(Link.parse(text)); // Link[host=sklep.pl, port=443, path=/]
    } catch (IllegalArgumentException e) {
        System.out.println(text + ": " + e.getMessage());
    }
}`) },
    19: { prompt: 'Zmień jeden parametr w adresie, np. stronę 2 na 3, i zostaw resztę wraz z powtórzonymi tagami. Dodaj parametr, gdy go nie było.', hint: 'Rozbierz do mapy list, podmień listę i zbuduj pytanie od nowa.', solution: imp(...P_IMP, UE, 'util.StringJoiner') + PARSE + ENC + `static URI with(URI uri, String name, String value) {
    Map<String, List<String>> params = params(uri);
    params.put(name, List.of(value));
    StringJoiner query = new StringJoiner("&");
    params.forEach((key, values) -> values.forEach(v -> query.add(encode(key) + "=" + encode(v))));
    String text = uri.toString();
    int end = text.indexOf('?'); // dla uproszczenia adres bez fragmentu
    return URI.create((end == -1 ? text : text.substring(0, end)) + "?" + query);
}

` + main(`URI page = URI.create("https://a.pl/s?tag=java&tag=web&strona=2");
System.out.println(with(page, "strona", "3")); // …?tag=java&tag=web&strona=3
System.out.println(with(page, "q", "a & b")); // …&strona=2&q=a%20%26%20b
System.out.println(with(URI.create("https://a.pl/s"), "strona", "1")); // …/s?strona=1`) },
    20: { prompt: 'Podziel wklejone linki na dobre i złe. Zły to zła składnia, brak hosta albo schemat inny niż http(s). Przy złym podaj powód.', hint: 'Podkreślenie w nazwie hosta przejdzie składnię, ale getHost() zwróci null.', solution: imp(URI, USE, LI) + `static String problem(String text) {
    try {
        URI uri = new URI(text);
        if (uri.getScheme() == null) return "brak schematu";
        if (!uri.getScheme().matches("(?i)https?")) return "schemat " + uri.getScheme();
        if (uri.getHost() == null) return "brak poprawnego hosta";
        return null;
    } catch (URISyntaxException e) {
        return "zły znak na pozycji " + e.getIndex();
    }
}

` + main(`for (String text : List.of("https://ok.pl", "https://a.pl/x y", "javascript:alert(1)", "sklep.pl", "http://moj_serwer/x")) {
    String problem = problem(text);
    System.out.println((problem == null ? "DOBRY " : "ZŁY   ") + text + (problem == null ? "" : ": " + problem));
}
// Link javascript: wstawiony na stronę uruchomiłby cudzy kod, dlatego schemat sprawdzaj zawsze.`) },
    21: { prompt: 'Zbuduj pytanie z mapy: q → „buty & czapki”, miasto → „Łódź”, rabat → „50%”. Potem rozbierz je z powrotem i porównaj mapy.', hint: 'Koduj nazwy i wartości osobno, a & i = dopisz sam.', solution: imp(...P_IMP, UE, 'util.stream.Collectors') + PARSE + `static String query(Map<String, String> values) {
    return values.entrySet().stream()
            .map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8) + "="
                    + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8))
            .collect(Collectors.joining("&"));
}

` + main(`Map<String, String> values = new LinkedHashMap<>();
values.put("q", "buty & czapki");
values.put("miasto", "Łódź");
values.put("rabat", "50%");
URI uri = URI.create("https://a.pl/s?" + query(values));
System.out.println(uri.getRawQuery()); // q=buty+%26+czapki&miasto=%C5%81%C3%B3d%C5%BA&rabat=50%25
Map<String, List<String>> back = params(uri);
System.out.println("bez strat: " + values.entrySet().stream()
        .allMatch(e -> back.get(e.getKey()).equals(List.of(e.getValue())))); // true`) },
    22: { prompt: 'Token z linku w mailu to „a+b/c=”. Pokaż, co odczyta serwer, gdy wkleisz go bez kodowania, a co po URLEncoder.', hint: 'Plus w pytaniu oznacza spację.', solution: imp(...P_IMP, UE) + PARSE + main(`String token = "a+b/c=";
URI bad = URI.create("https://a.pl/aktywuj?token=" + token);
URI good = URI.create("https://a.pl/aktywuj?token=" + URLEncoder.encode(token, StandardCharsets.UTF_8));
System.out.println("źle: [" + params(bad).get("token").get(0) + "]"); // [a b/c=], „zły token”
System.out.println("dobrze: [" + params(good).get("token").get(0) + "]"); // [a+b/c=]
System.out.println(good); // …?token=a%2Bb%2Fc%3D
// Taki błąd trafia tylko na tokeny z plusem, więc zdarza się „czasem”. Pomaga Base64.getUrlEncoder().`) },
    23: { prompt: 'Dopasuj ścieżkę /klienci/42/zamowienia/7 do wzorca /klienci/{id}/zamowienia/{nr}. Zwróć wartości, a przy braku dopasowania null.', hint: 'Porównaj liczbę części. Część w klamrach pasuje do wszystkiego poza pustą.', solution: imp(MAP, LHM) + `static Map<String, String> match(String pattern, String path) {
    String[] expected = pattern.split("/"), actual = path.split("/", -1);
    if (expected.length != actual.length) return null;
    Map<String, String> values = new LinkedHashMap<>();
    for (int i = 0; i < expected.length; i++) {
        String part = expected[i];
        if (part.startsWith("{") && part.endsWith("}")) {
            if (actual[i].isEmpty()) return null;
            values.put(part.substring(1, part.length() - 1), actual[i]);
        } else if (!part.equals(actual[i])) {
            return null;
        }
    }
    return values;
}

` + main(`String pattern = "/klienci/{id}/zamowienia/{nr}";
System.out.println(match(pattern, "/klienci/42/zamowienia/7")); // {id=42, nr=7}
System.out.println(match(pattern, "/klienci/42/faktury/7")); // null
System.out.println(match(pattern, "/klienci//zamowienia/7")); // null
System.out.println(match(pattern, "/klienci/42")); // null
// Tak w uproszczeniu działa @GetMapping("/klienci/{id}") w Springu.`) },
    24: { prompt: 'Ze strony https://a.pl/kursy/java/ zbierz linki: „testy.html”, „/kontakt”, „../sql/”, „?strona=2”, „//cdn.pl/logo.png”, „#gora”. Zamień je na pełne.', hint: 'base.resolve(link). Powtórz pierwszy link bez końcowego ukośnika w bazie.', solution: imp(URI, LI) + main(`URI base = URI.create("https://a.pl/kursy/java/");
for (String link : List.of("testy.html", "/kontakt", "../sql/", "?strona=2", "//cdn.pl/logo.png", "#gora")) {
    System.out.println(link + " -> " + base.resolve(link));
}
System.out.println("bez ukośnika: " + URI.create("https://a.pl/kursy/java").resolve("testy.html"));
// https://a.pl/kursy/testy.html, bo „java” potraktowano jak nazwę pliku`) },
    25: { prompt: 'Użytkownik podaje plik do pobrania, np. „raport.pdf” lub „../../hasla.txt”. Połącz go z adresem folderu i odrzuć wyjście poza folder.', hint: 'resolve(), normalize(), potem sprawdź początek ścieżki. Uważaj na %2e%2e.', solution: imp(URI) + `static final URI FOLDER = URI.create("https://a.pl/pliki/");

static URI file(String name) {
    if (!name.matches("[A-Za-z0-9._-]+") || name.startsWith(".")) { // lista dozwolonych znaków
        throw new IllegalArgumentException("zła nazwa: " + name);
    }
    URI result = FOLDER.resolve(name).normalize();
    if (!result.getPath().startsWith(FOLDER.getPath())) throw new IllegalArgumentException("poza folderem");
    return result;
}

` + main(`System.out.println("bez kontroli: " + FOLDER.resolve("../../hasla.txt")); // wychodzi poza /pliki/
System.out.println("normalize() nie rusza: " + URI.create("https://a.pl/pliki/%2e%2e/x").normalize());
for (String name : new String[]{"raport.pdf", "../../hasla.txt", "%2e%2e%2fhasla.txt", "https://zly.example/x"}) {
    try {
        System.out.println(file(name)); // tylko raport.pdf
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`) },
    26: { prompt: 'Napisz klasę Address do budowania adresu: path() dodaje część ścieżki, param() parametr. Wartości mają być same zakodowane.', hint: 'Każda metoda zwraca this. W ścieżce spacja to %20, a / w wartości to %2F.', solution: imp(URI, UE, SC, 'util.StringJoiner') + ENC + `static class Address {
    private final StringBuilder start;
    private final StringJoiner query = new StringJoiner("&", "?", "").setEmptyValue("");

    Address(String server) {
        start = new StringBuilder(server);
    }

    Address path(String part) {
        start.append('/').append(encode(part));
        return this;
    }

    Address param(String name, Object value) {
        query.add(encode(name) + "=" + encode(String.valueOf(value)));
        return this;
    }

    URI build() {
        return URI.create(start.toString() + query);
    }
}

` + main(`System.out.println(new Address("https://a.pl").path("pliki").path("raport 1/2").param("rok", 2026).param("q", "a&b").build());
// https://a.pl/pliki/raport%201%2F2?rok=2026&q=a%26b
System.out.println(new Address("https://a.pl").path("start").build()); // https://a.pl/start`) },
    27: { prompt: 'Pogrupuj linki według hosta, od największej grupy. Pomiń adresy bez hosta i policz je osobno. „WWW.A.pl” i „a.pl” potraktuj jako jeden.', hint: 'Zamień na małe litery i usuń początkowe „www.”.', solution: imp(URI, LI, MAP, 'util.HashMap', 'util.Locale') + main(`Map<String, Integer> counts = new HashMap<>();
int skipped = 0;
for (String text : List.of("https://a.pl/x", "https://WWW.A.pl/y", "https://b.pl", "mailto:ala@a.pl", "https://a.pl/z", "/buty")) {
    String host = URI.create(text).getHost();
    if (host == null) {
        skipped++;
        continue;
    }
    host = host.toLowerCase(Locale.ROOT);
    counts.merge(host.startsWith("www.") ? host.substring(4) : host, 1, Integer::sum);
}
counts.entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
        .forEach(e -> System.out.println(e.getKey() + ": " + e.getValue())); // a.pl: 3, b.pl: 1
System.out.println("bez hosta: " + skipped); // 2`) },
    28: { prompt: 'Zamień ścieżkę pliku „moje dane/ąę.txt” na adres i z powrotem. Porównaj ze sklejeniem „file://” + ścieżka.', hint: 'path.toUri() i Path.of(uri).', solution: imp(URI, 'nio.file.Path') + main(`Path file = Path.of("moje dane", "ąę.txt").toAbsolutePath();
URI uri = file.toUri();
System.out.println(uri.getScheme()); // file
System.out.println(uri.toString().endsWith("moje%20dane/ąę.txt")); // true
System.out.println(uri.toASCIIString().endsWith("moje%20dane/%C4%85%C4%99.txt")); // true, same znaki ASCII
System.out.println("ta sama ścieżka: " + Path.of(uri).equals(file)); // true
try {
    URI.create("file://" + file);
} catch (IllegalArgumentException e) {
    System.out.println("sklejanie: zły adres"); // spacja, a w Windows także ukośniki \\\\
}`) },
    29: { prompt: 'Po logowaniu wracasz na adres z parametru „powrot”. Dopuść tylko ścieżki własnego serwisu. Sprawdź „/koszyk”, „https://zly.example”, „//zly.example” i „/\\\\zly.example”.', hint: 'Adres po resolve() musi mieć nadal ten sam schemat i host.', solution: imp(URI, USE) + `static final URI HOME = URI.create("https://sklep.pl/");

static URI backTo(String text) {
    try {
        URI target = HOME.resolve(new URI(text));
        boolean ours = HOME.getScheme().equals(target.getScheme())
                && HOME.getRawAuthority().equals(target.getRawAuthority()); // razem z portem i częścią przed @
        return ours ? target : HOME;
    } catch (URISyntaxException e) {
        return HOME; // np. odwrotny ukośnik, który przeglądarka czyta jak zwykły
    }
}

` + main(`for (String text : new String[]{"/koszyk", "https://zly.example", "//zly.example", "/\\\\zly.example", "javascript:x"}) {
    System.out.println(text + " -> " + backTo(text));
}
// Tylko /koszyk prowadzi dalej. Reszta wraca na stronę główną.`) },
    30: { prompt: 'Napisz raport o liście linków: ile https i http, ile z portem niestandardowym, ile z hasłem w adresie, które są duplikatami i które popsute.', hint: 'Połącz sprawdzanie składni, port domyślny i porównanie po usunięciu fragmentu.', solution: imp(URI, USE, LI, AL, SET, 'util.HashSet') + main(`List<String> links = List.of("https://a.pl/x", "https://a.pl/x#opis", "http://b.pl:8080/", "https://ala:tajne@c.pl/",
        "https://d.pl:443/", "https://zle adresy.pl", "http://b.pl/?q=1");
int secure = 0, plain = 0, oddPort = 0, password = 0;
Set<String> seen = new HashSet<>();
List<String> repeated = new ArrayList<>(), broken = new ArrayList<>();
for (String text : links) {
    try {
        URI uri = new URI(text);
        boolean https = "https".equalsIgnoreCase(uri.getScheme());
        if (https) secure++; else plain++;
        if (uri.getPort() != -1 && uri.getPort() != (https ? 443 : 80)) oddPort++;
        if (uri.getUserInfo() != null) password++;
        if (!seen.add(text.split("#")[0])) repeated.add(text);
    } catch (URISyntaxException e) {
        broken.add(text);
    }
}
System.out.println("https " + secure + ", http " + plain); // 4 i 2
System.out.println("inny port: " + oddPort + ", hasło w adresie: " + password); // 1 i 1
System.out.println("powtórzone: " + repeated); // [https://a.pl/x#opis]
System.out.println("popsute: " + broken); // [https://zle adresy.pl]`) },
  },
  quiz: {
    1: Q('D', 'Która część to fragment w https://sklep.pl/buty?rozmiar=42#opinie?', ['sklep.pl', '/buty', 'rozmiar=42', 'opinie'], 'Fragment stoi po #. Wskazuje miejsce na stronie i zostaje w przeglądarce.'),
    2: Q('A', 'Co zwraca getPort(), gdy w adresie nie ma portu?', ['-1', '80', '0', '443 dla każdego adresu, także http'], 'Domyślny port ustal sam: 80 dla http i 443 dla https. Klasa URL ma do tego getDefaultPort().'),
    3: Q('C', 'Czym w Javie różni się URI od URL?', ['URI działa tylko z https', 'URL to nowsza wersja URI', 'URI rozbiera adres, a URL umie się też połączyć', 'URI jest dla plików, a URL dla stron i zdjęć'], 'Do pracy z adresem używaj URI. Na URL zamień dopiero wtedy, gdy wymaga tego inna metoda.'),
    4: Q('D', 'Czemu lepiej new URI(text) niż new URL(text)?', ['Bo URI jest krótsze', 'Bo URI od razu sprawdza, czy strona istnieje', 'Bo URL działa tylko w Windows', 'Bo URI wykryje złą składnię'], 'new URL() przyjmie np. spację w ścieżce. Od Javy 20 jego konstruktory są przestarzałe.'),
    5: Q('C', 'Co zwraca getQuery(), gdy w adresie nie ma „?”?', ['Pusty tekst', '-1', 'null', 'Wyjątek o braku parametrów'], 'Pusty tekst dostaniesz dla adresu ze znakiem „?” na końcu. Sprawdzaj null przed split().'),
    6: Q('C', 'Czy URI samo zamieni pytanie na mapę parametrów?', ['Tak, metodą getParams()', 'Tak, ale tylko dla https', 'Nie, trzeba to zrobić samemu', 'Nie, bo adres może mieć jeden parametr'], 'W Springu robi to za Ciebie @RequestParam. W czystej Javie dzielisz getRawQuery().'),
    7: Q('B', 'Do czego służy base.resolve("../sql")?', ['Do usunięcia adresu', 'Do połączenia adresu z linkiem względnym', 'Do pytania DNS o adres IP', 'Do sprawdzenia, czy strona ../sql działa'], 'Działa jak kliknięcie linku na stronie. Z siecią się nie łączy.'),
    8: Q('A', 'Co robi normalize()?', ['Usuwa ze ścieżki „.” i „..”', 'Zamienia wszystko na małe litery', 'Dopisuje brakujący port', 'Koduje spacje i polskie litery w całym adresie'], '/a/b/../c staje się /a/c. Zapisu %2e%2e nie ruszy.'),
    9: Q('C', 'Do czego służy URLEncoder.encode()?', ['Do kodowania całego adresu', 'Do szyfrowania haseł', 'Do kodowania jednej wartości parametru', 'Do zmiany http na bezpieczne https'], 'Dla całego adresu zakodowałby też „://” i „/”. Koduj osobno każdą wartość.'),
    10: Q('B', 'Co wypisze:', ['ala@a.pl', 'a.pl', 'ala', 'a.pl:8443'], 'Część przed @ to nazwa użytkownika, a port zwraca osobna metoda.', U('https://ala@a.pl:8443/x', 'uri.getHost()')),
    11: Q('B', 'Co mówi schemat, np. https?', ['Jaki jest kraj strony', 'Jakim protokołem rozmawiać', 'Jak długa jest ścieżka', 'Który katalog serwera otworzyć na początku'], 'Inne przykłady: http, file, mailto. Po schemacie stoi dwukropek.'),
    12: Q('C', 'Co wypisze:', ['http', '/', 'sklep.pl', 'sklep.pl/buty'], 'Host kończy się przed pierwszym ukośnikiem ścieżki.', U('http://sklep.pl/buty', 'uri.getHost()')),
    13: Q('B', 'Co wypisze:', ['443', '-1', '0', 'null'], 'Portu nie podano. Klasa URI nie zna portów domyślnych.', U('https://sklep.pl/buty', 'uri.getPort()')),
    14: Q('D', 'Co wypisze:', ['buty', '/buty?x=1', 'null', '/buty'], 'Ścieżka kończy się przed znakiem zapytania i zachowuje początkowy ukośnik.', U('https://sklep.pl/buty?x=1', 'uri.getPath()')),
    15: Q('D', 'Co oddziela kolejne parametry w pytaniu?', ['Przecinek', 'Ukośnik', 'Znak ?', 'Znak &'], 'Znak ? stoi tylko raz, na początku pytania. Nazwę od wartości oddziela =.'),
    16: Q('B', 'Czy serwer dowie się, co było po znaku #?', ['Tak, w nagłówku Host', 'Nie, przeglądarka tego nie wysyła', 'Tak, razem z pytaniem', 'Tylko gdy strona korzysta z https'], 'Dlatego w logach serwera nie zobaczysz, którą sekcję ktoś otworzył.'),
    17: Q('C', 'mailto:ala@sklep.pl to:', ['Błędny adres', 'Adres strony', 'URI bez hosta', 'URL z portem poczty równym 25'], 'getHost() i getPath() zwracają tu null. Zawsze sprawdzaj to przed użyciem.'),
    18: Q('D', 'Kiedy new URI(text) rzuca URISyntaxException?', ['Gdy strona nie istnieje', 'Gdy serwer nie odpowiada', 'Gdy adres nie ma https', 'Gdy tekst ma niedozwolony znak'], 'Np. spację lub klamrę. O istnieniu strony klasa URI nic nie wie.'),
    19: Q('C', 'Co wypisze:', ['-1', '80', '443', '0'], 'Klasa URL zna domyślny port protokołu, nawet gdy w adresie go nie ma.', M('', 'URL url = URI.create("https://a.pl/").toURL();\nSystem.out.println(url.getDefaultPort());')),
    20: Q('D', 'Co wypisze:', ['a.pl', '8443', 'https://a.pl', 'a.pl:8443'], 'Authority to host razem z portem i ewentualną częścią przed @.', U('https://a.pl:8443/x', 'uri.getAuthority()')),
    21: Q('B', 'Co z adresu https://a.pl/s?q=1#x trafia do pierwszej linii żądania HTTP?', ['Cały adres', '/s?q=1', '/s?q=1#x', 'a.pl i numer portu serwera'], 'Host idzie w osobnym nagłówku, a fragment nie idzie wcale.'),
    22: Q('A', 'Co wypisze:', ['https://a.pl/kursy/testy.html', 'https://a.pl/kursy/java/testy.html', 'https://a.pl/testy.html', 'testy.html'], 'Bez końcowego ukośnika „java” jest traktowane jak plik i zostaje zastąpione.', U('https://a.pl/kursy/java', 'uri.resolve("testy.html")')),
    23: Q('A', 'Co wypisze:', ['https://a.pl/kursy/java/testy.html', 'https://a.pl/kursy/testy.html', 'https://a.pl/testy.html', 'wyjątek'], 'Ukośnik na końcu mówi „jesteśmy w folderze java”, więc link trafia do niego.', U('https://a.pl/kursy/java/', 'uri.resolve("testy.html")')),
    24: Q('C', 'Co wypisze:', ['https://a.pl/kursy/java/x', 'https://a.pl/kursy/x', 'https://a.pl/x', '/x'], 'Ukośnik na początku linku oznacza: licz od początku serwisu.', U('https://a.pl/kursy/java/', 'uri.resolve("/x")')),
    25: Q('B', 'Co wypisze:', ['https://a.pl//b.pl/x', 'https://b.pl/x', 'https://a.pl/x', '//b.pl/x'], 'Dwa ukośniki podają nowy host, a schemat zostaje. Tak ktoś może uciec na obcą stronę.', U('https://a.pl/', 'uri.resolve("//b.pl/x")')),
    26: Q('D', 'Co wypisze:', ['/a/b/../c', '/a/b/c', '/c', '/a/c'], 'Dwie kropki kasują poprzednią część, czyli b.', U('https://a.pl/a/b/../c', 'uri.normalize().getPath()')),
    27: Q('C', 'Co wypisze:', ['sklep.pl', 'wyjątek', 'null', '/buty'], 'Bez „https://” cały tekst jest zwykłą ścieżką, więc hosta nie ma.', U('sklep.pl/buty', 'uri.getHost()')),
    28: Q('B', 'Co wypisze:', ['http', 'localhost', 'null', '8080'], 'Tekst przed pierwszym dwukropkiem wygląda jak schemat. Host byłby tu null.', U('localhost:8080', 'uri.getScheme()')),
    29: Q('C', 'Użytkownik wpisał „sklep.pl”. Co zrobić, by dostać host?', ['Zadać pytanie DNS', 'Odwrócić tekst', 'Dopisać https:// na początku', 'Użyć URL, bo sam odgadnie brakujący schemat'], 'Dopiero po „//” zaczyna się host. new URL("sklep.pl") rzuci wyjątek.'),
    30: Q('D', 'Dokąd prowadzi https://bank.pl@zly.example/?', ['Do bank.pl', 'Do obu stron', 'Donikąd, bo adres jest błędny', 'Do zly.example'], 'Wszystko przed @ to nazwa użytkownika. To popularna sztuczka w fałszywych linkach.'),
    31: Q('D', 'Co wypisze:', ['bank.pl', 'pl', 'https', 'zly.example'], 'Właścicielem jest końcówka nazwy. Reszta to jej subdomeny lub login przed @.', U('https://bank.pl@zly.example/konto', 'uri.getHost()')),
    32: Q('D', 'text.startsWith("https://bank.pl") ma wpuszczać tylko linki banku. Co przejdzie mimo to?', ['http://bank.pl', 'https://www.bank.pl', 'bank.pl', 'https://bank.pl.zly.example'], 'Porównuj cały getHost() z listą dozwolonych, a nie początek tekstu.'),
    33: Q('A', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'Host to bank.pl.zly.example, więc nie jest równy bank.pl.', U('https://bank.pl.zly.example/', '"bank.pl".equals(uri.getHost())')),
    34: Q('A', 'Dopuszczasz subdomeny przez host.endsWith("sklep.pl"). Co przepuścisz przypadkiem?', ['zlysklep.pl', 'api.sklep.pl', 'sklep.pl.com', 'www.sklep.pl, choć to zupełnie obca strona'], 'Sprawdzaj równość z „sklep.pl” albo końcówkę „.sklep.pl” z kropką.'),
    35: Q('D', 'Strona wyświetla link podany przez użytkownika. Który schemat jest groźny?', ['https', 'http', 'mailto', 'javascript'], 'Kliknięcie uruchomi cudzy kod na Twojej stronie. Dopuść tylko http i https.'),
    36: Q('D', 'Po logowaniu serwis przekierowuje pod adres z parametru ?powrot=. Co może pójść źle?', ['Adres będzie za krótki', 'Logowanie się cofnie', 'Przeglądarka usunie ten parametr', 'Ktoś poda adres fałszywej strony'], 'Link zaczyna się od prawdziwego serwisu, więc wygląda wiarygodnie. Dopuść tylko własne adresy.'),
    37: Q('B', 'Serwer pobiera stronę z linku od użytkownika. Czemu groźny jest http://localhost:8080/admin?', ['Bo ma port', 'Bo serwer zapyta sam siebie', 'Bo localhost wymaga hasła', 'Bo strona otworzy się na komputerze użytkownika'], 'To SSRF: obcy zagląda do usług dostępnych tylko od środka. Blokuj adresy wewnętrzne.'),
    38: Q('D', 'Co wypisze:', ['q=a&b', '2', 'a', 'q=a%26b'], 'Wersja Raw zostawia zakodowane znaki, więc & z wartości nie pomyli się z separatorem.', U('https://a.pl/s?q=a%26b', 'uri.getRawQuery()')),
    39: Q('B', 'Co wypisze:', ['2', '3', '1', '4'], 'getQuery() rozkodowało %26 na &, więc podział wyszedł zły. Użyj getRawQuery().', U('https://a.pl/s?q=a%26b&x=1', 'uri.getQuery().split("&").length')),
    40: Q('A', 'W jakiej kolejności czytać parametry?', ['Podzielić, potem rozkodować', 'Rozkodować, potem podzielić', 'Zakodować, potem podzielić', 'Rozkodować dwa razy, a potem podzielić po spacji'], 'Po rozkodowaniu nie wiadomo, które & były separatorem.'),
    41: Q('B', 'Co wypisze:', ['buty%20zimowe', 'buty+zimowe', 'buty zimowe', 'buty-zimowe'], 'URLEncoder koduje jak formularz, a tam spacja to plus.', M('', 'System.out.println(URLEncoder.encode("buty zimowe", StandardCharsets.UTF_8));')),
    42: Q('A', 'Co wypisze:', ['a b', 'a+b', 'a%20b', 'ab'], 'Zwykły plus w pytaniu oznacza spację. Prawdziwy plus zapisuje się jako %2B.', M('', 'System.out.println(URLDecoder.decode("a+b", StandardCharsets.UTF_8));')),
    43: Q('C', 'Link aktywacyjny działa dla większości, a czasem „zły token”. Token bywa z plusem. Co zawiodło?', ['Długość adresu', 'Serwer poczty', 'Brak kodowania tokenu', 'Przeglądarka usuwa tokeny ze względów bezpieczeństwa'], 'Plus zamienił się w spację. Zakoduj wartość albo twórz tokeny bez znaków specjalnych.'),
    44: Q('A', 'W adresie widzisz moje%2520buty. Co się stało?', ['Tekst zakodowano dwa razy', 'Plik ma 2520 bajtów', 'Serwer dodał numer', 'Spacja była szersza niż zwykle, więc ma dłuższy kod'], 'Najpierw spacja dała %20, potem % dało %25. Koduj raz, w jednym miejscu.'),
    45: Q('C', 'Co wypisze:', ['/a b', '/a%20b', '/a%2520b', 'wyjątek'], 'Konstruktor z częściami sam koduje, więc znak % zamienił na %25.', M('', 'URI uri = new URI("https", "a.pl", "/a%20b", null);\nSystem.out.println(uri.getRawPath());')),
    46: Q('B', 'Co wypisze:', ['/moje buty', '/moje%20buty', '/moje+buty', 'wyjątek'], 'Konstruktor z częściami dostaje zwykły tekst i sam koduje spację.', M('', 'URI uri = new URI("https", "a.pl", "/moje buty", null);\nSystem.out.println(uri.getRawPath());')),
    47: Q('B', 'Czym jest spacja w ścieżce adresu?', ['Zawsze +', '%20', '&nbsp;', 'Podkreśleniem, które serwer sam zamieni'], 'Plus oznacza spację tylko w pytaniu. W ścieżce /c++ to dwa zwykłe plusy.'),
    48: Q('B', 'Co wypisze:', ['wyjątek', 'źle', 'a b', 'dobrze'], 'Spacja jest niedozwolona, więc create() rzuca IllegalArgumentException.', M('', 'try {\n    URI.create("https://a.pl/a b");\n    System.out.println("dobrze");\n} catch (IllegalArgumentException e) {\n    System.out.println("źle");\n}')),
    49: Q('D', 'Kiedy URI.create(), a kiedy new URI()?', ['create() dla długich adresów', 'create() tylko w testach', 'new URI() jest przestarzały', 'create() dla adresu z kodu, new URI() dla cudzego tekstu'], 'Konstruktor zmusza do obsługi URISyntaxException. create() zgłasza wyjątek, którego nie trzeba łapać.'),
    50: Q('C', 'Co daje URISyntaxException.getIndex()?', ['Numer portu', 'Liczbę błędów', 'Miejsce złego znaku', 'Numer linii w pliku z adresami'], 'Możesz pokazać użytkownikowi, gdzie dokładnie jest błąd.'),
    51: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek', 'null'], 'W schemacie i hoście wielkość liter nie ma znaczenia.', U('HTTPS://A.PL/x', 'uri.equals(URI.create("https://a.pl/x"))')),
    52: Q('C', 'Co wypisze:', ['true', 'null', 'false', 'wyjątek'], 'Ścieżki /Buty i /buty mogą być różnymi stronami, więc wielkość liter się liczy.', U('https://a.pl/Buty', 'uri.equals(URI.create("https://a.pl/buty"))')),
    53: Q('A', 'Co wypisze:', ['false', 'true', 'wyjątek', '0'], 'Pusta ścieżka i „/” to inny zapis, choć serwer potraktuje je tak samo.', U('https://a.pl', 'uri.equals(URI.create("https://a.pl/"))')),
    54: Q('C', 'Robot zapisał tę samą stronę trzy razy: z #a, z #b i bez fragmentu. Jak tego uniknąć?', ['Zapisywać tylko adresy http', 'Porównywać długość adresów', 'Usunąć fragment przed porównaniem', 'Pobrać stronę trzy razy i porównać wielkość liter'], 'Fragment nie zmienia tego, co pobiera się z serwera.'),
    55: Q('A', 'Czemu Set<URL> to zły pomysł?', ['equals() może pytać DNS', 'URL nie ma hashCode()', 'Set przyjmuje tylko tekst', 'URL zajmuje w pamięci tyle co cała strona'], 'Dodawanie bywa wolne, a dwie strony pod jednym IP mogą zostać uznane za równe. Użyj Set<URI>.'),
    56: Q('C', 'Co wypisze:', ['1', '3', '2', '0'], 'Pierwszy i trzeci zapis różnią się tylko wielkością liter w hoście, więc są równe.', M('', 'Set<URI> pages = new HashSet<>();\nfor (String s : List.of("https://a.pl/x", "https://a.pl/y", "https://A.pl/x")) pages.add(URI.create(s));\nSystem.out.println(pages.size());')),
    57: Q('A', 'Co wypisze:', ['0', '1', '-1', 'wyjątek'], 'Adres bez ścieżki daje pusty tekst, a nie null ani „/”.', U('https://a.pl', 'uri.getPath().length()')),
    58: Q('B', 'Wysyłasz GET dla https://a.pl. Jaką ścieżkę wpisać w żądaniu?', ['Pustą', '/', 'a.pl', 'index.html, bo tak nazywa się każda strona główna'], 'Pierwsza linia nie może mieć pustej ścieżki. HttpClient dopisuje / sam.'),
    59: Q('D', 'Co wypisze:', ['a', 'null', 'wyjątek', 'true'], 'Po znaku „?” nic nie ma, więc pytanie istnieje, ale jest puste. Bez „?” byłby null.', U('https://a.pl/x?', 'uri.getQuery().isEmpty()')),
    60: Q('A', 'Co zrobić z parametrem bez wartości: ?promo&q=buty?', ['Uznać, że promo jest i ma pustą wartość', 'Rzucić wyjątek', 'Przypisać mu wartość „buty”', 'Usunąć cały adres, bo znak = jest obowiązkowy'], 'split("=", 2) da jedną część, więc sięgnięcie po [1] rzuciłoby wyjątek.'),
    61: Q('A', 'Co wypisze:', ['a=b', 'a', 'b', 'x=a'], 'Limit 2 dzieli tylko na pierwszym znaku równości.', M('', 'System.out.println("x=a=b".split("=", 2)[1]);')),
    62: Q('C', 'Adres ma ?tag=java&tag=web. Jaką strukturę wybrać?', ['Map<String, String>', 'Jeden String', 'Map<String, List<String>>', 'Set<Integer> z numerami tagów'], 'W zwykłej mapie druga wartość nadpisze pierwszą. W Springu przyjmiesz to jako List<String>.'),
    63: Q('A', 'Co wypisze:', ['web', 'java', '[java, web]', 'null'], 'Drugie put() z tym samym kluczem zastąpiło wartość.', M('', 'Map<String, String> params = new HashMap<>();\nfor (String pair : "tag=java&tag=web".split("&")) {\n    String[] p = pair.split("=");\n    params.put(p[0], p[1]);\n}\nSystem.out.println(params.get("tag"));')),
    64: Q('D', 'Czy ?Sort=asc i ?sort=asc to ten sam parametr?', ['Tak, zawsze', 'Tak, jeśli serwer jest w Windows', 'Tylko w https', 'Zwykle nie, wielkość liter się liczy'], 'Decyduje aplikacja, a Spring rozróżnia. Trzymaj się jednej pisowni.'),
    65: Q('C', 'Czemu nie wysyłać hasła w pytaniu adresu?', ['Bo ma za dużo znaków', 'Bo pytanie jest zawsze jawne w sieci', 'Bo trafi do logów, historii i cudzych nagłówków', 'Bo serwer nie rozkoduje znaków specjalnych hasła'], 'HTTPS szyfruje adres po drodze, ale nie u obu stron. Hasło wyślij w treści POST.'),
    66: Q('C', 'W logach masz https://ala:tajne@a.pl/x. Co poprawić?', ['Dodać port', 'Zmienić schemat', 'Ukrywać część przed @', 'Zapisywać adres wielkimi literami'], 'To login i hasło. Takie adresy w ogóle warto zastąpić nagłówkiem Authorization.'),
    67: Q('D', 'Co wypisze:', ['a.pl', 'null', 'tajne', 'ala:tajne'], 'getUserInfo() zwraca wszystko między // a @.', U('https://ala:tajne@a.pl/', 'uri.getUserInfo()')),
    68: Q('D', 'Host to moj_serwer, a getHost() zwraca null. Czemu?', ['Bo nie ma go w DNS', 'Bo brakuje .pl na końcu', 'Bo port jest za duży', 'Bo podkreślenie nie pasuje do nazw hostów'], 'Tak bywa z nazwami w Dockerze. Nazwij usługę moj-serwer.'),
    69: Q('C', 'Co wypisze:', ['8080', '0', '-1', 'null'], 'Złej nazwy URI nie rozbiera na host i port, więc portu też nie widać.', U('http://moj_serwer:8080/x', 'uri.getPort()')),
    70: Q('C', 'Czemu adres IPv6 stoi w nawiasach: http://[::1]:8080/?', ['Bo jest tajny', 'Bo to adres zapasowy', 'Bo ma w sobie dwukropki', 'Bo nawiasy włączają szyfrowanie połączenia'], 'Bez nawiasów nie wiadomo, gdzie kończy się adres, a zaczyna port.'),
    71: Q('D', 'Domena żółw.pl w klasie URI ma getHost() równe null. Jak to obejść?', ['Usunąć polskie litery', 'Dodać port 443', 'Użyć wielkich liter', 'Zamienić ją przez IDN.toASCII()'], 'Dostaniesz nazwę zaczynającą się od xn--. Taką właśnie widzi DNS.'),
    72: Q('D', 'Dwie domeny wyglądają tak samo, ale jedna ma literę z innego alfabetu. Po co ktoś to robi?', ['Żeby skrócić adres', 'Żeby strona działała szybciej', 'Żeby ominąć limit znaków', 'Żeby udawać znaną stronę'], 'Forma xn-- ujawnia różnicę. Przeglądarki często pokazują ją w podejrzanych przypadkach.'),
    73: Q('B', 'Co wypisze:', ['/kąt', '/k%C4%85t', '/k?t', '/kat'], 'toASCIIString() zamienia polskie litery na bajty UTF-8 zapisane z %.', M('', 'URI uri = URI.create("https://a.pl/kąt");\nSystem.out.println(uri.toASCIIString().substring(12));')),
    74: Q('B', 'Ile znaków zajmie „ł” po zakodowaniu w UTF-8?', ['3', '6', '1', '2, bo ma dwa bajty'], 'Dwa bajty, a każdy zapisany jak %C5, czyli trzema znakami.'),
    75: Q('C', 'Co wypisze:', ['wyjątek', 'false', 'true', 'null'], 'Adres bez schematu jest względny, więc isAbsolute() dałoby false, a zaprzeczenie true.', U('/buty', '!uri.isAbsolute()')),
    76: Q('C', 'URI.create("/buty").toURL() rzuca wyjątek. Czemu?', ['Bo strona nie istnieje', 'Bo ścieżka jest za krótka', 'Bo nie wiadomo, jakim protokołem się łączyć', 'Bo toURL() wymaga włączonego internetu'], 'Najpierw połącz go z pełnym adresem przez resolve().'),
    77: Q('A', 'Czy uri.toURL() łączy się z siecią?', ['Nie, tylko tworzy obiekt', 'Tak, sprawdza stronę', 'Tak, pobiera nagłówki', 'Tylko gdy adres zaczyna się od https'], 'Połączenie otworzy dopiero np. openStream() lub HttpClient.'),
    78: Q('B', 'Który obiekt przyjmuje HttpRequest.newBuilder()?', ['URL', 'URI', 'Socket', 'InetAddress z numerem portu serwera'], 'Dlatego w nowym kodzie klasa URL rzadko jest potrzebna.'),
    79: Q('C', 'Jak zamienić Path na adres pliku?', ['"file://" + path', 'new URL(path)', 'path.toUri()', 'URLEncoder.encode(path.toString(), UTF_8)'], 'Metoda sama zajmie się spacjami i ukośnikami Windows. W drugą stronę: Path.of(uri).'),
    80: Q('B', 'Co wypisze:', ['http', 'file', 'C', 'null'], 'Adres pliku na dysku ma schemat file, np. file:///C:/dane.txt.', M('', 'System.out.println(java.nio.file.Path.of("dane.txt").toUri().getScheme());')),
    81: Q('D', 'Co wypisze:', ['/a/b', '/a%2Fb', '3', '2'], 'W wersji Raw jest jeden prawdziwy ukośnik, a %2F należy do nazwy.', U('https://a.pl/a%2Fb', 'uri.getRawPath().split("/").length')),
    82: Q('B', 'Nazwa pliku „raport 1/2” ma być częścią ścieżki. Co zrobić z ukośnikiem?', ['Zostawić, serwer się domyśli', 'Zakodować jako %2F', 'Podwoić', 'Zamienić na znak = i wysłać w nagłówku'], 'Inaczej serwer zobaczy folder „raport 1”. Uwaga: część serwerów i tak odrzuca %2F.'),
    83: Q('A', 'Co wypisze:', ['java/1', '/java/1', 'https://a.pl/java/1', '../java/1'], 'relativize() to odwrotność resolve(): zostawia tylko różnicę.', U('https://a.pl/kursy/', 'uri.relativize(URI.create("https://a.pl/kursy/java/1"))')),
    84: Q('A', 'Dwie strony mają różne porty, a ten sam schemat i host. Czy przeglądarka uzna je za to samo źródło?', ['Nie, port też się liczy', 'Tak, port nie ma znaczenia', 'Tak, jeśli obie są moje', 'Nie, bo na jednym hoście działa jeden port'], 'Dlatego strona z localhost:5173 wymaga zgody CORS serwera na localhost:8080.'),
    85: Q('C', 'Aplikacja działa u Ciebie, a po wdrożeniu linki prowadzą do localhost:8080. Przyczyna?', ['Zły schemat kodowania', 'Brak DNS', 'Adres serwera wpisany na stałe w kodzie', 'Przeglądarka zapamiętała port programisty'], 'Trzymaj adres w ustawieniach albo używaj ścieżek względnych.'),
    86: Q('B', 'Sklejasz base + "/" + path, a base kończy się ukośnikiem. Co wyjdzie?', ['Wyjątek', 'Podwójny ukośnik', 'Poprawny adres zawsze', 'Adres bez ścieżki, bo ukośniki się skasują'], 'Niektóre serwery odpowiedzą 404. Ustal jedną zasadę albo użyj resolve().'),
    87: Q('B', 'Co wypisze:', ['https://a.pl/v1/users', 'https://a.pl/users', 'https://a.pl/v1//users', 'wyjątek'], 'Ukośnik na początku kasuje całą starą ścieżkę, razem z /v1.', U('https://a.pl/v1/', 'uri.resolve("/users")')),
    88: Q('B', 'Adres API to https://a.pl/v1. Jak ustawić bazę dla resolve("users")?', ['https://a.pl', 'https://a.pl/v1/', 'https://a.pl/v1', 'https://a.pl/v1/users/v1'], 'Z ukośnikiem na końcu i linkiem bez ukośnika na początku dostaniesz /v1/users.'),
    89: Q('B', 'Co wypisze:', ['s', 'a=1', 'a=1#s', 'b=2'], 'Fragment zaczyna się od pierwszego #. Znak ? po nim należy już do fragmentu.', U('https://a.pl/x?a=1#s?b=2', 'uri.getQuery()')),
    90: Q('D', 'Wartość koloru to #ff0000. Co się stanie w adresie ?kolor=#ff0000?', ['Serwer dostanie #ff0000', 'Adres będzie czerwony', 'Będzie wyjątek w przeglądarce', 'Serwer dostanie pusty kolor'], 'Od # zaczyna się fragment. Zakoduj znak jako %23.'),
    91: Q('A', 'Co wypisze:', ['%23ff', '#ff', '23ff', '&#ff'], 'Kod znaku # to szesnastkowo 23, stąd %23. Bez kodowania zacząłby się fragment.', M('', 'System.out.println(URLEncoder.encode("#ff", StandardCharsets.UTF_8));')),
    92: Q('D', 'URLDecoder.decode("100%", UTF_8) zwróci:', ['100%', '100', '100 i spację', 'Wyjątek, bo po % brakuje cyfr'], 'Cudzy adres może być popsuty. Złap IllegalArgumentException i odpowiedz 400.'),
    93: Q('D', 'Jak długi może być adres?', ['Najwyżej 80 znaków', 'Bez ograniczeń wszędzie', 'Dokładnie 255 znaków', 'Zależy od serwera, trzymaj poniżej ok. 2000'], 'Za długi da np. 414. Duże dane wyślij w treści POST.'),
    94: Q('A', 'Co wypisze:', ['https a.pl null', 'https a.pl /', 'null a.pl null', 'https null null'], 'Ścieżka jest pusta, a fragmentu nie ma, więc getFragment() daje null.', U('https://a.pl', 'uri.getScheme() + " " + uri.getHost() + " " + uri.getFragment()')),
    95: Q('A', 'Jak w Springu zbudować adres z wieloma parametrami?', ['UriComponentsBuilder', 'StringBuffer', 'ServerSocket', 'new URL() i ręczne dopisywanie wszystkich znaków &'], 'Koduje wartości i pilnuje znaków ? oraz &. W czystej Javie wystarczy mała własna metoda.'),
    96: Q('A', 'Czemu normalize() nie wystarczy jako ochrona przed „..”?', ['Bo %2e%2e zostawia bez zmian', 'Bo usuwa za dużo', 'Bo działa tylko na plikach', 'Bo zmienia kolejność parametrów w pytaniu'], 'Serwer może rozkodować to później. Najlepiej dopuść tylko znane znaki w nazwie.'),
    97: Q('A', 'Skrócony link bit.ly/abc: jak bezpiecznie sprawdzić, dokąd prowadzi?', ['Odczytać Location bez wchodzenia dalej', 'Kliknąć i zobaczyć', 'Rozkodować „abc” z Base64', 'Zapytać URI.getHost(), bo zna adres docelowy'], 'Wyślij HEAD bez podążania za przekierowaniem. Sama klasa URI widzi tylko bit.ly.'),
    98: Q('A', 'Co wypisze:', ['42', '/klienci/42', 'klienci', '2'], 'Po podziale pierwsza część jest pusta, druga to klienci, a trzecia 42.', U('https://a.pl/klienci/42', 'uri.getPath().split("/")[2]')),
    99: Q('D', 'Rekrutacja: „URI czy URL?”', ['To to samo, wybór nie ma znaczenia', 'URL, bo URI nie zna https', 'URI jest tylko dla XML', 'URI do pracy z adresem, URL prawie nigdy bezpośrednio'], 'Dodaj powód: sprawdzanie składni, przewidywalne equals() i przestarzałe konstruktory URL.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Adres najlepiej sklejać ze stringów i kodować na końcu', 'Rozbieraj przez URI, koduj wartości, sprawdzaj cały host', 'Jeśli new URI() nie rzuci wyjątku, link jest bezpieczny', 'getQuery() i getRawQuery() zawsze zwracają to samo'], 'Poprawna składnia nie znaczy jeszcze, że link prowadzi tam, gdzie wygląda.'),
  },
  grafiki: [
    { plik: 'q-host', pytania: [30, 31, 32, 33], svg: ['warstwy', { title: 'Wszystkie zaczynają się od https://bank.pl',
      alt: 'bank.pl/konto prowadzi do bank.pl. bank.pl@zly.example prowadzi do zly.example. bank.pl.zly.example prowadzi do domeny zly.example.',
      rows: [{ name: 'bank.pl', desc: 'https://bank.pl/konto', tag: 'bank', tone: 'ok' }, { name: 'zly.example', desc: 'https://bank.pl@zly.example/', tag: 'oszust', tone: 'no' }, { name: 'bank.pl.zly.example', desc: 'https://bank.pl.zly.example/', tag: 'oszust', tone: 'no' }], note: 'Po lewej wynik getHost(). Tylko jego cała wartość się liczy.' }] },
    { plik: 'q-raw', pytania: [38, 39, 40], svg: ['warstwy', { title: '?q=buty%26czapki&x=1',
      alt: 'Podział, potem rozkodowanie daje q=buty&czapki oraz x=1. Odwrotna kolejność daje trzy części: q=buty, czapki, x=1.',
      rows: [{ name: 'podziel, rozkoduj', desc: 'q = „buty&czapki”   |   x = „1”', tag: '2 części', tone: 'ok' }, { name: 'rozkoduj, podziel', desc: 'q = „buty”   |   czapki = ?   |   x = „1”', tag: '3 części', tone: 'no' }], note: 'Dlatego do podziału bierz getRawQuery().' }] },
    { plik: 'q-dwarazy', pytania: [44, 45, 46], svg: ['przeplyw', { title: 'Zakodowane dwa razy',
      alt: 'Tekst moje buty po pierwszym kodowaniu to moje%20buty, po drugim moje%2520buty, a serwer po rozkodowaniu szuka moje%20buty.',
      steps: [{ code: 'moje buty', lines: ['zwykły', 'tekst'], tone: 'net' }, { code: 'moje%20buty', lines: ['zakodowany raz:', 'dobrze'], tone: 'ok' }, { code: 'moje%2520buty', lines: ['drugi raz:', '% to %25'], tone: 'no' }, { code: 'serwer', lines: ['szuka pliku', '„moje%20buty”'], tone: 'host' }],
      note: 'Trzymaj w programie zwykły tekst i koduj go dopiero przy budowaniu adresu.' }] },
    { plik: 'q-ukosnik', pytania: [22, 23, 24, 88], svg: ['warstwy', { title: 'Jeden ukośnik zmienia wynik',
      alt: 'v1/ i users daje /v1/users. v1 i users daje /users. v1/ i /users daje /users.',
      rows: [{ name: '…/v1/  +  users', desc: 'a.pl/v1/users', tag: 'dobrze', tone: 'ok' }, { name: '…/v1  +  users', desc: 'a.pl/users, bo v1 to „plik”', tag: 'zgubione v1', tone: 'no' }, { name: '…/v1/  +  /users', desc: 'a.pl/users, bo liczymy od początku', tag: 'zgubione v1', tone: 'no' }], note: 'Baza z ukośnikiem na końcu, link bez ukośnika na początku.' }] },
    { plik: 'q-brak', pytania: [27, 28, 29], svg: ['warstwy', { title: 'Co URI widzi w tekście użytkownika?',
      alt: 'sklep.pl/buty to sama ścieżka. localhost:8080 ma schemat localhost. https://sklep.pl/buty ma host sklep.pl.',
      rows: [{ name: 'sklep.pl/buty', desc: 'ścieżka „sklep.pl/buty”, bez schematu', tag: 'host: null', tone: 'no' }, { name: 'localhost:8080', desc: 'schemat „localhost”, reszta „8080”', tag: 'host: null', tone: 'no' }, { name: 'https://sklep.pl/buty', desc: 'schemat https, ścieżka /buty', tag: 'host: sklep.pl', tone: 'ok' }], note: 'Host zaczyna się dopiero po dwóch ukośnikach.' }] },
  ],
};
