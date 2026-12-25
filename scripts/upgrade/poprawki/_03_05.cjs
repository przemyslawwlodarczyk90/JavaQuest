// 03/05 HashSet
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Lista przyjmie ten sam element dziesięć razy. Czasem właśnie tego nie chcesz: jedna osoba ma oddać jeden głos, a tag przy artykule ma być jeden. `HashSet` pilnuje, żeby nic się nie powtarzało, i błyskawicznie odpowiada na pytanie „czy to już tu jest?”.' },
    { naglowek: 'Czym jest HashSet — i czym NIE jest', tekst: '`HashSet` to zbiór, czyli kolekcja bez powtórek. Próba dodania czegoś, co już w nim jest, nic nie zmienia i nie rzuca wyjątku.\n\nNie jest listą. Nie ma numerów, więc nie ma też `get(0)`. Nie obiecuje żadnej kolejności: elementy mogą się wypisać inaczej, niż je dodawałeś.\n\nW środku używa `HashMap`: twoje elementy są jej kluczami.' },
    { naglowek: 'HashSet jako worek z unikalnymi żetonami', tekst: 'Lista to sznurek koralików: dwa takie same mogą wisieć obok siebie. `HashSet` to worek na żetony, w którym każdy wzór może być tylko raz. Drugi taki sam nie wejdzie. O „trzeci żeton od góry” też nie poprosisz, bo w worku nie ma kolejności.' },
    { naglowek: 'Set to interfejs, HashSet to jedna z jego implementacji', tekst: '`Set` mówi tylko: bez powtórek. Trzy najczęstsze klasy różnią się kolejnością:', kod: `Set<String> a = new HashSet<>(List.of("C", "A", "B"));       // kolejność bez gwarancji, najszybszy
Set<String> b = new LinkedHashSet<>(List.of("C", "A", "B")); // kolejność dodawania
Set<String> c = new TreeSet<>(List.of("C", "A", "B"));       // zawsze posortowane

System.out.println(b); // [C, A, B]
System.out.println(c); // [A, B, C]` },
    { naglowek: 'Podstawowe operacje: add, contains, remove', tekst: '`add` zwraca `true`, gdy element doszedł, i `false`, gdy już był. `contains` nie przegląda zbioru po kolei, tylko od razu zagląda we właściwe miejsce, więc trwa podobnie dla stu i dla miliona elementów.', kod: `Set<String> jezyki = new HashSet<>();
System.out.println(jezyki.add("Java"));   // true
System.out.println(jezyki.add("Python")); // true
System.out.println(jezyki.add("Java"));   // false: już jest

System.out.println(jezyki.size());           // 2
System.out.println(jezyki.contains("Java")); // true` },
    { naglowek: 'Operacje na zbiorach: suma, iloczyn, różnica', tekst: 'Wspólne elementy, wszystkie razem albo „te bez tamtych” dostajesz jedną metodą. Uwaga: każda zmienia zbiór, na którym ją wołasz. Dlatego najpierw zrób kopię.', kod: `Set<Integer> a = new HashSet<>(Set.of(1, 2, 3, 4, 5));
Set<Integer> b = new HashSet<>(Set.of(3, 4, 5, 6, 7));

Set<Integer> suma = new HashSet<>(a); // kopia, a zostaje nietknięte
suma.addAll(b);        // 1, 2, 3, 4, 5, 6, 7

Set<Integer> iloczyn = new HashSet<>(a);
iloczyn.retainAll(b);  // 3, 4, 5

Set<Integer> roznica = new HashSet<>(a);
roznica.removeAll(b);  // 1, 2`, grafika: { plik: 'operacje', svg: ['warstwy', {
      title: 'A = {1, 2, 3, 4, 5}, B = {3, 4, 5, 6, 7}',
      alt: 'Suma to liczby od 1 do 7, iloczyn to 3, 4, 5, różnica A bez B to 1 i 2, a różnica B bez A to 6 i 7.',
      rows: [{ name: 'suma', desc: 'addAll: wszystko, bez powtórek', tag: '1 2 3 4 5 6 7', tone: 'net' }, { name: 'iloczyn', desc: 'retainAll: tylko wspólne', tag: '3 4 5', tone: 'ok' }, { name: 'A bez B', desc: 'a.removeAll(b)', tag: '1 2', tone: 'host' }, { name: 'B bez A', desc: 'b.removeAll(a)', tag: '6 7', tone: 'vio' }],
      note: 'W różnicy ważna jest kolejność: A bez B to nie to samo co B bez A.' }] } },
    { naglowek: 'Co dzieje się przy set.add(element)', tekst: '1. Zbiór woła `element.hashCode()` i dostaje liczbę.\n2. Z tej liczby wylicza numer kubełka, czyli miejsca w tablicy.\n3. Zagląda tylko do tego kubełka i porównuje przez `equals()`.\n4. Jest równy? `add` zwraca `false`. Nie ma? Element zostaje, a `add` zwraca `true`.\n\nPozostałych kubełków nikt nie otwiera. Stąd szybkość i stąd wymaganie, by równe obiekty dawały tę samą liczbę.', grafika: { plik: 'kubelki', svg: ['przeplyw', {
      title: 'Drugie add("Java") do małego zbioru',
      alt: 'Dla napisu Java hashCode daje 2301506, z tego wychodzi kubełek 1 z 16. W kubełku leży już równy napis, więc add zwraca false.',
      steps: [{ code: 'hashCode()', lines: ['2301506'], tone: 'net' }, { code: 'kubełek', lines: ['nr 1 z 16'], tone: 'host' }, { code: 'equals()', lines: ['leży tu „Java”', 'równe'], tone: 'vio' }, { code: 'add: false', lines: ['nic nie doszło'], tone: 'no' }],
      note: 'Pozostałych 15 kubełków nikt nie sprawdzał.' }] } },
    { naglowek: 'Własne klasy w HashSet wymagają equals() i hashCode()', tekst: 'Zbiór nie wie, co w twojej klasie znaczy „taki sam”. Musisz mu to powiedzieć, nadpisując `equals()` i `hashCode()`. Bez tego każdy obiekt utworzony przez `new` jest inny, nawet gdy dane są identyczne. `String`, `Integer` i rekordy mają to gotowe.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Kto już zagłosował albo użył kuponu.\n- Usuwanie powtórek z pliku.\n- „Czy byłem już na tym polu?” przy szukaniu drogi.\n- Wspólne tagi dwóch artykułów, uprawnienia bez tych zablokowanych.' },
    { naglowek: 'Pułapka: własna klasa bez equals()/hashCode() w HashSet', tekst: 'Program się kompiluje, nie ma wyjątku, a powtórki i tak wchodzą. Klasa bez `equals()` i `hashCode()` dziedziczy je z `Object`, a tam „równy” znaczy „ten sam obiekt”, jak przy `==`.' },
    { naglowek: 'Klasa Student bez equals()/hashCode()', tekst: 'Te same dane, a zbiór widzi dwóch różnych studentów.', kod: `class Student { // brakuje equals() i hashCode()
    String name;
    int id;
    Student(String name, int id) { this.name = name; this.id = id; }
}

Set<Student> studenci = new HashSet<>();
studenci.add(new Student("Jan", 1001));
studenci.add(new Student("Jan", 1001));
System.out.println(studenci.size()); // 2` },
    { naglowek: 'Naprawa: nadpisz equals() i hashCode()', tekst: 'Obie metody patrzą na te same pola. Jeszcze krócej: `record Student(String name, int id) { }` ma je od razu. Pola są `final`, żeby nikt nie zmienił ich, gdy obiekt leży już w zbiorze.', kod: `class Student {
    final String name;
    final int id;
    Student(String name, int id) { this.name = name; this.id = id; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Student s = (Student) o;
        return id == s.id && Objects.equals(name, s.name);
    }

    @Override
    public int hashCode() { return Objects.hash(name, id); }
}

Set<Student> studenci = new HashSet<>();
studenci.add(new Student("Jan", 1001));
studenci.add(new Student("Jan", 1001)); // false: taki już jest
System.out.println(studenci.size()); // 1` },
    { naglowek: 'Kiedy HashSet, a kiedy inna implementacja Set', tekst: '- `HashSet`: kolejność cię nie obchodzi. Wybór domyślny.\n- `LinkedHashSet`: bez powtórek, ale w kolejności dodawania.\n- `TreeSet`: zawsze posortowane, trochę wolniejszy.\n- Lista: gdy powtórki są potrzebne albo sięgasz po numerze.' },
    { naglowek: 'Katalog metod: Set / HashSet', tekst: 'Podstawowe:\n- `add(e)`: dodaje, `false` gdy już był,\n- `remove(e)`: usuwa, `false` gdy go nie było,\n- `contains(e)`: czy jest,\n- `size()`, `isEmpty()`, `clear()`.\n\nCałe zbiory (pierwsze trzy zmieniają zbiór, na którym je wołasz):\n- `addAll(k)`: suma,\n- `retainAll(k)`: zostaw tylko wspólne,\n- `removeAll(k)`: usuń te, które są w `k`,\n- `containsAll(k)`: czy są wszystkie z `k`.\n\nPrzechodzenie: for-each, `iterator()`, `forEach(...)`, `stream()`. Usuwanie z warunkiem: `removeIf(...)`.\n\n`Set.of(...)` tworzy zbiór, którego nie da się zmienić. Powtórka przy tworzeniu kończy się wyjątkiem.', kod: `Set<Integer> liczby = new HashSet<>(Set.of(1, 2, 3, 4, 5, 6));
liczby.removeIf(n -> n % 2 == 0);
System.out.println(liczby); // zostały 1, 3, 5

Set<String> male = Set.of("x", "y");
Set<String> duze = Set.of("x", "y", "z");
System.out.println(duze.containsAll(male)); // true

try {
    Set.of("a", "a");
} catch (IllegalArgumentException e) {
    System.out.println("Set.of nie przyjmuje powtórek");
}` },
    { naglowek: 'Podsumowanie', tekst: '`HashSet` trzyma każdy element raz i błyskawicznie sprawdza, czy coś w nim jest. Nie ma numerów ani obiecanej kolejności. Własna klasa musi mieć `equals()` i `hashCode()`, najprościej jako rekord. Obiektu, który leży w zbiorze, nie zmieniaj. Kolejność dodawania zachowa `LinkedHashSet`, a sortowanie da `TreeSet`.' },
  ],
  zamiany: [],
  zadania: {
    1: { hint: 'Powtórzone „java” i „python” nie wejdą drugi raz. Kolejność wypisania może być inna niż dodawania.', solution: imp('HashSet', 'List', 'Set') + `public static void main(String[] args) {
    Set<String> set = new HashSet<>();
    for (String s : List.of("java", "python", "java", "c++", "python"))
        System.out.println("add(" + s + "): " + set.add(s)); // przy powtórkach false
    System.out.println("Rozmiar: " + set.size() + ", zawartość: " + set); // 3
    System.out.println(set.contains("java") + " " + set.contains("rust")); // true false
}` },
    2: { hint: 'Wystarczy przekazać listę do konstruktora HashSet.', solution: imp('HashSet', 'List', 'Set') + `public static void main(String[] args) {
    List<Integer> list = List.of(1, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5);
    Set<Integer> unique = new HashSet<>(list);
    System.out.println(unique + ", było " + list.size() + ", jest " + unique.size()); // było 11, jest 5
}` },
    3: { prompt: 'A={1,2,3,4,5}, B={3,4,5,6,7}. Oblicz sumę (∪), część wspólną (∩) oraz różnice A\\B i B\\A. Oryginały mają pozostać bez zmian.', hint: 'Za każdym razem zacznij od kopii: new HashSet<>(a).', solution: imp('HashSet', 'Set') + `public static void main(String[] args) {
    Set<Integer> a = Set.of(1, 2, 3, 4, 5), b = Set.of(3, 4, 5, 6, 7);

    Set<Integer> union = new HashSet<>(a);
    union.addAll(b);
    Set<Integer> common = new HashSet<>(a);
    common.retainAll(b);
    Set<Integer> aMinusB = new HashSet<>(a);
    aMinusB.removeAll(b);
    Set<Integer> bMinusA = new HashSet<>(b);
    bMinusA.removeAll(a);

    System.out.println("suma " + union + ", wspólne " + common); // 1-7 oraz 3, 4, 5
    System.out.println("A bez B " + aMinusB + ", B bez A " + bMinusA); // 1, 2 oraz 6, 7
    System.out.println("oryginały: " + a.size() + " i " + b.size()); // 5 i 5
}` },
    4: { prompt: 'Sprawdź przez containsAll, czy {3,4} jest podzbiorem {1,2,3,4,5}. Sprawdź też w drugą stronę oraz dla {3,9}.', hint: 'Większy zbiór stoi przed kropką: duzy.containsAll(maly).', solution: imp('Set') + `public static void main(String[] args) {
    Set<Integer> big = Set.of(1, 2, 3, 4, 5), small = Set.of(3, 4);
    System.out.println(big.containsAll(small));         // true: small jest podzbiorem big
    System.out.println(small.containsAll(big));         // false
    System.out.println(big.containsAll(Set.of(3, 9)));  // false: brakuje 9
}` },
    5: { prompt: 'HashSet<Integer>: {5,3,8,1,9,2}. Przejdź po nim trzema sposobami: for-each, forEach z lambdą i Iterator.', hint: 'Działa to tak samo jak na liście. Pętli z get(i) nie napiszesz, bo zbiór nie ma numerów.', solution: imp('HashSet', 'Iterator', 'List', 'Set') + `public static void main(String[] args) {
    Set<Integer> set = new HashSet<>(List.of(5, 3, 8, 1, 9, 2));
    for (int n : set) System.out.print(n + " ");
    System.out.println();
    set.forEach(n -> System.out.print(n + " "));
    System.out.println();
    Iterator<Integer> it = set.iterator();
    while (it.hasNext()) System.out.print(it.next() + " ");
    System.out.println();
    // Małe liczby często wychodzą po kolei. To przypadek, nie obietnica.
}` },
    6: { hint: 'equals() i hashCode() muszą patrzeć na te same pola: x i y.', solution: imp('HashSet', 'Objects', 'Set') + `class Point {
    final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
    @Override public boolean equals(Object o) {
        return o instanceof Point p && x == p.x && y == p.y;
    }
    @Override public int hashCode() { return Objects.hash(x, y); }
}

public static void main(String[] args) {
    Set<Point> points = new HashSet<>();
    points.add(new Point(1, 2));
    points.add(new Point(3, 4));
    System.out.println(points.add(new Point(1, 2))); // false
    points.add(new Point(5, 6));
    System.out.println("Rozmiar: " + points.size()); // 3
}` },
    7: { prompt: 'Klasa BadPoint(x,y) bez equals/hashCode. Dodaj (1,2),(1,2),(3,4) do HashSet. Wypisz rozmiar i wyjaśnij, skąd się wziął.', hint: 'Bez equals() każdy obiekt utworzony przez new jest inny od pozostałych.', solution: imp('HashSet', 'Set') + `class BadPoint {
    final int x, y;
    BadPoint(int x, int y) { this.x = x; this.y = y; }
}

public static void main(String[] args) {
    Set<BadPoint> points = new HashSet<>();
    BadPoint first = new BadPoint(1, 2);
    points.add(first);
    points.add(new BadPoint(1, 2));
    points.add(new BadPoint(3, 4));
    System.out.println("Rozmiar: " + points.size());  // 3 zamiast 2: equals z Object działa jak ==
    System.out.println(points.contains(new BadPoint(1, 2))); // false
    System.out.println(points.contains(first));              // true, bo to ten sam obiekt
}` },
    8: { prompt: 'Lista: {"anna","bartek","anna","celina","bartek","damian"}. Utwórz z niej HashSet i wypisz liczbę różnych imion. Potem zamień zbiór z powrotem na listę i ją posortuj.', hint: 'new HashSet<>(lista) usuwa powtórki, a new ArrayList<>(zbior) wraca do listy.', solution: imp('ArrayList', 'Collections', 'HashSet', 'List', 'Set') + `public static void main(String[] args) {
    List<String> names = List.of("anna", "bartek", "anna", "celina", "bartek", "damian");
    Set<String> unique = new HashSet<>(names);
    System.out.println("Różnych imion: " + unique.size()); // 4

    List<String> back = new ArrayList<>(unique); // kolejność taka, jaką dał zbiór
    Collections.sort(back);
    System.out.println(back); // [anna, bartek, celina, damian]
}` },
    9: { prompt: 'Porównaj czas contains() dla ArrayList<Integer> i HashSet<Integer> z 1 000 000 elementów. Szukaj ostatniego elementu 100 razy i zmierz czas przez System.nanoTime().', hint: 'Jedno wywołanie jest za krótkie, by dobrze je zmierzyć. Powtórz je i użyj wyniku, np. policz trafienia.', solution: imp('ArrayList', 'Collection', 'HashSet', 'List', 'Set') + `static void measure(String name, Collection<Integer> data) {
    int hits = 0;
    long start = System.nanoTime();
    for (int i = 0; i < 100; i++) if (data.contains(999_999)) hits++;
    System.out.println(name + ": " + (System.nanoTime() - start) / 1000 + " µs, trafień " + hits);
}

public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    for (int i = 0; i < 1_000_000; i++) list.add(i);
    Set<Integer> set = new HashSet<>(list);

    measure("ArrayList", list); // przegląda milion elementów za każdym razem
    measure("HashSet", set);    // zagląda do jednego kubełka
}` },
    10: { prompt: 'Dodaj do HashSet 5 elementów, wypisz size() i isEmpty(). Wywołaj clear() i wypisz je znowu. Czy po clear() można dalej dodawać?', hint: 'clear() opróżnia zbiór, ale sam zbiór dalej istnieje.', solution: imp('HashSet', 'Set') + `public static void main(String[] args) {
    Set<Integer> set = new HashSet<>();
    for (int i = 1; i <= 5; i++) set.add(i);
    System.out.println(set.size() + " " + set.isEmpty()); // 5 false
    set.clear();
    System.out.println(set.size() + " " + set.isEmpty()); // 0 true
    set.add(100);
    System.out.println(set); // [100]
}` },
    11: { prompt: 'Tekst: "to be or not to be that is the question". Podziel na słowa. Ile jest różnych słów? Wypisz te, które wystąpiły tylko raz.', hint: 'Dwa zbiory: „widziane” i „powtórzone”. Gdy add() do pierwszego zwróci false, słowo trafia do drugiego.', solution: imp('HashSet', 'LinkedHashSet', 'Set') + `public static void main(String[] args) {
    String text = "to be or not to be that is the question";
    Set<String> seen = new LinkedHashSet<>(), repeated = new HashSet<>();
    for (String word : text.split(" ")) if (!seen.add(word)) repeated.add(word);
    System.out.println("Różnych słów: " + seen.size()); // 8

    Set<String> once = new LinkedHashSet<>(seen);
    once.removeAll(repeated);
    System.out.println("Tylko raz: " + once); // [or, not, that, is, the, question]
}` },
    12: { hint: 'Po retainAll(b) masz wspólne dla A i B. Z tego raz zrób retainAll(c), a raz removeAll(c), na osobnych kopiach.', solution: imp('HashSet', 'Set') + `public static void main(String[] args) {
    Set<Integer> a = Set.of(1, 2, 3, 4), b = Set.of(2, 3, 4, 5), c = Set.of(3, 4, 5, 6);

    Set<Integer> ab = new HashSet<>(a);
    ab.retainAll(b);
    Set<Integer> all = new HashSet<>(ab);
    all.retainAll(c);
    Set<Integer> notC = new HashSet<>(ab);
    notC.removeAll(c);
    System.out.println("A, B i C: " + all);        // 3, 4
    System.out.println("A i B, bez C: " + notC);   // 2
}` },
    13: { prompt: 'Sprawdź, czy dwa słowa są zbudowane z tych samych liter: porównaj ich HashSet<Character>. Przetestuj "listen"/"silent", "hello"/"world", "rat"/"tar". Potem pokaż na parze "aab"/"abb", dlaczego to nie wystarcza do wykrycia anagramu, i napisz poprawne isAnagram.', hint: 'Zbiór nie pamięta, ile razy litera wystąpiła. Porównaj posortowane tablice liter.', solution: imp('Arrays', 'HashSet', 'Set') + `static Set<Character> letters(String s) {
    Set<Character> set = new HashSet<>();
    for (char c : s.toCharArray()) set.add(c);
    return set;
}
static boolean isAnagram(String a, String b) {
    char[] x = a.toCharArray(), y = b.toCharArray();
    Arrays.sort(x);
    Arrays.sort(y);
    return Arrays.equals(x, y);
}

public static void main(String[] args) {
    String[][] pairs = {{"listen", "silent"}, {"hello", "world"}, {"rat", "tar"}, {"aab", "abb"}};
    for (String[] p : pairs)
        System.out.println(p[0] + "/" + p[1] + ": te same litery " + letters(p[0]).equals(letters(p[1])) + ", anagram " + isAnagram(p[0], p[1]));
    // aab/abb: te same litery true, anagram false
}` },
    14: { prompt: 'Klasa śledząca odwiedzone strony: visit(url) zapisuje, isVisited(url) sprawdza, getCount() zwraca liczbę różnych stron. Zasymuluj 10 wizyt z powtórzeniami.', hint: 'Powtórne add() niczego nie zmieni, więc nie musisz nic sprawdzać.', solution: imp('HashSet', 'Set') + `class VisitTracker {
    private final Set<String> visited = new HashSet<>();
    void visit(String url) { visited.add(url); }
    boolean isVisited(String url) { return visited.contains(url); }
    int getCount() { return visited.size(); }
}

public static void main(String[] args) {
    VisitTracker tracker = new VisitTracker();
    String[] urls = {"a.com", "b.com", "a.com", "c.com", "a.com", "b.com", "d.com", "a.com", "e.com", "c.com"};
    for (String url : urls) tracker.visit(url);
    System.out.println(tracker.getCount() + " różnych z " + urls.length); // 5 różnych z 10
    System.out.println(tracker.isVisited("a.com") + " " + tracker.isVisited("x.com")); // true false
}` },
    15: { prompt: 'Tablica {2,7,11,15} i suma 9. Znajdź parę liczb, która ją daje, przechodząc tablicę tylko raz. Użyj HashSet. Sprawdź też sumę 100, dla której pary nie ma.', hint: 'Dla liczby n brakuje (suma - n). Sprawdź, czy ta brakująca już była.', solution: imp('HashSet', 'Set') + `static String findPair(int[] arr, int target) {
    Set<Integer> seen = new HashSet<>();
    for (int n : arr) {
        if (seen.contains(target - n)) return (target - n) + " + " + n;
        seen.add(n); // dopiero po sprawdzeniu, żeby liczba nie sparowała się sama ze sobą
    }
    return "brak";
}

public static void main(String[] args) {
    int[] arr = {2, 7, 11, 15};
    System.out.println(findPair(arr, 9));   // 2 + 7
    System.out.println(findPair(arr, 100)); // brak
}` },
    16: { prompt: 'Znajdź długość najdłuższego fragmentu bez powtarzających się znaków. "abcabcbb" → 3 ("abc"). Użyj HashSet i przesuwanego okna.', hint: 'Prawą stronę okna przesuwaj o jeden. Gdy znak już jest w oknie, usuwaj z lewej, aż zniknie.', solution: imp('HashSet', 'Set') + `static int longest(String s) {
    Set<Character> window = new HashSet<>();
    int left = 0, max = 0;
    for (int right = 0; right < s.length(); right++) {
        while (!window.add(s.charAt(right))) window.remove(s.charAt(left++)); // powtórka: skróć z lewej
        max = Math.max(max, right - left + 1);
    }
    return max;
}

public static void main(String[] args) {
    System.out.println(longest("abcabcbb")); // 3
    System.out.println(longest("bbbb"));     // 1
    System.out.println(longest("pwwkew"));   // 3, czyli wke
    System.out.println(longest(""));         // 0
}` },
    17: { prompt: 'Dwie tablice int[] mogą mieć powtórki. Zwróć wspólne elementy bez powtórek. Przetestuj: {1,2,2,1} i {2,2} → {2}.', hint: 'Zamień obie tablice na zbiory i zostaw wspólne przez retainAll().', solution: imp('HashSet', 'Set') + `static Set<Integer> toSet(int[] arr) {
    Set<Integer> set = new HashSet<>();
    for (int n : arr) set.add(n);
    return set;
}

public static void main(String[] args) {
    Set<Integer> common = toSet(new int[]{ 1, 2, 2, 1 });
    common.retainAll(toSet(new int[]{ 2, 2 }));
    System.out.println(common); // [2]
}` },
    18: { prompt: 'Lista słów: {"eat","tea","tan","ate","nat","bat"}. Pogrupuj anagramy. Użyj mapy, w której kluczem są posortowane litery, a wartością zbiór słów.', hint: '„eat”, „tea” i „ate” po posortowaniu liter dają to samo „aet”.', solution: imp('Arrays', 'List', 'Map', 'Set', 'TreeMap', 'TreeSet') + `public static void main(String[] args) {
    Map<String, Set<String>> groups = new TreeMap<>(); // wersje posortowane, by wynik był zawsze taki sam
    for (String word : List.of("eat", "tea", "tan", "ate", "nat", "bat")) {
        char[] letters = word.toCharArray();
        Arrays.sort(letters);
        groups.computeIfAbsent(new String(letters), k -> new TreeSet<>()).add(word);
    }
    System.out.println(groups); // {abt=[bat], aet=[ate, eat, tea], ant=[nat, tan]}
}` },
    19: { prompt: 'Znajdź pierwszy znak, który się nie powtarza. "leetcode" → l. Użyj LinkedHashSet, bo pamięta kolejność.', hint: 'Zbiór „pojedyncze” i zbiór „powtórzone”. Gdy znak pojawia się drugi raz, przenieś go do drugiego.', solution: imp('HashSet', 'LinkedHashSet', 'Set') + `static String firstUnique(String s) {
    Set<Character> once = new LinkedHashSet<>(), repeated = new HashSet<>();
    for (char c : s.toCharArray()) {
        if (repeated.contains(c)) continue;
        if (!once.add(c)) {
            once.remove(c);
            repeated.add(c);
        }
    }
    return once.isEmpty() ? "brak" : String.valueOf(once.iterator().next());
}

public static void main(String[] args) {
    System.out.println(firstUnique("leetcode")); // l
    System.out.println(firstUnique("aab"));      // b
    System.out.println(firstUnique("aabb"));     // brak
}` },
    20: { prompt: 'Utwórz wszystkie podzbiory zbioru {a,b,c}: od pustego po {a,b,c}. Wynik to Set<Set<String>> z ośmioma elementami.', hint: 'Zacznij od jednego pustego podzbioru. Dla każdej litery dołóż kopie dotychczasowych podzbiorów z tą literą.', solution: imp('HashSet', 'List', 'Set') + `static Set<Set<String>> powerSet(List<String> elements) {
    Set<Set<String>> result = new HashSet<>();
    result.add(Set.of());
    for (String e : elements) {
        Set<Set<String>> withE = new HashSet<>();
        for (Set<String> subset : result) {
            Set<String> copy = new HashSet<>(subset);
            copy.add(e);
            withE.add(copy);
        }
        result.addAll(withE); // za każdym razem dwa razy więcej: 1, 2, 4, 8
    }
    return result;
}

public static void main(String[] args) {
    Set<Set<String>> all = powerSet(List.of("a", "b", "c"));
    System.out.println("Podzbiorów: " + all.size()); // 8
    all.forEach(System.out::println);
}` },
    21: { prompt: 'Prosty filtr Blooma dla napisów: add(s) zaznacza dwa pola wyliczone z napisu, mightContain(s) sprawdza, czy oba są zaznaczone. Zaznaczone pola trzymaj w HashSet<Integer>. Pokaż odpowiedź „na pewno nie” oraz fałszywy alarm.', hint: 'Fałszywy alarm znajdziesz, pytając o wiele niedodanych napisów. Numer pola licz przez Math.floorMod, bo hashCode bywa ujemny.', solution: imp('HashSet', 'List', 'Set') + `class BloomFilter {
    private static final int SIZE = 100;
    private final Set<Integer> marked = new HashSet<>();

    private int first(String s) { return Math.floorMod(s.hashCode(), SIZE); }
    private int second(String s) { return Math.floorMod(s.hashCode() / SIZE, SIZE); }

    void add(String s) {
        marked.add(first(s));
        marked.add(second(s));
    }
    boolean mightContain(String s) { return marked.contains(first(s)) && marked.contains(second(s)); }
}

public static void main(String[] args) {
    BloomFilter filter = new BloomFilter();
    for (String s : List.of("java", "python", "kotlin", "go", "scala")) filter.add(s);
    System.out.println("java: " + filter.mightContain("java")); // true
    System.out.println("rust: " + filter.mightContain("rust")); // false znaczy: na pewno nie dodano

    for (int i = 0; i < 10_000; i++) {
        if (filter.mightContain("slowo" + i)) { // tych napisów nikt nie dodał
            System.out.println("Fałszywy alarm: slowo" + i);
            break;
        }
    }
}` },
    22: { prompt: 'Graf nieskierowany jako Map<Integer, Set<Integer>>. Sprawdź, czy ma cykl, przechodząc w głąb i zapamiętując odwiedzone węzły w HashSet. Przetestuj trójkąt 1-2-3 i linię 1-2-3.', hint: 'Sąsiad już odwiedzony oznacza cykl, chyba że to węzeł, z którego właśnie przyszedłeś.', solution: imp('HashSet', 'Map', 'Set') + `static boolean cycleFrom(Map<Integer, Set<Integer>> graph, int node, int parent, Set<Integer> visited) {
    visited.add(node);
    for (int next : graph.get(node)) {
        if (next == parent) continue;                  // stąd przyszliśmy
        if (visited.contains(next)) return true;       // dotarliśmy drugą drogą
        if (cycleFrom(graph, next, node, visited)) return true;
    }
    return false;
}
static boolean hasCycle(Map<Integer, Set<Integer>> graph) {
    Set<Integer> visited = new HashSet<>();
    for (int node : graph.keySet()) // graf może mieć kilka osobnych części
        if (!visited.contains(node) && cycleFrom(graph, node, -1, visited)) return true;
    return false;
}

public static void main(String[] args) {
    System.out.println(hasCycle(Map.of(1, Set.of(2, 3), 2, Set.of(1, 3), 3, Set.of(1, 2)))); // true
    System.out.println(hasCycle(Map.of(1, Set.of(2), 2, Set.of(1, 3), 3, Set.of(2))));       // false
}` },
    23: { prompt: 'Zamień „hit” w „cog”, zmieniając po jednej literze. Każde słowo po drodze musi być w słowniku {"hot","dot","dog","lot","log","cog"}. Zwróć liczbę słów w najkrótszej drodze (razem z pierwszym i ostatnim) albo 0, gdy drogi nie ma.', hint: 'Kolejka słów do sprawdzenia i zbiór słów jeszcze nieużytych. Udane remove() od razu mówi, że słowo było w słowniku.', solution: imp('ArrayDeque', 'HashSet', 'Queue', 'Set') + `static int ladder(String begin, String end, Set<String> dict) {
    Set<String> unused = new HashSet<>(dict);
    Queue<String> queue = new ArrayDeque<>();
    queue.offer(begin);
    for (int length = 1; !queue.isEmpty(); length++) {
        for (int left = queue.size(); left > 0; left--) { // wszystkie słowa w tej samej odległości
            String word = queue.poll();
            if (word.equals(end)) return length;
            for (int i = 0; i < word.length(); i++) {
                for (char c = 'a'; c <= 'z'; c++) {
                    String next = word.substring(0, i) + c + word.substring(i + 1);
                    if (unused.remove(next)) queue.offer(next);
                }
            }
        }
    }
    return 0;
}

public static void main(String[] args) {
    System.out.println(ladder("hit", "cog", Set.of("hot", "dot", "dog", "lot", "log", "cog"))); // 5: hit hot dot dog cog
    System.out.println(ladder("hit", "cog", Set.of("hot", "dot", "dog", "lot", "log")));        // 0
}` },
    24: { prompt: 'Napisz areEqual(Set<T> a, Set<T> b): czy oba zbiory mają te same elementy. Użyj containsAll w obie strony i porównaj wynik z a.equals(b).', hint: 'Samo a.containsAll(b) nie wystarczy: a może mieć jeszcze coś więcej.', solution: imp('Set') + `static <T> boolean areEqual(Set<T> a, Set<T> b) {
    return a.containsAll(b) && b.containsAll(a);
}

public static void main(String[] args) {
    Set<Integer> a = Set.of(1, 2, 3), b = Set.of(3, 2, 1), c = Set.of(1, 2);
    System.out.println(areEqual(a, b) + " " + a.equals(b)); // true true
    System.out.println(areEqual(a, c) + " " + a.equals(c)); // false false
    System.out.println(a.containsAll(c)); // true, choć zbiory są różne
}` },
    25: { prompt: 'Znajomości: Map<String, Set<String>>. Znajdź wspólnych znajomych Alice i Boba. Znajdź też znajomych znajomych Alice, których ona sama jeszcze nie zna.', hint: 'Wspólni: retainAll na kopii. Dalsi: zbierz znajomych każdego znajomego, a potem usuń bezpośrednich i samą Alice.', solution: imp('HashSet', 'Map', 'Set') + `public static void main(String[] args) {
    Map<String, Set<String>> friends = Map.of(
        "Alice", Set.of("Bob", "Carol", "Dave"),
        "Bob", Set.of("Alice", "Carol", "Eve"),
        "Carol", Set.of("Alice", "Bob"),
        "Dave", Set.of("Alice"),
        "Eve", Set.of("Bob"));

    Set<String> mutual = new HashSet<>(friends.get("Alice"));
    mutual.retainAll(friends.get("Bob"));
    System.out.println("Wspólni: " + mutual); // [Carol]

    Set<String> suggested = new HashSet<>();
    for (String friend : friends.get("Alice")) suggested.addAll(friends.get(friend));
    suggested.removeAll(friends.get("Alice"));
    suggested.remove("Alice");
    System.out.println("Może znasz: " + suggested); // [Eve]
}` },
    26: { prompt: 'Znajdź wartości, które powtarzają się w tablicy {1,3,4,2,2,3,4,5,1}. Bez sortowania, w jednym przejściu. Zwróć je jako zbiór.', hint: 'add() zwraca false, gdy element już był. To właśnie sygnał powtórki.', solution: imp('HashSet', 'Set') + `static Set<Integer> duplicates(int[] arr) {
    Set<Integer> seen = new HashSet<>(), repeated = new HashSet<>();
    for (int n : arr) if (!seen.add(n)) repeated.add(n);
    return repeated;
}

public static void main(String[] args) {
    System.out.println(duplicates(new int[]{ 1, 3, 4, 2, 2, 3, 4, 5, 1 })); // 1, 2, 3, 4
}` },
    27: { prompt: 'Serwery stoją na okręgu pod numerami, np. 10, 50 i 90. Klucz trafia do pierwszego serwera o numerze równym lub większym, a gdy takiego nie ma, do najmniejszego. Napisz addNode(id), removeNode(id) i getNode(key). Pokaż, co się zmieni po usunięciu serwera 50.', hint: 'HashSet nie znajdzie „najbliższego większego”, bo nie ma kolejności. TreeSet ma do tego ceiling().', solution: imp('TreeSet') + `class ServerRing {
    private final TreeSet<Integer> ring = new TreeSet<>();
    void addNode(int id) { ring.add(id); }
    void removeNode(int id) { ring.remove(id); }
    int getNode(int key) {
        if (ring.isEmpty()) throw new IllegalStateException("Brak serwerów");
        Integer node = ring.ceiling(key);         // pierwszy równy lub większy
        return node != null ? node : ring.first(); // koniec okręgu, wracamy na początek
    }
}

public static void main(String[] args) {
    ServerRing ring = new ServerRing();
    ring.addNode(10);
    ring.addNode(50);
    ring.addNode(90);
    System.out.println(ring.getNode(5) + " " + ring.getNode(25) + " " + ring.getNode(95)); // 10 50 10
    ring.removeNode(50);
    System.out.println(ring.getNode(5) + " " + ring.getNode(25) + " " + ring.getNode(95)); // 10 90 10: przeniósł się tylko klucz 25
}` },
    28: { prompt: 'Różnica symetryczna to elementy, które są tylko w jednym z dwóch zbiorów. Policz ją trzema sposobami i porównaj wyniki.', hint: 'Suma bez wspólnych. Dwie różnice razem. Pętla po B: jest w wyniku, to usuń, a jeśli nie, dodaj.', solution: imp('HashSet', 'Set') + `static Set<Integer> minus(Set<Integer> a, Set<Integer> b) {
    Set<Integer> result = new HashSet<>(a);
    result.removeAll(b);
    return result;
}

public static void main(String[] args) {
    Set<Integer> a = Set.of(1, 2, 3, 4), b = Set.of(3, 4, 5, 6);

    Set<Integer> union = new HashSet<>(a), common = new HashSet<>(a);
    union.addAll(b);
    common.retainAll(b);
    Set<Integer> way1 = minus(union, common);

    Set<Integer> way2 = minus(a, b);
    way2.addAll(minus(b, a));

    Set<Integer> way3 = new HashSet<>(a);
    for (int n : b) if (!way3.add(n)) way3.remove(n); // był już w A, więc odpada

    System.out.println(way1); // 1, 2, 5, 6
    System.out.println(way1.equals(way2) && way2.equals(way3)); // true
}` },
    29: { prompt: '„egg” da się zamienić w „add”, podmieniając litery: e na a, g na d. „foo” w „bar” już nie, bo o musiałoby być raz a, raz r. Napisz isIsomorphic(s, t) z HashMap i HashSet. Sprawdź też „ab” i „cc”.', hint: 'Mapa pamięta, na co zamieniamy literę. Zbiór pilnuje, by dwie różne litery nie dostały tej samej.', solution: imp('HashMap', 'HashSet', 'Map', 'Set') + `static boolean isIsomorphic(String s, String t) {
    if (s.length() != t.length()) return false;
    Map<Character, Character> mapping = new HashMap<>();
    Set<Character> used = new HashSet<>();
    for (int i = 0; i < s.length(); i++) {
        char from = s.charAt(i), to = t.charAt(i);
        Character known = mapping.get(from);
        if (known == null) {
            if (!used.add(to)) return false; // tę literę dostała już inna
            mapping.put(from, to);
        } else if (known != to) {
            return false;
        }
    }
    return true;
}

public static void main(String[] args) {
    System.out.println(isIsomorphic("egg", "add")); // true
    System.out.println(isIsomorphic("foo", "bar")); // false
    System.out.println(isIsomorphic("ab", "cc"));   // false, i wykrywa to dopiero zbiór
}` },
    30: { prompt: 'Znajdź wszystkie różne podzbiory tablicy {1,2,2}: [], [1], [2], [1,2], [2,2], [1,2,2]. Powtórki usuń za pomocą Set<List<Integer>>.', hint: 'Liczby od 0 do 7 w zapisie dwójkowym mówią, które z trzech elementów wziąć. Tablicę najpierw posortuj, by [1,2] i [2,1] nie wyszły jako różne.', solution: imp('ArrayList', 'Arrays', 'HashSet', 'List', 'Set') + `static Set<List<Integer>> uniqueSubsets(int[] arr) {
    int[] sorted = arr.clone();
    Arrays.sort(sorted);
    Set<List<Integer>> result = new HashSet<>();
    for (int mask = 0; mask < (1 << sorted.length); mask++) { // 8 kombinacji
        List<Integer> subset = new ArrayList<>();
        for (int i = 0; i < sorted.length; i++)
            if ((mask & (1 << i)) != 0) subset.add(sorted[i]);
        result.add(subset); // taka sama lista drugi raz nie wejdzie
    }
    return result;
}

public static void main(String[] args) {
    Set<List<Integer>> subsets = uniqueSubsets(new int[]{ 2, 1, 2 });
    System.out.println("Różnych: " + subsets.size()); // 6 z 8
    subsets.forEach(System.out::println);
}` },
  },
  quiz: {
    1: Q('C', 'Co wyróżnia HashSet?', ['Pamięta kolejność', 'Sortuje elementy', 'Nie trzyma powtórek', 'Ma stały rozmiar'], 'Każdy element jest w nim najwyżej raz. Kolejności pilnują inne zbiory: LinkedHashSet i TreeSet.'),
    2: Q('A', 'Czego HashSet nie obiecuje?', ['Kolejności elementów', 'Braku powtórek', 'Szybkiego contains()', 'Możliwości usuwania'], 'Może się zdarzyć, że wypisze po kolei, ale to przypadek. Nie opieraj na tym programu.'),
    3: Q('B', 'Dodajesz do zbioru coś, co już w nim jest. Co się stanie?', ['Wyjątek', 'add() zwróci false', 'Element będzie dwa razy', 'Stary zostanie usunięty'], 'Zbiór zostaje bez zmian. Wyjątek przy powtórce rzuca Set.of(), ale nie add().'),
    4: Q('D', 'Zbiór urósł z tysiąca do miliona elementów. Jak zmieni się czas contains()?', ['Tysiąc razy dłuższy', 'Dwa razy dłuższy', 'Milion razy dłuższy', 'Zostanie podobny'], 'Zbiór wylicza, gdzie zajrzeć, i nie przegląda reszty. Zapisuje się to O(1).'),
    5: Q('D', 'Jak pobrać trzeci element HashSet?', ['set.get(2)', 'set[2]', 'set.third()', 'Nie ma takiej metody'], 'Elementy nie mają numerów. Jeśli ich potrzebujesz, przepisz zbiór do listy.'),
    6: Q('B', 'Skąd HashSet wie, w którym kubełku szukać elementu?', ['Z kolejności dodania', 'Z hashCode()', 'Z toString()', 'Sprawdza wszystkie'], 'Ta sama liczba zawsze prowadzi do tego samego kubełka. Tam decyduje już equals().'),
    7: Q('B', 'Po co własnej klasie equals() i hashCode(), gdy trafia do HashSet?', ['Żeby się skompilowała', 'Żeby zbiór poznał powtórkę', 'Żeby dało się ją wypisać', 'Żeby zbiór ją posortował'], 'Bez nich kompiluje się bez problemu i to jest zdradliwe: powtórki wchodzą po cichu.'),
    8: Q('D', 'Co wypisze:', ['5', '4', '2', '3'], 'Zostają A, B i C. Dwie próby skończyły się wynikiem false.', M('', 'Set<String> s = new HashSet<>();\nfor (String x : List.of("A", "B", "A", "C", "B")) s.add(x);\nSystem.out.println(s.size());')),
    9: Q('A', 'Zapisujesz numery osób, które już głosowały, i ciągle pytasz „czy ta już była?”. Co wybrać?', ['HashSet', 'ArrayList', 'LinkedList', 'Tablicę napisów'], 'Nie wpuści tej samej osoby dwa razy i odpowie od razu. Lista przy każdym pytaniu szukałaby po kolei.'),
    10: Q('B', 'Co mówi wynik true z set.remove("X")?', ['„X” nadal jest', '„X” był i zniknął', 'Zbiór jest pusty', '„X” nie było'], 'Gdyby go nie było, dostałbyś false. add() podobnie mówi, czy coś się zmieniło.'),
    11: Q('D', 'Chcesz mieć w a wszystko z a i z b. Co wywołać?', ['a.retainAll(b)', 'a.removeAll(b)', 'a.containsAll(b)', 'a.addAll(b)'], 'To suma zbiorów. Powtórki znikną same.'),
    12: Q('A', 'Dwa artykuły mają zbiory tagów. Jak znaleźć wspólne?', ['retainAll()', 'addAll()', 'removeAll()', 'containsAll()'], 'retain znaczy „zatrzymaj”: zostają tylko te, które są w obu. containsAll odpowie jedynie tak lub nie.'),
    13: Q('D', 'Od uprawnień użytkownika chcesz odjąć zablokowane. Co wywołać?', ['zablokowane.removeAll(uprawnienia)', 'uprawnienia.retainAll(zablokowane)', 'uprawnienia.addAll(zablokowane)', 'uprawnienia.removeAll(zablokowane)'], 'Przed kropką stoi ten, z którego usuwasz. Opcja B zostawiłaby dokładnie te zablokowane.'),
    14: Q('B', 'Przepis wymaga składników z małego zbioru, a w lodówce masz duży. Jak sprawdzić, czy masz wszystko?', ['przepis.containsAll(lodowka)', 'lodowka.containsAll(przepis)', 'lodowka.equals(przepis)', 'przepis.retainAll(lodowka)'], 'Pytasz lodówkę, czy zawiera cały przepis. W drugą stronę wyszłoby false, gdy masz choć jedną rzecz więcej.'),
    15: Q('B', 'Co wypisze:', ['5 bez zmian', '[2]', '[1, 2, 3]', '[1, 3]'], 'retainAll zmienia zbiór a. Oryginału już nie ma, dlatego zwykle najpierw robi się kopię.', M('', 'Set<Integer> a = new HashSet<>(Set.of(1, 2, 3));\nSet<Integer> b = Set.of(2, 5);\na.retainAll(b);\nSystem.out.println(a);')),
    16: Q('D', 'Jak dostać sumę a i b, nie psując żadnego z nich?', ['a.addAll(b)', 'b.addAll(a)', 'a + b', 'Kopia a, a na niej addAll(b)'], 'new HashSet<>(a) tworzy osobny zbiór i to on się zmienia. Znak + nie działa na kolekcjach.'),
    17: Q('A', 'a i b nie mają nic wspólnego. Co zostanie w a po a.retainAll(b)?', ['Nic', 'Wszystko', 'Elementy b', 'Wyjątek'], 'Zostają tylko wspólne, a tych nie ma. Metoda zwróci true, bo zbiór się zmienił.'),
    18: Q('C', 'A = {1, 2, 3}, B = {3, 4}. Które elementy są tylko w jednym z nich?', ['3', '1, 2, 3, 4', '1, 2, 4', '1, 2'], 'To różnica symetryczna. Trójka odpada, bo jest w obu.'),
    19: Q('D', 'Co wypisze:', ['false', 'Wyjątek', 'Raz true, raz false', 'true'], 'Dla zbiorów liczy się tylko zawartość. Dwie listy w tej kolejności byłyby różne.', M('', 'Set<Integer> a = new HashSet<>(List.of(1, 2, 3));\nSet<Integer> b = new HashSet<>(List.of(3, 1, 2));\nSystem.out.println(a.equals(b));')),
    20: Q('A', 'a.containsAll(b) dało true. Czy zbiory są równe?', ['Niekoniecznie, a może mieć więcej', 'Tak, zawsze', 'Nie, nigdy', 'Tak, jeśli nie ma null'], 'Trzeba sprawdzić też w drugą stronę. equals() załatwia to jednym wywołaniem.'),
    21: Q('C', 'Co wypisze:', ['1', 'Wyjątek', '2', '0'], 'Kot nie ma equals(), więc każdy new to dla zbioru inny kot, choć imię jest to samo.', M('class Kot {\n    String imie;\n    Kot(String imie) { this.imie = imie; }\n}', 'Set<Kot> koty = new HashSet<>();\nkoty.add(new Kot("Filemon"));\nkoty.add(new Kot("Filemon"));\nSystem.out.println(koty.size());')),
    22: Q('B', 'Dwa obiekty są równe według equals(). Co musi być prawdą?', ['Mają różny hashCode()', 'Mają ten sam hashCode()', 'Są tym samym obiektem', 'Mają te same nazwy zmiennych'], 'Inaczej zbiór szukałby ich w różnych kubełkach i nie zauważył, że są równe.'),
    23: Q('A', 'Klasa ma equals(), ale nie ma hashCode(). Co zrobi HashSet?', ['Zwykle przepuści powtórkę', 'Nie skompiluje się', 'Rzuci wyjątek przy add()', 'Będzie działać poprawnie'], 'Równe obiekty dostają różne liczby i zwykle trafiają do innych kubełków. equals() nawet nie zostanie zapytane.'),
    24: Q('B', 'Czym najkrócej policzyć hashCode() z pól name i id?', ['name + id', 'Objects.hash(name, id)', 'Math.random()', 'name.length()'], 'Radzi sobie też z null. Liczba losowa za każdym razem wskazałaby inny kubełek.'),
    25: Q('C', 'Dwa obiekty mają różny hashCode(). Czy mogą być równe?', ['Tak, często', 'Tak, gdy to liczby', 'Nie, jeśli klasa jest poprawna', 'Tylko w TreeSet'], 'Różne liczby to pewny znak, że obiekty są różne. Dzięki temu zbiór pomija większość porównań.'),
    26: Q('C', 'Dwa obiekty mają ten sam hashCode(). Czy są równe?', ['Tak, zawsze', 'Nie, nigdy', 'Może, rozstrzyga equals()', 'Tak, gdy to napisy'], 'Liczb jest skończenie wiele, a napisów nie, więc czasem się powtarzają. „Aa” i „BB” mają tę samą: 2112.'),
    27: Q('A', 'Co wypisze:', ['true 2', 'true 1', 'false 2', 'false 1'], 'Liczby są równe, więc oba trafiają do jednego kubełka. equals() widzi różne napisy i zostają oba.', M('', 'Set<String> s = new HashSet<>(List.of("Aa", "BB"));\nSystem.out.println(("Aa".hashCode() == "BB".hashCode()) + " " + s.size());')),
    28: Q('B', 'Co wypisze:', ['2', '1', '0', 'Błąd kompilacji'], 'Rekord sam ma equals() i hashCode() ze wszystkich pól, więc drugi punkt jest powtórką.', M('record Punkt(int x, int y) { }', 'Set<Punkt> s = new HashSet<>();\ns.add(new Punkt(1, 2));\ns.add(new Punkt(1, 2));\nSystem.out.println(s.size());')),
    29: Q('B', 'Set<String> imiona. Czy musisz coś dopisać, żeby wykrywał powtórki?', ['Tak, własny hashCode()', 'Nie, String ma to gotowe', 'Tak, Comparator', 'Nie da się'], 'Napisy porównują się literami. Pamiętaj tylko, że „Ala” i „ala” to dla nich dwa różne.'),
    30: Q('A', 'Co wypisze:', ['false 1', 'true 1', 'false 0', 'true 2'], 'Kot leży w kubełku dla 1, a zbiór szuka go w kubełku dla 2. Jest w środku, ale nie da się go znaleźć.', M('class Kot {\n    int nr;\n    Kot(int nr) { this.nr = nr; }\n    public boolean equals(Object o) { return o instanceof Kot k && k.nr == nr; }\n    public int hashCode() { return nr; }\n}', 'Set<Kot> s = new HashSet<>();\nKot kot = new Kot(1);\ns.add(kot);\nkot.nr = 2;\nSystem.out.println(s.contains(kot) + " " + s.size());')),
    31: Q('D', 'Dodałeś: Zenon, Ala, Marek. W jakiej kolejności wypisze ich HashSet?', ['Zenon, Ala, Marek', 'Ala, Marek, Zenon', 'Marek, Ala, Zenon', 'Tego nie wiadomo'], 'Kolejność wynika z kubełków, a nie z dodawania ani alfabetu.'),
    32: Q('A', 'W for-each po zbiorze wołasz set.remove(x). Co grozi?', ['ConcurrentModificationException', 'Zbiór się posortuje', 'Błąd kompilacji', 'Nic, zbiory to potrafią'], 'Tak samo jak przy liście. Bezpiecznie jest przez removeIf() albo it.remove().'),
    33: Q('A', 'Masz listę z powtórkami. Jak najkrócej zrobić z niej zbiór?', ['new HashSet<>(lista)', '(HashSet) lista', 'lista.toSet()', 'HashSet.of(lista)'], 'Konstruktor przepisuje elementy i pomija powtórki. Rzutowanie skończyłoby się wyjątkiem.'),
    34: Q('D', 'Jak zamienić zbiór na listę?', ['zbior.toList()', '(List) zbior', 'zbior.asList()', 'new ArrayList<>(zbior)'], 'Kolekcje w Javie mają konstruktor przyjmujący inną kolekcję. Zbiór sam w sobie nie ma toList().'),
    35: Q('C', 'Zamieniasz HashSet na listę i chcesz stałej kolejności. Co zrobić?', ['Nic, lista ją przywróci', 'Dodać elementy dwa razy', 'Posortować listę', 'Użyć get(0)'], 'Lista dostaje taką kolejność, w jakiej zbiór oddał elementy. Dawnej już nikt nie pamięta.'),
    36: Q('B', 'Zbiór ma n elementów. Ile kroków zajmie wypisanie wszystkich?', ['Jeden', 'Około n', 'n razy n', 'Połowa n'], 'Każdy trzeba odwiedzić. Błyskawiczne jest tylko pytanie o jeden konkretny element.'),
    37: Q('A', 'Co wypisze:', ['true 1', 'true 2', 'false 0', 'Wyjątek'], 'null trafia do kubełka 0 i jak każdy element może być tylko raz.', M('', 'Set<String> s = new HashSet<>();\ns.add(null);\ns.add(null);\nSystem.out.println(s.contains(null) + " " + s.size());')),
    38: Q('C', 'Jak wypisać każdy element zbioru jednym wyrażeniem?', ['set.get(System.out)', 'set.printAll()', 'set.forEach(System.out::println)', 'System.out.each(set)'], 'forEach wywołuje podaną czynność dla każdego elementu. Działa też na listach.'),
    39: Q('C', 'Przechodzisz po zbiorze Iteratorem i chcesz usunąć bieżący element. Co wywołać?', ['set.clear()', 'set.remove(0)', 'it.remove()', 'it.delete()'], 'Iterator wie wtedy o zmianie. remove(0) na zbiorze szukałoby liczby 0, a nie pierwszego elementu.'),
    40: Q('A', 'Dlaczego HashSet nie ma listIterator()?', ['Nie ma kolejności, po której można się cofać', 'Jest za wolny', 'Nie pozwala usuwać', 'Trzyma tylko napisy'], 'previous() i wstawianie „tutaj” mają sens tylko tam, gdzie są miejsca. Zwykły iterator() wystarcza.'),
    41: Q('A', 'Lista {5, 1, 5, 2}. Chcesz usunąć powtórki, ale zachować kolejność. Co wybrać?', ['new LinkedHashSet<>(lista)', 'new HashSet<>(lista)', 'new TreeSet<>(lista)', 'List.copyOf(lista)'], 'Wyjdzie 5, 1, 2. TreeSet dałby 1, 2, 5, a HashSet niczego nie obiecuje.'),
    42: Q('D', 'Porównujesz zbiory liter słów „aab” i „abb”. Co wyjdzie?', ['Różne, bo słowa są różne', 'Wyjątek', 'Różne, bo inna kolejność', 'Równe, choć to nie anagramy'], 'Oba zbiory to {a, b}. Zbiór nie wie, ile razy litera wystąpiła, więc do anagramów porównaj posortowane litery.'),
    43: Q('A', 'Szukasz najdłuższego kawałka tekstu bez powtórek. W oknie jest „abc”, a dochodzi kolejne „a”. Co robisz?', ['Usuwasz z lewej, aż zniknie stare „a”', 'Czyścisz całe okno', 'Pomijasz nowe „a”', 'Kończysz szukanie'], 'Zostaje „bc”, po czym dochodzi nowe „a”. Wyczyszczenie zgubiłoby dobry kawałek.'),
    44: Q('D', 'Szukasz dwóch liczb o sumie 9. Widzisz 7. O co pytasz zbiór wcześniejszych liczb?', ['Czy było 7', 'Czy było 9', 'Czy było 16', 'Czy było 2'], 'Do dziewiątki brakuje 9 − 7 = 2. Jedno pytanie zamiast sprawdzania każdej pary.'),
    45: Q('D', 'Co wypisze:', ['1 2 3', '3', '1', '2 3'], 'add() zwraca false dopiero przy drugim spotkaniu, a wtedy liczba zostaje wypisana.', M('', 'Set<Integer> byly = new HashSet<>();\nfor (int n : new int[]{1, 2, 3, 2, 3}) {\n    if (!byly.add(n)) System.out.print(n + " ");\n}')),
    46: Q('C', 'Filtr Blooma zaznacza dla każdego słowa kilka pól. Kiedy mówi „na pewno nie”?', ['Gdy wszystkie pola są zaznaczone', 'Nigdy', 'Gdy choć jedno pole jest puste', 'Gdy filtr jest pełny'], 'Dodanie słowa zaznaczyłoby wszystkie jego pola. Puste pole to dowód, że go nie dodano.'),
    47: Q('D', 'Filtr mówi „może jest”, a słowa nikt nie dodał. Skąd ta pomyłka?', ['Filtr zapomniał słowo', 'Zepsuł się hashCode()', 'Słowo było za długie', 'Jego pola zaznaczyły inne słowa'], 'To fałszywy alarm, cena za bardzo małe zużycie pamięci. W drugą stronę filtr się nie myli.'),
    48: Q('D', 'Chodzisz po mieście i zapisujesz odwiedzone place. Kiedy wiesz, że trasa tworzy pętlę?', ['Gdy plac jest nowy', 'Gdy wracasz tą samą ulicą', 'Gdy skończą się ulice', 'Gdy inną ulicą trafisz na odwiedzony plac'], 'Zwykłe cofnięcie się nie liczy. Zbiór odwiedzonych od razu odpowiada, czy tu byłeś.'),
    49: Q('B', 'Zmieniasz „hit” w „cog” po jednej literze. Po co zbiór użytych słów?', ['Żeby posortować słowa', 'Żeby nie krążyć w kółko', 'Żeby liczyć litery', 'Żeby skrócić słownik'], 'Bez niego „hot” i „dot” zamieniałyby się w siebie bez końca.'),
    50: Q('A', 'Grupujesz „tea”, „eat” i „ate”. Co mogą mieć wspólnego jako klucz mapy?', ['Posortowane litery „aet”', 'Pierwszą literę', 'Długość słowa', 'Ostatnią literę'], 'Anagramy po posortowaniu są identyczne. Długość trzy ma też „bat”, które tu nie pasuje.'),
    51: Q('C', 'Dlaczego contains() na zbiorze jest szybsze niż na liście?', ['Zbiór jest posortowany', 'Zbiór ma mniej elementów', 'Wylicza miejsce i zagląda tylko tam', 'Lista sprawdza dwa razy'], 'Jak szatnia z numerkiem: idziesz do swojego wieszaka, zamiast oglądać wszystkie kurtki.'),
    52: Q('A', 'Sprawdzasz 10 000 kodów na liście miliona kodów. Jak to przyspieszyć najprościej?', ['Najpierw przepisać listę do HashSet', 'Użyć LinkedList', 'Sprawdzać od końca', 'Podzielić listę na pół'], 'Przepisanie kosztuje jedno przejście. Potem każde z 10 000 pytań jest natychmiastowe.'),
    53: Q('B', 'Czasem jedno add() trwa wyraźnie dłużej. Dlaczego?', ['Zbiór się sortuje', 'Zbiór powiększa liczbę kubełków', 'Zbiór kasuje stare elementy', 'Zbiór sprawdza powtórki od nowa'], 'Musi wtedy rozłożyć elementy na nowo. Dzieje się to rzadko, więc średnio add() i tak jest szybkie.'),
    54: Q('A', 'Ktoś napisał hashCode() { return 1; }. Co to da?', ['Zbiór działa, ale wolno', 'Zbiór gubi elementy', 'Błąd kompilacji', 'Zbiór przyjmuje powtórki'], 'Wszystko ląduje w jednym kubełku i trzeba w nim szukać. Umowa jest zachowana, tylko szybkość przepadła.'),
    55: Q('D', 'Sprawdzasz, czy dzień jest jednym z trzech podanych. Lista czy zbiór?', ['Koniecznie zbiór', 'Koniecznie lista', 'Trzeba napisać własną klasę', 'Bez różnicy, wybierz czytelniejsze'], 'Przy trzech elementach wszystko jest natychmiastowe. Zbiór wygrywa, gdy danych jest dużo.'),
    56: Q('A', 'Jaką cenę płacisz za szybkość HashSet?', ['Więcej pamięci niż w ArrayList', 'Brak możliwości usuwania', 'Tylko 16 elementów', 'Dłuższą kompilację'], 'Każdy element dostaje własny wpis, a do tego dochodzi tablica kubełków.'),
    57: Q('D', 'Zbiór a ma milion elementów, b ma pięć. Ile elementów doda a.addAll(b)?', ['Milion', 'Zawsze pięć', 'Milion i pięć', 'Najwyżej pięć'], 'Przechodzi tylko po b. Te, które już są w a, nie dojdą drugi raz.'),
    58: Q('D', 'Z długiej listy chcesz zostawić tylko dozwolone kody. W czym najlepiej trzymać dozwolone?', ['W ArrayList', 'W LinkedList', 'W jednym napisie', 'W HashSet'], 'lista.retainAll(dozwolone) pyta o każdy element: „czy jest dozwolony?”. Na zbiorze to pytanie trwa chwilę.'),
    59: Q('D', 'W przesuwanym oknie każdy znak wchodzi raz i wychodzi najwyżej raz. Ile kroków dla tekstu o długości n?', ['n razy n', 'Dokładnie n', '2 do potęgi n', 'Najwyżej około 2n'], 'Lewa strona nigdy się nie cofa. Sprawdzanie każdego kawałka osobno dałoby n razy n.'),
    60: Q('C', 'Notujesz numery spotkanych biletów, od 0 do miliarda. Spotkasz ich około tysiąca. Co wybrać?', ['new boolean[1_000_000_000]', 'Napis z numerami', 'HashSet<Integer>', 'Miliard zmiennych'], 'Zbiór zajmie miejsce na tysiąc numerów. Tablica zabrałaby od razu około gigabajta.'),
    61: Q('C', 'Pizza i 3 dodatki, każdy możesz wziąć albo nie. Ile jest różnych pizz?', ['3', '6', '8', '9'], 'Każdy dodatek podwaja liczbę możliwości: 2 · 2 · 2. Tyle podzbiorów ma zbiór trzech elementów.'),
    62: Q('B', 'Elementy a, b, c mają bity 1, 2, 4. Który podzbiór opisuje liczba 5?', ['{b, c}', '{a, c}', '{a, b}', '{c}'], '5 = 4 + 1, dwójkowo 101. Włączone są bity dla a i dla c.'),
    63: Q('C', 'Z {1, 2, 2} podzbiór [1, 2] powstaje dwa razy. Jak zostawić jeden?', ['Zmniejszyć tablicę', 'Zbierać je w ArrayList', 'Zbierać je w Set<List<Integer>>', 'Usunąć jedynkę'], 'Zbiór porówna listy przez equals() i drugiej takiej samej nie wpuści.'),
    64: Q('C', 'Czy listy mogą być elementami HashSet i być poprawnie porównywane?', ['Nie, tylko liczby i napisy', 'Tak, ale trzeba dopisać equals()', 'Tak, porównują się zawartością', 'Tylko puste listy'], 'Listy mają gotowe equals() i hashCode() liczone z elementów. Tablice już nie, te porównują się jak ==.'),
    65: Q('C', 'Co wypisze:', ['1', '3', '2', '4'], 'Dla list kolejność ma znaczenie, więc [1, 2] i [2, 1] są różne. Druga [1, 2] to powtórka.', M('', 'Set<List<Integer>> s = new HashSet<>();\ns.add(List.of(1, 2));\ns.add(List.of(2, 1));\ns.add(List.of(1, 2));\nSystem.out.println(s.size());')),
    66: Q('C', 'Szukasz w zbiorze najbliższej liczby nie mniejszej niż 25. Który zbiór to potrafi?', ['HashSet', 'LinkedHashSet', 'TreeSet', 'Żaden'], 'Trzyma elementy po kolei, więc ma metodę ceiling(25). W HashSet trzeba by przejrzeć wszystko.'),
    67: Q('A', 'Co wypisze:', ['50 null', '10 90', '50 90', '25 95'], 'ceiling() daje najmniejszy element równy lub większy. Powyżej 95 nic nie ma, stąd null.', M('', 'TreeSet<Integer> t = new TreeSet<>(List.of(10, 50, 90));\nSystem.out.println(t.ceiling(25) + " " + t.ceiling(95));')),
    68: Q('D', 'Szyfr zamienia każdą literę na inną. Mapa pamięta zamiany. Czego pilnuje dodatkowy zbiór?', ['Długości tekstu', 'Kolejności liter', 'Wielkości liter', 'By dwie litery nie dostały tej samej'], 'Gdy add() zwróci false, litera docelowa jest zajęta. Takiego szyfru nie dałoby się odczytać.'),
    69: Q('A', 'Zamieniasz „ab” na „cc”. Mapa a→c, b→c nie widzi problemu. Dlaczego?', ['Pilnuje kluczy, a nie powtórek wartości', 'Jest za mała', 'Nie przyjmuje liter', 'Sortuje klucze'], 'Klucze a i b są różne, więc dla mapy wszystko gra. Wspólne „c” zauważy dopiero zbiór użytych.'),
    70: Q('D', 'Słowo ma 3 litery. Ile słów powstanie, gdy na każdym miejscu spróbujesz każdej z 26 liter?', ['26', '29', '17 576', '78'], '3 · 26, bo zmieniasz jedną literę naraz. Każde ze słów sprawdzasz w zbiorze jednym contains().'),
    71: Q('D', 'Co LinkedHashSet ma ponad HashSet?', ['Sortowanie', 'Powtórki', 'Metodę get(i)', 'Pamięć kolejności dodawania'], 'Wpisy są dodatkowo połączone w łańcuch, w kolejności, w jakiej przyszły.'),
    72: Q('A', 'Co wypisze:', ['[A, B, C]', '[C, A, B]', '[C, A, B, A]', 'Kolejność losową'], 'TreeSet zawsze trzyma porządek alfabetyczny i też nie przyjmuje powtórek.', M('', 'Set<String> s = new TreeSet<>(List.of("C", "A", "B"));\ns.add("A");\nSystem.out.println(s);')),
    73: Q('B', 'Kolejność cię nie obchodzi, liczy się szybkość. Który zbiór?', ['TreeSet', 'HashSet', 'LinkedHashSet', 'Wszystkie tak samo'], 'Nie traci czasu na sortowanie ani na łańcuch kolejności.'),
    74: Q('C', 'Ostatnio szukane hasła: bez powtórek, w kolejności wpisywania. Który zbiór?', ['HashSet', 'TreeSet', 'LinkedHashSet', 'Set.of()'], 'Ponowne add() nie przesunie hasła na koniec. Jeśli ma się przesunąć, najpierw je usuń.'),
    75: Q('A', 'Wyniki graczy mają być cały czas posortowane, bez powtórek. Który zbiór?', ['TreeSet', 'HashSet', 'LinkedHashSet', 'Żaden, tylko lista'], 'first() i last() od razu dają najmniejszy i największy. Nie musisz wołać sort() po każdej zmianie.'),
    76: Q('B', 'Metoda przyjmuje Set<String>. Co możesz jej przekazać?', ['Tylko HashSet', 'HashSet, LinkedHashSet albo TreeSet', 'Każdą kolekcję', 'Tylko Set.of()'], 'Wszystkie są typu Set. Lista nie jest, więc trzeba by ją najpierw przepisać.'),
    77: Q('C', 'Czy zamiana HashSet na LinkedHashSet mocno zwolni program?', ['Tak, sto razy', 'Tak, bo sortuje', 'Nie, różnica jest niewielka', 'Tak, bo szuka po kolei'], 'Szuka tak samo, przez kubełki. Płacisz głównie pamięcią za zapisaną kolejność.'),
    78: Q('B', 'Do którego zbioru nie dodasz null?', ['HashSet', 'TreeSet ze zwykłą kolejnością', 'LinkedHashSet', 'Do żadnego'], 'Musi porównać element z innymi, a null nie da się porównać: NullPointerException.'),
    79: Q('C', 'Set<String> s = new HashSet<>(); Chcesz sortowania. Ile kodu zmienisz?', ['Wszystkie pętle', 'Typ zmiennej i wszystkie metody', 'Zwykle tylko to, co po new', 'Trzeba pisać od nowa'], 'Reszta kodu zna tylko Set. Elementy muszą się dać porównywać, jak napisy i liczby.'),
    80: Q('B', 'Od którego zbioru zacząć, gdy nie masz szczególnych wymagań?', ['TreeSet', 'HashSet', 'LinkedHashSet', 'Własnego'], 'Najszybszy i najprostszy. Zmienisz go dopiero, gdy zacznie ci zależeć na kolejności.'),
    81: Q('C', 'Zmieniłeś pole obiektu, który leży w zbiorze. Dlaczego nie można go teraz usunąć?', ['Zbiór go zablokował', 'Obiekt zniknął', 'Zbiór szuka w innym kubełku', 'Pola nie da się zmienić'], 'Nowe dane dają nowy hashCode(). Obiekt został tam, gdzie prowadził stary.'),
    82: Q('D', 'Musisz poprawić dane obiektu ze zbioru. Jak zrobić to bezpiecznie?', ['Zmienić pole i już', 'Zmienić pole dwa razy', 'Wywołać contains()', 'Usunąć, a potem dodać poprawiony'], 'Usuwasz, póki zbiór umie go znaleźć. Najwygodniej, gdy obiekty w ogóle nie dają się zmieniać.'),
    83: Q('B', 'Set.of("A", null). Co się stanie?', ['Zbiór dwóch elementów', 'NullPointerException', 'null zostanie pominięty', 'Zbiór będzie pusty'], 'Kolekcje z metody of() nie przyjmują null. Zwykły HashSet przyjąłby go bez słowa.'),
    84: Q('B', 'IDE proponuje „Generate equals() and hashCode()” razem. Dlaczego razem?', ['Bo tak jest szybciej', 'Bo muszą patrzeć na te same pola', 'Bo jedna wywołuje drugą', 'Bo inaczej kod się nie skompiluje'], 'Gdy dodasz pole tylko do jednej, umowa się łamie i zbiór zaczyna się mylić.'),
    85: Q('C', 'Co wypisze:', ['2', 'Wyjątek', '1', '0'], 'To dwa różne obiekty, ale litery są te same. Zbiór pyta equals(), nie ==.', M('', 'Set<String> s = new HashSet<>();\ns.add(new String("A"));\ns.add(new String("A"));\nSystem.out.println(s.size());')),
    86: Q('D', 'Pary znajomych zapisujesz jako List.of(a, b). Jak sprawić, by [Ala, Jan] i [Jan, Ala] były jedną parą?', ['Dodać obie', 'Porównywać przez ==', 'Użyć LinkedHashSet', 'Zapisać parę jako Set.of(a, b)'], 'Dla zbiorów kolejność się nie liczy. Można też zawsze układać imiona alfabetycznie.'),
    87: Q('B', 'ArrayList leży w HashSet, a ty dopisujesz do niej element. Co ze zbiorem?', ['Sam się poprawi', 'Może jej już nie znaleźć', 'Rzuci wyjątek', 'Usunie listę'], 'hashCode() listy liczy się z zawartości, więc właśnie się zmienił. Wkładaj raczej List.copyOf(...).'),
    88: Q('A', 'W pętli czyścisz i wypełniasz jedną listę, za każdym razem robiąc zbior.add(lista). Co jest źle?', ['To wciąż ten sam obiekt', 'Lista jest za długa', 'Zbiór nie przyjmuje list', 'Pętla jest za wolna'], 'Zbiór nie kopiuje, dostaje tylko strzałkę. Dodaj new ArrayList<>(lista).'),
    89: Q('C', 'Kod zakłada, że HashSet wypisze kroki instrukcji po kolei. Co jest pewne?', ['Zawsze będzie po kolei', 'Będzie po kolei do 100 elementów', 'Kiedyś się pomiesza', 'Rzuci wyjątek'], 'Test na trzech elementach może przejść przypadkiem. Weź listę albo LinkedHashSet.'),
    90: Q('A', 'Jakie pola najlepiej brać do equals() i hashCode()?', ['Takie, które się nie zmieniają', 'Zawsze wszystkie', 'Zawsze jedno', 'Losowe'], 'Numer PESEL tak, liczba punktów w grze nie. Zmienione pole gubi obiekt w zbiorze.'),
    91: Q('D', 'Program czyta miliony adresów i ma pominąć te, które już widział. Jak to zapisać?', ['if (lista.contains(adres))', 'if (adres == poprzedni)', 'if (zbior.get(adres))', 'if (zbior.add(adres))'], 'Jedno wywołanie sprawdza i zapisuje. true znaczy: nowy, trzeba się nim zająć.'),
    92: Q('A', 'Co siedzi w środku HashSet?', ['HashMap z elementami jako kluczami', 'ArrayList', 'Posortowana tablica', 'Drzewo'], 'Klucze w mapie się nie powtarzają i to właśnie wykorzystuje zbiór.'),
    93: Q('B', 'Które pytanie najlepiej pasuje do zbioru?', ['Co jest na miejscu 5?', 'Czy to już tu jest?', 'Co dodano ostatnio?', 'Ile razy to wystąpiło?'], 'Miejsca zna lista, liczbę wystąpień policzysz mapą.'),
    94: Q('C', 'Jak najprościej mieć klasę gotową do HashSet?', ['Dodać toString()', 'Dodać static', 'Zrobić z niej rekord', 'Dodać Comparable'], 'Rekord dostaje equals() i hashCode(), a jego pól nie da się podmienić. Dwa problemy z głowy.'),
    95: Q('B', 'Czy retainAll() działa też na liście?', ['Nie, tylko na HashSet', 'Tak, na każdej zwykłej kolekcji', 'Tak, ale nic nie zmienia', 'Tylko na liście liczb'], 'Metoda pochodzi z Collection. Kolekcje niezmienne, jak List.of(), rzucą wyjątek.'),
    96: Q('C', 'Co wypisze:', ['A B A', 'A A', 'A B', 'B'], 'Trzecie add() zwróciło false, więc drugi raz „A” nie zostało wypisane.', M('', 'Set<String> widziane = new HashSet<>();\nfor (String s : List.of("A", "B", "A")) {\n    if (widziane.add(s)) System.out.print(s + " ");\n}')),
    97: Q('D', 'W equals() pole name może być null. Jak je porównać bez wyjątku?', ['name.equals(o.name)', 'name == o.name', 'name.length() == o.name.length()', 'Objects.equals(name, o.name)'], 'Dwa null uzna za równe, a jeden null za różnicę. Opcja A wybuchnie, gdy name to null.'),
    98: Q('B', 'Robot szuka wyjścia z labiryntu. Co zapisywać w HashSet?', ['Długość drogi', 'Pola, na których już był', 'Ściany do zburzenia', 'Kierunki świata'], 'Dzięki temu nie sprawdza tego samego pola dwa razy i nie kręci się w kółko.'),
    99: Q('C', 'Zbiór przepuszcza powtórki twoich obiektów. Co sprawdzasz najpierw?', ['Wersję Javy', 'Rozmiar zbioru', 'equals() i hashCode() w klasie', 'Kolejność dodawania'], 'To najczęstsza przyczyna. Brakuje jednej z metod albo każda patrzy na inne pola.'),
    100: Q('B', 'Co najlepiej zapamiętać o HashSet?', ['Jest posortowaną listą', 'Bez powtórek i szybkie „czy jest?”', 'Liczy powtórki', 'Pamięta kolejność'], 'Płacisz brakiem numerów i kolejności. Często to uczciwa cena.'),
  },
  grafiki: [
    { plik: 'q-operacje', pytania: [11, 12, 13, 14, 15, 16, 17, 18], svg: ['warstwy', { title: 'Tagi: A = {java, sql, git}, B = {sql, git, css}',
      alt: 'addAll daje java, sql, git, css, retainAll daje sql i git, removeAll daje java, a elementy tylko w jednym zbiorze to java i css.',
      rows: [{ name: 'a.addAll(b)', desc: 'java, sql, git, css', tag: 'wszystkie', tone: 'net' }, { name: 'a.retainAll(b)', desc: 'sql, git', tag: 'wspólne', tone: 'ok' }, { name: 'a.removeAll(b)', desc: 'java', tag: 'tylko w A', tone: 'host' }, { name: 'tylko w jednym', desc: 'java, css', tag: 'bez wspólnych', tone: 'vio' }], note: 'Trzy pierwsze metody zmieniają zbiór a. Kopię rób przed wywołaniem.' }] },
    { plik: 'q-kontrakt', pytania: [7, 21, 22, 23, 25, 26, 84, 99], svg: ['warstwy', { title: 'Dodajesz drugi obiekt z tymi samymi danymi',
      alt: 'Bez obu metod i z samym equals zbiór ma zwykle dwa elementy, z oboma metodami lub rekordem ma jeden.',
      rows: [{ name: 'brak obu', desc: 'każdy obiekt jest inny', tag: 'rozmiar 2', tone: 'no' }, { name: 'tylko equals()', desc: 'zwykle inny kubełek, equals nikt nie pyta', tag: 'zwykle 2', tone: 'no' }, { name: 'tylko hashCode()', desc: 'ten sam kubełek, ale equals mówi „różne”', tag: 'rozmiar 2', tone: 'no' }, { name: 'obie albo rekord', desc: 'ten sam kubełek i equals mówi „równe”', tag: 'rozmiar 1', tone: 'ok' }], note: 'Najpierw kubełek, potem equals(). Potrzebne są oba kroki.' }] },
    { plik: 'q-zgubiony', pytania: [30, 81, 82, 87, 90], svg: ['przeplyw', { title: 'Jak zgubić obiekt w zbiorze',
      alt: 'Kot z numerem 1 trafia do kubełka 1. Po zmianie numeru na 2 zbiór szuka go w kubełku 2, gdzie jest pusto, choć kot dalej leży w kubełku 1.',
      steps: [{ code: 'add(kot)', lines: ['nr = 1', 'kubełek 1'], tone: 'net' }, { code: 'kot.nr = 2', lines: ['kot się zmienił', 'kubełek nie'], tone: 'host' }, { code: 'contains(kot)', lines: ['szuka', 'w kubełku 2'], tone: 'vio' }, { code: 'false', lines: ['tam pusto', 'kot leży w 1'], tone: 'no' }], note: 'Dlatego do zbioru wkładaj obiekty, których nie da się zmienić.' }] },
    { plik: 'q-odmiany', pytania: [31, 41, 71, 72, 73, 74, 75, 77, 80, 89], svg: ['warstwy', { title: 'Dodajesz kolejno: 5, 1, 5, 2',
      alt: 'HashSet nie obiecuje kolejności, LinkedHashSet daje 5, 1, 2, a TreeSet daje 1, 2, 5. Lista zachowuje powtórkę.',
      rows: [{ name: 'HashSet', desc: 'najszybszy', tag: 'różnie', tone: 'net' }, { name: 'LinkedHashSet', desc: 'kolejność dodawania', tag: '5, 1, 2', tone: 'ok' }, { name: 'TreeSet', desc: 'zawsze posortowany', tag: '1, 2, 5', tone: 'vio' }, { name: 'ArrayList', desc: 'dla porównania: powtórki zostają', tag: '5, 1, 5, 2', tone: 'brak' }], note: 'Trzy zbiory pilnują braku powtórek. Różnią się kolejnością.' }] },
    { plik: 'q-okno', pytania: [43, 59], svg: ['warstwy', { title: 'Okno bez powtórek w tekście „abcab”',
      alt: 'Okno rośnie do abc. Przy drugim a usuwane jest stare a i okno to bca, przy drugim b okno to cab. Najdłuższe ma 3 znaki.',
      rows: [{ name: 'wchodzą a, b, c', desc: 'same nowe znaki', tag: 'abc: 3', tone: 'ok' }, { name: 'wchodzi a', desc: 'już jest, więc stare a wypada z lewej', tag: 'bca: 3', tone: 'host' }, { name: 'wchodzi b', desc: 'już jest, więc stare b wypada z lewej', tag: 'cab: 3', tone: 'host' }], note: 'Każdy znak wchodzi raz i wypada najwyżej raz.' }] },
    { plik: 'q-suma', pytania: [44], svg: ['warstwy', { title: 'Szukamy sumy 9 w {2, 7, 11}',
      alt: 'Przy 2 brakuje 7, a zbiór jest pusty. Przy 7 brakuje 2, które już jest w zbiorze, więc para to 2 i 7.',
      rows: [{ name: 'widzę 2', desc: 'brakuje 7, w zbiorze jeszcze pusto', tag: 'zapisz 2', tone: 'net' }, { name: 'widzę 7', desc: 'brakuje 2, a 2 jest w zbiorze', tag: '2 + 7 = 9', tone: 'ok' }], note: 'Do 11 już nie dochodzimy. Wystarczy jedno przejście.' }] },
    { plik: 'q-bloom', pytania: [46, 47], svg: ['warstwy', { title: 'Dodano „kot” (pola 2 i 5) i „pies” (pola 5 i 8)',
      alt: 'Ryba ma pola 2 i 7, siódme jest puste, więc na pewno jej nie ma. Mysz ma pola 2 i 8, oba zaznaczone przez inne słowa, więc to fałszywy alarm.',
      rows: [{ name: 'kot', desc: 'pola 2 i 5: oba zaznaczone', tag: 'może jest', tone: 'ok' }, { name: 'ryba', desc: 'pola 2 i 7: siódme puste', tag: 'na pewno nie', tone: 'net' }, { name: 'mysz', desc: 'pola 2 i 8: zaznaczyły je kot i pies', tag: 'fałszywy alarm', tone: 'no' }], note: 'Numery pól są przykładowe. „Nie” jest pewne, „tak” tylko możliwe.' }] },
    { plik: 'q-szybkosc', pytania: [4, 51, 52, 54], svg: ['warstwy', { title: 'Szukasz jednego z miliona elementów',
      alt: 'Lista sprawdza do miliona elementów, zbiór zwykle jeden lub kilka, a zbiór z hashCode zwracającym zawsze 1 traci tę przewagę.',
      rows: [{ name: 'ArrayList', desc: 'ogląda po kolei', tag: 'do 1 000 000', tone: 'no' }, { name: 'HashSet', desc: 'zagląda do jednego kubełka', tag: 'zwykle 1 lub 2', tone: 'ok' }, { name: 'hashCode() = 1', desc: 'HashSet, ale wszyscy w jednym kubełku', tag: 'bardzo dużo', tone: 'host' }], note: 'Po prawej liczba elementów do porównania.' }] },
    { plik: 'q-podzbiory', pytania: [61, 62], svg: ['warstwy', { title: 'Liczba w zapisie dwójkowym opisuje podzbiór {a, b, c}',
      alt: 'Zero to zbiór pusty, 1 to zbiór z a, 5 czyli 101 to a i c, a 7 czyli 111 to wszystkie trzy.',
      rows: [{ name: '0 = 000', desc: 'nic nie bierzesz', tag: '{ }', tone: 'brak' }, { name: '1 = 001', desc: 'prawy bit to a', tag: '{a}', tone: 'net' }, { name: '5 = 101', desc: '4 to c, 1 to a', tag: '{a, c}', tone: 'host' }, { name: '7 = 111', desc: 'bierzesz wszystko', tag: '{a, b, c}', tone: 'ok' }], note: 'Liczb od 0 do 7 jest osiem, tyle samo co podzbiorów.' }] },
    { plik: 'q-okrag', pytania: [66, 67], svg: ['warstwy', { title: 'TreeSet {10, 50, 90} i metoda ceiling()',
      alt: 'Dla 25 najbliższy nie mniejszy to 50, dla 50 to samo 50, a dla 95 nie ma takiego i wynikiem jest null.',
      rows: [{ name: 'ceiling(25)', desc: 'pierwszy w prawo od 25', tag: '50', tone: 'ok' }, { name: 'ceiling(50)', desc: 'równy też się liczy', tag: '50', tone: 'ok' }, { name: 'ceiling(95)', desc: 'dalej nic nie ma', tag: 'null', tone: 'no' }], note: 'HashSet nie zna słowa „najbliższy”, bo nie trzyma kolejności.' }] },
  ],
};
