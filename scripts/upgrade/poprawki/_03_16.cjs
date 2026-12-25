// 03/16 LinkedHashMap
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
const LIMIT = (dostep) => `class Pamiec extends LinkedHashMap<String, Integer> {
    Pamiec() { super(16, 0.75f, ${dostep}); }
    protected boolean removeEldestEntry(Map.Entry<String, Integer> najstarszy) { return size() > 2; }
}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`HashMap` nie pamięta, w jakiej kolejności dodawałeś wpisy. `LinkedHashMap` pamięta. Ma też ukryty talent: w kilku linijkach zrobisz z niej pamięć podręczną, która sama wyrzuca najdawniej używane rzeczy.' },
    { naglowek: 'Czym jest LinkedHashMap — i czym NIE jest', nowyNaglowek: 'Czym jest LinkedHashMap — i czym nie jest', tekst: '`LinkedHashMap` to `HashMap`, w której każdy wpis zna poprzedni i następny. Dzięki temu przechodzisz po wpisach w stałej kolejności.\n\nNie sortuje kluczy, to robi `TreeMap`. Kolejność ma dwa tryby: według dodania (zwykły) albo według ostatniego użycia (włączany w konstruktorze).' },
    { naglowek: 'LinkedHashMap w trybie dostępu jako sterta ubrań, którą porządkujesz przy każdym użyciu', nowyNaglowek: 'Tryb użycia jak sterta ubrań', tekst: 'Każde założone ubranie odkładasz na wierzch sterty. Te, których nie nosisz, powoli lądują na dnie. Gdy brakuje miejsca, oddajesz to z dna. Mapa w trybie użycia robi dokładnie to samo z wpisami.' },
    { naglowek: 'Trzy implementacje Map, trzy różne gwarancje kolejności', nowyNaglowek: 'Trzy mapy, trzy kolejności', tekst: 'Do każdej mapy trafiają te same trzy wpisy.', kod: `Map<String, Integer> punkty = new LinkedHashMap<>();
punkty.put("Ola", 95);
punkty.put("Bartek", 78);
punkty.put("Ania", 88);

