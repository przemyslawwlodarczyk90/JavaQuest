"""Lab 12/10 (Performance Lab): ten sam serwis Spring Boot 3.4 na wątkach platformowych (Tomcat max 50) i wirtualnych
(spring.threads.virtual.enabled=true) pod obciążeniem I/O; wpływ puli JDBC (Hikari 10) i pracy CPU.

1. /io (partner: serwer JDK na wątkach wirtualnych, 1 s): 400 żądań, 400 równolegle — przepustowość i opóźnienia.
2. /db (pg_sleep 0,2 s przez pulę 10): 200 żądań, 200 równolegle — pula ogranicza oba warianty.
3. /cpu (50 ms obliczeń, kontener 2 CPU): 80 żądań — wątki wirtualne nie przyspieszają CPU.
4. Pinning: 100 wątków wirtualnych śpiących w synchronized przy 4 nośnikach — JDK 21 vs JDK 25 (JEP 491), z jdk.tracePinnedThreads.
Uruchom: python -I ns12_10_vthreads_lab.py [--json]
"""
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.join(HERE, "ns12_vthreads")
LAB = os.path.join(HERE, "ns12_10_vthreads_lab").replace("\\", "/")
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")
NET = "ns1210"
NAMES = ["ns1210-pt", "ns1210-vt", "ns1210-db", "ns1210-wm", "ns1210-cli"]


def sh(*a, timeout=600):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout, env=ENV)
    return r.stdout.decode("utf-8", "replace").strip() + ("\n" + r.stderr.decode("utf-8", "replace").strip() if "--both" in a else "")


def cli(cmd, timeout=300):
    return sh("docker", "exec", "ns1210-cli", "sh", "-c", cmd, timeout=timeout)


def load(host, path, n, par):
    o = sh("docker", "run", "--rm", "--network", NET, "-v", f"{LAB}:/lab:ro", "eclipse-temurin:25-jdk-alpine", "java", "/lab/LoadGen.java", f"http://{host}:8080{path}", str(n), str(par))
    return json.loads([l for l in o.splitlines() if l.startswith("{")][-1])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if not os.path.exists(os.path.join(PRJ, "target", "vthreads.jar")):
        mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
        subprocess.run([mvnw, "-q", "-f", os.path.join(PRJ, "pom.xml"), "package", "-DskipTests"], check=True, capture_output=True, timeout=900,
                       env=dict(os.environ, JAVA_HOME=os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")))
    for n in NAMES:
        sh("docker", "rm", "-f", n)
    sh("docker", "network", "rm", NET); sh("docker", "network", "create", NET)
    out = {}
    try:
        sh("docker", "run", "-d", "--name", "ns1210-wm", "--network", NET, "--network-alias", "wm", "-v", f"{LAB}:/lab:ro", "eclipse-temurin:25-jdk-alpine", "java", "/lab/Partner.java")
        sh("docker", "run", "-d", "--name", "ns1210-db", "--network", NET, "--network-alias", "db", "-e", "POSTGRES_USER=lab", "-e", "POSTGRES_PASSWORD=lab", "-e", "POSTGRES_DB=lab", "postgres:18-alpine")
        sh("docker", "run", "-d", "--name", "ns1210-cli", "--network", NET, "netsec-ns09:2", "sleep", "1500")
        t = os.path.join(PRJ, "target").replace("\\", "/")
        for name, vt in (("ns1210-pt", "false"), ("ns1210-vt", "true")):
            sh("docker", "run", "-d", "--name", name, "--network", NET, "--network-alias", name[-2:], "--cpus", "2", "-v", f"{t}:/t:ro",
               "-e", f"SPRING_THREADS_VIRTUAL_ENABLED={vt}", "eclipse-temurin:21-jre", "java", "-jar", "/t/vthreads.jar")
        for _ in range(120):
            ok = all('"UP"' in cli(f"curl -s -m 2 http://{h}:8080/actuator/health") for h in ("pt", "vt"))
            if ok and cli("curl -s -m 2 http://wm:8080/health") == "UP":
                break
            time.sleep(2)
        out["thread"] = {h: json.loads(cli(f"curl -s http://{h}:8080/thread")) for h in ("pt", "vt")}
        for h in ("pt", "vt"):          # rozgrzewka
            load(h, "/io", 200, 100); load(h, "/db", 40, 20); load(h, "/cpu", 80, 80)  # bez pełnej rozgrzewki JIT wynik /cpu jest przypadkowy
        for h in ("pt", "vt"):
            out[f"io_{h}"] = load(h, "/io", 400, 400)
            out[f"db_{h}"] = load(h, "/db", 200, 200)
            out[f"cpu_{h}"] = load(h, "/cpu", 80, 80)
        # pinning: JDK 21 vs JDK 25
        for img, key in (("eclipse-temurin:21-jdk-alpine", "jdk21"), ("eclipse-temurin:25-jdk-alpine", "jdk25")):
            r = subprocess.run(["docker", "run", "--rm", "--cpus", "4", "-v", f"{LAB}:/lab:ro", img, "java", "-Djdk.virtualThreadScheduler.parallelism=4",
                                "-Djdk.tracePinnedThreads=short", "/lab/Pinning.java"], capture_output=True, timeout=300, env=ENV)
            o = r.stdout.decode("utf-8", "replace")
            res = {l.split()[1]: int(l.split()[2]) for l in o.splitlines() if l.startswith("RESULT")}
            res["version"] = next((l.split()[1] for l in o.splitlines() if l.startswith("VERSION")), "")
            res["trace"] = next((l.strip() for l in o.splitlines() if "reason:" in l or "<== monitors" in l), "")
            out[f"pin_{key}"] = res
    finally:
        for n in NAMES:
            sh("docker", "rm", "-f", n)
        sh("docker", "network", "rm", NET)
    assert out["thread"]["vt"]["virtual"] is True and out["thread"]["pt"]["virtual"] is False
    assert out["io_vt"]["total_ms"] * 2 < out["io_pt"]["total_ms"] and out["io_pt"]["errors"] == 0 and out["io_vt"]["errors"] == 0
    assert abs(out["db_vt"]["total_ms"] - out["db_pt"]["total_ms"]) < 0.4 * out["db_pt"]["total_ms"]
    assert out["cpu_vt"]["rps"] < 60 and out["cpu_pt"]["rps"] < 60
    assert out["pin_jdk21"]["synchronized"] > 4 * out["pin_jdk25"]["synchronized"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
