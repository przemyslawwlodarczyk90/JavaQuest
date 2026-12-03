"""Lab 14/12: Wi-Fi (model skanu) i wydajność (iperf3 w Dockerze).

Część A (model, czysty Python): skan biura — AP, kanały 2,4/5 GHz, szerokości, RSSI, wykorzystanie kanału; wykrywa
nakładanie kanałów 2,4 GHz, wspólne bloki 80 MHz w 5 GHz, przyklejonego klienta, SNR → MCS → szybkość PHY (802.11ax,
80 MHz, 2 strumienie, GI 0,8 µs; progi SNR przybliżone).
Część B (Docker, debian:12, iperf3): łącze 50 Mb/s; TCP przy RTT 0/40/100 ms i stratach 0/0,1/1% z porównaniem do wzoru
Mathisa, ograniczenie okna 64 KB (BDP), wideo UDP 4 Mb/s pod obciążeniem przy FIFO i fq_codel (jitter, straty, RTT).
Lab usuwa obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_12_perf_lab.py [--json] [--keep-image]
"""
import base64
import json
import math
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "debian:12"

# ------------------------------------------------------------------ A. Wi-Fi
SCAN = [  # ssid, bssid, kanał, szerokość MHz, RSSI dBm (w sali konferencyjnej), wykorzystanie kanału %
    ("FIRMA", "AP1-2G", 1, 20, -71, 64), ("FIRMA", "AP1-5G", 36, 80, -74, 78),
    ("FIRMA", "AP2-2G", 6, 20, -66, 58), ("FIRMA", "AP2-5G", 44, 80, -63, 71),
    ("FIRMA", "AP3-2G", 11, 20, -58, 35), ("FIRMA", "AP3-5G", 149, 80, -55, 22),
    ("Kawiarnia", "N1-2G", 3, 40, -69, 70), ("DIRECT-Drukarka", "P1-2G", 6, 20, -60, 58),
    ("Biuro-obok", "N2-5G", 100, 80, -82, 15),
]
CLIENT = dict(name="laptop-sala-konf", bssid="AP1-5G", rssi=-74, noise=-92, retries_pct=18, roam_threshold=-75)
MCS = [(5, 72), (8, 144), (11, 216), (14, 288), (17, 432), (21, 576), (23, 648), (25, 720), (28, 864), (31, 960), (34, 1080), (37, 1201)]


def block80(ch):
    for lo in (36, 52, 100, 116, 132, 149):
        if lo <= ch <= lo + 12:
            return f"{lo}-{lo + 12}"
    return None


def span24(ch, width):
    lo = 2412 + 5 * (ch - 1) - 10
    return (lo, lo + width) if width == 20 else (lo, lo + 40)


def rate(snr):
    m = [i for i, (t, _) in enumerate(MCS) if snr >= t]
    return (m[-1], MCS[m[-1]][1]) if m else (None, 0)


def wifi():
    own24 = [s for s in SCAN if s[2] <= 14]
    over = []
    for i, a in enumerate(own24):
        for b in own24[i + 1:]:
            (a1, a2), (b1, b2) = span24(a[2], a[3]), span24(b[2], b[3])
            if a[2] != b[2] and min(a2, b2) - max(a1, b1) > 0:
                over.append((a[1], a[2], b[1], b[2]))
    cochan = [(a[1], b[1], a[2]) for i, a in enumerate(own24) for b in own24[i + 1:] if a[2] == b[2]]
    five = [s for s in SCAN if s[2] > 14]
    blocks = {}
    for s in five:
        blocks.setdefault(block80(s[2]), []).append(s[1])
    shared = {k: v for k, v in blocks.items() if len(v) > 1}
    snr_now = CLIENT["rssi"] - CLIENT["noise"]
    best = max((s for s in five if s[0] == "FIRMA"), key=lambda s: s[4])
    snr_best = best[4] - CLIENT["noise"]
    m_now, r_now = rate(snr_now); m_best, r_best = rate(snr_best)
    dfs = [s[1] for s in five if 52 <= s[2] <= 144]
    return dict(scan=SCAN, client=CLIENT, overlap24=over, cochannel24=cochan, shared80=shared, dfs=dfs,
                snr_now=snr_now, mcs_now=m_now, rate_now=r_now, best=best[1], best_rssi=best[4], snr_best=snr_best, mcs_best=m_best, rate_best=r_best,
                util=[(s[1], s[5]) for s in SCAN if s[0] == "FIRMA"])


# ------------------------------------------------------------------ B. wydajność
def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns14_12_perf_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "sh", "-s"], input=body, capture_output=True, timeout=1500)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "VERSION" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-3000:] + r.stderr.decode(errors="replace")[-2000:])
    return out


def mathis(mss, rtt_ms, loss_pct):
    if loss_pct == 0:
        return None
    return round(mss * 8 * 1.22 / (rtt_ms / 1000 * math.sqrt(loss_pct / 100)) / 1e6, 1)


def perf(S):
    rtt = lambda s: float(s.split("/")[1])
    res = dict(idle_rtt=rtt(S["IDLE_RTT"]), version=S["VERSION"].strip())
    b = S["T_BASE"].split(); res["base"] = dict(mbps=float(b[0]), retr=int(b[1]), mss=int(b[2]))
    rows = []
    for k in ("T_D20_L0", "T_D20_L0.1", "T_D20_L1", "T_D50_L0.1"):
        p = S[k].split()
        d = int(k.split("_")[1][1:]); l = float(k.split("_")[2][1:])
        r_ms = rtt(p[3]) if len(p) > 3 else 2 * d
        rows.append(dict(delay=d, rtt=round(r_ms, 1), loss=l, mbps=float(p[0]), retr=int(p[1]), mathis=mathis(int(p[2]), r_ms, l)))
    res["tcp"] = rows
    w = S["T_WIN64K"].split(); res["win64k"] = dict(mbps=float(w[0]), bdp_mbps=round(65536 * 8 / 0.040 / 1e6, 1))
    v = {}
    for q in ("fifo", "fq_codel", "idle"):
        p = S[f"V_{q}"].split()
        v[q] = dict(jitter=float(p[0]), loss=float(p[1]), rtt=rtt(p[2]) if len(p) > 2 else None)
    res["video"] = v
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    if os.environ.get("DEBUG"):
        print(json.dumps(S, ensure_ascii=False, indent=1))
    res = dict(wifi=wifi(), perf=perf(S))
    P, W = res["perf"], res["wifi"]
    assert W["mcs_best"] > W["mcs_now"] and W["shared80"] and W["overlap24"]
    t = {(r["delay"], r["loss"]): r for r in P["tcp"]}
    assert t[(20, 0)]["mbps"] > t[(20, 0.1)]["mbps"] > t[(20, 1)]["mbps"]
    assert P["win64k"]["mbps"] < P["base"]["mbps"] and P["video"]["fq_codel"]["rtt"] < P["video"]["fifo"]["rtt"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1)[:5000])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
