// Wspolne klocki rozdzialu 11: tymczasowy projekt na dysku i prawdziwe polecenia javac, java, jar
const w = require('./_10_wspolne.cjs');
const PROJECT = `record Result(int code, String text) {
}

static class Project implements AutoCloseable { // katalog tymczasowy, znika po close()
    final Path dir = Files.createTempDirectory("build");

    Project() throws IOException {
    }

    Project write(String name, String text) throws IOException {
        Path file = dir.resolve(name);
        Files.createDirectories(file.getParent());
        Files.writeString(file, text);
        return this;
    }

    Result run(String line) throws Exception { // np. "javac -d classes src/Main.java"
        List<String> command = new ArrayList<>(List.of(line.split(" ")));
        command.set(0, Path.of(System.getProperty("java.home"), "bin", command.get(0)).toString());
        Process process = new ProcessBuilder(command).directory(dir.toFile()).redirectErrorStream(true).start();
        String text = new String(process.getInputStream().readAllBytes()).replace("\\r", "").strip();
        return new Result(process.waitFor(), text);
    }

    @Override
    public void close() throws IOException {
        try (Stream<Path> files = Files.walk(dir)) {
            for (Path file : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(file);
        }
    }
}

`;
const IMP = ['java.io.IOException', 'java.nio.file.Files', 'java.nio.file.Path', 'java.util.ArrayList', 'java.util.Comparator', 'java.util.List', 'java.util.stream.Stream'];
// B(tresc main, klocki, importy): program z klasa Project
const B = (body, klocki = '', importy = []) => w.A(PROJECT + klocki, body, 'Exception', [...IMP, ...importy]);
// PR(pliki, polecenia): rozwiazanie bedace calym projektem; sprawdza je narzedzie projekt.cjs
const PR = (pliki, polecenia) => Object.entries(pliki).map(([n, t]) => `=== ${n} ===\n${t.trim()}\n\n`).join('') + `=== polecenia ===\n${polecenia.trim()}`;
const wc = (t, n = 4) => t.trim().split('\n').map(l => l && ' '.repeat(n) + l).join('\n');
const xml = (tresc, atrybuty = 'default="start"') => `<project ${atrybuty}>\n${wc(tresc)}\n</project>`;
// AX(tresc build.xml, polecenia, inne pliki, atrybuty project)
const AX = (tresc, polecenia, pliki = {}, atrybuty) => PR({ 'build.xml': xml(tresc, atrybuty), ...pliki }, polecenia);
// AN: pytanie z build.xml sprawdzane prawdziwym Antem (napisy echo = poprawna opcja albo sp.ocz)
const AN = (l, q, o, w, tresc, sp = {}) => module.exports.Q(l, q, o, w, xml(tresc, sp.atr), { ant: 1, ...sp });
// pom({ aid, gid, ver, pack, deps: ['grupa:nazwa:wersja:zakres'], props: {}, build: 'xml', extra: 'xml', java: 25 | 0 })
const pom = (o = {}) => {
  const p = { ...(o.java === 0 ? {} : { 'maven.compiler.release': o.java || 25 }), ...(o.enc === 0 ? {} : { 'project.build.sourceEncoding': 'UTF-8' }), ...o.props };
  const d = x => { if (x.startsWith('<')) return x; const [g, a, v, s, t] = x.split(':'); return `<dependency>\n    <groupId>${g}</groupId>\n    <artifactId>${a}</artifactId>${v ? `\n    <version>${v}</version>` : ''}${t ? `\n    <type>${t}</type>` : ''}${s ? `\n    <scope>${s}</scope>` : ''}\n</dependency>`; };
  return ['<project xmlns="http://maven.apache.org/POM/4.0.0">', '    <modelVersion>4.0.0</modelVersion>', ...(o.parent ? [wc(o.parent, 4)] : []), ...(o.gid === 0 ? [] : [`    <groupId>${o.gid || 'shop'}</groupId>`]), `    <artifactId>${o.aid || 'app'}</artifactId>`, ...(o.ver === 0 ? [] : [`    <version>${o.ver || '1.0'}</version>`]), ...(o.pack ? [`    <packaging>${o.pack}</packaging>`] : []),
    ...(Object.keys(p).length ? ['    <properties>', ...Object.entries(p).map(([k, v]) => `        <${k}>${v}</${k}>`), '    </properties>'] : []), ...(o.extra ? [wc(o.extra, 4)] : []),
    ...(o.deps ? ['    <dependencies>', ...o.deps.map(x => wc(d(x), 8)), '    </dependencies>'] : []), ...(o.build ? ['    <build>', wc(o.build, 8), '    </build>'] : []), '</project>'].join('\n');
};
const plugin = (aid, conf = '', ver = '', gid = '', exe = '') => `<plugin>${gid ? `\n    <groupId>${gid}</groupId>` : ''}\n    <artifactId>${aid}</artifactId>${ver ? `\n    <version>${ver}</version>` : ''}${conf ? `\n    <configuration>\n${wc(conf, 8)}\n    </configuration>` : ''}${exe ? `\n    <executions>\n${wc(exe, 8)}\n    </executions>` : ''}\n</plugin>`;
const plugins = (...x) => `<plugins>\n${wc(x.join('\n'), 4)}\n</plugins>`;
const JUNIT = 'org.junit.jupiter:junit-jupiter:5.12.2:test';
// MX(opcje pom albo gotowy tekst, polecenia, inne pliki)
const MX = (o, polecenia, pliki = {}) => PR({ 'pom.xml': typeof o === 'string' ? o : pom(o), ...pliki }, polecenia);
// gradle({ plugins: ['application', 'id:wersja'], deps: ['implementation g:a:v'], main, group, ver, test: 1, repo: 0, extra }): build.gradle.kts
const gradle = (o = {}) => {
  const bl = (n, x) => `${n} {\n${wc(x.join('\n'))}\n}`;
  const dep = x => { if (!/^\w+ [^ ]+$/.test(x)) return x; const [k, d] = x.split(' '); return `${k}(${d.startsWith(':') ? `project("${d}")` : `"${d}"`})`; };
  const deps = [...(o.deps || []).map(dep), ...(o.test ? ['testImplementation("org.junit.jupiter:junit-jupiter:5.12.2")', 'testRuntimeOnly("org.junit.platform:junit-platform-launcher")'] : [])];
  return [bl('plugins', (o.plugins || ['java']).map(p => p.includes(':') ? `id("${p.split(':')[0]}") version "${p.split(':')[1]}"` : p.includes('-') ? `\`${p}\`` : p)),
    ...(o.group || o.ver ? [[o.group && `group = "${o.group}"`, o.ver && `version = "${o.ver}"`].filter(Boolean).join('\n')] : []),
    ...((deps.length && o.repo !== 0) || o.repo ? [bl('repositories', [o.repo || 'mavenCentral()'])] : []), ...(deps.length ? [bl('dependencies', deps)] : []),
    ...(o.main ? [bl('application', [`mainClass = "${o.main}"`])] : []), ...(o.test ? [bl('tasks.test', ['useJUnitPlatform()'])] : []), ...(o.extra ? [o.extra] : [])].join('\n\n');
};
// GX(opcje gradle albo gotowy tekst, polecenia, inne pliki)
const GX = (o, polecenia, pliki = {}) => PR({ 'settings.gradle.kts': 'rootProject.name = "app"', ...(o ? { 'build.gradle.kts': typeof o === 'string' ? o : gradle(o) } : {}), ...pliki }, polecenia);
// REPO: male repozytorium HTTP do cwiczen z publikowania
const REPO = { 'Repo.java': `import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;

public class Repo { // małe repozytorium do nauki: użytkownik ania, hasło tajne
    public static void main(String[] args) throws Exception {
        String login = "Basic " + Base64.getEncoder().encodeToString("ania:tajne".getBytes());
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", Integer.parseInt(args[0])), 0);
        server.createContext("/", exchange -> {
            String path = exchange.getRequestURI().getPath();
            Path file = Path.of("server" + path);
            byte[] body = exchange.getRequestBody().readAllBytes();
            boolean changeable = path.contains("SNAPSHOT") || path.contains("maven-metadata");
            byte[] answer = new byte[0];
            int code;
            if (path.equals("/ready") || path.equals("/stop")) {
                code = 200;
            } else if (!login.equals(exchange.getRequestHeaders().getFirst("Authorization"))) {
                exchange.getResponseHeaders().add("WWW-Authenticate", "Basic realm=repo");
                code = 401;
            } else if (!exchange.getRequestMethod().equals("PUT")) {
                code = Files.isRegularFile(file) ? 200 : 404;
                answer = code == 200 ? Files.readAllBytes(file) : answer;
            } else if (Files.exists(file) && !changeable) {
                code = 400; // wydania nie wolno nadpisać
            } else {
                Files.createDirectories(file.getParent());
                Files.write(file, body);
                code = 201;
            }
            exchange.sendResponseHeaders(code, answer.length == 0 ? -1 : answer.length);
            exchange.getResponseBody().write(answer);
            exchange.close();
            if (path.equals("/stop")) {
                server.stop(0);
            }
        });
        server.start();
    }
}` };
module.exports = { REPO, gradle, GX, pom, plugin, plugins, JUNIT, MX, PR, xml, AX, AN, ...w, PROJECT, IMP, B };
