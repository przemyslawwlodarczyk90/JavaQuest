// 03/23 EnumMap, IdentityHashMap, WeakHashMap
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
const DZIEN = 'enum Dzien { PON, WT, SR }';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Poznasz trzy mapy do szczególnych zadań: `EnumMap` dla kluczy z enuma, `IdentityHashMap`, która pyta o ten sam obiekt, i `WeakHashMap`, z której wpisy znikają same. Pierwszej będziesz używać często, dwóch pozostałych rzadko.' },
    { naglowek: 'Czym są te specjalne mapy — i czym NIE są', nowyNaglowek: 'Trzy mapy do szczególnych zadań', tekst: 'Mają te same metody co `HashMap`: `put`, `get`, `merge` i resztę. Inaczej jednak traktują klucze. Dlatego nie zastępują `HashMap` na co dzień. Sięgasz po nie, gdy masz dokładnie ten problem, który rozwiązują.' },
    { naglowek: 'Trzy specjalistyczne narzędzia obok uniwersalnego młotka', nowyNaglowek: 'Trzy porównania', tekst: '- `EnumMap` to szafka z podpisaną półką dla każdego dnia tygodnia.\n- `IdentityHashMap` rozróżnia dwa takie same telefony po numerze seryjnym.\n- `WeakHashMap` to notatka przyklejona do paczki. Gdy paczkę wyrzucą, znika i notatka.' },
    { naglowek: 'Trzy różne odstępstwa od standardowego zachowania Map', nowyNaglowek: 'Jak traktują klucze', tekst: 'Porównaj je ze zwykłą mapą:', kod: `HashMap          ten sam klucz, gdy equals() da true
EnumMap          klucz to stała z enuma, czyli numer półki
IdentityHashMap  ten sam klucz, gdy == da true
WeakHashMap      jak HashMap, ale nie trzyma klucza przy życiu`, grafika: { plik: 'klucze', svg: ['warstwy', {
      title: 'Dwa osobne napisy "x" jako klucze',
      alt: 'HashMap i WeakHashMap mają jeden wpis, IdentityHashMap ma dwa, EnumMap przyjmuje tylko stałe z enuma.',
      rows: [{ name: 'HashMap', desc: 'pyta equals(): takie same', tag: '1 wpis', tone: 'net' }, { name: 'WeakHashMap', desc: 'pyta equals(): takie same', tag: '1 wpis', tone: 'net' }, { name: 'IdentityHashMap', desc: 'pyta ==: dwa różne obiekty', tag: '2 wpisy', tone: 'vio' }, { name: 'EnumMap', desc: 'przyjmie tylko stałe z enuma', tag: 'nie kompiluje', tone: 'no' }],
      note: 'Napisy utworzono przez new String("x").' }] } },
    { naglowek: 'EnumMap — najszybsza mapa dla kluczy enum', nowyNaglowek: 'EnumMap', tekst: 'Każda stała z enuma ma swój numer. `EnumMap` trzyma wartości w tablicy pod tymi numerami, więc nie liczy `hashCode()`.\n\nKlucze zawsze idą w kolejności z enuma, a nie w kolejności dodawania.', kod: `enum Dzien { PON, WT, SR, CZW, PT }

Map<Dzien, String> plan = new EnumMap<>(Dzien.class);
plan.put(Dzien.PT, "basen");
plan.put(Dzien.PON, "Java");
System.out.println(plan); // {PON=Java, PT=basen}`, grafika: { plik: 'enummap', svg: ['warstwy', {
      title: 'EnumMap w środku: tablica z miejscem dla każdego dnia',
      alt: 'PON ma numer 0 i wartość Java, WT numer 1 i jest puste, SR numer 2 puste, PT numer 4 i wartość basen.',
      rows: [{ name: 'PON', desc: 'numer 0', tag: 'Java', tone: 'ok' }, { name: 'WT', desc: 'numer 1', tag: 'puste', tone: 'brak' }, { name: 'SR', desc: 'numer 2', tag: 'puste', tone: 'brak' }, { name: 'CZW', desc: 'numer 3', tag: 'puste', tone: 'brak' }, { name: 'PT', desc: 'numer 4', tag: 'basen', tone: 'ok' }],
      note: 'get(PT) od razu zagląda pod numer 4.' }] } },
    { naglowek: 'Praktyczny przypadek: IdentityHashMap do wykrywania cykli', nowyNaglowek: 'Praktyka: czy lista się zapętla', tekst: 'Elementy wskazują na następne. Jeśli trafisz drugi raz na ten sam obiekt, chodzisz w kółko. Dwa różne elementy z taką samą nazwą to jeszcze nie kółko, dlatego liczy się `==`, a nie `equals()`.\n\n`Collections.newSetFromMap` robi z takiej mapy zbiór.', kod: `static boolean maKolko(Element start) {
    Set<Element> byly = Collections.newSetFromMap(new IdentityHashMap<>());
    for (Element e = start; e != null; e = e.nastepny) {
        if (!byly.add(e)) return true; // ten obiekt już był
    }
    return false;
}` },
    { naglowek: 'Co dzieje się przy WeakHashMap po utracie ostatniej silnej referencji do klucza', nowyNaglowek: 'WeakHashMap: jak znika wpis', tekst: '1. Dodajesz wpis. Mapa zna klucz, ale nie trzyma go przy życiu.\n2. Dopóki masz klucz w zmiennej, wpis jest.\n3. Gdy nikt inny klucza już nie używa, Java może go usunąć z pamięci.\n4. Robi to w wybranej przez siebie chwili. `System.gc()` to tylko prośba.\n5. Mapa wyrzuca wtedy cały wpis.\n\nWartość mapa trzyma normalnie. Jeśli wartość wskazuje na swój klucz, wpis nie zniknie nigdy.' },
    { naglowek: 'IdentityHashMap świadomie łamie kontrakt Map', nowyNaglowek: 'IdentityHashMap łamie umowę', tekst: 'Interfejs `Map` obiecuje, że klucze porównuje się przez `equals()`. `IdentityHashMap` celowo tego nie robi i mówi o tym w dokumentacji. Nie podawaj jej więc tam, gdzie ktoś spodziewa się zwykłej mapy.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `EnumMap`: coś dla każdego dnia, statusu, roli albo koloru.\n- `IdentityHashMap`: kopiowanie i zapisywanie obiektów, które wskazują na siebie nawzajem.\n- `WeakHashMap`: dodatkowe informacje o cudzych obiektach, które mają zniknąć razem z nimi.' },
    { naglowek: 'Pułapka: Integer jako klucz w IdentityHashMap', nowyNaglowek: 'Pułapka: liczby i napisy w IdentityHashMap', tekst: 'Java trzyma gotowe obiekty `Integer` od -128 do 127 i używa ich wielokrotnie. Dla większych liczb zwykle tworzy nowe. Dlatego mapa raz znajdzie klucz, a raz nie. Podobnie jest z napisami: te wpisane w kodzie są wspólne, a wczytane z klawiatury nie.' },
    { naglowek: 'Integer jako klucz IdentityHashMap — niespójne zachowanie', nowyNaglowek: 'Integer jako klucz', tekst: 'Ten sam kod, a wynik zależy od wielkości liczby.', kod: `Map<Integer, String> mapa = new IdentityHashMap<>();
mapa.put(100, "sto");
mapa.put(1000, "tysiąc");
System.out.println(mapa.get(100));  // sto
System.out.println(mapa.get(1000)); // null, bo to inny obiekt Integer` },
    { naglowek: 'Naprawa: IdentityHashMap tylko dla obiektów, których tożsamość ma znaczenie', nowyNaglowek: 'Naprawa: HashMap dla liczb i napisów', tekst: 'Przy kluczach, w których liczy się treść, używaj `HashMap`.', kod: `Map<Integer, String> mapa = new HashMap<>();
mapa.put(100, "sto");
mapa.put(1000, "tysiąc");
System.out.println(mapa.get(100));  // sto
System.out.println(mapa.get(1000)); // tysiąc` },
    { naglowek: 'Kiedy sięgnąć po którą specjalną mapę', nowyNaglowek: 'Którą mapę wybrać', tekst: '- Klucze to enum: `EnumMap`.\n- Ważne, czy to dokładnie ten sam obiekt: `IdentityHashMap`.\n- Wpis ma zniknąć razem z obiektem klucza: `WeakHashMap`.\n- Pamięć podręczna z limitem lub czasem życia: nie `WeakHashMap`, tylko `LinkedHashMap` albo biblioteka Caffeine.\n- Wszystko inne: `HashMap`, `LinkedHashMap` lub `TreeMap`.' },
    { naglowek: 'Katalog: EnumMap, IdentityHashMap, WeakHashMap', nowyNaglowek: 'Tworzenie i różnice', tekst: '`new EnumMap<>(Dzien.class)`: musi znać enum. Klucz `null` rzuca wyjątek. `new EnumMap<>(innaMapa)` kopiuje, ale zwykła mapa nie może być wtedy pusta.\n\n`new IdentityHashMap<>()`: porównuje przez `==`. Kolejność przypadkowa.\n\n`new WeakHashMap<>()`: porównuje przez `equals()`. Kolejność przypadkowa, a `size()` może samo maleć.\n\nŻadna z nich nie jest bezpieczna dla wielu wątków.', kod: `enum Status { NOWE, W_TOKU, GOTOWE }

Map<Status, Integer> ile = new EnumMap<>(Status.class);
for (Status s : Status.values()) ile.put(s, 0);
ile.merge(Status.W_TOKU, 5, Integer::sum);
System.out.println(ile); // {NOWE=0, W_TOKU=5, GOTOWE=0}

Map<Object, String> tylkoTen = new IdentityHashMap<>();
tylkoTen.put(new String("x"), "wartość");
System.out.println(tylkoTen.get("x")); // null, inny obiekt` },
    { naglowek: 'Podsumowanie', tekst: '`EnumMap` bierz zawsze, gdy kluczem jest enum: jest szybka i trzyma kolejność z enuma. `IdentityHashMap` porównuje przez `==`, więc nie dawaj jej liczb ani napisów. `WeakHashMap` gubi wpisy, których kluczy nikt już nie używa, ale nie wiadomo kiedy.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Zrób enum Day z siedmioma dniami i EnumMap z planem: MONDAY Java, WEDNESDAY kolekcje, FRIDAY strumienie. Wypisz plan.', hint: 'new EnumMap<>(Day.class), a do wypisania forEach().', solution: imp('EnumMap', 'Map') + `enum Day { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY }

public static void main(String[] args) {
    Map<Day, String> plan = new EnumMap<>(Day.class);
    plan.put(Day.MONDAY, "Java");
    plan.put(Day.WEDNESDAY, "kolekcje");
    plan.put(Day.FRIDAY, "strumienie");
    plan.forEach((day, task) -> System.out.println(day + ": " + task));
}` },
    2: { prompt: 'W planie MONDAY=Java, FRIDAY=strumienie sprawdź wszystkie dni tygodnia. Dla dnia bez wpisu wypisz „wolne”.', hint: 'Pętla po Day.values() i getOrDefault().', solution: imp('EnumMap', 'Map') + `enum Day { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY }

public static void main(String[] args) {
    Map<Day, String> plan = new EnumMap<>(Day.class);
    plan.put(Day.MONDAY, "Java");
    plan.put(Day.FRIDAY, "strumienie");
    for (Day day : Day.values()) {
        System.out.println(day + ": " + plan.getOrDefault(day, "wolne"));
    }
}` },
    3: { prompt: 'Dodaj wpisy w kolejności FRIDAY, MONDAY, WEDNESDAY do EnumMap i do LinkedHashMap. Porównaj keySet().', hint: 'EnumMap trzyma kolejność z enuma, LinkedHashMap kolejność dodawania.', solution: imp('EnumMap', 'LinkedHashMap', 'Map') + `enum Day { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY }

static void fill(Map<Day, String> map) {
    map.put(Day.FRIDAY, "a");
    map.put(Day.MONDAY, "b");
    map.put(Day.WEDNESDAY, "c");
    System.out.println(map.keySet());
}

public static void main(String[] args) {
    fill(new EnumMap<>(Day.class));  // [MONDAY, WEDNESDAY, FRIDAY]
    fill(new LinkedHashMap<>());     // [FRIDAY, MONDAY, WEDNESDAY]
}` },
    4: { prompt: 'Utwórz dwa napisy przez new String("klucz"). Dodaj je do IdentityHashMap z wartościami 1 i 2. Wypisz size() i get() dla każdego.', hint: 'Treść jest taka sama, ale to dwa obiekty, więc == da false.', solution: imp('IdentityHashMap', 'Map') + `public static void main(String[] args) {
    String first = new String("klucz");
    String second = new String("klucz");
    Map<String, Integer> map = new IdentityHashMap<>();
    map.put(first, 1);
    map.put(second, 2);
    System.out.println(map.size());      // 2
    System.out.println(map.get(first));  // 1
    System.out.println(map.get(second)); // 2
}` },
    5: { prompt: 'Dwa napisy z new String("klucz") dodaj do HashMap z wartościami 1 i 2. Wypisz mapę. Czym różni się wynik od IdentityHashMap?', hint: 'HashMap pyta equals(), więc to jeden klucz.', solution: imp('HashMap', 'Map') + `public static void main(String[] args) {
    String first = new String("klucz");
    String second = new String("klucz");
    Map<String, Integer> map = new HashMap<>();
    map.put(first, 1);
    map.put(second, 2);
    System.out.println(map); // {klucz=2}, w IdentityHashMap byłyby dwa wpisy
}` },
    6: { prompt: 'Do WeakHashMap dodaj dwa klucze. Zostaw w zmiennej tylko jeden, poproś o sprzątanie przez System.gc() i wypisz rozmiar przed i po.', hint: 'Ustaw drugą zmienną na null. Wynik zwykle spadnie do 1, ale Java tego nie obiecuje.', solution: imp('Map', 'WeakHashMap') + `public static void main(String[] args) throws InterruptedException {
    Map<Object, String> map = new WeakHashMap<>();
    Object kept = new Object();
    Object dropped = new Object();
    map.put(kept, "zostaje");
    map.put(dropped, "może zniknąć");
    System.out.println(map.size()); // 2
    dropped = null;
    System.gc();
    Thread.sleep(200);
    System.out.println(map.size());           // zwykle 1
    System.out.println(map.containsKey(kept)); // true
}` },
    7: { prompt: 'W EnumMap zapisz dni wolne: SPRING 3, SUMMER 10, AUTUMN 2, WINTER 5. Wypisz sumę i porę z największą liczbą.', hint: 'Sumę policz po values(), a największy wpis w pętli po entrySet().', solution: imp('EnumMap', 'Map') + `enum Season { SPRING, SUMMER, AUTUMN, WINTER }

public static void main(String[] args) {
    Map<Season, Integer> free = new EnumMap<>(Season.class);
    free.put(Season.SPRING, 3);
    free.put(Season.SUMMER, 10);
    free.put(Season.AUTUMN, 2);
    free.put(Season.WINTER, 5);

    int sum = 0;
    for (int days : free.values()) sum += days;
    Season best = null;
    for (Map.Entry<Season, Integer> entry : free.entrySet()) {
        if (best == null || entry.getValue() > free.get(best)) best = entry.getKey();
    }
    System.out.println(sum + " " + best); // 20 SUMMER
}` },
    8: { prompt: 'Do IdentityHashMap dodaj dwa razy tę samą zmienną z napisem, z wartościami 1 i 2. Potem dodaj new String o tej samej treści. Wypisz size() po każdym kroku.', hint: 'Ta sama zmienna to ten sam obiekt, więc wartość się podmieni.', solution: imp('IdentityHashMap', 'Map') + `public static void main(String[] args) {
    String key = "abc";
    Map<String, Integer> map = new IdentityHashMap<>();
    map.put(key, 1);
    map.put(key, 2);
    System.out.println(map.size() + " " + map.get(key)); // 1 2
    map.put(new String("abc"), 3);
    System.out.println(map.size() + " " + map.get(key)); // 2 2
}` },
    9: { prompt: 'Sprawdź, które mapy przyjmą klucz null: HashMap, WeakHashMap, IdentityHashMap, EnumMap.', hint: 'Klucz null ma w każdej mapie ten sam zapis, więc zrób metodę test(Map<Day, String>).', solution: imp('EnumMap', 'HashMap', 'IdentityHashMap', 'Map', 'WeakHashMap') + `enum Day { MONDAY, TUESDAY }

static void test(Map<Day, String> map) {
    String name = map.getClass().getSimpleName();
    try {
        map.put(null, "x");
        System.out.println(name + ": " + map.get(null));
    } catch (NullPointerException e) {
        System.out.println(name + ": wyjątek");
    }
}

public static void main(String[] args) {
    test(new HashMap<>());            // x
    test(new WeakHashMap<>());        // x
    test(new IdentityHashMap<>());    // x
    test(new EnumMap<>(Day.class));   // wyjątek
}` },
    10: { prompt: 'Do HashMap, IdentityHashMap i WeakHashMap dodaj dwa razy new String("a"). Wypisz nazwę klasy i size(). Dla EnumMap dodaj dwa razy tę samą stałą.', hint: 'Trzymaj oba napisy w zmiennych, żeby WeakHashMap ich nie zgubiła.', solution: imp('EnumMap', 'HashMap', 'IdentityHashMap', 'Map', 'WeakHashMap') + `enum Letter { A, B }

static <K> void test(Map<K, Integer> map, K first, K second) {
    map.put(first, 1);
    map.put(second, 2);
    System.out.println(map.getClass().getSimpleName() + " " + map.size());
}

public static void main(String[] args) {
    String x = new String("a"), y = new String("a");
    test(new HashMap<>(), x, y);                         // 1
    test(new IdentityHashMap<>(), x, y);                 // 2
    test(new WeakHashMap<>(), x, y);                     // 1
    test(new EnumMap<>(Letter.class), Letter.A, Letter.A); // 1
}` },
    11: { prompt: 'Zamówienie ma stany NEW, IN_PROGRESS, DONE, CANCELLED. Z NEW można przejść do IN_PROGRESS i CANCELLED, z IN_PROGRESS do DONE i CANCELLED. Napisz canTransition(z, do).', hint: 'EnumMap<State, Set<State>>, a wartości przez EnumSet.of(...). Dla stanów końcowych użyj Set.of().', solution: imp('EnumMap', 'EnumSet', 'Map', 'Set') + `enum State { NEW, IN_PROGRESS, DONE, CANCELLED }

static final Map<State, Set<State>> ALLOWED = new EnumMap<>(Map.of(
    State.NEW, EnumSet.of(State.IN_PROGRESS, State.CANCELLED),
    State.IN_PROGRESS, EnumSet.of(State.DONE, State.CANCELLED)));

static boolean canTransition(State from, State to) {
    return ALLOWED.getOrDefault(from, Set.of()).contains(to);
}

public static void main(String[] args) {
    System.out.println(canTransition(State.NEW, State.IN_PROGRESS)); // true
    System.out.println(canTransition(State.NEW, State.DONE));        // false
    System.out.println(canTransition(State.DONE, State.NEW));        // false
}` },
    12: { prompt: 'Pogrupuj osoby według dnia pracy: Ala, Bartek i Filip w MONDAY, Celina w WEDNESDAY, Damian i Ewa w FRIDAY. Wypisz imiona dla każdego dnia.', hint: 'computeIfAbsent(dzień, k -> new ArrayList<>()).add(imię).', solution: imp('ArrayList', 'EnumMap', 'List', 'Map') + `enum Day { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY }

record Person(String name, Day day) { }

public static void main(String[] args) {
    List<Person> people = List.of(
        new Person("Ala", Day.MONDAY), new Person("Celina", Day.WEDNESDAY),
        new Person("Damian", Day.FRIDAY), new Person("Bartek", Day.MONDAY),
        new Person("Ewa", Day.FRIDAY), new Person("Filip", Day.MONDAY));
    Map<Day, List<String>> byDay = new EnumMap<>(Day.class);
    for (Person p : people) byDay.computeIfAbsent(p.day(), k -> new ArrayList<>()).add(p.name());
    System.out.println(byDay); // {MONDAY=[Ala, Bartek, Filip], WEDNESDAY=[Celina], FRIDAY=[Damian, Ewa]}
}` },
    13: { prompt: 'Każdy element listy wskazuje na następny. Napisz hasLoop(), która wykryje, że lista wraca do elementu, który już był. Sprawdź listę z kółkiem i listę 1, 2, 1 bez kółka.', hint: 'Zapamiętuj obiekty w zbiorze z IdentityHashMap. Dwa różne elementy z tą samą liczbą to nie kółko.', solution: imp('Collections', 'IdentityHashMap', 'Set') + `static class Node {
    final int value;
    Node next;

    Node(int value, Node next) {
        this.value = value;
        this.next = next;
    }

    @Override public boolean equals(Object o) { return o instanceof Node n && n.value == value; }
    @Override public int hashCode() { return value; }
}

static boolean hasLoop(Node start) {
    Set<Node> seen = Collections.newSetFromMap(new IdentityHashMap<>());
    for (Node n = start; n != null; n = n.next) {
        if (!seen.add(n)) return true;
    }
    return false;
}

public static void main(String[] args) {
    Node last = new Node(3, null);
    Node first = new Node(1, new Node(2, last));
    last.next = first;
    System.out.println(hasLoop(first)); // true

    Node straight = new Node(1, new Node(2, new Node(1, null)));
    System.out.println(hasLoop(straight)); // false, a HashSet dałby tu true
}` },
    14: { prompt: 'Napisz klasę Notes na WeakHashMap, która przechowuje uwagi do cudzych obiektów. Dodaj uwagi do 3 obiektów z tablicy, wyrzuć jeden z tablicy i po System.gc() wypisz liczbę uwag.', hint: 'Ustaw miejsce w tablicy na null. Zostaną zwykle 2 uwagi.', solution: imp('Map', 'WeakHashMap') + `static class Notes {
    private final Map<Object, String> notes = new WeakHashMap<>();

    void add(Object target, String note) { notes.put(target, note); }
    String get(Object target) { return notes.get(target); }
    int size() { return notes.size(); }
}

public static void main(String[] args) throws InterruptedException {
    Notes notes = new Notes();
    Object[] objects = new Object[3];
    for (int i = 0; i < 3; i++) {
        objects[i] = new Object();
        notes.add(objects[i], "uwaga " + i);
    }
    System.out.println(notes.size()); // 3
    objects[1] = null;
    System.gc();
    Thread.sleep(200);
    System.out.println(notes.size());          // zwykle 2
    System.out.println(notes.get(objects[0])); // uwaga 0
}` },
    15: { prompt: 'Porównaj czas 5 milionów par put() i get() na EnumMap i HashMap z kluczami Day. Powtórz 5 razy.', hint: 'Day.values() za każdym razem robi kopię tablicy. Wywołaj je raz, przed pomiarem.', solution: imp('EnumMap', 'HashMap', 'Map') + `enum Day { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY }

static final Day[] DAYS = Day.values();

static long time(Map<Day, Integer> map) {
    long start = System.nanoTime();
    for (int i = 0; i < 5_000_000; i++) {
        Day day = DAYS[i % DAYS.length];
        map.put(day, i);
        map.get(day);
    }
    return (System.nanoTime() - start) / 1_000_000;
}

public static void main(String[] args) {
    for (int i = 1; i <= 5; i++) { // patrz na ostatnie wyniki
        System.out.println(i + ". EnumMap " + time(new EnumMap<>(Day.class))
            + " ms, HashMap " + time(new HashMap<>()) + " ms");
    }
}` },
    16: { prompt: 'Dwie osoby mają w polu address ten sam obiekt adresu. Skopiuj obie tak, by kopie też miały wspólny adres, ale inny niż oryginał.', hint: 'Trzymaj w IdentityHashMap pary oryginał i kopia. Zanim skopiujesz adres, sprawdź, czy kopia już jest.', solution: imp('IdentityHashMap', 'Map') + `static class Address {
    String city;
    Address(String city) { this.city = city; }
}

static class Person {
    String name;
    Address address;
    Person(String name, Address address) {
        this.name = name;
        this.address = address;
    }
}

static Person copy(Person p, Map<Address, Address> copies) {
    Address address = copies.computeIfAbsent(p.address, a -> new Address(a.city));
    return new Person(p.name, address);
}

public static void main(String[] args) {
    Address home = new Address("Gdańsk");
    Person ala = new Person("Ala", home), jan = new Person("Jan", home);
    Map<Address, Address> copies = new IdentityHashMap<>();
    Person ala2 = copy(ala, copies), jan2 = copy(jan, copies);
    System.out.println(ala2.address == jan2.address); // true, dalej wspólny
    System.out.println(ala2.address == home);         // false, ale nowy
}` },
    17: { prompt: 'Zadania mają ważność HIGH, MEDIUM, LOW. Dla każdej zrób osobną kolejkę w EnumMap. Dodaj cztery zadania i wykonaj je od najważniejszych.', hint: 'Zapisz stałe w enumie od najważniejszej. Wtedy zwykła pętla po mapie idzie we właściwej kolejności.', solution: imp('ArrayDeque', 'EnumMap', 'Map', 'Queue') + `enum Priority { HIGH, MEDIUM, LOW }

public static void main(String[] args) {
    Map<Priority, Queue<String>> tasks = new EnumMap<>(Priority.class);
    for (Priority p : Priority.values()) tasks.put(p, new ArrayDeque<>());
    tasks.get(Priority.LOW).offer("sprzątanie");
    tasks.get(Priority.HIGH).offer("awaria");
    tasks.get(Priority.MEDIUM).offer("przegląd kodu");
    tasks.get(Priority.HIGH).offer("błąd płatności");

    for (Queue<String> queue : tasks.values()) {
        while (!queue.isEmpty()) System.out.println(queue.poll());
    }
    // awaria, błąd płatności, przegląd kodu, sprzątanie
}` },
    18: { prompt: 'Dodaj ten sam obiekt jako klucz do WeakHashMap i osobny do HashMap. Usuń swoje zmienne, wywołaj System.gc() i porównaj rozmiary.', hint: 'Użyj dwóch różnych obiektów. Gdyby klucz był wspólny, HashMap trzymałaby go przy życiu także dla drugiej mapy.', solution: imp('HashMap', 'Map', 'WeakHashMap') + `public static void main(String[] args) throws InterruptedException {
    Map<Object, String> weak = new WeakHashMap<>();
    Map<Object, String> strong = new HashMap<>();
    Object a = new Object(), b = new Object();
    weak.put(a, "x");
    strong.put(b, "x");
    a = null;
    b = null;
    System.gc();
    Thread.sleep(200);
    System.out.println("WeakHashMap: " + weak.size()); // zwykle 0
    System.out.println("HashMap: " + strong.size());   // zawsze 1
}` },
    19: { prompt: 'Role ADMIN, EDITOR i VIEWER mają prawa z READ, WRITE, DELETE. ADMIN ma wszystkie, EDITOR dwa pierwsze, VIEWER tylko READ. Napisz can(rola, prawo) i wypisz tabelę.', hint: 'EnumMap<Role, Set<Action>>, a zbiory przez EnumSet.allOf() i EnumSet.of().', solution: imp('EnumMap', 'EnumSet', 'Map', 'Set') + `enum Role { ADMIN, EDITOR, VIEWER }
enum Action { READ, WRITE, DELETE }

static final Map<Role, Set<Action>> RIGHTS = new EnumMap<>(Map.of(
    Role.ADMIN, EnumSet.allOf(Action.class),
    Role.EDITOR, EnumSet.of(Action.READ, Action.WRITE),
    Role.VIEWER, EnumSet.of(Action.READ)));

static boolean can(Role role, Action action) {
    return RIGHTS.getOrDefault(role, Set.of()).contains(action);
}

public static void main(String[] args) {
    for (Role role : Role.values()) {
        for (Action action : Action.values()) {
            System.out.println(role + " " + action + " " + can(role, action));
        }
    }
}` },
    20: { prompt: 'Zapamiętuj kwadraty liczb w IdentityHashMap<Integer, Integer>. Policz dwa razy kwadrat 5 i dwa razy kwadrat 1000. Ile wpisów powstanie? Zamień mapę na HashMap i porównaj.', hint: 'Dla 5 Java używa jednego gotowego obiektu, a dla 1000 zwykle tworzy nowy.', solution: imp('HashMap', 'IdentityHashMap', 'Map') + `static int square(Map<Integer, Integer> cache, int n) {
    return cache.computeIfAbsent(n, k -> k * k);
}

static void test(Map<Integer, Integer> cache) {
    for (int n : new int[]{5, 5, 1000, 1000}) square(cache, n);
    System.out.println(cache.getClass().getSimpleName() + " " + cache.size());
}

public static void main(String[] args) {
    test(new IdentityHashMap<>()); // 3: jeden dla 5 i dwa dla 1000
    test(new HashMap<>());         // 2
}` },
    21: { prompt: 'Światła zmieniają się: RED, GREEN, YELLOW i znowu RED. Zapisz to w EnumMap<Light, Light> i wypisz 7 kolejnych stanów od RED.', hint: 'Wartość to następny stan: current = next.get(current).', solution: imp('EnumMap', 'Map') + `enum Light { RED, GREEN, YELLOW }

public static void main(String[] args) {
    Map<Light, Light> next = new EnumMap<>(Map.of(
        Light.RED, Light.GREEN, Light.GREEN, Light.YELLOW, Light.YELLOW, Light.RED));
    Light current = Light.RED;
    for (int i = 0; i < 7; i++) {
        System.out.print(current + " ");
        current = next.get(current);
    }
    // RED GREEN YELLOW RED GREEN YELLOW RED
}` },
    22: { prompt: 'Zadania zależą od innych zadań. Sprawdź, czy nie ma błędnego koła, np. A czeka na B, B na C, a C na A. Sprawdź też układ bez koła, w którym dwa zadania czekają na to samo.', hint: 'Pamiętaj osobno zadania na bieżącej drodze i te już sprawdzone. Koło jest wtedy, gdy trafisz na zadanie z bieżącej drogi.', solution: imp('ArrayList', 'Collections', 'IdentityHashMap', 'List', 'Set') + `static class Task {
    final String name;
    final List<Task> waitsFor = new ArrayList<>();

    Task(String name) { this.name = name; }
}

static Set<Task> identitySet() { return Collections.newSetFromMap(new IdentityHashMap<>()); }

static boolean hasCycle(Task task, Set<Task> onPath, Set<Task> checked) {
    if (onPath.contains(task)) return true;
    if (checked.contains(task)) return false;
    onPath.add(task);
    for (Task other : task.waitsFor) {
        if (hasCycle(other, onPath, checked)) return true;
    }
    onPath.remove(task);
    checked.add(task);
    return false;
}

public static void main(String[] args) {
    Task a = new Task("A"), b = new Task("B"), c = new Task("C"), d = new Task("D");
    a.waitsFor.add(b);
    a.waitsFor.add(c);
    b.waitsFor.add(d);
    c.waitsFor.add(d);
    System.out.println(hasCycle(a, identitySet(), identitySet())); // false
    d.waitsFor.add(a);
    System.out.println(hasCycle(a, identitySet(), identitySet())); // true
}` },
    23: { prompt: 'Do WeakHashMap dodaj 5 kluczy, które trzymasz też na liście, i 5 utworzonych wprost w put(). Po System.gc() wypisz rozmiar i sprawdź, czy klucze z listy są wszystkie.', hint: 'Klucza utworzonego w put() nikt poza mapą nie trzyma.', solution: imp('ArrayList', 'List', 'Map', 'WeakHashMap') + `public static void main(String[] args) throws InterruptedException {
    Map<Object, byte[]> data = new WeakHashMap<>();
    List<Object> kept = new ArrayList<>();
    for (int i = 0; i < 5; i++) {
        Object key = new Object();
        kept.add(key);
        data.put(key, new byte[100]);
        data.put(new Object(), new byte[100]);
    }
    System.gc();
    Thread.sleep(200);
    System.out.println(data.size());                       // zwykle 5
    System.out.println(data.keySet().containsAll(kept));   // true
}` },
    24: { prompt: 'Sprawdź, czy napis ma postać: a, potem dowolnie wiele b (także zero), potem c. Użyj tabeli stanów w EnumMap. Sprawdź abc, abbbc, ac, ba i abcb.', hint: 'Stany: START, AFTER_A, DONE. Dla każdego zapisz, który znak dokąd prowadzi. Brak przejścia oznacza zły napis.', solution: imp('EnumMap', 'Map') + `enum State { START, AFTER_A, DONE }

static final Map<State, Map<Character, State>> TABLE = new EnumMap<>(Map.of(
    State.START, Map.of('a', State.AFTER_A),
    State.AFTER_A, Map.of('b', State.AFTER_A, 'c', State.DONE),
    State.DONE, Map.of()));

static boolean matches(String text) {
    State state = State.START;
    for (char c : text.toCharArray()) {
        state = TABLE.get(state).get(c);
        if (state == null) return false;
    }
    return state == State.DONE;
}

public static void main(String[] args) {
    for (String s : new String[]{"abc", "abbbc", "ac", "ba", "abcb"}) {
        System.out.println(s + " " + matches(s)); // true, true, true, false, false
    }
}` },
    25: { prompt: 'Produkty należą do kategorii ELECTRONICS, FOOD, CLOTHING, BOOKS. Dodaj laptop (dwa razy), telefon, chleb, masło i książkę. Dla każdej kategorii, także pustej, wypisz liczbę i nazwy bez powtórek.', hint: 'Wartością niech będzie TreeSet. Na początku dodaj pusty zbiór dla każdej kategorii.', solution: imp('EnumMap', 'Map', 'Set', 'TreeSet') + `enum Category { ELECTRONICS, FOOD, CLOTHING, BOOKS }

public static void main(String[] args) {
    Map<Category, Set<String>> stock = new EnumMap<>(Category.class);
    for (Category c : Category.values()) stock.put(c, new TreeSet<>());
    stock.get(Category.ELECTRONICS).add("laptop");
    stock.get(Category.ELECTRONICS).add("telefon");
    stock.get(Category.ELECTRONICS).add("laptop"); // powtórka
    stock.get(Category.FOOD).add("chleb");
    stock.get(Category.FOOD).add("masło");
    stock.get(Category.BOOKS).add("Java od zera");
    stock.forEach((c, names) -> System.out.println(c + " " + names.size() + " " + names));
    // ELECTRONICS 2 [laptop, telefon], FOOD 2 [chleb, masło], CLOTHING 0 [], BOOKS 1 [Java od zera]
}` },
    26: { prompt: 'Policz silnię z zapamiętywaniem wyników. Klucze to napisy "n=5" sklejane w locie. Wywołaj ją dwa razy dla 5 na HashMap i na IdentityHashMap. Policz, ile razy naprawdę liczono.', hint: 'Sklejony napis to za każdym razem nowy obiekt, więc == nigdy go nie znajdzie.', solution: imp('HashMap', 'IdentityHashMap', 'Map') + `static int calculations;

static long factorial(int n, Map<String, Long> cache) {
    String key = "n=" + n;
    Long known = cache.get(key);
    if (known != null) return known;
    calculations++;
    long result = n <= 1 ? 1 : n * factorial(n - 1, cache);
    cache.put(key, result);
    return result;
}

static void test(Map<String, Long> cache) {
    calculations = 0;
    factorial(5, cache);
    long result = factorial(5, cache);
    System.out.println(cache.getClass().getSimpleName() + " " + result + ", liczono: " + calculations);
}

public static void main(String[] args) {
    test(new HashMap<>());         // 120, liczono: 5
    test(new IdentityHashMap<>()); // 120, liczono: 10
}` },
    27: { prompt: 'Zapisz opisy klas String, Integer i ArrayList w WeakHashMap<Class<?>, String>. Wypisz je. Czemu słabe klucze mają tu sens w programie z wtyczkami?', hint: 'Po wyłączeniu wtyczki jej klasy mogą zniknąć z pamięci, o ile nikt ich nie trzyma. HashMap by je trzymała.', solution: imp('ArrayList', 'Map', 'WeakHashMap') + `public static void main(String[] args) {
    Map<Class<?>, String> info = new WeakHashMap<>();
    info.put(String.class, "napis");
    info.put(Integer.class, "liczba w obiekcie");
    info.put(ArrayList.class, "lista na tablicy");
    info.forEach((type, text) -> System.out.println(type.getSimpleName() + ": " + text));
    System.gc();
    System.out.println(info.size()); // 3, bo tych klas Java nie usuwa
    // klasę z wyłączonej wtyczki mapa pozwoli usunąć razem z opisem
}` },
    28: { prompt: 'Serwer obsługuje GET /users i /posts oraz POST /users. Zapisz to w EnumMap i napisz dispatch(metoda, ścieżka): 200, gdy pasuje, 405, gdy ścieżka istnieje tylko dla innej metody, 404, gdy nie ma jej wcale.', hint: 'Najpierw zajrzyj do zbioru danej metody, a potem sprawdź wszystkie values().', solution: imp('EnumMap', 'Map', 'Set') + `enum HttpMethod { GET, POST, PUT, DELETE }

static final Map<HttpMethod, Set<String>> ROUTES = new EnumMap<>(Map.of(
    HttpMethod.GET, Set.of("/users", "/posts"),
    HttpMethod.POST, Set.of("/users")));

static int dispatch(HttpMethod method, String path) {
    if (ROUTES.getOrDefault(method, Set.of()).contains(path)) return 200;
    for (Set<String> paths : ROUTES.values()) {
        if (paths.contains(path)) return 405;
    }
    return 404;
}

public static void main(String[] args) {
    System.out.println(dispatch(HttpMethod.GET, "/users"));  // 200
    System.out.println(dispatch(HttpMethod.PUT, "/users"));  // 405
    System.out.println(dispatch(HttpMethod.GET, "/orders")); // 404
}` },
    29: { prompt: 'Zmierz 2 miliony par put() i get() na HashMap, EnumMap, IdentityHashMap i WeakHashMap, na tych samych kluczach z enuma o 8 stałych. Zrób 5 rund i wypisz ostatnią.', hint: 'Uczciwie porównasz tylko te same klucze i tę samą liczbę operacji.', solution: imp('EnumMap', 'HashMap', 'IdentityHashMap', 'List', 'Map', 'WeakHashMap') + `enum Key { A, B, C, D, E, F, G, H }

static final Key[] KEYS = Key.values();

static long time(Map<Key, Integer> map) {
    long start = System.nanoTime();
    for (int i = 0; i < 2_000_000; i++) {
        Key key = KEYS[i % KEYS.length];
        map.put(key, i);
        map.get(key);
    }
    return (System.nanoTime() - start) / 1_000_000;
}

public static void main(String[] args) {
    for (int round = 1; round <= 5; round++) {
        List<Map<Key, Integer>> maps = List.of(new HashMap<>(), new EnumMap<>(Key.class),
            new IdentityHashMap<>(), new WeakHashMap<>());
        for (Map<Key, Integer> map : maps) {
            long ms = time(map);
            if (round == 5) System.out.println(map.getClass().getSimpleName() + " " + ms + " ms");
        }
    }
}` },
    30: { prompt: 'Zrób pamięć na dwóch poziomach w EnumMap<Level, Map<String, String>>. FAST mieści 2 wpisy i usuwa najdawniej używany, SLOW mieści wszystkie. get() szuka najpierw w FAST, a znalezione w SLOW kopiuje do FAST. Wypisz, skąd pochodzi wynik.', hint: 'FAST zrób z LinkedHashMap z accessOrder i removeEldestEntry(). WeakHashMap się nie nadaje, bo nie ma limitu i gubi wpisy w nieznanej chwili.', solution: imp('EnumMap', 'HashMap', 'LinkedHashMap', 'Map') + `enum Level { FAST, SLOW }

static class TwoLevelCache {
    private final Map<Level, Map<String, String>> levels = new EnumMap<>(Level.class);

    TwoLevelCache() {
        levels.put(Level.FAST, new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
                return size() > 2;
            }
        });
        levels.put(Level.SLOW, new HashMap<>());
    }

    void put(String key, String value) {
        for (Map<String, String> level : levels.values()) level.put(key, value);
    }

    String get(String key) {
        for (Map.Entry<Level, Map<String, String>> level : levels.entrySet()) { // najpierw FAST
            String value = level.getValue().get(key);
            if (value != null) {
                levels.get(Level.FAST).put(key, value);
                return value + " z " + level.getKey();
            }
        }
        return null;
    }
}

public static void main(String[] args) {
    TwoLevelCache cache = new TwoLevelCache();
    cache.put("a", "1");
    cache.put("b", "2");
    cache.put("c", "3"); // z FAST wypada a
    System.out.println(cache.get("c")); // 3 z FAST
    System.out.println(cache.get("a")); // 1 z SLOW
    System.out.println(cache.get("a")); // 1 z FAST
    System.out.println(cache.get("x")); // null
}` },
  },
  quiz: {
    1: Q('A', 'Kluczami mapy są dni tygodnia z enuma. Którą mapę wybrać?', ['EnumMap', 'IdentityHashMap', 'WeakHashMap', 'Hashtable'], 'Zrobiono ją właśnie do tego. Zna z góry wszystkie możliwe klucze.'),
    2: Q('D', 'Skąd EnumMap wie, gdzie leży wartość dla PT?', ['Liczy hashCode()', 'Przegląda wszystkie wpisy', 'Porównuje nazwy', 'Z numeru stałej w enumie'], 'Numer to miejsce w tablicy, więc trafia od razu. Ten numer zwraca ordinal().'),
    3: Q('A', 'Enum ma 5 stałych albo 500. Jak zmieni to czas get() w EnumMap?', ['Wcale', 'Będzie 100 razy dłuższy', 'Będzie krótszy', 'Podwoi się'], 'Zawsze sięga do jednego miejsca w tablicy.'),
    4: Q('B', 'Co wypisze:', ['[SR, PON]', '[PON, SR]', '[PON, WT, SR]', 'losowo'], 'Kolejność bierze się z enuma, a nie z dodawania. WT nie ma wpisu, więc go nie widać.', M(DZIEN, 'Map<Dzien, String> m = new EnumMap<>(Dzien.class);\nm.put(Dzien.SR, "x");\nm.put(Dzien.PON, "y");\nSystem.out.println(m.keySet());')),
    5: Q('D', 'EnumMap: put(null, "x"). Co się stanie?', ['Wpis trafi na początek', 'Nic', 'Kod się nie skompiluje', 'Poleci NullPointerException'], 'null nie jest żadną stałą, więc nie ma numeru. Wartość null jest dozwolona.'),
    6: Q('B', 'new EnumMap<>() się nie kompiluje. Co wpisać w nawias?', ['Liczbę dni', 'Dzien.class', '"Dzien"', 'new Dzien()'], 'Mapa musi poznać enum, żeby przygotować tablicę na wszystkie stałe.'),
    7: Q('A', 'W kodzie jest HashMap<Status, Integer>, a Status to enum. Co zyskasz po zmianie na EnumMap?', ['Szybkość i stałą kolejność', 'Bezpieczeństwo dla wątków', 'Miejsce na klucz null', 'Możliwość dodania nowych statusów'], 'Reszta kodu zostaje bez zmian, bo obie to Map.'),
    8: Q('C', 'Czy w jednej EnumMap mogą być klucze Dzien i Miesiac?', ['Tak, oba to enumy', 'Tak, jeśli mają różne nazwy', 'Nie, mapa zna tylko jeden enum', 'Nie, bo Miesiac ma 12 stałych'], 'Numer 0 znaczyłby i poniedziałek, i styczeń.'),
    9: Q('C', 'Metoda przyjmuje Map<Dzien, String>. Czy podasz jej EnumMap?', ['Nie, trzeba HashMap', 'Tylko po skopiowaniu', 'Tak, EnumMap to też Map', 'Tylko pustą'], 'Dlatego zmienne i parametry zapisuj jako Map, a klasę wybierz przy new.'),
    10: Q('A', 'Czemu dwie stałe z enuma nigdy się w EnumMap nie pomylą?', ['Każda ma własny numer', 'Mają różne długości nazw', 'Mapa sortuje je po nazwie', 'Każda ma własną mapę'], 'W HashMap różne klucze mogą trafić w to samo miejsce i trzeba je porównać. Tu to niemożliwe.'),
    11: Q('A', 'Kiedy IdentityHashMap uzna, że klucz już jest?', ['Gdy to dokładnie ten sam obiekt', 'Gdy equals() da true', 'Gdy hashCode() jest równy', 'Gdy nazwy są takie same'], 'Porównuje przez ==. Kopia z taką samą treścią to dla niej nowy klucz.'),
    12: Q('C', 'Klasa ma własne equals() i hashCode(). Czy IdentityHashMap ich użyje?', ['Tak, obu', 'Tylko hashCode()', 'Nie, żadnej', 'Tylko equals()'], 'Bierze System.identityHashCode(), czyli liczbę niezależną od treści obiektu.'),
    13: Q('C', 'Czemu ostrożnie podawać IdentityHashMap cudzej metodzie, która przyjmuje Map?', ['Nie skompiluje się', 'Metoda ją wyczyści', 'Metoda zwykle liczy na equals()', 'Jest za duża'], 'Ktoś zapyta o klucz „ala” i go nie znajdzie, choć widzi go w wydruku.'),
    14: Q('C', 'Co wypisze:', ['1', '0', '2', 'wyjątek'], 'new tworzy dwa osobne napisy. Treść się tu nie liczy.', M('', 'Map<String, Integer> m = new IdentityHashMap<>();\nm.put(new String("x"), 1);\nm.put(new String("x"), 2);\nSystem.out.println(m.size());')),
    15: Q('B', 'Kiedy IdentityHashMap ma sens?', ['Gdy klucze to imiona', 'Gdy sprawdzasz, czy ten obiekt już był', 'Gdy potrzebna jest kolejność', 'Gdy mapa ma być mała'], 'Przydaje się przy kopiowaniu obiektów, które wskazują na siebie w kółko.'),
    16: Q('A', 'Do IdentityHashMap dodajesz dwa razy tę samą zmienną s, z wartością 1 i 2. Co zostanie?', ['Jeden wpis z 2', 'Dwa wpisy', 'Jeden wpis z 1', 'Nic'], 'Zmienna wskazuje ciągle na ten sam obiekt, więc wartość się podmienia.'),
    17: Q('B', 'Użytkownik wpisuje imię, a ty szukasz go w IdentityHashMap. Co się stanie?', ['Znajdziesz je zawsze', 'Nie znajdziesz, bo to nowy napis', 'Poleci wyjątek', 'Znajdziesz podobne imię'], 'Wczytany napis to inny obiekt niż ten w mapie. Tu potrzebna jest HashMap.'),
    18: Q('D', 'Co wypisze:', ['true true', 'false false', 'false true', 'true false'], 'Obiekty dla liczb od -128 do 127 są wspólne. Dla 1000 zwykle powstają dwa.', M('', 'Integer a = 100, b = 100;\nInteger c = 1000, d = 1000;\nSystem.out.println((a == b) + " " + (c == d));')),
    19: Q('D', 'Dwa różne elementy listy mają taką samą nazwę i equals() daje true. Czym sprawdzić, czy lista się zapętla?', ['HashSet', 'TreeSet', 'List.contains()', 'IdentityHashMap'], 'HashSet uznałby drugi element za powtórkę i zgłosił kółko, którego nie ma.'),
    20: Q('D', 'W jakiej kolejności pętla idzie po IdentityHashMap?', ['Dodawania', 'Alfabetycznej', 'Wartości', 'Nieobiecanej'], 'Może być inna przy każdym uruchomieniu programu. Tak samo nie licz na kolejność w HashMap.'),
    21: Q('D', 'Co wyróżnia WeakHashMap?', ['Ma słabe hasła', 'Mieści mało wpisów', 'Porównuje przez ==', 'Nie trzyma kluczy przy życiu'], 'Gdy nikt inny nie używa klucza, Java może go usunąć z pamięci razem z wpisem.'),
    22: Q('B', 'Klucza z WeakHashMap nie trzyma już żadna zmienna. Co będzie z wpisem?', ['Zostanie na zawsze', 'Zniknie, ale nie wiadomo kiedy', 'Zniknie w tej samej chwili', 'Zamieni się w null'], 'Dopiero gdy Java posprząta pamięć. Do tego czasu wpis może być widoczny.'),
    23: Q('D', 'Wywołujesz System.gc(). Co to zmienia?', ['Pamięć na pewno się wyczyści', 'Program się zatrzyma', 'WeakHashMap będzie pusta', 'Prosisz Javę o sprzątanie'], 'Może ją zignorować. Nie buduj na tym działania programu.'),
    24: Q('C', 'Która z trzech map z tej lekcji odrzuca klucz null?', ['WeakHashMap', 'IdentityHashMap', 'EnumMap', 'Wszystkie'], 'Dwie pierwsze zachowują się tu jak HashMap i przyjmą jeden klucz null.'),
    25: Q('D', 'Chcesz dopisać uwagi do obiektów z cudzej biblioteki i nie blokować ich usuwania. Która mapa?', ['HashMap', 'EnumMap', 'TreeMap', 'WeakHashMap'], 'HashMap trzymałaby te obiekty w pamięci, dopóki sama istnieje.'),
    26: Q('B', 'Kod liczy na to, że wpis z WeakHashMap zniknie po minucie. Co jest źle?', ['Trzeba czekać dwie minuty', 'Chwila usunięcia jest nieznana', 'Wpisy nigdy nie znikają', 'Minuta to za długo'], 'Może to być sekunda albo godzina. Gdy liczy się czas, użyj np. biblioteki Caffeine.'),
    27: Q('C', 'Które porównanie pasuje do WeakHashMap?', ['Sejf z kluczem', 'Szafka z półką na każdy dzień', 'Notatka przyklejona do paczki', 'Kolejka do kasy'], 'Paczka znika i notatka razem z nią. Druga odpowiedź pasuje do EnumMap.'),
    28: Q('A', 'W WeakHashMap kluczem jest "abc" wpisane wprost w kodzie. Czy wpis zniknie?', ['Raczej nie, Java trzyma takie napisy', 'Tak, przy pierwszym sprzątaniu', 'Tak, po 3 sekundach', 'Zależy od długości napisu'], 'Napisy z kodu są wspólne dla programu. Taki klucz nie nadaje się do słabej mapy.'),
    29: Q('B', 'W WeakHashMap jest klucz K, a jego wartość to obiekt, który ma pole wskazujące na K. Co z tego?', ['Wpis zniknie szybciej', 'Wpis nie zniknie', 'Poleci wyjątek', 'Mapa się zapętli'], 'Mapa trzyma wartość, a wartość trzyma klucz. K jest więc cały czas używany.'),
    30: Q('B', 'Wpis był w WeakHashMap sekundę temu, a teraz get() daje null. Czy to błąd Javy?', ['Tak, trzeba zgłosić', 'Nie, klucz mógł zostać usunięty', 'Tak, mapa się zepsuła', 'Nie, get() działa tylko raz'], 'Zapytałeś pewnie nowym, równym kluczem, a tamtego nikt już nie trzymał.'),
    31: Q('C', 'Potrzebujesz mapy z kluczami od A do Z. Która?', ['HashMap', 'WeakHashMap', 'TreeMap', 'IdentityHashMap'], 'Pozostałe nie obiecują żadnej kolejności.'),
    32: Q('C', 'Co wypisze:', ['{}', '{PON=0}', '{PON=null}', 'wyjątek'], 'Zakaz null dotyczy klucza. Wartość null jest tu dozwolona.', M(DZIEN, 'Map<Dzien, Integer> m = new EnumMap<>(Dzien.class);\nm.put(Dzien.PON, null);\nSystem.out.println(m);')),
    33: Q('B', 'Zliczasz zamówienia według statusu. Status to enum. Jak zapisać mapę?', ['new TreeMap<>(Status.class)', 'new EnumMap<>(Status.class)', 'new EnumMap<>()', 'new Status<>()'], 'Dostaniesz przy okazji wydruk w kolejności statusów z enuma.'),
    34: Q('B', 'EnumMap z licznikami ma obsłużyć kilka wątków. Co zrobić?', ['Nic, jest bezpieczna', 'Osłonić ją lub wziąć ConcurrentHashMap', 'Dodać więcej stałych', 'Zamienić na WeakHashMap'], 'Można użyć Collections.synchronizedMap(). Żadna z trzech map nie chroni sama.'),
    35: Q('C', 'Która mapa jest najstarsza i dziś zwykle się jej nie wybiera?', ['TreeMap', 'EnumMap', 'Hashtable', 'LinkedHashMap'], 'Zakłada blokadę przy każdej metodzie. Zastępuje ją HashMap albo ConcurrentHashMap.'),
    36: Q('C', 'size() dało 10, a chwilę później 7, choć nikt nic nie usuwał. Jaka to mapa?', ['TreeMap', 'IdentityHashMap', 'WeakHashMap', 'EnumMap'], 'Trzy klucze przestały być używane i zniknęły razem z wpisami.'),
    37: Q('A', 'Co wypisze:', ['1 2', '2 2', '1 1', '2 1'], 'HashMap pyta equals(), więc to jeden klucz. IdentityHashMap widzi dwa obiekty.', M('', 'String a = new String("x"), b = new String("x");\nMap<String, Integer> h = new HashMap<>();\nMap<String, Integer> i = new IdentityHashMap<>();\nh.put(a, 1);\nh.put(b, 2);\ni.put(a, 1);\ni.put(b, 2);\nSystem.out.println(h.size() + " " + i.size());')),
    38: Q('B', 'Która mapa pokaże wpisy w kolejności dodawania?', ['HashMap', 'LinkedHashMap', 'EnumMap', 'TreeMap'], 'EnumMap i TreeMap też mają stałą kolejność, ale własną.'),
    39: Q('D', 'Potrzebujesz zwykłej mapy bez szczególnych wymagań. Która?', ['WeakHashMap', 'IdentityHashMap', 'TreeMap', 'HashMap'], 'Pozostałe wybierasz, gdy masz konkretny powód.'),
    40: Q('C', 'Która mapa porównuje klucze przez compareTo() lub komparator?', ['HashMap', 'EnumMap', 'TreeMap', 'IdentityHashMap'], 'Musi wiedzieć, który klucz jest mniejszy. HashMap wystarczy odpowiedź, czy są równe.'),
    41: Q('D', 'EnumMap i TreeMap mają te same klucze z enuma. Czy pętla da inną kolejność?', ['Tak, TreeMap sortuje po nazwie', 'Tak, EnumMap miesza', 'Tak, TreeMap odwraca', 'Nie, taką samą'], 'Stałe porównuje się po ich numerach w enumie. EnumMap jest tu po prostu szybsza.'),
    42: Q('B', 'Co wypisze:', ['2', '1', '0', 'wyjątek'], 'Dwa takie same napisy wpisane w kodzie to jeden wspólny obiekt.', M('', 'Map<String, Integer> m = new IdentityHashMap<>();\nString a = "x";\nString b = "x";\nm.put(a, 1);\nm.put(b, 2);\nSystem.out.println(m.size());')),
    43: Q('B', 'Dodajesz do WeakHashMap klucz null. Czy taki wpis zniknie sam?', ['Tak, od razu', 'Nie, null nie jest obiektem do usunięcia', 'Tak, po System.gc()', 'Nie da się go dodać'], 'Mapa trzyma pod nim swój własny, stały klucz.'),
    44: Q('A', 'Co wypisze:', ['null false', 'wyjątek', 'null true', 'false null'], 'Pytać o null wolno, odpowiedź brzmi „nie ma”. Wyjątek rzuca dopiero put().', M(DZIEN, 'Map<Dzien, String> m = new EnumMap<>(Dzien.class);\nSystem.out.println(m.get(null) + " " + m.containsKey(null));')),
    45: Q('B', 'Kluczem w IdentityHashMap jest osoba, a ty zmieniasz jej imię. Czy get() ją znajdzie?', ['Nie, hashCode() się zmienił', 'Tak, to dalej ten sam obiekt', 'Tylko po ponownym put()', 'Poleci wyjątek'], 'W HashMap taka zmiana mogłaby zgubić wpis, bo liczy się tam treść.'),
    46: Q('D', 'Dla każdej stałej enuma o 4 wartościach robisz put(s, 0). Co da size()?', ['0', '1', '3', '4'], 'Zero jako wartość to zwykły wpis. Dzięki temu w raporcie zobaczysz też statusy bez zamówień.'),
    47: Q('A', 'Kopiujesz HashMap z 3 napisami do IdentityHashMap. Ile będzie wpisów?', ['3', '0', '6', '1'], 'Klucze to te same obiekty. Inaczej zadziała dopiero szukanie po nowym, równym napisie.'),
    48: Q('D', 'W planie nie ma niedzieli. Jak dostać „wolne” zamiast null?', ['plan.get(ND, "wolne")', 'plan.put(ND)', 'plan.orElse("wolne")', 'plan.getOrDefault(ND, "wolne")'], 'Nic przy tym nie dodaje do mapy. Działa w każdej Map.'),
    49: Q('D', 'Usuwasz w pętli po EnumMap wpis dla innej stałej. Co się stanie?', ['Poleci ConcurrentModificationException', 'Mapa się wyczyści', 'Program zawiśnie', 'Pętla pójdzie dalej bez wyjątku'], 'EnumMap nie pilnuje zmian w trakcie. W HashMap spodziewaj się wyjątku, więc lepiej używaj removeIf().'),
    50: Q('D', 'Trzymasz klucz w zmiennej i pytasz WeakHashMap o jego wpis. Czy może zniknąć?', ['Tak, w każdej chwili', 'Tak, po minucie', 'Tak, po System.gc()', 'Nie, dopóki klucz jest używany'], 'Java usuwa tylko obiekty, do których program nie ma już drogi.'),
    51: Q('A', 'Chodzisz po obiektach, które wskazują na siebie w kółko. Po co zapamiętujesz odwiedzone?', ['Żeby nie chodzić bez końca', 'Żeby je posortować', 'Żeby zużyć mniej pamięci', 'Żeby zmienić ich nazwy'], 'Bez tego program skończy się na StackOverflowError albo wcale.'),
    52: Q('B', 'Kopiujesz dwie osoby, które mają wspólny obiekt adresu. Co trzymać w IdentityHashMap?', ['Osoba i jej imię', 'Oryginał adresu i jego kopia', 'Adres i liczba osób', 'Kopia i jej numer'], 'Przy drugiej osobie użyjesz gotowej kopii. Bez tego kopie miałyby dwa osobne adresy.'),
    53: Q('C', 'Zamówienie może przejść tylko do niektórych stanów. Jak to zapisać?', ['Map<String, String>', 'List<Stan>', 'EnumMap<Stan, Set<Stan>>', 'Stack<Stan>'], 'Pod każdym stanem leży zbiór dozwolonych następnych. Wystarczy potem contains().'),
    54: Q('C', 'Pamięć ma mały, szybki poziom i duży, wolny. Wynik był w wolnym. Co zrobić?', ['Usunąć go z wolnego', 'Wyczyścić szybki', 'Skopiować go też do szybkiego', 'Nic'], 'Dopiero co użyty wynik pewnie przyda się znowu.'),
    55: Q('C', 'Ktoś zrobił pamięć podręczną na WeakHashMap z kluczami sklejanymi w locie. Co się stanie?', ['Zadziała idealnie', 'Klucze będą się mnożyć bez końca', 'Wpisy znikną, zanim się przydadzą', 'Poleci wyjątek'], 'Sklejonego klucza nikt poza mapą nie trzyma. Lepsza jest pamięć z limitem.'),
    56: Q('A', 'Mierzysz EnumMap i HashMap na kluczach z enuma. Czego się spodziewać?', ['EnumMap wyjdzie zwykle szybciej', 'HashMap będzie 10 razy szybsza', 'Będzie remis co do milisekundy', 'EnumMap zużyje cały dysk'], 'Nie liczy hashCode() i nie szuka w kubełkach. Przy kilku wpisach różnicy nie odczujesz.'),
    57: Q('A', 'Zapamiętujesz wyniki w IdentityHashMap<Integer, Long>. Liczysz dwa razy dla 5000. Co się stanie?', ['Policzy dwa razy', 'Policzy raz', 'Rzuci wyjątek', 'Zwróci 0'], 'Każde 5000 to zwykle nowy obiekt, więc wpisu nie znajdzie. Dla 5 by zadziałało, co tylko myli.'),
    58: Q('D', 'W magazynie nazwy w kategorii nie mogą się powtarzać. Jaki typ mapy?', ['Map<Kategoria, String>', 'Map<Kategoria, List<String>>', 'Map<Kategoria, Integer>', 'Map<Kategoria, Set<String>>'], 'Zbiór sam odrzuci powtórkę. Lista przyjęłaby ją bez słowa.'),
    59: Q('C', 'Serwer ma mapę: GET, POST, DELETE na listę ścieżek. Czemu klucz to enum, a nie String?', ['String nie może być kluczem', 'Enum zajmuje mniej linii', 'Literówkę wykryje kompilator', 'Enum można zmieniać w trakcie'], 'Napis „GTE” by przeszedł i nic by nie działało. HttpMethod.GTE się nie skompiluje.'),
    60: Q('A', 'Trzy kolejki zadań według ważności w EnumMap. Jak ułożyć stałe, by zwykła pętla zaczynała od najważniejszych?', ['WYSOKA, SREDNIA, NISKA', 'NISKA, SREDNIA, WYSOKA', 'Alfabetycznie', 'Bez znaczenia'], 'Pętla idzie tak, jak zapisano enum. Uważaj, gdy ktoś później zmieni tę kolejność.'),
    61: Q('B', 'Dwa wątki piszą do jednej WeakHashMap. Co jej potrzeba?', ['Nic', 'Osłony z Collections.synchronizedMap()', 'Enuma', 'Częstszego System.gc()'], 'Sama nie ma żadnych blokad, tak jak HashMap.'),
    62: Q('C', 'Gotowa wersja IdentityHashMap dla wielu wątków w standardowej Javie. Jak się nazywa?', ['ConcurrentIdentityMap', 'IdentityTable', 'Nie ma takiej', 'WeakHashMap'], 'Trzeba ją osłonić przez synchronizedMap() albo dać każdemu wątkowi własną.'),
    63: Q('A', 'EnumMap wypełniasz raz przy starcie i potem wiele wątków tylko czyta. Czy trzeba blokad?', ['Nie, nikt jej już nie zmienia', 'Tak, przy każdym get()', 'Tak, bo to enum', 'Nie, EnumMap jest bezpieczna zawsze'], 'Zapisz ją w polu static final, wtedy wątki zobaczą ją gotową. Kłopot sprawiają dopiero zmiany.'),
    64: Q('A', 'Wpisy z WeakHashMap nie znikają, choć nie trzymasz kluczy. Gdzie szukać przyczyny?', ['Czy wartość nie wskazuje na klucz', 'Czy klucz ma długą nazwę', 'Czy mapa ma ponad 16 wpisów', 'Czy jest w niej enum'], 'Wartość jest trzymana normalnie, więc przez nią klucz też pozostaje w użyciu.'),
    65: Q('B', 'Potrzebujesz tylko zbioru dni, bez wartości. Czego użyć?', ['EnumMap z wartościami null', 'EnumSet', 'IdentityHashMap', 'List<Dzien>'], 'Działa na tym samym pomyśle z numerami stałych. Tworzysz go np. przez EnumSet.of(PON, SR).'),
    66: Q('D', 'Program ma wtyczki i mapę z opisem ich klas. Czemu WeakHashMap?', ['Klasy nie mają equals()', 'Szybciej ładuje wtyczki', 'Sortuje klasy', 'Pozwala usunąć klasy wyłączonej wtyczki'], 'HashMap trzymałaby je w pamięci. Po wielu włączeniach i wyłączeniach zabrakłoby miejsca.'),
    67: Q('B', 'Test sprawdza, że po System.gc() WeakHashMap ma dokładnie 0 wpisów. Co o nim powiesz?', ['Jest dobry', 'Może czasem nie przejść', 'Nigdy nie przejdzie', 'Nie skompiluje się'], 'Sprzątanie to tylko prośba i może przyjść później. Taki test zależy od szczęścia.'),
    68: Q('C', 'Zapisujesz wynik funkcji, żeby nie liczyć go drugi raz. Jak się to nazywa?', ['Rekurencja', 'Synchronizacja', 'Memoizacja', 'Serializacja'], 'Kluczem są dane wejściowe, a wartością wynik. Najczęściej wystarcza HashMap.'),
    69: Q('B', 'Czemu do zapamiętywania wyników bierze się HashMap, a nie IdentityHashMap?', ['HashMap ma więcej metod', 'Liczy się treść klucza, a nie obiekt', 'IdentityHashMap jest wolna', 'HashMap trzyma kolejność'], 'Drugie pytanie o to samo przychodzi zwykle z nowym obiektem.'),
    70: Q('C', 'Którą z tych trzech map spotkasz w zwykłym programie najczęściej?', ['IdentityHashMap', 'WeakHashMap', 'EnumMap', 'Wszystkie tak samo'], 'Statusy, role i dni są w prawie każdym programie. Pozostałe dwie siedzą głównie w bibliotekach.'),
    71: Q('D', 'EnumMap jest pusta, a enum ma 7 stałych. Co da size()?', ['7', '1', 'null', '0'], 'Tablica w środku ma już 7 miejsc, ale liczą się tylko dodane wpisy.'),
    72: Q('B', 'Kopiujesz EnumMap<Dzien, List<String>> przez new EnumMap<>(stara). Dodajesz coś do listy z kopii. Co ze starą?', ['Bez zmian', 'Też zobaczy nowy element', 'Poleci wyjątek', 'Straci listę'], 'Skopiowała się mapa, ale listy w środku są wspólne.'),
    73: Q('B', 'Jak przejść po kluczach i wartościach EnumMap jedną pętlą?', ['Po values()', 'Po entrySet()', 'Po Dzien.class', 'Po size()'], 'Każdy wpis ma getKey() i getValue(). Krócej zrobisz to przez forEach().'),
    74: Q('A', 'Idziesz pętlą po WeakHashMap, a Java akurat sprząta pamięć. Co się stanie?', ['Pętla pójdzie dalej, wpisów może być mniej', 'Zawsze poleci ConcurrentModificationException', 'Sprzątanie poczeka na koniec pętli', 'Pętla zacznie się od nowa'], 'Taki wyjątek dostaniesz dopiero, gdy sam zmienisz mapę w trakcie.'),
    75: Q('A', 'Enum ma 500 stałych, a w EnumMap są 2 wpisy. Jaka jest wada?', ['Tablica i tak ma 500 miejsc', 'Mapa działa 250 razy wolniej', 'Reszta kluczy to błędy', 'Nie da się po niej przejść'], 'To i tak niewiele pamięci. Przy zwykłych enumach nie ma o czym mówić.'),
    76: Q('C', 'Klasa nie ma własnego equals(). Czym różnią się dla niej HashMap i IdentityHashMap?', ['HashMap rzuci wyjątek', 'IdentityHashMap zgubi klucze', 'Praktycznie niczym', 'HashMap uzna wszystkie za równe'], 'Domyślne equals() też sprawdza, czy to ten sam obiekt. Mimo to IdentityHashMap jasno pokazuje zamiar.'),
    77: Q('B', 'Jest też SoftReference. Czym różni się od WeakReference, na której działa WeakHashMap?', ['Niczym', 'Java zwykle trzyma obiekt, dopóki nie brakuje pamięci', 'Usuwa obiekt od razu', 'Działa tylko dla napisów'], 'Słaby klucz może zniknąć przy każdym sprzątaniu, nawet gdy pamięci jest dużo.'),
    78: Q('A', 'Czy w Javie jest gotowa SoftHashMap?', ['Nie, trzeba sięgnąć po bibliotekę', 'Tak, w java.util', 'Tak, w java.lang', 'Tak, od Javy 21'], 'Ma to np. Caffeine. Zwykle i tak lepszy jest prosty limit liczby wpisów.'),
    79: Q('B', 'Klucze to napisy "PON", "WT". Czy użyjesz EnumMap?', ['Tak, od razu', 'Dopiero po zrobieniu z nich enuma', 'Tak, z String.class', 'Nie, trzeba TreeMap'], 'Napis zamienisz na stałą przez Dzien.valueOf("PON"). Dla nieznanego rzuci wyjątek.'),
    80: Q('C', 'Dopasuj: kolejność z enuma, ten sam obiekt, znikające wpisy.', ['Weak, Enum, Identity', 'Identity, Weak, Enum', 'Enum, Identity, Weak', 'Enum, Weak, Identity'], 'Nazwa mówi, jak mapa traktuje klucze: „identity” to tożsamość, „weak” to słaby.'),
    81: Q('A', 'Mapa ma tylko 2 wpisy, ale klucze to enum. Czy warto brać EnumMap?', ['Tak, nic nie tracisz', 'Nie, dopiero od 100', 'Nie, będzie wolniejsza', 'Tak, bo HashMap jej nie przyjmie'], 'Zyskasz stałą kolejność i jasny zamiar. Czas nie ma tu znaczenia.'),
    82: Q('D', 'Słownik na IdentityHashMap działa w teście, a u użytkownika nie. Czemu?', ['Użytkownik wpisuje za wolno', 'Test miał inną Javę', 'Słownik jest za duży', 'W teście użyto tych samych napisów z kodu'], 'Napisy z kodu są wspólne, a wpisane z klawiatury to nowe obiekty. Taki błąd łatwo przeoczyć.'),
    83: Q('C', 'WeakHashMap<Okno, Map<Kolor, String>> z EnumMap w środku. Czy to poprawne?', ['Nie, map nie wolno łączyć', 'Tak, ale tylko raz', 'Tak, wartością może być dowolny obiekt', 'Nie, EnumMap musi być na zewnątrz'], 'Gdy okno zniknie, zniknie z nim cała mapa kolorów.'),
    84: Q('C', 'Tabela: stan i znak dają następny stan. Jak ją zapisać?', ['Map<Znak, Znak>', 'List<Stan>', 'Map<Stan, Map<Character, Stan>>', 'Set<Stan>'], 'Najpierw wybierasz stan, potem znak: tabela.get(stan).get(znak). null znaczy „nie wolno”.'),
    85: Q('C', 'Pamięć ma mieć najwyżej 100 wpisów. Czemu nie WeakHashMap?', ['Mieści najwyżej 16', 'Przyjmuje tylko enumy', 'Nie ma limitu i sama wybiera, co znika', 'Nie ma metody put()'], 'LinkedHashMap z removeEldestEntry() usunie dokładnie najstarszy wpis.'),
    86: Q('D', 'Potrzebujesz limitu, czasu życia i statystyk trafień. Co wybrać?', ['WeakHashMap', 'EnumMap', 'Hashtable', 'Bibliotekę Caffeine'], 'Takie rzeczy trudno napisać dobrze samemu, zwłaszcza dla wielu wątków.'),
    87: Q('B', 'Dajesz IdentityHashMap klucz typu int. Co się z nim dzieje?', ['Zostaje int', 'Zamienia się w obiekt Integer', 'Zamienia się w napis', 'Kod się nie skompiluje'], 'Kolekcje trzymają tylko obiekty. Raz będzie to wspólny obiekt, raz nowy, i stąd kłopoty.'),
    88: Q('D', 'new EnumMap<>(new HashMap<Dzien, String>()) rzuca wyjątek. Dlaczego?', ['HashMap jest zabroniona', 'Brakuje średnika', 'Enum ma za mało stałych', 'Pusta mapa nie zdradza, jaki to enum'], 'Zwykle bierze go z pierwszego klucza. Dla pustej podaj Dzien.class i użyj putAll().'),
    89: Q('D', 'Dwa takie same znaczniki leżą w dwóch miejscach rysunku. Chcesz policzyć obiekty, a nie wzory. Która mapa?', ['HashMap', 'TreeMap', 'LinkedHashMap', 'IdentityHashMap'], 'Pozostałe uznałyby równe znaczniki za jeden klucz.'),
    90: Q('D', 'W środku enuma ktoś dodał nową stałą. Co zmieni się w EnumMap?', ['Klucze się pomieszają', 'Trzeba usunąć mapę', 'Poleci wyjątek przy put()', 'Nic poza miejscem nowej stałej w kolejności'], 'Numery przeliczą się przy kompilacji. Kłopot jest dopiero, gdy ktoś zapisał numery ordinal() do pliku.'),
    91: Q('A', 'Jak rozpoznać, że zwykła HashMap nie wystarczy?', ['Masz konkretny problem z kluczami', 'Mapa ma ponad 10 wpisów', 'Klucze to napisy', 'Program ma kilka klas'], 'Kluczem jest enum, liczy się ten sam obiekt albo wpis ma zniknąć z kluczem. Inaczej zostań przy HashMap.'),
    92: Q('A', 'Powtórka rozdziału: lista zakupów, dodawanie na końcu, czytanie po numerze. Co wybrać?', ['ArrayList', 'LinkedList', 'TreeSet', 'PriorityQueue'], 'Zwykle to najlepszy pierwszy wybór na listę.'),
    93: Q('A', 'Powtórka rozdziału: numer telefonu dla imienia, kolejność obojętna. Co wybrać?', ['HashMap', 'TreeMap', 'ArrayList', 'HashSet'], 'Szukasz po kluczu, więc mapa. Bez wymagań co do kolejności wystarczy najprostsza.'),
    94: Q('C', 'Powtórka rozdziału: przycisk „cofnij”. Co wybrać?', ['Queue', 'Stack', 'ArrayDeque i push(), pop()', 'HashSet'], 'Cofasz ostatnią zmianę, więc stos. Klasa Stack też działa, ale to starsze rozwiązanie.'),
    95: Q('D', 'Powtórka rozdziału: wspólny licznik na serwerze z wieloma wątkami. Co wybrać?', ['HashMap', 'EnumMap', 'TreeMap', 'ConcurrentHashMap i merge()'], 'merge() czyta i zapisuje w jednym kroku, więc nic nie ginie.'),
    96: Q('D', 'Powtórka rozdziału: z listy osób chcesz imiona dorosłych. Jak najkrócej?', ['Dwie pętle i tablica', 'Collections.sort()', 'Iterator i remove()', 'stream(), filter(), map(), toList()'], 'Kolejne kroki czyta się jak zdanie, a lista wejściowa zostaje bez zmian.'),
    97: Q('A', 'Powtórka rozdziału: w starym kodzie widzisz Vector i Hashtable. Co robisz?', ['Rozpoznaję i zamieniam przy okazji zmian', 'Kasuję plik', 'Dopisuję więcej w tym samym stylu', 'Zgłaszam błąd Javy'], 'Działają, ale w nowym kodzie bierz ArrayList i HashMap. Sprawdź tylko wątki i null.'),
    98: Q('D', 'Powtórka rozdziału: produkty raz według ceny, raz według nazwy. Czego użyć?', ['Dwóch metod compareTo()', 'Dwóch klas Produkt', 'Tylko equals()', 'Dwóch komparatorów'], 'compareTo() może być w klasie tylko jedno. Komparatorów zrobisz, ile chcesz.'),
    99: Q('B', 'Powtórka rozdziału: czego Queue nie umie, a Deque tak?', ['Dodać na koniec', 'Zabrać z końca', 'Zabrać z przodu', 'Podać rozmiaru'], 'Deque działa z obu stron. Dlatego nadaje się i na kolejkę, i na stos.'),
    100: Q('A', 'Powtórka rozdziału: od czego zacząć wybór kolekcji?', ['Od pytania, co będziesz z nią robić', 'Od najszybszej w testach', 'Od najnowszej', 'Od tej z najkrótszą nazwą'], 'Szukanie po kluczu, brak powtórek, kolejność, wątki. Odpowiedzi zwykle zostawiają jedną lub dwie klasy.'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [4, 7, 38, 41, 60], svg: ['warstwy', { title: 'put(SR), put(PON), put(WT)',
      alt: 'EnumMap i TreeMap pokazują PON WT SR, LinkedHashMap SR PON WT, HashMap nie obiecuje kolejności.',
      rows: [{ name: 'EnumMap', desc: 'jak w enumie', tag: 'PON WT SR', tone: 'ok' }, { name: 'TreeMap', desc: 'też jak w enumie', tag: 'PON WT SR', tone: 'net' }, { name: 'LinkedHashMap', desc: 'jak dodawano', tag: 'SR PON WT', tone: 'host' }, { name: 'HashMap', desc: 'nic nie obiecuje', tag: 'dowolna', tone: 'brak' }], note: 'Enum zapisano jako PON, WT, SR.' }] },
    { plik: 'q-rowne', pytania: [11, 14, 16, 37, 42, 47], svg: ['warstwy', { title: 'Czy to ten sam klucz?',
      alt: 'Ta sama zmienna: obie mapy widzą jeden klucz. Dwa napisy z kodu: jeden. Dwa razy new String: HashMap jeden, IdentityHashMap dwa.',
      rows: [{ name: 's i s', desc: 'ta sama zmienna', tag: '1 obiekt', tone: 'ok' }, { name: '"x" i "x"', desc: 'napisy z kodu są wspólne', tag: '1 obiekt', tone: 'ok' }, { name: 'new String("x") x2', desc: 'HashMap: 1 wpis, Identity: 2 wpisy', tag: '2 obiekty', tone: 'no' }], note: 'IdentityHashMap liczy obiekty, HashMap liczy różne treści.' }] },
    { plik: 'q-liczby', pytania: [18, 57, 87], svg: ['warstwy', { title: 'put(n, ...), a potem get(n) w IdentityHashMap',
      alt: 'Dla 100 obiekt jest wspólny i get go znajdzie. Dla 1000 powstaje nowy obiekt i get zwykle daje null. W HashMap obie liczby się znajdą.',
      rows: [{ name: '100', desc: 'gotowy, wspólny obiekt', tag: 'znajdzie', tone: 'ok' }, { name: '1000', desc: 'zwykle nowy obiekt', tag: 'null', tone: 'no' }, { name: 'HashMap', desc: '100 i 1000, liczy się wartość', tag: 'znajdzie', tone: 'net' }], note: 'Wspólne obiekty są dla liczb od -128 do 127.' }] },
    { plik: 'q-znika', pytania: [21, 22, 23, 26, 36, 50, 67], svg: ['przeplyw', { title: 'Życie wpisu w WeakHashMap',
      alt: 'Klucz w zmiennej: wpis jest. Zmienna ustawiona na null: wpis jeszcze jest. Java sprząta pamięć: wpis znika.',
      steps: [{ code: 'k = new ...', lines: ['wpis dodany', 'size() 1'], tone: 'ok' }, { code: 'k = null', lines: ['nikt nie używa', 'size() 1'], tone: 'host' }, { code: 'sprzątanie', lines: ['nie wiadomo', 'kiedy'], tone: 'vio' }, { code: 'brak wpisu', lines: ['klucz usunięty', 'size() 0'], tone: 'no' }],
      note: 'Dopóki masz klucz w zmiennej, wpis jest bezpieczny.' }] },
    { plik: 'q-trzyma', pytania: [28, 29, 55, 64], svg: ['warstwy', { title: 'Czy wpis z WeakHashMap może zniknąć?',
      alt: 'Klucz w zmiennej: nie. Klucz sklejony w put: tak, szybko. Napis z kodu: raczej nie. Wartość wskazująca na klucz: nie.',
      rows: [{ name: 'klucz w zmiennej', desc: 'ty go trzymasz', tag: 'nie', tone: 'ok' }, { name: 'klucz z put()', desc: 'nikt inny go nie ma', tag: 'tak, szybko', tone: 'no' }, { name: 'napis z kodu', desc: 'trzyma go Java', tag: 'raczej nie', tone: 'net' }, { name: 'wartość zna klucz', desc: 'mapa, wartość, klucz: ciągle w użyciu', tag: 'nie', tone: 'host' }], note: 'Wpis znika tylko wtedy, gdy do klucza nie prowadzi żadna droga.' }] },
    { plik: 'q-kopia', pytania: [15, 19, 51, 52], svg: ['warstwy', { title: 'Ala i Jan mają wspólny adres. Kopiujemy oboje',
      alt: 'Bez mapy powstają dwa osobne adresy. Z mapą oryginał i kopia powstaje jeden wspólny adres.',
      rows: [{ name: 'bez mapy', desc: 'adres kopiowany przy każdej osobie', tag: '2 adresy', tone: 'no' }, { name: 'IdentityHashMap', desc: 'przy Janie bierze gotową kopię', tag: '1 adres', tone: 'ok' }], note: 'Mapa pamięta: ten oryginał ma już tę kopię.' }] },
    { plik: 'q-null', pytania: [5, 24, 32, 43, 44], svg: ['warstwy', { title: 'EnumMap i null',
      alt: 'put z kluczem null rzuca wyjątek. get z null daje null. put z wartością null jest dozwolone.',
      rows: [{ name: 'put(null, "x")', desc: 'null nie ma numeru', tag: 'wyjątek', tone: 'no' }, { name: 'get(null)', desc: 'nie ma takiego klucza', tag: 'null', tone: 'net' }, { name: 'containsKey(null)', desc: 'nie ma takiego klucza', tag: 'false', tone: 'net' }, { name: 'put(PON, null)', desc: 'wartość może być pusta', tag: 'działa', tone: 'ok' }], note: 'WeakHashMap i IdentityHashMap przyjmą też klucz null.' }] },
    { plik: 'q-wybor', pytania: [1, 25, 39, 80, 85, 86, 91], svg: ['warstwy', { title: 'Która mapa?',
      alt: 'Klucz z enuma: EnumMap. Ten sam obiekt: IdentityHashMap. Wpis znika z kluczem: WeakHashMap. Limit wpisów: LinkedHashMap. Reszta: HashMap.',
      rows: [{ name: 'klucz to enum', desc: 'dni, statusy, role', tag: 'EnumMap', tone: 'ok' }, { name: 'ten sam obiekt', desc: 'kopiowanie, wykrywanie kółek', tag: 'IdentityHashMap', tone: 'vio' }, { name: 'znika z kluczem', desc: 'uwagi do cudzych obiektów', tag: 'WeakHashMap', tone: 'host' }, { name: 'najwyżej 100', desc: 'pamięć z limitem', tag: 'LinkedHashMap', tone: 'net' }, { name: 'zwykła mapa', desc: 'wszystko inne', tag: 'HashMap', tone: 'brak' }], note: 'Bez konkretnego powodu zostań przy HashMap.' }] },
  ],
};
