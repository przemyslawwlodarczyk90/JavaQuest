// 13/12: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports = {};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: sześć wysłanych żądań', t: 'Każdy krok sprawdza jedno zdanie z tej lekcji. Zanim spojrzysz na wynik, zgadnij go.\n\n1. **404 bez wyjątku.** Program wypisuje kod i treść błędu. Blok `catch` nie jest potrzebny.\n2. **Drugie `string()`.** Wyjątek „closed”, a nie pusty tekst.\n3. **Drugie `execute()`.** Wyjątek „Already Executed”. Inny komunikat, bo zużył się inny obiekt.\n4. **Przekierowanie.** Prosimy o `/stary`, a odpowiedź przychodzi z `/ping`. Po drodze był kod 302, ale go nie widać.\n5. **Zamykanie i pula.** Pięć zamkniętych odpowiedzi to jedno połączenie, pięć otwartych to pięć.\n6. **Brak serwera.** Dopiero tu leci `IOException`.\n\nZwróć uwagę na importy. W pakiecie serwera z Javy też jest klasa `Request`, więc gwiazdka przy obu pakietach skończyłaby się błędem kompilacji.', k: `import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import okhttp3.Call;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;

static void respond(HttpExchange exchange, int code, String body) throws IOException {
    byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(code, bytes.length == 0 ? -1 : bytes.length);
    exchange.getResponseBody().write(bytes);
    exchange.close();
}

static Request get(String url) { return new Request.Builder().url(url).build(); }

HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/ping", exchange -> respond(exchange, 200, "pong"));
server.createContext("/brak", exchange -> respond(exchange, 404, "nie ma"));
server.createContext("/stary", exchange -> {
    exchange.getResponseHeaders().add("Location", "/ping");
    respond(exchange, 302, "");
});
server.start();
String base = "http://localhost:" + server.getAddress().getPort();
OkHttpClient client = new OkHttpClient();

try (Response response = client.newCall(get(base + "/brak")).execute()) {
    System.out.println("1. " + response.code() + " " + response.isSuccessful() + " [" + response.body().string() + "]");
    try {
        response.body().string();
    } catch (IllegalStateException e) {
        System.out.println("2. " + e.getMessage());
    }
}

Call call = client.newCall(get(base + "/ping"));
call.execute().close();
try {
    call.execute();
} catch (IllegalStateException e) {
    System.out.println("3. " + e.getMessage());
}

try (Response response = client.newCall(get(base + "/stary")).execute()) {
    System.out.println("4. " + response.code() + " z " + response.request().url().encodedPath() + ", po drodze " + response.priorResponse().code());
}

OkHttpClient careful = new OkHttpClient(), careless = new OkHttpClient();
List<Response> open = new ArrayList<>();
for (int i = 0; i < 5; i++) {
    careful.newCall(get(base + "/ping")).execute().close();
    open.add(careless.newCall(get(base + "/ping")).execute());
}
System.out.println("5. zamykane: " + careful.connectionPool().connectionCount() + ", otwarte: " + careless.connectionPool().connectionCount());
open.forEach(Response::close);

