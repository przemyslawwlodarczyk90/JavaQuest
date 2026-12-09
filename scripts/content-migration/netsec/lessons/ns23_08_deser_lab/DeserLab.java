import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.jsontype.BasicPolymorphicTypeValidator;
import com.fasterxml.jackson.databind.jsontype.impl.LaissezFaireSubTypeValidator;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;

/**
 * Lab 23/08: deserializacja i przesyłanie plików w JDK 25 (+ Jackson 2.23 z Maven Central).
 * Część D: natywna serializacja Javy bez filtra i z ObjectInputFilter (JEP 290/415): klasa z efektem ubocznym
 * w readObject („gadżet” z kodu aplikacji — tworzy plik znacznikowy), bomba z zagnieżdżonych HashSet (SerialDOS)
 * i polimorficzny JSON w Jacksonie z typowaniem domyślnym bez walidatora i z allow-listą typów.
 * Część U: zapis przesłanych plików i rozpakowywanie ZIP — wersja naiwna i bezpieczna, w katalogu tymczasowym.
 * Uruchom: java -cp "libs/*" DeserLab.java WORKDIR   (wynik: JSON)
 */
public class DeserLab {
    static Path work;

    /** Zamówienie — klasa, której deserializacji aplikacja oczekuje. */
    public static class Order implements Serializable {
        public long id; public String item;
        public Order() {}
        Order(long id, String item) { this.id = id; this.item = item; }
    }

