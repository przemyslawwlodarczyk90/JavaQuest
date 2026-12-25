// 03/08 HashMap
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
const m0 = 'Map<String, Integer> m = new HashMap<>();\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Lista i zbiór trzymają pojedyncze rzeczy. A dane często chodzą parami: gracz i jego wynik, produkt i cena, słowo i liczba wystąpień. `HashMap` trzyma takie pary i po podaniu pierwszej części błyskawicznie oddaje drugą.' },
    { naglowek: 'Czym jest HashMap — i czym NIE jest', tekst: '`HashMap` łączy klucz z wartością. Klucze się nie powtarzają, wartości mogą. Pytasz zawsze o klucz, a dostajesz wartość.\n\nNie jest listą par: nie ma elementu numer 0. Nie obiecuje też żadnej kolejności.\n\nKluczem może być `null` (jeden), a wartością `null` ile razy chcesz. Lepiej jednak tego unikać.' },
    { naglowek: 'HashMap jako szafka z ponumerowanymi skrytkami i etykietami', nowyNaglowek: 'HashMap jako szafka ze skrytkami i etykietami', tekst: 'Wyobraź sobie szafkę na paczki, a na każdej skrytce nazwisko (klucz). Nie przeglądasz wszystkich po kolei, idziesz prosto do właściwej. W skrytce mieści się jedna paczka (wartość). Nowa paczka na to samo nazwisko zastępuje starą.', grafika: { plik: 'put', svg: ['warstwy', {
      title: 'Cztery wywołania na jednej mapie',
      alt: 'put Anna 95 i put Bartek 78 dodają wpisy. Drugie put Anna 99 zastępuje 95 i zwraca starą wartość. get Zofia zwraca null.',
      rows: [{ name: 'put("Anna", 95)', desc: 'nowy klucz, nowa skrytka', tag: 'Anna: 95', tone: 'net' }, { name: 'put("Bartek", 78)', desc: 'nowy klucz, druga skrytka', tag: 'Bartek: 78', tone: 'net' }, { name: 'put("Anna", 99)', desc: 'klucz już jest, zwraca stare 95', tag: 'Anna: 99', tone: 'host' }, { name: 'get("Zofia")', desc: 'takiego klucza nie ma', tag: 'null', tone: 'no' }],
      note: 'Na końcu w mapie są dwa wpisy, choć put() było trzy razy.' }] } },
    { naglowek: 'Map to interfejs, HashMap to jedna z jego implementacji', tekst: '`Map` mówi tylko: klucz prowadzi do jednej wartości. Trzy najczęstsze klasy różnią się kolejnością:', kod: `Map<String, Integer> a = new HashMap<>();       // kolejność bez gwarancji, najszybsza
Map<String, Integer> b = new LinkedHashMap<>(); // kolejność dodawania
Map<String, Integer> c = new TreeMap<>();       // klucze zawsze posortowane

for (Map<String, Integer> m : List.of(a, b, c)) {
    m.put("zielony", 1);
    m.put("biały", 2);
}
System.out.println(b); // {zielony=1, biały=2}
System.out.println(c); // {biały=2, zielony=1}` },
    { naglowek: 'Tworzenie, wstawianie i odczyt', tekst: '`put` wstawia parę, a gdy klucz już jest, podmienia wartość. `get` oddaje wartość albo `null`, gdy klucza nie ma. `getOrDefault` pozwala podać, co dostać zamiast `null`.', kod: `Map<String, Integer> wyniki = new HashMap<>();
wyniki.put("Anna", 95);
wyniki.put("Bartek", 78);
wyniki.put("Anna", 99); // podmienia 95

System.out.println(wyniki.get("Anna"));               // 99
System.out.println(wyniki.get("Zofia"));              // null
System.out.println(wyniki.getOrDefault("Zofia", 0));  // 0
System.out.println(wyniki.size());                    // 2` },
    { naglowek: 'Praktyczny przypadek: zliczanie wystąpień słów', tekst: 'Najczęstsze użycie mapy. `merge(slowo, 1, Integer::sum)` czytaj tak: wstaw 1, a jeśli już coś tam jest, dodaj.', kod: `String[] tekst = {"java", "python", "java", "java", "python"};
Map<String, Integer> ile = new HashMap<>();

for (String slowo : tekst) {
    ile.merge(slowo, 1, Integer::sum);
}
System.out.println(ile.get("java"));   // 3
System.out.println(ile.get("python")); // 2` },
    { naglowek: 'Co dzieje się przy map.merge(klucz, 1, Integer::sum)', tekst: '1. Mapa szuka klucza.\n2. Nie ma go? Wstawia 1. Funkcja nie jest wołana.\n3. Jest? Woła funkcję ze starą wartością i jedynką, np. `sum(2, 1)`.\n4. Wynik, czyli 3, zostaje nową wartością.\n5. Gdyby funkcja oddała `null`, wpis by zniknął.', grafika: { plik: 'merge', svg: ['przeplyw', {
      title: 'Liczymy słowa: java, python, java',
      alt: 'Pierwsza java wstawia 1, python wstawia 1, a druga java łączy 1 i 1, więc na końcu java ma 2, a python 1.',
      steps: [{ code: 'java', lines: ['brak klucza', 'wstaw 1'], tone: 'net' }, { code: 'python', lines: ['brak klucza', 'wstaw 1'], tone: 'net' }, { code: 'java', lines: ['klucz jest', '1 + 1 = 2'], tone: 'host' }, { code: 'wynik', lines: ['java: 2', 'python: 1'], tone: 'ok' }],
      note: 'Bez if i bez sprawdzania null.' }] } },
    { naglowek: 'computeIfAbsent — fundament grupowania danych', tekst: 'Chcesz pod każdym kluczem mieć listę? Przy pierwszym elemencie listy jeszcze nie ma i trzeba ją utworzyć. Robi to jedna linia:\n\n`mapa.computeIfAbsent(klucz, k -> new ArrayList<>()).add(element);`\n\nGdy klucza nie ma, powstaje nowa lista i trafia do mapy. W obu przypadkach dostajesz listę i od razu do niej dodajesz.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Liczniki: ile razy, ile razem w każdej kategorii.\n- Grupowanie: produkty według kategorii.\n- Pamięć podręczna: pytanie i gotowa odpowiedź.\n- Szukanie po numerze: klient o podanym ID.\n- Ustawienia programu: nazwa i wartość.' },
    { naglowek: 'Pułapka: własna klasa jako klucz bez equals()/hashCode()', tekst: 'Mapa szuka klucza tak samo jak `HashSet`: najpierw `hashCode()` wskazuje kubełek, potem `equals()` porównuje. Bez tych metod drugi obiekt z tymi samymi danymi to dla mapy inny klucz i `get()` zwróci `null`.' },
    { naglowek: 'Klasa Point jako klucz bez equals()/hashCode()', tekst: 'Wpis istnieje, ale nowy obiekt (2, 3) go nie znajdzie.', kod: `class Point { // brakuje equals() i hashCode()
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
}

Map<Point, String> mapa = new HashMap<>();
mapa.put(new Point(2, 3), "Skarb");
System.out.println(mapa.get(new Point(2, 3))); // null` },
    { naglowek: 'Naprawa: nadpisz equals() i hashCode()', tekst: 'Najkrócej zrobi to rekord: `record Point(int x, int y) { }` ma obie metody i pola, których nie da się zmienić. W zwykłej klasie piszesz je sam:', kod: `class Point {
    final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }

    @Override
    public boolean equals(Object o) {
        return o instanceof Point p && x == p.x && y == p.y;
    }

    @Override
    public int hashCode() { return Objects.hash(x, y); }
}

Map<Point, String> mapa = new HashMap<>();
mapa.put(new Point(2, 3), "Skarb");
System.out.println(mapa.get(new Point(2, 3))); // Skarb` },
    { naglowek: 'Kiedy HashMap, a kiedy inna implementacja Map', tekst: '- `HashMap`: kolejność cię nie obchodzi. Wybór domyślny.\n- `LinkedHashMap`: ma zostać kolejność dodawania.\n- `TreeMap`: klucze posortowane albo szukasz najbliższego.\n- Klucze to kolejne małe liczby od zera? Wystarczy tablica lub lista.' },
    { naglowek: 'Katalog metod: Map / HashMap', tekst: 'Wstawianie:\n- `put(k, v)`: wstaw lub podmień, zwraca starą wartość,\n- `putIfAbsent(k, v)`: tylko gdy klucza nie ma,\n- `putAll(m)`: dołóż całą mapę.\n\nOdczyt:\n- `get(k)`: wartość albo `null`,\n- `getOrDefault(k, d)`: wartość albo `d`,\n- `containsKey(k)`: szybkie,\n- `containsValue(v)`: przegląda całą mapę,\n- `size()`, `isEmpty()`.\n\nZmiana na podstawie obecnej wartości:\n- `merge(k, v, f)`: wstaw `v` albo połącz ze starą,\n- `computeIfAbsent(k, f)`: utwórz, gdy brak,\n- `computeIfPresent(k, f)`: zmień, gdy jest,\n- `compute(k, f)`: zawsze, stara może być `null`,\n- `replace(k, v)`: podmień, gdy klucz jest,\n- `replaceAll(f)`: zmień wszystkie.\n\nUsuwanie:\n- `remove(k)`: zwraca usuniętą wartość,\n- `remove(k, v)`: tylko gdy wartość pasuje,\n- `clear()`.\n\nPrzechodzenie: `keySet()`, `values()`, `entrySet()`, `forEach((k, v) -> ...)`. Pojedynczy wpis ma `getKey()` i `getValue()`.\n\n`Map.of(k, v, ...)` tworzy mapę, której nie da się zmienić (do 10 par).', kod: `Map<String, Integer> ceny = new HashMap<>(Map.of("chleb", 5, "mleko", 3));

ceny.replaceAll((produkt, cena) -> cena + 1); // podwyżka dla wszystkich

for (Map.Entry<String, Integer> wpis : ceny.entrySet()) {
    System.out.println(wpis.getKey() + ": " + wpis.getValue()); // chleb: 6, mleko: 4
}

List<Map.Entry<String, Integer>> poCenie = new ArrayList<>(ceny.entrySet());
poCenie.sort(Map.Entry.comparingByValue());
System.out.println(poCenie); // [mleko=4, chleb=6]

Map<String, List<String>> grupy = new HashMap<>();
for (String slowo : List.of("kot", "kura", "pies")) {
    grupy.computeIfAbsent(slowo.substring(0, 1), k -> new ArrayList<>()).add(slowo);
}
System.out.println(grupy.get("k")); // [kot, kura]` },
    { naglowek: 'Podsumowanie', tekst: '`HashMap` prowadzi od klucza do wartości i robi to błyskawicznie. Klucze się nie powtarzają, a kolejności nikt nie obiecuje. `merge` liczy, `computeIfAbsent` grupuje, `getOrDefault` chroni przed `null`. Klucz z własnej klasy musi mieć `equals()` i `hashCode()`, najprościej jako rekord.' },
  ],
  zamiany: [],
  zadania: {
    1: { hint: 'put(klucz, wartość). Kolejność wypisania może być inna niż dodawania.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new HashMap<>();
    map.put("Anna", 28);
    map.put("Bartek", 34);
    map.put("Celina", 22);
    System.out.println(map + ", rozmiar " + map.size()); // rozmiar 3
}` },
    2: { prompt: 'HashMap<String,Integer>: put("x", 1), potem put("x", 2). Wypisz, co zwróciło każde put(), oraz get("x").', hint: 'put() oddaje poprzednią wartość, a przy nowym kluczu null.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new HashMap<>();
    System.out.println(map.put("x", 1)); // null, bo klucza nie było
    System.out.println(map.put("x", 2)); // 1, czyli stara wartość
    System.out.println(map.get("x"));    // 2
}` },
    3: { prompt: 'Mapa z wpisem "Anna"->95. Wywołaj putIfAbsent("Anna", 0) i putIfAbsent("Ewa", 85). Wypisz mapę i wyjaśnij, co się zmieniło.', hint: 'putIfAbsent znaczy: wstaw, jeśli brakuje.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new HashMap<>();
    map.put("Anna", 95);
    map.putIfAbsent("Anna", 0);  // Anna już jest, zostaje 95
    map.putIfAbsent("Ewa", 85);  // Ewy nie było, więc doszła
    System.out.println(map.get("Anna") + " " + map.get("Ewa")); // 95 85
}` },
    4: { prompt: 'Mapa z trzema wpisami. Wywołaj get("brak") i getOrDefault("brak", -1). Wypisz oba wyniki i sprawdź, czy mapa się zmieniła.', hint: 'getOrDefault() tylko czyta. Niczego nie wstawia.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new HashMap<>(Map.of("a", 1, "b", 2, "c", 3));
    System.out.println(map.get("brak"));              // null
    System.out.println(map.getOrDefault("brak", -1)); // -1
    System.out.println(map.size());                   // 3
}` },
    5: { hint: 'containsKey idzie prosto do klucza. containsValue musi obejrzeć wszystkie wartości.', solution: imp('Map') + `public static void main(String[] args) {
    Map<String, Integer> map = Map.of("a", 1, "b", 2, "c", 3);
    System.out.println(map.containsKey("b") + " " + map.containsKey("z")); // true false
    System.out.println(map.containsValue(3) + " " + map.containsValue(9)); // true false
}` },
    6: { prompt: 'Mapa {"a":1,"b":2,"c":3}. Wywołaj remove("b"), remove("a", 99) i remove("c", 3). Po każdym wypisz wynik i mapę.', hint: 'Wersja z dwoma argumentami usuwa tylko wtedy, gdy wartość się zgadza. Zwraca true albo false.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new HashMap<>(Map.of("a", 1, "b", 2, "c", 3));
    System.out.println(map.remove("b") + " " + map);     // 2 {a=1, c=3}
    System.out.println(map.remove("a", 99) + " " + map); // false {a=1, c=3}
    System.out.println(map.remove("c", 3) + " " + map);  // true {a=1}
}` },
    7: { hint: 'clear() usuwa wszystkie wpisy, ale mapy można dalej używać.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new HashMap<>(Map.of("a", 1, "b", 2, "c", 3, "d", 4));
    System.out.println(map.isEmpty()); // false
    map.clear();
    System.out.println(map.isEmpty()); // true
}` },
    8: { hint: 'keySet() to klucze, values() to wartości, a entrySet() to całe pary.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new HashMap<>(Map.of("a", 1, "b", 2, "c", 3));
    System.out.println(map.keySet());   // [a, b, c]
    System.out.println(map.values());   // [1, 2, 3]
    System.out.println(map.entrySet()); // [a=1, b=2, c=3]
}` },
    9: { prompt: 'Mapa {"a":1,"b":2,"c":3}. Przejdź po niej pętlą for-each po entrySet(), a potem metodą forEach z lambdą.', hint: 'Wpis z entrySet() ma getKey() i getValue().', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new HashMap<>(Map.of("a", 1, "b", 2, "c", 3));
    for (Map.Entry<String, Integer> entry : map.entrySet())
        System.out.println(entry.getKey() + " -> " + entry.getValue());
    map.forEach((k, v) -> System.out.println(k + " -> " + v));
}` },
    10: { prompt: 'Mapa1 {"a":1,"b":2}, mapa2 {"b":20,"c":3}. Wywołaj mapa1.putAll(mapa2) i wypisz mapa1. Co się stało z "b"? Zrób drugą wersję, w której wspólne wartości się sumują.', hint: 'W drugiej wersji przejdź po mapa2 i użyj merge z Integer::sum.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> first = Map.of("a", 1, "b", 2), second = Map.of("b", 20, "c", 3);

    Map<String, Integer> replaced = new HashMap<>(first);
    replaced.putAll(second);
    System.out.println(replaced); // {a=1, b=20, c=3}: wygrywa mapa dokładana

    Map<String, Integer> summed = new HashMap<>(first);
    second.forEach((k, v) -> summed.merge(k, v, Integer::sum));
    System.out.println(summed); // {a=1, b=22, c=3}
}` },
    11: { prompt: 'Tekst: "ala ma kota kot ma ale ala ma psa". Policz wystąpienia każdego słowa przez merge. Wypisz mapę.', hint: 'Podziel tekst przez split(" "). merge(słowo, 1, Integer::sum) załatwia oba przypadki.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> counts = new HashMap<>();
    for (String word : "ala ma kota kot ma ale ala ma psa".split(" ")) counts.merge(word, 1, Integer::sum);
    System.out.println(counts); // ma=3, ala=2, reszta po 1
}` },
    12: { prompt: 'Napis "mississippi". Policz wystąpienia każdego znaku w HashMap<Character,Integer> przez merge.', hint: 'toCharArray() daje znaki. Zamianę char na Character robi sama Java.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<Character, Integer> counts = new HashMap<>();
    for (char c : "mississippi".toCharArray()) counts.merge(c, 1, Integer::sum);
    System.out.println(counts); // i=4, s=4, p=2, m=1
}` },
    13: { prompt: 'Lista słów {"kot","pies","ryba","słoń","mysz","koń"}. Pogrupuj je według długości w Map<Integer, List<String>>, przez computeIfAbsent.', hint: 'computeIfAbsent tworzy listę przy pierwszym słowie o danej długości i zawsze ją oddaje, więc od razu wołasz add().', solution: imp('ArrayList', 'HashMap', 'List', 'Map') + `public static void main(String[] args) {
    Map<Integer, List<String>> byLength = new HashMap<>();
    for (String word : List.of("kot", "pies", "ryba", "słoń", "mysz", "koń"))
        byLength.computeIfAbsent(word.length(), k -> new ArrayList<>()).add(word);
    System.out.println(byLength); // {3=[kot, koń], 4=[pies, ryba, słoń, mysz]}
}` },
    14: { prompt: 'Mapa {"jeden":1,"dwa":2,"trzy":3}. Odwróć ją na Map<Integer,String>. Gdyby jakaś wartość się powtarzała, rzuć IllegalArgumentException.', hint: 'Wartości stają się kluczami. put() zwróci coś innego niż null, gdy klucz już był.', solution: imp('HashMap', 'Map') + `static Map<Integer, String> invert(Map<String, Integer> map) {
    Map<Integer, String> inverted = new HashMap<>();
    for (Map.Entry<String, Integer> e : map.entrySet())
        if (inverted.put(e.getValue(), e.getKey()) != null)
            throw new IllegalArgumentException("Powtórzona wartość: " + e.getValue());
    return inverted;
}

