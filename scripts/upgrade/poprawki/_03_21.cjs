// 03/21 Stare kolekcje
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Pierwsze kolekcje Javy powstały, zanim pojawiły się `ArrayList` i `HashMap`. Nadal działają, więc spotkasz je w starszych programach. Nauczysz się je rozpoznawać i bezpiecznie zamieniać na nowsze.' },
    { naglowek: 'Czym są kolekcje legacy — i czym NIE są', nowyNaglowek: 'Które kolekcje są stare', tekst: 'To `Vector`, `Stack`, `Hashtable`, `Properties` i `Enumeration`. W starszych tekstach nazywa się je „legacy”, czyli odziedziczone.\n\nNie są zepsute ani zakazane. Po prostu dla każdej, poza `Properties`, jest dziś lepszy wybór. `Properties` nadal służy do plików z ustawieniami.' },
    { naglowek: 'Legacy collections jako stare narzędzia w warsztacie', nowyNaglowek: 'Stare narzędzia w warsztacie', tekst: 'Stary klucz trzymasz dla starych śrub. Do nowej pracy bierzesz wygodniejszy. Tak samo tu: `Vector` zostaje tam, gdzie już jest, a nowy kod piszesz na `ArrayList`.' },
    { naglowek: 'Legacy i ich nowoczesne odpowiedniki', nowyNaglowek: 'Co na co zamienić', tekst: 'Gdy z kolekcji korzysta kilka wątków, zamiast `HashMap` weź `ConcurrentHashMap`.', kod: `Vector       ArrayList
Stack        ArrayDeque
Hashtable    HashMap albo ConcurrentHashMap
Enumeration  Iterator lub pętla for-each
Properties   zostaje, do plików z ustawieniami`, grafika: { plik: 'zamiana', svg: ['warstwy', {
      title: 'Na co uważać przy zamianie',
      alt: 'Vector na ArrayList: znika ochrona przed wątkami. Stack na ArrayDeque: odwrotna kolejność w pętli. Hashtable na HashMap: null nie rzuca już wyjątku.',
      rows: [{ name: 'Vector', desc: 'nowa lista nie chroni przed wątkami', tag: 'ArrayList', tone: 'net' }, { name: 'Stack', desc: 'pętla idzie w odwrotną stronę', tag: 'ArrayDeque', tone: 'vio' }, { name: 'Hashtable', desc: 'null przestaje rzucać wyjątek', tag: 'HashMap', tone: 'host' }, { name: 'Hashtable + wątki', desc: 'ConcurrentHashMap, null dalej zabroniony', tag: 'Concurrent...', tone: 'ok' }],
      note: 'Kod po zamianie się skompiluje, ale może działać trochę inaczej.' }] } },
    { naglowek: 'Vector — stary ArrayList', nowyNaglowek: 'Vector', tekst: '`Vector` to lista na tablicy, jak `ArrayList`. Ma dwie różnice:\n- prawie każda metoda wpuszcza jeden wątek naraz, co trochę kosztuje nawet przy jednym wątku,\n- obok `add` i `get` ma stare nazwy: `addElement`, `elementAt`.', kod: `Vector<String> v = new Vector<>();
v.add("Java");
v.addElement("Python");             // to samo co add()
System.out.println(v.elementAt(0)); // Java, to samo co get(0)` },
    { naglowek: 'Praktyczny przypadek: dlaczego Stack extends Vector jest problemem', nowyNaglowek: 'Stack: stos, do którego można wejść bokiem', tekst: '`Stack` dziedziczy po `Vector`, więc ma też wszystkie metody listy. Można wstawić coś na dół albo do środka, choć stos powinien pozwalać tylko na górę.', kod: `Stack<Integer> stos = new Stack<>();
stos.push(10);
stos.push(20);
stos.push(30);
stos.insertElementAt(999, 0); // wstawia na sam dół
System.out.println(stos);     // [999, 10, 20, 30]`, grafika: { plik: 'stos', svg: ['warstwy', {
      title: 'Stack: góra jest na końcu listy',
      alt: 'push, pop i peek działają na górze. insertElementAt i remove z numerem mogą zmienić dowolne miejsce.',
      rows: [{ name: '30', desc: 'push, pop i peek pracują tutaj', tag: 'góra', tone: 'ok' }, { name: '20', desc: 'remove(1) wyjmie ze środka', tag: 'numer 1', tone: 'no' }, { name: '10', desc: 'insertElementAt(999, 0) wejdzie pod spód', tag: 'numer 0', tone: 'no' }],
      note: 'ArrayDeque nie ma metod z numerem miejsca.' }] } },
    { naglowek: 'Co dzieje się przy migracji Stack na ArrayDeque', nowyNaglowek: 'Zamiana Stack na ArrayDeque', tekst: '1. Zmień typ: `Deque<Integer> stos = new ArrayDeque<>()`.\n2. `push`, `pop` i `peek` zostają. `empty()` zmień na `isEmpty()`.\n3. Usuń wywołania z numerem, np. `get(0)`.\n4. Sprawdź pętle i wypisywanie. `Stack` idzie od dołu, a `ArrayDeque` od góry.\n5. Sprawdź puste stosy. `peek()` ze `Stack` rzucał wyjątek, a z `ArrayDeque` zwraca `null`.\n6. `ArrayDeque` nie przyjmuje `null` i nie chroni przed wątkami.' },
    { naglowek: 'Properties to jedyny wyjątek — nadal w powszechnym użyciu', nowyNaglowek: 'Properties nadal się przydaje', tekst: '`Properties` czyta pliki z wierszami `klucz=wartość`. Klucze i wartości są napisami, więc liczbę trzeba zamienić samemu: `Integer.parseInt(...)`.\n\nUżywaj `setProperty` i `getProperty`. Odziedziczone `put` przyjmie też liczbę, ale `getProperty` jej nie odda, tylko zwróci `null`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `Properties`: ustawienia programów, także w Springu.\n- `Vector` i `Hashtable`: starsze programy i biblioteki, np. tabele w Swing.\n- `Enumeration`: starsze metody, np. nagłówki żądania w serwletach.' },
    { naglowek: 'Pułapka: Hashtable.contains() sprawdza wartość, nie klucz', nowyNaglowek: 'Pułapka: contains() w Hashtable szuka wartości', tekst: 'Nazwa nie mówi, czego szuka, a większość osób spodziewa się klucza. Lepiej pisz `containsKey()` albo `containsValue()`.' },
    { naglowek: 'Hashtable.contains() użyte jak containsKey()', nowyNaglowek: 'Szukanie klucza przez contains()', tekst: 'Klucz jest, a wynik to `false`.', kod: `Hashtable<String, Integer> t = new Hashtable<>();
t.put("wiek", 25);
System.out.println(t.contains("wiek")); // false, bo nie ma takiej wartości` },
    { naglowek: 'Naprawa: containsKey() do sprawdzania klucza', nowyNaglowek: 'Naprawa: containsKey()', tekst: 'Te nazwy działają też w `HashMap`, więc późniejsza zamiana będzie łatwa.', kod: `Hashtable<String, Integer> t = new Hashtable<>();
t.put("wiek", 25);
System.out.println(t.containsKey("wiek")); // true
System.out.println(t.containsValue(25));   // true` },
    { naglowek: 'Kiedy (jeśli w ogóle) użyć legacy collections', nowyNaglowek: 'Kiedy ich użyć', tekst: '- Ustawienia z pliku: `Properties`.\n- Stara biblioteka żąda `Vector`: daj jej `new Vector<>(lista)`, a u siebie trzymaj `ArrayList`.\n- Nowy kod: nie używaj `Vector`, `Stack` ani `Hashtable`.\n- Działający stary kod: zamieniaj, gdy i tak go zmieniasz i masz testy.' },
    { naglowek: 'Katalog metod: klasy legacy i ich nowoczesne odpowiedniki', nowyNaglowek: 'Stare i nowe nazwy metod', tekst: '`Vector`:\n- `addElement(x)`: `add(x)`,\n- `elementAt(i)`: `get(i)`,\n- `removeElement(x)`: `remove(x)`, usuwa po wartości,\n- `removeElementAt(i)`: `remove(i)`, usuwa po numerze,\n- `firstElement()`, `lastElement()`: pierwszy i ostatni, a w pustym wyjątek,\n- `capacity()`: ile się zmieści bez powiększania.\n\n`Stack`: `push`, `pop`, `peek`, `empty` oraz `search(x)`. `search` liczy od góry i od 1, a gdy nie znajdzie, daje -1.\n\n`Hashtable`: `keys()` i `elements()` zwracają `Enumeration` kluczy i wartości.\n\n`Enumeration`: `hasMoreElements()` to `hasNext()`, a `nextElement()` to `next()`. Nie ma usuwania. `Collections.list(e)` zrobi z niej listę.\n\n`Properties`: `getProperty(klucz, domyślna)`, `load(reader)`, `store(writer, opis)`, `stringPropertyNames()`.', kod: `Properties ustawienia = new Properties();
ustawienia.setProperty("port", "8082");
System.out.println(ustawienia.getProperty("port"));              // 8082
System.out.println(ustawienia.getProperty("host", "localhost")); // localhost

Vector<String> stary = new Vector<>(List.of("a", "b"));
List<String> nowa = Collections.list(stary.elements());
System.out.println(nowa);                                        // [a, b]` },
    { naglowek: 'Podsumowanie', tekst: 'W nowym kodzie używaj `ArrayList`, `ArrayDeque` i `HashMap`. Przy wielu wątkach weź `ConcurrentHashMap`. Do plików z ustawieniami zostaje `Properties`. Przy zamianie sprawdź trzy rzeczy: wątki, `null` i kolejność.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Do Vector<String> dodaj A, B, C. Wypisz go, size() i capacity(). Dodaj jeszcze 8 elementów i wypisz oba rozmiary ponownie.', hint: 'size() to liczba elementów, a capacity() to liczba miejsc. Na start jest ich 10.', solution: imp('Vector') + `public static void main(String[] args) {
    Vector<String> vector = new Vector<>();
    vector.add("A");
    vector.add("B");
    vector.add("C");
    System.out.println(vector + " " + vector.size() + " " + vector.capacity()); // [A, B, C] 3 10
    for (int i = 0; i < 8; i++) vector.add("x");
    System.out.println(vector.size() + " " + vector.capacity()); // 11 20
}` },
    2: { prompt: 'W Vector z Java, Kotlin, Scala użyj addElement("Groovy"), elementAt(0), firstElement() i lastElement(). Obok wypisz to samo nowymi metodami.', hint: 'Nowe nazwy to add(), get(0), getFirst() i getLast(). Dwie ostatnie działają od Javy 21.', solution: imp('List', 'Vector') + `public static void main(String[] args) {
    Vector<String> vector = new Vector<>(List.of("Java", "Kotlin", "Scala"));
    vector.addElement("Groovy");
    System.out.println(vector.elementAt(0) + " = " + vector.get(0));          // Java = Java
    System.out.println(vector.firstElement() + " = " + vector.getFirst());    // Java = Java
    System.out.println(vector.lastElement() + " = " + vector.getLast());      // Groovy = Groovy
}` },
    3: { prompt: 'W Vector<Integer> z 10, 20, 30, 40 usuń wartość 20, a potem element o numerze 0. Wypisz wynik po każdym kroku. Jak zrobić to samo przez remove()?', hint: 'removeElement(20) szuka wartości. remove(20) szukałoby numeru 20 i rzuciłoby wyjątek.', solution: imp('List', 'Vector') + `public static void main(String[] args) {
    Vector<Integer> vector = new Vector<>(List.of(10, 20, 30, 40));
    vector.removeElement(20);
    System.out.println(vector); // [10, 30, 40]
    vector.removeElementAt(0);
    System.out.println(vector); // [30, 40]

    vector.remove(Integer.valueOf(30)); // wartość
    vector.remove(0);                   // numer
    System.out.println(vector); // []
}` },
    4: { prompt: 'Na Stack połóż 10, 20, 30. Wypisz peek(), dwa razy pop() i empty().', hint: 'peek() tylko patrzy, a pop() zabiera.', solution: imp('Stack') + `public static void main(String[] args) {
    Stack<Integer> stack = new Stack<>();
    stack.push(10);
    stack.push(20);
    stack.push(30);
    System.out.println(stack.peek());  // 30
    System.out.println(stack.pop());   // 30
    System.out.println(stack.pop());   // 20
    System.out.println(stack.empty()); // false, zostało 10
}` },
    5: { prompt: 'Na Stack połóż A, B, C, B. Wypisz search() dla B, A i X.', hint: 'Góra ma numer 1. Gdy elementu nie ma, dostaniesz -1.', solution: imp('Stack') + `public static void main(String[] args) {
    Stack<String> stack = new Stack<>();
    for (String s : new String[]{"A", "B", "C", "B"}) stack.push(s);
    System.out.println(stack.search("B")); // 1, liczy się najbliższe góry
    System.out.println(stack.search("A")); // 4
    System.out.println(stack.search("X")); // -1
}` },
    6: { prompt: 'Do Hashtable dodaj one=1, two=2, three=3. Wypisz get("two"), containsKey("one"), contains("one") i contains(1).', hint: 'contains() szuka wśród wartości, a nie kluczy.', solution: imp('Hashtable') + `public static void main(String[] args) {
    Hashtable<String, Integer> table = new Hashtable<>();
    table.put("one", 1);
    table.put("two", 2);
    table.put("three", 3);
    System.out.println(table.get("two"));         // 2
    System.out.println(table.containsKey("one")); // true
    // table.contains("one") daje false, bo "one" to klucz
    System.out.println(table.contains("one"));    // false
    System.out.println(table.contains(1));        // true
}` },
    7: { prompt: 'Spróbuj dodać do Hashtable klucz null, a potem wartość null. Złap oba wyjątki i pokaż, że mapa została pusta.', hint: 'Oba przypadki rzucą NullPointerException.', solution: imp('Hashtable') + `public static void main(String[] args) {
    Hashtable<String, Integer> table = new Hashtable<>();
    try {
        table.put(null, 1);
    } catch (NullPointerException e) {
        System.out.println("klucz null: wyjątek");
    }
    try {
        table.put("a", null);
    } catch (NullPointerException e) {
        System.out.println("wartość null: wyjątek");
    }
    System.out.println(table); // {}
}` },
    8: { prompt: 'W Properties ustaw app.name=JavaQuest i app.version=1.0. Wypisz app.name i app.author, z „nieznany”, gdy go nie ma.', hint: 'Drugi argument getProperty() to wartość na wypadek braku klucza.', solution: imp('Properties') + `public static void main(String[] args) {
    Properties props = new Properties();
    props.setProperty("app.name", "JavaQuest");
    props.setProperty("app.version", "1.0");
    System.out.println(props.getProperty("app.name"));               // JavaQuest
    System.out.println(props.getProperty("app.author", "nieznany")); // nieznany
    System.out.println(props.getProperty("app.author"));             // null
}` },
    9: { prompt: 'Przejdź po Vector z raz, dwa, trzy przez Enumeration. Potem zrób to samo pętlą for-each.', hint: 'hasMoreElements() pyta, czy coś zostało, a nextElement() to oddaje.', solution: imp('Enumeration', 'List', 'Vector') + `public static void main(String[] args) {
    Vector<String> vector = new Vector<>(List.of("raz", "dwa", "trzy"));
    Enumeration<String> e = vector.elements();
    while (e.hasMoreElements()) System.out.println(e.nextElement());
    for (String s : vector) System.out.println(s); // to samo, krócej
}` },
    10: { prompt: 'Do Hashtable dodaj a=1, b=2, c=3, d=4. Wypisz klucze przez keys(), a wartości przez elements(). Czy kolejność jest taka jak przy dodawaniu?', hint: 'Hashtable nie pamięta kolejności dodawania.', solution: imp('Enumeration', 'Hashtable') + `public static void main(String[] args) {
    Hashtable<String, Integer> table = new Hashtable<>();
    table.put("a", 1);
    table.put("b", 2);
    table.put("c", 3);
    table.put("d", 4);
    Enumeration<String> keys = table.keys();
    while (keys.hasMoreElements()) System.out.print(keys.nextElement() + " ");
    System.out.println(); // kolejność nie jest obiecana
    Enumeration<Integer> values = table.elements();
    while (values.hasMoreElements()) System.out.print(values.nextElement() + " ");
}` },
    11: { prompt: 'Zmierz czas dodania miliona liczb do Vector i do ArrayList. Powtórz 5 razy i patrz na ostatnie wyniki. Wypisz też capacity().', hint: 'Metoda time(List<Integer>) zmierzy obie klasy. Pierwszy pomiar bywa zawyżony.', solution: imp('ArrayList', 'List', 'Vector') + `static long time(List<Integer> list) {
    long start = System.nanoTime();
    for (int i = 0; i < 1_000_000; i++) list.add(i);
    return (System.nanoTime() - start) / 1000;
}

public static void main(String[] args) {
    for (int i = 1; i <= 5; i++) {
        Vector<Integer> vector = new Vector<>();
        System.out.println(i + ". Vector " + time(vector) + " µs, ArrayList " + time(new ArrayList<>()) + " µs");
        if (i == 5) System.out.println("miejsc: " + vector.capacity()); // 1310720, czyli 10 podwojone 17 razy
    }
}` },
    12: { prompt: 'Na Stack i na ArrayDeque połóż 1, 2, 3 i zdejmij jeden element. Porównaj wynik pop() i to, jak wypisuje się reszta.', hint: 'pop() da to samo, ale println pokaże odwrotną kolejność.', solution: imp('ArrayDeque', 'Deque', 'Stack') + `public static void main(String[] args) {
    Stack<Integer> stack = new Stack<>();
    Deque<Integer> deque = new ArrayDeque<>();
    for (int i = 1; i <= 3; i++) {
        stack.push(i);
        deque.push(i);
    }
    System.out.println(stack.pop() + " " + deque.pop()); // 3 3
    System.out.println(stack); // [1, 2], od dołu
    System.out.println(deque); // [2, 1], od góry
}` },
    13: { prompt: 'Do Hashtable i HashMap z a=1, b=2 spróbuj dodać klucz null i wartość null. Porównaj, co się stanie.', hint: 'Napisz jedną metodę tryPut(Map, klucz, wartość) dla obu.', solution: imp('HashMap', 'Hashtable', 'Map') + `static void tryPut(Map<String, Integer> map, String key, Integer value) {
    String name = map.getClass().getSimpleName();
    try {
        map.put(key, value);
        System.out.println(name + ": przyjęte");
    } catch (NullPointerException e) {
        System.out.println(name + ": wyjątek");
    }
}

public static void main(String[] args) {
    Map<String, Integer> old = new Hashtable<>(Map.of("a", 1, "b", 2));
    Map<String, Integer> modern = new HashMap<>(old);
    tryPut(old, null, 9);     // wyjątek
    tryPut(old, "c", null);   // wyjątek
    tryPut(modern, null, 9);  // przyjęte
    tryPut(modern, "c", null); // przyjęte
}` },
    14: { prompt: 'Wczytaj do Properties tekst: komentarz „# baza”, db.host=localhost, db.port=5432, db.name=quest. Wypisz ustawienia po kolei według klucza.', hint: 'load(new StringReader(tekst)). Wiersze od # są pomijane, a stringPropertyNames() daje klucze.', solution: 'import java.io.IOException;\nimport java.io.StringReader;\n' + imp('Properties', 'TreeSet') + `public static void main(String[] args) throws IOException {
    String text = "# baza\\ndb.host=localhost\\ndb.port=5432\\ndb.name=quest";
    Properties props = new Properties();
    props.load(new StringReader(text));
    for (String key : new TreeSet<>(props.stringPropertyNames())) {
        System.out.println(key + "=" + props.getProperty(key)); // db.host, db.name, db.port
    }
}` },
    15: { prompt: 'Zrób Properties z wartościami domyślnymi timeout=30 i retries=1. Na ich podstawie zrób drugie, w którym retries=3. Wypisz oba ustawienia oraz size() i get("timeout").', hint: 'new Properties(domyslne). Domyślne widzi getProperty(), ale get() i size() już nie.', solution: imp('Properties') + `public static void main(String[] args) {
    Properties defaults = new Properties();
    defaults.setProperty("timeout", "30");
    defaults.setProperty("retries", "1");
    Properties props = new Properties(defaults);
    props.setProperty("retries", "3");
    System.out.println(props.getProperty("timeout")); // 30
    System.out.println(props.getProperty("retries")); // 3
    System.out.println(props.size());                 // 1
    System.out.println(props.get("timeout"));         // null
}` },
    16: { prompt: 'Dwa wątki dodają po 1000 elementów do Vector i do Collections.synchronizedList(new ArrayList<>()). Wypisz oba rozmiary. Która z nich pozwala wybrać rodzaj listy w środku?', hint: 'synchronizedList osłania dowolną listę, np. LinkedList. Vector jest zawsze sobą.', solution: imp('ArrayList', 'Collections', 'List', 'Vector') + `static int fill(List<Integer> list) throws InterruptedException {
    Runnable task = () -> { for (int i = 0; i < 1000; i++) list.add(i); };
    Thread a = new Thread(task), b = new Thread(task);
    a.start();
    b.start();
    a.join();
    b.join();
    return list.size();
}

public static void main(String[] args) throws InterruptedException {
    System.out.println(fill(new Vector<>()));                                 // 2000
    System.out.println(fill(Collections.synchronizedList(new ArrayList<>()))); // 2000
    // rodzaj listy w środku wybierasz tylko w synchronizedList
}` },
    17: { prompt: 'Na Stack połóż 1, 2, 3 i wstaw 99 na dół przez insertElementAt(99, 0). Wypisz peek(), a potem zdejmij wszystko.', hint: '99 dodano ostatnie, a na stosie powinno zejść pierwsze. Zobacz, kiedy zejdzie.', solution: imp('Stack') + `public static void main(String[] args) {
    Stack<Integer> stack = new Stack<>();
    stack.push(1);
    stack.push(2);
    stack.push(3);
    stack.insertElementAt(99, 0);
    System.out.println(stack + " " + stack.peek()); // [99, 1, 2, 3] 3
    while (!stack.empty()) System.out.print(stack.pop() + " "); // 3 2 1 99
}` },
    18: { prompt: 'Masz Enumeration z Vector x, y, z. Zamień ją na listę i na Iterator. Wypisz oba.', hint: 'Collections.list(e) robi listę, a e.asIterator() działa od Javy 9. Enumeration jest jednorazowa, więc weź ją dwa razy.', solution: imp('Collections', 'Iterator', 'List', 'Vector') + `public static void main(String[] args) {
    Vector<String> vector = new Vector<>(List.of("x", "y", "z"));
    List<String> list = Collections.list(vector.elements());
    System.out.println(list); // [x, y, z]

    Iterator<String> it = vector.elements().asIterator();
    while (it.hasNext()) System.out.print(it.next() + " "); // x y z
}` },
    19: { prompt: 'Do Hashtable dodaj key1=1 … key5=5. Wypisz wpisy przez keys() i get(), a potem przez entrySet().', hint: 'Hashtable to też Map, więc ma entrySet() i forEach().', solution: imp('Enumeration', 'Hashtable', 'Map') + `public static void main(String[] args) {
    Hashtable<String, Integer> table = new Hashtable<>();
    for (int i = 1; i <= 5; i++) table.put("key" + i, i);

    Enumeration<String> keys = table.keys();
    while (keys.hasMoreElements()) {
        String key = keys.nextElement();
        System.out.println(key + " " + table.get(key));
    }
    for (Map.Entry<String, Integer> entry : table.entrySet()) {
        System.out.println(entry.getKey() + " " + entry.getValue());
    }
}` },
    20: { prompt: 'Zamień Properties (db.host, db.port, app.name, app.debug) na Map<String, String> posortowaną po kluczu.', hint: 'Klucze da stringPropertyNames(), a wartości getProperty().', solution: imp('Map', 'Properties', 'TreeMap') + `public static void main(String[] args) {
    Properties props = new Properties();
    props.setProperty("db.host", "localhost");
    props.setProperty("db.port", "5432");
    props.setProperty("app.name", "JavaQuest");
    props.setProperty("app.debug", "true");

    Map<String, String> sorted = new TreeMap<>();
    for (String key : props.stringPropertyNames()) sorted.put(key, props.getProperty(key));
    System.out.println(sorted); // {app.debug=true, app.name=JavaQuest, db.host=localhost, db.port=5432}
}` },
    21: { prompt: 'Napisz klasę Config na Properties z metodami getInt, getBoolean i getString, każda z wartością domyślną. Przy złej liczbie rzuć wyjątek z nazwą ustawienia. Sprawdź port=8080, debug=true, limit=abc.', hint: 'Złap NumberFormatException i rzuć IllegalArgumentException z kluczem i wartością.', solution: imp('Properties') + `static class Config {
    private final Properties props;

    Config(Properties props) { this.props = props; }

    String getString(String key, String def) { return props.getProperty(key, def); }

    boolean getBoolean(String key, boolean def) {
        String value = props.getProperty(key);
        return value == null ? def : Boolean.parseBoolean(value.trim());
    }

    int getInt(String key, int def) {
        String value = props.getProperty(key);
        if (value == null) return def;
        try {
            return Integer.parseInt(value.trim());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(key + ": to nie jest liczba: " + value, e);
        }
    }
}

public static void main(String[] args) {
    Properties props = new Properties();
    props.setProperty("port", "8080");
    props.setProperty("debug", "true");
    props.setProperty("limit", "abc");
    Config config = new Config(props);
    System.out.println(config.getInt("port", 80));            // 8080
    System.out.println(config.getBoolean("debug", false));    // true
    System.out.println(config.getString("host", "localhost")); // localhost
    try {
        config.getInt("limit", 10);
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // limit: to nie jest liczba: abc
    }
}` },
    22: { prompt: 'Cztery wątki dodają po 10 000 elementów: raz do Vector, raz do ArrayList. Wypisz rozmiary. Jeśli wątek rzuci wyjątek, policz go.', hint: 'Wyjątek w wątku nie trafi do catch w main(). Złap go w samym wątku.', solution: imp('ArrayList', 'List', 'Vector', 'concurrent.atomic.AtomicInteger') + `static void test(List<Integer> list) throws InterruptedException {
    AtomicInteger errors = new AtomicInteger();
    List<Thread> threads = new ArrayList<>();
    for (int t = 0; t < 4; t++) {
        threads.add(new Thread(() -> {
            try {
                for (int i = 0; i < 10_000; i++) list.add(i);
            } catch (RuntimeException e) {
                errors.incrementAndGet();
            }
        }));
    }
    for (Thread thread : threads) thread.start();
    for (Thread thread : threads) thread.join();
    System.out.println(list.getClass().getSimpleName() + " " + list.size() + ", wyjątki: " + errors);
}

public static void main(String[] args) throws InterruptedException {
    test(new Vector<>());    // Vector 40000, wyjątki: 0
    test(new ArrayList<>()); // zwykle mniej niż 40000, czasem z wyjątkiem
}` },
    23: { prompt: 'Policz wyrażenie zapisane w odwrotnej notacji polskiej, np. "5 3 + 8 2 - *", czyli (5 + 3) * (8 - 2). Użyj Stack<Integer>. Sprawdź też "7 2 -".', hint: 'Liczbę połóż na stos. Przy znaku zdejmij dwie: pierwsza zdjęta to prawa strona działania.', solution: imp('Stack') + `static int evaluate(String expression) {
    Stack<Integer> stack = new Stack<>();
    for (String token : expression.split(" ")) {
        if (!"+-*/".contains(token)) {
            stack.push(Integer.parseInt(token));
            continue;
        }
        int right = stack.pop();
        int left = stack.pop();
        stack.push(switch (token) {
            case "+" -> left + right;
            case "-" -> left - right;
            case "*" -> left * right;
            default -> left / right;
        });
    }
    return stack.pop();
}

public static void main(String[] args) {
    System.out.println(evaluate("5 3 + 8 2 - *")); // 48
    System.out.println(evaluate("7 2 -"));         // 5
}` },
    24: { prompt: 'Sprawdź stosem, czy nawiasy się zgadzają. Przetestuj "({[]})", "([)]", "(()" i ")(".', hint: 'Po nawiasie otwierającym połóż na stos ten, który ma go zamknąć. Potem wystarczy porównać.', solution: imp('Stack') + `static boolean isBalanced(String s) {
    Stack<Character> expected = new Stack<>();
    for (char c : s.toCharArray()) {
        switch (c) {
            case '(' -> expected.push(')');
            case '[' -> expected.push(']');
            case '{' -> expected.push('}');
            case ')', ']', '}' -> {
                if (expected.empty() || expected.pop() != c) return false;
            }
            default -> { }
        }
    }
    return expected.empty();
}

public static void main(String[] args) {
    System.out.println(isBalanced("({[]})")); // true
    System.out.println(isBalanced("([)]"));   // false
    System.out.println(isBalanced("(()"));    // false
    System.out.println(isBalanced(")("));     // false
}` },
    25: { prompt: 'Dwa wątki po 10 000 razy zwiększają licznik strony w Hashtable: raz przez get() i put(), raz przez merge(). Porównaj wyniki.', hint: 'get() i put() to dwa osobne kroki. merge() w Hashtable to jeden krok, więc nie trzeba dodawać synchronized.', solution: imp('Hashtable') + `static void runTwice(Runnable step) throws InterruptedException {
    Runnable task = () -> { for (int i = 0; i < 10_000; i++) step.run(); };
    Thread a = new Thread(task), b = new Thread(task);
    a.start();
    b.start();
    a.join();
    b.join();
}

public static void main(String[] args) throws InterruptedException {
    Hashtable<String, Integer> visits = new Hashtable<>();
    visits.put("get+put", 0);
    runTwice(() -> visits.put("get+put", visits.get("get+put") + 1));
    runTwice(() -> visits.merge("merge", 1, Integer::sum));
    System.out.println("get i put: " + visits.get("get+put")); // zwykle mniej niż 20000
    System.out.println("merge: " + visits.get("merge"));       // zawsze 20000
}` },
    26: { prompt: 'Napisz metody zamieniające Vector<T> na ArrayList<T> i Hashtable<K, V> na HashMap<K, V>. Pokaż, że zmiana kopii nie rusza oryginału.', hint: 'Wystarczy konstruktor: new ArrayList<>(vector) i new HashMap<>(table).', solution: imp('ArrayList', 'HashMap', 'Hashtable', 'List', 'Map', 'Vector') + `static <T> List<T> toList(Vector<T> vector) { return new ArrayList<>(vector); }

static <K, V> Map<K, V> toMap(Hashtable<K, V> table) { return new HashMap<>(table); }

public static void main(String[] args) {
    Vector<String> vector = new Vector<>(List.of("a", "b"));
    List<String> list = toList(vector);
    System.out.println(list.equals(vector)); // true
    list.add("c");
    System.out.println(vector + " " + list); // [a, b] [a, b, c]

    Hashtable<String, Integer> table = new Hashtable<>(Map.of("x", 1));
    Map<String, Integer> map = toMap(table);
    System.out.println(map.equals(table)); // true
    map.put("y", 2);
    System.out.println(table + " " + map); // {x=1} {x=1, y=2}
}` },
    27: { prompt: 'Połącz ustawienia domyślne (host=localhost, port=8080, timeout=30) z ustawieniami użytkownika (port=9090). Przy powtórce wygrywa użytkownik. Oryginały mają zostać bez zmian.', hint: 'Do nowego Properties najpierw putAll(domyślne), potem putAll(użytkownika).', solution: imp('Properties', 'TreeMap') + `static Properties merge(Properties defaults, Properties user) {
    Properties result = new Properties();
    result.putAll(defaults);
    result.putAll(user); // późniejszy wpis zastępuje wcześniejszy
    return result;
}

public static void main(String[] args) {
    Properties defaults = new Properties();
    defaults.setProperty("host", "localhost");
    defaults.setProperty("port", "8080");
    defaults.setProperty("timeout", "30");
    Properties user = new Properties();
    user.setProperty("port", "9090");

    System.out.println(new TreeMap<>(merge(defaults, user))); // {host=localhost, port=9090, timeout=30}
    System.out.println(defaults.getProperty("port"));         // 8080
}` },
    28: { prompt: 'Napisz klasę, która z Enumeration<T> robi Iterator<T>. Użyj jej na elementach Vector. Co zrobi remove()?', hint: 'hasNext() woła hasMoreElements(), a next() woła nextElement(). Domyślne remove() rzuca UnsupportedOperationException.', solution: imp('Enumeration', 'Iterator', 'List', 'Vector') + `static class EnumerationAdapter<T> implements Iterator<T> {
    private final Enumeration<T> source;

    EnumerationAdapter(Enumeration<T> source) { this.source = source; }

    @Override public boolean hasNext() { return source.hasMoreElements(); }
    @Override public T next() { return source.nextElement(); }
}

public static void main(String[] args) {
    Vector<String> vector = new Vector<>(List.of("a", "b", "c"));
    Iterator<String> it = new EnumerationAdapter<>(vector.elements());
    while (it.hasNext()) System.out.println(it.next()); // a, b, c
    try {
        it.remove();
    } catch (UnsupportedOperationException e) {
        System.out.println("usuwać się nie da");
    }
    // w Javie 9 i nowszej jest gotowe vector.elements().asIterator()
}` },
    29: { prompt: 'Napisz metodę addHeader(Vector<Integer>), która wstawia 999 na początek. Podaj jej Stack z 1, 2, 3 i pokaż, co zejdzie na końcu. Potem zrób stos na Deque i sprawdź, czy metoda go przyjmie.', hint: 'Stack jest rodzajem Vector, więc pasuje. Deque nie, i zatrzyma to kompilator.', solution: imp('ArrayDeque', 'Deque', 'Stack', 'Vector') + `static void addHeader(Vector<Integer> v) { v.insertElementAt(999, 0); }

public static void main(String[] args) {
    Stack<Integer> stack = new Stack<>();
    for (int i = 1; i <= 3; i++) stack.push(i);
    addHeader(stack);
    while (!stack.empty()) System.out.print(stack.pop() + " "); // 3 2 1 999
    System.out.println();

    Deque<Integer> safe = new ArrayDeque<>();
    for (int i = 1; i <= 3; i++) safe.push(i);
    // addHeader(safe); nie skompiluje się, bo Deque to nie Vector
    while (!safe.isEmpty()) System.out.print(safe.pop() + " "); // 3 2 1
}` },
    30: { prompt: 'Porównaj czas 500 000 operacji: Vector i ArrayList (add), Hashtable i HashMap (put), Stack i ArrayDeque (push, potem pop). Zrób 5 rund i wypisz tylko ostatnią.', hint: 'Wcześniejsze rundy pozwolą Javie się rozpędzić. Kod pomiaru zrób jeden dla wszystkich.', solution: imp('ArrayDeque', 'ArrayList', 'Deque', 'HashMap', 'Hashtable', 'List', 'Map', 'Stack', 'Vector') + `static final int N = 500_000;

static void addAll(List<Integer> list) { for (int i = 0; i < N; i++) list.add(i); }
static void putAll(Map<Integer, Integer> map) { for (int i = 0; i < N; i++) map.put(i, i); }

static void useStack(Stack<Integer> stack) {
    for (int i = 0; i < N; i++) stack.push(i);
    while (!stack.empty()) stack.pop();
}

static void useDeque(Deque<Integer> deque) {
    for (int i = 0; i < N; i++) deque.push(i);
    while (!deque.isEmpty()) deque.pop();
}

static void report(boolean show, String name, Runnable task) {
    long start = System.nanoTime();
    task.run();
    long micros = (System.nanoTime() - start) / 1000;
    if (show) System.out.println(name + ": " + micros + " µs");
}

public static void main(String[] args) {
    for (int round = 1; round <= 5; round++) {
        boolean last = round == 5;
        report(last, "Vector", () -> addAll(new Vector<>()));
        report(last, "ArrayList", () -> addAll(new ArrayList<>()));
        report(last, "Hashtable", () -> putAll(new Hashtable<>()));
        report(last, "HashMap", () -> putAll(new HashMap<>()));
        report(last, "Stack", () -> useStack(new Stack<>()));
        report(last, "ArrayDeque", () -> useDeque(new ArrayDeque<>()));
    }
}` },
  },
  quiz: {
    1: Q('B', 'Czym jest Vector?', ['Rysunkiem w Javie', 'Starszą listą podobną do ArrayList', 'Mapą, w której kluczami są liczby', 'Listą o stałym rozmiarze'], 'Też trzyma elementy w tablicy i sama rośnie. Powstała kilka lat przed ArrayList.'),
    2: Q('C', 'Metoda przyjmuje List<String>. Czy podasz jej Vector<String>?', ['Nie, to stara klasa', 'Tylko po rzutowaniu', 'Tak', 'Tylko pusty'], 'Vector dostosowano do interfejsu List. Dzięki temu zamiana na ArrayList jest zwykle łatwa.'),
    3: Q('D', 'W starym kodzie widzisz v.addElement("a"). Na co to zmienisz?', ['v.set(0, "a")', 'v.addFirst("a")', 'v.push("a")', 'v.add("a")'], 'Obie dodają na koniec. addElement() to nazwa sprzed interfejsu List.'),
    4: Q('A', 'Co odpowiada v.elementAt(2)?', ['v.get(2)', 'v.remove(2)', 'v.contains(2)', 'v.indexOf(2)'], 'Obie dają trzeci element, bo numery zaczynają się od 0.'),
    5: Q('D', 'Vector jest pusty. Co zrobi firstElement()?', ['Zwróci null', 'Zwróci 0', 'Poczeka na element', 'Rzuci NoSuchElementException'], 'Nie ma czego oddać. Najpierw sprawdź isEmpty().'),
    6: Q('C', 'Co wypisze:', ['a', 'b', 'c', '3'], 'lastElement() oddaje ostatni i go nie usuwa. Od Javy 21 to samo robi getLast().', M('', 'Vector<String> v = new Vector<>(List.of("a", "b", "c"));\nSystem.out.println(v.lastElement());')),
    7: Q('D', 'Vector ma size() 3 i capacity() 10. Co to znaczy?', ['Zostały 3 miejsca', 'Lista przyjmie najwyżej 10 elementów', 'Siedem elementów to null', 'Są 3 elementy, a miejsca na 10'], 'Przy jedenastym Vector weźmie większą tablicę. To nie jest limit.'),
    8: Q('A', 'Vector na 10 miejsc dostaje jedenasty element. Ile miejsc będzie miał?', ['20', '11', '15', '100'], 'Podwaja tablicę. ArrayList rośnie wolniej, o połowę, czyli z 10 do 15.'),
    9: Q('D', 'Czemu Vector bywa wolniejszy od ArrayList nawet przy jednym wątku?', ['Sortuje elementy', 'Trzyma je w plikach', 'Kopiuje całą tablicę przy get()', 'Przy każdej metodzie zakłada blokadę'], 'Pilnuje, by wszedł jeden wątek naraz, choć nie ma innych. Zwykle to mała różnica.'),
    10: Q('B', 'Co usunie v.removeElement(20) z Vector<Integer>?', ['Element o numerze 20', 'Pierwszą wartość 20', 'Wszystkie wartości 20', '20 elementów'], 'Samo v.remove(20) usunęłoby element o numerze 20. Uważaj na to przy zamianie nazw.'),
    11: Q('C', 'Czym zastąpisz v.removeElementAt(0)?', ['v.removeElement(0)', 'v.clear()', 'v.remove(0)', 'v.pop()'], 'Obie usuwają po numerze. removeElement(0) szukałoby wartości 0.'),
    12: Q('B', 'Stara metoda zwraca Enumeration<String>. Co z nią zrobisz?', ['Dodasz do niej elementy', 'Przejdziesz po elementach po kolei', 'Pobierzesz element numer 5', 'Posortujesz ją'], 'To dawny Iterator: pyta, czy coś jeszcze jest, i oddaje następny.'),
    13: Q('C', 'Która para metod należy do Enumeration?', ['hasNext() i next()', 'size() i get()', 'hasMoreElements() i nextElement()', 'peek() i pop()'], 'Pierwsza para to Iterator. Zmieniły się głównie nazwy, na krótsze.'),
    14: Q('B', 'Idziesz po Enumeration i chcesz usuwać elementy. Czy się da?', ['Tak, metodą remove()', 'Nie, ona tylko czyta', 'Tak, przez nextElement()', 'Tylko ostatni'], 'Usuwanie w trakcie przechodzenia dodał dopiero Iterator. Na liście wygodniejsze jest removeIf().'),
    15: Q('B', 'Masz Enumeration e, a chcesz listę. Co wpiszesz?', ['List.of(e)', 'Collections.list(e)', 'new ArrayList<>(e)', 'e.toList()'], 'List.of(e) dałoby listę z jednym elementem: samą Enumeration.'),
    16: Q('B', 'Czy Vector przyjmie null?', ['Nie, rzuci wyjątek', 'Tak, jak ArrayList', 'Tylko raz', 'Tylko na końcu'], 'Zakaz null dotyczy Hashtable, a nie Vector.'),
    17: Q('A', 'Zwykła lista w programie z jednym wątkiem. Co zamiast Vector?', ['ArrayList', 'Stack', 'Hashtable', 'CopyOnWriteArrayList'], 'Działa tak samo i nie zakłada zbędnych blokad. Ostatnia kopiuje się przy każdej zmianie.'),
    18: Q('A', 'Co wypisze:', ['[7]', '[5]', '[6, 7]', '[5, 7]'], 'Najpierw znika element numer 1, czyli 6. Potem znika wartość 5.', M('', 'Vector<Integer> v = new Vector<>(List.of(5, 6, 7));\nv.remove(1);\nv.remove(Integer.valueOf(5));\nSystem.out.println(v);')),
    19: Q('A', 'Jak najprościej przejść po Vector?', ['Zwykłą pętlą for-each', 'Tylko przez Enumeration', 'Najpierw zmienić go w tablicę', 'Nie da się'], 'Vector to też List. Enumeration zobaczysz głównie w starym kodzie.'),
    20: Q('C', 'new Vector<>(5) i od razu size(). Jaki wynik?', ['5', '10', '0', 'wyjątek'], 'Liczba 5 to przygotowane miejsca, a nie elementy.'),
    21: Q('D', 'Po czym dziedziczy Stack?', ['Po ArrayDeque', 'Po LinkedList', 'Po Queue', 'Po Vector'], 'Dostał więc wszystkie metody listy, także te, których stos mieć nie powinien.'),
    22: Q('C', 'Kładziesz na stos A, B, C. Co zejdzie pierwsze?', ['A', 'B', 'C', 'Zależy od liczby elementów'], 'Jak w stosie talerzy: bierzesz ostatnio położony.'),
    23: Q('C', 'Gdzie push() kładzie element w Stack, patrząc jak na listę?', ['Na numer 0', 'W środku', 'Na końcu', 'Tam, gdzie wolne'], 'Góra stosu to koniec listy. Dlatego get(0) pokaże spód.'),
    24: Q('B', 'Co wypisze:', ['3 3', '3 2', '1 2', '3 1'], 'pop() oddaje 3 i usuwa. Na górze zostaje 2.', M('', 'Stack<Integer> s = new Stack<>();\ns.push(1);\ns.push(2);\ns.push(3);\nSystem.out.println(s.pop() + " " + s.peek());')),
    25: Q('C', 'Chcesz tylko zobaczyć górę stosu, bez zabierania. Co wywołasz?', ['pop()', 'push()', 'peek()', 'remove(0)'], 'pop() też pokaże górę, ale ją usunie. remove(0) zabierze spód.'),
    26: Q('A', 'Na stosie leży A, a na nim B. Co da search("B")?', ['1', '0', '2', '-1'], 'Liczy od góry i zaczyna od 1, inaczej niż indexOf().'),
    27: Q('D', 'search(x) zwróciło -1. Co to znaczy?', ['x leży na dnie', 'x leży na górze', 'Stos jest pełny', 'x nie ma na stosie'], 'Góra dałaby 1, a dno liczbę równą size().'),
    28: Q('B', 'Co jest nie tak z tym, że Stack ma metodę insertElementAt()?', ['Jest za wolna', 'Pozwala wcisnąć element pod inne', 'Usuwa elementy', 'Działa tylko raz'], 'Na stosie powinno się ruszać tylko górę. Ktoś przez pomyłkę może zepsuć kolejność.'),
    29: Q('D', 'Piszesz nowy program i potrzebujesz stosu. Co wybierzesz?', ['Stack<Integer> s = new Stack<>()', 'Vector<Integer> s = new Vector<>()', 'Queue<Integer> s = new PriorityQueue<>()', 'Deque<Integer> s = new ArrayDeque<>()'], 'Ma push(), pop() i peek(), a nie ma metod, które pozwalają grzebać w środku.'),
    30: Q('D', 'Zamieniasz Stack na ArrayDeque i kod s.empty() się nie kompiluje. Co wpisać?', ['s.clear()', 's.size()', 's.peek()', 's.isEmpty()'], 'empty() ma tylko Stack. isEmpty() działa w obu.'),
    31: Q('A', 'Do czego podobna jest Hashtable?', ['Do HashMap', 'Do ArrayList', 'Do TreeSet', 'Do Queue'], 'Też trzyma klucze i wartości. Jest starsza, nie przyjmuje null i wpuszcza jeden wątek naraz.'),
    32: Q('D', 'Hashtable: put(null, 1). Co się stanie?', ['Doda wpis z kluczem null', 'Pominie go', 'Nie skompiluje się', 'Rzuci NullPointerException'], 'Liczy hashCode() klucza, a null nie ma metod. HashMap traktuje null osobno.'),
    33: Q('A', 'get("x") z Hashtable dało null. Co wiesz?', ['Klucza x nie ma', 'Wartość to null', 'Mapa jest pusta', 'Klucz jest za krótki'], 'Wartości null nie wolno dodać. W HashMap ten sam wynik ma dwa znaczenia.'),
    34: Q('D', 'Która mapa przyjmie klucz null?', ['Hashtable', 'ConcurrentHashMap', 'Map.of()', 'HashMap'], 'Tylko jeden taki klucz, bo klucze się nie powtarzają. Pozostałe rzucą wyjątek.'),
    35: Q('C', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'contains() szuka wśród wartości, a „wiek” to klucz.', M('', 'Hashtable<String, Integer> t = new Hashtable<>();\nt.put("wiek", 25);\nSystem.out.println(t.contains("wiek") + " " + t.contains(25));')),
    36: Q('A', 'Chcesz klucze z Hashtable. Co zamiast starego keys()?', ['keySet()', 'values()', 'elements()', 'contains()'], 'Po keySet() przejdziesz pętlą for-each. elements() daje wartości.'),
    37: Q('B', 'Czy na Hashtable zadziała getOrDefault() i merge()?', ['Nie, to stara klasa', 'Tak, to też Map', 'Tylko getOrDefault()', 'Tylko po zamianie na HashMap'], 'Starą klasę dostosowano do Map, więc dostała też późniejsze metody.'),
    38: Q('B', 'Program ma jeden wątek i używa Hashtable. Na co ją zamienić?', ['Na Properties', 'Na HashMap', 'Na Vector', 'Na Enumeration'], 'Blokady nie są tu potrzebne. Sprawdź tylko, czy kod nie liczył na wyjątek przy null.'),
    39: Q('B', 'Z Hashtable korzysta 20 wątków. Na co ją zamienić?', ['Na HashMap', 'Na ConcurrentHashMap', 'Na TreeMap', 'Na ArrayList'], 'Wątki przestaną czekać na siebie przy każdym odczycie. HashMap mogłaby gubić dane.'),
    40: Q('C', 'Dodajesz do Hashtable a, b, c i wypisujesz. Jaka będzie kolejność?', ['Zawsze a, b, c', 'Zawsze c, b, a', 'Nieobiecana, nie licz na nią', 'Według wartości'], 'Zależy od hashCode() i wielkości tablicy. Kolejność dodawania pamięta LinkedHashMap.'),
    41: Q('C', 'Czemu props.put("port", 80) się kompiluje, choć Properties jest dla napisów?', ['80 zamienia się w "80"', 'To błąd kompilatora', 'put() pochodzi z Hashtable i bierze każdy obiekt', 'Liczby są też napisami'], 'getProperty("port") odda potem null, bo to nie napis. Używaj setProperty().'),
    42: Q('A', 'Do czego dziś najczęściej służy Properties?', ['Do ustawień z pliku klucz=wartość', 'Do list zakupów', 'Do stosów', 'Do sortowania'], 'Adres bazy czy port zmienisz wtedy bez ruszania kodu.'),
    43: Q('A', 'Jak dodać ustawienie do Properties?', ['setProperty("port", "80")', 'add("port=80")', 'push("port", "80")', 'getProperty("port", "80")'], 'Przyjmuje tylko napisy, więc pomyłkę z typem wykryje kompilator. Ostatnia tylko czyta.'),
    44: Q('A', 'Co wypisze:', ['brak null', 'null null', 'brak brak', 'wyjątek'], 'Drugi argument to wartość na wypadek braku klucza. Sam klucz nie zostaje dodany.', M('', 'Properties p = new Properties();\nSystem.out.println(p.getProperty("a", "brak") + " " + p.getProperty("a"));')),
    45: Q('D', 'Która z tych klas nadal ma sens w nowym programie?', ['Vector', 'Stack', 'Hashtable', 'Properties'], 'Umie czytać i zapisywać pliki .properties. Pozostałe mają lepsze następczynie.'),
    46: Q('B', 'Co robi props.load(reader)?', ['Zapisuje ustawienia do pliku', 'Wczytuje wiersze klucz=wartość', 'Usuwa ustawienia', 'Wczytuje całą książkę'], 'Do zapisu służy store(). Wiersze zaczynające się od # są pomijane.'),
    47: Q('D', 'Co wypisze:', ['30 30', 'null null', 'null 30', '30 null'], 'getProperty() zagląda też do ustawień domyślnych, a get() tylko do własnych.', M('', 'Properties domyslne = new Properties();\ndomyslne.setProperty("czas", "30");\nProperties p = new Properties(domyslne);\nSystem.out.println(p.getProperty("czas") + " " + p.get("czas"));')),
    48: Q('D', 'Potrzebujesz nazw wszystkich ustawień, razem z domyślnymi. Co wywołasz?', ['keySet()', 'values()', 'size()', 'stringPropertyNames()'], 'keySet() pokaże tylko te dodane wprost.'),
    49: Q('B', 'Ustawienie port to "8080". Jak dostać z niego liczbę?', ['(int) props.getProperty("port")', 'Integer.parseInt(props.getProperty("port"))', 'props.getInt("port")', 'props.getProperty("port") + 0'], 'Properties ma same napisy. Dodanie 0 dałoby napis "80800".'),
    50: Q('B', 'W p jest port=80. Co zrobi p.putAll(inne), gdy w inne jest port=90?', ['Zostawi 80', 'Zmieni na 90', 'Rzuci wyjątek', 'Zapisze oba'], 'Późniejszy wpis zastępuje wcześniejszy. Dlatego ustawienia użytkownika dodaje się jako ostatnie.'),
    51: Q('C', 'Czemu w nowym kodzie nie używa się Vector i Hashtable?', ['Java 25 je usunęła', 'Mają limit elementów', 'Ich następczynie są wygodniejsze i zwykle szybsze', 'Nie przyjmują obiektów'], 'Działają nadal, ale zakładają blokady, których zwykle nie potrzebujesz.'),
    52: Q('C', 'Która zamiana jest dobra?', ['Vector na HashMap', 'Vector na Stack', 'Vector na ArrayList', 'Vector na Properties'], 'Obie to listy na tablicy. HashMap potrzebuje kluczy.'),
    53: Q('A', 'Zamieniasz Stack na ArrayDeque. Co może się po cichu zmienić?', ['Kolejność w pętli for-each', 'To, co oddaje pop()', 'Nazwa push()', 'Typ elementów'], 'Stack idzie od dołu, ArrayDeque od góry. Kompilator tego nie zgłosi.'),
    54: Q('D', 'Zamieniasz Hashtable na HashMap. Co może się po cichu zmienić?', ['get() zniknie', 'Klucze się posortują', 'Wartości staną się napisami', 'null nie rzuci już wyjątku'], 'Błędny null wejdzie do mapy i sprawi kłopot dopiero później, w innym miejscu.'),
    55: Q('C', 'Pętla z hasMoreElements() i nextElement() po Vector. Jak ją uprościć?', ['Zmienić na while(true)', 'Dodać drugą Enumeration', 'Napisać for-each po samym Vector', 'Nie da się'], 'Będzie krócej i bez ryzyka, że wywołasz nextElement() raz za dużo.'),
    56: Q('A', 'Co ma synchronizedList, czego nie ma Vector?', ['Możesz wybrać listę w środku', 'Jest bezpieczna w pętli', 'Przyjmuje null', 'Wpuszcza wiele wątków naraz'], 'Osłoni ArrayList albo LinkedList. Pętlę po obu trzeba samemu objąć blokadą.'),
    57: Q('C', 'W starym kodzie jest samo Vector v = new Vector(). Jak to poprawić bez zmiany klasy?', ['Dodać (String) przed v', 'Usunąć Vector', 'Dopisać typ: Vector<String>', 'Tak musi zostać'], 'Kod powstał przed Javą 5. Z typem kompilator nie wpuści liczby między napisy.'),
    58: Q('A', 'Stara biblioteka ma metodę pokaz(Vector v), a ty masz ArrayList. Co zrobisz?', ['Podasz new Vector<>(lista)', 'Zmienisz wszystkie swoje listy na Vector', 'Podasz (Vector) lista', 'Napiszesz bibliotekę od nowa'], 'Zamieniasz tylko na granicy. Rzutowanie rzuciłoby ClassCastException.'),
    59: Q('C', 'W programie masz plik ustawienia.properties. Czym go wczytasz?', ['Stack', 'Vector', 'Properties', 'Enumeration'], 'Metoda load() zna ten format, także komentarze.'),
    60: Q('B', 'Dwa wątki robią add() na jednym Vector. Czy elementy zginą?', ['Tak, często', 'Nie, add() wpuszcza jeden wątek naraz', 'Tak, co drugi', 'Nie, bo wątki mają osobne kopie'], 'Pojedyncza metoda jest chroniona. Kilka wywołań po kolei już nie.'),
    61: Q('D', 'Co wypisze:', ['3', '[1]', '2', '1'], 'firstElement() to to samo co get(0). Lista zostaje bez zmian.', M('', 'Vector<Integer> v = new Vector<>();\nv.add(1);\nv.add(2);\nv.add(3);\nSystem.out.println(v.firstElement());')),
    62: Q('B', 'Co wypisze:', ['[3, 2, 1] [1, 2, 3]', '[1, 2, 3] [3, 2, 1]', '[1, 2, 3] [1, 2, 3]', '[3, 2, 1] [3, 2, 1]'], 'Stack wypisuje się od dołu, a ArrayDeque od góry. pop() w obu da 3.', M('', 'Stack<Integer> s = new Stack<>();\nDeque<Integer> d = new ArrayDeque<>();\nfor (int i = 1; i <= 3; i++) {\n    s.push(i);\n    d.push(i);\n}\nSystem.out.println(s + " " + d);')),
    63: Q('D', 'Połóż 1 i 2, zdejmij jeden, połóż 5. Co leży na stosie, od dołu?', ['2, 5', '1, 2', '5, 1', '1, 5'], 'Zeszło 2, bo było na górze. Pięć leży teraz na jedynce.'),
    64: Q('A', 'Pusty Stack i pop(). Co się stanie?', ['Wyjątek EmptyStackException', 'Wynik null', 'Wynik 0', 'Nic'], 'ArrayDeque.pop() rzuci inny: NoSuchElementException. Popraw catch przy zamianie.'),
    65: Q('B', 'Vector ma „a” i „b”. Po removeElement("a") co da get(0)?', ['"a"', '"b"', 'null', 'wyjątek'], 'Dalsze elementy przesuwają się w lewo, nie zostaje pusta dziura.'),
    66: Q('C', 'Pytasz: czy ktoś w Hashtable imię → wiek ma 25 lat. Która nazwa mówi to najjaśniej?', ['contains(25)', 'get(25)', 'containsValue(25)', 'containsKey(25)'], 'contains() robi to samo, ale czytający pomyśli o kluczu.'),
    67: Q('B', 'Co wypisze:', ['0', '3', '1', '-1'], 'x położono jako pierwsze, więc jest trzecie od góry.', M('', 'Stack<String> s = new Stack<>();\ns.push("x");\ns.push("y");\ns.push("z");\nSystem.out.println(s.search("x"));')),
    68: Q('D', 'Kiedy zależy ci na capacity()?', ['Gdy liczysz elementy', 'W każdej pętli', 'Przed każdym add()', 'Prawie nigdy'], 'Liczbę elementów daje size(). Tablica rośnie sama, a ArrayList w ogóle nie pokazuje tej liczby.'),
    69: Q('D', 'getProperty("adres") dało null, a w pliku jest wiersz „Adres=x”. Czemu?', ['Plik jest pusty', 'Wartość jest za krótka', 'Trzeba wywołać get()', 'Wielkość liter ma znaczenie'], 'Adres i adres to dwa różne klucze, jak w każdej mapie z napisami.'),
    70: Q('D', 'Co wypisze:', ['1 1', '2 1', 'wyjątek', '1 2'], 'Każde nextElement() oddaje kolejny element i idzie dalej.', M('', 'Vector<Integer> v = new Vector<>(List.of(1, 2, 3));\nEnumeration<Integer> e = v.elements();\nSystem.out.println(e.nextElement() + " " + e.nextElement());')),
    71: Q('C', 'Kolega napisał stos.remove(0) na Stack i myślał, że zdejmuje górę. Co się stało?', ['Zdjął górę', 'Dostał wyjątek', 'Zabrał spód', 'Wyczyścił stos'], 'Numer 0 to najstarszy element. W ArrayDeque metody z numerem nie ma, więc pomyłka wyszłaby od razu.'),
    72: Q('B', 'Metoda przyjmuje Vector<Integer>. Czy podasz jej Stack<Integer>?', ['Nie, nie skompiluje się', 'Tak, Stack to rodzaj Vector', 'Tylko pusty', 'Tylko po skopiowaniu'], 'I to jest kłopot: metoda może wstawić coś w środek twojego stosu.'),
    73: Q('B', 'Kod robi stos.get(0) na Stack. Czy zadziała po zamianie na ArrayDeque?', ['Tak, tak samo', 'Nie, nie ma tam get() z numerem', 'Tak, ale da górę', 'Tak, ale wolniej'], 'Spód stosu dostaniesz przez peekLast().'),
    74: Q('C', 'Dwa wątki: if (!v.contains(x)) v.add(x); na Vector. Czy x może się powtórzyć?', ['Nie, Vector jest bezpieczny', 'Nie, Vector odrzuca powtórki', 'Tak, oba mogą sprawdzić przed dodaniem', 'Tak, ale tylko dla null'], 'Każda metoda jest chroniona osobno. Oba kroki trzeba objąć blokiem synchronized (v).'),
    75: Q('A', 'Zamieniono Vector na ArrayList i program z wątkami czasem gubi dane. Czemu?', ['ArrayList nie chroni przed wątkami', 'ArrayList ma limit', 'ArrayList usuwa powtórki', 'Zapomniano o sort()'], 'Blokady w Vector były tu potrzebne. Weź synchronizedList albo coś z java.util.concurrent.'),
    76: Q('A', 'Które klucze przyjmą null: HashMap, Hashtable, TreeMap?', ['Tylko HashMap', 'Tylko Hashtable', 'HashMap i TreeMap', 'Wszystkie'], 'TreeMap musi porównać klucze, a Hashtable policzyć hashCode(). Z null żadne się nie uda.'),
    77: Q('B', 'Vector z 1, 2 i ArrayList z 1, 2. Co da equals()?', ['false, bo to różne klasy', 'true, bo obie to List z tym samym', 'wyjątek', 'false, bo jedna jest stara'], 'Listy porównuje się po elementach i kolejności, a nie po klasie.'),
    78: Q('D', 'Chcesz użyć stream() na Vector. Co musisz zrobić?', ['Zamienić go na tablicę', 'Zamienić go na ArrayList', 'Użyć Enumeration', 'Nic, po prostu wywołać'], 'Każda kolekcja ma stream(), także ta stara.'),
    79: Q('A', 'Jak szybko działa get(100000) w Vector?', ['Od razu, jak w ArrayList', 'Przechodzi 100 tysięcy elementów', 'Tylko dla małych list', 'Losowo'], 'Pod spodem jest tablica, więc idzie prosto w miejsce. Dochodzi tylko koszt blokady.'),
    80: Q('A', 'Czemu Hashtable łatwo zamienić na ConcurrentHashMap?', ['Obie są Map i obie odrzucają null', 'Mają wspólny kod', 'Obie sortują klucze', 'Kompilator robi to sam'], 'Uważaj na kod, który blokował całą mapę przez synchronized (mapa). To już nie zatrzyma innych.'),
    81: Q('D', 'Do Hashtable dodajesz a=1, b=2, a=3. Ile da size()?', ['3', '1', '6', '2'], 'Drugi zapis pod a podmienia wartość. Klucze się nie powtarzają.'),
    82: Q('C', 'Czy po new Vector<>(5) zadziała set(0, "a")?', ['Tak, jest 5 miejsc', 'Tak, ale tylko raz', 'Nie, nie ma jeszcze elementów', 'Nie, trzeba new Vector<>(1)'], 'set() podmienia istniejący element. Poleci wyjątek o złym numerze, więc najpierw add().'),
    83: Q('B', 'Program na Windows wczytał ścieżkę C:\\temp z pliku .properties i jest zepsuta. Czemu?', ['Dwukropek jest zabroniony', 'Znak \\t zamienił się w tabulator', 'Ścieżka jest za długa', 'Brakuje cudzysłowu'], 'W tych plikach \\ zaczyna znak specjalny. Napisz C:\\\\temp albo C:/temp.'),
    84: Q('C', 'W trakcie for-each po Vector robisz add(). Co się stanie?', ['Nic, Vector jest bezpieczny', 'Element trafi na początek', 'Poleci ConcurrentModificationException', 'Program się zatrzyma'], 'Tak samo jak w ArrayList. Blokady w metodach nie chronią przed zmianą w środku pętli.'),
    85: Q('A', 'Zamiana Stack na ArrayDeque. Co z kodem, który sprawdza if (s.peek() == null)?', ['Dopiero teraz zadziała', 'Przestanie się kompilować', 'Zawsze da true', 'Rzuci wyjątek'], 'Pusty Stack rzuca przy peek() wyjątek, a pusty ArrayDeque zwraca null.'),
    86: Q('A', 'Musisz zostać przy Stack w starym programie. Jak go używać?', ['Tylko push(), pop(), peek() i isEmpty()', 'Swobodnie, ze wszystkimi metodami', 'Tylko przez get() z numerem', 'Tylko przez Enumeration'], 'Te cztery ma też ArrayDeque, więc późniejsza zamiana będzie łatwa.'),
    87: Q('C', 'Zrobiono props.put("n", 5). Co da props.getProperty("n")?', ['5', '"5"', 'null', 'wyjątek'], 'getProperty() oddaje tylko napisy. Liczbę udaje, że jej nie ma.'),
    88: Q('A', 'Co zwróci remove("x") z Hashtable, gdy x nie ma?', ['null', 'false', 'wyjątek', '"x"'], 'Gdyby klucz był, dostałbyś usuniętą wartość. Tak samo działa HashMap.'),
    89: Q('B', 'Czemu Java nie usunie po prostu Vector?', ['Bo jest najszybszy', 'Bo przestałyby działać stare programy', 'Bo ArrayList go używa', 'Bo nikt o tym nie pomyślał'], 'Używa go wiele starych programów i część samej Javy, np. Swing.'),
    90: Q('D', 'Na stosie są A, B, A (ostatnie na górze). Co da search("A")?', ['0', '2', '3', '1'], 'Liczy się A najbliższe góry, a góra ma numer 1.'),
    91: Q('A', 'Plik .properties ma polskie litery i zapisano go w UTF-8. Jak go wczytać?', ['Przez Files.newBufferedReader(plik)', 'Przez new FileInputStream(plik)', 'Przez Vector', 'Nie da się'], 'Reader domyślnie czyta tu UTF-8. load() ze strumieniem bajtów zakłada stare kodowanie i psuje polskie litery.'),
    92: Q('C', 'Stack działa. Czemu więc wolimy ArrayDeque?', ['Stack gubi elementy', 'Stack mieści 10 elementów', 'ArrayDeque pozwala tylko na ruchy na końcach', 'ArrayDeque przyjmuje null'], 'Nikt nie wciśnie elementu w środek. Do tego nie zakłada zbędnych blokad.'),
    93: Q('A', 'Co łączy Vector, Stack i Hashtable?', ['Ich metody wpuszczają jeden wątek naraz', 'Sortują elementy', 'Są mapami', 'Nie przyjmują null'], 'Null odrzuca tylko Hashtable. Mapą też jest tylko ona.'),
    94: Q('B', 'Przed zamianą Hashtable na HashMap co sprawdzisz najpierw?', ['Czy klucze są krótkie', 'Czy korzysta z niej kilka wątków', 'Czy ma więcej niż 10 wpisów', 'Czy klucze są posortowane'], 'Jeśli tak, weź ConcurrentHashMap. HashMap w kilku wątkach może gubić wpisy.'),
    95: Q('C', 'Metoda zwraca Vector<String>, a używa jej 50 miejsc. Od czego zacząć porządki?', ['Od usunięcia metody', 'Od dodania synchronized', 'Od zmiany zwracanego typu na List<String>', 'Od zmiany nazwy metody'], 'Kompilator wskaże miejsca, które używają starych metod. Potem klasę w środku zmienisz bez kłopotu.'),
    96: Q('D', 'Collections.synchronizedList(lista) opakowuje listę i dokłada blokady. Jak nazywa się taki wzorzec?', ['Singleton', 'Budowniczy', 'Obserwator', 'Dekorator'], 'Nowy obiekt ma te same metody, ale dodaje coś od siebie i woła oryginał.'),
    97: Q('C', 'Stary program z Vector działa dobrze i nikt go nie zmienia. Co zrobić?', ['Zamienić wszystko jeszcze dziś', 'Skasować program', 'Zostawić, poprawić przy okazji zmian', 'Dopisać do niego Stack'], 'Każda zmiana może coś zepsuć. Rób ją, gdy i tak dotykasz tego kodu i masz testy.'),
    98: Q('B', 'Czy kompilator ostrzeże, że Vector jest przestarzały?', ['Tak, zawsze', 'Nie, nie ma oznaczenia @Deprecated', 'Tak, od Javy 9', 'Nie, bo to błąd, a nie ostrzeżenie'], 'O lepszym wyborze mówi tylko dokumentacja. Podpowie go też IntelliJ.'),
    99: Q('D', 'Która linia rzuci NullPointerException?', ['new HashMap<String, Integer>().put(null, 1)', 'new Vector<String>().add(null)', 'new Stack<String>().push(null)', 'new Hashtable<String, Integer>().put(null, 1)'], 'Z tych klas tylko Hashtable odrzuca null. Po zamianie stosu na ArrayDeque push(null) też rzuci wyjątek.'),
    100: Q('D', 'Która zamiana zmienia zachowanie, choć kod się kompiluje?', ['addElement(x) na add(x)', 'elementAt(0) na get(0)', 'contains(x) na containsValue(x) w Hashtable', 'removeElement(5) na remove(5) w Vector<Integer>'], 'Pierwsza szuka wartości 5, a druga usuwa element numer 5. Trzeba napisać remove(Integer.valueOf(5)).'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [53, 62], svg: ['warstwy', { title: 'push(1), push(2), push(3)',
      alt: 'pop w obu daje 3. Stack wypisuje się 1 2 3, a ArrayDeque 3 2 1.',
      rows: [{ name: 'pop() w obu', desc: 'zdejmuje ostatnio położony', tag: '3', tone: 'ok' }, { name: 'Stack, for-each', desc: 'od dołu do góry', tag: '1 2 3', tone: 'host' }, { name: 'ArrayDeque, for-each', desc: 'od góry do dołu', tag: '3 2 1', tone: 'net' }], note: 'Tak samo różni się println całego stosu.' }] },
    { plik: 'q-search', pytania: [26, 27, 67, 90], svg: ['warstwy', { title: 'search() liczy od góry i od 1',
      alt: 'z na górze ma numer 1, y numer 2, x na dole numer 3. Brakujący element daje -1.',
      rows: [{ name: 'z', desc: 'góra', tag: '1', tone: 'ok' }, { name: 'y', desc: 'środek', tag: '2', tone: 'net' }, { name: 'x', desc: 'dół', tag: '3', tone: 'net' }, { name: 'inny', desc: 'nie ma go na stosie', tag: '-1', tone: 'no' }], note: 'indexOf() liczy odwrotnie: od dołu i od 0.' }] },
    { plik: 'q-usun', pytania: [10, 11, 18, 100], svg: ['warstwy', { title: 'Vector z 5, 6, 7: co zniknie?',
      alt: 'removeElement(6) usuwa wartość 6, remove(1) usuwa element numer 1, remove(6) szuka numeru 6 i rzuca wyjątek.',
      rows: [{ name: 'removeElement(6)', desc: 'szuka wartości 6', tag: '[5, 7]', tone: 'ok' }, { name: 'removeElementAt(1)', desc: 'szuka numeru 1', tag: '[5, 7]', tone: 'ok' }, { name: 'remove(1)', desc: 'liczba int to numer', tag: '[5, 7]', tone: 'net' }, { name: 'remove(6)', desc: 'numeru 6 nie ma', tag: 'wyjątek', tone: 'no' }], note: 'Po wartości usuniesz też przez remove(Integer.valueOf(6)).' }] },
    { plik: 'q-null', pytania: [16, 32, 33, 34, 54, 76, 99], svg: ['warstwy', { title: 'Kto przyjmie null?',
      alt: 'HashMap, Vector i Stack przyjmują null. Hashtable, ConcurrentHashMap i ArrayDeque rzucają wyjątek.',
      rows: [{ name: 'HashMap', desc: 'jeden klucz null, wartości dowolnie', tag: 'tak', tone: 'ok' }, { name: 'Vector, Stack', desc: 'jak ArrayList', tag: 'tak', tone: 'ok' }, { name: 'Hashtable', desc: 'ani klucz, ani wartość', tag: 'wyjątek', tone: 'no' }, { name: 'ConcurrentHashMap', desc: 'ani klucz, ani wartość', tag: 'wyjątek', tone: 'no' }, { name: 'ArrayDeque', desc: 'żaden element', tag: 'wyjątek', tone: 'no' }], note: 'Zamieniasz klasę? Sprawdź, czy gdzieś nie trafia null.' }] },
    { plik: 'q-contains', pytania: [35, 66], svg: ['warstwy', { title: 'Hashtable: wiek = 25',
      alt: 'contains wiek daje false, contains 25 daje true, containsKey wiek daje true, containsValue 25 daje true.',
      rows: [{ name: 'contains("wiek")', desc: 'szuka wartości „wiek”', tag: 'false', tone: 'no' }, { name: 'contains(25)', desc: 'szuka wartości 25', tag: 'true', tone: 'host' }, { name: 'containsKey("wiek")', desc: 'szuka klucza', tag: 'true', tone: 'ok' }, { name: 'containsValue(25)', desc: 'szuka wartości', tag: 'true', tone: 'ok' }], note: 'Dwie ostatnie nazwy nie zostawiają wątpliwości.' }] },
    { plik: 'q-domyslne', pytania: [44, 47, 48, 87], svg: ['przeplyw', { title: 'getProperty("czas", "10"): gdzie szuka?',
      alt: 'Najpierw we własnych ustawieniach, potem w Properties podanym w konstruktorze, na końcu bierze drugi argument.',
      steps: [{ code: 'własne', lines: ['setProperty()', 'nie ma? dalej'], tone: 'net' }, { code: 'domyślne', lines: ['z konstruktora', 'nie ma? dalej'], tone: 'host' }, { code: '"10"', lines: ['drugi argument', 'metody'], tone: 'ok' }],
      note: 'Zwykłe get() zagląda tylko do własnych.' }] },
    { plik: 'q-pusty', pytania: [5, 64, 85], svg: ['warstwy', { title: 'Pusty stos',
      alt: 'Stack rzuca EmptyStackException przy pop i peek. ArrayDeque przy pop rzuca NoSuchElementException, a peek zwraca null.',
      rows: [{ name: 'Stack: pop()', desc: 'EmptyStackException', tag: 'wyjątek', tone: 'no' }, { name: 'Stack: peek()', desc: 'EmptyStackException', tag: 'wyjątek', tone: 'no' }, { name: 'ArrayDeque: pop()', desc: 'NoSuchElementException', tag: 'wyjątek', tone: 'no' }, { name: 'ArrayDeque: peek()', desc: 'nie rzuca', tag: 'null', tone: 'host' }], note: 'Przy zamianie popraw catch i warunki.' }] },
    { plik: 'q-watki', pytania: [60, 74, 75, 93, 94], svg: ['warstwy', { title: 'Vector i dwa wątki',
      alt: 'Samo add jest bezpieczne. contains i add po kolei oraz pętla for-each nie są, dopóki nie obejmie ich blok synchronized.',
      rows: [{ name: 'v.add(x)', desc: 'jedna metoda, jedna blokada', tag: 'bezpieczne', tone: 'ok' }, { name: 'contains + add', desc: 'drugi wątek wejdzie pomiędzy', tag: 'powtórka', tone: 'no' }, { name: 'for-each', desc: 'drugi wątek zmieni listę', tag: 'wyjątek', tone: 'no' }, { name: 'synchronized (v)', desc: 'blok wokół wszystkich kroków', tag: 'bezpieczne', tone: 'ok' }], note: 'ArrayList nie chroni nawet samego add().' }] },
  ],
};
