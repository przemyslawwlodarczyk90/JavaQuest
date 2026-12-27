// 10/09 Wiele do wielu: tabela posrednia, klucz zlozony, odczyt w obie strony, wszystkie z listy, synchronizacja roznic, limit miejsc, dane na powiazaniu
const { M, J, tab, Q, QUERY, dao } = require('./_10_wspolne.cjs');
const SQL = "CREATE TABLE studenci (id INT PRIMARY KEY, imie VARCHAR(10)); CREATE TABLE kursy (id INT PRIMARY KEY, tytul VARCHAR(10)); CREATE TABLE zapisy (student INT REFERENCES studenci(id), kurs INT REFERENCES kursy(id), PRIMARY KEY (student, kurs)); INSERT INTO studenci VALUES (1, 'Anna'), (2, 'Olek'), (3, 'Ewa'); INSERT INTO kursy VALUES (10, 'Java'), (20, 'SQL'), (30, 'Git'); INSERT INTO zapisy VALUES (1, 10), (1, 20), (2, 10);";
const ENROLL = `boolean enroll(int student, int course) { // false: już był zapisany
    try {
        return run(connection, "INSERT INTO zapisy (student, kurs) VALUES (?, ?)", student, course) == 1;
    } catch (DataException e) {
        if (((SQLException) e.getCause()).getSQLState().equals("23505")) return false;
        throw e;
    }
}`;
const UNENROLL = `boolean unenroll(int student, int course) {
    return run(connection, "DELETE FROM zapisy WHERE student = ? AND kurs = ?", student, course) == 1;
}`;
const COURSES = `List<String> findCourses(int student) {
    return query(connection, "SELECT k.tytul FROM zapisy z JOIN kursy k ON k.id = z.kurs WHERE z.student = ? ORDER BY k.tytul", row -> row.getString(1), student);
}`;
const STUDENTS = `List<String> findStudents(int course) {
    return query(connection, "SELECT s.imie FROM zapisy z JOIN studenci s ON s.id = z.student WHERE z.kurs = ? ORDER BY s.imie", row -> row.getString(1), course);
}`;
const ED = (...m) => QUERY + dao('EnrollmentDao', m.join('\n\n'));
const NEW = 'EnrollmentDao enrollments = new EnrollmentDao(connection);\n';
const STATE = e => `((SQLException) ${e}.getCause()).getSQLState()`;
const ST = tab('studenci', 'id INT, imie VARCHAR(10)', [[1, 'Anna'], [2, 'Olek'], [3, 'Ewa']]);
const KU = tab('kursy', 'id INT, tytul VARCHAR(10)', [[10, 'Java'], [20, 'SQL'], [30, 'Git']]);
const ZA = tab('zapisy', 'student INT, kurs INT, PRIMARY KEY (student, kurs)', [[1, 10], [1, 20], [2, 10]]);
const LST = sql => `ResultSet row = connection.createStatement().executeQuery("${sql}");
List<Object> result = new ArrayList<>();
while (row.next()) result.add(row.getObject(1));
System.out.println(result);`;
const TX = `static <T> T inTransaction(Connection connection, Supplier<T> work) throws SQLException {
    connection.setAutoCommit(false);
    try {
        T result = work.get();
        connection.commit();
        return result;
    } catch (RuntimeException e) {
        connection.rollback();
        throw e;
    } finally {
        connection.setAutoCommit(true);
    }
}

`;
const SUP = ['java.util.function.Supplier'], SET = ['java.util.Set', 'java.util.HashSet'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Student chodzi na wiele kursów, a kurs ma wielu studentów. Dwie tabele tego nie pomieszczą, potrzebna jest trzecia. Nauczysz się ją zapisywać, czytać z obu stron i pilnować, żeby nikt nie zapisał się dwa razy.' },
    { naglowek: 'Relacja wiele-do-wielu (many-to-many)', nowyNaglowek: 'Tabela pośrednia', tekst: 'Klucz obcy w tabeli studentów dałby tylko jeden kurs na osobę. Dlatego powstaje tabela `zapisy`. Każdy jej wiersz to jedna para: ten student, ten kurs.\n\nZ jednej relacji „wiele do wielu” robią się dwie „jeden do wielu”.' },
    { naglowek: 'Tabela pośrednia jak lista zapisów na zajęcia', nowyNaglowek: 'Jak zeszyt z zapisami', tekst: 'Na recepcji leży zeszyt. Każda linia to imię i zajęcia. Anna ma dwie linie, joga ma pięć. Wykreślenie linii nie usuwa ani Anny, ani jogi: kończy się tylko ten jeden zapis.' },
    { naglowek: 'Trzy tabele, jedna relacja', nowyNaglowek: 'Trzy tabele', tekst: 'Środkowa tabela trzyma same numery:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Kto chodzi na co?', arrow: false,
      alt: 'Tabela zapisy łączy Annę z Javą i SQL, a Olka z Javą. Ewa i Git nie mają żadnego wiersza w zapisach.',
      tables: [{ name: 'studenci', cols: ['id', 'imie'], rows: [['1', 'Anna'], ['2', 'Olek'], ['3', 'Ewa']] }, { name: 'zapisy', cols: ['student', 'kurs'], rows: [['1', '10'], ['1', '20'], ['2', '10']], tone: 'ok', cell: { '0,0': 'ok', '0,1': 'ok', '1,0': 'ok', '1,1': 'ok', '2,0': 'net', '2,1': 'net' } }, { name: 'kursy', cols: ['id', 'tytul'], rows: [['10', 'Java'], ['20', 'SQL'], ['30', 'Git']] }], note: 'Anna ma dwa wiersze, a Ewa żadnego.' }] } },
    { naglowek: 'Dodawanie powiązania (INSERT)', nowyNaglowek: 'Praktyka: zapisz i wypisz', tekst: 'Kluczem głównym jest cała para, więc baza sama odrzuci drugi taki sam zapis:', kod: `CREATE TABLE zapisy (
    student INT NOT NULL REFERENCES studenci(id),
    kurs    INT NOT NULL REFERENCES kursy(id),
    PRIMARY KEY (student, kurs)
);

run(connection, "INSERT INTO zapisy (student, kurs) VALUES (?, ?)", 1, 10);
run(connection, "DELETE FROM zapisy WHERE student = ? AND kurs = ?", 1, 10);` },
    { naglowek: 'Usuwanie powiązania i odczyt drugiej strony', nowyNaglowek: 'Praktyka: odczyt w obie strony', tekst: 'Zacznij od tabeli pośredniej i dołącz tę stronę, którą chcesz pokazać:', kod: `// kursy jednego studenta
SELECT k.tytul FROM zapisy z JOIN kursy k ON k.id = z.kurs WHERE z.student = ? ORDER BY k.tytul

// studenci jednego kursu
SELECT s.imie FROM zapisy z JOIN studenci s ON s.id = z.student WHERE z.kurs = ? ORDER BY s.imie` },
    { naglowek: 'Odczyt relacji w obie strony', nowyNaglowek: 'Zmień tylko różnice', tekst: 'Formularz przysyła nową listę kursów. Nie kasuj wszystkiego. Porównaj dwa zbiory:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Było: Java, SQL. Ma być: SQL, Git',
      alt: 'Java jest tylko w starym zbiorze, więc ją usuwamy. SQL jest w obu, więc zostaje. Git jest tylko w nowym, więc go dodajemy.',
      tables: [{ name: 'porównanie zbiorów', cols: ['kurs', 'było', 'ma być', 'polecenie'], rows: [['Java', 'tak', 'nie', 'DELETE'], ['SQL', 'tak', 'tak', 'nic'], ['Git', 'nie', 'tak', 'INSERT']], cell: { '0,3': 'no', '1,3': 'net', '2,3': 'ok' } }], note: 'SQL zachowa datę zapisu i ocenę, bo nikt go nie ruszył.' }] } },
    { naglowek: 'Złożony klucz, self-reference i dodatkowe atrybuty', nowyNaglowek: 'Gdy zapis ma własne dane', tekst: 'Data zapisu albo ocena nie należy ani do studenta, ani do kursu. Należy do pary, więc trafia do tabeli `zapisy`. W Javie warto wtedy zrobić osobny rekord `Enrollment`.\n\nObie strony mogą być tą samą tabelą, np. znajomi: osoba i osoba.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Użytkownik i role: `ADMIN`, `REDAKTOR`.\n- Artykuł i tagi, film i aktorzy, produkt i kategorie.\n- „Osoby, które to kupiły, wybrały też…”.\n- Hibernate: `@ManyToMany` z `@JoinTable`.' },
    { naglowek: 'Pułapka: tabela pośrednia bez złożonego klucza głównego', nowyNaglowek: 'Pułapki', tekst: '- Brak klucza na parze: dwa kliknięcia i student zapisany dwa razy.\n- Sprawdzenie „czy już jest” zamiast klucza: dwie prośby naraz je ominą.\n- Zapytanie o kursy w pętli po studentach, czyli N+1.\n- Lista numerów w kolumnie: `„10,20,30”`.\n- „Ma Javę i SQL” zapisane jako `kurs = 10 AND kurs = 20`: zawsze pusto.' },
    { naglowek: 'Tabela pośrednia bez ograniczenia unikalności', nowyNaglowek: 'Źle: nic nie pilnuje pary', tekst: 'Podwójne kliknięcie zapisze Annę dwa razy, a kurs pokaże o jedną osobę za dużo:', kod: `CREATE TABLE zapisy (student INT, kurs INT);       -- bez kluczy

if (!exists(student, course))                      // dwie prośby naraz zobaczą „nie ma”
    insert(student, course);                       // i obie zapiszą` },
    { naglowek: 'Poprawka: złożony PRIMARY KEY wymuszający unikalność pary', nowyNaglowek: 'Dobrze: baza pilnuje, a DAO tłumaczy', tekst: 'Zapisujesz od razu. Powtórkę rozpoznajesz po kodzie 23505:', kod: `boolean enroll(int student, int course) {
    try {
        run(connection, "INSERT INTO zapisy (student, kurs) VALUES (?, ?)", student, course);
        return true;
    } catch (DataException e) {
        if (sqlState(e).equals("23505")) return false;   // już zapisany, nic się nie stało
        throw e;                                         // np. nie ma takiego kursu
    }
}` },
    { naglowek: 'Kiedy dodatkowe atrybuty, kiedy synchronizacja zamiast reset', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Kurs ma jednego prowadzącego: zwykły klucz obcy, bez trzeciej tabeli.\n- Sama para: klucz złożony i dwie kolumny.\n- Para z datą, oceną, stanem: osobny rekord w Javie.\n- Student może powtarzać kurs: do klucza dodaj np. semestr.\n- Nowa lista z formularza: zapisz tylko różnice, w transakcji.' },
    { naglowek: 'Podsumowanie', tekst: 'Relacja „wiele do wielu” to trzecia tabela z parami numerów. Klucz główny na parze blokuje powtórki. Usunięcie wiersza kończy powiązanie, a obie strony zostają. Przy zmianie listy dodawaj i usuwaj tylko różnice.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz trzy tabele i sprawdź, które kolumny tworzą klucz tabeli pośredniej.', hint: 'DatabaseMetaData.getPrimaryKeys.', solution: M(SQL, `try (ResultSet row = connection.getMetaData().getPrimaryKeys(null, null, "ZAPISY")) {
    while (row.next()) System.out.println("klucz: " + row.getString("COLUMN_NAME"));
} // dwie kolumny, jeden wspólny klucz`, '') },
    2: { prompt: 'Napisz enroll i zapisz Ewę na Git.', hint: 'INSERT z dwoma numerami.', solution: M(SQL, NEW + `System.out.println(enrollments.enroll(3, 30) + " " + enrollments.findCourses(3)); // true [Git]`, ED(ENROLL, COURSES)) },
    3: { prompt: 'Napisz unenroll. Sprawdź, że student i kurs nadal istnieją.', hint: 'DELETE tylko z tabeli pośredniej.', solution: M(SQL, NEW + `System.out.println(enrollments.unenroll(1, 10) + " " + enrollments.unenroll(1, 10)); // true false: drugi raz nie ma czego usuwać
System.out.println("studentów " + number(connection, "SELECT COUNT(*) FROM studenci") + ", kursów " + number(connection, "SELECT COUNT(*) FROM kursy"));`, ED(UNENROLL)) },
    4: { prompt: 'Wypisz kursy Anny po nazwach.', hint: 'JOIN kursy przez tabelę zapisy.', solution: M(SQL, NEW + `System.out.println(enrollments.findCourses(1)); // [Java, SQL]`, ED(COURSES)) },
    5: { prompt: 'Wypisz studentów kursu Java. Co zmieniło się w zapytaniu?', hint: 'Zamień strony miejscami.', solution: M(SQL, NEW + `System.out.println(enrollments.findStudents(10)); // [Anna, Olek]
// dołączamy studentów zamiast kursów, a warunek stoi na kursie`, ED(STUDENTS)) },
    6: { prompt: 'Sprawdź studenta bez kursów i numer, którego nie ma. Czym się różnią?', hint: 'Lista jest pusta w obu przypadkach.', solution: M(SQL, NEW + `for (int student : new int[]{3, 99}) {
    boolean exists = number(connection, "SELECT COUNT(*) FROM studenci WHERE id = ?", student) == 1;
    System.out.println(student + ": " + enrollments.findCourses(student) + (exists ? " bez kursów" : " nie ma takiego studenta"));
}`, ED(COURSES)) },
    7: { prompt: 'Zapisz tę samą parę drugi raz. Pokaż kod błędu, a potem spokojną odpowiedź DAO.', hint: '23505 to powtórzona wartość.', solution: M(SQL, `try {
    run(connection, "INSERT INTO zapisy VALUES (1, 10)");
} catch (DataException e) {
    System.out.println("kod " + ${STATE('e')});
}
System.out.println("zapisany teraz: " + new EnrollmentDao(connection).enroll(1, 10));`, ED(ENROLL)) },
    8: { prompt: 'Policz kursy studenta bez łączenia tabel.', hint: 'COUNT na samej tabeli zapisy.', solution: M(SQL, `for (int student = 1; student <= 3; student++) System.out.println(student + ": " + number(connection, "SELECT COUNT(*) FROM zapisy WHERE student = ?", student)); // 2, 1, 0`, QUERY) },
    9: { prompt: 'Zrób to samo dla produktów i kategorii. Pokaż produkt w dwóch kategoriach.', hint: 'Nazwy inne, pomysł ten sam.', solution: M("CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(10)); CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(10)); CREATE TABLE produkt_kategoria (produkt INT REFERENCES produkty(id), kategoria INT REFERENCES kategorie(id), PRIMARY KEY (produkt, kategoria)); INSERT INTO produkty VALUES (1, 'kubek'), (2, 'obrus'); INSERT INTO kategorie VALUES (1, 'kuchnia'), (2, 'prezenty'); INSERT INTO produkt_kategoria VALUES (1, 1), (1, 2), (2, 1);", `query(connection, "SELECT p.nazwa AS produkt, k.nazwa AS kategoria FROM produkt_kategoria pk JOIN produkty p ON p.id = pk.produkt JOIN kategorie k ON k.id = pk.kategoria ORDER BY p.id, k.id",
        row -> row.getString("produkt") + " w dziale " + row.getString("kategoria")).forEach(System.out::println);`, QUERY) },
    10: { prompt: 'Spróbuj zapisać na kurs, którego nie ma. Rozróżnij to od powtórki.', hint: 'Dwa różne kody błędu.', solution: M(SQL, `for (int course : new int[]{10, 99}) {
    try {
        run(connection, "INSERT INTO zapisy VALUES (1, ?)", course);
    } catch (DataException e) {
        String state = ${STATE('e')};
        System.out.println(course + ": " + (state.equals("23505") ? "już zapisany" : "nie ma takiego kursu") + " (" + state + ")");
    }
}`, QUERY) },
    11: { prompt: 'Zapisz studenta na trzy kursy paczką.', hint: 'addBatch na jednym PreparedStatement.', solution: M(SQL, `try (PreparedStatement statement = connection.prepareStatement("INSERT INTO zapisy VALUES (?, ?)")) {
    for (int course : List.of(10, 20, 30)) {
        statement.setInt(1, 3);
        statement.setInt(2, course);
        statement.addBatch();
    }
    System.out.println("zapisów " + statement.executeBatch().length); // jedna paczka zamiast trzech podróży
}`, '') },
    12: { prompt: 'Zamień całą listę kursów Anny: usuń i dodaj od nowa. Zapisz, co się przy tym traci.', hint: 'Transakcja, żeby nikt nie zobaczył pustej listy.', solution: M(SQL, NEW + `inTransaction(connection, () -> {
    int removed = run(connection, "DELETE FROM zapisy WHERE student = 1");
    for (int course : List.of(20, 30)) enrollments.enroll(1, course);
    return removed;
});
System.out.println(enrollments.findCourses(1)); // [Git, SQL]
// SQL też został usunięty i dodany: straciłby datę zapisu i ocenę`, ED(ENROLL, COURSES) + TX, SUP) },
    13: { prompt: 'Zrób raport: kurs i liczba osób, także zero.', hint: 'LEFT JOIN i COUNT(z.student).', solution: M(SQL, `query(connection, "SELECT k.tytul, COUNT(z.student) AS osob FROM kursy k LEFT JOIN zapisy z ON z.kurs = k.id GROUP BY k.id, k.tytul ORDER BY osob DESC, k.tytul",
        row -> row.getString("tytul") + ": " + row.getInt("osob")).forEach(System.out::println); // Java 2, SQL 1, Git 0`, QUERY) },
    14: { prompt: 'Znajdź studentów bez kursów.', hint: 'NOT EXISTS w tabeli zapisy.', solution: M(SQL, `System.out.println(query(connection, "SELECT imie FROM studenci s WHERE NOT EXISTS (SELECT 1 FROM zapisy z WHERE z.student = s.id) ORDER BY imie", row -> row.getString(1))); // [Ewa]`, QUERY) },
    15: { prompt: 'Znajdź wspólne kursy Anny i Olka.', hint: 'Tabela zapisy połączona sama ze sobą.', solution: M(SQL, `System.out.println(query(connection, "SELECT k.tytul FROM zapisy a JOIN zapisy b ON b.kurs = a.kurs JOIN kursy k ON k.id = a.kurs WHERE a.student = ? AND b.student = ? ORDER BY k.tytul", row -> row.getString(1), 1, 2)); // [Java]`, QUERY) },
    16: { prompt: 'Znajdź studentów, którzy mają zarówno Javę, jak i SQL. Pokaż, czemu AND w WHERE nie działa.', hint: 'IN, GROUP BY i HAVING COUNT(*) = 2.', solution: M(SQL, `System.out.println(query(connection, "SELECT student FROM zapisy WHERE kurs = 10 AND kurs = 20", row -> row.getInt(1))); // []: jeden wiersz ma jeden kurs
System.out.println(query(connection, "SELECT student FROM zapisy WHERE kurs IN (10, 20) GROUP BY student HAVING COUNT(*) = 2", row -> row.getInt(1))); // [1]`, QUERY) },
    17: { prompt: 'Odwołaj kurs: usuń wszystkie jego zapisy, a potem sam kurs.', hint: 'Najpierw tabela pośrednia, w jednej transakcji.', solution: M(SQL, `int removed = inTransaction(connection, () -> {
    int enrollments = run(connection, "DELETE FROM zapisy WHERE kurs = 10");
    run(connection, "DELETE FROM kursy WHERE id = 10");
    return enrollments;
});
System.out.println("usunięte zapisy " + removed + ", studentów nadal " + number(connection, "SELECT COUNT(*) FROM studenci"));`, QUERY + TX, SUP) },
    18: { prompt: 'Zrób przełącznik „lubię to”: pierwsze kliknięcie dodaje, drugie usuwa.', hint: 'Najpierw spróbuj usunąć i sprawdź liczbę wierszy.', solution: M(SQL, NEW + `for (int click = 1; click <= 3; click++) System.out.println("klik " + click + ": " + (toggle(enrollments, 3, 30) ? "dodane" : "usunięte"));
// szybkie podwójne kliknięcie cofnie samo siebie; pewniejsze są dwie operacje: dodaj i usuń`, ED(ENROLL, UNENROLL) + `static boolean toggle(EnrollmentDao enrollments, int student, int course) {
    if (enrollments.unenroll(student, course)) return false;
    enrollments.enroll(student, course);
    return true;
}

`) },
    19: { prompt: 'Zrób użytkowników i role. Sprawdź, czy Anna jest administratorem.', hint: 'Zbiór ról i contains.', solution: M("CREATE TABLE uzytkownicy (id INT PRIMARY KEY, imie VARCHAR(10)); CREATE TABLE uzytkownik_rola (uzytkownik INT REFERENCES uzytkownicy(id), rola VARCHAR(10), PRIMARY KEY (uzytkownik, rola)); INSERT INTO uzytkownicy VALUES (1, 'Anna'), (2, 'Olek'); INSERT INTO uzytkownik_rola VALUES (1, 'ADMIN'), (1, 'REDAKTOR'), (2, 'REDAKTOR');", `for (int user = 1; user <= 2; user++) {
    Set<String> roles = new TreeSet<>(query(connection, "SELECT rola FROM uzytkownik_rola WHERE uzytkownik = ?", row -> row.getString(1), user));
    System.out.println(user + ": " + roles + ", administrator " + roles.contains("ADMIN"));
}
// rola jako tekst wystarcza, gdy zestaw ról jest stały i nie ma własnych danych`, QUERY, ['java.util.Set', 'java.util.TreeSet']) },
    20: { prompt: 'Spróbuj usunąć studenta z zapisami. Porównaj z kaskadą na tabeli pośredniej.', hint: 'ON DELETE CASCADE przy kluczu student.', solution: M(SQL, `try {
    run(connection, "DELETE FROM studenci WHERE id = 1");
} catch (DataException e) {
    System.out.println("odmowa " + ${STATE('e')});
}
run(connection, "CREATE TABLE zapisy2 (student INT REFERENCES studenci(id) ON DELETE CASCADE, kurs INT, PRIMARY KEY (student, kurs))");
run(connection, "INSERT INTO zapisy2 VALUES (3, 10), (3, 20)");
run(connection, "DELETE FROM studenci WHERE id = 3"); // Ewa ma zapisy tylko w drugiej tabeli
System.out.println("zapisy2 po usunięciu Ewy: " + number(connection, "SELECT COUNT(*) FROM zapisy2")); // 0, a kursy zostały`, QUERY) },
    21: { prompt: 'Napisz usługę z trzema odpowiedziami: zapisany, już był, nie ma kursu.', hint: 'enum jako wynik.', solution: M(SQL, `for (int course : new int[]{30, 30, 99}) System.out.println(course + ": " + enroll(connection, 2, course));`, QUERY + `enum Result { ZAPISANY, JUZ_BYL, NIE_MA_KURSU }

static Result enroll(Connection connection, int student, int course) {
    if (number(connection, "SELECT COUNT(*) FROM kursy WHERE id = ?", course) == 0) return Result.NIE_MA_KURSU;
    try {
        run(connection, "INSERT INTO zapisy VALUES (?, ?)", student, course);
        return Result.ZAPISANY;
    } catch (DataException e) {
        if (${STATE('e')}.equals("23505")) return Result.JUZ_BYL;
        throw e;
    }
}

`) },
    22: { prompt: 'Narysuj tabelkę: studenci w wierszach, kursy w kolumnach, X dla zapisu. Pary pobierz jednym zapytaniem.', hint: 'Zbiór rekordów Pair i contains.', solution: M(SQL, `Set<Pair> pairs = new HashSet<>(query(connection, "SELECT student, kurs FROM zapisy", row -> new Pair(row.getInt(1), row.getInt(2))));
System.out.println("       Java SQL Git");
query(connection, "SELECT id, imie FROM studenci ORDER BY id", row -> {
    StringBuilder line = new StringBuilder(String.format("%-7s", row.getString("imie")));
    for (int course : List.of(10, 20, 30)) line.append(pairs.contains(new Pair(row.getInt("id"), course)) ? "X    " : "-    ");
    return line.toString().strip();
}).forEach(System.out::println);`, QUERY + `record Pair(int student, int course) { // rekord ma equals i hashCode, więc działa w zbiorze
}

`, SET) },
    23: { prompt: 'Zapisz studenta na listę kursów, w której jeden numer jest zły. Cofnij wszystko.', hint: 'Jedna transakcja na listę.', solution: M(SQL, NEW + `try {
    inTransaction(connection, () -> {
        for (int course : List.of(10, 20, 99)) enrollments.enroll(3, course);
        return true;
    });
} catch (DataException e) {
    System.out.println("cofnięte, kursy Ewy: " + enrollments.findCourses(3)); // []
}
// w PostgreSQL nawet złapana powtórka psuje transakcję: użyj tam ON CONFLICT DO NOTHING`, ED(ENROLL, COURSES) + TX, SUP) },
    24: { prompt: 'Dodaj do zapisu datę i ocenę. Pokaż kursy zapisane od podanego dnia.', hint: 'Rekord Enrollment, ocena bywa pusta.', solution: M("CREATE TABLE zapisy (student INT, kurs VARCHAR(10), od DATE NOT NULL, ocena INT, PRIMARY KEY (student, kurs)); INSERT INTO zapisy VALUES (1, 'Java', DATE '2026-02-01', 5), (1, 'SQL', DATE '2026-10-01', NULL);", `for (Enrollment item : query(connection, "SELECT kurs, od, ocena FROM zapisy WHERE student = ? AND od >= ? ORDER BY od", MAPPER, 1, LocalDate.of(2026, 1, 1)))
    System.out.println(item.course() + " od " + item.since() + ", ocena " + item.grade().map(String::valueOf).orElse("jeszcze brak"));
run(connection, "UPDATE zapisy SET ocena = ? WHERE student = ? AND kurs = ?", 4, 1, "SQL");
System.out.println("średnia razy 10: " + number(connection, "SELECT SUM(ocena) * 10 / COUNT(ocena) FROM zapisy WHERE student = 1")); // 45`, QUERY + `record Enrollment(String course, LocalDate since, Integer gradeOrNull) {
    Optional<Integer> grade() {
        return Optional.ofNullable(gradeOrNull);
    }
}

static final RowMapper<Enrollment> MAPPER = row -> new Enrollment(row.getString("kurs"), row.getObject("od", LocalDate.class), row.getObject("ocena", Integer.class));

`, ['java.time.LocalDate']) },
    25: { prompt: 'Poleć Olkowi kursy osób, które mają z nim coś wspólnego. Pomiń te, które już ma.', hint: 'Połącz zapisy trzy razy albo użyj podzapytań.', solution: M(SQL + ' INSERT INTO zapisy VALUES (3, 10), (3, 20), (3, 30);', `query(connection, """
        SELECT k.tytul, COUNT(*) AS osob
        FROM zapisy moje
        JOIN zapisy inni ON inni.kurs = moje.kurs AND inni.student <> moje.student
        JOIN zapisy ich ON ich.student = inni.student
        JOIN kursy k ON k.id = ich.kurs
        WHERE moje.student = ?
          AND NOT EXISTS (SELECT 1 FROM zapisy z WHERE z.student = moje.student AND z.kurs = ich.kurs)
        GROUP BY k.id, k.tytul ORDER BY osob DESC, k.tytul
        """, row -> row.getString("tytul") + " (" + row.getInt("osob") + ")", 2).forEach(System.out::println);
// COUNT(*) liczy też siłę podobieństwa: osoba z dwoma wspólnymi kursami liczy się dwa razy`, QUERY) },
    26: { prompt: 'Zsynchronizuj kursy Anny ze zbiorem {SQL, Git}. Wypisz, co usunięto i dodano.', hint: 'Dwa zbiory i removeAll.', solution: M(SQL, `Set<Integer> wanted = Set.of(20, 30);
Set<Integer> current = new HashSet<>(query(connection, "SELECT kurs FROM zapisy WHERE student = 1", row -> row.getInt(1)));
Set<Integer> toRemove = new HashSet<>(current);
toRemove.removeAll(wanted);
Set<Integer> toAdd = new HashSet<>(wanted);
toAdd.removeAll(current);
inTransaction(connection, () -> {
    for (int course : toRemove) run(connection, "DELETE FROM zapisy WHERE student = 1 AND kurs = ?", course);
    for (int course : toAdd) run(connection, "INSERT INTO zapisy VALUES (1, ?)", course);
    return true;
});
System.out.println("usunięte " + toRemove + ", dodane " + toAdd + ", poleceń " + (toRemove.size() + toAdd.size()));`, QUERY + TX, [...SUP, ...SET]) },
    27: { prompt: 'Zrób 2000 zapisów. Zobacz w planie, że klucz (student, kurs) nie pomaga przy pytaniu o kurs, i dodaj drugi indeks.', hint: 'EXPLAIN przed i po CREATE INDEX.', solution: M("CREATE TABLE zapisy (student INT, kurs INT, PRIMARY KEY (student, kurs)); INSERT INTO zapisy SELECT x, MOD(x, 100) FROM SYSTEM_RANGE(1, 2000);", `System.out.println("przed: indeks na kurs " + plan(connection).contains("ZAPISY_KURS"));
run(connection, "CREATE INDEX zapisy_kurs ON zapisy(kurs, student)");
System.out.println("po: indeks na kurs " + plan(connection).contains("ZAPISY_KURS"));
System.out.println("osób na kursie 7: " + number(connection, "SELECT COUNT(*) FROM zapisy WHERE kurs = 7")); // 20`, QUERY + `static String plan(Connection connection) {
    return query(connection, "EXPLAIN SELECT student FROM zapisy WHERE kurs = 7", row -> row.getString(1)).getFirst();
}

`) },
    28: { prompt: 'Zrób znajomych: jedna para to jeden wiersz, bez względu na kolejność osób.', hint: 'Zapisuj zawsze mniejszy numer pierwszy i dodaj CHECK.', solution: M("CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(10)); CREATE TABLE znajomi (a INT REFERENCES osoby(id), b INT REFERENCES osoby(id), PRIMARY KEY (a, b), CHECK (a < b)); INSERT INTO osoby VALUES (1, 'Anna'), (2, 'Olek'), (3, 'Ewa');", `befriend(connection, 2, 1);
befriend(connection, 1, 3);
try {
    befriend(connection, 1, 2);
} catch (DataException e) {
    System.out.println("już się znają");
}
String sql = "SELECT o.imie FROM znajomi z JOIN osoby o ON o.id = CASE WHEN z.a = ? THEN z.b ELSE z.a END WHERE ? IN (z.a, z.b) ORDER BY o.imie";
System.out.println("Anna: " + query(connection, sql, row -> row.getString(1), 1, 1) + ", Olek: " + query(connection, sql, row -> row.getString(1), 2, 2));`, QUERY + `static void befriend(Connection connection, int first, int second) {
    run(connection, "INSERT INTO znajomi VALUES (?, ?)", Math.min(first, second), Math.max(first, second));
}

`) },
    29: { prompt: 'Zapisuj historię: kto, na co i czy to zapis, czy wypis. Zmiana i wpis razem.', hint: 'Osobna tabela i jedna transakcja.', solution: M(SQL + ' CREATE TABLE historia (nr INT GENERATED ALWAYS AS IDENTITY, student INT, kurs INT, akcja VARCHAR(10));', NEW + `change(connection, enrollments, 3, 30, true);
change(connection, enrollments, 3, 30, true);  // powtórka: bez wpisu
change(connection, enrollments, 3, 30, false);
System.out.println(query(connection, "SELECT student, kurs, akcja FROM historia ORDER BY nr", row -> row.getInt(1) + "-" + row.getInt(2) + " " + row.getString(3))); // [3-30 zapis, 3-30 wypis]
System.out.println("teraz: " + enrollments.findCourses(3));`, ED(ENROLL, UNENROLL, COURSES) + TX + `static void change(Connection connection, EnrollmentDao enrollments, int student, int course, boolean join) throws SQLException {
    inTransaction(connection, () -> {
        boolean changed = join ? enrollments.enroll(student, course) : enrollments.unenroll(student, course);
        if (changed) run(connection, "INSERT INTO historia (student, kurs, akcja) VALUES (?, ?, ?)", student, course, join ? "zapis" : "wypis");
        return changed;
    });
}

`, SUP) },
    30: { prompt: 'Złóż system zapisów: limit miejsc, najwyżej 2 kursy na osobę, powtórka bez błędu, raport i synchronizacja.', hint: 'Zablokuj wiersz kursu przez FOR UPDATE, zanim policzysz miejsca.', solution: M("CREATE TABLE studenci (id INT PRIMARY KEY, imie VARCHAR(10)); CREATE TABLE kursy (id INT PRIMARY KEY, tytul VARCHAR(10), miejsca INT); CREATE TABLE zapisy (student INT REFERENCES studenci(id), kurs INT REFERENCES kursy(id), PRIMARY KEY (student, kurs)); INSERT INTO studenci VALUES (1, 'Anna'), (2, 'Olek'), (3, 'Ewa'); INSERT INTO kursy VALUES (10, 'Java', 2), (20, 'SQL', 5), (30, 'Git', 5);", `EnrollmentService service = new EnrollmentService(connection, new EnrollmentDao(connection));
int[][] requests = {{1, 10}, {1, 10}, {2, 10}, {3, 10}, {1, 20}, {1, 30}, {3, 99}};
for (int[] request : requests) System.out.println(request[0] + " -> " + request[1] + ": " + service.enroll(request[0], request[1]));
System.out.println(service.sync(1, Set.of(20, 30)));
query(connection, "SELECT k.tytul, COUNT(z.student) AS osob, k.miejsca FROM kursy k LEFT JOIN zapisy z ON z.kurs = k.id GROUP BY k.id, k.tytul, k.miejsca ORDER BY k.id",
        row -> row.getString(1) + " " + row.getInt(2) + "/" + row.getInt(3)).forEach(System.out::println);`, QUERY + TX + dao('EnrollmentDao', `Set<Integer> courseIds(int student) {
    return new HashSet<>(query(connection, "SELECT kurs FROM zapisy WHERE student = ?", row -> row.getInt(1), student));
}

Optional<Integer> lockSeats(int course) { // inne zapisy na ten kurs poczekają na nasz commit
    return query(connection, "SELECT miejsca FROM kursy WHERE id = ? FOR UPDATE", row -> row.getInt(1), course).stream().findFirst();
}

long countStudents(int course) {
    return number(connection, "SELECT COUNT(*) FROM zapisy WHERE kurs = ?", course);
}

void insert(int student, int course) {
    run(connection, "INSERT INTO zapisy VALUES (?, ?)", student, course);
}

void delete(int student, int course) {
    run(connection, "DELETE FROM zapisy WHERE student = ? AND kurs = ?", student, course);
}`) + `record EnrollmentService(Connection connection, EnrollmentDao enrollments) {
    static final int MAX_COURSES = 2;

    String enroll(int student, int course) throws SQLException {
        return inTransaction(connection, () -> tryEnroll(student, course));
    }

    private String tryEnroll(int student, int course) {
        Optional<Integer> seats = enrollments.lockSeats(course);
        if (seats.isEmpty()) return "nie ma takiego kursu";
        Set<Integer> current = enrollments.courseIds(student);
        if (current.contains(course)) return "już zapisany";
        if (current.size() >= MAX_COURSES) return "najwyżej " + MAX_COURSES + " kursy";
        if (enrollments.countStudents(course) >= seats.get()) return "brak miejsc";
        enrollments.insert(student, course);
        return "zapisany";
    }

    String sync(int student, Set<Integer> wanted) throws SQLException {
        return inTransaction(connection, () -> {
            Set<Integer> current = enrollments.courseIds(student);
            int removed = 0;
            for (int course : current) if (!wanted.contains(course)) {
                enrollments.delete(student, course);
                removed++;
            }
            List<String> answers = new ArrayList<>();
            for (int course : new TreeSet<>(wanted)) if (!current.contains(course)) answers.add(course + " " + tryEnroll(student, course));
            return "usunięte " + removed + ", dodawane " + answers;
        });
    }
}

`, [...SUP, ...SET, 'java.util.TreeSet']) },
  },
  quiz: {
    1: Q('C', 'Student ma wiele kursów, a kurs wielu studentów. Jak to zapisać?', ['Kolumną kurs w tabeli studenci', 'Kolumną student w tabeli kursy', 'Trzecią tabelą z parami numerów', 'Listą numerów kursów w jednej kolumnie tekstowej'], 'Jedna kolumna pomieści tylko jeden numer. W trzeciej tabeli każde powiązanie ma własny wiersz.'),
    2: J('A', 'Co wypisze:', ['[Java, SQL]', '[Java]', '[Java, SQL, Git]', '[10, 20]'], 'W zapisach Anna (1) ma kursy 10 i 20. JOIN zamienia numery na tytuły.', LST('SELECT k.tytul FROM zapisy z JOIN kursy k ON k.id = z.kurs WHERE z.student = 1 ORDER BY k.tytul'), [ZA, KU]),
    3: J('D', 'Teraz druga strona. Co wypisze:', ['[Anna]', '[Olek]', '[Anna, Olek, Ewa]', '[Anna, Olek]'], 'Kurs 10 ma dwa wiersze w zapisach. Ta sama tabela odpowiada na oba pytania.', LST('SELECT s.imie FROM zapisy z JOIN studenci s ON s.id = z.student WHERE z.kurs = 10 ORDER BY s.imie'), [ZA, ST]),
    4: J('B', 'Klucz główny to para (student, kurs). Jaki kod błędu?', ['Bez błędu, drugi zapis obok pierwszego', '23505', '23506', '02000'], 'Para (1, 10) już jest, więc baza odrzuca powtórkę. 23506 w H2 dotyczy braku studenta lub kursu.', `connection.createStatement().executeUpdate("INSERT INTO zapisy VALUES (1, 10)");`, [ZA], { ocz: 'BLAD 23505' }),
    5: J('C', 'Ten sam student, inny kurs. Co wypisze:', ['Błąd, bo student 1 już jest', '2', '3', '1'], 'Powtórzyć nie może się cała para. Sam numer studenta może stać w wielu wierszach.', `connection.createStatement().executeUpdate("INSERT INTO zapisy VALUES (1, 30)");
ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM zapisy WHERE student = 1");
row.next();
System.out.println(row.getInt(1));`, [ZA]),
    6: J('A', 'Kto ma Javę (10) i SQL (20) naraz? Co odda to zapytanie?', ['[]', '[1]', '[1, 2]', '[1, 1]'], 'WHERE patrzy na jeden wiersz, a w nim jest jeden kurs. Nie może on być naraz 10 i 20.', LST('SELECT student FROM zapisy WHERE kurs = 10 AND kurs = 20'), [ZA]),
    7: J('B', 'A z IN? Co wypisze:', ['[1]', '[1, 1, 2]', '[1, 2]', '[]'], 'IN znaczy „ten albo ten”, więc pasują też osoby z jednym kursem. Anna pasuje dwoma wierszami.', LST('SELECT student FROM zapisy WHERE kurs IN (10, 20) ORDER BY student'), [ZA]),
    8: J('D', 'Dodano grupowanie. Co wypisze:', ['[1, 2]', '[1, 1]', '[]', '[1]'], 'HAVING zostawia osoby z dwoma pasującymi wierszami. Klucz na parze gwarantuje, że to dwa różne kursy.', LST('SELECT student FROM zapisy WHERE kurs IN (10, 20) GROUP BY student HAVING COUNT(*) = 2'), [ZA]),
    9: J('C', 'Kto nie ma żadnego kursu? Co wypisze:', ['[Anna, Olek]', '[]', '[Ewa]', '[null]'], 'Dla Ewy podzapytanie nic nie znalazło, więc NOT EXISTS jest prawdą.', LST('SELECT imie FROM studenci s WHERE NOT EXISTS (SELECT 1 FROM zapisy z WHERE z.student = s.id)'), [ST, ZA]),
    10: J('A', 'W zapisach jest wiersz z pustym studentem. Co wypisze:', ['[]', '[Ewa]', '[Olek, Ewa]', 'Błąd'], 'NOT IN z NULL na liście nigdy nie jest prawdą. Wybieraj NOT EXISTS, a kolumnom dodaj NOT NULL.', LST('SELECT imie FROM studenci WHERE id NOT IN (SELECT student FROM luzne)'), [ST, tab('luzne', 'student INT, kurs INT', [[1, 10], [2, 10], [null, 20]])]),
    11: J('B', 'Ile osób ma każdy kurs? Co wypisze:', ['[2, 1]', '[2, 1, 0]', '[2, 1, 1]', '[3]'], 'LEFT JOIN zostawił Git, a COUNT(z.student) pominął NULL. COUNT(*) dałoby Gitowi 1.', LST('SELECT COUNT(z.student) FROM kursy k LEFT JOIN zapisy z ON z.kurs = k.id GROUP BY k.id ORDER BY k.id'), [KU, ZA]),
    12: J('D', 'Usuwamy zapis Anny na Javę. Ile zostaje kursów i studentów?', ['2 3', '3 2', '2 2', '3 3'], 'DELETE dotyczył tylko tabeli pośredniej. Obie strony zostały całe.', `connection.createStatement().executeUpdate("DELETE FROM zapisy WHERE student = 1 AND kurs = 10");
ResultSet row = connection.createStatement().executeQuery("SELECT (SELECT COUNT(*) FROM kursy), (SELECT COUNT(*) FROM studenci)");
row.next();
System.out.println(row.getInt(1) + " " + row.getInt(2));`, [ST, KU, ZA]),
    13: J('C', 'Ktoś zapomniał o drugim warunku. Ile wierszy zniknie?', ['1', '0', '2', '3'], 'Bez AND kurs = ? znikają wszystkie zapisy Anny. Sprawdzaj, czy executeUpdate() oddało 1.', `System.out.println(connection.createStatement().executeUpdate("DELETE FROM zapisy WHERE student = 1"));`, [ZA]),
    14: J('A', 'Było: Java, SQL. Ma być: SQL, Git. Co wypisze:', ['usuń [Java], dodaj [Git]', 'usuń [Java, SQL], dodaj [SQL, Git]', 'usuń [Git], dodaj [Java]', 'usuń [], dodaj [SQL, Git]'], 'removeAll() usuwa ze zbioru to, co jest w drugim. SQL jest w obu, więc nikt go nie rusza.', `Set<String> toRemove = new TreeSet<>(Set.of("Java", "SQL"));
toRemove.removeAll(Set.of("SQL", "Git"));
Set<String> toAdd = new TreeSet<>(Set.of("SQL", "Git"));
toAdd.removeAll(Set.of("Java", "SQL"));
System.out.println("usuń " + toRemove + ", dodaj " + toAdd);`),
    15: J('B', 'Wspólne kursy studentów 1 i 2. Co wypisze:', ['[10, 20]', '[10]', '[20]', '[10, 10]'], 'Łączymy tabelę samą ze sobą po kursie. Tylko 10 występuje u obu osób.', LST('SELECT a.kurs FROM zapisy a JOIN zapisy b ON b.kurs = a.kurs WHERE a.student = 1 AND b.student = 2'), [ZA]),
    16: Q('D', 'Co powinno być kluczem głównym tabeli zapisy w najprostszej wersji?', ['Sam student', 'Sam kurs', 'Żadna kolumna, bo to tylko tabela pomocnicza', 'Para (student, kurs)'], 'Sam student pozwoliłby na jeden kurs na osobę. Para pozwala na wiele, ale nie na powtórki.'),
    17: Q('B', 'Osobne id w tabeli zapisy zamiast klucza na parze. O czym trzeba pamiętać?', ['O niczym, id samo zablokuje powtórki', 'O UNIQUE (student, kurs)', 'O usunięciu kluczy obcych', 'O liczeniu id w Javie'], 'Nowe id jest zawsze inne, więc dwa takie same zapisy by przeszły. id przydaje się, gdy na zapis wskazują inne tabele.'),
    18: Q('A', 'if (!exists(s, k)) insert(s, k); i dwa szybkie kliknięcia. Co może się stać bez klucza?', ['Obie prośby zobaczą „nie ma” i zapiszą dwa razy', 'Druga prośba zawsze poczeka na pierwszą', 'exists zablokuje tabelę do końca dnia', 'Java połączy oba kliknięcia w jedno'], 'Między sprawdzeniem a zapisem jest przerwa. Tylko reguła w bazie działa dla wszystkich naraz.'),
    19: Q('C', 'Powtórny zapis na ten sam kurs. Co zwykle powinien zobaczyć użytkownik?', ['500 i ślad stosu, bo klucz główny został naruszony', 'Dwa takie same kursy na liście', 'Spokojną informację „już jesteś zapisany”', 'Wylogowanie'], 'Cel został osiągnięty, więc to nie awaria. DAO może oddać false zamiast wyjątku.'),
    20: Q('D', 'Data zapisu na kurs. Do której tabeli?', ['studenci, bo to student się zapisał', 'kursy, bo to kurs ma datę', 'Do obu, dla pewności', 'zapisy, bo dotyczy tej jednej pary'], 'Anna zapisała się na każdy kurs kiedy indziej. W tabeli studentów zmieściłaby się tylko jedna data.'),
    21: Q('B', 'Zapis ma datę, ocenę i stan. Co zrobić w Javie?', ['Trzymać trzy osobne listy w klasie Student', 'Zrobić rekord Enrollment', 'Zapisać to jako tekst „10;5;ok”', 'Dodać te pola do klasy Course'], 'Powiązanie stało się osobną rzeczą z własną nazwą. W Hibernate też robi się wtedy osobną encję.'),
    22: Q('A', 'Formularz zmienia listę kursów. DELETE wszystkich i INSERT nowych. Co ginie?', ['Daty i oceny kursów, które miały zostać', 'Sam student, bo nie ma już zapisów', 'Kursy, na które nikt nie chodzi', 'Nic, wynik jest zawsze taki sam'], 'Nowy wiersz SQL nie zna starej oceny. Zapisuj tylko różnice.'),
    23: Q('C', 'Dlaczego taka zamiana listy musi być w transakcji?', ['Bo DELETE działa tylko wtedy, gdy trwa transakcja', 'Bo INSERT jest wtedy szybszy', 'Bo błąd po DELETE zostawiłby studenta bez kursów', 'Bo klucz złożony tego wymaga'], 'Inni mogliby też przez chwilę zobaczyć pustą listę.'),
    24: Q('D', 'Student może powtarzać kurs w następnym semestrze. Jaki klucz?', ['(student)', '(student, kurs), jak dotąd', 'Żaden, wtedy da się wszystko', '(student, kurs, semestr)'], 'Klucz mówi, co ma być niepowtarzalne. Tu: jeden zapis na kurs w danym semestrze.'),
    25: Q('B', 'Klucz (student, kurs). Które pytanie nadal może wymagać drugiego indeksu?', ['Kursy studenta 5', 'Studenci kursu 10', 'Czy student 5 ma kurs 10', 'Usuń parę (5, 10)'], 'Indeks złożony pomaga od lewej strony. Pytanie o sam kurs potrzebuje indeksu zaczynającego się od kursu.'),
    26: Q('A', 'Kolumna kursy = „10,20,30” w tabeli studenci. Co jest największym kłopotem?', ['Brak kluczy obcych i trudne szukanie', 'Przecinki zajmują za dużo miejsca', 'Baza nie przyjmie cyfr w tekście', 'Da się zapisać tylko trzy kursy'], 'Nic nie zatrzyma numeru 999. A szukanie kursu 1 trafi też na 10.'),
    27: Q('C', 'Lista 50 studentów, a przy każdym kursy. Ile zapytań wystarczy?', ['51: lista studentów i po jednym zapytaniu na każdego', '50 razy 2', 'Dwa: studenci i pary z tytułami dla ich numerów', 'Tyle, ile jest kursów'], 'To ten sam sposób co przy pozycjach zamówień: IN i mapa.'),
    28: Q('D', 'Ile wierszy w tabeli pośredniej: 200 studentów, każdy po 5 kursów?', ['5', '200', '205', '1000'], 'Każde powiązanie to jeden wiersz: 200 razy 5. Ta tabela bywa największa ze wszystkich.'),
    29: Q('B', 'Kolejność zapisu: nowy student, nowy kurs i ich powiązanie.', ['Powiązanie, a potem student i kurs', 'Student i kurs, a na końcu powiązanie', 'Dowolna, klucze sprawdzą się w nocy', 'Kurs, powiązanie, student'], 'Klucze obce wymagają, żeby obie strony już istniały.'),
    30: Q('A', 'Usuwasz studenta z zapisami. Co zrobi baza bez kaskady?', ['Odmówi, bo zapisy na niego wskazują', 'Usunie też jego kursy', 'Zostawi zapisy z numerem 0', 'Usunie studenta i nic nie powie'], 'Najpierw usuń zapisy albo ustaw ON DELETE CASCADE na tabeli pośredniej.'),
    31: Q('C', 'ON DELETE CASCADE na obu kluczach tabeli zapisy. Usuwasz kurs. Co zniknie?', ['Kurs i wszyscy jego studenci', 'Tylko studenci bez innych kursów', 'Kurs i zapisy na niego', 'Cała tabela zapisy'], 'Kaskada idzie od kursu do zapisów i tam się kończy. Studenci nie zależą od zapisów.'),
    32: Q('D', 'Kiedy kaskada na tabeli pośredniej jest zła?', ['Zawsze, bo kaskada jest wolniejsza od osobnych poleceń', 'Gdy tabela ma dwie kolumny', 'Gdy kursów jest mało', 'Gdy zapisy to historia ocen, której nie wolno stracić'], 'Wtedy lepiej zabronić usuwania albo oznaczyć kurs jako zakończony.'),
    33: Q('B', 'Znajomi: osoba i osoba. Ile tabel potrzeba?', ['Trzy: dwie tabele osób i pary', 'Dwie: osoby i pary', 'Jedna z kolumną znajomi', 'Po jednej na każdą osobę'], 'Obie kolumny pary wskazują na tę samą tabelę osób.'),
    34: Q('A', 'Znajomość jest wzajemna. Jak uniknąć par (1, 2) i (2, 1) naraz?', ['Zapisywać zawsze mniejszy numer pierwszy i dodać CHECK (a < b)', 'Wystarczy PRIMARY KEY (a, b), bo baza sama porówna obie kolejności', 'Zapisywać tylko dorosłych', 'Usuwać większe numery raz w tygodniu'], 'Dla klucza (1, 2) i (2, 1) to różne pary. CHECK zablokuje też znajomość z samym sobą.'),
    35: Q('C', 'Obserwowanie na portalu: Anna obserwuje Olka, ale nie odwrotnie. Jak zapisać?', ['Zawsze dwa wiersze, w obie strony', 'CHECK (a < b)', 'Jeden wiersz (kto, kogo), kolejność ma znaczenie', 'Kolumna boolean „obserwuje” w tabeli osób'], 'Tu relacja ma kierunek. Nazwij kolumny obserwujacy i obserwowany, a nie a i b.'),
    36: Q('D', 'Kurs ma 20 miejsc. Dwie prośby naraz widzą 19 zapisanych. Co się stanie bez blokady?', ['Baza odrzuci obie', 'Zapisze się dokładnie jedna', 'Druga trafi na inny kurs', 'Będzie 21 osób'], 'COUNT i INSERT to dwa kroki. Zablokuj wiersz kursu: SELECT … FOR UPDATE.'),
    37: Q('B', 'Czemu blokuje się wiersz kursu, a nie zapisów?', ['Zapisów nie da się czytać w transakcji, dopóki kurs jest otwarty', 'Nowych zapisów jeszcze nie ma, więc nie ma czego blokować', 'Wiersz kursu jest krótszy', 'Kurs ma zawsze niższy numer'], 'Wspólny wiersz kursu ustawia chętnych w kolejkę. Inni zapisują się na inne kursy bez czekania.'),
    38: Q('A', 'Inny sposób na limit miejsc bez liczenia zapisów:', ['UPDATE kursy SET wolne = wolne - 1 WHERE id = ? AND wolne > 0', 'SELECT wolne, a potem zapis w osobnej transakcji, gdy liczba > 0', 'Sprawdzić limit w przeglądarce', 'Usunąć nadmiar osób następnego dnia'], 'Wynik 0 wierszy znaczy „brak miejsc”. Pamiętaj o oddaniu miejsca przy wypisaniu, w tej samej transakcji.'),
    39: Q('C', 'Która relacja NIE potrzebuje tabeli pośredniej?', ['Film i aktorzy', 'Artykuł i tagi', 'Kurs i jego jedyny prowadzący', 'Użytkownik i role'], 'Prowadzący jest jeden, więc wystarczy klucz obcy w tabeli kursów.'),
    40: Q('D', 'Kurs miał jednego prowadzącego, teraz może mieć trzech. Co się zmienia w bazie?', ['Kolumny prowadzacy2 i prowadzacy3', 'Nic, wpiszemy ich po przecinku', 'Każdy prowadzący dostanie własną kopię kursu', 'Dochodzi tabela kurs_prowadzacy, a dane trzeba przenieść'], 'Pytaj wcześniej: „czy na pewno zawsze jeden?”. Ta zmiana dotyka też kodu i stron.'),
    41: Q('B', 'Jaka nazwa tabeli pośredniej mówi najwięcej?', ['tabela3', 'zapisy', 'studenci_kursy_2', 'x_y'], 'Jeśli powiązanie ma własną nazwę w rozmowie, użyj jej. Gdy nie ma, student_kurs też jest dobre.'),
    42: Q('A', 'Kto powinien mieć metodę enroll(student, course)?', ['Osobne EnrollmentDao', 'StudentDao i CourseDao, po jednej kopii', 'Klasa Student, z własnym połączeniem', 'Mapper kursu'], 'Tabela pośrednia ma swoje operacje. Dwie kopie szybko zaczną działać inaczej.'),
    43: Q('C', 'Hibernate: @ManyToMany z List i usunięcie jednego kursu. Co bywa widać w logu SQL?', ['Jeden UPDATE studenta i nic więcej, bo to jedna zmiana', 'Nic, zmiana zostaje w pamięci', 'DELETE wszystkich powiązań i INSERT pozostałych', 'DROP TABLE'], 'Dla Set Hibernate usuwa tylko ten jeden wiersz. Dlatego przy tej relacji zaleca się Set.'),
    44: Q('D', 'Hibernate: zapis ma mieć jeszcze datę. Co z @ManyToMany?', ['Data dopisze się sama', 'Wystarczy pole data w Student', 'Trzeba usunąć tabelę pośrednią i dodać datę do obu encji', 'Zamień ją na encję Enrollment i dwie relacje jeden do wielu'], '@ManyToMany widzi tylko dwa klucze. Własne kolumny wymagają osobnej klasy.'),
    45: Q('B', 'Rekrutacja: „jak zrobić wiele do wielu w bazie?”', ['Dwoma kluczami obcymi, po jednym w każdej z dwóch głównych tabel', 'Tabelą pośrednią z dwoma kluczami obcymi i kluczem na parze', 'Kolumną z listą numerów w jednej z tabel', 'JOIN bez warunku'], 'Dodaj przykład danych, które należą do pary: data zapisu albo ocena.'),
    46: Q('A', 'SELECT DISTINCT na wyniku, bo studenci się powtarzają. Co najpierw sprawdzić?', ['Czy w zapisach nie ma powtórzonych par', 'Czy DISTINCT jest zapisany wielkimi literami', 'Czy studentów nie jest za mało', 'Czy baza ma wolne miejsce'], 'DISTINCT potrafi ukryć zepsute dane. Napraw dane i dodaj klucz.'),
    47: Q('C', 'Tabela ma już powtórki i chcesz dodać PRIMARY KEY (student, kurs). Co się stanie?', ['Baza sama usunie powtórki', 'Klucz zadziała tylko dla nowych wierszy', 'Baza odmówi, trzeba najpierw usunąć powtórki', 'Powtórki dostaną nowe numery'], 'Znajdziesz je przez GROUP BY student, kurs HAVING COUNT(*) > 1. Przed usuwaniem sprawdź, który wiersz zostawić.'),
    48: Q('D', '„Kursy, które ma co najmniej 100 osób”. Które zapytanie?', ['WHERE COUNT(*) >= 100 GROUP BY kurs', 'LIMIT 100', 'ORDER BY 100', 'GROUP BY kurs HAVING COUNT(*) >= 100'], 'WHERE działa przed grupowaniem, więc nie zna jeszcze liczby osób.'),
    49: Q('B', '„Artykuły z tagami java, sql i git, wszystkimi trzema”. Co wpisać w HAVING?', ['COUNT(*) >= 1', 'COUNT(DISTINCT tag) = 3', 'SUM(tag) = 3', 'MAX(tag) = 3'], 'Wcześniej WHERE tag IN (?, ?, ?). Liczbę 3 weź z rozmiaru listy, a powtórki z niej usuń.'),
    50: Q('A', 'Użytkownik szukał po tagach „java, java”. Lista ma 2 elementy, a HAVING COUNT(*) = 2. Co wyjdzie?', ['Nic, bo pasuje tylko jeden wiersz', 'Artykuły z tagiem java', 'Wszystkie artykuły', 'Błąd składni'], 'Zamień listę na Set, zanim zbudujesz zapytanie.'),
    51: Q('C', 'Co lepiej trzyma role użytkownika w Javie?', ['String „ADMIN,REDAKTOR”', 'Pole boolean dla każdej roli', 'Set<Role>', 'Tablica z pustymi miejscami'], 'Zbiór nie ma powtórek, a pytanie to zwykle contains(Role.ADMIN).'),
    52: Q('D', 'Formularz przysłał role: [ADMIN, REDAKTOR]. Wysłał go zwykły użytkownik. Co zrobić?', ['Zapisać, skoro formularz to dopuścił', 'Zapisać tylko pierwszą rolę', 'Zapisać i wysłać mu gratulacje', 'Sprawdzić na serwerze, czy wolno mu nadawać role'], 'Pola w formularzu można dopisać ręcznie. To jeden z częstych sposobów na przejęcie praw.'),
    53: Q('B', 'Odebrano Olkowi rolę ADMIN, a on nadal wchodzi do panelu. Skąd to może być?', ['Klucz złożony opóźnia zmiany do następnego odczytu tabeli', 'Role zapamiętano przy logowaniu, w sesji lub tokenie', 'DELETE działa dopiero po restarcie', 'Rola została w tabeli kursów'], 'Po odebraniu praw unieważnij sesję albo sprawdzaj role przy ważnych operacjach.'),
    54: Q('A', 'Nikt nie może odebrać roli ostatniemu administratorowi. Gdzie ta reguła?', ['W usłudze, w transakcji z blokadą', 'W mapperze ról', 'W nazwie tabeli', 'Tylko na stronie, przez ukryty przycisk'], 'Dwóch administratorów mogłoby odebrać role sobie nawzajem w tej samej chwili, stąd blokada.'),
    55: Q('C', 'Tag „Java” i „java” w tabeli tagów. Co zrobić?', ['Zostawić oba, to różne słowa', 'Usuwać duże litery przy każdym SELECT', 'Zapisywać w jednej postaci i dodać UNIQUE', 'Zabronić tagów'], 'Inaczej artykuły podzielą się na dwie grupy. Postać do pokazania można trzymać w osobnej kolumnie.'),
    56: Q('D', 'Łączysz tagi „js” i „javascript” w jeden. Co z powiązaniami?', ['Wystarczy usunąć tag js', 'Wystarczy zmienić nazwę js na javascript i usunąć stary javascript', 'Nic nie trzeba robić', 'Przenieść je, uważając na artykuły z oboma tagami, i usunąć js'], 'Prosty UPDATE wpadłby na powtórzoną parę tam, gdzie artykuł ma już oba tagi.'),
    57: Q('B', '„Osoby, które wybrały Javę, wybrały też…”. Od czego zacząć?', ['Od tabeli kursów posortowanej po liczbie wolnych miejsc', 'Od połączenia tabeli zapisy samej ze sobą po studencie', 'Od losowania trzech kursów', 'Od usunięcia Javy'], 'Pierwsza kopia ma kurs = Java, druga inne kursy tych samych osób. Potem GROUP BY i COUNT.'),
    58: Q('A', 'W takim połączeniu zabrakło b.kurs <> a.kurs. Co będzie na pierwszym miejscu?', ['Sama Java', 'Kurs bez uczestników', 'Najdroższy kurs', 'Nic, wynik będzie pusty'], 'Każdy, kto wybrał Javę, wybrał też Javę. Polecanie tego, co klient ma, wygląda słabo.'),
    59: Q('C', 'Produkt w trzech kategoriach. JOIN i lista produktów. Co zobaczysz?', ['Produkt raz, z trzema kategoriami', 'Produkt tylko w pierwszej kategorii', 'Ten sam produkt trzy razy', 'Błąd klucza'], 'Złóż wiersze mapą albo do filtrowania użyj EXISTS, które nie powtarza produktu.'),
    60: Q('D', 'Suma cen produktów po JOIN z kategoriami jest za duża. Czemu?', ['Ceny są w złej walucie', 'JOIN dodaje cenę kategorii do ceny produktu', 'SUM liczy też NULL', 'Produkt w dwóch kategoriach policzył się dwa razy'], 'Sumuj bez łączenia z kategoriami. W raporcie na kategorię to w porządku, ale kategorii nie wolno potem dodać do siebie.'),
    61: Q('B', 'enroll() rzuca wyjątek z kodem 23506 (PostgreSQL: 23503). Co to znaczy?', ['Student był już zapisany', 'Nie ma takiego studenta albo kursu', 'Hasło do bazy jest złe', 'Tabela jest pełna'], 'Nie wrzucaj tego do jednego worka z powtórką. Tu użytkownik ma dostać „nie ma takiego kursu”.'),
    62: Q('A', 'PostgreSQL: jak dodać parę i nic nie robić przy powtórce?', ['INSERT … ON CONFLICT DO NOTHING', 'INSERT OR ELSE', 'SELECT, a potem INSERT w pętli', 'UPDATE zapisy SET student = student'], 'Liczba zmienionych wierszy (1 lub 0) powie, czy dodano. W MySQL podobnie działa INSERT IGNORE, ale ukrywa też inne błędy.'),
    63: Q('C', 'W PostgreSQL łapiesz 23505 w środku transakcji i robisz dalej zapytania. Co się stanie?', ['Wszystko działa jak zwykle', 'Transakcja zatwierdzi się sama', 'Każde następne polecenie dostanie błąd do rollback', 'Powtórka zapisze się pod innym numerem'], 'Po błędzie transakcja jest przerwana. Użyj ON CONFLICT albo savepointu. H2 tak nie robi, więc test na H2 tego nie pokaże.'),
    64: Q('D', 'Jakie metody pasują do EnrollmentDao?', ['updateStudentName, deleteCourse', 'sendInvoice, printPdf', 'openWindow, readFile', 'enroll, unenroll, findCourses, findStudents'], 'DAO tabeli pośredniej zajmuje się tylko powiązaniami i ich odczytem.'),
    65: Q('B', 'Test unenroll: co sprawdzić oprócz zniknięcia zapisu?', ['Że zniknął też student', 'Że inne zapisy tego studenta i kursu zostały', 'Że tabela zapisy jest teraz całkiem pusta', 'Że trwało to 10 ms'], 'Zapomniany drugi warunek w WHERE wyjdzie tylko przy danych z kilkoma zapisami.'),
    66: Q('A', 'Zestaw danych do testu „ma oba kursy”:', ['Osoba z oboma, z jednym, z żadnym i z trzema', 'Jedna osoba z oboma kursami', 'Dwie osoby, obie z tymi dwoma kursami', 'Dwie osoby z oboma kursami'], 'Osoba z jednym kursem wykryje pomyłkę IN bez HAVING. Osoba z trzema wykryje zły warunek liczby.'),
    67: Q('C', 'API: jak zaprojektować zapis na kurs?', ['GET /zapisz?student=1&kurs=10', 'PUT /studenci/1 z całą bazą w treści', 'PUT /studenci/1/kursy/10', 'DELETE /kursy/10'], 'PUT powtórzony dwa razy daje ten sam stan, a to pasuje do pary. GET nie może niczego zmieniać.'),
    68: Q('D', 'DELETE /studenci/1/kursy/10, a zapisu już nie ma. Rozsądna odpowiedź?', ['500 i ślad stosu', '200 i lista wszystkich studentów', '409, bo ktoś był szybszy', '204 albo 404, byle zawsze tak samo'], 'Stan jest taki, jak chciał klient. Ważne, by zespół wybrał jedną zasadę i ją opisał.'),
    69: Q('B', 'Przełącznik „lubię to” z jednym adresem /toggle. Co się stanie po powtórzeniu prośby przez sieć?', ['Nic, druga prośba jest ignorowana', 'Polubienie zniknie', 'Będą dwa polubienia', 'Serwer się wyłączy'], 'Druga prośba odwraca pierwszą. Osobne „polub” i „cofnij” można bezpiecznie powtarzać.'),
    70: Q('A', 'Liczba polubień: COUNT przy każdym wejściu czy licznik we wpisie?', ['Zacznij od COUNT, licznik dodaj, gdy COUNT będzie za wolny', 'Zawsze licznik we wpisie, bez trzymania tabeli polubień', 'Licznik trzymany w przeglądarce', 'COUNT w pętli po użytkownikach'], 'Licznik trzeba zmieniać w tej samej transakcji co polubienie, inaczej się rozjedzie.'),
    71: Q('C', 'Kolejność tagów przy artykule ma znaczenie. Gdzie ją zapisać?', ['W tabeli tagów', 'W nazwie tagu, np. „1-java”', 'W tabeli pośredniej, w kolumnie kolejnosc', 'Nigdzie, baza pamięta kolejność INSERT'], 'Ten sam tag może być pierwszy w jednym artykule, a trzeci w innym. To dana pary.'),
    72: Q('D', 'Aktor i film: aktor może grać dwie role w jednym filmie. Jaki klucz?', ['(aktor)', '(film)', '(aktor, film)', '(aktor, film, rola)'], 'Para aktor i film nie wystarczy, bo Anna może być bliźniaczkami. Rola rozróżnia wiersze.'),
    73: Q('B', 'Ktoś dodał kolumnę imie do tabeli zapisy, „żeby nie robić JOIN”. Jaki jest skutek?', ['JOIN stanie się niemożliwy', 'Po zmianie imienia zostanie stare w zapisach', 'Klucz przestanie działać', 'Żaden, imiona się nie zmieniają'], 'Powtarzaj dane tylko świadomie, np. imię na świadectwie z dnia wydania.'),
    74: Q('A', 'Zapytanie z trzema JOIN dla jednego studenta trwa 2 s. Co sprawdzić?', ['Plan zapytania i indeksy na kluczach obcych', 'Długość imion i to, czy studentów nie jest za dużo', 'Kolor strony', 'Czy tabel nie jest za mało'], 'Trzy połączenia po indeksach to ułamki milisekundy. Skan dużej tabeli pośredniej to już sekundy.'),
    75: Q('C', 'Przy 1000 kursów do dodania jednemu studentowi co przyspieszy zapis?', ['Osobne połączenie na każdy kurs', 'Sprawdzenie exists przed każdym INSERT', 'Paczka (addBatch) w jednej transakcji', 'commit po każdym wierszu'], 'Mniej podróży i jeden commit. exists przed każdym podwoiłby liczbę zapytań.'),
    76: Q('D', 'equals w rekordzie Pair(student, course). Po co przy budowaniu tabelki?', ['Żeby pary same posortowały się w zbiorze', 'Żeby zapisać je do bazy', 'Żeby para miała numer', 'Żeby Set.contains(new Pair(1, 10)) działało'], 'Zwykła klasa bez equals i hashCode porównuje adresy, więc nowa para nigdy nie byłaby znaleziona.'),
    77: Q('B', 'Czy klasa Student powinna mieć pole List<Course>?', ['Zawsze, i w dodatku Course powinien mieć pełną listę studentów', 'Tylko gdy naprawdę jej potrzebujesz, zwykle wystarczy metoda DAO', 'Nigdy, Java nie zna list w klasach', 'Tak, ale tylko static'], 'Popularny kurs miałby w sobie tysiące osób, a każda z nich swoje kursy.'),
    78: Q('A', 'Po co pokazywać tylko różnice użytkownikowi przed zapisem: „usuniesz Javę”?', ['Żeby przypadkowe odznaczenie nie skasowało zapisu z oceną', 'Bo baza wymaga potwierdzenia przed każdym DELETE na kluczu', 'Żeby formularz był dłuższy', 'Bo Set nie zna kolejności'], 'Masz już oba zbiory, więc taki komunikat nic nie kosztuje.'),
    79: Q('C', 'Dwie osoby naraz edytują role Olka. Każda zapisuje swoją pełną listę. Co się stanie?', ['Listy się dodadzą', 'Baza zapyta, która jest ważniejsza', 'Druga cofnie zmiany pierwszej', 'Obie zostaną odrzucone'], 'Pomoże wersja przy użytkowniku. Osobne „dodaj rolę” i „usuń rolę” też zmniejszają ten kłopot.'),
    80: Q('D', 'Rola „redaktor działu Sport”. Czego brakuje w parze (użytkownik, rola)?', ['Hasła', 'Koloru', 'Numeru roli, bo tekst się nie liczy', 'Działu, więc trzeba trzeciej kolumny'], 'Powiązanie łączy tu trzy rzeczy: osobę, rolę i dział. Wszystkie trzy wchodzą do klucza.'),
    81: Q('B', 'zapisy.student ma typ VARCHAR, a studenci.id INT. Co może się stać?', ['Nic, baza zawsze sama zamieni typy i użyje indeksu bez strat', 'Klucz obcy może się nie dać założyć, a JOIN ominie indeks', 'Studenci dostaną nowe numery', 'Tekst zajmie mniej miejsca'], 'Typy po obu stronach powinny być takie same.'),
    82: Q('A', 'Co mówi NOT NULL na obu kolumnach tabeli pośredniej?', ['Że powiązanie zawsze ma obie strony', 'Że student musi mieć kurs', 'Że kurs nie może być pusty', 'Że tabela nie może być pusta'], 'Klucz główny i tak wymaga NOT NULL. Przy osobnym id trzeba to dopisać samemu.'),
    83: Q('C', '„Każdy student musi mieć co najmniej jeden kurs”. Kto tego przypilnuje?', ['Klucz obcy w zapisach', 'PRIMARY KEY na parze', 'Usługa, w transakcji zapisu i wypisu', 'JOIN'], 'Zwykłe klucze nie umieją wymusić „co najmniej jeden”. Zapisz studenta razem z pierwszym kursem.'),
    84: Q('D', 'Kurs jest odwołany, ale ma historię ocen. Najlepszy sposób?', ['Usunąć kurs razem z zapisami, bo nikt już do niego nie wróci', 'Usunąć tylko oceny', 'Zmienić tytuł na pusty', 'Oznaczyć kurs jako odwołany i nie pokazywać go w zapisach'], 'Oceny zostają, a nowych zapisów nie będzie. Regułę „nie na odwołany” sprawdza usługa.'),
    85: Q('B', 'LEFT JOIN zapisy i warunek WHERE z.kurs = 10. Szukasz też osób bez tego kursu. Co poprawić?', ['Zmienić LEFT na RIGHT', 'Przenieść warunek do ON', 'Dodać DISTINCT', 'Dodać LIMIT'], 'W WHERE warunek odrzuca wiersze z NULL. W ON zostają wszyscy studenci, a brak kursu widać jako NULL.'),
    86: Q('A', 'Lista kursów z zaznaczeniem „zapisany” dla Olka. Jedno zapytanie?', ['kursy LEFT JOIN zapisy ON kurs i student = ?', 'zapisy WHERE student = ?', 'kursy JOIN studenci', 'Osobne pytanie dla każdego kursu'], 'z.student IS NOT NULL mówi, czy zapis jest. Formularz dostaje wszystkie kursy naraz.'),
    87: Q('C', 'Metoda enroll oddaje boolean. Co znaczy false?', ['Awaria bazy', 'Brak kursu', 'Był już zapisany, więc nic nie dodano', 'Nie wiadomo, trzeba zgadywać'], 'Opisz to w umowie metody. Gdy odpowiedzi jest więcej, lepszy będzie enum.'),
    88: Q('D', 'Zapis kończy się: ZAPISANY, JUZ_BYL, BRAK_MIEJSC, NIE_MA_KURSU. Jaki typ wyniku?', ['boolean', 'int od 0 do 3', 'String bez opisu', 'enum'], 'switch na enum pokaże każdej odpowiedzi osobny komunikat, a kompilator pomoże niczego nie pominąć.'),
    89: Q('B', 'Lista oczekujących: gdy ktoś się wypisze, wchodzi pierwszy z kolejki. Co jest potrzebne?', ['Tylko COUNT', 'Kolejność zgłoszeń i jedna transakcja na wypis i wpis', 'Drugi kurs o tej samej nazwie i ręczne przenoszenie osób', 'Kaskada na studentach'], 'Kolejność trzymaj w danych (czas lub numer). Bez transakcji miejsce mógłby zająć ktoś spoza kolejki.'),
    90: Q('A', 'Zapytanie rekomendacji liczy się 4 s przy każdym wejściu. Co zrobić?', ['Policzyć je w nocy i zapisać wynik', 'Pokazywać pustą stronę przez 4 s', 'Uruchamiać je dwa razy naraz', 'Usunąć klucze obce'], 'Polecenia nie muszą być świeże co do sekundy. Czytasz wtedy gotową, małą tabelę.'),
    91: Q('C', 'Sprawdzasz uprawnienie przez JOIN: użytkownik, rola, prawo. Ile tabel pośrednich?', ['Żadnej', 'Jedna', 'Dwie: użytkownik–rola i rola–prawo', 'Trzy, po jednej na tabelę'], 'To dwie relacje wiele do wielu jedna za drugą. Prawa zmieniasz w roli, a nie u każdej osoby.'),
    92: Q('D', 'W zapytaniu o prawa to samo prawo wraca dwa razy. Czy to błąd danych?', ['Tak, zawsze', 'Tak, klucz złożony nie działa', 'Nie, bo JOIN losuje wiersze', 'Nie, może wynikać z dwóch ról użytkownika'], 'Dwie role mogą dawać to samo prawo. Tu DISTINCT albo Set jest w porządku.'),
    93: Q('B', 'Import: plik z 5000 par, część już jest w bazie. Jak wczytać?', ['Przerwać cały import przy pierwszej powtórce i zgłosić błąd', 'Dodać z pominięciem powtórek i pokazać, ile pominięto', 'Usunąć całą tabelę przed importem', 'Dodać wszystko bez kluczy'], 'Taki import można bezpiecznie puścić drugi raz. Numery, których nie ma, zapisz do raportu.'),
    94: Q('A', 'findStudents(kurs) oddaje imiona i e-maile. Kto może to zobaczyć?', ['Trzeba ustalić: np. tylko prowadzący tego kursu', 'Każdy, kto zna numer kursu', 'Każdy zalogowany, bo e-mail nie jest tajny', 'Nikt, nawet administrator'], 'Lista uczestników to dane osobowe. Sprawdzaj prawo w usłudze i oddawaj tylko potrzebne pola.'),
    95: Q('C', 'Dwie transakcje zapisują po dwa kursy: jedna blokuje 10, potem 20, druga 20, potem 10. Co grozi?', ['Podwójny zapis', 'Utrata kursów', 'Zakleszczenie: jedna zostanie przerwana', 'Nic, czekanie zawsze się skończy'], 'Blokuj kursy zawsze w tej samej kolejności, np. rosnąco po numerze.'),
    96: Q('D', 'Które zdanie o tabeli pośredniej jest prawdziwe?', ['Zawsze ma dokładnie dwie kolumny', 'Nie może mieć klucza głównego', 'Musi nazywać się tak jak obie tabele', 'Jest zwykłą tabelą i może mieć własne kolumny'], 'Dla bazy to tabela jak każda inna. Wyróżnia ją tylko to, że łączy dwie inne.'),
    97: Q('B', 'Kolega sprawdza limit kursów przez findCourses(id).size(). Co prostszego?', ['findAll() wszystkich zapisów', 'COUNT(*) na tabeli zapisy', 'Pętla po kursach', 'Pole static w Javie'], 'Tytuły nie są potrzebne, więc nie trzeba JOIN ani listy.'),
    98: Q('A', 'Co dzieje się z połączeniem studentów i kursów bez wspólnej tabeli: FROM studenci, kursy?', ['Każdy student z każdym kursem', 'Tylko prawdziwe zapisy', 'Pusty wynik', 'Błąd składni'], '3 studentów i 3 kursy dają 9 wierszy. O tym, kto naprawdę chodzi, wie tylko tabela zapisy.'),
    99: Q('C', 'Najbezpieczniejsza definicja tabeli zapisy to:', ['Dwie kolumny liczbowe bez reguł', 'Jedna kolumna tekstowa z parą', 'Dwa klucze obce i PRIMARY KEY na parze', 'Osobne id i nic więcej'], 'Baza sprawdzi wtedy, że obie strony istnieją i że para się nie powtarza.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Usunięcie powiązania usuwa obie strony', 'Powtórek w powiązaniach najlepiej pilnuje if w Javie, a nie klucz', 'Listę zawsze kasuj i twórz od nowa', 'Powiązanie to wiersz w trzeciej tabeli, a klucz na parze blokuje powtórki'], 'Dodajesz i usuwasz wiersze pośrednie, a studenci i kursy zostają na swoim miejscu.'),
  },
  grafiki: [
    { plik: 'q-oba', pytania: [6, 7, 8, 49], svg: ['tabele', { title: 'Kto ma Javę i SQL?',
      alt: 'AND w WHERE daje pusty wynik. IN daje Annę dwa razy i Olka. IN z HAVING COUNT równym 2 daje tylko Annę.',
      tables: [{ name: 'zapisy: Anna Java, Anna SQL, Olek Java', cols: ['zapytanie', 'wynik'], rows: [['kurs = Java AND kurs = SQL', 'nikt'], ['kurs IN (Java, SQL)', 'Anna, Anna, Olek'], ['… HAVING COUNT(*) = 2', 'Anna']], cell: { '0,1': 'no', '1,1': 'host', '2,1': 'ok' } }], note: 'WHERE widzi jeden wiersz, a HAVING całą grupę.' }] },
    { plik: 'q-powtorka', pytania: [4, 18, 19], svg: ['tabele', { title: 'Dwa szybkie kliknięcia „zapisz mnie”',
      alt: 'Bez klucza obie prośby widzą brak zapisu i dodają po wierszu. Z kluczem na parze druga dostaje kod 23505.',
      tables: [{ name: 'para (1, 10)', cols: ['krok', 'bez klucza', 'z kluczem na parze'], rows: [['A: czy jest?', 'nie ma', 'nie ma'], ['B: czy jest?', 'nie ma', 'nie ma'], ['A: INSERT', 'dodane', 'dodane'], ['B: INSERT', 'dodane drugi raz', 'odmowa 23505']], cell: { '3,1': 'no', '3,2': 'ok' } }], note: 'if w Javie nie widzi drugiej prośby, a baza tak.' }] },
    { plik: 'q-indeks', pytania: [25, 74], svg: ['tabele', { title: 'Klucz (student, kurs): komu pomaga?',
      alt: 'Klucz złożony pomaga przy pytaniu o studenta i o parę. Pytanie o sam kurs potrzebuje drugiego indeksu.',
      tables: [{ name: 'kolejność kolumn ma znaczenie', cols: ['pytanie', 'warunek', 'klucz'], rows: [['kursy studenta', 'student = 5', 'pomaga'], ['czy zapisany', 'student = 5 AND kurs = 10', 'pomaga'], ['osoby na kursie', 'kurs = 10', 'nie wystarczy']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'no' } }], note: 'Dodaj drugi indeks: (kurs, student).' }] },
    { plik: 'q-miejsca', pytania: [36, 37, 38], svg: ['tabele', { title: 'Ostatnie miejsce na kursie, dwie osoby',
      alt: 'Bez blokady obie osoby widzą 19 z 20 i zapisują się, więc jest 21. Z blokadą wiersza kursu druga czeka i widzi komplet.',
      tables: [{ name: '20 miejsc, 19 zajętych', cols: ['krok', 'bez blokady', 'FOR UPDATE na kursie'], rows: [['A liczy', '19', '19, blokuje kurs'], ['B liczy', '19', 'czeka'], ['A zapisuje', '20', '20 i commit'], ['B dalej', '21 osób', 'widzi 20: brak miejsc']], cell: { '3,1': 'no', '1,2': 'net', '3,2': 'ok' } }], note: 'Liczenie i zapis muszą być jedną kolejką.' }] },
    { plik: 'q-dane', pytania: [20, 21, 71, 73], svg: ['tabele', { title: 'Czyja to informacja?',
      alt: 'Imię należy do studenta, tytuł i liczba miejsc do kursu, a data zapisu i ocena do pary w tabeli zapisy.',
      tables: [{ name: 'gdzie zapisać?', cols: ['informacja', 'zależy od', 'tabela'], rows: [['imię', 'studenta', 'studenci'], ['tytuł, liczba miejsc', 'kursu', 'kursy'], ['data zapisu, ocena', 'studenta i kursu', 'zapisy']], cell: { '0,2': 'net', '1,2': 'net', '2,2': 'ok' } }], note: 'Zależy od obu? Miejsce jest w tabeli pośredniej.' }] },
  ],
};
