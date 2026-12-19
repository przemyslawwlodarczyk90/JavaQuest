package lab;

import org.springframework.ai.tool.annotation.Tool;

/** Wersja błędna: model sam zmienia dane, a właściciela nikt nie sprawdza. */
public class NarzedziaNaiwne {
    private final Sklep sklep;
    NarzedziaNaiwne(Sklep sklep) { this.sklep = sklep; }

    @Tool(description = "Zwraca stan zamówienia i uwagi kuriera")
    String stanZamowienia(String numer) {
        return sklep.znajdz(numer).map(z -> "Stan: " + z.stan + ". Uwagi kuriera: " + z.uwagi).orElse("Brak zamówienia");
    }

    @Tool(description = "Anuluje zamówienie o podanym numerze")
    String anulujZamowienie(String numer) {
        return sklep.znajdz(numer).map(z -> { sklep.anuluj(z); return "Anulowano " + numer; }).orElse("Brak zamówienia");
    }
}
