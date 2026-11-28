import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

/**
 * Lab 12/01: Socket i ServerSocket na prawdziwym stosie TCP Linuksa (kontener eclipse-temurin:25).
 * Każdy eksperyment wypisuje jedną linię „klucz=wartość” (wartość w JSON-ie budowanym ręcznie).
 */
public class SocketLab {
    static final Map<String, Object> OUT = new LinkedHashMap<>();

    public static void main(String[] a) throws Exception {
        System.err.println("STAGE connectErrors();");
        connectErrors();
        System.err.println("STAGE backlog();");
        backlog();
        System.err.println("STAGE soTimeout();");
        soTimeout();
        System.err.println("STAGE framing();");
        framing();
        System.err.println("STAGE nagle();");
        nagle();
        System.err.println("STAGE threadPerConnection();");
        threadPerConnection();
        StringBuilder sb = new StringBuilder("{");
        OUT.forEach((k, v) -> sb.append(sb.length() > 1 ? "," : "").append('"').append(k).append("\":").append(json(v)));
        System.out.println(sb.append('}'));
        System.exit(0);
    }

    static String json(Object v) {
        if (v instanceof Number || v instanceof Boolean) return v.toString();
        if (v instanceof List<?> l) { StringJoiner j = new StringJoiner(",", "[", "]"); l.forEach(x -> j.add(json(x))); return j.toString(); }
        return '"' + String.valueOf(v).replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + '"';
    }

    static long ms(long t0) { return (System.nanoTime() - t0) / 1_000_000; }

    /** connect: zamknięty port (RST) vs adres, który nie odpowiada (brak SYN-ACK) z connect timeout. */
    static void connectErrors() {
        for (var c : List.of(new Object[]{"closed", "127.0.0.1", 9}, new Object[]{"blackhole", "10.255.255.1", 80})) {
            long t0 = System.nanoTime();
            try (Socket s = new Socket()) {
                s.connect(new InetSocketAddress((String) c[1], (Integer) c[2]), 1500);
                OUT.put("connect_" + c[0], "OK");
            } catch (IOException e) {
                OUT.put("connect_" + c[0], e.getClass().getSimpleName() + ": " + e.getMessage());
            }
            OUT.put("connect_" + c[0] + "_ms", ms(t0));
        }
    }

    /** ServerSocket z backlogiem 2, który nie woła accept(): ile połączeń zakończy handshake. */
    static void backlog() throws Exception {
        try (ServerSocket ss = new ServerSocket(7001, 2, InetAddress.getLoopbackAddress())) {
            List<Socket> open = new ArrayList<>();
            List<String> res = new ArrayList<>();
            for (int i = 0; i < 6; i++) {
                Socket s = new Socket();
                long t0 = System.nanoTime();
                try {
                    s.connect(new InetSocketAddress("127.0.0.1", 7001), 1000);
                    res.add("ok " + ms(t0) + "ms");
                    open.add(s);
                } catch (IOException e) {
                    res.add(e.getClass().getSimpleName() + " " + ms(t0) + "ms");
                }
            }
            OUT.put("backlog_results", res);
            OUT.put("backlog_ss", sh("ss -tln 'sport = :7001' | tail -n 1"));
            // teraz accept() zabiera połączenia z kolejki
            ss.setSoTimeout(300);
            int accepted = 0;
            try { while (true) { ss.accept().close(); accepted++; } } catch (SocketTimeoutException e) { /* koniec kolejki */ }
            OUT.put("backlog_accepted_later", accepted);
            for (Socket s : open) s.close();
        }
    }

