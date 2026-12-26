// 07/09 parametry formularza: pola, listy, walidacja, ponowne pokazanie formularza
const { imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, LHM } = require('./_07_wspolne.cjs');
const SC = 'nio.charset.StandardCharsets', TM = 'util.TreeMap', ARR = 'util.Arrays', BD = 'math.BigDecimal';
const UTF = 'request.setCharacterEncoding("UTF-8"); // przed pierwszym getParameter()\nresponse.setContentType("text/plain;charset=UTF-8");\n';
const post = (n, b, pola) => KL(n, (pola ? pola + '\n\n' : '') + metoda('doPost', b));
const FORMC = CALL + `static String form(Server server, String path, String fields) throws IOException, InterruptedException {
    HttpResponse<String> response = call(server, "POST", path, fields, "Content-Type", "application/x-www-form-urlencoded");
    return response.statusCode() + " " + response.body();
}

`;
const HTML = `static String html(String text) {
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\\"", "&quot;");
}

`;
const TEXT = `static String text(HttpServletRequest request, String name) {
    String value = request.getParameter(name);
    return value == null ? "" : value.strip(); // brak pola i same spacje traktujemy tak samo
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klientka zaznaczyła trzy rozmiary butów, a sklep zapisał jeden. Ktoś wpisał cenę „1 299,90” i zobaczył błąd 500. Formularz wygląda niewinnie, ale wszystko przychodzi z niego jako tekst. Nauczysz się go odbierać tak, żeby nic nie zginęło i nic Cię nie zaskoczyło.' },
    { naglowek: 'Skąd biorą się „parametry formularza”', nowyNaglowek: 'Od pola do parametru', tekst: 'Każde pole ma nazwę, np. `<input name="miasto">`. Przeglądarka wysyła pary `nazwa=wartość` połączone znakiem `&`. Pole bez `name` w ogóle nie zostanie wysłane. Serwlet odczyta wartość przez `getParameter("miasto")` i zawsze dostanie `String` albo `null`.' },
    { naglowek: 'getParameter vs getParameterValues jako pytanie o jedną odpowiedź vs wiele', nowyNaglowek: 'Pani w szatni', tekst: 'Pytasz: „jaki masz kolor kurtki?”. Dostajesz jedną odpowiedź. To `getParameter()`. Ale ktoś mógł oddać trzy kurtki. Wtedy pytasz: „pokaż wszystkie”. To `getParameterValues()`. Jeśli zapytasz o jedną, o dwóch pozostałych nikt Ci nie przypomni.' },
    { naglowek: 'Nierozróżnialność parametrów URL vs formularza', nowyNaglowek: 'Co wysłał formularz, a co zobaczy serwlet?', tekst: 'Najwięcej kłopotów robią pola, których brakuje:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Pole w formularzu i getParameter()',
      alt: 'Puste pole tekstowe: pusty tekst. Zaznaczona zgoda: on. Niezaznaczona zgoda: null, bo jej nie wysłano. Pole disabled: null. Trzy zaznaczone rozmiary: tylko pierwszy.',
      rows: [{ name: 'puste pole tekstowe', desc: 'wysłane jako miasto=', tag: '""', tone: 'net' }, { name: 'zaznaczona zgoda', desc: 'bez atrybutu value', tag: '"on"', tone: 'ok' }, { name: 'odznaczona zgoda', desc: 'przeglądarka jej nie wysyła', tag: 'null', tone: 'vio' }, { name: 'pole disabled', desc: 'też nie jest wysyłane', tag: 'null', tone: 'vio' }, { name: 'rozmiary 41, 42, 43', desc: 'getParameter() gubi resztę', tag: '"41"', tone: 'no' }], note: 'Do kilku wartości służy getParameterValues().' }] } },
    { naglowek: 'getParameter(name) — pojedyncza wartość', nowyNaglowek: 'Praktyka: liczba z formularza', tekst: 'Nie ufaj `<input type="number">`. Klient może wysłać cokolwiek:', kod: `String text = request.getParameter("wiek");
int age;
try {
    age = Integer.parseInt(text == null ? "" : text.strip());   // " 28 " też zadziała
} catch (NumberFormatException e) {
    errors.put("wiek", "Podaj wiek cyframi, np. 28");
    return;
}
if (age < 18 || age > 120) errors.put("wiek", "Wiek od 18 do 120");` },
    { naglowek: 'getParameterValues(name) — wiele wartości (checkboxy!)', nowyNaglowek: 'Praktyka: kilka zaznaczeń', tekst: 'Gdy nic nie zaznaczono, dostaniesz `null`, a nie pustą tablicę:', kod: `// rozmiar=41&rozmiar=43
String[] values = request.getParameterValues("rozmiar");
List<String> sizes = values == null ? List.of() : List.of(values);

if (sizes.isEmpty()) errors.put("rozmiar", "Zaznacz co najmniej jeden");
if (!Set.of("41", "42", "43").containsAll(sizes)) errors.put("rozmiar", "Nie mamy takiego rozmiaru");` },
    { naglowek: 'Jak poprawnie obsłużyć dane formularza', nowyNaglowek: 'Droga formularza', tekst: 'Zapis jest na końcu, dopiero gdy wszystko się zgadza:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Co robi doPost()?',
      alt: 'Odczyt i obcięcie spacji, sprawdzenie wszystkich pól, błędy: formularz z wpisanymi danymi i kodem 400, bez błędów: zapis i przekierowanie 303.',
      steps: [{ code: 'odczyt', lines: ['UTF-8,', 'strip()'], tone: 'net' }, { code: 'sprawdzenie', lines: ['wszystkie pola', 'naraz'], tone: 'vio' }, { code: 'błędy?', lines: ['400, formularz', 'z danymi i stop'], tone: 'no' }, { code: 'bez błędów', lines: ['zapis', 'i 303'], tone: 'ok' }], note: 'Klient nie powinien wpisywać wszystkiego od nowa.' }] } },
    { naglowek: 'Content-Type application/x-www-form-urlencoded', nowyNaglowek: 'Jak to jedzie kablem?', tekst: '- `imie=Ala+Kot&uwagi=50%25`: spacja to `+`, a znak `%` to `%25`.\n- Typ treści: `application/x-www-form-urlencoded`. Dla innego typu `getParameter()` da `null`.\n- Formularz z plikiem używa `multipart/form-data` i wymaga osobnego ustawienia.\n- Polskie litery: `setCharacterEncoding("UTF-8")` przed pierwszym odczytem.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Rejestracja, zamówienie, ankieta, filtr w sklepie.\n- Panel administratora z wieloma polami wyboru.\n- Spring: `@RequestParam List<String> rozmiar` albo `@ModelAttribute` z adnotacjami `@NotBlank` i `@Size`. Pod spodem są te same parametry.' },
    { naglowek: 'Pułapka: getParameter() na polu wielokrotnego wyboru', nowyNaglowek: 'Pułapki', tekst: '- `getParameter()` przy kilku zaznaczeniach zwraca pierwsze.\n- Ta sama nazwa w adresie i w treści: pierwsza jest wartość z adresu.\n- `required` i `maxlength` w HTML to pomoc dla ludzi. curl je pominie.\n- Zepsute kodowanie, np. `x=%zz`: Tomcat po cichu gubi to pole.\n- Pole ukryte nie jest tajne. Ceny z niego nie bierz.\n- Lista błędów w polu serwletu pokaże błędy innych osób.' },
    { naglowek: 'getParameter() gubi dodatkowe zaznaczone checkboxy', nowyNaglowek: 'Źle: ufność i pośpiech', tekst: 'Każda linia ma inny problem:', kod: `String size = request.getParameter("rozmiar");              // z trzech zostanie jeden
