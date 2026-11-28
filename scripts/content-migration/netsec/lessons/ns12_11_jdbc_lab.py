"""Lab 12/11 (Failure Lab): JDBC na drucie i pule połączeń — Spring Boot 3.4 + HikariCP (pula 5, connectionTimeout 1 s,
leakDetectionThreshold 3 s (Hikari wyłącza wartości < 2 s)) + PostgreSQL 18, partner płatności WireMock (2 s).

1. Protokół: tshark w przestrzeni sieciowej aplikacji (port 5432, sslmode=disable) — StartupMessage, SCRAM-SHA-256,
   Parse/Bind/Execute, ReadyForQuery ze statusem transakcji.
2. Awaria: 10 równoległych /order-bad (transakcja trzyma połączenie podczas wywołania HTTP) — /quick dostaje
   SQLTransientConnectionException; metryki hikaricp z Actuatora; pg_stat_activity (idle in transaction); thread dump (jcmd);
   ostrzeżenie leak detection.
3. Poprawka: /order-good (HTTP poza transakcją) — /quick działa.
4. socketTimeout=3 s drivera vs statement_timeout bazy dla zapytania pg_sleep(5).
Uruchom: python -I ns12_11_jdbc_lab.py [--json]
"""
import collections
import json
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.join(HERE, "ns12_jdbc")
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")
NET = "ns1211"
NAMES = ["ns1211-app", "ns1211-db", "ns1211-wm", "ns1211-cli", "ns1211-cap"]


def sh(*a, timeout=300):
    return subprocess.run(list(a), capture_output=True, timeout=timeout, env=ENV).stdout.decode("utf-8", "replace").strip()


def cli(cmd, timeout=300):
    return sh("docker", "exec", "ns1211-cli", "sh", "-c", cmd, timeout=timeout)


def psql(q):
    return sh("docker", "exec", "ns1211-db", "psql", "-U", "shop", "-d", "shop", "-At", "-F", " | ", "-c", q)


