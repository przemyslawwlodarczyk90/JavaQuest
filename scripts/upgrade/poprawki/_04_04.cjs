// 04/04 BufferedInputStream i BufferedOutputStream
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const IN = ['io.BufferedInputStream', 'io.FileInputStream', 'io.IOException'];
const OUT = ['io.BufferedOutputStream', 'io.FileOutputStream', 'io.IOException'];
const IO = ['io.BufferedInputStream', 'io.BufferedOutputStream', 'io.FileInputStream', 'io.FileOutputStream', 'io.IOException'];
const FP = ['nio.file.Files', 'nio.file.Path'];
const NEWIN = f => `new BufferedInputStream(new FileInputStream(${f}.toFile()))`;
const NEWOUT = (f, a = '') => `new BufferedOutputStream(new FileOutputStream(${f}.toFile()${a}))`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zdjęcia, archiwa i muzyka to bajty, a nie litery. Poznasz `BufferedInputStream` i `BufferedOutputStream`, czyli bufor dla bajtów. Skopiujesz plik, rozpoznasz jego rodzaj po pierwszych bajtach i zobaczysz, jak jeden brakujący argument psuje kopię.' },
    { naglowek: 'Czym są BufferedInputStream/BufferedOutputStream — i czym NIE są', nowyNaglowek: 'Bufor dla bajtów', tekst: '`FileInputStream` przy każdym `read()` pyta system o jeden bajt. To trwa. `BufferedInputStream` bierze od razu 8192 bajty i oddaje je z pamięci.\n\n`BufferedOutputStream` zbiera bajty i zapisuje je większymi porcjami. Obie klasy nakładasz na inny strumień, tak jak `BufferedReader` na `FileReader`. Do tekstu się nie nadają, bo nie znają liter ani wierszy.' },
    { naglowek: 'BufferedInputStream jako kontener transportowy zamiast pojedynczych paczek', nowyNaglowek: 'Jedna ciężarówka zamiast tysiąca kursów', tekst: 'Tysiąc paczek możesz wozić po jednej, robiąc tysiąc kursów. Możesz też załadować je na jedną ciężarówkę. Paczek jest tyle samo, ale droga zajmuje dużo mniej czasu.' },
    { naglowek: 'Cztery lekcje, jeden spójny obraz I/O', nowyNaglowek: 'Tekst i bajty obok siebie', tekst: 'Każda klasa do tekstu ma odpowiednik do bajtów:', kod: `                 tekst              bajty
plik, odczyt     FileReader         FileInputStream
plik, zapis      FileWriter         FileOutputStream
bufor, odczyt    BufferedReader     BufferedInputStream
bufor, zapis     BufferedWriter     BufferedOutputStream`, grafika: { plik: 'pytania', svg: ['warstwy', {
      title: 'Czytasz 20 000 bajtów po jednym. Ile razy pytasz system?',
      alt: 'FileInputStream pyta 20001 razy, BufferedInputStream 4 razy.',
      rows: [{ name: 'FileInputStream', desc: 'przy każdym read(), i raz na koniec', tag: '20 001', tone: 'no' }, { name: 'BufferedInputStream', desc: 'po 8192 bajty, i raz na koniec', tag: '4', tone: 'ok' }],
      note: 'Program w obu przypadkach dostaje te same bajty.' }] } },
    { naglowek: 'Podstawowe użycie: read(byte[]) i write(byte[])', nowyNaglowek: 'Kopiowanie porcjami', tekst: '`read(blok)` wpisuje bajty do tablicy i zwraca, ile ich było. Zapisujesz dokładnie tyle.', kod: `try (InputStream in = new BufferedInputStream(new FileInputStream("kot.png"));
     OutputStream out = new BufferedOutputStream(new FileOutputStream("kopia.png"))) {
    byte[] blok = new byte[8192];
    int ile;
    while ((ile = in.read(blok)) != -1) {
        out.write(blok, 0, ile); // tylko nowe bajty
    }
}` },
    { naglowek: 'Praktyczny przypadek: kopiowanie pliku binarnego', nowyNaglowek: 'Praktyka: co to za plik?', tekst: 'Wiele rodzajów plików zaczyna się od stałych bajtów. Dzięki nim rozpoznasz zdjęcie, nawet gdy ktoś zmieni mu rozszerzenie.', kod: `static String rodzaj(InputStream in) throws IOException {
    byte[] start = in.readNBytes(4);
    if (Arrays.equals(start, new byte[]{(byte) 137, 'P', 'N', 'G'})) return "PNG";
    if (start.length >= 2 && start[0] == 'P' && start[1] == 'K') return "ZIP";
    return "nieznany";
}

try (InputStream in = new BufferedInputStream(new FileInputStream("kot.txt"))) {
    System.out.println(rodzaj(in)); // PNG, jeśli to zdjęcie z inną nazwą
}` },
    { naglowek: 'Co dzieje się przy read(byte[] blok) na buforowanym strumieniu', nowyNaglowek: 'Kopiowanie krok po kroku', tekst: '1. `read(blok)` napełnia tablicę i zwraca liczbę bajtów.\n2. `write(blok, 0, ile)` zapisuje tylko tyle.\n3. Ostatnia porcja jest zwykle krótsza. Dalej w tablicy leżą stare bajty.\n4. Gdy danych już nie ma, `read(blok)` zwraca `-1`.', grafika: { plik: 'kopia', svg: ['przeplyw', {
      title: 'Plik ma 10 bajtów, blok 4',
      alt: 'Kolejne odczyty dają 4, 4, 2 i -1. Z write blok kopia ma 12 bajtów zamiast 10.',
      steps: [{ code: '4', lines: ['bajty', '1 2 3 4'], tone: 'ok' }, { code: '4', lines: ['bajty', '5 6 7 8'], tone: 'ok' }, { code: '2', lines: ['w tablicy', '9 10 7 8'], tone: 'host' }, { code: '-1', lines: ['koniec', 'pliku'], tone: 'no' }],
      note: 'write(blok) dopisałoby jeszcze stare 7 i 8: kopia miałaby 12 bajtów.' }] } },
    { naglowek: 'Files.copy() jako gotowa alternatywa', nowyNaglowek: 'Gotowe skróty', tekst: 'Cały plik skopiujesz jedną linią: `Files.copy(skąd, dokąd)`. Między dwoma strumieniami bajty przeleje `in.transferTo(out)`. Pętla przydaje się, gdy po drodze coś robisz, np. liczysz postęp albo zmieniasz bajty.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zapisywanie zdjęć i dokumentów wysłanych przez użytkownika.\n- Pobieranie plików z internetu.\n- Archiwa `.zip`.\n- Sprawdzanie, czy plik nie uległ uszkodzeniu.' },
    { naglowek: 'Pułapka: write(blok) zamiast write(blok, 0, odczytano)', nowyNaglowek: 'Pułapka: za długa kopia', tekst: '`write(blok)` zapisuje całą tablicę, także stare bajty z poprzedniej porcji. Kopia jest wtedy trochę dłuższa od oryginału. Zdjęcie może się mimo to otworzyć, więc błąd łatwo przeoczyć.' },
    { naglowek: 'Zapis całego bufora bez uwzględnienia długości odczytu', nowyNaglowek: 'Zapis całej tablicy', tekst: 'Plik miał 10 000 bajtów, a kopia ma 16 384.', kod: `byte[] blok = new byte[8192];
while (in.read(blok) != -1) {
    out.write(blok); // zawsze 8192 bajty
}` },
    { naglowek: 'Naprawa: zawsze podawaj długość faktycznie odczytanych bajtów', nowyNaglowek: 'Naprawa: zapisz tyle, ile wczytano', tekst: 'Liczbę z `read()` zapamiętaj i podaj w `write()`.', kod: `byte[] blok = new byte[8192];
int ile;
while ((ile = in.read(blok)) != -1) {
    out.write(blok, 0, ile); // na końcu 1808 bajtów
}` },
    { naglowek: 'Kiedy BufferedInputStream/BufferedOutputStream', nowyNaglowek: 'Kiedy użyć bufora', tekst: '- Czytasz lub piszesz po jednym bajcie albo małymi kawałkami: bufor bardzo pomaga.\n- Masz własną tablicę 8 KB lub większą: ona już jest buforem, nakładka prawie nic nie zmieni.\n- Tylko kopiujesz plik: `Files.copy()`.\n- Czytasz tekst: `BufferedReader`.' },
    { naglowek: 'Katalog metod: BufferedInputStream i BufferedOutputStream', nowyNaglowek: 'Najważniejsze metody', tekst: 'Odczyt:\n- `read()`: jeden bajt od 0 do 255 albo `-1`,\n- `read(blok)`: porcja, zwraca liczbę bajtów albo `-1`,\n- `readNBytes(ile)`: tyle bajtów, chyba że plik skończy się wcześniej,\n- `readAllBytes()`: wszystko, tylko dla małych plików,\n- `skipNBytes(ile)`: pomiń tyle bajtów.\n\nZapis:\n- `write(liczba)`: jeden bajt,\n- `write(blok, od, ile)`: część tablicy,\n- `flush()`: wyślij to, co czeka.\n\n`close()` zamyka nakładkę i strumień w środku. Drugi argument konstruktora to rozmiar bufora.', kod: `try (OutputStream out = new BufferedOutputStream(new FileOutputStream("dane.bin"))) {
    out.write(200);                         // jeden bajt
    out.write(new byte[]{1, 2, 3, 4}, 1, 2); // bajty 2 i 3
}

try (InputStream in = new BufferedInputStream(new FileInputStream("dane.bin"))) {
    System.out.println(in.read());                             // 200
    System.out.println(Arrays.toString(in.readAllBytes())); // [2, 3]
}` },
    { naglowek: 'Podsumowanie', tekst: 'Do zdjęć i innych bajtów służą `BufferedInputStream` i `BufferedOutputStream`. Bufor najbardziej pomaga przy małych odczytach i zapisach. Kopiując porcjami, zapisuj `write(blok, 0, ile)`. Zamykaj strumień, bo inaczej koniec pliku może zginąć.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Utwórz plik z 10 000 losowych bajtów. Wypisz jego rozmiar i pierwsze 5 bajtów jako liczby od 0 do 255.', hint: 'new Random(42).nextBytes(tablica). Bajt na liczbę od 0 zamienia b & 0xFF.', solution: imp('io.IOException', ...FP, 'util.Random') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    byte[] data = new byte[10_000];
    new Random(42).nextBytes(data);
    Files.write(file, data);
    System.out.println(Files.size(file)); // 10000
    for (int i = 0; i < 5; i++) System.out.print((data[i] & 0xFF) + " ");
    Files.delete(file);
}` },
    2: { prompt: 'Przeczytaj plik z bajtami 5, 0, 200 przez FileInputStream, po jednym bajcie. Wypisz każdy i policz je.', hint: 'Zero w środku nie kończy pliku. Koniec to -1.', solution: imp('io.FileInputStream', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    Files.write(file, new byte[]{5, 0, (byte) 200});
    int count = 0;
    try (FileInputStream in = new FileInputStream(file.toFile())) {
        int b;
        while ((b = in.read()) != -1) {
            System.out.println(b); // 5, 0, 200
            count++;
        }
    }
    System.out.println("razem " + count); // 3
    Files.delete(file);
}` },
    3: { prompt: 'Przeczytaj plik 200 000 bajtów po jednym: raz przez sam FileInputStream, raz z buforem. Porównaj liczbę bajtów i czas.', hint: 'Metoda count(InputStream) wystarczy do obu przypadków.', solution: imp(...IN, 'io.InputStream', ...FP) + `static void count(String name, InputStream source) throws IOException {
    long start = System.nanoTime();
    long count = 0;
    try (source) {
        while (source.read() != -1) count++;
    }
    System.out.println(name + ": " + count + " bajtów, " + (System.nanoTime() - start) / 1_000_000 + " ms");
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    Files.write(file, new byte[200_000]);
    count("bez bufora", new FileInputStream(file.toFile()));
    count("z buforem", ${NEWIN('file')});
    Files.delete(file);
}` },
    4: { prompt: 'Zapisz tablicę {1, 2, 100, -50, 0} przez BufferedOutputStream jednym write(). Odczytaj plik i porównaj z tablicą.', hint: 'Tablice porównuje Arrays.equals(), a nie ==.', solution: imp(...OUT, ...FP, 'util.Arrays') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    byte[] data = {1, 2, 100, -50, 0};
    try (BufferedOutputStream out = ${NEWOUT('file')}) {
        out.write(data);
    }
    byte[] result = Files.readAllBytes(file);
    System.out.println(Arrays.equals(data, result)); // true
    System.out.println(data == result);              // false, to dwie tablice
    Files.delete(file);
}` },
    5: { prompt: 'Przeczytaj plik 10 000 bajtów porcjami po 4096. Wypisz rozmiar każdej porcji i sumę.', hint: 'Ostatnia porcja ma 10 000 − 2 · 4096 bajtów.', solution: imp(...IN, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    Files.write(file, new byte[10_000]);
    long total = 0;
    try (BufferedInputStream in = ${NEWIN('file')}) {
        byte[] block = new byte[4096];
        int count;
        while ((count = in.read(block)) != -1) {
            System.out.println(count); // 4096, 4096, 1808
            total += count;
        }
    }
    System.out.println("razem " + total); // 10000
    Files.delete(file);
}` },
    6: { prompt: 'Skopiuj plik bajt po bajcie przez FileInputStream i FileOutputStream. Sprawdź kopię przez Files.mismatch().', hint: 'mismatch() zwraca -1, gdy pliki są takie same, a w przeciwnym razie miejsce pierwszej różnicy.', solution: imp('io.FileInputStream', 'io.FileOutputStream', 'io.IOException', ...FP, 'util.Random') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".bin"), target = Files.createTempFile("kopia", ".bin");
    byte[] data = new byte[5000];
    new Random(1).nextBytes(data);
    Files.write(source, data);
    try (FileInputStream in = new FileInputStream(source.toFile());
         FileOutputStream out = new FileOutputStream(target.toFile())) {
        int b;
        while ((b = in.read()) != -1) out.write(b);
    }
    System.out.println(Files.mismatch(source, target)); // -1
    Files.delete(source);
    Files.delete(target);
}` },
    7: { prompt: 'Skopiuj plik 10 000 bajtów porcjami po 8192: raz dobrze, raz z błędem write(blok). Porównaj rozmiary kopii.', hint: 'Dobrze: write(blok, 0, ile).', solution: imp(...IO, ...FP) + `static void copy(Path source, Path target, boolean correct) throws IOException {
    try (BufferedInputStream in = ${NEWIN('source')};
         BufferedOutputStream out = ${NEWOUT('target')}) {
        byte[] block = new byte[8192];
        int count;
        while ((count = in.read(block)) != -1) {
            if (correct) out.write(block, 0, count);
            else out.write(block); // błąd: zapisuje też stare bajty
        }
    }
}

