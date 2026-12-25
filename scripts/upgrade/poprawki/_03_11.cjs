// 03/11 StreamsCollectors
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
const C = 'stream.Collectors';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`toList()` zbiera wynik strumienia do listy. A gdy chcesz produkty podzielone na kategorie, średnią cenę albo imiona po przecinku? Do tego służą kolektory: gotowe sposoby zbierania z klasy `Collectors`.' },
    { naglowek: 'Czym jest Collector — i czym NIE jest', tekst: '`Collector` mówi, co zrobić z elementami na końcu strumienia: ułożyć w listę, pogrupować, policzyć, skleić w tekst. Podajesz go metodzie `collect()`.\n\nSam z siebie nic nie robi. `Collectors.toList()` to tylko instrukcja. Wykonuje ją dopiero `collect()`.' },
    { naglowek: 'Collector jako formularz na koniec taśmy produkcyjnej', nowyNaglowek: 'Collector jako pakowanie na końcu taśmy', tekst: 'Jabłka zjeżdżają z taśmy. Co z nimi zrobić, decyduje ostatnie stanowisko. Może włożyć wszystkie do jednej skrzynki, rozdzielić do skrzynek według odmiany albo tylko policzyć i zapisać wynik.' },
    { naglowek: 'Cztery rodziny Collectorów', nowyNaglowek: 'Cztery rodziny kolektorów', tekst: '- Do kolekcji: `toList`, `toSet`, `toCollection`.\n- Do mapy, jeden element pod kluczem: `toMap`.\n- Do grup: `groupingBy`, a dla podziału na dwie `partitioningBy`.\n- Do jednej wartości: `counting`, `summingInt`, `averagingInt`, `summarizingInt`, `joining`.\n\nTe z ostatniej grupy najczęściej wkłada się do środka `groupingBy`.', kod: `List<String> slowa = List.of("kot", "pies", "koń");

System.out.println(slowa.stream().collect(Collectors.joining("-")));                 // kot-pies-koń
System.out.println(slowa.stream().collect(Collectors.toMap(s -> s, String::length))); // kot=3, pies=4, koń=3
System.out.println(slowa.stream().collect(Collectors.groupingBy(String::length)));    // {3=[kot, koń], 4=[pies]}` },
    { naglowek: 'Najprostsze zbieranie: toList, toSet', tekst: '`toSet()` pomija powtórki, ale nie obiecuje kolejności. Gdy ważny jest konkretny typ kolekcji, podaj go przez `toCollection`.', kod: `List<String> imiona = List.of("Celina", "Anna", "Bartek", "Anna");

Set<String> zbior = imiona.stream().collect(Collectors.toSet());
System.out.println(zbior.size()); // 3

TreeSet<String> posortowany = imiona.stream()
        .collect(Collectors.toCollection(TreeSet::new));
System.out.println(posortowany); // [Anna, Bartek, Celina]` },
    { naglowek: 'Praktyczny przypadek: grupowanie i zliczanie', nowyNaglowek: 'Grupowanie i zliczanie', tekst: '`groupingBy` dostaje pytanie, które zadaje każdemu elementowi. Odpowiedź staje się kluczem mapy. Drugi argument mówi, co zrobić z każdą grupą. Bez niego powstają listy.', kod: `List<String> slowa = List.of("kot", "kura", "pies", "kaczka", "koń");

Map<Character, List<String>> grupy = slowa.stream()
        .collect(Collectors.groupingBy(s -> s.charAt(0)));
System.out.println(grupy); // {p=[pies], k=[kot, kura, kaczka, koń]}

Map<Character, Long> ile = slowa.stream()
        .collect(Collectors.groupingBy(s -> s.charAt(0), Collectors.counting()));
System.out.println(ile); // {p=1, k=4}` },
    { naglowek: 'Co dzieje się przy groupingBy(classifier, downstream)', nowyNaglowek: 'Co po kolei robi groupingBy', tekst: '1. Bierze element i zadaje mu pytanie, np. „jaka pierwsza litera?”.\n2. Odpowiedź to klucz. Nie ma jeszcze takiej grupy? Zakłada nową.\n3. Element trafia do kolektora tej grupy: do listy, licznika albo sumy.\n4. Na końcu oddaje mapę: klucz i wynik każdej grupy.\n\nWszystko w jednym przejściu. Grupy, do których nic nie wpadło, w ogóle nie powstają.', grafika: { plik: 'grupy', svg: ['warstwy', {
      title: 'kot, kura, pies, koń według pierwszej litery',
      alt: 'Grupa k zawiera kot, kura i koń, a grupa p zawiera pies. counting daje 3 i 1, joining sklejone napisy.',
      rows: [{ name: 'bez niczego', desc: 'k=[kot, kura, koń], p=[pies]', tag: 'listy', tone: 'net' }, { name: 'counting()', desc: 'k=3, p=1', tag: 'liczby', tone: 'host' }, { name: 'joining("+")', desc: 'k=kot+kura+koń, p=pies', tag: 'napisy', tone: 'vio' }],
      note: 'Grupy są te same. Drugi argument zmienia tylko to, co jest w środku.' }] } },
    { naglowek: 'toMap wymaga funkcji łączącej przy możliwych duplikatach kluczy', nowyNaglowek: 'toMap: co, gdy klucz się powtórzy', tekst: '`toMap(klucz, wartość)` zakłada, że klucze się nie powtarzają. Gdy się powtórzą, rzuca `IllegalStateException`. Jeśli powtórki są możliwe, podaj trzeci argument: jak z dwóch wartości zrobić jedną.', grafika: { plik: 'tomap', svg: ['warstwy', {
      title: 'kot i koń: ten sam klucz 3',
      alt: 'Bez trzeciego argumentu toMap rzuca wyjątek, z pierwszą wartością zostaje kot, z drugą koń, a przy sklejaniu kot i koń.',
      rows: [{ name: 'brak argumentu', desc: 'dwie wartości pod jednym kluczem', tag: 'wyjątek', tone: 'no' }, { name: '(a, b) -> a', desc: 'zostaje pierwsza', tag: '3=kot', tone: 'ok' }, { name: '(a, b) -> b', desc: 'zostaje ostatnia', tag: '3=koń', tone: 'ok' }, { name: 'a + "," + b', desc: 'obie sklejone', tag: '3=kot,koń', tone: 'ok' }],
      note: 'Chcesz zachować wszystkie? Lepszy będzie groupingBy.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Sprzedaż według kategorii, średnia ocena produktu.\n- Klienci pod swoim numerem ID, żeby szybko ich znaleźć.\n- Zamówienia podzielone na opłacone i nieopłacone.\n- Lista nazwisk w jednym zdaniu, po przecinku.' },
    { naglowek: 'Pułapka: toMap bez mergeFunction przy zduplikowanych kluczach', nowyNaglowek: 'Pułapka: powtórzony klucz w toMap', tekst: 'Błąd lubi się chować. Na danych testowych klucze są różne i wszystko działa. U klienta trafiają się dwie osoby o tym samym nazwisku i program się zatrzymuje.' },
    { naglowek: 'toMap bez mergeFunction przy kolidujących kluczach', nowyNaglowek: 'Dwa słowa o tej samej długości', tekst: 'Oba słowa mają 3 litery, więc oba chcą klucz 3.', kod: `List<String> slowa = List.of("kot", "koń");
Map<Integer, String> poDlugosci = slowa.stream()
        .collect(Collectors.toMap(String::length, s -> s)); // IllegalStateException: Duplicate key 3` },
    { naglowek: 'Naprawa: trzeci argument toMap łączy kolidujące wartości', nowyNaglowek: 'Naprawa: połącz albo pogrupuj', tekst: 'Trzeci argument rozstrzyga spór. Jeśli chcesz mieć osobno wszystkie elementy, użyj `groupingBy`.', kod: `List<String> slowa = List.of("kot", "koń");

Map<Integer, String> sklejone = slowa.stream()
        .collect(Collectors.toMap(String::length, s -> s, (a, b) -> a + ", " + b));
System.out.println(sklejone); // {3=kot, koń}

Map<Integer, List<String>> grupy = slowa.stream()
        .collect(Collectors.groupingBy(String::length));
System.out.println(grupy.get(3)); // [kot, koń]` },
    { naglowek: 'Kiedy który Collector', nowyNaglowek: 'Kiedy który kolektor', tekst: '- Sama lista: wystarczy `toList()` strumienia.\n- Pod kluczem jeden element: `toMap`.\n- Pod kluczem wiele elementów: `groupingBy`.\n- Podział tak lub nie: `partitioningBy`. Zawsze daje obie grupy, nawet pustą.\n- Jeden wynik dla całości: krócej będzie `count()`, `sum()` albo `max()`. Ich odpowiedniki z `Collectors` przydają się wewnątrz grup.' },
    { naglowek: 'Katalog metod: Collectors', tekst: 'Do kolekcji:\n- `toList()`, `toSet()`,\n- `toCollection(TreeSet::new)`: sam wybierasz klasę,\n- `toUnmodifiableList()`: nie da się zmienić.\n\nDo mapy:\n- `toMap(klucz, wartość)`,\n- `toMap(klucz, wartość, łączenie)`,\n- `toMap(klucz, wartość, łączenie, TreeMap::new)`.\n\nGrupy:\n- `groupingBy(klucz)`: mapa list,\n- `groupingBy(klucz, kolektor)`: mapa wyników,\n- `groupingBy(klucz, TreeMap::new, kolektor)`: z wyborem mapy,\n- `partitioningBy(warunek)` i `partitioningBy(warunek, kolektor)`.\n\nDo środka grup:\n- `counting()`: wynik `Long`,\n- `summingInt(f)`, `averagingInt(f)`: średnia to zawsze `Double`,\n- `summarizingInt(f)`: min, max, suma, średnia i liczba naraz,\n- `maxBy(komparator)`, `minBy(komparator)`: wynik w `Optional`,\n- `mapping(f, kolektor)`: najpierw zamień, potem zbieraj,\n- `filtering(warunek, kolektor)`: zbieraj tylko pasujące.\n\nTekst:\n- `joining()`, `joining(", ")`, `joining(", ", "[", "]")`. Działa tylko na napisach.\n\nWłasny kolektor zbudujesz przez `Collector.of(...)`.', kod: `List<String> produkty = List.of("chleb", "ser", "masło", "mleko");

System.out.println(produkty.stream().collect(Collectors.joining(", ", "[", "]"))); // [chleb, ser, masło, mleko]

IntSummaryStatistics s = produkty.stream().collect(Collectors.summarizingInt(String::length));
System.out.println(s.getMin() + " " + s.getMax() + " " + s.getAverage()); // 3 5 4.5

Map<Boolean, List<String>> podzial = produkty.stream()
        .collect(Collectors.partitioningBy(p -> p.length() > 4));
System.out.println(podzial); // {false=[ser], true=[chleb, masło, mleko]}

Map<Integer, List<String>> skroty = produkty.stream()
        .collect(Collectors.groupingBy(String::length,
                Collectors.mapping(p -> p.substring(0, 2), Collectors.toList())));
System.out.println(skroty); // {3=[se], 5=[ch, ma, ml]}` },
    { naglowek: 'Podsumowanie', tekst: 'Kolektor mówi, jak spakować wynik strumienia. `toMap` daje jeden element pod kluczem i nie znosi powtórek bez trzeciego argumentu. `groupingBy` tworzy grupy, a jego drugi argument decyduje, co z nich zostanie. `partitioningBy` dzieli na dwie. `joining` skleja napisy.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Beata"}. Zostaw imiona na A i zbierz je przez collect(Collectors.toList()).', hint: 'Kolektor podajesz jako argument metody collect().', solution: imp('List', C) + `public static void main(String[] args) {
    List<String> result = List.of("Anna", "Bartek", "Celina", "Adam", "Beata").stream()
        .filter(n -> n.startsWith("A"))
        .collect(Collectors.toList());
    System.out.println(result); // [Anna, Adam]
}` },
    2: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Anna","Beata"}. Zbierz imiona do zbioru i wypisz jego rozmiar.', hint: 'Zbiór pomija powtórki, więc Anna będzie raz.', solution: imp('List', 'Set', C) + `public static void main(String[] args) {
    Set<String> unique = List.of("Anna", "Bartek", "Celina", "Adam", "Anna", "Beata").stream()
        .collect(Collectors.toSet());
    System.out.println(unique.size()); // 5
}` },
    3: { prompt: 'Lista {1,2,3}. Zbierz ją przez Collectors.toUnmodifiableList() i spróbuj dodać 4. Złap wyjątek i wypisz komunikat.', hint: 'add() na takiej liście rzuca UnsupportedOperationException.', solution: imp('List', C) + `public static void main(String[] args) {
    List<Integer> fixed = List.of(1, 2, 3).stream().collect(Collectors.toUnmodifiableList());
    try {
        fixed.add(4);
    } catch (UnsupportedOperationException e) {
        System.out.println("Tej listy nie można zmieniać");
    }
    System.out.println(fixed); // [1, 2, 3]
}` },
    4: { prompt: 'Lista {"Anna","Bartek","Celina"}. Sklej imiona przez joining() bez argumentów.', hint: 'Bez argumentów między napisami nie ma nic.', solution: imp('List', C) + `public static void main(String[] args) {
    System.out.println(List.of("Anna", "Bartek", "Celina").stream().collect(Collectors.joining())); // AnnaBartekCelina
}` },
    5: { prompt: 'Lista {"Anna","Bartek","Celina"}. Sklej imiona, rozdzielając je przecinkiem i spacją.', hint: 'joining(", ") wstawia napis tylko pomiędzy, więc na końcu przecinka nie będzie.', solution: imp('List', C) + `public static void main(String[] args) {
    System.out.println(List.of("Anna", "Bartek", "Celina").stream().collect(Collectors.joining(", "))); // Anna, Bartek, Celina
}` },
    6: { prompt: 'Lista {"Anna","Bartek","Celina"}. Zrób z niej napis "Goście: Anna, Bartek, Celina." jednym kolektorem. Co wyjdzie dla pustej listy?', hint: 'joining przyjmuje trzy argumenty: co pomiędzy, co przed całością, co po całości.', solution: imp('List', C) + `static String guests(List<String> names) {
    return names.stream().collect(Collectors.joining(", ", "Goście: ", "."));
}

public static void main(String[] args) {
    System.out.println(guests(List.of("Anna", "Bartek", "Celina"))); // Goście: Anna, Bartek, Celina.
    System.out.println(guests(List.of()));                           // Goście: .
}` },
    7: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Beata"}. Policz imiona dłuższe niż 4 litery: raz przez collect(Collectors.counting()), raz przez count().', hint: 'Dla całego strumienia count() jest krótsze. counting() przyda się w grupach.', solution: imp('List', C) + `public static void main(String[] args) {
    List<String> names = List.of("Anna", "Bartek", "Celina", "Adam", "Beata");
    long a = names.stream().filter(n -> n.length() > 4).collect(Collectors.counting());
    long b = names.stream().filter(n -> n.length() > 4).count();
    System.out.println(a + " " + b); // 3 3
}` },
    8: { prompt: 'Lista {"Anna","Bartek","Celina","Adam"}. Policz łączną liczbę liter przez Collectors.summingInt.', hint: 'summingInt(String::length) najpierw zamienia imię na długość, potem dodaje.', solution: imp('List', C) + `public static void main(String[] args) {
    int total = List.of("Anna", "Bartek", "Celina", "Adam").stream()
        .collect(Collectors.summingInt(String::length));
    System.out.println(total); // 4 + 6 + 6 + 4 = 20
}` },
    9: { prompt: 'Lista {"Anna","Bartek","Celina","Adam"}. Policz średnią długość imienia przez Collectors.averagingInt.', hint: 'Wynik ma typ Double, nawet gdy wychodzi równo.', solution: imp('List', C) + `public static void main(String[] args) {
    double average = List.of("Anna", "Bartek", "Celina", "Adam").stream()
        .collect(Collectors.averagingInt(String::length));
    System.out.println(average); // 5.0
}` },
    10: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Beata"}. Jednym kolektorem zbierz najmniejszą, największą i średnią długość oraz sumę. Wypisz je.', hint: 'summarizingInt zwraca IntSummaryStatistics z metodami getMin(), getMax(), getAverage() i getSum().', solution: imp('IntSummaryStatistics', 'List', C) + `public static void main(String[] args) {
    IntSummaryStatistics stats = List.of("Anna", "Bartek", "Celina", "Adam", "Beata").stream()
        .collect(Collectors.summarizingInt(String::length));
    System.out.println(stats.getMin() + " " + stats.getMax()); // 4 6
    System.out.println(stats.getAverage() + " " + stats.getSum()); // 5.0 25
}` },
    11: { prompt: 'Lista {"Anna","Bartek","Celina"}. Zbuduj przez toMap mapę imię -> długość.', hint: 'Pierwszy argument robi z elementu klucz, drugi wartość.', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    Map<String, Integer> lengths = List.of("Anna", "Bartek", "Celina").stream()
        .collect(Collectors.toMap(n -> n, String::length));
    System.out.println(lengths); // Anna=4, Bartek=6, Celina=6
}` },
    12: { prompt: 'Lista {"Anna","Bartek","Celina","Adam"}. Zbuduj mapę długość -> imiona sklejone przecinkiem. Sprawdź też, co się stanie bez trzeciego argumentu toMap.', hint: 'Trzeci argument: (a, b) -> a + ", " + b. Bez niego poleci IllegalStateException.', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    List<String> names = List.of("Anna", "Bartek", "Celina", "Adam");
    Map<Integer, String> byLength = names.stream()
        .collect(Collectors.toMap(String::length, n -> n, (a, b) -> a + ", " + b));
    System.out.println(byLength); // {4=Anna, Adam, 6=Bartek, Celina}
    try {
        names.stream().collect(Collectors.toMap(String::length, n -> n));
    } catch (IllegalStateException e) {
        System.out.println("Powtórzony klucz");
    }
}` },
    13: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Beata"}. Pogrupuj imiona według długości.', hint: 'groupingBy z jednym argumentem zbiera każdą grupę do listy.', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    Map<Integer, List<String>> byLength = List.of("Anna", "Bartek", "Celina", "Adam", "Beata").stream()
        .collect(Collectors.groupingBy(String::length));
    System.out.println(byLength); // {4=[Anna, Adam], 5=[Beata], 6=[Bartek, Celina]}
}` },
    14: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Beata"}. Policz, ile imion ma każdą długość.', hint: 'Drugi argument groupingBy mówi, co zrobić z grupą. Tutaj Collectors.counting().', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    Map<Integer, Long> counts = List.of("Anna", "Bartek", "Celina", "Adam", "Beata").stream()
        .collect(Collectors.groupingBy(String::length, Collectors.counting()));
    System.out.println(counts); // {4=2, 5=1, 6=2}
}` },
    15: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Beata"}. Pogrupuj imiona po pierwszej literze, a każdą grupę sklej w jeden napis.', hint: 'Drugim argumentem może być dowolny kolektor, także joining(", ").', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    Map<Character, String> byLetter = List.of("Anna", "Bartek", "Celina", "Adam", "Beata").stream()
        .collect(Collectors.groupingBy(n -> n.charAt(0), Collectors.joining(", ")));
    System.out.println(byLetter); // {A=Anna, Adam, B=Bartek, Beata, C=Celina}
}` },
    16: { prompt: 'Podziel liczby od 1 do 10 na parzyste i nieparzyste przez partitioningBy. Wypisz obie grupy.', hint: 'Wynik to mapa z kluczami true i false.', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    Map<Boolean, List<Integer>> parts = List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10).stream()
        .collect(Collectors.partitioningBy(n -> n % 2 == 0));
    System.out.println("Parzyste: " + parts.get(true));     // [2, 4, 6, 8, 10]
    System.out.println("Nieparzyste: " + parts.get(false)); // [1, 3, 5, 7, 9]
}` },
    17: { prompt: 'Lista {2,4,6}. Policz przez partitioningBy, ile jest liczb parzystych i nieparzystych. Zrób to samo przez groupingBy i porównaj wyniki.', hint: 'partitioningBy zawsze oddaje obie grupy, a groupingBy tylko te, do których coś trafiło.', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    List<Integer> numbers = List.of(2, 4, 6);
    Map<Boolean, Long> parts = numbers.stream()
        .collect(Collectors.partitioningBy(n -> n % 2 == 0, Collectors.counting()));
    Map<Boolean, Long> groups = numbers.stream()
        .collect(Collectors.groupingBy(n -> n % 2 == 0, Collectors.counting()));
    System.out.println(parts);  // {false=0, true=3}
    System.out.println(groups); // {true=3}
}` },
    18: { prompt: 'Lista {"Anna","Adam","Bartek","Beata","Celina","Cyryl"}. Pogrupuj po pierwszej literze, a wewnątrz grup po długości.', hint: 'Drugim argumentem groupingBy może być drugi groupingBy.', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    Map<Character, Map<Integer, List<String>>> nested =
        List.of("Anna", "Adam", "Bartek", "Beata", "Celina", "Cyryl").stream()
            .collect(Collectors.groupingBy(n -> n.charAt(0), Collectors.groupingBy(String::length)));
    System.out.println(nested); // {A={4=[Anna, Adam]}, B={5=[Beata], 6=[Bartek]}, C={5=[Cyryl], 6=[Celina]}}
}` },
    19: { prompt: 'Lista {"Celina","Anna","Bartek","Adam"}. Zbuduj mapę imię -> długość, w której klucze są ułożone alfabetycznie.', hint: 'Czwarty argument toMap wybiera rodzaj mapy: TreeMap::new. Trzeci jest wtedy obowiązkowy.', solution: imp('List', 'Map', 'TreeMap', C) + `public static void main(String[] args) {
    Map<String, Integer> sorted = List.of("Celina", "Anna", "Bartek", "Adam").stream()
        .collect(Collectors.toMap(n -> n, String::length, (a, b) -> a, TreeMap::new));
    System.out.println(sorted); // {Adam=4, Anna=4, Bartek=6, Celina=6}
}` },
    20: { prompt: 'Lista {"Anna","Adam","Bartek","Beata","Celina"}. Pogrupuj po pierwszej literze, ale do grup wkładaj długości zamiast imion.', hint: 'mapping(String::length, toList()) zamienia element, zanim trafi on do listy grupy.', solution: imp('List', 'Map', C) + `public static void main(String[] args) {
    Map<Character, List<Integer>> lengths = List.of("Anna", "Adam", "Bartek", "Beata", "Celina").stream()
        .collect(Collectors.groupingBy(n -> n.charAt(0), Collectors.mapping(String::length, Collectors.toList())));
    System.out.println(lengths); // {A=[4, 4], B=[6, 5], C=[6]}
}` },
    21: { prompt: 'Rekord Employee(name, department, salary) i 6 osób z 3 działów. Policz średnią pensję w każdym dziale.', hint: 'groupingBy po dziale, a w środku averagingDouble.', solution: imp('List', 'Map', C) + `record Employee(String name, String department, double salary) { }

