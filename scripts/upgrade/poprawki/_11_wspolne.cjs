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
module.exports = { ...w, PROJECT, IMP, B };