public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".bin"), target = Files.createTempFile("kopia", ".bin");
    Files.write(source, new byte[10_000]);
    copy(source, target, true);
    System.out.println(Files.size(target)); // 10000
    copy(source, target, false);
    System.out.println(Files.size(target)); // 16384
    Files.delete(source);
    Files.delete(target);
}` },
    8: { prompt: 'Zapisz liczby 254, 255, 256, 257 przez write(int). Odczytaj plik i wyjaśnij wynik.', hint: 'write(int) zapisuje tylko jeden bajt, czyli resztę z dzielenia przez 256.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (BufferedOutputStream out = ${NEWOUT('file')}) {
        for (int i = 254; i <= 257; i++) out.write(i);
    }
    try (BufferedInputStream in = ${NEWIN('file')}) {
        int b;
        while ((b = in.read()) != -1) System.out.print(b + " "); // 254 255 0 1
    }
    Files.delete(file);
}` },
    9: { prompt: 'Zapisz 3 bajty przez BufferedOutputStream. Sprawdź rozmiar pliku przed flush(), po flush() i po close().', hint: 'Files.size(plik).', solution: imp(...OUT, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (BufferedOutputStream out = ${NEWOUT('file')}) {
        out.write(new byte[]{10, 20, 30});
        System.out.println(Files.size(file)); // 0, bajty są w buforze
        out.flush();
        System.out.println(Files.size(file)); // 3
    }
    System.out.println(Files.size(file)); // 3
    Files.delete(file);
}` },
    10: { prompt: 'Skopiuj plik na dwa krótsze sposoby: przez transferTo() i przez Files.copy(). Sprawdź obie kopie.', hint: 'Files.copy() rzuca wyjątek, gdy cel istnieje. Dodaj StandardCopyOption.REPLACE_EXISTING.', solution: imp(...IO, ...FP, 'nio.file.StandardCopyOption', 'util.Random') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".bin");
    Path a = Files.createTempFile("a", ".bin"), b = Files.createTempFile("b", ".bin");
    byte[] data = new byte[3000];
    new Random(3).nextBytes(data);
    Files.write(source, data);
    try (BufferedInputStream in = ${NEWIN('source')};
         BufferedOutputStream out = ${NEWOUT('a')}) {
        System.out.println(in.transferTo(out)); // 3000
    }
    Files.copy(source, b, StandardCopyOption.REPLACE_EXISTING);
    System.out.println(Files.mismatch(source, a) + " " + Files.mismatch(source, b)); // -1 -1
    for (Path file : new Path[]{source, a, b}) Files.delete(file);
}` },
    11: { prompt: 'Porównaj czas kopiowania pliku 300 KB: bajt po bajcie bez bufora, bajt po bajcie z buforem i porcjami po 8 KB bez nakładki.', hint: 'Trzy metody lub jedna z parametrami. Pierwszy sposób będzie wyraźnie najwolniejszy.', solution: imp(...IO, 'io.InputStream', 'io.OutputStream', ...FP) + `static long byBytes(InputStream in, OutputStream out) throws IOException {
    long start = System.nanoTime();
    try (in; out) {
        int b;
        while ((b = in.read()) != -1) out.write(b);
    }
    return (System.nanoTime() - start) / 1_000_000;
}

static long byBlocks(InputStream in, OutputStream out) throws IOException {
    long start = System.nanoTime();
    try (in; out) {
        byte[] block = new byte[8192];
        int count;
        while ((count = in.read(block)) != -1) out.write(block, 0, count);
    }
    return (System.nanoTime() - start) / 1_000_000;
}

public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".bin"), target = Files.createTempFile("kopia", ".bin");
    Files.write(source, new byte[300_000]);
    System.out.println("po bajcie: " + byBytes(new FileInputStream(source.toFile()),
        new FileOutputStream(target.toFile())) + " ms");
    System.out.println("po bajcie z buforem: " + byBytes(${NEWIN('source')},
        ${NEWOUT('target')}) + " ms");
    System.out.println("porcjami: " + byBlocks(new FileInputStream(source.toFile()),
        new FileOutputStream(target.toFile())) + " ms");
    Files.delete(source);
    Files.delete(target);
}` },
    12: { prompt: 'Policz, ile razy każda wartość bajtu występuje w pliku ze 100 000 losowych bajtów. Wypisz najczęstszą i najrzadszą.', hint: 'Tablica int[256], a wynik read() jest od razu numerem w tablicy.', solution: imp(...IN, ...FP, 'util.Random') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    byte[] data = new byte[100_000];
    new Random(42).nextBytes(data);
    Files.write(file, data);
    int[] counts = new int[256];
    try (BufferedInputStream in = ${NEWIN('file')}) {
        int b;
        while ((b = in.read()) != -1) counts[b]++;
    }
    int max = 0, min = 0;
    for (int i = 1; i < 256; i++) {
        if (counts[i] > counts[max]) max = i;
        if (counts[i] < counts[min]) min = i;
    }
    System.out.println("najczęściej " + max + ": " + counts[max] + " razy");
    System.out.println("najrzadziej " + min + ": " + counts[min] + " razy");
    Files.delete(file); // średnio każda wartość wypada około 390 razy
}` },
    13: { prompt: 'Napisz indexOf(strumień, wartość), która zwraca miejsce pierwszego takiego bajtu albo -1. Sprawdź 0 i 200 w danych {5, 10, 0, (byte) 200, 0} oraz 7, której nie ma.', hint: 'Licz miejsca od zera i przerwij po znalezieniu.', solution: imp('io.BufferedInputStream', 'io.ByteArrayInputStream', 'io.IOException', 'io.InputStream') + `static long indexOf(InputStream source, int value) throws IOException {
    try (InputStream in = new BufferedInputStream(source)) {
        int b;
        for (long i = 0; (b = in.read()) != -1; i++) {
            if (b == value) return i;
        }
    }
    return -1;
}

