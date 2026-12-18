import java.nio.charset.StandardCharsets;
import java.util.Arrays;

/** Trzy sposoby przechowywania fikcyjnego sekretu. Program czeka, aż lab zrobi zrzut sterty. */
public class Sekrety {
    static String wPolu;
    static char[] wyczyszczone;
    static Object pamiec;

    static String zloz(String a, int n) {                 // składane w czasie działania, nie w puli stałych
        return new StringBuilder(a).append('-').append(n * 7).append("-LAB").toString();
    }

    public static void main(String[] x) throws Exception {
        wPolu = zloz("POLE", 1111);
        String odrzucony = zloz("ODRZUCONY", 2222);
        wyczyszczone = zloz("WYZEROWANY", 3333).toCharArray();
        pamiec = zloz("BAJTY", 4444).getBytes(StandardCharsets.UTF_8);
        int suma = odrzucony.length() + wyczyszczone.length;
        Arrays.fill(wyczyszczone, '\0');
        odrzucony = null;
        System.out.println("GOTOWE " + ProcessHandle.current().pid() + " " + suma);
        System.in.read();
    }
}
