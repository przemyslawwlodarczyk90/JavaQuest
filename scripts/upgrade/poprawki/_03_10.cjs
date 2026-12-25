// 03/10 StreamsIntro
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Wybierz imiona na A, zamień na wielkie litery, posortuj. W pętli potrzebujesz do tego warunku, dodatkowej listy i sortowania. `Stream` pozwala zapisać to prawie tak, jak się mówi: krok po kroku, w jednym łańcuchu.' },
    { naglowek: 'Czym jest Stream — i czym NIE jest', tekst: '`Stream` (strumień) to przepis na przetworzenie danych: skąd je wziąć, co z nimi zrobić i co ma wyjść na końcu.\n\nNie jest kolekcją. Niczego nie przechowuje i nie zmienia listy, z której czyta. Można go użyć tylko raz.\n\nJest też leniwy: dopóki nie poprosisz o wynik, nie robi nic.' },
    { naglowek: 'Stream jako taśma produkcyjna', tekst: 'Wyobraź sobie taśmę w sadzie. Jedna osoba odrzuca zepsute jabłka, druga myje, trzecia pakuje. Każda robi jedną rzecz i podaje dalej. Taśma stoi, dopóki ktoś nie zamówi skrzynki. Dopiero zamówienie ją uruchamia.' },
    { naglowek: 'Anatomia pipeline\'u: źródło → operacje pośrednie → operacja terminalna', nowyNaglowek: 'Trzy części: źródło, kroki pośrednie, krok końcowy', tekst: 'Krok pośredni zwraca kolejny strumień, więc można dopisać następny. Krok końcowy zwraca wynik i uruchamia całość. Kroków pośrednich może być ile chcesz, końcowy jest jeden.', kod: `List<String> wynik = Stream.of("wiśnia", "jabłko", "agrest") // źródło
        .filter(s -> s.contains("a"))  // pośredni
        .sorted()                      // pośredni
        .toList();                     // końcowy: teraz wszystko rusza
System.out.println(wynik); // [agrest, jabłko, wiśnia]` },
    { naglowek: 'Tworzenie strumienia i najprostszy pipeline', nowyNaglowek: 'Pierwszy strumień', tekst: 'Strumień z listy tworzy metoda `stream()`. `filter` zostawia to, co spełnia warunek, a `forEach` robi coś z każdym elementem.', kod: `List<String> imiona = List.of("Anna", "Bartek", "Celina", "Adam");

imiona.stream()
      .filter(imie -> imie.startsWith("A"))
      .forEach(System.out::println); // Anna, Adam` },
    { naglowek: 'Praktyczny pipeline: filter, map, sorted razem', nowyNaglowek: 'filter, map i sorted razem', tekst: '`map` zamienia każdy element na inny. Tutaj imię na to samo imię wielkimi literami. `toList()` zbiera wynik do nowej listy.', kod: `List<String> imiona = List.of("Celina", "Anna", "Bartek", "Adam", "Beata");

List<String> wynik = imiona.stream()
        .filter(imie -> imie.length() > 4)
        .map(String::toUpperCase)
        .sorted()
        .toList();
System.out.println(wynik);  // [BARTEK, BEATA, CELINA]
System.out.println(imiona); // [Celina, Anna, Bartek, Adam, Beata], bez zmian` },
    { naglowek: 'Co dzieje się przy wykonaniu pipeline\'u', nowyNaglowek: 'Co po kolei się dzieje', tekst: '1. `stream()`, `filter` i `map` tylko zapisują plan. Żaden element nie został ruszony.\n2. `toList()` uruchamia całość.\n3. Pierwszy element przechodzi przez `filter`, a jeśli zostanie, od razu przez `map`.\n4. Dopiero potem rusza drugi.\n\nElementy idą więc pojedynczo przez wszystkie kroki. Wyjątkiem jest `sorted()`: musi poczekać, aż zbierze wszystkie.', grafika: { plik: 'kolejnosc', svg: ['warstwy', {
      title: 'filter(dłuższe niż 4), potem map(wielkie litery)',
      alt: 'Anna odpada na filtrze i nie trafia do map. Bartek przechodzi filtr i od razu map. Potem dopiero rusza Adam, który odpada.',
      rows: [{ name: '1. Anna', desc: 'filter: za krótkie, map już nie zobaczy', tag: 'odpada', tone: 'no' }, { name: '2. Bartek', desc: 'filter: dobrze, od razu map', tag: 'BARTEK', tone: 'ok' }, { name: '3. Adam', desc: 'filter: za krótkie', tag: 'odpada', tone: 'no' }, { name: '4. Celina', desc: 'filter: dobrze, od razu map', tag: 'CELINA', tone: 'ok' }],
      note: 'Najpierw cała droga jednego elementu, potem następny.' }] } },
    { naglowek: 'peek() jest do debugowania, nie do logiki biznesowej', nowyNaglowek: 'peek() tylko do podglądania', tekst: '`peek` pozwala zobaczyć, co przepływa, np. wypisać element w środku łańcucha. Nie opieraj na nim działania programu: Java może go pominąć. Dla `lista.stream().peek(...).count()` wie od razu, ile jest elementów, i nikogo nie podgląda.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Lista zamówień z bazy: tylko opłacone, od najnowszych, same numery.\n- Suma, średnia, najdroższy produkt.\n- Pytania o całość: czy wszyscy się zapisali, czy ktoś się spóźnił.\n- Wyniki wyszukiwania po 20 na stronę.' },
    { naglowek: 'Pułapka: ponowne użycie skonsumowanego Stream', nowyNaglowek: 'Pułapka: drugie użycie tego samego strumienia', tekst: 'Po kroku końcowym strumień jest zużyty. Kolejna operacja na nim kończy się `IllegalStateException`. Zdarza się to zwykle wtedy, gdy strumień zapiszesz w zmiennej.' },
    { naglowek: 'Dwa wywołania terminalne na tym samym Stream', nowyNaglowek: 'Dwa kroki końcowe na jednym strumieniu', tekst: 'Kod się kompiluje. Problem widać dopiero po uruchomieniu.', kod: `Stream<String> strumien = List.of("a", "b", "c").stream();
System.out.println(strumien.count()); // 3, strumień zużyty
strumien.forEach(System.out::println); // IllegalStateException` },
    { naglowek: 'Naprawa: nowy strumień dla każdego użycia', tekst: 'Zapamiętaj listę, a nie strumień. Nowy strumień nic nie kosztuje, bo nie kopiuje danych.', kod: `List<String> dane = List.of("a", "b", "c");
System.out.println(dane.stream().count());  // 3
dane.stream().forEach(System.out::println); // a, b, c` },
    { naglowek: 'Kiedy Stream, a kiedy zwykła pętla', tekst: '- Wybierz, zamień, posortuj, zbierz: strumień.\n- Potrzebujesz `break`, `continue` albo zmieniasz kilka zmiennych naraz: pętla.\n- Łańcuch zrobił się nieczytelny: też pętla.\n\nNie zmieniaj w lambdach zmiennych i kolekcji spoza strumienia. Zmienną lokalną zablokuje kompilator, a zmiana listy po cichu psuje kod.', grafika: { plik: 'kroki', svg: ['warstwy', {
      title: 'Liczby 5, 2, 8, 2 w kolejnych krokach',
      alt: 'Filter parzyste zostawia 2, 8, 2. Distinct zostawia 2, 8. Map razy 10 daje 20, 80. Sum daje 100.',
      rows: [{ name: 'źródło', desc: 'IntStream.of(5, 2, 8, 2)', tag: '5 2 8 2', tone: 'net' }, { name: 'filter', desc: 'tylko parzyste', tag: '2 8 2', tone: 'host' }, { name: 'distinct', desc: 'bez powtórek', tag: '2 8', tone: 'host' }, { name: 'map', desc: 'razy 10', tag: '20 80', tone: 'host' }, { name: 'sum', desc: 'krok końcowy', tag: '100', tone: 'ok' }],
      note: 'filter i distinct zmniejszają liczbę elementów, map nigdy.' }] } },
    { naglowek: 'Katalog metod: tworzenie strumienia i operacje pośrednie', nowyNaglowek: 'Katalog metod', tekst: 'Tworzenie:\n- `lista.stream()`,\n- `Stream.of(a, b, c)`,\n- `Arrays.stream(tablica)`,\n- `Stream.empty()`,\n- `IntStream.range(1, 5)` daje 1 do 4, a `rangeClosed(1, 5)` 1 do 5,\n- `Stream.iterate(start, krok)` i `Stream.generate(...)`: bez końca, więc potrzebują `limit`.\n\nKroki pośrednie:\n- `filter`: zostaw pasujące,\n- `map`: zamień każdy,\n- `mapToInt`, `mapToDouble`, `mapToLong`: zamień na liczby, potem masz `sum()` i `average()`,\n- `flatMap`: rozpakuj listy w listach,\n- `distinct`: usuń powtórki,\n- `sorted()`, `sorted(komparator)`,\n- `limit(n)`: pierwsze n, `skip(n)`: bez pierwszych n,\n- `peek`: podgląd.\n\nKroki końcowe:\n- `toList()`: lista, której nie da się zmienić,\n- `forEach`, `count`,\n- `findFirst`, `min`, `max`: wynik w `Optional`, bo może go nie być,\n- `anyMatch`, `allMatch`, `noneMatch`: prawda lub fałsz,\n- `reduce`: połącz wszystko w jedną wartość.', kod: `List<String> slowa = List.of("kot", "pies", "kura", "kot", "kaczka");
List<String> wynik = slowa.stream()
        .distinct()
        .filter(s -> s.length() > 3)
        .sorted(Comparator.comparingInt(String::length).reversed())
        .toList();
System.out.println(wynik); // [kaczka, pies, kura]

List<List<Integer>> listy = List.of(List.of(1, 2), List.of(3, 4), List.of(5));
System.out.println(listy.stream().flatMap(List::stream).toList()); // [1, 2, 3, 4, 5]

System.out.println(Stream.iterate(1, n -> n * 2).limit(5).toList()); // [1, 2, 4, 8, 16]
System.out.println(slowa.stream().mapToInt(String::length).sum());   // 20
System.out.println(slowa.stream().anyMatch(s -> s.startsWith("p"))); // true` },
    { naglowek: 'Podsumowanie', tekst: 'Strumień to plan pracy: źródło, kroki pośrednie, krok końcowy. Bez końcowego nic się nie dzieje, a po nim strumień jest zużyty. `filter` wybiera, `map` zamienia, `sorted` układa, `flatMap` rozpakowuje. Oryginalna lista zostaje bez zmian.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Lista {"Anna","Bartek","Celina","Adam"}. Utwórz z niej strumień i wypisz każde imię przez forEach.', solution: imp('List') + `public static void main(String[] args) {
    List<String> names = List.of("Anna", "Bartek", "Celina", "Adam");
    names.stream().forEach(System.out::println);
}` },
    2: { prompt: 'Utwórz strumień bez listy: Stream.of("java", "python", "c++"). Wypisz elementy.', hint: 'Stream.of(...) przyjmuje dowolnie wiele wartości.', solution: imp('stream.Stream') + `public static void main(String[] args) {
    Stream.of("java", "python", "c++").forEach(System.out::println);
}` },
    3: { prompt: 'Tablica {"x","y","z","w"}. Utwórz z niej strumień i wypisz elementy.', hint: 'Tablica nie ma metody stream(). Służy do tego Arrays.stream(tablica).', solution: imp('Arrays') + `public static void main(String[] args) {
    String[] arr = {"x", "y", "z", "w"};
    Arrays.stream(arr).forEach(System.out::println);
}` },
    4: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Beata"}. Zostaw imiona zaczynające się na A i wypisz je.', hint: 'filter() dostaje warunek: zostają elementy, dla których wyjdzie true.', solution: imp('List') + `public static void main(String[] args) {
    List.of("Anna", "Bartek", "Celina", "Adam", "Beata").stream()
        .filter(name -> name.startsWith("A"))
        .forEach(System.out::println); // Anna, Adam
}` },
    5: { prompt: 'Lista {"anna","bartek","celina"}. Zamień imiona na wielkie litery przez map i wypisz.', hint: 'String::toUpperCase znaczy to samo co s -> s.toUpperCase().', solution: imp('List') + `public static void main(String[] args) {
    List.of("anna", "bartek", "celina").stream()
        .map(String::toUpperCase)
        .forEach(System.out::println); // ANNA, BARTEK, CELINA
}` },
    6: { prompt: 'Lista {1,2,3,4,5}. Zamień liczby na ich kwadraty i wypisz.', hint: 'map() może zwracać ten sam typ, który dostał.', solution: imp('List') + `public static void main(String[] args) {
    List.of(1, 2, 3, 4, 5).stream()
        .map(n -> n * n)
        .forEach(n -> System.out.print(n + " ")); // 1 4 9 16 25
    System.out.println();
}` },
    7: { prompt: 'Lista {"Celina","Adam","Bartek","Anna"}. Posortuj ją strumieniem i wypisz. Sprawdź, czy sama lista się zmieniła.', hint: 'sorted() bez argumentów układa napisy alfabetycznie.', solution: imp('List') + `public static void main(String[] args) {
    List<String> names = List.of("Celina", "Adam", "Bartek", "Anna");
    System.out.println(names.stream().sorted().toList()); // [Adam, Anna, Bartek, Celina]
    System.out.println(names); // [Celina, Adam, Bartek, Anna], bez zmian
}` },
    8: { prompt: 'Lista {"Bartek","Iga","Anna","Olek","Celina"}. Posortuj strumieniem od najkrótszego imienia.', hint: 'sorted() przyjmuje taki sam Comparator jak list.sort().', solution: imp('Comparator', 'List') + `public static void main(String[] args) {
    System.out.println(List.of("Bartek", "Iga", "Anna", "Olek", "Celina").stream()
        .sorted(Comparator.comparingInt(String::length))
        .toList()); // [Iga, Anna, Olek, Bartek, Celina]
}` },
    9: { prompt: 'Lista {1,2,2,3,3,3,4,1}. Usuń powtórki przez distinct() i wypisz.', hint: 'Zostaje pierwsze wystąpienie każdej wartości.', solution: imp('List') + `public static void main(String[] args) {
    System.out.println(List.of(1, 2, 2, 3, 3, 3, 4, 1).stream().distinct().toList()); // [1, 2, 3, 4]
}` },
    10: { prompt: 'Policz liczby parzyste od 1 do 10: filter i count().', hint: 'count() zwraca typ long.', solution: imp('List') + `public static void main(String[] args) {
    long even = List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10).stream()
        .filter(n -> n % 2 == 0)
        .count();
    System.out.println("Parzystych: " + even); // 5
}` },
    11: { prompt: 'Lista {"Anna","Bartek","Celina","Adam","Beata"}. Zostaw imiona dłuższe niż 4 litery, zamień na wielkie litery, posortuj i zbierz do listy.', hint: 'Każdy krok pośredni zwraca strumień, więc następny dopisujesz po kropce.', solution: imp('List') + `public static void main(String[] args) {
    List<String> result = List.of("Anna", "Bartek", "Celina", "Adam", "Beata").stream()
        .filter(n -> n.length() > 4)
        .map(String::toUpperCase)
        .sorted()
        .toList();
    System.out.println(result); // [BARTEK, BEATA, CELINA]
}` },
    12: { prompt: 'Lista {1,2,3,4}. Wstaw peek() przed filtrem parzystych i za nim, a na końcu toList(). W jakiej kolejności pojawiają się napisy?', hint: 'Elementy idą pojedynczo przez cały łańcuch. Najpierw cała droga jedynki, potem dwójki.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> result = List.of(1, 2, 3, 4).stream()
        .peek(n -> System.out.println("przed: " + n))
        .filter(n -> n % 2 == 0)
        .peek(n -> System.out.println("  za: " + n))
        .toList();
    System.out.println(result); // [2, 4]
}` },
    13: { prompt: 'Lista liczb od 1 do 10. Napisz metodę page(lista, numer, rozmiar), która zwraca podaną stronę (od 1). Wypisz strony 1, 2 i 4 po 3 elementy.', hint: 'Przed stroną nr n trzeba pominąć (n - 1) * rozmiar elementów.', solution: imp('List') + `static List<Integer> page(List<Integer> list, int number, int size) {
    return list.stream()
        .skip((long) (number - 1) * size)
        .limit(size)
        .toList();
}

public static void main(String[] args) {
    List<Integer> numbers = List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
    System.out.println(page(numbers, 1, 3)); // [1, 2, 3]
    System.out.println(page(numbers, 2, 3)); // [4, 5, 6]
    System.out.println(page(numbers, 4, 3)); // [10]
}` },
    14: { prompt: 'Lista {2,4,6,8,10}. Sprawdź: czy wszystkie są parzyste, czy jakaś jest większa od 9, czy żadna nie jest ujemna.', hint: 'allMatch, anyMatch i noneMatch. Każda potrzebuje osobnego strumienia.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(2, 4, 6, 8, 10);
    System.out.println(numbers.stream().allMatch(n -> n % 2 == 0)); // true
    System.out.println(numbers.stream().anyMatch(n -> n > 9));      // true
    System.out.println(numbers.stream().noneMatch(n -> n < 0));     // true
}` },
    15: { prompt: 'Lista {"Anna","Bartek","Celina","Adam"}. Znajdź pierwsze imię dłuższe niż 5 liter, a potem dłuższe niż 10. Gdy nie ma, wypisz "brak".', hint: 'findFirst() zwraca Optional. orElse("brak") poda wartość zastępczą.', solution: imp('List', 'Optional') + `static Optional<String> firstLongerThan(List<String> names, int length) {
    return names.stream().filter(n -> n.length() > length).findFirst();
}

