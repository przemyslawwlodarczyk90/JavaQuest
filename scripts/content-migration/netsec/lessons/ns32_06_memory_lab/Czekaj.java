public class Czekaj {
    public static void main(String[] a) throws Exception {
        long s = 0;
        for (int i = 0; i < 30_000_000; i++) s += Integer.bitCount(i);   // żeby zadziałał JIT
        System.out.println("GOTOWE " + s);
        Thread.sleep(60_000);
    }
}
