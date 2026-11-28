"""Lab 12/04: Netty 4.1 — serwer HTTP (boss 1, workers 2) i generator obciążenia (JDK HttpClient, 16 połączeń × 25 żądań /fast).
Warianty: tylko /fast; /fast + 4 klientów wołających /block (Thread.sleep w event loop); /fast + 4 klientów /offload
(sleep w puli wątków wirtualnych, zapis przez ctx.writeAndFlush). Na końcu 200 ByteBuf bez release() i ResourceLeakDetector PARANOID.
Budowa: mvnw -f ns12_netty/pom.xml package (zależności Netty z Maven Central). Uruchom: python -I ns12_04_netty_lab.py [--json]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.join(HERE, "ns12_netty")


def build():
    if os.path.exists(os.path.join(PRJ, "target", "classes", "lab", "NettyLab.class")):
        return
    mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
    subprocess.run([mvnw, "-q", "-f", os.path.join(PRJ, "pom.xml"), "package"], check=True, capture_output=True, timeout=900,
                   env=dict(os.environ, JAVA_HOME=os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    build()
    t = os.path.join(PRJ, "target").replace("\\", "/")
    r = subprocess.run(["docker", "run", "--rm", "--cpus", "2", "-v", f"{t}:/t:ro", "eclipse-temurin:25-jdk-alpine", "java", "-cp", "/t/classes:/t/lib/*", "lab.NettyLab"],
                       capture_output=True, timeout=300, env=dict(os.environ, MSYS_NO_PATHCONV="1"))
    so, se = r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")
    out = json.loads([l for l in so.splitlines() if l.startswith("{")][-1])
    out["leak_reports"] = se.count("LEAK: ByteBuf.release() was not called")
    out["leak_line"] = next((l.strip() for l in se.splitlines() if "LEAK:" in l), "")
    b, k, o = out["baseline"], out["with_block"], out["with_offload"]
    assert k["p50_ms"] > 10 * b["p50_ms"] and k["p50_ms"] > 200 and o["p50_ms"] < 50 and out["leak_reports"] >= 1
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
