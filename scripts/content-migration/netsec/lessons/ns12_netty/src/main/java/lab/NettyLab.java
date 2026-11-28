package lab;

import io.netty.bootstrap.ServerBootstrap;
import io.netty.buffer.ByteBuf;
import io.netty.buffer.ByteBufAllocator;
import io.netty.buffer.Unpooled;
import io.netty.channel.*;
import io.netty.channel.nio.NioEventLoopGroup;
import io.netty.channel.socket.SocketChannel;
import io.netty.channel.socket.nio.NioServerSocketChannel;
import io.netty.handler.codec.http.*;
import io.netty.util.CharsetUtil;
import io.netty.util.ResourceLeakDetector;
import io.netty.util.concurrent.SingleThreadEventExecutor;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Lab 12/04: serwer HTTP na Netty 4.1 (2 wątki event loop) i generator obciążenia w tym samym procesie.
 * /fast — odpowiedź od razu; /block — Thread.sleep(300) W WĄTKU EVENT LOOP (błąd); /offload — sleep w osobnej puli,
 * odpowiedź zapisana z powrotem przez ctx.writeAndFlush (Netty przekazuje zapis do event loop kanału).
 */
public class NettyLab {
    static final ExecutorService BLOCKING = Executors.newVirtualThreadPerTaskExecutor();
    static final AtomicLong LEAKED = new AtomicLong();
    static volatile String PIPELINE = "";

    public static void main(String[] a) throws Exception {
        ResourceLeakDetector.setLevel(ResourceLeakDetector.Level.PARANOID);
        NioEventLoopGroup boss = new NioEventLoopGroup(1), workers = new NioEventLoopGroup(2);
        Channel server = new ServerBootstrap().group(boss, workers).channel(NioServerSocketChannel.class)
                .childOption(ChannelOption.TCP_NODELAY, true)
                .childHandler(new ChannelInitializer<SocketChannel>() {
                    @Override protected void initChannel(SocketChannel ch) {
                        ch.pipeline().addLast("codec", new HttpServerCodec())
                                .addLast("aggregator", new HttpObjectAggregator(64 * 1024))
                                .addLast("app", new App());
                    }
                }).bind(8080).sync().channel();
        Map<String, Object> out = new LinkedHashMap<>();
        HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
        get(http, "/fast");
        out.put("pipeline", PIPELINE);
        out.put("worker_threads", 2);
        load(http, "/fast", null, 0); load(http, "/fast", null, 0);   // rozgrzewka JIT
        out.put("baseline", load(http, "/fast", null, 0));
        out.put("with_block", load(http, "/fast", "/block", 4));
        out.put("block_calls", PENDING.size());
        out.put("with_offload", load(http, "/fast", "/offload", 4));
        // wyciek ByteBuf: alokacje bez release()
        for (int i = 0; i < 200; i++) { ByteBuf leak = ByteBufAllocator.DEFAULT.buffer(1024); leak.writeInt(i); LEAKED.incrementAndGet(); }
        for (int i = 0; i < 20; i++) { System.gc(); Thread.sleep(50); ByteBufAllocator.DEFAULT.buffer(8).release(); }
        out.put("leaked_buffers", LEAKED.get());
        server.close().sync(); boss.shutdownGracefully(); workers.shutdownGracefully();
        StringBuilder sb = new StringBuilder("{");
        out.forEach((k, v) -> sb.append(sb.length() > 1 ? "," : "").append('"').append(k).append("\":").append(v instanceof Number ? v.toString() : v.toString().startsWith("{") ? v : '"' + v.toString() + '"'));
        System.out.println(sb.append('}'));
        System.exit(0);
    }

    static final List<Integer> PENDING = Collections.synchronizedList(new ArrayList<>());

    static String get(HttpClient http, String path) throws Exception {
        return http.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:8080" + path)).build(), HttpResponse.BodyHandlers.ofString()).body();
    }

    /** 16 klientów wysyła po 25 żądań /fast; opcjonalnie w tle 'slowers' klientów woła ścieżkę wolną. */
    static String load(HttpClient unused, String fast, String slow, int slowers) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(16 + slowers);
        List<Long> lat = Collections.synchronizedList(new ArrayList<>());
        CountDownLatch start = new CountDownLatch(1);
        volatileStop = false;
        List<Future<?>> bg = new ArrayList<>();
        for (int s = 0; s < slowers; s++) {
            bg.add(pool.submit(() -> {
                HttpClient c = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
                start.await();
                while (!volatileStop) get(c, slow);
                return null;
            }));
        }
        List<Future<?>> fs = new ArrayList<>();
        for (int i = 0; i < 16; i++) {
            fs.add(pool.submit(() -> {
                HttpClient c = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();   // własne połączenie → własna pętla
                start.await();
                for (int r = 0; r < 25; r++) {
                    long t0 = System.nanoTime();
                    get(c, fast);
                    lat.add((System.nanoTime() - t0) / 1_000);
                }
                return null;
            }));
        }
        start.countDown();
        long t0 = System.nanoTime();
        for (var f : fs) f.get();
        long total = (System.nanoTime() - t0) / 1_000_000;
        volatileStop = true;
        for (var f : bg) f.get();
        pool.shutdown();
        List<Long> s = new ArrayList<>(lat); Collections.sort(s);
        return "{\"requests\":" + s.size() + ",\"p50_ms\":" + s.get(s.size() / 2) / 1000.0 + ",\"p99_ms\":" + s.get(s.size() * 99 / 100) / 1000.0
                + ",\"max_ms\":" + s.get(s.size() - 1) / 1000.0 + ",\"total_ms\":" + total + "}";
    }

    static volatile boolean volatileStop;

    static class App extends SimpleChannelInboundHandler<FullHttpRequest> {
        @Override public void channelActive(ChannelHandlerContext ctx) { PIPELINE = String.join(" -> ", ctx.pipeline().names()); ctx.fireChannelActive(); }

        @Override protected void channelRead0(ChannelHandlerContext ctx, FullHttpRequest req) throws Exception {
            String path = new QueryStringDecoder(req.uri()).path();
            boolean keep = HttpUtil.isKeepAlive(req);
            switch (path) {
                case "/block" -> {
                    if (ctx.executor() instanceof SingleThreadEventExecutor e) PENDING.add(e.pendingTasks());
                    Thread.sleep(300);                                         // BŁĄD: blokuje event loop
                    respond(ctx, "blocked " + Thread.currentThread().getName(), keep);
                }
                case "/offload" -> BLOCKING.submit(() -> {
                    try { Thread.sleep(300); } catch (InterruptedException ignored) { }
                    respond(ctx, "offloaded", keep);                           // zapis trafi do event loop kanału
                });
                default -> respond(ctx, "fast " + Thread.currentThread().getName(), keep);
            }
        }

        static void respond(ChannelHandlerContext ctx, String body, boolean keep) {
            FullHttpResponse r = new DefaultFullHttpResponse(HttpVersion.HTTP_1_1, HttpResponseStatus.OK, Unpooled.copiedBuffer(body, CharsetUtil.UTF_8));
            r.headers().set(HttpHeaderNames.CONTENT_TYPE, "text/plain").setInt(HttpHeaderNames.CONTENT_LENGTH, r.content().readableBytes());
            if (keep) r.headers().set(HttpHeaderNames.CONNECTION, HttpHeaderValues.KEEP_ALIVE);
            ChannelFuture f = ctx.writeAndFlush(r);
            if (!keep) f.addListener(ChannelFutureListener.CLOSE);
        }
    }
}
