"""Lab 10/04: aplikacja Java w kontenerze ↔ PostgreSQL 18 i Redis 7 — wyścigi przy starcie, pg_hba, TLS, protected-mode.

Sonda aplikacji ns10_04_db_lab/DbProbe.java (HikariCP 6.3.0 + pgjdbc 42.7.8) w kontenerze eclipse-temurin:25-jdk-alpine.
1. Wyścig: aplikacja i baza startują razem; initializationFailTimeout=1 → aplikacja pada; =30000 → czeka i wstaje.
2. docker compose-owy wzorzec healthcheck (pg_isready) + depends_on: condition: service_healthy (zmierzony czas).
3. pg_hba.conf odrzucający podsieć aplikacji → FATAL no pg_hba.conf entry.
4. TLS do bazy: ssl=on z certyfikatem z własnego CA; sslmode=verify-full bez CA → błąd, z sslrootcert → OK (ssl=true).
5. Redis: domyślny obraz vs requirepass; redis-cli PING z innego kontenera.
Uruchom: python -I ns10_04_db_lab.py [--json]   (Docker; pobiera HikariCP z Maven Central, jeśli brak — weryfikacja SHA-256)
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns10_04_db_lab")
LIBS = os.path.join(LAB, "libs")
JARS = {
    "HikariCP-6.3.0.jar": ("https://repo1.maven.org/maven2/com/zaxxer/HikariCP/6.3.0/HikariCP-6.3.0.jar", "07c6344059af30a135144209c7c8bd666b8823124422ec859864d209d4ab7ca1"),
    "postgresql-42.7.8.jar": ("https://repo1.maven.org/maven2/org/postgresql/postgresql/42.7.8/postgresql-42.7.8.jar", "2a32a9dcbc42d67a50ad3a0de5efd102c8d2be46720045f2cbd6689f160ab7c7"),
    "slf4j-api-2.0.17.jar": ("https://repo1.maven.org/maven2/org/slf4j/slf4j-api/2.0.17/slf4j-api-2.0.17.jar", "7b751d952061954d5abfed7181c1f645d336091b679891591d63329c622eb832"),
}
P, NET, PG, JDK, REDIS = "ns1004", "ns1004-net", "postgres:18-alpine", "eclipse-temurin:25-jdk-alpine", "redis:7.4-alpine"


def libs():
    os.makedirs(LIBS, exist_ok=True)
    for n, (url, sha) in JARS.items():
        p = os.path.join(LIBS, n)
        if not os.path.exists(p):
            with urllib.request.urlopen(url, timeout=60) as r, open(p, "wb") as f:
                f.write(r.read())
        if hashlib.sha256(open(p, "rb").read()).hexdigest() != sha:
            raise RuntimeError("zła suma SHA-256: " + n)


def sh(*a, check=True, timeout=180):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:12]) + "\n" + o[-1500:])
    return o.strip()


def vol(p):
    return p.replace("\\", "/")


def app(url, fail_timeout, extra=""):
    o = sh("docker", "run", "--rm", "--network", NET, "-v", f"{vol(LAB)}:/lab:ro", JDK, "sh", "-c",
           f"{extra} java -Dstdout.encoding=UTF-8 -cp '/lab/libs/*' /lab/DbProbe.java '{url}' {fail_timeout}", check=False, timeout=200)
    return [l for l in o.splitlines() if l.startswith(("OK", "FAIL"))][-1]


def pg(name, *args, mounts=()):
    sh("docker", "run", "-d", "--name", f"{P}-{name}", "--network", NET, "--network-alias", name, "-e", "POSTGRES_PASSWORD=Lab#2026",
       *sum((["-v", m] for m in mounts), []), PG, *args)


def ready(name, timeout=60):
    t0 = time.time()
    while time.time() - t0 < timeout:
        if "accepting" in sh("docker", "exec", f"{P}-{name}", "pg_isready", "-h", "127.0.0.1", check=False):
            return round(time.time() - t0, 1)
        time.sleep(0.3)
    raise RuntimeError("baza nie wstała")


def cleanup():
    for c in ("app", "db1", "db2", "db3", "db4", "r1", "r2"):
        sh("docker", "rm", "-f", f"{P}-{c}", check=False)
    sh("docker", "network", "rm", NET, check=False)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    libs()
    cleanup()
    out = {}
    tmp = os.path.join(LAB, "tmp")
    shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    try:
        sh("docker", "network", "create", NET)
        # 1. wyścig przy starcie: aplikacja rusza pierwsza, baza 4 s później (jak bez healthchecka w Compose)
        def race(fail_timeout):
            sh("docker", "run", "-d", "--name", f"{P}-app", "--network", NET, "-v", f"{vol(LAB)}:/lab:ro", JDK, "sh", "-c",
               f"java -Dstdout.encoding=UTF-8 -cp '/lab/libs/*' /lab/DbProbe.java 'jdbc:postgresql://db1:5432/postgres' {fail_timeout}")
            time.sleep(4)
            pg("db1"); rd = ready("db1")
            sh("docker", "wait", f"{P}-app", timeout=120)
            line = [l for l in sh("docker", "logs", f"{P}-app").splitlines() if l.startswith(("OK", "FAIL"))][-1]
            sh("docker", "rm", "-f", f"{P}-app", f"{P}-db1")
            return line, rd
        out["race_fast_fail"], _ = race(1)
        out["race_wait"], out["db1_ready_s"] = race(30000)
        # 2. healthcheck: czas do gotowości mierzony pg_isready (to robi depends_on: service_healthy)
        sh("docker", "rm", "-f", f"{P}-db1")
        sh("docker", "run", "-d", "--name", f"{P}-db2", "--network", NET, "--network-alias", "db2", "-e", "POSTGRES_PASSWORD=Lab#2026",
           "--health-cmd", "pg_isready -U postgres -h 127.0.0.1", "--health-interval", "1s", "--health-retries", "60", PG)
        t0 = time.time()
        while sh("docker", "inspect", "-f", "{{.State.Health.Status}}", f"{P}-db2") != "healthy":
            time.sleep(0.3)
        out["healthy_after_s"] = round(time.time() - t0, 1)
        out["health_log"] = json.loads(sh("docker", "inspect", "-f", "{{json .State.Health}}", f"{P}-db2"))["Status"]
        out["after_healthy"] = app("jdbc:postgresql://db2:5432/postgres", 1)
        # 3. pg_hba odrzucający podsieć sieci Dockera
        hba = os.path.join(tmp, "pg_hba.conf")
        open(hba, "w", newline="\n").write("local all all trust\nhost all all 127.0.0.1/32 scram-sha-256\nhost all all 10.99.0.0/16 scram-sha-256\n")
        pg("db3", "-c", "hba_file=/cfg/pg_hba.conf", mounts=(f"{vol(tmp)}:/cfg:ro",)); ready("db3")
        out["hba_reject"] = app("jdbc:postgresql://db3:5432/postgres", 1)
        # 4. TLS: CA + certyfikat serwera dla nazwy db4
        cmds = ("cd /cfg && openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout ca.key -out ca.pem -days 3 -subj /CN=LabDB-CA "
                "-addext basicConstraints=critical,CA:TRUE -addext keyUsage=critical,keyCertSign 2>/dev/null && "
                "openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout server.key -out s.csr -subj /CN=db4 2>/dev/null && "
                "printf 'subjectAltName=DNS:db4\\n' > e && openssl x509 -req -in s.csr -CA ca.pem -CAkey ca.key -CAcreateserial -days 2 -extfile e -out server.crt 2>/dev/null && "
                "chown 70:70 server.key server.crt && chmod 600 server.key")
        sh("docker", "run", "--rm", "-v", f"{vol(tmp)}:/cfg", "netsec-ns09:2", "sh", "-c", cmds)
        pg("db4", "-c", "ssl=on", "-c", "ssl_cert_file=/cfg/server.crt", "-c", "ssl_key_file=/cfg/server.key", mounts=(f"{vol(tmp)}:/cfg",))
        ready("db4")
        out["tls_plain"] = app("jdbc:postgresql://db4:5432/postgres?sslmode=disable", 1)
        out["tls_require"] = app("jdbc:postgresql://db4:5432/postgres?sslmode=require", 1)
        out["tls_verify_noca"] = app("jdbc:postgresql://db4:5432/postgres?sslmode=verify-full", 1)
        out["tls_verify_ca"] = app("jdbc:postgresql://db4:5432/postgres?sslmode=verify-full&sslrootcert=/lab/tmp/ca.pem", 1)
        # 5. Redis
        sh("docker", "run", "-d", "--name", f"{P}-r1", "--network", NET, "--network-alias", "r1", REDIS)
        sh("docker", "run", "-d", "--name", f"{P}-r2", "--network", NET, "--network-alias", "r2", REDIS, "redis-server", "--requirepass", "Redis#2026")
        time.sleep(2)
        rc = lambda *a: sh("docker", "run", "--rm", "--network", NET, REDIS, "redis-cli", *a, check=False)
        out["redis_default_ping"] = rc("-h", "r1", "PING")
        out["redis_default_cfg"] = rc("-h", "r1", "CONFIG", "GET", "protected-mode").replace("\n", " ")
        out["redis_pw_noauth"] = rc("-h", "r2", "PING")
        out["redis_pw_auth"] = rc("-h", "r2", "-a", "Redis#2026", "--no-auth-warning", "PING")
    finally:
        cleanup()
        shutil.rmtree(tmp, ignore_errors=True)
    assert out["race_fast_fail"].startswith("FAIL") and out["race_wait"].startswith("OK") and out["after_healthy"].startswith("OK")
    assert "pg_hba.conf" in out["hba_reject"] and out["tls_plain"].endswith(tuple("0123456789")) and "ssl=false" in out["tls_plain"]
    assert "ssl=true" in out["tls_require"] and out["tls_verify_noca"].startswith("FAIL") and "ssl=true" in out["tls_verify_ca"]
    assert out["redis_default_ping"] == "PONG" and "NOAUTH" in out["redis_pw_noauth"] and out["redis_pw_auth"] == "PONG"
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
