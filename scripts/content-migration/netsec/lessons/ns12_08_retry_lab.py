"""Lab 12/08 (Failure Lab): retry, backoff z jitterem, retry budget i idempotencja — łańcuch Spring Boot 3.4 + Resilience4j Retry 2.2,
partner WireMock zwracający 503 (całkowita awaria).

1. Trzy warstwy A → B → C, każda 3 próby: ile żądań dostaje partner na 1 żądanie klienta (oczekiwane 3³ = 27).
2. Retry tylko w A (B, C: 1 próba): ile żądań do partnera.
3. 50 klientów naraz, 4 próby, backoff wykładniczy bez jittera vs z pełnym jitterem: rozkład przyjścia żądań do partnera
   (maks. w oknie 50 ms z dziennika żądań WireMock).
4. Retry budget 10%: 100 żądań w czasie awarii — ponowienia z budżetem vs bez.
5. Idempotencja: POST /orders przetwarzany 1,5 s, klient rezygnuje po 1 s i ponawia — bez klucza i z Idempotency-Key.
Uruchom: python -I ns12_08_retry_lab.py [--json]
"""
import collections
import datetime
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.join(HERE, "ns12_retry")
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")
NET = "ns1208"
APPS = {  # nazwa: (NEXT, ATTEMPTS, BACKOFF, BASE_MS, BUDGET)
    "a1": ("http://b1:8080/call", 3, "fixed", 20, 0), "b1": ("http://c1:8080/call", 3, "fixed", 20, 0), "c1": ("http://wm:8080/partner", 3, "fixed", 20, 0),
    "a2": ("http://b2:8080/call", 3, "fixed", 20, 0), "b2": ("http://c2:8080/call", 1, "fixed", 20, 0), "c2": ("http://wm:8080/partner", 1, "fixed", 20, 0),
    "sf": ("http://wm:8080/partner", 4, "fixed", 200, 0), "sj": ("http://wm:8080/partner", 4, "jitter", 200, 0),
    "g0": ("http://wm:8080/partner", 3, "fixed", 5, 0), "g1": ("http://wm:8080/partner", 3, "fixed", 5, 0.1),
}


def sh(*a, timeout=300):
    return subprocess.run(list(a), capture_output=True, timeout=timeout, env=ENV).stdout.decode("utf-8", "replace").strip()


def cli(cmd, timeout=300):
    return sh("docker", "exec", "ns1208-cli", "sh", "-c", cmd, timeout=timeout)


def journal():
    return json.loads(cli("curl -s http://wm:8080/__admin/requests"))["requests"]


def reset():
    cli("curl -s -X DELETE http://wm:8080/__admin/requests >/dev/null")


