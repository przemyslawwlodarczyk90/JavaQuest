// 04/07 Scanner
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const FP = ['io.IOException', 'nio.file.Files', 'nio.file.Path'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`readLine()` daje cały wiersz jako napis. `Scanner` potrafi więcej: wyjmie z tekstu słowo, liczbę albo wartość `true`. Czyta z klawiatury, z pliku i ze zwykłego napisu. Poznasz też jego dwie słynne pułapki: pusty wiersz po liczbie i kropkę, której polski Windows nie przyjmuje.' },
    { naglowek: 'Czym jest Scanner — i czym NIE jest', nowyNaglowek: 'Tekst pocięty na kawałki', tekst: '`Scanner` dzieli tekst na kawałki rozdzielone spacjami, tabulatorami i enterami. Taki kawałek nazywa się tokenem. `next()` oddaje go jako napis, a `nextInt()` od razu jako liczbę.\n\nKlasa jest w pakiecie `java.util`, a nie w `java.io`. Do dużych plików lepszy będzie `BufferedReader`, bo jest szybszy.' },
    { naglowek: 'Scanner jako urzędnik czytający formularz pole po polu', nowyNaglowek: 'Palec na kartce', tekst: 'Wyobraź sobie, że czytasz kartkę, przesuwając po niej palec. Po każdym słowie palec stoi tuż za nim. Następne czytanie zaczyna się dokładnie w tym miejscu. `Scanner` ma taki palec i każde `next...()` przesuwa go dalej.' },
    { naglowek: 'Trzy źródła, ten sam Scanner', nowyNaglowek: 'Skąd może czytać', tekst: 'Zmienia się tylko argument konstruktora:', kod: `new Scanner(System.in)            // klawiatura
new Scanner(Path.of("dane.txt"))  // plik
new Scanner("dane.txt")           // napis! czyta litery d, a, n, e...` },
    { naglowek: 'Wczytywanie z pliku z automatycznym typowaniem', nowyNaglowek: 'Czytanie pliku', tekst: 'W każdym wierszu pliku jest imię i wiek:', kod: `// Ala 25
// Jan 31
try (Scanner in = new Scanner(Path.of("osoby.txt"))) {
    while (in.hasNext()) {
        String imie = in.next();
        int wiek = in.nextInt();
        System.out.println(imie + " ma " + wiek + " lat");
    }
}` },
    { naglowek: 'Praktyczny przypadek: bezpieczna pętla z hasNextInt()', nowyNaglowek: 'Praktyka: pytaj, aż dostaniesz liczbę', tekst: '`hasNextInt()` sprawdza, czy następny kawałek jest liczbą, i nie przesuwa palca. Zły wpis trzeba usunąć przez `next()`, bo inaczej pętla utknie na nim na zawsze.', kod: `static int zapytajOWiek(Scanner in) {
    System.out.print("Ile masz lat? ");
    while (!in.hasNextInt()) {
        System.out.println(in.next() + " to nie liczba"); // usuwa zły wpis
        System.out.print("Ile masz lat? ");
    }
    return in.nextInt();
}` },
    { naglowek: 'Co dzieje się przy nextInt() + nextLine() (klasyczna pułapka)', nowyNaglowek: 'Pusty wiersz po liczbie', tekst: 'Użytkownik wpisuje `25`, enter, `Jan Nowak`, enter.\n\n1. `nextInt()` zabiera `25` i staje przed enterem.\n2. `nextLine()` zabiera resztę wiersza. Nic tam już nie ma, więc wynik jest pusty.\n3. Dopiero drugie `nextLine()` odda `Jan Nowak`.\n\nNaprawa: po `nextInt()` wywołaj jedno dodatkowe `nextLine()`. Możesz też czytać wszystko przez `nextLine()` i użyć `Integer.parseInt()`.', grafika: { plik: 'enter', svg: ['przeplyw', {
      title: 'Wejście: 25, enter, Jan Nowak',
      alt: 'nextInt daje 25 i staje przed enterem, pierwsze nextLine daje pusty napis, drugie Jan Nowak.',
      steps: [{ code: 'nextInt()', lines: ['daje 25', 'staje przed enterem'], tone: 'ok' }, { code: 'nextLine()', lines: ['daje ""', 'zabiera enter'], tone: 'no' }, { code: 'nextLine()', lines: ['daje', '"Jan Nowak"'], tone: 'ok' }],
      note: 'Środkowe wywołanie musi być, ale jego wynik wyrzucasz.' }] } },
    { naglowek: 'Scanner(System.in) — nigdy nie zamykaj go w trakcie działania programu', nowyNaglowek: 'Jeden Scanner do klawiatury', tekst: 'Utwórz jeden `Scanner(System.in)` i przekazuj go metodom jako parametr. Nie zamykaj go w połowie programu, bo zamkniesz też klawiaturę i nowy `Scanner` nic już nie odczyta. Drugi `Scanner` obok pierwszego też jest złym pomysłem: pierwszy bierze tekst na zapas i drugi może go nie zobaczyć.\n\n`Scanner` do pliku zamykaj zawsze.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Małe programy w terminalu: menu, kalkulator, quiz.\n- Zadania na uczelni i konkursowe.\n- Wyjmowanie liczb z krótkiego tekstu.\n- Krótkie skrypty do własnego użytku.' },
    { naglowek: 'Pułapka: InputMismatchException nie konsumuje błędnego tokenu', nowyNaglowek: 'Pułapka: zły wpis zostaje', tekst: 'Gdy `nextInt()` trafi na słowo, rzuca `InputMismatchException` i nie przesuwa palca. Następne `nextInt()` trafi na to samo słowo. Pętla, która tylko łapie wyjątek i próbuje znowu, nigdy się nie skończy.' },
    { naglowek: 'nextInt() na tekście, który nie jest liczbą', nowyNaglowek: 'Pętla bez końca', tekst: '`catch` nie usuwa złego wpisu.', kod: `Scanner in = new Scanner("abc 25");
while (true) {
    try {
        System.out.println(in.nextInt());
        break;
    } catch (InputMismatchException e) {
        System.out.println("spróbuj jeszcze raz"); // w kółko o „abc”
    }
}` },
    { naglowek: 'Naprawa: sprawdź hasNextInt() albo złap wyjątek', nowyNaglowek: 'Naprawa: usuń zły wpis', tekst: 'Najprościej sprawdzić przed odczytem i wyrzucić to, co nie pasuje.', kod: `Scanner in = new Scanner("abc 25");
while (!in.hasNextInt()) {
    in.next(); // usuwa „abc”
}
System.out.println(in.nextInt()); // 25` },
    { naglowek: 'Kiedy Scanner, a kiedy BufferedReader', nowyNaglowek: 'Scanner czy BufferedReader?', tekst: '- Klawiatura i krótkie dane z liczbami: `Scanner`.\n- Duży plik albo całe wiersze: `BufferedReader`.\n- Jeden wiersz do podzielenia: `split()`.\n- CSV i JSON: gotowa biblioteka.\n\nOd Javy 25 do prostych pytań wystarczy też `IO.readln("Imię: ")`.' },
    { naglowek: 'Katalog metod: Scanner', nowyNaglowek: 'Najważniejsze metody', tekst: 'Odczyt:\n- `next()`: jedno słowo,\n- `nextLine()`: reszta wiersza, bez entera,\n- `nextInt()`, `nextLong()`, `nextDouble()`, `nextBoolean()`: wartość danego typu.\n\nSprawdzanie bez przesuwania:\n- `hasNext()`, `hasNextLine()`, `hasNextInt()` i podobne.\n\nUstawienia:\n- `useDelimiter(",")`: co rozdziela kawałki,\n- `useLocale(Locale.US)`: kropka w ułamkach zamiast przecinka.\n\nNa komputerze z polskimi ustawieniami `nextDouble()` przyjmie `3,14`, a na `3.14` rzuci wyjątek.', grafika: { plik: 'kawalki', svg: ['warstwy', {
      title: 'Tekst: Ala ma 10 lat',
      alt: 'next daje Ala, następne next daje ma, nextInt daje 10, nextLine daje resztę ze spacją na początku.',
      rows: [{ name: 'next()', desc: 'pierwsze słowo', tag: '"Ala"', tone: 'ok' }, { name: 'next()', desc: 'drugie słowo', tag: '"ma"', tone: 'ok' }, { name: 'nextInt()', desc: 'liczba, gotowa do dodawania', tag: '10', tone: 'host' }, { name: 'nextLine()', desc: 'reszta, razem ze spacją na początku', tag: '"\u00a0lat"', tone: 'vio' }],
      note: 'Każde wywołanie zaczyna tam, gdzie skończyło poprzednie.' }] }, kod: `Scanner in = new Scanner("Ala,30,3.5");
in.useDelimiter(",");
in.useLocale(Locale.US);
System.out.println(in.next());       // Ala
System.out.println(in.nextInt());    // 30
System.out.println(in.nextDouble()); // 3.5` },
    { naglowek: 'Podsumowanie', tekst: '`Scanner` wyjmuje z tekstu słowa i liczby. Przed `nextInt()` sprawdź `hasNextInt()`, a zły wpis usuń przez `next()`. Między `nextInt()` a `nextLine()` wstaw dodatkowe `nextLine()`. Do klawiatury użyj jednego `Scanner` i nie zamykaj go po drodze. Przy ułamkach z kropką ustaw `Locale.US`.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Z napisu „Ala ma 10 lat” odczytaj dwa słowa i liczbę. Dodaj do liczby 1 i wypisz wynik. Co zostało nieprzeczytane?', hint: 'next(), next(), nextInt(). Resztę odda nextLine().', solution: imp('util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("Ala ma 10 lat");
    String name = in.next();
    in.next(); // „ma” pomijamy
    int age = in.nextInt();
    System.out.println(name + " za rok: " + (age + 1)); // Ala za rok: 11
    System.out.println("[" + in.nextLine() + "]");      // [ lat]
}` },
    2: { prompt: 'Odczytaj wiersz po wierszu tekst: „pierwszy”, pusty wiersz, „trzeci”. Numeruj je. Czy pusty też się liczy?', hint: 'while (in.hasNextLine()). Pusty wiersz to napis o długości 0.', solution: imp('util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("pierwszy\\n\\ntrzeci\\n");
    int number = 1;
    while (in.hasNextLine()) {
        System.out.println(number++ + ": " + in.nextLine()); // 2: jest pusty
    }
}` },
    3: { prompt: 'Z napisu „5 3.14 true” odczytaj int, double i boolean. Zadbaj, by działało też na komputerze z polskimi ustawieniami.', hint: 'Ustaw useLocale(Locale.US), bo inaczej kropka w 3.14 może dać wyjątek.', solution: imp('util.Locale', 'util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("5 3.14 true").useLocale(Locale.US);
    int i = in.nextInt();
    double d = in.nextDouble();
    boolean b = in.nextBoolean();
    System.out.println(i + " " + d + " " + b); // 5 3.14 true
}` },
    4: { prompt: 'Zsumuj liczby z napisu „3 7 2 9” pętlą z hasNextInt(). Sprawdź też „3 7 x 9” i wyjaśnij wynik.', hint: 'Pętla kończy się na pierwszym kawałku, który nie jest liczbą.', solution: imp('util.Scanner') + `static int sum(String text) {
    Scanner in = new Scanner(text);
    int sum = 0;
    while (in.hasNextInt()) sum += in.nextInt();
    return sum;
}

public static void main(String[] args) {
    System.out.println(sum("3 7 2 9")); // 21
    System.out.println(sum("3 7 x 9")); // 10, na x pętla się zatrzymała
}` },
    5: { prompt: 'Zapisz plik z wierszami „Jan 25”, „Ala 30”, „Bartek 22”. Odczytaj go przez Scanner i wypisz średni wiek.', hint: 'new Scanner(ścieżka) dla Path rzuca IOException. Zamknij go przez try ( ... ).', solution: imp(...FP, 'util.List', 'util.Scanner') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.write(file, List.of("Jan 25", "Ala 30", "Bartek 22"));
    int sum = 0, count = 0;
    try (Scanner in = new Scanner(file)) {
        while (in.hasNext()) {
            String name = in.next();
            int age = in.nextInt();
            System.out.println(name + " ma " + age);
            sum += age;
            count++;
        }
    }
    System.out.println("średnio " + (double) sum / count); // średnio 25.666666666666668
    Files.delete(file);
}` },
    6: { prompt: 'Z napisu „Jan Kowalski ma psa” wywołaj next(), a potem nextLine(). Wypisz wyniki w nawiasach [ ] i usuń zbędną spację.', hint: 'nextLine() oddaje resztę wiersza razem ze spacją na początku. Usunie ją strip().', solution: imp('util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("Jan Kowalski ma psa");
    String first = in.next();
    String rest = in.nextLine();
    System.out.println("[" + first + "]");        // [Jan]
    System.out.println("[" + rest + "]");         // [ Kowalski ma psa]
    System.out.println("[" + rest.strip() + "]"); // [Kowalski ma psa]
}` },
    7: { prompt: 'Policz słowa w tekście z kilkoma spacjami i enterami między nimi. Porównaj z text.split(" ").length.', hint: 'Scanner traktuje kilka spacji jak jedną, a split(" ") nie.', solution: imp('util.Scanner') + `public static void main(String[] args) {
    String text = "To  jest\\nmój   test";
    Scanner in = new Scanner(text);
    int count = 0;
    while (in.hasNext()) {
        in.next();
        count++;
    }
    System.out.println(count);                  // 4
    System.out.println(text.split(" ").length); // 6
}` },
    8: { prompt: 'Policz, ile razy występuje true w „true FALSE True nie true”. Pętla ma się zatrzymać na słowie, które nie jest wartością boolean. Wypisz to słowo.', hint: 'nextBoolean() nie zwraca uwagi na wielkość liter.', solution: imp('util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("true FALSE True nie true");
    int count = 0;
    while (in.hasNextBoolean()) {
        if (in.nextBoolean()) count++;
    }
    System.out.println(count);     // 2
    System.out.println(in.next()); // nie
}` },
    9: { prompt: 'Podziel „jabłko, banan,gruszka” po przecinku. Owoce mają nie mieć spacji na początku.', hint: 'Rozdzielacz może być wzorem: ",\\\\s*" to przecinek i dowolna liczba spacji.', solution: imp('util.Scanner') + `static void show(String delimiter) {
    Scanner in = new Scanner("jabłko, banan,gruszka").useDelimiter(delimiter);
    while (in.hasNext()) System.out.print("[" + in.next() + "]");
    System.out.println();
}

public static void main(String[] args) {
    show(",");      // [jabłko][ banan][gruszka]
    show(",\\\\s*"); // [jabłko][banan][gruszka]
}` },
    10: { prompt: 'Odczytaj plik przez Scanner w bloku try ( ... ). Po bloku spróbuj użyć go jeszcze raz i wypisz nazwę wyjątku.', hint: 'Zmienną utwórz przed blokiem i podaj w nawiasie: try (in).', solution: imp(...FP, 'util.List', 'util.Scanner') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.write(file, List.of("wiersz A", "wiersz B"));
    Scanner in = new Scanner(file);
    try (in) {
        while (in.hasNextLine()) System.out.println(in.nextLine());
    }
    try {
        in.nextLine();
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // Scanner closed
    }
    Files.delete(file);
}` },
    11: { prompt: 'Na tekście „20”, enter, „Jan Nowak” wywołaj nextInt(), a potem dwa razy nextLine(). Wypisz wyniki w nawiasach [ ].', hint: 'Pierwsze nextLine() zabierze tylko enter po liczbie.', solution: imp('util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("20\\nJan Nowak\\n");
    System.out.println(in.nextInt());              // 20
    System.out.println("[" + in.nextLine() + "]"); // []
    System.out.println("[" + in.nextLine() + "]"); // [Jan Nowak]
}` },
    12: { prompt: 'Odczytaj poprawnie wiek i pełne imię z tekstu „20”, enter, „Jan Nowak”. Zrób to na dwa sposoby: z dodatkowym nextLine() i z Integer.parseInt().', hint: 'Drugi sposób czyta wszystko przez nextLine(), więc pułapki w ogóle nie ma.', solution: imp('util.Scanner') + `public static void main(String[] args) {
    String text = "20\\nJan Nowak\\n";

    Scanner a = new Scanner(text);
    int ageA = a.nextInt();
    a.nextLine(); // zabiera enter
    System.out.println(a.nextLine() + " " + ageA); // Jan Nowak 20

    Scanner b = new Scanner(text);
    int ageB = Integer.parseInt(b.nextLine().strip());
    System.out.println(b.nextLine() + " " + ageB); // Jan Nowak 20
}` },
    13: { prompt: 'Wywołaj nextInt() dla „abc”, dla pustego napisu i dla „3000000000”. Wypisz nazwy wyjątków.', hint: 'Brak danych to inny wyjątek niż zły typ. Trzy miliardy nie mieszczą się w int.', solution: imp('util.NoSuchElementException', 'util.Scanner') + `public static void main(String[] args) {
    for (String text : new String[]{"abc", "", "3000000000"}) {
        try {
            System.out.println(new Scanner(text).nextInt());
        } catch (NoSuchElementException e) { // InputMismatchException to jej rodzaj
            System.out.println("[" + text + "] " + e.getClass().getSimpleName());
        }
    }
    // [abc] InputMismatchException, [] NoSuchElementException, [3000000000] InputMismatchException
    System.out.println(new Scanner("3000000000").nextLong()); // 3000000000
}` },
    14: { prompt: 'Dla „abc 42” pokaż, że po wyjątku zły wpis zostaje: wywołaj nextInt() dwa razy w try. Potem usuń go i odczytaj 42.', hint: 'Zły wpis usuwa next().', solution: imp('util.InputMismatchException', 'util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("abc 42");
    for (int i = 1; i <= 2; i++) {
        try {
            in.nextInt();
        } catch (InputMismatchException e) {
            System.out.println("próba " + i + ": nadal stoi przed abc");
        }
    }
    System.out.println("usuwam " + in.next()); // usuwam abc
    System.out.println(in.nextInt());          // 42
}` },
    15: { prompt: 'Z tekstu „25 abc 30 -5 xyz 18” zbierz poprawne wieki od 0 do 120 i osobno złe wpisy.', hint: 'Liczba spoza zakresu też jest złym wpisem.', solution: imp('util.ArrayList', 'util.List', 'util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("25 abc 30 -5 xyz 18");
    List<Integer> ages = new ArrayList<>();
    List<String> wrong = new ArrayList<>();
    while (in.hasNext()) {
        if (in.hasNextInt()) {
            int age = in.nextInt();
            if (age >= 0 && age <= 120) ages.add(age);
            else wrong.add(String.valueOf(age));
        } else {
            wrong.add(in.next());
        }
    }
    System.out.println(ages);  // [25, 30, 18]
    System.out.println(wrong); // [abc, -5, xyz]
}` },
    16: { prompt: 'Odczytaj plik z wierszami „Anna,30,Kraków”. Wiersze czytaj przez Scanner, a pola dziel przez split(). Wiersz bez trzech pól pomiń z komunikatem.', hint: 'split(",", -1) zachowa także puste pole na końcu.', solution: imp(...FP, 'util.List', 'util.Scanner') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".csv");
    Files.write(file, List.of("Anna,30,Kraków", "Jan,25", "Ola,28,Gdańsk"));
    try (Scanner in = new Scanner(file)) {
        for (int number = 1; in.hasNextLine(); number++) {
            String[] parts = in.nextLine().split(",", -1);
            if (parts.length != 3) {
                System.out.println("pomijam wiersz " + number); // 2
                continue;
            }
            System.out.println(parts[0] + ", lat " + parts[1] + ", " + parts[2]);
        }
    }
    Files.delete(file);
}` },
    17: { prompt: 'Zapisz 200 000 liczb, po jednej w wierszu. Porównaj czas sumowania przez Scanner i przez BufferedReader z Integer.parseInt(). Powtórz trzy razy.', hint: 'Obie sumy muszą być równe, inaczej porównanie nie ma sensu.', solution: imp('io.BufferedReader', ...FP, 'util.Random', 'util.Scanner') + `static long withScanner(Path file) throws IOException {
    long sum = 0;
    try (Scanner in = new Scanner(file)) {
        while (in.hasNextInt()) sum += in.nextInt();
    }
    return sum;
}

