"""Boss Lab 12/13: Distributed Failure Lab — łańcuch A → B → C (Spring Boot 3.4, Tomcat 20 wątków w A i B), obciążenie
w otwartej pętli 40 żądań/s przez 30 s (klient rezygnuje po 5 s). W 8. sekundzie C zwalnia do 3 s, w 20. sekundzie wraca do 50 ms.

Tryb naive: brak budżetu, ten sam timeout 2 s na każdej warstwie, 3 próby na każdej warstwie bez backoffu → kaskada: nasycenie wątków A i B,
/ping A przestaje odpowiadać, C dostaje wielokrotność ruchu.
Tryb resilient: budżet 1000 ms propagowany nagłówkiem X-Deadline-Ms, timeout z reszty budżetu, wczesna rezygnacja,
bulkhead 10, circuit breaker (błędy i wolne wywołania), retry tylko w A (2 próby, jitter, retry budget 10%), C kończy po deadline.
Tracing: nagłówek traceparent i logi spanów z A, B, C — odtworzenie drzewa jednego żądania.
Uruchom: python -I ns12_13_boss_lab.py [--json] [--keep-image]  (Docker; lab usuwa po sobie kontenery, sieć i pobrany obraz)
"""
import collections
import json
import os
import re
import subprocess
import sys
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.join(HERE, "ns12_chain")
LAB = os.path.join(HERE, "ns12_13_boss_lab").replace("\\", "/")
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")
NET = "ns1213"
IMG = "eclipse-temurin:25-jdk-alpine"                 # jedyny obraz laba; usuwany na końcu, jeśli lab go pobrał
RPS, SECS, SLOW_AT, HEAL_AT = 40, 30, 8, 20


def sh(*a, timeout=600):
    return subprocess.run(list(a), capture_output=True, timeout=timeout, env=ENV).stdout.decode("utf-8", "replace").strip()


def cli(cmd, timeout=120):
    return sh("docker", "exec", "ns1213-cli", "sh", "-c", cmd, timeout=timeout)