public static void main(String[] args) {
    List<Employee> employees = List.of(
        new Employee("Ewa", "IT", 8000), new Employee("Adam", "HR", 6000),
        new Employee("Beata", "IT", 9500), new Employee("Cezary", "Sprzedaż", 7000),
        new Employee("Dawid", "HR", 6500), new Employee("Franek", "Sprzedaż", 7800));
    Map<String, Double> averages = employees.stream()
        .collect(Collectors.groupingBy(Employee::department, Collectors.averagingDouble(Employee::salary)));
    System.out.println(averages); // HR=6250.0, IT=8750.0, Sprzedaż=7400.0
}` },
    22: { prompt: 'Rekord Employee(name, department, salary) i 6 osób z 3 działów. Znajdź najlepiej opłacaną osobę w każdym dziale.', hint: 'maxBy daje w grupach Optional. Wygodniej: toMap z trzecim argumentem, który zostawia tę z wyższą pensją.', solution: imp('Comparator', 'List', 'Map', 'function.BinaryOperator', C) + `record Employee(String name, String department, double salary) { }

public static void main(String[] args) {
    List<Employee> employees = List.of(
        new Employee("Ewa", "IT", 8000), new Employee("Adam", "HR", 6000),
        new Employee("Beata", "IT", 9500), new Employee("Cezary", "Sprzedaż", 7000),
        new Employee("Dawid", "HR", 6500), new Employee("Franek", "Sprzedaż", 7800));
    Comparator<Employee> bySalary = Comparator.comparingDouble(Employee::salary);

    employees.stream()
        .collect(Collectors.groupingBy(Employee::department, Collectors.maxBy(bySalary)))
        .forEach((dept, top) -> System.out.println(dept + ": " + top.map(Employee::name).orElse("brak")));

    Map<String, Employee> best = employees.stream()
        .collect(Collectors.toMap(Employee::department, e -> e, BinaryOperator.maxBy(bySalary)));
    System.out.println(best.get("IT").name()); // Beata, tym razem bez Optional
}` },
    23: { prompt: 'Rekord Student(name, grade) i 6 osób z wynikami 0–100. Podziel na tych, którzy zdali (od 50), i pozostałych. Dla obu grup policz średnią.', hint: 'partitioningBy z averagingInt w środku. Dla pustej grupy średnia to 0.0.', solution: imp('List', 'Map', C) + `record Student(String name, int grade) { }