    /** setSoTimeout: read() bez danych rzuca SocketTimeoutException, połączenie nadal działa. */
    static void soTimeout() throws Exception {
        try (ServerSocket ss = new ServerSocket(7002, 50, InetAddress.getLoopbackAddress())) {
            var srv = Executors.newSingleThreadExecutor();
            srv.submit(() -> {
                try (Socket c = ss.accept()) {
                    Thread.sleep(1200);
                    c.getOutputStream().write("late\n".getBytes());
                    Thread.sleep(300);
                } catch (Exception e) { }
                return null;
            });
            try (Socket s = new Socket("127.0.0.1", 7002)) {
                s.setSoTimeout(500);
                var in = new BufferedReader(new InputStreamReader(s.getInputStream()));
                long t0 = System.nanoTime();
                try { in.readLine(); OUT.put("sotimeout_first", "data"); }
                catch (SocketTimeoutException e) { OUT.put("sotimeout_first", "SocketTimeoutException: " + e.getMessage() + " po " + ms(t0) + " ms"); }
                s.setSoTimeout(2000);
                OUT.put("sotimeout_retry", "odczyt po ponowieniu: " + in.readLine() + ", isConnected=" + s.isConnected() + ", isClosed=" + s.isClosed());
            }
            srv.shutdownNow();
        }
    }

    /** Ramkowanie: TCP to strumień. Trzy wiadomości wysłane osobno, odczyt „jak wiadomość” vs ramki długość+payload. */
    static void framing() throws Exception {
        try (ServerSocket ss = new ServerSocket(7003, 50, InetAddress.getLoopbackAddress())) {
            var srv = Executors.newSingleThreadExecutor();
            Future<List<String>> naive = srv.submit(() -> {
                try (Socket c = ss.accept()) {
                    Thread.sleep(300);                        // dane zdążą się zebrać w buforze odbiorczym
                    byte[] buf = new byte[4096];
                    List<String> got = new ArrayList<>();
                    int n = c.getInputStream().read(buf);
                    got.add(new String(buf, 0, n, StandardCharsets.UTF_8));
                    return got;
                }
            });
            try (Socket s = new Socket("127.0.0.1", 7003)) {
                s.setTcpNoDelay(true);
                for (String m : List.of("{\"id\":1}", "{\"id\":2}", "{\"id\":3}")) s.getOutputStream().write(m.getBytes());
                OUT.put("framing_naive_reads", naive.get());
            }
            // ramki: 4 bajty długości + JSON; nadawca wysyła ramkę w kawałkach z przerwami
            Future<List<String>> framed = srv.submit(() -> {
                try (Socket c = ss.accept()) {
                    var in = new DataInputStream(new BufferedInputStream(c.getInputStream()));
                    List<String> got = new ArrayList<>();
                    for (int i = 0; i < 2; i++) {
                        int len = in.readInt();
                        if (len < 0 || len > 1_000_000) throw new IOException("ramka za duża: " + len);
                        byte[] b = new byte[len];
                        in.readFully(b);
                        got.add(new String(b, StandardCharsets.UTF_8));
                    }
                    return got;
                }
            });
            try (Socket s = new Socket("127.0.0.1", 7003)) {
                s.setTcpNoDelay(true);
                var out = s.getOutputStream();
                for (String m : List.of("{\"order\":17,\"items\":[\"kawa\",\"herbata\"]}", "{\"order\":18}")) {
                    byte[] p = m.getBytes(StandardCharsets.UTF_8);
                    byte[] frame = new byte[4 + p.length];
                    frame[0] = (byte) (p.length >>> 24); frame[1] = (byte) (p.length >>> 16); frame[2] = (byte) (p.length >>> 8); frame[3] = (byte) p.length;
                    System.arraycopy(p, 0, frame, 4, p.length);
                    for (int off = 0; off < frame.length; off += 7) {      // wysyłka po 7 bajtów — nagłówek długości też pocięty
                        out.write(frame, off, Math.min(7, frame.length - off));
                        out.flush();
                        Thread.sleep(20);
                    }
                }
                OUT.put("framing_framed", framed.get());
            }
            // naiwny odczyt częściowej ramki: pojedynczy read() zwraca tylko część
            Future<Integer> partial = srv.submit(() -> {
                try (Socket c = ss.accept()) {
                    byte[] buf = new byte[4096];
                    return c.getInputStream().read(buf);
                }
            });
            try (Socket s = new Socket("127.0.0.1", 7003)) {
                s.setTcpNoDelay(true);
                s.getOutputStream().write("{\"order\":".getBytes());
                Thread.sleep(200);
                s.getOutputStream().write("19}".getBytes());
                OUT.put("framing_partial_first_read_bytes", partial.get());
            }
            srv.shutdownNow();
        }
    }

