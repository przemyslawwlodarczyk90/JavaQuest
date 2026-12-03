import java.io.IOException;
import java.nio.file.AccessDeniedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Lab 18/01 (część Java): co widzi proces zwykłego użytkownika (token z filtrowanym członkostwem w Administratorach,
 * poziom integralności średni). TYLKO ODCZYT i próby zapisu kończące się odmową — nic nie jest zmieniane w systemie
 * (jedyny zapis to plik tymczasowy w %TEMP%, od razu usuwany).
 * Uruchom: java -Dstdout.encoding=UTF-8 WinLab.java
 */
public class WinLab {
    static void put(String k, Object v) { System.out.println(k + "\t" + String.valueOf(v).replace("\n", "\\n")); }

    public static void main(String[] a) {
        // 1) procesy: dla ilu JVM zna polecenie i właściciela (cudze i chronione procesy → puste Optional)
        List<ProcessHandle> all = ProcessHandle.allProcesses().toList();
        long withCmd = all.stream().filter(p -> p.info().command().isPresent()).count();
        long withUser = all.stream().filter(p -> p.info().user().isPresent()).count();
        put("proc_total", all.size());
        put("proc_with_command", withCmd);
        put("proc_with_user", withUser);
        String sys = all.stream().filter(p -> p.info().command().map(c -> c.toLowerCase().matches(".*\\\\(lsass|csrss|wininit|services|smss|winlogon)\\.exe")).orElse(false))
                .map(p -> Path.of(p.info().command().get()).getFileName().toString()).distinct().sorted().collect(Collectors.joining(","));
        put("system_cmd_visible", sys.isEmpty() ? "(żaden)" : sys);
        Optional<ProcessHandle> self = ProcessHandle.current().parent();
        put("own_user_visible", ProcessHandle.current().info().user().isPresent());

        // 2) próby dostępu do plików — decyzja: token procesu vs DACL obiektu
        put("read_sam", tryRead(Path.of("C:\\Windows\\System32\\config\\SAM")));
        put("read_security_evtx", tryRead(Path.of("C:\\Windows\\System32\\winevt\\Logs\\Security.evtx")));
        put("read_hosts", tryRead(Path.of("C:\\Windows\\System32\\drivers\\etc\\hosts")));
        put("write_windows", tryWrite(Path.of("C:\\Windows\\lab18-test.txt")));
        put("write_program_files", tryWrite(Path.of("C:\\Program Files\\lab18-test.txt")));
        put("write_programdata", tryWrite(Path.of("C:\\ProgramData\\lab18-test.txt")));
        put("write_temp", tryWrite(Path.of(System.getProperty("java.io.tmpdir"), "lab18-test.txt")));
        put("java", System.getProperty("java.version"));
    }

    static String tryRead(Path p) {
        try (var in = Files.newInputStream(p)) { in.read(); return "odczyt OK"; }
        catch (AccessDeniedException e) { return "AccessDeniedException"; }
        catch (IOException e) { return e.getClass().getSimpleName() + ": " + String.valueOf(e.getMessage()).replace(p.toString(), "").trim(); }
    }
    static String tryWrite(Path p) {
        try { Files.writeString(p, "lab 18/01"); Files.delete(p); return "zapis OK (plik usunięty)"; }
        catch (AccessDeniedException e) { return "AccessDeniedException"; }
        catch (IOException e) { return e.getClass().getSimpleName(); }
    }
}
