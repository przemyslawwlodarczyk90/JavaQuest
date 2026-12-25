// 03/15 LinkedHashSet
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`HashSet` usuwa powtórki, ale miesza kolejność. `TreeSet` układa wszystko po swojemu. A co, gdy chcesz usunąć powtórki i zostawić kolejność taką, jaka była? Do tego służy `LinkedHashSet`.' },
    { naglowek: 'Czym jest LinkedHashSet — i czym NIE jest', nowyNaglowek: 'Czym jest LinkedHashSet — i czym nie jest', tekst: '`LinkedHashSet` to `HashSet`, który dodatkowo pamięta kolejność wstawiania. Każdy element zna swojego poprzednika i następnika.\n\nNie sortuje. Jeśli dodasz 5, 1, 3, to dostaniesz 5, 1, 3. Nie ma też numerów miejsc: metody `get(2)` tu nie znajdziesz.' },
    { naglowek: 'LinkedHashSet jako worek żetonów z ponumerowanym sznurkiem', nowyNaglowek: 'LinkedHashSet jak lista gości przy wejściu', tekst: 'Przy wejściu ktoś zapisuje gości w kolejności przyjścia. Kto już jest na liście, nie trafia na nią drugi raz i nie zmienia miejsca. Kto wyjdzie i zostanie wykreślony, a potem wróci, ląduje na końcu.' },
    { naglowek: 'Ta sama zawartość, inna kolejność iteracji', nowyNaglowek: 'Trzy zbiory, trzy kolejności', tekst: 'Do każdego zbioru trafia po kolei: gruszka, banan, gruszka, ananas.', kod: `List<String> owoce = List.of("gruszka", "banan", "gruszka", "ananas");

System.out.println(new LinkedHashSet<>(owoce)); // [gruszka, banan, ananas], jak na liście
System.out.println(new TreeSet<>(owoce));       // [ananas, banan, gruszka], alfabetycznie
System.out.println(new HashSet<>(owoce));       // te same trzy, kolejność dowolna`, grafika: { plik: 'trzy', svg: ['warstwy', {
      title: 'Wchodzi: gruszka, banan, gruszka, ananas',
      alt: 'LinkedHashSet daje gruszka, banan, ananas. TreeSet daje ananas, banan, gruszka. HashSet daje te same elementy w dowolnej kolejności.',
      rows: [{ name: 'LinkedHashSet', desc: 'gruszka, banan, ananas', tag: 'jak weszły', tone: 'ok' }, { name: 'TreeSet', desc: 'ananas, banan, gruszka', tag: 'alfabet', tone: 'net' }, { name: 'HashSet', desc: 'te same trzy owoce', tag: 'dowolna', tone: 'host' }],
      note: 'Każdy z nich usuwa drugą gruszkę.' }] } },
    { naglowek: 'Podstawowe operacje — te same co HashSet', tekst: 'Metody znasz z `HashSet`. Tak samo ważne są `equals()` i `hashCode()` elementów, bo to one decydują, co jest powtórką.', kod: `Set<String> jezyki = new LinkedHashSet<>();
jezyki.add("Java");
jezyki.add("Python");
System.out.println(jezyki.add("Java")); // false, już jest
jezyki.add("Kotlin");
System.out.println(jezyki);             // [Java, Python, Kotlin]` },
    { naglowek: 'Praktyczny przypadek: deduplikacja listy z zachowaniem kolejności', nowyNaglowek: 'Praktyka: usuń powtórki z listy', tekst: 'Najczęstsze użycie to jedna linia. Zostaje pierwsze wystąpienie każdego elementu. Jeśli i tak używasz strumienia, to samo zrobi `distinct()`.', kod: `List<Integer> liczby = List.of(3, 1, 4, 1, 5, 3);

System.out.println(new LinkedHashSet<>(liczby));                // [3, 1, 4, 5]
System.out.println(liczby.stream().distinct().toList());        // [3, 1, 4, 5]
System.out.println(new ArrayList<>(new LinkedHashSet<>(liczby)).get(2)); // 4, znów mamy listę z get()` },
    { naglowek: 'Co dzieje się przy usunięciu i ponownym dodaniu elementu', nowyNaglowek: 'Kiedy element zmienia miejsce', tekst: 'W zbiorze jest A, B, C.\n\n1. `add("A")`: A już jest, nic się nie zmienia. Zostaje A, B, C.\n2. `remove("A")`: zostaje B, C.\n3. `add("A")`: teraz A jest nowe, więc trafia na koniec. Mamy B, C, A.\n\nOd Javy 21 `addLast("A")` robi kroki 2 i 3 naraz.', grafika: { plik: 'miejsce', svg: ['warstwy', {
      title: 'Zbiór A, B, C i cztery różne operacje',
      alt: 'add A nic nie zmienia, usunięcie i ponowne dodanie A daje B, C, A, addLast A daje to samo, a addFirst C daje C, A, B.',
      rows: [{ name: 'add("A")', desc: 'już jest, więc nic', tag: 'A B C', tone: 'brak' }, { name: 'remove i add', desc: 'A wraca jako nowe', tag: 'B C A', tone: 'host' }, { name: 'addLast("A")', desc: 'Java 21, od razu na koniec', tag: 'B C A', tone: 'ok' }, { name: 'addFirst("C")', desc: 'Java 21, od razu na początek', tag: 'C A B', tone: 'ok' }],
      note: 'Każdy wiersz zaczyna od A, B, C.' }] } },
    { naglowek: 'equals() dla Set ignoruje kolejność', nowyNaglowek: 'equals() nie patrzy na kolejność', tekst: 'Zbiory są równe, gdy mają te same elementy. `LinkedHashSet` z 1, 2, 3 równa się `HashSet` z 3, 2, 1. Gdy kolejność ma się liczyć, porównaj listy: `new ArrayList<>(a).equals(new ArrayList<>(b))`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Usuwanie powtórek z listy bez mieszania.\n- Ostatnio oglądane produkty.\n- Tagi wpisu w kolejności podanej przez autora.\n- Kolejność odwiedzania miejsc w grafie.\n- Testy: wynik programu jest za każdym razem taki sam.' },
    { naglowek: 'Pułapka: oczekiwanie sortowania zamiast kolejności wstawiania', nowyNaglowek: 'Pułapka: uporządkowany to nie posortowany', tekst: '„Zachowuje kolejność” nie znaczy „układa rosnąco”. Dane testowe często wchodzą już ułożone, np. 1, 2, 3, i wtedy wszystko wygląda dobrze. Błąd wychodzi dopiero na prawdziwych danych.\n\nDruga pułapka: `Set.copyOf(zbior)` i `Collectors.toSet()` gubią kolejność.' },
    { naglowek: 'Oczekiwanie posortowanego wyniku z LinkedHashSet', tekst: 'Autor liczył na 1, 3, 5.', kod: `Set<Integer> liczby = new LinkedHashSet<>();
liczby.add(5);
liczby.add(1);
liczby.add(3);
System.out.println(liczby); // [5, 1, 3]` },
    { naglowek: 'Naprawa: TreeSet, gdy potrzebne jest sortowanie', tekst: 'Zawsze ułożone dane trzyma `TreeSet`. Do jednorazowego wypisania wystarczy `sorted()`.', kod: `Set<Integer> liczby = new LinkedHashSet<>(List.of(5, 1, 3));

System.out.println(new TreeSet<>(liczby));             // [1, 3, 5]
System.out.println(liczby.stream().sorted().toList()); // [1, 3, 5]` },
    { naglowek: 'Kiedy LinkedHashSet spośród trzech implementacji Set', nowyNaglowek: 'Który zbiór wybrać', tekst: '- `HashSet`: kolejność nie ma znaczenia. Zajmuje najmniej pamięci.\n- `LinkedHashSet`: kolejność wstawiania. Działa prawie tak szybko, ale trzyma dwa dodatkowe wskaźniki na element.\n- `TreeSet`: zawsze posortowane i zapytania „najbliższy większy”. `add` i `contains` są wolniejsze.\n- `ArrayList`: powtórki są dozwolone albo potrzebujesz numeru miejsca.' },
    { naglowek: 'Podsumowanie', tekst: '`LinkedHashSet` usuwa powtórki i pamięta kolejność wstawiania. Nie sortuje i nie ma `get(i)`. Ponowne `add` niczego nie przesuwa, a usunięcie i dodanie przenosi element na koniec. Od Javy 21 ma też `getFirst()`, `getLast()`, `addFirst()`, `addLast()` i `reversed()`.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Dodaj do LinkedHashSet: "wtorek", "poniedziałek", "środa", "piątek", "czwartek". Wypisz zbiór i sprawdź kolejność.', hint: 'Wyjdzie dokładnie kolejność dodawania, a nie kolejność dni tygodnia.', solution: imp('LinkedHashSet', 'Set') + `public static void main(String[] args) {
    Set<String> days = new LinkedHashSet<>();
    days.add("wtorek");
    days.add("poniedziałek");
    days.add("środa");
    days.add("piątek");
    days.add("czwartek");
    System.out.println(days); // [wtorek, poniedziałek, środa, piątek, czwartek]
}` },
    2: { prompt: 'Dodaj te same słowa ("zebra","kot","ala","pies","osa") do HashSet i LinkedHashSet. Wypisz oba.', hint: 'W HashSet kolejność wynika z hashCode(), a nie z tego, co dodałeś pierwsze.', solution: imp('HashSet', 'LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    List<String> words = List.of("zebra", "kot", "ala", "pies", "osa");
    Set<String> hash = new HashSet<>();
    Set<String> linked = new LinkedHashSet<>();
    for (String w : words) {
        hash.add(w);
        linked.add(w);
    }
    System.out.println("HashSet:       " + hash);   // kolejność dowolna
    System.out.println("LinkedHashSet: " + linked); // [zebra, kot, ala, pies, osa]
}` },
    3: { prompt: 'Dodaj po kolei 10, 20, 10, 30, 20, 40. Przy każdym dodaniu wypisz, co zwróciło add(). Na końcu wypisz rozmiar i zawartość.', hint: 'add() zwraca false, gdy element już był. Jego miejsce się wtedy nie zmienia.', solution: imp('LinkedHashSet', 'Set') + `public static void main(String[] args) {
    Set<Integer> set = new LinkedHashSet<>();
    for (int n : new int[]{ 10, 20, 10, 30, 20, 40 }) {
        System.out.println(n + " " + set.add(n)); // false przy drugim 10 i drugim 20
    }
    System.out.println(set.size() + " " + set);   // 4 [10, 20, 30, 40]
}` },
    4: { prompt: 'Zbiór {"jabłko","gruszka","śliwka"}. Sprawdź, czy jest gruszka i banan. Usuń gruszkę i wypisz zbiór.', hint: 'contains() i remove() działają jak w HashSet.', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<String> fruit = new LinkedHashSet<>(List.of("jabłko", "gruszka", "śliwka"));
    System.out.println(fruit.contains("gruszka")); // true
    System.out.println(fruit.contains("banan"));   // false
    fruit.remove("gruszka");
    System.out.println(fruit); // [jabłko, śliwka]
}` },
    5: { prompt: 'Lista {5,1,5,3,1,4,2,4}. Usuń powtórki bez zmiany kolejności na dwa sposoby: przez LinkedHashSet i przez distinct(). Wynik ma być listą.', hint: 'new ArrayList<>(new LinkedHashSet<>(lista)).', solution: imp('ArrayList', 'LinkedHashSet', 'List') + `public static void main(String[] args) {
    List<Integer> list = List.of(5, 1, 5, 3, 1, 4, 2, 4);
    List<Integer> a = new ArrayList<>(new LinkedHashSet<>(list));
    List<Integer> b = list.stream().distinct().toList();
    System.out.println(a);           // [5, 1, 3, 4, 2]
    System.out.println(a.equals(b)); // true
}` },
    6: { prompt: 'Przejdź po zbiorze {"Ala","Basia","Celina"} trzema sposobami: pętlą for-each, przez forEach() i przez Iterator.', hint: 'Za każdym razem kolejność będzie ta sama.', solution: imp('Iterator', 'LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<String> set = new LinkedHashSet<>(List.of("Ala", "Basia", "Celina"));
    for (String s : set) System.out.print(s + " ");
    System.out.println();
    set.forEach(s -> System.out.print(s + " "));
    System.out.println();
    Iterator<String> it = set.iterator();
    while (it.hasNext()) System.out.print(it.next() + " ");
    System.out.println(); // trzy razy: Ala Basia Celina
}` },
    7: { prompt: 'Zbiór z 4 elementami: wypisz size() i isEmpty(). Wyczyść go, wypisz jeszcze raz, a potem dodaj nowy element.', hint: 'clear() opróżnia zbiór, ale sam zbiór dalej działa.', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<String> set = new LinkedHashSet<>(List.of("a", "b", "c", "d"));
    System.out.println(set.size() + " " + set.isEmpty()); // 4 false
    set.clear();
    System.out.println(set.size() + " " + set.isEmpty()); // 0 true
    set.add("nowy");
    System.out.println(set); // [nowy]
}` },
    8: { prompt: 'Klasa Person ma imię i wiek, a equals() i hashCode() patrzą tylko na imię. Dodaj Olę (20), Piotra (25) i Olę (30). Która Ola zostanie?', hint: 'Druga Ola jest dla zbioru powtórką, więc zostanie odrzucona.', solution: imp('LinkedHashSet', 'Set') + `static class Person {
    final String name;
    final int age;

    Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    @Override public boolean equals(Object o) {
        return o instanceof Person p && name.equals(p.name);
    }
    @Override public int hashCode() { return name.hashCode(); }
    @Override public String toString() { return name + "(" + age + ")"; }
}

public static void main(String[] args) {
    Set<Person> people = new LinkedHashSet<>();
    people.add(new Person("Ola", 20));
    people.add(new Person("Piotr", 25));
    people.add(new Person("Ola", 30));
    System.out.println(people.size() + " " + people); // 2 [Ola(20), Piotr(25)]
}` },
    9: { prompt: 'Zamień zbiór {7,2,9,4} na tablicę Integer[] i wypisz ją.', hint: 'toArray(new Integer[0]) albo toArray(Integer[]::new). Kolejność zostanie.', solution: imp('Arrays', 'LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<Integer> set = new LinkedHashSet<>(List.of(7, 2, 9, 4));
    Integer[] array = set.toArray(new Integer[0]);
    System.out.println(Arrays.toString(array)); // [7, 2, 9, 4]
}` },
    10: { prompt: 'A = {"a","b","c","d"}, B = {"b","c"}. Sprawdź, czy A zawiera całe B i czy B zawiera całe A.', hint: 'containsAll().', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<String> a = new LinkedHashSet<>(List.of("a", "b", "c", "d"));
    Set<String> b = new LinkedHashSet<>(List.of("b", "c"));
    System.out.println(a.containsAll(b)); // true
    System.out.println(b.containsAll(a)); // false
}` },
    11: { prompt: 'Z tekstu "ala ma kota kot ma ale ala nie ma psa" wypisz różne słowa w kolejności pierwszego pojawienia się.', hint: 'split(" ") i konstruktor LinkedHashSet.', solution: imp('Arrays', 'LinkedHashSet', 'Set') + `public static void main(String[] args) {
    String text = "ala ma kota kot ma ale ala nie ma psa";
    Set<String> words = new LinkedHashSet<>(Arrays.asList(text.split(" ")));
    System.out.println(words); // [ala, ma, kota, kot, ale, nie, psa]
}` },
    12: { prompt: 'A = {1,2,3,4,5}, B = {4,5,6,7,8}. Policz sumę i część wspólną. Nie zmieniaj A ani B.', hint: 'Pracuj na kopii A. addAll() daje sumę, a retainAll() część wspólną.', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<Integer> a = new LinkedHashSet<>(List.of(1, 2, 3, 4, 5));
    Set<Integer> b = new LinkedHashSet<>(List.of(4, 5, 6, 7, 8));

    Set<Integer> union = new LinkedHashSet<>(a);
    union.addAll(b);
    System.out.println(union);  // [1, 2, 3, 4, 5, 6, 7, 8]

    Set<Integer> common = new LinkedHashSet<>(a);
    common.retainAll(b);
    System.out.println(common); // [4, 5]
    System.out.println(a);      // [1, 2, 3, 4, 5]
}` },
    13: { prompt: 'Napisz firstUniqueChar(String), która zwraca pierwszy znak bez powtórki, np. dla "swiss" zwraca w. Gdy takiego nie ma, zwróć puste pudełko.', hint: 'Dwa zbiory: raz widziane i powtórzone. Znak, który się powtórzył, usuń z pierwszego.', solution: imp('HashSet', 'LinkedHashSet', 'Optional', 'Set') + `static Optional<Character> firstUniqueChar(String s) {
    Set<Character> once = new LinkedHashSet<>();
    Set<Character> repeated = new HashSet<>();
    for (char c : s.toCharArray()) {
        if (repeated.contains(c)) continue;
        if (!once.add(c)) {       // był już raz
            once.remove(c);
            repeated.add(c);
        }
    }
    return once.stream().findFirst();
}

