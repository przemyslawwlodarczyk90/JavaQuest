"""Lab 10/09: Security Groups i NACL — symulacja na prawdziwym jądrze (ns10_09_sgnacl_lab.sh) + ewaluator reguł
w stylu AWS generujący rekordy VPC Flow Logs (format v2), sprawdzany względem wyników jądra.

Warianty: A NACL db wychodzący tylko port 5432 (odpowiedzi na porty efemeryczne odrzucone), B poprawka 1024–65535,
C reguła 90 deny przed 100 allow (pierwsza pasująca wygrywa), D SG bazy bez reguły dla app, E wszystko poprawne.
Uruchom: python -I ns10_09_sgnacl_lab.py [--json]   (wymaga Dockera)
"""
import base64
import ipaddress
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import run_scenario  # noqa: E402

APP, DB, APPNET, DBNET = "10.0.11.10", "10.0.21.10", "10.0.11.0/24", "10.0.21.0/24"


def nacl_eval(rules, pkt):
    """rules: lista (nr, akcja, cidr, (port_od, port_do)) — sprawdzane rosnąco po numerze, pierwsza pasująca; domyślnie DENY."""
    for nr, act, cidr, (lo, hi) in sorted(rules):
        if ipaddress.ip_address(pkt["peer"]) in ipaddress.ip_network(cidr) and lo <= pkt["port"] <= hi:
            return act, nr
    return "DENY", "*"


def sg_allows_in(rules, src, port):
    return any(ipaddress.ip_address(src) in ipaddress.ip_network(c) and lo <= port <= hi for c, (lo, hi) in rules)


def flow(eni, src, dst, sport, dport, action, pkts=3, byt=180):
    return f"2 123456789012 {eni} {src} {dst} {sport} {dport} 6 {pkts} {byt} 1764324000 1764324060 {action} OK"


VARIANTS = {
    "A": dict(db_out=[(100, "ALLOW", APPNET, (5432, 5432))], sg_db=[(APP + "/32", (5432, 5432))]),
    "B": dict(db_out=[(100, "ALLOW", APPNET, (1024, 65535))], sg_db=[(APP + "/32", (5432, 5432))]),
    "C": dict(db_out=[(90, "DENY", APPNET, (0, 65535)), (100, "ALLOW", APPNET, (1024, 65535))], sg_db=[(APP + "/32", (5432, 5432))]),
    "D": dict(db_out=[(100, "ALLOW", APPNET, (1024, 65535))], sg_db=[("10.0.99.10/32", (5432, 5432))]),
    "E": dict(db_out=[(100, "ALLOW", APPNET, (1024, 65535))], sg_db=[(APP + "/32", (5432, 5432))]),
}
APP_OUT = [(100, "ALLOW", DBNET, (5432, 5432))]
DB_IN = [(100, "ALLOW", APPNET, (5432, 5432))]   # NACL db wchodzący (w symulatorze egzekwowany po stronie app_out)


def evaluate(v, eph):
    cfg = VARIANTS[v]
    steps, logs = [], []
    a1 = nacl_eval(APP_OUT, dict(peer=DB, port=5432)); steps.append(("NACL app out", *a1))
    a2 = nacl_eval(DB_IN, dict(peer=APP, port=5432)); steps.append(("NACL db in", *a2))
    sg = sg_allows_in(cfg["sg_db"], APP, 5432); steps.append(("SG db in", "ALLOW" if sg else "DENY", "sg-db"))
    if not sg:
        logs.append(flow("eni-db", APP, DB, eph, 5432, "REJECT"))
        return "FAIL", steps, logs
    logs.append(flow("eni-db", APP, DB, eph, 5432, "ACCEPT"))
    steps.append(("SG db out (odpowiedź)", "ALLOW", "stanowe"))
    r = nacl_eval(cfg["db_out"], dict(peer=APP, port=eph)); steps.append(("NACL db out (odpowiedź)", *r))
    if r[0] != "ALLOW":
        logs.append(flow("eni-db", DB, APP, 5432, eph, "REJECT"))
        return "FAIL", steps, logs
    logs.append(flow("eni-db", DB, APP, 5432, eph, "ACCEPT"))
    return "OK", steps, logs


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raw = run_scenario("ns10_09_sgnacl_lab.sh", timeout=300)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace").strip() for k, v in raw.items()}
    lo, hi = map(int, r["ports"].split())
    out = dict(ports=[lo, hi], kernel={}, model={}, counters={})
    for v in "ABCDE":
        k = r[f"{v}_probe"].split()
        out["kernel"][v] = dict(result=k[0], detail=" ".join(k[1:-1]), ms=int(k[-1]))
        eph = int(k[2]) if k[0] == "OK" else 50000
        res, steps, logs = evaluate(v, eph)
        out["model"][v] = dict(result=res, steps=steps, flowlogs=logs)
        if f"{v}_counters" in r:
            out["counters"][v] = [re.sub(r"\s+", " ", l.strip()) for l in r[f"{v}_counters"].splitlines()]
        assert res == k[0], (v, res, k)
    out["sg_db_counters"] = [re.sub(r"\s+", " ", l.strip()) for l in r["sg_db"].splitlines()]
    assert out["kernel"]["A"]["result"] == "FAIL" and out["kernel"]["B"]["result"] == "OK" and out["kernel"]["C"]["result"] == "FAIL"
    assert out["kernel"]["D"]["result"] == "FAIL" and out["kernel"]["E"]["result"] == "OK" and lo == 32768
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
