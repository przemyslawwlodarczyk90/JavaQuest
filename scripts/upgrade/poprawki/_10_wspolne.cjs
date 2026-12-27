// Wspolne klocki rozdzialu 10: pomocnicze metody JDBC, ktore zamieniaja SQLException na DataException
const base = require('./_09_wspolne.cjs');
const DB = `static class DataException extends RuntimeException {
    DataException(String message, Throwable cause) {
        super(message, cause);
    }
}

static void bind(PreparedStatement statement, Object... values) throws SQLException {
    for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
}

static int run(Connection connection, String sql, Object... values) { // ile wierszy się zmieniło
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        bind(statement, values);
        return statement.executeUpdate();
    } catch (SQLException e) {
        throw new DataException("Błąd zapisu, kod " + e.getSQLState(), e);
    }
}

static int insertKey(Connection connection, String sql, Object... values) { // numer nadany przez bazę
    try (PreparedStatement statement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
        bind(statement, values);
        statement.executeUpdate();
        try (ResultSet keys = statement.getGeneratedKeys()) {
            keys.next();
            return keys.getInt(1);
        }
    } catch (SQLException e) {
        throw new DataException("Błąd zapisu, kod " + e.getSQLState(), e);
    }
}

static long number(Connection connection, String sql, Object... values) { // jedna liczba
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        bind(statement, values);
        try (ResultSet row = statement.executeQuery()) {
            row.next();
            return row.getLong(1);
        }
    } catch (SQLException e) {
        throw new DataException("Błąd odczytu, kod " + e.getSQLState(), e);
    }
}

`;
// DB i do tego odczyt listy przez RowMapper
const QUERY = DB + `interface RowMapper<T> {
    T map(ResultSet row) throws SQLException;
}

static <T> List<T> query(Connection connection, String sql, RowMapper<T> mapper, Object... values) { // jedyna pętla po wynikach
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        bind(statement, values);
        try (ResultSet row = statement.executeQuery()) {
            List<T> result = new ArrayList<>();
            while (row.next()) result.add(mapper.map(row));
            return result;
        }
    } catch (SQLException e) {
        throw new DataException("Błąd odczytu, kod " + e.getSQLState(), e);
    }
}

`;
const ind = b => b.split('\n').map(l => l ? '    ' + l : l).join('\n');
/** Rekord z jednym polem connection i metodami DAO; impl np. ' implements UserDao'. */
const dao = (name, body, impl = '') => `record ${name}(Connection connection)${impl} {\n${ind(body)}\n}\n\n`;
module.exports = { ...base, DB, QUERY, dao, ind };