public static void main(String[] args) throws IOException {
    byte[] data = {5, 10, 0, (byte) 200, 0};
    System.out.println(indexOf(new ByteArrayInputStream(data), 0));   // 2
    System.out.println(indexOf(new ByteArrayInputStream(data), 200)); // 3
    System.out.println(indexOf(new ByteArrayInputStream(data), 7));   // -1
}` },
    14: { prompt: 'Napisz własną mismatch(a, b) dla dwóch strumieni: miejsce pierwszej różnicy albo -1. Uwzględnij strumienie różnej długości.', hint: 'Czytaj po jednym bajcie z obu. Koniec krótszego da -1, więc też wyjdzie różnica.', solution: imp('io.ByteArrayInputStream', 'io.IOException', 'io.InputStream') + `static long mismatch(InputStream a, InputStream b) throws IOException {
    for (long i = 0; ; i++) {
        int x = a.read(), y = b.read();
        if (x != y) return i;
        if (x == -1) return -1;
    }
}

static InputStream of(int... values) {
    byte[] data = new byte[values.length];
    for (int i = 0; i < values.length; i++) data[i] = (byte) values[i];
    return new ByteArrayInputStream(data);
}

public static void main(String[] args) throws IOException {
    System.out.println(mismatch(of(1, 2, 3), of(1, 9, 3))); // 1
    System.out.println(mismatch(of(1, 2), of(1, 2)));       // -1
    System.out.println(mismatch(of(1, 2), of(1, 2, 3)));    // 2
}` },
    15: { prompt: 'Do pliku z bajtami 1, 2, 3 dopisz 4 i 5 na końcu. Wypisz zawartość.', hint: 'new FileOutputStream(plik, true).', solution: imp(...OUT, ...FP, 'util.Arrays') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    Files.write(file, new byte[]{1, 2, 3});
    try (BufferedOutputStream out = ${NEWOUT('file', ', true')}) {
        out.write(new byte[]{4, 5});
    }
    System.out.println(Arrays.toString(Files.readAllBytes(file))); // [1, 2, 3, 4, 5]
    Files.delete(file);
}` },
    16: { prompt: 'Podziel plik 1001 bajtów na dwie części, nie wczytując całości naraz. Sprawdź rozmiary.', hint: 'Pierwszą część przepisz bajt po bajcie, licząc do połowy. Resztę przelej przez transferTo().', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    Path first = Files.createTempFile("czesc1", ".bin"), second = Files.createTempFile("czesc2", ".bin");
    Files.write(file, new byte[1001]);
    long half = Files.size(file) / 2;
    try (BufferedInputStream in = ${NEWIN('file')};
         BufferedOutputStream a = ${NEWOUT('first')};
         BufferedOutputStream b = ${NEWOUT('second')}) {
        for (long i = 0; i < half; i++) a.write(in.read());
        in.transferTo(b);
    }
    System.out.println(Files.size(first) + " " + Files.size(second)); // 500 501
    for (Path f : new Path[]{file, first, second}) Files.delete(f);
}` },
    17: { prompt: 'Połącz pliki {1, 2, 3} i {4, 5} w jeden.', hint: 'Plik wynikowy otwórz raz, a źródła po kolei w pętli.', solution: imp(...IO, ...FP, 'util.Arrays', 'util.List') + `public static void main(String[] args) throws IOException {
    Path a = Files.createTempFile("a", ".bin"), b = Files.createTempFile("b", ".bin");
    Path result = Files.createTempFile("wynik", ".bin");
    Files.write(a, new byte[]{1, 2, 3});
    Files.write(b, new byte[]{4, 5});
    try (BufferedOutputStream out = ${NEWOUT('result')}) {
        for (Path part : List.of(a, b)) {
            try (BufferedInputStream in = ${NEWIN('part')}) {
                in.transferTo(out);
            }
        }
    }
    System.out.println(Arrays.toString(Files.readAllBytes(result))); // [1, 2, 3, 4, 5]
    for (Path f : List.of(a, b, result)) Files.delete(f);
}` },
    18: { prompt: 'Ukryj treść pliku „tajne”: każdy bajt zmień przez ^ z kluczem 90. Wypisz wynik. Dlaczego to nie jest prawdziwe szyfrowanie?', hint: 'out.write(b ^ 90). Możliwych kluczy jest tylko 256.', solution: imp(...IO, UTF(), ...FP, 'util.Arrays') + `public static void main(String[] args) throws IOException {
    Path plain = Files.createTempFile("jawny", ".txt"), hidden = Files.createTempFile("ukryty", ".bin");
    Files.write(plain, "tajne".getBytes(StandardCharsets.UTF_8));
    try (BufferedInputStream in = ${NEWIN('plain')};
         BufferedOutputStream out = ${NEWOUT('hidden')}) {
        int b;
        while ((b = in.read()) != -1) out.write(b ^ 90);
    }
    System.out.println(Arrays.toString(Files.readAllBytes(hidden))); // [46, 59, 48, 52, 63]
    // 256 kluczy sprawdzi się w ułamku sekundy; do sekretów służy np. AES
    Files.delete(plain);
    Files.delete(hidden);
}` },
    19: { prompt: 'Napisz xor(z, do, klucz). Użyj jej dwa razy z tym samym kluczem i sprawdź, że wraca oryginał. Potem odczytaj z innym kluczem.', hint: '(b ^ k) ^ k to znowu b.', solution: imp(...IO, ...FP, 'util.List') + `static void xor(Path source, Path target, int key) throws IOException {
    try (BufferedInputStream in = ${NEWIN('source')};
         BufferedOutputStream out = ${NEWOUT('target')}) {
        int b;
        while ((b = in.read()) != -1) out.write(b ^ key);
    }
}

public static void main(String[] args) throws IOException {
    Path plain = Files.createTempFile("a", ".bin"), hidden = Files.createTempFile("b", ".bin");
    Path back = Files.createTempFile("c", ".bin");
    Files.writeString(plain, "żółw i kot");
    xor(plain, hidden, 90);
    xor(hidden, back, 90);
    System.out.println(Files.mismatch(plain, back)); // -1, wrócił oryginał
    xor(hidden, back, 91);
    System.out.println(Files.mismatch(plain, back)); // 0, różni się od pierwszego bajtu
    for (Path f : List.of(plain, hidden, back)) Files.delete(f);
}` },
    20: { prompt: 'Policz sumę bajtów {10, 20, (byte) 200} modulo 256. Czytaj porcjami. Porównaj z wynikiem bez & 0xFF.', hint: 'Bajt 200 w tablicy byte ma wartość -56.', solution: imp('io.BufferedInputStream', 'io.ByteArrayInputStream', 'io.IOException') + `public static void main(String[] args) throws IOException {
    byte[] data = {10, 20, (byte) 200};
    int good = 0, wrong = 0;
    try (BufferedInputStream in = new BufferedInputStream(new ByteArrayInputStream(data))) {
        byte[] block = new byte[1024];
        int count;
        while ((count = in.read(block)) != -1) {
            for (int i = 0; i < count; i++) {
                good += block[i] & 0xFF;
                wrong += block[i];
            }
        }
    }
    System.out.println(good + " " + good % 256);   // 230 230
    System.out.println(wrong + " " + wrong % 256); // -26 -26
}` },
    21: { prompt: 'Skopiuj plik 1 MB samym FileInputStream i FileOutputStream, używając tablic 64, 1024, 8192 i 65536 bajtów. Porównaj czasy.', hint: 'Nie nakładaj Buffered..., bo ukryje różnicę. Przed pomiarem zrób jedno kopiowanie na próbę.', solution: imp('io.FileInputStream', 'io.FileOutputStream', 'io.IOException', ...FP) + `static long copy(Path source, Path target, int size) throws IOException {
    long start = System.nanoTime();
    try (FileInputStream in = new FileInputStream(source.toFile());
         FileOutputStream out = new FileOutputStream(target.toFile())) {
        byte[] block = new byte[size];
        int count;
        while ((count = in.read(block)) != -1) out.write(block, 0, count);
    }
    return (System.nanoTime() - start) / 1000;
}

public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".bin"), target = Files.createTempFile("kopia", ".bin");
    Files.write(source, new byte[1_000_000]);
    copy(source, target, 1024); // na próbę
    for (int size : new int[]{64, 1024, 8192, 65536}) {
        System.out.println(size + ": " + copy(source, target, size) + " mikrosekund");
    }
    // od 8 KB dalsze powiększanie daje już niewiele
    Files.delete(source);
    Files.delete(target);
}` },
    22: { prompt: 'Zapisz do pliku tekstowego raport różnic dwóch plików: {1, 2, 3, 4} i {1, 99, 3, 88, 5}. Każdy wiersz: miejsce i oba bajty. Brak bajtu pokaż jako „brak”.', hint: 'Bajty czytaj przez BufferedInputStream, a raport pisz przez BufferedWriter.', solution: imp('io.BufferedInputStream', 'io.BufferedWriter', 'io.FileInputStream', 'io.FileWriter', 'io.IOException', ...FP, 'util.List') + `static String show(int b) {
    return b == -1 ? "brak" : String.valueOf(b);
}

public static void main(String[] args) throws IOException {
    Path a = Files.createTempFile("a", ".bin"), b = Files.createTempFile("b", ".bin");
    Path report = Files.createTempFile("raport", ".txt");
    Files.write(a, new byte[]{1, 2, 3, 4});
    Files.write(b, new byte[]{1, 99, 3, 88, 5});
    try (BufferedInputStream ia = ${NEWIN('a')};
         BufferedInputStream ib = ${NEWIN('b')};
         BufferedWriter writer = new BufferedWriter(new FileWriter(report.toFile()))) {
        int x = ia.read(), y = ib.read();
        for (int i = 0; x != -1 || y != -1; i++) {
            if (x != y) {
                writer.write(i + ": " + show(x) + " i " + show(y));
                writer.newLine();
            }
            x = ia.read();
            y = ib.read();
        }
    }
    System.out.print(Files.readString(report)); // 1: 2 i 99, 3: 4 i 88, 4: brak i 5
    for (Path f : List.of(a, b, report)) Files.delete(f);
}` },
    23: { prompt: 'Policz sumę kontrolną CRC32 pliku, czytając go porcjami. Zmień jeden bajt i pokaż, że suma jest inna. Zamień też dwa bajty miejscami.', hint: 'java.util.zip.CRC32 ma update(blok, 0, ile) i getValue().', solution: imp('io.BufferedInputStream', 'io.ByteArrayInputStream', 'io.IOException', 'io.InputStream', UTF(), 'util.zip.CRC32') + `static long checksum(byte[] data) throws IOException {
    CRC32 crc = new CRC32();
    try (InputStream in = new BufferedInputStream(new ByteArrayInputStream(data))) {
        byte[] block = new byte[4096];
        int count;
        while ((count = in.read(block)) != -1) crc.update(block, 0, count);
    }
    return crc.getValue();
}