System.out.println(punkty);                // {Ola=95, Bartek=78, Ania=88}, jak dodano
System.out.println(new TreeMap<>(punkty)); // {Ania=88, Bartek=78, Ola=95}, alfabetycznie
System.out.println(new HashMap<>(punkty)); // te same wpisy, kolejność dowolna` },
    { naglowek: 'Insertion order — domyślny tryb', nowyNaglowek: 'Zwykły tryb: kolejność dodania', tekst: 'Zmiana wartości nie rusza wpisu z miejsca. Dopiero usunięcie i ponowne dodanie stawia go na końcu.', kod: `Map<String, Integer> m = new LinkedHashMap<>();
m.put("a", 1);
m.put("b", 2);
m.put("a", 100);       // nowa wartość, to samo miejsce
System.out.println(m); // {a=100, b=2}

m.remove("a");
m.put("a", 100);       // teraz to nowy wpis
System.out.println(m); // {b=2, a=100}` },
    { naglowek: 'Praktyczny przypadek: cache LRU o ograniczonym rozmiarze', nowyNaglowek: 'Praktyka: pamięć na 3 ostatnio używane strony', tekst: 'Potrzebne są dwie rzeczy: `true` jako trzeci argument konstruktora i metoda, która mówi, kiedy wyrzucić najstarszy wpis. Taka pamięć nazywa się LRU, od „least recently used”, czyli najdawniej używany.', kod: `Map<String, String> pamiec = new LinkedHashMap<>(16, 0.75f, true) {
    @Override
    protected boolean removeEldestEntry(Map.Entry<String, String> najstarszy) {
        return size() > 3;
    }
};

pamiec.put("A", "strona A");
pamiec.put("B", "strona B");
pamiec.put("C", "strona C");
pamiec.get("A");                     // A użyte, przechodzi na koniec
pamiec.put("D", "strona D");         // za dużo wpisów, wypada B
System.out.println(pamiec.keySet()); // [C, A, D]`, grafika: { plik: 'lru', svg: ['przeplyw', {
      title: 'Pamięć na 3 strony',
      alt: 'Kolejność A, B, C po odczycie A zmienia się na B, C, A. Dodanie D wyrzuca B i zostaje C, A, D.',
      steps: [{ code: 'A B C', lines: ['trzy strony'], tone: 'net' }, { code: 'B C A', lines: ['get(A):', 'A na koniec'], tone: 'vio' }, { code: 'B C A D', lines: ['put(D):', 'o jedną za dużo'], tone: 'host' }, { code: 'C A D', lines: ['wypada B', 'z początku'], tone: 'ok' }],
      note: 'Na początku stoi zawsze to, czego najdłużej nikt nie użył.' }] } },
    { naglowek: 'Co dzieje się przy get() w trybie access order', nowyNaglowek: 'Co przesuwa wpis w trybie użycia', tekst: 'Na koniec przenoszą: `get`, `getOrDefault`, a dla istniejącego klucza także `put`, `putIfAbsent`, `merge` i `compute`.\n\nNie przenoszą: `containsKey` i samo przechodzenie po wpisach.\n\nUwaga: w tym trybie `get` zmienia mapę. Wywołanie `mapa.get(klucz)` w pętli po `keySet()` kończy się `ConcurrentModificationException`. Idź po `entrySet()`.', grafika: { plik: 'przesuwa', svg: ['warstwy', {
      title: 'Mapa a, b, c w trybie użycia',
      alt: 'get i put na a przenoszą a na koniec. containsKey i przechodzenie po entrySet nic nie zmieniają.',
      rows: [{ name: 'get("a")', desc: 'odczyt to użycie', tag: 'b c a', tone: 'ok' }, { name: 'put("a", 9)', desc: 'zmiana wartości to użycie', tag: 'b c a', tone: 'ok' }, { name: 'containsKey("a")', desc: 'samo pytanie', tag: 'a b c', tone: 'brak' }, { name: 'entrySet()', desc: 'samo przeglądanie', tag: 'a b c', tone: 'brak' }],
      note: 'W zwykłym trybie żaden z tych wierszy nie zmieniłby kolejności.' }] } },
    { naglowek: 'removeEldestEntry() domyślnie zawsze zwraca false', nowyNaglowek: 'Kiedy mapa pyta o najstarszy wpis', tekst: '`removeEldestEntry` jest wołana sama, po dodaniu nowego klucza. Zmiana wartości istniejącego klucza jej nie uruchamia.\n\nZwykła wersja zawsze zwraca `false`, więc mapa rośnie bez końca. Ty ją nadpisujesz i zwracasz `true`, gdy wpis ma wypaść. Usuwany jest najwyżej jeden wpis naraz.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pola JSON w kolejności, w jakiej je wpisałeś.\n- Ustawienia wypisane tak jak w pliku.\n- Zliczanie słów w kolejności pojawienia się.\n- Ostatnio otwarte pliki.\n- Mała pamięć podręczna. W dużych programach zwykle bierze się gotową bibliotekę, np. Caffeine.' },
    { naglowek: 'Pułapka: zapomnienie o accessOrder=true przy budowaniu LRU', nowyNaglowek: 'Pułapka: brakuje true w konstruktorze', tekst: 'Bez trzeciego argumentu `true` mapa pilnuje kolejności dodania. Limit działa, więc wszystko wygląda dobrze. Wypada jednak zawsze najwcześniej dodany wpis, nawet jeśli przed chwilą go używałeś.' },
    { naglowek: 'removeEldestEntry() bez accessOrder=true', nowyNaglowek: 'Limit bez trybu użycia', tekst: 'A było użyte tuż przed dodaniem C, a i tak wypada.', kod: `Map<String, Integer> pamiec = new LinkedHashMap<>() { // brakuje (16, 0.75f, true)
    @Override
    protected boolean removeEldestEntry(Map.Entry<String, Integer> najstarszy) {
        return size() > 2;
    }
};
pamiec.put("A", 1);
pamiec.put("B", 2);
pamiec.get("A");
pamiec.put("C", 3);
System.out.println(pamiec.keySet()); // [B, C]` },
    { naglowek: 'Naprawa: konstruktor z trzecim argumentem true', tekst: 'Dwie pierwsze liczby to zwykłe ustawienia początkowe. Liczy się trzeci argument.', kod: `Map<String, Integer> pamiec = new LinkedHashMap<>(16, 0.75f, true) {
    @Override
    protected boolean removeEldestEntry(Map.Entry<String, Integer> najstarszy) {
        return size() > 2;
    }
};
pamiec.put("A", 1);
pamiec.put("B", 2);
pamiec.get("A");
pamiec.put("C", 3);
System.out.println(pamiec.keySet()); // [A, C]` },
    { naglowek: 'Kiedy LinkedHashMap', nowyNaglowek: 'Którą mapę wybrać', tekst: '- `HashMap`: kolejność nie ma znaczenia. To dobry wybór na start.\n- `LinkedHashMap`: ktoś zobaczy kolejność albo potrzebujesz małej pamięci LRU.\n- `TreeMap`: klucze zawsze posortowane i pytania „najbliższy większy klucz”.\n- Wiele wątków naraz: `ConcurrentHashMap`. `LinkedHashMap` trzeba by zabezpieczyć, a w trybie użycia zmienia ją nawet `get`.' },
    { naglowek: 'Katalog metod: LinkedHashMap (ponad odziedziczonym API HashMap)', nowyNaglowek: 'Co LinkedHashMap ma ponad HashMap', tekst: 'Wszystko z `HashMap` działa tak samo. Dochodzi:\n\n- konstruktor `(pojemność, wypełnienie, true)`: tryb ostatniego użycia,\n- `removeEldestEntry(wpis)`: do nadpisania, decyduje o wyrzuceniu najstarszego.\n\nOd Javy 21 także:\n- `firstEntry()`, `lastEntry()`: podejrzyj brzegi,\n- `pollFirstEntry()`, `pollLastEntry()`: zabierz z brzegu,\n- `putFirst(k, v)`, `putLast(k, v)`: wstaw na brzeg, a istniejący klucz przenieś,\n- `reversed()`: widok od końca,\n- `sequencedKeySet()` i podobne.\n\nW strumieniach użyj `Collectors.toMap(klucz, wartość, łączenie, LinkedHashMap::new)`. Krótsze `toMap` nie obiecuje kolejności.', kod: `LinkedHashMap<String, Integer> m = new LinkedHashMap<>();
m.put("a", 1);
m.put("b", 2);
m.put("c", 3);

System.out.println(m.firstEntry() + " " + m.lastEntry()); // a=1 c=3
System.out.println(m.reversed());                         // {c=3, b=2, a=1}
m.putLast("a", 9);
System.out.println(m);                                    // {b=2, c=3, a=9}
System.out.println(m.pollFirstEntry() + " " + m);         // b=2 {c=3, a=9}` },
    { naglowek: 'Podsumowanie', tekst: '`LinkedHashMap` to `HashMap` z zapamiętaną kolejnością dodania. Z argumentem `true` pilnuje kolejności użycia. Razem z nadpisanym `removeEldestEntry` daje pamięć LRU o stałym rozmiarze. Nie sortuje i nie jest gotowa na wiele wątków.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Dodaj do LinkedHashMap: "Zebra"=1, "Anna"=2, "Marek"=3, "Beata"=4. Wypisz mapę i sprawdź kolejność.', hint: 'Klucze wyjdą tak, jak je dodałeś, a nie alfabetycznie.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new LinkedHashMap<>();
    map.put("Zebra", 1);
    map.put("Anna", 2);
    map.put("Marek", 3);
    map.put("Beata", 4);
    System.out.println(map); // {Zebra=1, Anna=2, Marek=3, Beata=4}
}` },
    2: { prompt: 'Wstaw te same wpisy (zebra, kot, ala, pies, osa z długością słowa) do HashMap i LinkedHashMap. Porównaj wypisane mapy.', hint: 'HashMap układa wpisy według hashCode() klucza.', solution: imp('HashMap', 'LinkedHashMap', 'List', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> hash = new HashMap<>();
    Map<String, Integer> linked = new LinkedHashMap<>();
    for (String w : List.of("zebra", "kot", "ala", "pies", "osa")) {
        hash.put(w, w.length());
        linked.put(w, w.length());
    }
    System.out.println("HashMap:       " + hash);   // kolejność dowolna
    System.out.println("LinkedHashMap: " + linked); // {zebra=5, kot=3, ala=3, pies=4, osa=3}
}` },
    3: { prompt: 'Ceny: chleb 5, mleko 4, masło 9. Wypisz get("mleko"), getOrDefault("ser", 0), containsKey("masło"), a potem usuń chleb i wypisz mapę.', hint: 'Dodawaj przez put(). Map.of(...) nie trzyma kolejności, więc kopia z niej też będzie pomieszana.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> prices = new LinkedHashMap<>();
    prices.put("chleb", 5);
    prices.put("mleko", 4);
    prices.put("masło", 9);
    System.out.println(prices.get("mleko"));          // 4
    System.out.println(prices.getOrDefault("ser", 0)); // 0
    System.out.println(prices.containsKey("masło"));  // true
    prices.remove("chleb");
    System.out.println(prices); // {mleko=4, masło=9}
}` },
    4: { prompt: 'Punkty: Ala 10, Ola 20. Wywołaj putIfAbsent("Ala", 999) i putIfAbsent("Ela", 30). Wypisz mapę. Czemu Ala dalej ma 10?', hint: 'putIfAbsent() wpisuje wartość tylko wtedy, gdy klucza jeszcze nie ma.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> points = new LinkedHashMap<>();
    points.put("Ala", 10);
    points.put("Ola", 20);
    points.putIfAbsent("Ala", 999); // Ala już jest, bez zmian
    points.putIfAbsent("Ela", 30);
    System.out.println(points); // {Ala=10, Ola=20, Ela=30}
}` },
    5: { prompt: 'Stolice: PL Warszawa, DE Berlin, FR Paryż. Wypisz pary "klucz -> wartość" pętlą, a potem osobno same klucze i same wartości.', hint: 'entrySet() daje klucz i wartość naraz.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, String> capitals = new LinkedHashMap<>();
    capitals.put("PL", "Warszawa");
    capitals.put("DE", "Berlin");
    capitals.put("FR", "Paryż");
    for (Map.Entry<String, String> e : capitals.entrySet()) {
        System.out.println(e.getKey() + " -> " + e.getValue());
    }
    System.out.println(capitals.keySet()); // [PL, DE, FR]
    System.out.println(capitals.values()); // [Warszawa, Berlin, Paryż]
}` },
    6: { prompt: 'Wiek: Jan 30, Kasia 25, Piotr 40. Wypisz przez forEach() zdania "Jan ma 30 lat".', hint: 'Lambda dostaje klucz i wartość: (k, v) -> ...', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> ages = new LinkedHashMap<>();
    ages.put("Jan", 30);
    ages.put("Kasia", 25);
    ages.put("Piotr", 40);
    ages.forEach((name, age) -> System.out.println(name + " ma " + age + " lat"));
}` },
    7: { prompt: 'Dodaj 3 wpisy i wypisz size() oraz isEmpty(). Wyczyść mapę, wypisz to samo jeszcze raz i dodaj nowy wpis.', hint: 'Po clear() mapa jest pusta, ale działa dalej.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new LinkedHashMap<>();
    map.put("a", 1);
    map.put("b", 2);
    map.put("c", 3);
    System.out.println(map.size() + " " + map.isEmpty()); // 3 false
    map.clear();
    System.out.println(map.size() + " " + map.isEmpty()); // 0 true
    map.put("nowy", 100);
    System.out.println(map); // {nowy=100}
}` },
    8: { prompt: 'Dodaj do HashMap po kolei: zebra, kot, ala, pies, osa. Zrób z niej LinkedHashMap. Czy odzyskasz kolejność dodawania?', hint: 'Nowa mapa zapamięta kolejność, w jakiej dostała wpisy od HashMap.', solution: imp('ArrayList', 'HashMap', 'LinkedHashMap', 'List', 'Map') + `public static void main(String[] args) {
    List<String> words = List.of("zebra", "kot", "ala", "pies", "osa");
    Map<String, Integer> hash = new HashMap<>();
    for (String w : words) hash.put(w, w.length());
    Map<String, Integer> linked = new LinkedHashMap<>(hash);
    System.out.println(hash);
    System.out.println(linked); // tak samo jak wyżej
    System.out.println(new ArrayList<>(linked.keySet()).equals(words)); // false, kolejność przepadła w HashMap
}` },
    9: { prompt: 'Tablica {"kot","pies","kot","ryba","pies","kot"}. Policz wystąpienia przez merge(). Słowa mają iść w kolejności pojawienia się.', hint: 'merge(słowo, 1, Integer::sum).', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> counts = new LinkedHashMap<>();
    for (String w : new String[]{ "kot", "pies", "kot", "ryba", "pies", "kot" }) {
        counts.merge(w, 1, Integer::sum);
    }
    System.out.println(counts); // {kot=3, pies=2, ryba=1}
}` },
    10: { prompt: 'Do mapy A=1, B=2 dodaj wpis z kluczem null i wartością 99. Wypisz get(null) i całą mapę. Potem spróbuj tego samego w TreeMap.', hint: 'LinkedHashMap przyjmuje jeden klucz null. TreeMap musi porównywać klucze, więc rzuci wyjątek.', solution: imp('LinkedHashMap', 'Map', 'TreeMap') + `public static void main(String[] args) {
    Map<String, Integer> map = new LinkedHashMap<>();
    map.put("A", 1);
    map.put("B", 2);
    map.put(null, 99);
    System.out.println(map.get(null)); // 99
    System.out.println(map);           // {A=1, B=2, null=99}
    try {
        new TreeMap<String, Integer>().put(null, 99);
    } catch (NullPointerException e) {
        System.out.println("TreeMap nie przyjmuje null");
    }
}` },
    11: { prompt: 'Utwórz mapę w trybie ostatniego użycia z A, B, C. Wypisuj klucze po containsKey("A"), po get("A") i po put("B", 5).', hint: 'new LinkedHashMap<>(16, 0.75f, true). containsKey() nie liczy się jako użycie.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new LinkedHashMap<>(16, 0.75f, true);
    map.put("A", 1);
    map.put("B", 2);
    map.put("C", 3);
    map.containsKey("A");
    System.out.println(map.keySet()); // [A, B, C]
    map.get("A");
    System.out.println(map.keySet()); // [B, C, A]
    map.put("B", 5);
    System.out.println(map.keySet()); // [C, A, B]
}` },
    12: { prompt: 'Dwie mapy: zwykła i w trybie użycia. Na obu wykonaj: put A, B, C, get(B), put D. Porównaj kolejność kluczy.', hint: 'Zapisz kroki w metodzie i wywołaj ją dla obu map.', solution: imp('LinkedHashMap', 'Map') + `static void steps(Map<String, Integer> map) {
    map.put("A", 1);
    map.put("B", 2);
    map.put("C", 3);
    map.get("B");
    map.put("D", 4);
    System.out.println(map.keySet());
}

