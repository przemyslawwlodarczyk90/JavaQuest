// 04/17 serialVersionUID
const RW = `static byte[] write(Object object) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
        out.writeObject(object);
    }
    return bytes.toByteArray();
}

static Object read(byte[] data) throws IOException, ClassNotFoundException {
    try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
        return in.readObject();
    }
}`;
// "nowa wersja klasy": w bajtach zamieniamy nazwe klasy na inna o tej samej dlugosci
const REN = `// Udaje nową wersję klasy: w bajtach zamienia jej nazwę na inną o tej samej długości
static byte[] rename(byte[] data, String from, String to) {
    String raw = new String(data, StandardCharsets.ISO_8859_1);
    return raw.replace(from, to).getBytes(StandardCharsets.ISO_8859_1);
}`;
const UID = `static long uid(Class<?> type) {
    return ObjectStreamClass.lookup(type).getSerialVersionUID();
}`;
const wc = s => s.split('\n').map(x => x ? '    ' + x : x).join('\n');
const M = (klasy, main, pom = [RW, REN]) => 'import java.io.*;\nimport java.nio.charset.StandardCharsets;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n' + pom.map(p => wc(p) + '\n\n').join('') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n';
const B = ['io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.IOException', 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable'];
const S = 'nio.charset.StandardCharsets', IC = 'io.InvalidClassException', OSC = ['io.ObjectStreamClass', 'io.Serializable'];
const W = 'IOException, ClassNotFoundException';
const main = (body, wyj = W) => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zapisałeś obiekty do pliku, a potem zmieniłeś klasę. Czy stary plik da się jeszcze odczytać? O tym decyduje numer `serialVersionUID`. Pokażę, kiedy go zostawić, kiedy zmienić i czego on nie załatwi.' },
    { naglowek: 'Czym jest serialVersionUID — i czym NIE jest', nowyNaglowek: 'Numer wersji klasy', tekst: '`serialVersionUID` to liczba typu `long`, która oznacza wersję klasy. Przy zapisie trafia do pliku. Przy odczycie Java porównuje ją z numerem klasy w programie.\n\nTo nie jest numer wersji programu ani numer obiektu. Każda klasa ma swój.' },
    { naglowek: 'serialVersionUID jako numer wersji formularza urzędowego', nowyNaglowek: 'Wzór formularza', tekst: 'Urzędnik patrzy najpierw na numer wzoru w rogu formularza. Jeśli jest inny niż obowiązujący, od razu odmawia i nie czyta reszty. Jeśli się zgadza, przyjmuje, nawet gdy brakuje nowej rubryki. Zostanie po prostu pusta.' },
    { naglowek: 'Porównanie UID przy deserializacji', nowyNaglowek: 'Co się dzieje przy odczycie', tekst: 'Najpierw numer, potem dane:', kod: `numer w pliku == numer klasy  -> wczytaj pola, dopasuj po nazwach
numer w pliku != numer klasy  -> InvalidClassException

InvalidClassException: Person; local class incompatible:
  stream classdesc serialVersionUID = 1, local class serialVersionUID = 2
  (stream: w pliku, local: w programie)`, grafika: { plik: 'porownanie', svg: ['przeplyw', { title: 'Droga starego pliku',
      alt: 'readObject sprawdza numer. Gdy inny, wyjątek. Gdy taki sam, dopasowuje pola po nazwach.',
      steps: [{ code: 'nazwa klasy', lines: ['czy program', 'ją zna?'], tone: 'net' }, { code: 'numer', lines: ['czy jest', 'taki sam?'], tone: 'vio' }, { code: 'pola', lines: ['dopasuj po', 'nazwach'], tone: 'ok' }],
      note: 'Nieznana klasa: ClassNotFoundException. Inny numer: InvalidClassException.' }] } },
    { naglowek: 'Jawna deklaracja', nowyNaglowek: 'Jak go podać', tekst: 'Pole musi się dokładnie tak nazywać oraz być `static`, `final` i typu `long`. `1L` jest równie dobre jak każda inna liczba.', kod: `class Person implements Serializable {
    private static final long serialVersionUID = 1L;
    String name;
    int age;
}` },
    { naglowek: 'Praktyczny przypadek: dodanie nowego pola bez utraty kompatybilności', nowyNaglowek: 'Praktyka: nowe pole, stare pliki', tekst: 'Numer zostaje bez zmian, więc stare pliki nadal się czytają. W polu, którego w nich nie było, znajdzie się `null`, `0` albo `false`. Wartość wpisana przy polu nie zadziała, bo przy odczycie nie ma `new`.', kod: `// Tak wyglądała klasa, gdy zapisywano pliki
class Person implements Serializable {
    private static final long serialVersionUID = 1L;
    String name;
}

// Tak wygląda dzisiaj
class Person implements Serializable {
    private static final long serialVersionUID = 1L; // ten sam
    String name;
    String city = "brak"; // po odczycie starego pliku: null
}`, grafika: { plik: 'zmiany', svg: ['warstwy', {
      title: 'Ten sam numer, zmieniona klasa',
      alt: 'Nowe pole dostaje null lub 0, usunięte jest pomijane, zmiana nazwy gubi wartość, zmiana typu int daje wyjątek.',
      rows: [{ name: 'dodane pole', desc: 'null, 0 albo false', tag: 'działa', tone: 'ok' }, { name: 'usunięte pole', desc: 'wartość z pliku pominięta', tag: 'działa', tone: 'ok' }, { name: 'nowa nazwa pola', desc: 'dla Javy to usunięcie i dodanie', tag: 'dane znikają', tone: 'host' }, { name: 'int na long', desc: 'typy pól się nie zgadzają', tag: 'wyjątek', tone: 'no' }, { name: 'nowa nazwa klasy', desc: 'Java szuka starej', tag: 'wyjątek', tone: 'no' }],
      note: 'Zmiana nazwy pola jest najgroźniejsza, bo nie ma żadnego błędu.' }] } },
    { naglowek: 'Co dzieje się bez jawnej deklaracji serialVersionUID', nowyNaglowek: 'Gdy numeru nie podasz', tekst: 'Java wyliczy go sama z budowy klasy. Wynik wygląda jak losowa liczba, np. `8391023293137552189`, ale dla tej samej klasy jest zawsze taki sam.\n\nNumer zmienią:\n- dodane, usunięte lub przemianowane zwykłe pole,\n- metoda lub konstruktor, które nie są prywatne,\n- nazwa klasy, lista interfejsów.\n\nNie zmienią go:\n- treść metody,\n- metoda prywatna,\n- kolejność pól.' },
    { naglowek: 'ObjectStreamClass — narzędzie do inspekcji UID', nowyNaglowek: 'Jak sprawdzić numer', tekst: 'W programie: `ObjectStreamClass.lookup(Person.class).getSerialVersionUID()`. W terminalu: polecenie `serialver Person` z JDK.\n\nPrzydaje się, gdy klasa nie miała numeru, a pliki już istnieją. Odczytaj wyliczony numer ze starej wersji klasy i wpisz go na stałe. Stare pliki dalej będą działać.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Po aktualizacji programu nie czytają się zapisane dane.\n- Dwa programy wysyłają sobie obiekty i jeden ma starszą wersję klasy.\n- Edytor podkreśla klasę i prosi o `serialVersionUID`.\n- Sesje użytkowników na serwerze przepadają po wdrożeniu.' },
    { naglowek: 'Pułapka: brak jawnego serialVersionUID w klasie długoterminowo przechowywanej', nowyNaglowek: 'Pułapka: niewinna metoda', tekst: 'Klasa nie ma numeru. Dopisujesz publiczną metodę, pól nie ruszasz. Java wylicza inny numer i wszystkie zapisane pliki przestają się czytać. Dowiesz się o tym dopiero od użytkowników.' },
    { naglowek: 'Klasa Serializable bez jawnego UID', nowyNaglowek: 'Klasa bez numeru', tekst: 'Każda taka klasa czeka na kłopot przy następnej zmianie.', kod: `class Config implements Serializable {
    String key;
    String value;

    public String getKey() { return key; } // dopisane później: nowy numer
}` },
    { naglowek: 'Naprawa: zawsze jawna deklaracja', nowyNaglowek: 'Naprawa: numer na stałe', tekst: 'Podaj numer od razu, razem z `Serializable`. Kompilator przypomni o brakujących, gdy dodasz opcję `-Xlint:serial`.', kod: `class Config implements Serializable {
    private static final long serialVersionUID = 1L;
    String key;
    String value;

    public String getKey() { return key; } // numer się nie zmieni
}` },
    { naglowek: 'Kiedy zmieniać wartość serialVersionUID', nowyNaglowek: 'Kiedy zmienić numer?', tekst: '- Dodajesz pole i pusta wartość nie przeszkadza: zostaw.\n- Usuwasz zbędne pole, dodajesz metodę: zostaw.\n- Zmieniasz znaczenie danych, np. cena była w złotych, a jest w groszach: zmień. Lepszy wyraźny błąd niż złe kwoty.\n- Stare pliki muszą działać mimo dużej zmiany: zostaw numer i przelicz dane w `readObject()`.\n\nNie zwiększaj go przy każdej zmianie, bo za każdym razem odetniesz użytkowników od ich danych.\n\nRekordy są wyjątkiem: Java nie porównuje ich numerów, tylko dopasowuje pola po nazwach. Enumy zapisuje po nazwie stałej, bez numeru.' },
    { naglowek: 'Podsumowanie', tekst: '`serialVersionUID` to numer wersji klasy. Inny numer w pliku i w klasie daje `InvalidClassException`. Podawaj go od razu, bo wyliczony przez Javę zmienia się nawet po dodaniu metody. Ten sam numer pozwala dodawać i usuwać pola, ale zmiana nazwy pola gubi dane po cichu. Zmień numer tylko wtedy, gdy stare dane naprawdę nie pasują.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Napisz klasę Book (tytuł, autor) z serialVersionUID = 1L. Zapisz obiekt do pamięci, odczytaj i wypisz oba. Sprawdź też, że numer jest static, więc nie zajmuje miejsca w każdym obiekcie.', hint: 'ByteArrayOutputStream zamiast pliku. Do numeru dostaniesz się bez obiektu: Book.serialVersionUID.', solution: imp(...B) + `static class Book implements Serializable {
    private static final long serialVersionUID = 1L;
    String title, author;

    Book(String title, String author) {
        this.title = title;
        this.author = author;
    }

    @Override
    public String toString() {
        return title + " - " + author;
    }
}

` + RW + '\n\n' + main(`Book book = new Book("Lalka", "Bolesław Prus");
System.out.println(book);
System.out.println(read(write(book))); // Lalka - Bolesław Prus
System.out.println(Book.serialVersionUID); // 1 - należy do klasy`) },
    2: { prompt: 'Napisz klasę Movie bez numeru. Wypisz numer wyliczony przez Javę. Uruchom program dwa razy i porównaj.', hint: 'ObjectStreamClass.lookup(Movie.class).getSerialVersionUID(). Dopóki klasa się nie zmieni, numer jest ten sam.', solution: imp(...OSC) + `static class Movie implements Serializable {
    String title;
    int year;
}

` + main(`long uid = ObjectStreamClass.lookup(Movie.class).getSerialVersionUID();
System.out.println(uid); // duża liczba, za każdym uruchomieniem taka sama`, '') },
    3: { prompt: 'Sprawdź numer czterech klas: z poprawną deklaracją, z literówką w nazwie (serialVersionUid), bez final i klasy bez Serializable.', hint: 'Zła deklaracja jest po cichu pomijana i Java wylicza numer sama. Dla klasy bez Serializable lookup() zwraca null.', solution: imp(...OSC) + `static class Good implements Serializable {
    private static final long serialVersionUID = 5L;
}

static class Typo implements Serializable {
    private static final long serialVersionUid = 5L; // małe „id”
}

static class NotFinal implements Serializable {
    private static long serialVersionUID = 5L;
}

static class Plain {}

` + main(`for (Class<?> type : new Class<?>[]{Good.class, Typo.class, NotFinal.class, Plain.class}) {
    ObjectStreamClass info = ObjectStreamClass.lookup(type);
    System.out.println(type.getSimpleName() + ": " + (info == null ? "nie jest Serializable" : info.getSerialVersionUID()));
}
// Good: 5, Typo i NotFinal: wyliczone duże liczby`, '') },
    4: { prompt: 'Napisz write(obiekt) i read(bajty). Zapisz obiekt Animal i sprawdź, w którym miejscu bajtów jest jego numer.', hint: 'Numer zajmuje 8 bajtów zaraz za nazwą klasy. Znajdź nazwę w tekście ISO_8859_1 i odczytaj long przez ByteBuffer.', solution: imp(...B, S, 'nio.ByteBuffer') + `static class Animal implements Serializable {
    private static final long serialVersionUID = 77L;
    String name = "Reks";
}

` + RW + '\n\n' + main(`byte[] data = write(new Animal());
String name = Animal.class.getName();
int at = new String(data, StandardCharsets.ISO_8859_1).indexOf(name) + name.length();
System.out.println(ByteBuffer.wrap(data).getLong(at)); // 77
System.out.println(((Animal) read(data)).name);        // Reks`) },
    5: { prompt: 'Wypisz wyliczony numer klasy Sample. Potem kolejno dodawaj do niej metodę prywatną, metodę publiczną i konstruktor, za każdym razem uruchamiając program. Które zmiany dały nowy numer?', hint: 'Metoda prywatna niczego nie zmienia. Metoda publiczna i konstruktor zmieniają numer, choć pola są te same.', solution: imp(...OSC) + `// Uruchom, zapisz numer, odkomentuj jedną linię i uruchom ponownie
static class Sample implements Serializable {
    int value;

    // private int secret() { return 1; }  // numer bez zmian
    // public int get() { return value; }  // nowy numer
    // Sample(int value) {}                // nowy numer
}

` + main(`System.out.println(ObjectStreamClass.lookup(Sample.class).getSerialVersionUID());`, ''), },
    6: { prompt: 'Zapisz obiekt klasy PersonV1 (numer 1) i w bajtach zamień nazwę klasy na PersonV2 (numer 2). Odczytaj, złap wyjątek i wypisz komunikat.', hint: 'Tak udajesz nową wersję klasy w jednym programie. Obie nazwy muszą mieć tę samą długość.', solution: imp(...B, S, IC) + `static class PersonV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "Ola";
}

static class PersonV2 implements Serializable {
    private static final long serialVersionUID = 2L;
    String name;
}

` + RW + '\n\n' + REN + '\n\n' + main(`byte[] old = rename(write(new PersonV1()), "PersonV1", "PersonV2");
try {
    read(old);
} catch (InvalidClassException e) {
    System.out.println(e.getMessage());
    // ...stream classdesc serialVersionUID = 1, local class serialVersionUID = 2
}`) },
    7: { prompt: 'Powtórz zmianę wersji, ale z tym samym numerem i nowym polem city = "brak". Co będzie w tym polu po odczycie starych danych?', hint: 'null, bo przy odczycie nie działają ani konstruktor, ani wartości przy polach.', solution: imp(...B, S) + `static class PersonV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "Ola";
}

static class PersonV2 implements Serializable {
    private static final long serialVersionUID = 1L;
    String name;
    String city = "brak";
    int age;
}

` + RW + '\n\n' + REN + '\n\n' + main(`PersonV2 person = (PersonV2) read(rename(write(new PersonV1()), "PersonV1", "PersonV2"));
System.out.println(person.name + " " + person.city + " " + person.age); // Ola null 0`) },
    8: { prompt: 'Dodaj do klasy PersonV2 metodę readObject(), która brakujące pole city zamieni na „nieznane”.', hint: 'in.defaultReadObject(), a potem if (city == null) city = "nieznane";', solution: imp(...B, S) + `static class PersonV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "Ola";
}

static class PersonV2 implements Serializable {
    private static final long serialVersionUID = 1L;
    String name;
    String city;

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        if (city == null) city = "nieznane"; // stary plik
    }
}

` + RW + '\n\n' + REN + '\n\n' + main(`PersonV2 person = (PersonV2) read(rename(write(new PersonV1()), "PersonV1", "PersonV2"));
System.out.println(person.name + ", " + person.city); // Ola, nieznane`) },
    9: { prompt: 'Zrób to samo z rekordami: PointV1(x) z numerem 1 i PointV2(x, y) z numerem 2. Czy odczyt się uda?', hint: 'Tak. Dla rekordów Java nie porównuje numerów, a brakujące y dostanie 0.', solution: imp(...B, S) + `record PointV1(int x) implements Serializable {
    private static final long serialVersionUID = 1L;
}

record PointV2(int x, int y) implements Serializable {
    private static final long serialVersionUID = 2L; // inny numer
}

` + RW + '\n\n' + REN + '\n\n' + main(`System.out.println(read(rename(write(new PointV1(5)), "PointV1", "PointV2"))); // PointV2[x=5, y=0]`) },
    10: { prompt: 'Zapisz obiekt Config do pliku tymczasowego i odczytaj go. Złap osobno: inną wersję klasy, nieznaną klasę i inne błędy odczytu.', hint: 'Kolejność: InvalidClassException, ClassNotFoundException, IOException. Pierwszy jest rodzajem trzeciego.', solution: imp('io.IOException', IC, 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable', 'nio.file.Files', 'nio.file.Path') + `static class Config implements Serializable {
    private static final long serialVersionUID = 1L;
    String key = "timeout", value = "30";
}

static String load(Path file) {
    try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
        Config config = (Config) in.readObject();
        return config.key + "=" + config.value;
    } catch (InvalidClassException e) {
        return "plik z innej wersji programu";
    } catch (ClassNotFoundException e) {
        return "nieznana klasa " + e.getMessage();
    } catch (IOException e) {
        return "błąd odczytu: " + e.getClass().getSimpleName();
    }
}

` + main(`Path file = Files.createTempFile("zad", ".ser");
try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    out.writeObject(new Config());
}
System.out.println(load(file)); // timeout=30
Files.writeString(file, "to nie jest obiekt");
System.out.println(load(file)); // błąd odczytu: StreamCorruptedException
Files.delete(file);`, 'IOException') },
    11: { prompt: 'Zmień nazwę pola: w ItemV1 jest name, w ItemV2 title, a numer ten sam. Pokaż, że dane znikają bez żadnego błędu.', hint: 'Java dopasowuje pola po nazwach. name z pliku pomija, a title dostaje null.', solution: imp(...B, S) + `static class ItemV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "rower";
}