static long withReader(Path file) throws IOException {
    long sum = 0;
    try (BufferedReader in = Files.newBufferedReader(file)) {
        String line;
        while ((line = in.readLine()) != null) sum += Integer.parseInt(line);
    }
    return sum;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.write(file, new Random(42).ints(200_000, 0, 1000).mapToObj(String::valueOf).toList());
    for (int i = 0; i < 3; i++) {
        long start = System.nanoTime();
        long a = withScanner(file);
        long middle = System.nanoTime();
        long b = withReader(file);
        long end = System.nanoTime();
        System.out.println("Scanner " + (middle - start) / 1_000_000 + " ms, BufferedReader "
            + (end - middle) / 1_000_000 + " ms, sumy równe: " + (a == b));
    }
    Files.delete(file);
}` },
    18: { prompt: 'Odczytaj „1;Mysz;49.99” i kolejne produkty jednym Scannerem z rozdzielaczem: średnik lub koniec wiersza. Ma działać dla \\n i dla \\r\\n.', hint: 'Wzór ";|\\\\R": \\R oznacza dowolny koniec wiersza. Pamiętaj o Locale.US.', solution: imp('util.Locale', 'util.Scanner') + `public static void main(String[] args) {
    String text = "1;Mysz;49.99\\r\\n2;Klawiatura;149.99\\n3;Monitor;899.0\\n";
    Scanner in = new Scanner(text).useDelimiter(";|\\\\R").useLocale(Locale.US);
    double sum = 0;
    while (in.hasNextInt()) {
        int id = in.nextInt();
        String name = in.next();
        double price = in.nextDouble();
        sum += price;
        System.out.println(id + ": " + name + " " + price);
    }
    System.out.printf(Locale.US, "razem %.2f%n", sum); // razem 1098.98
}` },
    19: { prompt: 'Sumuj liczby aż do -1. Sprawdź „5 8 12 -1 20” oraz „5 8”, gdzie -1 w ogóle nie ma.', hint: 'Warunek hasNextInt() ochroni przed wyjątkiem, gdy zabraknie danych.', solution: imp('util.Scanner') + `static int sumUntilMinusOne(String text) {
    Scanner in = new Scanner(text);
    int sum = 0;
    while (in.hasNextInt()) {
        int number = in.nextInt();
        if (number == -1) break;
        sum += number;
    }
    return sum;
}

