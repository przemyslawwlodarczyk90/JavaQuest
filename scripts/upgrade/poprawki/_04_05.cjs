// 04/05 DataInputStream i DataOutputStream
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const IO = ['io.DataInputStream', 'io.DataOutputStream', 'io.FileInputStream', 'io.FileOutputStream', 'io.IOException'];
const FP = ['nio.file.Files', 'nio.file.Path'];
const DO = (f, a = '') => `new DataOutputStream(new FileOutputStream(${f}.toFile()${a}))`;
const DI = f => `new DataInputStream(new FileInputStream(${f}.toFile()))`;
// programy w quizie: zapis do pamieci zamiast do pliku
const ZAP = 'ByteArrayOutputStream cel = new ByteArrayOutputStream();\nDataOutputStream out = new DataOutputStream(cel);\n';
const ODC = 'DataInputStream in = new DataInputStream(new ByteArrayInputStream(cel.toByteArray()));\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Chcesz zapisać do pliku wiek, cenę i imię. Strumień bajtów zna tylko pojedyncze bajty. `DataOutputStream` zapisze całą liczbę jednym `writeInt()`, a `DataInputStream` odczyta ją przez `readInt()`. Zobaczysz też, co się dzieje, gdy pomylisz kolejność.' },
    { naglowek: 'Czym są DataOutputStream/DataInputStream — i czym NIE są', nowyNaglowek: 'Liczby zapisane jako bajty', tekst: '`DataOutputStream` zamienia wartość na stałą liczbę bajtów: `int` na 4, `double` na 8. `DataInputStream` składa je z powrotem.\n\nTaki plik nie jest tekstem, więc w Notatniku zobaczysz krzaki. Nie ma w nim też nazw pól. Program musi wiedzieć, że najpierw jest wiek, potem cena, a potem imię.' },
    { naglowek: 'DataStream jako paczka bez etykiet, pakowana i rozpakowywana w ustalonej kolejności', nowyNaglowek: 'Pudełka bez podpisów', tekst: 'Przy przeprowadzce ustawiasz w rzędzie pudełka bez podpisów: talerze, książki, buty. Rozpakujesz je dobrze tylko wtedy, gdy pamiętasz kolejność. Jeśli ją pomylisz, włożysz buty do kredensu i żadne pudełko cię nie ostrzeże.' },
    { naglowek: 'Ten sam rekord: tekst kontra binarnie', nowyNaglowek: 'Tekst czy bajty?', tekst: 'Liczba jako tekst zajmuje tyle bajtów, ile ma cyfr. Jako `int` zawsze 4.', kod: `liczba      tekst      int
7           1 bajt     4 bajty
1000        4 bajty    4 bajty
2000000000  10 bajtów  4 bajty`, grafika: { plik: 'rozmiary', svg: ['warstwy', {
      title: 'Ile bajtów zapisze każda metoda?',
      alt: 'writeBoolean 1 bajt, writeChar 2, writeInt 4, writeDouble 8, writeUTF dwa bajty długości i tekst.',
      rows: [{ name: 'writeBoolean(true)', desc: 'prawda albo fałsz', tag: '1 bajt', tone: 'net' }, { name: 'writeChar(\'A\')', desc: 'jeden znak', tag: '2 bajty', tone: 'net' }, { name: 'writeInt(7)', desc: 'także dla miliarda', tag: '4 bajty', tone: 'ok' }, { name: 'writeDouble(2.5)', desc: 'tyle samo co long', tag: '8 bajtów', tone: 'host' }, { name: 'writeUTF("ala")', desc: '2 bajty długości i 3 bajty tekstu', tag: '5 bajtów', tone: 'vio' }],
      note: 'Rozmiar liczb zależy od typu, a nie od wartości.' }] } },
    { naglowek: 'Zapis i odczyt typów prostych', nowyNaglowek: 'Zapis i odczyt', tekst: 'Do każdej metody `write...` jest para `read...`. Czytasz w tej samej kolejności.', kod: `try (DataOutputStream out = new DataOutputStream(new FileOutputStream("osoba.bin"))) {
    out.writeInt(30);
    out.writeDouble(175.5);
    out.writeUTF("Kasia");
}

try (DataInputStream in = new DataInputStream(new FileInputStream("osoba.bin"))) {
    int wiek = in.readInt();
    double wzrost = in.readDouble();
    String imie = in.readUTF();
    System.out.println(imie + " " + wiek + " " + wzrost); // Kasia 30 175.5
}` },
    { naglowek: 'Praktyczny przypadek: zapis wielu rekordów z licznikiem na początku', nowyNaglowek: 'Praktyka: lista osób', tekst: 'Na początku zapisz, ile jest osób. Przy odczycie od razu wiesz, ile razy powtórzyć pętlę.', kod: `record Osoba(int wiek, String imie) { }

static void zapisz(List<Osoba> osoby, DataOutputStream out) throws IOException {
    out.writeInt(osoby.size());
    for (Osoba o : osoby) {
        out.writeInt(o.wiek());
        out.writeUTF(o.imie());
    }
}

static List<Osoba> wczytaj(DataInputStream in) throws IOException {
    List<Osoba> osoby = new ArrayList<>();
    int ile = in.readInt();
    for (int i = 0; i < ile; i++) {
        osoby.add(new Osoba(in.readInt(), in.readUTF()));
    }
    return osoby;
}` },
    { naglowek: 'Co dzieje się przy odczycie zapisanych rekordów', nowyNaglowek: 'Odczyt krok po kroku', tekst: '1. `readInt()` bierze 4 bajty: liczbę osób.\n2. Drugie `readInt()` bierze następne 4 bajty: wiek.\n3. `readUTF()` bierze 2 bajty długości, a potem tyle bajtów tekstu.\n4. Pętla powtarza kroki 2 i 3 dla każdej osoby.\n5. Gdy bajtów zabraknie, poleci `EOFException`.', grafika: { plik: 'plik', svg: ['przeplyw', {
      title: 'Plik z jedną osobą: 30 lat, Ala',
      alt: 'Najpierw 4 bajty z liczbą osób 1, potem 4 bajty wieku 30, 2 bajty długości 3 i 3 bajty Ala.',
      steps: [{ code: '1', lines: ['ile osób', '4 bajty'], tone: 'host' }, { code: '30', lines: ['wiek', '4 bajty'], tone: 'ok' }, { code: '3', lines: ['długość imienia', '2 bajty'], tone: 'vio' }, { code: 'Ala', lines: ['imię', '3 bajty'], tone: 'vio' }],
      note: 'Razem 13 bajtów. Długość i tekst zapisuje jedno writeUTF().' }] } },
    { naglowek: 'writeUTF() to specjalny format Javy, nie zwykły UTF-8', nowyNaglowek: 'writeUTF() to nie zwykły plik tekstowy', tekst: '`writeUTF()` dopisuje przed tekstem 2 bajty z długością. Tekst może mieć najwyżej 65 535 bajtów, a dłuższy da `UTFDataFormatException`. Niektóre znaki, np. emoji, są też zapisane trochę inaczej niż w UTF-8. Dlatego taki napis czytaj przez `readUTF()`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zapis stanu gry.\n- Małe pliki z danymi, które czyta tylko twój program.\n- Rozmowa dwóch programów przez sieć.\n- Czytanie formatów opisanych bajt po bajcie, np. plików `.class`.' },
    { naglowek: 'Pułapka: odczyt w innej kolejności niż zapis', nowyNaglowek: 'Pułapka: zła kolejność', tekst: 'Plik nie pamięta, gdzie zaczyna się `int`, a gdzie `double`. Gdy pomylisz kolejność, często nie ma żadnego wyjątku. Dostajesz po prostu złe liczby.' },
    { naglowek: 'Odczyt w innej kolejności niż zapis', nowyNaglowek: 'Liczby bez sensu', tekst: 'W pliku jest `int` 42 i `double` 3.14, czyli 12 bajtów. Odczyt też bierze 12 bajtów, więc wyjątku nie ma.', kod: `// zapis: writeInt(42), writeDouble(3.14)
double d = in.readDouble(); // 8.96546174654E-313
int i = in.readInt();       // 1374389535` },
    { naglowek: 'Naprawa: odczyt dokładnie w kolejności zapisu', nowyNaglowek: 'Naprawa: ta sama kolejność', tekst: 'Trzymaj metodę zapisu i odczytu obok siebie. Łatwiej wtedy zauważyć, że zmieniła się tylko jedna.', kod: `// zapis: writeInt(42), writeDouble(3.14)
int i = in.readInt();       // 42
double d = in.readDouble(); // 3.14` },
    { naglowek: 'Kiedy DataStream, a kiedy format tekstowy', nowyNaglowek: 'Kiedy bajty, a kiedy tekst', tekst: '- Plik czyta tylko twój program i liczy się rozmiar: `DataOutputStream`.\n- Plik ma otworzyć człowiek lub program w innym języku: JSON albo CSV.\n- Pola będą się często zmieniać: JSON, bo ma nazwy pól.\n\nPrzy wielu małych zapisach wstaw w środek bufor: `new DataOutputStream(new BufferedOutputStream(new FileOutputStream(plik)))`.' },
    { naglowek: 'Katalog metod: DataOutputStream i DataInputStream', nowyNaglowek: 'Najważniejsze metody', tekst: 'Pary do zapisu i odczytu:\n- `writeInt` i `readInt`: 4 bajty,\n- `writeLong` i `readLong`: 8 bajtów,\n- `writeDouble` i `readDouble`: 8 bajtów,\n- `writeBoolean` i `readBoolean`: 1 bajt,\n- `writeByte` i `readByte`: 1 bajt,\n- `writeUTF` i `readUTF`: 2 bajty długości i tekst.\n\nDo tego:\n- `size()`: ile bajtów już zapisano,\n- `readFully(tablica)`: wypełnij całą tablicę albo rzuć wyjątek.\n\nPrzy końcu danych `readInt()` nie może zwrócić `-1`, bo to zwykła liczba. Dlatego rzuca `EOFException`.', kod: `try (DataInputStream in = new DataInputStream(new FileInputStream("wyniki.bin"))) {
    while (true) {
        System.out.println(in.readInt());
    }
} catch (EOFException e) {
    System.out.println("koniec pliku");
}` },
    { naglowek: 'Podsumowanie', tekst: '`DataOutputStream` zapisuje liczby i napisy jako bajty, a `DataInputStream` je odczytuje. Kolejność i typy muszą być takie same po obu stronach. Koniec danych zgłasza `EOFException`. Gdy zapisujesz listę, zacznij od liczby elementów.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Zapisz do pliku liczbę 100 przez writeInt(). Wypisz rozmiar pliku i odczytaj liczbę przez readInt().', hint: 'Rozmiar podaje Files.size(). Nie zależy on od wartości liczby.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(100);
    }
    System.out.println(Files.size(file)); // 4
    try (DataInputStream in = ${DI('file')}) {
        System.out.println(in.readInt()); // 100
    }
    Files.delete(file);
}` },
    2: { prompt: 'Zapisz cenę 99.99 raz przez writeDouble(), a raz przez writeFloat(). Odczytaj obie i wypisz jako double.', hint: 'float ma mniej dokładnych cyfr niż double.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeDouble(99.99);
        out.writeFloat(99.99f);
    }
    try (DataInputStream in = ${DI('file')}) {
        System.out.println(in.readDouble());         // 99.99
        System.out.println((double) in.readFloat()); // 99.98999786376953
    }
    Files.delete(file);
}` },
    3: { prompt: 'Zapisz wartości true i false. Odczytaj je raz przez readBoolean(), a potem sam bajty przez Files.readAllBytes().', hint: 'boolean zajmuje jeden bajt: 1 lub 0.', solution: imp(...IO, ...FP, 'util.Arrays') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeBoolean(true);
        out.writeBoolean(false);
    }
    try (DataInputStream in = ${DI('file')}) {
        System.out.println(in.readBoolean() + " " + in.readBoolean()); // true false
    }
    System.out.println(Arrays.toString(Files.readAllBytes(file))); // [1, 0]
    Files.delete(file);
}` },
    4: { prompt: 'Zapisz „żółw” przez writeUTF() i odczytaj. Wypisz rozmiar pliku i wyjaśnij, skąd się wziął.', hint: '2 bajty długości, a ż, ó i ł zajmują po 2 bajty.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeUTF("żółw");
    }
    System.out.println(Files.size(file)); // 9 = 2 (długość) + 2 + 2 + 2 + 1
    try (DataInputStream in = ${DI('file')}) {
        System.out.println(in.readUTF()); // żółw
    }
    Files.delete(file);
}` },
    5: { prompt: 'Zapisz do jednego pliku wiek 30, wzrost 175.5, imię „Kasia” i true. Odczytaj i wypisz w jednym wierszu.', hint: 'Metody read... wołaj w tej samej kolejności co write...', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(30);
        out.writeDouble(175.5);
        out.writeUTF("Kasia");
        out.writeBoolean(true);
    }
    try (DataInputStream in = ${DI('file')}) {
        int age = in.readInt();
        double height = in.readDouble();
        String name = in.readUTF();
        boolean active = in.readBoolean();
        System.out.println(name + " " + age + " " + height + " " + active); // Kasia 30 175.5 true
    }
    Files.delete(file);
}` },
    6: { prompt: 'Zapisz int 7 i napis „Test”, a potem odczytaj w złej kolejności: readUTF() i readInt(). Sprawdź, czy poleci wyjątek. Powtórz z liczbą 100 000.', hint: 'readUTF() bierze pierwsze 2 bajty jako długość. W liczbie 7 są to zera.', solution: imp('io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.DataInputStream', 'io.DataOutputStream', 'io.IOException') + `static void wrongOrder(int number) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    DataOutputStream out = new DataOutputStream(bytes);
    out.writeInt(number);
    out.writeUTF("Test");
    DataInputStream in = new DataInputStream(new ByteArrayInputStream(bytes.toByteArray()));
    try {
        System.out.println("[" + in.readUTF() + "] " + in.readInt());
    } catch (IOException e) {
        System.out.println(e.getClass().getSimpleName());
    }
}

