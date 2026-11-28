import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

/**
 * Lab 12/03: Java NIO — ByteBuffer, nieblokujący SocketChannel, Selector.
 *   java NioLab.java buffers                — flip/compact i częściowy zapis do wolnego odbiorcy
 *   java NioLab.java nio-server PORT        — serwer echo na jednym Selectorze
 *   java NioLab.java thread-server PORT     — serwer echo wątek-na-połączenie (wątki platformowe)
 *   java NioLab.java client PORT N          — N połączeń NIO, każde wysyła 32 B i czeka na echo
 */
public class NioLab {
    public static void main(String[] a) throws Exception {
        switch (a[0]) {
            case "buffers" -> buffers();
            case "nio-server" -> nioServer(Integer.parseInt(a[1]));
            case "thread-server" -> threadServer(Integer.parseInt(a[1]));
            case "client" -> client(Integer.parseInt(a[1]), Integer.parseInt(a[2]));
        }
    }

    static String st(ByteBuffer b) { return "pos=" + b.position() + " lim=" + b.limit() + " cap=" + b.capacity(); }

    static void buffers() throws Exception {
        List<String> out = new ArrayList<>();
        ByteBuffer b = ByteBuffer.allocate(16);
        out.add("allocate(16): " + st(b));
        b.put("HELLO".getBytes());
        out.add("put(HELLO): " + st(b));
        b.flip();
        out.add("flip(): " + st(b));
        byte[] two = new byte[2]; b.get(two);
        out.add("get(2)=" + new String(two) + ": " + st(b));
        b.compact();
        out.add("compact(): " + st(b) + " (nieodczytane LLO przesunięte na początek)");
        b.put("!".getBytes()).flip();
        byte[] rest = new byte[b.remaining()]; b.get(rest);
        out.add("put(!), flip, get: " + new String(rest));
        ByteBuffer forgot = ByteBuffer.allocate(16); forgot.put("DATA".getBytes());
        out.add("bez flip(): remaining=" + forgot.remaining() + " (zapis do kanału wysłałby 12 bajtów zer zamiast DATA)");
        // częściowy zapis: odbiorca nie czyta, bufory się zapełniają
        try (ServerSocketChannel ss = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0))) {
            SocketChannel c = SocketChannel.open(ss.getLocalAddress());
            SocketChannel peer = ss.accept();                 // nie czytamy z peer
            c.configureBlocking(false);
            ByteBuffer big = ByteBuffer.allocate(8 << 20);
            List<Integer> writes = new ArrayList<>();
            long total = 0;
            for (int i = 0; i < 1000; i++) {
                int n = c.write(big);
                if (writes.size() < 6 || n == 0) writes.add(n);
                total += n;
                if (n == 0) break;
            }
            out.add("nieblokujący write 8 MiB do nieczytającego odbiorcy: kolejne write() = " + writes + ", przyjęto łącznie " + total + " B, remaining=" + big.remaining());
            peer.close(); c.close();
        }
        System.out.println(String.join("\n", out));
    }

    static void nioServer(int port) throws Exception {
        Selector sel = Selector.open();
        ServerSocketChannel ss = ServerSocketChannel.open();
        ss.bind(new InetSocketAddress(port), 4096);
        ss.configureBlocking(false);
        ss.register(sel, SelectionKey.OP_ACCEPT);
        System.out.println("READY");
        while (true) {
            sel.select();
            Iterator<SelectionKey> it = sel.selectedKeys().iterator();
            while (it.hasNext()) {
                SelectionKey k = it.next(); it.remove();
                try {
                    if (k.isAcceptable()) {
                        SocketChannel c;
                        while ((c = ss.accept()) != null) {
                            c.configureBlocking(false);
                            c.register(sel, SelectionKey.OP_READ, ByteBuffer.allocate(256));
                        }
                    } else if (k.isReadable()) {
                        SocketChannel c = (SocketChannel) k.channel();
                        ByteBuffer buf = (ByteBuffer) k.attachment();
                        int n = c.read(buf);
                        if (n < 0) { k.cancel(); c.close(); continue; }
                        buf.flip();
                        c.write(buf);
                        if (buf.hasRemaining()) k.interestOps(SelectionKey.OP_READ | SelectionKey.OP_WRITE);   // reszta przy OP_WRITE
                        buf.compact();
                    } else if (k.isWritable()) {
                        SocketChannel c = (SocketChannel) k.channel();
                        ByteBuffer buf = (ByteBuffer) k.attachment();
                        buf.flip(); c.write(buf); buf.compact();
                        if (buf.position() == 0) k.interestOps(SelectionKey.OP_READ);
                    }
                } catch (IOException e) { k.cancel(); k.channel().close(); }
            }
        }
    }

    static void threadServer(int port) throws Exception {
        ServerSocket ss = new ServerSocket(port, 4096);
        System.out.println("READY");
        while (true) {
            Socket c = ss.accept();
            Thread.ofPlatform().start(() -> {
                try (c) {
                    var in = c.getInputStream(); var out = c.getOutputStream();
                    byte[] b = new byte[256]; int n;
                    while ((n = in.read(b)) > 0) out.write(b, 0, n);
                } catch (IOException e) { }
            });
        }
    }

    static void client(int port, int n) throws Exception {
        long t0 = System.nanoTime();
        Selector sel = Selector.open();
        List<SocketChannel> all = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            SocketChannel c = SocketChannel.open();
            c.connect(new InetSocketAddress("127.0.0.1", port));      // blokujący connect (lokalnie szybki)
            c.configureBlocking(false);
            all.add(c);
        }
        long connected = (System.nanoTime() - t0) / 1_000_000;
        byte[] msg = "0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.US_ASCII);
        long t1 = System.nanoTime();
        for (SocketChannel c : all) { c.write(ByteBuffer.wrap(msg)); c.register(sel, SelectionKey.OP_READ, ByteBuffer.allocate(64)); }
        int done = 0;
        while (done < n) {
            if (sel.select(5000) == 0) break;
            Iterator<SelectionKey> it = sel.selectedKeys().iterator();
            while (it.hasNext()) {
                SelectionKey k = it.next(); it.remove();
                ByteBuffer bb = (ByteBuffer) k.attachment();
                ((SocketChannel) k.channel()).read(bb);
                if (bb.position() >= msg.length) { done++; k.cancel(); }
            }
        }
        long echo = (System.nanoTime() - t1) / 1_000_000;
        System.out.println("connections=" + n + " connect_ms=" + connected + " echoed=" + done + " echo_ms=" + echo);
        System.out.flush();
        Thread.sleep(3000);                       // połączenia otwarte — czas na pomiar serwera
        for (SocketChannel c : all) c.close();
        System.exit(0);
    }
}
