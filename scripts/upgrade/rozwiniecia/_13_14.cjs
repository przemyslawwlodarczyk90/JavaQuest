// 13/14: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: serwer, który robi, co mu każesz', t: 'Tu nie ma prawdziwego API. Każda awaria jest zaplanowana jedną linią, więc wynik jest zawsze taki sam.\n\n1. **Kolejka.** Dwa różne adresy dostają odpowiedzi w kolejności dodania, a nie według adresu.\n2. **Rozmiar nieznany.** Treść w kawałkach ma `contentLength()` równe -1, ale przychodzi cała.\n3. **Cisza i całość.** Serwer wysyła po 10 bajtów co 150 ms. `readTimeout` 400 ms to przepuszcza, `callTimeout` 300 ms nie.\n4. **Zerwanie w połowie.** Kod 200 był, a mimo to czytanie kończy się wyjątkiem.\n5. **Pusta kolejka.** Serwer milczy, klient czeka do limitu.\n6. **Typ multipart.** Jedna zapomniana linia i formularz przestaje być formularzem.\n\nW punkcie 5 serwer **dostał** żądanie, choć nie odpowiedział. Widać to po liczniku.', k: `import java.util.concurrent.TimeUnit;
import okhttp3.*;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.SocketPolicy;

static String get(OkHttpClient client, HttpUrl url) {
    String code = "";
    try (Response response = client.newCall(new Request.Builder().url(url).build()).execute()) {
        code = response.code() + " ";
        long size = response.body().contentLength();
        return code + response.body().string() + " (rozmiar " + size + ")";
    } catch (IOException e) {
        return code + e.getClass().getSimpleName();
    }
}

static MockResponse slow() { return new MockResponse().setBody("x".repeat(40)).throttleBody(10, 150, TimeUnit.MILLISECONDS); }

OkHttpClient client = new OkHttpClient.Builder().readTimeout(Duration.ofMillis(400)).build();
MockWebServer server = new MockWebServer();
server.start();

server.enqueue(new MockResponse().setBody("pierwsza"));
server.enqueue(new MockResponse().setBody("druga").setResponseCode(404));
System.out.println("1. " + get(client, server.url("/b")) + ", " + get(client, server.url("/a")));

server.enqueue(new MockResponse().setChunkedBody("abcdef", 2));
System.out.println("2. " + get(client, server.url("/")));

server.enqueue(slow());
System.out.println("3. readTimeout: " + get(client, server.url("/")).startsWith("200 xxx"));
server.enqueue(slow());
System.out.println("   callTimeout: " + get(client.newBuilder().callTimeout(Duration.ofMillis(300)).build(), server.url("/")));

server.enqueue(new MockResponse().setBody("x".repeat(1000)).setSocketPolicy(SocketPolicy.DISCONNECT_DURING_RESPONSE_BODY));
System.out.println("4. " + get(client, server.url("/")));

int before = server.getRequestCount();
System.out.println("5. " + get(client, server.url("/")) + ", serwer dostal: " + (server.getRequestCount() - before));

