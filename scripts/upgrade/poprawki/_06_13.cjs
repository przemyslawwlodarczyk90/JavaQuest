// 06/13 XML: DOM, StAX, SAX, XPath
const kl = x => /^(javax|org|com)\./.test(x) ? x : 'java.' + x;
const imp = (...n) => n.length ? [...new Set(n)].map(kl).sort().map(x => `import ${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const DBF = 'javax.xml.parsers.DocumentBuilderFactory', DB = 'javax.xml.parsers.DocumentBuilder', DOC = 'org.w3c.dom.Document', EL = 'org.w3c.dom.Element', NL = 'org.w3c.dom.NodeList', NO = 'org.w3c.dom.Node', IS = 'org.xml.sax.InputSource', SAXE = 'org.xml.sax.SAXException', SPE = 'org.xml.sax.SAXParseException', SR = 'io.StringReader', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', TM = 'util.TreeMap', LHM = 'util.LinkedHashMap', BD = 'math.BigDecimal';
const XF = 'javax.xml.xpath.XPathFactory', XP = 'javax.xml.xpath.XPath', XC = 'javax.xml.xpath.XPathConstants';
// quiz: gotowa metoda parse()
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\nimport javax.xml.parsers.*;\nimport javax.xml.xpath.*;\nimport org.w3c.dom.*;\nimport org.xml.sax.*;\n\npublic class Main {\n    static Document parse(String xml) throws Exception {\n        DocumentBuilder builder = DocumentBuilderFactory.newInstance().newDocumentBuilder();\n        builder.setErrorHandler(null); // bez wypisywania błędów na konsolę\n        return builder.parse(new InputSource(new StringReader(xml)));\n    }\n\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
const ZLE = (xml, inne) => M('', `try {\n    parse("${xml}");\n    System.out.println("${inne || 'poprawny'}");\n} catch (SAXException e) {\n    System.out.println("błąd");\n}`);
const P_IMP = [DBF, DB, DOC, IS, SR];
const PARSE = `static Document parse(String xml) throws Exception {
    DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
    factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true); // ochrona przed XXE
    DocumentBuilder builder = factory.newDocumentBuilder();
    builder.setErrorHandler(null); // bez dodatkowego wypisywania na konsolę
    return builder.parse(new InputSource(new StringReader(xml)));
}

`;
const ELEMENTS = `// tylko bezpośrednie dzieci o danej nazwie
static List<Element> children(Element parent, String name) {
    List<Element> result = new ArrayList<>();
    for (Node node = parent.getFirstChild(); node != null; node = node.getNextSibling()) {
        if (node instanceof Element element && element.getTagName().equals(name)) result.add(element);
    }
    return result;
}