public static void main(String[] args) {
    System.out.println(invert(Map.of("jeden", 1, "dwa", 2, "trzy", 3))); // {1=jeden, 2=dwa, 3=trzy}
    try {
        invert(Map.of("jeden", 1, "one", 1));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // Powtórzona wartość: 1
    }
}` },
    15: { prompt: 'Wyniki {"Anna":95,"Bartek":78,"Celina":88,"Damian":72}. Znajdź osobę z najlepszym i z najgorszym wynikiem, przechodząc po entrySet().', hint: 'Zapamiętuj najlepszy i najgorszy wpis. Na początku oba są null.', solution: imp('Map') + `public static void main(String[] args) {
    Map<String, Integer> scores = Map.of("Anna", 95, "Bartek", 78, "Celina", 88, "Damian", 72);
    Map.Entry<String, Integer> best = null, worst = null;
    for (Map.Entry<String, Integer> e : scores.entrySet()) {
        if (best == null || e.getValue() > best.getValue()) best = e;
        if (worst == null || e.getValue() < worst.getValue()) worst = e;
    }
    System.out.println(best + " " + worst); // Anna=95 Damian=72
}` },
    16: { prompt: 'Ceny {"chleb":4.5,"mleko":3.2,"masło":8.9}. Oblicz ich sumę, przechodząc po values(). Wypisz z dwoma miejscami po przecinku.', hint: 'Klucze nie są potrzebne, więc wystarczy values().', solution: imp('Map') + `public static void main(String[] args) {
    Map<String, Double> prices = Map.of("chleb", 4.5, "mleko", 3.2, "masło", 8.9);
    double sum = 0;
    for (double price : prices.values()) sum += price;
    System.out.printf("Suma: %.2f%n", sum); // 16,60
}` },
    17: { prompt: 'Wyniki {"Anna":95,"Bartek":45,"Celina":88,"Damian":30}. Utwórz nową mapę tylko z wynikami od 60 w górę. Oryginał zostaje bez zmian.', hint: 'Zrób kopię i usuń z niej słabsze: values().removeIf(...) usuwa całe wpisy.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> scores = Map.of("Anna", 95, "Bartek", 45, "Celina", 88, "Damian", 30);
    Map<String, Integer> passed = new HashMap<>(scores);
    passed.values().removeIf(v -> v < 60); // usunięcie wartości usuwa też jej klucz
    System.out.println(passed + ", w oryginale " + scores.size()); // Anna=95, Celina=88, w oryginale 4
}` },
    18: { prompt: 'Wyniki {"Anna":95,"Bartek":45,"Celina":88,"Damian":30}. Zamień entrySet() na listę i posortuj od najlepszego wyniku.', hint: 'Gotowe porównanie to Map.Entry.comparingByValue(). Jako argument możesz mu podać kolejność malejącą.', solution: imp('ArrayList', 'Comparator', 'List', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> scores = Map.of("Anna", 95, "Bartek", 45, "Celina", 88, "Damian", 30);
    List<Map.Entry<String, Integer>> entries = new ArrayList<>(scores.entrySet());
    entries.sort(Map.Entry.comparingByValue(Comparator.reverseOrder()));
    System.out.println(entries); // [Anna=95, Celina=88, Bartek=45, Damian=30]
}` },
    19: { prompt: 'Tablica {1,3,2,3,4,3,2,5,3}. Policz wystąpienia każdej liczby i znajdź tę, która występuje najczęściej.', hint: 'Najpierw policz przez merge, potem znajdź wpis z największą wartością.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int n : new int[]{ 1, 3, 2, 3, 4, 3, 2, 5, 3 }) counts.merge(n, 1, Integer::sum);
    int mode = 0, max = 0;
    for (Map.Entry<Integer, Integer> e : counts.entrySet())
        if (e.getValue() > max) {
            max = e.getValue();
            mode = e.getKey();
        }
    System.out.println(mode + " wystąpiło " + max + " razy"); // 3 wystąpiło 4 razy
}` },
    20: { prompt: 'Zakupy: {"chleb","mleko","chleb","jajka","mleko","chleb"}. Policz produkty raz przez compute(), a raz przez merge(). Porównaj obie mapy.', hint: 'W compute() stara wartość może być null i trzeba to sprawdzić.', solution: imp('HashMap', 'List', 'Map') + `public static void main(String[] args) {
    List<String> items = List.of("chleb", "mleko", "chleb", "jajka", "mleko", "chleb");
    Map<String, Integer> byCompute = new HashMap<>(), byMerge = new HashMap<>();
    for (String item : items) {
        byCompute.compute(item, (k, old) -> old == null ? 1 : old + 1);
        byMerge.merge(item, 1, Integer::sum);
    }
    System.out.println(byMerge); // chleb=3, mleko=2, jajka=1
    System.out.println("Takie same: " + byCompute.equals(byMerge)); // true
}` },
    21: { prompt: 'Tablica {2,7,11,15} i suma 9. Znajdź miejsca dwóch liczb, które ją dają, w jednym przejściu. Mapa: liczba -> jej miejsce.', hint: 'Dla liczby n sprawdź, czy (suma - n) jest już w mapie. Dopiero potem wstaw n.', solution: imp('Arrays', 'HashMap', 'Map') + `static int[] twoSum(int[] arr, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < arr.length; i++) {
        Integer other = seen.get(target - arr[i]);
        if (other != null) return new int[]{ other, i };
        seen.put(arr[i], i);
    }
    return new int[0];
}

public static void main(String[] args) {
    System.out.println(Arrays.toString(twoSum(new int[]{ 2, 7, 11, 15 }, 9))); // [0, 1]
    System.out.println(Arrays.toString(twoSum(new int[]{ 3, 3 }, 6)));         // [0, 1]
    System.out.println(Arrays.toString(twoSum(new int[]{ 5, 1 }, 10)));        // [], piątka nie łączy się sama ze sobą
}` },
    22: { prompt: 'Lista słów {"eat","tea","tan","ate","nat","bat"}. Pogrupuj anagramy w Map<String, List<String>>. Kluczem niech będą posortowane litery słowa.', hint: 'toCharArray(), Arrays.sort() i new String(litery) dają wspólny klucz.', solution: imp('ArrayList', 'Arrays', 'HashMap', 'List', 'Map') + `public static void main(String[] args) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String word : List.of("eat", "tea", "tan", "ate", "nat", "bat")) {
        char[] letters = word.toCharArray();
        Arrays.sort(letters);
        groups.computeIfAbsent(new String(letters), k -> new ArrayList<>()).add(word);
    }
    System.out.println(groups); // aet=[eat, tea, ate], ant=[tan, nat], abt=[bat]
}` },
    23: { prompt: 'Pamięć podręczna na 3 wpisy (LRU): HashMap z danymi i LinkedList z kolejnością użycia kluczy. get(key) i put(key, value) oznaczają klucz jako ostatnio użyty. Gdy brakuje miejsca, usuń najdawniej używany.', hint: 'Użyty klucz przenieś na koniec listy. Do usunięcia jest wtedy zawsze pierwszy.', solution: imp('HashMap', 'LinkedList', 'Map') + `class SimpleLruCache<K, V> {
    private final int capacity;
    private final Map<K, V> data = new HashMap<>();
    private final LinkedList<K> order = new LinkedList<>(); // z przodu najdawniej używany
    SimpleLruCache(int capacity) { this.capacity = capacity; }

    private void markUsed(K key) {
        order.remove(key);
        order.addLast(key);
    }
    V get(K key) {
        if (!data.containsKey(key)) return null;
        markUsed(key);
        return data.get(key);
    }
    void put(K key, V value) {
        if (!data.containsKey(key) && data.size() == capacity) data.remove(order.removeFirst());
        data.put(key, value);
        markUsed(key);
    }
}

public static void main(String[] args) {
    SimpleLruCache<String, Integer> cache = new SimpleLruCache<>(3);
    cache.put("a", 1);
    cache.put("b", 2);
    cache.put("c", 3);
    cache.get("a");    // teraz najdawniej używane jest b
    cache.put("d", 4); // wypada b
    System.out.println(cache.get("a") + " " + cache.get("b") + " " + cache.get("d")); // 1 null 4
}` },
    24: { prompt: 'Graf jako Map<Integer, List<Integer>> z 6 węzłami. Odwiedź wszystkie wszerz (BFS), zaczynając od węzła 1, i wypisz kolejność.', hint: 'Kolejka trzyma węzły do odwiedzenia, zbiór pilnuje, by żadnego nie dodać dwa razy.', solution: imp('ArrayDeque', 'ArrayList', 'HashSet', 'List', 'Map', 'Queue', 'Set') + `static List<Integer> bfs(Map<Integer, List<Integer>> graph, int start) {
    Queue<Integer> queue = new ArrayDeque<>();
    Set<Integer> visited = new HashSet<>();
    List<Integer> order = new ArrayList<>();
    queue.add(start);
    visited.add(start);
    while (!queue.isEmpty()) {
        int node = queue.poll();
        order.add(node);
        for (int next : graph.getOrDefault(node, List.of()))
            if (visited.add(next)) queue.add(next); // false znaczy: już był
    }
    return order;
}

public static void main(String[] args) {
    Map<Integer, List<Integer>> graph = Map.of(1, List.of(2, 3), 2, List.of(1, 4), 3, List.of(1, 5),
        4, List.of(2, 6), 5, List.of(3), 6, List.of(4));
    System.out.println(bfs(graph, 1)); // [1, 2, 3, 4, 5, 6]: najpierw bliżsi
}` },
    25: { prompt: 'Sprzedaż: sklep -> (produkt -> ilość). "Sklep1": {"chleb":10,"mleko":5}, "Sklep2": {"chleb":3,"masło":7}. Policz łączną sprzedaż każdego produktu.', hint: 'Dla każdego sklepu przejdź po jego mapie i dołóż ilości przez merge.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Map<String, Integer>> sales = Map.of(
        "Sklep1", Map.of("chleb", 10, "mleko", 5),
        "Sklep2", Map.of("chleb", 3, "masło", 7));
    Map<String, Integer> total = new HashMap<>();
    for (Map<String, Integer> shop : sales.values())
        shop.forEach((product, qty) -> total.merge(product, qty, Integer::sum));
    System.out.println(total); // chleb=13, masło=7, mleko=5
}` },
    26: { prompt: 'Policz rekurencyjnie 50. liczbę Fibonacciego, zapamiętując wyniki w Map<Integer, Long>, żeby niczego nie liczyć dwa razy.', hint: 'Najpierw sprawdź w mapie. Nie używaj tu computeIfAbsent: rekurencja zmieniałaby mapę w trakcie jej pracy i dostaniesz wyjątek.', solution: imp('HashMap', 'Map') + `static long fib(int n, Map<Integer, Long> memo) {
    if (n <= 1) return n;
    Long known = memo.get(n);
    if (known != null) return known;
    long result = fib(n - 1, memo) + fib(n - 2, memo);
    memo.put(n, result);
    return result;
}

