package lab;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.errors.RecordDeserializationException;
import org.apache.kafka.common.errors.SerializationException;
import org.apache.kafka.common.serialization.*;
import org.apache.kafka.streams.StreamsConfig;
import org.apache.kafka.streams.TopologyTestDriver;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.test.EmbeddedKafkaBroker;
import org.springframework.kafka.test.context.EmbeddedKafka;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@EmbeddedKafka(partitions = 3, topics = {"alerty", "alerty.dlt", "zatrute", "bezklucza"}, bootstrapServersProperty = "spring.kafka.bootstrap-servers")
class PrzeplywTest {
    static final AtomicInteger POSTY = new AtomicInteger(), PYTANIA = new AtomicInteger();
    static final Set<String> KLUCZE = ConcurrentHashMap.newKeySet();
    static final String ZAWSZE_503 = "203.0.113.99";
    /** Pierwsze pytanie o każdy z tych 7 adresów dostaje 503. Gdyby 7 błędów dostał jeden rekord, dobry alert trafiłby do DLT. */
    static final Set<String> RAZ_503 = ConcurrentHashMap.newKeySet();
    static { for (int i = 1; i <= 7; i++) RAZ_503.add("198.51.100." + i); }

    @Autowired KafkaTemplate<String, String> kafka;
    @Autowired EmbeddedKafkaBroker broker;

    @DynamicPropertySource
    static void uslugi(DynamicPropertyRegistry r) throws Exception {
        var s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        s.createContext("/reputacja/", x -> {
            PYTANIA.incrementAndGet();
            String ip = x.getRequestURI().getPath().substring("/reputacja/".length());
            boolean zle = ip.equals(ZAWSZE_503) || RAZ_503.remove(ip);
            byte[] b = "{\"ocena\":42}".getBytes(StandardCharsets.UTF_8);
            x.getResponseHeaders().set("Content-Type", "application/json");
            x.sendResponseHeaders(zle ? 503 : 200, zle ? -1 : b.length);
            if (!zle) x.getResponseBody().write(b);
            x.close();
        });
        s.createContext("/zgloszenia", x -> {
            x.getRequestBody().readAllBytes();
            POSTY.incrementAndGet();
            KLUCZE.add(x.getRequestHeaders().getFirst("Idempotency-Key"));
            x.sendResponseHeaders(201, -1);
            x.close();
        });
        s.setExecutor(Executors.newCachedThreadPool(t -> { var w = new Thread(t); w.setDaemon(true); return w; }));
        s.start();
        r.add("uslugi.adres", () -> "http://127.0.0.1:" + s.getAddress().getPort());
    }

    @Test
    void calyPrzeplyw() throws Exception {
        var w = new LinkedHashMap<String, Object>();
        var json = JsonMapper.builder().build();
        // 200 dobrych alertów z 20 adresów, 10 wysłanych drugi raz, 3 uszkodzone, 2 z adresem, którego usługa nigdy nie obsłuży
        for (int i = 1; i <= 5; i++) Awaria.DO_AWARII.add("A" + i * 30);
        for (int i = 1; i <= 210; i++) {
            int n = i <= 200 ? i : i - 200;
            String ip = "198.51.100." + (n % 20 + 1);
            kafka.send("alerty", ip, alert("A" + n, ip));
            if (i % 70 == 0) kafka.send("alerty", ip, i == 70 ? "{\"id\":\"A" : i == 140 ? "{\"id\":\"A140\"}" : alert("A1", "<script>"));
        }
        for (int i = 1; i <= 2; i++) kafka.send("alerty", ZAWSZE_503, alert("B" + i, ZAWSZE_503));
        kafka.flush();
        var dlt = new ArrayList<String>();
        try (var c = konsument("czytelnik-dlt", new StringDeserializer())) {
            c.subscribe(List.of("alerty.dlt"));
            long koniec = System.nanoTime() + Duration.ofSeconds(40).toNanos();
            while (System.nanoTime() < koniec && (dlt.size() < 5 || POSTY.get() < 215)) c.poll(Duration.ofMillis(200)).forEach(r -> dlt.add(r.value()));
            Thread.sleep(700);                                     // czy nie przyjdzie nic więcej?
            c.poll(Duration.ofMillis(300)).forEach(r -> dlt.add(r.value()));
        }
        w.put("wyslane", 215);
        w.put("zadania_post", POSTY.get());
        w.put("zgloszenia", KLUCZE.size());
        w.put("pytania", PYTANIA.get());
        w.put("dlt", dlt.size());
        w.put("dlt_uszkodzone", dlt.stream().filter(x -> !x.contains(ZAWSZE_503)).count());

        // zatruty rekord: konsument, który zamienia bajty na obiekt i nie obsługuje błędu
        kafka.send("zatrute", 0, "k", "{}");
        kafka.send("zatrute", 0, "k", "to nie jest json");
        for (int i = 0; i < 8; i++) kafka.send("zatrute", 0, "k", "{}");
        kafka.flush();
        Deserializer<Object> scisly = (t, b) -> {
            try { return json.readValue(b, Map.class); } catch (RuntimeException e) { throw new SerializationException("zły JSON", e); }
        };
        int dobre = 0;
        var pozycje = new ArrayList<Long>();
        try (var c = konsument("naiwny", scisly)) {
            c.assign(List.of(new TopicPartition("zatrute", 0)));
            c.seekToBeginning(c.assignment());
            for (int i = 0; i < 12 && pozycje.size() < 5; i++) {
                try { dobre += c.poll(Duration.ofSeconds(2)).count(); } catch (RecordDeserializationException e) { pozycje.add(e.offset()); }
            }
        }
        w.put("zatruty", Map.of("odczytane", dobre, "pozycje_bledu", pozycje, "wyslane", 10));

        // klucz rekordu a kolejność: ile adresów trafiło do więcej niż jednej partycji?
        for (int i = 0; i < 60; i++) kafka.send("bezklucza", i % 3, null, "ip" + i % 10);
        kafka.flush();
        w.put("rozrzucone_z_kluczem", rozrzucone("alerty", true));
        w.put("rozrzucone_bez_klucza", rozrzucone("bezklucza", false));
        w.put("wykrywanie", wykrywanie());
        Files.writeString(Path.of("target/wynik.json"), json.writeValueAsString(w));
    }