public static void main(String[] args) throws IOException {
    for (String text : new String[]{"kot", "kos", "tok"}) {
        long sum = checksum(text.getBytes(StandardCharsets.UTF_8));
        System.out.println(text + " " + Long.toHexString(sum)); // trzy różne sumy
    }
}` },
    24: { prompt: 'Rozpoznaj plik po pierwszych bajtach: PNG zaczyna się od 137, 80, 78, 71, a ZIP od 80, 75. Sprawdź oba, tekst „ala” i pusty plik.', hint: 'readNBytes(4) dla krótkiego pliku da krótszą tablicę, więc sprawdź długość.', solution: imp('io.BufferedInputStream', 'io.ByteArrayInputStream', 'io.IOException', 'io.InputStream', 'util.Arrays') + `static String kind(byte[] content) throws IOException {
    try (InputStream in = new BufferedInputStream(new ByteArrayInputStream(content))) {
        byte[] start = in.readNBytes(4);
        if (Arrays.equals(start, new byte[]{(byte) 137, 80, 78, 71})) return "PNG";
        if (start.length >= 2 && start[0] == 80 && start[1] == 75) return "ZIP";
        return "nieznany";
    }
}

public static void main(String[] args) throws IOException {
    System.out.println(kind(new byte[]{(byte) 137, 80, 78, 71, 13, 10})); // PNG
    System.out.println(kind(new byte[]{80, 75, 3, 4}));                   // ZIP
    System.out.println(kind("ala".getBytes()));                           // nieznany
    System.out.println(kind(new byte[0]));                                // nieznany
}` },
    25: { prompt: 'Skopiuj plik 1 000 000 bajtów porcjami i wypisuj postęp co 10 procent, a nie po każdej porcji.', hint: 'Zapamiętaj ostatnio wypisany procent. Licz na long: skopiowane * 100 / rozmiar.', solution: imp(...IO, ...FP) + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".bin"), target = Files.createTempFile("kopia", ".bin");
    Files.write(source, new byte[1_000_000]);
    long size = Files.size(source), copied = 0, shown = 0;
    try (BufferedInputStream in = ${NEWIN('source')};
         BufferedOutputStream out = ${NEWOUT('target')}) {
        byte[] block = new byte[8192];
        int count;
        while ((count = in.read(block)) != -1) {
            out.write(block, 0, count);
            copied += count;
            long percent = copied * 100 / size / 10 * 10; // w dół do dziesiątek
            if (percent > shown) {
                shown = percent;
                System.out.println(percent + "%"); // 10%, 20%, ... 100%
            }
        }
    }
    Files.delete(source);
    Files.delete(target);
}` },
    26: { prompt: 'Połącz 5 fragmentów pobranego pliku w jeden. Najpierw sprawdź, czy są wszystkie, a jeśli któregoś brakuje, rzuć wyjątek z jego numerem.', hint: 'Fragmenty leżą w katalogu jako czesc0, czesc1... Files.exists() sprawdź przed otwarciem wyniku.', solution: imp(...IO, ...FP, 'util.Arrays') + `static void join(Path dir, int parts, Path result) throws IOException {
    for (int i = 0; i < parts; i++) {
        if (!Files.exists(dir.resolve("czesc" + i))) throw new IOException("brak części " + i);
    }
    try (BufferedOutputStream out = ${NEWOUT('result')}) {
        for (int i = 0; i < parts; i++) {
            try (BufferedInputStream in = new BufferedInputStream(
                    new FileInputStream(dir.resolve("czesc" + i).toFile()))) {
                in.transferTo(out);
            }
        }
    }
}

public static void main(String[] args) throws IOException {
    Path dir = Files.createTempDirectory("czesci");
    Path result = dir.resolve("wynik");
    for (int i = 0; i < 5; i++) Files.write(dir.resolve("czesc" + i), new byte[]{(byte) i, (byte) (i * 10)});
    join(dir, 5, result);
    System.out.println(Arrays.toString(Files.readAllBytes(result))); // [0, 0, 1, 10, 2, 20, 3, 30, 4, 40]
    Files.delete(dir.resolve("czesc3"));
    try {
        join(dir, 5, result);
    } catch (IOException e) {
        System.out.println(e.getMessage()); // brak części 3
    }
    for (int i = 0; i < 5; i++) Files.deleteIfExists(dir.resolve("czesc" + i));
    Files.delete(result);
    Files.delete(dir);
}` },
    27: { prompt: 'Zapisz posortowane liczby 10, 20, ..., 70 po 4 bajty każda. Znajdź liczbę przez dzielenie zakresu na pół, bez wczytywania całego pliku.', hint: 'Liczba o numerze i zaczyna się na bajcie i * 4. Pomiń wcześniejsze przez skipNBytes().', solution: imp(...IO, ...FP) + `static int readIntAt(Path file, int index) throws IOException {
    try (BufferedInputStream in = ${NEWIN('file')}) {
        in.skipNBytes(index * 4L);
        return (in.read() << 24) | (in.read() << 16) | (in.read() << 8) | in.read();
    }
}

static int search(Path file, int wanted) throws IOException {
    int low = 0, high = (int) (Files.size(file) / 4) - 1;
    while (low <= high) {
        int middle = (low + high) >>> 1;
        int value = readIntAt(file, middle);
        if (value == wanted) return middle;
        if (value < wanted) low = middle + 1;
        else high = middle - 1;
    }
    return -1;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    try (BufferedOutputStream out = ${NEWOUT('file')}) {
        for (int v = 10; v <= 70; v += 10) {
            out.write(v >>> 24);
            out.write(v >>> 16);
            out.write(v >>> 8);
            out.write(v);
        }
    }
    System.out.println(search(file, 40)); // 3
    System.out.println(search(file, 45)); // -1
    Files.delete(file); // do takiego skakania lepszy będzie RandomAccessFile
}` },
    28: { prompt: 'Kopiuj 50 000 bajtów z ograniczeniem prędkości: po każdej porcji 5000 bajtów czekaj 20 ms. Sprawdź, czy trwało to co najmniej 200 ms.', hint: 'Porcji jest 10. Thread.sleep(20) rzuca InterruptedException.', solution: imp('io.BufferedInputStream', 'io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.IOException') + `public static void main(String[] args) throws IOException, InterruptedException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    long start = System.nanoTime();
    try (BufferedInputStream in = new BufferedInputStream(new ByteArrayInputStream(new byte[50_000]))) {
        byte[] block;
        while ((block = in.readNBytes(5000)).length > 0) {
            out.write(block);
            Thread.sleep(20);
        }
    }
    long ms = (System.nanoTime() - start) / 1_000_000;
    System.out.println(out.size() + " bajtów");          // 50000 bajtów
    System.out.println("co najmniej 200 ms: " + (ms >= 200)); // true
}` },
    29: { prompt: 'Uszkodź w kopii 10 000 bajtów co tysięczny bajt. Potem porównaj oryginał z kopią i wypisz numery uszkodzonych miejsc.', hint: 'Bajt + 1 na pewno różni się od poprzedniego. Losowa wartość mogłaby wyjść taka sama.', solution: imp('io.BufferedInputStream', 'io.ByteArrayInputStream', 'io.IOException', 'util.ArrayList', 'util.List', 'util.Random') + `public static void main(String[] args) throws IOException {
    byte[] original = new byte[10_000];
    new Random(11).nextBytes(original);
    byte[] damaged = original.clone();
    for (int i = 0; i < damaged.length; i += 1000) damaged[i]++;

    List<Long> places = new ArrayList<>();
    try (BufferedInputStream a = new BufferedInputStream(new ByteArrayInputStream(original));
         BufferedInputStream b = new BufferedInputStream(new ByteArrayInputStream(damaged))) {
        int x;
        for (long i = 0; (x = a.read()) != -1; i++) {
            if (x != b.read()) places.add(i);
        }
    }
    System.out.println(places); // [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000]
}` },
    30: { prompt: 'Spakuj kilka plików w jeden: dla każdego zapisz długość nazwy, nazwę, długość treści i treść. Potem rozpakuj je do innego katalogu i porównaj z oryginałami. Odrzuć nazwę, która wychodzi poza katalog, np. ../x.', hint: 'Metody writeInt i readInt napisz sam na czterech bajtach. Nazwę sprawdź przez dir.resolve(nazwa).normalize().startsWith(dir).', solution: imp(...IO, 'io.InputStream', 'io.OutputStream', UTF(), ...FP, 'util.List') + `static void writeInt(OutputStream out, int v) throws IOException {
    for (int shift = 24; shift >= 0; shift -= 8) out.write(v >>> shift);
}

static int toInt(byte[] b) throws IOException {
    if (b.length < 4) throw new IOException("urwany plik");
    return (b[0] & 0xFF) << 24 | (b[1] & 0xFF) << 16 | (b[2] & 0xFF) << 8 | (b[3] & 0xFF);
}

static void pack(List<Path> files, Path archive) throws IOException {
    try (OutputStream out = ${NEWOUT('archive')}) {
        for (Path file : files) {
            byte[] name = file.getFileName().toString().getBytes(StandardCharsets.UTF_8);
            writeInt(out, name.length);
            out.write(name);
            writeInt(out, (int) Files.size(file));
            try (InputStream in = new FileInputStream(file.toFile())) {
                in.transferTo(out);
            }
        }
    }
}

static void unpack(Path archive, Path dir) throws IOException {
    try (InputStream in = ${NEWIN('archive')}) {
        byte[] start;
        while ((start = in.readNBytes(4)).length > 0) {
            String name = new String(in.readNBytes(toInt(start)), StandardCharsets.UTF_8);
            byte[] content = in.readNBytes(toInt(in.readNBytes(4)));
            Path target = dir.resolve(name).normalize();
            if (!target.startsWith(dir)) throw new IOException("zła nazwa: " + name);
            Files.write(target, content);
        }
    }
}

public static void main(String[] args) throws IOException {
    Path source = Files.createTempDirectory("z"), target = Files.createTempDirectory("do");
    Path archive = Files.createTempFile("paczka", ".bin");
    List<Path> files = List.of(source.resolve("żaba.txt"), source.resolve("dane.bin"));
    Files.writeString(files.get(0), "kum kum");
    Files.write(files.get(1), new byte[]{1, 0, -1});
    pack(files, archive);
    unpack(archive, target);
    for (Path file : files) {
        Path copy = target.resolve(file.getFileName());
        System.out.println(file.getFileName() + " " + Files.mismatch(file, copy)); // -1 i -1
        Files.delete(file);
        Files.delete(copy);
    }
    for (Path path : List.of(archive, source, target)) Files.delete(path);
}` },
  },
  quiz: {
    1: Q('B', 'Co czyta BufferedInputStream?', ['Litery', 'Bajty', 'Wiersze', 'Obiekty'], 'Nie zna kodowania ani wierszy. Do tekstu masz BufferedReader.'),
    2: Q('A', 'Do tekstu używasz BufferedReader. Co wybierzesz dla zdjęcia?', ['BufferedInputStream', 'BufferedWriter', 'InputStreamReader', 'StringReader'], 'Też dokłada bufor, ale oddaje bajty bez żadnej zamiany.'),
    3: Q('D', 'Zapisujesz bajt po bajcie i chcesz przyspieszyć. Czym owinąć FileOutputStream?', ['BufferedInputStream', 'BufferedWriter', 'OutputStreamWriter', 'BufferedOutputStream'], 'Zbierze bajty i zapisze je razem. BufferedWriter przyjmuje tylko Writer.'),
    4: Q('A', 'Co musisz podać, tworząc BufferedInputStream?', ['Inny strumień bajtów', 'Nazwę pliku', 'Tablicę char', 'Kodowanie'], 'Sam nie otwiera pliku, tylko dokłada bufor do strumienia, który dostał.'),
    5: Q('D', 'Do którego pliku pasuje BufferedOutputStream?', ['notatki.txt pisane wierszami', 'raport.csv', 'ustawienia.json', 'zdjecie.jpg'], 'Pozostałe to tekst, więc wygodniejszy będzie BufferedWriter.'),
    6: Q('A', 'Który zapis jest poprawny?', ['new BufferedInputStream(new FileInputStream(f))', 'new FileInputStream(new BufferedInputStream(f))', 'new BufferedInputStream(new FileReader(f))', 'new BufferedInputStream("kot.png")'], 'Najpierw strumień z pliku, na nim bufor. FileReader daje znaki, więc nie pasuje.'),
    7: Q('B', 'read() zwróciło 0. Co to znaczy?', ['Koniec pliku', 'Bajt o wartości 0', 'Błąd odczytu', 'Pusty bufor'], 'Zera są w plikach bardzo częste. Koniec oznacza -1.'),
    8: Q('D', 'Jaką tablicę wybrać do kopiowania porcjami?', ['1 bajt', '10 bajtów', '1 GB', '8192 bajty'], 'Mała to wiele pytań do systemu, a ogromna tylko zajmie pamięć.'),
    9: Q('A', 'Skąd zaimportujesz BufferedInputStream?', ['java.io', 'java.nio.file', 'java.util', 'Nie trzeba'], 'Tam są wszystkie klasy strumieni. Files i Path mieszkają w java.nio.file.'),
    10: Q('B', 'Czytasz plik po jednym bajcie. Czemu z buforem jest dużo szybciej?', ['Pomija puste bajty', 'Rzadziej pyta system o dane', 'Czyta tylko połowę', 'Zmniejsza plik'], 'Bez bufora każde read() to osobne pytanie. Z buforem jedno pytanie daje 8192 bajty.'),
    11: Q('C', 'Co wypisze:', ['4 4', '10 10', '4 10', '1 10'], 'read(blok) mówi, ile wczytał za jednym razem, a readAllBytes() bierze resztę: 6 bajtów. 4 + 6 = 10.', M('', 'InputStream in = new BufferedInputStream(new ByteArrayInputStream(new byte[10]));\nint ile = in.read(new byte[4]);\nSystem.out.println(ile + " " + (ile + in.readAllBytes().length));')),
    12: Q('D', 'Kopia pliku ma 16384 bajty, a oryginał 10000. Jaki to błąd?', ['Brakuje close()', 'Plik otwarto z true', 'Użyto za małej tablicy', 'write(blok) zamiast write(blok, 0, ile)'], '16384 to dwie pełne tablice po 8192. Brak close() dałby kopię za krótką.'),
    13: Q('A', 'Jak zapisać tylko pierwsze 100 bajtów tablicy?', ['out.write(t, 0, 100)', 'out.write(t, 100)', 'out.write(t[100])', 'out.write(100, t)'], 'Trzeci zapisałby jeden bajt, ten o numerze 100.'),
    14: Q('A', 'Co oznacza 5 w out.write(t, 5, 3)?', ['Od którego miejsca tablicy zacząć', 'Ile bajtów zapisać', 'Miejsce w pliku', 'Ostatnie miejsce tablicy'], 'Zapisze bajty o numerach 5, 6 i 7. W pliku trafią tam, gdzie skończył się poprzedni zapis.'),
    15: Q('A', 'Tablica ma 4 bajty. Co zrobi out.write(t, 2, 3)?', ['Rzuci wyjątek', 'Zapisze 2 bajty', 'Zapisze 3 bajty z zerem', 'Nic'], 'Od miejsca 2 są tylko dwa bajty, a prosisz o trzy. Poleci IndexOutOfBoundsException.'),
    16: Q('C', 'Która pętla dobrze kopiuje plik?', ['while (in.read(b) != -1) out.write(b)', 'while ((n = in.read(b)) != 0) out.write(b, 0, n)', 'while ((n = in.read(b)) != -1) out.write(b, 0, n)', 'while ((n = in.read()) != -1) out.write(b, 0, n)'], 'Druga nigdy nie zobaczy końca, bo na końcu jest -1, a nie 0.'),
    17: Q('B', 'Co wypisze:', ['[300]', '[44]', '[1, 44]', '[255]'], 'write(int) zapisuje jeden bajt, więc zostaje 300 − 256 = 44.', M('', 'ByteArrayOutputStream cel = new ByteArrayOutputStream();\ntry (OutputStream out = new BufferedOutputStream(cel)) {\n    out.write(300);\n}\nSystem.out.println(Arrays.toString(cel.toByteArray()));')),
    18: Q('C', 'byte b = in.read(); się nie kompiluje. Co wpisać zamiast byte?', ['char', 'String', 'int', 'boolean'], 'Wynik to liczba od 0 do 255 albo -1, a to nie mieści się w byte.'),
    19: Q('B', 'in.read(t, 10, 5) zwróciło 3. Gdzie są nowe bajty?', ['Na miejscach 0–2', 'Na miejscach 10–12', 'Na miejscach 10–14', 'Na miejscach 3–5'], 'Zaczął od 10 i wpisał tylko 3, bo tyle zostało. Reszta tablicy się nie zmieniła.'),
    20: Q('B', 'Kiedy write(blok) bez liczb jest w porządku?', ['Zawsze', 'Gdy cała tablica to twoje dane', 'Gdy tablica jest duża', 'Nigdy'], 'Na przykład po readAllBytes() lub readNBytes(). One dają tablicę dokładnie na miarę.'),
    21: Q('D', 'Co wypisze:', ['[1, 2, 3]', '[1, 2]', '[1, 2, 3, 0]', '[1, 2, 3, 2]'], 'Druga porcja ma tylko bajt 3, a na drugim miejscu zostało stare 2.', M('', 'InputStream in = new ByteArrayInputStream(new byte[]{1, 2, 3});\nByteArrayOutputStream out = new ByteArrayOutputStream();\nbyte[] blok = new byte[2];\nwhile (in.read(blok) != -1) out.write(blok);\nSystem.out.println(Arrays.toString(out.toByteArray()));')),
    22: Q('B', 'Czemu BufferedReader zepsuje archiwum .zip?', ['Jest za wolny', 'Zamieni bajty na litery i część zgubi', 'Usunie puste wiersze', 'Zmieni nazwę pliku'], 'Bajty bez odpowiadającej litery zmienią się w znak zastępczy.'),
    23: Q('A', 'Musisz skopiować plik i nic więcej. Co jest najprostsze?', ['Files.copy(z, do)', 'Pętla z read() i write()', 'BufferedReader i BufferedWriter', 'Files.readString() i Files.writeString()'], 'Dwa ostatnie sposoby zepsują zdjęcie. Pętla zadziała, ale to więcej kodu.'),
    24: Q('D', 'Gdzie poza plikami przyda się BufferedOutputStream?', ['Przy zmiennych int', 'Przy sortowaniu listy', 'W pętli for bez zapisu', 'Przy wysyłaniu danych przez sieć'], 'Lepiej wysłać jedną paczkę po 8 KB niż 8 tysięcy po bajcie. Pamiętaj o flush(), gdy odbiorca czeka.'),
    25: Q('A', 'Bez bufora plik 100 KB czyta się po bajcie 100 ms. Ile mniej więcej zajmie 1 MB?', ['Sekundę', '100 ms', '10 ms', 'Minutę'], 'Pytań do systemu jest 10 razy więcej, więc i czas rośnie około 10 razy.'),
    26: Q('B', 'Kilka wątków czyta kawałki z jednego BufferedInputStream. Jaki jest kłopot?', ['Strumień się zamknie', 'Każdy dostanie przypadkowy fragment', 'Kod się nie skompiluje', 'Wszystkie dostaną to samo'], 'Strumień ma jedno miejsce odczytu. Daj każdemu wątkowi własny albo czytaj w jednym.'),
    27: Q('D', 'Zamykasz BufferedOutputStream. Co stanie się z FileOutputStream w środku?', ['Zostanie otwarty', 'Zgubi ostatnie bajty', 'Otworzy się od nowa', 'Dostanie resztę bajtów i też się zamknie'], 'Zamykasz tylko nakładkę, tak jak przy BufferedWriter.'),
    28: Q('C', 'Program działa godzinami i chcesz, by bajty trafiały do pliku na bieżąco. Co robić?', ['close() po każdym zapisie', 'Otwierać plik co minutę', 'Co jakiś czas flush()', 'Zwiększyć bufor'], 'Plik pozostaje otwarty. Po close() trzeba by go otwierać od nowa, z true.'),
    29: Q('B', 'Kopiowanie w try ( in; out ) przerwał wyjątek. Co zostanie?', ['Oba pliki otwarte', 'Oba zamknięte, kopia niepełna', 'Kopia usunięta', 'Kopia pełna'], 'Zamykanie działa zawsze, ale niepełny plik musisz usunąć sam.'),
    30: Q('C', 'Umiesz już czytać tekst porcjami przez Reader. Co zmienia się przy bajtach?', ['Koniec oznacza 0', 'Nie trzeba zamykać', 'Tablica jest typu byte[] zamiast char[]', 'read() zwraca tablicę'], 'Reszta działa tak samo: liczba z read(), -1 na końcu i zapis tylko nowych elementów.'),
    31: Q('A', 'Bajty to 1, 2, 3. Wołasz read() dwa razy. Co da trzecie?', ['3', '1', '-1', '2'], 'Strumień idzie tylko do przodu. -1 pojawi się dopiero za czwartym razem.'),
    32: Q('A', 'Zapisujesz out.write(65) i otwierasz plik w Notatniku. Co widać?', ['A', '65', 'Pusty plik', '[65]'], 'W pliku jest jeden bajt, a Notatnik pokazuje go jako literę.'),
    33: Q('C', 'Pusty plik. Co da readAllBytes().length?', ['-1', '1', '0', 'wyjątek'], 'Dostajesz pustą tablicę. -1 daje tylko read().'),
    34: Q('B', 'Plik ma 10 bajtów, tablica 20. Co zwróci read(tablica)?', ['20', '10', '-1', '0'], 'Tyle, ile naprawdę wczytał. Pozostałe 10 miejsc się nie zmieniło.'),
    35: Q('A', 'Otwierasz ten sam plik dwoma strumieniami i czytasz 100 bajtów z pierwszego. Skąd zacznie drugi?', ['Od początku', 'Od bajtu 100', 'Od końca', 'Nie otworzy się'], 'Każdy strumień pamięta własne miejsce.'),
    36: Q('B', 'Chcesz dopisać bajty na końcu pliku. Gdzie wpisać true?', ['new BufferedOutputStream(out, true)', 'new FileOutputStream(plik, true)', 'out.write(bajty, true)', 'out.flush(true)'], 'O tym decyduje klasa, która otwiera plik. Bez true zostałby wyczyszczony.'),
    37: Q('A', 'Files.mismatch(a, b) zwróciło 500. Co wiesz?', ['Pierwsza różnica jest na bajcie 500', 'Pliki różnią się 500 bajtami', 'Pliki są takie same', 'Plik a ma 500 bajtów'], 'Miejsca liczy od zera. Dla takich samych plików zwraca -1.'),
    38: Q('D', 'Co wypisze:', ['200 200', '200 -56', '-56 -56', '-56 200'], 'byte ma zakres od -128 do 127. & 0xFF daje tę samą liczbę w zakresie od 0 do 255.', M('', 'byte b = (byte) 200;\nSystem.out.println(b + " " + (b & 0xFF));')),
    39: Q('D', 'Która para jest najwolniejsza przy dużym pliku?', ['BufferedInputStream i read()', 'FileInputStream i read(byte[8192])', 'Files.copy()', 'FileInputStream i read()'], 'Każdy bajt to osobne pytanie do systemu. Pozostałe biorą po kilka tysięcy naraz.'),
    40: Q('B', 'Co wypisze:', ['[10, 20]', '[20, 30]', '[20]', '[30]'], 'Od miejsca 1, czyli od 20, dwa bajty.', M('', 'ByteArrayOutputStream cel = new ByteArrayOutputStream();\ntry (OutputStream out = new BufferedOutputStream(cel)) {\n    out.write(new byte[]{10, 20, 30, 40}, 1, 2);\n}\nSystem.out.println(Arrays.toString(cel.toByteArray()));')),
    41: Q('D', 'Każdy bajt pliku zmieniasz przez b ^ 90. Jak odzyskać oryginał?', ['Odjąć 90', 'Nie da się', 'Zmienić przez b ^ -90', 'Jeszcze raz zrobić b ^ 90'], 'Dwa takie same ^ znoszą się nawzajem. Nie chroni to jednak tajnych danych, bo kluczy jest tylko 256.'),
    42: Q('A', 'Użytkownik wysyła plik kot.png. Jak sprawdzić, czy to naprawdę PNG?', ['Po pierwszych bajtach', 'Po nazwie', 'Po rozmiarze', 'Po dacie'], 'PNG zaczyna się od 137, 80, 78, 71. Nazwę każdy może zmienić.'),
    43: Q('C', 'Potrzebujesz bajtów od miejsca 1000. Co zrobić ze strumieniem?', ['in.read(1000)', 'in.goTo(1000)', 'in.skipNBytes(1000)', 'in.reset()'], 'Pominie dokładnie tyle albo rzuci wyjątek, gdy pliku nie starczy. Cofnąć się już nie da.'),
    44: Q('D', 'Pobieranie ma zajmować najwyżej 1 MB na sekundę. Co dodać do pętli kopiowania?', ['Większy bufor', 'flush() po każdym bajcie', 'Drugi wątek', 'Krótkie czekanie po każdej porcji'], 'Policz, ile powinna trwać porcja, i poczekaj resztę czasu przez Thread.sleep().'),
    45: Q('B', 'Pakujesz kilka plików w jeden. Po co przed każdym zapisać jego długość?', ['Żeby plik był mniejszy', 'Żeby wiedzieć, gdzie się kończy', 'Żeby posortować pliki', 'Żeby ukryć nazwy'], 'Przy odczycie wczytasz dokładnie tyle bajtów i trafisz na początek następnego.'),
    46: Q('C', 'Czemu nie rozdzielić spakowanych plików po prostu bajtem 0?', ['Zero zajmuje za dużo miejsca', 'Nie da się go zapisać', 'Zero może być w środku pliku', 'read() pomija zera'], 'Czytający pomyślałby, że plik się skończył. Długość nie ma tego kłopotu.'),
    47: Q('C', 'Liczysz, ile razy występuje każdy bajt. Czemu wystarczy int[256]?', ['Plik ma najwyżej 256 bajtów', 'Tyle mieści bufor', 'Bajt ma tylko 256 możliwych wartości', 'Większa tablica się nie skompiluje'], 'Wynik read() to od razu numer w tablicy: liczby[b]++.'),
    48: Q('A', 'Po pobraniu porównujesz sumę kontrolną pliku z podaną na stronie. Są różne. Co robisz?', ['Pobieram plik jeszcze raz', 'Zmieniam nazwę pliku', 'Otwieram go mimo to', 'Dopisuję brakujące bajty'], 'Plik jest uszkodzony albo podmieniony. Pobierz go ponownie z zaufanego miejsca.'),
    49: Q('D', 'Sumujesz bajty pliku i zapisujesz wynik jako sumę kontrolną. Czego nie wykryjesz?', ['Zmiany jednego bajtu', 'Braku ostatniego bajtu o wartości 9', 'Dopisania bajtu 5', 'Zamiany dwóch bajtów miejscami'], 'Suma będzie taka sama. CRC32 zwraca uwagę także na kolejność.'),
    50: Q('C', 'Czym jest suma kontrolna?', ['Rozmiarem pliku', 'Kopią pliku', 'Krótką liczbą wyliczoną z jego bajtów', 'Liczbą zer w pliku'], 'Po zmianie choć jednego bajtu zwykle wychodzi inna. Pliku z niej nie odtworzysz.'),
    51: Q('B', 'Czy BufferedInputStream można nałożyć na ByteArrayInputStream?', ['Nie, tylko na plik', 'Tak, na każdy InputStream', 'Tak, ale bez read()', 'Nie, bo to dane w pamięci'], 'Przydaje się w testach. Szybciej nie będzie, bo dane i tak są w pamięci.'),
    52: Q('D', 'new BufferedOutputStream(out, 65536). Co zmienia liczba?', ['Limit rozmiaru pliku', 'Liczbę wątków', 'Miejsce zapisu', 'Rozmiar bufora'], 'Bez niej bufor ma 8192 bajty i zwykle to wystarcza.'),
    53: Q('A', 'Chcesz zapisać do pliku liczbę int, a nie bajt. Co nałożyć na strumień?', ['DataOutputStream', 'BufferedWriter', 'FileWriter', 'PrintStream'], 'Ma metody writeInt(), writeDouble() i inne. To temat następnej lekcji.'),
    54: Q('D', 'Potrzebujesz bufora i writeInt(). Która kolejność jest dobra?', ['new BufferedOutputStream(new DataOutputStream(plik))', 'new FileOutputStream(new DataOutputStream(plik))', 'new DataOutputStream(plik)', 'new DataOutputStream(new BufferedOutputStream(new FileOutputStream(plik)))'], 'Na zewnątrz jest klasa z metodami, których używasz. Pod nią bufor, a w środku plik.'),
    55: Q('A', 'new FileOutputStream(new BufferedOutputStream(...)) się nie kompiluje. Czemu?', ['FileOutputStream chce pliku, a nie strumienia', 'Bufor musi być większy', 'Brakuje flush()', 'Są dwa słowa new'], 'To on jest końcem łańcucha i pisze na dysk, więc stoi zawsze w środku.'),
    56: Q('B', 'read() i write() mogą się nie udać. Czego wymaga kompilator?', ['Sprawdzenia rozmiaru pliku', 'Obsługi IOException', 'Wywołania flush()', 'Bloku if'], 'Złap wyjątek albo dopisz throws IOException, by zajął się nim ktoś wyżej.'),
    57: Q('C', 'Ile bajtów zajmie w pliku liczba int, zapisana w całości?', ['1', '2', '4', 'Tyle, ile ma cyfr'], 'Zawsze 4, także dla 7. Jako tekst „7” zajęłoby 1 bajt, a „1000000” 7 bajtów.'),
    58: Q('C', 'Po co przed zapisem int robi się v >>> 24, v >>> 16, v >>> 8 i v?', ['Żeby zaszyfrować liczbę', 'Żeby ją zaokrąglić', 'Żeby zapisać ją po jednym bajcie', 'Żeby zamienić ją na tekst'], 'Każde przesunięcie podstawia pod write() następną ćwiartkę liczby. writeInt() robi to samo.'),
    59: Q('A', 'in.skip(1000) zwróciło 300. Co się stało?', ['Pominięto tylko 300 bajtów', 'Pominięto 1000 bajtów', 'Poleci wyjątek', 'Cofnięto o 300'], 'skip() może pominąć mniej, niż prosisz. skipNBytes() pilnuje całej liczby.'),
    60: Q('C', 'Masz plik i nie wiesz, czy to tekst. Które klasy go nie zepsują?', ['FileReader i FileWriter', 'BufferedReader i BufferedWriter', 'BufferedInputStream i BufferedOutputStream', 'Scanner i PrintWriter'], 'Nie zamieniają bajtów na litery, więc działają dla każdego pliku.'),
    61: Q('B', 'Czy sam FileInputStream ma w Javie bufor?', ['Tak, 8 KB', 'Nie, każde read() pyta system', 'Tak, na cały plik', 'Tak, ale tylko na Windows'], 'System może trzymać plik w pamięci, ale już samo pytanie go kosztuje czas.'),
    62: Q('D', 'Zmierzyłeś kopiowanie jeden raz i wyszło 40 ms. Co z tym zrobić?', ['Uznać za pewny wynik', 'Podzielić przez 2', 'Zmierzyć na mniejszym pliku', 'Powtórzyć kilka razy i porównać'], 'Pierwszy raz bywa wolniejszy: Java się rozgrzewa, a pliku nie ma jeszcze w pamięci systemu.'),
    63: Q('A', 'Kopiujesz bajtami plik tekstowy w dziwnym kodowaniu. Co z literami?', ['Będą takie jak w oryginale', 'Zamienią się w znaki zapytania', 'Znikną polskie', 'Zmienią się na UTF-8'], 'Bajty przechodzą bez zmian, więc kodowanie też.'),
    64: Q('D', 'DataOutputStream ma writeInt(). Po co wiedzieć, jak liczba wygląda w bajtach?', ['Żeby pisać szybciej na klawiaturze', 'Bo writeInt() nie działa', 'Żeby używać FileWriter', 'Żeby czytać pliki z innych programów'], 'Inny program może zapisać bajty w odwrotnej kolejności. Bez tej wiedzy odczytasz złą liczbę.'),
    65: Q('C', 'Przyspieszyłeś kopiowanie. Co sprawdzić, zanim się ucieszysz?', ['Czy kod jest krótszy', 'Czy nazwy są po angielsku', 'Czy kopia jest taka sama', 'Czy bufor jest parzysty'], 'Files.mismatch(z, do) powinno dać -1. Szybka, ale zepsuta kopia nic nie jest warta.'),
    66: Q('A', 'Prąd zgasł, zanim program wywołał close(). Czego może brakować w pliku?', ['Ostatnich bajtów', 'Pierwszych bajtów', 'Co drugiego bajtu', 'Niczego'], 'Zostały w buforze, czyli w pamięci, a ta znika bez prądu.'),
    67: Q('D', 'Zapisujesz bez bufora, po jednym bajcie. Co na tym zyskujesz?', ['Szybszy program', 'Mniejszy plik', 'Pewność, że dysk się nie zepsuje', 'Bajty nie czekają w pamięci programu'], 'Płacisz za to dużą powolnością. Zwykle lepszy jest bufor i flush() w ważnych chwilach.'),
    68: Q('C', 'Zapisujesz ważne dane przez godzinę. Jak ograniczyć straty po awarii?', ['Zwiększyć bufor do 1 GB', 'Zapisać wszystko na końcu', 'Robić flush() co pewną porcję', 'Nie zamykać pliku'], 'Stracisz wtedy najwyżej to, co zapisano od ostatniego flush().'),
    69: Q('B', 'Otwierasz nieznany plik .bin w edytorze i widzisz krzaki. Co to znaczy?', ['Plik jest zepsuty', 'To bajty, a nie tekst', 'Brakuje polskich liter', 'Plik jest pusty'], 'Znaczenie bajtów zna program, który je zapisał. Edytor próbuje zrobić z nich litery.'),
    70: Q('B', 'Kelner zbiera zamówienia z całego stolika, zanim pójdzie do kuchni. Co to przypomina?', ['Wyjątek', 'Bufor', 'Kodowanie', 'Sumę kontrolną'], 'Mniej chodzenia przy tej samej pracy. Tak samo działa zapis porcjami.'),
    71: Q('B', 'Dwa BufferedOutputStream piszą do tego samego pliku. Czego się spodziewać?', ['Plik będzie dwa razy dłuższy', 'Bajty jednego zamażą bajty drugiego', 'Drugi poczeka', 'Java zgłosi błąd kompilacji'], 'Każdy ma własny bufor i własne miejsce w pliku. Zapisuj przez jeden.'),
    72: Q('C', 'Plik ma 3 bajty i bierzesz go raz przez readAllBytes(). Co da bufor?', ['Ogromne przyspieszenie', 'Zepsuje dane', 'Praktycznie nic', 'Wyjątek'], 'To i tak jedna porcja. Bufor pomaga, gdy odczytów jest wiele.'),
    73: Q('B', 'Kiedy read(tablica) zwraca 0?', ['Na końcu pliku', 'Gdy tablica ma długość 0', 'Gdy bajt ma wartość 0', 'Gdy plik jest pusty'], 'Nie ma gdzie wpisać bajtów. Pętla z warunkiem != -1 kręciłaby się wtedy bez końca.'),
    74: Q('D', 'Drugi FileOutputStream otwiera plik, do którego pierwszy właśnie pisze. Co się stanie z treścią?', ['Nic, Java pilnuje kolejności', 'Oba dopiszą na końcu', 'Drugi dostanie kopię', 'Otwarcie bez true ją wyczyści'], 'Pierwszy pisze dalej od swojego miejsca i w pliku robi się bałagan.'),
    75: Q('A', 'Skąd dowiesz się, że close() się nie udało?', ['Z wyjątku IOException', 'Z wyniku false', 'Z wyniku -1', 'Nie da się'], 'Nie zwraca nic. Wyjątku nie pomijaj, bo mogły zginąć ostatnie bajty.'),
    76: Q('A', 'Co wypisze:', ['1 -1', '1 2', '1 1', '1 3'], 'Bufor zabrał wszystkie bajty, więc środkowy strumień jest już pusty. Czytaj tylko przez nakładkę.', M('', 'InputStream srodek = new ByteArrayInputStream(new byte[]{1, 2, 3});\nInputStream in = new BufferedInputStream(srodek);\nSystem.out.println(in.read() + " " + srodek.read());')),
    77: Q('C', 'Czytasz z sieci do tablicy 1000 bajtów i dostajesz 300. Plik jest dłuższy. Czemu?', ['Tablica jest zepsuta', 'To już koniec danych', 'Tyle bajtów zdążyło przyjść', 'Bufor ma limit 300'], 'read() oddaje to, co już jest. Czytaj w pętli aż do -1.'),
    78: Q('C', 'Potrzebujesz dokładnie 16 bajtów nagłówka. Co wywołać?', ['read(new byte[16])', 'read() i razy 16', 'readNBytes(16)', 'available()'], 'Czeka, aż zbierze wszystkie. Krótszą tablicę dostaniesz tylko wtedy, gdy dane się skończą.'),
    79: Q('B', 'Jak najkrócej sprawdzić, czy dwa pliki są takie same?', ['plik1 == plik2', 'Files.mismatch(p1, p2) == -1', 'p1.equals(p2)', 'Porównać nazwy'], 'p1.equals(p2) porównuje same ścieżki, a nie treść.'),
    80: Q('D', 'Kopia ma tyle samo bajtów co oryginał. Czy to wystarczy?', ['Tak, rozmiar mówi wszystko', 'Tak, przy małych plikach', 'Tak, jeśli nazwa jest taka sama', 'Nie, bajty mogą być inne'], 'Porównaj treść albo sumy kontrolne. Rozmiar wykryje tylko część błędów.'),
    81: Q('C', 'Metoda ma parametr OutputStream. Co jej podasz, żeby pisała z buforem?', ['BufferedWriter', 'BufferedInputStream', 'BufferedOutputStream', 'Trzeba zmienić metodę'], 'To też OutputStream, więc metoda nie zauważy różnicy.'),
    82: Q('C', 'Masz tablicę 64 KB i czytasz nią przez sam FileInputStream. Czy dołożyć BufferedInputStream?', ['Tak, będzie 100 razy szybciej', 'Tak, inaczej zgubisz bajty', 'Nie trzeba, tablica już jest buforem', 'Nie wolno, poleci wyjątek'], 'Nakładka pomaga przy małych odczytach. Tu już bierzesz duże porcje.'),
    83: Q('D', 'new Random(42) w teście. Czemu z liczbą?', ['42 bajty to dużo', 'Liczby są bardziej losowe', 'Bez liczby się nie skompiluje', 'Za każdym razem wychodzą te same bajty'], 'Gdy test się nie uda, możesz go powtórzyć na tych samych danych.'),
    84: Q('C', 'Kod kopiuje poprawnie plik 8192 bajtów. Jaki plik jeszcze sprawdzić?', ['Drugi taki sam', 'Z krótszą nazwą', 'Pusty i 8193 bajty', 'Żaden'], 'Błąd z ostatnią porcją wychodzi dopiero, gdy rozmiar nie jest wielokrotnością tablicy.'),
    85: Q('C', 'Test zakłada, że read(tablica) zawsze ją napełni, i działa na pliku. Gdzie się zepsuje?', ['Na mniejszym monitorze', 'Na Linuksie', 'Przy danych z sieci', 'Przy krótkiej nazwie'], 'Tam porcje przychodzą nierówno. Używaj zwróconej liczby albo readNBytes().'),
    86: Q('B', 'Masz kilka milionów bajtów w List<Byte>. Co byłoby lżejsze?', ['LinkedList<Byte>', 'byte[]', 'List<Integer>', 'String'], 'W tablicy bajt zajmuje 1 bajt. Lista trzyma do każdego jeszcze kilkubajtowy odsyłacz.'),
    87: Q('D', 'Rozpakowujesz archiwum, a w nim plik o nazwie ../../haslo.txt. Co zrobić?', ['Zapisać go pod tą nazwą', 'Zmienić ../ na spacje', 'Usunąć archiwum po zapisaniu', 'Odrzucić, bo wychodzi poza katalog'], 'Ktoś mógłby nadpisać cudzy plik. Sprawdź target.normalize().startsWith(katalog).'),
    88: Q('A', 'Pakujesz trzy pliki w jeden, zapisując tylko długości i treść. Czy wynik będzie mniejszy?', ['Nie, trochę większy', 'Tak, o połowę', 'Tak, trzy razy', 'Będzie miał 0 bajtów'], 'Doszły długości i nazwy, a nic nie ścieśniono. Zmniejszaniem zajmuje się kompresja, np. w ZIP.'),
    89: Q('D', 'ObjectOutputStream, ZipOutputStream, DataOutputStream. Co je łączy?', ['Zapisują tylko tekst', 'Same otwierają plik', 'Nie trzeba ich zamykać', 'Nakłada się je na inny OutputStream'], 'Każda dokłada coś swojego. Pod spodem może być plik, sieć albo tablica w pamięci.'),
    90: Q('A', 'Użytkownik ogląda film, a program czyta plik 4 GB. Czego nie robić?', ['readAllBytes()', 'read(blok) w pętli', 'Zamykać pliku na końcu', 'Używać bufora'], 'Taka tablica w ogóle się nie zmieści, bo ma limit około 2 miliardów bajtów.'),
    91: Q('C', 'Czytasz po bajcie plik 20 000 bajtów z buforem. Ile razy strumień zapyta system?', ['20 000', '1', 'Około 4', '8192'], 'Trzy porcje po najwyżej 8192 bajty i jedno pytanie, które da odpowiedź „koniec”.'),
    92: Q('D', 'Na co zawsze patrzeć po read(tablica)?', ['Na ostatni element tablicy', 'Na długość tablicy', 'Na rozmiar pliku', 'Na zwróconą liczbę'], 'Mówi, ile bajtów jest nowych i czy to już koniec.'),
    93: Q('C', 'Jak otworzyć plik do zapisu bajtów z buforem?', ['new BufferedOutputStream(plik)', 'new BufferedWriter(plik)', 'new BufferedOutputStream(new FileOutputStream(plik))', 'new FileOutputStream(new BufferedOutputStream())'], 'Samego pliku BufferedOutputStream nie przyjmie.'),
    94: Q('B', 'Czego nie ma BufferedInputStream, a ma BufferedReader?', ['read()', 'readLine()', 'close()', 'Bufora'], 'Wiersz to pojęcie z tekstu. W zdjęciu bajt 10 nie oznacza nowego wiersza.'),
    95: Q('B', 'Kolega kopiuje bajt po bajcie przez FileInputStream i FileOutputStream. Najmniejsza zmiana, która dużo da?', ['Dodać flush() w pętli', 'Owinąć oba w Buffered...', 'Zmienić int na byte', 'Dodać drugi plik'], 'Pętla zostaje bez zmian. flush() w pętli zabrałby cały zysk.'),
    96: Q('D', 'Zapisałeś liczbę 1000 jako tekst „1000” i jako int. Ile bajtów zajmie każda wersja?', ['4 i 2', '1 i 4', '1000 i 4', '4 i 4'], 'Tu wyszło równo. Dla „7” tekst zajmie 1 bajt, a int dalej 4.'),
    97: Q('A', 'Test kopiowania używa samych zer. Jaki błąd może przeoczyć?', ['Zapisanie starych bajtów', 'Brak pliku', 'Zbyt krótką kopię', 'Wyjątek'], 'Stare zero wygląda jak nowe. Weź losowe bajty i porównaj też rozmiar.'),
    98: Q('D', 'Arrays.equals(a, b) i a == b dla dwóch tablic z tą samą treścią. Co wyjdzie?', ['true i true', 'false i false', 'false i true', 'true i false'], '== pyta, czy to ta sama tablica. Do porównania treści jest Arrays.equals().'),
    99: Q('B', 'Serwer odsyła plik przeglądarce. Czym jest ta odpowiedź dla programu?', ['Obiektem File', 'Strumieniem bajtów do zapisu', 'Listą wierszy', 'Mapą'], 'Kopiujesz do niego plik tą samą pętlą albo przez transferTo().'),
    100: Q('C', 'Masz podzielić zadania: log, zdjęcie, kopia całego pliku. Co do czego?', ['BufferedInputStream do wszystkiego', 'BufferedReader do wszystkiego', 'BufferedReader, BufferedInputStream, Files.copy()', 'Files.copy(), BufferedReader, FileReader'], 'Log to wiersze tekstu, zdjęcie to bajty, a do samej kopii jest gotowa metoda.'),
  },
  grafiki: [
    { plik: 'q-porcje', pytania: [12, 16, 20, 21, 34, 92], svg: ['warstwy', { title: 'Oryginał: 1, 2, 3. Tablica na 2 bajty',
      alt: 'Zapis całej tablicy daje 1 2 3 2, zapis z liczbą z read daje 1 2 3.',
      rows: [{ name: 'write(blok)', desc: 'na końcu zapisuje też stare 2', tag: '1 2 3 2', tone: 'no' }, { name: 'write(blok, 0, ile)', desc: 'na końcu tylko jeden bajt', tag: '1 2 3', tone: 'ok' }], note: 'ile to liczba, którą zwróciło read(blok).' }] },
    { plik: 'q-szybkosc', pytania: [10, 39, 61, 72, 82, 91, 95], svg: ['warstwy', { title: 'Ile pytań do systemu dla 20 000 bajtów?',
      alt: 'FileInputStream i read 20001, z buforem 4, FileInputStream i tablica 8192 też 4.',
      rows: [{ name: 'read() bez bufora', desc: 'FileInputStream', tag: '20 001', tone: 'no' }, { name: 'read() z buforem', desc: 'BufferedInputStream', tag: '4', tone: 'ok' }, { name: 'read(byte[8192])', desc: 'FileInputStream i własna tablica', tag: '4', tone: 'ok' }], note: 'Własna duża tablica działa jak bufor.' }] },
    { plik: 'q-kolejnosc', pytania: [6, 53, 54, 55, 93], svg: ['przeplyw', { title: 'Droga liczby do pliku',
      alt: 'DataOutputStream zamienia liczbę na 4 bajty, BufferedOutputStream je zbiera, FileOutputStream zapisuje.',
      steps: [{ code: 'DataOutputStream', lines: ['writeInt(7)', 'daje 4 bajty'], tone: 'ok' }, { code: 'BufferedOutput...', lines: ['zbiera', '8192 bajty'], tone: 'host' }, { code: 'FileOutput...', lines: ['zapisuje', 'do pliku'], tone: 'net' }],
      note: 'W kodzie pierwszy z lewej stoi na zewnątrz, a plik w środku.' }] },
    { plik: 'q-bajt', pytania: [17, 18, 38], svg: ['warstwy', { title: 'Ten sam bajt na dwa sposoby',
      alt: 'Bajt 200 w zmiennej byte to -56, z read lub po & 0xFF to 200. write(300) zostawia 44.',
      rows: [{ name: 'byte b', desc: 'zakres od -128 do 127', tag: '-56', tone: 'host' }, { name: 'b & 0xFF', desc: 'zakres od 0 do 255', tag: '200', tone: 'ok' }, { name: 'in.read()', desc: 'zakres od 0 do 255', tag: '200', tone: 'ok' }, { name: 'write(300)', desc: 'zostaje 300 - 256', tag: '44', tone: 'no' }], note: 'Trzy pierwsze wiersze opisują bajt 200.' }] },
    { plik: 'q-poczatek', pytania: [42, 69], svg: ['warstwy', { title: 'Pierwsze bajty pliku',
      alt: 'PNG zaczyna się od 137 80 78 71, ZIP od 80 75, tekst nie ma stałego początku.',
      rows: [{ name: 'PNG', desc: '137 80 78 71', tag: '. P N G', tone: 'ok' }, { name: 'ZIP', desc: '80 75', tag: 'P K', tone: 'net' }, { name: 'zwykły tekst', desc: 'dowolne litery', tag: 'brak znaku', tone: 'brak' }], note: 'Rozszerzenie można zmienić, a początek pliku zostaje.' }] },
    { plik: 'q-dlugosc', pytania: [45, 46, 78, 88], svg: ['przeplyw', { title: 'Dwa pliki w jednym: „kot” i „ala ma”',
      alt: 'Najpierw długość 3, potem trzy bajty kot, potem długość 6 i sześć bajtów ala ma.',
      steps: [{ code: '3', lines: ['długość', '4 bajty'], tone: 'host' }, { code: 'kot', lines: ['treść', '3 bajty'], tone: 'ok' }, { code: '6', lines: ['długość', '4 bajty'], tone: 'host' }, { code: 'ala ma', lines: ['treść', '6 bajtów'], tone: 'ok' }],
      note: 'Razem 17 bajtów: 9 bajtów treści i 8 bajtów długości.' }] },
    { plik: 'q-strata', pytania: [27, 28, 66, 67, 68], svg: ['warstwy', { title: 'Zapisano 100 bajtów i zgasł prąd',
      alt: 'Bez flush bajty były w buforze i zginęły. Po flush są w pliku. Po close też.',
      rows: [{ name: 'tylko write()', desc: 'czekały w pamięci programu', tag: 'zginęły', tone: 'no' }, { name: 'write() i flush()', desc: 'oddane systemowi, plik otwarty', tag: 'raczej są', tone: 'host' }, { name: 'write() i close()', desc: 'oddane systemowi, plik zamknięty', tag: 'raczej są', tone: 'ok' }], note: 'System też chwilę zwleka z zapisem na dysk, stąd „raczej”.' }] },
  ],
};
function UTF() { return 'nio.charset.StandardCharsets'; }
