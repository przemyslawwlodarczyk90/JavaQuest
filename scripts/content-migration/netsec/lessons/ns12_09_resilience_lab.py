"""Lab 12/09: circuit breaker, bulkhead i rate limiter — Spring Boot 3.4 + resilience4j-spring-boot3 2.2 przed partnerem WireMock.

Fazy (partner sterowany przez API WireMock), stan obwodu próbkowany co 200 ms przez endpoint /cb:
 1. zdrowy partner (200, 50 ms) → CLOSED
 2. partner 503 → po 10 wywołaniach z ≥50% błędów OPEN, wywołania kończą się fallbackiem bez ruchu do partnera
 3. po 3 s HALF_OPEN (3 próbne wywołania), partner nadal 503 → znowu OPEN
 4. partner wraca → HALF_OPEN → CLOSED
 5. wolny partner (2 s, próg wolnych wywołań 500 ms) → OPEN z powodu slow call rate
 6. bulkhead (semafor 5, bez czekania): 20 równoległych wolnych wywołań; /ping w tym czasie
 7. rate limiter 20/s: 40 wywołań w ~1 s
Uruchom: python -I ns12_09_resilience_lab.py [--json]
"""
import collections
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.join(HERE, "ns12_resilience")
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")
NET = "ns1209"
SAMPLER = r'''
import json, time, urllib.request
t0 = time.time()
with open("/tmp/tl", "w", buffering=1) as f:
    while True:
        try:
            s = json.loads(urllib.request.urlopen("http://app:8080/cb", timeout=1).read())
            f.write(json.dumps({"t": round(time.time() - t0, 2), **s}) + "\n")
        except Exception as e:
            f.write(json.dumps({"t": round(time.time() - t0, 2), "err": str(e)}) + "\n")
        time.sleep(0.2)
'''


def sh(*a, timeout=300):
    return subprocess.run(list(a), capture_output=True, timeout=timeout, env=ENV).stdout.decode("utf-8", "replace").strip()


def cli(cmd, timeout=300):
    return sh("docker", "exec", "ns1209-cli", "sh", "-c", cmd, timeout=timeout)


def partner(url, response):
    body = json.dumps({"request": {"method": "GET", "url": url}, "response": response})
    cli(f"curl -s -X POST -d '{body}' http://wm:8080/__admin/mappings >/dev/null")


def reset_partner():
    cli("curl -s -X DELETE http://wm:8080/__admin/mappings >/dev/null")


def calls(path, n, gap=0.05, parallel=False):
    if parallel:
        o = cli(f"for i in $(seq {n}); do (curl -s -m 10 -w ' %{{http_code}} %{{time_total}}\\n' http://app:8080{path}) & done; wait", timeout=120)
    else:
        o = cli(f"for i in $(seq {n}); do curl -s -m 10 -w ' %{{http_code}} %{{time_total}}\\n' http://app:8080{path}; sleep {gap}; done", timeout=300)
    return [l.strip() for l in o.splitlines() if l.strip()]


