// 04/11 RandomAccessFile
const M = (klasy, main) => 'import java.io.*;\nimport java.nio.charset.StandardCharsets;\nimport java.nio.file.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// program z otwartym plikiem r
const R = main => M('', 'Path p = Files.createTempFile("a", ".bin");\ntry (RandomAccessFile r = new RandomAccessFile(p.toFile(), "rw")) {\n' + main.split('\n').map(x => '    ' + x).join('\n') + '\n}\nFiles.delete(p);');
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n';
const B = ['io.IOException', 'io.RandomAccessFile', 'nio.file.Files', 'nio.file.Path'];
const P = [...B, 'nio.charset.StandardCharsets', 'util.Arrays'];
// rozwiazanie: main z plikiem tymczasowym i otwartym raf
const MAIN = body => `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "rw")) {
${body.split('\n').map(x => x ? '        ' + x : x).join('\n')}
    }
    Files.delete(file);
}`;
const FIELD = `static byte[] field(String text, int size) {
    byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
    if (bytes.length > size) throw new IllegalArgumentException("za długie: " + text);
    byte[] result = Arrays.copyOf(bytes, size);
    Arrays.fill(result, bytes.length, size, (byte) ' ');
    return result;
}

static String readField(RandomAccessFile raf, int size) throws IOException {
    byte[] bytes = new byte[size];
    raf.readFully(bytes);
    return new String(bytes, StandardCharsets.UTF_8).strip();
}`;
const PROD = `record Product(String name, int price) { }

static final int NAME = 15, SIZE = NAME + 4;

static void write(RandomAccessFile raf, long index, Product product) throws IOException {
    raf.seek(index * SIZE);
    raf.write(field(product.name(), NAME));
    raf.writeInt(product.price());
}

static Product read(RandomAccessFile raf, long index) throws IOException {
    raf.seek(index * SIZE);
    return new Product(readField(raf, NAME), raf.readInt());
}

${FIELD}`;
const FILL = 'String[] names = {"Chleb", "Masło", "Mleko", "Ser", "Jajka"};\nfor (int i = 0; i < names.length; i++) write(raf, i, new Product(names[i], 100 * (i + 1)));\n';
const SHOW = `static void show(RandomAccessFile raf) throws IOException {
    for (long i = 0; i < raf.length() / SIZE; i++) System.out.print(read(raf, i).name() + " ");
    System.out.println();
}

`;
const REC = ' Rekord: nazwa (15 bajtów) i cena (int), razem 19 bajtów.';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Strumień czyta plik od początku do końca. `RandomAccessFile` potrafi skoczyć w dowolne miejsce, coś tam przeczytać albo zmienić i zostawić resztę w spokoju. Przydaje się w dużych plikach, w których zmieniasz tylko kawałek.' },
    { naglowek: 'Czym jest RandomAccessFile — i czym NIE jest', nowyNaglowek: 'Plik i pozycja', tekst: 'Obiekt pamięta pozycję w pliku, czyli numer bajtu, od którego zacznie następny odczyt lub zapis. Metoda `seek()` ustawia ją, gdzie chcesz.\n\nTo jedna klasa do czytania i pisania. Nie jest strumieniem i nie ma bufora: każde `readInt()` idzie prosto do pliku. Dlatego do czytania całego pliku po kolei się nie nadaje.' },
    { naglowek: 'RandomAccessFile jako płyta winylowa, strumień jako kaseta', nowyNaglowek: 'Kaseta i płyta', tekst: 'Na kasecie do trzeciej piosenki trzeba przewinąć dwie pierwsze. Na płycie od razu stawiasz igłę w dobrym miejscu. Strumień to kaseta, `RandomAccessFile` to płyta, a `seek()` przenosi igłę.' },
    { naglowek: 'Dostęp sekwencyjny kontra losowy', nowyNaglowek: 'Skok do rekordu', tekst: 'Gdy każdy rekord ma tyle samo bajtów, miejsce rekordu wyliczysz mnożeniem. „Losowy” znaczy tu „dowolny”, a nie „przypadkowy”.', kod: `strumień:          czytaj 0, 1, 2, ... aż dojdziesz do N
RandomAccessFile:  seek(N * rozmiarRekordu) i jesteś`, grafika: { plik: 'seek', svg: ['warstwy', {
      title: 'Rekordy po 24 bajty', alt: 'Rekord 0 zaczyna się na bajcie 0, rekord 1 na 24, rekord 2 na 48, rekord 3 na 72.',
      rows: [{ name: 'rekord 0', desc: 'bajty 0-23', tag: 'seek(0)', tone: 'net' }, { name: 'rekord 1', desc: 'bajty 24-47', tag: 'seek(24)', tone: 'net' }, { name: 'rekord 2', desc: 'bajty 48-71', tag: 'seek(48)', tone: 'ok' }, { name: 'rekord 3', desc: 'bajty 72-95', tag: 'seek(72)', tone: 'net' }],
      note: 'Początek rekordu to jego numer razy 24.' }] } },
    { naglowek: 'Tworzenie i tryby otwarcia', nowyNaglowek: 'Otwarcie pliku', tekst: '`"r"` pozwala tylko czytać i wymaga istniejącego pliku. `"rw"` pozwala czytać i pisać, a brakujący plik utworzy. Istniejącego nie czyści. Trybu `"w"` nie ma.', kod: `try (RandomAccessFile raf = new RandomAccessFile("dane.bin", "rw")) {
    raf.writeInt(42);
    raf.seek(0);                       // wróć na początek
    System.out.println(raf.readInt()); // 42
}` },
    { naglowek: 'Praktyczny przypadek: nadpisanie N-tego rekordu bez przepisywania pliku', nowyNaglowek: 'Praktyka: zmiana jednego pola', tekst: 'Rekord pracownika to 20 bajtów imienia i 4 bajty wieku. Zmieniamy wiek pracownika numer 2, reszta pliku zostaje bez zmian.', kod: `final int IMIE = 20;
final int REKORD = IMIE + 4;
long numer = 2;

try (RandomAccessFile raf = new RandomAccessFile("pracownicy.bin", "rw")) {
    raf.seek(numer * REKORD + IMIE); // bajt 68: wiek w rekordzie 2
    raf.writeInt(41);
}` },
    { naglowek: 'Co dzieje się przy seek() i kolejnym odczycie', nowyNaglowek: 'Jak wędruje pozycja', tekst: '1. Po otwarciu pozycja wynosi 0.\n2. `seek(8)` ustawia ją na bajt 8. Niczego przy tym nie czyta.\n3. `readInt()` czyta 4 bajty od tego miejsca i przesuwa pozycję na 12.\n4. `writeInt()` nadpisuje kolejne 4 bajty i przesuwa ją na 16.\n5. `getFilePointer()` mówi, gdzie jesteś.\n\nPozycja jest wspólna dla czytania i pisania. Przed odczytem tego, co właśnie zapisałeś, cofnij się przez `seek()`.' },
    { naglowek: 'Rekordy o stałej długości są wymogiem dla efektywnego dostępu losowego', nowyNaglowek: 'Każdy rekord tej samej długości', tekst: 'Liczby zawsze zajmują tyle samo: `int` 4 bajty, `long` i `double` po 8. Tekst trzeba dopełnić do ustalonej liczby bajtów, np. spacjami.\n\nLicz bajty, a nie znaki. „żółw” ma 4 znaki, ale w UTF-8 zajmuje 7 bajtów.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pliki, w których każdy rekord ma stały rozmiar.\n- Wznawianie pobierania od miejsca, w którym się przerwało.\n- Odczyt końcówki ogromnego logu.\n- Odczyt nagłówka pliku, np. wymiarów obrazu.\n- Podobnie, choć dużo sprytniej, działają bazy danych.' },
    { naglowek: 'Pułapka: nadpisanie rekordu o innej długości niszczy strukturę pliku', nowyNaglowek: 'Pułapka: za długi tekst', tekst: 'Zapis zawsze nadpisuje. Niczego nie rozsuwa. Gdy nowy tekst jest dłuższy od swojego pola, zamaże początek następnego. Wyjątku nie będzie, bo klasa widzi tylko bajty.', grafika: { plik: 'zalanie', svg: ['warstwy', {
      title: 'Pole ma 5 bajtów, zapisujesz „Kawalec”',
      alt: 'Przed zapisem Adam i Ewa, po zapisie Kawalec wchodzi na dwa bajty następnego rekordu.',
      rows: [{ name: 'przed', desc: 'dwa rekordy po 5 bajtów', tag: 'Adam_|Ewa__', tone: 'ok' }, { name: 'po zapisie', desc: '7 bajtów w miejscu na 5', tag: 'Kawal|eca__', tone: 'no' }],
      note: 'Z „Ewa” zrobiło się „eca”. Program nie zgłosił błędu.' }] } },
    { naglowek: 'Zapis Stringa o zmiennej długości w miejsce rekordu o stałym rozmiarze', nowyNaglowek: 'Zapis bez pilnowania długości', tekst: '`writeUTF()` zapisuje 2 bajty długości i tyle tekstu, ile dostanie. Długość rekordu przestaje być stała.', kod: `raf.seek(2 * REKORD);
raf.writeUTF("Maksymilian Aleksander"); // 24 bajty zamiast 20: zamaże wiek` },
    { naglowek: 'Naprawa: dopełnianie do stałej długości', nowyNaglowek: 'Naprawa: pole o stałej liczbie bajtów', tekst: 'Zbyt długi tekst lepiej odrzucić, niż po cichu uciąć w połowie litery. Samo `String.format("%-20s", imie)` nie wystarczy, bo dopełnia do 20 znaków, a nie bajtów. Z kolei `writeBytes()` psuje polskie litery.', kod: `static byte[] pole(String tekst, int rozmiar) {
    byte[] bajty = tekst.getBytes(StandardCharsets.UTF_8);
    if (bajty.length > rozmiar) throw new IllegalArgumentException("za długie: " + tekst);
    byte[] wynik = Arrays.copyOf(bajty, rozmiar);
    Arrays.fill(wynik, bajty.length, rozmiar, (byte) ' '); // reszta: spacje
    return wynik;
}

raf.seek(2 * REKORD);
raf.write(pole("Żaneta", IMIE)); // zawsze 20 bajtów` },
    { naglowek: 'Kiedy RandomAccessFile', nowyNaglowek: 'Kiedy używać', tekst: '- Zmieniasz lub czytasz kawałek dużego pliku: `RandomAccessFile`.\n- Czytasz całość po kolei: strumień z buforem albo `Files`.\n- Potrzebujesz wyszukiwania, wielu użytkowników i bezpiecznych zmian: baza danych.\n\nNowszy odpowiednik to `FileChannel`, który też potrafi skakać po pliku.' },
    { naglowek: 'Katalog metod: RandomAccessFile', nowyNaglowek: 'Najważniejsze metody', tekst: 'Pozycja i rozmiar:\n- `seek(n)`: ustaw pozycję, licząc od początku,\n- `skipBytes(n)`: idź dalej, ale najwyżej do końca pliku,\n- `getFilePointer()`: gdzie jestem,\n- `length()`: rozmiar w bajtach,\n- `setLength(n)`: skróć albo wydłuż plik.\n\nCzytanie:\n- `readInt()`, `readLong()`, `readDouble()`, `readUTF()`,\n- `read(tablica)`: może przeczytać mniej, na końcu daje -1,\n- `readFully(tablica)`: wypełni całą albo rzuci `EOFException`.\n\nPisanie: `writeInt()`, `writeDouble()`, `writeUTF()`, `write(tablica)`.\n\nTryby `"rws"` i `"rwd"` działają jak `"rw"`, ale każą od razu zapisać dane na dysk. Są wolniejsze.', kod: `try (RandomAccessFile raf = new RandomAccessFile("liczby.bin", "rw")) {
    raf.setLength(0); // wyczyść stare dane
    raf.writeInt(1);
    raf.writeInt(2);
    raf.writeInt(3);
    System.out.println(raf.length()); // 12

    raf.seek(4);      // druga liczba
    raf.writeInt(99);
    raf.seek(4);      // zapis przesunął pozycję, więc wracamy
    System.out.println(raf.readInt()); // 99

    raf.setLength(8); // zostają dwie liczby
}` },
    { naglowek: 'Podsumowanie', tekst: '`seek()` ustawia pozycję, a odczyt i zapis przesuwają ją dalej. Rekord N zaczyna się na bajcie `N * rozmiarRekordu`, o ile wszystkie mają tę samą długość. Zapis nadpisuje i niczego nie rozsuwa. Długość tekstu licz w bajtach. Do czytania całego pliku wybierz strumień z buforem.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Otwórz plik w trybie "r" i spróbuj zapisać liczbę. Potem zrób to samo w "rw". Sprawdź też, co powie tryb "w".', hint: 'Zapis w trybie "r" daje IOException, a nieznany tryb IllegalArgumentException.', solution: imp(...B) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "r")) {
        raf.writeInt(42);
    } catch (IOException e) {
        System.out.println("tylko do odczytu");
    }
    try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "rw")) {
        raf.writeInt(42);
        System.out.println(raf.length()); // 4
    }
    try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "w")) {
        System.out.println("tu nie dojdzie");
    } catch (IllegalArgumentException e) {
        System.out.println("nie ma trybu w");
    }
    Files.delete(file);
}` },
    2: { prompt: 'Zapisz liczby 10, 20, 30, 40, 50 i zamknij plik. Otwórz go ponownie i odczytaj wszystkie, nie wpisując w kodzie, ile ich jest.', hint: 'Liczb jest length() / 4 albo Integer.BYTES zamiast 4.', solution: imp(...B) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "rw")) {
        for (int x : new int[]{10, 20, 30, 40, 50}) raf.writeInt(x);
    }
    try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "r")) {
        long count = raf.length() / Integer.BYTES;
        for (long i = 0; i < count; i++) System.out.println(raf.readInt());
    }
    Files.delete(file);
}` },
    3: { prompt: 'Zapisz pięć liczb int. Skocz od razu do trzeciej, odczytaj ją, a potem wróć do pierwszej.', hint: 'Trzecia ma numer 2, więc zaczyna się na bajcie 2 * 4.', solution: imp(...B) + MAIN(`for (int x : new int[]{10, 20, 30, 40, 50}) raf.writeInt(x);
raf.seek(2 * 4);
System.out.println(raf.readInt()); // 30
raf.seek(0);
System.out.println(raf.readInt()); // 10`) },
    4: { prompt: 'Wypisz pozycję po otwarciu, po writeInt(), po writeDouble(), po seek(0) i po readInt().', hint: 'Pozycję podaje getFilePointer(). int ma 4 bajty, a double 8.', solution: imp(...B) + MAIN(`System.out.println(raf.getFilePointer()); // 0
raf.writeInt(1);
System.out.println(raf.getFilePointer()); // 4
raf.writeDouble(2.5);
System.out.println(raf.getFilePointer()); // 12
raf.seek(0);
System.out.println(raf.getFilePointer()); // 0
raf.readInt();
System.out.println(raf.getFilePointer()); // 4`) },
    5: { prompt: 'Zapisz 10 liczb int i wypisz length(). Potem nadpisz pierwszą i sprawdź rozmiar ponownie.', hint: 'Nadpisanie w środku pliku nie zmienia rozmiaru.', solution: imp(...B) + MAIN(`for (int i = 0; i < 10; i++) raf.writeInt(i);
System.out.println(raf.length()); // 40
raf.seek(0);
raf.writeInt(99);
System.out.println(raf.length()); // 40`) },
    6: { prompt: 'Zapisz pięć liczb i skróć plik do dwóch. Potem wydłuż go do trzech i odczytaj wszystkie.', hint: 'setLength(8), potem setLength(12). W dodanym miejscu zobaczysz 0.', solution: imp(...B) + MAIN(`for (int i = 1; i <= 5; i++) raf.writeInt(i * 10);
raf.setLength(8);
raf.setLength(12);
raf.seek(0);
System.out.println(raf.readInt()); // 10
System.out.println(raf.readInt()); // 20
System.out.println(raf.readInt()); // 0, stara liczba 30 przepadła`) },
    7: { prompt: 'Zapisz cztery liczby. Pomiń dwie pierwsze przez skipBytes() i odczytaj trzecią. Potem spróbuj pominąć 100 bajtów i wypisz, ile się udało.', hint: 'skipBytes() zatrzyma się na końcu pliku i zwróci prawdziwą liczbę pominiętych bajtów.', solution: imp(...B) + MAIN(`for (int i = 1; i <= 4; i++) raf.writeInt(i);
raf.seek(0);
System.out.println(raf.skipBytes(8));      // 8
System.out.println(raf.readInt());         // 3
System.out.println(raf.skipBytes(100));    // 4, więcej nie było
System.out.println(raf.getFilePointer()); // 16`) },
    8: { prompt: 'Zapisz przez writeUTF() teksty „kot” i „żółw”. Po każdym wypisz pozycję i wyjaśnij wynik. Odczytaj oba.', hint: 'Najpierw idą 2 bajty długości. Polskie litery zajmują po 2 bajty.', solution: imp(...B) + MAIN(`raf.writeUTF("kot");
System.out.println(raf.getFilePointer()); // 5 = 2 + 3
raf.writeUTF("żółw");
System.out.println(raf.getFilePointer()); // 14 = 5 + 2 + 7
raf.seek(0);
System.out.println(raf.readUTF() + " " + raf.readUTF()); // kot żółw`) },
    9: { prompt: 'Zapisz i odczytaj rekord „Żurek”, 450.' + REC + ' Długość nazwy licz w bajtach. Zbyt długa ma dać wyjątek.', hint: 'Zamień nazwę na bajty, powiększ tablicę do 15 i resztę wypełnij spacjami.', solution: imp(...P) + `static final int NAME = 15;

${FIELD}

` + MAIN(`raf.write(field("Żurek", NAME));
raf.writeInt(450);
System.out.println(raf.length()); // 19
raf.seek(0);
System.out.println(readField(raf, NAME) + " " + raf.readInt()); // Żurek 450
try {
    field("Bardzo długa nazwa", NAME);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`) },
    10: { prompt: 'Zapisz 6 bajtów i spróbuj wczytać je do tablicy o długości 10: raz przez read(), raz przez readFully().', hint: 'read() zwróci 6. readFully() rzuci EOFException.', solution: imp(...B, 'io.EOFException') + MAIN(`raf.write(new byte[]{1, 2, 3, 4, 5, 6});
byte[] buffer = new byte[10];
raf.seek(0);
System.out.println(raf.read(buffer)); // 6
System.out.println(raf.read(buffer)); // -1, koniec pliku
raf.seek(0);
try {
    raf.readFully(buffer);
} catch (EOFException e) {
    System.out.println("za mało danych");
}`) },
    11: { prompt: 'Zapisz pięć produktów i odczytaj od razu ostatni, bez czytania poprzednich.' + REC, hint: 'Ostatni ma numer length() / 19 - 1. Napisz metody read() i write() z numerem rekordu.', solution: imp(...P) + PROD + '\n\n' + MAIN(FILL + `long last = raf.length() / SIZE - 1;
System.out.println(read(raf, last)); // Product[name=Jajka, price=500]`) },
    12: { prompt: 'Zapisz pięć produktów i podmień rekord numer 2. Pokaż, że sąsiednie się nie zmieniły.' + REC, hint: 'Skocz na 2 * 19 i zapisz cały rekord.', solution: imp(...P) + PROD + '\n\n' + SHOW + MAIN(FILL + `show(raf); // Chleb Masło Mleko Ser Jajka
write(raf, 2, new Product("Woda", 199));
show(raf); // Chleb Masło Woda Ser Jajka
System.out.println(raf.length()); // 95, bez zmian`) },
    13: { prompt: 'Zapisz trzy liczby, zamknij plik i otwórz go ponownie. Dopisz czwartą na końcu. Co by się stało bez seek()?', hint: 'Po otwarciu pozycja to 0, więc bez seek(raf.length()) nadpiszesz pierwszą.', solution: imp(...B) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "rw")) {
        for (int i = 1; i <= 3; i++) raf.writeInt(i);
    }
    try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "rw")) {
        raf.seek(raf.length());
        raf.writeInt(4);
        raf.seek(0);
        while (raf.getFilePointer() < raf.length()) System.out.print(raf.readInt() + " "); // 1 2 3 4
        System.out.println();
    }
    Files.delete(file);
}` },
    14: { prompt: 'Usuń rekord numer 1: przepisz na jego miejsce ostatni i skróć plik. Sprawdź też usunięcie ostatniego rekordu.' + REC, hint: 'Kolejność się zmieni. Gdy usuwasz ostatni, wystarczy setLength().', solution: imp(...P) + `static void remove(RandomAccessFile raf, long index) throws IOException {
    long last = raf.length() / SIZE - 1;
    if (index != last) write(raf, index, read(raf, last));
    raf.setLength(last * SIZE);
}

