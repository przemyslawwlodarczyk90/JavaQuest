// 05/09 Atomowość operacji
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const RUN = `static void runInThreads(int count, Runnable task) throws InterruptedException {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        threads[i] = new Thread(task);
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
const REP = `static void repeat(int times, Runnable task) {
    for (int i = 0; i < times; i++) task.run();
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Wyścig wątków powstaje tam, gdzie operację da się przeciąć w połowie. Nauczysz się rozpoznawać, które operacje są nierozdzielne same z siebie, a które trzeba takimi zrobić.' },
    { naglowek: 'Czym jest operacja atomowa', nowyNaglowek: 'Operacja atomowa', tekst: 'Operacja atomowa jest dla innych wątków nierozdzielna. Widzą stan sprzed niej albo po niej, nigdy w trakcie.\n\nAtomowa nie znaczy szybka ani „jedna linia kodu”. Znaczy tylko, że nikt nie wejdzie w środek.' },
    { naglowek: 'Atomowość jako niepodzielna transakcja bankowa', nowyNaglowek: 'Przelew', tekst: 'Przelew zdejmuje 100 zł z konta A i dodaje je do B. Kto zajrzy pomiędzy, zobaczy, że 100 zł zniknęło. Bank pokazuje więc tylko dwa stany: przed przelewem i po nim.' },
    { naglowek: 'Interleaving krok po kroku — dlaczego count++ gubi inkrementacje', nowyNaglowek: 'Co widzi JVM w count++?', tekst: 'Polecenie `javap -c` pokazuje kroki, na które kompilator rozkłada `count++` dla pola static:', kod: `getstatic  count   // 1. odczytaj pole
iconst_1           //    przygotuj liczbę 1
iadd               // 2. dodaj
putstatic  count   // 3. zapisz pole
// drugi wątek może wejść między odczyt a zapis` },
    { naglowek: 'Które przypisania są atomowe z natury w Javie', nowyNaglowek: 'Co jest atomowe samo z siebie?', tekst: 'Pojedynczy odczyt i pojedynczy zapis `int`, `boolean`, `char`, `float` i odnośnika do obiektu. Nie zobaczysz połowy takiej wartości.\n\n`x = y` to już dwie operacje: odczyt `y` i zapis `x`. Jeśli oba pola są wspólne, całość nie jest atomowa.', grafika: { plik: 'co', svg: ['warstwy', { title: 'Czy to jest atomowe?',
      alt: 'Zapis stałej tak, odnośnik tak, long bez volatile bez gwarancji, plus plus nie, if i zapis nie, incrementAndGet tak.',
      rows: [{ name: 'x = 5', desc: 'jeden zapis int, boolean, odnośnika', tag: 'tak', tone: 'ok' }, { name: 'long bez volatile', desc: 'zapis może być w dwóch częściach', tag: 'bez gwarancji', tone: 'host' }, { name: 'x++, x += 5', desc: 'odczyt, zmiana, zapis', tag: 'nie', tone: 'no' }, { name: 'if (x == 0) x = 1', desc: 'sprawdzenie, potem zapis', tag: 'nie', tone: 'no' }, { name: 'incrementAndGet()', desc: 'metoda klasy atomowej', tag: 'tak', tone: 'ok' }], note: 'Atomowy zapis nie znaczy jeszcze, że inni go zobaczą.' }] } },
    { naglowek: 'Demo braku atomowości: cztery wątki inkrementujące licznik', nowyNaglowek: 'Praktyka: metoda zamiast kroków', tekst: 'Klasy atomowe mają gotowe metody dla typowych zestawów kroków:', kod: `AtomicInteger stock = new AtomicInteger(10);

stock.incrementAndGet();      // ++stock
stock.getAndIncrement();      // stock++
stock.addAndGet(5);           // stock += 5
stock.compareAndSet(16, 0);   // jeśli jest 16, ustaw 0
stock.updateAndGet(x -> Math.max(x, 3)); // własny wzór
stock.getAndSet(0);           // zabierz wszystko` },
    { naglowek: 'Jak sprawdzić, czy dana operacja jest atomowa', nowyNaglowek: 'Sprawdź w trzech pytaniach', tekst: '1. Czy czytam wspólną wartość, a potem na jej podstawie zapisuję?\n2. Czy zmieniam więcej niż jedno pole, które musi do siebie pasować?\n3. Czy wołam dwie metody, zakładając, że nic się między nimi nie zmieni?\n\nJeśli choć raz „tak”, zwykłe zapisy nie wystarczą.', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Czym zrobić z kroków jedną całość?',
      alt: 'Jedna liczba klasa atomowa, wpis w mapie merge lub compute, kilka pól synchronized, komplet danych niezmienny obiekt, baza transakcja.',
      rows: [{ name: 'jedna liczba', desc: 'licznik, stan, maksimum', tag: 'AtomicInteger', tone: 'ok' }, { name: 'wpis w mapie', desc: 'ConcurrentHashMap', tag: 'merge()', tone: 'ok' }, { name: 'kilka pól', desc: 'muszą do siebie pasować', tag: 'synchronized', tone: 'net' }, { name: 'komplet danych', desc: 'niezmienny rekord podmieniany w całości', tag: 'AtomicReference', tone: 'net' }, { name: 'baza danych', desc: 'kilka poleceń SQL', tag: 'transakcja', tone: 'vio' }], note: 'Wybierz najprostsze, które obejmie wszystkie kroki.' }] } },
    { naglowek: 'Wyjątek: long i double bez volatile', nowyNaglowek: 'Wyjątek: long i double', tekst: 'Mają 64 bity. Specyfikacja Javy pozwala zapisać je w dwóch częściach, więc inny wątek mógłby zobaczyć pół starej i pół nowej liczby.\n\nNa zwykłych 64-bitowych komputerach tego nie spotkasz, ale gwarancję daje dopiero `volatile` lub `AtomicLong`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Numery zamówień: dwa takie same to poważny błąd.\n- Stan magazynu, który nie może zejść poniżej zera.\n- Przelew między kontami.\n- Zapis pliku: najpierw plik tymczasowy, potem zmiana nazwy jednym krokiem.' },
    { naglowek: 'Pułapka: mylenie atomowości przypisania z bezpieczeństwem operacji złożonej', nowyNaglowek: 'Pułapki', tekst: '- Dwie operacje atomowe po kolei nie są razem atomowe.\n- `volatile` nie czyni `x++` atomowym.\n- `if (n.get() > 0) n.decrementAndGet()` może zejść poniżej zera.\n- `synchronized` chroni tylko przed kodem, który używa tej samej blokady.\n- Wyjątek w środku bloku `synchronized` nie cofa zrobionych już zmian.' },
    { naglowek: 'Fałszywe poczucie bezpieczeństwa', nowyNaglowek: 'Źle: dwa atomowe kroki', tekst: 'Każda metoda jest bezpieczna, ale między nimi jest przerwa:', kod: `AtomicInteger stock = new AtomicInteger(1);

boolean buy() {
    if (stock.get() > 0) {       // dwa wątki widzą 1
        stock.decrementAndGet(); // stan spada do -1
        return true;
    }
    return false;
}` },
    { naglowek: 'Poprawka: AtomicInteger dla operacji złożonej', nowyNaglowek: 'Dobrze: warunek w środku', tekst: '`compareAndSet` zapisuje tylko wtedy, gdy nikt w międzyczasie nie zmienił wartości. Gdy zmienił, pętla próbuje jeszcze raz:', kod: `boolean buy() {
    while (true) {
        int current = stock.get();
        if (current == 0) return false;
        if (stock.compareAndSet(current, current - 1)) return true;
    }
}` },
    { naglowek: 'Kiedy martwić się o atomowość', nowyNaglowek: 'Atomowość a widoczność', tekst: 'To dwie różne obietnice. Atomowość: nikt nie zobaczy połowy operacji. Widoczność: inni zobaczą nową wartość.\n\nZwykły `int` ma atomowy zapis, ale bez gwarancji widoczności. `volatile int` ma obie dla pojedynczego zapisu. `AtomicInteger` i `synchronized` mają obie także dla kilku kroków.' },
    { naglowek: 'Podsumowanie', tekst: 'Operacja atomowa jest nierozdzielna dla innych wątków. Pojedynczy zapis `int` lub odnośnika taki jest, a `x++` nie. Dwie atomowe operacje razem też nie są atomowe. Do jednej liczby użyj klasy atomowej, do kilku pól `synchronized`, a w bazie transakcji.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zwiększaj wspólny int w dwóch wątkach po 1 000 000 razy. Obok zwiększaj AtomicInteger. Porównaj wyniki.', hint: 'Oznacz pole jako volatile, żeby kompilator nie skleił wielu ++ w jedno dodawanie. Wyścig i tak zostanie.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + REP + `static volatile int count;

` + main(`AtomicInteger atomic = new AtomicInteger();
runInThreads(2, () -> repeat(1_000_000, () -> {
    count++;
    atomic.incrementAndGet();
}));
System.out.println("count++: " + count);        // zwykle mniej niż 2000000
System.out.println("atomic:  " + atomic.get()); // 2000000`) },
    2: { prompt: 'Dla każdej operacji napisz, czy jest atomowa: x = 5, x++, x += 2, x = y, name = "Ola". Wypisz odpowiedzi z krótkim powodem.', hint: 'x = y czyta jedno pole i zapisuje drugie, więc to dwa kroki.', solution: `record Operation(String code, boolean atomic, String reason) { }

` + main(`Operation[] operations = {
        new Operation("x = 5", true, "jeden zapis int"),
        new Operation("x++", false, "odczyt, dodanie, zapis"),
        new Operation("x += 2", false, "odczyt, dodanie, zapis"),
        new Operation("x = y", false, "odczyt y, potem zapis x"),
        new Operation("name = \\"Ola\\"", true, "jeden zapis odnośnika")
};
for (Operation operation : operations) {
    System.out.printf("%-14s %-4s %s%n", operation.code(), operation.atomic() ? "tak" : "nie", operation.reason());
}`, '') },
    3: { prompt: 'Zamień pięć zapisów na metody AtomicInteger: x++, ++x, x += 5, x--, x = 0 z odczytem starej wartości. Zacznij od 10 i wypisuj wyniki.', hint: 'getAndIncrement() zwraca starą wartość, incrementAndGet() nową.', solution: imp('util.concurrent.atomic.AtomicInteger') + main(`AtomicInteger x = new AtomicInteger(10);
System.out.println(x.getAndIncrement()); // 10, jak x++
System.out.println(x.incrementAndGet()); // 12, jak ++x
System.out.println(x.addAndGet(5));      // 17
System.out.println(x.getAndDecrement()); // 17, jak x--
System.out.println(x.getAndSet(0));      // 16
System.out.println(x.get());             // 0`, '') },
    4: { prompt: 'Jeden wątek podmienia wspólny napis na „A” i „B”, a drugi 200 000 razy go czyta. Sprawdź, że nigdy nie widać niczego pośredniego.', hint: 'Zapis odnośnika jest atomowy. volatile zadba o świeże wartości.', solution: `static volatile String label = "A";

` + main(`Thread writer = new Thread(() -> {
    for (int i = 0; i < 200_000; i++) label = i % 2 == 0 ? "B" : "A";
});
writer.start();
int bad = 0;
for (int i = 0; i < 200_000; i++) {
    String current = label; // jeden odczyt
    if (!current.equals("A") && !current.equals("B")) bad++;
}
writer.join();
System.out.println("dziwnych wartości: " + bad); // 0`) },
    5: { prompt: 'Jeden wątek zapisuje do volatile long na przemian 0 i -1, a main czyta 1 000 000 razy. Policz inne wartości. Czemu wybrano 0 i -1?', hint: '0 ma same zera, a -1 same jedynki w bitach. Połowa jednej i drugiej byłaby od razu widoczna.', solution: `static volatile long value; // volatile gwarantuje zapis w całości
static volatile boolean stop;

` + main(`Thread writer = new Thread(() -> {
    while (!stop) {
        value = 0L;
        value = -1L;
    }
});
writer.start();
int torn = 0;
for (int i = 0; i < 1_000_000; i++) {
    long current = value;
    if (current != 0L && current != -1L) torn++;
}
stop = true;
writer.join();
System.out.println("połówek: " + torn); // 0, gwarantowane
System.out.println(Long.toHexString(0xFFFFFFFF00000000L) + " to przykład takiej połówki");`) },
    6: { prompt: 'Zrób metodę buy() dla stanu 5 sztuk i uruchom ją w 20 wątkach. Użyj compareAndSet w pętli. Sprzedanych ma być dokładnie 5.', hint: 'Odczytaj stan, sprawdź zero, spróbuj zapisać stan - 1, a przy porażce zacznij od nowa.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static final AtomicInteger STOCK = new AtomicInteger(5);

static boolean buy() {
    while (true) {
        int current = STOCK.get();
        if (current == 0) return false;
        if (STOCK.compareAndSet(current, current - 1)) return true;
        // ktoś był szybszy, spróbuj z nową wartością
    }
}

` + main(`AtomicInteger sold = new AtomicInteger();
runInThreads(20, () -> {
    if (buy()) sold.incrementAndGet();
});
System.out.println("sprzedano " + sold.get() + ", zostało " + STOCK.get()); // 5, 0`) },
    7: { prompt: 'Pokaż na jednym wątku, że if (stock.get() > 0) i decrementAndGet() mogą dać stan -1. Rozpisz kroki dwóch klientów.', hint: 'Najpierw oba sprawdzenia, potem oba zmniejszenia.', solution: imp('util.concurrent.atomic.AtomicInteger') + main(`AtomicInteger stock = new AtomicInteger(1);
boolean first = stock.get() > 0;  // klient 1: jest
boolean second = stock.get() > 0; // klient 2: też jest
if (first) stock.decrementAndGet();
if (second) stock.decrementAndGet();
System.out.println("stan: " + stock.get()); // -1, choć każda metoda jest atomowa`, '') },
    8: { prompt: 'Cztery wątki dodają po 100 000 razy 1,5 do wspólnej sumy double. Zrób to dobrze przez DoubleAdder i pokaż, co wychodzi ze zwykłym polem.', hint: 'AtomicDouble w JDK nie ma. DoubleAdder ma add() i sum().', solution: imp('util.concurrent.atomic.DoubleAdder') + RUN + REP + `static volatile double plain;

` + main(`DoubleAdder adder = new DoubleAdder();
runInThreads(4, () -> repeat(100_000, () -> {
    plain += 1.5;
    adder.add(1.5);
}));
System.out.println("pole:        " + plain);       // zwykle mniej
System.out.println("DoubleAdder: " + adder.sum()); // 600000.0`) },
    9: { prompt: 'Nadawaj numery zamówień z 4 wątków, po 10 000 każdy. Porównaj liczbę różnych numerów przy next++ i przy getAndIncrement().', hint: 'Numery wkładaj do ConcurrentHashMap.newKeySet().', solution: imp('util.Set', 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.AtomicInteger') + RUN + REP + `static volatile int next = 1;

` + main(`AtomicInteger safeNext = new AtomicInteger(1);
Set<Integer> numbers = ConcurrentHashMap.newKeySet(), safeNumbers = ConcurrentHashMap.newKeySet();
runInThreads(4, () -> repeat(10_000, () -> {
    numbers.add(next++);
    safeNumbers.add(safeNext.getAndIncrement());
}));
System.out.println("next++: " + numbers.size() + " różnych");                // zwykle mniej, są powtórki
System.out.println("getAndIncrement(): " + safeNumbers.size() + " różnych"); // 40000`) },
    10: { prompt: 'Uruchom stałą liczbę 4 000 000 zwiększeń w 1, 2, 4 i 8 wątkach. Wypisz tabelę: wątki, wynik, ile zginęło.', hint: 'Na wątek przypada 4 000 000 / liczba wątków. Zeruj pole przed każdą próbą.', solution: RUN + REP + `static volatile int count;

` + main(`int total = 4_000_000;
System.out.println("wątki  wynik   zginęło");
for (int threads : new int[]{1, 2, 4, 8}) {
    count = 0;
    runInThreads(threads, () -> repeat(total / threads, () -> count++));
    System.out.printf("%5d %7d %7d%n", threads, count, total - count);
}`) },
    11: { prompt: 'Konto ma metody deposit() i withdraw(). Zrób obie bezpieczne na AtomicLong. withdraw() nie może zejść poniżej zera i zwraca, czy się udało.', hint: 'Wpłata to addAndGet(). Wypłata potrzebuje warunku, więc pętli z compareAndSet().', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.concurrent.atomic.AtomicLong') + RUN + REP + `static class Account {
    private final AtomicLong balance = new AtomicLong();

    void deposit(long amount) {
        balance.addAndGet(amount);
    }

    boolean withdraw(long amount) {
        while (true) {
            long current = balance.get();
            if (current < amount) return false;
            if (balance.compareAndSet(current, current - amount)) return true;
        }
    }

    long balance() {
        return balance.get();
    }
}

` + main(`Account account = new Account();
runInThreads(4, () -> repeat(1000, () -> account.deposit(10)));
System.out.println(account.balance()); // 40000
AtomicInteger ok = new AtomicInteger();
runInThreads(4, () -> repeat(1000, () -> {
    if (account.withdraw(15)) ok.incrementAndGet();
}));
System.out.println("udanych wypłat " + ok.get() + ", zostało " + account.balance()); // 2666, 10`) },
    12: { prompt: 'Statystyki mają sumę i liczbę wartości, które muszą do siebie pasować. Trzymaj je w rekordzie w AtomicReference i zmieniaj przez updateAndGet().', hint: 'updateAndGet(s -> new Stats(s.sum() + v, s.count() + 1)). Funkcja może wykonać się kilka razy.', solution: imp('util.concurrent.atomic.AtomicReference') + RUN + REP + `record Stats(long sum, int count) {
    Stats with(int value) {
        return new Stats(sum + value, count + 1);
    }
}

` + main(`AtomicReference<Stats> stats = new AtomicReference<>(new Stats(0, 0));
runInThreads(4, () -> repeat(10_000, () -> stats.updateAndGet(current -> current.with(7))));
Stats result = stats.get();
System.out.println(result); // Stats[sum=280000, count=40000]
System.out.println("pasuje: " + (result.sum() == result.count() * 7L)); // true`) },
    13: { prompt: 'Rozpisz ++ na odczyt i zapis z Thread.yield() pomiędzy. Porównaj liczbę zgubionych zmian z wersją bez yield().', hint: 'yield() daje innym wątkom okazję do wejścia w środek.', solution: RUN + REP + `static volatile int plain, split;

` + main(`int expected = 2 * 20_000;
runInThreads(2, () -> repeat(20_000, () -> plain++));
runInThreads(2, () -> repeat(20_000, () -> {
    int temp = split;
    Thread.yield(); // szersza przerwa między odczytem a zapisem
    split = temp + 1;
}));
System.out.println("bez yield(): zginęło " + (expected - plain));
System.out.println("z yield():   zginęło " + (expected - split)); // zwykle dużo więcej`) },
    14: { prompt: 'Sprawdź, że count++ i count = count + 1 gubią zmiany tak samo, a incrementAndGet() nie. Uruchom w 4 wątkach po 100 000.', hint: 'Oba zapisy to te same kroki.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + REP + `static volatile int first, second;

` + main(`AtomicInteger third = new AtomicInteger();
runInThreads(4, () -> repeat(100_000, () -> first++));
runInThreads(4, () -> repeat(100_000, () -> second = second + 1));
runInThreads(4, () -> repeat(100_000, () -> third.incrementAndGet()));
System.out.println("count++:           " + first);       // zwykle mniej
System.out.println("count = count + 1: " + second);      // zwykle mniej
System.out.println("incrementAndGet(): " + third.get()); // 400000`) },
    15: { prompt: 'Dwa wątki zwiększają dwa różne pola tego samego obiektu. Pokaż, że nic nie ginie. Kiedy mimo to potrzebna byłaby blokada?', hint: 'Każde pole ma jednego piszącego. Blokada przyda się, gdy pola muszą pasować do siebie w trakcie.', solution: `static class Pair {
    int left, right;
}

` + main(`Pair pair = new Pair();
Thread a = new Thread(() -> {
    for (int i = 0; i < 100_000; i++) pair.left++;
});
Thread b = new Thread(() -> {
    for (int i = 0; i < 100_000; i++) pair.right++;
});
a.start();
b.start();
a.join();
b.join();
System.out.println(pair.left + " " + pair.right); // 100000 100000
// Gdyby inny wątek wymagał left == right w każdej chwili, potrzebny byłby synchronized.`) },
    16: { prompt: 'Przelewaj losowe kwoty między trzema kontami z 4 wątków, a w tym samym czasie sprawdzaj sumę. Z synchronized ma zawsze wynosić 3000.', hint: 'transfer() i total() muszą używać tej samej blokady.', solution: imp('util.concurrent.ThreadLocalRandom') + REP + `static class Bank {
    private final int[] balances = {1000, 1000, 1000};

    synchronized void transfer(int from, int to, int amount) {
        if (balances[from] < amount) return;
        balances[from] -= amount;
        balances[to] += amount; // suma zgadza się dopiero tutaj
    }

    synchronized int total() {
        return balances[0] + balances[1] + balances[2];
    }
}

` + main(`Bank bank = new Bank();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> repeat(50_000, () -> {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        bank.transfer(random.nextInt(3), random.nextInt(3), random.nextInt(100));
    }));
    threads[i].start();
}
int bad = 0;
for (int i = 0; i < 10_000; i++) if (bank.total() != 3000) bad++;
for (Thread thread : threads) thread.join();
System.out.println("złych sum: " + bad + ", na końcu " + bank.total()); // 0, 3000`) },
    17: { prompt: 'Zrób przełącznik „tylko raz”: metoda close() wywołana z 10 wątków ma zwolnić zasób dokładnie raz.', hint: 'AtomicBoolean i compareAndSet(false, true). Tylko jedno wywołanie zwróci true.', solution: imp('util.concurrent.atomic.AtomicBoolean', 'util.concurrent.atomic.AtomicInteger') + RUN + `static class Resource {
    private final AtomicBoolean closed = new AtomicBoolean();
    final AtomicInteger released = new AtomicInteger();

    void close() {
        if (closed.compareAndSet(false, true)) {
            released.incrementAndGet(); // tu zwalniamy zasób
        }
    }
}

` + main(`Resource resource = new Resource();
runInThreads(10, () -> resource.close());
System.out.println("zwolniono razy: " + resource.released.get()); // 1`) },
    18: { prompt: 'Licz słowa w tekście z 4 wątków do wspólnej ConcurrentHashMap. Użyj merge(), a potem LongAdder z computeIfAbsent(). Porównaj wyniki.', hint: 'map.computeIfAbsent(word, k -> new LongAdder()).increment().', solution: imp('util.TreeMap', 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.LongAdder') + RUN + main(`String[] words = "kot pies kot ryba kot pies".split(" ");
ConcurrentHashMap<String, Integer> merged = new ConcurrentHashMap<>();
ConcurrentHashMap<String, LongAdder> adders = new ConcurrentHashMap<>();
runInThreads(4, () -> {
    for (int i = 0; i < 1000; i++) {
        for (String word : words) {
            merged.merge(word, 1, Integer::sum);
            adders.computeIfAbsent(word, key -> new LongAdder()).increment();
        }
    }
});
System.out.println(new TreeMap<>(merged)); // {kot=12000, pies=8000, ryba=4000}
System.out.println(new TreeMap<>(adders)); // to samo`) },
    19: { prompt: 'Zapamiętuj największą wartość z wielu wątków przez accumulateAndGet(value, Math::max). Porównaj z maksimum policzonym w jednym wątku.', hint: 'Podziel tablicę na 4 części, każda w swoim wątku.', solution: imp('util.Arrays', 'util.Random', 'util.concurrent.atomic.AtomicInteger') + main(`int[] values = new Random(5).ints(400_000, 0, 1_000_000_000).toArray();
AtomicInteger max = new AtomicInteger(Integer.MIN_VALUE);
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    int from = i * 100_000;
    threads[i] = new Thread(() -> {
        for (int j = from; j < from + 100_000; j++) max.accumulateAndGet(values[j], Math::max);
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println(max.get() == Arrays.stream(values).max().getAsInt()); // true`) },
    20: { prompt: 'Ogranicz licznik zalogowanych do 3: login() zwraca false, gdy nie ma miejsca, logout() zwalnia miejsce. Sprawdź 10 wątkami naraz.', hint: 'getAndUpdate(n -> n < 3 ? n + 1 : n) zwraca starą wartość. Jeśli była mniejsza od 3, udało się.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static final AtomicInteger USERS = new AtomicInteger();

static boolean login() {
    return USERS.getAndUpdate(n -> n < 3 ? n + 1 : n) < 3;
}

static void logout() {
    USERS.updateAndGet(n -> Math.max(0, n - 1));
}

` + main(`AtomicInteger accepted = new AtomicInteger();
runInThreads(10, () -> {
    if (login()) accepted.incrementAndGet();
});
System.out.println("weszło " + accepted.get() + ", zalogowanych " + USERS.get()); // 3, 3
logout();
System.out.println(login() + " " + login()); // true false`) },
    21: { prompt: 'Napisz własną metodę multiply(licznik, mnożnik) na AtomicInteger bez updateAndGet(). Policz też, ile razy trzeba było powtarzać.', hint: 'Pętla: odczyt, obliczenie, compareAndSet(). Przy porażce powtórz.', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.concurrent.atomic.LongAdder') + RUN + REP + `static final LongAdder RETRIES = new LongAdder();

static int change(AtomicInteger number, int factor, int modulo) {
    while (true) {
        int current = number.get();
        int next = current * factor % modulo;
        if (number.compareAndSet(current, next)) return next;
        RETRIES.increment(); // ktoś zmienił wartość między get() a zapisem
    }
}

static int multiply(AtomicInteger number, int factor) {
    return change(number, factor, Integer.MAX_VALUE);
}

` + main(`AtomicInteger number = new AtomicInteger(1);
runInThreads(4, () -> repeat(5, () -> multiply(number, 2)));
System.out.println(number.get()); // 1048576, czyli 2 do potęgi 20
AtomicInteger busy = new AtomicInteger(1);
runInThreads(4, () -> repeat(200_000, () -> change(busy, 3, 1000)));
System.out.println("powtórzeń: " + RETRIES.sum()); // zależy od tłoku`) },
    22: { prompt: 'Klasa Statistics ma count, total i max. Zrób ją bezpieczną przez synchronized i porównaj z obliczeniem w jednym wątku.', hint: 'Metody add() i snapshot() z tą samą blokadą. snapshot() zwraca rekord.', solution: imp('util.Random') + `record Snapshot(int count, long total, int max) { }

static class Statistics {
    private int count, max = Integer.MIN_VALUE;
    private long total;

    synchronized void add(int value) {
        count++;
        total += value;
        max = Math.max(max, value);
    }

    synchronized Snapshot snapshot() { // trzy pola z tej samej chwili
        return new Snapshot(count, total, max);
    }
}

` + main(`int[] values = new Random(3).ints(40_000, 0, 1000).toArray();
Statistics shared = new Statistics(), single = new Statistics();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    int from = i * 10_000;
    threads[i] = new Thread(() -> {
        for (int j = from; j < from + 10_000; j++) shared.add(values[j]);
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
for (int value : values) single.add(value);
System.out.println(shared.snapshot().equals(single.snapshot())); // true`) },
    23: { prompt: 'Zmierz 4 wątki po 1 000 000 zwiększeń: synchronized, AtomicLong i LongAdder. Kiedy różnica ma znaczenie?', hint: 'LongAdder rozkłada liczenie na kilka komórek i sumuje je na końcu.', solution: imp('util.concurrent.atomic.AtomicLong', 'util.concurrent.atomic.LongAdder') + RUN + `static final Object LOCK = new Object();
static long guarded;

static void measure(String name, Runnable task) throws InterruptedException {
    long start = System.nanoTime();
    runInThreads(4, () -> {
        for (int i = 0; i < 1_000_000; i++) task.run();
    });
    System.out.println(name + (System.nanoTime() - start) / 1_000_000 + " ms");
}

` + main(`AtomicLong atomic = new AtomicLong();
LongAdder adder = new LongAdder();
measure("synchronized: ", () -> {
    synchronized (LOCK) {
        guarded++;
    }
});
measure("AtomicLong:   ", () -> atomic.incrementAndGet());
measure("LongAdder:    ", () -> adder.increment()); // przy dużym tłoku zwykle najszybszy
System.out.println(guarded + " " + atomic.get() + " " + adder.sum()); // 4000000 każdy
// Znaczenie ma to dopiero przy milionach zmian na sekundę.`) },
    24: { prompt: 'Zapisz plik ustawień tak, żeby nikt nie zobaczył połowy treści: najpierw plik tymczasowy, potem zmiana nazwy jednym krokiem.', hint: 'Files.move(tmp, cel, ATOMIC_MOVE, REPLACE_EXISTING) w tym samym folderze.', solution: imp('io.IOException', 'nio.file.Files', 'nio.file.Path', 'nio.file.StandardCopyOption') + `static void saveAtomically(Path target, String text) throws IOException {
    Path temp = Files.createTempFile(target.toAbsolutePath().getParent(), "zapis", ".tmp");
    try {
        Files.writeString(temp, text);
        Files.move(temp, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
    } finally {
        Files.deleteIfExists(temp); // zostaje tylko po błędzie
    }
}

` + main(`Path folder = Files.createTempDirectory("ustawienia");
Path file = folder.resolve("app.conf");
saveAtomically(file, "port=8080");
saveAtomically(file, "port=9090");
System.out.println(Files.readString(file)); // port=9090
try (var files = Files.list(folder)) {
    System.out.println("plików: " + files.count()); // 1
}
Files.delete(file);
Files.delete(folder);`, 'IOException') },
    25: { prompt: 'Zrób leniwe tworzenie drogiego obiektu w mapie: computeIfAbsent() wywołane z 8 wątków dla tego samego klucza ma utworzyć go raz. Porównaj z get() i put().', hint: 'Licz utworzenia w AtomicInteger, a w metodzie tworzącej śpij 20 ms.', solution: imp('util.Map', 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.AtomicInteger') + RUN + `static final AtomicInteger CREATED = new AtomicInteger();

static String create(String key) {
    CREATED.incrementAndGet();
    try {
        Thread.sleep(20); // udaje drogą pracę
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    return "obiekt " + key;
}

` + main(`Map<String, String> broken = new ConcurrentHashMap<>(), fixed = new ConcurrentHashMap<>();
runInThreads(8, () -> {
    if (broken.get("a") == null) broken.put("a", create("a"));
});
System.out.println("get i put, więcej niż raz: " + (CREATED.get() > 1)); // true
CREATED.set(0);
runInThreads(8, () -> fixed.computeIfAbsent("a", key -> create(key)));
System.out.println("computeIfAbsent(): " + CREATED.get()); // 1`) },
    26: { prompt: 'Pokaż, że wyjątek w połowie przelewu zostawia złe dane mimo synchronized. Napraw to: najpierw sprawdź wszystko, a dopiero potem zmieniaj.', hint: 'synchronized chroni przed innymi wątkami, ale niczego nie cofa.', solution: `static class Bank {
    final int[] balances = {100, 100};

    synchronized void transferBroken(int from, int to, int amount) {
        balances[from] -= amount;
        balances[to] += amount; // zły numer konta: wyjątek po odjęciu
    }

    synchronized void transfer(int from, int to, int amount) {
        if (to < 0 || to >= balances.length) throw new IllegalArgumentException("nie ma konta " + to);
        if (balances[from] < amount) throw new IllegalArgumentException("za mało środków");
        balances[from] -= amount; // od tej linii nic już nie może się nie udać
        balances[to] += amount;
    }
}

` + main(`Bank broken = new Bank(), fixed = new Bank();
try {
    broken.transferBroken(0, 7, 50);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("źle, zniknęło 50: suma " + (broken.balances[0] + broken.balances[1])); // 150
}
try {
    fixed.transfer(0, 7, 50);
} catch (IllegalArgumentException e) {
    System.out.println("dobrze: suma " + (fixed.balances[0] + fixed.balances[1])); // 200
}`, '') },
    27: { prompt: 'Magazyn ma mapę towar → sztuki. Metoda take(towar, ile) ma zdjąć towar tylko wtedy, gdy jest go dość. Zrób ją na compute() i sprawdź w 10 wątkach.', hint: 'compute() działa na jednym kluczu atomowo. Wynik zapisz w tablicy boolean[1].', solution: imp('util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.AtomicInteger') + RUN + `static class Warehouse {
    private final ConcurrentHashMap<String, Integer> stock = new ConcurrentHashMap<>();

    void add(String item, int count) {
        stock.merge(item, count, Integer::sum);
    }

    boolean take(String item, int count) {
        boolean[] taken = new boolean[1];
        stock.computeIfPresent(item, (key, current) -> {
            taken[0] = current >= count;
            return taken[0] ? current - count : current;
        });
        return taken[0];
    }

    int count(String item) {
        return stock.getOrDefault(item, 0);
    }
}

` + main(`Warehouse warehouse = new Warehouse();
warehouse.add("kubek", 10);
AtomicInteger ok = new AtomicInteger();
runInThreads(10, () -> {
    if (warehouse.take("kubek", 3)) ok.incrementAndGet();
});
System.out.println("udanych " + ok.get() + ", zostało " + warehouse.count("kubek")); // 3, 1
System.out.println(warehouse.take("talerz", 1)); // false`) },
    28: { prompt: 'Porównaj get() i set() z getAndSet(): jeden wątek dolicza zdarzenia, a drugi co chwilę „zabiera” licznik do raportu. Suma raportów ma być równa liczbie zdarzeń.', hint: 'Między get() a set(0) mogą dojść nowe zdarzenia i przepaść. getAndSet(0) robi to naraz.', solution: imp('util.concurrent.atomic.AtomicInteger') + `static int report(boolean atomic) throws InterruptedException {
    AtomicInteger events = new AtomicInteger();
    Thread source = new Thread(() -> {
        for (int i = 0; i < 2_000_000; i++) events.incrementAndGet();
    });
    source.start();
    int sum = 0;
    while (source.isAlive()) {
        if (atomic) {
            sum += events.getAndSet(0);
        } else {
            sum += events.get();
            events.set(0); // zdarzenia sprzed chwili przepadają
        }
    }
    return sum + events.get(); // reszta po zakończeniu źródła
}

` + main(`System.out.println("get i set: " + report(false)); // zwykle mniej niż 2000000
System.out.println("getAndSet: " + report(true));  // 2000000`) },
    29: { prompt: 'Napisz isSafe(zadanie, odczyt, oczekiwane): uruchamia zadanie w 4 wątkach po 200 000 razy i mówi, czy wynik jest dobry. Sprawdź cztery liczniki.', hint: 'Zadanie to Runnable, odczyt to LongSupplier. Wynik „dobry” nie jest dowodem.', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.concurrent.atomic.LongAdder', 'util.function.LongSupplier') + RUN + REP + `static volatile int plain;
static int guarded;

static synchronized void increment() {
    guarded++;
}

static boolean isSafe(Runnable task, LongSupplier result, long expected) throws InterruptedException {
    runInThreads(4, () -> repeat(200_000, task));
    return result.getAsLong() == expected;
}

` + main(`AtomicInteger atomic = new AtomicInteger();
LongAdder adder = new LongAdder();
long expected = 800_000;
System.out.println("volatile ++:   " + isSafe(() -> plain++, () -> plain, expected)); // zwykle false
System.out.println("synchronized:  " + isSafe(() -> increment(), () -> guarded, expected));
System.out.println("AtomicInteger: " + isSafe(() -> atomic.incrementAndGet(), atomic::get, expected));
System.out.println("LongAdder:     " + isSafe(() -> adder.increment(), adder::sum, expected));`) },
    30: { prompt: 'Zrób statystyki czatu: liczba wiadomości, suma znaków i najdłuższa wiadomość. Cztery wątki dodają, a czytający zawsze ma dostać pasujący komplet. Porównaj wynik z obliczeniem w jednym wątku.', hint: 'Niezmienny rekord w AtomicReference i updateAndGet().', solution: imp('util.List', 'util.concurrent.atomic.AtomicReference') + RUN + `record ChatStats(int messages, long characters, String longest) {
    static final ChatStats EMPTY = new ChatStats(0, 0, "");

    ChatStats with(String message) {
        String newLongest = message.length() > longest.length() ? message : longest;
        return new ChatStats(messages + 1, characters + message.length(), newLongest);
    }
}

` + main(`List<String> messages = List.of("hej", "co słychać?", "wszystko dobrze", "ok");
AtomicReference<ChatStats> stats = new AtomicReference<>(ChatStats.EMPTY);
runInThreads(4, () -> {
    for (int i = 0; i < 1000; i++) {
        for (String message : messages) stats.updateAndGet(current -> current.with(message));
    }
});
ChatStats single = ChatStats.EMPTY;
for (int i = 0; i < 4000; i++) {
    for (String message : messages) single = single.with(message);
}
System.out.println(stats.get());
System.out.println("tyle samo: " + stats.get().equals(single)); // true`) },
  },
  quiz: {
    1: Q('D', 'Co znaczy, że operacja jest atomowa?', ['Jest bardzo szybka', 'Zajmuje jedną linię kodu', 'Działa bez pamięci', 'Inne wątki nie zobaczą jej w połowie'], 'Widać stan przed albo po. Taka operacja może trwać długo i mieć wiele linii.'),
    2: Q('C', 'Z jakich kroków składa się count++?', ['Tylko z zapisu nowej wartości', 'Z zapisu i odczytu', 'Z odczytu, dodania i zapisu', 'Z blokady i zapisu'], 'Między odczytem a zapisem inny wątek może zmienić pole.'),
    3: Q('B', 'Pole user wskazuje obiekt. Czy user = newUser jest atomowe?', ['Nie, obiekt jest duży', 'Tak, zapisuje się tylko odnośnik', 'Tak, ale tylko dla String', 'Nie, kopiują się wszystkie pola obiektu'], 'Wielkość obiektu nie ma znaczenia. Nikt nie zobaczy pół starego i pół nowego odnośnika.'),
    4: Q('A', 'Który zapis jest atomowy bez żadnej ochrony?', ['boolean ready = true', 'long total = 5L', 'count += 1', 'double price = 9.99 + 1'], 'Dla long i double bez volatile specyfikacja nie daje tej gwarancji, a += to trzy kroki.'),
    5: Q('D', 'Dla których typów pojedynczy zapis może być podzielony na dwie części?', ['int i char', 'boolean i byte', 'String i tablice', 'long i double'], 'Mają 64 bity. W praktyce kłopot dotyczy głównie 32-bitowych maszyn, ale gwarancji nie ma.'),
    6: Q('C', 'Jak zagwarantować, że zapis long będzie w całości?', ['Dodać final', 'Użyć liczby mniejszej od miliona', 'Oznaczyć pole jako volatile', 'Zapisać dwa razy'], 'Tak samo działa AtomicLong albo stała blokada przy odczycie i zapisie.'),
    7: Q('C', 'Zapis int jest atomowy. Czy zwykłe pole int jest więc bezpieczne dla wielu wątków?', ['Tak, zawsze', 'Tak, jeśli liczba jest mała', 'Nie, inni mogą nie zobaczyć zmiany', 'Nie, int nie wolno współdzielić'], 'Atomowość i widoczność to dwie sprawy. Do tego count++ nadal gubi zmiany.'),
    8: Q('A', 'Czy count += 5 jest bezpieczniejsze niż count++?', ['Nie, to te same kroki', 'Tak, bo dodaje więcej naraz', 'Tak, bo jest nowsze', 'Nie, bo += nie działa w wątkach'], 'Nadal jest odczyt, dodanie i zapis. W jednym kroku zrobi to addAndGet(5).'),
    9: Q('A', 'Co daje volatile dla count++?', ['Tylko świeży odczyt, kroki nadal są trzy', 'Jeden nierozdzielny krok', 'Blokadę na czas dodawania', 'Zapis bez odczytu'], 'Dwa wątki mogą odczytać tę samą świeżą wartość i obie zapisać o jeden większą.'),
    10: Q('A', 'Trzy pola muszą zawsze do siebie pasować. Czego użyć?', ['synchronized na odczycie i zapisie', 'Trzech AtomicInteger', 'Trzech pól volatile', 'Trzech wątków'], 'Osobne pola atomowe zmieniają się po kolei, więc ktoś zobaczy niepasującą trójkę.'),
    11: Q('C', 'Czy builder.append("a") na wspólnym StringBuilder jest atomowe?', ['Tak, to jedna metoda', 'Tak, dla jednej litery', 'Nie, w środku zmienia tablicę i długość', 'Nie, append() nic nie zmienia'], 'Jedno wywołanie metody może mieć w środku wiele kroków.'),
    12: Q('D', 'if (!exists(name)) create(name); Dlaczego to ryzykowne w wielu wątkach?', ['create() jest za wolne', 'exists() zmienia dane', 'Warunek liczy się dwa razy', 'Po sprawdzeniu ktoś inny może utworzyć to samo'], 'Sprawdzenie i działanie zrób jednym wywołaniem, np. putIfAbsent().'),
    13: Q('A', 'Cztery wątki podmieniają pole volatile na nowe obiekty. Co zobaczysz na końcu?', ['Jeden cały obiekt, nie wiadomo czyj', 'Mieszankę czterech obiektów', 'Zawsze obiekt pierwszego uruchomionego wątku', 'null'], 'Atomowość chroni przed mieszanką, ale nie ustala, kto zapisze ostatni.'),
    14: Q('B', 'Co wypisze:', ['10', '11', '9', '12'], 'incrementAndGet() najpierw zwiększa, a potem zwraca nową wartość.', M('', 'AtomicInteger x = new AtomicInteger(10);\nSystem.out.println(x.incrementAndGet());')),
    15: Q('A', 'Co wypisze:', ['10 11', '11 11', '10 10', '11 10'], 'getAndIncrement() oddaje starą wartość, tak jak x++.', M('', 'AtomicInteger x = new AtomicInteger(10);\nint before = x.getAndIncrement();\nSystem.out.println(before + " " + x.get());')),
    16: Q('D', 'Która metoda ustawi 0 i odda starą wartość w jednym kroku?', ['get(), potem set(0)', 'compareAndSet(0, 0)', 'decrementAndGet()', 'getAndSet(0)'], 'Między get() a set(0) mogłyby dojść nowe zmiany i przepaść.'),
    17: Q('D', 'Co robi x.compareAndSet(5, 6)?', ['Dodaje 5 i 6', 'Zawsze ustawia 6', 'Porównuje 5 z 6', 'Ustawia 6, jeśli jest 5, i zwraca, czy się udało'], 'Zapis uda się tylko, gdy nikt w międzyczasie nie zmienił wartości.'),
    18: Q('A', 'Co wypisze:', ['false 7', 'true 9', 'false 9', 'true 7'], 'Oczekiwano 5, a jest 7, więc nic nie zapisano.', M('', 'AtomicInteger x = new AtomicInteger(7);\nboolean ok = x.compareAndSet(5, 9);\nSystem.out.println(ok + " " + x.get());')),
    19: Q('B', 'Czemu compareAndSet() zwykle stoi w pętli?', ['Bo jest wolne', 'Bo inny wątek mógł zmienić wartość i trzeba spróbować od nowa', 'Bo działa co drugi raz', 'Bo Java tego wymaga przy kompilacji'], 'W każdej próbie czytasz świeżą wartość i liczysz na nowo.'),
    20: Q('B', 'x.updateAndGet(n -> n * 2). Ile razy może się wykonać lambda?', ['Zawsze raz', 'Raz lub więcej, gdy inni przeszkadzają', 'Nigdy', 'Tyle, ile jest rdzeni'], 'Dlatego nie wysyłaj w niej maila ani nie wypisuj. Ma tylko policzyć wynik.'),
    21: Q('A', 'if (stock.get() > 0) stock.decrementAndGet(); na AtomicInteger. Co może się stać?', ['Stan spadnie do -1', 'Nic, klasa jest atomowa', 'Stan wzrośnie', 'Kod się nie skompiluje'], 'Dwa wątki widzą 1 i oba zmniejszają. Warunek i zmiana muszą być razem.'),
    22: Q('D', 'Który zapis bezpiecznie zmniejsza stan, ale nie poniżej zera?', ['stock.set(stock.get() - 1)', 'if (stock.get() > 0) stock.decrementAndGet()', 'stock.decrementAndGet()', 'stock.updateAndGet(n -> Math.max(0, n - 1))'], 'Cały wzór liczy się dla wartości, której nikt nie zmienił.'),
    23: Q('B', 'stock.updateAndGet(n -> Math.max(0, n - 1)) zwróciło 0. Czy klient dostał towar?', ['Tak, na pewno', 'Nie wiadomo: było 1 albo już 0', 'Nie, na pewno', 'Tak, jeśli był pierwszym klientem'], 'Użyj getAndUpdate(): stara wartość większa od zera znaczy, że się udało.'),
    24: Q('B', 'Co wypisze:', ['0', '-1', '1', 'błąd'], 'Oba sprawdzenia były przed zmianami, więc oba warunki przeszły.', M('', 'AtomicInteger stock = new AtomicInteger(1);\nboolean a = stock.get() > 0;\nboolean b = stock.get() > 0;\nif (a) stock.decrementAndGet();\nif (b) stock.decrementAndGet();\nSystem.out.println(stock.get());')),
    25: Q('C', 'Przelew odejmuje z konta A i dodaje do B. Raport czyta w środku. Co zobaczy bez wspólnej blokady?', ['Zawsze dobrą sumę', 'Sumę dwa razy większą od prawdziwej', 'Sumę bez przelewanej kwoty', 'Wyjątek'], 'Raport i przelew muszą używać tej samej blokady.'),
    26: Q('D', 'W bloku synchronized poleciał wyjątek po pierwszej z dwóch zmian. Co z danymi?', ['Java cofnie pierwszą zmianę', 'Obie zmiany się wykonają', 'Blokada zostanie zajęta na zawsze', 'Pierwsza zmiana zostanie'], 'synchronized to nie transakcja. Najpierw sprawdź wszystko, potem zmieniaj.'),
    27: Q('D', 'Co cofa częściowe zmiany po błędzie w bazie danych?', ['synchronized', 'volatile', 'AtomicInteger', 'Transakcja'], 'rollback przywraca stan sprzed jej początku. To atomowość w znaczeniu „wszystko albo nic”.'),
    28: Q('B', 'Metoda add() jest synchronized, a remove() nie. Czy add() jest atomowe względem remove()?', ['Tak, wystarczy jedna', 'Nie, remove() nie czeka na blokadę', 'Tak, bo to ta sama klasa', 'Nie, bo add() działa po remove()'], 'Blokada chroni tylko przed kodem, który też ją bierze.'),
    29: Q('B', 'Co wypisze:', ['15', '20', '5', '10'], 'Najpierw max(10, 20) daje 20, a potem max(20, 5) nic już nie zmienia.', M('', 'AtomicInteger max = new AtomicInteger(10);\nmax.accumulateAndGet(20, Math::max);\nmax.accumulateAndGet(5, Math::max);\nSystem.out.println(max.get());')),
    30: Q('B', 'Dwa zamówienia dostały ten sam numer. Numer nadaje next++. Jak to naprawić?', ['Zacząć od większej liczby', 'Użyć AtomicInteger i getAndIncrement()', 'Oznaczyć next jako volatile', 'Sprawdzać numer dwa razy'], 'Oba wątki odczytały tę samą wartość. Przy wielu serwerach numer niech nada baza.'),
    31: Q('A', 'AtomicInteger nadaje numery, ale aplikacja działa na dwóch serwerach. Co się stanie?', ['Numery się powtórzą', 'Serwery uzgodnią numery', 'Licznik się zablokuje', 'Numery będą ujemne'], 'Każdy proces ma własny licznik. Użyj sekwencji w bazie albo UUID.'),
    32: Q('C', 'Co jest atomowe dla jednego klucza w ConcurrentHashMap?', ['get() i potem put()', 'containsKey() i potem put()', 'merge(key, 1, Integer::sum)', 'size() i potem remove()'], 'Każda para osobnych wywołań zostawia przerwę dla innego wątku.'),
    33: Q('B', 'computeIfAbsent(key, k -> load(k)) z 8 wątków dla tego samego klucza. Ile razy ConcurrentHashMap wywoła load(), jeśli się powiedzie?', ['8', '1', '0', 'Losowo'], 'Pozostałe wątki poczekają na gotową wartość.'),
    34: Q('D', 'Przenosisz sztuki z klucza „A” do „B” dwoma wywołaniami merge(). Czy całość jest atomowa?', ['Tak, to ConcurrentHashMap', 'Tak, dla dwóch kluczy', 'Nie, merge() gubi zmiany', 'Nie, każde merge() osobno, ale nie razem'], 'Mapa chroni pojedynczy klucz. Dla dwóch potrzebna jest własna blokada.'),
    35: Q('D', 'Rekord Stats(sum, count) w AtomicReference. Czemu to działa dla dwóch wartości?', ['Rekord jest synchronized', 'AtomicReference blokuje pola', 'Liczby są małe', 'Podmienia się jeden odnośnik do całego kompletu'], 'Czytający dostaje stary albo nowy rekord, nigdy mieszankę.'),
    36: Q('D', 'x = y, gdzie oba pola są wspólne i typu int. Ile jest operacji na wspólnych danych?', ['Jedna', 'Trzy', 'Zero', 'Dwie: odczyt y i zapis x'], 'Między nimi ktoś może zmienić y. Każda z osobna jest atomowa.'),
    37: Q('B', 'Czy boolean flag = !flag jest atomowe?', ['Tak, boolean ma jeden bit', 'Nie, najpierw trzeba odczytać starą wartość', 'Tak, jeśli jest volatile', 'Nie, bo boolean nie ma zapisu'], 'Dwa przełączenia naraz mogą dać jedno. Potrzebna jest pętla z compareAndSet() lub blokada.'),
    38: Q('C', 'Co pokaże javap -c dla count++ na polu static?', ['Jedną instrukcję inc', 'Wywołanie metody', 'getstatic, iconst_1, iadd, putstatic', 'Blokadę monitora'], 'Widać osobny odczyt i zapis pola. Dla zmiennej lokalnej jest za to jedno iinc.'),
    39: Q('B', 'Czy count++ na zmiennej lokalnej może zgubić zmianę?', ['Tak, tak samo jak pole', 'Nie, nikt inny jej nie widzi', 'Tak, gdy metoda jest static', 'Nie, bo zmienne lokalne są volatile'], 'Atomowość ma znaczenie dopiero przy wspólnych danych.'),
    40: Q('A', 'Która klasa z JDK pasuje do sumowania double z wielu wątków?', ['DoubleAdder', 'AtomicDouble', 'Double', 'BigDecimal'], 'AtomicDouble w JDK nie ma. Dla kwot pieniężnych lepszy jest BigDecimal w AtomicReference lub long w groszach.'),
    41: Q('D', 'Czym LongAdder różni się od AtomicLong?', ['Gubi czasem zmiany', 'Liczy tylko do miliona', 'Działa bez wątków', 'Szybciej liczy przy wielu piszących, ale sum() nie jest stop-klatką'], 'Wynik podczas pracy może pomijać świeże zmiany. Po zakończeniu wątków jest dokładny.'),
    42: Q('C', 'Kiedy LongAdder jest złym wyborem?', ['Gdy liczysz odwiedziny', 'Gdy piszących jest wielu', 'Gdy musisz nadać unikalny numer', 'Gdy wynik odczytujesz bardzo rzadko'], 'increment() nic nie zwraca. Do numerów służy AtomicLong.getAndIncrement().'),
    43: Q('B', 'Co wypisze:', ['4', '8', '6', '2'], 'Zaczynamy od 1 i podwajamy trzy razy.', M('', 'AtomicInteger x = new AtomicInteger(1);\nfor (int i = 0; i < 3; i++) x.updateAndGet(n -> n * 2);\nSystem.out.println(x.get());')),
    44: Q('C', 'Zapis pliku przerwał brak prądu i została połowa treści. Jak temu zapobiec?', ['Użyć synchronized', 'Zapisać dwa razy to samo', 'Zapisać obok i podmienić nazwę jednym krokiem', 'Użyć krótszej nazwy pliku'], 'Files.move() z ATOMIC_MOVE. Czytający widzi stary albo nowy plik.'),
    45: Q('C', 'Która operacja na liście jest atomowa dla innych wątków?', ['ArrayList.add()', 'LinkedList.remove()', 'ConcurrentLinkedQueue.poll()', 'ArrayList.set() i size() razem'], 'Zwykłe listy nie dają żadnej obietnicy przy wspólnym użyciu.'),
    46: Q('B', 'Collections.synchronizedList: if (!list.contains(x)) list.add(x). Czy powtórki są niemożliwe?', ['Tak, lista jest synchronizowana', 'Nie, między wywołaniami jest przerwa', 'Tak, dla małych list', 'Nie, contains() zawsze zwraca false'], 'Obejmij oba wywołania blokiem synchronized (list) albo użyj zbioru.'),
    47: Q('D', 'Jak dodać element do wspólnego zbioru i od razu wiedzieć, czy był nowy?', ['contains(), potem add()', 'size() przed i po', 'add() i getLast()', 'Wynik add() z ConcurrentHashMap.newKeySet()'], 'add() zwraca true tylko jednemu wątkowi.'),
    48: Q('C', 'Co wypisze:', ['true true', 'false true', 'true false', 'false false'], 'Pierwsze add() dodało element, drugie zastało go w zbiorze.', M('', 'Set<String> names = java.util.concurrent.ConcurrentHashMap.newKeySet();\nboolean first = names.add("Ola");\nboolean second = names.add("Ola");\nSystem.out.println(first + " " + second);')),
    49: Q('D', 'Wątek A: x = 1; y = 1; Wątek B czyta y, a potem x. Pola są zwykłe. Co jest możliwe?', ['Tylko x = 1 i y = 1', 'Tylko dwa zera', 'Wyjątek', 'y = 1 i x = 0'], 'Każdy zapis jest atomowy, ale bez volatile kolejność ich widoczności nie jest pewna.'),
    50: Q('C', 'Blok synchronized trwa 5 sekund. Czy nadal jest atomowy?', ['Nie, jest za długi', 'Nie, po sekundzie wejdzie inny wątek', 'Tak, dla kodu z tą samą blokadą', 'Tak, dla całego programu'], 'Długość nie ma znaczenia dla poprawności, ale inni będą czekać.'),
    51: Q('B', 'Jakie jest najprostsze wyjaśnienie różnicy między atomowością a widocznością?', ['To synonimy', 'Atomowość: nie widać połowy. Widoczność: widać nowe', 'Atomowość dotyczy plików, widoczność ekranu', 'Widoczność jest szybsza'], 'Zwykły int ma pierwsze, a nie ma drugiego.'),
    52: Q('C', 'volatile int price; Jeden wątek ustawia cenę, a wiele czyta. Czego brakuje?', ['AtomicInteger', 'synchronized przy odczycie', 'Niczego', 'Pętli z compareAndSet()'], 'Pojedynczy zapis jest atomowy i dzięki volatile widoczny.'),
    53: Q('A', 'Które działanie na AtomicInteger nie jest bezpieczne?', ['x.set(x.get() + 1)', 'x.incrementAndGet()', 'x.addAndGet(1)', 'x.updateAndGet(n -> n + 1)'], 'To dwa osobne wywołania. Klasa nie pomoże, jeśli rozbijesz pracę na kroki.'),
    54: Q('C', 'Co wypisze:', ['7', '6', '5', '12'], 'Ostatnie compareAndSet() oczekiwało 6, a set(5) przywróciło 5, więc zapis się nie udał.', M('', 'AtomicInteger x = new AtomicInteger(5);\nx.compareAndSet(5, 6);\nx.set(5);\nx.compareAndSet(6, 7);\nSystem.out.println(x.get());')),
    55: Q('C', 'Wartość zmieniła się z A na B i z powrotem na A. Co zrobi compareAndSet(A, C)?', ['Odmówi, bo była zmiana', 'Rzuci wyjątek', 'Uda się, bo widzi A', 'Ustawi B'], 'To tak zwany problem ABA. Dla liczników nie szkodzi, a gdy ważna jest historia, dodaj numer wersji.'),
    56: Q('A', 'Do czego służy AtomicStampedReference?', ['Wykrywa zmianę A, B, A dzięki numerowi', 'Zapisuje datę zmiany', 'Przyspiesza odczyt', 'Blokuje obiekt na sekundę'], 'Porównuje wartość i numer wersji naraz. W zwykłym kodzie potrzebny rzadko.'),
    57: Q('B', 'Ten sam pomysł co compareAndSet() w bazie danych to:', ['SELECT * FROM t', 'UPDATE ... WHERE id = 1 AND version = 7', 'DELETE FROM t', 'CREATE INDEX'], 'Zapis udaje się tylko, gdy wersja się nie zmieniła. 0 zmienionych wierszy znaczy: spróbuj od nowa.'),
    58: Q('D', 'Pętla compareAndSet() przy 100 wątkach zmieniających jedną liczbę. Co się dzieje?', ['Zakleszczenie', 'Zmiany giną', 'Pętla się nie skompiluje', 'Wiele prób się nie udaje i marnuje procesor'], 'Przy takim tłoku lepszy bywa LongAdder albo liczenie lokalne.'),
    59: Q('B', 'Czy przy compareAndSet() wątek może zostać uśpiony w kolejce po blokadę?', ['Tak, zawsze', 'Nie, próbuje od razu jeszcze raz', 'Tak, po trzech próbach', 'Nie, bo kończy program'], 'Nie ma blokady, więc nie ma też zakleszczenia.'),
    60: Q('D', 'Który problem rozwiązuje synchronized, a nie rozwiąże pojedynczy AtomicInteger?', ['Zwiększenie licznika z dwóch wątków', 'Odczyt licznika', 'Zerowanie licznika', 'Zmiana dwóch powiązanych pól'], 'Klasa atomowa pilnuje jednej wartości.'),
    61: Q('A', 'Co wypisze:', ['16 0', '0 16', '16 16', '0 0'], 'getAndSet(0) oddało starą wartość i od razu ustawiło zero.', M('', 'AtomicInteger x = new AtomicInteger(16);\nint old = x.getAndSet(0);\nSystem.out.println(old + " " + x.get());')),
    62: Q('A', 'Licznik do raportu: sum += events.get(); events.set(0). Co przepada?', ['Zdarzenia między get() a set()', 'Wszystkie zdarzenia', 'Zdarzenia sprzed get()', 'Nic'], 'set(0) kasuje także to, co doszło po odczycie. Zamień oba wywołania na getAndSet(0).'),
    63: Q('A', 'Lista ma volatile, a wątek robi list = append(list, x). Ilu piszących może być bezpiecznie?', ['Jeden', 'Dwóch', 'Dowolnie wielu', 'Żaden'], 'Przy dwóch oba skopiują starą listę i jedna zmiana zginie.'),
    64: Q('D', 'AtomicReference<List<String>> i updateAndGet(l -> kopia z x). Ilu piszących może być?', ['Jeden', 'Dwóch', 'Żaden', 'Dowolnie wielu'], 'Gdy ktoś zdąży wcześniej, lambda policzy się od nowa na świeżej liście.'),
    65: Q('C', 'AtomicReference<List<String>> i ref.get().add("x") na ArrayList. Czy to bezpieczne?', ['Tak, wszystko jest atomowe', 'Tak, add() to jeden krok', 'Nie, chroniony jest odnośnik, a nie lista', 'Nie, get() zwraca kopię'], 'Trzymaj w środku niezmienną listę i podmieniaj całą.'),
    66: Q('D', 'Czy odczyt atomic.get() może zablokować wątek na dłużej?', ['Tak, czeka na piszących', 'Tak, przy dużej liczbie', 'Nie, ale rzuca wyjątek', 'Nie, działa jak odczyt volatile'], 'Dlatego klasy atomowe dobrze nadają się do liczników i wskaźników.'),
    67: Q('C', 'Trzeba zrobić „odczytaj plik i zwiększ licznik” jako całość. Czy użyć updateAndGet() z odczytem pliku w lambdzie?', ['Tak, to dobry wzorzec', 'Tak, jeśli plik jest mały', 'Nie, lambda może wykonać się kilka razy', 'Nie, lambda nie może czytać plików'], 'Plik przeczytaj wcześniej, a w lambdzie tylko policz nową wartość.'),
    68: Q('C', 'Które stwierdzenie o „jednej linii” jest prawdziwe?', ['Jedna linia to jedna operacja', 'Krótsza linia jest bezpieczniejsza', 'Jedna linia może mieć wiele kroków', 'Kompilator łączy linie w całość'], 'map.put(k, map.get(k) + 1) to odczyt, dodanie i zapis.'),
    69: Q('B', 'Test wyścigu wypisuje dobry wynik dla zwykłego pola int. Jaki może być powód?', ['int stał się atomowy', 'JIT skleił wiele ++ w jedno dodawanie', 'Wątki dodały to samo', 'join() naprawia zgubione zmiany'], 'Zostaje wtedy mało okazji do przecięcia. Kod nadal jest błędny.'),
    70: Q('B', 'Co wypisze:', ['mniej niż 3000', '3000', 'różnie', '1000'], 'addAndGet() jest atomowe, a main czeka na wszystkie wątki.', M('', 'AtomicInteger sum = new AtomicInteger();\nThread[] threads = new Thread[3];\nfor (int i = 0; i < 3; i++) {\n    threads[i] = new Thread(() -> {\n        for (int j = 0; j < 100; j++) sum.addAndGet(10);\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(sum.get());')),
    71: Q('B', 'Konto: balance typu AtomicLong, a historia operacji na osobnej liście. Oba mają pasować. Co zrobić?', ['Nic, balance jest atomowe', 'Zmieniać oba w jednym synchronized', 'Oznaczyć listę jako volatile', 'Zawsze zmieniać najpierw listę, potem balance'], 'Klasa atomowa nie wie o liście. Potrzebna jest wspólna blokada.'),
    72: Q('B', 'Czy synchronized zmniejsza liczbę kroków w count++?', ['Tak, do jednego', 'Nie, ale nikt nie wejdzie między nie', 'Tak, do dwóch', 'Nie, i dlatego nie pomaga'], 'Dla kodu z tą samą blokadą całość wygląda jak jeden krok.'),
    73: Q('A', 'Dwóch klientów rezerwuje to samo miejsce w kinie. Które rozwiązanie w bazie jest pewne?', ['Unikalny klucz: seans i miejsce', 'SELECT, a potem INSERT', 'Dwa razy SELECT', 'Dłuższa transakcja bez klucza'], 'Drugi INSERT dostanie błąd, nawet gdy oba sprawdzenia pokazały wolne miejsce.'),
    74: Q('A', 'Metoda zwraca Map.copyOf(map) z synchronized. Po co kopia?', ['Żeby odbiorca miał dane z jednej chwili', 'Żeby mapa była szybsza', 'Żeby zwolnić pamięć', 'Żeby można było ją zmieniać'], 'Oddanie samej mapy pozwoliłoby czytać ją poza blokadą, w trakcie zmian.'),
    75: Q('C', 'Który opis pasuje do „wszystko albo nic”?', ['volatile', 'Wątek daemon', 'Transakcja w bazie', 'Pętla for'], 'W Javie z wątkami słowo „atomowy” mówi o przerwach, a w bazie także o cofnięciu po błędzie.'),
    76: Q('A', 'Dwa kliknięcia „wyślij” tworzą dwa zamówienia. Co zapewni jedno?', ['Unikalny numer żądania zapisany atomowo', 'volatile przy przycisku', 'sleep(100) w kontrolerze', 'Dłuższy adres URL'], 'Pierwszy zapis numeru się uda, a drugi trafi na powtórkę i zostanie odrzucony.'),
    77: Q('C', 'Co wypisze:', ['{a=1}', '{a=2}', '{a=3}', 'błąd'], 'Pierwsze merge() wstawia 1, następne dodają po 1.', M('', 'var map = new java.util.concurrent.ConcurrentHashMap<String, Integer>();\nfor (int i = 0; i < 3; i++) map.merge("a", 1, Integer::sum);\nSystem.out.println(map);')),
    78: Q('B', 'putIfAbsent("a", 1) zwróciło null. Co to znaczy?', ['Klucz już był', 'Klucza nie było i wpis dodano', 'Mapa jest pełna', 'Wartość to null'], 'Gdy klucz już jest, dostaniesz jego obecną wartość, a mapa się nie zmieni.'),
    79: Q('C', 'Co jest wadą jednej dużej blokady na całą klasę?', ['Dane się psują', 'Kod nie jest atomowy', 'Wątki czekają, nawet gdy ruszają różne dane', 'Nie da się jej zwolnić'], 'Zacznij od niej, bo jest prosta. Dziel dopiero, gdy pomiar pokaże tłok.'),
    80: Q('C', 'Czemu nie warto pisać własnej pętli compareAndSet(), gdy istnieje updateAndGet()?', ['Własna nie działa', 'updateAndGet() używa blokady', 'Gotowa metoda robi to samo i trudniej o błąd', 'Własna wymaga pakietu z internetu'], 'Własna pętla ma sens, gdy trzeba zrezygnować w środku, np. przy braku towaru.'),
    81: Q('A', 'Czy atomowość jest potrzebna, gdy dane ma tylko jeden wątek?', ['Nie, nikt nie wejdzie w środek', 'Tak, zawsze', 'Tak, dla typu long', 'Nie, bo jeden wątek nie zapisuje'], 'Zwykły int i ArrayList są wtedy prostsze i szybsze.'),
    82: Q('A', 'W recenzji widzisz: if (cache.get(k) == null) cache.put(k, load(k)). Jaki jest skutek w wielu wątkach?', ['load() wykona się kilka razy', 'cache zawsze będzie puste', 'get() rzuci wyjątek', 'Klucz się zmieni'], 'Czasem to tylko strata czasu, a czasem błąd, np. dwa połączenia. Użyj computeIfAbsent().'),
    83: Q('D', 'Która para jest dobrana dobrze?', ['Dwa pola razem: AtomicInteger', 'Licznik: volatile int', 'Wpis w mapie: get() i put()', 'Flaga: volatile boolean'], 'Dwa pola wymagają blokady, licznik klasy atomowej, a wpis w mapie merge().'),
    84: Q('D', 'x.addAndGet(-3) dla x = 10. Co się stanie?', ['Błąd, liczba jest ujemna', 'Wynik 13', 'Nic', 'Wynik 7'], 'Nie ma osobnej metody do odejmowania większych liczb. Dodaje się liczbę ujemną.'),
    85: Q('D', 'AtomicInteger doszedł do Integer.MAX_VALUE i robisz incrementAndGet(). Co się stanie?', ['Wyjątek', 'Zostanie MAX_VALUE', 'Zmieni się w long', 'Przeskoczy na liczbę ujemną'], 'Tak samo jak zwykły int. Do dużych liczb użyj AtomicLong.'),
    86: Q('D', 'Co wypisze:', ['3 3', '4 3', '4 4', '3 4'], 'getAndUpdate() zwraca starą wartość, a potem w środku jest już nowa.', M('', 'AtomicInteger x = new AtomicInteger(3);\nint old = x.getAndUpdate(n -> n + 1);\nSystem.out.println(old + " " + x.get());')),
    87: Q('A', 'login(): return users.getAndUpdate(n -> n < 3 ? n + 1 : n) < 3. Co zwróci czwarta osoba?', ['false', 'true', '3', 'wyjątek'], 'Stara wartość to 3, więc nie weszła, a licznik zostaje bez zmian.'),
    88: Q('A', 'Dlaczego w lambdzie updateAndGet() nie zmieniaj innych pól?', ['Przy powtórce zmienią się kilka razy', 'Lambda nie widzi pól', 'Pola staną się final', 'To spowolni kompilację'], 'Lambda ma być czystym obliczeniem: stara wartość na wejściu, nowa na wyjściu.'),
    89: Q('D', 'Czy zapis elementu tablicy int[] jest atomowy?', ['Nie, tablica jest duża', 'Tylko dla indeksu 0', 'Tylko w tablicy final', 'Tak, jeden element to jeden zapis int'], 'Nadal nie ma gwarancji widoczności, a array[0]++ to trzy kroki. Jest AtomicIntegerArray.'),
    90: Q('D', 'Dwa wątki piszą do sąsiednich elementów tablicy byte[]. Czy mogą sobie zepsuć dane?', ['Tak, dzielą jedno słowo pamięci', 'Tak, gdy tablica jest mała', 'Nie, ale program zwolni o połowę', 'Nie, Java to gwarantuje'], 'Każdy element jest osobny, nawet tak mały jak byte.'),
    91: Q('C', 'Która zmiana jest najlepszą naprawą dla int count i count++ w wielu wątkach?', ['long count', 'volatile int count', 'AtomicInteger i incrementAndGet()', 'Integer count'], 'Większy typ ani volatile nie łączą trzech kroków.'),
    92: Q('A', 'total() sumuje trzy konta bez blokady, a transfer() ma synchronized. Czy total() jest poprawne?', ['Nie, może trafić w środek przelewu', 'Tak, bo tylko czyta', 'Tak, transfer() jest chroniony', 'Nie, bo nie wolno sumować'], 'Czytający też musi wziąć tę samą blokadę.'),
    93: Q('B', 'Jaki jest pierwszy krok przy ocenie, czy kod wymaga atomowości?', ['Policzyć linie', 'Sprawdzić, czy dane są wspólne', 'Dodać volatile', 'Uruchomić test 100 razy'], 'Bez wspólnych danych nie ma problemu. Potem sprawdź, które kroki muszą być razem.'),
    94: Q('B', 'Co wypisze:', ['2', '1', '0', '10'], 'compareAndSet(false, true) udaje się tylko pierwszemu z dziesięciu wywołań.', M('', 'AtomicBoolean done = new AtomicBoolean();\nint count = 0;\nfor (int i = 0; i < 10; i++) {\n    if (done.compareAndSet(false, true)) count++;\n}\nSystem.out.println(count);')),
    95: Q('A', 'Zadanie ma wykonać się raz, choć uruchamia je kilka wątków. Co wybrać?', ['if (done.compareAndSet(false, true)) run()', 'if (!done) { done = true; run(); }', 'while (!done) run()', 'if (done.get()) run()'], 'Sprawdzenie i ustawienie są jednym krokiem, więc wygra dokładnie jeden wątek.'),
    96: Q('B', 'Ten sam wątek zapisał x = 1, a potem czyta x. Czy potrzebuje atomowości?', ['Tak, zawsze', 'Nie, zobaczy własny zapis', 'Tak, dla pól static', 'Nie, ale musi poczekać'], 'Chyba że inny wątek też pisze do x. Wtedy może zobaczyć jego wartość.'),
    97: Q('C', 'Dlaczego long w pętli wielu wątków z volatile i tak gubi zmiany przy ++?', ['Bo long ma 64 bity', 'Bo volatile działa tylko dla int', 'Bo odczyt i zapis to osobne kroki', 'Bo pętla jest za szybka'], 'volatile sprawia, że każdy z tych kroków jest cały. Nie łączy ich ze sobą.'),
    98: Q('D', 'Co jest prawdą o operacjach atomowych jedna po drugiej?', ['Zawsze tworzą atomową całość', 'Wykonują się w tej samej chwili', 'Druga czeka na inne wątki', 'Między nimi może zadziałać inny wątek'], 'To najczęstsza pomyłka przy AtomicInteger i ConcurrentHashMap.'),
    99: Q('A', 'Koszyk: suma i lista produktów. Jak najprościej zapewnić spójny odczyt?', ['Liczyć sumę z listy zamiast trzymać osobno', 'Dwa pola volatile', 'Dwa AtomicReference', 'Odczytać oba dwa razy'], 'Jedna wspólna wartość mniej to jeden problem mniej. Samą listę nadal trzeba chronić.'),
    100: Q('C', 'Które zdanie jest prawdziwe?', ['Atomowa znaczy szybka', 'volatile robi z ++ jeden krok', 'Dwa atomowe kroki razem nie muszą być atomowe', 'Tylko int może być atomowy'], 'Zawsze pytaj, czy między krokami jest przerwa dla innego wątku.'),
  },
  grafiki: [
    { plik: 'q-cas', pytania: [17, 18, 19, 59, 80], svg: ['przeplyw', { title: 'compareAndSet w pętli',
      alt: 'Odczyt 5, obliczenie 4, compareAndSet 5 na 4, jeśli nadal 5 zapis, jeśli zmiana od nowa.',
      steps: [{ code: 'get()', lines: ['widzę 5'], tone: 'net' }, { code: 'obliczam', lines: ['5 - 1 = 4'], tone: 'brak' }, { code: 'CAS(5, 4)', lines: ['czy nadal', 'jest 5?'], tone: 'vio' }, { code: 'tak', lines: ['zapisane,', 'koniec'], tone: 'ok' }],
      note: 'Jeśli nie, ktoś był szybszy: wróć do get() i policz od nowa.' }] },
    { plik: 'q-metody', pytania: [14, 15, 16, 61, 84, 86], svg: ['warstwy', { title: 'AtomicInteger x ma 10',
      alt: 'incrementAndGet zwraca 11, getAndIncrement 10, addAndGet minus 3 zwraca 7, getAndSet 0 zwraca 10.',
      rows: [{ name: 'incrementAndGet()', desc: 'x = 11', tag: 'zwraca 11', tone: 'ok' }, { name: 'getAndIncrement()', desc: 'x = 11', tag: 'zwraca 10', tone: 'host' }, { name: 'addAndGet(-3)', desc: 'x = 7', tag: 'zwraca 7', tone: 'ok' }, { name: 'getAndSet(0)', desc: 'x = 0', tag: 'zwraca 10', tone: 'host' }], note: 'get na początku nazwy: stara wartość. Get na końcu: nowa.' }] },
    { plik: 'q-obietnice', pytania: [7, 9, 51, 52, 72, 97], svg: ['warstwy', { title: 'Co obiecuje int count?',
      alt: 'zwykły cały zapis, volatile cały i widoczny, Atomic i synchronized także kilka kroków.',
      rows: [{ name: 'int', desc: 'zapis w całości, może być niewidoczny', tag: '1 z 3', tone: 'no' }, { name: 'volatile int', desc: 'zapis w całości i widoczny', tag: '2 z 3', tone: 'host' }, { name: 'AtomicInteger', desc: 'do tego bezpieczne ++', tag: '3 z 3', tone: 'ok' }, { name: 'synchronized', desc: 'bezpieczne ++ i kilka pól naraz', tag: '3 z 3', tone: 'ok' }], note: 'Trzy obietnice: cały zapis, widoczność, kilka kroków razem.' }] },
    { plik: 'q-przelew', pytania: [25, 26, 27, 92], svg: ['przeplyw', { title: 'Przelew 100 zł, konta po 500 zł',
      alt: 'Przed suma 1000, po odjęciu 900, po dodaniu 1000. Raport w środku widzi 900.',
      steps: [{ code: 'przed', lines: ['500 + 500', '= 1000'], tone: 'ok' }, { code: 'A - 100', lines: ['400 + 500', '= 900'], tone: 'no' }, { code: 'B + 100', lines: ['400 + 600', '= 1000'], tone: 'ok' }],
      note: 'Raport i przelew muszą używać tej samej blokady. Wyjątek w środku zostawi 900.' }] },
    { plik: 'q-przerwa', pytania: [21, 32, 46, 53, 62, 98], svg: ['warstwy', { title: 'Dwa kroki czy jeden?',
      alt: 'x.set(x.get()+1) dwa kroki, get i set dwa, contains i add dwa, odpowiednie metody jeden.',
      rows: [{ name: 'set(get() + 1)', desc: 'zamień na incrementAndGet()', tag: '2 kroki', tone: 'no' }, { name: 'get(), set(0)', desc: 'zamień na getAndSet(0)', tag: '2 kroki', tone: 'no' }, { name: 'contains(), add()', desc: 'zamień na wynik add() ze zbioru', tag: '2 kroki', tone: 'no' }, { name: 'merge(k, 1, sum)', desc: 'odczyt i zapis wpisu razem', tag: '1 krok', tone: 'ok' }], note: 'Dwa bezpieczne wywołania zostawiają przerwę dla innego wątku.' }] },
  ],
};