def cb():
    return json.loads(cli("curl -s http://app:8080/cb"))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if not os.path.exists(os.path.join(PRJ, "target", "resilience.jar")):
        mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
        subprocess.run([mvnw, "-q", "-f", os.path.join(PRJ, "pom.xml"), "package", "-DskipTests"], check=True, capture_output=True, timeout=900,
                       env=dict(os.environ, JAVA_HOME=os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")))
    for n in ("ns1209-app", "ns1209-wm", "ns1209-cli"):
        sh("docker", "rm", "-f", n)
    sh("docker", "network", "rm", NET); sh("docker", "network", "create", NET)
    out = {"phases": {}}
    try:
        sh("docker", "run", "-d", "--name", "ns1209-wm", "--network", NET, "--network-alias", "wm", "wiremock/wiremock:3.13.0", "--disable-banner", "--container-threads", "100")
        sh("docker", "run", "-d", "--name", "ns1209-cli", "--network", NET, "netsec-ns09:2", "sleep", "1500")
        t = os.path.join(PRJ, "target").replace("\\", "/")
        sh("docker", "run", "-d", "--name", "ns1209-app", "--network", NET, "--network-alias", "app", "-v", f"{t}:/t:ro", "eclipse-temurin:21-jre", "java", "-jar", "/t/resilience.jar")
        for _ in range(90):
            if '"state"' in cli("curl -s -m 1 http://app:8080/cb") and cli("curl -s -o /dev/null -w '%{http_code}' http://wm:8080/__admin/health") == "200":
                break
            time.sleep(1)
        sh("docker", "exec", "-d", "ns1209-cli", "python3", "-c", SAMPLER)
        P = out["phases"]
        partner("/quote", {"status": 200, "body": "quote:100", "fixedDelayMilliseconds": 50})
        r = calls("/quote", 15); P["1_healthy"] = dict(results=collections.Counter(x.split()[0] for x in r), cb=cb())
        reset_partner(); partner("/quote", {"status": 503, "body": "down"})
        before = cb()["partnerCalls"]
        r = calls("/quote", 25); P["2_failing"] = dict(results=dict(collections.Counter(x.rsplit(" ", 2)[0] for x in r)), cb=cb(), partner_calls=cb()["partnerCalls"] - before)
        time.sleep(3.5)
        P["3_half_open_state"] = cb()["state"]
        r = calls("/quote", 6); P["3_half_open_still_failing"] = dict(results=dict(collections.Counter(x.rsplit(" ", 2)[0] for x in r)), cb=cb())
        reset_partner(); partner("/quote", {"status": 200, "body": "quote:101", "fixedDelayMilliseconds": 50})
        time.sleep(3.5)
        r = calls("/quote", 8); P["4_recovered"] = dict(results=dict(collections.Counter(x.rsplit(" ", 2)[0] for x in r)), cb=cb())
        reset_partner(); partner("/quote", {"status": 200, "body": "quote:slow", "fixedDelayMilliseconds": 2000})
        r = calls("/quote", 14, gap=0); P["5_slow"] = dict(results=dict(collections.Counter(x.rsplit(" ", 2)[0] for x in r)), cb=cb(),
                                                         fast_fail_times=sorted(set(round(float(x.split()[-1]), 2) for x in r if x.startswith("fallback")))[:3])
        partner("/report", {"status": 200, "body": "report", "fixedDelayMilliseconds": 1500})
        cli("rm -f /tmp/b*; for i in $(seq 20); do (curl -s -m 10 -o /dev/null -w '%{http_code} %{time_total}' http://app:8080/report > /tmp/b$i) & done; sleep 0.3")
        ping = cli("curl -s -o /dev/null -w '%{http_code} %{time_total}' http://app:8080/ping")
        time.sleep(2.5)
        b = [x for x in cli("for f in /tmp/b*; do cat $f; echo; done").splitlines() if x.strip()]
        P["6_bulkhead"] = dict(codes=dict(collections.Counter(x.split()[0] for x in b)), ping=ping,
                               rejected_max_s=max([float(x.split()[1]) for x in b if not x.startswith("200")] or [0]),
                               log=[l[l.find("io.github"):][:160] for l in sh("docker", "logs", "ns1209-app").splitlines() if "is full and does not permit" in l][:1])
        partner("/report", {"status": 200, "body": "report"})
        r = calls("/limited", 40, gap=0.02); P["7_ratelimiter"] = dict(codes=dict(collections.Counter(x.split()[-2] for x in r)),
                                                                     log=[l[l.find("io.github"):][:160] for l in sh("docker", "logs", "ns1209-app").splitlines() if "does not permit further calls" in l and "RateLimiter" in l][:1])
        tl = [json.loads(l) for l in cli("cat /tmp/tl").splitlines() if l.startswith("{")]
        trans, last = [], None
        for s in tl:
            if s.get("state") and s["state"] != last:
                trans.append(f'{s["t"]} s: {s["state"]}'); last = s["state"]
        out["timeline"] = trans
    finally:
        for n in ("ns1209-app", "ns1209-wm", "ns1209-cli"):
            sh("docker", "rm", "-f", n)
        sh("docker", "network", "rm", NET)
    P = out["phases"]
    assert P["1_healthy"]["cb"]["state"] == "CLOSED" and P["2_failing"]["cb"]["state"] == "OPEN"
    assert P["2_failing"]["partner_calls"] == 5 and P["3_half_open_state"] == "HALF_OPEN" and P["3_half_open_still_failing"]["cb"]["state"] == "OPEN"
    assert P["4_recovered"]["cb"]["state"] == "CLOSED" and P["5_slow"]["cb"]["state"] == "OPEN"
    assert P["6_bulkhead"]["codes"].get("200") == 5 and P["6_bulkhead"]["codes"].get("500") == 15 and P["6_bulkhead"]["ping"].startswith("200")
    assert P["7_ratelimiter"]["codes"].get("500", 0) > 0 and P["7_ratelimiter"]["codes"].get("200", 0) >= 20
    assert any("OPEN" in x for x in out["timeline"]) and any("HALF_OPEN" in x for x in out["timeline"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
