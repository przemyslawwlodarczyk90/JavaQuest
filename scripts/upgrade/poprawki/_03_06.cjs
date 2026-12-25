// 03/06 TreeSet
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
const T5 = 'TreeSet<Integer> t = new TreeSet<>(List.of(10, 20, 30, 40, 50));\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`HashSet` pilnuje, żeby nic się nie powtarzało, ale o kolejności nic nie wie. `TreeSet` robi obie rzeczy: nie wpuszcza powtórek i cały czas trzyma elementy posortowane. Dzięki temu odpowie też na pytania „co jest najmniejsze?” i „co jest najbliżej 25?”.' },
    { naglowek: 'Czym jest TreeSet — i czym NIE jest', tekst: '`TreeSet` to posortowany zbiór zbudowany z drzewa. W każdym rozgałęzieniu mniejsze elementy są po lewej, większe po prawej. Szukając, przy każdym kroku odrzucasz mniej więcej połowę, więc wśród miliona elementów wystarczy około 20 kroków (O(log n)).\n\nNie jest darmowym ulepszeniem `HashSet`: dodawanie i szukanie trwa trochę dłużej.\n\nMusi umieć porównać elementy. Napisy i liczby to potrafią. Twoja klasa musi mieć `Comparable` albo zbiór musi dostać `Comparator`. Inaczej pierwsze `add()` rzuci `ClassCastException`.' },
    { naglowek: 'TreeSet jako segregator z kartkami wpinanymi zawsze we właściwe miejsce', tekst: '`HashSet` to worek żetonów: szybko sprawdzisz, czy coś w nim jest, ale kolejności nie ma. `TreeSet` to segregator, w którym każdą kartkę od razu wpinasz na właściwe miejsce. Wpinanie trwa chwilę dłużej, za to segregator zawsze jest ułożony.' },
    { naglowek: 'Trzy implementacje Set, trzy różne kompromisy', tekst: 'Te same dane, trzy zbiory:', kod: `List<Integer> dane = List.of(30, 10, 20, 10);

System.out.println(new HashSet<>(dane));       // jakaś kolejność, bez gwarancji
System.out.println(new LinkedHashSet<>(dane)); // [30, 10, 20]: jak dodawano
System.out.println(new TreeSet<>(dane));       // [10, 20, 30]: posortowane` },
    { naglowek: 'Podstawowe operacje — zawsze posortowany wynik', tekst: 'Metody są takie jak w `HashSet`. Kolejność dodawania nie ma znaczenia, wynik i tak jest posortowany.', kod: `TreeSet<Integer> liczby = new TreeSet<>();
liczby.add(5);
liczby.add(2);
liczby.add(8);
liczby.add(1);
System.out.println(liczby.add(5)); // false: już jest

System.out.println(liczby);             // [1, 2, 5, 8]
System.out.println(liczby.contains(8)); // true`, grafika: { plik: 'drzewo', svg: ['przeplyw', {
      title: 'Szukanie 50 w zbiorze {10, 20, 30, 40, 50, 60, 70}',
      alt: 'Zaczynamy od 40, 50 jest większe, więc idziemy w prawo do 60. 50 jest mniejsze, więc idziemy w lewo i znajdujemy 50 w trzecim kroku.',
      steps: [{ code: '40', lines: ['50 > 40', 'idź w prawo'], tone: 'net' }, { code: '60', lines: ['50 < 60', 'idź w lewo'], tone: 'host' }, { code: '50', lines: ['jest!'], tone: 'ok' }],
      note: 'Trzy porównania zamiast siedmiu. Przy milionie elementów wystarczy około 20.' }] } },
    { naglowek: 'Metody nawigacyjne — poruszanie się po zbiorze bez pętli', tekst: 'Masz zajęte godziny i pytasz, które spotkanie jest następne. Nie potrzebujesz pętli:', kod: `TreeSet<Integer> zajete = new TreeSet<>(List.of(9, 10, 13, 15, 17));

Integer nastepne = zajete.ceiling(12);  // pierwsze o 12 lub później
System.out.println("Od 12 następne: " + nastepne);   // 13

System.out.println("Pierwsze: " + zajete.first());   // 9
System.out.println("Ostatnie: " + zajete.last());    // 17` },
    { naglowek: 'Co dzieje się przy floor()/ceiling()/lower()/higher()', tekst: 'Cztery metody szukają sąsiada podanej wartości:\n- `floor(e)`: największy mniejszy lub równy,\n- `ceiling(e)`: najmniejszy większy lub równy,\n- `lower(e)`: największy mniejszy, bez równego,\n- `higher(e)`: najmniejszy większy, bez równego.\n\nPodpowiedź: floor to podłoga, ceiling to sufit. Gdy pasującego elementu nie ma, dostajesz `null`, a nie wyjątek. Dlatego wynik zapisuj w `Integer`, nie w `int`.', grafika: { plik: 'sasiedzi', svg: ['warstwy', {
      title: 'Sąsiedzi w zbiorze {10, 20, 30, 40, 50}',
      alt: 'Dla 25 floor i lower dają 20, a ceiling i higher 30. Dla 30, które jest w zbiorze, floor i ceiling dają 30, lower daje 20, a higher 40.',
      rows: [{ name: 'floor', desc: 'w dół, równy pasuje', tag: '25: 20, 30: 30', tone: 'net' }, { name: 'lower', desc: 'w dół, równy nie pasuje', tag: '25: 20, 30: 20', tone: 'host' }, { name: 'ceiling', desc: 'w górę, równy pasuje', tag: '25: 30, 30: 30', tone: 'net' }, { name: 'higher', desc: 'w górę, równy nie pasuje', tag: '25: 30, 30: 40', tone: 'host' }],
      note: 'Różnicę widać dopiero, gdy pytasz o wartość, która jest w zbiorze.' }] } },
    { naglowek: 'headSet/tailSet/subSet zwracają widoki, nie kopie', tekst: '- `headSet(30)`: elementy mniejsze od 30,\n- `tailSet(30)`: od 30 w górę, razem z 30,\n- `subSet(20, 40)`: od 20 do 40, bez 40.\n\nTo okna na ten sam zbiór, tak jak `subList()` w listach. Wyczyszczenie okna usuwa elementy z oryginału. Potrzebujesz osobnego zbioru? `new TreeSet<>(zbior.headSet(30))`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Kalendarz: następne spotkanie po danej godzinie.\n- Ranking: zawsze ułożony, bez wołania `sort()`.\n- Progi: który rabat należy się przy zakupach za 250 zł (`floor`).\n- Wszystko z danego przedziału dat (`subSet`).' },
    { naglowek: 'Pułapka: Comparator zwracający 0 dla różnych obiektów gubi elementy', tekst: '`TreeSet` nie pyta `equals()`. Porównuje, a wynik `0` rozumie jako „to już mam”. Jeśli porównujesz same długości słów, to „cat” i „dog” są dla niego tym samym i drugie słowo znika bez ostrzeżenia.' },
    { naglowek: 'Comparator bez tie-breakera gubi elementy', tekst: 'Oba słowa mają trzy litery, więc zostaje tylko pierwsze.', kod: `TreeSet<String> slowa = new TreeSet<>(Comparator.comparingInt(String::length));
slowa.add("cat");
System.out.println(slowa.add("dog")); // false: ta sama długość
System.out.println(slowa);            // [cat]` },
    { naglowek: 'Naprawa: dodaj tie-breaker przez thenComparing()', tekst: 'Remis musi coś rozstrzygnąć. `thenComparing` dodaje drugie kryterium, używane tylko wtedy, gdy pierwsze dało 0.', kod: `TreeSet<String> slowa = new TreeSet<>(
    Comparator.comparingInt(String::length)          // najpierw długość
              .thenComparing(Comparator.naturalOrder()) // przy remisie alfabet
);
slowa.add("dog");
slowa.add("cat");
System.out.println(slowa); // [cat, dog]` },
    { naglowek: 'Kiedy TreeSet, a kiedy inna implementacja Set', tekst: '- `TreeSet`: elementy ciągle dochodzą, a ty wciąż potrzebujesz porządku, najmniejszego, największego albo sąsiada.\n- `HashSet`: liczy się tylko „czy jest?”.\n- `LinkedHashSet`: ma zostać kolejność dodawania.\n\nPosortować chcesz tylko raz, na końcu? Wystarczy lista i `sort()`.' },
    { naglowek: 'Katalog metod: TreeSet / NavigableSet', tekst: 'Podstawowe, jak w każdym zbiorze: `add`, `remove`, `contains`, `size`, `isEmpty`, `clear`.\n\nKońce:\n- `first()`, `last()`: podgląd, na pustym zbiorze wyjątek,\n- `pollFirst()`, `pollLast()`: zabiera, na pustym `null`.\n\nSąsiedzi (`null`, gdy brak):\n- `floor(e)`, `ceiling(e)`: równy też pasuje,\n- `lower(e)`, `higher(e)`: równy nie pasuje.\n\nPrzedziały (okna na ten sam zbiór):\n- `headSet(do)`, `headSet(do, true)`,\n- `tailSet(od)`, `tailSet(od, false)`,\n- `subSet(od, do)`, `subSet(od, true, do, true)`.\n\nBez dopisku początek należy do przedziału, a koniec nie.\n\nOd końca: `descendingSet()`, `descendingIterator()`.\n\nWłasny porządek: `new TreeSet<>(comparator)`.', kod: `TreeSet<Integer> t = new TreeSet<>(List.of(10, 20, 30, 40, 50));

System.out.println(t.floor(25) + " " + t.ceiling(25)); // 20 30
System.out.println(t.lower(30) + " " + t.higher(30));  // 20 40

System.out.println(t.headSet(30));               // [10, 20]
System.out.println(t.tailSet(30, false));        // [40, 50]
System.out.println(t.subSet(20, true, 40, true)); // [20, 30, 40]

System.out.println(t.descendingSet());           // [50, 40, 30, 20, 10]

System.out.println(t.pollFirst() + ", zostało " + t); // 10, zostało [20, 30, 40, 50]` },
    { naglowek: 'Podsumowanie', tekst: '`TreeSet` to zbiór bez powtórek, zawsze posortowany. Jest trochę wolniejszy od `HashSet`, ale zna najmniejszy, największy i sąsiadów. `headSet`, `tailSet` i `subSet` to okna, a nie kopie. O powtórce decyduje porównanie: wynik 0 znaczy „już mam”, więc przy własnym `Comparatorze` zawsze rozstrzygnij remis.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'TreeSet<Integer>: dodaj 7,2,9,2,5,1. Wypisz zawartość (rosnąco, dwójka tylko raz) i rozmiar.', hint: 'Zbiór sam układa elementy przy każdym add().', solution: imp('TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>();
    for (int n : new int[]{ 7, 2, 9, 2, 5, 1 }) set.add(n);
    System.out.println(set + ", rozmiar " + set.size()); // [1, 2, 5, 7, 9], rozmiar 5
}` },
    2: { prompt: 'TreeSet<String>: dodaj "pies","kot","aardvark","zebra". Wypisz zawartość, powinna być alfabetyczna. Dodaj "Żaba" i "Ala" i zobacz, gdzie trafią.', hint: 'Napisy umieją się porównywać same. Porównują jednak kody znaków, a nie polski alfabet.', solution: imp('List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<String> set = new TreeSet<>(List.of("pies", "kot", "aardvark", "zebra"));
    System.out.println(set); // [aardvark, kot, pies, zebra]
    set.add("Żaba");
    set.add("Ala");
    System.out.println(set); // [Ala, aardvark, kot, pies, zebra, Żaba]: wielkie przed małymi, polskie znaki na końcu
}` },
    3: { hint: 'Po to są metody first() i last(). Pętla nie jest potrzebna.', solution: imp('List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(10, 20, 30, 40, 50));
    System.out.println(set.first() + " " + set.last()); // 10 50
}` },
    4: { hint: '10 i 50 są w zbiorze, więc dla nich floor i ceiling oddadzą je same.', solution: imp('List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(10, 20, 30, 40, 50));
    System.out.println("floor(25): " + set.floor(25));     // 20
    System.out.println("ceiling(25): " + set.ceiling(25)); // 30
    System.out.println("floor(10): " + set.floor(10));     // 10
    System.out.println("ceiling(50): " + set.ceiling(50)); // 50
}` },
    5: { hint: 'lower i higher nigdy nie oddają samej podanej wartości.', solution: imp('List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(10, 20, 30, 40, 50));
    System.out.println(set.lower(30) + " " + set.higher(30)); // 20 40
    System.out.println(set.lower(10) + " " + set.higher(50)); // null null
}` },
    6: { hint: 'Drugi argument mówi, czy podana wartość należy do wyniku.', solution: imp('List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(10, 20, 30, 40, 50));
    System.out.println(set.headSet(30));        // [10, 20]
    System.out.println(set.headSet(30, true));  // [10, 20, 30]
    System.out.println(set.tailSet(30));        // [30, 40, 50]
    System.out.println(set.tailSet(30, false)); // [40, 50]
}` },
    7: { hint: 'Bez dopisków początek należy do przedziału, a koniec nie.', solution: imp('List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(10, 20, 30, 40, 50));
    System.out.println(set.subSet(20, 40));             // [20, 30]
    System.out.println(set.subSet(20, true, 40, true)); // [20, 30, 40]
}` },
    8: { prompt: 'TreeSet<Integer> {5,3,8,1,9}. Wypisz descendingSet(). Potem przejdź po zbiorze przez descendingIterator() pętlą while.', hint: 'descendingIterator() działa jak zwykły iterator, tylko idzie od największego.', solution: imp('Iterator', 'List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(5, 3, 8, 1, 9));
    System.out.println(set.descendingSet()); // [9, 8, 5, 3, 1]
    Iterator<Integer> it = set.descendingIterator();
    while (it.hasNext()) System.out.println(it.next()); // 9, 8, 5, 3, 1
}` },
    9: { prompt: 'TreeSet<Integer> {5,3,8,1,9}. Wywołaj pollFirst(), wypisz wynik i zbiór. Zrób to samo z pollLast().', hint: 'poll zabiera element ze zbioru. first() i last() tylko pokazują.', solution: imp('List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(5, 3, 8, 1, 9));
    System.out.println(set.pollFirst() + " " + set); // 1 [3, 5, 8, 9]
    System.out.println(set.pollLast() + " " + set);  // 9 [3, 5, 8]
}` },
    10: { prompt: 'TreeSet<String> układający słowa według długości (Comparator.comparingInt(String::length)). Dodaj "banana","fig","apple","kiwi","cherry". Którego słowa brakuje i dlaczego? Napraw to.', hint: 'Dwa słowa mają po 6 liter. Remis rozstrzygnij przez thenComparing.', solution: imp('Comparator', 'List', 'TreeSet') + `public static void main(String[] args) {
    List<String> words = List.of("banana", "fig", "apple", "kiwi", "cherry");

    TreeSet<String> byLength = new TreeSet<>(Comparator.comparingInt(String::length));
    byLength.addAll(words);
    System.out.println(byLength); // [fig, kiwi, apple, banana]: cherry ma tyle liter co banana, więc odpadło

    TreeSet<String> fixed = new TreeSet<>(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
    fixed.addAll(words);
    System.out.println(fixed); // [fig, kiwi, apple, banana, cherry]
}` },
    11: { prompt: 'Wyniki {56,78,90,45,88,72,99,61} w TreeSet<Integer>. Znajdź 3 najwyższe, nie zmieniając zbioru.', hint: 'Zrób kopię i trzy razy wywołaj na niej pollLast().', solution: imp('ArrayList', 'List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> scores = new TreeSet<>(List.of(56, 78, 90, 45, 88, 72, 99, 61));
    TreeSet<Integer> copy = new TreeSet<>(scores);
    List<Integer> top = new ArrayList<>();
    while (top.size() < 3 && !copy.isEmpty()) top.add(copy.pollLast());
    System.out.println(top + ", w oryginale nadal " + scores.size()); // [99, 90, 88], w oryginale nadal 8
}` },
    12: { prompt: 'TreeSet<Integer> z wielokrotnościami trójki od 3 do 99. Policz, ile z nich mieści się w przedziale [20,50], używając subSet.', hint: 'subSet(20, true, 50, true) obejmuje oba końce. Same 20 i 50 nie muszą być w zbiorze.', solution: imp('TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>();
    for (int i = 3; i <= 99; i += 3) set.add(i);
    var part = set.subSet(20, true, 50, true);
    System.out.println(part + ": " + part.size()); // [21, 24, 27, 30, 33, 36, 39, 42, 45, 48]: 10
}` },
    13: { prompt: 'TreeSet<Integer> {10,25,37,48,60}. Dla liczby 40 znajdź najbliższą w zbiorze, porównując floor(40) i ceiling(40). Sprawdź też 5 i 70.', hint: 'Na brzegach jeden z sąsiadów to null. Sprawdź to przed odejmowaniem.', solution: imp('List', 'TreeSet') + `static int nearest(TreeSet<Integer> set, int target) {
    Integer below = set.floor(target), above = set.ceiling(target);
    if (below == null) return above;
    if (above == null) return below;
    return target - below <= above - target ? below : above;
}

public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(10, 25, 37, 48, 60));
    System.out.println(nearest(set, 40)); // 37
    System.out.println(nearest(set, 5));  // 10
    System.out.println(nearest(set, 70)); // 60
}` },
    14: { prompt: 'Klasa Person(name, age) z Comparable<Person> po wieku, a przy równym wieku po imieniu. Dodaj do TreeSet: Anna 30, Bartek 25, Celina 40, Darek 30. Wypisz zbiór: mają być wszystkie cztery osoby.', hint: 'Integer.compare(age, o.age) da 0 dla Anny i Darka. Wtedy porównaj imiona.', solution: imp('TreeSet') + `class Person implements Comparable<Person> {
    final String name;
    final int age;
    Person(String name, int age) { this.name = name; this.age = age; }
    @Override public int compareTo(Person o) {
        int byAge = Integer.compare(age, o.age);
        return byAge != 0 ? byAge : name.compareTo(o.name); // bez tego Darek by zniknął
    }
    @Override public String toString() { return name + "(" + age + ")"; }
}

