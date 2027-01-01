// 13/25: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co Jsoup zbudował z brudnego HTML', t: 'Strona ma niezamknięte znaczniki, tabelę bez `tbody`, starą cenę obok nowej, ukryty element i skrypt. Program pokazuje, co z tego wynika.\n\n1. Dwa `<p>` bez zamknięcia: są dwa osobne akapity.\n2. `table > tr` daje zero, bo parser dodał `tbody`.\n3. `text()` skleja starą i nową cenę. `ownText()` zwraca samą nową.\n4. Ukryty element jest widoczny dla programu. Skrypt nie.\n5. Cztery sposoby pytania o coś, czego nie ma: pusta lista, pusty tekst, `null` i wyjątek.\n6. `.a.b` i `.a .b` znajdują różne elementy.\n\nNajważniejszy jest punkt 5. Trzy z czterech odpowiedzi nie przerwą programu, więc błąd zauważysz późno.', k: `import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;

String html = """
        <p>Pierwszy
        <p>Drugi
        <table><tr><td>komorka</td></tr></table>
        <div class="price"><s>1 499</s> 1 299,90</div>
        <span style="display:none">ukryte</span>
        <script>var tajne = 1;</script>
        <i class="a b">X</i>
        <div class="a"><i class="b">Y</i></div>
        """;
Document doc = Jsoup.parse(html);

System.out.println("1. akapity: " + doc.select("p").eachText());
System.out.println("2. table > tr: " + doc.select("table > tr").size() + ", table tr: " + doc.select("table tr").size() + ", rodzic: " + doc.selectFirst("tr").parent().tagName());

Element price = doc.selectFirst(".price");
System.out.println("3. text: " + price.text() + " | ownText: " + price.ownText());
System.out.println("4. ukryte: " + doc.text().contains("ukryte") + ", skrypt: " + doc.text().contains("tajne"));

