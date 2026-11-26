// Laboratorium lekcji 06/12: SSE i WebSocket za proxy z limitem bezczynności (jak proxy_read_timeout
// w Nginx, przeskalowany z 60 s do 600 ms). Surowy serwer HTTP/WebSocket na loopbacku, klienci z JDK.
// Uruchom (JDK 21+): java scripts/content-migration/netsec/lessons/ns06_12_realtime_lab.java
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.WebSocket;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionStage;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

public class RealtimeLab {

    static final int PROXY_IDLE_MS = 600;   // odpowiednik proxy_read_timeout 60s
    static final int SILENCE_MS = 1500;     // serwer milczy dłużej niż limit proxy
    static final String GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
    static final AtomicInteger pongs = new AtomicInteger();

    static String accept(String key) throws Exception {
        byte[] sha = MessageDigest.getInstance("SHA-1").digest((key + GUID).getBytes(StandardCharsets.US_ASCII));
        return Base64.getEncoder().encodeToString(sha);
    }

    // ---------- Proxy: przekazuje bajty, zamyka połączenie po PROXY_IDLE_MS bez danych od upstreamu ----------
    static int startProxy(int backendPort) throws IOException {
        ServerSocket ss = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
        Thread.ofVirtual().start(() -> {
            while (true) {
                try {
                    Socket client = ss.accept();
                    Socket upstream = new Socket(InetAddress.getLoopbackAddress(), backendPort);
                    upstream.setSoTimeout(PROXY_IDLE_MS);
                    Thread.ofVirtual().start(() -> pump(client, upstream, false));
                    Thread.ofVirtual().start(() -> pump(upstream, client, true));
                } catch (IOException e) {
                    return;
                }
            }
        });
        return ss.getLocalPort();
    }

    static void pump(Socket from, Socket to, boolean fromUpstream) {
        byte[] buf = new byte[8192];
        try (from; to) {
            InputStream in = from.getInputStream();
            OutputStream out = to.getOutputStream();
            int n;
            while ((n = in.read(buf)) >= 0) {
                out.write(buf, 0, n);
                out.flush();
            }
        } catch (SocketTimeoutException e) {
            if (fromUpstream) System.out.println("  [proxy] upstream milczy " + PROXY_IDLE_MS + " ms -> zamykam połączenie (jak po proxy_read_timeout)");
        } catch (IOException ignored) {
        }
    }

    // ---------- Backend: SSE i WebSocket na surowym gnieździe ----------
    static int startBackend() throws IOException {
        ServerSocket ss = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
        Thread.ofVirtual().start(() -> {
            while (true) {
                try {
                    Socket s = ss.accept();
                    Thread.ofVirtual().start(() -> serve(s));
                } catch (IOException e) {
                    return;
                }
            }
        });
        return ss.getLocalPort();
    }