public static void main(String[] args) {
    System.out.println(sumUntilMinusOne("5 8 12 -1 20")); // 25
    System.out.println(sumUntilMinusOne("5 8"));          // 13
}` },
    20: { prompt: 'Każdy wiersz to oceny jednego ucznia: „80 90 75”, „60 70”, pusty, „100”. Policz średnią osobno dla każdego. Dla pustego wypisz „brak ocen”.', hint: 'Wiersz czytaj przez nextLine(), a liczby z niego nowym Scannerem.', solution: imp('util.Scanner') + `public static void main(String[] args) {
    Scanner lines = new Scanner("80 90 75\\n60 70\\n\\n100\\n");
    for (int student = 1; lines.hasNextLine(); student++) {
        Scanner numbers = new Scanner(lines.nextLine());
        int sum = 0, count = 0;
        while (numbers.hasNextInt()) {
            sum += numbers.nextInt();
            count++;
        }
        System.out.println("uczeń " + student + ": "
            + (count == 0 ? "brak ocen" : (double) sum / count));
    }
    // 81.66666666666667, 65.0, brak ocen, 100.0
}` },
    21: { prompt: 'Sprawdź formularz: w wierszu imię, wiek i e-mail. Zbierz osobno poprawne wpisy i błędy z numerem wiersza. Dane: „Jan 25 jan@test.pl”, „Anna abc a@test.pl”, „Ola 30”, „Ewa 20 ewa.pl”.', hint: 'Przed każdym odczytem sprawdź hasNextInt() lub hasNext().', solution: imp('util.ArrayList', 'util.List', 'util.Scanner') + `static String error(String line) {
    Scanner in = new Scanner(line);
    if (!in.hasNext()) return "brak imienia";
    in.next();
    if (!in.hasNextInt()) return "zły wiek";
    in.nextInt();
    if (!in.hasNext()) return "brak e-maila";
    if (!in.next().contains("@")) return "zły e-mail";
    return null;
}

public static void main(String[] args) {
    Scanner lines = new Scanner("Jan 25 jan@test.pl\\nAnna abc a@test.pl\\nOla 30\\nEwa 20 ewa.pl");
    List<String> valid = new ArrayList<>(), errors = new ArrayList<>();
    for (int number = 1; lines.hasNextLine(); number++) {
        String line = lines.nextLine();
        String error = error(line);
        if (error == null) valid.add(line);
        else errors.add(number + ": " + error);
    }
    System.out.println(valid);  // [Jan 25 jan@test.pl]
    System.out.println(errors); // [2: zły wiek, 3: brak e-maila, 4: zły e-mail]
}` },
    22: { prompt: 'Zrób menu: 1 raport, 2 dodaj, 5 wyjście. Czytaj wybory z „1”, „x”, „2”, „9”, „5”, „1”. Złe wpisy mają dać komunikat, a po 5 program kończy.', hint: 'Metoda run(Scanner) zadziała tak samo z System.in.', solution: imp('util.Scanner') + `static void run(Scanner in) {
    while (in.hasNext()) {
        switch (in.next()) {
            case "1" -> System.out.println("raport");
            case "2" -> System.out.println("dodano");
            case "5" -> {
                System.out.println("do widzenia");
                return;
            }
            default -> System.out.println("nie ma takiej opcji");
        }
    }
}

public static void main(String[] args) {
    run(new Scanner("1\\nx\\n2\\n9\\n5\\n1"));
    // raport, nie ma takiej opcji, dodano, nie ma takiej opcji, do widzenia
    // z klawiatury: run(new Scanner(System.in));
}` },
    23: { prompt: 'Wyjmij wszystkie liczby z tekstu „Cena: 19.99 zł, ilość: 3 szt., rabat 10%”. Zwróć też 10, choć stoi przy nim znak %.', hint: 'hasNextDouble() nie rozpozna „10%”. Zamiast tego użyj findAll("\\\\d+(\\\\.\\\\d+)?").', solution: imp('util.List', 'util.Scanner') + `static List<Double> numbers(String text) {
    return new Scanner(text).findAll("\\\\d+(\\\\.\\\\d+)?")
        .map(match -> Double.parseDouble(match.group()))
        .toList();
}

