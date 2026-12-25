// 03/02 Przechodzenie po kolekcjach
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz już listę, teraz trzeba przez nią przejść. Java daje na to pięć sposobów, od pętli `for` z licznikiem po `forEach` z lambdą. Zobaczysz, czym się różnią i dlaczego usuwanie elementów w trakcie przechodzenia bywa pułapką.' },
    { naglowek: 'Czym jest iteracja — i czym różni się Iterator od pętli for-each', tekst: 'Iteracja to przejście przez elementy kolekcji po kolei.\n\nPętla `for (String s : lista)` nie jest osobnym mechanizmem. Kompilator zamienia ją na kod z obiektem `Iterator`, którego możesz też użyć sam. Różnica: w for-each iteratora nie widać, więc nie możesz mu nic kazać. Mając go w zmiennej, możesz bezpiecznie usuwać elementy po drodze.\n\nWyjątkiem są tablice: dla nich for-each to zwykła pętla z licznikiem.' },
    { naglowek: 'Iterator jako zakładka przesuwana przez książkę', tekst: 'Iterator jest jak zakładka w książce. `hasNext()` pyta: „czy jest następna strona?”. `next()` przekłada zakładkę i pokazuje tę stronę. `remove()` wyrywa stronę, którą właśnie przeczytałeś, a zakładka nie gubi miejsca.\n\nfor-each to czytanie od deski do deski. Jeśli ktoś w tym czasie wyrwie stronę za twoimi plecami, numery przestaną się zgadzać i Java to zgłosi.' },
    { naglowek: 'Pięć sposobów iteracji — od najmniej do najbardziej deklaratywnego', tekst: 'Wybierz według tego, czego potrzebujesz po drodze:', kod: `for (int i = 0; ...)       -> potrzebny numer, chodzenie wstecz albo co drugi
for (T x : kolekcja)       -> zwykły odczyt po kolei (domyślny wybór)
Iterator<T>                -> usuwanie po drodze
ListIterator<T>            -> usuwanie, dodawanie, podmiana, także wstecz
kolekcja.forEach(lambda)   -> krótka czynność na każdym elemencie` },
    { naglowek: 'For z indeksem i for-each', tekst: 'Pętla z licznikiem zna numer elementu i może iść w dowolną stronę. for-each jest krótszy i trudniej się w nim pomylić, ale numeru nie podaje i nie wolno w nim dodawać ani usuwać elementów tej samej kolekcji.', kod: `List<String> imiona = new ArrayList<>(List.of("Anna", "Bartek", "Celina"));

for (int i = 0; i < imiona.size(); i++) {   // znasz numer
    System.out.println(i + ": " + imiona.get(i));
}

for (String imie : imiona) {                // sam element
    System.out.println("Imię: " + imie);
}` },
    { naglowek: 'Iterator: bezpieczne usuwanie podczas iteracji', tekst: 'Usuwamy liczby parzyste w trakcie przechodzenia po liście. O usunięcie prosimy iterator, a nie listę.', kod: `List<Integer> liczby = new ArrayList<>();
for (int i = 1; i <= 10; i++) liczby.add(i);

Iterator<Integer> it = liczby.iterator();
while (it.hasNext()) {
    int n = it.next();
    if (n % 2 == 0) {
        it.remove(); // usuwa element, który przed chwilą oddało next()
    }
}
System.out.println(liczby); // [1, 3, 5, 7, 9]` },
    { naglowek: 'Co dzieje się krok po kroku przy Iterator.remove()', tekst: '1. `iterator()` tworzy obiekt, który stoi przed pierwszym elementem.\n2. `hasNext()` sprawdza, czy jest coś dalej. Niczego nie przesuwa, więc możesz je wołać wiele razy.\n3. `next()` przechodzi nad jednym elementem, oddaje go i zapamiętuje jako ostatnio oddany.\n4. `remove()` usuwa właśnie ten element. Bez wcześniejszego `next()` albo drugi raz z rzędu rzuci `IllegalStateException`.\n5. Iterator poprawia swoją pozycję, więc następne `next()` niczego nie pominie.', grafika: { plik: 'kursor', svg: ['warstwy', {
      title: 'Iterator stoi między elementami listy [A, B, C]',
      alt: 'Na początku iterator stoi przed A. Po next stoi między A i B, po remove przed B, a kolejne next oddaje B.',
      rows: [{ name: 'iterator()', desc: '| A  B  C', tag: 'przed A', tone: 'net' }, { name: 'next()', desc: 'A | B  C', tag: 'oddaje A', tone: 'ok' }, { name: 'remove()', desc: '| B  C', tag: 'A znika', tone: 'no' }, { name: 'next()', desc: 'B | C', tag: 'oddaje B', tone: 'ok' }],
      note: 'Kreska to miejsce iteratora. Po remove() B nie zostało pominięte.' }] } },
    { naglowek: 'ListIterator: iteracja dwukierunkowa i modyfikacje w locie', tekst: '`ListIterator` to iterator tylko dla list. Umie więcej:\n- `hasPrevious()` i `previous()`: chodzenie wstecz,\n- `set(e)`: podmiana ostatnio oddanego elementu,\n- `add(e)`: wstawienie w miejscu, w którym stoi iterator,\n- `nextIndex()` i `previousIndex()`: numery sąsiadów.\n\nChcesz iść od końca? Zacznij od `lista.listIterator(lista.size())`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: 'for-each to większość pętli w kodzie Javy. `removeIf` zastępuje dziś prawie każde ręczne usuwanie iteratorem. `forEach` pojawia się najczęściej przy mapach (`mapa.forEach((k, v) -> ...)`) i strumieniach. Własny iterator piszesz rzadko: gdy twoja klasa ma działać w pętli for-each.' },
    { naglowek: 'Pułapka: modyfikacja listy wewnątrz pętli for-each', tekst: 'Lista liczy, ile razy coś do niej dodano lub z niej usunięto (`modCount`). Iterator zapamiętuje tę liczbę na starcie i sprawdza ją przy każdym `next()`. Gdy usuniesz element przez listę, liczby się różnią i następne `next()` rzuca `ConcurrentModificationException`.\n\nNazwa myli: zwykle nie chodzi o wątki, tylko o zmianę listy w jej własnej pętli. Sprawdzenie nie zawsze zadziała. Po usunięciu przedostatniego elementu pętla kończy się bez wyjątku i po cichu pomija ostatni.', grafika: { plik: 'modcount', svg: ['warstwy', {
      title: 'Skąd się bierze ConcurrentModificationException',
      alt: 'Lista i iterator zaczynają z tą samą liczbą zmian 6. Po lista.remove lista ma 7, a iterator dalej pamięta 6, więc next rzuca wyjątek.',
      rows: [{ name: 'start pętli', desc: 'lista: 6 zmian, iterator pamięta 6', tag: 'zgoda', tone: 'ok' }, { name: 'next()', desc: 'porównanie: 6 i 6', tag: 'oddaje element', tone: 'ok' }, { name: 'lista.remove(x)', desc: 'lista: 7, iterator dalej pamięta 6', tag: 'jeszcze cisza', tone: 'host' }, { name: 'next()', desc: 'porównanie: 7 i 6', tag: 'wyjątek', tone: 'no' }],
      note: 'it.remove() poprawia obie liczby naraz, dlatego jest bezpieczne.' }] } },
    { naglowek: 'list.remove() wewnątrz for-each', tekst: 'Samo usunięcie dwójki się uda. Wyjątek poleci chwilę później, gdy pętla poprosi o następny element.', kod: `List<Integer> liczby = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
for (int n : liczby) {
    if (n % 2 == 0) {
        liczby.remove(Integer.valueOf(n)); // zaraz potem ConcurrentModificationException
    }
}` },
    { naglowek: 'Naprawa: Iterator.remove() albo removeIf()', tekst: 'Gdy wystarczy sam warunek, użyj `removeIf`. Iterator przydaje się, gdy przy okazji robisz coś jeszcze, np. zapisujesz usunięte elementy albo kończysz po pierwszym.', kod: `List<Integer> liczby = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
liczby.removeIf(n -> n % 2 == 0);
System.out.println(liczby); // [1, 3, 5]

// to samo z iteratorem
List<Integer> inne = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
Iterator<Integer> it = inne.iterator();
while (it.hasNext()) {
    if (it.next() % 2 == 0) it.remove();
}
System.out.println(inne); // [1, 3, 5]` },
    { naglowek: 'Który sposób wybrać', tekst: '- Tylko czytasz: for-each.\n- Potrzebujesz numeru, chodzenia wstecz albo dwóch list naraz: `for` z licznikiem.\n- Usuwasz według warunku: `removeIf`.\n- Podmieniasz wszystkie elementy: `replaceAll`.\n- Usuwasz i robisz coś jeszcze: `Iterator`.\n- Wstawiasz po drodze: `ListIterator`.\n- Krótka czynność na każdym elemencie: `forEach`.\n\nPrzy `LinkedList` unikaj `get(i)` w pętli: za każdym razem idzie do elementu krok po kroku.' },
    { naglowek: 'Katalog metod: Iterator i ListIterator', tekst: 'Iterator (każda kolekcja, metoda `iterator()`):\n- `hasNext()`: czy jest coś dalej,\n- `next()`: następny element; gdy go nie ma, `NoSuchElementException`,\n- `remove()`: usuwa ostatnio oddany element; listy niezmienne odpowiadają `UnsupportedOperationException`.\n\nListIterator (tylko listy, metoda `listIterator()`), dodatkowo:\n- `hasPrevious()`, `previous()`: w tył,\n- `nextIndex()`, `previousIndex()`: numer elementu, który oddałoby `next()` lub `previous()`,\n- `set(e)`: podmienia ostatnio oddany element,\n- `add(e)`: wstawia element w bieżącym miejscu; następne `next()` go nie odda.\n\n`forEach(akcja)`: wykonuje akcję dla każdego elementu. Nie da się z niego wyjść przez `break`.', kod: `List<String> slowa = new ArrayList<>(List.of("hello", "world", "java"));

ListIterator<String> lit = slowa.listIterator();
while (lit.hasNext()) {
    int idx = lit.nextIndex();
    String slowo = lit.next();
    lit.set(slowo.toUpperCase()); // podmiana po drodze
    System.out.println(idx + ": " + slowo);
}
System.out.println(slowa); // [HELLO, WORLD, JAVA]

while (lit.hasPrevious()) {
    System.out.print(lit.previous() + " "); // JAVA WORLD HELLO
}

slowa.forEach(System.out::println); // referencja do metody zamiast lambdy` },
    { naglowek: 'Podsumowanie', tekst: 'Po kolekcji przejdziesz na pięć sposobów: `for` z licznikiem, for-each, `Iterator`, `ListIterator` i `forEach`. Domyślnie bierz for-each. Nie dodawaj i nie usuwaj elementów listy, po której właśnie idzie for-each: grozi to `ConcurrentModificationException` albo pominięciem elementu. Do usuwania użyj `removeIf` lub `it.remove()`.' },
  ],
  zamiany: [],
  zadania: {
    1: { hint: 'Licznik i to numer elementu, a list.get(i) oddaje sam element.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> list = List.of(10, 20, 30, 40, 50);
    int sum = 0;
    for (int i = 0; i < list.size(); i++) {
        System.out.println(i + ": " + list.get(i));
        sum += list.get(i);
    }
    System.out.println("Suma: " + sum); // 150
}` },
    2: { hint: 'for-each wystarczy: numer elementu nie jest tu potrzebny. „Dłuższe niż 5” to length() > 5.', solution: imp('List') + `public static void main(String[] args) {
    List<String> names = List.of("Anna", "Bartek", "Celina", "Damian");
    for (String name : names) System.out.println(name);

    System.out.println("Dłuższe niż 5 liter:");
    for (String name : names) {
        if (name.length() > 5) System.out.println(name); // Bartek, Celina, Damian
    }
}` },
    3: { hint: 'Wywołaj next() tylko raz w obiegu pętli i zapisz wynik w zmiennej. Każde next() bierze następny element.', solution: imp('ArrayList', 'Iterator', 'List') + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    for (int i = 1; i <= 10; i++) list.add(i);

    Iterator<Integer> it = list.iterator();
    while (it.hasNext()) {
        int n = it.next();
        if (n % 2 == 0) System.out.print(n + " "); // 2 4 6 8 10
    }
    System.out.println();
}` },
    4: { solution: imp('ArrayList', 'Iterator', 'List') + `public static void main(String[] args) {
    List<String> words = new ArrayList<>(List.of("java", "python", "js", "kotlin", "go", "c"));
    Iterator<String> it = words.iterator();
    while (it.hasNext()) {
        if (it.next().length() < 4) it.remove();
    }
    System.out.println(words); // [java, python, kotlin]
}` },
    5: { hint: 'lit.set(nowa) podmienia element, który przed chwilą oddało next().', solution: imp('ArrayList', 'List', 'ListIterator') + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4, 5));
    ListIterator<Integer> lit = list.listIterator();
    while (lit.hasNext()) {
        int n = lit.next();
        if (n % 2 != 0) lit.set(n * n);
    }
    System.out.println(list); // [1, 2, 9, 4, 25]
}` },
    6: { hint: 'Po dojściu do końca ten sam iterator może zawrócić: hasPrevious() i previous().', solution: imp('List', 'ListIterator') + `public static void main(String[] args) {
    ListIterator<String> lit = List.of("A", "B", "C", "D", "E").listIterator();
    System.out.print("Naprzód: ");
    while (lit.hasNext()) System.out.print(lit.next() + " ");     // A B C D E
    System.out.print("\\nWstecz: ");
    while (lit.hasPrevious()) System.out.print(lit.previous() + " "); // E D C B A
    System.out.println();
}` },
    7: { prompt: 'Lista liczb od 1 do 10. Użyj forEach z lambdą, aby wypisać kwadrat każdej liczby. Potem wypisz same liczby przez forEach z referencją do metody (System.out::println).', hint: 'n -> System.out.println(n) i System.out::println znaczą to samo. Referencji użyjesz, gdy element trafia do metody bez zmian.', solution: imp('ArrayList', 'List') + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    for (int i = 1; i <= 10; i++) list.add(i);
    list.forEach(n -> System.out.println(n * n));
    list.forEach(System.out::println);
}` },
    8: { solution: imp('ArrayList', 'List') + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>(List.of(-5, 3, -2, 7, -1, 0, 4, -8, 9));
    list.removeIf(n -> n < 0);
    System.out.println("Bez ujemnych: " + list); // [3, 7, 0, 4, 9]
    list.removeIf(n -> n == 0);
    System.out.println("Bez zera: " + list);     // [3, 7, 4, 9]
    list.removeIf(n -> n > 6);
    System.out.println("Bez > 6: " + list);      // [3, 4]
}` },
    9: { hint: 'Collections.reverse() odwraca tę samą listę, więc użyj go na kopii.', solution: imp('ArrayList', 'Collections', 'List', 'ListIterator') + `public static void main(String[] args) {
    List<Integer> list = List.of(1, 2, 3, 4, 5);

    System.out.print("Licznik wstecz: ");
    for (int i = list.size() - 1; i >= 0; i--) System.out.print(list.get(i) + " ");

    List<Integer> copy = new ArrayList<>(list);
    Collections.reverse(copy);
    System.out.print("\\nCollections.reverse: ");
    for (int n : copy) System.out.print(n + " ");

    System.out.print("\\nListIterator: ");
    ListIterator<Integer> lit = list.listIterator(list.size()); // start za ostatnim
    while (lit.hasPrevious()) System.out.print(lit.previous() + " ");
    System.out.println();
    // Od Javy 21 najkrócej: for (int n : list.reversed())
}` },
    10: { hint: 'Trzy bezpieczne sposoby: it.remove(), removeIf() oraz zebranie elementów do osobnej listy i removeAll() po pętli.', solution: imp('ArrayList', 'ConcurrentModificationException', 'Iterator', 'List') + `static List<Integer> numbers() { return new ArrayList<>(List.of(1, 2, 3, 4, 5, 6)); }