public static void main(String[] args) {
    List<Student> students = List.of(new Student("Ewa", 85), new Student("Adam", 40), new Student("Beata", 62),
        new Student("Cezary", 30), new Student("Dawid", 93), new Student("Franek", 50));
    Map<Boolean, Double> averages = students.stream()
        .collect(Collectors.partitioningBy(s -> s.grade() >= 50, Collectors.averagingInt(Student::grade)));
    System.out.println("Zdali: " + averages.get(true));      // 72.5
    System.out.println("Nie zdali: " + averages.get(false)); // 35.0
}` },
    24: { prompt: 'Rekord Order(customer, total) i 8 zamówień od 3 klientów. Zsumuj zamówienia każdego klienta i wypisz ranking od największej sumy.', hint: 'Mapa nie sortuje po wartościach. Zrób strumień z entrySet() i posortuj wpisy.', solution: imp('Comparator', 'List', 'Map', C) + `record Order(String customer, double total) { }

public static void main(String[] args) {
    List<Order> orders = List.of(
        new Order("Kowalski", 150), new Order("Nowak", 300), new Order("Kowalski", 200),
        new Order("Wiśniewska", 90), new Order("Nowak", 120), new Order("Kowalski", 80),
        new Order("Wiśniewska", 400), new Order("Nowak", 60));
    Map<String, Double> sums = orders.stream()
        .collect(Collectors.groupingBy(Order::customer, Collectors.summingDouble(Order::total)));
    sums.entrySet().stream()
        .sorted(Map.Entry.comparingByValue(Comparator.reverseOrder()))
        .forEach(e -> System.out.println(e.getKey() + ": " + e.getValue())); // Wiśniewska 490, Nowak 480, Kowalski 430
}` },
    25: { prompt: 'Lista {"eat","tea","tan","ate","nat","bat"}. Pogrupuj anagramy przez groupingBy. Kluczem niech będą posortowane litery słowa.', hint: 'Klucz policz w osobnej metodzie: toCharArray(), Arrays.sort(), new String(...).', solution: imp('Arrays', 'List', 'Map', C) + `static String sortedLetters(String word) {
    char[] letters = word.toCharArray();
    Arrays.sort(letters);
    return new String(letters);
}

public static void main(String[] args) {
    Map<String, List<String>> anagrams = List.of("eat", "tea", "tan", "ate", "nat", "bat").stream()
        .collect(Collectors.groupingBy(w -> sortedLetters(w)));
    System.out.println(anagrams); // aet=[eat, tea, ate], ant=[tan, nat], abt=[bat]
}` },
    26: { prompt: 'Rekord Product(name, category, subcategory) i 7 produktów. Zbuduj raport: kategoria -> podkategoria -> liczba produktów.', hint: 'groupingBy w groupingBy, a w samym środku counting(). TreeMap::new ułoży kategorie alfabetycznie.', solution: imp('List', 'Map', 'TreeMap', C) + `record Product(String name, String category, String subcategory) { }

