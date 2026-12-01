"""Lab 13/08: centrum danych — VXLAN w kontenerze (ns13_08_vxlan_scenario.sh) + model spine-leaf i ECMP.

Scenariusz (Docker, alpine:3.20, --privileged): dwa VTEP-y nad routowanym rdzeniem, hosty jednej podsieci w VNI 10010,
host w VNI 10020 (izolacja), przechwyt UDP 4789, narzut, czarna dziura MTU (nakładka 1450, host 1500) i dwie naprawy.
Model: nadsubskrypcja leaf, liczba ścieżek ECMP i przepustowość bisekcji, porównanie z trójwarstwową siecią ze STP,
symulacja haszowania 5-tuple (wiele małych przepływów vs kilka „słoni”).
Lab usuwa obraz alpine:3.20, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns13_08_dc_lab.py [--json] [--keep-image]
"""
import base64
import hashlib
import json
import os
import random
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "alpine:3.20"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns13_08_vxlan_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "sh", "-s"], input=body, capture_output=True, timeout=600)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if not out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-1500:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def fabric(leaves=8, spines=4, down_ports=48, down_g=25, up_g=100):
    down = down_ports * down_g
    up = spines * up_g
    return dict(leaves=leaves, spines=spines, down_gbps=down, up_gbps=up, oversub=f"{down / up:g}:1",
                paths=spines, hops="leaf → spine → leaf", servers=leaves * down_ports,
                bisection_gbps=leaves * up // 2, max_leaves=f"liczba portów spine (np. 32 × 100G → 32 leafy)")


def three_tier():
    """Klasyczna sieć dostęp–dystrybucja–rdzeń z STP: z dwóch łączy w górę jedno zablokowane."""
    return dict(uplinks=2, active=1, blocked=1, util=50)


def ecmp(n_paths=4, small=2000, elephants=4, seed=1308):
    rnd = random.Random(seed)
    def path(flow):
        return int.from_bytes(hashlib.sha256(repr(flow).encode()).digest()[:4], "big") % n_paths
    load = [0.0] * n_paths
    for i in range(small):                                    # 2000 małych przepływów po 5 Mb/s
        f = ("10.1.%d.%d" % (rnd.randrange(8), rnd.randrange(1, 250)), "10.2.0.%d" % rnd.randrange(1, 250), 6, rnd.randrange(32768, 61000), 443)
        load[path(f)] += 5
    small_load = list(load)
    big = [("10.1.0.5", "10.2.0.9", 6, 40000 + i, 5432) for i in range(elephants)]   # 4 kopie zapasowe po 40 Gb/s
    epath = [path(f) for f in big]
    for p in epath:
        load[p] += 40_000
    sm_max, sm_min = max(small_load), min(small_load)
    return dict(paths=n_paths, small_flows=small, small_gbps=[round(x / 1000, 2) for x in small_load],
                small_imbalance=round(sm_max / (sum(small_load) / n_paths), 3), elephant_paths=epath,
                total_gbps=[round(x / 1000, 1) for x in load], max_link_gbps=round(max(load) / 1000, 1),
                ideal_gbps=round(sum(load) / n_paths / 1000, 1))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    S = scenario()
    cap = S["CAPTURE"].splitlines()
    outer = int(re.search(r"length (\d+):", cap[0]).group(1))
    inner = int(re.search(r"length (\d+):", cap[1]).group(1))
    vni = {int(v): int(c) for c, v in re.findall(r"(\d+) vni (\d+)", S["CAPTURE_VNI"])}
    res = dict(scenario=S, outer=outer, inner=inner, overhead=outer - inner, vni_counts=vni,
               fabric=fabric(), three_tier=three_tier(), ecmp=ecmp())
    assert outer - inner == 50 and "vni 10010" in cap[0]
    assert " 0% packet loss" in S["PING_SAME_VNI"] and "100% packet loss" in S["PING_OTHER_VNI"]
    assert S["MTU_VX_AUTO"].split() == ["1450", "1450", "1500"] and S["MAXPING_DEFAULT"].strip() == "1422" and "100% packet loss" in S["BIG_DEFAULT"]
    assert " 0% packet loss" in S["BIG_HOST1450"] and S["MAXPING_JUMBO"].strip() == "1472" and " 0% packet loss" in S["BIG_JUMBO"]
    assert S["H2_MAC"].strip() in S["MAC_TABLE"]
    assert res["ecmp"]["max_link_gbps"] > 1.5 * res["ecmp"]["ideal_gbps"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for k in ("CAPTURE", "PING_SAME_VNI", "PING_OTHER_VNI", "MTU_VX_AUTO", "MAXPING_DEFAULT", "BIG_DEFAULT", "BIG_HOST1450", "MAXPING_JUMBO"):
        print(f"== {k}\n{S[k]}")
    print("overhead", outer - inner, "vni", vni)
    print("fabric", json.dumps(res["fabric"], ensure_ascii=False))
    print("ecmp", json.dumps(res["ecmp"]))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
