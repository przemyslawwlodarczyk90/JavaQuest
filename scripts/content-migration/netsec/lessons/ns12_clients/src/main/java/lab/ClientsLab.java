package lab;

import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.binder.httpcomponents.hc5.PoolingHttpClientConnectionManagerMetricsBinder;
import io.micrometer.observation.ObservationRegistry;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.apache.hc.client5.http.config.ConnectionConfig;
import org.apache.hc.client5.http.config.RequestConfig;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManager;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManagerBuilder;
import org.apache.hc.core5.util.Timeout;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

/** Lab 12/06: eksperymenty z klientami HTTP Springa przeciw WireMock (http://wm:8080); wynik jako jeden JSON na stdout. */
@SpringBootApplication
public class ClientsLab {
    static final String WM = "http://wm:8080";

    public static void main(String[] args) {
        System.exit(SpringApplication.exit(SpringApplication.run(ClientsLab.class, args)));
    }

    record Item(int id, String name) { }

    @HttpExchange(url = "/orders")
    interface PartnerApi {
        @GetExchange("/{id}")
        Item order(@PathVariable int id);
    }

    static PoolingHttpClientConnectionManager pool(int perRoute) {
        return PoolingHttpClientConnectionManagerBuilder.create().setMaxConnTotal(50).setMaxConnPerRoute(perRoute)
                .setDefaultConnectionConfig(ConnectionConfig.custom().setConnectTimeout(Timeout.ofSeconds(1)).setSocketTimeout(Timeout.ofSeconds(1)).build())
                .build();
    }

    static RestClient hc5(PoolingHttpClientConnectionManager cm, Duration poolWait, RestClient.Builder b) {
        CloseableHttpClient c = HttpClients.custom().setConnectionManager(cm)
                .setDefaultRequestConfig(RequestConfig.custom().setConnectionRequestTimeout(Timeout.of(poolWait)).setResponseTimeout(Timeout.ofSeconds(1)).build())
                .disableAutomaticRetries().build();
        return b.clone().baseUrl(WM).requestFactory(new HttpComponentsClientHttpRequestFactory(c)).build();
    }