def metric(name):
    o = cli(f"curl -s http://app:9090/actuator/metrics/{name}")
    return json.loads(o)["measurements"][0]["value"] if o.startswith("{") else None


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if not os.path.exists(os.path.join(PRJ, "target", "jdbc.jar")):
        mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
        subprocess.run([mvnw, "-q", "-f", os.path.join(PRJ, "pom.xml"), "package", "-DskipTests"], check=True, capture_output=True, timeout=900,
                       env=dict(os.environ, JAVA_HOME=os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")))
    for n in NAMES:
        sh("docker", "rm", "-f", n)
    sh("docker", "network", "rm", NET); sh("docker", "network", "create", NET)
    out = {}
    try:
        sh("docker", "run", "-d", "--name", "ns1211-db", "--network", NET, "--network-alias", "db", "-e", "POSTGRES_USER=shop", "-e", "POSTGRES_PASSWORD=shop-lab",
           "-e", "POSTGRES_DB=shop", "postgres:18-alpine")
        sh("docker", "run", "-d", "--name", "ns1211-wm", "--network", NET, "--network-alias", "wm", "wiremock/wiremock:3.13.0", "--disable-banner")
        sh("docker", "run", "-d", "--name", "ns1211-cli", "--network", NET, "netsec-ns09:2", "sleep", "1500")
        for _ in range(60):
            if "accepting" in sh("docker", "exec", "ns1211-db", "pg_isready", "-U", "shop"):
                break
            time.sleep(1)
        time.sleep(2)
        psql("create table if not exists orders(id serial primary key, status text, created timestamptz default now())")
        out["auth_method"] = psql("select setting from pg_settings where name = 'password_encryption'")
        t = os.path.join(PRJ, "target").replace("\\", "/")
        sh("docker", "run", "-d", "--name", "ns1211-app", "--network", NET, "--network-alias", "app", "-v", f"{t}:/t:ro", "eclipse-temurin:21-jdk-alpine", "java", "-jar", "/t/jdbc.jar")
        for _ in range(60):
            if '"UP"' in cli("curl -s -m 2 http://app:9090/actuator/health") and cli("curl -s -o /dev/null -w '%{http_code}' http://wm:8080/__admin/health") == "200":
                break
            time.sleep(1)
        stub = json.dumps({"request": {"method": "POST", "url": "/pay"}, "response": {"status": 200, "body": "paid", "fixedDelayMilliseconds": 2000}})
        cli(f"curl -s -X POST -d '{stub}' http://wm:8080/__admin/mappings >/dev/null")
        # 1. protokół na drucie: restart puli przez soft evict? prościej: nowe połączenie po restarcie aplikacji — przechwyt od startu
        sh("docker", "run", "-d", "--name", "ns1211-cap", "--network", "container:ns1211-db", "--cap-add", "NET_ADMIN", "--cap-add", "NET_RAW", "netsec-ns09:2", "sh", "-c",
           "tshark -i eth0 -f 'tcp port 5432' -w /tmp/pg.pcap -q & sleep 900")   # tshark w tle — kontener żyje po jego zatrzymaniu
        time.sleep(3)
        sh("docker", "restart", "ns1211-app")                      # nowe połączenia od zera: startup, SCRAM
        for _ in range(60):
            if '"UP"' in cli("curl -s -m 2 http://app:9090/actuator/health"):
                break
            time.sleep(1)
        cli("curl -s http://app:8080/quick >/dev/null; curl -s -X POST http://app:8080/order-good >/dev/null")
        time.sleep(1)
        sh("docker", "exec", "ns1211-cap", "sh", "-c", "pkill -INT tshark; sleep 2")
        dec = sh("docker", "exec", "ns1211-cap", "tshark", "-r", "/tmp/pg.pcap", "-Y", "pgsql", "-T", "fields", "-e", "pgsql.type", "-e", "pgsql.authtype",
                 "-e", "pgsql.query", "-e", "pgsql.status")
        types = [l.split("\t") for l in dec.splitlines() if l.strip()]
        out["wire_types"] = collections.Counter(x[0] for x in types).most_common(14)
        out["wire_first"] = [x[0] + ("(" + x[1] + ")" if len(x) > 1 and x[1] else "") for x in types[:10]]
        out["wire_queries"] = sorted(set(x[2] for x in types if len(x) > 2 and x[2]))[:6]
        out["wire_ready_status"] = dict(collections.Counter(x[3] for x in types if len(x) > 3 and x[3]))
        sh("docker", "rm", "-f", "ns1211-cap")
        # 2. awaria: 10 × /order-bad
        stub = json.dumps({"request": {"method": "POST", "url": "/pay"}, "response": {"status": 200, "body": "paid", "fixedDelayMilliseconds": 8000}})
        cli(f"curl -s -X DELETE http://wm:8080/__admin/mappings >/dev/null; curl -s -X POST -d '{stub}' http://wm:8080/__admin/mappings >/dev/null")
        cli("rm -f /tmp/o*; for i in $(seq 10); do (curl -s -m 20 -X POST -w ' | %{http_code} %{time_total}' http://app:8080/order-bad > /tmp/o$i) & done; sleep 0.5")
        out["bad_pg_activity"] = psql("select state, count(*) from pg_stat_activity where usename = 'shop' and backend_type = 'client backend' and pid <> pg_backend_pid() group by state order by state")
        dump = sh("docker", "exec", "ns1211-app", "sh", "-c", "jcmd 1 Thread.print")
        blocks = dump.split("\n\n")
        waiting = [b for b in blocks if "HikariPool.getConnection" in b and "http-nio" in b]
        holding = [b for b in blocks if "JdkClientHttpRequest" in b and "placeBad" in b]
        out["dump_waiting_pool"] = len(waiting)
        out["dump_holding_http"] = len(holding)
        out["dump_holding_example"] = [l.strip() for l in holding[0].splitlines() if "placeBad" in l or "JdkClientHttpRequest.executeInternal" in l or l.startswith('"')][:3] if holding else []
        out["bad_quick"] = cli("curl -s -m 5 -w ' | %{http_code} %{time_total}' http://app:8080/quick")
        out["bad_metrics"] = {m: metric(m) for m in ("hikaricp.connections.active", "hikaricp.connections.pending", "hikaricp.connections.max", "hikaricp.connections.timeout")}
        time.sleep(9)
        res = [x for x in cli("for f in /tmp/o*; do cat $f; echo; done").splitlines() if x.strip()]
        out["bad_orders"] = dict(collections.Counter(x.split(" | ")[-1].split()[0] for x in res))
        out["bad_order_errors"] = sorted(set(x.split(" | ")[0][:150] for x in res if " | 503" in x))[:2]
        logs = sh("docker", "logs", "ns1211-app")
        out["leak_log"] = next((l[l.find("Connection leak"):][:160] for l in logs.splitlines() if "leak detection triggered" in l or "Apparent connection leak" in l), "")
        # 3. poprawka (partner znowu 2 s)
        stub = json.dumps({"request": {"method": "POST", "url": "/pay"}, "response": {"status": 200, "body": "paid", "fixedDelayMilliseconds": 2000}})
        cli(f"curl -s -X DELETE http://wm:8080/__admin/mappings >/dev/null; curl -s -X POST -d '{stub}' http://wm:8080/__admin/mappings >/dev/null")
        cli("rm -f /tmp/o*; for i in $(seq 10); do (curl -s -m 20 -X POST -w ' | %{http_code} %{time_total}' http://app:8080/order-good > /tmp/o$i) & done; sleep 0.8")
        out["good_quick"] = cli("curl -s -m 5 -w ' | %{http_code} %{time_total}' http://app:8080/quick")
        out["good_metrics"] = {m: metric(m) for m in ("hikaricp.connections.active", "hikaricp.connections.pending")}
        time.sleep(4)
        res = [x for x in cli("for f in /tmp/o*; do cat $f; echo; done").splitlines() if x.strip()]
        out["good_orders"] = dict(collections.Counter(x.split(" | ")[-1].split()[0] for x in res))
        # 4. socketTimeout vs statement_timeout
        out["socket_timeout"] = cli("curl -s -m 10 -w ' | %{http_code} %{time_total}' 'http://app:8080/slowq?s=5'")
        psql("alter role shop set statement_timeout = '1s'")
        sh("docker", "restart", "ns1211-app")
        for _ in range(60):
            if '"UP"' in cli("curl -s -m 2 http://app:9090/actuator/health"):
                break
            time.sleep(1)
        out["statement_timeout"] = cli("curl -s -m 10 -w ' | %{http_code} %{time_total}' 'http://app:8080/slowq?s=5'")
    finally:
        for n in NAMES:
            sh("docker", "rm", "-f", n)
        sh("docker", "network", "rm", NET)
    assert "SQLTransientConnectionException" in out["bad_quick"] or "Connection is not available" in out["bad_quick"]
    assert out["bad_metrics"]["hikaricp.connections.active"] == 5 and out["bad_metrics"]["hikaricp.connections.timeout"] >= 5
    assert "idle in transaction" in out["bad_pg_activity"] and out["dump_holding_http"] >= 1
    assert out["good_quick"].split(" | ")[-1].startswith("200") and out["good_orders"].get("200") == 10
    assert "SocketTimeoutException" in out["socket_timeout"] or "I/O error" in out["socket_timeout"]
    assert "statement timeout" in out["statement_timeout"] and "leak" in out["leak_log"]
    assert any(t == "Startup message" or "Startup" in t for t, _ in out["wire_types"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
