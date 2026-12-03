"""Build Lab 14/02: monitoring dostępności i wydajności — scenariusz ns14_02_mon_scenario.sh (Docker, debian:12, --privileged).

Prometheus 2.42 + blackbox_exporter (ICMP, HTTP, TCP) + snmp_exporter (SNMPv3 authPriv, ifHCOutOctets) + Alertmanager
z odbiornikiem webhook. Fazy: A baseline, B transfer 60 MB przez łącze 25 Mb/s (LinkSaturated), C netem 20% strat
i +40 ms (PacketLossHigh), D awaria procesu HTTP (ServiceDown, inhibicja ostrzeżeń), E powrót. Driver liczy dostępność
per faza i całości, czasy wykrycia (od zdarzenia do pending/firing/webhooka) oraz budżet błędów SLO.
Lab usuwa obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_02_mon_lab.py [--json] [--keep-image]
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
    body = open(os.path.join(HERE, "ns14_02_mon_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "sh", "-s"], input=body, capture_output=True, timeout=1200)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "HOOK" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-2000:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    T = [int(x) for x in S["PHASES"].split()]
    t0 = T[0]
    val = lambda k: float(json.loads(S[k])["data"]["result"][0]["value"][1])
    phases = {}
    for p in "ABCDE":
        phases[p] = {j: dict(succ=round(val(f"Q_{p}_{j}_succ"), 3), dur_ms=round(1000 * val(f"Q_{p}_{j}_dur"), 1)) for j in ("icmp", "http", "tcp")}
        phases[p]["util10_mbps"] = round(val(f"Q_{p}_util") / 1e6, 2)
        phases[p]["util30_mbps"] = round(val(f"Q_{p}_util30") / 1e6, 2)
    def segs(key, state):
        r = {}
        for m in json.loads(S[key])["data"]["result"]:
            ts = [int(v[0]) - t0 for v in m["values"]]
            runs, start, prev = [], ts[0], ts[0]
            for t in ts[1:]:
                if t - prev > 2:
                    runs.append([start, prev]); start = t
                prev = t
            runs.append([start, prev])
            r[m["metric"]["alertname"]] = runs
        return r
    firing, pending = segs("R_ALERTS", "firing"), segs("R_PENDING", "pending")
    hook = [json.loads(l) for l in S["HOOK"].splitlines() if l.strip()]
    for h in hook:
        h["t"] = round(h["t"] - t0, 1)
    loss = [float(v[1]) for v in json.loads(S["R_LOSS"])["data"]["result"][0]["values"]]
    ev = dict(download=T[1] - t0, loss_on=T[2] - t0, loss_off=T[3] - t0, kill=T[4] - t0, restart=T[5] - t0, end=T[6] - t0)
    hf = lambda a, st: next((h["t"] for h in hook if h["alert"] == a and h["status"] == st), None)
    size, dl_s = S["DOWNLOAD"].split()
    res = dict(
        versions=S["VERSIONS"].strip(), snmp_scrape=S["SNMP_SCRAPE"].strip(), bb_icmp=S["BB_ICMP"].strip(), bb_http=S["BB_HTTP"].strip(),
        events=ev, phases=phases, firing=firing, pending=pending, hook=hook,
        loss_max=round(max(loss), 3),
        download=dict(bytes=int(size), seconds=round(float(dl_s), 2), mbps=round(int(size) * 8 / float(dl_s) / 1e6, 1)),
        avail=dict(http=round(val("Q_ALL_http"), 4), icmp=round(val("Q_ALL_icmp"), 4), http_samples=int(val("Q_COUNT_http"))),
        detect=dict(down_firing=hf("ServiceDown", "firing") - ev["kill"], down_resolved=hf("ServiceDown", "resolved") - ev["restart"],
                    loss_firing=(firing.get("PacketLossHigh") or [[None]])[0][0], sat_firing=(firing.get("LinkSaturated") or [[None]])[0][0],
                    loss_hook=hf("PacketLossHigh", "firing"), sat_hook=hf("LinkSaturated", "firing")),
    )
    assert phases["D"]["http"]["succ"] < 0.15 and phases["D"]["tcp"]["succ"] == 0 and phases["D"]["icmp"]["succ"] == 1 and phases["A"]["http"]["succ"] == 1
    assert hf("ServiceDown", "firing") and hf("ServiceDown", "resolved") and "PacketLossHigh" in firing and "LinkSaturated" in firing
    assert 0 < phases["C"]["icmp"]["succ"] < 1 and phases["B"]["util30_mbps"] > 20
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for k in ("events", "phases", "firing", "pending", "hook", "loss_max", "download", "avail", "detect"):
        print(k, json.dumps(res[k], ensure_ascii=False))
    print("RESULT: OK")

if __name__ == "__main__":
    main()
