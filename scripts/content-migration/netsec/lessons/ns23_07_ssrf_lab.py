"""Lab 23/07: SSRF w Javie i kontrola ruchu wychodzącego — sieci Dockera z „internetem” (198.51.100.0/24, zakres
dokumentacyjny) i siecią wewnętrzną (10.0.7.0/24) z panelem administracyjnym i modelem metadanych chmury na
169.254.169.254. Aplikacja (JDK 25) jest w obu sieciach, jak typowy serwer aplikacji.
Etap 1: cztery wersje pobierania URL (SsrfLab.java) × 9 celów. Etap 2: kontrola sieciowa — reguła w kontenerze
aplikacji blokująca ruch do metadanych i sieci wewnętrznej poza wyjątkami, a potem ponownie wersja naiwna.
Uruchom: python -I ns23_07_ssrf_lab.py [--json] [--keep-image]   (ok. 1–2 min, sprząta po sobie)
"""
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns23_07_ssrf_lab").replace("\\", "/")
PY, JDK = "python:3.13-alpine", "eclipse-temurin:25-jdk-alpine"
PUB, INT = "ns2307pub", "ns2307int"


def dk(*a, t=600):
    r = subprocess.run(["docker", *a], capture_output=True, timeout=t)
    return r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def cleanup():
    dk("rm", "-f", "ns2307-svc", "ns2307-app")
    dk("network", "rm", PUB, INT)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = {i for i in (PY, JDK) if dk("images", "-q", i)[0]}
    cleanup()
    out = {}
    try:
        dk("network", "create", "--subnet", "198.51.100.0/24", PUB)
        dk("network", "create", "--subnet", "10.0.7.0/24", INT)
        o, e = dk("run", "-d", "--name", "ns2307-svc", "--cap-add", "NET_ADMIN", "--network", INT, "--ip", "10.0.7.20",
                  "-v", f"{LAB}:/lab:ro", PY, "sh", "-c", "ip addr add 169.254.169.254/32 dev eth0 && python3 -u /lab/services.py")
        assert o, e
        dk("network", "connect", "--ip", "198.51.100.10", PUB, "ns2307-svc")
        o, e = dk("run", "-d", "--name", "ns2307-app", "--cap-add", "NET_ADMIN", "--network", INT, "--ip", "10.0.7.10",
                  "--add-host", "partner.test:198.51.100.10", "--add-host", "intranet.partner.test:10.0.7.20",
                  "-v", f"{LAB}:/lab:ro", JDK, "sleep", "600")
        assert o, e
        dk("network", "connect", "--ip", "198.51.100.20", PUB, "ns2307-app")
        dk("exec", "ns2307-app", "ip", "route", "add", "169.254.169.254/32", "via", "10.0.7.20")
        time.sleep(3)
        run = lambda: json.loads(dk("exec", "ns2307-app", "java", "-Dstdout.encoding=UTF-8", "/lab/SsrfLab.java", t=300)[0].splitlines()[-1])
        out["aplikacja"] = run()
        # etap 2: kontrola ruchu wychodzącego (w produkcji: NetworkPolicy, security group, proxy wyjściowe, IMDSv2 hop limit 1)
        dk("exec", "ns2307-app", "sh", "-c", "apk add -q iptables >/dev/null 2>&1; "
           "iptables -A OUTPUT -d 169.254.169.254 -j REJECT && iptables -A OUTPUT -d 10.0.7.0/24 -p tcp --dport 8080 -j REJECT "
           "&& iptables -A OUTPUT -d 10.0.7.0/24 -p tcp --dport 80 -j REJECT")
        rules = dk("exec", "ns2307-app", "iptables", "-S", "OUTPUT")[0]
        out["egress_reguly"] = [l for l in rules.splitlines() if l.startswith("-A")]
        out["egress"] = [r for r in run() if r["tryb"] == "naiwna"]
        logs = subprocess.run(["docker", "logs", "ns2307-svc"], capture_output=True).stdout.decode("utf-8", "replace")
        out["log_uslug"] = [l for l in logs.splitlines() if l.startswith("ZADANIE")]
    finally:
        cleanup()
        if "--keep-image" not in sys.argv:
            for i in (PY, JDK):
                if i not in had:
                    dk("rmi", "-f", i)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
