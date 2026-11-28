"""Lab 12/07 (Failure Lab): timeouty, budżety czasu i deadline — Spring Boot 3.4 (Tomcat, 10 wątków) woła partnera WireMock.

A. Brak timeoutu odczytu, partner odpowiada po 20 s: 15 równoległych /checkout zajmuje wszystkie wątki Tomcata,
   /ping (bez partnera) przestaje odpowiadać; tomcat.threads.busy z portu zarządzania 9090.
B. PARTNER_TIMEOUT_MS=500: /checkout kończy się 503 po ~0,5 s, /ping działa.
C. Budżet z nagłówkiem X-Deadline-Ms: 300 ms → timeout partnera z resztą budżetu; 40 ms → 504 bez wywołania partnera
   (licznik żądań w WireMock); budżet przekazany dalej w nagłówku.
D. Dobór wartości: 300 wywołań partnera z rozkładem log-normalnym (mediana 80 ms) — p50, p99, p99,9 i propozycja timeoutu.
Uruchom: python -I ns12_07_timeouts_lab.py [--json]
"""
import json
import os
import statistics
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.join(HERE, "ns12_timeouts")
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")
NET = "ns1207"


def sh(*a, timeout=300, check=False):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout, env=ENV)
    o = r.stdout.decode("utf-8", "replace").strip()
    if check and r.returncode:
        raise RuntimeError(o + r.stderr.decode())
    return o


def tools(cmd, timeout=200):
    return sh("docker", "exec", "ns1207-cli", "sh", "-c", cmd, timeout=timeout)


def stub(url, response):
    body = json.dumps({"request": {"method": "GET", "url": url}, "response": response})
    tools(f"curl -s -X DELETE http://wm:8080/__admin/mappings >/dev/null; curl -s -X POST -d '{body}' http://wm:8080/__admin/mappings >/dev/null; curl -s -X DELETE http://wm:8080/__admin/requests >/dev/null")


def app(timeout_ms):
    sh("docker", "rm", "-f", "ns1207-app")
    t = os.path.join(PRJ, "target").replace("\\", "/")
    sh("docker", "run", "-d", "--name", "ns1207-app", "--network", NET, "--network-alias", "app", "-v", f"{t}:/t:ro",
       "-e", f"PARTNER_TIMEOUT_MS={timeout_ms}", "-e", "SERVER_TOMCAT_THREADS_MAX=10", "eclipse-temurin:21-jre", "java", "-jar", "/t/timeouts.jar", check=True)
    for _ in range(90):
        if '"UP"' in tools("curl -s -m 2 http://app:9090/actuator/health"):
            return
        time.sleep(1)
    raise RuntimeError("app nie wstała")


def busy():
    o = tools("curl -s -m 3 http://app:9090/actuator/metrics/tomcat.threads.busy")
    return json.loads(o)["measurements"][0]["value"] if o.startswith("{") else None