public static void main(String[] args) {
    steps(new LinkedHashMap<>());                // [A, B, C, D]
    steps(new LinkedHashMap<>(16, 0.75f, true)); // [A, C, B, D]
}` },
    13: { prompt: 'Tekst "Ala ma kota, a kot ma Alę. Ala lubi kota!". Policz słowa bez względu na wielkość liter i bez znaków przestankowych, w kolejności pojawienia się.', hint: 'toLowerCase() i split("[^\\\\p{L}]+"), czyli dziel wszędzie tam, gdzie nie ma litery.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    String text = "Ala ma kota, a kot ma Alę. Ala lubi kota!";
    Map<String, Integer> counts = new LinkedHashMap<>();
    for (String w : text.toLowerCase().split("[^\\\\p{L}]+")) counts.merge(w, 1, Integer::sum);
    System.out.println(counts); // {ala=2, ma=2, kota=2, a=1, kot=1, alę=1, lubi=1}
}` },
    14: { prompt: 'Napisz klasę LruCache<K, V>, która dziedziczy po LinkedHashMap, działa w trybie użycia i trzyma najwyżej tyle wpisów, ile podasz w konstruktorze. Do pamięci na 3 wpisy dodaj 4.', hint: 'W konstruktorze super(16, 0.75f, true), a w removeEldestEntry() porównaj size() z limitem.', solution: imp('LinkedHashMap', 'Map') + `static class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LruCache(int capacity) {
        super(16, 0.75f, true);
        this.capacity = capacity;
    }

    @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}

public static void main(String[] args) {
    LruCache<String, Integer> cache = new LruCache<>(3);
    cache.put("a", 1);
    cache.put("b", 2);
    cache.put("c", 3);
    System.out.println(cache); // {a=1, b=2, c=3}
    cache.put("d", 4);
    System.out.println(cache); // {b=2, c=3, d=4}
}` },
    15: { prompt: 'W pamięci LRU na 3 wpisy wykonaj: put P1, P2, P3, get(P1), put P4. Wypisuj klucze po każdym kroku. Który wpis wypadł i dlaczego?', hint: 'Po get(P1) na początku stoi P2.', solution: imp('LinkedHashMap', 'Map') + `static <K, V> Map<K, V> lru(int capacity) {
    return new LinkedHashMap<>(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
            return size() > capacity;
        }
    };
}

public static void main(String[] args) {
    Map<String, Integer> cache = lru(3);
    cache.put("P1", 1);
    cache.put("P2", 2);
    cache.put("P3", 3);
    System.out.println(cache.keySet()); // [P1, P2, P3]
    cache.get("P1");
    System.out.println(cache.keySet()); // [P2, P3, P1]
    cache.put("P4", 4);
    System.out.println(cache.keySet()); // [P3, P1, P4], wypadł P2, bo najdłużej nikt go nie użył
}` },
    16: { prompt: 'Pamiętaj 5 ostatnio oglądanych produktów i liczbę obejrzeń. Kolejno: laptop, mysz, klawiatura, monitor, słuchawki, laptop, kabel, mysz. Wypisz od najnowszego.', hint: 'merge() też jest użyciem, więc przenosi wpis na koniec. Od najnowszego wypisze reversed() z Javy 21. Licznik produktu, który wypadł, zaczyna się od nowa.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    LinkedHashMap<String, Integer> recent = new LinkedHashMap<>(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> eldest) {
            return size() > 5;
        }
    };
    String[] views = { "laptop", "mysz", "klawiatura", "monitor", "słuchawki", "laptop", "kabel", "mysz" };
    for (String product : views) recent.merge(product, 1, Integer::sum);
    System.out.println(recent.reversed()); // {mysz=1, kabel=1, laptop=2, słuchawki=1, monitor=1}
}` },
    17: { prompt: 'Ceny netto w groszach: A 10000, B 20000, C 33333. Zbuduj nową mapę z cenami brutto (VAT 23%), w tej samej kolejności.', hint: 'Licz na liczbach całkowitych: netto * 123, zaokrąglenie i dzielenie przez 100. Dodanie 50 przed dzieleniem zaokrągla do najbliższego grosza.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Long> net = new LinkedHashMap<>();
    net.put("A", 10_000L);
    net.put("B", 20_000L);
    net.put("C", 33_333L);

    Map<String, Long> gross = new LinkedHashMap<>();
    net.forEach((product, price) -> gross.put(product, (price * 123 + 50) / 100));
    System.out.println(gross); // {A=12300, B=24600, C=41000}
}` },
    18: { prompt: 'Imiona {"Celina","Adam","Beata","Anna","Bartek"}. Pogrupuj je według pierwszej litery. Litery mają iść w kolejności pojawienia się.', hint: 'computeIfAbsent(litera, k -> new ArrayList<>()).add(imię).', solution: imp('ArrayList', 'LinkedHashMap', 'List', 'Map') + `public static void main(String[] args) {
    Map<Character, List<String>> groups = new LinkedHashMap<>();
    for (String name : List.of("Celina", "Adam", "Beata", "Anna", "Bartek")) {
        groups.computeIfAbsent(name.charAt(0), k -> new ArrayList<>()).add(name);
    }
    System.out.println(groups); // {C=[Celina], A=[Adam, Anna], B=[Beata, Bartek]}
}` },
    19: { prompt: 'Nadpisz removeEldestEntry() tak, by najstarszy wpis wypadał, gdy jego wartość jest mniejsza niż 2. Dodaj po kolei b=5, a=1, c=5, a potem usuń b i dodaj d=5. Wypisuj mapę po każdym dodaniu.', hint: 'Sprawdzany jest tylko wpis z początku. Dopóki stoi tam b=5, wpis a=1 jest bezpieczny.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> map = new LinkedHashMap<>() {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> eldest) {
            return eldest.getValue() < 2;
        }
    };
    map.put("b", 5);
    System.out.println(map); // {b=5}
    map.put("a", 1);
    System.out.println(map); // {b=5, a=1}, na początku jest b
    map.put("c", 5);
    System.out.println(map); // {b=5, a=1, c=5}
    map.remove("b");
    map.put("d", 5);
    System.out.println(map); // {c=5, d=5}, teraz a było pierwsze i wypadło
}` },
    20: { prompt: 'Mapa A=1, B=2, C=3. Przenieś B na koniec: raz przez remove() i put(), raz przez putLast() z Javy 21. Co zrobi samo put("B", 2)?', hint: 'W zwykłym trybie samo put() zmienia wartość, a nie miejsce.', solution: imp('LinkedHashMap') + `static LinkedHashMap<String, Integer> abc() {
    LinkedHashMap<String, Integer> map = new LinkedHashMap<>();
    map.put("A", 1);
    map.put("B", 2);
    map.put("C", 3);
    return map;
}

public static void main(String[] args) {
    LinkedHashMap<String, Integer> a = abc();
    a.put("B", 2);
    System.out.println(a); // {A=1, B=2, C=3}, bez zmian
    a.remove("B");
    a.put("B", 2);
    System.out.println(a); // {A=1, C=3, B=2}

    LinkedHashMap<String, Integer> b = abc();
    b.putLast("B", 2);
    System.out.println(b); // {A=1, C=3, B=2}
}` },
    21: { prompt: 'Napisz LruCache<K, V>, która ma LinkedHashMap jako prywatne pole. Udostępnij tylko put(), get() i size(). Sprawdź na pojemności 3: put a, b, c, get(a), put d, get(b).', hint: 'Dzięki prywatnemu polu nikt z zewnątrz nie usunie wpisów z pominięciem twoich metod.', solution: imp('LinkedHashMap', 'Map') + `static class LruCache<K, V> {
    private final Map<K, V> map;

    LruCache(int capacity) {
        map = new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
                return size() > capacity;
            }
        };
    }

    void put(K key, V value) { map.put(key, value); }
    V get(K key) { return map.get(key); }
    int size() { return map.size(); }
    @Override public String toString() { return map.toString(); }
}

public static void main(String[] args) {
    LruCache<String, Integer> cache = new LruCache<>(3);
    cache.put("a", 1);
    cache.put("b", 2);
    cache.put("c", 3);
    cache.get("a");
    cache.put("d", 4);
    System.out.println(cache);          // {c=3, a=1, d=4}
    System.out.println(cache.get("b")); // null, już wypadło
}` },
    22: { prompt: 'Napisz pamięć na 3 wpisy, z której wypada najrzadziej używany (LFU). Przy remisie niech wypadnie ten najdawniej używany. Właśnie dodany wpis nie może wypaść od razu. Sprawdź: put a, b, c, dwa razy get(a), get(b), put d.', hint: 'Liczniki trzymaj w drugiej mapie. Zrób miejsce przed dodaniem nowego klucza. Tryb użycia sprawia, że przy remisie min() trafi najpierw na najdawniej używany.', solution: imp('Comparator', 'HashMap', 'LinkedHashMap', 'Map') + `static class LfuCache {
    private final Map<String, String> data = new LinkedHashMap<>(16, 0.75f, true);
    private final Map<String, Integer> uses = new HashMap<>();
    private final int capacity;

    LfuCache(int capacity) { this.capacity = capacity; }

    void put(String key, String value) {
        if (!data.containsKey(key) && data.size() == capacity) {
            String rarest = data.keySet().stream().min(Comparator.comparing(uses::get)).orElseThrow();
            data.remove(rarest);
            uses.remove(rarest);
        }
        data.put(key, value);
        uses.merge(key, 1, Integer::sum);
    }

    String get(String key) {
        if (data.containsKey(key)) uses.merge(key, 1, Integer::sum);
        return data.get(key);
    }

    @Override public String toString() { return data.keySet() + " " + uses; }
}

public static void main(String[] args) {
    LfuCache cache = new LfuCache(3);
    cache.put("a", "A");
    cache.put("b", "B");
    cache.put("c", "C");
    cache.get("a");
    cache.get("a");
    cache.get("b");
    cache.put("d", "D"); // c użyto tylko raz, więc wypada
    System.out.println(cache); // [a, b, d] {a=3, b=2, d=1}
}` },
    23: { prompt: 'Napisz SessionTracker: touch(user, czas) zapisuje ostatnią aktywność i przenosi użytkownika na koniec, a expireBefore(czas) usuwa sesje starsze niż podany czas. Czas podawaj jako liczbę. Sprawdź na u1 (10), u2 (20), u3 (30), u1 (40) i expireBefore(25).', hint: 'Najstarsze stoją na początku, więc wystarczy usuwać z przodu, dopóki są za stare. pollFirstEntry() jest od Javy 21.', solution: imp('LinkedHashMap') + `static class SessionTracker {
    private final LinkedHashMap<String, Long> sessions = new LinkedHashMap<>(16, 0.75f, true);

    void touch(String user, long time) { sessions.put(user, time); }

    void expireBefore(long time) {
        while (!sessions.isEmpty() && sessions.firstEntry().getValue() < time) {
            sessions.pollFirstEntry();
        }
    }

    @Override public String toString() { return sessions.toString(); }
}

