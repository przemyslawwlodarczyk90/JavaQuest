// 04/15 Kanaly i bufory
const M = (klasy, main) => 'import java.nio.*;\nimport java.nio.channels.*;\nimport java.nio.charset.*;\nimport java.nio.file.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n';
const B = 'nio.ByteBuffer', U = 'nio.charset.StandardCharsets';
const K = ['io.IOException', B, 'nio.channels.FileChannel', 'nio.file.Files', 'nio.file.Path', 'nio.file.StandardOpenOption'];
const main = (body, wyj = 'IOException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const TEKST = `static String text(ByteBuffer buffer) {
    return StandardCharsets.UTF_8.decode(buffer).toString();
}

`;
const STAN = `static void show(String when, ByteBuffer b) {
    System.out.println(when + ": position=" + b.position() + " limit=" + b.limit() + " capacity=" + b.capacity());
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Strumienie i klasa `Files` wystarczają prawie zawsze. Czasem jednak trzeba zmienić kilka bajtów w środku dużego pliku albo zapisać liczby tak, jak wymaga format. Do tego są kanał `FileChannel` i bufor `ByteBuffer`.' },
    { naglowek: 'Czym są Channel i Buffer — i czym NIE są', nowyNaglowek: 'Kanał i bufor', tekst: '**Kanał** to połączenie z plikiem. Można nim czytać, pisać i przeskakiwać w dowolne miejsce, zależnie od tego, jak go otworzysz.\n\n**Bufor** to pojemnik na bajty o stałym rozmiarze. Kanał wkłada do niego dane z pliku albo wyjmuje z niego dane do zapisu.\n\nBufor to nie zwykła tablica `byte[]`: pamięta jeszcze, w którym miejscu skończyliśmy.' },
    { naglowek: 'Strumień jako wąż ogrodowy, kanał+bufor jako cysterna z kranem', nowyNaglowek: 'Wiadro zamiast węża', tekst: 'Strumień jest jak wąż: woda płynie i nie zastanawiasz się, ile jej jest. Kanał z buforem to noszenie wody wiadrem. Napełniasz, odwracasz, wylewasz i napełniasz znowu. Więcej pracy, ale sam decydujesz, skąd bierzesz i gdzie wylewasz.' },
    { naglowek: 'Trzy wskaźniki ByteBuffer', nowyNaglowek: 'Trzy liczby w buforze', tekst: '- `position`: miejsce następnego odczytu lub zapisu,\n- `limit`: dotąd wolno czytać lub pisać,\n- `capacity`: rozmiar bufora, nigdy się nie zmienia.\n\nZawsze `position <= limit <= capacity`.', kod: `ByteBuffer b = ByteBuffer.allocate(8); // position=0 limit=8 capacity=8
b.put("Ala".getBytes());               // position=3 limit=8
b.flip();                              // position=0 limit=3
b.get();                               // position=1 limit=3
b.clear();                             // position=0 limit=8`, grafika: { plik: 'trzy-liczby', svg: ['warstwy', {
      title: 'Bufor na 8 bajtów krok po kroku',
      alt: 'Po allocate 0 i 8, po put 3 i 8, po flip 0 i 3, po clear 0 i 8.',
      rows: [{ name: 'allocate(8)', desc: 'pusty, gotowy na dane', tag: 'pos 0, lim 8', tone: 'net' }, { name: 'put(3 bajty)', desc: 'zapisane trzy bajty', tag: 'pos 3, lim 8', tone: 'host' }, { name: 'flip()', desc: 'można czytać te trzy', tag: 'pos 0, lim 3', tone: 'ok' }, { name: 'clear()', desc: 'od nowa, można pisać', tag: 'pos 0, lim 8', tone: 'net' }],
      note: 'pos to position, lim to limit. capacity cały czas wynosi 8.' }] } },
    { naglowek: 'ByteBuffer: put, flip, get', nowyNaglowek: 'Zapisz, odwróć, odczytaj', tekst: '`remaining()` mówi, ile bajtów zostało: `limit - position`. Po `flip()` to dokładnie tyle, ile wcześniej włożyłeś.', kod: `ByteBuffer buffer = ByteBuffer.allocate(64);
buffer.put("Dzień dobry".getBytes(StandardCharsets.UTF_8));
buffer.flip();

byte[] data = new byte[buffer.remaining()];
buffer.get(data);
System.out.println(new String(data, StandardCharsets.UTF_8)); // Dzień dobry` },
    { naglowek: 'Praktyczny przypadek: szybkie kopiowanie kanał-do-kanału', nowyNaglowek: 'Praktyka: czytanie pliku porcjami', tekst: 'Plik może mieć 10 GB, a w pamięci jest tylko 8 KB. Ten sam bufor służy wielokrotnie. `read()` zwraca `-1` na końcu pliku.', kod: `long lines = 0;
try (FileChannel channel = FileChannel.open(Path.of("dane.csv"))) {
    ByteBuffer buffer = ByteBuffer.allocate(8192);
    while (channel.read(buffer) != -1) { // kanał wkłada do bufora
        buffer.flip();                   // teraz ja czytam
        while (buffer.hasRemaining()) {
            if (buffer.get() == '\\n') lines++;
        }
        buffer.clear();                  // miejsce na następną porcję
    }
}`, grafika: { plik: 'petla', svg: ['przeplyw', { title: 'Jeden obrót pętli',
      alt: 'read napełnia bufor, flip przygotowuje do odczytu, get odczytuje, clear robi miejsce.',
      steps: [{ code: 'read()', lines: ['kanał wkłada', 'dane'], tone: 'net' }, { code: 'flip()', lines: ['przygotuj', 'do odczytu'], tone: 'vio' }, { code: 'get()', lines: ['twój kod', 'czyta'], tone: 'ok' }, { code: 'clear()', lines: ['miejsce na', 'nową porcję'], tone: 'host' }],
      note: 'Bez clear() bufor zostanie pełny i read() zwróci 0. Pętla się nie skończy.' }] } },
    { naglowek: 'Co dzieje się przy flip()', nowyNaglowek: 'Co robi flip(), clear() i reszta', tekst: '1. `flip()`: `limit = position`, `position = 0`. Użyj po włożeniu danych, przed ich odczytem.\n2. `rewind()`: `position = 0`, a `limit` bez zmian. Czytasz to samo drugi raz.\n3. `clear()`: `position = 0`, `limit = capacity`. Przed nowym napełnianiem. Bajtów nie kasuje.\n4. `compact()`: nieprzeczytane bajty przesuwa na początek i pozwala dopisać za nimi kolejne.' },
    { naglowek: 'Memory-mapped files: FileChannel.map()', nowyNaglowek: 'Plik widziany jak pamięć', tekst: '`channel.map()` daje `MappedByteBuffer`: bufor, za którym stoi plik. Zmieniasz bajt w buforze, a system zapisuje go w pliku. Do pamięci trafiają tylko te części, których dotykasz.\n\nJeden taki bufor obejmie najwyżej 2 GB. Mapowanie trwa nawet po zamknięciu kanału, dopóki nie posprząta go odśmiecanie pamięci. Od Javy 22 można je zakończyć samemu, używając `Arena`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Formaty binarne: nagłówek obrazu, archiwum, plik gry.\n- Bazy danych i wyszukiwarki, które czytają fragmenty wielkich plików.\n- Serwery sieciowe. Biblioteka Netty ma podobne, własne bufory.\n- Blokada pliku między programami: `channel.tryLock()`.' },
    { naglowek: 'Pułapka: odczyt z bufora bez wcześniejszego flip()', nowyNaglowek: 'Pułapka: zapomniany flip()', tekst: 'Po włożeniu danych `position` stoi za nimi. Bez `flip()` czytasz więc puste miejsce dalej i dostajesz same zera. Wyjątku nie ma, dlatego ten błąd trudno zauważyć.' },
    { naglowek: 'Odczyt bez flip()', nowyNaglowek: 'Zamiast tekstu same zera', tekst: 'Bufor ma 64 bajty, tekst zajął 5. `remaining()` zwraca 59, a wszystkie te bajty to zera.', kod: `ByteBuffer buffer = ByteBuffer.allocate(64);
buffer.put("tekst".getBytes(StandardCharsets.UTF_8));

byte[] result = new byte[buffer.remaining()]; // 59, a nie 5
buffer.get(result);                           // same zera` },
    { naglowek: 'Naprawa: flip() przed każdym odczytem po zapisie', nowyNaglowek: 'Naprawa: flip() między zapisem a odczytem', tekst: 'To samo dotyczy zapisu do pliku. `channel.write(buffer)` czyta z bufora, więc przed nim też potrzebny jest `flip()`.', kod: `ByteBuffer buffer = ByteBuffer.allocate(64);
buffer.put("tekst".getBytes(StandardCharsets.UTF_8));
buffer.flip();

byte[] result = new byte[buffer.remaining()]; // 5
buffer.get(result);                           // tekst` },
    { naglowek: 'Kiedy NIO (kanały/bufory), a kiedy klasyczne strumienie', nowyNaglowek: 'Kiedy kanał, a kiedy coś prostszego?', tekst: '- Tekst: `Files.readString()`, `Files.lines()`, `BufferedReader`.\n- Kopia pliku: `Files.copy()`. Jest prosta i szybka.\n- Zmiana w środku pliku, liczby w ustalonym formacie: `FileChannel`.\n- Częste skoki po wielkim pliku: `map()`.\n\nSam kanał nie przyspieszy programu. `BufferedReader` przy zwykłym czytaniu tekstu jest równie dobry i dużo prostszy.' },
    { naglowek: 'Katalog metod: ByteBuffer i FileChannel', nowyNaglowek: 'Najważniejsze metody', tekst: 'Bufor:\n- `allocate(n)`: nowy, `wrap(tablica)`: korzysta z istniejącej tablicy,\n- `put()`, `get()`, a dla liczb `putInt()`, `getInt()`, `putDouble()` itd.,\n- `get(5)`, `put(5, bajt)`: konkretne miejsce, bez zmiany `position`,\n- `hasRemaining()`, `remaining()`, `flip()`, `rewind()`, `clear()`, `compact()`.\n\nKanał:\n- `FileChannel.open(ścieżka, opcje)`: bez opcji tylko do odczytu,\n- `read(bufor)`, `write(bufor)`: mogą przenieść mniej, niż chcesz, więc używaj pętli,\n- `read(bufor, miejsce)`: odczyt z podanego miejsca,\n- `position(n)`, `size()`, `truncate(n)`,\n- `transferTo()`: z kanału prosto do kanału,\n- `force(true)`: każ systemowi zapisać dane na dysk.', kod: `// Zmiana 4 bajtów w środku pliku, reszta zostaje
try (FileChannel channel = FileChannel.open(file, StandardOpenOption.WRITE)) {
    ByteBuffer number = ByteBuffer.allocate(4).putInt(2026).flip();
    channel.write(number, 16); // od szesnastego bajtu
}` },
    { naglowek: 'Podsumowanie', tekst: 'Kanał to połączenie z plikiem, bufor to pojemnik na bajty. Kolejność pracy: włóż, `flip()`, odczytaj, `clear()`. Bez `flip()` czytasz puste miejsce. Do zwykłych plików używaj `Files`, a po kanał sięgaj, gdy liczy się konkretne miejsce w pliku lub jego dokładny format.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Utwórz bufor na 32 bajty i wypisz position, limit i capacity. Włóż napis „Hello Buffer” i wypisz jeszcze raz. Która liczba się zmieniła?', hint: 'Tylko position: z 0 na 12, bo napis ma 12 bajtów.', solution: imp(B, U) + STAN + main(`ByteBuffer buffer = ByteBuffer.allocate(32);
show("pusty", buffer);  // 0 32 32
buffer.put("Hello Buffer".getBytes(StandardCharsets.UTF_8));
show("po put", buffer); // 12 32 32`, '') },
    2: { prompt: 'Włóż do bufora napis z polskimi literami, wywołaj flip() i odczytaj go do tablicy byte[] o długości remaining(). Wypisz napis i liczbę bajtów.', hint: 'Bajtów będzie więcej niż liter, bo ó, ż i ł zajmują po dwa.', solution: imp(B, U) + STAN + main(`ByteBuffer buffer = ByteBuffer.allocate(32);
buffer.put("żółw".getBytes(StandardCharsets.UTF_8));
buffer.flip();
show("po flip", buffer); // 0 7 32
byte[] data = new byte[buffer.remaining()];
buffer.get(data);
System.out.println(new String(data, StandardCharsets.UTF_8) + " " + data.length); // żółw 7`, '') },
    3: { prompt: 'Odczytaj zawartość bufora dwa razy, używając rewind(). Co by się stało bez rewind()?', hint: 'Po pierwszym odczycie position równa się limit, więc remaining() daje 0 i wyszedłby pusty napis.', solution: imp(B, U) + main(`ByteBuffer buffer = ByteBuffer.wrap("tekst".getBytes(StandardCharsets.UTF_8));
byte[] first = new byte[buffer.remaining()];
buffer.get(first);
System.out.println("zostało: " + buffer.remaining()); // 0
buffer.rewind();
byte[] second = new byte[buffer.remaining()];
buffer.get(second);
System.out.println(new String(second, StandardCharsets.UTF_8)); // tekst`, '') },
    4: { prompt: 'Włóż do bufora „abcdef”, wywołaj clear() i włóż „XY”. Sprawdź przez get(2), czy stare dane zniknęły.', hint: 'clear() zmienia tylko position i limit. Pod numerem 2 nadal jest litera c.', solution: imp(B) + main(`ByteBuffer buffer = ByteBuffer.allocate(16);
buffer.put("abcdef".getBytes());
buffer.clear();
buffer.put("XY".getBytes());
System.out.println((char) buffer.get(0)); // X
System.out.println((char) buffer.get(2)); // c - stare dane zostały
buffer.flip();
System.out.println(buffer.remaining());   // 2 - ale odczytasz tylko nowe`, '') },
    5: { prompt: 'Utwórz bufor przez wrap(tablica) i porównaj jego trzy liczby z allocate(). Zmień bajt w buforze i sprawdź tablicę.', hint: 'Liczby są takie same. Bufor z wrap() używa twojej tablicy, więc zmiana jest widoczna w obu.', solution: imp(B, U) + STAN + main(`byte[] array = "kot".getBytes(StandardCharsets.UTF_8);
ByteBuffer wrapped = ByteBuffer.wrap(array);
show("wrap", wrapped);                    // 0 3 3
show("allocate", ByteBuffer.allocate(3)); // 0 3 3
wrapped.put((byte) 'p');
System.out.println(new String(array, StandardCharsets.UTF_8)); // pot`, '') },
    6: { prompt: 'Zapisz tekst do pliku przez FileChannel. write() może zapisać tylko część, więc zapisuj, dopóki coś zostało w buforze.', hint: 'while (buffer.hasRemaining()) channel.write(buffer);', solution: imp(...K, U) + main(`Path file = Files.createTempFile("zad", ".txt");
ByteBuffer buffer = ByteBuffer.wrap("Zapis przez kanał".getBytes(StandardCharsets.UTF_8));
try (FileChannel channel = FileChannel.open(file, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
    while (buffer.hasRemaining()) {
        channel.write(buffer);
    }
}
System.out.println(Files.readString(file)); // Zapis przez kanał
Files.delete(file);`) },
    7: { prompt: 'Odczytaj mały plik w całości do bufora o rozmiarze channel.size() i wypisz tekst.', hint: 'Czytaj, dopóki bufor ma miejsce i read() nie zwróci -1. Potem flip() i UTF_8.decode(buffer).', solution: imp(...K, U) + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "Zażółć");
try (FileChannel channel = FileChannel.open(file)) {
    ByteBuffer buffer = ByteBuffer.allocate((int) channel.size());
    while (buffer.hasRemaining() && channel.read(buffer) != -1) {
        // pętla, bo jeden odczyt może dać mniej
    }
    buffer.flip();
    System.out.println(StandardCharsets.UTF_8.decode(buffer)); // Zażółć
}
Files.delete(file);`) },
    8: { prompt: 'Czytaj plik porcjami po 8 bajtów i wypisz liczbę bajtów w każdej. Dodaj test: co zwróci read(), gdy zapomnisz o clear()?', hint: 'Do pełnego bufora nic się nie zmieści i read() zwróci 0, a nie -1. Pętla by się nie skończyła.', solution: imp(...K) + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "x".repeat(20));
try (FileChannel channel = FileChannel.open(file)) {
    ByteBuffer buffer = ByteBuffer.allocate(8);
    int read;
    while ((read = channel.read(buffer)) != -1) {
        System.out.println("porcja: " + read); // 8, 8, 4
        buffer.flip();
        buffer.clear(); // tu normalnie najpierw odczyt danych
    }
}
try (FileChannel channel = FileChannel.open(file)) {
    ByteBuffer buffer = ByteBuffer.allocate(8);
    System.out.println(channel.read(buffer) + " " + channel.read(buffer)); // 8 0
}
Files.delete(file);`) },
    9: { prompt: 'Włóż ten sam napis do dwóch buforów: raz całą tablicą, raz bajt po bajcie. Porównaj je przez equals() przed flip() i po.', hint: 'equals() porównuje tylko bajty od position do limit. Przed flip() to puste miejsce za danymi.', solution: imp(B) + main(`byte[] data = "Test".getBytes();
ByteBuffer a = ByteBuffer.allocate(10), b = ByteBuffer.allocate(20);
a.put(data);
for (byte one : data) b.put(one);
System.out.println(a.equals(b)); // false: zostało 6 i 16 bajtów
a.flip();
b.flip();
System.out.println(a.equals(b)); // true, choć pojemności są różne`, '') },
    10: { prompt: 'W buforze jest „klucz=wartość”. Znajdź znak = i odczytaj obie części. Użyj mark() i reset(), żeby wrócić na początek.', hint: 'mark() zapamiętuje position, reset() do niej wraca. Klucz ma tyle bajtów, ile przeszedłeś do znaku =.', solution: imp(B, U) + main(`ByteBuffer buffer = ByteBuffer.wrap("jezyk=polski".getBytes(StandardCharsets.UTF_8));
buffer.mark();
int length = 0;
while (buffer.get() != '=') length++;
buffer.reset(); // wracam na początek
byte[] key = new byte[length];
buffer.get(key);
buffer.get();   // pomijam =
byte[] value = new byte[buffer.remaining()];
buffer.get(value);
System.out.println(new String(key, StandardCharsets.UTF_8) + " -> " + new String(value, StandardCharsets.UTF_8)); // jezyk -> polski`, '') },
    11: { prompt: 'Skopiuj plik ręcznie: read, flip, write, clear, z buforem na 16 bajtów. Sprawdź wynik przez Files.mismatch().', hint: 'Zapis w pętli while (buffer.hasRemaining()). mismatch() zwraca -1 dla jednakowych plików.', solution: imp(...K) + `static void copy(Path source, Path target) throws IOException {
    try (FileChannel in = FileChannel.open(source);
         FileChannel out = FileChannel.open(target, StandardOpenOption.CREATE, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
        ByteBuffer buffer = ByteBuffer.allocate(16);
        while (in.read(buffer) != -1) {
            buffer.flip();
            while (buffer.hasRemaining()) out.write(buffer);
            buffer.clear();
        }
    }
}

` + main(`Path a = Files.createTempFile("zad", ".txt"), b = Files.createTempFile("zad", ".txt");
Files.writeString(a, "zażółć gęślą jaźń ".repeat(5));
copy(a, b);
System.out.println(Files.mismatch(a, b)); // -1
Files.delete(a);
Files.delete(b);`) },
    12: { prompt: 'Skopiuj plik przez transferTo(). Metoda może przenieść mniej, niż prosisz, więc powtarzaj ją aż do końca. Wypisz liczbę bajtów.', hint: 'Zwiększaj position o wynik transferTo(), dopóki jest mniejsza od size().', solution: imp(...K) + `static long copy(Path source, Path target) throws IOException {
    try (FileChannel in = FileChannel.open(source);
         FileChannel out = FileChannel.open(target, StandardOpenOption.CREATE, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
        long position = 0, size = in.size();
        while (position < size) {
            position += in.transferTo(position, size - position, out);
        }
        return position;
    }
}

` + main(`Path a = Files.createTempFile("zad", ".dat"), b = Files.createTempFile("zad", ".dat");
Files.write(a, new byte[100_000]);
System.out.println(copy(a, b));           // 100000
System.out.println(Files.mismatch(a, b)); // -1
Files.delete(a);
Files.delete(b);`) },
    13: { prompt: 'Użyj transferTo(), żeby wyciąć z pliku tylko środkowy fragment (np. 5 bajtów od dziesiątego) do nowego pliku.', hint: 'transferTo(10, 5, cel). Pierwszy argument to miejsce w pliku źródłowym, drugi to liczba bajtów.', solution: imp(...K) + main(`Path a = Files.createTempFile("zad", ".txt"), b = Files.createTempFile("zad", ".txt");
Files.writeString(a, "0123456789ABCDEFGHIJ");
try (FileChannel in = FileChannel.open(a); FileChannel out = FileChannel.open(b, StandardOpenOption.WRITE)) {
    System.out.println(in.transferTo(10, 5, out)); // 5
    System.out.println(in.position());             // 0 - miejsce w źródle się nie zmienia
}
System.out.println(Files.readString(b)); // ABCDE
Files.delete(a);
Files.delete(b);`) },
    14: { prompt: 'W pliku „AAAAAAAAAA” zamień cztery litery od trzeciego bajtu na „BBBB”, nie ruszając reszty.', hint: 'Otwórz tylko z WRITE, bez TRUNCATE_EXISTING. Potem channel.write(bufor, 3).', solution: imp(...K) + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "AAAAAAAAAA");
