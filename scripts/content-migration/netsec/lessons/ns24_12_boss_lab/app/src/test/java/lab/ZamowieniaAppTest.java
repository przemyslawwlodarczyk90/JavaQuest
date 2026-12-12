package lab;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

/** Testy bezpieczeństwa uruchamiane w bramce K3: walidacja wejścia i brak szczegółów błędów w odpowiedzi. */
@WebMvcTest(ZamowieniaApp.class)
class ZamowieniaAppTest {
    @Autowired
    MockMvc mvc;

    @Test
    void zwracaZamowienie() throws Exception {
        mvc.perform(get("/zamowienia/Z-1001")).andExpect(status().isOk()).andExpect(content().string(containsString("kubek")));
    }

    @Test
    void odrzucaNieprawidlowyIdentyfikator() throws Exception {
        mvc.perform(get("/zamowienia/1 OR 1=1")).andExpect(status().isBadRequest());
    }

    @Test
    void nieZdradzaSzczegolowBledu() throws Exception {
        mvc.perform(get("/zamowienia/Z-9999")).andExpect(status().isNotFound())
                .andExpect(content().string(not(containsString("Exception"))));
    }
}
