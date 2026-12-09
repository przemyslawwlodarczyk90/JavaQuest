package lab;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
class Config {
    /** Wariant zaniedbany: wszystko dozwolone, nagłówki wyłączone. */
    @Bean @Profile("!twardy")
    SecurityFilterChain otwarty(HttpSecurity h) throws Exception {
        return h.authorizeHttpRequests(a -> a.anyRequest().permitAll()).csrf(c -> c.disable()).headers(x -> x.disable()).build();
    }

    /** Wariant utwardzony: jawna lista adresów, reszta odrzucona, nagłówki bezpieczeństwa. API bez ciasteczek, więc bez CSRF. */
    @Bean @Profile("twardy")
    SecurityFilterChain twardy(HttpSecurity h, @Value("${lab.sesje:false}") boolean sesje) throws Exception {
        return h.authorizeHttpRequests(a -> a.requestMatchers("/api/**", "/error", "/actuator/health/**").permitAll().anyRequest().denyAll())
                .csrf(c -> c.disable())
                .sessionManagement(m -> m.sessionCreationPolicy(sesje ? SessionCreationPolicy.IF_REQUIRED : SessionCreationPolicy.STATELESS))
                .headers(x -> x.contentSecurityPolicy(c -> c.policyDirectives("default-src 'none'; frame-ancestors 'none'")))
                .build();
    }

    /** Limit treści: odrzuca po nagłówku, a przy wysyłce w kawałkach liczy odczytane bajty. */
    @Bean @Profile("twardy") @Order(Integer.MIN_VALUE)
    OncePerRequestFilter limit() {
        final long max = 1_000_000;
        return new OncePerRequestFilter() {
            @Override protected void doFilterInternal(HttpServletRequest q, HttpServletResponse r, FilterChain c) throws IOException, ServletException {
                if (q.getContentLengthLong() > max) {
                    r.setStatus(413);
                    return;
                }
                boolean[] over = {false};
                HttpServletRequest w = new HttpServletRequestWrapper(q) {
                    ServletInputStream in;
                    @Override public ServletInputStream getInputStream() throws IOException {
                        if (in == null) in = new Counted(super.getInputStream(), max, over);
                        return in;
                    }
                };
                c.doFilter(w, new HttpServletResponseWrapper(r) {
                    @Override public void setStatus(int s) { super.setStatus(over[0] ? 413 : s); }
                    @Override public void sendError(int s, String m) throws IOException { super.sendError(over[0] ? 413 : s, m); }
                    @Override public void sendError(int s) throws IOException { super.sendError(over[0] ? 413 : s); }
                });
            }
        };
    }

    static class Counted extends ServletInputStream {
        final ServletInputStream in; final long max; final boolean[] over; long n;
        Counted(ServletInputStream in, long max, boolean[] over) { this.in = in; this.max = max; this.over = over; }
        int count(int k) throws IOException {
            if (k > 0 && (n += k) > max) { over[0] = true; throw new IOException("za duza tresc"); }
            return k;
        }
        @Override public int read() throws IOException { int b = in.read(); if (b >= 0) count(1); return b; }
        @Override public int read(byte[] b, int o, int l) throws IOException { return count(in.read(b, o, l)); }
        @Override public boolean isFinished() { return in.isFinished(); }
        @Override public boolean isReady() { return in.isReady(); }
        @Override public void setReadListener(ReadListener l) { in.setReadListener(l); }
    }
}