try (FileChannel channel = FileChannel.open(file, StandardOpenOption.WRITE)) {
    channel.write(ByteBuffer.wrap("BBBB".getBytes()), 3);
}
System.out.println(Files.readString(file)); // AAABBBBAAA
Files.delete(file);`) },
    15: { prompt: 'Plik zawiera „ABCDEFGHIJKLMNO”. Odczytaj porcje po 5 bajtów od końca: KLMNO, FGHIJ, ABCDE.', hint: 'Metoda read(bufor, miejsce) dla 10, 5 i 0. Przed każdym odczytem clear().', solution: imp(...K, U) + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "ABCDEFGHIJKLMNO");
try (FileChannel channel = FileChannel.open(file)) {
    ByteBuffer buffer = ByteBuffer.allocate(5);
    for (long at = channel.size() - 5; at >= 0; at -= 5) {
        buffer.clear();
        channel.read(buffer, at);
        buffer.flip();
        System.out.println(StandardCharsets.UTF_8.decode(buffer));
    }
}
Files.delete(file);`) },
    16: { prompt: 'Otwórz istniejący plik na trzy sposoby: WRITE, WRITE z TRUNCATE_EXISTING i APPEND. Za każdym razem zapisz „XY” do pliku „abcdef” i porównaj wyniki.', hint: 'Samo WRITE zmienia pierwsze bajty, a reszta zostaje.', solution: imp(...K) + `static String test(Path file, StandardOpenOption... options) throws IOException {
    Files.writeString(file, "abcdef");
    try (FileChannel channel = FileChannel.open(file, options)) {
        channel.write(ByteBuffer.wrap("XY".getBytes()));
    }
    return Files.readString(file);
}

` + main(`Path file = Files.createTempFile("zad", ".txt");
System.out.println(test(file, StandardOpenOption.WRITE)); // XYcdef
System.out.println(test(file, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)); // XY
System.out.println(test(file, StandardOpenOption.APPEND)); // abcdefXY
Files.delete(file);`) },
    17: { prompt: 'Zapisz do bufora liczbę 1 przez putInt() i wypisz jego cztery bajty. Powtórz dla kolejności LITTLE_ENDIAN. Po co to wiedzieć?', hint: 'Domyślnie najważniejszy bajt jest pierwszy. Niektóre formaty, np. BMP i ZIP, zapisują odwrotnie.', solution: imp(B, 'nio.ByteOrder', 'util.Arrays') + main(`ByteBuffer big = ByteBuffer.allocate(4).putInt(1);
System.out.println(Arrays.toString(big.array()));    // [0, 0, 0, 1]
ByteBuffer little = ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN).putInt(1);
System.out.println(Arrays.toString(little.array())); // [1, 0, 0, 0]
// Zła kolejność przy odczycie daje zupełnie inną liczbę
System.out.println(ByteBuffer.wrap(little.array()).getInt()); // 16777216`, '') },
    18: { prompt: 'Czytaj plik „zażółć” porcjami po 3 bajty i zamieniaj każdą na tekst osobno. Zobacz znaki zastępcze. Potem najpierw złóż wszystkie bajty, a dopiero potem zamień.', hint: 'Litera ż ma dwa bajty i może trafić na granicę porcji. Zbieraj bajty w ByteArrayOutputStream.', solution: imp(...K, U, 'io.ByteArrayOutputStream') + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "zażółć");
