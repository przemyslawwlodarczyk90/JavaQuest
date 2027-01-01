// 13/26: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć ataków i cztery zabezpieczenia', t: 'Program przepuszcza pięć prób ataku przez cztery zabezpieczenia i sprawdza, czy w wyniku został kod `zle()` w miejscu, w którym przeglądarka go uruchomi.\n\n1. **`replace`** usuwa tylko słowo `script`. Zatrzymuje jeden atak z pięciu, a drugi sam składa z kawałków.\n2. **Własna lista bez protokołów** zatrzymuje wszystko poza `javascript:` w linku.\n3. **Ta sama lista z protokołami** jest szczelna.\n4. **`basic()`** też, bez żadnej pracy.\n\nMetoda `dangerous` parsuje wynik jeszcze raz i szuka skryptów, atrybutów `on…` i adresów `javascript:`. Sprawdzanie samego tekstu „zle()” dałoby fałszywy alarm, bo zwykły tekst o takiej treści jest nieszkodliwy.\n\nNa końcu widać, że `none()` oddaje HTML z encjami, a `text()` zwykły tekst.', k: `import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.safety.Safelist;
import java.util.function.UnaryOperator;

static boolean dangerous(String html) {
    Document doc = Jsoup.parse(html);
    if (!doc.select("script, [^on]").isEmpty()) return true;          // [^on]: nazwa atrybutu zaczyna sie od "on"
    return !doc.select("[href^=javascript:], [src^=javascript:]").isEmpty();
}

Map<String, String> attacks = new LinkedHashMap<>();
attacks.put("script", "<script>zle()</script>");
attacks.put("sklejany", "<scr<script>ipt>zle()</scr</script>ipt>");
attacks.put("obrazek", "<img src=x onerror=zle()>");
attacks.put("link", "<a href='javascript:zle()'>kliknij</a>");
attacks.put("przycisk", "<b onclick=zle()>wygrana</b>");

Safelist hole = new Safelist().addTags("a", "b").addAttributes("a", "href");
Safelist own = new Safelist().addTags("a", "b").addAttributes("a", "href").addProtocols("a", "href", "https");

Map<String, UnaryOperator<String>> defences = new LinkedHashMap<>();
defences.put("replace", html -> html.replace("<script>", "").replace("</script>", ""));
defences.put("bez protokolow", html -> Jsoup.clean(html, hole));
defences.put("z protokolami", html -> Jsoup.clean(html, own));
defences.put("basic", html -> Jsoup.clean(html, Safelist.basic()));

defences.forEach((name, defence) -> {
    List<String> passed = new ArrayList<>();
    attacks.forEach((attack, html) -> { if (dangerous(defence.apply(html))) passed.add(attack); });
    System.out.println(name + ": " + (passed.isEmpty() ? "nic nie przeszlo" : "przeszlo " + passed));
});