int age = Integer.parseInt(request.getParameter("wiek"));   // "abc" albo brak: 500
int price = Integer.parseInt(request.getParameter("cena")); // cenę ustalił klient
if (request.getParameter("zgoda").equals("on")) { }         // odznaczona: NullPointerException
response.getWriter().print("Cześć " + request.getParameter("imie")); // <script> też się wyświetli` },
    { naglowek: 'Naprawa: getParameterValues() dla pola wielokrotnego', nowyNaglowek: 'Dobrze: wszystkie błędy naraz', tekst: 'Klient poprawia formularz raz, a nie pole po polu:', kod: `Map<String, String> errors = new LinkedHashMap<>();         // lokalna, tylko dla tej osoby
String name = text(request, "imie");
if (name.isEmpty() || name.length() > 50) errors.put("imie", "Imię: od 1 do 50 znaków");
String[] sizes = request.getParameterValues("rozmiar");
if (sizes == null) errors.put("rozmiar", "Zaznacz co najmniej jeden");
boolean consent = "on".equals(request.getParameter("zgoda")); // null jest bezpieczny
if (!consent) errors.put("zgoda", "Potrzebujemy zgody");

if (!errors.isEmpty()) {
    response.setStatus(400);
    showForm(response, name, errors);                       // z wpisanym imieniem
    return;
}
save(name, sizes, priceFromDatabase(productId));            // cena z naszej bazy
response.setStatus(303);
response.setHeader("Location", request.getContextPath() + "/dziekujemy");` },
    { naglowek: 'Katalog metod: dostęp do parametrów w HttpServletRequest', nowyNaglowek: 'Ściąga', tekst: 'Odczyt i to, co dają pola HTML:', kod: `getParameter("miasto")         // pierwsza wartość albo null
getParameterValues("rozmiar")  // String[] albo null
getParameterNames()            // nazwy
getParameterMap()              // Map<String, String[]>, tylko do odczytu
setCharacterEncoding("UTF-8")  // przed pierwszym odczytem

<input name="imie">                              imie=Ala
<input type="checkbox" name="zgoda">             zgoda=on albo nic
<input type="checkbox" name="rozmiar" value="41"> rozmiar=41 (może być kilka)
<input type="radio" name="dostawa" value="kurier"> dostawa=kurier albo nic
<select name="kraj"><option value="pl">Polska    kraj=pl
<input type="date" name="data">                  data=2026-05-01
<textarea name="uwagi">                          nowa linia to %0D%0A` },
    { naglowek: 'Kiedy który sposób odczytu', nowyNaglowek: 'Co wybrać?', tekst: '- Jedno pole: `getParameter()`.\n- Pola wyboru, lista `multiple`: `getParameterValues()`.\n- Nazwy nieznane z góry, np. `ilosc_7`: `getParameterMap()`.\n- Kwoty: `BigDecimal`, a nie `double`.\n- Wybór z listy: sprawdź, czy wartość jest na Twojej liście.' },
    { naglowek: 'Podsumowanie', tekst: 'Wszystko przychodzi jako tekst albo nie przychodzi wcale. Obetnij spacje, sprawdź każde pole i zbierz błędy razem. Przy kilku wartościach użyj `getParameterValues()`. Pokaż formularz z danymi, które ktoś już wpisał, a po zapisie przekieruj.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Odbierz formularz kontaktowy: email i wiadomość. Odeślij podziękowanie w HTML. Wiadomość „<b>Hej</b> & cześć” ma się wyświetlić dosłownie.', hint: 'Najpierw kodowanie, potem getParameter(). Przed wstawieniem do HTML zamień &, <, > i cudzysłów.', solution: imp(...S_IMP, 'net.URLEncoder', SC) + SERWER + FORMC + HTML + post('ContactServlet', `request.setCharacterEncoding("UTF-8");
response.setContentType("text/html;charset=UTF-8");
String email = request.getParameter("email"), message = request.getParameter("wiadomosc");
if (email == null || message == null) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
response.getWriter().print("<p>Odpiszemy na " + html(email) + "</p><blockquote>" + html(message) + "</blockquote>");`) + main(`String message = URLEncoder.encode("<b>Hej</b> & cześć", StandardCharsets.UTF_8);
try (Server server = new Server().add("/kontakt", new ContactServlet()).start()) {
    System.out.println(form(server, "/kontakt", "email=ala%40poczta.example&wiadomosc=" + message));
    System.out.println(form(server, "/kontakt", "email=ala%40poczta.example").strip()); // 400
}
// 200 <p>Odpiszemy na ala@poczta.example</p><blockquote>&lt;b&gt;Hej&lt;/b&gt; &amp; cześć</blockquote>`) },
    2: { prompt: 'Napisz klasę Form z metodami text(nazwa, max) i number(nazwa, od, do). Ma zbierać błędy, a serwlet ma pokazać je wszystkie naraz.', hint: 'Mapa errors jako LinkedHashMap, by zachować kolejność pól. Przy błędzie zwróć pusty tekst lub 0.', solution: imp(...S_IMP, MAP, LHM) + SERWER + FORMC + `static class Form {
    final Map<String, String> errors = new LinkedHashMap<>();
    private final HttpServletRequest request;

    Form(HttpServletRequest request) {
        this.request = request;
    }

    String text(String name, int max) {
        String value = request.getParameter(name);
        value = value == null ? "" : value.strip();
        if (value.isEmpty()) errors.put(name, "wypełnij pole");
        else if (value.length() > max) errors.put(name, "najwyżej " + max + " znaków");
        return value;
    }

    int number(String name, int from, int to) {
        String value = text(name, 10);
        if (errors.containsKey(name)) return 0;
        try {
            int number = Integer.parseInt(value);
            if (number >= from && number <= to) return number;
        } catch (NumberFormatException e) {
            // ten sam komunikat co przy złym zakresie
        }
        errors.put(name, "liczba od " + from + " do " + to);
        return 0;
    }
}

` + post('RegisterServlet', UTF + `Form form = new Form(request); // nowy dla każdego żądania
String name = form.text("imie", 20);
int age = form.number("wiek", 18, 120);
if (!form.errors.isEmpty()) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print(form.errors);
    return;
}
response.getWriter().print("Witaj " + name + ", lat " + age);`) + main(`try (Server server = new Server().add("/konto", new RegisterServlet()).start()) {
    System.out.println(form(server, "/konto", "imie=+Ala+&wiek=28")); // 200 Witaj Ala, lat 28
    System.out.println(form(server, "/konto", "imie=&wiek=abc")); // 400 {imie=wypełnij pole, wiek=liczba od 18 do 120}
    System.out.println(form(server, "/konto", "wiek=12")); // 400, oba pola
}`) },
    3: { prompt: 'Odbierz zaznaczone rozmiary butów. Obsłuż zero, jedno i kilka zaznaczeń bez NullPointerException.', hint: 'getParameterValues() zwraca null, gdy pola nie było. Metoda values() niech zwraca listę, może pustą.', solution: imp(...S_IMP, LI) + SERWER + FORMC + `static List<String> values(HttpServletRequest request, String name) {
    String[] values = request.getParameterValues(name);
    return values == null ? List.of() : List.of(values);
}

` + post('SizesServlet', UTF + `List<String> sizes = values(request, "rozmiar");
response.getWriter().print(sizes.isEmpty() ? "nic nie zaznaczono" : sizes.size() + ": " + String.join(", ", sizes));`) + main(`try (Server server = new Server().add("/filtr", new SizesServlet()).start()) {
    for (String fields : new String[]{"rozmiar=41&rozmiar=42&rozmiar=43", "rozmiar=41", "inne=1"}) {
        System.out.println(form(server, "/filtr", fields));
    }
}
// 200 3: 41, 42, 43; 200 1: 41; 200 nic nie zaznaczono`) },
    4: { prompt: 'Pokaż błąd sklepu: klientka zaznaczyła 41, 42 i 43, a zapisano jeden rozmiar. Napisz test, który łapie złą wersję i przepuszcza dobrą.', hint: 'Dwa serwlety: getParameter() i getParameterValues(). Test sprawdza trzy zaznaczenia, a nie jedno.', solution: imp(...S_IMP, ARR) + SERWER + FORMC + post('BadServlet', 'response.getWriter().print("[" + request.getParameter("rozmiar") + "]"); // tylko pierwszy') + post('GoodServlet', 'response.getWriter().print(Arrays.toString(request.getParameterValues("rozmiar")));') + main(`try (Server server = new Server().add("/zle", new BadServlet()).add("/dobrze", new GoodServlet()).start()) {
    for (String path : new String[]{"/zle", "/dobrze"}) {
        boolean one = form(server, path, "rozmiar=41").equals("200 [41]");
        boolean three = form(server, path, "rozmiar=41&rozmiar=42&rozmiar=43").equals("200 [41, 42, 43]");
        System.out.println(path + ": jedno zaznaczenie " + (one ? "OK" : "BŁĄD") + ", trzy " + (three ? "OK" : "BŁĄD"));
    }
}
// /zle: jedno OK, trzy BŁĄD. Test z jednym zaznaczeniem niczego by nie wykrył.`) },
    5: { prompt: 'Rozróżnij cztery przypadki pola „miasto”: brak, puste, same spacje i wypełnione. Napisz też required(), które traktuje trzy pierwsze jednakowo.', hint: 'null, "", isBlank(). W treści formularza spacja to +.', solution: imp(...S_IMP) + SERWER + FORMC + `static String describe(String value) {
    if (value == null) return "brak pola";
    if (value.isEmpty()) return "puste";
    return value.isBlank() ? "same spacje" : "wartość " + value;
}

static boolean required(String value) {
    return value != null && !value.isBlank();
}

` + post('CityServlet', UTF + `String city = request.getParameter("miasto");
response.getWriter().print(describe(city) + ", wypełnione: " + required(city));`) + main(`try (Server server = new Server().add("/adres", new CityServlet()).start()) {
    for (String fields : new String[]{"ulica=Lipowa", "miasto=", "miasto=+++", "miasto=Gdynia"}) {
        System.out.println(form(server, "/adres", fields));
    }
}
// brak pola, puste, same spacje: false; wartość Gdynia: true
// Brak pola może znaczyć literówkę w atrybucie name, więc w testach sprawdzaj go osobno.`) },
    6: { prompt: 'Odczytaj ilość sztuk od 1 do 99. Sprawdź „ 5 ”, „0”, „abc”, „5.5”, „99999999999” i brak pola. Zwróć zrozumiały komunikat zamiast 500.', hint: 'Integer.parseInt() rzuca NumberFormatException także dla null i za dużych liczb.', solution: imp(...S_IMP) + SERWER + FORMC + `static Integer count(String text) { // null, gdy wartość jest zła
    try {
        int count = Integer.parseInt(text == null ? "" : text.strip());
        return count >= 1 && count <= 99 ? count : null;
    } catch (NumberFormatException e) {
        return null;
    }
}

` + post('CartServlet', UTF + `Integer count = count(request.getParameter("ile"));
if (count == null) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("Podaj liczbę sztuk od 1 do 99");
    return;
}
response.getWriter().print("W koszyku: " + count);`) + main(`try (Server server = new Server().add("/koszyk", new CartServlet()).start()) {
    for (String fields : new String[]{"ile=+5+", "ile=0", "ile=abc", "ile=5.5", "ile=99999999999", ""}) {
        System.out.println("[" + fields + "] " + form(server, "/koszyk", fields));
    }
}
// Tylko pierwsze daje 200 W koszyku: 5. Reszta: 400 z tym samym zdaniem.`) },
    7: { prompt: 'Sprzedawca wpisuje cenę po polsku: „1 299,90”, „200”, „12,5”. Zamień ją na grosze. Odrzuć „12,345”, „-5” i „1,2,3”.', hint: 'Usuń spacje, także twarde \\u00A0. Sprawdź wzór, zamień przecinek na kropkę i użyj BigDecimal.', solution: imp(BD, 'util.OptionalLong') + `static OptionalLong cents(String text) {
    String clean = text.replaceAll("[\\\\s\\\\u00A0\\\\u202F]", ""); // spacja zwykła, twarda i wąska
    if (!clean.matches("[0-9]{1,9}([,.][0-9]{1,2})?")) return OptionalLong.empty();
    return OptionalLong.of(new BigDecimal(clean.replace(',', '.')).movePointRight(2).longValueExact());
}

` + main(`for (String text : new String[]{"1 299,90", "1\\u00A0299,90", "200", "12,5", "12,345", "-5", "1,2,3", ""}) {
    OptionalLong cents = cents(text);
    System.out.println("[" + text + "] " + (cents.isPresent() ? cents.getAsLong() + " gr" : "błąd"));
}
// 129990, 129990, 20000, 1250, a potem cztery błędy
// (int) (1.15 * 100) w double daje 114, dlatego pieniądze liczymy w BigDecimal lub groszach.
System.out.println((int) (1.15 * 100));`, '') },
    8: { prompt: 'Odbierz datę dostawy z <input type="date">. Odrzuć 2026-02-30, tekst „jutro”, datę przeszłą i niedzielę. Dziś podaj z zewnątrz.', hint: 'LocalDate.parse() rzuca DateTimeParseException. Zegar przekaż jako LocalDate today.', solution: imp(...S_IMP, 'time.LocalDate', 'time.DayOfWeek', 'time.format.DateTimeParseException') + SERWER + FORMC + `static String check(String text, LocalDate today) {
    LocalDate date;
    try {
        date = LocalDate.parse(text == null ? "" : text); // przeglądarka zawsze wysyła rrrr-mm-dd
    } catch (DateTimeParseException e) {
        return "Podaj istniejącą datę";
    }
    if (!date.isAfter(today)) return "Najwcześniej jutro";
    if (date.isAfter(today.plusDays(30))) return "Najpóźniej za 30 dni";
    return date.getDayOfWeek() == DayOfWeek.SUNDAY ? "W niedzielę nie dowozimy" : null;
}

` + post('DeliveryServlet', UTF + `String problem = check(request.getParameter("data"), LocalDate.of(2026, 2, 10)); // na co dzień: LocalDate.now()
if (problem != null) response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
response.getWriter().print(problem == null ? "Dowieziemy " + request.getParameter("data") : problem);`) + main(`try (Server server = new Server().add("/dostawa", new DeliveryServlet()).start()) {
    for (String date : new String[]{"2026-02-12", "2026-02-30", "jutro", "2026-02-09", "2026-02-15", "2027-01-01"}) {
        System.out.println(date + ": " + form(server, "/dostawa", "data=" + date));
    }
}
// 200, a dalej 400: nie ma takiej daty, nie ma, najwcześniej jutro, niedziela, najpóźniej za 30 dni`) },
    9: { prompt: 'Zgoda na newsletter: odznaczone pole nie jest wysyłane. Odróżnij „klient odznaczył” od „formularz nie miał tego pola” za pomocą pola ukrytego.', hint: 'Ukryte zgoda=nie przed polem zgoda=tak. Zaznaczone daje dwie wartości, więc liczy się ostatnia.', solution: imp(...S_IMP) + SERWER + FORMC + `// <input type="hidden" name="zgoda" value="nie">
// <input type="checkbox" name="zgoda" value="tak">
` + post('ConsentServlet', UTF + `String[] values = request.getParameterValues("zgoda");
if (values == null) response.getWriter().print("tego pola nie było, zostawiam stare ustawienie");
else response.getWriter().print("zgoda: " + values[values.length - 1]);`) + main(`try (Server server = new Server().add("/profil", new ConsentServlet()).start()) {
    System.out.println("zaznaczona: " + form(server, "/profil", "zgoda=nie&zgoda=tak")); // tak
    System.out.println("odznaczona: " + form(server, "/profil", "zgoda=nie")); // nie
    System.out.println("inny formularz: " + form(server, "/profil", "miasto=Hel")); // zostawiam stare ustawienie
}
// Bez tej sztuczki zapis innego formularza po cichu wypisałby klienta z newslettera.`) },
    10: { prompt: 'Po błędzie pokaż formularz jeszcze raz z wpisanym imieniem i komunikatem przy polu. Hasła nie odsyłaj. Kod ma być 400.', hint: 'Metoda showForm(response, name, errors). Wartość w value="…" przepuść przez html().', solution: imp(...S_IMP, MAP, LHM, 'io.PrintWriter') + SERWER + FORMC + HTML + TEXT + post('RegisterServlet', `request.setCharacterEncoding("UTF-8");
String name = text(request, "imie"), password = String.valueOf(request.getParameter("haslo"));
Map<String, String> errors = new LinkedHashMap<>();
if (name.isEmpty()) errors.put("imie", "Podaj imię");
if (password.length() < 12) errors.put("haslo", "Hasło: co najmniej 12 znaków");
if (!errors.isEmpty()) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    showForm(response, name, errors);
    return;
}
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/witaj");`) + `static void showForm(HttpServletResponse response, String name, Map<String, String> errors) throws IOException {
    response.setContentType("text/html;charset=UTF-8");
    PrintWriter out = response.getWriter();
    out.println("<form method=\\"post\\">");
    out.println("<input name=\\"imie\\" value=\\"" + html(name) + "\\"> " + html(errors.getOrDefault("imie", "")));
    out.println("<input name=\\"haslo\\" type=\\"password\\"> " + html(errors.getOrDefault("haslo", ""))); // bez value
    out.print("</form>");
}

` + main(`try (Server server = new Server().add("/konto", new RegisterServlet()).start()) {
    System.out.println(form(server, "/konto", "imie=Jan+%22Kot%22&haslo=krotkie"));
    System.out.println(form(server, "/konto", "imie=Jan&haslo=dlugiezielonehaslo").strip()); // 303
}
// 400, w polu value="Jan &quot;Kot&quot;", komunikat przy haśle, a samego hasła w odpowiedzi nie ma`) },
    11: { prompt: 'Wyślij POST /cena?id=7 z treścią id=9. Sprawdź kolejność wartości. Pokaż, jak to oszuka kontrolę uprawnień, i odrzuć podwójne id.', hint: 'Tomcat daje najpierw wartość z adresu. getParameterValues("id").length != 1 to 400.', solution: imp(...S_IMP, ARR) + SERWER + FORMC + post('PriceServlet', UTF + `String[] ids = request.getParameterValues("id");
if (ids == null || ids.length != 1) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("podaj jedno id, a jest " + Arrays.toString(ids));
    return;
}
response.getWriter().print("zmieniam " + ids[0]);`) + post('ShowServlet', 'response.getWriter().print(request.getParameter("id") + " z " + Arrays.toString(request.getParameterValues("id")));') + main(`try (Server server = new Server().add("/pokaz", new ShowServlet()).add("/cena", new PriceServlet()).start()) {
    System.out.println(form(server, "/pokaz?id=7", "id=9")); // 200 7 z [7, 9]
    System.out.println(form(server, "/cena?id=7", "id=9")); // 400 podaj jedno id, a jest [7, 9]
    System.out.println(form(server, "/cena?id=7", "nowa=250")); // 200 zmieniam 7
}
// Gdy filtr sprawdzi pierwsze id, a serwlet zmieni ostatnie, ktoś zmieni cudzy produkt.`) },
    12: { prompt: 'Zbierz ankietę z trzech żądań: zainteresowania (wiele) i ocena 1–5 (jedna). Policz głosy i średnią. Kliknięcie dwa razy tego samego pola licz raz.', hint: 'Zbiór wartości z jednego żądania, a potem merge() do wspólnej mapy w synchronized.', solution: imp(...S_IMP, MAP, TM, ARR, 'util.TreeSet', 'util.Set', 'util.Locale') + SERWER + FORMC + KL('SurveyServlet', `private static final Set<String> KNOWN = Set.of("gory", "morze", "rower");
private final Map<String, Integer> votes = new TreeMap<>();
private int people, sum;

` + metoda('doPost', `String[] values = request.getParameterValues("hobby");
String rating = String.valueOf(request.getParameter("ocena"));
Set<String> hobbies = values == null ? Set.of() : new TreeSet<>(Arrays.asList(values));
if (!rating.matches("[1-5]") || !KNOWN.containsAll(hobbies)) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
synchronized (this) {
    for (String hobby : hobbies) votes.merge(hobby, 1, Integer::sum);
    people++;
    sum += Integer.parseInt(rating);
}`) + `

synchronized String report() {
    return votes + " osób " + people + String.format(Locale.ROOT, ", średnia %.2f", (double) sum / people);
}`) + main(`SurveyServlet survey = new SurveyServlet();
try (Server server = new Server().add("/ankieta", survey).start()) {
    form(server, "/ankieta", "hobby=gory&hobby=rower&ocena=5");
    form(server, "/ankieta", "hobby=gory&hobby=gory&ocena=4"); // podwójne liczymy raz
    form(server, "/ankieta", "ocena=5");
    System.out.println(form(server, "/ankieta", "hobby=szachy&ocena=5").substring(0, 3)); // 400
}
System.out.println(survey.report()); // {gory=2, rower=1} osób 3, średnia 4.67`) },
    13: { prompt: 'Dostawa z listy: kurier albo paczkomat. Ktoś wysyła dostawa=gratis. Sprawdź wartość przez enum i podaj cenę po stronie serwera.', hint: 'Enum z kodem i ceną. Szukaj po kodzie, nie używaj valueOf() na tekście klienta bez obsługi wyjątku.', solution: imp(...S_IMP, 'util.Optional') + SERWER + FORMC + `enum Delivery {
    COURIER("kurier", 1990), LOCKER("paczkomat", 1290);

    final String code;
    final int cents;

    Delivery(String code, int cents) {
        this.code = code;
        this.cents = cents;
    }

    static Optional<Delivery> find(String code) {
        return Stream.of(values()).filter(delivery -> delivery.code.equals(code)).findFirst();
    }
}

` + post('DeliveryServlet', UTF + `Optional<Delivery> delivery = Delivery.find(request.getParameter("dostawa"));
if (delivery.isEmpty()) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("Wybierz dostawę z listy");
    return;
}
response.getWriter().print("Dostawa: " + delivery.get().cents + " gr"); // kwota z enuma, nie z formularza`) + main(`try (Server server = new Server().add("/dostawa", new DeliveryServlet()).start()) {
    for (String fields : new String[]{"dostawa=paczkomat", "dostawa=gratis", "dostawa=kurier&cena=0", ""}) {
        System.out.println(form(server, "/dostawa", fields));
    }
}
// 200 1290 gr, 400, 200 1990 gr (pole cena pominięte), 400`) },
    14: { prompt: 'Lista błędów jest polem serwletu. Pokaż, że Olek widzi błędy Ali. Napraw zmienną lokalną i sprawdź ponownie.', hint: 'Jeden obiekt serwletu obsługuje wszystkich klientów.', solution: imp(...S_IMP, LI, AL) + SERWER + FORMC + post('SharedServlet', UTF + `if (String.valueOf(request.getParameter("imie")).isBlank()) errors.add("brak imienia");
response.getWriter().print(errors.isEmpty() ? "zapisano" : errors.toString());`, 'private final List<String> errors = new ArrayList<>(); // wspólna dla wszystkich') + post('LocalServlet', UTF + `List<String> errors = new ArrayList<>(); // osobna dla każdego żądania
if (String.valueOf(request.getParameter("imie")).isBlank()) errors.add("brak imienia");
response.getWriter().print(errors.isEmpty() ? "zapisano" : errors.toString());`) + main(`try (Server server = new Server().add("/wspolna", new SharedServlet()).add("/lokalna", new LocalServlet()).start()) {
    for (String path : new String[]{"/wspolna", "/lokalna"}) {
        System.out.println(path + " Ala: " + form(server, path, "imie="));
        System.out.println(path + " Olek: " + form(server, path, "imie=Olek"));
    }
}
// /wspolna: Olek też widzi [brak imienia]; /lokalna: Olek zapisany`) },
    15: { prompt: 'Uwagi z <textarea> mają mieć najwyżej 40 znaków i 3 linie. Ujednolić znaki nowej linii i pokazać w HTML z podziałem na linie.', hint: 'Przeglądarka wysyła \\r\\n. Zamień je na \\n, a po zabezpieczeniu HTML zamień \\n na <br>.', solution: imp(...S_IMP, 'net.URLEncoder', SC) + SERWER + FORMC + HTML + post('NotesServlet', `request.setCharacterEncoding("UTF-8");
response.setContentType("text/html;charset=UTF-8");
String notes = String.valueOf(request.getParameter("uwagi")).replace("\\r\\n", "\\n").strip();
if (notes.length() > 40 || notes.lines().count() > 3) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("Najwyżej 40 znaków i 3 linie");
    return;
}
response.getWriter().print("znaków " + notes.length() + ": " + html(notes).replace("\\n", "<br>")); // <br> po zabezpieczeniu`) + main(`try (Server server = new Server().add("/uwagi", new NotesServlet()).start()) {
    for (String notes : new String[]{"dzwonić po 16\\r\\n<pies> w domu\\r\\n", "a\\r\\nb\\r\\nc\\r\\nd", "a".repeat(41)}) {
        System.out.println(form(server, "/uwagi", "uwagi=" + URLEncoder.encode(notes, StandardCharsets.UTF_8)));
    }
}
// 200 znaków 27: dzwonić po 16<br>&lt;pies&gt; w domu, potem dwa razy 400`) },
    16: { prompt: 'Koszyk wysyła pola ilosc_7=2 i ilosc_9=0. Odczytaj je z getParameterMap(), zero oznacza usunięcie, a obce lub błędne pola odrzuć.', hint: 'Wzór ilosc_([0-9]{1,9}). Mapa parametrów jest tylko do odczytu, więc wynik zbierz w swojej.', solution: imp(...S_IMP, MAP, TM, 'util.regex.Matcher', 'util.regex.Pattern') + SERWER + FORMC + KL('CartServlet', `private static final Pattern FIELD = Pattern.compile("ilosc_([0-9]{1,9})");

` + metoda('doPost', UTF + `Map<Integer, Integer> cart = new TreeMap<>();
for (Map.Entry<String, String[]> field : request.getParameterMap().entrySet()) {
    Matcher name = FIELD.matcher(field.getKey());
    String value = field.getValue()[0];
    if (!name.matches() || !value.matches("[0-9]{1,2}")) {
        response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
        response.getWriter().print("nie rozumiem pola " + field.getKey());
        return;
    }
    if (!value.equals("0")) cart.put(Integer.valueOf(name.group(1)), Integer.valueOf(value));
}
response.getWriter().print(cart);`)) + main(`try (Server server = new Server().add("/koszyk", new CartServlet()).start()) {
    for (String fields : new String[]{"ilosc_7=2&ilosc_9=0&ilosc_3=1", "ilosc_7=-1", "ilosc_x=1"}) {
        System.out.println(form(server, "/koszyk", fields));
    }
}
// 200 {3=1, 7=2}; 400 nie rozumiem pola ilosc_7; 400 nie rozumiem pola ilosc_x`) },
    17: { prompt: 'Zamówienie przychodzi jako dwie równoległe listy: produkt i ilosc. Połącz je w wiersze. Nierówne długości to 400, a ten sam produkt zsumuj.', hint: 'Dwie tablice z getParameterValues(). Sprawdź null i length przed pętlą.', solution: imp(...S_IMP, MAP, LHM) + SERWER + FORMC + post('OrderServlet', UTF + `String[] products = request.getParameterValues("produkt"), counts = request.getParameterValues("ilosc");
if (products == null || counts == null || products.length != counts.length) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("każdy produkt musi mieć ilość");
    return;
}
Map<String, Integer> order = new LinkedHashMap<>();
for (int i = 0; i < products.length; i++) {
    if (!counts[i].matches("[1-9][0-9]?")) {
        response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
        response.getWriter().print("zła ilość w wierszu " + (i + 1));
        return;
    }
    order.merge(products[i], Integer.parseInt(counts[i]), Integer::sum);
}
response.getWriter().print(order);`) + main(`try (Server server = new Server().add("/zamow", new OrderServlet()).start()) {
    for (String fields : new String[]{"produkt=chleb&ilosc=2&produkt=mleko&ilosc=3&produkt=chleb&ilosc=1",
            "produkt=chleb&ilosc=2&produkt=mleko", "produkt=chleb&ilosc=dwa"}) {
        System.out.println(form(server, "/zamow", fields));
    }
}
// 200 {chleb=3, mleko=3}; 400 każdy produkt musi mieć ilość; 400 zła ilość w wierszu 1
// Pole wyboru w takim wierszu by się rozjechało, bo odznaczone nie jest wysyłane. Wtedy użyj nazw z numerem.`) },
    18: { prompt: 'Wyślij imię „Żaneta” do serwletu bez ustawionego kodowania, z ustawieniem za późno i na czas. Potem ustaw UTF-8 dla całej aplikacji.', hint: 'Pierwszy getParameter() czyta całą treść. Dla aplikacji: context.setRequestCharacterEncoding("UTF-8").', solution: imp(...S_IMP) + SERWER + FORMC + post('NameServlet', `String when = request.getServletPath();
if (when.equals("/na-czas")) request.setCharacterEncoding("UTF-8");
String name = request.getParameter("imie");
if (when.equals("/za-pozno")) {
    request.setCharacterEncoding("UTF-8"); // pola są już odczytane
    name = request.getParameter("imie");
}
response.setContentType("text/plain;charset=UTF-8");
response.getWriter().print(name.equals("Żaneta") ? "dobrze" : "popsute, znaków " + name.length());`) + main(`for (boolean global : new boolean[]{false, true}) {
    try (Server server = new Server().add("/bez", new NameServlet()).add("/za-pozno", new NameServlet()).add("/na-czas", new NameServlet())) {
        if (global) server.context.setRequestCharacterEncoding("UTF-8"); // w web.xml: request-character-encoding
        server.start();
        for (String path : new String[]{"/bez", "/za-pozno", "/na-czas"}) {
            System.out.println((global ? "cała aplikacja " : "domyślnie ") + path + ": " + form(server, path, "imie=%C5%BBaneta"));
        }
    }
}
// domyślnie: popsute, popsute, dobrze; dla całej aplikacji: trzy razy dobrze`) },
    19: { prompt: 'Zrób zamówienie w dwóch krokach: adres, potem dostawa. Dane pierwszego kroku trzymaj w sesji. Wejście od razu w krok 2 cofa do kroku 1.', hint: 'Pole krok i session.setAttribute("adres", …). HttpClient z CookieManager.', solution: imp(...S_IMP, 'net.CookieManager', 'jakarta.servlet.http.HttpSession') + SERWER + post('StepsServlet', UTF + `HttpSession session = request.getSession();
switch (String.valueOf(request.getParameter("krok"))) {
    case "1" -> {
        String address = request.getParameter("adres");
        if (address == null || address.isBlank()) {
            response.getWriter().print("krok 1: podaj adres");
            return;
        }
        session.setAttribute("adres", address.strip());
        response.getWriter().print("krok 2: wybierz dostawę");
    }
    case "2" -> {
        Object address = session.getAttribute("adres"); // z serwera, a nie z pola ukrytego
        if (address == null) {
            response.getWriter().print("krok 1: podaj adres");
            return;
        }
        session.removeAttribute("adres");
        response.getWriter().print("zamówiono: " + address + ", " + request.getParameter("dostawa"));
    }
    default -> response.sendError(HttpServletResponse.SC_BAD_REQUEST);
}`) + main(`try (Server server = new Server().add("/zamow", new StepsServlet()).start()) {
    HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/zamow");
    for (String fields : new String[]{"krok=2&dostawa=kurier", "krok=1&adres=", "krok=1&adres=Hel", "krok=2&dostawa=kurier"}) {
        HttpRequest request = HttpRequest.newBuilder(address).header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(fields)).build();
        System.out.println(browser.send(request, HttpResponse.BodyHandlers.ofString()).body());
    }
}
// krok 1, krok 1, krok 2: wybierz dostawę, zamówiono: Hel, kurier`) },
    20: { prompt: 'Zapisz w dzienniku wszystkie pola formularza, ale hasło, numer karty i token zastąp gwiazdkami. Sprawdź, że mapy parametrów nie da się zmienić.', hint: 'Porównuj nazwy małymi literami z listą części: haslo, karta, token.', solution: imp(...S_IMP, MAP, TM, ARR, LI, 'util.Locale') + SERWER + FORMC + `static final List<String> SECRET = List.of("haslo", "password", "karta", "token");

static String forLog(Map<String, String[]> parameters) {
    Map<String, String> result = new TreeMap<>();
    parameters.forEach((name, values) -> {
        String lower = name.toLowerCase(Locale.ROOT);
        result.put(name, SECRET.stream().anyMatch(lower::contains) ? "***" : Arrays.toString(values)); // zawsze trzy, by nie zdradzić długości
    });
    return result.toString().replace("\\n", "\\\\n").replace("\\r", "\\\\r"); // klient nie dopisze fałszywej linii
}

` + post('LogServlet', `System.out.println("dziennik: " + forLog(request.getParameterMap()));
try {
    request.getParameterMap().put("rola", new String[]{"admin"});
} catch (IllegalStateException e) {
    response.getWriter().print("tylko do odczytu");
}`) + main(`try (Server server = new Server().add("/konto", new LogServlet()).start()) {
    System.out.println(form(server, "/konto", "imie=Ala&noweHaslo=kot&kolor=a&kolor=b&uwagi=x%0AINFO+zalogowano+admina"));
}
// dziennik: {imie=[Ala], kolor=[a, b], noweHaslo=***, uwagi=[x\\nINFO zalogowano admina]}
// 200 tylko do odczytu`) },
    21: { prompt: 'Zmiana hasła: nowe i powtórzone muszą być równe, mieć co najmniej 12 znaków i różnić się od starego. Komunikat nie może zawierać hasła.', hint: 'Hasła nie obcinaj przez strip(), bo spacja może być jego częścią.', solution: imp(...S_IMP, LI, AL, 'util.Set') + SERWER + FORMC + `static List<String> problems(String old, String fresh, String repeated) {
    List<String> problems = new ArrayList<>();
    if (fresh.length() < 12) problems.add("co najmniej 12 znaków");
    if (fresh.length() > 200) problems.add("najwyżej 200 znaków"); // ochrona przed kosztownym liczeniem skrótu
    if (!fresh.equals(repeated)) problems.add("powtórzone hasło jest inne");
    if (fresh.equals(old)) problems.add("wybierz inne niż dotychczasowe");
    if (Set.of("haslohaslo123", "123456789012").contains(fresh)) problems.add("to hasło jest zbyt popularne");
    return problems;
}

static String raw(HttpServletRequest request, String name) {
    String value = request.getParameter(name);
    return value == null ? "" : value;
}

` + post('PasswordServlet', UTF + `List<String> problems = problems(raw(request, "stare"), raw(request, "nowe"), raw(request, "powtorz"));
if (!problems.isEmpty()) response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
response.getWriter().print(problems.isEmpty() ? "zmieniono" : String.join(", ", problems));`) + main(`try (Server server = new Server().add("/haslo", new PasswordServlet()).start()) {
    for (String fields : new String[]{"stare=a&nowe=krotkie&powtorz=krotkie", "stare=a&nowe=zielony+kot+w+butach&powtorz=zielony+kot+w+buta",
            "stare=a&nowe=123456789012&powtorz=123456789012", "stare=a&nowe=zielony+kot+w+butach&powtorz=zielony+kot+w+butach"}) {
        System.out.println(form(server, "/haslo", fields));
    }
}
// 400 za krótkie, 400 inne, 400 popularne, 200 zmieniono`) },
    22: { prompt: 'Zatrzymaj prostego robota: ukryte pole „strona” ma zostać puste, a formularz nie może wrócić szybciej niż po 2 sekundach. Robotowi odpowiedz jak człowiekowi.', hint: 'Czas wyświetlenia zapisz po stronie serwera pod numerem formularza. Zegar podaj z zewnątrz.', solution: imp(...S_IMP, MAP, 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.AtomicLong', LI, 'util.concurrent.CopyOnWriteArrayList') + SERWER + FORMC + KL('ContactServlet', `final List<String> saved = new CopyOnWriteArrayList<>();
private final Map<String, Long> shown = new ConcurrentHashMap<>(); // numer formularza i sekunda wyświetlenia
private final AtomicLong clock;
private final AtomicLong ids = new AtomicLong();

ContactServlet(AtomicLong clock) {
    this.clock = clock;
}

` + metoda('doGet', `String id = "f" + ids.incrementAndGet();
shown.put(id, clock.get());
response.getWriter().print(id); // w prawdziwym formularzu: pole ukryte`) + '\n\n' + metoda('doPost', UTF + `Long time = shown.remove(String.valueOf(request.getParameter("formularz")));
String trap = request.getParameter("strona"); // człowiek tego pola nie widzi
boolean robot = time == null || clock.get() - time < 2 || trap != null && !trap.isEmpty();
if (!robot) saved.add(request.getParameter("tekst"));
response.getWriter().print("Dziękujemy"); // robot nie wie, że wpadł`)) + main(`AtomicLong clock = new AtomicLong(100);
ContactServlet servlet = new ContactServlet(clock);
try (Server server = new Server().add("/kontakt", servlet).start()) {
    String fast = server.get("/kontakt"), trapped = server.get("/kontakt"), human = server.get("/kontakt");
    System.out.println(form(server, "/kontakt", "formularz=" + fast + "&strona=&tekst=szybki"));
    clock.set(130);
    System.out.println(form(server, "/kontakt", "formularz=" + trapped + "&strona=http://reklama.example&tekst=reklama"));
    System.out.println(form(server, "/kontakt", "formularz=" + human + "&strona=&tekst=Pytanie+o+kalosze"));
}
System.out.println(servlet.saved); // [Pytanie o kalosze]
// Pułapkę opisz też dla czytników ekranu i wyłącz w niej autouzupełnianie, by nie złapać człowieka.`) },
    23: { prompt: 'Wyślij 10 500 pól. Sprawdź, ile zobaczy serwlet. Ustaw limit 20 i odrzuć większe formularze zamiast czytać je po kawałku.', hint: 'Domyślny limit Tomcata to 10 000 i nadmiar znika bez wyjątku. Zmieniasz go przez connector.setMaxParameterCount().', solution: imp(...S_IMP) + SERWER + FORMC + post('CountServlet', `int count = 0;
for (String[] values : request.getParameterMap().values()) count += values.length;
if (request.getServletPath().equals("/limit") && count > 20) {
    response.sendError(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
    return;
}
response.getWriter().print("pol " + count);`) + main(`String many = "a=1&".repeat(10_500);
try (Server server = new Server().add("/licz", new CountServlet()).add("/limit", new CountServlet()).start()) {
    System.out.println(form(server, "/licz", many)); // 200 pol 10000, a 500 zniknęło po cichu
    System.out.println(form(server, "/limit", many).substring(0, 3)); // 413
    System.out.println(form(server, "/limit", "a=1&b=2")); // 200 pol 2
}
try (Server server = new Server().add("/licz", new CountServlet())) {
    server.tomcat.getConnector().setMaxParameterCount(21); // jedno więcej niż dozwolone, by wykryć nadmiar
    server.start();
    System.out.println(form(server, "/licz", many)); // 200 pol 21
}`) },
    24: { prompt: 'Klient źle zakodował pole: rabat=10%&imie=Ala. Pokaż, że Tomcat gubi rabat bez błędu. Wykryj to i odpowiedz 400.', hint: 'Zaginione pole ma getParameter() == null, choć formularz zawsze je wysyła. Sprawdź obecność wymaganych nazw.', solution: imp(...S_IMP, LI) + SERWER + FORMC + post('DiscountServlet', UTF + `List<String> missing = Stream.of("rabat", "imie").filter(name -> request.getParameter(name) == null).toList();
if (!missing.isEmpty()) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("nie dotarły pola " + missing);
    return;
}
response.getWriter().print(request.getParameter("imie") + ", rabat " + request.getParameter("rabat"));`) + main(`try (Server server = new Server().add("/rabat", new DiscountServlet()).start()) {
    System.out.println(form(server, "/rabat", "rabat=10%&imie=Ala")); // 400 nie dotarły pola [rabat]
    System.out.println(form(server, "/rabat", "rabat=10%25&imie=Ala")); // 200 Ala, rabat 10%
}
// Winny jest zwykle klient, który skleja treść ręcznie bez URLEncoder.encode().`) },
    25: { prompt: 'Sprawdź NIP z formularza: usuń myślniki i spacje, 10 cyfr, suma kontrolna z wagami 6,5,7,2,3,4,5,6,7 modulo 11. Przetestuj 526-025-02-74.', hint: 'Reszta równa 10 oznacza zły numer. Ostatnia cyfra ma być równa reszcie.', solution: imp() + `static boolean validNip(String text) {
    String nip = text == null ? "" : text.replaceAll("[\\\\s-]", "");
    if (!nip.matches("[0-9]{10}")) return false;
    int[] weights = {6, 5, 7, 2, 3, 4, 5, 6, 7};
    int sum = 0;
    for (int i = 0; i < weights.length; i++) sum += weights[i] * (nip.charAt(i) - '0');
    return sum % 11 == nip.charAt(9) - '0'; // reszta 10 nigdy nie będzie równa cyfrze
}

` + main(`for (String nip : new String[]{"526-025-02-74", "5260250274", "526-025-02-47", "526025027", "abc", null}) {
    System.out.println(nip + ": " + validNip(nip));
}
// true, true, false (przestawione cyfry), false, false, false
// Suma kontrolna łapie literówki. Czy firma istnieje, powie dopiero rejestr.`, '') },
    26: { prompt: 'Zapisz tagi z pola wyboru i z pola tekstowego „Rower, rower , góry,,”. Usuń puste i powtórzone, zachowaj kolejność, najwyżej 5.', hint: 'split(","), strip(), małe litery z Locale. LinkedHashSet usuwa powtórki.', solution: imp(...S_IMP, 'util.LinkedHashSet', 'util.Locale', 'util.Set', 'net.URLEncoder', SC) + SERWER + FORMC + `static Set<String> tags(String[] checked, String typed) {
    Set<String> tags = new LinkedHashSet<>();
    Stream.concat(checked == null ? Stream.empty() : Stream.of(checked), Stream.of(typed == null ? new String[0] : typed.split(",")))
            .map(tag -> tag.strip().toLowerCase(Locale.forLanguageTag("pl")))
            .filter(tag -> !tag.isEmpty() && tag.length() <= 20)
            .limit(50) // nie pracujemy bez końca dla złośliwego klienta
            .forEach(tags::add);
    return tags;
}

` + post('TagsServlet', UTF + `Set<String> tags = tags(request.getParameterValues("tag"), request.getParameter("inne"));
if (tags.size() > 5) response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
response.getWriter().print(tags.size() > 5 ? "najwyżej 5 tagów" : tags.toString());`) + main(`try (Server server = new Server().add("/tagi", new TagsServlet()).start()) {
    String typed = URLEncoder.encode("Rower, rower , Góry,,", StandardCharsets.UTF_8);
    System.out.println(form(server, "/tagi", "tag=morze&tag=rower&inne=" + typed)); // 200 [morze, rower, góry]
    System.out.println(form(server, "/tagi", "inne=a,b,c,d,e,f")); // 400 najwyżej 5 tagów
    System.out.println(form(server, "/tagi", "")); // 200 []
}`) },
    27: { prompt: 'Administrator wkleja w <textarea> listę „nazwa;cena”. Zaimportuj dobre wiersze i podaj numery złych. Pusty wiersz pomiń.', hint: 'Numer wiersza licz od 1 razem z pustymi, bo tak widzi je człowiek.', solution: imp(...S_IMP, LI, AL, 'net.URLEncoder', SC) + SERWER + FORMC + `record Product(String name, int price) { }

` + post('ImportServlet', UTF + `String[] lines = String.valueOf(request.getParameter("lista")).split("\\\\R", -1); // \\R to każdy rodzaj nowej linii
List<Product> products = new ArrayList<>();
List<String> errors = new ArrayList<>();
for (int i = 0; i < lines.length; i++) {
    String line = lines[i].strip();
    if (line.isEmpty()) continue;
    if (line.matches("[^;]{1,40};[0-9]{1,6}")) products.add(new Product(line.split(";")[0], Integer.parseInt(line.split(";")[1])));
    else errors.add("wiersz " + (i + 1) + ": " + line);
}
response.getWriter().print("dobrych " + products.size() + ", do poprawy " + errors);`) + main(`String list = "żółte kalosze;200\\r\\n\\r\\ntrampki\\r\\nczapka;40\\r\\nszalik;tanio";
try (Server server = new Server().add("/import", new ImportServlet()).start()) {
    System.out.println(form(server, "/import", "lista=" + URLEncoder.encode(list, StandardCharsets.UTF_8)));
}
// 200 dobrych 2, do poprawy [wiersz 3: trampki, wiersz 5: szalik;tanio]`) },
    28: { prompt: 'Ujednolić telefon „+48 600-700-800” i „600 700 800” do +48600700800. E-mail sprawdź prosto: jedna małpa, coś przed i po, kropka w domenie.', hint: 'Zbyt ścisły wzór e-maila odrzuca prawdziwe adresy. Ostatecznie i tak trzeba wysłać link potwierdzający.', solution: imp('util.Optional') + `static Optional<String> phone(String text) {
    String digits = text.replaceAll("[\\\\s()-]", "");
    if (digits.startsWith("0048")) digits = "+48" + digits.substring(4);
    if (digits.matches("[1-9][0-9]{8}")) digits = "+48" + digits;
    return digits.matches("\\\\+48[1-9][0-9]{8}") ? Optional.of(digits) : Optional.empty();
}

static boolean looksLikeEmail(String text) {
    return text.length() <= 254 && text.matches("[^\\\\s@]+@[^\\\\s@.]+(\\\\.[^\\\\s@.]+)+");
}

` + main(`for (String text : new String[]{"+48 600-700-800", "600 700 800", "0048600700800", "12345", "600 700 80a"}) {
    System.out.println(text + " -> " + phone(text).orElse("popraw numer"));
}
for (String text : new String[]{"ala+sklep@poczta.example", "ala@poczta", "ala@@poczta.example", "ala@poczta..example", "a la@poczta.example"}) {
    System.out.println(text + ": " + looksLikeEmail(text));
}
// trzy razy +48600700800 i dwa błędy; true i cztery razy false. Plus w adresie jest poprawny.`, '') },
    29: { prompt: 'Zrób reguły wielokrotnego użytku: Rules.of("email", wzór, komunikat). Użyj tych samych reguł w dwóch serwletach: kontakt i newsletter.', hint: 'Rekord Rule(pole, Predicate<String>, komunikat) i metoda check(request, lista reguł).', solution: imp(...S_IMP, LI, MAP, LHM, 'util.function.Predicate') + SERWER + FORMC + TEXT + `record Rule(String field, Predicate<String> valid, String message) { }

static final Rule EMAIL = new Rule("email", value -> value.matches("[^\\\\s@]+@[^\\\\s@]+\\\\.[^\\\\s@]+"), "popraw e-mail");
static final Rule MESSAGE = new Rule("tekst", value -> !value.isEmpty() && value.length() <= 500, "od 1 do 500 znaków");

static class RulesServlet extends HttpServlet {
    private final transient List<Rule> rules;

    RulesServlet(Rule... rules) {
        this.rules = List.of(rules);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        request.setCharacterEncoding("UTF-8");
        response.setContentType("text/plain;charset=UTF-8");
        Map<String, String> errors = new LinkedHashMap<>();
        for (Rule rule : rules) {
            if (!rule.valid().test(text(request, rule.field()))) errors.putIfAbsent(rule.field(), rule.message());
        }
        if (!errors.isEmpty()) response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
        response.getWriter().print(errors.isEmpty() ? "ok" : errors.toString());
    }
}

` + main(`try (Server server = new Server().add("/kontakt", new RulesServlet(EMAIL, MESSAGE)).add("/newsletter", new RulesServlet(EMAIL)).start()) {
    System.out.println(form(server, "/kontakt", "email=ala")); // 400 {email=popraw e-mail, tekst=od 1 do 500 znaków}
    System.out.println(form(server, "/newsletter", "email=ala")); // 400 {email=popraw e-mail}
    System.out.println(form(server, "/newsletter", "email=ala%40poczta.example")); // 200 ok
}
// Bean Validation robi to adnotacjami: @Email, @NotBlank, @Size.`) },
    30: { prompt: 'Zbuduj pełny formularz zamówienia: imię, ilość, rozmiary (wiele), dostawa z listy i zgoda. GET pokazuje, POST sprawdza wszystko naraz, zachowuje wpisane dane i po sukcesie przekierowuje.', hint: 'Rekord Order z polami tekstowymi i metoda render(order, errors) wspólna dla GET i POST. Zaznaczone pola odtwarzaj przez checked.', solution: imp(...S_IMP, LI, MAP, LHM, 'util.Set', 'util.concurrent.CopyOnWriteArrayList') + SERWER + FORMC + HTML + TEXT + `record Order(String name, String count, List<String> sizes, String delivery, boolean consent) {
    static Order from(HttpServletRequest request) {
        String[] sizes = request.getParameterValues("rozmiar");
        return new Order(text(request, "imie"), text(request, "ile"), sizes == null ? List.of() : List.of(sizes),
                text(request, "dostawa"), "on".equals(request.getParameter("zgoda")));
    }

    Map<String, String> errors() {
        Map<String, String> errors = new LinkedHashMap<>();
        if (name.isEmpty() || name.length() > 50) errors.put("imie", "od 1 do 50 znaków");
        if (!count.matches("[1-9][0-9]?")) errors.put("ile", "od 1 do 99");
        if (sizes.isEmpty() || !Set.of("41", "42", "43").containsAll(sizes)) errors.put("rozmiar", "wybierz z listy");
        if (!Set.of("kurier", "paczkomat").contains(delivery)) errors.put("dostawa", "wybierz z listy");
        if (!consent) errors.put("zgoda", "potrzebna do realizacji");
        return errors;
    }
}

` + KL('OrderServlet', `final List<Order> saved = new CopyOnWriteArrayList<>();

` + metoda('doGet', 'render(response, new Order("", "1", List.of(), "kurier", false), Map.of());') + '\n\n' + metoda('doPost', `request.setCharacterEncoding("UTF-8");
Order order = Order.from(request);
Map<String, String> errors = order.errors();
if (!errors.isEmpty()) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    render(response, order, errors);
    return;
}
saved.add(order);
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/dziekujemy");`) + `

private static void render(HttpServletResponse response, Order order, Map<String, String> errors) throws IOException {
    response.setContentType("text/html;charset=UTF-8");
    StringBuilder page = new StringBuilder("<form method=\\"post\\">\\n");
    page.append("<input name=\\"imie\\" value=\\"").append(html(order.name())).append("\\">").append(note(errors, "imie"));
    page.append("<input name=\\"ile\\" value=\\"").append(html(order.count())).append("\\">").append(note(errors, "ile"));
    for (String size : List.of("41", "42", "43")) {
        page.append("<input type=\\"checkbox\\" name=\\"rozmiar\\" value=\\"").append(size).append("\\"")
                .append(order.sizes().contains(size) ? " checked>" : ">");
    }
    page.append(note(errors, "rozmiar")).append("<select name=\\"dostawa\\">");
    for (String delivery : List.of("kurier", "paczkomat")) {
        page.append(delivery.equals(order.delivery()) ? "<option selected>" : "<option>").append(delivery);
    }
    page.append("</select>").append(note(errors, "dostawa"));
    page.append("<input type=\\"checkbox\\" name=\\"zgoda\\"").append(order.consent() ? " checked>" : ">").append(note(errors, "zgoda"));
    response.getWriter().print(page.append("</form>"));
}

private static String note(Map<String, String> errors, String field) {
    return errors.containsKey(field) ? " <em>" + html(errors.get(field)) + "</em>\\n" : "\\n";
}`) + main(`OrderServlet servlet = new OrderServlet();
try (Server server = new Server().add("/zamow", servlet).start()) {
    System.out.println("GET ma formularz: " + server.get("/zamow").startsWith("<form")); // true
    System.out.println(form(server, "/zamow", "imie=%C5%BBaneta&ile=0&rozmiar=42&rozmiar=43&dostawa=paczkomat"));
    System.out.println(form(server, "/zamow", "imie=%C5%BBaneta&ile=2&rozmiar=42&rozmiar=43&dostawa=paczkomat&zgoda=on").strip()); // 303
}
System.out.println(servlet.saved);
// Po błędzie: 400, imię Żaneta zostało, 42 i 43 zaznaczone, uwagi przy „ile” i „zgoda”.`) },
  },
  quiz: {
    1: Q('B', 'Jaki typ treści ma zwykły formularz wysłany przez POST?', ['application/json', 'application/x-www-form-urlencoded', 'text/html', 'multipart/form-data, zawsze gdy jest więcej pól'], 'multipart/form-data trzeba włączyć samemu i służy głównie do plików.'),
    2: Q('D', 'Skąd kontener wie, że treść POST to pola formularza?', ['Zgaduje po rozmiarze', 'Z nazwy serwletu', 'Z adresu strony', 'Z nagłówka Content-Type'], 'Dla JSON-a getParameter() zwróci null, bo to inny format treści.'),
    3: Q('C', 'Czy getParameter("imie") działa inaczej dla adresu i dla formularza POST?', ['Tak, dla adresu zwraca null', 'Tak, dla POST zwraca tablicę', 'Nie, wywołanie jest takie samo', 'Tak, dla formularza trzeba podać jego nazwę'], 'Tomcat łączy oba źródła. Gdy nazwa się powtarza, wartość z adresu jest pierwsza.'),
    4: Q('C', 'Formularz wysłał kolor=a&kolor=b&kolor=c. Co da getParameter("kolor")?', ['a,b,c', 'c', 'a', 'Tablicę z trzema wartościami'], 'Dostajesz pierwszą, a reszta ginie bez ostrzeżenia. Po wszystkie idź do getParameterValues().'),
    5: Q('B', 'Co zwraca getParameterValues("kolor")?', ['List<String>', 'String[]', 'String', 'Map<String, String> z kolorami'], 'To zwykła tablica. Listę zrobisz przez List.of(tablica).'),
    6: Q('A', 'Pola „hobby” nie było w żądaniu. Co da getParameterValues("hobby")?', ['null', 'Pustą tablicę', 'Tablicę z pustym tekstem', 'Wyjątek z nazwą brakującego pola'], 'Pętla po takim wyniku rzuci NullPointerException. Sprawdź null przed pętlą.'),
    7: Q('B', 'Do czego przydaje się getParameterMap()?', ['Do zmiany parametrów', 'Do przejrzenia wszystkich pól naraz', 'Do czytania ciasteczek', 'Do sortowania pól według ich ważności'], 'Np. gdy nazwy są nieznane: ilosc_7, ilosc_9. Mapa jest tylko do odczytu.'),
    8: Q('B', 'Po co formularze dodają ukryte pole _method=DELETE?', ['Żeby ukryć adres', 'Bo HTML wyśle tylko GET lub POST', 'Żeby przyspieszyć stronę', 'Bo DELETE wymaga hasła w ukrytym polu'], 'Serwer lub filtr odczytuje pole i traktuje POST jak DELETE.'),
    9: Q('C', 'Kiedy wywołać request.setCharacterEncoding("UTF-8")?', ['Po odczytaniu pól', 'Tylko w doGet()', 'Przed pierwszym getParameter()', 'Dopiero wtedy, gdy klient zgłosi krzaki'], 'Pierwszy odczyt rozkłada całą treść. Potem jest już za późno.'),
    10: Q('B', 'Czym jest pole-pułapka (honeypot) w formularzu?', ['Polem na hasło', 'Ukrytym polem, które wypełni tylko robot', 'Polem z ceną', 'Polem z listą zablokowanych użytkowników'], 'Człowiek go nie widzi, więc zostawia puste. To prosta ochrona, lepsze roboty ją ominą.'),
    11: Q('A', 'Klient wysyła rozmiar=41&rozmiar=43. Co dostanie?', ['[41, 43]', '41', '[41,43]', '43'], 'getParameterValues() zachowuje wszystkie wartości i ich kolejność.', GK(metoda('doPost', 'String[] sizes = request.getParameterValues("rozmiar");\nresponse.getWriter().print(Arrays.toString(sizes));')), { z: ['POST /a rozmiar=41&rozmiar=43'] }),
    12: Q('B', 'Klient wysyła imie=Ala, bez pola zgoda. Jaki będzie kod?', ['200', '500', '400', '403'], 'getParameter() zwraca null, a wywołanie equals() na null rzuca wyjątek.', GK(metoda('doPost', 'boolean consent = request.getParameter("zgoda").equals("on");\nresponse.getWriter().print(consent);')), { z: ['POST /a imie=Ala'], co: 'kod' }),
    13: Q('B', 'Klient wysyła imie=Ala, bez pola zgoda. Co dostanie?', ['true', 'false', 'null', 'Kod 500'], 'Stała po lewej stronie nie jest null, więc equals(null) spokojnie da false.', GK(metoda('doPost', 'boolean consent = "on".equals(request.getParameter("zgoda"));\nresponse.getWriter().print(consent);')), { z: ['POST /a imie=Ala'] }),
    14: Q('C', 'Klient wysyła POST /a?id=7 z treścią id=9. Co dostanie?', ['9', '[7, 9]', '7', '79'], 'Wartości z adresu są przed wartościami z treści, a getParameter() bierze pierwszą.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("id"));')), { z: ['POST /a?id=7 id=9'] }),
    15: Q('D', 'Klient wysyła miasto= (puste). Co dostanie?', ['null', 'brak', 'Kod 500', 'puste'], 'Pole przyszło, więc nie jest null. Jego wartość to pusty tekst.', GK(metoda('doPost', 'String city = request.getParameter("miasto");\nif (city == null) response.getWriter().print("brak");\nelse if (city.isEmpty()) response.getWriter().print("puste");\nelse response.getWriter().print(city);')), { z: ['POST /a miasto='] }),
    16: Q('B', 'Klient wysyła imie=Ala+Kot. Co dostanie?', ['Ala+Kot', 'Ala Kot', 'Ala%20Kot', 'AlaKot'], 'W formularzu plus oznacza spację. Prawdziwy plus przychodzi jako %2B.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("imie"));')), { z: ['POST /a imie=Ala+Kot'] }),
    17: Q('D', 'Klient wysyła suma=2%2B3. Co dostanie?', ['5', '2 3', '2%2B3', '2+3'], '%2B to zakodowany plus. Kontener go odkodowuje, ale niczego nie liczy.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("suma"));')), { z: ['POST /a suma=2%2B3'] }),
    18: Q('C', 'Klient wysyła rabat=10%&imie=Ala. Co dostanie?', ['10%', '10', 'null', 'Kod 400'], 'Samotny % to błędne kodowanie. Tomcat pomija takie pole i nic nie zgłasza.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("rabat"));')), { z: ['POST /a rabat=10%&imie=Ala'] }),
    19: Q('B', 'Klient wysyła wiek=abc. Jaki będzie kod?', ['200', '400', '500', '404'], 'Wyjątek jest złapany, więc klient dostaje jasne 400 zamiast awarii.', GK(metoda('doPost', 'try {\n    int age = Integer.parseInt(request.getParameter("wiek"));\n    response.getWriter().print(age);\n} catch (NumberFormatException e) {\n    response.sendError(400);\n}')), { z: ['POST /a wiek=abc'], co: 'kod' }),
    20: Q('C', 'Klient wysyła b=1&a=2&b=3. Co dostanie?', ['3', '[a, b, b]', '2', '1'], 'Mapa ma jeden wpis na nazwę, a dwie wartości b są w jednej tablicy.', GK(metoda('doPost', 'response.getWriter().print(request.getParameterMap().size());')), { z: ['POST /a b=1&a=2&b=3'] }),
    21: Q('C', 'Klient wysyła zgoda=nie&zgoda=tak. Co dostanie?', ['nie', '[nie, tak]', 'tak', 'null'], 'Ukryte „nie” jest pierwsze, a zaznaczone „tak” ostatnie, więc bierzemy ostatnią wartość.', GK(metoda('doPost', 'String[] values = request.getParameterValues("zgoda");\nresponse.getWriter().print(values[values.length - 1]);')), { z: ['POST /a zgoda=nie&zgoda=tak'] }),
    22: Q('D', 'Klient wysyła najpierw imie= (puste), a potem imie=Olek. Co dostanie za drugim razem?', ['0', '2', 'null', '1'], 'Lista jest polem serwletu, więc pamięta błąd z pierwszego żądania. Zrób ją lokalną.', GK('private final List<String> errors = new ArrayList<>();\n\n' + metoda('doPost', 'if (request.getParameter("imie").isEmpty()) errors.add("imie");\nresponse.getWriter().print(errors.size());')), { z: ['POST /a imie=', 'POST /a imie=Olek'] }),
    23: Q('A', 'Klient wysyła Imie=Ala. Co dostanie?', ['null', 'Ala', 'imie', 'Kod 400'], 'Nazwy pól rozróżniają wielkość liter, więc „imie” i „Imie” to dwa różne pola.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("imie"));')), { z: ['POST /a Imie=Ala'] }),
    24: Q('C', 'Klient wysyła JSON {"imie":"Ala"}. Co dostanie?', ['Ala', '"Ala"', 'null', 'Kod 415'], 'JSON nie jest formularzem. Trzeba przeczytać treść i użyć np. Jacksona.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("imie"));')), { z: ['POST /a {"imie":"Ala"}'], h: ['Content-Type: application/json'] }),
    25: Q('C', 'Klient wysyła imie=%20%20. Co dostanie?', ['true', '2', 'false', 'null'], 'Tekst ma dwie spacje, więc isEmpty() daje false. Same spacje wykryje isBlank().', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("imie").isEmpty());')), { z: ['POST /a imie=%20%20'] }),
    26: Q('B', 'Pole w HTML ma id="miasto", ale nie ma name. Co wyśle przeglądarka?', ['miasto=Hel', 'Nic z tego pola', 'id=Hel', 'Pole o nazwie „unnamed” z wpisaną wartością'], 'Do serwera jedzie tylko pole z atrybutem name. id służy stronie i CSS.'),
    27: Q('A', 'Zgoda <input type="checkbox" name="zgoda"> jest odznaczona. Co przyjdzie?', ['Nic', 'zgoda=off', 'zgoda=false', 'zgoda= z pustą wartością na końcu'], 'Dlatego getParameter("zgoda") daje null. Zaznaczona bez value przychodzi jako „on”.'),
    28: Q('C', 'Zaznaczone pole wyboru nie ma atrybutu value. Jaka przyjdzie wartość?', ['true', '1', 'on', 'Tekst etykiety, która stoi obok pola'], 'Lepiej wpisać własną wartość, np. value="tak".'),
    29: Q('B', 'Pole ma atrybut disabled. Co trafi do serwera?', ['Pusta wartość', 'Nic', 'Wartość null', 'Wartość, ale bez możliwości jej zmiany'], 'Jeśli ma być tylko do odczytu, ale wysłane, użyj readonly. I tak sprawdź je na serwerze.'),
    30: Q('A', 'Grupa radio ma trzy opcje i żadna nie jest wybrana. Co przyjdzie?', ['Nic', 'Pierwsza opcja', 'Trzy puste wartości', 'Ostatnia opcja, bo jest domyślna'], 'Zaznacz domyślną przez checked albo pokaż błąd przy braku wyboru.'),
    31: Q('B', 'Co przyjdzie z <option value="pl">Polska</option>?', ['Polska', 'pl', '1', 'pl=Polska w jednym polu formularza'], 'Tekst między znacznikami jest dla człowieka. Bez value przyszłaby „Polska”.'),
    32: Q('D', 'Jak przychodzi data z <input type="date">?', ['01.05.2026', '05/01/2026', 'Liczba milisekund', '2026-05-01'], 'Na ekranie wygląda po polsku, ale do serwera jedzie format, który czyta LocalDate.parse().'),
    33: Q('C', 'Pole ma required i maxlength="50". Czy serwer musi to sprawdzać?', ['Nie', 'Tylko w starej przeglądarce', 'Tak, ktoś może ominąć stronę', 'Tylko wtedy, gdy formularz używa metody GET'], 'curl nie zna HTML. Atrybuty pomagają uczciwym, a serwer pilnuje wszystkich.'),
    34: Q('D', 'Cena jest w ukrytym polu formularza. Co jest złego?', ['Nic', 'Pole zwiększa stronę', 'Cena przyjdzie jako tekst', 'Klient może ją zmienić przed wysłaniem'], 'Wystarczą narzędzia przeglądarki. Weź cenę z bazy po numerze produktu.'),
    35: Q('C', 'Klient wpisał hasło „ kot ” ze spacjami. Czy je obciąć?', ['Tak, zawsze', 'Tak, i zamienić na małe litery', 'Nie, spacja może być częścią hasła', 'Tak, bo spacja nie jest dozwolonym znakiem'], 'Imię i e-mail obcinaj, a hasła nie zmieniaj po cichu.'),
    36: Q('B', 'Po błędzie walidacji strona pokazuje pusty formularz. Co jest źle?', ['Nic', 'Klient musi wpisać wszystko od nowa', 'Za mało kolorów', 'Formularz powinien wtedy zniknąć ze strony'], 'Oddaj wpisane wartości w value, oprócz haseł i numerów kart.'),
    37: Q('D', 'Pierwsze pole jest złe. Czy od razu zakończyć sprawdzanie?', ['Tak, tak jest szybciej', 'Tak, drugie na pewno jest dobre', 'Tak, klient zobaczy mniej tekstu', 'Nie, zbierz błędy ze wszystkich pól'], 'Inaczej klient poprawia i wysyła formularz pięć razy.'),
    38: Q('A', 'Jaki kod pasuje do formularza z błędami?', ['400 lub 422', '200', '500', '302 na stronę główną'], '200 oszukuje programy i testy, a 500 oznacza awarię po Twojej stronie.'),
    39: Q('D', 'Co zrobić po udanym zapisie formularza?', ['Zwrócić ten sam formularz', 'Zwrócić 404', 'Nic nie odpowiadać', 'Przekierować z kodem 303'], 'Odświeżenie strony nie wyśle wtedy formularza jeszcze raz.'),
    40: Q('C', 'Jak wstawić imię klienta do value="…" w HTML?', ['Bez zmian', 'Po usunięciu polskich liter', 'Po zamianie &, <, > i cudzysłowu', 'Po zakodowaniu przez URLEncoder'], 'Sam cudzysłów w imieniu zamknąłby atrybut. URLEncoder służy do adresów, nie do HTML.'),
    41: Q('A', 'Kwotę „12,50” z formularza najlepiej przechować jako…', ['BigDecimal lub grosze', 'double', 'float', 'String i liczyć na nim przy każdej sprzedaży'], 'double nie zapisze dokładnie np. 0,1, więc sumy rozjadą się o grosz.'),
    42: Q('B', 'Klient wkleił „1 299,90” z arkusza, a replace(" ", "") nie usunął spacji. Czemu?', ['Błąd Javy', 'To twarda spacja \\u00A0', 'Spacji nie da się usunąć', 'Przecinek blokuje działanie metody replace()'], 'Wygląda jak zwykła. Usuń obie, np. przez wzór [\\s\\u00A0].'),
    43: Q('D', 'Lista krajów ma wartości pl, de, cz. Przyszło kraj=xx. Co zrobić?', ['Zapisać', 'Zamienić na pl', 'Zwrócić 500', 'Odrzucić, bo nie ma jej na liście'], 'Klient mógł zmienić stronę. Sprawdzaj wybór tak samo jak wpisany tekst.'),
    44: Q('C', 'Czemu ostrożnie z Enum.valueOf(tekst od klienta)?', ['Jest wolne', 'Zwraca null', 'Rzuca wyjątek dla nieznanej wartości', 'Dopisuje nową wartość do istniejącego enuma'], 'Złap IllegalArgumentException albo szukaj po własnym kodzie.'),
    45: Q('B', 'Dwie listy pól: produkt i ilosc. Czemu checkbox w takim wierszu psuje układ?', ['Jest za mały', 'Odznaczony nie przychodzi, więc numery się przesuwają', 'Ma zawsze wartość 0', 'Przychodzi dwa razy, gdy jest zaznaczony'], 'Dodaj numer do nazwy, np. prezent_7, albo daj numer w value.'),
    46: Q('A', 'Jakim znakiem kończy linię <textarea> po wysłaniu?', ['\\r\\n', '\\n', '<br>', 'Zwykłą spacją, bo to jedno pole'], 'Dlatego limit znaków może nie zgodzić się z licznikiem na stronie. Zamień \\r\\n na \\n.'),
    47: Q('C', 'Uwagi mają trzy linie, a na stronie widać jedną. Czemu?', ['Tomcat je połączył', 'Zniknęły w bazie', 'HTML traktuje nową linię jak spację', 'Przeglądarka pokazuje tylko pierwszą linię tekstu'], 'Zabezpiecz tekst, a potem zamień \\n na <br>. Pomoże też styl white-space: pre-line.'),
    48: Q('B', 'Zamieniasz \\n na <br>, a potem zabezpieczasz HTML. Co zobaczy klient?', ['Podział na linie', 'Napis <br> w tekście', 'Pustą stronę', 'Błąd 500 z powodu znacznika w tekście'], 'Zabezpieczenie zamieni też Twój znacznik. Kolejność musi być odwrotna.'),
    49: Q('A', 'Klient wysłał 10 500 pól do domyślnego Tomcata 10.1. Co się stanie?', ['Zostanie 10 000, reszta zniknie po cichu', 'Kod 413', 'Zostaną wszystkie', 'Tomcat zatrzyma się i trzeba go uruchomić ponownie'], 'Limit zmienia maxParameterCount. Własny, mniejszy limit sprawdzaj w kodzie.'),
    50: Q('A', 'Po co ograniczać długość pola tekstowego na serwerze?', ['Chroni bazę i pamięć', 'Java nie zna długich tekstów', 'Dłuższe się nie wyślą', 'HTML wymaga tego dla każdego pola'], 'Lepszy jest jasny komunikat niż błąd „value too long” z bazy.'),
    51: Q('B', 'Sprawdzasz e-mail bardzo długim wyrażeniem regularnym. Co jest pewniejsze?', ['Jeszcze dłuższe wyrażenie', 'Prosty test i link potwierdzający', 'Sprawdzenie, czy ma .pl', 'Brak jakiegokolwiek sprawdzania adresu'], 'Wzór nie powie, czy skrzynka istnieje. Ścisłe wzory odrzucają prawdziwe adresy.'),
    52: Q('D', 'Pole wiek ma <input type="number">. Co zwróci getParameter("wiek")?', ['int', 'Integer', 'Number', 'String'], 'Zamianę i sprawdzenie zakresu robisz sam.'),
    53: Q('D', 'Która linia bezpiecznie obsłuży brak pola?', ['request.getParameter("x").strip()', 'request.getParameter("x").length()', 'request.getParameterValues("x")[0]', '"tak".equals(request.getParameter("x"))'], 'Pozostałe wywołują coś na null i skończą się NullPointerException.'),
    54: Q('A', 'Co wypisze:', ['114', '115', '115.0', '114.99'], 'double trzyma 1.15 jako liczbę odrobinę mniejszą, a rzutowanie obcina resztę.', PR('System.out.println((int) (1.15 * 100));')),
    55: Q('A', 'Co wypisze:', ['115', '114', '1.15', '115.00'], 'BigDecimal z tekstu jest dokładny, a movePointRight(2) przesuwa przecinek.', 'import java.math.BigDecimal;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new BigDecimal("1.15").movePointRight(2).intValueExact());\n    }\n}'),
    56: Q('B', 'Co wypisze:', ['12,5', 'błąd', '12.5', '13'], 'parseDouble() oczekuje kropki. Polski przecinek trzeba najpierw zamienić.', PR('try {\n    System.out.println(Double.parseDouble("12,5"));\n} catch (NumberFormatException e) {\n    System.out.println("błąd");\n}')),
    57: Q('A', 'Co wypisze:', ['5', 'błąd', '0', ' 5 '], 'strip() usuwa spacje z brzegów. Bez niego parseInt() rzuciłoby wyjątek.', PR('System.out.println(Integer.parseInt(" 5 ".strip()));')),
    58: Q('D', 'Co wypisze:', ['true true', 'true false', 'false false', 'false true'], 'Trzy spacje to nie pusty tekst, ale isBlank() uznaje go za niewypełniony.', PR('String city = "   ";\nSystem.out.println(city.isEmpty() + " " + city.isBlank());')),
    59: Q('C', 'Co wypisze:', ['[gory, gory, rower]', '[gory]', '[gory, rower]', '[rower, gory]'], 'LinkedHashSet usuwa powtórkę i zachowuje kolejność pierwszego wystąpienia.', PR('String[] values = {"gory", "rower", "gory"};\nSystem.out.println(new LinkedHashSet<>(Arrays.asList(values)));')),
    60: Q('A', 'Co wypisze:', ['3', '2', '4', '5'], 'split() odrzuca puste części na końcu, ale tę w środku zostawia.', PR('System.out.println("a,,b,,".split(",").length);')),
    61: Q('A', 'Co wypisze:', ['a%26b%3Dc', 'a&b=c', 'a+b=c', 'a%b%c'], 'Bez kodowania znaki & i = rozcięłyby wartość na dwa pola.', 'import java.net.URLEncoder;\nimport java.nio.charset.StandardCharsets;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(URLEncoder.encode("a&b=c", StandardCharsets.UTF_8));\n    }\n}'),
    62: Q('B', 'Co wypisze:', ['2026-03-02', 'zła data', '2026-02-28', '2026-02-30'], 'LocalDate.parse() nie poprawia nieistniejących dat, tylko rzuca wyjątek.', 'import java.time.LocalDate;\nimport java.time.format.DateTimeParseException;\n\npublic class Main {\n    public static void main(String[] args) {\n        try {\n            System.out.println(LocalDate.parse("2026-02-30"));\n        } catch (DateTimeParseException e) {\n            System.out.println("zła data");\n        }\n    }\n}'),
    63: Q('B', 'Co wypisze:', ['false', 'true', 'null', 'błąd'], 'Wszystkie zaznaczone wartości są na liście dozwolonych.', PR('Set<String> allowed = Set.of("41", "42", "43");\nSystem.out.println(allowed.containsAll(List.of("41", "43")));')),
    64: Q('C', 'Co wypisze:', ['2', '1', '3', '4'], 'Wzór \\R rozumie i \\r\\n, i samo \\n. Pusta linia w środku też się liczy.', PR('System.out.println("a\\r\\n\\nb".split("\\\\R").length);')),
    65: Q('C', 'Co wypisze:', ['true', 'null', 'false', 'błąd'], 'Wzór dopuszcza 1–99, a „0” nie zaczyna się od cyfry 1–9.', PR('System.out.println("0".matches("[1-9][0-9]?"));')),
    66: Q('A', 'Co wypisze:', ['{imie=wypełnij, wiek=od 18}', '{wiek=od 18, imie=wypełnij}', '{imie=wypełnij}', '{wiek=od 18}'], 'LinkedHashMap pamięta kolejność dodawania, więc błędy idą w kolejności pól.', PR('Map<String, String> errors = new LinkedHashMap<>();\nerrors.put("imie", "wypełnij");\nerrors.put("wiek", "od 18");\nSystem.out.println(errors);')),
    67: Q('C', 'W formularzu wysłano „Żaneta”, a zapisano „Å»aneta”. Czego brakuje?', ['Nagłówka Location', 'Kolumny w bazie', 'setCharacterEncoding("UTF-8")', 'Atrybutu required przy polu z imieniem'], 'Tomcat czytał treść jako ISO-8859-1. Można to też ustawić raz dla całej aplikacji.'),
    68: Q('C', 'Kodowanie ustawiasz w 20 serwletach. Jak zrobić to raz?', ['Skopiować do HTML', 'Zmienić nazwy pól', 'request-character-encoding w web.xml albo filtr', 'Wysyłać z każdym formularzem ukryte pole utf8'], 'W osadzonym Tomcacie: context.setRequestCharacterEncoding("UTF-8").'),
    69: Q('D', 'Filtr loguje getParameterMap() przed setCharacterEncoding() w serwlecie. Co się stanie?', ['Nic', 'Mapa będzie pusta', 'Serwlet dostanie 400', 'Polskie litery będą popsute'], 'Odczyt w filtrze był pierwszy. Kodowanie ustaw w filtrze, który działa wcześniej.'),
    70: Q('D', 'Dziennik zapisuje wszystkie pola formularza. Co trzeba dopisać?', ['Kolory', 'Numer portu', 'Drugi dziennik', 'Ukrywanie haseł, kart i tokenów'], 'Do dziennika ma dostęp więcej osób niż do bazy.'),
    71: Q('C', 'Klient wpisał w uwagach nową linię i tekst „INFO zalogowano admina”. Na co uważać?', ['Na rozmiar strony', 'Na polskie litery', 'Na fałszywy wpis w dzienniku', 'Na zbyt krótkie nazwy pól w formularzu'], 'Zamień znaki nowej linii na widoczne \\n, zanim zapiszesz tekst w dzienniku.'),
    72: Q('C', 'Czemu nie wstawiać pola formularza wprost do SQL?', ['Jest za długie', 'SQL nie zna polskich liter', 'Klient dopisze własny fragment zapytania', 'Bo baza przyjmuje wyłącznie liczby całkowite'], 'Użyj PreparedStatement i znaku zapytania. Sprawdzenie pola tego nie zastąpi.'),
    73: Q('A', 'Formularz ma dwa przyciski: „Zapisz” i „Usuń”. Jak rozpoznać kliknięty?', ['Dać im name="akcja" i różne value', 'Po kolorze', 'Nie da się', 'Sprawdzić, które pole formularza jest puste'], 'Przeglądarka wysyła tylko kliknięty przycisk, np. akcja=usun.'),
    74: Q('A', 'Klient nacisnął Enter w polu. Który przycisk „kliknęła” przeglądarka?', ['Pierwszy przycisk wysyłania', 'Ostatni', 'Żaden, więc nic nie wyśle', 'Losowy, zależnie od szerokości ekranu'], 'Dlatego pierwszym przyciskiem nie powinno być „Usuń”.'),
    75: Q('A', 'Jak zaznaczyć na stronie, że błąd dotyczy pola „wiek”?', ['Pokazać komunikat przy polu', 'Pokazać stronę 500', 'Wyczyścić pole', 'Wysłać klientowi list z numerem błędnego pola'], 'Mapa pole → komunikat ułatwia to w kodzie. Dodaj aria-describedby dla czytników ekranu.'),
    76: Q('B', 'Komunikat brzmi „NumberFormatException: For input string”. Co zrobić?', ['Zostawić', 'Napisać „Podaj wiek cyframi, np. 28”', 'Przetłumaczyć nazwę klasy', 'Usunąć pole wiek z całego formularza'], 'Klient ma wiedzieć, co poprawić. Nazwa klasy zostaje w dzienniku.'),
    77: Q('A', 'Formularz ma trzy kroki. Gdzie trzymać dane z pierwszego?', ['W sesji', 'W polu serwletu', 'W zmiennej static', 'W nazwie klasy obsługującej drugi krok'], 'Pola ukryte też zadziałają, ale trzeba je sprawdzić ponownie przy zapisie.'),
    78: Q('D', 'Klient od razu wysyła krok 3, bez dwóch poprzednich. Co zrobić?', ['Zapisać puste dane', 'Zwrócić 500', 'Zgadnąć adres', 'Cofnąć go do pierwszego brakującego kroku'], 'Kolejności kliknięć nie gwarantuje nikt. Sprawdź ją na podstawie sesji.'),
    79: Q('C', 'Formularz wysyła plik, a getParameter("opis") daje null. Czego brakuje?', ['Pola name', 'Kodu 201', 'Włączenia multipart w serwlecie', 'Zapisu pliku na dysku przed odczytem pola'], 'Potrzebne jest @MultipartConfig lub MultipartConfigElement.'),
    80: Q('B', 'Klient sam skleja treść: "uwagi=" + tekst. Kiedy to się popsuje?', ['Nigdy', 'Gdy tekst ma &, +, % lub polskie litery', 'Gdy tekst jest krótki', 'Tylko wtedy, gdy zaczyna się dużą literą'], 'Użyj URLEncoder.encode(tekst, UTF_8) dla każdej wartości osobno.'),
    81: Q('A', 'Zakodowałeś całe „imie=Ala&wiek=5” jednym URLEncoder.encode(). Co zobaczy serwlet?', ['Jedno pole o dziwnej nazwie', 'Dwa pola', 'Kod 201', 'Dwa pola, ale z polskimi literami'], 'Znaki = i & też zostały zakodowane. Koduj osobno nazwy i wartości.'),
    82: Q('B', 'Który sposób w curl sam zakoduje wartość pola?', ['-d "uwagi=a & b"', '--data-urlencode "uwagi=a & b"', '-H "uwagi: a & b"', '-X POST i sam adres bez żadnych danych'], 'Zwykłe -d wysyła tekst bez zmian, więc & zacznie nowe pole.'),
    83: Q('C', 'Dwa formularze na stronie mają pole „email”. Czy to problem?', ['Tak, zawsze', 'Tak, przeglądarka wyśle oba', 'Nie, wysyła się tylko jeden formularz', 'Nie, ale tylko gdy adresy są takie same'], 'Przeglądarka wysyła pola z formularza, w którym kliknięto przycisk.'),
    84: Q('D', 'Sprawdzasz, czy e-mail jest już zajęty. Jak napisać komunikat, by nie zdradzać kont?', ['„Ten adres ma konto”', '„Konto należy do Ali”', '„Błąd 7”', '„Wysłaliśmy wiadomość na podany adres”'], 'W liście wyjaśnisz resztę właścicielowi skrzynki. Obcy nie dowie się niczego.'),
    85: Q('A', 'Czym w Springu odbierzesz kilka zaznaczonych rozmiarów?', ['@RequestParam List<String> rozmiar', '@PathVariable String', '@RequestBody int', '@Autowired String[] rozmiary z kontekstu'], 'Dla brakującego pola dodaj required = false albo defaultValue.'),
    86: Q('D', 'Co w Springu sprawdza pola obiektu przed wejściem do metody?', ['@Entity', '@Bean', '@Override', '@Valid razem z @NotBlank i @Size'], 'Błędy trafiają do BindingResult. Reguły są takie same jak w ręcznym kodzie.'),
    87: Q('D', '@RequestParam String imie, a pola nie ma w żądaniu. Co zrobi Spring?', ['Poda null', 'Poda pusty tekst', 'Zwróci 500', 'Zwróci 400'], 'Parametr jest domyślnie wymagany. W serwlecie dostałbyś null i musiałbyś zdecydować sam.'),
    88: Q('D', 'Automat przepisuje wszystkie pola formularza do obiektu User. Co grozi?', ['Wolne działanie', 'Brak polskich liter', 'Utrata sesji', 'Klient dopisze pole rola=admin'], 'Użyj osobnej klasy formularza, która ma tylko dozwolone pola.'),
    89: Q('C', 'Kiedy sprawdzać regułę „data końca po dacie początku”?', ['Nigdy', 'Przed odczytem pól', 'Gdy obie daty są już poprawne', 'Tylko w przeglądarce, za pomocą JavaScriptu'], 'Najpierw pojedyncze pola, a potem zależności między nimi.'),
    90: Q('B', 'Sprawdziłeś, że produkt jest w magazynie, a zapis i tak się nie udał. Czemu?', ['Błąd HTML', 'Ktoś kupił go między sprawdzeniem a zapisem', 'Pole miało złą nazwę', 'Formularz był wysłany metodą POST zamiast GET'], 'Ostatecznie pilnuje baza: warunek w UPDATE albo ograniczenie UNIQUE.'),
    91: Q('A', 'Test formularza: które przypadki są najcenniejsze?', ['Brak pola, puste, zły tekst, granice zakresu', 'Tylko poprawne dane', 'Tylko długie imię', 'Sto razy te same poprawne dane w pętli'], 'Dla zakresu 1–99 sprawdź 0, 1, 99 i 100.'),
    92: Q('D', 'Rekrutacja: „getParameter() a getParameterValues()?”', ['To samo', 'Pierwsza działa w GET, druga w POST', 'Druga zwraca liczby', 'Pierwsza daje jedną wartość, druga wszystkie'], 'Dodaj, że obie zwracają null, gdy pola nie było.'),
    93: Q('B', 'Rekrutacja: „czemu walidacja w JavaScripcie nie wystarczy?”', ['Jest za wolna', 'Klient może ją ominąć', 'Nie zna polskich liter', 'Bo JavaScript nie potrafi porównać dwóch pól'], 'Służy wygodzie. Bezpieczeństwo i poprawność danych zapewnia serwer.'),
    94: Q('D', 'Rekrutacja: „parametr a atrybut żądania?”', ['To samo', 'Atrybut przysyła klient', 'Parametr ustawia serwer', 'Parametr przysyła klient, atrybut ustawia serwer'], 'Atrybut może być dowolnym obiektem, a parametr zawsze jest tekstem.'),
    95: Q('A', 'Rekrutacja: „pole tekstowe jest puste, a checkbox odznaczony. Co przyjdzie?”', ['Pusty tekst i nic', 'Nic i nic', 'null i off', 'Dwa puste teksty, po jednym na pole'], 'W serwlecie zobaczysz "" oraz null. To dwa różne przypadki, więc obsłuż oba.'),
    96: Q('D', 'Rekrutacja: „jak obsłużyć błędy w formularzu?”', ['Rzucić wyjątek przy pierwszym', 'Zwrócić 200 i pustą stronę', 'Przekierować na stronę główną', 'Zebrać wszystkie i oddać formularz z danymi'], 'Wspomnij o kodzie 400 lub 422 i o pominięciu hasła.'),
    97: Q('D', 'Które zdanie jest fałszywe?', ['Parametr jest tekstem', 'Pole bez name nie zostanie wysłane', 'Pole ukryte można zmienić', 'type="number" gwarantuje liczbę na serwerze'], 'Ogranicza tylko przeglądarkę. Serwer może dostać dowolny tekst.'),
    98: Q('D', 'Jaka kolejność w doPost() jest dobra?', ['Zapis, odczyt, sprawdzenie', 'Przekierowanie, zapis', 'Sprawdzenie, kodowanie, odczyt', 'Kodowanie, odczyt, sprawdzenie, zapis, 303'], 'Kodowanie musi być pierwsze, a zapis po sprawdzeniu wszystkich pól.'),
    99: Q('A', 'Klientka zaznaczyła trzy rozmiary, a sklep zapisał jeden. Gdzie szukać?', ['Przy getParameter() zamiast getParameterValues()', 'W przeglądarce', 'W CSS', 'W numerze portu, na którym działa aplikacja'], 'Potwierdź testem z trzema wartościami, bo z jedną wszystko wygląda dobrze.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Formularz zawsze przysyła wszystkie pola', 'HTML pilnuje danych za serwer', 'Każde pole ma od razu właściwy typ', 'Przychodzi tekst albo nic, więc sprawdzaj każde pole'], 'Reszta to praktyka: jasny komunikat, zachowane dane i przekierowanie po zapisie.'),
  },
  grafiki: [
    { plik: 'q-lista', pytania: [4, 11, 92, 99], svg: ['warstwy', { title: 'rozmiar=41&rozmiar=42&rozmiar=43',
      alt: 'getParameter daje 41, getParameterValues daje 41, 42 i 43. Gdy nic nie zaznaczono, obie metody dają null.',
      rows: [{ name: 'getParameter()', desc: 'bierze pierwszą wartość', tag: '"41"', tone: 'no' }, { name: 'getParameterValues()', desc: 'bierze wszystkie', tag: '[41, 42, 43]', tone: 'ok' }, { name: 'nic nie zaznaczono', desc: 'obie metody', tag: 'null', tone: 'vio' }], note: 'Test z jednym zaznaczeniem nie wykryje błędu.' }] },
    { plik: 'q-kodowanie', pytania: [16, 17, 18, 61, 80], svg: ['warstwy', { title: 'Co przyszło i co odczyta serwlet?',
      alt: 'Ala+Kot to Ala Kot. 2%2B3 to 2+3. 10%25 to 10%. 10% bez cyfr po znaku: pole ginie. a&b bez kodowania: wartość ucięta do a.',
      rows: [{ name: 'Ala+Kot', desc: 'plus to spacja', tag: 'Ala Kot', tone: 'net' }, { name: '2%2B3', desc: 'zakodowany plus', tag: '2+3', tone: 'ok' }, { name: '10%25', desc: 'zakodowany procent', tag: '10%', tone: 'ok' }, { name: '10%', desc: 'zepsute kodowanie, pole ginie', tag: 'null', tone: 'no' }, { name: 'a&b', desc: 'od & zaczyna się nowe pole', tag: 'a', tone: 'no' }], note: 'Klient: URLEncoder.encode(wartość, UTF_8).' }] },
    { plik: 'q-dwazrodla', pytania: [3, 14], svg: ['przeplyw', { title: 'POST /cena?id=7 z treścią id=9',
      alt: 'Najpierw wartość z adresu: 7, potem z treści: 9. getParameter zwraca 7, getParameterValues zwraca obie.',
      steps: [{ code: 'adres', lines: ['id=7', 'jest pierwszy'], tone: 'net' }, { code: 'treść', lines: ['id=9', 'jest drugi'], tone: 'vio' }, { code: '[7, 9]', lines: ['tak widzi to', 'Tomcat'], tone: 'host' }, { code: 'getParameter()', lines: ['zwraca 7,', '9 ginie'], tone: 'no' }], note: 'Dwa id w jednym żądaniu? Odpowiedz 400.' }] },
    { plik: 'q-pola', pytania: [26, 27, 29, 30, 95], svg: ['warstwy', { title: 'Czego przeglądarka nie wyśle?',
      alt: 'Pole bez name, odznaczony checkbox, niewybrane radio i pole disabled nie są wysyłane. Puste pole tekstowe i pole readonly są wysyłane.',
      rows: [{ name: 'pole bez name', desc: 'samo id nie wystarczy', tag: 'nie wyśle', tone: 'no' }, { name: 'odznaczony checkbox', desc: 'serwlet widzi null', tag: 'nie wyśle', tone: 'no' }, { name: 'disabled', desc: 'wygląda na wypełnione', tag: 'nie wyśle', tone: 'no' }, { name: 'puste pole tekstowe', desc: 'serwlet widzi ""', tag: 'wyśle', tone: 'ok' }, { name: 'readonly', desc: 'nie da się edytować na stronie', tag: 'wyśle', tone: 'ok' }], note: 'Zajrzyj w narzędzia przeglądarki: karta Sieć, Payload.' }] },
    { plik: 'q-blad', pytania: [22, 36, 37, 96], svg: ['osCzasu', { title: 'Lista błędów w polu serwletu',
      alt: 'Ala wysyła puste imię, serwlet dopisuje błąd do wspólnej listy. Olek wysyła poprawne dane, a widzi błąd Ali.',
      actors: ['Ala', 'pole errors', 'Olek'], steps: [{ who: 0, text: 'puste imię', tone: 'net' }, { who: 1, text: '1 błąd', tone: 'vio' }, { who: 0, text: 'widzi błąd', tone: 'ok' }, { who: 2, text: 'imie=Olek', tone: 'net' }, { who: 1, text: 'nadal błąd', tone: 'no' }, { who: 2, text: 'cudzy błąd', tone: 'no' }], note: 'Lista utworzona w doPost() należy do jednego żądania.' }] },
  ],
};
