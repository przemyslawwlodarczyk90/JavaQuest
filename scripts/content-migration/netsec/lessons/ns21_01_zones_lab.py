"""Lab 21/01: strefy w Docker Compose i dowód braku niepożądanych ścieżek.

Sześć kontenerów alpine (outside, edge, app, db, jump, admin) w trzech wariantach: FLAT — jedna sieć; NAIVE — strefy
z jedną wspólną siecią zarządzania; ZONES — osobne sieci zarządzania i usługi przypięte do adresu swojej strefy.
Program sprawdza każdą parę źródło → cel:port prawdziwym połączeniem TCP i porównuje z listą dozwolonych przepływów.
Uruchom: python -I ns21_01_zones_lab.py [--json] [--keep-image]
"""
import json
import subprocess
import sys

IMG = "alpine:3"
PORT = {"edge": 443, "app": 8080, "db": 5432}                    # usługa biznesowa; każdy z hostów poza klientami ma też 22
HOSTS = ["outside", "edge", "app", "db", "jump", "admin"]
ALLOWED = {("outside", "edge", 443), ("edge", "app", 8080), ("app", "db", 5432), ("admin", "jump", 22),
           ("jump", "edge", 22), ("jump", "app", 22), ("jump", "db", 22)}
# sieć → członkowie; pierwsza sieć hosta z usługą to strefa, w której usługa ma słuchać
FLAT = {"lan": HOSTS}
NAIVE = {"public": ["outside", "edge"], "edge_app": ["edge", "app"], "app_db": ["app", "db"], "admin_net": ["admin", "jump"],
         "mgmt": ["jump", "edge", "app", "db"]}
ZONES = {**{k: v for k, v in NAIVE.items() if k != "mgmt"}, "mgmt_edge": ["jump", "edge"], "mgmt_app": ["jump", "app"], "mgmt_db": ["jump", "db"]}
SVC_NET = {"edge": "public", "app": "edge_app", "db": "app_db"}


def spec(nets, pinned):
    idx = {n: i for i, n in enumerate(nets)}
    ip = {(n, h): f"10.231.{idx[n]}.{10 + HOSTS.index(h)}" for n, m in nets.items() for h in m}
    y = ["services:"]
    for h in HOSTS:
        cmd = []
        if h in PORT:
            s = f"-s {ip[SVC_NET[h], h]} " if pinned else ""
            cmd.append(f"nc -lk {s}-p {PORT[h]} -e true &")
        if h in PORT or h == "jump":
            if pinned:
                cmd += [f"nc -lk -s {a} -p 22 -e true &" for (n, x), a in ip.items() if x == h and (n.startswith("mgmt") if h != "jump" else n == "admin_net")]
            else:
                cmd.append("nc -lk -p 22 -e true &")
        y += [f"  {h}:", f"    image: {IMG}", "    init: true", f"    command: [sh, -c, \"{' '.join(cmd)} sleep 600\"]", "    networks:"]
        y += [f"      {n}: {{ ipv4_address: {ip[n, h]} }}" for n, m in nets.items() if h in m]
    y.append("networks:")
    for n in nets:
        inner = "" if n in ("lan", "public") else "internal: true, "
        y.append(f"  {n}: {{ {inner}ipam: {{ config: [ {{ subnet: 10.231.{idx[n]}.0/24 }} ] }} }}")
    return "\n".join(y) + "\n", ip


def dc(yaml, *a):
    return subprocess.run(["docker", "compose", "-p", "ns2101lab", "-f", "-", *a], input=yaml.encode(), capture_output=True, timeout=300)


def run(nets, pinned):
    yaml, ip = spec(nets, pinned)
    try:
        r = dc(yaml, "up", "-d", "--wait")
        if r.returncode:
            raise SystemExit(r.stderr.decode("utf-8", "replace"))
        open_ = set()
        for s in HOSTS:
            tests = [(t, p, a) for (n, t), a in ip.items() if t != s for p in ({22, PORT.get(t, 22)} if t not in ("outside", "admin") else ())]
            script = "; ".join(f"(nc -z -w 1 {a} {p} 2>/dev/null && echo {t} {p}) &" .replace("; (", "(") for t, p, a in tests).replace("&;", "&") + " wait"
            o = subprocess.run(["docker", "exec", f"ns2101lab-{s}-1", "sh", "-c", script], capture_output=True, text=True).stdout
            open_ |= {(s, x.split()[0], int(x.split()[1])) for x in o.splitlines()}
    finally:
        dc(yaml, "down", "-t", "0", "--volumes")
    f = lambda x: sorted(f"{a}→{b}:{c}" for a, b, c in x)
    return {"open": f(open_), "unwanted": f(open_ - ALLOWED), "missing": f(ALLOWED - open_)}, yaml


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    out = {"pairs": len({(s, t, p) for s in HOSTS for t in (*PORT, "jump") if s != t for p in {22, PORT.get(t, 22)}}), "allowed": len(ALLOWED)}
    try:
        for name, nets, pinned in (("FLAT", FLAT, False), ("NAIVE", NAIVE, False), ("UNPINNED", ZONES, False), ("ZONES", ZONES, True)):
            out[name], yaml = run(nets, pinned)
        out["yaml"] = yaml
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    assert not any(out[k]["missing"] for k in ("FLAT", "NAIVE", "UNPINNED", "ZONES")), out
    assert out["ZONES"]["unwanted"] == [] and len(out["FLAT"]["unwanted"]) > len(out["NAIVE"]["unwanted"]) > len(out["UNPINNED"]["unwanted"]) > 0, out
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