public static void main(String[] args) {
    Map<Integer, Long> memo = new HashMap<>();
    System.out.println(fib(50, memo)); // 12586269025
    System.out.println("Policzonych wyników: " + memo.size()); // 49 zamiast miliardów wywołań
}` },
    27: { prompt: 'Wylosuj 30 liczb od 1 do 10 (Random z ziarnem 42, by wynik był powtarzalny). Policz je i wypisz 3 najczęstsze. Przy remisie pierwsza ma być mniejsza liczba.', hint: 'Porównaj wpisy najpierw po wartości malejąco, a przy remisie po kluczu.', solution: imp('ArrayList', 'HashMap', 'List', 'Map', 'Random') + `public static void main(String[] args) {
    Random random = new Random(42);
    Map<Integer, Integer> counts = new HashMap<>();
    for (int i = 0; i < 30; i++) counts.merge(random.nextInt(10) + 1, 1, Integer::sum);

    List<Map.Entry<Integer, Integer>> sorted = new ArrayList<>(counts.entrySet());
    sorted.sort((a, b) -> {
        int byCount = b.getValue().compareTo(a.getValue()); // malejąco
        return byCount != 0 ? byCount : a.getKey().compareTo(b.getKey());
    });
    for (Map.Entry<Integer, Integer> e : sorted.subList(0, Math.min(3, sorted.size())))
        System.out.println(e.getKey() + ": " + e.getValue() + " razy");
}` },
    28: { prompt: 'Tablica {1,2,3,-3,1,1,1,4,2,-3} i k=3. Policz, ile jej kawałków (sąsiednich liczb) sumuje się do 3. Użyj mapy: suma od początku -> ile razy wystąpiła. Sprawdź wynik dwiema pętlami.', hint: 'Kawałek ma sumę k, gdy różnica dwóch sum od początku wynosi k. Pamiętaj o pustym początku: suma 0 wystąpiła raz.', solution: imp('HashMap', 'Map') + `static int withMap(int[] arr, int k) {
    Map<Integer, Integer> sums = new HashMap<>();
    sums.put(0, 1); // zanim cokolwiek dodamy
    int sum = 0, count = 0;
    for (int n : arr) {
        sum += n;
        count += sums.getOrDefault(sum - k, 0);
        sums.merge(sum, 1, Integer::sum);
    }
    return count;
}
static int withLoops(int[] arr, int k) {
    int count = 0;
    for (int from = 0; from < arr.length; from++)
        for (int to = from, sum = 0; to < arr.length; to++)
            if ((sum += arr[to]) == k) count++;
    return count;
}

