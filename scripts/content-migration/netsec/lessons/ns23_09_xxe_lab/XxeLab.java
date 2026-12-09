import com.fasterxml.jackson.core.StreamReadConstraints;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import javax.xml.XMLConstants;
import javax.xml.parsers.*;
import javax.xml.stream.*;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.stream.StreamResult;
import javax.xml.transform.stream.StreamSource;
import org.xml.sax.helpers.DefaultHandler;
import org.yaml.snakeyaml.LoaderOptions;
import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.constructor.Constructor;
import org.yaml.snakeyaml.constructor.SafeConstructor;

/**
 * Lab 23/09: parsery XML (DOM, SAX, StAX, Transformer), YAML (SnakeYAML 2.7) i JSON (Jackson 2.23) w JDK 25 —
 * zachowanie domyślne i po utwardzeniu. Ładunki: XXE z odczytem pliku, XXE jako SSRF (lokalny nasłuch liczy
 * połączenia), rozwinięcie encji („billion laughs”), globalny tag YAML tworzący obiekt, bomba aliasów YAML,
 * głęboko zagnieżdżony JSON. Uruchom: java -cp "libs/*" XxeLab.java WORKDIR   (wynik: JSON)
 */
public class XxeLab {
    static final AtomicInteger HITS = new AtomicInteger();
    static Path secret;
    static int port;

    /** klasa z efektem ubocznym w konstruktorze — model gadżetu dla YAML */
    public static class Marker {
        public static int created = 0;
        public Marker() { created++; }
    }

    static String xxeFile() { return "<?xml version=\"1.0\"?><!DOCTYPE z [<!ENTITY e SYSTEM \"" + secret.toUri() + "\">]><zamowienie><uwagi>&e;</uwagi></zamowienie>"; }
    static String xxeSsrf() { return "<?xml version=\"1.0\"?><!DOCTYPE z [<!ENTITY e SYSTEM \"http://127.0.0.1:" + port + "/xxe\">]><zamowienie><uwagi>&e;</uwagi></zamowienie>"; }
    static String laughs() {
        StringBuilder b = new StringBuilder("<?xml version=\"1.0\"?><!DOCTYPE z [<!ENTITY l0 \"hahahahaha\">");
        for (int i = 1; i <= 9; i++) b.append("<!ENTITY l").append(i).append(" \"").append(("&l" + (i - 1) + ";").repeat(10)).append("\">");
        return b.append("]><zamowienie><uwagi>&l9;</uwagi></zamowienie>").toString();
    }
    static final String NORMAL = "<?xml version=\"1.0\"?><zamowienie><uwagi>prosze o fakture</uwagi></zamowienie>";