    /** 20 równoległych wywołań /item (300 ms) na wątkach wirtualnych; zwraca czas, liczbę błędów i próbki stanu puli. */
    static Map<String, Object> burst(RestClient rc, PoolingHttpClientConnectionManager cm) throws Exception {
        AtomicInteger ok = new AtomicInteger(), err = new AtomicInteger();
        Set<String> errors = ConcurrentHashMap.newKeySet();
        List<String> samples = Collections.synchronizedList(new ArrayList<>());
        ScheduledExecutorService sampler = Executors.newSingleThreadScheduledExecutor();
        if (cm != null) sampler.scheduleAtFixedRate(() -> { var s = cm.getTotalStats(); if (samples.size() < 4) samples.add("leased=" + s.getLeased() + " pending=" + s.getPending()); }, 150, 300, TimeUnit.MILLISECONDS);
        long t0 = System.nanoTime();
        try (var vt = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 20; i++) vt.submit(() -> {
                try { rc.get().uri("/item").retrieve().body(String.class); ok.incrementAndGet(); }
                catch (Exception e) { err.incrementAndGet(); errors.add(e.getClass().getSimpleName() + ": " + root(e)); }
            });
        }
        sampler.shutdownNow();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("ms", (System.nanoTime() - t0) / 1_000_000); m.put("ok", ok.get()); m.put("errors", err.get());
        m.put("error_types", String.join(" | ", errors)); m.put("pool_samples", String.join(", ", samples));
        return m;
    }

    static String root(Throwable e) {
        while (e.getCause() != null) e = e.getCause();
        return e.getClass().getSimpleName() + ": " + e.getMessage();
    }

    @Bean
    CommandLineRunner run(RestClient.Builder builder, MeterRegistry registry, ObservationRegistry obs) {
        return args -> {
            Map<String, Object> out = new LinkedHashMap<>();
            // 1. HC5: pula 5 na host, czekanie na połączenie z puli 2 s
            var cm1 = pool(5);
            new PoolingHttpClientConnectionManagerMetricsBinder(cm1, "partner").bindTo(registry);
            out.put("hc5_pool5_wait2s", burst(hc5(cm1, Duration.ofSeconds(2), builder), cm1));
            out.put("hc5_pool_metric_max", registry.get("httpcomponents.httpclient.pool.total.max").tag("httpclient", "partner").gauge().value());
            // 2. HC5: pula 5, czekanie na pulę 200 ms
            var cm2 = pool(5);
            out.put("hc5_pool5_wait200ms", burst(hc5(cm2, Duration.ofMillis(200), builder), cm2));
            // 3. JDK: bez limitu połączeń na host
            RestClient jdk = builder.clone().baseUrl(WM).requestFactory(jdkFactory()).build();
            out.put("jdk_unbounded", burst(jdk, null));
            // 4. timeout odpowiedzi HC5 (1 s) na /slow (3 s)
            RestClient rc = hc5(pool(10), Duration.ofSeconds(1), builder);
            long t0 = System.nanoTime();
            try { rc.get().uri("/slow").retrieve().body(String.class); out.put("hc5_slow", "OK"); }
            catch (Exception e) { out.put("hc5_slow", e.getClass().getSimpleName() + " ← " + root(e) + " po " + (System.nanoTime() - t0) / 1_000_000 + " ms"); }
            // 5. status 503: domyślny handler vs onStatus
            try { rc.get().uri("/unavailable").retrieve().body(String.class); }
            catch (Exception e) { out.put("status_503_default", e.getClass().getName().replace("org.springframework.web.client.", "") + ": " + e.getMessage()); }
            try {
                rc.get().uri("/unavailable").retrieve()
                        .onStatus(HttpStatusCode::is5xxServerError, (req, res) -> { throw new IllegalStateException("partner niedostępny, Retry-After=" + res.getHeaders().getFirst("Retry-After")); })
                        .toEntity(String.class);
            } catch (IllegalStateException e) { out.put("status_503_onstatus", e.getClass().getSimpleName() + ": " + e.getMessage()); }
            // 6. @HttpExchange przez RestClientAdapter + metryka http.client.requests z szablonem URI
            PartnerApi api = HttpServiceProxyFactory.builderFor(RestClientAdapter.create(rc)).build().createClient(PartnerApi.class);
            Item first = null;
            for (int id = 1; id <= 3; id++) first = first == null ? api.order(id) : first;
            api.order(2); api.order(3);
            out.put("exchange_item", first.toString());
            var timers = registry.find("http.client.requests").timers();
            List<String> t = new ArrayList<>();
            timers.forEach(x -> t.add(x.getId().getTag("method") + " " + x.getId().getTag("uri") + " status=" + x.getId().getTag("status") + " count=" + x.count()));
            Collections.sort(t);
            out.put("http_client_requests", String.join(" | ", t));
            StringBuilder sb = new StringBuilder("{");
            out.forEach((k, v) -> {
                sb.append(sb.length() > 1 ? "," : "").append('"').append(k).append("\":");
                if (v instanceof Map<?, ?> m) {
                    StringJoiner j = new StringJoiner(",", "{", "}");
                    m.forEach((a, c) -> j.add('"' + a.toString() + "\":" + (c instanceof Number ? c.toString() : '"' + c.toString().replace("\"", "'") + '"')));
                    sb.append(j);
                } else if (v instanceof Number) sb.append(v);
                else sb.append('"').append(v.toString().replace("\\", "/").replace("\"", "'")).append('"');
            });
            System.out.println("RESULT_JSON " + sb.append('}'));
        };
    }

    static JdkClientHttpRequestFactory jdkFactory() {
        var f = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).version(HttpClient.Version.HTTP_1_1).build());
        f.setReadTimeout(Duration.ofSeconds(1));
        return f;
    }
}