String text = "5 < 6 & <b>ok</b>";
System.out.println("none():  " + Jsoup.clean(text, Safelist.none()));
System.out.println("text():  " + Jsoup.parse(text).text());
// Wynik:
// replace: przeszlo [sklejany, obrazek, link, przycisk]
// bez protokolow: przeszlo [link]
// z protokolami: nic nie przeszlo
// basic: nic nie przeszlo
// none():  5 &lt; 6 &amp; ok
// text():  5 < 6 & ok` },
  { po: 9, h: 'Mały program od początku do końca: podgląd linku jak w komunikatorze', t: 'Gdy wkleisz link na czacie, pojawia się karta z tytułem, opisem i obrazkiem. Ten program robi to samo.\n\n1. **Metadane**: najpierw szuka `og:title`, potem `<title>`, a na końcu `<h1>`. Strony są różne, więc zawsze potrzebny jest plan B.\n2. **Obrazek** bywa adresem względnym. `absUrl("content")` działa na każdym atrybucie, nie tylko na `href`.\n3. **Opis** to zwykły tekst, skrócony do 60 znaków. Gdy go nie ma, program bierze pierwszy akapit artykułu, po usunięciu menu i reklam.\n4. **Karta** powstaje przez `appendElement`, `text` i `attr`. Cudzy tytuł z `<script>` zamienia się w nieszkodliwy tekst.\n5. **Link** na karcie dostaje `rel="noopener nofollow"`.\n\nW prawdziwej aplikacji serwer pobierałby adres podany przez użytkownika. Trzeba wtedy zablokować adresy sieci wewnętrznej, np. `127.0.0.1`. Ten atak nazywa się SSRF.', k: `import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;

record Preview(String title, String description, String imageUrl, String pageUrl) { }

class LinkPreview {
    Preview read(Document doc) {
        String title = firstNonBlank(meta(doc, "og:title"), doc.title(), doc.select("h1").text(), doc.location());
        Element image = doc.selectFirst("meta[property=og:image]");
        return new Preview(title, shorten(description(doc), 60), image == null ? "" : image.absUrl("content"), doc.location());
    }

    private String description(Document doc) {
        String fromMeta = firstNonBlank(meta(doc, "og:description"), meta(doc, "description"));
        if (!fromMeta.isEmpty()) return fromMeta;
        doc.select("nav, footer, .ads").remove();
        Element paragraph = doc.selectFirst("article p, p");
        return paragraph == null ? "" : paragraph.text();
    }

    private String meta(Document doc, String name) {
        return doc.select("meta[property=" + name + "], meta[name=" + name + "]").attr("content");
    }

    private static String firstNonBlank(String... values) {
        for (String value : values) if (!value.isBlank()) return value.strip();
        return "";
    }

    private static String shorten(String text, int max) {
        if (text.length() <= max) return text;
        int space = text.lastIndexOf(' ', max);                          // nie tnij w srodku slowa
        return text.substring(0, space > 0 ? space : max) + "...";
    }

    String toCard(Preview preview) {
        Element card = new Element("div").addClass("card");
        if (!preview.imageUrl().isEmpty()) card.appendElement("img").attr("src", preview.imageUrl()).attr("alt", "");
        card.appendElement("a").attr("href", preview.pageUrl()).attr("rel", "noopener nofollow").text(preview.title());
        if (!preview.description().isEmpty()) card.appendElement("p").text(preview.description());
        return card.outerHtml();
    }
}

Map<String, String> pages = new LinkedHashMap<>();
pages.put("https://blog.example/wpisy/kawa", """
        <head><title>Kawa | Blog</title>
        <meta property="og:title" content="Jak parzyc kawe">
        <meta property="og:image" content="../img/kawa.png">
        <meta name="description" content="Trzy proste sposoby na dobra kawe w domu, bez drogiego sprzetu i bez stresu."></head>""");
pages.put("https://inny.example/", """
        <title>Hej <script>zle()</script></title>
        <nav><p>Menu</p></nav><p class="ads">Reklama</p><article><p>Krotki <b>wpis</b>.</p></article>""");
pages.put("https://pusty.example/x", "<div id=root></div>");

LinkPreview preview = new LinkPreview();
pages.forEach((url, html) -> {
    Preview result = preview.read(Jsoup.parse(html, url));
    System.out.println(result.title() + " | " + result.description() + " | " + result.imageUrl());
    System.out.println(preview.toCard(result));
});
// Wynik:
// Jak parzyc kawe | Trzy proste sposoby na dobra kawe w domu, bez drogiego... | https://blog.example/img/kawa.png
// <div class="card">
//  <img src="https://blog.example/img/kawa.png" alt=""><a href="https://blog.example/wpisy/kawa" rel="noopener nofollow">Jak parzyc kawe</a>
//  <p>Trzy proste sposoby na dobra kawe w domu, bez drogiego...</p>
// </div>
// Hej <script>zle()</script> | Krotki wpis. | 
// <div class="card">
//  <a href="https://inny.example/" rel="noopener nofollow">Hej &lt;script&gt;zle()&lt;/script&gt;</a>
//  <p>Krotki wpis.</p>
// </div>
// https://pusty.example/x |  | 
// <div class="card">
//  <a href="https://pusty.example/x" rel="noopener nofollow">https://pusty.example/x</a>
// </div>` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`absUrl` zwraca pusty tekst.** Brak adresu bazowego w `parse` albo brak atrybutu.\n- **Adres wygląda jak `https://sklep.plhttps://…`.** Ręczne sklejanie. Użyj `absUrl`.\n- **Linki po czyszczeniu nie mają `href`.** Były względne. Użyj `clean` z adresem bazowym.\n- **Na stronie widać `&lt;` albo `&amp;`.** Znaki zamieniono dwa razy: raz `clean`, raz szablon.\n- **Skrypt działa mimo `clean`.** Wynik nie został użyty, coś doklejono później albo własna lista nie ma protokołów.\n- **Zniknęły nagłówki i tabele.** `basic()` ich nie zna. Wybierz `relaxed()`.\n- **Zniknęły nowe linie.** W HTML to zwykłe spacje. Zamień je wcześniej na `<br>`.\n- **`:contains(…)` zwraca `html` i `body`.** Dodaj znacznik przed dwukropkiem.\n- **`p:nth-child(1)` nic nie znajduje.** Pierwszy jest inny element. Użyj `nth-of-type`.\n- **Wynik przesunięty o jeden.** `eq` liczy od zera, `nth-child` od jedynki.\n- **`NullPointerException` przy sąsiedzie.** Element jest ostatni albo pierwszy.\n- **`SelectorParseException` dla niektórych etykiet.** Nawias w tekście wstawionym do selektora.\n- **W tekście zabrakło słów.** `remove()` zamiast `unwrap()`.' },
];
