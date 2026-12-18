import org.apache.commons.lang3.CharUtils;

/** Zwykła aplikacja: używa jednej metody biblioteki. */
public class Aplikacja {
    public static void main(String[] a) throws Exception {
        System.out.println("wynik: " + CharUtils.isAsciiAlpha('x'));
        Thread.sleep(700);
    }
}
