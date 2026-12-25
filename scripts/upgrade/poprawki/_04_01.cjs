// 04/01 Wprowadzenie do wejścia i wyjścia
const M = (klasy, main) => 'import java.io.*;\nimport java.nio.charset.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const UTF = 'nio.charset.StandardCharsets';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zmienne znikają, gdy program się kończy. Żeby coś zapisać na dłużej albo wysłać dalej, potrzebujesz plików, sieci lub konsoli. Tę wymianę danych nazywa się I/O, od „input/output”, czyli wejście i wyjście. Poznasz tu podstawy, a konkretne klasy przyjdą w następnych lekcjach.' },
    { naglowek: 'Czym jest strumień I/O — i czym NIE jest', nowyNaglowek: 'Czym jest strumień', tekst: 'Strumień przenosi dane kawałek po kawałku i tylko w jedną stronę: albo czytasz, albo piszesz. Po pracy trzeba go zamknąć metodą `close()`, bo system pozwala mieć otwartych tylko tyle plików naraz.\n\nTo coś innego niż `stream()` z list. Tamten przetwarza elementy kolekcji, a ten przenosi dane z pliku lub sieci.' },
    { naglowek: 'Strumień jako rura wodociągowa w jedną stronę', nowyNaglowek: 'Rura w jedną stronę', tekst: 'Strumień jest jak rura. Jedną woda wpływa do domu, inną wypływa. Płynie po kolei, więc nie weźmiesz od razu ostatniego litra. A gdy skończysz, zakręcasz kran.' },
    { naglowek: 'Dwie równoległe hierarchie: bajty i znaki', nowyNaglowek: 'Bajty i znaki: dwie rodziny klas', tekst: 'Najpierw zapytaj, co jest w środku: zwykły tekst czy coś innego.', kod: `             czytanie       pisanie         do czego
bajty        InputStream    OutputStream    zdjęcia, .zip, muzyka
znaki        Reader         Writer          .txt, .csv, .json

z bajtów na znaki:  InputStreamReader
ze znaków na bajty: OutputStreamWriter`, grafika: { plik: 'rodziny', svg: ['przeplyw', {
      title: 'Czytanie tekstu z pliku',
      alt: 'W pliku są bajty. InputStream je czyta, InputStreamReader zamienia na znaki, program dostaje tekst.',
      steps: [{ code: 'plik', lines: ['bajty', '197 188'], tone: 'net' }, { code: 'InputStream', lines: ['podaje bajty', '197 188'], tone: 'net' }, { code: 'Reader', lines: ['składa znak', 'według UTF-8'], tone: 'host' }, { code: '"ż"', lines: ['tekst', 'w programie'], tone: 'ok' }],
      note: 'Przy zdjęciu kończysz na InputStream, bo nie ma czego składać w znaki.' }] } },
    { naglowek: 'Najprostszy odczyt: pojedynczy znak/bajt', nowyNaglowek: 'Czytanie po jednym znaku', tekst: '`read()` oddaje jeden znak jako liczbę `int`. Gdy nic już nie ma, oddaje `-1`. Dlatego wynik zapisujesz w `int`, a na `char` zamieniasz dopiero potem.', kod: `try (Reader reader = new StringReader("abc")) {
    int znak;
    while ((znak = reader.read()) != -1) {
        System.out.print((char) znak); // abc
    }
}` },
    { naglowek: 'Praktyczny przypadek: most między bajtami a znakami', nowyNaglowek: 'Praktyka: z bajtów na tekst', tekst: 'Z sieci lub pliku przychodzą bajty. `InputStreamReader` zamienia je na znaki według kodowania, które podasz.', kod: `byte[] bajty = "Łódź".getBytes(StandardCharsets.UTF_8);
System.out.println(bajty.length); // 7, choć litery są 4

try (Reader reader = new InputStreamReader(
        new ByteArrayInputStream(bajty), StandardCharsets.UTF_8)) {
    int znak;
    while ((znak = reader.read()) != -1) {
        System.out.print((char) znak); // Łódź
    }
}` },
    { naglowek: 'Dlaczego istnieją dwie równoległe hierarchie — krótka historia', nowyNaglowek: 'Skąd dwie rodziny', tekst: '1. Pierwsza Java miała tylko strumienie bajtów.\n2. Kto czytał tekst, musiał sam składać bajty w litery. Łatwo było zepsuć polskie znaki.\n3. W Javie 1.1 dodano `Reader` i `Writer`, które robią to za ciebie.\n4. Bajty zostały do zdjęć, archiwów i wszystkiego, co nie jest tekstem.' },
    { naglowek: 'Tekst to bajty + kodowanie', nowyNaglowek: 'Kodowanie, czyli która liczba to która litera', tekst: 'W pliku są tylko liczby od 0 do 255. Kodowanie mówi, jak zamienić je na litery. Najczęstsze to UTF-8: zwykła litera zajmuje w nim 1 bajt, polska 2, a emoji 4.\n\nKto zapisze w jednym kodowaniu, a przeczyta w innym, zobaczy „krzaki”.', grafika: { plik: 'krzaki', svg: ['warstwy', {
      title: 'Bajty 195 179, czyli „ó” zapisane w UTF-8',
      alt: 'Odczytane jako UTF-8 dają jedną literę ó. Odczytane jako ISO-8859-1 dają dwa znaki Ã i ³.',
      rows: [{ name: 'UTF-8', desc: 'dwa bajty to jedna litera', tag: 'ó', tone: 'ok' }, { name: 'ISO-8859-1', desc: 'każdy bajt to osobny znak', tag: 'Ã³', tone: 'no' }],
      note: 'Bajty są dobre. Złe jest tylko ich odczytanie.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Ustawienia, listy i raporty w plikach tekstowych.\n- Zdjęcia i dokumenty wysyłane przez użytkowników.\n- Dane z internetu, które zawsze przychodzą jako bajty.\n- Testy: zamiast pliku podstawiasz `StringReader` albo `ByteArrayInputStream`.' },
    { naglowek: 'Pułapka: czytanie pliku binarnego przez Reader', nowyNaglowek: 'Pułapka: zdjęcie przez Reader', tekst: '`Reader` na siłę zamienia bajty na znaki. Gdy jakiegoś układu nie zna, wstawia znak zastępczy `�`. Oryginalne bajty przepadają, więc po zapisaniu zdjęcie się nie otworzy.' },
    { naglowek: 'Odczyt pliku binarnego przez Reader', nowyNaglowek: 'Kopiowanie zdjęcia przez Reader', tekst: 'Program się nie zatrzyma i nie pokaże błędu, ale kopia będzie zepsuta.', kod: `try (Reader in = new FileReader("kot.png");
     Writer out = new FileWriter("kopia.png")) {
    in.transferTo(out); // bajty przeszły przez znaki i część przepadła
}` },
    { naglowek: 'Naprawa: InputStream dla danych binarnych', nowyNaglowek: 'Naprawa: strumienie bajtów', tekst: 'Bajty przechodzą bez żadnej zamiany. Tak skopiujesz każdy plik, także tekstowy.', kod: `try (InputStream in = new FileInputStream("kot.png");
     OutputStream out = new FileOutputStream("kopia.png")) {
    in.transferTo(out); // kopia bajt w bajt
}` },
    { naglowek: 'Kiedy InputStream/OutputStream, kiedy Reader/Writer', nowyNaglowek: 'Co wybrać', tekst: '- Chcesz czytać litery i wiersze: `Reader` i `Writer`.\n- To zdjęcie, archiwum, muzyka albo nie wiesz, co: `InputStream` i `OutputStream`.\n- Tylko kopiujesz plik: bajty, nawet jeśli to tekst.\n- Zawsze podawaj kodowanie, najlepiej `StandardCharsets.UTF_8`.' },
    { naglowek: 'Katalog metod: bazowe klasy InputStream/OutputStream/Reader/Writer', nowyNaglowek: 'Najważniejsze metody', tekst: 'Czytanie, `InputStream` i `Reader`:\n- `read()`: jeden bajt lub znak, a na końcu `-1`,\n- `read(tablica)`: kilka naraz, zwraca, ile się udało, a na końcu `-1`,\n- `readAllBytes()`: wszystko naraz, tylko `InputStream`,\n- `transferTo(cel)`: przelewa wszystko do celu.\n\nPisanie, `OutputStream` i `Writer`:\n- `write(liczba)`: jeden bajt lub znak,\n- `write(tablica)`: cała tablica,\n- `write(tekst)`: napis, tylko `Writer`,\n- `flush()`: wyślij teraz to, co jeszcze czeka.\n\n`close()` zamyka każdy z nich. W pamięci, bez pliku, działają `ByteArrayInputStream`, `ByteArrayOutputStream`, `StringReader` i `StringWriter`.', kod: `ByteArrayOutputStream bajty = new ByteArrayOutputStream();
bajty.write(65);           // bajt 65 to litera A
System.out.println(bajty); // A

StringWriter znaki = new StringWriter();
znaki.write("Witaj");
znaki.write('!');
System.out.println(znaki); // Witaj!

InputStream in = new ByteArrayInputStream(new byte[]{1, 2, 3});
System.out.println(in.readAllBytes().length); // 3` },
    { naglowek: 'Podsumowanie', tekst: 'Strumień przenosi dane w jedną stronę i trzeba go zamknąć. Do tekstu służą `Reader` i `Writer`, do całej reszty `InputStream` i `OutputStream`. `read()` oddaje `-1`, gdy dane się skończyły. Przy tekście zawsze podawaj kodowanie, bo inaczej polskie litery mogą się zepsuć.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Dla tekstu „Zażółć gęślą jaźń” wypisz liczbę znaków i liczbę bajtów w UTF-8. O ile się różnią i dlaczego?', hint: 'getBytes(StandardCharsets.UTF_8).length. Każda polska litera to 2 bajty.', solution: imp(UTF) + `public static void main(String[] args) {
    String text = "Zażółć gęślą jaźń";
    int chars = text.length();
    int bytes = text.getBytes(StandardCharsets.UTF_8).length;
    System.out.println(chars + " " + bytes);  // 17 26
    System.out.println(bytes - chars);        // 9, bo jest 9 polskich liter
}` },
    2: { prompt: 'Tekst „żółw” zamień na bajty w UTF-8 i w ISO-8859-1. Wypisz liczbę bajtów, a potem zamień je z powrotem na tekst. Co się stało z literami?', hint: 'ISO-8859-1 nie zna „ż” ani „ł”. Wstawia zamiast nich znak zapytania.', solution: imp(UTF) + `public static void main(String[] args) {
    String text = "żółw";
    byte[] utf = text.getBytes(StandardCharsets.UTF_8);
    byte[] iso = text.getBytes(StandardCharsets.ISO_8859_1);
    System.out.println(utf.length + " " + new String(utf, StandardCharsets.UTF_8));      // 7 żółw
    System.out.println(iso.length + " " + new String(iso, StandardCharsets.ISO_8859_1)); // 4 ?ó?w
}` },
    3: { prompt: 'Do ByteArrayOutputStream zapisz bajty 65, 66, 67. Wypisz je jako tekst i jako tablicę.', hint: 'toString() daje tekst, toByteArray() tablicę.', solution: imp('io.ByteArrayOutputStream', 'util.Arrays') + `public static void main(String[] args) {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    out.write(65);
    out.write(66);
    out.write(67);
    System.out.println(out);                                // ABC
    System.out.println(Arrays.toString(out.toByteArray())); // [65, 66, 67]
}` },
    4: { prompt: 'Do StringWriter zapisz znaki X i Y, a potem napis " - koniec". Wypisz wynik. Co da write(65)?', hint: 'Liczba w write() to numer znaku, a 65 to A.', solution: imp('io.StringWriter') + `public static void main(String[] args) {
    StringWriter writer = new StringWriter();
    writer.write('X');
    writer.write('Y');
    writer.write(" - koniec");
    System.out.println(writer); // XY - koniec
    writer.write(65);
    System.out.println(writer); // XY - koniecA
}` },
    5: { prompt: 'Przeczytaj „Hello World” ze StringReader znak po znaku i złóż z powrotem w napis. Policz też wywołania read().', hint: 'Ostatnie read() zwraca -1, więc wywołań jest o jedno więcej niż znaków.', solution: imp('io.IOException', 'io.StringReader') + `public static void main(String[] args) throws IOException {
    StringBuilder text = new StringBuilder();
    int calls = 0;
    try (StringReader reader = new StringReader("Hello World")) {
        int c;
        do {
            c = reader.read();
            calls++;
            if (c != -1) text.append((char) c);
        } while (c != -1);
    }
    System.out.println(text);  // Hello World
    System.out.println(calls); // 12, znaków jest 11
}` },
    6: { prompt: 'Z tablicy bajtów 72, 101, 108, 108, 111 zrób ByteArrayInputStream. Wypisz każdy bajt jako liczbę i jako znak.', hint: 'Pętla while ((b = in.read()) != -1).', solution: imp('io.ByteArrayInputStream') + `public static void main(String[] args) {
    ByteArrayInputStream in = new ByteArrayInputStream(new byte[]{72, 101, 108, 108, 111});
    int b;
    while ((b = in.read()) != -1) {
        System.out.println(b + " " + (char) b); // 72 H, 101 e, 108 l, 108 l, 111 o
    }
}` },
    7: { prompt: 'Tekst „Łódź, Kraków” zamień na bajty UTF-8 i odczytaj przez InputStreamReader. Sprawdź, czy wynik jest taki sam.', hint: 'Do obu kroków podaj to samo kodowanie.', solution: imp('io.ByteArrayInputStream', 'io.IOException', 'io.InputStreamReader', 'io.Reader', 'io.StringWriter', UTF) + `public static void main(String[] args) throws IOException {
    String original = "Łódź, Kraków";
    byte[] bytes = original.getBytes(StandardCharsets.UTF_8);
    StringWriter result = new StringWriter();
    try (Reader reader = new InputStreamReader(new ByteArrayInputStream(bytes), StandardCharsets.UTF_8)) {
        reader.transferTo(result);
    }
    System.out.println(result);                             // Łódź, Kraków
    System.out.println(original.equals(result.toString())); // true
}` },
    8: { prompt: 'Bajty tekstu „góra” w UTF-8 odczytaj dwa razy przez InputStreamReader: jako UTF-8 i jako ISO-8859-1. Porównaj wyniki i ich długości.', hint: 'Strumień po przeczytaniu jest pusty, więc do drugiego odczytu utwórz nowy.', solution: imp('io.ByteArrayInputStream', 'io.IOException', 'io.InputStreamReader', 'io.Reader', 'io.StringWriter', 'nio.charset.Charset', UTF) + `static String read(byte[] bytes, Charset charset) throws IOException {
    StringWriter result = new StringWriter();
    try (Reader reader = new InputStreamReader(new ByteArrayInputStream(bytes), charset)) {
        reader.transferTo(result);
    }
    return result.toString();
}

public static void main(String[] args) throws IOException {
    byte[] bytes = "góra".getBytes(StandardCharsets.UTF_8);
    String good = read(bytes, StandardCharsets.UTF_8);
    String bad = read(bytes, StandardCharsets.ISO_8859_1);
    System.out.println(good + " " + good.length()); // góra 4
    System.out.println(bad + " " + bad.length());   // gÃ³ra 5
}` },
    9: { prompt: 'Zrób tablicę z jednym bajtem (byte) 255. Wypisz go wprost, a potem odczytaj przez read(). Czemu read() daje inną liczbę? Co da drugie read()?', hint: 'byte ma zakres od -128 do 127. read() podaje liczbę od 0 do 255, żeby -1 mogło znaczyć koniec.', solution: imp('io.ByteArrayInputStream') + `public static void main(String[] args) {
    byte[] data = {(byte) 255};
    System.out.println(data[0]); // -1, tak byte pokazuje te same bity
    ByteArrayInputStream in = new ByteArrayInputStream(data);
    System.out.println(in.read()); // 255
    System.out.println(in.read()); // -1, koniec danych
}` },
    10: { prompt: 'Skopiuj tekst ze StringReader do StringWriter w bloku try, który sam zamknie oba. Dopisz własną klasę, która przy zamykaniu wypisze „zamykam”, by zobaczyć, kiedy to się dzieje.', hint: 'W nawiasie try podaj kilka zasobów po średniku. Własna klasa ma implementować AutoCloseable.', solution: imp('io.IOException', 'io.StringReader', 'io.StringWriter') + `static class Loud implements AutoCloseable {
    @Override public void close() { System.out.println("zamykam"); }
}

public static void main(String[] args) throws IOException {
    try (StringReader reader = new StringReader("Hello World");
         StringWriter writer = new StringWriter();
         Loud loud = new Loud()) {
        reader.transferTo(writer);
        System.out.println(writer); // Hello World
    } // tu wypisze się: zamykam
    System.out.println("po bloku");
}` },
    11: { prompt: 'Dla „Hello”, „gęś”, „a@#$%” i „😀” zamień tekst na bajty UTF-8 i z powrotem przez InputStreamReader. Sprawdź, czy każdy wraca bez zmian.', hint: 'Zrób metodę roundTrip(tekst) i porównaj przez equals().', solution: imp('io.ByteArrayInputStream', 'io.IOException', 'io.InputStreamReader', 'io.Reader', 'io.StringWriter', UTF) + `static String roundTrip(String text) throws IOException {
    byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
    StringWriter result = new StringWriter();
    try (Reader reader = new InputStreamReader(new ByteArrayInputStream(bytes), StandardCharsets.UTF_8)) {
        reader.transferTo(result);
    }
    return result.toString();
}

public static void main(String[] args) throws IOException {
    for (String text : new String[]{"Hello", "gęś", "a@#$%", "😀"}) {
        System.out.println(text + " " + text.equals(roundTrip(text))); // wszędzie true
    }
}` },
    12: { prompt: 'Napisz copy(Reader, Writer), która przepisuje znak po znaku i zwraca, ile ich było. Sprawdź na tekście „Testowy tekst”.', hint: 'while ((c = in.read()) != -1) out.write(c).', solution: imp('io.IOException', 'io.Reader', 'io.StringReader', 'io.StringWriter', 'io.Writer') + `static int copy(Reader in, Writer out) throws IOException {
    int count = 0;
    int c;
    while ((c = in.read()) != -1) {
        out.write(c);
        count++;
    }
    return count;
}

public static void main(String[] args) throws IOException {
    StringWriter out = new StringWriter();
    int count = copy(new StringReader("Testowy tekst"), out);
    System.out.println(out + " " + count); // Testowy tekst 13
}` },
    13: { prompt: 'Napisz copy(InputStream, OutputStream), która kopiuje porcjami po 4 bajty, przez tablicę. Sprawdź na 10 bajtach.', hint: 'read(bufor) zwraca, ile bajtów wczytał. Zapisz tylko tyle: write(bufor, 0, ile).', solution: imp('io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.IOException', 'io.InputStream', 'io.OutputStream', 'util.Arrays') + `static void copy(InputStream in, OutputStream out) throws IOException {
    byte[] buffer = new byte[4];
    int count;
    while ((count = in.read(buffer)) != -1) {
        out.write(buffer, 0, count); // ostatnia porcja jest krótsza
    }
}

public static void main(String[] args) throws IOException {
    byte[] data = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    copy(new ByteArrayInputStream(data), out);
    System.out.println(Arrays.equals(data, out.toByteArray())); // true
}` },
    14: { prompt: 'Tekst z trzema wierszami rozdzielonymi przez \\n przeczytaj znak po znaku i podziel na listę wierszy. Wypisz je z numerami.', hint: 'Zbieraj znaki w StringBuilder. Przy \\n dodaj wiersz do listy i zacznij od nowa. Nie zapomnij o ostatnim.', solution: imp('io.IOException', 'io.Reader', 'io.StringReader', 'util.ArrayList', 'util.List') + `static List<String> lines(Reader reader) throws IOException {
    List<String> lines = new ArrayList<>();
    StringBuilder current = new StringBuilder();
    int c;
    while ((c = reader.read()) != -1) {
        if (c == '\\n') {
            lines.add(current.toString());
            current.setLength(0);
        } else {
            current.append((char) c);
        }
    }
    if (!current.isEmpty()) lines.add(current.toString()); // wiersz bez \\n na końcu
    return lines;
}

public static void main(String[] args) throws IOException {
    int number = 1;
    for (String line : lines(new StringReader("mleko\\nchleb\\nmasło"))) {
        System.out.println(number++ + ". " + line);
    }
}` },
    15: { prompt: 'Dla „Hello”, „żółw”, „Grüße” i „😀” wypisz liczbę znaków z length() oraz liczbę bajtów w UTF-8, UTF-16 i ISO-8859-1.', hint: 'UTF_16 dodaje na początku 2 bajty, które mówią o kolejności bajtów.', solution: imp(UTF) + `public static void main(String[] args) {
    System.out.println("znaki, UTF-8, UTF-16, ISO-8859-1");
    for (String text : new String[]{"Hello", "żółw", "Grüße", "😀"}) {
        System.out.println(text + ": " + text.length()
            + " " + text.getBytes(StandardCharsets.UTF_8).length
            + " " + text.getBytes(StandardCharsets.UTF_16).length
            + " " + text.getBytes(StandardCharsets.ISO_8859_1).length);
    }
    // Hello: 5 5 12 5
    // żółw: 4 7 10 4, ale ISO gubi ż i ł
    // Grüße: 5 7 12 5
    // 😀: 2 4 6 1, ISO zapisuje tylko znak zapytania
}` },
    16: { prompt: 'Zepsuj tekst „góra”: zapisz go w UTF-8, a przeczytaj jako ISO-8859-1. Potem go napraw, mając tylko zepsuty napis.', hint: 'Zrób kroki od tyłu: zamień zepsuty napis na bajty ISO-8859-1 i przeczytaj je jako UTF-8.', solution: imp(UTF) + `public static void main(String[] args) {
    byte[] bytes = "góra".getBytes(StandardCharsets.UTF_8);
    String broken = new String(bytes, StandardCharsets.ISO_8859_1);
    System.out.println(broken); // gÃ³ra
    String fixed = new String(broken.getBytes(StandardCharsets.ISO_8859_1), StandardCharsets.UTF_8);
    System.out.println(fixed);  // góra
    // udało się, bo ISO-8859-1 ma znak dla każdego bajtu i nic nie zgubiło
}` },
    17: { prompt: 'Napisz looksLikeText(byte[]), która zwraca false, gdy w pierwszych 100 bajtach jest zero. Sprawdź tekst, tablicę {1, 0, 2} i tablicę {-119, 80, 78, 71}, czyli początek pliku PNG.', hint: 'To tylko zgadywanie. Zobacz, która odpowiedź jest zła.', solution: imp(UTF) + `static boolean looksLikeText(byte[] data) {
    for (int i = 0; i < Math.min(data.length, 100); i++) {
        if (data[i] == 0) return false;
    }
    return true;
}

public static void main(String[] args) {
    System.out.println(looksLikeText("zwykły tekst".getBytes(StandardCharsets.UTF_8))); // true
    System.out.println(looksLikeText(new byte[]{1, 0, 2}));                             // false
    System.out.println(looksLikeText(new byte[]{-119, 80, 78, 71})); // true, a to początek zdjęcia
}` },
    18: { prompt: 'Przepisz „witaj, żółwiu” ze StringReader do StringWriter, zamieniając każdy znak na wielką literę.', hint: 'read() daje int, a Character.toUpperCase(int) też przyjmuje int.', solution: imp('io.IOException', 'io.StringReader', 'io.StringWriter') + `public static void main(String[] args) throws IOException {
    StringWriter writer = new StringWriter();
    try (StringReader reader = new StringReader("witaj, żółwiu")) {
        int c;
        while ((c = reader.read()) != -1) writer.write(Character.toUpperCase(c));
    }
    System.out.println(writer); // WITAJ, ŻÓŁWIU
}` },
    19: { prompt: 'Wypisz bajty tekstu „Aż!” w UTF-8 jako liczby szesnastkowe, każdą na dwóch miejscach.', hint: 'String.format("%02X ", b).', solution: imp('io.ByteArrayInputStream', UTF) + `public static void main(String[] args) {
    ByteArrayInputStream in = new ByteArrayInputStream("Aż!".getBytes(StandardCharsets.UTF_8));
    int b;
    while ((b = in.read()) != -1) System.out.print(String.format("%02X ", b));
    // 41 C5 BC 21, litera ż to C5 BC
}` },
    20: { prompt: 'Dla obiektów FileInputStream, FileReader, ByteArrayOutputStream, StringWriter i InputStreamReader podaj, czy to bajty, czy znaki. Nie zgaduj po nazwie, tylko zapytaj Javę.', hint: 'Reader.class.isAssignableFrom(klasa) mówi, czy klasa należy do tej rodziny.', solution: imp('io.ByteArrayOutputStream', 'io.FileInputStream', 'io.FileReader', 'io.InputStream', 'io.InputStreamReader', 'io.OutputStream', 'io.Reader', 'io.StringWriter', 'io.Writer', 'util.List') + `static String kind(Class<?> type) {
    if (Reader.class.isAssignableFrom(type) || Writer.class.isAssignableFrom(type)) return "znaki";
    if (InputStream.class.isAssignableFrom(type) || OutputStream.class.isAssignableFrom(type)) return "bajty";
    return "coś innego";
}

public static void main(String[] args) {
    for (Class<?> type : List.of(FileInputStream.class, FileReader.class,
            ByteArrayOutputStream.class, StringWriter.class, InputStreamReader.class)) {
        System.out.println(type.getSimpleName() + ": " + kind(type));
    }
    // InputStreamReader to znaki, choć ma w nazwie Stream
}` },
    21: { prompt: 'Czytając znak po znaku, policz słowa w „ala ma kota kot ma ale ala ma psa pies ma ale”. Bez split(). Wypisz najczęstsze.', hint: 'Zbieraj litery, a przy spacji zamknij słowo. Ostatnie słowo nie ma spacji za sobą.', solution: imp('io.IOException', 'io.Reader', 'io.StringReader', 'util.Collections', 'util.HashMap', 'util.Map') + `static Map<String, Integer> countWords(Reader reader) throws IOException {
    Map<String, Integer> counts = new HashMap<>();
    StringBuilder word = new StringBuilder();
    int c;
    do {
        c = reader.read();
        if (c != -1 && !Character.isWhitespace(c)) {
            word.append((char) c);
        } else if (!word.isEmpty()) { // spacja albo koniec tekstu
            counts.merge(word.toString(), 1, Integer::sum);
            word.setLength(0);
        }
    } while (c != -1);
    return counts;
}

public static void main(String[] args) throws IOException {
    Map<String, Integer> counts = countWords(new StringReader("ala ma kota kot ma ale ala ma psa pies ma ale"));
    System.out.println(Collections.max(counts.entrySet(), Map.Entry.comparingByValue())); // ma=4
}` },
    22: { prompt: 'Policz, ile razy w bajtach tekstu „abrakadabra” występuje każda wartość. Użyj tablicy int[256]. Wypisz tylko te, które wystąpiły.', hint: 'read() daje liczbę od 0 do 255, więc od razu może być numerem w tablicy.', solution: imp('io.ByteArrayInputStream', UTF) + `public static void main(String[] args) {
    ByteArrayInputStream in = new ByteArrayInputStream("abrakadabra".getBytes(StandardCharsets.UTF_8));
    int[] counts = new int[256];
    int b;
    while ((b = in.read()) != -1) counts[b]++;
    for (int i = 0; i < 256; i++) {
        if (counts[i] > 0) System.out.println((char) i + " (" + i + "): " + counts[i]);
    }
    // a (97): 5, b (98): 2, d (100): 1, k (107): 1, r (114): 2
}` },
    23: { prompt: 'Dla „Hello”, „żółw”, „Grüße” i „😀” sprawdź, czy tekst wraca bez zmian po zapisaniu i odczytaniu w UTF-8 oraz w ISO-8859-1. Zapisz wyniki w mapie.', hint: 'Bez zmian znaczy: tekst.equals(new String(tekst.getBytes(k), k)).', solution: imp('nio.charset.Charset', UTF, 'util.LinkedHashMap', 'util.Map') + `static boolean survives(String text, Charset charset) {
    return text.equals(new String(text.getBytes(charset), charset));
}

public static void main(String[] args) {
    Map<String, Boolean> iso = new LinkedHashMap<>();
    for (String text : new String[]{"Hello", "żółw", "Grüße", "😀"}) {
        System.out.println(text + " UTF-8: " + survives(text, StandardCharsets.UTF_8)); // zawsze true
        iso.put(text, survives(text, StandardCharsets.ISO_8859_1));
    }
    System.out.println(iso); // {Hello=true, żółw=false, Grüße=true, 😀=false}
}` },
    24: { prompt: 'Napisz canEncode(tekst, kodowanie), która sprawdza z góry, czy tekst da się zapisać bez strat. Sprawdź „żółw” dla UTF-8, ISO-8859-1, ISO-8859-2 i US-ASCII.', hint: 'charset.newEncoder().canEncode(tekst). ISO-8859-2 weź przez Charset.forName().', solution: imp('nio.charset.Charset', 'util.List') + `static boolean canEncode(String text, Charset charset) {
    return charset.newEncoder().canEncode(text);
}

public static void main(String[] args) {
    for (String name : List.of("UTF-8", "ISO-8859-1", "ISO-8859-2", "US-ASCII")) {
        System.out.println(name + " " + canEncode("żółw", Charset.forName(name)));
    }
    // true, false, true, false: ISO-8859-2 ma polskie litery
}` },
    25: { prompt: 'Zapisz wiadomość jako bajty: 1 bajt typu, 4 bajty długości i treść. Potem ją odczytaj. Gdy treść jest krótsza, niż zapowiada długość, rzuć wyjątek.', hint: 'Długość podziel na bajty: write(n >>> 24), write(n >>> 16), write(n >>> 8), write(n). Treść wczytaj przez readNBytes(n).', solution: imp('io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.IOException', 'io.InputStream', UTF, 'util.Arrays') + `static byte[] encode(int type, String text) {
    byte[] content = text.getBytes(StandardCharsets.UTF_8);
    int n = content.length;
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    out.write(type);
    out.write(n >>> 24);
    out.write(n >>> 16);
    out.write(n >>> 8);
    out.write(n);
    out.writeBytes(content);
    return out.toByteArray();
}

static String decode(byte[] message) throws IOException {
    InputStream in = new ByteArrayInputStream(message);
    int type = in.read();
    int n = (in.read() << 24) | (in.read() << 16) | (in.read() << 8) | in.read();
    byte[] content = in.readNBytes(n);
    if (content.length < n) throw new IOException("brakuje " + (n - content.length) + " bajtów");
    return type + ": " + new String(content, StandardCharsets.UTF_8);
}

public static void main(String[] args) throws IOException {
    byte[] message = encode(1, "cześć");
    System.out.println(message.length);  // 12: 1 + 4 + 7
    System.out.println(decode(message)); // 1: cześć
    try {
        decode(Arrays.copyOf(message, 10));
    } catch (IOException e) {
        System.out.println(e.getMessage()); // brakuje 2 bajtów
    }
}` },
    26: { prompt: 'Wypisz bajty tekstu „Java i pliki są OK!” po 8 w wierszu: numer pierwszego bajtu, liczby szesnastkowe i znaki. Zamiast znaków spoza zakresu 32–126 daj kropkę.', hint: 'readNBytes(8) daje do 8 bajtów, a na końcu pustą tablicę. byte bywa ujemny, więc do znaku użyj b & 0xFF.', solution: imp('io.ByteArrayInputStream', 'io.IOException', UTF) + `public static void main(String[] args) throws IOException {
    ByteArrayInputStream in = new ByteArrayInputStream("Java i pliki są OK!".getBytes(StandardCharsets.UTF_8));
    int offset = 0;
    byte[] row;
    while ((row = in.readNBytes(8)).length > 0) {
        StringBuilder hex = new StringBuilder(), text = new StringBuilder();
        for (byte b : row) {
            hex.append(String.format("%02X ", b));
            int c = b & 0xFF;
            text.append(c >= 32 && c <= 126 ? (char) c : '.');
        }
        System.out.printf("%04d  %-24s %s%n", offset, hex, text);
        offset += row.length;
    }
}` },
    27: { prompt: 'Dopisz do danych jeden bajt kontrolny: wynik działania ^ na wszystkich bajtach. Odbiorca liczy go jeszcze raz i porównuje. Zmień jeden bajt i pokaż, że to wykryje.', hint: 'XOR całości razem z bajtem kontrolnym daje 0, gdy nic się nie zmieniło.', solution: imp(UTF, 'util.Arrays') + `static byte[] addCheck(byte[] data) {
    byte[] result = Arrays.copyOf(data, data.length + 1);
    byte check = 0;
    for (byte b : data) check ^= b;
    result[data.length] = check;
    return result;
}

static boolean isValid(byte[] message) {
    byte check = 0;
    for (byte b : message) check ^= b;
    return check == 0;
}

public static void main(String[] args) {
    byte[] message = addCheck("dane do wysłania".getBytes(StandardCharsets.UTF_8));
    System.out.println(isValid(message)); // true
    message[3]++;
    System.out.println(isValid(message)); // false
    // zamiany dwóch bajtów miejscami ten sposób nie wykryje
}` },
    28: { prompt: 'Podziel tekst „To jest przykład dłuższego tekstu” na słowa, czytając znak po znaku. Wypisz ich liczbę, średnią długość i najdłuższe.', hint: 'Słowo kończy się przy spacji albo na końcu tekstu. Trzymaj sumę długości i najdłuższe.', solution: imp('io.IOException', 'io.StringReader') + `public static void main(String[] args) throws IOException {
    int count = 0, letters = 0;
    String longest = "";
    StringBuilder word = new StringBuilder();
    try (StringReader reader = new StringReader("To jest przykład dłuższego tekstu")) {
        int c;
        do {
            c = reader.read();
            if (c != -1 && !Character.isWhitespace(c)) {
                word.append((char) c);
            } else if (!word.isEmpty()) {
                count++;
                letters += word.length();
                if (word.length() > longest.length()) longest = word.toString();
                word.setLength(0);
            }
        } while (c != -1);
    }
    System.out.println(count + " " + (double) letters / count + " " + longest); // 5 5.8 dłuższego
}` },
    29: { prompt: 'Połącz trzy źródła tekstu w jeden StringWriter. Przed każdym dopisz nagłówek „--- źródło N ---”.', hint: 'Każde źródło przelej przez transferTo().', solution: imp('io.IOException', 'io.Reader', 'io.StringReader', 'io.StringWriter', 'util.List') + `public static void main(String[] args) throws IOException {
    List<Reader> sources = List.of(
        new StringReader("mleko"), new StringReader("chleb"), new StringReader("masło"));
    StringWriter all = new StringWriter();
    int number = 1;
    for (Reader source : sources) {
        try (source) { // zamknie się po użyciu
            all.write("--- źródło " + number++ + " ---\\n");
            source.transferTo(all);
            all.write("\\n");
        }
    }
    System.out.print(all);
}` },
    30: { prompt: 'Napisz classify(byte[]): „inne”, gdy jest bajt 0, „UTF-8”, gdy bajty to poprawny tekst UTF-8, a „tekst w innym kodowaniu” w pozostałych. Sprawdź „żółw” w UTF-8, „żółw” w ISO-8859-2 i {5, 0, 7}.', hint: 'StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(dane)) rzuca CharacterCodingException, gdy bajty są złe.', solution: imp('nio.ByteBuffer', 'nio.charset.CharacterCodingException', 'nio.charset.Charset', UTF) + `static String classify(byte[] data) {
    for (byte b : data) if (b == 0) return "inne";
    try {
        StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(data));
        return "UTF-8";
    } catch (CharacterCodingException e) {
        return "tekst w innym kodowaniu";
    }
}

public static void main(String[] args) {
    System.out.println(classify("żółw".getBytes(StandardCharsets.UTF_8)));          // UTF-8
    System.out.println(classify("żółw".getBytes(Charset.forName("ISO-8859-2"))));   // tekst w innym kodowaniu
    System.out.println(classify(new byte[]{5, 0, 7}));                              // inne
    // to dalej zgadywanie: zdjęcie bez zera trafiłoby do trzeciej grupy
}` },
  },
  quiz: {
    1: Q('B', 'Co znaczy I/O?', ['Szybkość programu', 'Wymianę danych programu z otoczeniem', 'Typ liczbowy', 'Liczbę wątków'], 'Od „input/output”, czyli wejście i wyjście. Otoczenie to pliki, sieć, klawiatura i ekran.'),
    2: Q('C', 'Co nie jest wymianą danych z otoczeniem?', ['Zapis do pliku', 'Pobranie strony internetowej z sieci', 'Zmiana zmiennej w metodzie', 'Wypisanie na ekran'], 'Zmienna żyje w pamięci programu i znika razem z nim.'),
    3: Q('B', 'Jak strumień oddaje dane z pliku?', ['Wszystkie naraz i w dowolnej kolejności', 'Kawałek po kawałku, po kolei', 'Od końca', 'Tylko pierwszy bajt'], 'Dzięki temu przeczytasz plik większy niż pamięć komputera.'),
    4: Q('C', 'Otwierasz plik przez InputStream i chcesz też do niego pisać. Jak?', ['Metodą write() na tym samym obiekcie', 'Wystarczy flush()', 'Osobnym OutputStream', 'Nie da się nigdy'], 'Jeden strumień działa w jedną stronę. InputStream w ogóle nie ma write().'),
    5: Q('C', 'Program otwiera tysiące plików i żadnego nie zamyka. Czym się to skończy?', ['Pliki się skasują', 'Niczym', 'System odmówi otwarcia kolejnego', 'Program przyspieszy'], 'Liczba otwartych plików ma limit. Błąd pojawi się dopiero po czasie, więc trudno go znaleźć.'),
    6: Q('D', 'Czym plik tekstowy różni się od zdjęcia, jeśli oba to bajty?', ['Tekst ma inne rozszerzenie', 'Zdjęcie jest zawsze większe', 'Tekst nie ma bajtów', 'Bajty tekstu da się zamienić na litery'], 'Potrzebne jest do tego kodowanie, np. UTF-8. Bajty zdjęcia oznaczają kolory, a nie litery.'),
    7: Q('A', 'Kopiujesz plik .zip. Których klas użyć?', ['InputStream i OutputStream', 'Reader i Writer', 'StringReader i StringWriter', 'Scanner'], 'Archiwum to nie tekst. Reader próbowałby zrobić z niego litery i by je zepsuł.'),
    8: Q('C', 'Czytasz plik lista.txt i szukasz w nim słowa. Czego użyć?', ['InputStream', 'OutputStream', 'Reader', 'Writer'], 'Reader daje gotowe litery, także polskie. Writer służy do pisania.'),
    9: Q('B', 'Skąd wiesz, że InputStream nie ma już danych?', ['read() rzuca wyjątek', 'read() zwraca -1', 'read() zwraca 0', 'read() zwraca null'], 'Zero to zwykły bajt, który może być w środku pliku.'),
    10: Q('D', 'Co wypisze:', ['-56', '-1', '56', '200'], 'read() podaje bajt jako liczbę od 0 do 255. Sam typ byte pokazałby -56.', M('', 'byte[] dane = {(byte) 200};\nSystem.out.println(new ByteArrayInputStream(dane).read());')),
    11: Q('D', 'Dlaczego Java ma dwie rodziny klas do wczytywania danych?', ['Jedna jest dla Windows', 'Jedna jest szybsza', 'Jedna jest do małych plików', 'Jedna podaje bajty, druga litery'], 'Tekst trzeba jeszcze złożyć z bajtów według kodowania, a zdjęcia nie.'),
    12: Q('A', 'Czemu read() w klasie Reader zwraca int, a nie char?', ['Żeby móc zwrócić -1 na końcu', 'Bo int zajmuje mniej', 'Bo char nie zna polskich liter', 'Przez pomyłkę'], 'Żaden char nie ma wartości -1. Znak dostajesz przez (char) wynik.'),
    13: Q('A', 'Masz InputStream z sieci, a chcesz czytać litery. Co na niego nałożysz?', ['InputStreamReader', 'OutputStreamWriter', 'ByteArrayInputStream', 'FileReader'], 'Zamienia bajty na znaki. Podaj mu kodowanie jako drugi argument.'),
    14: Q('B', 'Masz OutputStream, a chcesz wysyłać napisy. Co na niego nałożysz?', ['InputStreamReader', 'OutputStreamWriter', 'StringWriter', 'FileWriter'], 'Zamienia znaki na bajty. StringWriter pisze tylko do pamięci.'),
    15: Q('C', 'Czemu w pierwszej wersji Javy łatwo było zepsuć polskie litery?', ['Nie dało się otworzyć pliku z tekstem', 'Nie było typu char', 'Bajty na litery zamieniało się samemu', 'Pliki miały limit 100 znaków'], 'Reader i Writer dodano dopiero w wersji 1.1.'),
    16: Q('A', 'Czytasz tekst „ż” przez InputStream i każdy bajt zamieniasz na char. Co wyjdzie?', ['Dwa dziwne znaki', 'ż', 'z', 'Nic'], 'W UTF-8 to dwa bajty, a ty zrobisz z nich dwie osobne „litery”. Reader złożyłby je w jedną.'),
    17: Q('C', 'Która klasa podaje bajty z tablicy w pamięci?', ['StringReader', 'FileInputStream', 'ByteArrayInputStream', 'InputStreamReader'], 'Zachowuje się jak plik, ale niczego nie szuka na dysku. FileInputStream czyta prawdziwy plik.'),
    18: Q('B', 'Metoda przyjmuje Reader, a w teście masz zwykły napis. Co jej podasz?', ['new StringWriter(tekst)', 'new StringReader(tekst)', 'tekst.getBytes()', 'new FileReader(tekst)'], 'Ostatni szukałby pliku o takiej nazwie.'),
    19: Q('D', 'Co zapisze out.write(65) na strumieniu bajtów?', ['Dwa znaki: 6 i 5', '65 bajtów', 'Liczbę 65 w 4 bajtach', 'Jeden bajt o wartości 65'], 'Otwarty jako tekst pokaże A. Żeby zapisać cyfry, trzeba napisu "65".'),
    20: Q('B', 'new InputStream() się nie kompiluje. Dlaczego?', ['Brakuje nazwy pliku', 'To klasa abstrakcyjna', 'Trzeba dodać close()', 'Działa tylko w try'], 'Nie wie, skąd brać dane. Wie to dopiero np. FileInputStream albo ByteArrayInputStream.'),
    21: Q('C', 'Ile bajtów zajmie napis „kot” w UTF-8?', ['6', '1', '3', '12'], 'Litery bez ogonków i kresek mają po jednym bajcie.'),
    22: Q('A', 'Co wypisze:', ['4 7', '4 4', '7 7', '7 4'], 'ż, ó i ł zajmują po 2 bajty, a w jeden. Razem 7 bajtów na 4 litery.', M('', 'String s = "żółw";\nSystem.out.println(s.length() + " " + s.getBytes(StandardCharsets.UTF_8).length);')),
    23: Q('B', 'Co się stanie z literą „ł”, gdy zapiszesz ją w ISO-8859-1?', ['Zajmie 2 bajty', 'Zamieni się w znak zapytania', 'Zamieni się w „l”', 'Poleci wyjątek'], 'To kodowanie jej nie zna. Java nie ostrzega, a litery nie da się już odzyskać.'),
    24: Q('B', 'Ktoś skopiował zdjęcie przez Reader i Writer. Co z kopią?', ['Jest w porządku', 'Prawdopodobnie się nie otworzy', 'Jest czarno-biała', 'Jest dwa razy mniejsza niż oryginał'], 'Bajty, których nie dało się zamienić na litery, przepadły. Program nie pokazał przy tym błędu.'),
    25: Q('B', 'Nie wiesz, co jest w pliku, i chcesz go tylko skopiować. Co wybrać?', ['Reader i Writer', 'InputStream i OutputStream', 'Zależy od rozmiaru', 'StringReader'], 'Bajty skopiują wszystko, także tekst. Niczego nie trzeba rozumieć.'),
    26: Q('A', 'Biblioteka chce OutputStream, a ty nie chcesz tworzyć pliku. Co podasz?', ['ByteArrayOutputStream', 'StringWriter', 'null', 'FileOutputStream'], 'Zbiera bajty w pamięci. Potem weźmiesz je przez toByteArray().'),
    27: Q('A', 'Co wypisze:', ['b', 'a', 'ab', '98'], 'Pierwsze read() zabrało a, więc drugie oddaje b. Strumień pamięta, gdzie skończył.', M('', 'Reader r = new StringReader("abc");\nr.read();\nSystem.out.println((char) r.read());')),
    28: Q('B', 'Zapomniałeś zamknąć StringWriter. Co się stanie?', ['Napis zniknie', 'Nic złego, nie ma tu pliku', 'Zabraknie pamięci na dysku', 'Poleci wyjątek'], 'close() zwalnia plik lub połączenie, a tu nie ma ani jednego. Przy FileWriter byłby kłopot.'),
    29: Q('B', 'Ile miejsca zajmuje jeden char w Javie?', ['1 bajt', '2 bajty', '4 bajty', 'Zależy od litery'], 'W pamięci to zawsze 16 bitów. W pliku ta sama litera może zająć inną liczbę bajtów.'),
    30: Q('C', 'Zamiast „góra” widzisz „gÃ³ra”. Co się stało?', ['Plik jest uszkodzony', 'Brakuje polskiej czcionki', 'Odczytano go w złym kodowaniu', 'Ktoś użył wielkich liter'], 'Bajty są dobre. Wystarczy przeczytać je jeszcze raz jako UTF-8.'),
    31: Q('D', 'W pliku tekstowym w UTF-8 jest dokładnie 1000 bajtów. Ile to liter?', ['Dokładnie 1000', 'Dokładnie 500', '2000', 'Najwyżej 1000'], 'Tysiąc, jeśli wszystkie są zwykłe. Każda polska zmniejsza tę liczbę.'),
    32: Q('C', 'Co wypisze:', ['6566', '[65, 66]', 'AB', '131'], 'Bajty 65 i 66 pokazane jako tekst to A i B.', M('', 'ByteArrayOutputStream out = new ByteArrayOutputStream();\nout.write(65);\nout.write(66);\nSystem.out.println(out);')),
    33: Q('A', 'Czytasz pusty plik. Co da pierwsze read()?', ['-1', '0', 'null', 'wyjątek'], 'Danych nie ma od samego początku. Pętla while nie wykona się ani razu.'),
    34: Q('C', 'Czemu read() nie zwraca po prostu typu byte?', ['byte jest dużo wolniejszy od int', 'byte nie istnieje w Javie', 'Nie byłoby jak oznaczyć końca', 'byte ma 4 bajty'], 'Każda wartość byte może się zdarzyć w pliku, także -1. int ma na to dodatkowe miejsce.'),
    35: Q('D', 'Co wypisze:', ['X65', '88 65', 'XA5', 'XA'], "Liczba w write() to numer znaku, a 65 to A. Napis \"65\" zapisałby dwie cyfry.", M('', "StringWriter w = new StringWriter();\nw.write('X');\nw.write(65);\nSystem.out.println(w);")),
    36: Q('D', 'Wypisujesz wynik read() bez rzutowania i widzisz 107 111 116. Co to?', ['Rozmiary plików', 'Numery wierszy', 'Błędy', 'Numery liter k, o, t'], 'read() daje numer znaku. Dodaj (char), a zobaczysz litery.'),
    37: Q('B', 'Piszesz własną klasę po OutputStream. Którą metodę musisz napisać?', ['close()', 'write(int)', 'flush()', 'toString()'], 'Reszta ma już działanie domyślne i korzysta z niej.'),
    38: Q('A', 'Napis „A” zapisany w UTF_16 zajmuje w Javie 4 bajty. Skąd aż tyle?', ['Dwa bajty mówią o kolejności bajtów', 'A składa się z czterech części', 'Dodano spacje', 'Każda litera zajmuje 4 bajty'], 'Ten dodatek jest jeden na cały tekst. Sama litera zajmuje 2 bajty.'),
    39: Q('C', 'Czytasz strumień do końca, a potem jeszcze raz wołasz read(). Co dostaniesz?', ['Pierwszy bajt', '0', '-1', 'null'], 'Strumień się nie przewija. Żeby czytać od nowa, zwykle otwierasz go jeszcze raz.'),
    40: Q('B', 'Plik zapisano w UTF-8, a program czyta go jako ISO-8859-1. Czy plik się przez to zepsuje?', ['Tak, na stałe', 'Nie, dopóki nikt nie zapisze złego tekstu', 'Tak, po trzech odczytach', 'Nie, bo to to samo kodowanie'], 'Czytanie nic nie zmienia. Zapisane „krzaki” to już inne bajty.'),
    41: Q('A', 'Czemu w testach używa się StringReader zamiast pliku?', ['Test nie zależy od dysku', 'Pliki są zabronione w testach', 'StringReader sprawdza wynik', 'Bo pliki muszą mieć polskie nazwy'], 'Nie trzeba pliku tworzyć ani kasować, a test zadziała tak samo na każdym komputerze.'),
    42: Q('A', 'Budujesz w pamięci plik .zip do wysłania. Gdzie zbierać bajty?', ['W ByteArrayOutputStream', 'W StringWriter', 'W StringBuilder', 'W String'], 'Pozostałe trzymają znaki i zepsułyby archiwum.'),
    43: Q('A', 'W środku pracy z plikiem poleciał wyjątek. Kiedy plik i tak się zamknie?', ['Gdy otwarto go w try ( ... )', 'Gdy close() jest w ostatniej linii', 'Gdy użyto flush()', 'Zawsze'], 'Do ostatniej linii program już nie dojdzie. try z nawiasem zamyka plik w każdym przypadku.'),
    44: Q('D', 'Co musi umieć klasa, żeby wpisać ją w nawias try?', ['Mieć metodę read()', 'Być plikiem', 'Mieć pusty konstruktor', 'Implementować AutoCloseable'], 'Wtedy Java wie, że może zawołać close(). Mają to wszystkie strumienie, Reader i Writer.'),
    45: Q('D', 'W danych jest bajt 0. Co to podpowiada?', ['Plik jest pusty', 'Plik jest w UTF-8', 'To koniec danych', 'To raczej nie jest zwykły tekst'], 'W tekście UTF-8 prawie się nie zdarza, a w zdjęciach i programach często. To jednak tylko wskazówka.'),
    46: Q('A', 'Chcesz wyjątku, gdy bajty nie są poprawnym UTF-8. Czego użyć?', ['StandardCharsets.UTF_8.newDecoder()', 'new String(bajty, UTF_8)', 'InputStream.read()', 'bajty.toString()'], 'new String() po cichu wstawi znak zastępczy i nie powie o błędzie.'),
    47: Q('D', 'tekst.getBytes() bez kodowania. Co się stanie na Javie 17 i na 25?', ['Zawsze UTF-8', 'Zawsze ISO-8859-1', 'Na 25 się nie skompiluje', 'Na 17 zależy od systemu, na 25 będzie UTF-8'], 'Domyślne kodowanie to UTF-8 od Javy 18. Podaj je wprost, a wynik będzie taki sam wszędzie.'),
    48: Q('C', 'Czemu pisać StandardCharsets.UTF_8, skoro w nowej Javie to i tak domyślne?', ['Bez tego się nie skompiluje', 'Plik będzie mniejszy', 'Widać zamiar i działa w starszej Javie', 'Program ruszy szybciej'], 'Kto czyta kod, nie musi zgadywać. Serwer firmy może też mieć starszą wersję.'),
    49: Q('A', 'Które kroki oddadzą każdy tekst bez zmian?', ['Zapis w UTF-8, odczyt w UTF-8', 'Zapis w UTF-8, odczyt w ISO-8859-1', 'Zapis w ASCII, odczyt w ASCII', 'Zapis w ISO-8859-1, odczyt w UTF-8'], 'ASCII nie zna polskich liter, więc zgubi je już przy zapisie.'),
    50: Q('C', 'Czemu odczyt UTF-8 jako ISO-8859-1 nigdy nie rzuca wyjątku?', ['Oba kodowania są takie same', 'Java ukrywa błędy', 'Tam każdy bajt ma jakiś znak', 'Bo tekst jest krótki'], 'Dostajesz zły tekst bez ostrzeżenia. Dlatego błąd często widać dopiero u użytkownika.'),
    51: Q('A', 'Masz 1000 bajtów w tablicy. Jak je zapisać?', ['out.write(tablica)', 'Tysiąc razy out.read()', 'out.println(tablica)', 'out.write(1000)'], 'Ostatnie zapisze jeden bajt, i to obcięty. println() wypisałoby adres obiektu.'),
    52: Q('A', 'Co wypisze:', ['2 1 -1', '2 2 -1', '3 -1 -1', '2 1 0'], 'Tablica mieści dwa. Drugi raz został tylko jeden bajt, a trzeci raz już nic.', M('', 'InputStream in = new ByteArrayInputStream(new byte[]{7, 8, 9});\nbyte[] bufor = new byte[2];\nSystem.out.println(in.read(bufor) + " " + in.read(bufor) + " " + in.read(bufor));')),
    53: Q('D', 'Pętla: while (in.read(bufor) != -1) out.write(bufor); Czemu kopia jest za długa?', ['Bufor jest za mały', 'read() czyta dwa razy', 'Brakuje flush()', 'Ostatnia porcja zapisuje też stare bajty'], 'read() mówi, ile wczytał. Zapisz tylko tyle: out.write(bufor, 0, ile).'),
    54: Q('B', 'new InputStreamReader(in) bez kodowania. Co wybierze Java 21?', ['ISO-8859-1', 'UTF-8', 'Rozpozna je z danych', 'Rzuci wyjątek'], 'Tak jest od wersji 18. Kodowania z samych bajtów Java nie zgaduje.'),
    55: Q('D', 'Co wypisze:', ['1 1', '1 2', '4 1', '2 1'], 'Emoji nie mieści się w jednym char, więc zajmuje dwa. Druga liczba mówi, ile jest prawdziwych znaków.', M('', 'String s = "😀";\nSystem.out.println(s.length() + " " + s.codePointCount(0, s.length()));')),
    56: Q('A', 'Skracasz tekst do 10 znaków przez substring(0, 10) i na końcu jest dziwny kwadrat. Czemu?', ['Przecięto emoji na pół', 'Tekst był za krótki', 'substring() psuje polskie litery', 'Kwadrat to spacja'], 'Emoji to dwa elementy char, a został tylko jeden. Polskie litery mieszczą się w jednym.'),
    57: Q('C', 'Charset.forName("UTF8x") się kompiluje. Co się stanie po uruchomieniu?', ['Wybierze UTF-8', 'Zwróci null', 'Rzuci wyjątek', 'Wybierze ASCII'], 'Napisu nikt wcześniej nie sprawdzi. Przy StandardCharsets.UTF_8 literówkę wykryje kompilator.'),
    58: Q('B', 'Co wypisze:', ['[321]', '[65]', '[3, 2, 1]', 'wyjątek'], 'write(int) zapisuje jeden bajt i obcina resztę. 321 − 256 = 65.', M('', 'ByteArrayOutputStream out = new ByteArrayOutputStream();\nout.write(321);\nSystem.out.println(Arrays.toString(out.toByteArray()));')),
    59: Q('B', 'Jak wyjąć zebrane bajty z ByteArrayOutputStream?', ['out.read()', 'out.toByteArray()', 'out.getBytes()', 'out.close()'], 'toString() dałby tekst, co przy zdjęciu nie ma sensu.'),
    60: Q('B', 'Od jakiego pytania zacząć wybór klasy?', ['Jak długa jest nazwa pliku?', 'Czy to tekst?', 'Kto go utworzył?', 'Czy plik jest nowy?'], 'Tak: Reader lub Writer. Nie: InputStream lub OutputStream. Potem pytasz, skąd są dane.'),
    61: Q('A', 'Reader ma w środku „abcd”, a tablica char ma 3 miejsca. Co zwróci pierwsze read(tablica)?', ['3', '4', "'a'", '-1'], 'Mówi, ile znaków wczytano. Literę „d” odda następne wywołanie.'),
    62: Q('B', 'Czytasz z FileReader, który już zamknięto. Co się stanie?', ['Dostaniesz -1', 'Poleci IOException', 'Plik otworzy się sam', 'Dostaniesz pierwszy znak'], 'Zamkniętego strumienia nie da się otworzyć ponownie. Utwórz nowy.'),
    63: Q('C', 'Przeczytałeś wszystkie dane z sieci, a chcesz użyć ich dwa razy. Co zrobić?', ['Wywołać read() jeszcze raz', 'Zamknąć i otworzyć ten sam obiekt', 'Zapisać je w tablicy przez readAllBytes()', 'Nic, dane są zapamiętane'], 'Strumień sieciowy się nie przewija. Z tablicy zrobisz tyle strumieni, ile chcesz.'),
    64: Q('D', 'Co łączy InputStream i lista.stream()?', ['Oba czytają pliki', 'Oba trzeba zamknąć', 'Oba dają bajty', 'Głównie słowo „strumień” w nazwie'], 'Pierwszy przenosi bajty z zewnątrz, drugi przetwarza elementy listy.'),
    65: Q('D', 'Rozmawiasz z serwerem przez sieć: wysyłasz i odbierasz. Ile strumieni potrzebujesz?', ['Jeden dla obu kierunków', 'Trzy', 'Żadnego', 'Dwa, po jednym w każdą stronę'], 'Połączenie daje osobno getInputStream() i getOutputStream().'),
    66: Q('C', 'Jaka jest największa wartość typu byte?', ['255', '256', '127', '128'], 'byte ma też liczby ujemne, od -128. Dlatego bajt 200 widać w nim jako -56.'),
    67: Q('D', 'Ktoś pisze: byte b = (byte) in.read(); while (b != -1). Co jest źle?', ['Nic', 'byte jest za wolny', 'read() nie działa z byte', 'Bajt 255 zatrzyma pętlę za wcześnie'], 'Po rzutowaniu 255 staje się -1. Trzymaj wynik w int, aż sprawdzisz koniec.'),
    68: Q('C', 'FileWriter i StringWriter. Co mają wspólnego?', ['Piszą do pliku', 'Piszą bajty', 'Piszą znaki', 'Czytają'], 'Oba dziedziczą po Writer. Różnią się tylko tym, dokąd trafia tekst.'),
    69: Q('C', 'Chcesz zmienić jeden wyraz w środku pliku tekstowego. Jak zwykle się to robi?', ['Przewija strumień i nadpisuje', 'Metodą replace() na pliku', 'Czyta plik, poprawia i zapisuje od nowa', 'Nie da się'], 'Strumień idzie tylko do przodu, a nowy wyraz może mieć inną długość.'),
    70: Q('C', 'Czy plik .txt można odczytać przez InputStream?', ['Nie, poleci wyjątek', 'Tak, i od razu dostaniesz litery', 'Tak, ale dostaniesz bajty', 'Nie, tylko przez Reader'], 'Plik to zawsze bajty. Rozszerzenie nie zmusza cię do żadnej klasy.'),
    71: Q('C', 'Baza mieści 50 bajtów na imię, a ty sprawdzasz length() <= 50. Gdzie jest błąd?', ['length() liczy bajty', 'Imiona są krótsze', 'Polskie litery zajmują więcej niż bajt', 'Trzeba użyć size()'], 'Sprawdź getBytes(StandardCharsets.UTF_8).length albo ustaw limit w znakach.'),
    72: Q('B', 'Program na starej Javie działa u ciebie, a na serwerze psuje polskie litery. Gdzie szukać?', ['W nazwach zmiennych', 'W miejscach bez podanego kodowania', 'W liczbie wątków', 'W wersji przeglądarki'], 'Przed Javą 18 domyślne kodowanie brało się z systemu, a Windows i Linux miały różne.'),
    73: Q('D', 'Zapomniałeś close() i program działa. Czy to znaczy, że jest dobrze?', ['Tak, Java zamknie sama', 'Tak, przy małych plikach', 'Tak, jeśli jest flush()', 'Nie, błąd może wyjść po godzinach pracy'], 'Każde takie miejsce zajmuje jeden otwarty plik. Na serwerze zbierze się ich za dużo.'),
    74: Q('B', 'Chcesz zapisać liczbę 1000 i odczytać ją z powrotem. Czemu nie out.write(1000)?', ['1000 to za mało', 'Zapisze tylko część liczby', 'write() nie przyjmuje liczb', 'Zapisze 1000 bajtów'], 'Zmieści się jeden bajt, czyli do 255. Do liczb jest DataOutputStream z metodą writeInt().'),
    75: Q('D', 'Program uznaje plik bez bajtu 0 za tekst. Kiedy się pomyli?', ['Nigdy', 'Tylko dla dużych plików', 'Tylko dla polskich liter', 'Gdy na początku zdjęcia nie ma zera'], 'To zgadywanie. Pewniej jest wiedzieć z góry, jaki plik czytasz.'),
    76: Q('A', 'new String(bajty, UTF_8) dostaje zepsute bajty. Co zrobi?', ['Wstawi znak zastępczy', 'Rzuci wyjątek', 'Zwróci null', 'Pominie cały tekst'], 'Zobaczysz znak � w miejscu zepsutych bajtów. Program nie dowie się o kłopocie.'),
    77: Q('C', 'W pliku jest bajt 255. Czy pętla while ((b = in.read()) != -1) zatrzyma się na nim?', ['Tak, bo 255 to -1', 'Tak, poleci wyjątek', 'Nie, bo b jest int i ma 255', 'Nie, bo pominie ten bajt'], 'Byłoby źle, gdyby b było typu byte. Wtedy 255 zmieniłoby się w -1.'),
    78: Q('A', 'Zamieniasz bajty na char bez Reader i wszystko działa. Dla jakiego tekstu?', ['Tylko dla liter bez polskich znaków', 'Dla każdego', 'Dla emoji', 'Dla krótkiego'], 'Zwykła litera to 1 bajt, więc się udaje. Pierwsze „ą” pokaże błąd.'),
    79: Q('B', 'Kto zamienia litery na bajty, gdy piszesz przez Writer do pliku?', ['Ty, przez getBytes()', 'Writer, według swojego kodowania', 'System operacyjny', 'Nikt, w pliku są litery'], 'W OutputStream musisz zrobić to sam, zanim wywołasz write().'),
    80: Q('D', 'Kolega widzi „krzaki” i chce zamienić je przez replace(). Co mu poradzisz?', ['Dodać więcej replace()', 'Usunąć polskie litery', 'Zmienić czcionkę', 'Poprawić kodowanie przy odczycie'], 'Zamiana liter leczy objaw i zawsze którąś pominie. Przyczyna to złe kodowanie.'),
    81: Q('B', 'Co daje sam obiekt File?', ['Treść pliku', 'Nazwę, ścieżkę i rozmiar', 'Strumień bajtów', 'Kopię pliku'], 'Nie otwiera pliku. Treść czytasz przez strumień albo klasę Files.'),
    82: Q('C', 'System.out to PrintStream. Do której rodziny należy?', ['Do znaków, bo wypisuje tekst', 'Do żadnej', 'Do bajtów, bo dziedziczy po OutputStream', 'Do kolekcji'], 'Tekst zamienia na bajty w środku. Stąd „krzaki” w konsoli, gdy okno ma inne kodowanie.'),
    83: Q('A', 'Piszesz metodę, która liczy słowa. Jaki parametr ułatwi test?', ['Reader', 'Ścieżka do pliku', 'FileReader', 'Rozmiar pliku'], 'W programie podasz plik, a w teście StringReader. FileReader zmusza do tworzenia pliku.'),
    84: Q('A', 'Metoda czyta z InputStream. Ile zmienisz, gdy dane zamiast z pliku przyjdą z sieci?', ['W metodzie nic', 'Wszystko', 'Pętlę i warunek', 'Trzeba nowej klasy'], 'Każde źródło daje ten sam typ. Podajesz tylko inny obiekt.'),
    85: Q('C', 'Potrzebujesz bajtów z samego końca dużego pliku. Czemu zwykły strumień jest słaby?', ['Czyta od końca', 'Nie otworzy dużego pliku', 'Musi przejść przez wszystko po drodze', 'Psuje bajty'], 'Do skakania po pliku służy RandomAccessFile z metodą seek().'),
    86: Q('B', 'Która para jest dobra?', ['Zdjęcie .jpg i Reader', 'Plik .csv i Reader', 'Archiwum .zip i Writer', 'Muzyka .mp3 i Reader'], 'CSV to zwykły tekst. Pozostałe to bajty, które nie są literami.'),
    87: Q('D', 'Czemu warto testować zapis na słowie „żółć”, a nie na „test”?', ['Jest krótsze', 'Java go nie zna', 'Zajmuje jeden bajt', 'Pokaże złe kodowanie'], 'Zwykłe litery wyglądają tak samo w prawie każdym kodowaniu, więc ukryją błąd.'),
    88: Q('D', 'Program uruchamia inny program i chce przeczytać, co tamten wypisał. Czym?', ['Plikiem .class', 'Metodą println()', 'Nie da się', 'Strumieniem z process.getInputStream()'], 'Dla czytającego to zwykły strumień bajtów, taki jak z pliku.'),
    89: Q('D', 'Aplikacja ma działać po polsku, grecku i japońsku. Jakie kodowanie wybrać?', ['ISO-8859-1', 'US-ASCII', 'Osobne dla każdego języka', 'UTF-8'], 'Ma znaki wszystkich języków. Pozostałe znają tylko część, więc nie zmieszasz języków w jednym pliku.'),
    90: Q('D', 'Co warto wpisać zawsze, gdy czytasz lub piszesz tekst?', ['Rozmiar pliku', 'Datę', 'Liczbę wierszy', 'Kodowanie'], 'Czytający i piszący muszą używać tego samego.'),
    91: Q('D', 'Plik ma 50 GB, a komputer 16 GB pamięci. Jak go przetworzyć?', ['readAllBytes()', 'Wczytać do String', 'Nie da się', 'Czytać strumieniem po kawałku'], 'W pamięci jest zawsze tylko mała porcja. Pierwsze dwa sposoby skończą się błędem.'),
    92: Q('D', 'W zadaniu masz „przefiltruj listę osób”. Który strumień jest potrzebny?', ['InputStream', 'OutputStream', 'Reader', 'stream() z listy'], 'Dane są już w pamięci. Klasy z java.io przydadzą się dopiero, gdy trzeba je skądś wczytać.'),
    93: Q('B', 'Użytkownik wysyła na serwer zdjęcie. Co dostaje twój kod?', ['Reader', 'InputStream', 'String', 'Writer'], 'Zdjęcie to bajty. Zamiana na napis by je zepsuła.'),
    94: Q('C', 'Zapisujesz raport z polskimi nazwami. Co wybierzesz?', ['OutputStream i write(liczba)', 'ByteArrayInputStream', 'Writer z UTF-8', 'Reader z UTF-8'], 'Writer przyjmie napisy i zamieni je na bajty. Reader tylko czyta.'),
    95: Q('B', 'InputStreamReader ma w nazwie i Stream, i Reader. Czym jest?', ['Strumieniem bajtów', 'Klasą Reader, która bierze bajty ze strumienia', 'Zapisem do pliku', 'Oboma naraz'], 'Ostatnie słowo nazwy mówi, co dostajesz: znaki.'),
    96: Q('C', 'Na Windows nie możesz skasować pliku, który program właśnie przeczytał. Czemu?', ['Plik jest pusty', 'Windows nie kasuje plików', 'Program go nie zamknął', 'Plik jest w UTF-8'], 'Otwarty strumień trzyma plik. Czytaj w try ( ... ), a zamknie się od razu.'),
    97: Q('A', 'Który początek jest najbezpieczniejszy?', ['try (Reader r = ...) {', 'Reader r = ...;', 'Reader r = null;', 'if (r != null) {'], 'Plik zamknie się sam, także po wyjątku. W pozostałych trzeba o tym pamiętać.'),
    98: Q('A', 'Czytasz plik po jednym bajcie i trwa to długo. Co pomaga?', ['Czytać większymi porcjami', 'Zmienić nazwę pliku na krótszą', 'Dodać close() w pętli', 'Zmienić int na long'], 'Każde pytanie do dysku kosztuje. Lepiej pytać rzadziej, a brać więcej, np. 8 tysięcy bajtów.'),
    99: Q('A', 'Ten sam plik otwierasz raz przez InputStream, raz przez Reader. Co się w nim zmienia?', ['Nic', 'Kodowanie', 'Rozmiar', 'Rozszerzenie'], 'Zmienia się tylko to, co dostaje program: raz bajty, raz litery.'),
    100: Q('D', 'Masz wczytać listę imion z pliku. Który plan jest pełny?', ['InputStream i rzutowanie na char', 'Reader bez zamykania', 'Writer i flush()', 'Reader w try ( ... ), z podanym UTF-8'], 'Litery zamiast bajtów, pewne zamknięcie i znane kodowanie.'),
  },
  grafiki: [
    { plik: 'q-wybor', pytania: [7, 8, 24, 25, 60, 86, 93, 94], svg: ['warstwy', { title: 'Jaka klasa do jakich danych?',
      alt: 'Tekst do czytania to Reader, tekst do pisania to Writer, zdjęcie lub archiwum to InputStream i OutputStream, kopiowanie dowolnego pliku też bajty.',
      rows: [{ name: 'czytam tekst', desc: '.txt, .csv, .json', tag: 'Reader', tone: 'ok' }, { name: 'piszę tekst', desc: '.txt, .csv, .json', tag: 'Writer', tone: 'ok' }, { name: 'czytam inne', desc: 'zdjęcie, .zip, muzyka', tag: 'InputStream', tone: 'net' }, { name: 'piszę inne', desc: 'zdjęcie, .zip, muzyka', tag: 'OutputStream', tone: 'net' }], note: 'Kopiujesz plik i nie zaglądasz do środka? Zawsze bajty.' }] },
    { plik: 'q-bajty', pytania: [21, 22, 31, 38, 55, 71], svg: ['warstwy', { title: 'Ile miejsca zajmuje znak?',
      alt: 'k zajmuje 1 bajt i 1 char, ż 2 bajty i 1 char, znak euro 3 bajty i 1 char, emoji 4 bajty i 2 char.',
      rows: [{ name: 'k', desc: 'length() daje 1', tag: '1 bajt', tone: 'ok' }, { name: 'ż', desc: 'length() daje 1', tag: '2 bajty', tone: 'host' }, { name: '€', desc: 'length() daje 1', tag: '3 bajty', tone: 'vio' }, { name: 'emoji', desc: 'length() daje 2', tag: '4 bajty', tone: 'no' }], note: 'Bajty liczone w UTF-8.' }] },
    { plik: 'q-koniec', pytania: [9, 10, 12, 34, 67, 77], svg: ['warstwy', { title: 'W pliku jest bajt 255, a potem koniec',
      alt: 'Zmienna int widzi 255, a potem -1. Zmienna byte widzi -1 już przy bajcie 255 i pętla kończy się za wcześnie.',
      rows: [{ name: 'int, bajt 255', desc: 'liczba od 0 do 255', tag: '255', tone: 'ok' }, { name: 'int, koniec', desc: 'inna niż każdy bajt', tag: '-1', tone: 'ok' }, { name: 'byte, bajt 255', desc: 'zakres tylko do 127', tag: '-1, za wcześnie', tone: 'no' }], note: 'Wynik read() trzymaj w int.' }] },
    { plik: 'q-porcje', pytania: [51, 52, 53, 61], svg: ['przeplyw', { title: 'read(bufor): dane 7, 8, 9, bufor na 2',
      alt: 'Pierwszy odczyt daje 2 i bufor 7 8. Drugi daje 1 i bufor 9 8, gdzie 8 jest stare. Trzeci daje -1.',
      steps: [{ code: 'wynik 2', lines: ['bufor: 7, 8', 'oba nowe'], tone: 'ok' }, { code: 'wynik 1', lines: ['bufor: 9, 8', '8 jest stare'], tone: 'host' }, { code: 'wynik -1', lines: ['koniec', 'danych'], tone: 'no' }],
      note: 'Zapisuj tylko tyle, ile podał wynik: write(bufor, 0, ile).' }] },
    { plik: 'q-kodowanie', pytania: [23, 30, 40, 49, 50, 80], svg: ['warstwy', { title: 'Zapis i odczyt słowa „góra”',
      alt: 'UTF-8 i UTF-8 daje góra. UTF-8 i ISO-8859-1 daje krzaki, które da się naprawić. ASCII i ASCII daje znak zapytania i litera przepada.',
      rows: [{ name: 'UTF-8, UTF-8', desc: 'zapis i odczyt tak samo', tag: 'góra', tone: 'ok' }, { name: 'UTF-8, ISO-8859-1', desc: 'bajty są dobre, odczyt zły', tag: 'gÃ³ra', tone: 'host' }, { name: 'ASCII, ASCII', desc: 'ó przepadło już przy zapisie', tag: 'g?ra', tone: 'no' }], note: '„Krzaki” zwykle da się naprawić, znaku zapytania nie.' }] },
    { plik: 'q-most', pytania: [13, 14, 16, 79, 95], svg: ['przeplyw', { title: 'Pisanie tekstu do pliku',
      alt: 'Program ma tekst ż, OutputStreamWriter zamienia go na bajty 197 i 188, OutputStream zapisuje je w pliku.',
      steps: [{ code: '"ż"', lines: ['tekst', 'w programie'], tone: 'ok' }, { code: 'Writer', lines: ['zamienia', 'według UTF-8'], tone: 'host' }, { code: 'OutputStream', lines: ['bajty', '197 188'], tone: 'net' }, { code: 'plik', lines: ['2 bajty', 'na dysku'], tone: 'net' }],
      note: 'Zamianą zajmuje się OutputStreamWriter.' }] },
    { plik: 'q-zamykanie', pytania: [5, 43, 62, 73, 96, 97], svg: ['warstwy', { title: 'Kiedy plik zostanie zamknięty?',
      alt: 'close na końcu działa tylko bez wyjątku. try z nawiasem działa zawsze. Brak close zostawia plik otwarty.',
      rows: [{ name: 'try (Reader r = ...)', desc: 'także gdy poleci wyjątek', tag: 'zawsze', tone: 'ok' }, { name: 'r.close() na końcu', desc: 'wyjątek przeskoczy tę linię', tag: 'czasem', tone: 'host' }, { name: 'bez close()', desc: 'plik długo jest zajęty', tag: 'nie wiadomo', tone: 'no' }], note: 'Dlatego pliki otwieraj w nawiasie try.' }] },
    { plik: 'q-pamiec', pytania: [17, 18, 26, 28, 41, 42, 83], svg: ['warstwy', { title: 'Strumienie bez pliku',
      alt: 'StringReader czyta z napisu, StringWriter zbiera napis, ByteArrayInputStream czyta z tablicy, ByteArrayOutputStream zbiera tablicę.',
      rows: [{ name: 'z napisu', desc: 'udaje plik tekstowy', tag: 'StringReader', tone: 'ok' }, { name: 'do napisu', desc: 'wynik: toString()', tag: 'StringWriter', tone: 'ok' }, { name: 'z tablicy bajtów', desc: 'ByteArrayInputStream', tag: 'czyta', tone: 'net' }, { name: 'do tablicy bajtów', desc: 'ByteArrayOutputStream', tag: 'toByteArray()', tone: 'net' }], note: 'Przydają się w testach i gdy dane idą dalej bez zapisu na dysk.' }] },
  ],
};