def overload(label):
    tools("rm -f /tmp/c*; for i in $(seq 15); do (curl -s -m 25 -o /dev/null -w '%{http_code} %{time_total}' http://app:8080/checkout > /tmp/c$i) & done; sleep 0.1")
    time.sleep(2)
    r = {"threads_busy": busy(), "ping": tools("curl -s -m 3 -o /dev/null -w '%{http_code} %{time_total}' http://app:8080/ping")}
    tools("sleep 1")
    time.sleep(1 if label == "B" else 0)
    return r


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if not os.path.exists(os.path.join(PRJ, "target", "timeouts.jar")):
        mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
        subprocess.run([mvnw, "-q", "-f", os.path.join(PRJ, "pom.xml"), "package", "-DskipTests"], check=True, capture_output=True, timeout=900,
                       env=dict(os.environ, JAVA_HOME=os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")))
    for n in ("ns1207-app", "ns1207-wm", "ns1207-cli"):
        sh("docker", "rm", "-f", n)
    sh("docker", "network", "rm", NET); sh("docker", "network", "create", NET)
    out = {}
    try:
        sh("docker", "run", "-d", "--name", "ns1207-wm", "--network", NET, "--network-alias", "wm", "wiremock/wiremock:3.13.0", "--disable-banner", "--container-threads", "100")
        sh("docker", "run", "-d", "--name", "ns1207-cli", "--network", NET, "netsec-ns09:2", "sleep", "1200")
        for _ in range(60):
            if tools("curl -s -o /dev/null -w '%{http_code}' http://wm:8080/__admin/health") == "200":
                break
            time.sleep(1)
        # A: brak timeoutu
        app(0)
        stub("/partner", {"status": 200, "body": "ok", "fixedDelayMilliseconds": 20000})
        out["A_no_timeout"] = overload("A")
        tools("sleep 20; true", timeout=60)
        resA = [x for x in tools("for f in /tmp/c*; do cat $f; echo; done").splitlines() if x.strip()]
        out["A_checkout"] = sorted(x.split()[0] for x in resA)
        out["A_checkout_times"] = sorted(round(float(x.split()[1]), 1) for x in resA)
        # B: timeout 500 ms
        app(500)
        stub("/partner", {"status": 200, "body": "ok", "fixedDelayMilliseconds": 20000})
        out["B_timeout_500"] = overload("B")
        tools("sleep 2")
        res = [x for x in tools("for f in /tmp/c*; do cat $f; echo; done").splitlines() if x.strip()]
        out["B_checkout"] = sorted(set(x.split()[0] for x in res))
        out["B_checkout_max_s"] = max(float(x.split()[1]) for x in res)
        out["B_body"] = tools("curl -s http://app:8080/checkout")
        # C: budżet czasu
        stub("/partner", {"status": 200, "body": "ok", "fixedDelayMilliseconds": 1000})
        out["C_budget_300"] = tools("curl -s -w ' | %{http_code} %{time_total}' -H 'X-Deadline-Ms: 300' http://app:8080/checkout")
        out["C_budget_40"] = tools("curl -s -w ' | %{http_code} %{time_total}' -H 'X-Deadline-Ms: 40' http://app:8080/checkout")
        out["C_partner_requests"] = json.loads(tools("curl -s 'http://wm:8080/__admin/requests'"))["meta"]["total"]
        reqs = json.loads(tools("curl -s 'http://wm:8080/__admin/requests'"))["requests"]
        out["C_forwarded_deadline"] = [r["request"]["headers"].get("X-Deadline-Ms") for r in reqs]
        # D: rozkład opóźnień i dobór timeoutu
        stub("/partner", {"status": 200, "body": "ok", "delayDistribution": {"type": "lognormal", "median": 80, "sigma": 0.4}})
        times = [float(x) * 1000 for x in tools("for i in $(seq 300); do curl -s -o /dev/null -w '%{time_total}\\n' http://wm:8080/partner; done", timeout=400).split()]
        times.sort()
        q = lambda p: round(times[min(len(times) - 1, int(p * len(times)))])
        out["D"] = dict(n=len(times), p50=q(0.5), p90=q(0.9), p99=q(0.99), p999=q(0.999), max=round(times[-1]), mean=round(statistics.mean(times)))
        out["D"]["proposed_timeout"] = int(round(out["D"]["p99"] * 2, -1))
    finally:
        for n in ("ns1207-app", "ns1207-wm", "ns1207-cli"):
            sh("docker", "rm", "-f", n)
        sh("docker", "network", "rm", NET)
    a, b2 = out["A_no_timeout"], out["B_timeout_500"]
    assert a["threads_busy"] == 10 and a["ping"].startswith("000") and b2["ping"].startswith("200")
    assert out["B_checkout"] == ["503"] and out["B_checkout_max_s"] < 5 and "000" in out["A_checkout"]
    assert "503" in out["C_budget_300"] and "504" in out["C_budget_40"] and out["C_partner_requests"] == 1
    assert out["D"]["p50"] < out["D"]["p99"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
