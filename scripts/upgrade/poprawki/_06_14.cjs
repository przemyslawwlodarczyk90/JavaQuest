// 06/14 HtmlUnit
const kl = x => /^(javax|org|com)\./.test(x) ? x : 'java.' + x;
const imp = (...n) => n.length ? [...new Set(n)].map(kl).sort().map(x => `import ${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
// quiz: strona z tekstu, bez sieci
const M = body => 'import java.util.*;\nimport org.htmlunit.*;\nimport org.htmlunit.html.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        try (WebClient client = new WebClient()) {\n' + wciecie(body, 12) + '\n        }\n    }\n}';
const S = (html, body, przed = '') => M(`${przed ? przed + '\n' : ''}HtmlPage page = client.loadHtmlCodeIntoCurrentWindow("${html}");\n${body}`);
const WC = 'org.htmlunit.WebClient', HP = 'org.htmlunit.html.HtmlPage', HA = 'org.htmlunit.html.HtmlAnchor', HF = 'org.htmlunit.html.HtmlForm', DN = 'org.htmlunit.html.DomNode', FE = 'org.htmlunit.FailingHttpStatusCodeException', PG = 'org.htmlunit.Page';
const LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', AI = 'util.concurrent.atomic.AtomicInteger', IOE = 'io.IOException', SC = 'nio.charset.StandardCharsets', BD = 'math.BigDecimal', SJ = 'org.htmlunit.javascript.SilentJavaScriptErrorListener';
const HE = 'com.sun.net.httpserver.HttpExchange', HH = 'com.sun.net.httpserver.HttpHandler', HS = 'com.sun.net.httpserver.HttpServer';
const S_IMP = ['net.InetAddress', 'net.InetSocketAddress', IOE, SC, 'util.concurrent.Executors', HE, HH, HS, WC, HP];
const CLIENT = `static WebClient client(boolean javaScript) {
    WebClient client = new WebClient();
    client.getOptions().setCssEnabled(false);
    client.getOptions().setJavaScriptEnabled(javaScript);
    client.getOptions().setTimeout(5000); // domyślnie aż 90 sekund
    client.getOptions().setPrintContentOnFailingStatusCode(false); // bez treści błędów w logu
    return client;
}

`;
const SERWER = `// mały serwer ze stronami na tym komputerze, zamykany przez try
static class Site implements AutoCloseable {
    private final HttpServer server;

    Site(HttpHandler handler) throws IOException {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/", handler);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.start();
    }

    String address(String path) {
        return "http://localhost:" + server.getAddress().getPort() + path;
    }

    @Override
    public void close() {
        server.stop(0);
    }
}

static void html(HttpExchange exchange, int status, String text) throws IOException {
    byte[] body = text.getBytes(StandardCharsets.UTF_8);
    exchange.getResponseHeaders().set("Content-Type", "text/html; charset=utf-8");
    exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length);
    if (body.length > 0) exchange.getResponseBody().write(body);
    exchange.close();
}

` + CLIENT;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Ktoś zmienił stronę i przycisk „Zaloguj” przestał działać. Zauważysz to sam czy powiedzą Ci klienci? HtmlUnit to przeglądarka bez okna, którą sterujesz z Javy: otwiera stronę, wypełnia formularz, klika i sprawdza wynik. Poznasz też jej granice i zasady grzecznego pobierania danych.' },
    { naglowek: 'Czym jest HtmlUnit', nowyNaglowek: 'Przeglądarka bez okna', tekst: 'HtmlUnit pobiera HTML, buduje z niego drzewo elementów, pamięta ciasteczka i umie wykonać prosty JavaScript. Nie rysuje strony. Jest szybki i nie wymaga instalowania Chrome, ale nowoczesnych stron pisanych w JavaScripcie często nie uruchomi.' },
    { naglowek: 'HtmlUnit jako niewidzialny asystent klikający za Ciebie', nowyNaglowek: 'Jak asystent przy telefonie', tekst: '`HttpClient` przynosi list i zostawia go na biurku. HtmlUnit czyta list, znajduje w nim formularz, wypełnia go, odsyła i mówi, co odpowiedziano. Nie opisze Ci jednak, czy papier był ładny.' },
    { naglowek: 'HtmlUnit vs HttpClient/URLConnection — poziom abstrakcji', nowyNaglowek: 'Które narzędzie do czego?', tekst: 'Każde następne umie więcej, ale jest cięższe:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Od surowego tekstu do prawdziwej przeglądarki',
      alt: 'HttpClient daje tekst. jsoup daje drzewo HTML. HtmlUnit dodaje kliknięcia, formularze i prosty JavaScript. Playwright steruje prawdziwą przeglądarką.',
      rows: [{ name: 'HttpClient', desc: 'surowy tekst, dobry do JSON', tag: 'najlżejszy', tone: 'net' }, { name: 'jsoup', desc: 'drzewo elementów ze statycznej strony', tag: 'odczyt', tone: 'ok' }, { name: 'HtmlUnit', desc: 'klikanie, formularze, ciasteczka, prosty JavaScript', tag: 'proste strony', tone: 'vio' }, { name: 'Playwright, Selenium', desc: 'prawdziwy Chrome lub Firefox', tag: 'każda strona', tone: 'host' }], note: 'Najpierw sprawdź, czy serwis ma API. Wtedy nie potrzebujesz czytać HTML.' }] } },
    { naglowek: 'Konfiguracja WebClient', nowyNaglowek: 'Praktyka: ustawienia', tekst: 'Domyślne wartości są niewygodne: 90 sekund czekania i wyjątek przy każdym błędzie JavaScriptu:', kod: `try (WebClient client = new WebClient()) {
    WebClientOptions options = client.getOptions();
    options.setTimeout(5000);
    options.setCssEnabled(false);
    options.setJavaScriptEnabled(false);                   // wystarcza do zwykłego HTML
    options.setThrowExceptionOnFailingStatusCode(false);   // 404 sprawdzę sam

    HtmlPage page = client.getPage(address);
    int status = page.getWebResponse().getStatusCode();
}` },
    { naglowek: 'Odczyt elementów strony — linki (getAnchors)', nowyNaglowek: 'Praktyka: formularz', tekst: 'Znajdź pola po nazwie, wpisz wartości i kliknij. Wynikiem jest następna strona:', kod: `HtmlForm form = page.getFormByName("login");
form.getInputByName("user").type("ala");
form.getInputByName("pass").type(password);
form.getSelectByName("kraj").setSelectedAttribute("pl", true);