` + PROD + '\n\n' + SHOW + MAIN(FILL + `remove(raf, 1);
show(raf); // Chleb Jajka Mleko Ser
remove(raf, 3);
show(raf); // Chleb Jajka Mleko`) },
    15: { prompt: 'Napisz indexOf(raf, nazwa): numer pierwszego pasującego rekordu albo -1. Czytaj tylko nazwy, bez cen.' + REC, hint: 'Dla każdego i skocz na i * 19 i odczytaj 15 bajtów.', solution: imp(...P) + `static long indexOf(RandomAccessFile raf, String name) throws IOException {
    long count = raf.length() / SIZE;
    for (long i = 0; i < count; i++) {
        raf.seek(i * SIZE);
        if (readField(raf, NAME).equals(name)) return i;
    }
    return -1;
}

` + PROD + '\n\n' + MAIN(FILL + `System.out.println(indexOf(raf, "Masło")); // 1
System.out.println(indexOf(raf, "Kawa"));  // -1`) },
    16: { prompt: 'Podnieś cenę rekordu 3 o 50, zapisując tylko 4 bajty ceny.' + REC, hint: 'Cena jest na bajcie 3 * 19 + 15. Po odczycie wróć tam przed zapisem.', solution: imp(...P) + PROD + '\n\n' + MAIN(FILL + `long position = 3L * SIZE + NAME;
raf.seek(position);
int price = raf.readInt();
raf.seek(position); // odczyt przesunął pozycję
raf.writeInt(price + 50);
System.out.println(read(raf, 3)); // Product[name=Ser, price=450]`) },
    17: { prompt: 'Napisz count(raf, rozmiar), która zwraca liczbę rekordów. Gdy na końcu został niepełny rekord, rzuć wyjątek.', hint: 'Reszta z dzielenia length() % rozmiar musi wynosić 0.', solution: imp(...B) + `static long count(RandomAccessFile raf, int size) throws IOException {
    if (raf.length() % size != 0) throw new IOException("niepełny rekord na końcu");
    return raf.length() / size;
}

` + MAIN(`raf.setLength(7 * 19);
System.out.println(count(raf, 19)); // 7
raf.setLength(7 * 19 + 5);
try {
    count(raf, 19);
} catch (IOException e) {
    System.out.println(e.getMessage());
}`) },
    18: { prompt: 'Wypisz rekordy od ostatniego do pierwszego.' + REC, hint: 'Pętla od length() / 19 - 1 w dół do 0, a w niej seek().', solution: imp(...P) + PROD + '\n\n' + MAIN(FILL + `for (long i = raf.length() / SIZE - 1; i >= 0; i--) {
    System.out.println(read(raf, i).name()); // Jajka, Ser, Mleko, Masło, Chleb
}`) },
    19: { prompt: 'Wstaw nowy rekord na pozycję 2, nie gubiąc żadnego. Zadbaj też o wstawianie na końcu.' + REC, hint: 'Przesuwaj rekordy o jeden dalej, zaczynając od ostatniego.', solution: imp(...P) + `static void insert(RandomAccessFile raf, long index, Product product) throws IOException {
    for (long i = raf.length() / SIZE - 1; i >= index; i--) {
        write(raf, i + 1, read(raf, i));
    }
    write(raf, index, product);
}

` + PROD + '\n\n' + SHOW + MAIN(FILL + `insert(raf, 2, new Product("Nowy", 1));
show(raf); // Chleb Masło Nowy Mleko Ser Jajka
insert(raf, 6, new Product("Koniec", 2));
show(raf); // Chleb Masło Nowy Mleko Ser Jajka Koniec`) },
    20: { prompt: 'Rekordy są posortowane po cenie. Znajdź cenę wyszukiwaniem binarnym i policz, ile razy czytałeś z pliku.' + REC, hint: 'W każdym kroku czytaj cenę środkowego rekordu i odrzucaj połowę.', solution: imp(...P) + `static int reads;

static long findPrice(RandomAccessFile raf, int price) throws IOException {
    long low = 0, high = raf.length() / SIZE - 1;
    while (low <= high) {
        long mid = (low + high) / 2;
        raf.seek(mid * SIZE + NAME);
        int current = raf.readInt();
        reads++;
        if (current == price) return mid;
        if (current < price) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

` + PROD + '\n\n' + MAIN(`for (int i = 0; i < 1000; i++) write(raf, i, new Product("p" + i, i * 10));
System.out.println(findPrice(raf, 7770) + ", odczytów: " + reads); // 777, najwyżej 10 odczytów
System.out.println(findPrice(raf, 5)); // -1`) },
    21: { prompt: 'Zbuduj indeks: Map z nazwy na pozycję rekordu. Zapisz go do osobnego pliku, wczytaj i użyj do znalezienia produktu jednym skokiem.' + REC, hint: 'Plik indeksu może być tekstowy: nazwa;pozycja w każdym wierszu.', solution: imp(...P, 'util.ArrayList', 'util.HashMap', 'util.List', 'util.Map') + PROD + `

static void saveIndex(RandomAccessFile raf, Path indexFile) throws IOException {
    List<String> lines = new ArrayList<>();
    for (long i = 0; i < raf.length() / SIZE; i++) lines.add(read(raf, i).name() + ";" + i * SIZE);
    Files.write(indexFile, lines);
}

static Map<String, Long> loadIndex(Path indexFile) throws IOException {
    Map<String, Long> index = new HashMap<>();
    for (String line : Files.readAllLines(indexFile)) {
        String[] parts = line.split(";");
        index.put(parts[0], Long.parseLong(parts[1]));
    }
    return index;
}

` + MAIN(FILL + `Path indexFile = Files.createTempFile("zad", ".idx");
saveIndex(raf, indexFile);
Map<String, Long> index = loadIndex(indexFile);
long position = index.get("Ser");
System.out.println(position); // 57
raf.seek(position + NAME);
System.out.println(raf.readInt()); // 400
Files.delete(indexFile);`) },
    22: { prompt: 'Napisz klasę ProductFile z metodami add, update, delete i find. Usunięty rekord oznacz pustą nazwą, a find ma go pomijać. Klasa ma działać w try ( ... ).' + REC, hint: 'Zaimplementuj AutoCloseable. find zwraca numer rekordu albo -1.', solution: imp(...P) + PROD + `

static class ProductFile implements AutoCloseable {
    private final RandomAccessFile raf;

    ProductFile(Path file) throws IOException {
        raf = new RandomAccessFile(file.toFile(), "rw");
    }

    void add(Product product) throws IOException {
        write(raf, raf.length() / SIZE, product);
    }

    void update(long index, Product product) throws IOException {
        if (index < 0 || index >= raf.length() / SIZE) throw new IndexOutOfBoundsException("brak rekordu " + index);
        write(raf, index, product);
    }

    void delete(long index) throws IOException {
        update(index, new Product("", 0));
    }

    long find(String name) throws IOException {
        if (name.isBlank()) return -1; // pusta nazwa oznacza usunięty
        for (long i = 0; i < raf.length() / SIZE; i++) {
            if (read(raf, i).name().equals(name)) return i;
        }
        return -1;
    }

    @Override
    public void close() throws IOException {
        raf.close();
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (ProductFile products = new ProductFile(file)) {
        products.add(new Product("Chleb", 450));
        products.add(new Product("Masło", 890));
        products.update(0, new Product("Bułka", 80));
        System.out.println(products.find("Bułka")); // 0
        products.delete(0);
        System.out.println(products.find("Bułka")); // -1
        System.out.println(products.find("Masło")); // 1
    }
    Files.delete(file);
}` },
    23: { prompt: 'Zapamiętuj numery usuniętych rekordów i zajmuj je przy dodawaniu. Pokaż, że plik po usunięciu i dodaniu nie urósł.' + REC, hint: 'Wolne numery trzymaj w Deque<Long>. Dopiero gdy jest pusta, dopisuj na końcu.', solution: imp(...P, 'util.ArrayDeque', 'util.Deque') + `static final Deque<Long> free = new ArrayDeque<>();

static long add(RandomAccessFile raf, Product product) throws IOException {
    long index = free.isEmpty() ? raf.length() / SIZE : free.pop();
    write(raf, index, product);
    return index;
}

static void delete(RandomAccessFile raf, long index) throws IOException {
    write(raf, index, new Product("", 0));
    free.push(index);
}

` + PROD + '\n\n' + MAIN(FILL + `System.out.println(raf.length()); // 95
delete(raf, 1);
System.out.println(add(raf, new Product("Kawa", 1500))); // 1, zajęło wolne miejsce
System.out.println(raf.length()); // 95
System.out.println(add(raf, new Product("Herbata", 900))); // 5, na końcu`) },
    24: { prompt: 'Otwórz ten sam plik dwa razy. Jednym obiektem zapisz liczby na parzystych miejscach, drugim na nieparzystych. Odczytaj całość.', hint: 'Każdy obiekt ma własną pozycję, a plik jest wspólny. Liczba i zaczyna się na bajcie i * 4.', solution: imp(...B) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (RandomAccessFile even = new RandomAccessFile(file.toFile(), "rw");
         RandomAccessFile odd = new RandomAccessFile(file.toFile(), "rw")) {
        for (int i = 0; i < 10; i++) {
            RandomAccessFile raf = i % 2 == 0 ? even : odd;
            raf.seek(i * 4L);
            raf.writeInt(i * 100);
        }
        even.seek(0);
        for (int i = 0; i < 10; i++) System.out.print(even.readInt() + " "); // 0 100 200 ... 900
        System.out.println();
    }
    Files.delete(file);
}` },
    25: { prompt: 'Zamień plik tekstowy na rekordy po 10 bajtów. Dłuższe wiersze skróć, ale nie przecinaj litery w połowie. Odczytaj drugi rekord.', hint: 'Odcinaj po jednym znaku z końca, dopóki getBytes(UTF_8) ma więcej niż 10 bajtów.', solution: imp(...P, 'util.List') + `static String shorten(String text, int size) {
    while (text.getBytes(StandardCharsets.UTF_8).length > size) {
        text = text.substring(0, text.offsetByCodePoints(text.length(), -1));
    }
    return text;
}

