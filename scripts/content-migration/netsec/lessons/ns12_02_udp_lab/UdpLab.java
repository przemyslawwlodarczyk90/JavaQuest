import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.DatagramChannel;
import java.util.*;
import java.util.concurrent.*;

/**
 * Lab 12/02: UDP w Javie na stosie Linuksa (kontener eclipse-temurin:25 z NET_ADMIN, tc netem na lo).
 * Wypisuje jeden obiekt JSON z wynikami.
 */
public class UdpLab {
    static final Map<String, Object> OUT = new LinkedHashMap<>();

    public static void main(String[] a) throws Exception {
        sizes();
        multicast();
        channel();
        sh("tc qdisc add dev lo root netem loss 10% delay 2ms");
        OUT.put("netem", sh("tc qdisc show dev lo"));
        sequenced();
        stopAndWait();
        sh("tc qdisc del dev lo root");
        StringBuilder sb = new StringBuilder("{");
        OUT.forEach((k, v) -> sb.append(sb.length() > 1 ? "," : "").append('"').append(k).append("\":").append(json(v)));
        System.out.println(sb.append('}'));
        System.exit(0);
    }

    static String json(Object v) {
        if (v instanceof Number || v instanceof Boolean) return v.toString();
        if (v instanceof List<?> l) { StringJoiner j = new StringJoiner(",", "[", "]"); l.forEach(x -> j.add(json(x))); return j.toString(); }
        return '"' + String.valueOf(v).replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", " ") + '"';
    }

    /** Granice rozmiaru: 65507 B ok, 65508 B za duży; za mały bufor odbiorczy obcina datagram bez ostrzeżenia. */
    static void sizes() throws Exception {
        try (DatagramSocket rx = new DatagramSocket(0, InetAddress.getLoopbackAddress()); DatagramSocket tx = new DatagramSocket()) {
            rx.setSoTimeout(1000);
            var to = new InetSocketAddress(InetAddress.getLoopbackAddress(), rx.getLocalPort());
            for (int n : new int[]{65507, 65508}) {
                try { tx.send(new DatagramPacket(new byte[n], n, to)); OUT.put("send_" + n, "ok"); }
                catch (IOException e) { OUT.put("send_" + n, e.getClass().getSimpleName() + ": " + e.getMessage()); }
            }
            byte[] big = new byte[65536];
            DatagramPacket p = new DatagramPacket(big, big.length);
            rx.receive(p);
            OUT.put("recv_65507_len", p.getLength());
            byte[] msg = new byte[1200];
            Arrays.fill(msg, (byte) 'x');
            tx.send(new DatagramPacket(msg, msg.length, to));
            DatagramPacket small = new DatagramPacket(new byte[100], 100);
            rx.receive(small);
            OUT.put("truncated_len", small.getLength());
            // kolejny receive nie zwraca reszty — reszta przepadła
            try { rx.setSoTimeout(300); rx.receive(new DatagramPacket(new byte[2000], 2000)); OUT.put("truncated_rest", "dostarczona"); }
            catch (SocketTimeoutException e) { OUT.put("truncated_rest", "brak (SocketTimeoutException)"); }
            // send do portu, na którym nikt nie słucha: ICMP port unreachable → wyjątek tylko przy connect()
            try (DatagramSocket c = new DatagramSocket()) {
                c.connect(new InetSocketAddress("127.0.0.1", 9));
                c.setSoTimeout(500);
                c.send(new DatagramPacket(new byte[10], 10));
                try { c.receive(new DatagramPacket(new byte[10], 10)); OUT.put("closed_port", "odpowiedź?"); }
                catch (IOException e) { OUT.put("closed_port", e.getClass().getSimpleName() + ": " + e.getMessage()); }
            }
            try (DatagramSocket c = new DatagramSocket()) {
                c.setSoTimeout(500);
                c.send(new DatagramPacket(new byte[10], 10, new InetSocketAddress("127.0.0.1", 9)));
                try { c.receive(new DatagramPacket(new byte[10], 10)); OUT.put("closed_port_unconnected", "odpowiedź?"); }
                catch (IOException e) { OUT.put("closed_port_unconnected", e.getClass().getSimpleName() + ": " + e.getMessage()); }
            }
        }
    }