public static void main(String[] args) throws IOException {
    wrongOrder(7);       // [] 458756, złe dane bez żadnego wyjątku
    wrongOrder(100_000); // UTFDataFormatException
}` },
    7: { prompt: 'Zapisz liczbę ludzi na Ziemi 8_200_000_000L i temperaturę 21.5f. Odczytaj obie. Dlaczego int by nie wystarczył?', hint: 'int kończy się na 2 147 483 647.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeLong(8_200_000_000L);
        out.writeFloat(21.5f);
    }
    try (DataInputStream in = ${DI('file')}) {
        long people = in.readLong();
        System.out.println(people + " " + in.readFloat()); // 8200000000 21.5
        System.out.println((int) people);                  // -389934592, int tego nie pomieści
    }
    Files.delete(file);
}` },
    8: { prompt: 'Zapisz znaki A, ł i C przez writeChar(), a potem ten sam tekst przez writeBytes("AłC"). Odczytaj oba i porównaj.', hint: 'writeBytes() zapisuje po jednym bajcie na znak, więc połowa litery ł przepada.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        for (char c : "AłC".toCharArray()) out.writeChar(c);
        out.writeBytes("AłC");
    }
    try (DataInputStream in = ${DI('file')}) {
        for (int i = 0; i < 3; i++) System.out.print(in.readChar());        // AłC
        System.out.println();
        for (int i = 0; i < 3; i++) System.out.print((char) in.readByte()); // ABC
        System.out.println();
    }
    Files.delete(file);
}` },
    9: { prompt: 'Zapisz int, double, boolean i napis „ala”. Po każdym zapisie wypisz out.size(). Porównaj z rozmiarem pliku.', hint: '4, potem +8, +1 i +5.', solution: imp('io.DataOutputStream', 'io.FileOutputStream', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(1);
        System.out.println(out.size()); // 4
        out.writeDouble(2.5);
        System.out.println(out.size()); // 12
        out.writeBoolean(true);
        System.out.println(out.size()); // 13
        out.writeUTF("ala");
        System.out.println(out.size()); // 18
    }
    System.out.println(Files.size(file)); // 18
    Files.delete(file);
}` },
    10: { prompt: 'Zapisz liczby od 1 do 10. Odczytaj je bez znajomości ich liczby: policz ją z rozmiaru pliku. Wypisz sumę.', hint: 'Każdy int ma 4 bajty, więc liczb jest rozmiar / 4.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        for (int i = 1; i <= 10; i++) out.writeInt(i);
    }
    long count = Files.size(file) / Integer.BYTES;
    int sum = 0;
    try (DataInputStream in = ${DI('file')}) {
        for (long i = 0; i < count; i++) sum += in.readInt();
    }
    System.out.println(count + " liczb, suma " + sum); // 10 liczb, suma 55
    Files.delete(file);
}` },
    11: { prompt: 'Utwórz record Product(int id, String name, double price) z metodami write(out) i static read(in). Zapisz klawiaturę za 149.99, odczytaj i porównaj przez equals().', hint: 'Dzięki dwóm metodom w jednym miejscu łatwo pilnować kolejności.', solution: imp(...IO, ...FP) + `record Product(int id, String name, double price) {
    void write(DataOutputStream out) throws IOException {
        out.writeInt(id);
        out.writeUTF(name);
        out.writeDouble(price);
    }

    static Product read(DataInputStream in) throws IOException {
        return new Product(in.readInt(), in.readUTF(), in.readDouble());
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    Product product = new Product(1, "Klawiatura", 149.99);
    try (DataOutputStream out = ${DO('file')}) {
        product.write(out);
    }
    try (DataInputStream in = ${DI('file')}) {
        Product loaded = Product.read(in);
        System.out.println(loaded);                 // Product[id=1, name=Klawiatura, price=149.99]
        System.out.println(loaded.equals(product)); // true
    }
    Files.delete(file);
}` },
    12: { prompt: 'Zapisz listę studentów (id, imię, ocena), zaczynając od ich liczby. Odczytaj ją do nowej listy. Sprawdź także pustą listę.', hint: 'Dla pustej listy w pliku będzie samo zero.', solution: imp(...IO, ...FP, 'util.ArrayList', 'util.List') + `record Student(int id, String name, double grade) { }

static void save(Path file, List<Student> students) throws IOException {
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(students.size());
        for (Student s : students) {
            out.writeInt(s.id());
            out.writeUTF(s.name());
            out.writeDouble(s.grade());
        }
    }
}

