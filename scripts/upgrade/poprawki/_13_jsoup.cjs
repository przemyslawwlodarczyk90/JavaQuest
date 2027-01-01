// Klocki lekcji o Jsoup (13/25-26), wersja 1.18.1.
const { P, wc } = require('./_13_wspolne.cjs');
const PAK = {
  'org.jsoup': 'Connection HttpStatusException Jsoup',
  'org.jsoup.nodes': 'Document Element',
  'org.jsoup.safety': 'Safelist',
  'org.jsoup.select': 'Elements',
  'com.sun.net.httpserver': 'HttpServer',
  'java.net': 'InetSocketAddress SocketTimeoutException URI',
  'java.nio.charset': 'StandardCharsets',
  'java.util': 'ArrayList Arrays Comparator HashMap LinkedHashMap List Locale Map Objects Optional Set TreeMap',
  'java.util.stream': 'Collectors',
};
const IMPORTY = 'import org.jsoup.*;\nimport org.jsoup.nodes.*;\nimport org.jsoup.select.*;\nimport org.jsoup.safety.*;\nimport java.util.*;\nimport java.io.*;';
const Z = (b, o = {}) => P(b, { ...o, pak: { ...PAK, ...o.pak } });
const H = (html, nazwa = 'html') => `String ${nazwa} = """\n${wc(wc(html))}\n        """;`; // blok tekstu
const D = (html, baza) => `Document doc = Jsoup.parse("${html.replace(/"/g, '\\"')}"${baza ? `, "${baza}"` : ''});`;
const T = (...x) => x.join('\n\n');
const S = 'static String serve(String html) throws IOException { // mała strona na własnym komputerze\n    HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);\n    byte[] body = html.getBytes(StandardCharsets.UTF_8);\n    server.createContext("/", exchange -> {\n        exchange.getResponseHeaders().add("Content-Type", "text/html; charset=utf-8");\n        boolean missing = exchange.getRequestURI().getPath().equals("/brak");\n        exchange.sendResponseHeaders(missing ? 404 : 200, body.length);\n        exchange.getResponseBody().write(body);\n        exchange.close();\n    });\n    server.start();\n    return "http://127.0.0.1:" + server.getAddress().getPort();\n}';
module.exports = { PAK, IMPORTY, Z, H, D, T, S, wc };