public static void main(String[] args) {
    TreeSet<Person> people = new TreeSet<>();
    people.add(new Person("Anna", 30));
    people.add(new Person("Bartek", 25));
    people.add(new Person("Celina", 40));
    people.add(new Person("Darek", 30));
    System.out.println(people); // [Bartek(25), Anna(30), Darek(30), Celina(40)]
}` },
    15: { prompt: 'Dodaj słowa {"zebra","ala","kot","mysz","dom"} do HashSet i do TreeSet. Wypisz oba zbiory i porównaj kolejność.', hint: 'HashSet niczego nie obiecuje. TreeSet zawsze da kolejność alfabetyczną.', solution: imp('HashSet', 'List', 'TreeSet') + `public static void main(String[] args) {
    List<String> data = List.of("zebra", "ala", "kot", "mysz", "dom");
    System.out.println("HashSet: " + new HashSet<>(data)); // kolejność wynika z kubełków
    System.out.println("TreeSet: " + new TreeSet<>(data)); // [ala, dom, kot, mysz, zebra]
}` },
    16: { prompt: 'TreeSet A={1,3,5,7}, B={2,3,6,7,8}. Połącz je w nowy TreeSet, bez zmieniania A i B.', hint: 'Skopiuj A i dołóż B przez addAll().', solution: imp('List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> a = new TreeSet<>(List.of(1, 3, 5, 7)), b = new TreeSet<>(List.of(2, 3, 6, 7, 8));
    TreeSet<Integer> merged = new TreeSet<>(a);
    merged.addAll(b);
    System.out.println(merged); // [1, 2, 3, 5, 6, 7, 8]
    System.out.println(a);      // [1, 3, 5, 7]
}` },
    17: { prompt: 'TreeSet<Integer> {12,7,19,3,25,8,15}. Znajdź medianę, czyli środkowy element, używając iteratora.', hint: 'Zbiór jest już posortowany. Przejdź iteratorem do elementu o numerze size() / 2.', solution: imp('Iterator', 'List', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(12, 7, 19, 3, 25, 8, 15));
    Iterator<Integer> it = set.iterator();
    for (int i = 0; i < set.size() / 2; i++) it.next(); // pomiń mniejszą połowę
    System.out.println(set + ", mediana " + it.next()); // mediana 12
    // Przy parzystej liczbie elementów trzeba wziąć średnią dwóch środkowych.
}` },
    18: { prompt: 'TreeSet<Integer> {5,10,15,20,25,30,35}. Znajdź 3 elementy najbliższe liczbie 22. Idź jednocześnie w dół (headSet) i w górę (tailSet).', hint: 'Trzymaj najbliższego kandydata z każdej strony. Bierz bliższego i przesuwaj się lower() albo higher().', solution: imp('ArrayList', 'List', 'TreeSet') + `static List<Integer> nearest(TreeSet<Integer> set, int target, int k) {
    List<Integer> result = new ArrayList<>();
    Integer below = set.lower(target), above = set.ceiling(target);
    while (result.size() < k && (below != null || above != null)) {
        if (above == null || (below != null && target - below <= above - target)) {
            result.add(below);
            below = set.lower(below);
        } else {
            result.add(above);
            above = set.higher(above);
        }
    }
    return result;
}