static class ItemV2 implements Serializable {
    private static final long serialVersionUID = 1L;
    String title;
}

` + RW + '\n\n' + REN + '\n\n' + main(`ItemV2 item = (ItemV2) read(rename(write(new ItemV1()), "ItemV1", "ItemV2"));
System.out.println(item.title); // null - rower przepadł, a wyjątku nie było`) },
    12: { prompt: 'Uratuj dane z poprzedniego zadania: w ItemV2 odczytaj stare pole name. Pole title ma działać dla starych i nowych plików.', hint: 'Najprościej zostawić w klasie oba pola, a w readObject() przepisać: if (title == null) title = name.', solution: imp(...B, S) + `static class ItemV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "rower";
}

static class ItemV2 implements Serializable {
    private static final long serialVersionUID = 1L;
    private String name; // tylko dla starych plików
    String title;

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        if (title == null) title = name;
        name = null;
    }
}

` + RW + '\n\n' + REN + '\n\n' + main(`ItemV2 old = (ItemV2) read(rename(write(new ItemV1()), "ItemV1", "ItemV2"));
System.out.println(old.title); // rower
old.title = "hulajnoga";
System.out.println(((ItemV2) read(write(old))).title); // hulajnoga`) },
    13: { prompt: 'Zmień typ pola price: w PriceV1 int, w PriceV2 long. Numer ten sam. Co się stanie?', hint: 'InvalidClassException: incompatible types for field price. Numer się zgadza, ale typy pól nie.', solution: imp(...B, S, IC) + `static class PriceV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    int price = 10;
}

static class PriceV2 implements Serializable {
    private static final long serialVersionUID = 1L;
    long price;
}

` + RW + '\n\n' + REN + '\n\n' + main(`try {
    read(rename(write(new PriceV1()), "PriceV1", "PriceV2"));
} catch (InvalidClassException e) {
    System.out.println(e.getMessage()); // ...incompatible types for field price
}`) },
    14: { prompt: 'Zapisz listę trzech książek i po odczycie porównaj przez equals(). Zrób to dla klasy bez equals() i dla rekordu.', hint: 'Lista porównuje elementy ich metodą equals(). Bez niej liczy się tylko, czy to ten sam obiekt.', solution: imp(...B, 'util.List') + `static class BookClass implements Serializable {
    private static final long serialVersionUID = 1L;
    String title;

    BookClass(String title) {
        this.title = title;
    }
}

record BookRecord(String title) implements Serializable {}

` + RW + '\n\n' + main(`List<BookClass> classes = List.of(new BookClass("A"), new BookClass("B"), new BookClass("C"));
List<BookRecord> records = List.of(new BookRecord("A"), new BookRecord("B"), new BookRecord("C"));
System.out.println(classes.equals(read(write(classes)))); // false
System.out.println(records.equals(read(write(records)))); // true`) },
    15: { prompt: 'Klasa Car dziedziczy po Vehicle. Każda ma swój numer. Zmień numer tylko w rodzicu (VehicleV2) i sprawdź, czy odczyt samochodu się uda.', hint: 'Java sprawdza numer każdej klasy w łańcuchu dziedziczenia, więc wystarczy jedna niezgodna.', solution: imp(...B, S, IC) + `static class VehicleV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String brand = "Toyota";
}

static class CarV1 extends VehicleV1 {
    private static final long serialVersionUID = 1L;
    int doors = 4;
}

static class VehicleV2 implements Serializable {
    private static final long serialVersionUID = 2L; // tylko tu zmiana
    String brand;
}

static class CarV2 extends VehicleV2 {
    private static final long serialVersionUID = 1L;
    int doors;
}

` + RW + '\n\n' + REN + '\n\n' + main(`byte[] data = write(new CarV1());
CarV1 car = (CarV1) read(data);
System.out.println(car.brand + " " + car.doors); // Toyota 4
byte[] changed = rename(rename(data, "CarV1", "CarV2"), "VehicleV1", "VehicleV2");
try {
    read(changed);
} catch (InvalidClassException e) {
    System.out.println(e.getMessage().contains("VehicleV2")); // true
}`) },
    16: { prompt: 'Klasa bez numeru ma już zapisane pliki, a ty chcesz dodać metodę. Pokaż, jak nie stracić danych: odczytaj wyliczony numer i wpisz go w nowej wersji.', hint: 'Numer nowej klasy musi być równy numerowi z pliku. W zadaniu porównaj go ze starą klasą NoteV1.', solution: imp(...OSC) + `// Stara wersja: bez numeru, pliki już istnieją
static class NoteV1 implements Serializable {
    String text = "kup mleko";
}

` + main(`long uid = ObjectStreamClass.lookup(NoteV1.class).getSerialVersionUID();
System.out.println("Wklej do klasy przed zmianą:");
System.out.println("private static final long serialVersionUID = " + uid + "L;");
// Potem dopisz metodę. Numer już się nie zmieni i stare pliki będą działać.
// To samo zrobi w terminalu polecenie serialver`, '') },
    17: { prompt: 'Napisz uid(Klasa.class), która działa też dla klas bez Serializable. Wypisz numery String, ArrayList, wybranego enuma i Object.', hint: 'lookup() zwraca null dla klasy bez Serializable. Zwróć OptionalLong. Enum ma zawsze 0.', solution: imp(...OSC, 'time.DayOfWeek', 'util.ArrayList', 'util.OptionalLong') + `static OptionalLong uid(Class<?> type) {
    ObjectStreamClass info = ObjectStreamClass.lookup(type);
    return info == null ? OptionalLong.empty() : OptionalLong.of(info.getSerialVersionUID());
}

` + main(`for (Class<?> type : new Class<?>[]{String.class, ArrayList.class, DayOfWeek.class, Object.class}) {
    System.out.println(type.getSimpleName() + ": " + uid(type));
}
// DayOfWeek: 0, Object: puste, pozostałe mają numery wpisane w JDK`, '') },
    18: { prompt: 'Serwer zapisuje SessionV1, a klient ma już SessionV2 z innym numerem. Klient ma pokazać zrozumiały komunikat zamiast stosu wywołań i nie wyłączać się.', hint: 'Złap InvalidClassException i napisz użytkownikowi, co ma zrobić. Szczegóły zostaw dla logu.', solution: imp(...B, S, IC) + `static class SessionV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String user = "ola";
}

static class SessionV2 implements Serializable {
    private static final long serialVersionUID = 2L;
    String user;
}

` + RW + '\n\n' + REN + `

static String receive(byte[] data) throws IOException, ClassNotFoundException {
    try {
        return "zalogowano: " + ((SessionV2) read(data)).user;
    } catch (InvalidClassException e) {
        System.out.println("LOG " + e.getMessage());
        return "Program jest w innej wersji niż serwer. Zaloguj się ponownie.";
    }
}

` + main(`System.out.println(receive(rename(write(new SessionV1()), "SessionV1", "SessionV2")));
SessionV2 current = new SessionV2();
current.user = "jan";
System.out.println(receive(write(current))); // zalogowano: jan`) },
    19: { prompt: 'Napisz listę klas swojego programu i sprawdź, które są Serializable, ale nie mają wpisanego numeru. Pomiń rekordy i enumy.', hint: 'type.getDeclaredField("serialVersionUID") rzuci NoSuchFieldException, gdy pola nie ma. Podobnie działa opcja -Xlint:serial.', solution: imp('io.Serializable') + `static class Ticket implements Serializable {
    String event;
}

static class Order implements Serializable {
    private static final long serialVersionUID = 1L;
    int id;
}

static class Plain {}

record Point(int x) implements Serializable {}

static boolean missingUid(Class<?> type) {
    if (!Serializable.class.isAssignableFrom(type) || type.isRecord() || type.isEnum()) return false;
    try {
        type.getDeclaredField("serialVersionUID");
        return false;
    } catch (NoSuchFieldException e) {
        return true;
    }
}

` + main(`for (Class<?> type : new Class<?>[]{Ticket.class, Order.class, Plain.class, Point.class}) {
    if (missingUid(type)) System.out.println("brakuje numeru: " + type.getSimpleName()); // Ticket
}`, '') },
    20: { prompt: 'Napisz loadSettings(bajty): dla danych z innej wersji zwraca ustawienia domyślne i ostrzega, a przy innych błędach rzuca wyjątek dalej.', hint: 'catch tylko na InvalidClassException. Złapanie Exception ukryłoby np. uszkodzony plik.', solution: imp(...B, S, IC) + `static class SettingsV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String theme = "ciemny";
}

static class SettingsV2 implements Serializable {
    private static final long serialVersionUID = 2L;
    String theme = "jasny";
}

` + RW + '\n\n' + REN + `

static SettingsV2 loadSettings(byte[] data) throws IOException, ClassNotFoundException {
    try {
        return (SettingsV2) read(data);
    } catch (InvalidClassException e) {
        System.out.println("Ustawienia ze starej wersji, wracam do domyślnych");
        return new SettingsV2();
    }
}

` + main(`System.out.println(loadSettings(rename(write(new SettingsV1()), "SettingsV1", "SettingsV2")).theme); // jasny
SettingsV2 mine = new SettingsV2();
mine.theme = "zielony";
System.out.println(loadSettings(write(mine)).theme); // zielony
try {
    loadSettings(new byte[]{1, 2, 3, 4});
} catch (IOException e) {
    System.out.println("uszkodzone dane: " + e.getClass().getSimpleName());
}`) },
    21: { prompt: 'Napisz save(obiekt, plik) i load(plik, Klasa.class) dla dowolnej klasy Serializable. Sprawdź na dwóch klasach, także na pomyłce typu.', hint: 'type.cast(obiekt) rzuci ClassCastException od razu w load(). Rzutowanie (T) przepuściłoby zły obiekt.', solution: imp('io.IOException', 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable', 'nio.file.Files', 'nio.file.Path') + `record Book(String title) implements Serializable {}

record Order(int id) implements Serializable {}

static <T extends Serializable> void save(T object, Path file) throws IOException {
    try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
        out.writeObject(object);
    }
}

static <T> T load(Path file, Class<T> type) throws IOException, ClassNotFoundException {
    try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
        return type.cast(in.readObject());
    }
}

