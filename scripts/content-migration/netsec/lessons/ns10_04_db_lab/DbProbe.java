import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;

/** Sonda aplikacji: pula HikariCP → PostgreSQL. Argumenty: jdbcUrl initializationFailTimeoutMs [sslRootCert]. */
public class DbProbe {
  public static void main(String[] a) throws Exception {
    long t0 = System.nanoTime();
    var cfg = new HikariConfig();
    cfg.setJdbcUrl(a[0]);
    cfg.setUsername("postgres");
    cfg.setPassword("Lab#2026");
    cfg.setInitializationFailTimeout(Long.parseLong(a[1]));
    cfg.setConnectionTimeout(2000);
    cfg.setMaximumPoolSize(2);
    try (var ds = new HikariDataSource(cfg); var c = ds.getConnection(); var st = c.createStatement();
         var rs = st.executeQuery("select current_setting('server_version_num'), inet_server_addr()::text, coalesce((select ssl::text from pg_stat_ssl where pid = pg_backend_pid()), 'n/a')")) {
      rs.next();
      System.out.println("OK version=" + rs.getString(1) + " server=" + rs.getString(2) + " ssl=" + rs.getString(3) + " ms=" + (System.nanoTime() - t0) / 1_000_000);
    } catch (Exception e) {
      Throwable r = e;
      while (r.getCause() != null) r = r.getCause();
      System.out.println("FAIL " + e.getClass().getSimpleName() + " | " + r.getClass().getSimpleName() + ": " + String.valueOf(r.getMessage()).replace('\n', ' ') + " ms=" + (System.nanoTime() - t0) / 1_000_000);
    }
  }
}