def peak(reqs, window_ms=50):
    ts = sorted(datetime.datetime.fromisoformat(r["request"]["loggedDateString"].replace("Z", "+00:00")).timestamp() * 1000 for r in reqs)
    t0 = ts[0]
    buckets = collections.Counter(int((t - t0) // window_ms) for t in ts)
    return dict(total=len(ts), first_wave=buckets.get(0, 0), peak_retry_50ms=max(v for k, v in buckets.items() if k > 0), span_ms=round(ts[-1] - t0),
                profile=[buckets.get(i, 0) for i in range(0, int((ts[-1] - t0) // window_ms) + 1)][:40])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if not os.path.exists(os.path.join(PRJ, "target", "retry.jar")):
        mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
        subprocess.run([mvnw, "-q", "-f", os.path.join(PRJ, "pom.xml"), "package", "-DskipTests"], check=True, capture_output=True, timeout=900,
                       env=dict(os.environ, JAVA_HOME=os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")))
    names = ["ns1208-" + n for n in APPS] + ["ns1208-wm", "ns1208-cli"]
    for n in names:
        sh("docker", "rm", "-f", n)
    sh("docker", "network", "rm", NET); sh("docker", "network", "create", NET)
    out = {}
    try:
        sh("docker", "run", "-d", "--name", "ns1208-wm", "--network", NET, "--network-alias", "wm", "wiremock/wiremock:3.13.0", "--disable-banner", "--container-threads", "200")
        sh("docker", "run", "-d", "--name", "ns1208-cli", "--network", NET, "netsec-ns09:2", "sleep", "1500")
        t = os.path.join(PRJ, "target").replace("\\", "/")
        for n, (nxt, att, bo, base, bud) in APPS.items():
            sh("docker", "run", "-d", "--name", "ns1208-" + n, "--network", NET, "--network-alias", n, "-v", f"{t}:/t:ro", "-e", f"NEXT={nxt}", "-e", f"ATTEMPTS={att}",
               "-e", f"BACKOFF={bo}", "-e", f"BASE_MS={base}", "-e", f"BUDGET={bud}", "-e", "JAVA_TOOL_OPTIONS=-Xmx128m -XX:TieredStopAtLevel=1", "eclipse-temurin:21-jre", "java", "-jar", "/t/retry.jar")
        for _ in range(120):
            up = [n for n in APPS if '"UP"' in cli(f"curl -s -m 1 http://{n}:8080/actuator/health")]
            if len(up) == len(APPS) and cli("curl -s -o /dev/null -w '%{http_code}' http://wm:8080/__admin/health") == "200":
                break
            time.sleep(2)
        stub = json.dumps({"request": {"method": "GET", "url": "/partner"}, "response": {"status": 503, "body": "down"}})
        cli(f"curl -s -X POST -d '{stub}' http://wm:8080/__admin/mappings >/dev/null")
        # 1. trzy warstwy z retry
        reset()
        out["three_layers"] = dict(client=cli("curl -s -o /dev/null -w '%{http_code} %{time_total}' http://a1:8080/call"),
                                   partner_requests=len(journal()), stats={n: json.loads(cli(f"curl -s http://{n}:8080/stats")) for n in ("a1", "b1", "c1")})
        # 2. retry tylko na brzegu
        reset()
        out["edge_only"] = dict(client=cli("curl -s -o /dev/null -w '%{http_code} %{time_total}' http://a2:8080/call"), partner_requests=len(journal()))
        # 3. burza ponowień: bez jittera vs z jitterem
        for key, host in (("storm_fixed", "sf"), ("storm_jitter", "sj")):
            reset()
            cli(f"for i in $(seq 50); do curl -s -o /dev/null http://{host}:8080/call & done; wait", timeout=120)
            j = journal()
            out[key] = peak(j)
        # 4. retry budget
        for key, host in (("budget_off", "g0"), ("budget_10pct", "g1")):
            reset()
            cli(f"for i in $(seq 100); do curl -s -o /dev/null http://{host}:8080/call; done", timeout=200)
            out[key] = dict(partner_requests=len(journal()), stats=json.loads(cli(f"curl -s http://{host}:8080/stats")))
        # 5. idempotencja
        cli("curl -s -m 1 -X POST http://a2:8080/orders; curl -s -m 1 -X POST http://a2:8080/orders; sleep 3")
        out["orders_without_key"] = json.loads(cli("curl -s http://a2:8080/orders/count"))["orders"]
        r1 = cli("curl -s -m 1 -X POST -H 'Idempotency-Key: 7f3c' -w ' %{http_code}' http://b2:8080/orders")
        r2 = cli("curl -s -X POST -H 'Idempotency-Key: 7f3c' -w ' %{http_code}' http://b2:8080/orders")
        r3 = cli("curl -s -X POST -H 'Idempotency-Key: 7f3c' -w ' %{http_code}' http://b2:8080/orders")
        out["with_key"] = dict(first=r1 or "(klient zrezygnował po 1 s)", retry=r2, again=r3, orders=json.loads(cli("curl -s http://b2:8080/orders/count"))["orders"])
    finally:
        for n in names:
            sh("docker", "rm", "-f", n)
        sh("docker", "network", "rm", NET)
    assert out["three_layers"]["partner_requests"] == 27 and out["edge_only"]["partner_requests"] == 3
    assert out["storm_fixed"]["total"] == 200 and out["storm_jitter"]["total"] == 200 and out["storm_fixed"]["peak_retry_50ms"] > 2 * out["storm_jitter"]["peak_retry_50ms"]
    assert out["budget_off"]["partner_requests"] == 300 and out["budget_10pct"]["partner_requests"] < 150
    assert out["orders_without_key"] == 2 and out["with_key"]["orders"] == 1
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