def run(mode):
    names = [f"ns1213-{s}" for s in "abc"]
    for n in names:
        sh("docker", "rm", "-f", n)
    t = os.path.join(PRJ, "target").replace("\\", "/")
    for svc, nxt, threads in (("c", "", 200), ("b", "http://c:8080/api", 20), ("a", "http://b:8080/api", 20)):
        sh("docker", "run", "-d", "--name", f"ns1213-{svc}", "--network", NET, "--network-alias", svc, "-v", f"{t}:/t:ro",
           "-e", f"SVC={svc.upper()}", "-e", f"NEXT={nxt}", "-e", f"MODE={mode}", "-e", f"SERVER_TOMCAT_THREADS_MAX={threads}",
           "-e", "JAVA_TOOL_OPTIONS=-Xmx256m", IMG, "java", "-jar", "/t/chain.jar")
    for _ in range(120):
        if all(cli(f"wget -q -T 1 -O - http://{s}:8080/ping") == "pong" for s in "abc"):
            break
        time.sleep(1)
    cli("for i in $(seq 20); do wget -q -O /dev/null http://a:8080/api; done")          # rozgrzewka
    busy = []

    def sampler():
        t0 = time.time()
        while time.time() - t0 < SECS + 2:
            o = cli("wget -q -T 1 -O - http://a:9090/actuator/metrics/tomcat.threads.busy")
            try:
                busy.append((round(time.time() - t0), json.loads(o)["measurements"][0]["value"]))
            except Exception:
                busy.append((round(time.time() - t0), None))
            time.sleep(1)

    th = [threading.Thread(target=sampler)]
    c_before = json.loads(cli("wget -q -O - http://c:8080/stats"))["calls"]
    for x in th:
        x.start()
    o = sh("docker", "run", "--rm", "--network", NET, "-v", f"{LAB}:/lab:ro", IMG, "java", "/lab/OpenLoad.java",
           "http://a:8080/api", "http://a:8080/ping", str(RPS), str(SECS), "5000",
           "http://c:8080/admin/delay", str(SLOW_AT), str(HEAL_AT), timeout=300)
    for x in th:
        x.join()
    load = json.loads([l for l in o.splitlines() if l.startswith("{")][-1])
    time.sleep(6)
    stats = {s: json.loads(cli(f"wget -q -O - http://{s}:8080/stats")) for s in "abc"}
    sent = sum(x["sent"] for x in load["seconds"])
    c_calls = stats["c"]["calls"] - c_before
    # okna: przed awarią, w trakcie, po
    win = lambda lo, hi: [x for x in load["seconds"] if lo <= x["s"] < hi]
    agg = lambda w: dict(sent=sum(x["sent"] for x in w), ok=sum(x["ok"] for x in w), fail=sum(x["fail"] for x in w),
                         timeout=sum(x["timeout"] for x in w), ping_max=max(x["ping"] for x in w),
                         p99_max=max(x["p99"] for x in w))
    res = dict(seconds=load["seconds"], busy=busy, before=agg(win(2, SLOW_AT)), during=agg(win(SLOW_AT + 1, HEAL_AT - 3)), after=agg(win(HEAL_AT + 3, SECS)),
               client_requests=sent, c_calls=c_calls, amplification=round(c_calls / max(1, sent), 2),
               stats={s: {k: v for k, v in stats[s].items() if k != "perSecond"} for s in "abc"})
    # tracing: jedno żądanie z okresu awarii
    logs = {s: sh("docker", "logs", f"ns1213-{s}") for s in "abc"}
    spans = collections.defaultdict(list)
    for s in "abc":
        for line in logs[s].splitlines():
            m = re.search(r"trace=(\w+) span=(\w+) parent=(\S+) svc=(\w) status=(\d+) ms=(\d+)", line)
            if m:
                spans[m[1]].append(dict(span=m[2], parent=m[3], svc=m[4], status=int(m[5]), ms=int(m[6])))
    # zmarnowana praca: C skończyło 200, ale wywołujący B już zrezygnował (span B ≠ 200)
    status_of = {x["span"]: x["status"] for tr in spans.values() for x in tr}
    res["c_spans"] = sum(1 for tr in spans.values() for x in tr if x["svc"] == "C")
    res["c_wasted"] = sum(1 for tr in spans.values() for x in tr if x["svc"] == "C" and x["status"] == 200 and status_of.get(x["parent"], 200) != 200)
    res["c_deadline"] = sum(1 for tr in spans.values() for x in tr if x["svc"] == "C" and x["status"] == 504)
    # ślad do analizy: w trybie odpornym taki, w którym C skończyło na deadline; inaczej najbogatsze drzewo
    pref = [t for t in spans if any(x["svc"] == "C" and x["status"] == 504 for x in spans[t])] if mode == "resilient" else []
    best = max(pref or spans, key=lambda t: len(spans[t]), default=None)
    tree = spans.get(best, []) if best else []
    res["trace_id"] = best
    res["trace"] = tree
    res["trace_counts"] = dict(collections.Counter(x["svc"] for x in tree))
    c_ps = stats["c"]["perSecond"]
    res["c_peak_per_second"] = max(c_ps.values()) if c_ps else 0
    # ile sekund po naprawie C klient nadal widzi p99 > 500 ms albo wolny /ping (ogon kolejek)
    res["recovery_s"] = next((x["s"] - HEAL_AT for x in load["seconds"] if x["s"] >= HEAL_AT and 0 <= x["p99"] < 500 and x["ping"] < 500), SECS - HEAL_AT)   # brak powrotu w oknie = cały ogon
    for n in names:
        sh("docker", "rm", "-f", n)
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if not os.path.exists(os.path.join(PRJ, "target", "chain.jar")):
        mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
        subprocess.run([mvnw, "-q", "-f", os.path.join(PRJ, "pom.xml"), "package", "-DskipTests"], check=True, capture_output=True, timeout=900,
                       env=dict(os.environ, JAVA_HOME=os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")))
    sh("docker", "rm", "-f", "ns1213-cli"); sh("docker", "network", "rm", NET); sh("docker", "network", "create", NET)
    had_img = bool(sh("docker", "images", "-q", IMG))
    out = {}
    try:
        sh("docker", "run", "-d", "--name", "ns1213-cli", "--network", NET, IMG, "sleep", "3000")
        out["naive"] = run("naive")
        out["resilient"] = run("resilient")
    finally:
        for n in ("ns1213-a", "ns1213-b", "ns1213-c", "ns1213-cli"):
            sh("docker", "rm", "-f", n)
        sh("docker", "network", "rm", NET)
        if not had_img and "--keep-image" not in sys.argv:       # sprzątanie: nie zostawiamy obrazów po labie
            sh("docker", "rmi", IMG)
    if os.environ.get("LAB_DUMP"):
        open(os.environ["LAB_DUMP"], "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False))
    n, r = out["naive"], out["resilient"]
    assert n["before"]["ok"] > 0.9 * n["before"]["sent"] and r["before"]["ok"] > 0.9 * r["before"]["sent"]
    assert n["during"]["ok"] < 0.1 * n["during"]["sent"] and n["during"]["ping_max"] >= 1000
    assert r["during"]["ping_max"] < 500 and r["during"]["timeout"] < 0.05 * r["during"]["sent"]
    assert n["amplification"] > 1.5 * r["amplification"] and n["c_peak_per_second"] > 2 * r["c_peak_per_second"]
    assert n["recovery_s"] >= 2 and r["recovery_s"] <= 1
    assert r["after"]["ok"] > 0.9 * r["after"]["sent"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k in ("naive", "resilient"):
        print(k, json.dumps({x: out[k][x] for x in ("before", "during", "after", "client_requests", "c_calls", "amplification", "c_peak_per_second", "recovery_s", "stats", "trace_counts")}, ensure_ascii=False))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
