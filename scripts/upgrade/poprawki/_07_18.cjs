// 07/18 wysylanie plikow: multipart, limity, nazwy, typ z bajtow, zapis, zip, pobieranie
const { auto, FILTR, FL, main, KL, metoda, PR, Q, SERWER, wciecie } = require('./_07_wspolne.cjs');
const SE = 'ServletException, IOException';
const post = (n, b, r = SE) => KL(n, metoda('doPost', b, r));
const get = (n, b, r) => KL(n, metoda('doGet', b, r));
const FORM = `// buduje treść multipart/form-data tak jak przeglądarka
static class Form {
    static final String BOUNDARY = "granica7f3a";
    private final ByteArrayOutputStream body = new ByteArrayOutputStream();

    Form text(String name, String value) {
        return part("name=\\"" + name + "\\"", null, value.getBytes(StandardCharsets.UTF_8));
    }

    Form file(String name, String fileName, String type, byte[] data) {
        return part("name=\\"" + name + "\\"; filename=\\"" + fileName + "\\"", type, data);
    }

    private Form part(String description, String type, byte[] data) {
        String head = "--" + BOUNDARY + "\\r\\nContent-Disposition: form-data; " + description + "\\r\\n"
                + (type == null ? "" : "Content-Type: " + type + "\\r\\n") + "\\r\\n"; // pusta linia kończy nagłówki
        body.writeBytes(head.getBytes(StandardCharsets.UTF_8));
        body.writeBytes(data);
        body.writeBytes("\\r\\n".getBytes(StandardCharsets.UTF_8));
        return this;
    }

    byte[] bytes() {
        return (body.toString(StandardCharsets.ISO_8859_1) + "--" + BOUNDARY + "--\\r\\n").getBytes(StandardCharsets.ISO_8859_1);
    }
}

static HttpResponse<String> upload(Server server, String path, Form form) throws IOException, InterruptedException {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + path);
    HttpRequest request = HttpRequest.newBuilder(address).header("Content-Type", "multipart/form-data; boundary=" + Form.BOUNDARY)
            .POST(HttpRequest.BodyPublishers.ofByteArray(form.bytes())).build();
    return HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
}

static byte[] utf8(String text) {
    return text.getBytes(StandardCharsets.UTF_8);
}

`;
const MULTI = `// to samo co @MultipartConfig(maxFileSize = …, maxRequestSize = …, fileSizeThreshold = …) nad klasą
static void multipart(Server server, String path, HttpServlet servlet, long maxFile, long maxRequest, int threshold) {
    Tomcat.addServlet(server.context, path, servlet).setMultipartConfigElement(new MultipartConfigElement("", maxFile, maxRequest, threshold));
    server.context.addServletMappingDecoded(path, path);
}

`;
const S = (kod, klocki = [FORM, MULTI], dod = []) => auto(SERWER + klocki.join('') + kod, dod);
const SHA = `static String sha256(byte[] data) {
    try {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data));
    } catch (NoSuchAlgorithmException e) {
        throw new IllegalStateException(e); // każda Java ma SHA-256
    }
}

`;
const DEL = `static void deleteFolder(Path folder) throws IOException {
    try (Stream<Path> files = Files.walk(folder)) {
        files.sorted(Comparator.reverseOrder()).forEach(file -> file.toFile().delete());
    }
}

`;
const FOL = 'private final Path folder;';
const KON = (n) => `private final Path folder;\n\n${n}(Path folder) {\n    this.folder = folder;\n}`;
const PNG = `static byte[] png(int width, int height) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    ImageIO.write(new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB), "png", bytes);
    return bytes.toByteArray();
}

`;
const IMG = ['awt.image.BufferedImage', 'javax.imageio.ImageIO'];
const U = (b, ind = 4) => `try (Server server = new Server()) {\n${wciecie(b, ind)}\n}`;
// pytania z trescia multipart
const M = (...cz) => cz.map(([n, f, t, d]) => `--G\r\nContent-Disposition: form-data; name="${n}"${f === null ? '' : `; filename="${f}"`}\r\n${t ? `Content-Type: ${t}\r\n` : ''}\r\n${d}\r\n`).join('') + '--G--\r\n';
const QM = (l, q, o, w, b, tresc, sp = {}) => Q(l, q, o, w, `// adres: /a\n@MultipartConfig\nclass PageServlet extends HttpServlet {\n${wciecie(metoda('doPost', b, SE), 4)}\n}`,
  { z: ['POST /a ' + tresc], h: ['Content-Type: multipart/form-data; boundary=G'], przed: 'context.setAllowCasualMultipartParsing(true);', ...sp });