public static void main(String[] args) {
    System.out.println(firstUniqueChar("swiss")); // Optional[w]
    System.out.println(firstUniqueChar("aabb"));  // Optional.empty
}` },
    14: { prompt: 'Historia wyszukiwań: "java", "python", "sql", "java", "go". Zrób dwie wersje bez powtórek: w pierwszej fraza zostaje na starym miejscu, w drugiej przenosi się na koniec.', hint: 'Pierwsza wersja: samo add(). Druga: remove() i add().', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    List<String> queries = List.of("java", "python", "sql", "java", "go");
    Set<String> first = new LinkedHashSet<>();
    Set<String> latest = new LinkedHashSet<>();
    for (String q : queries) {
        first.add(q);
        latest.remove(q);
        latest.add(q);
    }
    System.out.println(first);  // [java, python, sql, go]
    System.out.println(latest); // [python, sql, java, go]
}` },
    15: { prompt: 'Lista {3,1,4,1,5,9,2,6}. Strumieniem wybierz liczby większe od 1 i zbierz je do LinkedHashSet.', hint: 'Collectors.toCollection(LinkedHashSet::new). Zwykłe toSet() nie obiecuje kolejności.', solution: imp('LinkedHashSet', 'List', 'Set', 'stream.Collectors') + `public static void main(String[] args) {
    Set<Integer> set = List.of(3, 1, 4, 1, 5, 9, 2, 6).stream()
        .filter(n -> n > 1)
        .collect(Collectors.toCollection(LinkedHashSet::new));
    System.out.println(set); // [3, 4, 5, 9, 2, 6]
}` },
    16: { prompt: 'Ze zbioru liczb {8,3,10,5,2,7} usuń parzyste przez removeIf(). Sprawdź, czy kolejność pozostałych się nie zmieniła.', hint: 'removeIf(n -> n % 2 == 0).', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<Integer> set = new LinkedHashSet<>(List.of(8, 3, 10, 5, 2, 7));
    set.removeIf(n -> n % 2 == 0);
    System.out.println(set); // [3, 5, 7]
}` },
    17: { prompt: 'Trzy playlisty: {"S1","S2","S3"}, {"S2","S4","S5"}, {"S1","S6"}. Połącz je w jedną bez powtórek: najpierw pierwsza, potem nowości z drugiej i trzeciej.', hint: 'addAll() dokłada tylko to, czego jeszcze nie ma.', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<String> merged = new LinkedHashSet<>(List.of("S1", "S2", "S3"));
    merged.addAll(List.of("S2", "S4", "S5"));
    merged.addAll(List.of("S1", "S6"));
    System.out.println(merged); // [S1, S2, S3, S4, S5, S6]
}` },
    18: { prompt: 'Zbiór {"A","B","C","D","E"}. Przenieś "C" na koniec: raz przez remove() i add(), raz przez addLast() z Javy 21.', hint: 'Samo add("C") nic nie zrobi, bo C już jest. addLast() mają LinkedHashSet i SequencedSet, a zwykły Set nie.', solution: imp('LinkedHashSet', 'List') + `public static void main(String[] args) {
    LinkedHashSet<String> a = new LinkedHashSet<>(List.of("A", "B", "C", "D", "E"));
    a.remove("C");
    a.add("C");
    System.out.println(a); // [A, B, D, E, C]

    LinkedHashSet<String> b = new LinkedHashSet<>(List.of("A", "B", "C", "D", "E"));
    b.addLast("C");
    System.out.println(b); // [A, B, D, E, C]
}` },
    19: { prompt: 'Logi {"login:ala","error:404","login:ala","login:piotr","error:404","logout:ala"}. Wypisz różne wpisy w kolejności pojawienia się i liczbę pominiętych powtórek.', hint: 'Powtórki to liczba wpisów minus rozmiar zbioru.', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    List<String> logs = List.of("login:ala", "error:404", "login:ala", "login:piotr", "error:404", "logout:ala");
    Set<String> unique = new LinkedHashSet<>(logs);
    System.out.println(unique);                      // [login:ala, error:404, login:piotr, logout:ala]
    System.out.println(logs.size() - unique.size()); // 2
}` },
    20: { prompt: 'Do A dodaj 1, 2, 3, a do B 3, 2, 1. Porównaj je przez equals(). Potem porównaj je tak, żeby kolejność miała znaczenie.', hint: 'Dla zbiorów liczy się tylko zawartość. Dla list także kolejność.', solution: imp('ArrayList', 'LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<Integer> a = new LinkedHashSet<>(List.of(1, 2, 3));
    Set<Integer> b = new LinkedHashSet<>(List.of(3, 2, 1));
    System.out.println(a + " " + b);                                   // [1, 2, 3] [3, 2, 1]
    System.out.println(a.equals(b));                                   // true
    System.out.println(new ArrayList<>(a).equals(new ArrayList<>(b))); // false
}` },
    21: { prompt: 'Napisz klasę VisitedPages: visit(url) dopisuje stronę na koniec, a gdy już była, przenosi ją na koniec. Pamiętaj najwyżej 5 stron i usuwaj najstarszą. Sprawdź na a, b, c, a, d, e, f, b, g, h.', hint: 'Najstarsza jest pierwsza. Usuniesz ją iteratorem albo od Javy 21 przez removeFirst().', solution: imp('Iterator', 'LinkedHashSet', 'Set') + `static class VisitedPages {
    private static final int LIMIT = 5;
    private final Set<String> pages = new LinkedHashSet<>();

    void visit(String url) {
        pages.remove(url);
        pages.add(url);
        if (pages.size() > LIMIT) {
            Iterator<String> it = pages.iterator();
            it.next();
            it.remove();
        }
    }

    @Override public String toString() { return pages.toString(); }
}

public static void main(String[] args) {
    VisitedPages visited = new VisitedPages();
    for (String url : "a b c a d e f b g h".split(" ")) visited.visit(url);
    System.out.println(visited); // [e, f, b, g, h]
}` },
    22: { prompt: 'Mapa zależności: deploy wymaga test i build, test wymaga build, build wymaga compile. Wypisz kolejność prac tak, by każda była po tym, czego wymaga.', hint: 'Najpierw rekurencyjnie wykonaj zależności, potem dopisz zadanie do LinkedHashSet. Ta wersja zakłada, że nie ma kółka zależności.', solution: imp('LinkedHashSet', 'List', 'Map', 'Set') + `static void plan(String task, Map<String, List<String>> needs, Set<String> order) {
    if (order.contains(task)) return;
    for (String need : needs.getOrDefault(task, List.of())) plan(need, needs, order);
    order.add(task); // dopiero po zależnościach
}

public static void main(String[] args) {
    Map<String, List<String>> needs = Map.of(
        "deploy", List.of("test", "build"),
        "test", List.of("build"),
        "build", List.of("compile"));
    Set<String> order = new LinkedHashSet<>();
    plan("deploy", needs, order);
    System.out.println(order); // [compile, build, test, deploy]
}` },
    23: { prompt: 'Rekord Event(userId, action) i lista: (u1, login), (u2, click), (u1, click), (u1, login), (u2, click). Dla każdego użytkownika zbierz różne akcje w kolejności. Użytkownicy też mają iść w kolejności pojawienia się.', hint: 'LinkedHashMap<String, Set<String>> i computeIfAbsent z LinkedHashSet.', solution: imp('LinkedHashMap', 'LinkedHashSet', 'List', 'Map', 'Set') + `record Event(String userId, String action) { }

public static void main(String[] args) {
    List<Event> events = List.of(
        new Event("u1", "login"), new Event("u2", "click"), new Event("u1", "click"),
        new Event("u1", "login"), new Event("u2", "click"));

    Map<String, Set<String>> actions = new LinkedHashMap<>();
    for (Event e : events) {
        actions.computeIfAbsent(e.userId(), k -> new LinkedHashSet<>()).add(e.action());
    }
    System.out.println(actions); // {u1=[login, click], u2=[click]}
}` },
    24: { prompt: 'Graf: 1-2, 1-3, 2-4, 3-5. Odwiedź go wszerz od 1 i wypisz kolejność. Użyj jednego LinkedHashSet jako listy odwiedzonych i jako wyniku.', hint: 'add() zwraca true tylko przy pierwszym dodaniu, więc od razu wiadomo, czy wstawić sąsiada do kolejki.', solution: imp('ArrayDeque', 'LinkedHashSet', 'List', 'Map', 'Queue', 'Set') + `static Set<Integer> bfs(Map<Integer, List<Integer>> graph, int start) {
    Set<Integer> visited = new LinkedHashSet<>();
    Queue<Integer> queue = new ArrayDeque<>();
    visited.add(start);
    queue.add(start);
    while (!queue.isEmpty()) {
        for (int next : graph.getOrDefault(queue.poll(), List.of())) {
            if (visited.add(next)) queue.add(next);
        }
    }
    return visited;
}

public static void main(String[] args) {
    Map<Integer, List<Integer>> graph = Map.of(
        1, List.of(2, 3), 2, List.of(1, 4), 3, List.of(1, 5), 4, List.of(2), 5, List.of(3));
    System.out.println(bfs(graph, 1)); // [1, 2, 3, 4, 5]
}` },
    25: { prompt: 'Wylosuj 15 liczb od 0 do 19 (Random z ziarnem 42). Zrób z nich HashSet, LinkedHashSet i TreeSet. Porównaj kolejność i sprawdź, czy wszystkie trzy są równe przez equals().', hint: 'Zawartość jest ta sama, więc equals() da true. HashSet z małymi liczbami może wyglądać na posortowany, ale to przypadek.', solution: imp('ArrayList', 'HashSet', 'LinkedHashSet', 'List', 'Random', 'Set', 'TreeSet') + `public static void main(String[] args) {
    Random random = new Random(42);
    List<Integer> numbers = new ArrayList<>();
    for (int i = 0; i < 15; i++) numbers.add(random.nextInt(20));

    Set<Integer> hash = new HashSet<>(numbers);
    Set<Integer> linked = new LinkedHashSet<>(numbers);
    Set<Integer> tree = new TreeSet<>(numbers);
    System.out.println("Lista:         " + numbers);
    System.out.println("HashSet:       " + hash);
    System.out.println("LinkedHashSet: " + linked);
    System.out.println("TreeSet:       " + tree);
    System.out.println(hash.equals(linked) && linked.equals(tree)); // true
}` },
    26: { prompt: 'Wypisz wszystkie różne ustawienia liczb {1,2,2}. Użyj rekurencji i LinkedHashSet<List<Integer>>, który odrzuci powtórki.', hint: 'Do zbioru wkładaj kopię listy, bo oryginał dalej się zmienia.', solution: imp('ArrayList', 'Collections', 'LinkedHashSet', 'List', 'Set') + `static void permute(List<Integer> list, int k, Set<List<Integer>> result) {
    if (k == list.size()) {
        result.add(List.copyOf(list));
        return;
    }
    for (int i = k; i < list.size(); i++) {
        Collections.swap(list, k, i);
        permute(list, k + 1, result);
        Collections.swap(list, k, i); // cofnij zamianę
    }
}

public static void main(String[] args) {
    Set<List<Integer>> result = new LinkedHashSet<>();
    permute(new ArrayList<>(List.of(1, 2, 2)), 0, result);
    System.out.println(result); // [[1, 2, 2], [2, 1, 2], [2, 2, 1]]
}` },
    27: { prompt: 'Przychodzą numery zdarzeń: 1, 2, 3, 2, 4, 5, 1, 6, 7. Pamiętaj 4 ostatnie różne. Zdarzenie, które wraca, przechodzi na koniec. Wypisuj zbiór po każdym kroku.', hint: 'Od Javy 21: addLast(), a przy przekroczeniu limitu removeFirst().', solution: imp('LinkedHashSet') + `public static void main(String[] args) {
    LinkedHashSet<Integer> window = new LinkedHashSet<>();
    for (int event : new int[]{ 1, 2, 3, 2, 4, 5, 1, 6, 7 }) {
        window.addLast(event); // gdy już jest, przenosi na koniec
        if (window.size() > 4) window.removeFirst();
        System.out.println(event + ": " + window);
    }
    // na końcu [5, 1, 6, 7]
}` },
    28: { prompt: 'Zbiory: nowi {"Anna","Bartek","Celina"}, aktywni {"Bartek","Celina","Dawid"}, vip {"Ewa","Bartek"}. Wybierz nowych, którzy są aktywni, i dołącz vip. Wypisz oba kroki.', hint: 'retainAll() na kopii, potem addAll(). Bartek nie pojawi się dwa razy.', solution: imp('LinkedHashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<String> fresh = new LinkedHashSet<>(List.of("Anna", "Bartek", "Celina"));
    Set<String> active = Set.of("Bartek", "Celina", "Dawid");
    List<String> vip = List.of("Ewa", "Bartek");

    Set<String> result = new LinkedHashSet<>(fresh);
    result.retainAll(active);
    System.out.println(result); // [Bartek, Celina]
    result.addAll(vip);
    System.out.println(result); // [Bartek, Celina, Ewa]
}` },
    29: { prompt: 'Graf skierowany: S→A, A→B, B→C, C→A, C→D. Znajdź kółko i wypisz je w kolejności, np. [A, B, C, A]. Miejsce S do kółka nie należy.', hint: 'Bieżącą drogę trzymaj w LinkedHashSet. Gdy trafisz na miejsce, które już na niej jest, kółko zaczyna się właśnie od niego.', solution: imp('ArrayList', 'HashSet', 'LinkedHashSet', 'List', 'Map', 'Set') + `static List<String> findCycle(String node, Map<String, List<String>> graph, Set<String> path, Set<String> done) {
    if (path.contains(node)) {
        List<String> road = new ArrayList<>(path);
        List<String> cycle = new ArrayList<>(road.subList(road.indexOf(node), road.size()));
        cycle.add(node);
        return cycle;
    }
    if (done.contains(node)) return List.of();
    path.add(node);
    for (String next : graph.getOrDefault(node, List.of())) {
        List<String> cycle = findCycle(next, graph, path, done);
        if (!cycle.isEmpty()) return cycle;
    }
    path.remove(node); // wracamy tą samą drogą
    done.add(node);
    return List.of();
}

public static void main(String[] args) {
    Map<String, List<String>> graph = Map.of(
        "S", List.of("A"), "A", List.of("B"), "B", List.of("C"), "C", List.of("D", "A"));
    System.out.println(findCycle("S", graph, new LinkedHashSet<>(), new HashSet<>())); // [A, B, C, A]
}` },
    30: { prompt: 'Rekord Transaction(category, amount): jedzenie 50, transport 30, jedzenie 80, jedzenie 50, transport 45. Pogrupuj je według kategorii w kolejności pojawienia się i policz sumy. Czemu w grupie potrzebna jest lista, a nie LinkedHashSet?', hint: 'Dwa zakupy po 50 to dwa różne wydatki, a zbiór uznałby drugi za powtórkę i suma byłaby za mała.', solution: imp('ArrayList', 'LinkedHashMap', 'LinkedHashSet', 'List', 'Map') + `record Transaction(String category, int amount) { }

public static void main(String[] args) {
    List<Transaction> all = List.of(
        new Transaction("jedzenie", 50), new Transaction("transport", 30),
        new Transaction("jedzenie", 80), new Transaction("jedzenie", 50),
        new Transaction("transport", 45));

    Map<String, List<Transaction>> groups = new LinkedHashMap<>();
    for (Transaction t : all) groups.computeIfAbsent(t.category(), k -> new ArrayList<>()).add(t);
    groups.forEach((category, list) -> System.out.println(
        category + ": " + list.stream().mapToInt(Transaction::amount).sum())); // jedzenie: 180, transport: 75

    int wrong = new LinkedHashSet<>(groups.get("jedzenie")).stream().mapToInt(Transaction::amount).sum();
    System.out.println("Ze zbiorem jedzenie: " + wrong); // 130, zginął jeden zakup
}` },
  },
  quiz: {
    1: Q('D', 'Co LinkedHashSet dokłada do zwykłego HashSet?', ['Sortowanie', 'Numery miejsc', 'Zgodę na powtórki', 'Pamięć o kolejności wstawiania'], 'Każdy element zna poprzedni i następny, więc zbiór da się przejść tak, jak powstawał.'),
    2: Q('A', 'Dodajesz „kot”, „ala”, „pies”. W jakiej kolejności wypisze je LinkedHashSet?', ['kot, ala, pies', 'ala, kot, pies', 'pies, ala, kot', 'Nie wiadomo'], 'Tak, jak weszły. Alfabetycznie ułożyłby je TreeSet, a „nie wiadomo” dotyczy HashSet.'),
    3: Q('D', 'Metoda przyjmuje HashSet<String>. Czy możesz podać LinkedHashSet?', ['Nie, to zupełnie inny typ', 'Tylko po rzutowaniu', 'Tylko pusty', 'Tak, bo po nim dziedziczy'], 'Lepiej jednak, żeby metoda przyjmowała Set. Wtedy pasuje każdy zbiór.'),
    4: Q('D', 'Zbiór urósł z tysiąca do miliona elementów. Jak zmieni się czas contains() w LinkedHashSet?', ['Tysiąc razy dłużej', 'Dziesięć razy dłużej', 'Milion razy dłużej', 'Prawie wcale'], 'Element jest szukany po hashCode(), a nie po kolei. Kolejność wstawiania w tym nie pomaga ani nie przeszkadza.'),
    5: Q('C', 'Czym płacisz za zapamiętaną kolejność?', ['Wolnym contains()', 'Brakiem remove()', 'Dodatkową pamięcią', 'Brakiem null'], 'Każdy element trzyma jeszcze dwa wskaźniki: na poprzedni i na następny.'),
    6: Q('C', 'Dodajesz drugi raz ten sam email. Co się stanie?', ['Będą dwa', 'Poleci wyjątek', 'add() zwróci false', 'Stary zniknie'], 'To zbiór, więc powtórki nie przyjmie. Zawartość i kolejność zostają bez zmian.'),
    7: Q('C', 'Autor wpisał tagi: java, web, java, baza. Chcesz je pokazać bez powtórek, w jego kolejności. Co wybierzesz?', ['HashSet', 'TreeSet', 'LinkedHashSet', 'ArrayList'], 'HashSet wymieszałby kolejność, TreeSet ułożył alfabetycznie, a lista zostawiła powtórkę.'),
    8: Q('B', 'Kiedy TreeSet jest lepszy od LinkedHashSet?', ['Gdy liczy się szybkość add()', 'Gdy wynik ma być stale posortowany', 'Gdy ważna jest kolejność dodawania', 'Gdy są powtórki'], 'Za sortowanie płacisz wolniejszym add() i contains().'),
    9: Q('A', 'Test porównuje tekst wypisanego HashSet i raz przechodzi, a raz nie po zmianie Javy. Dlaczego?', ['Kolejność w HashSet nie jest obiecana', 'HashSet gubi elementy', 'Test jest za wolny', 'HashSet sortuje losowo'], 'Porównuj zbiory przez equals() albo użyj LinkedHashSet, jeśli tekst ma być stały.'),
    10: Q('A', 'Jakie metody z HashSet działają też tutaj?', ['Wszystkie', 'Tylko add i remove', 'Tylko odczyt', 'Żadna'], 'addAll, retainAll, removeAll, removeIf i reszta. Dochodzą jeszcze metody dla początku i końca z Javy 21.'),
    11: Q('C', 'Co wypisze:', ['[20, 10]', '[10, 20, 10]', '[10, 20]', '[10]'], 'Druga dziesiątka została odrzucona, a pierwsza nie zmieniła miejsca.', M('', 'Set<Integer> s = new LinkedHashSet<>();\ns.add(10);\ns.add(20);\ns.add(10);\nSystem.out.println(s);')),
    12: Q('C', 'Jak jedną linią usunąć powtórki z listy bez mieszania?', ['new HashSet<>(lista)', 'new TreeSet<>(lista)', 'new LinkedHashSet<>(lista)', 'Set.copyOf(lista)'], 'Wszystkie cztery usuwają powtórki, ale tylko ten zostawia pierwotną kolejność.'),
    13: Q('B', 'Co wypisze:', ['[1, 3, 4, 5]', '[3, 1, 4, 5]', '[4, 1, 5, 3]', '[3, 1, 4, 1, 5, 3]'], 'Liczy się pierwsze wystąpienie, więc trójka z końca niczego nie przesuwa.', M('', 'System.out.println(new LinkedHashSet<>(List.of(3, 1, 4, 1, 5, 3)));')),
    14: Q('D', 'Robisz toArray() z LinkedHashSet. W jakiej kolejności będzie tablica?', ['Rosnącej', 'Dowolnej', 'Odwróconej', 'Takiej jak wstawianie'], 'Tablica powstaje przez przejście po zbiorze od początku do końca.'),
    15: Q('C', 'Gdzie widać różnicę między HashSet a LinkedHashSet?', ['W contains()', 'W remove()', 'Przy przechodzeniu po elementach', 'W size()'], 'Pytania „czy jest” i „ile jest” dają te same odpowiedzi w obu.'),
    16: Q('B', 'Co wypisze:', ['[Ola 20, Ola 30]', '[Ola 20]', '[Ola 30]', '[]'], 'Według equals() obie to ta sama osoba. Zostaje ta, która była pierwsza, a nie nowsza.', M('class Osoba {\n    String imie;\n    int wiek;\n    Osoba(String i, int w) { imie = i; wiek = w; }\n    public boolean equals(Object o) { return o instanceof Osoba x && imie.equals(x.imie); }\n    public int hashCode() { return imie.hashCode(); }\n    public String toString() { return imie + " " + wiek; }\n}', 'Set<Osoba> s = new LinkedHashSet<>();\ns.add(new Osoba("Ola", 20));\ns.add(new Osoba("Ola", 30));\nSystem.out.println(s);')),
    17: Q('B', 'Przechodzisz po tym samym zbiorze pętlą, przez forEach() i iteratorem. Czy kolejność będzie inna?', ['Tak, w forEach()', 'Nie, wszędzie ta sama', 'Tak, w iteratorze', 'Zależy od liczby elementów'], 'Wszystkie idą po tych samych połączeniach między elementami.'),
    18: Q('C', 'Co możesz zrobić ze zbiorem po clear()?', ['Nic, jest zamknięty', 'Tylko czytać', 'Używać go dalej', 'Przywrócić elementy'], 'Jest pusty, ale działa. Nowe elementy ustawią się od początku.'),
    19: Q('C', 'zbior.containsAll(List.of()), czyli pytanie o pustą listę. Co zwróci?', ['false', 'Wyjątek', 'true', 'Zależy od zbioru'], 'Nie ma elementu, którego by brakowało. To ta sama zasada co przy allMatch() na pustym strumieniu.'),
    20: Q('B', 'Zbiór miał milion miejsc, a zostały w nim 3 elementy. Kto szybciej go przejdzie?', ['HashSet', 'LinkedHashSet', 'Tak samo', 'Żaden nie skończy'], 'Idzie prosto od elementu do elementu. HashSet musi obejrzeć także puste miejsca swojej tablicy.'),
    21: Q('C', 'Z tekstu chcesz listę różnych słów, tak jak się pojawiały. Co zrobisz ze split(" ")?', ['Arrays.sort()', 'new HashSet<>(...)', 'new LinkedHashSet<>(...)', 'String.join()'], 'Tablicę zamień najpierw na listę: Arrays.asList(slowa).'),
    22: Q('B', 'Co wypisze:', ['[a, b, b, c]', '[a, b, c]', '[b, c, a]', '[c, b, a]'], 'addAll() dokłada na koniec tylko to, czego brakuje, czyli c. Litera b zostaje na swoim miejscu.', M('', 'Set<String> s = new LinkedHashSet<>(List.of("a", "b"));\ns.addAll(List.of("b", "c"));\nSystem.out.println(s);')),
    23: Q('B', 'Szukasz pierwszego znaku, który w napisie występuje raz. Co jest potrzebne?', ['Same różne znaki', 'Liczba wystąpień i kolejność', 'Posortowany napis', 'Długość napisu'], 'Pasuje LinkedHashMap ze znakiem i licznikiem. Sam zbiór nie powie, czy znak się powtórzył.'),
    24: Q('C', 'Historia wyszukiwania na zwykłej ArrayList: przed dodaniem wołasz contains(). Co zyskasz na LinkedHashSet?', ['Sortowanie', 'Numery miejsc', 'Szybsze sprawdzanie i prostszy kod', 'Mniej pamięci'], 'Lista przegląda elementy po kolei, a zbiór sprawdza od razu i sam pilnuje powtórek.'),
    25: Q('A', 'Strumień ma dać zbiór z zachowaną kolejnością. Co wpiszesz w collect()?', ['Collectors.toCollection(LinkedHashSet::new)', 'Collectors.toSet()', 'Collectors.toUnmodifiableSet()', 'LinkedHashSet.toSet()'], 'toSet() nie obiecuje kolejności, a w praktyce zwykle daje HashSet.'),
    26: Q('B', 'Co wypisze:', ['[1, 5, 7]', '[5, 1, 7]', '[8, 2]', '[7, 1, 5]'], 'Parzyste wypadły, a pozostałe zostały w swojej kolejności.', M('', 'Set<Integer> s = new LinkedHashSet<>(List.of(5, 8, 1, 2, 7));\ns.removeIf(n -> n % 2 == 0);\nSystem.out.println(s);')),
    27: Q('A', 'Ostatnio oglądane produkty: ten oglądany ponownie ma trafić na koniec. Co zrobisz?', ['remove(p), potem add(p)', 'Samo add(p)', 'Dwa razy add(p)', 'contains(p)'], 'Samo add() nie ruszy produktu, który już jest w zbiorze. W Javie 21 wystarczy addLast(p).'),
    28: Q('B', 'Co wypisze:', ['c a', 'b c', 'a c', 'b a'], 'Po usunięciu a pierwszym elementem jest b, a ostatnim nadal c.', M('', 'LinkedHashSet<String> s = new LinkedHashSet<>(List.of("a", "b", "c"));\ns.remove("a");\nSystem.out.println(s.getFirst() + " " + s.getLast());')),
    29: Q('C', 'Zbierasz trasy jako listy miast i chcesz pominąć takie same. Czy LinkedHashSet<List<String>> to zrobi?', ['Nie, zbiór nie przyjmie list', 'Nie, każda lista jest inna', 'Tak, listy porównuje się po zawartości', 'Tak, ale tylko dla dwóch miast'], 'List ma equals() i hashCode() oparte na elementach. Z tablicami by to nie zadziałało.'),
    30: Q('A', 'Zadanie ma się znaleźć na liście po wszystkim, czego wymaga. Kiedy dodać je do LinkedHashSet?', ['Po dodaniu jego wymagań', 'Zanim dodasz jego wymagania', 'Na samym początku', 'Bez różnicy'], 'Kolejność dodawania jest od razu kolejnością wykonania.'),
    31: Q('C', 'Co wypisze:', ['[A, B, C]', '[A, C, B]', '[B, C, A]', '[B, A, C]'], 'Usunięte A straciło swoje miejsce i wróciło jako nowy element na końcu.', M('', 'Set<String> s = new LinkedHashSet<>(List.of("A", "B", "C"));\ns.remove("A");\ns.add("A");\nSystem.out.println(s);')),
    32: Q('D', 'W zbiorze jest A, B. Czym się różni add("A") od remove("A") i add("A")?', ['Niczym', 'Pierwsze przesuwa, drugie nie', 'Pierwsze rzuca wyjątek', 'Drugie przesuwa A na koniec'], 'Samo add() widzi, że A już jest, i nic nie robi.'),
    33: Q('C', 'Co wypisze:', ['false', '[1, 2]', 'true', '[2, 1]'], 'Dla zbiorów liczy się tylko to, co jest w środku.', M('', 'Set<Integer> a = new LinkedHashSet<>(List.of(1, 2));\nSet<Integer> b = new LinkedHashSet<>(List.of(2, 1));\nSystem.out.println(a.equals(b));')),
    34: Q('A', 'Test ma sprawdzić także kolejność w LinkedHashSet. Jak porównać?', ['Zamienić oba na listy', 'Użyć equals() zbiorów', 'Porównać size()', 'Porównać hashCode()'], 'equals() i hashCode() zbiorów są takie same przy każdej kolejności. Lista ją uwzględnia.'),
    35: Q('D', 'W pętli for po zbiorze wołasz zbior.remove(x). Czym to grozi?', ['Zmianą kolejności', 'Podwójnym usunięciem', 'Niczym', 'ConcurrentModificationException'], 'Pętla zauważa, że zbiór zmienił się bez jej wiedzy. Użyj removeIf() albo it.remove().'),
    36: Q('C', 'Dwa wątki naraz dodają do LinkedHashSet. Czy to bezpieczne?', ['Tak', 'Tak, bo pamięta kolejność dodania', 'Nie, trzeba go zabezpieczyć', 'Tak, przy małym zbiorze'], 'Połączenia między elementami mogą się popsuć. Możesz użyć Collections.synchronizedSet().'),
    37: Q('D', 'Czy samo contains(x) przesuwa x na koniec, jako „ostatnio używany”?', ['Tak, zawsze', 'Tak, od Javy 21', 'Tak, po włączeniu opcji', 'Nie, sprawdzanie niczego nie zmienia'], 'Taką opcję ma LinkedHashMap. Tutaj trzeba element przenieść samemu.'),
    38: Q('C', 'Czemu zmienną deklaruje się jako Set<String> tagi = new LinkedHashSet<>()?', ['Bo inaczej się nie skompiluje', 'Bo Set jest szybszy', 'Bo łatwo zmienić rodzaj zbioru', 'Bo Set sortuje'], 'Reszta kodu używa tylko metod Set. Wyjątkiem są getFirst() i addLast(): Set ich nie ma, za to ma je SequencedSet.'),
    39: Q('D', 'Osoba jest w zbiorze, a jej hashCode() liczy się z imienia. Zmieniasz to imię. Co się stanie?', ['Osoba przejdzie na koniec', 'Zbiór sam się poprawi', 'Osoba zniknie z pętli po zbiorze', 'contains() może jej nie znaleźć'], 'Zbiór szuka w miejscu wyliczonym z nowego imienia, a osoba leży w starym. Pętla nadal ją pokaże.'),
    40: Q('A', 'Ile razy null może być w LinkedHashSet?', ['Raz', 'Wcale', 'Dowolnie', 'Dwa razy'], 'To zwykły element, więc obowiązuje zasada bez powtórek. TreeSet by go odrzucił.'),
    41: Q('A', 'Sprawdzasz tylko, czy numer już wystąpił. Kolejność cię nie obchodzi. Który zbiór?', ['HashSet', 'LinkedHashSet', 'TreeSet', 'Bez różnicy'], 'Nie płacisz pamięcią za kolejność, której nie użyjesz.'),
    42: Q('D', 'Ranking wyników ma być cały czas ułożony rosnąco, mimo nowych wpisów. Który zbiór?', ['HashSet', 'LinkedHashSet', 'Żaden', 'TreeSet'], 'Pamiętaj, że to nadal zbiór: dwa jednakowe wyniki zmienią się w jeden.'),
    43: Q('A', 'Który zbiór pokaże gości w kolejności przyjścia?', ['LinkedHashSet', 'HashSet', 'TreeSet', 'Set.of()'], 'Set.of() też nie obiecuje żadnej kolejności.'),
    44: Q('D', 'Dlaczego add() w TreeSet jest wolniejsze niż w LinkedHashSet?', ['Bo kopiuje zbiór', 'Bo sprawdza pamięć', 'Bo zapisuje kolejność', 'Bo szuka miejsca'], 'Musi porównać element z kilkoma innymi. LinkedHashSet po prostu dopina go na końcu.'),
    45: Q('A', 'Lista emaili ma powtórki. Chcesz je usunąć, a reszty nie ruszać. Czemu nie TreeSet?', ['Ułoży je alfabetycznie', 'Nie usuwa powtórek', 'Nie przyjmuje napisów', 'Jest niebezpieczny'], 'Pierwotnej kolejności już z niego nie odzyskasz.'),
    46: Q('D', 'new TreeSet<>(linked), a potem new LinkedHashSet<>(tree). Jaka będzie kolejność?', ['Pierwotna, z linked', 'Odwrócona', 'Dowolna', 'Posortowana'], 'LinkedHashSet pamięta to, co sam dostał, a dostał już ułożone elementy.'),
    47: Q('D', 'W kodzie wszędzie jest LinkedHashSet „na wszelki wypadek”. Czy to błąd?', ['Tak, da złe wyniki', 'Tak, nie skompiluje się', 'Nie, jest najszybszy', 'Nie, ale zużywa więcej pamięci'], 'Sugeruje też czytelnikowi, że kolejność jest ważna, choć nie jest.'),
    48: Q('A', 'Masz HashSet i robisz z niego LinkedHashSet. Czy wróci kolejność dodawania?', ['Nie, już jej nie ma', 'Tak, zawsze', 'Tak, przy samych liczbach', 'Tak, od Javy 21'], 'HashSet nigdy jej nie zapisał. Nowy zbiór zapamięta przypadkową kolejność, w jakiej dostał elementy.'),
    49: Q('C', 'Czego w LinkedHashSet nie zrobisz?', ['contains(x)', 'getLast()', 'get(5)', 'removeIf(...)'], 'Elementy nie mają numerów. Potrzebujesz piątego? Zamień zbiór na listę.'),
    50: Q('D', 'Pamiętasz 10 ostatnich plików. Jak po dodaniu jedenastego usunąć najstarszy?', ['remove(0)', 'clear()', 'remove(10)', 'removeFirst() albo iteratorem'], 'Najstarszy stoi na początku. remove(0) próbowałoby usunąć element równy 0.'),
    51: Q('D', 'Co wypisze:', ['3', '5', '0', '2'], 'Było 5 wpisów, różnych są 3, więc dwa to powtórki.', M('', 'List<String> logi = List.of("a", "b", "a", "c", "b");\nSystem.out.println(logi.size() - new LinkedHashSet<>(logi).size());')),
    52: Q('C', 'Idziesz przez graf i trzymasz drogę w LinkedHashSet. Kiedy wiesz, że trafiłeś na kółko?', ['Gdy droga jest długa', 'Gdy nie ma sąsiadów', 'Gdy następne miejsce już jest na drodze', 'Gdy wrócisz na start'], 'Kółko nie musi zawierać startu. Zbiór szybko odpowiada na pytanie, a kolejność pozwala je wypisać.'),
    53: Q('B', 'Po co w szukaniu kółka usuwać miejsce z drogi, gdy z niego wracasz?', ['Dla pamięci', 'Bo dwie drogi do jednego miejsca to nie kółko', 'Żeby nie wypisać go dwa razy', 'Bo graf się zmienia'], 'Do D można dojść przez B i przez C. Bez usuwania drugie dojście wyglądałoby jak powrót.'),
    54: Q('A', 'Kategorie mają iść w kolejności pojawienia się, a tagi w każdej też. Jaki typ?', ['LinkedHashMap z LinkedHashSet w środku', 'HashMap z HashSet w środku', 'TreeMap z TreeSet w środku', 'LinkedHashSet z HashMap w środku'], 'Mapa pilnuje kolejności kategorii, a zbiór kolejności tagów.'),
    55: Q('A', 'mapa.computeIfAbsent(k, x -> new LinkedHashSet<>()).add(tag). Kiedy powstaje nowy zbiór?', ['Tylko dla nowego klucza', 'Przy każdym wywołaniu metody', 'Nigdy', 'Co drugi raz'], 'Dla znanego klucza dostajesz zbiór, który już tam jest, i do niego trafia tag.'),
    56: Q('A', 'Okno na 3 różne zdarzenia zawiera 1, 2, 3. Wraca 1 i ma się odświeżyć. Co będzie w oknie?', ['2, 3, 1', '1, 2, 3', '1, 2, 3, 1', '3, 1'], 'Jedynka zmienia tylko miejsce, więc nikt nie wypada. Następne nowe zdarzenie wypchnie 2.'),
    57: Q('B', 'Dom wymaga ścian, ściany fundamentu. Funkcja dodaje zadanie na początku, zanim zajrzy do wymagań. Co wyjdzie?', ['fundament, ściany, dom', 'dom, ściany, fundament', 'Pusty zbiór', 'Wyjątek'], 'To kolejność odwrotna do potrzebnej. Dodawaj zadanie dopiero po jego wymaganiach.'),
    58: Q('D', 'Do Set<List<Integer>> dodajesz listę, a potem ją zmieniasz. Co jest nie tak?', ['Lista się skopiuje', 'Zbiór się posortuje', 'Zbiór ją usunie', 'Zbiór może jej już nie znaleźć'], 'Jej hashCode() jest teraz inny. Wkładaj kopię, np. List.copyOf(lista).'),
    59: Q('B', 'a.retainAll(b). Który zbiór się zmienił?', ['b', 'a', 'Oba', 'Żaden, powstał nowy'], 'Dlatego przed taką operacją zwykle robi się kopię: new LinkedHashSet<>(a).'),
    60: Q('A', 'if (odwiedzone.add(n)) kolejka.add(n);. Po co ten if?', ['add() zwraca true tylko za pierwszym razem', 'add() zwraca rozmiar', 'Żeby posortować n', 'Żeby usunąć n'], 'W jednej linii sprawdzasz i zapisujesz. Nie potrzeba osobnego contains().'),
    61: Q('B', 'LinkedHashSet z 1, 2 i HashSet z 2, 1. Czy są równe przez equals()?', ['Nie, to różne klasy', 'Tak', 'Nie, kolejność jest inna', 'Błąd kompilacji'], 'Każdy Set porównuje się tak samo: po zawartości. Z listą nie byłby równy nigdy.'),
    62: Q('C', 'Zbiór uprawnień jest kluczem w HashMap. Czego pilnować?', ['Żeby był pusty', 'Żeby był zawsze posortowany', 'Żeby go potem nie zmieniać', 'Żeby miał jeden element'], 'Po zmianie ma inny hashCode() i mapa nie znajdzie wpisu. Dobrym kluczem jest Set.copyOf().'),
    63: Q('B', 'Ile razy możesz przejść po LinkedHashSet?', ['Raz, jak po strumieniu', 'Dowolnie', 'Dwa razy', 'Do pierwszego remove()'], 'To zwykły zbiór danych. Jednorazowy jest tylko strumień, który z niego zrobisz.'),
    64: Q('C', 'linked.stream().filter(...).toList(). Jaka będzie kolejność listy?', ['Dowolna', 'Rosnąca', 'Taka jak wstawianie', 'Odwrócona'], 'Strumień idzie po zbiorze po kolei, a filter() tylko pomija niektóre elementy.'),
    65: Q('C', 'Co wypisze:', ['[3, 1, 2] [3, 1, 2]', '[1, 2, 3] [1, 2, 3]', '[1, 2, 3] [3, 1, 2]', '[3, 1, 2] [1, 2, 3]'], 'sorted() układa tylko elementy w strumieniu. Sam zbiór się nie zmienia.', M('', 'Set<Integer> s = new LinkedHashSet<>(List.of(3, 1, 2));\nSystem.out.println(s.stream().sorted().toList() + " " + s);')),
    66: Q('D', 'Set.copyOf(linked) ma dać kopię tylko do odczytu. Jaki jest haczyk?', ['Kopia pozwala na dodawanie', 'Powtórki wrócą', 'Nie przyjmie napisów', 'Kolejność może się zmienić'], 'Lepiej użyć Collections.unmodifiableSet(new LinkedHashSet<>(linked)).'),
    67: Q('D', 'Lista krajów na stronie skacze przy każdym wdrożeniu. W kodzie jest Set.of(...). Co zrobić?', ['Odświeżyć stronę', 'Dodać synchronized', 'Zmienić na HashSet', 'Zmienić na List.of(...)'], 'Set.of() celowo miesza kolejność przy każdym uruchomieniu. Powtórek i tak tu nie ma, więc wystarczy lista.'),
    68: Q('A', 'Pamięć na 100 wyników, z której wypada najdawniej używany. Jaki ruch wykonać przy każdym użyciu?', ['Przenieść element na koniec', 'Usunąć go', 'Posortować zbiór', 'Dodać go drugi raz'], 'Wtedy na początku zawsze stoi ten, którego najdłużej nikt nie dotknął.'),
    69: Q('A', 'Pacjenci mają być przyjmowani według pilności. Czy LinkedHashSet wystarczy?', ['Nie, zna tylko kolejność przyjścia', 'Tak, zawsze', 'Tak, z komparatorem', 'Tak, dzięki getFirst()'], 'Konstruktora z komparatorem nie ma. Tu pasuje PriorityQueue.'),
    70: Q('D', 'Czym removeIf() różni się od stream().filter() na LinkedHashSet?', ['Niczym', 'Miesza kolejność', 'Wymaga listy', 'Zmienia sam zbiór'], 'Strumień daje osobny wynik. I pamiętaj: removeIf() usuwa pasujące, a filter() je zostawia.'),
    71: Q('B', 'Jak bezpiecznie usunąć element w trakcie przechodzenia iteratorem it?', ['zbior.remove(x)', 'it.remove()', 'zbior.clear()', 'break'], 'Iterator sam wie o zmianie, więc nie zgłosi błędu. Najpierw trzeba zawołać it.next().'),
    72: Q('A', 'Czy możesz zapytać LinkedHashSet, kto stoi tuż po „kot”?', ['Nie, trzeba przejść po zbiorze', 'Tak, next("kot")', 'Tak, higher("kot")', 'Tak, get("kot")'], 'Połączenia są ukryte w środku. higher() ma TreeSet, ale tam chodzi o porządek, a nie o kolejność dodania.'),
    73: Q('A', 'Dlaczego każdy element zna także poprzedni, a nie tylko następny?', ['Żeby szybko usuwać ze środka', 'Żeby sortować', 'Żeby liczyć rozmiar', 'Żeby znaleźć powtórki'], 'Usuwany musi połączyć obu sąsiadów. Bez wskaźnika na poprzedni trzeba by szukać go od początku.'),
    74: Q('D', 'Od Javy 21: jak przejść po zbiorze od końca?', ['zbior.sort()', 'zbior.previous()', 'Collections.reverse(zbior)', 'zbior.reversed()'], 'Dostajesz widok w odwrotnej kolejności, bez kopiowania. Collections.reverse() działa tylko na listach.'),
    75: Q('A', 'Co wypisze:', ['[b, c, a]', '[a, b, c]', '[a, b, c, a]', '[c, b, a]'], 'addLast() ma postawić element na końcu, więc go przenosi. Zwykłe add() zostawiłoby a na początku.', M('', 'LinkedHashSet<String> s = new LinkedHashSet<>(List.of("a", "b", "c"));\ns.add("a");\ns.addLast("a");\nSystem.out.println(s);')),
    76: Q('A', 'Dwa zbiory mają te same elementy w innej kolejności. Czy hashCode() będzie równy?', ['Tak', 'Nie', 'Tylko przy liczbach', 'Zależy od Javy'], 'Są równe według equals(), więc muszą mieć ten sam hashCode(). To suma z elementów, a w sumie kolejność nie gra roli.'),
    77: Q('C', 'Zbiór jest kluczem w mapie. Dodajesz do niego element i wołasz mapa.get(zbior). Co prawdopodobnie dostaniesz?', ['Starą wartość', 'Nową wartość', 'null', 'Pusty zbiór'], 'Mapa szuka według nowego hashCode(), a wpis leży pod starym.'),
    78: Q('C', 'Co wypisze:', ['[2, 1]', '[1, 2, 3]', '[2, 1, 3]', 'Wyjątek'], 'To widok, a nie kopia. Przez niego nic nie zmienisz, ale zmiany w oryginale są widoczne.', M('', 'Set<Integer> s = new LinkedHashSet<>(List.of(2, 1));\nSet<Integer> widok = Collections.unmodifiableSet(s);\ns.add(3);\nSystem.out.println(widok);')),
    79: Q('B', 'Robot odwiedza strony i ma potem pokazać trasę bez powtórek. Czemu nie zwykła lista?', ['Lista nie zna kolejności', 'Sprawdzanie contains() byłoby coraz wolniejsze', 'Lista jest za duża', 'Lista się posortuje'], 'Przy 100 tysiącach stron lista przegląda je wszystkie za każdym razem, a zbiór odpowiada od razu.'),
    80: Q('D', 'Co zwróci getFirst() na pustym LinkedHashSet?', ['null', 'Optional.empty()', '0', 'Rzuci NoSuchElementException'], 'Sprawdź najpierw isEmpty() albo użyj stream().findFirst(), które da pusty Optional.'),
    81: Q('B', 'LinkedHashMap ma removeEldestEntry() do pilnowania limitu. A LinkedHashSet?', ['Ma to samo', 'Nie ma, sprawdzasz size() po dodaniu', 'Ma limit w konstruktorze', 'Sam usuwa po 16 elementach'], 'Liczba w konstruktorze to początkowe miejsce w pamięci, a nie górny limit.'),
    82: Q('D', 'Wiele wątków dodaje do wspólnego zbioru, a kolejność nie jest ważna. Co wybrać?', ['LinkedHashSet', 'HashSet', 'TreeSet', 'ConcurrentHashMap.newKeySet()'], 'To zbiór przygotowany do pracy wielu wątków. Pozostałe trzy trzeba by zabezpieczać samemu.'),
    83: Q('B', 'Zbiór jest w synchronizedSet(). Czy pętla po nim jest bezpieczna?', ['Tak', 'Nie, trzeba ją objąć synchronized', 'Tak, w Javie 21', 'Nie da się po nim iść'], 'Chronione są pojedyncze metody, a pętla to wiele kroków. Inny wątek może się wcisnąć między nie.'),
    84: Q('B', 'Zapisujesz LinkedHashSet do pliku przez serializację i odczytujesz. Co z kolejnością?', ['Znika', 'Zostaje', 'Odwraca się', 'Staje się rosnąca'], 'Elementy są zapisywane po kolei i w tej samej kolejności dodawane przy odczycie.'),
    85: Q('C', 'Pamięć podręczna LRU. Co z niej wypada, gdy brakuje miejsca?', ['Najmniejszy element', 'Ostatnio dodany', 'Najdawniej używany', 'Losowy'], 'Skrót od least recently used. Nie chodzi o wiek, tylko o ostatnie użycie.'),
    86: Q('B', 'Pamięć podręczna ma trzymać adres i treść strony. Czy LinkedHashSet wystarczy?', ['Tak', 'Nie, lepsza LinkedHashMap', 'Tak, z dwoma zbiorami', 'Nie, lepszy TreeSet'], 'Zbiór pamięta same adresy. Mapa połączy je z treścią i umie sama przesuwać używane wpisy.'),
    87: Q('C', 'Serwer dopisuje do zbioru każdy adres użytkownika i nigdy nic nie usuwa. Co się stanie po miesiącach?', ['Zbiór sam się wyczyści', 'Nic', 'Zabraknie pamięci', 'Adresy się powtórzą'], 'Brak powtórek nie oznacza limitu. Ustal rozmiar i usuwaj najstarsze.'),
    88: Q('D', 'Płatność może przyjść dwa razy z tym samym numerem. Jak pomóc sobie zbiorem ostatnich numerów?', ['Sortować numery', 'Zliczać je', 'Losowo odrzucać', 'Pominąć, gdy add() zwróci false'], 'Pilnuj rozmiaru: powtórka starsza niż pamiętane okno i tak przejdzie.'),
    89: Q('B', 'Ulice są dwukierunkowe. Z A idziesz do B, a w B widzisz sąsiada A. Czy to kółko?', ['Tak', 'Nie, to ta sama ulica z powrotem', 'Tak, bo A już było', 'Zależy od długości'], 'Przy takich grafach pomija się miejsce, z którego właśnie przyszedłeś.'),
    90: Q('A', 'Dwa zakupy po 50 zł w tej samej kategorii, zapisane jako rekordy, trafiają do LinkedHashSet. Ile zostanie?', ['Jeden', 'Dwa', 'Zero', 'Zależy od kolejności'], 'Rekordy z tymi samymi danymi są równe, więc suma wydatków będzie za mała. Użyj listy albo dodaj numer zakupu.'),
    91: Q('D', 'Kolega mówi: „LinkedHashSet to taka posortowana wersja HashSet”. Co poprawisz?', ['Nic', 'Sortuje malejąco', 'Sortuje tylko liczby', 'Pamięta kolejność, ale nie sortuje'], 'Dodaj 5, 1, 3 i wypisz zbiór: zostanie 5, 1, 3. Posortowany jest TreeSet.'),
    92: Q('B', 'Które operacje w LinkedHashSet nie zależą od liczby elementów?', ['toArray() i pętla', 'add(), contains() i remove()', 'removeIf()', 'containsAll()'], 'Pozostałe muszą przejść po wielu elementach.'),
    93: Q('C', 'distinct() w strumieniu listy a LinkedHashSet. Czym różni się wynik?', ['distinct() miesza kolejność', 'distinct() zostawia ostatnie wystąpienia', 'Niczym, zostają pierwsze wystąpienia', 'LinkedHashSet sortuje'], 'Wybierz to, co wygodniejsze: strumień do dalszej obróbki albo zbiór do dalszego sprawdzania contains().'),
    94: Q('A', 'Zbiór A: 1, 2. Zbiór B: 2, 1. Co jest inne?', ['Tylko kolejność w pętli', 'equals()', 'size()', 'contains(1)'], 'Reszta pytań o oba zbiory da te same odpowiedzi.'),
    95: Q('A', 'Zadanie ma wrócić na koniec listy zadań. Czemu samo add(z) nie działa?', ['Zadanie już tam jest', 'add() stawia na początku', 'Zbiór jest pełny', 'add() sortuje'], 'Dostaniesz false i nic się nie zmieni. Najpierw remove(z).'),
    96: Q('B', 'O co zapytać, zanim zmienisz HashSet na LinkedHashSet?', ['Czy elementów jest dużo?', 'Czy ktoś widzi kolejność?', 'Czy są powtórki?', 'Czy to napisy?'], 'Strona, plik, raport albo test zwykle tak. Zbiór do samego sprawdzania nie.'),
    97: Q('B', 'Co zyskuje LinkedHashSet od Javy 21?', ['Sortowanie', 'Metody dla początku i końca', 'Powtórki', 'Numery miejsc'], 'getFirst(), getLast(), addFirst(), addLast(), removeFirst(), removeLast() i reversed(). Opisuje je typ SequencedSet.'),
    98: Q('D', 'Set<String> s = new LinkedHashSet<>(); s.getFirst(); Czemu się nie kompiluje?', ['Zbiór jest pusty', 'Nie ma takiej metody w Javie', 'Brakuje rzutowania na String', 'Typ Set jej nie ma'], 'Kompilator patrzy na typ zmiennej. Zadeklaruj SequencedSet<String> albo LinkedHashSet<String>.'),
    99: Q('D', 'Potrzebujesz: bez powtórek, w kolejności dodania, a czasem piąty element. Co zrobisz?', ['get(4) na zbiorze', 'TreeSet', 'HashSet', 'LinkedHashSet i zamiana na listę'], 'new ArrayList<>(zbior).get(4). Jeśli dzieje się to często, trzymaj listę obok zbioru.'),
    100: Q('B', 'Który opis pasuje do LinkedHashSet?', ['Szybki, kolejność dowolna', 'Szybki, kolejność dodania', 'Wolniejszy, posortowany', 'Z powtórkami i numerami'], 'Pierwszy to HashSet, trzeci TreeSet, a czwarty ArrayList.'),
  },
  grafiki: [
    { plik: 'q-przenies', pytania: [27, 31, 32, 37, 56, 68, 75, 95], svg: ['przeplyw', { title: 'A wraca na koniec',
      alt: 'Zbiór A, B, C. add A niczego nie zmienia. Po remove zostaje B, C, a po add jest B, C, A.',
      steps: [{ code: 'A B C', lines: ['na początku'], tone: 'net' }, { code: 'add(A)', lines: ['A B C', 'bez zmian'], tone: 'brak' }, { code: 'remove(A)', lines: ['B C'], tone: 'host' }, { code: 'add(A)', lines: ['B C A'], tone: 'ok' }],
      note: 'W Javie 21 dwa ostatnie kroki zastępuje addLast(A).' }] },
    { plik: 'q-wybor', pytania: [7, 8, 41, 42, 43, 45, 69, 99, 100], svg: ['warstwy', { title: 'Czego potrzebujesz?',
      alt: 'Bez powtórek i bez kolejności HashSet, z kolejnością dodania LinkedHashSet, posortowane TreeSet, z powtórkami lub numerami ArrayList.',
      rows: [{ name: 'HashSet', desc: 'tylko sprawdzam, czy jest', tag: 'dowolnie', tone: 'host' }, { name: 'LinkedHashSet', desc: 'ma zostać kolejność dodania', tag: 'jak weszły', tone: 'ok' }, { name: 'TreeSet', desc: 'ma być zawsze ułożone', tag: 'rosnąco', tone: 'net' }, { name: 'ArrayList', desc: 'powtórki albo numery miejsc', tag: 'get(i)', tone: 'vio' }], note: 'Pierwsze trzy nie przyjmują powtórek.' }] },
    { plik: 'q-gubi', pytania: [12, 25, 46, 48, 66, 67], svg: ['warstwy', { title: 'Wchodzi LinkedHashSet: kot, ala, pies',
      alt: 'ArrayList i unmodifiableSet zachowują kolejność, Set.copyOf i toSet jej nie obiecują, a TreeSet sortuje.',
      rows: [{ name: 'new ArrayList<>', desc: 'kot, ala, pies', tag: 'zostaje', tone: 'ok' }, { name: 'unmodifiableSet', desc: 'kot, ala, pies', tag: 'zostaje', tone: 'ok' }, { name: 'Set.copyOf', desc: 'te same słowa', tag: 'nieznana', tone: 'no' }, { name: 'toSet()', desc: 'te same słowa', tag: 'nieznana', tone: 'no' }, { name: 'new TreeSet<>', desc: 'ala, kot, pies', tag: 'alfabet', tone: 'host' }], note: 'Raz zgubionej kolejności nie da się odzyskać.' }] },
    { plik: 'q-rowne', pytania: [33, 34, 61, 76, 94], svg: ['warstwy', { title: 'Zbiory 1, 2 oraz 2, 1',
      alt: 'equals i hashCode są takie same, wypisany tekst jest inny, a listy z tych zbiorów nie są równe.',
      rows: [{ name: 'a.equals(b)', desc: 'te same elementy', tag: 'true', tone: 'ok' }, { name: 'hashCode()', desc: 'suma z elementów', tag: 'równe', tone: 'ok' }, { name: 'toString()', desc: '[1, 2] i [2, 1]', tag: 'różne', tone: 'host' }, { name: 'jako listy', desc: '[1, 2] i [2, 1]', tag: 'false', tone: 'no' }], note: 'Chcesz sprawdzić kolejność? Porównuj listy.' }] },
    { plik: 'q-powtorka', pytania: [6, 11, 13, 16, 22, 90], svg: ['warstwy', { title: 'Wchodzi Ola 20, Piotr 25, Ola 30',
      alt: 'Przy equals po imieniu trzecia osoba jest powtórką i odpada, zostaje Ola 20 na pierwszym miejscu.',
      rows: [{ name: 'Ola 20', desc: 'nowe imię', tag: 'miejsce 1', tone: 'ok' }, { name: 'Piotr 25', desc: 'nowe imię', tag: 'miejsce 2', tone: 'ok' }, { name: 'Ola 30', desc: 'imię już jest', tag: 'odrzucona', tone: 'no' }], note: 'Równość ustala tu samo imię. Wygrywa pierwszy, a nie nowszy.' }] },
    { plik: 'q-kolejnosc', pytania: [30, 57], svg: ['warstwy', { title: 'Dom wymaga ścian, ściany fundamentu',
      alt: 'Dodawanie przed wymaganiami daje dom, ściany, fundament. Dodawanie po wymaganiach daje fundament, ściany, dom.',
      rows: [{ name: 'najpierw siebie', desc: 'dom, ściany, fundament', tag: 'źle', tone: 'no' }, { name: 'najpierw wymagania', desc: 'fundament, ściany, dom', tag: 'dobrze', tone: 'ok' }], note: 'LinkedHashSet zapisuje dokładnie to, w jakiej kolejności dodajesz.' }] },
    { plik: 'q-kolko', pytania: [52, 53, 89], svg: ['przeplyw', { title: 'Droga przez graf: S, A, B, C i znowu A',
      alt: 'Droga rośnie od S przez A i B do C. Następne miejsce A już jest na drodze, więc kółko to A, B, C.',
      steps: [{ code: 'S', lines: ['start'], tone: 'net' }, { code: 'S A', lines: ['idziemy dalej'], tone: 'net' }, { code: 'S A B C', lines: ['idziemy dalej'], tone: 'net' }, { code: 'A', lines: ['już na drodze:', 'kółko A B C A'], tone: 'no' }],
      note: 'Start S do kółka nie należy.' }] },
    { plik: 'q-konce', pytania: [28, 49, 50, 72, 74, 80, 97, 98], svg: ['warstwy', { title: 'Zbiór a, b, c: o co możesz zapytać?',
      alt: 'getFirst daje a, getLast c, reversed c, b, a. Metody get z numerem nie ma.',
      rows: [{ name: 'getFirst()', desc: 'najstarszy, od Javy 21', tag: 'a', tone: 'ok' }, { name: 'getLast()', desc: 'najnowszy, od Javy 21', tag: 'c', tone: 'ok' }, { name: 'reversed()', desc: 'widok od końca, od Javy 21', tag: 'c b a', tone: 'ok' }, { name: 'get(1)', desc: 'zbiór nie zna numerów', tag: 'nie ma', tone: 'no' }], note: 'Zmienna typu Set tych metod nie pokaże, SequencedSet tak.' }] },
  ],
};