    // ---------- parsery: domyślne i utwardzone ----------
    static String dom(String xml, boolean hard) throws Exception {
        DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
        if (hard) {
            f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true); // brak DOCTYPE = brak XXE i bomb
            f.setXIncludeAware(false);
            f.setExpandEntityReferences(false);
            f.setAttribute(XMLConstants.ACCESS_EXTERNAL_DTD, "");
            f.setAttribute(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "");
        }
        return f.newDocumentBuilder().parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8))).getDocumentElement().getTextContent();
    }

    static String sax(String xml, boolean hard) throws Exception {
        SAXParserFactory f = SAXParserFactory.newInstance();
        if (hard) {
            f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            f.setFeature("http://xml.org/sax/features/external-general-entities", false);
            f.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
        }
        StringBuilder text = new StringBuilder();
        f.newSAXParser().parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)), new DefaultHandler() {
            @Override public void characters(char[] ch, int s, int l) { text.append(ch, s, l); }
        });
        return text.toString();
    }

    static String stax(String xml, boolean hard) throws Exception {
        XMLInputFactory f = XMLInputFactory.newInstance();
        if (hard) {
            f.setProperty(XMLInputFactory.SUPPORT_DTD, false);
            f.setProperty(XMLInputFactory.IS_SUPPORTING_EXTERNAL_ENTITIES, false);
        }
        XMLStreamReader r = f.createXMLStreamReader(new StringReader(xml));
        StringBuilder text = new StringBuilder();
        while (r.hasNext()) { if (r.next() == XMLStreamConstants.CHARACTERS) text.append(r.getText()); }
        return text.toString();
    }

    static String transform(String xml, boolean hard) throws Exception {
        TransformerFactory f = TransformerFactory.newInstance();
        if (hard) {
            f.setAttribute(XMLConstants.ACCESS_EXTERNAL_DTD, "");
            f.setAttribute(XMLConstants.ACCESS_EXTERNAL_STYLESHEET, "");
        }
        StringWriter w = new StringWriter();
        f.newTransformer().transform(new StreamSource(new StringReader(xml)), new StreamResult(w));
        return w.toString().replaceAll("<\\?xml[^>]*>", "");
    }

    interface P { String parse(String s, boolean hard) throws Exception; }

    static Map<String, Object> run(String parser, String payload, String variant, java.util.concurrent.Callable<String> c, boolean secretCheck) {
        Map<String, Object> m = new LinkedHashMap<>();
        int before = HITS.get();
        int markerBefore = Marker.created;
        long t0 = System.nanoTime();
        m.put("parser", parser); m.put("ladunek", payload); m.put("wariant", variant);
        try {
            String r = c.call();
            m.put("wynik", r.length() > 80 ? r.substring(0, 80) + "… (" + r.length() + " znaków)" : r);
            m.put("blad", "");
            m.put("wyciek", secretCheck && r.contains("lab-secret"));
        } catch (Throwable e) {
            m.put("wynik", "");
            m.put("blad", e.getClass().getSimpleName() + ": " + String.valueOf(e.getMessage()).split("\n")[0]);
            m.put("wyciek", false);
        }
        m.put("ms", (System.nanoTime() - t0) / 1_000_000);
        m.put("polaczenia", HITS.get() - before);
        m.put("obiekty", Marker.created - markerBefore);
        return m;
    }

    public static void main(String[] a) throws Exception {
        Path work = Path.of(a[0]);
        Files.createDirectories(work);
        secret = work.resolve("secret.properties");
        Files.writeString(secret, "db.password=lab-secret-123");
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 10);
        s.createContext("/", ex -> { HITS.incrementAndGet(); byte[] b = "odpowiedz-wewnetrzna".getBytes(); ex.sendResponseHeaders(200, b.length); ex.getResponseBody().write(b); ex.close(); });
        s.start();
        port = s.getAddress().getPort();
        List<Map<String, Object>> rows = new ArrayList<>();
        Map<String, P> parsers = new LinkedHashMap<>();
        parsers.put("DOM (DocumentBuilder)", XxeLab::dom);
        parsers.put("SAX", XxeLab::sax);
        parsers.put("StAX (XMLInputFactory)", XxeLab::stax);
        parsers.put("Transformer", XxeLab::transform);
        Map<String, String> payloads = new LinkedHashMap<>();
        payloads.put("zwykłe zamówienie", NORMAL);
        payloads.put("XXE: odczyt pliku", xxeFile());
        payloads.put("XXE: żądanie HTTP (SSRF)", xxeSsrf());
        payloads.put("billion laughs (10^9 znaków)", laughs());
        for (var p : parsers.entrySet())
            for (boolean hard : new boolean[]{false, true})
                for (var pl : payloads.entrySet())
                    rows.add(run(p.getKey(), pl.getKey(), hard ? "utwardzony" : "domyślny", () -> p.getValue().parse(pl.getValue(), hard), true));

        // YAML
        String yGadget = "!!XxeLab$Marker {}";
        String yNormal = "id: 7\nitem: kubek\n";
        StringBuilder bomb = new StringBuilder("a: &a [\"x\",\"x\",\"x\",\"x\",\"x\",\"x\",\"x\",\"x\",\"x\"]\n");
        for (char c = 'b'; c <= 'i'; c++) bomb.append(c).append(": &").append(c).append(" [").append(String.join(",", Collections.nCopies(9, "*" + (char) (c - 1)))).append("]\n");
        LoaderOptions loose = new LoaderOptions();
        loose.setTagInspector(tag -> true);            // zachowanie jak w SnakeYAML 1.x
        loose.setMaxAliasesForCollections(Integer.MAX_VALUE);
        Yaml yLoose = new Yaml(new Constructor(loose)), yDefault = new Yaml(), ySafe = new Yaml(new SafeConstructor(new LoaderOptions()));
        for (var y : List.of(Map.entry("jak SnakeYAML 1.x (tagi dozwolone, bez limitu aliasów)", yLoose), Map.entry("SnakeYAML 2.7 domyślnie", yDefault), Map.entry("SafeConstructor", ySafe))) {
            rows.add(run("YAML", "zwykły dokument", y.getKey(), () -> String.valueOf((Object) y.getValue().load(yNormal)), false));
            rows.add(run("YAML", "globalny tag tworzący obiekt", y.getKey(), () -> String.valueOf(y.getValue().load(yGadget).getClass().getSimpleName()), false));
            rows.add(run("YAML", "bomba aliasów (9^9 elementów)", y.getKey(), () -> { Object o = y.getValue().load(bomb.toString()); return "wczytano " + o.getClass().getSimpleName(); }, false));
        }

        // JSON
        String deep = "[".repeat(5000) + "]".repeat(5000);
        String longStr = "{\"uwagi\":\"" + "x".repeat(30_000_000) + "\"}";
        ObjectMapper def = new ObjectMapper();
        ObjectMapper tight = new ObjectMapper();
        tight.getFactory().setStreamReadConstraints(StreamReadConstraints.builder().maxNestingDepth(64).maxStringLength(100_000).maxDocumentLength(1_000_000).build());
        ObjectMapper wide = new ObjectMapper();
        wide.getFactory().setStreamReadConstraints(StreamReadConstraints.builder().maxNestingDepth(Integer.MAX_VALUE).maxStringLength(Integer.MAX_VALUE).build());
        for (var j : List.of(Map.entry("limity zdjęte", wide), Map.entry("Jackson 2.23 domyślnie", def), Map.entry("limity aplikacji", tight))) {
            rows.add(run("JSON", "zwykły dokument", j.getKey(), () -> j.getValue().readTree("{\"id\":7,\"item\":\"kubek\"}").toString(), false));
            rows.add(run("JSON", "zagnieżdżenie 5000 poziomów", j.getKey(), () -> "wczytano, głębokość " + depth(j.getValue().readTree(deep)), false));
            rows.add(run("JSON", "napis 30 mln znaków", j.getKey(), () -> "wczytano " + j.getValue().readTree(longStr).get("uwagi").asText().length() + " znaków", false));
        }
        s.stop(0);
        StringBuilder sb = new StringBuilder("{\"java\":\"" + Runtime.version() + "\",\"wiersze\":[");
        for (int i = 0; i < rows.size(); i++) {
            sb.append(i > 0 ? "," : "").append('{');
            int j = 0;
            for (var kv : rows.get(i).entrySet()) {
                Object v = kv.getValue();
                sb.append(j++ > 0 ? "," : "").append('"').append(kv.getKey()).append("\":")
                  .append(v instanceof Boolean || v instanceof Number ? v.toString() : "\"" + v.toString().replace("\\", "/").replace("\"", "'").replaceAll("[\\x00-\\x1f]", " ") + "\"");
            }
            sb.append('}');
        }
        System.out.println(sb.append("]}"));
        System.exit(0);
    }

    static int depth(com.fasterxml.jackson.databind.JsonNode n) {
        int d = 0;
        while (n != null && n.size() > 0) { n = n.get(0); d++; }
        return d + 1;
    }
}