public static void main(String[] args) {
    int[] arr = {1, 2, 3, -3, 1, 1, 1, 4, 2, -3};
    System.out.println(withMap(arr, 3) + " " + withLoops(arr, 3)); // 8 8
}` },
    29: { prompt: 'Magazyn: jedna mapa nazwa -> ilość, druga nazwa -> cena. addStock(name, price, qty) dokłada, removeStock(name, qty) zdejmuje (przy zerze usuwa wpis, a gdy towaru jest za mało, rzuca wyjątek), totalValue() liczy wartość.', hint: 'Dokładanie to merge. Przy zdejmowaniu najpierw sprawdź ilość przez getOrDefault(name, 0).', solution: imp('HashMap', 'Map') + `class Inventory {
    private final Map<String, Integer> quantities = new HashMap<>();
    private final Map<String, Double> prices = new HashMap<>();

    void addStock(String name, double price, int qty) {
        prices.put(name, price);
        quantities.merge(name, qty, Integer::sum);
    }
    void removeStock(String name, int qty) {
        int left = quantities.getOrDefault(name, 0) - qty;
        if (left < 0) throw new IllegalArgumentException("Za mało towaru: " + name);
        if (left == 0) quantities.remove(name);
        else quantities.put(name, left);
    }
    double totalValue() {
        double total = 0;
        for (Map.Entry<String, Integer> e : quantities.entrySet()) total += prices.get(e.getKey()) * e.getValue();
        return total;
    }
}

public static void main(String[] args) {
    Inventory inventory = new Inventory();
    inventory.addStock("Laptop", 3500, 5);
    inventory.addStock("Mysz", 100, 20);
    inventory.removeStock("Mysz", 20);
    inventory.removeStock("Laptop", 1);
    System.out.println(inventory.totalValue()); // 14000.0
    try {
        inventory.removeStock("Mysz", 1);
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // Za mało towaru: Mysz
    }
}` },
    30: { prompt: 'Klasa BiMap<K,V> z dwiema mapami: klucz -> wartość i wartość -> klucz. Metody put, getByKey, getByValue, remove. Wartości też mają być unikalne. Przetestuj na kodach krajów i sprawdź, co się dzieje po zmianie nazwy: put("PL", "Poland").', hint: 'Przed wstawieniem usuń stare powiązania klucza i wartości z obu map. Inaczej „Polska” dalej prowadziłaby do PL.', solution: imp('HashMap', 'Map') + `class BiMap<K, V> {
    private final Map<K, V> forward = new HashMap<>();
    private final Map<V, K> backward = new HashMap<>();

    void put(K key, V value) {
        remove(key);                      // stara wartość tego klucza
        K oldKey = backward.get(value);
        if (oldKey != null) remove(oldKey); // stary klucz tej wartości
        forward.put(key, value);
        backward.put(value, key);
    }
    V getByKey(K key) { return forward.get(key); }
    K getByValue(V value) { return backward.get(value); }
    void remove(K key) {
        V value = forward.remove(key);
        if (value != null) backward.remove(value);
    }
}

