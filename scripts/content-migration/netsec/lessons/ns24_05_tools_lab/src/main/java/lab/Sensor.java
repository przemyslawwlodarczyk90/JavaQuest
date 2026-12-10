package lab;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import java.io.FileWriter;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.sql.Connection;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.stereotype.Component;

/**
 * Lab 24/05: minimalny czujnik IAST/RASP dla JDBC (wyłącznie do nauki — prawdziwe produkty instrumentują bytecode agentem).
 * Filtr zapamiętuje parametry żądania; proxy DataSource sprawdza każde zapytanie wykonywane przez Statement:
 * jeśli wartość parametru występuje w tekście SQL, to taint (IAST: zapis do pliku). Jeśli podstawienie wartości
 * zmienia strukturę tokenów zapytania — to wstrzyknięcie (RASP, lab.rasp=true: zapytanie zablokowane).
 */
@Component
public class Sensor implements Filter, BeanPostProcessor {
    static final ThreadLocal<HttpServletRequest> REQ = new ThreadLocal<>();
    static final Pattern TOKEN = Pattern.compile("'(?:[^']|'')*'|--[^\\n]*|[A-Za-z_][A-Za-z0-9_]*|\\d+|\\S");
    final boolean rasp;
    final String log;

    public Sensor(@Value("${lab.rasp:false}") boolean rasp, @Value("${lab.iast-log:/tmp/iast.jsonl}") String log) {
        this.rasp = rasp;
        this.log = log;
    }

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) throws java.io.IOException, jakarta.servlet.ServletException {
        REQ.set((HttpServletRequest) req);
        try { chain.doFilter(req, res); } finally { REQ.remove(); }
    }

    @Override
    public Object postProcessAfterInitialization(Object bean, String name) {
        if (!(bean instanceof DataSource ds)) return bean;
        return Proxy.newProxyInstance(getClass().getClassLoader(), new Class<?>[]{DataSource.class}, (p, m, a) -> {
            Object r = invoke(m, ds, a);
            return r instanceof Connection c ? wrap(c, Connection.class) : r;
        });
    }

    @SuppressWarnings("unchecked")
    <T> T wrap(T target, Class<T> type) {
        InvocationHandler h = (p, m, a) -> {
            Object r = invoke(m, target, a);
            if (r instanceof Statement s && !(r instanceof java.sql.PreparedStatement)) return wrap(s, Statement.class);
            return r;
        };
        if (type == Statement.class) {
            h = (p, m, a) -> {
                if (m.getName().startsWith("execute") && a != null && a.length > 0 && a[0] instanceof String sql) check(sql);
                return invoke(m, target, a);
            };
        }
        return (T) Proxy.newProxyInstance(getClass().getClassLoader(), new Class<?>[]{type}, h);
    }

    static Object invoke(java.lang.reflect.Method m, Object t, Object[] a) throws Throwable {
        try { return m.invoke(t, a); } catch (InvocationTargetException e) { throw e.getCause(); }
    }

    static List<String> tokens(String sql) {
        List<String> out = new ArrayList<>();
        Matcher mt = TOKEN.matcher(sql);
        while (mt.find()) out.add(mt.group().startsWith("'") ? "'S'" : mt.group().matches("\\d+") ? "N" : mt.group());
        return out;
    }

    void check(String sql) throws SQLException {
        HttpServletRequest req = REQ.get();
        if (req == null) return;
        for (Map.Entry<String, String[]> e : req.getParameterMap().entrySet()) {
            for (String v : e.getValue()) {
                if (v == null || v.length() < 2 || !sql.contains(v)) continue;
                boolean structural = tokens(sql).size() != tokens(sql.replace(v, "x")).size();
                record(req.getRequestURI(), e.getKey(), sql, structural);
                if (rasp && structural) throw new SQLException("RASP: zablokowano zapytanie zmienione przez parametr " + e.getKey());
            }
        }
    }

    synchronized void record(String uri, String param, String sql, boolean structural) {
        try (FileWriter w = new FileWriter(log, true)) {
            w.write(String.format("{\"uri\":\"%s\",\"param\":\"%s\",\"structural\":%s,\"rasp\":%s,\"sql\":\"%s\"}%n", uri, param, structural, rasp,
                    sql.replace("\\", "\\\\").replace("\"", "\\\"").replaceAll("[\\r\\n]", " ")));
        } catch (java.io.IOException ignored) {
        }
    }
}