    static String readHead(InputStream in) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        int c, state = 0;
        while ((c = in.read()) >= 0) {
            b.write(c);
            state = (c == '\r' || c == '\n') ? state + 1 : 0;
            if (state == 4) break;
        }
        return b.toString(StandardCharsets.ISO_8859_1);
    }

    static String header(String head, String name) {
        for (String line : head.split("\r\n"))
            if (line.toLowerCase().startsWith(name.toLowerCase() + ":")) return line.substring(name.length() + 1).trim();
        return null;
    }

    static void serve(Socket s) {
        try (s) {
            InputStream in = s.getInputStream();
            OutputStream out = s.getOutputStream();
            String head = readHead(in);
            String path = head.split(" ")[1];
            if ("websocket".equalsIgnoreCase(header(head, "Upgrade"))) {
                websocket(in, out, head, path);
            } else {
                sse(out, head, path);
            }
        } catch (Exception ignored) {
        }
    }

    static void sse(OutputStream out, String head, String path) throws Exception {
        boolean heartbeat = path.contains("heartbeat=1");
        String last = header(head, "Last-Event-ID");
        int next = last == null ? 1 : Integer.parseInt(last) + 1;
        out.write(("HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-cache\r\n"
            + "X-Accel-Buffering: no\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write("retry: 100\n\n".getBytes(StandardCharsets.UTF_8));
        for (int id = next; id <= 3; id++) {
            out.write(("id: " + id + "\nevent: progress\ndata: {\"lesson\":" + id + "}\n\n").getBytes(StandardCharsets.UTF_8));
            out.flush();
            if (id == 3) break;
            long until = System.currentTimeMillis() + SILENCE_MS;
            while (System.currentTimeMillis() < until) {
                Thread.sleep(200);
                if (heartbeat) {
                    out.write(": keepalive\n\n".getBytes(StandardCharsets.UTF_8));
                    out.flush();
                }
            }
        }
    }

    static void sendFrame(OutputStream out, int opcode, byte[] payload) throws IOException {
        out.write(0x80 | opcode);
        if (payload.length < 126) out.write(payload.length);
        else { out.write(126); out.write(payload.length >> 8); out.write(payload.length & 0xff); }
        out.write(payload);
        out.flush();
    }

    static void websocket(InputStream in, OutputStream out, String head, String path) throws Exception {
        String key = header(head, "Sec-WebSocket-Key");
        out.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
            + "Sec-WebSocket-Accept: " + accept(key) + "\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
        out.flush();
        Thread.ofVirtual().start(() -> {
            try {
                Thread.sleep(SILENCE_MS);
                sendFrame(out, 0x1, "{\"notification\":\"quiz-graded\"}".getBytes(StandardCharsets.UTF_8));
            } catch (Exception ignored) {
            }
        });
        while (true) { // ramki klienta: zawsze maskowane (RFC 6455)
            int b0 = in.read();
            if (b0 < 0) return;
            int b1 = in.read();
            int opcode = b0 & 0x0f;
            long len = b1 & 0x7f;
            if (len == 126) len = (in.read() << 8) | in.read();
            if ((b1 & 0x80) == 0) throw new IOException("ramka klienta bez maski");
            byte[] mask = in.readNBytes(4);
            byte[] data = in.readNBytes((int) len);
            for (int i = 0; i < data.length; i++) data[i] ^= mask[i % 4];
            if (opcode == 0x9) { pongs.incrementAndGet(); sendFrame(out, 0xA, data); }
            if (opcode == 0x8) { sendFrame(out, 0x8, data); return; }
        }
    }

    // ---------- Klienci ----------
    static List<String> sseClient(HttpClient http, String url, String lastId) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(url)).header("Accept", "text/event-stream");
        if (lastId != null) b.header("Last-Event-ID", lastId);
        List<String> ids = new ArrayList<>();
        try {
            http.send(b.build(), HttpResponse.BodyHandlers.ofLines()).body()
                .filter(l -> l.startsWith("id: ")).forEach(l -> ids.add(l.substring(4)));
        } catch (Exception e) {
            // zerwany strumień: zostaje to, co dotarło
        }
        return ids;
    }

    static String wsClient(HttpClient http, String url, boolean ping) throws Exception {
        List<String> got = new CopyOnWriteArrayList<>();
        CompletableFuture<String> done = new CompletableFuture<>();
        WebSocket ws = http.newWebSocketBuilder().buildAsync(URI.create(url), new WebSocket.Listener() {
            public CompletionStage<?> onText(WebSocket w, CharSequence data, boolean last) {
                got.add(data.toString());
                done.complete("wiadomość: " + data);
                w.request(1);
                return null;
            }
            public CompletionStage<?> onClose(WebSocket w, int code, String reason) {
                done.complete("zamknięte (" + code + ")");
                return null;
            }
            public void onError(WebSocket w, Throwable error) {
                done.complete("zerwane: " + error.getClass().getSimpleName());
            }
        }).get(5, TimeUnit.SECONDS);
        Thread pinger = null;
        if (ping) {
            pinger = Thread.ofVirtual().start(() -> {
                try {
                    while (!done.isDone()) {
                        ws.sendPing(ByteBuffer.wrap("hb".getBytes())).get();
                        Thread.sleep(200);
                    }
                } catch (Exception ignored) {
                }
            });
        }
        String result = done.get(5, TimeUnit.SECONDS);
        if (pinger != null) pinger.interrupt();
        ws.abort();
        return result;
    }

    static int checks = 0;

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
        checks++;
    }

    public static void main(String[] args) throws Exception {
        String rfc = accept("dGhlIHNhbXBsZSBub25jZQ==");
        System.out.println("Sec-WebSocket-Accept dla przykładu z RFC 6455: " + rfc);
        check(rfc.equals("s3pPLMBiTxaQ9kYGzzhZRbK+xOo="), "RFC 6455 accept");

        int backend = startBackend();
        int proxy = startProxy(backend);
        HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(2)).build();
        String viaProxy = "http://127.0.0.1:" + proxy;

        System.out.println("\n== SSE przez proxy (limit " + PROXY_IDLE_MS + " ms, przerwy " + SILENCE_MS + " ms) ==");
        List<String> plain = sseClient(http, viaProxy + "/events", null);
        System.out.println("Bez heartbeat: odebrane id = " + plain);
        check(plain.equals(List.of("1")), "SSE zerwane po pierwszym zdarzeniu");
        List<String> resumed = sseClient(http, "http://127.0.0.1:" + backend + "/events", plain.get(plain.size() - 1));
        System.out.println("Wznowienie z Last-Event-ID: " + plain.get(plain.size() - 1) + " (bez proxy) -> " + resumed);
        check(resumed.equals(List.of("2", "3")), "Last-Event-ID");
        List<String> hb = sseClient(http, viaProxy + "/events?heartbeat=1", null);
        System.out.println("Z komentarzem ': keepalive' co 200 ms: odebrane id = " + hb);
        check(hb.equals(List.of("1", "2", "3")), "SSE z heartbeat");

        System.out.println("\n== WebSocket przez proxy ==");
        String wsPlain = wsClient(http, "ws://127.0.0.1:" + proxy + "/ws", false);
        System.out.println("Bez ping: " + wsPlain);
        check(!wsPlain.startsWith("wiadomość"), "WebSocket zerwany bez ping");
        String wsPing = wsClient(http, "ws://127.0.0.1:" + proxy + "/ws", true);
        System.out.println("Z ping co 200 ms: " + wsPing + ", pong od serwera: " + pongs.get());
        check(wsPing.startsWith("wiadomość") && pongs.get() >= 3, "WebSocket z ping/pong");

        System.out.println("\nchecks=" + checks + "\nRESULT: OK");
        System.exit(0);
    }
}
