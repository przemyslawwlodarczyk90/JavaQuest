package lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.apache.commons.text.WordUtils;
import org.yaml.snakeyaml.Yaml;

/**
 * Lab 24/04: import katalogu sklepu. Trzy biblioteki z podatnościami, każda w innej sytuacji:
 * commons-text — używana tylko WordUtils (podatny interpolator nieosiągalny),
 * jackson-databind — używany z domyślną konfiguracją (część CVE wymaga włączonych funkcji),
 * snakeyaml — YAML od użytkownika wczytywany domyślnym konstruktorem (podatność osiągalna).
 */
public class ImportApp {
    public static String title(String s) {
        return WordUtils.capitalizeFully(s);
    }

    public static Map<?, ?> json(String s) throws Exception {
        return new ObjectMapper().readValue(s, Map.class);
    }

    public static Object yaml(String s) {
        return new Yaml().load(s);          // dane od użytkownika → dowolne typy (CVE-2022-1471)
    }

    public static void main(String[] args) throws Exception {
        System.out.println(title(args.length > 0 ? args[0] : "katalog zimowy"));
        System.out.println(json("{\"produkty\": 3}"));
        Object o = yaml(args.length > 1 ? args[1] : "produkty: 3");
        System.out.println(o.getClass().getName() + " " + o);
    }
}
