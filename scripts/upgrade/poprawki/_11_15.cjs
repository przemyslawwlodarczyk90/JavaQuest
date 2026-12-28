// 11/15 Maven: WAR, servlet-api provided, Jetty z Mavena, sterownik JDBC, HikariCP, Flyway z kodu i z wtyczki, Hibernate, test integracyjny
const { MX, PR, pom, plugin, plugins, JUNIT, Q } = require('./_11_wspolne.cjs');
const M = 'src/main/java/', T = 'src/test/java/', W = 'src/main/webapp/', DB = 'src/main/resources/db/migration/';
const wc = (t, n) => t.split('\n').map(x => x && ' '.repeat(n) + x).join('\n');
const API = 'jakarta.servlet:jakarta.servlet-api:6.0.0:provided', H2 = 'com.h2database:h2:2.3.232:runtime', HIK = 'com.zaxxer:HikariCP:6.3.0', FLY = 'org.flywaydb:flyway-core:11.8.2';
const exe = (id, phase, ...goals) => `<execution>\n    <id>${id}</id>${phase ? `\n    <phase>${phase}</phase>` : ''}\n    <goals>\n${goals.map(g => `        <goal>${g}</goal>`).join('\n')}\n    </goals>\n</execution>`;
const WARP = plugin('maven-war-plugin', '', '3.4.0');
const jetty = (port, ex = '') => plugin('jetty-ee10-maven-plugin', `<httpConnector>\n    <port>${port}</port>\n</httpConnector>\n<stopPort>${port + 100}</stopPort>\n<stopKey>stop</stopKey>\n<webApp>\n    <contextPath>/shop</contextPath>\n</webApp>`, '12.0.23', 'org.eclipse.jetty.ee10', ex);
const EXEC = (cls = 'shop.App') => plugin('exec-maven-plugin', `<mainClass>${cls}</mainClass>`, '3.5.0', 'org.codehaus.mojo');
const flyway = (conf = '') => plugin('flyway-maven-plugin', '<url>jdbc:h2:./target/shop</url>\n<user>sa</user>' + (conf ? '\n' + conf : ''), '11.8.2', 'org.flywaydb');
const war = (o = {}) => pom({ aid: 'shop', pack: 'war', deps: [API], build: plugins(WARP), ...o });
const servlet = (name, path, body, imp = '', pkg = 'jakarta') => `package shop;

import ${pkg}.servlet.annotation.WebServlet;
import ${pkg}.servlet.http.HttpServlet;
import ${pkg}.servlet.http.HttpServletRequest;
import ${pkg}.servlet.http.HttpServletResponse;
import java.io.IOException;
${imp}
@WebServlet("${path}")
public class ${name} extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
${wc(body, 8)}
    }
}`;
const HELLO = { [M + 'shop/Hello.java']: servlet('Hello', '/hello', 'response.getWriter().println("hello from shop");') };
const app = (body, imp = '', name = 'App') => ({ [M + `shop/${name}.java`]: `package shop;\n\n${imp ? imp + '\n\n' : ''}public class ${name} {\n    public static void main(String[] args) throws Exception {\n${wc(body, 8)}\n    }\n}` });
const JDBC = 'import java.sql.Connection;\nimport java.sql.DriverManager;\nimport java.sql.ResultSet;';
const ASK = `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:shop");
     ResultSet result = connection.createStatement().executeQuery("SELECT 2 + 3")) {
    result.next();
    System.out.println("wynik: " + result.getInt(1));
}`;
const V1 = { [DB + 'V1__create_product.sql']: 'CREATE TABLE product (id INT PRIMARY KEY, name VARCHAR(50));' };
const V2 = { [DB + 'V2__add_price.sql']: 'ALTER TABLE product ADD price DECIMAL(10, 2);' };
const FP = (conf = '', o = {}) => ({ aid: 'shop', deps: [H2], build: plugins(flyway(conf), EXEC('org.h2.tools.Shell')), ...o });
const SQL = (q, user = '') => `mvn -q exec:java "-Dexec.args=-url jdbc:h2:./target/shop -user sa${user} -sql '${q}'"`;
const START = '(mvn jetty:run > jetty.txt 2>&1 &)      # w drugim terminalu wystarczy: mvn jetty:run';
const get = (port, path, opt = '') => `curl -s ${opt}--retry 40 --retry-delay 1 --retry-connrefused localhost:${port}${path}`;
const code = '-o body.txt -w "%{http_code}\\n" ';
const STOP = 'mvn -q jetty:stop';
const TREE = 'mvn dependency:tree | grep ":\\(compile\\|runtime\\|provided\\)"';
const SHOPDB = `package shop;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.annotation.WebListener;
import org.flywaydb.core.Flyway;

@WebListener
public class Database implements ServletContextListener {
    private HikariDataSource dataSource;

    @Override
    public void contextInitialized(ServletContextEvent event) {
        HikariConfig config = new HikariConfig();
        config.setDriverClassName("org.h2.Driver");
        config.setJdbcUrl("jdbc:h2:mem:shop");
        config.setMaximumPoolSize(5);
        dataSource = new HikariDataSource(config);
        Flyway.configure().dataSource(dataSource).load().migrate();
        event.getServletContext().setAttribute("db", dataSource);
    }

    @Override
    public void contextDestroyed(ServletContextEvent event) {
        dataSource.close();
    }
}`;
const COUNT = { [M + 'shop/Count.java']: servlet('Count', '/count', `DataSource db = (DataSource) getServletContext().getAttribute("db");
try (Connection connection = db.getConnection();
     ResultSet result = connection.createStatement().executeQuery("SELECT COUNT(*) FROM product")) {
    result.next();
    response.getWriter().println("products: " + result.getInt(1));
} catch (SQLException e) {
    response.sendError(500);
}`, 'import java.sql.Connection;\nimport java.sql.ResultSet;\nimport java.sql.SQLException;\nimport javax.sql.DataSource;\n') };
const FULL = { [M + 'shop/Database.java']: SHOPDB, ...COUNT, ...V1, [DB + 'V2__add_products.sql']: "INSERT INTO product VALUES (1, 'kubek'), (2, 'talerz');" };
const IT = (port, path, text) => ({ [T + 'shop/ShopIT.java']: `package shop;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;

class ShopIT {
    @Test
    void answers() throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:${port}${path}")).build();
        HttpResponse<String> response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
        assertEquals(200, response.statusCode());
        assertEquals("${text}", response.body().strip());
    }
}` });
const FAILSAFE = plugin('maven-failsafe-plugin', '', '3.5.4', '', '<execution>\n    <goals>\n        <goal>integration-test</goal>\n        <goal>verify</goal>\n    </goals>\n</execution>');
const jettyIT = port => jetty(port, exe('start', 'pre-integration-test', 'start') + '\n' + exe('stop', 'post-integration-test', 'stop'));
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz servlet i bazę danych. Trzeba z tego zrobić **jeden plik dla serwera**, dobrać biblioteki i pilnować tabel. Nauczysz się budować WAR, uruchamiać go z Mavena i zmieniać bazę przez Flyway.' },
    { naglowek: 'packaging=war i scope=provided dla servlet API', nowyNaglowek: 'WAR i zakres provided', tekst: '**WAR** to ZIP z aplikacją webową. Uruchamia go serwer, np. Tomcat.\n\n- `<packaging>war</packaging>`: Maven zbuduje WAR zamiast JAR.\n- `provided`: „potrzebne do kompilacji, ale na serwerze już jest”. Taka biblioteka **nie trafia do WAR**.\n\nTomcat ma własne servlet API, więc `jakarta.servlet-api` ma zakres `provided`.' },
    { naglowek: 'provided scope jak wypożyczony sprzęt na koncercie', nowyNaglowek: 'Jak koncert w klubie', tekst: 'Klub ma głośniki, zespół przywozi gitary. Na próbie głośniki też są potrzebne, ale nikt nie pakuje ich do busa. Serwer to klub, servlet API to głośniki, a WAR to bus.' },
    { naglowek: 'Scope w zależności od relacji kodu z biblioteką', nowyNaglowek: 'Co trafia do WAR?', tekst: 'Każdy plik projektu ma w WAR swoje miejsce:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Z projektu do pliku shop.war',
      alt: 'Strony z webapp przeglądarka widzi. Klasy, biblioteki i wszystko w WEB-INF są ukryte. Biblioteka provided nie trafia do WAR wcale.',
      tables: [{ name: 'shop.war', cols: ['w projekcie', 'w WAR', 'z przeglądarki'], rows: [['webapp/index.html', '/index.html', 'widać'], ['webapp/WEB-INF/web.xml', 'WEB-INF/web.xml', 'ukryte'], ['src/main/java', 'WEB-INF/classes', 'ukryte'], ['src/main/resources', 'WEB-INF/classes', 'ukryte'], ['compile, runtime', 'WEB-INF/lib', 'ukryte'], ['provided, test', 'nie trafia', '-']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'host', '3,2': 'host', '4,2': 'host', '5,1': 'no' } }], note: 'Sprawdzisz to sam: jar tf target/shop.war' }] } },
    { naglowek: 'Zależność servlet API w projekcie WAR', nowyNaglowek: 'Praktyka: projekt WAR', tekst: 'Dwie rzeczy odróżniają go od zwykłego projektu: `packaging` i `provided`:', kod: `<artifactId>shop</artifactId>
<version>1.0</version>
<packaging>war</packaging>

<dependency>
    <groupId>jakarta.servlet</groupId>
    <artifactId>jakarta.servlet-api</artifactId>
    <version>6.0.0</version>
    <scope>provided</scope>
</dependency>` },
    { naglowek: 'Sterownik JDBC + connection pool', nowyNaglowek: 'Praktyka: baza danych', tekst: '- **Sterownik JDBC** ma zakres `runtime`. Twój kod używa tylko `java.sql`, ale przy uruchomieniu sterownik musi być.\n- **HikariCP** to pula: trzyma otwarte połączenia i je pożycza. Używasz jej klas w kodzie, więc zostaje domyślne `compile`.', kod: `<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <version>2.3.232</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>com.zaxxer</groupId>
    <artifactId>HikariCP</artifactId>
    <version>6.3.0</version>
</dependency>` },
    { naglowek: 'Jak uruchomić migracje bezpośrednio z Mavena', nowyNaglowek: 'Migracje z Mavena', tekst: '**Migracja** to plik SQL z numerem, który zmienia tabele. Flyway pamięta w tabeli `flyway_schema_history`, co już wykonał.\n\n1. Zapisz pliki w `src/main/resources/db/migration`, np. `V1__create_product.sql` (dwa podkreślenia).\n2. Dodaj `flyway-maven-plugin` z adresem bazy.\n3. Uruchom `mvn flyway:migrate`. Wykona tylko nowe pliki.\n4. Sprawdź stan: `mvn flyway:info`.' },
    { naglowek: 'Hibernate (ORM) - zapowiedź', nowyNaglowek: 'Hibernate', tekst: 'Hibernate zamienia obiekty na wiersze tabel i odwrotnie. Dodajesz `org.hibernate.orm:hibernate-core`, a klasy opisujesz adnotacjami `@Entity` i `@Id`. Adnotacje z `jakarta.persistence` przychodzą razem z nim. Hibernate zapisuje dane, a tabele nadal warto tworzyć przez Flyway.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- WAR: starsze i duże systemy w bankach oraz urzędach, na wspólnym serwerze.\n- Spring Boot: zwykle JAR z serwerem w środku, ale może też zbudować WAR.\n- Flyway: w większości projektów z bazą, najczęściej przy starcie programu.\n- `mvn flyway:info` na CI pokazuje, czego brakuje w bazie.' },
    { naglowek: 'Pułapka: servlet-api ze złym scope w projekcie WAR', nowyNaglowek: 'Pułapki', tekst: '- Kod z `javax.servlet` na Tomcacie 10 lub nowszym: kompiluje się, a adres daje **404**. Potrzebne jest `jakarta.servlet`.\n- Sterownik z zakresem `test`: testy działają, a program pisze „No suitable driver”.\n- Zmieniona stara migracja: Flyway zatrzyma się na **checksum mismatch**. Dopisz nową.\n- `V3_name.sql` z jednym podkreśleniem: Flyway domyślnie po cichu go pominie.' },
    { naglowek: 'servlet-api bez jawnego scope=provided', nowyNaglowek: 'Źle: servlet API w WAR', tekst: 'Bez `scope` działa domyślne `compile` i biblioteka trafia do paczki. Tomcat taką kopię pominie, ale inny serwer może pomieszać klasy:', kod: `<dependency>
    <groupId>jakarta.servlet</groupId>
    <artifactId>jakarta.servlet-api</artifactId>
    <version>6.0.0</version>
</dependency>

jar tf target/shop-1.0.war
WEB-INF/lib/jakarta.servlet-api-6.0.0.jar     ← niepotrzebne` },
    { naglowek: 'Poprawka: jawny scope=provided', nowyNaglowek: 'Dobrze: provided', tekst: 'Jedna linia i paczka jest czysta:', kod: `<dependency>
    <groupId>jakarta.servlet</groupId>
    <artifactId>jakarta.servlet-api</artifactId>
    <version>6.0.0</version>
    <scope>provided</scope>
</dependency>

jar tf target/shop-1.0.war
WEB-INF/classes/shop/Hello.class` },
    { naglowek: 'Kiedy jaki scope w projekcie web+db', nowyNaglowek: 'Jak wybrać zakres?', tekst: 'Zadaj trzy pytania:\n\n- Daje to serwer? `provided`.\n- Kod tego nie importuje, ale program potrzebuje? `runtime`.\n- Tylko do testów? `test`.\n- W innym przypadku zostaw `compile`.' },
    { naglowek: 'Katalog: typowe zależności web+db i flyway-maven-plugin', nowyNaglowek: 'Ściąga', tekst: '- `mvn package`: buduje WAR w `target`.\n- `mvn jetty:run`: uruchamia aplikację bez instalowania serwera.\n- `mvn flyway:migrate`: wykonuje nowe migracje.\n- `mvn flyway:info`: pokazuje wykonane i czekające.\n- `mvn flyway:validate`: sprawdza, czy ktoś nie zmienił starych plików.\n- `mvn flyway:clean`: **kasuje wszystko w bazie**, dlatego jest domyślnie zablokowane.' },
    { naglowek: 'Podsumowanie', tekst: 'WAR zawiera twój kod i biblioteki, ale nie to, co daje serwer. Zakres mówi, kiedy biblioteka jest potrzebna. Tabele zmieniaj nowymi migracjami i nigdy nie poprawiaj wykonanych.',
      grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Zakres: gdzie widać bibliotekę?',
        alt: 'compile jest wszędzie. provided nie trafia do WAR. runtime nie jest widoczny w kodzie, ale trafia do WAR. test jest tylko w testach.',
        tables: [{ name: 'zakres zależności', cols: ['zakres', 'w kodzie', 'w testach', 'w WAR', 'przykład'], rows: [['compile', 'tak', 'tak', 'tak', 'HikariCP'], ['provided', 'tak', 'tak', 'nie', 'servlet-api'], ['runtime', 'nie', 'tak', 'tak', 'sterownik JDBC'], ['test', 'nie', 'tak', 'nie', 'JUnit']], cell: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,1': 'ok', '1,2': 'ok', '1,3': 'no', '2,1': 'no', '2,2': 'ok', '2,3': 'ok', '3,1': 'no', '3,2': 'ok', '3,3': 'no' } }], note: 'Brak wpisu scope oznacza compile.' }] } },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zbuduj WAR z jednym servletem i sprawdź, co jest w środku.', hint: 'packaging war, servlet-api z zakresem provided.', solution: MX(war(), 'mvn -q package\njar tf target/shop-1.0.war | grep "WEB-INF/.*[a-z]$"', HELLO) },
    2: { prompt: 'Usuń provided przy servlet API i zobacz, co przybyło w WAR. Potem to napraw.', hint: 'Bez scope działa compile.', solution: MX(war({ deps: ['jakarta.servlet:jakarta.servlet-api:6.0.0'] }), 'mvn -q package\njar tf target/shop-1.0.war | grep "\\.jar"\nsed -i "s#<version>6.0.0</version>#<version>6.0.0</version><scope>provided</scope>#" pom.xml\nmvn -q clean package\njar tf target/shop-1.0.war | grep -c "\\.jar"      # błąd, czyli zero', HELLO) },
    3: { prompt: 'Maven zbudował JAR zamiast WAR. Znajdź brakującą linię.', hint: 'Domyślne packaging to jar.', solution: MX(pom({ aid: 'shop', deps: [API] }), 'mvn -q package\nls target/*.?ar\nsed -i "s#<version>1.0</version>#<version>1.0</version><packaging>war</packaging>#" pom.xml\nmvn -q package\nls target/*.war', HELLO) },
    4: { prompt: 'Dodaj do WAR zwykłą stronę HTML i plik z ustawieniami.', hint: 'src/main/webapp i src/main/resources.', solution: MX(war(), 'mvn -q package\njar tf target/shop-1.0.war | grep "html\\|properties"', { [W + 'index.html']: '<h1>Sklep</h1>', 'src/main/resources/shop.properties': 'currency=PLN' }) },
    5: { prompt: 'Uruchom aplikację bez instalowania serwera i pobierz jej stronę.', hint: 'Wtyczka jetty-ee10-maven-plugin i mvn jetty:run. Adres /shop ustawia contextPath.', solution: MX(war({ build: plugins(WARP, jetty(18105)) }), START + '\n' + get(18105, '/shop/hello') + '\n' + STOP, HELLO) },
    6: { prompt: 'Aplikacja ma mieć na Tomcacie adres /shop, bez numeru wersji.', hint: 'finalName. Tomcat bierze adres z nazwy pliku.', solution: MX(war({ build: '<finalName>shop</finalName>\n' + plugins(WARP) }), 'mvn -q package\nls target/*.war', HELLO) },
    7: { prompt: 'Zespół wymaga pliku web.xml. Niech budowanie padnie, gdy go brakuje.', hint: 'failOnMissingWebXml w maven-war-plugin.', solution: MX(war({ build: plugins(plugin('maven-war-plugin', '<failOnMissingWebXml>true</failOnMissingWebXml>', '3.4.0')) }), 'mvn package > log.txt            # błąd\ngrep -m 1 -o "webxml attribute is required" log.txt\nmkdir -p src/main/webapp/WEB-INF\nmv web.xml src/main/webapp/WEB-INF\nmvn package | grep BUILD', { ...HELLO, 'web.xml': '<web-app xmlns="https://jakarta.ee/xml/ns/jakartaee" version="6.0">\n    <display-name>Sklep</display-name>\n</web-app>' }) },
    8: { prompt: 'Sprawdź, który plik da się pobrać z przeglądarki: notes.txt w webapp czy w WEB-INF.', hint: 'Porównaj kody odpowiedzi HTTP.', solution: MX(war({ build: plugins(WARP, jetty(18108)) }), START + '\n' + get(18108, '/shop/notes.txt', code) + '\n' + get(18108, '/shop/WEB-INF/notes.txt', code) + '\n' + STOP, { ...HELLO, [W + 'notes.txt']: 'publiczne', [W + 'WEB-INF/notes.txt']: 'tajne' }) },
    9: { prompt: 'Połącz się z bazą H2, a w kodzie używaj tylko java.sql.', hint: 'Sterownik z zakresem runtime.', solution: MX({ deps: [H2], build: plugins(EXEC()) }, 'mvn -q compile exec:java', app(ASK, JDBC)) },
    10: { prompt: 'Program pisze „No suitable driver”, choć testy działały. Znajdź przyczynę w pom.xml.', hint: 'Zakres test.', solution: MX({ deps: [H2.replace('runtime', 'test')], build: plugins(EXEC()) }, 'mvn compile exec:java > log.txt   # błąd\ngrep -m 1 -o "No suitable driver found for jdbc:h2:mem:shop" log.txt\nsed -i "s#<scope>test</scope>#<scope>runtime</scope>#" pom.xml\nmvn -q compile exec:java', app(ASK, JDBC)) },
    11: { prompt: 'Pokaż, że zakres runtime chroni kod przed użyciem klas sterownika.', hint: 'Spróbuj importować org.h2.Driver.', solution: MX({ deps: [H2] }, 'mvn compile > log.txt            # błąd\ngrep -m 1 -o "package org.h2 does not exist" log.txt', app('System.out.println(new Driver());', 'import org.h2.Driver;')) },
    12: { prompt: 'Pobierz połączenie z puli HikariCP i wykonaj zapytanie.', hint: 'HikariConfig, HikariDataSource, getConnection.', solution: MX({ deps: [H2, HIK], build: plugins(EXEC()) }, 'mvn -q compile exec:java', app(`HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:shop");
try (HikariDataSource pool = new HikariDataSource(config);
     Connection connection = pool.getConnection();
     ResultSet result = connection.createStatement().executeQuery("SELECT 2 + 3")) {
    result.next();
    System.out.println("wynik: " + result.getInt(1));
}`, 'import com.zaxxer.hikari.HikariConfig;\nimport com.zaxxer.hikari.HikariDataSource;\nimport java.sql.Connection;\nimport java.sql.ResultSet;')) },
    13: { prompt: 'Pula ma 2 połączenia. Zobacz, co się stanie, gdy trzecie jest potrzebne, a nikt nie oddaje.', hint: 'setMaximumPoolSize i krótki setConnectionTimeout.', solution: MX({ deps: [H2, HIK], build: plugins(EXEC()) }, 'mvn -q compile exec:java', app(`HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:shop");
config.setMaximumPoolSize(2);
config.setConnectionTimeout(500);
try (HikariDataSource pool = new HikariDataSource(config)) {
    Connection first = pool.getConnection();
    Connection second = pool.getConnection();
    try {
        pool.getConnection();
    } catch (SQLException e) {
        System.out.println(e.getMessage().replaceAll(" after.*", ""));
    }
    first.close(); // oddaje do puli
    System.out.println("po oddaniu: " + pool.getConnection().isValid(1));
    second.close();
}`, 'import com.zaxxer.hikari.HikariConfig;\nimport com.zaxxer.hikari.HikariDataSource;\nimport java.sql.Connection;\nimport java.sql.SQLException;')) },
    14: { prompt: 'Sprawdź, jakie biblioteki przyszły razem z HikariCP i Flyway.', hint: 'dependency:tree.', solution: MX({ deps: [HIK, FLY] }, 'mvn dependency:tree | grep ":compile"') },
    15: { prompt: 'Utwórz tabele dwiema migracjami przy starcie programu.', hint: 'Flyway.configure().dataSource(…).load().migrate().', solution: MX({ deps: [H2, FLY], build: plugins(EXEC()) }, 'mvn -q compile exec:java | grep "wykonane\\|wersja"', { ...V1, ...V2, ...app(`Flyway flyway = Flyway.configure().dataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1", "sa", "").load();
System.out.println("wykonane: " + flyway.migrate().migrationsExecuted);
System.out.println("drugi raz wykonane: " + flyway.migrate().migrationsExecuted);
System.out.println("wersja: " + flyway.info().current().getVersion());`, 'import org.flywaydb.core.Flyway;') }) },
    16: { prompt: 'Wykonaj migracje bez pisania kodu w Javie. Uruchom polecenie dwa razy.', hint: 'flyway-maven-plugin i mvn flyway:migrate.', solution: MX(FP(), 'mvn flyway:migrate | grep -o "Successfully applied . migrations.*now at version v."\nmvn flyway:migrate | grep -o "Schema .* is up to date"', { ...V1, ...V2 }) },
    17: { prompt: 'Sprawdź, które migracje są wykonane, a które czekają.', hint: 'flyway:info pokazuje Success i Pending.', solution: MX(FP(), 'mvn -q flyway:migrate -Dflyway.target=1\nmvn flyway:info | grep "Versioned"', { ...V1, ...V2 }) },
    18: { prompt: 'Ktoś zmienił wykonaną migrację. Zobacz błąd i napraw to nowym plikiem.', hint: 'Cofnij zmianę w V1 i dopisz V2.', solution: MX(FP(), 'mvn -q flyway:migrate\nsed -i "s/VARCHAR(50)/VARCHAR(90)/" src/main/resources/db/migration/V1__create_product.sql\nmvn flyway:migrate > log.txt     # błąd\ngrep -m 1 -o "Migration checksum mismatch for migration version 1" log.txt\nsed -i "s/VARCHAR(90)/VARCHAR(50)/" src/main/resources/db/migration/V1__create_product.sql\necho "ALTER TABLE product ALTER COLUMN name VARCHAR(90);" > src/main/resources/db/migration/V2__longer_name.sql\nmvn flyway:migrate | grep -o "now at version v."', V1) },
    19: { prompt: 'Flyway nie widzi pliku V2_add_price.sql. Znajdź pomyłkę i spraw, by następna była zauważona.', hint: 'Dwa podkreślenia i validateMigrationNaming.', solution: MX(FP(), 'mvn flyway:migrate | grep -o "now at version v."\nmvn flyway:migrate -Dflyway.validateMigrationNaming=true > log.txt   # błąd\ngrep -m 1 -o "Invalid SQL filenames found" log.txt\nmv src/main/resources/db/migration/V2_add_price.sql src/main/resources/db/migration/V2__add_price.sql\nmvn flyway:migrate | grep -o "now at version v."', { ...V1, [DB + 'V2_add_price.sql']: Object.values(V2)[0] }) },
    20: { prompt: 'Zajrzyj do tabeli, w której Flyway zapisuje swoją historię.', hint: 'flyway_schema_history; w H2 potrzebny jest cudzysłów.', solution: MX(FP(), 'mvn -q flyway:migrate\n' + SQL('SELECT \\"version\\", \\"script\\", \\"success\\" FROM \\"flyway_schema_history\\"'), { ...V1, ...V2 }) },
    21: { prompt: 'Baza ma już tabele zrobione ręcznie. Wprowadź do niej Flyway.', hint: 'Najpierw flyway:baseline.', solution: MX(FP(), SQL('CREATE TABLE product (id INT PRIMARY KEY, name VARCHAR(50))') + '\nmvn flyway:migrate > log.txt     # błąd\ngrep -m 1 -o "Found non-empty schema(s).*no schema history table" log.txt\nmvn flyway:baseline | grep -o "Successfully baselined.*"\nmvn flyway:migrate | grep -o "Successfully applied . migration"', { ...V1, ...V2 }) },
    22: { prompt: 'Wyczyść całą bazę testową. Zobacz, że samo polecenie jest zablokowane.', hint: 'flyway:clean i cleanDisabled. Nigdy na produkcji.', solution: MX(FP(), 'mvn -q flyway:migrate\nmvn flyway:clean > log.txt       # błąd\ngrep -m 1 -o "Unable to execute clean as it has been disabled" log.txt\nmvn flyway:clean -Dflyway.cleanDisabled=false | grep -o "Successfully cleaned.*(e" | sed "s/ (e//"', V1) },
    23: { prompt: 'Usuń hasło do bazy z pom.xml i podaj je z zewnątrz.', hint: 'Zmienna FLYWAY_PASSWORD.', solution: MX(FP(), 'FLYWAY_PASSWORD=tajne mvn flyway:migrate | grep -o "now at version v."\nmvn flyway:info > log.txt        # błąd\ngrep -m 1 -o "Wrong user name or password" log.txt\ngrep -c "tajne" pom.xml          # błąd, czyli zero', V1) },
    24: { prompt: 'Dodaj przykładowe dane tylko w bazie na laptopie, w osobnym katalogu.', hint: 'flyway.locations z dwoma katalogami.', solution: MX(FP(), 'mvn flyway:migrate | grep -o "Successfully applied . migration"\nmvn flyway:migrate "-Dflyway.locations=filesystem:src/main/resources/db/migration,filesystem:src/dev/db" | grep -o "Successfully applied . migration"\n' + SQL('SELECT name FROM product'), { ...V1, 'src/dev/db/R__sample_products.sql': "DELETE FROM product;\nINSERT INTO product VALUES (1, 'kubek');" }) },
    25: { prompt: 'Zapisz i odczytaj obiekt przez Hibernate.', hint: 'hibernate-core, @Entity, @Id i SessionFactory.', solution: MX({ deps: [H2, 'org.hibernate.orm:hibernate-core:6.6.13.Final'], build: plugins(EXEC()) }, 'mvn -q compile exec:java', { [M + 'shop/Product.java']: 'package shop;\n\nimport jakarta.persistence.Entity;\nimport jakarta.persistence.Id;\n\n@Entity\npublic class Product {\n    @Id\n    private long id;\n    private String name;\n\n    protected Product() {\n    }\n\n    public Product(long id, String name) {\n        this.id = id;\n        this.name = name;\n    }\n\n    public String getName() {\n        return name;\n    }\n}', ...app(`Configuration config = new Configuration()
        .addAnnotatedClass(Product.class)
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
        .setProperty("hibernate.hbm2ddl.auto", "create"); // tylko do nauki
try (SessionFactory factory = config.buildSessionFactory()) {
    factory.inTransaction(session -> session.persist(new Product(1, "kubek")));
    factory.inSession(session -> System.out.println(session.find(Product.class, 1L).getName()));
}`, 'import org.hibernate.SessionFactory;\nimport org.hibernate.cfg.Configuration;') }) },
    26: { prompt: 'Stary servlet używa javax.servlet i na nowym serwerze daje 404. Napraw go.', hint: 'Zmień importy i zależność na jakarta.', solution: MX(war({ deps: ['javax.servlet:javax.servlet-api:4.0.1:provided'], build: plugins(WARP, jetty(18126)) }), START + '\n' + get(18126, '/shop/hello', code) + '\n' + STOP + '\nsed -i "s/javax.servlet/jakarta.servlet/g" pom.xml src/main/java/shop/Hello.java\nsed -i "s/4.0.1/6.0.0/" pom.xml\n' + START + '\n' + get(18126, '/shop/hello', '--retry-all-errors ') + '\n' + STOP, { [M + 'shop/Hello.java']: servlet('Hello', '/hello', 'response.getWriter().println("hello from shop");', '', 'javax') }) },
    27: { prompt: 'Wspólny wygląd dwóch aplikacji trzymaj w osobnym WAR i nałóż go na sklep.', hint: 'Overlay: zależność z type war.', solution: PR({ 'theme/pom.xml': pom({ aid: 'theme', pack: 'war', deps: [API], build: plugins(WARP) }), ['theme/' + W + 'style.css']: 'h1 { color: green; }', ['theme/' + W + 'index.html']: '<h1>Strona wspólna</h1>', 'shop/pom.xml': war({ deps: [API, 'shop:theme:1.0::war'] }), ['shop/' + W + 'index.html']: '<h1>Sklep</h1>' }, 'mvn -q -f theme install\nmvn -q -f shop package\njar tf shop/target/shop-1.0.war | grep "css\\|html"\ncat shop/target/shop-1.0/index.html') },
    28: { prompt: 'Niech mvn verify sam uruchomi serwer, sprawdzi adres i zatrzyma serwer.', hint: 'jetty:start i stop w fazach, a test z nazwą *IT przez failsafe.', solution: MX(war({ deps: [API, JUNIT], build: plugins(WARP, jettyIT(18128), FAILSAFE) }), 'mvn verify | grep "Tests run:.*in \\|BUILD"', { ...HELLO, ...IT(18128, '/shop/hello', 'hello from shop') }) },
    29: { prompt: 'Połącz servlet, pulę HikariCP i migracje Flyway uruchamiane przy starcie aplikacji.', hint: 'ServletContextListener z @WebListener. Podaj też klasę sterownika.', solution: MX(war({ deps: [API, H2, HIK, FLY], build: plugins(WARP, jetty(18129)) }), START + '\n' + get(18129, '/shop/count') + '\n' + STOP, FULL) },
    30: { prompt: 'Złóż całość: WAR o nazwie shop, baza z migracjami, test przez HTTP i kontrola zawartości paczki.', hint: 'Połącz zadania 2, 6, 28 i 29.', solution: MX(war({ deps: [API, H2, HIK, FLY, JUNIT], build: '<finalName>shop</finalName>\n' + plugins(WARP, jettyIT(18130), FAILSAFE) }), 'mvn verify | grep "Tests run:.*in \\|BUILD"\njar tf target/shop.war | grep "h2\\|Hikari\\|flyway-core\\|sql"\njar tf target/shop.war | grep "servlet-api\\|junit"      # błąd, czyli nie ma', { ...FULL, ...IT(18130, '/shop/count', 'products: 2') }) },
  },
  quiz: {
    1: Q('B', 'Czym jest plik WAR?', ['Kopią zapasową bazy danych', 'Paczką z aplikacją webową dla serwera', 'Skryptem uruchamiającym program w systemie Linux', 'Spisem bibliotek projektu'], 'To ZIP z ustalonym układem katalogów. Uruchamia go serwer, np. Tomcat, a nie samo polecenie java -jar.'),
    2: Q('D', 'Projekt ma servlet, a mvn package tworzy JAR. Czego brakuje?', ['Pliku index.html', 'Wtyczki maven-jar-plugin w pom.xml', 'Zakresu provided', 'Linii <packaging>war</packaging>'], 'Bez packaging Maven przyjmuje jar. Sama obecność servletu w kodzie niczego nie zmienia.'),
    3: Q('A', 'Dlaczego jakarta.servlet-api ma zakres provided?', ['Serwer ma już te klasy', 'Biblioteka jest płatna', 'Kod nie używa jej podczas kompilacji', 'Tylko testy jej potrzebują'], 'Kompilator potrzebuje API, więc wpis musi być. Na serwerze klasy już są, więc nie trzeba ich pakować.'),
    4: Q('C', 'Które zdanie o provided jest prawdziwe?', ['Biblioteka trafia do WEB-INF/lib', 'Kod jej nie widzi, widzą ją dopiero testy', 'Widać ją w kodzie, ale nie trafia do WAR', 'Maven jej nie pobiera'], 'provided działa jak compile, tylko że bez pakowania. Kto ma ją dać przy uruchomieniu? Serwer.'),
    5: Q('B', 'Gdzie w WAR są twoje skompilowane klasy?', ['W katalogu głównym paczki', 'WEB-INF/classes', 'WEB-INF/lib', 'META-INF/classes'], 'Do WEB-INF/lib trafiają biblioteki jako pliki JAR, a twoje klasy i zasoby leżą w WEB-INF/classes.'),
    6: Q('D', 'Plik notes.txt leży w src/main/webapp. Kto może go pobrać?', ['Nikt, bo nie jest stroną HTML', 'Tylko zalogowany administrator serwera', 'Tylko kod w Javie', 'Każdy, kto zna adres'], 'Wszystko w webapp poza WEB-INF i META-INF jest publiczne. Nie trzymaj tam notatek, haseł ani kopii plików.'),
    7: Q('A', 'Gdzie położyć stronę JSP, której nie wolno otworzyć bezpośrednio?', ['W WEB-INF', 'W webapp/private', 'W katalogu target', 'W src/test/resources, bo testy są ukryte'], 'Serwer nigdy nie wyda pliku z WEB-INF na żądanie przeglądarki. Servlet może go użyć przez forward.'),
    8: Q('C', 'Plik shop.war skopiowano do webapps w Tomcacie. Jaki będzie adres?', ['/', '/webapps/shop', '/shop', '/shop.war'], 'Tomcat bierze adres z nazwy pliku. Dlatego shop-1.0.war da adres /shop-1.0, czego zwykle nie chcesz.'),
    9: Q('B', 'Aplikacja ma działać na Tomcacie pod adresem /. Jak nazwać plik?', ['index.war', 'ROOT.war', 'main.war', 'default.war'], 'ROOT to specjalna nazwa, pisana wielkimi literami. Inne nazwy stają się częścią adresu.'),
    10: Q('D', 'Jak usunąć numer wersji z nazwy zbudowanego WAR?', ['Usunąć version z pom.xml', 'Zmienić packaging', 'Zmienić nazwę katalogu z projektem', 'Ustawić <finalName>shop</finalName>'], 'finalName wpisuje się w sekcji build. Wersja projektu zostaje, zmienia się tylko nazwa pliku w target.'),
    11: Q('A', 'Jaki zakres powinien mieć sterownik JDBC?', ['runtime', 'provided', 'test', 'system'], 'Kod używa tylko java.sql, więc do kompilacji sterownik jest zbędny. Musi być jednak w paczce, bo bez niego nie połączysz się z bazą.'),
    12: Q('C', 'Co zyskujesz, dając sterownikowi runtime zamiast compile?', ['Szybsze zapytania SQL', 'Mniejszy plik WAR', 'Kod nie użyje przypadkiem klas sterownika', 'Automatyczne tworzenie tabel'], 'Import klasy org.postgresql się nie skompiluje. Kod zostaje przy java.sql, więc bazę łatwiej zmienić. W WAR sterownik jest w obu przypadkach.'),
    13: Q('B', 'Program pisze „No suitable driver found for jdbc:h2:…”, a testy działają. Co sprawdzić?', ['Czy tabela ma klucz główny', 'Czy sterownik nie ma zakresu test', 'Czy servlet ma adnotację', 'Czy baza ma dużo wolnego miejsca na dysku'], 'Z zakresem test sterownik jest tylko podczas testów. Ten sam komunikat da też literówka w adresie jdbc.'),
    14: Q('D', 'Dlaczego HikariCP ma zwykle zakres compile?', ['Bo serwer go nie lubi', 'Bo to biblioteka testowa', 'Bo runtime działa wyłącznie ze sterownikami', 'Bo jego klasy są w twoim kodzie'], 'Piszesz new HikariDataSource(…), więc kompilator musi znać tę klasę. To prosta zasada: importujesz, więc compile.'),
    15: Q('A', 'Po co pula połączeń?', ['Otwieranie połączenia trwa, więc pula używa ich ponownie', 'Baza bez puli nie przyjmie zapytania', 'Pula zapisuje kopię danych', 'Pula sama poprawia wolne zapytania SQL'], 'Nowe połączenie to sieć, logowanie i pamięć po stronie bazy. Pula trzyma gotowe i tylko je pożycza.'),
    16: Q('C', 'Co robi connection.close(), gdy połączenie jest z HikariCP?', ['Zamyka całą pulę', 'Zamyka połączenie z bazą na stałe', 'Oddaje połączenie do puli', 'Nic, metoda jest pusta'], 'Dlatego close, najlepiej przez try-with-resources, jest konieczne. Bez niego pula się wyczerpie.'),
    17: Q('B', 'Po godzinie pracy: „Connection is not available, request timed out”. Najczęstsza przyczyna?', ['Za stara wersja Mavena', 'Kod nie zamyka połączeń', 'Servlet API w paczce WAR', 'Za dużo migracji'], 'Każde niezamknięte połączenie znika z puli. Gdy zabraknie wolnych, następny wątek czeka i dostaje błąd. Możliwe są też bardzo wolne zapytania.'),
    18: Q('D', 'Pula ma 10 połączeń, a 12 wątków prosi naraz. Co się stanie?', ['Dwa wątki dostaną błąd od razu', 'Pula powiększy się sama', 'Baza się zatrzyma i trzeba ją uruchomić ponownie', 'Dwa wątki poczekają na wolne'], 'Czekają najwyżej connectionTimeout, domyślnie 30 sekund. Błąd pojawi się dopiero po tym czasie.'),
    19: Q('A', 'Czym jest migracja bazy danych w Flyway?', ['Plikiem z numerem, który zmienia tabele', 'Przeniesieniem bazy na inny serwer', 'Kopią danych robioną raz dziennie', 'Wymianą sterownika JDBC na nowszy'], 'Zwykle to SQL, np. V2__add_price.sql. Dzięki numerom każda baza przechodzi te same kroki w tej samej kolejności.'),
    20: Q('C', 'Skąd Flyway wie, co już wykonał?', ['Z daty plików SQL', 'Z logów Mavena', 'Z tabeli flyway_schema_history', 'Z pliku w katalogu target na dysku'], 'Tabela jest w tej samej bazie. Dlatego każda baza, testowa i produkcyjna, zna własną historię.'),
    21: Q('B', 'Która nazwa pliku jest dobra dla Flyway?', ['V3_add_email.sql', 'V3__add_email.sql', '3-add-email.sql', 'add_email_V3.sql'], 'Litera V, numer, dwa podkreślenia, opis. Pojedyncze podkreślenie to najczęstsza literówka.'),
    22: Q('D', 'Plik V3_add_email.sql ma jedno podkreślenie. Co domyślnie zrobi Flyway?', ['Zgłosi błąd', 'Wykona go na końcu', 'Poprawi nazwę pliku i wykona go normalnie', 'Pominie go'], 'Budowanie jest zielone, a kolumny nie ma. Ustaw validateMigrationNaming=true, a taka pomyłka zatrzyma migrację.'),
    23: Q('A', 'Uruchamiasz mvn flyway:migrate drugi raz, bez nowych plików. Co się stanie?', ['Nic, baza jest aktualna', 'Tabele powstaną od nowa', 'Błąd: tabela już istnieje', 'Wykona się tylko ostatni plik'], 'Flyway porówna pliki z historią i napisze „is up to date”. Dlatego można go bezpiecznie uruchamiać przy każdym starcie.'),
    24: Q('C', 'Zmieniłeś V1, który już wykonano. Co zrobi flyway:migrate?', ['Wykona V1 jeszcze raz', 'Zmieni w bazie tylko różnicę', 'Zatrzyma się: checksum mismatch', 'Przyjmie zmianę bez słowa'], 'Flyway pamięta sumę kontrolną każdego pliku. Zmiana oznacza, że bazy powstałyby z różnych wersji.'),
    25: Q('B', 'W wykonanej już migracji jest pomyłka. Co zrobić?', ['Poprawić ten plik i wykonać repair na produkcji', 'Dopisać nową migrację', 'Usunąć wiersz z historii', 'Skasować bazę produkcyjną'], 'Nowy plik naprawi każdą bazę tak samo. Zmiana starego działa tylko tam, gdzie jeszcze go nie wykonano.'),
    26: Q('D', 'Co robi mvn flyway:info?', ['Wykonuje czekające migracje', 'Kasuje historię', 'Wypisuje dane ze wszystkich tabel w bazie', 'Pokazuje stan każdej migracji'], 'Success to wykonana, Pending to czekająca. Polecenie niczego nie zmienia, więc jest dobre na początek.'),
    27: Q('A', 'Co robi mvn flyway:clean?', ['Usuwa wszystko ze schematu bazy', 'Usuwa katalog target', 'Usuwa tylko tabelę historii', 'Porządkuje nazwy plików'], 'Znikają tabele razem z danymi. Dlatego od Flyway 9 polecenie jest domyślnie zablokowane i nie warto tego zmieniać na produkcji.'),
    28: Q('C', 'Baza ma już tabele, a Flyway wprowadzasz dopiero teraz. Od czego zacząć?', ['Od flyway:clean', 'Od ręcznego dodania tabeli historii', 'Od flyway:baseline', 'Od usunięcia starych tabel z bazy'], 'baseline zapisuje: „do wersji 1 wszystko już jest”. Następne migrate wykona tylko pliki z wyższym numerem.'),
    29: Q('B', '„Found non-empty schema(s) … but no schema history table”. Co to znaczy?', ['Brakuje pliku V1', 'W bazie są tabele, ale nie ma historii Flyway', 'Hasło do bazy jest puste', 'Historia Flyway ma więcej wpisów niż baza tabel'], 'Flyway nie zgaduje, skąd są te tabele. Upewnij się, że to właściwa baza, a potem użyj baseline.'),
    30: Q('D', 'Gdzie Flyway domyślnie szuka plików SQL?', ['W katalogu target/sql', 'W src/main/java obok kodu', 'W katalogu głównym projektu', 'W src/main/resources/db/migration'], 'W gotowym programie to samo miejsce nazywa się classpath:db/migration, bo zasoby trafiają do środka JAR lub WAR.'),
    31: Q('A', 'Jak uruchomić aplikację WAR podczas pracy, bez instalowania serwera?', ['mvn jetty:run', 'java -jar shop.war', 'mvn war:start', 'mvn test -Dweb'], 'Wtyczka Jetty startuje serwer z twoim kodem. Wcześniej trzeba ją dodać do pom.xml.'),
    32: Q('C', 'java -jar shop.war pisze „no main manifest attribute”. Dlaczego?', ['WAR jest uszkodzony', 'Brakuje pliku web.xml', 'Zwykły WAR nie jest programem, potrzebuje serwera', 'Java nie czyta plików ZIP'], 'Nie ma w nim metody main ani serwera. Wyjątkiem jest WAR ze Spring Boot, który ma dodany program startowy.'),
    33: Q('B', 'Servlet z importem javax.servlet na Tomcacie 10.1. Co zobaczysz?', ['Błąd kompilacji', 'Zwykle 404, bo serwer go nie zauważy', 'Ostrzeżenie, ale strona i tak zadziała', 'Prośbę o hasło'], 'Tomcat 10 szuka klas z jakarta.servlet. Dla niego stary servlet to zwykła klasa. Zmień importy i zależność.'),
    34: Q('D', 'Która para jest zgodna?', ['Tomcat 9 i jakarta.servlet 6.0', 'Tomcat 10.1 i javax.servlet 4.0', 'Tomcat 11 i javax.servlet 3.1', 'Tomcat 10.1 i jakarta.servlet 6.0'], 'Granicą jest Tomcat 10: starsze używają javax, nowsze jakarta. Wersja API powinna pasować do serwera.'),
    35: Q('A', 'Kompilujesz z servlet-api 6.1, a serwer ma 6.0. Co grozi?', ['Błąd dopiero po uruchomieniu, przy nowej metodzie', 'Nic, wersje są zawsze zgodne', 'Maven sam zmieni wersję serwera', 'Kompilacja nie przejdzie'], 'Kompilator widzi nowszą metodę, a serwer jej nie ma: NoSuchMethodError. Wpisz wersję API swojego serwera.'),
    36: Q('C', 'Czy WAR musi mieć plik web.xml?', ['Tak, zawsze', 'Tak, gdy ma więcej niż jeden servlet', 'Nie, wystarczą adnotacje', 'Nie, plik jest dziś zabroniony'], '@WebServlet zastępuje wpisy. Wtyczka WAR odpuszcza ten plik, gdy widzi w zależnościach servlet API. Bez niego zgłosi „webxml attribute is required”.'),
    37: Q('B', 'Aplikacja używa H2. Kontener go nie ma. Jaki zakres jest zły?', ['compile', 'provided', 'runtime', 'Każdy oprócz test'], 'provided obiecuje, że serwer da bibliotekę. Tu nie da, więc po wdrożeniu zabraknie sterownika.'),
    38: Q('D', 'Administrator wgrał sterownik JDBC do katalogu lib Tomcata i sam ustawia pulę. Jaki zakres ma sterownik w projekcie?', ['compile, żeby był dwa razy', 'import', 'system, z pełną ścieżką do pliku na serwerze', 'provided albo brak wpisu'], 'Daje go serwer, więc nie pakuj drugiej kopii. Aplikacja bierze gotowy DataSource przez JNDI.'),
    39: Q('A', 'Sterownik jest w WEB-INF/lib, a na Tomcacie nadal „No suitable driver”. Co zwykle pomaga?', ['Podanie klasy sterownika, np. setDriverClassName', 'Zakres provided', 'Usunięcie puli połączeń', 'Drugi egzemplarz sterownika w WEB-INF/classes'], 'DriverManager szuka sterowników raz, zwykle zanim serwer wczyta aplikację. Podana klasa rejestruje się sama.'),
    40: Q('C', 'Czym jest Hibernate?', ['Serwerem aplikacji', 'Narzędziem do migracji', 'Biblioteką łączącą obiekty z tabelami', 'Szybszym sterownikiem JDBC'], 'Sam tworzy większość zapytań SQL. Pod spodem nadal używa JDBC, więc sterownik wciąż jest potrzebny.'),
    41: Q('B', 'Dodajesz hibernate-core. Co z jakarta.persistence-api?', ['Trzeba je pobrać ręcznie ze strony', 'Przyjdzie samo jako zależność', 'Daje je zawsze Java', 'Zastępuje je servlet API'], 'To zależność przechodnia. Zobaczysz ją w dependency:tree.'),
    42: Q('D', 'hibernate.hbm2ddl.auto=create na produkcji. Czym to grozi?', ['Wolniejszą kompilacją', 'Podwójnymi wierszami', 'Zmianą hasła użytkownika bazy danych', 'Utratą danych przy starcie'], 'create usuwa i tworzy tabele od nowa. Na produkcji używaj validate, a tabele zmieniaj przez Flyway.'),
    43: Q('A', 'Flyway i Hibernate w jednym projekcie. Dobry podział?', ['Flyway zmienia tabele, Hibernate zapisuje dane', 'Hibernate tworzy tabele, Flyway je kasuje', 'Oba tworzą tabele, dla pewności', 'Trzeba wybrać jedno, bo się wykluczają'], 'Ustaw hbm2ddl na validate. Hibernate sprawdzi wtedy przy starcie, czy klasy pasują do tabel.'),
    44: Q('C', 'Hasło do bazy w konfiguracji flyway-maven-plugin w pom.xml. Co z tym zrobić?', ['Zapisać je w komentarzu', 'Zostawić, bo repozytorium jest prywatne', 'Usunąć i podać przez FLYWAY_PASSWORD', 'Zapisać je od tyłu'], 'pom.xml trafia do Git i zostaje w historii. Po usunięciu trzeba więc jeszcze zmienić samo hasło w bazie.'),
    45: Q('B', 'Flyway 11 pisze „Unsupported Database: PostgreSQL 17”. Czego zwykle brakuje?', ['Tabeli w bazie', 'Modułu flyway-database-postgresql', 'Hasła administratora bazy w pliku pom.xml', 'Pliku web.xml'], 'Od wersji 10 obsługa wielu baz jest w osobnych bibliotekach. H2 działa z samym flyway-core.'),
    46: Q('D', 'Wtyczka Flyway nie znajduje sterownika. Gdzie można go dodać tylko dla niej?', ['W settings.xml', 'W katalogu db/migration', 'W pluginRepositories, razem z adresem', 'W dependencies wewnątrz plugin'], 'Wtyczka ma własne biblioteki. Wpis w jej dependencies nie trafia do programu.'),
    47: Q('A', 'Trzy kopie programu startują naraz i każda uruchamia Flyway. Co się stanie?', ['Jedna wykona migracje, reszta poczeka', 'Każda migracja wykona się trzy razy', 'Baza utworzy trzy schematy', 'Wszystkie zakończą się błędem'], 'Flyway zakłada blokadę na czas pracy. Następne kopie zobaczą w historii, że wszystko już zrobiono.'),
    48: Q('C', 'Dwie osoby dodały plik V7 na swoich gałęziach. Co będzie po połączeniu?', ['Wykona się nowszy', 'Wykonają się oba, alfabetycznie', 'Flyway zgłosi dwie migracje z tą samą wersją', 'Git sam zmieni numer'], 'Jeden plik musi dostać następny numer. Wiele zespołów używa daty i godziny, np. V202612281030__opis.sql.'),
    49: Q('B', 'V8 jest już w bazie, a z gałęzi przyszło V7. Co domyślnie zrobi migrate?', ['Wykona V7 i jeszcze raz V8', 'Zatrzyma się przy sprawdzaniu', 'Usunie V8', 'Zamieni numery miejscami'], 'V7 powinno być wcześniej. Zmień numer na wyższy. Opcja outOfOrder pozwala na wykonanie, ale kolejność będzie inna w każdej bazie.'),
    50: Q('D', 'Plik R__report_view.sql zamiast V. Kiedy się wykona?', ['Tylko raz', 'Przy każdym uruchomieniu', 'Wyłącznie po poleceniu flyway:repair', 'Po każdej zmianie jego treści'], 'R to migracja powtarzalna, dobra dla widoków i procedur. Wykonuje się po wszystkich plikach V.'),
    51: Q('A', 'Do czego służy flyway:repair?', ['Poprawia tabelę historii, np. sumy kontrolne', 'Naprawia błędny SQL', 'Przywraca usunięte dane', 'Cofa ostatnią migrację'], 'Zmienia tylko historię, a nie tabele. Użyj go, gdy wiesz, dlaczego się nie zgadza, a nie żeby uciszyć błąd.'),
    52: Q('C', 'Jak w darmowym Flyway cofnąć dodanie kolumny?', ['flyway:undo', 'Usunąć plik migracji', 'Nową migracją, która ją usuwa', 'Uruchomić migrate od tyłu'], 'Polecenie undo jest w płatnej wersji. Pamiętaj, że usunięcie kolumny kasuje jej dane.'),
    53: Q('B', 'Migracja usuwa kolumnę, a stara wersja programu jeszcze działa. Co jest bezpieczniejsze?', ['Usunąć kolumnę w nocy', 'Najpierw wdrożyć kod bez tej kolumny, potem ją usunąć', 'Zmienić nazwę kolumny, bo stary kod i tak to zauważy', 'Wyłączyć historię Flyway'], 'Przez chwilę działają obie wersje. Najpierw przestań używać kolumny, a usuń ją w następnym wydaniu.'),
    54: Q('D', 'Czym Liquibase różni się od Flyway?', ['Działa tylko z MySQL', 'Nie zapisuje historii', 'Nie ma wtyczki do Mavena', 'Zmiany można opisać też w XML, YAML i JSON'], 'Oba rozwiązują ten sam problem. Liquibase ma więcej możliwości, a Flyway zwykle prostsze pliki SQL.'),
    55: Q('A', 'Test uruchamia aplikację przez HTTP. W której fazie powinien działać?', ['integration-test', 'compile', 'validate', 'test'], 'Paczka powstaje po fazie test. Serwer uruchom w pre-integration-test, a zatrzymaj w post-integration-test.'),
    56: Q('C', 'Klasa ShopIT nie uruchamia się przy mvn test. Dlaczego?', ['Nazwa musi zaczynać się od Test', 'Brakuje metody main w klasie testowej', 'Końcówka IT jest dla failsafe', 'JUnit nie obsługuje HTTP'], 'Surefire bierze domyślnie m.in. *Test. Failsafe bierze *IT i działa dopiero przy mvn verify, gdy go dodasz.'),
    57: Q('B', 'Dlaczego do testów integracyjnych używa się mvn verify, a nie integration-test?', ['verify jest krótsze', 'Bo inaczej serwer nie zostanie zatrzymany', 'integration-test nie tworzy paczki WAR', 'verify pomija testy'], 'integration-test kończy się przed post-integration-test. verify zamyka serwer i dopiero wtedy ogłasza wynik testów.'),
    58: Q('D', 'Test działa na H2, a na produkcji jest PostgreSQL. Jakie jest ryzyko?', ['Testy będą za wolne', 'H2 zmieni dane w PostgreSQL', 'Żadnego, bo SQL jest wszędzie taki sam', 'Część SQL działa tylko w jednej z nich'], 'Różnią się typy, blokady i funkcje. Testy z prawdziwą bazą ułatwia biblioteka Testcontainers.'),
    59: Q('A', 'Jaki adres JDBC tworzy bazę H2 tylko w pamięci?', ['jdbc:h2:mem:shop', 'jdbc:h2:./shop', 'jdbc:h2:tcp://localhost/shop', 'jdbc:h2:file:shop'], 'mem znika po zamknięciu ostatniego połączenia. Adres z ./ zapisuje plik na dysku.'),
    60: Q('C', 'flyway:migrate z adresem jdbc:h2:mem:shop. Potem startuje program i nie ma tabel. Dlaczego?', ['Flyway nie działa z H2', 'Zabrakło polecenia commit w pliku SQL', 'Baza w pamięci zniknęła razem z Mavenem', 'Program używa innego hasła'], 'Pamięć jednego procesu nie jest widoczna w drugim. Użyj bazy w pliku albo uruchom Flyway w programie.'),
    61: Q('B', 'Moduł web (WAR) zależy od modułu core (JAR). Gdzie trafi core?', ['Do WEB-INF/classes', 'Do WEB-INF/lib', 'Do katalogu głównego WAR', 'Nigdzie, trzeba go skopiować'], 'Dla WAR to zwykła zależność compile. Razem z nim trafią też biblioteki, których core potrzebuje.'),
    62: Q('D', 'Czym jest overlay w maven-war-plugin?', ['Warstwą obrazu Dockera', 'Kopią zapasową WAR', 'Szybszym sposobem kompilacji stron JSP', 'Dołączeniem plików z innego WAR'], 'Dodajesz zależność z type war. Przy takiej samej nazwie wygrywa plik z twojego projektu.'),
    63: Q('A', 'Kiedy lepszy jest JAR ze Spring Boot niż WAR?', ['Gdy program ma działać sam, np. w kontenerze', 'Gdy firma ma wspólny serwer Tomcat', 'Gdy program nie ma testów', 'Gdy aplikacja ma więcej niż jeden servlet'], 'Serwer jest wtedy w środku i wersja zawsze pasuje. WAR ma sens tam, gdzie serwer już istnieje.'),
    64: Q('C', 'Spring Boot jako WAR na zewnętrzny Tomcat. Co zrobić z spring-boot-starter-tomcat?', ['Usunąć z całego projektu', 'Dodać drugi raz', 'Ustawić zakres provided', 'Zmienić na zakres test'], 'Serwer daje zewnętrzny Tomcat. Wtyczka Spring Boot odłoży te pliki do WEB-INF/lib-provided, więc java -jar nadal zadziała.'),
    65: Q('B', 'Dlaczego w projekcie Spring Boot często nie widać jakarta.servlet-api w pom.xml?', ['Spring nie używa servletów', 'Klasy przychodzą z wbudowanym Tomcatem', 'Maven ukrywa takie wpisy', 'Są częścią Javy od wersji 17'], 'Starter webowy dodaje tomcat-embed-core, który ma te klasy. W czystym projekcie WAR wpisujesz API samodzielnie.'),
    66: Q('D', 'mvn package przeszło, ale w WAR jest stara klasa, którą usunięto z kodu. Co zrobić?', ['Zmienić numer wersji Javy w pom.xml', 'Usunąć ~/.m2', 'Dodać provided', 'mvn clean package'], 'Katalog target może trzymać stare pliki. clean usuwa go przed budowaniem.'),
    67: Q('A', 'Jak najszybciej sprawdzić, jakie biblioteki są w WAR?', ['jar tf target/shop.war', 'java -jar target/shop.war', 'Otworzyć pom.xml i policzyć wpisy', 'mvn validate'], 'W pom.xml nie widać bibliotek przechodnich. Lista z gotowej paczki pokazuje to, co naprawdę wdrażasz.'),
    68: Q('C', 'WAR ma 90 MB. Od czego zacząć?', ['Od skrócenia nazw klas', 'Od usunięcia testów z projektu', 'Od listy WEB-INF/lib i dependency:tree', 'Od zmiany packaging na jar'], 'Największe są zwykle biblioteki. Sprawdź, które naprawdę są potrzebne, a które daje serwer. Testy i tak nie trafiają do WAR.'),
    69: Q('B', 'Lombok potrzebny jest tylko podczas kompilacji. Jaki zakres ma zwykle w projekcie WAR?', ['runtime', 'provided', 'test', 'compile'], 'Kod po kompilacji go nie potrzebuje, więc nie musi być w paczce. provided nie zawsze oznacza więc „daje serwer”.'),
    70: Q('D', 'Kod kompiluje się bez servlet-api w pom.xml. Jak to możliwe?', ['Servlety są częścią JDK', 'Maven dodał je sam', 'Kompilator pomija nieznane importy', 'Przyszło razem z inną biblioteką'], 'Sprawdź dependency:tree. Lepiej wpisz API jawnie, bo aktualizacja tamtej biblioteki może je zabrać.'),
    71: Q('A', 'ClassNotFoundException: org.h2.Driver na serwerze, lokalnie działa. Pierwszy krok?', ['Sprawdzić WEB-INF/lib we wdrożonym WAR', 'Przepisać zapytania SQL', 'Zwiększyć pulę połączeń', 'Dodać import org.h2.Driver do każdego servletu'], 'Komunikat mówi, że klasy nie ma w aplikacji. Zwykle winny jest zakres test lub provided.'),
    72: Q('C', 'Gdzie w aplikacji WAR utworzyć pulę połączeń?', ['W każdej metodzie doGet', 'W konstruktorze każdego servletu', 'Raz, w ServletContextListener', 'W pliku index.html'], 'contextInitialized działa raz przy starcie, a contextDestroyed przy zatrzymaniu. Pula tworzona przy każdym żądaniu nic nie daje.'),
    73: Q('B', 'Co zrobić z pulą przy zatrzymaniu aplikacji?', ['Nic, serwer i tak zamyka wszystkie pule', 'Zamknąć ją: dataSource.close()', 'Ustawić rozmiar na 0', 'Usunąć tabelę historii'], 'Serwer działa dalej, gdy wymieniasz aplikację. Niezamknięta pula trzyma połączenia i wątki starej wersji.'),
    74: Q('D', 'Pula na serwerze powinna mieć 500 połączeń, żeby było szybciej?', ['Tak, im więcej, tym lepiej', 'Tak, po jednym na użytkownika', 'Nie, większa niż 10 nie zadziała', 'Nie, za dużo połączeń obciąża bazę'], 'Baza i tak wykona naraz tyle, na ile pozwalają procesor i dysk. Zacznij od domyślnych 10 i mierz.'),
    75: Q('A', 'Dwa serwery, każdy z pulą 40, a baza przyjmuje 60 połączeń. Co się stanie pod obciążeniem?', ['Część prób połączenia się nie uda', 'Baza sama zwiększy limit', 'Pule podzielą się po równo', 'Nic, bo pule są osobne'], '2 × 40 = 80, czyli więcej niż 60. Licz sumę wszystkich kopii programu, także przy ich podmianie.'),
    76: Q('C', 'Co znaczy zakres provided dla mvn test?', ['Biblioteki nie ma w testach', 'Testy zostaną pominięte', 'Biblioteka jest dostępna w testach', 'Trzeba uruchomić Tomcat'], 'Test może więc użyć klas servlet API bez serwera. Znikają dopiero w paczce.'),
    77: Q('B', 'Program uruchamiasz przez mvn exec:java, a biblioteka ma zakres provided. Co grozi?', ['Kompilacja się nie uda', 'NoClassDefFoundError po uruchomieniu', 'Biblioteka załaduje się dwa razy', 'Nic, zakres dotyczy tylko WAR'], 'exec:java bierze domyślnie zakres runtime, w którym provided nie ma. Serwera, który dałby bibliotekę, też nie ma.'),
    78: Q('D', 'Na CI chcesz sprawdzić, czy nikt nie zmienił starych migracji. Co uruchomić?', ['flyway:clean', 'flyway:baseline', 'dependency:tree', 'flyway:validate'], 'validate porównuje pliki z historią w bazie i niczego nie zmienia. Potrzebna jest baza, w której migracje już wykonano.'),
    79: Q('A', 'Migracja przeszła na pustej bazie, a na produkcji pada: kolumna NOT NULL. Dlaczego?', ['W tabeli są już wiersze bez wartości', 'Produkcja ma inny pom.xml', 'Flyway nie zna NOT NULL', 'Plik ma zły numer wersji'], 'Pusta tabela przyjmie wszystko. Dodaj wartość domyślną albo uzupełnij dane przed założeniem warunku. Testuj na kopii z danymi.'),
    80: Q('C', 'Migracja padła w połowie na MySQL. Czemu trudniej to naprawić niż w PostgreSQL?', ['MySQL nie ma historii', 'Flyway na MySQL działa bez numerów wersji', 'MySQL nie cofa wykonanych zmian tabel', 'PostgreSQL nie zgłasza błędów'], 'PostgreSQL cofa całą nieudaną migrację. W MySQL część zmian zostaje, więc rób jedną zmianę w jednym pliku.'),
    81: Q('B', 'Kiedy uruchamiać migracje przez mvn flyway:migrate, a nie w programie?', ['Zawsze, program nie potrafi tego zrobić', 'Gdy program nie powinien mieć prawa zmiany tabel', 'Gdy jest tylko jeden plik', 'Gdy baza jest w pamięci'], 'Osobny krok wdrożenia ma mocniejsze konto, a program tylko prawo do danych. W małych projektach start programu wystarcza.'),
    82: Q('D', 'W migracji są dane testowe: klient „Test Testowy”. Co jest nie tak?', ['Dane muszą być w XML', 'Flyway nie pozwala na INSERT', 'Nazwa klienta jest za długa', 'Trafią też na produkcję'], 'Pliki V wykonują się w każdej bazie. Dane testowe trzymaj w osobnym katalogu, dodanym tylko lokalnie przez locations.'),
    83: Q('A', 'Flyway z ustawieniem classpath:db/migration, uruchomiony po mvn clean, nie widzi plików. Dlaczego?', ['Zasoby nie są jeszcze skopiowane do target', 'clean usuwa pliki z src', 'Trzeba usunąć tabelę historii', 'classpath działa tylko w Tomcacie'], 'Uruchom mvn process-resources flyway:migrate albo wskaż katalog przez filesystem:.'),
    84: Q('C', 'Port 8080 jest zajęty przez inny program. Co zmienić w jetty:run?', ['packaging', 'Nazwę artefaktu', 'Port w httpConnector', 'Zakres servlet API'], 'Jeśli w pom.xml nie ma tego wpisu, wystarczy mvn jetty:run -Djetty.http.port=9090.'),
    85: Q('B', 'mvn jetty:run działa, a po wdrożeniu na Tomcat brakuje biblioteki. Co sprawdzić?', ['Kolor strony błędu', 'Zawartość gotowego WAR', 'Liczbę testów', 'Czy Jetty jest nowszy niż Maven i Java'], 'jetty:run nie używa zbudowanej paczki. Bliżej prawdziwego wdrożenia jest jetty:run-war.'),
    86: Q('D', 'Kolega proponuje <scope>system</scope> dla sterownika z dysku. Co odpowiesz?', ['Dobrze, to najszybsze rozwiązanie', 'Dobrze, ale tylko w WAR', 'Źle, bo system działa tylko w Linuksie', 'Źle, lepsze jest repozytorium Mavena'], 'Ścieżka działa na jednym komputerze, a biblioteka nie trafi do WAR. Użyj Maven Central albo repozytorium firmy.'),
    87: Q('A', 'Które biblioteki NIE powinny znaleźć się w WEB-INF/lib?', ['jakarta.servlet-api i junit', 'HikariCP i flyway-core', 'h2 i hibernate-core', 'slf4j-api i HikariCP'], 'Pierwszą daje serwer (provided), druga jest tylko do testów (test). Pozostałych potrzebuje działająca aplikacja.'),
    88: Q('C', 'Tomcat w logu: „validateJarFile … jar not loaded”, plik servlet-api. Co się stało?', ['Plik jest uszkodzony', 'Serwer nie ma prawa czytać pliku', 'Pominął zbędną kopię z WAR', 'Brakuje web.xml'], 'Tomcat używa własnego API, więc aplikacja może działać. Ustaw jednak provided, bo inny serwer może się zachować inaczej.'),
    89: Q('B', 'Rekrutacja: „compile a runtime, jaka różnica?”', ['Runtime nie trafia do paczki', 'Kod nie może użyć klas z runtime', 'Runtime jest tylko dla testów', 'compile działa wyłącznie podczas kompilacji programu'], 'Oba trafiają do WAR. Nazwa compile myli: taka biblioteka jest dostępna wszędzie, także po uruchomieniu.'),
    90: Q('D', 'Rekrutacja: „po co migracje, skoro mogę wpisać ALTER TABLE ręcznie?”', ['Ręczny SQL jest wolniejszy', 'ALTER TABLE działa tylko w testach', 'Baza odrzuca ręczne zmiany', 'Każda baza dostaje te same zmiany, zapisane w Git'], 'Przy ręcznych zmianach po miesiącu nikt nie wie, czym różni się baza testowa od produkcyjnej.'),
    91: Q('A', 'Rekrutacja: „co jest w WAR, a czego nie ma w JAR?”', ['Katalog WEB-INF i pliki stron', 'Pliki .class', 'Zasoby z src/main/resources', 'Plik MANIFEST.MF'], 'WAR ma też w środku biblioteki. Zwykły JAR z Mavena ich nie zawiera.'),
    92: Q('C', 'Filtr wymaga servlet API także w module core (JAR). Jaki zakres tam?', ['compile, bo core to JAR', 'runtime', 'provided', 'import'], 'Z compile API przeszłoby do modułu web i do jego WAR. provided nie przechodzi dalej, więc web wpisuje je osobno.'),
    93: Q('B', 'Dwie aplikacje na jednym Tomcacie używają różnych wersji HikariCP. Czy to problem?', ['Tak, wygra nowsza', 'Nie, każda ma własne WEB-INF/lib', 'Tak, Tomcat się nie uruchomi', 'Nie, Tomcat połączy obie wersje w jedną'], 'Każdy WAR ma osobny class loader. Problem powstaje, gdy bibliotekę wrzucisz do wspólnego katalogu lib serwera.'),
    94: Q('D', 'Wdrożenie: nowa wersja programu wymaga nowej kolumny. Jaka kolejność?', ['Program, a za tydzień migracja', 'Tylko program', 'Obojętnie', 'Migracja, potem program'], 'Stary kod zwykle nie zauważy dodatkowej kolumny, a nowy bez niej nie zadziała. Przy usuwaniu kolumny kolejność jest odwrotna.'),
    95: Q('A', 'Co wydrukuje flyway:info przy pliku, którego jeszcze nie wykonano?', ['Pending', 'Success', 'Missing', 'Baseline'], 'Missing znaczy coś odwrotnego: wpis jest w historii, ale pliku już nie ma.'),
    96: Q('C', 'Ktoś usunął stary, wykonany plik V2. Co zrobi Flyway?', ['Usunie tabelę z V2', 'Wykona V3 jako V2', 'Zatrzyma się na sprawdzaniu', 'Nie zauważy tego'], 'Zgłosi, że wykonanej migracji nie ma w plikach. Nowej bazy nie dałoby się już zbudować od zera, więc przywróć plik z Git.'),
    97: Q('B', 'Co powinno trafić do Git z tego projektu?', ['Zbudowany plik shop.war', 'pom.xml, kod i migracje', 'Katalog target i plik bazy H2', 'Hasło do bazy testowej'], 'Resztę da się zbudować albo podać z zewnątrz. Migracje są częścią programu, tak jak kod.'),
    98: Q('D', 'Lista kontrolna przed wdrożeniem WAR:', ['Najnowsze wersje, największa pula, brak testów', 'Własna kopia servlet API i hasło w pom.xml', 'Zakres compile wszędzie i migracje poprawione ręcznie', 'Zawartość WAR, wersja serwera, stan migracji'], 'Trzy szybkie polecenia: jar tf, sprawdzenie wersji Tomcata i flyway:info.'),
    99: Q('A', 'Które zdanie jest prawdziwe?', ['runtime trafia do WAR, a provided nie', 'provided trafia do WAR, a runtime nie', 'test i runtime trafiają do WAR', 'Do WAR trafia każda biblioteka z pom.xml'], 'Zapamiętaj pytanie: „czy aplikacja musi to przynieść ze sobą?”. Sterownik tak, servlet API nie.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Wszystkie biblioteki powinny mieć zakres compile, bo wtedy niczego nie zabraknie', 'Tabele najlepiej zmieniać ręcznie', 'Pakuj to, czego nie da serwer, a tabele zmieniaj nowymi migracjami', 'WAR uruchamia się tak samo jak zwykły JAR'], 'Obie zasady mają ten sam cel: na każdym serwerze i w każdej bazie ma być dokładnie to, co sprawdzono.'),
  },
  grafiki: [
    { plik: 'q-zadanie', pytania: [15, 16, 72], svg: ['przeplyw', { title: 'Droga żądania do bazy i z powrotem',
      alt: 'Tomcat przekazuje żądanie servletowi. Servlet pożycza połączenie z puli, pyta bazę, a metoda close oddaje połączenie do puli.',
      steps: [{ code: 'Tomcat', lines: ['przyjmuje', 'GET /shop/count'], tone: 'net' }, { code: 'servlet', lines: ['getConnection()', 'pożycza z puli'], tone: 'host' }, { code: 'baza', lines: ['SELECT …', 'zwraca wynik'], tone: 'host' }, { code: 'close()', lines: ['połączenie', 'wraca do puli'], tone: 'ok' }], note: 'Pula powstaje raz, przy starcie aplikacji.' }] },
    { plik: 'q-adres', pytania: [8, 9, 10], svg: ['tabele', { title: 'Nazwa pliku to adres aplikacji',
      alt: 'shop.war daje adres /shop, shop-1.0.war daje /shop-1.0, a ROOT.war daje adres główny.',
      tables: [{ name: 'katalog webapps w Tomcacie', cols: ['plik', 'adres servletu /hello'], rows: [['shop.war', '/shop/hello'], ['shop-1.0.war', '/shop-1.0/hello'], ['ROOT.war', '/hello']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'ok' } }], note: 'Nazwę ustawisz w pom.xml: <finalName>shop</finalName>' }] },
    { plik: 'q-javax', pytania: [33, 34, 35], svg: ['tabele', { title: 'Jaki serwer, takie servlet API',
      alt: 'Tomcat 9 używa javax.servlet 4.0. Od Tomcata 10 jest jakarta.servlet: 10.1 ma wersję 6.0, a 11 wersję 6.1.',
      tables: [{ name: 'Tomcat i servlet API', cols: ['serwer', 'import w kodzie', 'wersja API'], rows: [['Tomcat 9', 'javax.servlet', '4.0'], ['Tomcat 10.1', 'jakarta.servlet', '6.0'], ['Tomcat 11', 'jakarta.servlet', '6.1']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok' } }], note: 'Zły import się skompiluje, ale serwer nie znajdzie servletu.' }] },
    { plik: 'q-flyway', pytania: [20, 23, 26, 95], svg: ['tabele', { title: 'Co wykona flyway:migrate?',
      alt: 'V1 i V2 są w historii, więc Flyway je pomija. V3 nie ma w historii, więc zostanie wykonane.',
      tables: [{ name: 'pliki i historia', cols: ['plik w projekcie', 'w historii bazy', 'migrate'], rows: [['V1__create_product.sql', 'jest', 'pominie'], ['V2__add_price.sql', 'jest', 'pominie'], ['V3__add_email.sql', 'nie ma', 'wykona']], cell: { '0,1': 'host', '1,1': 'host', '2,1': 'no', '2,2': 'ok' } }], note: 'Historia jest w tabeli flyway_schema_history w tej samej bazie.' }] },
    { plik: 'q-suma', pytania: [24, 25, 96], svg: ['przeplyw', { title: 'Zmieniona stara migracja',
      alt: 'V1 wykonano i zapisano jego sumę. Po zmianie pliku suma jest inna, więc Flyway się zatrzymuje. Rozwiązanie to przywrócić V1 i dopisać V2.',
      steps: [{ code: 'V1 wykonane', lines: ['suma pliku', 'w historii'], tone: 'host' }, { code: 'edycja V1', lines: ['suma pliku', 'jest inna'], tone: 'net' }, { code: 'migrate', lines: ['checksum', 'mismatch'], tone: 'no' }, { code: 'naprawa', lines: ['przywróć V1,', 'dopisz V2'], tone: 'ok' }], note: 'Wykonanych plików się nie zmienia.' }] },
  ],
};
