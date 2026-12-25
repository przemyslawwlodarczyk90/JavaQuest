// 04/19 JSON
const R = String.raw;
const wc = s => s.split('\n').map(x => x ? '    ' + x : x).join('\n');
// dzielenie po znaku, ale tylko poza tekstami i nawiasami
const SPLIT = R`// Dzieli tekst po podanym znaku, ale tylko poza cudzysłowami i nawiasami
static List<String> split(String text, char separator) {
    List<String> parts = new ArrayList<>();
    int depth = 0, start = 0;
    boolean inString = false;
    for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);
        if (inString) {
            if (c == '\\') i++; // pomiń znak po ukośniku, np. \"
            else if (c == '"') inString = false;
        } else if (c == '"') {
            inString = true;
        } else if (c == '{' || c == '[') {
            depth++;
        } else if (c == '}' || c == ']') {
            depth--;
        } else if (c == separator && depth == 0) {
            parts.add(text.substring(start, i).trim());
            start = i + 1;
        }
    }
    String last = text.substring(start).trim();
    if (!parts.isEmpty() || !last.isEmpty()) parts.add(last);
    return parts;
}

// Usuwa pierwszy i ostatni znak: nawiasy albo cudzysłowy
static String inside(String text) {
    String trimmed = text.trim();
    return trimmed.substring(1, trimmed.length() - 1);
}`;
const FLAT = R`// Obiekt JSON jako mapa: nazwa -> wartość zapisana w JSON
static Map<String, String> parse(String json) {
    Map<String, String> result = new LinkedHashMap<>();
    for (String pair : split(inside(json), ',')) {
        List<String> parts = split(pair, ':');
        result.put(inside(parts.get(0)), parts.get(1));
    }
    return result;
}`;
const BAL = R`static boolean isBalanced(String json) {
    Deque<Character> open = new ArrayDeque<>();
    boolean inString = false;
    for (int i = 0; i < json.length(); i++) {
        char c = json.charAt(i);
        if (inString) {
            if (c == '\\') i++;
            else if (c == '"') inString = false;
        } else if (c == '"') {
            inString = true;
        } else if (c == '{' || c == '[') {
            open.push(c);
        } else if (c == '}' || c == ']') {
            if (open.isEmpty() || open.pop() != (c == '}' ? '{' : '[')) return false;
        }
    }
    return open.isEmpty() && !inString;
}`;
const M = (metody, main) => 'import java.util.*;\n\npublic class Main {\n' + (metody ? wc(metody) + '\n\n' : '') + '    public static void main(String[] args) {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const L = ['util.ArrayList', 'util.List'], LM = [...L, 'util.LinkedHashMap', 'util.Map'], DQ = ['util.ArrayDeque', 'util.Deque'];
const main = (body, wyj) => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Obiekt zapisany przez `ObjectOutputStream` odczyta tylko program w Javie, i to z tą samą klasą. JSON odczyta każdy: przeglądarka, telefon, Python, a nawet człowiek w notatniku. Poznasz jego zasady i najczęstsze błędy.' },
    { naglowek: 'Czym jest JSON — i czym NIE jest', nowyNaglowek: 'Tekst z umówionym zapisem', tekst: 'JSON to zwykły tekst zapisany według prostych zasad. Składa się z dwóch rzeczy:\n- obiekt `{ }`: pary „nazwa”: wartość, jak mapa,\n- tablica `[ ]`: wartości po kolei, jak lista.\n\nNazwa wzięła się od JavaScriptu, ale JSON nie należy do żadnego języka. Nie jest też programem ani biblioteką.' },
    { naglowek: 'JSON jako uniwersalny język migowy dla programów', nowyNaglowek: 'Jak opis na paczce', tekst: 'Każdy magazyn ma własne półki, ale opis na paczce wygląda wszędzie tak samo: nadawca, adres, waga. Program też trzyma dane po swojemu, a do wysyłki przepisuje je na wspólny opis, czyli JSON.' },
    { naglowek: 'Sześć typów wartości JSON', tekst: 'Wartość to zawsze jeden z sześciu typów. Nie ma osobnego typu dla daty ani dla pliku.', kod: `"Ola"            tekst, zawsze w podwójnym cudzysłowie
42   3.14  -5    liczba, bez podziału na int i double
true   false     prawda albo fałsz, małymi literami
null             brak wartości
{ "a": 1 }       obiekt
[1, 2, 3]        tablica`, grafika: { plik: 'typy', svg: ['warstwy', { title: 'Wartość w JSON i w Javie',
      alt: 'Tekst to String, liczba int, long, double lub BigDecimal, obiekt klasa lub mapa, tablica lista.',
      rows: [{ name: '"Ola"', desc: 'String', tag: 'tekst', tone: 'net' }, { name: '42', desc: 'int, long, double albo BigDecimal', tag: 'liczba', tone: 'net' }, { name: 'true', desc: 'boolean', tag: 'prawda/fałsz', tone: 'net' }, { name: 'null', desc: 'null', tag: 'brak', tone: 'brak' }, { name: '{ "a": 1 }', desc: 'obiekt klasy, rekord albo Map', tag: 'obiekt', tone: 'ok' }, { name: '[1, 2]', desc: 'List albo tablica', tag: 'tablica', tone: 'vio' }], note: 'Który typ liczby wybrać, decyduje program, a nie JSON.' }] } },
    { naglowek: 'Prosty dokument JSON', nowyNaglowek: 'Przykład', tekst: 'Wartością może być kolejny obiekt lub tablica, więc dane można dowolnie zagnieżdżać:', kod: `{
  "name": "Anna Nowak",
  "age": 30,
  "student": false,
  "email": null,
  "address": { "city": "Łódź", "zip": "90-001" },
  "hobbies": ["szachy", "rower"]
}` },
    { naglowek: 'Praktyczny przypadek: zapis wieloliniowego JSON jako text block', nowyNaglowek: 'Praktyka: JSON w kodzie Javy', tekst: 'W zwykłym tekście przed każdym cudzysłowem trzeba pisać `\\"`. W bloku tekstu `"""` nie trzeba. Wspólne wcięcie z lewej strony Java usunie sama.', kod: `String plain = "{\\"name\\": \\"Ola\\", \\"age\\": 30}";

String block = """
        {
          "name": "Ola",
          "age": 30
        }
        """;` },
    { naglowek: 'Co dzieje się przy ręcznym sprawdzaniu zbalansowania nawiasów JSON', nowyNaglowek: 'Jak program czyta JSON', tekst: 'Czyta znak po znaku i pamięta dwie rzeczy: jak głęboko jest w nawiasach i czy właśnie jest w środku tekstu.\n\n1. Po `"` zaczyna się tekst i trwa do następnego `"`.\n2. W środku tekstu nawiasy, przecinki i dwukropki to zwykłe znaki.\n3. `\\"` nie kończy tekstu, bo to cudzysłów należący do treści.\n4. Poza tekstem `{` i `[` zwiększają głębokość, a `}` i `]` zmniejszają.\n\nDlatego `split(",")` na całym JSON-ie prędzej czy później zawiedzie.', grafika: { plik: 'czytanie', svg: ['przeplyw', { title: 'Czytanie: {"a": "x, }"}',
      alt: 'Nawias otwiera obiekt, tekst x przecinek nawias jest treścią, ostatni nawias zamyka obiekt.',
      steps: [{ code: '{', lines: ['głębokość 1'], tone: 'net' }, { code: '"a":', lines: ['nazwa pola'], tone: 'vio' }, { code: '"x, }"', lines: ['sam tekst,', 'nie liczymy'], tone: 'ok' }, { code: '}', lines: ['głębokość 0,', 'koniec'], tone: 'net' }],
      note: 'Przecinek i nawias w cudzysłowie należą do treści.' }] } },
    { naglowek: 'JSON nie rozróżnia int od double — jest tylko „number”', nowyNaglowek: 'Liczby, daty i znaki specjalne', tekst: '- `007`, `+5`, `.5` i `NaN` to błędy. Numery z zerem na początku zapisuj jako tekst.\n- JavaScript gubi cyfry w liczbach większych niż około 9 biliardów. Długie identyfikatory wysyłaj jako tekst.\n- Datę zapisuj jako tekst, np. `"2026-03-15"`.\n- W tekście ukośnik i cudzysłów zapisujesz jako `\\\\` i `\\"`, a nową linię jako `\\n`.\n- Polskie litery wpisujesz normalnie, a plik zapisujesz w UTF-8.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Odpowiedzi serwerów dla stron i aplikacji.\n- Pliki ustawień, np. `package.json`.\n- Wymiana danych między programami w różnych językach.\n- Logi, które ma czytać program.' },
    { naglowek: 'Pułapka: przecinek po ostatnim elemencie (trailing comma)', nowyNaglowek: 'Pułapka: przecinek na końcu', tekst: 'Po ostatnim elemencie nie wolno dać przecinka. Java czy JavaScript często na to pozwalają, a JSON nie. Równie częste błędy: pojedyncze cudzysłowy, nazwy pól bez cudzysłowu i komentarze. Każdy z nich psuje cały dokument, a nie tylko jedną linię.' },
    { naglowek: 'Trailing comma po ostatnim polu', nowyNaglowek: 'Cztery błędy naraz', tekst: 'Jedna biblioteka wybaczy część z nich, inna odrzuci całość. Nie licz na wyrozumiałość odbiorcy:', kod: `{
  name: "Ola",       // nazwa bez cudzysłowu
  'city': "Łódź",    // pojedynczy cudzysłów
  "age": 30,         // przecinek po ostatnim polu
}                    // no i komentarze` },
    { naglowek: 'Naprawa: bez przecinka po ostatnim elemencie', nowyNaglowek: 'Poprawny zapis', tekst: 'Nazwy w podwójnym cudzysłowie, przecinki tylko między polami, bez komentarzy:', kod: `{
  "name": "Ola",
  "city": "Łódź",
  "age": 30
}` },
    { naglowek: 'Kiedy JSON, a kiedy XML', nowyNaglowek: 'JSON czy XML?', tekst: 'XML to starszy format ze znacznikami: `<age>30</age>`.\n- JSON: dane między programami, serwery, ustawienia. Krótszy i ma liczby oraz `true`/`false`.\n- XML: dokumenty z tekstem i formatowaniem, starsze systemy, urzędy, `pom.xml` w Mavenie.\n\nZwykle nie wybierasz. Używasz tego, czego oczekuje druga strona.' },
    { naglowek: 'Podsumowanie', tekst: 'JSON to tekst złożony z obiektów `{ }` i tablic `[ ]`. Wartość może być tekstem, liczbą, `true`/`false`, `null`, obiektem albo tablicą. Nazwy pól są zawsze w podwójnym cudzysłowie, a po ostatnim elemencie nie ma przecinka. Nie sklejaj JSON-a ręcznie i nie dziel go przez `split()`. Od tego są biblioteki z dwóch następnych lekcji.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zapisz w bloku tekstu produkt: nazwa Laptop, cena 3499.99, dostępny: tak, kategoria Elektronika. Wypisz go. Które wartości mają cudzysłów?', hint: 'Cudzysłów mają teksty i wszystkie nazwy pól. Liczby oraz true zapisuje się bez niego.', solution: main(`String product = """
        {
          "name": "Laptop",
          "price": 3499.99,
          "available": true,
          "category": "Elektronika"
        }
        """;
System.out.println(product);`) },
    2: { prompt: 'Zamień List<Integer> na tablicę JSON, np. [7, 13, 21]. Zrób to przez Collectors.joining(). Sprawdź też pustą listę.', hint: 'Collectors.joining(", ", "[", "]") doda nawiasy także wtedy, gdy lista jest pusta.', solution: imp('util.List', 'util.stream.Collectors') + `static String toJson(List<Integer> numbers) {
    return numbers.stream().map(String::valueOf).collect(Collectors.joining(", ", "[", "]"));
}

` + main(`System.out.println(toJson(List.of(7, 13, 21))); // [7, 13, 21]
System.out.println(toJson(List.of()));           // []`) },
    3: { prompt: 'Dla {"title": "Wiedźmin", "year": 1990, "tags": ["fantasy"], "series": {"parts": 8}, "sold": true, "rating": null} wypisz przy każdym polu nazwę typu. Typ rozpoznaj po pierwszym znaku wartości.', hint: '" to tekst, { obiekt, [ tablica, t lub f prawda/fałsz, n null, a cyfra lub minus liczba.', solution: imp('util.LinkedHashMap', 'util.Map') + R`static String type(String value) {
    return switch (value.charAt(0)) {
        case '"' -> "tekst";
        case '{' -> "obiekt";
        case '[' -> "tablica";
        case 't', 'f' -> "prawda/fałsz";
        case 'n' -> "null";
        default -> "liczba";
    };
}

` + main(R`Map<String, String> fields = new LinkedHashMap<>();
fields.put("title", "\"Wiedźmin\"");
fields.put("year", "1990");
fields.put("tags", "[\"fantasy\"]");
fields.put("series", "{\"parts\": 8}");
fields.put("sold", "true");
fields.put("rating", "null");
fields.forEach((name, value) -> System.out.println(name + ": " + type(value)));`) },
    4: { prompt: 'Klient zmienia dane i wysyła {"phone": null} albo {}. W pierwszym przypadku telefon trzeba usunąć, w drugim zostawić. Zasymuluj to na mapach.', hint: 'map.get("phone") zwraca null w obu przypadkach. Odróżni je containsKey().', solution: imp('util.HashMap', 'util.Map') + `static String update(Map<String, String> change) {
    if (!change.containsKey("phone")) return "telefon bez zmian";
    return change.get("phone") == null ? "telefon usunięty" : "nowy telefon: " + change.get("phone");
}

` + main(`Map<String, String> withNull = new HashMap<>();
withNull.put("phone", null);
System.out.println(update(withNull));                 // telefon usunięty
System.out.println(update(Map.of()));                 // telefon bez zmian
System.out.println(update(Map.of("phone", "500")));   // nowy telefon: 500`) },
    5: { prompt: 'Kolega składa obiekt w pętli i zostawia przecinek na końcu: {"a": 1, "b": 2, }. Napisz toJson(mapa), która robi to dobrze.', hint: 'Przecinek jest między elementami. Zadba o to Collectors.joining().', solution: imp('util.LinkedHashMap', 'util.Map', 'util.stream.Collectors') + R`static String bad(Map<String, Integer> map) {
    String json = "{";
    for (var entry : map.entrySet()) json += "\"" + entry.getKey() + "\": " + entry.getValue() + ", ";
    return json + "}";
}

static String good(Map<String, Integer> map) {
    return map.entrySet().stream()
            .map(entry -> "\"" + entry.getKey() + "\": " + entry.getValue())
            .collect(Collectors.joining(", ", "{", "}"));
}

` + main(`Map<String, Integer> map = new LinkedHashMap<>();
map.put("a", 1);
map.put("b", 2);
System.out.println(bad(map));  // {"a": 1, "b": 2, } - niepoprawny JSON
System.out.println(good(map)); // {"a": 1, "b": 2}`) },
    6: { prompt: 'Rekord Person ma imię i rekord Address z miastem. Dopisz obu metodę toJson(). Osoba ma użyć toJson() adresu.', hint: 'Każdy rekord zapisuje tylko siebie, a zagnieżdżony obiekt wstawia jako wartość pola.', solution: R`record Address(String city) {
    String toJson() {
        return """
                {"city": "%s"}""".formatted(city);
    }
}

record Person(String name, Address address) {
    String toJson() {
        return """
                {"name": "%s", "address": %s}""".formatted(name, address.toJson());
    }
}

` + main(`System.out.println(new Person("Ala", new Address("Kraków")).toJson());
// {"name": "Ala", "address": {"city": "Kraków"}}
// Uwaga: imię z cudzysłowem zepsuje ten zapis, poprawisz to w zadaniu 10`) },
    7: { prompt: 'Zapisz samochód (Toyota, Corolla, 2022) jako JSON i jako XML. Porównaj długość obu tekstów po usunięciu wcięć.', hint: 'W XML każda nazwa pojawia się dwa razy: w znaczniku otwierającym i zamykającym.', solution: main(`String json = """
        {"brand": "Toyota", "model": "Corolla", "year": 2022}""";
String xml = """
        <car><brand>Toyota</brand><model>Corolla</model><year>2022</year></car>""";
System.out.println("JSON " + json.length() + ": " + json);
System.out.println("XML  " + xml.length() + ": " + xml);`) },
    8: { prompt: 'Dopasuj format do sytuacji: aplikacja mobilna pyta serwer, konfiguracja Mavena, eksport do arkusza, urząd z gotowym wzorem XML, dziennik zdarzeń dla programu. Zapisz to jako mapę z krótkim powodem.', hint: 'Najczęściej decyduje druga strona: czego oczekuje jej program.', solution: imp('util.LinkedHashMap', 'util.Map') + main(`Map<String, String> choice = new LinkedHashMap<>();
choice.put("aplikacja i serwer", "JSON - krótki, zna go każdy język");
choice.put("konfiguracja Mavena", "XML - Maven czyta pom.xml");
choice.put("eksport do arkusza", "CSV - wiersze i kolumny");
choice.put("urząd ze wzorem XML", "XML - tak wymaga odbiorca");
choice.put("dziennik dla programu", "JSON - jeden obiekt w linii");
choice.forEach((task, format) -> System.out.println(task + ": " + format));`) },
    9: { prompt: 'Napisz toJson(Object value), która obsłuży String, liczbę, Boolean, null, List i Map, także zagnieżdżone.', hint: 'switch po typie i wywołanie samej siebie dla elementów listy i wartości mapy.', solution: imp('util.LinkedHashMap', 'util.List', 'util.Map', 'util.stream.Collectors') + R`static String toJson(Object value) {
    return switch (value) {
        case null -> "null";
        case String text -> "\"" + text.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
        case Number number -> number.toString();
        case Boolean bool -> bool.toString();
        case List<?> list -> list.stream().map(x -> toJson(x)).collect(Collectors.joining(",", "[", "]"));
        case Map<?, ?> map -> map.entrySet().stream()
                .map(e -> toJson(e.getKey().toString()) + ":" + toJson(e.getValue()))
                .collect(Collectors.joining(",", "{", "}"));
        default -> throw new IllegalArgumentException("nieobsługiwany typ: " + value.getClass().getName());
    };
}

` + main(`Map<String, Object> person = new LinkedHashMap<>();
person.put("name", "Ola");
person.put("age", 30);
person.put("student", false);
person.put("email", null);
person.put("tags", List.of("a", List.of(1, 2)));
System.out.println(toJson(person)); // {"name":"Ola","age":30,"student":false,"email":null,"tags":["a",[1,2]]}`) },
    10: { prompt: 'Napisz quote(tekst), która zamienia dowolny tekst na poprawny tekst JSON: cudzysłów, ukośnik, nowa linia, tabulator i inne znaki sterujące. Sprawdź na: Powiedział: "cześć" oraz C:\\dane.', hint: 'Znaki poniżej spacji, które nie mają skrótu, zapisz jako \\u i cztery cyfry szesnastkowe: String.format("\\\\u%04x", (int) c).', solution: R`static String quote(String text) {
    StringBuilder out = new StringBuilder("\"");
    for (char c : text.toCharArray()) {
        switch (c) {
            case '"' -> out.append("\\\"");
            case '\\' -> out.append("\\\\");
            case '\n' -> out.append("\\n");
            case '\r' -> out.append("\\r");
            case '\t' -> out.append("\\t");
            default -> {
                if (c < ' ') out.append(String.format("\\u%04x", (int) c));
                else out.append(c);
            }
        }
    }
    return out.append('"').toString();
}

` + main(R`System.out.println(quote("Powiedział: \"cześć\"")); // "Powiedział: \"cześć\""
System.out.println(quote("C:\\dane"));             // "C:\\dane"
System.out.println(quote("a\nb\tc"));              // "a\nb\tc" w jednej linii
System.out.println(quote("Łódź"));                 // polskie litery bez zmian`) },
    11: { prompt: 'Napisz isBalanced(json): każdy nawias ma mieć swoją parę tego samego rodzaju. Nawiasy w środku tekstów pomiń. Sprawdź na 5 przykładach, także {"a": [1, 2}] i {"t": "\\"}"}.', hint: 'Otwarte nawiasy odkładaj na stos ArrayDeque. Po ukośniku w tekście pomiń następny znak.', solution: imp(...DQ) + BAL + '\n\n' + main(R`System.out.println(isBalanced("{\"a\": [1, 2]}"));      // true
System.out.println(isBalanced("{\"a\": \"tekst }\"}")); // true
System.out.println(isBalanced("{\"t\": \"\\\"}\"}"));   // true - cudzysłów i nawias są w tekście
System.out.println(isBalanced("{\"a\": [1, 2}]"));      // false - złe pary
System.out.println(isBalanced("{\"a\": 1"));            // false - brak zamknięcia`) },
    12: { prompt: 'Napisz split(tekst, znak), która dzieli tylko poza cudzysłowami i nawiasami. Wypisz nazwy pól z {"name": "Kowalski, Jan", "tags": [1, 2], "age": 30}. Porównaj ze zwykłym split(",").', hint: 'Zapamiętuj głębokość nawiasów i to, czy jesteś w tekście. Dziel, gdy głębokość wynosi 0.', solution: imp(...L) + SPLIT + '\n\n' + main(R`String json = "{\"name\": \"Kowalski, Jan\", \"tags\": [1, 2], \"age\": 30}";
System.out.println(json.split(",").length); // 5 - rozcięło nazwisko i tablicę
for (String pair : split(inside(json), ',')) {
    System.out.println(inside(split(pair, ':').get(0))); // name, tags, age
}`) },
    13: { prompt: 'Policz elementy tablic: [1, 2, 3], [], ["a,b", "c"] i [[1, 2], [3]].', hint: 'Użyj własnego split() z zadania 12. Pusta tablica ma dać 0, a przecinek w tekście nie może się liczyć.', solution: imp(...L) + SPLIT + `

static int count(String array) {
    return split(inside(array), ',').size();
}

` + main(R`System.out.println(count("[1, 2, 3]"));        // 3
System.out.println(count("[]"));               // 0
System.out.println(count("[\"a,b\", \"c\"]")); // 2
System.out.println(count("[[1, 2], [3]]"));    // 2`) },
    14: { prompt: 'Napisz maxDepth(json), czyli największą liczbę otwartych naraz nawiasów. Sprawdź na 42, {"a": 1} i {"a": [1, {"b": 2}]}.', hint: 'Licznik rośnie przy { i [, maleje przy } i ]. Zapamiętuj największą wartość.', solution: R`static int maxDepth(String json) {
    int depth = 0, max = 0;
    boolean inString = false;
    for (int i = 0; i < json.length(); i++) {
        char c = json.charAt(i);
        if (inString) {
            if (c == '\\') i++;
            else if (c == '"') inString = false;
        } else if (c == '"') {
            inString = true;
        } else if (c == '{' || c == '[') {
            max = Math.max(max, ++depth);
        } else if (c == '}' || c == ']') {
            depth--;
        }
    }
    return max;
}

` + main(R`System.out.println(maxDepth("42"));                      // 0
System.out.println(maxDepth("{\"a\": 1}"));               // 1
System.out.println(maxDepth("{\"a\": [1, {\"b\": 2}]}")); // 3`) },
    15: { prompt: 'Napisz isNumber(tekst) według zasad JSON. Poprawne: 0, -5, 3.14, 1.5e10. Błędne: 007, +5, .5, 5., NaN, 0x1F. Czemu nie wystarczy Double.parseDouble()?', hint: 'Wyrażenie: -?(0|[1-9][0-9]*)([.][0-9]+)?([eE][+-]?[0-9]+)? Metoda parseDouble() przyjmuje m.in. 007, +5 i NaN.', solution: imp('util.List') + R`static boolean isNumber(String text) {
    return text.matches("-?(0|[1-9][0-9]*)([.][0-9]+)?([eE][+-]?[0-9]+)?");
}

` + main(`for (String text : List.of("0", "-5", "3.14", "1.5e10", "007", "+5", ".5", "5.", "NaN", "0x1F")) {
    System.out.println(text + ": " + isNumber(text));
}
System.out.println(Double.parseDouble("007")); // 7.0 - Java jest mniej surowa`) },
    16: { prompt: 'Napisz explain(json), która dla czterech typowych błędów zwraca powód: przecinek przed zamknięciem, pojedyncze cudzysłowy, nazwa bez cudzysłowu, komentarz. Najpierw usuń z tekstu treść w cudzysłowach.', hint: 'json.replaceAll zamieni każdy tekst na "". Potem szukaj: ,\\s*[}\\]] oraz \' oraz // oraz [{,]\\s*\\w+\\s*:', solution: imp('util.List', 'util.regex.Pattern') + R`static boolean found(String regex, String text) {
    return Pattern.compile(regex).matcher(text).find();
}

static String explain(String json) {
    String bare = json.replaceAll("\"(\\\\.|[^\"\\\\])*\"", "\"\""); // teksty zamienione na ""
    if (found("//|/[*]", bare)) return "komentarz";
    if (found("'", bare)) return "pojedynczy cudzysłów";
    if (found("[{,]\\s*\\w+\\s*:", bare)) return "nazwa bez cudzysłowu";
    if (found(",\\s*[}\\]]", bare)) return "przecinek na końcu";
    return "nie widzę typowego błędu";
}

` + main(R`for (String json : List.of(
        "{\"a\": 1, }",
        "{'a': 1}",
        "{a: 1}",
        "{\"a\": 1} // notatka",
        "{\"url\": \"http://x.pl, }\"}")) {
    System.out.println(json + " -> " + explain(json));
}`) },
    17: { prompt: 'Osoba: Kasia, 27 lat, hobby: taniec i gotowanie, bez podanego telefonu, urodzona 5 marca 1999. Zapisz ją w JSON i sprawdź nawiasy oraz to, że data da się odczytać w Javie.', hint: 'Datę zapisz jako tekst "1999-03-05". LocalDate.parse() przyjmuje taki zapis.', solution: imp(...DQ, 'time.LocalDate') + BAL + '\n\n' + main(R`String json = """
        {
          "name": "Kasia",
          "age": 27,
          "hobbies": ["taniec", "gotowanie"],
          "phone": null,
          "born": "1999-03-05"
        }
        """;
System.out.println(isBalanced(json)); // true
String born = json.replaceAll("(?s).*\"born\": \"([^\"]*)\".*", "$1");
System.out.println(LocalDate.parse(born).getYear()); // 1999`) },
    18: { prompt: 'Zapisz 100 książek jako tablicę JSON i jako XML. O ile procent JSON jest krótszy? Policz też wersję JSON z wcięciami.', hint: 'procent = (xml - json) * 100.0 / xml. Do składania użyj StringBuilder.', solution: main(R`StringBuilder json = new StringBuilder("["), pretty = new StringBuilder("[\n"), xml = new StringBuilder("<books>");
for (int i = 1; i <= 100; i++) {
    String comma = i < 100 ? "," : "";
    json.append("{\"title\":\"Tom %d\",\"year\":%d}%s".formatted(i, 1900 + i, comma));
    pretty.append("  {\n    \"title\": \"Tom %d\",\n    \"year\": %d\n  }%s\n".formatted(i, 1900 + i, comma));
    xml.append("<book><title>Tom %d</title><year>%d</year></book>".formatted(i, 1900 + i));
}
json.append("]");
pretty.append("]");
xml.append("</books>");
System.out.println("JSON " + json.length() + ", z wcięciami " + pretty.length() + ", XML " + xml.length());
System.out.printf("krótszy o %.0f%%%n", (xml.length() - json.length()) * 100.0 / xml.length());`) },
    19: { prompt: 'Zamień ["a, b", "c \\"d\\"", ""] na List<String>. Zadbaj o przecinek i cudzysłowy w środku tekstów.', hint: 'Podziel własnym split(), zdejmij cudzysłowy, a potem zamień \\" na ".', solution: imp(...L) + SPLIT + R`

static List<String> toList(String array) {
    List<String> result = new ArrayList<>();
    for (String item : split(inside(array), ',')) {
        result.add(inside(item).replace("\\\"", "\""));
    }
    return result;
}

` + main(R`List<String> list = toList("[\"a, b\", \"c \\\"d\\\"\", \"\"]");
System.out.println(list.size()); // 3
list.forEach(text -> System.out.println("<" + text + ">")); // <a, b>  <c "d">  <>`) },
    20: { prompt: 'Zamień płaski obiekt na Map<String, String>, gdzie wartości zostają w postaci JSON. Sprawdź na {"name": "Ala", "url": "http://x.pl", "age": 30}. Uważaj na dwukropek w adresie.', hint: 'Podziel po przecinku, a każdą parę po dwukropku, zawsze własną metodą split().', solution: imp(...LM) + SPLIT + '\n\n' + FLAT + '\n\n' + main(R`Map<String, String> map = parse("{\"name\": \"Ala\", \"url\": \"http://x.pl\", \"age\": 30}");
map.forEach((name, value) -> System.out.println(name + " = " + value));
// name = "Ala"
// url = "http://x.pl"
// age = 30`) },
    21: { prompt: 'Znajdź błąd i podaj numer linii: napisz errorLine(json) dla nawiasów bez pary. Zwróć 0, gdy wszystko pasuje.', hint: 'Na stos odkładaj nawias razem z numerem linii. Nadmiarowe zamknięcie zgłoś od razu, a niezamknięty nawias na końcu.', solution: imp(...DQ) + R`record Open(char bracket, int line) {}

static int errorLine(String json) {
    Deque<Open> open = new ArrayDeque<>();
    int line = 1;
    boolean inString = false;
    for (int i = 0; i < json.length(); i++) {
        char c = json.charAt(i);
        if (c == '\n') line++;
        if (inString) {
            if (c == '\\') i++;
            else if (c == '"') inString = false;
        } else if (c == '"') {
            inString = true;
        } else if (c == '{' || c == '[') {
            open.push(new Open(c, line));
        } else if (c == '}' || c == ']') {
            if (open.isEmpty() || open.pop().bracket() != (c == '}' ? '{' : '[')) return line;
        }
    }
    return open.isEmpty() ? 0 : open.pop().line();
}

` + main(`System.out.println(errorLine("""
        {
          "a": [1, 2],
          "b": [3, 4
        }
        """)); // 4 - tu zamyka się coś innego, niż otwarto
System.out.println(errorLine("""
        {
          "a": {
            "b": 1
        }
        """)); // 1 - ten nawias nie został zamknięty
System.out.println(errorLine("{}")); // 0`) },
    22: { prompt: 'Zamień {"name": "Ala", "address": {"city": "Kraków", "geo": {"lat": 50}}} na ścieżki: name, address.city, address.geo.lat. Ma działać dla dowolnej głębokości.', hint: 'Metoda wywołuje samą siebie, gdy wartość zaczyna się od {. Przekazuj dotychczasową ścieżkę.', solution: imp(...LM) + SPLIT + '\n\n' + FLAT + `

static void flatten(String path, String json, Map<String, String> result) {
    parse(json).forEach((name, value) -> {
        String full = path.isEmpty() ? name : path + "." + name;
        if (value.startsWith("{")) flatten(full, value, result);
        else result.put(full, value);
    });
}

` + main(R`Map<String, String> result = new LinkedHashMap<>();
flatten("", "{\"name\": \"Ala\", \"address\": {\"city\": \"Kraków\", \"geo\": {\"lat\": 50}}}", result);
result.forEach((path, value) -> System.out.println(path + " = " + value));
// name = "Ala"
// address.city = "Kraków"
// address.geo.lat = 50`) },
    23: { prompt: 'Napisz pretty(json), która układa JSON z wcięciami po 2 spacje. Puste {} i [] zostaw w jednej linii, a tekstów nie ruszaj.', hint: 'Odstępy poza tekstami pomijaj i wstawiaj własne. Nowa linia po {, [ i przecinku oraz przed } i ].', solution: R`static String pretty(String json) {
    StringBuilder out = new StringBuilder();
    int depth = 0;
    boolean inString = false;
    for (int i = 0; i < json.length(); i++) {
        char c = json.charAt(i);
        if (inString) {
            out.append(c);
            if (c == '\\') out.append(json.charAt(++i));
            else if (c == '"') inString = false;
            continue;
        }
        if (Character.isWhitespace(c)) continue;
        char last = out.isEmpty() ? ' ' : out.charAt(out.length() - 1);
        boolean afterOpen = last == '{' || last == '[';
        boolean closing = c == '}' || c == ']';
        if (closing) depth--;
        if (closing != afterOpen || last == ',') out.append('\n').append("  ".repeat(depth));
        out.append(c);
        if (c == '{' || c == '[') depth++;
        if (c == ':') out.append(' ');
        if (c == '"') inString = true;
    }
    return out.toString();
}

` + main(R`System.out.println(pretty("{\"name\":\"Ala, {x}\",\"tags\":[1,2],\"empty\":{}}"));`) },
    24: { prompt: 'Napisz minify(json), która usuwa odstępy i nowe linie poza tekstami. Sprawdź, że "Ala ma kota" zostaje bez zmian, i porównaj długość.', hint: 'Znaki z tekstu przepisuj zawsze. Poza tekstem pomijaj Character.isWhitespace(c).', solution: R`static String minify(String json) {
    StringBuilder out = new StringBuilder();
    boolean inString = false;
    for (int i = 0; i < json.length(); i++) {
        char c = json.charAt(i);
        if (inString) {
            out.append(c);
            if (c == '\\') out.append(json.charAt(++i));
            else if (c == '"') inString = false;
        } else if (!Character.isWhitespace(c)) {
            out.append(c);
            if (c == '"') inString = true;
        }
    }
    return out.toString();
}

` + main(`String json = """
        {
          "text": "Ala ma kota",
          "numbers": [1, 2, 3]
        }
        """;
String small = minify(json);
System.out.println(small); // {"text":"Ala ma kota","numbers":[1,2,3]}
System.out.println(json.length() + " -> " + small.length());`) },
    25: { prompt: 'Serwer zmienił odpowiedź. Napisz compareFields(stara, nowa): wypisz pola, które zniknęły, i nowe. Kolejność pól nie ma znaczenia.', hint: 'Zbiory nazw i removeAll() na ich kopiach.', solution: imp(...LM, 'util.Set', 'util.TreeSet') + SPLIT + '\n\n' + FLAT + `

static void compareFields(String before, String after) {
    Set<String> removed = new TreeSet<>(parse(before).keySet());
    removed.removeAll(parse(after).keySet());
    Set<String> added = new TreeSet<>(parse(after).keySet());
    added.removeAll(parse(before).keySet());
    System.out.println("zniknęły: " + removed + ", doszły: " + added);
}

` + main(R`compareFields("{\"id\": 1, \"name\": \"Ala\"}", "{\"name\": \"Ola\", \"id\": 2}");
// zniknęły: [], doszły: []
compareFields("{\"id\": 1, \"name\": \"Ala\"}", "{\"id\": 1, \"fullName\": \"Ala\"}");
// zniknęły: [name], doszły: [fullName]`) },
    26: { prompt: 'Katalog filmów to tablica obiektów z polami title, year i genres (tablica). Zbierz wszystkie gatunki bez powtórzeń i policz filmy w każdym.', hint: 'Podziel tablicę na obiekty, z każdego weź pole genres i podziel je tak samo. Licz przez merge() w TreeMap.', solution: imp(...LM, 'util.TreeMap') + SPLIT + '\n\n' + FLAT + '\n\n' + main(`String json = """
        [
          {"title": "Matrix", "year": 1999, "genres": ["akcja", "sci-fi"]},
          {"title": "Incepcja", "year": 2010, "genres": ["sci-fi"]},
          {"title": "Rejs", "year": 1970, "genres": ["komedia"]}
        ]
        """;
Map<String, Integer> genres = new TreeMap<>();
for (String movie : split(inside(json), ',')) {
    for (String genre : split(inside(parse(movie).get("genres")), ',')) {
        genres.merge(inside(genre), 1, Integer::sum);
    }
}
System.out.println(genres); // {akcja=1, komedia=1, sci-fi=2}`) },
    27: { prompt: 'Znajdź powtórzone nazwy pól w {"a": 1, "b": 2, "a": 3}. Pokaż też, co zrobi z nimi zwykła mapa.', hint: 'set.add(nazwa) zwraca false, gdy nazwa już była. Mapa zostawi ostatnią wartość.', solution: imp(...LM, 'util.HashSet', 'util.Set') + SPLIT + '\n\n' + FLAT + `

static List<String> duplicates(String json) {
    Set<String> seen = new HashSet<>();
    List<String> result = new ArrayList<>();
    for (String pair : split(inside(json), ',')) {
        String name = inside(split(pair, ':').get(0));
        if (!seen.add(name)) result.add(name);
    }
    return result;
}

` + main(R`String json = "{\"a\": 1, \"b\": 2, \"a\": 3}";
System.out.println(duplicates(json)); // [a]
System.out.println(parse(json));      // {a=3, b=2} - pierwsza wartość przepadła`) },
    28: { prompt: 'Napisz mały, ale prawdziwy parser: zamienia JSON na Map, List, String, BigDecimal, Boolean i null, a przy błędzie podaje powód i miejsce. Sprawdź na dobrym i czterech złych tekstach.', hint: 'Metoda value() patrzy na pierwszy znak i wybiera object(), array(), string() albo liczbę. object() i array() znów wołają value().', solution: imp('math.BigDecimal', ...LM, 'util.regex.Matcher', 'util.regex.Pattern') + R`static class JsonParser {
    private static final Pattern NUMBER = Pattern.compile("-?(0|[1-9][0-9]*)([.][0-9]+)?([eE][+-]?[0-9]+)?");
    private final String text;
    private int pos;

    private JsonParser(String text) {
        this.text = text;
    }

    static Object parse(String text) {
        JsonParser parser = new JsonParser(text);
        Object value = parser.value();
        parser.skipSpaces();
        if (parser.pos < text.length()) throw parser.error("coś stoi za końcem danych");
        return value;
    }

    private Object value() {
        skipSpaces();
        if (at('{')) return object();
        if (at('[')) return array();
        if (at('"')) return string();
        if (word("null")) return null;
        if (word("true")) return true;
        if (word("false")) return false;
        Matcher number = NUMBER.matcher(text).region(pos, text.length());
        if (!number.lookingAt()) throw error("tu powinna być wartość");
        pos = number.end();
        return new BigDecimal(number.group());
    }

    private Map<String, Object> object() {
        Map<String, Object> map = new LinkedHashMap<>();
        pos++;
        if (close('}')) return map;
        do {
            skipSpaces();
            if (!at('"')) throw error("nazwa musi być w cudzysłowie");
            String name = string();
            if (!take(':')) throw error("brakuje dwukropka");
            if (map.containsKey(name)) throw error("powtórzona nazwa " + name);
            map.put(name, value());
        } while (take(','));
        if (!close('}')) throw error("brakuje , albo }");
        return map;
    }

    private List<Object> array() {
        List<Object> list = new ArrayList<>();
        pos++;
        if (close(']')) return list;
        do {
            list.add(value());
        } while (take(','));
        if (!close(']')) throw error("brakuje , albo ]");
        return list;
    }

    private String string() {
        StringBuilder out = new StringBuilder();
        pos++;
        while (pos < text.length() && text.charAt(pos) != '"') {
            char c = text.charAt(pos++);
            if (c < ' ') throw error("znak sterujący w tekście");
            out.append(c == '\\' ? escaped() : c);
        }
        if (pos >= text.length()) throw error("niezamknięty tekst");
        pos++;
        return out.toString();
    }

    private char escaped() {
        if (pos >= text.length()) throw error("niezamknięty tekst");
        char c = text.charAt(pos++);
        return switch (c) {
            case '"', '\\', '/' -> c;
            case 'n' -> '\n';
            case 't' -> '\t';
            case 'r' -> '\r';
            case 'b' -> '\b';
            case 'f' -> '\f';
            case 'u' -> {
                String code = text.substring(pos, Math.min(pos + 4, text.length()));
                if (!code.matches("[0-9a-fA-F]{4}")) throw error("zły kod znaku");
                pos += 4;
                yield (char) Integer.parseInt(code, 16);
            }
            default -> throw error("nieznany znak po ukośniku");
        };
    }

    private boolean at(char c) {
        return pos < text.length() && text.charAt(pos) == c;
    }

    private boolean take(char c) {
        skipSpaces();
        if (!at(c)) return false;
        pos++;
        return true;
    }

    private boolean close(char c) {
        return take(c);
    }

    private boolean word(String word) {
        if (!text.startsWith(word, pos)) return false;
        pos += word.length();
        return true;
    }

    private void skipSpaces() {
        while (pos < text.length() && " \n\r\t".indexOf(text.charAt(pos)) >= 0) pos++;
    }

    private IllegalArgumentException error(String reason) {
        return new IllegalArgumentException(reason + " (znak " + (pos + 1) + ")");
    }
}

` + main(R`for (String json : List.of(
        "{\"a\": [1, 2.5, true, null], \"t\": \"x\\ny\"}",
        "{\"a\": 1, }",
        "{\"a\": 1",
        "{a: 1}",
        "[1, 02]")) {
    try {
        System.out.println("OK    " + JsonParser.parse(json));
    } catch (IllegalArgumentException e) {
        System.out.println("BŁĄD  " + json + ": " + e.getMessage());
    }
}`) },
    29: { prompt: 'Zamień XML z pracownikami (name i age) na tablicę JSON. Napisz to dla dowolnej liczby pracowników, korzystając z wyrażeń regularnych.', hint: 'Pattern z dwiema grupami i pętla while (matcher.find()). Do prawdziwego XML użyj parsera, bo regex zawiedzie przy innym układzie.', solution: imp('util.regex.Matcher', 'util.regex.Pattern', 'util.stream.Collectors') + main(R`String xml = """
        <employees>
          <employee><name>Ala</name><age>30</age></employee>
          <employee><name>Jan</name><age>25</age></employee>
        </employees>
        """;
Matcher matcher = Pattern.compile("<name>([^<]*)</name><age>([0-9]+)</age>").matcher(xml);
String json = matcher.results()
        .map(r -> "{\"name\":\"" + r.group(1) + "\",\"age\":" + r.group(2) + "}")
        .collect(Collectors.joining(",", "[", "]"));
System.out.println(json); // [{"name":"Ala","age":30},{"name":"Jan","age":25}]`) },
    30: { prompt: 'Porównaj dwie wersje ustawień: wypisz pola usunięte, dodane i zmienione z obiema wartościami. Różne odstępy i kolejność pól nie mogą dać różnicy.', hint: 'Zamień oba teksty na mapy i przejdź po zbiorze wszystkich nazw.', solution: imp(...LM, 'util.Set', 'util.TreeSet') + SPLIT + '\n\n' + FLAT + `

static void diff(String before, String after) {
    Map<String, String> a = parse(before), b = parse(after);
    Set<String> names = new TreeSet<>(a.keySet());
    names.addAll(b.keySet());
    for (String name : names) {
        String x = a.get(name), y = b.get(name);
        if (x == null) System.out.println("+ " + name + " = " + y);
        else if (y == null) System.out.println("- " + name + " = " + x);
        else if (!x.equals(y)) System.out.println("* " + name + ": " + x + " -> " + y);
    }
}

` + main(R`diff("{\"port\": 8080, \"theme\": \"jasny\", \"log\": true}",
     "{\"log\":true, \"port\":9090, \"lang\":\"pl\"}");
// + lang = "pl"
// * port: 8080 -> 9090
// - theme = "jasny"`) },
  },
  quiz: {
    1: Q('A', 'Czym jest JSON?', ['Sposobem zapisu danych w tekście', 'Językiem programowania', 'Biblioteką Javy', 'Bazą danych'], 'To umówione zasady: nawiasy, cudzysłowy, przecinki. Tekst zapisany według nich odczyta każdy język.'),
    2: Q('A', 'Program w Javie wysyła JSON do programu w Pythonie. Czy to zadziała?', ['Tak, format nie zależy od języka', 'Nie, po obu stronach potrzebny jest JavaScript', 'Tak, jeśli Python ma Javę', 'Nie, trzeba wysłać klasę'], 'Nazwa pochodzi od JavaScriptu, ale czytać JSON umie prawie każdy język.'),
    3: Q('A', 'Z czego buduje się dane w JSON?', ['Z obiektów { } i tablic [ ]', 'Z klas i metod', 'Ze znaczników < >', 'Z wierszy i kolumn'], 'Obie struktury można wkładać jedna w drugą. Znaczniki ma XML, a wiersze i kolumny CSV.'),
    4: Q('C', 'Co zapisuje się w nawiasach { }?', ['Wartości ułożone po kolei', 'Kod programu', 'Pary: nazwa i wartość', 'Komentarze'], 'Najbliżej temu do mapy w Javie: po nazwie znajdujesz wartość.'),
    5: Q('C', 'Co zapisuje się w nawiasach [ ]?', ['Pary: nazwa i wartość', 'Nazwę pola', 'Wartości po kolei', 'Tylko liczby'], 'To odpowiednik listy. Elementy mogą być różnych typów, choć zwykle są podobne.'),
    6: Q('C', 'Gdzie najczęściej spotkasz JSON?', ['W skompilowanych klasach', 'W zdjęciach', 'W odpowiedziach serwerów', 'W plikach .exe'], 'Strony i aplikacje w telefonie zwykle dostają dane właśnie w tej postaci.'),
    7: Q('D', 'Zamówienie ma listę produktów, a każdy produkt nazwę i cenę. Czy JSON to pomieści?', ['Nie, tylko jeden poziom', 'Tak, ale w dwóch plikach', 'Nie, lista musi mieć liczby', 'Tak, tablica obiektów w obiekcie'], 'Wartością pola może być tablica, a jej elementem obiekt, i tak dalej.'),
    8: Q('B', 'Czym można otworzyć plik .json?', ['Tylko programem napisanym w Javie', 'Dowolnym edytorem tekstu', 'Tylko przeglądarką', 'Programem do archiwów'], 'To zwykły tekst, więc wystarczy nawet notatnik.'),
    9: Q('B', '{ name: \'Ola\' } działa w JavaScripcie. Czy to poprawny JSON?', ['Tak, to ten sam zapis', 'Nie, brakuje podwójnych cudzysłowów', 'Tak, jeśli plik ma końcówkę .json', 'Nie, brakuje średnika'], 'Powinno być { "name": "Ola" }. JSON jest bardziej surowy niż JavaScript.'),
    10: Q('A', 'Czemu do wymiany danych lepszy jest JSON niż ObjectOutputStream?', ['Odbiorca nie potrzebuje twojej klasy', 'Jest zaszyfrowany', 'Zawsze jest krótszy', 'Zachowuje metody obiektu'], 'Wystarczy, że zna nazwy pól. Odbiorca nie musi nawet używać Javy.'),
    11: Q('B', 'Który z tych typów istnieje w JSON?', ['Data', 'Prawda/fałsz', 'Pojedynczy znak', 'Plik'], 'Pełna lista: tekst, liczba, prawda/fałsz, null, obiekt i tablica. Datę zapisuje się jako tekst.'),
    12: Q('A', 'Który zapis tekstu jest poprawny?', ['"Ola"', '\'Ola\'', 'Ola', '`Ola`'], 'Tylko podwójny cudzysłów. Dotyczy to też nazw pól.'),
    13: Q('C', 'Czym w JSON różni się typ liczby 5 od 5.5?', ['5 to int, a 5.5 to double', '5.5 musi być w cudzysłowie', 'Niczym, obie to po prostu liczby', '5.5 trzeba zapisać z przecinkiem'], 'Czy użyć int, czy double, wybiera program, który czyta.'),
    14: Q('C', 'Które pole ma wartość logiczną?', ['"ok": "true"', '"ok": True', '"ok": true', '"ok": 1'], 'W cudzysłowie to już tekst. Wielka litera jest błędem.'),
    15: Q('A', 'Co oznacza "phone": null?', ['Pole jest, ale nie ma wartości', 'Telefon to słowo null', 'Pole zostanie usunięte z pliku', 'Błąd w danych'], 'To coś innego niż brak pola. Przy zmianie danych null często znaczy „wyczyść”.'),
    16: Q('D', 'Co jest nie tak: {name: "Ola"}?', ['Brakuje przecinka', 'Brakuje średnika', 'Ola powinna być bez cudzysłowu', 'Nazwa pola nie ma cudzysłowu'], 'Poprawnie: {"name": "Ola"}. W JavaScripcie wolno go pominąć, w JSON nie.'),
    17: Q('A', 'Chcesz dopisać komentarz do pliku JSON. Czy można?', ['Nie, JSON ich nie przewiduje', 'Tak, przez //', 'Tak, przez #', 'Tak, ale tylko na końcu pliku'], 'Niektóre programy mają własne odmiany z komentarzami, ale wiele bibliotek je odrzuci.'),
    18: Q('B', 'Czy {"a": 1, "b": 2,} jest poprawne?', ['Tak, dodatkowy przecinek nie przeszkadza', 'Nie, po ostatnim polu nie ma przecinka', 'Nie, liczby muszą być w cudzysłowie', 'Tak, ale tylko w tablicy'], 'Przecinek rozdziela elementy, więc po ostatnim program czeka na kolejny.'),
    19: Q('C', 'Co może być wartością pola "address"?', ['Tylko tekst', 'Tylko tekst lub liczba', 'Także cały obiekt { }', 'Tylko null'], 'Np. "address": {"city": "Łódź"}. Tak powstaje zagnieżdżenie.'),
    20: Q('B', 'Czym różni się "age": 30 od "age": "30"?', ['Niczym', 'Pierwsze to liczba, drugie tekst', 'Pierwsze jest błędne', 'Drugie jest dokładniejsze'], 'Program, który chce dodawać, może przy tekście zgłosić błąd albo skleić znaki.'),
    21: Q('D', 'Te same dane w JSON i XML. Co zwykle jest krótsze i dlaczego?', ['XML, bo nie ma cudzysłowów', 'XML, bo jest starszy', 'Są zawsze równe', 'JSON, bo nazwy nie powtarzają się przy zamykaniu'], 'W XML każda nazwa jest dwa razy: <age>30</age>.'),
    22: Q('C', 'W XML jest <age>30</age>. Skąd program wie, że to liczba?', ['Z braku cudzysłowu', 'Z nazwy age', 'Z osobnego opisu albo z kodu', 'XML sam to oznacza'], 'W XML treść jest zawsze tekstem. JSON odróżnia 30 od "30".'),
    23: Q('B', 'Czy do JSON-a trzeba dołączyć opis pól i typów?', ['Tak, inaczej jest niepoprawny', 'Nie, ale można', 'Tak, w pierwszej linii', 'Nie, i nie ma takiej możliwości'], 'Taki opis to JSON Schema. Pomaga sprawdzać dane, ale nie jest wymagany.'),
    24: Q('D', 'Co ma XML, a czego nie ma JSON?', ['Zagnieżdżanie', 'Tekst i liczby', 'Listy elementów', 'Komentarze i atrybuty'], 'Atrybut to dodatek w znaczniku, np. <book lang="pl">. W JSON byłby zwykłym polem.'),
    25: Q('A', 'Zapisujesz artykuł z pogrubieniami w środku zdań. Co pasuje lepiej?', ['Znaczniki, jak w XML lub HTML', 'JSON, bo jest krótszy', 'CSV', 'Obojętnie'], 'Znacznik można wstawić w środku tekstu. W JSON trzeba by pociąć zdanie na kawałki.'),
    26: Q('C', 'Budujesz serwer dla aplikacji w telefonie. Co zwykle wybrać?', ['XML', 'Pliki .ser', 'JSON', 'Zdjęcia tabel'], 'Jest krótki i każda platforma ma do niego gotowe narzędzia.'),
    27: Q('D', 'Gdzie w projekcie Javy nadal spotkasz XML?', ['Nigdzie', 'W plikach .class', 'W plikach .java', 'W pom.xml Mavena'], 'Starsze formaty zostają, bo działają. Zobaczysz go też w systemach urzędów i banków.'),
    28: Q('A', 'Do czego przydaje się JSON Schema?', ['Do sprawdzania pól i ich typów', 'Do szyfrowania danych', 'Do skracania pliku', 'Do rysowania wykresów'], 'Opisujesz, że np. age ma być liczbą, a program sprawdza dane, zanim ich użyje.'),
    29: Q('A', 'Co łączy JSON i XML?', ['Oba to tekst, który przeczyta człowiek', 'Oba mają znaczniki', 'Oba mają typ liczbowy', 'Oba działają tylko w sieci'], 'Dzięki temu łatwo je podejrzeć przy szukaniu błędu.'),
    30: Q('C', 'Bank przyjmuje przelewy tylko w XML. Ty wolisz JSON. Co wysyłasz?', ['JSON', 'Oba naraz', 'XML', 'JSON z końcówką .xml'], 'Format wybiera ten, kto odbiera dane. Zmiana końcówki pliku nie zmienia treści.'),
    31: Q('D', 'Po co znać zasady JSON, skoro czyta go biblioteka?', ['Bo biblioteki są zabronione', 'Bo trzeba pisać własny parser', 'Bo biblioteki nie potrafią czytać tablic', 'Bo łatwiej znajdziesz błąd w danych'], 'Biblioteka powie „błąd w linii 4”, a poprawić musisz ty.'),
    32: Q('B', 'Program liczy nawiasy w JSON. Czego dowie się z wyniku?', ['Czy podane dane są prawdziwe', 'Czy każdy nawias ma parę', 'Ile jest pól', 'Czy nie ma literówek'], 'To pierwsze sito. Tekst {"a" 1} ma dobre nawiasy, a i tak jest błędny.'),
    33: Q('A', '{"text": "a } b"}. Ile nawiasów należy tu do budowy JSON-a?', ['Dwa', 'Trzy', 'Jeden', 'Żaden'], 'Nawias w cudzysłowie to zwykła treść, jak każda litera.'),
    34: Q('B', 'Program czyta JSON znak po znaku. Kiedy przecinek NIE rozdziela pól?', ['Gdy stoi zaraz po liczbie', 'Gdy jest w środku tekstu', 'Gdy jest po nim spacja', 'Zawsze rozdziela'], 'Dlatego program zapamiętuje, czy jest między cudzysłowami.'),
    35: Q('D', '"Powiedział: \\"tak\\"". Gdzie kończy się ten tekst JSON?', ['Po dwukropku', 'Przed słowem tak', 'Po słowie tak', 'Na ostatnim cudzysłowie'], 'Zapis \\" to cudzysłów należący do treści, więc nie kończy tekstu.'),
    36: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', '0'], 'Licznik kończy na 0, choć nawiasy stoją na odwrót. Trzeba też sprawdzać, czy po drodze nie spadł poniżej zera.', M('static boolean balanced(String json) {\n    int depth = 0;\n    for (char c : json.toCharArray()) {\n        if (c == \'{\') depth++;\n        if (c == \'}\') depth--;\n    }\n    return depth == 0;\n}', 'System.out.println(balanced("}{"));')),
    37: Q('A', '{"a": {"b": 1}, "c": 2}. Które nazwy są na najwyższym poziomie?', ['a i c', 'a, b i c', 'Tylko a', 'Tylko b'], 'Pole b leży wewnątrz obiektu a. Dostaniesz się do niego przez a.'),
    38: Q('B', 'Co wypisze:', ['1', '2', '0', 'wyjątek'], 'Obiekt ma jedno pole, ale split() rozcina też przecinek w nazwisku. JSON-a nie dziel przez split().', M('', 'String json = "{\\"name\\": \\"Kowalski, Jan\\"}";\nSystem.out.println(json.split(",").length);')),
    39: Q('C', 'Biblioteka zgłasza błąd w linii 4: „oczekiwano , lub }”. Gdzie szukać?', ['Tylko w linii 1', 'Na końcu pliku', 'W linii 4 lub tuż przed nią', 'W kodzie biblioteki'], 'Najczęściej brakuje przecinka na końcu linii 3. Program zauważa to dopiero przy następnym polu.'),
    40: Q('A', 'Jak czytać JSON w prawdziwym programie?', ['Biblioteką, np. Gson lub Jackson', 'Przez split(",")', 'Wyrażeniem regularnym', 'Przez substring()'], 'Pozostałe sposoby działają na prostym przykładzie i psują się na prawdziwych danych.'),
    41: Q('D', 'Od której Javy bloki tekstu """ są stałą częścią języka?', ['8', '11', '14', '15'], 'W wersjach 13 i 14 były tylko na próbę. W starszych cudzysłowy trzeba poprzedzać ukośnikiem.'),
    42: Q('B', 'Co ułatwia blok tekstu """ przy JSON-ie?', ['Sprawdza, czy JSON jest poprawny', 'Nie trzeba pisać \\" przed cudzysłowami', 'Zamienia JSON na obiekt', 'Skraca tekst'], 'Zawartości nikt nie sprawdza. Błąd w JSON-ie wyjdzie dopiero przy czytaniu.'),
    43: Q('A', 'Co musi być zaraz po otwierającym """?', ['Nowa linia', 'Nawias {', 'Średnik', 'Dowolny tekst'], 'Treść zaczyna się dopiero w następnej linii. Inaczej kod się nie skompiluje.'),
    44: Q('A', 'Co wypisze:', ['{"a": 1}', '{\\"a\\": 1}', '"""{"a": 1}"""', '{a: 1}'], 'Cudzysłowy w bloku nie potrzebują ukośników, a wspólne wcięcie z lewej znika.', M('', 'String json = """\n        {"a": 1}""";\nSystem.out.println(json);')),
    45: Q('A', 'Jak zapisać w JSON tekst: Film "Rejs"?', ['"Film \\"Rejs\\""', '"Film "Rejs""', '"Film \'\'Rejs\'\'"', 'Film "Rejs"'], 'Ukośnik mówi: ten cudzysłów należy do treści. Bez niego tekst skończyłby się po słowie Film.'),
    46: Q('A', 'Co wypisze:', ['{"t": "a\\nb"}', '{"t": "a", a b" w drugiej linii', '{"t": "a b"}', '{"t": "a\\\\nb"}'], 'W Javie \\\\ to jeden ukośnik, więc tekst zawiera znaki \\ i n. Na nową linię zamieni je dopiero program czytający JSON.', M('', 'String json = "{\\"t\\": \\"a\\\\nb\\"}";\nSystem.out.println(json);')),
    47: Q('D', 'Jak zapisać w JSON słowo Łódź?', ['Zawsze jako \\u0141\\u00f3d\\u017a', 'Bez polskich liter', 'W pojedynczym cudzysłowie', 'Zwyczajnie, w pliku UTF-8'], 'Zapis z \\u też jest poprawny i znaczy to samo, ale nie jest potrzebny.'),
    48: Q('C', 'Do czego jeszcze przydaje się blok tekstu """?', ['Do komentarzy', 'Do liczb', 'Do zapytań SQL i HTML', 'Do nazw klas'], 'Do każdego tekstu, który ma wiele linii lub dużo cudzysłowów. To zwykły String.'),
    49: Q('C', 'Co wypisze:', ['0', '4', '2', '10'], 'Wspólne 8 spacji Java usunęła. Zostały 2 spacje, o które druga linia jest głębiej.', M('', 'String json = """\n        {\n          "a": 1\n        }""";\nString line = json.split("\\n")[1];\nSystem.out.println(line.indexOf(\'"\'));')),
    50: Q('A', 'Wstawiasz imię z formularza do JSON-a przez formatted(). Kiedy to się zepsuje?', ['Gdy imię zawiera cudzysłów', 'Gdy imię jest krótkie', 'Gdy imię ma polskie litery', 'Nigdy'], 'Jan "Janek" zakończy tekst za wcześnie. Ktoś złośliwy może tak dopisać własne pola. Użyj biblioteki.'),
    51: Q('B', 'Ile elementów ma tablica [1, [2, 3], 4]?', ['4', '3', '2', '1'], 'Wewnętrzna tablica jest jednym elementem, niezależnie od tego, co ma w środku.'),
    52: Q('D', 'Co wypisze:', ['0', 'null', 'wyjątek', '1'], 'split() pustego tekstu daje tablicę z jednym pustym tekstem. Pustą tablicę [] trzeba więc sprawdzić osobno.', M('', 'String inside = "[]".substring(1, 1);\nSystem.out.println(inside.split(",").length);')),
    53: Q('D', 'Jak głęboko sięga {"a": [1, {"b": 2}]}, licząc otwarte naraz nawiasy?', ['1', '2', '4', '3'], 'Obiekt, w nim tablica, w niej kolejny obiekt. Tyle nawiasów jest otwartych przy polu b.'),
    54: Q('A', 'Wartość zaczyna się od znaku ". Co to za typ?', ['Tekst', 'Liczba', 'Obiekt', 'Nie wiadomo'], 'W JSON pierwszy znak wystarcza, żeby rozpoznać typ: { to obiekt, [ tablica, cyfra liczba.'),
    55: Q('A', 'Jakiego typu jest wartość "false" (z cudzysłowem)?', ['To tekst', 'To fałsz', 'To null', 'To błąd'], 'Warunek „czy pole jest niepuste” da tu prawdę. To częsta przyczyna dziwnych błędów.'),
    56: Q('C', 'Po co układać JSON z wcięciami?', ['Żeby był poprawny', 'Żeby działał szybciej', 'Żeby łatwiej go było czytać', 'Żeby był krótszy'], 'Dla programu to bez różnicy. Do wysyłania lepiej bez wcięć, bo tekst jest krótszy.'),
    57: Q('B', 'Skracasz JSON przez json.replace(" ", ""). Co się zepsuje?', ['Nic', 'Teksty stracą spacje', 'Znikną przecinki między polami', 'Liczby się połączą'], 'Z "Ala ma kota" zrobi się "Alamakota". Odstępy wolno usuwać tylko poza cudzysłowami.'),
    58: Q('A', 'Czy {"a":1} i { "a" : 1 } znaczą to samo?', ['Tak, odstępy poza tekstami się nie liczą', 'Nie, drugie jest błędne', 'Nie, nazwa pola jest inna', 'Tak, ale tylko dla liczb'], 'Odstęp w środku cudzysłowu to już inna sprawa: "a " i "a" to różne nazwy.'),
    59: Q('B', 'Co się stanie z {"a": 1, "a": 2}?', ['Zawsze zostanie 1', 'To zależy od programu', 'Zawsze zostanie suma 3', 'Zawsze powstanie lista'], 'Jeden weźmie ostatnią wartość, inny zgłosi błąd. Nie twórz takich danych.'),
    60: Q('D', 'Co musi pamiętać program czytający JSON znak po znaku?', ['Tylko numer znaku', 'Liczbę spacji', 'Nazwę pliku', 'Głębokość nawiasów i czy jest w tekście'], 'Bez tego nie wie, czy przecinek rozdziela pola, czy należy do treści.'),
    61: Q('C', 'Serwer zmienił nazwę pola z name na fullName. Jaki test to wykryje?', ['Test sprawdzający rozmiar odpowiedzi', 'Test szybkości', 'Test porównujący nazwy pól', 'Test liczby nawiasów'], 'JSON jest nadal poprawny, więc samo sprawdzenie składni niczego nie pokaże.'),
    62: Q('D', 'Porównujesz dwa JSON-y przez equals() na tekstach. Kiedy wynik będzie mylący?', ['Gdy teksty są długie', 'Gdy mają liczby', 'Gdy oba są puste', 'Gdy pola są w innej kolejności'], 'Dane są te same, a teksty różne. Zamień je najpierw na obiekty lub mapy.'),
    63: Q('B', 'Co oznacza ścieżka address.city?', ['Pole o nazwie address.city', 'Pole city w obiekcie address', 'Pole address w obiekcie city', 'Plik city w katalogu address'], 'To wygodny skrót, np. w komunikatach o błędach. W samym JSON-ie są po prostu zagnieżdżone obiekty.'),
    64: Q('B', '[{"title": "A"}, {"title": "B"}]. Co to jest?', ['Obiekt z dwoma polami', 'Tablica z dwoma obiektami', 'Dwie tablice', 'Błąd: powtórzone pole title'], 'Pole title powtarza się, ale w różnych obiektach, więc wszystko jest w porządku.'),
    65: Q('B', 'Filmy mają tablice gatunków. W czym zebrać gatunki bez powtórzeń?', ['W String', 'W Set', 'W int[]', 'W Optional'], 'Set pomija elementy, które już ma. TreeSet dodatkowo ułoży je alfabetycznie.'),
    66: Q('A', 'Jak zapisać <age>30</age> w JSON?', ['"age": 30', '"age": <30>', 'age = 30', '["age"] 30'], 'Zapis "age": "30" też jest poprawny, ale to tekst, a nie liczba.'),
    67: Q('B', 'Który komunikat o złym JSON-ie najbardziej pomaga?', ['Błąd', 'Linia 7: brak przecinka', 'Niepoprawny JSON', 'Spróbuj ponownie'], 'Miejsce i powód oszczędzają szukanie. Tak robią dobre biblioteki.'),
    68: Q('D', 'Wyciągasz wiek regexem "age":([0-9]+). Kiedy przestanie działać?', ['Gdy wiek ma dwie cyfry', 'Gdy plik jest długi', 'Gdy zmieni się nazwa pliku', 'Gdy po dwukropku pojawi się spacja'], 'Dla JSON-a to bez znaczenia, a dla regexa wszystko. Biblioteka radzi sobie z każdym układem.'),
    69: Q('D', 'Twój własny parser przeszedł 10 testów. Czemu i tak wziąć bibliotekę?', ['Bo 10 to nieparzysta liczba', 'Bo własny kod jest nielegalny', 'Bo parser zawsze jest wolny', 'Bo zna przypadki, o których nie pomyślisz'], 'Np. \\u0141, 1e5, bardzo głębokie zagnieżdżenie. Miliony użytkowników już to sprawdziły.'),
    70: Q('D', 'Serwer partnera wysyła JSON z przecinkiem na końcu. Gdzie najlepiej to naprawić?', ['W swoim parserze', 'Przez replace() u siebie', 'Nigdzie', 'U nadawcy'], 'Obejście u siebie popsuje się przy kolejnym błędzie. Zgłoś problem temu, kto tworzy dane.'),
    71: Q('C', 'Temperatura -5 stopni. Jak ją zapisać?', ['"temp": minus 5', '"temp": (5)', '"temp": -5', 'Nie da się, liczby są dodatnie'], 'Minus jest dozwolony, a plus na początku już nie.'),
    72: Q('B', 'Ile to jest 1.5e3 w JSON?', ['1.53', '1500', '4.5', 'To błąd'], 'e3 znaczy „razy 10 do potęgi 3”. Tak zapisuje się bardzo duże i bardzo małe liczby.'),
    73: Q('B', 'Czy {} to poprawny JSON?', ['Nie, brakuje pól', 'Tak, to pusty obiekt', 'Nie, to błąd składni', 'Tak, ale znaczy null'], 'Obiekt bez pól i null to dwie różne rzeczy.'),
    74: Q('A', 'Serwer szuka klientów i nikogo nie znajduje. Co najlepiej zwrócić?', ['[]', 'null', 'Pusty tekst', '"brak"'], 'Odbiorca przejdzie po pustej tablicy bez osobnego warunku. null łatwo skończy się wyjątkiem.'),
    75: Q('B', 'Czy {"a": 1, "b": 2} i {"b": 2, "a": 1} to te same dane?', ['Nie, liczy się kolejność', 'Tak, kolejność pól nie ma znaczenia', 'Nie, drugie jest błędne', 'Tak, ale tylko w Javie'], 'Nie opieraj się na kolejności pól. W tablicy jest odwrotnie: kolejność się liczy.'),
    76: Q('D', 'Plik zawiera tylko: 42. Czy to poprawny JSON?', ['Nie, musi być { }', 'Nie, musi być [ ]', 'Tak, ale to tekst', 'Tak, to pojedyncza liczba'], 'Cały dokument może być dowolną wartością. W praktyce prawie zawsze to obiekt lub tablica.'),
    77: Q('C', 'Python wypisał {"ok": True}. Czemu inne programy tego nie czytają?', ['Brakuje średnika', 'ok to zła nazwa', 'True musi być małymi literami', 'Brakuje null'], 'To zapis słownika Pythona, a nie JSON. Tak samo None zamiast null.'),
    78: Q('C', 'Plik ustawień VS Code ma komentarze //. Jak to możliwe?', ['JSON je dopuszcza', 'Edytor je ukrywa', 'To JSONC, odmiana z komentarzami', 'To plik Javy'], 'Zwykła biblioteka JSON takiego pliku może nie przyjąć.'),
    79: Q('C', 'Który zapis liczby jest błędny?', ['-1', '0.5', '007', '1e3'], 'Zera na początku są niedozwolone. Kody typu 007 zapisuj jako tekst.'),
    80: Q('C', 'Który dokument jest poprawny?', ['{"a": 1; "b": 2}', '{"a", 1}', '{"a": [1, 2]}', '{["a": 1]}'], 'Pary rozdziela przecinek, a nazwę od wartości dwukropek. W tablicy nie ma nazw.'),
    81: Q('D', 'Cena 19.99 przychodzi jako liczba w JSON. Jakiego typu użyć w Javie do rozliczeń?', ['float', 'int', 'char', 'BigDecimal'], 'double i float gubią grosze przy sumowaniu. Można też wysyłać cenę w groszach jako liczbę całkowitą.'),
    82: Q('D', 'Co zniknie, gdy obiekt zamienisz na JSON?', ['Nazwy pól', 'Teksty', 'Liczby', 'Metody i nazwa klasy'], 'Zostają same dane. Dlatego przy odczycie musisz powiedzieć bibliotece, jaką klasę utworzyć.'),
    83: Q('B', 'Do czego służą biblioteki Gson i Jackson?', ['Do rysowania JSON-a', 'Do zamiany obiektów na JSON i z powrotem', 'Do wysyłania danych siecią', 'Do szyfrowania'], 'Poznasz je w dwóch następnych lekcjach.'),
    84: Q('C', 'Biblioteka nie może odczytać odpowiedzi serwera. Od czego zacząć?', ['Od zmiany biblioteki', 'Od napisania parsera', 'Od obejrzenia otrzymanego tekstu', 'Od usunięcia pól'], 'Często od razu widać, że to pusty tekst, strona HTML albo komunikat o błędzie.'),
    85: Q('C', 'Zamiast JSON-a dostajesz tekst zaczynający się od <!DOCTYPE html>. Co to znaczy?', ['JSON jest zaszyfrowany', 'To nowa wersja JSON', 'Serwer przysłał stronę, np. z błędem', 'Brakuje nawiasu'], 'Sprawdź adres i kod odpowiedzi. Częsta przyczyna to strona logowania albo błąd 404.'),
    86: Q('C', 'Po czym odbiorca pozna, że odpowiedź serwera to JSON?', ['Po długości', 'Po kolorze', 'Po Content-Type: application/json', 'Po nazwie serwera'], 'To nagłówek, który serwer wysyła razem z danymi.'),
    87: Q('B', 'Dostajesz nieznany, długi JSON. Od czego zacząć?', ['Od ostatniej linii', 'Od pierwszego znaku: { czy [', 'Od policzenia przecinków', 'Od usunięcia odstępów'], 'Wiesz wtedy, czy to jeden obiekt, czy lista. Potem ułóż tekst z wcięciami i czytaj z góry.'),
    88: Q('C', 'Program skleja JSON przez "{\\"name\\": \\"" + name + "\\"}". Jakie jest ryzyko?', ['Kod się nie skompiluje', 'Tekst będzie za krótki', 'Znak " w danych zepsuje wynik', 'Zniknie nawias'], 'Tak samo zadziała ukośnik i nowa linia. Biblioteka zamienia te znaki sama.'),
    89: Q('D', 'Kod pocztowy bez kreski: 00950. Liczba czy tekst?', ['Liczba, bo ma same cyfry', 'Obojętnie', 'Liczba z minusem', 'Tekst, bo zera na początku są ważne'], 'Jako liczba byłby błędny albo zmieniłby się w 950. Tekstem zapisuj wszystko, czego się nie dodaje.'),
    90: Q('D', 'Plik JSON ma 5 GB. Jak go przeczytać?', ['Wczytać cały do String', 'Podzielić przez split()', 'Zmienić końcówkę na .txt', 'Kawałek po kawałku, strumieniowo'], 'Gson i Jackson mają do tego osobne klasy, które trzymają w pamięci tylko bieżący element.'),
    91: Q('A', 'Jak zapisać datę w JSON?', ['Jako tekst "2026-03-15"', 'Jako date(2026, 3, 15)', 'Jako 15.03.2026', 'Jako 2026-03-15 bez cudzysłowu'], 'JSON nie ma typu daty. Zapis rok-miesiąc-dzień odczyta bezpośrednio LocalDate.parse().'),
    92: Q('D', 'Identyfikator 9007199254740993 z Javy w przeglądarce kończy się na 992. Czemu?', ['JSON obcina liczby', 'Serwer się pomylił', 'Java zapisała go źle', 'JavaScript zaokrągla tak duże liczby'], 'Traktuje je jak double. Długie identyfikatory wysyłaj jako tekst.'),
    93: Q('B', 'Jak przesłać zdjęcie razem z JSON-em?', ['Wkleić bajty między nawiasy', 'Zapisać jako tekst Base64 albo podać adres', 'Zapisać jako number', 'Zmienić nazwę na .json'], 'Base64 wydłuża dane o około jedną trzecią, więc większe pliki lepiej wysyłać osobno.'),
    94: Q('B', 'Plik ustawień .json jest całkiem pusty. Co zrobi typowy parser?', ['Zwróci pusty obiekt', 'Potraktuje to jako brak danych lub błąd', 'Zwróci 0', 'Utworzy ustawienia domyślne'], 'Pusty tekst nie jest poprawnym JSON-em. Najkrótsze dokumenty to np. {}, [] albo 0.'),
    95: Q('D', 'Czy [1, 2] i [2, 1] to te same dane?', ['Tak, elementy są te same', 'Tak, jeśli to liczby', 'Zależy od biblioteki', 'Nie, w tablicy kolejność się liczy'], 'Tablica jest jak lista. Kolejność nie ma znaczenia tylko dla pól obiektu.'),
    96: Q('A', 'Czy pole może nazywać się "first name", ze spacją?', ['Tak, nazwa to zwykły tekst', 'Nie, spacje są zabronione', 'Tak, ale bez cudzysłowu', 'Nie, tylko z podkreśleniem'], 'Lepiej jednak firstName, bo taką nazwę łatwo powiązać z polem klasy.'),
    97: Q('D', 'Zamiast „Łódź” widzisz krzaczki. Co jest prawdopodobną przyczyną?', ['JSON nie zna polskich liter', 'Brak cudzysłowu', 'Za długi tekst', 'Zapis i odczyt w różnych kodowaniach'], 'JSON wymienia się w UTF-8. Podaj je wprost po obu stronach.'),
    98: Q('B', 'JSON ma 12 poziomów zagnieżdżenia. Czy jest poprawny?', ['Nie, limit to 10', 'Tak, ale trudno się w nim połapać', 'Nie, limit to 6', 'Tak, jeśli nie ma tablic'], 'Zasady nie podają limitu. Biblioteki mają własne, ale dużo wyższe.'),
    99: Q('D', 'W pliku JSON jest hasło do bazy. Czy jest bezpieczne?', ['Tak, JSON jest szyfrowany', 'Tak, bo ma cudzysłów', 'Tak, jeśli plik ma wcięcia', 'Nie, każdy odczyta je w notatniku'], 'JSON to zwykły tekst. Hasła podawaj przez zmienne środowiskowe lub magazyn sekretów.'),
    100: Q('C', 'Które zdanie o JSON jest prawdziwe?', ['Działa tylko z JavaScriptem', 'Dopuszcza komentarze i przecinek na końcu', 'Nazwy pól są w podwójnym cudzysłowie', 'Ma osobny typ dla daty'], 'Brak cudzysłowu i przecinek na końcu to dwa najczęstsze błędy przy ręcznym pisaniu.'),
  },
  grafiki: [
    { plik: 'q-bledy', pytania: [9, 14, 16, 18, 77], svg: ['warstwy', { title: 'JSON jest surowy',
      alt: 'Nazwa bez cudzysłowu, pojedynczy cudzysłów, True i przecinek na końcu są błędne.',
      rows: [{ name: '{"a": 1}', desc: 'nazwa w podwójnym cudzysłowie', tag: 'dobrze', tone: 'ok' }, { name: '{a: 1}', desc: 'nazwa bez cudzysłowu', tag: 'błąd', tone: 'no' }, { name: "{'a': 1}", desc: 'pojedynczy cudzysłów', tag: 'błąd', tone: 'no' }, { name: '{"a": 1,}', desc: 'przecinek po ostatnim polu', tag: 'błąd', tone: 'no' }, { name: '{"a": True}', desc: 'powinno być true', tag: 'błąd', tone: 'no' }], note: 'Jeden taki błąd psuje cały dokument.' }] },
    { plik: 'q-puste', pytania: [15, 73, 74, 94], svg: ['warstwy', { title: 'Różne rodzaje „nic”',
      alt: 'null brak wartości, brak pola, pusty tekst, pusta tablica, pusty obiekt.',
      rows: [{ name: '"a": null', desc: 'pole jest, wartości nie ma', tag: 'null', tone: 'brak' }, { name: '{ }', desc: 'pole a w ogóle nie zostało podane', tag: 'brak pola', tone: 'host' }, { name: '"a": ""', desc: 'tekst o długości 0', tag: 'tekst', tone: 'net' }, { name: '"a": [ ]', desc: 'lista bez elementów', tag: 'tablica', tone: 'vio' }], note: 'Całkiem pusty plik nie jest poprawnym JSON-em.' }] },
    { plik: 'q-liczby', pytania: [20, 71, 72, 79, 89], svg: ['warstwy', { title: 'Liczba czy tekst?',
      alt: '-5 i 1.5e3 to liczby. 007 to błąd. "00950" to tekst.',
      rows: [{ name: '-5', desc: 'minus jest dozwolony', tag: 'liczba', tone: 'ok' }, { name: '1.5e3', desc: 'czyli 1500', tag: 'liczba', tone: 'ok' }, { name: '007', desc: 'zero na początku', tag: 'błąd', tone: 'no' }, { name: '"00950"', desc: 'kod, zera są ważne', tag: 'tekst', tone: 'net' }, { name: '"30"', desc: 'cudzysłów robi z niej tekst', tag: 'tekst', tone: 'net' }], note: 'Tekstem zapisuj to, czego nie będziesz liczyć.' }] },
    { plik: 'q-gleboko', pytania: [7, 37, 53, 63], svg: ['przeplyw', { title: 'Droga do lat w {"address": {"geo": {"lat": 50}}}',
      alt: 'Cały dokument, w nim address, w nim geo, w nim lat równe 50.',
      steps: [{ code: '{ }', lines: ['cały', 'dokument'], tone: 'net' }, { code: 'address', lines: ['obiekt', 'w obiekcie'], tone: 'vio' }, { code: 'geo', lines: ['jeszcze', 'głębiej'], tone: 'vio' }, { code: 'lat', lines: ['wartość 50'], tone: 'ok' }],
      note: 'Zapis skrócony: address.geo.lat.' }] },
    { plik: 'q-kolejnosc', pytania: [58, 62, 75, 95], svg: ['warstwy', { title: 'Czy to te same dane?',
      alt: 'Inna kolejność pól i odstępy: te same. Inna kolejność w tablicy i cudzysłów przy liczbie: inne.',
      rows: [{ name: 'kolejność pól', desc: '{"a":1,"b":2} i {"b":2,"a":1}', tag: 'te same', tone: 'ok' }, { name: 'odstępy', desc: '{"a":1} i { "a" : 1 }', tag: 'te same', tone: 'ok' }, { name: 'kolejność w tablicy', desc: '[1, 2] i [2, 1]', tag: 'inne', tone: 'no' }, { name: 'cudzysłów', desc: '30 i "30"', tag: 'inne', tone: 'no' }], note: 'Dlatego nie porównuj dwóch JSON-ów jako zwykłych tekstów.' }] },
    { plik: 'q-znaki', pytania: [35, 45, 46, 47], svg: ['warstwy', { title: 'Znaki w tekście JSON',
      alt: 'Cudzysłów, ukośnik i nowa linia wymagają ukośnika, polskie litery nie.',
      rows: [{ name: 'cudzysłów "', desc: 'inaczej zakończy tekst', tag: '\\"', tone: 'host' }, { name: 'ukośnik \\', desc: 'np. w ścieżce C:\\dane', tag: '\\\\', tone: 'host' }, { name: 'nowa linia', desc: 'tekst JSON mieści się w jednej', tag: '\\n', tone: 'host' }, { name: 'polska litera Ł', desc: 'plik w UTF-8', tag: 'bez zmian', tone: 'ok' }], note: 'Biblioteka zrobi to za ciebie.' }] },
  ],
};
