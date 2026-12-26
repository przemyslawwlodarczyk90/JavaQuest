// 08/15 Relacje w praktyce: gdzie stoi klucz obcy, 1:1, 1:N, N:M z danymi, kolejnosc zapisu i usuwania, drzewa, cykle, spojnosc par, migracje
const { P, tab, S, B, Q } = require('./_08_wspolne.cjs');
const szkola = `CREATE TABLE uczniowie (id INT PRIMARY KEY, imie VARCHAR(20) NOT NULL);
CREATE TABLE kursy (id INT PRIMARY KEY, nazwa VARCHAR(20) NOT NULL);
CREATE TABLE zapisy (uczen_id INT NOT NULL REFERENCES uczniowie (id), kurs_id INT NOT NULL REFERENCES kursy (id), ocena INT, PRIMARY KEY (uczen_id, kurs_id));
INSERT INTO uczniowie VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');
INSERT INTO kursy VALUES (1, 'Java'), (2, 'SQL'), (3, 'Go');
INSERT INTO zapisy VALUES (1, 1, 5), (1, 2, 4), (2, 2, 3);`;
const biblioteka = `CREATE TABLE autorzy (id INT PRIMARY KEY, nazwisko VARCHAR(20) NOT NULL);
CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(30) NOT NULL, autor_id INT NOT NULL REFERENCES autorzy (id));
INSERT INTO autorzy VALUES (1, 'Lem'), (2, 'Tokarczuk'), (3, 'Nowak');
INSERT INTO ksiazki VALUES (1, 'Solaris', 1), (2, 'Cyberiada', 1), (3, 'Bieguni', 2);`;
const ucz = tab('uczniowie', 'id INT, imie VARCHAR(20)', [[1, 'Ala'], [2, 'Olek'], [3, 'Ewa']]);
const kur = tab('kursy', 'id INT, nazwa VARCHAR(20)', [[1, 'Java'], [2, 'SQL'], [3, 'Go']]);
const zap = tab('zapisy', 'uczen_id INT, kurs_id INT', [[1, 1], [1, 2], [2, 2]]);
const kat = tab('kategorie', 'id INT, nazwa VARCHAR(20), rodzic_id INT', [[1, 'Dom', null], [2, 'Kuchnia', 1], [3, 'Garnki', 2], [4, 'Ogród', null]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Uczeń zapisuje się na trzy kursy, kurs ma trzydziestu uczniów, a każdy uczeń ma jedną legitymację. Trzeba to zapisać tak, żeby baza sama pilnowała powiązań. Nauczysz się wybrać miejsce klucza obcego, zapisywać i usuwać powiązane wiersze oraz naprawiać układ, który okazał się za ciasny.' },
    { naglowek: 'Czym są relacje między tabelami', nowyNaglowek: 'Relacja to klucz obcy', tekst: 'Klucz obcy to kolumna z numerem wiersza w innej tabeli. Baza sprawdza, czy taki wiersz istnieje. Zadaj dwa pytania: ile B może mieć jedno A? Ile A może mieć jedno B? Odpowiedzi dają jeden do jednego (1:1), jeden do wielu (1:N) albo wiele do wielu (N:M).' },
    { naglowek: 'Cztery relacje jako różne rodzaje związków', nowyNaglowek: 'Metka, legitymacja i lista zapisów', tekst: 'Na każdym dziecięcym plecaku jest metka z numerem dziecka. Dziecko może mieć trzy plecaki, ale plecak ma jedną metkę: to 1:N. Legitymacja jest jedna na osobę: 1:1. A zajęcia mają osobną listę zapisów, bo dziecko chodzi na kilka, a na każde chodzi wiele dzieci: N:M.' },
    { naglowek: 'Gdzie fizycznie żyje klucz obcy w każdym typie relacji', nowyNaglowek: 'Gdzie stoi klucz obcy?', tekst: 'Klucz trafia tam, gdzie wystarczy jedna wartość:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Trzy relacje, trzy miejsca na klucz obcy',
      alt: 'Jeden do wielu: klucz obcy w tabeli po stronie wielu. Jeden do jednego: klucz obcy z UNIQUE lub jako klucz główny. Wiele do wielu: osobna tabela z dwoma kluczami obcymi.',
      rows: [{ name: '1:N autor, książki', desc: 'ksiazki.autor_id, wartości mogą się powtarzać', tag: '1 klucz', tone: 'net' }, { name: '1:1 osoba, profil', desc: 'profile.osoba_id jest też kluczem głównym', tag: 'bez powtórek', tone: 'vio' }, { name: 'N:M uczeń, kurs', desc: 'tabela zapisy: uczen_id i kurs_id', tag: '2 klucze', tone: 'ok' }], note: 'Autor nie może mieć kolumny ksiazka_id, bo książek jest wiele.' }] } },
    { naglowek: 'Relacja 1:1 — users ↔ user_profiles', nowyNaglowek: 'Praktyka: 1:N i 1:1', tekst: 'Różnica to jedno ograniczenie. Bez niego osoba mogłaby mieć dwa profile:', kod: `CREATE TABLE ksiazki (
    id       INT PRIMARY KEY,
    tytul    VARCHAR(100) NOT NULL,
    autor_id INT NOT NULL REFERENCES autorzy (id)    -- 1:N, autor_id może się powtarzać
);
CREATE INDEX ix_ksiazki_autor ON ksiazki (autor_id);

CREATE TABLE profile (
    osoba_id INT PRIMARY KEY REFERENCES osoby (id),  -- 1:1, klucz główny się nie powtórzy
    opis     VARCHAR(500)
);` },
    { naglowek: 'Relacja N:M — tabela pośrednia products_categories', nowyNaglowek: 'Praktyka: N:M', tekst: 'Jeden wiersz tabeli pośredniej to jedno powiązanie. Może mieć własne dane, np. ocenę:', kod: `CREATE TABLE zapisy (
    uczen_id INT NOT NULL REFERENCES uczniowie (id) ON DELETE CASCADE,
    kurs_id  INT NOT NULL REFERENCES kursy (id),
    ocena    INT,
    PRIMARY KEY (uczen_id, kurs_id)                  -- nikt nie zapisze się dwa razy
);
CREATE INDEX ix_zapisy_kurs ON zapisy (kurs_id);     -- szukanie od strony kursu

SELECT u.imie, k.nazwa, z.ocena
FROM uczniowie u
JOIN zapisy z ON z.uczen_id = u.id
JOIN kursy k  ON k.id = z.kurs_id
ORDER BY u.imie, k.nazwa;` },
    { naglowek: 'Jak zaimplementować relację N:M z zapytaniem odczytującym', nowyNaglowek: 'N:M na danych', tekst: 'Ala chodzi na Javę i SQL, Olek na SQL:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'uczniowie, zapisy i kursy',
      alt: 'Uczniowie: 1 Ala, 2 Olek. Zapisy: 1 z 1, 1 z 2, 2 z 2. Kursy: 1 Java, 2 SQL. Trzy wiersze zapisów to trzy powiązania.',
      tables: [{ name: 'uczniowie', cols: ['id', 'imie'], rows: [[1, 'Ala'], [2, 'Olek']], mark: { 0: 'net', 1: 'host' } }, { name: 'zapisy', cols: ['uczen_id', 'kurs_id'], rows: [[1, 1], [1, 2], [2, 2]], mark: { 0: 'net', 1: 'net', 2: 'host' }, tone: 'vio' }, { name: 'kursy', cols: ['id', 'nazwa'], rows: [[1, 'Java'], [2, 'SQL']], tone: 'ok' }], note: 'Ani uczeń, ani kurs nie wie o drugim. Wie tylko tabela zapisów.' }] } },
    { naglowek: 'Integralność referencyjna w akcji', nowyNaglowek: 'Praktyka: kolejność zapisu i usuwania', tekst: 'Najpierw wiersz, na który wskazujesz. Przy usuwaniu odwrotnie. Całość w jednej transakcji:', kod: `connection.setAutoCommit(false);
try (PreparedStatement author = connection.prepareStatement(
        "INSERT INTO autorzy (nazwisko) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
    author.setString(1, "Lem");
    author.executeUpdate();
    try (ResultSet keys = author.getGeneratedKeys()) {
        keys.next();
        addBook(connection, "Solaris", keys.getInt(1));   // numer nadany przez bazę
    }
    connection.commit();
} catch (SQLException e) {
    connection.rollback();                                // nie zostanie autor bez książki
    throw e;
}

-- usuwanie: najpierw książki, potem autor
DELETE FROM ksiazki WHERE autor_id = 1;
DELETE FROM autorzy WHERE id = 1;` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zamówienie i jego pozycje.\n- Role użytkowników, tagi artykułów, ulubione produkty.\n- Kategorie w kategoriach, odpowiedzi na komentarze.\n- `@OneToMany` i `@ManyToMany` w Hibernate opisują dokładnie te same układy.' },
    { naglowek: 'Pułapka: relacja N:M zamodelowana jako 1:N przez pomyłkę', nowyNaglowek: 'Pułapki', tekst: '- „Produkt ma jedną kategorię” bywa prawdą tylko do pierwszej promocji.\n- 1:1 bez `UNIQUE` to w rzeczywistości 1:N.\n- PostgreSQL i Oracle nie zakładają indeksu na kluczu obcym.\n- Klucz obcy bez `NOT NULL` pozwala na wiersz bez rodzica.\n- Drzewo może się zapętlić: A pod B, a B pod A. Klucz obcy tego nie wykryje.\n- Baza nie zapewni „co najmniej jednej pozycji w zamówieniu”.' },
    { naglowek: 'N:M błędnie zamodelowana jako 1:N', nowyNaglowek: 'Źle: jedno miejsce na wiele kategorii', tekst: 'Każda z tych prób kończy się kłopotem:', kod: `CREATE TABLE produkty (
    id           INT PRIMARY KEY,
    kategoria_id INT REFERENCES kategorie (id)      -- tylko jedna
);

kategoria1_id INT, kategoria2_id INT                -- a trzecia? i gdzie szukać?

INSERT INTO produkty VALUES (1, 'lampka', 5), (2, 'lampka', 8);   -- dwa stany magazynu jednej lampki` },
    { naglowek: 'Naprawa: tabela pośrednia dla prawdziwej relacji N:M', nowyNaglowek: 'Dobrze: przenieś dane i sprawdź', tekst: 'Zmiana działającej bazy to kilka kroków, a stara kolumna znika na końcu:', kod: `CREATE TABLE produkt_kategoria (
    produkt_id   INT NOT NULL REFERENCES produkty (id) ON DELETE CASCADE,
    kategoria_id INT NOT NULL REFERENCES kategorie (id),
    PRIMARY KEY (produkt_id, kategoria_id)
);
INSERT INTO produkt_kategoria
SELECT id, kategoria_id FROM produkty WHERE kategoria_id IS NOT NULL;

SELECT COUNT(kategoria_id) FROM produkty;           -- obie liczby muszą być równe
SELECT COUNT(*) FROM produkt_kategoria;

ALTER TABLE produkty DROP COLUMN kategoria_id;      -- gdy nowa wersja aplikacji już działa` },
    { naglowek: 'Kiedy który typ relacji', nowyNaglowek: 'Jak wybrać?', tekst: '- Jeden rodzic, wiele dzieci: 1:N, klucz u dziecka.\n- Dane rzadkie, duże lub poufne, po jednym na osobę: 1:1.\n- Po obu stronach „wiele”: N:M z tabelą pośrednią.\n- Powiązanie ma datę, ocenę albo ilość: tabela pośrednia z własną nazwą, np. „wypożyczenia”.\n- Nie wiesz, czy będzie jedno, czy wiele? Zapytaj o wyjątki, zanim powstanie tabela.' },
    { naglowek: 'Podsumowanie', tekst: 'Zapytaj w obie strony: ile może mieć jedno, a ile drugie. Klucz obcy postaw po stronie „wiele”, dla 1:1 dodaj zakaz powtórek, a dla N:M zrób osobną tabelę z kluczem z pary. Zapisuj od rodzica do dziecka, usuwaj odwrotnie. Resztę wierszy bez pary odrzuci sama baza.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zapisz osoby i profile jako 1:1. Sprawdź drugi profil tej samej osoby i osobę bez profilu.', hint: 'osoba_id jako klucz główny i obcy. LEFT JOIN pokaże brak profilu.', solution: P(`CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(20) NOT NULL);
CREATE TABLE profile (osoba_id INT PRIMARY KEY REFERENCES osoby (id), opis VARCHAR(50));
INSERT INTO osoby VALUES (1, 'Ala'), (2, 'Olek');`, `System.out.println("profil Ali: " + db.attempt("INSERT INTO profile VALUES (1, 'lubi SQL')"));
System.out.println("drugi profil Ali: " + db.attempt("INSERT INTO profile VALUES (1, 'lubi koty')")); // 23505
System.out.println("profil nikogo: " + db.attempt("INSERT INTO profile VALUES (9, 'duch')"));          // 23506
db.show("SELECT o.imie, COALESCE(p.opis, 'brak profilu') AS opis FROM osoby o LEFT JOIN profile p ON p.osoba_id = o.id ORDER BY o.id");`) },
    2: { prompt: 'Zapisz autorów i książki jako 1:N. Wypisz książki z autorami oraz liczbę książek każdego, także zero.', hint: 'Klucz obcy w książkach. COUNT(k.id) po LEFT JOIN.', solution: P(biblioteka, `db.show("SELECT k.tytul, a.nazwisko FROM ksiazki k JOIN autorzy a ON a.id = k.autor_id ORDER BY k.tytul");
db.show("SELECT a.nazwisko, COUNT(k.id) AS ksiazek FROM autorzy a LEFT JOIN ksiazki k ON k.autor_id = a.id GROUP BY a.id, a.nazwisko ORDER BY a.id"); // Lem 2, Tokarczuk 1, Nowak 0`) },
    3: { prompt: 'Zrób cztery próby złamania klucza obcego: dodanie, zmiana, usunięcie rodzica i jego tabeli. Zapisz kody błędów.', hint: 'INSERT i UPDATE dziecka, DELETE i DROP rodzica.', solution: P(biblioteka, `System.out.println("książka nieznanego autora: " + db.attempt("INSERT INTO ksiazki VALUES (9, 'Widmo', 99)")); // 23506
System.out.println("zmiana na nieznanego: " + db.attempt("UPDATE ksiazki SET autor_id = 99 WHERE id = 1"));     // 23506
System.out.println("usunięcie Lema: " + db.attempt("DELETE FROM autorzy WHERE id = 1"));                         // 23503
System.out.println("usunięcie tabeli: " + db.attempt("DROP TABLE autorzy"));                                       // 90107
System.out.println("usunięcie Nowaka: " + db.attempt("DELETE FROM autorzy WHERE id = 3"));                       // przyjęte, nie ma książek`) },
    4: { prompt: 'Zapisz uczniów na kursy. Wypisz kursy Ali, uczniów SQL i sprawdź podwójny zapis.', hint: 'Dwa złączenia przez zapisy, raz z filtrem na ucznia, raz na kurs.', solution: P(szkola, `db.show("SELECT k.nazwa FROM kursy k JOIN zapisy z ON z.kurs_id = k.id WHERE z.uczen_id = 1 ORDER BY k.nazwa");                                             // Java, SQL
db.show("SELECT u.imie FROM uczniowie u JOIN zapisy z ON z.uczen_id = u.id JOIN kursy k ON k.id = z.kurs_id WHERE k.nazwa = 'SQL' ORDER BY u.imie"); // Ala, Olek
System.out.println("jeszcze raz: " + db.attempt("INSERT INTO zapisy VALUES (1, 1, NULL)")); // 23505`) },
    5: { prompt: 'Pracownik może nie mieć działu. Porównaj klucz obcy z NULL i z NOT NULL oraz wypisz osoby bez działu.', hint: 'NULL w kluczu obcym nie jest sprawdzany. ALTER TABLE … SET NOT NULL uda się dopiero po uzupełnieniu.', solution: P(`CREATE TABLE dzialy (id INT PRIMARY KEY, nazwa VARCHAR(20)); CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(20), dzial_id INT REFERENCES dzialy (id));
INSERT INTO dzialy VALUES (1, 'sprzedaż'); INSERT INTO pracownicy VALUES (1, 'Ala', 1), (2, 'Olek', NULL);`, `db.show("SELECT imie FROM pracownicy WHERE dzial_id IS NULL"); // Olek
System.out.println("obowiązkowy dział: " + db.attempt("ALTER TABLE pracownicy ALTER COLUMN dzial_id SET NOT NULL")); // 90081
System.out.println("uzupełnione: " + db.change("UPDATE pracownicy SET dzial_id = 1 WHERE dzial_id IS NULL"));
System.out.println("obowiązkowy dział: " + db.attempt("ALTER TABLE pracownicy ALTER COLUMN dzial_id SET NOT NULL")); // przyjęte`) },
    6: { prompt: 'Dodaj autora i dwie jego książki w jednej transakcji, z numerem nadanym przez bazę. Błąd ma cofnąć całość.', hint: 'RETURN_GENERATED_KEYS, commit i rollback.', solution: P(`CREATE TABLE autorzy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwisko VARCHAR(20) NOT NULL);
CREATE TABLE ksiazki (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tytul VARCHAR(30) NOT NULL, autor_id INT NOT NULL REFERENCES autorzy (id));`, `System.out.println("Lem: " + add(db.connection, "Lem", Arrays.asList("Solaris", "Cyberiada")));
System.out.println("Nowak: " + add(db.connection, "Nowak", Arrays.asList("Pierwsza", null))); // druga bez tytułu
db.show("SELECT a.nazwisko, COUNT(k.id) AS ksiazek FROM autorzy a LEFT JOIN ksiazki k ON k.autor_id = a.id GROUP BY a.id, a.nazwisko"); // tylko Lem 2`, `static String add(Connection connection, String name, List<String> titles) throws SQLException {
    connection.setAutoCommit(false);
    try (PreparedStatement author = connection.prepareStatement("INSERT INTO autorzy (nazwisko) VALUES (?)", Statement.RETURN_GENERATED_KEYS);
         PreparedStatement book = connection.prepareStatement("INSERT INTO ksiazki (tytul, autor_id) VALUES (?, ?)")) {
        author.setString(1, name);
        author.executeUpdate();
        int id;
        try (ResultSet keys = author.getGeneratedKeys()) {
            keys.next();
            id = keys.getInt(1);
        }
        for (String title : titles) {
            book.setString(1, title);
            book.setInt(2, id);
            book.executeUpdate();
        }
        connection.commit();
        return "zapisane";
    } catch (SQLException e) {
        connection.rollback();
        return "cofnięte, kod " + e.getSQLState();
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    7: { prompt: 'Ekran „wybierz kursy”: porównaj zaznaczone z zapisanymi, dodaj brakujące i usuń odznaczone. Oceny mają zostać.', hint: 'Dwa zbiory w Javie: nowe minus stare i stare minus nowe.', solution: P(szkola, `save(db.connection, 1, Set.of(2, 3)); // Ala rezygnuje z Javy, zostaje SQL, dochodzi Go
db.show("SELECT k.nazwa, z.ocena FROM zapisy z JOIN kursy k ON k.id = z.kurs_id WHERE z.uczen_id = 1 ORDER BY k.nazwa"); // Go null, SQL 4
// Usunięcie wszystkiego i dodanie od nowa skasowałoby ocenę z SQL.`, `static void save(Connection connection, int student, Set<Integer> wanted) throws SQLException {
    Set<Integer> current = new TreeSet<>();
    try (PreparedStatement query = connection.prepareStatement("SELECT kurs_id FROM zapisy WHERE uczen_id = ?")) {
        query.setInt(1, student);
        try (ResultSet rows = query.executeQuery()) {
            while (rows.next()) current.add(rows.getInt(1));
        }
    }
    Set<Integer> toAdd = new TreeSet<>(wanted);
    toAdd.removeAll(current);
    Set<Integer> toRemove = new TreeSet<>(current);
    toRemove.removeAll(wanted);
    System.out.println("dodaj " + toAdd + ", usuń " + toRemove);
    connection.setAutoCommit(false);
    try {
        change(connection, "INSERT INTO zapisy (uczen_id, kurs_id) VALUES (?, ?)", student, toAdd);
        change(connection, "DELETE FROM zapisy WHERE uczen_id = ? AND kurs_id = ?", student, toRemove);
        connection.commit();
    } catch (SQLException e) {
        connection.rollback();
        throw e;
    } finally {
        connection.setAutoCommit(true);
    }
}

static void change(Connection connection, String sql, int student, Set<Integer> courses) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int course : courses) {
            statement.setInt(1, student);
            statement.setInt(2, course);
            statement.executeUpdate();
        }
    }
}