public static void main(String[] args) {
    System.out.println(numbers("Cena: 19.99 zł, ilość: 3 szt., rabat 10%")); // [19.99, 3.0, 10.0]
    System.out.println(numbers("bez liczb")); // []
}` },
    24: { prompt: 'Odczytaj operacje „wpłata 500” i „wypłata 120” z pliku i policz saldo. Nieznany rodzaj lub zła kwota mają rzucić wyjątek z numerem wiersza.', hint: 'Każdy wiersz czytaj osobnym Scannerem.', solution: imp(...FP, 'util.List', 'util.Scanner') + `static long balance(Path file) throws IOException {
    long balance = 0;
    try (Scanner lines = new Scanner(file)) {
        for (int number = 1; lines.hasNextLine(); number++) {
            Scanner line = new Scanner(lines.nextLine());
            String type = line.hasNext() ? line.next() : "";
            if (!line.hasNextLong()) throw new IOException("wiersz " + number + ": zła kwota");
            long amount = line.nextLong();
            balance += switch (type) {
                case "wpłata" -> amount;
                case "wypłata" -> -amount;
                default -> throw new IOException("wiersz " + number + ": nieznane " + type);
            };
        }
    }
    return balance;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.write(file, List.of("wpłata 500", "wypłata 120", "wpłata 300"));
    System.out.println(balance(file)); // 680
    Files.write(file, List.of("wpłata 500", "przelew 10"));
    try {
        balance(file);
    } catch (IOException e) {
        System.out.println(e.getMessage()); // wiersz 2: nieznane przelew
    }
    Files.delete(file);
}` },
    25: { prompt: 'Odpowiedzi ucznia to „1 A 2 c 4 B”: numer pytania i litera. Poprawne: A, B, B, A. Policz wynik w procentach. Pytanie bez odpowiedzi jest błędne, a wielkość liter nie ma znaczenia.', hint: 'Dziel przez liczbę wszystkich pytań. Znak: next().toUpperCase().charAt(0).', solution: imp('util.Scanner') + `public static void main(String[] args) {
    char[] correct = {'A', 'B', 'B', 'A'};
    Scanner in = new Scanner("1 a 2 c 4 A 9 B");
    int points = 0;
    while (in.hasNextInt()) {
        int question = in.nextInt();
        char answer = in.next().toUpperCase().charAt(0);
        if (question < 1 || question > correct.length) {
            System.out.println("nie ma pytania " + question); // 9
        } else if (correct[question - 1] == answer) {
            points++;
        }
    }
    System.out.println(100 * points / correct.length + "%"); // 50%
}` },
    26: { prompt: 'Policz słowa w „To jest test. Test w Javie! Java jest łatwa.” bez znaków przestankowych i bez względu na wielkość liter. Wypisz od najczęstszego, przy remisie alfabetycznie.', hint: 'useDelimiter("[^\\\\p{L}]+") dzieli po wszystkim, co nie jest literą, także polską.', solution: imp('util.HashMap', 'util.Map', 'util.Scanner') + `public static void main(String[] args) {
    Scanner in = new Scanner("To jest test. Test w Javie! Java jest łatwa.")
        .useDelimiter("[^\\\\p{L}]+");
    Map<String, Integer> counts = new HashMap<>();
    while (in.hasNext()) counts.merge(in.next().toLowerCase(), 1, Integer::sum);
    counts.entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed()
            .thenComparing(Map.Entry.comparingByKey()))
        .forEach(e -> System.out.println(e.getKey() + " " + e.getValue()));
    // jest 2, test 2, java 1, javie 1, to 1, w 1, łatwa 1
}` },
    27: { prompt: 'Trzy pliki zawierają wyniki sprzedaży z trzech dni. Policz sumę każdego i łączną. Jeden plik nie istnieje: wypisz ostrzeżenie i licz dalej.', hint: 'new Scanner(path) dla brakującego pliku rzuca NoSuchFileException.', solution: imp(...FP, 'nio.file.NoSuchFileException', 'util.Scanner') + `public static void main(String[] args) throws IOException {
    Path dir = Files.createTempDirectory("sprzedaz");
    Files.writeString(dir.resolve("dzien1.txt"), "100 50 25");
    Files.writeString(dir.resolve("dzien3.txt"), "300\\n150\\n75");
    long total = 0;
    for (int day = 1; day <= 3; day++) {
        Path file = dir.resolve("dzien" + day + ".txt");
        long sum = 0;
        try (Scanner in = new Scanner(file)) {
            while (in.hasNextInt()) sum += in.nextInt();
            System.out.println("dzień " + day + ": " + sum);
        } catch (NoSuchFileException e) {
            System.out.println("dzień " + day + ": brak pliku");
        }
        total += sum;
    }
    System.out.println("razem " + total); // 175 + 525 = 700
    Files.delete(dir.resolve("dzien1.txt"));
    Files.delete(dir.resolve("dzien3.txt"));
    Files.delete(dir);
}` },
    28: { prompt: 'Wykonaj polecenia „ADD 5”, „MUL 3”, „SUB 4”, „RESET”, „ADD x”, „ADD 7”, każde w osobnym wierszu. Zły wiersz pomiń, wypisz komunikat i licz dalej.', hint: 'Czytaj wierszami. Zły argument w jednym wierszu nie zepsuje wtedy następnego.', solution: imp('util.Scanner') + `static int execute(int value, String line) {
    Scanner in = new Scanner(line);
    String command = in.next();
    if (command.equals("RESET")) return 0;
    if (!in.hasNextInt()) throw new IllegalArgumentException("brak liczby: " + line);
    int number = in.nextInt();
    return switch (command) {
        case "ADD" -> value + number;
        case "SUB" -> value - number;
        case "MUL" -> value * number;
        default -> throw new IllegalArgumentException("nieznane polecenie: " + line);
    };
}

public static void main(String[] args) {
    Scanner script = new Scanner("ADD 5\\nMUL 3\\nSUB 4\\nRESET\\nADD x\\nADD 7");
    int value = 0;
    while (script.hasNextLine()) {
        String line = script.nextLine();
        try {
            value = execute(value, line);
            System.out.println(line + " = " + value); // 5, 15, 11, 0, potem 7
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage()); // brak liczby: ADD x
        }
    }
}` },
    29: { prompt: 'Odczytaj CSV: nazwa, cena, ilość. Zbierz poprawne rekordy, a odrzucone wiersze pokaż z powodem. Dane: „Mysz,49.99,10”, „Klawiatura,abc,5”, „Monitor,899.0,-3”, „Kamera,199.0”.', hint: 'Double.parseDouble() zawsze oczekuje kropki, bez względu na kraj.', solution: imp('util.ArrayList', 'util.List', 'util.Scanner') + `record Product(String name, double price, int count) { }

static Product parse(String line) {
    String[] parts = line.split(",", -1);
    if (parts.length != 3) throw new IllegalArgumentException("pól: " + parts.length);
    double price = Double.parseDouble(parts[1]);
    int count = Integer.parseInt(parts[2]);
    if (count < 0) throw new IllegalArgumentException("ujemna ilość");
    return new Product(parts[0], price, count);
}

public static void main(String[] args) {
    Scanner in = new Scanner("Mysz,49.99,10\\nKlawiatura,abc,5\\nMonitor,899.0,-3\\nKamera,199.0");
    List<Product> products = new ArrayList<>();
    while (in.hasNextLine()) {
        String line = in.nextLine();
        try {
            products.add(parse(line));
        } catch (IllegalArgumentException e) { // także NumberFormatException
            System.out.println("odrzucam " + line + " (" + e.getMessage() + ")");
        }
    }
    System.out.println(products); // [Product[name=Mysz, price=49.99, count=10]]
}` },
    30: { prompt: 'Zrób kalkulator ze stosem: „PUSH 5”, „PUSH 3”, „ADD”, „PUSH 2”, „MUL”, „PRINT”. Obsłuż ADD, SUB, MUL i DIV. Gdy na stosie jest za mało liczb, wypisz komunikat, nie gubiąc stosu.', hint: 'Najpierw zdejmujesz drugą liczbę, potem pierwszą. Rozmiar sprawdź przed zdjęciem.', solution: imp('util.ArrayDeque', 'util.Deque', 'util.Locale', 'util.Scanner') + `static void run(String script) {
    Scanner in = new Scanner(script).useLocale(Locale.US);
    Deque<Double> stack = new ArrayDeque<>();
    while (in.hasNext()) {
        String command = in.next();
        switch (command) {
            case "PUSH" -> stack.push(in.nextDouble());
            case "PRINT" -> System.out.println(stack.isEmpty() ? "stos jest pusty" : stack.peek());
            case "ADD", "SUB", "MUL", "DIV" -> {
                if (stack.size() < 2) {
                    System.out.println(command + ": za mało liczb");
                    break;
                }
                double b = stack.pop(), a = stack.pop();
                stack.push(switch (command) {
                    case "ADD" -> a + b;
                    case "SUB" -> a - b;
                    case "MUL" -> a * b;
                    default -> a / b;
                });
            }
            default -> System.out.println("nieznane polecenie " + command);
        }
    }
}

