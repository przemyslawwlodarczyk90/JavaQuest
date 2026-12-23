"""Boss Lab 11/07: Production Networking Meltdown — przeglądarka (curl) → Caddy 2 (TLS) → Spring Boot 3.4 → PostgreSQL 18 (TLS).

System startuje z sześcioma ukrytymi usterkami, które maskują się nawzajem; driver zbiera dowody tak, jak zrobiłby to dyżurny,
naprawia jedną usterkę naraz i powtarza test e2e, aż wszystko przejdzie:
  1. DNS: Caddy kieruje do „shop-api:8080”, a usługa nazywa się „shop-app”.
  2. Port: aplikacja po zmianie konfiguracji słucha na 8081.
  3. Trasa: w przestrzeni sieciowej aplikacji trasa /32 do bazy przez nieistniejącą bramę.
  4. Certyfikat: PostgreSQL ma certyfikat dla „db-legacy.lab”, aplikacja łączy się z „db” z sslmode=verify-full.
  5. Timeout: Caddy response_header_timeout 1 s, raport trwa 1,5 s.
  6. Pula: Hikari maximum-pool-size=2, connection-timeout=1000 ms — raporty zajmują pulę, lista zamówień dostaje błąd.
Uruchom: python -I ns11_07_boss_lab.py [--json]
"""
import collections
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns11_env import CADDY, HERE, JRE, TOOLS, rm, sh, vol  # noqa: E402

BOSS = os.path.join(HERE, "ns11_boss_app")
BJAR = os.path.join(BOSS, "target", "boss.jar")
FRONT, BACK, DATA = "ns1107-front", "ns1107-back", "ns1107-data"
NAMES = ["ns1107-caddy", "ns1107-app", "ns1107-db", "ns1107-cli", "ns1107-rt"]
DB_IP, BOGUS = "10.117.3.10", "10.117.3.254"


def build():
    if os.path.exists(BJAR):
        return
    jh = os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")
    mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
    subprocess.run([mvnw, "-q", "-f", os.path.join(BOSS, "pom.xml"), "package", "-DskipTests"], check=True,
                   env=dict(os.environ, JAVA_HOME=jh), capture_output=True, timeout=900)


def ossl(*a):
    subprocess.run(["openssl", *a], check=True, capture_output=True)


def certs(d):
    ossl("req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", f"{d}/ca.key", "-out", f"{d}/ca.pem",
         "-days", "2", "-subj", "/CN=Lab DB CA")
    for name, san in (("legacy", "DNS:db-legacy.lab"), ("good", "DNS:db")):
        ossl("req", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", f"{d}/{name}.key", "-out", f"{d}/{name}.csr",
             "-subj", "/CN=" + san.split(":")[1])
        open(f"{d}/{name}.ext", "w").write(f"subjectAltName={san}\n")
        ossl("x509", "-req", "-in", f"{d}/{name}.csr", "-CA", f"{d}/ca.pem", "-CAkey", f"{d}/ca.key", "-CAcreateserial", "-out", f"{d}/{name}.pem",
             "-days", "2", "-extfile", f"{d}/{name}.ext")