static List<Student> load(Path file) throws IOException {
    List<Student> students = new ArrayList<>();
    try (DataInputStream in = ${DI('file')}) {
        int count = in.readInt();
        for (int i = 0; i < count; i++) {
            students.add(new Student(in.readInt(), in.readUTF(), in.readDouble()));
        }
    }
    return students;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    save(file, List.of(new Student(1, "Ala", 4.5), new Student(2, "Bartek", 3.8)));
    load(file).forEach(System.out::println);
    save(file, List.of());
    System.out.println(load(file)); // []
    Files.delete(file);
}` },
    13: { prompt: 'Zapisz trzy książki (tytuł, rok) bez ich liczby. Czytaj do końca pliku. Potem utnij plik o 2 bajty i sprawdź, co się stanie.', hint: 'EOFException poleci w obu przypadkach, więc urwany plik wygląda jak zwykły koniec.', solution: imp('io.EOFException', ...IO, ...FP, 'util.ArrayList', 'util.Arrays', 'util.List') + `static List<String> load(Path file) throws IOException {
    List<String> books = new ArrayList<>();
    try (DataInputStream in = ${DI('file')}) {
        while (true) {
            String title = in.readUTF();
            books.add(title + " " + in.readInt());
        }
    } catch (EOFException e) {
        return books;
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    String[] titles = {"Lalka", "Ferdydurke", "Solaris"};
    int[] years = {1890, 1937, 1961};
    try (DataOutputStream out = ${DO('file')}) {
        for (int i = 0; i < titles.length; i++) {
            out.writeUTF(titles[i]);
            out.writeInt(years[i]);
        }
    }
    System.out.println(load(file)); // [Lalka 1890, Ferdydurke 1937, Solaris 1961]
    byte[] all = Files.readAllBytes(file);
    Files.write(file, Arrays.copyOf(all, all.length - 2));
    System.out.println(load(file)); // [Lalka 1890, Ferdydurke 1937], a błędu nie widać
    Files.delete(file);
}` },
    14: { prompt: 'Zapisz liczby 1–100 jako tekst ze spacjami i jako int. Porównaj rozmiary. Powtórz dla liczb od 1 000 001 do 1 000 100.', hint: 'Małe liczby są krótsze jako tekst, duże jako int.', solution: imp('io.DataOutputStream', 'io.FileOutputStream', 'io.IOException', ...FP) + `static void compare(int from) throws IOException {
    Path text = Files.createTempFile("tekst", ".txt"), binary = Files.createTempFile("bajty", ".bin");
    StringBuilder all = new StringBuilder();
    try (DataOutputStream out = ${DO('binary')}) {
        for (int i = from; i < from + 100; i++) {
            all.append(i).append(' ');
            out.writeInt(i);
        }
    }
    Files.writeString(text, all);
    System.out.println("tekst " + Files.size(text) + ", int " + Files.size(binary));
    Files.delete(text);
    Files.delete(binary);
}

public static void main(String[] args) throws IOException {
    compare(1);         // tekst 292, int 400
    compare(1_000_001); // tekst 800, int 400
}` },
    15: { prompt: 'Zapisz zamówienie: numer, klient, liczba produktów, a potem nazwa i cena w groszach każdego z nich. Odczytaj je i wypisz z sumą.', hint: 'Ceny jako liczba całkowita groszy sumują się dokładnie.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    String[] names = {"Mysz", "Klawiatura", "Monitor"};
    int[] prices = {4999, 14999, 89900};
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(1001);
        out.writeUTF("Jan Kowalski");
        out.writeInt(names.length);
        for (int i = 0; i < names.length; i++) {
            out.writeUTF(names[i]);
            out.writeInt(prices[i]);
        }
    }
    try (DataInputStream in = ${DI('file')}) {
        System.out.println("Zamówienie " + in.readInt() + ", " + in.readUTF());
        int count = in.readInt(), sum = 0;
        for (int i = 0; i < count; i++) {
            String name = in.readUTF();
            int price = in.readInt();
            sum += price;
            System.out.println("- " + name + ": " + price / 100 + " zł " + price % 100 + " gr");
        }
        System.out.println("razem " + sum / 100 + " zł " + sum % 100 + " gr"); // 1098 zł 98 gr
    }
    Files.delete(file);
}` },
    16: { prompt: 'Zapisz trzech pracowników bez licznika. Otwórz plik jeszcze raz i dopisz czwartego. Odczytaj wszystkich.', hint: 'new FileOutputStream(plik, true). Licznik na początku trzeba by poprawiać, dlatego go tu nie ma.', solution: imp('io.EOFException', ...IO, ...FP) + `static void add(Path file, String name, int salary) throws IOException {
    try (DataOutputStream out = ${DO('file', ', true')}) {
        out.writeUTF(name);
        out.writeInt(salary);
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    add(file, "Ala", 5000);
    add(file, "Bartek", 5500);
    add(file, "Celina", 6000);
    add(file, "Damian", 6500);
    try (DataInputStream in = ${DI('file')}) {
        while (true) System.out.println(in.readUTF() + " " + in.readInt());
    } catch (EOFException e) {
        System.out.println("koniec");
    }
    Files.delete(file);
}` },
    17: { prompt: 'Zapisz imiona i pensje pięciu osób, zaczynając od ich liczby. Podczas odczytu policz sumę i średnią. Dla pustego pliku z licznikiem 0 średnia ma wynosić 0.', hint: 'Imię też trzeba odczytać, nawet jeśli go nie używasz.', solution: imp('io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.DataInputStream', 'io.DataOutputStream', 'io.IOException') + `static byte[] save(String[] names, int[] salaries) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (DataOutputStream out = new DataOutputStream(bytes)) {
        out.writeInt(names.length);
        for (int i = 0; i < names.length; i++) {
            out.writeUTF(names[i]);
            out.writeInt(salaries[i]);
        }
    }
    return bytes.toByteArray();
}

static void report(byte[] data) throws IOException {
    try (DataInputStream in = new DataInputStream(new ByteArrayInputStream(data))) {
        int count = in.readInt();
        long sum = 0;
        for (int i = 0; i < count; i++) {
            in.readUTF(); // pomija imię
            sum += in.readInt();
        }
        System.out.println("suma " + sum + ", średnia " + (count == 0 ? 0 : (double) sum / count));
    }
}

public static void main(String[] args) throws IOException {
    report(save(new String[]{"Ala", "Bartek", "Celina", "Damian", "Ewa"},
        new int[]{4500, 5200, 6100, 4800, 5900})); // suma 26500, średnia 5300.0
    report(save(new String[0], new int[0]));       // suma 0, średnia 0.0
}` },
    18: { prompt: 'Zapisz sześć produktów z cenami i licznikiem. Podczas odczytu znajdź najdroższy, bez tworzenia listy.', hint: 'Zapamiętuj tylko nazwę i cenę najlepszego dotąd.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    String[] names = {"Laptop", "Mysz", "Monitor", "Klawiatura", "Słuchawki", "Kamera"};
    double[] prices = {3500, 49.99, 899, 149.99, 199, 599};
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(names.length);
        for (int i = 0; i < names.length; i++) {
            out.writeUTF(names[i]);
            out.writeDouble(prices[i]);
        }
    }
    String best = null;
    double bestPrice = 0;
    try (DataInputStream in = ${DI('file')}) {
        int count = in.readInt();
        for (int i = 0; i < count; i++) {
            String name = in.readUTF();
            double price = in.readDouble();
            if (best == null || price > bestPrice) {
                best = name;
                bestPrice = price;
            }
        }
    }
    System.out.println(best + " " + bestPrice); // Laptop 3500.0
    Files.delete(file);
}` },
    19: { prompt: 'Zapisz osiem osób z wiekiem. Podczas odczytu wypisz tylko te, które mają co najmniej 18 lat, i policz pozostałe.', hint: 'Odczytaj oba pola przed sprawdzeniem warunku, bo inaczej zgubisz miejsce w pliku.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    String[] names = {"Ala", "Bartek", "Celina", "Damian", "Ewa", "Filip", "Gosia", "Henryk"};
    int[] ages = {17, 22, 15, 30, 18, 12, 45, 16};
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(names.length);
        for (int i = 0; i < names.length; i++) {
            out.writeUTF(names[i]);
            out.writeInt(ages[i]);
        }
    }
    int minors = 0;
    try (DataInputStream in = ${DI('file')}) {
        int count = in.readInt();
        for (int i = 0; i < count; i++) {
            String name = in.readUTF();
            int age = in.readInt();
            if (age >= 18) System.out.println(name + " " + age); // Bartek, Damian, Ewa, Gosia
            else minors++;
        }
    }
    System.out.println("niepełnoletnich: " + minors); // 4
    Files.delete(file);
}` },
    20: { prompt: 'Zapisz od 3 do 7 wpisów logu (kod i wiadomość), losując ich liczbę. Czytaj do EOFException i sprawdź, czy liczba odczytanych się zgadza.', hint: 'random.nextInt(3, 8) daje liczbę od 3 do 7.', solution: imp('io.EOFException', ...IO, ...FP, 'util.Random') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    int written = new Random().nextInt(3, 8);
    try (DataOutputStream out = ${DO('file')}) {
        for (int i = 0; i < written; i++) {
            out.writeInt(i);
            out.writeUTF("wiadomość " + i);
        }
    }
    int count = 0;
    try (DataInputStream in = ${DI('file')}) {
        while (true) {
            in.readInt();
            in.readUTF();
            count++;
        }
    } catch (EOFException e) {
        System.out.println(count == written); // true
    }
    Files.delete(file);
}` },
    21: { prompt: 'Napisz małą bazę klientów w pliku: zapisz listę, wczytaj, dodaj klienta i usuń klienta po id. Dodanie zajętego id ma rzucić wyjątek.', hint: 'Dodawanie i usuwanie: wczytaj listę, zmień ją i zapisz całą od nowa.', solution: imp(...IO, ...FP, 'util.ArrayList', 'util.List') + `record Client(int id, String name, double balance) { }

static void save(Path file, List<Client> clients) throws IOException {
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(clients.size());
        for (Client c : clients) {
            out.writeInt(c.id());
            out.writeUTF(c.name());
            out.writeDouble(c.balance());
        }
    }
}

static List<Client> load(Path file) throws IOException {
    List<Client> clients = new ArrayList<>();
    try (DataInputStream in = ${DI('file')}) {
        int count = in.readInt();
        for (int i = 0; i < count; i++) clients.add(new Client(in.readInt(), in.readUTF(), in.readDouble()));
    }
    return clients;
}

static void add(Path file, Client client) throws IOException {
    List<Client> clients = load(file);
    if (clients.stream().anyMatch(c -> c.id() == client.id())) {
        throw new IllegalArgumentException("id " + client.id() + " jest zajęte");
    }
    clients.add(client);
    save(file, clients);
}

static boolean remove(Path file, int id) throws IOException {
    List<Client> clients = load(file);
    boolean removed = clients.removeIf(c -> c.id() == id);
    if (removed) save(file, clients);
    return removed;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("klienci", ".bin");
    save(file, List.of(new Client(1, "Ala", 1000), new Client(2, "Bartek", 2000)));
    add(file, new Client(3, "Celina", 3000));
    System.out.println(load(file).size());                      // 3
    System.out.println(remove(file, 2) + " " + remove(file, 9)); // true false
    System.out.println(load(file));                             // Ala i Celina
    try {
        add(file, new Client(1, "Damian", 0));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // id 1 jest zajęte
    }
    Files.delete(file);
}` },
    22: { prompt: 'Dwa pliki mają listy uczniów z licznikiem na początku. Połącz je w jeden plik z poprawnym licznikiem i odczytaj wynik.', hint: 'Najpierw odczytaj oba liczniki i zapisz ich sumę. Resztę bajtów przelej przez transferTo().', solution: imp('io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.DataInputStream', 'io.DataOutputStream', 'io.IOException') + `static byte[] save(String... names) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    DataOutputStream out = new DataOutputStream(bytes);
    out.writeInt(names.length);
    for (String name : names) out.writeUTF(name);
    return bytes.toByteArray();
}

