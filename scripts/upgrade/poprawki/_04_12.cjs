// 04/12 Charset
const M = main => 'import java.nio.charset.*;\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n';
const CS = 'nio.charset.Charset', U = 'nio.charset.StandardCharsets';
const F = ['io.IOException', 'nio.file.Files', 'nio.file.Path'];
const main = body => `public static void main(String[] args) throws IOException {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const main0 = body => main(body).replace(' throws IOException', '');
const STRICT = `static String decode(byte[] bytes, Charset charset) throws CharacterCodingException {
    return charset.newDecoder().decode(ByteBuffer.wrap(bytes)).toString(); // błędne bajty: wyjątek
}`;
const SI = ['nio.ByteBuffer', 'nio.charset.CharacterCodingException', CS, U];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Plik zawiera tylko bajty. Żeby zobaczyć w nich litery, trzeba wiedzieć, który bajt oznacza którą. Mówi o tym kodowanie, w Javie `Charset`. Gdy zapis i odczyt używają innego kodowania, zamiast „żółw” widać krzaczki.' },
    { naglowek: 'Czym jest Charset — i czym NIE jest', nowyNaglowek: 'Kodowanie to przepis', tekst: '`Charset` to przepis na zamianę znaków w bajty i z powrotem. `String` w programie jest już tekstem i kodowania nie wybierasz. Potrzebujesz go dopiero przy zapisie, odczycie i wysyłaniu przez sieć.\n\nPlik tekstowy nie mówi, w jakim jest kodowaniu. Musisz to wiedzieć od tego, kto go zapisał.' },
    { naglowek: 'Charset jako alfabet Morse\'a kontra alfabet Braille\'a', nowyNaglowek: 'Szyfr z dwoma kluczami', tekst: 'Umawiacie się z kolegą, że 1 to A, a 2 to B. Ktoś trzeci używa innej listy, na której 1 to K. Dostaje tę samą kartkę z liczbami i czyta co innego. Kartka jest w porządku, tylko lista jest nie ta.' },
    { naglowek: 'Ten sam znak, różna liczba bajtów w różnych kodowaniach', nowyNaglowek: 'Jedna litera, różne bajty', tekst: 'Litera „ą” zapisana szesnastkowo. Znaki zapytania pojawiają się, gdy kodowanie takiej litery nie zna.', kod: `kodowanie       "a"    "ą"
UTF-8           61     c4 85
windows-1250    61     b9
ISO-8859-2      61     b1
ISO-8859-1      61     nie zna, zapisze ?
US-ASCII        61     nie zna, zapisze ?`, grafika: { plik: 'dlugosc', svg: ['warstwy', {
      title: 'Ile bajtów zajmuje znak w UTF-8?',
      alt: 'a jeden bajt, ą dwa, euro trzy, emoji cztery.',
      rows: [{ name: 'a', desc: 'litery bez ogonków, cyfry, spacja', tag: '1 bajt', tone: 'ok' }, { name: 'ą', desc: 'polskie litery i wiele innych', tag: '2 bajty', tone: 'net' }, { name: '€', desc: 'waluty, znaki chińskie', tag: '3 bajty', tone: 'host' }, { name: 'emoji', desc: 'buźki i rzadkie znaki', tag: '4 bajty', tone: 'vio' }],
      note: '„żółw” ma 4 znaki i 7 bajtów.' }] } },
    { naglowek: 'Zapis i odczyt z jawnym kodowaniem', nowyNaglowek: 'Zapis i odczyt', tekst: 'Metody `Files` same używają UTF-8. Drugi argument przydaje się, gdy plik jest w innym kodowaniu.', kod: `Path nowy = Path.of("nowy.txt");
Files.writeString(nowy, "Zażółć gęślą jaźń");   // UTF-8
String tekst = Files.readString(nowy);          // UTF-8

// stary plik z polskiego Windows
Charset win = Charset.forName("windows-1250");
String stary = Files.readString(Path.of("stary.txt"), win);` },
    { naglowek: 'Praktyczny przypadek: demonstracja mojibake', nowyNaglowek: 'Praktyka: skąd się biorą krzaczki', tekst: 'Te same bajty, dwa różne odczyty:', kod: `byte[] bajty = "żółw".getBytes(StandardCharsets.UTF_8);

String dobry = new String(bajty, StandardCharsets.UTF_8);
String zly = new String(bajty, Charset.forName("windows-1250"));

System.out.println(dobry); // żółw
System.out.println(zly);   // ĹĽĂłĹ‚w` },
    { naglowek: 'Dlaczego UTF-8 odczytane jako ISO-8859-1 daje krzaki', nowyNaglowek: 'Co dokładnie się psuje', tekst: '1. „ó” w UTF-8 to dwa bajty: `c3 b3`.\n2. Stare kodowania, jak ISO-8859-1, mają jeden bajt na znak.\n3. Odczytają więc `c3` jako „Ã”, a `b3` jako „³”.\n4. Zamiast „ó” widzisz „Ã³”.\n\nTakie krzaczki często da się cofnąć: zamień je na bajty tym samym złym kodowaniem i odczytaj właściwym. Nie da się, gdy w tekście jest już `?` albo `�`, bo prawdziwe bajty przepadły.', grafika: { plik: 'krzaki', svg: ['przeplyw', {
      title: 'Jak „ó” zamienia się w „Ã³”',
      alt: 'ó w UTF-8 to c3 b3, odczytane jako ISO-8859-1 daje dwa znaki.',
      steps: [{ code: '"ó"', lines: ['jeden znak'], tone: 'ok' }, { code: 'c3 b3', lines: ['zapis UTF-8:', '2 bajty'], tone: 'net' }, { code: '"Ã³"', lines: ['odczyt ISO-8859-1:', '2 znaki'], tone: 'no' }],
      note: 'Bajty są dobre. Zły jest tylko sposób czytania.' }] } },
    { naglowek: 'Charset.defaultCharset() zależy od systemu operacyjnego', nowyNaglowek: 'Domyślne kodowanie zmieniło się w Javie 18', tekst: 'Niektóre metody, np. `new FileReader("a.txt")` i `tekst.getBytes()`, używają kodowania domyślnego:\n- do Javy 17: takiego, jakie ma system, czyli na polskim Windows zwykle windows-1250,\n- od Javy 18: UTF-8 na każdym systemie, chyba że ktoś zmieni to ustawieniem przy starcie.\n\nMetody z `Files`, np. `readString()`, używały UTF-8 od początku.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Plik CSV z Excela, w którym zamiast „ł” są dziwne znaki.\n- Dane ze starego systemu firmowego.\n- Strona albo API, które źle podaje kodowanie.\n- Stary program na Javie 8, który działa inaczej na Windows i na serwerze z Linuksem.' },
    { naglowek: 'Pułapka: poleganie na domyślnym kodowaniu platformy', nowyNaglowek: 'Pułapka: „u mnie działa”', tekst: 'Program na Javie 8 zapisuje plik na komputerze z Windows, a czyta na serwerze z Linuksem. Każda strona używa innego domyślnego kodowania i polskie litery się psują. Testy na jednym komputerze tego nie pokażą.' },
    { naglowek: 'Odczyt/zapis bez jawnego Charset', nowyNaglowek: 'Kod zależny od wersji Javy', tekst: 'Ten sam kod daje inny wynik w Javie 8 i 21, gdy działa na Windows.', kod: `// Java 8 na polskim Windows: windows-1250
// Java 21: UTF-8
Reader reader = new FileReader("dane.txt");
byte[] bajty = tekst.getBytes();` },
    { naglowek: 'Naprawa: zawsze jawny StandardCharsets.UTF_8', nowyNaglowek: 'Naprawa: podaj kodowanie', tekst: 'Teraz wynik jest taki sam wszędzie, a czytelnik kodu widzi, o co chodziło.', kod: `Reader reader = new FileReader("dane.txt", StandardCharsets.UTF_8); // Java 11+
byte[] bajty = tekst.getBytes(StandardCharsets.UTF_8);
String tekst2 = new String(bajty, StandardCharsets.UTF_8);` },
    { naglowek: 'Które kodowanie wybrać', tekst: '- Nowe pliki i komunikacja: UTF-8. Zna wszystkie znaki.\n- Cudzy plik: to, w którym został zapisany. W Polsce bywa to `windows-1250` albo `ISO-8859-2`.\n- ISO-8859-1 nie zna większości polskich liter. Ma tylko „ó”.\n- Nie wiesz: zapytaj nadawcę. Zgadywanie bywa zawodne.' },
    { naglowek: 'Katalog: StandardCharsets i podstawowe operacje kodowania', nowyNaglowek: 'Najważniejsze metody', tekst: 'Wybór kodowania:\n- `StandardCharsets.UTF_8` i kilka innych gotowych stałych,\n- `Charset.forName("windows-1250")`: po nazwie,\n- `Charset.isSupported(nazwa)`: czy Java je zna.\n\nZamiana:\n- `tekst.getBytes(charset)`: na bajty,\n- `new String(bajty, charset)`: na tekst.\n\nCo przy błędzie?\n- `getBytes()`, `new String()`, `InputStreamReader` i `OutputStreamWriter` po cichu wstawią `?` albo `�`,\n- `Files.readString()` i `Files.writeString()` rzucą wyjątek,\n- `charset.newDecoder().decode(bufor)` też rzuci wyjątek.', kod: `byte[] zle = {(byte) 0xB9}; // „ą” w windows-1250

System.out.println(new String(zle, StandardCharsets.UTF_8)); // �

try {
    StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(zle));
} catch (CharacterCodingException e) {
    System.out.println("to nie jest UTF-8");
}` },
    { naglowek: 'Podsumowanie', tekst: 'Kodowanie zamienia znaki w bajty i z powrotem. Zapis i odczyt muszą używać tego samego. Wybieraj UTF-8 i wpisuj je wprost, zwłaszcza w kodzie dla Javy starszej niż 18. Krzaczki typu „Ã³” często da się odwrócić, a znaków `?` i `�` już nie.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Dla czterech kodowań: UTF-8, ISO-8859-1, US-ASCII i UTF-16, wypisz nazwę i liczbę bajtów, jaką zajmie w nich tekst „kot”.', hint: 'Stałe są w StandardCharsets. UTF-16 da 8: po 2 bajty na literę i 2 bajty znacznika na początku.', solution: imp(CS, U) + main0(`Charset[] charsets = {StandardCharsets.UTF_8, StandardCharsets.ISO_8859_1,
        StandardCharsets.US_ASCII, StandardCharsets.UTF_16};
for (Charset charset : charsets) {
    System.out.println(charset.name() + " " + "kot".getBytes(charset).length); // 3, 3, 3, 8
}`) },
    2: { prompt: 'Wypisz domyślne kodowanie Javy i kodowanie systemu. Od jakiej wersji Javy mogą się różnić?', hint: 'Charset.defaultCharset() i System.getProperty("native.encoding"). Od Javy 18 domyślne to UTF-8.', solution: imp(CS) + main0(`System.out.println("wersja Javy: " + Runtime.version().feature());
System.out.println("domyślne:    " + Charset.defaultCharset());
System.out.println("systemowe:   " + System.getProperty("native.encoding")); // na Windows np. Cp1250`) },
    3: { prompt: 'Zamień „żółw” na bajty UTF-8. Wypisz je szesnastkowo oraz liczbę znaków i bajtów.', hint: 'HexFormat.ofDelimiter(" ").formatHex(bajty). Zwykłe Arrays.toString() pokaże liczby ujemne.', solution: imp(U, 'util.HexFormat') + main0(`String text = "żółw";
byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
System.out.println(HexFormat.ofDelimiter(" ").formatHex(bytes)); // c5 bc c3 b3 c5 82 77
System.out.println(text.length() + " znaki, " + bytes.length + " bajtów"); // 4 znaki, 7 bajtów`) },
    4: { prompt: 'Zamień „Śląsk” na bajty i z powrotem: raz w UTF-8, raz w US-ASCII. Porównaj z oryginałem.', hint: 'US-ASCII nie zna „Ś” i „ą”, więc zapisze znaki zapytania.', solution: imp(CS, U) + main0(`String text = "Śląsk";
for (Charset charset : new Charset[]{StandardCharsets.UTF_8, StandardCharsets.US_ASCII}) {
    String back = new String(text.getBytes(charset), charset);
    System.out.println(charset + ": " + back + " " + back.equals(text)); // Śląsk true, ?l?sk false
}`) },
    5: { prompt: 'Zapisz „żółw” do pliku w UTF-8 i odczytaj go jako windows-1250. Wypisz wynik i liczbę znaków.', hint: 'Każdy bajt stanie się osobnym znakiem, więc z 4 znaków zrobi się 7.', solution: imp(...F, CS) + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "żółw");
