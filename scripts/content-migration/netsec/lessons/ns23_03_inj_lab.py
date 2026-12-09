"""Lab 23/03: wstrzyknięcia SQL i komend w Javie na prawdziwym PostgreSQL (Docker) + logi bazy jako źródło detekcji.

PostgreSQL 18 (obraz postgres:18.6-alpine) z rolami app_full i app_least, aplikacja InjLab.java w eclipse-temurin:25-jdk-alpine
w tej samej sieci. Po testach czytamy log bazy: każda próba wstrzyknięcia, która kończy się błędem SQL, zostawia ślad.
Uruchom: python -I ns23_03_inj_lab.py [--json] [--keep-image]   (ok. 1–2 min; obraz postgres nie jest usuwany, jeśli był wcześniej)
Biblioteka (libs/ nie jest w repozytorium): pgjdbc 42.7.8 z Maven Central, SHA-256 w JARS.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns23_03_inj_lab").replace("\\", "/")
PG, JDK, NET = "postgres:18.6-alpine", "eclipse-temurin:25-jdk-alpine", "ns2303net"
JARS = {"postgresql-42.7.8.jar": ("https://repo1.maven.org/maven2/org/postgresql/postgresql/42.7.8/postgresql-42.7.8.jar",
                                  "2a32a9dcbc42d67a50ad3a0de5efd102c8d2be46720045f2cbd6689f160ab7c7")}


def dk(*a, inp=None, t=600):
    r = subprocess.run(["docker", *a], capture_output=True, input=inp, timeout=t)
    return r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def libs():
    d = os.path.join(LAB, "libs")
    os.makedirs(d, exist_ok=True)
    for n, (url, sha) in JARS.items():
        p = os.path.join(d, n)
        if not os.path.exists(p):
            req = urllib.request.Request(url, headers={"User-Agent": "lab-client"})
            with urllib.request.urlopen(req, timeout=60) as r, open(p, "wb") as o:
                o.write(r.read())
        if hashlib.sha256(open(p, "rb").read()).hexdigest() != sha:
            os.remove(p)
            raise SystemExit("zła suma " + n)


def cleanup():
    dk("rm", "-f", "ns2303-pg", "ns2303-app")
    dk("network", "rm", NET)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    libs()
    had = {i for i in (PG, JDK) if dk("images", "-q", i)[0]}
    cleanup()
    try:
        dk("network", "create", NET)
        o, e = dk("run", "-d", "--name", "ns2303-pg", "--network", NET, "-e", "POSTGRES_PASSWORD=lab-owner", PG,
                  "-c", "log_min_error_statement=error", "-c", "log_connections=off")
        assert o, e
        for _ in range(60):
            if "accepting connections" in dk("exec", "ns2303-pg", "pg_isready", "-U", "postgres")[0]:
                break
            time.sleep(1)
        time.sleep(2)
        sql = open(os.path.join(LAB, "init.sql"), "rb").read()
        o, e = dk("exec", "-i", "ns2303-pg", "psql", "-v", "ON_ERROR_STOP=1", "-U", "postgres", "-q", inp=sql)
        assert "ERROR" not in e, e
        since = time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime())
        o, e = dk("run", "--rm", "--name", "ns2303-app", "--network", NET, "-v", f"{LAB}:/lab:ro", JDK,
                  "java", "-Dstdout.encoding=UTF-8", "-cp", "/lab/libs/postgresql-42.7.8.jar", "/lab/InjLab.java",
                  "jdbc:postgresql://ns2303-pg:5432/postgres")
        rows = json.loads(o.splitlines()[-1])
        logs = subprocess.run(["docker", "logs", "ns2303-pg"], capture_output=True).stderr.decode("utf-8", "replace")
    finally:
        cleanup()
        if "--keep-image" not in sys.argv:
            for i in (PG, JDK):
                if i not in had:
                    dk("rmi", "-f", i)
    errs = [l for l in logs.splitlines() if " ERROR: " in l]
    stmts = [l for l in logs.splitlines() if " STATEMENT: " in l]
    kinds = {}
    for l in errs:
        k = re.sub(r'"[^"]*"', '"…"', l.split(" ERROR: ", 1)[1])
        k = re.sub(r"\d+", "N", k)
        kinds[k] = kinds.get(k, 0) + 1
    out = {"testy": rows, "log_bledy": len(errs), "log_rodzaje": kinds, "log_przyklady": [l.split(" STATEMENT: ", 1)[1][:160] for l in stmts[:6]]}
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