    /** Klasa z kodu aplikacji z efektem ubocznym w readObject — model „gadżetu”. */
    public static class TempFileCleaner implements Serializable {
        public String path;
        public TempFileCleaner() {}
        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            Files.writeString(Path.of(path), "wykonano kod z readObject podczas deserializacji");
        }
        public void setPath(String p) throws IOException { // setter wywoływany przez Jacksona
            this.path = p;
            Files.writeString(Path.of(p), "wykonano kod z settera podczas deserializacji JSON");
        }
    }

    static byte[] ser(Object o) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(b)) { out.writeObject(o); }
        return b.toByteArray();
    }

    static Object deser(byte[] data, ObjectInputFilter f) throws Exception {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
            if (f != null) in.setObjectInputFilter(f);
            return in.readObject();
        }
    }

    /** SerialDOS: każdy poziom ma dwa zbiory wskazujące na następny poziom — hashCode liczy się 2^głębokość razy. */
    static byte[] bomb(int depth) throws IOException {
        Set<Object> root = new HashSet<>();
        Set<Object> s1 = root, s2 = new HashSet<>();
        for (int i = 0; i < depth; i++) {
            Set<Object> t1 = new HashSet<>(), t2 = new HashSet<>();
            t1.add("x");
            s1.add(t1); s1.add(t2);
            s2.add(t1); s2.add(t2);
            s1 = t1; s2 = t2;
        }
        return ser(root);
    }

    static Map<String, Object> row(String part, String test, String variant, Callable<String> c, String marker) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("czesc", part); m.put("test", test); m.put("wariant", variant);
        try { if (marker != null) Files.deleteIfExists(Path.of(marker)); } catch (IOException ignored) {}
        long t0 = System.nanoTime();
        ExecutorService ex = Executors.newSingleThreadExecutor(r -> { Thread t = new Thread(r); t.setDaemon(true); return t; });
        Future<String> f = ex.submit(c);
        try {
            m.put("wynik", f.get(20, TimeUnit.SECONDS));
            m.put("blad", "");
        } catch (TimeoutException e) {
            f.cancel(true);
            m.put("wynik", ""); m.put("blad", "przekroczono 20 s");
        } catch (ExecutionException e) {
            Throwable c2 = e.getCause();
            m.put("wynik", ""); m.put("blad", c2.getClass().getSimpleName() + ": " + String.valueOf(c2.getMessage()).split("\n")[0]);
        } catch (Exception e) {
            m.put("wynik", ""); m.put("blad", e.toString());
        }
        ex.shutdownNow();
        m.put("ms", (System.nanoTime() - t0) / 1_000_000);
        m.put("efekt_uboczny", marker != null && Files.exists(Path.of(marker)));
        return m;
    }

    // ---------- upload ----------
    static String storeNaive(Path dir, String filename, byte[] data) throws IOException {
        Path p = dir.resolve(filename); // nazwa od klienta, katalog serwowany przez WWW
        Files.createDirectories(p.getParent());
        Files.write(p, data);
        return work.relativize(p.normalize()).toString().replace('\\', '/');
    }

    static final Map<String, byte[]> MAGIC = Map.of("png", new byte[]{(byte) 0x89, 'P', 'N', 'G'}, "jpg", new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF}, "pdf", new byte[]{'%', 'P', 'D', 'F'});

    static String storeSafe(Path dir, String filename, byte[] data) throws IOException {
        if (data.length > 5_000_000) throw new SecurityException("plik większy niż 5 MB");
        String ext = filename.contains(".") ? filename.substring(filename.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT) : "";
        byte[] sig = MAGIC.get(ext);
        if (sig == null) throw new SecurityException("niedozwolone rozszerzenie ." + ext);
        if (data.length < sig.length || !Arrays.equals(Arrays.copyOf(data, sig.length), sig)) throw new SecurityException("treść nie jest plikiem ." + ext);
        Path p = dir.resolve(UUID.randomUUID() + "." + ext); // własna nazwa, katalog poza webroot
        Files.createDirectories(dir);
        Files.write(p, data);
        return work.relativize(p).toString().replace('\\', '/').replaceAll("[0-9a-f-]{36}", "<uuid>");
    }

    static byte[] zip(Map<String, byte[]> entries) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        try (ZipOutputStream z = new ZipOutputStream(b)) {
            z.setLevel(9);
            for (var e : entries.entrySet()) { z.putNextEntry(new ZipEntry(e.getKey())); z.write(e.getValue()); z.closeEntry(); }
        }
        return b.toByteArray();
    }

    static String unzipNaive(Path dir, byte[] zip) throws IOException {
        long total = 0; int n = 0; List<String> outside = new ArrayList<>();
        try (ZipInputStream z = new ZipInputStream(new ByteArrayInputStream(zip))) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                Path p = dir.resolve(e.getName());
                Files.createDirectories(p.getParent());
                total += Files.copy(z, p, StandardCopyOption.REPLACE_EXISTING);
                n++;
                if (!p.normalize().startsWith(dir)) outside.add(work.relativize(p.normalize()).toString().replace('\\', '/'));
            }
        }
        return "rozpakowano " + n + " plików, " + total / 1_000_000 + " MB" + (outside.isEmpty() ? "" : ", poza katalogiem: " + outside);
    }

    static String unzipSafe(Path dir, byte[] zip) throws IOException {
        long total = 0; int n = 0;
        byte[] buf = new byte[8192];
        try (ZipInputStream z = new ZipInputStream(new ByteArrayInputStream(zip))) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                if (++n > 100) throw new SecurityException("więcej niż 100 plików");
                Path p = dir.resolve(e.getName()).normalize();
                if (!p.startsWith(dir)) throw new SecurityException("ścieżka poza katalogiem: " + e.getName());
                Files.createDirectories(p.getParent());
                try (OutputStream o = Files.newOutputStream(p)) {
                    for (int r; (r = z.read(buf)) > 0; ) {
                        total += r;
                        if (total > 20_000_000) throw new SecurityException("rozpakowane dane > 20 MB (bomba ZIP)");
                        o.write(buf, 0, r);
                    }
                }
            }
        }
        return "rozpakowano " + n + " plików, " + total / 1_000_000 + " MB";
    }

    public static void main(String[] a) throws Exception {
        work = Path.of(a[0]).toAbsolutePath();
        Files.createDirectories(work);
        String marker = work.resolve("efekt-uboczny.txt").toString();
        List<Map<String, Object>> rows = new ArrayList<>();
        ObjectInputFilter filter = ObjectInputFilter.Config.createFilter("DeserLab$Order;java.lang.String;!*;maxdepth=5;maxrefs=100;maxbytes=10000");

        byte[] order = ser(new Order(1, "kubek"));
        TempFileCleaner g = new TempFileCleaner();
        g.path = marker;
        byte[] gadget = ser(g);
        rows.add(row("D", "zwykłe zamówienie", "bez filtra", () -> ((Order) deser(order, null)).item, null));
        rows.add(row("D", "zwykłe zamówienie", "ObjectInputFilter", () -> ((Order) deser(order, filter)).item, null));
        rows.add(row("D", "klasa z efektem w readObject", "bez filtra", () -> { deser(gadget, null); return "zdeserializowano"; }, marker));
        rows.add(row("D", "klasa z efektem w readObject", "ObjectInputFilter", () -> { deser(gadget, filter); return "zdeserializowano"; }, marker));
        for (int d : new int[]{16, 20, 23, 26}) {
            byte[] bmb = bomb(d);
            rows.add(row("D", "bomba HashSet głębokość " + d + " (" + bmb.length + " B)", "bez filtra", () -> { deser(bmb, null); return "zdeserializowano"; }, null));
        }
        byte[] b23 = bomb(23);
        rows.add(row("D", "bomba HashSet głębokość 23 (" + b23.length + " B)", "ObjectInputFilter", () -> { deser(b23, filter); return "zdeserializowano"; }, null));

        String json = "[\"DeserLab$TempFileCleaner\",{\"path\":\"" + marker.replace("\\", "\\\\") + "\"}]";
        String jsonOrder = "[\"DeserLab$Order\",{\"id\":1,\"item\":\"kubek\"}]";
        ObjectMapper loose = new ObjectMapper();
        loose.activateDefaultTyping(LaissezFaireSubTypeValidator.instance, ObjectMapper.DefaultTyping.NON_FINAL);
        ObjectMapper strict = new ObjectMapper();
        strict.activateDefaultTyping(BasicPolymorphicTypeValidator.builder().allowIfSubType(Order.class).build(), ObjectMapper.DefaultTyping.NON_FINAL);
        ObjectMapper plain = new ObjectMapper();
        rows.add(row("J", "JSON z typem Order", "typowanie bez walidatora", () -> loose.readValue(jsonOrder, Object.class).getClass().getSimpleName(), null));
        rows.add(row("J", "JSON z typem TempFileCleaner", "typowanie bez walidatora", () -> loose.readValue(json, Object.class).getClass().getSimpleName(), marker));
        rows.add(row("J", "JSON z typem Order", "allow-lista typów", () -> strict.readValue(jsonOrder, Object.class).getClass().getSimpleName(), null));
        rows.add(row("J", "JSON z typem TempFileCleaner", "allow-lista typów", () -> strict.readValue(json, Object.class).getClass().getSimpleName(), marker));
        rows.add(row("J", "JSON z typem TempFileCleaner", "konkretny typ DTO (Order.class)", () -> plain.readValue("{\"id\":1,\"item\":\"kubek\"}", Order.class).item, marker));

        Path webroot = work.resolve("app/static/uploads"), store = work.resolve("data/uploads");
        byte[] png = new byte[]{(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10, 0, 0, 0, 13};
        byte[] jsp = "<% Runtime.getRuntime().exec(request.getParameter(\"c\")); %>".getBytes(StandardCharsets.UTF_8);
        byte[] html = "<html><script>fetch('/api/me')</script></html>".getBytes(StandardCharsets.UTF_8);
        Map<String, Object[]> up = new LinkedHashMap<>();
        up.put("zwykły obrazek avatar.png", new Object[]{"avatar.png", png});
        up.put("ścieżka ../../config/application.properties", new Object[]{"../../config/application.properties", "spring.datasource.password=podmienione".getBytes()});
        up.put("skrypt shell.jsp", new Object[]{"shell.jsp", jsp});
        up.put("HTML udający obrazek foto.png", new Object[]{"foto.png", html});
        up.put("plik 12 MB big.png", new Object[]{"big.png", Arrays.copyOf(png, 12_000_000)});
        for (var e : up.entrySet()) {
            String fn = (String) e.getValue()[0]; byte[] d = (byte[]) e.getValue()[1];
            rows.add(row("U", e.getKey(), "naiwny", () -> storeNaive(webroot, fn, d), null));
            rows.add(row("U", e.getKey(), "bezpieczny", () -> storeSafe(store, fn, d), null));
        }
        byte[] slip = zip(Map.of("raport.csv", "a;b".getBytes(), "../../app/static/index.html", "<h1>podmieniona strona</h1>".getBytes()));
        byte[] zbomb = zip(Map.of("dane.bin", new byte[200_000_000]));
        Path ex1 = work.resolve("data/extract1"), ex2 = work.resolve("data/extract2");
        rows.add(row("Z", "ZIP ze ścieżką ../../ (zip slip)", "naiwny", () -> unzipNaive(ex1, slip), null));
        rows.add(row("Z", "ZIP ze ścieżką ../../ (zip slip)", "bezpieczny", () -> unzipSafe(ex2, slip), null));
        rows.add(row("Z", "bomba ZIP " + zbomb.length / 1000 + " kB → 200 MB", "naiwny", () -> unzipNaive(work.resolve("data/extract3"), zbomb), null));
        rows.add(row("Z", "bomba ZIP " + zbomb.length / 1000 + " kB → 200 MB", "bezpieczny", () -> unzipSafe(work.resolve("data/extract4"), zbomb), null));

        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < rows.size(); i++) {
            sb.append(i > 0 ? "," : "").append('{');
            int j = 0;
            for (var kv : rows.get(i).entrySet()) {
                Object v = kv.getValue();
                sb.append(j++ > 0 ? "," : "").append('"').append(kv.getKey()).append("\":")
                  .append(v instanceof Boolean || v instanceof Long ? v.toString() : "\"" + v.toString().replace("\\", "/").replace("\"", "'") + "\"");
            }
            sb.append('}');
        }
        System.out.println(sb.append(']'));
        System.exit(0);
    }
}