HtmlPage next = form.getInputByValue("Zaloguj").click();   // nowa strona
System.out.println(next.getTitleText());                   // page to nadal stara` },
    { naglowek: 'Jak bezpiecznie napisać skrypt scrapujący', nowyNaglowek: 'Strona dogrywa dane. Kiedy czytać?', tekst: 'Dane bywają pobierane już po wczytaniu strony:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'getPage() wraca za wcześnie',
      alt: 'getPage pobiera HTML z napisem czekaj, skrypt prosi serwer o dane, waitForBackgroundJavaScript czeka na koniec, dopiero wtedy w elemencie jest cena.',
      steps: [{ code: 'getPage()', lines: ['w elemencie:', '„czekaj…”'], tone: 'net' }, { code: 'skrypt', lines: ['w tle pyta', 'serwer o cenę'], tone: 'vio' }, { code: 'waitFor…', lines: ['czekasz, najwyżej', 'np. 3000 ms'], tone: 'host' }, { code: 'odczyt', lines: ['w elemencie:', '„199 zł”'], tone: 'ok' }], note: 'Pełna nazwa metody: client.waitForBackgroundJavaScript(3000).' }] } },
    { naglowek: 'Domena example.com jako stabilny cel testowy', nowyNaglowek: 'Zanim zaczniesz pobierać cudzą stronę', tekst: '- Poszukaj API albo pliku do pobrania.\n- Przeczytaj regulamin i `robots.txt`.\n- Rób przerwy, np. sekundę między żądaniami.\n- Zapisuj kopie, zamiast pytać o to samo.\n- Podaj w `User-Agent` nazwę programu i kontakt.\n- Dane osobowe to osobny obowiązek prawny, nawet gdy są publiczne.\n- Do ćwiczeń użyj własnej strony albo lokalnego serwera. `example.com` służy do przykładów i samo prosi, by nie opierać na nim testów.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Testy własnej strony: logowanie, koszyk, formularz kontaktowy.\n- Szukanie martwych linków.\n- Strażnik, który co kilka minut sprawdza, czy sklep działa.\n- Testy w Spring MVC, które korzystają z HtmlUnit.\n- Pobieranie danych ze starego systemu bez API, za zgodą właściciela.' },
    { naglowek: 'Pułapka: brak obsługi błędu przy prawdziwym, zdalnym serwerze', nowyNaglowek: 'Pułapki', tekst: '- Kod 404 lub 500 to domyślnie wyjątek `FailingHttpStatusCodeException`.\n- Błąd JavaScriptu na stronie też przerywa `getPage()`.\n- Adres z JSON daje `UnexpectedPage`, a rzutowanie na `HtmlPage` wyjątek.\n- `querySelector()` bez wyniku zwraca `null`, a `getFormByName()` rzuca wyjątek.\n- `click()` zwraca nową stronę. Stara zmienna się nie zmienia.\n- Wersja z tej lekcji (4.4) nie zna `fetch()` ani `class` w JavaScripcie.' },
    { naglowek: 'getPage() bez timeoutu i obsługi wyjątku', nowyNaglowek: 'Źle: skrypt, który padnie za tydzień', tekst: 'Zależy od szczegółów strony, o których nikt Cię nie uprzedzi:', kod: `WebClient client = new WebClient();                       // brak close()
HtmlPage page = client.getPage("https://sklep.example");  // do 90 s, 404 = wyjątek

String price = page.getByXPath("/html/body/div[3]/div[2]/span[1]")
        .get(0).toString();                               // jeden nowy div i koniec
double value = Double.parseDouble(price);                 // „1 299,00 zł”` },
    { naglowek: 'Naprawa: timeout + obsługa błędu połączenia', nowyNaglowek: 'Dobrze: stabilne miejsce i jasny błąd', tekst: 'Szukaj po identyfikatorze lub klasie i mów, czego zabrakło:', kod: `try (WebClient client = quickClient()) {
    HtmlPage page = client.getPage(address);
    int status = page.getWebResponse().getStatusCode();
    if (status != 200) throw new IOException("kod " + status + ": " + address);

    DomNode price = page.querySelector("[data-test=price]");
    if (price == null) throw new IOException("na stronie nie ma ceny, zmieniono wygląd?");
    return parsePrice(price.asNormalizedText());
}` },
    { naglowek: 'Katalog metod: WebClient i HtmlPage', nowyNaglowek: 'Najważniejsze metody', tekst: 'Klient, strona, elementy:', kod: `client.getPage(address)                    // pobiera i czyta stronę
client.loadHtmlCodeIntoCurrentWindow(html) // strona z tekstu, bez sieci
client.waitForBackgroundJavaScript(ms)     // czeka na skrypty w tle
client.getCookieManager()                  // ciasteczka

page.getTitleText()    page.getUrl()       // adres po przekierowaniu
page.getWebResponse().getStatusCode()
page.asNormalizedText()                    // tekst, który widzi człowiek
page.querySelector("p.opis")               // pierwszy pasujący albo null
page.querySelectorAll("li")                // wszystkie
page.getAnchorByText("Koszyk").click()     // zwraca następną stronę
page.getFullyQualifiedUrl(href)            // pełny adres z href` },
    { naglowek: 'Kiedy używać HtmlUnit', nowyNaglowek: 'Kiedy to stosować?', tekst: '- Własna strona tworzona na serwerze (Thymeleaf, JSP): HtmlUnit pasuje dobrze.\n- React, Vue, Angular: Playwright lub Selenium.\n- Sam odczyt gotowego HTML: jsoup.\n- Dane z API: `HttpClient`.\n- Sprawdzenie wyglądu: prawdziwa przeglądarka i zrzut ekranu.' },
    { naglowek: 'Podsumowanie', tekst: 'HtmlUnit otwiera stronę, wypełnia formularze i klika bez okna. Zamykaj klienta przez `try`, skróć limit czasu i sam sprawdzaj kod. Szukaj elementów po stabilnych nazwach. Do stron zbudowanych w JavaScripcie weź Playwright. Cudze strony pobieraj powoli i zgodnie z zasadami.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Otwórz https://example.com i wypisz tytuł oraz liczbę linków. To cudza strona i jej treść bywa zmieniana, więc nie zakładaj, że jakiś link tam jest. Bez internetu pokaż zwykły komunikat.', hint: 'try z WebClient, limit 5 s, a potem catch (IOException e).', solution: imp(WC, HP, IOE) + CLIENT + main(`try (WebClient client = client(false)) {
    HtmlPage page = client.getPage("https://example.com");
    System.out.println(page.getTitleText()); // Example Domain
    System.out.println("linków: " + page.getAnchors().size()); // zależy od dnia, dawniej był jeden
} catch (IOException e) {
    System.out.println("strona jest teraz niedostępna");
}`, '') },
    2: { prompt: 'Lokalna strona /stary przekierowuje na /nowy. Pokaż adres końcowy i tytuł. Potem wyłącz przekierowania i odczytaj kod.', hint: 'getUrl() podaje adres końcowy. setRedirectEnabled(false) i brak wyjątku dla kodów.', solution: imp(...S_IMP) + SERWER + main(`try (Site site = new Site(exchange -> {
    if (exchange.getRequestURI().getPath().equals("/stary")) {
        exchange.getResponseHeaders().set("Location", "/nowy");
        html(exchange, 302, "");
    } else {
        html(exchange, 200, "<title>Nowa strona</title><p>Witaj</p>");
    }
}); WebClient client = client(false)) {
    HtmlPage page = client.getPage(site.address("/stary"));
    System.out.println(page.getUrl().getPath() + ": " + page.getTitleText()); // /nowy: Nowa strona

    client.getOptions().setRedirectEnabled(false);
    client.getOptions().setThrowExceptionOnFailingStatusCode(false);
    System.out.println(client.getPage(site.address("/stary")).getWebResponse().getStatusCode()); // 302
}`) },
    3: { prompt: 'Wypisz wszystkie linki strony: tekst i pełny adres. Pomiń znaczniki <a> bez adresu, z „#” i z mailto:.', hint: 'getAnchors(), getHrefAttribute() i page.getFullyQualifiedUrl(href).', solution: imp(...S_IMP, HA) + SERWER + main(`try (Site site = new Site(exchange -> html(exchange, 200, """
        <a href="/koszyk">Koszyk</a> <a href="buty/7">Buty</a> <a href="https://kurier.example/x">Kurier</a>
        <a>bez adresu</a> <a href="#gora">Do góry</a> <a href="mailto:a@a.pl">Napisz</a>
        """)); WebClient client = client(false)) {
    HtmlPage page = client.getPage(site.address("/sklep/"));
    for (HtmlAnchor link : page.getAnchors()) {
        String href = link.getHrefAttribute();
        if (href.isEmpty() || href.startsWith("#") || href.startsWith("mailto:")) continue;
        String full = page.getFullyQualifiedUrl(href).toString();
        System.out.println(link.asNormalizedText() + " -> " + full.replaceFirst("localhost:\\\\d+", "sklep"));
    }
}
// Koszyk -> http://sklep/koszyk, Buty -> http://sklep/sklep/buty/7, Kurier -> https://kurier.example/x`) },
    4: { prompt: 'Odczytaj nagłówek <h1>, opis z klasą „opis” i autora, którego na stronie nie ma. Brak ma dać „nie podano”, a nie wyjątek.', hint: 'querySelector() zwraca null. Opakuj wynik w Optional.', solution: imp(WC, HP, DN, 'util.Optional') + `static String text(HtmlPage page, String selector) {
    DomNode node = page.querySelector(selector);
    return Optional.ofNullable(node).map(DomNode::asNormalizedText).filter(t -> !t.isBlank()).orElse("nie podano");
}

` + main(`try (WebClient client = new WebClient()) {
    HtmlPage page = client.loadHtmlCodeIntoCurrentWindow( // strona z tekstu, bez sieci
            "<h1>Kalosze</h1><p class='opis'>Żółte   i\\n <b>wygodne</b></p><p class='cena'></p>");
    for (String selector : new String[]{"h1", "p.opis", "p.cena", ".autor"}) {
        System.out.println(selector + ": " + text(page, selector));
    }
}
// h1: Kalosze, p.opis: Żółte i wygodne, p.cena: nie podano, .autor: nie podano`) },
    5: { prompt: 'Wczytaj niedbały HTML: niezamknięte <p> i <li>, atrybut bez cudzysłowu. Pokaż, że HtmlUnit sobie radzi, a parser XML nie.', hint: 'loadHtmlCodeIntoCurrentWindow() i DocumentBuilder dla tego samego tekstu.', solution: imp(WC, HP, 'io.StringReader', 'javax.xml.parsers.DocumentBuilder', 'javax.xml.parsers.DocumentBuilderFactory', 'org.xml.sax.InputSource', 'org.xml.sax.SAXException') + main(`String html = "<ul id=lista><li>chleb<li>mleko</ul><p>Razem 2<br>produkty";
try (WebClient client = new WebClient()) {
    HtmlPage page = client.loadHtmlCodeIntoCurrentWindow(html);
    System.out.println("elementów listy: " + page.querySelectorAll("#lista > li").size()); // 2
    System.out.println(page.querySelector("p").asNormalizedText().lines().toList()); // [Razem 2, produkty]
}
DocumentBuilder builder = DocumentBuilderFactory.newInstance().newDocumentBuilder();
builder.setErrorHandler(null);
try {
    builder.parse(new InputSource(new StringReader(html)));
} catch (SAXException e) {
    System.out.println("parser XML odrzucił stronę");
}`) },
    6: { prompt: 'Wypisz domyślne ustawienia WebClient: limit czasu, CSS, JavaScript, wyjątki dla kodów i błędów skryptu. Potem ustaw własne i porównaj.', hint: 'getOptions() ma metody get…/is… dla każdego ustawienia.', solution: imp(WC, 'org.htmlunit.WebClientOptions') + `static String describe(WebClientOptions options) {
    return "limit " + options.getTimeout() + " ms, CSS " + options.isCssEnabled()
            + ", JavaScript " + options.isJavaScriptEnabled()
            + ", wyjątek przy 404 " + options.isThrowExceptionOnFailingStatusCode()
            + ", wyjątek skryptu " + options.isThrowExceptionOnScriptError();
}

` + main(`try (WebClient client = new WebClient()) {
    WebClientOptions options = client.getOptions();
    System.out.println(describe(options)); // limit 90000 ms i cztery razy true
    options.setTimeout(5000);
    options.setCssEnabled(false);
    options.setJavaScriptEnabled(false);
    options.setThrowExceptionOnFailingStatusCode(false);
    options.setThrowExceptionOnScriptError(false);
    System.out.println(describe(options)); // limit 5000 ms i cztery razy false
}`, '') },
    7: { prompt: 'Otwórz /ok, /brak (404) i /awaria (500). Raz łap wyjątek i odczytaj z niego kod, raz wyłącz wyjątki i sprawdź kod sam.', hint: 'FailingHttpStatusCodeException ma getStatusCode().', solution: imp(...S_IMP, FE) + SERWER + main(`try (Site site = new Site(exchange -> {
    String path = exchange.getRequestURI().getPath();
    html(exchange, path.equals("/ok") ? 200 : path.equals("/brak") ? 404 : 500, "<title>Strona " + path + "</title>");
}); WebClient client = client(false)) {
    for (String path : new String[]{"/ok", "/brak", "/awaria"}) {
        try {
            HtmlPage page = client.getPage(site.address(path));
            System.out.println("otwarta: " + page.getTitleText());
        } catch (FailingHttpStatusCodeException e) {
            System.out.println("wyjątek z kodem " + e.getStatusCode()); // 404, potem 500
        }
    }
    client.getOptions().setThrowExceptionOnFailingStatusCode(false);
    HtmlPage missing = client.getPage(site.address("/brak"));
    System.out.println(missing.getWebResponse().getStatusCode() + " " + missing.getTitleText()); // 404 Strona /brak
}`) },
    8: { prompt: 'Napisz open(adres), które opisuje cztery awarie: nieznana nazwa, odmowa połączenia, za wolno i zły adres. Limit ustaw na 300 ms.', hint: 'UnknownHostException, ConnectException, SocketTimeoutException, MalformedURLException.', solution: imp(...S_IMP, 'net.ConnectException', 'net.MalformedURLException', 'net.SocketTimeoutException', 'net.UnknownHostException') + SERWER + `static String open(WebClient client, String address) throws IOException {
    try {
        HtmlPage page = client.getPage(address);
        return "tytuł: " + page.getTitleText();
    } catch (UnknownHostException e) {
        return "nie ma takiej nazwy";
    } catch (ConnectException e) {
        return "nikt nie słucha";
    } catch (SocketTimeoutException e) {
        return "za wolno";
    } catch (MalformedURLException e) {
        return "zły adres, brakuje http://";
    }
}

` + main(`try (Site site = new Site(exchange -> {
    try {
        Thread.sleep(exchange.getRequestURI().getPath().equals("/wolno") ? 1000 : 0);
    } catch (InterruptedException e) {
        throw new IOException(e);
    }
    html(exchange, 200, "<title>Sklep</title>");
}); WebClient client = client(false)) {
    System.out.println(open(client, site.address("/"))); // tytuł: Sklep
    client.getOptions().setTimeout(300);
    System.out.println(open(client, site.address("/wolno"))); // za wolno
    System.out.println(open(client, "http://localhost:1/")); // nikt nie słucha
    System.out.println(open(client, "http://nie-ma.invalid/")); // nie ma takiej nazwy
    System.out.println(open(client, "sklep.pl")); // zły adres, brakuje http://
}`) },
    9: { prompt: 'Porównaj asNormalizedText() i getTextContent() dla strony z ukrytym akapitem i nadmiarem spacji. Który tekst widzi człowiek?', hint: 'asNormalizedText() pomija elementy z display:none i skleja odstępy. CSS musi być włączony.', solution: imp(WC, HP) + main(`String html = "<p>Cena:    <b>20 zł</b></p><p style='display:none'>Cena zakupu: 5 zł</p>";
try (WebClient client = new WebClient()) {
    HtmlPage page = client.loadHtmlCodeIntoCurrentWindow(html);
    String visible = page.asNormalizedText(), all = page.getBody().getTextContent();
    System.out.println(visible); // Cena: 20 zł
    System.out.println("widoczny ma ukryty akapit: " + visible.contains("zakupu")); // false
    System.out.println("pełny ma ukryty akapit: " + all.contains("zakupu")); // true
}
// Ukrycie stylem nie jest zabezpieczeniem. Każdy zobaczy to w źródle strony.`) },
    10: { prompt: 'Serwer liczy odwiedziny w ciasteczku. Otwórz stronę trzy razy jednym klientem i raz drugim. Potem wyczyść ciasteczka.', hint: 'WebClient sam przechowuje ciasteczka. client.getCookieManager().clearCookies().', solution: imp(...S_IMP) + SERWER + `static String visit(WebClient client, Site site) throws IOException {
    HtmlPage page = client.getPage(site.address("/"));
    return page.querySelector("p").asNormalizedText();
}

` + main(`try (Site site = new Site(exchange -> {
    String cookie = exchange.getRequestHeaders().getFirst("Cookie");
    int number = cookie == null ? 1 : Integer.parseInt(cookie.split("=")[1]) + 1;
    exchange.getResponseHeaders().add("Set-Cookie", "wizyty=" + number + "; Path=/");
    html(exchange, 200, "<p>wizyta " + number + "</p>");
}); WebClient ala = client(false); WebClient olek = client(false)) {
    for (int i = 0; i < 3; i++) System.out.println("Ala: " + visit(ala, site)); // 1, 2, 3
    System.out.println("Olek: " + visit(olek, site)); // wizyta 1
    ala.getCookieManager().clearCookies();
    System.out.println("Ala po wyczyszczeniu: " + visit(ala, site)); // wizyta 1
}`) },
    11: { prompt: 'Cenę na stronie oblicza JavaScript: 3 · 25. Odczytaj ją z włączonym i wyłączonym JavaScriptem.', hint: 'Bez skryptu w elemencie zostaje tekst z HTML.', solution: imp(WC, HP) + CLIENT + main(`String html = "<p id='cena'>liczę…</p><script>document.getElementById('cena').textContent = (3 * 25) + ' zł';</script>";
for (boolean javaScript : new boolean[]{true, false}) {
    try (WebClient client = client(javaScript)) {
        HtmlPage page = client.loadHtmlCodeIntoCurrentWindow(html);
        System.out.println("JavaScript " + javaScript + ": " + page.getElementById("cena").getTextContent());
    }
}
// true: 75 zł, false: liczę…`) },
    12: { prompt: 'Napisz title(adres) zwracające Optional<String>. Strona HTML ma dać tytuł, a JSON, błąd 404 i martwy serwer pusty wynik.', hint: 'getPage() dla JSON zwraca UnexpectedPage. Sprawdź instanceof HtmlPage.', solution: imp(...S_IMP, PG, FE, 'util.Optional') + SERWER + `static Optional<String> title(WebClient client, String address) {
    try {
        Page page = client.getPage(address);
        return page instanceof HtmlPage html ? Optional.of(html.getTitleText()) : Optional.empty();
    } catch (IOException | FailingHttpStatusCodeException e) { // drugi nie jest podklasą IOException
        return Optional.empty();
    }
}

` + main(`try (Site site = new Site(exchange -> {
    switch (exchange.getRequestURI().getPath()) {
        case "/" -> html(exchange, 200, "<title>Sklep</title>");
        case "/dane" -> {
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, 2);
            exchange.getResponseBody().write("{}".getBytes(StandardCharsets.UTF_8));
            exchange.close();
        }
        default -> html(exchange, 404, "nie ma");
    }
}); WebClient client = client(false)) {
    for (String path : new String[]{"/", "/dane", "/brak"}) {
        System.out.println(path + ": " + title(client, site.address(path)).orElse("bez tytułu"));
    }
    System.out.println("martwy: " + title(client, "http://localhost:1/").orElse("bez tytułu"));
}
// Sklep, a potem trzy razy: bez tytułu`) },
    13: { prompt: 'Zbierz domeny, do których prowadzą linki strony, i policz linki własne oraz obce. Linki względne są własne.', hint: 'getFullyQualifiedUrl(href).getHost(). TreeMap z merge().', solution: imp(WC, HP, HA, MAP, 'util.TreeMap') + main(`String html = """
        <a href='/koszyk'>Koszyk</a><a href='kontakt.html'>Kontakt</a>
        <a href='https://kurier.example/cennik'>Kurier</a><a href='https://kurier.example/sledz'>Paczka</a>
        <a href='https://bank.example'>Płatność</a>
        """;
try (WebClient client = new WebClient()) {
    HtmlPage page = client.loadHtmlCodeIntoCurrentWindow(html);
    String own = page.getUrl().getHost();
    Map<String, Integer> hosts = new TreeMap<>();
    for (HtmlAnchor link : page.getAnchors()) {
        String host = page.getFullyQualifiedUrl(link.getHrefAttribute()).getHost();
        hosts.merge(host.equals(own) ? "(własne)" : host, 1, Integer::sum);
    }
    System.out.println(hosts); // {(własne)=2, bank.example=1, kurier.example=2}
}`) },
    14: { prompt: 'Strona po wczytaniu pobiera cenę z /cena, a serwer odpowiada po 200 ms. Odczytaj element od razu i po czekaniu na skrypty.', hint: 'XMLHttpRequest działa w HtmlUnit. waitForBackgroundJavaScript(3000) kończy się wcześniej, gdy skrypty skończą.', solution: imp(...S_IMP) + SERWER + main(`try (Site site = new Site(exchange -> {
    if (exchange.getRequestURI().getPath().equals("/cena")) {
        try {
            Thread.sleep(200);
        } catch (InterruptedException e) {
            throw new IOException(e);
        }
        html(exchange, 200, "199 zł");
        return;
    }
    html(exchange, 200, """
            <p id="cena">czekaj…</p>
            <script>
              var request = new XMLHttpRequest();
              request.onload = function () { document.getElementById("cena").textContent = request.responseText; };
              request.open("GET", "/cena");
              request.send();
            </script>
            """);
}); WebClient client = client(true)) {
    HtmlPage page = client.getPage(site.address("/"));
    System.out.println("od razu: " + page.getElementById("cena").getTextContent()); // czekaj…
    int left = client.waitForBackgroundJavaScript(3000);
    System.out.println("skryptów w tle: " + left); // 0
    System.out.println("po chwili: " + page.getElementById("cena").getTextContent()); // 199 zł
}`) },
    15: { prompt: 'Zamień tabelę cennika na List<Product>. Pierwszy wiersz to nagłówki, a jeden wiersz jest niepełny i trzeba go zgłosić.', hint: 'HtmlTable ma getRows(), a wiersz getCells().', solution: imp(WC, HP, LI, AL, BD, 'org.htmlunit.html.HtmlTable', 'org.htmlunit.html.HtmlTableRow') + `record Product(String name, BigDecimal price) { }

` + main(`String html = """
        <table id="cennik">
          <tr><th>Nazwa</th><th>Cena</th></tr>
          <tr><td>buty</td><td>199.90</td></tr>
          <tr><td>czapka</td></tr>
          <tr><td>szalik</td><td>25.50</td></tr>
        </table>
        """;
try (WebClient client = new WebClient()) {
    HtmlPage page = client.loadHtmlCodeIntoCurrentWindow(html);
    HtmlTable table = page.getHtmlElementById("cennik");
    List<Product> products = new ArrayList<>();
    for (HtmlTableRow row : table.getRows().subList(1, table.getRowCount())) { // bez nagłówka
        List<String> cells = row.getCells().stream().map(cell -> cell.asNormalizedText()).toList();
        if (cells.size() != 2) System.out.println("niepełny wiersz: " + cells); // [czapka]
        else products.add(new Product(cells.get(0), new BigDecimal(cells.get(1))));
    }
    System.out.println(products); // [Product[name=buty, price=199.90], Product[name=szalik, price=25.50]]
}`) },
    16: { prompt: 'Przetestuj logowanie: dobre hasło prowadzi na „Moje konto”, a złe pokazuje komunikat i zostawia formularz.', hint: 'getFormByName(), type(), click(). click() zwraca następną stronę.', solution: imp(...S_IMP, HF) + SERWER + `static final String FORM = """
        <title>Logowanie</title>
        <form name="login" action="/login" method="post">
          <input name="user"> <input type="password" name="pass"> <input type="submit" value="Zaloguj">
        </form>
        """;

static HtmlPage login(WebClient client, Site site, String user, String password) throws IOException {
    HtmlPage page = client.getPage(site.address("/login"));
    HtmlForm form = page.getFormByName("login");
    form.getInputByName("user").type(user);
    form.getInputByName("pass").type(password);
    return form.getInputByValue("Zaloguj").click();
}

` + main(`try (Site site = new Site(exchange -> {
    if (exchange.getRequestMethod().equals("GET")) {
        html(exchange, 200, FORM);
        return;
    }
    String sent = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    if (sent.equals("user=ala&pass=kot")) html(exchange, 200, "<title>Moje konto</title>");
    else html(exchange, 200, FORM + "<p class='blad'>Zły login lub hasło</p>");
}); WebClient client = client(false)) {
    System.out.println(login(client, site, "ala", "kot").getTitleText()); // Moje konto
    HtmlPage failed = login(client, site, "ala", "pies");
    System.out.println(failed.getTitleText() + ": " + failed.querySelector(".blad").asNormalizedText()); // Logowanie: Zły login lub hasło
    System.out.println("formularz nadal jest: " + !failed.getForms().isEmpty()); // true
}`) },
    17: { prompt: 'Wypełnij formularz zamówienia: lista krajów, zgoda, uwagi i ukryte pole. Pokaż, co naprawdę dostał serwer. Porównaj z wysłaniem bez zaznaczenia zgody.', hint: 'getSelectByName(), HtmlCheckBoxInput i getTextAreaByName(). Niezaznaczone pole nie jest wysyłane.', solution: imp(...S_IMP, HF, 'net.URLDecoder', 'org.htmlunit.html.HtmlCheckBoxInput') + SERWER + main(`String form = """
        <form name="zamowienie" action="/wynik" method="post">
          <select name="kraj"><option value="pl">Polska</option><option value="cz">Czechy</option></select>
          <input type="checkbox" name="zgoda" value="tak"> <textarea name="uwagi"></textarea>
          <input type="hidden" name="numer" value="77"> <input type="submit" value="Wyślij">
        </form>
        """;
try (Site site = new Site(exchange -> {
    String sent = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    html(exchange, 200, sent.isEmpty() ? form : "<p>" + URLDecoder.decode(sent.replace("&", ", "), StandardCharsets.UTF_8) + "</p>");
}); WebClient client = client(false)) {
    for (boolean agreed : new boolean[]{true, false}) {
        HtmlPage page = client.getPage(site.address("/"));
        HtmlForm order = page.getFormByName("zamowienie");
        order.getSelectByName("kraj").setSelectedAttribute("cz", true);
        order.getTextAreaByName("uwagi").type("proszę szybko");
        HtmlCheckBoxInput agreement = order.getInputByName("zgoda");
        agreement.setChecked(agreed);
        HtmlPage result = order.getInputByValue("Wyślij").click();
        System.out.println(result.querySelector("p").asNormalizedText());
    }
}
// kraj=cz, zgoda=tak, uwagi=proszę szybko, numer=77; za drugim razem nie ma pola zgoda`) },
    18: { prompt: 'Napisz strażnika strony: sprawdza kod, tytuł „Sklep”, link „Koszyk” i pole wyszukiwania. Zwraca listę problemów. Sprawdź dobrą i zepsutą stronę.', hint: 'Lista opisów zamiast przerwania przy pierwszym problemie.', solution: imp(...S_IMP, LI, AL) + SERWER + `static List<String> check(WebClient client, String address) {
    List<String> problems = new ArrayList<>();
    try {
        HtmlPage page = client.getPage(address);
        int status = page.getWebResponse().getStatusCode();
        if (status != 200) problems.add("kod " + status);
        if (!page.getTitleText().contains("Sklep")) problems.add("zły tytuł: „" + page.getTitleText() + "”");
        if (page.getAnchors().stream().noneMatch(a -> a.asNormalizedText().equals("Koszyk"))) problems.add("brak linku Koszyk");
        if (page.querySelector("input[name=szukaj]") == null) problems.add("brak wyszukiwarki");
    } catch (IOException e) {
        problems.add("strona nie odpowiada");
    }
    return problems;
}

` + main(`try (Site site = new Site(exchange -> {
    if (exchange.getRequestURI().getPath().equals("/")) {
        html(exchange, 200, "<title>Sklep z butami</title><a href='/k'>Koszyk</a><input name='szukaj'>");
    } else {
        html(exchange, 500, "<title>Błąd</title><p>Coś poszło nie tak</p><a href='/k'>Koszyk</a>");
    }
}); WebClient client = client(false)) {
    client.getOptions().setThrowExceptionOnFailingStatusCode(false);
    System.out.println(check(client, site.address("/"))); // []
    System.out.println(check(client, site.address("/zepsuta"))); // [kod 500, zły tytuł: „Błąd”, brak wyszukiwarki]
    System.out.println(check(client, "http://localhost:1/")); // [strona nie odpowiada]
}`) },
    19: { prompt: 'Strona dwa razy zwraca 503, a za trzecim działa. Ponawiaj najwyżej 3 razy, ale przy 404 od razu zrezygnuj. Pauzy zapisuj do listy.', hint: 'Kod z getStatusCode(). Pauza jako LongConsumer, żeby test nie czekał.', solution: imp(...S_IMP, LI, AL, AI, 'util.function.LongConsumer') + SERWER + `static HtmlPage open(WebClient client, String address, LongConsumer pause) throws IOException {
    for (int attempt = 1; ; attempt++) {
        HtmlPage page = client.getPage(address);
        int status = page.getWebResponse().getStatusCode();
        if (status == 200) return page;
        if (status < 500 || attempt == 3) throw new IOException("kod " + status + " po " + attempt + " próbie");
        pause.accept(attempt * 1000L);
    }
}

` + main(`AtomicInteger requests = new AtomicInteger();
try (Site site = new Site(exchange -> {
    if (exchange.getRequestURI().getPath().equals("/brak")) html(exchange, 404, "<title>404</title>");
    else html(exchange, requests.incrementAndGet() < 3 ? 503 : 200, "<title>Sklep</title>");
}); WebClient client = client(false)) {
    client.getOptions().setThrowExceptionOnFailingStatusCode(false);
    List<Long> pauses = new ArrayList<>();
    System.out.println(open(client, site.address("/"), pauses::add).getTitleText() + " " + pauses); // Sklep [1000, 2000]
    try {
        open(client, site.address("/brak"), pauses::add);
    } catch (IOException e) {
        System.out.println(e.getMessage()); // kod 404 po 1 próbie
    }
}`) },
    20: { prompt: 'Znajdź martwe linki w całym serwisie. Zacznij od strony głównej, wchodź tylko na własne adresy, każdy odwiedź raz i ogranicz liczbę stron.', hint: 'Kolejka stron do odwiedzenia i zbiór już widzianych.', solution: imp(...S_IMP, HA, MAP, 'net.URL', 'util.ArrayDeque', 'util.Deque', 'util.Set', 'util.TreeSet') + SERWER + `record Link(String path, String from) { }

static Set<String> deadLinks(WebClient client, Site site, int limit) throws IOException {
    Set<String> seen = new TreeSet<>(Set.of("/")), dead = new TreeSet<>();
    Deque<Link> queue = new ArrayDeque<>();
    queue.add(new Link("/", "start"));
    for (int visited = 0; !queue.isEmpty() && visited < limit; visited++) {
        Link link = queue.poll();
        HtmlPage page = client.getPage(site.address(link.path()));
        if (page.getWebResponse().getStatusCode() >= 400) {
            dead.add(link.path() + " (na stronie " + link.from() + ")");
            continue;
        }
        for (HtmlAnchor anchor : page.getAnchors()) {
            URL target = page.getFullyQualifiedUrl(anchor.getHrefAttribute());
            boolean own = target.getAuthority() != null && target.getAuthority().equals(page.getUrl().getAuthority());
            if (own && seen.add(target.getPath())) queue.add(new Link(target.getPath(), link.path()));
        }
    }
    return dead;
}

` + main(`Map<String, String> pages = Map.of(
        "/", "<a href='/buty'>Buty</a><a href='/o-nas'>O nas</a><a href='https://obcy.example/'>Obcy</a>",
        "/buty", "<a href='/'>Start</a><a href='/buty/7'>Kalosze</a><a href='/promocja'>Promocja</a>",
        "/buty/7", "<a href='/buty'>Wróć</a>");
try (Site site = new Site(exchange -> {
    String text = pages.get(exchange.getRequestURI().getPath());
    html(exchange, text == null ? 404 : 200, text == null ? "nie ma" : text);
}); WebClient client = client(false)) {
    client.getOptions().setThrowExceptionOnFailingStatusCode(false);
    deadLinks(client, site, 100).forEach(System.out::println); // /o-nas (na stronie /), /promocja (na stronie /buty)
}`) },
    21: { prompt: 'Zbierz produkty ze wszystkich stron listy, klikając „Następna”, aż link zniknie. Zabezpiecz się limitem stron.', hint: 'Szukaj linku w getAnchors() po tekście. getAnchorByText() rzuca wyjątek, gdy go nie ma.', solution: imp(...S_IMP, HA, DN, LI, AL, 'util.Optional') + SERWER + `static Optional<HtmlAnchor> link(HtmlPage page, String text) {
    return page.getAnchors().stream().filter(a -> a.asNormalizedText().equals(text)).findFirst();
}

static List<String> products(HtmlPage first, int maxPages) throws IOException {
    List<String> result = new ArrayList<>();
    HtmlPage page = first;
    for (int number = 1; ; number++) {
        for (DomNode item : page.querySelectorAll("li.produkt")) result.add(item.asNormalizedText());
        Optional<HtmlAnchor> next = link(page, "Następna");
        if (next.isEmpty()) return result;
        if (number == maxPages) throw new IOException("więcej niż " + maxPages + " stron");
        page = next.get().click(); // nowa strona zastępuje starą
    }
}

` + main(`List<List<String>> pages = List.of(List.of("buty", "kalosze"), List.of("czapka", "szalik"), List.of("kurtka"));
try (Site site = new Site(exchange -> {
    int number = Integer.parseInt(exchange.getRequestURI().getPath().substring(1));
    StringBuilder text = new StringBuilder("<ul>");
    for (String name : pages.get(number - 1)) text.append("<li class='produkt'>").append(name).append("</li>");
    text.append("</ul>");
    if (number < pages.size()) text.append("<a href='/").append(number + 1).append("'>Następna</a>");
    html(exchange, 200, text.toString());
}); WebClient client = client(false)) {
    System.out.println(products(client.getPage(site.address("/1")), 10)); // [buty, kalosze, czapka, szalik, kurtka]
    try {
        products(client.getPage(site.address("/1")), 2);
    } catch (IOException e) {
        System.out.println(e.getMessage()); // więcej niż 2 stron
    }
}`) },
    22: { prompt: 'Przeczytaj robots.txt i napisz allowed(ścieżka) dla programów bez własnej sekcji. Obsłuż Disallow, bardziej szczegółowe Allow i komentarze.', hint: 'Czytaj sekcję User-agent: *. Wygrywa najdłuższa pasująca reguła.', solution: imp(MAP, 'util.HashMap') + `static Map<String, Boolean> rules(String robots) {
    Map<String, Boolean> rules = new HashMap<>();
    boolean forUs = false;
    for (String line : robots.lines().toList()) {
        String[] parts = line.replaceAll("#.*", "").split(":", 2);
        if (parts.length != 2) continue;
        String name = parts[0].strip().toLowerCase(), value = parts[1].strip();
        if (name.equals("user-agent")) forUs = value.equals("*");
        else if (forUs && !value.isEmpty() && name.equals("disallow")) rules.put(value, false);
        else if (forUs && !value.isEmpty() && name.equals("allow")) rules.put(value, true);
    }
    return rules;
}

static boolean allowed(Map<String, Boolean> rules, String path) {
    return rules.entrySet().stream().filter(rule -> path.startsWith(rule.getKey()))
            .max((a, b) -> Integer.compare(a.getKey().length(), b.getKey().length()))
            .map(Map.Entry::getValue).orElse(true); // brak reguły: wolno
}

` + main(`Map<String, Boolean> rules = rules("""
        User-agent: ZlyBot
        Disallow: /

        User-agent: *
        Disallow: /konto     # dane klientów
        Allow: /konto/pomoc
        """);
for (String path : new String[]{"/buty", "/konto/7", "/konto/pomoc/hasla"}) {
    System.out.println(path + ": " + (allowed(rules, path) ? "wolno" : "nie wolno"));
}
// wolno, nie wolno, wolno. To uproszczenie: prawdziwe reguły mogą mieć też znaki * i $.`, '') },
    23: { prompt: 'Napisz grzecznego klienta: najwyżej jedno pobranie na sekundę i pamięć już pobranych stron. Zegar i pauzę podaj z zewnątrz.', hint: 'Zapamiętaj czas ostatniego pobrania. Strona z pamięci nie wymaga pauzy.', solution: imp(...S_IMP, MAP, 'util.HashMap', AI, 'util.function.LongConsumer', 'util.function.LongSupplier') + SERWER + `static class PoliteClient {
    private final Map<String, String> copies = new HashMap<>();
    private final WebClient client;
    private final LongSupplier clock;
    private final LongConsumer pause;
    private long last = -1000;

    PoliteClient(WebClient client, LongSupplier clock, LongConsumer pause) {
        this.client = client;
        this.clock = clock;
        this.pause = pause;
        client.addRequestHeader("User-Agent", "KursBot/1.0 (+https://kurs.example/bot)"); // uczciwa nazwa i kontakt
    }

    String text(String address) throws IOException {
        String copy = copies.get(address);
        if (copy != null) return copy;
        long wait = last + 1000 - clock.getAsLong();
        if (wait > 0) pause.accept(wait);
        last = clock.getAsLong();
        HtmlPage page = client.getPage(address);
        copies.put(address, page.asNormalizedText());
        return copies.get(address);
    }
}

` + main(`long[] now = {0};
AtomicInteger requests = new AtomicInteger();
try (Site site = new Site(exchange -> {
    requests.incrementAndGet();
    html(exchange, 200, "<p>" + exchange.getRequestURI().getPath() + " dla " + exchange.getRequestHeaders().getFirst("User-Agent").split("/")[0] + "</p>");
}); WebClient client = client(false)) {
    PoliteClient polite = new PoliteClient(client, () -> now[0], millis -> now[0] += millis);
    for (String path : new String[]{"/a", "/b", "/a", "/c"}) {
        System.out.println(polite.text(site.address(path)) + ", zegar " + now[0]);
    }
}
System.out.println("żądań: " + requests.get()); // 3
// zegar: 0, 1000, 1000 (z pamięci), 2000`) },
    24: { prompt: 'Zbierz błędy JavaScriptu ze strony, zamiast przerywać na pierwszym. Strona ma dwa zepsute skrypty i jeden dobry.', hint: 'setThrowExceptionOnScriptError(false) i własny SilentJavaScriptErrorListener.', solution: imp(WC, HP, SJ, 'org.htmlunit.ScriptException', LI, AL) + main(`String html = """
        <p id='wynik'>nic</p>
        <script>brakujacaFunkcja();</script>
        <script>document.getElementById('wynik').textContent = 'dobry skrypt zadziałał';</script>
        <script>innaBrakujaca();</script>
        """;
List<String> errors = new ArrayList<>();
try (WebClient client = new WebClient()) {
    client.getOptions().setThrowExceptionOnScriptError(false);
    client.setJavaScriptErrorListener(new SilentJavaScriptErrorListener() {
        @Override
        public void scriptException(HtmlPage page, ScriptException error) {
            errors.add(error.getMessage().replaceAll(" \\\\(script in.*", ""));
        }
    });
    HtmlPage page = client.loadHtmlCodeIntoCurrentWindow(html);
    System.out.println(page.getElementById("wynik").getTextContent()); // dobry skrypt zadziałał
}
errors.forEach(System.out::println); // dwa razy ReferenceError
// We własnym teście ustaw odwrotnie: każdy błąd skryptu niech go zatrzyma.`) },
    25: { prompt: 'Pobierz tę samą stronę przez HttpClient i HtmlUnit. Listę produktów tworzy JavaScript. Kto ją zobaczy?', hint: 'HttpClient dostaje sam HTML ze skryptem w środku.', solution: imp(...S_IMP, 'net.URI', 'net.http.HttpClient', 'net.http.HttpRequest', 'net.http.HttpResponse') + SERWER + main(`String text = """
        <ul id="lista"></ul>
        <script>
          ["buty", "czapka", "szalik"].forEach(function (name) {
            var item = document.createElement("li");
            item.textContent = name;
            document.getElementById("lista").appendChild(item);
          });
        </script>
        """;
try (Site site = new Site(exchange -> html(exchange, 200, text)); WebClient client = client(true)) {
    HttpRequest request = HttpRequest.newBuilder(URI.create(site.address("/"))).build();
    String raw = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body();
    System.out.println("HttpClient widzi <li>: " + raw.contains("<li>")); // false
    HtmlPage page = client.getPage(site.address("/"));
    System.out.println("HtmlUnit widzi: " + page.querySelectorAll("li").size() + " elementy"); // 3 elementy
}`) },
    26: { prompt: 'Zamień teksty cen ze strony na BigDecimal: „1 299,00 zł”, „49,90 zł”, „od 15 zł”, „zapytaj o cenę”. Spacja w tysiącach bywa twarda (&nbsp;).', hint: 'Usuń wszystko poza cyframi i przecinkiem. Brak cyfr to brak ceny.', solution: imp(WC, HP, DN, BD, 'util.Optional') + `static Optional<BigDecimal> price(String text) {
    String digits = text.replaceAll("[^0-9,]", "").replace(',', '.');
    return digits.matches("\\\\d+(\\\\.\\\\d{1,2})?") ? Optional.of(new BigDecimal(digits)) : Optional.empty();
}

` + main(`String html = "<b class='cena'>1&nbsp;299,00 zł</b><b class='cena'>49,90 zł</b><b class='cena'>od 15 zł</b><b class='cena'>zapytaj o cenę</b>";
try (WebClient client = new WebClient()) {
    HtmlPage page = client.loadHtmlCodeIntoCurrentWindow(html);
    for (DomNode node : page.querySelectorAll(".cena")) {
        System.out.println(price(node.asNormalizedText()).map(p -> p + " PLN").orElse("brak ceny"));
    }
}
// 1299.00 PLN, 49.90 PLN, 15 PLN, brak ceny. Uwaga: „od 15 zł” to cena najniższa, zapisz to osobno.`) },
    27: { prompt: 'Przycisk „Usuń” pyta confirm(). Sprawdź oba wybory: po „Anuluj” produkt zostaje, po „OK” znika. Zapisz też treść pytania.', hint: 'setConfirmHandler((page, message) -> true lub false).', solution: imp(WC, HP, LI, AL, 'org.htmlunit.html.HtmlButton') + main(`String html = """
        <p id="produkt">buty</p>
        <button id="usun" onclick="if (confirm('Na pewno usunąć?')) { document.getElementById('produkt').textContent = ''; }">Usuń</button>
        """;
for (boolean answer : new boolean[]{false, true}) {
    List<String> questions = new ArrayList<>();
    try (WebClient client = new WebClient()) {
        client.setConfirmHandler((page, message) -> {
            questions.add(message);
            return answer;
        });
        HtmlPage page = client.loadHtmlCodeIntoCurrentWindow(html);
        HtmlButton button = page.getHtmlElementById("usun");
        button.click();
        System.out.println(questions + " " + (answer ? "OK" : "Anuluj") + ": ["
                + page.getElementById("produkt").getTextContent() + "]");
    }
}
// Anuluj: [buty], OK: []`) },
    28: { prompt: 'Napisz strażnika ceny: zapamiętuje ostatnią cenę i mówi „taniej”, „drożej”, „bez zmian” albo „nie widzę ceny”. Pokaż pięć kolejnych pobrań.', hint: 'Brak ceny nie może nadpisać ostatniej znanej wartości.', solution: imp(...S_IMP, DN) + SERWER + `static class PriceWatch {
    private Integer last;

    String check(HtmlPage page) {
        DomNode node = page.querySelector("#cena");
        if (node == null) return "nie widzę ceny"; // last zostaje
        int price = Integer.parseInt(node.asNormalizedText().replaceAll("\\\\D", ""));
        String result = last == null ? "pierwsza cena" : price < last ? "taniej" : price > last ? "drożej" : "bez zmian";
        last = price;
        return result + ": " + price;
    }
}

` + main(`String[] bodies = {"<b id='cena'>200 zł</b>", "<b id='cena'>200 zł</b>", "<p>przerwa techniczna</p>", "<b id='cena'>150 zł</b>", "<b id='cena'>180 zł</b>"};
int[] day = {0};
try (Site site = new Site(exchange -> html(exchange, 200, bodies[day[0]])); WebClient client = client(false)) {
    PriceWatch watch = new PriceWatch();
    for (; day[0] < bodies.length; day[0]++) {
        System.out.println(watch.check(client.getPage(site.address("/"))));
    }
}
// pierwsza cena: 200, bez zmian: 200, nie widzę ceny, taniej: 150, drożej: 180`) },
    29: { prompt: 'Formularz sprawdza wiek tylko w JavaScripcie. Pokaż, że po jego wyłączeniu serwer dostaje −5. Dodaj sprawdzenie po stronie serwera.', hint: 'onsubmit="return …" działa tylko z JavaScriptem. Ten sam formularz wyślij dwoma klientami.', solution: imp(...S_IMP, HF) + SERWER + `static String send(boolean javaScript, Site site) throws IOException {
    try (WebClient client = client(javaScript)) {
        HtmlPage page = client.getPage(site.address("/"));
        HtmlForm form = page.getFormByName("osoba");
        form.getInputByName("wiek").type("-5");
        HtmlPage next = form.getInputByValue("Zapisz").click();
        return next.querySelector("#stan").asNormalizedText();
    }
}

` + main(`String form = """
        <p id="stan">formularz</p>
        <form name="osoba" action="/zapis" method="post" onsubmit="return document.osoba.wiek.value > 0;">
          <input name="wiek"> <input type="submit" value="Zapisz">
        </form>
        """;
boolean[] serverChecks = {false};
try (Site site = new Site(exchange -> {
    String sent = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    if (sent.isEmpty()) html(exchange, 200, form);
    else if (serverChecks[0] && !sent.matches("wiek=\\\\d{1,3}")) html(exchange, 200, "<p id='stan'>serwer odrzucił</p>");
    else html(exchange, 200, "<p id='stan'>zapisano " + sent + "</p>");
})) {
    System.out.println("z JavaScriptem: " + send(true, site)); // formularz (nic nie wysłano)
    System.out.println("bez JavaScriptu: " + send(false, site)); // zapisano wiek=-5
    serverChecks[0] = true;
    System.out.println("po poprawce: " + send(false, site)); // serwer odrzucił
}`) },
    30: { prompt: 'Zrób pełny raport ze sklepu: przejdź przez listę, wejdź na stronę każdego produktu, zbierz nazwę, cenę i dostępność. Zepsuta strona produktu ma trafić na listę problemów.', hint: 'Najpierw zbierz adresy z listy, potem otwieraj. Każdy produkt w osobnym try.', solution: imp(...S_IMP, HA, DN, FE, LI, AL, MAP, BD) + SERWER + `record Product(String name, BigDecimal price, boolean available) { }

static String text(HtmlPage page, String selector) {
    DomNode node = page.querySelector(selector);
    if (node == null) throw new IllegalStateException("brak " + selector);
    return node.asNormalizedText();
}

static Product read(HtmlPage page) {
    BigDecimal price = new BigDecimal(text(page, ".cena").replaceAll("[^0-9,]", "").replace(',', '.'));
    return new Product(text(page, "h1"), price, !text(page, ".stan").equals("brak"));
}

` + main(`Map<String, String> pages = Map.of(
        "/", "<a class='produkt' href='/1'>1</a><a class='produkt' href='/2'>2</a><a class='produkt' href='/3'>3</a><a class='produkt' href='/4'>4</a><a href='/regulamin'>Regulamin</a>",
        "/1", "<h1>Buty</h1><b class='cena'>199,90 zł</b><i class='stan'>jest</i>",
        "/2", "<h1>Czapka</h1><i class='stan'>jest</i>",
        "/4", "<h1>Szalik</h1><b class='cena'>25,50 zł</b><i class='stan'>brak</i>");
List<Product> products = new ArrayList<>();
List<String> problems = new ArrayList<>();
try (Site site = new Site(exchange -> {
    String text = pages.get(exchange.getRequestURI().getPath());
    html(exchange, text == null ? 404 : 200, text == null ? "nie ma" : text);
}); WebClient client = client(false)) {
    HtmlPage list = client.getPage(site.address("/"));
    List<String> links = new ArrayList<>();
    for (DomNode node : list.querySelectorAll("a.produkt")) links.add(((HtmlAnchor) node).getHrefAttribute());
    for (String link : links) {
        try {
            products.add(read(client.getPage(site.address(link))));
        } catch (FailingHttpStatusCodeException e) {
            problems.add(link + ": kod " + e.getStatusCode());
        } catch (IllegalStateException e) {
            problems.add(link + ": " + e.getMessage());
        }
    }
}
products.forEach(System.out::println); // Buty 199.90, Szalik 25.50
System.out.println("dostępne: " + products.stream().filter(Product::available).count()); // 1
System.out.println("problemy: " + problems); // [/2: brak .cena, /3: kod 404]`) },
  },
  quiz: {
    1: Q('A', 'Czym jest HtmlUnit?', ['Przeglądarką bez okna, sterowaną z Javy', 'Edytorem stron HTML', 'Serwerem stron', 'Wtyczką do Chrome, która zapisuje kliknięcia'], 'Otwiera strony, wypełnia formularze i klika, ale niczego nie rysuje.'),
    2: Q('B', 'Co HtmlUnit daje ponad zwykły HttpClient?', ['Szybsze łącze', 'Gotowe elementy strony i klikanie', 'Dostęp do stron za hasłem bez hasła', 'Tłumaczenie treści strony na język polski'], 'HttpClient oddaje sam tekst. Szukanie w nim linków i pól byłoby po Twojej stronie.'),
    3: Q('A', 'Czemu WebClient tworzyć w try (…)?', ['Zamknie okna, wątki i połączenia', 'Przyspieszy pobieranie', 'Pominie błędy strony', 'Bez tego kod w ogóle nie da się skompilować'], 'Skrypty strony mogą działać w tle. Bez close() zostaną w Twoim programie.'),
    4: Q('C', 'Czytasz zwykły HTML. Po co wyłączyć CSS i JavaScript?', ['Bo są zabronione', 'Bo psują polskie znaki', 'Żeby było szybciej i bez błędów skryptów', 'Żeby serwer nie wiedział o Twoim programie'], 'HtmlUnit nie pobiera wtedy i nie uruchamia dodatkowych plików.'),
    5: Q('B', 'Po co setTimeout(5000) w WebClient?', ['Żeby robić przerwy', 'Żeby nie czekać na serwer 90 sekund', 'Żeby strona wygasła', 'Żeby JavaScript działał dokładnie pięć sekund'], 'Tyle wynosi domyślny limit. Wartość 0 oznacza czekanie bez końca.'),
    6: Q('A', 'Do czego jest domena example.com?', ['Do przykładów w dokumentacji', 'Do sprzedaży', 'Do poczty firmowej', 'Do przechowywania kopii wszystkich stron świata'], 'Jest na to zarezerwowana. Jej strona prosi, by nie opierać na niej testów, więc w nich użyj lokalnego serwera.'),
    7: Q('D', 'Co zwraca page.getAnchors()?', ['Tylko linki do innych domen', 'Pierwszy link', 'Adresy jako teksty', 'Listę wszystkich znaczników <a>'], 'Także tych bez href. Taki daje pusty tekst w getHrefAttribute().'),
    8: Q('B', 'Co wypisze:', ['http://localhost/koszyk', '/koszyk', 'Koszyk', 'null'], 'getHrefAttribute() oddaje dokładnie to, co wpisano w HTML. Pełny adres daje getFullyQualifiedUrl().', S("<a href='/koszyk'>Koszyk</a>", 'System.out.println(page.getAnchors().get(0).getHrefAttribute());')),
    9: Q('D', 'Skrypt codziennie czyta cudzą stronę. Na co musi być gotowy?', ['Na nic, strony są stałe', 'Tylko na zmianę kolorów', 'Tylko na brak internetu', 'Na brak strony, zmianę układu i wolny serwer'], 'Powiedz jasno, czego zabrakło, zamiast zapisywać puste dane.'),
    10: Q('A', 'Czego HtmlUnit nie zrobi?', ['Zrzutu ekranu strony', 'Kliknięcia linku', 'Wysłania formularza', 'Zapamiętania ciasteczek między stronami'], 'Nie rysuje strony, więc nie ma czego sfotografować. Do tego jest Playwright lub Selenium.'),
    11: Q('D', 'Co wypisze:', ['Buty', 'title', 'null', 'Sklep'], 'getTitleText() czyta element <title>, a nie nagłówek <h1>.', S('<title>Sklep</title><h1>Buty</h1>', 'System.out.println(page.getTitleText());')),
    12: Q('B', 'Na czym polega web scraping?', ['Na łamaniu haseł', 'Na odczytywaniu danych ze stron programem', 'Na projektowaniu stron', 'Na usuwaniu starych stron z serwera'], 'Jeśli serwis ma API, jest ono pewniejsze i prostsze.'),
    13: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'querySelector() zwraca null, gdy nic nie pasuje, więc porównanie „różne od null” daje fałsz.', S('<p>Hej</p>', 'System.out.println(page.querySelector(".cena") != null);')),
    14: Q('A', 'Co wypisze:', ['2', '1', '0', '3'], 'Selektor „li” pasuje do obu punktów listy.', S('<ul><li>a</li><li>b</li></ul>', 'System.out.println(page.querySelectorAll("li").size());')),
    15: Q('D', 'Serwer milczy dłużej, niż pozwala setTimeout(). Co się stanie?', ['getPage() zwróci null', 'Strona będzie pusta', 'Klient poprosi jeszcze raz, już bez limitu', 'SocketTimeoutException'], 'To podklasa IOException. Złap ją i pokaż zwykły komunikat.'),
    16: Q('B', 'getPage() dostało kod 404. Co się stanie domyślnie?', ['Zwróci null', 'FailingHttpStatusCodeException', 'Otworzy stronę główną', 'Zwróci stronę z pustym tytułem i bez treści'], 'Wyłączysz to przez setThrowExceptionOnFailingStatusCode(false). Kod sprawdzaj wtedy sam.'),
    17: Q('D', 'Adres zwraca JSON. Co da getPage()?', ['HtmlPage z tekstem', 'null', 'JsonPage', 'UnexpectedPage'], 'Rzutowanie na HtmlPage skończy się ClassCastException. Do JSON lepszy jest HttpClient.'),
    18: Q('C', 'Co wypisze:', ['Cena:   20 zł', 'Cena:', 'Cena: 20 zł', '20 zł'], 'asNormalizedText() skleja wiele spacji w jedną, jak przeglądarka.', S('<p>Cena:   <b>20 zł</b></p>', 'System.out.println(page.querySelector("p").asNormalizedText());')),
    19: Q('C', 'Co wypisze:', ['jawne ukryte', 'ukryte', 'jawne', 'pusty tekst'], 'asNormalizedText() pomija elementy ukryte stylem.', S("<span>jawne</span> <span style='display:none'>ukryte</span>", 'System.out.println(page.asNormalizedText());')),
    20: Q('B', 'Link ma href="buty/7", a strona to http://sklep.pl/lista/. Pełny adres?', ['http://sklep.pl/buty/7', 'http://sklep.pl/lista/buty/7', 'http://buty/7', 'http://sklep.pl/lista?buty=7'], 'Adres bez ukośnika na początku liczy się od bieżącego folderu.'),
    21: Q('D', 'Co wypisze:', ['http://a.pl/', 'about:blank', 'null', 'wyjątek'], 'Bez http:// to nie jest adres, więc dostajesz MalformedURLException.', M('try {\n    client.getPage("sklep.pl");\n    System.out.println("http://a.pl/");\n} catch (java.net.MalformedURLException e) {\n    System.out.println("wyjątek");\n}')),
    22: Q('C', 'Wyłączyłeś wyjątki dla kodów. Jak sprawdzić, czy strona działa?', ['page != null', 'page.getTitleText()', 'page.getWebResponse().getStatusCode()', 'client.getOptions().getTimeout() == 200'], 'Strona błędu też jest stroną HTML i ma tytuł.'),
    23: Q('B', 'Co wypisze:', ['5000', '90000', '0', '30000'], 'Domyślny limit to 90 sekund. Zwykle warto go skrócić.', M('System.out.println(client.getOptions().getTimeout());')),
    24: Q('D', 'Co wypisze:', ['false', 'null', 'off', 'true'], 'JavaScript jest domyślnie włączony, tak jak w zwykłej przeglądarce.', M('System.out.println(client.getOptions().isJavaScriptEnabled());')),
    25: Q('B', 'Co wypisze:', ['1+2', '3', 'liczę', 'null'], 'Skrypt strony został wykonany i podmienił tekst.', S("<p id='w'>liczę</p><script>document.getElementById('w').textContent = 1 + 2;</script>", 'System.out.println(page.getElementById("w").getTextContent());')),
    26: Q('A', 'Co wypisze:', ['liczę', '3', 'pusty tekst', 'wyjątek'], 'JavaScript wyłączono, więc został tekst z HTML.', S("<p id='w'>liczę</p><script>document.getElementById('w').textContent = 1 + 2;</script>", 'System.out.println(page.getElementById("w").getTextContent());', 'client.getOptions().setJavaScriptEnabled(false);')),
    27: Q('D', 'getPage() wróciło, a w miejscu ceny jest „czekaj…”. Czemu?', ['Cena jest tajna', 'Serwer nie zna ceny', 'HtmlUnit nie czyta cyfr', 'Skrypt dopiero pobiera cenę w tle'], 'Użyj waitForBackgroundJavaScript(3000) i odczytaj element jeszcze raz.'),
    28: Q('D', 'Czy waitForBackgroundJavaScript(3000) zawsze czeka 3 sekundy?', ['Tak, dokładnie', 'Nie, zawsze minutę', 'Tak, ale tylko raz', 'Nie, kończy wcześniej, gdy skrypty skończą'], '3000 to najdłuższy czas. Zwracana liczba mówi, ile skryptów jeszcze działa.'),
    29: Q('B', 'Czemu nie Thread.sleep(3000) zamiast waitForBackgroundJavaScript()?', ['sleep() zamyka stronę', 'Zawsze tracisz całe 3 sekundy', 'sleep() wyłącza sieć', 'sleep() przerywa skrypty strony i je usuwa'], 'Przy stu testach to pięć minut. A gdy dane przyjdą po 4 s, i tak się nie uda.'),
    30: Q('D', 'Strona napisana w React pokazuje w HtmlUnit pustą treść. Co zrobić?', ['Dodać disconnect()', 'Zwiększyć limit do godziny', 'Wyłączyć JavaScript', 'Użyć Playwright lub Selenium'], 'HtmlUnit nie zna wielu nowych części JavaScriptu. Tamte sterują prawdziwą przeglądarką.'),
    31: Q('D', 'Na stronie jest błąd JavaScriptu. Co domyślnie zrobi getPage()?', ['Naprawi go', 'Zapisze w pliku', 'Zwróci stronę bez skryptów', 'Rzuci ScriptException'], 'Dla cudzej strony ustaw setThrowExceptionOnScriptError(false). We własnym teście zostaw.'),
    32: Q('B', 'Co wypisze:', ['tekst', 'błąd skryptu', 'null', 'brak()'], 'Na stronie nie ma funkcji brak(), a wyjątki skryptów są domyślnie włączone.', S('<p>tekst</p><script>brak();</script>', 'System.out.println(page.asNormalizedText());', '').replace('        }\n    }\n}', '        } catch (ScriptException e) {\n            System.out.println("błąd skryptu");\n        }\n    }\n}').replace('try (WebClient client = new WebClient()) {\n', 'try (WebClient client = new WebClient()) {\n            client.setJavaScriptErrorListener(new org.htmlunit.javascript.SilentJavaScriptErrorListener());\n')),
    33: Q('B', 'Testujesz własny sklep. Czy wyłączać wyjątki skryptów?', ['Tak, żeby test był zielony', 'Nie, błąd skryptu to coś, co chcesz wykryć', 'Tak, bo skrypty są zbędne', 'Obojętnie, bo HtmlUnit pomija wszystkie skrypty'], 'Chyba że skrypt działa w Chrome, a nie działa tylko w HtmlUnit.'),
    34: Q('B', 'Co zwraca click() na przycisku formularza?', ['true', 'Następną stronę', 'Kod odpowiedzi', 'Nic, bo zmienia się dotychczasowa zmienna page'], 'Zapisz wynik w nowej zmiennej. Stara nadal wskazuje formularz.'),
    35: Q('B', 'Po click() sprawdzasz page.getTitleText() i widzisz stary tytuł. Czemu?', ['Tytuł zmienia się po godzinie', 'page to poprzednia strona', 'click() nie zadziałał', 'Serwer nie wysłał nagłówka z tytułem strony'], 'Użyj wartości zwróconej przez click().'),
    36: Q('C', 'Jak wpisać tekst w pole „user”?', ['page.type("ala")', 'form.user = "ala"', 'form.getInputByName("user").type("ala")', 'client.getPage("user=ala") po otwarciu strony'], 'type() udaje pisanie na klawiaturze, więc uruchomi też skrypty pola.'),
    37: Q('A', 'Co wypisze:', ['ala', 'user', 'null', 'pusty tekst'], 'Wpisany tekst jest teraz wartością pola.', S("<form name='f'><input name='user'></form>", 'HtmlInput user = page.getFormByName("f").getInputByName("user");\nuser.type("ala");\nSystem.out.println(user.getValue());')),
    38: Q('D', 'Co wypisze:', ['null', 'f', 'pusta lista', 'nie ma'], 'getFormByName() rzuca wyjątek, w odróżnieniu od querySelector(), które daje null.', S('<p>Hej</p>', 'try {\n    System.out.println(page.getFormByName("f"));\n} catch (ElementNotFoundException e) {\n    System.out.println("nie ma");\n}')),
    39: Q('A', 'Pole wyboru „zgoda” jest niezaznaczone. Co dostanie serwer?', ['Nic o tym polu', 'zgoda=false', 'zgoda=null', 'zgoda=0, a po zaznaczeniu zgoda=1'], 'Tak działają formularze HTML. Brak pola znaczy „nie zaznaczono”.'),
    40: Q('B', 'Formularz ma ukryte pole csrf. Czemu lepiej kliknąć niż wysłać POST samemu?', ['Bo POST jest zabroniony', 'Bo kliknięcie dołączy też to pole', 'Bo ukryte pole jest puste', 'Bo HttpClient nie obsługuje żadnych formularzy'], 'Bez poprawnej wartości serwer odrzuci żądanie jako podejrzane.'),
    41: Q('B', 'Formularz sprawdza dane tylko w JavaScripcie. Co jest źle?', ['Nic', 'Wystarczy go wyłączyć, by to ominąć', 'JavaScript nie zna liczb', 'Użytkownik zobaczy błąd dopiero następnego dnia'], 'Sprawdzaj też na serwerze. Skrypt służy wygodzie, a nie bezpieczeństwu.'),
    42: Q('C', 'Jak HtmlUnit traktuje ciasteczka?', ['Pomija je', 'Zapisuje w Chrome', 'Pamięta je w danym WebClient', 'Wysyła je do wszystkich otwieranych domen'], 'Po zalogowaniu następne strony widzą Cię jako zalogowanego. Nowy klient zaczyna od zera.'),
    43: Q('D', 'Test ma zacząć jako niezalogowany użytkownik. Co zrobić?', ['Zmienić hasło', 'Odświeżyć stronę', 'Ustawić limit 0', 'Użyć nowego WebClient'], 'Albo wywołać clearCookies(). Testy nie powinny zależeć od siebie.'),
    44: Q('C', 'Co wypisze:', ['1', '2', '0', 'null'], 'Świeży klient nie ma żadnych ciasteczek.', M('System.out.println(client.getCookieManager().getCookies().size());')),
    45: Q('A', 'Który sposób znalezienia ceny przetrwa zmianę wyglądu?', ['[data-test=price]', '/html/body/div[3]/span[1]', 'Drugi element <b>', 'Tekst od znaku 1500 do znaku 1510'], 'Taki atrybut dodaje się właśnie dla testów i nikt go nie ruszy przy zmianie układu.'),
    46: Q('C', 'Ścieżka /html/body/div[3]/span[1] przestała działać. Co się pewnie stało?', ['Zmieniono domenę', 'Java zmieniła XPath', 'Na stronie doszedł jeden <div>', 'Przeglądarka zaczęła liczyć elementy od zera'], 'Np. baner na górze. Szukaj po id, klasie albo atrybucie.'),
    47: Q('A', 'Co wypisze:', ['199', 'cena', 'null', 'b'], 'Selektor #cena znajduje element po identyfikatorze.', S("<p>Buty <b id='cena'>199</b></p>", 'System.out.println(page.querySelector("#cena").getTextContent());')),
    48: Q('D', 'Co wypisze:', ['nowe', 'a', '2', 'b'], 'p.nowe to akapit z klasą „nowe”, a taki jest tylko drugi.', S("<p>a</p><p class='nowe'>b</p>", 'System.out.println(page.querySelector("p.nowe").getTextContent());')),
    49: Q('B', '„1 299,00 zł” ma trafić do BigDecimal. Co najpierw?', ['parseDouble()', 'Usunąć spacje i „zł”, a przecinek zamienić na kropkę', 'Dodać cudzysłowy', 'Zamienić wszystkie cyfry na słowa i z powrotem'], 'Spacja w tysiącach bywa twarda (kod 160), więc usuwaj wszystko poza cyframi i przecinkiem.'),
    50: Q('D', 'Co wypisze:', ['wyjątek', '1299', '1 299.00', '1299.00'], 'Zostały cyfry i przecinek, a przecinek zmieniono na kropkę.', 'public class Main {\n    public static void main(String[] args) {\n        String text = "1\\u00a0299,00 zł";\n        System.out.println(text.replaceAll("[^0-9,]", "").replace(\',\', \'.\'));\n    }\n}'),
    51: Q('C', 'Skrypt nie znalazł ceny i zapisał 0 zł. Co jest źle?', ['Zero nie jest liczbą', 'Baza nie przyjmie zera', 'Brak danych udaje prawdziwą cenę', 'Cena powinna zostać zapisana jako tekst „zero”'], 'Zgłoś problem i zostaw ostatnią znaną wartość.'),
    52: Q('C', 'Od czego zacząć, gdy potrzebujesz danych z serwisu?', ['Od pętli po stronach', 'Od wielu wątków', 'Od sprawdzenia, czy ma API', 'Od ukrycia, że żądania wysyła program'], 'API ma stałą budowę, opis i zasady użycia.'),
    53: Q('C', 'Czym jest robots.txt?', ['Listą haseł robotów', 'Programem antywirusowym', 'Prośbą, których adresów programy mają nie odwiedzać', 'Zabezpieczeniem, które technicznie blokuje roboty'], 'To umowa, a nie blokada. Uczciwy program jej przestrzega.'),
    54: Q('A', 'Ile żądań wysyłać do małego cudzego serwisu?', ['Mało, z przerwami, np. jedno na sekundę', 'Tyle, ile wytrzyma łącze', 'Sto naraz, byle krótko', 'Po jednym z każdego rdzenia procesora jednocześnie'], 'Zbyt szybki skrypt może wyłączyć stronę zwykłym ludziom i skończyć się blokadą.'),
    55: Q('D', 'Pobierasz publiczne profile osób do bazy. Na co uważać?', ['Tylko na rozmiar bazy', 'Na kolor zdjęć', 'Na nic, bo są publiczne', 'Na RODO: potrzebna jest podstawa prawna'], '„Publiczne” nie znaczy „wolno dowolnie zbierać”. Sprawdź też regulamin.'),
    56: Q('C', 'Strona pokazuje CAPTCHA. Co to dla Ciebie znaczy?', ['Trzeba szybciej klikać', 'To błąd HtmlUnit', 'Właściciel nie chce tu programów', 'Trzeba wyłączyć JavaScript i spróbować ponownie'], 'Nie obchodź jej. Zapytaj o API albo zgodę.'),
    57: Q('C', 'Jak uczciwie przedstawić swój program?', ['Udawać zwykłego użytkownika', 'Usunąć User-Agent', 'Podać nazwę i kontakt w User-Agent', 'Zmieniać nazwę programu przy każdym żądaniu'], 'Administrator napisze do Ciebie, zanim zablokuje adres. HtmlUnit domyślnie podaje się za Chrome.'),
    58: Q('C', 'Cennik zmienia się raz dziennie, a testujesz swój skrypt 50 razy. Co zrobić?', ['Pobrać go 50 razy', 'Użyć 50 klientów', 'Zapisać kopię strony i czytać z niej', 'Poprosić serwis o częstsze zmienianie cennika'], 'Nie obciążasz serwisu, a wynik jest za każdym razem taki sam.'),
    59: Q('B', 'Jak wczytać HTML z tekstu, bez sieci?', ['client.getPage(html)', 'client.loadHtmlCodeIntoCurrentWindow(html)', 'new HtmlPage(html)', 'client.getOptions().setHtml(html), a potem getPage()'], 'Świetne do testów własnego kodu, który czyta stronę.'),
    60: Q('C', 'Co wypisze:', ['1', 'wyjątek', '2', '0'], 'HTML pozwala nie zamykać <li>. HtmlUnit domyka je jak przeglądarka.', S('<ul><li>a<li>b</ul>', 'System.out.println(page.querySelectorAll("li").size());')),
    61: Q('C', 'Czemu nie szukać danych w HTML wyrażeniem regularnym?', ['Regex nie zna znaku <', 'HTML jest zaszyfrowany', 'Zmiana kolejności atrybutów je psuje', 'Wyrażenia regularne działają tylko na liczbach'], 'Drzewo elementów nie zależy od odstępów, cudzysłowów ani kolejności.'),
    62: Q('A', 'Potrzebujesz tylko odczytać tytuły ze statycznej strony. Co jest lżejsze od HtmlUnit?', ['jsoup', 'Playwright', 'Selenium', 'Własna przeglądarka napisana w JavaFX'], 'Czyta HTML i ma podobne selektory, ale nie uruchamia skryptów i nie klika.'),
    63: Q('C', 'Kiedy HtmlUnit wygrywa z Playwright?', ['Przy stronach w React', 'Przy zrzutach ekranu', 'Przy prostych stronach z serwera, gdy liczy się szybkość', 'Przy sprawdzaniu wyglądu w trzech przeglądarkach'], 'Nie uruchamia Chrome, więc test trwa ułamek sekundy.'),
    64: Q('A', 'Test w HtmlUnit przechodzi, a w Chrome przycisku nie widać. Czy to możliwe?', ['Tak, HtmlUnit nie sprawdza wyglądu', 'Nie, oba liczą to samo', 'Nie, bo HtmlUnit używa silnika Chrome', 'Tylko wtedy, gdy przycisk ma polską nazwę'], 'Np. inny element go zasłania. Najważniejsze ścieżki sprawdź też w prawdziwej przeglądarce.'),
    65: Q('A', 'Link „Następna” znika na ostatniej stronie. Jak go szukać?', ['Przejrzeć getAnchors() i dostać Optional', 'getAnchorByText() bez try', 'Kliknąć i czekać na wyjątek serwera', 'Założyć, że stron jest zawsze dokładnie dziesięć'], 'getAnchorByText() rzuca wyjątek, a tu brak linku to normalny koniec.'),
    66: Q('C', 'Robot chodzi po linkach /a → /b → /a bez końca. Czego zabrakło?', ['Dłuższego limitu czasu', 'Drugiego wątku', 'Zbioru odwiedzonych adresów', 'Wyłączenia ciasteczek przed każdą nową stroną'], 'Dodaj też limit liczby stron. Kalendarz „następny miesiąc” potrafi nie mieć końca.'),
    67: Q('D', 'Sprawdzasz martwe linki. Czemu nie wchodzić na obce domeny w głąb?', ['Obce strony nie mają linków', 'HtmlUnit na to nie pozwala', 'Obce linki zawsze działają', 'Zaczniesz przeglądać cały internet'], 'Obcy link sprawdź jednym żądaniem, ale nie zbieraj linków z tamtej strony.'),
    68: Q('C', 'Robot sprawdzający linki klika też „Usuń konto”. Jak do tego doszło?', ['HtmlUnit klika losowo', 'Link był czerwony', 'Usuwanie jest zwykłym linkiem GET', 'Robot dostał hasło administratora od przeglądarki'], 'Zmiany powinny wymagać POST. Testuj na koncie i danych próbnych.'),
    69: Q('D', 'Co wypisze:', ['true', 'Koszyk', 'null', '1'], 'Tylko jeden link ma tekst „Koszyk”.', S("<a href='/k'>Koszyk</a><a href='/b'>Buty</a>", 'System.out.println(page.getAnchors().stream()\n        .filter(a -> a.asNormalizedText().equals("Koszyk")).count());')),
    70: Q('A', 'Strona woła alert("Zapisano"). Jak to sprawdzić w teście?', ['setAlertHandler() i zapis komunikatu do listy', 'Zrobić zrzut ekranu', 'Szukać alertu w tytule', 'Nie da się, bo okienka są poza stroną HTML'], 'Podobnie setConfirmHandler() odpowie za użytkownika „OK” albo „Anuluj”.'),
    71: Q('C', 'Co wypisze:', ['[]', 'null', '[Hej]', 'Hej!'], 'Obsługa alertu dopisała jego treść do listy.', S("<script>alert('Hej');</script>", 'System.out.println(messages);', 'List<String> messages = new ArrayList<>();\nclient.setAlertHandler((p, message) -> messages.add(message));')),
    72: Q('C', 'Jak odczytać tabelę z ceną w drugiej kolumnie?', ['page.getColumn(2)', 'split(" ") na całej stronie', 'HtmlTable: wiersze, a w nich komórki', 'getTextContent() całej tabeli i liczenie znaków'], 'getRows() i getCells(). Sprawdź liczbę komórek, bo wiersz może być niepełny.'),
    73: Q('B', 'Co wypisze:', ['buty', '20', 'Cena', 'null'], 'Wiersze i komórki liczą się od zera: wiersz 1, komórka 1.', S("<table id='t'><tr><th>Nazwa</th><th>Cena</th></tr><tr><td>buty</td><td>20</td></tr></table>", 'HtmlTable table = page.getHtmlElementById("t");\nSystem.out.println(table.getCellAt(1, 1).asNormalizedText());')),
    74: Q('A', 'Strona ma 200 linków produktów. Jedna strona produktu jest zepsuta. Co powinien zrobić skrypt?', ['Zapisać problem i iść dalej', 'Przerwać całość', 'Zacząć od początku', 'Usunąć ten produkt ze sklepu, bo nie działa'], 'Osobny try dla każdego produktu. Na końcu pokaż listę problemów.'),
    75: Q('A', 'Skrypt zebrał dziś 0 produktów zamiast 200. Co zrobić z wczorajszymi danymi?', ['Zostawić i zgłosić alarm', 'Usunąć, bo sklep jest pusty', 'Nadpisać zerami', 'Podzielić wczorajsze dane przez liczbę dni'], 'Prawie na pewno zmienił się układ strony, a nie oferta.'),
    76: Q('D', 'Jak przetestować własny kod czytający stronę?', ['Tylko na prawdziwej stronie', 'Wyłącznie ręcznie', 'Nie da się', 'Na zapisanym HTML i lokalnym serwerze'], 'Osobno raz dziennie sprawdź, czy prawdziwa strona nadal ma ten sam układ.'),
    77: Q('C', 'getElementById("x") a getHtmlElementById("x"), gdy elementu nie ma?', ['Oba dają null', 'Oba rzucają wyjątek', 'Pierwsza daje null, druga rzuca wyjątek', 'Pierwsza czeka na element, druga go tworzy'], 'Wybierz pierwszą, gdy brak jest normalny, a drugą, gdy oznacza błąd.'),
    78: Q('D', 'Co wypisze:', ['wyjątek', 'x', 'pusty tekst', 'null'], 'Na stronie nie ma elementu o takim id, a ta metoda nie rzuca wyjątku.', S('<p>Hej</p>', 'System.out.println(page.getElementById("x"));')),
    79: Q('B', 'Strona przekierowała na /login. Jak to zauważyć?', ['Po liczbie linków', 'Po page.getUrl()', 'Po wyjątku', 'Po zmianie adresu w pierwotnym napisie String'], 'Przekierowania dzieją się same, a kod końcowy to zwykle 200.'),
    80: Q('C', 'Skrypt zbiera „produkty”, a w bazie są napisy „Zaloguj się”. Co się stało?', ['Produkt tak się nazywa', 'Baza zamieniła teksty', 'Sesja wygasła i otwiera się logowanie', 'HtmlUnit przetłumaczył nazwy wszystkich produktów'], 'Po otwarciu sprawdź adres lub element, który jest tylko na właściwej stronie.'),
    81: Q('B', 'Hasło do konta testowego w kodzie testu. Gdzie je przenieść?', ['Do nazwy klasy', 'Do zmiennej środowiska', 'Do komentarza', 'Do adresu strony, żeby test był krótszy'], 'I użyj konta bez prawdziwych danych oraz uprawnień administratora.'),
    82: Q('A', 'Certyfikat strony testowej jest nieznany. Czy ustawić setUseInsecureSSL(true)?', ['Tylko dla własnej strony testowej', 'Zawsze, tak jest prościej', 'Tak, to włącza szyfrowanie', 'Tak, bo HtmlUnit nie obsługuje certyfikatów'], 'Wyłącza sprawdzanie, z kim się łączysz. Wobec prawdziwych stron to dziura.'),
    83: Q('B', 'Czemu nie dzielić jednego WebClient między wątki?', ['Bo jest za duży', 'Bo pamięta jedno okno, stronę i ciasteczka', 'Bo działa tylko w nocy', 'Bo każdy wątek ma inną wersję JavaScriptu'], 'Dwa wątki przełączałyby sobie strony. Daj każdemu własny obiekt.'),
    84: Q('C', 'W jakiej sytuacji setCssEnabled(false) zmieni wynik asNormalizedText()?', ['Nigdy', 'Gdy strona ma obrazki', 'Gdy strona ukrywa coś stylem', 'Gdy tekst zawiera polskie znaki lub cyfry'], 'Bez CSS klient może nie wiedzieć, że element jest ukryty.'),
    85: Q('B', 'Co HtmlUnit wysyła domyślnie jako User-Agent?', ['HtmlUnit/4.4', 'Nazwę jak w Chrome', 'Nic', 'Imię użytkownika zalogowanego w systemie Windows'], 'Dzięki temu strony odpowiadają jak przeglądarce. W cudzych serwisach podaj własną nazwę.'),
    86: Q('D', 'Nowa strona w teście daje „fetch is not defined”. Co to znaczy?', ['Brak internetu', 'Literówka w Javie', 'Serwer blokuje test', 'Ta wersja HtmlUnit nie zna funkcji fetch'], 'W Chrome strona działa. Spróbuj nowszego HtmlUnit albo użyj Playwright.'),
    87: Q('A', 'Co najlepiej sprawdzać testem przez przeglądarkę?', ['Kilka najważniejszych ścieżek, np. zakup', 'Każdą metodę klasy', 'Każdy możliwy wiek klienta', 'Wszystkie kombinacje pól we wszystkich formularzach'], 'Takie testy są wolniejsze i łatwiej się psują. Szczegóły sprawdzaj testami jednostkowymi.'),
    88: Q('A', 'Test raz przechodzi, raz nie. Strona dogrywa dane. Co poprawić?', ['Czekać na konkretny element', 'Powtarzać test do skutku', 'Usunąć sprawdzenie', 'Uruchamiać test tylko na szybszym komputerze'], 'Np. pętla: krótkie czekanie i sprawdzenie, najwyżej 5 sekund.'),
    89: Q('A', 'Co wypisze:', ['cz', 'pl', 'Czechy', 'null'], 'Serwer dostałby wartość z value, a nie napis widoczny na liście.', S("<select id='k'><option value='pl'>Polska</option><option value='cz'>Czechy</option></select>", 'HtmlSelect select = page.getHtmlElementById("k");\nselect.setSelectedAttribute("cz", true);\nSystem.out.println(select.getSelectedOptions().get(0).getValueAttribute());')),
    90: Q('A', 'Co wypisze:', ['true', 'false', 'on', 'null'], 'setChecked(true) zaznacza pole, jak kliknięcie użytkownika.', S("<input type='checkbox' id='z'>", 'HtmlCheckBoxInput box = page.getHtmlElementById("z");\nbox.setChecked(true);\nSystem.out.println(box.isChecked());')),
    91: Q('C', 'Strażnik co minutę sprawdza sklep. Kiedy wysłać alarm?', ['Po każdym sprawdzeniu', 'Raz w roku', 'Po kilku nieudanych próbach z rzędu', 'Gdy strona ładuje się szybciej niż wczoraj'], 'Pojedyncza nieudana próba bywa chwilowym kłopotem sieci.'),
    92: Q('A', 'Kod 200, a strona jest pusta. Czy strażnik powinien być zadowolony?', ['Nie, niech sprawdza też treść', 'Tak, 200 to sukces', 'Tak, o ile strona jest szybka', 'Tak, bo pusta strona nie zawiera żadnych błędów'], 'Szukaj np. tytułu, przycisku „Koszyk” i pola wyszukiwania.'),
    93: Q('B', 'Co wypisze:', ['b', 'usunięto', 'Usuń', 'null'], 'click() uruchomił skrypt z atrybutu onclick.', S("<p id='s'>jest</p><button id='b' onclick=\\\"document.getElementById('s').textContent='usunięto'\\\">Usuń</button>", 'HtmlButton button = page.getHtmlElementById("b");\nbutton.click();\nSystem.out.println(page.getElementById("s").getTextContent());')),
    94: Q('A', 'W Spring Boot testujesz formularz w Thymeleaf. Jak pomaga HtmlUnit?', ['Łączy się z MockMvc i klika bez prawdziwego serwera', 'Zastępuje bazę danych', 'Pisze szablony', 'Wysyła gotową aplikację na serwer produkcyjny'], 'Test wypełnia pola jak użytkownik i widzi literówki w nazwach pól formularza.'),
    95: Q('B', 'Pobierasz ceny konkurencji co godzinę. Regulamin tego zabrania. Co zrobić?', ['Zmieniać adres IP', 'Zapytać o zgodę albo zrezygnować', 'Pobierać nocą', 'Udawać robota znanej wyszukiwarki internetowej'], 'Ukrywanie się pogarsza sprawę. Poza regulaminem liczy się też prawo do baz danych.'),
    96: Q('D', 'Która kolejność jest dobra?', ['Odczyt, otwarcie, limit czasu', 'Kliknięcie, otwarcie, sprawdzenie', 'Zamknięcie, odczyt, limit', 'Ustawienia, otwarcie, sprawdzenie kodu, odczyt'], 'Bez sprawdzenia kodu możesz czytać stronę błędu jak zwykłą.'),
    97: Q('A', 'Po co data-test="cena" w HTML własnej strony?', ['Daje testom stały punkt zaczepienia', 'Przyspiesza stronę', 'Ukrywa cenę', 'Sprawia, że przeglądarka sama uruchamia testy'], 'Wygląd i klasy można wtedy zmieniać bez psucia testów.'),
    98: Q('D', 'Rekrutacja: „HttpClient, HtmlUnit czy Playwright?”', ['Zawsze Playwright', 'Zawsze HttpClient', 'Zależy od systemu operacyjnego', 'Dane z API, proste strony, strony z dużą ilością JavaScriptu'], 'To zadania w tej samej kolejności co narzędzia. Bierz najlżejsze, które wystarczy.'),
    99: Q('D', 'Rekrutacja: „jak pobierać dane z cudzej strony?”', ['Najszybciej, jak się da', 'Udając człowieka', 'Z wielu adresów naraz', 'Najpierw API i regulamin, potem powoli i z kopią'], 'Dodaj obsługę zmiany układu: brak danych to alarm, a nie zero.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['HtmlUnit uruchomi każdą stronę', 'Kod 200 wystarcza, by ufać stronie', 'Domyślny limit czasu jest krótki', 'Ustaw limity, sprawdź stronę, szukaj po stałych nazwach'], 'A gdy strona żyje z JavaScriptu, sięgnij po prawdziwą przeglądarkę.'),
  },
  grafiki: [
    { plik: 'q-klik', pytania: [34, 35], svg: ['przeplyw', { title: 'Dwie zmienne, dwie strony',
      alt: 'page to formularz logowania, click wysyła dane, wynik next to Moje konto, a page nadal pokazuje Logowanie.',
      steps: [{ code: 'page', lines: ['tytuł:', '„Logowanie”'], tone: 'net' }, { code: 'click()', lines: ['wysyła', 'formularz'], tone: 'vio' }, { code: 'next', lines: ['tytuł:', '„Moje konto”'], tone: 'ok' }, { code: 'page', lines: ['nadal', '„Logowanie”'], tone: 'no' }],
      note: 'HtmlPage next = button.click(); i dalej pracuj na next.' }] },
    { plik: 'q-brak', pytania: [13, 38, 77, 65], svg: ['warstwy', { title: 'Elementu nie ma. Co zrobi metoda?',
      alt: 'querySelector i getElementById zwracają null. querySelectorAll pustą listę. getHtmlElementById, getFormByName i getAnchorByText rzucają wyjątek.',
      rows: [{ name: 'querySelector(…)', desc: 'pierwszy pasujący', tag: 'null', tone: 'vio' }, { name: 'getElementById(…)', desc: 'po identyfikatorze', tag: 'null', tone: 'vio' }, { name: 'querySelectorAll(…)', desc: 'wszystkie pasujące', tag: 'pusta lista', tone: 'ok' }, { name: 'getHtmlElementById', desc: 'po identyfikatorze', tag: 'wyjątek', tone: 'no' }, { name: 'getFormByName', desc: 'formularz po nazwie', tag: 'wyjątek', tone: 'no' }, { name: 'getAnchorByText', desc: 'link po napisie', tag: 'wyjątek', tone: 'no' }], note: 'Wyjątek to ElementNotFoundException.' }] },
    { plik: 'q-sciezka', pytania: [45, 46, 97], svg: ['warstwy', { title: 'Na górze strony doszedł baner',
      alt: 'Ścieżka div[2] po zmianie wskazuje inny element, a data-test=price nadal wskazuje cenę.',
      rows: [{ name: 'wczoraj', desc: 'body/div[2] to cena', tag: '199 zł', tone: 'ok' }, { name: 'dziś', desc: 'body/div[2] to menu, bo baner jest pierwszy', tag: '„Koszyk”', tone: 'no' }, { name: '[data-test=price]', desc: 'wczoraj i dziś ten sam element', tag: '199 zł', tone: 'ok' }], note: 'Licz nazwy, a nie pozycje.' }] },
    { plik: 'q-zero', pytania: [51, 75, 9], svg: ['przeplyw', { title: 'Zmiana układu strony',
      alt: 'Selektor nic nie znajduje. Zły skrypt zapisuje 0 zł. Dobry zostawia starą cenę i wysyła alarm.',
      steps: [{ code: '.cena', lines: ['klasa zmieniła', 'nazwę'], tone: 'vio' }, { code: 'null', lines: ['skrypt nic', 'nie znalazł'], tone: 'host' }, { code: 'źle', lines: ['zapisuje', '0 zł'], tone: 'no' }, { code: 'dobrze', lines: ['stara cena', 'i alarm'], tone: 'ok' }],
      note: 'Dwa ostatnie pola to dwa sposoby pisania skryptu.' }] },
    { plik: 'q-petla', pytania: [66, 67], svg: ['warstwy', { title: 'Robot, który umie skończyć',
      alt: 'Zbiór odwiedzonych chroni przed kółkiem, własna domena przed całym internetem, limit przed kalendarzem bez końca.',
      rows: [{ name: '/a → /b → /a', desc: 'zbiór odwiedzonych adresów', tag: 'koniec kółka', tone: 'ok' }, { name: 'obca domena', desc: 'nie zbieraj linków z cudzych stron', tag: 'tylko własne', tone: 'net' }, { name: '/kalendarz?m=9999', desc: 'zawsze jest „następny miesiąc”', tag: 'limit stron', tone: 'vio' }], note: 'Potrzebne są wszystkie trzy zabezpieczenia.' }] },
  ],
};