public static void main(String[] args) {
    List<String> names = List.of("Anna", "Bartek", "Celina", "Adam");
    System.out.println(firstLongerThan(names, 5));                 // Optional[Bartek]
    System.out.println(firstLongerThan(names, 5).orElse("brak"));  // Bartek
    System.out.println(firstLongerThan(names, 10).orElse("brak")); // brak
}` },
    16: { prompt: 'Lista {"Anna","Bartłomiej","Iga","Adam"}. Znajdź najkrótsze i najdłuższe imię przez min() i max().', hint: 'Obie metody chcą komparatora i zwracają Optional, bo strumień mógłby być pusty.', solution: imp('Comparator', 'List') + `public static void main(String[] args) {
    List<String> names = List.of("Anna", "Bartłomiej", "Iga", "Adam");
    Comparator<String> byLength = Comparator.comparingInt(String::length);
    System.out.println(names.stream().min(byLength).orElse("brak")); // Iga
    System.out.println(names.stream().max(byLength).orElse("brak")); // Bartłomiej
}` },
    17: { prompt: 'Lista {1,2,3,4,5}. Policz sumę i iloczyn przez reduce(). Co wyjdzie dla pustej listy?', hint: 'Dla sumy zacznij od 0, dla iloczynu od 1. Ta wartość początkowa jest też wynikiem dla pustej listy.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> numbers = List.of(1, 2, 3, 4, 5);
    System.out.println(numbers.stream().reduce(0, Integer::sum));     // 15
    System.out.println(numbers.stream().reduce(1, (a, b) -> a * b));  // 120
    System.out.println(List.<Integer>of().stream().reduce(0, Integer::sum)); // 0
}` },
    18: { prompt: 'Lista {"kot","hipopotam","pies","słoń"}. Znajdź najdłuższe słowo przez reduce().', hint: 'Z dwóch słów zostaw dłuższe. Bez wartości początkowej wynik jest w Optional.', solution: imp('List') + `public static void main(String[] args) {
    System.out.println(List.of("kot", "hipopotam", "pies", "słoń").stream()
        .reduce((a, b) -> a.length() >= b.length() ? a : b)
        .orElse("brak")); // hipopotam
}` },
    19: { prompt: 'Lista list {{"a","b"},{"c","d","e"},{"f"}}. Zrób z niej jedną płaską listę przez flatMap.', hint: 'flatMap(List::stream) wysypuje zawartość każdej listy do jednego strumienia.', solution: imp('List') + `public static void main(String[] args) {
    List<List<String>> nested = List.of(List.of("a", "b"), List.of("c", "d", "e"), List.of("f"));
    System.out.println(nested.stream().flatMap(List::stream).toList()); // [a, b, c, d, e, f]
}` },
    20: { prompt: 'Lista {8,2,2,3,4,4,5,6,7,1,9,10}. Podaj 3 najmniejsze różne kwadraty liczb parzystych.', hint: 'Kolejno: filter, map, distinct, sorted, limit. Gdyby limit był przed sorted, dostałbyś trzy pierwsze, a nie najmniejsze.', solution: imp('List') + `public static void main(String[] args) {
    System.out.println(List.of(8, 2, 2, 3, 4, 4, 5, 6, 7, 1, 9, 10).stream()
        .filter(n -> n % 2 == 0)
        .map(n -> n * n)
        .distinct()
        .sorted()
        .limit(3)
        .toList()); // [4, 16, 36]
}` },
    21: { prompt: 'Rekord Person(name, age) i lista 6 osób w różnym wieku. Podaj imiona dorosłych (od 18 lat), od najmłodszej osoby.', hint: 'Sortuj przed map(Person::name). Potem w strumieniu są już same imiona, bez wieku.', solution: imp('Comparator', 'List') + `record Person(String name, int age) { }

public static void main(String[] args) {
    List<Person> people = List.of(new Person("Ewa", 30), new Person("Adam", 15), new Person("Beata", 22),
        new Person("Cezary", 17), new Person("Dawid", 40), new Person("Franek", 18));
    System.out.println(people.stream()
        .filter(p -> p.age() >= 18)
        .sorted(Comparator.comparingInt(Person::age))
        .map(Person::name)
        .toList()); // [Franek, Beata, Ewa, Dawid]
}` },
    22: { prompt: 'Tekst: "Strumienie są bardzo przydatne do przetwarzania danych". Podziel go na słowa i policz te, które mają więcej niż 5 liter.', hint: 'split(" ") daje tablicę, a z tablicy strumień robi Arrays.stream().', solution: imp('Arrays') + `public static void main(String[] args) {
    String text = "Strumienie są bardzo przydatne do przetwarzania danych";
    long count = Arrays.stream(text.split(" ")).filter(word -> word.length() > 5).count();
    System.out.println(count); // 5: Strumienie, bardzo, przydatne, przetwarzania, danych
}` },
    23: { prompt: 'Listy {5,3,1,4} i {4,6,3,2}. Połącz je przez Stream.concat, usuń powtórki i posortuj.', hint: 'Stream.concat(a, b) daje najpierw wszystkie elementy a, potem b.', solution: imp('List', 'stream.Stream') + `public static void main(String[] args) {
    List<Integer> a = List.of(5, 3, 1, 4), b = List.of(4, 6, 3, 2);
    System.out.println(Stream.concat(a.stream(), b.stream()).distinct().sorted().toList()); // [1, 2, 3, 4, 5, 6]
}` },
    24: { prompt: 'Wypisz 10 pierwszych liczb Fibonacciego, używając Stream.iterate i par {obecna, następna}.', hint: 'Z pary {a, b} następna to {b, a + b}. Bez limit() strumień nie miałby końca.', solution: imp('stream.Stream') + `public static void main(String[] args) {
    System.out.println(Stream.iterate(new long[]{ 0, 1 }, p -> new long[]{ p[1], p[0] + p[1] })
        .limit(10)
        .map(p -> p[0])
        .toList()); // [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
}` },
    25: { prompt: 'Utwórz przez Stream.generate 5 losowych liczb od 0 do 1 i wypisz je z dwoma miejscami po przecinku.', hint: 'Math::random jest wołane osobno dla każdej liczby. Pamiętaj o limit(5).', solution: imp('stream.Stream') + `public static void main(String[] args) {
    Stream.generate(Math::random)
        .limit(5)
        .forEach(d -> System.out.printf("%.2f%n", d));
}` },
    26: { prompt: 'Rekord Order(id, items), gdzie items to lista produktów. Z trzech zamówień zrób posortowaną listę wszystkich produktów bez powtórek.', hint: 'map(Order::items) dałoby listy w strumieniu. flatMap wysypie z nich produkty.', solution: imp('List') + `record Order(int id, List<String> items) { }

public static void main(String[] args) {
    List<Order> orders = List.of(
        new Order(1, List.of("chleb", "mleko")),
        new Order(2, List.of("mleko", "jajka", "masło")),
        new Order(3, List.of("chleb", "woda")));
    System.out.println(orders.stream()
        .flatMap(order -> order.items().stream())
        .distinct()
        .sorted()
        .toList()); // [chleb, jajka, masło, mleko, woda]
}` },
    27: { prompt: 'Napisz metodę isPrime(int) i użyj jej w filter() na IntStream.rangeClosed(2, 50), żeby zebrać liczby pierwsze.', hint: 'Przed toList() wywołaj boxed(), bo lista trzyma Integer, a nie int.', solution: imp('List', 'stream.IntStream') + `static boolean isPrime(int n) {
    return n >= 2 && IntStream.iterate(2, i -> i * i <= n, i -> i + 1).noneMatch(i -> n % i == 0);
}

public static void main(String[] args) {
    List<Integer> primes = IntStream.rangeClosed(2, 50).filter(n -> isPrime(n)).boxed().toList();
    System.out.println(primes); // [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
}` },
    28: { prompt: 'Tablica {{1,2,3},{4,5,6},{7,8,9}}. Policz strumieniem sumę wszystkich liczb.', hint: 'Arrays.stream(matrix) daje strumień wierszy. flatMapToInt(Arrays::stream) zrobi z nich strumień liczb.', solution: imp('Arrays') + `public static void main(String[] args) {
    int[][] matrix = {{ 1, 2, 3 }, { 4, 5, 6 }, { 7, 8, 9 }};
    System.out.println(Arrays.stream(matrix).flatMapToInt(Arrays::stream).sum()); // 45
}` },
    29: { prompt: 'Zapisz w zmiennej strumień z map i filter, w których są println. Pokaż, że nic się nie wypisuje, dopóki nie dodasz kroku końcowego. Potem spróbuj użyć strumienia drugi raz.', hint: 'Uruchomi go dopiero forEach(). Drugie użycie rzuci IllegalStateException.', solution: imp('List', 'stream.Stream') + `public static void main(String[] args) {
    Stream<Integer> plan = List.of(1, 2, 3).stream()
        .map(n -> { System.out.println("map " + n); return n * 2; })
        .filter(n -> { System.out.println("filter " + n); return n > 2; });
    System.out.println("Plan gotowy, nic się jeszcze nie działo");

    plan.forEach(n -> System.out.println("wynik " + n)); // map 1, filter 2, map 2, filter 4, wynik 4...
    try {
        plan.forEach(System.out::println);
    } catch (IllegalStateException e) {
        System.out.println("Strumień jest już zużyty");
    }
}` },
    30: { prompt: 'Rekord Product(name, category, price, rating) i lista 8 produktów. Napisz wyszukiwarkę: elektronika z oceną co najmniej 4.0, od najlepiej ocenianych, najwyżej 3 wyniki. Przy równej ocenie tańszy pierwszy.', hint: 'filter, sorted, limit, w tej kolejności. Remis załatwi thenComparingDouble.', solution: imp('Comparator', 'List') + `record Product(String name, String category, double price, double rating) { }

public static void main(String[] args) {
    List<Product> products = List.of(
        new Product("Laptop", "Elektronika", 3500, 4.7),
        new Product("Mysz", "Elektronika", 100, 3.8),
        new Product("Monitor", "Elektronika", 900, 4.7),
        new Product("Krzesło", "Meble", 400, 4.2),
        new Product("Słuchawki", "Elektronika", 250, 4.9),
        new Product("Telefon", "Elektronika", 2500, 4.1),
        new Product("Biurko", "Meble", 600, 4.8),
        new Product("Klawiatura", "Elektronika", 200, 3.9));

    products.stream()
        .filter(p -> p.category().equals("Elektronika") && p.rating() >= 4.0)
        .sorted(Comparator.comparingDouble(Product::rating).reversed().thenComparingDouble(Product::price))
        .limit(3)
        .forEach(p -> System.out.println(p.name() + " " + p.rating())); // Słuchawki, Monitor, Laptop
}` },
  },
  quiz: {
    1: Q('C', 'Kod ze strumieniami nie działa na Javie 7. Dlaczego?', ['Java 7 nie ma list', 'Java 7 nie ma pętli', 'Strumienie doszły w Javie 8', 'Strumienie doszły w Javie 21'], 'Przyszły razem z lambdami. Wygodne toList() jest jeszcze młodsze: Java 16.'),
    2: Q('D', 'Ile elementów przechowuje strumień z miliona liczb?', ['Milion', 'Połowę', 'Tysiąc', 'Żadnego'], 'Bierze je ze źródła, gdy są potrzebne. To plan pracy, a nie pojemnik.'),
    3: Q('D', 'Ile razy możesz użyć jednego strumienia?', ['Bez ograniczeń', 'Dwa razy', 'Tyle, ile ma elementów', 'Raz'], 'Po kroku końcowym jest zużyty. Z tej samej listy zrobisz jednak dowolnie wiele nowych.'),
    4: Q('D', 'Co wypisze:', ['2 2', '2 0', '2 null', '2 wyjątek'], 'Pierwszy count() zużył strumień, a drugi trafia na IllegalStateException.', M('', 'Stream<String> s = Stream.of("a", "b");\nSystem.out.print(s.count() + " ");\ntry {\n    System.out.println(s.count());\n} catch (IllegalStateException e) {\n    System.out.println("wyjątek");\n}')),
    5: Q('A', 'Strumienie są „leniwe”. Co to znaczy?', ['Pracują dopiero na żądanie wyniku', 'Działają wolniej niż pętla', 'Robią przerwy', 'Pomijają co drugi element'], 'filter() i map() tylko dopisują się do planu. Rusza go krok końcowy.'),
    6: Q('D', 'Po którym wywołaniu nie dopiszesz już następnego kroku strumienia?', ['filter()', 'map()', 'sorted()', 'forEach()'], 'Nic nie zwraca, więc kończy łańcuch. Pozostałe oddają kolejny strumień.'),
    7: Q('D', 'Łańcuch kończy się na jednej z tych metod i nic się nie dzieje. Na której?', ['count()', 'toList()', 'forEach()', 'distinct()'], 'To krok pośredni. Brakuje jeszcze czegoś, co poprosi o wynik.'),
    8: Q('D', 'Masz List<String> imiona. Jak zrobić z niej strumień?', ['new Stream(imiona)', 'Stream.of(imiona)', 'imiona.toStream()', 'imiona.stream()'], 'Uwaga na Stream.of(imiona): da strumień z jednym elementem, czyli całą listą.'),
    9: Q('A', 'Masz trzy napisy i nie potrzebujesz listy. Jak zrobić strumień?', ['Stream.of("a", "b", "c")', 'new Stream("a", "b", "c")', '"a, b, c".stream()', 'Stream.add("a", "b", "c")'], 'Stream to interfejs, więc nie da się go utworzyć przez new.'),
    10: Q('A', 'int[] t = {3, 1, 2}. Jak zrobić z tego strumień liczb?', ['Arrays.stream(t)', 't.stream()', 'Stream.of(t)', 'List.of(t).stream()'], 'Dwie ostatnie opcje dadzą strumień z jednym elementem: całą tablicą.'),
    11: Q('C', 'Co wypisze:', ['[1, 3]', '[true, false]', '[2, 4]', '[1, 2, 3, 4]'], 'filter zostawia liczby, dla których warunek jest prawdziwy, czyli parzyste.', M('', 'System.out.println(Stream.of(1, 2, 3, 4).filter(n -> n % 2 == 0).toList());')),
    12: Q('C', 'Co musi zwracać lambda podana do filter()?', ['Nowy element', 'Liczbę', 'true albo false', 'Nic'], 'Odpowiada na pytanie „zostaje?”. Zamianą elementów zajmuje się map().'),
    13: Q('D', 'Z listy klientów chcesz listę ich adresów e-mail. Który krok?', ['filter()', 'sorted()', 'distinct()', 'map()'], 'Z każdego klienta robi jeden napis. filter() dałby dalej klientów, tylko mniej.'),
    14: Q('D', 'Strumień napisów, potem map(String::length). Co płynie dalej?', ['Napisy', 'Napisy z długością', 'Wartości true i false', 'Liczby'], 'map() może zmienić typ. Od tego miejsca nie ma już dostępu do samych napisów.'),
    15: Q('A', 'Co zyskasz, pisząc mapToInt(Produkt::cena) zamiast map(Produkt::cena)?', ['Gotowe sum() i average()', 'Posortowane ceny', 'Ceny bez powtórek', 'Możliwość użycia dwa razy'], 'To strumień zwykłych liczb int. Oszczędza też pakowania każdej w obiekt Integer.'),
    16: Q('C', 'Co wypisze:', ['12', '[1, 2]', '3', 'Błąd'], 'Napisy zmieniły się w liczby, więc można je zsumować.', M('', 'System.out.println(Stream.of("1", "2").mapToInt(Integer::parseInt).sum());')),
    17: Q('C', 'Czy w jednym łańcuchu może być kilka map()?', ['Nie, najwyżej jedno', 'Tak, ale tylko dwa', 'Tak, dowolnie wiele', 'Tylko z filter() pomiędzy'], 'Każde pracuje na wyniku poprzedniego. Np. najpierw trim, potem toUpperCase.'),
    18: Q('C', 'Imiona Ola i Jan przechodzą przez filter i map. Co dzieje się po filtrze Oli?', ['filter Jana', 'Sortowanie', 'map Oli', 'Koniec'], 'Ola idzie do końca łańcucha, dopiero potem rusza Jan. Program nie tworzy listy pośredniej.'),
    19: Q('C', 'Na wejściu jest 10 elementów. Ile może ich zostać po filter()?', ['Zawsze 10', 'Najwyżej 5', 'Od 0 do 10', 'Co najmniej 1'], 'Wszystko zależy od warunku. Przygotuj się także na pusty wynik.'),
    20: Q('A', 'Na wejściu jest 10 elementów. Ile ich będzie po map()?', ['10', 'Od 0 do 10', 'Co najmniej 10', 'Zależy od lambdy'], 'Każdy zamienia się w dokładnie jeden. Odrzuca filter(), a mnoży flatMap().'),
    21: Q('C', 'Stream własnych obiektów i samo sorted(). Kiedy zadziała?', ['Zawsze', 'Gdy mają toString()', 'Gdy mają compareTo()', 'Gdy jest ich mało'], 'Bez Comparable kod się skompiluje, ale po uruchomieniu rzuci ClassCastException.'),
    22: Q('D', 'Masz gotowy Comparator<Produkt> po cenie. Czy pasuje do strumienia?', ['Nie, strumień ma własne', 'Tylko odwrócony', 'Tak, w filter()', 'Tak, w sorted()'], 'Ten sam komparator przyjmą też list.sort(), TreeSet, min() i max().'),
    23: Q('C', 'Lista miast z zamówień, każde ma się pojawić raz. Który krok?', ['limit(1)', 'filter()', 'distinct()', 'skip(1)'], 'Zostawia pierwsze wystąpienie i kolejność. W środku pamięta, co już widział.'),
    24: Q('C', 'Co wypisze:', ['[1, 2, 3]', '[3, 1, 2, 1]', '[3, 1, 2]', '[2]'], 'Powtórzona jedynka odpada, a reszta zostaje w swojej kolejności. distinct() nie sortuje.', M('', 'System.out.println(Stream.of(3, 1, 2, 1).distinct().toList());')),
    25: Q('A', 'Łańcuch daje zły wynik. Jak podejrzeć elementy w środku?', ['Wstawić peek(System.out::println)', 'Wstawić forEach(System.out::println)', 'Wstawić count()', 'Wypisać sam strumień'], 'forEach zakończyłby łańcuch, a println na strumieniu pokaże tylko jego nazwę.'),
    26: Q('D', 'Ktoś zapisuje dane do bazy w peek(). Co w tym złego?', ['Nic', 'peek() działa tylko na liczbach', 'peek() usuwa elementy', 'Java może go pominąć'], 'Np. przy samym count(), gdy liczbę elementów zna od razu. Zapis zrób w forEach().'),
    27: Q('C', 'lista.stream().peek(System.out::println); i nic więcej. Co się wypisze?', ['Wszystkie elementy', 'Pierwszy element', 'Nic', 'Nazwa listy'], 'To krok pośredni, a nikt nie poprosił o wynik.'),
    28: Q('C', 'Co wypisze:', ['[kot, żaba, mysz]', '[żaba, mysz, kot]', '[3, 4, 4]', 'Błąd'], 'Po map() płyną liczby, więc sortowane są długości.', M('', 'System.out.println(Stream.of("żaba", "kot", "mysz").map(String::length).sorted().toList());')),
    29: Q('A', 'distinct() nie usuwa powtórzonych klientów. Czego brakuje klasie Klient?', ['equals() i hashCode()', 'compareTo()', 'Settera', 'toString()'], 'Bez nich dwa obiekty z tymi samymi danymi są różne. Rekord ma je gotowe.'),
    30: Q('B', 'Strumień z peek() i filter() jest w zmiennej. Kiedy elementy zaczną płynąć?', ['Przy stream()', 'Przy wywołaniu np. toList()', 'Przy peek()', 'Przy filter()'], 'Do tego momentu masz tylko opis. Możesz go nawet nigdy nie uruchomić.'),
    31: Q('C', 'Lista ma 3 elementy, a ty wołasz limit(10). Co dostaniesz?', ['Wyjątek', '10 elementów z null', '3 elementy', 'Pusty wynik'], 'limit() to górna granica: „najwyżej tyle”.'),
    32: Q('A', 'Lista ma 3 elementy, a ty wołasz skip(5). Co dostaniesz?', ['Pusty wynik', 'Wyjątek', 'Wszystkie 3', 'Ostatni element'], 'Pominięto wszystko, co było. To nie błąd.'),
    33: Q('B', 'Co wypisze:', ['[2, 3, 4]', '[3, 4, 5]', '[3, 4]', '[1, 2, 3]'], 'Pomija 1 i 2, a potem bierze trzy następne.', M('', 'System.out.println(Stream.of(1, 2, 3, 4, 5, 6).skip(2).limit(3).toList());')),
    34: Q('B', 'Sklep pokazuje po 20 produktów. Jak pobrać trzecią stronę?', ['skip(3).limit(20)', 'skip(40).limit(20)', 'skip(60).limit(20)', 'limit(20).skip(40)'], 'Przed trzecią stroną są dwie, czyli 40 produktów. Ostatnia opcja da pustą stronę: z 20 pominie 40.'),
    35: Q('D', 'Czy wszyscy uczestnicy zapłacili? Która metoda odpowie?', ['anyMatch()', 'findFirst()', 'count()', 'allMatch()'], 'Uwaga: dla pustej listy zwróci true, bo nikogo, kto nie zapłacił, nie ma.'),
    36: Q('B', 'Szukasz, czy ktoś z listy ma dzisiaj urodziny. Pierwsza osoba pasuje. Ile sprawdzi anyMatch()?', ['Wszystkie', 'Jedną', 'Dwie', 'Połowę'], 'Odpowiedź jest już znana, więc dalej nie idzie.'),
    37: Q('B', 'Które wyrażenie znaczy „na liście nie ma ujemnych”?', ['anyMatch(n -> n < 0)', 'noneMatch(n -> n < 0)', 'allMatch(n -> n < 0)', 'filter(n -> n < 0)'], 'To samo dałoby !anyMatch(n -> n < 0), ale tak czyta się prościej.'),
    38: Q('C', 'Jaki typ zwraca findFirst() na strumieniu napisów?', ['String', 'List<String>', 'Optional<String>', 'boolean'], 'Strumień może być pusty, więc wynik jest w pudełku, które też może być puste.'),
    39: Q('B', 'Co daje Optional w porównaniu z null?', ['Szybsze działanie', 'Przypomina, że wyniku może nie być', 'Mniej pamięci', 'Dwa wyniki naraz'], 'null łatwo przeoczyć. Z pudełka musisz coś świadomie wyjąć.'),
    40: Q('C', 'Szukasz imienia, a gdy go nie ma, chcesz „brak”. Co dopiszesz po findFirst()?', ['.get("brak")', '.toString()', '.orElse("brak")', '.isEmpty()'], 'Samo get() na pustym pudełku rzuca NoSuchElementException.'),
    41: Q('B', 'Dlaczego min() zwraca Optional?', ['Bo minimum bywa kilka', 'Bo strumień może być pusty', 'Bo wynik jest zawsze liczbą', 'Bo musi posortować'], 'Z niczego nie ma najmniejszego. Dla niepustego strumienia wartość na pewno jest.'),
    42: Q('B', 'Szukasz najtańszego produktu przez min(). Co musisz podać?', ['Najniższą cenę', 'Jak porównać dwa produkty', 'Liczbę produktów', 'Nic'], 'Np. Comparator.comparingInt(Produkt::cena). Na IntStream min() nic nie potrzebuje.'),
    43: Q('D', 'Do czego służy reduce()?', ['Zmniejsza każdy element', 'Usuwa elementy', 'Skraca łańcuch', 'Łączy wszystko w jedną wartość'], 'Bierze dwa, robi z nich jeden i tak do końca. Tak powstaje suma, iloczyn czy najdłuższe słowo.'),
    44: Q('D', 'Co wypisze:', ['24', '9', '10', '19'], 'Zaczyna od 10 i dodaje kolejno 2, 3 i 4.', M('', 'System.out.println(Stream.of(2, 3, 4).reduce(10, Integer::sum));')),
    45: Q('C', 'reduce(Integer::sum) bez wartości początkowej. Co zwróci dla pustego strumienia?', ['0', 'null', 'Pusty Optional', 'Wyjątek'], 'Nie ma od czego zacząć, więc nie ma wyniku. reduce(0, Integer::sum) dałoby po prostu 0.'),
    46: Q('D', 'Co wypisze:', ['kot', 'mysz', '3', 'wróbel'], 'Z każdej pary zostaje dłuższe słowo, więc na końcu zostaje najdłuższe.', M('', 'System.out.println(Stream.of("kot", "wróbel", "mysz")\n        .reduce((a, b) -> a.length() >= b.length() ? a : b)\n        .orElse("brak"));')),
    47: Q('C', 'Którego wyniku nie da się wprost policzyć, zawsze łącząc dwie liczby w jedną tego samego typu?', ['Sumy', 'Największej', 'Średniej', 'Iloczynu'], 'Średnia ze średnich wychodzi zła, trzeba pamiętać i sumę, i liczbę. Gotowa jest w mapToInt(...).average().'),
    48: Q('D', 'Mnożysz liczby przez reduce(0, (a, b) -> a * b). Co wyjdzie?', ['Poprawny iloczyn', 'Suma', 'Wyjątek', 'Zawsze 0'], 'Mnożenie zaczyna się od zera i już przy nim zostaje. Zacznij od 1.'),
    49: Q('D', 'Czy po max() można dopisać filter() na strumieniu?', ['Tak, zawsze', 'Tak, przy liczbach', 'Tak, raz', 'Nie, to koniec strumienia'], 'Dostajesz już gotowy wynik w Optional. Odsiej elementy przed max().'),
    50: Q('B', 'Strumień z iterate() nie ma końca. Co zrobi na nim reduce()?', ['Weźmie pierwsze 10', 'Nigdy nie skończy', 'Zwróci pusty Optional', 'Rzuci wyjątek od razu'], 'Potrzebuje wszystkich elementów, a one się nie kończą. Dodaj wcześniej limit().'),
    51: Q('D', 'Każdy klient ma listę telefonów. Chcesz jedną listę wszystkich numerów. Który krok?', ['map()', 'filter()', 'distinct()', 'flatMap()'], 'map() dałby listę list. flatMap() wysypuje numery do jednego strumienia.'),
    52: Q('B', 'Co wypisze:', ['[[1, 2], [3]]', '[1, 2, 3]', '[3, 3]', '[2, 1]'], 'Zawartość obu list trafia po kolei do jednego strumienia.', M('', 'System.out.println(Stream.of(List.of(1, 2), List.of(3)).flatMap(List::stream).toList());')),
    53: Q('A', 'Co powstanie, gdy zamiast flatMap(List::stream) napiszesz map(List::stream)?', ['Strumień strumieni', 'Płaski strumień', 'Lista list', 'Błąd kompilacji'], 'Każda lista zamieni się w osobny strumień i nikt ich nie połączy.'),
    54: Q('B', 'Masz dwa strumienie: a i b. Jak zrobić z nich jeden?', ['a + b', 'Stream.concat(a, b)', 'a.addAll(b)', 'a.merge(b)'], 'Najpierw płynie całe a, potem b. Przy trzech wygodniej: Stream.of(a, b, c).flatMap(s -> s).'),
    55: Q('D', 'Co wypisze:', ['[1, 2, 3, 4]', '[3, 6, 9, 12]', '[1, 3, 9]', '[1, 3, 9, 27]'], 'Zaczyna od 1, a każdy następny to poprzedni razy 3. limit(4) zatrzymuje po czterech.', M('', 'System.out.println(Stream.iterate(1, n -> n * 3).limit(4).toList());')),
    56: Q('C', 'Stream.iterate(1, n -> n + 1).sorted().limit(5).toList(). Co się stanie?', ['[1, 2, 3, 4, 5]', 'Pusta lista', 'Program się nie skończy', 'Błąd kompilacji'], 'sorted() chce najpierw zebrać wszystkie, a one się nie kończą. limit() musi stać przed nim.'),
    57: Q('C', 'Stream.generate(() -> "hej").limit(3).toList(). Co wyjdzie?', ['[hej]', 'Program się nie skończy', '[hej, hej, hej]', '[]'], 'Lambda jest wołana od nowa dla każdego elementu, a limit() kończy po trzech.'),
    58: Q('B', 'Potrzebujesz potęg dwójki: 1, 2, 4, 8. iterate() czy generate()?', ['generate()', 'iterate()', 'Obie tak samo dobrze', 'Żadna'], 'Następna liczba zależy od poprzedniej. generate() jej nie zna, pasuje np. do liczb losowych.'),
    59: Q('A', 'Stream.generate(Math::random).limit(5). Czy liczby będą takie same?', ['Nie, każda losowana osobno', 'Tak, losuje raz', 'Tak, wszystkie 0.5', 'Tylko dwie pierwsze'], 'Podajesz metodę do wołania, a nie jej wynik.'),
    60: Q('D', 'Suma wszystkich liczb z int[][] m. Który zapis jest dobry?', ['Arrays.stream(m).sum()', 'm.stream().sum()', 'Arrays.stream(m).count()', 'Arrays.stream(m).flatMapToInt(Arrays::stream).sum()'], 'Arrays.stream(m) daje wiersze, a wierszy nie da się zsumować. Trzeba je najpierw rozpakować.'),
    61: Q('A', 'Sumujesz milion liczb. Czemu IntStream bywa szybszy od Stream<Integer>?', ['Nie tworzy obiektów Integer', 'Pomija zera', 'Liczy tylko połowę', 'Sortuje liczby'], 'Każdy Integer to osobny obiekt w pamięci. IntStream trzyma zwykłe int.'),
    62: Q('A', 'Potrzebujesz liczb od 1 do 100 razem ze setką. Co napiszesz?', ['IntStream.rangeClosed(1, 100)', 'IntStream.range(1, 100)', 'Stream.of(1, 100)', 'IntStream.of(1, 100)'], 'range() skończy na 99, a dwie ostatnie opcje dadzą tylko dwie liczby.'),
    63: Q('A', 'Co wypisze:', ['3 6', '6 6', '6 3', '3 3'], 'range(1, 3) to 1 i 2, a rangeClosed(1, 3) to 1, 2 i 3.', M('', 'System.out.println(IntStream.range(1, 3).sum() + " " + IntStream.rangeClosed(1, 3).sum());')),
    64: Q('B', 'IntStream.range(1, 5).toList() się nie kompiluje. Czego brakuje?', ['.sorted()', '.boxed()', '.limit(5)', '.distinct()'], 'Lista trzyma obiekty. boxed() zamienia int na Integer.'),
    65: Q('B', 'Jak najprościej policzyć łączną kwotę zakupów?', ['map(Zakup::kwota).sum()', 'mapToInt(Zakup::kwota).sum()', 'count()', 'sorted().sum()'], 'Zwykły strumień nie ma sum(). Ma ją dopiero strumień liczb.'),
    66: Q('A', 'IntStream.of(4, 8).average(). Co dostaniesz?', ['Pudełko z 6.0', '6', '12', '2'], 'To OptionalDouble, bo dla pustego strumienia średniej nie ma. Liczbę wyjmie orElse(0).'),
    67: Q('A', 'Masz metodę boolean isPrime(int n) w klasie Liczby. Jak wybrać liczby pierwsze?', ['.filter(Liczby::isPrime)', '.map(Liczby::isPrime)', '.filter(isPrime)', '.sorted(Liczby::isPrime)'], 'map() dałby strumień true i false zamiast liczb.'),
    68: Q('B', 'Z liczb 1, 2, 3 chcesz napisy „nr 1”, „nr 2”, „nr 3”. Co wywołasz na IntStream?', ['map(i -> "nr " + i)', 'mapToObj(i -> "nr " + i)', 'filter(i -> "nr " + i)', 'boxed("nr ")'], 'map() na IntStream musi oddać int. Do obiektów służy osobna metoda.'),
    69: Q('A', 'IntStream nie ma sorted(komparator). Jak posortować liczby malejąco?', ['boxed().sorted(Comparator.reverseOrder())', 'sorted().reversed()', 'sorted(-1)', 'map(n -> -n).sorted()'], 'Ostatnia opcja sortuje, ale zostawia liczby z minusem.'),
    70: Q('B', 'IntStream.rangeClosed(1, 3).boxed().toList(). Jaki typ ma wynik?', ['List<int>', 'List<Integer>', 'int[]', 'IntStream'], 'Pierwszy zapis w ogóle nie istnieje: w nawiasach ostrych nie może być int.'),
    71: Q('C', 'people.stream().map(Person::name).sorted(comparingInt(Person::age)). Co jest nie tak?', ['Brakuje filter()', 'Imiona są za długie', 'Po map() nie ma już wieku', 'sorted() nie przyjmuje komparatora'], 'W strumieniu są same napisy. Najpierw posortuj osoby, a potem weź imiona.'),
    72: Q('C', 'Ile słów w zdaniu ma więcej niż 5 liter? Który koniec łańcucha pasuje?', ['.map(...).sum()', '.sorted().toList()', '.filter(...).count()', '.anyMatch(...)'], 'filter() odrzuca krótkie słowa, a count() liczy te, które zostały. Samych słów nie trzeba zbierać.'),
    73: Q('B', 'Łączysz dwie listy gości, chcesz bez powtórek i alfabetycznie. Co po concat?', ['.limit().sorted()', '.distinct().sorted()', '.map().filter()', '.skip().distinct()'], 'distinct() warto dać przed sorted(), bo wtedy jest mniej do sortowania.'),
    74: Q('A', 'Fibonacci: następna liczba zależy od dwóch poprzednich. Jak pomóc iterate()?', ['Trzymać parę {obecna, następna}', 'Użyć dwóch strumieni', 'Użyć generate()', 'Nie da się'], 'iterate() pamięta tylko jeden element, więc niech tym elementem będzie para.'),
    75: Q('B', 'Podajesz generate(() -> licznik.next()). Kiedy wołana jest lambda?', ['Raz na początku', 'Przy każdym potrzebnym elemencie', 'Raz na końcu', 'Nigdy'], 'Dopiero gdy krok końcowy chce następnego. Dlatego limit(3) oznacza trzy wywołania.'),
    76: Q('D', 'Zamówienie ma listę produktów. Jak wypisać wszystkie produkty ze wszystkich zamówień?', ['.map(z -> z.produkty())', '.filter(z -> z.produkty())', '.sorted(z -> z.produkty())', '.flatMap(z -> z.produkty().stream())'], 'flatMap musi dostać strumień, dlatego na końcu lambdy jest .stream().'),
    77: Q('C', 'Trzy zamówienia mają 2, 3 i 1 produkt. Ile elementów da map(Order::items), a ile flatMap?', ['6 i 6', '6 i 3', '3 i 6', '3 i 3'], 'map() zawsze daje jeden za jeden, tutaj trzy listy. flatMap wysypuje ich zawartość: 2 + 3 + 1.'),
    78: Q('D', 'Trzy najlepiej oceniane tanie produkty. Jaka kolejność kroków?', ['limit, sorted, filter', 'sorted, limit, filter', 'limit, filter, sorted', 'filter, sorted, limit'], 'Gdy limit(3) stoi przed filtrem, z trójki najlepszych może nie zostać żaden tani.'),
    79: Q('D', 'Co wypisze:', ['1 2 koniec', 'koniec 1 2', '1 koniec', 'koniec'], 'Strumień bez kroku końcowego to tylko plan, więc peek() nigdy nie zadziała.', M('', 'Stream.of(1, 2).peek(n -> System.out.print(n + " "));\nSystem.out.println("koniec");')),
    80: Q('A', 'Jak przekonać się, że map() rusza dopiero na końcu?', ['Dać w nim println i sprawdzić, kiedy się pojawi', 'Policzyć elementy', 'Zmierzyć pamięć', 'Zmienić nazwę zmiennej'], 'Napisy pojawią się dopiero przy forEach() lub toList(), a nie tam, gdzie stoi map().'),
    81: Q('C', 'int ile = 0; lista.stream().forEach(x -> ile++); Co się stanie?', ['Policzy elementy', 'ile zostanie 0', 'Błąd kompilacji', 'Wyjątek'], 'Lambda nie może zmieniać zmiennej lokalnej z zewnątrz. Do liczenia jest count().'),
    82: Q('C', 'Która lambda w map() jest w porządku?', ['x -> { lista.add(x); return x; }', 'x -> { licznik[0]++; return x; }', 'x -> x.trim()', 'x -> { x.setCena(0); return x; }'], 'Tylko ona niczego na zewnątrz nie zmienia. Dzięki temu działa tak samo także w wielu wątkach.'),
    83: Q('A', 'Stream<Integer> s = Stream.iterate(1, n -> n + 1); Czy ta linia zawiesi program?', ['Nie, to tylko plan', 'Tak, od razu', 'Tak, po minucie', 'Nie skompiluje się'], 'Kłopot zacznie się dopiero przy kroku, który chce wszystkich elementów.'),
    84: Q('B', 'Strumień z generate() ma się skończyć po 100 elementach. Co dopisać?', ['peek(100)', 'limit(100)', 'skip(100)', 'filter(100)'], 'skip(100) pominąłby sto, ale dalej nie miałby końca.'),
    85: Q('C', 'Co wypisze:', ['[1, 2, 3]', '[3]', 'Wyjątek', '[1, 2]'], 'toList() daje listę tylko do czytania, więc add() rzuca UnsupportedOperationException.', M('', 'List<Integer> l = Stream.of(1, 2).toList();\ntry {\n    l.add(3);\n    System.out.println(l);\n} catch (UnsupportedOperationException e) {\n    System.out.println("Wyjątek");\n}')),
    86: Q('B', 'Chcesz mieć pewność, że do listy z wynikiem można dopisywać. Co zrobić?', ['Użyć toList()', 'Użyć new ArrayList<>(....toList())', 'Użyć List.of()', 'Użyć peek()'], 'Collectors.toList() też zwykle daje zmienialną, ale dokumentacja tego nie obiecuje.'),
    87: Q('A', 'Trzy warunki wyszukiwania w sklepie. Czy można napisać trzy filter()?', ['Tak, każdy odsieje swoje', 'Nie, najwyżej jeden', 'Tak, ale zadziała ostatni', 'Tak, ale zadziała pierwszy'], 'Element musi przejść przez wszystkie. Trzy krótkie linie czyta się łatwiej niż jeden długi warunek.'),
    88: Q('B', 'filter(a).filter(b) czy filter(x -> a && b)? Jaka jest różnica w wyniku?', ['Pierwszy zostawia więcej', 'Żadna', 'Drugi zostawia więcej', 'Pierwszy działa jak ||'], 'Zostają te same elementy. Wybierz to, co czytelniejsze.'),
    89: Q('D', 'Napisy "  ok " i "długi". Czemu trim() warto zrobić przed filtrem długości?', ['trim() jest szybszy', 'filter() usuwa spacje', 'Nie ma różnicy', 'Filtr policzyłby też spacje'], 'Kolejność kroków zmienia wynik, bo filtr widzi to, co oddał poprzedni krok.'),
    90: Q('D', 'Kiedy zwykła pętla będzie lepsza od strumienia?', ['Przy filtrowaniu', 'Przy sumowaniu', 'Przy sortowaniu', 'Przy kilku zmiennych i break'], 'Strumień ma jeden kierunek i jeden wynik. Gdy logika skacze, pętla jest czytelniejsza.'),
    91: Q('D', 'Która metoda uruchomi strumień?', ['skip()', 'flatMap()', 'peek()', 'anyMatch()'], 'Zwraca boolean, a nie strumień. To dobra wskazówka: krok pośredni zawsze oddaje strumień.'),
    92: Q('B', 'lista.stream().map(String::toUpperCase); a lista dalej ma małe litery. Czemu?', ['toUpperCase() nie działa na listach', 'Strumień nie zmienia listy', 'Brakuje sorted()', 'Lista jest za krótka'], 'Tu nawet nic nie ruszyło, bo brakuje kroku końcowego. Wynik zawsze trzeba odebrać: List<String> nowa = ...toList().'),
    93: Q('A', 'Metoda zwraca Stream i dwa miejsca w kodzie chcą go użyć. Co lepiej zwracać?', ['Listę', 'Ten sam strumień', 'Optional', 'null'], 'Listę można czytać wiele razy. Strumień wystarczy tylko pierwszemu.'),
    94: Q('B', 'Zdania dzielisz na słowa: zdanie.split(" "). Jak dostać strumień samych słów?', ['.map(z -> z.split(" "))', '.flatMap(z -> Arrays.stream(z.split(" ")))', '.filter(z -> z.split(" "))', '.split(" ")'], 'Z pierwszą opcją płynęłyby tablice, a nie słowa.'),
    95: Q('A', 'Daty co tydzień od 1 stycznia: iterate() czy generate()?', ['iterate(), bo następna wynika z poprzedniej', 'generate(), bo to daty', 'Żadna, daty nie płyną', 'generate(), bo jest szybsza'], 'Stream.iterate(start, d -> d.plusWeeks(1)).limit(52).'),
    96: Q('A', 'Dlaczego mapToInt(...).sum() daje 0 dla pustej listy, a max() pudełko?', ['Suma niczego to 0, a największej nie ma', 'max() jest wolniejsze', 'sum() ma błąd', 'max() działa tylko na napisach'], 'Zero jako „największe z niczego” wprowadzałoby w błąd, np. przy samych ujemnych.'),
    97: Q('A', 'Lambda w filter() usuwa elementy z tej samej listy, z której płynie strumień. Co grozi?', ['ConcurrentModificationException lub zły wynik', 'Nic', 'Szybsze działanie', 'Błąd kompilacji'], 'Nie zmieniaj źródła w trakcie. Wynik zbierz do nowej listy.'),
    98: Q('B', 'Co wypisze:', ['[2, 1, 3] [2, 1, 3]', '[1, 2, 3] [2, 1, 3]', '[1, 2, 3] [1, 2, 3]', '[2, 1, 3] [1, 2, 3]'], 'sorted() w strumieniu układa tylko wynik. Zmieniłoby ją dopiero lista.sort(null).', M('', 'List<Integer> lista = new ArrayList<>(List.of(2, 1, 3));\nSystem.out.println(lista.stream().sorted().toList() + " " + lista);')),
    99: Q('A', 'Jak zbudowany jest każdy strumień?', ['Źródło, kroki pośrednie, krok końcowy', 'Pętla, warunek, lista', 'Krok końcowy, źródło', 'Klucz, wartość, wynik'], 'Kroków pośrednich może nie być wcale: lista.stream().count() też jest poprawne.'),
    100: Q('B', 'Co najlepiej zapamiętać o strumieniach?', ['To szybsze listy', 'To jednorazowy plan, który rusza na końcu', 'Zastępują wszystkie pętle', 'Zmieniają listę w miejscu'], 'Źródło zostaje nietknięte, a wynik dostajesz osobno.'),
  },
  grafiki: [
    { plik: 'q-leniwy', pytania: [5, 7, 27, 30, 79, 83], svg: ['przeplyw', { title: 'Kiedy strumień zaczyna pracować?',
      alt: 'stream, filter i map tylko budują plan. Dopiero toList uruchamia przepływ elementów.',
      steps: [{ code: 'stream()', lines: ['plan', 'nic nie płynie'], tone: 'brak' }, { code: 'filter()', lines: ['dopisany', 'do planu'], tone: 'brak' }, { code: 'map()', lines: ['dopisany', 'do planu'], tone: 'brak' }, { code: 'toList()', lines: ['start!', 'elementy płyną'], tone: 'ok' }], note: 'Zabraknie ostatniego kroku? Nie stanie się nic.' }] },
    { plik: 'q-ile', pytania: [11, 13, 19, 20, 24, 77], svg: ['warstwy', { title: 'Wchodzi 6 elementów. Ile wyjdzie?',
      alt: 'map zawsze 6, sorted 6, filter i distinct od zera lub jednego do 6, a flatMap dowolnie wiele.',
      rows: [{ name: 'map()', desc: 'każdy zamienia na jeden inny', tag: 'zawsze 6', tone: 'net' }, { name: 'sorted()', desc: 'zmienia tylko kolejność', tag: 'zawsze 6', tone: 'net' }, { name: 'filter()', desc: 'zostawia pasujące', tag: 'od 0 do 6', tone: 'host' }, { name: 'distinct()', desc: 'usuwa powtórki', tag: 'od 1 do 6', tone: 'host' }, { name: 'flatMap()', desc: 'z jednego może być zero lub wiele', tag: 'dowolnie', tone: 'vio' }], note: 'Typ elementów mogą zmienić tylko map() i flatMap().' }] },
    { plik: 'q-strona', pytania: [31, 32, 33, 34], svg: ['warstwy', { title: 'Trzecia strona po 20 produktów',
      alt: 'Strony pierwsza i druga to 40 pominiętych produktów, a trzecia to produkty od 41 do 60.',
      rows: [{ name: 'produkty 1–20', desc: 'strona 1', tag: 'skip', tone: 'brak' }, { name: 'produkty 21–40', desc: 'strona 2', tag: 'skip', tone: 'brak' }, { name: 'produkty 41–60', desc: 'strona 3', tag: 'limit(20)', tone: 'ok' }, { name: 'od 61', desc: 'dalsze strony', tag: 'nie bierzemy', tone: 'brak' }], note: 'skip(40).limit(20). Gdy produktów zabraknie, strona będzie krótsza.' }] },
    { plik: 'q-match', pytania: [35, 36, 37], svg: ['warstwy', { title: 'Oceny 5, 2, 4. Pytanie: n >= 3?',
      alt: 'anyMatch kończy na piątce z wynikiem true, allMatch na dwójce z wynikiem false, a noneMatch na piątce z wynikiem false.',
      rows: [{ name: 'anyMatch', desc: 'czy jakaś? 5 pasuje, koniec', tag: 'true', tone: 'ok' }, { name: 'allMatch', desc: 'czy wszystkie? 2 nie pasuje, koniec', tag: 'false', tone: 'no' }, { name: 'noneMatch', desc: 'czy żadna? 5 pasuje, koniec', tag: 'false', tone: 'no' }], note: 'Każda kończy, gdy tylko zna odpowiedź.' }] },
    { plik: 'q-reduce', pytania: [43, 44, 45, 48], svg: ['przeplyw', { title: 'reduce(10, Integer::sum) na 2, 3, 4',
      alt: 'Zaczyna od 10, dodaje 2 i ma 12, dodaje 3 i ma 15, dodaje 4 i ma 19.',
      steps: [{ code: '10', lines: ['wartość', 'początkowa'], tone: 'brak' }, { code: '10 + 2', lines: ['= 12'], tone: 'net' }, { code: '12 + 3', lines: ['= 15'], tone: 'net' }, { code: '15 + 4', lines: ['= 19'], tone: 'ok' }], note: 'Do zwykłej sumy zacznij od 0, do iloczynu od 1.' }] },
    { plik: 'q-flat', pytania: [51, 52, 53, 76, 94], svg: ['warstwy', { title: 'Dwie listy: [1, 2] i [3]',
      alt: 'map zostawia dwie osobne listy, a flatMap wysypuje z nich trzy liczby do jednego strumienia.',
      rows: [{ name: 'przed', desc: 'dwa elementy, każdy to lista', tag: '[1, 2] [3]', tone: 'net' }, { name: 'map(List::size)', desc: 'jeden wynik na listę', tag: '2 1', tone: 'host' }, { name: 'flatMap', desc: 'flatMap(List::stream)', tag: '1 2 3', tone: 'ok' }], note: 'flatMap: zamień każdy element na strumień i połącz je w jeden.' }] },
    { plik: 'q-zrodla', pytania: [55, 56, 57, 58, 59, 84, 95], svg: ['warstwy', { title: 'Strumienie bez końca',
      alt: 'iterate liczy następny z poprzedniego, generate woła lambdę od nowa. limit przed sorted działa, sorted przed limit nie kończy pracy.',
      rows: [{ name: 'iterate(1, n * 2)', desc: 'następny z poprzedniego', tag: '1, 2, 4, 8…', tone: 'net' }, { name: 'generate(losuj)', desc: 'każdy osobno', tag: '4, 1, 4, 6…', tone: 'vio' }, { name: 'limit, sorted', desc: 'najpierw ucina, potem sortuje', tag: 'działa', tone: 'ok' }, { name: 'sorted, limit', desc: 'czeka na wszystkie elementy', tag: 'bez końca', tone: 'no' }], note: 'Pierwsze dwa wiersze to źródła, dwa ostatnie to kolejność kroków.' }] },
    { plik: 'q-zakres', pytania: [62, 63, 64, 70], svg: ['warstwy', { title: 'Zakresy liczb',
      alt: 'range od 1 do 3 daje 1 i 2, rangeClosed daje 1, 2 i 3, a po boxed i toList powstaje lista Integer.',
      rows: [{ name: 'range(1, 3)', desc: 'bez ostatniej, jak i < 3', tag: '1, 2', tone: 'host' }, { name: 'rangeClosed(1, 3)', desc: 'z ostatnią, jak i <= 3', tag: '1, 2, 3', tone: 'net' }, { name: 'boxed()', desc: 'int zamienia na Integer', tag: 'można do listy', tone: 'ok' }], note: 'closed znaczy: zamknięty, razem z końcem.' }] },
    { plik: 'q-kolejnosc', pytania: [71, 78, 89], svg: ['warstwy', { title: 'Dwa najlepsze z tanich: kolejność kroków',
      alt: 'Dla ocen: drogi 9, drogi 8, tani 7, tani 6 kolejność filter, sorted, limit daje 7 i 6, a limit przed filter daje pusty wynik.',
      rows: [{ name: 'produkty', desc: 'drogi 9, drogi 8, tani 7, tani 6', tag: 'oceny', tone: 'net' }, { name: 'filter, limit', desc: 'zostaw tanie, weź dwa', tag: 'tani 7, tani 6', tone: 'ok' }, { name: 'limit, filter', desc: 'weź dwa najlepsze, zostaw tanie', tag: 'pusto', tone: 'no' }], note: 'Każdy krok widzi tylko to, co oddał poprzedni.' }] },
  ],
};