`;
const E_IMP = [EL, NO, LI, AL];
const TEXT = `static String text(Element parent, String name) {
    List<Element> found = children(parent, name);
    return found.isEmpty() ? null : found.get(0).getTextContent().strip();
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Faktury, banki, urzędy, `pom.xml` i pliki Worda: w środku siedzi XML. Nauczysz się go czytać trzema sposobami i zapisywać tak, by nie zepsuł go znak `&`. Zobaczysz też, jak zwykły odczyt XML potrafi wydać obcemu plik z Twojego dysku.' },
    { naglowek: 'Czym jest XML', nowyNaglowek: 'Znaczniki w znacznikach', tekst: 'XML to tekst, w którym dane są otoczone nazwanymi znacznikami. Nazwy wymyśla autor. Zasady są ostre: jeden element główny, każdy znacznik zamknięty, wielkość liter ma znaczenie, atrybuty w cudzysłowach. Jeden błąd i cały dokument jest odrzucany.' },
    { naglowek: 'DOM jako kompletny plan budynku, SAX jako zwiedzanie z przewodnikiem', nowyNaglowek: 'Mapa, spacer i przewodnik', tekst: 'DOM to cała mapa na stole: chodzisz palcem, gdzie chcesz, ale musi się zmieścić. StAX to spacer: sam robisz krok i patrzysz, co jest dalej. SAX to przewodnik, który prowadzi i woła Cię przy każdym obiekcie. W dwóch ostatnich nie ma powrotu.' },
    { naglowek: 'Struktura dokumentu XML', nowyNaglowek: 'Drzewo, którego nie widać', tekst: 'Wcięcia i nowe linie też są częścią dokumentu. Stąd dziwne węzły `#text`:', kod: `<user id="1">
  <name>Anna</name>
</user>`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Dzieci elementu <user>, czyli getChildNodes()',
      alt: 'Element user ma atrybut id, a jego dzieci to: tekst z nową linią i spacjami, element name, tekst z nową linią.',
      rows: [{ name: 'atrybut id="1"', desc: 'nie jest dzieckiem, czytasz go przez getAttribute("id")', tag: 'osobno', tone: 'vio' }, { name: '#text', desc: 'nowa linia i dwie spacje', tag: 'dziecko 0', tone: 'no' }, { name: '<name>', desc: 'element, a w nim tekst „Anna”', tag: 'dziecko 1', tone: 'ok' }, { name: '#text', desc: 'nowa linia przed </user>', tag: 'dziecko 2', tone: 'no' }], note: 'Dlatego getFirstChild() zwraca zwykle odstęp, a nie <name>.' }] } },
    { naglowek: 'DOM — wczytanie całego dokumentu', nowyNaglowek: 'Praktyka: odczyt', tekst: 'Ustawienie z `disallow-doctype-decl` dodawaj zawsze, gdy XML pochodzi z zewnątrz:', kod: `DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);

Document fromText = factory.newDocumentBuilder()
        .parse(new InputSource(new StringReader(xml)));
Document fromFile = factory.newDocumentBuilder().parse(path.toFile());

// parse("<a/>") szuka pliku lub adresu o takiej nazwie, a nie czyta tekstu` },
    { naglowek: 'Przechodzenie po drzewie — getElementsByTagName', nowyNaglowek: 'Praktyka: elementy i XPath', tekst: 'Do pojedynczych wartości wygodny jest XPath, czyli adres w drzewie:', kod: `NodeList users = document.getElementsByTagName("user");   // na każdej głębokości
for (int i = 0; i < users.getLength(); i++) {
    Element user = (Element) users.item(i);
    String id = user.getAttribute("id");                   // brak atrybutu: ""
    Node name = user.getElementsByTagName("name").item(0); // brak elementu: null
}

XPath xpath = XPathFactory.newInstance().newXPath();
xpath.evaluate("/users/user[@id='1']/name", document);     // Anna
xpath.evaluate("count(//user)", document);                 // "1"` },
    { naglowek: 'Jak sparsować i wyciągnąć dane z dokumentu XML', nowyNaglowek: 'Jak XML czyta plik z dysku?', tekst: 'XML pozwala zdefiniować skrót, którego treść pochodzi z pliku. Domyślny parser go wczyta:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Atak XXE krok po kroku',
      alt: 'Obcy wysyła XML ze skrótem wskazującym plik z hasłami, parser wczytuje plik, treść trafia do elementu, a serwer odsyła ją w odpowiedzi.',
      steps: [{ code: 'DOCTYPE', lines: ['x = plik', '/etc/passwd'], tone: 'vio' }, { code: '<name>&x;', lines: ['w zwykłym', 'polu formularza'], tone: 'net' }, { code: 'parser', lines: ['wczytuje plik', 'z serwera'], tone: 'host' }, { code: 'odpowiedź', lines: ['„Nieznane imię:', 'root:x:0:0…”'], tone: 'no' }], note: 'Zakaz DOCTYPE zatrzymuje atak na pierwszym kroku.' }] } },
    { naglowek: 'getChildNodes() — niskopoziomowe przechodzenie', nowyNaglowek: 'Element, atrybut czy tekst?', tekst: '- `getAttribute("id")`: brak atrybutu daje pusty tekst. Odróżnisz go przez `hasAttribute()`.\n- `getTextContent()`: cały tekst elementu **i jego dzieci**, razem z odstępami.\n- `getNodeValue()` dla elementu to zawsze `null`.\n- `getElementsByTagName()` szuka na każdej głębokości, także w środku innych elementów.\n- Lista `NodeList` jest żywa: gdy usuwasz element, zmienia się w trakcie pętli.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Krajowy System e-Faktur i jednolite pliki kontrolne.\n- Usługi SOAP w bankach, urzędach i ubezpieczeniach.\n- `pom.xml` i ustawienia starszych projektów.\n- Kanały RSS i mapy stron `sitemap.xml`.\n- Pliki `.docx` i `.xlsx`: to archiwa ZIP z XML w środku.\n- Grafika SVG.' },
    { naglowek: 'Pułapka: DOM przy bardzo dużych plikach XML', nowyNaglowek: 'Pułapki', tekst: '- Drzewo DOM zajmuje w pamięci kilka razy więcej niż plik.\n- Domyślny parser pozwala na XXE.\n- `&` i `<` w danych trzeba zapisać jako `&amp;` i `&lt;`. Nie sklejaj XML ręcznie.\n- Spacja lub pusta linia przed `<?xml` to błąd.\n- SAX może podać jeden tekst w kilku kawałkach.\n- Nazwy z przedrostkiem, np. `soap:Body`, wymagają `newNSInstance()`.\n- Bajty z pliku podawaj parserowi wprost, bo sam odczyta kodowanie z nagłówka.' },
    { naglowek: 'DOM na ogromnym pliku XML', nowyNaglowek: 'Źle: trzy bomby w jednym kodzie', tekst: 'Działa na małym, grzecznym pliku i tylko na nim:', kod: `Document document = DocumentBuilderFactory.newInstance()
        .newDocumentBuilder().parse(new File("eksport-4GB.xml"));   // brak pamięci i XXE

String name = document.getElementsByTagName("name").item(0).getTextContent();
//                                            brak elementu: NullPointerException

String xml = "<user><name>" + name + "</name></user>";
//           nazwa „Kowalski & Syn” zepsuje dokument` },
    { naglowek: 'Naprawa: SAX dla ogromnych plików', nowyNaglowek: 'Dobrze: StAX, element po elemencie', tekst: 'Sam prosisz o następne zdarzenie, więc kod czyta się od góry do dołu:', kod: `XMLInputFactory factory = XMLInputFactory.newInstance();
factory.setProperty(XMLInputFactory.SUPPORT_DTD, false);       // ochrona przed XXE

try (InputStream in = Files.newInputStream(path)) {
    XMLStreamReader reader = factory.createXMLStreamReader(in);
    while (reader.hasNext()) {
        if (reader.next() == XMLStreamConstants.START_ELEMENT
                && reader.getLocalName().equals("name")) {
            save(reader.getElementText());                    // w pamięci jest tylko ten fragment
        }
    }
}` },
    { naglowek: 'Katalog metod: DocumentBuilder / Document / Element / Node', nowyNaglowek: 'Najważniejsze metody', tekst: 'Odczyt, budowa i zapis:', kod: `document.getDocumentElement()               // element główny
element.getAttribute("id")                  // "" gdy brak
element.hasAttribute("id")
element.getTextContent()                    // tekst razem z dziećmi
element.getElementsByTagName("price")       // wszystkie w środku
node.getFirstChild()  getNextSibling()      // także #text

document.createElement("user")
element.setAttribute("id", "1")
element.setTextContent("Kowalski & Syn")    // sam zabezpieczy znak &
parent.appendChild(element)

Transformer t = TransformerFactory.newInstance().newTransformer();
t.setOutputProperty(OutputKeys.INDENT, "yes");
t.transform(new DOMSource(document), new StreamResult(writer));` },
    { naglowek: 'Kiedy DOM, a kiedy SAX', nowyNaglowek: 'Co wybrać?', tekst: '- Mały dokument, chodzenie w różne strony, zmiany: DOM.\n- Kilka wartości z małego dokumentu: XPath.\n- Wielki plik: StAX. SAX spotkasz w starszym kodzie.\n- Wiele klas, które mają zamienić się w XML i z powrotem: JAXB albo Jackson XML.\n- Umowa z drugą stroną: schemat XSD i sprawdzenie dokumentu przed odczytem.\n- Nowe API bez takich wymagań: zwykle JSON.' },
    { naglowek: 'Podsumowanie', tekst: 'DOM wczytuje całe drzewo, StAX i SAX idą przez dokument bez trzymania go w pamięci. Odstępy to też węzły. Brak elementu daje `null`, a brak atrybutu pusty tekst. Zapisuj przez bibliotekę, a nie przez sklejanie. Przy XML z zewnątrz zawsze zabroń DOCTYPE.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Odczytaj <catalog><book/><book/></catalog>: wypisz nazwę elementu głównego i liczbę książek. Zobacz też, co zrobi parse(), gdy podasz mu sam tekst XML.', hint: 'Tekst opakuj w InputSource i StringReader. parse(String) oczekuje adresu.', solution: imp(...P_IMP, 'net.MalformedURLException') + PARSE + main(`String xml = "<catalog><book/><book/></catalog>";
Document document = parse(xml);
System.out.println(document.getDocumentElement().getTagName()); // catalog
System.out.println(document.getElementsByTagName("book").getLength()); // 2
try {
    DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(xml);
} catch (MalformedURLException e) {
    System.out.println("parse(String) szuka pliku lub adresu");
}`) },
    2: { prompt: 'Policz produkty w <products>, ale tylko te bezpośrednio w środku. Jeden produkt zawiera inny jako dodatek.', hint: 'getElementsByTagName() znajdzie też zagnieżdżone. Przejdź po dzieciach.', solution: imp(...P_IMP, ...E_IMP) + PARSE + ELEMENTS + main(`Document document = parse("""
        <products>
          <product name="telefon"><product name="ładowarka"/></product>
          <product name="tablet"/>
        </products>
        """);
System.out.println("wszystkie: " + document.getElementsByTagName("product").getLength()); // 3
List<Element> direct = children(document.getDocumentElement(), "product");
System.out.println("na pierwszym poziomie: " + direct.size()); // 2
for (Element product : direct) System.out.println(product.getAttribute("name")); // telefon, tablet`) },
    3: { prompt: 'Odczytaj atrybut id trzech użytkowników: id="7", id="" i bez atrybutu. Odróżnij dwa ostatnie przypadki.', hint: 'getAttribute() w obu zwraca pusty tekst. Pomoże hasAttribute().', solution: imp(...P_IMP, EL) + PARSE + main(`for (String xml : new String[]{"<user id=\\"7\\"/>", "<user id=\\"\\"/>", "<user/>"}) {
    Element user = parse(xml).getDocumentElement();
    String id = user.getAttribute("id");
    String description = !user.hasAttribute("id") ? "brak atrybutu" : id.isEmpty() ? "pusty atrybut" : "id " + id;
    System.out.println(xml + " -> " + description);
}`) },
    4: { prompt: 'Odczytaj tytuł „Czarna & biała <magia>” zapisany raz znakami &amp; i &lt;, raz przez CDATA. Porównaj wyniki.', hint: 'Oba zapisy dają ten sam tekst. getTextContent() zwraca już zwykłe znaki.', solution: imp(...P_IMP) + PARSE + main(`String escaped = "<title>Czarna &amp; biała &lt;magia&gt;</title>";
String cdata = "<title><![CDATA[Czarna & biała <magia>]]></title>";
String first = parse(escaped).getDocumentElement().getTextContent();
String second = parse(cdata).getDocumentElement().getTextContent();
System.out.println(first); // Czarna & biała <magia>
System.out.println(first.equals(second)); // true
try {
    parse("<title>Czarna & biała</title>");
} catch (org.xml.sax.SAXException e) {
    System.out.println("sam znak & psuje dokument");
}`) },
    5: { prompt: 'Wypisz wszystkie atrybuty elementu <product>, nie znając ich nazw. Dodaj, który z nich da się zamienić na liczbę.', hint: 'getAttributes() zwraca NamedNodeMap: getLength() i item(i). Kolejność nie musi być taka jak w pliku.', solution: imp(...P_IMP, 'org.w3c.dom.NamedNodeMap', MAP, TM) + PARSE + main(`NamedNodeMap attributes = parse("<product id=\\"5\\" kolor=\\"czarny\\" waga=\\"1.2\\"/>").getDocumentElement().getAttributes();
Map<String, String> sorted = new TreeMap<>();
for (int i = 0; i < attributes.getLength(); i++) {
    sorted.put(attributes.item(i).getNodeName(), attributes.item(i).getNodeValue());
}
sorted.forEach((name, value) -> System.out.println(name + " = " + value
        + (value.matches("-?\\\\d+(\\\\.\\\\d+)?") ? " (liczba)" : "")));
// id = 5 (liczba), kolor = czarny, waga = 1.2 (liczba)`) },
    6: { prompt: 'Pokaż różnicę między getTextContent() elementu <book> i samego <author>. Dane mają wcięcia. Zwróć autora bez odstępów.', hint: 'Tekst rodzica zawiera teksty wszystkich dzieci. strip() usuwa odstępy z brzegów.', solution: imp(...P_IMP, ...E_IMP) + PARSE + ELEMENTS + TEXT + main(`Element book = parse("""
        <book>
          <title>Solaris</title>
          <author>
            Stanisław Lem
          </author>
        </book>
        """).getDocumentElement();
System.out.println("cała książka: " + book.getTextContent().replaceAll("\\\\s+", " ").strip()); // Solaris Stanisław Lem
System.out.println("[" + text(book, "author") + "]"); // [Stanisław Lem]
System.out.println(text(book, "price")); // null: nie ma takiego elementu`) },
    7: { prompt: 'Wypisz wszystkie węzły-dzieci elementu z wcięciami, komentarzem i CDATA. Podaj typ każdego i sprawdź, czym jest getFirstChild().', hint: 'getNodeName() daje #text, #comment, #cdata-section albo nazwę elementu.', solution: imp(...P_IMP, NO) + PARSE + main(`Document document = parse("<user>\\n  <name>Ala</name><!-- ważne --><![CDATA[a<b]]>\\n</user>");
Node root = document.getDocumentElement();
for (Node node = root.getFirstChild(); node != null; node = node.getNextSibling()) {
    String kind = switch (node.getNodeType()) {
        case Node.ELEMENT_NODE -> "element";
        case Node.TEXT_NODE -> node.getNodeValue().isBlank() ? "sam odstęp" : "tekst";
        case Node.COMMENT_NODE -> "komentarz";
        case Node.CDATA_SECTION_NODE -> "CDATA";
        default -> "inny";
    };
    System.out.println(node.getNodeName() + ": " + kind);
}
System.out.println("pierwsze dziecko: " + root.getFirstChild().getNodeName()); // #text, a nie name`) },
    8: { prompt: 'Porównaj <opis/>, <opis></opis>, <opis> </opis> i brak elementu <opis>. Napisz metodę, która dla trzech pierwszych da pusty tekst, a dla ostatniego null.', hint: 'Brak elementu: item(0) zwraca null. Spacja w środku to też tekst.', solution: imp(...P_IMP, NO) + PARSE + `static String description(Document document) {
    Node node = document.getElementsByTagName("opis").item(0);
    return node == null ? null : node.getTextContent().strip();
}

` + main(`for (String inside : new String[]{"<opis/>", "<opis></opis>", "<opis> </opis>", ""}) {
    String result = description(parse("<produkt>" + inside + "</produkt>"));
    System.out.println("[" + inside + "] -> " + (result == null ? "brak elementu" : "tekst o długości " + result.length()));
}
// trzy razy długość 0, na końcu brak elementu`) },
    9: { prompt: 'Odczytaj e-mail użytkownika przez Optional. Sprawdź: e-mail jest, jest pusty, nie ma go wcale.', hint: 'Optional.ofNullable(item(0)).map(Node::getTextContent).filter(...).', solution: imp(...P_IMP, NO, 'util.Optional') + PARSE + `static Optional<String> email(Document document) {
    return Optional.ofNullable(document.getElementsByTagName("email").item(0))
            .map(Node::getTextContent).map(String::strip).filter(text -> !text.isEmpty());
}

` + main(`for (String xml : new String[]{"<user><email>a@a.pl</email></user>", "<user><email/></user>", "<user/>"}) {
    System.out.println(email(parse(xml)).orElse("brak adresu e-mail"));
}
// Samo item(0).getTextContent() dla <user/> rzuciłoby NullPointerException.`) },
    10: { prompt: 'Odczytaj wiek i zwróć opis błędu dla: 30, „ 30 ”, abc, −5 i braku elementu. Program nie może się przerwać.', hint: 'strip() przed parseInt(). W XML wszystko jest tekstem.', solution: imp(...P_IMP, NO) + PARSE + `static String age(Document document) {
    Node node = document.getElementsByTagName("age").item(0);
    if (node == null) return "nie podano wieku";
    String text = node.getTextContent().strip();
    try {
        int age = Integer.parseInt(text);
        return age < 0 ? "wiek nie może być ujemny" : "za rok: " + (age + 1);
    } catch (NumberFormatException e) {
        return "to nie liczba: " + text;
    }
}

` + main(`for (String value : new String[]{"30", " 30 ", "abc", "-5"}) {
    System.out.println(age(parse("<person><age>" + value + "</age></person>")));
}
System.out.println(age(parse("<person/>")));
// za rok: 31 (dwa razy), to nie liczba: abc, wiek nie może być ujemny, nie podano wieku`) },
    11: { prompt: 'Zsumuj ceny książek: 1.10, 2.20, 0.10 i 0.20. Użyj BigDecimal i pokaż różnicę wobec double. Cena jest w atrybucie albo w elemencie.', hint: 'Najpierw sprawdź hasAttribute("price"), potem element <price>.', solution: imp(...P_IMP, EL, NL, BD) + PARSE + `static String price(Element book) {
    return book.hasAttribute("price") ? book.getAttribute("price")
            : book.getElementsByTagName("price").item(0).getTextContent().strip();
}

` + main(`NodeList books = parse("""
        <catalog>
          <book price="1.10"/><book price="2.20"/>
          <book><price>0.10</price></book><book><price> 0.20 </price></book>
        </catalog>
        """).getElementsByTagName("book");
BigDecimal exact = BigDecimal.ZERO;
double loose = 0;
for (int i = 0; i < books.getLength(); i++) {
    String price = price((Element) books.item(i));
    exact = exact.add(new BigDecimal(price));
    loose += Double.parseDouble(price);
}
System.out.println(exact); // 3.60
System.out.println(loose); // 3.6000000000000005`) },
    12: { prompt: 'Zamień <book id="1"><title>…</title><price>…</price></book> na List<Book>. Gdy książka nie ma tytułu, zgłoś wyjątek z jej id.', hint: 'Metoda required(element, nazwa), która rzuca wyjątek z opisem miejsca.', solution: imp(...P_IMP, ...E_IMP, BD) + PARSE + ELEMENTS + `record Book(int id, String title, BigDecimal price) { }

static String required(Element parent, String name) {
    List<Element> found = children(parent, name);
    if (found.isEmpty()) {
        throw new IllegalArgumentException("<" + parent.getTagName() + " id=" + parent.getAttribute("id") + "> nie ma <" + name + ">");
    }
    return found.get(0).getTextContent().strip();
}

static List<Book> books(Document document) {
    List<Book> result = new ArrayList<>();
    for (Element element : children(document.getDocumentElement(), "book")) {
        result.add(new Book(Integer.parseInt(element.getAttribute("id")), required(element, "title"),
                new BigDecimal(required(element, "price"))));
    }
    return result;
}

` + main(`System.out.println(books(parse("<c><book id=\\"1\\"><title>Lód</title><price>49.90</price></book></c>")));
try {
    books(parse("<c><book id=\\"2\\"><price>10</price></book></c>"));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // <book id=2> nie ma <title>
}`) },
    13: { prompt: 'Użyj XPath: tytuły książek tańszych niż 40 zł, liczba książek po polsku i suma cen. Nie pisz pętli do szukania.', hint: '//book[@price < 40]/title jako NODESET, count(...) i sum(...) przez evaluateExpression.', solution: imp(...P_IMP, NL, XF, XP, XC) + PARSE + main(`Document document = parse("""
        <catalog>
          <book lang="pl" price="30"><title>Lód</title></book>
          <book lang="pl" price="55"><title>Solaris</title></book>
          <book lang="en" price="25"><title>Dune</title></book>
        </catalog>
        """);
XPath xpath = XPathFactory.newInstance().newXPath();
NodeList cheap = (NodeList) xpath.evaluate("//book[@price < 40]/title", document, XPathConstants.NODESET);
for (int i = 0; i < cheap.getLength(); i++) System.out.println(cheap.item(i).getTextContent()); // Lód, Dune
System.out.println(xpath.evaluateExpression("count(//book[@lang='pl'])", document, Integer.class)); // 2
System.out.println(xpath.evaluateExpression("sum(//book/@price)", document, Double.class)); // 110.0
System.out.println("[" + xpath.evaluate("//book[@lang='de']/title", document) + "]"); // []: brak to pusty tekst`) },
    14: { prompt: 'Napisz findName(document, id) przez XPath. Pokaż, że sklejanie id z wyrażeniem pozwala na sztuczkę „x\' or \'1\'=\'1”, i napraw to zmienną.', hint: 'setXPathVariableResolver() i $id w wyrażeniu. Działa jak parametr w zapytaniu SQL.', solution: imp(...P_IMP, XF, XP) + PARSE + `static String glued(Document document, String id) throws Exception {
    return XPathFactory.newInstance().newXPath().evaluate("//user[@id='" + id + "']/name", document);
}

static String safe(Document document, String id) throws Exception {
    XPath xpath = XPathFactory.newInstance().newXPath();
    xpath.setXPathVariableResolver(name -> id); // $id zawsze jest zwykłym tekstem
    return xpath.evaluate("//user[@id=$id]/name", document);
}

` + main(`Document document = parse("<users><user id=\\"1\\"><name>Szef</name></user><user id=\\"2\\"><name>Ala</name></user></users>");
String trick = "x' or '1'='1";
System.out.println("[" + glued(document, "2") + "] [" + glued(document, trick) + "]"); // [Ala] [Szef]
System.out.println("[" + safe(document, "2") + "] [" + safe(document, trick) + "]"); // [Ala] []`) },
    15: { prompt: 'Posortuj książki po cenie, a przy tej samej cenie po tytule. Zapisz wynik jako nowy XML z wcięciami.', hint: 'Comparator.comparing(...).thenComparing(...). Dokument zbuduj przez createElement().', solution: imp(DBF, DOC, EL, LI, 'util.Comparator', 'io.StringWriter', 'javax.xml.transform.OutputKeys', 'javax.xml.transform.Transformer', 'javax.xml.transform.TransformerFactory', 'javax.xml.transform.dom.DOMSource', 'javax.xml.transform.stream.StreamResult') + `record Book(String title, int price) { }

static String toXml(List<Book> books) throws Exception {
    Document document = DocumentBuilderFactory.newInstance().newDocumentBuilder().newDocument();
    Element root = document.createElement("catalog");
    document.appendChild(root);
    for (Book book : books) {
        Element element = document.createElement("book");
        element.setAttribute("price", "" + book.price());
        element.setTextContent(book.title()); // znaki & i < zabezpieczy sam
        root.appendChild(element);
    }
    Transformer transformer = TransformerFactory.newInstance().newTransformer();
    transformer.setOutputProperty(OutputKeys.INDENT, "yes");
    transformer.setOutputProperty(OutputKeys.OMIT_XML_DECLARATION, "yes");
    StringWriter out = new StringWriter();
    transformer.transform(new DOMSource(document), new StreamResult(out));
    return out.toString();
}

` + main(`List<Book> books = List.of(new Book("Solaris", 40), new Book("Zbrodnia & kara", 25), new Book("Lód", 40));
System.out.print(toXml(books.stream().sorted(Comparator.comparing(Book::price).thenComparing(Book::title)).toList()));
// Zbrodnia &amp; kara 25, Lód 40, Solaris 40`) },
    16: { prompt: 'Usuń z dokumentu wszystkie elementy <tajne>. Pokaż, że pętla od początku gubi co drugi, i napraw ją.', hint: 'NodeList jest żywa: po usunięciu lista się skraca. Idź od końca.', solution: imp(...P_IMP, NL, NO) + PARSE + `static int left(String xml, boolean fromEnd) throws Exception {
    Document document = parse(xml);
    NodeList secrets = document.getElementsByTagName("tajne");
    if (fromEnd) {
        for (int i = secrets.getLength() - 1; i >= 0; i--) remove(secrets.item(i));
    } else {
        for (int i = 0; i < secrets.getLength(); i++) remove(secrets.item(i));
    }
    return document.getElementsByTagName("tajne").getLength();
}

static void remove(Node node) {
    node.getParentNode().removeChild(node);
}

` + main(`String xml = "<a><tajne/><tajne/><jawne/><tajne/><tajne/></a>";
System.out.println("od początku zostało: " + left(xml, false)); // 2
System.out.println("od końca zostało: " + left(xml, true)); // 0`) },
    17: { prompt: 'Zbuduj mapę dział → pracownicy z dokumentu firmy. Dział bez pracowników ma mieć pustą listę, a kolejność działów zostać.', hint: 'LinkedHashMap zachowuje kolejność dodania.', solution: imp(...P_IMP, ...E_IMP, MAP, LHM) + PARSE + ELEMENTS + main(`Element company = parse("""
        <firma>
          <dzial nazwa="IT"><pracownik>Ala</pracownik><pracownik>Olek</pracownik></dzial>
          <dzial nazwa="HR"><pracownik>Ewa</pracownik></dzial>
          <dzial nazwa="Archiwum"/>
        </firma>
        """).getDocumentElement();
Map<String, List<String>> staff = new LinkedHashMap<>();
for (Element department : children(company, "dzial")) {
    staff.put(department.getAttribute("nazwa"),
            children(department, "pracownik").stream().map(Element::getTextContent).toList());
}
System.out.println(staff); // {IT=[Ala, Olek], HR=[Ewa], Archiwum=[]}`) },
    18: { prompt: 'Odczytaj dokument z przestrzenią nazw, w którym element nazywa się s:cena. Pokaż, że bez newNSInstance() nie działa getElementsByTagNameNS().', hint: 'Przedrostek może być dowolny, liczy się adres przestrzeni.', solution: imp(DBF, DOC, IS, SR) + `static final String SHOP = "http://sklep.pl/schemat";

static Document parse(String xml, DocumentBuilderFactory factory) throws Exception {
    factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    return factory.newDocumentBuilder().parse(new InputSource(new StringReader(xml)));
}

static int count(String prefix, DocumentBuilderFactory factory) throws Exception {
    String xml = "<P:koszyk xmlns:P=\\"" + SHOP + "\\"><P:cena>20</P:cena></P:koszyk>";
    return parse(xml.replace("P:", prefix + ":").replace(":P=", ":" + prefix + "="), factory)
            .getElementsByTagNameNS(SHOP, "cena").getLength();
}

` + main(`System.out.println("zwykły parser: " + count("s", DocumentBuilderFactory.newInstance())); // 0
System.out.println("newNSInstance: " + count("s", DocumentBuilderFactory.newNSInstance())); // 1
System.out.println("inny przedrostek: " + count("sklep", DocumentBuilderFactory.newNSInstance())); // 1
// getElementsByTagName("s:cena") zawiodłoby, gdy nadawca zmieni przedrostek.`) },
    19: { prompt: 'Wypisz tytuły wpisów z kanału RSS przez StAX, bez budowania drzewa. Pomiń tytuł samego kanału.', hint: 'Zapamiętuj, czy jesteś wewnątrz <item>. getElementText() czyta tekst do końca elementu.', solution: imp(SR, LI, AL, 'javax.xml.stream.XMLInputFactory', 'javax.xml.stream.XMLStreamConstants', 'javax.xml.stream.XMLStreamException', 'javax.xml.stream.XMLStreamReader') + `static List<String> titles(String rss) throws XMLStreamException {
    XMLInputFactory factory = XMLInputFactory.newInstance();
    factory.setProperty(XMLInputFactory.SUPPORT_DTD, false);
    XMLStreamReader reader = factory.createXMLStreamReader(new StringReader(rss));
    List<String> result = new ArrayList<>();
    boolean inItem = false;
    while (reader.hasNext()) {
        int event = reader.next();
        if (event == XMLStreamConstants.START_ELEMENT) {
            if (reader.getLocalName().equals("item")) inItem = true;
            else if (inItem && reader.getLocalName().equals("title")) result.add(reader.getElementText());
        } else if (event == XMLStreamConstants.END_ELEMENT && reader.getLocalName().equals("item")) {
            inItem = false;
        }
    }
    return result;
}

` + main(`String rss = """
        <rss><channel><title>Wiadomości</title>
          <item><title>Śnieg w Lublinie</title><link>/1</link></item>
          <item><title>Rabaty &amp; promocje</title><link>/2</link></item>
        </channel></rss>
        """;
System.out.println(titles(rss)); // [Śnieg w Lublinie, Rabaty & promocje]`) },
    20: { prompt: 'Sprawdź dokument schematem XSD: wiek ma być liczbą dodatnią, imię jest obowiązkowe. Wypisz dla trzech dokumentów, czy pasują, i numer linii błędu.', hint: 'SchemaFactory, newValidator().validate(...). Błąd to SAXParseException z getLineNumber().', solution: imp(SR, SPE, 'javax.xml.XMLConstants', 'javax.xml.transform.stream.StreamSource', 'javax.xml.validation.Schema', 'javax.xml.validation.SchemaFactory') + `static String check(Schema schema, String xml) throws Exception {
    try {
        schema.newValidator().validate(new StreamSource(new StringReader(xml)));
        return "pasuje";
    } catch (SAXParseException e) {
        return "błąd w linii " + e.getLineNumber();
    }
}

` + main(`String xsd = """
        <xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
          <xs:element name="osoba">
            <xs:complexType>
              <xs:sequence>
                <xs:element name="imie" type="xs:string"/>
                <xs:element name="wiek" type="xs:positiveInteger"/>
              </xs:sequence>
            </xs:complexType>
          </xs:element>
        </xs:schema>
        """;
Schema schema = SchemaFactory.newInstance(XMLConstants.W3C_XML_SCHEMA_NS_URI).newSchema(new StreamSource(new StringReader(xsd)));
System.out.println(check(schema, "<osoba>\\n<imie>Ala</imie>\\n<wiek>30</wiek>\\n</osoba>")); // pasuje
System.out.println(check(schema, "<osoba>\\n<imie>Ala</imie>\\n<wiek>-3</wiek>\\n</osoba>")); // błąd w linii 3
System.out.println(check(schema, "<osoba>\\n<wiek>30</wiek>\\n</osoba>")); // błąd w linii 2: brakuje imienia`) },
    21: { prompt: 'Zamień zamówienia z pozycjami (nazwa, liczba, cena) na rekordy Order i Item. Dodaj metodę total() i wypisz sumy.', hint: 'Dla każdego <order> szukaj <item> tylko w nim.', solution: imp(...P_IMP, ...E_IMP, BD) + PARSE + ELEMENTS + `record Item(String name, int quantity, BigDecimal price) { }

record Order(String id, List<Item> items) {
    BigDecimal total() {
        return items.stream().map(item -> item.price().multiply(BigDecimal.valueOf(item.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}

static Order order(Element element) {
    List<Item> items = children(element, "item").stream()
            .map(e -> new Item(e.getAttribute("name"), Integer.parseInt(e.getAttribute("qty")), new BigDecimal(e.getAttribute("price"))))
            .toList();
    return new Order(element.getAttribute("id"), items);
}

` + main(`Element root = parse("""
        <orders>
          <order id="Z1"><item name="buty" qty="1" price="199.90"/><item name="sznurówki" qty="3" price="5.50"/></order>
          <order id="Z2"><item name="czapka" qty="2" price="39.00"/></order>
        </orders>
        """).getDocumentElement();
for (Element element : children(root, "order")) {
    Order order = order(element);
    System.out.println(order.id() + ": pozycji " + order.items().size() + ", razem " + order.total() + " zł");
}
// Z1: pozycji 2, razem 216.40 zł; Z2: pozycji 1, razem 78.00 zł`) },
    22: { prompt: 'Zmień w dokumencie cenę jednej książki, dopisz nową i usuń trzecią. Reszta ma zostać bez zmian. Zapisz wynik jako tekst.', hint: 'setAttribute(), createElement() z appendChild() i removeChild() na drzewie DOM.', solution: imp(...P_IMP, EL, 'io.StringWriter', XF, XP, XC, 'javax.xml.transform.OutputKeys', 'javax.xml.transform.Transformer', 'javax.xml.transform.TransformerFactory', 'javax.xml.transform.dom.DOMSource', 'javax.xml.transform.stream.StreamResult') + PARSE + `static Element find(Document document, String title) throws Exception {
    XPath xpath = XPathFactory.newInstance().newXPath();
    xpath.setXPathVariableResolver(name -> title);
    return (Element) xpath.evaluate("//book[@title=$title]", document, XPathConstants.NODE);
}

static String text(Document document) throws Exception {
    Transformer transformer = TransformerFactory.newInstance().newTransformer();
    transformer.setOutputProperty(OutputKeys.OMIT_XML_DECLARATION, "yes");
    StringWriter out = new StringWriter();
    transformer.transform(new DOMSource(document), new StreamResult(out));
    return out.toString();
}

` + main(`Document document = parse("<c><!-- ważne --><book title=\\"Lód\\" price=\\"40\\"/><book title=\\"Dune\\" price=\\"30\\"/></c>");
find(document, "Lód").setAttribute("price", "35");
Element fresh = document.createElement("book");
fresh.setAttribute("title", "Zbrodnia & kara");
fresh.setAttribute("price", "25");
document.getDocumentElement().appendChild(fresh);
Element old = find(document, "Dune");
old.getParentNode().removeChild(old);
System.out.println(text(document));
// <c><!-- ważne --><book price="35" title="Lód"/><book price="25" title="Zbrodnia &amp; kara"/></c>`) },
    23: { prompt: 'Napisz map(document, nazwa, funkcja), która każdy element zamienia na obiekt. Użyj jej do książek i do użytkowników.', hint: '<T> List<T> i Function<Element, T>.', solution: imp(...P_IMP, EL, NL, LI, AL, 'util.function.Function') + PARSE + `record Book(String title) { }
record User(int id, String name) { }

static <T> List<T> map(Document document, String name, Function<Element, T> mapper) {
    NodeList nodes = document.getElementsByTagName(name);
    List<T> result = new ArrayList<>();
    for (int i = 0; i < nodes.getLength(); i++) result.add(mapper.apply((Element) nodes.item(i)));
    return result;
}

` + main(`Document document = parse("""
        <biblioteka>
          <book>Lód</book><book>Solaris</book>
          <user id="7" name="Ala"/>
        </biblioteka>
        """);
System.out.println(map(document, "book", e -> new Book(e.getTextContent()))); // [Book[title=Lód], Book[title=Solaris]]
System.out.println(map(document, "user", e -> new User(Integer.parseInt(e.getAttribute("id")), e.getAttribute("name")))); // [User[id=7, name=Ala]]`) },
    24: { prompt: 'Porównaj dwie wersje listy użytkowników i wypisz: dodanych, usuniętych i ze zmienionym e-mailem. Kolejność w pliku ma nie mieć znaczenia.', hint: 'Zamień oba dokumenty na mapę id → e-mail (TreeMap).', solution: imp(...P_IMP, EL, NL, MAP, TM) + PARSE + `static Map<String, String> emails(String xml) throws Exception {
    NodeList users = parse(xml).getElementsByTagName("user");
    Map<String, String> result = new TreeMap<>();
    for (int i = 0; i < users.getLength(); i++) {
        Element user = (Element) users.item(i);
        result.put(user.getAttribute("id"), user.getAttribute("email"));
    }
    return result;
}

` + main(`Map<String, String> before = emails("<u><user id=\\"1\\" email=\\"a@a.pl\\"/><user id=\\"2\\" email=\\"o@a.pl\\"/><user id=\\"3\\" email=\\"e@a.pl\\"/></u>");
Map<String, String> after = emails("<u><user id=\\"4\\" email=\\"n@a.pl\\"/><user id=\\"3\\" email=\\"ewa@a.pl\\"/><user id=\\"1\\" email=\\"a@a.pl\\"/></u>");
before.forEach((id, email) -> {
    if (!after.containsKey(id)) System.out.println("usunięty: " + id); // 2
    else if (!after.get(id).equals(email)) System.out.println("zmiana " + id + ": " + email + " -> " + after.get(id)); // 3
});
after.keySet().stream().filter(id -> !before.containsKey(id)).forEach(id -> System.out.println("nowy: " + id)); // 4`) },
    25: { prompt: 'Sprawdź sześć fragmentów XML i podaj miejsce błędu: dobry, niezamknięty znacznik, dwa elementy główne, sam znak &, różna wielkość liter, spacja przed <?xml.', hint: 'SAXParseException ma getLineNumber() i getColumnNumber(). Jeden zły fragment nie może zatrzymać reszty.', solution: imp(...P_IMP, SPE) + PARSE + main(`String[] documents = {"<a><b/></a>", "<a><b></a>", "<a/><b/>", "<a>x & y</a>", "<a></A>", " <?xml version=\\"1.0\\"?><a/>"};
int good = 0;
for (String xml : documents) {
    try {
        parse(xml);
        good++;
        System.out.println("dobry: " + xml);
    } catch (SAXParseException e) {
        System.out.println("zły w linii " + e.getLineNumber() + ", znak " + e.getColumnNumber() + ": " + xml);
    }
}
System.out.println("dobrych " + good + " z " + documents.length); // 1 z 6`) },
    26: { prompt: 'Zamień mały dokument XML na zagnieżdżone mapy: element z samym tekstem to String, powtórzony znacznik to lista. Pokaż kłopot z listą jednoelementową.', hint: 'Rekurencja po elementach-dzieciach. Dla drugiego takiego samego klucza zrób listę.', solution: imp(...P_IMP, EL, NO, LI, AL, MAP, LHM) + PARSE + `@SuppressWarnings("unchecked")
static Object toObject(Element element) {
    Map<String, Object> map = new LinkedHashMap<>();
    for (Node node = element.getFirstChild(); node != null; node = node.getNextSibling()) {
        if (!(node instanceof Element child)) continue; // odstępy pomijam
        Object value = toObject(child);
        map.merge(child.getTagName(), value, (old, added) -> {
            List<Object> list = old instanceof List ? (List<Object>) old : new ArrayList<>(List.of(old));
            list.add(added);
            return list;
        });
    }
    return map.isEmpty() ? element.getTextContent().strip() : map;
}

` + main(`System.out.println(toObject(parse("""
        <user>
          <name>Ala</name>
          <address><city>Lublin</city></address>
          <phone>600</phone><phone>700</phone>
        </user>
        """).getDocumentElement())); // {name=Ala, address={city=Lublin}, phone=[600, 700]}
System.out.println(toObject(parse("<user><phone>600</phone></user>").getDocumentElement())); // {phone=600}
// Raz lista, raz tekst. Dlatego przy zamianie XML na JSON trzeba z góry ustalić, co jest listą.`) },
    27: { prompt: 'Pokaż atak XXE: XML od obcego wczytuje plik z Twojego dysku. Potem użyj parsera, który na to nie pozwala.', hint: 'Zwykły DocumentBuilderFactory rozwinie &x; z pliku. Zakaz DOCTYPE rzuca SAXParseException.', solution: imp(DBF, DB, DOC, IS, SR, SPE, 'nio.file.Files', 'nio.file.Path') + `static Document parse(String xml, boolean safe) throws Exception {
    DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
    if (safe) factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    DocumentBuilder builder = factory.newDocumentBuilder();
    builder.setErrorHandler(null);
    return builder.parse(new InputSource(new StringReader(xml)));
}

` + main(`Path secret = Files.createTempFile("hasla", ".txt"); // własny plik do pokazania zjawiska
Files.writeString(secret, "admin: kot123");
String attack = "<!DOCTYPE user [<!ENTITY x SYSTEM \\"" + secret.toUri() + "\\">]><user><name>&x;</name></user>";

System.out.println("Nieznane imię: " + parse(attack, false).getDocumentElement().getTextContent()); // admin: kot123
try {
    parse(attack, true);
} catch (SAXParseException e) {
    System.out.println("bezpieczny parser odrzucił dokument");
}
System.out.println(parse("<user><name>Ala</name></user>", true).getDocumentElement().getTextContent()); // Ala
Files.delete(secret);`) },
    28: { prompt: 'Policz 200 000 elementów <book> przez StAX i zsumuj ich ceny. Dokument wytwarzaj w locie, żeby nigdy nie był cały w pamięci.', hint: 'PipedReader i PipedWriter: jeden wątek pisze, drugi czyta.', solution: imp('io.PipedReader', 'io.PipedWriter', 'io.IOException', 'javax.xml.stream.XMLInputFactory', 'javax.xml.stream.XMLStreamConstants', 'javax.xml.stream.XMLStreamReader') + main(`PipedReader in = new PipedReader(8192);
PipedWriter pipe = new PipedWriter(in);
Thread producer = Thread.startVirtualThread(() -> { // udaje wielki plik lub odpowiedź serwera
    try (PipedWriter out = pipe) {
        out.write("<catalog>");
        for (int i = 0; i < 200_000; i++) out.write("<book price=\\"" + i % 100 + "\\"/>");
        out.write("</catalog>");
    } catch (IOException e) {
        System.out.println("przerwany zapis");
    }
});
XMLInputFactory factory = XMLInputFactory.newInstance();
factory.setProperty(XMLInputFactory.SUPPORT_DTD, false);
XMLStreamReader reader = factory.createXMLStreamReader(in);
int count = 0;
long sum = 0;
while (reader.hasNext()) {
    if (reader.next() == XMLStreamConstants.START_ELEMENT && reader.getLocalName().equals("book")) {
        count++;
        sum += Integer.parseInt(reader.getAttributeValue(null, "price"));
    }
}
producer.join();
System.out.println(count + " książek, suma " + sum); // 200000 książek, suma 9900000`) },
    29: { prompt: 'Zapisz listę użytkowników do XML przez XMLStreamWriter i odczytaj ją z powrotem. Imię „Jan "Bob" <Kos> & Syn” ma wrócić bez zmian. Porównaj ze sklejaniem.', hint: 'writeAttribute() i writeCharacters() zabezpieczają znaki. Porównaj listy przez equals().', solution: imp(...P_IMP, EL, NL, LI, AL, 'io.StringWriter', SAXE, 'javax.xml.stream.XMLOutputFactory', 'javax.xml.stream.XMLStreamWriter') + PARSE + `record User(int id, String name) { }

static String write(List<User> users) throws Exception {
    StringWriter text = new StringWriter();
    XMLStreamWriter out = XMLOutputFactory.newInstance().createXMLStreamWriter(text);
    out.writeStartElement("users");
    for (User user : users) {
        out.writeStartElement("user");
        out.writeAttribute("id", "" + user.id());
        out.writeCharacters(user.name());
        out.writeEndElement();
    }
    out.writeEndElement();
    out.close();
    return text.toString();
}

static List<User> read(String xml) throws Exception {
    NodeList nodes = parse(xml).getElementsByTagName("user");
    List<User> result = new ArrayList<>();
    for (int i = 0; i < nodes.getLength(); i++) {
        Element element = (Element) nodes.item(i);
        result.add(new User(Integer.parseInt(element.getAttribute("id")), element.getTextContent()));
    }
    return result;
}

` + main(`List<User> users = List.of(new User(1, "Ala"), new User(2, "Jan \\"Bob\\" <Kos> & Syn"));
String xml = write(users);
System.out.println(xml);
System.out.println(read(xml).equals(users)); // true
try {
    read("<users><user id=\\"2\\">" + users.get(1).name() + "</user></users>");
} catch (SAXException e) {
    System.out.println("sklejony XML jest zepsuty");
}`) },
    30: { prompt: 'Odczytaj raport z usługi SOAP: znajdź w soap:Body listę kursów albo element soap:Fault z opisem błędu. Zamień wynik na mapę lub wyjątek.', hint: 'newNSInstance() i getElementsByTagNameNS(). Błąd SOAP sprawdź najpierw.', solution: imp(DBF, DB, DOC, EL, NL, IS, SR, MAP, TM, BD, 'io.IOException') + `static final String SOAP = "http://schemas.xmlsoap.org/soap/envelope/";
static final String BANK = "http://bank.example/kursy";

static Map<String, BigDecimal> rates(String xml) throws Exception {
    DocumentBuilderFactory factory = DocumentBuilderFactory.newNSInstance(); // rozumie przedrostki
    factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    Document document = factory.newDocumentBuilder().parse(new InputSource(new StringReader(xml)));

    NodeList faults = document.getElementsByTagNameNS(SOAP, "Fault");
    if (faults.getLength() > 0) {
        String reason = ((Element) faults.item(0)).getElementsByTagName("faultstring").item(0).getTextContent();
        throw new IOException("bank odmówił: " + reason);
    }
    Map<String, BigDecimal> result = new TreeMap<>();
    NodeList rates = document.getElementsByTagNameNS(BANK, "kurs");
    for (int i = 0; i < rates.getLength(); i++) {
        Element rate = (Element) rates.item(i);
        result.put(rate.getAttribute("waluta"), new BigDecimal(rate.getTextContent().strip()));
    }
    return result;
}

static String envelope(String body) {
    return "<soap:Envelope xmlns:soap=\\"" + SOAP + "\\"><soap:Body>" + body + "</soap:Body></soap:Envelope>";
}

` + main(`System.out.println(rates(envelope("<k:kursy xmlns:k=\\"" + BANK + "\\"><k:kurs waluta=\\"USD\\">3.61</k:kurs>"
        + "<k:kurs waluta=\\"EUR\\"> 4.20 </k:kurs></k:kursy>"))); // {EUR=4.20, USD=3.61}
try {
    rates(envelope("<soap:Fault><faultcode>soap:Client</faultcode><faultstring>zły klucz</faultstring></soap:Fault>"));
} catch (IOException e) {
    System.out.println(e.getMessage()); // bank odmówił: zły klucz
}`) },
  },
  quiz: {
    1: Q('D', 'Co daje DocumentBuilder?', ['Gotowe rekordy', 'Zapis XML do pliku', 'Sprawdzenie schematu XSD', 'Drzewo dokumentu w pamięci'], 'parse() czyta cały XML i zwraca Document, po którym można chodzić.'),
    2: Q('B', 'Czemu tekst XML opakowuje się w new InputSource(new StringReader(xml))?', ['Żeby go zaszyfrować', 'Bo parse(String) oczekuje adresu pliku', 'Żeby usunąć odstępy', 'Bo parser przyjmuje najwyżej jedną linię naraz'], 'parse("<a/>") próbowałby otworzyć plik lub adres o nazwie „<a/>”.'),
    3: Q('D', 'Co zwraca getElementsByTagName("user") na dokumencie?', ['Pierwszego użytkownika', 'Tylko dzieci elementu głównego', 'Tekst wszystkich użytkowników', 'Wszystkie takie elementy na każdej głębokości'], 'Gdy nic nie pasuje, lista jest pusta, a nie null.'),
    4: Q('B', 'Szukasz <name> tylko w jednym użytkowniku. Na czym wywołać getElementsByTagName()?', ['Na Document', 'Na elemencie tego użytkownika', 'Na DocumentBuilder', 'Na pierwszym węźle tekstowym w dokumencie'], 'Wywołane na dokumencie znajdzie imiona wszystkich użytkowników.'),
    5: Q('C', 'Co robi normalize() na elemencie?', ['Zmienia litery na małe', 'Usuwa wszystkie odstępy', 'Łączy sąsiednie węzły tekstowe', 'Układa elementy w kolejności alfabetycznej'], 'Po zwykłym odczycie rzadko coś zmienia. Przydaje się po własnych zmianach w drzewie.'),
    6: Q('B', 'Co wypisze:', ['1', '3', '2', '0'], 'Nowe linie przed <b/> i po nim też są węzłami: #text, b, #text.', M('', 'Document document = parse("<a>\\n<b/>\\n</a>");\nSystem.out.println(document.getDocumentElement().getChildNodes().getLength());')),
    7: Q('D', 'Kiedy DOM jest wygodny?', ['Przy pliku 5 GB', 'Gdy brakuje pamięci', 'Gdy dane płyną bez końca', 'Gdy dokument jest mały i chcesz po nim chodzić'], 'Możesz wracać, zaglądać do rodzica i zmieniać elementy.'),
    8: Q('A', 'Jak działa SAX?', ['Wywołuje Twoje metody przy kolejnych znacznikach', 'Buduje drzewo na dysku', 'Zamienia XML na JSON', 'Czyta dokument od ostatniego znacznika do pierwszego'], 'To parser steruje kolejnością. W StAX to Ty prosisz o następne zdarzenie.'),
    9: Q('D', 'Masz plik 5 GB i potrzebujesz jednej sumy. Co wybrać?', ['DOM', 'String.split()', 'XPath na całym dokumencie', 'StAX lub SAX'], 'W pamięci zostaje tylko bieżący fragment i Twoja suma.'),
    10: Q('A', 'Co zwraca getAttribute("id"), gdy atrybutu nie ma?', ['Pusty tekst', 'null', 'Wyjątek', 'Tekst „id”, czyli nazwę szukanego atrybutu'], 'Tak samo wygląda id="". Rozróżnisz je przez hasAttribute().'),
    11: Q('A', 'Który dokument jest poprawny?', ['<a><b></b></a>', '<a><b></a></b>', '<a></a><b></b>', '<a id=1></a>, bo jedynka to liczba'], 'Jeden element główny, znaczniki zamykane w odwrotnej kolejności, atrybuty w cudzysłowach.'),
    12: Q('C', 'Co wypisze:', ['poprawny', '2', 'błąd', 'nic'], 'Po </a> nie może być drugiego elementu głównego.', ZLE('<a/><b/>')),
    13: Q('C', 'Co wypisze:', ['poprawny', 'a', 'błąd', 'A'], 'W XML wielkość liter ma znaczenie, więc </A> nie zamyka <a>.', ZLE('<a></A>')),
    14: Q('A', 'Co wypisze:', ['błąd', 'poprawny', 'Kos & Syn', 'nic'], 'Sam znak & zaczyna skrót. W danych trzeba go zapisać jako &amp;.', ZLE('<a>Kos & Syn</a>')),
    15: Q('D', 'Co wypisze:', ['b', '#document', 'null', 'a'], 'getDocumentElement() zwraca element główny.', M('', 'System.out.println(parse("<a><b/></a>").getDocumentElement().getTagName());')),
    16: Q('B', 'Co wypisze:', ['1', '2', '0', '3'], 'Zagnieżdżony <user> też się liczy, bo szukanie obejmuje każdą głębokość.', M('', 'Document document = parse("<a><user><user/></user></a>");\nSystem.out.println(document.getElementsByTagName("user").getLength());')),
    17: Q('C', 'Co wypisze:', ['null', 'wyjątek', '0', 'id'], 'Brakujący atrybut to pusty tekst, a jego długość wynosi 0.', M('', 'System.out.println(parse("<user/>").getDocumentElement().getAttribute("id").length());')),
    18: Q('A', 'Co wypisze:', ['xyz', 'xz', 'y', 'x'], 'getTextContent() zbiera tekst elementu i wszystkich elementów w środku.', M('', 'System.out.println(parse("<a>x<b>y</b>z</a>").getDocumentElement().getTextContent());')),
    19: Q('A', 'root.getFirstChild() zwraca #text zamiast <name>. Czemu?', ['Przed <name> jest nowa linia i wcięcie', 'Plik jest uszkodzony', 'Element <name> jest pusty', 'DOM zawsze dodaje na początku pusty element'], 'Szukaj pierwszego dziecka, które jest instancją Element.'),
    20: Q('D', 'Co wypisze:', ['name', 'Ala', 'null', '#text'], 'Pierwszym dzieckiem jest odstęp przed <name>.', M('', 'Document document = parse("<user> <name>Ala</name></user>");\nSystem.out.println(document.getDocumentElement().getFirstChild().getNodeName());')),
    21: Q('A', 'Jak przejść po NodeList?', ['Pętlą po indeksach: getLength() i item(i)', 'Pętlą for (Node n : lista)', 'Przez stream()', 'Metodą next(), aż zwróci pusty tekst'], 'NodeList nie jest kolekcją Javy. Item spoza zakresu zwraca null.'),
    22: Q('A', 'Do czego służy getAttributes()?', ['Do przejścia po atrybutach bez znania nazw', 'Do zmiany nazwy elementu', 'Do odczytu tekstu', 'Do pobrania atrybutów z całego dokumentu naraz'], 'Zwraca NamedNodeMap. Nie licz na kolejność z pliku.'),
    23: Q('D', 'Co wypisze:', ['Ala', 'pusty tekst', 'wyjątek', 'null'], 'Wartość węzła mają teksty i atrybuty, a nie elementy. Użyj getTextContent().', M('', 'System.out.println(parse("<name>Ala</name>").getDocumentElement().getNodeValue());')),
    24: Q('D', 'getElementsByTagName("email").item(0).getTextContent() rzuca NullPointerException. Kiedy?', ['Gdy e-mail jest pusty', 'Gdy e-mail nie ma @', 'Gdy dokument ma wcięcia', 'Gdy nie ma elementu <email>'], 'item(0) na pustej liście zwraca null. Sprawdź go albo użyj Optional.'),
    25: Q('C', 'Co wypisze:', ['wyjątek', 'pusty tekst', 'null', '0'], 'Nie ma takiego elementu, więc item(0) nie ma czego zwrócić.', M('', 'System.out.println(parse("<user/>").getElementsByTagName("email").item(0));')),
    26: Q('C', 'Co wypisze:', ['a &lt; b', 'a', 'a < b', 'wyjątek'], 'Parser zamienia &lt; z powrotem na zwykły znak.', M('', 'System.out.println(parse("<w>a &lt; b</w>").getDocumentElement().getTextContent());')),
    27: Q('D', 'Jak zapisać w XML tekst „a < b & c”?', ['Dokładnie tak samo', 'a \\< b \\& c', '"a < b & c"', 'a &lt; b &amp; c'], 'Biblioteka zrobi to sama, gdy użyjesz setTextContent().'),
    28: Q('B', 'Do czego służy <![CDATA[ … ]]>?', ['Do szyfrowania', 'Do wstawienia tekstu z < i & bez zmian', 'Do komentarzy', 'Do wskazania pliku, który trzeba dołączyć'], 'Np. fragmentu kodu. W środku nie może wystąpić ]]>.'),
    29: Q('D', 'Co wypisze:', ['błąd', '1&lt;2', 'CDATA', '1<2'], 'W CDATA znak < jest zwykłym znakiem.', M('', 'System.out.println(parse("<w><![CDATA[1<2]]></w>").getDocumentElement().getTextContent());')),
    30: Q('B', 'Budujesz XML przez "<name>" + name + "</name>". Kiedy się zepsuje?', ['Gdy imię jest długie', 'Gdy name zawiera & lub <', 'Gdy imię jest po polsku', 'Nigdy, bo znaczniki są poprawnie zamknięte'], 'Użytkownik mógłby też dopisać własne znaczniki.'),
    31: Q('C', 'Co wypisze:', ['poprawny', '1', 'błąd', 'pusty tekst'], 'Wartości atrybutów muszą być w cudzysłowach lub apostrofach, także liczby.', ZLE('<a id=1/>')),
    32: Q('C', 'Czemu parser XML nie przeczyta zwykłej strony HTML?', ['Strona jest za duża', 'HTML nie ma znaczników', 'HTML pozwala nie zamykać np. <br>', 'Parser zna tylko znaczniki napisane po polsku'], 'Do HTML służą inne biblioteki, np. jsoup.'),
    33: Q('A', '„Content is not allowed in prolog”. Od czego zacząć?', ['Od sprawdzenia, co jest przed pierwszym <', 'Od zwiększenia pamięci', 'Od dodania schematu', 'Od zmiany wersji XML z 1.0 na 2.0'], 'Zwykle przyszedł JSON, tekst błędu albo niewidoczny znak na początku.'),
    34: Q('B', 'Co wypisze:', ['poprawny', 'błąd', 'null', 'a'], 'Deklaracja <?xml musi być samym początkiem dokumentu, bez spacji przed nią.', ZLE(" <?xml version='1.0'?><a/>")),
    35: Q('C', 'Komunikat podaje linię 120, kolumnę 5. Skąd wziąć te liczby w kodzie?', ['Z Document', 'Z e.toString().length()', 'Z SAXParseException', 'Z atrybutu line, który dopisuje autor pliku'], 'getLineNumber() i getColumnNumber(). Pokaż je temu, kto przysłał plik.'),
    36: Q('D', 'Czym jest XXE?', ['Skrótem od „extra XML”', 'Szybszą wersją SAX', 'Błędem niezamkniętego znacznika', 'Atakiem, w którym XML wczytuje plik z serwera'], 'Wykorzystuje DOCTYPE i skróty (encje) z adresem pliku lub usługi.'),
    37: Q('A', 'Jak najprościej zablokować XXE w DocumentBuilderFactory?', ['Zabronić DOCTYPE', 'Usuwać znak &', 'Ograniczyć długość imienia', 'Czytać XML dwa razy i porównywać wyniki'], 'setFeature(".../disallow-doctype-decl", true). Zwykłe dane DOCTYPE nie potrzebują.'),
    38: Q('D', 'Czy DocumentBuilderFactory.newInstance() jest domyślnie odporny na XXE?', ['Tak, od Javy 8', 'Tak, w Windows', 'Tak, jeśli XML jest krótki', 'Nie, trzeba dopisać ustawienie'], 'W Javie 25 zwykły parser nadal wczytuje plik wskazany w encji.'),
    39: Q('D', 'Co ustawić w XMLInputFactory przed czytaniem obcego XML?', ['Większy bufor', 'Kodowanie ASCII', 'Limit elementów na 10', 'SUPPORT_DTD na false'], 'Domyślnie jest włączone. Ta zasada dotyczy każdego rodzaju parsera.'),
    40: Q('C', 'Encje rozwijają się dziesięć razy na każdym z dziewięciu poziomów. Czym to grozi?', ['Dłuższą nazwą pliku', 'Utratą kolorów', 'Zapchaniem pamięci', 'Zmianą kodowania na wszystkich poziomach'], 'To „bomba” XML: mały plik daje miliardy znaków. Java ma limit, a zakaz DOCTYPE usuwa problem.'),
    41: Q('C', 'Co wypisze:', ['null', 'Lód', 'Solaris', '2'], 'W XPath numeracja zaczyna się od 1, więc book[2] to druga książka.', M('', 'Document document = parse("<c><book>Lód</book><book>Solaris</book></c>");\nSystem.out.println(XPathFactory.newInstance().newXPath().evaluate("/c/book[2]", document));')),
    42: Q('A', 'Co wypisze:', ['2', '3', '//b', '0'], 'count() liczy wszystkie elementy pasujące do ścieżki.', M('', 'Document document = parse("<a><b/><b/><c/></a>");\nSystem.out.println(XPathFactory.newInstance().newXPath().evaluate("count(//b)", document));')),
    43: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Gdy nic nie pasuje, XPath odczytany jako tekst daje pusty tekst, a nie null.', M('', 'String result = XPathFactory.newInstance().newXPath().evaluate("//brak", parse("<a/>"));\nSystem.out.println(result.isEmpty());')),
    44: Q('D', 'Co znaczy //book[@lang=\'pl\']/title?', ['Pierwszy tytuł w dokumencie', 'Atrybut title książki', 'Książki, których tytuł to „pl”', 'Tytuły książek z atrybutem lang równym pl'], '// szuka na każdej głębokości, @ oznacza atrybut, a nawias to warunek.'),
    45: Q('B', 'Wklejasz tekst użytkownika do wyrażenia XPath. Co grozi?', ['Wolniejsze szukanie', 'Zmiana warunku, jak przy SQL injection', 'Zmiana dokumentu na dysku', 'Zapisanie tekstu użytkownika w każdym elemencie'], 'Podaj wartość jako zmienną: $id i setXPathVariableResolver().'),
    46: Q('C', 'Usuwasz elementy w pętli od 0 po getElementsByTagName(). Zostaje co drugi. Czemu?', ['removeChild() działa losowo', 'DOM usuwa z opóźnieniem', 'Lista skraca się w trakcie pętli', 'Parzyste elementy są chronione przed usunięciem'], 'NodeList pokazuje aktualny stan. Idź od końca albo najpierw skopiuj elementy do listy.'),
    47: Q('B', 'Co wypisze:', ['0', '1', '2', 'wyjątek'], 'Po usunięciu pierwszego drugi przesuwa się na indeks 0, a pętla idzie już do 1.', M('', 'Document document = parse("<a><b/><b/></a>");\nNodeList list = document.getElementsByTagName("b");\nfor (int i = 0; i < list.getLength(); i++) {\n    document.getDocumentElement().removeChild(list.item(i));\n}\nSystem.out.println(list.getLength());')),
    48: Q('A', 'Jak wybrać tylko bezpośrednie dzieci <product>?', ['Przejść po dzieciach i sprawdzić nazwę', 'getElementsByTagName("product")', 'getTextContent()', 'getAttribute("product") na elemencie głównym'], 'Albo XPath z jednym ukośnikiem: /products/product.'),
    49: Q('C', 'Do czego służy xmlns w elemencie głównym?', ['Do wersji pliku', 'Do adresu, pod którym leżą dane', 'Do odróżnienia takich samych nazw z różnych źródeł', 'Do ustawienia języka, w którym napisano nazwy'], 'Np. „adres” klienta i „adres” strony. To sama nazwa, parser nie otwiera tego adresu.'),
    50: Q('D', 'getElementsByTagNameNS() zawsze zwraca pustą listę. Co sprawdzić?', ['Wielkość pliku', 'Liczbę wątków', 'Czy dokument ma komentarze', 'Czy parser powstał przez newNSInstance()'], 'Zwykłe newInstance() nie rozpoznaje przestrzeni nazw.'),
    51: Q('D', 'Dostawca zmienił przedrostek z s: na sklep:. Twój kod szuka „s:cena”. Co poprawić?', ['Poprosić o powrót do s:', 'Szukać obu napisów', 'Usunąć dwukropek z pliku', 'Szukać po adresie przestrzeni i nazwie cena'], 'Przedrostek jest dowolny. Stały jest adres z xmlns.'),
    52: Q('C', 'Co wypisze:', ['b', 'x:a', 'null', 'a'], 'Zwykły parser nie dzieli nazwy na przedrostek i resztę, więc getLocalName() daje null.', M('', 'System.out.println(parse("<x:a xmlns:x=\'http://k.pl\'/>").getDocumentElement().getLocalName());')),
    53: Q('C', 'Czym StAX różni się od SAX?', ['StAX buduje drzewo', 'SAX nie zna atrybutów', 'W StAX to Twój kod prosi o następne zdarzenie', 'StAX czyta dokument od końca, a SAX od początku'], 'Dlatego kod ze StAX łatwiej podzielić na metody i przerwać w dowolnej chwili.'),
    54: Q('C', 'Co wypisze:', ['2', 'a', '3', '1'], 'Zdarzenie START_ELEMENT pojawia się dla <a>, <b> i <c>.', M('', 'var reader = javax.xml.stream.XMLInputFactory.newInstance()\n        .createXMLStreamReader(new StringReader("<a><b/><c/></a>"));\nint count = 0;\nwhile (reader.hasNext()) {\n    if (reader.next() == javax.xml.stream.XMLStreamConstants.START_ELEMENT) count++;\n}\nSystem.out.println(count);')),
    55: Q('B', 'W SAX tekst „Kos &amp; Syn” wychodzi jako samo „ Syn”. Czemu?', ['Znak & usuwa tekst', 'characters() przychodzi w kawałkach', 'SAX czyta ostatnie słowo', 'Tekst był za długi na jedną linię w pliku'], 'Dopisuj do StringBuilder, a odczytaj go w endElement().'),
    56: Q('B', 'Co wypisze:', ['1', '3', '0', '9'], 'Znak & przyszedł osobno, więc tekst rozpadł się na trzy kawałki.', M('static int calls = 0;', 'SAXParserFactory.newInstance().newSAXParser().parse(new InputSource(new StringReader("<a>x&amp;y</a>")),\n        new org.xml.sax.helpers.DefaultHandler() {\n            @Override\n            public void characters(char[] text, int start, int length) {\n                calls++;\n            }\n        });\nSystem.out.println(calls);')),
    57: Q('D', 'W SAX potrzebujesz tytułów tylko z <item>. Jak to wiedzieć?', ['Zapytać o rodzica', 'Cofnąć parser', 'Wczytać plik drugi raz', 'Zapamiętać w polu, że wszedłeś do <item>'], 'Parser nie pamięta drogi za Ciebie. Znacznik wyłącz w endElement().'),
    58: Q('B', 'Czym jest XSD?', ['Programem do rysowania drzew', 'Opisem, jak ma wyglądać dokument', 'Skróconym XML', 'Kopią zapasową tworzoną przez parser'], 'Mówi, jakie elementy są wymagane i jakiego są typu. Można nim sprawdzić plik przed odczytem.'),
    59: Q('C', 'Dokument jest dobrze zbudowany, ale nie pasuje do XSD. Co to znaczy?', ['Ma niezamknięty znacznik', 'Jest pusty', 'Składnia jest dobra, a dane niezgodne z umową', 'Parser DOM nie zdoła utworzyć z niego drzewa'], 'Np. brakuje obowiązkowego pola albo wiek jest ujemny.'),
    60: Q('A', 'Co lepiej umieścić w atrybucie?', ['Krótki identyfikator, np. id="7"', 'Długi opis w kilku akapitach', 'Listę zamówień', 'Dane, które same mają kilka pól w środku'], 'Atrybut to jeden prosty tekst i nie może się powtórzyć w elemencie.'),
    61: Q('D', 'Co wypisze:', ['1', '2', 'poprawny', 'błąd'], 'Ten sam atrybut nie może wystąpić dwa razy w jednym elemencie.', ZLE("<a id='1' id='2'/>")),
    62: Q('A', 'Dodajesz do dokumentu nowy element. Jakie kroki?', ['createElement(), setTextContent(), appendChild()', 'new Element("a")', 'parse() na nowym tekście i nic więcej', 'setAttribute() z nazwą i treścią nowego elementu'], 'Samo createElement() niczego nie wstawia. Element pojawi się po appendChild().'),
    63: Q('C', 'Co wypisze:', ['1', 'wyjątek', '0', 'b'], 'Element utworzono, ale nie dołączono go do drzewa.', M('', 'Document document = parse("<a/>");\ndocument.createElement("b");\nSystem.out.println(document.getElementsByTagName("b").getLength());')),
    64: Q('A', 'Czym zapisać Document do pliku?', ['Klasą Transformer', 'document.toString()', 'document.save()', 'Metodą getTextContent() elementu głównego'], 'transform(new DOMSource(document), new StreamResult(plik)).'),
    65: Q('A', 'Co wypisze:', ['[#document: null]', '<a/>', 'a', 'null'], 'toString() dokumentu nie zwraca XML. To tylko nazwa i wartość węzła.', M('', 'System.out.println(parse("<a/>"));')),
    66: Q('B', 'Który sposób sam zabezpieczy znak & przy zapisie?', ['String.format()', 'XMLStreamWriter.writeCharacters()', 'StringBuilder.append()', 'Files.writeString() z rozszerzeniem .xml'], 'Tak samo działa setTextContent() z Transformerem.'),
    67: Q('B', 'Zmieniasz jedną cenę w pliku 20 KB. Najprościej:', ['SAX i liczenie znaków', 'DOM: znajdź, setAttribute(), zapisz', 'Napisać plik od nowa z pamięci', 'Zamienić każdą liczbę w pliku przez replace()'], 'DOM zachowa resztę, także komentarze. Układ odstępów może się trochę zmienić.'),
    68: Q('B', 'Polskie litery z pliku XML to krzaczki, bo czytasz go przez new String(bajty). Co lepsze?', ['Zmienić czcionkę', 'Dać parserowi same bajty', 'Usunąć polskie litery', 'Zapisać plik jeszcze raz pod inną nazwą'], 'Parser odczyta kodowanie z <?xml … encoding="…"?>.'),
    69: Q('D', 'Plik deklaruje UTF-8, a zapisano go w ISO-8859-2. Co się stanie?', ['Parser zgadnie kodowanie', 'Polskie litery znikną', 'Nic, kodowanie to ozdoba', 'Zwykle wyjątek o złym bajcie'], 'Deklaracja musi zgadzać się z tym, jak plik naprawdę zapisano.'),
    70: Q('B', 'Co wypisze:', ['30', '31', '301', 'wyjątek'], 'Tekst z elementu trzeba zamienić na liczbę. strip() usuwa spacje.', M('', 'String text = parse("<age> 30 </age>").getDocumentElement().getTextContent();\nSystem.out.println(Integer.parseInt(text.strip()) + 1);')),
    71: Q('A', 'Integer.parseInt(element.getTextContent()) rzuca wyjątek dla poprawnego wieku. Najczęstszy powód?', ['Odstępy lub nowe linie w elemencie', 'Wiek jest nieparzysty', 'Liczby w XML są zawsze double', 'Parser zamienił cyfry na liczby rzymskie'], 'Dodaj strip() przed zamianą. W plikach z wcięciami to codzienność.'),
    72: Q('D', 'Co wypisze:', ['1', 'Ala', '0', '3'], 'W elemencie jest tylko „Ala”. Wcięcia i nowe linie też by się liczyły, ale tu ich nie ma.', M('', 'System.out.println(parse("<n>Ala</n>").getDocumentElement().getTextContent().length());')),
    73: Q('C', 'Cena w XML to 0.10. Jaki typ w Javie?', ['float', 'int', 'BigDecimal', 'double, a potem zaokrąglenie przy każdym dodawaniu'], 'new BigDecimal(tekst) zachowa dokładnie to, co jest w pliku.'),
    74: Q('A', 'Czym w środku jest plik .docx?', ['Archiwum ZIP z plikami XML', 'Jednym plikiem tekstowym', 'Obrazem strony', 'Zaszyfrowaną bazą danych programu Word'], 'Zmień nazwę kopii na .zip i zajrzyj do word/document.xml.'),
    75: Q('A', 'Która treść to SOAP?', ['Envelope, a w nim Body', 'Obiekt JSON z polem soap', 'Zwykły formularz', 'Adres URL z parametrami oddzielonymi znakiem &'], 'Błędy przychodzą w elemencie Fault, często z kodem HTTP 500.'),
    76: Q('B', 'Usługa SOAP zwróciła kod 500. Czy warto czytać treść?', ['Nie, zawsze jest pusta', 'Tak, bywa w niej Fault z powodem', 'Tak, bo 500 oznacza sukces', 'Nie, bo treść jest wtedy zaszyfrowana'], 'Np. „zły klucz”. Bez tego zobaczysz tylko ogólny błąd serwera.'),
    77: Q('A', 'Co mówi XML, czego nie widać w JSON?', ['Ma atrybuty, komentarze i przestrzenie nazw', 'Ma listy z nawiasami', 'Ma osobny typ liczbowy', 'Ma krótszy zapis tych samych danych niż JSON'], 'JSON jest zwykle krótszy i ma typy: liczba, tekst, true, null.'),
    78: Q('D', 'Zamieniasz XML na JSON. <phone> raz jest jeden, raz dwa. Na czym polega kłopot?', ['Telefon to nie tekst', 'JSON nie zna cyfr', 'Drugi numer trzeba usunąć', 'Raz wyjdzie tekst, a raz lista'], 'XML nie mówi, że element może się powtarzać. Ustal z góry, które pola są listami.'),
    79: Q('C', 'Co wypisze:', ['[]', '[Ala]', '[Ala, Ola]', '2'], 'Pętla dodała tekst każdego znalezionego elementu.', M('', 'NodeList nodes = parse("<d><p>Ala</p><p>Ola</p></d>").getElementsByTagName("p");\nList<String> names = new ArrayList<>();\nfor (int i = 0; i < nodes.getLength(); i++) names.add(nodes.item(i).getTextContent());\nSystem.out.println(names);')),
    80: Q('C', 'Co wypisze:', ['true', 'null', 'false', 'wyjątek'], 'Atrybutu nie ma, mimo że getAttribute() zwróciłby pusty tekst.', M('', 'System.out.println(parse("<a/>").getDocumentElement().hasAttribute("id"));')),
    81: Q('C', 'Co wypisze:', ['2', '1', '0', '3'], 'Szukanie rozróżnia wielkość liter, a w dokumencie jest „Book”.', M('', 'System.out.println(parse("<a><Book/></a>").getElementsByTagName("book").getLength());')),
    82: Q('B', 'Czym różnią się <opis/> i <opis></opis>?', ['Pierwszy to błąd', 'Niczym, to ten sam pusty element', 'Drugi zawiera spację', 'Pierwszy jest komentarzem, a drugi elementem'], 'Oba mają pusty tekst. Inaczej jest, gdy elementu nie ma wcale.'),
    83: Q('A', 'Jak wygląda komentarz w XML?', ['<!-- tekst -->', '// tekst', '/* tekst */', '# tekst, ale wyłącznie w pierwszej linii pliku'], 'Komentarz to osobny węzeł, więc też pojawi się w getChildNodes().'),
    84: Q('A', 'Co wypisze:', ['2', '1', '3', '0'], 'Dzieci to komentarz i element. Między nimi nie ma odstępów.', M('', 'System.out.println(parse("<a><!--x--><b/></a>").getDocumentElement().getChildNodes().getLength());')),
    85: Q('B', 'Czy można dać jeden DocumentBuilder kilku wątkom naraz?', ['Tak, zawsze', 'Nie, każdy wątek niech ma własny', 'Tak, gdy pliki są małe', 'Tylko wtedy, gdy wątki czytają ten sam plik'], 'Obiekt pamięta stan czytania. Tak samo Transformer i XPath.'),
    86: Q('B', 'Masz 50 klas i ich zapis w XML. Czym oszczędzić pisania?', ['Ręcznym DOM', 'JAXB albo Jackson XML', 'Metodą replace()', 'Osobnym programem dla każdej z tych klas'], 'Biblioteka zamieni klasy na XML i z powrotem. JAXB od Javy 11 trzeba dodać do projektu.'),
    87: Q('C', 'Wielki plik ma tysiące <order>, a każdy jest mały. Jaki pomysł jest dobry?', ['DOM na całość', 'Podział pliku co 1000 znaków', 'StAX do przechodzenia, a w pamięci jedno zamówienie', 'Wczytanie całości do jednego napisu i split()'], 'Po przetworzeniu zamówienia zapominasz o nim i bierzesz następne.'),
    88: Q('A', 'Plik 100 MB. Ile pamięci zajmie drzewo DOM?', ['Kilka razy więcej', 'Dokładnie 100 MB', 'Prawie nic', 'Połowę, bo nazwy znaczników zostaną usunięte'], 'Każdy element, tekst i odstęp to osobny obiekt.'),
    89: Q('C', 'Konsola pokazuje „[Fatal Error] :1:7…”, choć łapiesz wyjątek. Skąd to?', ['Z systemu Windows', 'Z drugiego wyjątku', 'Parser domyślnie wypisuje błędy', 'Z pliku, który zawiera ten tekst w środku'], 'Wyłącza to builder.setErrorHandler(null). Wyjątek nadal dostaniesz.'),
    90: Q('D', 'Co wypisze:', ['wyjątek', 'Lód', 'null', '35'], 'setAttribute() zastępuje starą wartość.', M('', 'Element book = parse("<book price=\'40\'/>").getDocumentElement();\nbook.setAttribute("price", "35");\nSystem.out.println(book.getAttribute("price"));')),
    91: Q('C', 'Jak podzielić się wynikiem z kimś, kto nie zna DOM?', ['Zwrócić Document', 'Zwrócić NodeList', 'Zamienić elementy na rekordy', 'Zwrócić numer linii, od której zaczynają się dane'], 'Reszta programu nie musi wtedy wiedzieć, że dane były w XML.'),
    92: Q('B', 'Co wypisze:', ['30', '55', '3055', '0'], 'sum() dodaje wartości wszystkich pasujących atrybutów: 30 i 25.', M('', 'Document document = parse("<c><b p=\'30\'/><b p=\'25\'/></c>");\nSystem.out.println(XPathFactory.newInstance().newXPath().evaluate("sum(//b/@p)", document));')),
    93: Q('B', 'Kontrahent przysłał plik XML z błędem. Co mu odpowiedzieć?', ['„Nie działa”', 'Numer linii, kolumny i opis', 'Cały ślad wyjątku', 'Nic, poprawić plik ręcznie i nie wspominać'], 'Ręczna poprawka wróci jutro z następnym plikiem.'),
    94: Q('A', 'Faktura ma trafić do urzędu. Co sprawdzić przed wysłaniem?', ['Zgodność z ogłoszonym XSD', 'Czy ma ładne wcięcia', 'Czy ma mniej niż 100 linii', 'Czy wszystkie nazwy są zapisane po angielsku'], 'Urząd zrobi to samo i odrzuci niezgodny dokument.'),
    95: Q('D', 'Co wypisze:', ['a', 'b', 'null', '#document'], 'Dokument jest węzłem nad elementem głównym.', M('', 'System.out.println(parse("<a/>").getDocumentElement().getParentNode().getNodeName());')),
    96: Q('B', 'Wgrywany plik SVG od użytkownika to też XML. O czym pamiętać?', ['O nazwie wielkimi literami', 'O XXE i skryptach w środku', 'O podwójnym zapisie', 'O zamianie każdego koloru na czarno-biały'], 'SVG może zawierać <script>. Najbezpieczniej zamienić go na PNG albo oczyścić.'),
    97: Q('D', 'Rekrutacja: „DOM czy SAX?” Co powiedzieć najpierw?', ['SAX jest zawsze lepszy', 'DOM jest zawsze lepszy', 'Oba są już usunięte z Javy', 'DOM trzyma całość w pamięci, SAX czyta raz po kolei'], 'Dodaj StAX jako wygodniejszy wybór do dużych plików.'),
    98: Q('B', 'Rekrutacja: „o czym pamiętasz, czytając XML od klienta?”', ['O kolorach składni', 'O wyłączeniu DOCTYPE', 'O nazwie pliku', 'O tym, by klient używał tej samej wersji Javy'], 'Potem o limicie rozmiaru i o brakujących elementach.'),
    99: Q('D', 'Co wypisze:', ['Ala', '<n>Ala</n>', 'null', 'n'], 'Nazwę elementu daje getTagName(), a tekst getTextContent().', M('', 'System.out.println(parse("<n>Ala</n>").getDocumentElement().getTagName());')),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['DOM nadaje się do plików każdej wielkości', 'Małe DOM, wielkie StAX, a DOCTYPE zawsze wyłącz', 'Odstępy w XML nigdy nie mają znaczenia', 'XML najwygodniej budować przez sklejanie tekstu'], 'Do tego XPath do pojedynczych wartości i biblioteka do zapisu.'),
  },
  grafiki: [
    { plik: 'q-wybor', pytania: [7, 9, 53, 97], svg: ['warstwy', { title: 'Trzy sposoby czytania XML',
      alt: 'DOM trzyma całe drzewo i pozwala wracać. StAX i SAX trzymają bieżący fragment i idą tylko naprzód.',
      rows: [{ name: 'DOM', desc: 'całe drzewo w pamięci, można wracać i zmieniać', tag: 'małe pliki', tone: 'net' }, { name: 'StAX', desc: 'Ty prosisz: next(), next(), next()', tag: 'wielkie pliki', tone: 'ok' }, { name: 'SAX', desc: 'parser woła Twoje startElement() i characters()', tag: 'wielkie pliki', tone: 'host' }], note: 'StAX i SAX idą tylko naprzód. Zapamiętaj sam, co będzie potrzebne później.' }] },
    { plik: 'q-zywa', pytania: [46, 47], svg: ['warstwy', { title: 'Usuwanie w pętli od początku',
      alt: 'Lista A B C D. i=0 usuwa A, zostaje B C D. i=1 usuwa C, zostaje B D. i=2 kończy pętlę. Zostały B i D.',
      rows: [{ name: 'i = 0', desc: 'A B C D, usuwam A', tag: 'zostaje B C D', tone: 'net' }, { name: 'i = 1', desc: 'pod indeksem 1 jest teraz C, usuwam C', tag: 'zostaje B D', tone: 'vio' }, { name: 'i = 2', desc: 'długość to 2, koniec pętli', tag: 'B D zostały', tone: 'no' }, { name: 'od końca', desc: 'D, C, B, A: przesunięcia nie przeszkadzają', tag: 'pusto', tone: 'ok' }], note: 'NodeList z getElementsByTagName() zmienia się razem z dokumentem.' }] },
    { plik: 'q-kawalki', pytania: [55, 56], svg: ['przeplyw', { title: 'SAX czyta <a>Kos &amp; Syn</a>',
      alt: 'startElement, potem characters trzy razy: Kos ze spacją, znak and, spacja Syn, na końcu endElement, w którym odczytujesz całość.',
      steps: [{ code: 'startElement', lines: ['wyczyść', 'StringBuilder'], tone: 'net' }, { code: 'characters', lines: ['„Kos ”', 'dopisz'], tone: 'vio' }, { code: 'characters', lines: ['„&”', 'dopisz'], tone: 'vio' }, { code: 'characters', lines: ['„ Syn”', 'dopisz'], tone: 'vio' }, { code: 'endElement', lines: ['odczytaj', '„Kos & Syn”'], tone: 'ok' }],
      note: 'Zapis „tekst = nowy kawałek” zostawiłby samo „ Syn”.' }] },
    { plik: 'q-brak', pytania: [10, 24, 82], svg: ['warstwy', { title: 'Nie ma wartości. Co dostaniesz?',
      alt: 'Brak atrybutu: pusty tekst. Brak elementu: null z item(0). Pusty element: pusty tekst. XPath bez wyniku: pusty tekst.',
      rows: [{ name: '<user/>', desc: 'getAttribute("id")', tag: '""', tone: 'vio' }, { name: '<user/>', desc: 'getElementsByTagName("email").item(0)', tag: 'null', tone: 'no' }, { name: '<email/>', desc: 'getTextContent()', tag: '""', tone: 'vio' }, { name: 'XPath //email', desc: 'evaluate() bez pasującego elementu', tag: '""', tone: 'vio' }], note: 'Pusty tekst nie zawsze znaczy „podano puste”. Pomaga hasAttribute().' }] },
    { plik: 'q-nazwy', pytania: [49, 51, 50], svg: ['warstwy', { title: 'Przestrzeń nazw: liczy się adres, a nie przedrostek',
      alt: 's:cena i sklep:cena z tym samym adresem to ten sam element. Cena z innym adresem to co innego.',
      rows: [{ name: '<s:cena>', desc: 'xmlns:s="http://sklep.pl/schemat"', tag: 'to samo', tone: 'ok' }, { name: '<sklep:cena>', desc: 'xmlns:sklep="http://sklep.pl/schemat"', tag: 'to samo', tone: 'ok' }, { name: '<s:cena>', desc: 'xmlns:s="http://kurier.pl/dostawa"', tag: 'co innego', tone: 'no' }], note: 'Szukaj przez getElementsByTagNameNS(adres, "cena").' }] },
  ],
};