String broken = Files.readString(file, Charset.forName("windows-1250"));
System.out.println(broken + " " + broken.length()); // ĹĽĂłĹ‚w 7
Files.delete(file);`) },
    6: { prompt: 'Porównaj liczbę bajtów w UTF-8 i windows-1250 dla tekstów „kot”, „żółć” i „€”.', hint: 'windows-1250 zawsze używa 1 bajtu na znak. „€” w UTF-8 zajmuje 3 bajty.', solution: imp(CS, U) + main0(`Charset win = Charset.forName("windows-1250");
for (String text : new String[]{"kot", "żółć", "€"}) {
    System.out.println(text + " " + text.getBytes(StandardCharsets.UTF_8).length
            + " " + text.getBytes(win).length); // 3 3, 8 4, 3 1
}`) },
    7: { prompt: 'Zapisz polski tekst w windows-1250. Odczytaj raz z właściwym kodowaniem, raz bez podawania go. Co zrobi Files.readString()?', hint: 'Bez drugiego argumentu czyta UTF-8 i rzuci MalformedInputException, zamiast oddać krzaczki.', solution: imp(...F, CS, 'nio.charset.MalformedInputException') + main(`Charset win = Charset.forName("windows-1250");
Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "Gęś", win);
System.out.println(Files.readString(file, win)); // Gęś
try {
    Files.readString(file);
} catch (MalformedInputException e) {
    System.out.println("to nie jest UTF-8");
}
Files.delete(file);`) },
    8: { prompt: 'Zapisz dwa wiersze przez OutputStreamWriter i odczytaj je przez BufferedReader na InputStreamReader. W obu podaj UTF-8.', hint: 'Kodowanie to drugi argument konstruktora.', solution: imp(...F, 'io.BufferedReader', 'io.InputStreamReader', 'io.OutputStreamWriter', U) + main(`Path file = Files.createTempFile("zad", ".txt");
try (var writer = new OutputStreamWriter(Files.newOutputStream(file), StandardCharsets.UTF_8)) {
    writer.write("pierwszy ąę\\ndrugi żź\\n");
}
try (var reader = new BufferedReader(new InputStreamReader(Files.newInputStream(file), StandardCharsets.UTF_8))) {
    String line;
    while ((line = reader.readLine()) != null) System.out.println(line);
}
Files.delete(file);`) },
    9: { prompt: 'Zapisz „Kraków” w US-ASCII: raz przez getBytes(), raz przez Files.writeString(). Porównaj, co się dzieje z „ó”.', hint: 'Pierwsza metoda po cichu wstawi „?”. Druga rzuci UnmappableCharacterException.', solution: imp(...F, U, 'nio.charset.UnmappableCharacterException') + main(`byte[] bytes = "Kraków".getBytes(StandardCharsets.US_ASCII);
System.out.println(new String(bytes, StandardCharsets.US_ASCII)); // Krak?w
Path file = Files.createTempFile("zad", ".txt");
try {
    Files.writeString(file, "Kraków", StandardCharsets.US_ASCII);
} catch (UnmappableCharacterException e) {
    System.out.println("nie da się zapisać tej litery");
}
Files.delete(file);`) },
    10: { prompt: 'Sprawdź, czy Java zna kodowania „UTF-8”, „Cp1250” i „nie-ma”. Potem pobierz nieznane przez forName().', hint: 'isSupported() zwraca false, a forName() rzuca UnsupportedCharsetException.', solution: imp(CS, 'nio.charset.UnsupportedCharsetException') + main0(`for (String name : new String[]{"UTF-8", "Cp1250", "nie-ma"}) {
    System.out.println(name + " " + Charset.isSupported(name)); // true, true, false
}
System.out.println(Charset.forName("Cp1250")); // windows-1250, to ta sama strona kodowa
try {
    Charset.forName("nie-ma");
} catch (UnsupportedCharsetException e) {
    System.out.println("nieznane: " + e.getCharsetName());
}`) },
    11: { prompt: 'Sprawdź, które kodowania zachowają „źrebię”: UTF-8, UTF-16, windows-1250, ISO-8859-2 i ISO-8859-1.', hint: 'Zamień na bajty i z powrotem, potem porównaj. Jedno z nich zawiedzie.', solution: imp(CS, U) + main0(`String text = "źrebię";
for (String name : new String[]{"UTF-8", "UTF-16", "windows-1250", "ISO-8859-2", "ISO-8859-1"}) {
    Charset charset = Charset.forName(name);
    String back = new String(text.getBytes(charset), charset);
    System.out.println(name + " " + back.equals(text)); // tylko ISO-8859-1: false
}`).replace('X', 'X') },
    12: { prompt: 'Napisz looksBroken(tekst): true, gdy tekst zawiera „�” albo typowe ślady pomyłki: „Ã³”, „Å¼”, „Ä…” lub „Ĺ‚”. Nie znasz oryginału.', hint: 'To tylko podejrzenie, a nie dowód. Szukaj przez contains().', solution: `static boolean looksBroken(String text) {
    for (String trace : new String[]{"\\uFFFD", "Ã³", "Å¼", "Ä…", "Ĺ‚"}) {
        if (text.contains(trace)) return true;
    }
    return false;
}

