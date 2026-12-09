package lab;

import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authorization.event.AuthorizationDeniedEvent;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/**
 * Lab 23/05: API sklepu w dwóch trybach. lab.secure=false — „wystarczy być zalogowanym” (typowy stan po pierwszym
 * sprincie). lab.secure=true — autoryzacja funkcji (role w SecurityFilterChain), obiektu (właściciel w zapytaniu)
 * i właściwości (DTO na wejściu i wyjściu), z logowaniem odmów.
 */
@SpringBootApplication
public class ShopApp {
    public static void main(String[] args) { SpringApplication.run(ShopApp.class, args); }

    static final Logger AUDIT = LoggerFactory.getLogger("lab.audit");

    // ---------- model ----------
    public static final class Order {
        public long id; public String owner; public BigDecimal total; public String status; public String note;
        Order(long id, String owner, String total, String status) { this.id = id; this.owner = owner; this.total = new BigDecimal(total); this.status = status; this.note = ""; }
    }

    public static final class Customer {
        public String login; public String email; public String passwordHash; public String role;
        Customer(String l, String e, String h, String r) { login = l; email = e; passwordHash = h; role = r; }
    }

    public record OrderView(long id, BigDecimal total, String status, String note) {
        static OrderView of(Order o) { return new OrderView(o.id, o.total, o.status, o.note); }
    }

    public record CustomerView(String login, String email) {}

    public record OrderPatch(String note) {}

    @org.springframework.stereotype.Component
    public static class Store {
        final Map<Long, Order> orders = new ConcurrentHashMap<>();
        final Map<String, Customer> customers = new ConcurrentHashMap<>();
        public Store() { reset(); }
        public void reset() {
            orders.clear();
            orders.put(1L, new Order(1, "alice", "120.00", "PAID"));
            orders.put(2L, new Order(2, "alice", "59.90", "NEW"));
            orders.put(3L, new Order(3, "bob", "349.00", "PAID"));
            customers.put("alice", new Customer("alice", "alice@example.test", "$2a$10$alicehashalicehashalice", "CUSTOMER"));
            customers.put("bob", new Customer("bob", "bob@example.test", "$2a$10$bobhashbobhashbobhashbo", "CUSTOMER"));
        }
    }

    // ---------- bezpieczeństwo ----------
    @Bean
    UserDetailsService users() {
        var b = User.withDefaultPasswordEncoder();
        return new InMemoryUserDetailsManager(
                b.username("alice").password("pw").roles("CUSTOMER").build(),
                b.username("bob").password("pw").roles("CUSTOMER").build(),
                b.username("sue").password("pw").roles("SUPPORT").build(),
                b.username("adam").password("pw").roles("ADMIN").build());
    }

    @Bean
    SecurityFilterChain chain(HttpSecurity http, @Value("${lab.secure}") boolean secure) throws Exception {
        http.csrf(c -> c.disable()).httpBasic(Customizer.withDefaults());
        if (secure) {
            http.authorizeHttpRequests(a -> a
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    .requestMatchers(HttpMethod.DELETE, "/api/orders/*").hasRole("ADMIN")
                    .requestMatchers(HttpMethod.POST, "/api/orders/*/refund").hasAnyRole("SUPPORT", "ADMIN")
                    .requestMatchers("/api/**").authenticated()
                    .anyRequest().denyAll());
        } else {
            http.authorizeHttpRequests(a -> a.anyRequest().authenticated());
        }
        return http.build();
    }

    @Bean
    org.springframework.security.authorization.AuthorizationEventPublisher authzEvents(org.springframework.context.ApplicationEventPublisher p) {
        return new org.springframework.security.authorization.SpringAuthorizationEventPublisher(p);
    }

    @EventListener
    public void denied(AuthorizationDeniedEvent<?> e) {
        Authentication a = e.getAuthentication().get();
        AUDIT.info("ODMOWA funkcja uzytkownik={} role={}", a.getName(), a.getAuthorities());
    }

    // ---------- API ----------
    @RestController
    @RequestMapping("/api")
    public static class Api {
        final Store store;
        final boolean secure;

        Api(Store store, @Value("${lab.secure}") boolean secure) { this.store = store; this.secure = secure; }

        static boolean staff(Authentication a) {
            return a.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_ADMIN") || g.getAuthority().equals("ROLE_SUPPORT"));
        }

        Order owned(long id, Authentication a) {
            Order o = store.orders.get(id);
            if (o == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            if (secure && !o.owner.equals(a.getName()) && !staff(a)) {
                AUDIT.info("ODMOWA obiekt uzytkownik={} zamowienie={}", a.getName(), id);
                throw new ResponseStatusException(HttpStatus.NOT_FOUND); // nie zdradzamy istnienia
            }
            return o;
        }

        @GetMapping("/orders/{id}")
        public Object get(@PathVariable long id, Authentication a) {
            Order o = owned(id, a);
            return secure ? OrderView.of(o) : o;
        }

        @GetMapping("/orders")
        public List<?> list(@RequestParam(required = false) String owner, Authentication a) {
            String who = secure || owner == null ? a.getName() : owner; // podatnie: właściciel z parametru
            return store.orders.values().stream().filter(o -> o.owner.equals(who)).sorted(Comparator.comparingLong(o -> o.id))
                    .map(o -> secure ? (Object) OrderView.of(o) : o).toList();
        }

        @PatchMapping("/orders/{id}")
        public Object patch(@PathVariable long id, @RequestBody Map<String, Object> body, Authentication a) {
            Order o = owned(id, a);
            if (secure) {
                OrderPatch p = new OrderPatch((String) body.get("note")); // tylko dozwolone pole
                if (p.note() != null) o.note = p.note();
                return OrderView.of(o);
            }
            if (body.containsKey("note")) o.note = (String) body.get("note");
            if (body.containsKey("total")) o.total = new BigDecimal(body.get("total").toString()); // mass assignment
            if (body.containsKey("status")) o.status = (String) body.get("status");
            return o;
        }

        @DeleteMapping("/orders/{id}")
        public Map<String, Object> delete(@PathVariable long id, Authentication a) {
            if (store.orders.remove(id) == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            return Map.of("usuniete", id);
        }

        @PostMapping("/orders/{id}/refund")
        public Map<String, Object> refund(@PathVariable long id, Authentication a) {
            Order o = store.orders.get(id);
            if (o == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            o.status = "REFUNDED";
            return Map.of("zwrot", id);
        }

        @GetMapping("/customers/{login}")
        public Object customer(@PathVariable String login, Authentication a) {
            Customer c = store.customers.get(login);
            if (c == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            if (secure && !login.equals(a.getName()) && !staff(a)) {
                AUDIT.info("ODMOWA obiekt uzytkownik={} klient={}", a.getName(), login);
                throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            }
            return secure ? new CustomerView(c.login, c.email) : c; // podatnie: encja z hashem hasła
        }

        @GetMapping("/admin/customers")
        public Collection<?> allCustomers() {
            return secure ? store.customers.values().stream().map(c -> new CustomerView(c.login, c.email)).toList() : store.customers.values();
        }
    }
}