${FIELD}

` + MAIN(`Path textFile = Files.createTempFile("zad", ".txt");
Files.write(textFile, List.of("kot", "zażółć gęślą", "pies"));
for (String line : Files.readAllLines(textFile)) raf.write(field(shorten(line, 10), 10));
System.out.println(raf.length()); // 30
raf.seek(10);
System.out.println(readField(raf, 10)); // zażółć
Files.delete(textFile);`) },
    26: { prompt: 'Dodaj do rekordu sumę kontrolną (long z klasy CRC32). Zepsuj jeden bajt w pliku i wykryj to przy odczycie.', hint: 'crc.update(bajty), potem crc.getValue(). Po odczycie policz jeszcze raz i porównaj.', solution: imp(...P, 'util.zip.CRC32') + `static long checksum(byte[] data) {
    CRC32 crc = new CRC32();
    crc.update(data);
    return crc.getValue();
}

static boolean isValid(RandomAccessFile raf, int size) throws IOException {
    raf.seek(0);
    byte[] data = new byte[size];
    raf.readFully(data);
    return raf.readLong() == checksum(data);
}

${FIELD}

` + MAIN(`byte[] data = field("Chleb", 15);
raf.write(data);
raf.writeLong(checksum(data));
System.out.println(isValid(raf, 15)); // true
raf.seek(2);
raf.write('X');
System.out.println(isValid(raf, 15)); // false`) },
    27: { prompt: 'Napisz page(raf, numer, rozmiar) zwracającą jedną stronę produktów. Strony licz od 0. Ostatnia może być krótsza, a dalsze puste.' + REC, hint: 'Pierwszy rekord strony ma numer strona * rozmiar.', solution: imp(...P, 'util.ArrayList', 'util.List') + `static List<Product> page(RandomAccessFile raf, int page, int pageSize) throws IOException {
    List<Product> result = new ArrayList<>();
    long start = (long) page * pageSize;
    long end = Math.min(start + pageSize, raf.length() / SIZE);
    for (long i = start; i < end; i++) result.add(read(raf, i));
    return result;
}

` + PROD + '\n\n' + MAIN(`for (int i = 0; i < 25; i++) write(raf, i, new Product("p" + i, i));
System.out.println(page(raf, 1, 10).getFirst()); // Product[name=p10, price=10]
System.out.println(page(raf, 2, 10).size());     // 5
System.out.println(page(raf, 3, 10).size());     // 0`) },
    28: { prompt: 'Rekord to int i bajt „usunięty” (0 lub 1). Oznacz dwa z sześciu, a potem zapisz do nowego pliku tylko pozostałe, w tej samej kolejności.', hint: 'Rekord ma 5 bajtów, a znacznik jest na bajcie numer * 5 + 4.', solution: imp(...B) + `static final int SIZE = 5;

static void compact(RandomAccessFile in, RandomAccessFile out) throws IOException {
    in.seek(0);
    out.setLength(0);
    for (long i = 0; i < in.length() / SIZE; i++) {
        int value = in.readInt();
        byte deleted = in.readByte();
        if (deleted == 0) {
            out.writeInt(value);
            out.writeByte(0);
        }
    }
}

` + MAIN(`for (int i = 0; i < 6; i++) {
    raf.writeInt(i * 10);
    raf.writeByte(0);
}
for (int index : new int[]{1, 4}) {
    raf.seek(index * SIZE + 4);
    raf.writeByte(1);
}
Path target = Files.createTempFile("zad", ".bin");
try (RandomAccessFile out = new RandomAccessFile(target.toFile(), "rw")) {
    compact(raf, out);
    System.out.println(raf.length() + " -> " + out.length()); // 30 -> 20
    for (int i = 0; i < 4; i++) {
        out.seek(i * SIZE);
        System.out.print(out.readInt() + " "); // 0 20 30 50
    }
    System.out.println();
}
Files.delete(target);`) },
    29: { prompt: 'Rekord pracownika: imię (15 bajtów), wiek (int) i pensja w groszach (long). Napisz dodawanie, odczyt, zmianę samej pensji i usuwanie. Pokaż wszystkie.', hint: 'Rekord ma 27 bajtów, a pensja zaczyna się po 19. Grosze w long nie mają błędów zaokrągleń.', solution: imp(...P) + `record Employee(String name, int age, long salary) { }

static final int NAME = 15, SIZE = NAME + 4 + 8;

static void write(RandomAccessFile raf, long index, Employee e) throws IOException {
    raf.seek(index * SIZE);
    raf.write(field(e.name(), NAME));
    raf.writeInt(e.age());
    raf.writeLong(e.salary());
}

static Employee read(RandomAccessFile raf, long index) throws IOException {
    raf.seek(index * SIZE);
    return new Employee(readField(raf, NAME), raf.readInt(), raf.readLong());
}

static void updateSalary(RandomAccessFile raf, long index, long salary) throws IOException {
    raf.seek(index * SIZE + NAME + 4);
    raf.writeLong(salary);
}

static void delete(RandomAccessFile raf, long index) throws IOException {
    long last = raf.length() / SIZE - 1;
    if (index != last) write(raf, index, read(raf, last));
    raf.setLength(last * SIZE);
}

${FIELD}

` + MAIN(`write(raf, 0, new Employee("Ala", 30, 700_000));
write(raf, 1, new Employee("Łukasz", 41, 820_050));
write(raf, 2, new Employee("Zoë", 25, 610_000));
updateSalary(raf, 1, 900_000);
System.out.println(read(raf, 1)); // Employee[name=Łukasz, age=41, salary=900000]
delete(raf, 0);
System.out.println(raf.length() / SIZE); // 2
System.out.println(read(raf, 0)); // Employee[name=Zoë, age=25, salary=610000]`) },
    30: { prompt: 'Zbuduj magazyn klucz i wartość: klucz do 10 bajtów, wartość do 50. Metody put, get i delete. Wolne miejsca wykorzystuj ponownie. Po zamknięciu i ponownym otwarciu dane mają być nadal dostępne.', hint: 'W konstruktorze przejdź plik: pusty klucz to wolne miejsce, a pozostałe trafiają do Map. delete() musi też wyczyścić klucz w pliku.', solution: imp(...P, 'util.ArrayDeque', 'util.Deque', 'util.HashMap', 'util.Map') + `static class Store implements AutoCloseable {
    static final int KEY = 10, VALUE = 50, SLOT = KEY + VALUE;
    private final RandomAccessFile raf;
    private final Map<String, Long> index = new HashMap<>();
    private final Deque<Long> free = new ArrayDeque<>();

    Store(Path file) throws IOException {
        raf = new RandomAccessFile(file.toFile(), "rw");
        for (long slot = 0; slot < raf.length() / SLOT; slot++) {
            raf.seek(slot * SLOT);
            String key = readField(raf, KEY);
            if (key.isEmpty()) free.push(slot);
            else index.put(key, slot);
        }
    }

    void put(String key, String value) throws IOException {
        if (key.isBlank()) throw new IllegalArgumentException("pusty klucz");
        byte[] keyBytes = field(key, KEY), valueBytes = field(value, VALUE); // sprawdź przed zapisem
        Long slot = index.get(key);
        if (slot == null) slot = free.isEmpty() ? raf.length() / SLOT : free.pop();
        raf.seek(slot * SLOT);
        raf.write(keyBytes);
        raf.write(valueBytes);
        index.put(key, slot);
    }

    String get(String key) throws IOException {
        Long slot = index.get(key);
        if (slot == null) return null;
        raf.seek(slot * SLOT + KEY);
        return readField(raf, VALUE);
    }

    void delete(String key) throws IOException {
        Long slot = index.remove(key);
        if (slot == null) return;
        raf.seek(slot * SLOT);
        raf.write(field("", KEY));
        free.push(slot);
    }

    @Override
    public void close() throws IOException {
        raf.close();
    }
}

${FIELD}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (Store store = new Store(file)) {
        store.put("miasto", "Łódź");
        store.put("kolor", "zielony");
        store.put("miasto", "Gdańsk");
        store.delete("kolor");
    }
    try (Store store = new Store(file)) { // jak po ponownym uruchomieniu
        System.out.println(store.get("miasto")); // Gdańsk
        System.out.println(store.get("kolor"));  // null
        store.put("rok", "2026");
        System.out.println(Files.size(file));    // 120, zajęło wolne miejsce
    }
    Files.delete(file);
}` },
  },
  quiz: {
    1: Q('A', 'Co potrafi RandomAccessFile, a czego nie zrobi zwykły strumień?', ['Skoczyć w dowolne miejsce pliku', 'Czytać bajty', 'Zapisać plik', 'Zamknąć się w try ( ... )'], 'Robi to seek(). Strumień idzie tylko do przodu.'),
    2: Q('D', 'Co oznacza „Random” w nazwie klasy?', ['Losowe dane', 'Losową kolejność odczytu', 'Losową nazwę pliku', 'Dowolne miejsce w pliku'], 'Miejsce wybierasz ty. Nic nie dzieje się tu przypadkiem.'),
    3: Q('D', 'Chcesz tylko czytać plik. Jaki tryb podasz?', ['"rw"', '"read"', '"w"', '"r"'], 'Uchroni cię przed przypadkowym zapisem. Trybów "w" i "read" nie ma: rzucą IllegalArgumentException.'),
    4: Q('A', 'Otwierasz istniejący plik w trybie "rw". Co z jego treścią?', ['Zostaje', 'Znika', 'Trafia do kopii', 'Zostaje tylko pierwszy bajt'], 'FileOutputStream by go wyczyścił, a tu trzeba wywołać setLength(0).'),
    5: Q('C', 'Tryb "r" i writeInt(5). Co się stanie?', ['Nie skompiluje się', 'Nic', 'IOException', 'Tryb zmieni się na "rw"'], 'Kompilator nie zagląda do napisu z trybem, więc błąd wyjdzie dopiero po uruchomieniu.'),
    6: Q('B', 'Zapisałeś liczbę i od razu wołasz readInt(). Co przeczytasz?', ['Zapisaną liczbę', 'To, co leży za nią', 'Zawsze 0', 'Pierwszą liczbę w pliku'], 'Zapis przesunął pozycję za liczbę. Żeby ją przeczytać, cofnij się przez seek().'),
    7: Q('B', 'Po co są tryby "rws" i "rwd"?', ['Do plików tekstowych', 'Dane od razu trafiają na dysk', 'Do pracy z wielu wątków', 'Są szybsze niż "rw"'], 'Przydają się, gdy awaria prądu nie może zgubić zapisu. Płacisz za to czasem.'),
    8: Q('D', 'Które zadanie najlepiej pasuje do RandomAccessFile?', ['Wczytanie małego pliku tekstowego', 'Skopiowanie pliku', 'Lista plików w katalogu', 'Zmiana 4 bajtów w pliku 10 GB'], 'Inaczej trzeba by przepisać całe 10 GB.'),
    9: Q('B', 'Masz Path. Jak otworzyć RandomAccessFile?', ['new RandomAccessFile(path, "r")', 'new RandomAccessFile(path.toFile(), "r")', 'Files.newRandomAccessFile(path)', 'path.open("r")'], 'Klasa jest starsza od Path i przyjmuje File albo napis.'),
    10: Q('C', 'Czytasz milion liczb po kolei przez raf.readInt(). Czemu to trwa długo?', ['int jest wolny', 'Plik jest otwarty w "r"', 'Nie ma bufora', 'Brakuje seek()'], 'Każda liczba to osobne sięgnięcie do pliku. Do czytania po kolei użyj BufferedInputStream.'),
    11: Q('C', 'Co robi seek(8)?', ['Czyta 8 bajtów', 'Pomija 8 kolejnych bajtów', 'Ustawia pozycję na bajt numer 8', 'Szuka liczby 8'], 'Liczy się od początku pliku, zawsze od zera. Bajt numer 8 jest dziewiąty.'),
    12: Q('B', 'Co wypisze:', ['4', '12', '8', '0'], 'int zajmuje 4 bajty, a double 8. Po obu zapisach pozycja to 12.', R('r.writeInt(1);\nr.writeDouble(2);\nSystem.out.println(r.getFilePointer());')),
    13: Q('D', 'Rekord ma 24 bajty. Od którego bajtu zaczyna się rekord numer 2, licząc od 0?', ['24', '2', '26', '48'], 'Przed nim leżą dwa całe rekordy, czyli 2 * 24 bajty. Pierwszy ma numer 0.'),
    14: Q('A', 'Otwierasz istniejący plik. Gdzie jest pozycja?', ['Na początku', 'Na końcu', 'Tam, gdzie poprzednio', 'Nieustalona'], 'Dlatego pierwszy zapis nadpisze początek pliku, jeśli nie wywołasz seek().'),
    15: Q('B', 'Pozycja to 8. Wołasz readInt(). Gdzie jesteś?', ['8', '12', '9', '16'], 'Odczyt przesuwa pozycję o tyle bajtów, ile przeczytał.'),
    16: Q('C', 'Plik ma 5 bajtów, a wołasz seek(100). Co się stanie?', ['IOException', 'Plik urośnie do 100', 'Nic, dopóki nie zapiszesz', 'Pozycja będzie 5'], 'Dopiero zapis w tym miejscu powiększy plik.'),
    17: Q('C', 'Jak ustawić się na końcu, żeby dopisać dane?', ['seek(-1)', 'seek(0)', 'seek(raf.length())', 'skipBytes(1)'], 'Zapis od tego miejsca niczego nie nadpisze. seek(-1) rzuci IOException.'),
    18: Q('A', 'seek() na sam koniec pliku 50 GB. Jak długo trwa?', ['Chwilę, bo nic nie czyta', 'Tyle, co odczyt 50 GB', 'Zależy od liczby rekordów', 'Tyle, co skopiowanie pliku'], 'Zmienia się tylko zapamiętana pozycja. Rozmiar pliku nie ma znaczenia.'),
    19: Q('B', 'Czy po seek() trzeba potwierdzić zmianę pozycji?', ['Tak, przez flush()', 'Nie, działa od razu', 'Tak, przez commit()', 'Tylko w "rw"'], 'RandomAccessFile nie ma nawet metody flush(), bo nie ma bufora.'),
    20: Q('B', 'Co wypisze:', ['10', '30', '20', '8'], 'Liczby zaczynają się na bajtach 0, 4 i 8. seek(8) ustawia trzecią.', R('for (int x : new int[]{10, 20, 30}) r.writeInt(x);\nr.seek(8);\nSystem.out.println(r.readInt());')),
    21: Q('A', 'Zmieniasz jeden rekord w środku pliku. Co z resztą?', ['Zostaje bez zmian', 'Trzeba ją zapisać od nowa', 'Przesuwa się', 'Znika od tego miejsca'], 'Pod warunkiem, że nowy rekord ma tyle samo bajtów.'),
    22: Q('B', 'Po co rekordom stała długość?', ['Żeby plik był mniejszy', 'Żeby wyliczyć miejsce rekordu', 'Bo Java tego wymaga', 'Żeby działał writeInt()'], 'Przy różnych długościach trzeba by czytać wszystko po kolei albo mieć spis pozycji.'),
    23: Q('A', 'Nazwa jest krótsza niż jej pole w rekordzie. Co zrobić?', ['Dopełnić, np. spacjami', 'Zostawić, jak jest', 'Skrócić pole', 'Zapisać dwa razy'], 'Bez dopełnienia cena trafiłaby zaraz za nazwę, w złe miejsce.'),
    24: Q('A', 'Odczytana nazwa to "Ser" i dwanaście spacji. equals("Ser") daje false. Co dodać?', ['strip()', 'toLowerCase()', 'intern()', 'length()'], 'Spacje dodał zapis do stałej długości, więc po odczycie trzeba je zdjąć.'),
    25: Q('D', 'Rekord: 20 bajtów imienia i 4 wieku. Gdzie jest wiek w rekordzie numer 2?', ['48', '44', '66', '68'], '2 * 24 + 20: dwa całe rekordy i imię.'),
    26: Q('B', 'W pole na 10 bajtów zapisujesz 14. Co się stanie?', ['Wyjątek', '4 bajty zamażą następne pole', 'Reszta zostanie ucięta', 'Plik się rozsunie'], 'Klasa nie wie, gdzie kończy się pole. Długość musisz sprawdzić przed zapisem.'),
    27: Q('C', 'Plik ma 4 rekordy po 24 bajty. Nadpisujesz jeden. Jaki ma rozmiar?', ['120', '72', '96', '24'], 'Nadpisanie nic nie dodaje. Plik rośnie tylko przy zapisie za końcem.'),
    28: Q('C', 'Co wypisze:', ['AxyBCD', 'AxyCD', 'AxyD', 'xyCD'], 'Zapis nadpisuje B i C. Niczego nie wstawia między litery.', R('r.writeBytes("ABCD");\nr.seek(1);\nr.writeBytes("xy");\nr.seek(0);\nSystem.out.println(r.readLine());')),
    29: Q('D', 'Chcesz zmienić tylko cenę, a nazwę zostawić. Jak?', ['Nie da się', 'Zapisać cały plik', 'setLength() i zapis', 'seek() na cenę i writeInt()'], 'Do początku rekordu dodaj liczbę bajtów pól, które są przed ceną.'),
    30: Q('A', 'Usuwasz rekord, przepisując na jego miejsce ostatni. Co tracisz?', ['Kolejność rekordów', 'Dane ostatniego', 'Stałą długość', 'Możliwość odczytu'], 'Zyskujesz szybkość, bo ruszasz jeden rekord zamiast wszystkich dalszych.'),
    31: Q('C', 'Zapisałeś 10 liczb int. Co da length()?', ['10', '4', '40', '80'], 'length() liczy bajty, a każda liczba int zajmuje 4.'),
    32: Q('B', 'Jak skrócić plik do 8 bajtów?', ['seek(8)', 'setLength(8)', 'skipBytes(8)', 'write(8)'], 'seek() tylko przesuwa pozycję, a write(8) zapisze jeden bajt o wartości 8.'),
    33: Q('A', 'setLength(4) na pliku z 10 bajtami, a potem setLength(10). Czy dane wrócą?', ['Nie, przepadły', 'Tak', 'Tak, jeśli nie zamknięto pliku', 'Wróci połowa'], 'Skrócenie odrzuca bajty na dobre. Po wydłużeniu zwykle zobaczysz tam zera.'),
    34: Q('B', 'Co wypisze:', ['4', '0', 'wyjątek', '7'], 'Wydłużony plik dostaje w nowym miejscu zera. Zera w czterech bajtach to liczba 0.', R('r.writeInt(7);\nr.setLength(8);\nSystem.out.println(r.readInt());')),
    35: Q('C', 'Pozycja to 4. Wołasz skipBytes(8). Gdzie jesteś?', ['8', '4', '12', '0'], 'O ile plik ma co najmniej 12 bajtów. Przesunięcie liczy się od obecnego miejsca.'),
    36: Q('A', 'Pozycja to 10. Czym różni się seek(4) od skipBytes(4)?', ['Pierwsze da 4, drugie 14', 'Niczym', 'Pierwsze da 14, drugie 4', 'Pierwsze czyta, drugie nie'], 'seek() liczy od początku pliku, a skipBytes() od miejsca, w którym jesteś.'),
    37: Q('A', 'Chcesz zacząć zapis od pustego pliku w trybie "rw". Co wywołasz?', ['setLength(0)', 'seek(0)', 'close()', 'skipBytes(0)'], 'Samo seek(0) zostawi za nowymi danymi resztki starych.'),
    38: Q('C', 'Jak policzyć rekordy po 24 bajty?', ['length() * 24', 'getFilePointer()', 'length() / 24', 'length() - 24'], 'Jeśli length() % 24 nie jest zerem, na końcu jest niepełny rekord.'),
    39: Q('D', 'Program padł w połowie zapisu ostatniego rekordu. Jak to poznasz?', ['Plik zniknie', 'Nie otworzy się', 'length() da 0', 'length() nie dzieli się przez rozmiar'], 'Taki kawałek można odciąć przez setLength() do pełnej liczby rekordów.'),
    40: Q('B', 'Co wypisze:', ['100', '5', '0', 'wyjątek'], 'skipBytes() nie wyjdzie za koniec i zwraca, ile naprawdę pominął. seek() wyszedłby bez sprzeciwu.', R('r.write(new byte[5]);\nr.seek(0);\nSystem.out.println(r.skipBytes(100));')),
    41: Q('B', 'Zapisujesz małą liczbę 1 przez writeInt(). Ile bajtów zajmie?', ['1', '4', '2', '8'], 'Rozmiar zależy od typu, a nie od wartości.'),
    42: Q('C', 'writeUTF("kot"). Ile bajtów trafi do pliku?', ['3', '4', '5', '6'], '2 bajty długości i 3 litery. Z polskimi literami byłoby więcej.'),
    43: Q('A', 'Zapisałeś tekst przez writeUTF(). Czym go odczytać?', ['readUTF()', 'readLine()', 'readFully()', 'readInt()'], 'Tylko ta metoda wie, że pierwsze 2 bajty to długość.'),
    44: Q('C', 'Potrzebujesz dokładnie 15 bajtów nazwy. Co wybrać?', ['read(tablica)', 'readLine()', 'readFully(tablica)', 'readByte()'], 'read() może oddać mniej i wtedy reszta tablicy zostanie z zerami.'),
    45: Q('B', 'Zostały 3 bajty, a wołasz readFully() na tablicy 10. Co się stanie?', ['Zwróci 3', 'EOFException', 'Dopełni zerami', 'Zwróci -1'], 'Metoda czyta wszystko albo zgłasza, że danych jest za mało.'),
    46: Q('B', 'Co wypisze:', ['10 -1', '3 -1', '3 0', '10 0'], 'read() zwraca, ile naprawdę przeczytał. Na końcu pliku daje -1.', R('r.write(new byte[3]);\nr.seek(0);\nSystem.out.println(r.read(new byte[10]) + " " + r.read(new byte[10]));')),
    47: Q('C', 'Zapisałeś long, a czytasz dwa razy readInt(). Co się stanie?', ['Wyjątek', 'Dwa razy ta sama liczba', 'Dwie połówki, bez błędu', 'Ta liczba i zero, zawsze'], 'Plik nie pamięta typów. Czytaj tą samą metodą, którą zapisywałeś.'),
    48: Q('D', 'Ile bajtów zajmie w rekordzie pole typu long?', ['4', '16', 'Zależy od liczby', '8'], 'Tyle samo co double. Dzięki temu łatwo wyliczyć rozmiar rekordu.'),
    49: Q('D', 'Czemu writeUTF() nie pasuje do rekordów o stałej długości?', ['Nie zna polskich liter', 'Jest za wolny', 'Nie działa w "rw"', 'Zapisuje tyle bajtów, ile ma tekst'], 'Dłuższa nazwa przesunęłaby wszystko, co leży za nią.'),
    50: Q('C', 'raf.writeBytes("żółw"). Co jest nie tak?', ['Nic', 'Doda 2 bajty długości', 'Zepsuje polskie litery', 'Rzuci wyjątek'], 'Z każdego znaku bierze tylko jeden bajt. Użyj write(tekst.getBytes(UTF_8)).'),
    51: Q('B', 'Szukasz produktu po nazwie, a rekordy nie są posortowane. Jak?', ['Od razu seek()', 'Czytać nazwy po kolei', 'Wyszukiwanie binarne', 'Użyć length()'], 'seek() pomaga, gdy znasz numer rekordu, a nie samą nazwę.'),
    52: Q('B', 'Kiedy możesz szukać binarnie w pliku?', ['Zawsze', 'Gdy rekordy są posortowane', 'Gdy plik jest mały', 'Gdy tryb to "r"'], 'Tylko wtedy wiadomo, którą połowę można odrzucić.'),
    53: Q('C', 'Milion posortowanych rekordów. Ile odczytów potrzebuje wyszukiwanie binarne?', ['Milion', 'Około 1000', 'Około 20', 'Jeden'], 'Każdy odczyt odrzuca połowę, a 2 do potęgi 20 to ponad milion.'),
    54: Q('C', 'Trzymasz w pamięci Map z nazwy na pozycję w pliku. Co to daje?', ['Mniejszy plik', 'Posortowane dane', 'Jeden skok zamiast szukania', 'Kopię zapasową'], 'To właśnie indeks. Po każdej zmianie pliku trzeba go też poprawić.'),
    55: Q('B', 'Aplikacja pokazuje po 10 produktów z miliona. Co powinna czytać?', ['Wszystkie rekordy', 'Tylko 10 potrzebnych', 'Pierwsze 1000', 'Same nazwy wszystkich'], 'Skacze do początku strony i czyta 10 rekordów.'),
    56: Q('B', 'Strona ma 10 rekordów po 20 bajtów. Gdzie zaczyna się strona numer 2, licząc od 0?', ['200', '400', '40', '20'], 'Przed nią są 2 strony * 10 rekordów * 20 bajtów.'),
    57: Q('A', 'Po co zapisywać z rekordem sumę kontrolną?', ['Żeby wykryć zepsute dane', 'Żeby zmniejszyć plik', 'Żeby ukryć dane', 'Żeby szybciej szukać'], 'Przy odczycie liczysz ją jeszcze raz. Inny wynik oznacza, że coś się zmieniło.'),
    58: Q('D', 'Suma kontrolna to XOR bajtów. Czego nie wykryje?', ['Zmiany jednego bajtu', 'Zmiany jednego bitu', 'Żadnej zmiany', 'Zamiany dwóch bajtów miejscami'], 'XOR nie zależy od kolejności: 1^2^3 i 2^1^3 dają to samo. Lepszy jest CRC32.'),
    59: Q('C', 'Połowa rekordów jest oznaczona jako usunięte. Jak odzyskać miejsce?', ['seek(0)', 'Zamknąć plik', 'Przepisać pozostałe do nowego pliku', 'Zmienić tryb na "r"'], 'Potem nowy plik zastępuje stary. Samo oznaczenie nie zmniejsza pliku.'),
    60: Q('D', 'Po co tylko oznaczać rekord jako usunięty, zamiast usuwać od razu?', ['Plik jest mniejszy', 'Dane są bezpieczniejsze', 'Java tak wymaga', 'Zmieniasz jeden bajt zamiast wielu'], 'Kolejność i numery pozostałych rekordów też się nie zmieniają.'),
    61: Q('C', 'Zapamiętujesz numery usuniętych rekordów. Do czego się przydadzą?', ['Do kopii zapasowej', 'Do sortowania', 'Nowe rekordy zajmą te miejsca', 'Do liczenia sumy'], 'Plik nie rośnie, dopóki są wolne miejsca.'),
    62: Q('A', 'Dodajesz i usuwasz produkty, zawsze dopisując na końcu. Jaki będzie skutek?', ['Plik będzie rósł bez końca', 'Zabraknie numerów', 'Plik się skróci', 'Rekordy się pomieszają'], 'Miejsca po usuniętych zostają puste, choć mogłyby się przydać.'),
    63: Q('D', 'W czym trzymać numery wolnych rekordów?', ['W jednym int', 'W String', 'W boolean', 'W Deque<Long>'], 'push() przy usuwaniu, pop() przy dodawaniu. Kolejność nie ma tu znaczenia.'),
    64: Q('C', 'Magazyn ma Map tylko w pamięci. Co po ponownym uruchomieniu programu?', ['Mapa zostanie', 'Plik zniknie', 'Trzeba ją odbudować z pliku', 'Dane będą zepsute'], 'Przejdź raz przez wszystkie rekordy i zapisz, który klucz gdzie leży.'),
    65: Q('D', 'delete(klucz) usuwa wpis tylko z Map, a pliku nie rusza. Co się stanie po restarcie?', ['Nic złego', 'Plik się nie otworzy', 'Mapa będzie pusta', 'Usunięty klucz wróci'], 'Mapa powstanie z pliku, a tam klucz nadal jest. Usunięcie zaznacz też w pliku.'),
    66: Q('A', 'Zapisałeś rekord i zamknąłeś plik. Czy przetrwa restart programu?', ['Tak, jest w pliku', 'Nie, był w pamięci', 'Tylko w trybie "rws"', 'Tylko z writeUTF()'], 'Nagła awaria prądu to inna sprawa: system może jeszcze trzymać dane w swojej pamięci.'),
    67: Q('B', 'Otwierasz jeden plik dwoma obiektami RandomAccessFile. Co mają wspólnego?', ['Pozycję', 'Zawartość pliku', 'Nic', 'Pozycję i zawartość'], 'seek() na jednym nie przesuwa drugiego, ale zapisane dane widzą oba.'),
    68: Q('D', 'Dwa programy zapisują ten sam rekord w tej samej chwili. Czym to grozi?', ['Niczym, Java pilnuje', 'Wyjątkiem', 'Dwoma plikami', 'Pomieszanymi danymi'], 'Między programami trzeba się umówić, np. blokadą z raf.getChannel().lock().'),
    69: Q('A', 'Wiersze tekstu mają różną długość. Co zyskasz, zamieniając je na równe rekordy?', ['Skok do wiersza o danym numerze', 'Mniejszy plik', 'Polskie litery', 'Łatwiejsze czytanie w edytorze'], 'Plik zwykle urośnie, bo krótkie wiersze dostaną dopełnienie.'),
    70: Q('D', 'Chcesz ostatnie 1000 bajtów logu 20 GB. Jak?', ['readAllLines()', 'Przeczytać od początku', 'setLength(1000)', 'seek(length() - 1000) i odczyt'], 'Dla mniejszego pliku zabezpiecz się przez Math.max(0, ...). Uwaga: setLength() skróciłoby plik!'),
    71: Q('B', 'Dodajesz nowy rekord, a wolnych miejsc nie ma. Gdzie go zapisać?', ['Na początku', 'Na końcu: seek(length())', 'W środku', 'W miejscu, gdzie akurat jesteś'], 'Każde inne miejsce jest zajęte i coś byś nadpisał.'),
    72: Q('C', 'Użytkownik podaje numer rekordu do zmiany. Co sprawdzić przed seek()?', ['Czy jest parzysty', 'Czy plik jest posortowany', 'Czy mieści się w 0..liczba-1', 'Nic, będzie wyjątek'], 'Zapis pod zbyt dużym numerem powiększyłby plik i zostawił dziurę z zerami.'),
    73: Q('A', 'Wstawiasz rekord w środek pliku i zachowujesz kolejność. Co trzeba zrobić?', ['Przesunąć wszystkie dalsze', 'Tylko seek() i zapis', 'Zmienić tryb pliku', 'setLength(0)'], 'Plik nie umie się rozsunąć. Przy dużych danych to kosztowne.'),
    74: Q('A', 'Przesuwasz rekordy o jeden dalej. Czemu zaczynasz od ostatniego?', ['Żeby nie nadpisać nieprzeniesionych', 'Tak jest szybciej', 'Bo plik czyta się od końca', 'Bez powodu'], 'Zaczynając od pierwszego, skopiowałbyś go na miejsce drugiego i drugi by przepadł.'),
    75: Q('A', 'Rekord: nazwa 15 bajtów, int i double. Ile ma razem?', ['27', '19', '23', '31'], '15 + 4 + 8. Zapisz to jako stałą, żeby nie liczyć w wielu miejscach.'),
    76: Q('D', 'W polu ceny trzymasz double i czasem wychodzi 0.30000000000000004. Co wybrać?', ['float', 'writeUTF()', 'byte', 'long z ceną w groszach'], 'Zajmuje tyle samo, 8 bajtów, i liczy dokładnie.'),
    77: Q('A', 'Rekord: 15 bajtów nazwy, int wieku, double pensji. Gdzie jest pensja w rekordzie i?', ['i * 27 + 19', 'i * 27 + 15', 'i * 19 + 27', 'i * 27'], 'Przed pensją są nazwa i wiek: 15 + 4.'),
    78: Q('B', 'Kasujesz ostatni rekord. Jaki jest najprostszy sposób?', ['Zapisać same zera', 'setLength(length() - rozmiar)', 'seek() na koniec', 'Przepisać cały plik'], 'Pozostałych rekordów nie trzeba ruszać.'),
    79: Q('D', 'Usunięte rekordy są tylko oznaczone. O czym musi pamiętać wyszukiwanie?', ['O sortowaniu', 'O zamknięciu pliku', 'O trybie "rws"', 'O pomijaniu oznaczonych'], 'Inaczej użytkownik zobaczy produkt, który przed chwilą usunął.'),
    80: Q('D', 'Dane rosną, szuka ich wielu użytkowników naraz. Co zamiast RandomAccessFile?', ['Większy rekord', 'Dwa pliki', 'Scanner', 'Baza danych'], 'Ma już indeksy, blokady i ochronę przed awarią, których nie warto pisać od zera.'),
    81: Q('A', 'Zostały 3 bajty, a wołasz readInt(). Co się stanie?', ['EOFException', 'Zwróci -1', 'Zwróci 0', 'Dopełni zerami'], '-1 zwraca tylko read(). Dla readInt() to zwykła liczba, więc nie mogłaby oznaczać końca.'),
    82: Q('D', 'Jak najbezpieczniej zamknąć RandomAccessFile?', ['close() na końcu metody', 'setLength(0)', 'Zamknie się sam', 'Otworzyć go w try ( ... )'], 'Zadziała także wtedy, gdy w środku poleci wyjątek.'),
    83: Q('D', 'Nie zamknąłeś pliku, a chcesz go usunąć na Windows. Co zobaczysz?', ['Nic, usunie się', 'Plik trafi do kosza', 'Błąd kompilacji', 'Błąd: plik jest używany'], 'Windows nie usunie pliku, który ktoś trzyma otwarty.'),
    84: Q('D', 'new RandomAccessFile(katalog, "r"). Co się stanie?', ['Zwróci listę plików', 'Otworzy pierwszy plik', 'Zwróci null', 'FileNotFoundException'], 'Nazwa myli, bo katalog istnieje. Po prostu nie da się go otworzyć jak pliku.'),
    85: Q('D', 'Tryb "r" i brak pliku. Co się stanie?', ['Powstanie pusty plik', 'length() da 0', 'NoSuchFileException', 'FileNotFoundException'], 'NoSuchFileException rzuca Files. Starsze klasy z java.io mają własny wyjątek.'),
    86: Q('D', 'Tryb "rw", a katalog z pliku "dane/a.bin" nie istnieje. Co się stanie?', ['Powstanie katalog i plik', 'Powstanie tylko plik', 'Nic', 'FileNotFoundException'], '"rw" utworzy brakujący plik, ale katalogu już nie. Zrób to wcześniej przez createDirectories().'),
    87: Q('C', 'Dwa wątki używają jednego obiektu: seek(), potem readInt(). Czym to grozi?', ['Niczym', 'Zamknięciem pliku', 'Odczytem z cudzej pozycji', 'Błędem kompilacji'], 'Drugi wątek może przesunąć pozycję między tymi krokami. Oba obejmij jednym synchronized.'),
    88: Q('A', 'Co wypisze:', ['5 0', '5 4', '0 0', '0 4'], 'Drugi obiekt widzi zapisaną liczbę, a pozycję ma swoją: przed odczytem było to 0.', M('', 'Path p = Files.createTempFile("a", ".bin");\ntry (RandomAccessFile x = new RandomAccessFile(p.toFile(), "rw");\n     RandomAccessFile y = new RandomAccessFile(p.toFile(), "r")) {\n    x.writeInt(5);\n    long pozycja = y.getFilePointer();\n    System.out.println(y.readInt() + " " + pozycja);\n}\nFiles.delete(p);')),
    89: Q('B', 'Jak czytać liczby w pętli i nie wpaść w EOFException?', ['while (raf.readInt() != -1)', 'while (raf.getFilePointer() < raf.length())', 'while (raf != null)', 'while (true)'], 'Pierwszy warunek jest podwójnie zły: gubi co drugą liczbę i nie rozpozna końca.'),
    90: Q('C', '200_000_000 * 20 wpisane do seek() daje IOException. Czemu?', ['Plik jest za mały', 'Brakuje "rw"', 'int się przepełnił', 'seek() przyjmuje tylko int'], 'Wyszła liczba ujemna. Napisz 200_000_000L * 20, żeby mnożenie szło w long.'),
    91: Q('C', 'String.format("%-15s", nazwa) i getBytes(UTF_8). Kiedy pole nie będzie miało 15 bajtów?', ['Nigdy', 'Gdy nazwa jest krótka', 'Gdy są polskie litery', 'Gdy nazwa ma spację'], 'format() dopełnia do 15 znaków, a „ż” zajmuje dwa bajty. Dopełniaj tablicę bajtów.'),
    92: Q('C', 'raf.readLine() na pliku UTF-8 z „żółw”. Co dostaniesz?', ['żółw', 'wyjątek', 'Krzaczki', 'null'], 'Metoda zamienia każdy bajt na osobny znak. Tekst czytaj przez BufferedReader.'),
    93: Q('A', 'Która operacja powiększy plik?', ['Zapis za jego końcem', 'seek() za koniec', 'Nadpisanie pierwszego bajtu', 'Odczyt do końca'], 'Drugi sposób to setLength() z większą liczbą.'),
    94: Q('A', 'Pobieranie pliku przerwało się po 300 MB. Jak pomoże RandomAccessFile?', ['seek(300 MB) i zapis reszty', 'Przyspieszy sieć', 'Sprawdzi rozmiar na serwerze', 'Skasuje pobraną część'], 'Serwer trzeba jeszcze poprosić o dane od tego bajtu. Tak działa wznawianie.'),
    95: Q('B', 'Rekordy muszą mieć różną długość. Jak mimo to skakać do rekordu N?', ['seek(N)', 'Osobno zapisać pozycje rekordów', 'skipBytes(N)', 'Nie da się'], 'Spis pozycji ma stałą długość wpisu, np. 8 bajtów, więc w nim już łatwo skoczyć.'),
    96: Q('A', 'Zmieniłeś kolejność pól w rekordzie, a plik jest stary. Co się stanie?', ['Program odczyta bzdury', 'Wyjątek o wersji', 'Java przestawi pola', 'Plik się nie otworzy'], 'Plik nie opisuje swojego układu. Pomaga numer wersji zapisany na jego początku.'),
    97: Q('D', 'Pole nazwy ma 15 bajtów, a nazwa 20. Co jest najbezpieczniejsze?', ['Zapisać całość', 'Uciąć na 15. bajcie', 'Pominąć po cichu', 'Zgłosić błąd przed zapisem'], 'Ucięcie w połowie polskiej litery zostawi na końcu znak zapytania.'),
    98: Q('C', 'Suma kontrolna rekordu się nie zgadza. Co zrobić?', ['Zapisać nową sumę', 'Użyć danych mimo to', 'Zgłosić błąd i nie ufać rekordowi', 'Usunąć plik'], 'Nadpisanie sumy ukryłoby problem, a danych by nie naprawiło.'),
    99: Q('D', 'Czytasz log od początku do końca, wiersz po wierszu. Czego użyć?', ['RandomAccessFile', 'setLength()', 'seek() w pętli', 'Files.lines()'], 'Skakanie jest tu niepotrzebne, a bufor bardzo pomaga.'),
    100: Q('B', 'Co musisz wiedzieć, żeby bezpiecznie zmienić pole w rekordzie N?', ['Tylko N', 'N, rozmiar rekordu i miejsce pola', 'Datę zmiany pliku', 'Liczbę wątków'], 'Pozycja to N * rozmiar + miejsce pola, a nowa wartość musi zająć tyle samo bajtów.'),
  },
  grafiki: [
    { plik: 'q-pozycja', pytania: [6, 12, 15, 36], svg: ['przeplyw', { title: 'Jak wędruje pozycja',
      alt: 'Po otwarciu 0, writeInt daje 4, readInt czyta od 4, seek(0) wraca.',
      steps: [{ code: 'otwarcie', lines: ['pozycja 0'], tone: 'net' }, { code: 'writeInt(7)', lines: ['pozycja 4', 'za liczbą'], tone: 'host' }, { code: 'seek(0)', lines: ['pozycja 0', 'przed liczbą'], tone: 'vio' }, { code: 'readInt()', lines: ['daje 7', 'pozycja 4'], tone: 'ok' }],
      note: 'Bez seek(0) odczyt zacząłby się za zapisaną liczbą.' }] },
    { plik: 'q-pole', pytania: [25, 29, 77, 100], svg: ['warstwy', { title: 'Wiek w rekordzie numer 2',
      alt: 'Dwa rekordy po 24 to 48, imię 20, wiek na bajcie 68.',
      rows: [{ name: '2 * 24', desc: 'dwa całe rekordy przed nim', tag: '48', tone: 'net' }, { name: '+ 20', desc: 'imię w tym rekordzie', tag: '68', tone: 'host' }, { name: 'seek(68)', desc: 'tu zaczyna się wiek', tag: '4 bajty', tone: 'ok' }], note: 'Pozycja = numer * rozmiar rekordu + miejsce pola.' }] },
    { plik: 'q-bajty', pytania: [50, 91, 97], svg: ['warstwy', { title: '„żółw” w polu na 10 bajtów',
      alt: 'format dopełnia do 10 znaków, czyli 13 bajtów; writeBytes psuje litery; dopełnienie bajtów daje 10.',
      rows: [{ name: 'format("%-10s")', desc: '10 znaków, ale „ż”, „ó” i „ł” mają po 2 bajty', tag: '13 bajtów', tone: 'no' }, { name: 'writeBytes()', desc: 'jeden bajt na znak, litery zepsute', tag: '4 bajty', tone: 'no' }, { name: 'getBytes(UTF_8)', desc: '7 bajtów tekstu i 3 spacje', tag: '10 bajtów', tone: 'ok' }], note: 'Dopełniaj tablicę bajtów, a nie napis.' }] },
    { plik: 'q-seek-skip', pytania: [16, 35, 40], svg: ['warstwy', { title: 'Plik ma 5 bajtów, pozycja to 0',
      alt: 'seek(100) ustawia 100, skipBytes(100) zatrzymuje się na 5, setLength(100) powiększa plik.',
      rows: [{ name: 'seek(100)', desc: 'pozycja za końcem, plik bez zmian', tag: 'pozycja 100', tone: 'host' }, { name: 'skipBytes(100)', desc: 'zatrzyma się na końcu i zwróci 5', tag: 'pozycja 5', tone: 'net' }, { name: 'setLength(100)', desc: 'plik rośnie, pozycja bez zmian', tag: 'rozmiar 100', tone: 'vio' }], note: 'Po seek() za koniec plik powiększy dopiero zapis.' }] },
    { plik: 'q-przesuwanie', pytania: [73, 74], svg: ['warstwy', { title: 'Wstawiamy X na miejsce 1 w: A B C',
      alt: 'C przechodzi na 3, B na 2, X trafia na 1.',
      rows: [{ name: 'start', desc: 'trzy rekordy', tag: 'A\u00a0B\u00a0C', tone: 'net' }, { name: 'krok 1', desc: 'ostatni idzie o jeden dalej', tag: 'A\u00a0B\u00a0C\u00a0C', tone: 'host' }, { name: 'krok 2', desc: 'potem przedostatni', tag: 'A\u00a0B\u00a0B\u00a0C', tone: 'host' }, { name: 'krok 3', desc: 'zapis nowego', tag: 'A\u00a0X\u00a0B\u00a0C', tone: 'ok' }], note: 'Od przodu: B nadpisałoby C, zanim C zostałoby przeniesione.' }] },
    { plik: 'q-usuwanie', pytania: [30, 60, 78], svg: ['warstwy', { title: 'Usuwamy B z pliku: A B C D',
      alt: 'Oznaczenie zostawia dziurę, zastąpienie ostatnim zmienia kolejność, przesunięcie przepisuje wszystkie dalsze.',
      rows: [{ name: 'oznaczenie', desc: 'jeden bajt, miejsce zostaje', tag: 'A\u00a0-\u00a0C\u00a0D', tone: 'net' }, { name: 'ostatni w miejsce', desc: 'jeden rekord, inna kolejność', tag: 'A\u00a0D\u00a0C', tone: 'host' }, { name: 'przesunięcie', desc: 'wszystkie dalsze, ta sama kolejność', tag: 'A\u00a0C\u00a0D', tone: 'vio' }], note: 'W dwóch ostatnich sposobach skracasz plik przez setLength().' }] },
  ],
};
