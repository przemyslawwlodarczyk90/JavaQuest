package lab;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.request.WebRequest;

/** Endpointy laboratorium 11/05: sześć typów odpowiedzi z różnymi nagłówkami cache i jeden celowo błędny. */
@RestController
public class CacheLabController {
    private final AtomicLong origin = new AtomicLong();
    private volatile long productsVersion = 1;

    private Map<String, Object> body(String kind, Object data) {
        return Map.of("kind", kind, "originHit", origin.incrementAndGet(), "data", data);
    }

    /** 1. Zasób statyczny z hashem w nazwie: rok, immutable. */
    @GetMapping("/assets/{name}")
    ResponseEntity<String> asset(@PathVariable String name) {
        origin.incrementAndGet();
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .header("Content-Type", "application/javascript").body("console.log('" + name + "');\n");
    }

    /** 2. Publiczny katalog: krótko w przeglądarce, dłużej na CDN (s-maxage), ETag, stale-while-revalidate. */
    @GetMapping("/api/products")
    ResponseEntity<Map<String, Object>> products(WebRequest req) {
        String etag = "\"products-v" + productsVersion + "\"";
        if (req.checkNotModified(etag)) {
            origin.incrementAndGet();
            return null;
        }
        return ResponseEntity.ok().eTag(etag)
                .cacheControl(CacheControl.maxAge(Duration.ofSeconds(2)).sMaxAge(Duration.ofSeconds(6)).cachePublic()
                        .staleWhileRevalidate(Duration.ofSeconds(30)).staleIfError(Duration.ofMinutes(10)))
                .body(body("products", "v" + productsVersion));
    }

    @GetMapping("/admin/bump")
    Map<String, Object> bump() {
        productsVersion++;
        return Map.of("version", productsVersion);
    }

    /** 3. Dane użytkownika: private, no-store. */
    @GetMapping("/api/me")
    ResponseEntity<Map<String, Object>> me(@RequestHeader(value = "Authorization", defaultValue = "anon") String auth) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore().cachePrivate()).body(body("me", auth.replace("Bearer ", "")));
    }

    /** 3b. Ten sam endpoint z błędem: public max-age dla danych zależnych od Authorization. */
    @GetMapping("/api/me-bad")
    ResponseEntity<Map<String, Object>> meBad(@RequestHeader(value = "Authorization", defaultValue = "anon") String auth) {
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofSeconds(60)).cachePublic()).body(body("me", auth.replace("Bearer ", "")));
    }

    /** 4. Odpowiedź zależna od nagłówka: Vary: Accept-Language. */
    @GetMapping("/api/greeting")
    ResponseEntity<Map<String, Object>> greeting(@RequestHeader(value = "Accept-Language", defaultValue = "en") String lang) {
        String g = lang.startsWith("pl") ? "Dzień dobry" : "Hello";
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofSeconds(60)).cachePublic())
                .varyBy("Accept-Language").body(body("greeting", g));
    }

    /** 5. HTML aplikacji: no-cache (zawsze rewalidacja) + ETag. */
    @GetMapping("/index.html")
    ResponseEntity<String> index(WebRequest req) {
        String etag = "\"index-7\"";
        origin.incrementAndGet();
        if (req.checkNotModified(etag)) {
            return null;
        }
        return ResponseEntity.ok().eTag(etag).cacheControl(CacheControl.noCache()).header("Content-Type", "text/html")
                .body("<script src=/assets/app.3f9a1c.js></script>\n");
    }

    /** 6. Wynik wyszukiwania z parametrem: krótki TTL, klucz z query string. */
    @GetMapping("/api/search")
    ResponseEntity<Map<String, Object>> search(@RequestParam String q) {
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofSeconds(30)).cachePublic()).body(body("search", q));
    }

    @GetMapping("/origin-hits")
    Map<String, Object> hits() {
        return Map.of("originHits", origin.get());
    }
}