public static void main(String[] args) {
    run("PUSH 5\\nPUSH 3\\nADD\\nPUSH 2\\nMUL\\nPRINT"); // 16.0
    run("PUSH 10\\nPUSH 4\\nSUB\\nPRINT");              // 6.0
    run("PUSH 1.5\\nADD\\nPRINT");                      // ADD: za mało liczb, 1.5
}` },
  },
  quiz: {
    1: Q('D', 'Który import jest potrzebny do Scanner?', ['java.io.Scanner', 'java.lang.Scanner', 'java.nio.Scanner', 'java.util.Scanner'], 'Mylące, bo pozostałe klasy z tego rozdziału są w java.io.'),
    2: Q('B', 'Tekst to „Ala 25”. Co Scanner zrobi za ciebie?', ['Poprawi błędy w pisowni', 'Wyjmie 25 od razu jako int', 'Zapisze tekst do pliku', 'Posortuje słowa'], 'nextInt() zastępuje podział tekstu i Integer.parseInt().'),
    3: Q('B', 'Jak czytać to, co ktoś pisze na klawiaturze?', ['new Scanner(System.out)', 'new Scanner(System.in)', 'new Scanner("klawiatura")', 'new Scanner()'], 'System.in to wejście, a System.out wyjście na ekran.'),
    4: Q('D', 'Chcesz czytać plik dane.txt. Co jest poprawne?', ['new Scanner("dane.txt")', 'new Scanner(dane.txt)', 'new Scanner(System.dane)', 'new Scanner(Path.of("dane.txt"))'], 'Pierwszy zapis się skompiluje, ale będzie czytał litery nazwy, a nie plik.'),
    5: Q('B', 'Co wypisze:', ['pierwszy wiersz pliku', 'dane.txt', 'wyjątek', 'null'], 'Dla napisu Scanner czyta sam napis. Pliku nawet nie szuka.', M('', 'Scanner in = new Scanner("dane.txt");\nSystem.out.println(in.nextLine());')),
    6: Q('D', 'Tekst „Jan Nowak”. Co da next()?', ['Jan Nowak', 'J', 'Nowak', 'Jan'], 'Czyta do najbliższej spacji. Pełne imię odda nextLine().'),
    7: Q('A', 'Pytasz o adres: „ul. Długa 5”. Która metoda odczyta całość?', ['nextLine()', 'next()', 'nextInt()', 'hasNext()'], 'next() dałoby tylko „ul.”, a reszta czekałaby na następny odczyt.'),
    8: Q('C', 'Potrzebujesz liczby do dodawania. Co wybrać?', ['next()', 'nextLine()', 'nextInt()', 'hasNextInt()'], 'next() też odda „5”, ale jako napis: "5" + 1 to "51".'),
    9: Q('C', 'Użytkownik podaje cenę 19,99. Która metoda?', ['nextInt()', 'nextBoolean()', 'nextDouble()', 'nextLong()'], 'Czy zadziała przecinek, czy kropka, zależy od kraju ustawionego w komputerze.'),
    10: Q('A', 'Ktoś wpisał TRUE. Co da nextBoolean()?', ['true', 'false', 'wyjątek', 'null'], 'Wielkość liter się nie liczy. Za to „tak” rzuci InputMismatchException.'),
    11: Q('C', 'Program pyta o wiek przez nextInt(), a potem o imię przez nextLine(). Imię jest puste. Czemu?', ['Użytkownik był za szybki', 'Imię było za długie', 'nextLine() zabrało enter po liczbie', 'nextInt() skasowało imię'], 'nextInt() zostawia enter. Wstaw po nim dodatkowe nextLine().'),
    12: Q('C', 'Gdzie stoi Scanner po nextInt() dla „25”, enter, „Ala”?', ['Na początku tekstu', 'Przed Ala', 'Przed enterem', 'Na końcu tekstu'], 'Bierze tylko cyfry. Dlatego nextLine() trafia na pustą resztę wiersza.'),
    13: Q('C', 'Która para linii działa poprawnie dla wieku i pełnego imienia?', ['wiek = nextInt(); imie = nextLine();', 'wiek = nextInt(); imie = next();', 'wiek = parseInt(nextLine()); imie = nextLine();', 'wiek = nextLine(); imie = nextInt();'], 'Czytając same wiersze, nie zostawiasz entera. Druga para zgubi nazwisko.'),
    14: Q('B', 'nextInt(), a w tekście jest „dwa”. Co się stanie?', ['Dostaniesz 2', 'Poleci InputMismatchException', 'Dostaniesz 0', 'Dostaniesz -1'], 'Scanner rozumie cyfry, a nie słowa. Wyjątek poleci dopiero po uruchomieniu, bo kompilator nie zna tekstu.'),
    15: Q('C', 'Co wypisze:', ['7', 'wyjątek', 'abc', 'null'], 'Nieudane nextInt() nie przesuwa Scannera, więc next() trafia na to samo słowo.', M('', 'Scanner in = new Scanner("abc 7");\ntry {\n    in.nextInt();\n} catch (InputMismatchException e) {\n    System.out.println(in.next());\n}')),
    16: Q('A', 'Metoda czyta imię i na końcu zamyka Scanner(System.in). Czemu to kłopot?', ['Później nic już nie odczytasz z klawiatury', 'Imię zniknie z pamięci', 'Ekran przestanie działać', 'Program przestanie się kompilować od tej linii'], 'Zamyka też System.in, a jego nie da się otworzyć ponownie.'),
    17: Q('D', 'Po zamknięciu Scanner(System.in) tworzysz nowy i wołasz nextLine(). Co dostaniesz?', ['Następny wiersz', 'Pusty napis', 'null', 'NoSuchElementException'], 'Nowy obiekt nie pomoże, bo klawiatura jest już zamknięta.'),
    18: Q('A', 'Jak sprawdzić bez ryzyka, czy dalej jest liczba?', ['hasNextInt()', 'nextInt() != null', 'next() == int', 'isInt()'], 'Zwraca true albo false i niczego nie zabiera z tekstu.'),
    19: Q('C', 'Tekst „abc”. Co dadzą hasNext() i hasNextInt()?', ['true i true', 'false i false', 'true i false', 'false i true'], 'Pierwsze pyta, czy jest cokolwiek. Drugie, czy to, co jest, jest liczbą int.'),
    20: Q('A', 'hasNextInt() przed nextInt() czy try/catch? Co lepsze dla złych wpisów użytkownika?', ['hasNextInt(), bo pomyłki są czymś zwykłym', 'try/catch, bo jest krótsze', 'Nic, użytkownik się nie myli', 'Oba naraz, w każdym miejscu, dla pewności'], 'Wyjątek zostaw na sytuacje, których się nie spodziewasz.'),
    21: Q('A', 'Co domyślnie rozdziela kawałki tekstu?', ['Spacje, tabulatory i entery', 'Tylko spacje', 'Przecinki', 'Każda litera'], 'Kilka spacji pod rząd liczy się jak jedna.'),
    22: Q('C', 'Dane to „Ala;30;Kraków”. Jak czytać je przez next()?', ['Nie da się', 'next(";")', 'useDelimiter(";")', 'split() na Scannerze'], 'Od tej chwili średnik działa tak, jak wcześniej spacja.'),
    23: Q('B', 'useDelimiter(".") dziwnie dzieli tekst „a.b.c”. Czemu?', ['Kropka jest za mała', 'Kropka we wzorze oznacza dowolny znak', 'Trzeba podać kropkę w apostrofach, jako char', 'Scanner nie zna kropki'], 'Argument to wyrażenie regularne. Zwykła kropka to "\\\\.".'),
    24: Q('B', 'Co wypisze:', ['[a][b][c][d]', '[a][b\nc][d]', '[a,b][c,d]', '[a][b]'], 'Z rozdzielaczem „,” enter jest zwykłym znakiem, więc b i c zostały razem. Dodaj go do wzoru: ",|\\\\R".', M('', 'Scanner in = new Scanner("a,b\\nc,d").useDelimiter(",");\nwhile (in.hasNext()) System.out.print("[" + in.next() + "]");')),
    25: Q('D', 'Scanner czyta plik. Jak zadbać o zamknięcie?', ['Samo się zamknie po hasNext()', 'Ustawić in = null', 'Nie trzeba, to nie klawiatura', 'Otworzyć go w try ( ... )'], 'Scanner pasuje do try ( ... ) tak jak inne klasy do plików.'),
    26: Q('D', 'new Scanner(new File("a.txt")) się nie kompiluje. Czego brakuje?', ['Kodowania', 'hasNext()', 'Rozmiaru bufora', 'Obsługi FileNotFoundException'], 'Pliku może nie być. Przy new Scanner(Path) trzeba obsłużyć IOException.'),
    27: Q('B', 'Czemu new Scanner("Ala 25") nie wymaga try/catch?', ['Bo napis jest krótki', 'Bo nie otwiera żadnego pliku', 'Bo jest w java.util', 'Bo napis ma cyfry'], 'Tekst jest już w pamięci, więc nie ma czego nie znaleźć.'),
    28: Q('B', 'Pętla ma wypisać wszystkie wiersze, także puste. Jaki warunek?', ['hasNext()', 'hasNextLine()', 'nextLine() != null', 'hasNextInt()'], 'hasNext() szuka słowa, więc na pustych wierszach na końcu dałoby false.'),
    29: Q('C', 'Wiersze mają różną liczbę ocen, a chcesz średnią każdego. Jak to zrobić?', ['Jednym nextInt() w pętli', 'Ustawić useDelimiter("")', 'nextLine(), a dla wiersza nowy Scanner', 'hasNextDouble() bez pętli'], 'Sam nextInt() przeskakuje entery, więc nie wiadomo, gdzie kończy się uczeń.'),
    30: Q('A', 'Wczytujesz milion liczb. Co będzie szybsze?', ['BufferedReader i Integer.parseInt()', 'Scanner i nextInt()', 'Tak samo', 'Scanner i next()'], 'Scanner każdy kawałek porównuje ze wzorem liczby, a to kosztuje. Przy stu liczbach różnicy nie zauważysz.'),
    31: Q('D', 'Co wypisze:', ['ma', 'Ala ma', 'kota', 'Alama'], 'Dwa wywołania dają dwa kolejne słowa, a plus skleja je bez spacji.', M('', 'Scanner in = new Scanner("Ala ma kota");\nSystem.out.println(in.next() + in.next());')),
    32: Q('B', 'Co wypisze:', ['[ma kota]', '[ ma kota]', '[Ala ma kota]', '[]'], 'next() staje przed spacją, więc trafia ona do nextLine(). Usunie ją strip().', M('', 'Scanner in = new Scanner("Ala ma kota");\nin.next();\nSystem.out.println("[" + in.nextLine() + "]");')),
    33: Q('A', 'Co wypisze:', ['15', '510', '5', 'wyjątek'], 'nextInt() daje liczby, więc plus dodaje. Enter i spacje między nimi są pomijane.', M('', 'Scanner in = new Scanner("5\\n\\n   10");\nSystem.out.println(in.nextInt() + in.nextInt());')),
    34: Q('C', 'Tekst „5abc”. Co zrobi nextInt()?', ['Zwróci 5', 'Zwróci 0', 'Rzuci wyjątek', 'Zwróci abc'], 'Sprawdza cały kawałek do spacji, a nie sam jego początek.'),
    35: Q('B', 'Tekst składa się z samych spacji. Co da hasNext()?', ['true', 'false', 'wyjątek', 'null'], 'Spacje tylko rozdzielają. Nie ma żadnego słowa.'),
    36: Q('C', 'Co wypisze:', ['[Jan]', '[10]', '[]', 'wyjątek'], 'nextLine() oddało pustą resztę pierwszego wiersza.', M('', 'Scanner in = new Scanner("10\\nJan");\nin.nextInt();\nSystem.out.println("[" + in.nextLine() + "]");')),
    37: Q('C', 'Dane: „Jan”, enter, „Ola”. Wołasz dwa razy nextLine(). Czy jest tu pułapka z pustym wierszem?', ['Tak, zawsze', 'Tak, przy imionach', 'Nie, nextLine() zabiera też enter', 'Nie, ale tylko na Linuksie'], 'Kłopot robią metody, które enter zostawiają: nextInt(), nextDouble() i next().'),
    38: Q('A', 'Użytkownik wpisał „tak”, a wołasz nextBoolean(). Co z tego będzie?', ['InputMismatchException', 'true', 'false', 'null'], 'Rozumie tylko true i false. Dla „tak” użyj next().equalsIgnoreCase("tak").'),
    39: Q('D', 'Co wypisze:', ['2', '1', 'wyjątek', '3'], 'Między dwoma przecinkami jest pusty kawałek i on też się liczy.', M('', 'Scanner in = new Scanner("a,,b").useDelimiter(",");\nint n = 0;\nwhile (in.hasNext()) {\n    in.next();\n    n++;\n}\nSystem.out.println(n);')),
    40: Q('A', 'Co wypisze:', ['true true 5', 'true false 5', 'true true abc', 'false true 5'], 'hasNextInt() tylko zagląda i nic nie zabiera, więc możesz pytać wiele razy.', M('', 'Scanner in = new Scanner("5 abc");\nSystem.out.print(in.hasNextInt() + " " + in.hasNextInt() + " ");\nSystem.out.println(in.nextInt());')),
    41: Q('C', 'Porównujesz Scanner z BufferedReader. Co sprawdzić oprócz czasu?', ['Kolor wykresu', 'Długość kodu', 'Czy wyniki są takie same', 'Nazwę pliku'], 'Szybszy, ale zły wynik nic nie daje. Pomiar powtórz też kilka razy.'),
    42: Q('A', 'Drugi wiersz ma o jedną liczbę za mało, a czytasz wszystko jednym nextInt(). Co się stanie?', ['Weźmie liczbę z trzeciego wiersza', 'Wstawi 0', 'Zatrzyma się na końcu wiersza', 'Poprosi o liczbę'], 'Enter to dla niego zwykła przerwa. Osobny Scanner dla każdego wiersza to wykryje.'),
    43: Q('C', 'Szukasz liczb w tekście „kup 3 jajka”. Co robi next() w gałęzi else?', ['Zamienia słowo na 0', 'Kończy pętlę', 'Usuwa słowo, żeby iść dalej', 'Cofa Scanner'], 'Bez tego pętla stałaby w kółko na „kup”.'),
    44: Q('A', 'while (true) { try { return in.nextInt(); } catch (InputMismatchException e) { } }. Co będzie dla „abc”?', ['Pętla bez końca', 'Zwróci 0', 'Zwróci abc', 'Jeden wyjątek i koniec'], 'Zły wpis zostaje. W catch dopisz in.next().'),
    45: Q('A', 'Plik ma 1000 wierszy, 3 są złe. Co jest lepsze dla użytkownika?', ['Zebrać błędy i pokazać je razem', 'Zatrzymać się na pierwszym', 'Pominąć je bez słowa', 'Usunąć plik'], 'Poprawi wszystko za jednym razem. Podaj też numery wierszy.'),
    46: Q('C', 'Menu ma się pokazać przynajmniej raz. Która pętla pasuje?', ['for', 'for-each', 'do-while', 'Żadna'], 'Warunek sprawdza dopiero po pierwszym obrocie.'),
    47: Q('D', 'Polecenia: „RESET”, „ADD 5”. Po RESET kod woła nextInt(). Co się stanie?', ['Dostanie 5', 'Dostanie 0', 'Pominie ADD', 'Wyjątek, bo dalej jest ADD'], 'RESET nie ma liczby. Czytaj ją dopiero wtedy, gdy polecenie jej potrzebuje.'),
    48: Q('C', 'Kalkulator odkłada liczby i bierze zawsze ostatnią. Jakiej kolekcji użyć?', ['HashMap', 'TreeSet', 'ArrayDeque jako stosu', 'PriorityQueue'], 'push() odkłada, pop() zdejmuje ostatnią.'),
    49: Q('D', 'Wykonujesz polecenia w rodzaju „MOVE 3”. Co pasuje do rozpoznania pierwszego słowa?', ['nextDouble()', 'hasNextLine()', 'useLocale()', 'switch na wyniku next()'], 'Każde polecenie dostaje własną gałąź. W default zgłoś nieznane.'),
    50: Q('A', 'Jak przetestować metodę, która czyta z klawiatury?', ['Niech bierze Scanner jako parametr', 'Pisać na klawiaturze w teście', 'Nie da się', 'Zamknąć System.in'], 'W teście podasz new Scanner("25\\nJan"), a w programie new Scanner(System.in).'),
    51: Q('B', 'Dwa wątki czytają z jednego Scannera. Czego się spodziewać?', ['Każdy dostanie wszystko', 'Dane się pomieszają', 'Będzie dwa razy szybciej', 'Drugi zobaczy null'], 'Nie jest do tego przygotowany. Czytaj w jednym wątku i przekazuj gotowe dane.'),
    52: Q('A', 'Stary plik ma kodowanie ISO-8859-2 i zepsute polskie litery. Co zmienić?', ['Podać kodowanie w konstruktorze', 'Użyć useLocale()', 'Użyć useDelimiter("ł")', 'Zamienić next() na nextLine()'], 'new Scanner(path, Charset.forName("ISO-8859-2")). Sam nie zgadnie kodowania.'),
    53: Q('D', 'Liczba w tekście to 3000000000. Co da hasNextInt()?', ['true', 'wyjątek', '3000000000', 'false'], 'int kończy się na 2147483647. Użyj hasNextLong() i nextLong().'),
    54: Q('A', 'Co wypisze:', ['3.14', '3,14', '314.0', 'wyjątek'], 'Z Locale.US kropka oddziela część ułamkową na każdym komputerze.', M('', 'Scanner in = new Scanner("3.14").useLocale(Locale.US);\nSystem.out.println(in.nextDouble());')),
    55: Q('C', 'nextDouble() dla „3.14” działa u kolegi, a u ciebie rzuca wyjątek. Czemu?', ['Masz starszą klawiaturę', 'Tekst jest za krótki', 'Twój komputer oczekuje przecinka', 'Kolega ma więcej pamięci'], 'Scanner bierze ustawienia kraju z systemu. Pomoże useLocale(Locale.US).'),
    56: Q('D', 'Który Scanner możesz spokojnie zostawić bez close()?', ['Ten do pliku', 'Ten do połączenia z siecią', 'Każdy', 'Ten na zwykłym napisie'], 'Napis nie trzyma otwartego pliku. IDE może mimo to pokazać ostrzeżenie.'),
    57: Q('B', 'Program otwiera Scannerem 10 tysięcy plików i żadnego nie zamyka. Co grozi?', ['Pliki się usuną', 'Zabraknie wolnych uchwytów do plików', 'Pliki się posortują', 'Nic, Java zamyka je od razu'], 'System pozwala mieć otwartych tylko tyle naraz. Na Windows nie usuniesz też takiego pliku.'),
    58: Q('D', 'Zmieniłeś rozdzielacz na „,”, a teraz chcesz znowu spacji. Co wywołać?', ['in.close()', 'in.back()', 'in.useDelimiter(null)', 'in.reset()'], 'Przywraca ustawienia początkowe. Przeczytanego tekstu nie cofa.'),
    59: Q('C', 'Jak czytać z klawiatury bez Scannera?', ['new FileReader("klawiatura")', 'System.out.read()', 'new BufferedReader(new InputStreamReader(System.in))', 'new StringReader(System.in)'], 'Daje całe wiersze przez readLine(). Od Javy 25 jest też IO.readln().'),
    60: Q('C', 'Do czego Scanner pasuje najlepiej?', ['Do pliku 20 GB', 'Do zdjęć', 'Do prostego programu w terminalu', 'Do zapisu raportu'], 'Liczy się tam wygoda, a nie szybkość.'),
    61: Q('B', 'Masz InputStream z sieci. Czy Scanner go przyjmie?', ['Nie, tylko pliki', 'Tak, new Scanner(strumień)', 'Tak, po zapisaniu do pliku', 'Nie, tylko System.in'], 'System.in to też InputStream. Podaj jeszcze kodowanie jako drugi argument.'),
    62: Q('B', 'Czym na końcu danych różni się nextLine() od readLine()?', ['Niczym', 'nextLine() rzuca wyjątek, readLine() daje null', 'nextLine() daje null, readLine() rzuca wyjątek', 'Oba czekają'], 'Dlatego pętla ze Scannerem ma warunek hasNextLine(), a nie != null.'),
    63: Q('D', 'new Scanner(new BufferedReader(new FileReader("a.txt"))). Czy to zadziała?', ['Nie skompiluje się', 'Tak, ale odczyta nazwę', 'Tylko dla liczb', 'Tak, Scanner przyjmie też Reader'], 'Zysk jest jednak niewielki, bo Scanner i tak trzyma tekst we własnym buforze.'),
    64: Q('C', 'Na tym samym System.in działają dwa Scannery. Drugi nie widzi danych. Czemu?', ['Drugi zawsze jest pusty', 'Klawiatura obsługuje jeden', 'Pierwszy wziął tekst na zapas', 'Potrzebny jest flush()'], 'Tekst leży już w buforze pierwszego. Używaj jednego w całym programie.'),
    65: Q('A', 'Chcesz wrócić do początku tekstu. Jak to zrobić?', ['Utworzyć nowy Scanner', 'in.reset()', 'in.back()', 'in.next(-1)'], 'reset() przywraca tylko ustawienia, np. rozdzielacz.'),
    66: Q('A', 'Co wypisze:', ['25', 'cena 25 zł', 'cena', 'wyjątek'], '\\\\d+ to jedna lub więcej cyfr. findInLine() szuka takiego miejsca w wierszu.', M('', 'Scanner in = new Scanner("cena 25 zł");\nSystem.out.println(in.findInLine("\\\\d+"));')),
    67: Q('B', 'Co wypisze:', ['312', '6', '3', 'wyjątek'], 'tokens() daje strumień kawałków, więc można użyć map() i sum().', M('', 'Scanner in = new Scanner("3 1 2");\nSystem.out.println(in.tokens().mapToInt(Integer::parseInt).sum());')),
    68: Q('A', 'Piszesz quiz w terminalu: numer odpowiedzi i enter. Co wybrać?', ['Scanner(System.in)', 'FileReader', 'DataInputStream', 'PrintWriter'], 'hasNextInt() od razu wyłapie literę zamiast liczby.'),
    69: Q('A', 'Dysk zawiódł w połowie czytania pliku Scannerem, a pętla po prostu się skończyła. Jak to wykryć?', ['in.ioException() != null', 'in.checkError()', 'in.hasError()', 'in.next() == null'], 'Scanner nie rzuca IOException przy czytaniu, tylko go zapamiętuje.'),
    70: Q('D', 'PrintWriter zapisał „5 true”. Czym odczytasz to jako int i boolean?', ['DataInputStream', 'FileInputStream', 'PrintStream', 'Scanner'], 'To zwykły tekst. DataInputStream czyta tylko to, co zapisał DataOutputStream.'),
    71: Q('B', 'if (in.nextInt() > 0) suma += in.nextInt(); Co jest nie tak?', ['Nic', 'Dodaje następną liczbę, a nie sprawdzoną', 'Dodaje dwa razy tę samą', 'Nie skompiluje się'], 'Każde nextInt() zabiera nową liczbę. Zapisz wynik do zmiennej.'),
    72: Q('D', 'Pętla while (in.hasNext()) bez next() w środku. Co się stanie?', ['Wykona się raz', 'Przejdzie cały tekst', 'Rzuci wyjątek', 'Nigdy się nie skończy'], 'hasNext() nie przesuwa Scannera, więc ciągle widzi to samo słowo.'),
    73: Q('D', 'Pytasz o wiek w pętli. Kiedy ją zakończyć?', ['Po pierwszym wpisie', 'Po trzech sekundach', 'Gdy wpis nie jest pusty', 'Gdy wpis jest liczbą z dobrego zakresu'], 'Samo hasNextInt() przepuści wiek -5 albo 1000.'),
    74: Q('D', 'Liczby są raz w jednym wierszu, raz w kilku. Czy nextInt() sobie poradzi?', ['Nie, tylko w jednym', 'Nie, tylko w osobnych', 'Tak, po zmianie rozdzielacza', 'Tak, spacje i entery pomija tak samo'], 'Dla zwykłego odczytu liczb układ wierszy nie ma znaczenia.'),
    75: Q('D', 'while (in.hasNextInt()) sumuje „1 2 x 3”. Co wyjdzie?', ['6', '0', 'wyjątek', '3'], 'Pętla skończy się na x, bez żadnego ostrzeżenia. Sprawdź potem in.hasNext(), by wykryć resztę.'),
    76: Q('D', 'Tekst to „a”, enter, pusty wiersz, „b”. Ile razy uda się nextLine()?', ['1', '2', '4', '3'], 'Pusty wiersz jest wierszem i daje pusty napis.'),
    77: Q('D', 'Pierwszy wiersz pliku to nagłówek. Jak go pominąć?', ['in.hasNextLine()', 'in.skip(1)', 'in.next()', 'in.nextLine() przed pętlą'], 'next() pominęłoby tylko pierwsze słowo nagłówka.'),
    78: Q('B', 'Plik z Windows dzielisz przez useDelimiter(";|\\n"). Na końcu pola został dziwny znak. Jaki?', ['Spacja', '\\r', 'Średnik', 'Cudzysłów'], 'Windows kończy wiersz parą \\r\\n. Wzór ";|\\\\R" obejmie całą parę.'),
    79: Q('D', 'Program zachowuje się dziwnie po wpisaniu „Jan Nowak” na pytanie o imię. Czemu?', ['Imię jest za długie', 'Nowak to nie imię', 'Scanner nie zna dużych liter', 'next() wzięło Jan, a Nowak czeka'], 'Następne pytanie dostanie od razu odpowiedź „Nowak”. Użyj nextLine().'),
    80: Q('A', 'Co najlepiej opisuje działanie Scannera?', ['Idzie przez tekst i nigdy się nie cofa', 'Skacze do dowolnego miejsca', 'Wczytuje wszystko od końca', 'Zmienia tekst w pliku'], 'Większość jego pułapek zrozumiesz, pytając, gdzie teraz stoi.'),
    81: Q('C', 'Jak odczytać jeden znak, np. odpowiedź A?', ['in.nextChar()', 'in.next(1)', 'in.next().charAt(0)', 'in.nextInt()'], 'Metody nextChar() nie ma i kod z nią się nie skompiluje.'),
    82: Q('B', 'Tekst „ff” to liczba szesnastkowa. Jak dostać 255?', ['in.nextInt()', 'in.nextInt(16)', 'in.nextHex()', 'in.nextLong()'], 'Argument to podstawa systemu. Dla dwójkowego wpisz 2.'),
    83: Q('B', 'Odczytujesz kwotę do obliczeń finansowych. Co jest dokładniejsze niż nextDouble()?', ['nextFloat()', 'nextBigDecimal()', 'nextInt()', 'nextShort()'], 'double nie zapisze dokładnie nawet 0.1. BigDecimal zapisze.'),
    84: Q('C', 'Wszystkie liczby przeczytane, a wołasz nextInt(). Co dostaniesz?', ['0', 'Ostatnią liczbę', 'NoSuchElementException', '-1'], 'Zły typ to InputMismatchException, a brak danych to właśnie ten.'),
    85: Q('C', 'Czy hasNext() przed nextInt() wystarczy, by nie było wyjątku?', ['Tak, zawsze', 'Tak, przy krótkim tekście', 'Nie, dalej może być słowo', 'Nie, hasNext() zabiera liczbę'], 'Chroni tylko przed końcem danych. Typ sprawdza hasNextInt().'),
    86: Q('B', 'nextInt() z Locale.US dla „1,234”. Co wyjdzie?', ['1', '1234', '1.234', 'wyjątek'], 'W USA przecinek rozdziela tysiące. Integer.parseInt("1,234") rzuciłoby wyjątek.'),
    87: Q('D', 'Których ustawień nie zmienisz w Scannerze?', ['Rozdzielacza', 'Kraju', 'Podstawy liczb', 'Pliku, z którego czyta'], 'Do innego pliku utwórz nowy obiekt. Resztę zmienisz przez useDelimiter(), useLocale() i useRadix().'),
    88: Q('C', 'Masz jeden napis „a,b,c” i chcesz tablicę. Co jest najkrótsze?', ['Scanner z pętlą', 'BufferedReader', 'split(",")', 'StringReader'], 'Scanner opłaca się, gdy po drodze zamieniasz kawałki na liczby.'),
    89: Q('D', 'Nie wiesz, ile liczb wpisze użytkownik. Do czego je zbierzesz?', ['Do int[10]', 'Do jednej zmiennej int', 'Do napisu', 'Do ArrayList<Integer>'], 'Lista urośnie sama. Pętla: while (in.hasNextInt()) lista.add(in.nextInt()).'),
    90: Q('B', 'Który nawyk chroni przed większością kłopotów?', ['Zamykać Scanner po każdym słowie', 'Najpierw hasNextInt(), potem nextInt()', 'Tworzyć nowy Scanner w pętli', 'Czytać wszystko przez next()'], 'Pytasz, a potem bierzesz. Zły wpis usuwasz przez next().'),
    91: Q('A', 'Co Scanner robi za ciebie w porównaniu z readLine()?', ['Dzieli wiersz i zamienia na liczby', 'Zamyka plik', 'Szyfruje dane', 'Przyspiesza odczyt'], 'Przy readLine() używasz split() i parseInt(). Za to jest szybciej.'),
    92: Q('B', 'Które wywołanie po nextInt() wymaga ostrożności?', ['nextInt()', 'nextLine()', 'next()', 'nextDouble()'], 'Pozostałe pomijają zaległy enter, a nextLine() uznaje go za koniec wiersza.'),
    93: Q('B', 'Pięć metod czyta z klawiatury. Ile Scannerów utworzyć?', ['Pięć, po jednym na metodę', 'Jeden, przekazywany jako parametr', 'Dwa na zmianę', 'Jeden na każde pytanie'], 'Każdy ma własny bufor i drugi mógłby nie zobaczyć tekstu.'),
    94: Q('D', 'Formularz może mieć literówki. Jaka kolejność jest dobra?', ['nextInt(), hasNextInt()', 'next(), nextInt()', 'nextLine(), hasNextLine()', 'hasNextInt(), nextInt() albo next()'], 'Jeśli jest liczba, bierzesz ją. Jeśli nie, zdejmujesz zły wpis i pytasz znowu.'),
    95: Q('A', 'Zły wpis: Scanner i Integer.parseInt(). Jakie wyjątki?', ['InputMismatchException i NumberFormatException', 'Oba IOException', 'NoSuchElementException i FileNotFoundException', 'Żadne'], 'Łap właściwy. Pomylenie ich sprawi, że catch nie zadziała.'),
    96: Q('B', 'Zanim utworzysz Scanner, chcesz sprawdzić, czy plik istnieje. Co użyjesz?', ['Scanner.exists()', 'Files.exists(path)', 'path.next()', 'System.in.exists()'], 'Plik może jednak zniknąć chwilę później, więc wyjątek i tak obsłuż. O plikach będzie następna lekcja.'),
    97: Q('A', 'Które dane są kłopotliwe dla zwykłego next()?', ['Nazwy ze spacją, np. „Nowy Sącz”', 'Liczby ujemne', 'Słowa z dużej litery', 'Krótkie słowa'], 'Miasto podzieli się na dwa kawałki i reszta pól się przesunie. Lepszy byłby rozdzielacz „;”.'),
    98: Q('C', 'Czym różnią się hasNextLine() i nextLine()?', ['Niczym', 'Pierwsze jest szybsze', 'Pierwsze sprawdza, drugie zabiera', 'Pierwsze zabiera, drugie sprawdza'], 'Tak samo jest w pozostałych parach has... i next...'),
    99: Q('B', 'Dostajesz prawdziwy plik CSV z cudzysłowami i przecinkami w polach. Czego użyć?', ['Scanner z useDelimiter(",")', 'Biblioteki do CSV', 'next() w pętli', 'DataInputStream'], 'Pole "Nowak, Jan" rozdzielacz przeciąłby na pół.'),
    100: Q('A', 'Trzy zadania: menu w terminalu, log 5 GB, własny plik z int. Co do czego?', ['Scanner, BufferedReader, DataInputStream', 'BufferedReader, Scanner, Scanner', 'DataInputStream, Scanner, FileReader', 'Scanner do wszystkich'], 'Wygoda, szybkość i odczyt bajtów zapisanych przez DataOutputStream.'),
  },
  grafiki: [
    { plik: 'q-enter', pytania: [11, 12, 36, 92], svg: ['przeplyw', { title: 'Wejście: 10, enter, Jan',
      alt: 'nextInt bierze 10, zostaje enter, nextLine oddaje pusty napis, dopiero następne nextLine Jan.',
      steps: [{ code: '10', lines: ['zabiera', 'nextInt()'], tone: 'ok' }, { code: 'enter', lines: ['zabiera', 'nextLine(): ""'], tone: 'no' }, { code: 'Jan', lines: ['zabiera drugie', 'nextLine()'], tone: 'ok' }],
      note: 'Pusty wynik to reszta wiersza za liczbą 10.' }] },
    { plik: 'q-utknal', pytania: [15, 43, 44, 72, 94], svg: ['warstwy', { title: 'Tekst: abc 42. Gdzie stoi Scanner?',
      alt: 'Nieudane nextInt zostawia go przed abc, hasNextInt też, dopiero next przesuwa przed 42.',
      rows: [{ name: 'nextInt()', desc: 'wyjątek, nie rusza się', tag: 'przed abc', tone: 'no' }, { name: 'hasNextInt()', desc: 'false, tylko zagląda', tag: 'przed abc', tone: 'host' }, { name: 'next()', desc: 'zabiera abc', tag: 'przed 42', tone: 'ok' }, { name: 'nextInt()', desc: 'daje 42', tag: 'na końcu', tone: 'ok' }], note: 'Bez next() pętla stoi w miejscu na zawsze.' }] },
    { plik: 'q-kropka', pytania: [9, 54, 55, 86], svg: ['warstwy', { title: 'nextDouble() i nextInt() w dwóch krajach',
      alt: 'W Polsce 3,14 działa a 3.14 nie. W USA 3.14 działa, a 1,234 to 1234.',
      rows: [{ name: '3,14 w Polsce', desc: 'nextDouble()', tag: '3.14', tone: 'ok' }, { name: '3.14 w Polsce', desc: 'nextDouble()', tag: 'wyjątek', tone: 'no' }, { name: '3.14 w USA', desc: 'nextDouble()', tag: '3.14', tone: 'ok' }, { name: '1,234 w USA', desc: 'nextInt(), przecinek dzieli tysiące', tag: '1234', tone: 'host' }], note: 'useLocale(Locale.US) da wszędzie ten sam wynik.' }] },
    { plik: 'q-zrodlo', pytania: [3, 4, 27, 61], svg: ['warstwy', { title: 'Co czyta Scanner?',
      alt: 'System.in to klawiatura, Path to plik, napis dane.txt to same litery.',
      rows: [{ name: 'System.in', desc: 'to, co ktoś wpisze', tag: 'klawiatura', tone: 'net' }, { name: 'Path.of("dane.txt")', desc: 'treść pliku', tag: 'plik', tone: 'ok' }, { name: '"dane.txt"', desc: 'osiem znaków tego napisu', tag: 'sam napis', tone: 'no' }], note: 'Trzeci zapis się kompiluje, więc błąd łatwo przeoczyć.' }] },
    { plik: 'q-metody', pytania: [6, 7, 19, 79, 85], svg: ['warstwy', { title: 'Tekst: Nowy Sącz 33',
      alt: 'next daje Nowy, nextLine cały wiersz, hasNext true, hasNextInt false.',
      rows: [{ name: 'next()', desc: 'do pierwszej spacji', tag: 'Nowy', tone: 'host' }, { name: 'nextLine()', desc: 'cały wiersz', tag: 'Nowy Sącz 33', tone: 'ok' }, { name: 'hasNext()', desc: 'czy coś jest', tag: 'true', tone: 'net' }, { name: 'hasNextInt()', desc: 'czy zaraz jest liczba', tag: 'false', tone: 'net' }], note: 'Każdy wiersz pokazuje wywołanie od samego początku.' }] },
    { plik: 'q-wyjatki', pytania: [14, 17, 34, 53, 84, 95], svg: ['warstwy', { title: 'Co poleci z nextInt()?',
      alt: 'Słowo i za duża liczba dają InputMismatchException, brak danych NoSuchElementException, zamknięty Scanner IllegalStateException.',
      rows: [{ name: '"abc", "5abc"', desc: 'to nie jest liczba', tag: 'InputMismatch', tone: 'no' }, { name: '"3000000000"', desc: 'za duża na int', tag: 'InputMismatch', tone: 'no' }, { name: 'nic już nie ma', desc: 'koniec danych', tag: 'NoSuchElement', tone: 'host' }, { name: 'po close()', desc: 'Scanner zamknięty', tag: 'IllegalState', tone: 'vio' }], note: 'Do każdej nazwy dopisz na końcu Exception.' }] },
    { plik: 'q-dzielenie', pytania: [22, 23, 24, 39, 78], svg: ['warstwy', { title: 'Tekst: a,b enter c,d',
      alt: 'Rozdzielacz przecinek zostawia b i c razem, wzór przecinek lub koniec wiersza daje cztery kawałki.',
      rows: [{ name: '","', desc: 'enter zostaje w środku', tag: '3 kawałki', tone: 'no' }, { name: '",|\\\\n"', desc: 'na plikach z Windows zostaje \\r', tag: 'różnie', tone: 'host' }, { name: '",|\\\\R"', desc: 'każdy koniec wiersza', tag: '4 kawałki', tone: 'ok' }], note: '\\R oznacza \\n, \\r\\n i inne końce wiersza.' }] },
  ],
};