` + main(`Path file = Files.createTempFile("zad", ".ser");
save(new Book("Lalka"), file);
System.out.println(load(file, Book.class).title()); // Lalka
save(new Order(7), file);
System.out.println(load(file, Order.class).id()); // 7
try {
    load(file, Book.class);
} catch (ClassCastException e) {
    System.out.println("w pliku jest coś innego niż Book");
}
Files.delete(file);`) },
    22: { prompt: 'Napisz tryRead(bajty): Optional jest pusty tylko wtedy, gdy danych nie da się użyć, bo klasa jest inna lub nieznana. Uszkodzony plik ma rzucać wyjątek.', hint: 'catch (InvalidClassException | ClassNotFoundException e). Nieznaną klasę uzyskasz, zamieniając nazwę w bajtach na taką, której nie ma.', solution: imp(...B, S, IC, 'io.StreamCorruptedException', 'util.Optional') + `record Note1(String text) implements Serializable {}

` + RW + '\n\n' + REN + `

static Optional<Object> tryRead(byte[] data) throws IOException {
    try {
        return Optional.of(read(data));
    } catch (InvalidClassException | ClassNotFoundException e) {
        return Optional.empty();
    }
}

` + main(`byte[] data = write(new Note1("mleko"));
System.out.println(tryRead(data)); // Optional[Note1[text=mleko]]
System.out.println(tryRead(rename(data, "Note1", "Note9"))); // Optional.empty
try {
    tryRead("zwykły tekst".getBytes(StandardCharsets.UTF_8));
} catch (StreamCorruptedException e) {
    System.out.println("to nie jest plik z obiektem");
}`, 'IOException') },
    23: { prompt: 'W ClientV1 jest pole fullName („Ola Lis”), a ClientV2 ma firstName i lastName. Przelicz stare dane w readObject(), żeby nic nie zginęło.', hint: 'Zostaw w ClientV2 pole fullName dla starych plików. Po defaultReadObject() podziel je przez split(" ", 2).', solution: imp(...B, S) + `static class ClientV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String fullName = "Ola Lis";
}

