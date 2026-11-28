import java.util.*;
import java.util.concurrent.*;

/** 100 wątków wirtualnych, każdy śpi 100 ms wewnątrz synchronized (osobne monitory), scheduler z 4 nośnikami. JDK 21: pinning; JDK 24+: JEP 491. */
public class Pinning {
    public static void main(String[] a) throws Exception {
        Object[] locks = new Object[100];
        for (int i = 0; i < locks.length; i++) locks[i] = new Object();
        for (String mode : List.of("synchronized", "reentrantlock")) {
            long t0 = System.nanoTime();
            try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
                for (int i = 0; i < 100; i++) {
                    final int k = i;
                    if (mode.equals("synchronized")) ex.submit(() -> { synchronized (locks[k]) { sleep(); } });
                    else { var l = new java.util.concurrent.locks.ReentrantLock(); ex.submit(() -> { l.lock(); try { sleep(); } finally { l.unlock(); } }); }
                }
            }
            System.out.println("RESULT " + mode + " " + (System.nanoTime() - t0) / 1_000_000);
        }
        // CPU: 8 zadań o stałej ilości obliczeń na wątkach wirtualnych i platformowych
        for (String kind : List.of("virtual", "platform")) {
            long t0 = System.nanoTime();
            try (var ex = kind.equals("virtual") ? Executors.newVirtualThreadPerTaskExecutor() : Executors.newFixedThreadPool(8)) {
                for (int i = 0; i < 8; i++) ex.submit(() -> { long x = 0; for (int j = 0; j < 300_000_000; j++) x = x * 31 + (j ^ (x >>> 7)); return x; });
            }
            System.out.println("RESULT cpu_" + kind + " " + (System.nanoTime() - t0) / 1_000_000);
        }
        System.out.println("VERSION " + Runtime.version());
    }
    static void sleep() { try { Thread.sleep(100); } catch (InterruptedException e) { } }
}