    long rozrzucone(String temat, boolean zKluczem) {
        var m = new HashMap<String, Set<Integer>>();
        try (var c = konsument("rozrzut-" + temat, new StringDeserializer())) {
            c.subscribe(List.of(temat));
            for (int puste = 0; puste < 4; ) {
                var r = c.poll(Duration.ofMillis(500));
                if (r.isEmpty()) puste++;
                r.forEach(x -> m.computeIfAbsent(zKluczem ? x.key() : x.value(), k -> new HashSet<>()).add(x.partition()));
            }
        }
        return m.values().stream().filter(s -> s.size() > 1).count();
    }

    /** Cztery scenariusze; liczy alerty dla okien stałych i przesuwnych. */
    Map<String, Object> wykrywanie() {
        var w = new LinkedHashMap<String, Object>();
        var t0 = Instant.parse("2026-12-19T10:00:00Z");
        Map<String, List<int[]>> scen = new LinkedHashMap<>();       // {sekunda zdarzenia}; kolejność = kolejność przyjścia
        scen.put("w srodku minuty", sek(10, 15, 20, 25, 30, 35));
        scen.put("na granicy minut", sek(45, 48, 51, 63, 66, 69));
        scen.put("rozciagniete", sek(0, 20, 40, 65, 85, 105));
        scen.put("spoznione 5 s", sek(10, 15, 20, 25, 62, 58));
        scen.put("spoznione 40 s", sek(10, 15, 20, 25, 98, 58));
        for (var s : scen.entrySet()) {
            var x = new ArrayList<Long>();
            for (boolean przesuwne : new boolean[]{false, true}) {
                var p = new Properties();
                p.put(StreamsConfig.APPLICATION_ID_CONFIG, "lab");
                p.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "brak:1");
                try (var d = new TopologyTestDriver(Wykrywanie.topologia(przesuwne), p)) {
                    var we = d.createInputTopic("logowania", new StringSerializer(), new StringSerializer());
                    for (int[] k : s.getValue()) we.pipeInput("203.0.113.9", "BLAD", t0.plusSeconds(k[0]));
                    x.add((long) d.createOutputTopic("wykryte", new StringDeserializer(), new LongDeserializer()).readValuesToList().size());
                }
            }
            w.put(s.getKey(), x);
        }
        return w;
    }

    static List<int[]> sek(int... s) {
        return Arrays.stream(s).mapToObj(i -> new int[]{i}).toList();
    }

    static String alert(String id, String ip) {
        return "{\"id\":\"" + id + "\",\"regula\":\"ssh-bledy\",\"ip\":\"" + ip + "\",\"czas\":\"2026-12-19T10:00:00Z\"}";
    }

    <V> KafkaConsumer<String, V> konsument(String grupa, Deserializer<V> d) {
        Map<String, Object> p = Map.of(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, broker.getBrokersAsString(), ConsumerConfig.GROUP_ID_CONFIG, grupa, ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest", ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
        return new KafkaConsumer<>(p, new StringDeserializer(), d);
    }
}
