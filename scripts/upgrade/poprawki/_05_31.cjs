// 05/31 ForkJoinPool
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AL = 'util.ArrayList', LI = 'util.List', AR = 'util.Arrays', EX = C + 'Executors', ES = C + 'ExecutorService', AI = C + 'atomic.AtomicInteger', FJ = C + 'ForkJoinPool', RT = C + 'RecursiveTask', RA = C + 'RecursiveAction', MAP = 'util.Map', TU = C + 'TimeUnit', IS = 'util.stream.IntStream', RND = 'util.Random', CHM = C + 'ConcurrentHashMap', SET = 'util.Set';
const SUM = `static class Sum extends RecursiveTask<Long> {
    private final int[] data;
    private final int from, to, threshold;

    Sum(int[] data, int from, int to, int threshold) {
        this.data = data;
        this.from = from;
        this.to = to;
        this.threshold = threshold;
    }

    @Override
    protected Long compute() {
        if (to - from <= threshold) { // mały kawałek: zwykła pętla
            long sum = 0;
            for (int i = from; i < to; i++) sum += data[i];
            return sum;
        }
        int middle = from + (to - from) / 2;
        Sum left = new Sum(data, from, middle, threshold);
        Sum right = new Sum(data, middle, to, threshold);
        left.fork();                      // może ją wziąć inny wątek
        long rightSum = right.compute();  // ja liczę drugą połowę
        return left.join() + rightSum;
    }
}

`;
const PAUSE = `static void pause(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const COUNT = `static class Count extends RecursiveTask<Integer> {
    final int size, threshold;

    Count(int size, int threshold) {
        this.size = size;
        this.threshold = threshold;
    }

    protected Integer compute() {
        if (size <= threshold) return 1;
        Count left = new Count(size / 2, threshold);
        Count right = new Count(size - size / 2, threshold);
        left.fork();
        return right.compute() + left.join();
    }
}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz tablicę z 10 milionami liczb i 8 rdzeni. Jak zaprząc do pracy wszystkie? Podziel tablicę na kawałki, policz je naraz i złóż wynik. `ForkJoinPool` jest pulą zrobioną właśnie do tego.' },
    { naglowek: 'Czym jest ForkJoinPool', nowyNaglowek: 'Dziel, licz, składaj', tekst: 'Duże zadanie dzieli się na dwa mniejsze, a te znowu na mniejsze. Małe liczy się zwykłą pętlą. Potem wyniki łączą się parami, aż zostanie jeden. `fork()` oddaje kawałek do puli, a `join()` odbiera jego wynik.' },
    { naglowek: 'ForkJoinPool jako sortowanie stosu papierów przez zespół', nowyNaglowek: 'Liczenie monet', tekst: 'Masz wiadro monet. Połowę oddajesz koledze, a swoją połowę znów dzielisz z kimś innym. Gdy garść jest mała, po prostu ją liczysz. Na końcu dodajecie wyniki. Dawanie każdemu **jednej monety** nie miałoby sensu: więcej byłoby podawania niż liczenia.' },
    { naglowek: 'RecursiveTask<V> vs RecursiveAction', nowyNaglowek: 'Tak wygląda podział', tekst: '`RecursiveTask` zwraca wynik. `RecursiveAction` nic nie zwraca, np. zmienia tablicę w miejscu. Podział wygląda tak samo:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Suma 1000 liczb, kawałek najwyżej 250',
      alt: '1000 liczb dzieli się na 2 po 500, potem na 4 po 250, które liczy pętla, i wyniki wracają w górę.',
      rows: [{ name: '1 zadanie', desc: '1000 liczb: za dużo, dzielę na pół', tag: 'fork()', tone: 'net' }, { name: '2 zadania', desc: 'po 500 liczb: nadal za dużo', tag: 'fork()', tone: 'net' }, { name: '4 zadania', desc: 'po 250 liczb: wystarczy, liczę pętlą', tag: 'praca', tone: 'ok' }, { name: 'składanie', desc: 'dodaję wyniki parami, z powrotem w górę', tag: 'join()', tone: 'vio' }], note: 'Granicę „wystarczająco mało” nazywamy progiem.' }] } },
    { naglowek: 'RecursiveTask — równoległe sumowanie tablicy', nowyNaglowek: 'Praktyka: suma tablicy', tekst: 'Jedną połowę oddaj, drugą policz samodzielnie, a na końcu odbierz pierwszą:', kod: `class Sum extends RecursiveTask<Long> {
    // pola: data, from, to
    protected Long compute() {
        if (to - from <= 10_000) return sumWithLoop();
        int middle = from + (to - from) / 2;
        Sum left = new Sum(data, from, middle);
        Sum right = new Sum(data, middle, to);
        left.fork();                     // oddaję
        long rightSum = right.compute(); // liczę
        return left.join() + rightSum;   // odbieram
    }
}

long sum = ForkJoinPool.commonPool().invoke(new Sum(data, 0, data.length));` },
    { naglowek: 'RecursiveAction — modyfikacja tablicy w miejscu', nowyNaglowek: 'Praktyka: zmiana w miejscu', tekst: '`invokeAll()` uruchamia obie połowy i czeka na nie. Każda pisze tylko w **swoim** zakresie, więc blokada nie jest potrzebna:', kod: `class Brighten extends RecursiveAction {
    protected void compute() {
        if (to - from <= 1_000) {
            for (int i = from; i < to; i++) pixels[i] = Math.min(255, pixels[i] + 10);
            return;
        }
        int middle = from + (to - from) / 2;
        invokeAll(new Brighten(pixels, from, middle), new Brighten(pixels, middle, to));
    }
}` },
    { naglowek: 'Jak zaprojektować zadanie dziel-i-zwyciężaj', nowyNaglowek: 'Najpierw sprawdź gotowe metody', tekst: 'Własną klasę piszesz rzadko. To samo robią za Ciebie:', kod: `Arrays.parallelSort(data);
Arrays.parallelSetAll(data, i -> i * i);
long sum = Arrays.stream(data).parallel().asLongStream().sum();` },
    { naglowek: 'Work stealing — jak to działa pod spodem', nowyNaglowek: 'Podkradanie pracy', tekst: 'Każdy wątek ma swoją listę kawałków. Gdy ją opróżni, **zabiera kawałek innemu**. Dlatego nikt nie stoi, nawet gdy jedne kawałki liczą się dłużej:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Wątek 2 skończył wcześniej',
      alt: 'Wątek 2 opróżnia listę, patrzy na listę wątku 1, zabiera z niej największy kawałek i liczy go.',
      steps: [{ code: 'wątek 2', lines: ['jego lista', 'jest pusta'], tone: 'brak' }, { code: 'szuka', lines: ['zagląda do', 'wątku 1'], tone: 'net' }, { code: 'zabiera', lines: ['kawałek', 'z końca listy'], tone: 'host' }, { code: 'liczy', lines: ['obaj kończą', 'szybciej'], tone: 'ok' }],
      note: 'Na końcu listy leżą najstarsze kawałki, zwykle największe.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `parallelStream()` i `Arrays.parallelSort()`.\n- `CompletableFuture.supplyAsync()` bez podanej puli.\n- Wątki wirtualne: ich rozdzielaniem na rdzenie też zajmuje się taka pula.\n- Przetwarzanie obrazów, sortowanie i liczenie statystyk dużych danych.' },
    { naglowek: 'Pułapka: brak progu (threshold) lub złe wywołanie compute()', nowyNaglowek: 'Pułapki', tekst: '- Próg równy 1: miliony maleńkich zadań i wynik wolniejszy od pętli.\n- `left.fork(); left.join();` przed policzeniem prawej: nic nie dzieje się naraz.\n- Czekanie na sieć we **wspólnej puli**: zatrzymuje też cudze `parallelStream()`.\n- Wspólny licznik w kawałkach: wyścig. Zwracaj wynik zamiast dopisywać.\n- Mała tablica: zwykła pętla skończy, zanim pula się rozkręci.' },
    { naglowek: 'compute() na obu podzadaniach zamiast fork()+join()', nowyNaglowek: 'Źle: join() za wcześnie', tekst: 'Program jest poprawny, ale liczy po kolei:', kod: `left.fork();
long leftSum = left.join();       // stoję i czekam
long rightSum = right.compute();  // dopiero teraz druga połowa` },
    { naglowek: 'Naprawa: fork() jedno podzadanie, compute() drugie', nowyNaglowek: 'Dobrze: oddaj, policz, odbierz', tekst: 'Zapamiętaj tę kolejność:', kod: `left.fork();                      // 1. oddaj
long rightSum = right.compute();  // 2. policz swoje
long leftSum = left.join();       // 3. odbierz` },
    { naglowek: 'Katalog metod: ForkJoinPool, RecursiveTask, RecursiveAction', nowyNaglowek: 'Metody w skrócie', tekst: 'Wspólnej puli się nie zamyka, własną tak:', kod: `ForkJoinPool.commonPool()   // wspólna dla całego programu
try (ForkJoinPool pool = new ForkJoinPool(4)) {
    pool.invoke(task);      // uruchom i poczekaj na wynik
    pool.submit(task);      // uruchom, wynik odbierz później
}

task.fork()                 // oddaj kawałek do puli
task.join()                 // odbierz wynik
invokeAll(left, right)      // uruchom oba i poczekaj` },
    { naglowek: 'Kiedy używać ForkJoinPool zamiast zwykłego ExecutorService', nowyNaglowek: 'Kiedy użyć?', tekst: '- **Dużo obliczeń na dużych danych**, które da się podzielić: `ForkJoinPool` lub `parallel()`.\n- Osobne, niezależne zadania: zwykła pula.\n- Czekanie na sieć, bazę, pliki: wątki wirtualne.\n- Mało danych: zwykła pętla.\n\nZawsze zmierz. Równoległość nie jest darmowa.' },
    { naglowek: 'Podsumowanie', tekst: '`ForkJoinPool` dzieli duże obliczenie na kawałki i składa wyniki. Kolejność to `fork()`, `compute()`, `join()`. Próg pilnuje, by kawałki nie były za małe, a podkradanie pracy, by nikt nie stał. Najpierw sprawdź gotowe `parallelSort()` i `parallel()`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz RecursiveTask, który sumuje liczby 1..1000 z progiem 100. Porównaj wynik ze wzorem n(n+1)/2. Oblicz też, na ile kawałków podzieli się tablica.', hint: 'Dziel, dopóki kawałek ma ponad 100 liczb: 1000, 500, 250, 125, 62 lub 63.', solution: imp(FJ, RT, IS) + SUM + `static int pieces(int size, int threshold) {
    return size <= threshold ? 1 : pieces(size / 2, threshold) + pieces(size - size / 2, threshold);
}

` + main(`int[] data = IntStream.rangeClosed(1, 1000).toArray();
try (ForkJoinPool pool = new ForkJoinPool()) {
    System.out.println(pool.invoke(new Sum(data, 0, data.length, 100))); // 500500
}
System.out.println(1000 * 1001 / 2); // 500500
System.out.println("kawałków " + pieces(1000, 100)); // 16`, '') },
    2: { prompt: 'Napisz RecursiveAction, która podwaja w miejscu 20 elementów tablicy (próg 5). Użyj invokeAll(). Czemu nie potrzeba blokady?', hint: 'Zakresy [from, middle) i [middle, to) nie mają wspólnych miejsc.', solution: imp(FJ, RA, AR, IS) + `static class Doubler extends RecursiveAction {
    private final int[] data;
    private final int from, to;

    Doubler(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected void compute() {
        if (to - from <= 5) {
            for (int i = from; i < to; i++) data[i] *= 2;
            return;
        }
        int middle = from + (to - from) / 2;
        invokeAll(new Doubler(data, from, middle), new Doubler(data, middle, to));
    }
}

` + main(`int[] data = IntStream.rangeClosed(1, 20).toArray();
System.out.println(Arrays.toString(data));
ForkJoinPool.commonPool().invoke(new Doubler(data, 0, data.length));
System.out.println(Arrays.toString(data)); // [2, 4, 6, ..., 40]
// Każdy kawałek zmienia tylko swoje miejsca, więc nie ma wyścigu.`, '') },
    3: { prompt: 'Wypisz liczbę rdzeni i getParallelism() wspólnej puli. Potem sprawdź, które wątki wykonują parallel(). Czemu pula ma o jeden wątek mniej?', hint: 'Zbieraj nazwy wątków do ConcurrentHashMap.newKeySet().', solution: imp(FJ, SET, CHM, IS) + main(`System.out.println("rdzeni " + Runtime.getRuntime().availableProcessors());
System.out.println("wspólna pula " + ForkJoinPool.commonPool().getParallelism()); // zwykle o 1 mniej

Set<String> names = ConcurrentHashMap.newKeySet();
IntStream.range(0, 2000).parallel().forEach(i -> {
    names.add(Thread.currentThread().getName());
    Math.sqrt(i);
    Thread.yield();
});
System.out.println("liczył też main: " + names.contains("main")); // true
System.out.println("z puli: " + names.stream().filter(name -> name.contains("commonPool")).count()); // kilka
// Wątek, który zleca pracę, sam też liczy. Razem wychodzi tyle, ile rdzeni.`, '') },
    4: { prompt: 'Policz sumę we wspólnej puli. Potem wywołaj na niej close() i policz jeszcze raz. Porównaj z własną pulą po zamknięciu.', hint: 'Własna zamknięta pula rzuci RejectedExecutionException.', solution: imp(FJ, RT, IS, C + 'RejectedExecutionException') + SUM + main(`int[] data = IntStream.rangeClosed(1, 1000).toArray();
ForkJoinPool common = ForkJoinPool.commonPool();
System.out.println(common.invoke(new Sum(data, 0, 1000, 100))); // 500500
common.close(); // nic nie robi: korzysta z niej cały program
System.out.println(common.invoke(new Sum(data, 0, 1000, 100))); // 500500

ForkJoinPool own = new ForkJoinPool(2);
own.close();
try {
    own.invoke(new Sum(data, 0, 1000, 100));
} catch (RejectedExecutionException e) {
    System.out.println("własna pula jest zamknięta");
}`, '') },
    5: { prompt: 'Osiem kawałków trwa po 50 ms. Zmierz całość w puli o rozmiarze 1, 2 i 4. Ile czasu powinno wyjść z rachunku?', hint: '8 · 50 ms podzielone przez liczbę wątków. Czekanie w join() pula czasem wyrównuje dodatkowym wątkiem.', solution: imp(FJ, RA) + PAUSE + `static class Work extends RecursiveAction {
    private final int pieces;

    Work(int pieces) {
        this.pieces = pieces;
    }

    @Override
    protected void compute() {
        if (pieces == 1) {
            pause(50); // udaje obliczenie
            return;
        }
        invokeAll(new Work(pieces / 2), new Work(pieces - pieces / 2));
    }
}

` + main(`for (int threads : new int[]{1, 2, 4}) {
    try (ForkJoinPool pool = new ForkJoinPool(threads)) {
        long begin = System.nanoTime();
        pool.invoke(new Work(8));
        System.out.println(threads + " wątki: " + (System.nanoTime() - begin) / 1_000_000 + " ms"); // około 400, 200, 100
    }
}
// Przy prawdziwych obliczeniach wątków ponad liczbę rdzeni nie opłaca się dodawać.`, '') },
    6: { prompt: 'Znajdź równolegle największą liczbę w tablicy 100 000 losowych liczb, także ujemnych. Porównaj ze strumieniem. Co zwrócić dla pustego kawałka?', hint: 'Zacznij od Integer.MIN_VALUE, a nie od zera.', solution: imp(FJ, RT, AR, RND) + `static class Max extends RecursiveTask<Integer> {
    private final int[] data;
    private final int from, to;

    Max(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected Integer compute() {
        if (to - from <= 1000) {
            int max = Integer.MIN_VALUE; // zero byłoby błędem dla samych ujemnych
            for (int i = from; i < to; i++) max = Math.max(max, data[i]);
            return max;
        }
        int middle = from + (to - from) / 2;
        Max left = new Max(data, from, middle);
        Max right = new Max(data, middle, to);
        left.fork();
        int rightMax = right.compute();
        return Math.max(left.join(), rightMax);
    }
}

` + main(`int[] data = new Random(1).ints(100_000, -1_000_000, 1_000_000).toArray();
int parallel = ForkJoinPool.commonPool().invoke(new Max(data, 0, data.length));
System.out.println(parallel == Arrays.stream(data).max().getAsInt()); // true
int[] negative = {-5, -3, -9};
System.out.println(ForkJoinPool.commonPool().invoke(new Max(negative, 0, 3))); // -3`, '') },
    7: { prompt: 'Napisz closeWithin(pula, limit): zamyka pulę, czeka i po limicie przerywa. Zwraca, czy praca się skończyła. Sprawdź krótką pracę i taką na 3 sekundy z limitem 100 ms.', hint: 'shutdown(), awaitTermination(), shutdownNow(). Zwykłe close() czekałoby do końca.', solution: imp(FJ, TU) + PAUSE + `static boolean closeWithin(ForkJoinPool pool, long millis) throws InterruptedException {
    pool.shutdown();
    if (pool.awaitTermination(millis, TimeUnit.MILLISECONDS)) return true;
    pool.shutdownNow();
    return false;
}

` + main(`ForkJoinPool quick = new ForkJoinPool(2);
quick.execute(() -> pause(20));
System.out.println("krótka skończona: " + closeWithin(quick, 1000)); // true

ForkJoinPool slow = new ForkJoinPool(2);
slow.execute(() -> pause(3000));
long begin = System.nanoTime();
System.out.println("długa skończona: " + closeWithin(slow, 100)); // false
System.out.println("po około " + (System.nanoTime() - begin) / 100_000_000 * 100 + " ms"); // 100`, 'InterruptedException') },
    8: { prompt: 'Zsumuj 2 mln liczb z progiem 1 i 10 000. Porównaj czas i liczbę utworzonych zadań. Dodaj zwykłą pętlę.', hint: 'Liczbę kawałków policz osobną metodą. Najpierw jedna runda na rozgrzewkę.', solution: imp(FJ, RT, IS) + SUM + `static long pieces(int size, int threshold) {
    return size <= threshold ? 1 : pieces(size / 2, threshold) + pieces(size - size / 2, threshold);
}

` + main(`int[] data = IntStream.range(0, 2_000_000).toArray();
ForkJoinPool pool = ForkJoinPool.commonPool();
for (int round = 0; round < 3; round++) {
    long t0 = System.nanoTime();
    long one = pool.invoke(new Sum(data, 0, data.length, 1));
    long t1 = System.nanoTime();
    long many = pool.invoke(new Sum(data, 0, data.length, 10_000));
    long t2 = System.nanoTime();
    long loop = 0;
    for (int value : data) loop += value;
    long t3 = System.nanoTime();
    if (one != many || many != loop) throw new IllegalStateException("różne wyniki");
    if (round == 2) {
        System.out.println("próg 1: " + (t1 - t0) / 1000 + " µs, kawałków " + pieces(data.length, 1)); // najwolniej, 2 mln
        System.out.println("próg 10000: " + (t2 - t1) / 1000 + " µs, kawałków " + pieces(data.length, 10_000)); // 256
        System.out.println("pętla: " + (t3 - t2) / 1000 + " µs");
    }
}`, '') },
    9: { prompt: 'Wypełnij tablicę kwadratami indeksów własną RecursiveAction (próg 10). Potem zrób to samo jedną linią z biblioteki i porównaj tablice.', hint: 'Arrays.parallelSetAll(tablica, i -> i * i).', solution: imp(FJ, RA, AR) + `static class Squares extends RecursiveAction {
    private final int[] data;
    private final int from, to;

    Squares(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected void compute() {
        if (to - from <= 10) {
            for (int i = from; i < to; i++) data[i] = i * i;
            return;
        }
        int middle = from + (to - from) / 2;
        invokeAll(new Squares(data, from, middle), new Squares(data, middle, to));
    }
}

` + main(`int[] mine = new int[100], library = new int[100];
ForkJoinPool.commonPool().invoke(new Squares(mine, 0, mine.length));
Arrays.parallelSetAll(library, i -> i * i);
System.out.println(mine[7] + " " + mine[99]); // 49 9801
System.out.println("takie same: " + Arrays.equals(mine, library)); // true
// Gdy jest gotowa metoda, własna klasa to tylko więcej kodu do sprawdzania.`, '') },
    10: { prompt: 'Zbierz nazwy wątków, które liczą kawałki we własnej puli z 3 wątkami. Czy main jest wśród nich? Wypisz też liczbę podkradzeń.', hint: 'pool.getStealCount(). Kawałek niech trwa 5 ms, żeby każdy wątek zdążył coś wziąć.', solution: imp(FJ, RA, SET, CHM) + PAUSE + `static final Set<String> NAMES = ConcurrentHashMap.newKeySet();

static class Work extends RecursiveAction {
    private final int pieces;

    Work(int pieces) {
        this.pieces = pieces;
    }

    @Override
    protected void compute() {
        if (pieces == 1) {
            NAMES.add(Thread.currentThread().getName());
            pause(5);
            return;
        }
        invokeAll(new Work(pieces / 2), new Work(pieces - pieces / 2));
    }
}

` + main(`ForkJoinPool pool = new ForkJoinPool(3);
pool.invoke(new Work(32));
pool.close();
NAMES.stream().sorted().forEach(name -> System.out.println(name)); // ForkJoinPool-1-worker-1 itd.
System.out.println("main liczył: " + NAMES.contains("main")); // false, we własnej puli tylko czeka
System.out.println("były podkradzenia: " + (pool.getStealCount() > 0)); // true`, '') },
    11: { prompt: 'Policz 2000! jako iloczyn liczb z zakresu dzielonego na pół. Porównaj z pętlą. Czemu użyć BigInteger, a nie long?', hint: 'long mieści tylko 20!. Zakres 1..n z obu stron domknięty.', solution: imp(FJ, RT, 'math.BigInteger') + `static class Product extends RecursiveTask<BigInteger> {
    private final int from, to; // obie granice należą do zakresu

    Product(int from, int to) {
        this.from = from;
        this.to = to;
    }

    @Override
    protected BigInteger compute() {
        if (to - from < 50) return multiply(from, to);
        int middle = (from + to) / 2;
        Product left = new Product(from, middle);
        Product right = new Product(middle + 1, to); // +1, bo middle jest już po lewej
        left.fork();
        BigInteger rightProduct = right.compute();
        return left.join().multiply(rightProduct);
    }
}

static BigInteger multiply(int from, int to) {
    BigInteger result = BigInteger.ONE;
    for (int i = from; i <= to; i++) result = result.multiply(BigInteger.valueOf(i));
    return result;
}

` + main(`ForkJoinPool pool = ForkJoinPool.commonPool();
System.out.println(pool.invoke(new Product(1, 20))); // 2432902008176640000, jeszcze mieści się w long
BigInteger big = pool.invoke(new Product(1, 2000));
System.out.println("cyfr " + big.toString().length()); // 5736
System.out.println("zgodne z pętlą: " + big.equals(multiply(1, 2000))); // true`, '') },
    12: { prompt: 'Zbierz z tablicy liczby parzyste do listy, zachowując kolejność. Każdy kawałek zwraca własną listę. Co by się stało przy jednej wspólnej ArrayList?', hint: 'Najpierw lista lewa, potem addAll() prawej.', solution: imp(FJ, RT, LI, AL, IS) + `static class Evens extends RecursiveTask<List<Integer>> {
    private final int[] data;
    private final int from, to;

    Evens(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected List<Integer> compute() {
        if (to - from <= 100) {
            List<Integer> found = new ArrayList<>(); // tylko moja
            for (int i = from; i < to; i++) if (data[i] % 2 == 0) found.add(data[i]);
            return found;
        }
        int middle = from + (to - from) / 2;
        Evens left = new Evens(data, from, middle);
        Evens right = new Evens(data, middle, to);
        left.fork();
        List<Integer> rightFound = right.compute();
        List<Integer> result = left.join();
        result.addAll(rightFound); // lewa przed prawą, więc kolejność zostaje
        return result;
    }
}

` + main(`int[] data = IntStream.rangeClosed(1, 10_000).toArray();
List<Integer> evens = ForkJoinPool.commonPool().invoke(new Evens(data, 0, data.length));
System.out.println(evens.size() + ", początek " + evens.subList(0, 4) + ", koniec " + evens.getLast()); // 5000, [2, 4, 6, 8], 10000
System.out.println("po kolei: " + evens.equals(evens.stream().sorted().toList())); // true
// Wspólna ArrayList gubiłaby elementy albo rzuciła wyjątek, a kolejność byłaby losowa.`, '') },
    13: { prompt: 'Napisz równoległe sortowanie przez scalanie: podziel na pół, posortuj obie połowy naraz, scal. Próg 20. Sprawdź na 100 000 losowych liczb.', hint: 'Lewą połowę skopiuj do bufora i scalaj z powrotem do tablicy.', solution: imp(FJ, RA, AR, RND) + `static class MergeSort extends RecursiveAction {
    private final int[] data;
    private final int from, to;

    MergeSort(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected void compute() {
        if (to - from <= 20) {
            Arrays.sort(data, from, to);
            return;
        }
        int middle = from + (to - from) / 2;
        invokeAll(new MergeSort(data, from, middle), new MergeSort(data, middle, to));
        merge(middle); // dopiero gdy obie połowy są posortowane
    }

    private void merge(int middle) {
        int[] left = Arrays.copyOfRange(data, from, middle);
        int i = 0, j = middle, k = from;
        while (i < left.length && j < to) data[k++] = left[i] <= data[j] ? left[i++] : data[j++];
        while (i < left.length) data[k++] = left[i++];
        // reszta prawej połowy już jest na swoim miejscu
    }
}

` + main(`int[] data = new Random(7).ints(100_000).toArray();
int[] expected = data.clone();
Arrays.sort(expected);
ForkJoinPool.commonPool().invoke(new MergeSort(data, 0, data.length));
System.out.println("posortowane: " + Arrays.equals(data, expected)); // true
// W prawdziwym programie: Arrays.parallelSort(data).`, '') },
    14: { prompt: 'Zmierz sumę 5 mln liczb dla progów 10, 1000, 100 000 i 5 000 000. Wybierz najlepszy. Co oznacza ostatni próg?', hint: 'Próg równy rozmiarowi oznacza brak podziału. Weź najlepszy czas z kilku prób.', solution: imp(FJ, RT, IS) + SUM + main(`int[] data = IntStream.range(0, 5_000_000).toArray();
ForkJoinPool pool = ForkJoinPool.commonPool();
int bestThreshold = 0;
long bestTime = Long.MAX_VALUE;
for (int threshold : new int[]{10, 1000, 100_000, 5_000_000}) {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 8; i++) { // pierwsze próby to rozgrzewka
        long begin = System.nanoTime();
        pool.invoke(new Sum(data, 0, data.length, threshold));
        best = Math.min(best, System.nanoTime() - begin);
    }
    System.out.println("próg " + threshold + ": " + best / 1000 + " µs");
    if (best < bestTime) {
        bestTime = best;
        bestThreshold = threshold;
    }
}
System.out.println("najlepszy " + bestThreshold); // zwykle 1000 albo 100000
// 10: za dużo zadań. 5 000 000: jeden kawałek, czyli jeden wątek.`, '') },
    15: { prompt: 'Uogólnij sumowanie: zadanie dostaje funkcję, która zamienia element na liczbę long. Policz sumę kwadratów 1..100 000. Pokaż, czemu x * x na int daje zły wynik.', hint: 'IntToLongFunction. (long) x * x liczy już na long.', solution: imp(FJ, RT, IS, 'util.function.IntToLongFunction') + `static class MapSum extends RecursiveTask<Long> {
    private final int[] data;
    private final int from, to;
    private final IntToLongFunction change;

    MapSum(int[] data, int from, int to, IntToLongFunction change) {
        this.data = data;
        this.from = from;
        this.to = to;
        this.change = change;
    }

    @Override
    protected Long compute() {
        if (to - from <= 1000) {
            long sum = 0;
            for (int i = from; i < to; i++) sum += change.applyAsLong(data[i]);
            return sum;
        }
        int middle = from + (to - from) / 2;
        MapSum left = new MapSum(data, from, middle, change);
        MapSum right = new MapSum(data, middle, to, change);
        left.fork();
        long rightSum = right.compute();
        return left.join() + rightSum;
    }
}

` + main(`int[] data = IntStream.rangeClosed(1, 100_000).toArray();
ForkJoinPool pool = ForkJoinPool.commonPool();
long n = 100_000;
System.out.println(pool.invoke(new MapSum(data, 0, data.length, x -> (long) x * x))); // 333338333350000
System.out.println(n * (n + 1) * (2 * n + 1) / 6); // to samo ze wzoru
System.out.println(pool.invoke(new MapSum(data, 0, data.length, x -> x * x))); // zły wynik: int się przepełnił`, '') },
    16: { prompt: 'Podziel tablicę od razu na 4 kawałki, uruchom je przez invokeAll(lista) i dodaj wyniki. Skąd wziąć wyniki, skoro invokeAll() z dwoma zadaniami nic nie zwraca?', hint: 'invokeAll(kolekcja) zwraca tę samą kolekcję zadań. Wynik każdego odczyta join().', solution: imp(FJ, RT, IS, LI, AL) + SUM + `static class FourParts extends RecursiveTask<Long> {
    private final int[] data;

    FourParts(int[] data) {
        this.data = data;
    }

    @Override
    protected Long compute() {
        List<Sum> parts = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            int from = (int) ((long) data.length * i / 4), to = (int) ((long) data.length * (i + 1) / 4);
            parts.add(new Sum(data, from, to, data.length)); // bez dalszego podziału
        }
        long total = 0;
        for (Sum part : invokeAll(parts)) total += part.join(); // wszystkie są już gotowe
        return total;
    }
}

` + main(`int[] data = IntStream.rangeClosed(1, 1002).toArray(); // nie dzieli się równo przez 4
System.out.println(ForkJoinPool.commonPool().invoke(new FourParts(data))); // 502503
System.out.println(1002 * 1003 / 2); // 502503`, '') },
    17: { prompt: 'Policz sumę 1 mln liczb czterema sposobami: pętla, własny Sum, strumień z parallel() i reduce() z odejmowaniem. Które wyniki są zgodne i czemu ostatni nie?', hint: 'Łączyć równolegle wolno tylko działaniem, w którym nawiasy nie zmieniają wyniku.', solution: imp(FJ, RT, IS, AR) + SUM + main(`int[] data = IntStream.rangeClosed(1, 1_000_000).toArray();
long loop = 0;
for (int value : data) loop += value;
long mine = ForkJoinPool.commonPool().invoke(new Sum(data, 0, data.length, 10_000));
long stream = Arrays.stream(data).asLongStream().parallel().sum();
System.out.println(loop + " " + (loop == mine) + " " + (loop == stream)); // 500000500000 true true

long minusLoop = Arrays.stream(data).asLongStream().reduce(0, (a, b) -> a - b);
long minusParallel = Arrays.stream(data).asLongStream().parallel().reduce(0, (a, b) -> a - b);
System.out.println("odejmowanie zgodne: " + (minusLoop == minusParallel)); // false
// (1 - 2) - 3 to co innego niż 1 - (2 - 3), a podział na kawałki przestawia nawiasy.`, '') },
    18: { prompt: 'Zsumuj tablicę dwuwymiarową, w której wiersze mają bardzo różne długości. Dziel zakres wierszy na pół. Porównaj z podwójną pętlą.', hint: 'Próg to 1 wiersz. Pusty wiersz też musi działać.', solution: imp(FJ, RT) + `static class RowSum extends RecursiveTask<Long> {
    private final int[][] rows;
    private final int from, to;

    RowSum(int[][] rows, int from, int to) {
        this.rows = rows;
        this.from = from;
        this.to = to;
    }

    @Override
    protected Long compute() {
        if (to - from <= 1) {
            long sum = 0;
            for (int i = from; i < to; i++) for (int value : rows[i]) sum += value;
            return sum;
        }
        int middle = from + (to - from) / 2;
        RowSum left = new RowSum(rows, from, middle);
        RowSum right = new RowSum(rows, middle, to);
        left.fork();
        long rightSum = right.compute();
        return left.join() + rightSum;
    }
}

` + main(`int[][] rows = new int[50][];
long expected = 0;
for (int i = 0; i < 50; i++) {
    rows[i] = new int[i % 10 == 0 ? 20_000 : i % 7]; // jedne ogromne, inne puste
    for (int j = 0; j < rows[i].length; j++) {
        rows[i][j] = i + j;
        expected += i + j;
    }
}
long sum = ForkJoinPool.commonPool().invoke(new RowSum(rows, 0, rows.length));
System.out.println("zgodne: " + (sum == expected)); // true
// Wątki z krótkimi wierszami podbierają pracę tym, które trafiły na długie.`, '') },
    19: { prompt: 'Sprawdź równolegle, czy tablica jest posortowana. Pokaż na {1, 5, 2, 6}, że sprawdzenie samych połówek nie wystarczy.', hint: 'Porównaj też ostatni element lewej połowy z pierwszym prawej.', solution: imp(FJ, RT, IS) + `static class Sorted extends RecursiveTask<Boolean> {
    private final int[] data;
    private final int from, to;

    Sorted(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected Boolean compute() {
        if (to - from <= 2) {
            for (int i = from + 1; i < to; i++) if (data[i - 1] > data[i]) return false;
            return true;
        }
        int middle = from + (to - from) / 2;
        if (data[middle - 1] > data[middle]) return false; // granica, od razu wiadomo
        Sorted left = new Sorted(data, from, middle);
        Sorted right = new Sorted(data, middle, to);
        left.fork();
        boolean rightSorted = right.compute();
        return left.join() && rightSorted; // join() zawsze, żeby nie zostawić pracy bez opieki
    }
}

static boolean sorted(int... data) {
    return ForkJoinPool.commonPool().invoke(new Sorted(data, 0, data.length));
}

` + main(`System.out.println(sorted(1, 2, 3, 4)); // true
System.out.println(sorted(1, 5, 2, 6)); // false, choć {1, 5} i {2, 6} są posortowane
System.out.println(sorted()); // true
System.out.println(sorted(IntStream.range(0, 10_000).toArray())); // true`, '') },
    20: { prompt: 'Napisz computeIn(rozmiar, zadanie), które tworzy pulę, liczy i ją zamyka. Potem uruchom dwa razy ten sam obiekt zadania i policz, ile razy naprawdę liczył.', hint: 'Skończone zadanie pamięta wynik. Do nowego liczenia utwórz nowy obiekt.', solution: imp(FJ, RT, AI, C + 'ForkJoinTask') + `static <T> T computeIn(int threads, ForkJoinTask<T> task) {
    try (ForkJoinPool pool = new ForkJoinPool(threads)) {
        return pool.invoke(task);
    }
}

static final AtomicInteger RUNS = new AtomicInteger();

static class Answer extends RecursiveTask<Integer> {
    @Override
    protected Integer compute() {
        RUNS.incrementAndGet();
        return 42;
    }
}

` + main(`Answer task = new Answer();
System.out.println(computeIn(1, task) + " " + computeIn(2, task)); // 42 42
System.out.println("liczył razy " + RUNS.get()); // 1, drugi raz oddał zapamiętany wynik
computeIn(4, new Answer());
System.out.println("z nowym obiektem " + RUNS.get()); // 2`, '') },
    21: { prompt: 'Napisz równoległe sortowanie szybkie. Podziel zakres na mniejsze, równe i większe od wybranego elementu. Sprawdź losowe dane oraz tablicę z samych jednakowych liczb.', hint: 'Podział na trzy części sprawia, że jednakowe liczby nie dają bardzo głębokiego podziału.', solution: imp(FJ, RA, AR, RND) + `static class QuickSort extends RecursiveAction {
    private final int[] data;
    private final int from, to;

    QuickSort(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected void compute() {
        if (to - from <= 50) {
            Arrays.sort(data, from, to);
            return;
        }
        int pivot = data[from + (to - from) / 2];
        int less = from, i = from, greater = to;
        while (i < greater) {
            if (data[i] < pivot) swap(less++, i++);
            else if (data[i] > pivot) swap(i, --greater);
            else i++;
        }
        // [from, less) mniejsze, [less, greater) równe i już na miejscu, [greater, to) większe
        invokeAll(new QuickSort(data, from, less), new QuickSort(data, greater, to));
    }

    private void swap(int a, int b) {
        int old = data[a];
        data[a] = data[b];
        data[b] = old;
    }
}

static boolean check(int[] data) {
    int[] expected = data.clone();
    Arrays.sort(expected);
    ForkJoinPool.commonPool().invoke(new QuickSort(data, 0, data.length));
    return Arrays.equals(data, expected);
}

` + main(`System.out.println("losowe: " + check(new Random(3).ints(100_000).toArray())); // true
int[] same = new int[100_000];
Arrays.fill(same, 5);
System.out.println("jednakowe: " + check(same)); // true`, '') },
    22: { prompt: 'Znajdź wszystkie pozycje danej liczby w tablicy 1 mln elementów, w rosnącej kolejności. Porównaj z IntStream.range().filter().', hint: 'Złącz listę lewą i prawą w tej kolejności.', solution: imp(FJ, RT, LI, AL, IS, RND) + `static class Find extends RecursiveTask<List<Integer>> {
    private final int[] data;
    private final int from, to, wanted;

    Find(int[] data, int from, int to, int wanted) {
        this.data = data;
        this.from = from;
        this.to = to;
        this.wanted = wanted;
    }

    @Override
    protected List<Integer> compute() {
        if (to - from <= 10_000) {
            List<Integer> found = new ArrayList<>();
            for (int i = from; i < to; i++) if (data[i] == wanted) found.add(i);
            return found;
        }
        int middle = from + (to - from) / 2;
        Find left = new Find(data, from, middle, wanted);
        Find right = new Find(data, middle, to, wanted);
        left.fork();
        List<Integer> rightFound = right.compute();
        List<Integer> result = left.join();
        result.addAll(rightFound);
        return result;
    }
}

` + main(`int[] data = new Random(5).ints(1_000_000, 0, 1000).toArray();
List<Integer> mine = ForkJoinPool.commonPool().invoke(new Find(data, 0, data.length, 7));
List<Integer> stream = IntStream.range(0, data.length).parallel().filter(i -> data[i] == 7).boxed().toList();
System.out.println("znalezionych " + mine.size()); // około 1000
System.out.println("zgodne i w tej samej kolejności: " + mine.equals(stream)); // true`, '') },
    23: { prompt: 'Z 16 kawałków cztery pierwsze trwają po 40 ms, reszta po 5 ms. Porównaj sztywny podział na 4 wątki po 4 kawałki z ForkJoinPool(4), w którym wątki podkradają pracę.', hint: 'Sztywny podział czeka na pechowy wątek: 4 · 40 ms.', solution: imp(FJ, RA, EX, ES) + PAUSE + `static void piece(int number) {
    pause(number < 4 ? 40 : 5);
}

static class Pieces extends RecursiveAction {
    private final int from, to;

    Pieces(int from, int to) {
        this.from = from;
        this.to = to;
    }

    @Override
    protected void compute() {
        if (to - from == 1) {
            piece(from);
            return;
        }
        int middle = (from + to) / 2;
        invokeAll(new Pieces(from, middle), new Pieces(middle, to));
    }
}

` + main(`long t0 = System.nanoTime();
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 4; i++) {
        int first = i * 4;
        pool.execute(() -> {
            for (int j = first; j < first + 4; j++) piece(j);
        });
    }
}
long t1 = System.nanoTime();
try (ForkJoinPool pool = new ForkJoinPool(4)) {
    pool.invoke(new Pieces(0, 16));
}
long t2 = System.nanoTime();
System.out.println("sztywno: " + (t1 - t0) / 1_000_000 + " ms"); // około 160
System.out.println("z podkradaniem: " + (t2 - t1) / 1_000_000 + " ms"); // około 60-90`, '') },
    24: { prompt: 'Porównaj pętlę i ForkJoinPool dla 1000, 100 000 i 10 mln liczb. Od jakiego rozmiaru opłaca się dzielić?', hint: 'Bierz najlepszy z kilkunastu pomiarów. Małe rozmiary mierz w mikrosekundach.', solution: imp(FJ, RT, IS, 'util.function.LongSupplier') + SUM + `static double bestMicros(LongSupplier work, long expected) {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 15; i++) {
        long begin = System.nanoTime();
        long result = work.getAsLong();
        best = Math.min(best, System.nanoTime() - begin);
        if (result != expected) throw new IllegalStateException("zły wynik");
    }
    return best / 1000.0;
}

static long loop(int[] data) {
    long sum = 0;
    for (int value : data) sum += value;
    return sum;
}

` + main(`ForkJoinPool pool = ForkJoinPool.commonPool();
for (int size : new int[]{1000, 100_000, 10_000_000}) {
    int[] data = IntStream.range(0, size).toArray();
    long expected = (long) size * (size - 1) / 2;
    double single = bestMicros(() -> loop(data), expected);
    double parallel = bestMicros(() -> pool.invoke(new Sum(data, 0, size, Math.max(250, size / 64))), expected);
    System.out.println(size + ": pętla " + Math.round(single) + " µs, równolegle " + Math.round(parallel) + " µs");
}
// 1000: pętla wygrywa, bo samo zlecenie pracy trwa dłużej. 10 mln: wygrywa podział.`, '') },
    25: { prompt: 'Rozjaśnij obraz 1000 × 1000 o 10, nie przekraczając 255. Dziel po wierszach, próg 50. Porównaj z wersją z pętli. Co by się stało bez ograniczenia?', hint: 'Math.min(255, x + 10). Kopię obrazu zrób przed zmianą.', solution: imp(FJ, RA, AR, RND) + `static class Brighten extends RecursiveAction {
    private final int[][] image;
    private final int from, to;

    Brighten(int[][] image, int from, int to) {
        this.image = image;
        this.from = from;
        this.to = to;
    }

    @Override
    protected void compute() {
        if (to - from <= 50) {
            for (int y = from; y < to; y++) brightenRow(image[y]);
            return;
        }
        int middle = from + (to - from) / 2;
        invokeAll(new Brighten(image, from, middle), new Brighten(image, middle, to));
    }
}

static void brightenRow(int[] row) {
    for (int x = 0; x < row.length; x++) row[x] = Math.min(255, row[x] + 10);
}

` + main(`Random random = new Random(1);
int[][] image = new int[1000][], copy = new int[1000][];
for (int y = 0; y < 1000; y++) {
    image[y] = random.ints(1000, 0, 256).toArray();
    copy[y] = image[y].clone(); // samo image.clone() skopiowałoby tylko odnośniki do wierszy
}
ForkJoinPool.commonPool().invoke(new Brighten(image, 0, image.length));
for (int[] row : copy) brightenRow(row);
System.out.println("takie same: " + Arrays.deepEquals(image, copy)); // true
System.out.println("najjaśniejszy: " + Arrays.stream(image).flatMapToInt(row -> Arrays.stream(row)).max().getAsInt()); // 255
// Bez ograniczenia 250 + 10 = 260, a w jednym bajcie zostałoby z tego 4, prawie czerń.`, '') },
    26: { prompt: 'Zwracaj z kawałków rekord Stats(min, max, suma, liczba) i łącz je metodą merge(). Pokaż, czemu nie wolno łączyć samych średnich.', hint: 'Średnia ze średnich jest zła, gdy kawałki mają różne rozmiary.', solution: imp(FJ, RT) + `record Stats(int min, int max, long sum, long count) {
    static final Stats EMPTY = new Stats(Integer.MAX_VALUE, Integer.MIN_VALUE, 0, 0);

    Stats add(int value) {
        return new Stats(Math.min(min, value), Math.max(max, value), sum + value, count + 1);
    }

    Stats merge(Stats other) {
        return new Stats(Math.min(min, other.min), Math.max(max, other.max), sum + other.sum, count + other.count);
    }

    double average() {
        return count == 0 ? 0 : (double) sum / count;
    }
}

static class Analyze extends RecursiveTask<Stats> {
    private final int[] data;
    private final int from, to;

    Analyze(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected Stats compute() {
        if (to - from <= 2) {
            Stats stats = Stats.EMPTY;
            for (int i = from; i < to; i++) stats = stats.add(data[i]);
            return stats;
        }
        int middle = from + (to - from) / 2;
        Analyze left = new Analyze(data, from, middle);
        Analyze right = new Analyze(data, middle, to);
        left.fork();
        Stats rightStats = right.compute();
        return left.join().merge(rightStats);
    }
}

` + main(`int[] data = {10, 20, 90, 1, 4};
Stats stats = ForkJoinPool.commonPool().invoke(new Analyze(data, 0, data.length));
System.out.println(stats); // Stats[min=1, max=90, sum=125, count=5]
System.out.println("średnia " + stats.average()); // 25.0
double left = (10 + 20) / 2.0, right = (90 + 1 + 4) / 3.0;
System.out.printf("średnia ze średnich %.1f%n", (left + right) / 2); // 23,3: źle`, '') },
    27: { prompt: 'Poczekaj na długie zadanie najwyżej 50 ms i anuluj je. Sprawdź, czy praca naprawdę ustała. Potem dodaj własną flagę, którą pętla sprawdza.', hint: 'get(50, MILLISECONDS) rzuca TimeoutException. cancel() nie przerywa trwającego compute().', solution: imp(FJ, RT, AI, TU, C + 'TimeoutException') + PAUSE + `static class LongWork extends RecursiveTask<Integer> {
    final AtomicInteger steps = new AtomicInteger();
    volatile boolean stop;

    @Override
    protected Integer compute() {
        while (steps.get() < 60 && !stop) {
            pause(10); // jeden krok obliczeń
            steps.incrementAndGet();
        }
        return steps.get();
    }
}

static void run(ForkJoinPool pool, boolean useFlag) throws Exception {
    LongWork work = new LongWork();
    pool.submit(work);
    try {
        work.get(50, TimeUnit.MILLISECONDS);
    } catch (TimeoutException e) {
        work.cancel(true);
        if (useFlag) work.stop = true;
    }
    pause(30); // ewentualny ostatni krok
    int before = work.steps.get();
    pause(100);
    System.out.println((useFlag ? "z flagą" : "samo cancel()") + ": pracuje dalej " + (work.steps.get() > before));
}

` + main(`try (ForkJoinPool pool = new ForkJoinPool(2)) {
    run(pool, false); // true: wątek liczy dalej, tylko nikt nie odbierze wyniku
    run(pool, true);  // false
}`) },
    28: { prompt: 'Policz równolegle, ile razy występuje każde słowo na liście 200 000 słów. Każdy kawałek zwraca własną mapę, a mapy się scala. Porównaj z prostą pętlą.', hint: 'merge(słowo, liczba, Integer::sum). Dopisuj mniejszą mapę do większej.', solution: imp(FJ, RT, LI, MAP, 'util.HashMap', RND) + `static class WordCount extends RecursiveTask<Map<String, Integer>> {
    private final List<String> words;

    WordCount(List<String> words) {
        this.words = words;
    }

    @Override
    protected Map<String, Integer> compute() {
        if (words.size() <= 5000) return count(words);
        int middle = words.size() / 2;
        WordCount left = new WordCount(words.subList(0, middle)); // widok, nic nie kopiuje
        WordCount right = new WordCount(words.subList(middle, words.size()));
        left.fork();
        Map<String, Integer> a = right.compute(), b = left.join();
        Map<String, Integer> bigger = a.size() >= b.size() ? a : b, smaller = bigger == a ? b : a;
        smaller.forEach((word, number) -> bigger.merge(word, number, Integer::sum));
        return bigger;
    }
}

static Map<String, Integer> count(List<String> words) {
    Map<String, Integer> result = new HashMap<>(); // zwykła mapa, bo ma jednego właściciela
    for (String word : words) result.merge(word, 1, Integer::sum);
    return result;
}

` + main(`String[] dictionary = {"ala", "ma", "kota", "i", "psa"};
List<String> words = new Random(2).ints(200_000, 0, dictionary.length).mapToObj(i -> dictionary[i]).toList();
Map<String, Integer> parallel = ForkJoinPool.commonPool().invoke(new WordCount(words));
System.out.println("różnych słów " + parallel.size()); // 5
System.out.println("razem " + parallel.values().stream().mapToInt(x -> x).sum()); // 200000
System.out.println("zgodne z pętlą: " + parallel.equals(count(words))); // true`, '') },
    29: { prompt: 'Napisz test, który dla tablic o rozmiarach 0, 1, 2, 99, 100, 101 i losowych porównuje wynik równoległy z pętlą. Sprawdź nim dobre zadanie i takie, w którym prawa połowa zaczyna się od middle + 1.', hint: 'Zwróć rozmiar pierwszej tablicy, na której wyniki się różnią, albo -1.', solution: imp(FJ, RT, RND, LI, AL, 'util.function.Function') + SUM + `static class BrokenSum extends RecursiveTask<Long> {
    private final int[] data;
    private final int from, to;

    BrokenSum(int[] data, int from, int to) {
        this.data = data;
        this.from = from;
        this.to = to;
    }

    @Override
    protected Long compute() {
        if (to - from <= 100) {
            long sum = 0;
            for (int i = from; i < to; i++) sum += data[i];
            return sum;
        }
        int middle = from + (to - from) / 2;
        BrokenSum left = new BrokenSum(data, from, middle);
        BrokenSum right = new BrokenSum(data, middle + 1, to); // błąd: gubi data[middle]
        left.fork();
        return right.compute() + left.join();
    }
}

static int firstDifference(Function<int[], RecursiveTask<Long>> factory) {
    Random random = new Random(4);
    List<Integer> sizes = new ArrayList<>(List.of(0, 1, 2, 99, 100, 101)); // granice wokół progu
    for (int i = 0; i < 10; i++) sizes.add(random.nextInt(50_000));
    for (int size : sizes) {
        int[] data = random.ints(size, 1, 1000).toArray(); // bez zer, żeby zguba była widoczna
        long expected = 0;
        for (int value : data) expected += value;
        if (ForkJoinPool.commonPool().invoke(factory.apply(data)) != expected) return size;
    }
    return -1;
}

` + main(`System.out.println("dobre: " + firstDifference(data -> new Sum(data, 0, data.length, 100))); // -1
System.out.println("zepsute: " + firstDifference(data -> new BrokenSum(data, 0, data.length))); // 101
// Do 100 elementów nie ma podziału, więc mały test przeszedłby mimo błędu.`, '') },
    30: { prompt: 'Zbadaj 1 mln ocen 1–100: średnia, liczba ocen powyżej 90 i poprawność zakresu. Zrób to jednym przejściem. Dla złej oceny rzuć wyjątek z jej pozycją i sprawdź, co dostanie main.', hint: 'Wyjątek z compute() wraca do wywołującego przez join() i invoke().', solution: imp(FJ, RT, RND) + `record Report(long sum, long count, long above90) {
    Report merge(Report other) {
        return new Report(sum + other.sum, count + other.count, above90 + other.above90);
    }
}

static class Analyze extends RecursiveTask<Report> {
    private final int[] grades;
    private final int from, to;

    Analyze(int[] grades, int from, int to) {
        this.grades = grades;
        this.from = from;
        this.to = to;
    }

    @Override
    protected Report compute() {
        if (to - from <= 10_000) {
            long sum = 0, above90 = 0;
            for (int i = from; i < to; i++) {
                int grade = grades[i];
                if (grade < 1 || grade > 100) throw new IllegalArgumentException("pozycja " + i + ": ocena " + grade);
                sum += grade;
                if (grade > 90) above90++;
            }
            return new Report(sum, to - from, above90);
        }
        int middle = from + (to - from) / 2;
        Analyze left = new Analyze(grades, from, middle);
        Analyze right = new Analyze(grades, middle, to);
        invokeAll(left, right); // przy błędzie zadba też o drugą połowę
        return left.join().merge(right.join());
    }
}

` + main(`int[] grades = new Random(6).ints(1_000_000, 1, 101).toArray();
ForkJoinPool pool = ForkJoinPool.commonPool();
Report report = pool.invoke(new Analyze(grades, 0, grades.length));
System.out.printf("ocen %d, średnia %.1f, powyżej 90: %.0f%%%n", report.count(),
        (double) report.sum() / report.count(), 100.0 * report.above90() / report.count()); // 1000000, 50,5, 10%

grades[765_432] = 250;
try {
    pool.invoke(new Analyze(grades, 0, grades.length));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage().contains("765432") ? "zła ocena na pozycji 765432" : e.getMessage());
}`, '') },
  },
  quiz: {
    1: Q('A', 'Do czego najlepiej pasuje ForkJoinPool?', ['Do dużych obliczeń, które da się dzielić', 'Do czekania na tysiące odpowiedzi z sieci', 'Do uruchamiania zadań co minutę', 'Do pilnowania, by działał tylko jeden wątek'], 'Dzieli pracę na kawałki, liczy je naraz i składa wynik. Do czekania lepsze są wątki wirtualne.'),
    2: Q('D', 'Czym RecursiveTask różni się od RecursiveAction?', ['Działa tylko w puli wspólnej', 'Nie da się go podzielić', 'Może mieć tylko jeden wątek', 'Zwraca wynik'], 'Do sumy użyj Task, a do zmiany tablicy w miejscu Action. Podział piszesz tak samo.'),
    3: Q('A', 'Co robi left.fork()?', ['Oddaje zadanie do puli i idzie dalej', 'Tworzy nowy wątek systemowy tylko dla left', 'Liczy zadanie i dopiero wraca', 'Kopiuje tablicę na dwie części'], 'Kawałek trafia na listę bieżącego wątku. Policzy go on sam albo ktoś, kto go podkradnie.'),
    4: Q('D', 'Co robi left.join()?', ['Uruchamia zadanie drugi raz', 'Łączy dwie tablice', 'Zamyka pulę po zakończeniu pracy', 'Czeka na zadanie i oddaje jego wynik'], 'Czekający wątek zwykle nie stoi, tylko w tym czasie liczy inne kawałki.'),
    5: Q('C', 'Co to jest próg?', ['Największa liczba wątków w puli', 'Czas, po którym zadanie się poddaje', 'Rozmiar, od którego już nie dzielimy', 'Najmniejszy możliwy wynik'], 'Poniżej progu zwykła pętla jest szybsza niż dalsze dzielenie.'),
    6: Q('A', 'Na czym polega podkradanie pracy (work stealing)?', ['Wolny wątek bierze kawałek zajętego', 'Jeden wątek zabiera drugiemu blokadę', 'Pula odbiera wątki innym programom', 'Zadanie zabiera pamięć innemu zadaniu'], 'Dzięki temu nikt nie stoi, choć kawałki trwają różnie długo.'),
    7: Q('D', 'Czym jest ForkJoinPool.commonPool()?', ['Nową pulą przy każdym wywołaniu', 'Pulą z jednym wątkiem dla main', 'Pulą tylko do wątków wirtualnych', 'Jedną pulą wspólną dla całego programu'], 'Korzystają z niej też parallelStream() i supplyAsync(). Kto ją zablokuje, zatrzyma innych.'),
    8: Q('A', 'Czy trzeba zamykać wspólną pulę?', ['Nie, close() nic na niej nie zmienia', 'Tak, inaczej program nie skończy się po main', 'Tak, po każdym zadaniu', 'Nie, bo zamyka się po minucie'], 'Jej wątki są demonami, więc nie trzymają programu. Zamykaj tylko pule, które tworzysz.'),
    9: Q('D', 'Która linia uruchamia obie połowy i czeka na nie?', ['left.join(right);', 'fork(left, right);', 'left.compute(); right.compute();', 'invokeAll(left, right);'], 'Dwa compute() też policzą obie, ale po kolei w jednym wątku.'),
    10: Q('B', 'Gdzie działa parallelStream()?', ['W nowej puli dla każdego strumienia', 'We wspólnej puli i w wątku wywołującym', 'Tylko w wątku main', 'W wątkach wirtualnych'], 'Dlatego dwa duże strumienie równoległe w programie walczą o te same wątki.'),
    11: Q('A', 'Jaka jest dobra kolejność w compute()?', ['left.fork(), right.compute(), left.join()', 'left.fork(), left.join(), right.compute()', 'left.join(), left.fork(), right.compute()', 'left.compute(), right.compute(), left.fork()'], 'Oddaj, policz swoje, odbierz. join() przed right.compute() kazałby stać bezczynnie.'),
    12: Q('A', 'Próg 1 przy 10 mln liczb. Skutek?', ['Miliony zadań i wynik wolniejszy od pętli', 'Najszybszy możliwy wynik', 'Błąd kompilacji', 'Zły wynik sumy'], 'Utworzenie i przekazanie zadania kosztuje dużo więcej niż jedno dodawanie.'),
    13: Q('D', 'Próg równy rozmiarowi tablicy. Co się stanie?', ['Powstaną miliony zadań', 'Zadanie nigdy się nie skończy', 'Wynik będzie zerem', 'Policzy wszystko jeden wątek'], 'Nie ma podziału, więc nie ma też równoległości. Za duży próg jest tak samo zły jak za mały.'),
    14: Q('A', 'Jak dobrać próg?', ['Zmierzyć kilka wartości', 'Zawsze wpisać 1', 'Zawsze wpisać liczbę rdzeni', 'Przepisać rozmiar tablicy'], 'Zacznij tak, by powstało kilka–kilkanaście kawałków na rdzeń, i sprawdź czas.'),
    15: Q('C', 'Czemu warto mieć więcej kawałków niż wątków?', ['Żeby zająć więcej pamięci', 'Bo pula wymaga parzystej liczby', 'Żeby było co podkraść, gdy ktoś skończy wcześniej', 'Żeby każdy wątek liczył to samo'], 'Przy 4 kawałkach na 4 wątki jeden wolny kawałek wstrzymuje cały wynik.'),
    16: Q('D', 'Co wypisze:', ['4', '7', '16', '8'], '1000 dzieli się na 500, 250 i 125. Kawałków po 125 jest 8.', M(COUNT, 'System.out.println(ForkJoinPool.commonPool().invoke(new Count(1000, 125)));')),
    17: Q('D', 'Kawałki dopisują do wspólnego pola long sum. Co jest nie tak?', ['Nic, pula sama to chroni', 'Pole long jest za małe', 'Trzeba użyć int', 'Wyścig: część dodawań przepadnie'], 'Zwracaj wynik z compute() i dodawaj go po join(). Wtedy nic nie jest wspólne.'),
    18: Q('B', 'Dwie połowy zmieniają tę samą tablicę bez blokady. Kiedy to bezpieczne?', ['Nigdy', 'Gdy mają osobne zakresy', 'Gdy tablica jest mała', 'Gdy obie piszą te same miejsca'], 'Każde miejsce zmienia jeden wątek, a join() sprawia, że wynik jest potem widoczny.'),
    19: Q('A', 'Zakresy połówek: [from, middle) i …', ['[middle, to)', '[middle + 1, to)', '[from + 1, to)', '[middle − 1, to)'], 'Koniec pierwszej jest początkiem drugiej. middle + 1 zgubiłoby jeden element przy każdym podziale.'),
    20: Q('B', 'Co wypisze:', ['16', '8', '4', '1'], '100 → 50 → 25 → 12 i 13. Trzy podziały dają 8 kawałków.', M(COUNT, 'System.out.println(ForkJoinPool.commonPool().invoke(new Count(100, 20)));')),
    21: Q('B', 'Kiedy utworzyć własny ForkJoinPool?', ['Do każdego sumowania', 'Gdy długie obliczenie nie może zająć wspólnej puli', 'Gdy tablica ma 10 elementów', 'Gdy program ma jeden rdzeń'], 'Osobna pula chroni resztę programu. Pamiętaj, by ją zamknąć.'),
    22: Q('A', 'Które zadanie łatwo podzielić i złożyć?', ['Szukanie największej liczby', 'Czytanie odpowiedzi jednego użytkownika', 'Kolejne kroki przepisu na ciasto', 'Czekanie na jeden plik'], 'Największa z całości to większa z największych w obu połowach.'),
    23: Q('B', 'Co wypisze:', ['20', '10', '15', '0'], 'Pętla liczy 1 + 2 + 3 + 4 jednym kawałkiem, bo rozmiar mieści się w progu.', M(SUM.trim(), 'int[] data = {1, 2, 3, 4};\nSystem.out.println(ForkJoinPool.commonPool().invoke(new Sum(data, 0, 4, 100)));')),
    24: Q('B', 'Tablica ma 500 liczb. Pętla czy ForkJoinPool?', ['Zawsze pula, bo ma więcej wątków', 'Pętla, skończy przed rozruchem puli', 'Pula z progiem 1', 'Obie naraz'], 'Pętla potrzebuje ułamka mikrosekundy, a samo przekazanie pracy zwykle kilku.'),
    25: Q('A', 'Masz 8 rdzeni. Ile razy najwyżej przyspieszysz obliczenie?', ['Około 8, zwykle mniej', 'Dokładnie 16', 'Tyle, ile jest kawałków', 'Bez ograniczeń'], 'Zostaje koszt podziału i składania oraz części, których nie da się liczyć naraz.'),
    26: Q('A', 'Zadanie w połowie jest nie do podzielenia. Największe przyspieszenie na nieskończenie wielu rdzeniach?', ['2 razy', '10 razy', 'Tyle, ile rdzeni', 'Nieskończone'], 'Druga połowa skurczy się prawie do zera, ale pierwsza trwa tyle co zawsze. To prawo Amdahla.'),
    27: Q('B', 'W kawałkach we wspólnej puli pobierasz strony z sieci. Problem?', ['Strony będą pobrane dwa razy', 'Wątki czekają, a inne strumienie stoją', 'Pula nie zna adresów', 'Żaden, tak się to robi'], 'Pula ma tyle wątków, ile rdzeni. Do czekania użyj wątków wirtualnych.'),
    28: Q('B', 'Co wypisze:', ['[1, 2, 3, 4]', '[2, 4, 6, 8]', '[2, 4, 3, 4]', '[1, 4, 9, 16]'], 'Każda połowa podwaja swoje dwa miejsca, a invokeAll() czeka na obie.', M('static class Doubler extends RecursiveAction {\n    final int[] data;\n    final int from, to;\n\n    Doubler(int[] data, int from, int to) {\n        this.data = data;\n        this.from = from;\n        this.to = to;\n    }\n\n    protected void compute() {\n        if (to - from <= 2) {\n            for (int i = from; i < to; i++) data[i] *= 2;\n            return;\n        }\n        int middle = (from + to) / 2;\n        invokeAll(new Doubler(data, from, middle), new Doubler(data, middle, to));\n    }\n}', 'int[] data = {1, 2, 3, 4};\nForkJoinPool.commonPool().invoke(new Doubler(data, 0, 4));\nSystem.out.println(Arrays.toString(data));')),
    29: Q('D', 'Sortujesz 5 mln liczb i chcesz użyć wszystkich rdzeni. Najprościej?', ['Napisać własny RecursiveAction', 'Uruchomić Arrays.sort() w 8 wątkach naraz', 'Podzielić plik na 8 części', 'Arrays.parallelSort(data)'], 'Gotowa metoda ma dobrany próg i jest sprawdzona. Osiem sort() na jednej tablicy popsułoby dane.'),
    30: Q('B', 'Kawałek rzucił IllegalArgumentException. Co zobaczy kod, który wywołał invoke()?', ['Wynik null', 'Ten sam rodzaj wyjątku', 'Nic, wyjątek ginie w puli', 'Zawsze TimeoutException'], 'join() i invoke() przekazują wyjątek wyżej. get() opakowałoby go w ExecutionException.'),
    31: Q('D', 'left.fork() bez left.join(). Co może się stać?', ['Program się nie skompiluje', 'left policzy się dwa razy', 'join() wykona się sam', 'Wynik będzie niepełny, a błąd z left zginie'], 'Nikt nie poczeka na tę połowę ani nie odbierze jej wyjątku.'),
    32: Q('D', 'Wątek bierze kawałek ze swojej listy. Który?', ['Największy z całej puli', 'Losowy', 'Najstarszy', 'Ostatnio dodany'], 'Ostatni kawałek jest mały, a jego dane są jeszcze w pamięci podręcznej procesora.'),
    33: Q('D', 'Wątek podkrada kawałek innemu. Z której strony listy?', ['Tej samej co właściciel', 'Ze środka', 'Zawsze całą listę', 'Z przeciwnej, od najstarszych'], 'Rzadziej wchodzą sobie w drogę, a najstarszy kawałek zwykle jest duży i starczy na dłużej.'),
    34: Q('C', 'Ile wątków ma domyślnie wspólna pula na 8 rdzeniach?', ['8 razy tyle, ile zadań', '1', '7', '64'], 'Ósmym jest wątek, który zleca pracę, bo sam też liczy.'),
    35: Q('C', 'Co wypisze:', ['7', '3', '9', '0'], 'Największa z lewej połowy to 7, z prawej 9. Wygrywa większa.', M('static class Max extends RecursiveTask<Integer> {\n    final int[] data;\n    final int from, to;\n\n    Max(int[] data, int from, int to) {\n        this.data = data;\n        this.from = from;\n        this.to = to;\n    }\n\n    protected Integer compute() {\n        if (to - from == 1) return data[from];\n        int middle = (from + to) / 2;\n        Max left = new Max(data, from, middle), right = new Max(data, middle, to);\n        left.fork();\n        return Math.max(right.compute(), left.join());\n    }\n}', 'int[] data = {3, 7, 9, 0};\nSystem.out.println(ForkJoinPool.commonPool().invoke(new Max(data, 0, 4)));')),
    36: Q('D', 'Składasz średnie z dwóch nierównych kawałków jako (a + b) / 2. Co wyjdzie?', ['Zawsze dobra średnia', 'Średnia razy dwa', 'Wyjątek', 'Zwykle zły wynik'], 'Mniejszy kawałek dostałby za dużą wagę. Zwracaj sumę i liczbę, a dziel dopiero na końcu.'),
    37: Q('B', 'Którego działania nie wolno składać równolegle z reduce()?', ['Dodawania', 'Odejmowania', 'Wybierania większej', 'Mnożenia'], '(1 − 2) − 3 to nie to samo co 1 − (2 − 3), a podział na kawałki przestawia nawiasy.'),
    38: Q('C', 'Dodajesz równolegle liczby double i ostatnia cyfra czasem się różni. Czemu?', ['Wątki gubią liczby', 'Pula ma błąd', 'Inna kolejność dodawania to inne zaokrąglenia', 'double nie działa w wątkach'], 'Do pieniędzy użyj liczb całkowitych (grosze) albo BigDecimal.'),
    39: Q('D', 'Lista wyników ma zachować kolejność danych. Jak łączyć połówki?', ['Prawa, potem lewa', 'W kolejności zakończenia', 'Wspólna lista dla obu', 'Lewa, potem prawa'], 'Prawa może skończyć się wcześniej, ale o kolejności decyduje składanie, a nie czas.'),
    40: Q('B', 'Co wypisze:', ['2', '1', '0', '3'], 'Skończone zadanie pamięta wynik i drugi raz nie liczy. Do nowego liczenia utwórz nowy obiekt.', M('static final AtomicInteger RUNS = new AtomicInteger();\n\nstatic class Answer extends RecursiveTask<Integer> {\n    protected Integer compute() {\n        RUNS.incrementAndGet();\n        return 42;\n    }\n}', 'Answer task = new Answer();\nForkJoinPool.commonPool().invoke(task);\nForkJoinPool.commonPool().invoke(task);\nSystem.out.println(RUNS.get());')),
    41: Q('C', 'work.get(50, MILLISECONDS) rzuca TimeoutException. Co z zadaniem?', ['Zostało zatrzymane', 'Zwróciło null', 'Liczy dalej', 'Wraca na początek kolejki'], 'Limit dotyczy tylko Twojego czekania. Zadanie trzeba jeszcze poprosić o koniec.'),
    42: Q('B', 'Czy task.cancel(true) przerwie trwające compute()?', ['Tak, natychmiast', 'Nie, trzeba własnej flagi sprawdzanej w pętli', 'Tak, po skończeniu tablicy', 'Nie, i rzuci wyjątek kompilacji'], 'Dla RecursiveTask anulowanie pomija tylko zadania, które jeszcze nie ruszyły.'),
    43: Q('D', 'Co jest potrzebne, żeby try zamknęło własną pulę?', ['Blok catch', 'Metoda main', 'Nic, pula zamyka się sama', 'try (ForkJoinPool pool = new ForkJoinPool(4))'], 'close() poczeka na zlecone zadania. Dzieje się tak od Javy 19.'),
    44: Q('D', 'Dzielisz listę LinkedList na połowy przez subList(). Co jest wolne?', ['Dodawanie wyników', 'Tworzenie puli', 'join()', 'Dojście do środka listy'], 'Trzeba przejść element po elemencie. Tablica i ArrayList dają się dzielić od razu.'),
    45: Q('B', 'Kiedy parallel() w strumieniu zwykle nie pomaga?', ['Przy 10 mln liczb i trudnych obliczeniach', 'Przy krótkiej liście i prostym działaniu', 'Przy tablicy int[]', 'Przy ośmiu rdzeniach'], 'Zysk pojawia się, gdy praca razem trwa co najmniej ułamek milisekundy, a dane łatwo podzielić.'),
    46: Q('A', 'Co wypisze:', ['500500 true', '500500 false', '0 true', 'wyjątek'], 'Dodawanie można składać w dowolnych nawiasach, więc oba sposoby dają to samo.', M('', 'int sum = 0;\nfor (int i = 1; i <= 1000; i++) sum += i;\nint parallel = java.util.stream.IntStream.rangeClosed(1, 1000).parallel().sum();\nSystem.out.println(sum + " " + (sum == parallel));')),
    47: Q('C', 'list.parallelStream().forEach(x -> result.add(x)) z ArrayList. Co grozi?', ['Nic, strumień to chroni', 'Tylko wolniejsze działanie', 'Zgubione elementy albo wyjątek', 'Elementy podwoją się'], 'Kilka wątków dopisuje do jednej listy. Użyj toList() na końcu strumienia.'),
    48: Q('C', 'Zwykłe forEach() po parallelStream(). W jakiej kolejności?', ['Zawsze jak na liście', 'Zawsze odwrotnej', 'Dowolnej', 'Alfabetycznej'], 'Gdy kolejność jest ważna, użyj forEachOrdered() albo zbierz wynik przez toList().'),
    49: Q('B', 'Czemu połowę liczysz sam przez compute(), a nie dajesz fork() obu?', ['Dwa fork() są zabronione', 'Bieżący wątek nie traci czasu', 'compute() jest dokładniejsze', 'Tak oszczędza się prąd'], 'Dwa fork() też dadzą dobry wynik, tylko dochodzi zbędne odkładanie na listę.'),
    50: Q('D', 'Bezczynny wątek w join() czeka na kawałek, który liczy ktoś inny. Co robi pula?', ['Kończy program', 'Usuwa ten kawałek', 'Liczy go drugi raz', 'Szuka mu innej pracy albo dokłada wątek'], 'Dzięki temu czekanie na podzadania nie blokuje puli, jak bywa w newFixedThreadPool.'),
    51: Q('A', 'Zadania w newFixedThreadPool(2) czekają na swoje podzadania w tej samej puli. Co grozi?', ['Zakleszczenie: wątki czekają na siebie', 'Nic, pula doda wątki', 'Podzadania wykonają się dwa razy', 'Pula zamieni się w ForkJoinPool'], 'Oba wątki stoją w get(), a podzadania leżą w kolejce. Tu właśnie wygrywa ForkJoinPool.'),
    52: Q('D', 'Co jest typowym błędem w progu 100 i tablicy 1000 testowanej tylko na 50 liczbach?', ['Test trwa za długo', 'Próg jest za duży', 'Suma się przepełni', 'Test ani razu nie dzieli'], 'Sprawdź rozmiary tuż poniżej i powyżej progu oraz pustą tablicę.'),
    53: Q('A', 'Który wzór na środek jest bezpieczny dla ogromnych indeksów?', ['from + (to - from) / 2', '(from + to) / 2', 'to / 2', 'from * 2'], 'from + to może przekroczyć zakres int i dać liczbę ujemną.'),
    54: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Obie połówki są posortowane, ale 5 stoi przed 2, a to właśnie jest granica.', M('static boolean sorted(int[] data, int from, int to) {\n    if (to - from <= 1) return true;\n    int middle = (from + to) / 2;\n    return data[middle - 1] <= data[middle] && sorted(data, from, middle) && sorted(data, middle, to);\n}', 'System.out.println(sorted(new int[]{1, 5, 2, 6}, 0, 4));')),
    55: Q('C', 'Obliczenie na serwerze www zajmuje parallelStream() na 10 s. Kto ucierpi?', ['Nikt, każde żądanie ma swoją pulę', 'Tylko baza danych', 'Inne żądania ze strumieniami równoległymi', 'Tylko użytkownicy z telefonem'], 'Wspólna pula jest jedna. Długie obliczenia daj osobnej puli.'),
    56: Q('B', 'Serwer obsługuje 200 żądań naraz na 8 rdzeniach. Czy parallel() w każdym pomoże?', ['Tak, 200 razy', 'Raczej nie, rdzenie są już zajęte', 'Tak, bo wątków jest więcej', 'Nie, bo strumienie są zabronione'], 'Równoległość pomaga, gdy są wolne rdzenie. Tu dojdzie tylko koszt podziału.'),
    57: Q('A', 'Co zwraca invokeAll(left, right)?', ['Nic, wyniki bierzesz przez join()', 'Sumę obu wyników', 'Pierwszy gotowy wynik', 'Listę wątków'], 'Po invokeAll() oba zadania są gotowe, więc join() od razu odda wynik.'),
    58: Q('C', 'Kod w kawałku ma synchronized na wspólnym obiekcie przez cały czas liczenia. Skutek?', ['Będzie szybciej', 'Wynik będzie zły', 'Kawałki liczą się po kolei', 'Pula się zamknie'], 'Wątków jest wiele, ale pracuje jeden. Kawałek powinien mieć własne dane.'),
    59: Q('B', 'Który opis pasuje do kosztu równoległości?', ['Nie ma żadnego', 'Tworzenie zadań, przekazywanie i składanie wyników', 'Tylko prąd', 'Tylko większy plik programu'], 'Dlatego kawałek musi zawierać dość pracy, żeby ten koszt się zwrócił.'),
    60: Q('A', 'Co wypisze:', ['ForkJoinPool', 'main', 'pool', 'Thread'], 'Własna pula nazywa wątki ForkJoinPool-1-worker-1. main tylko czeka na wynik.', M('', 'try (ForkJoinPool pool = new ForkJoinPool(2)) {\n    String name = pool.submit(() -> Thread.currentThread().getName()).get();\n    System.out.println(name.split("-")[0]);\n}')),
    61: Q('D', 'Pętla pracuje 80 ms, wersja na 8 rdzeniach 20 ms. Jakie jest przyspieszenie?', ['8 razy', '60 razy', '2 razy', '4 razy'], '80 / 20 = 4. To zwykły wynik: część czasu zajmuje pamięć, podział i składanie.'),
    62: Q('B', 'Suma ogromnej tablicy na 8 rdzeniach przyspiesza tylko 3 razy. Częsta przyczyna?', ['Za mało kawałków danych na dysku', 'Pamięć nie nadąża dostarczać liczb', 'Procesor nie umie dodawać', 'Strumień jest za krótki'], 'Dodawanie jest tak szybkie, że wąskim gardłem staje się odczyt z RAM.'),
    63: Q('A', 'Które zadanie zyska najwięcej na podziale?', ['Trudne obliczenie na każdym z miliona elementów', 'Dodanie 100 liczb', 'Odczyt jednej linii pliku', 'Wypisanie tekstu na ekran'], 'Dużo liczenia i mało przesyłania danych to najlepszy przypadek.'),
    64: Q('C', 'Czym pracują wątki wirtualne pod spodem?', ['Osobnym procesem', 'Jednym wątkiem main', 'Pulą typu ForkJoinPool', 'Kartą graficzną'], 'To osobna pula, a nie wspólna. Rozdziela ona wątki wirtualne między rdzenie.'),
    65: Q('C', 'Co wypisze:', ['3', '5', '25', '12'], 'Kawałki oddają sumę i liczbę: 30 + 95 = 125, 2 + 3 = 5, a 125 / 5 = 25.', M('record Part(int sum, int count) {\n    Part merge(Part other) {\n        return new Part(sum + other.sum, count + other.count);\n    }\n}', 'Part all = new Part(30, 2).merge(new Part(95, 3));\nSystem.out.println(all.sum() / all.count());')),
    66: Q('D', 'Pusty kawałek przy szukaniu największej liczby. Co zwrócić?', ['0', '−1', 'Rozmiar tablicy', 'Integer.MIN_VALUE'], 'Zero wygrałoby z samymi ujemnymi. MIN_VALUE przegra z każdą prawdziwą liczbą.'),
    67: Q('B', 'Pusty kawałek przy iloczynie. Co zwrócić?', ['0', '1', '−1', 'null'], 'Mnożenie przez 1 niczego nie zmienia, a zero wyzerowałoby cały wynik.'),
    68: Q('D', 'Dane i wynik są małe, ale każdy element liczy się 100 ms. Jaki próg?', ['Milion', 'Tyle, ile elementów', 'Tysiąc', 'Nawet 1'], 'O progu decyduje ilość pracy w kawałku, a nie sama liczba elementów.'),
    69: Q('D', 'Czy dwa uruchomienia podzielą pracę między wątki tak samo?', ['Tak, zawsze', 'Tak, jeśli próg jest stały', 'Tak, na jednym komputerze', 'Nie, podkradanie zależy od chwili'], 'Kawałki będą te same, ale policzą je inne wątki. Wynik nie może od tego zależeć.'),
    70: Q('B', 'Co wypisze:', ['3', '6', '4', '10'], 'supplyAsync() też korzysta ze wspólnej puli, a join() odbiera oba wyniki.', M('', 'CompletableFuture<Integer> left = CompletableFuture.supplyAsync(() -> 1 + 2);\nint right = 3;\nSystem.out.println(left.join() + right);')),
    71: Q('C', 'Zadanie zwraca kawałek jako nową tablicę i kopiuje ją przy każdym składaniu. Co się psuje?', ['Kolejność', 'Poprawność', 'Czas i pamięć', 'Nic'], 'Lepiej pisać od razu w miejsce docelowe, każdy kawałek w swoim zakresie.'),
    72: Q('C', 'Czy fork() zawsze oznacza pracę w innym wątku?', ['Tak, zawsze w nowym', 'Tak, w wątku main', 'Nie, kawałek może policzyć ten sam wątek', 'Nie, nigdy'], 'Jeśli nikt go nie podkradnie, właściciel weźmie go w join(). To tanie i normalne.'),
    73: Q('B', 'Obraz 1000 × 1000. Jak go wygodnie dzielić?', ['Po jednym pikselu', 'Po grupach wierszy', 'Po kolorach w losowej kolejności', 'Nie da się go podzielić'], 'Każdy wiersz to osobna tablica, więc kawałki nie wchodzą sobie w drogę.'),
    74: Q('A', 'Nowa wartość piksela zależy od sąsiadów. Jak uniknąć błędów przy podziale?', ['Czytać ze starego obrazu, pisać do nowego', 'Pisać od razu w tym samym obrazie', 'Dodać więcej wątków', 'Zmniejszyć próg do 1'], 'W jednym obrazie sąsiad mógłby być już zmieniony, i to zależnie od szczęścia.'),
    75: Q('A', 'Liczysz słowa w kawałkach. Co zwraca kawałek?', ['Własną mapę słowo → liczba', 'Liczbę wątków', 'Wspólną mapę, do której wszyscy piszą', 'Najdłuższe słowo'], 'Mapa jednego właściciela nie potrzebuje blokad. Potem scalasz mapy przez merge().'),
    76: Q('C', 'Co wypisze:', ['{a=1, b=1}', '{a=2, b=1}', '{a=3, b=1}', '{a=1}'], 'merge() dodaje 2 do istniejącego 1, a brakujące b po prostu wstawia.', M('', 'Map<String, Integer> left = new TreeMap<>(Map.of("a", 1));\nMap<String, Integer> right = Map.of("a", 2, "b", 1);\nright.forEach((word, count) -> left.merge(word, count, Integer::sum));\nSystem.out.println(left);')),
    77: Q('C', 'Suma kwadratów 1..100 000 liczona jako x * x na int daje zły wynik. Czy to wina wątków?', ['Tak, wyścig', 'Tak, za mały próg', 'Nie, int się przepełnia', 'Nie, wynik jest dobry'], '100 000² to 10 miliardów, a int kończy się na około 2,1 miliarda. Użyj (long) x * x.'),
    78: Q('C', 'Jak najlepiej sprawdzić poprawność zadania równoległego?', ['Uruchomić je raz', 'Zmierzyć czas', 'Porównać z pętlą dla wielu rozmiarów', 'Policzyć wątki'], 'Dobierz rozmiary wokół progu, pustą tablicę i losowe dane.'),
    79: Q('A', 'Zadanie używa ThreadLocal z numerem żądania. Co zobaczą kawałki w puli?', ['Zwykle null albo cudzą wartość', 'Zawsze właściwy numer', 'Numer zwiększony o 1', 'Wyjątek kompilacji'], 'Kawałki liczą inne wątki. Potrzebne dane przekaż przez konstruktor.'),
    80: Q('D', 'Wątki w puli dzielą się po równo: 4 wątki, 4 kawałki, jeden trwa 10 razy dłużej. Co poprawić?', ['Usunąć join()', 'Zmniejszyć pulę do 2', 'Uruchomić wszystko dwa razy', 'Podzielić na mniejsze kawałki'], 'Długi kawałek rozpadnie się na części, które pomogą policzyć wolne wątki.'),
    81: Q('C', 'Co wypisze:', ['120', '15', '24', '10'], '1 · 2 · 3 · 4 = 24. Druga połowa zaczyna się od middle + 1, bo middle należy do pierwszej.', M('static class Product extends RecursiveTask<Integer> {\n    final int from, to; // obie granice włącznie\n\n    Product(int from, int to) {\n        this.from = from;\n        this.to = to;\n    }\n\n    protected Integer compute() {\n        if (from == to) return from;\n        int middle = (from + to) / 2;\n        Product left = new Product(from, middle), right = new Product(middle + 1, to);\n        left.fork();\n        return right.compute() * left.join();\n    }\n}', 'System.out.println(ForkJoinPool.commonPool().invoke(new Product(1, 4)));')),
    82: Q('C', 'W kontenerze z limitem 1 procesora parallelStream() nie przyspiesza. Czemu?', ['Kontener blokuje strumienie', 'Brakuje pliku konfiguracji', 'Nie ma drugiego rdzenia do pracy', 'Próg jest równy 1'], 'Java widzi limit kontenera i tworzy małą pulę. Na laptopie z 8 rdzeniami wynik będzie inny.'),
    83: Q('A', 'pool.invoke(task) a pool.submit(task): czym się różnią?', ['invoke() czeka na wynik, submit() od razu wraca', 'submit() działa tylko raz', 'invoke() nie zwraca wyniku', 'submit() czeka dłużej'], 'Po submit() wynik odbierzesz później przez join() lub get().'),
    84: Q('C', 'Ciąg Fibonacciego liczony rekurencyjnie z fork() bez progu. Skutek?', ['Bardzo szybki wynik', 'Zły wynik', 'Lawina drobnych zadań', 'Błąd kompilacji'], 'Małe wywołania licz zwykłą metodą. A najlepiej użyj pętli, która liczy każdą wartość raz.'),
    85: Q('B', 'Szukasz jednego elementu i lewy kawałek już go znalazł. Jak oszczędzić pracę?', ['Zamknąć program', 'Ustawić wspólną flagę volatile sprawdzaną w pętli', 'Usunąć prawą tablicę', 'Wywołać fork() ponownie'], 'Strumienie robią to same w anyMatch() i findAny().'),
    86: Q('C', 'Czym findAny() różni się od findFirst() w strumieniu równoległym?', ['Niczym', 'findAny() szuka wszystkich', 'findAny() może oddać dowolny pasujący i bywa szybszy', 'findFirst() działa tylko na liczbach'], 'findFirst() musi się upewnić, że nic pasującego nie stoi wcześniej.'),
    87: Q('A', 'Co wypisze:', ['wyjątek zły', 'null', 'wyjątek null', '0'], 'Wyjątek z kawałka wraca do wywołującego z tym samym rodzajem i treścią.', M('static class Bad extends RecursiveTask<Integer> {\n    protected Integer compute() {\n        throw new IllegalArgumentException("zły");\n    }\n}', 'try {\n    System.out.println(ForkJoinPool.commonPool().invoke(new Bad()));\n} catch (IllegalArgumentException e) {\n    System.out.println("wyjątek " + e.getMessage());\n}')),
    88: Q('C', 'Który krok w sortowaniu przez scalanie musi poczekać na obie połowy?', ['Podział', 'Wybór progu', 'Scalanie', 'Utworzenie puli'], 'Scalać można tylko posortowane części. Dlatego stoi ono po invokeAll().'),
    89: Q('A', 'Pierwszy pomiar wersji równoległej jest dużo gorszy od następnych. Czemu?', ['Java dopiero się rozgrzewa i tworzy wątki', 'Pierwsza tablica jest większa', 'Procesor śpi godzinę', 'Pętla liczy dwa razy'], 'Mierz po kilku próbach, a do poważnych porównań użyj JMH.'),
    90: Q('B', 'Ustawiasz własną pulę na 64 wątki przy 8 rdzeniach i samych obliczeniach. Co zyskasz?', ['Osiem razy szybszy wynik', 'Nic, rdzeni nie przybędzie', 'Mniejsze zużycie pamięci', 'Dokładniejszy wynik'], 'Wątki będą się wymieniać na tych samych rdzeniach, a to też kosztuje.'),
    91: Q('D', 'Jakie dane dzielą się najgorzej?', ['Tablica int[]', 'ArrayList', 'Zakres liczb', 'Linie czytane z sieci'], 'Nie znasz ich liczby i nie możesz zacząć od środka.'),
    92: Q('C', 'Czemu tablica int[] liczy się szybciej niż List<Integer>?', ['Lista jest zawsze pusta', 'int[] ma więcej elementów', 'Liczby leżą obok siebie w pamięci', 'List nie działa w puli'], 'W liście są odnośniki do osobnych obiektów, a do każdego trzeba sięgnąć.'),
    93: Q('B', 'Co wypisze:', ['[4, 2]', '[2, 4]', '[1, 2, 3, 4]', '[]'], 'toList() zachowuje kolejność danych, nawet gdy kawałki kończą się w innej.', M('', 'System.out.println(List.of(1, 2, 3, 4).parallelStream().filter(x -> x % 2 == 0).toList());')),
    94: Q('A', 'Kawałki sąsiednich zakresów ciągle zapisują do jednej małej tablicy wyników. Co może spowalniać?', ['Rdzenie wymieniają się tym samym fragmentem pamięci', 'Tablica sama się powiększa', 'Pula zmniejsza próg', 'Wyniki się mieszają'], 'To fałszywe współdzielenie. Sumuj w zmiennej lokalnej, a do tablicy zapisz raz na końcu.'),
    95: Q('D', 'Raport dzienny z 20 mln wierszy liczysz godzinę. Od czego zacząć?', ['Od 500 wątków', 'Od progu równego 1', 'Od nowego komputera', 'Od pomiaru, co zajmuje czas'], 'Często winny jest odczyt z bazy. Podział obliczeń nic wtedy nie zmieni.'),
    96: Q('A', 'Recenzja: „parallelStream() z zapytaniem do bazy dla każdego elementu”. Co odpowiesz?', ['Zapytaj raz o wszystkie elementy', 'Świetnie, będzie szybko', 'Dodaj drugi parallel()', 'Zmień listę na zbiór'], 'Jedno zapytanie zastąpi tysiące, a wspólna pula nie będzie czekać na bazę.'),
    97: Q('B', 'Czemu nie warto zmieniać rozmiaru wspólnej puli dla jednego zadania?', ['Bo nie ma ona rozmiaru', 'Bo ustawienie dotyczy całego programu', 'Bo wymaga zmiany procesora', 'Bo pula wtedy znika'], 'Dla jednego zadania utwórz własny ForkJoinPool o potrzebnym rozmiarze.'),
    98: Q('C', 'Trzy statystyki tej samej tablicy: trzy zadania czy jedno?', ['Trzy, zawsze szybciej', 'Żadne, trzeba bazy', 'Jedno, które zwraca rekord z trzema wartościami', 'Trzy, ale po kolei'], 'Jedno przejście przez dane zamiast trzech. Kawałki łączysz metodą merge().'),
    99: Q('D', 'Które stwierdzenie o ForkJoinPool jest prawdziwe?', ['Zawsze przyspiesza program', 'Zastępuje blokady', 'Działa tylko z tablicami', 'Pomaga, gdy pracy jest dużo i da się ją dzielić'], 'Przy małych danych albo czekaniu na sieć tylko przeszkadza.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Im mniejsze kawałki, tym szybciej', 'Każdą pętlę warto zrównoleglić', 'Oddaj połowę, policz swoją, odbierz wynik i zmierz czas', 'join() zawsze przed compute()'], 'A zanim napiszesz własną klasę, sprawdź parallelSort() i parallel().'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [9, 11, 49], svg: ['warstwy', { title: 'Dwie połowy po 100 ms',
      alt: 'fork, compute, join: 100 ms. fork, join, compute: 200 ms. compute, compute: 200 ms.',
      rows: [{ name: 'fork, compute, join', desc: 'obie połowy liczą się naraz', tag: '100 ms', tone: 'ok' }, { name: 'fork, join, compute', desc: 'najpierw czekam, potem liczę swoją', tag: '200 ms', tone: 'no' }, { name: 'compute, compute', desc: 'jeden wątek liczy obie po kolei', tag: '200 ms', tone: 'no' }], note: 'Wszystkie dają dobry wynik, więc błąd widać dopiero w czasie.' }] },
    { plik: 'q-prog', pytania: [5, 12, 13, 14], svg: ['warstwy', { title: '10 mln liczb, różne progi',
      alt: 'Próg 1: 10 mln zadań, wolno. Próg 100 000: 128 zadań, dobrze. Próg 10 mln: jedno zadanie, jeden wątek.',
      rows: [{ name: 'próg 1', desc: 'więcej podawania niż liczenia', tag: '10 mln zadań', tone: 'no' }, { name: 'próg 100 000', desc: 'po kilkanaście kawałków na rdzeń', tag: '128 zadań', tone: 'ok' }, { name: 'próg 10 mln', desc: 'pracuje jeden wątek, reszta stoi', tag: '1 zadanie', tone: 'no' }], note: 'Najlepszy próg jest pośrodku. Znajdziesz go pomiarem.' }] },
    { plik: 'q-kradziez', pytania: [6, 32, 33, 80], svg: ['przeplyw', { title: 'Lista kawałków jednego wątku',
      alt: 'Złodziej bierze najstarszy, największy kawałek, właściciel bierze najnowszy, najmniejszy.',
      steps: [{ code: 'inny wątek', lines: ['podkrada', 'od tej strony'], tone: 'host' }, { code: '500 liczb', lines: ['najstarszy', 'i największy'], tone: 'net' }, { code: '250 liczb', lines: ['dodany', 'później'], tone: 'net' }, { code: '125 liczb', lines: ['najnowszy', 'i najmniejszy'], tone: 'net' }, { code: 'właściciel', lines: ['bierze', 'od tej strony'], tone: 'ok' }],
      note: 'Pracują z dwóch końców, więc rzadko wchodzą sobie w drogę.' }] },
    { plik: 'q-granice', pytania: [19, 52, 81], svg: ['warstwy', { title: 'Tablica 0..9, podział w miejscu 5',
      alt: 'Od 5: wszystkie 10 elementów. Od middle plus 1: zgubiony element 5.',
      rows: [{ name: '[0, 5) i [5, 10)', desc: 'miejsca 0–4 oraz 5–9', tag: 'komplet', tone: 'ok' }, { name: '[0, 5) i [6, 10)', desc: 'miejsca 0–4 oraz 6–9', tag: 'brak nr 5', tone: 'no' }, { name: '1..5 i 6..10', desc: 'gdy obie granice należą do zakresu', tag: 'komplet', tone: 'net' }], note: 'Ustal, czy koniec należy do zakresu, i trzymaj się tego wszędzie.' }] },
    { plik: 'q-wybor', pytania: [1, 24, 27, 55, 95], svg: ['warstwy', { title: 'Czym to policzyć?',
      alt: 'Mało danych: pętla. Dużo obliczeń: parallel lub ForkJoinPool. Długo na serwerze: własna pula. Sieć: wątki wirtualne.',
      rows: [{ name: 'mało danych', desc: 'skończy, zanim pula ruszy', tag: 'zwykła pętla', tone: 'net' }, { name: 'dużo obliczeń', desc: 'dane łatwo podzielić', tag: 'parallel()', tone: 'ok' }, { name: 'bardzo długo', desc: 'nie zajmuj wspólnej puli innym', tag: 'własna pula', tone: 'vio' }, { name: 'sieć, baza, pliki', desc: 'wątki głównie czekają', tag: 'wirtualne', tone: 'host' }], note: 'Najpierw zmierz, gdzie ucieka czas.' }] },
  ],
};