    /** Multicast: dwa gniazda w grupie 239.1.2.3 dostają wiadomość, trzecie (bez joinGroup) nie. */
    static void multicast() throws Exception {
        NetworkInterface nif = NetworkInterface.getByName("eth0");
        InetSocketAddress group = new InetSocketAddress(InetAddress.getByName("239.1.2.3"), 5000);
        List<MulticastSocket> rx = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            MulticastSocket m = new MulticastSocket(5000);
            m.setSoTimeout(800);
            if (i < 2) m.joinGroup(group, nif);
            rx.add(m);
        }
        try (MulticastSocket tx = new MulticastSocket()) {
            tx.setNetworkInterface(nif);
            tx.setTimeToLive(1);
            tx.setOption(StandardSocketOptions.IP_MULTICAST_LOOP, true);   // dostarcz także do gniazd na tym hoście
            byte[] m = "cena:BTC=101000".getBytes();
            tx.send(new DatagramPacket(m, m.length, group));
        }
        List<String> got = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            try { DatagramPacket p = new DatagramPacket(new byte[100], 100); rx.get(i).receive(p); got.add("gniazdo" + i + ": " + new String(p.getData(), 0, p.getLength())); }
            catch (SocketTimeoutException e) { got.add("gniazdo" + i + ": brak (" + (i < 2 ? "w grupie" : "bez joinGroup") + ")"); }
        }
        OUT.put("multicast", got);
        OUT.put("igmp", sh("ip maddr show dev eth0 | grep 239.1.2.3"));
        for (MulticastSocket m : rx) m.close();
    }

    /** DatagramChannel nieblokujący: receive zwraca null zamiast blokować. */
    static void channel() throws Exception {
        try (DatagramChannel ch = DatagramChannel.open()) {
            ch.bind(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0));
            ch.configureBlocking(false);
            OUT.put("channel_empty_receive", String.valueOf(ch.receive(ByteBuffer.allocate(100))));
            try (DatagramChannel tx = DatagramChannel.open()) {
                tx.send(ByteBuffer.wrap("ping".getBytes()), ch.getLocalAddress());
            }
            Thread.sleep(50);
            ByteBuffer bb = ByteBuffer.allocate(100);
            SocketAddress from = ch.receive(bb);
            OUT.put("channel_receive", "od " + (from != null ? "127.0.0.1" : "null") + ", " + bb.flip().remaining() + " B");
        }
    }

    /** 1000 datagramów z numerem sekwencyjnym przy netem loss 10%: odbiorca wykrywa luki. */
    static void sequenced() throws Exception {
        try (DatagramSocket rx = new DatagramSocket(0, InetAddress.getLoopbackAddress()); DatagramSocket tx = new DatagramSocket()) {
            rx.setSoTimeout(500);
            rx.setReceiveBufferSize(1 << 20);
            var to = new InetSocketAddress(InetAddress.getLoopbackAddress(), rx.getLocalPort());
            int n = 1000;
            Thread sender = Thread.ofPlatform().start(() -> {
                try {
                    for (int i = 0; i < n; i++) {
                        byte[] b = ByteBuffer.allocate(8).putInt(i).putInt(0xCAFE).array();
                        tx.send(new DatagramPacket(b, b.length, to));
                        if (i % 50 == 0) Thread.sleep(1);
                    }
                } catch (Exception e) { }
            });
            BitSet seen = new BitSet(n);
            int received = 0, outOfOrder = 0, last = -1;
            try {
                while (true) {
                    DatagramPacket p = new DatagramPacket(new byte[8], 8);
                    rx.receive(p);
                    int seq = ByteBuffer.wrap(p.getData()).getInt();
                    if (seq < last) outOfOrder++;
                    last = Math.max(last, seq);
                    seen.set(seq); received++;
                }
            } catch (SocketTimeoutException e) { }
            sender.join();
            List<Integer> gaps = new ArrayList<>();
            for (int i = seen.nextClearBit(0); i < n && gaps.size() < 8; i = seen.nextClearBit(i + 1)) gaps.add(i);
            OUT.put("seq_sent", n);
            OUT.put("seq_received", received);
            OUT.put("seq_lost", n - seen.cardinality());
            OUT.put("seq_out_of_order", outOfOrder);
            OUT.put("seq_first_gaps", gaps);
        }
    }

    /** Własne potwierdzenia: stop-and-wait z retransmisją po 50 ms — 200 wiadomości dostarczonych mimo strat. */
    static void stopAndWait() throws Exception {
        try (DatagramSocket srv = new DatagramSocket(0, InetAddress.getLoopbackAddress()); DatagramSocket cli = new DatagramSocket()) {
            Set<Integer> delivered = ConcurrentHashMap.newKeySet();
            int[] dup = {0};
            Thread s = Thread.ofPlatform().daemon().start(() -> {
                try {
                    while (true) {
                        DatagramPacket p = new DatagramPacket(new byte[8], 8);
                        srv.receive(p);
                        int seq = ByteBuffer.wrap(p.getData()).getInt();
                        if (!delivered.add(seq)) dup[0]++;            // duplikat: ACK zginął, nadawca ponowił
                        byte[] ack = ByteBuffer.allocate(4).putInt(seq).array();
                        srv.send(new DatagramPacket(ack, 4, p.getSocketAddress()));
                    }
                } catch (IOException e) { }
            });
            cli.setSoTimeout(50);
            var to = new InetSocketAddress(InetAddress.getLoopbackAddress(), srv.getLocalPort());
            int n = 200, retrans = 0;
            long t0 = System.nanoTime();
            for (int i = 0; i < n; i++) {
                byte[] b = ByteBuffer.allocate(8).putInt(i).putInt(0).array();
                while (true) {
                    cli.send(new DatagramPacket(b, b.length, to));
                    try {
                        DatagramPacket ack = new DatagramPacket(new byte[4], 4);
                        cli.receive(ack);
                        if (ByteBuffer.wrap(ack.getData()).getInt() == i) break;
                    } catch (SocketTimeoutException e) { retrans++; }
                }
            }
            OUT.put("saw_messages", n);
            OUT.put("saw_delivered", delivered.size());
            OUT.put("saw_retransmissions", retrans);
            OUT.put("saw_duplicates_at_server", dup[0]);
            OUT.put("saw_ms", (System.nanoTime() - t0) / 1_000_000);
        }
    }

    static String sh(String cmd) {
        try {
            Process p = new ProcessBuilder("sh", "-c", cmd).redirectErrorStream(true).start();
            return new String(p.getInputStream().readAllBytes()).trim().replaceAll("\\s+", " ");
        } catch (IOException e) { return e.toString(); }
    }
}
