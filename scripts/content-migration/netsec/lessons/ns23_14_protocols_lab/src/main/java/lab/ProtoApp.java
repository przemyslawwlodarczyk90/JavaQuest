package lab;

import graphql.analysis.MaxQueryComplexityInstrumentation;
import graphql.analysis.MaxQueryDepthInstrumentation;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.graphql.server.WebGraphQlInterceptor;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.*;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

/**
 * Lab 23/14: GraphQL (Spring for GraphQL) i WebSocket w jednej aplikacji; gRPC jest w GrpcLab (osobny serwer Netty).
 * lab.secure=false — introspekcja, brak limitów głębokości i kosztu, pole email bez autoryzacji, aliasy pozwalają
 * sprawdzić wiele haseł w jednym żądaniu; WebSocket bez uwierzytelnienia i bez sprawdzania Origin.
 * lab.secure=true — limity głębokości (6) i złożoności (60), autoryzacja pola, limit prób logowania na żądanie,
 * WebSocket tylko z tokenem i z dozwolonego Origin, autoryzacja każdej wiadomości.
 */
@SpringBootApplication
@EnableWebSocket
public class ProtoApp implements WebSocketConfigurer {
    public static void main(String[] args) { SpringApplication.run(ProtoApp.class, args); }

    @Value("${lab.secure}") boolean secure;
    public static final AtomicInteger PASSWORD_CHECKS = new AtomicInteger();

    @Bean
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http.csrf(c -> c.disable()).authorizeHttpRequests(a -> a.anyRequest().permitAll()).build();
    }

    @Bean
    MaxQueryDepthInstrumentation depth(@Value("${lab.secure}") boolean s) { return new MaxQueryDepthInstrumentation(s ? 6 : 1000); }

    @Bean
    MaxQueryComplexityInstrumentation complexity(@Value("${lab.secure}") boolean s) { return new MaxQueryComplexityInstrumentation(s ? 60 : 100000); }

    /** użytkownik z nagłówka (w produkcji: z tokenu Spring Security) do kontekstu GraphQL */
    @Bean
    WebGraphQlInterceptor user() {
        return (req, chain) -> {
            String u = Optional.ofNullable(req.getHeaders().getFirst("X-User")).orElse("anon");
            req.configureExecutionInput((in, b) -> b.graphQLContext(c -> c.put("user", u)).build());
            return chain.next(req);
        };
    }

    public record Customer(String id, String name, String email) {}
    public record Order(String id, double total, String customerId) {}

    static final Map<String, Customer> C = Map.of("1", new Customer("1", "Alice", "alice@example.test"), "2", new Customer("2", "Bob", "bob@example.test"));
    static final List<Order> O = List.of(new Order("10", 120.0, "1"), new Order("11", 59.9, "1"), new Order("12", 349.0, "2"));

    @Controller
    public static class Gql {
        final boolean secure;
        Gql(@Value("${lab.secure}") boolean secure) { this.secure = secure; }

        @QueryMapping public Customer customer(@Argument String id) { return C.get(id); }

        @QueryMapping
        public Boolean login(@Argument String user, @Argument String password, graphql.GraphQLContext ctx) {
            if (secure) {
                AtomicInteger n = ctx.computeIfAbsent("loginCount", k -> new AtomicInteger());
                if (n.incrementAndGet() > 1) throw new IllegalStateException("jedna próba logowania na żądanie");
            }
            PASSWORD_CHECKS.incrementAndGet();
            return "alice".equals(user) && "Kubek-2026!".equals(password);
        }

        @SchemaMapping
        public List<Order> orders(Customer c) { return O.stream().filter(o -> o.customerId().equals(c.id())).toList(); }

        @SchemaMapping
        public Customer customer(Order o) { return C.get(o.customerId()); }

        @SchemaMapping
        public String email(Customer c, graphql.GraphQLContext ctx) {
            String u = ctx.get("user");
            if (secure && !("user" + c.id()).equals(u) && !"admin".equals(u)) return null; // autoryzacja pola
            return c.email();
        }
    }

    // ---------- WebSocket ----------
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry reg) {
        var h = reg.addHandler(new Chat(secure), "/ws/orders");
        if (secure) {
            h.setAllowedOrigins("https://sklep.test");
            h.addInterceptors(new HandshakeInterceptor() {
                public boolean beforeHandshake(org.springframework.http.server.ServerHttpRequest rq, org.springframework.http.server.ServerHttpResponse rs,
                                               WebSocketHandler wh, Map<String, Object> attrs) {
                    String t = rq.getHeaders().getFirst("Authorization");
                    if (t == null || !t.startsWith("Bearer user")) { rs.setStatusCode(org.springframework.http.HttpStatus.UNAUTHORIZED); return false; }
                    attrs.put("user", t.substring(7));
                    return true;
                }
                public void afterHandshake(org.springframework.http.server.ServerHttpRequest a, org.springframework.http.server.ServerHttpResponse b, WebSocketHandler c, Exception d) {}
            });
        } else h.setAllowedOriginPatterns("*");
    }

    /** kanał zamówień: wiadomość „sub:ID” subskrybuje zamówienia klienta ID */
    static class Chat extends TextWebSocketHandler {
        final boolean secure;
        Chat(boolean secure) { this.secure = secure; }
        @Override
        protected void handleTextMessage(WebSocketSession s, TextMessage m) throws Exception {
            String p = m.getPayload();
            if (!p.startsWith("sub:")) return;
            String id = p.substring(4);
            if (secure && !("user" + id).equals(s.getAttributes().get("user"))) { s.sendMessage(new TextMessage("odmowa")); return; }
            s.sendMessage(new TextMessage("zamowienia " + id + ": " + O.stream().filter(o -> o.customerId().equals(id)).map(Order::id).toList()));
        }
    }
}