public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(5, 10, 15, 20, 25, 30, 35));
    System.out.println(set.headSet(22) + " | " + set.tailSet(22)); // [5, 10, 15, 20] | [25, 30, 35]
    System.out.println(nearest(set, 22, 3)); // [20, 25, 15]
}` },
    19: { prompt: 'TreeSet<Integer> z liczbami od 1 do 50. Usuń wszystkie od 20 do 30, wywołując clear() na subSet(20,true,30,true). Sprawdź rozmiar.', hint: 'subSet to okno na ten sam zbiór, więc czyszczenie okna usuwa z oryginału.', solution: imp('TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>();
    for (int i = 1; i <= 50; i++) set.add(i);
    set.subSet(20, true, 30, true).clear();
    System.out.println(set.size());                          // 39, bo zniknęło 11 liczb
    System.out.println(set.floor(25) + " " + set.ceiling(25)); // 19 31
}` },
    20: { prompt: 'Klasa Product(name, price). TreeSet<Product> ułożony od najdroższego, a przy tej samej cenie alfabetycznie. Dodaj 2 produkty o tej samej cenie i sprawdź, że oba są w zbiorze.', hint: 'Bez thenComparing(Product::name) drugi produkt za 100 zł by przepadł.', solution: imp('Comparator', 'TreeSet') + `record Product(String name, double price) { }

public static void main(String[] args) {
    TreeSet<Product> products = new TreeSet<>(
        Comparator.comparingDouble(Product::price).reversed().thenComparing(Product::name));
    products.add(new Product("Mysz", 100));
    products.add(new Product("Klawiatura", 100));
    products.add(new Product("Monitor", 900));
    products.forEach(System.out::println); // Monitor, Klawiatura, Mysz
    System.out.println("Rozmiar: " + products.size()); // 3
}` },
    21: { prompt: 'TreeSet<Integer> {17,4,29,8,33,1,19,22}. Znajdź trzeci najmniejszy i trzeci największy element, nie zmieniając zbioru.', hint: 'Zwykły iterator idzie od najmniejszego, a descendingIterator() od największego.', solution: imp('Iterator', 'List', 'TreeSet') + `static int kth(Iterator<Integer> it, int k) {
    for (int i = 1; i < k; i++) it.next();
    return it.next();
}

public static void main(String[] args) {
    TreeSet<Integer> set = new TreeSet<>(List.of(17, 4, 29, 8, 33, 1, 19, 22));
    System.out.println(kth(set.iterator(), 3));           // 8
    System.out.println(kth(set.descendingIterator(), 3)); // 22
    System.out.println(set.size());                       // 8, nic nie ubyło
}` },
    22: { prompt: 'Wizyty zaczynają się co 60 minut. Zajęte (w minutach od północy): {540,600,660,780}. Napisz findNextFreeSlot(booked, requested), która zwraca pierwszy wolny termin od podanego. Ostatnia wizyta zaczyna się o 960. Gdy wolnego nie ma, zwróć -1.', hint: 'Przesuwaj się o 60 minut, dopóki termin jest w zbiorze zajętych.', solution: imp('List', 'TreeSet') + `static int findNextFreeSlot(TreeSet<Integer> booked, int requested) {
    for (int slot = requested; slot <= 960; slot += 60)
        if (!booked.contains(slot)) return slot;
    return -1;
}

public static void main(String[] args) {
    TreeSet<Integer> booked = new TreeSet<>(List.of(540, 600, 660, 780));
    System.out.println(findNextFreeSlot(booked, 540)); // 720, czyli 12:00
    System.out.println(findNextFreeSlot(booked, 840)); // 840, od razu wolny
    System.out.println(booked.ceiling(700));           // 780: najbliższa zajęta wizyta po 11:40
}` },
    23: { prompt: 'Gracze Player(name, score) w TreeSet: od najwyższego wyniku, przy remisie alfabetycznie. Napisz getRank(ranking, player), która zwraca miejsce w rankingu, używając headSet.', hint: 'headSet(player) to wszyscy, którzy stoją przed nim. Miejsce to ich liczba plus 1.', solution: imp('Comparator', 'List', 'TreeSet') + `record Player(String name, int score) { }

static int getRank(TreeSet<Player> ranking, Player player) {
    return ranking.headSet(player).size() + 1; // size() okna liczy elementy po kolei
}

public static void main(String[] args) {
    TreeSet<Player> ranking = new TreeSet<>(
        Comparator.comparingInt(Player::score).reversed().thenComparing(Player::name));
    Player ala = new Player("Ala", 90), bob = new Player("Bob", 120), celina = new Player("Celina", 75);
    ranking.addAll(List.of(ala, bob, celina));
    for (Player p : ranking) System.out.println(getRank(ranking, p) + ". " + p.name() + " " + p.score()); // Bob, Ala, Celina
}` },
    24: { prompt: 'Przedziały [1,3],[2,6],[8,10],[15,18] w TreeSet<Interval>, ułożone po początku, a przy remisie po końcu. Połącz te, które na siebie nachodzą: [1,6],[8,10],[15,18].', hint: 'Idź po kolei. Jeśli następny zaczyna się przed końcem ostatniego z wyniku, wydłuż ostatni.', solution: imp('ArrayList', 'Comparator', 'List', 'TreeSet') + `record Interval(int start, int end) { }

static List<Interval> merge(TreeSet<Interval> intervals) {
    List<Interval> merged = new ArrayList<>();
    for (Interval next : intervals) {
        int lastIndex = merged.size() - 1;
        if (lastIndex >= 0 && next.start() <= merged.get(lastIndex).end()) {
            Interval last = merged.get(lastIndex);
            merged.set(lastIndex, new Interval(last.start(), Math.max(last.end(), next.end())));
        } else {
            merged.add(next);
        }
    }
    return merged;
}

public static void main(String[] args) {
    TreeSet<Interval> intervals = new TreeSet<>(Comparator.comparingInt(Interval::start).thenComparingInt(Interval::end));
    intervals.addAll(List.of(new Interval(8, 10), new Interval(1, 3), new Interval(15, 18), new Interval(2, 6)));
    merge(intervals).forEach(System.out::println); // [1,6], [8,10], [15,18]
}` },
    25: { prompt: 'Jedna sala, chętni na godziny: [1,3],[2,6],[3,5],[8,10],[15,18]. Ile najwięcej spotkań się zmieści, gdy nie mogą na siebie nachodzić? Ułóż je w TreeSet po końcu.', hint: 'Zawsze bierz spotkanie, które kończy się najwcześniej, a zaczyna nie przed końcem poprzedniego.', solution: imp('ArrayList', 'Comparator', 'List', 'TreeSet') + `record Interval(int start, int end) { }

public static void main(String[] args) {
    TreeSet<Interval> byEnd = new TreeSet<>(Comparator.comparingInt(Interval::end).thenComparingInt(Interval::start));
    byEnd.addAll(List.of(new Interval(1, 3), new Interval(2, 6), new Interval(3, 5), new Interval(8, 10), new Interval(15, 18)));

    List<Interval> selected = new ArrayList<>();
    int lastEnd = Integer.MIN_VALUE;
    for (Interval i : byEnd) {
        if (i.start() >= lastEnd) { // zmieści się po poprzednim
            selected.add(i);
            lastEnd = i.end();
        }
    }
    System.out.println(selected.size()); // 4: odpada tylko [2,6]
    selected.forEach(System.out::println);
}` },
    26: { prompt: 'Sala z miejscami 1-100. Zajęte: {5,6,7,50,51,52,90}. Znajdź wolne miejsce najbliższe podanemu, np. 6. Przy remisie wybierz niższy numer. Gdy wszystko zajęte, zwróć -1.', hint: 'Sprawdzaj odległości 0, 1, 2 i dalej: najpierw miejsce niżej, potem wyżej.', solution: imp('List', 'TreeSet') + `static int nearestFree(TreeSet<Integer> occupied, int seat) {
    for (int distance = 0; distance < 100; distance++) {
        int low = seat - distance, high = seat + distance;
        if (low >= 1 && !occupied.contains(low)) return low;
        if (high <= 100 && !occupied.contains(high)) return high;
    }
    return -1;
}

public static void main(String[] args) {
    TreeSet<Integer> occupied = new TreeSet<>(List.of(5, 6, 7, 50, 51, 52, 90));
    System.out.println(nearestFree(occupied, 6));  // 4, bo 4 i 8 są tak samo daleko
    System.out.println(nearestFree(occupied, 52)); // 53
    System.out.println(nearestFree(occupied, 20)); // 20, od razu wolne
}` },
    27: { prompt: 'Klasa OrderStatisticsSet opakowująca TreeSet<Integer>: rank(x) zwraca liczbę elementów mniejszych lub równych x, select(k) zwraca k-ty najmniejszy. Przetestuj na {23,5,67,12,45,8,34,19}.', hint: 'rank to headSet(x, true).size(). W select sprawdź, czy k mieści się od 1 do size().', solution: imp('Collection', 'Iterator', 'List', 'TreeSet') + `class OrderStatisticsSet {
    private final TreeSet<Integer> set;
    OrderStatisticsSet(Collection<Integer> data) { set = new TreeSet<>(data); }

    int rank(int x) { return set.headSet(x, true).size(); }
    int select(int k) {
        if (k < 1 || k > set.size()) throw new IllegalArgumentException("k od 1 do " + set.size());
        Iterator<Integer> it = set.iterator();
        for (int i = 1; i < k; i++) it.next();
        return it.next();
    }
}

public static void main(String[] args) {
    OrderStatisticsSet stats = new OrderStatisticsSet(List.of(23, 5, 67, 12, 45, 8, 34, 19));
    System.out.println(stats.rank(20));  // 4: liczby 5, 8, 12, 19
    System.out.println(stats.select(3)); // 12
    try {
        stats.select(9);
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // k od 1 do 8
    }
}` },
    28: { prompt: 'TreeSet A={5,10,15,20,25}, B={15,20,25,30,35}. Oblicz sumę, część wspólną i elementy będące tylko w jednym ze zbiorów. Zrób sumę także w HashSet i sprawdź, czy oba wyniki są równe.', hint: 'Tylko w jednym: suma bez części wspólnej. equals() dla zbiorów nie patrzy na kolejność.', solution: imp('HashSet', 'List', 'Set', 'TreeSet') + `public static void main(String[] args) {
    TreeSet<Integer> a = new TreeSet<>(List.of(5, 10, 15, 20, 25)), b = new TreeSet<>(List.of(15, 20, 25, 30, 35));

    TreeSet<Integer> union = new TreeSet<>(a);
    union.addAll(b);
    TreeSet<Integer> common = new TreeSet<>(a);
    common.retainAll(b);
    TreeSet<Integer> onlyOne = new TreeSet<>(union);
    onlyOne.removeAll(common);
    System.out.println(union);   // [5, 10, 15, 20, 25, 30, 35]
    System.out.println(common);  // [15, 20, 25]
    System.out.println(onlyOne); // [5, 10, 30, 35]

    Set<Integer> hashUnion = new HashSet<>(a);
    hashUnion.addAll(b);
    System.out.println(hashUnion);               // kolejność może być inna
    System.out.println(hashUnion.equals(union)); // true
}` },
    29: { prompt: 'Kalendarz spotkań: TreeSet<Meeting> po początku, czas w minutach od północy. book(start, end) dodaje spotkanie i zwraca true, a gdy nachodzi na istniejące, zwraca false. Przetestuj 9:00-10:00, 10:00-11:00 i 9:30-10:30.', hint: 'Wystarczy sprawdzić dwóch sąsiadów: floor nie może kończyć się po naszym początku, a ceiling zaczynać przed naszym końcem.', solution: imp('Comparator', 'TreeSet') + `record Meeting(int start, int end) { }

class MeetingCalendar {
    private final TreeSet<Meeting> meetings = new TreeSet<>(Comparator.comparingInt(Meeting::start));

    boolean book(int start, int end) {
        Meeting candidate = new Meeting(start, end);
        Meeting before = meetings.floor(candidate), after = meetings.ceiling(candidate);
        if (before != null && before.end() > start) return false;
        if (after != null && after.start() < end) return false;
        return meetings.add(candidate);
    }
}

public static void main(String[] args) {
    MeetingCalendar calendar = new MeetingCalendar();
    System.out.println(calendar.book(540, 600)); // true, 9:00-10:00
    System.out.println(calendar.book(600, 660)); // true, 10:00-11:00: styka się, ale nie nachodzi
    System.out.println(calendar.book(570, 630)); // false, 9:30-10:30
    System.out.println(calendar.book(480, 900)); // false, przykrywa oba
}` },
    30: { prompt: 'TreeSet<Integer> zawiera numery zapełnionych komórek: {3,17,42,256,999}. Napisz findNearestFilled(filled, index), która zwraca najbliższą zapełnioną. Przy remisie wygrywa mniejszy numer. Dla pustego zbioru zwróć -1.', hint: 'Porównaj odległość do floor i do ceiling. Pamiętaj, że każdy z nich może być null.', solution: imp('List', 'TreeSet') + `static int findNearestFilled(TreeSet<Integer> filled, int index) {
    if (filled.isEmpty()) return -1;
    Integer below = filled.floor(index), above = filled.ceiling(index);
    if (below == null) return above;
    if (above == null) return below;
    return index - below <= above - index ? below : above;
}

public static void main(String[] args) {
    TreeSet<Integer> filled = new TreeSet<>(List.of(3, 17, 42, 256, 999));
    System.out.println(findNearestFilled(filled, 20));   // 17
    System.out.println(findNearestFilled(filled, 500));  // 256
    System.out.println(findNearestFilled(filled, 10));   // 3, remis po 7
    System.out.println(findNearestFilled(filled, 1000)); // 999
    System.out.println(findNearestFilled(new TreeSet<>(), 5)); // -1
}` },
  },
  quiz: {
    1: Q('B', 'Z czego zbudowany jest TreeSet?', ['Z kubełków', 'Z drzewa', 'Z jednej listy', 'Z posortowanej tablicy'], 'Mniejsze elementy są po lewej, większe po prawej. Kubełki ma HashSet.'),
    2: Q('C', 'Potrzebujesz zmiennej z metodami floor() i ceiling(). Jaki typ dać?', ['Collection', 'Set', 'NavigableSet', 'Iterable'], 'Set ich nie ma, więc kod by się nie skompilował. Może być też po prostu TreeSet.'),
    3: Q('C', 'TreeSet ma milion elementów. Ile mniej więcej kroków zajmie contains()?', ['Milion', 'Jeden', 'Dwadzieścia', 'Tysiąc'], 'Każdy krok odrzuca około połowy: 2 do 20 to mniej więcej milion. Zapisuje się to O(log n).'),
    4: Q('C', 'Dodajesz do TreeSet liczbę, która już w nim jest. Co się stanie?', ['Będzie dwa razy', 'Wyjątek', 'Nic, add() zwróci false', 'Zastąpi starą i zwróci true'], 'To wciąż zbiór, więc powtórek nie ma. Od listy różni go też to, że sam pilnuje porządku.'),
    5: Q('B', 'Do TreeSet<String> dodajesz kolejno: „C”, „A”, „B”. Co wypisze?', ['[C, A, B]', '[A, B, C]', '[B, A, C]', 'Za każdym razem inaczej'], 'Kolejność dodawania się nie liczy. Napisy układają się alfabetycznie.'),
    6: Q('B', 'Chcesz trzymać swoje obiekty Gracz w TreeSet bez podawania Comparatora. Co musi umieć ta klasa?', ['Wypisać się', 'Porównać się z innym graczem', 'Skopiować się', 'Policzyć hashCode()'], 'Czyli implementować Comparable. Bez tego zbiór nie wie, kto ma stać pierwszy.'),
    7: Q('C', 'Co wypisze:', ['1', '0', 'Wyjątek', 'Błąd kompilacji'], 'Kompilator tego nie zauważy. Program rzuci ClassCastException już przy pierwszym add().', M('class Kot { }', 'Set<Object> koty = new TreeSet<>();\ntry {\n    koty.add(new Kot());\n    System.out.println(koty.size());\n} catch (ClassCastException e) {\n    System.out.println("Wyjątek");\n}')),
    8: Q('C', 'Co wypisze:', ['[5, 2, 8, 2]', '[5, 2, 8]', '[2, 5, 8]', '[2, 2, 5, 8]'], 'Porządek od najmniejszej i dwójka tylko raz.', M('', 'TreeSet<Integer> t = new TreeSet<>();\nfor (int n : new int[]{5, 2, 8, 2}) t.add(n);\nSystem.out.println(t);')),
    9: Q('A', 'Co tracisz, wybierając TreeSet zamiast HashSet?', ['Trochę szybkości', 'Pewność braku powtórek', 'Metodę contains()', 'Możliwość usuwania'], 'Kilkanaście porównań zamiast jednego zajrzenia do kubełka. W zamian masz porządek.'),
    10: Q('A', 'Wyniki graczy ciągle dochodzą, a tabela ma być zawsze ułożona. Co wybrać?', ['TreeSet', 'HashSet', 'LinkedHashSet', 'LinkedList'], 'Każdy wynik od razu trafia na swoje miejsce. Listę trzeba by sortować po każdej zmianie.'),
    11: Q('D', 'TreeSet {30, 10, 20}. Co zwróci first()?', ['30', '20', 'null', '10'], 'Pierwszy znaczy najmniejszy, a nie dodany najwcześniej.'),
    12: Q('C', 'TreeSet<String> zawiera „kot”, „pies” i „ala”. Co zwróci last()?', ['„kot”', '„ala”', '„pies”', 'Wyjątek'], 'Ostatni w alfabecie. Długość słów ani kolejność dodawania się nie liczą.'),
    13: Q('B', 'Zbiór {10, 20, 30, 40, 50}. Co da floor(25)?', ['25', '20', '30', 'null'], 'Floor to podłoga: patrzysz w dół od 25 i pierwsza jest 20.'),
    14: Q('A', 'Autobusy odjeżdżają o {10, 20, 30, 40, 50}. Jest 25. Która metoda znajdzie następny?', ['ceiling(25)', 'floor(25)', 'first()', 'headSet(25)'], 'Patrzy w górę i zwróci 30. floor pokazałby ten, który uciekł.'),
    15: Q('A', 'Zbiór {10, 20, 30}. Co da floor(10)?', ['10', 'null', '20', 'Wyjątek'], 'Szuka mniejszego lub równego, a 10 jest równe. null dałoby lower(10).'),
    16: Q('D', 'Kiedy lower(x) i floor(x) dadzą różne wyniki?', ['Zawsze', 'Nigdy', 'Gdy zbiór jest pusty', 'Gdy x jest w zbiorze'], 'floor odda wtedy samo x, a lower pójdzie krok niżej. W innych przypadkach znajdą to samo.'),
    17: Q('D', 'Co wypisze:', ['30 30', '20 30', '30 40', '20 40'], 'Obie pomijają trzydziestkę i biorą jej sąsiadów. 30 30 dałyby floor i ceiling.', M('', T5 + 'System.out.println(t.lower(30) + " " + t.higher(30));')),
    18: Q('B', 'Zbiór {10, 20, 30, 40, 50}. Co da higher(50)?', ['50', 'null', '40', 'Wyjątek'], 'Powyżej 50 nic nie ma, a samo 50 się nie liczy. ceiling(50) oddałoby 50.'),
    19: Q('D', 'int x = t.lower(10); a 10 jest najmniejsze w zbiorze. Co się stanie?', ['x będzie równe 0', 'x będzie równe 10', 'Błąd kompilacji', 'NullPointerException'], 'lower zwróci null, a null nie zmieści się w int. Zapisz wynik w Integer i sprawdź.'),
    20: Q('D', 'Którą z tych metod możesz wołać na pustym TreeSet bez obawy o wyjątek?', ['first()', 'last()', 'iterator().next()', 'ceiling(5)'], 'Odda null. Pozostałe trzy rzucą NoSuchElementException.'),
    21: Q('B', 'Zbiór {10, 20, 30, 40, 50}. Co da headSet(30)?', ['[10, 20, 30]', '[10, 20]', '[30, 40, 50]', '[40, 50]'], 'Head to głowa, czyli początek. Sama trzydziestka nie wchodzi, chyba że dopiszesz true.'),
    22: Q('D', 'Potrzebujesz wyników do 30 włącznie. Co wywołać?', ['headSet(30)', 'tailSet(30)', 'floor(30)', 'headSet(30, true)'], 'true znaczy „razem z podaną wartością”. floor zwróciłby jeden element.'),
    23: Q('C', 'Zbiór {10, 20, 30, 40, 50}. Co da tailSet(30)?', ['[40, 50]', '[10, 20]', '[30, 40, 50]', '[50]'], 'Początek przedziału domyślnie się liczy. Dlatego 30 jest tu, a nie ma go w headSet(30).'),
    24: Q('B', 'Chcesz spotkań późniejszych niż 30, bez samego 30. Co wywołać?', ['tailSet(30)', 'tailSet(30, false)', 'headSet(30, false)', 'higher(30)'], 'false wyrzuca podaną wartość. higher dałby tylko najbliższe spotkanie.'),
    25: Q('A', 'Co wypisze:', ['[20, 30]', '[20, 30, 40]', '[30]', '[30, 40]'], 'Początek wchodzi, koniec nie. Tak samo działa substring() na napisach.', M('', T5 + 'System.out.println(t.subSet(20, 40));')),
    26: Q('C', 'subSet(20, true, 40, true). Co znaczą te dwa true?', ['Sortuj rosnąco i bez powtórek', 'Zwróć kopię i ją posortuj', '20 się liczy i 40 się liczy', 'Szukaj w dół i w górę'], 'Każdy dotyczy liczby stojącej tuż przed nim. Wynik to [20, 30, 40].'),
    27: Q('A', 'okno = t.headSet(30); potem t.add(5). Co widzi okno?', ['Też piątkę', 'Stan sprzed zmiany', 'Wyjątek', 'Tylko piątkę'], 'To nie kopia, tylko widok tego samego zbioru. Zmiana w jednym jest widoczna w drugim.'),
    28: Q('A', 'Co wypisze:', ['[10, 40, 50]', '[10, 20, 30, 40, 50]', '[]', '[20, 30]'], 'Wyczyszczenie okna usunęło 20 i 30 z oryginału. To wygodny sposób na skasowanie całego przedziału.', M('', T5 + 't.subSet(20, 40).clear();\nSystem.out.println(t);')),
    29: Q('C', 'Liczby od 1 do 10 w zbiorze. Ile elementów ma subSet(3, 7)?', ['5', '3', '4', '7'], 'Są to 3, 4, 5, 6. Gdy koniec się nie liczy, wystarczy odjąć: 7 − 3.'),
    30: Q('D', 'okno = t.headSet(30); co zrobi okno.add(100)?', ['Doda 100 do okna i do zbioru', 'Doda tylko do okna', 'Nic', 'Rzuci wyjątek'], '100 nie mieści się w przedziale poniżej 30, więc IllegalArgumentException. Do t dodasz je bez problemu.'),
    31: Q('B', 'TreeSet {20, 10, 30}. Co da descendingSet()?', ['[10, 20, 30]', '[30, 20, 10]', '[30, 10, 20]', '[20, 10, 30]'], 'Od największego do najmniejszego. C to odwrócona kolejność dodawania, a tej zbiór nie pamięta.'),
    32: Q('C', 'Chcesz przejść po zbiorze od największego i po trzech przestać. Czego użyć?', ['first()', 'Collections.sort()', 'descendingIterator()', 'headSet(3)'], 'Idzie od końca krok po kroku, a przerwać możesz, kiedy chcesz. headSet(3) szukałby liczb mniejszych od 3.'),
    33: Q('D', 'Czym różni się pollFirst() od first()?', ['Zwraca największy', 'Jest tylko szybsza', 'Działa na kopii', 'Usuwa element ze zbioru'], 'first() tylko pokazuje. Na pustym zbiorze też różnią się: null kontra wyjątek.'),
    34: Q('D', 'Trzy razy wołasz pollLast() na {1, 2, 3, 4, 5}. Co zostanie?', ['[3, 4, 5]', '[1, 2, 3, 4, 5]', '[1, 2, 3]', '[1, 2]'], 'Po kolei znikają 5, 4 i 3. Każde wywołanie zabiera ostatni z tego, co jeszcze zostało.'),
    35: Q('A', 'Pętla while ((x = t.pollFirst()) != null). Dlaczego się zatrzyma?', ['Pusty zbiór odda null', 'Rzuci wyjątek na końcu', 'Zatrzyma się na zerze', 'Nie zatrzyma się'], 'Zero to zwykły element i pętli nie przerwie. x musi być typu Integer.'),
    36: Q('B', 'Zbiór może być pusty, a ty wołasz first(). Co grozi?', ['Zwróci 0', 'NoSuchElementException', 'Zwróci null', 'Nic'], 'Sprawdź isEmpty() albo użyj pollFirst(), jeśli element i tak ma zniknąć.'),
    37: Q('B', 'Co wypisze:', ['1 [1, 3, 5]', '1 [3, 5]', '5 [1, 3]', '3 [1, 5]'], 'Najmniejsza liczba została oddana i usunięta.', M('', 'TreeSet<Integer> t = new TreeSet<>(List.of(3, 1, 5));\nint x = t.pollFirst();\nSystem.out.println(x + " " + t);')),
    38: Q('C', 'Zadania mają różne priorytety, bez remisów. Zawsze bierzesz najpilniejsze. Co pomoże w TreeSet?', ['headSet()', 'contains()', 'pollFirst()', 'size()'], 'Oddaje i usuwa element z początku. Do zadań o równych priorytetach lepsza jest PriorityQueue, bo przyjmuje powtórki.'),
    39: Q('A', 'd = t.descendingSet(); d.add(99). Co z t?', ['Też ma 99', 'Bez zmian', 'Też jest odwrócone', 'Rzuci wyjątek'], 'To ten sam zbiór, tylko oglądany od drugiego końca. Samo t nadal wypisuje się rosnąco.'),
    40: Q('C', 'Zbiór {5, 3, 8, 1, 9}. Które z kolei pollFirst() odda 5?', ['Pierwsze', 'Drugie', 'Trzecie', 'Piąte'], 'Po kolei wychodzą 1, 3, 5. To, że piątkę podano pierwszą, nie ma znaczenia.'),
    41: Q('D', 'Jak zrobić TreeSet liczb od największej?', ['new TreeSet<>(liczby.reverse())', 'new TreeSet<>(true)', 'liczby.sort(-1)', 'new TreeSet<>(Comparator.reverseOrder())'], 'Porządek podajesz przy tworzeniu i obowiązuje do końca. Liczby dodajesz potem zwyczajnie.'),
    42: Q('C', 'TreeSet dostał Comparator. Kiedy uzna element za powtórkę?', ['Gdy equals() da true', 'Gdy hashCode() jest ten sam', 'Gdy porównanie da 0', 'Gdy to ten sam obiekt'], 'equals() w ogóle go nie interesuje. Porównuje i tak, żeby znaleźć miejsce, więc 0 oznacza „tu już ktoś stoi”.'),
    43: Q('D', 'Comparator porównuje graczy tylko po punktach. Jan i Ola mają po 90. Kto będzie w zbiorze?', ['Oboje', 'Nikt', 'Ten, kto był dodany później', 'Ten, kto był dodany wcześniej'], 'Dla zbioru to jedna osoba. Druga odpada po cichu, tylko add() zwraca false.'),
    44: Q('C', 'Po co .thenComparing(Gracz::imie) na końcu Comparatora?', ['Żeby sortować dwa razy', 'Żeby było szybciej', 'Żeby rozstrzygnąć remis punktów', 'Żeby odwrócić kolejność'], 'Imię liczy się tylko przy równych punktach. Dzięki temu porównanie różnych graczy nie daje 0.'),
    45: Q('D', 'Która metoda należy do interfejsu Comparable?', ['compare(a, b)', 'equals(o)', 'sort()', 'compareTo(o)'], 'Obiekt porównuje siebie z drugim. compare(a, b) ma Comparator, który patrzy na dwa obiekty z boku.'),
    46: Q('C', 'Co wypisze:', ['[cat, dog]', '[dog]', '[cat]', '[dog, cat]'], 'Oba słowa mają trzy litery, więc porównanie daje 0 i drugie odpada.', M('', 'TreeSet<String> t = new TreeSet<>(Comparator.comparingInt(String::length));\nt.add("cat");\nt.add("dog");\nSystem.out.println(t);')),
    47: Q('A', 'Produkty według ceny typu double. Czym zbudować Comparator?', ['Comparator.comparingDouble(Produkt::cena)', 'Comparator.double(cena)', 'Produkt::cena', 'new Comparator(cena)'], 'Metodzie podajesz, co z obiektu wyjąć. Dla liczb całkowitych jest comparingInt.'),
    48: Q('B', 'Masz Comparator poPunktach, od najmniejszych. Jak szybko mieć od największych?', ['-poPunktach', 'poPunktach.reversed()', 'poPunktach.negate()', 'poPunktach.last()'], 'Zwraca nowy, odwrócony porządek. Stary zostaje taki, jaki był.'),
    49: Q('C', 'Co znaczy Comparator.naturalOrder() dla napisów?', ['Od najkrótszego', 'Kolejność dodawania', 'Zwykły porządek alfabetyczny', 'Kolejność losowa'], 'To ta sama kolejność, którą daje compareTo(). Dla liczb: od najmniejszej.'),
    50: Q('A', 'compareTo() w klasie Osoba porównuje tylko wiek. Dodajesz dwie różne trzydziestolatki. Ile zostanie w TreeSet?', ['Jedna', 'Dwie', 'Zero', 'Wyjątek przy drugiej'], 'W HashSet byłyby dwie, bo on pyta equals(). Tu trzeba dołożyć porównanie np. imienia.'),
    51: Q('A', 'Ważna jest tylko szybkość pytania „czy jest?”. Który zbiór?', ['HashSet', 'TreeSet', 'Obojętnie', 'Lista'], 'Zagląda prosto do kubełka. TreeSet musi zejść po drzewie, porównując po drodze.'),
    52: Q('A', 'Ma zostać kolejność dodawania, bez powtórek. Który zbiór?', ['LinkedHashSet', 'TreeSet', 'HashSet', 'NavigableSet'], 'TreeSet ułożyłby po swojemu i zgubił informację, co było pierwsze.'),
    53: Q('D', 'Ktoś dodaje do HashSet liczby 3, 1, 2 i widzi [1, 2, 3]. Czy może zrezygnować z TreeSet?', ['Tak, HashSet sortuje liczby', 'Tak, do 10 elementów', 'Tak, od Javy 21', 'Nie, to zbieg okoliczności'], 'Małe liczby trafiają do kolejnych kubełków. Dodaj 100 i 17, a porządek się rozsypie.'),
    54: Q('D', 'a i b to TreeSet. Co zostaje w a po a.addAll(b)?', ['Tylko wspólne', 'Najpierw a, potem b', 'Tylko elementy b', 'Wszystkie, ułożone po kolei'], 'Elementy b wchodzą między elementy a. Powtórki nie wchodzą.'),
    55: Q('C', 'Które imiona są na obu listach gości, trzymanych w TreeSet?', ['a.addAll(b)', 'a.removeAll(b)', 'a.retainAll(b)', 'a.first(b)'], 'Zostawia w a tylko wspólne. Działa tak samo jak w HashSet, bo to metoda każdej kolekcji.'),
    56: Q('B', 'Z listy zaproszonych usuwasz tych, którzy odmówili. Co wywołać?', ['zaproszeni.retainAll(odmowili)', 'zaproszeni.removeAll(odmowili)', 'odmowili.removeAll(zaproszeni)', 'zaproszeni.addAll(odmowili)'], 'Przed kropką stoi zbiór, który się zmienia. Pierwsza opcja zostawiłaby samych odmawiających.'),
    57: Q('A', 'a.retainAll(b), a jest typu TreeSet, b typu HashSet. W jakiej kolejności będzie wynik?', ['Posortowanej', 'Losowej', 'Takiej jak w b', 'Dodawania do a'], 'Wynik zostaje w a, a to wciąż TreeSet. Rodzaj b nie ma wpływu na kolejność.'),
    58: Q('A', 'a = {1, 2, 3}, b = {2, 3, 4}. Od sumy odejmujesz wspólne. Co dostajesz?', ['[1, 4]', '[2, 3]', '[1]', '[1, 2, 3, 4]'], 'Suma to 1, 2, 3, 4, wspólne to 2 i 3. Zostają elementy będące tylko w jednym zbiorze.'),
    59: Q('C', 'Zbierasz milion liczb, a posortować chcesz je raz, na końcu. Czy TreeSet jest konieczny?', ['Tak, tylko on sortuje', 'Tak, bo zajmuje najmniej', 'Nie, wystarczy lista i sort()', 'Nie, HashSet też posortuje'], 'TreeSet opłaca się, gdy porządek jest potrzebny cały czas, między kolejnymi dodaniami.'),
    60: Q('B', 'Co wypisze:', ['[null, 5]', 'Wyjątek', '[5]', '[5, null]'], 'Zbiór musi porównać null z piątką, a tego się nie da: NullPointerException.', M('', 'TreeSet<Integer> t = new TreeSet<>(List.of(5));\ntry {\n    t.add(null);\n    System.out.println(t);\n} catch (NullPointerException e) {\n    System.out.println("Wyjątek");\n}')),
    61: Q('D', 'Rabat: od 100 zł 5%, od 200 zł 10%, od 500 zł 20%. Progi są w TreeSet. Jak znaleźć próg dla zakupów za 250 zł?', ['ceiling(250)', 'first()', 'higher(250)', 'floor(250)'], 'Największy próg, który już osiągnięto, to 200. ceiling dałby 500, a tyle klient nie wydał.'),
    62: Q('B', 'Zbiór ma 7 liczb. Jak znaleźć środkową?', ['t.get(3)', 'Pominąć iteratorem 3 i wziąć następną', 't.floor(3)', '(first() + last()) / 2'], 'Numerów nie ma, więc trzeba dojść. Ostatnia opcja to środek między brzegami, a nie mediana.'),
    63: Q('B', 'Trzeci najmniejszy element, bez zmieniania zbioru. Jak?', ['Trzy razy pollFirst()', 'Trzy razy next() na iteratorze', 'first() + 2', 'headSet(3)'], 'Iterator tylko chodzi. pollFirst() po drodze usunąłby trzy elementy.'),
    64: Q('D', 'Wizyty co godzinę, zajęte są w TreeSet. Szukasz pierwszej wolnej od 10. Dlaczego nie ceiling(10)?', ['Bo jest za wolna', 'Bo zwraca null', 'Bo działa tylko na napisach', 'Bo znajdzie najbliższą zajętą'], 'Zbiór zna tylko to, co w nim jest. Wolną znajdziesz, sprawdzając 10, 11, 12, aż contains() da false.'),
    65: Q('D', 'Ranking od najwyższego wyniku. Który Comparator nie zgubi nikogo?', ['comparingInt(Gracz::punkty)', 'comparingInt(Gracz::punkty).reversed()', 'Comparator.reverseOrder()', 'Po punktach malejąco, potem po loginie'], 'Loginy się nie powtarzają, więc porównanie dwóch graczy nigdy nie da 0.'),
    66: Q('C', 'Ranking to TreeSet od najlepszego. Co oznacza headSet(ola).size()?', ['Punkty Oli', 'Miejsce Oli', 'Ilu graczy jest przed Olą', 'Ilu graczy jest za Olą'], 'Miejsce dostaniesz po dodaniu 1. Lider ma przed sobą zero osób i jest pierwszy.'),
    67: Q('A', 'Łączysz nachodzące spotkania, ułożone po początku. Masz [1, 3], przychodzi [2, 6]. Co robisz?', ['Wydłużasz do [1, 6]', 'Dodajesz osobno [2, 6]', 'Skracasz do [2, 3]', 'Odrzucasz [2, 6]'], 'Drugie zaczyna się, zanim pierwsze się skończy. Bierzesz późniejszy koniec.'),
    68: Q('B', 'Chcesz upchnąć w sali jak najwięcej spotkań. Które brać najpierw?', ['Najdłuższe', 'Kończące się najwcześniej', 'Zaczynające się najwcześniej', 'Losowe'], 'Szybko zwalnia salę dla następnych. Najwcześniejsze mogłoby trwać cały dzień.'),
    69: Q('B', 'Spotkania w zbiorze nie nachodzą na siebie. Z iloma porównać nowe, żeby wykryć kolizję?', ['Ze wszystkimi', 'Z sąsiadem przed i sąsiadem po', 'Tylko z pierwszym', 'Tylko z ostatnim'], 'Podadzą ich floor() i ceiling(). Dalsze leżą za sąsiadami, więc nie mogą zawadzać, jeśli sąsiedzi nie zawadzają.'),
    70: Q('D', 'Zbiór {17, 42}. Która liczba jest najbliżej 30 i jak ją znaleźć?', ['17, bo to first()', '17, bo floor(30)', '42, bo last()', '42, po porównaniu floor i ceiling'], 'Do 17 jest 13, do 42 jest 12. Sam floor nie wystarczy, trzeba porównać obie odległości.'),
    71: Q('D', 'Masz listę liczb. Jak w jednym kroku mieć ją posortowaną i bez powtórek?', ['new ArrayList<>(lista)', 'new HashSet<>(lista)', 'lista.sort(null)', 'new TreeSet<>(lista)'], 'Konstruktor doda wszystko po kolei. Samo sort() zostawiłoby powtórki.'),
    72: Q('A', 'new TreeSet<>(cos). Kiedy cos to Comparator, a kiedy dane?', ['Decyduje typ argumentu', 'Zawsze dane', 'Zawsze Comparator', 'Decyduje kolejność importów'], 'Są osobne konstruktory. Potrzebujesz obu rzeczy? Podaj Comparator, a dane dołóż przez addAll().'),
    73: Q('A', 'Jak wypisać TreeSet od największego w pętli for-each?', ['for (int x : t.descendingSet())', 'for (int x : t.last())', 'for (int x : -t)', 'for (int x : t.sort())'], 'Działa jak zwykły zbiór, tylko w drugą stronę. last() to jeden element, więc nie ma po czym chodzić.'),
    74: Q('A', 'Zwykłe for-each po TreeSet. W jakiej kolejności idzie?', ['Od najmniejszego', 'Tak jak dodawano', 'Losowo', 'Od największego'], 'Dokładniej: w porządku, którego używa zbiór. Z odwróconym Comparatorem poszłoby od największego.'),
    75: Q('C', 'Chcesz osobną kopię elementów mniejszych od 30. Co napisać?', ['t.headSet(30)', 't.copy(30)', 'new TreeSet<>(t.headSet(30))', 't.floor(30)'], 'Sam headSet to okno. Dopiero konstruktor przepisuje elementy do nowego zbioru.'),
    76: Q('A', 'Co wypisze:', ['1 3 5', '5 3 1', '5 1 3', '1 5 3'], 'Pętla idzie w porządku zbioru, a nie listy, z której powstał.', M('', 'for (int x : new TreeSet<>(List.of(5, 1, 3))) System.out.print(x + " ");')),
    77: Q('D', 'new TreeSet<>(List.of(4, 4, 4, 2)). Co da size()?', ['4', '3', '1', '2'], 'Zostają 2 i 4. Liczą się tylko różne elementy.'),
    78: Q('D', 'Chcesz usunąć ze zbioru wszystkie liczby ujemne. Co najkrócej?', ['for-each i t.remove(x)', 't.removeAll(0)', 't.first().clear()', 't.headSet(0).clear()'], 'Okno liczb mniejszych od zera i po sprawie. for-each z usuwaniem skończy się zwykle wyjątkiem.'),
    79: Q('A', 'Przed wywołaniem first() sprawdzasz isEmpty(). Po co?', ['Bo na pustym first() rzuci wyjątek', 'Bo inaczej się nie skompiluje', 'Żeby posortować zbiór', 'Bo first() zwróci 0'], 'Metody szukające sąsiada oddałyby null, ale first() i last() tak nie potrafią.'),
    80: Q('D', 'Co wypisze:', ['[ala, Zenon]', '[Zenon]', '[ala]', '[Zenon, ala]'], 'Wielkie litery mają mniejsze kody niż małe. Pomaga String.CASE_INSENSITIVE_ORDER w konstruktorze.', M('', 'System.out.println(new TreeSet<>(List.of("ala", "Zenon")));')),
    81: Q('C', 'Dlaczego TreeSet nie pyta equals()?', ['Bo jest za wolne', 'Bo equals() bywa null', 'Bo i tak porównuje, szukając miejsca', 'Bo to błąd w Javie'], 'Schodząc po drzewie, dowiaduje się, czy element jest mniejszy, większy czy taki sam. Trzecia odpowiedź to powtórka.'),
    82: Q('B', 'Dwa obiekty: equals() daje false, compareTo() daje 0. Co zrobią zbiory?', ['Oba wezmą dwa', 'HashSet weźmie dwa, TreeSet jeden', 'Oba wezmą jeden', 'HashSet weźmie jeden, TreeSet dwa'], 'Każdy pyta inną metodę. Najlepiej, by obie mówiły to samo.'),
    83: Q('A', 'Dane mogą zawierać null, a chcesz TreeSet. Co najprościej zrobić?', ['Pominąć null przed dodaniem', 'Dodać null na końcu', 'Zamienić zbiór na listę', 'Nic, null trafi na początek'], 'Porównanie z null kończy się wyjątkiem. Da się też użyć Comparator.nullsFirst(...), jeśli null coś u ciebie znaczy.'),
    84: Q('B', 'Zmieniasz punkty gracza, który jest już w TreeSet. Co będzie nie tak?', ['Nic, zbiór go przestawi', 'Zostanie na starym miejscu', 'Zniknie', 'Rzuci wyjątek'], 'Zbiór nie wie o zmianie i może go potem nie znaleźć. Usuń gracza, zmień, dodaj ponownie.'),
    85: Q('B', 'Zbiór jest pusty. Co da headSet(10)?', ['null', 'Pusty zbiór', 'Wyjątek', '[10]'], 'null dają metody szukające jednego elementu. Tu wynik jest zbiorem, więc po prostu nic w nim nie ma.'),
    86: Q('D', 'Dwa wątki dodają do jednego TreeSet. Co na to zbiór?', ['Ustawi je w kolejce', 'Zablokuje drugi', 'Posortuje wątki', 'Nie jest na to przygotowany'], 'Drzewo może się uszkodzić. Zwykłe kolekcje zostaw jednemu wątkowi naraz.'),
    87: Q('B', 'Który posortowany zbiór nadaje się dla wielu wątków?', ['LinkedHashSet', 'ConcurrentSkipListSet', 'HashSet', 'TreeSet z List.of()'], 'Ma te same metody, floor() i ceiling() też. Poznasz go przy kolekcjach współbieżnych.'),
    88: Q('A', 'Zbiór układa adresy e-mail bez patrzenia na wielkość liter. Dodajesz „Ala@x.pl” i „ala@x.pl”. Ile zostanie?', ['Jeden', 'Dwa', 'Zero', 'Wyjątek'], 'Porównanie daje 0, więc to powtórka. Tu właśnie o to chodziło: czasem remis jest celowy.'),
    89: Q('D', 'Sklep trzyma produkty w TreeSet po cenie. Znikają niektóre produkty. Gdzie szukać winy?', ['W metodzie size()', 'W hashCode()', 'W liczbie elementów', 'W Comparatorze bez rozstrzygania remisów'], 'Znikają te, których cena już wystąpiła. Dodaj drugie kryterium, np. kod produktu.'),
    90: Q('B', 'Remis cen rozstrzygasz nazwą, ale dwa różne produkty mają też tę samą nazwę. Co lepsze?', ['Długość nazwy', 'Niepowtarzalny numer produktu', 'Jeszcze raz cena', 'Losowa liczba'], 'Na końcu porównania najbezpieczniej postawić coś, co się nie powtarza. Losowa liczba popsułaby porządek.'),
    91: Q('A', 'Co TreeSet potrafi, a HashSet nie?', ['Podać najbliższy większy element', 'Odrzucić powtórkę', 'Usunąć element', 'Policzyć elementy'], 'Do tego trzeba znać porządek. HashSet musiałby przejrzeć wszystko.'),
    92: Q('A', 'Set<Integer> t = new TreeSet<>(); t.first(). Dlaczego się nie kompiluje?', ['Typ Set nie ma first()', 'Zbiór jest pusty', 'Brakuje Comparatora', 'first() to pole'], 'Liczy się typ zmiennej. Napisz TreeSet<Integer> t albo NavigableSet<Integer> t.'),
    93: Q('B', 'Dodajesz do TreeSet liczby już posortowane: 1, 2, 3 i tak do miliona. Czy drzewo zamieni się w długi łańcuch?', ['Tak, i będzie bardzo wolne', 'Nie, samo się wyrównuje', 'Tak, ale to nie szkodzi', 'Nie, bo zbiór je potasuje'], 'To drzewo czerwono-czarne: po dodaniu poprawia swój kształt, więc droga w dół zostaje krótka.'),
    94: Q('D', 'Dlaczego TreeSet<Integer> działa od razu, bez Comparatora?', ['Bo liczby mają hashCode()', 'Bo zbiór zgaduje', 'Bo Integer jest mały', 'Bo Integer ma gotowe compareTo()'], 'Tak samo String czy LocalDate. O swoją klasę musisz zadbać samodzielnie.'),
    95: Q('B', 'Metoda zwraca wynik.subSet(1, 10) i ktoś woła na nim clear(). Co się stanie?', ['Nic, to kopia', 'Zniknie część twoich danych', 'Wyjątek', 'Wyczyści się cały zbiór'], 'Oddałeś okno na swój zbiór. Na zewnątrz dawaj kopię: new TreeSet<>(...).'),
    96: Q('C', 'Której metody nie znajdziesz w TreeSet?', ['ceiling()', 'pollLast()', 'get(2)', 'contains()'], 'Zbiór zna porządek, ale nie numeruje. Do trzeciego elementu dojdziesz iteratorem.'),
    97: Q('B', 'new TreeSet<>(listaKotow) rzuca ClassCastException. Czego brakuje?', ['Rzutowania listy', 'Sposobu porównania kotów', 'Metody toString()', 'Większej pamięci'], 'Dodaj Comparable do klasy albo utwórz zbiór z Comparatorem. W komunikacie znajdziesz „cannot be cast to Comparable”.'),
    98: Q('C', 'Co wypisze:', ['true 2', 'false 2', 'false 1', 'true 1'], 'Comparator nie widzi różnicy między „Ala” i „ALA”, więc drugie add() nic nie dodaje.', M('', 'TreeSet<String> t = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);\nt.add("Ala");\nSystem.out.println(t.add("ALA") + " " + t.size());')),
    99: Q('C', 'Kolejność jest nieważna, ale ktoś użył TreeSet. Co radzisz?', ['Dodać Comparator', 'Zostawić, bo jest szybszy', 'Zamienić na HashSet', 'Zamienić na listę'], 'Płaci za porządek, z którego nie korzysta. Zwykle wystarczy zmienić to, co stoi po new.'),
    100: Q('C', 'Co najlepiej zapamiętać o TreeSet?', ['Zawsze szybszy od HashSet', 'Przyjmuje powtórki', 'Zawsze ułożony i zna sąsiadów', 'Pamięta kolejność dodawania'], 'Płacisz odrobiną szybkości. A przy własnym Comparatorze pamiętaj o remisach.'),
  },
  grafiki: [
    { plik: 'q-sasiedzi', pytania: [13, 14, 15, 16, 17, 18, 61], svg: ['warstwy', { title: 'Zbiór {10, 20, 30, 40, 50}: co jest obok?',
      alt: 'floor(25) to 20, ceiling(25) to 30, floor(30) to 30, lower(30) to 20, a higher(50) to null.',
      rows: [{ name: 'floor(25)', desc: 'w dół od 25', tag: '20', tone: 'net' }, { name: 'ceiling(25)', desc: 'w górę od 25', tag: '30', tone: 'net' }, { name: 'floor(30)', desc: '30 jest w zbiorze i pasuje', tag: '30', tone: 'ok' }, { name: 'lower(30)', desc: '30 nie pasuje, krok niżej', tag: '20', tone: 'host' }, { name: 'higher(50)', desc: 'nad 50 nic nie ma', tag: 'null', tone: 'no' }], note: 'floor to podłoga, ceiling to sufit.' }] },
    { plik: 'q-zakresy', pytania: [21, 22, 23, 24, 25, 26, 29], svg: ['warstwy', { title: 'Kawałki zbioru {10, 20, 30, 40, 50}',
      alt: 'headSet(30) to 10 i 20, tailSet(30) to 30, 40, 50, subSet(20, 40) to 20 i 30, a z dwoma true to 20, 30, 40.',
      rows: [{ name: 'headSet(30)', desc: 'przed 30, bez 30', tag: '10 20', tone: 'net' }, { name: 'tailSet(30)', desc: 'od 30, razem z 30', tag: '30 40 50', tone: 'host' }, { name: 'subSet(20, 40)', desc: 'od 20, bez 40', tag: '20 30', tone: 'ok' }, { name: 'z true, true', desc: 'subSet(20, true, 40, true)', tag: '20 30 40', tone: 'vio' }], note: 'Domyślnie początek się liczy, a koniec nie.' }] },
    { plik: 'q-widok', pytania: [27, 28, 39, 75, 95], svg: ['warstwy', { title: 'Okno i kopia po wywołaniu clear()',
      alt: 'Wyczyszczenie okna headSet usuwa elementy z oryginału, a wyczyszczenie kopii zostawia oryginał bez zmian.',
      rows: [{ name: 't', desc: 'na początku', tag: '[10, 20, 30]', tone: 'net' }, { name: 'okno.clear()', desc: 'okno = t.headSet(30)', tag: 't: [30]', tone: 'no' }, { name: 'kopia.clear()', desc: 'kopia = new TreeSet<>(t.headSet(30))', tag: 't: bez zmian', tone: 'ok' }], note: 'headSet, tailSet, subSet i descendingSet to okna.' }] },
    { plik: 'q-remis', pytania: [42, 43, 44, 46, 50, 82, 89, 90], svg: ['warstwy', { title: 'Jan 90 pkt i Ola 90 pkt: kto trafi do zbioru?',
      alt: 'Porównanie samych punktów daje 0 i drugi gracz odpada. Porównanie punktów, a potem imienia zachowuje oboje.',
      rows: [{ name: 'tylko punkty', desc: '90 i 90: wynik 0, czyli „już mam”', tag: '[Jan]', tone: 'no' }, { name: 'punkty i imię', desc: 'remis, więc decyduje Jan < Ola', tag: '[Jan, Ola]', tone: 'ok' }, { name: 'HashSet', desc: 'pyta equals(), a to różne osoby', tag: 'Jan i Ola', tone: 'net' }], note: 'Drugie add() zwraca false i nic więcej nie mówi.' }] },
    { plik: 'q-szukanie', pytania: [1, 3, 81, 93], svg: ['warstwy', { title: 'Szukanie wśród miliona elementów',
      alt: 'Lista może wymagać miliona porównań, TreeSet około 20, a HashSet zwykle jednego lub dwóch.',
      rows: [{ name: 'ArrayList', desc: 'ogląda po kolei', tag: 'do 1 000 000', tone: 'no' }, { name: 'TreeSet', desc: 'co krok odrzuca około połowy', tag: 'około 20', tone: 'ok' }, { name: 'HashSet', desc: 'zagląda do jednego kubełka', tag: '1 lub 2', tone: 'net' }], note: '1 000 000, 500 000, 250 000 i tak dalej: po 20 połowieniach zostaje jeden.' }] },
    { plik: 'q-kolizja', pytania: [67, 69], svg: ['warstwy', { title: 'Czy zmieści się spotkanie 9:30–10:30?',
      alt: 'Sąsiad przed kończy się o 10:00, czyli po początku nowego o 9:30, więc jest kolizja. Dalszych spotkań nie trzeba sprawdzać.',
      rows: [{ name: 'przed: 9:00–10:00', desc: 'koniec 10:00 jest po 9:30', tag: 'kolizja', tone: 'no' }, { name: 'po: 11:00–12:00', desc: 'początek 11:00 jest po 10:30', tag: 'nie przeszkadza', tone: 'ok' }, { name: 'dalsze', desc: 'leżą za sąsiadami', tag: 'pomijasz', tone: 'brak' }], note: 'Dwa porównania, bez względu na liczbę spotkań w kalendarzu.' }] },
    { plik: 'q-plan', pytania: [68], svg: ['warstwy', { title: 'Jak najwięcej spotkań, od najwcześniej kończonych',
      alt: 'Bierzemy 1-3, potem 3-5, odrzucamy 2-6, bo zaczyna się przed 5, i bierzemy 8-10.',
      rows: [{ name: '1–3', desc: 'kończy się pierwsze', tag: 'bierzesz', tone: 'ok' }, { name: '3–5', desc: 'zaczyna się równo z końcem 1–3', tag: 'bierzesz', tone: 'ok' }, { name: '2–6', desc: 'zaczyna się przed 5', tag: 'odpada', tone: 'no' }, { name: '8–10', desc: 'sala jest już wolna', tag: 'bierzesz', tone: 'ok' }], note: 'Kto szybko kończy, ten szybko zwalnia salę.' }] },
    { plik: 'q-ranking', pytania: [65, 66], svg: ['warstwy', { title: 'Ranking i headSet(ola)',
      alt: 'Przed Olą są Bob ze 120 i Ala z 95 punktami, więc headSet ma 2 elementy, a Ola jest trzecia.',
      rows: [{ name: 'Bob', desc: '120 pkt', tag: 'w headSet', tone: 'net' }, { name: 'Ala', desc: '95 pkt', tag: 'w headSet', tone: 'net' }, { name: 'Ola', desc: '90 pkt', tag: '2 + 1 = 3', tone: 'ok' }, { name: 'Jan', desc: '75 pkt', tag: 'za Olą', tone: 'brak' }], note: 'Miejsce to liczba osób przed tobą plus jeden.' }] },
  ],
};
