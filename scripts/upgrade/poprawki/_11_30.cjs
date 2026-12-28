// 11/30 Projekt koncowy: jeden sklep (Product, Repository, Service, App, Gson, test, config) budowany naprawde w Ant, Maven i Gradle
const { PR, xml, pom, plugin, plugins, JUNIT, gradle, Q } = require('./_11_wspolne.cjs');
const M = 'src/main/java/shop/', T = 'src/test/java/shop/', CFG = 'src/main/resources/config.properties';
const wc = (t, n) => t.split('\n').map(x => x && ' '.repeat(n) + x).join('\n');
const target = (name, body, dep = '') => `<target name="${name}"${dep ? ` depends="${dep}"` : ''}>\n${wc(body, 4)}\n</target>`;
const MODEL = {
  [M + 'Product.java']: 'package shop;\n\npublic record Product(int id, String name, int price) {\n}',
  [M + 'ProductRepository.java']: `package shop;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class ProductRepository {
    private final Map<Integer, Product> products = new LinkedHashMap<>();

    public void save(Product product) {
        products.put(product.id(), product);
    }

    public Optional<Product> findById(int id) {
        return Optional.ofNullable(products.get(id));
    }

    public List<Product> findAll() {
        return List.copyOf(products.values());
    }
}`,
};
const SERVICE = { [M + 'ProductService.java']: `package shop;

import java.util.Comparator;

public class ProductService {
    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public Product mostExpensive() {
        return repository.findAll().stream()
                .max(Comparator.comparingInt(Product::price))
                .orElseThrow();
    }
}` };
const SAVE = 'var repository = new ProductRepository();\nrepository.save(new Product(1, "mleko", 4));\nrepository.save(new Product(2, "ser", 30));\nrepository.save(new Product(3, "chleb", 6));';
const app = (body, imp = '', ex = '') => ({ [M + 'App.java']: `package shop;\n\n${imp ? imp + '\n\n' : ''}public class App {\n    public static void main(String[] args)${ex} {\n${wc(body, 8)}\n    }\n}` });
const PLAIN = app(SAVE + '\nSystem.out.println(new ProductService(repository).mostExpensive());');
const LOAD = 'var config = new Properties();\ntry (var in = App.class.getResourceAsStream("/config.properties")) {\n    config.load(in);\n}\nSystem.out.println(config.getProperty("app.name") + ", " + config.getProperty("app.env"));\n';
const CONF = app(LOAD + SAVE + '\nSystem.out.println(new ProductService(repository).mostExpensive());', 'import java.io.IOException;\nimport java.util.Properties;', ' throws IOException');
const FULL = app(LOAD + SAVE + '\nSystem.out.println(new Gson().toJson(new ProductService(repository).mostExpensive()));', 'import com.google.gson.Gson;\nimport java.io.IOException;\nimport java.util.Properties;', ' throws IOException');
const cfg = (env = 'dev') => ({ [CFG]: `app.name=Sklep\napp.env=${env}` });
const TEST = (name = 'ser') => ({ [T + 'ProductServiceTest.java']: `package shop;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class ProductServiceTest {
    @Test
    void findsMostExpensive() {
        var repository = new ProductRepository();
        repository.save(new Product(1, "mleko", 4));
        repository.save(new Product(2, "ser", 30));
        assertEquals("${name}", new ProductService(repository).mostExpensive().name());
    }
}` });
const SRC = { ...MODEL, ...SERVICE };
const ALL = { ...SRC, ...FULL, ...cfg(), ...TEST() };
const TOK = { ...SRC, ...FULL, ...cfg('@app.env@'), ...TEST() };
const GSON = 'com.google.code.gson:gson:2.11.0', CENTRAL = 'https://repo.maven.apache.org/maven2';
// ANT({ lib, cfg, test, tok, thin }): kolejne etapy build.xml
const ANT = (o = {}) => {
  const jar = o.thin ? '<jar destfile="out/app.jar" basedir="out/classes">\n    <manifest>\n        <attribute name="Main-Class" value="shop.App"/>\n        <attribute name="Class-Path" value="../lib/gson.jar"/>\n    </manifest>\n</jar>' : `<jar destfile="out/app.jar" basedir="out/classes">\n${o.lib ? '    <zipfileset src="lib/gson.jar" excludes="META-INF/**"/>\n' : ''}    <manifest>\n        <attribute name="Main-Class" value="shop.App"/>\n    </manifest>\n</jar>`;
  return { 'build.xml': xml([
    ...(o.tok ? ['<property name="app.env" value="dev"/>'] : []),
    target('clean', '<delete dir="out"/>'),
    ...(o.lib ? [target('libs', `<mkdir dir="lib"/>\n<get src="${CENTRAL}/com/google/code/gson/gson/2.11.0/gson-2.11.0.jar"\n     dest="lib/gson.jar" skipexisting="true"/>`)] : []),
    target('compile', `<mkdir dir="out/classes"/>\n<javac srcdir="src/main/java" destdir="out/classes" includeantruntime="false" release="25"${o.lib ? ' classpath="lib/gson.jar"' : ''}/>${o.cfg ? `\n<copy todir="out/classes"${o.tok ? ' overwrite="true"' : ''}>\n    <fileset dir="src/main/resources"/>${o.tok ? '\n    <filterset>\n        <filter token="app.env" value="${app.env}"/>\n    </filterset>' : ''}\n</copy>` : ''}`, o.lib ? 'libs' : ''),
    ...(o.test ? [target('test', '<mkdir dir="out/test"/>\n<javac srcdir="src/test/java" destdir="out/test" includeantruntime="false"\n       classpath="out/classes:lib/junit.jar"/>\n<java jar="lib/junit.jar" fork="true" failonerror="true">\n    <arg line="execute --disable-banner --details=summary --scan-class-path"/>\n    <arg value="--class-path=out/classes${path.separator}out/test"/>\n</java>', 'compile')] : []),
    target('jar', jar, o.test ? 'test' : 'compile'),
  ].join('\n'), 'name="app" default="jar"') };
};
const SHADE = plugin('maven-shade-plugin', '<transformers>\n    <transformer implementation="org.apache.maven.plugins.shade.resource.ManifestResourceTransformer">\n        <mainClass>shop.App</mainClass>\n    </transformer>\n</transformers>', '3.6.0', '', '<execution>\n    <phase>package</phase>\n    <goals>\n        <goal>shade</goal>\n    </goals>\n</execution>');
const FILT = '<resources>\n    <resource>\n        <directory>src/main/resources</directory>\n        <filtering>true</filtering>\n    </resource>\n</resources>\n';
const DELIM = plugin('maven-resources-plugin', '<useDefaultDelimiters>false</useDefaultDelimiters>\n<delimiters>\n    <delimiter>@</delimiter>\n</delimiters>');
const PROD = '<profiles>\n    <profile>\n        <id>prod</id>\n        <properties>\n            <app.env>prod</app.env>\n        </properties>\n    </profile>\n</profiles>';
const MVN = (o = {}) => ({ 'pom.xml': pom({ deps: [...(o.lib === 0 ? [] : [GSON]), ...(o.test === 0 ? [] : [JUNIT])], ...(o.tok ? { props: { 'app.env': 'dev' }, extra: PROD } : {}), ...(o.fat || o.tok ? { build: (o.tok ? FILT : '') + plugins(...(o.tok ? [DELIM] : []), ...(o.fat ? [SHADE] : [])) } : {}), ...o.pom }) });
const TOKG = 'val env = providers.gradleProperty("app.env").getOrElse("dev")\n\ntasks.processResources {\n    inputs.property("env", env)\n    filter { line -> line.replace("@app.env@", env) }\n}';
const GR = (o = {}) => ({ 'settings.gradle.kts': 'rootProject.name = "app"', 'build.gradle.kts': gradle({ ver: '1.0', plugins: ['application', ...(o.fat ? ['com.gradleup.shadow:9.2.2'] : [])], main: 'shop.App', deps: o.lib === 0 ? [] : ['implementation ' + GSON], test: o.test === 0 ? 0 : 1, extra: [o.tok ? TOKG : '', o.extra || ''].filter(Boolean).join('\n\n'), ...o.g }) });
const ALL3 = o => ({ ...ANT({ lib: 1, cfg: 1, test: 1, ...o }), ...MVN({ fat: 1, ...o }), ...GR({ fat: 1, ...o }) });
const JARS = 'out/app.jar target/app-1.0.jar build/libs/app-1.0-all.jar';
const GIT = 'git init -q; git config core.autocrlf false; git config user.name Nauka; git config user.email nauka@example.com';
const IGN = { '.gitignore': 'out/\ntarget/\nbuild/\n.gradle/\nlib/\nwork/\nrelease/\ndependency-reduced-pom.xml' };
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'To projekt końcowy rozdziału. Zbudujesz mały sklep **trzy razy**: w Ant, w Mavenie i w Gradle. Kod programu się nie zmieni. Na końcu porównasz trzy gotowe pliki JAR.' },
    { naglowek: 'JavaQuest Build Lab: jeden projekt, trzy narzędzia', nowyNaglowek: 'Co budujemy?', tekst: '- `Product`: numer, nazwa, cena.\n- `ProductRepository`: przechowuje produkty.\n- `ProductService`: znajduje najdroższy.\n- `App`: czyta `config.properties` i wypisuje wynik jako JSON.\n- `ProductServiceTest`: sprawdza, czy wybór jest dobry.\n\nDo JSON użyjesz biblioteki **Gson**, a do testu **JUnit**.' },
    { naglowek: 'Trzy wersje tego samego projektu jak trzy tłumaczenia jednej książki', nowyNaglowek: 'Jak jedno ciasto w trzech piekarnikach', tekst: 'Składniki są te same: kod, plik z ustawieniami, biblioteka. Piekarniki mają inne pokrętła. Po upieczeniu próbujesz każdego ciasta i sprawdzasz, czy smakuje **tak samo**.' },
    { naglowek: 'Mapowanie między trzema wersjami tego samego projektu', nowyNaglowek: 'Ten sam krok w trzech narzędziach', tekst: 'Gdy znasz jedną kolumnę, łatwo odczytasz pozostałe:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Od kodu do gotowego JAR',
      alt: 'Każdy krok budowania ma odpowiednik w Ant, Mavenie i Gradle. W Ant piszesz targety sam, w pozostałych kroki są gotowe.',
      tables: [{ name: 'co uruchamiasz lub wpisujesz', cols: ['krok', 'Ant', 'Maven', 'Gradle'], rows: [['pobierz Gson', '<get>', '<dependency>', 'implementation'], ['kompiluj', '<javac>', 'compile', 'compileJava'], ['skopiuj ustawienia', '<copy>', 'process-resources', 'processResources'], ['testuj', '<java> + JUnit', 'test', 'test'], ['jeden duży JAR', '<zipfileset>', 'plugin shade', 'plugin Shadow'], ['gotowy plik', 'out/', 'target/', 'build/libs/']], cell: { '0,1': 'host', '1,1': 'host', '2,1': 'host', '3,1': 'host', '4,1': 'host', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok', '4,2': 'ok', '0,3': 'ok', '1,3': 'ok', '2,3': 'ok', '3,3': 'ok', '4,3': 'ok' } }], note: 'Żółte: opisujesz krok sam. Zielone: krok lub plugin jest gotowy.' }] } },
    { naglowek: 'Wersja Ant - pełny łańcuch targetów', nowyNaglowek: 'Praktyka: Ant', tekst: 'Piszesz każdy krok i kolejność. Test stoi przed pakowaniem:', kod: `<target name="compile" depends="libs">…</target>
<target name="test" depends="compile">…</target>
<target name="jar" depends="test">
    <jar destfile="out/app.jar" basedir="out/classes">
        <zipfileset src="lib/gson.jar" excludes="META-INF/**"/>
        <manifest>
            <attribute name="Main-Class" value="shop.App"/>
        </manifest>
    </jar>
</target>` },
    { naglowek: 'Wersja Maven - pom.xml z shade i profilami', nowyNaglowek: 'Praktyka: Maven', tekst: 'Podajesz zależności i plugin. Kolejność kroków jest gotowa:', kod: `mvn package            # kompilacja, testy, JAR
mvn package -Pprod     # to samo z ustawieniami produkcji
java -jar target/app-1.0.jar` },
    { naglowek: 'Jak zestawić wersję Gradle tego samego projektu', nowyNaglowek: 'Wersja Gradle krok po kroku', tekst: '1. W `settings.gradle.kts` podaj nazwę projektu.\n2. Dodaj pluginy `application` i `com.gradleup.shadow`.\n3. Wpisz `mavenCentral()` i zależności.\n4. Ustaw `mainClass` i `useJUnitPlatform()`.\n5. Uruchom `gradle build`, a potem JAR z końcówką `-all`.' },
    { naglowek: 'Dlaczego SelfCheckMain zamiast prawdziwego JUnit w demo Ant', nowyNaglowek: 'Test musi umieć zatrzymać budowanie', tekst: 'Test, który tylko coś wypisuje, niczego nie pilnuje. W każdej wersji **zepsuj go celowo** i sprawdź, że plik JAR nie powstał. W Ant odpowiada za to `failonerror="true"`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Taki mały projekt możesz pokazać na rozmowie o pracę.\n- W nowym zespole szybko przetłumaczysz znane kroki na inne narzędzie.\n- Przy zmianie narzędzia tak samo porównasz stary i nowy JAR.' },
    { naglowek: 'Pułapka: traktowanie różnic składni jako różnic możliwości', nowyNaglowek: 'Pułapki', tekst: '- Trzy narzędzia w jednym katalogu służą **tylko do nauki**. W pracy wybierz jedno.\n- Gson w `build.xml`, `pom.xml` i `build.gradle.kts` musi mieć tę samą wersję.\n- Program działa w projekcie, bo widzi jego pliki. Sprawdź JAR w pustym katalogu.\n- `out`, `target`, `build` i `lib` nie trafiają do Git.' },
    { naglowek: 'Błędne założenie o możliwościach na podstawie długości konfiguracji', nowyNaglowek: 'Źle: ocena po długości pliku', tekst: 'Liczba linii nie mówi, czy wynik jest dobry:', kod: `wc -l build.xml pom.xml build.gradle.kts
# „Gradle ma najmniej linii, więc jest najlepszy”` },
    { naglowek: 'Poprawka: porównanie po finalnym efekcie, nie długości', nowyNaglowek: 'Dobrze: porównaj działanie', tekst: 'Uruchom każdy JAR i porównaj wyniki:', kod: `java -jar out/app.jar > ant.txt
java -jar target/app-1.0.jar > maven.txt
java -jar build/libs/app-1.0-all.jar > gradle.txt
cmp ant.txt maven.txt && cmp maven.txt gradle.txt` },
    { naglowek: 'Jak wykorzystać ten kapszton w praktyce', nowyNaglowek: 'Kiedy wrócić do tej lekcji?', tekst: 'Gdy trafisz do projektu z narzędziem, które znasz słabiej. Znajdź swój krok w tabeli i sprawdź odpowiednik. Możesz też dodać do sklepu własną funkcję i zbudować ją od nowa trzy razy.' },
    { naglowek: 'Podsumowanie', tekst: 'Umiesz już zbudować, przetestować i spakować program na trzy sposoby. Narzędzie się zmienia, a droga od kodu do JAR jest ta sama.',
      grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Droga całego projektu',
        alt: 'Kod i biblioteka, potem testy, potem jeden plik JAR i na końcu próba w pustym katalogu.',
        steps: [{ code: 'kod + Gson', lines: ['kompilacja', 'i ustawienia'], tone: 'net' }, { code: 'test', lines: ['błąd', 'zatrzymuje'], tone: 'host' }, { code: 'app.jar', lines: ['program', 'i biblioteka'], tone: 'ok' }, { code: 'pusty katalog', lines: ['java -jar', 'naprawdę działa?'], tone: 'ok' }], note: 'Te cztery kroki są takie same w Ant, Mavenie i Gradle.' }] } },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zacznij od kodu: produkt, magazyn produktów i App. Skompiluj je bez narzędzia budowania.', hint: 'javac -d i find.', solution: PR({ ...MODEL, ...app('var repository = new ProductRepository();\nrepository.save(new Product(1, "mleko", 4));\nSystem.out.println(repository.findById(1).orElseThrow());\nSystem.out.println(repository.findById(9).isPresent());') }, 'javac -d out/classes $(find src/main -name "*.java")\nfind out -name "*.class" | sort\njava -cp out/classes shop.App') },
    2: { prompt: 'Dodaj ProductService, który znajduje najdroższy produkt.', hint: 'max i Comparator.comparingInt.', solution: PR({ ...SRC, ...PLAIN }, 'javac -d out/classes $(find src/main -name "*.java")\njava -cp out/classes shop.App') },
    3: { prompt: 'Napisz pierwszy build.xml: clean, compile i jar.', hint: 'Main-Class w manifeście.', solution: PR({ ...SRC, ...PLAIN, ...ANT() }, 'ant -q\njava -jar out/app.jar\nant -q clean; ls') },
    4: { prompt: 'Czytaj nazwę sklepu z config.properties. Dopilnuj, by plik trafił do JAR.', hint: 'copy po kompilacji.', solution: PR({ ...SRC, ...CONF, ...cfg(), ...ANT({ cfg: 1 }) }, 'ant -q\njar tf out/app.jar | grep config\njava -jar out/app.jar') },
    5: { prompt: 'Dodaj Gson do wersji Ant. Niech Ant sam go pobierze i zostawi obok programu.', hint: 'get ze skipexisting i Class-Path.', solution: PR({ ...SRC, ...FULL, ...cfg(), ...ANT({ lib: 1, cfg: 1, thin: 1 }) }, 'ant -q\nls lib\njava -jar out/app.jar\nmkdir -p other/empty; cp out/app.jar other/empty/\n(cd other/empty; java -jar app.jar 2>&1 | grep -m 1 -o "NoClassDefFoundError.*")      # działa tylko obok lib') },
    6: { prompt: 'Dołącz Gson do środka JAR, by program działał w pustym katalogu.', hint: 'zipfileset.', solution: PR({ ...SRC, ...FULL, ...cfg(), ...ANT({ lib: 1, cfg: 1 }) }, 'ant -q\nmkdir empty; cp out/app.jar empty/\n(cd empty; java -jar app.jar)') },
    7: { prompt: 'Dodaj do Ant test JUnit. Zepsuj go i sprawdź, że JAR nie powstał.', hint: 'junit-platform-console-standalone zapisany jako lib/junit.jar.', solution: PR({ ...SRC, ...FULL, ...cfg(), ...TEST('mleko'), ...ANT({ lib: 1, cfg: 1, test: 1 }) }, '# lib/junit.jar pobierz z Maven Central: org.junit.platform, junit-platform-console-standalone\nant > log.txt                    # błąd\ngrep -m 1 -o "expected: .*" log.txt\nls out/app.jar                   # błąd: pliku nie ma\nsed -i "s/assertEquals(\\"mleko\\"/assertEquals(\\"ser\\"/" src/test/java/shop/ProductServiceTest.java\nant -q > log.txt && java -jar out/app.jar') },
    8: { prompt: 'Zbuduj w Ant wersję dev i prod z jednego pliku z ustawieniami.', hint: 'Znacznik @app.env@ i filterset. Przed drugą wersją clean, bo Ant porównuje daty plików i może zostawić stary JAR.', solution: PR({ ...SRC, ...FULL, ...cfg('@app.env@'), ...ANT({ lib: 1, cfg: 1, tok: 1 }) }, 'ant -q; java -jar out/app.jar | head -1\nant -q clean jar -Dapp.env=prod; java -jar out/app.jar | head -1') },
    9: { prompt: 'Napisz najmniejszy pom.xml dla tego samego kodu, na razie bez bibliotek.', hint: 'Grupa, nazwa, wersja i release.', solution: PR({ ...SRC, ...PLAIN, ...MVN({ lib: 0, test: 0, pom: { deps: undefined } }) }, 'mvn -q package\njava -cp target/app-1.0.jar shop.App') },
    10: { prompt: 'Dodaj w Mavenie Gson i plik z ustawieniami. Zobacz, że zasoby kopiują się same.', hint: 'src/main/resources.', solution: PR({ ...SRC, ...FULL, ...cfg(), ...MVN({ test: 0 }) }, 'mvn -q package dependency:copy-dependencies\njar tf target/app-1.0.jar | grep config\njava -cp "target/app-1.0.jar;target/dependency/*" shop.App') },
    11: { prompt: 'Uruchom test w Mavenie i sprawdź, że błąd zatrzymuje pakowanie.', hint: 'mvn package uruchamia też test.', solution: PR({ ...SRC, ...FULL, ...cfg(), ...TEST('mleko'), ...MVN() }, 'mvn package > log.txt            # błąd\ngrep -m 1 -o "expected: .*" log.txt\nls target/*.jar 2> /dev/null     # błąd: pliku nie ma\nsed -i "s/assertEquals(\\"mleko\\"/assertEquals(\\"ser\\"/" src/test/java/shop/ProductServiceTest.java\nmvn package | grep "Tests run:" | tail -1\nls target/*.jar') },
    12: { prompt: 'Zbuduj w Mavenie jeden duży JAR.', hint: 'maven-shade-plugin i mainClass.', solution: PR({ ...ALL, ...MVN({ fat: 1 }) }, 'mvn -q package\nls target/*.jar\nmkdir empty; cp target/app-1.0.jar empty/\n(cd empty; java -jar app-1.0.jar)') },
    13: { prompt: 'Dodaj profil prod, który zmienia app.env.', hint: 'filtering i znacznik @app.env@.', solution: PR({ ...TOK, ...MVN({ fat: 1, tok: 1 }) }, 'mvn -q package; java -jar target/app-1.0.jar | head -1\nmvn -q clean package -Pprod; java -jar target/app-1.0.jar | head -1') },
    14: { prompt: 'Sprawdź, które biblioteki trafią do programu, a które służą tylko testom.', hint: 'dependency:list z includeScope.', solution: PR({ ...ALL, ...MVN() }, 'mvn dependency:list -DincludeScope=runtime | grep -o "[a-z_-]*:jar:[0-9.]*:[a-z]*"\nmvn dependency:list | grep -c ":test"') },
    15: { prompt: 'Napisz pliki Gradle dla tego samego kodu i uruchom program.', hint: 'Plugin application i gradle run.', solution: PR({ ...SRC, ...FULL, ...cfg(), ...GR({ test: 0 }) }, 'gradle -q run') },
    16: { prompt: 'Uruchom test w Gradle, zepsuj go i napraw.', hint: 'useJUnitPlatform.', solution: PR({ ...SRC, ...FULL, ...cfg(), ...TEST('mleko'), ...GR() }, 'gradle build > log.txt           # błąd\ngrep "FAILED" log.txt | head -2\nls build/test-results/test/*.xml\nsed -i "s/assertEquals(\\"mleko\\"/assertEquals(\\"ser\\"/" src/test/java/shop/ProductServiceTest.java\ngradle build | grep "BUILD"') },
    17: { prompt: 'Zbuduj duży JAR w Gradle.', hint: 'Plugin Shadow, plik z końcówką -all.', solution: PR({ ...ALL, ...GR({ fat: 1 }) }, 'gradle -q build\nls build/libs\nmkdir empty; cp build/libs/app-1.0-all.jar empty/\n(cd empty; java -jar app-1.0-all.jar)') },
    18: { prompt: 'Zbuduj w Gradle wersję dev i prod.', hint: '-Papp.env=prod i processResources.', solution: PR({ ...TOK, ...GR({ fat: 1, tok: 1 }) }, 'gradle -q shadowJar; java -jar build/libs/app-1.0-all.jar | head -1\ngradle -q shadowJar -Papp.env=prod; java -jar build/libs/app-1.0-all.jar | head -1') },
    19: { prompt: 'Przenieś wersje bibliotek do katalogu wersji.', hint: 'gradle/libs.versions.toml i libs.gson.', solution: PR({ ...ALL, ...GR(), 'gradle/libs.versions.toml': '[versions]\ngson = "2.11.0"\n\n[libraries]\ngson = { module = "com.google.code.gson:gson", version.ref = "gson" }' }, `sed -i 's/implementation("${GSON}")/implementation(libs.gson)/' build.gradle.kts\ngrep "libs" build.gradle.kts\ngradle -q run`) },
    20: { prompt: 'Dodaj task printInfo, który wypisze nazwę, wersję i liczbę bibliotek programu.', hint: 'runtimeClasspath i doLast.', solution: PR({ ...ALL, ...GR({ extra: 'val libraries = configurations.runtimeClasspath.map { it.files.size }\nval title = "$name $version"\n\ntasks.register("printInfo") {\n    group = "help"\n    description = "Wypisuje informacje o projekcie"\n    val count = libraries\n    val text = title\n    doLast {\n        println("$text, bibliotek: ${count.get()}")\n    }\n}' }) }, 'gradle -q printInfo\ngradle -q tasks --group help | grep printInfo') },
    21: { prompt: 'Zmień tylko test. Sprawdź, których kroków Gradle nie powtórzy.', hint: 'UP-TO-DATE.', solution: PR({ ...ALL, ...GR() }, 'gradle -q build\nsed -i "s/void findsMostExpensive/void findsCheese/" src/test/java/shop/ProductServiceTest.java\ngradle build | grep "compile\\|:test\\|:jar"') },
    22: { prompt: 'Zbuduj projekt trzema narzędziami i porównaj wyniki trzech plików JAR.', hint: 'cmp na zapisanych wynikach.', solution: PR({ ...ALL, ...ALL3() }, 'ant -q > log.txt; mvn -q package; gradle -q shadowJar\nfor j in ' + JARS + '; do java -jar $j > $(echo $j | cut -d/ -f1).txt; done\ncat out.txt\ncmp out.txt target.txt && cmp target.txt build.txt && echo "trzy takie same wyniki"') },
    23: { prompt: 'Porównaj klasy sklepu w trzech plikach JAR.', hint: 'jar tf, sort i cmp.', solution: PR({ ...ALL, ...ALL3() }, 'ant -q > log.txt; mvn -q package; gradle -q shadowJar\nfor j in ' + JARS + '; do jar tf $j | grep "^shop/.*class$\\|^config" | sort > $(echo $j | cut -d/ -f1).txt; done\ncat out.txt\ncmp out.txt target.txt && cmp target.txt build.txt && echo "te same pliki"') },
    24: { prompt: 'Sprawdź, czy wszystkie trzy wersje używają tego samego Gson.', hint: 'Szukaj numeru w trzech plikach.', solution: PR({ ...ALL, ...ALL3() }, 'grep -o "gson-[0-9.]*[0-9]" build.xml\nmvn dependency:tree | grep -o "gson:jar:[0-9.]*"\ngradle -q dependencies --configuration runtimeClasspath | grep -m 1 -o "gson:gson:[0-9.]*"') },
    25: { prompt: 'Dodaj do sklepu sumę cen razem z testem. Sprawdź, że każde narzędzie uruchamia nowy test.', hint: 'mapToInt(…).sum(). Test ma swoją klasę.', solution: PR({ ...MODEL, [M + 'ProductService.java']: SERVICE[M + 'ProductService.java'].replace(/\}$/, '\n    public int total() {\n        return repository.findAll().stream().mapToInt(Product::price).sum();\n    }\n}'), ...FULL, ...cfg(), ...TEST(), [T + 'TotalTest.java']: 'package shop;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\nimport org.junit.jupiter.api.Test;\n\nclass TotalTest {\n    @Test\n    void sumsPrices() {\n        var repository = new ProductRepository();\n        repository.save(new Product(1, "mleko", 4));\n        repository.save(new Product(2, "ser", 30));\n        assertEquals(34, new ProductService(repository).total());\n    }\n}', ...ALL3() }, 'ant test | grep -o "[0-9]* tests successful"\nmvn test | grep "Tests run:" | tail -1\ngradle -q test; ls build/test-results/test/*.xml') },
    26: { prompt: 'Przygotuj .gitignore i sprawdź, że do Git trafią tylko źródła.', hint: 'out, target, build, .gradle, lib i dependency-reduced-pom.xml, który tworzy shade.', solution: PR({ ...ALL, ...ALL3(), ...IGN }, `${GIT}\nant -q > /dev/null; mvn -q package; gradle -q shadowJar\ngit add .; git commit -qm "Sklep"\ngit ls-files | grep -v "^src"\ngit ls-files | grep "jar$\\|class$"      # błąd, czyli nie ma takich plików`) },
    27: { prompt: 'Zbuduj projekt z czystej kopii, bez plików z twojego katalogu.', hint: 'git clone.', solution: PR({ ...ALL, ...MVN({ fat: 1 }), ...GR({ fat: 1 }), ...IGN }, `${GIT}\ngit add .; git commit -qm "Sklep"\ngit clone -q . work\n(cd work; mvn -q package; java -jar target/app-1.0.jar)\n(cd work; gradle -q shadowJar; java -jar build/libs/app-1.0-all.jar)`) },
    28: { prompt: 'Napisz plik CI, który sprawdza projekt Mavenem i Gradle jako dwa osobne zadania.', hint: 'Dwa wpisy w jobs działają równolegle.', solution: PR({ ...ALL, ...MVN({ fat: 1 }), ...GR({ fat: 1 }), '.github/workflows/ci.yml': `name: ci
on: [push, pull_request]
permissions:
  contents: read
jobs:
${['maven', 'gradle'].map(x => `  ${x}:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 25
          cache: ${x}
      - run: ${x === 'maven' ? './mvnw -B verify' : './gradlew build'}`).join('\n')}` }, 'grep "run: " .github/workflows/ci.yml\nmvn -q verify && gradle -q build && echo "oba przechodzą"') },
    29: { prompt: 'Wydaj wersję 2.0: numer z tagu, JAR, suma kontrolna i próba w pustym katalogu.', hint: 'git describe, -Drevision i sha256sum.', solution: PR({ ...ALL, ...MVN({ fat: 1, pom: { ver: '${revision}', props: { revision: 'dev' } } }), ...IGN }, `${GIT}\ngit add .; git commit -qm "Sklep"; git tag v2.0\nVERSION=$(git describe --tags --exact-match | sed "s/^v//")\nmvn -q package -Drevision=$VERSION\nmkdir release; cp target/app-$VERSION.jar release/\ncd release\nsha256sum *.jar > sums.txt; sha256sum -c sums.txt\njava -jar app-$VERSION.jar`) },
    30: { prompt: 'Połącz wszystko: trzy narzędzia, wersja prod, testy i porównanie wyników jednym skryptem.', hint: 'Skrypt ma zatrzymać się na pierwszym błędzie.', solution: PR({ ...TOK, ...ALL3({ tok: 1 }), 'check.sh': 'set -e\nmkdir -p result\nant -q -Dapp.env=prod > result/ant.log\nmvn -q clean package -Pprod\ngradle -q clean build -Papp.env=prod\njava -jar out/app.jar > result/ant.txt\njava -jar target/app-1.0.jar > result/maven.txt\njava -jar build/libs/app-1.0-all.jar > result/gradle.txt\ncmp result/ant.txt result/maven.txt\ncmp result/maven.txt result/gradle.txt\ncat result/ant.txt\necho "Ant, Maven i Gradle: ten sam wynik"' }, 'bash check.sh') },
  },
  quiz: {
    1: Q('B', 'Budujesz ten sam kod w Ant, Mavenie i Gradle. Co powinno być takie samo?', ['Długość pliku budowania', 'Działanie gotowego programu', 'Nazwa katalogu z wynikiem', 'Czas budowania'], 'Narzędzie jest drogą, a nie celem. Porównuj to, co robi JAR.'),
    2: Q('D', 'Gdzie w projekcie położysz config.properties, by Maven i Gradle same go dołączyły?', ['src/main/java', 'target', 'W głównym katalogu projektu, obok pom.xml', 'src/main/resources'], 'Zawartość tego katalogu trafia na początek JAR. W Ant dodajesz własne copy.'),
    3: Q('A', 'Program z Ant nie znajduje config.properties, a kompilacja się udała. Czego brakuje?', ['Zadania copy dla zasobów', 'Nowszej Javy', 'Pliku pom.xml', 'Klasy Product'], '<javac> tworzy tylko klasy. Innych plików nie kopiuje.'),
    4: Q('C', 'java -jar app.jar zgłasza NoClassDefFoundError: com/google/gson/Gson. Co to znaczy?', ['Kod App ma literówkę', 'Zła wersja Javy', 'Gson nie ma w JAR ani w Class-Path', 'Plik config.properties jest pusty lub ma złe klucze'], 'Dołącz bibliotekę do dużego JAR albo wpisz ją w manifeście.'),
    5: Q('B', 'Jak sprawdzić, że JAR nie zależy od plików projektu?', ['Uruchomić go w IDE', 'Uruchomić go w pustym katalogu', 'Policzyć klasy', 'Zmienić mu nazwę'], 'W projekcie program może przypadkiem znaleźć lib albo plik z ustawieniami.'),
    6: Q('D', 'Test w wersji Ant nie przeszedł, a JAR powstał. Co poprawisz?', ['Usunę test', 'Dodam echo', 'Zmienię nazwę targetu jar na package', 'jar ma zależeć od test, a test mieć failonerror="true"'], 'Potrzebne są oba: właściwa kolejność i zatrzymanie po błędzie.'),
    7: Q('A', 'Które polecenie Mavena uruchomi testy i utworzy JAR?', ['mvn package', 'mvn compile', 'mvn clean', 'mvn test'], 'package wykonuje wszystkie wcześniejsze fazy, także test.'),
    8: Q('C', 'Które polecenie Gradle zbuduje JAR i uruchomi testy?', ['gradle jar', 'gradle classes', 'gradle build', 'gradle assemble z pluginem application'], 'jar i assemble nie uruchamiają testów. build to assemble oraz check.'),
    9: Q('B', 'Gdzie znajdziesz gotowy JAR w trzech wersjach projektu?', ['Zawsze w target', 'out (Ant, bo tak ustawiono), target (Maven), build/libs (Gradle)', 'Zawsze w lib', 'W src/main'], 'W Ant miejsce wybierasz sam. W pozostałych są domyślne katalogi.'),
    10: Q('D', 'Kto w Ant dba o kolejność kroków?', ['Nikt', 'Maven', 'Kolejność wynika z położenia targetów w pliku', 'Ty, przez depends'], 'Położenie targetu w pliku nie ma znaczenia.'),
    11: Q('A', 'Jaki zakres ma JUnit w pom.xml?', ['test', 'provided', 'runtime', 'compile'], 'Dzięki temu nie trafi do gotowego programu.'),
    12: Q('C', 'Jaki zapis w Gradle odpowiada zakresowi test?', ['compileOnly', 'runtimeOnly', 'testImplementation', 'implementation z dopiskiem test na końcu'], 'Biblioteka jest widoczna tylko dla kodu z src/test.'),
    13: Q('B', 'gradle build tworzy app-1.0.jar i app-1.0-all.jar. Który wyślesz znajomemu?', ['app-1.0.jar', 'app-1.0-all.jar', 'Oba w jednym archiwum', 'Żaden'], 'Plik -all ma w środku Gson. Zwykły JAR zawiera tylko twoje klasy.'),
    14: Q('D', 'W target są app-1.0.jar i original-app-1.0.jar. Czym jest drugi?', ['Kopią zapasową kodu', 'Starszą wersją', 'Programem zbudowanym bez uruchamiania testów', 'Zwykłym JAR sprzed dołączenia bibliotek'], 'Plugin shade zastępuje główny plik, a oryginał zachowuje.'),
    15: Q('A', 'Po co profil prod w pom.xml?', ['By zmienić ustawienia budowania', 'By przyspieszyć Javę', 'By ukryć kod', 'By usunąć testy'], 'W projekcie zmienia app.env. W dużych programach lepiej podać takie ustawienia przy starcie.'),
    16: Q('C', 'Co odpowiada -Pprod w Gradle?', ['Dokładnie to samo', '--profile', 'Własna właściwość, np. -Papp.env=prod', 'Osobny plik build.gradle.kts dla każdego środowiska'], 'Skrypt sam decyduje, co z tą wartością zrobi.'),
    17: Q('B', 'Plik ma app.env=@app.env@ i po zbudowaniu nic się nie zmieniło. Czego brakuje?', ['Testu', 'Filtrowania z tym znacznikiem', 'Klasy App', 'Zapisu w JSON'], 'Ant używa @…@ domyślnie w filterset. W Mavenie trzeba ustawić delimiter.'),
    18: Q('D', 'Chcesz podnieść Gson do nowej wersji. Ile miejsc zmienisz w tym projekcie do nauki?', ['Jedno', 'Żadnego', 'Każdy plik Java, który importuje klasę Gson', 'Trzy, po jednym na narzędzie'], 'To jeden z powodów, by w prawdziwym projekcie mieć jedno narzędzie.'),
    19: Q('A', 'Ant pobiera Gson, ale program pada, bo brakuje kolejnej biblioteki, której używa Gson. Dlaczego Maven nie ma tego problemu?', ['Czyta zależności zależności', 'Zgaduje', 'Pobiera całe Maven Central', 'Zmienia kod Gson'], 'Ant pobiera tylko podany plik. Gson działa sam, ale większe biblioteki często potrzebują wielu innych.'),
    20: Q('C', 'Które pliki powinny być w Git?', ['target i build', 'Tylko plik JAR', 'Kod, testy, zasoby i pliki budowania', 'Wszystko, co jest w katalogu, razem z .gradle'], 'Wyniki da się odtworzyć. Dodaj też wrapper.'),
    21: Q('B', 'Sprawdzasz trzy JAR i dwa wypisują „dev”, a jeden „prod”. Od czego zaczniesz?', ['Od zmiany kodu App', 'Od porównania poleceń i config.properties w środku', 'Od usunięcia Gson', 'Od nowego projektu'], 'unzip -p app.jar config.properties pokaże wartość wpisaną podczas budowania.'),
    22: Q('D', 'Trzy pliki JAR działają tak samo, ale mają różne rozmiary. Czy to błąd?', ['Tak, zawsze', 'Tak, w Gradle', 'Tak, bo program w środku na pewno jest inny', 'Zwykle nie: różnią się manifest i pliki META-INF'], 'Ważniejsze są klasy, zasoby i wynik działania.'),
    23: Q('A', 'Dodajesz nową klasę Category. Co musisz zmienić w plikach budowania?', ['Nic', 'Wpisać ją w pom.xml', 'Dodać target', 'Dodać ją do settings.gradle.kts'], 'Wszystkie trzy narzędzia biorą cały katalog z kodem.'),
    24: Q('C', 'Klasa testu nazywa się ProductChecks. Która wersja domyślnie jej nie uruchomi?', ['Gradle', 'Żadna', 'Maven', 'Wszystkie trzy, bo nazwa testu musi zawierać Test'], 'Surefire szuka nazw *Test, Test*, *Tests i *TestCase.'),
    25: Q('B', 'Uruchamiasz gradle build drugi raz bez zmian. Co się stanie?', ['Wszystko od nowa', 'Kroki będą UP-TO-DATE', 'Błąd', 'JAR zniknie'], 'Wejścia i wyniki są takie same, więc nie ma czego robić.'),
    26: Q('D', 'mvn package uruchomione drugi raz bez zmian?', ['Nie robi nic', 'Usuwa target', 'Pobiera ponownie wszystkie biblioteki z Internetu', 'Pomija kompilację, ale testy uruchomi znowu'], 'Maven nie zapamiętuje wyniku testów między uruchomieniami.'),
    27: Q('A', 'Zmieniono tylko test. Który krok Gradle może pominąć?', ['compileJava', 'compileTestJava', 'test', 'Żaden'], 'Kod programu się nie zmienił, więc jego klasy są aktualne.'),
    28: Q('C', 'gradle run działa, a java -jar build/libs/app-1.0.jar nie. Dlaczego?', ['run używa innego kodu', 'JAR jest uszkodzony', 'run sam dodaje biblioteki i klasę główną', 'Program można uruchamiać wyłącznie przez Gradle'], 'Zwykły JAR nie ma Gson ani Main-Class. Użyj Shadow albo installDist.'),
    29: Q('B', 'Do czego służy mainClass w bloku application?', ['Nazywa projekt', 'Wskazuje klasę z metodą main', 'Wybiera test', 'Ustawia pakiet'], 'Używa jej run, a plugin Shadow wpisuje ją do manifestu.'),
    30: Q('D', 'Dlaczego wyłączamy META-INF/** przy dołączaniu gson.jar w Ant?', ['Bo jest tajne', 'Bo zajmuje najwięcej miejsca', 'Bo Java nie potrafi czytać takiego katalogu', 'By nie mieszać manifestu i podpisów biblioteki z twoimi'], 'Uwaga: innym bibliotekom META-INF/services jest potrzebne.'),
    31: Q('A', 'Dodajesz do dużego JAR bibliotekę z META-INF/services. Co zrobisz w Shadow?', ['mergeServiceFiles()', 'Usunę services', 'Zmienię nazwę JAR', 'Wyłączę testy'], 'Pliki o tej samej nazwie zostaną połączone, a nie nadpisane.'),
    32: Q('C', 'findById zwraca Optional. Co zyskuje osoba, która go używa?', ['Szybszy program', 'Mniejszy JAR', 'Widać, że produktu może nie być', 'Pewność, że produkt o tym numerze zawsze istnieje'], 'Musi zdecydować, co zrobić przy braku. To lepsze niż niespodziewane null.'),
    33: Q('B', 'Dlaczego logika „najdroższy produkt” jest w ProductService, a nie w App?', ['Bo tak wymaga Maven', 'By łatwo ją przetestować bez uruchamiania programu', 'Bo App musi być pusta', 'Bo Gson tego wymaga'], 'Test tworzy magazyn, dwa produkty i sprawdza jedną metodę.'),
    34: Q('D', 'mostExpensive() dla pustego sklepu. Co się stanie przy orElseThrow()?', ['Zwróci null', 'Zwróci produkt o cenie 0', 'Poczeka, aż ktoś doda pierwszy produkt', 'NoSuchElementException'], 'Dopisz test takiego przypadku i zdecyduj, czy to właściwe zachowanie.'),
    35: Q('A', 'Dwa produkty mają tę samą najwyższą cenę. Co zrobi zespół?', ['Ustali zasadę i zapisze ją w teście', 'Zostawi to przypadkowi', 'Zabroni takich cen', 'Zmieni narzędzie budowania'], 'max zwraca wtedy jeden z nich. Klient powinien wiedzieć który.'),
    36: Q('C', 'Dlaczego Product jest rekordem?', ['Bo rekordy są szybsze w Ant', 'Bo Gson nie zna klas', 'Bo przechowuje dane i nie wymaga pisania equals', 'Bo tylko rekord można zapisać w kolekcji Map'], 'Rekord ma też gotowy konstruktor, metody odczytu i toString.'),
    37: Q('B', 'Cena jest zapisana jako int. Jak zapisać 4 zł 50 gr?', ['4,50', 'Jako grosze: 450', 'Jako dwa produkty', 'Jako tekst'], 'double daje błędy zaokrągleń. Dobry jest też BigDecimal.'),
    38: Q('D', 'Main-Class ma wartość App zamiast shop.App. Wynik?', ['Działa', 'Ostrzeżenie', 'Java wypisze listę wszystkich klas z pliku JAR', 'Could not find or load main class App'], 'Potrzebna jest pełna nazwa z pakietem.'),
    39: Q('A', 'Który plik mówi Gradle, jak nazywa się projekt?', ['settings.gradle.kts', 'gradle.properties', 'pom.xml', 'gradlew'], 'Bez rootProject.name użyta będzie nazwa katalogu, a na CI może być inna.'),
    40: Q('C', 'Po co katalog wersji libs.versions.toml w tak małym projekcie?', ['Bez niego Gradle nie działa', 'Przyspiesza program', 'Głównie dla nauki, zysk widać przy wielu modułach', 'Zastępuje plik build.gradle.kts i settings.gradle.kts'], 'W jednym małym projekcie zapis wprost też jest dobry.'),
    41: Q('B', 'Który zapis w Kotlin DSL jest poprawny?', ["implementation 'g:a:1'", 'implementation("g:a:1")', '<implementation>g:a:1</implementation>', 'implementation = g:a:1'], 'Pierwszy zapis działa w Groovy, czyli w pliku build.gradle.'),
    42: Q('D', 'Gradle: „Cannot resolve external dependency … because no repositories are defined”. Co dodasz?', ['mavenLocal w Ant', 'Plik lib/gson.jar', 'Drugi plugin application w tym samym projekcie', 'repositories { mavenCentral() }'], 'Maven ma Maven Central domyślnie, a Gradle nie.'),
    43: Q('A', 'Co dopisać, by Gradle uruchamiał testy JUnit 5?', ['useJUnitPlatform() i junit-platform-launcher', 'maven-surefire-plugin', 'junitlauncher', 'Main-Class'], 'Gradle 9 wymaga, by launcher był podany jawnie.'),
    44: Q('C', 'Co jest potrzebne w Mavenie do uruchomienia JUnit 5?', ['Własny target', 'useJUnitPlatform()', 'Zależność junit-jupiter i nowy Surefire', 'Kopia pliku junit.jar w katalogu src/test/resources'], 'Obecne wersje Mavena mają domyślnie właściwy plugin.'),
    45: Q('B', 'CI ma sprawdzać wersję Maven i Gradle. Dlaczego jako dwa zadania?', ['Bo muszą mieć różny kod', 'Działają równolegle i widać, które zawiodło', 'Bo Git tego wymaga', 'Bo Maven usuwa build'], 'Każde dostaje własną, czystą maszynę.'),
    46: Q('D', 'W jednym katalogu jest pom.xml i build.gradle.kts. Co zrobi mvn package?', ['Uruchomi oba', 'Zgłosi błąd', 'Najpierw przepisze build.gradle.kts na pom.xml', 'Przeczyta tylko pom.xml'], 'Narzędzia nie widzą się nawzajem. Dlatego łatwo zmienić tylko jeden plik.'),
    47: Q('A', 'Szef pyta, które z trzech wersji zostawić. Co odpowiesz?', ['Jedną, tę, którą zna zespół', 'Wszystkie na zapas', 'Najdłuższą', 'Zawsze Ant'], 'Trzy opisy tego samego budowania to trzy miejsca do pomyłki.'),
    48: Q('C', 'Projekt ma stać się biblioteką dla innych. Co jest najważniejsze?', ['Duży JAR', 'Ładna nazwa klasy App', 'Zwykły JAR, dobry POM i numer wersji', 'Uruchamianie przez java -jar w pustym katalogu'], 'Użytkownik biblioteki sam pobierze Gson. Duży JAR mógłby się gryźć z jego wersją.'),
    49: Q('B', 'Gson jest potrzebny tylko wewnątrz sklepu. Który zapis w Gradle dla biblioteki?', ['api', 'implementation', 'testImplementation', 'compileOnly'], 'Użytkownicy nie zobaczą Gson podczas kompilacji, więc możesz go później zmienić.'),
    50: Q('D', 'Metoda publiczna zwraca JsonObject z Gson. Co wtedy zmienić w bibliotece?', ['Nic', 'runtimeOnly', 'Usunąć Gson z zależności i dopisać go w README', 'Użyć api, bo typ widzą użytkownicy'], 'Możesz też zwracać własny typ i ukryć Gson.'),
    51: Q('A', 'Co zrobi ant bez podania targetu?', ['Uruchomi target z atrybutu default', 'Wszystkie targety', 'Nic', 'Zapyta użytkownika'], 'W projekcie to jar, a przez depends także wcześniejsze kroki.'),
    52: Q('C', 'mvn bez żadnej fazy. Wynik?', ['Uruchomi package', 'Uruchomi testy', 'Błąd: nie podano, co zrobić', 'Zbuduje projekt i od razu uruchomi klasę App'], 'Możesz ustawić <defaultGoal>, ale czytelniej podać fazę.'),
    53: Q('B', 'Po co skipexisting="true" w zadaniu get?', ['Usuwa stary plik', 'Nie pobiera pliku drugi raz', 'Sprawdza podpis', 'Pomija testy'], 'Budowanie jest szybsze i działa bez Internetu, gdy plik już jest.'),
    54: Q('D', 'Zmieniasz numer Gson w adresie w build.xml, ale program używa starej wersji. Dlaczego?', ['Ant nie zna numerów', 'Gson się nie zmienił', 'Nowa wersja została pobrana do katalogu ~/.m2', 'lib/gson.jar już był, więc get go pominął'], 'Dodaj numer do nazwy pliku. Wtedy nowa wersja to nowy plik.'),
    55: Q('A', 'Zmieniłeś app.env z dev na prod w Ant, a w JAR dalej jest dev. Co mogło się stać?', ['copy pominęło plik, bo nie był nowszy', 'Java zapamiętała wartość', 'Gson zmienił plik', 'JAR jest tylko do odczytu'], 'Dodaj overwrite="true" albo uruchom clean.'),
    56: Q('C', 'Dlaczego w Gradle dodajemy inputs.property("env", env)?', ['By ukryć wartość', 'By wypisać ją w logu', 'By zmiana wartości uruchomiła krok ponownie', 'By wartość trafiła do repozytorium Maven Central'], 'Bez tego Gradle mógłby uznać stary plik za aktualny.'),
    57: Q('B', 'Zbudowano dev, a potem prod bez clean w Mavenie. Dobry nawyk przed wydaniem?', ['Usunąć pom.xml', 'mvn clean package -Pprod', 'Uruchomić dwa razy', 'mvn -o'], 'Zaczynasz wtedy od pustego katalogu, bez resztek po dev.'),
    58: Q('D', 'Jaką wartość ma tag v2.0 w Git?', ['Przyspiesza budowanie', 'Zastępuje testy', 'Automatycznie wysyła JAR do wszystkich klientów', 'Wskazuje kod, z którego powstało wydanie'], 'Do błędu w wersji 2.0 zawsze znajdziesz właściwy kod.'),
    59: Q('A', 'Po co suma SHA-256 obok wydanego JAR?', ['By sprawdzić, czy pobrany plik jest cały', 'By zmniejszyć plik', 'By ukryć kod', 'By Java działała szybciej'], 'Wystarczy sha256sum -c. Zgodność nie mówi jednak, kto plik utworzył.'),
    60: Q('C', 'Właściwa kolejność wydania?', ['JAR → testy → tag', 'tag → usunięcie testów → JAR', 'testy → tag → JAR → próba → publikacja', 'publikacja → próba → testy → poprawianie tagu'], 'Publikacja jest ostatnia, bo opublikowanej wersji zwykle nie można podmienić.'),
    61: Q('B', 'Program na serwerze ma Javę 21. Co zmienisz w trzech plikach?', ['Nazwę projektu', 'release na 21', 'Wersję Git', 'Kolejność targetów'], 'Ant: release w javac, Maven: maven.compiler.release, Gradle: options.release.'),
    62: Q('D', 'JDK 25 buduje z release 21. Czego nie wykryje kompilator?', ['Nowych metod z Javy 25', 'Nowej składni', 'Literówek w nazwach klas i zmiennych', 'Biblioteki zbudowanej dla Javy 25'], 'javac zwykle ostrzega lub zgłasza błąd dopiero wtedy, gdy klasa jest potrzebna. Uruchom testy na Javie 21.'),
    63: Q('A', 'Kolega nie ma zainstalowanego Gradle. Jak zbuduje projekt?', ['./gradlew build', 'java build.gradle.kts', 'mvn gradle', 'Nie zbuduje'], 'Wrapper pobierze właściwą wersję. Potrzebna jest tylko Java.'),
    64: Q('C', 'Co jest odpowiednikiem wrappera dla Mavena?', ['settings.xml', 'pom-wrapper.xml', 'mvnw i katalog .mvn', 'Plik maven.jar położony w katalogu lib'], 'Utworzy go polecenie mvn wrapper:wrapper. Oba elementy dodaj do Git.'),
    65: Q('B', 'Czy Ant ma podobny, wbudowany wrapper?', ['Tak, antw', 'Nie, wersję trzeba opisać lub zainstalować samemu', 'Tak, w każdym JDK', 'Tak, przez Gson'], 'Dobrym zastępstwem jest obraz Dockera albo instrukcja w README.'),
    66: Q('D', 'Test przechodzi w Gradle, a w Mavenie nie. Co porównasz?', ['Długość plików', 'Kolejność importów', 'Liczbę pustych linii w klasie z testem', 'Wersje bibliotek, zasoby i ustawienia testów'], 'Ten sam kod w innym otoczeniu to różnica w otoczeniu.'),
    67: Q('A', 'Które polecenie pokaże biblioteki programu w Gradle?', ['gradle dependencies --configuration runtimeClasspath', 'gradle projects', 'gradle clean', 'gradle wrapper'], 'Odpowiednik w Mavenie to mvn dependency:tree.'),
    68: Q('C', 'W runtimeClasspath jest gson i error_prone_annotations. Skąd druga?', ['Z JUnit', 'Z Gradle', 'Jest zależnością Gson', 'Dodał ją plugin application, by uruchomić App'], 'To zależność przechodnia. Nie wpisywałeś jej, a jest potrzebna według opisu Gson.'),
    69: Q('B', 'Czy duży JAR z Ant bez error_prone_annotations działa?', ['Nie, nigdy', 'W tym projekcie tak, bo to tylko adnotacje', 'Tak, bo Ant je dopisze', 'Tylko w Windows'], 'Java pomija nieobecne adnotacje. Przy zwykłej bibliotece byłby błąd, dlatego pobieranie ręczne jest ryzykowne.'),
    70: Q('D', 'Jak najłatwiej dodać do projektu drugi moduł, np. web?', ['Skopiować cały projekt', 'Dopisać klasę web', 'Zbudować dwa razy ten sam kod i połączyć pliki JAR', 'modules w Mavenie lub include w Gradle'], 'W Ant trzeba samemu opisać kolejność i ścieżki, np. przez subant.'),
    71: Q('A', 'Który plik przeczyta najpierw nowa osoba w zespole?', ['README z jednym poleceniem budowania', 'gradlew.bat', 'config.properties', 'ProductServiceTest.class'], 'Podaj w nim też wersję Javy i sposób uruchomienia.'),
    72: Q('C', 'Które zdanie najlepiej opisuje ten projekt w CV?', ['„Znam wszystkie narzędzia”', '„Napisałem XML”', '„Zbudowałem i przetestowałem aplikację w Ant, Maven i Gradle z CI”', '„Mam doświadczenie w bardzo dużych systemach rozproszonych”'], 'Dodaj link do repozytorium i bądź gotowy pokazać zepsuty test.'),
    73: Q('B', 'Chcesz sprawdzić, czy CI naprawdę pilnuje testów. Co zrobisz?', ['Przeczytam YAML', 'Zepsuję test w osobnej gałęzi', 'Usunę CI', 'Poczekam na błąd'], 'CI powinno być czerwone. Potem cofnij zmianę.'),
    74: Q('D', 'mvn package trwa 8 s, gradle build 3 s za drugim razem. Czy Gradle jest zawsze szybszy?', ['Tak', 'Nie, Maven zawsze wygrywa', 'Tak, a wynik nie zależy od rodzaju projektu', 'Nie wiadomo, porównaj też czyste budowanie'], 'Gradle pominął gotowe kroki, a jego demon już działał.'),
    75: Q('A', 'Co pokazuje najlepiej, że trzy wersje są równoważne?', ['Ten sam wynik programu i te same testy', 'Ta sama liczba linii', 'Ten sam autor', 'Ta sama data pliku'], 'Porównaj też listę klas, zasoby i wersję Gson.'),
    76: Q('C', 'cmp ant.txt maven.txt nic nie wypisało. Co to znaczy?', ['Błąd polecenia', 'Pliki są puste', 'Pliki są identyczne', 'Pliki są za duże, żeby je ze sobą porównać'], 'Kod wyjścia to 0. Przy różnicy cmp podaje jej miejsce i zwraca 1.'),
    77: Q('B', 'Po co set -e w check.sh?', ['By wypisać wersję', 'By zatrzymać skrypt na pierwszym błędzie', 'By uruchomić Ant', 'By usunąć pliki'], 'Inaczej skrypt porównałby stare wyniki po nieudanym budowaniu.'),
    78: Q('D', 'Chcesz uruchomić jeden test w Mavenie. Jak?', ['mvn one-test', 'mvn package -Pone', 'mvn test, a potem zatrzymanie w dobrej chwili', 'mvn test -Dtest=ProductServiceTest'], 'W Gradle: gradle test --tests ProductServiceTest.'),
    79: Q('A', 'Ant skompilował kod programu razem z testami do out/classes. Jaki będzie skutek?', ['Testy trafią do gotowego JAR', 'Testy będą szybsze', 'JAR nie powstanie', 'Żaden, to zalecane'], 'Trzymaj je osobno: out/classes i out/test.'),
    80: Q('C', 'Plik JAR ma klasy JUnit w środku. Co jest źle ustawione?', ['Main-Class', 'Kodowanie', 'JUnit nie ma zakresu test', 'Test ma za dużo asercji w jednej metodzie'], 'Sprawdź pom.xml lub zapis implementation zamiast testImplementation.'),
    81: Q('B', 'Dodajesz drugą bibliotekę i shade ostrzega o „overlapping classes”. Co to znaczy?', ['Brak klasy', 'Ta sama klasa jest w dwóch JAR', 'Za długa nazwa', 'Test nie przeszedł'], 'Znajdź, skąd pochodzą obie, i usuń jedną przez exclusions.'),
    82: Q('D', 'Czego nie zmieniamy podczas porównywania narzędzi?', ['Nazwy katalogu', 'Kolejności poleceń', 'Komputera i liczby otwartych okien w tle', 'Kodu programu i wersji bibliotek'], 'Inaczej nie wiadomo, skąd wzięła się różnica.'),
    83: Q('A', 'Które narzędzie wymaga najwięcej własnego opisu?', ['Ant', 'Maven', 'Gradle', 'Wszystkie tyle samo'], 'Nie zna typowego układu projektu. W zamian możesz ułożyć kroki dowolnie.'),
    84: Q('C', 'Które narzędzie narzuca najbardziej stałą kolejność kroków?', ['Ant', 'Gradle', 'Maven', 'Żadne, bo każde pozwala tylko na jeden krok'], 'Fazy są takie same w każdym projekcie, więc łatwo się odnaleźć.'),
    85: Q('B', 'Potrzebujesz własnego kroku z odrobiną logiki. Gdzie napiszesz go najłatwiej?', ['W pom.xml', 'W Gradle, jako task', 'W config.properties', 'W manifeście'], 'W Mavenie potrzebny byłby plugin. Większą logikę i tak trzymaj w osobnej klasie.'),
    86: Q('D', 'Co powinno znaleźć się w Main-Class?', ['shop/App.class', 'App.java', 'Nazwa pliku JAR bez rozszerzenia i numeru', 'shop.App'], 'Pełna nazwa z pakietem: kropki zamiast ukośników, bez .class i bez .java.'),
    87: Q('A', 'Najczęstszy powód, że „config.properties” jest null w getResourceAsStream?', ['Pliku nie ma w JAR lub ścieżka nie ma ukośnika', 'Plik ma dwie linie', 'Java nie czyta .properties', 'Gson go zablokował'], 'Bez „/” Java szuka obok klasy, czyli w pakiecie shop.'),
    88: Q('C', 'Rekrutacja: „pokaż, że rozumiesz proces budowania”. Co opowiesz?', ['Listę wszystkich pluginów', 'Historię Ant', 'Kompilacja, zasoby, testy, JAR, próba i wydanie', 'Same nazwy plików konfiguracyjnych i ich długość w liniach'], 'Dodaj, co zatrzymuje proces po błędzie.'),
    89: Q('B', 'Rekrutacja: „czemu Ant, skoro są nowsze?”', ['Bo jest najlepszy', 'Bo istnieją starsze projekty i trzeba je rozumieć', 'Bo Maven nie działa', 'Bo Java go wymaga'], 'Dodaj, kiedy warto taki projekt przenieść, a kiedy nie.'),
    90: Q('D', 'Rekrutacja: „jak sprawdzisz swój JAR przed wysłaniem?”', ['Obejrzę ikonę', 'Sprawdzę rozmiar', 'Uruchomię program w IDE, bo używa tego samego kodu', 'Uruchomię go w pustym katalogu na docelowej Javie'], 'To samo może zrobić CI przy każdym wydaniu.'),
    91: Q('A', 'Który krok pierwszy przy nowym projekcie?', ['Program, który się buduje i ma jeden test', 'Pełne CI i trzy środowiska', 'Własny plugin', 'Dziesięć bibliotek'], 'Potem dodawaj po jednej rzeczy i za każdym razem buduj.'),
    92: Q('C', 'Trafiasz do projektu w Ant. Jak szybko poznasz, co robi?', ['Usunę build.xml', 'Przepiszę go na Gradle', 'ant -p, atrybut default i łańcuch depends', 'Przeczytam po kolei wszystkie klasy Java w projekcie'], 'Potem uruchom go w czystej kopii i zobacz, jakie pliki powstają.'),
    93: Q('B', 'Trafiasz do projektu w Mavenie. Pierwsze polecenie?', ['mvn deploy', './mvnw verify', 'mvn clean', 'mvn -X'], 'Sprawdzi wszystko i niczego nie wyśle.'),
    94: Q('D', 'Trafiasz do projektu w Gradle. Jak zobaczysz dostępne kroki?', ['gradle publish', 'gradle clean', 'Przez otwarcie katalogu .gradle w edytorze', './gradlew tasks'], 'Budowanie razem z testami to ./gradlew build.'),
    95: Q('A', 'Czego nie robić na cudzym projekcie pierwszego dnia?', ['Uruchamiać deploy lub publish', 'Czytać README', 'Budować lokalnie', 'Uruchamiać testów'], 'Te polecenia mogą wysłać coś na serwer.'),
    96: Q('C', 'Co dodać jako następne do tego sklepu, by nauczyć się najwięcej?', ['Kolejne trzy pluginy', 'Dłuższe nazwy', 'Bazę danych z testem i małym API', 'Czwarte narzędzie budowania i kolejną kopię konfiguracji'], 'Budowanie już masz. Teraz rozwijaj program.'),
    97: Q('B', 'Kiedy budowanie jest gotowe?', ['Gdy plik jest długi', 'Gdy czysta kopia buduje się jednym poleceniem', 'Gdy działa w IDE', 'Gdy nie ma testów'], 'Jedno polecenie, bez instrukcji „najpierw skopiuj plik od Ani”.'),
    98: Q('D', 'Lista końcowa projektu:', ['trzy IDE i długi README', 'duży JAR w Git i brak testów', 'najnowsze wersje wszystkiego i ręczne wydanie', 'czysta kopia, test, JAR, próba, tag'], 'Każdy z tych punktów sprawdzisz jednym poleceniem.'),
    99: Q('A', 'Które zdanie jest prawdziwe?', ['Ten sam kod można zbudować każdym z trzech narzędzi', 'Każde narzędzie wymaga innego kodu programu', 'Gradle sam zna Main-Class', 'Zwykły JAR zawiera wszystkie biblioteki'], 'Zmieniają się tylko opis budowania i katalog z wynikiem.'),
    100: Q('C', 'Które zdanie podsumowuje rozdział?', ['Liczy się tylko najnowsze narzędzie', 'Budowanie to zadanie wyłącznie dla administratora', 'Od kodu do sprawdzonego JAR, jednym powtarzalnym poleceniem', 'Im więcej narzędzi w projekcie, tym bezpieczniejszy program'], 'Tak pracuje się w każdym zespole, niezależnie od wybranego narzędzia.'),
  },
  grafiki: [
    { plik: 'q-jar', pytania: [4, 13, 14, 48], svg: ['tabele', { title: 'Zwykły JAR czy duży JAR?',
      alt: 'Zwykły JAR ma tylko klasy sklepu i potrzebuje Gson obok. Duży JAR ma Gson w środku i działa sam. Biblioteki publikuje się jako zwykły JAR.',
      tables: [{ name: 'co jest w środku', cols: ['co', 'app-1.0.jar', 'app-1.0-all.jar'], rows: [['shop.App, Product…', 'jest', 'jest'], ['config.properties', 'jest', 'jest'], ['Gson', 'brak', 'jest'], ['java -jar w pustym katalogu', 'nie działa', 'działa'], ['dobry jako', 'biblioteka', 'program']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '3,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok', '4,1': 'net', '4,2': 'net' } }], note: 'Nazwy z Gradle. W Mavenie shade zostawia dużemu nazwę app-1.0.jar.' }] },
    { plik: 'q-test', pytania: [6, 7, 8], svg: ['tabele', { title: 'Czy zepsuty test zatrzyma pakowanie?',
      alt: 'ant jar zatrzyma się tylko, gdy jar zależy od test i jest failonerror. mvn package i gradle build zatrzymają się zawsze, a gradle jar nie uruchamia testów.',
      tables: [{ name: 'test nie przechodzi', cols: ['polecenie', 'uruchamia test?', 'JAR powstanie?'], rows: [['ant jar', 'gdy jar zależy od test', 'nie, przy failonerror'], ['mvn package', 'tak', 'nie'], ['gradle build', 'tak', 'może, ale build jest czerwony'], ['gradle jar', 'nie', 'tak']], cell: { '0,1': 'host', '1,1': 'ok', '2,1': 'ok', '3,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'host', '3,2': 'no' } }], note: 'W Gradle wydawaj tylko to, co przeszło gradle build.' }] },
    { plik: 'q-env', pytania: [15, 16, 17, 55], svg: ['przeplyw', { title: 'Jak „prod” trafia do pliku?',
      alt: 'W źródłach jest znacznik app.env, polecenie podaje wartość prod, krok kopiujący zasoby podmienia tekst, a w JAR jest już app.env=prod.',
      steps: [{ code: '@app.env@', lines: ['znacznik', 'w źródłach'], tone: 'net' }, { code: 'prod', lines: ['wartość', 'z polecenia'], tone: 'host' }, { code: 'kopiowanie', lines: ['podmiana', 'tekstu'], tone: 'host' }, { code: 'app.env=prod', lines: ['gotowy plik', 'w JAR'], tone: 'ok' }], note: 'ant -Dapp.env=prod, mvn -Pprod, gradle -Papp.env=prod' }] },
    { plik: 'q-powtorka', pytania: [25, 26, 27, 74], svg: ['tabele', { title: 'Zmieniono tylko test. Co się powtórzy?',
      alt: 'Gradle pomija kompilację programu i pakowanie, a kompiluje i uruchamia testy. Maven pomija kompilację programu i zawsze uruchamia testy.',
      tables: [{ name: 'drugie budowanie', cols: ['krok', 'mvn package', 'gradle build'], rows: [['kompilacja programu', 'pominięta', 'UP-TO-DATE'], ['kompilacja testów', 'od nowa', 'od nowa'], ['testy', 'zawsze', 'od nowa'], ['testy bez żadnych zmian', 'zawsze', 'UP-TO-DATE']], cell: { '0,1': 'ok', '0,2': 'ok', '1,1': 'host', '1,2': 'host', '2,1': 'host', '2,2': 'host', '3,1': 'host', '3,2': 'ok' } }], note: 'Przed wydaniem i tak zbuduj projekt z czystej kopii.' }] },
    { plik: 'q-start', pytania: [92, 93, 94, 95], svg: ['tabele', { title: 'Pierwszy dzień w cudzym projekcie',
      alt: 'Dla Ant sprawdź ant -p, dla Mavena uruchom mvnw verify, dla Gradle gradlew tasks i build. Nie uruchamiaj deploy ani publish.',
      tables: [{ name: 'po czym poznać i co wpisać', cols: ['plik', 'narzędzie', 'zacznij od', 'nie uruchamiaj'], rows: [['build.xml', 'Ant', 'ant -p', 'deploy'], ['pom.xml', 'Maven', './mvnw verify', 'deploy'], ['build.gradle.kts', 'Gradle', './gradlew build', 'publish']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '0,3': 'no', '1,3': 'no', '2,3': 'no' } }], note: 'Najpierw README, potem czysta kopia i budowanie.' }] },
  ],
};
