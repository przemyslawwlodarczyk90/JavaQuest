package lab;

/** Walidacja PESEL (suma kontrolna wag 1-3-7-9). */
final class Pesel {
    private Pesel() {}

    static boolean poprawny(String p) {
        if (p == null || !p.matches("\\d{11}")) return false;
        int[] w = {1, 3, 7, 9, 1, 3, 7, 9, 1, 3};
        int s = 0;
        for (int i = 0; i < 10; i++) s += (p.charAt(i) - '0') * w[i];
        return (10 - s % 10) % 10 == p.charAt(10) - '0';
    }
}
