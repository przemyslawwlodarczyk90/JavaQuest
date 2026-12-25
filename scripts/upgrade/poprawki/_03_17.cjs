// 03/17 TreeMap
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
const DZIESIATKI = 'TreeMap<Integer, String> m = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c", 40, "d"));\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`TreeMap` trzyma klucze zawsze posortowane. Dzięki temu odpowiada też na pytania, z którymi `HashMap` sobie nie radzi: „jaki jest najbliższy większy klucz?” albo „co leży między 20 a 40?”.' },
    { naglowek: 'Czym jest TreeMap — i czym NIE jest', nowyNaglowek: 'Czym jest TreeMap — i czym nie jest', tekst: '`TreeMap` układa klucze w drzewie. Przy każdym szukaniu porównuje klucz i skręca w lewo albo w prawo. Dlatego klucze muszą się dać porównać: przez `Comparable` albo podany `Comparator`.\n\nSortuje klucze, nie wartości. Klucz `null` zwykle kończy się `NullPointerException`, bo nie da się go z niczym porównać. Wartość może być `null`.' },
    { naglowek: 'TreeMap jako słownik z kartkami zawsze w kolejności alfabetycznej', nowyNaglowek: 'TreeMap jak papierowy słownik', tekst: 'Nowe hasło od razu trafia na swoje miejsce w alfabecie. Możesz szybko znaleźć konkretne słowo, ale też zobaczyć, co stoi tuż przed nim i tuż za nim.' },
    { naglowek: 'TreeMap i TreeSet — ta sama struktura, różne zastosowanie', nowyNaglowek: 'Szukanie w drzewie', tekst: 'Zamiast sprawdzać wszystkie klucze, mapa przy każdym kroku odrzuca mniej więcej połowę. Przy milionie wpisów wystarcza około 20 porównań.\n\n`TreeSet` działa tak samo, bo w środku ma `TreeMap`, w której liczą się tylko klucze.', kod: `          40
        /    \\
      20      60
     /  \\    /  \\
   10   30  50   70

get(30):  30 < 40, w lewo;  30 > 20, w prawo;  jest`, grafika: { plik: 'szukanie', svg: ['przeplyw', {
      title: 'get(30) w mapie z kluczami 10, 20, ... 70',
      alt: 'Szukanie 30: porównanie z 40 prowadzi w lewo, porównanie z 20 w prawo, trzecie porównanie trafia.',
      steps: [{ code: '40', lines: ['30 jest mniejsze', 'idź w lewo'], tone: 'net' }, { code: '20', lines: ['30 jest większe', 'idź w prawo'], tone: 'net' }, { code: '30', lines: ['równe', 'znalezione'], tone: 'ok' }],
      note: 'Trzy porównania zamiast siedmiu. Przy milionie kluczy około 20.' }] } },
    { naglowek: 'Podstawowe operacje — zawsze posortowane klucze', nowyNaglowek: 'Podstawy: klucze zawsze po kolei', tekst: 'Metody `put`, `get`, `containsKey` i `remove` znasz z `HashMap`. Zmienia się kolejność.\n\nUwaga na napisy: zwykłe sortowanie stawia cyfry przed wielkimi literami, wielkie przed małymi, a polskie znaki na końcu.', kod: `TreeMap<String, Integer> wyniki = new TreeMap<>();
wyniki.put("Zofia", 85);
wyniki.put("Anna", 95);
wyniki.put("Marek", 78);

System.out.println(wyniki); // {Anna=95, Marek=78, Zofia=85}` },
    { naglowek: 'Praktyczny przypadek: mapa częstości w kolejności alfabetycznej', nowyNaglowek: 'Praktyka: zliczanie słów po alfabecie', tekst: 'Nie musisz niczego sortować na końcu.', kod: `TreeMap<String, Integer> ile = new TreeMap<>();
for (String slowo : new String[]{"gruszka", "banan", "gruszka", "jabłko"}) {
    ile.merge(slowo, 1, Integer::sum);
}
System.out.println(ile); // {banan=1, gruszka=2, jabłko=1}` },
    { naglowek: 'Co dzieje się przy floorKey()/ceilingKey()', nowyNaglowek: 'Najbliższy klucz', tekst: 'Cztery metody szukają sąsiada podanej liczby:\n\n- `floorKey(k)`: największy klucz nie większy niż k,\n- `ceilingKey(k)`: najmniejszy klucz nie mniejszy niż k,\n- `lowerKey(k)`: największy klucz mniejszy niż k,\n- `higherKey(k)`: najmniejszy klucz większy niż k.\n\nGdy sąsiada nie ma, dostajesz `null`. Wersje z `Entry`, np. `floorEntry(k)`, zwracają od razu klucz i wartość.', grafika: { plik: 'sasiad', svg: ['warstwy', {
      title: 'Klucze 10, 20, 30, 40',
      alt: 'Dla 20: floor i ceiling dają 20, lower 10, higher 30. Dla 25: floor 20, ceiling 30.',
      rows: [{ name: 'floorKey(20)', desc: 'w dół, 20 się liczy', tag: '20', tone: 'ok' }, { name: 'lowerKey(20)', desc: 'w dół, 20 się nie liczy', tag: '10', tone: 'net' }, { name: 'ceilingKey(20)', desc: 'w górę, 20 się liczy', tag: '20', tone: 'ok' }, { name: 'higherKey(20)', desc: 'w górę, 20 się nie liczy', tag: '30', tone: 'net' }, { name: 'floorKey(25)', desc: 'nie ma 25, więc niższy', tag: '20', tone: 'ok' }, { name: 'ceilingKey(25)', desc: 'nie ma 25, więc wyższy', tag: '30', tone: 'ok' }],
      note: 'Różnica jest widoczna tylko wtedy, gdy podany klucz jest w mapie.' }] } },
    { naglowek: 'headMap/tailMap/subMap zwracają widoki, nie kopie', nowyNaglowek: 'Wycinki mapy to widoki', tekst: '`headMap`, `tailMap` i `subMap` pokazują część tej samej mapy. Zmiana w wycinku zmienia oryginał i odwrotnie.\n\nDzięki temu `mapa.headMap(100).clear()` usuwa wszystko poniżej 100. Gdy chcesz kopię, napisz `new TreeMap<>(wycinek)`. Dodanie do wycinka klucza spoza jego zakresu rzuca wyjątek.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Progi: rabat zależny od kwoty, ocena zależna od punktów.\n- Kalendarz: najbliższe wydarzenie po danej godzinie.\n- Raport według dat.\n- Słownik i podpowiadanie słów od podanego początku.' },
    { naglowek: 'Pułapka: Comparator bez tie-breakera gubi wpisy o remisującym kluczu', nowyNaglowek: 'Pułapka: komparator, który myli klucze', tekst: '`TreeMap` nie pyta `equals()`. Dwa klucze są dla niej takie same, gdy porównanie da 0.\n\nJeśli porównujesz tylko długość napisu, „Ala” i „Ela” to jeden klucz. Drugie `put` podmieni wartość, a w mapie zostanie stary klucz „Ala”.' },
    { naglowek: 'Comparator porównujący tylko po długości klucza', nowyNaglowek: 'Porównanie tylko po długości', tekst: 'Wartość Eli trafia pod klucz Ali.', kod: `TreeMap<String, Integer> punkty = new TreeMap<>(Comparator.comparingInt(String::length));
punkty.put("Ala", 10);
punkty.put("Ela", 20);
System.out.println(punkty); // {Ala=20}` },
    { naglowek: 'Naprawa: dodaj tie-breaker przez thenComparing()', nowyNaglowek: 'Naprawa: drugie porównanie', tekst: 'Przy równej długości decyduje alfabet, więc 0 wychodzi tylko dla identycznych napisów.', kod: `TreeMap<String, Integer> punkty = new TreeMap<>(
    Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder())
);
punkty.put("Ala", 10);
punkty.put("Ela", 20);
System.out.println(punkty); // {Ala=10, Ela=20}` },
    { naglowek: 'Kiedy TreeMap spośród trzech implementacji Map', nowyNaglowek: 'Którą mapę wybrać', tekst: '- `HashMap`: tylko szukasz po kluczu. Najszybsza.\n- `LinkedHashMap`: liczy się kolejność dodania.\n- `TreeMap`: klucze mają być posortowane albo pytasz o najbliższy klucz i zakres.\n\nJeśli posortowane mają być dopiero na końcu, możesz zbierać do `HashMap` i raz zrobić `new TreeMap<>(mapa)`.' },
    { naglowek: 'Katalog metod: TreeMap / NavigableMap', nowyNaglowek: 'Metody TreeMap', tekst: 'Brzegi:\n- `firstKey()`, `lastKey()`: klucz; pusta mapa rzuca wyjątek,\n- `firstEntry()`, `lastEntry()`: klucz z wartością; pusta mapa daje `null`,\n- `pollFirstEntry()`, `pollLastEntry()`: zabierz z mapy.\n\nSąsiedzi: `floor`, `ceiling`, `lower`, `higher`, każda jako `Key` lub `Entry`.\n\nWycinki:\n- `headMap(do)`: bez granicy,\n- `tailMap(od)`: z granicą,\n- `subMap(od, do)`: z dolną, bez górnej,\n- wersje z `true` lub `false` pozwalają wybrać granice.\n\nOd końca: `descendingMap()` i `descendingKeySet()`. To też widoki.\n\nWpisy z `floorEntry` i podobnych służą tylko do odczytu. Metoda `setValue()` rzuci na nich wyjątek.', kod: `TreeMap<Integer, String> mapa = new TreeMap<>();
mapa.put(10, "a");
mapa.put(20, "b");
mapa.put(30, "c");

System.out.println(mapa.floorKey(25));       // 20
System.out.println(mapa.ceilingEntry(25));   // 30=c
System.out.println(mapa.headMap(30));        // {10=a, 20=b}
System.out.println(mapa.tailMap(20, false)); // {30=c}
System.out.println(mapa.pollFirstEntry());   // 10=a
System.out.println(mapa);                    // {20=b, 30=c}` },
    { naglowek: 'Podsumowanie', tekst: '`TreeMap` trzyma klucze posortowane i umie znaleźć najbliższy klucz oraz zakres. Kosztuje to kilkanaście porównań przy każdej operacji. O tym, czy klucze są takie same, decyduje porównanie, a nie `equals()`. Wycinki są widokami oryginału.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'TreeMap<String, Integer>: dodaj "Zosia"=1, "Adam"=2, "Marek"=3, "Beata"=4. Wypisz mapę. W jakiej kolejności są klucze?', hint: 'Mapa układa klucze sama przy każdym put().', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    Map<String, Integer> map = new TreeMap<>();
    map.put("Zosia", 1);
    map.put("Adam", 2);
    map.put("Marek", 3);
    map.put("Beata", 4);
    System.out.println(map); // {Adam=2, Beata=4, Marek=3, Zosia=1}
}` },
    2: { prompt: 'Wstaw klucze 50, 10, 30, 20, 40 z wartościami "v50", "v10" itd. do HashMap i do TreeMap. Porównaj wypisane mapy.', hint: 'TreeMap zawsze pokaże 10, 20, 30, 40, 50. HashMap niczego nie obiecuje.', solution: imp('HashMap', 'Map', 'TreeMap') + `public static void main(String[] args) {
    Map<Integer, String> hash = new HashMap<>();
    Map<Integer, String> tree = new TreeMap<>();
    for (int k : new int[]{ 50, 10, 30, 20, 40 }) {
        hash.put(k, "v" + k);
        tree.put(k, "v" + k);
    }
    System.out.println("HashMap: " + hash); // kolejność dowolna
    System.out.println("TreeMap: " + tree); // {10=v10, 20=v20, 30=v30, 40=v40, 50=v50}
}` },
    3: { prompt: 'Mapa 3="c", 1="a", 2="b". Wypisz get(2) i containsKey(5), potem usuń klucz 1 i wypisz mapę.', hint: 'Te metody działają tak samo jak w HashMap.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    Map<Integer, String> map = new TreeMap<>(Map.of(3, "c", 1, "a", 2, "b"));
    System.out.println(map);                // {1=a, 2=b, 3=c}
    System.out.println(map.get(2));         // b
    System.out.println(map.containsKey(5)); // false
    map.remove(1);
    System.out.println(map);                // {2=b, 3=c}
}` },
    4: { prompt: 'Mapa 15="a", 3="b", 42="c", 8="d". Wypisz firstKey(), lastKey(), firstEntry() i lastEntry().', hint: 'Wersje z Key dają klucz, a z Entry klucz razem z wartością.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, String> map = new TreeMap<>(Map.of(15, "a", 3, "b", 42, "c", 8, "d"));
    System.out.println(map.firstKey());   // 3
    System.out.println(map.lastKey());    // 42
    System.out.println(map.firstEntry()); // 3=b
    System.out.println(map.lastEntry());  // 42=c
}` },
    5: { prompt: 'Mapa z kluczami 10, 20, 30, 40. Sprawdź floorKey(25), ceilingKey(25), floorKey(10), ceilingKey(40) i ceilingKey(41).', hint: 'Podany klucz też się liczy, jeśli jest w mapie. Gdy nic nie pasuje, wynik to null.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, String> map = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c", 40, "d"));
    System.out.println(map.floorKey(25));   // 20
    System.out.println(map.ceilingKey(25)); // 30
    System.out.println(map.floorKey(10));   // 10
    System.out.println(map.ceilingKey(40)); // 40
    System.out.println(map.ceilingKey(41)); // null
}` },
    6: { prompt: 'Mapa z kluczami 10, 20, 30. Sprawdź lowerKey(20), higherKey(20), lowerKey(10) i higherKey(30).', hint: 'lower i higher nigdy nie zwracają podanego klucza.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, String> map = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c"));
    System.out.println(map.lowerKey(20));  // 10
    System.out.println(map.higherKey(20)); // 30
    System.out.println(map.lowerKey(10));  // null
    System.out.println(map.higherKey(30)); // null
}` },
    7: { prompt: 'Do TreeMap z wpisem "A"=1 spróbuj dodać klucz null. Złap wyjątek i wypisz jego nazwę. Potem dodaj "B" z wartością null.', hint: 'Klucz musi dać się porównać z innymi. Wartości nikt nie porównuje.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    Map<String, Integer> map = new TreeMap<>();
    map.put("A", 1);
    try {
        map.put(null, 5);
    } catch (NullPointerException e) {
        System.out.println(e.getClass().getSimpleName()); // NullPointerException
    }
    map.put("B", null);
    System.out.println(map); // {A=1, B=null}
}` },
    8: { prompt: 'Mapa "wtorek"=2, "poniedziałek"=1, "środa"=3. Wypisz pary pętlą. Czemu dni nie idą po kolei? Zrób drugą mapę, w której pójdą.', hint: 'Klucze są sortowane jak napisy, a polskie litery stoją za z. Dni pójdą po kolei, gdy kluczem będzie numer.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    Map<String, Integer> byName = new TreeMap<>(Map.of("wtorek", 2, "poniedziałek", 1, "środa", 3));
    for (Map.Entry<String, Integer> e : byName.entrySet()) {
        System.out.println(e.getKey() + " -> " + e.getValue()); // poniedziałek, wtorek, środa
    }
    Map<Integer, String> byNumber = new TreeMap<>();
    byNumber.put(5, "piątek");
    byNumber.put(1, "poniedziałek");
    byNumber.put(3, "środa");
    System.out.println(byNumber); // {1=poniedziałek, 3=środa, 5=piątek}
}` },
    9: { prompt: 'Mapa 1="z", 2="a", 3="m", dodana w dowolnej kolejności. Wypisz keySet() i values(). Czy wartości są posortowane?', hint: 'Wartości idą w kolejności swoich kluczy.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    Map<Integer, String> map = new TreeMap<>();
    map.put(3, "m");
    map.put(1, "z");
    map.put(2, "a");
    System.out.println(map.keySet()); // [1, 2, 3]
    System.out.println(map.values()); // [z, a, m]
}` },
    10: { prompt: 'Dodaj 4 pary, wypisz size() i isEmpty(). Wyczyść mapę. Porównaj firstEntry() i firstKey() na pustej mapie.', hint: 'Jedna z tych metod zwróci null, a druga rzuci NoSuchElementException.', solution: imp('Map', 'NoSuchElementException', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<String, Integer> map = new TreeMap<>(Map.of("a", 1, "b", 2, "c", 3, "d", 4));
    System.out.println(map.size() + " " + map.isEmpty()); // 4 false
    map.clear();
    System.out.println(map.size() + " " + map.isEmpty()); // 0 true
    System.out.println(map.firstEntry());                 // null
    try {
        map.firstKey();
    } catch (NoSuchElementException e) {
        System.out.println("firstKey() rzuca wyjątek");
    }
}` },
    11: { prompt: 'Mapa z kluczami 10, 20, 30, 40, 50. Wypisz headMap(30), tailMap(30) i subMap(20, 50). Które granice się liczą?', hint: 'Zwykła zasada: początek się liczy, koniec nie.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, String> map = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c", 40, "d", 50, "e"));
    System.out.println(map.headMap(30));    // {10=a, 20=b}, bez 30
    System.out.println(map.tailMap(30));    // {30=c, 40=d, 50=e}, z 30
    System.out.println(map.subMap(20, 50)); // {20=b, 30=c, 40=d}, z 20, bez 50
}` },
    12: { prompt: 'Na tych samych kluczach 10–50 wypisz headMap(30, true), tailMap(30, false) i subMap(20, true, 50, true).', hint: 'true oznacza, że granica przed nim się liczy.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, String> map = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c", 40, "d", 50, "e"));
    System.out.println(map.headMap(30, true));          // {10=a, 20=b, 30=c}
    System.out.println(map.tailMap(30, false));         // {40=d, 50=e}
    System.out.println(map.subMap(20, true, 50, true)); // {20=b, 30=c, 40=d, 50=e}
}` },
    13: { prompt: 'Utwórz mapę z kluczami ułożonymi malejąco. Dodaj Ala, Bartek, Celina. Wypisz mapę, firstKey() i lastKey().', hint: 'new TreeMap<>(Comparator.reverseOrder()). „Pierwszy” znaczy pierwszy w tym porządku.', solution: imp('Comparator', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<String, Integer> map = new TreeMap<>(Comparator.reverseOrder());
    map.put("Ala", 1);
    map.put("Bartek", 2);
    map.put("Celina", 3);
    System.out.println(map);            // {Celina=3, Bartek=2, Ala=1}
    System.out.println(map.firstKey()); // Celina
    System.out.println(map.lastKey());  // Ala
}` },
    14: { prompt: 'Ułóż klucze według długości, a przy równej długości alfabetycznie. Dodaj Ala, Bartek, Ola, Marek, Ewa. Porównaj z mapą, która patrzy tylko na długość.', hint: 'Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()).', solution: imp('Comparator', 'List', 'Map', 'TreeMap') + `public static void main(String[] args) {
    Comparator<String> byLength = Comparator.comparingInt(String::length);
    Map<String, Integer> good = new TreeMap<>(byLength.thenComparing(Comparator.naturalOrder()));
    Map<String, Integer> bad = new TreeMap<>(byLength);
    int nr = 1;
    for (String name : List.of("Ala", "Bartek", "Ola", "Marek", "Ewa")) {
        good.put(name, nr);
        bad.put(name, nr);
        nr++;
    }
    System.out.println(good); // {Ala=1, Ewa=5, Ola=3, Marek=4, Bartek=2}
    System.out.println(bad);  // {Ala=5, Marek=4, Bartek=2}, Ola i Ewa nadpisały Alę
}` },
    15: { prompt: 'Mapa z kluczami 1–4. Wypisz descendingMap() i descendingKeySet(). Potem dodaj do mapy klucz 5 i wypisz wcześniej pobrany widok jeszcze raz.', hint: 'Widok nie jest kopią, więc zobaczy nowy klucz.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, String> map = new TreeMap<>(Map.of(1, "a", 2, "b", 3, "c", 4, "d"));
    Map<Integer, String> fromEnd = map.descendingMap();
    System.out.println(fromEnd);                // {4=d, 3=c, 2=b, 1=a}
    System.out.println(map.descendingKeySet()); // [4, 3, 2, 1]
    System.out.println(map);                    // {1=a, 2=b, 3=c, 4=d}
    map.put(5, "e");
    System.out.println(fromEnd);                // {5=e, 4=d, 3=c, 2=b, 1=a}
}` },
    16: { prompt: 'Mapa z kluczami 1, 3, 5. Wywołaj pollFirstEntry() i pollLastEntry(). Po każdym wypisz zwrócony wpis i mapę.', hint: 'poll zabiera wpis z mapy, a first i last tylko go pokazują.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, String> map = new TreeMap<>(Map.of(5, "e", 1, "a", 3, "c"));
    System.out.println(map.pollFirstEntry()); // 1=a
    System.out.println(map);                  // {3=c, 5=e}
    System.out.println(map.pollLastEntry());  // 5=e
    System.out.println(map);                  // {3=c}
}` },
    17: { prompt: 'Tablica {"banan","jabłko","gruszka","jabłko","banan","banan"}. Policz owoce, wynik po alfabecie.', hint: 'merge(słowo, 1, Integer::sum) na TreeMap.', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    Map<String, Integer> counts = new TreeMap<>();
    for (String w : new String[]{ "banan", "jabłko", "gruszka", "jabłko", "banan", "banan" }) {
        counts.merge(w, 1, Integer::sum);
    }
    System.out.println(counts); // {banan=3, gruszka=1, jabłko=2}
}` },
    18: { prompt: 'Pensje: 3000 Ala, 4500 Bartek, 5200 Celina, 3800 Damian i Filip, 6000 Ewa. Kluczem jest pensja. Znajdź wszystkich z pensją od 3800 do 5500 włącznie.', hint: 'Dwie osoby mają tę samą pensję, więc wartością musi być lista. Zakres: subMap(3800, true, 5500, true).', solution: imp('List', 'Map', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, List<String>> bySalary = new TreeMap<>(Map.of(
        3000, List.of("Ala"), 4500, List.of("Bartek"), 5200, List.of("Celina"),
        3800, List.of("Damian", "Filip"), 6000, List.of("Ewa")));
    System.out.println(bySalary.subMap(3800, true, 5500, true));
    // {3800=[Damian, Filip], 4500=[Bartek], 5200=[Celina]}
}` },
    19: { prompt: 'Kategorie: 100 "tani", 250 "średni", 500 "drogi", 1000 "luksusowy". Napisz nearest(ceny, cena), która zwraca kategorię o najbliższej cenie. Przy remisie niższą. Sprawdź 300, 50, 5000 i 175.', hint: 'Porównaj odległość do floorEntry() i ceilingEntry(). Jedno z nich może być null.', solution: imp('Map', 'TreeMap') + `static String nearest(TreeMap<Integer, String> prices, int price) {
    Map.Entry<Integer, String> low = prices.floorEntry(price);
    Map.Entry<Integer, String> high = prices.ceilingEntry(price);
    if (low == null) return high.getValue();
    if (high == null) return low.getValue();
    return price - low.getKey() <= high.getKey() - price ? low.getValue() : high.getValue();
}

public static void main(String[] args) {
    TreeMap<Integer, String> prices = new TreeMap<>(Map.of(
        100, "tani", 250, "średni", 500, "drogi", 1000, "luksusowy"));
    System.out.println(nearest(prices, 300));  // średni
    System.out.println(nearest(prices, 50));   // tani
    System.out.println(nearest(prices, 5000)); // luksusowy
    System.out.println(nearest(prices, 175));  // tani, remis
}` },
    20: { prompt: 'Mapa z kluczami 10, 20, ... 60. Pobierz navigableKeySet() i wypisz go rosnąco, malejąco oraz higher(30) i lower(30). Usuń z tego zbioru 10 i sprawdź mapę.', hint: 'To widok kluczy z metodami TreeSet. Usunięcie klucza usuwa cały wpis z mapy.', solution: imp('Map', 'NavigableSet', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, String> map = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c", 40, "d", 50, "e", 60, "f"));
    NavigableSet<Integer> keys = map.navigableKeySet();
    System.out.println(keys);                 // [10, 20, 30, 40, 50, 60]
    System.out.println(keys.descendingSet()); // [60, 50, 40, 30, 20, 10]
    System.out.println(keys.higher(30));      // 40
    System.out.println(keys.lower(30));       // 20
    keys.remove(10);
    System.out.println(map); // {20=b, 30=c, 40=d, 50=e, 60=f}
}` },
    21: { prompt: 'Zdarzenia: 1000 "start", 2000 "logowanie", 5000 "zakup", 8000 "wylogowanie". Napisz previous(czas) i next(czas), które zwracają opis ostatniego zdarzenia do tego czasu i pierwszego po nim albo "brak". Sprawdź 3500, 5000 i 500.', hint: 'Poprzednie to floorEntry(), a następne to higherEntry(), bo ma być ściśle później.', solution: imp('Map', 'TreeMap') + `static final TreeMap<Long, String> EVENTS = new TreeMap<>(Map.of(
    1000L, "start", 2000L, "logowanie", 5000L, "zakup", 8000L, "wylogowanie"));

static String describe(Map.Entry<Long, String> e) { return e == null ? "brak" : e.getValue(); }
static String previous(long time) { return describe(EVENTS.floorEntry(time)); }
static String next(long time) { return describe(EVENTS.higherEntry(time)); }

public static void main(String[] args) {
    for (long t : new long[]{ 3500, 5000, 500 }) {
        System.out.println(t + ": " + previous(t) + " / " + next(t));
    }
    // 3500: logowanie / zakup
    // 5000: zakup / wylogowanie
    // 500: brak / start
}` },
    22: { prompt: 'Wyniki gry: Ala 90, Bartek 75, Celina 90, Dawid 60, Ewa 40. Kluczem jest wynik. Wypisz trzy najwyższe wyniki i wszystkich graczy, którzy je mają.', hint: 'Remis wymaga listy graczy pod jednym wynikiem. Od najwyższego: descendingMap().', solution: imp('ArrayList', 'List', 'TreeMap') + `public static void main(String[] args) {
    TreeMap<Integer, List<String>> scores = new TreeMap<>();
    scores.computeIfAbsent(90, k -> new ArrayList<>()).add("Ala");
    scores.computeIfAbsent(75, k -> new ArrayList<>()).add("Bartek");
    scores.computeIfAbsent(90, k -> new ArrayList<>()).add("Celina");
    scores.computeIfAbsent(60, k -> new ArrayList<>()).add("Dawid");
    scores.computeIfAbsent(40, k -> new ArrayList<>()).add("Ewa");
    scores.descendingMap().entrySet().stream().limit(3)
        .forEach(e -> System.out.println(e.getKey() + ": " + e.getValue()));
    // 90: [Ala, Celina]
    // 75: [Bartek]
    // 60: [Dawid]
}` },
    23: { prompt: 'Połącz zachodzące na siebie przedziały {8,10}, {1,3}, {2,6}, {15,18}, {1,2}. Użyj TreeMap początek → koniec.', hint: 'Dwa przedziały zaczynają się od 1. Zwykłe put() zgubiłoby dłuższy, więc użyj merge(początek, koniec, Math::max).', solution: imp('Map', 'TreeMap') + `public static void main(String[] args) {
    int[][] intervals = { { 8, 10 }, { 1, 3 }, { 2, 6 }, { 15, 18 }, { 1, 2 } };
    TreeMap<Integer, Integer> sorted = new TreeMap<>();
    for (int[] i : intervals) sorted.merge(i[0], i[1], Math::max);

    TreeMap<Integer, Integer> joined = new TreeMap<>();
    for (Map.Entry<Integer, Integer> e : sorted.entrySet()) {
        Map.Entry<Integer, Integer> last = joined.lastEntry();
        if (last != null && e.getKey() <= last.getValue()) {
            joined.put(last.getKey(), Math.max(last.getValue(), e.getValue()));
        } else {
            joined.put(e.getKey(), e.getValue());
        }
    }
    System.out.println(joined); // {1=6, 8=10, 15=18}
}` },
    24: { prompt: 'Słownik: kot, kotwica, koszula, pies z krótkimi opisami. Napisz startingWith(początek), która zwraca słowa od podanego początku. Sprawdź "kot" i "x".', hint: 'subMap(początek, początek + Character.MAX_VALUE). Ten znak stoi za wszystkimi literami.', solution: imp('Map', 'Set', 'TreeMap') + `static final TreeMap<String, String> WORDS = new TreeMap<>(Map.of(
    "kot", "zwierzę domowe", "kotwica", "trzyma statek",
    "koszula", "ubranie", "pies", "też zwierzę domowe"));

static Set<String> startingWith(String prefix) {
    return WORDS.subMap(prefix, prefix + Character.MAX_VALUE).keySet();
}

public static void main(String[] args) {
    System.out.println(startingWith("kot")); // [kot, kotwica]
    System.out.println(startingWith("x"));   // []
}` },
    25: { prompt: 'Dla {1, 3, -1, -3, 5, 3, 6, 7} i okna 3 podaj medianę, czyli środkową liczbę, każdego okna. Trzymaj okno w TreeMap liczba → ile razy i przy przesunięciu zmieniaj tylko dwie liczby.', hint: 'Dodaj nową przez merge(). Starą odejmij przez computeIfPresent(), a gdy licznik spadnie do 0, zwróć null, by usunąć klucz.', solution: imp('ArrayList', 'List', 'Map', 'TreeMap') + `static int middle(TreeMap<Integer, Integer> window, int size) {
    int seen = 0;
    for (Map.Entry<Integer, Integer> e : window.entrySet()) {
        seen += e.getValue();
        if (seen > size / 2) return e.getKey();
    }
    throw new IllegalStateException("puste okno");
}

public static void main(String[] args) {
    int[] nums = { 1, 3, -1, -3, 5, 3, 6, 7 };
    int size = 3;
    TreeMap<Integer, Integer> window = new TreeMap<>();
    List<Integer> medians = new ArrayList<>();
    for (int i = 0; i < nums.length; i++) {
        window.merge(nums[i], 1, Integer::sum);
        if (i >= size) {
            window.computeIfPresent(nums[i - size], (k, count) -> count == 1 ? null : count - 1);
        }
        if (i >= size - 1) medians.add(middle(window, size));
    }
    System.out.println(medians); // [1, -1, -1, 3, 5, 6]
}` },
    26: { prompt: 'Prowizja zależy od kwoty w złotych: od 0 zł 5%, od 1000 zł 3%, od 5000 zł 1%. Napisz percentFor(kwota). Sprawdź 2500, 1000, 999 i 80000.', hint: 'Obowiązuje najwyższy próg nie większy niż kwota, czyli floorEntry(kwota).', solution: imp('Map', 'TreeMap') + `static final TreeMap<Integer, Integer> LEVELS = new TreeMap<>(Map.of(0, 5, 1000, 3, 5000, 1));

static int percentFor(int amount) {
    if (amount < 0) throw new IllegalArgumentException("Kwota ujemna: " + amount);
    return LEVELS.floorEntry(amount).getValue();
}

public static void main(String[] args) {
    System.out.println(percentFor(2500));  // 3
    System.out.println(percentFor(1000));  // 3
    System.out.println(percentFor(999));   // 5
    System.out.println(percentFor(80000)); // 1
}` },
    27: { prompt: 'Drogi: 1→2 koszt 4, 1→3 koszt 1, 3→2 koszt 1, 2→4 koszt 1, 3→4 koszt 5. Znajdź najtańszy koszt dojazdu z 1 do każdego miejsca. Kolejkę do sprawdzenia trzymaj w TreeMap koszt → lista miejsc.', hint: 'Zawsze bierz najmniejszy koszt przez pollFirstEntry(). Lista jest potrzebna, bo dwa miejsca mogą mieć ten sam koszt.', solution: imp('ArrayList', 'List', 'Map', 'TreeMap') + `static Map<Integer, Integer> costs(Map<Integer, Map<Integer, Integer>> roads, int start) {
    Map<Integer, Integer> best = new TreeMap<>();
    TreeMap<Integer, List<Integer>> todo = new TreeMap<>();
    todo.put(0, new ArrayList<>(List.of(start)));
    while (!todo.isEmpty()) {
        Map.Entry<Integer, List<Integer>> cheapest = todo.pollFirstEntry();
        int cost = cheapest.getKey();
        for (int place : cheapest.getValue()) {
            if (best.putIfAbsent(place, cost) != null) continue; // już znamy taniej
            roads.getOrDefault(place, Map.of()).forEach((next, price) ->
                todo.computeIfAbsent(cost + price, k -> new ArrayList<>()).add(next));
        }
    }
    return best;
}

public static void main(String[] args) {
    Map<Integer, Map<Integer, Integer>> roads = Map.of(
        1, Map.of(2, 4, 3, 1), 2, Map.of(4, 1), 3, Map.of(2, 1, 4, 5));
    System.out.println(costs(roads, 1)); // {1=0, 2=2, 3=1, 4=3}
}` },
    28: { prompt: 'Zamówienia Order(date, client, amount): 15.01.2026 Kowalski 100, 10.01 Nowak 200, 15.01 Nowak 50, 10.01 Kowalski 300, 10.01 Nowak 20. Policz sumy: data, a w niej klient. Daty rosnąco, klienci w kolejności pojawienia się.', hint: 'Na zewnątrz TreeMap, w środku LinkedHashMap. LocalDate da się porównywać.', solution: 'import java.time.LocalDate;\n' + imp('LinkedHashMap', 'List', 'Map', 'TreeMap') + `record Order(LocalDate date, String client, int amount) { }

public static void main(String[] args) {
    LocalDate d10 = LocalDate.of(2026, 1, 10), d15 = LocalDate.of(2026, 1, 15);
    List<Order> orders = List.of(new Order(d15, "Kowalski", 100), new Order(d10, "Nowak", 200),
        new Order(d15, "Nowak", 50), new Order(d10, "Kowalski", 300), new Order(d10, "Nowak", 20));

    Map<LocalDate, Map<String, Integer>> sums = new TreeMap<>();
    for (Order o : orders) {
        sums.computeIfAbsent(o.date(), k -> new LinkedHashMap<>())
            .merge(o.client(), o.amount(), Integer::sum);
    }
    System.out.println(sums);
    // {2026-01-10={Nowak=220, Kowalski=300}, 2026-01-15={Kowalski=100, Nowak=50}}
}` },
    29: { prompt: 'Sprzedaż w dniach 1–30 to dzień * 100. Napisz sumInRange(od, do) z oboma dniami włącznie. Sprawdź 10–15 i 29–40.', hint: 'subMap(od, true, do, true).values(). Dni, których nie ma w mapie, po prostu się nie pojawią.', solution: imp('TreeMap') + `static final TreeMap<Integer, Integer> SALES = new TreeMap<>();

static int sumInRange(int from, int to) {
    return SALES.subMap(from, true, to, true).values().stream().mapToInt(Integer::intValue).sum();
}

public static void main(String[] args) {
    for (int day = 1; day <= 30; day++) SALES.put(day, day * 100);
    System.out.println(sumInRange(10, 15)); // 7500
    System.out.println(sumInRange(29, 40)); // 5900
}` },
    30: { prompt: 'Napisz TaskScheduler: add(priorytet, zadanie) i next(), które zabiera zadanie o najniższym numerze priorytetu, a przy równym to dodane wcześniej. Gdy zadań brak, zwróć null.', hint: 'TreeMap<Integer, Deque<String>>. Gdy kolejka się opróżni, usuń jej klucz, inaczej next() trafi na pustą.', solution: imp('ArrayDeque', 'Deque', 'Map', 'TreeMap') + `static class TaskScheduler {
    private final TreeMap<Integer, Deque<String>> tasks = new TreeMap<>();

    void add(int priority, String task) {
        tasks.computeIfAbsent(priority, k -> new ArrayDeque<>()).add(task);
    }

    String next() {
        Map.Entry<Integer, Deque<String>> first = tasks.firstEntry();
        if (first == null) return null;
        String task = first.getValue().poll();
        if (first.getValue().isEmpty()) tasks.remove(first.getKey());
        return task;
    }
}

public static void main(String[] args) {
    TaskScheduler scheduler = new TaskScheduler();
    scheduler.add(2, "napisz raport");
    scheduler.add(1, "napraw błąd");
    scheduler.add(1, "wgraj poprawkę");
    for (int i = 0; i < 4; i++) System.out.println(scheduler.next());
    // napraw błąd, wgraj poprawkę, napisz raport, null
}` },
  },
  quiz: {
    1: Q('C', 'Jak TreeMap układa klucze w pamięci?', ['W tablicy, po kolei', 'W pudełkach według hashCode()', 'W drzewie', 'W liście'], 'Mniejsze klucze są po lewej, większe po prawej. Przy szukaniu odrzuca się po pół drzewa.'),
    2: Q('D', 'Zmienna ma mieć typ interfejsu, który zna floorKey(). Który to?', ['Map', 'Collection', 'Deque', 'NavigableMap'], 'Typ Map działa, ale nie widać przez niego metod do szukania sąsiadów.'),
    3: Q('B', 'W jakiej kolejności przejdziesz po TreeMap<Integer, String>?', ['Tak jak dodano', 'Od najmniejszego klucza', 'Od najmniejszej wartości', 'Dowolnie'], 'Porządek zależy od kluczy. Inny ustawisz komparatorem w konstruktorze.'),
    4: Q('C', 'TreeMap ma milion wpisów. Ile mniej więcej porównań zrobi get()?', ['1', 'Milion', '20', '1000'], 'Każde porównanie odrzuca około połowy kluczy, a milion da się podzielić na pół 20 razy.'),
    5: Q('B', 'Dodajesz klucz null do TreeMap<String, Integer>. Co się stanie?', ['Stanie na początku', 'NullPointerException', 'Zostanie pominięty', 'Stanie na końcu'], 'Mapa nie wie, czy null jest mniejsze, czy większe od innych kluczy.'),
    6: Q('C', 'A wartość null w TreeMap?', ['Rzuci wyjątek', 'Usunie wpis', 'Jest dozwolona', 'Zmieni się w 0'], 'Mapa porównuje tylko klucze. Pamiętaj, że wtedy get() też zwróci null.'),
    7: Q('D', 'Chcesz użyć własnej klasy jako klucza bez komparatora. Co musi mieć klasa?', ['hashCode()', 'toString()', 'Pusty konstruktor', 'Comparable'], 'compareTo() mówi, który klucz jest mniejszy. Bez tego put() rzuci ClassCastException.'),
    8: Q('A', 'Co wypisze:', ['{A=2, Z=1}', '{Z=1, A=2}', '{A=1, Z=2}', '{Z=2, A=1}'], 'Pary zostają takie same, zmienia się tylko ich miejsce.', M('', 'Map<String, Integer> m = new TreeMap<>();\nm.put("Z", 1);\nm.put("A", 2);\nSystem.out.println(m);')),
    9: Q('A', 'Co tracisz, a co zyskujesz, biorąc TreeMap zamiast HashMap?', ['Tracisz szybkość, zyskujesz porządek', 'Tracisz porządek, zyskujesz szybkość', 'Tracisz wartości, zyskujesz klucze', 'Nic się nie zmienia'], 'HashMap trafia prawie od razu, TreeMap musi zejść po drzewie.'),
    10: Q('B', 'W którym zadaniu TreeMap jest naprawdę potrzebna?', ['Znajdź klienta o numerze 7', 'Znajdź pierwszą wizytę po 14:30', 'Policz klientów', 'Sprawdź, czy klient istnieje'], 'O 14:30 może nie być wizyty, więc trzeba szukać najbliższego klucza. HashMap znajdzie tylko dokładny.'),
    11: Q('C', 'Klucze 30, 10, 20 dodane w tej kolejności. Co zwróci firstKey()?', ['30', '20', '10', 'a'], '„Pierwszy” znaczy najmniejszy, a nie dodany najwcześniej.'),
    12: Q('B', 'Mapa ułożona przez Comparator.reverseOrder(), klucze 10, 20, 30. Co zwróci lastKey()?', ['30', '10', '20', 'null'], 'Porządek jest malejący, więc na końcu stoi najmniejszy klucz.'),
    13: Q('B', 'Co wypisze:', ['30', '20', 'null', '25'], 'Klucza 25 nie ma, więc floor bierze największy z mniejszych.', M('', DZIESIATKI + 'System.out.println(m.floorKey(25));')),
    14: Q('B', 'Sale mają 10, 20, 30 i 40 miejsc. Szukasz najmniejszej, która pomieści 25 osób. Która metoda?', ['floorKey(25)', 'ceilingKey(25)', 'lowerKey(25)', 'get(25)'], 'Da 30. Floor dałoby 20, czyli salę za małą.'),
    15: Q('C', 'Co wypisze:', ['20 20', '10 10', '20 10', '10 20'], 'floor uznaje podany klucz, a lower szuka ściśle mniejszego.', M('', DZIESIATKI + 'System.out.println(m.floorKey(20) + " " + m.lowerKey(20));')),
    16: Q('C', 'Chcesz od razu najmniejszy klucz i jego wartość. Co wołasz?', ['firstKey()', 'values()', 'firstEntry()', 'get(0)'], 'Z samym kluczem trzeba by jeszcze zawołać get().'),
    17: Q('D', 'Największy klucz to 40. Co zwróci higherKey(40)?', ['40', '10', '41', 'null'], 'Nic nie jest większe od 40. ceilingKey(40) zwróciłoby 40.'),
    18: Q('C', 'Integer k = mapa.lowerKey(10) i nic nie pasuje. Co zrobi int x = k;?', ['Wstawi 0', 'Wstawi -1', 'NullPointerException', 'Nie skompiluje się'], 'Metoda zwraca null, a null nie zamieni się w zwykłą liczbę. Najpierw sprawdź wynik.'),
    19: Q('B', 'Jak TreeMap znajduje najmniejszy klucz?', ['Sprawdza wszystkie klucze', 'Schodzi w drzewie ciągle w lewo', 'Pamięta go osobno w polu', 'Sortuje klucze od nowa'], 'Przy milionie wpisów to około 20 kroków. Dalej w lewo zawsze jest coś mniejszego.'),
    20: Q('D', 'Co wypisze:', ['30', 'c', '{30=c}', '30=c'], 'Entry to klucz z wartością. Sam klucz dałoby ceilingKey().', M('', DZIESIATKI + 'System.out.println(m.ceilingEntry(25));')),
    21: Q('A', 'Klucze 10, 20, 30, 40. Które da headMap(30)?', ['10, 20', '10, 20, 30', '30, 40', '40'], 'Bierze początek mapy, a podana granica się nie liczy.'),
    22: Q('A', 'Chcesz klucze do 30 włącznie. Co wpiszesz?', ['headMap(30, true)', 'headMap(30)', 'tailMap(30)', 'headMap(true, 30)'], 'Drugi argument mówi, czy granica się liczy.'),
    23: Q('C', 'Klucze 10, 20, 30, 40. Co da tailMap(30)?', ['10, 20', '40', '30, 40', '10, 20, 30'], 'Od podanego klucza w górę, razem z nim. headMap() domyślnie granicę pomija.'),
    24: Q('C', 'Co wypisze:', ['[20, 30, 40]', '[30, 40]', '[20, 30]', '[30]'], 'Początek się liczy, koniec nie. Tak samo działa substring().', M('', DZIESIATKI + 'System.out.println(m.subMap(20, 40).keySet());')),
    25: Q('C', 'Wziąłeś wycinek przez headMap(30), a potem dodałeś do mapy klucz 5. Co pokaże wycinek?', ['To samo co wcześniej', 'Rzuci wyjątek', 'Także klucz 5', 'Tylko klucz 5'], 'Wycinek patrzy na tę samą mapę, a 5 mieści się w jego zakresie.'),
    26: Q('D', 'Co wypisze:', ['{10=a, 20=b, 30=c, 40=d}', '{}', '{20=b, 30=c}', '{10=a, 40=d}'], 'Wycinek jest widokiem, więc jego wyczyszczenie usuwa wpisy z mapy.', M('', DZIESIATKI + 'm.subMap(20, true, 30, true).clear();\nSystem.out.println(m);')),
    27: Q('D', 'subMap("ko", "ko" + Character.MAX_VALUE). Po co ten dziwny znak?', ['Losuje słowo', 'Zamienia na wielkie litery', 'Ustawia długość słowa', 'Stoi za wszystkimi literami'], 'Górna granica wypada więc za ostatnim słowem na „ko”, np. za „kożuch”.'),
    28: Q('C', 'Daty jako klucze. Jak wziąć cały styczeń 2026?', ['subMap(1 stycznia, 31 stycznia)', 'headMap(31 stycznia)', 'subMap(1 stycznia, 1 lutego)', 'tailMap(1 stycznia)'], 'Koniec się nie liczy, więc podajesz pierwszy dzień następnego miesiąca. Pierwsza opcja zgubi 31 stycznia.'),
    29: Q('A', 'Jak policzyć, ilu uczniów ma najwyżej 50 punktów, gdy kluczem są punkty, a wartością lista?', ['headMap(50, true) i zsumować rozmiary list', 'headMap(50).size()', 'floorKey(50)', 'tailMap(50).size()'], 'size() wycinka policzyłoby różne wyniki, a nie uczniów.'),
    30: Q('B', 'Masz subMap() ze sprzedażą z wybranych dni. Jak zsumować kwoty?', ['keySet().size()', 'values(), mapToInt() i sum()', 'firstEntry() + lastEntry()', 'get(sum)'], 'Wycinek jest zwykłą mapą, więc ma values().'),
    31: Q('B', 'Wołasz descendingMap(). Co się stanie z oryginałem?', ['Odwróci się', 'Nic, dostajesz widok od końca', 'Zostanie wyczyszczony', 'Zostanie skopiowany'], 'Wpisy są wspólne: usunięcie z widoku usuwa też z mapy.'),
    32: Q('B', 'Potrzebujesz samych kluczy od największego. Co wybierzesz?', ['descendingMap()', 'descendingKeySet()', 'values()', 'lastEntry()'], 'descendingMap() daje też wartości, więc byłoby z czego jeszcze wyciągać klucze.'),
    33: Q('B', 'Co wypisze:', ['10=a 4', '10=a 3', 'a 3', '40=d 3'], 'poll zwraca pierwszy wpis i od razu go usuwa.', M('', DZIESIATKI + 'System.out.println(m.pollFirstEntry() + " " + m.size());')),
    34: Q('C', 'Mapa jest pusta. Która metoda rzuci wyjątek?', ['firstEntry()', 'pollFirstEntry()', 'firstKey()', 'floorKey(5)'], 'Pozostałe zwracają null. Przy firstKey() najpierw sprawdź isEmpty().'),
    35: Q('B', 'Klucze mają iść od najdłuższego słowa. Gdzie to podać?', ['W put()', 'W konstruktorze, jako Comparator', 'Metodą sort()', 'W toString()'], 'Mapa musi znać porządek od początku. Później go nie zmienisz.'),
    36: Q('A', 'Co decyduje, że dwa klucze w TreeMap to ten sam klucz?', ['Porównanie dało 0', 'equals() dało true', 'hashCode() jest równy', 'Operator == dał true'], 'Dlatego klucze różne według equals() mogą się nadpisać, gdy komparator uzna je za równe.'),
    37: Q('D', 'Co wypisze:', ['{Ala=10, Ela=20}', '{Ela=20}', '{Ala=10}', '{Ala=20}'], 'Długości są równe, więc to jeden klucz. Zostaje stary klucz z nową wartością.', M('', 'Map<String, Integer> m = new TreeMap<>(Comparator.comparingInt(String::length));\nm.put("Ala", 10);\nm.put("Ela", 20);\nSystem.out.println(m);')),
    38: Q('A', 'Po co dodać thenComparing() do komparatora kluczy?', ['By różne klucze nie dawały 0', 'By mapa działała szybciej', 'By przyjmowała null', 'By odwrócić kolejność'], 'Gdy pierwsze porównanie jest remisem, rozstrzyga drugie.'),
    39: Q('A', 'Mapa porównuje napisy tylko po długości. Są w niej „kot” i „słoń”. Co da containsKey("pies")?', ['true', 'false', 'null', 'Wyjątek'], '„pies” ma 4 litery, tak jak „słoń”, więc mapa uzna, że go zna.'),
    40: Q('B', 'Mapa z CASE_INSENSITIVE_ORDER ma klucz „Java”. Co zrobi remove("JAVA")?', ['Nic', 'Usunie wpis', 'Rzuci wyjątek', 'Doda drugi klucz'], 'remove() używa tego samego porównania co put() i get(), a ono pomija wielkość liter.'),
    41: Q('D', 'Która funkcja sklepu najbardziej korzysta z TreeMap?', ['Logowanie', 'Koszyk', 'Zdjęcie produktu', 'Rabat zależny od kwoty'], 'Kwota rzadko trafia dokładnie w próg, więc szuka się najbliższego niższego.'),
    42: Q('D', 'Progi: 0 → 5%, 1000 → 3%, 5000 → 1%. Jak znaleźć stawkę dla 2500?', ['get(2500)', 'ceilingEntry(2500)', 'higherEntry(2500)', 'floorEntry(2500)'], 'Obowiązuje ostatni przekroczony próg, czyli 1000. ceiling wziąłby 5000.'),
    43: Q('B', 'Zadania trzymasz jako priorytet → lista. Bierzesz ostatnie zadanie z listy. Co jeszcze zrobić?', ['Nic', 'Usunąć pusty klucz', 'Zmienić priorytet', 'Posortować mapę'], 'Inaczej firstKey() dalej wskaże pustą listę i następne pobranie się nie uda.'),
    44: Q('C', 'TreeMap<Integer, String> jako kolejka z priorytetem. Dwa zadania mają priorytet 1. Co się stanie?', ['Oba zostaną', 'Mapa rzuci wyjątek', 'Drugie nadpisze pierwsze', 'Pierwsze zablokuje drugie'], 'Klucz może być tylko jeden. Trzymaj listę zadań albo użyj PriorityQueue.'),
    45: Q('B', 'Spotkania trzymasz jako początek → koniec. Dwa zaczynają się o 9:00. Co grozi?', ['Mapa je połączy', 'Jedno zniknie', 'Mapa straci porządek', 'Nic'], 'Klucz 9:00 jest jeden. Pomoże lista albo merge(), które zostawi późniejszy koniec.'),
    46: Q('C', 'Szukasz zdarzenia najbliższego godzinie 12:00, wcześniejszego lub późniejszego. Jak?', ['get(12:00)', 'Samo floorEntry()', 'Porównać floorEntry() i ceilingEntry()', 'Samo firstEntry()'], 'Jedno może być null, gdy po tej stronie nic nie ma.'),
    47: Q('A', 'Daty rosnąco, a w każdej klienci w kolejności zgłoszeń. Jakie mapy?', ['TreeMap, a w niej LinkedHashMap', 'LinkedHashMap, a w niej TreeMap', 'Dwie TreeMap', 'Dwie HashMap'], 'Każdy poziom ma własną kolejność, więc każdy może mieć inną mapę.'),
    48: Q('A', 'Trzymasz liczba → ile razy. Są {1=1, 3=2, 7=2}. Jaka jest środkowa z pięciu liczb?', ['3', '1', '7', '2'], 'Rozpisane po kolei: 1, 3, 3, 7, 7. Trzecia to 3.'),
    49: Q('B', 'Ranking wynik → gracz. Ala i Ola mają po 90. Jaki typ wartości uratuje obie?', ['String', 'List<String>', 'Integer', 'boolean'], 'Dwie osoby pod jednym kluczem mieszczą się tylko w liście lub zbiorze.'),
    50: Q('C', 'Co wypisze:', ['[kosz, kot, kotek]', '[kot]', '[kot, kotek]', '[kotek, pies]'], 'Granice obejmują tylko słowa zaczynające się na „kot”.', M('', 'TreeMap<String, Integer> m = new TreeMap<>(Map.of("kotek", 1, "pies", 2, "kot", 3, "kosz", 4));\nSystem.out.println(m.subMap("kot", "kot" + Character.MAX_VALUE).keySet());')),
    51: Q('B', 'Klasa klucza nie ma hashCode(), ale ma poprawne compareTo(). Czy TreeMap zadziała?', ['Nie, zgubi klucze', 'Tak', 'Tylko do 16 wpisów', 'Tylko do odczytu'], 'hashCode() jest potrzebny HashMap. TreeMap patrzy wyłącznie na porównanie.'),
    52: Q('D', 'Co zrobi get(null) na TreeMap<String, Integer> z wpisami?', ['Zwróci null', 'Zwróci 0', 'Zwróci pierwszy wpis', 'Rzuci NullPointerException'], 'Już samo szukanie wymaga porównania. HashMap po prostu zwróciłaby null.'),
    53: Q('B', 'Kluczem jest Gracz porównywany po punktach. Zmieniasz punkty gracza, który już jest w mapie. Skutek?', ['Mapa przesunie wpis', 'get() może go nie znaleźć', 'Gracz zostanie skopiowany', 'Nie da się skompilować'], 'Stoi w starym miejscu drzewa. Usuń wpis, zmień punkty i dodaj ponownie.'),
    54: Q('B', 'Mapa jest pusta. Co zwróci headMap(10)?', ['null', 'Pustą mapę', 'Wyjątek', 'Mapę z kluczem 10'], 'Możesz po niej bezpiecznie przejść pętlą. Null dają metody szukające jednego wpisu.'),
    55: Q('C', 'Dwa wątki naraz dodają do jednej TreeMap. Czy to bezpieczne?', ['Tak, bo jest posortowana', 'Tak, gdy klucze są różne', 'Nie, drzewo może się uszkodzić', 'Tak, bo put() ma blokadę'], 'Dodanie klucza potrafi przestawić pół drzewa. Drugi wątek zobaczy je w połowie pracy.'),
    56: Q('D', 'Potrzebujesz posortowanej mapy dla wielu wątków. Co wybrać?', ['HashMap', 'ConcurrentHashMap', 'LinkedHashMap', 'ConcurrentSkipListMap'], 'ConcurrentHashMap też jest dla wielu wątków, ale nie sortuje.'),
    57: Q('A', 'Klienci jako klucze są porównywani po nazwisku. W firmie są dwie osoby Nowak. Co się stanie?', ['Dane drugiej nadpiszą dane pierwszej', 'Obie zostaną obok siebie', 'Mapa rzuci wyjątek', 'Druga stanie na końcu'], 'Dla mapy to jedna osoba. Porównuj jeszcze coś niepowtarzalnego, np. numer klienta.'),
    58: Q('A', 'Dodajesz 100 graczy porównywanych tylko po punktach od 0 do 9. Ile wpisów zostanie najwyżej?', ['10', '100', '9', '0'], 'Możliwych jest tylko 10 różnych wyników, a każdy to jeden klucz.'),
    59: Q('B', 'Który komparator nie zgubi graczy z tym samym wynikiem?', ['comparingInt(Gracz::wynik)', 'comparingInt(Gracz::wynik).thenComparing(Gracz::login)', 'comparingInt(Gracz::wynik).reversed()', '(a, b) -> 0'], 'Login jest niepowtarzalny, więc porównanie nie da 0 dla różnych osób. Odwrócenie nic nie zmienia.'),
    60: Q('D', 'Które metody TreeMap szukają klucza przez porównanie?', ['Tylko put()', 'Tylko get()', 'put() i get(), ale nie remove()', 'Wszystkie'], 'Porównanie prowadzi przez drzewo, więc bez niego nie da się znaleźć klucza.'),
    61: Q('B', 'Sprawdzasz milion razy, czy klucz istnieje. Kolejność jest obojętna. Która mapa?', ['TreeMap', 'HashMap', 'LinkedHashMap', 'ConcurrentSkipListMap'], 'Trafia prawie od razu, a TreeMap za każdym razem schodzi po drzewie.'),
    62: Q('D', 'Formularz ma wypisać pola w kolejności, w jakiej je dodano. Która mapa?', ['TreeMap', 'HashMap', 'TreeMap z komparatorem', 'LinkedHashMap'], 'Porównanie kluczy nie wie, co dodano wcześniej.'),
    63: Q('D', 'Lista krajów zawsze po alfabecie, a kraje wciąż dochodzą. Która mapa?', ['HashMap', 'LinkedHashMap', 'HashMap sortowana po każdym dodaniu', 'TreeMap'], 'Nowy kraj od razu trafia na swoje miejsce.'),
    64: Q('D', 'Której mapie możesz podać Comparator?', ['HashMap', 'LinkedHashMap', 'Każdej', 'TreeMap'], 'Pozostałe nie porównują kluczy, więc nie miałyby co z nim zrobić.'),
    65: Q('D', 'Chcesz, by TreeMap trzymała najwyżej 100 najwyższych wyników. Jak?', ['Ustawić limit w konstruktorze', 'Nadpisać removeEldestEntry()', 'Użyć headMap(100)', 'Po dodaniu usuwać najmniejszy, gdy jest ich za dużo'], 'Wystarczy if (m.size() > 100) m.pollFirstEntry(). Metodę removeEldestEntry() ma tylko LinkedHashMap.'),
    66: Q('C', 'Nie potrzebujesz sortowania, tylko stałej kolejności dodania. Czemu nie TreeMap?', ['Nie ma put()', 'Zajmuje za mało pamięci', 'Ułoży klucze po swojemu', 'Nie przyjmie napisów'], 'Do tego jest wolniejsza. LinkedHashMap robi dokładnie to, o co chodzi.'),
    67: Q('D', 'Masz gotową HashMap i chcesz ją raz wypisać po kluczach. Najkrócej?', ['hashMap.sort()', 'Collections.sort(hashMap)', 'Przepisać wpisy ręcznie', 'new TreeMap<>(hashMap)'], 'Konstruktor kopiuje wszystkie wpisy i układa klucze.'),
    68: Q('A', 'Metoda przyjmuje Map<String, Integer>. Czy podasz TreeMap?', ['Tak', 'Nie, trzeba HashMap', 'Tylko pustą', 'Tylko po rzutowaniu'], 'TreeMap jest jedną z map. Metoda nie musi wiedzieć, że klucze są posortowane.'),
    69: Q('A', 'SortedMap<String, Integer> m = new TreeMap<>(); Czego nie zawołasz na m?', ['floorKey()', 'firstKey()', 'headMap()', 'get()'], 'Sąsiadów szuka dopiero NavigableMap. SortedMap to starszy, uboższy typ.'),
    70: Q('A', 'Od czego zacząć wybór mapy?', ['Od pytania, jaka kolejność jest potrzebna', 'Od liczby wpisów', 'Od typu wartości', 'Od wersji Javy'], 'Żadna: HashMap. Dodania: LinkedHashMap. Posortowana: TreeMap.'),
    71: Q('A', 'Sprzedaż dzień → kwota. Dzień 12 był wolny i nie ma go w mapie. Co zrobi suma z subMap(10, true, 15, true)?', ['Zsumuje dni, które są', 'Rzuci wyjątek', 'Zwróci 0', 'Doda dzień 12'], 'Granice i środek nie muszą istnieć jako klucze. To tylko zakres.'),
    72: Q('D', 'Czego PriorityQueue nie wymaga, a TreeMap tak?', ['Porównywania elementów', 'Pamięci', 'Importu', 'Niepowtarzalnych kluczy'], 'W kolejce mogą stać dwa zadania o tym samym priorytecie.'),
    73: Q('C', 'computeIfAbsent(90, k -> new ArrayList<>()).add("Ola"). Co daje w rankingu?', ['Usuwa remisy', 'Sortuje graczy', 'Dopisuje gracza do listy z wynikiem 90', 'Zmienia wynik na 90'], 'Lista powstaje tylko za pierwszym razem, więc remisy się zbierają.'),
    74: Q('A', 'Czy LocalDate może być kluczem TreeMap bez komparatora?', ['Tak, wcześniejsza data jest mniejsza', 'Nie, trzeba zamienić na napis', 'Tak, ale w dowolnej kolejności', 'Tylko w tym samym roku'], 'LocalDate ma Comparable. Napis 02.01.2026 sortowałby się źle, bo zaczyna się od dnia.'),
    75: Q('A', 'Okno 1000 liczb przesuwa się o jedną. Czemu TreeMap jest lepsza niż sortowanie okna od nowa?', ['Wystarczy dodać jedną i usunąć jedną', 'Liczby same się zmniejszą', 'Nie zużywa pamięci', 'Zwraca środkową metodą median()'], 'Reszta okna już jest posortowana. Metody median() w mapie nie ma.'),
    76: Q('A', 'Najniższy próg to 100 zł, a klient kupił za 50 zł. Co zwróci floorEntry(50)?', ['null', 'Próg 100', '0', 'Wyjątek'], 'Nie ma progu niższego niż 50. Najprościej dodać próg 0 z rabatem 0%.'),
    77: Q('C', 'Co wypisze:', ['jest', 'null', 'brak', 'wyjątek'], 'Suma 0.1 + 0.2 to trochę więcej niż 0.3, więc klucz się nie zgadza. Kwoty trzymaj w groszach.', M('', 'TreeMap<Double, String> m = new TreeMap<>();\nm.put(0.3, "jest");\nSystem.out.println(m.getOrDefault(0.1 + 0.2, "brak"));')),
    78: Q('C', 'Data → klient → kwota. Jak dodać kwotę, nie sprawdzając, czy data już jest?', ['put(data, kwota)', 'get(data).put(klient, kwota)', 'computeIfAbsent(data, ...).merge(...)', 'floorEntry(data).setValue(kwota)'], 'Druga opcja rzuci NullPointerException przy pierwszym wpisie z danego dnia.'),
    79: Q('C', 'Szukasz najtańszej trasy i trzymasz koszt → miejsca. Czemu wartością jest lista?', ['Bo lista jest posortowana', 'Bo mapa nie przyjmuje liczb', 'Bo dwa miejsca mogą kosztować tyle samo', 'Bo tras jest mało'], 'Przy jednej wartości drugie miejsce skasowałoby pierwsze i wynik byłby zły.'),
    80: Q('D', 'Podpowiadasz słowa od początku „ko” w słowniku 50 tysięcy słów. Czy TreeMap wystarczy?', ['Nie, trzeba bazy danych', 'Nie, nie zna początków', 'Tak, ale tylko po angielsku', 'Tak, subMap() da je szybko'], 'Szybko znajdzie pierwsze pasujące i pójdzie po kolei. Osobne struktury opłacają się przy ogromnych słownikach.'),
    81: Q('C', 'Której metody nie ma HashMap?', ['merge()', 'entrySet()', 'ceilingKey()', 'remove()'], '„Najbliższy większy” ma sens tylko tam, gdzie klucze są ułożone.'),
    82: Q('D', 'Kod się kompiluje, ale put() rzuca ClassCastException. Klucz to twoja klasa Punkt. Czego brakuje?', ['equals()', 'Konstruktora', 'Getterów', 'Comparable albo Comparatora'], 'Kompilator tego nie sprawdza, więc błąd wychodzi dopiero po uruchomieniu.'),
    83: Q('D', 'Chcesz niezależną kopię wycinka. Jak?', ['mapa.headMap(30)', 'mapa.headMap(30).clone()', '(TreeMap) mapa.headMap(30)', 'new TreeMap<>(mapa.headMap(30))'], 'Samo headMap() to widok i zmieniałoby oryginał.'),
    84: Q('C', 'Czego nie zrobisz jedną metodą TreeMap?', ['Nie weźmiesz największego klucza', 'Nie znajdziesz sąsiada klucza', 'Nie weźmiesz piątego klucza', 'Nie odwrócisz kolejności'], 'Mapa nie numeruje kluczy. Trzeba przejść strumieniem: skip(4).findFirst().'),
    85: Q('D', 'TreeMap<Object, String> ma klucz „a”. Dodajesz klucz 5. Co się stanie?', ['5 stanie pierwsze', '5 stanie ostatnie', 'Zamieni się na „5”', 'ClassCastException'], 'Liczba nie umie porównać się z napisem.'),
    86: Q('B', 'Dwa razy wołasz put("a", ...). Co zwróci drugie wywołanie?', ['Nową wartość', 'Poprzednią wartość', 'true', 'Klucz'], 'Tak samo jak w HashMap. Przy nowym kluczu wynik to null.'),
    87: Q('A', 'Zbierasz milion wpisów, a posortowane mają być tylko w raporcie na końcu. Co rozważyć?', ['HashMap, a na końcu new TreeMap<>(mapa)', 'TreeMap sortowaną co minutę', 'Dwie TreeMap', 'LinkedHashMap'], 'Płacisz wtedy za porządek raz, a nie przy każdym merge().'),
    88: Q('A', 'Masz Comparator do sortowania listy klientów. Czy użyjesz go w TreeMap?', ['Tak, ale remis będzie znaczył ten sam klucz', 'Nie, mapa ma własny typ', 'Tak, bez żadnej różnicy', 'Tylko po odwróceniu'], 'Lista zachowa obu klientów przy remisie. Mapa zostawi jeden wpis.'),
    89: Q('B', 'Słownik ma słowa „żaba”, „zebra”, „ćma”. Co wypisze zwykła TreeMap jako pierwsze?', ['ćma', 'zebra', 'żaba', 'Nie wiadomo'], 'Porównuje numery znaków, a polskie litery mają większe niż z. Alfabet polski zna Collator.'),
    90: Q('B', 'Które zdanie jest prawdziwe?', ['TreeMap sortuje wartości', 'TreeMap nie pamięta kolejności dodania', 'TreeMap przyjmuje dowolne klucze', 'TreeMap sortuje dopiero przy wypisaniu'], 'Kolejność zależy tylko od porównania kluczy i jest pilnowana cały czas.'),
    91: Q('D', 'Co najkrócej opisuje TreeMap?', ['Najszybsza mapa', 'Mapa z limitem', 'Mapa z kolejnością dodania', 'Mapa z kluczami po kolei i szukaniem najbliższego'], 'Gdy nie potrzebujesz żadnej z tych dwóch rzeczy, zostań przy HashMap.'),
    92: Q('C', 'Trzymasz same posortowane imiona, bez wartości. Co wybrać?', ['TreeMap z wartością null', 'HashMap', 'TreeSet', 'LinkedHashMap'], 'Ma te same metody sąsiadów: floor(), ceiling(), higher(), lower().'),
    93: Q('D', 'Dane z pliku czasem mają pusty klucz null. Co zrobić przed dodaniem do TreeMap?', ['Nic', 'Dodać go dwa razy', 'Zamienić mapę na SortedMap', 'Pominąć go albo zastąpić, np. „brak”'], 'Inaczej jeden zły wiersz zatrzyma cały program wyjątkiem.'),
    94: Q('A', 'mapa.get("x") dało null. Co to znaczy w TreeMap?', ['Nie ma klucza albo wartość to null', 'Na pewno nie ma klucza', 'Mapa jest pusta', 'Klucz jest pierwszy'], 'Wartość null jest dozwolona. Rozstrzygnie containsKey("x").'),
    95: Q('A', 'Mapa urosła z tysiąca do miliona wpisów. O ile mniej więcej wydłuży się get()?', ['Dwa razy', 'Tysiąc razy', 'Milion razy', 'Wcale'], 'Z około 10 porównań robi się około 20.'),
    96: Q('B', 'Obsługujesz zgłoszenia od najstarszej daty i usuwasz obsłużone. Która metoda?', ['firstEntry()', 'pollFirstEntry()', 'lastEntry()', 'headMap()'], 'Samo firstEntry() ciągle dawałoby to samo zgłoszenie.'),
    97: Q('D', 'Po wczytaniu 500 osób mapa ma 480 wpisów. Kluczem jest osoba porównywana po dacie urodzenia. Co się stało?', ['Mapa ma limit', 'Program był za wolny', 'Część osób ma null', 'Osoby z tą samą datą się nadpisały'], 'Żadnego wyjątku nie ma, dlatego taki błąd łatwo przeoczyć. Dodaj thenComparing().'),
    98: Q('A', 'Która metoda zwraca widok, a nie jednorazowy wynik?', ['descendingMap()', 'floorKey()', 'firstEntry()', 'pollLastEntry()'], 'Widok widzi późniejsze zmiany mapy. Pozostałe odpowiadają raz.'),
    99: Q('A', 'Co wypisze:', ['wyjątek', '20=x', '20=b', 'null'], 'Wpisy zwracane przez floorEntry() są tylko do odczytu. Zmień wartość przez put().', M('', DZIESIATKI + 'try {\n    m.floorEntry(25).setValue("x");\n    System.out.println(m.floorEntry(25));\n} catch (UnsupportedOperationException e) {\n    System.out.println("wyjątek");\n}')),
    100: Q('C', 'Co ma w środku TreeSet?', ['Listę', 'HashMap', 'TreeMap', 'Tablicę'], 'Elementy zbioru są w niej kluczami. Dlatego obie klasy mają podobne metody i te same pułapki.'),
  },
  grafiki: [
    { plik: 'q-sasiad', pytania: [13, 14, 15, 17, 18, 20], svg: ['warstwy', { title: 'Który sąsiad? Klucze 10, 20, 30, 40',
      alt: 'floor i lower szukają w dół, ceiling i higher w górę. Tylko floor i ceiling uznają podany klucz.',
      rows: [{ name: 'floorKey', desc: 'w dół lub ten sam: dla 40 daje 40', tag: '<=', tone: 'ok' }, { name: 'lowerKey', desc: 'tylko w dół: dla 40 daje 30', tag: '<', tone: 'net' }, { name: 'ceilingKey', desc: 'w górę lub ten sam: dla 40 daje 40', tag: '>=', tone: 'ok' }, { name: 'higherKey', desc: 'tylko w górę: dla 40 daje null', tag: '>', tone: 'net' }], note: 'Brak sąsiada to null, a nie wyjątek.' }] },
    { plik: 'q-zakres', pytania: [21, 22, 23, 24, 25, 26, 28], svg: ['warstwy', { title: 'Wycinki kluczy 10, 20, 30, 40',
      alt: 'headMap 30 daje 10 i 20, headMap 30 true daje 10, 20, 30, tailMap 30 daje 30 i 40, subMap 20 40 daje 20 i 30.',
      rows: [{ name: 'headMap(30)', desc: 'koniec się nie liczy', tag: '10 20', tone: 'net' }, { name: 'headMap(30, true)', desc: 'koniec się liczy', tag: '10 20 30', tone: 'ok' }, { name: 'tailMap(30)', desc: 'początek się liczy', tag: '30 40', tone: 'net' }, { name: 'subMap(20, 40)', desc: 'początek tak, koniec nie', tag: '20 30', tone: 'net' }], note: 'To widoki: clear() na wycinku usuwa wpisy z mapy.' }] },
    { plik: 'q-szukanie', pytania: [1, 4, 19, 60, 95], svg: ['warstwy', { title: 'Ile porównań potrzebuje TreeMap?',
      alt: 'Dla 1000 wpisów około 10 porównań, dla miliona około 20, dla miliarda około 30.',
      rows: [{ name: '1000', desc: 'wpisów w mapie', tag: 'około 10', tone: 'ok' }, { name: '1 000 000', desc: 'tysiąc razy więcej wpisów', tag: 'około 20', tone: 'ok' }, { name: '1 000 000 000', desc: 'milion razy więcej wpisów', tag: 'około 30', tone: 'ok' }], note: 'Każde porównanie odrzuca mniej więcej połowę kluczy.' }] },
    { plik: 'q-remis', pytania: [36, 37, 38, 39, 57, 58, 59, 97], svg: ['przeplyw', { title: 'Klucze porównywane tylko po długości',
      alt: 'Po put Ala 10 w mapie jest Ala=10. put Ela 20 daje porównanie równe 0, więc wartość jest podmieniona i zostaje Ala=20.',
      steps: [{ code: 'put(Ala, 10)', lines: ['w mapie:', 'Ala=10'], tone: 'net' }, { code: 'put(Ela, 20)', lines: ['3 litery i 3 litery', 'porównanie: 0'], tone: 'host' }, { code: 'ten sam klucz', lines: ['podmień', 'tylko wartość'], tone: 'no' }, { code: 'Ala=20', lines: ['Ela zniknęła'], tone: 'no' }],
      note: 'Drugie porównanie, np. alfabetyczne, uratuje oba klucze.' }] },
    { plik: 'q-progi', pytania: [41, 42, 76], svg: ['warstwy', { title: 'Progi 0, 1000, 5000: floorEntry(kwota)',
      alt: 'Kwota 999 daje próg 0 i 5 procent, 1000 daje próg 1000 i 3 procent, 2500 próg 1000 i 3 procent, 80000 próg 5000 i 1 procent.',
      rows: [{ name: '999', desc: 'ostatni przekroczony próg: 0', tag: '5%', tone: 'net' }, { name: '1000', desc: 'dokładnie próg 1000', tag: '3%', tone: 'ok' }, { name: '2500', desc: 'ostatni przekroczony próg: 1000', tag: '3%', tone: 'ok' }, { name: '80000', desc: 'ostatni przekroczony próg: 5000', tag: '1%', tone: 'vio' }], note: 'Próg 0 sprawia, że żadna dodatnia kwota nie da null.' }] },
    { plik: 'q-pusta', pytania: [5, 6, 34, 52, 54], svg: ['warstwy', { title: 'null i pusta mapa',
      alt: 'Klucz null rzuca wyjątek, wartość null działa. Na pustej mapie firstKey rzuca wyjątek, firstEntry daje null, headMap daje pustą mapę.',
      rows: [{ name: 'put(null, 1)', desc: 'nie ma jak porównać', tag: 'wyjątek', tone: 'no' }, { name: 'put("a", null)', desc: 'wartości się nie porównuje', tag: 'działa', tone: 'ok' }, { name: 'firstKey()', desc: 'na pustej mapie', tag: 'wyjątek', tone: 'no' }, { name: 'firstEntry()', desc: 'na pustej mapie', tag: 'null', tone: 'host' }, { name: 'headMap(10)', desc: 'na pustej mapie', tag: 'pusta mapa', tone: 'ok' }], note: 'Dla firstKey() to NoSuchElementException.' }] },
    { plik: 'q-wybor', pytania: [9, 10, 61, 62, 63, 66, 70, 87], svg: ['warstwy', { title: 'O co pytasz mapę?',
      alt: 'Dokładny klucz to HashMap, kolejność dodania LinkedHashMap, porządek i najbliższy klucz TreeMap.',
      rows: [{ name: 'klient numer 7', desc: 'dokładny klucz', tag: 'HashMap', tone: 'host' }, { name: 'pola formularza', desc: 'jak dodano', tag: 'LinkedHashMap', tone: 'vio' }, { name: 'kraje po alfabecie', desc: 'klucze po kolei', tag: 'TreeMap', tone: 'ok' }, { name: 'wizyta po 14:30', desc: 'najbliższy klucz', tag: 'TreeMap', tone: 'ok' }], note: 'Najpierw pytanie o kolejność, potem wybór klasy.' }] },
    { plik: 'q-alfabet', pytania: [27, 50, 89], svg: ['przeplyw', { title: 'Zwykła kolejność napisów',
      alt: 'Najpierw cyfry, potem wielkie litery, małe litery, polskie znaki, a na końcu Character.MAX_VALUE.',
      steps: [{ code: '0 ... 9', lines: ['"10" przed "9"'], tone: 'net' }, { code: 'A ... Z', lines: ['Zenon'], tone: 'ok' }, { code: 'a ... z', lines: ['dom, zebra'], tone: 'ok' }, { code: 'ć, ż', lines: ['ćma, żaba'], tone: 'host' }, { code: 'MAX_VALUE', lines: ['za wszystkim'], tone: 'vio' }],
      note: 'Polski alfabet zna Collator. Podaj go w konstruktorze jako komparator.' }] },
  ],
};
