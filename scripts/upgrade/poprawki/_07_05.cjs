// 07/05 HttpServletRequest: parametry, naglowki, adres, tresc
const { imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, LHM } = require('./_07_wspolne.cjs');
const SC = 'nio.charset.StandardCharsets', FORM = '"Content-Type", "application/x-www-form-urlencoded"';
const UTF = 'response.setContentType("text/plain;charset=UTF-8");\n';
const get = (n, b) => KL(n, metoda('doGet', b));
const post = (n, b) => KL(n, metoda('doPost', b));
const GP = b => GK(metoda('doPost', b));
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Ktoś wpisał w wyszukiwarce „czerwone buty 42”. Gdzie Twój program znajdzie te słowa? A skąd ma wiedzieć, że ta osoba woli polski i chce JSON? Wszystko siedzi w jednym obiekcie: `HttpServletRequest`. Nauczysz się go czytać i nie ufać mu bez sprawdzenia.' },
    { naglowek: 'Czym jest HttpServletRequest', nowyNaglowek: 'Co klient przysłał?', tekst: 'Kontener zamienia tekst HTTP na obiekt `HttpServletRequest` i podaje go do `doGet()` lub `doPost()`. Znajdziesz w nim adres, parametry, nagłówki, ciasteczka i treść. Każde żądanie dostaje własny zestaw danych. Po zakończeniu metody nie używaj już tego obiektu.' },
    { naglowek: 'HttpServletRequest jako rozpakowana paczka od klienta', nowyNaglowek: 'Paczka od kuriera', tekst: 'Adres na paczce to URL. Naklejki „ostrożnie” i „nadano w Lublinie” to nagłówki. Zawartość pudełka to treść. Parametry są jak krótka karteczka: „rozmiar 42, kolor czerwony”. Naklejkę może wydrukować każdy, więc nie wierz jej na słowo.' },
    { naglowek: 'getReader() vs getInputStream() — kluczowy wybór', nowyNaglowek: 'Gdzie czego szukać?', tekst: 'Jedno żądanie i metoda dla każdej jego części:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'POST /sklep/buty?kolor=red',
      alt: 'Metoda i adres: getMethod, getRequestURI. Parametr kolor: getParameter. Nagłówek Accept-Language: getHeader, getLocale. Treść: getReader lub getInputStream.',
      rows: [{ name: 'POST', desc: 'getMethod()', tag: '"POST"', tone: 'net' }, { name: '/sklep/buty', desc: 'getRequestURI()', tag: 'bez parametrów', tone: 'net' }, { name: 'kolor=red', desc: 'getParameter("kolor")', tag: '"red" lub null', tone: 'ok' }, { name: 'Accept-Language: pl', desc: 'getHeader(…) albo getLocale()', tag: '"pl"', tone: 'host' }, { name: 'treść', desc: 'getReader() albo getInputStream()', tag: 'jedno z dwóch', tone: 'vio' }], note: 'Brak parametru lub nagłówka to null, a nie pusty tekst.' }] } },
    { naglowek: 'Parametry zapytania (query parameters)', nowyNaglowek: 'Praktyka: parametry', tekst: 'Zawsze dostajesz tekst. Liczbę robisz sam:', kod: `// GET /buty?rozmiar=42&kolor=red&kolor=blue&uwagi=
String size = request.getParameter("rozmiar");              // "42"
String[] colors = request.getParameterValues("kolor");      // {"red", "blue"}
String notes = request.getParameter("uwagi");               // "" (pole jest, ale puste)
String brand = request.getParameter("marka");               // null (pola nie ma)

static int number(HttpServletRequest request, String name, int byDefault, int min, int max) {
    String text = request.getParameter(name);
    if (text == null || text.isBlank()) return byDefault;
    int value = Integer.parseInt(text.strip());             // zły tekst: NumberFormatException
    if (value < min || value > max) throw new IllegalArgumentException(name + ": od " + min + " do " + max);
    return value;
}` },
    { naglowek: 'Odczyt ciała żądania jako tekst', nowyNaglowek: 'Praktyka: treść', tekst: 'Tekst czytasz przez `getReader()`, a pliki przez `getInputStream()`:', kod: `// JSON lub zwykły tekst
request.setCharacterEncoding("UTF-8");                      // przed getReader()
String json = request.getReader().lines().collect(Collectors.joining("\\n"));

// zdjęcie lub podpis: surowe bajty
byte[] image = request.getInputStream().readNBytes(5_000_001);
if (image.length > 5_000_000) {
    response.sendError(413);
    return;
}` },
    { naglowek: 'Jak poprawnie wyciągnąć dane z żądania', nowyNaglowek: 'Od tekstu do bezpiecznej wartości', tekst: 'Każda wartość od klienta przechodzi tę samą drogę:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Parametr rozmiar',
      alt: 'Odczytaj tekst, sprawdź null i pusty, zamień na liczbę, sprawdź zakres, dopiero potem użyj.',
      steps: [{ code: 'getParameter()', lines: ['tekst', 'albo null'], tone: 'net' }, { code: 'jest?', lines: ['null lub pusty', '→ domyślna'], tone: 'vio' }, { code: 'parseInt()', lines: ['„abc”', '→ 400'], tone: 'no' }, { code: 'zakres', lines: ['30–50, inaczej', '→ 400'], tone: 'no' }, { code: 'użyj', lines: ['zwykły int', 'w programie'], tone: 'ok' }], note: 'Zamknij tę drogę w jednej metodzie i używaj wszędzie.' }] } },
    { naglowek: 'Nagłówki (headers)', nowyNaglowek: 'Nagłówki', tekst: '- `getHeader("Accept")`: pierwsza wartość albo `null`. Wielkość liter w nazwie nie ma znaczenia.\n- `getHeaders("Accept")`: wszystkie wartości.\n- `getIntHeader("X-Strona")`: liczba, `-1` przy braku, wyjątek przy złym tekście.\n- `getLocale()`: język z `Accept-Language`. Bez nagłówka dostaniesz język serwera, a nie klienta.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Sklep: filtry, sortowanie i numer strony w adresie.\n- API: klucz w nagłówku `Authorization`, dane w JSON-ie.\n- Dziennik błędów: numer żądania z nagłówka `X-Request-Id`.\n- Spring: `@RequestParam`, `@RequestHeader` i `@RequestBody` czytają te same miejsca.' },
    { naglowek: 'Pułapka: wywołanie getReader() po getInputStream() (lub odwrotnie)', nowyNaglowek: 'Pułapki', tekst: '- `getReader()` i `getInputStream()` w jednym żądaniu: `IllegalStateException`.\n- `getParameter()` nie zna pól z JSON-a.\n- `null` i pusty tekst to dwa różne przypadki.\n- Plus w adresie oznacza spację. Prawdziwy plus to `%2B`.\n- Formularz bez kodowania zamienia „ż” na „Å¼”. Ustaw UTF-8 przed pierwszym odczytem.\n- Nagłówki `Host` i `X-Forwarded-For` może wpisać każdy.' },
    { naglowek: 'Podwójny odczyt ciała żądania', nowyNaglowek: 'Źle: ufam i zgaduję', tekst: 'Każda linia działa w demonstracji i psuje się na produkcji:', kod: `int size = Integer.parseInt(request.getParameter("rozmiar"));   // null lub „abc”: 500

if (request.getParameter("kolor").equals("red")) { … }          // brak pola: wyjątek

String sort = request.getParameter("sort");
query("SELECT * FROM shoes ORDER BY " + sort);                  // klient dopisze własny SQL

String line = request.getReader().readLine();
byte[] all = request.getInputStream().readAllBytes();           // IllegalStateException` },
    { naglowek: 'Naprawa: odczytaj raz, przekaż dalej jako String', nowyNaglowek: 'Dobrze: sprawdzam i wybieram z listy', tekst: 'Klient podaje życzenie, a Ty decydujesz, co wolno:', kod: `private static final Map<String, String> SORTS = Map.of("cena", "price", "nazwa", "name");

int size;
try {
    size = number(request, "rozmiar", 42, 30, 50);
} catch (IllegalArgumentException e) {                          // także NumberFormatException
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}

boolean red = "red".equals(request.getParameter("kolor"));      // null nie przeszkadza

String column = SORTS.getOrDefault(request.getParameter("sort") == null
        ? "nazwa" : request.getParameter("sort"), "name");      // tylko nazwy z mojej listy

String body = request.getReader().lines().collect(Collectors.joining("\\n"));   // jeden odczyt` },
    { naglowek: 'Katalog metod: HttpServletRequest', nowyNaglowek: 'Ściąga', tekst: 'Najczęstsze metody i to, co zwracają:', kod: `// parametry
getParameter("q")            // String albo null, pierwsza wartość
getParameterValues("kolor")  // String[] albo null
getParameterMap()            // Map<String, String[]>, tylko do odczytu

// nagłówki
getHeader("Accept")          // String albo null
getHeaders("Accept")         // wszystkie wartości
getIntHeader("X-Strona")     // int, -1 przy braku
getLocale()                  // język klienta albo serwera

// adres
getMethod()                  // "GET"
getRequestURI()              // "/sklep/buty"
getQueryString()             // "kolor=red" albo null
getRemoteAddr()              // adres połączenia, np. pośrednika

// treść: jedna z dwóch
getReader()                  // tekst
getInputStream()             // bajty

// dane dodane przez serwer
setAttribute("user", ala)
getAttribute("user")         // Object albo null

getCookies()                 // Cookie[] albo null
getSession()                 // sesja klienta, w razie potrzeby nowa` },
    { naglowek: 'Kiedy używać którego dostępu do danych', nowyNaglowek: 'Co wybrać?', tekst: '- Filtr, strona, sortowanie: parametr w adresie. Link da się wtedy wysłać.\n- Pola formularza: `getParameter()`.\n- JSON: `getReader()` i biblioteka, np. Jackson.\n- Zdjęcie, PDF: `getInputStream()` albo `getPart()`.\n- Klucz lub token: nagłówek `Authorization`, nigdy adres.\n- Dane od filtra dla serwletu: `setAttribute()` i `getAttribute()`.' },
    { naglowek: 'Podsumowanie', tekst: '`getParameter()` daje tekst albo `null`. `getHeader()` nie patrzy na wielkość liter. Treść czytasz jedną metodą i jeden raz. Kodowanie ustaw przed odczytem. Wszystko, co przysłał klient, sprawdź: czy jest, czy ma dobry typ i czy mieści się w zakresie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz /powitanie?imie=…: odpowiedz „Cześć, Żaneta!”. Bez imienia lub z samymi spacjami przywitaj „nieznajomy”.', hint: 'Sprawdź null, potem isBlank(). Spacje z brzegów usuń przez strip().', solution: imp(...S_IMP) + SERWER + get('GreetingServlet', UTF + `String name = request.getParameter("imie");
if (name == null || name.isBlank()) name = "nieznajomy";
response.getWriter().print("Cześć, " + name.strip() + "!");`) + main(`try (Server server = new Server().add("/powitanie", new GreetingServlet()).start()) {
    System.out.println(server.get("/powitanie?imie=%C5%BBaneta")); // Cześć, Żaneta!
    System.out.println(server.get("/powitanie?imie=+Olek+")); // Cześć, Olek!
    System.out.println(server.get("/powitanie?imie=")); // Cześć, nieznajomy!
    System.out.println(server.get("/powitanie")); // Cześć, nieznajomy!
}`) },
    2: { prompt: 'Pokaż cztery przypadki pola „uwagi”: brak, samo „uwagi”, „uwagi=” i „uwagi=+”. Wypisz, co widzi serwlet.', hint: 'Brak pola to null. Pole bez wartości to pusty tekst. Plus oznacza spację.', solution: imp(...S_IMP) + SERWER + get('NotesServlet', UTF + `String notes = request.getParameter("uwagi");
if (notes == null) response.getWriter().print("nie ma pola");
else if (notes.isEmpty()) response.getWriter().print("pole puste");
else if (notes.isBlank()) response.getWriter().print("same spacje: " + notes.length());
else response.getWriter().print("tekst: " + notes);`) + main(`try (Server server = new Server().add("/n", new NotesServlet()).start()) {
    for (String query : new String[]{"", "?uwagi", "?uwagi=", "?uwagi=+", "?uwagi=pilne"}) {
        System.out.println("[" + query + "] " + server.get("/n" + query));
    }
}
// nie ma pola; pole puste; pole puste; same spacje: 1; tekst: pilne`) },
    3: { prompt: 'Napisz number(request, nazwa, domyślna, min, max) i użyj jej dla strony (1–1000, domyślnie 1) oraz rozmiaru (1–100, domyślnie 20). Błąd to 400 z powodem.', hint: 'NumberFormatException jest rodzajem IllegalArgumentException, ale ma nieczytelny opis. Zamień go na własny.', solution: imp(...S_IMP) + SERWER + `static int number(HttpServletRequest request, String name, int byDefault, int min, int max) {
    String text = request.getParameter(name);
    if (text == null || text.isBlank()) return byDefault;
    try {
        int value = Integer.parseInt(text.strip());
        if (value >= min && value <= max) return value;
    } catch (NumberFormatException e) {
        // wspólny opis poniżej
    }
    throw new IllegalArgumentException(name + " ma być liczbą od " + min + " do " + max);
}

` + get('ListServlet', UTF + `try {
    int page = number(request, "strona", 1, 1, 1000), size = number(request, "rozmiar", 20, 1, 100);
    response.getWriter().print("pozycje od " + ((page - 1) * size + 1) + " do " + page * size);
} catch (IllegalArgumentException e) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print(e.getMessage());
}`) + main(`try (Server server = new Server().add("/buty", new ListServlet()).start()) {
    for (String query : new String[]{"", "?strona=3", "?strona=2&rozmiar=5", "?strona=0", "?rozmiar=duzo", "?rozmiar=99999999999"}) {
        System.out.println("[" + query + "] " + server.get("/buty" + query));
    }
}
// 1–20, 41–60, 6–10, a dalej trzy opisy błędów. Liczba spoza int też daje jasny opis.`) },
    4: { prompt: 'Rozpoznaj typ wysłanego pliku po pierwszych bajtach: PNG, JPG, PDF lub nieznany. Nagłówkowi Content-Type nie wierz.', hint: 'PNG zaczyna się od 89 50 4E 47, JPG od FF D8 FF, a PDF od „%PDF”. HexFormat ułatwi porównanie.', solution: imp(...S_IMP, 'util.HexFormat', SC) + SERWER + post('FileTypeServlet', `String start = HexFormat.of().formatHex(request.getInputStream().readNBytes(4)); // wystarczą 4 bajty
String type = start.equals("89504e47") ? "PNG" : start.startsWith("ffd8ff") ? "JPG" : start.equals("25504446") ? "PDF" : "nieznany";
response.getWriter().print(type + ", a klient twierdzi: " + request.getContentType());`) + `static String upload(Server server, byte[] file, String type) throws IOException, InterruptedException {
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/plik"))
            .header("Content-Type", type).POST(HttpRequest.BodyPublishers.ofByteArray(file)).build();
    return HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body();
}

` + main(`try (Server server = new Server().add("/plik", new FileTypeServlet()).start()) {
    System.out.println(upload(server, HexFormat.of().parseHex("89504e470d0a1a0a"), "image/png")); // PNG
    System.out.println(upload(server, "%PDF-1.7".getBytes(StandardCharsets.US_ASCII), "image/png")); // PDF, choć podano image/png
    System.out.println(upload(server, "MZ to program".getBytes(StandardCharsets.US_ASCII), "image/jpeg")); // nieznany
}`) },
    5: { prompt: 'Lista z polami wyboru wysyła kilka parametrów „kolor”. Pobierz wszystkie, usuń powtórki, odrzuć nieznane i obsłuż brak wyboru.', hint: 'getParameterValues() zwraca tablicę albo null. LinkedHashSet zachowa kolejność.', solution: imp(...S_IMP, 'util.LinkedHashSet', 'util.Set', LI) + SERWER + get('ColorServlet', UTF + `Set<String> known = Set.of("red", "blue", "green");
String[] values = request.getParameterValues("kolor");
if (values == null) {
    response.getWriter().print("wszystkie kolory");
    return;
}
Set<String> chosen = new LinkedHashSet<>(List.of(values)); // bez powtórek
chosen.retainAll(known);
response.getWriter().print("wybrane: " + chosen + ", pierwszy parametr: " + request.getParameter("kolor"));`) + main(`try (Server server = new Server().add("/buty", new ColorServlet()).start()) {
    System.out.println(server.get("/buty?kolor=blue&kolor=red&kolor=blue")); // [blue, red], pierwszy: blue
    System.out.println(server.get("/buty?kolor=x&kolor=green")); // [green], pierwszy: x
    System.out.println(server.get("/buty")); // wszystkie kolory
}
// getParameter() widzi tylko pierwszą wartość, a tu była nią nieznana „x”.`) },
    6: { prompt: 'Wyszukaj „C++ & Java 100%”. Pokaż, co dotrze bez kodowania adresu, i napraw przez URLEncoder.', hint: 'W adresie plus to spacja, & zaczyna nowy parametr, a % zaczyna kod znaku.', solution: imp(...S_IMP, 'net.URLEncoder', SC) + SERWER + get('SearchServlet', UTF + 'response.getWriter().print("[" + request.getParameter("q") + "]");') + main(`String phrase = "C++ & Java 100%";
try (Server server = new Server().add("/szukaj", new SearchServlet()).start()) {
    String careless = "C++&Java"; // sam % i spacje nie przeszłyby nawet przez URI.create()
    System.out.println("bez kodowania: " + server.get("/szukaj?q=" + careless)); // [C  ]
    String encoded = URLEncoder.encode(phrase, StandardCharsets.UTF_8);
    System.out.println(encoded); // C%2B%2B+%26+Java+100%25
    System.out.println("z kodowaniem: " + server.get("/szukaj?q=" + encoded)); // [C++ & Java 100%]
}`) },
    7: { prompt: 'Klient wysyła nagłówek X-Tag dwa razy. Odczytaj go różną wielkością liter, pobierz obie wartości i sprawdź brakujący nagłówek.', hint: 'getHeader() daje pierwszą wartość, a getHeaders() wszystkie jako Enumeration. Collections.list() zrobi z tego listę.', solution: imp(...S_IMP, 'util.Collections') + SERWER + CALL + get('TagServlet', `response.getWriter().println(request.getHeader("X-Tag") + " = " + request.getHeader("x-tag"));
response.getWriter().println(Collections.list(request.getHeaders("X-TAG")));
response.getWriter().println(request.getHeader("X-Brak") + ", " + Collections.list(request.getHeaders("X-Brak")));`) + main(`try (Server server = new Server().add("/tagi", new TagServlet()).start()) {
    System.out.print(call(server, "GET", "/tagi", "", "X-Tag", "pilne", "X-Tag", "zwrot").body());
}
// pilne = pilne
// [pilne, zwrot]
// null, []`) },
    8: { prompt: 'Zapisz w dzienniku wszystkie nagłówki żądania, ale ukryj wartości Authorization, Cookie i X-Api-Key. Posortuj je po nazwie.', hint: 'Zbiór nazw małymi literami. TreeMap posortuje.', solution: imp(...S_IMP, 'util.Collections', 'util.Set', MAP, 'util.TreeMap', 'util.Locale') + SERWER + CALL + `static final Set<String> SECRET = Set.of("authorization", "cookie", "x-api-key");

static Map<String, String> safeHeaders(HttpServletRequest request) {
    Map<String, String> result = new TreeMap<>();
    for (String name : Collections.list(request.getHeaderNames())) {
        String key = name.toLowerCase(Locale.ROOT); // nazwa może przyjść w dowolnym zapisie
        result.put(key, SECRET.contains(key) ? "***" : request.getHeader(name));
    }
    return result;
}

` + get('LogServlet', `Map<String, String> headers = safeHeaders(request);
headers.keySet().removeIf(name -> !name.startsWith("x-") && !SECRET.contains(name)); // krótszy wydruk
response.getWriter().print(headers);`) + main(`try (Server server = new Server().add("/x", new LogServlet()).start()) {
    System.out.println(call(server, "GET", "/x", "", "X-Api-Key", "k7", "AUTHORIZATION", "Bearer abc", "X-Strona", "2").body());
}
// {authorization=***, x-api-key=***, x-strona=2}`) },
    9: { prompt: 'Zwróć te same dane jako JSON albo zwykły tekst, zależnie od nagłówka Accept. Nieobsługiwany typ to 406.', hint: 'Accept może mieć kilka typów po przecinku i dopiski po średniku. Brak nagłówka lub */* oznacza „obojętne”.', solution: imp(...S_IMP) + SERWER + CALL + `static String choose(String accept) {
    if (accept == null) return "application/json";
    for (String part : accept.split(",")) { // dla prostoty bez wag q=
        String type = part.split(";")[0].strip();
        if (type.equals("*/*") || type.equals("application/json")) return "application/json";
        if (type.equals("text/plain")) return "text/plain";
    }
    return null;
}

` + get('PriceServlet', `String type = choose(request.getHeader("Accept"));
if (type == null) {
    response.sendError(HttpServletResponse.SC_NOT_ACCEPTABLE);
    return;
}
response.setContentType(type + ";charset=UTF-8");
response.getWriter().print(type.equals("text/plain") ? "kalosze: 200" : "{\\"name\\":\\"kalosze\\",\\"price\\":200}");`) + main(`try (Server server = new Server().add("/cena", new PriceServlet()).start()) {
    System.out.println("brak: " + server.get("/cena")); // JSON
    for (String accept : new String[]{"text/plain", "text/html, application/json;q=0.9", "image/png"}) {
        HttpResponse<String> response = call(server, "GET", "/cena", "", "Accept", accept);
        System.out.println(accept + ": " + (response.statusCode() == 200 ? response.body() : response.statusCode()));
    }
}
// text/plain: tekst; drugi: JSON; image/png: 406`) },
    10: { prompt: 'Wybierz język powitania z Accept-Language. Znasz pl, en i de. Zachowaj kolejność życzeń klienta, a gdy nic nie pasuje, użyj en.', hint: 'getLocales() zwraca języki uporządkowane według wag. Bez nagłówka daje język serwera, więc sprawdź nagłówek osobno.', solution: imp(...S_IMP, 'util.Collections', 'util.Locale', MAP) + SERWER + CALL + get('HelloServlet', UTF + `Map<String, String> hello = Map.of("pl", "Cześć", "en", "Hello", "de", "Hallo");
String chosen = "en";
if (request.getHeader("Accept-Language") != null) { // bez tego dostalibyśmy język serwera
    for (Locale locale : Collections.list(request.getLocales())) {
        if (hello.containsKey(locale.getLanguage())) {
            chosen = locale.getLanguage();
            break;
        }
    }
}
response.getWriter().print(hello.get(chosen));`) + main(`try (Server server = new Server().add("/hej", new HelloServlet()).start()) {
    for (String wish : new String[]{"pl-PL", "en;q=0.5, de;q=0.8", "fr, pl;q=0.3", "ja"}) {
        System.out.println(wish + ": " + call(server, "GET", "/hej", "", "Accept-Language", wish).body());
    }
    System.out.println("brak: " + server.get("/hej"));
}
// Cześć, Hallo (waga 0.8), Cześć, Hello, Hello`) },
    11: { prompt: 'Zbuduj link do zmiany hasła. Pokaż, że adres z getRequestURL() można podmienić nagłówkiem Host, i użyj adresu z ustawień.', hint: 'Nagłówek Host wpisuje klient. HttpClient go blokuje, więc wyślij żądanie przez Socket.', solution: imp(...S_IMP, 'net.Socket', SC) + SERWER + get('ResetServlet', `String host = request.getRequestURL().toString().replace(request.getRequestURI(), "");
response.getWriter().println("z zadania: " + host + "/nowe-haslo?token=t7");
response.getWriter().println("z ustawien: " + "https://sklep.example" + "/nowe-haslo?token=t7"); // np. ze zmiennej środowiska`) + main(`try (Server server = new Server().add("/reset", new ResetServlet()).start();
     Socket socket = new Socket("localhost", server.tomcat.getConnector().getLocalPort())) {
    String request = "GET /reset HTTP/1.1\\r\\nHost: zlodziej.example\\r\\nConnection: close\\r\\n\\r\\n";
    socket.getOutputStream().write(request.getBytes(StandardCharsets.US_ASCII));
    String answer = new String(socket.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
    answer.lines().filter(line -> line.startsWith("z ")).forEach(System.out::println);
}
// z zadania: http://zlodziej.example/nowe-haslo?token=t7
// z ustawien: https://sklep.example/nowe-haslo?token=t7
// Pierwszy link, wysłany pocztą, oddałby token obcej stronie.`) },
    12: { prompt: 'Wypisz wszystkie części adresu /buty/42/opinie?sort=nowe&strona=2: URI, serwlet, reszta ścieżki, zapytanie i metoda.', hint: 'Serwlet zamapuj na /buty/*. getRequestURI() i getQueryString() podają tekst przed rozkodowaniem.', solution: imp(...S_IMP) + SERWER + get('AddressServlet', UTF + `response.getWriter().println("metoda: " + request.getMethod());
response.getWriter().println("URI: " + request.getRequestURI());
response.getWriter().println("serwlet: " + request.getServletPath());
response.getWriter().println("reszta: " + request.getPathInfo());
response.getWriter().println("zapytanie: " + request.getQueryString());
response.getWriter().println("strona: " + request.getParameter("strona"));`) + main(`try (Server server = new Server().add("/buty/*", new AddressServlet()).start()) {
    System.out.print(server.get("/buty/42/opinie%20klient%C3%B3w?sort=nowe&strona=2"));
}
// URI: /buty/42/opinie%20klient%C3%B3w (tak jak w adresie), reszta: /42/opinie klientów (rozkodowana)`) },
    13: { prompt: 'Wywołaj getReader(), a potem getInputStream(). Pokaż wyjątek i napraw serwlet, który potrzebuje i tekstu, i liczby bajtów.', hint: 'Weź bajty raz. Tekst zrobisz z nich sam.', solution: imp(...S_IMP, SC) + SERWER + CALL + post('BothServlet', `request.getReader();
try {
    request.getInputStream();
} catch (IllegalStateException e) {
    response.getWriter().print("IllegalStateException");
}`) + post('BytesServlet', UTF + `byte[] body = request.getInputStream().readAllBytes();
String text = new String(body, StandardCharsets.UTF_8);
response.getWriter().print(text + ": " + body.length + " bajtów, " + text.lines().count() + " linie");`) + main(`try (Server server = new Server().add("/zle", new BothServlet()).add("/dobrze", new BytesServlet()).start()) {
    System.out.println(call(server, "POST", "/zle", "buty").body()); // IllegalStateException
    System.out.println(call(server, "POST", "/dobrze", "żółw\\nkot").body().replace("\\n", "/")); // żółw/kot: 11 bajtów, 2 linie
}`) },
    14: { prompt: 'Klient wysyła JSON {"name":"Żaneta"} z typem application/json bez kodowania. Pokaż zepsute litery z getReader() i napraw je.', hint: 'Bez podanego kodowania Tomcat czyta treść jako ISO-8859-1. JSON jest zawsze w UTF-8.', solution: imp(...S_IMP) + SERWER + CALL + post('RawServlet', UTF + 'response.getWriter().print(request.getReader().readLine());') + post('Utf8Servlet', UTF + `if (request.getCharacterEncoding() == null) request.setCharacterEncoding("UTF-8"); // przed getReader()
response.getWriter().print(request.getReader().readLine());`) + main(`String json = "{\\"name\\":\\"Żaneta\\"}";
try (Server server = new Server().add("/zle", new RawServlet()).add("/dobrze", new Utf8Servlet()).start()) {
    for (String path : new String[]{"/zle", "/dobrze"}) {
        String body = call(server, "POST", path, json, "Content-Type", "application/json").body();
        System.out.println(path + ": " + (body.equals(json) ? body : "zepsute, znaków " + body.length() + " zamiast " + json.length()));
    }
}
// /zle: zepsute, znaków 18 zamiast 17; /dobrze: {"name":"Żaneta"}`) },
    15: { prompt: 'Formularz POST wysyła rola=klient, a ktoś dopisał w adresie ?rola=admin. Pokaż, kogo zobaczy getParameter(), i odrzuć powtórzone pole.', hint: 'Kontener łączy adres z formularzem, a wartość z adresu jest pierwsza.', solution: imp(...S_IMP, 'util.Arrays') + SERWER + CALL + post('RoleServlet', `String[] roles = request.getParameterValues("rola");
response.getWriter().print("getParameter: " + request.getParameter("rola") + ", wszystkie: " + Arrays.toString(roles));`) + post('StrictServlet', `String[] roles = request.getParameterValues("rola");
if (roles == null || roles.length != 1) response.sendError(HttpServletResponse.SC_BAD_REQUEST);
else response.getWriter().print("rola: " + roles[0]);`) + main(`try (Server server = new Server().add("/zle", new RoleServlet()).add("/dobrze", new StrictServlet()).start()) {
    System.out.println(call(server, "POST", "/zle?rola=admin", "rola=klient", ${FORM}).body()); // admin, [admin, klient]
    System.out.println(call(server, "POST", "/dobrze?rola=admin", "rola=klient", ${FORM}).statusCode()); // 400
    System.out.println(call(server, "POST", "/dobrze", "rola=klient", ${FORM}).body()); // rola: klient
}
// Rolę i tak bierz z konta zalogowanej osoby, a nie z formularza.`) },
    16: { prompt: 'Klient wysyła formularz metodą PUT. Pokaż, że getParameter() zwraca null, i odczytaj pola samodzielnie.', hint: 'Kontener rozkłada formularz tylko dla POST. Użyj URLDecoder dla nazwy i wartości.', solution: imp(...S_IMP, MAP, LHM, 'net.URLDecoder', SC) + SERWER + CALL + `static Map<String, String> form(HttpServletRequest request) throws IOException {
    Map<String, String> result = new LinkedHashMap<>();
    String body = new String(request.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
    for (String pair : body.split("&")) {
        if (pair.isEmpty()) continue;
        String[] parts = pair.split("=", 2);
        result.put(URLDecoder.decode(parts[0], StandardCharsets.UTF_8),
                parts.length == 2 ? URLDecoder.decode(parts[1], StandardCharsets.UTF_8) : "");
    }
    return result;
}

` + KL('PutServlet', metoda('doPut', UTF + 'response.getWriter().print("getParameter: " + request.getParameter("nazwa") + ", sam: " + form(request));')) + main(`try (Server server = new Server().add("/buty", new PutServlet()).start()) {
    System.out.println(call(server, "PUT", "/buty", "nazwa=buty+%C5%BC%C3%B3%C5%82te&cena=200", ${FORM}).body());
}
// getParameter: null, sam: {nazwa=buty żółte, cena=200}`) },
    17: { prompt: 'Napisz parser zapytania „a=1&b=2&a=3” do Map<String, List<String>>. Sprawdź kodowanie, puste wartości i brak zapytania. Porównaj z getParameterMap().', hint: 'Rozdziel po &, potem raz po =. computeIfAbsent() doda listę.', solution: imp(...S_IMP, MAP, LHM, LI, AL, 'net.URLDecoder', SC) + SERWER + `static Map<String, List<String>> parse(String query) {
    Map<String, List<String>> result = new LinkedHashMap<>();
    if (query == null) return result;
    for (String pair : query.split("&")) {
        String[] parts = pair.split("=", 2); // znak = może być w wartości
        String name = URLDecoder.decode(parts[0], StandardCharsets.UTF_8);
        if (name.isEmpty()) continue;
        result.computeIfAbsent(name, k -> new ArrayList<>())
                .add(parts.length == 2 ? URLDecoder.decode(parts[1], StandardCharsets.UTF_8) : "");
    }
    return result;
}

` + get('CompareServlet', `Map<String, List<String>> tomcat = new LinkedHashMap<>();
request.getParameterMap().forEach((name, values) -> tomcat.put(name, List.of(values)));
Map<String, List<String>> mine = parse(request.getQueryString());
response.setCharacterEncoding("UTF-8");
response.getWriter().print(mine + " zgodne: " + mine.equals(tomcat));`) + main(`try (Server server = new Server().add("/p", new CompareServlet()).start()) {
    for (String query : new String[]{"", "?a=1&b=2&a=3", "?x=&y&&=5", "?q=a%26b%3Dc+d&z=1=2"}) {
        System.out.println(server.get("/p" + query));
    }
}
// {}, {a=[1, 3], b=[2]}, {x=[], y=[]} z pustymi tekstami, {q=[a&b=c d], z=[1=2]}: wszędzie zgodne: true`) },
    18: { prompt: 'Kalkulator: /licz?a=7&b=2&dzialanie=dziel. Obsłuż dodaj, odejmij, mnoz i dziel. Dzielenie przez zero i nieznane działanie to 400 z opisem.', hint: 'switch na tekście. BigDecimal z zaokrągleniem do dwóch miejsc.', solution: imp(...S_IMP, 'math.BigDecimal', 'math.RoundingMode') + SERWER + `static BigDecimal calculate(String a, String b, String operation) {
    if (a == null || b == null || operation == null) throw new IllegalArgumentException("podaj a, b i dzialanie");
    BigDecimal x = new BigDecimal(a), y = new BigDecimal(b); // zły tekst: NumberFormatException
    return switch (operation) {
        case "dodaj" -> x.add(y);
        case "odejmij" -> x.subtract(y);
        case "mnoz" -> x.multiply(y);
        case "dziel" -> {
            if (y.signum() == 0) throw new IllegalArgumentException("nie dziele przez zero");
            yield x.divide(y, 2, RoundingMode.HALF_UP);
        }
        default -> throw new IllegalArgumentException("nie znam dzialania");
    };
}

` + get('CalculatorServlet', `try {
    response.getWriter().print(calculate(request.getParameter("a"), request.getParameter("b"), request.getParameter("dzialanie")));
} catch (NumberFormatException e) { // musi być przed ogólniejszym
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("to nie jest liczba");
} catch (IllegalArgumentException e) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print(e.getMessage());
}`) + main(`try (Server server = new Server().add("/licz", new CalculatorServlet()).start()) {
    for (String query : new String[]{"a=7&b=2&dzialanie=dziel", "a=0.1&b=0.2&dzialanie=dodaj", "a=7&b=0&dzialanie=dziel",
            "a=x&b=2&dzialanie=mnoz", "a=7&b=2&dzialanie=pierwiastek", "a=7"}) {
        System.out.println(query + ": " + server.get("/licz?" + query));
    }
}
// 3.50, 0.3, nie dziele przez zero, to nie jest liczba, nie znam dzialania, podaj a, b i dzialanie`) },
    19: { prompt: 'Lista butów z filtrem maksymalnej ceny i sortowaniem „cena” lub „nazwa”. Nieznane sortowanie to 400. Czemu nie wolno wkleić go do zapytania SQL?', hint: 'Map<String, Comparator<Shoe>> to lista dozwolonych sortowań.', solution: imp(...S_IMP, LI, MAP, 'util.stream.Collectors') + SERWER + `record Shoe(String name, int price) { }

` + KL('ShoesServlet', `private static final Map<String, Comparator<Shoe>> SORTS = Map.of(
        "cena", Comparator.comparingInt(Shoe::price), "nazwa", Comparator.comparing(Shoe::name));
private final List<Shoe> shoes = List.of(new Shoe("trampki", 120), new Shoe("kalosze", 200), new Shoe("sandaly", 90));

` + metoda('doGet', `String sort = request.getParameter("sort") == null ? "nazwa" : request.getParameter("sort");
String limit = request.getParameter("max");
Comparator<Shoe> order = SORTS.get(sort);
if (order == null || limit != null && !limit.matches("\\\\d{1,6}")) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
int max = limit == null ? Integer.MAX_VALUE : Integer.parseInt(limit);
response.getWriter().print(shoes.stream().filter(shoe -> shoe.price() <= max).sorted(order)
        .map(Shoe::name).collect(Collectors.joining(", ")));`)) + main(`try (Server server = new Server().add("/buty", new ShoesServlet()).start()) {
    System.out.println(server.get("/buty")); // kalosze, sandaly, trampki
    System.out.println(server.get("/buty?sort=cena&max=150")); // sandaly, trampki
    System.out.println(server.send("GET", "/buty?sort=cena;DROP%20TABLE%20shoes").statusCode()); // 400
}
// Nazwy kolumny nie da się podać przez „?” w PreparedStatement, więc jedyną ochroną jest własna lista.`) },
    20: { prompt: 'Zbuduj linki „poprzednia” i „następna” strona tak, by zachować filtry z adresu, np. ?kolor=ciemny+niebieski&strona=2.', hint: 'Skopiuj parametry, podmień „strona” i zakoduj wszystko na nowo przez URLEncoder.', solution: imp(...S_IMP, MAP, LHM, 'net.URLEncoder', SC, 'util.stream.Collectors') + SERWER + `static String link(HttpServletRequest request, int page) {
    Map<String, String[]> parameters = new LinkedHashMap<>(request.getParameterMap()); // oryginału nie wolno zmieniać
    parameters.put("strona", new String[]{String.valueOf(page)});
    return request.getRequestURI() + "?" + parameters.entrySet().stream()
            .flatMap(entry -> Stream.of(entry.getValue()).map(value -> encode(entry.getKey()) + "=" + encode(value)))
            .collect(Collectors.joining("&"));
}

static String encode(String text) {
    return URLEncoder.encode(text, StandardCharsets.UTF_8);
}

` + get('PagesServlet', `int page = request.getParameter("strona") == null ? 1 : Integer.parseInt(request.getParameter("strona"));
if (page > 1) response.getWriter().println("poprzednia: " + link(request, page - 1));
response.getWriter().println("nastepna: " + link(request, page + 1));`) + main(`try (Server server = new Server().add("/buty", new PagesServlet()).start()) {
    System.out.print(server.get("/buty?kolor=ciemny+niebieski&strona=2&marka=A%26B"));
    System.out.print(server.get("/buty"));
}
// poprzednia: /buty?kolor=ciemny+niebieski&strona=1&marka=A%26B
// nastepna: /buty?kolor=ciemny+niebieski&strona=3&marka=A%26B
// nastepna: /buty?strona=2`) },
    21: { prompt: 'Klasa bazowa rozpoznaje użytkownika po nagłówku X-Token i przekazuje jego imię do doGet() przez atrybut żądania. Pokaż, że parametr ?user=szef go nie nadpisze.', hint: 'request.setAttribute() i getAttribute(). Atrybuty ustawia tylko serwer.', solution: imp(...S_IMP, MAP, 'jakarta.servlet.ServletException') + SERWER + CALL + `static abstract class UserServlet extends HttpServlet {
    private static final Map<String, String> TOKENS = Map.of("t1", "Ala", "t2", "Olek");

    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String token = request.getHeader("X-Token");
        String user = token == null ? null : TOKENS.get(token);
        if (user == null) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }
        request.setAttribute("user", user);
        super.service(request, response);
    }
}

static class AccountServlet extends UserServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("konto: " + request.getAttribute("user") + ", parametr: " + request.getParameter("user"));
    }
}

` + main(`try (Server server = new Server().add("/konto", new AccountServlet()).start()) {
    System.out.println(call(server, "GET", "/konto?user=szef", "", "X-Token", "t1").body()); // konto: Ala, parametr: szef
    System.out.println(call(server, "GET", "/konto", "", "X-Token", "t2").body()); // konto: Olek, parametr: null
    System.out.println(server.send("GET", "/konto").statusCode()); // 401
}`) },
    22: { prompt: 'Odczytaj token z nagłówka „Authorization: Bearer abc”. Brak nagłówka, inny schemat i pusty token mają dać 401 z nagłówkiem WWW-Authenticate.', hint: 'Słowo Bearer porównaj bez wielkości liter: regionMatches(true, …). Optional ułatwi zapis.', solution: imp(...S_IMP, 'util.Optional') + SERWER + CALL + `static Optional<String> bearer(String header) {
    String scheme = "Bearer ";
    if (header == null || !header.regionMatches(true, 0, scheme, 0, scheme.length())) return Optional.empty();
    String token = header.substring(scheme.length()).strip();
    return token.isEmpty() ? Optional.empty() : Optional.of(token);
}

` + get('ApiServlet', `Optional<String> token = bearer(request.getHeader("Authorization"));
if (token.isEmpty()) {
    response.setHeader("WWW-Authenticate", "Bearer"); // podpowiada, jak się zalogować
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
response.getWriter().print("token ma znakow: " + token.get().length()); // samego tokenu nie wypisuj`) + main(`try (Server server = new Server().add("/api", new ApiServlet()).start()) {
    for (String header : new String[]{"Bearer abc123", "bearer xyz", "Basic YWxhOmtvdA==", "Bearer", "Bearerabc"}) {
        HttpResponse<String> response = call(server, "GET", "/api", "", "Authorization", header);
        System.out.println(header.split(" ")[0] + ": " + response.statusCode() + (response.statusCode() == 200 ? " " + response.body() : ""));
    }
    System.out.println("brak: " + server.send("GET", "/api").headers().firstValue("WWW-Authenticate").orElse("-")); // Bearer
}
// 200 (6 znaków), 200 (3), 401, 401, 401`) },
    23: { prompt: 'Każde żądanie ma mieć numer do szukania w dzienniku. Weź X-Request-Id od klienta, jeśli pasuje do wzoru, a inaczej utwórz własny. Odeślij go w odpowiedzi.', hint: 'Wzór [A-Za-z0-9-]{8,64} broni dziennik przed podrobionymi liniami i ogromnym tekstem. UUID.randomUUID() da nowy numer.', solution: imp(...S_IMP, 'util.UUID') + SERWER + CALL + `static String requestId(HttpServletRequest request) {
    String given = request.getHeader("X-Request-Id");
    return given != null && given.matches("[A-Za-z0-9-]{8,64}") ? given : UUID.randomUUID().toString();
}

` + get('WorkServlet', 'response.setHeader("X-Request-Id", requestId(request));') + main(`try (Server server = new Server().add("/praca", new WorkServlet()).start()) {
    for (String id : new String[]{"zamowienie-7001", "krotki", "ma spacje i <znaki>", "x".repeat(65)}) {
        String returned = call(server, "GET", "/praca", "", "X-Request-Id", id).headers().firstValue("X-Request-Id").orElseThrow();
        System.out.println((id.length() > 30 ? id.length() + " znaków" : id) + ": " + (returned.equals(id) ? "przyjęty" : "nowy, znaków " + returned.length()));
    }
}
// zamowienie-7001: przyjęty, a pozostałe trzy: nowy, znaków 36`) },
    24: { prompt: 'Dodaj ETag: skrót treści cennika. Gdy klient przyśle ten sam ETag w If-None-Match, odpowiedz 304 bez treści. Zmień cenę i sprawdź jeszcze raz.', hint: 'SHA-256 z treści, pierwsze 16 znaków w cudzysłowie. If-None-Match może mieć kilka wartości po przecinku.', solution: imp(...S_IMP, 'security.MessageDigest', 'security.NoSuchAlgorithmException', 'util.HexFormat', 'util.Arrays', SC) + SERWER + CALL.replace('ofString(body)', 'noBody()') + `static String etag(String text) {
    try {
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8));
        return "\\"" + HexFormat.of().formatHex(hash).substring(0, 16) + "\\"";
    } catch (NoSuchAlgorithmException e) {
        throw new IllegalStateException("brak SHA-256", e);
    }
}

` + KL('PriceServlet', `volatile String prices = "kalosze 200";

` + metoda('doGet', `String text = prices, tag = etag(text), known = request.getHeader("If-None-Match");
response.setHeader("ETag", tag);
if (known != null && Arrays.stream(known.split(",")).map(String::strip).anyMatch(tag::equals)) {
    response.setStatus(HttpServletResponse.SC_NOT_MODIFIED);
    return;
}
response.getWriter().print(text);`)) + main(`PriceServlet servlet = new PriceServlet();
try (Server server = new Server().add("/cennik", servlet).start()) {
    String tag = server.send("GET", "/cennik").headers().firstValue("ETag").orElseThrow();
    System.out.println("znaków w ETag: " + tag.length()); // 18 razem z cudzysłowami
    HttpResponse<String> same = call(server, "GET", "/cennik", "", "If-None-Match", "\\"stary\\", " + tag);
    System.out.println(same.statusCode() + " [" + same.body() + "]"); // 304 []
    servlet.prices = "kalosze 180";
    HttpResponse<String> changed = call(server, "GET", "/cennik", "", "If-None-Match", tag);
    System.out.println(changed.statusCode() + " [" + changed.body() + "]"); // 200 [kalosze 180]
}`) },
    25: { prompt: 'Wznawianie pobierania: obsłuż nagłówek „Range: bytes=5-” i „bytes=2-4”. Odpowiedz 206 z Content-Range, a zakres spoza pliku to 416.', hint: 'Dopasuj bytes=(\\d+)-(\\d*). Koniec jest wliczony, a brak końca znaczy „do końca pliku”.', solution: imp(...S_IMP, 'util.regex.Matcher', 'util.regex.Pattern', SC) + SERWER + CALL + KL('DownloadServlet', `private static final Pattern RANGE = Pattern.compile("bytes=(\\\\d{1,9})-(\\\\d{0,9})");
private final byte[] file = "0123456789".getBytes(StandardCharsets.US_ASCII);

` + metoda('doGet', `response.setHeader("Accept-Ranges", "bytes");
String header = request.getHeader("Range");
Matcher range = RANGE.matcher(header == null ? "" : header);
if (!range.matches()) { // brak lub inny zapis: cały plik
    response.getOutputStream().write(file);
    return;
}
int from = Integer.parseInt(range.group(1));
int to = range.group(2).isEmpty() ? file.length - 1 : Math.min(Integer.parseInt(range.group(2)), file.length - 1);
if (from > to) {
    response.setHeader("Content-Range", "bytes */" + file.length);
    response.setStatus(HttpServletResponse.SC_REQUESTED_RANGE_NOT_SATISFIABLE);
    return;
}
response.setStatus(HttpServletResponse.SC_PARTIAL_CONTENT);
response.setHeader("Content-Range", "bytes " + from + "-" + to + "/" + file.length);
response.getOutputStream().write(file, from, to - from + 1);`)) + main(`try (Server server = new Server().add("/plik", new DownloadServlet()).start()) {
    System.out.println("cały: " + server.get("/plik")); // 0123456789
    for (String range : new String[]{"bytes=5-", "bytes=2-4", "bytes=8-99", "bytes=10-"}) {
        HttpResponse<String> response = call(server, "GET", "/plik", "", "Range", range);
        System.out.println(range + ": " + response.statusCode() + " [" + response.body() + "] "
                + response.headers().firstValue("Content-Range").orElse(""));
    }
}
// 206 [56789] bytes 5-9/10; 206 [234]; 206 [89]; 416 [] bytes */10`) },
    26: { prompt: 'Spróbuj zmienić getParameterMap(). Potem zrób własną kopię, w której usuniesz spacje z brzegów i puste pola.', hint: 'Mapa parametrów jest zablokowana: IllegalStateException w Tomcacie. Kopię zrób przez LinkedHashMap.', solution: imp(...S_IMP, MAP, LHM) + SERWER + `static Map<String, String> clean(HttpServletRequest request) {
    Map<String, String> result = new LinkedHashMap<>();
    request.getParameterMap().forEach((name, values) -> {
        String value = values[0].strip();
        if (!value.isEmpty()) result.put(name, value);
    });
    return result;
}

` + get('CleanServlet', `try {
    request.getParameterMap().put("rola", new String[]{"admin"});
    response.getWriter().print("zmienione");
} catch (RuntimeException e) { // inny kontener może rzucić UnsupportedOperationException
    response.getWriter().print("mapa zablokowana, kopia: " + clean(request));
}`) + main(`try (Server server = new Server().add("/szukaj", new CleanServlet()).start()) {
    System.out.println(server.get("/szukaj?q=++buty+&kolor=&rozmiar=42"));
}
// mapa zablokowana, kopia: {q=buty, rozmiar=42}`) },
    27: { prompt: 'Ogranicz liczbę żądań: najwyżej 3 na minutę dla jednego klucza X-Klient. Czwarte dostaje 429 i Retry-After. Zegar podaj z zewnątrz.', hint: 'ConcurrentHashMap.compute() zmieni okno w jednym kroku. LongSupplier zamiast System.currentTimeMillis().', solution: imp(...S_IMP, MAP, 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.AtomicLong', 'util.function.LongSupplier') + SERWER + CALL + `record Window(long start, int count) { }

static class LimitedServlet extends HttpServlet {
    private static final long MINUTE = 60_000;
    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final transient LongSupplier clock;

    LimitedServlet(LongSupplier clock) {
        this.clock = clock;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String client = request.getHeader("X-Klient") == null ? request.getRemoteAddr() : request.getHeader("X-Klient");
        long now = clock.getAsLong();
        Window window = windows.compute(client, (key, old) ->
                old == null || now - old.start() >= MINUTE ? new Window(now, 1) : new Window(old.start(), old.count() + 1));
        if (window.count() > 3) {
            response.setHeader("Retry-After", String.valueOf((window.start() + MINUTE - now) / 1000));
            response.sendError(429);
            return;
        }
        response.getWriter().print("ok");
    }
}

static String status(Server server, String client) throws IOException, InterruptedException {
    HttpResponse<String> response = call(server, "GET", "/api", "", "X-Klient", client);
    return response.statusCode() + response.headers().firstValue("Retry-After").map(s -> " czekaj " + s + " s").orElse("");
}

` + main(`AtomicLong time = new AtomicLong();
try (Server server = new Server().add("/api", new LimitedServlet(time::get)).start()) {
    for (int i = 1; i <= 4; i++) {
        System.out.println("Ala " + i + ": " + status(server, "ala")); // 200, 200, 200, 429 czekaj 45 s
        time.addAndGet(5_000);
    }
    System.out.println("Olek: " + status(server, "olek")); // 200
    time.set(60_000);
    System.out.println("Ala po minucie: " + status(server, "ala")); // 200
}
// Na produkcji usuwaj stare okna, bo mapa będzie rosła bez końca.`) },
    28: { prompt: 'Sprawdź formularz rejestracji i zwróć wszystkie błędy naraz: email, wiek 13–120 i hasło co najmniej 8 znaków. Hasła nie wypisuj.', hint: 'LinkedHashMap<String, String> pole → opis. Pusty wynik oznacza poprawny formularz.', solution: imp(...S_IMP, MAP, LHM) + SERWER + CALL + `static Map<String, String> validate(HttpServletRequest request) {
    Map<String, String> errors = new LinkedHashMap<>();
    String email = request.getParameter("email"), age = request.getParameter("wiek"), password = request.getParameter("haslo");
    if (email == null || !email.matches("[^@\\\\s]+@[^@\\\\s]+\\\\.[^@\\\\s]+")) errors.put("email", "podaj adres email");
    if (age == null || !age.matches("\\\\d{1,3}") || Integer.parseInt(age) < 13 || Integer.parseInt(age) > 120) {
        errors.put("wiek", "od 13 do 120");
    }
    if (password == null || password.length() < 8) errors.put("haslo", "co najmniej 8 znaków");
    return errors;
}

` + post('RegisterServlet', UTF + `Map<String, String> errors = validate(request);
response.setStatus(errors.isEmpty() ? HttpServletResponse.SC_CREATED : HttpServletResponse.SC_BAD_REQUEST);
response.getWriter().print(errors.isEmpty() ? "konto założone" : errors);`) + main(`try (Server server = new Server().add("/konto", new RegisterServlet()).start()) {
    for (String form : new String[]{"email=ala%40poczta.pl&wiek=30&haslo=zielonykot", "email=ala&wiek=7&haslo=abc", "email=ala%40poczta.pl&wiek=x"}) {
        HttpResponse<String> response = call(server, "POST", "/konto", form, ${FORM});
        System.out.println(response.statusCode() + " " + response.body());
    }
}
// 201 konto założone; 400 z trzema błędami; 400 {wiek=od 13 do 120, haslo=co najmniej 8 znaków}`) },
    29: { prompt: 'Zamień parametry na rekord SearchQuery(fraza, strona, tylkoDostepne) metodą from(). Napisz ją tak, by dało się ją sprawdzić bez serwera.', hint: 'Metoda przyjmuje UnaryOperator<String>: w serwlecie request::getParameter, a w teście map::get.', solution: imp(...S_IMP, MAP, 'util.function.UnaryOperator') + SERWER + `record SearchQuery(String phrase, int page, boolean available) {
    static SearchQuery from(UnaryOperator<String> parameters) {
        String phrase = parameters.apply("q");
        if (phrase == null || phrase.isBlank()) throw new IllegalArgumentException("podaj q");
        String page = parameters.apply("strona");
        return new SearchQuery(phrase.strip(), page == null ? 1 : Integer.parseInt(page),
                "on".equals(parameters.apply("dostepne"))); // tak przeglądarka wysyła zaznaczone pole
    }
}

` + get('SearchServlet', `try {
    response.getWriter().print(SearchQuery.from(request::getParameter));
} catch (IllegalArgumentException e) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
}`) + main(`Map<String, String> form = Map.of("q", " buty ", "dostepne", "on");
System.out.println("bez serwera: " + SearchQuery.from(form::get)); // SearchQuery[phrase=buty, page=1, available=true]
try (Server server = new Server().add("/szukaj", new SearchServlet()).start()) {
    System.out.println(server.get("/szukaj?q=kalosze&strona=3")); // SearchQuery[phrase=kalosze, page=3, available=false]
    System.out.println(server.send("GET", "/szukaj?strona=3").statusCode()); // 400
}`) },
    30: { prompt: 'Zbuduj /inspektor do szukania błędów: metoda, adres, parametry, język, typ i pierwsze 50 znaków treści. Ukryj hasła i włączaj go tylko z kluczem.', hint: 'Użyj wcześniejszych pomysłów: mapa ukrytych nazw, readNBytes(), kodowanie i 404 bez klucza.', solution: imp(...S_IMP, 'util.Set', 'util.TreeMap', SC, 'util.Arrays', 'io.PrintWriter') + SERWER + CALL + KL('InspectorServlet', `private static final Set<String> SECRET = Set.of("haslo", "password", "token");

` + metoda('service', `if (!"k7".equals(request.getHeader("X-Diagnostyka"))) {
    response.sendError(HttpServletResponse.SC_NOT_FOUND); // nie zdradza, że strona istnieje
    return;
}
response.setContentType("text/plain;charset=UTF-8");
PrintWriter out = response.getWriter();
out.println(request.getMethod() + " " + request.getRequestURI());
boolean form = request.getContentType() != null && request.getContentType().startsWith("application/x-www-form-urlencoded");
String body = form ? "formularz" : new String(request.getInputStream().readNBytes(200), StandardCharsets.UTF_8);
new TreeMap<>(request.getParameterMap()).forEach((name, values) ->
        out.println("  " + name + " = " + (SECRET.contains(name) ? "***" : Arrays.toString(values))));
out.println("język: " + (request.getHeader("Accept-Language") == null ? "nie podano" : request.getLocale().getLanguage()));
out.println("treść: " + (body.length() > 50 ? body.substring(0, 50) + "…" : body));`)) + main(`try (Server server = new Server().add("/inspektor", new InspectorServlet()).start()) {
    System.out.println(server.send("GET", "/inspektor").statusCode()); // 404
    System.out.print(call(server, "POST", "/inspektor?strona=2", "login=ala&haslo=kot", ${FORM}, "X-Diagnostyka", "k7").body());
    System.out.print(call(server, "PUT", "/inspektor", "ż".repeat(60), "X-Diagnostyka", "k7", "Accept-Language", "pl").body());
}
// Drugi wydruk: haslo = ***, login = [ala], strona = [2]. Trzeci: 50 liter ż i wielokropek.`) },
  },
  quiz: {
    1: Q('B', 'Kto tworzy obiekt HttpServletRequest?', ['Twój serwlet', 'Kontener, z tekstu żądania', 'Przeglądarka', 'Programista w metodzie main()'], 'Tomcat czyta HTTP z połączenia i podaje gotowy obiekt do doGet() lub doPost().'),
    2: Q('A', 'Adres ma ?tag=a&tag=b. Co zwróci getParameter("tag")?', ['„a”, pierwszą wartość', '„b”, ostatnią', '„a,b”', 'Tablicę z dwiema wartościami'], 'Wszystkie wartości daje getParameterValues("tag").'),
    3: Q('A', 'Jaki typ zwraca getParameterMap()?', ['Map<String, String[]>', 'Map<String, String>', 'List<String>', 'Properties, tak jak plik z ustawieniami'], 'Wartość jest tablicą, bo to samo pole może przyjść kilka razy.'),
    4: Q('A', 'Klient wysłał X-Token. Czy getHeader("x-token") go znajdzie?', ['Tak, wielkość liter nie ma znaczenia', 'Nie, zwróci null', 'Tylko w HTTP/2', 'Tylko po zamianie nazwy na wielkie litery'], 'Tak mówi protokół HTTP. Z parametrami jest inaczej: tam x i X to dwa pola.'),
    5: Q('D', 'getHeaderNames() zwraca Enumeration. Jak wygodnie zrobić z tego listę?', ['Rzutować na List', 'new ArrayList<>(names)', 'names.toList()', 'Collections.list(names)'], 'Enumeration to stary odpowiednik Iteratora. API serwletów powstało przed kolekcjami.'),
    6: Q('C', 'Co się stanie po getReader(), a potem getInputStream()?', ['Dostaniesz tę samą treść', 'Dostaniesz null', 'IllegalStateException', 'Drugi odczyt da samą końcówkę treści'], 'Dla jednego żądania wybierasz jeden sposób czytania.'),
    7: Q('B', 'Klient wysyła zdjęcie. Czym je odczytać?', ['getReader()', 'getInputStream()', 'getParameter("image")', 'getHeader("Content-Type")'], 'getReader() zamienia bajty na litery i uszkodziłby plik.'),
    8: Q('A', 'Klient nie ma ciasteczek. Co zwróci getCookies()?', ['null', 'Pustą tablicę', 'Pustą listę', 'Tablicę z jednym pustym ciasteczkiem'], 'Pętla po wyniku bez sprawdzenia rzuci NullPointerException.'),
    9: Q('A', 'Czy getParameter() działa dla adresu i dla formularza POST?', ['Tak, dla obu', 'Tylko dla adresu', 'Tylko dla formularza', 'Tak, ale formularz wymaga innej nazwy metody'], 'Warunek: formularz ma typ application/x-www-form-urlencoded albo jest wieloczęściowy i skonfigurowany.'),
    10: Q('B', 'Brakuje wymaganego parametru id. Co zrobić?', ['Zwrócić 500', 'Wysłać 400 z opisem i zakończyć metodę', 'Użyć id = 0', 'Zostawić, bo kontener sam to wykryje'], '400 mówi klientowi, że to jego żądanie trzeba poprawić.'),
    11: Q('D', 'Co odpowie GET /a?x=1&x=2?', ['2', '1,2', '[1, 2]', '1'], 'getParameter() zawsze oddaje pierwszą wartość.', G('response.getWriter().print(request.getParameter("x"));'), { z: ['GET /a?x=1&x=2'] }),
    12: Q('A', 'Co odpowie GET /a?x=1&x=2?', ['2', '1', '3', '12'], 'Tablica ma dwa elementy, po jednym na każde wystąpienie.', G('response.getWriter().print(request.getParameterValues("x").length);'), { z: ['GET /a?x=1&x=2'] }),
    13: Q('C', 'Co odpowie GET /a?x=?', ['null', 'x', '0', 'Kod 500'], 'Pole przyszło, ale bez wartości, więc tekst jest pusty i ma długość 0.', G('response.getWriter().print(request.getParameter("x").length());'), { z: ['GET /a?x='] }),
    14: Q('D', 'Jaki kod dostanie GET /a?', ['200', '404', '400', '500'], 'Pola nie ma, więc getParameter() daje null, a null.length() rzuca wyjątek.', G('response.getWriter().print(request.getParameter("x").length());'), { z: ['GET /a'], co: 'kod' }),
    15: Q('D', 'Co odpowie GET /a?', ['true', 'null', 'Kod 500', 'false'], 'Stały tekst stoi z lewej strony, więc null niczego nie psuje.', G('response.getWriter().print("red".equals(request.getParameter("kolor")));'), { z: ['GET /a'] }),
    16: Q('D', 'Co odpowie GET /a?q=C++?', ['[C++]', '[C]', '[C%2B%2B]', '[C  ]'], 'Plus w zapytaniu oznacza spację. Prawdziwy plus zapisz jako %2B.', G('response.getWriter().print("[" + request.getParameter("q") + "]");'), { z: ['GET /a?q=C++'] }),
    17: Q('C', 'Co odpowie GET /a?q=C%2B%2B?', ['C  ', 'C%2B%2B', 'C++', 'C'], '%2B to zakodowany plus. Kontener rozkodował go przed oddaniem wartości.', G('response.getWriter().print(request.getParameter("q"));'), { z: ['GET /a?q=C%2B%2B'] }),
    18: Q('D', 'Co odpowie GET /a?q=C%2B%2B?', ['q=C++', 'C++', 'q', 'q=C%2B%2B'], 'getQueryString() oddaje tekst dokładnie tak, jak przyszedł.', G('response.getWriter().print(request.getQueryString());'), { z: ['GET /a?q=C%2B%2B'] }),
    19: Q('A', 'Co odpowie GET /a?X=1?', ['null', '1', 'X', 'Kod 400'], 'W nazwach parametrów wielkość liter ma znaczenie. W nagłówkach nie.', G('response.getWriter().print(request.getParameter("x"));'), { z: ['GET /a?X=1'] }),
    20: Q('D', 'Co odpowie GET /a?a=1&b&c=?', ['1', '2', '0', '3'], 'Pole bez znaku = też jest polem. Jego wartość to pusty tekst.', G('response.getWriter().print(request.getParameterMap().size());'), { z: ['GET /a?a=1&b&c='] }),
    21: Q('B', 'Nagłówek X-Tag przyszedł dwa razy: a, potem b. Co odpowie GET /a?', ['b', 'a', 'a, b', 'null'], 'getHeader() daje pierwszą wartość, a getHeaders() wszystkie.', G('response.getWriter().print(request.getHeader("x-tag"));'), { z: ['GET /a'], h: ['X-Tag: a', 'X-Tag: b'] }),
    22: Q('D', 'Nagłówka X-Page nie ma. Co odpowie GET /a?', ['0', 'null', 'Kod 500', '-1'], 'Dla braku nagłówka getIntHeader() ma umówioną wartość −1.', G('response.getWriter().print(request.getIntHeader("X-Page"));'), { z: ['GET /a'] }),
    23: Q('C', 'Klient wysłał X-Page: abc. Jaki kod dostanie?', ['200', '400', '500', '404'], 'getIntHeader() rzuca NumberFormatException, a nikt go nie łapie.', G('response.getWriter().print(request.getIntHeader("X-Page"));'), { z: ['GET /a'], co: 'kod', h: ['X-Page: abc'] }),
    24: Q('D', 'Accept-Language: en;q=0.5, de;q=0.8. Co odpowie GET /a?', ['en', 'pl', 'null', 'de'], 'Większa waga wygrywa, mimo że niemiecki jest drugi na liście.', G('response.getWriter().print(request.getLocale().getLanguage());'), { z: ['GET /a'], h: ['Accept-Language: en;q=0.5, de;q=0.8'] }),
    25: Q('D', 'Klient wysyła POST /a z treścią „buty”. Co dostanie?', ['buty', 'null', 'Pusty tekst', 'wyjątek'], 'Po getReader() druga metoda odmawia. Nie zależy to od tego, czy coś już przeczytano.', GP('request.getReader();\ntry {\n    request.getInputStream();\n    response.getWriter().print("ok");\n} catch (IllegalStateException e) {\n    response.setCharacterEncoding("UTF-8");\n    response.getWriter().print("wyjątek");\n}'), { z: ['POST /a buty'] }),
    26: Q('C', 'Klient wysyła formularz x=2 na adres POST /a?x=1. Co dostanie?', ['2', '12', '1', 'null'], 'Kontener łączy oba źródła, a wartość z adresu jest pierwsza.', GP('response.getWriter().print(request.getParameter("x"));'), { z: ['POST /a?x=1 x=2'] }),
    27: Q('D', 'Formularz wysłano metodą PUT z polem x=5. Co dostanie klient?', ['5', 'x=5', '405', 'null'], 'Kontener sam rozkłada formularz tylko dla POST.', GK(metoda('doPut', 'response.getWriter().print(request.getParameter("x"));')), { z: ['PUT /a x=5'] }),
    28: Q('B', 'Klient wysyła POST /a z dwiema liniami tekstu: „a” i „b”. Co dostanie?', ['ab', 'a', 'b', '2'], 'readLine() czyta jedną linię, a nie całą treść.', GP('response.getWriter().print(request.getReader().readLine());'), { z: ['POST /a a\nb'], h: ['Content-Type: text/plain'] }),
    29: Q('C', 'Co odpowie GET /a?', ['0', 'Kod 500', 'null', 'Pusty tekst'], 'GET bez treści nie ma linii, więc readLine() od razu zwraca null.', G('response.getWriter().print(request.getReader().readLine());'), { z: ['GET /a'] }),
    30: Q('D', 'Co odpowie GET /a?user=szef?', ['szef', 'user', 'Pusty tekst', 'null'], 'Atrybut ustawia tylko kod na serwerze. Parametr z adresu to co innego.', G('response.getWriter().print(request.getAttribute("user"));'), { z: ['GET /a?user=szef'] }),
    31: Q('C', 'Co odpowie GET /a?user=szef?', ['szef', 'null', 'Ala', 'Ala szef'], 'getAttribute() czyta to, co wpisał serwer. Klient nie może tego podmienić.', G('request.setAttribute("user", "Ala");\nresponse.getWriter().print(request.getAttribute("user"));'), { z: ['GET /a?user=szef'] }),
    32: Q('B', 'Co odpowie GET /a?x=1?', ['2', 'wyjątek', '1', 'null'], 'Mapa parametrów jest tylko do odczytu. Do zmian zrób kopię.', G('response.setCharacterEncoding("UTF-8");\ntry {\n    request.getParameterMap().put("x", new String[]{"2"});\n    response.getWriter().print(request.getParameter("x"));\n} catch (RuntimeException e) {\n    response.getWriter().print("wyjątek");\n}'), { z: ['GET /a?x=1'] }),
    33: Q('D', 'Co odpowie GET /a?strona=0?', ['0', '1', '-1', '400'], 'Zero jest liczbą, ale leży poza zakresem, więc serwlet odmawia.', G('int page = Integer.parseInt(request.getParameter("strona"));\nif (page < 1) {\n    response.sendError(400);\n    return;\n}\nresponse.getWriter().print(page);'), { z: ['GET /a?strona=0'], co: 'kod' }),
    34: Q('B', 'Jaki kod dostanie GET /a?strona=+3 (plus przed trójką)?', ['200', '500', '404', '301'], 'Plus staje się spacją, a parseInt(" 3") rzuca wyjątek. Dodaj strip().', G('int page = Integer.parseInt(request.getParameter("strona"));\nresponse.getWriter().print(page);'), { z: ['GET /a?strona=+3'], co: 'kod' }),
    35: Q('C', 'Co odpowie GET /a?rabat=true?', ['1', 'null', 'true', 'Kod 400'], 'parseBoolean() daje prawdę tylko dla słowa true, bez względu na wielkość liter.', G('boolean discount = Boolean.parseBoolean(request.getParameter("rabat"));\nresponse.getWriter().print(discount);'), { z: ['GET /a?rabat=true'] }),
    36: Q('C', 'Co odpowie GET /a?rabat=tak?', ['true', 'Kod 500', 'false', 'null'], 'Każdy tekst inny niż true daje false, także null. Błąd wpisu przejdzie niezauważony.', G('boolean discount = Boolean.parseBoolean(request.getParameter("rabat"));\nresponse.getWriter().print(discount);'), { z: ['GET /a?rabat=tak'] }),
    37: Q('B', 'Klient wysłał Accept: text/html, application/json;q=0.9. Co odpowie GET /a?', ['false', 'true', 'text/html', 'null'], 'Nagłówek to jeden tekst z listą typów, więc contains() znajdzie JSON.', G('response.getWriter().print(request.getHeader("Accept").contains("application/json"));'), { z: ['GET /a'], h: ['Accept: text/html, application/json;q=0.9'] }),
    38: Q('A', 'Czego getParameter() nigdy nie zwróci?', ['Liczby int', 'null', 'Pustego tekstu', 'Tekstu ze spacją na początku lub na końcu'], 'W HTTP wszystko jest tekstem. Na liczbę zamieniasz go sam.'),
    39: Q('C', 'Która wersja jest bezpieczna, gdy pola „kolor” może nie być?', ['getParameter("kolor").equals("red")', 'getParameter("kolor") == "red"', '"red".equals(getParameter("kolor"))', 'getParameter("kolor").isBlank() jako pierwszy warunek'], 'Znak == porównuje obiekty, a nie litery, więc też zawiedzie.'),
    40: Q('C', 'Jaką wartość wysyła zaznaczone pole typu checkbox bez atrybutu value?', ['true', '1', 'on', 'Nazwę widoczną na stronie obok pola'], 'Niezaznaczone pole nie wysyła nic, więc getParameter() da wtedy null.'),
    41: Q('A', 'Pole checkbox nie zostało zaznaczone. Co zobaczy serwlet?', ['null', '„off”', '„false”', 'Pusty tekst, bo pole jest w formularzu'], 'Przeglądarka w ogóle nie wysyła takiego pola.'),
    42: Q('D', 'Klient wysłał JSON. Czemu getParameter("name") daje null?', ['JSON jest za krótki', 'Trzeba podać typ pola', 'Brakuje polskich liter', 'Parametry powstają z adresu i formularzy'], 'JSON przeczytaj przez getReader() i oddaj bibliotece, np. Jackson.'),
    43: Q('D', 'Czytasz JSON przez getReader(), a „ż” wychodzi jako dwa dziwne znaki. Co pomoże?', ['Większy bufor', 'getParameter()', 'Zmiana portu', 'setCharacterEncoding("UTF-8") przed odczytem'], 'Bez podanego kodowania Tomcat przyjmuje ISO-8859-1. JSON jest zawsze w UTF-8.'),
    44: Q('A', 'Kiedy setCharacterEncoding() na żądaniu już nie pomoże?', ['Po pierwszym getParameter()', 'Przed getReader()', 'W metodzie doPost()', 'Gdy klient używa protokołu HTTPS'], 'Treść została już zamieniona na tekst. Ustaw kodowanie w pierwszej linii.'),
    45: Q('B', 'Polskie litery w adresie działają, a w formularzu POST nie. Czemu?', ['POST nie zna liter', 'Adres jest czytany jako UTF-8, treść bez ustawienia nie', 'Formularz je usuwa', 'Przeglądarka tłumaczy adres na język angielski'], 'Od Tomcata 8 adres jest domyślnie w UTF-8. Treści trzeba to powiedzieć.'),
    46: Q('C', 'Czego użyć, by wstawić frazę klienta do adresu?', ['replace(" ", "")', 'toLowerCase()', 'URLEncoder.encode(fraza, UTF_8)', 'Samego znaku + między kolejnymi słowami'], 'Bez tego & zacznie nowy parametr, a % zepsuje adres.'),
    47: Q('A', 'Co wypisze:', ['a%26b+c', 'a&b c', 'a%26b%20c', 'a+b+c'], 'Znak & staje się %26, a spacja plusem.', 'import java.net.URLEncoder;\nimport java.nio.charset.StandardCharsets;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(URLEncoder.encode("a&b c", StandardCharsets.UTF_8));\n    }\n}'),
    48: Q('D', 'Co wypisze:', ['a%26b+c', 'a&b+c', 'ab c', 'a&b c'], 'Dekodowanie odwraca oba zapisy: %26 na & i plus na spację.', 'import java.net.URLDecoder;\nimport java.nio.charset.StandardCharsets;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(URLDecoder.decode("a%26b+c", StandardCharsets.UTF_8));\n    }\n}'),
    49: Q('C', 'Co wypisze:', ['1', '3', '2', '4'], 'Podział daje dwa kawałki: „a=1” i „b=2=3”.', PR('System.out.println("a=1&b=2=3".split("&").length);')),
    50: Q('A', 'Co wypisze:', ['[2, 1]', '[1, 2]', '[1, 2, 1]', '[2, 1, 2]'], 'LinkedHashSet usuwa powtórki i pamięta kolejność pierwszych wystąpień.', PR('String[] values = {"2", "1", "2"};\nSystem.out.println(new LinkedHashSet<>(List.of(values)));')),
    51: Q('C', 'Co wypisze:', ['nazwa', 'null', 'name', 'wyjątek'], 'Klucza „DROP” nie ma na liście, więc zostaje bezpieczna nazwa domyślna.', PR('Map<String, String> sorts = Map.of("cena", "price", "nazwa", "name");\nSystem.out.println(sorts.getOrDefault("DROP", "name"));')),
    52: Q('B', 'Co wypisze:', ['price', 'wyjątek', 'null', 'name'], 'Map.of() nie przyjmuje null nawet przy szukaniu. Najpierw sprawdź, czy parametr jest.', PR('Map<String, String> sorts = Map.of("cena", "price");\ntry {\n    System.out.println(sorts.get(null));\n} catch (NullPointerException e) {\n    System.out.println("wyjątek");\n}')),
    53: Q('B', 'Co wypisze:', ['Bearer abc', 'abc', 'abc ', 'Bearer'], 'substring() ucina siedem znaków: słowo Bearer i spację.', PR('String header = "Bearer abc";\nSystem.out.println(header.substring("Bearer ".length()));')),
    54: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'matches() sprawdza cały tekst, a spacja i znak < nie należą do wzoru.', PR('String id = "zam 7 <b>";\nSystem.out.println(id.matches("[A-Za-z0-9-]{8,64}"));')),
    55: Q('D', 'Co wypisze:', ['20', '60', '40', '41'], 'Dwie pełne strony to 40 pozycji, więc trzecia zaczyna się od 41.', PR('int page = 3, size = 20;\nSystem.out.println((page - 1) * size + 1);')),
    56: Q('D', 'Co wypisze:', ['4', '5', '4.5', '6'], 'Dodanie size − 1 zaokrągla dzielenie w górę: 101 butów po 20 to 6 stron.', PR('int items = 101, size = 20;\nSystem.out.println((items + size - 1) / size);')),
    57: Q('A', 'Gdzie klient powinien wysłać klucz API?', ['W nagłówku Authorization', 'W adresie', 'W nazwie pliku', 'W parametrze GET, bo łatwiej go skopiować'], 'Adres trafia do dzienników, historii i zakładek.'),
    58: Q('C', 'Sortujesz listę według parametru z adresu. Co jest bezpieczne?', ['Wkleić go do SQL', 'Usunąć z niego spacje', 'Wybrać kolumnę z własnej listy', 'Przyjąć go, jeśli ma mniej niż 20 znaków'], 'Nazwy kolumny nie da się podać przez znak zapytania w PreparedStatement.'),
    59: Q('A', 'Klient poprosił o ?rozmiar=1000000. Co zrobić?', ['Ograniczyć rozmiar, np. do 100', 'Zwrócić milion pozycji', 'Wyłączyć serwer', 'Poprosić klienta o cierpliwość w nagłówku'], 'Jedno takie żądanie może zająć całą pamięć i bazę.'),
    60: Q('B', 'Kiedy lepiej 400, a kiedy wartość domyślna?', ['Zawsze 400', 'Brak pola: domyślna. Zły tekst: 400', 'Zawsze domyślna', 'Zależy od wersji protokołu HTTP klienta'], 'Cicha zamiana „abc” na 1 ukrywa błąd klienta.'),
    61: Q('B', 'Do czego służy setAttribute() na żądaniu?', ['Zmienia parametr', 'Przekazuje dane w obrębie jednego żądania', 'Zapisuje dane na zawsze', 'Wysyła wartość do przeglądarki klienta'], 'Np. filtr zapisuje użytkownika, a serwlet go czyta. Po odpowiedzi atrybut znika.'),
    62: Q('A', 'Co odróżnia atrybut od parametru?', ['Atrybut ustawia serwer, parametr klient', 'Nic', 'Parametr żyje dłużej', 'Atrybut jest zawsze liczbą, a parametr tekstem'], 'Atrybut może być dowolnym obiektem. Klient nie ma na niego wpływu.'),
    63: Q('C', 'Czy ukryte pole <input type="hidden" name="cena"> jest bezpieczne?', ['Tak, nie widać go', 'Tak, w metodzie POST', 'Nie, klient może je zmienić', 'Nie, bo przeglądarka go nie wysyła'], 'Wystarczą narzędzia przeglądarki albo curl. Cenę weź z bazy.'),
    64: Q('D', 'Który język da getLocale(), gdy klient nie podał Accept-Language?', ['Angielski', 'null', 'Polski', 'Język serwera'], 'To język maszyny, a nie klienta. Sprawdź sam nagłówek, gdy ma to znaczenie.'),
    65: Q('D', 'Jak rozpoznać kraj klienta z Accept-Language: pl?', ['To zawsze Polska', 'Po porcie', 'Po metodzie HTTP', 'Nie da się, to tylko język'], 'Ktoś może czytać po polsku w Irlandii. Kraj wybierz w formularzu.'),
    66: Q('A', 'Co dokładnie zawiera getRequestURI()?', ['Ścieżkę, bez domeny i parametrów', 'Cały adres z https', 'Same parametry', 'Nazwę klasy serwletu, który obsłuży żądanie'], 'Domenę i ścieżkę daje getRequestURL(), a parametry getQueryString().'),
    67: Q('D', 'Jak odtworzyć pełny adres z parametrami?', ['getRequestURI()', 'getPathInfo()', 'getServerName()', 'getRequestURL() i getQueryString() po znaku ?'], 'getQueryString() może być null, więc sprawdź to przed doklejeniem.'),
    68: Q('B', 'Link do zmiany hasła budujesz z nagłówka Host. Co grozi?', ['Link będzie za krótki', 'Atakujący podstawi własną domenę', 'Nic, Host ustawia Tomcat', 'Link zadziała tylko w jednej przeglądarce'], 'Token trafi na obcą stronę. Domenę bierz z ustawień aplikacji.'),
    69: Q('B', 'Czy User-Agent dowodzi, że to prawdziwa przeglądarka?', ['Tak', 'Nie, można wpisać cokolwiek', 'Tak, w HTTPS', 'Tak, bo serwer sprawdza go przy połączeniu'], 'Przydaje się do statystyk, ale nie do ochrony.'),
    70: Q('B', 'Co wpisać do dziennika z żądania?', ['Wszystkie nagłówki', 'Metodę, ścieżkę, numer żądania i kod', 'Hasła, żeby pomóc klientowi', 'Całą treść każdego formularza dla pewności'], 'Authorization i Cookie zamaskuj, bo pozwalają wejść na cudze konto.'),
    71: Q('C', 'Po co numer X-Request-Id?', ['Do logowania użytkownika', 'Do szyfrowania', 'Łączy wpisy z wielu usług', 'Przyspiesza obsługę żądania na serwerze'], 'Jeden numer przechodzi przez pośrednika, sklep i płatności, więc szybko znajdziesz całą historię.'),
    72: Q('A', 'Czemu sprawdzać X-Request-Id wzorem przed zapisem?', ['Tekst klienta mógłby zaśmiecić dziennik', 'Bo jest liczbą', 'Bo HTTP go zabrania', 'Bo serwer szybciej szuka krótkich tekstów'], 'Długi lub dziwny tekst utrudni szukanie, a czasem uda inny wpis.'),
    73: Q('C', 'Typ pliku podany przez klienta to image/png. Jak to sprawdzić?', ['Uwierzyć', 'Po nazwie pliku', 'Po pierwszych bajtach pliku', 'Po rozmiarze, bo zdjęcia są większe'], 'PNG zaczyna się od 89 50 4E 47. Nazwę i nagłówek łatwo podrobić.'),
    74: Q('B', 'Co oznacza getContentLength() równe −1?', ['Pusta treść', 'Długość nie jest znana', 'Błąd serwera', 'Treść jest dłuższa, niż pozwala serwer'], 'Klient nie podał długości, np. wysyła dane w kawałkach. Pilnuj limitu przy czytaniu.'),
    75: Q('C', 'Klient przysłał Accept: application/xml, a masz tylko JSON. Który kod pasuje?', ['415', '405', '406', '204'], '406: nie mam odpowiedzi w tym formacie. 415: nie rozumiem formatu Twojej treści.'),
    76: Q('B', 'Czym różnią się Accept i Content-Type w żądaniu?', ['Niczym', 'Accept: co chcę dostać; Content-Type: co wysyłam', 'Accept dotyczy tylko zdjęć', 'Content-Type ustawia serwer, a Accept przeglądarka'], 'GET zwykle ma sam Accept, bo nie wysyła treści.'),
    77: Q('A', 'If-None-Match zawiera aktualny ETag. Co odpowiedzieć?', ['304 bez treści', '200 z całą stroną', '404', '412 i prośbę o ponowne wysłanie danych'], 'Klient ma już tę wersję, więc użyje swojej kopii.'),
    78: Q('D', 'Range: bytes=0-4. Ile bajtów wysłać?', ['4', '0', '6', '5'], 'Oba końce są wliczone, więc idą bajty 0, 1, 2, 3 i 4.'),
    79: Q('B', 'Jaki kod ma odpowiedź z fragmentem pliku?', ['200', '206', '304', '416'], '206 Partial Content i nagłówek Content-Range. 416 oznacza zakres spoza pliku.'),
    80: Q('B', 'Kod sprawdza parametry w 12 serwletach po swojemu. Co poprawi sytuację?', ['Trzynasta wersja', 'Jedna metoda number(request, nazwa, …)', 'Brak sprawdzania', 'Komentarz nad każdym z dwunastu fragmentów'], 'Te same zasady i komunikaty, a poprawka w jednym miejscu.'),
    81: Q('C', 'Jak sprawdzić zamianę parametrów na obiekt bez serwera?', ['Nie da się', 'Przez przeglądarkę', 'Przyjąć funkcję nazwa → wartość', 'Uruchomić Tomcata na innym porcie w teście'], 'W serwlecie podasz request::getParameter, a w teście map::get.'),
    82: Q('C', 'Pokazać pierwszy błąd formularza czy wszystkie?', ['Pierwszy', 'Żadnego', 'Wszystkie, przy polach', 'Losowy, żeby klient nie zgadł zasad'], 'Użytkownik poprawi wszystko za jednym razem.'),
    83: Q('C', 'Czego nie wstawiać z powrotem do formularza po błędzie?', ['Imienia', 'Miasta', 'Hasła', 'Wybranego przez klienta rozmiaru buta'], 'Trafiłoby do kodu strony i pamięci przeglądarki.'),
    84: Q('B', 'Pokazujesz na stronie „Wyniki dla: ” i frazę klienta. Co zrobić z frazą?', ['Nic', 'Zamienić <, > i & na encje HTML', 'Zapisać w sesji', 'Zamienić wszystkie litery na wielkie'], 'Bez tego link z kodem w parametrze uruchomi skrypt u ofiary.'),
    85: Q('B', 'Ile żyje obiekt request?', ['Do końca sesji', 'Do końca obsługi żądania', 'Do restartu', 'Tak długo, jak otwarta jest karta przeglądarki'], 'Tomcat może go potem użyć ponownie. Do innego wątku podaj skopiowane wartości.'),
    86: Q('A', 'Zadanie w tle potrzebuje parametru z żądania. Co mu podać?', ['Odczytaną wartość', 'Cały request', 'Cały response', 'Serwlet, żeby sam sobie przeczytał parametr'], 'Zanim zadanie ruszy, request może już służyć komuś innemu.'),
    87: Q('A', 'Filtr przeczytał treść „do dziennika” i serwlet widzi pustkę. Jak to naprawić?', ['Opakować request z zachowaną kopią bajtów', 'Czytać szybciej', 'Zmienić metodę na GET', 'Wywołać getInputStream() dwa razy w serwlecie'], 'Służy do tego HttpServletRequestWrapper. Spring ma gotowy ContentCachingRequestWrapper.'),
    88: Q('B', 'Co w Springu odpowiada getParameter("q")?', ['@RequestBody', '@RequestParam("q")', '@RequestHeader("q")', '@PathVariable, bo adres to też ścieżka'], 'Spring dodatkowo zamieni tekst na int lub datę i sam zwróci 400.'),
    89: Q('C', 'Co w Springu odpowiada getReader() z JSON-em?', ['@RequestParam', '@CookieValue', '@RequestBody', '@RequestHeader z nazwą Content-Type'], 'Jackson zamienia treść na Twój rekord lub klasę.'),
    90: Q('A', 'Adres /buty?kolor=red skopiowany do znajomego działa tak samo. Czemu to dobre?', ['Filtr jest częścią linku', 'Znajomy ma to samo konto', 'Ciasteczko jest w adresie', 'Serwer pamięta, kto komu wysłał link'], 'Filtry i numer strony trzymaj w adresie, a nie w sesji.'),
    91: Q('C', 'Ktoś wysyła tysiące różnych parametrów w jednym żądaniu. Co chroni serwer?', ['Nic', 'Metoda POST', 'Limit liczby parametrów w kontenerze', 'Długie nazwy pól w formularzu'], 'W Tomcacie to maxParameterCount oraz maxPostSize.'),
    92: Q('A', 'Ktoś skopiował adres z kodu HTML razem z &amp;. Co odpowie GET /a?a=1&amp;b=2?', ['null', '2', '1', 'Kod 400'], 'Pole nazywa się „amp;b”, a nie „b”. Zapis &amp; jest dobry w HTML, a nie w samym adresie.', G('response.getWriter().print(request.getParameter("b"));'), { z: ['GET /a?a=1&amp;b=2'] }),
    93: Q('C', 'Co odpowie GET /a?a=1&b=2?', ['a=1b=2', '12', 'ab', 'ba'], 'keySet() to same nazwy, tu w kolejności z adresu.', G('response.getWriter().print(String.join("", request.getParameterMap().keySet()));'), { z: ['GET /a?a=1&b=2'] }),
    94: Q('D', 'Co odpowie HEAD /a w nagłówku X-Metoda?', ['GET', 'POST', 'brak', 'HEAD'], 'doGet() obsługuje też HEAD, a getMethod() mówi, co naprawdę przyszło.', G('response.setHeader("X-Metoda", request.getMethod());'), { z: ['HEAD /a'], co: 'naglowek:X-Metoda' }),
    95: Q('D', 'Rekrutacja: „parametr a atrybut żądania”.', ['To samo', 'Atrybut jest w adresie', 'Parametr ustawia filtr', 'Parametr od klienta, atrybut od serwera'], 'Dodaj, że atrybut może być dowolnym obiektem i żyje jedno żądanie.'),
    96: Q('B', 'Rekrutacja: „getReader() czy getInputStream()?”', ['Zawsze oba', 'Tekst albo bajty, jedno na żądanie', 'getReader() dla zdjęć', 'Kolejność dowolna, byle w dwóch metodach'], 'Wywołanie obu kończy się IllegalStateException.'),
    97: Q('A', 'Rekrutacja: „jak bronić się przed złymi parametrami?”', ['Sprawdzić obecność, typ, zakres i listę dozwolonych', 'Użyć POST', 'Sprawdzać w JavaScripcie', 'Złapać Exception i zwrócić zawsze kod 200'], 'Do SQL dodaj PreparedStatement, a do HTML zamianę znaków.'),
    98: Q('D', 'Rekrutacja: „czemu nie logować całego żądania?”', ['Bo jest wolne', 'Bo HTTP zabrania', 'Bo nikt tego nie czyta', 'Bo zawiera hasła, tokeny i dane osobowe'], 'Zapisuj to, czego potrzebujesz do szukania błędu, a resztę maskuj.'),
    99: Q('A', 'Rekrutacja: „co zwróci getParameter() dla pola z JSON-a?”', ['null', 'Wartość pola', 'Cały JSON', 'Wyjątek, bo typ treści się nie zgadza'], 'Parametry to adres i formularze. JSON czyta się z treści.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Odczytaj, sprawdź, dopiero użyj', 'Klient zawsze wysyła dobre dane', 'Brak pola to pusty tekst', 'Nagłówki ustawia wyłącznie przeglądarka'], 'Każda część żądania może być pusta, zła albo podrobiona.'),
  },
  grafiki: [
    { plik: 'q-null-pusty', pytania: [13, 14, 41, 2], svg: ['warstwy', { title: 'Co da getParameter("x")?',
      alt: 'Brak pola daje null. x bez wartości i x= dają pusty tekst. x=+ daje spację. x=1&x=2 daje 1.',
      rows: [{ name: '/a', desc: 'pola nie ma', tag: 'null', tone: 'no' }, { name: '/a?x', desc: 'pole bez znaku =', tag: '""', tone: 'vio' }, { name: '/a?x=', desc: 'pole z pustą wartością', tag: '""', tone: 'vio' }, { name: '/a?x=+', desc: 'plus oznacza spację', tag: '" "', tone: 'host' }, { name: '/a?x=1&x=2', desc: 'pierwsza z dwóch wartości', tag: '"1"', tone: 'ok' }], note: 'Warunek „x == null || x.isBlank()” łapie cztery pierwsze.' }] },
    { plik: 'q-zrodla', pytania: [42, 26, 27, 99], svg: ['warstwy', { title: 'Skąd getParameter() bierze dane?',
      alt: 'Z adresu tak. Z formularza POST tak. Z formularza PUT nie. Z JSON nie. Z nagłówków nie.',
      rows: [{ name: '?x=1 w adresie', desc: 'każda metoda HTTP', tag: 'tak, pierwsze', tone: 'ok' }, { name: 'formularz POST', desc: 'application/x-www-form-urlencoded', tag: 'tak, drugie', tone: 'ok' }, { name: 'formularz PUT', desc: 'odczytaj treść i podziel ją sam', tag: 'nie', tone: 'no' }, { name: 'JSON', desc: 'getReader() i biblioteka', tag: 'nie', tone: 'no' }], note: 'To samo pole w adresie i formularzu: wygrywa adres.' }] },
    { plik: 'q-host', pytania: [68], svg: ['przeplyw', { title: 'Podstawiony nagłówek Host',
      alt: 'Atakujący prosi o zmianę hasła Ali z nagłówkiem Host zlodziej.example, serwer wysyła Ali link z tą domeną, Ala klika i oddaje token.',
      steps: [{ code: 'atakujący', lines: ['„reset dla Ali”', 'Host: zlodziej'], tone: 'no' }, { code: 'serwer', lines: ['link z Host', 'wysłany Ali'], tone: 'vio' }, { code: 'Ala', lines: ['klika link', 'z poczty'], tone: 'net' }, { code: 'token', lines: ['trafia', 'do złodzieja'], tone: 'no' }], note: 'Domenę trzymaj w ustawieniach aplikacji, nie w żądaniu.' }] },
    { plik: 'q-kodowanie', pytania: [16, 17, 46], svg: ['warstwy', { title: 'Szukasz: C++ & Java',
      alt: 'q=C++&Java daje C i dwie spacje, a Java staje się osobnym polem. q=C%2B%2B+%26+Java daje poprawny tekst.',
      rows: [{ name: 'q=C++&Java', desc: 'plusy to spacje, & zaczyna nowe pole', tag: 'C i 2 spacje', tone: 'no' }, { name: '%2B', desc: 'zakodowany plus', tag: '+', tone: 'net' }, { name: '%26', desc: 'zakodowany znak &', tag: '&', tone: 'net' }, { name: 'q=C%2B%2B+%26+Java', desc: 'wynik URLEncoder.encode()', tag: '"C++ & Java"', tone: 'ok' }], note: 'Koduj samą wartość, a nie cały adres.' }] },
    { plik: 'q-atrybut', pytania: [30, 31, 61, 62], svg: ['przeplyw', { title: 'Kto ustawia „user”?',
      alt: 'Klient dopisuje user=szef do adresu, filtr sprawdza token i ustawia atrybut user Ala, serwlet czyta atrybut i widzi Alę.',
      steps: [{ code: 'klient', lines: ['?user=szef', 'token t1'], tone: 'net' }, { code: 'filtr', lines: ['t1 to Ala:', 'setAttribute()'], tone: 'host' }, { code: 'getAttribute()', lines: ['„Ala”', 'z serwera'], tone: 'ok' }, { code: 'getParameter()', lines: ['„szef”', 'od klienta'], tone: 'no' }], note: 'O uprawnieniach decyduje tylko to, co ustalił serwer.' }] },
  ],
};
