// 04/23 CSV
const R = String.raw;
const LI = 'java.util.List', AL = 'java.util.ArrayList', MA = 'java.util.Map', LHM = 'java.util.LinkedHashMap', TM = 'java.util.TreeMap', FI = 'java.nio.file.Files', PA = 'java.nio.file.Path', IOE = 'java.io.IOException', BR = 'java.io.BufferedReader', BW = 'java.io.BufferedWriter', COL = 'java.util.stream.Collectors';
const CF = 'org.apache.commons.csv.CSVFormat', CP = 'org.apache.commons.csv.CSVParser', CR = 'org.apache.commons.csv.CSVRecord', CW = 'org.apache.commons.csv.CSVPrinter';
const imp = (...n) => [...new Set(n)].sort().map(x => `import ${x};\n`).join('') + '\n';
const main = (body, wyj = 'IOException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const PERSON = 'record Person(String name, int age, String city) {}\n\n';
const ESC = R`static String escape(String value) {
    if (value.contains(",") || value.contains("\"") || value.contains("\n") || value.contains("\r")) {
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
    return value;
}

`;
const PL = R`static List<String> parseLine(String line) {
    List<String> fields = new ArrayList<>();
    StringBuilder field = new StringBuilder();
    boolean quoted = false;
    for (int i = 0; i < line.length(); i++) {
        char c = line.charAt(i);
        if (quoted && c == '"' && i + 1 < line.length() && line.charAt(i + 1) == '"') {
            field.append('"'); // podwojony cudzysłów to jeden znak danych
            i++;
        } else if (c == '"') {
            quoted = !quoted;
        } else if (c == ',' && !quoted) {
            fields.add(field.toString());
            field.setLength(0);
        } else {
            field.append(c);
        }
    }
    fields.add(field.toString());
    return fields;
}

`;
const LOAD = `static List<Person> load(Path file) throws IOException {
    List<Person> people = new ArrayList<>();
    try (BufferedReader reader = Files.newBufferedReader(file)) {
        reader.readLine(); // nagłówek
        String line;
        while ((line = reader.readLine()) != null) {
            if (line.isBlank()) continue;
            List<String> f = parseLine(line);
            people.add(new Person(f.get(0), Integer.parseInt(f.get(1)), f.get(2)));
        }
    }
    return people;
}

`;
const SAVE = `static void save(List<Person> people, Path file) throws IOException {
    try (BufferedWriter writer = Files.newBufferedWriter(file)) {
        writer.write("name,age,city");
        writer.newLine();
        for (Person p : people) {
            writer.write(escape(p.name()) + "," + p.age() + "," + escape(p.city()));
            writer.newLine();
        }
    }
}

`;
const SAMPLE = `Path file = Files.createTempFile("zad", ".csv");
Files.writeString(file, """
        name,age,city
        Anna,30,Warszawa
        Jan,25,Kraków
        "Kot, Ewa",41,Warszawa
        """);
`;
const L = [LI, AL, FI, PA, IOE, BR], S = [LI, FI, PA, IOE, BW];
const M = (klasy, main, i = 'java.util.*') => `import ${i};\n\n` + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'CSV to tabela zapisana zwykłym tekstem. Otworzy ją Excel, baza danych i notatnik. Wygląda na format, który wystarczy podzielić po przecinkach, a potem ktoś wpisuje „Kowalski, Jan”. Zobaczysz, jak zapisać i odczytać takie dane bez strat.' },
    { naglowek: 'Czym jest CSV — i czym NIE jest', nowyNaglowek: 'Wiersze i kolumny', tekst: 'Jedna linia to zwykle jeden wiersz tabeli. Wartości rozdziela przecinek, a w plikach z polskiego Excela średnik. Pierwsza linia często zawiera nazwy kolumn.\n\nWszystko jest tekstem. Plik nie mówi, co jest liczbą, a co datą. Zasady opisuje dokument RFC 4180, ale programy trzymają się go luźno, więc zawsze obejrzyj prawdziwy plik.' },
    { naglowek: 'CSV jako tabela w zeszycie w linie', nowyNaglowek: 'Tabela w zeszycie', tekst: 'Wyobraź sobie tabelę bez narysowanych kratek, w której kolumny oddzielasz przecinkiem. Gdy sam tekst ma przecinek, trzeba pokazać, że to jedna komórka. Do tego służy cudzysłów wokół wartości.' },
    { naglowek: 'Struktura pliku CSV', nowyNaglowek: 'Zwykłe i trudne wartości', tekst: 'Trzy wiersze danych. Drugi ma przecinek w środku, a trzeci cudzysłów, który trzeba podwoić:', kod: `name,age,city
Anna,30,Warszawa
"Kowalski, Jan",25,Kraków
"Ewa ""Iskra"" Lis",41,Łódź`, grafika: { plik: 'zasady', svg: ['warstwy', { title: 'Kiedy wartość potrzebuje cudzysłowów?',
      alt: 'Zwykły tekst bez cudzysłowów. Przecinek i nowa linia wymagają cudzysłowów, a cudzysłów w środku trzeba podwoić.',
      rows: [{ name: 'Anna', desc: 'zwykły tekst', tag: 'bez zmian', tone: 'ok' }, { name: 'Kot, Ewa', desc: 'przecinek w wartości', tag: '"Kot, Ewa"', tone: 'net' }, { name: 'dwie linie', desc: 'nowa linia w wartości', tag: 'w cudzysłów', tone: 'net' }, { name: '5" ekran', desc: 'cudzysłów w wartości', tag: '"5"" ekran"', tone: 'vio' }], note: 'Cudzysłowy zewnętrzne nie należą do danych.' }] } },
    { naglowek: 'Zapis do CSV', tekst: 'Każdą wartość tekstową przepuść przez metodę, która w razie potrzeby doda cudzysłowy:', kod: R`static String escape(String value) {
    if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
    return value;
}

try (BufferedWriter writer = Files.newBufferedWriter(file)) {
    writer.write("name,age");
    writer.newLine();
    for (Person p : people) {
        writer.write(escape(p.name()) + "," + p.age());
        writer.newLine();
    }
}` },
    { naglowek: 'Praktyczny przypadek: odczyt i mapowanie na obiekty', nowyNaglowek: 'Praktyka: odczyt biblioteką', tekst: 'Apache Commons CSV zna wszystkie zasady i daje dostęp do kolumn po nazwie. Dodaj zależność `org.apache.commons:commons-csv`:', kod: `CSVFormat format = CSVFormat.DEFAULT.builder()
        .setHeader()               // nazwy weź z pierwszej linii
        .setSkipHeaderRecord(true)
        .get();

List<Person> people = new ArrayList<>();
try (Reader reader = Files.newBufferedReader(file);
     CSVParser parser = CSVParser.parse(reader, format)) {
    for (CSVRecord row : parser) {
        people.add(new Person(row.get("name"), Integer.parseInt(row.get("age"))));
    }
}` },
    { naglowek: 'Co dzieje się przy split(",") na wierszu z przecinkiem w danych', nowyNaglowek: 'Czemu split(",") nie wystarcza', tekst: '1. `split(",")` tnie w każdym przecinku. Nie wie, czym są cudzysłowy.\n2. Z `"Kowalski, Jan",30,Kraków` robi cztery części zamiast trzech.\n3. Program bierze ` Jan"` za wiek i rzuca `NumberFormatException`.\n4. Gorzej, gdy przesuną się dwie kolumny tekstowe. Wtedy nie ma wyjątku, tylko złe dane.\n5. `split(",")` gubi też puste wartości na końcu: `"a,,"` daje jedną część. Zachowa je `split(",", -1)`.', grafika: { plik: 'split', svg: ['przeplyw', { title: '"Kowalski, Jan",30,Kraków po split(",")',
      alt: 'Cztery części: "Kowalski, Jan z cudzysłowem, 30, Kraków. Wiek trafia na trzecie miejsce.',
      steps: [{ code: '[0]', lines: ['"Kowalski'], tone: 'no' }, { code: '[1]', lines: ['Jan"', 'miał być wiek'], tone: 'no' }, { code: '[2]', lines: ['30', 'miało być miasto'], tone: 'no' }, { code: '[3]', lines: ['Kraków', 'nadmiarowe'], tone: 'host' }],
      note: 'Poprawny odczyt daje trzy wartości, a pierwsza to: Kowalski, Jan' }] } },
    { naglowek: 'Biblioteki CSV rozwiązują problem cytowania', nowyNaglowek: 'Wartość w dwóch liniach', tekst: 'W cudzysłowach może stać także nowa linia, np. adres z arkusza. Jeden wiersz tabeli zajmuje wtedy dwie linie pliku i pętla z `readLine()` go rozerwie. Trzeba czytać znak po znaku, tak jak robią to biblioteki.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Przycisk „Eksportuj do Excela”.\n- Wyciąg z banku i lista zamówień ze sklepu.\n- Wczytywanie danych do bazy.\n- Dane do wykresów i analiz.' },
    { naglowek: 'Pułapka: split(",") na danych z przecinkami wewnątrz wartości', nowyNaglowek: 'Pułapki z Excela', tekst: '- Polski Excel rozdziela kolumny średnikiem, a w liczbach używa przecinka: `2,50`. `Double.parseDouble("2,50")` rzuci wyjątek.\n- Plik „CSV UTF-8” zaczyna się od niewidocznego znaku `\\uFEFF`. Pierwsza kolumna nazywa się wtedy inaczej, niż widzisz.\n- Excel usuwa zera z przodu, więc `00123` pokaże jako 123.\n- Tekst zaczynający się od `=` Excel potraktuje jak wzór. To groźne, gdy wpisał go obcy użytkownik.' },
    { naglowek: 'split(",") na wierszu z cytowaną wartością zawierającą przecinek', nowyNaglowek: 'Dzielenie po przecinkach', tekst: 'Wiersz jest poprawny, a odczyt nie:', kod: R`String line = "\"Kowalski, Jan\",30,Kraków";
String[] fields = line.split(",");
System.out.println(fields.length);         // 4 zamiast 3
int age = Integer.parseInt(fields[1]);     // NumberFormatException` },
    { naglowek: 'Naprawa: dedykowana biblioteka CSV', nowyNaglowek: 'Naprawa: Commons CSV', tekst: 'Biblioteka rozpoznaje cudzysłowy i oddaje samą wartość:', kod: R`String line = "\"Kowalski, Jan\",30,Kraków";
try (CSVParser parser = CSVParser.parse(line, CSVFormat.DEFAULT)) {
    CSVRecord row = parser.getRecords().get(0);
    System.out.println(row.size());  // 3
    System.out.println(row.get(0));  // Kowalski, Jan
}` },
    { naglowek: 'Kiedy ręczny split(), a kiedy biblioteka CSV', nowyNaglowek: 'split() czy biblioteka?', tekst: '`split()` wystarczy dla pliku, który sam tworzysz i w którym są np. same liczby.\n\nPlik od klienta, z Excela lub z tekstami wpisanymi przez ludzi czytaj biblioteką. Do zapisu też możesz jej użyć: `CSVPrinter` sam doda cudzysłowy.\n\nGdy dane mają listy w środku albo różne pola, lepszy będzie JSON.' },
    { naglowek: 'Podsumowanie', tekst: 'CSV to tabela w tekście. Wartości z przecinkiem, cudzysłowem lub nową linią bierze się w cudzysłowy, a cudzysłów w środku podwaja. `split(",")` nie zna tych zasad, więc do cudzych plików użyj biblioteki. Przed odczytem sprawdź separator, kodowanie i zapis liczb.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz plik tymczasowy CSV z nagłówkiem name,age,city i trzema osobami. Zapisz go przez BufferedWriter i wypisz zawartość.', hint: 'write() i newLine() dla każdego wiersza. try z zasobami zamknie plik.', solution: imp(FI, PA, IOE, BW, LI) + main(`Path file = Files.createTempFile("zad", ".csv");
try (BufferedWriter writer = Files.newBufferedWriter(file)) {
    for (String line : List.of("name,age,city", "Anna,30,Warszawa", "Jan,25,Kraków", "Ewa,41,Łódź")) {
        writer.write(line);
        writer.newLine();
    }
}
System.out.print(Files.readString(file));
Files.delete(file);`) },
    2: { prompt: 'Wczytaj plik CSV linia po linii i wypisz każdą z numerem. Nagłówek oznacz osobno.', hint: 'readLine() zwraca null na końcu pliku.', solution: imp(FI, PA, IOE, BR) + main(SAMPLE + `try (BufferedReader reader = Files.newBufferedReader(file)) {
    System.out.println("nagłówek: " + reader.readLine());
    String line;
    int number = 1;
    while ((line = reader.readLine()) != null) System.out.println(number++ + ": " + line);
}
Files.delete(file);`) },
    3: { prompt: 'Podziel wiersze "Anna,30,Warszawa", "Jan,25," i ",," przez split(","), a potem przez split(",", -1). Porównaj liczbę części.', hint: 'Bez drugiego argumentu split() usuwa puste części z końca.', solution: imp('java.util.Arrays', LI) + main(`for (String line : List.of("Anna,30,Warszawa", "Jan,25,", ",,")) {
    System.out.println(line + " -> " + line.split(",").length + " i " + line.split(",", -1).length);
    System.out.println("   " + Arrays.toString(line.split(",", -1)));
}
// 3 i 3, 2 i 3, 0 i 3`, '') },
    4: { prompt: 'Zamień wiersze pliku na List<Person>. Wartości mogą mieć spacje wokół, np. "Anna, 30 , Warszawa".', hint: 'Integer.parseInt(" 30 ") rzuca wyjątek, więc użyj strip().', solution: imp(LI, AL) + PERSON + main(`List<Person> people = new ArrayList<>();
for (String line : List.of("Anna, 30 , Warszawa", "Jan,25,Kraków")) {
    String[] f = line.split(",", -1);
    people.add(new Person(f[0].strip(), Integer.parseInt(f[1].strip()), f[2].strip()));
}
people.forEach(System.out::println);`, '') },
    5: { prompt: 'Policz wiersze z danymi w pliku: bez nagłówka i pustych linii. Nie wczytuj całego pliku do pamięci.', hint: 'Files.lines(plik).skip(1).filter(...).count() w try z zasobami.', solution: imp(FI, PA, IOE, 'java.util.stream.Stream') + main(`Path file = Files.createTempFile("zad", ".csv");
Files.writeString(file, "name,age\\nAnna,30\\n\\nJan,25\\n   \\nEwa,41\\n");
try (Stream<String> lines = Files.lines(file)) {
    System.out.println(lines.skip(1).filter(line -> !line.isBlank()).count()); // 3
}
Files.delete(file);`) },
    6: { prompt: 'Plik z Excela ma na początku znak \\uFEFF, puste linie i nagłówek „Name ; Age”. Odczytaj nazwy kolumn tak, by dało się po nich szukać.', hint: 'Usuń \\uFEFF z pierwszej linii, podziel, a każdą nazwę przepuść przez strip() i toLowerCase().', solution: imp(LI, 'java.util.Arrays') + R`static List<String> header(String line) {
    if (line.startsWith("\uFEFF")) line = line.substring(1);
    return Arrays.stream(line.split(";", -1)).map(name -> name.strip().toLowerCase()).toList();
}

`.replace(/\\uFEFF/, '\\' + 'uFEFF') + main(R`String fromExcel = (char) 0xFEFF + "Name ; Age";
System.out.println(fromExcel.split(";")[0].strip().equals("Name")); // false, choć wygląda tak samo
System.out.println(header(fromExcel));                 // [name, age]
System.out.println(header(fromExcel).indexOf("age"));  // 1`, '') },
    7: { prompt: 'Napisz escape(wartość) dla przecinka, cudzysłowu i nowej linii. Zapisz listę osób, w tym „Kot, Ewa” i „Jan "Wielki" Lis”.', hint: 'Najpierw podwój cudzysłowy w środku, potem dodaj zewnętrzne.', solution: imp(...S) + PERSON + ESC + SAVE + main(R`Path file = Files.createTempFile("zad", ".csv");
save(List.of(new Person("Kot, Ewa", 41, "Łódź"), new Person("Jan \"Wielki\" Lis", 25, "Kraków")), file);
System.out.print(Files.readString(file));
// "Kot, Ewa",41,Łódź
// "Jan ""Wielki"" Lis",25,Kraków
Files.delete(file);`) },
    8: { prompt: 'Odczytaj osoby z pliku i wypisz te powyżej 28 lat. W pliku jest osoba „Kot, Ewa” w cudzysłowach.', hint: 'Napisz parseLine(), która przełącza zmienną quoted przy każdym cudzysłowie i dzieli tylko poza nim.', solution: imp(...L) + PERSON + PL + LOAD + main(SAMPLE + `load(file).stream().filter(p -> p.age() > 28).forEach(System.out::println); // Anna oraz Kot, Ewa
Files.delete(file);`) },
    9: { prompt: 'Polski Excel zapisał: „produkt;cena”, „Chleb;4,50”, „Masło;7,99”. Policz sumę cen.', hint: 'Dziel po średniku, a w cenie zamień przecinek na kropkę. Do pieniędzy użyj BigDecimal.', solution: imp(LI, 'java.math.BigDecimal') + main(`BigDecimal sum = BigDecimal.ZERO;
for (String line : List.of("Chleb;4,50", "Masło;7,99")) {
    String[] f = line.split(";", -1);
    sum = sum.add(new BigDecimal(f[1].strip().replace(',', '.')));
}
System.out.println(sum); // 12.49`, '') },
    10: { prompt: 'Policz średni wiek osób z pliku. Dla pliku z samym nagłówkiem wypisz „brak danych” zamiast NaN.', hint: 'mapToInt(Person::age).average() zwraca OptionalDouble.', solution: imp(...L, 'java.util.OptionalDouble') + PERSON + PL + LOAD + `static void printAverage(Path file) throws IOException {
    OptionalDouble average = load(file).stream().mapToInt(Person::age).average();
    System.out.println(average.isPresent() ? String.valueOf(average.getAsDouble()) : "brak danych");
}

` + main(SAMPLE + `printAverage(file); // 32.0
Files.writeString(file, "name,age,city\\n");
printAverage(file); // brak danych
Files.delete(file);`) },
    11: { prompt: 'Pokaż dwa skutki split(",") na wartościach w cudzysłowach: jeden kończy się wyjątkiem, a drugi po cichu daje złe dane.', hint: 'Dla kolumn imię, miasto, uwagi nie ma parsowania liczb, więc nikt nie zauważy przesunięcia.', solution: main(R`String[] a = "\"Kowalski, Jan\",30,Kraków".split(",");
try {
    System.out.println(Integer.parseInt(a[1]));
} catch (NumberFormatException e) {
    System.out.println("wyjątek: " + e.getMessage()); // od razu widać problem
}
String[] b = "\"Kot, Ewa\",Łódź,stała klientka".split(",");
System.out.println("imię=" + b[0] + " miasto=" + b[1]); // imię="Kot miasto= Ewa" - bez wyjątku`, '') },
    12: { prompt: 'Napisz parseLine(), która rozumie cudzysłowy i podwojony cudzysłów. Sprawdź na czterech wierszach, w tym z pustą wartością na końcu.', hint: 'Idź znak po znaku. W cudzysłowach dwa cudzysłowy obok siebie to jeden znak danych.', solution: imp(LI, AL) + PL + main(R`System.out.println(parseLine("Anna,30,Warszawa").equals(List.of("Anna", "30", "Warszawa")));
System.out.println(parseLine("\"Kowalski, Jan\",30").equals(List.of("Kowalski, Jan", "30")));
System.out.println(parseLine("\"Jan \"\"Wielki\"\" Lis\",25").equals(List.of("Jan \"Wielki\" Lis", "25")));
System.out.println(parseLine("a,,").equals(List.of("a", "", "")));`, '') },
    13: { prompt: 'Zapisz i odczytaj osoby z trudnymi nazwiskami: z przecinkiem, cudzysłowem i pustym miastem. Lista po odczycie ma być równa oryginałowi.', hint: 'Połącz escape() i parseLine(). Taki test najlepiej pokazuje, czy zapis i odczyt pasują do siebie.', solution: imp(...L, BW) + PERSON + ESC + PL + SAVE + LOAD + main(R`List<Person> people = List.of(new Person("Kot, Ewa", 41, ""), new Person("Jan \"Wielki\"", 25, "Nowy Targ, rynek"), new Person("\"", 1, ","));
Path file = Files.createTempFile("zad", ".csv");
save(people, file);
System.out.println(load(file).equals(people)); // true
Files.delete(file);`) },
    14: { prompt: 'Połącz dwa pliki o tych samych kolumnach w jeden z jednym nagłówkiem. Gdy nagłówki się różnią, przerwij z komunikatem.', hint: 'Porównaj pierwsze linie. Pamiętaj, że ostatnia linia pliku może nie mieć znaku nowej linii.', solution: imp(FI, PA, IOE, BW, BR, LI) + `static void merge(List<Path> sources, Path target) throws IOException {
    String header = null;
    try (BufferedWriter writer = Files.newBufferedWriter(target)) {
        for (Path source : sources) {
            try (BufferedReader reader = Files.newBufferedReader(source)) {
                String current = reader.readLine();
                if (header == null) {
                    header = current;
                    writer.write(header);
                    writer.newLine();
                } else if (!header.equals(current)) {
                    throw new IllegalArgumentException("inne kolumny: " + current);
                }
                String line;
                while ((line = reader.readLine()) != null) {
                    writer.write(line);
                    writer.newLine();
                }
            }
        }
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path a = dir.resolve("a.csv"), b = dir.resolve("b.csv"), c = dir.resolve("c.csv"), all = dir.resolve("all.csv");
Files.writeString(a, "name,age\\nAnna,30"); // bez nowej linii na końcu
Files.writeString(b, "name,age\\nJan,25\\n");
Files.writeString(c, "age,name\\n41,Ewa\\n");
merge(List.of(a, b), all);
System.out.println(Files.readAllLines(all)); // [name,age, Anna,30, Jan,25]
try {
    merge(List.of(a, c), all);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
for (Path file : List.of(a, b, c, all, dir)) Files.delete(file);`) },
    15: { prompt: 'Posortuj osoby po mieście po polsku (Łódź przed Warszawą), a w mieście po wieku. Zapisz do nowego pliku.', hint: 'Collator.getInstance(Locale.of("pl")) zna polską kolejność liter.', solution: imp(...L, BW, 'java.text.Collator', 'java.util.Comparator', 'java.util.Locale') + PERSON + ESC + PL + SAVE + LOAD + main(`Path file = Files.createTempFile("zad", ".csv");
save(List.of(new Person("Anna", 30, "Warszawa"), new Person("Ewa", 41, "Łódź"), new Person("Jan", 25, "Warszawa")), file);
Collator polish = Collator.getInstance(Locale.of("pl"));
List<Person> sorted = load(file).stream()
        .sorted(Comparator.comparing(Person::city, polish).thenComparingInt(Person::age))
        .toList();
save(sorted, file);
load(file).forEach(System.out::println); // Ewa, Jan, Anna
Files.delete(file);`) },
    16: { prompt: 'Odczytaj wiersze jako mapy: nazwa kolumny → wartość. Program ma działać też, gdy ktoś zmieni kolejność kolumn.', hint: 'Podziel nagłówek i łącz nazwy z wartościami po tym samym indeksie.', solution: imp(LI, AL, MA, LHM) + `static List<Map<String, String>> toMaps(List<String> lines) {
    String[] names = lines.get(0).split(",", -1);
    List<Map<String, String>> rows = new ArrayList<>();
    for (String line : lines.subList(1, lines.size())) {
        String[] values = line.split(",", -1);
        Map<String, String> row = new LinkedHashMap<>();
        for (int i = 0; i < names.length; i++) row.put(names[i], i < values.length ? values[i] : "");
        rows.add(row);
    }
    return rows;
}

` + main(`System.out.println(toMaps(List.of("name,age", "Anna,30")).get(0).get("age")); // 30
System.out.println(toMaps(List.of("age,name", "30,Anna")).get(0).get("age")); // 30`, '') },
    17: { prompt: 'W pliku są wiersze ze złą liczbą pól i z wiekiem „dużo”. Wczytaj poprawne, a dla złych zbierz komunikaty z numerem linii.', hint: 'Zwróć rekord z dwiema listami: osoby i błędy. Numer linii licz od 1, razem z nagłówkiem.', solution: imp(LI, AL) + PERSON + `record Result(List<Person> people, List<String> errors) {}

static Result parse(List<String> lines) {
    Result result = new Result(new ArrayList<>(), new ArrayList<>());
    for (int i = 1; i < lines.size(); i++) {
        String[] f = lines.get(i).split(",", -1);
        if (f.length != 3) {
            result.errors().add("linia " + (i + 1) + ": pól " + f.length + " zamiast 3");
            continue;
        }
        try {
            result.people().add(new Person(f[0], Integer.parseInt(f[1]), f[2]));
        } catch (NumberFormatException e) {
            result.errors().add("linia " + (i + 1) + ": wiek to nie liczba: " + f[1]);
        }
    }
    return result;
}

` + main(`Result result = parse(List.of("name,age,city", "Anna,30,Warszawa", "Jan,25", "Ewa,dużo,Łódź", "Ola,19,Opole"));
System.out.println(result.people().size()); // 2
result.errors().forEach(System.out::println); // linia 3 i linia 4`, '') },
    18: { prompt: 'Dopisz do pliku kolumnę adult (true dla 18 lat i więcej). Przetwarzaj linię po linii, bez list w pamięci. Oryginał ma zostać nietknięty przy błędzie.', hint: 'Pisz do pliku obok i na końcu zamień go przez Files.move().', solution: imp(FI, PA, IOE, BR, BW, LI, AL, 'java.nio.file.StandardCopyOption') + PL + main(SAMPLE + `Path temp = Files.createTempFile("zad", ".tmp");
try (BufferedReader reader = Files.newBufferedReader(file); BufferedWriter writer = Files.newBufferedWriter(temp)) {
    writer.write(reader.readLine() + ",adult");
    writer.newLine();
    String line;
    while ((line = reader.readLine()) != null) {
        int age = Integer.parseInt(parseLine(line).get(1));
        writer.write(line + "," + (age >= 18)); // reszta wiersza bez zmian, razem z cudzysłowami
        writer.newLine();
    }
}
Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING);
System.out.print(Files.readString(file));
Files.delete(file);`) },
    19: { prompt: 'Policz osoby w każdym mieście. Wielkość liter i spacje mają nie mieć znaczenia: „łódź” i „Łódź ” to jedno miasto.', hint: 'Ujednolić klucz przez strip() i toLowerCase(), a do liczenia użyj groupingBy z counting().', solution: imp(LI, MA, TM, COL) + PERSON + main(`List<Person> people = List.of(new Person("Anna", 30, "Łódź"), new Person("Jan", 25, "łódź "), new Person("Ewa", 41, "Opole"));
Map<String, Long> counts = people.stream()
        .collect(Collectors.groupingBy(p -> p.city().strip().toLowerCase(), TreeMap::new, Collectors.counting()));
System.out.println(counts); // {opole=1, łódź=2}`, '') },
    20: { prompt: 'Zamień plik CSV z osobami na JSON. Wiek ma być w JSON-ie liczbą, a nie tekstem. Czemu nie wystarczy zapisać map?', hint: 'W CSV wszystko jest tekstem. Rekord z polem int nada typ.', solution: imp(...L, 'com.fasterxml.jackson.databind.ObjectMapper') + PERSON + PL + LOAD + main(SAMPLE + `System.out.println(new ObjectMapper().writeValueAsString(load(file)));
// [{"name":"Anna","age":30,...}] - z mapy byłoby "age":"30"
Files.delete(file);`) },
    21: { prompt: 'Napisz readCsv(plik, funkcja), która każdy wiersz zamienia na obiekt przekazaną funkcją. Użyj jej dla osób i produktów. Błąd w wierszu ma podać numer linii.', hint: 'static <T> List<T> readCsv(Path file, Function<List<String>, T> mapper).', solution: imp(LI, AL, FI, PA, IOE, 'java.util.function.Function') + PERSON + 'record Product(String name, int price) {}\n\n' + PL + `static <T> List<T> readCsv(Path file, Function<List<String>, T> mapper) throws IOException {
    List<String> lines = Files.readAllLines(file);
    List<T> result = new ArrayList<>();
    for (int i = 1; i < lines.size(); i++) {
        try {
            result.add(mapper.apply(parseLine(lines.get(i))));
        } catch (RuntimeException e) {
            throw new IllegalArgumentException("linia " + (i + 1) + ": " + lines.get(i), e);
        }
    }
    return result;
}

` + main(SAMPLE + `System.out.println(readCsv(file, f -> new Person(f.get(0), Integer.parseInt(f.get(1)), f.get(2))).size()); // 3
Files.writeString(file, "name,price\\nMiś,40\\nKlocki,drogo\\n");
try {
    readCsv(file, f -> new Product(f.get(0), Integer.parseInt(f.get(1))));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // linia 3: Klocki,drogo
}
Files.delete(file);`) },
    22: { prompt: 'Zrób to samo biblioteką Commons CSV: odczytaj kolumny po nazwie i zapisz listę przez CSVPrinter. Sprawdź nazwisko z przecinkiem i cudzysłowem.', hint: 'CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).get().', solution: imp(LI, AL, IOE, 'java.io.StringWriter', CF, CP, CR, CW) + 'record Person(String name, int age) {}\n\n' + main(R`List<Person> people = List.of(new Person("Kot, Ewa", 41), new Person("Jan \"Wielki\"", 25));
StringWriter text = new StringWriter();
CSVFormat output = CSVFormat.DEFAULT.builder().setHeader("name", "age").setRecordSeparator("\n").get();
try (CSVPrinter printer = new CSVPrinter(text, output)) {
    for (Person p : people) printer.printRecord(p.name(), p.age());
}
System.out.print(text);

CSVFormat input = CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).get();
List<Person> loaded = new ArrayList<>();
try (CSVParser parser = CSVParser.parse(text.toString(), input)) {
    for (CSVRecord row : parser) loaded.add(new Person(row.get("name"), Integer.parseInt(row.get("age"))));
}
System.out.println(loaded.equals(people)); // true`) },
    23: { prompt: 'Zsumuj kolumnę amount z pliku o 50 000 wierszy, trzymając w pamięci tylko jeden wiersz. Kwoty mają grosze.', hint: 'Files.newBufferedReader(), readLine() i BigDecimal. Nie używaj readAllLines().', solution: imp(FI, PA, IOE, BR, BW, 'java.math.BigDecimal') + main(`Path file = Files.createTempFile("zad", ".csv");
try (BufferedWriter writer = Files.newBufferedWriter(file)) {
    writer.write("id,amount");
    writer.newLine();
    for (int i = 1; i <= 50_000; i++) {
        writer.write(i + ",0.10");
        writer.newLine();
    }
}
BigDecimal sum = BigDecimal.ZERO;
double inexact = 0;
try (BufferedReader reader = Files.newBufferedReader(file)) {
    reader.readLine();
    String line;
    while ((line = reader.readLine()) != null) {
        String amount = line.substring(line.indexOf(',') + 1);
        sum = sum.add(new BigDecimal(amount));
        inexact += Double.parseDouble(amount);
    }
}
System.out.println(sum);     // 5000.00
System.out.println(inexact); // prawie 5000
Files.delete(file);`) },
    24: { prompt: 'Porównaj dwie wersje listy osób po imieniu. Wypisz osoby dodane, usunięte i zmienione.', hint: 'Zrób dwie mapy imię → osoba. Przejdź po kluczach z obu.', solution: imp(LI, MA, LHM, 'java.util.Set', 'java.util.TreeSet') + PERSON + `static Map<String, Person> byName(List<String> lines) {
    Map<String, Person> result = new LinkedHashMap<>();
    for (String line : lines.subList(1, lines.size())) {
        String[] f = line.split(",", -1);
        if (result.put(f[0], new Person(f[0], Integer.parseInt(f[1]), f[2])) != null) {
            throw new IllegalArgumentException("powtórzone imię: " + f[0]);
        }
    }
    return result;
}

` + main(`Map<String, Person> before = byName(List.of("name,age,city", "Anna,30,Warszawa", "Jan,25,Kraków", "Ewa,41,Łódź"));
Map<String, Person> after = byName(List.of("name,age,city", "Anna,31,Warszawa", "Ewa,41,Łódź", "Ola,19,Opole"));
Set<String> names = new TreeSet<>(before.keySet());
names.addAll(after.keySet());
for (String name : names) {
    Person a = before.get(name), b = after.get(name);
    if (a == null) System.out.println("dodano " + b);
    else if (b == null) System.out.println("usunięto " + a);
    else if (!a.equals(b)) System.out.println("zmieniono " + a + " -> " + b);
}`, '') },
    25: { prompt: 'Zrób małą bazę w pliku CSV: insert(), update(), delete() i all(). Imię jest kluczem, więc insert() istniejącego ma zgłosić błąd.', hint: 'Każda zmiana: wczytaj, zmień mapę, zapisz całość. Czemu to złe rozwiązanie dla wielu użytkowników naraz?', solution: imp(...L, BW, MA, LHM) + PERSON + ESC + PL + SAVE + LOAD + `static class PeopleFile {
    private final Path file;

    PeopleFile(Path file) {
        this.file = file;
    }

    List<Person> all() throws IOException {
        return load(file);
    }

    void insert(Person person) throws IOException {
        Map<String, Person> people = map();
        if (people.putIfAbsent(person.name(), person) != null) throw new IllegalArgumentException("już jest: " + person.name());
        save(new ArrayList<>(people.values()), file);
    }

    void update(Person person) throws IOException {
        Map<String, Person> people = map();
        if (people.replace(person.name(), person) == null) throw new IllegalArgumentException("nie ma: " + person.name());
        save(new ArrayList<>(people.values()), file);
    }

    void delete(String name) throws IOException {
        Map<String, Person> people = map();
        people.remove(name);
        save(new ArrayList<>(people.values()), file);
    }

    private Map<String, Person> map() throws IOException {
        Map<String, Person> people = new LinkedHashMap<>();
        for (Person person : load(file)) people.put(person.name(), person);
        return people;
    }
}

` + main(SAMPLE + `PeopleFile db = new PeopleFile(file);
db.insert(new Person("Ola", 19, "Opole"));
db.update(new Person("Jan", 26, "Kraków"));
db.delete("Anna");
db.all().forEach(System.out::println); // Jan 26, Kot, Ewa i Ola
try {
    db.insert(new Person("Ola", 20, "Opole"));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
Files.delete(file);
// Dwie zmiany naraz: druga nadpisze pierwszą. Prawdziwa baza danych temu zapobiega.`) },
    26: { prompt: 'Niektóre osoby nie mają miasta albo wieku. Odczytaj je tak, by brak wieku był czymś innym niż 0, a brak miasta dał „nieznane”.', hint: 'Integer zamiast int i metoda, która dla pustego tekstu zwraca null.', solution: imp(LI) + `record Person(String name, Integer age, String city) {}

static Person parse(String line) {
    String[] f = line.split(",", -1); // -1, bo puste pole może być na końcu
    Integer age = f[1].isBlank() ? null : Integer.valueOf(f[1].strip());
    return new Person(f[0], age, f[2].isBlank() ? "nieznane" : f[2]);
}

` + main(`for (String line : List.of("Anna,25,", "Jan,,Kraków", "Ewa,0,Łódź")) System.out.println(parse(line));`, '') },
    27: { prompt: 'Zapisz 1000 osób jako CSV i jako JSON. Porównaj rozmiary i powiedz, skąd różnica.', hint: 'CSV podaje nazwy kolumn raz, a JSON przy każdej osobie.', solution: imp(LI, 'java.util.stream.IntStream', 'java.nio.charset.StandardCharsets', COL, 'com.fasterxml.jackson.databind.ObjectMapper', 'com.fasterxml.jackson.core.JsonProcessingException') + PERSON + main(`List<Person> people = IntStream.range(0, 1000).mapToObj(i -> new Person("Osoba" + i, 18 + i % 50, "Łódź")).toList();
String csv = "name,age,city\\n" + people.stream()
        .map(p -> p.name() + "," + p.age() + "," + p.city())
        .collect(Collectors.joining("\\n"));
String json = new ObjectMapper().writeValueAsString(people);
int csvSize = csv.getBytes(StandardCharsets.UTF_8).length, jsonSize = json.getBytes(StandardCharsets.UTF_8).length;
System.out.println("CSV " + csvSize + ", JSON " + jsonSize);
System.out.printf("JSON jest %d razy większy%n", Math.round((double) jsonSize / csvSize));`, 'JsonProcessingException') },
    28: { prompt: 'Wartość „ul. Długa 5\\nŁódź” ma nową linię w środku. Pokaż, ile wierszy da readLine(), a potem napisz odczyt całego tekstu, który rozumie cudzysłowy.', hint: 'Nowa linia kończy wiersz tylko poza cudzysłowami. Uważaj też na \\r\\n.', solution: imp(LI, AL) + R`static List<List<String>> parse(String text) {
    List<List<String>> rows = new ArrayList<>();
    List<String> row = new ArrayList<>();
    StringBuilder field = new StringBuilder();
    boolean quoted = false;
    for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);
        if (quoted) {
            if (c != '"') field.append(c);
            else if (i + 1 < text.length() && text.charAt(i + 1) == '"') field.append(text.charAt(i++));
            else quoted = false;
        } else if (c == '"') {
            quoted = true;
        } else if (c == ',') {
            row.add(field.toString());
            field.setLength(0);
        } else if (c == '\n') {
            row.add(field.toString());
            field.setLength(0);
            rows.add(row);
            row = new ArrayList<>();
        } else if (c != '\r') {
            field.append(c);
        }
    }
    if (quoted) throw new IllegalArgumentException("brak zamykającego cudzysłowu");
    if (!field.isEmpty() || !row.isEmpty()) { // ostatni wiersz bez nowej linii
        row.add(field.toString());
        rows.add(row);
    }
    return rows;
}

` + main(R`String text = "name,address\r\nAnna,\"ul. Długa 5\nŁódź\"\r\nJan,Kraków";
System.out.println(text.lines().count());          // 4 linie
List<List<String>> rows = parse(text);
System.out.println(rows.size());                   // 3 wiersze
System.out.println(rows.get(1).get(1).replace("\n", " | ")); // ul. Długa 5 | Łódź`, '') },
    29: { prompt: 'Użytkownik wpisał jako imię =1+1. Po otwarciu pliku w Excelu zobaczysz 2. Zabezpiecz eksport i sprawdź także teksty zaczynające się od +, - i @.', hint: 'Dopisz na początku apostrof. Rób to tylko w tekstach, bo popsułoby liczby ujemne.', solution: imp(LI) + ESC + R`static String safeText(String value) {
    String text = value;
    if (!text.isEmpty() && "=+-@\t\r".indexOf(text.charAt(0)) >= 0) text = "'" + text;
    return escape(text);
}

` + main(R`for (String name : List.of("Anna", "=1+1", "@SUM(A1)", "=HYPERLINK(\"http://zly.pl\",\"kliknij\")")) {
    System.out.println(safeText(name));
}`, '') },
    30: { prompt: 'Plik wydatków ma kolumny date,category,amount. Policz sumy w kategoriach i w miesiącach, zapisz podsumowanie category,total od największej kwoty i dopisz wiersz razem.', hint: 'groupingBy z Collectors.reducing(BigDecimal.ZERO, ..., BigDecimal::add). Miesiąc da YearMonth.from(data).', solution: imp(LI, MA, TM, COL, FI, PA, IOE, AL, 'java.math.BigDecimal', 'java.time.LocalDate', 'java.time.YearMonth') + `record Expense(LocalDate date, String category, BigDecimal amount) {}

static BigDecimal sum(List<Expense> expenses) {
    return expenses.stream().map(Expense::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
}

` + main(`List<Expense> expenses = new ArrayList<>();
for (String line : """
        2026-03-01,jedzenie,45.20
        2026-03-15,dom,1200.00
        2026-04-02,jedzenie,30.05""".split("\\n")) {
    String[] f = line.split(",", -1);
    expenses.add(new Expense(LocalDate.parse(f[0]), f[1], new BigDecimal(f[2])));
}

Map<String, List<Expense>> byCategory = expenses.stream().collect(Collectors.groupingBy(Expense::category));
List<String> lines = new ArrayList<>(List.of("category,total"));
byCategory.entrySet().stream()
        .sorted((a, b) -> sum(b.getValue()).compareTo(sum(a.getValue())))
        .forEach(entry -> lines.add(entry.getKey() + "," + sum(entry.getValue())));
lines.add("razem," + sum(expenses));

Path file = Files.createTempFile("zad", ".csv");
Files.write(file, lines);
System.out.print(Files.readString(file)); // dom 1200.00, jedzenie 75.25, razem 1275.25
Files.delete(file);

Map<YearMonth, BigDecimal> byMonth = expenses.stream().collect(Collectors.groupingBy(
        e -> YearMonth.from(e.date()), TreeMap::new, Collectors.reducing(BigDecimal.ZERO, Expense::amount, BigDecimal::add)));
System.out.println(byMonth); // {2026-03=1245.20, 2026-04=30.05}`) },
  },
  quiz: {
    1: Q('B', 'Co oznacza skrót CSV?', ['Code Source Version', 'Comma-Separated Values', 'Character Set Viewer', 'Compressed Standard Volume'], 'Wartości rozdzielone przecinkami. W praktyce separatorem bywa też średnik lub tabulator.'),
    2: Q('B', 'Czym zwykle jest jedna linia pliku CSV?', ['Jedną kolumną tabeli', 'Jednym wierszem tabeli', 'Jedną komórką tabeli', 'Całą tabelą'], 'Wyjątek: wartość w cudzysłowach może mieć nową linię w środku i wtedy wiersz zajmuje więcej linii.'),
    3: Q('B', 'Co często jest w pierwszej linii pliku CSV?', ['Liczba wierszy w pliku', 'Nazwy kolumn', 'Nazwa programu', 'Suma kontrolna'], 'Nie zawsze. Zanim pominiesz pierwszą linię, sprawdź, czy to naprawdę nagłówek, bo zgubisz dane.'),
    4: Q('B', 'Jakiego separatora użyje zwykle polski Excel?', ['Przecinka', 'Średnika', 'Kropki', 'Dwukropka'], 'Przecinek jest zajęty w liczbach, np. 2,50. Dlatego przed odczytem obejrzyj plik.'),
    5: Q('B', 'Czym wygodnie zapisać plik CSV linia po linii?', ['ObjectOutputStream', 'BufferedWriter', 'BufferedReader', 'Scanner'], 'To zwykły plik tekstowy, więc wystarczy write() i newLine().'),
    6: Q('B', 'Którą metodą BufferedReader przeczytasz jedną linię?', ['nextLine()', 'readLine()', 'getLine()', 'read()'], 'nextLine() ma Scanner, a read() zwraca pojedynczy znak jako liczbę.'),
    7: Q('B', 'Co zwraca readLine() na końcu pliku?', ['Pusty tekst', 'null', '-1', 'Wyjątek'], 'Pusty tekst oznacza pustą linię w środku pliku, a nie koniec.'),
    8: Q('A', 'Jak podzielić prosty wiersz liczb 1,2,3?', ['line.split(",")', 'line.trim(",")', 'line.cut(",")', 'line.substring(",")'], 'Wystarczy, gdy w wartościach nie ma przecinków ani cudzysłowów.'),
    9: Q('B', 'Ile części da split(",") dla "Kowalski, Jan",30,Kraków?', ['3', '4', '2', '5'], 'Są trzy przecinki, więc powstają cztery części. Cudzysłowów split() nie zauważa.'),
    10: Q('A', 'Który dokument opisuje zasady CSV?', ['RFC 4180', 'RFC 2616', 'ISO 8601', 'UTF-8'], 'Wiele programów odchodzi od niego, np. używa średnika. ISO 8601 opisuje daty.'),
    11: Q('A', 'Która biblioteka dobrze czyta CSV?', ['Apache Commons CSV', 'Gson', 'JUnit', 'Hibernate'], 'Zna cudzysłowy i wartości w kilku liniach. Podobnie działa OpenCSV.'),
    12: Q('B', 'Jak zapisać w CSV wartość z przecinkiem?', ['Usunąć przecinek', 'Wziąć ją w cudzysłowy', 'Poprzedzić ukośnikiem', 'Wziąć ją w nawiasy'], 'Ukośnik działa w JSON-ie i w Javie, ale większość programów do CSV go nie rozumie.'),
    13: Q('B', 'Jak zapisać cudzysłów wewnątrz wartości w cudzysłowach?', ['Z ukośnikiem: \\"', 'Podwoić go: ""', 'Zamienić na apostrof', 'Pominąć go'], 'Wartość 5" ekran zapisujesz jako "5"" ekran".'),
    14: Q('A', 'Komórka z arkusza ma dwie linie tekstu. Czemu pętla z readLine() ją psuje?', ['Dzieli w każdej nowej linii, także w cudzysłowach', 'Usuwa cudzysłowy z całego pliku', 'Pomija linie z cudzysłowami', 'Kończy pracę po pierwszym cudzysłowie'], 'Jeden wiersz tabeli staje się dwoma niepełnymi. Trzeba czytać znak po znaku.'),
    15: Q('A', 'Jak pominąć pustą linię w pętli?', ['if (line.isBlank()) continue;', 'if (line == null) continue;', 'if (line.isBlank()) return null;', 'line.skip();'], 'null oznacza koniec pliku. continue przechodzi do następnej linii.'),
    16: Q('A', 'Czemu lepiej szukać kolumny po nazwie niż po numerze?', ['Zmiana kolejności kolumn nic nie zepsuje', 'Nazwa zajmuje mniej pamięci', 'Numery kolumn są losowe', 'split() zwraca nazwy zamiast liczb'], 'Ktoś doda kolumnę w środku i f[2] nagle znaczy coś innego.'),
    17: Q('A', 'Jak policzyć średni wiek z listy osób?', ['mapToInt(Person::age).average()', 'mapToInt(Person::age).middle()', 'collect(Person::age)', 'people.average("age")'], 'Zwraca OptionalDouble, bo lista może być pusta.'),
    18: Q('A', 'Jak pogrupować osoby po mieście?', ['Collectors.groupingBy(Person::city)', 'Collectors.joining(Person::city)', 'stream.sorted(Person::city).toGroups()', 'stream.distinct()'], 'Wynik to mapa, w której pod nazwą miasta jest lista jego mieszkańców.'),
    19: Q('A', 'Po co metoda escape() przy zapisie?', ['Żeby przecinek w danych nie utworzył nowej kolumny', 'Żeby plik był zaszyfrowany', 'Żeby usunąć polskie litery z pliku', 'Żeby posortować wiersze'], 'Dodaje cudzysłowy tylko tam, gdzie są potrzebne.'),
    20: Q('A', 'Klient ma listę adresów, każdy z kilkoma polami. CSV czy JSON?', ['JSON, bo ma listy w środku obiektu', 'CSV, bo adres to zawsze zwykły tekst', 'CSV, bo jest nowszy od JSON-a', 'Obojętnie'], 'CSV to płaska tabela. Trzeba by zrobić dwa pliki połączone numerem klienta.'),
    21: Q('A', 'Skąd program wie, że kolumna age zawiera liczby?', ['Nie wie, w pliku jest tylko tekst', 'Z nagłówka pliku', 'Z tego, że przy nich nie ma cudzysłowów', 'Z końcówki .csv'], 'To ty wywołujesz parseInt(). Nawet "30" w cudzysłowach może być liczbą.'),
    22: Q('D', 'Co wypisze:', ['3', '2', '0', '1'], 'split() bez drugiego argumentu usuwa puste części z końca. Dla split(",", -1) byłoby 3.', M('', 'System.out.println("a,,".split(",").length);')),
    23: Q('C', 'Jak zachować puste wartości na końcu wiersza?', ['split(",", 0)', 'split(",,")', 'split(",", -1)', 'split(",").trim()'], 'Ujemny limit znaczy: nie usuwaj pustych części. Bez niego wiersz „Anna,25,” wygląda na za krótki.'),
    24: Q('B', 'Integer.parseInt(" 30") rzuca wyjątek. Czemu?', ['30 to za dużo', 'Przeszkadza spacja', 'Potrzebny jest long', 'Brakuje cudzysłowów'], 'Dodaj strip() przed parsowaniem. Spacje po przecinkach zdarzają się często.'),
    25: Q('A', 'Double.parseDouble("2,50") rzuca wyjątek. Co zrobić?', ['Zamienić przecinek na kropkę', 'Użyć Integer.parseInt()', 'Dodać cudzysłowy', 'Użyć split(",") i wziąć pierwszą część'], 'Java oczekuje kropki. Ostatnia odpowiedź zgubi grosze.'),
    26: Q('D', 'Dla kwot z pliku CSV najlepszy typ to:', ['double', 'float', 'String', 'BigDecimal'], 'Zapamiętuje dokładnie 0.10. Przy sumowaniu double pojawiają się drobne błędy.'),
    27: Q('C', 'Pierwsza kolumna nazywa się name, ale row.get("name") jej nie znajduje. Plik jest z Excela. Co sprawdzić?', ['Czy plik ma za dużo wierszy', 'Czy kolumna jest liczbą', 'Czy na początku pliku jest znak \\uFEFF', 'Czy Excel jest zamknięty'], 'Ten niewidoczny znak dodaje opcja „CSV UTF-8”. Usuń go z pierwszej linii.'),
    28: Q('B', 'Zamiast „Kraków” widzisz „KrakÃ³w”. Co się stało?', ['Plik jest zaszyfrowany', 'Plik w UTF-8 odczytano innym kodowaniem', 'Brakuje cudzysłowów', 'Zły separator'], 'Podaj właściwe kodowanie przy odczycie. Starsze pliki z Excela bywają w Windows-1250.'),
    29: Q('A', 'Jak odczytać plik zapisany w Windows-1250?', ['Files.newBufferedReader(plik, Charset.forName("windows-1250"))', 'Files.newBufferedReader(plik).toUtf8()', 'Files.readString(plik, "1250")', 'new Scanner("windows-1250")'], 'Bez podania kodowania Java użyje UTF-8 i zgłosi MalformedInputException.'),
    30: Q('D', 'Excel pokazał kod 00123 jako 123. Czyja to wina?', ['Metody split()', 'Kodowania', 'Pliku CSV, bo usuwa zera', 'Excela, który uznał kod za liczbę'], 'W pliku zera nadal są, dopóki ktoś go nie zapisze z Excela. Kody trzymaj w Javie jako String.'),
    31: Q('C', 'Użytkownik wpisał w polu imię tekst =1+1. Co grozi przy eksporcie do CSV?', ['Plik CSV w ogóle się nie zapisze', 'Java policzy wynik', 'Excel potraktuje to jak wzór', 'Znikną kolumny'], 'Wzór może np. wysłać dane na obcą stronę. Dopisz apostrof przed takim tekstem.'),
    32: Q('B', 'W pliku jest 5 milionów wierszy, a potrzebujesz sumy kolumny. Jak czytać?', ['Files.readAllLines()', 'Linia po linii, dodając od razu do sumy', 'Files.readString() i split("\\n")', 'Wczytać do listy obiektów, a potem zsumować'], 'W pamięci jest wtedy jeden wiersz. Pozostałe sposoby trzymają cały plik.'),
    33: Q('A', 'Files.lines(plik) zwraca Stream. O czym pamiętać?', ['Zamknąć go przez try z zasobami', 'Wywołać sort()', 'Zamienić na listę przed użyciem', 'Wywołać flush() na końcu'], 'Strumień trzyma otwarty plik. Na Windowsie nie dałoby się go potem usunąć.'),
    34: Q('D', 'Wiersz ma dwa pola zamiast trzech. Co zrobić, zanim odczytasz f[2]?', ['Nic, będzie null', 'Dodać spację', 'Przeczytać plik jeszcze raz', 'Sprawdzić f.length'], 'Inaczej poleci ArrayIndexOutOfBoundsException. Podaj w komunikacie numer linii.'),
    35: Q('C', 'Jeden z 10 000 wierszy ma błędny wiek. Co jest najwygodniejsze dla użytkownika?', ['Przerwanie z napisem „błąd”', 'Ciche pominięcie błędnego wiersza', 'Lista błędów z numerami linii', 'Wpisanie wieku 0'], 'Poprawi plik za jednym razem. Ciche pominięcie i zero dają złe wyniki bez ostrzeżenia.'),
    36: Q('B', 'Czemu puste pole wieku lepiej odczytać jako null niż 0?', ['null zajmuje mniej miejsca w pamięci', 'Zero wygląda jak prawdziwy wiek', 'parseInt("") zwraca null', 'Zero psuje sortowanie'], 'Średnia z zerami byłaby zaniżona. Użyj Integer i sprawdź isBlank() przed parsowaniem.'),
    37: Q('A', 'Co zrobi Integer.parseInt("")?', ['Rzuci NumberFormatException', 'Zwróci 0', 'Zwróci null', 'Zwróci -1'], 'Puste pole trzeba sprawdzić wcześniej.'),
    38: Q('D', 'Łączysz dwa pliki CSV. Co sprawdzić najpierw?', ['Czy mają tyle samo wierszy', 'Czy są posortowane', 'Czy mają ten sam rozmiar', 'Czy mają te same kolumny w tej samej kolejności'], 'Inaczej wiek trafi do kolumny z miastem. Nagłówek zapisz tylko raz.'),
    39: Q('C', 'Sklejasz pliki przez zwykłe dopisanie tekstu. Ostatni wiersz pierwszego nie ma nowej linii. Co wyjdzie?', ['Wszystko w porządku', 'Pusta linia między oboma plikami', 'Dwa wiersze złączone w jeden', 'Wyjątek'], 'Pisz linia po linii przez newLine(), wtedy końcówka pliku nie ma znaczenia.'),
    40: Q('B', 'Zapisujesz osoby do CSV, a potem je odczytujesz. Jaki test jest najlepszy?', ['Czy plik nie jest pusty', 'Czy lista jest równa oryginałowi, także z przecinkami w nazwiskach', 'Czy plik ma końcówkę .csv', 'Czy liczba linii się zgadza, bez patrzenia na treść wierszy'], 'Dodaj do danych przecinek, cudzysłów, nową linię i puste pole.'),
    41: Q('A', 'row.get("wiek") w Commons CSV rzuca IllegalArgumentException. Co to znaczy?', ['W nagłówku nie ma takiej kolumny', 'Wartość nie jest liczbą', 'Plik jest pusty', 'Wiersz jest za długi'], 'Komunikat wymienia nazwy, które są w pliku. Sprawdź literówkę i wielkość liter.'),
    42: Q('D', 'Co daje setHeader() bez argumentów w Commons CSV?', ['Usuwa nagłówek', 'Dodaje numery kolumn', 'Wypisuje nagłówek', 'Nazwy kolumn z pierwszej linii'], 'Dodaj też setSkipHeaderRecord(true). Z argumentami podajesz nazwy samodzielnie.'),
    43: Q('C', 'Jak ustawić średnik w Commons CSV?', ['CSVFormat.SEMICOLON', 'parser.split(";")', 'builder().setDelimiter(\';\')', 'Nie da się'], 'Reszta zasad, np. cudzysłowy, zostaje bez zmian.'),
    44: Q('B', 'Co zrobi CSVPrinter z wartością Kot, Ewa?', ['Zapisze dwie kolumny', 'Doda cudzysłowy', 'Usunie przecinek', 'Rzuci wyjątek'], 'Przy zapisie biblioteka oszczędza ci pisania własnej metody escape().'),
    45: Q('A', 'Co wypisze:', ['Kot, Ewa', '"Kot, Ewa"', '"Kot', 'Kot'], 'Biblioteka rozpoznaje cudzysłowy i oddaje samą wartość.', M('', 'CSVParser parser = CSVParser.parse("\\"Kot, Ewa\\",41", CSVFormat.DEFAULT);\nSystem.out.println(parser.getRecords().get(0).get(0));', 'org.apache.commons.csv.*')),
    46: Q('D', 'Czy wartość 30 i "30" to w CSV różne dane?', ['Tak, druga to tekst', 'Tak, druga jest błędna', 'Zależy od liczby kolumn', 'Nie, cudzysłowy nie należą do wartości'], 'W JSON-ie byłaby różnica: liczba i tekst. W CSV typów nie ma.'),
    47: Q('C', 'Plik ma w wierszu nieparzystą liczbę cudzysłowów. Co to zwykle znaczy?', ['Wiersz jest pusty', 'Plik jest skompresowany', 'Wartość ciągnie się w następnej linii', 'Separatorem jest średnik'], 'Albo ktoś zapomniał podwoić cudzysłów. Biblioteka zgłosi błąd, gdy zamknięcia zabraknie.'),
    48: Q('B', 'Co wypisze:', ['3', '4', '2', '1'], 'Cztery części, bo przecinek w nazwisku też dzieli.', M('', 'String line = "\\"Kowalski, Jan\\",30,Kraków";\nSystem.out.println(line.split(",").length);')),
    49: Q('A', 'Dane rozdzielone tabulatorem. Jak je podzielić?', ['line.split("\\t", -1)', 'line.split("tab", -1)', 'line.split("|", -1)', 'line.tabs()'], 'Taki plik ma zwykle końcówkę .tsv. Tabulator rzadko występuje w danych.'),
    50: Q('D', 'line.split("|") dzieli „a|b” na pojedyncze znaki. Czemu?', ['| to zły separator', 'Brakuje limitu -1', 'Tekst jest za krótki', '| ma w wyrażeniach regularnych znaczenie „albo”'], 'split() przyjmuje wyrażenie regularne. Napisz split("\\\\|") albo użyj Pattern.quote("|").'),
    51: Q('C', 'Masz dopisać jeden wiersz do dużego pliku CSV. Jak?', ['Wczytać całość i zapisać od nowa', 'Użyć BufferedReader', 'Otworzyć plik z StandardOpenOption.APPEND', 'Utworzyć nowy plik'], 'Sprawdź tylko, czy ostatnia linia kończy się znakiem nowej linii.'),
    52: Q('B', 'Jak usunąć jeden wiersz ze środka pliku CSV?', ['Files.deleteLine(plik, 5)', 'Przepisać resztę do nowego pliku i zamienić', 'Wstawić w nim same spacje', 'Otworzyć plik z APPEND'], 'Z pliku nie da się wyciąć kawałka. Zamianę zrobi Files.move().'),
    53: Q('A', 'Czemu zapis zmienionego CSV robi się do pliku obok?', ['Awaria w połowie nie zniszczy oryginału', 'Nowy plik jest mniejszy', 'Nie da się czytać i pisać w jednym programie', 'Wymaga tego RFC 4180'], 'Dopiero gotowy plik zastępuje stary.'),
    54: Q('D', 'Eksport ma datę. Jaki zapis jest najbezpieczniejszy?', ['03/04/26', '3 kwietnia', '04.03.26', '2026-04-03'], 'Pierwszy zapis to w USA 4 marca, a w Anglii 3 kwietnia. Rok na początku usuwa wątpliwości.'),
    55: Q('C', 'Dwie osoby mają to samo imię, a wkładasz je do mapy z imieniem jako kluczem. Co się stanie?', ['Mapa zachowa obie', 'Wyjątek', 'Druga zastąpi pierwszą', 'Pierwsza zostanie, druga przepadnie'], 'put() nadpisuje po cichu. Sprawdź zwróconą wartość albo użyj numeru jako klucza.'),
    56: Q('B', 'Kiedy zwykły split(",") jest w porządku?', ['Dla pliku od klienta', 'Dla własnego pliku z samymi liczbami', 'Dla eksportu z Excela', 'Dla nazwisk'], 'Masz pewność, że w wartościach nie będzie przecinka. W innych przypadkach użyj biblioteki.'),
    57: Q('A', 'Jaka jest główna zaleta CSV nad JSON-em?', ['Otworzy go każdy arkusz, a plik jest mniejszy', 'Ma typy danych', 'Obsługuje listy w środku wartości', 'Ma dokładniejszy standard'], 'Nazwy kolumn są podane raz. JSON powtarza je w każdym obiekcie.'),
    58: Q('D', 'Eksportujesz listę zamówień, a każde ma kilka produktów. Jak zmieścić to w CSV?', ['Nie da się', 'Każdy produkt w osobnej kolumnie', 'Lista produktów jako jedna liczba', 'Jeden wiersz na produkt, z numerem zamówienia'], 'Dane zamówienia się powtórzą, ale tabela zostaje prosta. Drugi sposób to dwa pliki.'),
    59: Q('C', 'Plik ma kolumny w innej kolejności niż miesiąc temu. Program wczytał miasto jako imię. Jak temu zapobiec?', ['Sortować kolumny ręcznie', 'Zakazać zmian', 'Czytać kolumny po nazwach', 'Dodać więcej przecinków'], 'Sprawdź też na początku, czy są wszystkie potrzebne nazwy.'),
    60: Q('B', 'Wartość to pojedynczy cudzysłów. Jak wygląda w CSV?', ['"', '""""', '\\"', '"""'], 'Dwa zewnętrzne cudzysłowy, a w środku jeden podwojony. Razem cztery.'),
    61: Q('A', 'String.format("%.2f", 1.5) dał w pliku „1,50”. Skąd przecinek?', ['Z polskich ustawień systemu', 'Z metody split()', 'Z formatu CSV', 'Z błędu zaokrąglenia'], 'Taka liczba rozdzieli kolumnę. Użyj String.format(Locale.ROOT, ...), wtedy będzie kropka.'),
    62: Q('D', 'Który typ kolumny jest dobry dla numeru telefonu?', ['int', 'long', 'double', 'String'], 'Numer może mieć zero lub plus z przodu, a liczyć na nim nic nie będziesz.'),
    63: Q('C', 'Czemu „Anna” i „Anna ” to w mapie dwa różne klucze?', ['Mapa nie działa na tekstach', 'Różnią się wielkością liter', 'Drugi ma spację na końcu', 'Pochodzą z innych linii'], 'Usuń spacje przez strip() zaraz po odczycie.'),
    64: Q('B', 'Co wypisze:', ['30', 'błąd', '0', 'null'], 'Spacja przed liczbą wystarczy, by parseInt() rzucił wyjątek.', M('', 'String[] f = "Anna, 30".split(",");\ntry {\n    System.out.println(Integer.parseInt(f[1]));\n} catch (NumberFormatException e) {\n    System.out.println("błąd");\n}')),
    65: Q('A', 'Wczytujesz plik CSV wysłany przez użytkownika na serwer. Co ograniczyć?', ['Rozmiar pliku i liczbę wierszy', 'Liczbę polskich liter', 'Długość nazwy kolumny do 8 znaków', 'Nic, CSV to tylko tekst'], 'Ogromny plik zajmie pamięć lub bazę. Każdą wartość i tak sprawdź osobno.'),
    66: Q('D', 'Wczytujesz 100 000 wierszy z CSV do bazy. Co jest najszybsze?', ['Osobne połączenie na wiersz', 'Osobny INSERT i zatwierdzenie na wiersz', 'Jeden wątek na wiersz', 'Wstawianie paczkami w jednej transakcji'], 'Bazy mają też własne polecenia do CSV, np. COPY w PostgreSQL.'),
    67: Q('C', 'Import ma się udać w całości albo wcale. Co zrobić?', ['Pominąć złe wiersze', 'Zapisać tyle, ile się da', 'Sprawdzić wszystko, a potem zapisać w jednej transakcji', 'Uruchomić import dwa razy'], 'Inaczej po poprawce pliku pierwsza połowa danych wczyta się drugi raz.'),
    68: Q('B', 'W pliku jest wiersz „,,,”. Czy isBlank() go pominie?', ['Tak, bo nie ma w nim danych', 'Nie, przecinki to znaki', 'Tak, ale tylko w UTF-8', 'Nie, bo ma za mało kolumn'], 'Excel zostawia takie wiersze po skasowanych danych. Sprawdź, czy wszystkie pola są puste.'),
    69: Q('A', 'Jaki jest koszt aktualizacji jednego wiersza w „bazie” z pliku CSV?', ['Odczyt i zapis całego pliku', 'Zapis jednej linii', 'Zapis jednej kolumny', 'Żaden'], 'Do tego dwie zmiany naraz mogą się nadpisać. Przy większych danych użyj prawdziwej bazy.'),
    70: Q('D', 'Co jest nie tak z porównaniem miast przez ==?', ['Miasto to nie tekst', 'Działa tylko dla krótkich nazw', 'Nic', 'Porównuje obiekty, a nie treść'], 'Każdy odczyt z pliku tworzy nowy String. Użyj equals().'),
    71: Q('C', 'Czemu Łódź trafia po Warszawie przy zwykłym sortowaniu?', ['Bo jest krótsza', 'Bo ma polskie „ó”', 'Bo Ł ma w Unicode większy numer niż W', 'Bo plik ma złe kodowanie'], 'Polską kolejność zna Collator.getInstance(Locale.of("pl")).'),
    72: Q('B', 'Czy zmiana pliku .xlsx na .csv przez zmianę nazwy zadziała?', ['Tak, to ten sam format', 'Nie, .xlsx to spakowany zestaw plików XML', 'Tak, ale bez kolorów', 'Nie, trzeba jeszcze usunąć nagłówek'], 'Użyj w Excelu „Zapisz jako” albo czytaj .xlsx biblioteką Apache POI.'),
    73: Q('A', 'Co ginie przy zapisie arkusza do CSV?', ['Wzory, kolory i inne arkusze', 'Polskie litery, zawsze', 'Kolejność wierszy', 'Nazwy kolumn'], 'Zostają same wartości z jednego arkusza.'),
    74: Q('D', 'Plik ma końcówkę .csv, a w środku średniki. Czy to błąd?', ['Tak, trzeba go naprawić', 'Tak, Java go nie otworzy', 'Nie, ale tylko dla liczb', 'Nie, separator bywa różny'], 'Końcówka nic nie mówi o separatorze. Pozwól użytkownikowi go wybrać albo sprawdź nagłówek.'),
    75: Q('C', 'Zgadujesz separator po pierwszej linii „imię;wiek;miasto”. Co jest rozsądne?', ['Zawsze przecinek', 'Losowy znak', 'Ten ze znaków , ; i tabulator, który występuje najczęściej', 'Pierwszy znak, który nie jest cyfrą'], 'Nagłówek nadaje się lepiej niż dane, bo rzadko ma przecinki w środku.'),
    76: Q('B', 'Wiersz zapisano jako name + "," + city, a city ma przecinek. Kiedy wyjdzie błąd?', ['Przy kompilacji', 'Dopiero przy odczycie, często w innym programie', 'Przy zapisie, jako IOException', 'Nigdy, przecinek zniknie'], 'Zapis się uda. Dlatego escape() stosuj zawsze, nawet gdy dziś dane są proste.'),
    77: Q('A', 'Co zrobi Files.write(plik, listaTekstów)?', ['Zapisze każdy tekst w osobnej linii', 'Rozdzieli teksty przecinkami', 'Zapisze tylko pierwszy tekst', 'Doda cudzysłowy'], 'Wygodne dla małych plików. Przecinki i cudzysłowy w wierszu składasz sam.'),
    78: Q('D', 'Plik z Windowsa ma końce linii \\r\\n. Dzielisz tekst przez split("\\n"). Co zostanie?', ['Puste linie między wierszami', 'Nic złego', 'Brak ostatniego wiersza', '\\r na końcu ostatniej wartości'], 'Miasto „Łódź\\r” nie równa się „Łódź”. readLine() i lines() usuwają oba znaki.'),
    79: Q('C', 'Robisz własny odczyt CSV. Które przypadki muszą być w testach?', ['Tylko zwykłe wiersze', 'Tylko liczby', 'Przecinek, cudzysłów, nowa linia i puste pole', 'Tylko duże pliki'], 'Na tych czterech psuje się większość ręcznie pisanych rozwiązań.'),
    80: Q('B', 'Po odczycie masz mapy tekst → tekst. Zapisujesz je jako JSON. Jaki będzie wiek?', ['Liczbą 30', 'Tekstem "30"', 'null', '30.0'], 'Typy trzeba nadać samemu, np. przez rekord z polem int.'),
    81: Q('A', 'Co wypisze:', ['[a, , c]', '[a, c]', '[a,,c]', '[a, null, c]'], 'Puste pole w środku zostaje jako pusty tekst. Znikają tylko te na końcu.', M('', 'System.out.println(Arrays.toString("a,,c".split(",")));')),
    82: Q('D', 'Excel wyświetla cały wiersz w jednej kolumnie. Co jest najczęstszą przyczyną?', ['Za mało danych', 'Brak nagłówka', 'Za długa nazwa pliku', 'Separator inny niż ten, którego oczekuje'], 'Polski Excel czeka na średnik. Pomaga też linia sep=, na początku, ale inne programy jej nie znają.'),
    83: Q('C', 'Polskie litery są dobre w notatniku, a złe w Excelu. Co może pomóc?', ['Zmiana czcionki', 'Zapis bez nagłówka', 'Znak \\uFEFF na początku pliku UTF-8', 'Zamiana przecinków na średniki'], 'Excel rozpoznaje po nim UTF-8. Inne programy mogą go jednak uznać za część pierwszej nazwy.'),
    84: Q('B', 'Czytasz CSV i od razu wysyłasz e-maile. W wierszu 500 jest błąd. Co jest nie tak z takim planem?', ['Nic', '499 osób dostanie e-mail drugi raz po ponownym uruchomieniu', 'E-maile nie obsługują CSV', 'Plik się usunie'], 'Najpierw sprawdź cały plik, a potem działaj. Zapisuj też, co już zrobiono.'),
    85: Q('A', 'Kolumna amount zawiera „1 234,50”. Co trzeba usunąć lub zmienić?', ['Usunąć spację, przecinek zamienić na kropkę', 'Usunąć tylko przecinek', 'Usunąć kropkę i dwie ostatnie cyfry', 'Nic, BigDecimal to przeczyta'], 'Uwaga: Excel wstawia często twardą spację \\u00A0. Pomaga replaceAll("[\\\\s\\\\u00A0]", "").'),
    86: Q('D', 'Metoda zwraca List<Person>, a plik ma 5 GB. Jaki kształt metody będzie lepszy?', ['Zwracająca tablicę', 'Zwracająca jeden String', 'Zwracająca Set', 'Przyjmująca funkcję wywoływaną dla każdego wiersza'], 'Np. Consumer<Person>. Wiersze można wtedy obsłużyć po kolei i zapomnieć.'),
    87: Q('C', 'Przestawiasz się z split() na Commons CSV. Co zniknie z kodu?', ['Otwieranie pliku', 'Zamiana tekstu na liczbę lub datę', 'Ręczna obsługa cudzysłowów', 'Sprawdzanie danych'], 'Typy i sens wartości nadal sprawdzasz sam.'),
    88: Q('B', 'Wartości są w cudzysłowach, choć nie mają przecinków: "Anna","30". Czy to poprawne?', ['Nie, trzeba je usunąć', 'Tak, cudzysłowy zawsze wolno dodać', 'Nie, 30 nie może mieć cudzysłowów', 'Tak, ale tylko w nagłówku'], 'Część programów dodaje je wszędzie. Zwykły split() zostawiłby je w danych.'),
    89: Q('A', 'Lista map powstała z pliku o 30 kolumnach i milionie wierszy, i brakuje pamięci. Co pomoże najbardziej?', ['Rekord tylko z potrzebnymi kolumnami', 'Zmiana wszystkich HashMap na TreeMap', 'Dłuższe nazwy kolumn', 'Zapis map do JSON-a w pamięci'], 'Jeszcze lepiej nie trzymać wierszy wcale, jeśli wystarczy suma.'),
    90: Q('D', 'Plik od partnera czasem ma dodatkową kolumnę na końcu. Jak czytać?', ['Odrzucić cały plik', 'Usunąć ją ręcznie', 'Zmienić separator', 'Po nazwach, pomijając nieznane'], 'Wymagaj tylko kolumn, których używasz. Brak którejś z nich zgłoś od razu.'),
    91: Q('C', 'Czym różni się CSVRecord od String[]?', ['Niczym', 'Zawiera tylko liczby', 'Daje wartości także po nazwie kolumny', 'Nie można go czytać w pętli'], 'Zna też numer wiersza: getRecordNumber(). Przydaje się w komunikatach.'),
    92: Q('B', 'BufferedWriter nie został zamknięty i w pliku brakuje końcówki. Czemu?', ['Dysk jest pełny i nie przyjął danych', 'Ostatnie dane zostały w buforze', 'CSV ma limit linii', 'newLine() je skasowało'], 'try z zasobami zamknie go zawsze, także po wyjątku.'),
    93: Q('A', 'Eksport robi przeglądarka, a dane generuje serwer. Jaki typ treści podać?', ['text/csv; charset=UTF-8', 'application/json', 'image/csv', 'text/html; charset=UTF-8'], 'Dodaj też nagłówek Content-Disposition z nazwą pliku, wtedy przeglądarka go zapisze.'),
    94: Q('D', 'Użytkownik pobiera eksport wszystkich klientów. O co zadbać?', ['O kolor nagłówka', 'O to, by plik był po angielsku', 'O jak najwięcej kolumn', 'O uprawnienia i tylko potrzebne kolumny'], 'Plik wychodzi poza aplikację i nikt go już nie pilnuje. Dane osobowe ogranicz do minimum.'),
    95: Q('C', 'Które narzędzie szybko pokaże pierwsze linie dużego pliku?', ['Excel', 'Kompilator Javy', 'Polecenie head w terminalu', 'Przeglądarka zdjęć'], 'Zobaczysz separator, cudzysłowy i nagłówek bez otwierania całości.'),
    96: Q('B', 'Dwa programy zapisują ten sam plik CSV w tym samym czasie. Co grozi?', ['Nic, system operacyjny to rozdzieli', 'Pomieszane lub utracone wiersze', 'Plik zmieni się w JSON', 'Oba dostaną wyjątek'], 'Plik nie pilnuje kolejności zmian. To zadanie dla bazy danych.'),
    97: Q('A', 'Wiek ma być od 0 do 150. Gdzie to najlepiej sprawdzić?', ['W konstruktorze rekordu Person', 'W nagłówku pliku', 'Po zapisaniu do bazy', 'W metodzie split()'], 'Żadna osoba ze złym wiekiem nie powstanie, skądkolwiek przyjdą dane. Numer linii dopisze kod odczytu.'),
    98: Q('D', 'W linii 3 jest „Jan;25”, a reszta pliku ma przecinki. Ile pól da split(",", -1)?', ['0', '2', '3', '1'], 'Nie ma przecinka, więc całość to jedno pole. Sprawdzenie liczby pól wykryje taki wiersz.'),
    99: Q('C', 'Czego potrzeba, by CSV z cudzysłowami i nowymi liniami przeczytać poprawnie bez biblioteki?', ['Dwóch wywołań split()', 'Większego bufora', 'Czytania znak po znaku i pamiętania, czy jesteś w cudzysłowach', 'Usunięcia wszystkich cudzysłowów przed podziałem na kolumny'], 'To kilkadziesiąt linii kodu. W prawdziwym projekcie wybierz bibliotekę.'),
    100: Q('B', 'Które zdanie o CSV jest prawdziwe?', ['Zawsze używa przecinka', 'Przechowuje tylko tekst, bez typów', 'Obsługuje zagnieżdżone obiekty', 'Pozwala zmienić jeden wiersz w miejscu'], 'Liczby, daty i puste pola musisz rozpoznać sam.'),
  },
  grafiki: [
    { plik: 'q-excel', pytania: [4, 25, 27, 30, 31, 82, 83], svg: ['warstwy', { title: 'Czym zaskakuje plik z Excela?',
      alt: 'Średnik, przecinek w liczbach, znak FEFF, zgubione zera, wzory.',
      rows: [{ name: 'separator', desc: 'w polskiej wersji średnik', tag: 'a;b;c', tone: 'net' }, { name: 'liczby', desc: 'przecinek zamiast kropki', tag: '2,50', tone: 'net' }, { name: 'początek pliku', desc: 'niewidoczny znak przed nazwą', tag: 'uFEFF', tone: 'host' }, { name: 'kod 00123', desc: 'po zapisie z Excela bez zer', tag: '123', tone: 'no' }, { name: 'tekst =1+1', desc: 'działa jak wzór', tag: '2', tone: 'no' }], note: 'Zacznij od obejrzenia pliku w zwykłym edytorze.' }] },
    { plik: 'q-puste', pytania: [22, 23, 81, 98], svg: ['warstwy', { title: 'Ile części da podział?',
      alt: 'a,,c daje trzy. a,, daje jedną, a z limitem -1 trzy. Dwa przecinki dają zero lub trzy.',
      rows: [{ name: '"a,,c"', desc: 'split(",")', tag: '3', tone: 'ok' }, { name: '"a,,"', desc: 'split(",")', tag: '1', tone: 'no' }, { name: '"a,,"', desc: 'split(",", -1)', tag: '3', tone: 'ok' }, { name: '",,"', desc: 'split(",")', tag: '0', tone: 'no' }], note: 'Bez -1 puste pola z końca wiersza znikają.' }] },
    { plik: 'q-dwielinie', pytania: [14, 47, 99], svg: ['warstwy', { title: 'Jeden wiersz tabeli w dwóch liniach pliku',
      alt: 'Linia pierwsza otwiera cudzysłów, druga go zamyka. readLine daje dwa złe wiersze, odczyt znak po znaku jeden.',
      rows: [{ name: 'linia 1', desc: 'Anna,"ul. Długa 5', tag: 'otwarty', tone: 'net' }, { name: 'linia 2', desc: 'Łódź"', tag: 'zamknięty', tone: 'net' }, { name: 'readLine()', desc: 'dwa niepełne wiersze', tag: 'źle', tone: 'no' }, { name: 'znak po znaku', desc: 'jeden wiersz, dwie wartości', tag: 'dobrze', tone: 'ok' }], note: 'Nowa linia kończy wiersz tylko poza cudzysłowami.' }] },
    { plik: 'q-import', pytania: [35, 65, 67, 84, 97], svg: ['przeplyw', { title: 'Spokojny import pliku',
      alt: 'Sprawdź nagłówek, sprawdź wszystkie wiersze, pokaż błędy lub zapisz całość.',
      steps: [{ code: 'nagłówek', lines: ['czy są potrzebne', 'kolumny'], tone: 'net' }, { code: 'wiersze', lines: ['liczba pól,', 'liczby, daty'], tone: 'vio' }, { code: 'błędy', lines: ['lista z numerami', 'linii i koniec'], tone: 'no' }, { code: 'zapis', lines: ['wszystko w jednej', 'transakcji'], tone: 'ok' }],
      note: 'Zapis dopiero wtedy, gdy lista błędów jest pusta.' }] },
    { plik: 'q-cudzyslow', pytania: [12, 13, 45, 60, 88], svg: ['warstwy', { title: 'Wartość i jej zapis w pliku',
      alt: 'Kot, Ewa w cudzysłowach. 5 cali z podwojonym cudzysłowem. Sam cudzysłów to cztery znaki.',
      rows: [{ name: 'Kot, Ewa', desc: 'zewnętrzne cudzysłowy', tag: '"Kot, Ewa"', tone: 'net' }, { name: '5" ekran', desc: 'cudzysłów w środku podwojony', tag: '"5"" ekran"', tone: 'net' }, { name: '"', desc: 'dwa zewnętrzne i jeden podwojony', tag: '""""', tone: 'vio' }], note: 'Po odczycie wraca to, co po lewej.' }] },
  ],
};
