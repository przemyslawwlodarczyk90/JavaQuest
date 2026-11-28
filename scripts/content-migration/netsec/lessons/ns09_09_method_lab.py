"""Lab 09/09: metodyka diagnozy DNS → TCP → TLS → HTTP → aplikacja → baza (kontener netsec-ns09:2).

Scenariusz ns09_09_method_lab.sh buduje środowisko z dziewięcioma celami (zdrowy, NXDOMAIN, port zamknięty, DROP,
certyfikat dla innej nazwy, wolna odpowiedź, 500 z błędem bazy, 503 z Retry-After, zawieszona odpowiedź) i uruchamia
sondę warstwową ns09_09_probe.py, która zatrzymuje się na pierwszej niedziałającej warstwie i podaje dowód.
Uruchom: python -I ns09_09_method_lab.py [--json]   (wymaga Dockera)
"""
import base64
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ns09_docker import run_scenario  # noqa: E402

NAMES = ["zdrowy", "nxdomain", "refused", "drop", "tls-nazwa", "wolny", "baza", "konserwacja", "zawieszony"]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raw = run_scenario("ns09_09_method_lab.sh", timeout=240, files={"ns09_09_probe.py": os.path.join(HERE, "ns09_09_probe.py")})
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace") for k, v in raw.items()}
    reps = [json.loads(l) for l in r["probe"].splitlines() if l.startswith("{")]
    out = {}
    for n, rep in zip(NAMES, reps):
        out[n] = dict(url=rep["url"], failed=rep.get("failed"), layers=[(x["layer"], x["ok"], x["ms"], x["evidence"]) for x in rep["layers"]])
    exp = {"zdrowy": None, "nxdomain": "DNS", "refused": "TCP", "drop": "TCP", "tls-nazwa": "TLS", "wolny": "APP", "baza": "APP", "konserwacja": "APP", "zawieszony": "HTTP"}
    assert {k: v["failed"] for k, v in out.items()} == exp, {k: v["failed"] for k, v in out.items()}
    assert out["drop"]["layers"][-1][2] > 1900 and out["refused"]["layers"][-1][2] < 500 and "Hostname mismatch" in out["tls-nazwa"]["layers"][-1][3]
    assert "PSQLException" in out["baza"]["layers"][-1][3] and "Retry-After 120" in out["konserwacja"]["layers"][-1][3]
    assert "NXDOMAIN" in r["dig_missing"] and "rc=1" in r["db_check"]
    res = dict(targets=out, dig_missing=r["dig_missing"].strip(), db_check=r["db_check"].strip())
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for n, v in out.items():
        print(f"{n:12} {v['failed'] or 'OK':5} " + " | ".join(f"{l}:{'ok' if ok else 'FAIL'} {ms}ms" for l, ok, ms, _ in v["layers"]) + "  → " + v["layers"][-1][3][:90])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