public static void main(String[] args) {
    List<Integer> list = numbers();
    try {
        for (Integer n : list) if (n % 2 == 0) list.remove(n);
    } catch (ConcurrentModificationException e) {
        System.out.println("Wyjątek, a lista jest już zepsuta: " + list); // [1, 3, 4, 5, 6]
    }

    List<Integer> l1 = numbers();
    Iterator<Integer> it = l1.iterator();
    while (it.hasNext()) if (it.next() % 2 == 0) it.remove();
    System.out.println("it.remove(): " + l1);

    List<Integer> l2 = numbers();
    l2.removeIf(n -> n % 2 == 0);
    System.out.println("removeIf(): " + l2);

    List<Integer> l3 = numbers(), toRemove = new ArrayList<>();
    for (int n : l3) if (n % 2 == 0) toRemove.add(n);
    l3.removeAll(toRemove); // dopiero po pętli
    System.out.println("zbierz i usuń: " + l3);
}` },
    11: { prompt: 'Lista {1..20}. Podczas jednej iteracji podziel ją na dwie nowe listy: parzyste i nieparzyste. Oryginału nie zmieniaj.', solution: imp('ArrayList', 'List') + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    for (int i = 1; i <= 20; i++) list.add(i);

    List<Integer> even = new ArrayList<>(), odd = new ArrayList<>();
    for (int n : list) (n % 2 == 0 ? even : odd).add(n);

    System.out.println("Parzyste: " + even);
    System.out.println("Nieparzyste: " + odd);
    System.out.println("Oryginał ma nadal " + list.size() + " liczb");
}` },
    12: { prompt: 'Lista: {1, 2, 3, 4, 5}. Użyj ListIteratora, aby po każdej liczbie > 2 wstawić jej kwadrat. Wynik: {1, 2, 3, 9, 4, 16, 5, 25}.', hint: 'lit.add(e) wstawia element zaraz za ostatnio oddanym. Następne next() go pominie, więc pętla nie będzie podnosić do kwadratu w nieskończoność.', solution: imp('ArrayList', 'List', 'ListIterator') + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4, 5));
    ListIterator<Integer> lit = list.listIterator();
    while (lit.hasNext()) {
        int n = lit.next();
        if (n > 2) lit.add(n * n);
    }
    System.out.println(list); // [1, 2, 3, 9, 4, 16, 5, 25]
}` },
    13: { hint: 'Trzymaj dwie listy: słowa bez powtórek i liczniki na tych samych miejscach. indexOf(słowo) powie, który licznik zwiększyć.', solution: imp('ArrayList', 'List') + `public static void main(String[] args) {
    String text = "the quick brown fox jumps over the lazy dog the fox";
    List<String> words = new ArrayList<>();
    List<Integer> counts = new ArrayList<>();
    for (String w : text.split(" ")) {
        int i = words.indexOf(w);
        if (i < 0) { words.add(w); counts.add(1); }
        else counts.set(i, counts.get(i) + 1);
    }
    for (int i = 0; i < words.size(); i++) System.out.println(words.get(i) + ": " + counts.get(i)); // the 3, fox 2, reszta 1
}` },
    14: { hint: 'Ostatni element nie ma następnego, więc pętla kończy się na i < size() - 1.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> list = List.of(3, 1, 4, 1, 5, 9, 2, 6);
    for (int i = 0; i < list.size() - 1; i++) {
        int current = list.get(i), next = list.get(i + 1);
        if (next > current) System.out.println(current + " -> " + next); // 1->4, 1->5, 5->9, 2->6
    }
}` },
    15: { hint: 'Jeden licznik dla obu list. Gdyby miały różną długość, idź tylko do krótszej: Math.min(a.size(), b.size()).', solution: imp('ArrayList', 'List') + `public static void main(String[] args) {
    List<Integer> a = List.of(1, 2, 3);
    List<String> b = List.of("raz", "dwa", "trzy");
    List<String> pairs = new ArrayList<>();
    for (int i = 0; i < Math.min(a.size(), b.size()); i++) pairs.add(a.get(i) + "=" + b.get(i));
    System.out.println(pairs); // [1=raz, 2=dwa, 3=trzy]
}` },
    16: { hint: 'Dokładaj do bieżącej paczki. Gdy się zapełni, odłóż ją do wyniku i zacznij nową. Nie zapomnij o ostatniej, niepełnej.', solution: imp('ArrayList', 'List') + `static <T> List<List<T>> chunks(List<T> list, int size) {
    List<List<T>> result = new ArrayList<>();
    List<T> current = new ArrayList<>();
    for (T item : list) {
        current.add(item);
        if (current.size() == size) {
            result.add(current);
            current = new ArrayList<>(); // nowa lista, a nie clear(): stara leży już w wyniku
        }
    }
    if (!current.isEmpty()) result.add(current);
    return result;
}

public static void main(String[] args) {
    List<Integer> list = List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
    for (List<Integer> chunk : chunks(list, 3)) System.out.println(chunk); // ostatnia: [10]
}` },
    17: { prompt: 'Lista: {2, 4, 6, 8, 10}. Iteruj i po każdym elemencie wypisz średnią z dotychczasowych. Po el. 1: 2.0, po el. 2: 3.0, po el. 3: 4.0...', hint: 'Pamiętaj sumę i liczbę elementów. Suma typu double, żeby dzielenie nie ucinało części po przecinku.', solution: imp('List') + `public static void main(String[] args) {
    double sum = 0;
    int count = 0;
    for (int n : List.of(2, 4, 6, 8, 10)) {
        sum += n;
        count++;
        System.out.println("Po el. " + count + ": " + sum / count); // 2.0, 3.0, 4.0, 5.0, 6.0
    }
}` },
    18: { prompt: 'Dwie listy: A={1,2,3}, B={4,5,6}. Wypisz wszystkie pary (a,b) z A×B i policz, ile par ma a+b > 7.', hint: 'Pętla w pętli: dla każdego a przejdź całe B. Wyjdzie 3 * 3 = 9 par.', solution: imp('List') + `public static void main(String[] args) {
    List<Integer> a = List.of(1, 2, 3), b = List.of(4, 5, 6);
    int above7 = 0;
    for (int x : a) {
        for (int y : b) {
            System.out.print("(" + x + "," + y + ") ");
            if (x + y > 7) above7++;
        }
        System.out.println();
    }
    System.out.println("Par z sumą > 7: " + above7); // 3: (2,6) (3,5) (3,6)
}` },
    19: { hint: 'Reszta z dzielenia zawraca na początek: 4 % 4 = 0, 5 % 4 = 1.', solution: imp('List') + `public static void main(String[] args) {
    List<String> list = List.of("A", "B", "C", "D");
    for (int i = 0; i < 12; i++) System.out.print(list.get(i % list.size()) + " "); // A B C D trzy razy
    System.out.println();
}` },
    20: { hint: 'Iterator nie umie podejrzeć elementu bez przesunięcia, więc trzymaj pobrane wartości w zmiennych x i y. null oznacza, że lista się skończyła.', solution: imp('ArrayList', 'Iterator', 'List') + `static Integer nextOrNull(Iterator<Integer> it) { return it.hasNext() ? it.next() : null; }

static List<Integer> merge(List<Integer> a, List<Integer> b) {
    Iterator<Integer> ia = a.iterator(), ib = b.iterator();
    Integer x = nextOrNull(ia), y = nextOrNull(ib);
    List<Integer> result = new ArrayList<>();
    while (x != null || y != null) {
        if (y == null || (x != null && x <= y)) { result.add(x); x = nextOrNull(ia); }
        else { result.add(y); y = nextOrNull(ib); }
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(merge(List.of(1, 3, 5, 7), List.of(2, 4, 6, 8))); // [1, 2, 3, 4, 5, 6, 7, 8]
    System.out.println(merge(List.of(5), List.of(1, 2, 9)));             // [1, 2, 5, 9]
}` },
    21: { prompt: 'Zaimplementuj klasę Range implements Iterable<Integer> z polami start, end (bez końca), step. Range(1, 10, 2) → iteruje: 1, 3, 5, 7, 9. Użyj wewnętrznej klasy RangeIterator implements Iterator<Integer>.', hint: 'Każde wywołanie iterator() musi dać nowy obiekt. Inaczej druga pętla po tym samym zakresie nic by nie wypisała.', solution: imp('Iterator', 'NoSuchElementException') + `class Range implements Iterable<Integer> {
    private final int start, end, step;
    Range(int start, int end, int step) {
        if (step <= 0) throw new IllegalArgumentException("Krok musi być dodatni");
        this.start = start; this.end = end; this.step = step;
    }
    @Override public Iterator<Integer> iterator() { return new RangeIterator(); }

    private class RangeIterator implements Iterator<Integer> {
        private int current = start; // widzi pola zakresu
        @Override public boolean hasNext() { return current < end; }
        @Override public Integer next() {
            if (!hasNext()) throw new NoSuchElementException();
            int value = current;
            current += step;
            return value;
        }
    }
}

public static void main(String[] args) {
    Range range = new Range(1, 10, 2);
    for (int n : range) System.out.print(n + " "); // 1 3 5 7 9
    System.out.println();
    for (int n : range) System.out.print(n + " "); // drugi raz to samo
    System.out.println();
}` },
    22: { hint: 'hasNext() musi sam poszukać następnego pasującego elementu i go zapamiętać. next() oddaje zapamiętany.', solution: imp('Iterator', 'List', 'NoSuchElementException', 'function.Predicate') + `class FilterIterator<T> implements Iterator<T> {
    private final Iterator<T> source;
    private final Predicate<T> predicate;
    private T found;
    private boolean ready; // osobna flaga, bo znaleziony element może być null

    FilterIterator(Iterator<T> source, Predicate<T> predicate) { this.source = source; this.predicate = predicate; }

    @Override public boolean hasNext() {
        while (!ready && source.hasNext()) {
            T candidate = source.next();
            if (predicate.test(candidate)) { found = candidate; ready = true; }
        }
        return ready;
    }
    @Override public T next() {
        if (!hasNext()) throw new NoSuchElementException();
        ready = false;
        return found;
    }
}

public static void main(String[] args) {
    Iterator<Integer> it = new FilterIterator<>(List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10).iterator(), n -> n % 3 == 0);
    while (it.hasNext()) System.out.print(it.next() + " "); // 3 6 9
    System.out.println();
}` },
    23: { hint: 'Tu nic nie trzeba szukać: każdemu elementowi źródła odpowiada jeden wynik.', solution: imp('Iterator', 'List', 'function.Function') + `class MapIterator<T, R> implements Iterator<R> {
    private final Iterator<T> source;
    private final Function<T, R> mapper;
    MapIterator(Iterator<T> source, Function<T, R> mapper) { this.source = source; this.mapper = mapper; }

    @Override public boolean hasNext() { return source.hasNext(); }
    @Override public R next() { return mapper.apply(source.next()); }
}

public static void main(String[] args) {
    Iterator<Integer> lengths = new MapIterator<>(List.of("hello", "world", "java").iterator(), String::length);
    while (lengths.hasNext()) System.out.print(lengths.next() + " "); // 5 5 4
    System.out.println();
}` },
    24: { prompt: 'Zaimplementuj prostą listę dwukierunkową z własnym iteratorem w obie strony. Węzły: prev, next, value. Iterator: hasNext, next, hasPrevious, previous.', hint: 'Iterator stoi między dwoma węzłami, więc pamiętaj oba: poprzedni i następny.', solution: imp('NoSuchElementException') + `class MyLinkedList<T> {
    private static class Node<T> {
        final T value;
        Node<T> prev, next;
        Node(T value) { this.value = value; }
    }
    private Node<T> head, tail;

    void add(T value) {
        Node<T> node = new Node<>(value);
        if (head == null) head = node;
        else { tail.next = node; node.prev = tail; }
        tail = node;
    }
    TwoWayIterator iterator() { return new TwoWayIterator(); }

    class TwoWayIterator {
        private Node<T> before = null, after = head; // sąsiedzi iteratora

        boolean hasNext() { return after != null; }
        boolean hasPrevious() { return before != null; }
        T next() {
            if (!hasNext()) throw new NoSuchElementException();
            before = after;
            after = after.next;
            return before.value;
        }
        T previous() {
            if (!hasPrevious()) throw new NoSuchElementException();
            after = before;
            before = before.prev;
            return after.value;
        }
    }
}

public static void main(String[] args) {
    MyLinkedList<String> list = new MyLinkedList<>();
    list.add("A");
    list.add("B");
    list.add("C");
    var it = list.iterator();
    while (it.hasNext()) System.out.print(it.next() + " ");         // A B C
    while (it.hasPrevious()) System.out.print(it.previous() + " "); // C B A
    System.out.println();
}` },
    25: { hint: 'Wystarczą dwie liczby w polach. next() oddaje pierwszą i przesuwa obie o krok. Pętlę ogranicz sam, bo hasNext() zawsze mówi true.', solution: imp('Iterator') + `class FibonacciIterator implements Iterator<Long> {
    private long a = 0, b = 1;
    @Override public boolean hasNext() { return true; } // ciąg się nie kończy
    @Override public Long next() {
        long result = a;
        a = b;
        b = result + b;
        return result;
    }
}

public static void main(String[] args) {
    Iterator<Long> fib = new FibonacciIterator();
    for (int i = 0; i < 15; i++) System.out.print(fib.next() + " "); // ... 233 377
    System.out.println();
    // long wystarcza na pierwsze 93 liczby, dalej potrzebny jest BigInteger
}` },
    26: { hint: 'peek() pobiera element ze źródła i odkłada go do pola. Następne next() oddaje odłożony, zamiast pobierać nowy.', solution: imp('Iterator', 'List') + `class PeekableIterator<T> implements Iterator<T> {
    private final Iterator<T> source;
    private T peeked;
    private boolean hasPeeked;
    PeekableIterator(Iterator<T> source) { this.source = source; }

    @Override public boolean hasNext() { return hasPeeked || source.hasNext(); }
    T peek() {
        if (!hasPeeked) { peeked = source.next(); hasPeeked = true; }
        return peeked;
    }
    @Override public T next() {
        T result = peek();
        hasPeeked = false;
        return result;
    }
}

public static void main(String[] args) {
    PeekableIterator<Integer> it = new PeekableIterator<>(List.of(1, 2, 3).iterator());
    System.out.println("peek: " + it.peek()); // 1
    System.out.println("peek: " + it.peek()); // 1
    System.out.println("next: " + it.next()); // 1
    System.out.println("next: " + it.next()); // 2
}` },
    27: { prompt: 'ZipIterator<A,B> łączy Iterator<A> i Iterator<B> w Iterator<Pair<A,B>>, gdzie Pair to rekord z dwiema wartościami. Kończy się, gdy którekolwiek źródło się wyczerpie. Przetestuj: zip({1,2,3}, {"a","b","c"}) i listy o różnej długości.', hint: 'Para istnieje tylko wtedy, gdy oba źródła mają jeszcze element: połącz oba hasNext() przez &&.', solution: imp('Iterator', 'List') + `record Pair<A, B>(A first, B second) { }

class ZipIterator<A, B> implements Iterator<Pair<A, B>> {
    private final Iterator<A> a;
    private final Iterator<B> b;
    ZipIterator(Iterator<A> a, Iterator<B> b) { this.a = a; this.b = b; }

    @Override public boolean hasNext() { return a.hasNext() && b.hasNext(); }
    @Override public Pair<A, B> next() { return new Pair<>(a.next(), b.next()); }
}

static void print(List<Integer> numbers, List<String> letters) {
    Iterator<Pair<Integer, String>> zip = new ZipIterator<>(numbers.iterator(), letters.iterator());
    while (zip.hasNext()) {
        Pair<Integer, String> p = zip.next();
        System.out.print("[" + p.first() + "," + p.second() + "] ");
    }
    System.out.println();
}

public static void main(String[] args) {
    print(List.of(1, 2, 3), List.of("a", "b", "c")); // [1,a] [2,b] [3,c]
    print(List.of(1, 2, 3), List.of("a"));           // [1,a]
}` },
    28: { prompt: 'CachingIterator<T> pamięta najwyżej N ostatnio odwiedzonych elementów. Metoda getCache() → List<T> zwraca je od najstarszego. Przetestuj z N=3 na liście {1..10}.', hint: 'Po każdym next() dopisz element na koniec bufora, a gdy jest ich więcej niż N, usuń pierwszy.', solution: imp('ArrayDeque', 'Deque', 'Iterator', 'List') + `class CachingIterator<T> implements Iterator<T> {
    private final Iterator<T> source;
    private final int size;
    private final Deque<T> cache = new ArrayDeque<>(); // tanio zabiera z początku
    CachingIterator(Iterator<T> source, int size) { this.source = source; this.size = size; }

    @Override public boolean hasNext() { return source.hasNext(); }
    @Override public T next() {
        T value = source.next();
        cache.addLast(value);
        if (cache.size() > size) cache.removeFirst();
        return value;
    }
    List<T> getCache() { return List.copyOf(cache); }
}

public static void main(String[] args) {
    CachingIterator<Integer> it = new CachingIterator<>(List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10).iterator(), 3);
    it.next();
    it.next();
    System.out.println("Po dwóch: " + it.getCache()); // [1, 2]
    while (it.hasNext()) it.next();
    System.out.println("Na końcu: " + it.getCache()); // [8, 9, 10]
}` },
    29: { prompt: 'Zaimplementuj węzeł drzewa binarnego (value, left, right). Napisz iterator in-order (lewy → węzeł → prawy) z użyciem stosu (ArrayDeque). Przetestuj na drzewie BST, w którym po lewej są mniejsze, a po prawej większe wartości.', hint: 'Idź w lewo do oporu i odkładaj węzły na stos. next() zdejmuje węzeł ze stosu i robi to samo dla jego prawego dziecka.', solution: imp('ArrayDeque', 'Deque', 'Iterator', 'NoSuchElementException') + `record TreeNode(int value, TreeNode left, TreeNode right) {
    static TreeNode leaf(int value) { return new TreeNode(value, null, null); }
}

class InOrderIterator implements Iterator<Integer> {
    private final Deque<TreeNode> stack = new ArrayDeque<>();
    InOrderIterator(TreeNode root) { pushLeft(root); }

    private void pushLeft(TreeNode node) {
        for (; node != null; node = node.left()) stack.push(node);
    }
    @Override public boolean hasNext() { return !stack.isEmpty(); }
    @Override public Integer next() {
        if (!hasNext()) throw new NoSuchElementException();
        TreeNode node = stack.pop();
        pushLeft(node.right());
        return node.value();
    }
}

public static void main(String[] args) {
    //      5
    //    3   8
    //   1 4
    TreeNode root = new TreeNode(5, new TreeNode(3, TreeNode.leaf(1), TreeNode.leaf(4)), TreeNode.leaf(8));
    Iterator<Integer> it = new InOrderIterator(root);
    while (it.hasNext()) System.out.print(it.next() + " "); // 1 3 4 5 8, czyli rosnąco
    System.out.println();
}` },
    30: { prompt: 'FlatMappingIterator<T> przyjmuje Iterator<List<T>> i przechodzi przez elementy wszystkich list, jakby były jedną. Przetestuj: [[1,2],[],[3],[4,5,6]] → 1,2,3,4,5,6.', hint: 'Trzymaj iterator bieżącej listy. Gdy się skończy, bierz następne listy, aż trafisz na niepustą: potrzebna jest pętla while, a nie if.', solution: imp('Collections', 'Iterator', 'List', 'NoSuchElementException') + `class FlatMappingIterator<T> implements Iterator<T> {
    private final Iterator<List<T>> outer;
    private Iterator<T> inner = Collections.emptyIterator();
    FlatMappingIterator(Iterator<List<T>> outer) { this.outer = outer; }

    @Override public boolean hasNext() {
        while (!inner.hasNext() && outer.hasNext()) inner = outer.next().iterator();
        return inner.hasNext();
    }
    @Override public T next() {
        if (!hasNext()) throw new NoSuchElementException();
        return inner.next();
    }
}

public static void main(String[] args) {
    List<List<Integer>> nested = List.of(List.of(1, 2), List.of(), List.of(3), List.of(4, 5, 6));
    Iterator<Integer> flat = new FlatMappingIterator<>(nested.iterator());
    while (flat.hasNext()) System.out.print(flat.next() + " "); // 1 2 3 4 5 6
    System.out.println();
}` },
  },
  quiz: {
    1: Q('B', 'Chcesz po prostu wypisać wszystkie imiona z listy. Od czego zacząć?', ['Od Iteratora', 'Od for-each', 'Od ListIteratora', 'Od while (true)'], 'for (String s : imiona) nie ma licznika ani warunku, więc nie ma się gdzie pomylić.'),
    2: Q('C', 'Przy każdym elemencie wypisujesz jego numer. Która pętla pasuje?', ['for-each', 'forEach z lambdą', 'for z licznikiem i', 'Iterator'], 'Licznik i jest jednocześnie numerem. W pozostałych musiałbyś liczyć go osobno.'),
    3: Q('B', 'for (String s : lista). Skąd wziąć numer elementu?', ['s.index()', 'Trzeba liczyć samemu', 'lista.current()', 'Z args'], 'for-each go nie zna. lista.indexOf(s) kusi, ale przy powtórkach zawsze poda pierwsze miejsce.'),
    4: Q('D', 'Co jest zaletą for-each?', ['Pozwala usuwać', 'Chodzi wstecz', 'Podaje numer', 'Nie wyjdziesz poza listę'], 'Nie ma indeksu, więc nie zrobisz błędu i <= size().'),
    5: Q('D', 'Co wypisze:', ['[1, 3, 4]', '[1, 2, 3, 4]', 'Nic', 'Wyjątek'], 'Dwójka znika, a pętla prosi o następny element i zauważa, że ktoś zmienił listę.', M('', 'List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4));\ntry {\n    for (Integer n : l) if (n == 2) l.remove(n);\n    System.out.println(l);\n} catch (ConcurrentModificationException e) {\n    System.out.println("Wyjątek");\n}')),
    6: Q('A', 'Co pozwala usuwać elementy w trakcie przechodzenia po liście?', ['it.remove()', 'l.remove() w for-each', 'l.clear() w pętli', 'break'], 'Prosisz iterator, więc wie o zmianie i nie gubi miejsca.'),
    7: Q('C', 'Który iterator umie iść do tyłu?', ['Iterator', 'Iterable', 'ListIterator', 'Scanner'], 'Ma previous() i hasPrevious(). Zwykły Iterator idzie tylko do przodu.'),
    8: Q('A', 'Od której Javy listy mają metodę forEach z lambdą?', ['8', '5', '11', '21'], 'Wtedy doszły lambdy. Java 5 dodała pętlę for-each, a to co innego mimo podobnej nazwy.'),
    9: Q('D', 'Czy HashSet ma listIterator()?', ['Tak', 'Tak, od Javy 21', 'Tylko gdy trzyma same liczby', 'Nie, mają go tylko listy'], 'Zbiór nie ma miejsc o numerach ani „poprzedniego” elementu.'),
    10: Q('A', 'Z której pętli nie wyjdziesz przez break?', ['l.forEach(x -> ...)', 'for z licznikiem', 'for-each', 'while z iteratorem'], 'W środku jest lambda, czyli osobna metoda. break się w niej nie skompiluje, a return kończy tylko jeden element.'),
    11: Q('D', 'Jak zacząć pętlę od ostatniego elementu?', ['int i = l.size(); i >= 0', 'int i = l.size(); i > 0', 'int i = -1; i < 0', 'int i = l.size() - 1; i >= 0'], 'Przy 5 elementach ostatni ma numer 4. A zacząłby od get(5) i rzucił wyjątek.'),
    12: Q('D', 'Lista ma 5 elementów. Ile obiegów zrobi for (int i = 0; i < l.size(); i++)?', ['4', '6', '0', '5'], 'i przyjmuje wartości 0, 1, 2, 3 i 4. Przy <= byłby szósty obieg i wyjątek.'),
    13: Q('D', 'Lista ma n elementów. Jaki numer ma ostatni?', ['n', 'n + 1', '0', 'n - 1'], 'Bo pierwszy ma 0. Dla pustej listy wychodzi -1, czyli ostatniego nie ma.'),
    14: Q('B', 'List<Integer> l. Czy zadziała for (int n : l)?', ['Nie, musi być Integer', 'Tak', 'Tylko z rzutowaniem', 'Tylko dla tablic'], 'Java sama rozpakuje Integer do int. Uwaga: jeśli na liście jest null, poleci NullPointerException.'),
    15: Q('C', 'Który zapis to for-each?', ['for (names : String n)', 'foreach (String n in names)', 'for (String n : names)', 'for (String n = names)'], 'Dwukropek czytaj jako „z”: dla każdego n z names. B to zapis z C#.'),
    16: Q('C', 'Co wypisze:', ['A B C', 'A B', 'A', 'B'], 'Przy B break kończy całą pętlę jeszcze przed wypisaniem.', M('', 'for (String s : List.of("A", "B", "C")) {\n    if (s.equals("B")) break;\n    System.out.print(s + " ");\n}')),
    17: Q('B', 'Co wypisze:', ['[X, X]', '[A, B]', '[X, B]', 'Wyjątek'], 's to osobna zmienna. Wpisujesz do niej coś nowego, a lista o tym nie wie. Do podmiany służy l.replaceAll().', M('', 'List<String> l = new ArrayList<>(List.of("A", "B"));\nfor (String s : l) s = "X";\nSystem.out.println(l);')),
    18: Q('B', 'Co wypisze:', ['Ala', 'Ala!', 'Wyjątek', '!'], 'Zmienna sb wskazuje ten sam obiekt co lista. append() zmienia obiekt, a nie zmienną.', M('', 'List<StringBuilder> l = List.of(new StringBuilder("Ala"));\nfor (StringBuilder sb : l) sb.append("!");\nSystem.out.println(l.get(0));')),
    19: Q('D', 'Lista urosła dziesięć razy. Ile dłużej potrwa pętla for-each?', ['Tyle samo', '2 razy', '100 razy', '10 razy'], 'Każdy element odwiedzasz raz. Zapisuje się to O(n).'),
    20: Q('D', 'Jak odwiedzić co drugi element?', ['for-each z krokiem 2', 'l.skip(2)', 'l.next(2)', 'i += 2 w pętli for'], 'Licznik przeskakuje 0, 2, 4. W for-each musiałbyś sam odliczać.'),
    21: Q('A', 'Jakie metody ma Iterator?', ['hasNext(), next(), remove()', 'get(), set(), add()', 'first(), last()', 'push(), pop()'], 'Pytasz, bierzesz, ewentualnie usuwasz. get() i set() z numerem to metody listy.'),
    22: Q('C', 'Wołasz hasNext() trzy razy z rzędu. Co się stanie?', ['Przeskoczysz trzy elementy', 'Drugie rzuci wyjątek', 'Nic, trzy razy ta sama odpowiedź', 'Lista się skróci'], 'hasNext() tylko sprawdza. Przesuwa next().'),
    23: Q('C', 'Co wypisze:', ['1 1 2 2', '1 2 3 4', '1 3', '2 4'], 'W jednym obiegu next() wołane jest dwa razy, więc co drugi element przepada. Zapisz wynik next() w zmiennej.', M('', 'Iterator<Integer> it = List.of(1, 2, 3, 4).iterator();\nwhile (it.hasNext()) {\n    System.out.print(it.next() + " ");\n    it.next();\n}')),
    24: Q('C', 'Co usuwa it.remove()?', ['Pierwszy element', 'Następny element', 'Ten, który przed chwilą oddało next()', 'Ostatni na liście'], 'Najpierw oglądasz, potem decydujesz. Dlatego next() musi być wcześniej.'),
    25: Q('C', 'Iterator<Integer> it = l.iterator(); it.remove(); Co się stanie?', ['Zniknie pierwszy', 'Nic', 'IllegalStateException', 'Nie skompiluje się'], 'Nic jeszcze nie zostało oddane, więc nie ma czego usuwać. Tak samo skończy się remove() dwa razy z rzędu.'),
    26: Q('A', 'Skąd wziąć iterator listy?', ['l.iterator()', 'new Iterator(l)', 'Iterator.of(l)', 'l.next()'], 'Iterator to interfejs, więc new nie zadziała. Każde wywołanie daje nowy, ustawiony na początku.'),
    27: Q('B', 'Co wypisze:', ['[1, 3]', '[]', '[2]', 'Wyjątek'], 'Po każdym next() wolno raz usunąć. Pętla robi to dla wszystkich.', M('', 'List<Integer> l = new ArrayList<>(List.of(1, 2, 3));\nIterator<Integer> it = l.iterator();\nwhile (it.hasNext()) {\n    it.next();\n    it.remove();\n}\nSystem.out.println(l);')),
    28: Q('C', 'Dlaczego w for-each nie napiszesz it.remove()?', ['for-each działa bez żadnego iteratora', 'Metoda remove() jest prywatna', 'Iterator jest, ale nie masz do niego zmiennej', 'Działa tylko na tablicach'], 'Kompilator tworzy go po cichu. Chcesz go używać, to utwórz go sam i weź while.'),
    29: Q('A', 'Co musi implementować klasa, żeby działała w for-each?', ['Iterable', 'Iterator', 'Serializable', 'Comparable'], 'Iterable umie dać iterator. Sam Iterator to już ten, który chodzi.'),
    30: Q('A', 'Zwykły Iterator doszedł do końca. Jak przejść listę jeszcze raz?', ['Pobrać nowy: l.iterator()', 'it.reset() na tym samym', 'Wołać it.previous()', 'Nie da się'], 'Iterator jest jednorazowy. Lista może ich wydać dowolnie wiele.'),
    31: Q('B', 'l.remove(x) w for-each. Która instrukcja naprawdę rzuca wyjątek?', ['l.remove(x)', 'Następne next()', 'Pierwsze next()', 'Klamra zamykająca'], 'Usunięcie się udaje. Dlatego po złapaniu wyjątku lista jest już zmieniona do połowy.'),
    32: Q('D', 'Skąd iterator wie, że ktoś zmienił listę?', ['Porównuje całą zawartość', 'Pyta system', 'Sprawdza, czy są wątki', 'Porównuje licznik zmian'], 'Lista zwiększa modCount przy add i remove. Iterator pamięta wartość ze startu.'),
    33: Q('B', 'Który sposób usuwania jest zły?', ['l.removeIf(...)', 'l.remove(x) w for-each', 'it.remove()', 'removeAll() po pętli'], 'Zmienia listę za plecami iteratora. Pozostałe albo go informują, albo czekają do końca pętli.'),
    34: Q('A', 'Co robi l.removeIf(s -> s.isBlank())?', ['Usuwa wszystkie puste napisy', 'Usuwa pierwszy pusty', 'Zostawia tylko puste', 'Zwraca nową listę'], 'Zmienia tę samą listę. Zwraca true, jeśli coś usunęło.'),
    35: Q('C', 'Sposób „zbierz i usuń”: co robisz po pętli?', ['l.clear()', 'l.sort(null)', 'l.removeAll(doUsuniecia)', 'l = null'], 'W pętli tylko zapisujesz, co ma zniknąć. Usuwasz, gdy nikt już po liście nie chodzi.'),
    36: Q('C', 'for (int i = 0; ...) l.remove(i). Wyjątku o zmianie nie ma, ale co grozi?', ['Lista się posortuje', 'Nic', 'Pominięcie elementu za usuniętym', 'Zniknie cała lista'], 'Następny wskoczył na miejsce i, a pętla poszła na i + 1. Usuwaj od końca albo użyj removeIf.'),
    37: Q('D', 'W for-each po liście a robisz b.add(x). Czy to bezpieczne?', ['Nie, nigdy', 'Tylko gdy b jest pusta', 'Tylko w try', 'Tak, bo b to inna lista'], 'Iterator pilnuje tylko tej listy, po której idzie. Pod warunkiem, że a i b to naprawdę dwie listy.'),
    38: Q('D', 'W for-each dodajesz element do tej samej listy. Co się stanie?', ['Pętla go odwiedzi', 'Nic', 'Trafi na początek', 'ConcurrentModificationException'], 'Dodanie też jest zmianą budowy listy. Bez tej kontroli pętla mogłaby nigdy się nie skończyć.'),
    39: Q('B', 'A co z l.set(0, "X") w for-each po ArrayList?', ['Też wyjątek', 'Zadziała', 'Nie skompiluje się', 'Doda element'], 'Podmiana nie zmienia liczby elementów, więc licznik zmian stoi. Czytelniej jest jednak użyć replaceAll().'),
    40: Q('B', 'Czym it.remove() różni się od l.remove(x) w środku pętli?', ['Jest dużo szybsze', 'Iterator wie o zmianie', 'Usuwa wszystkie powtórki', 'Niczym'], 'Poprawia swoją pozycję i zapamiętany licznik. Przy l.remove(x) dowiaduje się za późno.'),
    41: Q('D', 'Czego nie ma zwykły Iterator, a ma ListIterator?', ['next()', 'remove()', 'hasNext()', 'set() i add()'], 'Do tego chodzi wstecz i zna numery miejsc. Dostaniesz go przez l.listIterator().'),
    42: Q('A', 'Co wypisze:', ['[A, X, B]', '[X, A, B]', '[A, B, X]', '[A, B]'], 'Iterator stoi między A i B, więc tam trafia X.', M('', 'List<String> l = new ArrayList<>(List.of("A", "B"));\nListIterator<String> it = l.listIterator();\nit.next();\nit.add("X");\nSystem.out.println(l);')),
    43: Q('A', 'Co podmienia lit.set("X")?', ['Ostatnio oddany element', 'Następny element', 'Pierwszy element', 'Wszystkie'], 'Tak samo jak remove() odnosi się do tego, co już widziałeś.'),
    44: Q('A', 'lit.set("X") zaraz po utworzeniu iteratora. Co się stanie?', ['IllegalStateException', 'Podmieni pierwszy', 'Doda X na początku', 'Nic'], 'Nic jeszcze nie oddał, więc nie wie, co podmienić. Najpierw next() albo previous().'),
    45: Q('B', 'Chcesz iść ListIteratorem od końca. Jak go utworzyć?', ['l.listIterator(-1)', 'l.listIterator(l.size())', 'l.listIterator()', 'l.listIterator(0)'], 'Staje za ostatnim elementem, więc pierwsze previous() odda właśnie ten ostatni. Przy C i D hasPrevious() od razu da false.'),
    46: Q('B', 'Świeży l.listIterator(). Co odda nextIndex()?', ['-1', '0', '1', 'null'], 'To numer elementu, który da najbliższe next(). previousIndex() oddałoby teraz -1.'),
    47: Q('B', 'Dlaczego Set nie ma ListIteratora?', ['Bo trzyma za mało danych', 'Bo nie ma miejsc o numerach', 'Bo nie ma też iterator()', 'Bo jest final'], 'nextIndex() i add() w konkretnym miejscu nie miałyby tam sensu. Zwykły iterator() zbiór ma.'),
    48: Q('C', 'Co wypisze:', ['A B', 'B A', 'B B', 'A A'], 'next() przeszło nad B, a previous() wraca nad tym samym B. Dlatego oddaje je drugi raz.', M('', 'ListIterator<String> it = List.of("A", "B", "C").listIterator();\nit.next();\nSystem.out.print(it.next() + " ");\nSystem.out.println(it.previous());')),
    49: Q('B', 'Czy jednym ListIteratorem można iść raz w przód, raz w tył?', ['Nie, trzeba wybrać', 'Tak, do woli', 'Tylko raz zawrócić', 'Tylko w LinkedList'], 'Tak działa choćby „poprzedni” i „następny” w odtwarzaczu.'),
    50: Q('A', 'Po każdym elemencie chcesz wstawić przecinek jako nowy element. Czym?', ['ListIteratorem i add()', 'for-each i l.add()', 'forEach z lambdą', 'Zwykłym iteratorem'], 'Wstawiony element nie zostanie odwiedzony, więc pętla się skończy. B rzuci wyjątek.'),
    51: Q('D', 'l.forEach(x -> ...). Jaki interfejs realizuje ta lambda?', ['Supplier', 'Predicate', 'Function', 'Consumer'], 'Bierze element i nic nie oddaje. Predicate, który odpowiada tak lub nie, chce removeIf().'),
    52: Q('A', 'Co wypisze:', ['A C', 'A', 'A B C', 'Nic'], 'return kończy lambdę tylko dla B. Dla C zostaje ona wywołana od nowa, więc działa jak continue.', M('', 'List.of("A", "B", "C").forEach(s -> {\n    if (s.equals("B")) return;\n    System.out.print(s + " ");\n});')),
    53: Q('C', 'Jak krócej zapisać l.forEach(s -> System.out.println(s))?', ['l.forEach(println)', 'l.println()', 'l.forEach(System.out::println)', 'l.forEach(s)'], 'Dwa dwukropki wskazują gotową metodę. Element trafia do niej sam.'),
    54: Q('D', 'Lista zawiera listy zamówień z każdego dnia. Jak przejść po wszystkich zamówieniach?', ['Jedną pętlą', 'Przez get(0)', 'Przez clear()', 'Pętlą po dniach, a w niej pętlą po zamówieniach'], 'Zewnętrzna wybiera dzień, wewnętrzna przegląda jego listę. Pusty dzień po prostu nic nie zrobi.'),
    55: Q('C', 'Imiona są na jednej liście, wyniki na drugiej, w tej samej kolejności. Jak je wypisać parami?', ['Pętla w pętli', 'Dwie pętle po sobie', 'Jeden licznik i dla obu', 'imiona.addAll(wyniki)'], 'imiona.get(i) i wyniki.get(i) tworzą parę. A wypisałoby każde imię z każdym wynikiem.'),
    56: Q('B', 'Dzielisz listę 10 elementów na paczki po 3. Ile będzie paczek?', ['3', '4', '10', '7'], '3 + 3 + 3 + 1. Częsty błąd to zgubienie ostatniej, niepełnej.'),
    57: Q('C', 'Co trzeba pamiętać, żeby po każdej liczbie podać średnią dotychczasowych?', ['Wszystkie liczby', 'Tylko ostatnią', 'Sumę i ile ich było', 'Największą'], 'Suma podzielona przez liczbę. Nie trzeba za każdym razem sumować od nowa.'),
    58: Q('A', 'Lista ma 4 elementy. Który wypisze get(i % 4) dla i = 6?', ['Trzeci', 'Drugi', 'Szósty', 'Wyjątek'], '6 % 4 = 2, czyli miejsce 2, a więc trzeci. Reszta z dzielenia zawraca na początek.'),
    59: Q('A', 'Scalasz posortowane [1, 5] i [2, 3]. Co trafi do wyniku jako trzecie?', ['3', '5', '2', '1'], 'Najpierw 1, potem 2, a teraz wybór między 5 i 3. Zawsze mniejszy z dwóch pierwszych.'),
    60: Q('D', '3 kolory i 4 rozmiary. Ile razy wykona się środek pętli w pętli?', ['7', '4', '3', '12'], 'Dla każdego koloru przechodzisz wszystkie rozmiary. Przy dwóch listach po tysiąc robi się z tego milion.'),
    61: Q('C', 'Klasa Playlist implementuje Iterable<Song>. Co musi mieć?', ['get(int)', 'size()', 'iterator()', 'forEach()'], 'forEach() dostaje za darmo, bo interfejs ma gotową wersję. Resztę zrobi iterator.'),
    62: Q('D', 'for (Song s : playlist) nie kompiluje się. Czego brakuje klasie Playlist?', ['public', 'equals()', 'Konstruktora', 'implements Iterable<Song>'], 'Sama metoda iterator() nie wystarczy. Kompilator szuka interfejsu.'),
    63: Q('A', 'Gdzie wygodnie umieścić iterator własnej kolekcji?', ['W klasie wewnętrznej', 'W metodzie main', 'W pliku .txt', 'W interfejsie List'], 'Widzi stamtąd prywatne dane kolekcji, a świat zna tylko typ Iterator.'),
    64: Q('B', 'Iterator ma oddawać tylko liczby parzyste. Co jest w nim trudne?', ['next() musi policzyć wszystkie liczby od nowa', 'hasNext() musi poszukać następnej parzystej', 'Trzeba posortować', 'Trzeba skopiować listę'], 'To, że coś jeszcze jest, nie wystarczy: musi pasować. Znaleziony element trzeba przechować dla next().'),
    65: Q('B', 'Iterator zamienia każde słowo na jego długość. Co odda hasNext()?', ['Zawsze true', 'To samo co źródło', 'Długość słowa', 'false'], 'Słów i długości jest tyle samo, więc niczego nie trzeba szukać.'),
    66: Q('D', 'Iterator oddaje kolejne liczby Fibonacciego. Ile ich trzyma w pamięci?', ['Wszystkie', '100', 'Żadnej', 'Dwie'], 'Następna to suma dwóch ostatnich. Liczy dopiero wtedy, gdy ktoś poprosi (lazy).'),
    67: Q('A', 'Czym peek() różni się od next()?', ['Nie przechodzi dalej', 'Oddaje poprzedni', 'Usuwa element', 'Niczym'], 'Podglądasz i możesz się rozmyślić. Zwykły Iterator tego nie ma, trzeba go opakować.'),
    68: Q('B', 'Wołasz peek() dwa razy. Kiedy oba dadzą to samo?', ['Nigdy', 'Gdy pierwszy wynik został zapamiętany', 'Gdy lista jest pusta', 'Gdy elementy są równe'], 'Źródło umie tylko iść dalej. Opakowanie musi odłożyć pobrany element do pola.'),
    69: Q('A', 'Łączysz w pary listę 5 imion i listę 3 numerów. Ile par wyjdzie?', ['3', '5', '8', '15'], 'Dla czwartego imienia nie ma numeru. Iterator pyta oba źródła: a.hasNext() && b.hasNext().'),
    70: Q('A', 'Pamiętasz 3 ostatnio obejrzane produkty. Przychodzi czwarty. Co robisz?', ['Dodajesz go i usuwasz najstarszy', 'Nic', 'Czyścisz wszystko', 'Usuwasz najnowszy'], 'Bufor nigdy nie rośnie ponad 3. Do zabierania z początku najlepszy jest ArrayDeque.'),
    71: Q('A', 'Przechodzisz drzewo bez rekurencji. Gdzie odkładasz węzły, do których wrócisz?', ['Na stos', 'Do napisu', 'Do zbioru', 'Nigdzie'], 'Wracasz najpierw do ostatnio odłożonego. Rekurencja robi to samo na stosie wywołań.'),
    72: Q('B', 'Drzewo jest głębokie na milion węzłów. Co grozi wersji rekurencyjnej?', ['Zły wynik', 'StackOverflowError', 'Wolny dysk', 'Nic'], 'Stos wywołań jest mały. Własny stos leży na stercie, gdzie miejsca jest dużo więcej.'),
    73: Q('D', 'W drzewie BST (mniejsze po lewej) szukasz najmniejszej wartości. Jak iść?', ['W prawo do oporu', 'Raz w lewo, raz w prawo', 'Zostać w korzeniu', 'W lewo do oporu'], 'Od niej zaczyna się przejście in-order, które daje wartości rosnąco.'),
    74: Q('C', 'Iterator przechodzi po liście list. Bieżąca się skończyła, a następna jest pusta. Co robi?', ['Kończy', 'Oddaje null', 'Bierze jeszcze następną', 'Rzuca wyjątek'], 'Dlatego w środku musi być while, a nie if. Pusta lista na środku to typowy test takiego kodu.'),
    75: Q('D', 'Piszesz własny iterator. Co ma zrobić next(), gdy nic już nie ma?', ['Oddać null', 'Oddać ostatni', 'Zacząć od nowa', 'Rzucić NoSuchElementException'], 'Tak umówiono się w interfejsie Iterator. null mógłby być zwykłym elementem listy.'),
    76: Q('B', 'Dlaczego LinkedList umie iść wstecz?', ['Bo ma tablicę', 'Węzeł zna poprzednika i następnika', 'Bo zawsze trzyma elementy posortowane', 'Bo zapisuje historię'], 'Wystarczy pójść za strzałką prev. Lista ze strzałką tylko do przodu by tego nie umiała.'),
    77: Q('C', 'Iterator Fibonacciego oddał już milion liczb. Ile trwa następna?', ['Milion razy dłużej niż pierwsza', 'Dwa razy dłużej', 'Tyle co pierwsza', 'Nie da się'], 'To zawsze jedno dodawanie. Z typem long wynik byłby już dawno błędny, bo przekroczył zakres.'),
    78: Q('B', 'Czy hasNext() może zawsze oddawać true?', ['Nie, to błąd', 'Tak, gdy ciąg się nie kończy', 'Tylko dla zwykłych list', 'Tylko w kodzie testów'], 'Np. losowe liczby. Pętlę trzeba wtedy ograniczyć samemu, bo for-each nigdy się nie skończy.'),
    79: Q('A', 'Filtr szuka liczb większych od 100 na liście [1, 2, 3]. Co odda hasNext()?', ['false', 'true', 'null', 'Wyjątek'], 'Przejrzy wszystko i dopiero wtedy odpowie. Przy nieskończonym źródle szukałby bez końca.'),
    80: Q('A', 'Wewnętrzna klasa RangeIterator czyta pola start i end klasy Range. Dlaczego może?', ['Pamięta obiekt, z którego powstała', 'Pola są publiczne', 'Dziedziczy po Range', 'Kopiuje cały zakres'], 'Klasa wewnętrzna bez static ma ukrytą strzałkę do zewnętrznego obiektu.'),
    81: Q('A', 'ArrayList: for z licznikiem czy for-each. Który wybrać dla szybkości?', ['Różnica jest nieistotna', 'for jest 10 razy szybszy', 'for-each jest 10 razy szybszy', 'Zależy od typu elementów'], 'Oba czytają tę samą tablicę po kolei. Wybierz czytelniejszy.'),
    82: Q('B', 'LinkedList ma 100 000 elementów. Dlaczego pętla z get(i) jest bardzo wolna?', ['size() liczy od nowa', 'Każde get(i) idzie węzeł po węźle', 'Lista się sortuje', 'Tworzy kopie'], 'Do środka jest 50 000 kroków, i tak za każdym razem. for-each po prostu idzie do sąsiada.'),
    83: Q('B', 'Kiedy l.forEach(lambda) jest gorsze od pętli for-each?', ['Gdy lista ma tylko kilka elementów', 'Gdy chcesz przerwać albo zmieniać licznik', 'Gdy wypisujesz elementy', 'Nigdy'], 'Lambda nie zmieni zwykłej zmiennej z metody i nie zna break.'),
    84: Q('C', 'Pętla po n elementach. Która jej wersja robi mniej niż n kroków?', ['for z licznikiem', 'forEach', 'Żadna', 'Iterator'], 'Skoro każdy trzeba odwiedzić, nie da się inaczej. Mniej kroków da tylko break.'),
    85: Q('C', 'Duża ArrayList: usuwasz połowę przez it.remove(). Dlaczego removeIf() jest szybsze?', ['Nie sprawdza warunku', 'Usuwa losowo', 'Przesuwa resztę tylko raz', 'Działa na kopii'], 'it.remove() przy każdym usunięciu przesuwa wszystko, co stoi dalej. removeIf() układa listę na końcu.'),
    86: Q('D', 'W której liście it.remove() niczego nie przesuwa?', ['ArrayList', 'Arrays.asList()', 'List.of()', 'LinkedList'], 'Wystarczy przepiąć strzałki sąsiadów, a iterator już tam stoi. B i C w ogóle nie pozwolą usunąć.'),
    87: Q('A', 'Czy warto przed pętlą zapisać int n = l.size(), żeby było szybciej?', ['Nie, size() jest natychmiastowe', 'Tak, zawsze', 'Tak, dla długich list', 'Tylko w Javie 8'], 'Lista pamięta swoją liczbę elementów. Zapisana liczba mogłaby się za to zestarzeć, gdy usuwasz w pętli.'),
    88: Q('B', 'Dostajesz List<T> i nie wiesz, jaka to klasa. Która pętla jest bezpieczna dla szybkości?', ['for z get(i)', 'for-each', 'while z indexOf()', 'Żadna'], 'Iterator każdej listy zna najlepszą drogę po niej. get(i) byłoby fatalne, gdyby trafiła się LinkedList.'),
    89: Q('C', 'Iterator filtrujący opakowuje iterator listy. Kiedy pobierze pierwszy element?', ['Przy tworzeniu', 'Nigdy', 'Przy pierwszym hasNext() lub next()', 'Po skończeniu pętli'], 'Samo opakowanie nic nie kosztuje. Praca rusza, gdy ktoś zapyta. Tak samo działają strumienie.'),
    90: Q('C', 'Od czego zależy, czy get(i) w pętli to dobry pomysł?', ['Od typu elementów', 'Od wersji Javy', 'Od rodzaju listy', 'Od nazwy zmiennej'], 'W ArrayList trafia od razu, w LinkedList musi dojść. Ten sam kod, a różnica ogromna.'),
    91: Q('D', 'Które połączenie jest dobre?', ['for-each: usuwanie', 'forEach: chodzenie wstecz', 'Iterator: numer elementu', 'ListIterator: wstawianie po drodze'], 'Do usuwania jest removeIf(), do numerów licznik, a wstecz idzie pętla for lub ListIterator.'),
    92: Q('C', 'Co wypisze:', ['Wyjątek', '[1, 2, 3]', '[1, 3]', '[1]'], 'Usunięto przedostatni, więc pętla uznaje, że już skończyła, i wyjątku nie ma. Trójki nikt nie obejrzał, a błąd został ukryty.', M('', 'List<Integer> l = new ArrayList<>(List.of(1, 2, 3));\nfor (Integer n : l) {\n    if (n == 2) l.remove(n);\n}\nSystem.out.println(l);')),
    93: Q('B', 'Usuń z listy wszystkie null. Jak najkrócej?', ['l.remove(null)', 'l.removeIf(x -> x == null)', 'l.clear()', 'for-each i remove'], 'A usunie tylko pierwszy null. Zamiast lambdy można dać Objects::isNull.'),
    94: Q('D', 'Pętla ListIteratorem: po next() robisz add("X"). Czy X zostanie odwiedzony?', ['Tak, od razu', 'Tak, na końcu', 'Zależy od listy', 'Nie'], 'Iterator staje za wstawionym elementem. Dzięki temu pętla się nie zapętli.'),
    95: Q('D', 'Iterator filtrujący opakowany iteratorem zamieniającym. Co to przypomina?', ['Tablicę', 'HashMap', 'Rekurencję', 'Strumień: filter() i map()'], 'Strumienie to ten sam pomysł, tylko gotowy. Poznasz je w dalszych lekcjach tego rozdziału.'),
    96: Q('C', 'Kiedy zwykła pętla jest lepsza od strumienia?', ['Zawsze', 'Nigdy', 'Gdy zmieniasz listę i kilka zmiennych naraz', 'Gdy lista jest długa'], 'Strumień ma dawać wynik, a nie zmieniać świat dookoła. Pętla nie udaje, że jest czymś innym.'),
    97: Q('C', 'Plik ma 10 GB, a przetwarzasz go linia po linii. Dlaczego iterator tu pasuje?', ['Sortuje linie', 'Kompresuje plik', 'Trzyma w pamięci jedną linię', 'Czyta od końca'], 'Lista wymagałaby wczytania całości. Iterator podaje następny element dopiero na żądanie.'),
    98: Q('D', 'Pętla for-each po HashSet. Czego możesz być pewien?', ['Kolejności dodania', 'Kolejności alfabetycznej', 'Tego, że da się usuwać', 'Każdy element pojawi się raz'], 'Kolejność zależy od środka zbioru i może się zmienić. Zachowa ją LinkedHashSet.'),
    99: Q('D', 'Klikasz „wstecz” w przeglądarce. Jakiej struktury używa historia?', ['Zbioru', 'Kolejki', 'Tablicy int[]', 'Stosu'], 'Wracasz do ostatniej strony, potem do przedostatniej. Tak samo wraca się po gałęziach drzewa.'),
    100: Q('A', 'Jaką zasadę zapamiętać z tej lekcji?', ['Nie dodawaj i nie usuwaj z listy, po której idzie for-each', 'Do każdej pętli używaj jawnego Iteratora', 'Nigdy nie używaj licznika', 'Zawsze łap ConcurrentModificationException w try'], 'Łapanie wyjątku tylko ukrywa błąd, a lista zostaje poprawiona do połowy. Użyj removeIf().'),
  },
  grafiki: [
    { plik: 'q-wybor', pytania: [1, 2, 6, 10, 41, 91], svg: ['warstwy', { title: 'Który sposób co potrafi',
      alt: 'for z licznikiem podaje numer i chodzi wstecz, for-each tylko czyta, Iterator usuwa, ListIterator usuwa, wstawia i chodzi wstecz, a forEach nie pozwala przerwać.',
      rows: [{ name: 'for z licznikiem', desc: 'zna numer, idzie dowolnie', tag: 'break: tak', tone: 'net' }, { name: 'for-each', desc: 'sam odczyt, najprostszy zapis', tag: 'break: tak', tone: 'ok' }, { name: 'Iterator', desc: 'odczyt i usuwanie', tag: 'break: tak', tone: 'host' }, { name: 'ListIterator', desc: 'usuwanie, wstawianie, podmiana, wstecz', tag: 'break: tak', tone: 'vio' }, { name: 'forEach(lambda)', desc: 'czynność na każdym elemencie', tag: 'break: nie', tone: 'brak' }], note: 'Nie wiesz, co wybrać? Zacznij od for-each.' }] },
    { plik: 'q-next', pytania: [22, 23, 24, 25, 26], svg: ['warstwy', { title: 'Co robi każda metoda iteratora na liście [A, B]',
      alt: 'hasNext niczego nie przesuwa, next oddaje A i staje za nim, remove usuwa A, a drugie remove z rzędu rzuca wyjątek.',
      rows: [{ name: 'hasNext()', desc: '| A B, zostaje na miejscu', tag: 'true', tone: 'net' }, { name: 'next()', desc: 'A | B, przechodzi nad A', tag: 'A', tone: 'ok' }, { name: 'remove()', desc: '| B, usuwa oddane A', tag: 'A znika', tone: 'host' }, { name: 'remove()', desc: '| B, nic nowego nie oddano', tag: 'wyjątek', tone: 'no' }], note: 'Jedno next() pozwala na najwyżej jedno remove().' }] },
    { plik: 'q-cme', pytania: [5, 31, 32, 38, 40], svg: ['przeplyw', { title: 'Lista [1, 2, 3, 4], usuwamy 2 w for-each',
      alt: 'next oddaje 1, next oddaje 2, lista.remove zmienia licznik zmian listy, a następne next wykrywa różnicę i rzuca wyjątek.',
      steps: [{ code: 'next()', lines: ['oddaje 1'], tone: 'ok' }, { code: 'next()', lines: ['oddaje 2'], tone: 'ok' }, { code: 'l.remove(2)', lines: ['[1, 3, 4]', 'udało się'], tone: 'host' }, { code: 'next()', lines: ['licznik inny:', 'wyjątek'], tone: 'no' }], note: 'Wyjątek leci o krok później niż błąd, ale to l.remove() jest winne.' }] },
    { plik: 'q-przedostatni', pytania: [92], svg: ['warstwy', { title: 'Dlaczego wyjątku nie było: [1, 2, 3], znika przedostatni',
      alt: 'Po oddaniu dwójki iterator jest na miejscu 2. Po usunięciu lista ma 2 elementy, więc hasNext uznaje, że to koniec, a trójka zostaje pominięta.',
      rows: [{ name: 'next() oddaje 2', desc: 'iterator na miejscu 2, lista ma 3', tag: 'jest coś dalej', tone: 'ok' }, { name: 'l.remove(2)', desc: 'iterator na miejscu 2, lista ma 2', tag: 'równo', tone: 'host' }, { name: 'hasNext()', desc: '2 to już koniec listy', tag: 'false', tone: 'no' }, { name: 'trójka', desc: 'nikt jej nie obejrzał', tag: 'pominięta', tone: 'brak' }], note: 'Brak wyjątku nie dowodzi, że pętla jest dobra.' }] },
    { plik: 'q-pominiecie', pytania: [36], svg: ['przeplyw', { title: 'Lista [A, B, C], przy i = 0 usuwamy A',
      alt: 'Po usunięciu A na miejsce 0 wskakuje B, a licznik przechodzi na 1, gdzie stoi C. B nie zostało sprawdzone.',
      steps: [{ code: 'i = 0', lines: ['widzi A', 'usuwa'], tone: 'net' }, { code: '[B, C]', lines: ['B wskoczyło', 'na miejsce 0'], tone: 'host' }, { code: 'i = 1', lines: ['widzi C'], tone: 'ok' }, { code: 'B', lines: ['pominięte'], tone: 'no' }], note: 'Idąc od końca, przesuwasz tylko elementy już sprawdzone.' }] },
    { plik: 'q-listiterator', pytania: [42, 45, 46, 48, 94], svg: ['warstwy', { title: 'ListIterator stoi między elementami [A, B, C]',
      alt: 'listIterator() stoi przed A i nextIndex daje 0. Po dwóch next stoi za B. previous oddaje B i wraca. listIterator(3) stoi za C.',
      rows: [{ name: 'listIterator()', desc: '| A  B  C', tag: 'nextIndex: 0', tone: 'net' }, { name: 'next(), next()', desc: 'A  B | C', tag: 'oddał B', tone: 'ok' }, { name: 'previous()', desc: 'A | B  C', tag: 'znów B', tone: 'host' }, { name: 'listIterator(3)', desc: 'A  B  C |', tag: 'start od końca', tone: 'vio' }], note: 'add("X") wstawia X tam, gdzie kreska, i staje za nim.' }] },
    { plik: 'q-zmienna', pytania: [17, 18], svg: ['pamiec', { title: 'Zmienna pętli to druga strzałka do tego samego obiektu',
      alt: 'Lista i zmienna sb wskazują ten sam StringBuilder, dlatego append widać w liście. Przypisanie do zmiennej przestawia tylko jej strzałkę.',
      vars: [{ name: 'l', to: 0, row: 0 }, { name: 'sb', to: 1, row: 1 }], objects: [{ name: 'lista', lines: ['miejsce 0'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'StringBuilder', lines: ['Ala!'], col: 1, row: 1, tone: 'ok' }], note: 'sb.append() zmienia obiekt. sb = nowy zmienia tylko strzałkę sb.' }] },
    { plik: 'q-linked', pytania: [82, 88, 90], svg: ['warstwy', { title: 'Ile kroków, żeby przejść 100 000 elementów',
      alt: 'ArrayList z get i for-each oraz LinkedList z for-each potrzebują około 100 tysięcy kroków, a LinkedList z get około 2,5 miliarda.',
      rows: [{ name: 'ArrayList, get(i)', desc: 'od razu na miejscu', tag: '100 tys.', tone: 'ok' }, { name: 'ArrayList, for-each', desc: '  od razu na miejscu', tag: '100 tys.', tone: 'ok' }, { name: 'LinkedList, each', desc: 'krok do sąsiada', tag: '100 tys.', tone: 'ok' }, { name: 'LinkedList, get(i)', desc: 'od bliższego końca, za każdym razem', tag: '2,5 mld', tone: 'no' }], note: 'Średnio 25 000 kroków na jedno get(i), razy 100 000 wywołań.' }] },
    { plik: 'q-filtr', pytania: [64, 79, 89], svg: ['przeplyw', { title: 'Filtr „tylko parzyste” na [1, 3, 4]',
      alt: 'hasNext pobiera 1 i odrzuca, pobiera 3 i odrzuca, pobiera 4, odkłada je i odpowiada true. next oddaje odłożone 4.',
      steps: [{ code: '1', lines: ['nie pasuje'], tone: 'brak' }, { code: '3', lines: ['nie pasuje'], tone: 'brak' }, { code: '4', lines: ['pasuje,', 'odłożone'], tone: 'host' }, { code: 'true', lines: ['odpowiedź', 'hasNext()'], tone: 'ok' }], note: 'next() odda potem odłożoną czwórkę, bez ponownego szukania.' }] },
    { plik: 'q-drzewo', pytania: [71, 72, 73], svg: ['warstwy', { title: 'Przejście in-order: korzeń 5, po lewej 3 (dzieci 1 i 4), po prawej 8',
      alt: 'Na stosie leżą kolejno 5, 3, 1 z jedynką na górze. Zdejmowane są 1, 3, potem 4, 5 i 8, czyli wartości rosnąco.',
      rows: [{ name: 'start', desc: 'w lewo do oporu: 5, 3, 1', tag: 'stos: 1 3 5', tone: 'net' }, { name: 'next()', desc: 'zdejmuje 1', tag: 'stos: 3 5', tone: 'ok' }, { name: 'next()', desc: 'zdejmuje 3, odkłada jego prawe: 4', tag: 'stos: 4 5', tone: 'ok' }, { name: 'dalej', desc: 'zdejmuje 4, potem 5, na końcu 8', tag: 'stos pusty', tone: 'host' }], note: 'Wynik: 1 3 4 5 8, czyli rosnąco.' }] },
  ],
};