public static void main(String[] args) {
    SessionTracker tracker = new SessionTracker();
    tracker.touch("u1", 10);
    tracker.touch("u2", 20);
    tracker.touch("u3", 30);
    tracker.touch("u1", 40);
    System.out.println(tracker); // {u2=20, u3=30, u1=40}
    tracker.expireBefore(25);
    System.out.println(tracker); // {u3=30, u1=40}
}` },
    24: { prompt: 'Pamięć LRU mieści 4 strony. Przychodzą żądania 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5. Policz trafienia i pudła, czyli żądania stron, których nie było w pamięci.', hint: 'Jeśli get() zwróci null, to pudło i trzeba stronę dodać.', solution: imp('LinkedHashMap', 'Map') + `public static void main(String[] args) {
    Map<Integer, String> pages = new LinkedHashMap<>(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<Integer, String> eldest) {
            return size() > 4;
        }
    };
    int hits = 0, misses = 0;
    for (int page : new int[]{ 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 }) {
        if (pages.get(page) != null) {
            hits++;
        } else {
            misses++;
            pages.put(page, "treść " + page);
        }
    }
    System.out.println("Trafienia: " + hits + ", pudła: " + misses); // Trafienia: 4, pudła: 8
}` },
    25: { prompt: 'Rekord Order(client, category, amount): Kowalski elektronika 500, Nowak książki 40, Kowalski książki 60, Nowak elektronika 300, Kowalski książki 25. Policz sumy: klient, a w nim kategoria. Kolejność według pojawienia się.', hint: 'computeIfAbsent() tworzy mapę klienta, a merge() dodaje kwotę do kategorii.', solution: imp('LinkedHashMap', 'List', 'Map') + `record Order(String client, String category, int amount) { }

public static void main(String[] args) {
    List<Order> orders = List.of(
        new Order("Kowalski", "elektronika", 500), new Order("Nowak", "książki", 40),
        new Order("Kowalski", "książki", 60), new Order("Nowak", "elektronika", 300),
        new Order("Kowalski", "książki", 25));

    Map<String, Map<String, Integer>> sums = new LinkedHashMap<>();
    for (Order o : orders) {
        sums.computeIfAbsent(o.client(), k -> new LinkedHashMap<>())
            .merge(o.category(), o.amount(), Integer::sum);
    }
    System.out.println(sums); // {Kowalski={elektronika=500, książki=85}, Nowak={książki=40, elektronika=300}}
}` },
    26: { prompt: 'Dwie pamięci na 3 wpisy: jedna w trybie użycia (LRU), druga w kolejności dodania (FIFO). Na obu: put a, b, c, get(a), put d. Co wypadło z każdej?', hint: 'Różni je tylko trzeci argument konstruktora.', solution: imp('LinkedHashMap', 'Map') + `static Map<String, Integer> cache(boolean accessOrder) {
    return new LinkedHashMap<>(16, 0.75f, accessOrder) {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> eldest) {
            return size() > 3;
        }
    };
}

static void steps(String name, Map<String, Integer> cache) {
    cache.put("a", 1);
    cache.put("b", 2);
    cache.put("c", 3);
    cache.get("a");
    cache.put("d", 4);
    System.out.println(name + " " + cache.keySet());
}

public static void main(String[] args) {
    steps("LRU ", cache(true));  // [c, a, d], wypadło b
    steps("FIFO", cache(false)); // [b, c, d], wypadło a, choć było używane
}` },
    27: { prompt: 'Udawaj wolne obliczenie: slowSquare(n) wypisuje "liczę n" i zwraca n * n. Zapamiętuj 2 ostatnio używane wyniki. Wywołaj dla 5, 3, 5, 7, 3. Które wyniki trzeba było liczyć ponownie?', hint: 'Najpierw get(). Przy null policz i zapisz.', solution: imp('LinkedHashMap', 'Map') + `static final Map<Integer, Integer> MEMO = new LinkedHashMap<>(16, 0.75f, true) {
    @Override protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
        return size() > 2;
    }
};

static int slowSquare(int n) {
    System.out.println("liczę " + n);
    return n * n;
}

static int square(int n) {
    Integer known = MEMO.get(n);
    if (known != null) return known;
    int result = slowSquare(n);
    MEMO.put(n, result);
    return result;
}

public static void main(String[] args) {
    for (int n : new int[]{ 5, 3, 5, 7, 3 }) {
        System.out.println(n + " -> " + square(n) + " " + MEMO.keySet());
    }
    // 3 liczone dwa razy: wypadło, gdy przyszło 7, bo 5 było użyte później
}` },
    28: { prompt: 'Rekord Transaction(account, amount): K2 50, K1 100, K2 30, K1 200. Pogrupuj transakcje według konta w kolejności pojawienia się: raz pętlą, raz strumieniem.', hint: 'W strumieniu: groupingBy(Transaction::account, LinkedHashMap::new, Collectors.toList()).', solution: imp('ArrayList', 'LinkedHashMap', 'List', 'Map', 'stream.Collectors') + `record Transaction(String account, int amount) { }

public static void main(String[] args) {
    List<Transaction> all = List.of(new Transaction("K2", 50), new Transaction("K1", 100),
        new Transaction("K2", 30), new Transaction("K1", 200));

    Map<String, List<Transaction>> a = new LinkedHashMap<>();
    for (Transaction t : all) a.computeIfAbsent(t.account(), k -> new ArrayList<>()).add(t);

    Map<String, List<Transaction>> b = all.stream()
        .collect(Collectors.groupingBy(Transaction::account, LinkedHashMap::new, Collectors.toList()));

    System.out.println(a.keySet() + " " + b.keySet()); // [K2, K1] [K2, K1]
    System.out.println(a.equals(b));                   // true
}` },
    29: { prompt: 'Graf: 1-2, 1-3, 2-4. Idź wszerz od 1 i zapisz w LinkedHashMap odległość każdego miejsca od startu, w kolejności odwiedzania.', hint: 'putIfAbsent() zwraca null, gdy klucza jeszcze nie było, czyli przy pierwszej wizycie.', solution: imp('ArrayDeque', 'LinkedHashMap', 'List', 'Map', 'Queue') + `static Map<Integer, Integer> distances(Map<Integer, List<Integer>> graph, int start) {
    Map<Integer, Integer> result = new LinkedHashMap<>();
    Queue<Integer> queue = new ArrayDeque<>();
    result.put(start, 0);
    queue.add(start);
    while (!queue.isEmpty()) {
        int node = queue.poll();
        for (int next : graph.getOrDefault(node, List.of())) {
            if (result.putIfAbsent(next, result.get(node) + 1) == null) queue.add(next);
        }
    }
    return result;
}