`) },
    8: { prompt: 'Zapisz kategorie w kategoriach. Wypisz ścieżkę każdej, np. „Dom > Kuchnia > Garnki”.', hint: 'rodzic_id wskazuje tę samą tabelę. WITH RECURSIVE zaczyna od wierszy bez rodzica.', solution: P(`CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(20) NOT NULL, rodzic_id INT REFERENCES kategorie (id));
INSERT INTO kategorie VALUES (1, 'Dom', NULL); INSERT INTO kategorie VALUES (2, 'Kuchnia', 1); INSERT INTO kategorie VALUES (3, 'Garnki', 2); INSERT INTO kategorie VALUES (4, 'Ogród', NULL);`, `db.show("""
        WITH RECURSIVE drzewo(id, sciezka) AS (
            SELECT id, CAST(nazwa AS VARCHAR(200)) FROM kategorie WHERE rodzic_id IS NULL
            UNION ALL
            SELECT k.id, d.sciezka || ' > ' || k.nazwa FROM kategorie k JOIN drzewo d ON k.rodzic_id = d.id)
        SELECT sciezka FROM drzewo ORDER BY sciezka"""); // Dom, Dom > Kuchnia, Dom > Kuchnia > Garnki, Ogród`) },
    9: { prompt: 'Usuń autora razem z książkami: ręcznie w dobrej kolejności, a potem przez CASCADE. Podaj, ile wierszy zgłosi DELETE.', hint: 'Licznik DELETE nie obejmuje wierszy usuniętych kaskadą.', solution: P(biblioteka, `System.out.println("książki: " + db.change("DELETE FROM ksiazki WHERE autor_id = 1") + ", autor: " + db.change("DELETE FROM autorzy WHERE id = 1")); // 2 i 1
db.run("""
        CREATE TABLE koszyki (id INT PRIMARY KEY);
        CREATE TABLE pozycje (id INT PRIMARY KEY, koszyk_id INT NOT NULL REFERENCES koszyki (id) ON DELETE CASCADE);
        INSERT INTO koszyki VALUES (1); INSERT INTO pozycje VALUES (1, 1), (2, 1), (3, 1)""");
System.out.println("koszyk: " + db.change("DELETE FROM koszyki WHERE id = 1")); // 1, choć zniknęły też trzy pozycje
db.show("SELECT COUNT(*) AS pozycji FROM pozycje"); // 0`) },
    10: { prompt: 'Pokaż, że 1:1 bez UNIQUE jest naprawdę 1:N. Znajdź powtórki, usuń starsze i dodaj ograniczenie.', hint: 'Zostaw wiersz o największym id w grupie.', solution: P(`CREATE TABLE osoby (id INT PRIMARY KEY); CREATE TABLE legitymacje (id INT PRIMARY KEY, osoba_id INT NOT NULL REFERENCES osoby (id), numer VARCHAR(10));
INSERT INTO osoby VALUES (1), (2); INSERT INTO legitymacje VALUES (1, 1, 'A1'), (2, 1, 'A2'), (3, 2, 'B1');`, `String rule = "ALTER TABLE legitymacje ADD CONSTRAINT uq_leg_osoba UNIQUE (osoba_id)";
System.out.println("ograniczenie: " + db.attempt(rule)); // odrzucone, są powtórki
db.show("SELECT osoba_id, COUNT(*) AS ile FROM legitymacje GROUP BY osoba_id HAVING COUNT(*) > 1"); // 1 2
System.out.println("usunięte: " + db.change("DELETE FROM legitymacje WHERE id NOT IN (SELECT MAX(id) FROM legitymacje GROUP BY osoba_id)")); // 1
System.out.println("ograniczenie: " + db.attempt(rule)); // przyjęte
System.out.println("druga legitymacja: " + db.attempt("INSERT INTO legitymacje VALUES (4, 2, 'B2')")); // 23505`) },
    11: { prompt: 'Produkt miał jedną kategorię, teraz ma mieć wiele. Przenieś dane, sprawdź liczby i dopiero wtedy usuń kolumnę.', hint: 'INSERT … SELECT, dwa COUNT, DROP CONSTRAINT i DROP COLUMN.', solution: P(`CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(20));
CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), kategoria_id INT, CONSTRAINT fk_prod_kat FOREIGN KEY (kategoria_id) REFERENCES kategorie (id));
INSERT INTO kategorie VALUES (1, 'dom'), (2, 'prezenty'); INSERT INTO produkty VALUES (1, 'lampka', 1), (2, 'kubek', 1), (3, 'karta', NULL);`, `db.run("""
        CREATE TABLE produkt_kategoria (
            produkt_id INT NOT NULL REFERENCES produkty (id) ON DELETE CASCADE,
            kategoria_id INT NOT NULL REFERENCES kategorie (id),
            PRIMARY KEY (produkt_id, kategoria_id))""");
int moved = db.change("INSERT INTO produkt_kategoria SELECT id, kategoria_id FROM produkty WHERE kategoria_id IS NOT NULL");
int expected;
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT COUNT(kategoria_id) FROM produkty")) {
    rows.next();
    expected = rows.getInt(1);
}
System.out.println("przeniesione " + moved + " z " + expected); // 2 z 2
if (moved != expected) throw new IllegalStateException("Nie usuwam starej kolumny");
db.run("ALTER TABLE produkty DROP CONSTRAINT fk_prod_kat; ALTER TABLE produkty DROP COLUMN kategoria_id");
db.run("INSERT INTO produkt_kategoria VALUES (1, 2)"); // lampka także na prezent
db.show("SELECT p.nazwa, LISTAGG(k.nazwa, ', ') WITHIN GROUP (ORDER BY k.nazwa) AS kategorie FROM produkty p LEFT JOIN produkt_kategoria x ON x.produkt_id = p.id LEFT JOIN kategorie k ON k.id = x.kategoria_id GROUP BY p.id, p.nazwa ORDER BY p.id"); // karta null, kubek dom, lampka dom, prezenty`) },
    12: { prompt: 'Policz średnią ocen ucznia i kursu z tabeli zapisów. Uwzględnij zapisy jeszcze bez oceny.', hint: 'AVG pomija NULL. COUNT(*) i COUNT(ocena) to różne liczby.', solution: P(szkola + "\nINSERT INTO zapisy VALUES (3, 2, NULL);", `db.show("SELECT u.imie, COUNT(*) AS kursow, COUNT(z.ocena) AS ocen, ROUND(AVG(z.ocena), 1) AS srednia FROM uczniowie u JOIN zapisy z ON z.uczen_id = u.id GROUP BY u.id, u.imie ORDER BY u.id"); // Ala 2 2 4.5, Olek 1 1 3.0, Ewa 1 0 null
db.show("SELECT k.nazwa, COUNT(z.uczen_id) AS uczniow, ROUND(AVG(z.ocena), 1) AS srednia FROM kursy k LEFT JOIN zapisy z ON z.kurs_id = k.id GROUP BY k.id, k.nazwa ORDER BY k.id"); // Java 1, SQL 3, Go 0`) },
    13: { prompt: 'Zadbaj, by adres dostawy należał do klienta z tego samego zamówienia. Pokaż, że zwykły klucz obcy tego nie sprawdza.', hint: 'Klucz obcy z pary (klient_id, adres_id) do UNIQUE (klient_id, id) w adresach.', solution: P(`CREATE TABLE adresy (id INT PRIMARY KEY, klient_id INT NOT NULL, miasto VARCHAR(20), UNIQUE (klient_id, id));
CREATE TABLE zam_slabe (nr INT PRIMARY KEY, klient_id INT NOT NULL, adres_id INT REFERENCES adresy (id));
CREATE TABLE zam_dobre (nr INT PRIMARY KEY, klient_id INT NOT NULL, adres_id INT, FOREIGN KEY (klient_id, adres_id) REFERENCES adresy (klient_id, id));
INSERT INTO adresy VALUES (1, 1, 'Opole'), (2, 2, 'Łódź');`, `System.out.println("cudzy adres, zwykły klucz: " + db.attempt("INSERT INTO zam_slabe VALUES (10, 1, 2)")); // przyjęte: paczka Ali pojedzie do Olka
System.out.println("cudzy adres, klucz z pary: " + db.attempt("INSERT INTO zam_dobre VALUES (10, 1, 2)")); // 23506
System.out.println("własny adres: " + db.attempt("INSERT INTO zam_dobre VALUES (10, 1, 1)"));
System.out.println("bez adresu: " + db.attempt("INSERT INTO zam_dobre VALUES (11, 1, NULL)")); // przyjęte: NULL w parze wyłącza sprawdzanie`) },
    14: { prompt: 'Zapisz znajomości tak, by para Ala–Olek była w bazie raz, bez względu na to, kto kogo zaprosił.', hint: 'CHECK (a_id < b_id). Przy zapisie ustaw mniejszy numer jako pierwszy.', solution: P(`CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(20)); INSERT INTO osoby VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');
CREATE TABLE znajomi (a_id INT NOT NULL REFERENCES osoby (id), b_id INT NOT NULL REFERENCES osoby (id), PRIMARY KEY (a_id, b_id), CHECK (a_id < b_id));`, `for (int[] pair : List.of(new int[]{2, 1}, new int[]{1, 2}, new int[]{3, 1}, new int[]{3, 3})) {
    int a = Math.min(pair[0], pair[1]), b = Math.max(pair[0], pair[1]);
    System.out.println(pair[0] + " i " + pair[1] + ": " + db.attempt("INSERT INTO znajomi VALUES (" + a + ", " + b + ")")); // przyjęte, 23505, przyjęte, 23513
}
db.show("""
        SELECT o.imie FROM znajomi z JOIN osoby o ON o.id = CASE WHEN z.a_id = 1 THEN z.b_id ELSE z.a_id END
        WHERE z.a_id = 1 OR z.b_id = 1 ORDER BY o.imie"""); // znajomi Ali: Ewa, Olek`) },
    15: { prompt: 'Zapisz obserwowanie profili: Ala może obserwować Olka, a on jej nie. Policz obserwujących i znajdź wzajemne pary.', hint: 'Tu kierunek ma znaczenie. Wzajemność to wiersz w drugą stronę.', solution: P(`CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(20)); INSERT INTO osoby VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa');
CREATE TABLE obserwuje (kto INT REFERENCES osoby (id), kogo INT REFERENCES osoby (id), PRIMARY KEY (kto, kogo), CHECK (kto <> kogo));
INSERT INTO obserwuje VALUES (1, 2), (2, 1), (3, 2);`, `db.show("SELECT o.imie, COUNT(x.kto) AS obserwujacych FROM osoby o LEFT JOIN obserwuje x ON x.kogo = o.id GROUP BY o.id, o.imie ORDER BY o.id"); // Ala 1, Olek 2, Ewa 0
db.show("SELECT a.kto, a.kogo FROM obserwuje a JOIN obserwuje b ON b.kto = a.kogo AND b.kogo = a.kto WHERE a.kto < a.kogo"); // 1 2`) },
    16: { prompt: 'Zapisz zamówienie z pozycjami i ceną z chwili zakupu. Podnieś cenę produktu i sprawdź, że stara suma się nie zmieniła.', hint: 'Tabela pośrednia ma ilość i cenę.', solution: P(`CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient VARCHAR(20)); CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT);
CREATE TABLE pozycje (nr INT NOT NULL REFERENCES zamowienia (nr) ON DELETE CASCADE, produkt_id INT NOT NULL REFERENCES produkty (id), sztuk INT NOT NULL CHECK (sztuk > 0), cena INT NOT NULL, PRIMARY KEY (nr, produkt_id));
INSERT INTO zamowienia VALUES (10, 'Ala'); INSERT INTO produkty VALUES (1, 'szal', 45), (2, 'beret', 25);
INSERT INTO pozycje SELECT 10, id, 2, cena FROM produkty;`, `String total = "SELECT SUM(x.sztuk * x.cena) AS zaplacone, SUM(x.sztuk * p.cena) AS wg_dzisiejszych FROM pozycje x JOIN produkty p ON p.id = x.produkt_id WHERE x.nr = 10";
db.show(total); // 140 | 140
db.run("UPDATE produkty SET cena = 60 WHERE id = 1");
db.show(total); // 140 | 170
System.out.println("usunięcie kupionego produktu: " + db.attempt("DELETE FROM produkty WHERE id = 1")); // 23503`) },
    17: { prompt: 'Przenieś kategorię pod inną, ale nie pozwól zrobić pętli. Sprawdź przeniesienie rodzica pod jego wnuka.', hint: 'Idź od nowego rodzica w górę. Jeśli trafisz na przenoszoną kategorię, odmów.', solution: P(`CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(20), rodzic_id INT REFERENCES kategorie (id));
INSERT INTO kategorie VALUES (1, 'Dom', NULL); INSERT INTO kategorie VALUES (2, 'Kuchnia', 1); INSERT INTO kategorie VALUES (3, 'Garnki', 2); INSERT INTO kategorie VALUES (4, 'Ogród', NULL);`, `System.out.println("Dom pod Garnki: " + move(db, 1, 3));   // odmowa
System.out.println("Garnki pod Ogród: " + move(db, 3, 4)); // przeniesione
System.out.println("sama baza: " + db.attempt("UPDATE kategorie SET rodzic_id = 2 WHERE id = 1")); // przyjęte, choć powstała pętla Dom i Kuchnia`, `static String move(Db db, int id, int newParent) throws SQLException {
    Integer current = newParent;
    while (current != null) {
        if (current == id) return "odmowa, powstałaby pętla";
        try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT rodzic_id FROM kategorie WHERE id = " + current)) {
            if (!rows.next()) return "nie ma kategorii " + current;
            current = rows.getObject(1, Integer.class);
        }
    }
    db.change("UPDATE kategorie SET rodzic_id = " + newParent + " WHERE id = " + id);
    return "przeniesione";
}

`) },
    18: { prompt: 'Dodaj klucz obcy do starej tabeli, w której są już błędne numery. Znajdź je, przenieś do osobnej tabeli i załóż klucz.', hint: 'Baza sprawdza istniejące wiersze. Nie kasuj danych bez śladu.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY); INSERT INTO klienci VALUES (1), (2);
CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT); INSERT INTO zamowienia VALUES (10, 1), (11, 77), (12, 2), (13, NULL);`, `String key = "ALTER TABLE zamowienia ADD CONSTRAINT fk_zam_klient FOREIGN KEY (klient_id) REFERENCES klienci (id)";
String broken = " FROM zamowienia z WHERE z.klient_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM klienci k WHERE k.id = z.klient_id)";
System.out.println("klucz: " + db.attempt(key)); // 23506
db.show("SELECT z.nr, z.klient_id" + broken);     // 11 77
db.run("CREATE TABLE zamowienia_do_wyjasnienia AS SELECT z.*" + broken);
System.out.println("przeniesione: " + db.change("DELETE FROM zamowienia WHERE nr IN (SELECT nr FROM zamowienia_do_wyjasnienia)")); // 1
System.out.println("klucz: " + db.attempt(key)); // przyjęte`) },
    19: { prompt: 'Znajdź produkty, które mają obie kategorie: „dom” i „prezenty”, oraz te, które mają którąkolwiek z nich.', hint: 'Oba: HAVING COUNT(*) = 2. Którakolwiek: IN i DISTINCT.', solution: P(`CREATE TABLE produkty (id INT PRIMARY KEY, nazwa VARCHAR(20)); CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(20));
CREATE TABLE pk (produkt_id INT REFERENCES produkty (id), kategoria_id INT REFERENCES kategorie (id), PRIMARY KEY (produkt_id, kategoria_id));
INSERT INTO produkty VALUES (1, 'lampka'), (2, 'kubek'), (3, 'szpadel'); INSERT INTO kategorie VALUES (1, 'dom'), (2, 'prezenty'), (3, 'ogród');
INSERT INTO pk VALUES (1, 1), (1, 2), (2, 2), (3, 3);`, `String from = " FROM produkty p JOIN pk ON pk.produkt_id = p.id JOIN kategorie k ON k.id = pk.kategoria_id WHERE k.nazwa IN ('dom', 'prezenty')";
db.show("SELECT p.nazwa" + from + " GROUP BY p.id, p.nazwa HAVING COUNT(*) = 2"); // lampka
db.show("SELECT DISTINCT p.nazwa" + from + " ORDER BY p.nazwa");                   // kubek, lampka`) },
    20: { prompt: 'Zrób historię: uczeń zmienia klasę co rok. Odczytaj obecną klasę i klasę z podanego dnia.', hint: 'Tabela z od i koniec. Obecna ma koniec równy NULL.', solution: P(`CREATE TABLE przydzialy (uczen VARCHAR(20), klasa VARCHAR(5), od DATE NOT NULL, koniec DATE, PRIMARY KEY (uczen, od), CHECK (koniec > od));
INSERT INTO przydzialy VALUES ('Ala', '1a', '2024-09-01', '2025-09-01'), ('Ala', '2a', '2025-09-01', NULL);`, `db.show("SELECT klasa AS obecna FROM przydzialy WHERE uczen = 'Ala' AND koniec IS NULL"); // 2a
for (String day : List.of("2025-08-31", "2025-09-01", "2023-01-01")) {
    System.out.println(day);
    db.show("SELECT klasa FROM przydzialy WHERE uczen = 'Ala' AND od <= '" + day + "' AND (koniec > '" + day + "' OR koniec IS NULL)"); // 1a, 2a, nic
}`) },
    21: { prompt: 'Zbuduj bibliotekę: książka, egzemplarze i wypożyczenia. Jeden egzemplarz nie może być wypożyczony dwa razy naraz.', hint: 'Wypożyczony, gdy zwrot jest pusty. H2: kolumna wyliczana i UNIQUE. PostgreSQL: indeks z WHERE.', solution: P(`CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(30)); CREATE TABLE egzemplarze (id INT PRIMARY KEY, ksiazka_id INT NOT NULL REFERENCES ksiazki (id));
CREATE TABLE wypozyczenia (id INT PRIMARY KEY, egzemplarz_id INT NOT NULL REFERENCES egzemplarze (id), osoba VARCHAR(20), zwrot DATE,
    aktywny INT GENERATED ALWAYS AS (CASE WHEN zwrot IS NULL THEN egzemplarz_id END), UNIQUE (aktywny));
INSERT INTO ksiazki VALUES (1, 'Solaris'); INSERT INTO egzemplarze VALUES (1, 1), (2, 1);`, `System.out.println("Ala bierze 1: " + db.attempt("INSERT INTO wypozyczenia (id, egzemplarz_id, osoba) VALUES (1, 1, 'Ala')"));
System.out.println("Olek bierze 1: " + db.attempt("INSERT INTO wypozyczenia (id, egzemplarz_id, osoba) VALUES (2, 1, 'Olek')")); // 23505
db.show("SELECT e.id AS wolny FROM egzemplarze e WHERE NOT EXISTS (SELECT 1 FROM wypozyczenia w WHERE w.egzemplarz_id = e.id AND w.zwrot IS NULL)"); // 2
db.change("UPDATE wypozyczenia SET zwrot = '2026-05-10' WHERE id = 1");
System.out.println("po zwrocie: " + db.attempt("INSERT INTO wypozyczenia (id, egzemplarz_id, osoba) VALUES (3, 1, 'Olek')")); // przyjęte
// PostgreSQL: CREATE UNIQUE INDEX uq_wyp ON wypozyczenia (egzemplarz_id) WHERE zwrot IS NULL`) },
    22: { prompt: 'Dwie tabele wskazują na siebie: zespół ma lidera, a osoba ma zespół. Dodaj pierwszy zespół z liderem.', hint: 'Jeden z kluczy musi dopuszczać NULL. Dodaj, dodaj, potem uzupełnij.', solution: P(`CREATE TABLE zespoly (id INT PRIMARY KEY, nazwa VARCHAR(20), lider_id INT);
CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(20), zespol_id INT NOT NULL REFERENCES zespoly (id));
ALTER TABLE zespoly ADD CONSTRAINT fk_lider FOREIGN KEY (lider_id) REFERENCES osoby (id);`, `System.out.println("od razu z liderem: " + db.attempt("INSERT INTO zespoly VALUES (1, 'Java', 1)")); // 23506, osoby 1 jeszcze nie ma
db.connection.setAutoCommit(false);
db.change("INSERT INTO zespoly VALUES (1, 'Java', NULL)");
db.change("INSERT INTO osoby VALUES (1, 'Ala', 1)");
db.change("UPDATE zespoly SET lider_id = 1 WHERE id = 1");
db.connection.commit();
db.connection.setAutoCommit(true);
db.show("SELECT z.nazwa, o.imie AS lider FROM zespoly z JOIN osoby o ON o.id = z.lider_id");
// PostgreSQL umie też odłożyć sprawdzenie do końca transakcji: DEFERRABLE INITIALLY DEFERRED`) },
    23: { prompt: 'Komentarz dotyczy zdjęcia albo artykułu, zawsze dokładnie jednego. Zapisz to z prawdziwymi kluczami obcymi.', hint: 'Dwie kolumny z NULL i CHECK, że wypełniona jest dokładnie jedna.', solution: P(`CREATE TABLE zdjecia (id INT PRIMARY KEY); CREATE TABLE artykuly (id INT PRIMARY KEY); INSERT INTO zdjecia VALUES (1); INSERT INTO artykuly VALUES (1);
CREATE TABLE komentarze (id INT PRIMARY KEY, tekst VARCHAR(50), zdjecie_id INT REFERENCES zdjecia (id), artykul_id INT REFERENCES artykuly (id),
    CHECK ((zdjecie_id IS NULL AND artykul_id IS NOT NULL) OR (zdjecie_id IS NOT NULL AND artykul_id IS NULL)));`, `System.out.println("do zdjęcia: " + db.attempt("INSERT INTO komentarze VALUES (1, 'ładne', 1, NULL)"));
System.out.println("do obu: " + db.attempt("INSERT INTO komentarze VALUES (2, 'hm', 1, 1)"));           // 23513
System.out.println("do niczego: " + db.attempt("INSERT INTO komentarze VALUES (3, 'hm', NULL, NULL)"));    // 23513
System.out.println("do nieznanego: " + db.attempt("INSERT INTO komentarze VALUES (4, 'hm', NULL, 9)"));  // 23506`) },
    24: { prompt: 'Policz produkty w kategorii razem ze wszystkimi podkategoriami.', hint: 'Rekurencja zapamiętuje, od której kategorii zaczęto.', solution: P(`CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(20), rodzic_id INT); INSERT INTO kategorie VALUES (1, 'Dom', NULL), (2, 'Kuchnia', 1), (3, 'Garnki', 2), (4, 'Ogród', NULL);
CREATE TABLE produkty (nazwa VARCHAR(20), kategoria_id INT); INSERT INTO produkty VALUES ('dywan', 1), ('nóż', 2), ('garnek', 3), ('rondel', 3);`, `db.show("""
        WITH RECURSIVE poddrzewo(korzen, id) AS (
            SELECT id, id FROM kategorie
            UNION ALL
            SELECT p.korzen, k.id FROM kategorie k JOIN poddrzewo p ON k.rodzic_id = p.id)
        SELECT k.nazwa, COUNT(x.nazwa) AS produktow
        FROM kategorie k JOIN poddrzewo p ON p.korzen = k.id LEFT JOIN produkty x ON x.kategoria_id = p.id
        GROUP BY k.id, k.nazwa ORDER BY k.id"""); // Dom 4, Kuchnia 3, Garnki 2, Ogród 0`) },
    25: { prompt: 'Przygotuj role i uprawnienia: osoba ma role, rola ma uprawnienia. Sprawdź, czy Ala może usuwać faktury.', hint: 'Dwie tabele pośrednie. Odpowiedź to EXISTS.', solution: P(`CREATE TABLE osoba_rola (osoba VARCHAR(20), rola VARCHAR(20), PRIMARY KEY (osoba, rola)); CREATE TABLE rola_uprawnienie (rola VARCHAR(20), uprawnienie VARCHAR(30), PRIMARY KEY (rola, uprawnienie));
INSERT INTO osoba_rola VALUES ('Ala', 'księgowa'), ('Ala', 'kadry'), ('Olek', 'kadry');
INSERT INTO rola_uprawnienie VALUES ('księgowa', 'faktury.czytaj'), ('księgowa', 'faktury.usun'), ('kadry', 'pracownicy.czytaj'), ('kadry', 'faktury.czytaj');`, `for (String person : List.of("Ala", "Olek")) System.out.println(person + " usuwa faktury: " + can(db.connection, person, "faktury.usun")); // true, false
db.show("SELECT DISTINCT u.uprawnienie FROM osoba_rola o JOIN rola_uprawnienie u ON u.rola = o.rola WHERE o.osoba = 'Ala' ORDER BY u.uprawnienie"); // DISTINCT: czytanie faktur dają dwie role`, `static boolean can(Connection connection, String person, String permission) throws SQLException {
    try (PreparedStatement query = connection.prepareStatement("SELECT EXISTS (SELECT 1 FROM osoba_rola o JOIN rola_uprawnienie u ON u.rola = o.rola WHERE o.osoba = ? AND u.uprawnienie = ?)")) {
        query.setString(1, person);
        query.setString(2, permission);
        try (ResultSet rows = query.executeQuery()) {
            rows.next();
            return rows.getBoolean(1);
        }
    }
}

`) },
    26: { prompt: 'Zrób przelew: dwa konta i dwie operacje z jednym numerem przelewu. Suma operacji ma być zerem.', hint: 'Minus na jednym koncie, plus na drugim, wszystko w jednej transakcji.', solution: P(`CREATE TABLE konta (id INT PRIMARY KEY, stan INT NOT NULL CHECK (stan >= 0)); CREATE TABLE operacje (przelew INT, konto_id INT NOT NULL REFERENCES konta (id), kwota INT NOT NULL, PRIMARY KEY (przelew, konto_id));
INSERT INTO konta VALUES (1, 100), (2, 0);`, `System.out.println("70 zł: " + transfer(db.connection, 1, 1, 2, 70));
System.out.println("50 zł: " + transfer(db.connection, 2, 1, 2, 50));   // za mało: 23513
System.out.println("na konto 9: " + transfer(db.connection, 3, 1, 9, 5)); // 23506
db.show("SELECT id, stan FROM konta ORDER BY id"); // 30 i 70
db.show("SELECT COUNT(*) AS operacji, SUM(kwota) AS suma FROM operacje"); // 2 | 0`, `static String transfer(Connection connection, int number, int from, int to, int amount) throws SQLException {
    connection.setAutoCommit(false);
    try (PreparedStatement entry = connection.prepareStatement("INSERT INTO operacje VALUES (?, ?, ?)");
         PreparedStatement balance = connection.prepareStatement("UPDATE konta SET stan = stan + ? WHERE id = ?")) {
        int[][] changes = {{from, -amount}, {to, amount}};
        for (int[] change : changes) {
            entry.setInt(1, number);
            entry.setInt(2, change[0]);
            entry.setInt(3, change[1]);
            entry.executeUpdate();
            balance.setInt(1, change[1]);
            balance.setInt(2, change[0]);
            balance.executeUpdate();
        }
        connection.commit();
        return "wykonany";
    } catch (SQLException e) {
        connection.rollback();
        return "cofnięty, kod " + e.getSQLState();
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    27: { prompt: 'Połącz dwa konta tego samego klienta: przenieś zamówienia i ulubione, a potem usuń kopię. Uważaj na wspólne ulubione.', hint: 'UPDATE ulubionych może złamać klucz z pary. Najpierw usuń to, co główne konto już ma.', solution: P(`CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(20)); CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id));
CREATE TABLE ulubione (klient_id INT NOT NULL REFERENCES klienci (id), produkt INT, PRIMARY KEY (klient_id, produkt));
INSERT INTO klienci VALUES (1, 'ala@x.pl'), (2, 'Ala@x.pl'); INSERT INTO zamowienia VALUES (10, 1), (11, 2); INSERT INTO ulubione VALUES (1, 5), (2, 5), (2, 6);`, `System.out.println("wprost: " + db.attempt("UPDATE ulubione SET klient_id = 1 WHERE klient_id = 2")); // 23505
db.connection.setAutoCommit(false);
db.change("UPDATE zamowienia SET klient_id = 1 WHERE klient_id = 2");
db.change("DELETE FROM ulubione WHERE klient_id = 2 AND produkt IN (SELECT produkt FROM ulubione WHERE klient_id = 1)");
db.change("UPDATE ulubione SET klient_id = 1 WHERE klient_id = 2");
System.out.println("usunięte konto: " + db.change("DELETE FROM klienci WHERE id = 2")); // 1: klucze obce potwierdzają, że nic nie zostało
db.connection.commit();
db.connection.setAutoCommit(true);
db.show("SELECT (SELECT COUNT(*) FROM zamowienia WHERE klient_id = 1) AS zamowien, (SELECT COUNT(*) FROM ulubione WHERE klient_id = 1) AS ulubionych"); // 2 | 2`) },
    28: { prompt: 'Odczytaj całą tabelę kategorii raz i zbuduj z niej drzewo w Javie. Wypisz je z wcięciami.', hint: 'Mapa: numer rodzica → lista dzieci. Jedno zapytanie zamiast jednego na poziom.', solution: P(`CREATE TABLE kategorie (id INT PRIMARY KEY, nazwa VARCHAR(20), rodzic_id INT);
INSERT INTO kategorie VALUES (1, 'Dom', NULL), (2, 'Kuchnia', 1), (3, 'Garnki', 2), (4, 'Ogród', NULL), (5, 'Salon', 1);`, `Map<Integer, List<Category>> children = new HashMap<>();
try (Statement statement = db.connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT id, nazwa, rodzic_id FROM kategorie ORDER BY nazwa")) {
    while (rows.next()) children.computeIfAbsent(rows.getInt("rodzic_id"), key -> new ArrayList<>()).add(new Category(rows.getInt("id"), rows.getString("nazwa"))); // NULL to 0, czyli korzeń
}
print(children, 0, 0);`, `record Category(int id, String name) { }

static void print(Map<Integer, List<Category>> children, int parent, int level) {
    for (Category category : children.getOrDefault(parent, List.of())) {
        System.out.println("  ".repeat(level) + category.name());
        print(children, category.id(), level + 1);
    }
}

`) },
    29: { prompt: 'Zmierz usuwanie rodzica, gdy tabela dzieci ma 200 000 wierszy. Wyjaśnij, po co indeks na kluczu obcym.', hint: 'Przed usunięciem baza szuka dzieci. H2 zakłada indeks sama, więc porównaj samo szukanie z indeksem i bez.', solution: P("CREATE TABLE bez_indeksu AS SELECT x AS id, MOD(x, 5000) AS rodzic_id FROM SYSTEM_RANGE(1, 200000);\nCREATE TABLE z_indeksem AS SELECT x AS id, MOD(x, 5000) AS rodzic_id FROM SYSTEM_RANGE(1, 200000);\nCREATE INDEX ix_rodzic ON z_indeksem (rodzic_id);", `for (String table : List.of("bez_indeksu", "z_indeksem")) {
    long start = System.nanoTime();
    int children = 0;
    try (PreparedStatement query = db.connection.prepareStatement("SELECT COUNT(*) FROM " + table + " WHERE rodzic_id = ?")) {
        for (int parent = 6000; parent < 6050; parent++) { // 50 rodziców bez dzieci, jak przy DELETE
            query.setInt(1, parent);
            try (ResultSet rows = query.executeQuery()) {
                rows.next();
                children += rows.getInt(1);
            }
        }
    }
    System.out.println(table + ": " + (System.nanoTime() - start) / 1_000_000 + " ms, dzieci " + children);
}
// PostgreSQL i Oracle: indeks na kluczu obcym trzeba założyć samemu. MySQL i H2 robią to za Ciebie.`) },
    30: { prompt: 'Zaprojektuj blog: autorzy, wpisy, tagi, komentarze z odpowiedziami. Wypisz wpisy z liczbą komentarzy i tagami, a potem usuń wpis ze wszystkim.', hint: 'CASCADE tylko tam, gdzie dziecko nie ma sensu bez rodzica. Liczniki policz osobno, żeby się nie mnożyły.', solution: P(`CREATE TABLE autorzy (id INT PRIMARY KEY, nick VARCHAR(20) NOT NULL UNIQUE);
CREATE TABLE wpisy (id INT PRIMARY KEY, tytul VARCHAR(50) NOT NULL, autor_id INT NOT NULL REFERENCES autorzy (id));
CREATE TABLE tagi (id INT PRIMARY KEY, nazwa VARCHAR(20) NOT NULL UNIQUE);
CREATE TABLE wpis_tag (wpis_id INT NOT NULL REFERENCES wpisy (id) ON DELETE CASCADE, tag_id INT NOT NULL REFERENCES tagi (id), PRIMARY KEY (wpis_id, tag_id));
CREATE TABLE komentarze (id INT PRIMARY KEY, wpis_id INT NOT NULL, odpowiedz_na INT, tekst VARCHAR(100) NOT NULL, UNIQUE (wpis_id, id),
    FOREIGN KEY (wpis_id) REFERENCES wpisy (id) ON DELETE CASCADE, FOREIGN KEY (wpis_id, odpowiedz_na) REFERENCES komentarze (wpis_id, id) ON DELETE CASCADE);
INSERT INTO autorzy VALUES (1, 'ala'); INSERT INTO wpisy VALUES (1, 'Pierwszy', 1), (2, 'Drugi', 1); INSERT INTO tagi VALUES (1, 'java'), (2, 'sql'); INSERT INTO wpis_tag VALUES (1, 1), (1, 2);
INSERT INTO komentarze VALUES (1, 1, NULL, 'super'); INSERT INTO komentarze VALUES (2, 1, 1, 'dzięki'); INSERT INTO komentarze VALUES (3, 1, NULL, 'więcej!');`, `String list = """
        SELECT w.tytul, a.nick,
               (SELECT COUNT(*) FROM komentarze k WHERE k.wpis_id = w.id) AS komentarzy,
               (SELECT LISTAGG(t.nazwa, ', ') WITHIN GROUP (ORDER BY t.nazwa) FROM wpis_tag x JOIN tagi t ON t.id = x.tag_id WHERE x.wpis_id = w.id) AS tagi
        FROM wpisy w JOIN autorzy a ON a.id = w.autor_id ORDER BY w.id""";
db.show(list); // Pierwszy ala 3 java, sql | Drugi ala 0 null
System.out.println("odpowiedź pod innym wpisem: " + db.attempt("INSERT INTO komentarze VALUES (4, 2, 1, 'pomyłka')")); // 23506
System.out.println("usunięcie autora z wpisami: " + db.attempt("DELETE FROM autorzy WHERE id = 1"));                 // 23503
System.out.println("usunięcie wpisu: " + db.change("DELETE FROM wpisy WHERE id = 1"));
db.show("SELECT (SELECT COUNT(*) FROM komentarze) AS komentarzy, (SELECT COUNT(*) FROM wpis_tag) AS powiazan, (SELECT COUNT(*) FROM tagi) AS tagow"); // 0 | 0 | 2`) },
  },
  quiz: {
    1: Q('D', 'Jakie są rodzaje relacji między tabelami?', ['Tylko jeden do wielu', 'Główna i obca', 'Lewa, prawa i pełna', '1:1, 1:N i N:M'], 'N:1 to ta sama relacja co 1:N, oglądana od strony dziecka. Lewa i prawa to rodzaje JOIN.'),
    2: Q('D', 'Jak zapisać 1:1, np. osoba i profil?', ['Dwa klucze główne w jednej tabeli', 'Tabela pośrednia', 'Zwykły klucz obcy', 'Klucz obcy, który nie może się powtórzyć'], 'Zwykle klucz obcy jest zarazem kluczem głównym profilu albo ma UNIQUE.'),
    3: Q('A', 'Autor ma wiele książek. Gdzie stoi klucz obcy?', ['W książkach', 'U autora', 'W obu tabelach', 'W osobnej tabeli pośredniej'], 'Książka ma jednego autora, więc wystarczy jej jedna kolumna. Autor musiałby mieć ich wiele.'),
    4: Q('D', 'Czym różni się N:1 od 1:N?', ['Liczbą tabel', 'Miejscem klucza obcego', 'N:1 nie ma klucza', 'Niczym, to ta sama relacja z drugiej strony'], 'Od autora patrząc: wiele książek. Od książki patrząc: jeden autor.'),
    5: Q('C', 'Czemu wiele do wielu wymaga osobnej tabeli?', ['Dla szybkości', 'Bo klucz obcy działa tylko raz', 'Bo w jednej kolumnie mieści się jeden numer', 'Bo tabela może mieć jeden klucz główny'], 'Każde powiązanie dostaje własny wiersz, więc może ich być dowolnie dużo.'),
    6: Q('A', 'Co jest w tabeli pośredniej?', ['Dwa klucze obce i czasem dane powiązania', 'Kopie obu tabel', 'Wyniki złączeń', 'Lista numerów po przecinku'], 'Np. uczeń, kurs i ocena. Ocena nie pasuje ani do ucznia, ani do kursu osobno.'),
    7: Q('D', 'Jaki klucz główny pasuje do tabeli zapisów?', ['uczen_id', 'kurs_id', 'Żaden', 'Para (uczen_id, kurs_id)'], 'Para nie pozwoli zapisać tej samej osoby dwa razy na ten sam kurs.'),
    8: Q('C', 'Co to jest integralność referencyjna?', ['Kopia zapasowa kluczy', 'Zgodność typów w całej bazie', 'Klucz obcy zawsze wskazuje istniejący wiersz', 'Zakaz usuwania wierszy z tabeli'], 'Nie ma książki nieistniejącego autora ani zamówienia nieistniejącego klienta.'),
    9: Q('C', 'Dodajesz książkę z numerem autora, którego nie ma. Co się stanie?', ['Baza doda autora', 'Numer zmieni się w NULL', 'Błąd, wiersz nie zostanie dodany', 'Wiersz czeka na dodanie autora'], 'SQLState zaczyna się od 23, czyli naruszenie ograniczenia.'),
    10: Q('A', 'Czy baza sprawdza klucz obcy także przy UPDATE?', ['Tak', 'Nie, tylko przy INSERT', 'Tylko w nocy', 'Tylko gdy zmienia się klucz główny'], 'Zmiana autor_id na nieistniejący numer też się nie uda.'),
    11: S('B', 'Na jakie kursy chodzi Ala?', ['Java', 'Java, SQL', 'Java, SQL, Go', 'SQL, SQL'], 'W zapisach są dwa wiersze z numerem ucznia 1: kursy 1 i 2.', "SELECT k.nazwa FROM uczniowie u\nJOIN zapisy z ON z.uczen_id = u.id\nJOIN kursy k ON k.id = z.kurs_id\nWHERE u.imie = 'Ala' ORDER BY k.id", [ucz, zap, kur]),
    12: S('D', 'Ilu uczniów ma każdy kurs? Co zwróci zapytanie?', ['Java 1, SQL 2', 'Java 1, SQL 2, Go 1', 'Java 2, SQL 1, Go 0', 'Java 1, SQL 2, Go 0'], 'LEFT JOIN zostawia Go, a COUNT(z.uczen_id) nie liczy pustych.', 'SELECT k.nazwa, COUNT(z.uczen_id) FROM kursy k\nLEFT JOIN zapisy z ON z.kurs_id = k.id\nGROUP BY k.id, k.nazwa ORDER BY k.id', [zap, kur]),
    13: S('A', 'Kto nie ma żadnego kursu?', ['Ewa', 'Olek', 'Olek, Ewa', 'Nic'], 'Numeru 3 nie ma w tabeli zapisów. Uczeń istnieje, tylko nic na niego nie wskazuje.', 'SELECT imie FROM uczniowie u WHERE NOT EXISTS\n    (SELECT 1 FROM zapisy z WHERE z.uczen_id = u.id)', [ucz, zap]),
    14: S('A', 'Kto chodzi i na Javę (1), i na SQL (2)?', ['Ala', 'Ala, Olek', 'Olek', 'Nic'], 'Tylko grupa Ali ma oba wiersze. Olek ma jeden.', 'SELECT u.imie FROM uczniowie u\nJOIN zapisy z ON z.uczen_id = u.id\nWHERE z.kurs_id IN (1, 2)\nGROUP BY u.id, u.imie HAVING COUNT(*) = 2', [ucz, zap]),
    15: B('B', 'Czemu ostatnie polecenie się nie uda?', ['Brakuje oceny', 'Taka para już jest w kluczu głównym', 'Uczeń nie istnieje', 'Tabela przyjmuje tylko jednego ucznia'], 'Klucz z pary pilnuje, by nikt nie zapisał się dwa razy.', 'CREATE TABLE zapisy (uczen_id INT, kurs_id INT, PRIMARY KEY (uczen_id, kurs_id));\nINSERT INTO zapisy VALUES (1, 1), (1, 2);\nINSERT INTO zapisy VALUES (1, 2)'),
    16: B('A', 'Czemu ostatnie polecenie się nie uda?', ['Osoba 1 ma już profil', 'Osoba 1 nie istnieje', 'Opis się powtarza', 'Profile przyjmują tylko jeden wiersz'], 'Klucz obcy jest tu kluczem głównym, więc relacja to 1:1.', "CREATE TABLE osoby (id INT PRIMARY KEY);\nCREATE TABLE profile (osoba_id INT PRIMARY KEY REFERENCES osoby (id), opis VARCHAR(20));\nINSERT INTO osoby VALUES (1), (2);\nINSERT INTO profile VALUES (1, 'kot');\nINSERT INTO profile VALUES (1, 'pies')"),
    17: B('B', 'Czemu nie można usunąć autora?', ['DELETE wymaga COMMIT', 'Ma książkę, która na niego wskazuje', 'To jedyny autor', 'Klucza głównego nie można usuwać'], 'Najpierw usuń lub przepisz książki albo ustaw regułę ON DELETE.', 'CREATE TABLE autorzy (id INT PRIMARY KEY);\nCREATE TABLE ksiazki (id INT PRIMARY KEY, autor_id INT REFERENCES autorzy (id));\nINSERT INTO autorzy VALUES (1);\nINSERT INTO ksiazki VALUES (10, 1);\nDELETE FROM autorzy WHERE id = 1'),
    18: S('D', 'Kategorie w kategoriach. Co zwróci zapytanie?', ['Dom, Ogród', 'Kuchnia Dom', 'Dom Kuchnia, Kuchnia Garnki', 'Kuchnia Dom, Garnki Kuchnia'], 'Dziecko stoi pierwsze, a rodzic drugi. Dom i Ogród nie mają rodzica, więc wypadają.', 'SELECT d.nazwa, r.nazwa FROM kategorie d\nJOIN kategorie r ON r.id = d.rodzic_id\nORDER BY d.id', [kat]),
    19: S('B', 'Które kategorie są na samej górze?', ['Garnki', 'Dom, Ogród', 'Dom', 'Kuchnia, Garnki'], 'Brak rodzica to NULL, a nie 0. Dlatego warunek to IS NULL, a nie = NULL.', 'SELECT nazwa FROM kategorie\nWHERE rodzic_id IS NULL ORDER BY id', [kat]),
    20: S('A', 'Które kategorie nie mają podkategorii?', ['Garnki, Ogród', 'Garnki', 'Dom, Ogród', 'Dom, Kuchnia'], 'Nikt nie wskazuje na 3 ani na 4. To „liście” drzewa.', 'SELECT nazwa FROM kategorie k WHERE NOT EXISTS\n    (SELECT 1 FROM kategorie d WHERE d.rodzic_id = k.id)\nORDER BY id', [kat]),
    21: S('B', 'Ile książek zostanie w tabeli?', ['0', '1', '2', '3'], 'CASCADE usunęło dwie książki autora 1. Książka autora 2 zostaje.', 'SELECT COUNT(*) FROM ksiazki', [], { przed: 'CREATE TABLE autorzy (id INT PRIMARY KEY);\nCREATE TABLE ksiazki (id INT PRIMARY KEY,\n    autor_id INT REFERENCES autorzy (id) ON DELETE CASCADE);\nINSERT INTO autorzy VALUES (1), (2);\nINSERT INTO ksiazki VALUES (10, 1), (11, 1), (12, 2);\nDELETE FROM autorzy WHERE id = 1;' }),
    22: S('C', 'Klucz obcy bez NOT NULL. Ile wierszy będzie w ksiazki?', ['0, błąd przy NULL', '1', '2', '3'], 'NULL znaczy „bez autora” i nie jest sprawdzany. Jeśli autor ma być zawsze, dodaj NOT NULL.', 'SELECT COUNT(*) FROM ksiazki', [], { przed: 'CREATE TABLE autorzy (id INT PRIMARY KEY);\nCREATE TABLE ksiazki (id INT PRIMARY KEY, autor_id INT REFERENCES autorzy (id));\nINSERT INTO autorzy VALUES (1);\nINSERT INTO ksiazki VALUES (10, 1), (11, NULL);' }),
    23: B('A', 'Dodajesz drugi telefon tego samego ucznia. Czemu błąd?', ['UNIQUE zrobiło z tego 1:1', 'Numer jest za długi', 'Brak klucza obcego', 'Numery muszą być takie same'], 'uczen_id może wystąpić tylko raz. Dla wielu telefonów usuń UNIQUE z tej kolumny.', "CREATE TABLE telefony (uczen_id INT UNIQUE, numer VARCHAR(12));\nINSERT INTO telefony VALUES (1, '600100200');\nINSERT INTO telefony VALUES (1, '600300400')"),
    24: S('C', 'Zamówienie i pozycje. Ile zapłacono?', ['75', '70', '95', '3'], '1 × 45 + 2 × 25. Ilość i cena są cechami pozycji, a nie produktu.', 'SELECT SUM(sztuk * cena) FROM pozycje WHERE nr = 10', [tab('pozycje', 'nr INT, produkt VARCHAR(20), sztuk INT, cena INT', [[10, 'szal', 1, 45], [10, 'beret', 2, 25], [11, 'szal', 1, 45]])]),
    25: S('D', 'Kto obserwuje kogoś z wzajemnością?', ['1 2, 2 1, 3 2', '3 2', 'Nic', '1 2'], 'Pary 1→2 i 2→1 istnieją obie. Warunek kto < kogo pokazuje je raz.', 'SELECT a.kto, a.kogo FROM obserwuje a\nJOIN obserwuje b ON b.kto = a.kogo AND b.kogo = a.kto\nWHERE a.kto < a.kogo', [tab('obserwuje', 'kto INT, kogo INT', [[1, 2], [2, 1], [3, 2]])]),
    26: Q('B', 'Od czego zacząć ustalanie rodzaju relacji?', ['Od nazw tabel', 'Od pytania „ile?” zadanego w obie strony', 'Od liczby kolumn', 'Od wyboru bazy, w której będą dane'], 'Ile książek ma autor? Ilu autorów ma książka? Drugie pytanie często zaskakuje.'),
    27: Q('C', 'Książka może mieć dwóch autorów. Jaka to relacja?', ['1:1', '1:N', 'N:M', '1:2, z dwiema kolumnami autora'], 'Autor ma wiele książek i książka wielu autorów. Dwie kolumny zawiodą przy trzecim nazwisku.'),
    28: Q('D', 'Kolejność autorów na okładce ma znaczenie. Gdzie ją zapisać?', ['W tabeli autorów', 'W tytule', 'W kolejności dodawania', 'W tabeli pośredniej, kolumna kolejnosc'], 'To cecha pary książka–autor. Kolejność wierszy w tabeli niczego nie gwarantuje.'),
    29: Q('C', 'Kiedy warto wydzielić 1:1 zamiast dodać kolumny?', ['Zawsze', 'Nigdy', 'Gdy dane są rzadkie, duże lub poufne', 'Gdy tabela ma więcej niż pięć kolumn'], 'Np. dane medyczne z osobnymi uprawnieniami albo długi opis czytany raz na jakiś czas.'),
    30: Q('C', 'Klucz obcy 1:1: w osobach czy w profilach?', ['W obu', 'Obojętnie', 'W tym, co nie istnieje bez drugiego', 'W tabeli, która ma więcej wierszy'], 'Profil nie ma sensu bez osoby, więc profil wskazuje osobę.'),
    31: Q('A', 'Dodajesz zamówienie z pozycjami. Jaka kolejność?', ['Zamówienie, potem pozycje', 'Pozycje, potem zamówienie', 'Dowolna', 'Najpierw pozycje, a klucz obcy na końcu'], 'Pozycja wskazuje numer, który musi już istnieć.'),
    32: Q('A', 'Skąd wziąć numer zamówienia nadany przez bazę?', ['Z getGeneratedKeys()', 'Z SELECT MAX(id)', 'Z licznika w Javie', 'Z numeru ostatniej pozycji plus jeden'], 'MAX(id) może oddać numer z cudzego, równoległego zapisu.'),
    33: Q('B', 'Zamówienie zapisane, a przy pozycjach błąd. Co chroni przed pustym zamówieniem?', ['Klucz obcy', 'Transakcja z rollback', 'Indeks', 'Kolumna NOT NULL w zamówieniu'], 'Klucz obcy pilnuje dziecka, ale nie wymaga, by rodzic miał dzieci.'),
    34: Q('C', '„Zamówienie musi mieć co najmniej jedną pozycję”. Czy klucz obcy to zapewni?', ['Tak', 'Tak, z NOT NULL', 'Nie, to sprawdza aplikacja w transakcji', 'Nie, trzeba zamienić miejscami klucze'], 'Zwykłe ograniczenia nie liczą wierszy w innej tabeli.'),
    35: Q('B', '„Najwyżej 5 osób w zespole”. Czemu samo COUNT przed INSERT nie wystarczy?', ['COUNT jest za wolne', 'Dwie osoby mogą dołączyć w tej samej chwili', 'COUNT nie działa z kluczem obcym', 'INSERT zawsze wykonuje się przed COUNT'], 'Zablokuj wiersz zespołu (SELECT … FOR UPDATE) i dopiero wtedy policz.'),
    36: Q('B', 'PostgreSQL: usuwanie klientów trwa bardzo długo. Czego może brakować?', ['Pamięci RAM', 'Indeksu na zamowienia.klient_id', 'Klucza głównego', 'Klauzuli LIMIT w poleceniu DELETE'], 'Przy każdym usunięciu baza szuka zamówień klienta. Bez indeksu czyta całą tabelę.'),
    37: Q('D', 'Klucz (uczen_id, kurs_id). Które pytanie przyspieszy słabo?', ['Kursy ucznia', 'Czy uczeń jest na kursie', 'Usunięcie zapisu', 'Uczniowie kursu'], 'Indeks zaczyna się od ucznia. Dodaj drugi na (kurs_id).'),
    38: Q('D', 'Kiedy tabela pośrednia ma dostać własne id?', ['Zawsze', 'Nigdy', 'Gdy ma dwa klucze obce', 'Gdy inne tabele mają na nią wskazywać'], 'Np. płatność za konkretny zapis. Para nadal powinna mieć UNIQUE.'),
    39: Q('C', 'Ta sama osoba może wypożyczyć książkę wiele razy. Co z kluczem (osoba, ksiazka)?', ['Jest dobry', 'Trzeba usunąć książkę po zwrocie', 'Zablokuje drugie wypożyczenie', 'Zapisze wypożyczenia w jednym wierszu'], 'Potrzebne jest id albo data w kluczu, bo każde wypożyczenie to osobne zdarzenie.'),
    40: Q('B', 'Ekran z zaznaczonymi tagami. Jak zapisać zmianę?', ['Usunąć wpis i dodać od nowa', 'Dodać brakujące, usunąć odznaczone', 'Tylko dodawać', 'Zapisać tagi jako tekst po przecinku'], 'Wiersze bez zmian zachowują swoje dane, np. datę dodania.'),
    41: Q('B', 'Czemu „usuń wszystkie powiązania i dodaj od nowa” bywa złe?', ['Jest zakazane', 'Znikają dane powiązań, np. oceny i daty', 'Klucz się zmieni', 'Baza nie pozwoli dodać tych samych par'], 'Dla prostych tagów bez dodatkowych kolumn to dopuszczalne, byle w transakcji.'),
    42: Q('B', 'Pracownik ma szefa w tej samej tabeli. Co wpisać u prezesa?', ['0', 'NULL', 'Jego własny numer', 'Numer najstarszego pracownika'], 'Zera nie ma w tabeli, więc klucz obcy je odrzuci. Własny numer zrobi pętlę.'),
    43: Q('C', 'A jest pod B, a B pod A. Czy klucz obcy to zablokuje?', ['Tak', 'Tak, przy UPDATE', 'Nie, oba wiersze istnieją', 'Nie, bo klucz obcy działa tylko na nowych'], 'Przed przeniesieniem przejdź od nowego rodzica w górę i sprawdź, czy nie trafisz na przenoszony wiersz.'),
    44: Q('B', 'Jak zakazać bycia własnym szefem?', ['UNIQUE (szef_id)', 'CHECK (szef_id <> id)', 'NOT NULL', 'PRIMARY KEY (id, szef_id)'], 'Usuwa tylko najkrótszą pętlę. Dłuższe sprawdza aplikacja lub wyzwalacz.'),
    45: Q('D', 'Zespół ma lidera, a osoba ma zespół. Oba klucze NOT NULL. Problem?', ['Żaden', 'Za dużo tabel', 'Lider będzie w dwóch zespołach', 'Nie da się dodać pierwszego wiersza'], 'Jeden klucz musi dopuszczać NULL albo być sprawdzany na końcu transakcji.'),
    46: Q('D', 'Co daje DEFERRABLE INITIALLY DEFERRED w PostgreSQL?', ['Wyłącza klucz', 'Usuwa dzieci później', 'Tworzy indeks w tle', 'Sprawdza klucz dopiero przy COMMIT'], 'Wewnątrz transakcji kolejność zapisu przestaje mieć znaczenie. H2 i MySQL tego nie mają.'),
    47: Q('B', 'Lepszy sposób na lidera zespołu niż dwa klucze naprzeciw siebie?', ['Usunąć zespoły', 'Kolumna rola w członkostwie', 'Lider w nazwie zespołu', 'Trzecia tabela z kopią wszystkich osób'], 'Wtedy pilnujesz „jeden lider na zespół” indeksem unikalnym z warunkiem.'),
    48: Q('A', 'Zamówienie ma klient_id i adres_id. Oba klucze poprawne. Co jeszcze może być źle?', ['Adres innego klienta', 'Nic', 'Adres bez miasta', 'Zamówienie nie ma klucza głównego'], 'Pomaga klucz obcy z pary (klient_id, adres_id) do adresów.'),
    49: Q('D', 'Czego wymaga klucz obcy z pary (klient_id, adres_id)?', ['Dwóch tabel pośrednich', 'Tych samych nazw kolumn', 'Kaskady', 'UNIQUE na tej samej parze w adresach'], 'Klucz obcy musi wskazywać coś niepowtarzalnego.'),
    50: Q('A', 'W kluczu obcym z dwóch kolumn jedna jest NULL. Co sprawdzi baza?', ['Domyślnie nic', 'Tylko drugą', 'Obie', 'Zgłosi błąd braku wartości'], 'Tak działa MATCH SIMPLE. Jeśli to groźne, dodaj NOT NULL lub CHECK.'),
    51: Q('C', 'Aplikacja obsługuje wiele firm w jednej bazie. Jak nie połączyć danych dwóch firm?', ['Osobne nazwy klientów', 'Większe numery', 'firma_id także w kluczach obcych', 'Sortowanie wierszy według firmy'], 'Zamówienie firmy A nie wskaże wtedy klienta firmy B, nawet przez błąd w kodzie.'),
    52: Q('B', 'Znajomość Ala–Olek: jak nie zapisać jej też jako Olek–Ala?', ['UNIQUE (a_id)', 'CHECK (a_id < b_id) i klucz z pary', 'Dwie tabele', 'Klucz główny na samym b_id'], 'Aplikacja ustawia mniejszy numer jako pierwszy, więc para ma jeden zapis.'),
    53: Q('A', 'Obserwowanie profilu to nie znajomość. Czemu?', ['Ma kierunek', 'Nie ma klucza', 'Jest 1:1', 'Dotyczy trzech osób naraz'], 'Ala może obserwować Olka bez wzajemności, więc (1, 2) i (2, 1) to dwie różne informacje.'),
    54: Q('A', 'Uczeń zmienia klasę co rok, a dawna ma zostać w historii. Jaka tabela?', ['Przydziały z od i koniec', 'Klasa1, klasa2, klasa3', 'Nadpisywanie klasa_id', 'Nowy uczeń co rok, z tym samym imieniem'], 'Każdy rok to osobny wiersz, a obecny przydział ma pusty koniec. Nadpisanie skasowałoby przeszłość.'),
    55: Q('B', 'Produkt ma jedną kategorię, a klient chce wielu. Pierwszy krok zmiany?', ['Usunąć kolumnę', 'Dodać tabelę pośrednią obok starej kolumny', 'Zmienić typ na tekst', 'Skopiować produkt do każdej kategorii'], 'Stara wersja aplikacji nadal działa. Kolumna znika na końcu.'),
    56: Q('A', 'Po przeniesieniu do tabeli pośredniej: jak sprawdzić, że nic nie zginęło?', ['COUNT starej kolumny = liczba nowych wierszy', 'Obejrzeć pierwszy wiersz', 'Sprawdzić rozmiar bazy', 'Uruchomić przeniesienie jeszcze raz'], 'COUNT(kategoria_id) pomija puste, których nie przenosisz.'),
    57: Q('C', 'Dodanie klucza obcego do starej tabeli kończy się błędem. Czemu?', ['Tabela jest za stara', 'Klucze można dodać tylko na początku', 'Są wiersze z numerem, którego nie ma', 'W tabeli jest za dużo wierszy'], 'Znajdź je przez LEFT JOIN … IS NULL i ustal, co z nimi zrobić.'),
    58: Q('D', 'PostgreSQL: klucz obcy na dużej, używanej tabeli. Jak uniknąć długiej blokady?', ['W dzień', 'Usunąć dane', 'Dodać go dwa razy', 'NOT VALID, a potem VALIDATE CONSTRAINT'], 'Najpierw pilnuje nowych wierszy, a stare sprawdza później, z lżejszą blokadą.'),
    59: Q('C', 'Ktoś wyłączył sprawdzanie kluczy na czas importu. Co zrobić po nim?', ['Nic', 'Zrestartować bazę', 'Samemu poszukać osieroconych wierszy', 'Dodać indeks na każdej kolumnie'], 'H2 i MySQL po włączeniu nie sprawdzają wstecz tego, co już zapisano.'),
    60: Q('C', 'Lepsze niż wyłączanie kluczy przy imporcie?', ['Import bez transakcji', 'Import do jednej kolumny', 'Wczytanie rodziców przed dziećmi', 'Usunięcie wszystkich starych danych'], 'Przy dobrej kolejności klucze nie przeszkadzają i od razu łapią błędy pliku.'),
    61: Q('A', 'Komentarz dotyczy zdjęcia albo artykułu. Co zachowa klucze obce?', ['Dwie kolumny i CHECK „dokładnie jedna”', 'Kolumny typ i id', 'Tekst z nazwą', 'Jedna kolumna, która wskazuje dwie tabele'], 'Przy typ + id baza nie sprawdzi, czy wskazany wiersz istnieje.'),
    62: Q('C', 'Wariant „typ i numer” w jednej tabeli. Co tracisz?', ['Szybkość zapisu', 'Możliwość sortowania', 'Klucz obcy', 'Możliwość dodania nowego typu'], 'Numer 5 może wskazywać usunięte zdjęcie i nikt tego nie zauważy.'),
    63: Q('B', 'Usuwasz koszyk, a pozycje znikają razem z nim. Ile zgłosi executeUpdate()?', ['Koszyk i pozycje razem', '1', '0', 'Same pozycje, bez koszyka'], 'Licznik nie obejmuje kaskady. Dlatego łatwo nie zauważyć, ile zniknęło.'),
    64: Q('B', 'CASCADE z wielu poziomów: klient → zamówienia → pozycje. Ryzyko?', ['Błąd składni', 'Jeden DELETE usunie całą historię', 'Usunie się tylko ostatni poziom', 'Zamówienia zmienią właściciela'], 'Dla danych księgowych zostaw odmowę i oznaczaj klienta jako nieaktywnego.'),
    65: Q('C', 'Dwa konta tej samej osoby trzeba połączyć. Co zrobić przed usunięciem kopii?', ['Zmienić hasło', 'Usunąć klucze obce', 'Przepisać jej zamówienia i ulubione', 'Usunąć jej zamówienia'], 'Jeśli coś pominiesz, klucz obcy nie pozwoli usunąć konta i to jest pomoc.'),
    66: Q('A', 'Przy łączeniu kont UPDATE ulubionych dał błąd 23505. Skąd?', ['Oba konta lubią ten sam produkt', 'Produkt usunięto', 'Brak klucza', 'Konto główne nie istnieje'], 'Powstałaby druga taka sama para. Najpierw usuń wspólne z kopii.'),
    67: Q('C', 'Role i uprawnienia: dwie role dają to samo uprawnienie. Co zobaczysz w JOIN?', ['Błąd', 'Nic', 'Uprawnienie dwa razy', 'Uprawnienie tylko z pierwszej roli'], 'Do listy dodaj DISTINCT, a do pytania „czy może?” użyj EXISTS.'),
    68: Q('C', 'Czym jest „egzemplarz” w bibliotece?', ['Tym samym co książka', 'Kategorią', 'Osobną tabelą: książka ma wiele egzemplarzy', 'Kolumną z liczbą sztuk w tabeli książek'], 'Wypożycza się konkretną sztukę, a nie tytuł. Sama liczba nie powie, kto ma którą.'),
    69: Q('D', 'Jak zapewnić najwyżej jedno aktywne wypożyczenie egzemplarza w PostgreSQL?', ['CHECK (zwrot IS NULL)', 'UNIQUE (egzemplarz_id)', 'NOT NULL na zwrocie', 'Indeks unikalny z WHERE zwrot IS NULL'], 'Zwykłe UNIQUE pozwoliłoby wypożyczyć egzemplarz raz w życiu.'),
    70: Q('D', '@OneToMany(mappedBy = "author"). Co znaczy mappedBy?', ['Nazwę tabeli', 'Klucz główny', 'Kaskadę usuwania', 'Klucz obcy obsługuje pole author po drugiej stronie'], 'Bez tego Hibernate może stworzyć niepotrzebną tabelę pośrednią.'),
    71: Q('C', 'Dodajesz książkę do author.getBooks(), ale autor_id w bazie jest pusty. Czemu?', ['Brak indeksu', 'Zły typ listy', 'Nie ustawiono book.setAuthor(author)', 'Lista książek była wcześniej posortowana'], 'O kluczu decyduje strona z @JoinColumn. Zrób metodę addBook, która ustawia obie.'),
    72: Q('B', 'Kiedy @ManyToMany przestaje wystarczać?', ['Przy 100 wierszach', 'Gdy powiązanie ma własne dane, np. ocenę', 'Gdy tabel jest pięć', 'Gdy obie strony mają klucz główny'], 'Zrób osobną encję, np. Zapis, z dwoma @ManyToOne.'),
    73: Q('A', 'CascadeType.ALL i ON DELETE CASCADE. Czym się różnią?', ['Pierwsze robi Hibernate, drugie baza', 'Niczym', 'Pierwsze działa tylko na odczyt', 'Drugie działa tylko w transakcji'], 'Usunięcie prosto w SQL ominie Hibernate, ale nie bazę.'),
    74: Q('B', 'CascadeType.REMOVE na @ManyToMany między uczniem a kursem. Co grozi?', ['Nic', 'Usunięcie ucznia usunie też kursy', 'Uczeń dostanie nowy numer', 'Kursy stracą nazwy'], 'Usuwać trzeba same powiązania, nie drugą stronę.'),
    75: Q('D', 'Jak zwrócić z API wpis z autorem i nie wpaść w pętlę autor → wpisy → autor?', ['Usunąć klucz obcy', 'Większy stos', 'Lista zamiast zbioru', 'Osobny rekord odpowiedzi z potrzebnymi polami'], 'Encje wskazują na siebie nawzajem. DTO ma tylko to, co wysyłasz.'),
    76: Q('A', 'Typ klucza obcego i głównego różnią się: INT i BIGINT. Co zrobić?', ['Ustawić ten sam typ', 'Nic, zawsze jest dobrze', 'Zmienić oba na tekst', 'Dodać trzecią kolumnę z zamianą typu'], 'MySQL odmówi założenia klucza, a gdzie indziej zabraknie kiedyś zakresu INT.'),
    77: Q('C', 'Czy klucz obcy może wskazywać kolumnę bez UNIQUE?', ['Tak', 'Tak, jeśli jest NOT NULL', 'Nie, musi być wiadomo, który to wiersz', 'Tak, wtedy wskazuje pierwszy wiersz'], 'Potrzebny jest klucz główny albo ograniczenie UNIQUE.'),
    78: Q('B', 'Kategorie: wszystkie poziomy w jednym zapytaniu. Czym?', ['Jednym JOIN', 'WITH RECURSIVE', 'CROSS JOIN', 'GROUP BY rodzic_id'], 'Jeden JOIN sięga o jeden poziom. Przy małej tabeli można też wczytać całość i złożyć drzewo w Javie.'),
    79: Q('A', 'Ścieżka zapisana wprost: „/1/2/3/”. Po co?', ['Szybko znaleźć całe poddrzewo przez LIKE \'/1/%\'', 'Zastąpić klucz główny', 'Ukryć rodzica', 'Pozwolić na kilku rodziców naraz'], 'Cena: po przeniesieniu gałęzi trzeba poprawić ścieżki wszystkich potomków.'),
    80: Q('B', 'Usuwasz kategorię, która ma podkategorie. Co jest najbezpieczniejsze?', ['CASCADE', 'Odmowa i pytanie, gdzie je przenieść', 'Ciche ustawienie NULL', 'Usunięcie produktów z podkategorii'], 'Kaskada mogłaby skasować pół sklepu, a NULL zrobi z nich kategorie główne.'),
    81: Q('C', 'Osobna baza dla każdej mikrousługi. Co z kluczem obcym między nimi?', ['Działa jak zwykle', 'Trzeba skopiować tabelę co minutę', 'Nie ma go, aplikacja musi znieść brakujący wiersz', 'Zastępuje go hasło do drugiej bazy'], 'Klient mógł zniknąć w drugiej usłudze. Pokaż „konto usunięte” zamiast błędu.'),
    82: Q('A', '„Usuń konto”, a faktury muszą zostać. Co zrobić?', ['Wyczyścić dane osoby, zostawić wiersz', 'CASCADE', 'Usunąć faktury', 'Wyłączyć na chwilę klucze obce'], 'Faktura ma własną kopię danych nabywcy, a klucz nadal na coś wskazuje.'),
    83: Q('A', 'Telefony klienta: kolumny telefon1, telefon2, telefon3. Lepiej?', ['Osobna tabela telefony, 1:N', 'telefon4 na zapas', 'Lista po przecinku', 'Tabela pośrednia klientów i klientów'], 'Szukanie numeru to wtedy jedna kolumna, a nie trzy.'),
    84: Q('B', '„Który telefon jest główny?” Jak zapisać, by był najwyżej jeden?', ['Zawsze pierwszy', 'glowny BOOLEAN i indeks unikalny z warunkiem', 'Najkrótszy numer', 'Osobna tabela na każdy telefon'], 'PostgreSQL: UNIQUE (klient_id) WHERE glowny.'),
    85: Q('C', 'Ile tabel na: klient, zamówienie, produkt, z wieloma produktami w zamówieniu?', ['2', '3', '4', '6'], 'Czwarta to pozycje zamówienia. Łączy zamówienia z produktami i trzyma ilość oraz cenę.'),
    86: Q('D', 'Kod kraju jako klucz główny słownika: \'PL\'. Zaleta?', ['Jest dłuższy', 'Nie wymaga klucza obcego', 'Można go często zmieniać', 'Zamówienie czyta się bez JOIN'], 'Dobre dla krótkich, stałych kodów. Nazwy, które się zmieniają, na klucz się nie nadają.'),
    87: Q('D', 'Tabela pośrednia bez żadnego klucza głównego. Co się zdarzy?', ['Nic', 'Błąd przy tworzeniu', 'Brak możliwości JOIN', 'Te same pary dodane po kilka razy'], 'Podwójne kliknięcie wystarczy. Sumy i liczniki przestają się zgadzać.'),
    88: Q('A', 'Dodanie polubienia, które już jest. Jak nie dostać błędu w PostgreSQL?', ['INSERT … ON CONFLICT DO NOTHING', 'Najpierw DELETE', 'Usunąć klucz', 'INSERT wykonany dwa razy w transakcji'], 'Klucz z pary pilnuje, a polecenie spokojnie pomija powtórkę.'),
    89: Q('D', 'Test relacji N:M: co sprawdzisz?', ['Tylko dodanie', 'Nazwy kolumn', 'Czas zapytania', 'Podwójną parę, nieznany numer, usunięcie jednej strony'], 'To trzy miejsca, w których układ może się rozjechać.'),
    90: Q('B', 'Po czym poznać brakującą tabelę pośrednią?', ['Po wolnym DELETE', 'Po liście numerów w tekście lub kolumnach z numerkiem', 'Po dużej liczbie kluczy', 'Po kluczu głównym złożonym z dwóch kolumn'], 'tagi = „1,5,9” oraz tag1, tag2, tag3 to dwa oblicza tego samego błędu.'),
    91: Q('D', 'Rekrutacja: „gdzie jest klucz obcy w 1:N?”', ['Po stronie „jeden”', 'W tabeli pośredniej', 'W obu', 'Po stronie „wiele”'], 'Dodaj powód: wiele dzieci wskazuje jednego rodzica, każde jedną wartością.'),
    92: Q('A', 'Rekrutacja: „co zyskujesz dzięki kluczowi obcemu?”', ['Pewność, że wskazany wiersz istnieje', 'Automatyczny JOIN', 'Mniejszą bazę', 'Szybsze zapisywanie nowych wierszy'], 'Wspomnij o koszcie: sprawdzenie przy zapisie i indeks, który trzeba założyć.'),
    93: Q('D', 'Rekrutacja: „ocena ucznia z kursu: w której tabeli?”', ['Uczniowie', 'Kursy', 'Osobna tabela ocen bez kluczy', 'Zapisy, bo dotyczy pary'], 'Uczeń ma wiele ocen, kurs też. Dopiero para wskazuje jedną.'),
    94: Q('C', 'Które zdanie jest fałszywe?', ['1:1 wymaga zakazu powtórek', 'N:M wymaga osobnej tabeli', 'Klucz obcy zawsze ma indeks', 'NULL w kluczu obcym jest dozwolony'], 'W PostgreSQL, Oracle i SQL Server indeks zakładasz samodzielnie.'),
    95: Q('D', 'Który opis to 1:1?', ['Klient i zamówienia', 'Film i aktorzy', 'Klasa i uczniowie', 'Samochód i jego dowód rejestracyjny'], 'Jeden pojazd ma jeden aktualny dowód. Z historią dowodów byłoby to 1:N.'),
    96: Q('D', '„Kurs pokazuje 31 uczniów, a na liście jest 30 nazwisk”. Co podejrzewasz?', ['Zły ORDER BY', 'Brak kursu', 'Za krótką kolumnę', 'Tę samą osobę zapisaną dwa razy'], 'Sprawdź GROUP BY uczen_id HAVING COUNT(*) > 1 i czy para ma klucz.'),
    97: Q('C', '„Nie mogę usunąć produktu, bo ktoś go kupił”. Najlepsza rada?', ['Usunąć zamówienia', 'Wyłączyć klucz', 'Ukryć produkt kolumną aktywny', 'Zmienić numer produktu w zamówieniach'], 'Historia zakupów zostaje, a sklep go już nie pokazuje.'),
    98: Q('A', 'Ułóż projektowanie relacji.', ['Pytania „ile?”, miejsce klucza, zakaz powtórek, reguła usuwania', 'Indeks, dane, klucz', 'Reguła usuwania, potem tabele', 'Dane testowe, nazwy, a na końcu klucze'], 'Każdy krok korzysta z odpowiedzi poprzedniego.'),
    99: Q('D', 'Co wybierzesz do „artykuł ma wiele tagów, tag wiele artykułów, liczy się kto i kiedy dodał”?', ['Klucz obcy w tagach', '1:1', 'Tekst z listą tagów', 'Tabelę pośrednią z autorem i datą'], '„Kto i kiedy” opisuje powiązanie, więc trafia do jego wiersza.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Każda tabela potrzebuje dwóch kluczy obcych', 'Klucz stoi tam, gdzie wystarczy jedna wartość', 'Relacje powinna pilnować tylko aplikacja', 'Wiele do wielu najlepiej zapisać tekstem'], 'Gdy jedna wartość nie wystarczy po żadnej stronie, potrzebna jest trzecia tabela.'),
  },
  grafiki: [
    { plik: 'q-strona', pytania: [3, 4, 91, 100], svg: ['tabele', { title: 'Autor i książki: klucz stoi przy książce',
      alt: 'Książki Solaris i Cyberiada mają autor_id 1, Bieguni 2. Autorzy: 1 Lem, 2 Tokarczuk. Dwie książki wskazują tego samego autora.',
      tables: [{ name: 'ksiazki', cols: ['tytul', 'autor_id'], rows: [['Solaris', 1], ['Cyberiada', 1], ['Bieguni', 2]], mark: { 0: 'net', 1: 'net', 2: 'host' } }, { name: 'autorzy', cols: ['id', 'nazwisko'], rows: [[1, 'Lem'], [2, 'Tokarczuk']], mark: { 0: 'net', 1: 'host' }, tone: 'ok' }], arrow: 'wskazuje', note: 'Lem musiałby mieć kolumnę z dwoma numerami. Książka potrzebuje jednego.' }] },
    { plik: 'q-kolejnosc', pytania: [31, 33, 60], svg: ['osCzasu', { title: 'Zapis zamówienia z pozycjami w jednej transakcji',
      alt: 'Aplikacja zaczyna transakcję, dodaje zamówienie, dostaje numer 10, dodaje pozycje z numerem 10 i zatwierdza.',
      actors: ['aplikacja', 'baza'], steps: [{ who: 0, text: 'zamówienie', tone: 'net' }, { who: 1, text: 'numer 10', tone: 'ok' }, { who: 0, text: 'pozycje 10', tone: 'net' }, { who: 1, text: 'jest 10? tak', tone: 'ok' }, { who: 0, text: 'COMMIT', tone: 'vio' }], note: 'Błąd przed COMMIT cofa także zamówienie. Usuwasz w odwrotnej kolejności.' }] },
    { plik: 'q-drzewo', pytania: [18, 19, 20, 78], svg: ['tabele', { title: 'Drzewo kategorii w jednej tabeli',
      alt: 'Dom i Ogród nie mają rodzica. Kuchnia ma rodzica 1, czyli Dom. Garnki mają rodzica 2, czyli Kuchnię.',
      tables: [{ name: 'kategorie', cols: ['id', 'nazwa', 'rodzic_id'], rows: [[1, 'Dom', 'NULL'], [2, 'Kuchnia', 1], [3, 'Garnki', 2], [4, 'Ogród', 'NULL']], mark: { 0: 'vio', 3: 'vio' } }, { name: 'co z tego wynika', cols: ['poziom', 'ścieżka'], rows: [[0, 'Dom'], [1, 'Dom > Kuchnia'], [2, 'Dom > Kuchnia > Garnki'], [0, 'Ogród']], mark: { 0: 'vio', 3: 'vio' }, tone: 'ok' }], arrow: 'czytaj', note: 'Każdy JOIN prowadzi o jeden poziom w górę. Całość czyta WITH RECURSIVE.' }] },
    { plik: 'q-para', pytania: [48, 49, 51], svg: ['tabele', { title: 'Zamówienie Ali (klient 1) z adresem numer 2',
      alt: 'Adres 1 należy do klienta 1, adres 2 do klienta 2. Zamówienie klienta 1 z adresem 2 przejdzie przez dwa osobne klucze, ale nie przez klucz z pary.',
      tables: [{ name: 'zamowienia', cols: ['klient_id', 'adres_id'], rows: [[1, 2]], cell: { '0,1': 'no' } }, { name: 'adresy', cols: ['klient_id', 'id', 'miasto'], rows: [[1, 1, 'Opole'], [2, 2, 'Łódź']], cell: { '1,0': 'no', '1,1': 'no' }, tone: 'ok' }], arrow: 'para (1, 2)?', note: 'Adres 2 istnieje, ale pary (1, 2) nie ma. Klucz z pary odrzuci zapis.' }] },
    { plik: 'q-petla', pytania: [42, 43, 44], svg: ['warstwy', { title: 'Co klucz obcy wykryje w drzewie, a czego nie?',
      alt: 'Nieznany szef: odrzucone. Prezes z NULL: dozwolone. Osoba jako własny szef i pętla dwóch osób: przyjęte, trzeba sprawdzić samemu.',
      rows: [{ name: 'szef_id = 99', desc: 'takiej osoby nie ma', tag: 'odrzucone', tone: 'no' }, { name: 'szef_id = NULL', desc: 'nie ma szefa, np. prezes', tag: 'dozwolone', tone: 'ok' }, { name: 'szef_id = własne id', desc: 'zatrzyma to CHECK (szef_id <> id)', tag: 'przyjęte', tone: 'host' }, { name: 'A pod B, B pod A', desc: 'sprawdza aplikacja, idąc w górę drzewa', tag: 'przyjęte', tone: 'host' }], note: 'Klucz obcy pyta tylko: czy taki wiersz istnieje?' }] },
  ],
};