CADDYFILE = """
{{
  local_certs
}}
shop.lab.test {{
  tls internal
  reverse_proxy {upstream} {{
    transport http {{
      response_header_timeout {timeout}
    }}
  }}
  log {{
    output stdout
    format json
  }}
}}
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    build()
    rm(*NAMES)
    for n, sub in ((FRONT, "10.117.1.0/24"), (BACK, "10.117.2.0/24"), (DATA, "10.117.3.0/24")):
        sh("docker", "network", "rm", n, check=False); sh("docker", "network", "create", "--subnet", sub, n)
    d = tempfile.mkdtemp(prefix="ns1107-", dir=HERE)
    out = {"timeline": []}
    t0 = time.time()

    def note(event, evidence):
        out["timeline"].append(dict(t=round(time.time() - t0, 1), event=event, evidence=evidence))
    try:
        certs(d)
        open(f"{d}/init.sql", "w", newline="\n").write("create table orders(id serial primary key, amount int);\ninsert into orders(amount) select g * 10 from generate_series(1, 42) g;\n")

        def db(cert):
            rm("ns1107-db")
            sh("docker", "run", "-d", "--name", "ns1107-db", "--network", DATA, "--ip", DB_IP, "--network-alias", "db", "-v", f"{vol(d)}:/src:ro",
               "-e", "POSTGRES_USER=shop", "-e", "POSTGRES_PASSWORD=shop-lab", "-e", "POSTGRES_DB=shop", "-v", f"{vol(d)}/init.sql:/docker-entrypoint-initdb.d/init.sql:ro",
               "--entrypoint", "sh", "postgres:18-alpine", "-c",
               f"mkdir -p /etc/pg && cp /src/{cert}.pem /etc/pg/s.pem && cp /src/{cert}.key /etc/pg/s.key && chown postgres /etc/pg/* && chmod 600 /etc/pg/s.key && "
               "exec docker-entrypoint.sh postgres -c ssl=on -c ssl_cert_file=/etc/pg/s.pem -c ssl_key_file=/etc/pg/s.key")
            for _ in range(60):
                if "accepting" in sh("docker", "exec", "ns1107-db", "pg_isready", "-h", "127.0.0.1", "-U", "shop", check=False):
                    return
                time.sleep(1)

        def application(port, pool, route):
            rm("ns1107-app", "ns1107-rt")
            url = "jdbc:postgresql://db:5432/shop?sslmode=verify-full&sslrootcert=/certs/ca.pem&connectTimeout=5"
            sh("docker", "create", "--name", "ns1107-app", "--network", BACK, "--network-alias", "shop-app", "-v", f"{vol(BOSS)}/target:/app:ro", "-v", f"{vol(d)}:/certs:ro",
               "-e", f"SERVER_PORT={port}", "-e", f"SPRING_DATASOURCE_URL={url}", "-e", f"SPRING_DATASOURCE_HIKARI_MAXIMUMPOOLSIZE={pool}",
               "-e", "SPRING_DATASOURCE_HIKARI_CONNECTIONTIMEOUT=1000", JRE, "java", "-jar", "/app/boss.jar")
            sh("docker", "network", "connect", DATA, "ns1107-app")
            sh("docker", "start", "ns1107-app")
            if route:   # „ktoś” dodał trasę hosta przez nieistniejącą bramę (np. stara konfiguracja VPN/sidecar)
                sh("docker", "run", "--rm", "--network", "container:ns1107-app", "--cap-add", "NET_ADMIN", TOOLS, "ip", "route", "add", f"{DB_IP}/32", "via", BOGUS)
            for _ in range(90):
                if "UP" in sh("docker", "run", "--rm", "--network", "container:ns1107-app", TOOLS, "curl", "-s", "-m", "2", f"http://127.0.0.1:{port}/actuator/health/liveness", check=False):
                    return
                time.sleep(1)

        def caddy(upstream, timeout):
            open(f"{d}/Caddyfile", "w", newline="\n").write(CADDYFILE.format(upstream=upstream, timeout=timeout))
            if not sh("docker", "ps", "-q", "-f", "name=ns1107-caddy", check=False):
                sh("docker", "run", "-d", "--name", "ns1107-caddy", "--network", FRONT, "--ip", "10.117.1.10", "-v", f"{vol(d)}/Caddyfile:/etc/caddy/Caddyfile", CADDY)
                sh("docker", "network", "connect", BACK, "ns1107-caddy")
                time.sleep(3)
            else:
                sh("docker", "exec", "ns1107-caddy", "caddy", "reload", "--config", "/etc/caddy/Caddyfile", check=False)
                time.sleep(1.5)

        def e2e(parallel_reports=0):
            cmd = "curl -s --cacert /tmp/root.crt --resolve shop.lab.test:443:10.117.1.10 -o /tmp/b -w '%{http_code} %{time_total}' https://shop.lab.test"
            script = "".join(f"({cmd}/api/report > /tmp/r{i}; echo) & " for i in range(parallel_reports))
            script += ("sleep 0.3; " if parallel_reports else "") + f"o=$({cmd}/api/orders); echo \"orders $o $(cat /tmp/b | head -c 120)\"; "
            script += f"r=$({cmd}/api/report); echo \"report $r $(cat /tmp/b | head -c 120)\"; wait; " + "".join(f"echo \"bg $(cat /tmp/r{i})\"; " for i in range(parallel_reports))
            res = sh("docker", "exec", "ns1107-cli", "sh", "-c", script, check=False, timeout=120).splitlines()
            return {l.split()[0] + (str(i) if l.startswith("bg") else ""): l.split(" ", 1)[1] for i, l in enumerate(res) if l.strip()}

        def app_cause():
            lines = sh("docker", "logs", "ns1107-app", check=False).splitlines()
            causes = [l for l in lines if "with root cause" in l or l.startswith("Caused by") or "Exception:" in l]
            return [c[:220] for c in causes[-2:]]

        def caddy_err():
            errs = []
            for l in sh("docker", "logs", "ns1107-caddy", check=False).splitlines():
                if l.startswith("{") and '"error"' in l:
                    j = json.loads(l)
                    errs.append(f"{j.get('logger', '')}: {j.get('msg', '')}: {j.get('error', '')}"[:220])
            return errs[-1:]

        # stan początkowy: wszystkie usterki
        db("legacy")
        application(8081, 2, True)
        caddy("shop-api:8080", "1s")
        sh("docker", "run", "-d", "--name", "ns1107-cli", "--network", FRONT, TOOLS, "sleep", "1200")
        root = sh("docker", "exec", "ns1107-caddy", "cat", "/data/caddy/pki/authorities/local/root.crt")
        sh("docker", "exec", "-i", "ns1107-cli", "sh", "-c", "cat > /tmp/root.crt", inp=root.encode())
        note("start", "zgłoszenie: sklep zwraca błędy dla wszystkich użytkowników")
        steps = []

        def step(name, probe, evidence, fix):
            r = e2e()
            # błąd trasy przychodzi po 4–5 s, a proxy czeka 5 s: czasem wygrywa proxy i widać 504 zamiast 500
            for _ in range(3):
                if name != "route" or r.get("orders", "").startswith("500"):
                    break
                r = e2e()
            ev = evidence()
            steps.append(dict(fault=name, before=r, evidence=ev))
            note(f"objaw ({name})", f"{r}")
            note(f"dowód ({name})", " | ".join(ev))
            fix()
            note(f"poprawka ({name})", probe)

        step("dns", "Caddyfile: reverse_proxy shop-app:<port>",
             lambda: caddy_err() + [sh("docker", "exec", "ns1107-caddy", "nslookup", "shop-api", check=False).replace("\n", " ")[:160]],
             lambda: caddy("shop-app:8080", "1s"))
        step("port", "SERVER_PORT=8080 (zgodnie z kontraktem usługi)",
             lambda: caddy_err() + [sh("docker", "run", "--rm", "--network", "container:ns1107-app", TOOLS, "sh", "-c", "ss -tln | grep -E ':808[01] '", check=False)],
             lambda: application(8080, 2, True))
        step("timeout", "Caddy response_header_timeout 5s (> najdłuższy raport)",
             lambda: caddy_err() + app_cause(),
             lambda: caddy("shop-app:8080", "5s"))
        step("route", "usunięta trasa hosta do bazy",
             lambda: app_cause() + [sh("docker", "run", "--rm", "--network", "container:ns1107-app", TOOLS, "ip", "route", "get", DB_IP, check=False).splitlines()[0]],
             lambda: sh("docker", "run", "--rm", "--network", "container:ns1107-app", "--cap-add", "NET_ADMIN", TOOLS, "ip", "route", "del", f"{DB_IP}/32"))
        step("cert", "nowy certyfikat bazy z SAN DNS:db",
             lambda: app_cause() + [sh("docker", "run", "--rm", "--network", DATA, "-v", f"{vol(d)}:/c:ro", TOOLS, "sh", "-c",
                                       "openssl s_client -starttls postgres -connect db:5432 -CAfile /c/ca.pem -verify_hostname db </dev/null 2>&1 | grep -E 'subject=|Verify return'", check=False).replace("\n", " | ")],
             lambda: db("good"))
        # pula: pojedyncze żądania przechodzą — objaw dopiero pod obciążeniem
        r = e2e(parallel_reports=4)
        steps.append(dict(fault="pool", before=r, evidence=app_cause()))
        note("objaw (pool)", f"{r}")
        note("dowód (pool)", " | ".join(app_cause()))
        application(8080, 10, False)
        note("poprawka (pool)", "maximum-pool-size=10, raporty z osobnym limitem współbieżności")
        out["final_single"] = e2e()
        out["final_load"] = e2e(parallel_reports=4)
        note("test e2e", f"{out['final_single']} | pod obciążeniem: {out['final_load']}")
        out["steps"] = steps
    except Exception:
        print("APPLOG", sh("docker", "logs", "--tail", "40", "ns1107-app", check=False), file=sys.stderr)
        raise
    finally:
        rm(*NAMES)
        for n in (FRONT, BACK, DATA):
            sh("docker", "network", "rm", n, check=False)
        shutil.rmtree(d, ignore_errors=True)
    S = {s["fault"]: s for s in out["steps"]}
    code = lambda s, k="orders": s["before"].get(k, "000").split()[0]
    assert code(S["dns"]) == "502" and code(S["port"]) == "502"
    # 1 s timeout proxy maskuje usterki bazy: wszystko wygląda jak 504, dopiero po jego poprawie widać 500 z przyczyną w logu aplikacji
    assert code(S["timeout"]) == "504" and code(S["timeout"], "report") == "504" and code(S["route"]) == "500" and code(S["cert"]) == "500"
    assert code(S["pool"]) == "500"
    assert all(v.startswith("200") for v in out["final_single"].values()) and all(v.startswith("200") for v in out["final_load"].values())
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
