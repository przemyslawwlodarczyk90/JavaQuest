"""Failure Lab 14/04: keepalived (VRRP) — scenariusz ns14_04_ha_scenario.sh (Docker, debian:12, --privileged).

Dwie bramy r1 (priorytet 150) i r2 (100) z VIP 10.0.0.254 (LAN) i 10.9.0.254 (WAN), klient wysyła UDP co 10 ms
do serwera przez VIP. Scenariusze: S1 kill -9 mastera (VRRPv2, advert 1 s), S2 łagodne zatrzymanie (priorytet 0),
S3 VRRPv3 z advert 0,1 s, S4 powrót r1 z preempcją i bez (nopreempt), S5 awaria uplinku r1 bez i z grupą
synchronizacji, S6 split-brain (zablokowane reklamy VRRP). Driver liczy też teoretyczny Master_Down_Interval.
Lab usuwa obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_04_ha_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "debian:12"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns14_04_ha_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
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
    if "VERSION" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-2000:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def pj(s):
    d = json.loads(s.split("}")[0] + "}")
    for k, v in re.findall(r"(\w+)=(\d)", s.split("}", 1)[1] if "}" in s else ""):
        d[k] = int(v)
    return d


def garps(txt, macs):
    m = macs.split()
    name = {m[1]: "r1", m[3]: "r2"}
    rows = [l.split() for l in txt.splitlines() if l.strip()]
    if not rows:
        return dict(r1=0, r2=0, times=[])
    t0 = float(rows[0][0])
    return dict(r1=sum(1 for r in rows if name.get(r[1]) == "r1"), r2=sum(1 for r in rows if name.get(r[1]) == "r2"),
                times=[[name.get(r[1], r[1]), round(float(r[0]) - t0, 2)] for r in rows])


def mdi(adv, prio, ver):
    """Master_Down_Interval = 3 × Advertisement_Interval + Skew_Time (RFC 3768 / RFC 9568)."""
    skew = (256 - prio) / 256 if ver == 2 else (256 - prio) * adv / 256
    return round(3 * adv + skew, 3), round(skew, 3)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    res = dict(version=S["VERSION"].strip(), macs=S["MACS"].strip(),
               s1=pj(S["S1"]), s1_arp=S["S1_ARP"].strip(), s1_garp=garps(S["S1_GARP"], S["MACS"]), s1_garp_line=S["S1_GARP_LINE"].strip(),
               s1_log=S["S1_LOG"].strip(), s1_vrrp=S["S1_VRRP"].strip(),
               s2=pj(S["S2"]), s3=pj(S["S3"]), s4_pre=pj(S["S4_PRE"]), s4_nopre=pj(S["S4_NOPRE"]),
               s5_nosync=pj(S["S5_NOSYNC"]), s5_sync=pj(S["S5_SYNC"]), s6=pj("{}" + S["S6"].replace("lan_", " lan_")), s6_log=S["S6_LOG"].strip(),
               theory=dict(v2_1s=mdi(1, 100, 2), v3_100ms=mdi(0.1, 100, 3)))
    if os.environ.get("DEBUG"):
        print(json.dumps(res, ensure_ascii=False, indent=1))
    assert 3.0 < res["s1"]["max_gap"] < 5.0, res["s1"]
    assert res["s2"]["max_gap"] < 1.5 and res["s3"]["max_gap"] < 1.0
    assert res["s4_pre"]["vip_r1"] == 1 and res["s4_nopre"]["vip_r2"] == 1 and res["s4_nopre"]["vip_r1"] == 0
    assert res["s5_nosync"]["lost_tail"] > 50 and res["s5_sync"]["lost_tail"] == 0
    assert res["s6"]["lan_vip_r1"] == 1 and res["s6"]["lan_vip_r2"] == 1 and res["s1_garp"]["r2"] >= 5
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for k in ("s1", "s2", "s3", "s4_pre", "s4_nopre", "s5_nosync", "s5_sync", "s6", "theory"):
        print(k, json.dumps(res[k]))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