public static void main(String[] args) {
    List<Product> products = List.of(
        new Product("Laptop", "Elektronika", "Komputery"), new Product("Mysz", "Elektronika", "Akcesoria"),
        new Product("Monitor", "Elektronika", "Komputery"), new Product("Krzesło", "Meble", "Biuro"),
        new Product("Biurko", "Meble", "Biuro"), new Product("Klawiatura", "Elektronika", "Akcesoria"),
        new Product("Lampa", "Meble", "Oświetlenie"));
    Map<String, Map<String, Long>> report = products.stream()
        .collect(Collectors.groupingBy(Product::category, TreeMap::new,
            Collectors.groupingBy(Product::subcategory, TreeMap::new, Collectors.counting())));
    System.out.println(report); // {Elektronika={Akcesoria=2, Komputery=2}, Meble={Biuro=2, Oświetlenie=1}}
}` },
    27: { prompt: 'Tekst "ala ma kota kot ma ale ala lubi kota kota ma ala kota". Podaj 3 najczęstsze słowa z liczbą wystąpień. Przy remisie decyduje alfabet.', hint: 'Policz przez groupingBy i counting(), a potem posortuj wpisy: po wartości malejąco, dalej po kluczu.', solution: imp('Arrays', 'Comparator', 'Map', C) + `public static void main(String[] args) {
    String text = "ala ma kota kot ma ale ala lubi kota kota ma ala kota";
    Map<String, Long> counts = Arrays.stream(text.split(" "))
        .collect(Collectors.groupingBy(w -> w, Collectors.counting()));
    counts.entrySet().stream()
        .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder())
            .thenComparing(Map.Entry.comparingByKey()))
        .limit(3)
        .forEach(e -> System.out.println(e.getKey() + ": " + e.getValue())); // kota: 4, ala: 3, ma: 3
}` },
    28: { prompt: 'Napisz własny kolektor przez Collector.of, który z liczb {4,8,15} robi napis "1:4, 2:8, 3:15". Użyj go dwa razy i sprawdź, że numeracja za każdym razem zaczyna się od 1.', hint: 'Zbieraj do listy, a numery dopisz w ostatnim kroku. Licznik trzymany poza kolektorem nie wróciłby do 1.', solution: imp('ArrayList', 'List', 'stream.Collector', C, 'stream.IntStream') + `static Collector<Integer, List<Integer>, String> numbered() {
    return Collector.of(
        ArrayList::new,                                     // pusty pojemnik
        List::add,                                          // dołóż element
        (a, b) -> { a.addAll(b); return a; },               // połącz dwa pojemniki (praca równoległa)
        list -> IntStream.range(0, list.size())             // zamień na wynik
            .mapToObj(i -> (i + 1) + ":" + list.get(i))
            .collect(Collectors.joining(", ")));
}

public static void main(String[] args) {
    List<Integer> numbers = List.of(4, 8, 15);
    Collector<Integer, List<Integer>, String> collector = numbered();
    System.out.println(numbers.stream().collect(collector)); // 1:4, 2:8, 3:15
    System.out.println(numbers.stream().collect(collector)); // 1:4, 2:8, 3:15
}` },
    29: { prompt: 'Rekord Item(name, category, price) i 7 produktów w 3 kategoriach. Dla każdej kategorii wypisz najniższą, najwyższą i średnią cenę, używając jednego collect().', hint: 'W środku groupingBy daj summarizingDouble(Item::price).', solution: imp('DoubleSummaryStatistics', 'List', 'Map', 'TreeMap', C) + `record Item(String name, String category, double price) { }

public static void main(String[] args) {
    List<Item> items = List.of(
        new Item("Telefon", "Elektronika", 1200), new Item("Słuchawki", "Elektronika", 400),
        new Item("Atlas", "Książki", 60), new Item("Powieść", "Książki", 30), new Item("Komiks", "Książki", 45),
        new Item("Koszula", "Odzież", 150), new Item("Sweter", "Odzież", 200));
    Map<String, DoubleSummaryStatistics> stats = items.stream()
        .collect(Collectors.groupingBy(Item::category, TreeMap::new, Collectors.summarizingDouble(Item::price)));
    stats.forEach((category, s) ->
        System.out.println(category + ": " + s.getMin() + " " + s.getMax() + " " + s.getAverage()));
    // Elektronika: 400.0 1200.0 800.0, Książki: 30.0 60.0 45.0, Odzież: 150.0 200.0 175.0
}` },
    30: { prompt: 'Rekord Transaction(category, amount) i 8 transakcji. Zbuduj raport: kategoria -> kwoty powyżej 100 i pozostałe. Wypisz go. Kategorie ułóż alfabetycznie.', hint: 'groupingBy, w środku partitioningBy, a w nim mapping, żeby zostały same kwoty.', solution: imp('List', 'Map', 'TreeMap', C) + `record Transaction(String category, int amount) { }