System.out.println("5. select: " + doc.select(".brak").size() + ", text: [" + doc.select(".brak").text() + "], selectFirst: " + doc.selectFirst(".brak"));
try {
    doc.expectFirst(".brak");
} catch (IllegalArgumentException e) {
    System.out.println("   expectFirst: " + e.getMessage());
}
System.out.println("6. .a.b: " + doc.select(".a.b").text() + ", .a .b: " + doc.select(".a .b").text());
// Wynik:
// 1. akapity: [Pierwszy, Drugi]
// 2. table > tr: 0, table tr: 1, rodzic: tbody
// 3. text: 1 499 1 299,90 | ownText: 1 299,90
// 4. ukryte: true, skrypt: false
// 5. select: 0, text: [], selectFirst: null
//    expectFirst: No elements matched the query '.brak' in the document.
// 6. .a.b: X, .a .b: Y` },
  { po: 9, h: 'Mały program od początku do końca: cennik ze strony sklepu', t: 'Program uruchamia mały sklep na własnym komputerze (`HttpServer` z JDK), więc możesz ćwiczyć bez obciążania cudzych serwisów. Potem czyta go tak, jak czytałby prawdziwą stronę.\n\n1. **`download`** pobiera stronę: nazwa bota, limit czasu i jasne komunikaty błędów.\n2. **`parse`** dostaje gotowy dokument. Można ją testować bez sieci.\n3. **Obowiązkowe pola** to nazwa i cena. Produkt bez ceny trafia do ostrzeżeń.\n4. **Kolejne strony**: program idzie za linkiem „dalej”. Limit stron chroni przed pętlą bez końca, a przerwa przed zalewaniem serwera.\n5. **Zero produktów** to błąd, bo strona pewnie się zmieniła. Tak samo skończy się strona rysowana przez JavaScript.\n\n`absUrl("href")` zamienia `/2` na pełny adres. Więcej o tym w następnej lekcji.', k: `import com.sun.net.httpserver.HttpServer;
import org.jsoup.HttpStatusException;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

record Product(String name, BigDecimal price) { }

class ShopReader {
    final List<Product> products = new ArrayList<>();
    final List<String> warnings = new ArrayList<>();

    void readAll(String firstUrl, int maxPages) throws IOException, InterruptedException {
        String url = firstUrl;
        for (int page = 1; url != null && page <= maxPages; page++) {
            if (page > 1) Thread.sleep(50);                      // w prawdziwym serwisie 1-2 sekundy
            Document doc = download(url);
            parse(doc);
            Element next = doc.selectFirst("a.next");
            url = next == null ? null : next.absUrl("href");
        }
    }

    Document download(String url) throws IOException {
        return Jsoup.connect(url).userAgent("CennikBot/1.0").timeout(5000).get();
    }

    void parse(Document doc) {
        var items = doc.select(".product");
        if (items.isEmpty()) throw new IllegalStateException("Brak .product, strona mogla sie zmienic");
        for (Element item : items) {
            Element name = item.selectFirst("h3"), price = item.selectFirst(".price");
            if (name == null || price == null) {
                warnings.add("niepelny produkt " + item.attr("data-id"));
                continue;
            }
            products.add(new Product(name.text(), money(price.ownText())));
        }
    }

    static BigDecimal money(String text) {
        return new BigDecimal(text.replace("zł", "").replace(" ", "").replace(',', '.'));
    }
}

static String startShop() throws IOException {
    Map<String, String> pages = Map.of(
            "/", "<div class=product data-id=1><h3>Kubek</h3><p class=price><s>25</s> 19,90 zł</p></div><div class=product data-id=2><h3>Biurko</h3><p class=price>1&nbsp;299,00 zł</p></div><a class=next href=/2>dalej</a>",
            "/2", "<div class=product data-id=3><h3>Lampka</h3></div><div class=product data-id=4><h3>Zeszyt</h3><p class=price>4,50 zł</p></div>",
            "/app", "<div id=root></div><script src=app.js></script>");
    HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    server.createContext("/", exchange -> {
        String html = pages.get(exchange.getRequestURI().getPath());
        byte[] body = (html == null ? "nie ma" : html).getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().add("Content-Type", "text/html; charset=utf-8");
        exchange.sendResponseHeaders(html == null ? 404 : 200, body.length);
        exchange.getResponseBody().write(body);
        exchange.close();
    });
    server.start();
    return "http://127.0.0.1:" + server.getAddress().getPort();
}

String shop = startShop();
ShopReader reader = new ShopReader();
reader.readAll(shop + "/", 10);
reader.products.forEach(product -> System.out.println(product.name() + ": " + product.price()));
System.out.println("ostrzezenia: " + reader.warnings);

for (String path : List.of("/app", "/stary-adres")) {
    try {
        new ShopReader().readAll(shop + path, 1);
    } catch (HttpStatusException e) {
        System.out.println(path + ": serwer odpowiedzial " + e.getStatusCode());
    } catch (IllegalStateException e) {
        System.out.println(path + ": " + e.getMessage());
    }
}
System.exit(0);                                                  // zatrzymuje serwer
// Wynik:
// Kubek: 19.90
// Biurko: 1299.00
// Zeszyt: 4.50
// ostrzezenia: [niepelny produkt 3]
// /app: Brak .product, strona mogla sie zmienic
// /stary-adres: serwer odpowiedzial 404` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Lista jest pusta, a w przeglądarce widać dane.** Rysuje je JavaScript. Sprawdź źródło przez Ctrl+U.\n- **`NullPointerException` przy `.text()`.** `selectFirst` nic nie znalazło.\n- **W bazie są puste ceny.** `select(…).text()` na pustej liście daje pusty tekst.\n- **Wszystkie artykuły mają ten sam tytuł.** W pętli szukasz od `doc`, a nie od bieżącego elementu.\n- **`table > tr` nic nie znajduje.** Między nimi jest `tbody`.\n- **Cena to „1 499 1 299,90”.** Użyj `ownText()`.\n- **`NumberFormatException`.** Zostało „zł”, spacja albo przecinek.\n- **Brakuje końca długiej strony.** Limit 2 MB. Ustaw `maxBodySize`.\n- **`HttpStatusException: … Status=403`.** Serwis nie chce automatów. Zajrzyj do regulaminu i poszukaj API.\n- **`UnsupportedMimeTypeException`.** To nie HTML, zwykle JSON.\n- **`is malformed`.** Adres bez `https://`.\n- **`SelectorParseException`.** Błąd w zapisie selektora, np. niedomknięty nawias.\n- **Krzaki zamiast polskich liter.** Złe kodowanie w `Jsoup.parse(file, …)`.' },
];
