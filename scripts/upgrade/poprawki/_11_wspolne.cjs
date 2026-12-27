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
module.exports = { PR, xml, AX, AN, ...w, PROJECT, IMP, B };