public static void main(String[] args) {
    List<Transaction> transactions = List.of(
        new Transaction("Jedzenie", 50), new Transaction("Jedzenie", 150), new Transaction("Transport", 30),
        new Transaction("Jedzenie", 200), new Transaction("Rozrywka", 120), new Transaction("Transport", 80),
        new Transaction("Rozrywka", 40), new Transaction("Jedzenie", 100));
    Map<String, Map<Boolean, List<Integer>>> report = transactions.stream()
        .collect(Collectors.groupingBy(Transaction::category, TreeMap::new,
            Collectors.partitioningBy(t -> t.amount() > 100,
                Collectors.mapping(Transaction::amount, Collectors.toList()))));
    report.forEach((category, parts) -> System.out.println(
        category + ": powyżej 100 " + parts.get(true) + ", pozostałe " + parts.get(false)));
    // Jedzenie: [150, 200] i [50, 100], Rozrywka: [120] i [40], Transport: [] i [30, 80]
}` },
  },
  quiz: {
    1: Q('B', 'Do czego służą metody klasy Collectors?', ['Do sortowania list', 'Do zbierania wyniku', 'Do tworzenia strumieni', 'Do łączenia z bazą'], 'Kończą pracę strumienia: lista, mapa, grupy, suma albo napis.'),
    2: Q('C', 'Która metoda strumienia przyjmuje kolektor?', ['map()', 'filter()', 'collect()', 'forEach()'], 'Kolektor to instrukcja, a collect() ją wykonuje. Sam Collectors.toList() niczego nie zbierze.'),
    3: Q('A', 'Co powstanie z imiona.stream().collect(Collectors.toList())?', ['Nowa lista', 'Ten sam obiekt imiona', 'Strumień', 'Zbiór'], 'Oryginał zostaje nietknięty. Zwykle da się do niej dodawać, choć dokumentacja tego nie obiecuje.'),
    4: Q('C', 'Lista ma 10 adresów, w tym 3 powtórzone. Ile zostanie po toSet()?', ['10', '3', '7', '13'], 'Zbiór pomija elementy równe tym, które już ma. Kolejności nie zachowa.'),
    5: Q('C', 'Metoda oddaje listę na zewnątrz i nikt nie powinien jej zmieniać. Jaki kolektor?', ['toList()', 'toSet()', 'toUnmodifiableList()', 'joining()'], 'Próba add() skończy się wyjątkiem. Podobnie działa krótkie toList() samego strumienia.'),
    6: Q('C', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'Lista z s.toList() przyjmuje null, ale nie da się do niej dodać. toUnmodifiableList() nie przyjmuje nawet null.', M('', 'boolean zmienna = true;\ntry {\n    Stream.of("a").toList().add("b");\n} catch (UnsupportedOperationException e) {\n    zmienna = false;\n}\nboolean przyjmujeNull = Stream.of("a", null).toList().contains(null);\nSystem.out.println(zmienna + " " + przyjmujeNull);')),
    7: Q('B', 'Map<String, ???> z groupingBy(..., Collectors.counting()). Jaki typ ma wartość?', ['Integer', 'Long', 'int', 'Double'], 'Tak jak count(), które zwraca long. Przypisanie do Map<String, Integer> się nie skompiluje.'),
    8: Q('C', 'Kiedy counting() ma przewagę nad count()?', ['Zawsze, jest szybsze', 'Przy pustej liście', 'Gdy liczysz w każdej grupie osobno', 'Gdy liczysz napisy'], 'count() daje jedną liczbę dla całego strumienia. counting() da się włożyć do groupingBy.'),
    9: Q('B', 'Co wypisze:', ['3', '7', '34', '[3, 4]'], 'Każde słowo zamienia się na długość, a długości są dodawane: 3 + 4.', M('', 'System.out.println(Stream.of("kot", "pies").collect(Collectors.summingInt(String::length)));')),
    10: Q('D', 'Oceny 4 i 5 są typu int. Co da averagingInt?', ['4', '5', '9', '4.5'], 'Średnia zawsze jest typu Double, więc niczego nie ucina.'),
    11: Q('D', 'Chcesz naraz najniższą, najwyższą i średnią cenę. Jaki kolektor?', ['averagingInt()', 'maxBy()', 'counting()', 'summarizingInt()'], 'Zwraca jeden obiekt ze wszystkimi wynikami i przechodzi po danych tylko raz.'),
    12: Q('A', 'Masz IntSummaryStatistics s. Jak odczytać największą wartość?', ['s.getMax()', 's.max', 's.get("max")', 's.maxBy()'], 'Podobnie getMin(), getSum(), getAverage() i getCount().'),
    13: Q('D', 'summarizingInt() dla pustej listy. Co zwróci getMin()?', ['0', 'null', 'Wyjątek', 'Integer.MAX_VALUE'], 'Od tej wartości zaczyna się szukanie najmniejszej. Sprawdź najpierw getCount(), bo inaczej pokażesz bzdurę.'),
    14: Q('B', 'Mapa numer → klient z listy klientów. Co podasz do toMap?', ['Tylko klucz', 'Jak zrobić klucz i jak wartość', 'Pustą mapę', 'Komparator'], 'toMap(Klient::numer, k -> k). Drugi argument oddaje całego klienta.'),
    15: Q('D', 'Co wypisze:', ['{3=kot}', '{3=koń}', '{3=[kot, koń]}', 'Powtórka'], 'Dwa słowa chcą klucza 3, a toMap bez trzeciego argumentu nie zgaduje, które zostawić.', M('', 'try {\n    System.out.println(Stream.of("kot", "koń").collect(Collectors.toMap(String::length, s -> s)));\n} catch (IllegalStateException e) {\n    System.out.println("Powtórka");\n}')),
    16: Q('D', 'Przy powtórzonym kluczu w toMap ma zostać nowsza wartość. Co dopiszesz?', ['TreeMap::new', '(a, b) -> a', 'distinct()', '(a, b) -> b'], 'a to wartość, która już jest w mapie, b to nowa.'),
    17: Q('C', 'Co wypisze:', ['{1=a, 2=bb}', '{1=c, 2=bb}', '{1=a+c, 2=bb}', '{1=ac, 2=bb}'], 'Klucz 1 powtórzył się, więc obie wartości połączyła podana funkcja.', M('', 'System.out.println(Stream.of("a", "bb", "c")\n        .collect(Collectors.toMap(String::length, s -> s, (x, y) -> x + "+" + y)));')),
    18: Q('B', 'Do czego służy czwarty argument toMap?', ['Do sortowania wartości', 'Do wyboru rodzaju mapy', 'Do liczenia powtórek', 'Do odrzucania null'], 'Np. LinkedHashMap::new, gdy ma zostać kolejność strumienia.'),
    19: Q('A', 'Wynik toMap ma mieć klucze alfabetycznie. Co podasz na końcu?', ['TreeMap::new', 'HashMap::new', 'sorted()', 'ArrayList::new'], 'Samo sorted() w strumieniu nie pomoże, bo HashMap i tak rozrzuci klucze.'),
    20: Q('D', 'toMap(Klient::numer, Klient::telefon), a jeden klient ma telefon równy null. Co się stanie?', ['Wpis z null', 'Klient zostanie pominięty', 'Pusty napis', 'NullPointerException'], 'toMap nie przyjmuje wartości null, choć sama HashMap by ją przyjęła. Odfiltruj takich klientów albo wstaw „brak”.'),
    21: Q('D', 'groupingBy(Produkt::kategoria) bez drugiego argumentu. Co jest pod kluczem?', ['Pierwszy produkt', 'Liczba produktów', 'Zbiór produktów', 'Lista produktów'], 'To ustawienie domyślne. Chcesz liczbę? Dopisz counting().'),
    22: Q('B', 'Za co odpowiada drugi argument groupingBy?', ['Za klucz', 'Za zawartość grup', 'Za kolejność grup', 'Za liczbę grup'], 'Zamiast listy możesz dostać liczbę, sumę, średnią, napis, a nawet kolejną mapę.'),
    23: Q('A', 'Co wypisze:', ['{3=2, 4=1}', '{3=[kot, koń], 4=[pies]}', '{2=3, 1=4}', '{kot=3, pies=4}'], 'Kluczem jest długość, a wartością liczba słów o tej długości.', M('', 'System.out.println(Stream.of("kot", "pies", "koń")\n        .collect(Collectors.groupingBy(String::length, Collectors.counting())));')),
    24: Q('B', 'Czy kluczem grupy może być coś policzonego, np. rok z daty zamówienia?', ['Nie, tylko pole obiektu', 'Tak, cokolwiek policzysz', 'Tylko napis', 'Tylko liczba'], 'Podajesz zwykłą funkcję: z -> z.data().getYear(). Klucz powinien mieć equals() i hashCode().'),
    25: Q('B', 'Jak pogrupować klientów po kraju, a w kraju po mieście?', ['Dwa razy collect()', 'groupingBy(kraj, groupingBy(miasto))', 'groupingBy(kraj + miasto)', 'Nie da się'], 'Powstanie mapa w mapie. Trzecia opcja dałaby jeden poziom ze sklejonym kluczem.'),
    26: Q('A', 'Grupujesz pracowników po dziale, ale chcesz tylko imiona. Co w środku?', ['mapping(Osoba::imie, toList())', 'joining(Osoba::imie)', 'toList(Osoba::imie)', 'counting()'], 'map() przed collect() zgubiłby dział potrzebny do grupowania. mapping działa już wewnątrz grupy.'),
    27: Q('A', 'Co wypisze:', ['{a=[3, 2]}', '{a=[ala, as]}', '{a=5}', '{a=2}'], 'Oba słowa trafiły do grupy a, ale mapping włożył do listy ich długości.', M('', 'System.out.println(Stream.of("ala", "as")\n        .collect(Collectors.groupingBy(s -> s.charAt(0),\n                Collectors.mapping(String::length, Collectors.toList()))));')),
    28: Q('D', 'Nikt nie zamówił nic z kategorii „Meble”. Co będzie w wyniku groupingBy?', ['Meble=[]', 'Meble=0', 'Meble=null', 'Nie będzie klucza Meble'], 'Grupa powstaje dopiero z pierwszym elementem. Czytaj więc przez getOrDefault().'),
    29: Q('D', 'W jakiej kolejności wypiszą się klucze ze zwykłego groupingBy?', ['Alfabetycznie', 'Od największej grupy', 'W kolejności danych', 'Bez gwarancji'], 'W środku jest zwykle HashMap. Porządek trzeba zamówić, podając rodzaj mapy.'),
    30: Q('C', 'groupingBy(Klient::miasto, TreeMap::new, counting()). Co robi środkowy argument?', ['Sortuje klientów', 'Liczy miasta', 'Układa miasta alfabetycznie', 'Usuwa powtórki'], 'TreeMap pilnuje porządku kluczy. Wartości, czyli liczby, nie są sortowane.'),
    31: Q('D', 'Kiedy partitioningBy pasuje lepiej niż groupingBy?', ['Przy wielu kategoriach', 'Przy kluczu tekstowym', 'Przy sortowaniu', 'Przy pytaniu tak lub nie'], 'Np. opłacone i nieopłacone. Zawsze dostajesz dwie grupy.'),
    32: Q('C', 'Map<???, List<Zamowienie>> po partitioningBy. Co w miejscu znaków?', ['String', 'Integer', 'Boolean', 'Zamowienie'], 'Kluczem jest odpowiedź na warunek: true albo false.'),
    33: Q('A', 'Co wypisze:', ['{false=[], true=[2, 4]}', '{true=[2, 4]}', '{false=null, true=[2, 4]}', '{[2, 4]}'], 'Druga grupa jest pusta, ale jest. Można więc śmiało wołać get(false).size().', M('', 'System.out.println(Stream.of(2, 4).collect(Collectors.partitioningBy(n -> n % 2 == 0)));')),
    34: Q('D', 'Ile osób zdało, a ile nie? Co podasz jako drugi argument partitioningBy?', ['toList()', 'joining()', 'Nic, to się samo policzy', 'counting()'], 'Tak jak w groupingBy: drugi argument decyduje, co zostaje z grupy.'),
    35: Q('C', 'Co wypisze:', ['a, b, c', '[a, b, c]', 'abc', 'a b c'], 'Bez argumentów napisy są sklejone jeden za drugim.', M('', 'System.out.println(Stream.of("a", "b", "c").collect(Collectors.joining()));')),
    36: Q('C', 'Chcesz napis „(a; b; c)”. Jak wywołasz joining?', ['joining("(", ")", "; ")', 'joining("; ")', 'joining("; ", "(", ")")', 'joining("(;)")'], 'Najpierw to, co pomiędzy, potem początek i koniec. Nawiasy pojawią się raz, a nie przy każdym elemencie.'),
    37: Q('A', 'Liczby 1, 2, 3 chcesz skleić przecinkami. Czego brakuje: liczby.stream().collect(joining(", "))?', ['map(String::valueOf) przed collect', 'sorted() przed collect', 'boxed() przed collect', 'Niczego'], 'joining przyjmuje tylko napisy, więc liczby trzeba najpierw na nie zamienić.'),
    38: Q('B', 'Jaki typ ma wynik joining(", ")?', ['List<String>', 'String', 'StringBuilder', 'Stream<String>'], 'Od razu gotowy do wypisania. Dla pustego strumienia będzie to pusty napis.'),
    39: Q('B', 'Imiona mają być sklejone alfabetycznie. Co zrobisz?', ['joining(sorted)', 'sorted() przed collect()', 'Nic, joining sortuje', 'toSet() przed joining'], 'joining trzyma się kolejności strumienia, więc ustal ją wcześniej.'),
    40: Q('B', 'Średnia ocena osobno dla osób z kursem i bez kursu. Jak to policzyć jednym collect()?', ['averagingInt() dwa razy', 'partitioningBy(zKursem, averagingInt(ocena))', 'groupingBy(ocena)', 'partitioningBy(ocena)'], 'Podział robi pierwszy argument, a liczenie w każdej części drugi.'),
    41: Q('B', 'Od czego zaczyna się własny kolektor w Collector.of?', ['Od wyniku', 'Od pustego pojemnika', 'Od sortowania', 'Od warunku'], 'Dalej podajesz, jak dołożyć element, jak połączyć dwa pojemniki i ewentualnie jak zrobić z nich wynik.'),
    42: Q('A', 'Własny kolektor skleja napisy. Co podasz jako pusty pojemnik?', ['StringBuilder::new', '"" + ""', 'String::length', 'toString()'], 'Pojemnik musi dać się zmieniać. Napisu nie da się dopisać w miejscu.'),
    43: Q('B', 'Która część Collector.of działa dla każdego elementu strumienia?', ['Tworzenie pojemnika', 'Dokładanie elementu', 'Łączenie pojemników', 'Krok końcowy'], 'Np. (lista, x) -> lista.add(x). Pojemnik tworzy się raz, a wynik powstaje na końcu.'),
    44: Q('A', 'Po co kolektorowi funkcja łącząca dwa pojemniki?', ['Bo wątki zbierają osobno', 'Bo pojemnik jest za mały', 'Żeby usunąć powtórki', 'Żeby posortować'], 'Każdy wątek ma swój kawałek, a na końcu trzeba je scalić. W zwykłym strumieniu nie jest używana.'),
    45: Q('C', 'Kolektor zbiera do StringBuilder, a oddać ma String. Która część to załatwi?', ['Pierwsza', 'Dokładanie elementu', 'Krok końcowy', 'Łączenie'], 'StringBuilder::toString zamienia pojemnik na gotowy wynik.'),
    46: Q('B', 'Masz własny kolektor mojKolektor. Jak go użyć?', ['mojKolektor.run(s)', 's.collect(mojKolektor)', 's.map(mojKolektor)', 'Collectors.add(mojKolektor)'], 'Dokładnie tak samo jak gotowe. Możesz go nawet włożyć do groupingBy.'),
    47: Q('D', 'Dla każdej kategorii: najtańszy, najdroższy i średnia cena. Co włożysz do groupingBy?', ['counting()', 'maxBy() i minBy()', 'averagingInt()', 'summarizingInt(Produkt::cena)'], 'Jeden obiekt ze statystykami na kategorię. Drugi argument może być tylko jeden.'),
    48: Q('D', 'Masz Map<String, Long> z liczbami. Jak ułożyć ją od największej?', ['mapa.sort()', 'new TreeMap<>(mapa)', 'mapa.reversed()', 'Posortować wpisy'], 'TreeMap układa po kluczach. Po wartościach sortujesz wpisy: comparingByValue.'),
    49: Q('A', 'Wynik groupingBy trafia do TreeMap. Po czym jest posortowany?', ['Po kluczach', 'Po wartościach', 'Po rozmiarze grup', 'Po kolejności danych'], 'Mapa nic nie wie o porządku wartości. Elementy w grupach zostają w kolejności strumienia.'),
    50: Q('A', 'Mapa słowo → liczba. Jak wybrać 3 najczęstsze?', ['Strumień wpisów, sorted malejąco, limit(3)', 'mapa.limit(3)', 'mapa.keySet().limit(3)', 'maxBy(3)'], 'Przy remisie dołóż porównanie po kluczu, bo inaczej wynik bywa przypadkowy.'),
    51: Q('B', 'Dział → stanowisko → liczba osób. Jak to zapisać?', ['groupingBy(dzial, counting(stanowisko))', 'groupingBy(dzial, groupingBy(stanowisko, counting()))', 'groupingBy(counting(), dzial)', 'toMap(dzial, stanowisko)'], 'Czytaj od zewnątrz: najpierw dział, w nim stanowisko, a w nim licznik.'),
    52: Q('D', 'W każdym sklepie osobno opłacone i nieopłacone zamówienia. Jaki kolektor?', ['partitioningBy(sklep)', 'groupingBy(oplacone)', 'toMap(sklep, oplacone)', 'groupingBy(sklep, partitioningBy(oplacone))'], 'Sklepów jest wiele, więc groupingBy. Opłacone to tak lub nie, więc w środku partitioningBy.'),
    53: Q('C', 'Ile łącznie wydał każdy klient?', ['groupingBy(klient, counting())', 'summingDouble(kwota)', 'groupingBy(klient, summingDouble(kwota))', 'toMap(klient, kwota)'], 'counting policzyłby zamówienia, a nie pieniądze. toMap rzuciłby wyjątek przy drugim zamówieniu klienta.'),
    54: Q('B', 'Grupujesz anagramy. Jaki klucz będzie wspólny dla „kot” i „tok”?', ['Długość słowa', 'Posortowane litery', 'Pierwsza litera', 'Samo słowo'], 'Długość też jest wspólna, ale wrzuciłaby do grupy każde trzyliterowe słowo.'),
    55: Q('A', 'Najdroższy produkt w każdej kategorii. Co włożysz do groupingBy?', ['maxBy(comparingInt(Produkt::cena))', 'max()', 'sorted()', 'summingInt(Produkt::cena)'], 'max() to metoda strumienia, a tu potrzebny jest kolektor.'),
    56: Q('A', 'groupingBy z maxBy daje Optional w wartościach, choć grupy nie bywają puste. Czemu?', ['maxBy nie wie, gdzie jest użyty', 'Bo produkty mogą być null', 'Bo mapa tego wymaga', 'Bo wynik jest losowy'], 'Użyty na pustym strumieniu nie miałby wyniku, więc zawsze oddaje pudełko. Bez niego obejdzie się toMap z BinaryOperator.maxBy.'),
    57: Q('C', 'Co wypisze:', ['{false=2, true=2}', '{false=1, true=4}', '{false=1.5, true=4.5}', '{false=3, true=9}'], 'Do progu trafiły 1 i 2, powyżej 4 i 5. W każdej części liczona jest średnia.', M('', 'System.out.println(Stream.of(1, 2, 4, 5)\n        .collect(Collectors.partitioningBy(n -> n > 3, Collectors.averagingInt(n -> n))));')),
    58: Q('D', 'W każdym mieście chcesz nazwiska bez powtórek. Co w środku groupingBy?', ['toSet()', 'distinct()', 'mapping(nazwisko, toList())', 'mapping(nazwisko, toSet())'], 'Samo toSet() zebrałoby całe osoby, a dwie różne osoby mogą mieć to samo nazwisko.'),
    59: Q('A', 'raport.get("Jedzenie").get(true). Jaki kolektor zrobił taki raport?', ['groupingBy(kategoria, partitioningBy(...))', 'partitioningBy(..., groupingBy(kategoria))', 'toMap(kategoria, true)', 'groupingBy(true, kategoria)'], 'Pierwszy klucz to kategoria, drugi to true lub false. Druga opcja dałaby odwrotną kolejność kluczy.'),
    60: Q('D', 'groupingBy(rok, groupingBy(miasto)) i groupingBy(miasto, groupingBy(rok)). Co je różni?', ['Nic', 'Liczba elementów', 'Tylko szybkość', 'O co pytasz najpierw'], 'W pierwszym zaczynasz od get(2024), w drugim od get("Łódź"). Dane w środku są te same.'),
    61: Q('C', 'Program działał rok, aż pojawiło się dwóch klientów o nazwisku Nowak. Co prawdopodobnie zawiodło?', ['groupingBy(nazwisko)', 'joining(", ")', 'toMap(nazwisko, ...) bez trzeciego argumentu', 'counting()'], 'Klucz zaczął się powtarzać. Lepiej użyć numeru klienta, a jeśli nazwiska, to groupingBy.'),
    62: Q('C', 'Test sprawdza, czy wydruk mapy z groupingBy to dokładnie „{A=1, B=2}”. Dlaczego to ryzykowne?', ['Mapy nie da się wypisać', 'counting() się myli', 'Kolejność kluczy nie jest obiecana', 'Test nie zna map'], 'Porównuj mapy przez equals albo zbierz do TreeMap.'),
    63: Q('D', 'Grupy mają zostać w kolejności, w jakiej klucze pojawiły się w danych. Co podasz?', ['HashMap::new', 'TreeMap::new', 'sorted()', 'LinkedHashMap::new'], 'Zapamiętuje kolejność dodawania. TreeMap ułożyłaby klucze alfabetycznie.'),
    64: Q('A', 'Co wypisze:', ['a,null,b', 'a,b', 'Wyjątek', 'a,,b'], 'joining wstawia napis „null”, nie ma tu wyjątku. Odfiltruj puste wartości: filter(Objects::nonNull).', M('', 'System.out.println(Stream.of("a", null, "b").collect(Collectors.joining(",")));')),
    65: Q('D', 'Własny kolektor numeruje elementy, a licznik trzyma w polu poza sobą. Co się zepsuje?', ['Nic', 'Nie skompiluje się', 'Zgubi pierwszy element', 'Numery za drugim razem'], 'Licznik pamięta poprzednie zbieranie. Trzymaj stan w pojemniku kolektora.'),
    66: Q('B', 'Grupujesz po dziale i stanowisku naraz. Co jest dobrym kluczem?', ['int[]', 'Rekord Klucz(dzial, stanowisko)', 'StringBuilder', 'Cały pracownik'], 'Rekord ma equals() i hashCode(). Tablica porównuje się jak ==, więc każdy trafiłby do osobnej grupy.'),
    67: Q('A', 'Lista ocen jest pusta. Co da averagingInt?', ['0.0', 'Wyjątek', 'null', 'Pusty Optional'], 'Uwaga: wygląda jak prawdziwa średnia zero. mapToInt(...).average() oddaje pudełko i tego problemu nie ma.'),
    68: Q('A', 'Pusty koszyk i summingInt(Produkt::cena). Co wyjdzie?', ['0', 'null', 'Wyjątek', '-1'], 'Suma niczego to zero. Tutaj to sensowna odpowiedź.'),
    69: Q('B', 'Pusty strumień i collect(maxBy(...)). Co dostaniesz?', ['null', 'Pusty Optional', 'Wyjątek', 'Pustą listę'], 'Wyjątek pojawi się dopiero, gdy bez sprawdzenia wywołasz na nim get().'),
    70: Q('A', 'Zliczanie można napisać pętlą z merge() albo przez groupingBy. Co daje kolektor?', ['Od razu widać, po czym grupujesz', 'Zawsze działa szybciej', 'Zużywa mniej pamięci', 'Sortuje wynik'], 'Mniej kodu do czytania. Wydajność jest podobna, więc wybierz to, co jaśniejsze.'),
    71: Q('C', 'stats to Map<String, IntSummaryStatistics>. Jak odczytać najwyższą cenę książek?', ['stats.getMax("Książki")', 'stats.max()', 'stats.get("Książki").getMax()', 'stats.get("max")'], 'Najpierw wybierasz grupę, potem pytasz jej statystyki.'),
    72: Q('D', 'Trzy najczęstsze słowa w tekście. Jaka kolejność kroków?', ['sortuj słowa, limit(3), policz', 'limit(3), policz, sortuj', 'policz, limit(3), sortuj', 'policz, sortuj wpisy, limit(3)'], 'Dopóki nie policzysz wszystkich, nie wiadomo, które są najczęstsze.'),
    73: Q('B', 'Map nie ma metody stream(). Jak zrobić strumień z mapy?', ['mapa.toStream()', 'mapa.entrySet().stream()', 'Stream.of(mapa)', 'new Stream(mapa)'], 'Dostajesz strumień wpisów z getKey() i getValue(). Można też wziąć keySet() albo values().'),
    74: Q('C', 'Co wypisze:', ['{true={kot=1, as=1}}', '{3=1, 2=2}', '{k={3=1}, a={2=2}}', '{k=1, a=2}'], 'Najpierw pierwsza litera, w środku długość, a w niej liczba słów.', M('', 'Map<Character, Map<Integer, Long>> m = Stream.of("kot", "as", "ar")\n        .collect(Collectors.groupingBy(s -> s.charAt(0), LinkedHashMap::new,\n                Collectors.groupingBy(String::length, Collectors.counting())));\nSystem.out.println(m);')),
    75: Q('D', 'Chcesz pogrupować tylko opłacone zamówienia. Gdzie dać filtr?', ['Po collect()', 'Zamiast collect()', 'W nazwie klucza', 'Przed collect()'], 'filter() przepuści tylko opłacone. Sklepy bez takich zamówień w ogóle się nie pojawią.'),
    76: Q('C', 'Własny kolektor zbiera do ArrayList i listę ma oddać. Czy potrzebuje kroku końcowego?', ['Tak, zawsze', 'Tak, toString()', 'Nie, pojemnik jest już wynikiem', 'Tak, sorted()'], 'Collector.of przyjmuje też trzy funkcje, bez ostatniej.'),
    77: Q('C', 'groupingBy(kategoria, filtering(cena > 100, toList())). Kategoria ma same tanie rzeczy. Co z nią?', ['Zniknie', 'Będzie null', 'Będzie z pustą listą', 'Wyjątek'], 'Grupa powstaje przed filtrowaniem. Zwykły filter() przed collect() usunąłby ją całkiem.'),
    78: Q('C', 'Jak dostać mapę dział → „Ala, Jan”?', ['groupingBy(dzial, joining(", "))', 'joining(dzial, ", ")', 'groupingBy(dzial, mapping(imie, joining(", ")))', 'toMap(imie, dzial)'], 'joining działa na napisach, a w grupie są osoby. Najpierw mapping zamienia je na imiona.'),
    79: Q('D', 'W jednym collect() chcesz i liczbę osób, i średnią pensję. Co pomoże poza summarizing?', ['Dwa razy collect()', 'groupingBy bez klucza', 'Nic, nie da się', 'teeing()'], 'Collectors.teeing puszcza dane przez dwa kolektory naraz i łączy ich wyniki.'),
    80: Q('B', 'Kolektor ma cztery poziomy zagnieżdżenia i nikt go nie rozumie. Co zrobić?', ['Dodać piąty', 'Rozbić na kroki', 'Usunąć typy', 'Zamienić na joining'], 'Java pozwala zagnieżdżać dowolnie, ale kod trzeba jeszcze czytać. Czasem wystarczy jeden poziom z rekordem jako kluczem.'),
    81: Q('B', 'Z listy tagów chcesz „#java #kod #kurs”. Co pasuje?', ['joining("#")', 'map(t -> "#" + t), potem joining(" ")', 'joining(" ", "#", "")', 'toList()'], 'Trzeci argument działa raz dla całości, więc # byłby tylko na początku.'),
    82: Q('A', 'Pełnoletni i niepełnoletni w dwóch listach. Najprostszy kolektor?', ['partitioningBy(o -> o.wiek() >= 18)', 'groupingBy(Osoba::wiek)', 'toSet()', 'counting()'], 'groupingBy po wieku zrobiłby osobną grupę dla każdego rocznika.'),
    83: Q('D', 'Który kolektor może się zatrzymać na powtórzonych danych?', ['groupingBy(f)', 'toSet()', 'joining(",")', 'toMap(k, w)'], 'Pozostałe wiedzą, co zrobić z powtórką: dołożyć do grupy, pominąć albo dokleić.'),
    84: Q('D', 'Raport ma pokazać sumę, średnią i liczbę sprzedaży. Ile razy przejdziesz po danych z summarizingInt?', ['Trzy', 'Dwa', 'Żadnego', 'Raz'], 'Ma to znaczenie przy dużych danych i przy strumieniu, którego nie da się odtworzyć.'),
    85: Q('A', 'Dokumentacja pisze „downstream collector”. O co chodzi?', ['O kolektor wewnątrz grupy', 'O kolektor uruchamiany później', 'O zapis do pliku', 'O kolejny strumień'], 'Elementy „spływają” do niego z grupy. To drugi argument groupingBy.'),
    86: Q('A', 'Potrzebujesz na pewno ArrayList. Co jest pewne?', ['toCollection(ArrayList::new)', 'Collectors.toList()', 'toList()', 'toSet()'], 'Pierwszy sam wybiera klasę. Collectors.toList() dziś zwykle daje ArrayList, ale tego nie obiecuje.'),
    87: Q('D', 'Ankieta z odpowiedziami tak, nie, nie wiem. partitioningBy czy groupingBy?', ['partitioningBy, bo to ankieta', 'Oba dadzą to samo', 'Żaden', 'groupingBy'], 'partitioningBy zmieści tylko dwie, więc „nie wiem” wpadłoby razem z „nie”.'),
    88: Q('B', 'Kiedy warto napisać własny kolektor?', ['Do każdej listy', 'Gdy przyda się w wielu miejscach', 'Zamiast toSet()', 'Zawsze przy sortowaniu'], 'Do jednego razu zwykle wystarczą gotowe, składane ze sobą.'),
    89: Q('A', 'Gdzie w łańcuchu stoi collect()?', ['Na końcu', 'Na początku', 'Przed filter()', 'Gdziekolwiek'], 'To krok końcowy: po nim masz listę, mapę lub napis, a nie strumień.'),
    90: Q('D', 'Potrzebujesz po prostu liczby elementów strumienia. Co napiszesz?', ['collect(groupingBy(x -> 1))', 'collect(counting())', 'collect(toList()).size()', 'count()'], 'Druga i trzecia opcja też zadziałają, ale są dłuższe, a trzecia buduje niepotrzebną listę.'),
    91: Q('B', 'Klienci w mapie pod numerem ID, żeby szybko ich znajdować. Co wybierzesz?', ['groupingBy(Klient::id)', 'toMap(Klient::id, k -> k)', 'partitioningBy(Klient::id)', 'toSet()'], 'ID się nie powtarza, więc pod kluczem jest jeden klient. groupingBy dałby jednoelementowe listy.'),
    92: Q('C', 'Trzeci argument toMap to (a, b) -> a. Co się stanie z trzema elementami o tym samym kluczu?', ['Wyjątek', 'Zostanie trzeci', 'Zostanie pierwszy', 'Zostaną wszystkie'], 'Funkcja działa dwa razy i za każdym razem wybiera to, co już było. Reszta po cichu ginie.'),
    93: Q('C', 'Zdjęcia według miejsca zrobienia, w każdym miejscu wiele. Co pasuje?', ['toMap(miejsce, zdjecie)', 'partitioningBy(miejsce)', 'groupingBy(miejsce)', 'joining(miejsce)'], 'Pod jednym kluczem ma być wiele elementów, a to właśnie robi grupowanie.'),
    94: Q('A', 'Czemu partitioningBy(String::length) się nie kompiluje?', ['Warunek musi dać true lub false', 'Długość jest za duża', 'Brakuje drugiego argumentu', 'Działa tylko na liczbach'], 'Długość to liczba. Napisz np. s -> s.length() > 3 albo użyj groupingBy.'),
    95: Q('C', 'groupingBy(miasto, X). Dostałeś Map<String, Double>. Czym mogło być X?', ['counting()', 'toSet()', 'averagingInt(...)', 'joining()'], 'counting() dałby Long, joining() String, a toSet() zbiór.'),
    96: Q('C', 'W Collector.of pomyliłeś łączenie: (a, b) -> a. Kiedy to wyjdzie na jaw?', ['Od razu', 'Przy kompilacji', 'Dopiero w parallelStream()', 'Nigdy'], 'Zwykły strumień ma jeden pojemnik i niczego nie łączy. Przy wielu wątkach zginą całe kawałki danych.'),
    97: Q('C', 'mapa.get("PL").get("Łódź") rzuca NullPointerException. Co mogło się stać?', ['Mapa jest posortowana', 'Klucze są za długie', 'Nie ma grupy PL', 'Łódź jest dwa razy'], 'Pierwsze get() oddało null. Bezpieczniej: getOrDefault("PL", Map.of()).get("Łódź").'),
    98: Q('B', 'Strumień czytasz z sieci i nie da się go powtórzyć. Jak dostać sumę i maksimum?', ['sum(), a potem max()', 'collect(summarizingInt(...))', 'Dwa razy collect()', 'Nie da się'], 'Strumienia użyjesz tylko raz, więc oba wyniki muszą powstać w jednym przejściu.'),
    99: Q('A', 'map() przed collect() czy mapping() w środku groupingBy? Kiedy musi być mapping()?', ['Gdy map() zgubiłby klucz', 'Zawsze', 'Gdy elementów jest mało', 'Gdy chcesz sortować'], 'Po map(Osoba::imie) nie ma już działu, po którym chcesz grupować.'),
    100: Q('B', 'toMap czy groupingBy? Jak szybko wybrać?', ['toMap do napisów', 'Wiele pod kluczem: groupingBy', 'groupingBy tylko do liczb', 'Są zamienne'], 'Jeden element pod kluczem to toMap. Nie masz pewności, czy klucz się powtórzy? groupingBy nie rzuci wyjątku.'),
  },
  grafiki: [
    { plik: 'q-tomap', pytania: [15, 16, 17, 61, 83, 92], svg: ['warstwy', { title: 'Dwóch klientów o nazwisku Nowak',
      alt: 'toMap bez łączenia rzuca wyjątek, z łączeniem zostaje jeden klient, groupingBy zachowuje obu.',
      rows: [{ name: 'toMap(k, w)', desc: 'nie wie, kogo zostawić', tag: 'wyjątek', tone: 'no' }, { name: 'z (a, b) -> a', desc: 'drugi Nowak po cichu znika', tag: 'Nowak: Jan', tone: 'host' }, { name: 'groupingBy(k)', desc: 'lista pod kluczem', tag: 'Nowak: 2 osoby', tone: 'ok' }], note: 'Najlepiej wybrać klucz, który się nie powtarza, np. numer klienta.' }] },
    { plik: 'q-srodek', pytania: [22, 26, 27, 47, 53, 55, 78, 85, 95], svg: ['warstwy', { title: 'groupingBy(dział, …): co w środku?',
      alt: 'W dziale IT są Ala z pensją 5 i Jan z pensją 7. toList daje osoby, counting 2, summing 12, averaging 6.0, maxBy Jana, a mapping z joining imiona.',
      rows: [{ name: 'nic', desc: 'lista osób', tag: '[Ala, Jan]', tone: 'net' }, { name: 'counting()', desc: 'ile osób', tag: '2', tone: 'host' }, { name: 'summingInt', desc: 'suma pensji', tag: '12', tone: 'host' }, { name: 'averagingInt', desc: 'średnia pensja', tag: '6.0', tone: 'host' }, { name: 'maxBy', desc: 'osoba z najwyższą pensją', tag: 'Optional[Jan]', tone: 'vio' }, { name: 'mapping, joining', desc: 'imiona w jednym napisie', tag: 'Ala, Jan', tone: 'ok' }], note: 'W dziale IT: Ala z pensją 5 i Jan z pensją 7 (w tysiącach).' }] },
    { plik: 'q-podzial', pytania: [28, 31, 33, 87], svg: ['warstwy', { title: 'Same parzyste: 2, 4. Podział według parzystości',
      alt: 'groupingBy daje tylko klucz true, a partitioningBy także false z pustą listą.',
      rows: [{ name: 'groupingBy', desc: 'grupa powstaje z pierwszym elementem', tag: 'tylko true', tone: 'host' }, { name: 'partitioningBy', desc: 'dwie grupy są od początku', tag: 'true i false', tone: 'ok' }], note: 'W pierwszej mapie get(false) da null, w drugiej pustą listę.' }] },
    { plik: 'q-poziomy', pytania: [25, 51, 52, 59, 60, 74], svg: ['przeplyw', { title: 'groupingBy(dział, groupingBy(stanowisko, counting()))',
      alt: 'Najpierw pytanie o dział, potem o stanowisko, na końcu liczba osób.',
      steps: [{ code: 'mapa', lines: ['wszyscy', 'pracownicy'], tone: 'brak' }, { code: 'get("IT")', lines: ['mapa', 'stanowisk'], tone: 'net' }, { code: 'get("tester")', lines: ['licznik'], tone: 'host' }, { code: '3', lines: ['testerów', 'w IT'], tone: 'ok' }], note: 'Zewnętrzny kolektor to pierwsze get(), wewnętrzny drugie.' }] },
    { plik: 'q-joining', pytania: [35, 36, 37, 64, 81], svg: ['warstwy', { title: 'joining na napisach a, b, c',
      alt: 'Bez argumentów abc, z przecinkiem a,b,c, z nawiasami (a,b,c). Liczby trzeba najpierw zamienić na napisy.',
      rows: [{ name: 'joining()', desc: 'nic pomiędzy', tag: 'abc', tone: 'net' }, { name: 'joining(",")', desc: 'przecinek tylko pomiędzy', tag: 'a,b,c', tone: 'net' }, { name: 'trzy argumenty', desc: 'joining(",", "(", ")")', tag: '(a,b,c)', tone: 'ok' }, { name: 'liczby', desc: 'najpierw map(String::valueOf)', tag: 'błąd bez map', tone: 'no' }], note: 'Drugi i trzeci argument pojawiają się raz, dla całości.' }] },
    { plik: 'q-pusto', pytania: [13, 67, 68, 69], svg: ['warstwy', { title: 'Co oddają kolektory dla pustego strumienia?',
      alt: 'summingInt 0, averagingInt 0.0, maxBy pusty Optional, joining pusty napis, a getMin ze statystyk Integer.MAX_VALUE.',
      rows: [{ name: 'summingInt', desc: 'suma niczego', tag: '0', tone: 'ok' }, { name: 'averagingInt', desc: 'wygląda jak prawdziwa średnia', tag: '0.0', tone: 'host' }, { name: 'maxBy', desc: 'puste pudełko', tag: 'Optional.empty', tone: 'ok' }, { name: 'summarizingInt', desc: 'getMin() bez żadnych danych', tag: '2147483647', tone: 'no' }], note: 'Sprawdź najpierw getCount(), zanim pokażesz średnią lub minimum.' }] },
    { plik: 'q-wlasny', pytania: [41, 42, 43, 44, 45, 76, 96], svg: ['warstwy', { title: 'Z czego składa się własny kolektor',
      alt: 'Pusty pojemnik powstaje raz, dokładanie działa dla każdego elementu, łączenie tylko przy wielu wątkach, a krok końcowy raz.',
      rows: [{ name: '1. pojemnik', desc: 'StringBuilder::new', tag: 'na początku', tone: 'net' }, { name: '2. dokładanie', desc: '(sb, s) -> sb.append(s)', tag: 'każdy element', tone: 'host' }, { name: '3. łączenie', desc: '(a, b) -> a.append(b)', tag: 'wiele wątków', tone: 'vio' }, { name: '4. wynik', desc: 'StringBuilder::toString', tag: 'na końcu', tone: 'ok' }], note: 'Collector.of(1, 2, 3, 4). Czwartą można pominąć.' }] },
    { plik: 'q-mapa', pytania: [19, 29, 30, 48, 49, 62, 63], svg: ['warstwy', { title: 'Kolejność w wyniku grupowania: Z, A, Z',
      alt: 'HashMap bez gwarancji, LinkedHashMap Z potem A, TreeMap A potem Z, a po wartościach trzeba posortować wpisy.',
      rows: [{ name: 'domyślnie', desc: 'zwykle HashMap', tag: 'bez gwarancji', tone: 'host' }, { name: 'LinkedHashMap', desc: 'kolejność pojawienia się', tag: 'Z=2, A=1', tone: 'net' }, { name: 'TreeMap', desc: 'klucze po kolei', tag: 'A=1, Z=2', tone: 'ok' }, { name: 'po wartościach', desc: 'strumień z entrySet() i sorted()', tag: 'osobny krok', tone: 'vio' }], note: 'Rodzaj mapy podajesz jako środkowy argument groupingBy.' }] },
  ],
};