const PLIK = M(['plik', 'a.txt', 'text/plain', 'abc']);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient chce dodać zdjęcie butów do opinii. Plik to nie kilka liter w formularzu, tylko miliony bajtów. Może też wcale nie być zdjęciem. Nauczysz się przyjąć plik, ograniczyć rozmiar, sprawdzić, co to jest, i zapisać go tak, żeby nikt nie nadpisał Twojej aplikacji.' },
    { naglowek: 'Upload plików — multipart/form-data i Part', nowyNaglowek: 'Formularz w kawałkach', tekst: 'Zwykły formularz wysyła jedną linię: `imie=Ala&miasto=Radom`. Plik się w niej nie zmieści. Dlatego formularz z plikiem wysyła kilka części, a każda ma własny opis. W serwlecie taka część to obiekt `Part`.' },
    { naglowek: 'multipart/form-data jak paczka z wieloma osobno zapakowanymi przedmiotami', nowyNaglowek: 'Paczka z przegródkami', tekst: 'Wyobraź sobie paczkę z przegródkami. W pierwszej jest kartka z opinią, w drugiej zdjęcie. Na każdej przegródce jest etykieta: nazwa pola, nazwa pliku, rodzaj. Etykietę pisze jednak klient, więc napis „zdjęcie” jeszcze nic nie znaczy. Trzeba zajrzeć do środka.' },
    { naglowek: 'Struktura ciała multipart/form-data', nowyNaglowek: 'Co naprawdę idzie przez sieć?', tekst: 'Części rozdziela granica, czyli tekst, którego nie ma w pliku:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Formularz z opinią i zdjęciem',
      alt: 'Granica, część opinia z tekstem super, granica, część plik z nazwą but.png i bajtami, granica końcowa z dwoma kreskami.',
      rows: [{ name: '--granica', desc: 'początek pierwszej części', tag: 'podział', tone: 'brak' }, { name: 'name="opinia"', desc: 'super buty', tag: 'zwykłe pole', tone: 'net' }, { name: '--granica', desc: 'początek drugiej części', tag: 'podział', tone: 'brak' }, { name: 'name="plik"', desc: 'filename="but.png", potem bajty zdjęcia', tag: 'plik', tone: 'ok' }, { name: '--granica--', desc: 'dwie kreski na końcu', tag: 'koniec', tone: 'brak' }], note: 'Granicę podaje nagłówek Content-Type. Bez niej serwer nie podzieli treści.' }] } },
    { naglowek: 'Wymóg: MultipartConfigElement na serwlecie', nowyNaglowek: 'Praktyka: formularz i zgoda na pliki', tekst: 'Formularz potrzebuje `enctype`, a serwlet adnotacji z limitami:', kod: `<form method="post" action="/opinia" enctype="multipart/form-data">
  <input name="tekst">
  <input type="file" name="plik" accept="image/png">
  <button>Wyślij</button>
</form>

@WebServlet("/opinia")
@MultipartConfig(
        maxFileSize = 2_000_000,          // jeden plik: 2 MB
        maxRequestSize = 5_000_000,       // cały formularz: 5 MB
        fileSizeThreshold = 100_000)      // większe części od razu na dysk, a nie do pamięci
public class ReviewServlet extends HttpServlet { }` },
    { naglowek: 'Odczyt uploadu w serwlecie', nowyNaglowek: 'Praktyka: odczyt', tekst: 'Pola tekstowe czytasz jak zwykle, a plik przez `getPart()`:', kod: `protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
    request.setCharacterEncoding("UTF-8");          // przed pierwszym odczytem
    Part file;
    try {
        file = request.getPart("plik");
    } catch (IllegalStateException e) {             // przekroczony limit
        response.sendError(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
        return;
    }
    if (file == null || file.getSize() == 0) {      // nic nie wybrano
        response.sendError(HttpServletResponse.SC_BAD_REQUEST);
        return;
    }
    String text = request.getParameter("tekst");
    try (InputStream data = file.getInputStream()) {
        photos.save(data);
    }
}` },
    { naglowek: 'Jak zaimplementować kompletny upload pliku', nowyNaglowek: 'Zanim zapiszesz plik', tekst: 'Każdy krok zatrzymuje inny kłopot:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Droga pliku do magazynu',
      alt: 'Kto wysyła, ile bajtów, co to jest naprawdę, nowa nazwa, zapis poza stroną.',
      steps: [{ code: 'kto?', lines: ['zalogowana', 'osoba'], tone: 'net' }, { code: 'ile?', lines: ['limit pliku', 'i całości'], tone: 'host' }, { code: 'co to?', lines: ['pierwsze', 'bajty'], tone: 'vio' }, { code: 'nazwa', lines: ['własna,', 'losowa'], tone: 'vio' }, { code: 'zapis', lines: ['poza folderem', 'strony'], tone: 'ok' }], note: 'Nazwa i rodzaj od klienta to tylko podpowiedź.' }] } },
    { naglowek: 'Klient — ręczne budowanie ciała multipart', nowyNaglowek: 'Praktyka: bezpieczny zapis', tekst: 'Nazwę wymyśla serwer. Oryginalną trzymaj tylko w bazie, do pokazania:', kod: `private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10};

try (InputStream data = file.getInputStream()) {
    if (!Arrays.equals(data.readNBytes(8), PNG)) {              // co jest w środku, a nie w nazwie
        response.sendError(HttpServletResponse.SC_UNSUPPORTED_MEDIA_TYPE);
        return;
    }
}
String id = UUID.randomUUID().toString();
Path target = Path.of("/dane/zdjecia", id + ".png");            // poza folderem aplikacji
try (InputStream data = file.getInputStream()) {                // nowy strumień, od początku
    Files.copy(data, target);
}
photos.insert(id, user, file.getSubmittedFileName());` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zdjęcia w opiniach, CV w PDF, import cennika z CSV.\n- W Springu: `MultipartFile` i ustawienie `spring.servlet.multipart.max-file-size`.\n- Duże pliki często idą prosto do magazynu S3, a serwer daje tylko podpisany adres.\n- Skaner antywirusowy sprawdza plik, zanim zobaczą go inni.' },
    { naglowek: 'Pułapka: brak skonfigurowanego MultipartConfigElement', nowyNaglowek: 'Pułapki', tekst: '- Brak `@MultipartConfig`: `getPart()` rzuca wyjątek, a `getParameter()` po cichu daje `null`.\n- Brak `enctype` w formularzu: przyjdzie sama nazwa pliku.\n- Bez limitów jeden klient zapełni dysk.\n- `getSubmittedFileName()` może zawierać `../`.\n- Typ z `getContentType()` wpisuje klient.\n- Po `write()` nie czytaj części drugi raz, bo plik mógł zostać przeniesiony.\n- Zły `boundary` daje pustą listę części, bez wyjątku.' },
    { naglowek: 'getPart() bez MultipartConfigElement', nowyNaglowek: 'Źle: zaufanie do etykiety', tekst: 'Plik o nazwie `../../ROOT/panel.jsp` stanie się częścią strony:', kod: `@WebServlet("/opinia")
@MultipartConfig                                                          // bez limitów
public class ReviewServlet extends HttpServlet {
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Part file = request.getPart("plik");
        if (file.getContentType().equals("image/png")) {                  // napis od klienta
            byte[] all = file.getInputStream().readAllBytes();            // cały plik w pamięci
            Files.write(Path.of("webapps/sklep/zdjecia", file.getSubmittedFileName()), all);
        }
    }
}` },
    { naglowek: 'Naprawa: MultipartConfigElement przed startem', nowyNaglowek: 'Dobrze: oddawanie pliku', tekst: 'Plik klienta też oddawaj ostrożnie, przez własny serwlet:', kod: `Photo photo = photos.find(request.getParameter("id"), user);          // czy ta osoba może go zobaczyć?
if (photo == null) {
    response.sendError(HttpServletResponse.SC_NOT_FOUND);
    return;
}
response.setContentType(photo.type());                                // typ ustalony przez serwer
response.setHeader("X-Content-Type-Options", "nosniff");              // przeglądarka ma nie zgadywać
response.setHeader("Content-Disposition", "attachment; filename*=UTF-8''"
        + URLEncoder.encode(photo.name(), StandardCharsets.UTF_8).replace("+", "%20"));
response.setContentLengthLong(Files.size(photo.path()));
Files.copy(photo.path(), response.getOutputStream());` },
    { naglowek: 'Katalog metod: Part', nowyNaglowek: 'Ściąga', tekst: 'Metody i kody odpowiedzi:', kod: `request.getPart("plik")            // jedna część albo null
request.getParts()                 // wszystkie, także pola tekstowe

part.getName()                     // nazwa pola
part.getSubmittedFileName()        // nazwa pliku od klienta, null dla zwykłego pola
part.getContentType()              // rodzaj według klienta
part.getSize()                     // bajty
part.getInputStream()              // treść, można otworzyć kilka razy
part.write("/pelna/sciezka")       // zapis, tylko raz
part.delete()                      // usuń plik tymczasowy

400  brak pliku albo złe pole
413  za duży
415  zły rodzaj
507  brak miejsca lub przekroczony przydział` },
    { naglowek: 'Kiedy używać multipart/form-data', nowyNaglowek: 'Multipart, surowe bajty czy S3?', tekst: '- Formularz w przeglądarce: multipart.\n- Program wysyła jeden plik: `PUT` z samymi bajtami jest prostszy.\n- Pliki po kilkaset megabajtów: magazyn typu S3 i wysyłanie w częściach.\n- Nie wkładaj pliku w JSON jako Base64: urośnie o jedną trzecią.' },
    { naglowek: 'Podsumowanie', tekst: 'Formularz z plikiem wysyła części, a serwlet potrzebuje `@MultipartConfig` z limitami. Nie ufaj nazwie ani rodzajowi. Sprawdź pierwsze bajty, nadaj własną nazwę, zapisz poza stroną i oddawaj przez serwlet, który sprawdza prawa.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Przyjmij plik i pole tekstowe. Pokaż nazwę pola, nazwę pliku, rodzaj, rozmiar i treść.', hint: 'getPart("plik") i getParameter("opinia"). Serwlet potrzebuje MultipartConfigElement.', solution: S(post('ReviewServlet', `Part file = request.getPart("plik");
String text = new String(file.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
response.getWriter().print(file.getName() + ", " + file.getSubmittedFileName() + ", " + file.getContentType() + ", " + file.getSize() + " B, [" + text + "], opinia: " + request.getParameter("opinia"));`) + main(U(`multipart(server, "/opinia", new ReviewServlet(), 1000, 2000, 0);
server.start();
Form form = new Form().text("opinia", "super").file("plik", "paragon.txt", "text/plain", utf8("kalosze 80"));
System.out.println(upload(server, "/opinia", form).body());
// plik, paragon.txt, text/plain, 10 B, [kalosze 80], opinia: super`))) },
    2: { prompt: 'Zbuduj ręcznie treść formularza z dwiema częściami i wypisz ją tak, jak idzie przez sieć. Policz, ile bajtów zajmuje opakowanie.', hint: 'Granica, nagłówki, pusta linia, dane. Na końcu granica z dwiema kreskami.', solution: auto(FORM.split('static HttpResponse<String> upload')[0] + main(`byte[] data = "kalosze 80".getBytes(StandardCharsets.UTF_8);
Form form = new Form().text("opinia", "super").file("plik", "paragon.txt", "text/plain", data);
System.out.print(new String(form.bytes(), StandardCharsets.UTF_8).replace("\\r\\n", "\\n"));
System.out.println("razem " + form.bytes().length + " B, dane " + (data.length + 5) + " B");
// Opakowanie to ok. 200 B. Przy zdjęciu 2 MB nic nie znaczy, a Base64 dodałoby 700 KB.`, '')) },
    3: { prompt: 'Pole z tekstem „żółte buty” przychodzi zepsute. Pokaż to i napraw jedną linią.', hint: 'request.setCharacterEncoding("UTF-8") przed pierwszym getParameter() lub getPart().', solution: S(`static class ReviewServlet extends HttpServlet {
    private final boolean fixed;

    ReviewServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        if (fixed) request.setCharacterEncoding("UTF-8");
        response.getWriter().print("żółte buty".equals(request.getParameter("opinia")) ? "dobrze" : "krzaki");
        response.getWriter().print(", nazwa pliku " + ("żółty.txt".equals(request.getPart("plik").getSubmittedFileName()) ? "dobrze" : "krzaki"));
    }
}

` + main(`for (boolean fixed : new boolean[]{false, true}) {
    try (Server server = new Server()) {
        multipart(server, "/opinia", new ReviewServlet(fixed), 1000, 2000, 0);
        server.start();
        Form form = new Form().text("opinia", "żółte buty").file("plik", "żółty.txt", "text/plain", utf8("x"));
        System.out.println(upload(server, "/opinia", form).body());
    }
}
// krzaki, nazwa pliku dobrze; dobrze, nazwa pliku dobrze
// Nagłówki części Tomcat czyta jako UTF-8, ale treść pól już nie. Najlepiej ustaw to filtrem dla całej aplikacji.`)) },
    4: { prompt: 'Rozróżnij trzy sytuacje: nie ma pola z plikiem, nic nie wybrano, plik jest pusty. Dla każdej daj 400 i jasny komunikat.', hint: 'Przeglądarka bez wyboru pliku i tak wysyła część z pustą nazwą.', solution: S(post('ReviewServlet', `Part file = request.getPart("plik");
String problem = null;
if (file == null || file.getSubmittedFileName() == null) problem = "brak pola plik";
else if (file.getSubmittedFileName().isBlank()) problem = "nic nie wybrano";
else if (file.getSize() == 0) problem = "plik jest pusty";
if (problem != null) response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
response.getWriter().print(problem == null ? "przyjeto" : problem);`) + main(U(`multipart(server, "/opinia", new ReviewServlet(), 1000, 2000, 0);
server.start();
List<Form> forms = List.of(new Form().text("opinia", "x"), new Form().file("plik", "", "application/octet-stream", new byte[0]),
        new Form().file("plik", "a.txt", "text/plain", new byte[0]), new Form().file("plik", "a.txt", "text/plain", utf8("x")));
for (Form form : forms) {
    HttpResponse<String> response = upload(server, "/opinia", form);
    System.out.println(response.statusCode() + " " + response.body());
}
// 400 brak pola plik, 400 nic nie wybrano, 400 plik jest pusty, 200 przyjeto`))) },
    5: { prompt: 'Przyjmij kilka zdjęć z jednego pola (multiple). Policz pliki i sumę bajtów, pomiń pola tekstowe. Najwyżej trzy pliki.', hint: 'getPart() da tylko pierwszy. Użyj getParts() i sprawdź nazwę pola.', solution: S(post('PhotosServlet', `List<Part> files = request.getParts().stream().filter(part -> part.getName().equals("zdjecia")).toList();
if (files.size() > 3) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("najwyzej 3 pliki");
    return;
}
response.getWriter().print(files.size() + " pliki, " + files.stream().mapToLong(Part::getSize).sum() + " B, getPart(): " + request.getPart("zdjecia").getSubmittedFileName());`) + main(U(`multipart(server, "/zdjecia", new PhotosServlet(), 1000, 5000, 0);
server.start();
Form form = new Form().text("album", "lato");
for (int i = 1; i <= 2; i++) form.file("zdjecia", i + ".png", "image/png", new byte[i * 100]);
System.out.println(upload(server, "/zdjecia", form).body()); // 2 pliki, 300 B, getPart(): 1.png
form.file("zdjecia", "3.png", "image/png", new byte[1]).file("zdjecia", "4.png", "image/png", new byte[1]);
System.out.println(upload(server, "/zdjecia", form).body()); // najwyzej 3 pliki`))) },
    6: { prompt: 'Zapomnij o konfiguracji multipart. Sprawdź dwie kolejności: najpierw getPart() i najpierw getParameter(). Która mówi, czego brakuje? Potem dodaj konfigurację.', hint: 'server.add() rejestruje serwlet bez zgody na części. Serwer dzieli treść tylko raz, przy pierwszym pytaniu.', solution: S(post('ReviewServlet', `try {
    String text = request.getHeader("X-Najpierw").equals("pole") ? request.getParameter("opinia") : null;
    Part file = request.getPart("plik");
    if (text == null) text = request.getParameter("opinia");
    response.getWriter().print("opinia " + text + ", plik " + (file != null));
} catch (IllegalStateException e) {
    response.getWriter().print("wyjatek: brak konfiguracji multipart");
}`) + `static String send(Server server, String first) throws IOException, InterruptedException {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/opinia");
    byte[] body = new Form().text("opinia", "super").file("plik", "a.txt", "text/plain", utf8("x")).bytes();
    HttpRequest request = HttpRequest.newBuilder(address).header("X-Najpierw", first).header("Content-Type", "multipart/form-data; boundary=" + Form.BOUNDARY)
            .POST(HttpRequest.BodyPublishers.ofByteArray(body)).build();
    return HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body();
}

` + main(`for (boolean configured : new boolean[]{false, true}) {
    try (Server server = new Server()) {
        if (configured) multipart(server, "/opinia", new ReviewServlet(), 1000, 2000, 0);
        else server.add("/opinia", new ReviewServlet());
        server.start();
        for (String first : List.of("plik", "pole")) System.out.println("najpierw " + first + ": " + send(server, first));
    }
}
// bez konfiguracji: wyjatek, a po getParameter() już tylko opinia null, plik false
// z konfiguracją: dwa razy opinia super, plik true. Pytaj najpierw o plik, bo wtedy błąd jest widoczny.`)) },
    7: { prompt: 'Ustaw limit 10 bajtów na plik i zwróć 413 zamiast 500. Sprawdź 10 i 11 bajtów. Co się stanie, gdy serwlet zapyta tylko o getParameter()?', hint: 'Przekroczony limit zgłasza getPart() jako IllegalStateException. getParameter() tylko odda null.', solution: S(post('PhotoServlet', `try {
    response.getWriter().print("przyjeto " + request.getPart("plik").getSize() + " B");
} catch (IllegalStateException e) {
    response.setStatus(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
    response.getWriter().print("najwyzej 10 B");
}`) + post('CarelessServlet', 'response.getWriter().print("opis: " + request.getParameter("opis"));', 'IOException') + main(U(`multipart(server, "/zdjecie", new PhotoServlet(), 10, 5000, 0);
multipart(server, "/nieuwazny", new CarelessServlet(), 10, 5000, 0);
server.start();
for (int size : new int[]{10, 11}) {
    HttpResponse<String> response = upload(server, "/zdjecie", new Form().file("plik", "a.png", "image/png", new byte[size]));
    System.out.println(size + " B: " + response.statusCode() + " " + response.body());
}
System.out.println(upload(server, "/nieuwazny", new Form().text("opis", "lato").file("plik", "a.png", "image/png", new byte[11])).body());
// 10 B: 200, 11 B: 413, opis: null. Zawsze najpierw wywołaj getParts() albo getPart().`))) },
    8: { prompt: 'Każdy plik mieści się w limicie, ale jest ich dużo. Dodaj limit całego formularza i sprawdź 1, 2 i 3 pliki po 400 bajtów.', hint: 'maxRequestSize liczy też granice i nagłówki części.', solution: S(post('PhotosServlet', `try {
    response.getWriter().print("przyjeto " + request.getParts().size());
} catch (IllegalStateException e) {
    response.setStatus(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
    response.getWriter().print("za duzo naraz");
}`) + main(U(`multipart(server, "/zdjecia", new PhotosServlet(), 500, 1200, 0);
server.start();
for (int count = 1; count <= 3; count++) {
    Form form = new Form();
    for (int i = 0; i < count; i++) form.file("zdjecia", i + ".png", "image/png", new byte[400]);
    HttpResponse<String> response = upload(server, "/zdjecia", form);
    System.out.println(count + " (" + form.bytes().length + " B): " + response.statusCode() + " " + response.body());
}
// 1: 200, 2: 200, 3: 413
// Przy bardzo dużej treści Tomcat może zerwać połączenie, zanim klient odczyta 413. Rozmiar sprawdź też w przeglądarce.`))) },
    9: { prompt: 'Napisz displayName(nazwa), która z nazwy od klienta zrobi bezpieczny tekst do pokazania. Sprawdź ścieżki, polskie znaki, znak nowej linii i 300 liter.', hint: 'Weź część po ostatnim / lub \\. Zostaw litery, cyfry, spację, kropkę, minus i podkreślenie.', solution: auto(`static String displayName(String name) {
    if (name == null) return "plik";
    String last = name.substring(Math.max(name.lastIndexOf('/'), name.lastIndexOf('\\\\')) + 1);
    String clean = last.replaceAll("[^\\\\p{L}\\\\p{N} ._-]", "").strip(); // \\\\p{L} to każda litera, także ż
    if (clean.length() > 60) clean = clean.substring(0, 60);
    return clean.isEmpty() || clean.matches("[.]+") ? "plik" : clean;
}

` + main(`for (String name : List.of("żółty but.png", "../../ROOT/panel.jsp", "C:\\\\Users\\\\Ala\\\\but.png", "a\\r\\nX-Zly: 1.png", "..", "")) {
    System.out.println("[" + name.replace("\\r\\n", "<CRLF>") + "] => " + displayName(name));
}
System.out.println("300 liter => " + displayName("a".repeat(300)).length());
// żółty but.png, panel.jsp, but.png, aX-Zly 1.png, plik, plik, 60
// To tylko tekst do pokazania. Na dysku użyj własnej, losowej nazwy.`, '')) },
    10: { prompt: 'Pokaż, jak nazwa „../ustawienia.txt” nadpisuje plik poza folderem zdjęć. Napraw dwiema warstwami: losowa nazwa i sprawdzenie ścieżki.', hint: 'folder.resolve(nazwa).normalize().startsWith(folder).', solution: S(DEL + `static Path unsafe(Path photos, String name) {
    return photos.resolve(name);
}

static Path inside(Path photos, String name) {
    Path target = photos.resolve(name).normalize();
    if (!target.startsWith(photos)) throw new IllegalArgumentException("poza folderem");
    return target;
}

` + main(`Path shop = Files.createTempDirectory("sklep");
Path photos = Files.createDirectory(shop.resolve("zdjecia"));
Path settings = Files.writeString(shop.resolve("ustawienia.txt"), "haslo=dobre");
String name = "../ustawienia.txt"; // tak wpisał klient
Files.writeString(unsafe(photos, name), "haslo=zlodziej");
System.out.println("przed: " + Files.readString(settings)); // haslo=zlodziej
Files.writeString(settings, "haslo=dobre");
try {
    Files.writeString(inside(photos, name), "haslo=zlodziej");
} catch (IllegalArgumentException e) {
    System.out.println("odrzucono: " + e.getMessage());
}
Path saved = Files.writeString(inside(photos, UUID.randomUUID() + ".txt"), "zdjecie");
System.out.println("po: " + Files.readString(settings) + ", zapisano w folderze: " + saved.getParent().equals(photos)); // haslo=dobre, true
deleteFolder(shop);`), []).replace(/\/\/ Tomcat na wolnym porcie[\s\S]*?\n}\n\n/, '').replace(/import (jakarta|org|java\.net|java\.util\.logging)\.[^\n]*\n/g, '') },
    11: { prompt: 'Rozpoznaj PNG, JPG i PDF po pierwszych bajtach. Plik HTML z nazwą but.png i typem image/png ma dostać 415.', hint: 'PNG: 89 50 4E 47, JPG: FF D8 FF, PDF: tekst %PDF.', solution: S(`static String realType(byte[] start) {
    String hex = HexFormat.of().withUpperCase().formatHex(start);
    if (hex.startsWith("89504E470D0A1A0A")) return "image/png";
    if (hex.startsWith("FFD8FF")) return "image/jpeg";
    if (hex.startsWith("25504446")) return "application/pdf"; // %PDF
    return null;
}

` + post('PhotoServlet', `Part file = request.getPart("plik");
String type;
try (InputStream data = file.getInputStream()) {
    type = realType(data.readNBytes(8)); // reszty pliku nie trzeba czytać
}
if (!"image/png".equals(type) && !"image/jpeg".equals(type)) response.setStatus(HttpServletResponse.SC_UNSUPPORTED_MEDIA_TYPE);
response.getWriter().print("klient: " + file.getContentType() + ", naprawde: " + type);`) + main(U(`multipart(server, "/zdjecie", new PhotoServlet(), 1000, 5000, 0);
server.start();
byte[] png = HexFormat.of().parseHex("89504E470D0A1A0A00");
for (byte[] data : List.of(png, utf8("<script>alert(1)</script>"), utf8("%PDF-1.7"))) {
    HttpResponse<String> response = upload(server, "/zdjecie", new Form().file("plik", "but.png", "image/png", data));
    System.out.println(response.statusCode() + " " + response.body());
}
// 200 naprawde: image/png; 415 naprawde: null; 415 naprawde: application/pdf`))) },
    12: { prompt: 'Odczytaj wymiary obrazka bez rozpakowania go do pamięci. Odrzuć większe niż 2000×2000. Zapisz obrazek od nowa, by zgubić doklejone dane.', hint: 'ImageIO.getImageReaders() i reader.getWidth(0). Plik PNG 1 MB może zająć w pamięci setki megabajtów.', solution: auto(PNG + `static byte[] clean(byte[] file) throws IOException {
    try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(file))) {
        var readers = ImageIO.getImageReaders(input);
        if (!readers.hasNext()) throw new IllegalArgumentException("to nie jest obrazek");
        ImageReader reader = readers.next();
        try {
            reader.setInput(input);
            int width = reader.getWidth(0), height = reader.getHeight(0); // czyta sam nagłówek
            if (width > 2000 || height > 2000) throw new IllegalArgumentException("za duży: " + width + "x" + height);
            ByteArrayOutputStream result = new ByteArrayOutputStream();
            ImageIO.write(reader.read(0), "png", result); // same piksele, bez dodatków
            return result.toByteArray();
        } finally {
            reader.dispose();
        }
    }
}

` + main(`ByteArrayOutputStream dirty = new ByteArrayOutputStream();
dirty.writeBytes(png(20, 10));
dirty.writeBytes("<script>alert(1)</script>".getBytes(StandardCharsets.UTF_8)); // nadal poprawny PNG
byte[] cleaned = clean(dirty.toByteArray());
System.out.println("dodatek przed: " + new String(dirty.toByteArray(), StandardCharsets.ISO_8859_1).contains("<script>")
        + ", po: " + new String(cleaned, StandardCharsets.ISO_8859_1).contains("<script>")); // true, false
for (byte[] file : List.of(png(2001, 1), "tekst".getBytes(StandardCharsets.UTF_8))) {
    try {
        clean(file);
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // za duży: 2001x1; to nie jest obrazek
    }
}`), [...IMG, 'javax.imageio.ImageReader', 'javax.imageio.stream.ImageInputStream']) },
    13: { prompt: 'Dwie osoby wysyłają to samo zdjęcie. Zapisz je raz, używając skrótu SHA-256 jako nazwy. Policz pliki na dysku.', hint: 'Najpierw zapis pod nazwą tymczasową, potem Files.move(). Gdy plik już jest, usuń tymczasowy.', solution: S(SHA + DEL + `static class PhotoServlet extends HttpServlet {
    ${KON('PhotoServlet').replace(/\n/g, '\n    ')}

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        byte[] data = request.getPart("plik").getInputStream().readAllBytes(); // mały limit, więc zmieści się w pamięci
        Path target = folder.resolve(sha256(data));
        Path fresh = Files.createTempFile(folder, "nowy", ".tmp");
        Files.write(fresh, data);
        Files.move(fresh, target, StandardCopyOption.REPLACE_EXISTING); // ta sama treść, więc podmiana nie szkodzi
        response.getWriter().print(target.getFileName().toString().substring(0, 8));
    }
}

` + main(`Path folder = Files.createTempDirectory("zdjecia");
try (Server server = new Server()) {
    multipart(server, "/zdjecie", new PhotoServlet(folder), 1000, 5000, 0);
    server.start();
    for (String text : List.of("but", "but", "kapec")) System.out.println(upload(server, "/zdjecie", new Form().file("plik", "a.png", "image/png", utf8(text))).body());
    try (Stream<Path> files = Files.list(folder)) {
        System.out.println("plików: " + files.count()); // 2
    }
}
deleteFolder(folder);
// Usuwaj dopiero wtedy, gdy nikt już tego zdjęcia nie używa. Licznik użyć trzymaj w bazie.`)) },
    14: { prompt: 'Zapisz plik 5 MB i policz jego skrót, trzymając w pamięci najwyżej 8 KB naraz. Porównaj skrót z oryginałem.', hint: 'DigestInputStream liczy skrót przy okazji czytania. Files.copy() czyta kawałkami.', solution: S(SHA + `static class BigServlet extends HttpServlet {
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        MessageDigest digest;
        try {
            digest = MessageDigest.getInstance("SHA-256");
        } catch (NoSuchAlgorithmException e) {
            throw new ServletException(e);
        }
        Path target = Files.createTempFile("duzy", ".bin");
        try (InputStream data = new java.security.DigestInputStream(request.getPart("plik").getInputStream(), digest)) {
            long size = Files.copy(data, target, StandardCopyOption.REPLACE_EXISTING);
            response.getWriter().print(size + " " + HexFormat.of().formatHex(digest.digest()));
        } finally {
            Files.delete(target); // w ćwiczeniu sprzątamy
        }
    }
}

` + main(U(`multipart(server, "/duzy", new BigServlet(), 10_000_000, 11_000_000, 8_192); // powyżej 8 KB część trafia na dysk
server.start();
byte[] data = new byte[5_000_000];
new java.util.Random(7).nextBytes(data);
String[] answer = upload(server, "/duzy", new Form().file("plik", "film.bin", "application/octet-stream", data)).body().split(" ");
System.out.println("rozmiar " + answer[0] + ", skrót zgodny: " + answer[1].equals(sha256(data))); // 5000000, true`))) },
    15: { prompt: 'Zapisz plik przez part.write() i spróbuj odczytać go drugi raz. Potem zrób to poprawnie: najpierw sprawdzenie, a na końcu jeden zapis.', hint: 'Dla części z dysku write() przenosi plik tymczasowy. Podaj pełną ścieżkę.', solution: S(DEL + `static class SaveServlet extends HttpServlet {
    ${KON('SaveServlet').replace(/\n/g, '\n    ')}

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Part file = request.getPart("plik");
        int first;
        try (InputStream data = file.getInputStream()) { // przed zapisem można czytać wiele razy
            first = data.read();
        }
        file.write(folder.resolve("zdjecie.bin").toAbsolutePath().toString());
        String second;
        try (InputStream data = file.getInputStream()) {
            second = "udany";
        } catch (IOException e) {
            second = "nieudany, plik przeniesiono";
        }
        response.getWriter().print("pierwszy znak " + (char) first + ", odczyt po write(): " + second);
    }
}

` + main(`Path folder = Files.createTempDirectory("zdjecia");
try (Server server = new Server()) {
    multipart(server, "/zapisz", new SaveServlet(folder), 1000, 5000, 1); // próg 1 B, więc części leżą na dysku
    server.start();
    System.out.println(upload(server, "/zapisz", new Form().file("plik", "a.bin", "application/octet-stream", utf8("but"))).body());
    System.out.println("zapisano: " + Files.readString(folder.resolve("zdjecie.bin"))); // but
}
deleteFolder(folder);
// Ścieżka względna w write() trafiłaby do folderu tymczasowego Tomcata.`)) },
    16: { prompt: 'Sprawdź, kiedy część trafia na dysk, a kiedy zostaje w pamięci. Policz pliki .tmp w trakcie i po żądaniu.', hint: 'fileSizeThreshold. Folder tymczasowy: atrybut ServletContext.TEMPDIR.', solution: S(`static long temporary(ServletContext context) throws IOException {
    Path folder = ((java.io.File) context.getAttribute(ServletContext.TEMPDIR)).toPath();
    try (Stream<Path> files = Files.list(folder)) {
        return files.filter(file -> file.toString().endsWith(".tmp")).count();
    }
}

` + post('PhotoServlet', `request.getParts();
response.getWriter().print("w trakcie " + temporary(getServletContext()));`) + main(`for (int threshold : new int[]{0, 1000}) {
    try (Server server = new Server()) {
        multipart(server, "/zdjecie", new PhotoServlet(), 5000, 10_000, threshold);
        server.start();
        String during = upload(server, "/zdjecie", new Form().file("plik", "a.png", "image/png", new byte[500])).body();
        Thread.sleep(200); // sprzątanie działa po wysłaniu odpowiedzi
        System.out.println("próg " + threshold + ": " + during + ", po " + temporary(server.context.getServletContext()));
    }
}
// próg 0: w trakcie 1, po 0; próg 1000: w trakcie 0, po 0
// Duży próg i 100 klientów naraz to dużo zajętej pamięci.`)) },
    17: { prompt: 'Wczytaj cennik z pliku CSV: „nazwa;cena”. Jeden zły wiersz odrzuca cały plik, a klient dostaje listę błędów z numerami linii.', hint: 'Excel dodaje na początku znak \\uFEFF. Najpierw sprawdź wszystko, potem podmień cennik.', solution: S(`static volatile Map<String, Integer> prices = Map.of("kalosze", 80);

` + post('ImportServlet', `response.setContentType("text/plain;charset=UTF-8");
String text = new String(request.getPart("plik").getInputStream().readAllBytes(), StandardCharsets.UTF_8);
if (text.startsWith("\\uFEFF")) text = text.substring(1); // znacznik z Excela
Map<String, Integer> fresh = new TreeMap<>();
List<String> errors = new ArrayList<>();
String[] lines = text.split("\\\\R");
for (int i = 0; i < lines.length; i++) {
    if (lines[i].isBlank()) continue;
    String[] cells = lines[i].split(";", -1);
    if (cells.length != 2 || cells[0].isBlank() || !cells[1].strip().matches("[1-9][0-9]{0,5}")) errors.add("linia " + (i + 1));
    else if (fresh.put(cells[0].strip(), Integer.valueOf(cells[1].strip())) != null) errors.add("linia " + (i + 1) + ": powtórzone");
}
if (!errors.isEmpty()) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print(errors);
    return;
}
prices = Map.copyOf(fresh); // wszystko albo nic
response.getWriter().print("wczytano " + fresh.size());`) + main(U(`multipart(server, "/cennik", new ImportServlet(), 100_000, 110_000, 0);
server.start();
for (String csv : List.of("kapcie;30\\nbuty;sto\\n;5\\nkapcie;31", "\\uFEFFkapcie;30\\r\\nżółte buty;120\\r\\n")) {
    HttpResponse<String> response = upload(server, "/cennik", new Form().file("plik", "cennik.csv", "text/csv", utf8(csv)));
    System.out.println(response.statusCode() + " " + response.body() + " " + new TreeMap<>(prices));
}
// 400 [linia 2, linia 3, linia 4: powtórzone] {kalosze=80}
// 200 wczytano 2 {kapcie=30, żółte buty=120}`))) },
    18: { prompt: 'Oddaj zapisany plik z polską nazwą. Tylko właściciel może go pobrać, a przeglądarka ma go zapisać, a nie otworzyć.', hint: 'Content-Disposition: attachment z filename*=UTF-8\'\'… oraz nosniff. Obcemu daj 404.', solution: S(`record Stored(String owner, String name, byte[] data) { }

static final Map<String, Stored> FILES = Map.of("7", new Stored("Ala", "żółty but.txt", "paragon".getBytes(StandardCharsets.UTF_8)));

` + get('DownloadServlet', `Stored file = FILES.get(String.valueOf(request.getParameter("id")));
String user = request.getHeader("X-Test-User"); // tylko w ćwiczeniu; w aplikacji z sesji
if (file == null || !file.owner().equals(user)) {
    response.setStatus(HttpServletResponse.SC_NOT_FOUND); // nie zdradzamy, że plik istnieje
    return;
}
String encoded = URLEncoder.encode(file.name(), StandardCharsets.UTF_8).replace("+", "%20");
response.setContentType("application/octet-stream");
response.setHeader("X-Content-Type-Options", "nosniff");
response.setHeader("Content-Disposition", "attachment; filename=\\"plik.txt\\"; filename*=UTF-8''" + encoded);
response.setContentLength(file.data().length);
response.getOutputStream().write(file.data());`) + main(`try (Server server = new Server().add("/plik", new DownloadServlet()).start()) {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/plik?id=7");
    for (String user : List.of("Ala", "Olek")) {
        HttpResponse<String> response = HttpClient.newHttpClient().send(HttpRequest.newBuilder(address).header("X-Test-User", user).build(), HttpResponse.BodyHandlers.ofString());
        System.out.println(user + " " + response.statusCode() + " [" + response.body() + "] " + response.headers().firstValue("Content-Disposition").orElse("-"));
    }
}
// Ala 200 [paragon] attachment; filename="plik.txt"; filename*=UTF-8''%C5%BC%C3%B3%C5%82ty%20but.txt; Olek 404 [] -`), []) },
    19: { prompt: 'Ktoś wysłał plik HTML ze skryptem jako „zdjęcie”. Pokaż, jaki typ dostanie następny klient, gdy serwer powtarza typ z wysyłki. Napraw listą typów.', hint: 'Typ wybierz z własnej mapy rozszerzeń. Resztę odrzuć przy przyjmowaniu.', solution: S(`static final Map<String, String> TYPES = Map.of("png", "image/png", "jpg", "image/jpeg", "txt", "text/plain");

static class StoreServlet extends HttpServlet {
    private final boolean fixed;
    private volatile byte[] data = new byte[0];
    private volatile String type;

    StoreServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Part file = request.getPart("plik");
        String name = String.valueOf(file.getSubmittedFileName()).toLowerCase(java.util.Locale.ROOT);
        String chosen = fixed ? TYPES.get(name.substring(name.lastIndexOf('.') + 1)) : file.getContentType();
        if (chosen == null) {
            response.setStatus(HttpServletResponse.SC_UNSUPPORTED_MEDIA_TYPE);
            return;
        }
        type = chosen;
        data = file.getInputStream().readAllBytes();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType(type);
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.getOutputStream().write(data);
    }
}

` + main(`for (boolean fixed : new boolean[]{false, true}) {
    try (Server server = new Server()) {
        multipart(server, "/zdjecie", new StoreServlet(fixed), 1000, 5000, 0);
        server.start();
        for (String name : List.of("but.html", "but.png")) {
            int code = upload(server, "/zdjecie", new Form().file("plik", name, "text/html", utf8("<script>alert(1)</script>"))).statusCode();
            System.out.println((fixed ? "po: " : "przed: ") + name + " " + code + ", klient dostaje " + server.send("GET", "/zdjecie").headers().firstValue("Content-Type").orElse("-"));
        }
    }
}
// przed: oba 200 i text/html, więc skrypt zadziała w imieniu oglądającego
// po: but.html 415, but.png 200 i image/png, czyli zepsuty obrazek zamiast skryptu`)) },
    20: { prompt: 'Rozpakuj ZIP od klienta bezpiecznie: bez wyjścia poza folder, najwyżej 3 pliki i 1000 bajtów po rozpakowaniu.', hint: 'Licz bajty, które naprawdę czytasz. Rozmiar wpisany w ZIP podaje nadawca.', solution: auto(DEL + `static byte[] zip(Map<String, byte[]> files) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ZipOutputStream zip = new ZipOutputStream(bytes)) {
        for (var file : files.entrySet()) {
            zip.putNextEntry(new ZipEntry(file.getKey()));
            zip.write(file.getValue());
        }
    }
    return bytes.toByteArray();
}

static int unpack(byte[] data, Path folder) throws IOException {
    int files = 0;
    int left = 1000;
    try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(data))) {
        for (ZipEntry entry = zip.getNextEntry(); entry != null; entry = zip.getNextEntry()) {
            Path target = folder.resolve(entry.getName()).normalize();
            if (!target.startsWith(folder)) throw new IllegalArgumentException("zła ścieżka");
            if (entry.isDirectory()) continue;
            if (++files > 3) throw new IllegalArgumentException("za dużo plików");
            byte[] content = zip.readNBytes(left + 1); // nigdy więcej, niż wolno
            left -= content.length;
            if (left < 0) throw new IllegalArgumentException("za duże po rozpakowaniu");
            Files.createDirectories(target.getParent());
            Files.write(target, content);
        }
    }
    return files;
}

` + main(`Map<String, byte[]> many = new TreeMap<>();
for (int i = 0; i < 4; i++) many.put(i + ".txt", new byte[1]);
for (Map<String, byte[]> files : List.of(Map.of("lato/but.txt", new byte[10]), Map.of("../panel.jsp", new byte[1]), many, Map.of("bomba.txt", new byte[5_000_000]))) {
    Path folder = Files.createTempDirectory("zip");
    byte[] data = zip(files);
    try {
        System.out.println("rozpakowano " + unpack(data, folder));
    } catch (IllegalArgumentException e) {
        System.out.println("odrzucono: " + e.getMessage() + (data.length > 1000 ? " (ZIP miał " + data.length / 1000 + " KB)" : ""));
    }
    deleteFolder(folder);
}
// rozpakowano 1; zła ścieżka; za dużo plików; za duże po rozpakowaniu: 5 MB z kilku KB`)) },
    21: { prompt: 'Każda osoba ma przydział 1000 bajtów. Dwa pliki po 600 wysłane naraz nie mogą się oba zmieścić. Po usunięciu miejsce ma wrócić.', hint: 'Sprawdzenie i dodanie w jednym kroku: ConcurrentHashMap.compute().', solution: auto(`static class Quota {
    private static final long LIMIT = 1000;
    private final Map<String, Long> used = new ConcurrentHashMap<>();

    boolean reserve(String user, long size) { // przed zapisem
        AtomicBoolean ok = new AtomicBoolean();
        used.compute(user, (name, old) -> {
            long before = old == null ? 0 : old;
            ok.set(before + size <= LIMIT);
            return ok.get() ? before + size : before;
        });
        return ok.get();
    }

    void release(String user, long size) { // po usunięciu albo nieudanym zapisie
        used.computeIfPresent(user, (name, old) -> Math.max(0, old - size));
    }
}

` + main(`Quota quota = new Quota();
List<CompletableFuture<Boolean>> uploads = new ArrayList<>();
for (int i = 0; i < 2; i++) uploads.add(CompletableFuture.supplyAsync(() -> quota.reserve("Ala", 600)));
System.out.println("przyjęte: " + uploads.stream().filter(CompletableFuture::join).count()); // 1
System.out.println("Olek: " + quota.reserve("Olek", 1000)); // true
quota.release("Ala", 600);
System.out.println("Ala po usunięciu: " + quota.reserve("Ala", 1000)); // true
// Przy kilku serwerach licz w bazie: UPDATE … SET zajete = zajete + ? WHERE osoba = ? AND zajete + ? <= 1000`, '')) },
    22: { prompt: 'Po przyjęciu pliku przekieruj na jego stronę kodem 303. Sprawdź, że odświeżenie nie zapisuje pliku drugi raz.', hint: 'Numer pliku w adresie: /plik/1. Strona czyta go z getPathInfo().', solution: S(`static final Map<String, String> NAMES = new ConcurrentHashMap<>();

` + post('UploadServlet', `String id = String.valueOf(NAMES.size() + 1); // w aplikacji UUID albo numer z bazy
NAMES.put(id, String.valueOf(request.getPart("plik").getSize()));
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/plik/" + id);`) + get('FileServlet', `String size = NAMES.get(String.valueOf(request.getPathInfo()).replaceFirst("/", ""));
if (size == null) response.setStatus(HttpServletResponse.SC_NOT_FOUND);
response.getWriter().print(size == null ? "brak" : "plik ma " + size + " B");`) + main(U(`multipart(server, "/wyslij", new UploadServlet(), 1000, 5000, 0);
server.add("/plik/*", new FileServlet()).start();
HttpResponse<String> response = upload(server, "/wyslij", new Form().file("plik", "a.txt", "text/plain", utf8("abc")));
String location = response.headers().firstValue("Location").orElseThrow();
System.out.println(response.statusCode() + " " + location); // 303 /plik/1
for (int i = 0; i < 3; i++) System.out.println(server.get(location)); // plik ma 3 B
System.out.println("zapisanych: " + NAMES.size() + ", /plik/9: " + server.send("GET", "/plik/9").statusCode()); // 1, 404`))) },
    23: { prompt: 'Sprawdź klucz w filtrze, zanim serwer zacznie zapisywać plik. Udowodnij, że przy odmowie części nie zostały odczytane.', hint: 'Klucz bierz z nagłówka. getParameter() w filtrze wczytałby cały formularz razem z plikiem.', solution: S(`static final AtomicInteger PARSED = new AtomicInteger();

` + FL('KeyFilter', `if (!"k7".equals(request.getHeader("X-Api-Key"))) {
    response.setHeader("Connection", "close"); // reszty pliku nie czekamy
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
chain.doFilter(request, response);`) + post('PhotoServlet', 'request.getParts();\nPARSED.incrementAndGet();\nresponse.getWriter().print("przyjeto");') + main(U(`multipart(server, "/zdjecie", new PhotoServlet(), 1000, 5000, 0);
filter(server, "klucz", new KeyFilter(), "/*");
server.start();
Form form = new Form().file("plik", "a.png", "image/png", new byte[500]);
System.out.println("bez klucza: " + upload(server, "/zdjecie", form).statusCode() + ", odczytane formularze " + PARSED); // 401, 0
URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/zdjecie");
HttpRequest request = HttpRequest.newBuilder(address).header("X-Api-Key", "k7").header("Content-Type", "multipart/form-data; boundary=" + Form.BOUNDARY)
        .POST(HttpRequest.BodyPublishers.ofByteArray(form.bytes())).build();
System.out.println("z kluczem: " + HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).statusCode() + ", odczytane formularze " + PARSED); // 200, 1`)), [FORM, MULTI, FILTR]) },
    24: { prompt: 'Wyślij plik z dysku klientem Javy bez wczytywania go do pamięci. Serwer ma potwierdzić rozmiar.', hint: 'BodyPublishers.concat(początek, ofFile(plik), koniec).', solution: S(post('PhotoServlet', 'response.getWriter().print(request.getPart("plik").getSize());') + `static HttpRequest.BodyPublisher body(Path file, String boundary) throws IOException {
    String head = "--" + boundary + "\\r\\nContent-Disposition: form-data; name=\\"plik\\"; filename=\\"film.bin\\"\\r\\nContent-Type: application/octet-stream\\r\\n\\r\\n";
    return HttpRequest.BodyPublishers.concat(HttpRequest.BodyPublishers.ofString(head),
            HttpRequest.BodyPublishers.ofFile(file), // czyta kawałkami w trakcie wysyłania
            HttpRequest.BodyPublishers.ofString("\\r\\n--" + boundary + "--\\r\\n"));
}

` + main(`Path file = Files.createTempFile("film", ".bin");
Files.write(file, new byte[3_000_000]);
try (Server server = new Server()) {
    multipart(server, "/film", new PhotoServlet(), 5_000_000, 6_000_000, 8_192);
    server.start();
    String boundary = "granica" + UUID.randomUUID(); // losowa, więc nie trafi się w pliku
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/film"))
            .timeout(Duration.ofSeconds(20)).header("Content-Type", "multipart/form-data; boundary=" + boundary).POST(body(file, boundary)).build();
    System.out.println(HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body()); // 3000000
} finally {
    Files.delete(file);
}`), [MULTI]) },
    25: { prompt: 'Zrób API do zdjęć bez multipart: PUT /zdjecia/but.png z samymi bajtami. Nowe: 201, podmiana: 204, za duże: 413, zła nazwa: 400.', hint: 'Czytaj najwyżej limit + 1 bajt przez readNBytes(). Nazwę sprawdź wzorem.', solution: S(`static class PhotoApi extends HttpServlet {
    private static final int LIMIT = 100;
    private final Map<String, byte[]> photos = new ConcurrentHashMap<>();

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String path = request.getPathInfo();
        if (path == null || !path.matches("/[a-z0-9-]{1,40}\\\\.png")) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }
        byte[] data = request.getInputStream().readNBytes(LIMIT + 1);
        if (data.length > LIMIT) {
            response.setStatus(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
            return;
        }
        response.setStatus(photos.put(path, data) == null ? HttpServletResponse.SC_CREATED : HttpServletResponse.SC_NO_CONTENT);
    }
}

static int put(Server server, String path, int size) throws IOException, InterruptedException {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + path);
    HttpRequest request = HttpRequest.newBuilder(address).header("Content-Type", "image/png").PUT(HttpRequest.BodyPublishers.ofByteArray(new byte[size])).build();
    return HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.discarding()).statusCode();
}

` + main(`try (Server server = new Server().add("/zdjecia/*", new PhotoApi()).start()) {
    System.out.println(put(server, "/zdjecia/but.png", 50) + " " + put(server, "/zdjecia/but.png", 60) + " " + put(server, "/zdjecia/but.png", 101) + " " + put(server, "/zdjecia/But.exe", 5));
}
// 201 204 413 400. Bez opakowania łatwiej, ale zwykły formularz w przeglądarce tego nie wyśle.`), []) },
    26: { prompt: 'Sprawdź trzy zepsute żądania: JSON zamiast multipart, zły boundary i ucięta treść. Zamiast 500 zwróć 415 i 400.', hint: 'Najpierw getContentType(). Zły boundary daje pustą listę części, a ucięcie wyjątek.', solution: S(post('UploadServlet', `String type = request.getContentType();
if (type == null || !type.startsWith("multipart/form-data")) {
    response.setStatus(HttpServletResponse.SC_UNSUPPORTED_MEDIA_TYPE);
    response.getWriter().print("wyslij multipart/form-data");
    return;
}
String problem = null;
try {
    if (request.getParts().isEmpty()) problem = "brak czesci, zly boundary?";
} catch (IOException | ServletException e) {
    problem = "uszkodzona tresc";
}
if (problem != null) response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
response.getWriter().print(problem == null ? "przyjeto" : problem);`) + `static String send(Server server, String type, byte[] body) throws IOException, InterruptedException {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/wyslij");
    HttpRequest request = HttpRequest.newBuilder(address).header("Content-Type", type).POST(HttpRequest.BodyPublishers.ofByteArray(body)).build();
    HttpResponse<String> response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
    return response.statusCode() + " " + response.body();
}

` + main(U(`multipart(server, "/wyslij", new UploadServlet(), 1000, 5000, 0);
server.start();
byte[] body = new Form().file("plik", "a.txt", "text/plain", utf8("abc")).bytes();
String good = "multipart/form-data; boundary=" + Form.BOUNDARY;
System.out.println(send(server, "application/json", utf8("{}")));
System.out.println(send(server, "multipart/form-data; boundary=inna", body));
System.out.println(send(server, good, Arrays.copyOf(body, body.length - 30)));
System.out.println(send(server, good, body));
// 415, 400 brak czesci, 400 uszkodzona tresc, 200 przyjeto`))) },
    27: { prompt: 'Pokazuj postęp zapisu dużego pliku co 25%. Policz go z przeczytanych bajtów i nie wypisuj tego samego progu dwa razy.', hint: 'Pętla read(buffer). Próg: przeczytane * 100 / rozmiar / 25 * 25.', solution: auto(`static void copy(InputStream input, OutputStream output, long size) throws IOException {
    byte[] buffer = new byte[8_192];
    long done = 0;
    long shown = 0;
    for (int count = input.read(buffer); count != -1; count = input.read(buffer)) {
        output.write(buffer, 0, count); // tylko tyle, ile przeczytano
        done += count;
        long step = done * 100 / size / 25 * 25;
        if (step > shown) {
            shown = step;
            System.out.print(step + "% ");
        }
    }
    System.out.println("zapisano " + done);
}

` + main(`copy(new ByteArrayInputStream(new byte[1_000_000]), OutputStream.nullOutputStream(), 1_000_000);
copy(new ByteArrayInputStream(new byte[10]), OutputStream.nullOutputStream(), 10);
// 25% 50% 75% 100% zapisano 1000000; 100% zapisano 10
// W przeglądarce postęp wysyłania pokazuje zdarzenie xhr.upload.onprogress.`)) },
    28: { prompt: 'Zrób miniaturę: najdłuższy bok 100 pikseli, proporcje bez zmian, małych obrazków nie powiększaj.', hint: 'Skala = min(1, 100 / dłuższy bok). Rysuj przez Graphics2D.drawImage().', solution: auto(PNG + `static BufferedImage thumbnail(byte[] file, int max) throws IOException {
    BufferedImage image = ImageIO.read(new ByteArrayInputStream(file));
    if (image == null) throw new IllegalArgumentException("to nie jest obrazek"); // ImageIO nie rzuca wyjątku
    double scale = Math.min(1.0, (double) max / Math.max(image.getWidth(), image.getHeight()));
    int width = Math.max(1, (int) Math.round(image.getWidth() * scale));
    int height = Math.max(1, (int) Math.round(image.getHeight() * scale));
    BufferedImage small = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
    Graphics2D graphics = small.createGraphics();
    graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
    graphics.drawImage(image, 0, 0, width, height, null);
    graphics.dispose();
    return small;
}

` + main(`System.setProperty("java.awt.headless", "true"); // serwer nie ma ekranu
for (int[] size : new int[][]{{800, 400}, {300, 900}, {40, 20}, {1000, 1}}) {
    BufferedImage small = thumbnail(png(size[0], size[1]), 100);
    System.out.println(size[0] + "x" + size[1] + " => " + small.getWidth() + "x" + small.getHeight());
}
// 100x50, 33x100, 40x20, 100x1. Wymiary sprawdź przed wczytaniem, a miniatury rób w tle.`), [...IMG, 'awt.Graphics2D', 'awt.RenderingHints']) },
    29: { prompt: 'Usuń pliki, o których baza nic nie wie, ale tylko starsze niż dobę. Świeży plik może właśnie czekać na zapis w bazie.', hint: 'Files.getLastModifiedTime(). W ćwiczeniu cofnij czas przez setLastModifiedTime().', solution: auto(DEL + `static int cleanUp(Path folder, Set<String> known, Instant now) throws IOException {
    int removed = 0;
    List<Path> files;
    try (Stream<Path> list = Files.list(folder)) {
        files = list.toList();
    }
    for (Path file : files) {
        boolean old = Files.getLastModifiedTime(file).toInstant().isBefore(now.minus(Duration.ofDays(1)));
        if (old && !known.contains(file.getFileName().toString()) && Files.deleteIfExists(file)) removed++;
    }
    return removed;
}

` + main(`Path folder = Files.createTempDirectory("zdjecia");
Instant now = Instant.now();
for (String name : List.of("w-bazie.png", "porzucony.png", "swiezy.png")) {
    Path file = Files.write(folder.resolve(name), new byte[1]);
    if (!name.startsWith("swiezy")) Files.setLastModifiedTime(file, java.nio.file.attribute.FileTime.from(now.minus(Duration.ofDays(2))));
}
System.out.println("usunięto " + cleanUp(folder, Set.of("w-bazie.png"), now)); // 1
try (Stream<Path> files = Files.list(folder)) {
    System.out.println(files.map(file -> file.getFileName().toString()).sorted().toList()); // [swiezy.png, w-bazie.png]
}
deleteFolder(folder);`)) },
    30: { prompt: 'Złóż przyjmowanie zdjęć: limit, prawdziwy typ, losowa nazwa, zapis poza stroną, 303 i pobieranie z własnym typem. Sprawdź dobry plik, HTML i za duży.', hint: 'Jeden serwlet: doPost() zapisuje, doGet() oddaje. Numer zdjęcia sprawdź wzorem UUID.', solution: S(DEL + `static class PhotoServlet extends HttpServlet {
    private static final byte[] PNG = HexFormat.of().parseHex("89504E470D0A1A0A");
    ${KON('PhotoServlet').replace(/\n/g, '\n    ')}

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Part file;
        try {
            file = request.getPart("plik");
        } catch (IllegalStateException e) {
            response.setStatus(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
            return;
        }
        if (file == null || file.getSize() == 0) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }
        try (InputStream data = file.getInputStream()) {
            if (!Arrays.equals(data.readNBytes(8), PNG)) {
                response.setStatus(HttpServletResponse.SC_UNSUPPORTED_MEDIA_TYPE);
                return;
            }
        }
        String id = UUID.randomUUID().toString();
        try (InputStream data = file.getInputStream()) {
            Files.copy(data, folder.resolve(id + ".png"));
        }
        response.setStatus(HttpServletResponse.SC_SEE_OTHER);
        response.setHeader("Location", request.getContextPath() + "/zdjecie?id=" + id);
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String id = String.valueOf(request.getParameter("id"));
        Path file = folder.resolve(id + ".png");
        if (!id.matches("[0-9a-f-]{36}") || !Files.exists(file)) { // żadnych kropek i ukośników
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            return;
        }
        response.setContentType("image/png");
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setContentLengthLong(Files.size(file));
        Files.copy(file, response.getOutputStream());
    }
}

` + main(`Path folder = Files.createTempDirectory("zdjecia");
try (Server server = new Server()) {
    multipart(server, "/zdjecie", new PhotoServlet(folder), 100, 2000, 0);
    server.start();
    byte[] png = Arrays.copyOf(PhotoServlet.PNG, 50);
    HttpResponse<String> saved = upload(server, "/zdjecie", new Form().file("plik", "../../but.png", "image/png", png));
    HttpResponse<String> shown = server.send("GET", saved.headers().firstValue("Location").orElseThrow());
    System.out.println(saved.statusCode() + ", potem " + shown.statusCode() + " " + shown.headers().firstValue("Content-Type").orElse("-") + " " + shown.headers().firstValue("Content-Length").orElse("-") + " B");
    System.out.println("HTML: " + upload(server, "/zdjecie", new Form().file("plik", "but.png", "image/png", utf8("<script>"))).statusCode());
    System.out.println("za duży: " + upload(server, "/zdjecie", new Form().file("plik", "but.png", "image/png", Arrays.copyOf(png, 101))).statusCode());
    System.out.println("cudza ścieżka: " + server.send("GET", "/zdjecie?id=../ustawienia").statusCode());
}
deleteFolder(folder);
// 303, potem 200 image/png 50 B; HTML: 415; za duży: 413; cudza ścieżka: 404`)) },
  },
  quiz: {
    1: Q('C', 'Jaki Content-Type wysyła formularz z plikiem?', ['text/html', 'application/json', 'multipart/form-data', 'application/x-www-form-urlencoded'], 'Trzeba to włączyć przez enctype. Domyślny typ wyśle samą nazwę pliku.'),
    2: Q('C', 'Czym w serwlecie jest jedna część takiego formularza?', ['File', 'String', 'Part', 'HttpServletFilePartReader'], 'Part ma nazwę pola, nazwę pliku, rozmiar i strumień z treścią.'),
    3: Q('B', 'Czego potrzebuje serwlet, żeby działało getPart()?', ['Bazy danych', '@MultipartConfig', 'JavaScriptu', 'Osobnego portu do odbierania plików'], 'W kodzie robi to MultipartConfigElement. Od razu ustaw w nim limity.'),
    4: Q('A', 'Co zwraca getSubmittedFileName()?', ['Nazwę pliku od klienta', 'Nazwę pola', 'Miejsce zapisu na serwerze', 'Nazwę klasy, która obsłużyła plik'], 'To tekst od klienta, więc może zawierać ../ albo bzdury.'),
    5: Q('A', 'Czy HttpClient z Javy sam zbuduje formularz z plikiem?', ['Nie', 'Tak, metodą ofForm()', 'Tak, dla PNG', 'Tak, wystarczy podać ścieżkę do pliku'], 'Treść składasz sam albo używasz biblioteki, np. klienta ze Springa.'),
    6: Q('C', 'Jak nazywa się tekst, który rozdziela części?', ['token', 'header', 'boundary', 'multipart-separator-id'], 'Podaje go nagłówek Content-Type. Nie może wystąpić w samych danych.'),
    7: Q('D', 'Co da getSubmittedFileName() dla zwykłego pola tekstowego?', ['""', 'nazwę pola', 'wyjątek', 'null'], 'Po tym odróżnisz pole od pliku. Niewybrany plik ma pustą nazwę, a nie null.'),
    8: Q('C', 'Jak odczytać bajty pliku?', ['getName()', 'getHeader()', 'getInputStream()', 'getSubmittedFileName().getBytes()'], 'Czytaj kawałkami albo przez Files.copy(), żeby duży plik nie zajął pamięci.'),
    9: Q('B', 'Treść formularza jest uszkodzona. Co powinien zwrócić serwlet?', ['200', '400 z krótkim powodem', '500 ze stosem wywołań', '302 na losową stronę'], 'Winne jest żądanie, a nie serwer. Szczegóły zapisz w dzienniku.'),
    10: Q('D', 'Co ustawia maxRequestSize?', ['Liczbę klientów', 'Rozmiar jednego pliku', 'Czas wysyłania', 'Rozmiar całego formularza'], 'maxFileSize pilnuje jednego pliku. Potrzebujesz obu, bo plików może być wiele.'),
    11: QM('D', 'Co odpowie serwlet na plik a.txt z treścią abc?', ['a.txt', 'abc 3', 'null 3', 'a.txt 3'], 'Rozmiar podany jest w bajtach, a nie w znakach.', 'Part file = request.getPart("plik");\nresponse.getWriter().print(file.getSubmittedFileName() + " " + file.getSize());', PLIK),
    12: QM('A', 'Formularz ma pole opinia i plik. Co odpowie serwlet?', ['2', '1', '0', '3'], 'getParts() oddaje wszystkie części, także zwykłe pola.', 'response.getWriter().print(request.getParts().size());', M(['opinia', null, null, 'super'], ['plik', 'a.txt', 'text/plain', 'abc'])),
    13: QM('B', 'Formularz ma tylko pole „plik”. Co odpowie serwlet?', ['plik', 'true', 'false', 'Kod 500'], 'Dla nieznanej nazwy getPart() daje null, a nie wyjątek.', 'response.getWriter().print(request.getPart("zdjecie") == null);', PLIK),
    14: QM('B', 'Plik ma treść abc. Co odpowie serwlet?', ['abc', 'null', 'a.txt', 'plik'], 'getParameter() widzi tylko zwykłe pola. Plik czytaj przez getPart().', 'response.getWriter().print(request.getParameter("plik"));', PLIK),
    15: QM('A', 'Klient wysłał tekst z typem image/png. Co odpowie serwlet?', ['image/png', 'text/plain', 'null', 'text/html'], 'getContentType() powtarza to, co wpisał klient. Nikt tego nie sprawdził.', 'response.getWriter().print(request.getPart("plik").getContentType());', M(['plik', 'a.png', 'image/png', 'to jest tekst'])),
    16: QM('D', 'Nazwa pliku to ../zly.txt. Co odpowie serwlet?', ['zly.txt', 'false', 'null', 'true'], 'Tomcat oddaje nazwę bez czyszczenia. Nie wolno wkleić jej do ścieżki.', 'response.getWriter().print(request.getPart("plik").getSubmittedFileName().contains(".."));', M(['plik', '../zly.txt', 'text/plain', 'x'])),
    17: QM('B', 'Plik ma treść abc. Co odpowie serwlet?', ['3 0', '3 3', '0 3', 'Kod 500'], 'Każde getInputStream() zaczyna od początku, dopóki nie wywołasz write() ani delete().', 'Part file = request.getPart("plik");\nresponse.getWriter().print(file.getInputStream().readAllBytes().length + " " + file.getInputStream().readAllBytes().length);', PLIK),
    18: QM('D', 'Klient nic nie wybrał. Co odpowie serwlet?', ['null 0', 'false 0', 'a.txt 0', 'true 0'], 'Przeglądarka i tak wysyła część: z pustą nazwą i bez treści.', 'Part file = request.getPart("plik");\nresponse.getWriter().print(file.getSubmittedFileName().isEmpty() + " " + file.getSize());', M(['plik', '', 'application/octet-stream', ''])),
    19: QM('C', 'Nagłówek podaje boundary=G, a treść używa innej granicy. Co odpowie serwlet?', ['1', 'Kod 400', '0', 'Kod 500'], 'Serwer nie znalazł żadnej części i nie zgłosił błędu. Sprawdź to sam.', 'response.getWriter().print(request.getParts().size());', PLIK.replace(/--G/g, '--X')),
    20: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Ścieżka wyszła z folderu zdjęć. Bez normalize() ten test dałby mylące true.', PR('java.nio.file.Path photos = java.nio.file.Path.of("/dane/zdjecia");\nSystem.out.println(photos.resolve("../hasla.txt").normalize().startsWith(photos));')),
    21: Q('C', 'Co wypisze:', ['false', 'null', 'true', 'wyjątek'], 'Bez normalize() porównywane są same początki, a „..” zostaje w środku.', PR('java.nio.file.Path photos = java.nio.file.Path.of("/dane/zdjecia");\nSystem.out.println(photos.resolve("../hasla.txt").startsWith(photos));')),
    22: Q('B', 'Co wypisze:', ['png', 'exe', 'but.png.exe', 'but'], 'Liczy się ostatnia kropka. Taki plik udaje obrazek.', PR('String name = "but.png.exe";\nSystem.out.println(name.substring(name.lastIndexOf(\'.\') + 1));')),
    23: Q('C', 'Co wypisze:', ['300', '100', '400', '1200'], 'Base64 z każdych 3 bajtów robi 4 znaki, więc plik rośnie o jedną trzecią.', PR('System.out.println(Base64.getEncoder().encodeToString(new byte[300]).length());')),
    24: Q('C', 'Co wypisze:', ['4', '5', '7', '8'], 'ż, ó i ł zajmują w UTF-8 po dwa bajty, a t jeden. Limit bajtów to nie limit liter.', PR('System.out.println("żółt".getBytes(java.nio.charset.StandardCharsets.UTF_8).length);')),
    25: Q('B', 'Co wypisze:', ['image/png', 'null', 'text/plain', 'wyjątek'], 'Dla obcej treści ImageIO.read() daje null. Sprawdź to, zanim użyjesz obrazka.', PR('var data = new java.io.ByteArrayInputStream("tekst".getBytes());\nSystem.out.println(javax.imageio.ImageIO.read(data));').replace('main(String[] args)', 'main(String[] args) throws Exception')),
    26: Q('A', 'Formularz ma pole file, ale brak enctype. Co dostanie serwer?', ['Samą nazwę pliku', 'Plik', 'Kod 413', 'Plik zakodowany jako Base64'], 'Dodaj enctype="multipart/form-data" i method="post".'),
    27: Q('C', 'Brak @MultipartConfig, a serwlet woła getParameter("opinia"). Co dostanie?', ['Tekst', 'Wyjątek', 'null', 'Pierwszą literę pola'], 'Błąd jest cichy. Wprost powie o nim getPart(), ale tylko wywołany jako pierwszy.'),
    28: Q('B', 'Domyślne limity @MultipartConfig wynoszą…', ['1 MB', '-1, czyli brak limitu', '0', '10 plików na jedną sesję'], 'Bez własnych limitów jeden klient może zapełnić dysk.'),
    29: Q('B', 'Przekroczono limit pliku. Jak zgłosi to getPart() w Tomcacie?', ['Zwróci null', 'IllegalStateException', 'Obetnie plik', 'Wyśle klientowi e-mail'], 'Złap go i odpowiedz 413. Inaczej klient zobaczy 500.'),
    30: Q('B', 'Jaki kod pasuje do za dużego pliku?', ['404', '413', '415', '301'], '415 to zły rodzaj, a 400 brak pliku lub błędne pole.'),
    31: Q('D', 'Plik 5 GB, limit 2 MB. Czemu klient zamiast 413 widzi zerwane połączenie?', ['Zły DNS', 'Brak HTTPS', 'Za mało kolorów', 'Tomcat nie chce czytać reszty i zamyka połączenie'], 'Rozmiar sprawdź też w JavaScripcie, by dać ładny komunikat. Limit na serwerze i tak musi zostać.'),
    32: Q('C', 'Czy sprawdzenie rozmiaru w JavaScripcie wystarczy?', ['Tak', 'Tak, w nowych przeglądarkach', 'Nie, klient może je ominąć', 'Tak, gdy plik jest obrazkiem'], 'To wygoda dla uczciwych. curl w ogóle nie zna Twojego skryptu.'),
    33: Q('B', 'Co daje accept="image/png" w formularzu?', ['Pełną ochronę', 'Podpowiedź w oknie wyboru', 'Zmianę pliku na PNG', 'Sprawdzenie pliku na serwerze'], 'Klient może wybrać „wszystkie pliki”. Rodzaj sprawdza serwer.'),
    34: Q('B', 'Jak najpewniej rozpoznać PNG?', ['Po nazwie', 'Po pierwszych bajtach', 'Po typie od klienta', 'Po tym, że ma mniej niż 1 MB'], 'PNG zaczyna się zawsze od 89 50 4E 47. Jeszcze lepiej go wczytać i zapisać od nowa.'),
    35: Q('D', 'Pod jaką nazwą zapisać plik na dysku?', ['Od klienta', 'Od klienta z datą', '„plik”', 'Losową, nadaną przez serwer'], 'Znikają naraz trzy kłopoty: ../, dziwne znaki i dwa pliki but.png.'),
    36: Q('A', 'Gdzie trzymać zdjęcia od klientów?', ['Poza folderem aplikacji', 'W WEB-INF/classes', 'W webapps/ROOT', 'W katalogu, z którego startuje Tomcat'], 'Plik .jsp w folderze strony mógłby się uruchomić. Poza tym nowa wersja skasowałaby zdjęcia.'),
    37: Q('C', 'Klient wysłał panel.jsp do folderu strony i otworzył go. Co się stanie?', ['Pobierze się', 'Nic', 'Serwer może uruchomić jego kod', 'Przeglądarka pokaże ikonę pliku'], 'To przejęcie serwera. Zapis poza stroną i lista typów to zatrzymują.'),
    38: Q('D', 'Dwie osoby wysyłają but.png. Serwer zapisuje pod nazwą klienta. Co się stanie?', ['Powstaną dwa pliki', 'Tomcat doda numer', 'Oba przepadną', 'Drugi plik zastąpi pierwszy'], 'Ala zobaczy buty Olka. Losowa nazwa to rozwiązuje.'),
    39: Q('A', 'Po co przechowywać oryginalną nazwę?', ['Żeby pokazać ją przy pobieraniu', 'Do budowy ścieżki', 'Do sprawdzania typu', 'Do logowania właściciela pliku'], 'Trzymaj ją w bazie jako zwykły tekst i zabezpieczaj przy wypisywaniu.'),
    40: Q('C', 'Nazwa pliku <img src=x onerror=…>.png pojawia się na liście. Co grozi?', ['Nic', 'Za długa lista', 'XSS', 'Plik zostanie pobrany dwa razy'], 'Nazwa to też tekst od klienta. Zamień znaki HTML.'),
    41: Q('B', 'fileSizeThreshold = 100 MB i 50 klientów naraz. Ryzyko?', ['Zapełni się dysk', 'Skończy się pamięć', 'Pliki będą mniejsze', 'Serwer nie przyjmie małych plików'], 'Części poniżej progu leżą w pamięci. Wybierz np. 100 KB.'),
    42: Q('A', 'Gdzie leżą większe części w trakcie żądania?', ['W plikach tymczasowych serwera', 'W bazie', 'W ciasteczku', 'W przeglądarce do końca wysyłania'], 'Tomcat usuwa je po żądaniu. Zapisz to, co ma zostać.'),
    43: Q('A', 'part.write("but.png"). Gdzie trafi plik?', ['Do folderu tymczasowego z konfiguracji', 'Na pulpit', 'Do folderu aplikacji', 'Do katalogu, w którym leży Main.java'], 'Ścieżka względna liczy się od location. Podaj pełną albo użyj Files.copy().'),
    44: Q('B', 'Po part.write() odczyt części rzuca NoSuchFileException. Czemu?', ['Dysk jest pełny', 'Plik tymczasowy został przeniesiony', 'Zła nazwa pola', 'Klient usunął plik na swoim dysku'], 'Najpierw sprawdź treść, a zapis zrób na końcu.'),
    45: Q('D', 'readAllBytes() na pliku 800 MB. Skutek?', ['Szybszy zapis', 'Mniejszy plik', 'Nic', 'Możliwy OutOfMemoryError'], 'Files.copy() używa małego bufora, niezależnie od rozmiaru pliku.'),
    46: Q('D', 'Plik zapisano, ale zapis w bazie się nie udał. Co zostaje?', ['Nic', 'Dwa rekordy', 'Pusty rekord', 'Plik, o którym nikt nie wie'], 'Usuń go w catch, a co noc sprzątaj stare pliki bez rekordu.'),
    47: Q('C', 'Najpierw rekord w bazie, potem plik, a dysk pełny. Co zobaczy klient?', ['Zdjęcie', 'Nic złego', 'Zdjęcie, którego nie ma', 'Stare zdjęcie innej osoby'], 'Lepiej zapisać plik przed rekordem. Zbędny plik szkodzi mniej niż pusty rekord.'),
    48: Q('C', 'Dlaczego zapisywać pod nazwą .tmp i dopiero potem zmieniać nazwę?', ['Dla urody', 'Żeby plik był mniejszy', 'Nikt nie zobaczy połowy pliku', 'System wymaga dwóch zapisów pliku'], 'Zmiana nazwy na tym samym dysku jest jednym krokiem.'),
    49: Q('A', 'ZIP ma 10 KB, a po rozpakowaniu 10 GB. Jak się bronić?', ['Liczyć bajty podczas rozpakowania', 'Sprawdzić rozmiar ZIP-a', 'Ufać rozmiarom w środku', 'Rozpakować i sprawdzić na końcu'], 'Przerwij po przekroczeniu limitu. Rozmiary w ZIP-ie wpisuje nadawca.'),
    50: Q('D', 'W ZIP-ie jest plik ../../panel.jsp. Jak się nazywa ten atak?', ['XSS', 'CSRF', 'DDoS', 'Zip Slip'], 'Ścieżkę każdego wpisu przelicz przez normalize() i startsWith().'),
    51: Q('C', 'Obrazek 1 MB ma wymiary 50 000 × 50 000. Co grozi przy ImageIO.read()?', ['Nic', 'Zła barwa', 'Ogromne zużycie pamięci', 'Obrazek wyświetli się do góry nogami'], 'To 2,5 miliarda pikseli. Najpierw odczytaj wymiary z nagłówka.'),
    52: Q('C', 'Zdjęcie z telefonu zawiera miejsce wykonania. Co zrobić przed publikacją?', ['Nic', 'Zmienić nazwę', 'Usunąć metadane EXIF', 'Zmniejszyć jasność całego zdjęcia'], 'Zapisanie samych pikseli od nowa usuwa też doklejone dane.'),
    53: Q('D', 'Plik SVG jako zdjęcie profilowe. Na co uważać?', ['Jest za mały', 'Nie ma kolorów', 'Nic', 'Może zawierać JavaScript'], 'SVG to tekst XML. Zabroń go albo oddawaj jako załącznik z osobnej domeny.'),
    54: Q('C', 'Co robi nagłówek X-Content-Type-Options: nosniff?', ['Szyfruje plik', 'Zmniejsza plik', 'Zabrania zgadywania typu', 'Usuwa wirusy z pobieranego pliku'], 'Bez niego przeglądarka mogłaby uznać tekst za skrypt lub HTML.'),
    55: Q('A', 'Jak zmusić przeglądarkę do pobrania pliku zamiast otwarcia?', ['Content-Disposition: attachment', 'Accept: file', 'Kod 201', 'Rozszerzenie .download w adresie'], 'Dla plików od klientów to bezpieczny wybór.'),
    56: Q('D', 'Polska nazwa pliku przy pobieraniu jest zepsuta. Co dodać?', ['charset w HTML', 'nową czcionkę', 'boundary', 'filename*=UTF-8\'\' z zakodowaną nazwą'], 'Zostaw też zwykłe filename z prostą nazwą dla starych programów.'),
    57: Q('A', '/plik?id=7 oddaje plik każdemu. Klient wpisuje id=8. Co jest źle?', ['Brak sprawdzenia właściciela', 'Za krótki numer', 'Brak HTTPS', 'Plik powinien mieć większy numer'], 'Losowy numer utrudnia zgadywanie, ale prawa i tak trzeba sprawdzić.'),
    58: Q('B', 'Obcy prosi o cudzy plik. Czemu 404, a nie 403?', ['Bo jest krótsze', 'Nie zdradza, że plik istnieje', 'Bo 403 nie istnieje', 'Przeglądarka nie zna kodu 403'], 'Oba zatrzymają obcego. 404 mówi mu mniej.'),
    59: Q('D', 'Polskie litery w polu formularza multipart są zepsute. Co zrobić?', ['Zmienić czcionkę', 'Usunąć plik', 'Dodać boundary', 'setCharacterEncoding("UTF-8") przed odczytem'], 'Musi być przed pierwszym getPart() lub getParameter(), najlepiej w filtrze.'),
    60: Q('D', 'Pole ma multiple i trzy pliki. Co odda getPart("zdjecia")?', ['Listę', 'Ostatni', 'null', 'Pierwszy plik'], 'Wszystkie dostaniesz z getParts() i filtra po nazwie pola.'),
    61: Q('B', 'Filtr CSRF woła getParameter() dla formularza z plikiem. Co się dzieje?', ['Nic', 'Serwer wczytuje cały formularz razem z plikiem', 'Plik znika', 'Token trafia do nazwy pliku'], 'Dzieje się to przed sprawdzeniem praw. Token wygodniej wysłać w nagłówku.'),
    62: Q('D', 'Kiedy sprawdzić logowanie przy wysyłaniu plików?', ['Po zapisie', 'Raz dziennie', 'Po wysłaniu odpowiedzi', 'Zanim serwer odczyta części'], 'Inaczej obcy zapełni dysk plikami tymczasowymi.'),
    63: Q('C', 'Klient ma wolne łącze i wysyła 100 MB przez 10 minut. Co to znaczy dla serwera?', ['Nic', 'Zużyje cały procesor', 'Wątek czeka przez ten czas', 'Baza zapisze plik dziesięć razy'], 'Sto takich osób zajmie sto wątków. Pomaga pośrednik, który zbiera treść, albo S3.'),
    64: Q('B', 'nginx zwraca 413, a aplikacja ma limit 20 MB. Co sprawdzisz?', ['Wersję Javy', 'client_max_body_size w nginx', 'Kolor formularza', 'Nazwę klasy obsługującej plik'], 'Domyślnie to 1 MB. Limity ustaw w każdym miejscu po drodze.'),
    65: Q('A', 'Jak wysłać duże pliki do S3 z pominięciem aplikacji?', ['Podpisanym adresem ważnym kilka minut', 'Hasłem w JavaScripcie', 'Publicznym folderem do zapisu', 'Forwardem do serwera Amazona'], 'Aplikacja sprawdza prawa i daje adres, a bajty idą prosto do magazynu.'),
    66: Q('D', 'Program wysyła jeden plik. Co jest prostsze niż multipart?', ['Base64 w adresie', 'Ciasteczko', 'Pięć żądań GET', 'PUT z samymi bajtami'], 'Multipart przydaje się, gdy obok pliku są pola formularza.'),
    67: Q('A', 'Czemu nie wysyłać pliku jako Base64 w JSON?', ['Rośnie o 33% i zajmuje pamięć', 'JSON nie zna cyfr', 'Base64 gubi bajty', 'Serwer zapisze go w złej kolejności'], 'Dla ikonki to bez znaczenia, dla filmu już nie.'),
    68: Q('A', 'Klient przerwał wysyłanie w połowie. Co powinno zostać?', ['Nic', 'Pół pliku', 'Pusty rekord', 'Plik uzupełniony zerami do końca'], 'getPart() rzuci wyjątek, zanim zapiszesz plik. Tymczasowe usuwa serwer.'),
    69: Q('C', 'Klient kliknął „Wyślij” dwa razy. Jak uniknąć dwóch zdjęć?', ['Zwolnić serwer', 'Zwiększyć limit', 'Numer formularza przyjmowany raz', 'Kazać klientowi czekać minutę'], 'Pomoże też porównanie skrótu SHA-256 treści.'),
    70: Q('A', 'Po co skrót SHA-256 pliku?', ['Wykryje powtórkę i uszkodzenie', 'Zmniejszy plik', 'Zaszyfruje plik', 'Pozwoli odtworzyć plik z samego skrótu'], 'Ta sama treść daje ten sam skrót. Ze skrótu pliku nie odzyskasz.'),
    71: Q('B', 'Import CSV: linia 500 jest zła. Co jest najbezpieczniejsze?', ['Wczytać 499', 'Nic nie zmieniać i pokazać błędne linie', 'Wstawić zero', 'Pominąć ją i nikomu nie mówić'], 'Pół cennika jest gorsze niż stary cennik. Wszystko albo nic.'),
    72: Q('D', 'Pierwsza kolumna z Excela ma dziwny znak na początku. Skąd?', ['Zły dysk', 'Wirus', 'Za długa nazwa', 'Znacznik BOM na początku pliku UTF-8'], 'To zapis kolejności bajtów, niewidoczny w edytorze. Usuń \\uFEFF z początku tekstu.'),
    73: Q('C', 'Plik CSV w Windows-1250 czytany jako UTF-8. Objaw?', ['Brak pliku', 'Kod 413', 'Znaki � zamiast ą i ż', 'Kolumny w odwrotnej kolejności'], 'Zapytaj klienta o kodowanie albo wykryj błąd i odrzuć plik.'),
    74: Q('B', 'Skanowanie antywirusem trwa 20 sekund. Jak to rozwiązać?', ['Kazać czekać', 'Przyjąć plik, sprawdzić w tle i dopiero pokazać', 'Pominąć skan', 'Skanować tylko pliki z polską nazwą'], 'Do tego czasu plik ma stan „sprawdzany” i nikt go nie pobierze.'),
    75: Q('A', 'Co zrobi spring.servlet.multipart.max-file-size=5MB?', ['Ustawi limit jednego pliku', 'Zmniejszy pliki', 'Powiększy pamięć', 'Ograniczy liczbę plików do pięciu'], 'Domyślnie to 1 MB. Limit całości ustawia max-request-size.'),
    76: Q('B', 'Czym w Springu jest MultipartFile?', ['Plikiem na dysku', 'Odpowiednikiem Part', 'Bazą', 'Listą wszystkich plików klienta'], 'Ma getOriginalFilename(), któremu też nie wolno ufać.'),
    77: Q('B', 'Kontroler Springa: czemu transferTo("but.png") zapisuje w dziwnym miejscu?', ['Zła Java', 'Ścieżka jest względna', 'Plik jest za mały', 'Spring sam wybiera losowy folder'], 'Tak samo działa part.write(). Podaj pełną ścieżkę.'),
    78: Q('D', 'Ile testów rozmiaru warto mieć przy limicie 2 MB?', ['Żadnego', 'Jeden, 1 MB', 'Tylko 5 GB', 'Równo limit, bajt więcej i pusty plik'], 'Błędy siedzą na granicach: ktoś wpisał > zamiast >= albo zapomniał o zerze.'),
    79: Q('C', 'Czego użyć w teście zamiast prawdziwego zdjęcia?', ['Zdjęcia klienta', 'Filmu', 'Małego obrazka tworzonego w kodzie', 'Losowego pliku z katalogu Pobrane'], 'Test jest szybki, a w repozytorium nie ma dużych plików.'),
    80: Q('B', 'curl ma wysłać plik w formularzu. Która opcja?', ['-d plik.png', '-F "plik=@but.png"', '-H plik', '-o but.png'], 'Znak @ oznacza „weź treść z pliku”. curl sam doda boundary.'),
    81: Q('B', 'Ręcznie wpisany Content-Type: multipart/form-data w fetch() psuje wysyłkę. Czemu?', ['fetch() nie zna plików', 'Brakuje w nim boundary', 'Typ jest za długi', 'Serwer przyjmuje typ tylko raz'], 'Podaj FormData i nie ustawiaj nagłówka. Przeglądarka zrobi to sama.'),
    82: Q('D', 'Aplikacja działa na trzech serwerach i zapisuje pliki lokalnie. Objaw?', ['Brak', 'Szybsze strony', 'Potrójne pliki', 'Zdjęcie raz jest, a raz go nie ma'], 'Użyj wspólnego magazynu, np. S3 lub zasobu sieciowego.'),
    83: Q('A', 'Aplikacja w kontenerze zapisuje zdjęcia w środku. Co po aktualizacji?', ['Zdjęcia znikną', 'Zostaną', 'Zostaną zmniejszone', 'Trafią do bazy podczas aktualizacji'], 'Kontener powstaje od nowa. Użyj wolumenu albo magazynu.'),
    84: Q('A', 'Dysk jest pełny. Co powinien zobaczyć klient?', ['Prosty komunikat i kod 5xx', '200', 'Ścieżkę na dysku', 'Pusty plik zapisany jako sukces'], 'Dokładny kod to 507. Pilnuj wolnego miejsca wcześniej, przez monitoring.'),
    85: Q('A', 'Klient usuwa konto. Co z jego plikami?', ['Też usunąć, także kopie miniatur', 'Zostawić na zawsze', 'Oddać innym', 'Zmienić im tylko rozszerzenie'], 'Wymaga tego RODO. Warto wiedzieć, gdzie leżą wszystkie kopie.'),
    86: Q('A', 'Co zapisać w dzienniku przy wysyłce pliku?', ['Osobę, numer, rozmiar i wynik', 'Całą treść', 'Hasło', 'Nic, bo pliki są prywatne'], 'Treść pliku nie powinna trafić do dziennika.'),
    87: Q('B', 'Limit 2 MB na plik, ale brak limitu wysyłek. Co zrobi robot?', ['Nic', 'Wyśle tysiące plików po 2 MB', 'Wyśle jeden duży', 'Przestanie po pierwszej odmowie'], 'Dodaj przydział na osobę i limit żądań na minutę.'),
    88: Q('C', 'Przydział liczysz: odczytaj sumę, sprawdź, dodaj. Dwa pliki naraz. Co się stanie?', ['Oba odrzucone', 'Suma się wyzeruje', 'Oba mogą przejść', 'Drugi poczeka na pierwszy plik'], 'Sprawdzenie i dodanie muszą być jednym krokiem, np. jednym UPDATE.'),
    89: Q('A', 'Co jest pierwszym krokiem w serwlecie przyjmującym plik?', ['Kto wysyła i czy wolno', 'Zapis', 'Miniatura', 'Podziękowanie za przysłany plik'], 'Potem rozmiar, typ, nazwa i dopiero zapis.'),
    90: Q('D', 'Czy skan rozszerzenia .png wystarczy, by wpuścić plik?', ['Tak', 'Tak, w Linuksie', 'Tak, z limitem', 'Nie, sprawdź też treść'], 'Nazwę zmienisz w sekundę. Rozszerzenie i treść muszą się zgadzać.'),
    91: Q('D', 'Rekrutacja: „jak bezpiecznie przyjąć plik?”', ['Zapisać i zobaczyć', 'Sprawdzić nazwę', 'Zaufać Content-Type', 'Prawa, limit, treść, własna nazwa, folder poza stroną'], 'Dodaj oddawanie przez serwlet z nosniff.'),
    92: Q('C', 'Rekrutacja: „czym różni się multipart od zwykłego formularza?”', ['Jest szyfrowany', 'Działa bez POST', 'Ma osobne części z własnym opisem', 'Wysyła każde pole w innym żądaniu'], 'Zwykły formularz to jedna linia nazwa=wartość.'),
    93: Q('A', 'Rekrutacja: „plik 10 GB, co robisz?”', ['Wysyłka w częściach prosto do magazynu', 'readAllBytes()', 'Base64 w JSON', 'Zwiększam pamięć serwera do 10 GB'], 'Po zerwaniu powtarzasz tylko jedną część, a nie całość.'),
    94: Q('C', 'Które zdanie jest fałszywe?', ['Nazwę pliku wpisuje klient', 'Brak pliku daje część z pustą nazwą', 'getContentType() sprawdza treść pliku', 'Domyślnie nie ma limitu'], 'To tylko powtórzony napis z żądania. Treść sprawdzisz po pierwszych bajtach.'),
    95: Q('A', 'Co sprawdzisz najpierw w cudzym kodzie z plikami?', ['Skąd bierze się ścieżka zapisu', 'Kolejność importów', 'Długość metod', 'Czy zmienne mają polskie nazwy'], 'Nazwa od klienta w ścieżce to najgroźniejszy błąd. Potem limity.'),
    96: Q('D', '„Lokalnie działa, na serwerze 413”. Co podejrzewasz?', ['Kod Javy', 'Bazę', 'HTML', 'Limit w pośredniku przed aplikacją'], 'Sprawdź, kto wysłał odpowiedź: nagłówek Server lub wygląd strony błędu.'),
    97: Q('D', '„getPart() daje null, choć plik wybrano”. Co sprawdzisz?', ['Dysk', 'Rozmiar okna', 'Wersję PNG', 'Czy nazwa pola zgadza się z name w HTML'], 'getPart() szuka nazwy pola, a nie nazwy pliku.'),
    98: Q('C', 'Wybierz dobre ustawienie dla zdjęć do 2 MB, najwyżej 3 naraz.', ['maxFileSize 2 MB, brak limitu całości', 'maxRequestSize 2 MB', 'maxFileSize 2 MB, maxRequestSize 7 MB', 'maxFileSize 7 MB, maxRequestSize 2 MB'], 'Całość musi pomieścić trzy pliki i opakowanie.'),
    99: Q('D', 'Ułóż dobrą kolejność.', ['Zapis, typ, limit, prawa', 'Typ, zapis, prawa', 'Nazwa, zapis, limit', 'Prawa, limit, typ, własna nazwa, zapis'], 'Najpierw to, co tanie i zatrzyma najwięcej.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Etykietę pliku pisze klient, więc sprawdź zawartość', 'Każdy plik .png jest obrazkiem', 'Serwer sam pilnuje rozmiaru', 'Nazwę pliku zawsze zachowaj na dysku'], 'Nazwa, typ i rozmiar z żądania to podpowiedzi, a nie fakty.'),
  },
  grafiki: [
    { plik: 'q-sciezka', pytania: [16, 20, 21, 35], svg: ['warstwy', { title: 'Nazwa „../hasla.txt” w folderze zdjęć',
      alt: 'Folder to /dane/zdjecia. Po doklejeniu nazwy powstaje /dane/zdjecia/../hasla.txt. Po normalize jest /dane/hasla.txt, czyli poza folderem.',
      rows: [{ name: 'folder', desc: '/dane/zdjecia', tag: 'tu ma zostać', tone: 'ok' }, { name: 'po doklejeniu', desc: '/dane/zdjecia/../hasla.txt', tag: 'wygląda dobrze', tone: 'host' }, { name: 'po normalize()', desc: '/dane/hasla.txt', tag: 'poza folderem', tone: 'no' }, { name: 'losowa nazwa', desc: '/dane/zdjecia/3f2a….png', tag: 'spokój', tone: 'ok' }], note: 'Dwie kropki znaczą: wyjdź o jeden folder wyżej.' }] },
    { plik: 'q-etykieta', pytania: [15, 34, 90, 94], svg: ['warstwy', { title: 'Plik, który udaje zdjęcie',
      alt: 'Nazwa but.png i typ image/png pochodzą od klienta. Pierwsze bajty to 3C 73 63 72, czyli tekst <scr. To nie jest PNG.',
      rows: [{ name: 'nazwa', desc: 'but.png', tag: 'pisze klient', tone: 'host' }, { name: 'typ', desc: 'image/png', tag: 'pisze klient', tone: 'host' }, { name: 'pierwsze bajty', desc: '3C 73 63 72, czyli <scr', tag: 'to skrypt', tone: 'no' }, { name: 'prawdziwy PNG', desc: '89 50 4E 47', tag: 'zdjęcie', tone: 'ok' }], note: 'Zajrzyj do środka, a nie na etykietę.' }] },
    { plik: 'q-limity', pytania: [10, 28, 87, 98], svg: ['warstwy', { title: 'Cztery limity, cztery kłopoty',
      alt: 'maxFileSize zatrzymuje jeden ogromny plik. maxRequestSize wiele plików naraz. Przydział osoby zatrzymuje tysiące wysyłek. Próg pamięci chroni pamięć.',
      rows: [{ name: 'maxFileSize', desc: 'jeden ogromny plik', tag: '2 MB', tone: 'net' }, { name: 'maxRequestSize', desc: 'wiele plików w jednym formularzu', tag: '7 MB', tone: 'vio' }, { name: 'przydział osoby', desc: 'tysiące małych wysyłek', tag: '100 MB', tone: 'host' }, { name: 'fileSizeThreshold', desc: 'pamięć przy wielu klientach', tag: '100 KB', tone: 'ok' }], note: 'Domyślnie nie ma żadnego limitu rozmiaru.' }] },
    { plik: 'q-kolejnosc', pytania: [46, 47, 48], svg: ['osCzasu', { title: 'Najpierw plik, potem baza',
      alt: 'Zapis pod nazwą tymczasową, zmiana nazwy, rekord w bazie. Gdy baza zawiedzie, zostaje zbędny plik do usunięcia.',
      actors: ['dysk', 'baza', 'klient'], steps: [{ who: 0, text: 'plik .tmp', tone: 'net' }, { who: 0, text: 'nowa nazwa', tone: 'net' }, { who: 1, text: 'rekord', tone: 'vio' }, { who: 2, text: 'widzi foto', tone: 'ok' }], note: 'Awaria w połowie zostawi najwyżej zbędny plik, a nie puste zdjęcie.' }] },
    { plik: 'q-pobieranie', pytania: [54, 55, 57], svg: ['przeplyw', { title: 'Oddawanie cudzego pliku',
      alt: 'Sprawdź właściciela, ustaw typ z bazy, dodaj nosniff, dodaj attachment, wyślij bajty.',
      steps: [{ code: 'właściciel', lines: ['obcy dostaje', '404'], tone: 'no' }, { code: 'typ', lines: ['ustalony przez', 'serwer'], tone: 'net' }, { code: 'nosniff', lines: ['bez', 'zgadywania'], tone: 'vio' }, { code: 'attachment', lines: ['zapisz, nie', 'otwieraj'], tone: 'vio' }, { code: 'bajty', lines: ['kawałkami', 'z dysku'], tone: 'ok' }], note: 'Dzięki temu nawet złośliwy plik nie uruchomi się na stronie sklepu.' }] },
  ],
};