static byte[] join(byte[] first, byte[] second) throws IOException {
    DataInputStream a = new DataInputStream(new ByteArrayInputStream(first));
    DataInputStream b = new DataInputStream(new ByteArrayInputStream(second));
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    DataOutputStream out = new DataOutputStream(bytes);
    out.writeInt(a.readInt() + b.readInt());
    a.transferTo(out);
    b.transferTo(out);
    return bytes.toByteArray();
}

public static void main(String[] args) throws IOException {
    byte[] all = join(save("Ala", "Bartek", "Celina"), save("Damian", "Ewa"));
    DataInputStream in = new DataInputStream(new ByteArrayInputStream(all));
    int count = in.readInt();
    System.out.println(count); // 5
    for (int i = 0; i < count; i++) System.out.println(in.readUTF());
    // samo sklejenie plików zostawiłoby drugi licznik w środku danych
}` },
    23: { prompt: 'Zmień cenę produktu o id 3 w pliku z pięcioma produktami. Czytaj stary plik i od razu pisz nowy, a na końcu zamień pliki.', hint: 'Files.move(nowy, stary, StandardCopyOption.REPLACE_EXISTING). Dzięki temu po awarii stary plik zostaje cały.', solution: imp(...IO, ...FP, 'nio.file.StandardCopyOption') + `static void changePrice(Path file, int wantedId, double newPrice) throws IOException {
    Path changed = Files.createTempFile("nowy", ".bin");
    try (DataInputStream in = ${DI('file')};
         DataOutputStream out = ${DO('changed')}) {
        int count = in.readInt();
        out.writeInt(count);
        for (int i = 0; i < count; i++) {
            int id = in.readInt();
            String name = in.readUTF();
            double price = in.readDouble();
            out.writeInt(id);
            out.writeUTF(name);
            out.writeDouble(id == wantedId ? newPrice : price);
        }
    }
    Files.move(changed, file, StandardCopyOption.REPLACE_EXISTING);
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    String[] names = {"Mysz", "Klawiatura", "Monitor", "Kamera", "Słuchawki"};
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(names.length);
        for (int i = 0; i < names.length; i++) {
            out.writeInt(i + 1);
            out.writeUTF(names[i]);
            out.writeDouble(100 * (i + 1));
        }
    }
    changePrice(file, 3, 799);
    try (DataInputStream in = ${DI('file')}) {
        int count = in.readInt();
        for (int i = 0; i < count; i++) {
            System.out.println(in.readInt() + " " + in.readUTF() + " " + in.readDouble()); // 3 Monitor 799.0
        }
    }
    Files.delete(file);
}` },
    24: { prompt: 'Zacznij plik od liczby 0xCAFE i wersji 1, potem zapisz oceny. Przy odczycie odrzuć plik z innym początkiem lub nieznaną wersją. Sprawdź dobry plik i zwykły tekst.', hint: 'Najpierw sprawdź początek, dopiero potem czytaj resztę.', solution: imp(...IO, ...FP, 'util.Arrays') + `static double[] load(Path file) throws IOException {
    try (DataInputStream in = ${DI('file')}) {
        if (in.readInt() != 0xCAFE) throw new IOException("to nie jest plik z ocenami");
        int version = in.readInt();
        if (version != 1) throw new IOException("nieznana wersja " + version);
        double[] grades = new double[in.readInt()];
        for (int i = 0; i < grades.length; i++) grades[i] = in.readDouble();
        return grades;
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("oceny", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(0xCAFE);
        out.writeInt(1);
        out.writeInt(3);
        for (double grade : new double[]{4.5, 3.8, 5.0}) out.writeDouble(grade);
    }
    System.out.println(Arrays.toString(load(file))); // [4.5, 3.8, 5.0]
    Files.writeString(file, "zwykły tekst");
    try {
        load(file);
    } catch (IOException e) {
        System.out.println(e.getMessage()); // to nie jest plik z ocenami
    }
    Files.delete(file);
}` },
    25: { prompt: 'Zapisz 20 losowych wyników od 0 do 100. Podczas odczytu policz najmniejszy, największy, średnią i ile jest powyżej 50.', hint: 'IntSummaryStatistics ma accept(liczba), getMin(), getMax() i getAverage().', solution: imp(...IO, ...FP, 'util.IntSummaryStatistics', 'util.Random') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    Random random = new Random(42);
    try (DataOutputStream out = ${DO('file')}) {
        for (int i = 0; i < 20; i++) out.writeInt(random.nextInt(101));
    }
    IntSummaryStatistics stats = new IntSummaryStatistics();
    int above = 0;
    try (DataInputStream in = ${DI('file')}) {
        for (int i = 0; i < 20; i++) {
            int score = in.readInt();
            stats.accept(score);
            if (score > 50) above++;
        }
    }
    System.out.println(stats.getMin() + " " + stats.getMax() + " " + stats.getAverage());
    System.out.println("powyżej 50: " + above);
    Files.delete(file);
}` },
    26: { prompt: 'Znajdź towar po kodzie, czytając plik po kolei i kończąc zaraz po znalezieniu. Zwróć Optional. Sprawdź kod 1005 i 9999.', hint: 'Zapisz licznik na początku. Wtedy brak towaru nie wymaga wyjątku.', solution: imp(...IO, ...FP, 'util.Optional') + `static Optional<String> find(Path file, int wanted) throws IOException {
    try (DataInputStream in = ${DI('file')}) {
        int count = in.readInt();
        for (int i = 0; i < count; i++) {
            int code = in.readInt();
            String name = in.readUTF();
            if (code == wanted) return Optional.of(name);
        }
    }
    return Optional.empty();
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(10);
        for (int i = 0; i < 10; i++) {
            out.writeInt(1000 + i);
            out.writeUTF("towar " + i);
        }
    }
    System.out.println(find(file, 1005)); // Optional[towar 5]
    System.out.println(find(file, 9999)); // Optional.empty
    Files.delete(file);
}` },
    27: { prompt: 'Zamień wiersze „Jan,25,Warszawa” na plik binarny. Zły wiersz pomiń i wypisz jego numer. Odczytaj wynik.', hint: 'Integer.parseInt() rzuca NumberFormatException. Sprawdź pola przed pierwszym write...', solution: imp('io.BufferedReader', 'io.EOFException', ...IO, 'io.StringReader', ...FP) + `public static void main(String[] args) throws IOException {
    String csv = "Jan,25,Warszawa\\nAla,trzydzieści,Kraków\\nBartek,22,Gdańsk\\nEwa";
    Path file = Files.createTempFile("osoby", ".bin");
    try (BufferedReader reader = new BufferedReader(new StringReader(csv));
         DataOutputStream out = ${DO('file')}) {
        String line;
        for (int number = 1; (line = reader.readLine()) != null; number++) {
            String[] parts = line.split(",", -1);
            try {
                if (parts.length != 3) throw new NumberFormatException();
                int age = Integer.parseInt(parts[1]); // sprawdza przed zapisem
                out.writeUTF(parts[0]);
                out.writeInt(age);
                out.writeUTF(parts[2]);
            } catch (NumberFormatException e) {
                System.out.println("pomijam wiersz " + number); // 2 i 4
            }
        }
    }
    try (DataInputStream in = ${DI('file')}) {
        while (true) System.out.println(in.readUTF() + " " + in.readInt() + " " + in.readUTF());
    } catch (EOFException e) {
        System.out.println("koniec"); // wcześniej Jan i Bartek
    }
    Files.delete(file);
}` },
    28: { prompt: 'Wersja 1 pliku ma imię i wiek, wersja 2 także e-mail. Napisz jedną metodę read(), która czyta obie. Dla wersji 1 wpisz „brak”, a wersję 3 odrzuć.', hint: 'Numer wersji jest na początku. Od niego zależy, które pola czytać.', solution: imp('io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.DataInputStream', 'io.DataOutputStream', 'io.IOException') + `record Person(String name, int age, String email) { }

static byte[] write(int version, Person p) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    DataOutputStream out = new DataOutputStream(bytes);
    out.writeInt(version);
    out.writeUTF(p.name());
    out.writeInt(p.age());
    if (version >= 2) out.writeUTF(p.email());
    return bytes.toByteArray();
}

static Person read(byte[] data) throws IOException {
    DataInputStream in = new DataInputStream(new ByteArrayInputStream(data));
    int version = in.readInt();
    if (version < 1 || version > 2) throw new IOException("nieznana wersja " + version);
    return new Person(in.readUTF(), in.readInt(), version >= 2 ? in.readUTF() : "brak");
}

public static void main(String[] args) throws IOException {
    Person person = new Person("Ala", 30, "ala@example.com");
    System.out.println(read(write(1, person))); // Person[name=Ala, age=30, email=brak]
    System.out.println(read(write(2, person))); // Person[name=Ala, age=30, email=ala@example.com]
    try {
        read(write(3, person));
    } catch (IOException e) {
        System.out.println(e.getMessage()); // nieznana wersja 3
    }
}` },
    29: { prompt: 'Zapisz sześć zadań (opis, czy wykonane, priorytet). Odczytaj i wypisz niewykonane od najwyższego priorytetu, a przy remisie alfabetycznie.', hint: 'Comparator.comparingInt(...).reversed().thenComparing(...).', solution: imp(...IO, ...FP, 'util.ArrayList', 'util.Comparator', 'util.List') + `record Task(String text, boolean done, int priority) { }

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zadania", ".bin");
    List<Task> tasks = List.of(new Task("wdrożenie", false, 3), new Task("poprawka", true, 5),
        new Task("przegląd", false, 1), new Task("dokumentacja", false, 3),
        new Task("testy", true, 4), new Task("awaria", false, 5));
    try (DataOutputStream out = ${DO('file')}) {
        out.writeInt(tasks.size());
        for (Task t : tasks) {
            out.writeUTF(t.text());
            out.writeBoolean(t.done());
            out.writeInt(t.priority());
        }
    }
    List<Task> loaded = new ArrayList<>();
    try (DataInputStream in = ${DI('file')}) {
        int count = in.readInt();
        for (int i = 0; i < count; i++) loaded.add(new Task(in.readUTF(), in.readBoolean(), in.readInt()));
    }
    loaded.stream()
        .filter(t -> !t.done())
        .sorted(Comparator.comparingInt(Task::priority).reversed().thenComparing(Task::text))
        .forEach(t -> System.out.println(t.priority() + " " + t.text()));
    // 5 awaria, 3 dokumentacja, 3 wdrożenie, 1 przegląd
    Files.delete(file);
}` },
    30: { prompt: 'Prowadź dziennik konta: każda operacja to czas, rodzaj (wpłata lub wypłata) i kwota w groszach. Dopisuj je na końcu pliku. Odczytaj i policz saldo, zaczynając od 1000 zł. Nieznany rodzaj ma rzucić wyjątek.', hint: 'Każda operacja to osobne otwarcie z true. Kwoty trzymaj w long.', solution: imp('io.EOFException', ...IO, ...FP, 'time.Instant') + `static void add(Path file, String type, long amount) throws IOException {
    try (DataOutputStream out = ${DO('file', ', true')}) {
        out.writeLong(System.currentTimeMillis());
        out.writeUTF(type);
        out.writeLong(amount);
    }
}

static long balance(Path file, long balance) throws IOException {
    try (DataInputStream in = ${DI('file')}) {
        while (true) {
            Instant time = Instant.ofEpochMilli(in.readLong());
            String type = in.readUTF();
            long amount = in.readLong();
            balance += switch (type) {
                case "wpłata" -> amount;
                case "wypłata" -> -amount;
                default -> throw new IOException("nieznany rodzaj: " + type);
            };
            System.out.println(time + " " + type + " " + amount / 100 + " zł, saldo " + balance / 100 + " zł");
        }
    } catch (EOFException e) {
        return balance;
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("konto", ".bin");
    add(file, "wpłata", 200_00);
    add(file, "wypłata", 50_00);
    add(file, "wpłata", 500_00);
    add(file, "wypłata", 100_00);
    System.out.println(balance(file, 1000_00) / 100); // 1550
    Files.delete(file);
}` },
  },
  quiz: {
    1: Q('B', 'Chcesz zapisać do pliku int jednym wywołaniem i nie jako tekst. Czego użyć?', ['BufferedWriter', 'DataOutputStream', 'FileWriter', 'BufferedOutputStream'], 'Ma writeInt(). BufferedOutputStream zna tylko write(), które zapisuje jeden bajt.'),
    2: Q('A', 'writeInt(7) i writeInt(2_000_000_000). Ile bajtów zajmą?', ['4 i 4', '1 i 10', '1 i 4', '4 i 8'], 'O rozmiarze decyduje typ. 1 i 10 bajtów wyszłoby przy zapisie tekstem.'),
    3: Q('A', 'Zapisujesz 1000 liczb przez writeDouble(). Jak duży będzie plik?', ['8000 bajtów', '4000 bajtów', '1000 bajtów', 'Zależy od liczb'], 'Każdy double to 8 bajtów, także 0.0.'),
    4: Q('D', 'Zapisujesz 100 odpowiedzi tak/nie przez writeBoolean(). Ile to bajtów?', ['13', '400', '200', '100'], 'Po jednym bajcie na wartość. Do 13 zeszłoby się dopiero przy upchaniu ośmiu wartości w bajcie.'),
    5: Q('D', 'Zapis: writeInt(wiek), writeUTF(imie). Jak czytać?', ['readUTF(), readInt()', 'Kolejność jest dowolna', 'readLine()', 'readInt(), readUTF()'], 'W pliku nie ma nazw pól. Pierwsze 4 bajty to wiek i tak trzeba je odczytać.'),
    6: Q('A', 'Co podasz do new DataOutputStream( ... ), żeby pisać do pliku?', ['new FileOutputStream("a.bin")', '"a.bin"', 'new FileWriter("a.bin")', 'Path.of("a.bin")'], 'Potrzebny jest strumień bajtów. FileWriter przyjmuje znaki, a nie bajty.'),
    7: Q('C', 'Otwierasz plik z writeInt(65) w Notatniku. Co zobaczysz?', ['65', 'int: 65', 'Dziwne znaki i literę A', 'Zawsze pusty plik'], 'W pliku są bajty 0, 0, 0, 65. Ostatni wygląda jak A, a zera jak nic albo dziwne znaki.'),
    8: Q('B', 'Co DataOutputStream dokłada do zwykłego strumienia?', ['Kompresję', 'Metody do liczb i napisów', 'Szyfrowanie', 'Podział na wiersze'], 'Bajty nadal zapisuje strumień, na który go nałożono.'),
    9: Q('D', 'Dlaczego readInt() jest szybsze niż wczytanie tekstu i Integer.parseInt()?', ['Pomija małe liczby', 'Używa drugiego procesora', 'Nie sięga do pliku', 'Nie trzeba przeliczać cyfr'], 'Wystarczy złożyć 4 bajty. Tekst trzeba podzielić i przeliczyć cyfra po cyfrze.'),
    10: Q('B', 'Milion liczb od 0 do 9. Co zajmie mniej miejsca: writeInt() czy tekst ze spacjami?', ['writeInt()', 'Tekst', 'Tyle samo', 'Nie da się ustalić'], 'Cyfra i spacja to 2 bajty, a int zawsze 4. Dla dużych liczb jest odwrotnie.'),
    11: Q('B', 'Co wypisze:', ['3', '5', '6', '4'], 'Dwa bajty z długością i trzy litery.', M('', ZAP + 'out.writeUTF("ala");\nSystem.out.println(out.size());')),
    12: Q('A', 'Plik zapisał edytor tekstu. Co da readUTF()?', ['Raczej wyjątek albo zły tekst', 'Cały tekst pliku', 'Pierwszy wiersz', 'Zawsze pusty napis'], 'Dwie pierwsze litery uzna za długość. Do takich plików jest BufferedReader.'),
    13: Q('A', 'Skąd wiesz, że dla readInt() skończyły się dane?', ['Leci EOFException', 'Zwraca -1', 'Zwraca null', 'Zwraca 0'], '-1, tak jak 0, może być zwykłą liczbą z pliku.'),
    14: Q('B', 'Pętla: while ((n = in.readInt()) != -1). Co jest źle?', ['Nic, tak się to robi', 'Skończy się na zapisanej liczbie -1', 'Pominie co drugą liczbę', 'Nie skompiluje się'], 'A jeśli -1 nie ma w pliku, i tak poleci EOFException.'),
    15: Q('C', 'Co złapie catch (IOException e), gdy readInt() trafi na koniec pliku?', ['Nic, program się zatrzyma', 'NullPointerException', 'EOFException, bo to rodzaj IOException', 'Tylko błędy dysku'], 'Jeśli koniec jest dla ciebie czymś zwykłym, złap EOFException osobno i wcześniej.'),
    16: Q('A', 'Zapisujesz czas z System.currentTimeMillis(). Która metoda?', ['writeLong()', 'writeInt()', 'writeShort()', 'writeByte()'], 'To liczba około 1 700 000 000 000, więc w int się nie zmieści.'),
    17: Q('A', 'Co zyskasz i stracisz, używając writeFloat() zamiast writeDouble()?', ['Mniejszy plik, mniej dokładne liczby', 'Większy plik, dokładniejsze liczby', 'Nic, to to samo', 'Szybszy odczyt, brak ułamków'], '4 bajty zamiast 8. Cena 99.99 wróci jako około 99.989998.'),
    18: Q('C', 'Czemu writeChar(\'A\') zajmuje 2 bajty, a w pliku tekstowym A to 1?', ['Dopisuje długość', 'Dopisuje koniec wiersza', 'char w Javie ma zawsze 2 bajty', 'Zapisuje literę dwa razy'], 'UTF-8 używa jednego bajtu dla zwykłych liter, a dwóch np. dla ł.'),
    19: Q('A', 'Skąd zaimportujesz DataInputStream?', ['java.io', 'java.util', 'java.sql', 'java.nio.file'], 'Są tam wszystkie strumienie z tego rozdziału.'),
    20: Q('B', 'Masz DataOutputStream. Czy możesz zapisać nim zwykłą tablicę byte[]?', ['Nie, tylko liczby', 'Tak, przez write(tablica)', 'Tak, ale tylko przez writeUTF()', 'Nie, trzeba drugiego strumienia'], 'To nadal OutputStream. Zapisz przed tablicą jej długość, a odczytasz ją przez readFully().'),
    21: Q('A', 'Zapisujesz listę o dowolnej długości. Od czego zacząć?', ['Od liczby elementów', 'Od ostatniego elementu', 'Od pustego wiersza', 'Od słowa „lista”'], 'Przy odczycie wystarczy zwykła pętla for. Pustą listę też da się wtedy rozpoznać.'),
    22: Q('B', 'W pliku nie ma liczby elementów. Jak przeczytać wszystkie?', ['Nie da się', 'Pętla while (true) i EOFException', 'Pętla do readInt() == 0', 'Pętla while (in != null)'], 'Minus: urwany plik wygląda wtedy tak samo jak zwykły koniec.'),
    23: Q('C', 'Zapisujesz osoby jako record. Co z niego masz przy sprawdzaniu odczytu?', ['Sam zapisze się do pliku', 'Zajmie mniej bajtów', 'Porównasz go przez equals()', 'Pominie puste pola'], 'Gdy odczytany record równa się zapisanemu, kolejność pól się zgadza.'),
    24: Q('A', 'Czy DataOutputStream zapisze cały record jednym wywołaniem?', ['Nie, zapisujesz pole po polu', 'Tak, przez writeRecord()', 'Tak, przez writeUTF(record)', 'Tak, przez write(record)'], 'Całe obiekty zapisuje ObjectOutputStream, który poznasz później w tym rozdziale.'),
    25: Q('D', 'Produkt to int, napis i double. Czy każdy zajmie w pliku tyle samo?', ['Tak, 12 bajtów', 'Tak, 16 bajtów', 'Tak, jeśli to record', 'Nie, zależy od napisu'], 'int i double są stałe, ale „Mysz” jest krótsza niż „Klawiatura”.'),
    26: Q('D', 'W środku pliku zmieniasz nazwę „Mysz” na „Klawiatura”. Czemu trzeba przepisać resztę?', ['Plik jest tylko do odczytu', 'Zmieni się kodowanie', 'Tak każe kompilator', 'Dłuższy napis zamazałby następne dane'], 'Plik nie rozsuwa się sam. Liczbę o stałym rozmiarze można by podmienić w miejscu.'),
    27: Q('B', 'Dwa wątki zapisują osoby do jednego DataOutputStream. Co grozi?', ['Plik zniknie', 'Pola dwóch osób się przemieszają', 'Drugi wątek dostanie wyjątek', 'Nic, plik pilnuje kolejności'], 'Między wiekiem a imieniem może wejść drugi wątek. Zapisuj całą osobę w bloku synchronized.'),
    28: Q('B', 'Milion razy wołasz writeInt() i trwa to długo. Co dodać?', ['flush() po każdym zapisie', 'BufferedOutputStream w środku', 'Drugi DataOutputStream', 'writeLong() zamiast writeInt()'], 'Bez bufora każde writeInt() to osobny zapis do systemu.'),
    29: Q('A', 'Czy sam DataOutputStream zbiera bajty przed zapisem?', ['Nie, od razu oddaje je dalej', 'Tak, 8192 bajty', 'Tak, do pełnego kilobajta', 'Tak, aż do close()'], 'Dlatego do wielu małych zapisów dokłada się BufferedOutputStream.'),
    30: Q('D', 'Zapis: writeLong(5). Odczyt: readInt(). Co dostaniesz?', ['5', 'EOFException', 'Błąd kompilacji', '0'], 'long to 8 bajtów, a pierwsze 4 z nich to zera. Piątka jest dopiero w drugiej czwórce.'),
    31: Q('D', 'Co wypisze:', ['30 Kasia', 'Kasia 0', 'wyjątek', 'Kasia 30'], 'Odczyt idzie w kolejności zapisu, a wypisanie może być już w dowolnej.', M('', ZAP + 'out.writeInt(30);\nout.writeUTF("Kasia");\n' + ODC + 'int wiek = in.readInt();\nSystem.out.println(in.readUTF() + " " + wiek);')),
    32: Q('C', 'Co wypisze:', ['5', '10', '-5', '15'], 'Java liczy od lewej: najpierw odczyta 5, potem 10, a więc 5 - 10.', M('', ZAP + 'out.writeInt(5);\nout.writeInt(10);\n' + ODC + 'System.out.println(in.readInt() - in.readInt());')),
    33: Q('D', 'W pliku jest jeden int. Co zrobi drugie readInt()?', ['Zwróci to samo', 'Zwróci 0', 'Zwróci -1', 'Rzuci EOFException'], 'Strumień idzie tylko do przodu, a dalej nie ma już bajtów.'),
    34: Q('B', 'writeUTF("") i readUTF(). Co dostaniesz?', ['null', 'Pusty napis', 'EOFException', 'Spację'], 'W pliku są dwa bajty: długość 0. Dla null writeUTF() rzuciłoby NullPointerException.'),
    35: Q('C', 'W pliku jest tylko writeInt(10), a wołasz readDouble(). Co się stanie?', ['Dostaniesz 10.0', 'Dostaniesz 0.0', 'Poleci EOFException', 'Dostaniesz 10'], 'double potrzebuje 8 bajtów, a w pliku są tylko 4. Java nie dopełni reszty zerami.'),
    36: Q('B', 'Co wypisze:', ['true false', '1 0', 'false true', 'wyjątek'], 'boolean to jeden bajt, więc zwykłe readByte() pokaże 1 lub 0.', M('', ZAP + 'out.writeBoolean(true);\nout.writeBoolean(false);\n' + ODC + 'System.out.println(in.readByte() + " " + in.readByte());')),
    37: Q('C', 'Plik z samymi int ma 40 bajtów. Ile jest w nim liczb?', ['40', '20', '10', '5'], '40 / 4. Tak można policzyć elementy, gdy wszystkie mają stały rozmiar.'),
    38: Q('B', 'Co zrobi pierwsze readUTF() w pustym pliku?', ['Zwróci ""', 'Rzuci EOFException', 'Zwróci null', 'Będzie czekać'], 'Nie ma nawet dwóch bajtów z długością.'),
    39: Q('A', 'Co wypisze:', ['[] 458756', 'Test 7', 'wyjątek', '[7] 0'], 'Dwa pierwsze bajty liczby 7 to zera, więc napis ma długość 0. Reszta jest przesunięta, a wyjątku nie ma.', M('', ZAP + 'out.writeInt(7);\nout.writeUTF("Test");\n' + ODC + 'System.out.println("[" + in.readUTF() + "] " + in.readInt());')),
    40: Q('C', 'Na początku pliku jest liczba osób 3. Dopisujesz czwartą na końcu z true. Co zobaczysz przy odczycie?', ['Cztery osoby', 'Wyjątek', 'Trzy osoby', 'Tylko czwartą'], 'Pętla wierzy licznikowi, a ten się nie zmienił. Zapisz plik od nowa albo nie używaj licznika.'),
    41: Q('C', 'Liczby 1–100 zajęły jako tekst 292 bajty, a jako int 400. Czemu?', ['int dopisuje spacje', 'Tekst zgubił część liczb', 'Małe liczby mają mało cyfr', 'Plik tekstowy jest spakowany'], 'Większość to dwie cyfry i spacja, czyli 3 bajty. Od czterech cyfr wygrywa int.'),
    42: Q('D', 'Plik zaczyna się od umówionej liczby 0xCAFE. Po co?', ['Żeby był mniejszy', 'Żeby go zaszyfrować', 'Żeby podać liczbę elementów', 'Żeby od razu odrzucić obcy plik'], 'Bez tego program próbowałby czytać np. zdjęcie jak listę osób.'),
    43: Q('B', 'Od jakich bajtów zaczyna się każdy plik .class?', ['JAVA', 'CA FE BA BE', '00 00 00 00', 'PK'], 'To szesnastkowo 0xCAFEBABE. Tak JVM poznaje skompilowaną klasę.'),
    44: Q('D', 'Po co na początku pliku zapisać numer wersji?', ['Żeby plik był szybszy', 'Żeby znać wersję Javy', 'Żeby policzyć zapisy', 'Żeby umieć czytać też stare pliki'], 'Gdy dojdzie nowe pole, program wie, czy ma go szukać.'),
    45: Q('B', 'Nowa wersja gry dodała jedno pole do zapisu. Gracze ładują stare pliki. Co się stanie bez numeru wersji?', ['Pole dostanie 0', 'Odczyt się przesunie i da złe dane', 'Gra zapyta o pole', 'Stare pliki same się zmienią'], 'Nowy kod przeczyta bajty następnego pola jako to nowe.'),
    46: Q('C', 'Usuwasz jednego klienta z pliku. Jak to zrobić najprościej?', ['in.delete(klient)', 'Zapisać w jego miejsce null', 'Wczytać listę, usunąć i zapisać od nowa', 'Skrócić plik o 10 bajtów'], 'Strumień nie umie wycinać ze środka.'),
    47: Q('A', 'Taki zapis całej listy po każdej zmianie działa dla 100 klientów. A dla 10 milionów?', ['Będzie bardzo wolny', 'Zadziała tak samo szybko', 'Nie skompiluje się', 'Zapisze tylko zmiany'], 'Jedna zmiana przepisuje wszystko. Przy takich danych użyj bazy.'),
    48: Q('C', 'Szukasz klienta w pliku, czytając od początku. Kiedy trwa to najdłużej?', ['Gdy jest pierwszy', 'Gdy ma krótkie imię', 'Gdy go nie ma', 'Zawsze tak samo'], 'Trzeba przeczytać wszystkich. Gdy jest pierwszy, kończysz od razu.'),
    49: Q('C', 'Osoby mają imiona różnej długości. Czemu nie można skoczyć wprost do setnej?', ['Plik ma najwyżej 99 osób', 'skip() nie działa na liczbach', 'Nie wiadomo, od którego bajtu się zaczyna', 'Imiona są zaszyfrowane'], 'Przy stałym rozmiarze byłoby to 99 razy rozmiar. Tu trzeba czytać po kolei.'),
    50: Q('D', 'Projektujesz własny plik z danymi. Co dać na początku?', ['Datę i podpis', 'Nazwy zmiennych', 'Same dane, bez niczego', 'Znak rozpoznawczy, wersję i liczbę elementów'], 'Kilka bajtów, a program pozna obcy plik, starą wersję i koniec listy.'),
    51: Q('A', 'Test zapisuje do new File("C:/tmp/a.bin"). Czemu nie działa u kolegi?', ['Może nie mieć takiego katalogu', 'Kolega ma inne liczby', 'Plik .bin działa tylko raz', 'Trzeba nazwy z dużej litery'], 'Files.createTempFile() sam wybierze dobre miejsce na każdym systemie.'),
    52: Q('C', 'Dwa programy naraz zapisują test.bin w katalogu tymczasowym. Jak uniknąć kłopotu?', ['Zapisywać szybciej', 'Dodać spację do nazwy', 'Użyć Files.createTempFile()', 'Użyć writeUTF()'], 'Tworzy plik o nazwie, której jeszcze nie ma.'),
    53: Q('C', 'Files.createTempFile("a", ".bin"). Co jest na dysku zaraz po tym?', ['Nic', 'Katalog', 'Pusty plik', 'Plik z jednym zerem'], 'Usuń go po użyciu. Java sama tego nie zrobi.'),
    54: Q('D', 'file.delete() nie usunęło pliku. Jak się dowiesz?', ['Poleci wyjątek', 'Zwróci null', 'Program się zatrzyma', 'Zwróci false'], 'Łatwo to przeoczyć. Files.delete() rzuca wyjątek z powodem.'),
    55: Q('C', 'Masz Path i potrzebujesz strumienia do pliku. Co jest poprawne?', ['new FileInputStream(path)', 'path.read()', 'Files.newInputStream(path)', 'new DataInputStream(path)'], 'Drugi sposób to new FileInputStream(path.toFile()).'),
    56: Q('A', 'Co wypisze:', ['[0, 0, 3, -24]', '[-24, 3, 0, 0]', '[1, 0, 0, 0]', '[1000]'], '1000 = 3 · 256 + 232, a 232 jako byte to -24. Najpierw idzie bajt najważniejszy.', M('', ZAP + 'out.writeInt(1000);\nSystem.out.println(Arrays.toString(cel.toByteArray()));')),
    57: Q('D', 'Plik zapisany na Windows czytasz na Linuksie przez DataInputStream. Czy liczby będą dobre?', ['Nie, bajty będą odwrócone', 'Tylko te mniejsze od 256', 'Tylko po zmianie rozszerzenia', 'Tak, format jest wszędzie taki sam'], 'Kolejność bajtów ustala Java, a nie komputer.'),
    58: Q('B', 'Program w C zapisał int, a readInt() daje bardzo dziwną liczbę. Co sprawdzić?', ['Nazwę pliku', 'Kolejność bajtów', 'Wersję Javy', 'Czy liczba jest parzysta'], 'Na zwykłym komputerze C zapisuje najpierw najmniej ważny bajt. Pomoże Integer.reverseBytes(n).'),
    59: Q('C', 'writeUTF() dostaje artykuł o rozmiarze 100 KB. Co się stanie?', ['Zapisze całość', 'Utnie go bez ostrzeżenia', 'Poleci UTFDataFormatException', 'Zapisze go w dwóch częściach'], 'Długość ma tylko 2 bajty, czyli limit to 65 535. Zapisz int z długością i tablicę bajtów.'),
    60: Q('D', 'Wysyłasz dane do sklepu napisanego w innym języku. Co wybrać?', ['DataOutputStream', 'writeUTF()', 'Własny format z 0xCAFE', 'JSON'], 'Każdy język umie go czytać, a pola mają nazwy.'),
    61: Q('D', 'DataOutputStream na buforze, a odbiorca w sieci nic nie dostaje. Czego brakuje?', ['readInt()', 'writeUTF()', 'Większej liczby', 'flush()'], 'Kilka bajtów siedzi w buforze. flush() wyśle je od razu.'),
    62: Q('B', 'Masz trzy strumienie jeden w drugim. Który zamykasz?', ['Ten z plikiem', 'Zewnętrzny', 'Każdy osobno', 'Środkowy'], 'Zamknięcie idzie do środka, po drodze zapisując resztę bufora.'),
    63: Q('A', 'Dwa programy w Javie rozmawiają przez sieć liczbami i krótkimi napisami. Czy DataOutputStream się nada?', ['Tak, nałożony na strumień połączenia', 'Nie, działa tylko z plikami', 'Nie, sieć przesyła tylko tekst', 'Tak, ale bez liczb'], 'Bierze każdy OutputStream. Obie strony muszą znać kolejność pól.'),
    64: Q('B', 'Potrzebujesz dokładnie 100 bajtów. Czym różni się readFully(t) od read(t)?', ['Jest zawsze szybsze', 'Wypełni całą tablicę albo rzuci wyjątek', 'Zwraca napis', 'Czyta cały plik'], 'read() może oddać mniej i wtedy trzeba by czytać w pętli.'),
    65: Q('C', 'Co wypisze:', ['200 200', '-56 -56', '-56 200', '200 -56'], 'To dwa takie same bajty. readByte() czyta je w zakresie od -128 do 127, a readUnsignedByte() od 0 do 255.', M('', ZAP + 'out.writeByte(200);\nout.writeByte(200);\n' + ODC + 'System.out.println(in.readByte() + " " + in.readUnsignedByte());')),
    66: Q('C', 'Co zwraca out.size()?', ['Rozmiar bufora', 'Wolne miejsce na dysku', 'Ile bajtów już zapisano tym strumieniem', 'Ile razy wołano write'], 'Przy dopisywaniu do starego pliku nie liczy tego, co już w nim było.'),
    67: Q('A', 'writeInt(1), writeDouble(2), writeUTF("ab"). Ile da size()?', ['16', '14', '3', '12'], '4 + 8 + 2 bajty długości + 2 litery.'),
    68: Q('C', 'Obcy plik podaje liczbę elementów 2 000 000 000, a ty robisz new int[ile]. Co grozi?', ['Nic, liczba jest poprawna', 'Plik się usunie', 'Zabraknie pamięci', 'Tablica będzie pusta'], 'Sprawdź, czy liczba jest rozsądna, np. czy tyle elementów w ogóle zmieści się w pliku.'),
    69: Q('B', 'Plik ma dobry początek 0xCAFE. Czy można ufać reszcie?', ['Tak, to dowód', 'Nie, każdy może go tak zacząć', 'Tak, jeśli jest mały', 'Tak, jeśli ma rozszerzenie .bin'], 'To pomaga przy pomyłkach, a nie przy złych zamiarach. Liczniki i długości sprawdzaj dalej.'),
    70: Q('D', 'Masz 20 powiązanych obiektów i nie chcesz zapisywać pól ręcznie. Co poznasz dalej?', ['writeAll()', 'FileWriter', 'BufferedReader', 'Zapis całych obiektów i JSON'], 'Są wygodniejsze, ale plik jest zwykle większy.'),
    71: Q('A', 'Czym writeChars("ala") różni się od writeUTF("ala")?', ['Nie zapisuje długości, a litery mają po 2 bajty', 'Zapisuje też spacje', 'Zapisuje tylko pierwszą literę', 'Niczym'], 'Wyjdzie 6 bajtów, a czytający nie będzie wiedział, gdzie napis się kończy.'),
    72: Q('D', 'Co wypisze:', ['łała', 'ała', '???', 'aBa'], 'writeBytes() zostawia po jednym bajcie z każdego znaku. Z ł, czyli 0x142, zostaje 0x42, a to B.', M('', ZAP + 'out.writeBytes("ała");\nSystem.out.println(cel.toString("UTF-8"));')),
    73: Q('D', 'in.skipBytes(100), a w pliku zostało 30 bajtów. Co się stanie?', ['Poleci EOFException', 'Będzie czekać', 'Wróci na początek', 'Pominie 30 i zwróci 30'], 'Sam nie zgłosi braku danych, więc sprawdź wynik. skipNBytes(100) rzuciłoby wyjątek.'),
    74: Q('D', 'Czego własny plik z klientami nie ma, a baza danych ma?', ['Liczb', 'Napisów', 'Wielu klientów', 'Szybkiego szukania i ochrony przy awarii'], 'Do małych danych plik wystarczy. Dla sklepu wybierz bazę.'),
    75: Q('C', 'Zapisujesz kwoty na koncie. Jaki typ będzie pewny?', ['float w złotych', 'double w złotych', 'long w groszach', 'boolean'], '0.1 + 0.2 w double nie daje równo 0.3. Grosze jako liczba całkowita zawsze się zgadzają.'),
    76: Q('C', 'Dziennik konta tylko dopisuje operacje. Jak poznać saldo?', ['Odczytać ostatni bajt', 'Odczytać pierwszą operację', 'Przejść wszystkie i sumować', 'Nie da się'], 'Tak działają też dzienniki w bazach: po awarii można odtworzyć stan.'),
    77: Q('B', 'Czemu dziennika operacji nie poprawia się w środku, tylko dopisuje korektę?', ['Bo plik jest za duży', 'Żeby było widać całą historię', 'Bo korekta zajmuje mniej', 'Żeby było więcej wpisów'], 'Każdy może sprawdzić, co i kiedy się stało. Usunięty wpis nie zostawiłby śladu.'),
    78: Q('A', 'Są gotowe formaty binarne, np. Protocol Buffers. Co mają ponad DataOutputStream?', ['Opis pól wspólny dla wielu języków', 'Tylko ładniejszą nazwę', 'Zapis jako tekst', 'Brak potrzeby zapisu'], 'Umieją też dodać pole bez psucia starych plików.'),
    79: Q('B', 'Dostajesz opis: „2 bajty długości, potem nazwa, potem 4 bajty ceny”. Jak czytać cenę?', ['readLong()', 'readInt()', 'readShort()', 'readUTF()'], 'readInt() bierze 4 bajty, a readShort() 2. Upewnij się jeszcze co do kolejności bajtów.'),
    80: Q('A', 'Co najlepiej sprawdzi własny zapis i odczyt?', ['Zapisz, odczytaj i porównaj', 'Otwórz plik w Notatniku', 'Sprawdź, czy plik istnieje', 'Uruchom sam zapis'], 'Weź różne wartości: zero, liczbę ujemną, pusty napis i polskie litery.'),
    81: Q('A', 'Plik zapisany przez DataOutputStream czytasz potem przez ByteBuffer.getInt(). Czy liczby się zgodzą?', ['Tak, kolejność bajtów jest ta sama', 'Nie, będą odwrócone', 'Nie, ByteBuffer czyta tylko tekst', 'Tak, ale tylko dodatnie'], 'ByteBuffer też zaczyna od najważniejszego bajtu, dopóki nie zmienisz tego przez order().'),
    82: Q('C', 'Ten sam program zapisuje plik na dwóch różnych wersjach JVM. Czy pliki będą takie same?', ['Nie, każda firma ma swój format', 'Tylko na tym samym komputerze', 'Tak, format opisuje dokumentacja Javy', 'Tylko dla liczb parzystych'], 'writeInt() to zawsze te same 4 bajty w tej samej kolejności.'),
    83: Q('D', 'Plik zapisał program na Javie 8. Czym odczytasz go na Javie 25?', ['Trzeba go przerobić', 'Tylko Javą 8', 'Nie da się', 'Tym samym DataInputStream'], 'Ten format się nie zmienia. Kłopot będzie tylko wtedy, gdy ktoś zmienił kolejność pól.'),
    84: Q('D', 'Po roku nikt nie pamięta, co jest w pliku .bin. Jak tego uniknąć?', ['Zapisywać wolniej', 'Dodać spacje', 'Użyć dłuższej nazwy', 'Opisać kolejność pól przy kodzie'], 'Z samych bajtów trudno to odgadnąć. Pomaga też numer wersji na początku.'),
    85: Q('B', 'Pole telefon może być null. Jak je zapisać?', ['writeUTF(null)', 'writeBoolean(jest), a potem napis, jeśli jest', 'Pominąć bez śladu', 'writeInt(null)'], 'Czytający najpierw sprawdzi boolean. writeUTF(null) rzuca NullPointerException.'),
    86: Q('B', 'Po co przed napisem zapisuje się jego długość?', ['Żeby był ładniejszy', 'Żeby wiedzieć, gdzie się kończy', 'Żeby go posortować', 'Żeby zajął mniej miejsca'], 'Tak robi writeUTF(). Tę samą sztuczkę stosuj dla własnych tablic bajtów.'),
    87: Q('D', 'Czy jest odpowiednik DataOutputStream dla Writer?', ['Tak, DataWriter', 'Tak, FileWriter', 'Tak, StringWriter', 'Nie, w tekście piszesz cyfry'], 'Do wygodnego zapisu liczb jako tekst jest PrintWriter z następnej lekcji.'),
    88: Q('C', 'Scanner.nextInt() i DataInputStream.readInt(). Jaka jest różnica?', ['Żadna', 'Scanner czyta tylko bajty', 'Scanner czyta cyfry, readInt() cztery bajty', 'readInt() czyta tylko z klawiatury'], 'Plik „100” ma 3 bajty, więc readInt() rzuci na nim EOFException.'),
    89: Q('A', 'Chcesz podejrzeć bajty pliku .bin. Czego użyć?', ['Podglądu szesnastkowego', 'Notatnika', 'Kalkulatora', 'Przeglądarki zdjęć'], 'Na Linuksie zrobi to xxd plik.bin, a w PowerShell Format-Hex plik.bin.'),
    90: Q('D', 'Która kolejność strumieni jest dobra przy wielu liczbach?', ['Buffered( Data( File ) )', 'File( Data( Buffered ) )', 'Data( File( Buffered ) )', 'Data( Buffered( File ) )'], 'Na zewnątrz metody do liczb, pod nimi bufor, w środku plik.'),
    91: Q('D', 'Masz miliony pomiarów double i liczy się miejsce i czas. Co wybrać?', ['Tekst z enterami', 'JSON', 'Osobny plik na liczbę', 'DataOutputStream z buforem'], 'Każdy zajmie 8 bajtów. Tekst z 15 cyframi byłby dwa razy dłuższy.'),
    92: Q('C', 'Program odczytuje bez wyjątku, ale liczby są bez sensu. Co sprawdzić najpierw?', ['Czy dysk jest pełny', 'Czy plik ma rozszerzenie .bin', 'Kolejność i typy po obu stronach', 'Czy bufor ma 8192 bajty'], 'Porównaj linia po linii metodę zapisu z metodą odczytu.'),
    93: Q('B', 'Kiedy lepszy jest licznik na początku, a nie czytanie do EOFException?', ['Gdy ciągle dopisujesz na końcu', 'Gdy chcesz wykryć urwany plik', 'Gdy lista jest pusta', 'Nigdy'], 'Licznik mówi 10, a danych starcza na 8: od razu wiesz, że czegoś brakuje.'),
    94: Q('A', 'Skąd readUTF() wie, ile bajtów wczytać?', ['Z dwóch bajtów przed tekstem', 'Szuka spacji', 'Szuka znaku \\n', 'Czyta do końca pliku'], 'Dlatego w napisie mogą być nawet entery.'),
    95: Q('B', 'Kolega chce poprawić cenę w pliku ręcznie, w Notatniku. Który format mu na to pozwoli?', ['Zapis przez writeDouble()', 'CSV lub JSON', 'Zapis przez writeInt()', 'Zapis przez writeUTF()'], 'Notatnik zepsułby plik binarny, zmieniając bajty, których nie umie pokazać.'),
    96: Q('D', 'Chcesz, by plik czytał człowiek: „Cena: 99,99 zł”. Które narzędzie?', ['DataOutputStream', 'BufferedInputStream', 'DataInputStream', 'PrintWriter'], 'Ma println() i printf(). To temat następnej lekcji.'),
    97: Q('A', 'Ile zajmie lista 1000 int zapisana z licznikiem?', ['4004 bajty', '4000 bajtów', '1000 bajtów', '1001 bajtów'], 'Licznik to też int, więc dochodzą 4 bajty.'),
    98: Q('C', 'Gdzie najlepiej trzymać kod zapisu i odczytu osoby?', ['W dwóch osobnych programach', 'W main()', 'Obok siebie, np. w tym samym record', 'W komentarzu'], 'Zmieniasz jedno pole i od razu widzisz drugie miejsce do poprawy.'),
    99: Q('A', 'Zapis przez writeInt(), odczyt przez readUTF(). Czy kompilator ostrzeże?', ['Nie, on nie zna zawartości pliku', 'Tak, błędem kompilacji', 'Tak, ale tylko w IDE', 'Tak, przy pustym pliku'], 'Pomyłkę pokaże dopiero uruchomienie, dlatego warto mieć test zapisu i odczytu.'),
    100: Q('B', 'Co wypisze:', ['3 0', '3 6', '6 3', '2 6'], 'Pierwsza liczba to licznik 3, a pętla sumuje 1 + 2 + 3.', M('', ZAP + 'out.writeInt(3);\nfor (int i = 1; i <= 3; i++) out.writeInt(i);\n' + ODC + 'int ile = in.readInt(), suma = 0;\nfor (int i = 0; i < ile; i++) suma += in.readInt();\nSystem.out.println(ile + " " + suma);')),
  },
  grafiki: [
    { plik: 'q-przesuniecie', pytania: [5, 39, 45, 92], svg: ['warstwy', { title: 'Zapis: writeInt(7), writeUTF("Test")',
      alt: 'readInt i readUTF dają 7 i Test. W odwrotnej kolejności wychodzi pusty napis i 458756, bez wyjątku.',
      rows: [{ name: 'readInt(), readUTF()', desc: 'ta sama kolejność', tag: '7, Test', tone: 'ok' }, { name: 'readUTF(), readInt()', desc: 'odwrotnie, bez wyjątku', tag: '"", 458756', tone: 'no' }], note: 'Plik nie wie, że się pomyliłeś.' }] },
    { plik: 'q-bajty', pytania: [30, 56, 57, 58, 81], svg: ['przeplyw', { title: 'writeInt(1000) w pliku',
      alt: 'Cztery bajty: 0, 0, 3, 232. 3 razy 256 plus 232 daje 1000.',
      steps: [{ code: '0', lines: ['najważniejszy', 'bajt'], tone: 'net' }, { code: '0', lines: ['drugi', 'bajt'], tone: 'net' }, { code: '3', lines: ['3 · 256', '= 768'], tone: 'ok' }, { code: '232', lines: ['+ 232', '= 1000'], tone: 'ok' }],
      note: 'Program, który czyta od końca, zobaczy zupełnie inną liczbę.' }] },
    { plik: 'q-tekst-int', pytania: [2, 10, 41], svg: ['warstwy', { title: 'Sto liczb: tekst czy int?',
      alt: 'Liczby od 1 do 100 jako tekst 292 bajty, jako int 400. Liczby siedmiocyfrowe jako tekst 800, jako int 400.',
      rows: [{ name: '1, 2, ... 100', desc: 'tekst ze spacjami', tag: '292 bajty', tone: 'ok' }, { name: '1, 2, ... 100', desc: 'writeInt()', tag: '400 bajtów', tone: 'host' }, { name: '1 000 001 i dalej', desc: 'tekst ze spacjami', tag: '800 bajtów', tone: 'no' }, { name: '1 000 001 i dalej', desc: 'writeInt()', tag: '400 bajtów', tone: 'ok' }], note: 'int jest zawsze taki sam, a tekst rośnie z liczbą cyfr.' }] },
    { plik: 'q-napis', pytania: [11, 59, 71, 86, 94], svg: ['warstwy', { title: 'Napis „ala” na trzy sposoby',
      alt: 'writeUTF daje 5 bajtów z długością, writeChars 6 bez długości, writeBytes 3 i gubi polskie litery.',
      rows: [{ name: 'writeUTF()', desc: 'długość i tekst', tag: '5 bajtów', tone: 'ok' }, { name: 'writeChars()', desc: 'bez długości, po 2 bajty', tag: '6 bajtów', tone: 'host' }, { name: 'writeBytes()', desc: 'bez długości, psuje polskie litery', tag: '3 bajty', tone: 'no' }], note: 'Tylko pierwszy odczytasz jednym readUTF().' }] },
    { plik: 'q-koniec', pytania: [13, 14, 22, 33, 93], svg: ['warstwy', { title: 'Skąd wiadomo, że to koniec?',
      alt: 'read zwraca -1, readLine null, readInt rzuca EOFException, licznik na początku mówi z góry.',
      rows: [{ name: 'read()', desc: 'jeden bajt', tag: '-1', tone: 'net' }, { name: 'readLine()', desc: 'wiersz tekstu', tag: 'null', tone: 'net' }, { name: 'readInt()', desc: '-1 to zwykła liczba', tag: 'EOFException', tone: 'no' }, { name: 'licznik na początku', desc: 'pętla for i=0..ile', tag: 'wiesz z góry', tone: 'ok' }], note: 'EOF to skrót od „end of file”, czyli koniec pliku.' }] },
    { plik: 'q-dopisanie', pytania: [26, 40, 46], svg: ['przeplyw', { title: 'Dopisanie czwartej osoby',
      alt: 'Licznik 3 na początku zostaje, więc przy odczycie czwarta osoba jest pomijana.',
      steps: [{ code: '3', lines: ['licznik', 'nikt go nie zmienił'], tone: 'no' }, { code: 'Ala, Ola, Jan', lines: ['odczytane', '3 osoby'], tone: 'ok' }, { code: 'Ewa', lines: ['dopisana,', 'ale pominięta'], tone: 'brak' }],
      note: 'Zapisz całą listę od nowa albo czytaj bez licznika.' }] },
    { plik: 'q-poczatek', pytania: [42, 44, 50, 69], svg: ['przeplyw', { title: 'Dobry początek własnego pliku',
      alt: 'Najpierw znak rozpoznawczy, potem wersja, liczba elementów i dane.',
      steps: [{ code: '0xCAFE', lines: ['czy to', 'mój plik?'], tone: 'host' }, { code: '2', lines: ['która', 'wersja?'], tone: 'vio' }, { code: '150', lines: ['ile', 'elementów?'], tone: 'net' }, { code: 'dane', lines: ['pola po', 'kolei'], tone: 'ok' }],
      note: 'Obcy plik odrzucasz już po pierwszych czterech bajtach.' }] },
  ],
};
