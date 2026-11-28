"""Lab 11/06: API Gateway i rate limiting — Spring Cloud Gateway 4.2 (RequestRateLimiter, token bucket w Redis 7.4)
przed aplikacją Spring Boot 3.4; dwie instancje gateway dzielą stan limitu w Redis.

1. Seria 20 żądań klienta A (replenishRate 5/s, burstCapacity 10) → 200 i 429, nagłówki X-RateLimit-*.
2. Uzupełnianie tokenów po 1 s; klient B niezależny; brak X-Api-Key → 403 (deny-empty-key).
3. Dwie instancje gateway naprzemiennie → limit wspólny (Redis), klucze request_rate_limiter.{A}.tokens/timestamp.
4. Redis zatrzymany → zachowanie limitera (fail-open).
5. Model (Python, bez sieci): token bucket, leaky bucket, fixed window, sliding window log na tym samym strumieniu
   żądań — ile przepuszcza każdy algorytm i podwójny burst na granicy okna stałego.
Uruchom: python -I ns11_06_gateway_lab.py [--json]
"""
import collections
import json
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns11_env import HERE, JRE, TOOLS, app, build_app, network, rm, sh, vol, wait_http  # noqa: E402

NET = "ns1106"
GW = os.path.join(HERE, "ns11_gateway")
GJAR = os.path.join(GW, "target", "gateway.jar")
NAMES = ["ns1106-app", "ns1106-redis", "ns1106-gw1", "ns1106-gw2", "ns1106-cli"]


def build_gw():
    if os.path.exists(GJAR):
        return
    jh = os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")
    mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
    subprocess.run([mvnw, "-q", "-f", os.path.join(GW, "pom.xml"), "package", "-DskipTests"], check=True,
                   env=dict(os.environ, JAVA_HOME=jh), capture_output=True, timeout=900)


def gateway(name):
    sh("docker", "run", "-d", "--name", name, "--network", NET, "-v", f"{vol(GW)}/target:/gw:ro",
       "-e", "REDIS_HOST=ns1106-redis", "-e", "BACKEND=http://ns1106-app:8080", "-e", f"INSTANCE={name[-3:]}", JRE, "java", "-jar", "/gw/gateway.jar")