StringBuilder wrong = new StringBuilder();
ByteArrayOutputStream all = new ByteArrayOutputStream();
try (FileChannel channel = FileChannel.open(file)) {
    ByteBuffer buffer = ByteBuffer.allocate(3);
    while (channel.read(buffer) != -1) {
        buffer.flip();
        all.write(buffer.array(), 0, buffer.limit());
        wrong.append(StandardCharsets.UTF_8.decode(buffer));
        buffer.clear();
    }
}
System.out.println("uszkodzone: " + wrong.toString().contains("\\uFFFD")); // true
System.out.println(all.toString(StandardCharsets.UTF_8)); // zażółć
Files.delete(file);`), },
    19: { prompt: 'Zmapuj plik „0000000000” do odczytu i zapisu, zmień pierwsze 4 bajty na „9999” i odczytaj plik zwykłą metodą.', hint: 'channel.map(MapMode.READ_WRITE, 0, size). Kanał musi być otwarty z READ i WRITE. force() zapisuje zmiany na dysk.', solution: imp(...K, 'nio.MappedByteBuffer') + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "0000000000");
try (FileChannel channel = FileChannel.open(file, StandardOpenOption.READ, StandardOpenOption.WRITE)) {
    MappedByteBuffer mapped = channel.map(FileChannel.MapMode.READ_WRITE, 0, channel.size());
    mapped.put("9999".getBytes());
    mapped.force();
}
System.out.println(Files.readString(file)); // 9999000000
file.toFile().deleteOnExit(); // mapowanie może jeszcze trzymać plik`) },
    20: { prompt: 'Utwórz plik 20 MB i zmierz trzy kopie: strumień z tablicą 8 KB, transferTo() i Files.copy(). Powtórz kilka razy i weź najlepszy czas.', hint: 'Pierwszy przebieg bywa zaburzony. Wynik zależy od systemu i dysku, więc nie zakładaj z góry, kto wygra.', solution: imp(...K, 'io.InputStream', 'io.OutputStream', 'nio.file.StandardCopyOption') + `interface Copier {
    void copy(Path from, Path to) throws IOException;
}

static long best(Copier copier, Path from, Path to) throws IOException {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 3; i++) {
        long start = System.nanoTime();
        copier.copy(from, to);
        best = Math.min(best, (System.nanoTime() - start) / 1_000_000);
    }
    return best;
}

static void streams(Path from, Path to) throws IOException {
    try (InputStream in = Files.newInputStream(from); OutputStream out = Files.newOutputStream(to)) {
        byte[] data = new byte[8192];
        int read;
        while ((read = in.read(data)) != -1) out.write(data, 0, read);
    }
}

static void channels(Path from, Path to) throws IOException {
    try (FileChannel in = FileChannel.open(from);
         FileChannel out = FileChannel.open(to, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
        long position = 0;
        while (position < in.size()) position += in.transferTo(position, in.size() - position, out);
    }
}

` + main(`Path from = Files.createTempFile("zad", ".dat"), to = Files.createTempFile("zad", ".dat");
Files.write(from, new byte[20_000_000]);
System.out.println("strumienie: " + best((a, b) -> streams(a, b), from, to) + " ms");
System.out.println("transferTo: " + best((a, b) -> channels(a, b), from, to) + " ms");
System.out.println("Files.copy: " + best((a, b) -> Files.copy(a, b, StandardCopyOption.REPLACE_EXISTING), from, to) + " ms");
System.out.println(Files.mismatch(from, to)); // -1
Files.delete(from);
Files.delete(to);`) },
    21: { prompt: 'Zapisz 5 rekordów stałej długości: id (int) i cena (double). Potem zmień cenę rekordu 3 bez czytania reszty i odczytaj go.', hint: 'Rekord ma 4 + 8 = 12 bajtów. Cena rekordu 3 zaczyna się w miejscu 3 * 12 + 4.', solution: imp(...K) + main(`final int RECORD = Integer.BYTES + Double.BYTES; // 12
Path file = Files.createTempFile("zad", ".dat");
try (FileChannel channel = FileChannel.open(file, StandardOpenOption.READ, StandardOpenOption.WRITE)) {
    ByteBuffer all = ByteBuffer.allocate(5 * RECORD);
    for (int i = 0; i < 5; i++) all.putInt(i).putDouble(i * 10);
    channel.write(all.flip());

    ByteBuffer price = ByteBuffer.allocate(Double.BYTES).putDouble(99.5).flip();
    channel.write(price, 3L * RECORD + Integer.BYTES);

    ByteBuffer one = ByteBuffer.allocate(RECORD);
    channel.read(one, 3L * RECORD);
    one.flip();
    System.out.println(one.getInt() + ": " + one.getDouble()); // 3: 99.5
    System.out.println(channel.size()); // 60
}
Files.delete(file);`) },
    22: { prompt: 'Napisz append(plik, wpis), która dopisuje wiersz przez kanał APPEND i każe zapisać go na dysk. Dopisz 5 wierszy i sprawdź kolejność.', hint: 'channel.force(true) po zapisie. To wolne, więc robi się to tylko dla ważnych danych.', solution: imp(...K, U) + `static void append(Path file, String entry) throws IOException {
    ByteBuffer line = StandardCharsets.UTF_8.encode(entry + "\\n"); // już gotowy do odczytu
    try (FileChannel channel = FileChannel.open(file, StandardOpenOption.CREATE, StandardOpenOption.APPEND)) {
        while (line.hasRemaining()) channel.write(line);
        channel.force(true);
    }
}

` + main(`Path file = Files.createTempFile("zad", ".log");
for (int i = 1; i <= 5; i++) append(file, "wpis " + i);
System.out.println(Files.readAllLines(file)); // [wpis 1, ..., wpis 5]
Files.delete(file);`) },
    23: { prompt: 'Połącz trzy pliki w jeden przez transferTo(). Kanał wynikowy otwórz raz.', hint: 'Każde wywołanie dopisuje w bieżącym miejscu celu, więc kolejne pliki trafią jeden za drugim.', solution: imp(...K, 'util.List') + `static void join(List<Path> sources, Path target) throws IOException {
    try (FileChannel out = FileChannel.open(target, StandardOpenOption.CREATE, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
        for (Path source : sources) {
            try (FileChannel in = FileChannel.open(source)) {
                long position = 0;
                while (position < in.size()) position += in.transferTo(position, in.size() - position, out);
            }
        }
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path a = Files.writeString(dir.resolve("a"), "raz "), b = Files.writeString(dir.resolve("b"), "dwa "), c = Files.writeString(dir.resolve("c"), "trzy");
Path all = dir.resolve("razem");
join(List.of(a, b, c), all);
System.out.println(Files.readString(all)); // raz dwa trzy
for (Path p : List.of(a, b, c, all, dir)) Files.delete(p);`) },
    24: { prompt: 'Napisz copy(z, do, rozmiarBufora). Zmierz kopiowanie 1 MB z buforem 64 B i 64 KB. Skąd różnica?', hint: 'Każde read() i write() to prośba do systemu. Mały bufor oznacza ich tysiące.', solution: imp(...K) + `static long copy(Path source, Path target, int bufferSize) throws IOException {
    long start = System.nanoTime();
    try (FileChannel in = FileChannel.open(source);
         FileChannel out = FileChannel.open(target, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
        ByteBuffer buffer = ByteBuffer.allocate(bufferSize);
        while (in.read(buffer) != -1) {
            buffer.flip();
            while (buffer.hasRemaining()) out.write(buffer);
            buffer.clear();
        }
    }
    return (System.nanoTime() - start) / 1000;
}

` + main(`Path a = Files.createTempFile("zad", ".dat"), b = Files.createTempFile("zad", ".dat");
Files.write(a, new byte[1_000_000]);
copy(a, b, 1024); // rozgrzewka
System.out.println("64 B:  " + copy(a, b, 64) + " us"); // ponad 15 000 odczytów i tyle samo zapisów
System.out.println("64 KB: " + copy(a, b, 65_536) + " us"); // po 16
System.out.println(Files.mismatch(a, b)); // -1
Files.delete(a);
Files.delete(b);`) },
    25: { prompt: 'Policz wiersze dużego pliku porcjami przez kanał. Uwzględnij ostatni wiersz bez znaku końca. Porównaj z Files.lines().count().', hint: 'Zapamiętaj ostatni bajt. Jeśli nie jest to znak nowej linii, a plik nie jest pusty, dodaj 1.', solution: imp(...K, 'util.stream.Stream') + `static long countLines(Path file) throws IOException {
    long lines = 0;
    byte last = '\\n'; // dla pustego pliku wynik to 0
    try (FileChannel channel = FileChannel.open(file)) {
        ByteBuffer buffer = ByteBuffer.allocate(512);
        while (channel.read(buffer) != -1) {
            buffer.flip();
            while (buffer.hasRemaining()) {
                last = buffer.get();
                if (last == '\\n') lines++;
            }
            buffer.clear();
        }
    }
    return last == '\\n' ? lines : lines + 1;
}

` + main(`Path file = Files.createTempFile("zad", ".txt");
System.out.println(countLines(file)); // 0
Files.writeString(file, "wiersz\\n".repeat(999) + "ostatni");
try (Stream<String> lines = Files.lines(file)) {
    System.out.println(countLines(file) + " " + lines.count()); // 1000 1000
}
Files.delete(file);`) },
    26: { prompt: 'Zmień każdy bajt pliku działaniem ^ z kluczem, bezpośrednio w zmapowanym buforze. Zrób to dwa razy i sprawdź, że wrócił oryginał. Czy to dobre szyfrowanie?', hint: 'mapped.put(i, (byte) (mapped.get(i) ^ key)). To nie szyfrowanie: kluczy jest tylko 256.', solution: imp(...K, 'nio.MappedByteBuffer') + `static void xor(Path file, byte key) throws IOException {
    try (FileChannel channel = FileChannel.open(file, StandardOpenOption.READ, StandardOpenOption.WRITE)) {
        MappedByteBuffer mapped = channel.map(FileChannel.MapMode.READ_WRITE, 0, channel.size());
        for (int i = 0; i < mapped.limit(); i++) {
            mapped.put(i, (byte) (mapped.get(i) ^ key));
        }
        mapped.force();
    }
}

` + main(`Path file = Files.createTempFile("zad", ".dat");
Files.write(file, new byte[]{1, 2, 3});
xor(file, (byte) 0x5A);
System.out.println(Files.readAllBytes(file)[0]); // 91
xor(file, (byte) 0x5A);
System.out.println(Files.readAllBytes(file)[0]); // 1
// Zabawa z bajtami, a nie ochrona danych: 256 kluczy sprawdzisz w chwilę
file.toFile().deleteOnExit();`) },
    27: { prompt: 'Zapisz kilka tekstów w jednym pliku, a w drugim indeks: klucz (int), miejsce (long), długość (int). Napisz find(klucz), która czyta tylko potrzebny fragment.', hint: 'Wpis indeksu ma 16 bajtów. Długość zapisuj w bajtach, a nie w znakach.', solution: imp(...K, U, 'util.Optional') + `static final int ENTRY = 4 + 8 + 4;

static void add(FileChannel data, FileChannel index, int key, String text) throws IOException {
    ByteBuffer bytes = StandardCharsets.UTF_8.encode(text);
    ByteBuffer entry = ByteBuffer.allocate(ENTRY).putInt(key).putLong(data.size()).putInt(bytes.remaining()).flip();
    data.write(bytes, data.size());
    index.write(entry, index.size());
}

static Optional<String> find(FileChannel data, FileChannel index, int key) throws IOException {
    ByteBuffer entry = ByteBuffer.allocate(ENTRY);
    for (long at = 0; at < index.size(); at += ENTRY) {
        entry.clear();
        index.read(entry, at);
        entry.flip();
        if (entry.getInt() == key) {
            long start = entry.getLong();
            ByteBuffer bytes = ByteBuffer.allocate(entry.getInt());
            data.read(bytes, start);
            return Optional.of(StandardCharsets.UTF_8.decode(bytes.flip()).toString());
        }
    }
    return Optional.empty();
}

` + main(`Path a = Files.createTempFile("zad", ".dat"), b = Files.createTempFile("zad", ".idx");
try (FileChannel data = FileChannel.open(a, StandardOpenOption.READ, StandardOpenOption.WRITE);
     FileChannel index = FileChannel.open(b, StandardOpenOption.READ, StandardOpenOption.WRITE)) {
    add(data, index, 7, "żółw");
    add(data, index, 9, "kot");
    System.out.println(find(data, index, 7).orElse("brak")); // żółw
    System.out.println(find(data, index, 9).orElse("brak")); // kot
    System.out.println(find(data, index, 1).orElse("brak")); // brak
}
Files.delete(a);
Files.delete(b);`) },
    28: { prompt: 'Zrób plik, który pamięta tylko 3 ostatnie pomiary (int). Czwarty zapisuje się w miejscu pierwszego. Wypisz je od najstarszego.', hint: 'Miejsce zapisu: (licznik % 3) * 4. Najstarszy pomiar jest tam, gdzie trafi następny zapis.', solution: imp(...K) + `static class LastValues implements AutoCloseable {
    private static final int SLOTS = 3;
    private final FileChannel channel;
    private long count;

    LastValues(Path file) throws IOException {
        channel = FileChannel.open(file, StandardOpenOption.READ, StandardOpenOption.WRITE);
    }

    void add(int value) throws IOException {
        channel.write(ByteBuffer.allocate(4).putInt(value).flip(), count++ % SLOTS * 4);
    }

    String read() throws IOException {
        StringBuilder result = new StringBuilder();
        for (long i = Math.max(0, count - SLOTS); i < count; i++) {
            ByteBuffer one = ByteBuffer.allocate(4);
            channel.read(one, i % SLOTS * 4);
            result.append(one.flip().getInt()).append(' ');
        }
        return result.toString().trim();
    }

    @Override
    public void close() throws IOException {
        channel.close();
    }
}

` + main(`Path file = Files.createTempFile("zad", ".dat");
try (LastValues values = new LastValues(file)) {
    values.add(10);
    values.add(20);
    System.out.println(values.read()); // 10 20
    for (int v : new int[]{30, 40, 50}) values.add(v);
    System.out.println(values.read()); // 30 40 50
}
System.out.println(Files.size(file)); // 12 - plik nie rośnie
Files.delete(file);`) },
    29: { prompt: 'Zablokuj plik przez tryLock() i spróbuj zablokować go drugi raz z tego samego programu. Co się stanie, a co zobaczy inny program?', hint: 'W tym samym programie: OverlappingFileLockException. W innym tryLock() zwróci null. Blokadę zwolni try z zasobami.', solution: imp(...K, 'nio.channels.FileLock', 'nio.channels.OverlappingFileLockException') + main(`Path file = Files.createTempFile("zad", ".lock");
try (FileChannel first = FileChannel.open(file, StandardOpenOption.WRITE);
     FileChannel second = FileChannel.open(file, StandardOpenOption.WRITE)) {
    try (FileLock lock = first.tryLock()) {
        System.out.println("mam blokadę: " + lock.isValid()); // true
        try {
            second.tryLock();
        } catch (OverlappingFileLockException e) {
            System.out.println("ten program już ją ma");
        }
    }
    try (FileLock lock = second.tryLock()) {
        System.out.println("po zwolnieniu: " + (lock != null)); // true
    }
}
Files.delete(file);`) },
    30: { prompt: 'Napisz PersonFile z rekordami: id (int), nazwa (32 bajty), wiek (int). Metody: add(), read(numer), update(numer, osoba), size(). Za długą nazwę odrzuć, a nie ucinaj w połowie litery.', hint: 'Rekord ma 40 bajtów. Długość nazwy licz w bajtach UTF-8. Przy odczycie utnij zera na końcu.', solution: imp(...K, U) + `record Person(int id, String name, int age) {}

static class PersonFile implements AutoCloseable {
    private static final int NAME = 32, RECORD = 4 + NAME + 4;
    private final FileChannel channel;

    PersonFile(Path file) throws IOException {
        channel = FileChannel.open(file, StandardOpenOption.CREATE, StandardOpenOption.READ, StandardOpenOption.WRITE);
    }

    long size() throws IOException {
        return channel.size() / RECORD;
    }

    void add(Person person) throws IOException {
        write(size(), person);
    }

    void update(long number, Person person) throws IOException {
        check(number);
        write(number, person);
    }

    Person read(long number) throws IOException {
        check(number);
        ByteBuffer buffer = ByteBuffer.allocate(RECORD);
        while (buffer.hasRemaining() && channel.read(buffer, number * RECORD + buffer.position()) != -1) {
            // czytaj do pełnego rekordu
        }
        buffer.flip();
        int id = buffer.getInt();
        byte[] name = new byte[NAME];
        buffer.get(name);
        int length = 0;
        while (length < NAME && name[length] != 0) length++;
        return new Person(id, new String(name, 0, length, StandardCharsets.UTF_8), buffer.getInt());
    }

    private void write(long number, Person person) throws IOException {
        byte[] name = person.name().getBytes(StandardCharsets.UTF_8);
        if (name.length > NAME) throw new IllegalArgumentException("za długa nazwa: " + name.length + " bajtów");
        ByteBuffer buffer = ByteBuffer.allocate(RECORD);
        buffer.putInt(person.id()).put(name).position(4 + NAME); // reszta nazwy to zera
        buffer.putInt(person.age()).flip();
        long at = number * RECORD;
        while (buffer.hasRemaining()) at += channel.write(buffer, at);
    }

    private void check(long number) throws IOException {
        if (number < 0 || number >= size()) throw new IndexOutOfBoundsException("nie ma rekordu " + number);
    }

    @Override
    public void close() throws IOException {
        channel.close();
    }
}

` + main(`Path file = Files.createTempFile("zad", ".dat");
try (PersonFile people = new PersonFile(file)) {
    for (int i = 0; i < 5; i++) people.add(new Person(i, "Osoba " + i, 20 + i));
    people.update(2, new Person(2, "Łucja Żak", 41));
    System.out.println(people.read(2)); // Person[id=2, name=Łucja Żak, age=41]
    System.out.println(people.read(3)); // Person[id=3, name=Osoba 3, age=23]
    System.out.println(people.size());  // 5
    try {
        people.add(new Person(9, "ż".repeat(17), 1));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // za długa nazwa: 34 bajtów
    }
}
Files.delete(file);`) },
  },
  quiz: {
    1: Q('B', 'Czym jest FileChannel?', ['Kopią pliku w pamięci', 'Połączeniem z plikiem do odczytu i zapisu', 'Listą plików w katalogu', 'Inną nazwą klasy Path'], 'Kanał sam nie trzyma danych. Przenosi je między plikiem a buforem.'),
    2: Q('D', 'Skąd kanał bierze bajty do zapisu?', ['Prosto z klawiatury', 'Wprost z obiektu String', 'Z listy znaków', 'Z bufora ByteBuffer'], 'write() przyjmuje tylko bufor. Tekst trzeba najpierw zamienić na bajty.'),
    3: Q('B', 'Czy jednym kanałem można czytać i pisać ten sam plik?', ['Nie, zawsze potrzeba dwóch', 'Tak, po otwarciu z READ i WRITE', 'Tak, zawsze i bez podawania opcji', 'Tylko w pliku tekstowym'], 'Strumienie mają na to osobne klasy: do odczytu i do zapisu.'),
    4: Q('B', 'FileChannel.open(path) bez opcji. Do czego jest ten kanał?', ['Do zapisu', 'Do odczytu', 'Do odczytu i zapisu', 'Do dopisywania na końcu'], 'Do zapisu podaj StandardOpenOption.WRITE.'),
    5: Q('D', 'Chcesz zmienić 4 bajty w środku pliku 10 GB. Co wybrać?', ['Files.readString(), zmianę i writeString()', 'BufferedWriter', 'Files.copy()', 'FileChannel i zapis od podanego miejsca'], 'Zmienisz tylko te bajty. Pozostałe sposoby musiałyby przepisać cały plik.'),
    6: Q('B', 'Czym ByteBuffer różni się od byte[]?', ['Sam się powiększa', 'Pamięta miejsce odczytu i granicę', 'Trzyma tekst', 'Zapisuje się na dysk'], 'Dzięki position i limit kolejne put() i get() wiedzą, gdzie działać.'),
    7: Q('D', 'Kiedy kanał naprawdę się przydaje?', ['Przy pliku z ustawieniami', 'Przy wypisywaniu na ekran', 'Przy każdym pliku', 'Przy skokach po dużym pliku'], 'Do zwykłych plików klasa Files daje krótszy kod.'),
    8: Q('A', 'Wczytujesz plik tekstowy 5 KB. Co wybrać?', ['Files.readString()', 'FileChannel z buforem', 'FileChannel.map()', 'ByteBuffer.wrap()'], 'Jedna linia zamiast dziesięciu, a na czasie nic nie stracisz.'),
    9: Q('B', 'Czy java.nio zastąpiło strumienie z java.io?', ['Tak, strumienie usunięto', 'Nie, używa się obu', 'Tak, od Javy 21', 'Nie, java.nio już nie istnieje'], 'Nawet Files.newInputStream() daje zwykły strumień.'),
    10: Q('C', 'Zamieniasz BufferedReader na FileChannel, żeby szybciej czytać wiersze. Czego się spodziewać?', ['Dziesięć razy szybciej', 'Krótszego kodu', 'Dłuższego kodu i podobnego czasu', 'Błędu kompilacji'], 'BufferedReader też czyta dużymi porcjami. Najpierw zmierz, co jest wolne.'),
    11: Q('B', 'Co oznacza position w buforze?', ['Rozmiar bufora', 'Miejsce następnego odczytu lub zapisu', 'Miejsce w pliku', 'Liczbę buforów'], 'Rośnie po każdym put() i get(). Miejsce w pliku pamięta kanał.'),
    12: Q('A', 'Co oznacza limit?', ['Dokąd wolno czytać lub pisać', 'Ile plików można naraz otworzyć', 'Rozmiar pliku', 'Ostatni odczytany bajt'], 'Po flip() stoi zaraz za danymi, więc nie przeczytasz pustego miejsca.'),
    13: Q('C', 'Co oznacza capacity?', ['Liczbę bajtów do odczytu', 'Wolne miejsce na dysku', 'Rozmiar bufora', 'Rozmiar pliku'], 'Ustalasz go przy tworzeniu i już się nie zmieni.'),
    14: Q('C', 'Co wypisze:', ['64 64', '0 0', '0 64', '1 64'], 'Nowy bufor: zaczynasz od początku i możesz wypełnić go w całości.', M('', 'ByteBuffer b = ByteBuffer.allocate(64);\nSystem.out.println(b.position() + " " + b.limit());')),
    15: Q('B', 'Co wypisze:', ['3 3', '3 8', '0 3', '0 8'], 'put() przesuwa tylko position. Limit zmienia dopiero flip().', M('', 'ByteBuffer b = ByteBuffer.allocate(8);\nb.put("Ala".getBytes());\nSystem.out.println(b.position() + " " + b.limit());')),
    16: Q('A', 'W buforze zostały 3 bajty, a robisz get(new byte[5]). Co się stanie?', ['BufferUnderflowException', 'Odczyta 3 i zwróci 3', 'Uzupełni zerami', 'Zwróci -1'], 'Inaczej niż w strumieniu, tu nie ma częściowego odczytu. Tablicę twórz o długości remaining().'),
    17: Q('D', 'Co zwraca remaining()?', ['capacity - limit', 'capacity - position', 'position', 'limit - position'], 'Tyle bajtów można jeszcze odczytać lub zapisać.'),
    18: Q('D', 'Bufor ma 16 bajtów, a potrzebujesz 32. Co zrobić?', ['Zmienić capacity', 'Wywołać limit(32)', 'Wywołać clear()', 'Utworzyć większy i przepisać dane'], 'Zrobisz to przez wiekszy.put(stary.flip()). limit(32) rzuciłoby wyjątek.'),
    19: Q('C', 'Kiedy hasRemaining() zwraca false?', ['Gdy bufor ma same zera', 'Gdy plik się skończył', 'Gdy position równa się limit', 'Zawsze po flip()'], 'O pliku nic nie wie. Jego koniec poznasz po read() równym -1.'),
    20: Q('A', 'while (b.hasRemaining()) channel.write(b); Po co ta pętla?', ['Jeden zapis może nie objąć wszystkiego', 'Żeby zapisać plik dwa razy', 'Żeby wyczyścić bufor', 'Żeby poczekać na dysk'], 'write() zwraca liczbę zapisanych bajtów. Dla zwykłych plików rzadko jest mniejsza, ale dla sieci często.'),
    21: Q('A', 'Co robi flip()?', ['limit = position, position = 0', 'position = 0, limit bez zmian', 'position = 0, limit = capacity', 'Odwraca kolejność bajtów'], 'Przygotowuje świeżo włożone dane do odczytu. Mimo nazwy bajtów nie odwraca.'),
    22: Q('A', 'Po put() od razu robisz get(). Co przeczytasz?', ['Miejsce za danymi, zwykle zera', 'Pierwszy włożony bajt', 'Ostatni włożony bajt', 'Nic, bo zawsze poleci tu wyjątek'], 'position stoi za danymi. Brakuje flip().'),
    23: Q('A', 'Chcesz jeszcze raz przeczytać te same dane z bufora. Co wywołać?', ['rewind()', 'clear()', 'flip() drugi raz', 'compact()'], 'Wraca na początek i zostawia limit. clear() przesunąłby limit za dane.'),
    24: Q('C', 'Co wypisze:', ['4', '8', '0', 'wyjątek'], 'Drugi flip() ustawia limit na bieżące position, czyli 0. Do ponownego odczytu służy rewind().', M('', 'ByteBuffer b = ByteBuffer.allocate(8);\nb.putInt(5);\nb.flip();\nb.flip();\nSystem.out.println(b.remaining());')),
    25: Q('A', 'Kiedy wywołać clear()?', ['Przed kolejnym napełnieniem bufora', 'Przed odczytem danych', 'Zaraz po put()', 'Przed zamknięciem kanału'], 'position wraca na 0, a limit na koniec bufora.'),
    26: Q('B', 'W buforze było hasło. Czy clear() je usunęło?', ['Tak, wstawia zera', 'Nie, bajty nadal tam są', 'Tak, zwalnia pamięć', 'Nie, ale nie da się ich odczytać'], 'Zmieniają się tylko liczby position i limit. Żeby zatrzeć dane, wpisz zera: Arrays.fill(b.array(), (byte) 0).'),
    27: Q('C', 'Co robi mark()?', ['Dopisuje znacznik w pliku', 'Zaznacza koniec danych', 'Zapamiętuje bieżące position', 'Blokuje bufor'], 'Potem reset() wraca w to miejsce. Przydaje się, gdy najpierw trzeba zajrzeć dalej.'),
    28: Q('D', 'Co wypisze:', ['c', 'a', 'd', 'b'], 'mark() zapamiętał miejsce 1. Po odczycie dwóch bajtów reset() tam wrócił.', M('', 'ByteBuffer b = ByteBuffer.wrap("abcd".getBytes());\nb.get();\nb.mark();\nb.get();\nb.get();\nb.reset();\nSystem.out.println((char) b.get());')),
    29: Q('B', 'reset() bez wcześniejszego mark(). Co się stanie?', ['position = 0', 'InvalidMarkException', 'Nic', 'Bufor się wyczyści'], 'Na początek wraca rewind(). Uwaga: flip() i clear() też kasują zapamiętane miejsce.'),
    30: Q('B', 'Jaka jest kolejność w pętli czytającej plik?', ['flip, read, get, clear', 'read, flip, get, clear', 'read, get, flip, clear', 'clear, get, read, flip'], 'Napełnij, przygotuj do odczytu, odczytaj, zrób miejsce.'),
    31: Q('C', 'Otwierasz kanał, żeby zapisać plik od nowa, bez starej treści. Jakie opcje?', ['Samo WRITE', 'WRITE i APPEND', 'WRITE i TRUNCATE_EXISTING', 'Samo READ'], 'Samo WRITE zmieni tylko początek, a dalej zostaną stare bajty.'),
    32: Q('A', 'Dopisujesz do logu. Jaka opcja?', ['APPEND', 'TRUNCATE_EXISTING', 'CREATE_NEW', 'READ'], 'Każdy zapis trafi na koniec, nawet po wywołaniu position(0).'),
    33: Q('C', 'Co wypisze:', ['XY', 'abcdefXY', 'XYcdef', 'XYabcdef'], 'WRITE bez TRUNCATE_EXISTING nadpisuje od początku tylko tyle, ile zapisujesz.', M('', 'Path p = Files.createTempFile("a", "");\nFiles.writeString(p, "abcdef");\ntry (FileChannel c = FileChannel.open(p, StandardOpenOption.WRITE)) {\n    c.write(ByteBuffer.wrap("XY".getBytes()));\n}\nSystem.out.println(Files.readString(p));\nFiles.delete(p);')),
    34: Q('D', 'channel.position(100). Co to zmienia?', ['Rozmiar bufora', 'Rozmiar pliku', 'position w buforze', 'Miejsce w pliku dla następnego odczytu'], 'Kanał i bufor mają osobne position. Łatwo je pomylić.'),
    35: Q('A', 'Jak zadbać o zamknięcie kanału?', ['try (FileChannel c = ...)', 'c = null', 'System.gc()', 'Zamknie się po odczycie'], 'Otwarty kanał to otwarty plik. System ma na nie limit.'),
    36: Q('A', 'Po co channel.force(true)?', ['Żeby dane trafiły na dysk, a nie tylko do systemu', 'Żeby nadpisać plik tylko do odczytu', 'Żeby przyspieszyć zapis', 'Żeby odblokować plik'], 'Chroni przed utratą po zaniku prądu. Jest wolne, więc używa się go np. w bazach danych.'),
    37: Q('D', 'Co zwraca channel.read(buffer)?', ['Odczytany bajt', 'Nowy bufor', 'true lub false', 'Liczbę odczytanych bajtów'], 'Same bajty trafiają do bufora. Na końcu pliku wynik to -1.'),
    38: Q('B', 'Po czym poznasz koniec pliku?', ['read() zwraca 0', 'read() zwraca -1', 'read() rzuca EOFException', 'Bufor ma same zera'], '0 oznacza, że w buforze nie ma już miejsca, a nie koniec pliku.'),
    39: Q('D', 'channel.read(buffer, 40). Co znaczy 40?', ['Ile bajtów odczytać', 'Miejsce w buforze', 'Czas oczekiwania', 'Miejsce w pliku'], 'Liczbę bajtów ustala wolne miejsce w buforze. position kanału się nie zmieni.'),
    40: Q('C', 'Pętla czytająca plik nie kończy się, bo read() ciągle zwraca 0. Czego brakuje?', ['flip()', 'force()', 'clear() po odczycie', 'close()'], 'Bufor jest pełny, więc nic więcej się nie zmieści.'),
    41: Q('A', 'Co robi source.transferTo(0, n, target)?', ['Przenosi bajty prosto do drugiego kanału', 'Usuwa plik źródłowy', 'Zmienia nazwę pliku', 'Zamienia tekst na bajty'], 'Nie potrzebujesz własnego bufora. Źródło zostaje bez zmian.'),
    42: Q('D', 'Dlaczego transferTo() może być szybsze od własnej pętli?', ['Pomija część pliku', 'Kompresuje dane', 'Działa na wielu dyskach', 'System może skopiować dane bez udziału Javy'], 'Czy tak zrobi, zależy od systemu i rodzaju kanałów.'),
    43: Q('C', 'Wynik transferTo() jest mniejszy, niż prosiłeś. Co to znaczy?', ['Plik jest uszkodzony', 'Zabrakło praw', 'Trzeba powtórzyć dla reszty', 'Kopia jest skompresowana'], 'Metoda może przenieść mniej. Dlatego używa się jej w pętli.'),
    44: Q('C', 'Chcesz po prostu skopiować plik. Co jest najprostsze?', ['transferTo() w pętli', 'read() i write() z buforem', 'Files.copy()', 'map() obu plików'], 'Jedna linia, a w środku też korzysta z szybkich sposobów systemu.'),
    45: Q('D', 'Przy jakich plikach sposób kopiowania robi różnicę?', ['Pustych', 'Kilka KB', 'Tylko tekstowych', 'Setki MB i więcej'], 'Dla małych plików więcej czasu zajmuje samo otwarcie.'),
    46: Q('A', 'Serwer wysyła duży plik przez sieć. Czy transferTo() zadziała?', ['Tak, celem może być kanał sieciowy', 'Nie, działa tylko z pliku do pliku', 'Tylko dla tekstu', 'Tylko w tym samym katalogu'], 'Celem jest każdy WritableByteChannel, także SocketChannel.'),
    47: Q('A', 'Kolega twierdzi, że kanały są zawsze szybsze. Jak to sprawdzić?', ['Zmierzyć na swoich plikach', 'Uwierzyć', 'Policzyć linie kodu', 'Zajrzeć do rozmiaru klasy'], 'Wynik zależy od dysku, systemu i rozmiaru danych.'),
    48: Q('D', 'Czym mierzyć czas trwania kopiowania?', ['LocalDate.now()', 'System.currentTimeMillis(), bo jest dokładniejsze', 'Thread.sleep()', 'System.nanoTime()'], 'Zwykły zegar system może w trakcie przestawić i wynik wyjdzie zły.'),
    49: Q('C', 'Druga kopia tego samego pliku jest dużo szybsza od pierwszej. Czemu?', ['Plik się zmniejszył', 'Java zapamiętała wynik', 'System ma już plik w pamięci', 'Druga nic nie kopiuje'], 'Dlatego jeden pomiar to za mało. Powtórz kilka razy i zmieniaj kolejność.'),
    50: Q('A', 'Kiedy zamiast transferTo() potrzebny jest własny bufor?', ['Gdy zmieniasz dane po drodze', 'Gdy plik jest duży', 'Gdy plik jest binarny', 'Zawsze'], 'transferTo() przenosi bajty bez zmian i nie widzisz ich w programie.'),
    51: Q('C', 'Co daje channel.map()?', ['Listę bajtów', 'Mapę Map<Long, Byte>', 'Bufor, za którym stoi plik', 'Kopię pliku na dysku'], 'Czytasz i zmieniasz plik tak, jakby był tablicą w pamięci.'),
    52: Q('B', 'Zmapowany plik ma 1 GB, a czytasz tylko 100 bajtów. Ile trafi do pamięci?', ['1 GB', 'Niewielki fragment', 'Nic', 'Dokładnie 100 bajtów'], 'System wczytuje całe strony, zwykle po 4 KB, i tylko te potrzebne. Czasem kilka na zapas.'),
    53: Q('C', 'Program ciągle skacze po dużym pliku. Czemu map() bywa szybsze?', ['Kompresuje plik', 'Sprawdza mniej błędów', 'Nie prosi systemu przy każdym odczycie', 'Czyta plik od końca'], 'Zwykły read() to za każdym razem wywołanie systemu.'),
    54: Q('B', 'Zmapowany bufor ma służyć tylko do odczytu. Jaki tryb?', ['MapMode.PRIVATE', 'MapMode.READ_ONLY', 'MapMode.READ', 'MapMode.READ_WRITE'], 'Próba put() rzuci ReadOnlyBufferException.'),
    55: Q('D', 'map() z trybem READ_WRITE, a kanał otwarty tylko z WRITE. Co się stanie?', ['Zadziała', 'Zadziała, ale bez odczytu', 'Kod się nie skompiluje', 'Wyjątek, bo brakuje READ'], 'Ten tryb wymaga obu opcji. Poleci NonReadableChannelException.'),
    56: Q('B', 'Mapujesz plik 5 GB jednym wywołaniem map(). Co się stanie?', ['Zadziała', 'IllegalArgumentException', 'OutOfMemoryError', 'Zmapuje pierwsze 2 GB'], 'Bufor numeruje bajty typem int, czyli do ok. 2 GB. Mapuj kawałkami albo użyj Arena i MemorySegment.'),
    57: Q('A', 'Zamknąłeś kanał, a zmapowany bufor nadal działa. Czemu?', ['Mapowanie nie zależy od kanału', 'Kanał się nie zamknął', 'Bufor skopiował sobie cały plik', 'To błąd Javy'], 'Kończy się dopiero, gdy bufor posprząta odśmiecanie pamięci. Do tego czasu plik może być zajęty.'),
    58: Q('C', 'Jak zakończyć mapowanie w wybranym momencie (Java 22+)?', ['mapped.close()', 'mapped.clear()', 'Mapować z Arena i ją zamknąć', 'channel.close()'], 'MappedByteBuffer nie ma metody close(). System.gc() to tylko prośba bez gwarancji.'),
    59: Q('B', 'Do czego map() pasuje najlepiej?', ['Do małego pliku z ustawieniami', 'Do dużego indeksu bazy danych', 'Do dopisywania logu', 'Do czytania z klawiatury'], 'Baza często skacze po tym samym pliku. Przy małym nie ma to znaczenia.'),
    60: Q('C', 'map(READ_WRITE, 0, 100) na pustym pliku. Co się stanie?', ['Wyjątek', 'Bufor będzie miał 0 bajtów', 'Plik urośnie do 100 bajtów', 'Plik zostanie usunięty'], 'W trybie zapisu plik dopasuje się do mapowanego fragmentu.'),
    61: Q('C', 'Masz bufor z tekstem w UTF-8, po flip(). Jak najkrócej dostać tekst?', ['buffer.toString()', 'new String(buffer)', 'StandardCharsets.UTF_8.decode(buffer)', '(String) buffer'], 'toString() bufora pokaże tylko position, limit i capacity.'),
    62: Q('B', 'Czy po UTF_8.encode("tekst") trzeba wywołać flip()?', ['Tak, inaczej odczytasz same zera', 'Nie, bufor jest gotowy do odczytu', 'Tak, dwa razy', 'Nie, bo bufor jest pusty'], 'position jest na 0, a limit za ostatnim bajtem.'),
    63: Q('D', 'Ile bajtów zajmie „żaba” w UTF-8?', ['4', '8', '6', '5'], 'ż ma dwa bajty, pozostałe litery po jednym. Bufor na 4 bajty byłby za mały.'),
    64: Q('C', 'Co wypisze:', ['abc abc', 'abc i wyjątek', 'abc i pusty tekst', 'pusty tekst'], 'decode() przesuwa position na koniec. Przed drugim użyciem wywołaj rewind().', M('', 'ByteBuffer b = ByteBuffer.wrap("abc".getBytes());\nString first = StandardCharsets.UTF_8.decode(b).toString();\nString second = StandardCharsets.UTF_8.decode(b).toString();\nSystem.out.println(first + (second.isEmpty() ? " i pusty tekst" : " " + second));')),
    65: Q('B', 'Czytasz plik porcjami po 1 KB i każdą zamieniasz na tekst. Czasem pojawia się znak �. Czemu?', ['Plik jest zepsuty', 'Litera trafiła na granicę porcji', 'Bufor jest za duży', 'Brakuje force()'], 'Bajty jednej litery trafiły do dwóch porcji. Do tekstu użyj Files.newBufferedReader().'),
    66: Q('D', 'Co wypisze:', ['1', '0', '2', '9'], 'wrap() nie kopiuje tablicy, więc zmiana w buforze jest zmianą w niej.', M('', 'byte[] t = {1, 2};\nByteBuffer b = ByteBuffer.wrap(t);\nb.put((byte) 9);\nSystem.out.println(t[0]);')),
    67: Q('A', 'Czym różni się wrap(tablica) od allocate(n) zaraz po utworzeniu?', ['Tylko tym, że ma już dane', 'Ma inne position', 'Ma mniejszy limit', 'Nie można do niego pisać'], 'Oba mają position 0 i limit równy capacity. Dlatego po wrap() można od razu czytać, bez flip().'),
    68: Q('C', 'channel.write(ByteBuffer.wrap(bajty)). Czy brakuje flip()?', ['Tak, zapisze się pusty plik', 'Tak, będzie wyjątek', 'Nie, wrap() zaczyna od position 0', 'Nie, bo write() sam go wywoła'], 'A flip() byłby tu błędem: ustawiłby limit na 0 i nic by się nie zapisało.'),
    69: Q('C', 'decode() trafia na bajty, które nie są poprawnym UTF-8. Co zrobi?', ['Rzuci wyjątek', 'Pominie je', 'Wstawi znak �', 'Zwróci null'], 'Błąd przejdzie po cichu. Wyjątek dostaniesz z UTF_8.newDecoder().decode(b).'),
    70: Q('B', 'Bufor przyjmuje tylko bajty. Jak włożyć tekst?', ['b.put("tekst")', 'b.put("tekst".getBytes(StandardCharsets.UTF_8))', 'b.putString("tekst")', 'b = "tekst"'], 'Kodowanie podaj wprost i użyj tego samego przy odczycie.'),
    71: Q('D', 'Rekordy mają po 24 bajty. Gdzie zaczyna się rekord numer 5, licząc od zera?', ['W miejscu 5', 'W miejscu 24', 'W miejscu 29', 'W miejscu 120'], '5 * 24 = 120. Dzięki stałej długości nie trzeba czytać poprzednich.'),
    72: Q('A', 'Ile bajtów zajmie b.putInt(7)?', ['4', '1', '7', '8'], 'int zawsze zajmuje 4 bajty, bez względu na wartość. long i double zajmują 8.'),
    73: Q('D', 'W buforze zostały 3 bajty, a wywołujesz getInt(). Co się stanie?', ['Zwróci 0', 'Zwróci liczbę z 3 bajtów', 'Zwróci -1', 'BufferUnderflowException'], 'int potrzebuje czterech. Sprawdź wcześniej remaining() >= 4.'),
    74: Q('A', 'Co wypisze:', ['7 2.5', '2.5 7', '0 2.5', 'wyjątek'], 'Liczby odczytujesz w tej samej kolejności i tymi samymi typami.', M('', 'ByteBuffer b = ByteBuffer.allocate(12);\nb.putInt(7).putDouble(2.5);\nb.flip();\nint n = b.getInt();\ndouble d = b.getDouble();\nSystem.out.println(n + " " + d);')),
    75: Q('A', 'Zapisujesz int, a potem long. Odczytujesz najpierw long. Co się stanie?', ['Dostaniesz przypadkową liczbę', 'Java sama to poprawi', 'Zawsze będzie wyjątek', 'Dostaniesz 0'], 'W buforze są same bajty, bez informacji o typach. Kolejność musisz znać.'),
    76: Q('C', 'Czytasz rozmiar z pliku BMP i zamiast 100 wychodzi 1677721600. Czemu?', ['Plik jest uszkodzony', 'Liczba jest ujemna', 'Odwrotna kolejność bajtów', 'Za mały bufor'], 'Java domyślnie czyta najważniejszy bajt pierwszy. Ustaw order(ByteOrder.LITTLE_ENDIAN).'),
    77: Q('B', 'Plik ma trzymać tylko 1000 ostatnich pomiarów i nie rosnąć. Jak to zrobić?', ['Usuwać plik co 1000 zapisów', 'Zapisywać pod numerem licznik % 1000', 'Dopisywać i czasem kopiować plik', 'Zmniejszać bufor'], 'Pomiar 1000 trafi na miejsce pomiaru 0, a plik zachowa stały rozmiar.'),
    78: Q('B', 'Teksty mają różną długość, a chcesz szybko znaleźć tekst numer 500. Co pomoże?', ['Większy bufor', 'Osobny plik z miejscem i długością', 'Czytanie od końca', 'APPEND'], 'Taki plik to indeks. Podobnie działają bazy danych.'),
    79: Q('D', 'Zapis w miejscu 1000, a plik ma 10 bajtów. Co się stanie?', ['Wyjątek', 'Zapis trafi na miejsce 10', 'Nic się nie zapisze', 'Plik urośnie, a pośrodku będzie luka'], 'Przy odczycie luka to zwykle zera, choć Java tego nie gwarantuje. Sprawdzaj miejsce przed zapisem.'),
    80: Q('D', 'Nazwa ma 20 bajtów w rekordzie, a użytkownik wpisał dłuższą. Co jest najgorsze?', ['Odrzucić ją i pokazać komunikat', 'Przydzielić więcej miejsca', 'Uciąć do całej litery', 'Uciąć po 20 bajtach bez sprawdzenia'], 'Możesz przeciąć literę na pół i przy odczycie pojawi się znak �.'),
    81: Q('D', 'channel.write() na kanale otwartym bez WRITE. Co się stanie?', ['Kod się nie skompiluje', 'Nic się nie zapisze', 'AccessDeniedException', 'NonWritableChannelException'], 'To wyjątek niesprawdzany. Popraw opcje przy open().'),
    82: Q('C', 'putInt(5) do bufora, w którym zostały 2 bajty. Co się stanie?', ['Zapisze połowę', 'Bufor urośnie', 'BufferOverflowException', 'Nadpisze początek'], 'Overflow to za dużo przy zapisie, a underflow to za mało przy odczycie.'),
    83: Q('C', 'BufferUnderflowException zaraz po flip(). Co jest prawdopodobne?', ['Bufor jest za duży', 'Plik jest za duży', 'Danych jest mniej, niż czytasz', 'Zapomniano o clear()'], 'Np. read() odczytał mniej bajtów, niż ma cały rekord.'),
    84: Q('B', 'W buforze zostało pół rekordu, reszta jest w pliku. Co wywołać przed następnym read()?', ['clear()', 'compact()', 'rewind()', 'flip()'], 'Przesunie nieprzeczytane bajty na początek i zrobi za nimi miejsce. clear() pozwoliłby je nadpisać.'),
    85: Q('D', 'Dwa wątki używają jednego kanału: position(n), a potem read(b). Co może pójść źle?', ['Nic, kanał jest bezpieczny', 'Kanał się zamknie', 'Plik się usunie', 'Drugi wątek zmieni position w międzyczasie'], 'Użyj read(b, n). Miejsce podajesz wtedy w tym samym wywołaniu.'),
    86: Q('D', 'Dwa programy zapisują ten sam plik. Jak je powstrzymać przed wchodzeniem sobie w drogę?', ['synchronized', 'volatile', 'channel.force(true)', 'channel.tryLock()'], 'synchronized działa tylko w jednym programie. Oba muszą używać blokady, bo na części systemów nie jest wymuszana.'),
    87: Q('C', 'channel.size() po zamknięciu kanału. Co się stanie?', ['Zwróci 0', 'Zwróci ostatni rozmiar', 'ClosedChannelException', 'Otworzy kanał ponownie'], 'Częsta przyczyna: zwrócenie kanału z metody, która zamknęła go w try.'),
    88: Q('B', 'Co wypisze:', ['1', '3', '4', '0'], 'compact() przesunął dwa nieprzeczytane bajty na początek, więc pod numerem 0 jest teraz 3.', M('', 'ByteBuffer b = ByteBuffer.wrap(new byte[]{1, 2, 3, 4});\nb.get();\nb.get();\nb.compact();\nSystem.out.println(b.get(0));')),
    89: Q('A', 'Rozmiar bufora bierzesz z nagłówka pliku i wychodzi -5. Co zrobi allocate(-5)?', ['IllegalArgumentException', 'Bufor 0 bajtów', 'Bufor 5 bajtów', 'Zwróci null'], 'Liczby z pliku sprawdzaj przed użyciem. Za duża skończy się brakiem pamięci.'),
    90: Q('A', 'allocate((int) channel.size()) dla pliku 6 GB. Co jest nie tak?', ['Rozmiar nie mieści się w int', 'Brakuje flip()', 'size() zwraca rozmiar w KB', 'Nic, to dobry sposób'], 'Rzutowanie utnie liczbę bez ostrzeżenia. Duży plik czytaj porcjami.'),
    91: Q('D', 'Co wypisze:', ['4 -1', '4 4', '6 -1', '4 0'], 'Bufor jest pełny, więc drugi read() zwraca 0. Do końca pliku zostały jeszcze dwa bajty.', M('', 'Path p = Files.createTempFile("a", "");\nFiles.writeString(p, "abcdef");\ntry (FileChannel c = FileChannel.open(p)) {\n    ByteBuffer b = ByteBuffer.allocate(4);\n    System.out.println(c.read(b) + " " + c.read(b));\n}\nFiles.delete(p);')),
    92: Q('D', 'Program zapisuje do pliku same zera zamiast tekstu. Co sprawdzić najpierw?', ['Prawa do pliku', 'Wersję Javy', 'Rozmiar dysku', 'Czy przed write() jest flip()'], 'Bez niego zapisujesz puste miejsce za danymi.'),
    93: Q('B', 'Który opis dobrze pasuje do wyboru narzędzia?', ['FileChannel do wszystkiego', 'Files na co dzień, FileChannel do konkretnych miejsc w pliku', 'Files tylko do małych plików binarnych', 'Strumienie wyłącznie do sieci'], 'Zacznij od najprostszego. Po kanał sięgnij, gdy czegoś brakuje.'),
    94: Q('A', 'Gdzie poza plikami spotkasz ByteBuffer?', ['W komunikacji sieciowej', 'W liczeniu dat', 'W wyrażeniach regularnych', 'W adnotacjach'], 'SocketChannel też czyta i pisze przez bufor.'),
    95: Q('A', 'RandomAccessFile i FileChannel. Co je łączy?', ['Skok w dowolne miejsce pliku', 'Oba mają flip()', 'Oba czytają tylko tekst', 'Oba usunięto z Javy'], 'Tam robi to seek(n), tu position(n) albo read(b, n).'),
    96: Q('C', 'b.get(5) i b.get(). Czym się różnią?', ['Niczym', 'Pierwsza czyta 5 bajtów', 'Pierwsza nie zmienia position', 'Druga czyta cały bufor'], 'Podajesz konkretne miejsce, więc bufor zostaje tam, gdzie był.'),
    97: Q('B', 'allocateDirect() zamiast allocate(). Co się zmienia?', ['Bufor może rosnąć', 'Pamięć jest poza stertą Javy', 'Dane od razu są w pliku', 'Nie trzeba flip()'], 'Może przyspieszyć pracę z kanałem, ale wolniej się tworzy. Opłaca się przy długo używanych buforach.'),
    98: Q('B', 'Program działa wolno. Od czego zacząć?', ['Przepisać na kanały', 'Zmierzyć, co zajmuje czas', 'Powiększyć wszystkie bufory', 'Użyć map()'], 'Często winna jest baza, sieć albo zła pętla, a nie odczyt pliku.'),
    99: Q('A', 'Zapis 64 bajtów na raz jest dużo wolniejszy niż 64 KB. Czemu?', ['Więcej wywołań systemu', 'Małe bufory są wolniej tworzone', 'Dysk nie zna małych plików', 'flip() trwa długo'], 'Każdy zapis ma stały koszt. Typowy rozmiar bufora to 8 KB i więcej.'),
    100: Q('D', 'Bufor pokazuje [pos=5 lim=64 cap=64], a chcesz odczytać włożone 5 bajtów. Co zrobić?', ['clear()', 'Od razu get()', 'compact()', 'flip()'], 'Dostaniesz [pos=0 lim=5]. Wypisanie samego bufora to szybki sposób na szukanie takich błędów.'),
  },
  grafiki: [
    { plik: 'q-flip', pytania: [21, 23, 25, 84, 100], svg: ['warstwy', { title: 'Co ustawia która metoda?',
      alt: 'flip: limit na position i position na 0. rewind: tylko position na 0. clear: position 0, limit capacity. compact: przesuwa resztę na początek.',
      rows: [{ name: 'flip()', desc: 'limit = position, position = 0', tag: 'będę czytać', tone: 'ok' }, { name: 'rewind()', desc: 'position = 0', tag: 'jeszcze raz', tone: 'net' }, { name: 'clear()', desc: 'position = 0, limit = capacity', tag: 'nowe dane', tone: 'host' }, { name: 'compact()', desc: 'reszta na początek, miejsce za nią', tag: 'dopiszę', tone: 'vio' }], note: 'Żadna z nich nie wpisuje zer do bufora.' }] },
    { plik: 'q-bez-flip', pytania: [22, 92], svg: ['warstwy', { title: 'Bufor na 64 bajty po put("tekst")',
      alt: 'Bez flip czytasz od 5 do 64, same zera. Po flip od 0 do 5, tekst.',
      rows: [{ name: 'bez flip()', desc: 'czytasz bajty od 5 do 63', tag: '59 zer', tone: 'no' }, { name: 'po flip()', desc: 'czytasz bajty od 0 do 4', tag: 'tekst', tone: 'ok' }], note: 'Wyjątku nie będzie, tylko złe dane.' }] },
    { plik: 'q-read', pytania: [37, 38, 40, 91], svg: ['warstwy', { title: 'Co zwróciło read()?',
      alt: 'Liczba większa od zera to odczytane bajty, 0 to pełny bufor, -1 to koniec pliku.',
      rows: [{ name: '4096', desc: 'tyle bajtów trafiło do bufora', tag: 'czytaj dalej', tone: 'ok' }, { name: '0', desc: 'w buforze nie ma miejsca', tag: 'brak clear()', tone: 'no' }, { name: '-1', desc: 'nie ma już danych', tag: 'koniec pliku', tone: 'net' }], note: 'Pętla sprawdza tylko -1, więc przy 0 kręci się bez końca.' }] },
    { plik: 'q-opcje', pytania: [4, 31, 32, 33], svg: ['warstwy', { title: 'Zapis XY do pliku abcdef',
      alt: 'WRITE daje XYcdef, z TRUNCATE_EXISTING XY, APPEND abcdefXY, bez opcji wyjątek.',
      rows: [{ name: 'WRITE', desc: 'zmienia tylko początek', tag: 'XYcdef', tone: 'host' }, { name: '+ TRUNCATE', desc: 'najpierw opróżnia plik', tag: 'XY', tone: 'net' }, { name: 'APPEND', desc: 'zawsze na końcu', tag: 'abcdefXY', tone: 'ok' }, { name: 'bez opcji', desc: 'kanał tylko do odczytu', tag: 'wyjątek', tone: 'no' }], note: 'Pełna nazwa drugiej opcji to TRUNCATE_EXISTING.' }] },
    { plik: 'q-rekord', pytania: [39, 71, 72, 95], svg: ['warstwy', { title: 'Rekordy po 24 bajty',
      alt: 'Rekord 0 zaczyna się w miejscu 0, rekord 1 w 24, rekord 5 w 120.',
      rows: [{ name: 'rekord 0', desc: '0 * 24', tag: 'miejsce 0', tone: 'net' }, { name: 'rekord 1', desc: '1 * 24', tag: 'miejsce 24', tone: 'net' }, { name: 'rekord 5', desc: '5 * 24', tag: 'miejsce 120', tone: 'ok' }], note: 'channel.read(bufor, numer * 24) czyta jeden rekord, bez pozostałych.' }] },
    { plik: 'q-kolejnosc', pytania: [75, 76], svg: ['warstwy', { title: 'Liczba 100 zapisana w 4 bajtach',
      alt: 'BIG_ENDIAN 0 0 0 100, LITTLE_ENDIAN 100 0 0 0.',
      rows: [{ name: 'BIG_ENDIAN', desc: 'domyślnie w Javie', tag: '0, 0, 0, 100', tone: 'net' }, { name: 'LITTLE_ENDIAN', desc: 'np. pliki BMP i ZIP', tag: '100, 0, 0, 0', tone: 'host' }, { name: 'pomyłka', desc: 'odczyt w złej kolejności', tag: '1677721600', tone: 'no' }], note: 'bufor.order(ByteOrder.LITTLE_ENDIAN) zmienia kolejność.' }] },
  ],
};
