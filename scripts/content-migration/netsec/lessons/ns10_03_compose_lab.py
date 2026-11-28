"""Lab 10/03: sieci w Compose i odkrywanie usług — prawdziwy docker compose (ns10_03_compose_lab/compose.yaml).

Usługi proxy, api, db (PostgreSQL 18), backup; sieci frontend, backend (internal), dbonly (internal).
Test macierzy łączności (TCP do 8080 i 5432, sondą SSLRequest dla bazy), DNS nazw usług i aliasów,
wyjście „na świat” (brama hosta Dockera) z sieci zwykłej i internal, docker network inspect.
Uruchom: python -I ns10_03_compose_lab.py [--json]   (Docker z Compose v2; obrazy netsec-ns09:2, postgres:18-alpine)
"""
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ns09_docker import ensure_image  # noqa: E402

DIR = os.path.join(HERE, "ns10_03_compose_lab")
DC = ["docker", "compose", "-f", os.path.join(DIR, "compose.yaml")]
PROBE = ("import socket,sys\ntry:\n s=socket.create_connection((sys.argv[1],int(sys.argv[2])),2)\n"
         " if sys.argv[2]=='5432':\n  s.sendall(bytes.fromhex('0000000804d2162f')); print('OK postgres:'+s.recv(1).decode())\n"
         " else:\n  s.sendall(b'HEAD / HTTP/1.0\\r\\n\\r\\n'); print('OK '+s.recv(12).decode().strip())\n"
         "except Exception as e:\n print('FAIL '+type(e).__name__)")


def sh(*a, check=True, timeout=180):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:12]) + "\n" + o[-1500:])
    return o.strip()


def ex(svc, *cmd):
    return sh(*DC, "exec", "-T", svc, *cmd, check=False)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_image()
    sh(*DC, "down", "-v", check=False)
    out = {}
    try:
        sh(*DC, "up", "-d", timeout=300)
        for _ in range(60):
            if "accepting" in ex("db", "pg_isready", "-h", "127.0.0.1"):
                break
            time.sleep(1)
        time.sleep(1)
        matrix = {}
        for src in ("proxy", "api", "backup"):
            for dst, port in (("api", 8080), ("db", 5432), ("postgres", 5432)):
                if src == dst:
                    continue
                matrix[f"{src}->{dst}:{port}"] = ex(src, "python3", "-c", PROBE, dst, str(port)).splitlines()[-1]
        out["matrix"] = matrix
        out["dns"] = {f"{s}:{n}": (ex(s, "sh", "-c", f"getent hosts {n} | awk '{{print $1}}' | head -1") or "brak") for s, n in
                      (("proxy", "api"), ("proxy", "api.internal"), ("proxy", "db"), ("api", "db"), ("api", "postgres"), ("backup", "db"), ("backup", "api"))}
        out["api_addrs"] = ex("api", "sh", "-c", "ip -4 -o addr | awk '{print $2\" \"$4}' | grep -v '^lo'").splitlines()
        gw = "192.168.65.1"
        out["egress"] = {s: ex(s, "sh", "-c", f"ping -c1 -W1 {gw} >/dev/null 2>&1 && echo OK || echo FAIL") for s in ("proxy", "api", "backup")}
        out["db_routes"] = ex("db", "sh", "-c", "ip route 2>/dev/null || cat /proc/net/route").splitlines()
        nets = {}
        for n in ("frontend", "backend", "dbonly"):
            i = json.loads(sh("docker", "network", "inspect", f"ns1003_{n}"))[0]
            nets[n] = dict(internal=i["Internal"], subnet=i["IPAM"]["Config"][0]["Subnet"], members=sorted(v["Name"].replace("ns1003-", "").rsplit("-", 1)[0] for v in i["Containers"].values()),
                           labels={k: v for k, v in i["Labels"].items() if k.startswith("com.docker.compose.network")})
        out["networks"] = nets
        out["resolv"] = ex("api", "grep", "nameserver", "/etc/resolv.conf")
    finally:
        sh(*DC, "down", "-v", check=False)
    m = out["matrix"]
    assert m["proxy->api:8080"].startswith("OK") and m["proxy->db:5432"].startswith("FAIL") and m["proxy->postgres:5432"].startswith("FAIL")
    assert m["api->db:5432"].startswith("OK postgres") and m["api->postgres:5432"].startswith("OK postgres")
    assert m["backup->db:5432"].startswith("OK postgres") and m["backup->api:8080"].startswith("FAIL")
    assert out["dns"]["proxy:db"] == "brak" and out["dns"]["proxy:api.internal"] != "brak" and out["dns"]["backup:api"] == "brak"
    assert out["egress"] == {"proxy": "OK", "api": "OK", "backup": "FAIL"} and out["networks"]["dbonly"]["internal"] and out["networks"]["backend"]["internal"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