public static void main(String[] args) {
    Map<Integer, List<Integer>> graph = Map.of(
        1, List.of(2, 3), 2, List.of(1, 4), 3, List.of(1), 4, List.of(2));
    System.out.println(distances(graph, 1)); // {1=0, 2=1, 3=1, 4=2}
}` },
    30: { prompt: 'Pamięć LRU na 3 wpisy ma zapisywać do listy każdy wyrzucony klucz. Wykonaj: put a, b, c, get(a), put d, put e, get(d), put f, put g. Wypisz pamięć i listę.', hint: 'W removeEldestEntry() dopisz klucz do listy, zanim zwrócisz true.', solution: imp('ArrayList', 'LinkedHashMap', 'List', 'Map') + `public static void main(String[] args) {
    List<String> removed = new ArrayList<>();
    Map<String, Integer> cache = new LinkedHashMap<>(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> eldest) {
            boolean tooMany = size() > 3;
            if (tooMany) removed.add(eldest.getKey());
            return tooMany;
        }
    };
    cache.put("a", 1);
    cache.put("b", 2);
    cache.put("c", 3);
    cache.get("a");
    cache.put("d", 4);
    cache.put("e", 5);
    cache.get("d");
    cache.put("f", 6);
    cache.put("g", 7);
    System.out.println(cache.keySet()); // [d, f, g]
    System.out.println(removed);        // [b, c, a, e]
}` },
  },
  quiz: {
    1: Q('D', 'Skąd LinkedHashMap zna kolejność wpisów?', ['Sortuje klucze przy odczycie', 'Trzyma klucze w tablicy', 'Zapisuje godzinę dodania', 'Każdy wpis zna poprzedni i następny'], 'Poza tym działa jak HashMap: wpis znajduje po hashCode() klucza.'),
    2: Q('A', 'Dodajesz Olę, Adama, Zosię. Jak przejdzie po nich zwykła LinkedHashMap?', ['Ola, Adam, Zosia', 'Adam, Ola, Zosia', 'Zosia, Adam, Ola', 'Nie wiadomo'], 'Dokładnie tak, jak dodałeś. Alfabetycznie poszłaby TreeMap.'),
    3: Q('C', 'new LinkedHashMap<>(16, 0.75f, true). Co zmienia true?', ['Sortuje klucze', 'Blokuje null', 'Układa według ostatniego użycia', 'Pozwala na powtórki kluczy'], 'Bez tego argumentu, albo z false, obowiązuje kolejność dodania.'),
    4: Q('D', 'Mapa ma milion wpisów. Jak długo trwa get()?', ['Milion kroków', 'Około 20 kroków', 'Tyle co przejście pół mapy', 'Prawie tyle co w małej'], 'Klucz jest szukany przez hashCode(), a nie po kolei. Około 20 porównań potrzebuje TreeMap.'),
    5: Q('A', 'Ile kluczy null przyjmie LinkedHashMap?', ['Jeden', 'Zero', 'Dowolnie wiele', 'Dwa'], 'Klucze się nie powtarzają, więc drugie put(null, x) tylko podmieni wartość.'),
    6: Q('B', 'A ile kluczy null przyjmie zwykła TreeMap<String, Integer>?', ['Jeden', 'Zero, rzuci wyjątek', 'Dowolnie wiele', 'Dwa'], 'Musi porównać klucze ze sobą, a null nie ma compareTo().'),
    7: Q('D', 'Dlaczego nie używać zawsze TreeMap, skoro też ma stałą kolejność?', ['Nie ma get()', 'Gubi wpisy', 'Nie przyjmuje napisów', 'Jest wolniejsza i zmienia kolejność na sortowaną'], 'Każde get() i put() to kilka lub kilkanaście porównań kluczy.'),
    8: Q('B', 'Zamieniasz HashMap na LinkedHashMap w mapie z milionem wpisów. Co wzrośnie?', ['Czas get() tysiąc razy', 'Zużycie pamięci', 'Liczba wpisów', 'Nic'], 'Każdy wpis dostaje dwa dodatkowe wskaźniki.'),
    9: Q('A', 'Znasz HashMap. Co trzeba umieć nowego, żeby dodać i odczytać wpis?', ['Nic, metody są te same', 'Metodę add()', 'Numer miejsca', 'Tworzenie wpisu Entry'], 'put, get, remove, merge i reszta są odziedziczone. Zmienia się tylko kolejność przechodzenia.'),
    10: Q('C', 'Program pada na mapa.put(null, 1). Jaka to mapa?', ['HashMap', 'LinkedHashMap', 'TreeMap', 'Każda z nich'], 'Dwie pierwsze przyjmują jeden klucz null. ConcurrentHashMap także by go odrzuciła.'),
    11: Q('B', 'Co wypisze:', ['{Ania=88, Ola=95}', '{Ola=95, Ania=88}', '[Ola, Ania]', '{95=Ola, 88=Ania}'], 'Ola weszła pierwsza. Alfabet nie ma tu znaczenia.', M('', 'Map<String, Integer> m = new LinkedHashMap<>();\nm.put("Ola", 95);\nm.put("Ania", 88);\nSystem.out.println(m);')),
    12: Q('D', 'Co wypisze:', ['{b=2, a=9}', '{a=9, b=2}', '{b=2, a=1}', '{a=1, b=2}'], 'Klucz a już jest, więc putIfAbsent() nie zmienia wartości ani miejsca.', M('', 'Map<String, Integer> m = new LinkedHashMap<>();\nm.put("a", 1);\nm.put("b", 2);\nm.putIfAbsent("a", 9);\nSystem.out.println(m);')),
    13: Q('D', 'Usuwasz środkowy wpis z a, b, c. Co z resztą?', ['Zamieni się miejscami', 'Zostanie wymieszana', 'c trafi na początek', 'Zostanie a, c'], 'Sąsiedzi usuniętego wpisu łączą się ze sobą.'),
    14: Q('C', 'Ustawienia były w HashMap. Chcesz je wypisać w kolejności dodania. Co zrobisz?', ['new LinkedHashMap<>(hashMap)', 'new TreeMap<>(hashMap)', 'Od początku dodawać do LinkedHashMap', 'hashMap.sort()'], 'HashMap kolejności nie zapisała, więc żadna kopia jej nie przywróci.'),
    15: Q('C', 'Liczysz słowa przez merge() i chcesz ich kolejność z tekstu. Co zmienisz w kodzie z HashMap?', ['Dodasz sortowanie', 'Zamienisz merge() na put()', 'Tylko new HashMap na new LinkedHashMap', 'Dodasz drugą mapę'], 'Metoda działa tak samo, a słowa zostaną tak, jak się pojawiały.'),
    16: Q('A', 'Zmienna ma typ HashMap<K, V>. Czy wstawisz do niej LinkedHashMap?', ['Tak, bo dziedziczy po HashMap', 'Nie, to różne typy', 'Tylko pustą', 'Tylko po skopiowaniu'], 'Zwykle lepiej zadeklarować Map<K, V>, bo wtedy pasuje też TreeMap.'),
    17: Q('A', 'Co wypisze:', ['[b, a] [1, 2]', '[a, b] [2, 1]', '[b, a] [2, 1]', '[a, b] [1, 2]'], 'Klucze i wartości idą w tej samej kolejności, w jakiej dodano wpisy.', M('', 'Map<String, Integer> m = new LinkedHashMap<>();\nm.put("b", 1);\nm.put("a", 2);\nSystem.out.println(m.keySet() + " " + m.values());')),
    18: Q('B', 'Map<String, String> m = new LinkedHashMap<>(); Czy to poprawne?', ['Nie, trzeba podać rozmiar', 'Tak', 'Nie, brakuje true', 'Nie, typy muszą być po obu stronach'], 'Rozmiar i tryb podajesz tylko wtedy, gdy chcesz je zmienić.'),
    19: Q('C', 'Metoda zwraca LinkedHashMap, ale w podpisie ma Map. Czego nie zawoła odbiorca?', ['get()', 'forEach()', 'firstEntry()', 'merge()'], 'Typ Map nie zna metod dla początku i końca. Ma je SequencedMap od Javy 21.'),
    20: Q('C', 'Co wypisze:', ['b c a', 'a b c', 'wyjątek', 'c b a'], 'W trybie użycia get() przestawia wpisy, a pętla nie znosi zmian w trakcie. Idź po entrySet().', M('', 'Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);\nm.put("a", 1);\nm.put("b", 2);\nm.put("c", 3);\ntry {\n    for (String k : m.keySet()) m.get(k);\n    System.out.println(String.join(" ", m.keySet()));\n} catch (ConcurrentModificationException e) {\n    System.out.println("wyjątek");\n}')),
    21: Q('A', 'Jak włączyć kolejność ostatniego użycia?', ['Trzecim argumentem konstruktora', 'Metodą setAccessOrder(true)', 'Przez removeEldestEntry()', 'Komparatorem'], 'Później trybu już nie zmienisz. Musisz go wybrać przy tworzeniu.'),
    22: Q('C', 'Co wypisze:', ['[a, b, c]', '[c, b, a]', '[b, c, a]', '[a, c, b]'], 'Odczyt a liczy się jako użycie, więc a przechodzi na koniec.', M('', 'Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);\nm.put("a", 1);\nm.put("b", 2);\nm.put("c", 3);\nm.get("a");\nSystem.out.println(m.keySet());')),
    23: Q('D', 'Mapa jest w trybie użycia. Co stoi na początku?', ['Ostatnio dodany wpis', 'Najmniejszy klucz', 'Najczęściej używany', 'Najdawniej używany'], 'Dlatego przy braku miejsca wyrzuca się wpis z początku.'),
    24: Q('A', 'Co wypisze:', ['{b=2, a=5}', '{a=5, b=2}', '{b=2, a=1}', '{a=1, b=2}'], 'W trybie użycia zapis do istniejącego klucza też przenosi go na koniec.', M('', 'Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);\nm.put("a", 1);\nm.put("b", 2);\nm.put("a", 5);\nSystem.out.println(m);')),
    25: Q('C', 'Dodajesz zupełnie nowy klucz. W którym trybie trafi na koniec?', ['Tylko w zwykłym', 'Tylko w trybie użycia', 'W obu', 'W żadnym'], 'Tryby różnią się dopiero przy kluczach, które już są w mapie.'),
    26: Q('C', 'Kto wywołuje removeEldestEntry()?', ['Ty, po każdym put()', 'Osobny wątek co sekundę', 'Sama mapa', 'Nikt'], 'Ty tylko odpowiadasz na pytanie, czy najstarszy wpis ma wypaść.'),
    27: Q('B', 'Kiedy mapa pyta, czy wyrzucić najstarszy wpis?', ['Przed dodaniem nowego', 'Po dodaniu nowego klucza', 'Przy każdym get()', 'Gdy skończy się pamięć'], 'Dlatego warunek pisze się size() > limit: nowy wpis jest już policzony.'),
    28: Q('A', 'Zapomniałeś nadpisać removeEldestEntry(). Co się stanie z pamięcią podręczną?', ['Będzie rosła bez końca', 'Zostanie na 16 wpisach', 'Nie przyjmie wpisów', 'Wyrzuci wszystko'], 'Domyślna wersja zawsze odpowiada false. Liczba 16 w konstruktorze to nie limit.'),
    29: Q('C', 'return size() > 100; Ile wpisów zostanie najwyżej po dodaniu?', ['99', '101', '100', 'Bez limitu'], 'Sto pierwszy na chwilę wchodzi i od razu wypycha najstarszy.'),
    30: Q('B', 'Chcesz limitu rozmiaru w LinkedHashSet. Czy nadpiszesz tam removeEldestEntry()?', ['Tak, tak samo', 'Nie, zbiór jej nie ma', 'Tak, ale tylko dla napisów', 'Nie, bo zbiór ma stały limit'], 'Trzeba sprawdzać size() samemu albo zbudować zbiór na mapie: Collections.newSetFromMap(mapa).'),
    31: Q('B', 'Co wypada z pamięci LRU?', ['Najstarszy wiekiem', 'Najdawniej używany', 'Największy', 'Najrzadziej używany'], 'Skrót od least recently used. Najrzadziej używany wypada z LFU.'),
    32: Q('D', 'Jakie dwie cechy LinkedHashMap pozwalają zrobić z niej LRU?', ['Sortowanie i null', 'Mały rozmiar i strumienie', 'Wątki i blokady', 'Tryb użycia i pytanie o najstarszy wpis'], 'Pierwsza ustawia kolejność, druga pilnuje limitu.'),
    33: Q('A', 'Co wypisze:', ['[a, c]', '[b, c]', '[a, b]', '[a, b, c]'], 'Po get("a") najdawniej używane jest b i to ono wypada.', M(LIMIT('true'), 'Pamiec p = new Pamiec();\np.put("a", 1);\np.put("b", 2);\np.get("a");\np.put("c", 3);\nSystem.out.println(p.keySet());')),
    34: Q('D', 'Ten sam program, ale z false zamiast true. Co wypisze:', ['[a, c]', '[a, b]', '[a, b, c]', '[b, c]'], 'Odczyt niczego nie przestawia, więc wypada a, bo weszło pierwsze.', M(LIMIT('false'), 'Pamiec p = new Pamiec();\np.put("a", 1);\np.put("b", 2);\np.get("a");\np.put("c", 3);\nSystem.out.println(p.keySet());')),
    35: Q('B', 'Ile kodu wymaga prosta pamięć LRU w Javie?', ['Kilkaset linii i własna lista', 'Podklasa LinkedHashMap z jedną metodą', 'Tylko new LRUMap()', 'Osobna biblioteka'], 'Klasy LRUMap w samej Javie nie ma, ale wystarczy nadpisać removeEldestEntry().'),
    36: Q('B', 'Klasa Cache dziedziczy po LinkedHashMap. Jaki to ma minus?', ['Nie da się dodać wpisu', 'Każdy może wołać clear() i remove()', 'Traci kolejność', 'Nie ma get()'], 'Trzymając mapę w prywatnym polu, sam wybierasz, co widać na zewnątrz.'),
    37: Q('A', 'Chcesz wiedzieć, co wypada z pamięci. Gdzie to zapisać?', ['W removeEldestEntry(), przed return true', 'W get()', 'W konstruktorze', 'Nie da się'], 'Dostajesz tam cały wpis, więc możesz zapisać i klucz, i wartość.'),
    38: Q('C', 'Które zadanie najlepiej pasuje do LRU?', ['Lista płac', 'Kolejka do lekarza', 'Zdjęcia, które użytkownik ostatnio oglądał', 'Tabliczka mnożenia'], 'Do niedawno używanych rzeczy często się wraca, a całość nie mieści się w pamięci.'),
    39: Q('C', 'Pudło w pamięci podręcznej to...', ['Wpis z wartością 0', 'Uszkodzony wpis', 'Pytanie o coś, czego w niej nie ma', 'Wyrzucenie wpisu'], 'Trzeba wtedy sięgnąć do wolnego źródła. Im mniej pudeł, tym lepiej działa pamięć.'),
    40: Q('A', 'Pamięć ma wyrzucać najrzadziej używane, a nie najdawniej. Czego brakuje w LinkedHashMap?', ['Licznika użyć', 'Kolejności', 'Kluczy', 'Limitu'], 'To LFU. Kolejność mówi, kiedy użyto wpisu ostatnio, ale nie ile razy.'),
    41: Q('A', 'Kosztowna funkcja jest wołana ciągle z tymi samymi danymi. Co zrobić?', ['Pamiętać ostatnie wyniki w mapie LRU', 'Wołać ją rzadziej losowo', 'Sortować dane', 'Dodać drugi wątek'], 'Najpierw get(). Gdy wyniku nie ma, policz i zapisz.'),
    42: Q('C', 'Klient → kategoria → suma. Kolejność ma zostać na obu poziomach. Co wpiszesz w computeIfAbsent()?', ['k -> new HashMap<>()', 'k -> null', 'k -> new LinkedHashMap<>()', 'k -> new TreeMap<>()'], 'Zewnętrzna mapa pilnuje tylko klientów. Wewnętrzna musi pilnować kategorii sama.'),
    43: Q('B', 'Strumień z groupingBy(T::konto) miesza kolejność kont. Jak to naprawić?', ['Dodać sorted() na końcu', 'groupingBy(T::konto, LinkedHashMap::new, toList())', 'groupingBy(LinkedHashMap)', 'Dodać distinct()'], 'Drugi argument mówi, jaką mapę zbudować. Bez niego dostajesz zwykłą mapę bez obietnicy kolejności.'),
    44: Q('D', 'Idziesz przez graf wszerz i zapisujesz miejsce → odległość. Co jeszcze widać w LinkedHashMap?', ['Najkrótszą drogę', 'Liczbę ulic', 'Miejsca nieodwiedzone', 'Kolejność odwiedzania'], 'Jedna mapa zastępuje zbiór odwiedzonych, listę i odległości.'),
    45: Q('B', 'Grupujesz imiona Celina, Adam, Cezary po literze. Jakie klucze po kolei ma LinkedHashMap?', ['A, C', 'C, A', 'C, A, C', 'C, C, A'], 'Klucz powstaje przy pierwszym imieniu z daną literą. Cezary trafia do istniejącej grupy.'),
    46: Q('C', 'Z mapy cen netto robisz mapę cen brutto w pętli. Kiedy kolejność produktów zostanie?', ['Zawsze', 'Nigdy', 'Gdy obie mapy ją pamiętają', 'Gdy ceny są rosnące'], 'Wystarczy, że wynik trafi do HashMap, i kolejność przepada.'),
    47: Q('D', 'Co wypisze:', ['{b=2, a=100}', '{a=1, b=2}', '{b=2, a=1}', '{a=100, b=2}'], 'W zwykłym trybie zmienia się wartość, a miejsce zostaje.', M('', 'Map<String, Integer> m = new LinkedHashMap<>();\nm.put("a", 1);\nm.put("b", 2);\nm.put("a", 100);\nSystem.out.println(m);')),
    48: Q('B', 'Ta sama lista odczytów na LRU i na FIFO. Kiedy obie wyrzucą to samo?', ['Zawsze', 'Gdy nikt nie wraca do starych wpisów', 'Gdy limit jest równy 10', 'Nigdy'], 'Bez powrotów kolejność użycia jest taka sama jak kolejność dodania.'),
    49: Q('B', 'Wynik był w pamięci LRU, a mimo to liczysz go drugi raz. Czemu?', ['Mapa się zepsuła', 'Zdążył wypaść', 'get() liczy od nowa', 'Klucz się powtórzył'], 'Przyszło tyle innych wyników, że zabrakło miejsca. Wynik dalej jest dobry, tylko wolniejszy.'),
    50: Q('C', 'Czemu pamięć wyników ma mieć limit, skoro więcej wyników to mniej liczenia?', ['Bo mapa ma stały rozmiar', 'Bo wyniki się psują', 'Bo zapełni pamięć programu', 'Bo get() by zwolnił'], 'Serwer działa miesiącami. Bez limitu mapa rośnie, aż program padnie.'),
    51: Q('C', 'Co wypisze:', ['{A=1, B=2, C=3}', '{B=2, A=1, C=3}', '{A=1, C=3, B=2}', '{A=1, C=3}'], 'Po usunięciu B wraca jako nowy wpis, czyli na koniec.', M('', 'Map<String, Integer> m = new LinkedHashMap<>();\nm.put("A", 1);\nm.put("B", 2);\nm.put("C", 3);\nm.remove("B");\nm.put("B", 2);\nSystem.out.println(m);')),
    52: Q('B', 'Dwie mapy mają te same pary w innej kolejności. Co da equals()?', ['false', 'true', 'Wyjątek', 'Zależy od klasy mapy'], 'Porównywane są tylko pary klucz i wartość. HashMap też może być równa LinkedHashMap.'),
    53: Q('B', 'Klucz to obiekt, którego pole zmieniasz po dodaniu, a hashCode() z niego korzysta. Co grozi?', ['Wpis przejdzie na koniec', 'get() go nie znajdzie', 'Klucz się powieli', 'Nic'], 'Pętla dalej go pokaże, ale szukanie trafi w złe miejsce. Kluczem niech będzie coś niezmiennego.'),
    54: Q('A', 'Dwa wątki tylko czytają mapę w trybie użycia przez get(). Czy to bezpieczne?', ['Nie, get() też ją zmienia', 'Tak, czytanie zawsze jest bezpieczne', 'Tak, gdy klucze są różne', 'Tak, bo mapa ma blokadę'], 'Każdy odczyt przestawia wpisy. Zabezpiecz także odczyty albo weź gotową pamięć podręczną.'),
    55: Q('C', 'Co wypisze:', ['3', '2', '1', '0'], 'Pytanie o najstarszy wpis pada tylko po dodaniu nowego klucza. Dwie zmiany wartości go nie wywołują.', M('class Licznik extends LinkedHashMap<String, Integer> {\n    int pytania = 0;\n    protected boolean removeEldestEntry(Map.Entry<String, Integer> e) {\n        pytania++;\n        return false;\n    }\n}', 'Licznik m = new Licznik();\nm.put("a", 1);\nm.put("a", 2);\nm.put("a", 3);\nSystem.out.println(m.pytania);')),
    56: Q('B', 'Dlaczego nie napiszesz mapa.removeEldestEntry(wpis) w zwykłym kodzie?', ['Bo metoda nie istnieje', 'Bo jest protected', 'Bo jest prywatna', 'Bo zwraca false'], 'Jest dla podklas, które ją nadpisują. Woła ją sama mapa.'),
    57: Q('A', 'new LinkedHashMap<>(16, 0.75f, true) { ... }. Co oznaczają klamry po nawiasie?', ['Podklasę bez nazwy', 'Zawartość mapy', 'Blok, który się wykona raz', 'Lambdę'], 'W środku nadpisujesz removeEldestEntry() bez pisania osobnej klasy.'),
    58: Q('C', 'Czy zamiast klamer można podać lambdę e -> size() > 100?', ['Tak, zawsze', 'Tak, od Javy 21', 'Nie, LinkedHashMap to klasa', 'Nie, bo size() jest prywatne'], 'Lambda zastępuje interfejs z jedną metodą, a tu trzeba nadpisać metodę klasy.'),
    59: Q('A', 'W pamięci FIFO wpis „a” jest czytany sto razy na minutę. Czy to go ochroni?', ['Nie, wypadnie w swojej kolejce', 'Tak, zostanie na zawsze', 'Tak, przez minutę', 'Tak, bo ma licznik'], 'Liczy się tylko, kto wszedł pierwszy. Popularne wpisy ochroni LRU.'),
    60: Q('C', 'Dwie LinkedHashMap są równe według equals(), ale mają inną kolejność. A ich hashCode()?', ['Są różne', 'Zależą od kolejności', 'Są równe', 'Nie istnieją'], 'Równe obiekty muszą mieć równy hashCode(), więc kolejność nie może na niego wpływać.'),
    61: Q('D', 'Która mapa pamięta, który wpis był ostatnio czytany?', ['HashMap', 'TreeMap', 'ConcurrentHashMap', 'LinkedHashMap z true'], 'Pozostałe nie zapisują, kiedy ktoś z nich czytał.'),
    62: Q('C', 'Czemu TreeMap nie nadaje się na LRU?', ['Nie ma remove()', 'Ma za mało miejsca', 'Układa według klucza, a nie użycia', 'Nie przyjmuje obiektów'], 'Pierwszy wpis to najmniejszy klucz, choćby był używany przed sekundą.'),
    63: Q('B', 'Kolega robi LRU na HashMap i usuwa keySet().iterator().next(). Co naprawdę usuwa?', ['Najdawniej używany', 'Przypadkowy wpis', 'Ostatnio dodany', 'Najmniejszy'], '„Pierwszy” w HashMap zależy od hashCode(), a nie od czasu.'),
    64: Q('C', 'Serwer obsługuje wiele żądań naraz i potrzebuje pamięci podręcznej. Co jest rozsądne?', ['Zwykła LinkedHashMap', 'Osobna mapa bez limitu', 'Gotowa biblioteka, np. Caffeine', 'TreeMap'], 'Mapa w synchronizedMap() też zadziała, ale wszystkie wątki będą czekać na siebie.'),
    65: Q('A', 'Wpisy mają wygasać po 10 minutach. Czy LinkedHashMap to zrobi?', ['Nie sama, musisz pilnować czasu', 'Tak, przez trzeci argument', 'Tak, wygasają po 16 minutach', 'Tak, w trybie użycia'], 'Zna tylko kolejność. Czas trzeba zapisać w wartości i sprawdzać, a Caffeine ma to gotowe.'),
    66: Q('B', 'Czy podając własny komparator, da się włożyć null jako klucz do TreeMap?', ['Nie, nigdy', 'Tak, np. z nullsFirst', 'Tak, komparator nie jest potrzebny', 'Tak, ale tylko dwa'], 'Comparator.nullsFirst(...) wie, gdzie postawić null. Bez niego poleci wyjątek.'),
    67: Q('D', 'Mapa numer klienta → klient, tylko do szukania. Co wybrać?', ['TreeMap', 'LinkedHashMap', 'Listę wpisów', 'HashMap'], 'Nikt nie zobaczy kolejności, więc nie ma po co za nią płacić.'),
    68: Q('D', 'mapa.entrySet().stream() na LinkedHashMap. W jakiej kolejności płyną wpisy?', ['Rosnąco po kluczu', 'Rosnąco po wartości', 'Dowolnie', 'Tak jak w mapie'], 'Kolejność psuje dopiero zebranie wyniku do mapy, która jej nie pamięta.'),
    69: Q('A', 'Co wypisze:', ['{b=1, a=2}', '{a=2, b=1}', '{a=1, b=2}', '{b=2, a=1}'], 'Wpisy posortowano po wartości, a LinkedHashMap zapamiętała tę kolejność.', M('', 'Map<String, Integer> wynik = Map.of("a", 2, "b", 1).entrySet().stream()\n        .sorted(Map.Entry.comparingByValue())\n        .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue,\n                (x, y) -> x, LinkedHashMap::new));\nSystem.out.println(wynik);')),
    70: Q('D', 'Posortowałeś strumień i zebrałeś przez toMap(k, v). Wynik jest pomieszany. Dlaczego?', ['sorted() nie zadziałał', 'Klucze się powtórzyły', 'toMap() odwraca kolejność', 'Zwykłe toMap() nie obiecuje kolejności'], 'Sortowanie zadziałało, ale zebranie do HashMap je zgubiło.'),
    71: Q('D', 'toMap(k, v, (x, y) -> x, LinkedHashMap::new). Po co trzeci argument?', ['Wybiera mapę', 'Sortuje wpisy', 'Filtruje wpisy', 'Mówi, co zrobić przy powtórzonym kluczu'], 'Zostaje pierwsza wartość. Musisz go podać, żeby dojść do czwartego, który wybiera mapę.'),
    72: Q('A', 'Program czyta plik ustawień i zapisuje go z powrotem. Czemu LinkedHashMap?', ['Linie zostaną w tej samej kolejności', 'Plik będzie mniejszy', 'Ustawienia się posortują', 'Zapis będzie bezpieczny'], 'Z HashMap po każdym zapisie plik wyglądałby na cały zmieniony.'),
    73: Q('D', 'Edytor pokazuje 10 ostatnio otwartych plików. Które ustawienia mapy?', ['false i size() > 10', 'true bez limitu', 'false bez limitu', 'true i size() > 10'], 'Ponownie otwarty plik wraca na koniec, a jedenasty wypycha najdawniej otwarty.'),
    74: Q('A', 'Trzymasz czas ostatniej aktywności użytkowników i zapisujesz go przez put(). Jak łatwo znaleźć najdłużej nieaktywnych?', ['W trybie użycia stoją na początku', 'W trybie użycia stoją na końcu', 'Trzeba posortować wartości', 'Nie da się'], 'Każda aktywność przenosi użytkownika na koniec, więc na początku zostają ci cisi.'),
    75: Q('C', 'W removeEldestEntry() ktoś sam usuwa wpis i zwraca true. Co jest nie tak?', ['Nic', 'Wpis wróci', 'Ma wybrać jedno: usunąć albo zwrócić true', 'Metoda nie widzi mapy'], 'Dokumentacja pozwala zmienić mapę samemu, ale wtedy trzeba zwrócić false.'),
    76: Q('B', 'List<String> log = new ArrayList<>(); używasz jej w klamrach podklasy mapy. Jaki jest warunek?', ['Lista musi być statyczna', 'Zmiennej log nie wolno potem przypisać na nowo', 'Lista musi być pusta', 'Lista musi być polem'], 'Dodawać do listy można. Nie można tylko podstawić pod log innej.'),
    77: Q('B', 'Pole klasy: private final Map<K, V> mapa. Co to daje pamięci podręcznej?', ['Szybszy odczyt', 'Kontrolę nad tym, kto ją zmienia', 'Bezpieczeństwo wątków', 'Większy limit'], 'Z zewnątrz widać tylko twoje metody, np. get() i put().'),
    78: Q('A', 'Zapisujesz zadania w kolejności wykonania i przy każdym czas trwania. LinkedHashSet czy LinkedHashMap?', ['Mapa, bo jest też wartość', 'Zbiór, bo jest szybszy', 'Zbiór, bo zna czas', 'Bez różnicy'], 'Zbiór przechowa same nazwy zadań, bez czasu.'),
    79: Q('A', 'computeIfAbsent(k, x -> new ArrayList<>()).add(e). Kiedy klucz k dostaje swoje miejsce w kolejności?', ['Przy pierwszym elemencie grupy', 'Przy każdym elemencie', 'Przy ostatnim elemencie', 'Przy wypisywaniu'], 'Kolejne elementy trafiają do gotowej listy, a grupa stoi tam, gdzie stała.'),
    80: Q('D', 'Pamięć miała 90 trafień i 10 pudeł. Co mówi ta liczba?', ['Pamięć ma 100 wpisów', 'Trzeba ją wyłączyć', 'Wypadło 90 wpisów', '90% pytań obsłużono bez wolnego źródła'], 'Gdy ten udział jest mały, zwiększ limit albo zrezygnuj z pamięci.'),
    81: Q('D', 'Którą metodę LinkedHashMap ma, a HashMap nie?', ['merge()', 'getOrDefault()', 'putIfAbsent()', 'removeEldestEntry()'], 'Od Javy 21 dochodzą też firstEntry(), lastEntry() i inne metody dla brzegów.'),
    82: Q('C', 'Chcesz usunąć ostatni wpis mapy. Co jest w Javie 21?', ['removeNewestEntry()', 'removeLast()', 'pollLastEntry()', 'remove(-1)'], 'Zwraca usunięty wpis, a dla pustej mapy null. Podobnie działa pollFirstEntry().'),
    83: Q('A', 'Co znaczy 16 i 0.75f w konstruktorze?', ['Miejsce na start i próg powiększania', 'Limit wpisów i czas życia', 'Liczbę wątków i pamięć', 'Rozmiar klucza i wartości'], 'To wartości domyślne z HashMap. Podajesz je tylko po to, by dojść do trzeciego argumentu.'),
    84: Q('D', 'Ktoś mówi: „LinkedHashMap jest tylko do LRU”. Co odpowiesz?', ['Tak', 'Tak, od Javy 21', 'Nie, służy do sortowania', 'Nie, najczęściej po prostu pamięta kolejność'], 'Tryb użycia trzeba włączyć osobno. Bez niego to zwykła mapa ze stałą kolejnością.'),
    85: Q('D', 'Pamięć na 3 wpisy, wołasz putAll() z mapą o 10 nowych kluczach. Ile zostanie?', ['10', '13', '0', '3'], 'Pytanie o najstarszy wpis pada po każdym dodanym kluczu, a nie raz na końcu.'),
    86: Q('D', 'Dodajesz do pamięci przez computeIfAbsent() zamiast put(). Czy limit zadziała?', ['Nie, tylko put()', 'Nie, trzeba putAll()', 'Tak, ale o jeden później', 'Tak, przy nowym kluczu'], 'Tak samo merge() i compute(). Liczy się to, że doszedł nowy wpis.'),
    87: Q('D', 'Kurs waluty w pamięci LRU jest używany co sekundę. Jaki jest kłopot?', ['Wypadnie za szybko', 'Zajmie całą pamięć', 'Zmieni klucz', 'Nigdy się nie odświeży'], 'Często używany wpis nie wypada, więc stara wartość zostanie na długo. Potrzebny jest też limit czasu.'),
    88: Q('A', 'Limit 100 sesji i zasada „wygaś po 30 minutach”. Czy to jest to samo?', ['Nie, jedno liczy sesje, drugie czas', 'Tak, zawsze', 'Tak, przy 100 osobach', 'Tak, w trybie użycia'], 'Przy małym ruchu stara sesja nie wypadnie z limitu przez tydzień.'),
    89: Q('C', 'Co tracisz, wybierając LinkedHashMap zamiast HashMap?', ['Metodę merge()', 'Klucz null', 'Trochę pamięci', 'Szybkie get()'], 'W zamian przechodzenie po wpisach bywa szybsze, bo nie trzeba omijać pustych miejsc.'),
    90: Q('A', 'Kiedy HashMap jest lepszym domyślnym wyborem?', ['Gdy nikt nie patrzy na kolejność', 'Gdy wpisów jest mało', 'Gdy klucze to napisy', 'Gdy piszesz testy'], 'Czytelnik kodu od razu wie, że kolejność nie ma tu znaczenia.'),
    91: Q('B', 'Test sprawdza tekst mapa.toString() i czasem nie przechodzi. Mapa to HashMap. Co zrobić?', ['Powtarzać test', 'Użyć LinkedHashMap albo porównać mapy', 'Dodać sleep()', 'Usunąć test'], 'equals() na mapach nie zależy od kolejności i jest lepszym sprawdzeniem niż tekst.'),
    92: Q('A', 'Które dwa porządki zna LinkedHashMap?', ['Dodania i ostatniego użycia', 'Rosnący i malejący', 'Klucza i wartości', 'Dodania i liczby użyć'], 'Sortowanie po kluczu to TreeMap, a po wartości zrobisz strumieniem.'),
    93: Q('B', 'Co ma zwrócić removeEldestEntry(), by wpis wypadł?', ['Ten wpis', 'true', 'null', 'false'], 'To pytanie „czy usunąć najstarszy?”. Usunięciem zajmie się mapa.'),
    94: Q('B', 'Pamięć na 2: put x, put y, put x, put z. Co wypadnie w LRU?', ['x', 'y', 'z', 'Nic'], 'Drugie put x to użycie, więc x jest świeższe od y.'),
    95: Q('D', 'Co wypisze:', ['false false', 'false true', 'true true', 'true false'], 'Mapy mają te same pary, ale listy kluczy pamiętają kolejność.', M('', 'Map<String, Integer> a = new LinkedHashMap<>();\na.put("x", 1);\na.put("y", 2);\nMap<String, Integer> b = new LinkedHashMap<>();\nb.put("y", 2);\nb.put("x", 1);\nSystem.out.println(a.equals(b) + " "\n        + new ArrayList<>(a.keySet()).equals(new ArrayList<>(b.keySet())));')),
    96: Q('D', 'Zwykły tryb. Który zapis przeniesie klucz „a” na koniec?', ['m.get("a")', 'm.put("a", 1)', 'm.replace("a", 1)', 'm.remove("a"), potem m.put("a", 1)'], 'Java 21 ma też m.putLast("a", 1). Pozostałe nie ruszają miejsca.'),
    97: Q('B', 'Mapa jest w trybie użycia. Które wywołanie nie zmienia kolejności?', ['get(k)', 'containsKey(k)', 'getOrDefault(k, 0)', 'put(k, v)'], 'Możesz więc sprawdzić, czy wpis jest, nie odświeżając go.'),
    98: Q('D', 'Kto najczęściej zauważy zamianę HashMap na LinkedHashMap?', ['Kompilator', 'Baza danych', 'Metoda get()', 'Człowiek, który czyta wynik'], 'JSON, raport albo plik mają wtedy stałą, zrozumiałą kolejność.'),
    99: Q('B', 'Chcesz tylko 10 ostatnich adresów, bez wartości. Czego użyjesz?', ['HashSet z limitem', 'LinkedHashSet i sam pilnujesz rozmiaru', 'TreeMap', 'LinkedHashMap z true i wartością null'], 'Mapa z byle jaką wartością też by zadziałała, ale myli czytelnika.'),
    100: Q('C', 'Limit działa, ale z pamięci wypadają często używane wpisy. Co sprawdzisz?', ['Czy klucze są posortowane', 'Czy limit jest parzysty', 'Czy w konstruktorze jest true', 'Czy mapa jest pusta'], 'To najczęstszy błąd: bez trybu użycia wychodzi FIFO, a nie LRU.'),
  },
  grafiki: [
    { plik: 'q-fifo', pytania: [31, 33, 34, 48, 59, 94, 100], svg: ['warstwy', { title: 'Limit 2: put a, put b, get a, put c',
      alt: 'W LRU po odczycie a kolejność to b, a i wypada b. W FIFO kolejność to a, b i wypada a.',
      rows: [{ name: 'LRU przed c', desc: 'odczyt przeniósł a na koniec', tag: 'b a', tone: 'net' }, { name: 'LRU po c', desc: 'wypada b', tag: 'a c', tone: 'ok' }, { name: 'FIFO przed c', desc: 'odczyt nic nie zmienił', tag: 'a b', tone: 'net' }, { name: 'FIFO po c', desc: 'wypada a, choć było używane', tag: 'b c', tone: 'no' }], note: 'Różni je tylko trzeci argument konstruktora.' }] },
    { plik: 'q-miejsce', pytania: [12, 22, 24, 25, 47, 51, 96, 97], svg: ['warstwy', { title: 'Mapa a, b, c: czy „a” zmieni miejsce?',
      alt: 'W zwykłym trybie get i put zostawiają a, b, c. W trybie użycia przenoszą a na koniec. remove i put przenosi w obu.',
      rows: [{ name: 'zwykły, get', desc: 'odczyt nic nie znaczy', tag: 'a b c', tone: 'brak' }, { name: 'zwykły, put', desc: 'nowa wartość, to samo miejsce', tag: 'a b c', tone: 'brak' }, { name: 'użycie, get', desc: 'odczyt to użycie', tag: 'b c a', tone: 'ok' }, { name: 'użycie, put', desc: 'zapis to użycie', tag: 'b c a', tone: 'ok' }, { name: 'remove i put', desc: 'w obu trybach nowy wpis', tag: 'b c a', tone: 'host' }], note: '„Użycie” oznacza konstruktor z true.' }] },
    { plik: 'q-pyta', pytania: [26, 27, 28, 29, 55, 85, 86, 93], svg: ['przeplyw', { title: 'put nowego klucza przy limicie 100',
      alt: 'Nowy wpis jest dodawany jako sto pierwszy, mapa pyta o najstarszy, warunek 101 większe od 100 daje true i najstarszy wypada.',
      steps: [{ code: 'put(nowy)', lines: ['wpisów: 101'], tone: 'net' }, { code: 'pytanie', lines: ['size() > 100?'], tone: 'host' }, { code: 'true', lines: ['najstarszy', 'ma wypaść'], tone: 'vio' }, { code: '100', lines: ['gotowe'], tone: 'ok' }],
      note: 'Zmiana wartości istniejącego klucza pomija pytanie.' }] },
    { plik: 'q-gubi', pytania: [14, 43, 46, 68, 69, 70], svg: ['warstwy', { title: 'Gdzie ginie kolejność?',
      alt: 'LinkedHashMap i strumień ją zachowują, zwykłe toMap, groupingBy i HashMap ją gubią, a wersje z LinkedHashMap::new zachowują.',
      rows: [{ name: 'entrySet().stream()', desc: 'idzie tak jak mapa', tag: 'zostaje', tone: 'ok' }, { name: 'toMap(k, v)', desc: 'zwykła mapa w wyniku', tag: 'ginie', tone: 'no' }, { name: 'groupingBy(k)', desc: 'zwykła mapa w wyniku', tag: 'ginie', tone: 'no' }, { name: 'LinkedHashMap::new', desc: 'podane w toMap lub groupingBy', tag: 'zostaje', tone: 'ok' }], note: 'O kolejności decyduje mapa, do której zbierasz.' }] },
    { plik: 'q-wybor', pytania: [2, 6, 7, 10, 61, 62, 63, 67, 90], svg: ['warstwy', { title: 'Trzy mapy obok siebie',
      alt: 'HashMap ma dowolną kolejność, LinkedHashMap dodania lub użycia, TreeMap rosnącą po kluczu.',
      rows: [{ name: 'HashMap', desc: 'dobry wybór na start', tag: 'dowolnie', tone: 'host' }, { name: 'LinkedHashMap', desc: 'domyślnie', tag: 'jak dodano', tone: 'ok' }, { name: 'LinkedHashMap', desc: 'z argumentem true', tag: 'jak używano', tone: 'ok' }, { name: 'TreeMap', desc: 'wolniejsza, bez klucza null', tag: 'po kluczu', tone: 'net' }], note: 'Nazwa mówi, jaką kolejność obiecuje mapa.' }] },
    { plik: 'q-czas', pytania: [65, 74, 87, 88], svg: ['warstwy', { title: 'Limit liczby i limit czasu',
      alt: 'Limit liczby wyrzuca wpis dopiero przy nadmiarze, limit czasu po ustalonym czasie, więc często używany stary wpis zostaje tylko przy limicie liczby.',
      rows: [{ name: 'limit liczby', desc: 'mało wpisów, stary kurs', tag: 'zostaje', tone: 'no' }, { name: 'limit czasu', desc: 'mało wpisów, stary kurs', tag: 'wygasa', tone: 'ok' }, { name: 'limit liczby', desc: 'wpisów jest za dużo', tag: 'wypada stary', tone: 'ok' }, { name: 'limit czasu', desc: 'wpisów jest za dużo', tag: 'pamięć rośnie', tone: 'no' }], note: 'Dobra pamięć podręczna ma zwykle oba limity.' }] },
    { plik: 'q-petla', pytania: [20, 54], svg: ['warstwy', { title: 'Przechodzenie po mapie w trybie użycia',
      alt: 'Pętla po keySet z get rzuca wyjątek, a pętla po entrySet z getValue działa.',
      rows: [{ name: 'keySet i get(k)', desc: 'get przestawia wpisy w trakcie pętli', tag: 'wyjątek', tone: 'no' }, { name: 'entrySet', desc: 'e.getValue() tylko czyta', tag: 'działa', tone: 'ok' }, { name: 'forEach((k, v))', desc: 'wartość masz od razu', tag: 'działa', tone: 'ok' }], note: 'Z tego samego powodu dwa wątki nie mogą swobodnie wołać get().' }] },
    { plik: 'q-pudla', pytania: [39, 41, 49, 80], svg: ['przeplyw', { title: 'Pytanie o wynik dla 7',
      alt: 'Najpierw get. Jeśli wynik jest, to trafienie. Jeśli jest null, trzeba policzyć i zapisać.',
      steps: [{ code: 'get(7)', lines: ['jest wynik?', 'trafienie, koniec'], tone: 'ok' }, { code: 'null', lines: ['pudło'], tone: 'no' }, { code: 'policz', lines: ['wolna część'], tone: 'host' }, { code: 'put(7, ...)', lines: ['następnym razem', 'będzie trafienie'], tone: 'net' }],
      note: 'Dopóki wpis nie wypadnie, liczysz tylko raz.' }] },
  ],
};
