"""Boss Lab 14/13: dyżur operacyjny — scenariusz ns14_13_boss_scenario.sh (Docker, debian:12, --privileged).

Oddział z parą bram VRRP (keepalived), łączem WAN 20 Mb/s do centrali i monitoringiem (Prometheus, blackbox, Alertmanager →
webhook). Trzy incydenty: INC1 awaria łącza WAN r1 przy VRRP bez grupy synchronizacji (czarna dziura), INC2 przeciążenie
WAN kopią zapasową przy kolejce FIFO (bufferbloat), INC3 błędna zmiana ACL na routerze centrali. Dla każdego: czas
wstrzyknięcia, alertu, rozpoczęcia naprawy i rozwiązania (MTTD, MTTR), dowody diagnostyczne, zmiana, weryfikacja.
Lab usuwa obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_13_boss_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "debian:12"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns14_13_boss_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "bash", "-s"], input=body, capture_output=True, timeout=2400)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "DONE" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-3000:] + r.stderr.decode(errors="replace")[-2000:])
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    if os.environ.get("DEBUG"):
        for k, v in S.items():
            print("==", k); print(v[:1500])
    t0 = float(S["T0"])
    hook = [json.loads(l) for l in S["HOOK"].splitlines() if l.strip()]
    for h in hook:
        h["t"] = round(h["t"] - t0, 1)
    inc = {}
    for i in (1, 2, 3):
        a, b, c, d = (float(x) for x in S[f"INC{i}_TIMES"].split())
        inc[i] = dict(inject=round(a - t0, 1), alert=round(b - t0, 1), fix=round(c - t0, 1), resolved=round(d - t0, 1),
                      mttd=round(b - a, 1), mttr=round(d - a, 1), repair=round(d - c, 1),
                      diag=S[f"INC{i}_DIAG"].strip(), change=S[f"INC{i}_CHANGE"].strip(), after=S[f"INC{i}_AFTER"].strip())
    inc[1]["restore"] = S["INC1_RESTORE"].strip()
    inc[2]["first_try"] = S["INC2_FIRSTTRY"].strip()
    inc[2]["fix2"] = round(float(S["INC2_FIX2"]) - t0, 1)
    series = lambda k: [(round(float(t) - t0, 1), round(float(v) * 1000, 1)) for t, v in json.loads(S[k])["data"]["result"][0]["values"]] if S.get(k) and json.loads(S[k])["data"]["result"] else []
    res = dict(base=S["BASE"].strip(), incidents=inc, hook=hook, rtt2=series("PROM_RTT"), rtt2_avg=series("PROM_RULE"))
    assert "http=200" in inc[1]["after"] and "tcp8443=200" in inc[3]["after"] and "tak)" in inc[2]["after"]
    assert any(h["alert"] == "LatencyHigh" and h["status"] == "resolved" for h in hook)
    assert all(0 < inc[i]["mttd"] < 60 for i in inc)
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for i, x in inc.items():
        print(i, {k: v for k, v in x.items() if k not in ("diag", "change")})
    for h in hook:
        print(h)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