` + main0(`System.out.println(looksBroken("żółw"));      // false
System.out.println(looksBroken("KrakÃ³w"));  // true
System.out.println(looksBroken("Krak\\uFFFDw")); // true`) },
    13: { prompt: 'Tekst w UTF-8 odczytano jako ISO-8859-1. Napraw go. Sprawdź potem, czy da się naprawić pomyłkę w drugą stronę: windows-1250 odczytane jako UTF-8.', hint: 'Zamień krzaczki na bajty tym samym złym kodowaniem. W drugim przypadku zostają znaki „�” i nie ma czego odzyskać.', solution: imp(CS, U) + main0(`Charset latin = StandardCharsets.ISO_8859_1, utf = StandardCharsets.UTF_8, win = Charset.forName("windows-1250");
String text = "żółw";
String broken = new String(text.getBytes(utf), latin);
System.out.println(new String(broken.getBytes(latin), utf)); // żółw

String lost = new String(text.getBytes(win), utf);
System.out.println(new String(lost.getBytes(utf), win).equals(text)); // false`) },
    14: { prompt: 'Zapisz „Hello 123” w US-ASCII, ISO-8859-1, windows-1250 i UTF-8. Sprawdź, czy bajty są takie same. Dodaj „ó” i sprawdź ponownie bez US-ASCII.', hint: 'Arrays.equals(). Zwykłe litery i cyfry mają w tych kodowaniach ten sam numer.', solution: imp(CS, U, 'util.Arrays') + `static boolean sameAsUtf8(String text, Charset charset) {
    return Arrays.equals(text.getBytes(StandardCharsets.UTF_8), text.getBytes(charset));
}

` + main0(`Charset win = Charset.forName("windows-1250");
System.out.println(sameAsUtf8("Hello 123", StandardCharsets.US_ASCII));   // true
System.out.println(sameAsUtf8("Hello 123", StandardCharsets.ISO_8859_1)); // true
System.out.println(sameAsUtf8("Hello 123", win));                         // true
System.out.println(sameAsUtf8("ó", StandardCharsets.ISO_8859_1));         // false
System.out.println(sameAsUtf8("ó", win));                                 // false`) },
    15: { prompt: 'Plik z Windows zaczyna się od niewidocznego znacznika BOM: bajtów ef bb bf. Odczytaj go jako UTF-8, pokaż, że equals() zawodzi, i usuń znacznik.', hint: 'Po odczycie to znak \\uFEFF na początku. strip() go nie usunie.', solution: imp(U) + `static String withoutBom(String text) {
    return text.startsWith("\\uFEFF") ? text.substring(1) : text;
}

` + main0(`byte[] bytes = {(byte) 0xEF, (byte) 0xBB, (byte) 0xBF, 'i', 'd'};
String text = new String(bytes, StandardCharsets.UTF_8);
System.out.println(text.length() + " " + text.equals("id"));  // 3 false
System.out.println(text.strip().equals("id"));                // false
System.out.println(withoutBom(text).equals("id"));            // true`) },
    16: { prompt: 'Wypisz nazwę i pozostałe nazwy (aliasy) kodowań windows-1250 i ISO-8859-2. Sprawdź, że „latin1” to nie jest polskie kodowanie.', hint: 'charset.aliases(). „latin1” to ISO-8859-1, a polskie litery ma ISO-8859-2, czyli latin2.', solution: imp(CS, 'util.TreeSet') + main0(`for (String name : new String[]{"windows-1250", "ISO-8859-2"}) {
    Charset charset = Charset.forName(name);
    System.out.println(charset.name() + " " + new TreeSet<>(charset.aliases()));
}
System.out.println(Charset.forName("latin1")); // ISO-8859-1
System.out.println(Charset.forName("latin2")); // ISO-8859-2`) },
    17: { prompt: 'Dla emoji „😀” wypisz length(), liczbę prawdziwych znaków i liczbę bajtów UTF-8. Zobacz, co zostanie po windows-1250.', hint: 'codePointCount(0, length()) policzy znak jako jeden. W kodzie możesz zapisać go jako "\\uD83D\\uDE00".', solution: imp(CS, U) + main0(`String emoji = "\\uD83D\\uDE00";
System.out.println(emoji.length());                                // 2
System.out.println(emoji.codePointCount(0, emoji.length()));       // 1
System.out.println(emoji.getBytes(StandardCharsets.UTF_8).length); // 4
Charset win = Charset.forName("windows-1250");
System.out.println(new String(emoji.getBytes(win), win)); // ?`) },
    18: { prompt: 'Zapisz „Pchnąć w tę łódź jeża” do dwóch plików: UTF-8 i windows-1250. Porównaj rozmiary i wyjaśnij różnicę. Co zrobi zapis w ISO-8859-1?', hint: 'Różnica to liczba polskich liter. ISO-8859-1 nie zna np. „ą”, więc poleci wyjątek.', solution: imp(...F, CS, U, 'nio.charset.UnmappableCharacterException') + main(`String text = "Pchnąć w tę łódź jeża";
Path utf = Files.createTempFile("zad", ".txt"), win = Files.createTempFile("zad", ".txt");
Files.writeString(utf, text);
Files.writeString(win, text, Charset.forName("windows-1250"));
System.out.println(Files.size(utf) + " " + Files.size(win)); // 28 21, bo 7 polskich liter
try {
    Files.writeString(utf, text, StandardCharsets.ISO_8859_1);
} catch (UnmappableCharacterException e) {
    System.out.println("ISO-8859-1 nie zna tych liter");
}
Files.delete(utf);
Files.delete(win);`) },
    19: { prompt: 'Spośród wszystkich kodowań Javy wypisz jednobajtowe, które znają wszystkie polskie litery. Pomiń te, które nie umieją zapisywać.', hint: 'Charset.availableCharsets().values(), canEncode(), newEncoder().maxBytesPerChar() == 1 i newEncoder().canEncode("ąćęłńóśźż").', solution: imp(CS) + main0(`for (Charset charset : Charset.availableCharsets().values()) {
    if (!charset.canEncode()) continue;
    var encoder = charset.newEncoder();
    if (encoder.maxBytesPerChar() == 1 && encoder.canEncode("ąćęłńóśźżĄĆĘŁŃÓŚŹŻ")) {
        System.out.println(charset); // m.in. ISO-8859-2, windows-1250, IBM852
    }
}`) },
    20: { prompt: 'Napisz read(plik): czyta UTF-8, a gdy się nie uda, windows-1250. Sprawdź na plikach w obu kodowaniach.', hint: 'Files.readString() rzuca CharacterCodingException przy błędnych bajtach.', solution: imp(...F, 'nio.charset.CharacterCodingException', CS) + `static final Charset WIN = Charset.forName("windows-1250");

static String read(Path file) throws IOException {
    try {
        return Files.readString(file);
    } catch (CharacterCodingException e) {
        return Files.readString(file, WIN);
    }
}

` + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "gęś w UTF-8");
System.out.println(read(file));
Files.writeString(file, "gęś z Windows", WIN);
System.out.println(read(file));
Files.delete(file);`) },
    21: { prompt: 'Napisz detect(bajty, kandydaci...): pierwszy Charset, który odczyta bajty bez błędu, albo null. Pokaż, że wynik zależy od kolejności kandydatów.', hint: 'ISO-8859-1 przyjmie każde bajty, więc na początku listy wygra zawsze. Daj UTF-8 pierwsze.', solution: imp(...SI) + `static Charset detect(byte[] bytes, Charset... candidates) {
    for (Charset charset : candidates) {
        try {
            decode(bytes, charset);
            return charset;
        } catch (CharacterCodingException e) {
            // to nie to kodowanie, próbuj dalej
        }
    }
    return null;
}

${STRICT}

