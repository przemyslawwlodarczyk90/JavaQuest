// 04/21 Jackson
const D = 'com.fasterxml.jackson.databind.', AN = 'com.fasterxml.jackson.annotation.';
const OM = D + 'ObjectMapper', JN = D + 'JsonNode', ON = D + 'node.ObjectNode', JPE = 'com.fasterxml.jackson.core.JsonProcessingException', TR = 'com.fasterxml.jackson.core.type.TypeReference';
const LI = 'java.util.List', MA = 'java.util.Map', LHM = 'java.util.LinkedHashMap', FI = 'java.nio.file.Files', PA = 'java.nio.file.Path', IOE = 'java.io.IOException';
const imp = (...n) => [...new Set(n)].sort().map(x => `import ${x};\n`).join('') + '\n';
const main = (body, wyj = 'JsonProcessingException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const MAP = 'static final ObjectMapper MAPPER = new ObjectMapper();\n\n';
const PERSON = 'record Person(String name, int age) {}\n\n';
const M = (klasy, main) => 'import com.fasterxml.jackson.annotation.*;\nimport com.fasterxml.jackson.databind.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n        ObjectMapper mapper = new ObjectMapper();\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Jackson robi to samo co Gson, ale to jego używa Spring Boot. Prawie na pewno trafisz na niego w pracy. Pokażę odczyt i zapis, chodzenie po nieznanym JSON-ie oraz różnice, które zaskakują po Gsonie.' },
    { naglowek: 'Czym jest Jackson — i czym NIE jest', nowyNaglowek: 'ObjectMapper', tekst: 'Główna klasa to `ObjectMapper`. Zamienia obiekty na JSON i odwrotnie.\n\nTo nie jest część Javy ani nowsza wersja Gsona, tylko osobna biblioteka. W projekcie z `spring-boot-starter-web` już jest. Gdzie indziej dodajesz `jackson-databind`.' },
    { naglowek: 'Jackson jako profesjonalne studio tłumaczeniowe', nowyNaglowek: 'Surowy urzędnik', tekst: 'Gson przyjmie formularz z brakami i dopiskami bez słowa. Jackson zatrzyma się przy rubryce, której nie zna, i powie dokładnie, o którą chodzi. Możesz mu kazać przymykać oko, ale musisz to powiedzieć wprost.' },
    { naglowek: 'Dwa style pracy z JSON w Jacksonie', nowyNaglowek: 'Klasa czy drzewo?', tekst: 'Gdy znasz pola, czytaj do klasy lub rekordu. Gdy potrzebujesz jednej wartości albo pola bywają różne, czytaj do drzewa `JsonNode`:', kod: `Person person = mapper.readValue(json, Person.class); // znane pola
JsonNode root = mapper.readTree(json);                // dowolny JSON`, grafika: { plik: 'style', svg: ['warstwy', { title: 'Jak czytać JSON?',
      alt: 'Znane pola: rekord. Lista obiektów: TypeReference. Jedna wartość lub zmienny kształt: JsonNode.',
      rows: [{ name: 'znane pola', desc: 'readValue(json, Person.class)', tag: 'rekord', tone: 'ok' }, { name: 'lista obiektów', desc: 'readValue z podanym typem elementów', tag: 'TypeReference', tone: 'ok' }, { name: 'jedna wartość', desc: 'readTree(json).path("name")', tag: 'JsonNode', tone: 'net' }, { name: 'zmienny kształt', desc: 'sprawdzasz pola po kolei', tag: 'JsonNode', tone: 'net' }], note: 'Można łączyć: z drzewa wybrać kawałek i zamienić go na rekord.' }] } },
    { naglowek: 'Podstawowa serializacja i deserializacja', nowyNaglowek: 'Zapis i odczyt', tekst: 'Obie metody rzucają `JsonProcessingException`, który trzeba złapać lub zadeklarować:', kod: `record Person(String name, int age) {}

ObjectMapper mapper = new ObjectMapper();
String json = mapper.writeValueAsString(new Person("Ola", 30)); // {"name":"Ola","age":30}
Person person = mapper.readValue(json, Person.class);

List<Person> people = mapper.readValue(listJson, new TypeReference<List<Person>>() {});` },
    { naglowek: 'Praktyczny przypadek: bezpieczna nawigacja po nieznanym JSON-ie', nowyNaglowek: 'Praktyka: jedna wartość z odpowiedzi', tekst: 'Nie musisz tworzyć klas dla całej odpowiedzi serwera. `asText()` daje sam tekst, a `at()` prowadzi po ścieżce:', kod: `JsonNode root = mapper.readTree("""
        {"user": {"name": "Ola", "address": {"city": "Łódź"}}}""");

String name = root.path("user").path("name").asText(); // Ola
String city = root.at("/user/address/city").asText();  // Łódź` },
    { naglowek: 'Co dzieje się przy get() na brakującym polu — i dlaczego path() jest bezpieczniejsze', nowyNaglowek: 'get(), path() i required()', tekst: 'Gdy pola nie ma:\n- `get("x")` zwraca `null` i następne wywołanie rzuca `NullPointerException`,\n- `path("x")` zwraca pusty węzeł, po którym można iść dalej i na końcu podać wartość domyślną,\n- `required("x")` od razu rzuca wyjątek z nazwą pola.\n\nUżyj `path()`, gdy pole może nie wystąpić, a `required()`, gdy musi.', grafika: { plik: 'path', svg: ['warstwy', { title: 'Pola nickname nie ma',
      alt: 'get zwraca null, path pusty węzeł z wartością domyślną, required rzuca wyjątek z nazwą pola.',
      rows: [{ name: 'get("nickname")', desc: 'dalej NullPointerException', tag: 'null', tone: 'no' }, { name: 'path("nickname")', desc: 'asText("brak") da: brak', tag: 'pusty węzeł', tone: 'ok' }, { name: 'required(...)', desc: 'wyjątek z nazwą pola', tag: 'jasny błąd', tone: 'host' }], note: 'Zwykłe asText() na pustym węźle da pusty tekst.' }] } },
    { naglowek: 'Adnotacje Jacksona kontrolują mapowanie pól', nowyNaglowek: 'Adnotacje przy polach', tekst: '- `@JsonProperty("full_name")`: inna nazwa w JSON-ie.\n- `@JsonIgnore`: pomiń pole przy zapisie i odczycie.\n- `@JsonProperty(access = WRITE_ONLY)`: przyjmij, ale nigdy nie odsyłaj, np. hasło przy rejestracji.\n- `@JsonInclude(NON_NULL)`: nie zapisuj pustych. Bez tego Jackson pisze `null`.\n- `@JsonIgnoreProperties(ignoreUnknown = true)`: pomiń pola, których klasa nie zna.\n- `@JsonFormat(pattern = "dd.MM.yyyy")`: zapis daty.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Każdy kontroler REST w Springu: metoda zwraca obiekt, a JSON powstaje sam.\n- Odczyt odpowiedzi z cudzych serwerów.\n- Pliki ustawień i dane testowe.\n- Te same klasy z inną wersją biblioteki czytają też YAML i CSV.' },
    { naglowek: 'Pułapka: get() na potencjalnie brakującym polu', nowyNaglowek: 'Pułapki po przesiadce z Gsona', tekst: '- Nieznane pole w JSON-ie to wyjątek. Gdy serwer doda pole, twój program przestanie działać.\n- Liczy się getter, a nie pole. `getFullName()` doda pole `fullName`, nawet jeśli takiego nie ma w klasie.\n- `transient` nie ukryje hasła, jeśli ma getter.\n- Zwykła klasa potrzebuje konstruktora bez argumentów. Rekord nie.\n- Liczba 1.5 trafi do `int` jako 1, bez ostrzeżenia.' },
    { naglowek: 'get() na polu, które może nie istnieć', nowyNaglowek: 'get() na brakującym polu', tekst: 'Działa, dopóki każdy użytkownik ma pseudonim:', kod: `JsonNode root = mapper.readTree(json);
String nickname = root.get("nickname").asText(); // brak pola: NullPointerException` },
    { naglowek: 'Naprawa: path() z wartością domyślną', tekst: 'Wartość domyślna zadziała, gdy pola nie ma i gdy jest w nim `null`:', kod: `JsonNode root = mapper.readTree(json);
String nickname = root.path("nickname").asText("brak");` },
    { naglowek: 'Kiedy Jackson, a kiedy Gson', nowyNaglowek: 'Jackson czy Gson?', tekst: 'Używasz Springa: Jackson, bo już tam jest i Spring go ustawia.\n\nMały program bez Springa: dowolny z nich. Gson ma mniej ustawień, Jackson dokładniej zgłasza błędy i lepiej radzi sobie z datami.\n\nNie mieszaj obu w jednym projekcie, bo ten sam obiekt dostanie dwa różne zapisy.' },
    { naglowek: 'Katalog metod: ObjectMapper i JsonNode', nowyNaglowek: 'Ściąga', tekst: 'Zapis: `writeValueAsString(obiekt)`, `writeValue(plik, obiekt)`, z wcięciami `writerWithDefaultPrettyPrinter()`.\n\nOdczyt: `readValue(json, Klasa.class)`, dla list `new TypeReference<List<Klasa>>() {}`, do drzewa `readTree(json)`.\n\nDrzewo: `path("pole")`, `at("/a/b")`, `asText("domyślna")`, `asInt(0)`, `has("pole")`, `isArray()`. Po tablicy chodzisz pętlą `for`. `ObjectNode` można zmieniać: `put()`, `remove()`.\n\nZamiana drzewa na klasę: `treeToValue(węzeł, Klasa.class)`.\n\nDaty: dodaj `jackson-datatype-jsr310`, zarejestruj `JavaTimeModule` i wyłącz `WRITE_DATES_AS_TIMESTAMPS`. Bez tego drugiego data wyjdzie jako `[2026,3,15]`. Spring Boot robi to za ciebie.\n\nUstaw `ObjectMapper` raz i używaj jednego w całym programie.', kod: `ObjectMapper mapper = new ObjectMapper()
        .registerModule(new JavaTimeModule())
        .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS)
        .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);` },
    { naglowek: 'Podsumowanie', tekst: '`ObjectMapper` zapisuje przez `writeValueAsString()` i czyta przez `readValue()`. Dla list podaj `TypeReference`. Po nieznanym JSON-ie chodź metodą `path()`. Jackson patrzy na gettery, zapisuje `null` i odrzuca nieznane pola. Każde z tych zachowań zmienisz adnotacją lub ustawieniem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zamień na JSON rekord Person("Jan Kowalski", 30). Zrób też zwykłą klasę z prywatnym polem, bez gettera, i zobacz, co powie Jackson.', hint: 'Rekord zadziała od razu. Klasa bez getterów da InvalidDefinitionException, bo Jackson nie widzi żadnego pola.', solution: imp(OM, JPE, D + 'exc.InvalidDefinitionException') + PERSON + `static class Hidden {
    private String name = "Jan";
}

` + MAP + main(`System.out.println(MAPPER.writeValueAsString(new Person("Jan Kowalski", 30))); // {"name":"Jan Kowalski","age":30}
try {
    MAPPER.writeValueAsString(new Hidden());
} catch (InvalidDefinitionException e) {
    System.out.println("nie widać żadnych pól");
}`) },
    2: { prompt: 'Odczytaj {"name": "Anna", "age": 25} do rekordu. Potem spróbuj z dodatkowym polem "city". Napraw to ustawieniem mappera.', hint: 'Nieznane pole daje UnrecognizedPropertyException. Wyłącz DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES.', solution: imp(OM, JPE, D + 'DeserializationFeature', D + 'exc.UnrecognizedPropertyException') + PERSON + main(`ObjectMapper strict = new ObjectMapper();
System.out.println(strict.readValue("""
        {"name": "Anna", "age": 25}""", Person.class));
String json = """
        {"name": "Anna", "age": 25, "city": "Łódź"}""";
try {
    strict.readValue(json, Person.class);
} catch (UnrecognizedPropertyException e) {
    System.out.println("nieznane pole: " + e.getPropertyName()); // city
}
ObjectMapper relaxed = new ObjectMapper().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);
System.out.println(relaxed.readValue(json, Person.class));`) },
    3: { prompt: 'Zapisz osobę do pliku tymczasowego z wcięciami i odczytaj. Wypisz też treść pliku.', hint: 'mapper.writerWithDefaultPrettyPrinter().writeValue(plik.toFile(), obiekt) i readValue(plik.toFile(), Person.class).', solution: imp(OM, IOE, FI, PA) + PERSON + MAP + main(`Path file = Files.createTempFile("zad", ".json");
MAPPER.writerWithDefaultPrettyPrinter().writeValue(file.toFile(), new Person("Ola", 22));
System.out.println(Files.readString(file));
System.out.println(MAPPER.readValue(file.toFile(), Person.class)); // Person[name=Ola, age=22]
Files.delete(file);`, 'IOException') },
    4: { prompt: 'W JSON-ie nazwy mają postać product_name i unit_price, a w rekordzie productName i unitPrice. Zrób to dwa razy: adnotacjami i jednym ustawieniem mappera.', hint: '@JsonProperty("product_name") przy składniku albo setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE).', solution: imp(OM, JPE, AN + 'JsonProperty', D + 'PropertyNamingStrategies') + `record Annotated(@JsonProperty("product_name") String productName, @JsonProperty("unit_price") int unitPrice) {}

record Product(String productName, int unitPrice) {}

` + main(`System.out.println(new ObjectMapper().writeValueAsString(new Annotated("Laptop", 3000)));
ObjectMapper snake = new ObjectMapper().setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE);
String json = snake.writeValueAsString(new Product("Laptop", 3000));
System.out.println(json); // {"product_name":"Laptop","unit_price":3000}
System.out.println(snake.readValue(json, Product.class));`) },
    5: { prompt: 'Przy rejestracji klient wysyła login i hasło. Hasło trzeba odczytać, ale nigdy nie odsyłać. Porównaj @JsonIgnore i @JsonProperty(access = WRITE_ONLY).', hint: '@JsonIgnore pominie hasło także przy odczycie, więc zostanie null.', solution: imp(OM, JPE, AN + 'JsonIgnore', AN + 'JsonProperty') + `static class IgnoredUser {
    public String login;
    @JsonIgnore
    public String password;
}

static class User {
    public String login;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    public String password;
}

` + MAP + main(`String json = """
        {"login": "ola", "password": "tajne"}""";
IgnoredUser ignored = MAPPER.readValue(json, IgnoredUser.class);
System.out.println(ignored.password); // null - nie da się zarejestrować
User user = MAPPER.readValue(json, User.class);
System.out.println(user.password);    // tajne
System.out.println(MAPPER.writeValueAsString(user)); // {"login":"ola"}`) },
    6: { prompt: 'Konto ma nazwę, pseudonim null i pustą listę uprawnień. Porównaj zapis zwykły, z NON_NULL i z NON_EMPTY.', hint: 'Jackson domyślnie zapisuje null. NON_EMPTY pomija też puste teksty i listy.', solution: imp(OM, JPE, AN + 'JsonInclude', LI) + `record Account(String username, String nickname, List<String> roles) {}

` + main(`Account account = new Account("kowal", null, List.of());
System.out.println(new ObjectMapper().writeValueAsString(account));
for (JsonInclude.Include include : List.of(JsonInclude.Include.NON_NULL, JsonInclude.Include.NON_EMPTY)) {
    ObjectMapper mapper = new ObjectMapper().setSerializationInclusion(include);
    System.out.println(include + " " + mapper.writeValueAsString(account));
}
// {"username":"kowal","nickname":null,"roles":[]}
// NON_NULL {"username":"kowal","roles":[]}
// NON_EMPTY {"username":"kowal"}`) },
    7: { prompt: 'Odczytaj {"city": "Poznań", "population": 540000} do drzewa. Porównaj asText() z toString() dla nazwy miasta i asInt() dla nazwy, która nie jest liczbą.', hint: 'toString() daje zapis JSON, czyli z cudzysłowami. asInt() dla zwykłego tekstu daje 0 bez błędu.', solution: imp(OM, JN, JPE) + MAP + main(`JsonNode root = MAPPER.readTree("""
        {"city": "Poznań", "population": 540000}""");
System.out.println(root.path("city").asText());      // Poznań
System.out.println(root.path("city"));               // "Poznań"
System.out.println(root.path("population").asInt()); // 540000
System.out.println(root.path("city").asInt());       // 0 - to nie jest liczba
System.out.println(root.path("city").asInt(-1));     // -1`) },
    8: { prompt: 'Odczytaj brakujące pole country przez get(), path() i required(). Wypisz, co dostajesz za każdym razem.', hint: 'get() zwraca null, path() pusty węzeł, required() rzuca IllegalArgumentException z nazwą pola.', solution: imp(OM, JN, JPE) + MAP + main(`JsonNode root = MAPPER.readTree("""
        {"city": "Poznań"}""");
System.out.println(root.get("country"));                 // null
System.out.println(root.path("country").isMissingNode()); // true
System.out.println(root.path("country").asText("brak"));  // brak
try {
    root.required("country");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage().contains("country")); // true
}`) },
    9: { prompt: 'Przejdź po tablicy tags z {"name": "Kasia", "tags": ["java", "sql"]}. Program ma działać też, gdy pola tags nie ma.', hint: 'for (JsonNode tag : root.path("tags")). Pusty węzeł nie ma elementów, więc pętla się nie wykona.', solution: imp(OM, JN, JPE) + MAP + `static void printTags(String json) throws JsonProcessingException {
    JsonNode tags = MAPPER.readTree(json).path("tags");
    System.out.println("liczba: " + tags.size());
    for (JsonNode tag : tags) System.out.println("- " + tag.asText());
}

` + main(`printTags("""
        {"name": "Kasia", "tags": ["java", "sql"]}""");
printTags("""
        {"name": "Kasia"}"""); // liczba: 0`) },
    10: { prompt: 'Pracownik ma adres jako osobny rekord. Zapisz go i odczytaj. Potem dopisz do Address metodę isInCapital() i sprawdź, co pojawi się w JSON-ie.', hint: 'Metody zaczynające się od get lub is stają się polami. Ukryje je @JsonIgnore.', solution: imp(OM, JPE, AN + 'JsonIgnore') + `record Address(String city, String zip) {
    public boolean isInCapital() { // Jackson zrobi z tego pole inCapital
        return city.equals("Warszawa");
    }

    @JsonIgnore
    public boolean isPolishZip() {
        return zip.matches("[0-9]{2}-[0-9]{3}");
    }
}

record Employee(String name, Address address) {}

` + MAP + main(`String json = MAPPER.writeValueAsString(new Employee("Marek", new Address("Łódź", "90-001")));
System.out.println(json); // ..."address":{"city":"Łódź","zip":"90-001","inCapital":false}
try {
    MAPPER.readValue(json, Employee.class);
} catch (JsonProcessingException e) {
    System.out.println("własnego zapisu nie da się odczytać: " + e.getClass().getSimpleName());
}
Employee back = MAPPER.readValue("""
        {"name": "Marek", "address": {"city": "Łódź", "zip": "90-001"}}""", Employee.class);
System.out.println(back.address().city()); // Łódź`) },
    11: { prompt: 'Zapisz listę trzech osób i odczytaj ją do List<Person>. Pokaż, co jest na liście po odczycie przez List.class.', hint: 'new TypeReference<List<Person>>() {}. Bez typu elementy będą mapami LinkedHashMap.', solution: imp(OM, JPE, TR, LI) + PERSON + MAP + main(`String json = MAPPER.writeValueAsString(List.of(new Person("A", 1), new Person("B", 2), new Person("C", 3)));
List<?> raw = MAPPER.readValue(json, List.class);
System.out.println(raw.get(0).getClass().getSimpleName()); // LinkedHashMap
List<Person> people = MAPPER.readValue(json, new TypeReference<List<Person>>() {});
System.out.println(people.get(2)); // Person[name=C, age=3]`) },
    12: { prompt: 'Zapisz mapę z tekstem, liczbą całkowitą, dużą liczbą, ułamkiem i boolean. Odczytaj ją do Map<String, Object> i wypisz klasy wartości. Porównaj z Gsonem.', hint: 'Jackson dobiera Integer, Long albo Double. Gson bez ustawień dałby wszędzie Double.', solution: imp(OM, JPE, TR, LHM, MA) + MAP + main(`Map<String, Object> source = new LinkedHashMap<>();
source.put("name", "Jan");
source.put("age", 30);
source.put("id", 5_000_000_000L);
source.put("rate", 2.5);
source.put("active", true);
Map<String, Object> loaded = MAPPER.readValue(MAPPER.writeValueAsString(source), new TypeReference<Map<String, Object>>() {});
loaded.forEach((name, value) -> System.out.println(name + ": " + value + " " + value.getClass().getSimpleName()));
System.out.println(loaded.equals(source)); // true`) },
    13: { prompt: 'Zapisz ten sam obiekt Jacksonem i Gsonem. Klasa ma pole null, tekst z & oraz getter obliczający pełne imię. Wypisz różnice.', hint: 'Jackson: gettery, null widoczny, & bez zmian. Gson: pola, null pominięty, & jako kod.', solution: imp(OM, JPE, 'com.google.gson.Gson') + `static class Person {
    private String first = "Jan", last = "Kot & Syn", phone;

    public String getFirst() { return first; }
    public String getLast() { return last; }
    public String getPhone() { return phone; }
    public String getFullName() { return first + " " + last; }
}

` + main(`System.out.println("Jackson " + new ObjectMapper().writeValueAsString(new Person()));
System.out.println("Gson    " + new Gson().toJson(new Person()));`) },
    14: { prompt: 'Z JSON-a firmy wyciągnij ulicę na dwa sposoby: przez path() i przez at("/company/address/street"). Sprawdź oba na danych bez adresu.', hint: 'Oba zwracają pusty węzeł zamiast null, więc wystarczy asText("brak").', solution: imp(OM, JN, JPE, LI) + MAP + main(`for (String json : List.of("""
        {"company": {"name": "Acme", "address": {"city": "Warszawa", "street": "Długa 5"}}}""", """
        {"company": {"name": "Nowa"}}""")) {
    JsonNode root = MAPPER.readTree(json);
    System.out.println(root.path("company").path("address").path("street").asText("brak"));
    System.out.println(root.at("/company/address/street").asText("brak"));
}`) },
    15: { prompt: 'Odczytaj {"name": "Ola", "age": 22} jako ObjectNode. Dodaj miasto, usuń wiek i dopisz tablicę tags z dwoma wartościami.', hint: 'put(), remove() oraz putArray("tags").add("a").add("b").', solution: imp(OM, ON, JPE) + MAP + main(`ObjectNode node = (ObjectNode) MAPPER.readTree("""
        {"name": "Ola", "age": 22}""");
node.put("city", "Gdańsk");
node.remove("age");
node.putArray("tags").add("a").add("b");
System.out.println(node); // {"name":"Ola","city":"Gdańsk","tags":["a","b"]}`) },
    16: { prompt: 'Zbuduj od zera JSON odpowiedzi {"status": "ok", "user": {"name": "Ola"}, "count": 1} bez tworzenia klas. Wypisz w jednej linii i z wcięciami.', hint: 'MAPPER.createObjectNode(), a zagnieżdżony obiekt przez putObject("user").', solution: imp(OM, ON, JPE) + MAP + main(`ObjectNode root = MAPPER.createObjectNode();
root.put("status", "ok");
root.putObject("user").put("name", "Ola \\"Olka\\""); // cudzysłów zabezpieczy się sam
root.put("count", 1);
System.out.println(MAPPER.writeValueAsString(root));
System.out.println(MAPPER.writerWithDefaultPrettyPrinter().writeValueAsString(root));`) },
    17: { prompt: 'Ustawienia mają tylko timeout. Odczytaj też retries (domyślnie 3) i debug (domyślnie false). Sprawdź, co się stanie, gdy timeout jest tekstem "abc" albo null.', hint: 'path("retries").asInt(3). Wartość domyślna zadziała także dla null i dla tekstu, który nie jest liczbą.', solution: imp(OM, JN, JPE, LI) + MAP + main(`for (String json : List.of("{\\"timeout\\": 30}", "{\\"timeout\\": \\"abc\\"}", "{\\"timeout\\": null, \\"debug\\": true}")) {
    JsonNode root = MAPPER.readTree(json);
    int timeout = root.path("timeout").asInt(10);
    int retries = root.path("retries").asInt(3);
    boolean debug = root.path("debug").asBoolean(false);
    System.out.println(timeout + " " + retries + " " + debug);
}
// 30 3 false
// 10 3 false - literówka w pliku przeszła po cichu
// 10 3 true`) },
    18: { prompt: 'Zamień rekord na mapę, zmień w niej jedną wartość i zrób z mapy nowy rekord. Nie twórz po drodze tekstu JSON.', hint: 'convertValue() w obie strony. Dla mapy podaj TypeReference.', solution: imp(OM, TR, MA) + PERSON + MAP + main(`Map<String, Object> map = MAPPER.convertValue(new Person("Piotr", 40), new TypeReference<Map<String, Object>>() {});
System.out.println(map); // {name=Piotr, age=40}
map.put("age", 41);
System.out.println(MAPPER.convertValue(map, Person.class)); // Person[name=Piotr, age=41]`, '') },
    19: { prompt: 'Klient ma w JSON-ie nazwę full_name, ukryty pesel i telefon tylko wtedy, gdy jest podany. Zapisz dwóch klientów. Napisz sprawdzenie, że pesel nie wyciekł.', hint: '@JsonProperty, @JsonIgnore i @JsonInclude(NON_NULL) na jednej klasie. Każda działa osobno.', solution: imp(OM, JPE, AN + 'JsonIgnore', AN + 'JsonInclude', AN + 'JsonProperty', LI) + `static class Customer {
    @JsonProperty("full_name")
    public final String name;
    @JsonIgnore
    public final String pesel;
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public final String phone;

    Customer(String name, String pesel, String phone) {
        this.name = name;
        this.pesel = pesel;
        this.phone = phone;
    }
}

` + MAP + main(`for (Customer customer : List.of(new Customer("Jan", "12345", "600100200"), new Customer("Ala", "98765", null))) {
    String json = MAPPER.writeValueAsString(customer);
    System.out.println(json + " wyciek: " + json.contains(customer.pesel));
}
// {"phone":"600100200","full_name":"Jan"} wyciek: false
// {"full_name":"Ala"} wyciek: false`) },
    20: { prompt: 'Zsumuj ceny pozycji zamówienia z drzewa. Ceny 0.10, 0.20 i 0.30 policz przez asDouble() i przez BigDecimal.', hint: 'Włącz DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS i użyj decimalValue(). double da 0.6000000000000001.', solution: imp(OM, JN, JPE, D + 'DeserializationFeature', 'java.math.BigDecimal') + main(`ObjectMapper mapper = new ObjectMapper().enable(DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS);
JsonNode items = mapper.readTree("""
        {"items": [{"price": 0.10}, {"price": 0.20}, {"price": 0.30}]}""").path("items");
double inexact = 0;
BigDecimal exact = BigDecimal.ZERO;
for (JsonNode item : items) {
    inexact += item.path("price").asDouble();
    exact = exact.add(item.path("price").decimalValue());
}
System.out.println(inexact); // 0.6000000000000001
System.out.println(exact.compareTo(new BigDecimal("0.6")) == 0); // true`) },
    21: { prompt: 'Plik ustawień ma sekcje database i server oraz inne, które cię nie interesują. Zamień tylko te dwie na rekordy. Brak sekcji zgłoś jasnym komunikatem.', hint: 'mapper.treeToValue(root.required("database"), Database.class).', solution: imp(OM, JN, IOE, FI, PA) + `record Database(String url, int pool) {}

record Server(String host, int port) {}

` + MAP + main(`Path file = Files.createTempFile("zad", ".json");
Files.writeString(file, """
        {"database": {"url": "jdbc:h2:mem:test", "pool": 5},
         "server": {"host": "localhost", "port": 8080},
         "logging": {"level": "INFO"}}""");
JsonNode root = MAPPER.readTree(file.toFile());
System.out.println(MAPPER.treeToValue(root.required("database"), Database.class));
System.out.println(MAPPER.treeToValue(root.required("server"), Server.class).port()); // 8080
try {
    root.required("mail");
} catch (IllegalArgumentException e) {
    System.out.println("brakuje sekcji mail");
}
Files.delete(file);`, 'IOException') },
    22: { prompt: 'Połącz ustawienia domyślne z własnymi, także w głębi: z {"db": {"host": "a", "port": 1}} i {"db": {"port": 2}} ma wyjść host a i port 2.', hint: 'setAll() podmieniłoby całe db i zgubiło host. Dla dwóch obiektów wywołaj metodę ponownie.', solution: imp(OM, JN, ON, JPE) + MAP + `static void merge(ObjectNode base, JsonNode changes) {
    changes.properties().forEach(entry -> {
        JsonNode old = base.get(entry.getKey());
        if (old instanceof ObjectNode oldObject && entry.getValue().isObject()) {
            merge(oldObject, entry.getValue());
        } else {
            base.set(entry.getKey(), entry.getValue());
        }
    });
}

` + main(`ObjectNode base = (ObjectNode) MAPPER.readTree("""
        {"theme": "jasny", "db": {"host": "a", "port": 1}}""");
merge(base, MAPPER.readTree("""
        {"db": {"port": 2}, "lang": "pl"}"""));
System.out.println(base); // {"theme":"jasny","db":{"host":"a","port":2},"lang":"pl"}`) },
    23: { prompt: 'Zamień wiersze „imię;wiek;miasto” na listę rekordów i zapisz jako JSON do pliku. Zły wiersz pomiń z komunikatem.', hint: 'split(";", -1), sprawdź liczbę pól i złap NumberFormatException.', solution: imp(OM, IOE, FI, PA, LI, 'java.util.ArrayList') + `record Person(String name, int age, String city) {}

` + MAP + `static List<Person> parse(List<String> lines) {
    List<Person> people = new ArrayList<>();
    for (String line : lines) {
        String[] parts = line.split(";", -1);
        try {
            if (parts.length != 3) throw new IllegalArgumentException("zła liczba pól");
            people.add(new Person(parts[0], Integer.parseInt(parts[1]), parts[2]));
        } catch (IllegalArgumentException e) { // także NumberFormatException
            System.out.println("pomijam: " + line);
        }
    }
    return people;
}

` + main(`Path file = Files.createTempFile("zad", ".json");
MAPPER.writeValue(file.toFile(), parse(List.of("Ala;30;Łódź", "Jan;dużo;Gdynia", "Ewa;25", "Ola;41;Opole")));
System.out.println(Files.readString(file)); // Ala i Ola
Files.delete(file);`, 'IOException') },
    24: { prompt: 'Napisz print(węzeł, ścieżka), która wypisze każdą wartość dowolnego JSON-a ze ścieżką, np. /users/0/name = Ola.', hint: 'Dla obiektu idź po properties(), dla tablicy po indeksach, a dla wartości prostej wypisz wynik.', solution: imp(OM, JN, JPE) + MAP + `static void print(JsonNode node, String path) {
    if (node.isObject()) {
        node.properties().forEach(entry -> print(entry.getValue(), path + "/" + entry.getKey()));
    } else if (node.isArray()) {
        for (int i = 0; i < node.size(); i++) print(node.get(i), path + "/" + i);
    } else {
        System.out.println(path + " = " + node.asText());
    }
}

` + main(`JsonNode root = MAPPER.readTree("""
        {"users": [{"name": "Ola", "tags": ["a", "b"]}, {"name": "Jan"}], "total": 2}""");
print(root, "");
System.out.println(root.at("/users/0/tags/1").asText()); // b - ścieżki pasują do at()`) },
    25: { prompt: 'Wypisz imiona osób powyżej 18 lat. Jedna osoba nie ma wieku, a u innej jest w tekście "25". Kogo uwzględni program?', hint: 'path("age").asInt(): brak da 0, a tekst "25" da 25. Sprawdź isInt(), jeśli chcesz tylko prawdziwe liczby.', solution: imp(OM, JN, JPE) + MAP + main(`JsonNode users = MAPPER.readTree("""
        [{"name": "Ala", "age": 17}, {"name": "Bartek", "age": "25"}, {"name": "Celina", "age": 30}, {"name": "Darek"}]""");
for (JsonNode user : users) {
    JsonNode age = user.path("age");
    String name = user.path("name").asText();
    if (age.isMissingNode()) System.out.println(name + ": brak wieku");
    else if (age.asInt() > 18) System.out.println(name + (age.isInt() ? "" : " (wiek podany tekstem)"));
}
// Bartek (wiek podany tekstem), Celina, Darek: brak wieku`) },
    26: { prompt: 'Napisz diff(a, b), która porówna dwa obiekty dowolnej klasy i zwróci mapę: pole → „stara → nowa”.', hint: 'mapper.valueToTree(obiekt) daje drzewo. Węzły porównasz przez equals().', solution: imp(OM, JN, LHM, MA) + `record Person(String name, int age, String city) {}

` + MAP + `static Map<String, String> diff(Object before, Object after) {
    JsonNode a = MAPPER.valueToTree(before), b = MAPPER.valueToTree(after);
    Map<String, String> changes = new LinkedHashMap<>();
    a.properties().forEach(entry -> {
        JsonNode other = b.path(entry.getKey());
        if (!entry.getValue().equals(other)) changes.put(entry.getKey(), entry.getValue() + " -> " + other);
    });
    return changes;
}

` + main(`System.out.println(diff(new Person("Jan", 30, null), new Person("Jan", 31, "Łódź")));
// {age=30 -> 31, city=null -> "Łódź"}`, '') },
    27: { prompt: 'Kolega zmienia wiek przez json.replace("20", "21"). Pokaż, że dla osoby „Pokój 20” psuje to imię. Zrób to poprawnie.', hint: 'Zmień węzeł przez put() albo użyj readerForUpdating() na klasie, którą można zmieniać.', solution: imp(OM, ON, JPE) + PERSON + MAP + main(`String json = MAPPER.writeValueAsString(new Person("Pokój 20", 20));
System.out.println(MAPPER.readValue(json.replace("20", "21"), Person.class)); // Person[name=Pokój 21, age=21]
ObjectNode node = (ObjectNode) MAPPER.readTree(json);
node.put("age", 21);
System.out.println(MAPPER.treeToValue(node, Person.class)); // Person[name=Pokój 20, age=21]`) },
    28: { prompt: 'W pliku jest 10 000 produktów. Policz droższe niż 100, trzymając w pamięci tylko jeden naraz.', hint: 'mapper.readerFor(Product.class).readValues(plik) zwraca MappingIterator. Zamknij go przez try z zasobami.', solution: imp(OM, D + 'MappingIterator', IOE, FI, PA, 'java.util.stream.IntStream') + `record Product(String name, int price) {}

` + MAP + main(`Path file = Files.createTempFile("zad", ".json");
MAPPER.writeValue(file.toFile(), IntStream.range(0, 10_000).mapToObj(i -> new Product("P" + i, i % 200)).toList());
int count = 0;
try (MappingIterator<Product> products = MAPPER.readerFor(Product.class).readValues(file.toFile())) {
    while (products.hasNextValue()) {
        if (products.nextValue().price() > 100) count++;
    }
}
System.out.println(count); // 4950
Files.delete(file);`, 'IOException') },
    29: { prompt: 'Użytkownik wewnętrzny ma login, hasło i notatki. Na zewnątrz ma wyjść tylko login. Zrób osobny rekord i napisz sprawdzenie, które pilnuje listy pól.', hint: 'Osobny rekord jest bezpieczniejszy niż @JsonIgnore, bo nowe pole samo się nie ujawni.', solution: imp(OM, JN, LI, 'java.util.ArrayList') + `record InternalUser(String login, String password, String notes) {
    PublicUser toPublic() {
        return new PublicUser(login);
    }
}

record PublicUser(String login) {}

` + MAP + `static List<String> fields(Object object) {
    JsonNode node = MAPPER.valueToTree(object);
    List<String> names = new ArrayList<>();
    node.fieldNames().forEachRemaining(names::add);
    return names;
}

` + main(`InternalUser user = new InternalUser("ola", "tajne", "VIP");
System.out.println(fields(user));            // [login, password, notes]
System.out.println(fields(user.toPublic())); // [login]
System.out.println(fields(user.toPublic()).equals(List.of("login")) ? "OK" : "coś wyciekło");`, '') },
    30: { prompt: 'Zamówienia mają numer, datę i pozycje (nazwa, cena w groszach, ilość). Odczytaj je z JSON-a, policz sumy i zapisz podsumowanie z datą w postaci "2026-03-15".', hint: 'JavaTimeModule i wyłączone WRITE_DATES_AS_TIMESTAMPS. Suma to cena razy ilość.', solution: imp(OM, JPE, TR, D + 'SerializationFeature', 'com.fasterxml.jackson.datatype.jsr310.JavaTimeModule', 'java.time.LocalDate', LI) + `record Item(String name, long price, int count) {}

record Order(int id, LocalDate date, List<Item> items) {
    Summary summary() {
        return new Summary(id, date, items.stream().mapToLong(i -> i.price() * i.count()).sum());
    }
}

record Summary(int id, LocalDate date, long total) {}

` + main(`ObjectMapper mapper = new ObjectMapper()
        .registerModule(new JavaTimeModule())
        .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
List<Order> orders = mapper.readValue("""
        [{"id": 1, "date": "2026-03-15", "items": [{"name": "Chleb", "price": 450, "count": 2}, {"name": "Mleko", "price": 320, "count": 1}]},
         {"id": 2, "date": "2026-03-16", "items": []}]""", new TypeReference<List<Order>>() {});
System.out.println(mapper.writeValueAsString(orders.stream().map(Order::summary).toList()));
// [{"id":1,"date":"2026-03-15","total":1220},{"id":2,"date":"2026-03-16","total":0}]`) },
  },
  quiz: {
    1: Q('B', 'Do czego służy Jackson?', ['Do budowania projektów', 'Do zamiany obiektów na JSON i z powrotem', 'Do łączenia z bazą', 'Do testów'], 'Robi to samo co Gson, ale jest domyślną biblioteką w Spring Boot.'),
    2: Q('A', 'Jaka klasa jest w Jacksonie najważniejsza?', ['ObjectMapper', 'Gson', 'JsonBuilder', 'JacksonFactory'], 'Ma metody do zapisu i odczytu. Zwykle wystarczy jeden taki obiekt na program.'),
    3: Q('A', 'Jak zamienić obiekt na tekst JSON?', ['mapper.writeValueAsString(obiekt)', 'mapper.toJson(obiekt)', 'mapper.readValue(obiekt, String.class)', 'obiekt.toString()'], 'toJson() to metoda Gsona. toString() daje zwykły opis obiektu, a nie JSON.'),
    4: Q('A', 'Jak zamienić JSON na obiekt Person?', ['mapper.readValue(json, Person.class)', 'mapper.writeValue(json, Person.class)', 'mapper.fromJson(json, Person.class)', 'new Person(json)'], 'Klasę podajesz sam, bo w JSON-ie jej nie ma.'),
    5: Q('C', 'Metoda kontrolera w Spring Boot zwraca obiekt Person. Kto robi z niego JSON?', ['Przeglądarka', 'Metoda toString()', 'Jackson, wywołany przez Springa', 'Baza danych'], 'Dlatego adnotacje Jacksona w klasie od razu zmieniają odpowiedź serwera.'),
    6: Q('A', 'Co robi mapper.writeValue(plik, obiekt)?', ['Zapisuje JSON prosto do pliku', 'Dopisuje obiekt na końcu pliku', 'Zwraca tekst', 'Czyta plik'], 'Poprzednia zawartość zostanie zastąpiona. Osobne składanie tekstu nie jest potrzebne.'),
    7: Q('A', 'Zwykła klasa ma tylko konstruktor z argumentem. Co powie readValue()?', ['Wyjątek, bo nie umie utworzyć obiektu', 'Nic, zadziała', 'Zwróci null', 'Poprosi o argument'], 'Dodaj pusty konstruktor, @JsonCreator albo użyj rekordu.'),
    8: Q('A', 'Czemu rekordy dobrze pasują do Jacksona?', ['Nie wymagają getterów ani pustego konstruktora', 'Są szybsze od klas', 'Nie da się ich zapisać', 'Mają metodę toJson()'], 'Jackson czyta ich składniki i wywołuje konstruktor, razem ze sprawdzeniami w środku.'),
    9: Q('D', 'Co Jackson robi inaczej niż Gson bez żadnych ustawień?', ['Nie obsługuje list', 'Nie obsługuje rekordów', 'Pomija null', 'Zgłasza nieznane pola'], 'Gson pominie je po cichu. Z null jest na odwrót: Jackson go zapisuje, a Gson pomija.'),
    10: Q('A', 'Projekt ma spring-boot-starter-web. Co zrobić, żeby użyć Jacksona?', ['Nic, już tam jest', 'Dodać Gsona', 'Pobrać plik jar ręcznie', 'Zmienić wersję Javy'], 'Wystarczy wstrzyknąć gotowy ObjectMapper, już ustawiony przez Springa.'),
    11: Q('D', 'W JSON-ie jest full_name, a w klasie name. Co dopisać?', ['@JsonIgnore', '@JsonInclude("full_name")', '@Name("full_name")', '@JsonProperty("full_name")'], 'Działa w obie strony. Dla całej klasy można ustawić strategię SNAKE_CASE.'),
    12: Q('D', 'Co robi @JsonIgnore przy polu?', ['Szyfruje pole', 'Ustawia null', 'Pomija je tylko przy zapisie obiektu', 'Pomija je przy zapisie i odczycie'], 'Wartość przysłana w JSON-ie też zostanie pominięta. Dla hasła przy rejestracji to za dużo.'),
    13: Q('A', 'Chcesz, żeby puste pola nie trafiały do JSON-a. Co dopisać?', ['@JsonInclude(NON_NULL)', '@JsonIgnore', '@JsonProperty("phone")', 'transient'], 'Domyślnie Jackson zapisuje "phone":null.'),
    14: Q('C', 'Gdzie można dać @JsonInclude?', ['Tylko przy klasie', 'Tylko przy polu', 'Przy klasie albo przy polu', 'Tylko w osobnym pliku ustawień'], 'Można też ustawić to raz dla całego mappera. Adnotacja przy polu jest ważniejsza niż ta przy klasie.'),
    15: Q('B', 'Co wypisze:', ['{"login":"ola","password":"x"}', '{"login":"ola"}', '{"login":"ola","password":null}', '{}'], 'Pole z @JsonIgnore znika całkowicie, a nie zamienia się w null.', M('class User {\n    public String login = "ola";\n    @JsonIgnore\n    public String password = "x";\n}', 'System.out.println(mapper.writeValueAsString(new User()));')),
    16: Q('D', 'Klient wysyła hasło przy rejestracji, a serwer nie ma go nigdy odsyłać. Która adnotacja pasuje?', ['@JsonIgnore', '@JsonInclude(NON_NULL)', '@JsonFormat', '@JsonProperty(access = WRITE_ONLY)'], 'WRITE_ONLY: wolno wpisać z JSON-a do obiektu, ale nie w drugą stronę.'),
    17: Q('B', 'Czy na jednym polu można dać dwie adnotacje Jacksona?', ['Nie, tylko jedną', 'Tak, np. nazwę i format daty', 'Tak, ale druga jest pomijana', 'Nie, trzeba dwóch pól'], 'Każda ustawia coś innego, np. @JsonProperty nazwę, a @JsonFormat wygląd daty.'),
    18: Q('A', 'Co wypisze:', ['{"name":"Jan","phone":null}', '{"name":"Jan"}', '{"name":"Jan","phone":""}', 'wyjątek'], 'Jackson domyślnie zapisuje null. Gson w tym samym miejscu by go pominął.', M('record Contact(String name, String phone) {}', 'System.out.println(mapper.writeValueAsString(new Contact("Jan", null)));')),
    19: Q('D', 'Klasa ma prywatne pole i żadnego gettera. Co zrobi writeValueAsString()?', ['Zapisze pole', 'Zwróci {}', 'Zwróci null', 'Rzuci wyjątek, bo nic nie widzi'], 'Jackson szuka getterów i pól publicznych. Gson czyta także pola prywatne.'),
    20: Q('A', 'Klasa nie ma pola fullName, ale ma getFullName(). Co trafi do JSON-a?', ['Pole fullName', 'Nic dodatkowego', 'Pole getFullName', 'Wyjątek'], 'Liczy się getter. Taki wynik może potem przeszkodzić w odczycie, bo klasa nie umie przyjąć tego pola.'),
    21: Q('C', 'Czym jest JsonNode?', ['Połączeniem z serwerem', 'Tekstem JSON', 'Fragmentem JSON-a w postaci drzewa', 'Klasą do dat'], 'Może być obiektem, tablicą albo pojedynczą wartością. Nie potrzebujesz do niego własnej klasy.'),
    22: Q('D', 'Która metoda zamienia tekst na drzewo?', ['mapper.toTree()', 'mapper.readValue()', 'mapper.parse()', 'mapper.readTree()'], 'Potem poruszasz się po nim metodami path() i at().'),
    23: Q('D', 'Co zwraca root.get("x"), gdy pola x nie ma?', ['Pusty tekst', '0', 'Rzuca wyjątek', 'null'], 'Wyjątek poleci dopiero przy następnej metodzie, np. asText().'),
    24: Q('A', 'Co zwraca root.path("x"), gdy pola x nie ma?', ['Pusty węzeł, po którym można iść dalej', 'null', 'Rzuca wyjątek', 'Cały dokument'], 'Dzięki temu path("a").path("b").asText("brak") nigdy nie trafi na null.'),
    25: Q('C', 'Co wypisze:', ['null', 'wyjątek', 'brak', 'Jan'], 'Pola nick nie ma, więc działa wartość podana w asText().', M('', 'JsonNode root = mapper.readTree("{\\"name\\": \\"Jan\\"}");\nSystem.out.println(root.path("nick").asText("brak"));')),
    26: Q('D', 'Jak przejść po tablicy w JsonNode?', ['Zamienić ją na String', 'Metodą split()', 'Trzeba własnej klasy', 'Zwykłą pętlą for (JsonNode x : tablica)'], 'Gdy pola nie ma, a użyto path(), pętla po prostu się nie wykona.'),
    27: Q('B', 'Pole age zawiera tekst "abc". Co da root.path("age").asInt()?', ['Wyjątek', '0', '-1', 'null'], 'Błąd przechodzi po cichu. Sprawdź isInt() albo podaj wartość, która zwróci uwagę, np. asInt(-1).'),
    28: Q('A', 'Jak najkrócej sięgnąć do miasta w {"user": {"address": {"city": "Łódź"}}}?', ['root.at("/user/address/city")', 'root.get("user.address.city")', 'root.path("city")', 'root.find("user", "city")'], 'Metody get() i path() nie znają kropek. Szukałyby pola o takiej dosłownej nazwie.'),
    29: Q('C', 'Jak zmienić wartość w drzewie?', ['Nie da się', 'Przez JsonNode.set("pole", wartość)', 'Przez ObjectNode, np. put()', 'Przez zmianę tekstu'], 'JsonNode tylko pokazuje dane. Obiekt { } po rzutowaniu na ObjectNode można zmieniać.'),
    30: Q('A', 'Co robi node.put("city", "Łódź"), gdy pole city już jest?', ['Zastępuje wartość', 'Dodaje drugie pole city', 'Rzuca wyjątek', 'Nic'], 'Zachowuje się jak put() w mapie: jedna nazwa, jedna wartość.'),
    31: Q('C', 'Co robi mapper.convertValue(mapa, Person.class)?', ['Zapisuje mapę do pliku', 'Sprawdza typ mapy', 'Tworzy Person z wartości mapy', 'Zamienia obiekt Person na mapę'], 'Działa jak zapis i odczyt, ale bez tekstu po drodze. Nazwy muszą się zgadzać.'),
    32: Q('D', 'Jak uzyskać JSON z wcięciami?', ['mapper.setPrettyPrinting()', 'mapper.toPrettyJson(obiekt)', 'writeValueAsString(obiekt, true)', 'writerWithDefaultPrettyPrinter()'], 'Potem wywołujesz na nim writeValueAsString(). Pierwsza nazwa pochodzi z Gsona.'),
    33: Q('D', 'root.path("name") wypisuje "Ola" w cudzysłowie. Jak dostać sam tekst?', ['Przez replace()', 'Przez toString()', 'Przez substring()', 'Przez asText()'], 'toString() daje zapis JSON, czyli tekst razem z cudzysłowami.'),
    34: Q('A', 'Z dużego drzewa potrzebujesz sekcji database jako rekordu. Co użyć?', ['mapper.treeToValue(węzeł, Database.class)', 'węzeł.toString()', 'new Database(węzeł)', 'mapper.readTree(węzeł)'], 'Resztę dokumentu możesz pominąć i nie tworzyć dla niej klas.'),
    35: Q('C', 'Łączysz dwa obiekty przez base.setAll(changes). Oba mają pole db z obiektem. Co wyjdzie?', ['Połączone pola obu db', 'Wyjątek', 'Całe db z changes', 'Całe db z base'], 'setAll() nie schodzi w głąb. Do łączenia ustawień trzeba przejść po zagnieżdżonych obiektach.'),
    36: Q('A', 'Mapa z kluczami tekstowymi po zapisie to w JSON:', ['Obiekt { }', 'Tablica [ ]', 'Tekst', 'Lista par'], 'Klucze stają się nazwami pól, a wartości ich zawartością.'),
    37: Q('A', 'Co będzie na liście po readValue(json, List.class) dla listy osób?', ['Mapy', 'Obiekty Person', 'Teksty', 'null'], 'Jackson nie zna klasy elementów. Podaj new TypeReference<List<Person>>() {}.'),
    38: Q('C', 'Jak odczytać List<Person>?', ['readValue(json, List<Person>.class)', 'readValue(json, Person.class)', 'readValue(json, new TypeReference<List<Person>>() {})', 'readTree(json, Person.class)'], 'Pierwszy zapis się nie skompiluje. Odpowiednikiem w Gsonie jest TypeToken.'),
    39: Q('D', 'Przechodzisz nieznane drzewo. Jak rozpoznać, co jest w węźle?', ['Po długości tekstu', 'Po nazwie pola', 'Przez getClass() w Javie', 'Przez isObject(), isArray(), isTextual()'], 'Dla obiektu i tablicy metoda wywołuje samą siebie na elementach.'),
    40: Q('B', 'Jak porównać dwa JSON-y bez względu na kolejność pól?', ['Porównać teksty przez equals()', 'Porównać drzewa z readTree() przez equals()', 'Porównać długości', 'Posortować litery'], 'Obiekty o tych samych polach są równe w dowolnej kolejności. Uwaga: 1 i 1.0 to już różne węzły.'),
    41: Q('D', 'Plik ma milion produktów. Jak czytać je po jednym?', ['readTree(plik)', 'readValue(plik, List.class)', 'Files.readString(plik)', 'readerFor(Product.class).readValues(plik)'], 'Pozostałe sposoby wczytują wszystko do pamięci.'),
    42: Q('D', 'Kiedy JsonNode jest gorszym wyborem niż rekord?', ['Gdy potrzebna jest jedna wartość', 'Gdy pola bywają różne', 'Gdy JSON jest nieznany', 'Gdy pola są stałe i używane w wielu miejscach'], 'Rekord ma typy i podpowiedzi w edytorze. W drzewie literówka w nazwie wyjdzie dopiero w działaniu.'),
    43: Q('D', 'Co da root.path("limit").asInt(7), gdy pola limit nie ma?', ['0', 'Wyjątek', 'null', '7'], 'Bez podanej wartości domyślnej byłoby 0.'),
    44: Q('A', 'Co musi mieć pole prywatne, żeby Jackson je zapisał?', ['Getter lub @JsonProperty', 'Słowo static', 'Słowo final', 'Metodę toString() lub equals()'], 'Adnotacja przy polu mówi wprost: to pole ma być w JSON-ie.'),
    45: Q('B', 'JSON ma pole, którego nie ma w klasie. Co zrobi Jackson bez ustawień?', ['Pominie je', 'Rzuci wyjątek z nazwą pola', 'Doda je do klasy', 'Zwróci null'], 'Wyłączysz to przez FAIL_ON_UNKNOWN_PROPERTIES lub @JsonIgnoreProperties(ignoreUnknown = true).'),
    46: Q('D', 'Serwer partnera co miesiąc dodaje pola do odpowiedzi. Jak ustawić Jacksona?', ['Zmieniać klasę co miesiąc', 'Czytać tylko teksty', 'Łapać każdy wyjątek', 'Pomijać nieznane pola'], 'Nowe pole nie zepsuje wtedy odczytu tych, które znasz. Spring Boot ustawia to tak sam.'),
    47: Q('C', 'Co wypisze:', ['null', 'wyjątek', '0', 'brak'], 'Brakujące pole Jackson zostawia puste, tak jak Gson. Zgłasza tylko pola nadmiarowe.', M('record Book(String title, int year) {}', 'Book book = mapper.readValue("{\\"title\\": \\"Lód\\"}", Book.class);\nSystem.out.println(book.year());')),
    48: Q('A', 'JSON ma "year": 1.5, a pole jest int. Co zrobi Jackson bez ustawień?', ['Wpisze 1', 'Rzuci wyjątek', 'Wpisze 2', 'Wpisze 0'], 'Obcina ułamek bez ostrzeżenia. Wyłącz ACCEPT_FLOAT_AS_INT, jeśli ma to być błąd.'),
    49: Q('D', 'Enum ma RED i GREEN, a w JSON-ie jest "BLUE". Co zrobi Jackson?', ['Wpisze null', 'Wpisze RED', 'Pominie pole', 'Rzuci wyjątek z listą dozwolonych nazw'], 'Gson w tym miejscu po cichu wpisałby null.'),
    50: Q('B', 'LocalDate w zwykłym ObjectMapper powoduje wyjątek. Czego brakuje?', ['Gettera dla daty', 'Modułu JavaTimeModule', 'Adnotacji @Date przy polu', 'Nowszej Javy'], 'Jest w bibliotece jackson-datatype-jsr310. Spring Boot dołącza go sam.'),
    51: Q('B', 'Po dodaniu JavaTimeModule data wychodzi jako [2026,3,15]. Jak dostać "2026-03-15"?', ['Zamienić datę na String', 'Wyłączyć WRITE_DATES_AS_TIMESTAMPS', 'Dodać @JsonIgnore', 'Użyć starej klasy Date'], 'To ustawienie SerializationFeature. Spring Boot wyłącza je za ciebie.'),
    52: Q('A', 'Data ma wyglądać tak: 15.03.2026. Co dopisać przy polu?', ['@JsonFormat(pattern = "dd.MM.yyyy")', '@JsonProperty("dd.MM.yyyy")', '@JsonInclude("date")', '@DateFormat'], 'Między programami lepiej jednak zostawić zapis rok-miesiąc-dzień.'),
    53: Q('A', 'Pole password jest transient, ale klasa ma getPassword(). Czy hasło trafi do JSON-a?', ['Tak, liczy się getter', 'Nie, transient wystarczy', 'Nie, będzie null', 'Tak, ale zaszyfrowane'], 'Użyj @JsonIgnore albo osobnego rekordu bez hasła.'),
    54: Q('C', 'Czemu osobny rekord PublicUser jest bezpieczniejszy niż @JsonIgnore w User?', ['Jest krótszy', 'Działa bez Jacksona', 'Nowe pole w User samo się nie ujawni', 'Szyfruje dane'], 'Przy @JsonIgnore wystarczy zapomnieć o adnotacji przy następnym tajnym polu.'),
    55: Q('D', 'Zamówienie wskazuje na klienta, a klient na zamówienie. Co zrobi writeValueAsString()?', ['Zapisze każdy raz', 'Zwróci null', 'Pominie klienta', 'Rzuci wyjątek'], 'Zapis schodziłby w głąb bez końca. Zapisz numer klienta albo oznacz jedną stronę @JsonIgnore.'),
    56: Q('B', 'Encja z bazy zwrócona prosto z kontrolera. Jaki jest typowy kłopot?', ['Brak wcięć', 'Pętla powiązań lub ujawnione pola', 'Za krótki JSON', 'Brak konstruktora'], 'Zwracaj rekord z tym, co klient naprawdę potrzebuje.'),
    57: Q('C', 'JsonProcessingException trzeba złapać lub zadeklarować. Czemu?', ['Bo jest rzadki', 'Bo to błąd pamięci', 'Bo kompilator pilnuje tego rodzaju wyjątków', 'Bo tak ustawiono mapper'], 'Dziedziczy po IOException. W Jacksonie 3 to się zmieniło i kompilator już nie wymaga.'),
    58: Q('A', 'Kod łapie wyjątek z readValue() i zwraca pusty obiekt. Co jest nie tak?', ['Nikt się nie dowie, że dane były złe', 'Kod jest za długi', 'Wyjątek poleci drugi raz', 'Nic, to dobry sposób'], 'Zapisz powód w logu i zgłoś błąd. Pusty obiekt wygląda jak prawdziwe dane.'),
    59: Q('D', 'Wyjątek mówi: „through reference chain: Order["items"]->ArrayList[2]->Item["price"]”. Gdzie jest błąd?', ['W pierwszym zamówieniu', 'W polu items', 'W polu price drugiej pozycji', 'W polu price trzeciej pozycji'], 'Indeksy liczy się od zera, więc [2] to trzeci element.'),
    60: Q('B', 'Jak często tworzyć new ObjectMapper()?', ['Przy każdym zapisie', 'Raz i używać wszędzie', 'Raz na każdą klasę danych', 'Raz na wątek'], 'Zapamiętuje, co wie o klasach, więc tworzenie go od nowa jest wolne. Ustawiony może służyć wielu wątkom.'),
    61: Q('B', 'Zmieniasz ustawienia mappera, gdy inne wątki już go używają. Czy to dobry pomysł?', ['Tak, to bezpieczne', 'Nie, ustaw go raz na początku', 'Tak, jeśli robisz to szybko', 'Nie, ustawień nie da się zmienić'], 'Skutek może być nieprzewidywalny. Do innych ustawień zrób kopię: mapper.copy().'),
    62: Q('C', 'Jeden zapis ma mieć wcięcia, reszta nie. Co zrobić?', ['Zmienić mapper i cofnąć', 'Utworzyć nowy mapper za każdym razem', 'Użyć writerWithDefaultPrettyPrinter() w tym miejscu', 'Dodać spacje ręcznie'], 'Zwraca osobny obiekt do zapisu, a ustawienia mappera zostają bez zmian.'),
    63: Q('B', 'Co wypisze:', ['wyjątek', '{"fullName":"Jan Kot"}', '{}', '{"first":"Jan","last":"Kot"}'], 'Pola są prywatne i bez getterów, więc widać tylko to, co daje getFullName().', M('class Person {\n    private String first = "Jan", last = "Kot";\n\n    public String getFullName() {\n        return first + " " + last;\n    }\n}', 'System.out.println(mapper.writeValueAsString(new Person()));')),
    64: Q('C', 'Metoda isActive() w klasie. Jakie pole pojawi się w JSON-ie?', ['isActive', 'getActive', 'active', 'Żadne'], 'Przedrostki get i is są usuwane. W rekordzie składnik boolean active też da active.'),
    65: Q('B', 'Pusty tekst "" podany do readValue(). Co się stanie?', ['Zwróci null', 'Rzuci wyjątek', 'Zwróci pusty obiekt', 'Zwróci {}'], 'Komunikat: No content to map. Gson zwróciłby null.'),
    66: Q('B', 'Czy Jackson przyjmie {name: "Ola"} bez cudzysłowu przy nazwie?', ['Tak, zawsze', 'Nie, chyba że to włączysz', 'Tak, ale zgubi wartość', 'Nie, i nie da się tego włączyć'], 'Domyślnie trzyma się zasad JSON. Gson takie teksty przepuszcza.'),
    67: Q('B', 'Jak zbudować mały JSON bez klas i bez sklejania tekstu?', ['String.format()', 'mapper.createObjectNode() i put()', 'StringBuilder', 'readTree("")'], 'Cudzysłowy i ukośniki w wartościach zabezpieczą się same.'),
    68: Q('B', 'Pole email może nie wystąpić, a pole id musi. Jak je odczytać z drzewa?', ['Oba przez get()', 'path("email") i required("id")', 'Oba przez path()', 'required("email") i get("id")'], 'Brak id wyjdzie od razu z nazwą pola, a brak email obsłuży wartość domyślna.'),
    69: Q('C', 'root.has("phone") daje true, a wartość to null. Która metoda odróżni taki przypadek?', ['has("phone")', 'get("phone") == null', 'hasNonNull("phone")', 'size()'], 'Pole jest, ale puste. get() zwróci węzeł NullNode, a nie null z Javy.'),
    70: Q('C', 'W drzewie jest "phone": null. Co da root.get("phone").asText()?', ['Wyjątek', 'null z Javy', 'Tekst „null”', 'Pusty tekst'], 'Łatwo zapisać go potem jako numer telefonu. Bezpieczniej: path("phone").asText("").'),
    71: Q('B', 'Kwoty z JSON-a czytasz do drzewa i sumujesz przez asDouble(). Jaki błąd grozi?', ['Wyjątek przy każdej sumie', 'Zgubione grosze', 'Podwójne liczenie', 'Zmiana waluty'], 'Użyj rekordu z BigDecimal albo włącz USE_BIG_DECIMAL_FOR_FLOATS.'),
    72: Q('D', 'Pole w rekordzie to BigDecimal, w JSON-ie 0.10. Co dostaniesz?', ['0.1000000000000000055', '0', 'Wyjątek', 'Dokładnie 0.10'], 'Jackson czyta cyfry bez przechodzenia przez double. Kłopot dotyczy tylko drzewa i pól double.'),
    73: Q('A', 'Klasa ma pole port = 8080 i pusty konstruktor. W JSON-ie portu nie ma. Co będzie w obiekcie?', ['8080', '0', 'null', 'Wyjątek'], 'Jackson wywołał konstruktor i zmienia tylko pola obecne w JSON-ie. Jawny null dla int dałby 0.'),
    74: Q('D', 'Rekord nie ma wartości domyślnych. Jak ustawić port 8080, gdy go brakuje?', ['Nie da się', 'Przez @JsonIgnore', 'Przez path()', 'Typ Integer i warunek w konstruktorze rekordu'], 'if (port == null) port = 8080; w zwartym konstruktorze. Typ int nie pokaże, że pola nie było.'),
    75: Q('C', 'Konstruktor rekordu odrzuca ujemny wiek. Co zobaczysz przy odczycie takich danych?', ['Rekord z wiekiem 0', 'null', 'Wyjątek Jacksona z twoim komunikatem', 'Rekord z ujemnym wiekiem'], 'Twój wyjątek jest opakowany, ale treść zostaje w komunikacie i w getCause().'),
    76: Q('C', 'Do czego służy @JsonCreator?', ['Do tworzenia plików', 'Do nazw pól', 'Do wskazania konstruktora używanego przy odczycie', 'Do tworzenia mappera'], 'Parametry oznacz @JsonProperty. Przydaje się dla klas bez pustego konstruktora.'),
    77: Q('C', 'Klasa Box jest wewnętrzna i nie ma słowa static. readValue(json, Box.class) rzuca wyjątek. Czemu?', ['Box to zła nazwa', 'JSON jest za krótki', 'Do jej utworzenia trzeba obiektu klasy zewnętrznej', 'Brakuje getterów'], 'Dopisz static albo użyj rekordu, który jest static sam z siebie.'),
    78: Q('B', 'JSON ma "Name", a rekord składnik name. Co zrobi Jackson bez ustawień?', ['Dopasuje je', 'Zgłosi nieznane pole Name', 'Wpisze pusty tekst', 'Zmieni nazwę w rekordzie'], 'Wielkość liter ma znaczenie. Można to złagodzić ustawieniem ACCEPT_CASE_INSENSITIVE_PROPERTIES.'),
    79: Q('A', 'Wszystkie nazwy w API mają postać first_name. Co jest wygodniejsze niż adnotacja przy każdym polu?', ['Strategia SNAKE_CASE w mapperze', 'Nazwy z podkreśleniem w Javie', 'replace("_", "")', 'Osobny mapper na pole'], 'Ustawiasz raz: setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE).'),
    80: Q('A', 'Klient przysyła zmianę {"city": "Łódź"} dla istniejącego obiektu. Jak zmienić tylko to pole?', ['mapper.readerForUpdating(obiekt).readValue(json)', 'mapper.readValue(json, Person.class)', 'mapper.writeValue(json, obiekt)', 'new Person("Łódź")'], 'readValue() utworzy nowy obiekt, w którym reszta pól będzie pusta.'),
    81: Q('C', 'Interfejs Shape ma klasy Circle i Square. Jak Jackson ma je rozróżnić przy odczycie?', ['Zgadnie po polach', 'Po kolejności', 'Po polu z rodzajem, ustawionym przez @JsonTypeInfo', 'Nie da się'], 'W JSON-ie pojawi się np. "type": "circle", a klasy wymieniasz w @JsonSubTypes.'),
    82: Q('D', 'Odczytywana klasa ma być wybrana według nazwy klasy z obcego JSON-a. Czemu to groźne?', ['JSON będzie długi', 'Odczyt będzie wolny', 'Nazwy się powtarzają', 'Atakujący wskaże klasę, która zrobi coś złego'], 'Dopuszczaj tylko wymienione rodzaje, tak jak robi @JsonSubTypes.'),
    83: Q('C', 'Co wypisze:', ['true', 'wyjątek', 'false', 'null'], 'Zostaje węzeł liczby całkowitej i węzeł ułamka. Dla Jacksona to różne wartości, choć liczbowo równe.', M('', 'JsonNode a = mapper.readTree("1");\nJsonNode b = mapper.readTree("1.0");\nSystem.out.println(a.equals(b));')),
    84: Q('A', 'Jak napisać test, który sprawdza odpowiedź JSON i nie psuje się od odstępów?', ['Porównać drzewa z readTree()', 'Porównać całe teksty', 'Sprawdzić długość', 'Porównać zrzuty ekranu'], 'Odstępy i kolejność pól przestają mieć znaczenie, a wartości nadal są sprawdzane.'),
    85: Q('C', 'Odpowiedź serwera ma 50 pól, a potrzebujesz dwóch. Co jest rozsądne?', ['Klasa z 50 polami', 'Wyrażenie regularne', 'Rekord z dwoma polami i pomijanie reszty', 'Zapis do pliku'], 'Mniej kodu i mniej miejsc, które popsuje zmiana po stronie serwera.'),
    86: Q('D', 'W projekcie ze Springiem tworzysz własny new ObjectMapper(). Co może się nie zgadzać?', ['Nazwa klasy', 'Wersja Javy', 'Kodowanie', 'Zapis dat i traktowanie nieznanych pól'], 'Wstrzyknij mapper Springa, a zapis będzie taki sam jak w odpowiedziach serwera.'),
    87: Q('D', 'Pole byte[] zawiera małe zdjęcie. Jak zapisze je Jackson?', ['Jako tablicę liczb', 'Jako plik obok', 'Pominie je', 'Jako tekst Base64'], 'Przy odczycie do byte[] zamieni je z powrotem. Dane będą o około jedną trzecią dłuższe.'),
    88: Q('B', 'json.replace("20", "21") ma zmienić wiek. Czemu to zły sposób?', ['replace() nie działa na JSON', 'Zmieni też inne miejsca z 20', 'Zepsuje kodowanie', 'Zmieni tylko pierwsze wystąpienie'], 'Np. rok 2020 stanie się 2121. Zmień jeden węzeł przez put() albo pole obiektu.'),
    89: Q('B', 'readValue("{\\"title\\": \\"a\\"} śmieci", Book.class). Co zrobi Jackson bez ustawień?', ['Rzuci wyjątek', 'Odczyta obiekt i pominie resztę', 'Zwróci null', 'Doda resztę do tytułu'], 'Dokładniejsze sprawdzanie włącza FAIL_ON_TRAILING_TOKENS.'),
    90: Q('B', 'Pole Optional<String> w rekordzie, zwykły ObjectMapper. Co się stanie przy zapisie?', ['Zapisze sam tekst', 'Wyjątek, potrzebny jest moduł', 'Zapisze null', 'Pominie pole'], 'Pomaga Jdk8Module, ale prościej trzymać zwykły String, który może być null.'),
    91: Q('B', 'Gson czy Jackson w nowym projekcie Spring Boot?', ['Gson, bo ma mniej ustawień', 'Jackson, bo już tam jest', 'Oba naraz', 'Żaden, tylko split()'], 'Dodatkowa biblioteka to druga lista zasad i ryzyko różnych zapisów tych samych danych.'),
    92: Q('B', 'Przechodzisz z Gsona na Jacksona. Co sprawdzić w pierwszej kolejności?', ['Kolory w edytorze', 'null, gettery i nieznane pola', 'Nazwy plików', 'Wersję Mavena'], 'W tych trzech miejscach biblioteki domyślnie działają inaczej.'),
    93: Q('D', 'W klasie z Gsona jest @SerializedName("full_name"). Co zrobi z nią Jackson?', ['Użyje jej', 'Rzuci wyjątek', 'Zamieni ją na swoją', 'Pominie ją i użyje nazwy z klasy'], 'Każda biblioteka zna tylko swoje adnotacje. Potrzebne jest @JsonProperty.'),
    94: Q('B', 'Import tools.jackson.databind zamiast com.fasterxml.jackson.databind. Skąd ta różnica?', ['To podróbka', 'To Jackson 3, z nową nazwą pakietu', 'To Gson', 'To wersja dla Androida'], 'Wersja 2 ma pakiet com.fasterxml. Przykłady z sieci sprawdź więc pod kątem wersji.'),
    95: Q('C', 'Zapisujesz List<Shape>, a elementy mają @JsonTypeInfo na Shape. W JSON-ie brakuje pola type. Co pomoże?', ['Dodać gettery', 'Dodać wcięcia', 'Podać typ: writerFor(new TypeReference<List<Shape>>() {})', 'Użyć Set'], 'Lista sama nie pamięta typu elementów. Lista jako pole rekordu nie ma tego kłopotu.'),
    96: Q('C', 'Własny moduł, adapter, dziesięć ustawień. Gdzie to trzymać?', ['W każdej klasie osobno', 'W main', 'W jednym miejscu tworzącym mapper', 'W komentarzu'], 'Inaczej dwie części programu zaczną zapisywać te same dane różnie.'),
    97: Q('D', 'Która para błąd i naprawa pasuje?', ['Nieznane pole: dodać gettery', 'Brak getterów: wyłączyć nieznane pola', 'Zła data: dodać @JsonIgnore', 'Brak konstruktora: użyć rekordu'], 'Nieznane pole naprawia ignoreUnknown, a brak getterów: gettery lub rekord.'),
    98: Q('C', 'Użytkownik sam wpisuje JSON i widzi komunikat błędu. Co pokazać?', ['Cały stos wywołań z serwera', 'Samo „błąd”', 'Numer linii i nazwę pola', 'Nazwę klasy w Javie'], 'Linię da e.getLocation().getLineNr(). Szczegóły techniczne zostaw w logu.'),
    99: Q('B', 'Zapis obiektu do JSON-a i z powrotem w teście. Co on sprawdzi?', ['Wygląd JSON-a', 'Czy żadne pole nie ginie po drodze', 'Szybkość serwera', 'Poprawność danych klienta'], 'Rekordy porównasz przez equals(). Osobny test z zapisanym starym JSON-em wykryje zmianę nazwy pola.'),
    100: Q('C', 'Które zdanie o Jacksonie jest prawdziwe?', ['Domyślnie pomija null', 'Czyta prywatne pola bez getterów', 'Domyślnie zgłasza nieznane pola', 'Zwraca null dla pustego tekstu'], 'Pozostałe trzy zdania opisują Gsona, z którym łatwo go pomylić.'),
  },
  grafiki: [
    { plik: 'q-gson', pytania: [9, 18, 45, 49, 65, 92], svg: ['warstwy', { title: 'Zachowanie bez żadnych ustawień',
      alt: 'Jackson zapisuje null, zgłasza nieznane pola i enumy, rzuca przy pustym tekście, patrzy na gettery. Gson odwrotnie.',
      rows: [{ name: 'pole z null', desc: 'Gson: pominięte', tag: 'zapisane', tone: 'net' }, { name: 'nieznane pole', desc: 'Gson: pominięte', tag: 'wyjątek', tone: 'no' }, { name: 'nieznany enum', desc: 'Gson: null', tag: 'wyjątek', tone: 'no' }, { name: 'pusty tekst', desc: 'Gson: null', tag: 'wyjątek', tone: 'no' }, { name: 'pole prywatne', desc: 'Gson: czyta wprost', tag: 'przez getter', tone: 'host' }], note: 'Po prawej Jackson, w środku Gson.' }] },
    { plik: 'q-getter', pytania: [19, 20, 44, 53, 63, 64], svg: ['warstwy', { title: 'Co Jackson zobaczy w klasie?',
      alt: 'Prywatne pole bez gettera nie. Getter, metoda is, pole publiczne i adnotacja tak.',
      rows: [{ name: 'private String a', desc: 'bez gettera', tag: 'nie widać', tone: 'no' }, { name: 'getFullName()', desc: 'nawet bez takiego pola', tag: 'fullName', tone: 'ok' }, { name: 'isActive()', desc: 'metoda zwraca boolean', tag: 'active', tone: 'ok' }, { name: 'public String b', desc: 'pole publiczne', tag: 'b', tone: 'ok' }, { name: '@JsonProperty', desc: 'przy polu prywatnym', tag: 'widać', tone: 'ok' }], note: 'W rekordzie widać wszystkie składniki.' }] },
    { plik: 'q-haslo', pytania: [12, 16, 54], svg: ['warstwy', { title: 'Hasło w klasie User',
      alt: 'Zwykłe pole wychodzi na zewnątrz, JsonIgnore blokuje obie strony, WRITE_ONLY tylko zapis.',
      rows: [{ name: 'zwykłe pole', desc: 'przyjmie i odeśle', tag: 'wyciek', tone: 'no' }, { name: '@JsonIgnore', desc: 'nie przyjmie i nie odeśle', tag: 'rejestracja?', tone: 'host' }, { name: 'WRITE_ONLY', desc: 'przyjmie, nie odeśle', tag: 'dobrze', tone: 'ok' }, { name: 'osobny rekord', desc: 'hasła w nim nie ma', tag: 'dobrze', tone: 'ok' }], note: 'Najłatwiej pilnować osobnego rekordu dla odpowiedzi.' }] },
    { plik: 'q-daty', pytania: [50, 51, 52, 86], svg: ['przeplyw', { title: 'LocalDate w Jacksonie',
      alt: 'Zwykły mapper wyjątek, z modułem tablica liczb, po wyłączeniu ustawienia tekst z datą.',
      steps: [{ code: 'zwykły', lines: ['wyjątek'], tone: 'no' }, { code: '+ moduł', lines: ['[2026,3,15]'], tone: 'host' }, { code: '- timestamps', lines: ['"2026-03-15"'], tone: 'ok' }],
      note: 'Moduł: JavaTimeModule. Ustawienie: WRITE_DATES_AS_TIMESTAMPS.' }] },
    { plik: 'q-brak', pytania: [23, 24, 68, 69, 70], svg: ['warstwy', { title: 'Nie ma pola a pole ma null',
      alt: 'Brak pola: get null, path pusty. Pole null: get NullNode, asText daje tekst null, path z domyślną działa.',
      rows: [{ name: 'brak: get()', desc: 'null z Javy, dalej wyjątek', tag: 'groźne', tone: 'no' }, { name: 'null: asText()', desc: 'tekst złożony z liter n, u, l, l', tag: 'groźne', tone: 'no' }, { name: 'path().asText("-")', desc: 'działa w obu przypadkach', tag: '-', tone: 'ok' }, { name: 'hasNonNull()', desc: 'false w obu przypadkach', tag: 'sprawdzenie', tone: 'net' }], note: 'Jeden sposób na oba kłopoty: path() z wartością domyślną.' }] },
    { plik: 'q-merge', pytania: [35, 80], svg: ['warstwy', { title: 'Łączenie {"db": {host, port}} z {"db": {port}}',
      alt: 'setAll gubi host. Łączenie w głąb zachowuje host.',
      rows: [{ name: 'setAll()', desc: 'całe db z drugiego obiektu', tag: 'host zniknął', tone: 'no' }, { name: 'łączenie w głąb', desc: 'metoda wywołuje samą siebie', tag: 'host i port', tone: 'ok' }], note: 'Przy ustawieniach prawie zawsze chodzi o drugi sposób.' }] },
  ],
};