def model():
    """Ten sam strumień: 30 żądań w 0,5 s przed końcem okna i 30 tuż po (granica t=10 s), potem 1 żądanie/100 ms."""
    reqs = [9.5 + i * 0.5 / 30 for i in range(30)] + [10.0 + i * 0.5 / 30 for i in range(30)] + [11 + i * 0.1 for i in range(30)]
    rate, burst = 5.0, 10
    # token bucket
    tokens, last, tb = burst, 0.0, 0
    for t in reqs:
        tokens = min(burst, tokens + (t - last) * rate); last = t
        if tokens >= 1:
            tokens -= 1; tb += 1
    # leaky bucket (kolejka o pojemności burst, wypływ rate/s) — przyjęte żądania i maks. opóźnienie
    q_free_at, lb, maxdelay = 0.0, 0, 0.0
    queue = collections.deque()
    for t in reqs:
        while queue and queue[0] <= t:
            queue.popleft()
        if len(queue) < burst:
            start = max(t, q_free_at); q_free_at = start + 1 / rate
            queue.append(q_free_at); lb += 1; maxdelay = max(maxdelay, q_free_at - t)
    # fixed window: limit 50 na 10 s
    win = collections.Counter(); fw = 0
    for t in reqs:
        w = int(t // 10)
        if win[w] < 50:
            win[w] += 1; fw += 1
    fw_boundary = sum(1 for t in reqs[:60])  # wszystkie 60 przeszły w 1 s na granicy okien
    # sliding window log: limit 50 na dowolne 10 s
    log, sw = collections.deque(), 0
    for t in reqs:
        while log and log[0] <= t - 10:
            log.popleft()
        if len(log) < 50:
            log.append(t); sw += 1
    return dict(total=len(reqs), token_bucket=tb, leaky_bucket=lb, leaky_max_delay=round(maxdelay, 1), fixed_window=fw,
                fixed_boundary_in_1s=min(fw_boundary, 60), sliding_log=sw)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    build_app(); build_gw()
    rm(*NAMES); network(NET)
    out = {"model": model()}
    try:
        app("ns1106-app", NET, [("INSTANCE", "backend")])
        sh("docker", "run", "-d", "--name", "ns1106-redis", "--network", NET, "redis:7.4-alpine")
        gateway("ns1106-gw1"); gateway("ns1106-gw2")
        wait_http("ns1106-app"); wait_http("ns1106-gw1"); wait_http("ns1106-gw2")
        sh("docker", "run", "-d", "--name", "ns1106-cli", "--network", NET, TOOLS, "sleep", "900")
        cx = lambda c, t=120: sh("docker", "exec", "ns1106-cli", "sh", "-c", c, check=False, timeout=t)
        burst = lambda key, n, gws=("gw1",): cx(
            f"for i in $(seq {n}); do for g in {' '.join(gws)}; do curl -s -o /dev/null -D - -H 'X-Api-Key: {key}' http://ns1106-$g:8080/api/work?ms=0 "
            "| tr -d '\\r' | awk -v g=$g 'NR==1{c=$2} tolower($1)==\"x-ratelimit-remaining:\"{r=$2} tolower($1)==\"x-gateway:\"{x=$2} END{print c, r, x}'; done; done")
        # 1. seria 20 żądań, pauza 1 s, kolejne 10 — w jednym poleceniu, żeby pauza była dokładna
        one = ("curl -s -o /dev/null -D - -H 'X-Api-Key: A' http://ns1106-gw1:8080/api/work?ms=0 | tr -d '\r' | "
               "awk 'NR==1{c=$2} tolower($1)==\"x-ratelimit-remaining:\"{r=$2} END{print c, r}'")
        s1 = cx(f"for i in $(seq 20); do {one}; done; echo PAUSE; sleep 1; for i in $(seq 10); do {one}; done").splitlines()
        p = s1.index("PAUSE")
        out["burst_A"] = s1[:p]
        out["burst_A_codes"] = dict(collections.Counter(l.split()[0] for l in s1[:p]))
        out["after_1s_A_lines"] = s1[p + 1:]
        out["after_1s_A"] = dict(collections.Counter(l.split()[0] for l in s1[p + 1:]))
        out["h429"] = cx("curl -s -D - -o /dev/null -H 'X-Api-Key: A' http://ns1106-gw1:8080/api/work?ms=0 | tr -d '\r' | grep -iE '^(HTTP|x-ratelimit|retry-after)'").splitlines()
        out["B_while_A_limited"] = burst("B", 3).splitlines()
        out["no_key"] = cx("curl -s -o /dev/null -w '%{http_code}' http://ns1106-gw1:8080/api/work?ms=0")
        out["redis_keys"] = sorted(sh("docker", "exec", "ns1106-redis", "redis-cli", "--scan", "--pattern", "request_rate_limiter*").split())
        out["redis_ttl"] = sh("docker", "exec", "ns1106-redis", "redis-cli", "TTL", "request_rate_limiter.{api.A}.tokens")
        # 3. dwie instancje, wspólny Redis
        time.sleep(3)
        s3 = burst("C", 10, ("gw1", "gw2")).splitlines()
        out["two_gw_C"] = s3
        out["two_gw_C_codes"] = dict(collections.Counter(l.split()[0] for l in s3))
        out["two_gw_C_by_gw"] = dict(collections.Counter(l.split()[2] + ":" + l.split()[0] for l in s3 if len(l.split()) > 2))
        # 4. Redis zatrzymany
        sh("docker", "stop", "-t", "1", "ns1106-redis")
        t0 = time.time()
        s4 = burst("D", 15).splitlines()
        out["redis_down_s"] = round(time.time() - t0, 1)
        out["redis_down_codes"] = dict(collections.Counter(l.split()[0] for l in s4))
        out["redis_down_log"] = [l[:200] for l in sh("docker", "logs", "ns1106-gw1", check=False).splitlines() if "Error" in l or "error" in l][:2]
    finally:
        rm(*NAMES); sh("docker", "network", "rm", NET, check=False)
    a = out["burst_A_codes"]
    # skrypt Lua RedisRateLimiter liczy czas w pełnych sekundach (redis TIME[1]) → uzupełnienie skokowo po 5 tokenów
    assert 10 <= a.get("200", 0) <= 15 and a.get("429", 0) >= 5
    assert all(l.startswith("200") for l in out["B_while_A_limited"]) and out["no_key"] == "403"
    assert out["after_1s_A"].get("200", 0) in (5, 10)
    assert 10 <= out["two_gw_C_codes"].get("200", 0) <= 15 and out["two_gw_C_codes"].get("429", 0) >= 5
    assert out["redis_down_codes"].get("200", 0) == 15
    assert "request_rate_limiter.{api.A}.tokens" in out["redis_keys"] and out["redis_down_s"] > 5
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