MultipartBody.Builder form = new MultipartBody.Builder().addFormDataPart("opis", "x");
System.out.print("6. " + form.build().contentType().subtype());
System.out.println(", po setType: " + form.setType(MultipartBody.FORM).build().contentType().subtype());
server.shutdown();
// Wynik:
// 1. 200 pierwsza (rozmiar 8), 404 druga (rozmiar 5)
// 2. 200 abcdef (rozmiar -1)
// 3. readTimeout: true
//    callTimeout: 200 InterruptedIOException
// 4. 200 ProtocolException
// 5. SocketTimeoutException, serwer dostal: 1
// 6. mixed, po setType: form-data` },
  { po: 9, h: 'Mały program od początku do końca: bezpieczne pobieranie z testami', t: 'Klasa `Downloader` pobiera plik tak, żeby na dysku był albo cały, albo żaden. Pod nią jest pięć testów na `MockWebServer`, napisanych bez JUnit, żebyś mógł uruchomić wszystko jednym poleceniem.\n\n1. **Najpierw kod.** Przy 404 nie powstaje żaden plik.\n2. **Plik `.part`.** Dane trafiają tam, a nazwa docelowa pojawia się dopiero na końcu.\n3. **Limit rozmiaru.** Liczymy bajty, które naprawdę przyszły, bo zapowiedź serwera może kłamać.\n4. **Suma kontrolna.** SHA-256 powstaje w trakcie pobierania, więc nie czytamy pliku drugi raz.\n5. **`finally` usuwa `.part`.** Po udanym pobraniu już go nie ma, po awarii właśnie znika.\n6. **Każdy test ma nowy serwer.** Nie zostaje żadna zaległa odpowiedź.\n\nZauważ, że cztery z pięciu testów sprawdzają złą drogę. To tam pobieranie zwykle się psuje.', k: `import java.nio.file.StandardCopyOption;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.util.concurrent.TimeUnit;
import okhttp3.HttpUrl;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.SocketPolicy;

record Downloader(OkHttpClient client, long limit) {
    String download(HttpUrl url, Path target) throws Exception {          // oddaje sume SHA-256
        Path part = target.resolveSibling(target.getFileName() + ".part");
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (Response response = client.newCall(new Request.Builder().url(url).build()).execute()) {
            if (!response.isSuccessful()) throw new IOException("kod " + response.code());
            try (InputStream input = new DigestInputStream(response.body().byteStream(), digest);
                 OutputStream output = Files.newOutputStream(part)) {
                byte[] buffer = new byte[8192];
                long total = 0;
                for (int read; (read = input.read(buffer)) != -1; ) {
                    total += read;
                    if (total > limit) throw new IOException("plik wiekszy niz " + limit);
                    output.write(buffer, 0, read);
                }
            }
            Files.move(part, target, StandardCopyOption.REPLACE_EXISTING);  // teraz plik jest caly
            return HexFormat.of().formatHex(digest.digest());
        } finally {
            Files.deleteIfExists(part);
        }
    }
}

static void test(String name, MockResponse response, String expected) throws Exception {
    Path folder = Files.createTempDirectory("test"), target = folder.resolve("plik.txt");
    MockWebServer server = new MockWebServer();
    server.enqueue(response);
    OkHttpClient client = new OkHttpClient.Builder().readTimeout(Duration.ofMillis(300)).build();
    String result;
    try {
        result = "suma " + new Downloader(client, 5_000).download(server.url("/pliki/1"), target).substring(0, 8);
    } catch (IOException e) {
        result = e.getMessage();
    }
    boolean fileAsExpected = Files.exists(target) == result.startsWith("suma");
    String path = server.takeRequest(1, TimeUnit.SECONDS).getPath();
    long files;
    try (var list = Files.list(folder)) { files = list.count(); }
    boolean ok = result.equals(expected) && fileAsExpected && path.equals("/pliki/1") && files == (result.startsWith("suma") ? 1 : 0);
    System.out.println((ok ? "PASS " : "FAIL ") + name + ": " + result);
    server.shutdown();
    Files.deleteIfExists(target);
    Files.delete(folder);
}

test("dobry plik", new MockResponse().setBody("abc"), "suma ba7816bf");
test("nie ma pliku", new MockResponse().setResponseCode(404), "kod 404");
test("za duzy", new MockResponse().setChunkedBody("x".repeat(20_000), 1_000), "plik wiekszy niz 5000");
test("zerwany", new MockResponse().setBody("x".repeat(4_000)).setSocketPolicy(SocketPolicy.DISCONNECT_DURING_RESPONSE_BODY), "unexpected end of stream");
test("za wolny", new MockResponse().setBody("abc").setBodyDelay(900, TimeUnit.MILLISECONDS), "timeout");
// Wynik:
// PASS dobry plik: suma ba7816bf
// PASS nie ma pliku: kod 404
// PASS za duzy: plik wiekszy niz 5000
// PASS zerwany: unexpected end of stream
// PASS za wolny: timeout` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`OutOfMemoryError` przy pobieraniu.** `string()` lub `bytes()` na dużym pliku. Użyj `byteStream()`.\n- **Koniec pliku jest zepsuty.** `write(buffer)` zamiast `write(buffer, 0, read)`.\n- **Obrazek się nie otwiera.** Przeszedł przez `string()`. Kopiuj bajty.\n- **Postęp pokazuje minus tysiąc procent.** `contentLength()` to -1. Sprawdź przed dzieleniem.\n- **Serwer: „brak pliku”, a plik poleciał.** Zła nazwa pola albo brak `setType(MultipartBody.FORM)`.\n- **Serwer nie umie podzielić treści.** Ręcznie ustawiony `Content-Type` bez granicy. Usuń go.\n- **Test czeka 10 sekund i pada.** W kolejce brakuje odpowiedzi.\n- **Test dostaje cudzą treść.** Została zaległa odpowiedź. Twórz nowy serwer dla każdego testu.\n- **Test wisi bez końca.** `takeRequest()` bez limitu, a klient nic nie wysłał.\n- **`FileAlreadyExistsException`.** Dodaj `REPLACE_EXISTING`.\n- **„reference to Path is ambiguous”.** Gwiazdka przy `okio` i `java.nio.file`. Importuj po nazwie.' },
];
