package lab;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/** Udaje awarię po utworzeniu zgłoszenia, a przed zatwierdzeniem pozycji w Kafce. Każdy wskazany alert „pada” jeden raz. */
public final class Awaria {
    public static final Set<String> DO_AWARII = ConcurrentHashMap.newKeySet();

    static void poZapisie(Alert a) {
        if (DO_AWARII.remove(a.id())) throw new IllegalStateException("awaria po zapisie");
    }
}
