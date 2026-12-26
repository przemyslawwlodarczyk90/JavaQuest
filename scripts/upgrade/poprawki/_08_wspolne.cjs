// Wspolne klocki rozdzialu 08 SQL: baza H2 w pamieci, pytania SQL sprawdzane narzedziem sql_spr.cjs
const { main, wciecie, PR, metoda, KL, Q } = require('./_07_wspolne.cjs');

// importy dobierane po nazwach klas uzytych poza tekstami i komentarzami
const ZNANE = [
  ...['Connection', 'DatabaseMetaData', 'DriverManager', 'PreparedStatement', 'ResultSet', 'ResultSetMetaData', 'SQLException', 'SQLIntegrityConstraintViolationException', 'Savepoint', 'Statement', 'Timestamp', 'Types'].map(x => 'sql.' + x),
  ...['BufferedReader', 'IOException', 'StringReader', 'StringWriter', 'UncheckedIOException'].map(x => 'io.' + x), 'math.BigDecimal', 'math.RoundingMode',
  'nio.charset.StandardCharsets', 'nio.file.Files', 'nio.file.Path', 'nio.file.StandardOpenOption',
  ...['DayOfWeek', 'Duration', 'Instant', 'LocalDate', 'LocalDateTime', 'LocalTime', 'OffsetDateTime', 'YearMonth', 'ZoneId', 'ZoneOffset', 'format.DateTimeFormatter', 'temporal.ChronoUnit'].map(x => 'time.' + x),
  ...['ArrayList', 'Arrays', 'Collections', 'Comparator', 'HashMap', 'HashSet', 'LinkedHashMap', 'LinkedHashSet', 'List', 'Locale', 'Map', 'Objects', 'Optional', 'Random', 'Set', 'StringJoiner', 'TreeMap', 'TreeSet', 'UUID',
    'function.Function', 'regex.Matcher', 'regex.Pattern', 'stream.Collectors', 'stream.IntStream', 'stream.Stream',
    'concurrent.CompletableFuture', 'concurrent.CountDownLatch', 'concurrent.CyclicBarrier', 'concurrent.ExecutorService', 'concurrent.Executors', 'concurrent.Future', 'concurrent.TimeUnit', 'concurrent.atomic.AtomicInteger'].map(x => 'util.' + x)].map(x => 'java.' + x);
const auto = (kod, dodatkowe = []) => {
  const t = kod.replace(/"""[\s\S]*?"""/g, '""').replace(/"(\\.|[^"\\\n])*"/g, '""').replace(/\/\/.*/g, '');
  const lista = [...new Set([...ZNANE.filter(z => new RegExp(`(?<![.\\w])${z.split('.').pop()}\\b`).test(t)), ...dodatkowe])].sort();
  return lista.map(x => `import ${x};\n`).join('') + (lista.length ? '\n' : '') + kod;
};

const DB = `// mała baza H2 w pamięci; show() wypisuje wynik tak jak konsola bazy
static class Db implements AutoCloseable {
    final Connection connection;

    Db() throws SQLException {
        connection = DriverManager.getConnection("jdbc:h2:mem:"); // bez nazwy: własna, prywatna baza
    }

    Db run(String sql) throws SQLException { // może być kilka poleceń po średniku
        try (Statement statement = connection.createStatement()) {
            statement.execute(sql);
        }
        return this;
    }

    void show(String sql) throws SQLException {
        try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
            int columns = rows.getMetaData().getColumnCount();
            StringJoiner head = new StringJoiner(" | ");
            for (int i = 1; i <= columns; i++) head.add(rows.getMetaData().getColumnLabel(i).toLowerCase());
            System.out.println(head);
            while (rows.next()) {
                StringJoiner line = new StringJoiner(" | ");
                for (int i = 1; i <= columns; i++) line.add(String.valueOf(rows.getObject(i)));
                System.out.println("  " + line);
            }
        }
    }

    int change(String sql) throws SQLException { // ile wierszy zmieniono
        try (Statement statement = connection.createStatement()) {
            return statement.executeUpdate(sql);
        }
    }

    String attempt(String sql) { // kod błędu jest ten sam w każdym języku, a treść nie
        try {
            run(sql);
            return "przyjęte";
        } catch (SQLException e) {
            return "odrzucone, kod " + e.getSQLState();
        }
    }

    @Override
    public void close() throws SQLException {
        connection.close();
    }
}

`;
// program z baza: SQL startowy (tekst SQL) i cialo main; w ciele dostepne jest db
const T = (sql, n = 8) => '"""\n' + wciecie(sql.trim(), n) + '\n' + ' '.repeat(n) + '"""';
const P = (start, body, klocki = '', dod = []) => auto(DB + klocki + main(`try (Db db = new Db()) {\n${start ? `    db.run(${T(start, 12)});\n` : ''}${wciecie(body, 4)}\n}`), dod);
const A = (kod, body, wyj = 'Exception', dod = []) => auto(kod + main(body, wyj), dod); // bez Db

// tabela do pytania: tab('buty', 'nazwa VARCHAR(40), cena INT', [['kalosze', 80]]) daje opis w komentarzu i polecenia
const lit = (v) => v === null ? 'NULL' : typeof v === 'string' ? `'${v.replace(/'/g, "''")}'` : String(v);
const tab = (nazwa, kolumny, wiersze) => {
  const glebia = kolumny.replace(/\([^()]*\)/g, ''), nazwy = glebia.split(',').map(k => k.trim().split(' ')[0]).filter(k => !/^(PRIMARY|FOREIGN|UNIQUE|CHECK|CONSTRAINT)$/.test(k));
  return {
    opis: `-- ${nazwa}: ${nazwy.join(' | ')}\n` + wiersze.map(w => `--   ${w.map(v => v === null ? 'NULL' : v).join(' | ')}\n`).join(''),
    sql: `CREATE TABLE ${nazwa}(${kolumny});` + wiersze.map(w => `INSERT INTO ${nazwa} VALUES(${w.map(lit).join(',')});`).join(''),
  };
};
// S('B', pytanie, opcje, wyjasnienie, 'SELECT …', [tabele], sp)
// polecenia z sp.przed (transakcja, widok, indeks) uczen musi widziec w kodzie; ukryte zostaja tylko wtedy, gdy sp.kod podaje osobny program do sprawdzenia
const S = (l, q, o, w, kod, tabele = [], sp = {}) => {
  const { przed = '', ...reszta } = sp, widoczne = przed && !sp.kod ? przed.trim().replace(/;(?=\S)/g, ';\n') + '\n' : '';
  return Q(l, q, o, w, tabele.map(t => t.opis).join('') + widoczne + kod, { sql: 1, przed: tabele.map(t => t.sql).join('') + (sp.kod ? przed : ''), ...reszta });
};
// jak S, ale pytanie dotyczy bledu: opcja poprawna opisuje blad
const B = (l, q, o, w, kod, tabele = [], sp = {}) => S(l, q, o, w, kod, tabele, { co: 'blad', ...sp });

module.exports = { auto, DB, T, P, A, tab, S, B, Q, main, wciecie, PR, metoda, KL };
