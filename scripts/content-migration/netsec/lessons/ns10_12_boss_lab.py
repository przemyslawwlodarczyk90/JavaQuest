"""Lab 10/12 (Boss): AWS VPC Incident — ALB → EC2 działa, EC2 → RDS i EC2 → Internet nie.

Symulator na prawdziwym jądrze (ns10_12_boss_lab.sh) z czterema nałożonymi błędami: trasa podsieci app do IGW,
NAT Gateway w podsieci prywatnej, SG bazy z błędnym źródłem, NACL bazy bez portów efemerycznych. Po każdej naprawie:
macierz łączności i dowód. Analizator ścieżek (jak Reachability Analyzer) ocenia model konfiguracji każdego etapu
i wskazuje pierwszy blokujący komponent; jego werdykt jest porównywany z wynikiem jądra.
Uruchom: python -I ns10_12_boss_lab.py [--json]   (wymaga Dockera)
"""
import base64
import ipaddress
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import run_scenario  # noqa: E402

SUBNETS = {"public": "10.0.1.0/24", "app": "10.0.11.0/24", "db": "10.0.21.0/24"}
BASE = dict(routes={"public": "igw", "app": "igw", "db": None}, nat_ip="10.0.11.20", eips={"10.0.1.10"},
            sg_db_src="10.0.99.0/24", nacl_db_out=(5432, 5432))
STAGES = [
    ("0 stan zastany", {}),
    ("1 trasa app → NAT (NAT w podsieci app)", dict(routes={"public": "igw", "app": "nat", "db": None})),
    ("2 NAT w podsieci publicznej z EIP", dict(routes={"public": "igw", "app": "nat", "db": None}, nat_ip="10.0.1.20", eips={"10.0.1.10", "10.0.1.20"})),
    ("3 SG bazy: 5432 z sg-app", dict(routes={"public": "igw", "app": "nat", "db": None}, nat_ip="10.0.1.20", eips={"10.0.1.10", "10.0.1.20"}, sg_db_src="10.0.11.0/24")),
    ("4 NACL bazy: egress 1024–65535", dict(routes={"public": "igw", "app": "nat", "db": None}, nat_ip="10.0.1.20", eips={"10.0.1.10", "10.0.1.20"},
                                            sg_db_src="10.0.11.0/24", nacl_db_out=(1024, 65535))),
]


def subnet_of(ip):
    return next(n for n, c in SUBNETS.items() if ipaddress.ip_address(ip) in ipaddress.ip_network(c))


def analyze(cfg, eph=40000):
    c = dict(BASE, **cfg)
    res = {}
    # EC2 (10.0.11.10) → Internet
    hops = ["ec2 (app)", f"rt-app: 0.0.0.0/0 → {c['routes']['app']}"]
    if c["routes"]["app"] == "igw":
        res["net"] = ("FAIL", "IGW: instancja 10.0.11.10 nie ma publicznego IP/EIP", hops)
    elif c["routes"]["app"] == "nat":
        ns = subnet_of(c["nat_ip"])
        hops.append(f"NAT {c['nat_ip']} w podsieci {ns}")
        if c["routes"][ns] != "igw":
            res["net"] = ("FAIL", f"NAT w podsieci {ns}: jej tablica nie ma trasy do IGW (pętla przez NAT)", hops)
        elif c["nat_ip"] not in c["eips"]:
            res["net"] = ("FAIL", "NAT bez EIP", hops)
        else:
            res["net"] = ("OK", "IGW: EIP NAT", hops + ["IGW (EIP NAT)", "Internet"])
    else:
        res["net"] = ("FAIL", "brak trasy domyślnej", hops)
    # EC2 → RDS:5432 (trasa local), NACL db in, SG db, NACL db out (odpowiedź)
    hops = ["ec2 (app)", "trasa local", "NACL db in 100 allow 5432 z app"]
    if not ipaddress.ip_address("10.0.11.10") in ipaddress.ip_network(c["sg_db_src"]):
        res["db"] = ("FAIL", f"SG bazy: 5432 tylko z {c['sg_db_src']}", hops + ["SG db: brak reguły"])
    elif not (c["nacl_db_out"][0] <= eph <= c["nacl_db_out"][1]):
        res["db"] = ("FAIL", f"NACL db out: odpowiedź na port efemeryczny {eph} poza {c['nacl_db_out'][0]}–{c['nacl_db_out'][1]}", hops + ["SG db OK", "NACL db out: * deny"])
    else:
        res["db"] = ("OK", "odpowiedź przepuszczona", hops + ["SG db OK", "NACL db out 1024–65535"])
    res["alb"] = ("OK", "IGW → ALB (EIP) → ec2:8080", ["Internet", "IGW", "alb", "ec2"])
    return res


def parse_matrix(s):
    return {k: ("OK" if v.strip().startswith("OK") else "FAIL", v.strip()) for k, v in (p.split(":", 1) for p in s.split(" | "))}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raw = run_scenario("ns10_12_boss_lab.sh", timeout=300)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace").strip() for k, v in raw.items()}
    out = dict(stages=[], evidence={k: [re.sub(r"\s+", " ", l.strip()) for l in r[k].splitlines() if l.strip()] for k in ("e1", "e2", "e3", "e4")},
               final_routes=r["final_routes"].splitlines(), db_isolated=r["db_isolated"])
    for i, (name, cfg) in enumerate(STAGES):
        kern = parse_matrix(r[f"m{i}"])
        model = analyze(cfg)
        for path in ("alb", "db", "net"):
            assert kern[path][0] == model[path][0], (name, path, kern[path], model[path])
        out["stages"].append(dict(name=name, kernel={p: kern[p][1] for p in kern}, model={p: dict(verdict=model[p][0], reason=model[p][1], hops=model[p][2]) for p in model}))
    assert out["stages"][-1]["model"]["db"]["verdict"] == "OK" and out["stages"][0]["model"]["net"]["verdict"] == "FAIL"
    assert out["db_isolated"].startswith("FAIL")
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for s in out["stages"]:
        print(s["name"], "|", " | ".join(f"{p}: {s['kernel'][p][:40]}" for p in ("alb", "db", "net")))
        for p in ("db", "net"):
            print("   model", p, s["model"][p]["verdict"], "—", s["model"][p]["reason"])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