` + main0(`byte[] bytes = "żółw".getBytes(StandardCharsets.UTF_8);
Charset utf = StandardCharsets.UTF_8, latin = StandardCharsets.ISO_8859_1, ascii = StandardCharsets.US_ASCII;
System.out.println(detect(bytes, ascii, utf, latin)); // UTF-8
System.out.println(detect(bytes, latin, utf));        // ISO-8859-1, źle!
System.out.println(detect(bytes, ascii));             // null`) },
    22: { prompt: 'Napisz convert(z, kodowanieZ, do, kodowanieDo). Zamień plik z windows-1250 na UTF-8 i sprawdź treść. Potem spróbuj zapisać emoji w windows-1250.', hint: 'readString() z pierwszym kodowaniem, writeString() z drugim. Przy emoji poleci wyjątek i to dobrze.', solution: imp(...F, CS, U, 'nio.charset.UnmappableCharacterException') + `static void convert(Path in, Charset from, Path out, Charset to) throws IOException {
    Files.writeString(out, Files.readString(in, from), to);
}

` + main(`Charset win = Charset.forName("windows-1250"), utf = StandardCharsets.UTF_8;
Path in = Files.createTempFile("zad", ".txt"), out = Files.createTempFile("zad", ".txt");
Files.writeString(in, "Zażółć gęślą jaźń", win);
convert(in, win, out, utf);
System.out.println(Files.readString(out)); // Zażółć gęślą jaźń
Files.writeString(in, "\\uD83D\\uDE00");
try {
    convert(in, utf, out, win);
} catch (UnmappableCharacterException e) {
    System.out.println("windows-1250 nie zna emoji");
}
Files.delete(in);
Files.delete(out);`) },
    23: { prompt: 'Napisz isUtf8(bajty) bez dekodera: sprawdź, czy po każdym pierwszym bajcie znaku jest właściwa liczba bajtów postaci 10xxxxxx. Rzadkie zakazane przypadki pomiń.', hint: '0xxxxxxx: sam. 110xxxxx: jeszcze 1. 1110xxxx: jeszcze 2. 11110xxx: jeszcze 3. Bajt zamień na int przez & 0xFF.', solution: imp(CS, U) + `static boolean isUtf8(byte[] bytes) {
    int i = 0;
    while (i < bytes.length) {
        int first = bytes[i++] & 0xFF;
        int more;
        if (first >> 7 == 0b0) more = 0;
        else if (first >> 5 == 0b110) more = 1;
        else if (first >> 4 == 0b1110) more = 2;
        else if (first >> 3 == 0b11110) more = 3;
        else return false;
        for (int k = 0; k < more; k++) {
            if (i == bytes.length || (bytes[i++] & 0xFF) >> 6 != 0b10) return false;
        }
    }
    return true;
}

` + main0(`System.out.println(isUtf8("żółw € \\uD83D\\uDE00".getBytes(StandardCharsets.UTF_8))); // true
System.out.println(isUtf8("żółw".getBytes(Charset.forName("windows-1250"))));     // false
System.out.println(isUtf8(new byte[]{(byte) 0xC5}));                             // false, ucięty znak`) },
    24: { prompt: 'Zdekoduj bajt 0x80 jako UTF-8: przez new String() i przez newDecoder(). Porównaj wyniki.', hint: 'Znak nie może zaczynać się od 10xxxxxx. Dekoder rzuci MalformedInputException.', solution: imp('nio.ByteBuffer', 'nio.charset.CharacterCodingException', U) + main0(`byte[] bytes = {(byte) 0x80};
System.out.println(new String(bytes, StandardCharsets.UTF_8).equals("\\uFFFD")); // true, czyli znak �
try {
    StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes));
} catch (CharacterCodingException e) {
    System.out.println(e.getClass().getSimpleName()); // MalformedInputException
}`) },
    25: { prompt: 'Przejrzyj katalog i przy każdym pliku wypisz „UTF-8” albo „inne”, alfabetycznie. Przygotuj po jednym pliku każdego rodzaju.', hint: 'Files.list() w try ( ... ), a potem pętla for z readString() w try i catch.', solution: imp(...F, 'nio.charset.CharacterCodingException', CS, 'util.List', 'util.stream.Stream') + `static void report(Path dir) throws IOException {
    List<Path> files;
    try (Stream<Path> list = Files.list(dir)) {
        files = list.filter(Files::isRegularFile).sorted().toList();
    }
    for (Path file : files) {
        String result = "UTF-8";
        try {
            Files.readString(file);
        } catch (CharacterCodingException e) {
            result = "inne";
        }
        System.out.println(file.getFileName() + " " + result);
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path a = Files.writeString(dir.resolve("a.txt"), "gęś");
Path b = Files.writeString(dir.resolve("b.txt"), "gęś", Charset.forName("windows-1250"));
report(dir); // a.txt UTF-8, b.txt inne
Files.delete(a);
Files.delete(b);
Files.delete(dir);`) },
    26: { prompt: 'Zmień kodowanie dużego pliku bez wczytywania go w całości. Sprawdź to na 10 000 wierszy z polskimi literami.', hint: 'Files.newBufferedReader(plik, z), Files.newBufferedWriter(plik, do) i reader.transferTo(writer).', solution: imp(...F, 'io.Reader', 'io.Writer', CS, U) + `static void convert(Path in, Charset from, Path out, Charset to) throws IOException {
    try (Reader reader = Files.newBufferedReader(in, from);
         Writer writer = Files.newBufferedWriter(out, to)) {
        reader.transferTo(writer); // przepisuje po kawałku
    }
}

` + main(`Charset win = Charset.forName("windows-1250");
Path in = Files.createTempFile("zad", ".txt"), out = Files.createTempFile("zad", ".txt");
String text = "zażółć gęślą jaźń\\n".repeat(10_000);
Files.writeString(in, text, win);
convert(in, win, out, StandardCharsets.UTF_8);
System.out.println(Files.readString(out).equals(text)); // true
System.out.println(Files.size(in) + " " + Files.size(out)); // 180000 270000
Files.delete(in);
Files.delete(out);`) },
    27: { prompt: 'Dla tekstu „żółć äüß €” i kodowań UTF-8, ISO-8859-1, windows-1250 i US-ASCII wypisz znaki, których nie da się zapisać.', hint: 'charset.newEncoder().canEncode(znak) odpowie bez zapisywania.', solution: imp(CS) + `static String lost(String text, Charset charset) {
    var encoder = charset.newEncoder();
    StringBuilder result = new StringBuilder();
    for (char c : text.toCharArray()) {
        if (!encoder.canEncode(c)) result.append(c);
    }
    return result.toString();
}

` + main0(`for (String name : new String[]{"UTF-8", "ISO-8859-1", "windows-1250", "US-ASCII"}) {
    System.out.println(name + ": " + lost("żółć äüß €", Charset.forName(name)));
}
// UTF-8: nic, ISO-8859-1: żłć€, windows-1250: nic, US-ASCII: żółćäüß€`) },
    28: { prompt: 'Zapisz „żółw” w US-ASCII tak, żeby nieznane litery zamieniły się na „#” zamiast „?”. Porównaj z getBytes().', hint: 'newEncoder().onUnmappableCharacter(CodingErrorAction.REPLACE).replaceWith(new byte[]{\'#\'}).', solution: imp('nio.ByteBuffer', 'nio.CharBuffer', 'nio.charset.CharacterCodingException', 'nio.charset.CodingErrorAction', U) + `public static void main(String[] args) throws CharacterCodingException {
    ByteBuffer buffer = StandardCharsets.US_ASCII.newEncoder()
        .onUnmappableCharacter(CodingErrorAction.REPLACE)
        .replaceWith(new byte[]{'#'})
        .encode(CharBuffer.wrap("żółw"));
    System.out.println(StandardCharsets.US_ASCII.decode(buffer)); // ###w
    System.out.println(new String("żółw".getBytes(StandardCharsets.US_ASCII), StandardCharsets.US_ASCII)); // ???w
}` },
    29: { prompt: 'Napisz guess(bajty): najpierw sprawdź znacznik BOM (ef bb bf to UTF-8, fe ff lub ff fe to UTF-16), potem poprawność UTF-8, a na końcu przyjmij windows-1250.', hint: 'Porównaj początek tablicy. Ostatni krok to zgadywanie, więc wynik może być błędny.', solution: imp(...SI) + `static boolean startsWith(byte[] bytes, int... prefix) {
    if (bytes.length < prefix.length) return false;
    for (int i = 0; i < prefix.length; i++) {
        if ((bytes[i] & 0xFF) != prefix[i]) return false;
    }
    return true;
}

static Charset guess(byte[] bytes) {
    if (startsWith(bytes, 0xEF, 0xBB, 0xBF)) return StandardCharsets.UTF_8;
    if (startsWith(bytes, 0xFE, 0xFF) || startsWith(bytes, 0xFF, 0xFE)) return StandardCharsets.UTF_16;
    try {
        decode(bytes, StandardCharsets.UTF_8);
        return StandardCharsets.UTF_8;
    } catch (CharacterCodingException e) {
        return Charset.forName("windows-1250");
    }
}

${STRICT}

` + main0(`System.out.println(guess("gęś".getBytes(StandardCharsets.UTF_8)));         // UTF-8
System.out.println(guess("gęś".getBytes(StandardCharsets.UTF_16)));        // UTF-16
System.out.println(guess("gęś".getBytes(Charset.forName("windows-1250")))); // windows-1250
System.out.println(guess("gęś".getBytes(Charset.forName("ISO-8859-2"))));   // windows-1250, pomyłka!`) },
    30: { prompt: 'Połącz trzy pliki w kodowaniach UTF-8, windows-1250 i ISO-8859-2 w jeden UTF-8. Kodowania podaj w mapie, a kolejność plików zachowaj.', hint: 'LinkedHashMap<Path, Charset> pamięta kolejność. Czytaj każdy plik jego kodowaniem.', solution: imp(...F, CS, 'util.ArrayList', 'util.LinkedHashMap', 'util.List', 'util.Map') + `static void merge(Map<Path, Charset> files, Path output) throws IOException {
    List<String> lines = new ArrayList<>();
    for (var entry : files.entrySet()) {
        lines.addAll(Files.readAllLines(entry.getKey(), entry.getValue()));
    }
    Files.write(output, lines);
}

` + main(`Map<Path, Charset> files = new LinkedHashMap<>();
for (String name : List.of("UTF-8", "windows-1250", "ISO-8859-2")) {
    Path file = Files.createTempFile("zad", ".log");
    Files.write(file, List.of("źródło: " + name), Charset.forName(name));
    files.put(file, Charset.forName(name));
}
Path output = Files.createTempFile("zad", ".log");
merge(files, output);
Files.readAllLines(output).forEach(System.out::println);
for (Path file : files.keySet()) Files.delete(file);
Files.delete(output);`) },
  },
  quiz: {
    1: Q('B', 'Do czego służy Charset?', ['Zmienia język programu', 'Zamienia znaki w bajty i z powrotem', 'Szyfruje tekst', 'Zmniejsza plik'], 'Mówi, który bajt oznacza którą literę. Nie jest tajny, więc niczego nie ukrywa.'),
    2: Q('B', 'Czemu plik tekstowy w ogóle potrzebuje kodowania?', ['Żeby był krótszy', 'Bo dysk przechowuje tylko bajty', 'Bo wymaga tego Windows', 'Żeby dało się go kopiować'], 'Litera musi więc dostać swój numer. Kopiować można go bez znajomości kodowania.'),
    3: Q('D', 'Skąd wziąć gotową stałą dla UTF-8?', ['Charset.UTF_8', 'String.UTF_8', 'Files.UTF_8', 'StandardCharsets.UTF_8'], 'W przeciwieństwie do napisu "UTF-8" literówkę wykryje już kompilator.'),
    4: Q('B', 'Tworzysz nowy format pliku. Jakie kodowanie wybierzesz?', ['windows-1250', 'UTF-8', 'US-ASCII', 'To, które ma system'], 'Zna wszystkie znaki i rozumieją je prawie wszystkie programy.'),
    5: Q('A', 'Ile bajtów na znak używa windows-1250?', ['Zawsze 1', 'Od 1 do 4', 'Zawsze 2', '2 dla polskich liter'], 'Dlatego mieści tylko 256 znaków. Innych, np. emoji, nie da się w nim zapisać.'),
    6: Q('C', 'Ile bajtów może zająć znak w UTF-8?', ['Zawsze 1', 'Zawsze 2', 'Od 1 do 4', 'Od 1 do 2'], '„a” jeden, „ą” dwa, „€” trzy, a emoji cztery.'),
    7: Q('C', 'Tekst „kot 123” w UTF-8 i w windows-1250. Czym różnią się bajty?', ['Kolejnością', 'UTF-8 ma dwa razy więcej', 'Niczym', 'Wszystkim'], 'Zwykłe litery i cyfry mają w obu ten sam numer. Dlatego błąd kodowania często długo się ukrywa.'),
    8: Q('D', 'Na stronie widzisz „KrakÃ³w”. Co się najpewniej stało?', ['Zepsuła się czcionka', 'Ktoś zaszyfrował tekst', 'Plik jest ucięty', 'UTF-8 odczytano innym kodowaniem'], 'Dwa bajty litery „ó” pokazano jako dwa osobne znaki.'),
    9: Q('A', 'Czy US-ASCII zapisze „ż”?', ['Nie, ma tylko 128 znaków', 'Tak, zajmie wtedy 2 bajty', 'Tak, jako 1 bajt', 'Tylko dużą literę'], 'Są tam litery angielskie, cyfry i podstawowe znaki.'),
    10: Q('D', 'Co wypisze:', ['Kraków', 'wyjątek', 'Krakw', 'Krak?w'], 'getBytes() po cichu wstawia „?” zamiast litery, której kodowanie nie zna.', M('byte[] b = "Kraków".getBytes(StandardCharsets.US_ASCII);\nSystem.out.println(new String(b, StandardCharsets.US_ASCII));')),
    11: Q('C', 'Charset.defaultCharset() w Javie 21 na polskim Windows. Co zwróci?', ['windows-1250', 'US-ASCII', 'UTF-8', 'ISO-8859-2'], 'Od Javy 18 tak jest na każdym systemie, o ile nikt nie zmienił ustawień. W Javie 17 byłoby windows-1250.'),
    12: Q('B', 'Program na Javie 8 używa domyślnego kodowania. Czym to grozi?', ['Będzie wolny', 'Na innym systemie da inny wynik', 'W ogóle nie uruchomi się na Windows', 'Pliki będą większe'], 'Na Windows zapisze windows-1250, a na Linuksie zwykle odczyta UTF-8.'),
    13: Q('C', 'Stary plik z polskiego Windows ma krzaczki po odczycie jako UTF-8. Które kodowanie sprawdzić najpierw?', ['US-ASCII', 'UTF-16', 'windows-1250', 'ISO-8859-1'], 'Było domyślne w polskim Windows. Druga możliwość to ISO-8859-2.'),
    14: Q('C', 'Przenosisz program z Javy 17 na 21 i stare pliki czyta z krzaczkami. Czemu?', ['Pliki się zepsuły', 'Java 21 nie zna już polskich liter', 'Zmieniło się domyślne kodowanie', 'FileReader usunięto'], 'Kod bez podanego kodowania czytał je kiedyś jako windows-1250. Teraz trzeba to wpisać wprost.'),
    15: Q('C', 'Które wywołanie zależy od domyślnego kodowania?', ['Files.readString(p)', 'tekst.getBytes(UTF_8)', 'new FileReader("a.txt")', 'Files.newBufferedReader(p)'], 'Metody Files zawsze zakładają UTF-8, a w drugim przykładzie kodowanie jest podane.'),
    16: Q('C', 'Java 11 na Windows i Files.readString(p). Jakie kodowanie?', ['windows-1250', 'Takie, jakie ma plik', 'UTF-8', 'US-ASCII'], 'Metody Files nigdy nie zależały od systemu. Plik nie mówi, w jakim jest kodowaniu.'),
    17: Q('A', 'Domyślne kodowanie to i tak UTF-8. Po co wpisywać je w kodzie?', ['Zadziała też w starszej Javie', 'Będzie szybciej', 'Bez tego kod się nie skompiluje', 'Plik będzie mniejszy'], 'Do tego od razu widać, że to świadomy wybór.'),
    18: Q('A', 'Zapis z domyślnym kodowaniem i odczyt z domyślnym, na różnych komputerach. Gdzie może być błąd?', ['Po obu stronach', 'Tylko w zapisie', 'Tylko w odczycie', 'Nigdzie'], 'Liczy się zgodność. Każda strona może mieć inne ustawienia.'),
    19: Q('A', 'Gdzie poza plikami trzeba pilnować kodowania?', ['Przy wysyłaniu przez sieć', 'Przy dodawaniu liczb', 'Przy sortowaniu listy', 'Przy porównywaniu napisów'], 'Wszędzie tam, gdzie tekst zamienia się w bajty: sieć, konsola, baza danych.'),
    20: Q('A', 'Jaki nawyk najlepiej chroni przed krzaczkami?', ['Podawać UTF-8 przy zapisie i odczycie', 'Nie używać polskich liter', 'Czytać plik dwa razy', 'Zmieniać czcionkę'], 'Obie strony muszą używać tego samego kodowania i nie zgadywać.'),
    21: Q('D', 'Co wypisze:', ['4', '14', '8', '7'], 'W windows-1250 każdy bajt to osobny znak. „żółw” w UTF-8 ma 7 bajtów, więc powstaje 7 znaków.', M('byte[] b = "żółw".getBytes(StandardCharsets.UTF_8);\nString s = new String(b, Charset.forName("windows-1250"));\nSystem.out.println(s.length());')),
    22: Q('A', 'Czemu zamiast jednej litery „ó” widać dwa dziwne znaki?', ['Jej 2 bajty odczytano osobno', 'Litera zapisała się dwa razy', 'Plik ma błąd', 'Ekran jest za mały'], 'UTF-8 daje „ó” dwa bajty, a stare kodowania czytają bajt po bajcie.'),
    23: Q('B', 'Masz „KrakÃ³w” powstałe z odczytu UTF-8 jako ISO-8859-1. Czy da się to naprawić?', ['Nie, litera przepadła', 'Tak, cofając pomyłkę', 'Tak, przez toLowerCase()', 'Tylko ręcznie'], 'Zamień na bajty przez ISO-8859-1 i odczytaj jako UTF-8. Bajty wciąż tam są.'),
    24: Q('C', 'Testujesz odczyt pliku tekstem „test 123”. Czego nie wykryjesz?', ['Braku pliku', 'Pustego pliku', 'Złego kodowania', 'Złej ścieżki'], 'Te znaki wyglądają tak samo w prawie każdym kodowaniu. Testuj na „zażółć”.'),
    25: Q('A', 'Po czym poznasz pomyłkę UTF-8 z ISO-8859-1?', ['Po parach typu „Ã³” i „Å¼”', 'Po braku spacji', 'Po dużych literach', 'Po odwróconym tekście'], 'Każda polska litera zmienia się w dwa znaki, a angielskie wyglądają dobrze.'),
    26: Q('B', 'API wysyła UTF-8, a twój program czyta odpowiedź jako windows-1250. Co zobaczysz?', ['Wyjątek', 'Krzaczki w polskich literach', 'Pusty tekst', 'Poprawny tekst'], 'Zasada jest ta sama co w plikach. Kodowanie odpowiedzi podaje zwykle nagłówek Content-Type.'),
    27: Q('B', 'Czytasz przypadkowe bajty jako ISO-8859-1. Czy będzie błąd?', ['Tak, prawie zawsze', 'Nie, każdy bajt to jakiś znak', 'Tak, przy każdej polskiej literze', 'Tylko dla dużych plików'], 'Dlatego brak błędu nie znaczy, że kodowanie jest właściwe.'),
    28: Q('D', 'Czytasz przypadkowe bajty jako UTF-8 przez Files.readString(). Co zwykle się stanie?', ['Powstaną krzaczki', 'Powstaną chińskie znaki', 'Zwróci null', 'Wyjątek'], 'W UTF-8 bajty muszą do siebie pasować, a przypadkowe rzadko pasują.'),
    29: Q('B', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'UTF-8 zna każdy znak. ISO-8859-1 nie zna „ż” i zapisze „?”.', M('String s = "żaba";\nfor (Charset c : new Charset[]{StandardCharsets.UTF_8, StandardCharsets.ISO_8859_1}) {\n    System.out.print(new String(s.getBytes(c), c).equals(s) + " ");\n}')),
    30: Q('C', 'Zapis i odczyt używają tego samego kodowania, a mimo to „ł” zniknęło. Kiedy tak jest?', ['Nigdy', 'Gdy plik jest duży', 'Gdy kodowanie nie zna tej litery', 'Gdy to UTF-8'], 'Zgodność to za mało. Kodowanie musi jeszcze umieć zapisać dany znak.'),
    31: Q('C', 'Jak odczytać plik w windows-1250?', ['Files.readString(p, "windows-1250")', 'Files.readString(p).toCharset()', 'Files.readString(p, Charset.forName("windows-1250"))', 'Files.readString(p, windows1250)'], 'Drugi argument to obiekt Charset, a nie napis.'),
    32: Q('C', 'Czytasz tekst ze strumienia bajtów i znasz kodowanie. Co utworzysz?', ['new Reader(in, charset)', 'new InputStream(charset)', 'new InputStreamReader(in, charset)', 'new String(in)'], 'Ta klasa zamienia bajty w znaki. Bez drugiego argumentu wzięłaby kodowanie domyślne.'),
    33: Q('D', 'Która klasa zamienia zapisywane znaki w bajty?', ['BufferedWriter', 'FileOutputStream', 'StringWriter', 'OutputStreamWriter'], 'BufferedWriter tylko zbiera znaki, a FileOutputStream przyjmuje już gotowe bajty.'),
    34: Q('C', 'Dopisujesz UTF-8 do pliku, który jest w windows-1250. Jaki będzie skutek?', ['Plik zmieni się na UTF-8', 'Wyjątek', 'Pół pliku zawsze będzie z krzaczkami', 'Nic złego'], 'Jeden plik powinien mieć jedno kodowanie. Najpierw go zamień, potem dopisuj.'),
    35: Q('D', 'Kolega przysyła plik CSV. O co zapytać, zanim go wczytasz?', ['O liczbę wierszy', 'O datę zapisu', 'O wersję Javy', 'O kodowanie'], 'Z samego pliku nie da się tego odczytać na pewno.'),
    36: Q('A', 'tekst.getBytes() bez argumentu. Co jest nie tak?', ['W starszej Javie zależy od systemu', 'Nie skompiluje się', 'Zawsze daje ASCII', 'Zwraca char[]'], 'Do Javy 17 na Windows dostaniesz windows-1250. Pisz getBytes(StandardCharsets.UTF_8).'),
    37: Q('D', 'Masz byte[] z tekstem w UTF-8. Jak zrobić z niego String?', ['bajty.toString()', 'String.valueOf(bajty)', 'Arrays.toString(bajty)', 'new String(bajty, UTF_8)'], 'toString() na tablicy da coś w rodzaju [B@1b6d3586.'),
    38: Q('A', 'getBytes("UTF-8") każe łapać wyjątek. Jak tego uniknąć?', ['getBytes(StandardCharsets.UTF_8)', 'getBytes("utf8")', 'getBytes(null)', 'Nie da się'], 'Napis może zawierać literówkę, więc Java wymaga obsługi. Stała nie może się nie zgadzać.'),
    39: Q('A', 'Stary kod ma new FileReader(plik). Jaka jest najmniejsza poprawka w Javie 11+?', ['Dodać drugi argument UTF_8', 'Usunąć plik', 'Zmienić rozszerzenie pliku', 'Dodać trim()'], 'new FileReader(plik, StandardCharsets.UTF_8). FileWriter też ma taki konstruktor.'),
    40: Q('A', 'Ktoś mówi, że podanie UTF-8 spowalnia program. Czy ma rację?', ['Nie, zamiana i tak się odbywa', 'Tak, dwa razy', 'Tak, zwłaszcza przy małych plikach', 'Tylko na Windows'], 'Bez argumentu Java też musi użyć jakiegoś kodowania.'),
    41: Q('D', 'Bajty nie są poprawnym UTF-8. Co zrobi new String(bajty, UTF_8)?', ['Rzuci wyjątek', 'Zwróci null', 'Pominie je', 'Wstawi znak �'], 'Bez żadnego ostrzeżenia. Files.readString() rzuciłoby MalformedInputException.'),
    42: Q('A', 'W logu jest MalformedInputException przy odczycie pliku. Co to znaczy?', ['Bajty nie pasują do kodowania', 'Nie ma pliku', 'Plik jest pusty', 'Brakuje pamięci'], 'Podałeś złe kodowanie albo plik jest uszkodzony.'),
    43: Q('D', 'Chcesz mieć pewność, że bajty to poprawny UTF-8. Czego użyjesz?', ['new String(bajty, UTF_8)', 'bajty.length', 'Charset.isSupported()', 'UTF_8.newDecoder().decode(...)'], 'Rzuci wyjątek przy pierwszym błędzie, zamiast go ukryć.'),
    44: Q('C', 'MalformedInputException i UnmappableCharacterException. Czym się różnią?', ['Niczym', 'Pierwszy dotyczy sieci', 'Złe bajty kontra litera, której nie ma w kodowaniu', 'Drugi dotyczy dużych plików'], 'Pierwszy zobaczysz zwykle przy odczycie, a drugi przy zapisie.'),
    45: Q('A', 'Files.writeString(p, "żaba", US_ASCII). Co się stanie?', ['UnmappableCharacterException', 'Zapisze „?aba”', 'Zapisze „zaba”', 'Zapisze jako UTF-8'], 'Metody Files wolą zgłosić błąd, niż zgubić literę. OutputStreamWriter zapisałby „?aba”.'),
    46: Q('D', 'Jak sprawdzić, czy kodowanie zna literę, bez zapisywania?', ['charset.contains("ż")', 'Charset.isSupported("ż")', '"ż".length() == 1', 'charset.newEncoder().canEncode("ż")'], 'isSupported() pyta o nazwę kodowania, a nie o literę.'),
    47: Q('D', 'Co wypisze:', ['UTF-8', 'nic', 'wyjątek', 'nie UTF-8'], 'Bajty z windows-1250 nie układają się w poprawne znaki UTF-8, więc dekoder rzuca wyjątek.', M('byte[] b = "żółw".getBytes(Charset.forName("windows-1250"));\ntry {\n    StandardCharsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(b));\n    System.out.println("UTF-8");\n} catch (CharacterCodingException e) {\n    System.out.println("nie UTF-8");\n}')),
    48: Q('C', 'Czytasz plik po 1024 bajty i każdy kawałek zamieniasz przez new String(). Czym to grozi?', ['Niczym', 'Brakiem pamięci', 'Przecięciem litery na pół', 'Odwróceniem tekstu'], 'Gdy „ż” wypadnie na granicy, z obu połówek powstaną znaki �. InputStreamReader sobie z tym radzi.'),
    49: Q('D', 'Bajt w UTF-8 zaczyna się bitami 110. Co to znaczy?', ['Koniec tekstu', 'Zwykła litera angielska, np. „a”', 'Środek znaku', 'Początek znaku z 2 bajtów'], 'Liczba jedynek na początku mówi, ile bajtów ma znak.'),
    50: Q('B', 'Bajt w UTF-8 zaczyna się bitami 10. Co to znaczy?', ['Początek znaku', 'Dalszy ciąg znaku', 'Błąd', 'Cyfrę'], 'Tekst, który zaczyna się takim bajtem, został przecięty w złym miejscu.'),
    51: Q('C', 'Pierwsza kolumna CSV nazywa się „id”, a equals("id") daje false. Co mogło się stać?', ['Za krótka nazwa', 'Zła wersja Javy', 'Niewidoczny znacznik BOM na początku', 'Plik jest pusty'], 'Dodają go niektóre programy na Windows, np. Excel. Usuń znak \\uFEFF z początku tekstu.'),
    52: Q('C', 'Czy UTF-8 potrzebuje znacznika BOM?', ['Tak, zawsze', 'Tak, dla polskich liter', 'Nie', 'Tylko na Linuksie'], 'BOM mówi o kolejności bajtów, a w UTF-8 jest ona tylko jedna.'),
    53: Q('C', 'Co wypisze:', ['4', '2', '6', '3'], 'UTF-16 daje po 2 bajty na literę i jeszcze 2 bajty znacznika na początku.', M('System.out.println("Ab".getBytes(StandardCharsets.UTF_16).length);')),
    54: Q('A', 'Użytkownik wybiera kodowanie z listy. Skąd wziąć wszystkie dostępne?', ['Charset.availableCharsets()', 'StandardCharsets.values()', 'Charset.all()', 'Files.charsets()'], 'Dostaniesz posortowaną mapę z nazwami. W zwykłej Javie jest ich ponad sto.'),
    55: Q('A', 'Program działa u ciebie, a na serwerze Charset.forName("IBM870") rzuca wyjątek. Jak to możliwe?', ['Serwer ma okrojoną Javę', 'IBM870 nie istnieje', 'Na serwerze nie ma polskich czcionek', 'Nazwa jest za krótka'], 'Każda Java musi mieć tylko kodowania z StandardCharsets. Reszta jest w dodatkowym module jdk.charsets.'),
    56: Q('D', 'Nazwę kodowania wpisuje użytkownik. Jak sprawdzić ją bez wyjątku dla nieznanej?', ['Charset.forName(nazwa) != null', 'nazwa.isEmpty()', 'Charset.defaultCharset()', 'Charset.isSupported(nazwa)'], 'forName() rzuci wyjątek zamiast zwrócić null. Uwaga: nazwa ze spacją rzuci wyjątek w obu.'),
    57: Q('A', 'Charset.forName("UTF-88"). Co się stanie?', ['UnsupportedCharsetException', 'Zwróci UTF-8', 'Zwróci null', 'Błąd kompilacji'], 'Literówka wyjdzie dopiero w działającym programie. Dla UTF-8 używaj stałej.'),
    58: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', 'windows-1250'], 'Cp1250 to druga nazwa tego samego kodowania.', M('System.out.println(Charset.forName("Cp1250").equals(Charset.forName("windows-1250")));')),
    59: Q('A', 'Które z tych kodowań zna wszystkie polskie litery?', ['ISO-8859-2', 'ISO-8859-1', 'US-ASCII', 'windows-1252'], 'Dwójka na końcu to Europa Środkowa. Jedynka to zachodnia i z polskich ma tylko „ó”.'),
    60: Q('B', 'Czym różni się windows-1250 od ISO-8859-2 dla polskiego tekstu?', ['Niczym', 'Kilka liter ma inne numery', 'Jedno nie zna „ł”', 'Drugie ma 2 bajty na znak'], 'Inne są np. ą, ś i ź. Dlatego pomyłka psuje tylko część liter i łatwo ją przeoczyć.'),
    61: Q('B', 'Jak zamienić plik z windows-1250 na UTF-8?', ['Zmienić rozszerzenie na .utf8.txt', 'Odczytać jednym, zapisać drugim', 'Files.copy()', 'Dopisać BOM na początku'], 'Files.copy() przepisze bajty bez zmian.'),
    62: Q('C', 'Zmieniasz kodowanie pliku 8 GB. Jak?', ['readString() i writeString()', 'readAllBytes()', 'Reader i Writer, po kawałku', 'Nie da się'], 'reader.transferTo(writer) robi to jedną linią i nie trzyma całości w pamięci.'),
    63: Q('D', 'Nie znasz kodowania pliku. Od czego zacząć zgadywanie?', ['Od ISO-8859-1', 'Od rozmiaru pliku', 'Od nazwy pliku', 'Od ścisłego odczytu jako UTF-8'], 'Inny polski tekst prawie nigdy nie przejdzie takiej próby, więc sukces to mocna wskazówka.'),
    64: Q('D', 'Na liście kandydatów ISO-8859-1 jest pierwsze. Co się stanie?', ['Nic złego', 'Wyjątek', 'Będzie wolniej', 'Zawsze wygra, nawet błędnie'], 'Przyjmuje każdy bajt. Może być tylko na końcu.'),
    65: Q('D', 'Plik jest w UTF-8 albo w windows-1250. Jak go odczytać?', ['Najpierw windows-1250, potem UTF-8', 'Oboma i połączyć', 'Losowo', 'UTF-8, a przy wyjątku windows-1250'], 'Odwrotna kolejność nie zadziała, bo windows-1250 prawie nigdy nie zgłosi błędu.'),
    66: Q('D', 'Trzy logi w różnych kodowaniach mają trafić do jednego pliku. Jak?', ['Files.copy() jeden za drugim', 'Wszystkie odczytać jako UTF-8', 'Połączyć bajty', 'Każdy czytać swoim, zapisać w UTF-8'], 'W programie to już zwykły tekst, więc da się go zapisać jednym kodowaniem.'),
    67: Q('B', 'Skleiłeś bajty plików UTF-8 i windows-1250. Czym odczytasz wynik?', ['UTF-8', 'Niczym w całości', 'windows-1250', 'UTF-16'], 'Każda część wymaga innego kodowania, a granica nie jest nigdzie zaznaczona.'),
    68: Q('B', 'Tablica kończy się bajtem 0xC5, czyli 11000101. Czy to poprawny UTF-8?', ['Tak', 'Nie, brakuje drugiego bajtu', 'Tak, to po prostu litera „Å”', 'Nie, bo jest nieparzysty'], '110 na początku zapowiada znak z dwóch bajtów. Dane zostały ucięte.'),
    69: Q('D', 'Program zgadł kodowanie windows-1250, bo UTF-8 się nie udał. Czy to pewne?', ['Tak, zawsze', 'Tak, jeśli nie było wyjątku', 'Tak, na Windows', 'Nie, mogło to być ISO-8859-2'], 'Oba przyjmą te bajty. Sprawdź na oko słowa z „ą” i „ś”.'),
    70: Q('B', 'Użytkownicy wgrywają pliki w różnych kodowaniach. Co jest najlepsze dla nich?', ['Zawsze windows-1250', 'Podgląd i możliwość zmiany', 'Odrzucać pliki bez znacznika BOM', 'Usuwać polskie litery'], 'Człowiek od razu zobaczy krzaczki, a program nie zawsze.'),
    71: Q('A', 'Które kodowanie zapisze i „ł”, i „中”, i emoji?', ['UTF-8', 'windows-1250', 'ISO-8859-2', 'US-ASCII'], 'Kodowania z jednym bajtem na znak mają miejsce tylko na 256 znaków.'),
    72: Q('C', 'Baza trzyma tekst w windows-1250, a użytkownik wpisuje emoji. Co może się zapisać?', ['Emoji', 'Puste pole', 'Znak zapytania', 'Cztery litery'], 'Tak właśnie giną buźki w starszych systemach. Pomaga przejście na UTF-8.'),
    73: Q('A', 'Co wypisze:', ['2 4', '1 4', '1 2', '4 4'], 'length() liczy znaki typu char, a emoji potrzebuje dwóch. W UTF-8 zajmuje 4 bajty.', M('String s = "\\uD83D\\uDE00"; // jedna buźka\nSystem.out.println(s.length() + " " + s.getBytes(StandardCharsets.UTF_8).length);')),
    74: Q('B', 'Skracasz tekst przez substring(0, 10), a na końcu pojawia się „?”. Co się mogło stać?', ['Zła wersja Javy', 'Emoji przecięte na pół', 'Tekst był krótszy niż 10 znaków', 'Zły plik'], 'Buźka to dwa znaki char. Pomaga offsetByCodePoints(), które liczy całe znaki.'),
    75: Q('B', 'Kolumna w bazie ma limit 10 bajtów. Czy zmieści się „żółwiątko”?', ['Tak, ma 9 liter', 'Nie, ma 13 bajtów w UTF-8', 'Tak, ma 10 bajtów', 'Nie, ma 18 bajtów'], '9 znaków, z czego 4 polskie po dwa bajty: 5 + 8.'),
    76: Q('B', 'Które polskie litery przetrwają zapis w ISO-8859-1?', ['Wszystkie', 'Tylko ó', 'ą i ę', 'Żadna'], '„ó” występuje też w językach zachodnich, np. w hiszpańskim. Reszta zmieni się w „?”.'),
    77: Q('D', 'Klient „Żółć” zapisał się jako „????”. Jak odzyskać nazwisko?', ['Odczytać jako UTF-8', 'Odczytać jako windows-1250', 'Cofnąć pomyłkę kodowania', 'Tylko z innego źródła'], 'W pliku są już prawdziwe znaki zapytania. Po literach nie został ślad.'),
    78: Q('D', 'Zamieniasz nieznane litery na „#” zamiast „?”. Co zyskujesz?', ['Litery da się potem odzyskać', 'Mniejszy plik', 'Poprawne kodowanie', 'Łatwiej zauważyć stratę'], 'Danych to nie ratuje. „?” łatwo pomylić z prawdziwym pytajnikiem.'),
    79: Q('B', 'OutputStreamWriter po cichu wstawia „?”. Czym pisać, żeby dostać wyjątek?', ['PrintWriter', 'Files.newBufferedWriter()', 'FileWriter', 'PrintStream'], 'Klasa Files zgłasza znaki, których kodowanie nie zna. Pozostałe je podmieniają.'),
    80: Q('B', 'Czemu UTF-8 mogło zastąpić ASCII bez zmieniania starych plików?', ['Pliki zmieniły się same', 'Każdy plik ASCII to też poprawny UTF-8', 'ASCII nikt nie używał', 'Mają te same znaki'], 'Pierwsze 128 znaków ma te same numery i też zajmuje 1 bajt.'),
    81: Q('A', 'Ten sam polski tekst w UTF-8 i windows-1250. Który plik jest większy?', ['UTF-8', 'windows-1250', 'Są równe', 'Zależy od systemu'], 'Każda polska litera zajmuje w nim 2 bajty zamiast 1. Zwykle to kilka procent więcej.'),
    82: Q('C', 'Kiedy plik w UTF-8 i w windows-1250 ma ten sam rozmiar?', ['Zawsze', 'Nigdy', 'Gdy nie ma w nim ogonków', 'Gdy ma parzystą długość'], 'Wtedy zgadzają się nie tylko rozmiary, ale i wszystkie bajty.'),
    83: Q('A', 'Czy warto wrócić do windows-1250, żeby zaoszczędzić miejsce?', ['Nie, zysk jest mały, a kłopotów dużo', 'Tak, zawsze', 'Tak, w bazach danych', 'Tak, w plikach JSON'], 'Jeśli liczy się miejsce, skompresuj plik, np. do ZIP.'),
    84: Q('B', 'Plik ma 1000 bajtów w UTF-8. Ile ma znaków?', ['Dokładnie 1000', 'Najwyżej 1000', 'Dokładnie 500', 'Co najmniej 1000'], 'Każdy znak zajmuje co najmniej jeden bajt, a polskie po dwa.'),
    85: Q('A', 'Nagłówek Content-Length ma podać rozmiar odpowiedzi. Co wpisać?', ['getBytes(UTF_8).length', 'tekst.length()', 'tekst.length() * 2', 'tekst.trim().length()'], 'Liczy się w bajtach. length() ucięłoby tekst z polskimi literami.'),
    86: Q('B', 'Zamieniasz plik z ISO-8859-2 na UTF-8. Czy coś zginie?', ['Tak, polskie litery', 'Nie, UTF-8 zna je wszystkie', 'Tak, entery', 'Tak, co druga litera'], 'Warunek: odczyt musi być właśnie w ISO-8859-2.'),
    87: Q('D', 'Która zamiana może zgubić znaki?', ['ASCII na UTF-8', 'windows-1250 na UTF-8', 'UTF-8 na UTF-16', 'UTF-8 na windows-1250'], 'Przechodzisz z kodowania, które zna wszystko, na takie, które mieści 256 znaków.'),
    88: Q('C', 'Musisz wysłać dane do systemu, który zna tylko ASCII. Co zrobić z „ł”?', ['Wysłać mimo wszystko jako UTF-8', 'Pozwolić na „?”', 'Świadomie zamienić na „l”', 'Usunąć całe słowo'], 'Litera bez ogonka jest czytelna. Oryginał zachowaj u siebie.'),
    89: Q('C', 'Czy po samym rozmiarze pliku poznasz kodowanie?', ['Tak, zawsze', 'Tak, gdy jest parzysty', 'Nie', 'Tak, na Linuksie'], 'Nie znasz liczby znaków, więc nie ma z czym porównać.'),
    90: Q('A', 'W adresie widzisz %C5%BC. Co to jest?', ['Bajty litery „ż” w UTF-8', 'Dwie litery', 'Zaszyfrowane hasło', 'Błąd adresu'], 'Znak procenta poprzedza bajt zapisany szesnastkowo. „ż” to c5 bc.'),
    91: Q('A', 'Program zapisał „?” zamiast liter i nie zgłosił błędu. Czemu to groźne?', ['Zauważysz to, gdy dane już przepadną', 'Program zwolni', 'Plik urośnie', 'Komputer się zawiesi'], 'Wyjątek przy zapisie byłby lepszy, bo oryginał jeszcze by istniał.'),
    92: Q('D', 'Konsola pokazuje krzaczki, a plik zapisany przez program jest poprawny. Gdzie szukać?', ['W pliku', 'W pętli, która go zapisuje', 'W klasie String', 'W ustawieniach konsoli'], 'Konsola też ma swoje kodowanie. Na Windows pomaga np. chcp 65001.'),
    93: Q('D', 'Napis w kodzie źródłowym „żółw” psuje się po kompilacji. Co ustawić?', ['Dłuższą nazwę klasy', 'Większą pamięć', 'Inną czcionkę', 'Kodowanie źródeł w kompilatorze'], 'javac -encoding UTF-8 albo project.build.sourceEncoding w Mavenie.'),
    94: Q('D', 'Czy krzaczki to kłopot tylko Javy?', ['Tak', 'Tak, i to wyłącznie na Windows', 'Tylko starych języków', 'Nie, każdego programu z tekstem'], 'Zobaczysz je w e-mailach, Excelu, bazach i na stronach.'),
    95: Q('B', 'Kopiujesz plik tekstowy przez Files.copy(). Jakie kodowanie podać?', ['UTF-8', 'Żadne', 'Takie jak plik', 'Domyślne'], 'Kopiowanie przepisuje bajty i nie zagląda do liter.'),
    96: Q('C', 'Program czyta UTF-8 i zapisuje UTF-8, a w wyniku są krzaczki. Co sprawdzić?', ['Rozmiar bufora', 'Liczbę wierszy', 'Czy plik wejściowy naprawdę jest w UTF-8', 'Czy plik ma BOM'], 'Mógł być zepsuty już wcześniej. Zajrzyj do bajtów, np. HexFormat pokaże c3 b3 dla „ó”.'),
    97: Q('C', 'Sortowanie stawia „ł” po „z”. Czy winne jest kodowanie?', ['Tak, zmień na UTF-8', 'Tak, zmień na windows-1250', 'Nie, użyj Collator dla polskiego', 'Nie, to błąd Javy'], 'Zwykłe porównanie idzie po numerach znaków. Reguły języka zna Collator.'),
    98: Q('B', '"ż".equals("ż") daje false, choć oba wyglądają tak samo. Czemu?', ['Różne pliki', '„ż” bywa jednym znakiem albo „z” z kropką', 'Zła czcionka', 'Różne wersje Javy'], 'Drugi zapis spotkasz np. w nazwach plików z macOS. Wyrówna je Normalizer.'),
    99: Q('B', 'Który zestaw jest bezpieczny w Javie 8 i 21?', ['new FileReader(p) i getBytes()', 'getBytes(UTF_8) i new String(b, UTF_8)', 'getBytes() i new String(b)', 'getBytes(UTF_8) i new String(b)'], 'Kodowanie jest podane po obu stronach. W ostatnim brakuje go przy odczycie.'),
    100: Q('B', 'Widzisz „Ä…” w miejscu „ą”. Co to za pomyłka?', ['windows-1250 odczytane jako UTF-8', 'UTF-8 odczytane jako windows-1250', 'Zapis w US-ASCII', 'Przecięty plik'], 'Jedna litera zmieniła się w dwa znaki. Odwrotna pomyłka daje �, a US-ASCII znak zapytania.'),
  },
  grafiki: [
    { plik: 'q-slady', pytania: [8, 25, 77, 100], svg: ['warstwy', { title: 'Zamiast „ą” widzisz...',
      alt: 'Ä i wielokropek to UTF-8 czytane jako windows-1250, znak zastępczy to złe bajty w UTF-8, pytajnik to kodowanie bez tej litery.',
      rows: [{ name: 'Ä…', desc: 'UTF-8 odczytane jako windows-1250', tag: 'da się cofnąć', tone: 'ok' }, { name: '�', desc: 'windows-1250 odczytane jako UTF-8', tag: 'czytaj od nowa', tone: 'host' }, { name: '?', desc: 'zapis kodowaniem, które nie zna „ą”', tag: 'przepadło', tone: 'no' }], note: 'Dopóki masz oryginalny plik, drugi przypadek naprawi ponowny odczyt.' }] },
    { plik: 'q-cicho', pytania: [10, 41, 45, 79, 91], svg: ['warstwy', { title: 'Kto zgłosi błąd kodowania?',
      alt: 'getBytes i OutputStreamWriter wstawiają pytajnik, new String wstawia znak zastępczy, metody Files i newDecoder rzucają wyjątek.',
      rows: [{ name: 'getBytes()', desc: 'nieznana litera', tag: 'wstawi ?', tone: 'no' }, { name: 'OutputStreamWriter', desc: 'nieznana litera', tag: 'wstawi ?', tone: 'no' }, { name: 'new String()', desc: 'złe bajty', tag: 'wstawi �', tone: 'no' }, { name: 'metody Files', desc: 'nieznana litera i złe bajty', tag: 'wyjątek', tone: 'ok' }, { name: 'newDecoder()', desc: 'złe bajty', tag: 'wyjątek', tone: 'ok' }], note: 'Wyjątek jest lepszy niż cicha strata danych.' }] },
    { plik: 'q-domyslne', pytania: [11, 12, 14, 15, 16, 36], svg: ['warstwy', { title: 'Polski Windows: jakie kodowanie bez argumentu?',
      alt: 'FileReader i getBytes: do Javy 17 windows-1250, od 18 UTF-8. Files zawsze UTF-8.',
      rows: [{ name: 'FileReader', desc: 'Java 17 i starsze', tag: 'windows-1250', tone: 'no' }, { name: 'FileReader', desc: 'Java 18 i nowsze', tag: 'UTF-8', tone: 'ok' }, { name: 'Files.readString()', desc: 'każda wersja', tag: 'UTF-8', tone: 'ok' }], note: 'getBytes() bez argumentu zachowuje się jak FileReader.' }] },
    { plik: 'q-bity', pytania: [49, 50, 68], svg: ['warstwy', { title: 'Początek bajtu w UTF-8',
      alt: '0 to cały znak, 110 to 2 bajty, 1110 to 3, 11110 to 4, 10 to dalszy ciąg.',
      rows: [{ name: '0xxxxxxx', desc: 'cały znak, np. „a”', tag: '1 bajt', tone: 'ok' }, { name: '110xxxxx', desc: 'początek, np. „ą”', tag: '2 bajty', tone: 'net' }, { name: '1110xxxx', desc: 'początek, np. „€”', tag: '3 bajty', tone: 'host' }, { name: '11110xxx', desc: 'początek, np. emoji', tag: '4 bajty', tone: 'vio' }, { name: '10xxxxxx', desc: 'dalszy ciąg znaku', tag: 'nie początek', tone: 'brak' }], note: 'Po początku musi przyjść właściwa liczba bajtów 10xxxxxx.' }] },
    { plik: 'q-naprawa', pytania: [23], svg: ['przeplyw', { title: 'Jak cofnąć pomyłkę',
      alt: 'Krzaczki zamień na bajty przez ISO-8859-1, potem odczytaj jako UTF-8.',
      steps: [{ code: '"Ã³"', lines: ['krzaczki'], tone: 'no' }, { code: 'c3 b3', lines: ['getBytes', '(ISO_8859_1)'], tone: 'net' }, { code: '"ó"', lines: ['new String', '(bajty, UTF_8)'], tone: 'ok' }],
      note: 'Najpierw cofasz zły odczyt, potem czytasz właściwie.' }] },
    { plik: 'q-kolejnosc', pytania: [27, 63, 64, 65, 69], svg: ['przeplyw', { title: 'Zgadywanie kodowania',
      alt: 'Najpierw ścisły UTF-8, przy błędzie windows-1250, na końcu człowiek sprawdza.',
      steps: [{ code: 'UTF-8', lines: ['ścisły odczyt', 'udał się: koniec'], tone: 'ok' }, { code: 'windows-1250', lines: ['dopiero po', 'wyjątku'], tone: 'host' }, { code: 'sprawdź', lines: ['czy „ą” i „ś”', 'wyglądają dobrze'], tone: 'vio' }],
      note: 'windows-1250 prawie nigdy nie zgłosi błędu, więc nie może być pierwsze.' }] },
  ],
};