public static void main(String[] args) {
    BiMap<String, String> countries = new BiMap<>();
    countries.put("PL", "Polska");
    countries.put("DE", "Niemcy");
    System.out.println(countries.getByKey("PL") + " " + countries.getByValue("Niemcy")); // Polska DE
    countries.put("PL", "Poland");
    System.out.println(countries.getByValue("Polska") + " " + countries.getByValue("Poland")); // null PL
    countries.remove("DE");
    System.out.println(countries.getByValue("Niemcy")); // null
}` },
  },
  quiz: {
    1: Q('B', 'Co trzyma HashMap?', ['Pojedyncze elementy', 'Pary: klucz i wartość', 'Same liczby', 'Posortowaną listę'], 'Jak książka telefoniczna: nazwisko prowadzi do numeru.'),
    2: Q('B', 'Czy dwa wpisy mogą mieć ten sam klucz?', ['Tak, do dziesięciu', 'Nie', 'Tak, gdy mają różne wartości', 'Tak, w HashMap'], 'Skąd mapa miałaby wiedzieć, którą wartość oddać? Kilka rzeczy pod jednym kluczem trzymaj w liście.'),
    3: Q('D', 'Ala i Jan mają po 90 punktów. Czy mapa imię → punkty to przyjmie?', ['Nie, 90 się powtarza', 'Tylko dla Ali', 'Tak, ale zsumuje', 'Tak'], 'Unikalne muszą być klucze. Wartości mogą się powtarzać do woli.'),
    4: Q('C', 'Mapa rośnie z tysiąca do miliona wpisów. Co z czasem get()?', ['Rośnie tysiąc razy', 'Rośnie dwa razy', 'Zostaje podobny', 'Maleje'], 'Klucz sam wskazuje, gdzie szukać, więc reszty nikt nie ogląda. To właśnie O(1).'),
    5: Q('A', 'Wstawiasz klucze Z, A, M. W jakiej kolejności wypisze je HashMap?', ['Tego nie obiecuje', 'Z, A, M', 'A, M, Z', 'M, A, Z'], 'Kolejność wynika z kubełków. Dodawania pilnuje LinkedHashMap, alfabetu TreeMap.'),
    6: Q('A', 'Czy klucz może być null?', ['Tak, jeden', 'Nie, wyjątek', 'Tak, wiele', 'Tylko w TreeMap'], 'Klucze się nie powtarzają, więc null też jest najwyżej raz. TreeMap akurat rzuci wyjątek.'),
    7: Q('B', 'Trzy klucze mają wartość null. Co na to HashMap?', ['Wyjątek przy drugim', 'Przyjmie wszystkie', 'Zostawi jeden', 'Usunie te klucze'], 'Wolno, ale potem get() oddaje null i nie wiesz, czy klucz jest. Lepiej takich wartości nie wstawiać.'),
    8: Q('B', 'Menu ma się wypisać w kolejności dodawania pozycji. Jaka mapa?', ['HashMap', 'LinkedHashMap', 'TreeMap', 'Map.of()'], 'Zapamiętuje kolejność wstawiania. Map.of() nie obiecuje żadnej.'),
    9: Q('C', 'Słownik ma się wypisywać alfabetycznie. Jaka mapa?', ['HashMap', 'LinkedHashMap', 'TreeMap', 'Żadna tego nie umie'], 'Trzyma klucze posortowane przez cały czas. Klucze muszą się dać porównywać.'),
    10: Q('D', 'HashSet używa w środku HashMap. Gdzie trafia dodawany element?', ['Do wartości', 'Do klucza i wartości', 'Do osobnej listy', 'Do klucza'], 'Klucze się nie powtarzają i o to właśnie chodzi w zbiorze. Wartość jest tylko wypełniaczem.'),
    11: Q('A', 'Co wypisze:', ['1 2', 'null 2', '2 2', 'null 1'], 'Drugie put() podmienia wartość i oddaje starą.', M('', m0 + 'm.put("x", 1);\nSystem.out.print(m.put("x", 2) + " ");\nSystem.out.println(m.get("x"));')),
    12: Q('C', 'Klucza nie było w mapie. Co zwróci put("Ala", 5)?', ['5', 'true', 'null', '0'], 'Oddaje poprzednią wartość, a tej nie było. Nowej nie zwraca, bo przecież ją znasz.'),
    13: Q('B', 'Chcesz ustawić wartość domyślną, ale nie zepsuć tej, którą ktoś już podał. Czego użyć?', ['put()', 'putIfAbsent()', 'replace()', 'putAll()'], 'Nazwa mówi wszystko: wstaw, jeśli brakuje. put() nadpisałoby bez pytania.'),
    14: Q('B', 'Co wypisze:', ['99', '1', '100', 'null'], 'Klucz już miał wartość, więc nic się nie zmieniło.', M('', m0 + 'm.put("x", 1);\nm.putIfAbsent("x", 99);\nSystem.out.println(m.get("x"));')),
    15: Q('D', 'ustawienia.putAll(zPliku). Obie mapy mają klucz „kolor”. Która wartość zostanie?', ['Z ustawień', 'Obie', 'Żadna', 'Z pliku'], 'putAll to po prostu seria put(). Dlatego najpierw ładuj domyślne, a potem własne.'),
    16: Q('C', 'Co wypisze:', ['{a=1, b=2, c=3}', '{a=1, b=22, c=3}', '{a=1, b=20, c=3}', '{b=20, c=3}'], 'Wspólny klucz b dostał nową wartość. Dodawanie dałoby dopiero merge().', M('', 'Map<String, Integer> x = new HashMap<>(Map.of("a", 1, "b", 2));\nx.putAll(Map.of("b", 20, "c", 3));\nSystem.out.println(x);')),
    17: Q('C', 'Map.of("a", null). Co się stanie?', ['Powstanie mapa z null', 'Mapa będzie pusta', 'NullPointerException', 'Wartość będzie 0'], 'Mapy z Map.of() nie przyjmują null. HashMap przyjęłaby go bez słowa.'),
    18: Q('C', 'Trzy razy put() z tym samym kluczem i różnymi wartościami. Co da size()?', ['3', '0', '1', '2'], 'Liczą się klucze, a ten jest ciągle jeden.'),
    19: Q('A', 'Trzy razy put("a", ...) kolejno z 1, 2 i 3. Jak odzyskać 1?', ['Nie da się', 'm.get("a", 0)', 'm.getFirst()', 'm.remove("a")'], 'Mapa nie prowadzi historii. Jeśli jej potrzebujesz, trzymaj pod kluczem listę.'),
    20: Q('C', 'Pierwszy zgłoszony właściciel psa ma zostać, kolejne zgłoszenia ignorujesz. Co wywołasz?', ['put(pies, osoba)', 'replace(pies, osoba)', 'putIfAbsent(pies, osoba)', 'merge(pies, osoba, String::concat)'], 'replace działa odwrotnie: zmienia tylko to, co już jest. merge skleiłby imiona.'),
    21: Q('D', 'Co zwróci get() dla klucza, którego nie ma?', ['Wyjątek', '0', '""', 'null'], 'Brak klucza to nie błąd. Kłopot zaczyna się, gdy użyjesz tego null dalej.'),
    22: Q('B', 'Co wypisze:', ['null 0', '0 0', '0 1', 'Wyjątek'], 'Dostałeś 0, ale do mapy nic nie weszło, więc jest dalej pusta.', M('', m0 + 'System.out.println(m.getOrDefault("brak", 0) + " " + m.size());')),
    23: Q('C', 'Sprawdzasz, czy login jest zajęty, w mapie loginów. Jak szybkie jest containsKey()?', ['Przegląda całą mapę', 'Przegląda połowę', 'Idzie prosto do klucza', 'Najpierw sortuje klucze'], 'Tak samo szybkie jak get(). To właśnie zaleta wyszukiwania po kluczu.'),
    24: Q('C', 'Ile pracy wymaga containsValue() w mapie z n wpisami?', ['Jeden krok', 'Dwa kroki', 'Do n kroków', 'n razy n kroków'], 'Wartości nie prowadzą do kubełków, więc trzeba je oglądać po kolei.'),
    25: Q('D', 'Dlaczego w książce telefonicznej szybko znajdziesz numer po nazwisku, a wolno nazwisko po numerze?', ['Numery są dłuższe', 'Nazwiska są krótsze', 'Numerów jest więcej', 'Jest ułożona według nazwisk'], 'Mapa działa podobnie: jest zorganizowana wokół kluczy. Często szukasz w drugą stronę? Zrób drugą mapę.'),
    26: Q('D', 'm.put("x", null). Co zwróci m.getOrDefault("x", 5)?', ['5', '0', 'Wyjątek', 'null'], 'Klucz istnieje, więc dostajesz jego wartość, a jest nią null. Domyślna działa tylko przy braku klucza.'),
    27: Q('B', 'get("x") oddało null. Co wiesz na pewno?', ['Klucza nie ma', 'Klucza nie ma albo ma wartość null', 'Mapa jest pusta', 'Wartość to 0'], 'Rozstrzygnie containsKey(). Jeśli nie wstawiasz null, problemu nie ma.'),
    28: Q('A', 'W mapie mogą być wartości null. Jak sprawdzić, czy klucz istnieje?', ['m.containsKey(k)', 'm.get(k) != null', 'm.size() > 0', 'm.containsValue(k)'], 'Drugi zapis powie „nie ma” o kluczu, który jest, tylko z pustą wartością.'),
    29: Q('D', 'Wołasz getOrDefault("Ala", 0) dziesięć razy. Co z mapą?', ['Ma 10 wpisów', 'Ma wpis Ala=0', 'Jest wyczyszczona', 'Nic się nie zmieniło'], 'To tylko odczyt. Wstawić przy okazji umie computeIfAbsent().'),
    30: Q('D', 'm.containsKey(null) na zwykłej HashMap. Co się stanie?', ['Wyjątek', 'Zawsze true', 'Błąd kompilacji', 'Zwykła odpowiedź true lub false'], 'HashMap traktuje null jak każdy inny klucz. Na Map.of() to samo pytanie skończy się wyjątkiem.'),
    31: Q('B', 'Czym replace() różni się od put()?', ['Jest szybsze', 'Nie doda nowego klucza', 'Usuwa stary klucz', 'Zmienia klucz'], 'Podmieni tylko istniejący wpis. Chroni przed literówką, która po cichu utworzyłaby nowy klucz.'),
    32: Q('C', 'Co wypisze:', ['{brak=100}', '{brak=null}', '{}', 'Wyjątek'], 'Nie było czego podmienić, więc mapa zostaje pusta.', M('', m0 + 'm.replace("brak", 100);\nSystem.out.println(m);')),
    33: Q('A', 'm.compute("x", (k, stara) -> ...). Na co uważać?', ['stara może być null', 'k może być null', 'Trzeba zwrócić true', 'Mapa się wyczyści'], 'Tak jest, gdy klucza jeszcze nie ma. merge() załatwia ten przypadek za ciebie.'),
    34: Q('B', 'compute(slowo, (k, v) -> v == null ? 1 : v + 1). Co to robi?', ['Usuwa słowo', 'Liczy wystąpienia słowa', 'Liczy litery', 'Sortuje słowa'], 'Pierwszy raz: 1. Każdy następny: o jeden więcej.'),
    35: Q('D', 'Jak to samo liczenie zapisać krócej?', ['m.put(slowo, 1)', 'm.replace(slowo, +1)', 'm.count(slowo)', 'm.merge(slowo, 1, Integer::sum)'], 'Wstaw 1, a jeśli już coś jest, dodaj. Pierwsza opcja za każdym razem ustawiałaby 1.'),
    36: Q('A', 'merge("java", 1, Integer::sum), a „java” pojawia się pierwszy raz. Co robi Integer::sum?', ['Nic, nie jest wołane', 'Dodaje 1 do 1', 'Dodaje 1 do null', 'Zwraca 0'], 'Nie ma starej wartości, więc nie ma czego łączyć. Trafia tam samo 1.'),
    37: Q('D', 'Co wypisze:', ['1', '5', 'null', '6'], 'Klucz już był z piątką, więc 5 + 1.', M('', m0 + 'm.put("java", 5);\nm.merge("java", 1, Integer::sum);\nSystem.out.println(m.get("java"));')),
    38: Q('A', 'Funkcja podana do merge() zwróciła null. Co z wpisem?', ['Zostanie usunięty', 'Będzie miał wartość null', 'Zostanie bez zmian', 'Wyjątek'], 'Można tak zdejmować towar: gdy licznik spadnie do zera, oddaj null i wpis znika.'),
    39: Q('B', 'grupy.computeIfAbsent(k, x -> new ArrayList<>()).add(slowo). Ile list powstanie dla 100 słów w 3 grupach?', ['100', '3', '1', '300'], 'Nowa powstaje tylko wtedy, gdy klucza jeszcze nie ma. Potem dostajesz tę, która już jest.'),
    40: Q('B', 'Chcesz podnieść cenę produktu, ale tylko jeśli jest w cenniku. Co pasuje?', ['computeIfAbsent()', 'computeIfPresent()', 'putIfAbsent()', 'merge()'], 'Funkcja dostaje pewną, istniejącą wartość. Przy braku klucza nic się nie dzieje.'),
    41: Q('C', 'Co zwraca m.remove("Ala")?', ['true', 'Klucz', 'Usuniętą wartość', 'Rozmiar mapy'], 'A gdy klucza nie było, null. Dzięki temu możesz usunąć i od razu użyć.'),
    42: Q('C', 'Co zwraca remove(klucz, wartosc)?', ['Usuniętą wartość', 'Nic', 'true, jeśli usunęło', 'Klucz'], 'Wartość już znasz, bo sam ją podałeś. Ważne jest tylko, czy pasowała.'),
    43: Q('C', 'Co wypisze:', ['true 0', 'false 0', 'false 1', 'true 1'], 'Pod kluczem jest 5, a nie 99, więc wpis zostaje.', M('', m0 + 'm.put("a", 5);\nSystem.out.println(m.remove("a", 99) + " " + m.size());')),
    44: Q('A', 'Po m.clear() wołasz m.put("a", 1). Co się stanie?', ['Mapa ma jeden wpis', 'Wyjątek, mapa jest zamknięta', 'Wracają stare wpisy', 'Nic'], 'clear() opróżnia, ale nie niszczy mapy.'),
    45: Q('A', 'Dlaczego keySet() zwraca zbiór, a nie listę?', ['Klucze się nie powtarzają', 'Zbiór jest posortowany', 'Lista nie mieści kluczy', 'Zbiór ma numery'], 'To też okno na mapę: usunięcie klucza ze zbioru usunie cały wpis.'),
    46: Q('A', 'Dlaczego values() nie zwraca zbioru?', ['Bo wartości mogą się powtarzać', 'Bo są posortowane', 'Bo to zawsze liczby', 'Bo to kopia'], 'Zbiór zgubiłby dwie osoby z tym samym wynikiem.'),
    47: Q('D', 'Potrzebujesz naraz imienia i wyniku. Po czym przejść?', ['keySet()', 'values()', 'size()', 'entrySet()'], 'Każdy wpis ma getKey() i getValue().'),
    48: Q('C', 'for (String k : m.keySet()) { m.get(k) ... }. Co można poprawić?', ['Użyć values()', 'Dodać containsKey()', 'Przejść po entrySet()', 'Nic, szybciej się nie da'], 'Tutaj dla każdego klucza szukasz wartości jeszcze raz. Wpis ma już obie rzeczy.'),
    49: Q('C', 'Najkrótszy zapis przejścia po parach to...', ['m.each(k, v)', 'for (k, v : m)', 'm.forEach((k, v) -> ...)', 'm.get(all)'], 'Lambda dostaje klucz i wartość. Pętla for bywa wygodniejsza, gdy chcesz przerwać przez break.'),
    50: Q('C', 'Chcesz usunąć z mapy wszystkie wyniki poniżej 60. Co zadziała bez wyjątku?', ['for-each i m.remove(k)', 'm.remove(60)', 'm.values().removeIf(v -> v < 60)', 'm.clear(60)'], 'Usunięcie wartości z tego widoku usuwa cały wpis. for-each z remove() zwykle kończy się wyjątkiem.'),
    51: Q('B', 'Co wypisze:', ['1', '3', '2', '4'], 'Dwa razy w „kajak” i raz w „agd”. Pierwsze „a” wstawia 1, a każde następne dodaje 1.', M('', 'Map<Character, Integer> m = new HashMap<>();\nfor (char c : "kajak agd".toCharArray()) m.merge(c, 1, Integer::sum);\nSystem.out.println(m.get(\'a\'));')),
    52: Q('D', 'm.put(slowo, m.get(slowo) + 1). Co się stanie przy pierwszym wystąpieniu słowa?', ['Wstawi 1', 'Wstawi 0', 'Nic', 'NullPointerException'], 'get() daje null, a null + 1 się nie policzy. Zamień get na getOrDefault(slowo, 0) albo użyj merge().'),
    53: Q('B', 'Mapa: miasto → lista osób. Dodajesz osobę z nowego miasta. Jak najkrócej?', ['m.get(miasto).add(osoba)', 'm.computeIfAbsent(miasto, k -> new ArrayList<>()).add(osoba)', 'm.put(miasto, osoba)', 'm.merge(miasto, osoba)'], 'Pierwszy zapis wybuchnie, bo listy jeszcze nie ma i get() da null.'),
    54: Q('D', 'Masz mapę kod → kraj, a potrzebujesz kraj → kod. Co zrobić?', ['m.reverse()', 'new HashMap<>(m)', 'Collections.reverse(m)', 'Przejść po wpisach i zrobić nową mapę'], 'odwrotna.put(wpis.getValue(), wpis.getKey()). Gotowej metody nie ma.'),
    55: Q('A', 'Odwracasz mapę imię → miasto. Dwie osoby mieszkają w Łodzi. Co się stanie?', ['Jedna z nich zniknie', 'Obie zostaną', 'Wyjątek', 'Łódź zniknie'], 'Miasto stało się kluczem, a klucz jest jeden. Wartością zrób wtedy listę osób.'),
    56: Q('D', 'Szukasz osoby z najlepszym wynikiem. Po czym przejść?', ['Po keySet() dwa razy', 'Po values()', 'Po niczym, wystarczy get("max")', 'Po entrySet(), pamiętając najlepszy wpis'], 'Same wartości powiedzą, ile wynosi rekord, ale nie czyj jest.'),
    57: Q('D', 'Szukasz dwóch liczb o sumie 10 i chcesz znać ich miejsca. Co trzymać w mapie?', ['Miejsce → suma', 'Suma → liczba', 'Liczba → 10', 'Liczba → jej miejsce'], 'Widzisz 7, więc pytasz mapę o 3 i od razu dostajesz, gdzie była.'),
    58: Q('B', 'Jaki klucz trafi do mapy dla słów „kot” i „tok”, jeśli kluczem są posortowane litery?', ['kot i tok', 'kot dla obu', 'tok dla obu', '3 dla obu'], 'k, o, t po posortowaniu to zawsze „kot”. Dlatego oba słowa wpadną do jednej grupy.'),
    59: Q('C', 'Wpłaty 1, 2, 3. Sumy od początku: 0, 1, 3, 6. Jak szybko policzyć wpłaty 2 + 3?', ['6 − 3', '3 − 1', '6 − 1', '6 − 0'], 'Od sumy na końcu odejmujesz sumę sprzed kawałka: 5. Mapa takich sum pozwala znaleźć kawałek o zadanej sumie.'),
    60: Q('C', 'Funkcja liczy długo, a często dostaje te same dane. Do czego przyda się mapa?', ['Do posortowania wyników', 'Do policzenia wywołań', 'Do zapamiętania gotowych wyników', 'Do niczego'], 'Dane → wynik. Za drugim razem wystarczy get(). Nazywa się to memoizacją.'),
    61: Q('A', 'Pamięć na 100 ostatnio używanych stron. Mapa szybko znajduje stronę. Czego jej brakuje?', ['Kolejności użycia', 'Kluczy', 'Rozmiaru', 'Wartości'], 'Bez niej nie wiadomo, którą stronę wyrzucić. Gotowe połączenie to LinkedHashMap.'),
    62: Q('B', 'Pamięć jest pełna: A użyte minutę temu, B godzinę temu, C przed chwilą. Co wypada?', ['A', 'B', 'C', 'Wszystko'], 'Zasada LRU: odchodzi to, czego najdłużej nikt nie używał.'),
    63: Q('A', 'Jak zapisać w mapie, które miasta mają bezpośrednie połączenia?', ['Miasto → lista sąsiednich miast', 'Miasto → liczba mieszkańców', 'Lista → miasto', 'Sąsiad → odległość'], 'graf.get("Łódź") od razu daje wszystkie miasta, do których można jechać.'),
    64: Q('B', 'Szukasz drogi z najmniejszą liczbą przesiadek. Jaka kolekcja trzyma miasta do sprawdzenia?', ['Stos', 'Kolejka', 'TreeMap', 'Tablica'], 'Najpierw wychodzą te dodane najwcześniej, czyli najbliższe. Mapa trzyma tu sam graf.'),
    65: Q('B', 'Chodzisz po grafie A–B–C–A bez zapamiętywania odwiedzonych. Co się stanie?', ['Program zakończy się po C', 'Będzie krążył bez końca', 'Pominie B', 'Rzuci NullPointerException'], 'Z C wróci do A i tak w kółko. Pomaga HashSet odwiedzonych.'),
    66: Q('D', 'Sklep → produkt → ilość. Jaki typ?', ['Map<String, Integer>', 'List<Map>', 'Map<Integer, String>', 'Map<String, Map<String, Integer>>'], 'Wartością jest druga mapa: m.get("Łódź").get("chleb"). Uwaga na null, gdy sklepu nie ma.'),
    67: Q('D', 'Masz mapy sprzedaży z trzech sklepów. Jak połączyć je w jedną z sumami?', ['razem.putAll() trzy razy', 'razem.replaceAll()', 'razem.putIfAbsent()', 'razem.merge(produkt, ilosc, Integer::sum)'], 'putAll nadpisałoby ilości i zostałaby sprzedaż z ostatniego sklepu.'),
    68: Q('A', 'Nazwa produktu nie zmienia się prawie nigdy, a ilość co chwilę. Po co dwie mapy z tym samym kluczem?', ['Zmiana ilości nie dotyka danych produktu', 'Zajmują mniej pamięci', 'Jedna mapa by nie wystarczyła', 'Żeby było szybciej'], 'Cena to pilnowanie, by obie miały te same klucze. Inaczej znajdziesz ilość produktu, którego nie ma.'),
    69: Q('D', 'Chcesz szybko szukać i po kodzie, i po nazwie kraju. Co zrobić?', ['Używać containsValue()', 'Posortować mapę', 'Powtórzyć klucze', 'Mieć dwie mapy, w obie strony'], 'Obie muszą się zmieniać razem. Najlepiej schowaj je w jednej klasie.'),
    70: Q('D', 'Dwie mapy: kod → kraj i kraj → kod. Zmieniasz PL z „Polska” na „Poland”. O czym łatwo zapomnieć?', ['O dodaniu PL', 'O posortowaniu', 'O zmianie kodu', 'O usunięciu „Polska” z drugiej mapy'], 'Zostałby stary wpis i „Polska” dalej prowadziłaby do PL.'),
    71: Q('D', 'Jaki typ klucza zadziała od razu, bez pisania equals() i hashCode()?', ['Zwykła klasa', 'int[]', 'Object', 'Rekord'], 'Ma je gotowe, tak jak String i Integer. Tablica porównuje się jak ==, więc się nie nadaje.'),
    72: Q('C', 'Co wypisze:', ['Skarb', 'Wyjątek', 'null', 'Punkt'], 'Klasa nie ma equals() ani hashCode(), więc drugi obiekt to dla mapy inny klucz.', M('class Punkt {\n    int x = 2;\n}', 'Map<Punkt, String> m = new HashMap<>();\nm.put(new Punkt(), "Skarb");\nSystem.out.println(m.get(new Punkt()));')),
    73: Q('B', 'Zmieniłeś pole obiektu, który jest kluczem. Co może zrobić get()?', ['Zmienić wartość', 'Nie znaleźć wpisu', 'Zwrócić dwie wartości', 'Naprawić mapę'], 'Nowe dane dają nowy hashCode(), a wpis leży w starym kubełku.'),
    74: Q('A', 'm.put("Ala", 1), potem m.get(new String("Ala")). Co dostaniesz?', ['1', 'null', 'Wyjątek', '"Ala"'], 'To inny obiekt, ale litery te same, a String porównuje litery.'),
    75: Q('B', 'Dwa wątki naraz wołają merge() na jednej HashMap. Co grozi?', ['Nic, mapa się zablokuje', 'Zgubione zliczenia', 'Błąd kompilacji', 'Posortowanie kluczy'], 'Mapa nie jest na to gotowa i może nawet uszkodzić się w środku.'),
    76: Q('B', 'Kilka wątków liczy słowa w jednej mapie. Jakiej użyć?', ['HashMap', 'ConcurrentHashMap', 'TreeMap', 'LinkedHashMap'], 'Jej merge() działa poprawnie także wtedy, gdy woła go wiele wątków naraz.'),
    77: Q('D', 'W for-each po m.keySet() wołasz m.put("nowy", 1). Co grozi?', ['Nieskończona pętla', 'Nic', 'Posortowanie', 'ConcurrentModificationException'], 'Nowy klucz zmienia budowę mapy w trakcie przechodzenia. Zbierz nowe wpisy osobno i dodaj po pętli.'),
    78: Q('A', 'Kluczem jest ArrayList. Kiedy zacznie się problem?', ['Gdy zmienisz tę listę', 'Od razu przy put()', 'Gdy mapa urośnie', 'Nigdy'], 'hashCode() listy zależy od zawartości. Jako klucz bezpieczniejsza jest List.copyOf(...).'),
    79: Q('A', 'Który klucz jest najbezpieczniejszy?', ['String', 'ArrayList', 'int[]', 'Obiekt z setterami'], 'Napisu nie da się zmienić, więc nigdy się nie zgubi.'),
    80: Q('A', 'Co wypisze:', ['null', 'ok', 'Wyjątek', '[1, 2]'], 'Tablice nie porównują zawartości, więc druga {1, 2} to inny klucz. Zamiast nich użyj List.of(1, 2).', M('', 'Map<int[], String> m = new HashMap<>();\nm.put(new int[]{1, 2}, "ok");\nSystem.out.println(m.get(new int[]{1, 2}));')),
    81: Q('B', 'Szukasz klienta po numerze, kolejność nieważna. HashMap czy TreeMap?', ['TreeMap, bo numery rosną', 'HashMap, bo szybsza', 'Obie są złe', 'TreeMap, bo zajmuje mniej'], 'TreeMap płaci za porządek, którego tu nie potrzebujesz.'),
    82: Q('D', 'Klucze to daty i chcesz znaleźć najbliższą po 1 maja. Która mapa?', ['HashMap', 'LinkedHashMap', 'Map.of()', 'TreeMap'], 'Ma ceilingKey(). HashMap musiałaby obejrzeć wszystkie daty.'),
    83: Q('B', 'Zliczasz słowa z całej książki, a potem raz wypisujesz je alfabetycznie. Rozsądny wybór to...', ['sortowanie po każdym słowie', 'HashMap, a na koniec new TreeMap<>(mapa)', 'dwie listy', 'LinkedHashMap'], 'Liczenie idzie szybko, a porządek robisz jeden raz.'),
    84: Q('D', 'Co wypisze:', ['{a=1, b=2}', '{a=1}', '{b=2}', 'Wyjątek'], 'Map.of() tworzy mapę tylko do czytania, więc put() rzuca UnsupportedOperationException.', M('', 'Map<String, Integer> m = Map.of("a", 1);\ntry {\n    m.put("b", 2);\n    System.out.println(m);\n} catch (UnsupportedOperationException e) {\n    System.out.println("Wyjątek");\n}')),
    85: Q('D', 'new HashMap<>(Map.of("a", 1)). Po co takie opakowanie?', ['Żeby posortować', 'Żeby było szybciej', 'Bo Map.of() zwraca listę', 'Żeby dało się dodawać wpisy'], 'Map.of() wygodnie podaje dane na start, a HashMap robi z nich zwykłą, zmienialną kopię.'),
    86: Q('C', 'm.put(null, 1); m.put(null, 2). Co jest w mapie?', ['Dwa wpisy', 'Nic', '{null=2}', '{null=1}'], 'null zachowuje się jak każdy klucz: drugie put() podmienia wartość.'),
    87: Q('D', 'Co z mapą robi samo get()?', ['Dodaje brakujący klucz', 'Usuwa wpis', 'Przesuwa wpis na początek', 'Nic, tylko czyta'], 'Kto liczy, że get() utworzy listę, dostanie null. Do tego jest computeIfAbsent().'),
    88: Q('A', 'W pętli po 10 000 zamówień wołasz klienci.containsValue(x). Program się wlecze. Dlaczego?', ['Za każdym razem przegląda wszystkich klientów', 'Mapa się powiększa', 'Pętla jest za krótka', 'containsValue() sortuje'], 'Przygotuj raz new HashSet<>(klienci.values()) i pytaj zbiór.'),
    89: Q('C', 'int ile = m.get("brak"); Co się stanie?', ['ile będzie równe 0', 'ile będzie równe -1', 'NullPointerException', 'Błąd kompilacji'], 'null nie zamieni się w int. Kompilator nie ostrzega, więc pisz m.getOrDefault("brak", 0).'),
    90: Q('A', 'Dlaczego HashMap<Integer, long> się nie kompiluje?', ['Mapa trzyma obiekty, a long nim nie jest', 'long jest za duży', 'Klucz musi być dłuższy', 'Brakuje importu'], 'Napisz Long. Zamianę long na Long i z powrotem Java zrobi sama.'),
    91: Q('A', 'Ustawienia domyślne wczytujesz po ustawieniach użytkownika. Jak ich nie zniszczyć?', ['putIfAbsent() dla każdego', 'putAll()', 'clear() i put()', 'replaceAll()'], 'Uzupełnia tylko luki. putAll() nadpisałoby wybory użytkownika.'),
    92: Q('B', 'Sumujesz wydatki według kategorii. Która linia jest dobra?', ['m.put(kat, kwota)', 'm.merge(kat, kwota, Integer::sum)', 'm.merge(kat, 1, Integer::sum)', 'm.replace(kat, kwota)'], 'Ze stałą 1 policzyłbyś liczbę wydatków, a nie ich sumę.'),
    93: Q('C', 'Zdjęcia według miesięcy. Jak wygląda mapa po grupowaniu?', ['Map<Zdjecie, Miesiac>', 'Map<Miesiac, Integer>', 'Map<Miesiac, List<Zdjecie>>', 'List<Miesiac>'], 'W miesiącu jest wiele zdjęć, a klucz ma jedną wartość. Tą wartością jest więc lista.'),
    94: Q('B', 'get() na mapie z twoją klasą jako kluczem ciągle daje null. Co sprawdzasz najpierw?', ['Rozmiar mapy', 'equals() i hashCode() klucza', 'Typ wartości', 'Wersję Javy'], 'Drugie w kolejności: czy ktoś nie zmienia kluczy po wstawieniu.'),
    95: Q('C', 'Której metody nie ma w HashMap?', ['merge()', 'entrySet()', 'floorKey()', 'putIfAbsent()'], 'Żeby znaleźć najbliższy klucz, trzeba znać porządek. Ma ją TreeMap.'),
    96: Q('A', 'Co najbardziej zwolni get() w HashMap?', ['Klucze z tym samym hashCode()', 'Długie wartości', 'Wartości null', 'Dużo wywołań size()'], 'Trafiają do jednego kubełka i trzeba wśród nich szukać. Gotowe klasy Javy dobrze je rozkładają.'),
    97: Q('A', 'Usuń rezerwację stolika 5, ale tylko jeśli nadal należy do Ali. Jak?', ['m.remove(5, "Ala")', 'm.remove(5)', 'm.remove("Ala")', 'm.replace(5, "Ala")'], 'Gdy stolik przejął ktoś inny, nic się nie stanie i dostaniesz false.'),
    98: Q('C', 'Interesuje cię tylko, kto był na spotkaniu, bez dodatkowych danych. HashMap czy HashSet?', ['HashMap z wartością true', 'HashMap z wartością null', 'HashSet', 'Obie naraz'], 'Bez wartości mapa nie ma sensu. Gdy dojdzie np. godzina przyjścia, zmienisz na mapę.'),
    99: Q('A', 'Co wypisze:', ['2', '3', '1', '6'], 'Klucze to długości: 3 i 4. Słów jest trzy, ale grup tylko dwie.', M('', 'Map<Integer, List<String>> g = new HashMap<>();\nfor (String s : List.of("kot", "pies", "koń")) {\n    g.computeIfAbsent(s.length(), k -> new ArrayList<>()).add(s);\n}\nSystem.out.println(g.size());')),
    100: Q('C', 'Co najlepiej zapamiętać o HashMap?', ['Trzyma wpisy po kolei', 'Szybko szuka po wartości', 'Od klucza prosto do wartości', 'Przyjmuje powtórzone klucze'], 'Klucze unikalne, szukanie błyskawiczne, kolejność żadna.'),
  },
  grafiki: [
    { plik: 'q-wstaw', pytania: [11, 12, 13, 14, 20, 31, 32], svg: ['warstwy', { title: 'Mapa {x: 1}. Co zrobią te wywołania, każde osobno?',
      alt: 'put podmienia i dodaje, putIfAbsent tylko dodaje brakujące, a replace tylko podmienia istniejące.',
      rows: [{ name: 'put("x", 9)', desc: 'jest, więc podmienia', tag: 'x: 9', tone: 'host' }, { name: 'putIfAbsent("x", 9)', desc: 'jest, więc zostawia', tag: 'x: 1', tone: 'brak' }, { name: 'putIfAbsent("y", 9)', desc: 'nie ma, więc dodaje', tag: 'x: 1, y: 9', tone: 'ok' }, { name: 'replace("y", 9)', desc: 'nie ma czego podmienić', tag: 'x: 1', tone: 'brak' }], note: 'put działa zawsze. Pozostałe dwie mają warunek.' }] },
    { plik: 'q-brak', pytania: [21, 22, 26, 27, 28, 52, 89], svg: ['warstwy', { title: 'Mapa {Ala: 5, Jan: null}: odczyt',
      alt: 'get Ala daje 5, get Jan daje null, get Ola też daje null, a getOrDefault Ola daje 0. containsKey rozróżnia Jana i Olę.',
      rows: [{ name: 'get("Ala")', desc: 'klucz z wartością', tag: '5', tone: 'ok' }, { name: 'get("Jan")', desc: 'klucz jest, wartość pusta', tag: 'null', tone: 'host' }, { name: 'get("Ola")', desc: 'klucza nie ma', tag: 'null', tone: 'no' }, { name: 'getOrDefault', desc: 'getOrDefault("Ola", 0)', tag: '0', tone: 'net' }], note: 'Jana i Olę rozróżni dopiero containsKey(): true i false.' }] },
    { plik: 'q-merge', pytania: [34, 35, 36, 37, 92], svg: ['przeplyw', { title: 'Wydatki: jedzenie 20, bilety 5, jedzenie 30',
      alt: 'Jedzenie dostaje 20, bilety 5, a druga kwota za jedzenie łączy się: 20 plus 30 to 50.',
      steps: [{ code: 'jedzenie 20', lines: ['brak klucza', 'wstaw 20'], tone: 'net' }, { code: 'bilety 5', lines: ['brak klucza', 'wstaw 5'], tone: 'net' }, { code: 'jedzenie 30', lines: ['sum(20, 30)'], tone: 'host' }, { code: 'razem', lines: ['jedzenie 50', 'bilety 5'], tone: 'ok' }], note: 'merge(kategoria, kwota, Integer::sum)' }] },
    { plik: 'q-grupy', pytania: [39, 53, 58, 93, 99], svg: ['warstwy', { title: 'Grupowanie słów po długości: kot, pies, koń',
      alt: 'Kot tworzy listę dla trójki, pies tworzy listę dla czwórki, a koń trafia do istniejącej listy trójki.',
      rows: [{ name: 'kot', desc: 'klucza 3 nie ma: powstaje lista', tag: '3: [kot]', tone: 'net' }, { name: 'pies', desc: 'klucza 4 nie ma: powstaje lista', tag: '4: [pies]', tone: 'net' }, { name: 'koń', desc: 'klucz 3 jest: ta sama lista', tag: '3: [kot, koń]', tone: 'ok' }], note: 'Trzy słowa, dwa klucze, dwie listy.' }] },
    { plik: 'q-klucz', pytania: [71, 72, 73, 78, 80, 94], svg: ['warstwy', { title: 'Co nadaje się na klucz?',
      alt: 'String i rekord nadają się, zwykła klasa bez equals i tablica nie, a ArrayList tylko dopóki nikt jej nie zmienia.',
      rows: [{ name: 'String, Integer', desc: 'porównują zawartość, nie da się ich zmienić', tag: 'świetny', tone: 'ok' }, { name: 'rekord', desc: 'equals() i hashCode() gotowe', tag: 'dobry', tone: 'ok' }, { name: 'ArrayList', desc: 'po zmianie listy wpis się gubi', tag: 'ryzykowny', tone: 'host' }, { name: 'int[], goła klasa', desc: 'porównują się jak ==', tag: 'nie znajdziesz', tone: 'no' }], note: 'Rekord z listą w środku też może się zgubić, gdy zmienisz tę listę.' }] },
    { plik: 'q-szukanie', pytania: [4, 23, 24, 25, 88], svg: ['warstwy', { title: 'Milion wpisów: ile trzeba obejrzeć?',
      alt: 'get i containsKey zaglądają zwykle do jednego wpisu, a containsValue może obejrzeć wszystkie.',
      rows: [{ name: 'get(k)', desc: 'klucz wskazuje kubełek', tag: 'zwykle 1 lub 2', tone: 'ok' }, { name: 'containsKey(k)', desc: 'tak samo', tag: 'zwykle 1 lub 2', tone: 'ok' }, { name: 'containsValue(v)', desc: 'wartość nic nie wskazuje', tag: 'do 1 000 000', tone: 'no' }], note: 'Mapa jest szybka tylko w jedną stronę: od klucza.' }] },
    { plik: 'q-mapy', pytania: [5, 8, 9, 81, 82, 83], svg: ['warstwy', { title: 'Dodajesz klucze: Z, A, M',
      alt: 'HashMap nie obiecuje kolejności, LinkedHashMap daje Z, A, M, a TreeMap A, M, Z.',
      rows: [{ name: 'HashMap', desc: 'najszybsza', tag: 'różnie', tone: 'net' }, { name: 'LinkedHashMap', desc: 'kolejność dodawania', tag: 'Z, A, M', tone: 'ok' }, { name: 'TreeMap', desc: 'posortowane klucze, zna sąsiadów', tag: 'A, M, Z', tone: 'vio' }], note: 'Metody put() i get() są w każdej takie same.' }] },
    { plik: 'q-dwie', pytania: [69, 70], svg: ['warstwy', { title: 'Dwie mapy po put("PL", "Poland")',
      alt: 'Mapa kod do kraju ma Poland. W mapie kraj do kodu trzeba dodać Poland i usunąć stary wpis Polska.',
      rows: [{ name: 'kod → kraj', desc: 'PL → Poland', tag: 'podmienione', tone: 'ok' }, { name: 'kraj → kod', desc: 'Poland → PL', tag: 'dodane', tone: 'ok' }, { name: 'kraj → kod', desc: 'Polska → PL', tag: 'usuń!', tone: 'no' }], note: 'Dlatego obie mapy schowaj w jednej klasie i zmieniaj razem.' }] },
    { plik: 'q-sumy', pytania: [59], svg: ['warstwy', { title: 'Sumy od początku dla wpłat 1, 2, 3',
      alt: 'Sumy to 0, 1, 3, 6. Suma wpłat 2 i 3 to 6 minus 1, czyli 5.',
      rows: [{ name: 'przed wpłatami', desc: 'jeszcze nic', tag: '0', tone: 'brak' }, { name: 'po 1', desc: 'tuż przed naszym kawałkiem', tag: '1', tone: 'host' }, { name: 'po 1, 2', desc: 'w środku kawałka', tag: '3', tone: 'brak' }, { name: 'po 1, 2, 3', desc: 'koniec kawałka', tag: '6', tone: 'net' }], note: '2 + 3 = 6 - 1 = 5' }] },
  ],
};
