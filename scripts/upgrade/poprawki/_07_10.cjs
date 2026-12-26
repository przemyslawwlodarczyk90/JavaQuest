// 07/10 ciasteczka: czas zycia, sciezka, atrybuty ochronne, podpis, usuwanie
const { BROWSER, imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, LHM } = require('./_07_wspolne.cjs');
const SC = 'nio.charset.StandardCharsets', CK = 'jakarta.servlet.http.Cookie', CM = 'net.CookieManager', OPT = 'util.Optional', UE = 'net.URLEncoder', UD = 'net.URLDecoder';
const UTF = 'response.setContentType("text/plain;charset=UTF-8");\n';
const get = (n, b, pola, r) => KL(n, (pola ? pola + '\n\n' : '') + metoda('doGet', b, r));
const post = (n, b, r) => KL(n, metoda('doPost', b, r));
const COOKIE = `static Optional<String> cookie(HttpServletRequest request, String name) {
    if (request.getCookies() == null) return Optional.empty(); // klient nie przysłał żadnego
    for (Cookie cookie : request.getCookies()) {
        if (cookie.getName().equals(name)) return Optional.of(cookie.getValue());
    }
    return Optional.empty();
}

`;
const READ = 'if (request.getCookies() != null) {\n    for (Cookie cookie : request.getCookies()) response.getWriter().print(cookie.getName() + "=" + cookie.getValue() + " ");\n}';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zmieniasz język sklepu na polski, zamykasz kartę, a jutro strona dalej mówi po polsku. HTTP nie pamięta niczego między żądaniami, więc ktoś musiał to zapisać. Zapisała przeglądarka, w ciasteczku. Nauczysz się je wystawiać, czytać, usuwać i nie dać się na nich oszukać.' },
    { naglowek: 'Czym jest cookie', nowyNaglowek: 'Karteczka od serwera', tekst: 'Ciasteczko to mały tekst: nazwa i wartość, np. `jezyk=pl`. Serwer wysyła je raz w nagłówku `Set-Cookie`. Przeglądarka zapamiętuje i odsyła w nagłówku `Cookie` przy następnych żądaniach. Dzieje się to samo, bez Twojego kodu na stronie.' },
    { naglowek: 'Cookie jako bransoletka wstępu na festiwalu', nowyNaglowek: 'Bransoletka na festiwalu', tekst: 'Przy wejściu dostajesz bransoletkę i pokazujesz ją przy każdej scenie. Działa tylko na tym festiwalu i do wyznaczonego dnia. Ale nosisz ją Ty, więc możesz ją obejrzeć, zgubić albo dorysować na niej napis „VIP”. Dlatego ważnych rzeczy ochrona szuka na swojej liście, a nie na bransoletce.' },
    { naglowek: 'Cykl życia cookie: serwer → klient → serwer', nowyNaglowek: 'Droga ciasteczka', tekst: 'Przy pierwszym żądaniu ciasteczka jeszcze nie ma:', kod: '', grafika: { plik: 'co', svg: ['osCzasu', { title: 'Ciasteczko jezyk=pl',
      alt: 'Przeglądarka wysyła pierwsze żądanie bez ciasteczka. Serwer odpowiada z Set-Cookie. Przeglądarka zapisuje i przy następnym żądaniu odsyła Cookie, a serwer zna język.',
      actors: ['przeglądarka', 'serwer'], steps: [{ who: 0, text: 'GET /', tone: 'net' }, { who: 1, text: 'Set-Cookie', tone: 'vio' }, { who: 0, text: 'zapisuje', tone: 'ok' }, { who: 0, text: 'GET+Cookie', tone: 'net' }, { who: 1, text: 'zna język', tone: 'ok' }], note: 'Przy pierwszym żądaniu getCookies() zwraca null.' }] } },
    { naglowek: 'Serwer: tworzenie i dodawanie cookie', nowyNaglowek: 'Praktyka: wystawienie', tekst: 'Ustaw atrybuty przed `addCookie()`, a ciasteczko przed wysłaniem treści:', kod: `Cookie cookie = new Cookie("jezyk", "pl");
cookie.setPath("/");                       // cała strona, nie tylko ten folder
cookie.setMaxAge(60 * 60 * 24 * 365);      // rok w sekundach; bez tego do zamknięcia przeglądarki
cookie.setHttpOnly(true);                  // JavaScript go nie odczyta
cookie.setSecure(true);                    // tylko przez HTTPS
cookie.setAttribute("SameSite", "Lax");    // nie dołączaj do POST z obcej strony
response.addCookie(cookie);

// usunięcie: ta sama nazwa i ta sama ścieżka
Cookie gone = new Cookie("jezyk", "");
gone.setPath("/");
gone.setMaxAge(0);
response.addCookie(gone);` },
    { naglowek: 'Odczyt cookies po stronie serwletu', nowyNaglowek: 'Praktyka: odczyt', tekst: 'Nie ma metody `getCookie(nazwa)`. Napisz ją raz i używaj wszędzie:', kod: `static Optional<String> cookie(HttpServletRequest request, String name) {
    Cookie[] cookies = request.getCookies();
    if (cookies == null) return Optional.empty();          // nie pusta tablica, tylko null
    for (Cookie cookie : cookies) {
        if (cookie.getName().equals(name)) return Optional.of(cookie.getValue());
    }
    return Optional.empty();
}

String language = cookie(request, "jezyk")
        .filter(value -> Set.of("pl", "en", "de").contains(value))   // klient mógł wpisać cokolwiek
        .orElse("pl");` },
    { naglowek: 'Jak przetestować cookies z HttpClient (jak przeglądarka)', nowyNaglowek: 'Cztery ważne atrybuty', tekst: 'Ciasteczko z logowaniem powinno mieć wszystkie cztery:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Co chroni ciasteczko?',
      alt: 'HttpOnly: skrypt go nie odczyta. Secure: tylko HTTPS. SameSite Lax: nie jedzie z POST z obcej strony. Max-Age: samo wygasa.',
      rows: [{ name: 'HttpOnly', desc: 'obcy skrypt na stronie go nie odczyta', tag: 'przed XSS', tone: 'ok' }, { name: 'Secure', desc: 'jedzie wyłącznie przez HTTPS', tag: 'przed podsłuchem', tone: 'ok' }, { name: 'SameSite=Lax', desc: 'nie jedzie z POST z obcej strony', tag: 'przed CSRF', tone: 'ok' }, { name: 'Max-Age=3600', desc: 'po godzinie znika samo', tag: 'krótko', tone: 'net' }], note: 'Żaden z nich nie broni przed zmianą wartości przez klienta.' }] } },
    { naglowek: 'Uwaga na HttpClient — domyślnie NIE zarządza ciasteczkami', nowyNaglowek: 'HttpClient potrzebuje pamięci', tekst: 'Zwykły `HttpClient` zapomina każde ciasteczko. Aby zachowywał się jak przeglądarka, dodaj `cookieHandler(new CookieManager())`. Dwa klienty z osobnymi menedżerami to dwie osobne przeglądarki.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Numer sesji `JSESSIONID`: tak sklep poznaje Twój koszyk.\n- „Zapamiętaj mnie”, język, tryb ciemny.\n- Statystyki i reklamy: tu potrzebna jest zgoda klienta.\n- Spring: `@CookieValue("jezyk")` i `ResponseCookie`.' },
    { naglowek: 'Pułapka: brak sprawdzenia null na getCookies()', nowyNaglowek: 'Pułapki', tekst: '- `getCookies()` zwraca `null`, gdy klient nic nie przysłał.\n- Bez `setPath("/")` ciasteczko z `/sklep/koszyk` nie dotrze do `/konto`.\n- Usunięcie z inną ścieżką niczego nie usuwa.\n- Spacja, przecinek i średnik w wartości dają wyjątek. Użyj `URLEncoder`.\n- Klient może zmienić wartość. `rola=admin` w ciasteczku to zaproszenie.\n- Po `flushBuffer()` ciasteczko nie zostanie wysłane, bez żadnego błędu.' },
    { naglowek: 'Iteracja bez sprawdzenia null', nowyNaglowek: 'Źle: zaufanie do karteczki', tekst: 'Pierwszy gość zobaczy błąd 500, a sprytny gość zostanie administratorem:', kod: `for (Cookie cookie : request.getCookies()) {               // pierwszy raz: null i wyjątek
    if (cookie.getName().equals("rola") && cookie.getValue().equals("admin")) {
        showAdminPanel(response);                          // wystarczy wpisać to w przeglądarce
    }
}
response.addCookie(new Cookie("haslo", password));         // hasło na dysku klienta
response.addCookie(new Cookie("miasto", "Nowy Targ"));     // spacja: IllegalArgumentException` },
    { naglowek: 'Naprawa: sprawdzenie null przed iteracją', nowyNaglowek: 'Dobrze: losowy numer, dane na serwerze', tekst: 'Klient dostaje tylko numer, którego nie da się zgadnąć:', kod: `byte[] random = new byte[32];
new SecureRandom().nextBytes(random);
String token = HexFormat.of().formatHex(random);
logins.put(sha256(token), userId);                         // u nas skrót tokenu i właściciel

Cookie cookie = new Cookie("logowanie", token);
cookie.setPath("/");
cookie.setHttpOnly(true);
cookie.setSecure(true);
cookie.setAttribute("SameSite", "Lax");
cookie.setMaxAge(60 * 60 * 24 * 14);
response.addCookie(cookie);

// następne żądanie
Optional<Long> user = cookie(request, "logowanie").map(value -> logins.get(sha256(value)));
// czy to administrator, sprawdzamy w bazie` },
    { naglowek: 'Katalog metod: Cookie i dostęp do cookies w Servlet API', nowyNaglowek: 'Ściąga', tekst: 'Metody i nagłówki:', kod: `new Cookie(name, value)
setPath("/")                       // gdzie działa
setMaxAge(3600)                    // sekundy; 0 usuwa; -1 do zamknięcia przeglądarki
setHttpOnly(true)  setSecure(true)
setAttribute("SameSite", "Lax")    // Strict, Lax albo None (None wymaga Secure)
setDomain("sklep.example")         // także poddomeny; zwykle pomiń
response.addCookie(cookie)
request.getCookies()               // Cookie[] albo null; tylko nazwa i wartość

Set-Cookie: jezyk=pl; Max-Age=3600; Path=/; Secure; HttpOnly; SameSite=Lax
Cookie: jezyk=pl; motyw=ciemny

curl -i http://localhost:8080/                       # pokaż Set-Cookie
curl -b "jezyk=pl" http://localhost:8080/            # wyślij ciasteczko
curl -c pamiec.txt -b pamiec.txt http://localhost:8080/   # zapisz i odsyłaj` },
    { naglowek: 'Kiedy używać cookies bezpośrednio', nowyNaglowek: 'Co wybrać?', tekst: '- Język, motyw: zwykłe ciasteczko, sprawdzone po odczycie.\n- Zalogowanie, koszyk: sesja. Ciasteczko niesie tylko jej numer.\n- Wartość, której klient nie może zmienić: ciasteczko z podpisem.\n- Duże dane tylko dla strony: `localStorage`, bo ciasteczko jedzie z każdym żądaniem.\n- Hasło, numer karty: nigdzie po stronie klienta.' },
    { naglowek: 'Podsumowanie', tekst: 'Serwer wysyła `Set-Cookie`, a przeglądarka odsyła `Cookie`. Ustaw ścieżkę, czas życia, HttpOnly, Secure i SameSite. Przy odczycie sprawdź `null` i wartość, bo klient może ją zmienić. Aby usunąć, wyślij tę samą nazwę i ścieżkę z `Max-Age=0`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wystaw ciasteczko jezyk=pl na godzinę, dla całej strony, z HttpOnly, Secure i SameSite=Lax. Wypisz jego części, każdą w osobnej linii.', hint: 'Nagłówek Set-Cookie podziel po „; ”. Tomcat dopisze też Expires, które się zmienia, więc je pomiń.', solution: imp(...S_IMP, CK) + SERWER + get('LanguageServlet', `Cookie cookie = new Cookie("jezyk", "pl");
cookie.setPath("/");
cookie.setMaxAge(3600);
cookie.setHttpOnly(true);
cookie.setSecure(true);
cookie.setAttribute("SameSite", "Lax");
response.addCookie(cookie);`, '', '') + main(`try (Server server = new Server().add("/", new LanguageServlet()).start()) {
    String header = server.send("GET", "/").headers().firstValue("Set-Cookie").orElseThrow();
    for (String part : header.split("; ")) {
        if (!part.startsWith("Expires=")) System.out.println(part);
    }
}
// jezyk=pl, Max-Age=3600, Path=/, Secure, HttpOnly, SameSite=Lax`) },
    2: { prompt: 'Napisz cookie(request, nazwa) zwracające Optional. Serwlet wita „pierwszy raz” albo „znowu Ty”. Sprawdź obie sytuacje jednym klientem.', hint: 'request.getCookies() może być null. Klient musi mieć CookieManager.', solution: imp(...S_IMP, CK, CM, OPT) + SERWER + BROWSER + COOKIE + get('WelcomeServlet', UTF + `if (cookie(request, "byl").isPresent()) {
    response.getWriter().print("znowu Ty");
    return;
}
response.addCookie(new Cookie("byl", "tak"));
response.getWriter().print("pierwszy raz");`) + main(`try (Server server = new Server().add("/", new WelcomeServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(browser.get("/")); // pierwszy raz, bez NullPointerException
    System.out.println(browser.get("/")); // znowu Ty
    System.out.println("zwykły klient: " + server.get("/") + ", " + server.get("/")); // dwa razy pierwszy raz
}`) },
    3: { prompt: 'Wyślij ręcznie nagłówek Cookie: a=1; b=2; a=3; c. Wypisz wszystko, co widzi serwlet, i zdecyduj, co zrobić z podwójną nazwą.', hint: 'getCookies() oddaje je po kolei. Dla ważnego ciasteczka dwie wartości potraktuj jak błąd.', solution: imp(...S_IMP, CK, LI, AL) + SERWER + CALL + `static List<String> values(HttpServletRequest request, String name) {
    List<String> values = new ArrayList<>();
    if (request.getCookies() == null) return values;
    for (Cookie cookie : request.getCookies()) if (cookie.getName().equals(name)) values.add(cookie.getValue());
    return values;
}

` + get('CookiesServlet', `response.getWriter().print("a=" + values(request, "a") + " b=" + values(request, "b") + " c=" + values(request, "c")
        + (values(request, "a").size() > 1 ? " a jest niejednoznaczne" : ""));`) + main(`try (Server server = new Server().add("/", new CookiesServlet()).start()) {
    System.out.println(call(server, "GET", "/", "", "Cookie", "a=1; b=2; a=3; c").body());
    System.out.println(call(server, "GET", "/", "", "Cookie", "b=2").body());
}
// a=[1, 3] b=[2] c=[] a jest niejednoznaczne (c ma pustą wartość, więc lista wygląda na pustą)
// a=[] b=[2] c=[]`) },
    4: { prompt: 'Strona /sklep/koszyk wystawia dwa ciasteczka: bez ścieżki i ze ścieżką „/”. Sprawdź, które dotrą do /sklep/kasa, /konto i /sklepik.', hint: 'Bez Path klient przyjmuje folder strony, tu /sklep/.', solution: imp(...S_IMP, CK, CM) + SERWER + BROWSER + get('CartServlet', `response.addCookie(new Cookie("bez", "1"));
Cookie everywhere = new Cookie("cala", "1");
everywhere.setPath("/");
response.addCookie(everywhere);`, '', '') + get('ReadServlet', READ) + main(`try (Server server = new Server().add("/sklep/koszyk", new CartServlet()).add("/", new ReadServlet()).start()) {
    Browser browser = new Browser(server);
    browser.get("/sklep/koszyk");
    for (String path : new String[]{"/sklep/kasa", "/konto", "/sklepik"}) {
        System.out.println(path + ": " + browser.get(path));
    }
}
// /sklep/kasa: bez=1 cala=1; /konto: cala=1; /sklepik: cala=1`) },
    5: { prompt: 'Usuń ciasteczko ze ścieżką „/” najpierw bez ustawienia ścieżki, potem poprawnie. Sprawdź po każdej próbie, czy zniknęło.', hint: 'Usunięcie to ta sama nazwa, ta sama ścieżka i setMaxAge(0). Strona wylogowania jest pod /konto/wyloguj.', solution: imp(...S_IMP, CK, CM) + SERWER + BROWSER + get('LoginServlet', `Cookie cookie = new Cookie("bilet", "t7");
cookie.setPath("/");
response.addCookie(cookie);`, '', '') + get('LogoutServlet', `Cookie cookie = new Cookie("bilet", "");
if (request.getParameter("dobrze") != null) cookie.setPath("/");
cookie.setMaxAge(0);
response.addCookie(cookie);`, '', '') + main(`try (Server server = new Server().add("/login", new LoginServlet()).add("/konto/wyloguj", new LogoutServlet()).start()) {
    Browser browser = new Browser(server);
    for (String path : new String[]{"/login", "/konto/wyloguj", "/konto/wyloguj?dobrze=1"}) {
        browser.get(path);
        System.out.println(path + ": ciasteczek " + browser.cookies.getCookieStore().getCookies().size());
    }
}
// 1, 1 (zły Path niczego nie usunął), 0`) },
    6: { prompt: 'Porównaj ciasteczko sesyjne i takie z Max-Age=1. Odczekaj ponad 2 sekundy i sprawdź, co jeszcze dociera do serwera.', hint: 'Dla ciasteczka bez Max-Age klient trzyma je do końca pracy. getMaxAge() w kliencie da -1.', solution: imp(...S_IMP, CK, CM) + SERWER + BROWSER + get('SetServlet', `response.addCookie(new Cookie("sesyjne", "1"));
Cookie shortLived = new Cookie("krotkie", "1");
shortLived.setMaxAge(1);
response.addCookie(shortLived);`, '', '') + get('ReadServlet', READ) + main(`try (Server server = new Server().add("/ustaw", new SetServlet()).add("/", new ReadServlet()).start()) {
    Browser browser = new Browser(server);
    browser.get("/ustaw");
    System.out.println("od razu: " + browser.get("/"));
    Thread.sleep(2200);
    System.out.println("po chwili: " + browser.get("/"));
}
// od razu oba, po chwili tylko sesyjne=1
// Uwaga: przeglądarka z „przywróć karty” potrafi zachować ciasteczka sesyjne na długo.`) },
    7: { prompt: 'Zapisz w ciasteczku „Nowy Targ, żółty”. Pokaż wyjątek bez kodowania i odczytaj poprawnie po zakodowaniu.', hint: 'URLEncoder.encode() przy zapisie i URLDecoder.decode() przy odczycie. Uwaga na zepsute % od klienta.', solution: imp(...S_IMP, CK, CM, OPT, UE, UD, SC) + SERWER + BROWSER + CALL + COOKIE + `static Optional<String> decoded(HttpServletRequest request, String name) {
    try {
        return cookie(request, name).map(value -> URLDecoder.decode(value, StandardCharsets.UTF_8));
    } catch (IllegalArgumentException e) { // klient przysłał np. 100%
        return Optional.empty();
    }
}

` + get('CityServlet', UTF + `if (request.getParameter("zapisz") != null) {
    String city = "Nowy Targ, żółty";
    try {
        response.addCookie(new Cookie("miasto", city));
    } catch (IllegalArgumentException e) {
        System.out.println("bez kodowania: zabroniony znak");
    }
    response.addCookie(new Cookie("miasto", URLEncoder.encode(city, StandardCharsets.UTF_8)));
    return;
}
response.getWriter().print(decoded(request, "miasto").orElse("nie wiem"));`) + main(`try (Server server = new Server().add("/", new CityServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(browser.send("GET", "/?zapisz=1").headers().firstValue("Set-Cookie").orElseThrow()); // miasto=Nowy+Targ%2C+%C5%BC...
    System.out.println(browser.get("/")); // Nowy Targ, żółty
    System.out.println(call(server, "GET", "/", "", "Cookie", "miasto=100%").body()); // nie wiem
}`) },
    8: { prompt: 'Policz odwiedziny w ciasteczku. Klient może wpisać „abc”, -5 albo miliard: wtedy zacznij od 1. Pokaż normalne i podrobione wartości.', hint: 'Dopuść 1–4 cyfry wzorem i dopiero wtedy użyj parseInt().', solution: imp(...S_IMP, CK, CM, OPT) + SERWER + BROWSER + CALL + COOKIE + get('CounterServlet', `int visits = cookie(request, "wizyty").filter(value -> value.matches("[1-9][0-9]{0,3}")).map(Integer::parseInt).orElse(0) + 1;
response.addCookie(new Cookie("wizyty", String.valueOf(visits)));
response.getWriter().print(visits);`) + main(`try (Server server = new Server().add("/", new CounterServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(browser.get("/") + " " + browser.get("/") + " " + browser.get("/")); // 1 2 3
    for (String forged : new String[]{"abc", "-5", "1000000000", "41"}) {
        System.out.println(forged + " -> " + call(server, "GET", "/", "", "Cookie", "wizyty=" + forged).body());
    }
}
// abc, -5 i miliard dają 1, a 41 daje 42. Dobrej liczbie wciąż nie wiadomo, czy ufać: klient mógł ją wpisać.`) },
    9: { prompt: 'Podpisz ciasteczko rabat=10, by klient nie zmienił go na 90. Użyj HMAC-SHA256 i porównania odpornego na pomiar czasu.', hint: 'Wartość to „10.podpis”. Mac z tajnym kluczem serwera, HexFormat i MessageDigest.isEqual().', solution: imp(...S_IMP, CK, OPT, SC, 'javax.crypto.Mac', 'javax.crypto.spec.SecretKeySpec', 'security.GeneralSecurityException', 'security.MessageDigest', 'util.HexFormat') + SERWER + CALL + COOKIE + `static final byte[] KEY = "tylko-do-cwiczen-klucz-z-konfiguracji".getBytes(StandardCharsets.UTF_8);

static String sign(String name, String value) {
    try {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(KEY, "HmacSHA256"));
        return value + "." + HexFormat.of().formatHex(mac.doFinal((name + "=" + value).getBytes(StandardCharsets.UTF_8)));
    } catch (GeneralSecurityException e) {
        throw new IllegalStateException(e);
    }
}

static Optional<String> verify(String name, String signed) {
    int dot = signed.lastIndexOf('.');
    if (dot < 0) return Optional.empty();
    String value = signed.substring(0, dot);
    boolean same = MessageDigest.isEqual(sign(name, value).getBytes(StandardCharsets.UTF_8), signed.getBytes(StandardCharsets.UTF_8));
    return same ? Optional.of(value) : Optional.empty();
}

` + get('DiscountServlet', `Optional<String> discount = cookie(request, "rabat").flatMap(signed -> verify("rabat", signed));
response.getWriter().print("rabat " + discount.orElse("0") + "%");`) + main(`String signed = sign("rabat", "10");
try (Server server = new Server().add("/", new DiscountServlet()).start()) {
    for (String value : new String[]{signed, signed.replaceFirst("10", "90"), "90", sign("inne", "90")}) {
        System.out.println(call(server, "GET", "/", "", "Cookie", "rabat=" + value).body());
    }
}
// rabat 10%, 0%, 0%, 0% (podpis innego ciasteczka też nie pasuje, bo podpisujemy nazwę)
// Podpis nie ukrywa wartości i nie zabrania użyć jej jutro. Do tego dodaj datę ważności.`) },
    10: { prompt: 'Sprawdź, jakie wartości przyjmie klasa Cookie: „ala”, „a b”, „a;b”, „a,b”, „a=b”, „ż” i tekst z nową linią. Czemu nowa linia jest groźna?', hint: 'Wyjątek poleci przy response.addCookie(), a nie w konstruktorze.', solution: imp(...S_IMP, CK, UE, SC) + SERWER + get('TryServlet', `try {
    response.addCookie(new Cookie("x", request.getParameter("w")));
    response.getWriter().print("przyjęte");
} catch (IllegalArgumentException e) {
    response.getWriter().print("odrzucone");
}`.replace(/^/, UTF)) + main(`try (Server server = new Server().add("/", new TryServlet()).start()) {
    for (String value : new String[]{"ala", "a b", "a;b", "a,b", "a=b", "ż", "a\\r\\nSet-Cookie: rola=admin"}) {
        String shown = value.replace("\\r\\n", "\\\\r\\\\n");
        System.out.println("[" + shown + "] " + server.get("/?w=" + URLEncoder.encode(value, StandardCharsets.UTF_8)));
    }
}
// przyjęte: ala, a=b, ż; odrzucone: spacja, średnik, przecinek i nowa linia
// Nowa linia pozwoliłaby klientowi dopisać własny nagłówek do odpowiedzi.`) },
    11: { prompt: 'Wybierz język strony: ciasteczko, potem Accept-Language, na końcu polski. Obsługujesz pl, en i de. Nieznane wartości pomijaj.', hint: 'request.getLocales() daje języki w kolejności. getLocale() bez nagłówka zwraca język serwera, więc sprawdź getHeader().', solution: imp(...S_IMP, CK, OPT, 'util.Set', 'util.Collections', 'util.Locale') + SERWER + CALL + COOKIE + `static final Set<String> KNOWN = Set.of("pl", "en", "de");

static String language(HttpServletRequest request) {
    Optional<String> chosen = cookie(request, "jezyk").filter(KNOWN::contains);
    if (chosen.isPresent()) return chosen.get(); // świadomy wybór jest ważniejszy
    if (request.getHeader("Accept-Language") == null) return "pl";
    return Collections.list(request.getLocales()).stream().map(Locale::getLanguage).filter(KNOWN::contains).findFirst().orElse("pl");
}

` + get('PageServlet', 'response.setHeader("Vary", "Cookie, Accept-Language");\nresponse.getWriter().print(language(request));') + main(`try (Server server = new Server().add("/", new PageServlet()).start()) {
    System.out.println(call(server, "GET", "/", "", "Cookie", "jezyk=en", "Accept-Language", "de").body()); // en
    System.out.println(call(server, "GET", "/", "", "Cookie", "jezyk=xx", "Accept-Language", "fr,de;q=0.8,en;q=0.5").body()); // de
    System.out.println(server.get("/")); // pl
}`) },
    12: { prompt: 'Przycisk „tryb ciemny”: POST /motyw przełącza ciasteczko i wraca przez 303. GET / pokazuje klasę CSS. Kliknij trzy razy.', hint: 'Wartość spoza jasny/ciemny traktuj jak jasny.', solution: imp(...S_IMP, CK, CM, OPT) + SERWER + BROWSER + COOKIE + post('ThemeServlet', `boolean dark = cookie(request, "motyw").orElse("jasny").equals("ciemny");
Cookie theme = new Cookie("motyw", dark ? "jasny" : "ciemny");
theme.setPath("/");
theme.setMaxAge(60 * 60 * 24 * 365);
response.addCookie(theme);
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/");`, '') + get('PageServlet', `String theme = cookie(request, "motyw").filter("ciemny"::equals).orElse("jasny"); // tylko dwie możliwe wartości w HTML
response.getWriter().print("<body class=\\"" + theme + "\\">");`) + main(`try (Server server = new Server().add("/", new PageServlet()).add("/motyw", new ThemeServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(browser.get("/"));
    for (int i = 0; i < 3; i++) {
        int code = browser.send("POST", "/motyw").statusCode();
        System.out.println(code + " " + browser.get("/"));
    }
}
// jasny, 303 ciemny, 303 jasny, 303 ciemny
// HTTP nie rozstrzyga kolizji dwóch kart: wygra ostatnie kliknięcie i to wystarczy.`) },
    13: { prompt: 'Zrób „zapamiętaj mnie”: losowy token w ciasteczku, na serwerze tylko jego skrót i właściciel. Każde użycie wymienia token, a stary przestaje działać.', hint: 'SecureRandom 32 bajty, SHA-256, map.remove(skrót) przy użyciu.', solution: imp(...S_IMP, CK, CM, OPT, MAP, 'util.concurrent.ConcurrentHashMap', SC, 'security.GeneralSecurityException', 'security.MessageDigest', 'security.SecureRandom', 'util.HexFormat') + SERWER + BROWSER + CALL + COOKIE + `static String sha256(String text) {
    try {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
    } catch (GeneralSecurityException e) {
        throw new IllegalStateException(e);
    }
}

static class Remember {
    final Map<String, String> owners = new ConcurrentHashMap<>(); // skrót tokenu -> osoba

    void give(HttpServletResponse response, String user) {
        byte[] random = new byte[32];
        new SecureRandom().nextBytes(random);
        String token = HexFormat.of().formatHex(random);
        owners.put(sha256(token), user);
        Cookie cookie = new Cookie("pamiec", token);
        cookie.setPath("/");
        cookie.setHttpOnly(true); // na prawdziwej stronie dodaj też Secure i SameSite
        cookie.setMaxAge(60 * 60 * 24 * 14);
        response.addCookie(cookie);
    }
}

static class AccountServlet extends HttpServlet {
    private final transient Remember remember;

    AccountServlet(Remember remember) {
        this.remember = remember;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        remember.give(response, "Ala"); // po sprawdzeniu hasła
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String user = cookie(request, "pamiec").map(token -> remember.owners.remove(sha256(token))).orElse(null); // jednorazowy
        if (user != null) remember.give(response, user);
        response.getWriter().print(user == null ? "zaloguj sie" : "witaj " + user);
    }
}

` + main(`Remember remember = new Remember();
try (Server server = new Server().add("/konto", new AccountServlet(remember)).start()) {
    Browser browser = new Browser(server);
    System.out.println(browser.get("/konto")); // zaloguj sie
    browser.send("POST", "/konto");
    String stolen = browser.cookies.getCookieStore().getCookies().get(0).getValue();
    System.out.println(browser.get("/konto") + ", " + browser.get("/konto")); // witaj Ala, witaj Ala
    System.out.println("stary token: " + call(server, "GET", "/konto", "", "Cookie", "pamiec=" + stolen).body()); // zaloguj sie
    System.out.println("token w bazie jawnie: " + remember.owners.containsKey(stolen)); // false
}`) },
    14: { prompt: 'Pokaż komunikat „Zapisano” dokładnie raz, bez sesji: POST ustawia krótkie ciasteczko, a GET odczytuje je i od razu usuwa.', hint: 'Do ciasteczka wpisz kod komunikatu, a nie tekst. Klient mógłby podstawić własny.', solution: imp(...S_IMP, CK, CM, OPT, MAP) + SERWER + BROWSER + CALL + COOKIE + `static Cookie message(String code, int seconds) {
    Cookie cookie = new Cookie("komunikat", code);
    cookie.setPath("/");
    cookie.setHttpOnly(true);
    cookie.setMaxAge(seconds);
    return cookie;
}

` + KL('ProfileServlet', `private static final Map<String, String> TEXTS = Map.of("zapisano", "Zapisano zmiany", "usunieto", "Usunięto konto");

` + metoda('doPost', `response.addCookie(message("zapisano", 30));
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/profil");`, '') + '\n\n' + metoda('doGet', UTF + `Optional<String> code = cookie(request, "komunikat");
if (code.isPresent()) response.addCookie(message("", 0));
response.getWriter().print("profil; " + code.map(TEXTS::get).orElse("bez komunikatu"));`)) + main(`try (Server server = new Server().add("/profil", new ProfileServlet()).start()) {
    Browser browser = new Browser(server);
    browser.send("POST", "/profil");
    System.out.println(browser.get("/profil")); // profil; Zapisano zmiany
    System.out.println(browser.get("/profil")); // profil; bez komunikatu
    System.out.println(call(server, "GET", "/profil", "", "Cookie", "komunikat=Zadzwon-pod-12345").body()); // bez komunikatu
}`) },
    15: { prompt: 'Udowodnij, że każda przeglądarka ma własne ciasteczka: dwie zwiększają licznik na przemian. Pokaż też licznik w polu serwletu, wspólny dla wszystkich.', hint: 'Dwa obiekty Browser. Pole serwletu zrób jako AtomicInteger.', solution: imp(...S_IMP, CK, CM, OPT, 'util.concurrent.atomic.AtomicInteger') + SERWER + BROWSER + COOKIE + get('CountersServlet', `int own = cookie(request, "moje").filter(value -> value.matches("[0-9]{1,4}")).map(Integer::parseInt).orElse(0) + 1;
response.addCookie(new Cookie("moje", String.valueOf(own)));
response.getWriter().print("moje " + own + ", wszystkich " + all.incrementAndGet());`, 'private final AtomicInteger all = new AtomicInteger();') + main(`try (Server server = new Server().add("/", new CountersServlet()).start()) {
    Browser ala = new Browser(server), olek = new Browser(server);
    System.out.println("Ala: " + ala.get("/")); // moje 1, wszystkich 1
    System.out.println("Olek: " + olek.get("/")); // moje 1, wszystkich 2
    System.out.println("Ala: " + ala.get("/")); // moje 2, wszystkich 3
}`) },
    16: { prompt: 'Statystyki tylko za zgodą: bez niej nie wystawiaj ciasteczka „stat”. Wycofanie zgody ma je usunąć. Ciasteczko języka działa zawsze.', hint: 'Jedna metoda put(response, nazwa, wartość, sekundy). Zgodę zapisuj jako tak/nie.', solution: imp(...S_IMP, CK, CM, OPT, 'util.TreeSet', 'util.Set', 'net.HttpCookie') + SERWER + BROWSER + COOKIE + `static void put(HttpServletResponse response, String name, String value, int seconds) {
    Cookie cookie = new Cookie(name, value);
    cookie.setPath("/");
    cookie.setMaxAge(seconds);
    response.addCookie(cookie);
}

` + get('PageServlet', `put(response, "jezyk", "pl", 3600); // potrzebne do działania strony
if (cookie(request, "zgoda").orElse("nie").equals("tak")) put(response, "stat", "s1", 3600);`, '', '') + post('ConsentServlet', `boolean agreed = "tak".equals(request.getParameter("zgoda"));
put(response, "zgoda", agreed ? "tak" : "nie", 3600);
if (!agreed) put(response, "stat", "", 0);`, '') + `static Set<String> names(Browser browser) {
    Set<String> names = new TreeSet<>();
    for (HttpCookie cookie : browser.cookies.getCookieStore().getCookies()) names.add(cookie.getName());
    return names;
}

` + main(`try (Server server = new Server().add("/", new PageServlet()).add("/zgoda", new ConsentServlet()).start()) {
    Browser browser = new Browser(server);
    browser.get("/");
    System.out.println("przed zgodą: " + names(browser)); // [jezyk]
    browser.send("POST", "/zgoda?zgoda=tak");
    browser.get("/");
    System.out.println("po zgodzie: " + names(browser)); // [jezyk, stat, zgoda]
    browser.send("POST", "/zgoda?zgoda=nie");
    browser.get("/");
    System.out.println("po wycofaniu: " + names(browser)); // [jezyk, zgoda]
}`) },
    17: { prompt: 'Napisz kontrolera nagłówków Set-Cookie: wskaż brak HttpOnly, Secure i SameSite oraz niedozwolone SameSite=None bez Secure.', hint: 'Podziel po „;”, obetnij spacje, porównuj bez wielkości liter.', solution: imp(LI, AL, 'util.Locale') + `static List<String> audit(String header) {
    List<String> attributes = new ArrayList<>();
    String[] parts = header.split(";");
    for (int i = 1; i < parts.length; i++) attributes.add(parts[i].strip().toLowerCase(Locale.ROOT)); // 0 to nazwa=wartość
    List<String> problems = new ArrayList<>();
    if (!attributes.contains("httponly")) problems.add("brak HttpOnly");
    if (!attributes.contains("secure")) problems.add("brak Secure");
    if (attributes.stream().noneMatch(attribute -> attribute.startsWith("samesite="))) problems.add("brak SameSite");
    if (attributes.contains("samesite=none") && !attributes.contains("secure")) problems.add("None wymaga Secure");
    return problems;
}

` + main(`for (String header : List.of("JSESSIONID=t7; Path=/; HttpOnly", "s=1; Path=/; Secure; HttpOnly; SameSite=Lax",
        "r=1; samesite=None; httponly", "secure=1; Path=/")) {
    System.out.println(header.split(";")[0] + ": " + audit(header));
}
// JSESSIONID: brak Secure i SameSite; s: []; r: brak Secure, None wymaga Secure; secure=1 to tylko nazwa, więc trzy braki`, '') },
    18: { prompt: 'Wystaw dwa ciasteczka: jedno z Secure, drugie bez. Sprawdź przez HTTP, które klient odeśle. Co to znaczy przy testach na localhost?', hint: 'CookieManager zapisuje Secure, ale nie wyśle go przez http.', solution: imp(...S_IMP, CK, CM) + SERWER + BROWSER + get('SetServlet', `Cookie secure = new Cookie("bezpieczne", "1");
secure.setSecure(true);
response.addCookie(secure);
response.addCookie(new Cookie("zwykle", "1"));`, '', '') + get('ReadServlet', READ) + main(`try (Server server = new Server().add("/ustaw", new SetServlet()).add("/", new ReadServlet()).start()) {
    Browser browser = new Browser(server);
    browser.get("/ustaw");
    System.out.println("zapisane: " + browser.cookies.getCookieStore().getCookies().size()); // 2
    System.out.println("wysłane: " + browser.get("/")); // zwykle=1
}
// Logowanie „nie działa” przez HTTP, choć kod jest dobry. Przeglądarki zwykle robią wyjątek dla localhost,
// ale HttpClient nie. W testach użyj HTTPS albo wyłącz Secure ustawieniem, nigdy na stałe.`) },
    19: { prompt: 'Trzymaj w ciasteczku krótką listę numerów „do porównania”, najwyżej 4. Dodawanie, powtórka, piąty i podrobiona wartość „7,abc,-1”.', hint: 'Przecinek w ciasteczku jest zabroniony, więc użyj kropki albo minusa.', solution: imp(...S_IMP, CK, CM, OPT, 'util.LinkedHashSet', 'util.Set') + SERWER + BROWSER + CALL + COOKIE + `static Set<String> ids(HttpServletRequest request) {
    Set<String> ids = new LinkedHashSet<>();
    for (String id : cookie(request, "porownaj").orElse("").split("\\\\.")) {
        if (id.matches("[1-9][0-9]{0,8}") && ids.size() < 4) ids.add(id); // resztę pomijamy
    }
    return ids;
}

` + get('CompareServlet', UTF + `Set<String> ids = ids(request);
String added = request.getParameter("dodaj");
if (added != null && added.matches("[1-9][0-9]{0,8}")) {
    if (ids.size() == 4 && !ids.contains(added)) {
        response.getWriter().print("najwyżej 4: " + ids);
        return;
    }
    ids.add(added);
    response.addCookie(new Cookie("porownaj", String.join(".", ids)));
}
response.getWriter().print(ids);`) + main(`try (Server server = new Server().add("/", new CompareServlet()).start()) {
    Browser browser = new Browser(server);
    for (int id : new int[]{7, 8, 7, 9, 3, 5}) System.out.println(browser.get("/?dodaj=" + id));
    System.out.println(call(server, "GET", "/", "", "Cookie", "porownaj=7.abc.-1").body()); // [7]
}
// [7], [7, 8], [7, 8], [7, 8, 9], [7, 8, 9, 3], najwyżej 4: …`) },
    20: { prompt: 'Sprawdź, co się dzieje, gdy ciasteczek jest za dużo: wysyłaj po 1000 znaków i zwiększaj ich liczbę, aż Tomcat odmówi.', hint: 'Początek żądania razem z nagłówkami ma limit 8192 bajtów. Klient dostanie 400.', solution: imp(...S_IMP) + SERWER + CALL + get('PageServlet', 'response.getWriter().print("ok");') + main(`try (Server server = new Server().add("/", new PageServlet()).start()) {
    for (int count = 6; count <= 9; count++) {
        StringBuilder header = new StringBuilder();
        for (int i = 0; i < count; i++) header.append(i == 0 ? "" : "; ").append("c").append(i).append("=").append("x".repeat(1000));
        System.out.println(count + " ciasteczek po 1 KB: " + call(server, "GET", "/", "", "Cookie", header.toString()).statusCode());
    }
}
// 6: 200, 7: 200, 8: 400, 9: 400. Klient nie wejdzie na żadną stronę, dopóki sam nie wyczyści ciasteczek.
// Dlatego trzymaj w nich krótki numer, a dane na serwerze. Jedno ciasteczko ma zwykle limit 4 KB.`) },
    21: { prompt: 'Zapamiętaj 3 ostatnio oglądane produkty: najnowszy na początku, powtórka przeskakuje na początek, najstarszy wypada.', hint: 'Lista: remove(id), addFirst(id), przycięcie do 3. W ciasteczku rozdziel kropkami.', solution: imp(...S_IMP, CK, CM, OPT, LI, AL) + SERWER + BROWSER + COOKIE + get('ProductServlet', `List<String> recent = new ArrayList<>();
for (String id : cookie(request, "ostatnie").orElse("").split("\\\\.")) if (id.matches("[0-9]{1,9}")) recent.add(id);
String id = request.getParameter("id");
if (id != null && id.matches("[0-9]{1,9}")) {
    recent.remove(id);
    recent.add(0, id);
    if (recent.size() > 3) recent = recent.subList(0, 3);
    Cookie cookie = new Cookie("ostatnie", String.join(".", recent));
    cookie.setPath("/");
    cookie.setMaxAge(60 * 60 * 24 * 30);
    response.addCookie(cookie);
}
response.getWriter().print(recent);`) + main(`try (Server server = new Server().add("/produkt", new ProductServlet()).start()) {
    Browser browser = new Browser(server);
    for (int id : new int[]{1, 2, 3, 1, 4}) System.out.println(browser.get("/produkt?id=" + id));
}
// [1], [2, 1], [3, 2, 1], [1, 3, 2], [4, 1, 3]`) },
    22: { prompt: 'Dodaj ciasteczko przed treścią i po flushBuffer(). Pokaż, że drugie znika bez błędu, i zabezpiecz kod sprawdzeniem.', hint: 'response.isCommitted() mówi, czy nagłówki już poszły.', solution: imp(...S_IMP, CK) + SERWER + `static void addCookie(HttpServletResponse response, Cookie cookie) {
    if (response.isCommitted()) throw new IllegalStateException("za późno na ciasteczko " + cookie.getName());
    response.addCookie(cookie);
}

` + get('LateServlet', `response.addCookie(new Cookie("wczesne", "1"));
response.getWriter().print("tresc");
response.flushBuffer(); // nagłówki już wysłane
response.addCookie(new Cookie("pozne", "1")); // nic się nie dzieje
try {
    addCookie(response, new Cookie("pozne", "1"));
} catch (IllegalStateException e) {
    System.out.println("serwer: " + e.getMessage());
}`) + main(`try (Server server = new Server().add("/", new LateServlet()).start()) {
    System.out.println("klient: " + server.send("GET", "/").headers().allValues("Set-Cookie"));
}
// serwer: za późno na ciasteczko pozne; klient: [wczesne=1]`) },
    23: { prompt: 'Test dwóch wersji strony: nowy gość dostaje wersję A lub B i zostaje przy niej. Sprawdź stałość wyboru i podział 200 gości.', hint: 'Losuj raz i zapisz w ciasteczku. Wartość inną niż A i B losuj ponownie.', solution: imp(...S_IMP, CK, CM, OPT, 'util.Random') + SERWER + BROWSER + COOKIE + get('ExperimentServlet', `String version = cookie(request, "wersja").filter(value -> value.equals("A") || value.equals("B")).orElse(null);
if (version == null) {
    synchronized (random) {
        version = random.nextBoolean() ? "A" : "B";
    }
    Cookie cookie = new Cookie("wersja", version);
    cookie.setMaxAge(60 * 60 * 24 * 30);
    response.addCookie(cookie);
}
response.getWriter().print(version);`, 'private final Random random = new Random(7); // stałe ziarno tylko w ćwiczeniu') + main(`try (Server server = new Server().add("/", new ExperimentServlet()).start()) {
    Browser guest = new Browser(server);
    String first = guest.get("/");
    boolean stable = true;
    for (int i = 0; i < 20; i++) stable &= guest.get("/").equals(first);
    System.out.println("ten sam gość, ta sama wersja: " + stable); // true
    int a = 0;
    for (int i = 0; i < 200; i++) if (server.get("/").equals("A")) a++; // bez pamięci: za każdym razem nowy gość
    System.out.println("wersja A u około połowy: " + (a > 70 && a < 130)); // true
}`) },
    24: { prompt: 'Napisz własny mały słoik na ciasteczka: zapamiętuje Set-Cookie, usuwa przy Max-Age=0 i buduje nagłówek Cookie. Zaloguj się nim zwykłym HttpClient.', hint: 'HttpCookie.parse(nagłówek) oddaje nazwę, wartość i getMaxAge().', solution: imp(...S_IMP, CK, OPT, MAP, 'util.TreeMap', 'net.HttpCookie', 'util.stream.Collectors') + SERWER + CALL + COOKIE + `static class Jar {
    private final Map<String, String> cookies = new TreeMap<>(); // uproszczenie: jedna strona i jedna ścieżka

    void remember(HttpResponse<?> response) {
        for (String header : response.headers().allValues("Set-Cookie")) {
            HttpCookie cookie = HttpCookie.parse(header).get(0);
            if (cookie.getMaxAge() == 0) cookies.remove(cookie.getName());
            else cookies.put(cookie.getName(), cookie.getValue());
        }
    }

    String header() {
        return cookies.entrySet().stream().map(cookie -> cookie.getKey() + "=" + cookie.getValue()).collect(Collectors.joining("; "));
    }
}

` + get('AccountServlet', `String action = request.getServletPath();
if (action.equals("/login")) {
    response.addCookie(new Cookie("bilet", "t7"));
    response.addCookie(new Cookie("jezyk", "pl"));
} else if (action.equals("/wyloguj")) {
    Cookie cookie = new Cookie("bilet", "");
    cookie.setMaxAge(0);
    response.addCookie(cookie);
}
response.getWriter().print(cookie(request, "bilet").isPresent() ? "Ala" : "gosc");`) + main(`Jar jar = new Jar();
try (Server server = new Server().add("/konto", new AccountServlet()).add("/login", new AccountServlet()).add("/wyloguj", new AccountServlet()).start()) {
    for (String path : new String[]{"/konto", "/login", "/konto", "/wyloguj", "/konto"}) {
        HttpResponse<String> response = call(server, "GET", path, "", "Cookie", jar.header());
        jar.remember(response);
        System.out.println(path + ": " + response.body() + " [" + jar.header() + "]");
    }
}
// /konto gosc; /login: słoik ma bilet=t7; jezyk=pl; /konto Ala; /wyloguj; /konto gosc [jezyk=pl]`) },
    25: { prompt: 'Napisz pathMatches(ścieżkaCiasteczka, ścieżkaŻądania). Sprawdź /sklep dla /sklep, /sklep/kasa, /sklepik i /. Zwykłe startsWith() to za mało.', hint: 'Równe albo początek zakończony ukośnikiem, albo następny znak to ukośnik.', solution: imp() + `static boolean pathMatches(String cookiePath, String requestPath) {
    if (requestPath.equals(cookiePath)) return true;
    if (!requestPath.startsWith(cookiePath)) return false;
    return cookiePath.endsWith("/") || requestPath.charAt(cookiePath.length()) == '/';
}

static String defaultPath(String requestPath) { // gdy serwer nie podał Path
    int last = requestPath.lastIndexOf('/');
    return last <= 0 ? "/" : requestPath.substring(0, last);
}

` + main(`for (String request : new String[]{"/sklep", "/sklep/kasa", "/sklepik", "/"}) {
    System.out.println(request + ": " + pathMatches("/sklep", request) + ", startsWith: " + request.startsWith("/sklep"));
}
System.out.println("dla /: " + pathMatches("/", "/konto")); // true
System.out.println("domyślna dla /sklep/koszyk: " + defaultPath("/sklep/koszyk")); // /sklep
// /sklepik: false, choć startsWith() mówi true
// Path to wygoda, a nie zabezpieczenie: inna strona w tej samej domenie i tak może sięgnąć po ciasteczko.`, '') },
    26: { prompt: 'Wystaw dwa ciasteczka „k” z różnymi ścieżkami: / i /sklep. Sprawdź kolejność w żądaniu i wyjaśnij, skąd biorą się „duchy” starych ustawień.', hint: 'Klient odsyła najpierw dłuższą ścieżkę. getCookies() nie zdradzi ścieżki.', solution: imp(...S_IMP, CK, CM) + SERWER + BROWSER + get('SetServlet', `for (String path : new String[]{"/", "/sklep"}) {
    Cookie cookie = new Cookie("k", path.equals("/") ? "nowe" : "stare");
    cookie.setPath(path);
    response.addCookie(cookie);
}`, '', '') + get('ReadServlet', `for (Cookie cookie : request.getCookies()) response.getWriter().print(cookie.getValue() + " (sciezka " + cookie.getPath() + ") ");`) + main(`try (Server server = new Server().add("/ustaw", new SetServlet()).add("/", new ReadServlet()).start()) {
    Browser browser = new Browser(server);
    browser.get("/ustaw");
    System.out.println("/konto: " + browser.get("/konto")); // nowe
    System.out.println("/sklep/kasa: " + browser.get("/sklep/kasa")); // stare, nowe
}
// Po zmianie Path w kodzie stare ciasteczko zostaje u klientów i w /sklep wygrywa. Ścieżka w getPath() to zawsze null.
// Rozwiązanie: usuń stare z jego ścieżką albo nazwij nowe inaczej.`) },
    27: { prompt: 'Sprawdź regułę nazw __Host-: wymaga Secure, Path=/ i braku Domain. Napisz hostCookie(nazwa, wartość) i kontroler acceptable(nagłówek).', hint: 'Przeglądarka odrzuci ciasteczko, które łamie regułę. HttpClient jej nie zna, dlatego sprawdzasz sam.', solution: imp(CK, LI, 'util.Arrays', 'util.Locale') + `static Cookie hostCookie(String name, String value) {
    Cookie cookie = new Cookie("__Host-" + name, value);
    cookie.setPath("/");
    cookie.setSecure(true);
    cookie.setHttpOnly(true);
    cookie.setAttribute("SameSite", "Lax");
    return cookie; // celowo bez setDomain()
}

static boolean acceptable(String header) {
    if (!header.startsWith("__Host-")) return true;
    List<String> parts = Arrays.stream(header.split(";")).skip(1).map(part -> part.strip().toLowerCase(Locale.ROOT)).toList();
    return parts.contains("secure") && parts.contains("path=/") && parts.stream().noneMatch(part -> part.startsWith("domain="));
}

` + main(`for (String header : List.of("__Host-s=1; Path=/; Secure", "__Host-s=1; Path=/konto; Secure", "__Host-s=1; Path=/",
        "__Host-s=1; Path=/; Secure; Domain=sklep.example", "s=1; Path=/konto")) {
    System.out.println(acceptable(header) + "  " + header);
}
Cookie cookie = hostCookie("sesja", "t7");
System.out.println(cookie.getName() + " " + cookie.getPath() + " " + cookie.getSecure() + " " + cookie.getDomain()); // __Host-sesja / true null
// true, false, false, false, true. Dzięki temu poddomena nie podrzuci własnego ciasteczka o tej nazwie.`, '') },
    28: { prompt: 'Wylogowanie ma usunąć wszystkie ciasteczka aplikacji oprócz języka. Lista nazw jest w jednym miejscu, razem ze ścieżkami.', hint: 'Mapa nazwa → ścieżka. Dodaj nagłówek Clear-Site-Data: "cache".', solution: imp(...S_IMP, CK, CM, MAP, 'util.TreeSet', 'util.Set', 'net.HttpCookie') + SERWER + BROWSER + `static final Map<String, String> PRIVATE = Map.of("bilet", "/", "koszyk", "/sklep", "ostatnie", "/");

static Cookie cookie(String name, String value, String path, int seconds) {
    Cookie cookie = new Cookie(name, value);
    cookie.setPath(path);
    cookie.setMaxAge(seconds);
    return cookie;
}

` + post('LoginServlet', `PRIVATE.forEach((name, path) -> response.addCookie(cookie(name, "1", path, 3600)));
response.addCookie(cookie("jezyk", "pl", "/", 3600));`, '') + post('LogoutServlet', `PRIVATE.forEach((name, path) -> response.addCookie(cookie(name, "", path, 0)));
response.setHeader("Clear-Site-Data", "\\"cache\\""); // przycisk „Wstecz” nie pokaże konta z kopii
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`, '') + `static Set<String> names(Browser browser) {
    Set<String> names = new TreeSet<>();
    for (HttpCookie cookie : browser.cookies.getCookieStore().getCookies()) names.add(cookie.getName());
    return names;
}

` + main(`try (Server server = new Server().add("/login", new LoginServlet()).add("/wyloguj", new LogoutServlet()).start()) {
    Browser browser = new Browser(server);
    browser.send("POST", "/login");
    System.out.println(names(browser)); // [bilet, jezyk, koszyk, ostatnie]
    browser.send("POST", "/wyloguj");
    System.out.println(names(browser)); // [jezyk]
}
// Najważniejsze i tak dzieje się na serwerze: bilet musi zostać skreślony także z jego listy.`) },
    29: { prompt: 'Oblicz, do kiedy żyje ciasteczko: Max-Age jest ważniejsze niż Expires, brak obu to „do zamknięcia”, a Max-Age zero lub ujemne to „usuń”.', hint: 'Datę Expires czyta DateTimeFormatter.RFC_1123_DATE_TIME. Teraz podaj jako Instant.', solution: imp('time.Instant', 'time.ZonedDateTime', 'time.format.DateTimeFormatter', 'util.Locale') + `static String livesUntil(String header, Instant now) {
    String expires = null;
    for (String part : header.split(";")) {
        String text = part.strip(), lower = text.toLowerCase(Locale.ROOT);
        if (lower.startsWith("max-age=")) {
            long seconds = Long.parseLong(text.substring(8));
            return seconds <= 0 ? "usuń" : now.plusSeconds(seconds).toString(); // Expires już nas nie obchodzi
        }
        if (lower.startsWith("expires=")) expires = text.substring(8);
    }
    if (expires == null) return "do zamknięcia przeglądarki";
    Instant end = ZonedDateTime.parse(expires, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant();
    return end.isAfter(now) ? end.toString() : "usuń";
}

` + main(`Instant now = Instant.parse("2026-01-01T12:00:00Z");
String future = "Expires=Fri, 02 Jan 2026 12:00:00 GMT", past = "Expires=Thu, 01 Jan 1970 00:00:10 GMT";
for (String header : new String[]{"a=1", "a=1; Max-Age=3600", "a=1; " + future, "a=1; " + past, "a=1; " + past + "; Max-Age=60", "a=; Max-Age=0; " + future}) {
    System.out.println(header.split("; ", 2)[header.contains("; ") ? 1 : 0] + " -> " + livesUntil(header, now));
}
// do zamknięcia; 13:00; 2 stycznia 12:00; usuń; 12:01 (Max-Age wygrywa); usuń`, '') },
    30: { prompt: 'Zbuduj ustawienia strony: język, motyw i wielkość liter w jednym ciasteczku „pl.ciemny.18”. POST sprawdza i zapisuje, GET czyta i naprawia złe, DELETE przywraca domyślne.', hint: 'Rekord Settings z parse() i toCookie(). Zły zapis od klienta daje wartości domyślne.', solution: imp(...S_IMP, CK, CM, OPT) + SERWER + BROWSER + CALL + COOKIE + `record Settings(String language, String theme, int size) {
    static final Settings DEFAULT = new Settings("pl", "jasny", 16);

    static Optional<Settings> of(String language, String theme, String size) {
        boolean valid = language != null && language.matches("pl|en|de") && theme != null && theme.matches("jasny|ciemny")
                && size != null && size.matches("1[2-9]|2[0-4]"); // od 12 do 24
        return valid ? Optional.of(new Settings(language, theme, Integer.parseInt(size))) : Optional.empty();
    }

    static Settings parse(String text) {
        String[] parts = text.split("\\\\.");
        return parts.length == 3 ? of(parts[0], parts[1], parts[2]).orElse(DEFAULT) : DEFAULT;
    }

    Cookie toCookie(int seconds) {
        Cookie cookie = new Cookie("ustawienia", language + "." + theme + "." + size);
        cookie.setPath("/");
        cookie.setMaxAge(seconds);
        cookie.setHttpOnly(true);
        cookie.setAttribute("SameSite", "Lax");
        return cookie;
    }
}

` + KL('SettingsServlet', metoda('doGet', 'response.getWriter().print(cookie(request, "ustawienia").map(Settings::parse).orElse(Settings.DEFAULT));') + '\n\n' + metoda('doPost', `Optional<Settings> settings = Settings.of(request.getParameter("jezyk"), request.getParameter("motyw"), request.getParameter("litery"));
if (settings.isEmpty()) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
response.addCookie(settings.get().toCookie(60 * 60 * 24 * 365));
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`) + '\n\n' + metoda('doDelete', `response.addCookie(Settings.DEFAULT.toCookie(0));
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`, '')) + main(`try (Server server = new Server().add("/ustawienia", new SettingsServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println("nowy gość: " + browser.get("/ustawienia"));
    System.out.println(browser.send("POST", "/ustawienia?jezyk=en&motyw=ciemny&litery=20").statusCode() + " " + browser.get("/ustawienia"));
    System.out.println(browser.send("POST", "/ustawienia?jezyk=en&motyw=ciemny&litery=900").statusCode() + " " + browser.get("/ustawienia"));
    System.out.println("podrobione: " + call(server, "GET", "/ustawienia", "", "Cookie", "ustawienia=en.<b>.20").body());
    System.out.println(browser.send("DELETE", "/ustawienia").statusCode() + " " + browser.get("/ustawienia"));
}
// pl jasny 16; 204 en ciemny 20; 400 bez zmian; podrobione: domyślne; 204 i znowu domyślne`) },
  },
  quiz: {
    1: Q('D', 'Którym nagłówkiem serwer wystawia ciasteczko?', ['Cookie', 'Location', 'X-Cookie', 'Set-Cookie'], 'Nagłówek Cookie biegnie w drugą stronę: od klienta do serwera.'),
    2: Q('D', 'Którym nagłówkiem przeglądarka odsyła ciasteczka?', ['Set-Cookie', 'Accept', 'Authorization', 'Cookie'], 'Wszystkie pasujące jadą w jednym nagłówku, rozdzielone średnikiem.'),
    3: Q('D', 'Która klasa w Jakarta Servlet opisuje ciasteczko?', ['HttpSession', 'CookieManager', 'java.net.HttpCookie', 'jakarta.servlet.http.Cookie'], 'CookieManager i HttpCookie działają po stronie klienta, czyli HttpClient.'),
    4: Q('B', 'Nie wywołano setMaxAge(). Jak długo żyje ciasteczko?', ['Rok', 'Do zamknięcia przeglądarki', 'Zero sekund', 'Do pierwszego odczytu przez serwer'], 'To ciasteczko sesyjne. Przy „przywróć karty” może jednak przetrwać zamknięcie.'),
    5: Q('A', 'Klient nie przysłał ciasteczek. Co zwróci request.getCookies()?', ['null', 'Pustą tablicę', 'Tablicę z JSESSIONID', 'Wyjątek z informacją o braku nagłówka'], 'Pętla for po null rzuci wyjątek, więc pierwszy gość zobaczy błąd 500.'),
    6: Q('A', 'Czy HttpClient w Javie sam pamięta ciasteczka?', ['Nie, trzeba dodać CookieManager', 'Tak, zawsze', 'Tak, ale tylko przez minutę', 'Tak, jeśli serwer wyśle kod 200'], 'Dodaj cookieHandler(new CookieManager()) przy budowaniu klienta.'),
    7: Q('B', 'Jak serwer usuwa ciasteczko?', ['request.removeCookie()', 'Wysyła je ponownie z Max-Age=0', 'Restartuje przeglądarkę', 'Usuwa plik z dysku klienta przez HTTP'], 'Nazwa i ścieżka muszą być takie same jak przy wystawieniu.'),
    8: Q('B', 'Dwa klienty HttpClient mają osobne CookieManager. Czy widzą wspólne ciasteczka?', ['Tak', 'Nie, to jak dwie przeglądarki', 'Tak, w jednym programie', 'Tylko wtedy, gdy łączą się z jednym serwerem'], 'Przydaje się to w testach: jeden klient to Ala, drugi to Olek.'),
    9: Q('A', 'Czemu wartość „Nowy Targ” trzeba zakodować?', ['Spacja jest zabroniona w ciasteczku', 'Jest za długa', 'Ma dwie wielkie litery', 'Bo ciasteczko przyjmuje wyłącznie cyfry'], 'Tomcat rzuci IllegalArgumentException. URLEncoder zamieni spację na plus.'),
    10: Q('B', 'Czym ciasteczko różni się od pola serwletu?', ['Niczym', 'Jest u klienta, a pole jest wspólne na serwerze', 'Pole wysyła się do klienta', 'Ciasteczko widzą wszyscy klienci naraz'], 'Licznik w polu liczy wszystkich, a w ciasteczku każdego osobno.'),
    11: Q('C', 'Co będzie w Set-Cookie po GET /a?', ['jezyk', 'pl', 'jezyk=pl', 'jezyk=pl; Path=/'], 'Bez ustawień nie ma żadnych atrybutów, także ścieżki.', G('response.addCookie(new Cookie("jezyk", "pl"));'), { z: ['GET /a'], co: 'naglowek:Set-Cookie' }),
    12: Q('A', 'Co będzie w Set-Cookie po GET /a?', ['s=1; Path=/; HttpOnly', 's=1; HttpOnly=true', 's=1', 'HttpOnly; s=1; Path=/'], 'HttpOnly to samo słowo, bez wartości. Nazwa i wartość są zawsze pierwsze.', G('Cookie cookie = new Cookie("s", "1");\ncookie.setPath("/");\ncookie.setHttpOnly(true);\nresponse.addCookie(cookie);'), { z: ['GET /a'], co: 'naglowek:Set-Cookie' }),
    13: Q('C', 'Klient pierwszy raz wysyła GET /a, bez ciasteczek. Jaki będzie kod?', ['200', '404', '500', '400'], 'getCookies() zwraca null, a pętla po null rzuca NullPointerException.', G('for (Cookie cookie : request.getCookies()) {\n    response.getWriter().print(cookie.getName());\n}'), { z: ['GET /a'], co: 'kod' }),
    14: Q('B', 'Klient wysyła Cookie: a=1; b=2. Co dostanie?', ['1', '2', 'a', 'null'], 'Pętla szuka nazwy „b” i wypisuje jej wartość.', G('for (Cookie cookie : request.getCookies()) {\n    if (cookie.getName().equals("b")) response.getWriter().print(cookie.getValue());\n}'), { z: ['GET /a'], h: ['Cookie: a=1; b=2'] }),
    15: Q('D', 'Klient wysyła Cookie: a=1; a=2. Co dostanie?', ['1', '2', '3', '1 2'], 'Dwa ciasteczka mogą mieć tę samą nazwę, gdy różnią się ścieżką. Serwer widzi oba.', G('Cookie[] cookies = request.getCookies();\nresponse.getWriter().print(cookies[0].getValue() + " " + cookies[1].getValue());'), { z: ['GET /a'], h: ['Cookie: a=1; a=2'] }),
    16: Q('D', 'Klient wysyła Cookie: a=1. Co dostanie?', ['/', '/a', '1', 'null'], 'Przeglądarka odsyła tylko nazwę i wartość. Ścieżki, czasu ani HttpOnly serwer nie zobaczy.', G('response.getWriter().print(request.getCookies()[0].getPath());'), { z: ['GET /a'], h: ['Cookie: a=1'] }),
    17: Q('C', 'Jaki kod dostanie GET /a?', ['200', '400', '500', '204'], 'addCookie() rzuca IllegalArgumentException z powodu spacji.', G('response.addCookie(new Cookie("miasto", "Nowy Targ"));\nresponse.getWriter().print("ok");'), { z: ['GET /a'], co: 'kod' }),
    18: Q('A', 'Co będzie w Set-Cookie po GET /a?', ['brak', 'a=1', 'a=1; Path=/a', 'a='], 'flushBuffer() wysłał już nagłówki. Ciasteczko ginie bez żadnego błędu.', G('response.getWriter().print("ok");\nresponse.flushBuffer();\nresponse.addCookie(new Cookie("a", "1"));'), { z: ['GET /a'], co: 'naglowek:Set-Cookie' }),
    19: Q('B', 'Klient sam wpisuje Cookie: rola=admin. Co dostanie?', ['klient', 'panel', 'Kod 403', 'Kod 401'], 'Serwer uwierzył karteczce od klienta. Rolę trzeba czytać z bazy.', G('String role = "klient";\nfor (Cookie cookie : request.getCookies()) {\n    if (cookie.getName().equals("rola")) role = cookie.getValue();\n}\nresponse.getWriter().print(role.equals("admin") ? "panel" : role);'), { z: ['GET /a'], h: ['Cookie: rola=admin'] }),
    20: Q('C', 'Klient wysyła Cookie: wizyty=abc. Jaki będzie kod?', ['200', '400', '500', '404'], 'parseInt("abc") rzuca wyjątek. Podrobione ciasteczko nie powinno psuć strony.', G('int visits = Integer.parseInt(request.getCookies()[0].getValue());\nresponse.getWriter().print(visits + 1);'), { z: ['GET /a'], co: 'kod', h: ['Cookie: wizyty=abc'] }),
    21: Q('A', 'Co wypisze:', ['-1', '0', '3600', 'null'], 'Minus jeden oznacza „bez podanego czasu”, czyli ciasteczko sesyjne.', 'import jakarta.servlet.http.Cookie;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Cookie("a", "1").getMaxAge());\n    }\n}'),
    22: Q('A', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'Domyślnie ochrony nie ma. HttpOnly i Secure trzeba włączyć samemu.', 'import jakarta.servlet.http.Cookie;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Cookie("a", "1").isHttpOnly());\n    }\n}'),
    23: Q('A', 'Co wypisze:', ['Nowy+Targ', 'Nowy Targ', 'Nowy%20Targ', 'NowyTarg'], 'URLEncoder zamienia spację na plus, a plus jest w ciasteczku dozwolony.', 'import java.net.URLEncoder;\nimport java.nio.charset.StandardCharsets;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(URLEncoder.encode("Nowy Targ", StandardCharsets.UTF_8));\n    }\n}'),
    24: Q('A', 'Co wypisze:', ['5', '0', '-1', 'Max-Age'], 'HttpCookie po stronie klienta umie rozłożyć nagłówek na części.', 'import java.net.HttpCookie;\n\npublic class Main {\n    public static void main(String[] args) {\n        HttpCookie cookie = HttpCookie.parse("Set-Cookie: a=1; Path=/x; Max-Age=5").get(0);\n        System.out.println(cookie.getMaxAge());\n    }\n}'),
    25: Q('B', 'Co wypisze:', ['2592000000', '2592000', '30', '43200'], 'Trzydzieści dni po 86 400 sekund. setMaxAge() przyjmuje sekundy, a nie milisekundy.', PR('int days = 30;\nSystem.out.println(days * 24 * 60 * 60);')),
    26: Q('C', 'Co wypisze:', ['false false', 'false true', 'true false', 'true true'], 'startsWith() uznałby /sklepik za część /sklep. Ukośnik na końcu wzoru to naprawia.', PR('String path = "/sklepik";\nSystem.out.println(path.startsWith("/sklep") + " " + path.startsWith("/sklep/"));')),
    27: Q('D', 'Co wypisze:', ['jezyk=pl', '3', 'Path=/', 'Secure'], 'Po podziale pierwsza część to nazwa i wartość, a atrybuty są dalej.', PR('String header = "jezyk=pl; Path=/; Secure";\nSystem.out.println(header.split("; ")[2]);')),
    28: Q('B', 'Co wypisze:', ['a', 'a=b=c', 'b', 'wyjątek'], 'Limit 2 dzieli tylko przy pierwszym znaku =, więc wartość może mieć następne.', PR('String[] parts = "k=a=b=c".split("=", 2);\nSystem.out.println(parts[1]);')),
    29: Q('B', 'Ciasteczko wystawiono pod /sklep/koszyk bez Path. Czy dotrze do /konto?', ['Tak', 'Nie, działa tylko w /sklep', 'Tak, ale tylko raz', 'Tylko gdy klient odświeży stronę /konto'], 'Brak Path oznacza folder strony, która je wystawiła. Zwykle chcesz setPath("/").'),
    30: Q('C', 'Ciasteczko ma Path=/, a usuwasz je z /konto/wyloguj bez podania ścieżki. Co się stanie?', ['Zniknie', 'Serwer zwróci 500', 'Zostanie', 'Zniknie, ale dopiero po godzinie'], 'Przeglądarka uzna, że mówisz o innym ciasteczku, ze ścieżką /konto.'),
    31: Q('A', 'Co robi HttpOnly?', ['Ukrywa ciasteczko przed JavaScriptem', 'Wymusza HTTP zamiast HTTPS', 'Szyfruje wartość', 'Pozwala wysłać ciasteczko tylko jeden raz'], 'Obcy skrypt wstrzyknięty na stronę nie przeczyta wtedy numeru sesji.'),
    32: Q('D', 'Co robi Secure?', ['Szyfruje wartość na dysku', 'Sprawdza hasło', 'Blokuje JavaScript', 'Pozwala wysłać ciasteczko tylko przez HTTPS'], 'Chroni drogę. Wartość na komputerze klienta nadal da się przeczytać.'),
    33: Q('C', 'Co robi SameSite=Lax?', ['Usuwa ciasteczko', 'Ogranicza je do jednej karty', 'Nie dołącza go do POST z obcej strony', 'Pozwala używać go w każdej domenie'], 'Zwykłe kliknięcie linku nadal je dołączy, więc zostaniesz zalogowany.'),
    34: Q('D', 'Czym SameSite=Strict różni się od Lax?', ['Niczym', 'Działa bez HTTPS', 'Dotyczy tylko obrazków', 'Nie dołącza ciasteczka nawet po kliknięciu linku z obcej strony'], 'Klient wchodzący z poczty zobaczy się jako niezalogowany. Dobre dla banku, uciążliwe dla sklepu.'),
    35: Q('C', 'Co jest wymagane przy SameSite=None?', ['HttpOnly', 'Path=/', 'Secure', 'Max-Age równe co najmniej jednej godzinie'], 'Bez Secure przeglądarka odrzuci takie ciasteczko. None służy np. płatnościom w ramce.'),
    36: Q('B', 'Skrypt document.cookie nie pokazuje JSESSIONID. Czy to błąd?', ['Tak, sesja nie działa', 'Nie, ma HttpOnly', 'Tak, brak ścieżki', 'Nie, bo sesja nigdy nie używa ciasteczek'], 'Tomcat ustawia HttpOnly dla numeru sesji sam. Zobaczysz go w narzędziach przeglądarki.'),
    37: Q('C', 'Logowanie działa przez HTTPS, a w teście HttpClient przez HTTP nie. Pierwszy podejrzany?', ['Zła nazwa klasy', 'Brak bazy', 'Atrybut Secure', 'Zbyt krótkie hasło użytkownika testowego'], 'CookieManager zapisał ciasteczko, ale nie wyśle go przez zwykłe HTTP.'),
    38: Q('C', 'Klient zmienił w przeglądarce rabat=10 na rabat=90. Jak to wykryć?', ['HttpOnly', 'Secure', 'Podpis HMAC', 'Dłuższa nazwa ciasteczka z rabatem'], 'Bez tajnego klucza klient nie policzy nowego podpisu. Prościej: trzymaj rabat na serwerze.'),
    39: Q('B', 'Czy podpis ukrywa wartość ciasteczka?', ['Tak', 'Nie, tylko wykrywa zmianę', 'Tak, przed JavaScriptem', 'Tylko wtedy, gdy wartość jest liczbą'], 'Wartość nadal da się przeczytać. Nie wkładaj tam nic poufnego.'),
    40: Q('B', 'Ile zwykle zmieści jedno ciasteczko?', ['4 MB', 'Około 4 KB', '255 znaków', 'Tyle, ile jest miejsca na dysku'], 'Większe przeglądarka po prostu pominie, bez komunikatu dla serwera.'),
    41: Q('D', 'Klient ma 9 ciasteczek po 1 KB i dostaje 400 na każdej stronie. Czemu?', ['Zły adres', 'Błąd w serwlecie', 'Wygasła sesja', 'Nagłówki przekroczyły limit 8 KB Tomcata'], 'Serwlet nawet się nie uruchomi. Pomoże wyczyszczenie ciasteczek i mniejsze dane.'),
    42: Q('A', 'Czemu duże ciasteczka spowalniają stronę?', ['Jadą z każdym żądaniem, też po obrazki', 'Blokują procesor serwera', 'Szyfrują się dwa razy', 'Przeglądarka czyta je z internetu'], '4 KB razy 50 plików to 200 KB wysłane w górę, zwykle wolniejszą stroną łącza.'),
    43: Q('A', 'Gdzie trzymać koszyk zalogowanego klienta?', ['Na serwerze, w sesji lub bazie', 'W ciasteczku z cenami', 'W adresie strony', 'W polu serwletu, które widzą wszyscy'], 'W ciasteczku wystarczy numer. Cen z niego nigdy nie bierz.'),
    44: Q('A', 'Co można spokojnie zapisać w zwykłym ciasteczku?', ['Wybrany motyw', 'Hasło', 'Numer karty', 'Rolę użytkownika w systemie sklepu'], 'Najgorsze, co zrobi klient, to zmieni sobie motyw.'),
    45: Q('C', 'Strona przestała pamiętać język po zmianie setPath("/sklep") na setPath("/"). Co widzi serwer w /sklep?', ['Nic', 'Tylko nowe', 'Stare i nowe naraz', 'Błąd 500 z powodu dwóch ścieżek'], 'Stare z dłuższą ścieżką jest pierwsze. Usuń je z jego ścieżką albo zmień nazwę.'),
    46: Q('D', 'Token „zapamiętaj mnie” jest w bazie zapisany jawnie. Co grozi po wycieku bazy?', ['Nic', 'Zmiana języka', 'Utrata motywów', 'Złodziej wpisze go w ciasteczko i wejdzie na konto'], 'Zapisz skrót SHA-256. Z niego nie da się odtworzyć losowego tokenu.'),
    47: Q('C', 'Jak wygenerować token logowania?', ['new Random().nextInt()', 'Numer klienta i data', 'SecureRandom, co najmniej 16 bajtów', 'System.currentTimeMillis() jako tekst'], 'Zwykły Random i czas da się odgadnąć. Token ma być niemożliwy do trafienia.'),
    48: Q('A', 'Wylogowanie tylko kasuje ciasteczko. Co zostaje niebezpieczne?', ['Skopiowany wcześniej token nadal działa', 'Nic', 'Język strony', 'Motyw, bo zapisuje się go osobno'], 'Skreśl token także na serwerze. Ciasteczko to tylko kopia klucza.'),
    49: Q('A', 'Które ciasteczka zwykle nie wymagają zgody klienta?', ['Niezbędne, np. sesja koszyka', 'Reklamowe', 'Statystyczne obcej firmy', 'Wszystkie, jeśli mają krótką nazwę'], 'Śledzenie i reklama wymagają zgody przed zapisaniem, a nie po.'),
    50: Q('B', 'Klient wycofał zgodę na statystyki. Co zrobić?', ['Nic', 'Usunąć te ciasteczka i nie wystawiać nowych', 'Skrócić ich nazwy', 'Zmienić im atrybut na HttpOnly i zostawić'], 'Samą decyzję też zapisz, żeby nie pytać na każdej stronie.'),
    51: Q('D', 'Co ustawia cookie.setDomain("sklep.example")?', ['Nazwę serwera', 'Port', 'Adres e-mail', 'Wysyłanie także do poddomen, np. blog.sklep.example'], 'Bez Domain ciasteczko trafia tylko do dokładnie tego samego hosta, co jest bezpieczniejsze.'),
    52: Q('A', 'Czy sklep.example może wystawić ciasteczko dla bank.example?', ['Nie, przeglądarka je odrzuci', 'Tak', 'Tak, z atrybutem Secure', 'Tak, jeśli obie strony są otwarte w kartach'], 'Można podać tylko swoją domenę lub jej nadrzędną.'),
    53: Q('B', 'Czy ciasteczka rozróżniają port: localhost:8080 i localhost:9090?', ['Tak', 'Nie, są wspólne', 'Tylko w testach', 'Tak, ale wyłącznie gdy używają HTTPS'], 'Dwie aplikacje na localhost mogą nadpisywać sobie JSESSIONID i wylogowywać Cię nawzajem.'),
    54: Q('C', 'Masz dwie aplikacje na localhost i ciągle Cię wylogowuje. Co pomoże?', ['Inny procesor', 'Drugi monitor', 'Różne nazwy ciasteczek sesji', 'Zwiększenie pamięci dla obu programów'], 'W Tomcacie: context.setSessionCookieName("SKLEP_SESJA").'),
    55: Q('A', 'Co daje nazwa zaczynająca się od __Host-?', ['Przeglądarka wymaga Secure, Path=/ i braku Domain', 'Szyfrowanie', 'Dłuższe życie', 'Dostęp z każdej strony w internecie'], 'Poddomena nie podrzuci wtedy własnego ciasteczka o tej nazwie.'),
    56: Q('C', 'Które polecenie pokaże Set-Cookie?', ['curl -b a=1 adres', 'ping adres', 'curl -i adres', 'java -cookie adres'], '-i pokazuje nagłówki odpowiedzi. -b wysyła ciasteczko, a -c zapisuje do pliku.'),
    57: Q('C', 'Gdzie w przeglądarce obejrzysz ciasteczka strony?', ['W źródle strony', 'W historii', 'Narzędzia deweloperskie, karta Aplikacja', 'W katalogu z pobranymi plikami'], 'Zobaczysz tam też Path, czas życia i SameSite. Możesz je zmienić, więc klient też może.'),
    58: Q('D', 'Test ma sprawdzić stronę po zalogowaniu. Jak przenieść ciasteczko z logowania?', ['Nie da się', 'Skopiować klasę serwletu', 'Zapisać je w HTML', 'Użyć jednego klienta z CookieManager'], 'Nowy klient w każdym kroku to nowy, niezalogowany gość.'),
    59: Q('C', 'Ustawiasz to samo ciasteczko dwa razy w jednej odpowiedzi. Co zobaczy klient?', ['Błąd', 'Pierwsze', 'Dwa nagłówki, zwykle wygra ostatni', 'Obie wartości połączone przecinkiem'], 'Tomcat nie zastępuje wcześniejszego. Zdecyduj o wartości raz, na końcu.'),
    60: Q('D', 'setHeader("Set-Cookie", "a=1") po dwóch addCookie(). Co się stanie?', ['Trzy ciasteczka', 'Wyjątek', 'Nic', 'Zostanie tylko a=1'], 'setHeader() zastępuje wszystkie wcześniejsze. Używaj addCookie() albo addHeader().'),
    61: Q('A', 'Usuwasz konto klienta. Co z jego tokenami „zapamiętaj mnie”?', ['Usunąć wszystkie na serwerze', 'Zostawić, same wygasną', 'Wysłać Max-Age=0 do jednej przeglądarki', 'Zmienić nazwę ciasteczka dla wszystkich klientów'], 'Klient może być zalogowany na telefonie i laptopie. Do nich nie wyślesz teraz niczego.'),
    62: Q('A', 'Klient zmienił hasło. Co zrobić z innymi zalogowanymi urządzeniami?', ['Unieważnić ich tokeny', 'Nic', 'Zmienić im język', 'Wysłać im nowe hasło w ciasteczku'], 'Ktoś mógł zmienić hasło właśnie dlatego, że stracił telefon.'),
    63: Q('C', 'Pośrednik zapisał stronę razem z Set-Cookie jednej osoby. Co grozi?', ['Wolniejsza strona', 'Brak obrazków', 'Inni dostaną jej ciasteczko', 'Pośrednik usunie konto tej osoby'], 'Odpowiedzi z ciasteczkiem logowania oznaczaj Cache-Control: no-store lub private.'),
    64: Q('C', 'Strona zależy od języka w ciasteczku, a pośrednik podaje polską wersję wszystkim. Co dodać?', ['Kod 201', 'Allow', 'Vary: Cookie albo adres z językiem', 'Drugie ciasteczko o tej samej nazwie'], 'Adresy /pl/ i /en/ działają też lepiej z wyszukiwarką.'),
    65: Q('A', 'Czym w Springu odczytasz ciasteczko w kontrolerze?', ['@CookieValue("jezyk")', '@PathVariable', '@Entity', '@Cookie(name = "jezyk") nad klasą'], 'Dodaj required = false lub defaultValue, bo pierwszy gość go nie ma.'),
    66: Q('D', 'Po co w Springu ResponseCookie?', ['Do czytania plików', 'Do sesji w bazie', 'Do testów', 'Do wygodnego ustawienia SameSite, Path i czasu'], 'Np. ResponseCookie.from("jezyk", "pl").path("/").sameSite("Lax").build().'),
    67: Q('B', 'Ciasteczko czy localStorage dla numeru sesji?', ['localStorage', 'Ciasteczko z HttpOnly', 'Oba naraz', 'Adres strony, bo jest zawsze pod ręką'], 'localStorage przeczyta każdy skrypt na stronie, także wstrzyknięty.'),
    68: Q('B', 'Czego serwer nie dowie się z nagłówka Cookie?', ['Nazwy', 'Kiedy ciasteczko wygaśnie', 'Wartości', 'Ile ciasteczek przysłał klient'], 'Jeśli potrzebujesz daty, wpisz ją do podpisanej wartości.'),
    69: Q('B', 'Nadpisujesz ciasteczko, by przedłużyć czas życia. Co musisz podać?', ['Sam Max-Age', 'Nazwę, wartość, ścieżkę i nowy czas', 'Tylko nazwę', 'Starą datę wygaśnięcia i numer portu'], 'Dostajesz od klienta tylko nazwę i wartość, resztę ustaw jeszcze raz.'),
    70: Q('D', 'Która wartość przejdzie bez kodowania?', ['a b', 'a;b', 'a,b', 'a-b_7.x'], 'Bezpieczne są litery, cyfry, minus, podkreślnik i kropka.'),
    71: Q('D', 'Klient wpisał w formularzu tekst z nową linią, a Ty dajesz go do ciasteczka. Co chroni?', ['Nic', 'Przeglądarka', 'Atrybut Path', 'Tomcat odrzuci taki znak wyjątkiem'], 'Bez tego klient dopisałby własny nagłówek. Koduj wartość, a nie licz na wyjątek.'),
    72: Q('D', 'Ciasteczko z kodem języka wstawiasz do HTML: lang="…". Na co uważać?', ['Na długość strony', 'Na wielkość liter', 'Na port', 'Klient mógł wpisać tam kawałek HTML'], 'Przepuść wartość przez listę pl, en, de. Inaczej to furtka dla skryptu.'),
    73: Q('B', 'Co jest lepsze dla komunikatu „Zapisano” w ciasteczku?', ['Cały tekst', 'Krótki kod, a tekst na serwerze', 'Kod HTML', 'Numer karty klienta i data zapisu'], 'Klient nie podstawi wtedy własnego zdania na Twojej stronie.'),
    74: Q('B', 'Pierwsza strona nie widzi ciasteczka, które właśnie wystawiła. Czemu?', ['Błąd Tomcata', 'Klient odeśle je dopiero w następnym żądaniu', 'Brak HttpOnly', 'Trzeba odczekać całą sekundę po zapisie'], 'getCookies() pokazuje to, co przyszło. Nową wartość masz w zmiennej.'),
    75: Q('C', 'Sprawdzasz, czy klient przyjmuje ciasteczka. Jak?', ['Zapytać Javę', 'Sprawdzić adres IP', 'Wystawić jedno i zobaczyć, czy wróci', 'Odczytać wersję HTML z nagłówka strony'], 'Potrzebne są dwa żądania, zwykle z przekierowaniem.'),
    76: Q('B', 'Jaki czas życia pasuje do ciasteczka z trybem ciemnym?', ['10 sekund', 'Kilka miesięcy', 'Do końca żądania', 'Zero, by nie zajmowało miejsca'], 'To wygoda, więc długo. Logowanie w banku powinno żyć minuty.'),
    77: Q('C', 'setMaxAge(60 * 60 * 24 * 365 * 100). Co jest nie tak?', ['Nic', 'Liczba jest ujemna z zasady', 'int się przepełni', 'Metoda przyjmuje tylko liczbę dni'], 'Sto lat w sekundach to ponad 3 miliardy, a int kończy się na 2,1. Przeglądarki i tak skracają do około 400 dni.'),
    78: Q('A', 'Dwa urządzenia tej samej osoby. Czy ustawienie z ciasteczka przejdzie z telefonu na laptop?', ['Nie, ciasteczko jest w jednej przeglądarce', 'Tak, zawsze', 'Tak, przez HTTPS', 'Tak, gdy oba mają ten sam adres IP'], 'Dla zalogowanych zapisuj ustawienia przy koncie w bazie.'),
    79: Q('D', 'Co się stanie z ciasteczkami po zamknięciu okna prywatnego?', ['Zostaną', 'Trafią na serwer', 'Przejdą do zwykłego okna', 'Znikną wszystkie, także z długim Max-Age'], 'Dobre miejsce do sprawdzenia, jak strona wita zupełnie nowego gościa.'),
    80: Q('A', 'Klient wyłączył ciasteczka. Co powinno nadal działać?', ['Czytanie stron', 'Koszyk', 'Logowanie', 'Zapamiętany język po zamknięciu przeglądarki'], 'Reszta potrzebuje pamięci. Powiedz o tym jasno, zamiast pokazywać błąd 500.'),
    81: Q('B', 'Kto widzi ciasteczko sesji przy zwykłym HTTP w kawiarni?', ['Nikt', 'Każdy, kto podsłuchuje sieć', 'Tylko właściciel strony', 'Tylko osoba z hasłem do bazy'], 'Skopiuje je i wejdzie na konto bez hasła. Stąd HTTPS i Secure.'),
    82: Q('B', 'Zgłoszenie: „po wylogowaniu przycisk Wstecz pokazuje moje dane”. Winne ciasteczko?', ['Tak', 'Nie, kopia strony w przeglądarce', 'Tak, brak Path', 'Tak, ponieważ ma za długą nazwę'], 'Dodaj Cache-Control: no-store na stronach konta.'),
    83: Q('A', 'Dla kogo licznik odwiedzin w ciasteczku jest wiarygodny?', ['Dla nikogo, klient może go zmienić', 'Dla działu reklamy', 'Dla wszystkich', 'Dla banku, jeśli używa HTTPS'], 'Dobry do żartu „witaj po raz trzeci”. Statystyki licz na serwerze.'),
    84: Q('B', 'Kiedy podpisane ciasteczko ma przewagę nad sesją?', ['Gdy dane są poufne', 'Gdy nie chcesz trzymać stanu na serwerze', 'Gdy danych jest dużo', 'Gdy trzeba je natychmiast unieważnić'], 'Np. link do ankiety na 10 serwerach. Wadą jest trudne unieważnienie przed czasem.'),
    85: Q('D', 'Podpisane ciasteczko rabat=10 działa rok po promocji. Czego brakuje?', ['HttpOnly', 'Dłuższego klucza', 'Większych liter', 'Daty ważności wewnątrz podpisanej wartości'], 'Klient może zachować stare ciasteczko. Max-Age go nie zmusi do usunięcia.'),
    86: Q('D', 'Klucz do podpisu trafił do repozytorium. Co zrobić?', ['Usunąć plik i zapomnieć', 'Nic, podpis jest jednokierunkowy', 'Zmienić nazwę klasy', 'Wymienić klucz i trzymać go w konfiguracji'], 'Kto zna klucz, podpisze dowolną wartość. Historia repozytorium pamięta stary plik.'),
    87: Q('C', 'Porównujesz podpisy przez equals(). Co jest lepsze?', ['==', 'compareTo()', 'MessageDigest.isEqual()', 'contains(), bo sprawdza całość tekstu'], 'Czas działania equals() zależy od pierwszej różnicy, a isEqual() trwa zawsze podobnie.'),
    88: Q('D', 'Która para nazwa i zastosowanie jest dobra?', ['haslo: zapamiętanie hasła', 'cena: kwota do zapłaty', 'rola: uprawnienia', 'jezyk: wybrany język'], 'Reszta pozwala klientowi zmienić coś, o czym decyduje sklep.'),
    89: Q('C', 'Przeglądarka odrzuciła Twoje ciasteczko. Gdzie zobaczysz powód?', ['W logu Tomcata', 'W bazie', 'W karcie Sieć przy odpowiedzi', 'W pliku pom.xml projektu'], 'Przy Set-Cookie pojawia się ostrzeżenie, np. „SameSite=None wymaga Secure”.'),
    90: Q('B', 'Czy ciasteczko może zawierać program, np. wirusa?', ['Tak', 'Nie, to tylko tekst', 'Tak, gdy jest duże', 'Tak, jeśli ma atrybut Secure'], 'Groźne bywa to, co robi z tekstem strona: np. wstawia go bez zabezpieczenia do HTML.'),
    91: Q('C', 'Rekrutacja: „jak działają ciasteczka?”', ['Serwer zapisuje je u siebie', 'JavaScript wysyła je mailem', 'Set-Cookie od serwera, potem Cookie od klienta', 'Baza danych synchronizuje je co minutę'], 'Dodaj, że służą do pamięci między żądaniami, bo HTTP jej nie ma.'),
    92: Q('D', 'Rekrutacja: „jak zabezpieczyć ciasteczko sesji?”', ['Długą nazwą', 'Zakodowaniem Base64', 'Ukryciem w HTML', 'HttpOnly, Secure, SameSite i krótki czas'], 'Base64 to tylko inny zapis, każdy go odczyta.'),
    93: Q('D', 'Rekrutacja: „ciasteczko a sesja?”', ['To samo', 'Sesja jest u klienta', 'Ciasteczko jest na serwerze', 'Ciasteczko jest u klienta, sesja na serwerze'], 'Łączy je numer: ciasteczko JSESSIONID wskazuje sesję.'),
    94: Q('C', 'Rekrutacja: „jak usunąć ciasteczko?”', ['deleteCookie()', 'Kod 410', 'Ta sama nazwa i ścieżka, Max-Age=0', 'Wysłać pustą odpowiedź bez nagłówków'], 'Wspomnij o ścieżce, bo właśnie na niej wiele osób się potyka.'),
    95: Q('A', 'Które zdanie jest fałszywe?', ['HttpOnly chroni przed zmianą wartości przez klienta', 'getCookies() może być null', 'Klient może skasować ciasteczko', 'Secure wymaga HTTPS'], 'HttpOnly blokuje tylko JavaScript. Właściciel przeglądarki zmieni wartość ręcznie.'),
    96: Q('D', 'Co najpierw sprawdzisz, gdy ciasteczko „nie wraca”?', ['Wersję Javy', 'Kolor strony', 'Rozmiar bazy', 'Path, Secure i czas życia'], 'To trzy najczęstsze powody. Wszystkie widać w karcie Aplikacja.'),
    97: Q('B', 'Kod wystawia ciasteczko na końcu długiej strony i czasem go brakuje. Czemu?', ['Losowość przeglądarki', 'Bufor wysłał nagłówki wcześniej', 'Za krótka nazwa', 'Serwer ma zbyt szybkie łącze'], 'Krótka strona mieści się w buforze i działa. Ciasteczka dodawaj na początku.'),
    98: Q('C', 'Sklep liczy cenę z ciasteczka koszyk=7:200. Co poprawić?', ['Dodać HttpOnly', 'Zmienić dwukropek', 'Zapisać tylko numer, a cenę brać z bazy', 'Zakodować cenę w Base64 przed zapisem'], 'Klient zmieniłby 200 na 1. HttpOnly go przed tym nie powstrzyma.'),
    99: Q('A', 'Zapisz drogę po kolei: odczyt, Set-Cookie, Cookie, zapis w przeglądarce.', ['Set-Cookie, zapis, Cookie, odczyt', 'Cookie, odczyt, zapis, Set-Cookie', 'Odczyt, Set-Cookie, Cookie, zapis', 'Zapis, Cookie, Set-Cookie, odczyt'], 'Serwer zaczyna, przeglądarka zapamiętuje i odsyła, a serwer czyta.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Ciasteczko jest tajne', 'Ciasteczko zastępuje bazę', 'Klient nie ma wpływu na wartość', 'To karteczka u klienta: krótka, z atrybutami i niepewna'], 'Dlatego wkładaj do niej numer lub drobne ustawienie, a po odczycie sprawdzaj.'),
  },
  grafiki: [
    { plik: 'q-sciezka', pytania: [29, 30, 45, 94], svg: ['warstwy', { title: 'Ciasteczko wystawione pod /sklep/koszyk',
      alt: 'Bez Path działa w /sklep/kasa, ale nie w /konto. Z Path=/ działa wszędzie. Usunięcie z inną ścieżką nic nie robi, z tą samą usuwa.',
      rows: [{ name: 'bez Path', desc: '/sklep/kasa tak, /konto nie', tag: 'tylko /sklep', tone: 'vio' }, { name: 'Path=/', desc: '/sklep/kasa tak, /konto tak', tag: 'cała strona', tone: 'ok' }, { name: 'usuń: inny Path', desc: 'przeglądarka myśli o innym ciasteczku', tag: 'zostaje', tone: 'no' }, { name: 'usuń: ten sam Path', desc: 'nazwa, ścieżka i Max-Age=0', tag: 'znika', tone: 'ok' }], note: 'Trzymaj nazwę i ścieżkę w jednym miejscu kodu.' }] },
    { plik: 'q-podrobka', pytania: [19, 38, 39, 98], svg: ['przeplyw', { title: 'Klient zmienia rabat z 10 na 90',
      alt: 'Serwer wystawia 10 z podpisem, klient wpisuje 90 ze starym podpisem, serwer liczy podpis dla 90, podpisy się różnią, rabat zero.',
      steps: [{ code: '10.podpis', lines: ['wystawia', 'serwer'], tone: 'ok' }, { code: '90.podpis', lines: ['klient zmienia', 'liczbę'], tone: 'no' }, { code: 'HMAC(90)', lines: ['serwer liczy', 'od nowa'], tone: 'vio' }, { code: 'różne', lines: ['wartość', 'odrzucona'], tone: 'host' }], note: 'Klucz zna tylko serwer. Wartość jest jawna.' }] },
    { plik: 'q-atrybuty', pytania: [31, 32, 33, 34, 92], svg: ['warstwy', { title: 'Kiedy przeglądarka dołączy ciasteczko?',
      alt: 'Klik w link z obcej strony: Lax tak, Strict nie. POST z obcej strony: Lax nie, Strict nie. Własna strona: zawsze. HTTP zamiast HTTPS: z Secure nie.',
      rows: [{ name: 'własna strona', desc: 'Lax tak, Strict tak', tag: 'jedzie', tone: 'ok' }, { name: 'link z obcej strony', desc: 'Lax tak, Strict nie', tag: 'zależy', tone: 'vio' }, { name: 'POST z obcej strony', desc: 'Lax nie, Strict nie', tag: 'nie jedzie', tone: 'no' }, { name: 'http:// i Secure', desc: 'potrzebne jest HTTPS', tag: 'nie jedzie', tone: 'no' }], note: 'HttpOnly nie zmienia wysyłania, tylko chowa przed skryptem.' }] },
    { plik: 'q-pamietaj', pytania: [46, 47, 48, 61], svg: ['warstwy', { title: '„Zapamiętaj mnie” bez hasła u klienta',
      alt: 'U klienta losowy token. Na serwerze skrót tokenu i numer osoby. Po wylogowaniu znika wpis na serwerze i ciasteczko.',
      rows: [{ name: 'u klienta', desc: 'losowe 32 bajty', tag: 'token', tone: 'net' }, { name: 'na serwerze', desc: 'SHA-256 tokenu i numer osoby', tag: 'skrót', tone: 'ok' }, { name: 'wyciek bazy', desc: 'ze skrótu nie odtworzysz tokenu', tag: 'bezpiecznie', tone: 'ok' }, { name: 'samo Max-Age=0', desc: 'skopiowany token wciąż działa', tag: 'za mało', tone: 'no' }], note: 'Wylogowanie zawsze skreśla wpis na serwerze.' }] },
    { plik: 'q-null', pytania: [5, 13, 74], svg: ['osCzasu', { title: 'Pierwsza wizyta bez sprawdzenia null',
      alt: 'Nowy gość wysyła żądanie bez ciasteczek, getCookies zwraca null, pętla kończy się kodem 500. Stały gość ma ciasteczko i widzi stronę.',
      actors: ['nowy gość', 'stały gość'], steps: [{ who: 0, text: 'GET /', tone: 'net' }, { who: 0, text: 'null', tone: 'vio' }, { who: 0, text: 'kod 500', tone: 'no' }, { who: 1, text: 'GET+Cookie', tone: 'net' }, { who: 1, text: 'tablica', tone: 'vio' }, { who: 1, text: 'kod 200', tone: 'ok' }], note: 'U autora strony działa, bo ma już ciasteczko.' }] },
  ],
};