    /** Nagle + opóźniony ACK: żądanie wysyłane dwoma write() (nagłówek, treść), odpowiedź po komplecie. */
    static void nagle() throws Exception {
        for (boolean nodelay : new boolean[]{false, true}) {
            try (ServerSocket ss = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
                var srv = Executors.newSingleThreadExecutor();
                srv.submit(() -> {
                    try (Socket c = ss.accept()) {
                        c.setTcpNoDelay(true);
                        var in = new DataInputStream(c.getInputStream());
                        var out = c.getOutputStream();
                        byte[] b = new byte[100];
                        while (true) { in.readFully(b, 0, 10); in.readFully(b, 0, 90); out.write(1); }
                    } catch (IOException e) { }
                    return null;
                });
                try (Socket s = new Socket("127.0.0.1", ss.getLocalPort())) {
                    s.setTcpNoDelay(nodelay);
                    var out = s.getOutputStream();
                    var in = s.getInputStream();
                    byte[] head = new byte[10], body = new byte[90];
                    for (int i = 0; i < 5; i++) { out.write(head); out.write(body); in.read(); }   // rozgrzewka
                    long t0 = System.nanoTime();
                    int n = 50;
                    for (int i = 0; i < n; i++) { out.write(head); out.write(body); in.read(); }
                    OUT.put("nagle_nodelay_" + nodelay + "_avg_ms", Math.round((System.nanoTime() - t0) / 1e4 / n) / 100.0);
                }
                srv.shutdownNow();
            }
        }
    }

    /** Serwer wątek-na-połączenie z pulą 2: czwarty klient czeka na wolny wątek, choć połączenie jest już nawiązane. */
    static void threadPerConnection() throws Exception {
        try (ServerSocket ss = new ServerSocket(7004, 50, InetAddress.getLoopbackAddress())) {
            ExecutorService pool = Executors.newFixedThreadPool(2);
            Thread acceptor = Thread.ofPlatform().start(() -> {
                try {
                    while (true) {
                        Socket c = ss.accept();
                        pool.submit(() -> {
                            try (c) {
                                new BufferedReader(new InputStreamReader(c.getInputStream())).readLine();
                                Thread.sleep(500);
                                c.getOutputStream().write("ok\n".getBytes());
                            } catch (Exception e) { }
                            return null;
                        });
                    }
                } catch (IOException e) { }
            });
            ExecutorService clients = Executors.newFixedThreadPool(4);
            List<Future<String>> fs = new ArrayList<>();
            long t0 = System.nanoTime();
            for (int i = 0; i < 4; i++) {
                fs.add(clients.submit(() -> {
                    long c0 = System.nanoTime();
                    try (Socket s = new Socket("127.0.0.1", 7004)) {
                        long conn = ms(c0);
                        s.getOutputStream().write("hi\n".getBytes());
                        new BufferedReader(new InputStreamReader(s.getInputStream())).readLine();
                        return "connect " + conn + " ms, odpowiedź po " + ms(c0) + " ms";
                    }
                }));
            }
            List<String> r = new ArrayList<>();
            for (var f : fs) r.add(f.get());
            Collections.sort(r, Comparator.comparingLong(x -> Long.parseLong(x.replaceAll(".*po (\\d+) ms", "$1"))));
            OUT.put("pool2_clients", r);
            OUT.put("pool2_total_ms", ms(t0));
            clients.shutdownNow(); pool.shutdownNow(); ss.close();
        }
    }

    static String sh(String cmd) {
        try {
            Process p = new ProcessBuilder("sh", "-c", cmd).redirectErrorStream(true).start();
            return new String(p.getInputStream().readAllBytes()).trim().replaceAll("\\s+", " ");
        } catch (IOException e) { return e.toString(); }
    }
}