server.stop(0);
try (Response response = new OkHttpClient().newCall(get(base + "/ping")).execute()) {
    System.out.println(response.code());
} catch (IOException e) {
    System.out.println("6. " + e.getClass().getSimpleName());
}
// Wynik:
// 1. 404 false [nie ma]
// 2. closed
// 3. Already Executed
// 4. 200 z /ping, po drodze 302
// 5. zamykane: 1, otwarte: 5
// 6. ConnectException` },
  { po: 9, h: 'Mały program od początku do końca: klient sklepu', t: 'Klasa `ShopClient` chowa całe HTTP. Reszta programu widzi tylko `Product`, `Optional` i własny wyjątek.\n\n1. **Jeden klient w polu.** Limity są krótkie, bo ktoś czeka przed ekranem.\n2. **Adres z `HttpUrl`.** Szukane słowo ma spację i `&`, a mimo to dociera w całości.\n3. **`find` rozdziela trzy sytuacje.** 404 daje pusty `Optional`, 2xx daje produkt, reszta wyjątek.\n4. **Ponawianie w `send`.** Tylko dla kodu 503 i błędów sieci, tylko dla pobierania i najwyżej 3 razy. Każda próba to nowy `Call`.\n5. **Nieudana odpowiedź też jest zamykana.** `try (...)` stoi wewnątrz pętli, więc żadna próba nie gubi połączenia.\n6. **Dowód.** Na końcu pula ma jedno połączenie, choć żądań było siedem.\n\nFormat `nazwa;cena` zamiast JSON-a jest tu po to, żeby skupić się na HTTP.', k: `import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import okhttp3.HttpUrl;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;

record Product(String name, int price) {
    static Product parse(String line) {
        String[] parts = line.split(";");
        return new Product(parts[0], Integer.parseInt(parts[1]));
    }
}

record Answer(int code, String body) { }

class ShopException extends RuntimeException {
    ShopException(String message, Throwable cause) { super(message, cause); }
}

class ShopClient {
    final OkHttpClient client = new OkHttpClient.Builder()
            .connectTimeout(Duration.ofSeconds(2))
            .callTimeout(Duration.ofSeconds(5))
            .build();
    private final HttpUrl base;

    ShopClient(String base) { this.base = HttpUrl.get(base); }

    Optional<Product> find(int id) {
        Answer answer = send(base.newBuilder().addPathSegment("produkty").addPathSegment(String.valueOf(id)).build());
        return answer.code() == 404 ? Optional.empty() : Optional.of(Product.parse(successful(answer)));
    }

    List<Product> search(String text) {
        HttpUrl url = base.newBuilder().addPathSegment("szukaj").addQueryParameter("q", text).build();
        return successful(send(url)).lines().map(Product::parse).toList();
    }

    private Answer send(HttpUrl url) {
        Request request = new Request.Builder().url(url).build();
        for (int attempt = 1; ; attempt++) {
            try (Response response = client.newCall(request).execute()) {
                if (response.code() != 503 || attempt == 3) return new Answer(response.code(), response.body().string());
                System.out.println("  503, probuje jeszcze raz");
            } catch (IOException e) {
                if (attempt == 3) throw new ShopException("sklep nie odpowiada", e);
            }
            pause(attempt * 20L);
        }
    }

    private static String successful(Answer answer) {
        if (answer.code() / 100 != 2) throw new ShopException("sklep odpowiedzial kodem " + answer.code(), null);
        return answer.body();
    }

    private static void pause(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ShopException("przerwano", e);
        }
    }
}

static void respond(HttpExchange exchange, int code, String body) throws IOException {
    byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(code, bytes.length == 0 ? -1 : bytes.length);
    exchange.getResponseBody().write(bytes);
    exchange.close();
}

HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
int[] calls = {0};
server.createContext("/produkty/1", exchange -> respond(exchange, 200, "kubek;20"));
server.createContext("/produkty/2", exchange -> respond(exchange, ++calls[0] < 3 ? 503 : 200, "talerz;30"));
server.createContext("/produkty/7", exchange -> respond(exchange, 404, "<h1>Nie ma</h1>"));
server.createContext("/produkty/9", exchange -> respond(exchange, 500, "awaria"));
server.createContext("/szukaj", exchange -> {
    System.out.println("  serwer dostal: " + exchange.getRequestURI().getQuery());
    respond(exchange, 200, "kubek kot & pies;25");
});
server.start();

ShopClient shop = new ShopClient("http://localhost:" + server.getAddress().getPort());
System.out.println(shop.find(1));
System.out.println(shop.find(2));
System.out.println(shop.find(7));
System.out.println(shop.search("kot & pies"));
try {
    shop.find(9);
} catch (ShopException e) {
    System.out.println("blad: " + e.getMessage());
}
System.out.println("polaczen: " + shop.client.connectionPool().connectionCount());
server.stop(0);
// Wynik:
// Optional[Product[name=kubek, price=20]]
//   503, probuje jeszcze raz
//   503, probuje jeszcze raz
// Optional[Product[name=talerz, price=30]]
// Optional.empty
//   serwer dostal: q=kot & pies
// [Product[name=kubek kot & pies, price=25]]
// blad: sklep odpowiedzial kodem 500
// polaczen: 1` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`IllegalStateException: closed`.** Treść czytana drugi raz albo po wyjściu z `try`. Zapisz tekst w zmiennej.\n- **`IllegalStateException: Already Executed`.** Ten sam `Call` użyty dwa razy. Wołaj `newCall(request)` w każdej próbie.\n- **W wyniku jest `RealResponseBody@…`.** Użyto `toString()` zamiast `string()`.\n- **Parser narzeka na znak `<`.** Przyszła strona błędu. Sprawdź `isSuccessful()` przed czytaniem danych.\n- **„A connection to … was leaked”.** Gdzieś jest `execute()` bez `try (...)`.\n- **Każde żądanie trwa tak samo długo, także dziesiąte.** Powstaje nowy klient za każdym razem. Użyj jednego.\n- **„Expected URL scheme \'http\' or \'https\'”.** Adres bez `http://`.\n- **„Unexpected char 0x141”.** Polska litera w nagłówku. Zakoduj ją albo wyślij w treści.\n- **„reference to Request is ambiguous”.** Dwa pakiety z tą samą klasą. Importuj po nazwie, bez gwiazdki.\n- **Treść to krzaki.** Ktoś ręcznie ustawił `Accept-Encoding: gzip`. Usuń ten nagłówek.' },
];
