package lab;

import io.grpc.*;
import io.grpc.netty.shaded.io.grpc.netty.GrpcSslContexts;
import io.grpc.netty.shaded.io.grpc.netty.NettyChannelBuilder;
import io.grpc.netty.shaded.io.grpc.netty.NettyServerBuilder;
import io.grpc.netty.shaded.io.netty.handler.ssl.ClientAuth;
import io.grpc.netty.shaded.io.netty.handler.ssl.SslContextBuilder;
import io.grpc.stub.ClientCalls;
import io.grpc.stub.ServerCalls;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.security.KeyStore;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import javax.net.ssl.KeyManagerFactory;
import javax.net.ssl.TrustManagerFactory;

/**
 * Usługa gRPC „Orders/Get” bez protobuf (marshaller tekstowy), w wersji otwartej (bez TLS, bez autoryzacji, limit
 * wiadomości 4 MiB) i zabezpieczonej: mTLS z wymaganym certyfikatem klienta od CA labu, interceptor sprawdzający token
 * i właściciela zamówienia, limit wiadomości 64 KiB.
 */
public final class GrpcLab {
    static final MethodDescriptor.Marshaller<String> TEXT = new MethodDescriptor.Marshaller<>() {
        public InputStream stream(String v) { return new ByteArrayInputStream(v.getBytes(StandardCharsets.UTF_8)); }
        public String parse(InputStream in) { try { return new String(in.readAllBytes(), StandardCharsets.UTF_8); } catch (IOException e) { throw new UncheckedIOException(e); } }
    };
    static final MethodDescriptor<String, String> GET = MethodDescriptor.<String, String>newBuilder()
            .setType(MethodDescriptor.MethodType.UNARY).setFullMethodName("orders.Orders/Get")
            .setRequestMarshaller(TEXT).setResponseMarshaller(TEXT).build();
    static final Metadata.Key<String> AUTH = Metadata.Key.of("authorization", Metadata.ASCII_STRING_MARSHALLER);
    static final Context.Key<String> USER = Context.key("user");
    static final Map<String, String> OWNER = Map.of("10", "user1", "11", "user1", "12", "user2");

    static KeyManagerFactory kmf(Path p12) throws Exception {
        KeyStore ks = KeyStore.getInstance("PKCS12");
        try (InputStream in = new FileInputStream(p12.toFile())) { ks.load(in, "pw-lab".toCharArray()); }
        KeyManagerFactory f = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm());
        f.init(ks, "pw-lab".toCharArray());
        return f;
    }

    static TrustManagerFactory tmf(Path p12) throws Exception {
        KeyStore ks = KeyStore.getInstance("PKCS12");
        try (InputStream in = new FileInputStream(p12.toFile())) { ks.load(in, "pw-lab".toCharArray()); }
        TrustManagerFactory f = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
        f.init(ks);
        return f;
    }

    public static Server start(boolean secure, Path dir) throws Exception {
        ServerServiceDefinition svc = ServerServiceDefinition.builder("orders.Orders")
                .addMethod(GET, ServerCalls.asyncUnaryCall((req, obs) -> {
                    String id = req.length() > 20 ? "duze" : req;
                    String u = USER.get();
                    if (secure && !OWNER.getOrDefault(id, "").equals(u)) { obs.onError(Status.PERMISSION_DENIED.withDescription("nie Twoje zamówienie").asRuntimeException()); return; }
                    obs.onNext("zamowienie " + id + " (" + req.length() + " B)");
                    obs.onCompleted();
                })).build();
        NettyServerBuilder b = NettyServerBuilder.forPort(0);
        if (secure) {
            b.sslContext(GrpcSslContexts.configure(SslContextBuilder.forServer(kmf(dir.resolve("srv.p12"))))
                    .trustManager(tmf(dir.resolve("trust.p12"))).clientAuth(ClientAuth.REQUIRE).build());
            b.maxInboundMessageSize(64 * 1024);
            b.addService(ServerInterceptors.intercept(svc, new ServerInterceptor() {
                public <Q, R> ServerCall.Listener<Q> interceptCall(ServerCall<Q, R> call, Metadata h, ServerCallHandler<Q, R> next) {
                    String t = h.get(AUTH);
                    if (t == null || !t.startsWith("Bearer user")) { call.close(Status.UNAUTHENTICATED.withDescription("brak tokenu"), new Metadata()); return new ServerCall.Listener<>() {}; }
                    return Contexts.interceptCall(Context.current().withValue(USER, t.substring(7)), call, h, next);
                }
            }));
        } else b.addService(svc);
        return b.build().start();
    }

    /** wywołanie klienta; certyfikat klienta: null (brak), "cliA.p12" (od CA labu), "cliB.p12" (samopodpisany) */
    public static String call(int port, boolean tls, Path dir, String clientCert, String token, String req) throws Exception {
        NettyChannelBuilder cb = NettyChannelBuilder.forAddress("localhost", port);
        if (tls) {
            SslContextBuilder s = GrpcSslContexts.forClient().trustManager(tmf(dir.resolve("trust.p12")));
            if (clientCert != null) s.keyManager(kmf(dir.resolve(clientCert)));
            cb.sslContext(s.build());
        } else cb.usePlaintext();
        ManagedChannel ch = cb.maxInboundMessageSize(8 * 1024 * 1024).build();
        try {
            Metadata md = new Metadata();
            if (token != null) md.put(AUTH, token);
            Channel c = ClientInterceptors.intercept(ch, io.grpc.stub.MetadataUtils.newAttachHeadersInterceptor(md));
            return "OK: " + ClientCalls.blockingUnaryCall(c, GET, CallOptions.DEFAULT.withDeadlineAfter(5, TimeUnit.SECONDS), req);
        } catch (StatusRuntimeException e) {
            return e.getStatus().getCode() + (e.getStatus().getDescription() != null ? ": " + e.getStatus().getDescription().split("\n")[0] : "");
        } finally {
            ch.shutdownNow().awaitTermination(5, TimeUnit.SECONDS);
        }
    }
}
