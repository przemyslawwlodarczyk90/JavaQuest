package lab;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Lab 24/10: mała biblioteka, której artefakt (JAR) jest podpisywany i opisywany proweniencją SLSA. */
public final class Rozliczenia {
    private Rozliczenia() {}

    /** Kwota brutto z netto i stawki VAT w procentach, zaokrąglona do grosza. */
    public static BigDecimal brutto(BigDecimal netto, int stawkaProcent) {
        return netto.multiply(BigDecimal.valueOf(100 + stawkaProcent)).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

    public static void main(String[] args) {
        System.out.println(brutto(new BigDecimal(args.length > 0 ? args[0] : "100.00"), 23));
    }
}