static class ClientV2 implements Serializable {
    private static final long serialVersionUID = 1L;
    private String fullName; // tylko dla starych plików
    String firstName, lastName;

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        if (firstName == null && fullName != null) {
            String[] parts = fullName.split(" ", 2);
            firstName = parts[0];
            lastName = parts.length > 1 ? parts[1] : "";
            fullName = null;
        }
    }
}

` + RW + '\n\n' + REN + '\n\n' + main(`ClientV2 old = (ClientV2) read(rename(write(new ClientV1()), "ClientV1", "ClientV2"));
System.out.println(old.firstName + " | " + old.lastName); // Ola | Lis
ClientV2 again = (ClientV2) read(write(old)); // teraz już w nowej postaci
System.out.println(again.firstName + " | " + again.lastName); // Ola | Lis`) },
    24: { prompt: 'Cena w OrderV1 była w złotych, a w OrderV2 jest w groszach, w tym samym polu int price. Pokaż błędną kwotę przy tym samym numerze. Popraw, dodając w klasie pole z numerem formatu.', hint: 'W starych plikach nowego pola format nie ma, więc po odczycie będzie w nim 0. To znak, że trzeba pomnożyć przez 100.', solution: imp(...B, S) + `static class OrderV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    int price = 25; // złote
}

static class OrderV2 implements Serializable {
    private static final long serialVersionUID = 1L;
    int price; // grosze
}

static class OrderV3 implements Serializable {
    private static final long serialVersionUID = 1L;
    int price;      // grosze
    int format = 1; // w starych plikach go nie ma: 0

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        if (format == 0) {
            price *= 100;
            format = 1;
        }
    }
}

` + RW + '\n\n' + REN + '\n\n' + main(`byte[] data = write(new OrderV1());
System.out.println(((OrderV2) read(rename(data, "OrderV1", "OrderV2"))).price); // 25 groszy zamiast 25 zł
OrderV3 fixed = (OrderV3) read(rename(data, "OrderV1", "OrderV3"));
System.out.println(fixed.price); // 2500
System.out.println(((OrderV3) read(write(fixed))).price); // 2500, a nie 250000`) },
    25: { prompt: 'Dopisz do klasy metodę readObject(), która wypisuje „wczytano” i sprawdza dane. Zobacz, co się stanie, gdy zrobisz ją publiczną.', hint: 'Metoda musi być prywatna, zwracać void i mieć parametr ObjectInputStream. Inna jest po cichu pomijana.', solution: imp(...B) + `static class Good implements Serializable {
    private static final long serialVersionUID = 1L;
    String data = "a";

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        System.out.println("wczytano " + data);
    }
}

static class Ignored implements Serializable {
    private static final long serialVersionUID = 1L;
    String data = "b";

    public void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        System.out.println("wczytano " + data);
    }
}

` + RW + '\n\n' + main(`read(write(new Good()));    // wczytano a
read(write(new Ignored())); // nic - metoda nie jest prywatna
System.out.println("koniec");`) },
    26: { prompt: 'Napisz test pilnujący numerów: mapa nazwa klasy → oczekiwany numer. Program ma zgłosić klasę, której numer się zmienił.', hint: 'Porównaj uid(klasa) z wartością z mapy. Taki test zatrzyma przypadkową zmianę przed wydaniem.', solution: imp(...OSC, 'util.LinkedHashMap', 'util.Map') + `static class Account implements Serializable {
    private static final long serialVersionUID = 1L;
}

static class Invoice implements Serializable {
    private static final long serialVersionUID = 3L; // ktoś zmienił z 2
}

` + main(`Map<Class<?>, Long> expected = new LinkedHashMap<>();
expected.put(Account.class, 1L);
expected.put(Invoice.class, 2L);
expected.forEach((type, uid) -> {
    long actual = ObjectStreamClass.lookup(type).getSerialVersionUID();
    System.out.println(type.getSimpleName() + ": " + (actual == uid ? "OK" : "było " + uid + ", jest " + actual));
});
// Account: OK
// Invoice: było 2, jest 3`, '') },
    27: { prompt: 'Zrób test zgodności ze starym plikiem: zapisz bajty starej wersji jako tekst Base64 w kodzie testu i odczytaj je obecną klasą.', hint: 'Base64.getEncoder().encodeToString(bajty). Taki tekst zostaje w teście na zawsze i wykryje zmianę, która psuje stare pliki.', solution: imp(...B, 'util.Base64') + `static class Profile implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "Ola";
    int level = 5;
}

` + RW + '\n\n' + main(`// Raz: wypisz i wklej do testu
String saved = Base64.getEncoder().encodeToString(write(new Profile()));
System.out.println(saved.length() + " znaków");

// W teście: stały tekst sprzed lat i obecna klasa
Profile old = (Profile) read(Base64.getDecoder().decode(saved));
System.out.println(old.name.equals("Ola") && old.level == 5 ? "stare pliki działają" : "BŁĄD");`) },
    28: { prompt: 'Napisz program, który bez wczytywania obiektu pokazuje, jakie klasy i numery są w pliku .ser. Przyda się, gdy nie masz tych klas.', hint: 'Podklasa ObjectInputStream z metodą readClassDescriptor(): wywołaj super i wypisz getName() oraz getSerialVersionUID().', solution: imp(...B, 'io.InputStream', 'io.ObjectStreamClass', 'util.ArrayList', 'util.List') + `static class Address implements Serializable {
    private static final long serialVersionUID = 3L;
    String city = "Gdynia";
}

static class Person implements Serializable {
    private static final long serialVersionUID = 8L;
    Address address = new Address();
}

static class Inspector extends ObjectInputStream {
    final List<String> found = new ArrayList<>();

    Inspector(InputStream in) throws IOException {
        super(in);
    }

    @Override
    protected ObjectStreamClass readClassDescriptor() throws IOException, ClassNotFoundException {
        ObjectStreamClass info = super.readClassDescriptor();
        found.add(info.getName() + " = " + info.getSerialVersionUID());
        return info;
    }
}

` + RW + '\n\n' + main(`try (Inspector in = new Inspector(new ByteArrayInputStream(write(new Person())))) {
    try {
        in.readObject();
    } catch (ClassNotFoundException e) {
        System.out.println("nie mam klasy " + e.getMessage()); // lista i tak pokaże, co było w pliku
    }
    in.found.forEach(System.out::println); // ...Person = 8, ...Address = 3
}`) },
    29: { prompt: 'Zapisuj dane tak, żeby nie zależały od klasy: w pliku najpierw numer formatu, potem pola. Napisz odczyt formatu 1 (nazwa) i 2 (nazwa i wiek).', hint: 'DataOutputStream: writeInt(format), writeUTF(nazwa). Przy odczycie switch po numerze formatu.', solution: imp('io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.DataInputStream', 'io.DataOutputStream', 'io.IOException') + `record Account(String name, int age) {}

static byte[] writeV1(String name) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (DataOutputStream out = new DataOutputStream(bytes)) {
        out.writeInt(1);
        out.writeUTF(name);
    }
    return bytes.toByteArray();
}

static byte[] writeV2(Account account) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (DataOutputStream out = new DataOutputStream(bytes)) {
        out.writeInt(2);
        out.writeUTF(account.name());
        out.writeInt(account.age());
    }
    return bytes.toByteArray();
}

static Account read(byte[] data) throws IOException {
    try (DataInputStream in = new DataInputStream(new ByteArrayInputStream(data))) {
        int format = in.readInt();
        return switch (format) {
            case 1 -> new Account(in.readUTF(), 0);
            case 2 -> new Account(in.readUTF(), in.readInt());
            default -> throw new IOException("nieznany format " + format);
        };
    }
}

` + main(`System.out.println(read(writeV1("Ola")));                  // Account[name=Ola, age=0]
System.out.println(read(writeV2(new Account("Jan", 30)))); // Account[name=Jan, age=30]
try {
    read(new byte[]{0, 0, 0, 9});
} catch (IOException e) {
    System.out.println(e.getMessage()); // nieznany format 9
}`, 'IOException') },
    30: { prompt: 'Zbierz wszystko: dla zmian „nowe pole”, „usunięte pole”, „zmieniony typ” i „inny numer” wypisz, czy stary zapis się odczyta. Użyj jednej metody check().', hint: 'Klasa bazowa zapisu DataV1 i cztery klasy o nazwach tej samej długości, np. DataV2–DataV5.', solution: imp(...B, S, IC) + `static class DataV1 implements Serializable {
    private static final long serialVersionUID = 1L;
    String name = "Ola";
    int age = 30;
}

static class DataV2 implements Serializable { // nowe pole
    private static final long serialVersionUID = 1L;
    String name, city;
    int age;
}

static class DataV3 implements Serializable { // usunięte pole
    private static final long serialVersionUID = 1L;
    String name;
}

static class DataV4 implements Serializable { // zmieniony typ
    private static final long serialVersionUID = 1L;
    String name, age;
}

static class DataV5 implements Serializable { // inny numer
    private static final long serialVersionUID = 2L;
    String name;
    int age;
}

` + RW + '\n\n' + REN + `

static void check(String change, Class<?> type) throws IOException, ClassNotFoundException {
    try {
        read(rename(write(new DataV1()), "DataV1", type.getSimpleName()));
        System.out.println(change + ": odczyt się uda");
    } catch (InvalidClassException e) {
        System.out.println(change + ": wyjątek");
    }
}

` + main(`check("nowe pole", DataV2.class);       // odczyt się uda
check("usunięte pole", DataV3.class);   // odczyt się uda
check("zmieniony typ", DataV4.class);   // wyjątek
check("inny numer", DataV5.class);      // wyjątek`) },
  },
  quiz: {
    1: Q('A', 'Czym jest serialVersionUID?', ['Numerem wersji klasy', 'Numerem obiektu', 'Numerem wersji programu', 'Hasłem do pliku'], 'Java zapisuje go w pliku i porównuje przy odczycie z numerem klasy w programie.'),
    2: Q('A', 'Która deklaracja jest poprawna?', ['private static final long serialVersionUID = 1L;', 'private static final String serialVersionUID = "1";', 'private final long serialVersionUID = 1L;', 'private static final long serialVersionId = 1L;'], 'Musi być static i final, typu long i o dokładnie takiej nazwie. Inną Java pominie bez ostrzeżenia.'),
    3: Q('B', 'Co Java porównuje przy odczycie?', ['Datę pliku z datą klasy', 'Numer z pliku z numerem klasy', 'Rozmiar pliku z rozmiarem obiektu', 'Wersję Javy z wersją pliku'], 'Dopiero gdy się zgadzają, zaczyna wczytywać pola.'),
    4: Q('C', 'W pliku jest numer 1, a w klasie 2. Co się stanie?', ['Odczyt się uda', 'Pola będą puste', 'InvalidClassException', 'ClassNotFoundException'], 'Java nie próbuje nawet dopasować danych. Komunikat pokazuje oba numery.'),
    5: Q('B', 'Numery są takie same, ale klasa ma jedno pole więcej. Co się stanie?', ['InvalidClassException', 'Odczyt się uda, nowe pole będzie puste', 'Java zapyta o wartość', 'Nowe pole dostanie wartość wpisaną przy nim'], 'Puste znaczy null, 0 albo false. Wartość wpisana przy polu działa tylko przy new.'),
    6: Q('D', 'Co się zepsuje, gdy serialVersionUID będzie private?', ['Kod się nie skompiluje', 'Java go nie znajdzie przy odczycie', 'Podklasa go odziedziczy', 'Nic, tak się zwykle pisze'], 'Java czyta go bez względu na private. Każda klasa i tak potrzebuje własnego numeru.'),
    7: Q('A', 'Zapomniałeś słowa final przy serialVersionUID. Co się stanie?', ['Java pominie to pole i wyliczy numer sama', 'Kod się nie skompiluje', 'Nic, numer będzie działał', 'Zapis rzuci wyjątek'], 'Błąd jest cichy. Pokaże go opcja kompilatora -Xlint:serial.'),
    8: Q('D', 'Do czego służy polecenie serialver z JDK?', ['Uruchamia program', 'Odczytuje obiekty z plików .ser', 'Zmienia wersję Javy', 'Pokazuje numer podanej klasy'], 'Wypisuje gotową linię do wklejenia, także z numerem wyliczonym przez Javę.'),
    9: Q('B', 'Jak w programie sprawdzić numer klasy Person?', ['Person.getVersion()', 'ObjectStreamClass.lookup(Person.class).getSerialVersionUID()', 'Person.class.getSerialVersionUID()', 'new Person().hashCode()'], 'Zadziała też dla klas, które nie mają wpisanego numeru.'),
    10: Q('B', 'ObjectStreamClass.lookup(X.class) zwraca null. Co to znaczy?', ['Klasa nie ma pól', 'Klasa nie jest Serializable', 'Numer wynosi 0', 'Klasa jest prywatna'], 'Taka klasa nie ma numeru, bo jej obiektów nie da się zapisać.'),
    11: Q('D', 'Klasa nie ma wpisanego numeru. Skąd go bierze Java?', ['Przyjmuje 0 dla każdej klasy', 'Zawsze przyjmuje 1', 'Losuje', 'Wylicza z budowy klasy'], 'Bierze pod uwagę nazwę, pola, metody i interfejsy.'),
    12: Q('B', 'Zamieniasz miejscami dwa pola w klasie bez numeru. Czy wyliczony numer się zmieni?', ['Tak, każda zmiana daje nowy numer', 'Nie, kolejność nie ma znaczenia', 'Tylko dla pól tekstowych', 'Tak, bo zmienia się też nazwa'], 'Java sortuje pola po nazwie, zanim policzy numer.'),
    13: Q('B', 'W klasie bez numeru dopisujesz publiczną metodę. Co ze starymi plikami?', ['Nadal się czytają', 'Odczyt rzuci InvalidClassException', 'Pola będą puste', 'Nic się nie zmieni, bo dane są te same'], 'Wyliczony numer jest już inny, chociaż pola się nie zmieniły.'),
    14: Q('D', 'Zmieniasz tylko treść metody, bez jej nazwy i parametrów. Co z wyliczonym numerem?', ['Zmieni się', 'Wyniesie 0', 'Zniknie', 'Zostanie taki sam'], 'Liczy się nagłówek metody, a nie to, co robi.'),
    15: Q('D', 'Dwie klasy o różnych nazwach mają identyczne pola i nie mają numeru. Co z ich numerami?', ['Będą takie same', 'Oba będą 0', 'Java ich nie wyliczy', 'Będą różne'], 'Nazwa klasy też wchodzi do obliczeń.'),
    16: Q('D', 'Uruchamiasz ten sam program 10 razy. Czy wyliczony numer się zmienia?', ['Tak, za każdym razem', 'Tak, po każdym restarcie komputera', 'Zależy od godziny', 'Nie, dopóki nie zmienisz klasy'], 'Wygląda na losowy, ale wynika z budowy klasy.'),
    17: Q('B', 'Czemu nie warto polegać na wyliczonym numerze?', ['Jest za długi', 'Zmienia go nawet drobna zmiana w klasie', 'Spowalnia zapis', 'Działa tylko w Windows'], 'Stare pliki przestają się czytać, choć dane nadal pasują.'),
    18: Q('C', 'Jak skłonić kompilator, żeby wypisał klasy bez numeru?', ['javac -verbose', 'java -version', 'javac -Xlint:serial', 'javac -release 21'], 'Bez tej opcji nie powie nic. W Mavenie i Gradle można ją dodać na stałe.'),
    19: Q('A', 'Do klasy bez numeru dopisujesz prywatną metodę. Co z numerem?', ['Zostaje taki sam', 'Zmienia się', 'Zeruje się', 'Zapis przestaje działać'], 'Liczą się tylko metody dostępne z zewnątrz. Lepiej jednak wpisać numer i o tym nie myśleć.'),
    20: Q('C', 'Klasa bez numeru ma już pliki u klientów, a chcesz ją zmienić. Co zrobić najpierw?', ['Wpisać 1L', 'Skasować pliki', 'Odczytać wyliczony numer i wpisać go w klasie', 'Zmienić nazwę klasy'], 'Wtedy numer z plików nadal będzie pasował. 1L odcięłoby wszystkie stare pliki.'),
    21: Q('B', 'Jaki wyjątek mówi o niezgodnym numerze?', ['ClassNotFoundException', 'InvalidClassException', 'NotSerializableException', 'ClassCastException'], 'Pierwszy z listy oznacza, że programowi w ogóle brakuje klasy.'),
    22: Q('B', 'Który blok catch złapie InvalidClassException?', ['catch (RuntimeException e)', 'catch (IOException e)', 'catch (ClassNotFoundException e)', 'catch (Error e)'], 'To rodzaj IOException. Gdy chcesz go obsłużyć inaczej, daj jego catch wyżej.'),
    23: Q('D', 'Kiedy dowiesz się o niezgodnym numerze?', ['Przy kompilacji', 'Przy zapisie', 'Przy starcie programu', 'Dopiero przy odczycie starego pliku'], 'Dlatego warto mieć test, który czyta plik zapisany starszą wersją.'),
    24: Q('C', '„stream classdesc serialVersionUID = 1, local class serialVersionUID = 2”. Co znaczy ta 1?', ['Numer klasy w programie', 'Liczbę błędów', 'Numer zapisany w pliku', 'Liczbę obiektów'], 'stream to dane, które czytasz, a local to klasa w twoim programie.'),
    25: Q('A', '„incompatible types for field price”. Co się stało?', ['Pole price ma teraz inny typ niż w pliku', 'Numery są różne', 'Pole price jest puste', 'Brakuje pola price'], 'Numer się zgadzał, ale int z pliku nie pasuje np. do long w klasie.'),
    26: Q('C', 'Co wypisze:', ['Ola 0', 'Ola 18', 'Ola null 0', 'wyjątek'], 'Pól city i age nie było w pliku. Wartości wpisane przy polach działają tylko przy new.', M('class PersonV1 implements Serializable {\n    private static final long serialVersionUID = 1L;\n    String name = "Ola";\n}\n\nclass PersonV2 implements Serializable {\n    private static final long serialVersionUID = 1L;\n    String name;\n    String city = "brak";\n    int age = 18;\n}', '// udajemy, że klasa zmieniła się od czasu zapisu\nPersonV2 p = (PersonV2) read(rename(write(new PersonV1()), "PersonV1", "PersonV2"));\nSystem.out.println(p.name + " " + p.city + " " + p.age);')),
    27: Q('C', 'Gdzie w pliku .ser jest zapisany numer?', ['W nazwie pliku', 'Na samym końcu', 'Zaraz za nazwą klasy', 'Nie ma go tam'], 'Każda zapisana klasa ma w pliku nazwę, numer i listę pól.'),
    28: Q('A', 'Pliku z ustawieniami nie da się odczytać, bo jest z innej wersji. Co jest rozsądne?', ['Użyć domyślnych i poinformować', 'Zamknąć program', 'Pominąć po cichu', 'Zmienić numer w pliku'], 'Ustawienia łatwo odtworzyć. Przy ważnych danych trzeba by je przeliczyć, a nie porzucić.'),
    29: Q('A', '„no valid constructor” w InvalidClassException. Czego brakuje?', ['Konstruktora bez argumentów w rodzicu bez Serializable', 'Konstruktora w zapisywanej klasie', 'Numeru wersji', 'Pola final'], 'Pól takiego rodzica nie ma w pliku, więc Java musi go utworzyć konstruktorem.'),
    30: Q('B', 'Czemu Java woli rzucić wyjątek niż wczytać dane z innym numerem?', ['Bo tak jest szybciej', 'Bo złe dane wczytane po cichu są groźniejsze', 'Bo nie umie czytać starych plików', 'Bo plik jest uszkodzony'], 'Zmieniony numer to sygnał od autora klasy: stare dane nie pasują.'),
    31: Q('C', 'Dodajesz pole email, które może być puste. Co z numerem?', ['Zwiększyć o 1', 'Usunąć go z klasy', 'Zostawić bez zmian', 'Ustawić na 0'], 'Stare pliki dalej będą działać, a email będzie w nich null.'),
    32: Q('D', 'Usuwasz z klasy pole fax. W starych plikach ono jest. Co przy odczycie?', ['Wyjątek', 'Pole wróci do klasy', 'Pozostałe pola też będą puste', 'Wartość zostanie pominięta'], 'Przy tym samym numerze Java wczyta pozostałe pola.'),
    33: Q('A', 'Zmieniasz typ pola z int na long, numer ten sam. Co ze starymi plikami?', ['InvalidClassException', 'Java zamieni int na long', 'W polu będzie 0', 'W polu będzie null'], 'W zwykłym kodzie taka zamiana działa sama, ale przy odczycie typy pól muszą być takie same.'),
    34: Q('A', 'Zmieniasz nazwę pola z name na title, numer ten sam. Co przy odczycie?', ['title będzie null, bez żadnego błędu', 'title dostanie wartość name', 'InvalidClassException', 'Kod się nie skompiluje'], 'Pola są dopasowywane po nazwach. To najgroźniejsza zmiana, bo dane znikają po cichu.'),
    35: Q('D', 'Pole price było w złotych, a teraz ma być w groszach. Typ i nazwa bez zmian. Co zrobić?', ['Nic', 'Zmienić kolejność pól', 'Dodać transient', 'Zmienić numer albo przeliczyć stare dane'], 'Bez tego 25 zł ze starego pliku stanie się 25 groszami.'),
    36: Q('A', 'Numery się zgadzają. Czy odczyt na pewno się uda?', ['Nie, np. typ pola może nie pasować', 'Tak, zawsze', 'Tak, jeśli plik jest mały', 'Nie, trzeba jeszcze podać hasło'], 'Zgodny numer znaczy tylko: spróbuj wczytać.'),
    37: Q('A', 'Przenosisz klasę Person do innego pakietu, numer bez zmian. Co ze starymi plikami?', ['ClassNotFoundException', 'Odczytają się', 'Pola będą puste', 'InvalidClassException'], 'W pliku jest pełna nazwa z pakietem. Program szuka starej i nie znajduje.'),
    38: Q('C', 'Stare pliki mają pole fullName, a klasa ma teraz imię i nazwisko. Gdzie je podzielić?', ['W konstruktorze', 'W pliku .ser', 'W readObject()', 'W getterze imienia'], 'Zostaw pole fullName w klasie, po defaultReadObject() podziel je i wpisz do nowych pól.'),
    39: Q('B', 'Po starym pliku pole city jest puste. Jak zamienić je na „nieznane”?', ['Wpisać wartość przy polu', 'Ustawić w readObject()', 'Ustawić w konstruktorze', 'Dodać final'], 'Konstruktor i wartości przy polach nie działają przy odczycie zwykłej klasy.'),
    40: Q('D', 'Chcesz, żeby nowa wersja celowo odrzucała stare pliki. Co zrobić?', ['Zmienić nazwę pliku', 'Usunąć jedno pole', 'Dodać komentarz', 'Zmienić serialVersionUID'], 'Dostaniesz wyraźny wyjątek zamiast źle zrozumianych danych.'),
    41: Q('B', 'W teście zapisujesz obiekt do ByteArrayOutputStream. Co to daje?', ['Mniejszy obiekt', 'Test bez plików na dysku', 'Inny numer klasy', 'Szyfrowanie'], 'Bajty odczytasz przez ByteArrayInputStream i nie trzeba sprzątać.'),
    42: Q('D', 'Co wypisze:', ['0', '1', 'null', '7'], 'Pole jest static final, typu long i ma właściwą nazwę, więc Java bierze jego wartość.', M('class A implements Serializable {\n    private static final long serialVersionUID = 7L;\n}', 'System.out.println(ObjectStreamClass.lookup(A.class).getSerialVersionUID());', [])),
    43: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Literówka: „Uid” zamiast „UID”. Java tego pola nie zna i wylicza numer sama.', M('class A implements Serializable {\n    private static final long serialVersionUid = 7L;\n}', 'System.out.println(ObjectStreamClass.lookup(A.class).getSerialVersionUID() == 7);', [])),
    44: Q('B', 'Co wypisze:', ['rower', 'null', '', 'wyjątek'], 'Pole name z pliku nie pasuje do żadnego pola, a title nie ma w pliku wartości.', M('class ItemV1 implements Serializable {\n    private static final long serialVersionUID = 1L;\n    String name = "rower";\n}\n\nclass ItemV2 implements Serializable {\n    private static final long serialVersionUID = 1L;\n    String title;\n}', '// udajemy, że klasa zmieniła się od czasu zapisu\nItemV2 item = (ItemV2) read(rename(write(new ItemV1()), "ItemV1", "ItemV2"));\nSystem.out.println(item.title);')),
    45: Q('A', 'Kopiujesz obiekt w pamięci: zapis i od razu odczyt. Czy brak numeru przeszkadza?', ['Nie, klasa jest w obu krokach ta sama', 'Tak, będzie wyjątek', 'Tak, kopia będzie pusta', 'Nie, ale kopia straci pola'], 'Kłopot pojawia się dopiero, gdy między zapisem a odczytem zmieni się klasa.'),
    46: Q('A', 'Jak sprawdzić, że nowa klasa czyta stare dane?', ['Test z zachowanym starym plikiem', 'Test, który zapisuje i odczytuje nową klasą', 'Policzyć pola', 'Porównać rozmiar klas'], 'Zapis i odczyt nową klasą zawsze się uda, więc niczego nie wykryje.'),
    47: Q('A', 'Zmieniasz numer z 1 na 2, bez innych zmian. Jaki jest skutek?', ['Stare pliki przestają się czytać', 'Żaden, to tylko komentarz', 'Zapis przyspiesza', 'Stare pliki same się zaktualizują'], 'Java nie sprawdza, czy zmiana była potrzebna. Liczy się tylko porównanie liczb.'),
    48: Q('A', 'Kolega proponuje zmienić numer bezpośrednio w pliku .ser. Czemu to zły pomysł?', ['Obejdzie ochronę, a dane mogą nie pasować', 'Plik ma ustalony rozmiar', 'Numeru nie ma w pliku', 'Java naprawi go z powrotem'], 'Numer zmieniono zapewne z powodu. Lepiej wczytać stare dane starą klasą i je przeliczyć.'),
    49: Q('C', 'Po wdrożeniu nowej wersji serwera użytkownicy zostali wylogowani, a w logu jest InvalidClassException. Co sprawdzić?', ['Hasła użytkowników', 'Certyfikat strony', 'Zmianę w klasie trzymanej w sesji', 'Rozmiar dysku'], 'Serwery zapisują sesje jako obiekty. Klasa bez stałego numeru zmieniła się i sesje przepadły.'),
    50: Q('D', 'Która zmiana jest bezpieczna dla starych plików (numer stały)?', ['Zmiana nazwy pola', 'Zmiana typu pola int na String', 'Zmiana nazwy klasy', 'Dodanie metody'], 'Metody nie trafiają do pliku. Pozostałe zmiany gubią dane albo dają wyjątek.'),
    51: Q('C', 'Metoda zwraca Optional.empty() dla każdego błędu odczytu. Co można przeoczyć?', ['Nic', 'Że plik jest mały', 'Uszkodzony plik wygląda jak stara wersja', 'Że klasa ma metody'], 'Łap osobno InvalidClassException, a resztę przepuść dalej.'),
    52: Q('B', 'Trzeba czytać pliki z trzech wersji programu. Co jest najwygodniejsze?', ['Trzy różne programy', 'Jeden numer i przeliczanie w readObject()', 'Losowy numer', 'Zmiana numeru przy każdej wersji'], 'Pole z numerem formatu powie, jak potraktować dane.'),
    53: Q('D', 'Struktura danych zmieniła się całkowicie. Jak przenieść stare pliki?', ['Zmienić im nazwę', 'Dopisać transient', 'Nie da się', 'Wczytać starą klasą i zapisać w nowym formacie'], 'Starą klasę można zostawić w osobnym pakiecie tylko do tego. To migracja danych.'),
    54: Q('C', 'Dostajesz plik .ser i nie wiesz, co w nim jest. Co bezpiecznie sprawdzić najpierw?', ['Wywołać readObject()', 'Zmienić rozszerzenie na .txt i zapisać', 'Nazwy klas widoczne w bajtach', 'Uruchomić go'], 'readObject() na obcym pliku może uruchomić niechciany kod.'),
    55: Q('C', 'Nadpisujesz readClassDescriptor() w podklasie ObjectInputStream. Co musi zrobić ta metoda?', ['Zwrócić null', 'Zamknąć strumień', 'Wywołać super i zwrócić jego wynik', 'Rzucić wyjątek'], 'Resztę dodajesz od siebie, np. wypisanie nazwy klasy i numeru.'),
    56: Q('C', 'Który catch złapie tylko niezgodną wersję, a nie uszkodzony plik?', ['catch (Exception e)', 'catch (IOException e)', 'catch (InvalidClassException e)', 'catch (Throwable e)'], 'Uszkodzony plik daje np. StreamCorruptedException, czyli inny rodzaj IOException.'),
    57: Q('C', 'Komunikat dla użytkownika po InvalidClassException. Który jest najlepszy?', ['InvalidClassException', 'Błąd serialVersionUID', 'Plik pochodzi z innej wersji programu', 'Nieznany błąd'], 'Szczegóły z numerami zapisz w logu, przydadzą się tobie.'),
    58: Q('B', 'Co warto sprawdzać w teście klasy zapisywanej do plików?', ['Czy ma nie za dużo metod', 'Czy numer się nie zmienił', 'Czy jest publiczna', 'Czy ma toString()'], 'Test z oczekiwanym numerem zatrzyma przypadkową zmianę przed wydaniem.'),
    59: Q('C', 'Numer jest stały, a mimo to dane po odczycie są bez sensu. Co mogło się zmienić?', ['Wersja systemu', 'Nazwa pliku', 'Znaczenie pola, np. jednostka', 'Liczba metod'], 'Java porównuje nazwy i typy, a nie to, co liczby oznaczają.'),
    60: Q('A', 'Dane mają przetrwać 10 lat i wiele zmian programu. Co wybrać?', ['JSON z numerem formatu', 'Plik .ser bez numeru', 'Plik .ser ze zmienianym numerem', 'Zrzut pamięci'], 'JSON nie zależy od nazw klas i pakietów, a odczytasz go też bez swojego programu.'),
    61: Q('B', 'Klasa Vehicle ma numer. Czy Car extends Vehicle też go potrzebuje?', ['Nie, dziedziczy go', 'Tak, każda klasa ma własny', 'Tylko gdy Car nie ma pól', 'Nie, podklas się nie sprawdza'], 'Bez niego Java wyliczy numer dla Car i kłopot wróci.'),
    62: Q('A', 'Rekord zapisany z numerem 1 czytasz rekordem z numerem 2. Co się stanie?', ['Odczyt się uda', 'InvalidClassException', 'Pola będą puste', 'Błąd kompilacji'], 'Dla rekordów Java nie porównuje numerów. Dopasowuje pola po nazwach.'),
    63: Q('D', 'Co wypisze:', ['PointV2[x=5]', 'PointV2[x=0, y=0]', 'wyjątek', 'PointV2[x=5, y=0]'], 'Numery rekordów nie muszą się zgadzać. Pola y nie było w pliku, więc konstruktor dostał 0.', M('record PointV1(int x) implements Serializable {\n    private static final long serialVersionUID = 1L;\n}\n\nrecord PointV2(int x, int y) implements Serializable {\n    private static final long serialVersionUID = 2L;\n}', '// udajemy, że rekord zmienił się od czasu zapisu\nSystem.out.println(read(rename(write(new PointV1(5)), "PointV1", "PointV2")));')),
    64: Q('D', 'Klasa bez numeru. Która zmiana go nie zmieni?', ['Nowe publiczne pole', 'Nowa publiczna metoda', 'Nowy interfejs', 'Komentarz w kodzie'], 'Komentarzy nie ma w skompilowanej klasie, więc nie wpływają na nic.'),
    65: Q('D', 'Do klasy bez numeru dopisujesz publiczny konstruktor. Co z wyliczonym numerem?', ['Zostaje taki sam', 'Wynosi 0', 'Zależy od treści konstruktora', 'Zmienia się'], 'Konstruktory, które nie są prywatne, liczą się tak jak metody.'),
    66: Q('C', 'Klasa abstrakcyjna z Serializable. Czy powinna mieć numer?', ['Nie, bo nie tworzy się jej obiektów', 'Nie, skompiluje się z błędem', 'Tak, jej pola też są zapisywane', 'Tak, ale tylko 0'], 'W pliku podklasy jest też opis i numer rodzica.'),
    67: Q('D', 'Rodzic ma inny numer niż w pliku, a klasa pochodna taki sam. Co przy odczycie?', ['Odczyt się uda', 'Puste będą tylko pola rodzica', 'Puste będą wszystkie pola', 'InvalidClassException'], 'Java sprawdza każdą klasę w łańcuchu. Komunikat powie, o którą chodzi.'),
    68: Q('B', 'Enum ma wpisany serialVersionUID = 5L. Czy to coś daje?', ['Tak, chroni stałe', 'Nie, dla enumów jest pomijany', 'Tak, ustala kolejność', 'Nie skompiluje się'], 'Enum zapisuje się po nazwie stałej. Ważne jest tylko, żeby nazwa nie zniknęła.'),
    69: Q('D', 'Która klasa nie potrzebuje serialVersionUID?', ['Klasa z jednym polem', 'Klasa abstrakcyjna z polami', 'Klasa z polami transient', 'Rekord'], 'Dla rekordów numer nie jest porównywany, a wyliczony wynosi zawsze 0.'),
    70: Q('A', 'Wyjątek MyException extends Exception. Czemu edytor prosi o serialVersionUID?', ['Każdy wyjątek jest Serializable', 'Wyjątki mają numery błędów', 'To błąd edytora', 'Bo jest publiczny'], 'Throwable ma Serializable, więc każda podklasa też. Jeśli wyjątków nie zapisujesz, to tylko przypomnienie.'),
    71: Q('B', 'Co wypisze:', ['wczytano', 'inna wersja', 'brak klasy', 'inny błąd'], 'W danych jest numer 1, a klasa ma 2. Poleci InvalidClassException.', M('class DataV1 implements Serializable {\n    private static final long serialVersionUID = 1L;\n}\n\nclass DataV2 implements Serializable {\n    private static final long serialVersionUID = 2L;\n}', '// udajemy, że klasa zmieniła się od czasu zapisu\ntry {\n    read(rename(write(new DataV1()), "DataV1", "DataV2"));\n    System.out.println("wczytano");\n} catch (InvalidClassException e) {\n    System.out.println("inna wersja");\n} catch (ClassNotFoundException e) {\n    System.out.println("brak klasy");\n} catch (IOException e) {\n    System.out.println("inny błąd");\n}')),
    72: Q('D', 'Piszesz nową klasę z Serializable. Kiedy dodać numer?', ['Po pierwszym błędzie', 'Po wydaniu programu', 'Gdy klasa się zmieni', 'Od razu'], 'Później trzeba by odtwarzać numer, który Java wyliczyła dla już zapisanych plików.'),
    73: Q('C', 'Zespół zwiększa numer przy każdej zmianie klasy. Jaki jest skutek?', ['Pliki są bezpieczniejsze', 'Zapis jest szybszy', 'Użytkownicy tracą dane po każdej aktualizacji', 'Żaden'], 'Większość zmian, np. nowe pole, nie wymaga odcinania starych plików.'),
    74: Q('D', 'Czy numer musi być kolejną liczbą, np. po 1 zawsze 2?', ['Tak, inaczej będzie wyjątek', 'Tak, Java liczy różnicę', 'Tak, ale może też maleć', 'Nie, liczy się tylko, czy jest taki sam'], 'Kolejne liczby są po prostu wygodne dla ludzi.'),
    75: Q('B', 'Dwie różne klasy mają numer 1L. Czy to kłopot?', ['Tak, pomylą się przy odczycie', 'Nie, porównuje się też nazwę klasy', 'Tak, nie skompilują się', 'Nie, Java zmieni jeden z nich'], 'Numer ma znaczenie tylko w obrębie jednej klasy.'),
    76: Q('B', 'Zapisujesz dane w JSON. Co przejmuje rolę numeru wersji?', ['Nazwa pliku z datą zapisu', 'Własne pole, np. "version": 2', 'serialVersionUID klasy', 'Liczba nawiasów'], 'Pomysł jest ten sam: odczytaj wersję i zdecyduj, jak potraktować dane.'),
    77: Q('B', 'Pole oznaczasz jako transient, numer bez zmian. W starych plikach ono jest. Co przy odczycie?', ['Wczyta się', 'Zostanie pominięte', 'InvalidClassException', 'Plik się zmieni'], 'Dla zapisu to tak, jakby pole usunięto. Po odczycie ma wartość domyślną.'),
    78: Q('A', 'Przeglądasz zmianę w klasie zapisywanej do plików. O co zapytać?', ['Czy stare pliki nadal się odczytają', 'Czy klasa ma mniej linii', 'Czy numer jest duży', 'Czy metody są w porządku alfabetycznym'], 'Najlepszą odpowiedzią jest test ze starym plikiem.'),
    79: Q('C', 'Klasa trafia tylko do pamięci programu i nigdy do pliku. Czy numer jest konieczny?', ['Tak, inaczej się nie skompiluje', 'Tak, inaczej zapis się nie uda', 'Nie, ale nie szkodzi go wpisać', 'Nie, i wpisać go nie wolno'], 'Numer jest po to, by przetrwać zmianę klasy między zapisem a odczytem.'),
    80: Q('A', 'Po co podawać serialVersionUID samemu?', ['Żeby to autor decydował, kiedy stare pliki przestają pasować', 'Żeby plik był mniejszy', 'Żeby ukryć nazwy pól', 'Żeby można było pominąć Serializable'], 'Bez tego decyduje przypadkowa zmiana, np. nowa metoda.'),
    81: Q('A', 'Czy plik .ser zapisany w Javie 17 odczyta program w Javie 25?', ['Tak, jeśli klasy pasują', 'Nie, format się zmienił', 'Tylko po zmianie numeru', 'Tylko w tym samym systemie'], 'Sam format jest stały od lat. Liczą się twoje klasy.'),
    82: Q('A', 'Klasa z biblioteki ma po aktualizacji inny numer. Co z twoimi plikami?', ['Obiekty tej klasy się nie odczytają', 'Nic, to nie twoja klasa', 'Biblioteka sama je poprawi', 'Odczytają się puste'], 'Kolejny powód, żeby do plików zapisywać własne proste klasy albo JSON.'),
    83: Q('C', 'Zapis na Windows, odczyt na Linuksie, ta sama klasa. Czy zadziała?', ['Nie, numery będą inne', 'Nie, najpierw trzeba zmienić kodowanie', 'Tak, format nie zależy od systemu', 'Tak, ale tylko liczby'], 'Problemem mogą być same dane, np. ścieżka C:\\dane zapisana jako tekst.'),
    84: Q('C', 'Czym różni się ClassNotFoundException od InvalidClassException?', ['Niczym', 'Pierwszy dotyczy zapisu', 'Pierwszy: brak klasy, drugi: nie pasuje', 'Drugi: brak klasy, pierwszy: nie pasuje'], 'Pierwszy zobaczysz po zmianie nazwy lub pakietu, a drugi po zmianie numeru albo typu pola.'),
    85: Q('D', 'Gdzie poza plikami liczy się zgodność numerów?', ['Przy sortowaniu listy', 'Przy kompilacji', 'Przy wypisywaniu na ekran', 'Przy wysyłaniu obiektów między programami'], 'Nadawca i odbiorca mogą mieć różne wersje klasy.'),
    86: Q('D', 'Dwa obiekty tej samej klasy. Czy mają różne serialVersionUID?', ['Tak, każdy własny', 'Tak, jeśli mają różne dane', 'Zależy od kolejności zapisu', 'Nie, numer należy do klasy'], 'Pole jest static, czyli wspólne dla wszystkich obiektów.'),
    87: Q('D', 'Po zmianie klasy dwóch programistów dostaje różne wyliczone numery. Co najpewniej się stało?', ['Mają inne komputery', 'Mają inny czas w systemie', 'Java losuje numery', 'Mają różne wersje kodu klasy'], 'Bywa też winny inny kompilator, ale dużo rzadziej. Numer wpisany na stałe rozwiązuje oba przypadki.'),
    88: Q('C', 'Nad numerem widzisz adnotację @Serial. Co robi?', ['Ustawia numer', 'Zapisuje obiekt', 'Mówi, że to część serializacji', 'Usuwa pole z klasy'], 'Na działanie programu nie wpływa. Pomaga czytającym i narzędziom.'),
    89: Q('B', 'Program jednorazowy zapisuje i czyta plik w tej samej minucie. Jak bardzo ważny jest numer?', ['Bez niego nic nie zadziała', 'Mało, klasa się nie zmieni', 'Bardzo, bo plik wygaśnie', 'Tak samo jak hasło'], 'Znaczenie rośnie, gdy plik ma przeżyć aktualizację programu.'),
    90: Q('C', 'Najkrótsza rada dla klasy zapisywanej na dłużej?', ['Nie zmieniać jej nigdy', 'Zmieniać numer co wydanie', 'Stały numer i test ze starym plikiem', 'Usunąć wszystkie metody'], 'Numer chroni przed przypadkiem, a test przed zmianą, której numer nie wykryje.'),
    91: Q('B', 'Czy zgodny numer chroni przed podrobionym plikiem?', ['Tak, to zabezpieczenie', 'Nie, każdy może wpisać ten sam', 'Tak, jeśli jest długi', 'Nie, ale szyfruje dane'], 'Numer pilnuje wersji, a nie pochodzenia. Dane sprawdzaj w readObject(), a obcych plików nie czytaj.'),
    92: Q('C', 'Brak numeru wyszedł na jaw dopiero po roku. Czemu tak późno?', ['Java odlicza rok', 'Numer wygasł', 'Do tej pory nikt nie zmienił klasy', 'Plik się zestarzał'], 'Pierwsza zmiana klasy zmieniła wyliczony numer.'),
    93: Q('C', 'Jak dopilnować numerów w całym projekcie?', ['Umówić się ustnie', 'Sprawdzać raz w roku', 'Włączyć -Xlint:serial w budowaniu', 'Zabronić klas'], 'Kompilator wypisze ostrzeżenie dla każdej klasy bez numeru.'),
    94: Q('D', 'Edytor podpowiada: „Generate serialVersionUID” i wstawia długą liczbę. Czy jest lepsza niż 1L?', ['Tak, jest bezpieczniejsza', 'Tak, 1L jest zabronione', 'Nie, bo spowalnia zapis', 'Nie, dla nowej klasy obie są tak samo dobre'], 'Długa ma sens, gdy pliki powstały przed dodaniem numeru. Zwykle to właśnie numer wyliczony z klasy.'),
    95: Q('A', 'Czy 1L ma dla Javy specjalne znaczenie?', ['Nie, to zwykła liczba', 'Tak, oznacza pierwszą wersję', 'Tak, wyłącza sprawdzanie', 'Tak, włącza szyfrowanie'], 'Może to być 42 albo -3. Ważne, żeby było to samo w pliku i w klasie.'),
    96: Q('A', 'serialVersionUID = -3L. Co się stanie?', ['Zadziała normalnie', 'Błąd kompilacji', 'Wyjątek przy zapisie', 'Java zmieni go na 3'], 'Dozwolona jest każda liczba typu long, także zero i ujemna.'),
    97: Q('C', 'Czy ArrayList z JDK ma wpisany numer?', ['Nie, Java go nie potrzebuje', 'Nie, bo to klasa generyczna', 'Tak, dlatego stare pliki z listami działają', 'Tak, ale zmienia się co wersję'], 'Autorzy JDK zmieniają wnętrze klas, a zapisane listy nadal da się odczytać.'),
    98: Q('D', 'Program ma wersję 5.0, a klasa numer 1L. Czy coś jest nie tak?', ['Tak, numery muszą być równe', 'Tak, 1L jest za mały', 'Tak, plik się nie zapisze', 'Nie, to dwie niezależne rzeczy'], 'Numer klasy zmieniasz tylko wtedy, gdy przestają do niej pasować stare dane.'),
    99: Q('B', 'Zmiana klasy: nowe pole, nowa metoda, poprawiony komentarz. Co z numerem?', ['Zwiększyć o 3', 'Zostawić', 'Zwiększyć o 1', 'Wyliczyć na nowo'], 'Żadna z tych zmian nie psuje starych plików, jeśli nowe pole może być puste.'),
    100: Q('A', 'Które zdanie o serialVersionUID jest prawdziwe?', ['Numer decyduje o próbie odczytu, a o danych nazwy i typy pól', 'Zgodny numer gwarantuje poprawne dane', 'Numer trzeba zmieniać co wydanie', 'Numer przyspiesza odczyt'], 'Dlatego zmiana nazwy pola gubi dane nawet przy zgodnym numerze.'),
  },
  grafiki: [
    { plik: 'q-numer', pytania: [13, 14, 19, 64, 65], svg: ['warstwy', { title: 'Klasa bez numeru: co zmienia wyliczony?',
      alt: 'Pole, publiczna metoda, publiczny konstruktor i nazwa klasy zmieniają numer. Treść metody, metoda prywatna, kolejność pól i komentarz nie.',
      rows: [{ name: 'zwykłe pole', desc: 'dodane, usunięte, inna nazwa', tag: 'nowy numer', tone: 'no' }, { name: 'metoda publiczna', desc: 'także konstruktor', tag: 'nowy numer', tone: 'no' }, { name: 'nazwa, interfejsy', desc: 'np. dopisane Comparable', tag: 'nowy numer', tone: 'no' }, { name: 'treść metody', desc: 'nagłówek ten sam', tag: 'bez zmian', tone: 'ok' }, { name: 'metoda prywatna', desc: 'nie widać jej z zewnątrz', tag: 'bez zmian', tone: 'ok' }], note: 'Numer wpisany w klasie nie zmienia się nigdy sam.' }] },
    { plik: 'q-komunikat', pytania: [4, 21, 24, 84], svg: ['warstwy', { title: 'Który wyjątek co mówi?',
      alt: 'Inny numer: local class incompatible. Inny typ pola: incompatible types. Brak klasy: ClassNotFoundException.',
      rows: [{ name: 'inny numer', desc: 'local class incompatible', tag: 'InvalidClass', tone: 'no' }, { name: 'inny typ pola', desc: 'incompatible types for field', tag: 'InvalidClass', tone: 'no' }, { name: 'inna nazwa klasy', desc: 'nazwa, której brakuje', tag: 'ClassNotFound', tone: 'host' }, { name: 'inna nazwa pola', desc: 'nic nie zgłosi', tag: 'dane znikają', tone: 'brak' }], note: 'Pełne nazwy kończą się na Exception.' }] },
    { plik: 'q-kiedy', pytania: [31, 35, 40, 73, 99], svg: ['warstwy', { title: 'Zmieniać numer?',
      alt: 'Nowe pole i metoda: zostaw. Inne znaczenie danych: zmień albo przelicz. Stare pliki niechciane: zmień.',
      rows: [{ name: 'nowe pole', desc: 'pusta wartość nie szkodzi', tag: 'zostaw', tone: 'ok' }, { name: 'nowa metoda', desc: 'nie ma jej w pliku', tag: 'zostaw', tone: 'ok' }, { name: 'inne znaczenie', desc: 'złote zmieniły się w grosze', tag: 'przelicz', tone: 'host' }, { name: 'dane nie do użycia', desc: 'lepszy błąd niż zły wynik', tag: 'zmień', tone: 'no' }], note: 'Zmiana numeru odcina wszystkie stare pliki.' }] },
    { plik: 'q-nazwa-pola', pytania: [34, 44], svg: ['warstwy', { title: 'Pole name zmienia nazwę na title',
      alt: 'W pliku name rower. W klasie title. Po odczycie title null.',
      rows: [{ name: 'plik', desc: 'name = "rower"', tag: 'jest wartość', tone: 'net' }, { name: 'klasa', desc: 'String title;', tag: 'nie ma name', tone: 'host' }, { name: 'po odczycie', desc: 'title = null', tag: 'dane zniknęły', tone: 'no' }], note: 'Numery się zgadzają, więc nie ma żadnego wyjątku.' }] },
    { plik: 'q-stare', pytania: [20, 38, 52], svg: ['przeplyw', { title: 'Klasa bez numeru i stare pliki',
      alt: 'Odczytaj wyliczony numer, wpisz go w klasie, dopiero potem zmieniaj.',
      steps: [{ code: 'serialver', lines: ['odczytaj', 'wyliczony numer'], tone: 'net' }, { code: 'klasa', lines: ['wpisz go', 'na stałe'], tone: 'ok' }, { code: 'zmiany', lines: ['dopiero teraz', 'zmieniaj klasę'], tone: 'vio' }],
      note: 'W odwrotnej kolejności numer będzie już inny niż w plikach.' }] },
    { plik: 'q-rekord', pytania: [62, 63, 68, 69], svg: ['warstwy', { title: 'Kogo dotyczy porównanie numerów?',
      alt: 'Zwykłych klas tak. Rekordów i enumów nie.',
      rows: [{ name: 'zwykła klasa', desc: 'numery muszą być równe', tag: 'tak', tone: 'no' }, { name: 'rekord', desc: 'pola dopasowane po nazwach', tag: 'nie', tone: 'ok' }, { name: 'enum', desc: 'zapisana nazwa stałej', tag: 'nie', tone: 'ok' }], note: 'Rekordowi nie szkodzi ani brak numeru, ani jego zmiana.' }] },
  ],
};
