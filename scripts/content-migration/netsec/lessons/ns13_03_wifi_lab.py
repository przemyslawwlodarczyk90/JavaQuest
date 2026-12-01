"""Lab 13/03: standardy Wi-Fi i projekt sieci bezprzewodowej — obliczenia z norm IEEE 802.11.

1. Kanały 2,4 GHz: częstotliwość środkowa, nakładanie się (szerokość 20 MHz) — dlaczego 1/6/11.
2. Kanały 6 GHz: częstotliwości i kanały PSC (preferred scanning channels).
3. Przepływność PHY 802.11ax/be: podnośne × bity × kodowanie × strumienie / czas symbolu (weryfikacja z tabelami).
4. Budżet radiowy: FSPL, ściany, RSSI i SNR w biurze, MCS osiągalny przy SNR.
5. Plan kanałów dla 3 pięter: graf sąsiedztwa AP (to samo piętro + piętro wyżej/niżej), kolorowanie zachłanne,
   weryfikacja braku sąsiadów współkanałowych; moc niższa na 2,4 GHz.
Uruchom: python -I ns13_03_wifi_lab.py [--json]
"""
import json
import math
import sys


# --- 1. 2,4 GHz
def ch24(n):
    return 2484 if n == 14 else 2407 + 5 * n


def overlap_24(a, b, width=20):
    return abs(ch24(a) - ch24(b)) < width


# --- 2. 6 GHz: kanały 1, 5, 9, … 233; f = 5950 + 5 × n; PSC: 5, 21, 37, … (co 16)
def ch6(n):
    return 5950 + 5 * n


PSC = list(range(5, 234, 16))

# --- 3. PHY: liczba podnośnych danych (HE/EHT), czas symbolu 12,8 µs + GI 0,8 µs
NSD = {20: 234, 40: 468, 80: 980, 160: 1960, 320: 3920}
MCS = {  # MCS: (bity na podnośną, współczynnik kodowania, wymagany SNR orientacyjnie [dB])
    0: (1, 1 / 2, 5), 1: (2, 1 / 2, 8), 3: (4, 1 / 2, 14), 5: (6, 2 / 3, 20), 7: (6, 5 / 6, 25),
    9: (8, 5 / 6, 30), 11: (10, 5 / 6, 35), 13: (12, 5 / 6, 40),
}


def phy_mbps(width, mcs, nss, gi_us=0.8):
    bits, rate, _ = MCS[mcs]
    return NSD[width] * bits * rate * nss / ((12.8 + gi_us) * 1e-6) / 1e6


# --- 4. Budżet radiowy
def fspl_db(d_m, f_mhz):
    return 20 * math.log10(d_m / 1000) + 20 * math.log10(f_mhz) + 32.44


WALLS = {"płyta g-k": 3, "cegła": 8, "beton": 15, "szkło niskoemisyjne": 25}
NOISE_DBM = -95


def link(tx_dbm, ant_dbi, d_m, f_mhz, walls):
    loss = fspl_db(d_m, f_mhz) + sum(WALLS[w] for w in walls)
    rssi = tx_dbm + ant_dbi - loss                            # zysk anteny klienta ~0 dBi
    snr = rssi - NOISE_DBM
    best = max((m for m, (_, _, s) in MCS.items() if s <= snr), default=None)
    return dict(d_m=d_m, f_mhz=f_mhz, walls=walls, fspl=round(fspl_db(d_m, f_mhz), 1), loss=round(loss, 1), rssi=round(rssi, 1), snr=round(snr, 1), mcs=best)


# --- 5. Plan kanałów: 3 piętra × 4 AP w rzędzie (co 20 m); sąsiedzi: |Δx| = 1 na piętrze, ten sam x piętro wyżej/niżej
def plan(channels, spread=False):
    aps = [(fl, x) for fl in range(3) for x in range(4)]
    nb = lambda a, b: (a[0] == b[0] and abs(a[1] - b[1]) == 1) or (abs(a[0] - b[0]) == 1 and a[1] == b[1])
    assign = {}
    for ap in sorted(aps, key=lambda a: (a[1] + a[0]) % 3):   # kolejność zachłanna
        used = {assign[o] for o in assign if nb(ap, o)}
        free = [c for c in channels if c not in used]
        if spread:                                             # rozkładaj ruch: najmniej używany wolny kanał
            free.sort(key=lambda c: sum(1 for v in assign.values() if v == c))
        assign[ap] = free[0]
    conflicts = [(a, b) for a in aps for b in aps if a < b and nb(a, b) and assign[a] == assign[b]]
    return assign, conflicts


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    pairs = ((1, 6), (6, 11), (1, 5), (1, 3), (11, 13))
    ov = {f"{a}-{b}": dict(gap=ch24(b) - ch24(a), ofdm20=overlap_24(a, b, 20), dsss22=overlap_24(a, b, 22)) for a, b in pairs}
    assert not ov["1-6"]["dsss22"] and ov["1-5"]["dsss22"] and not ov["1-5"]["ofdm20"] and ov["1-3"]["ofdm20"]
    phy = {
        "ax_20_1ss_mcs11": phy_mbps(20, 11, 1), "ax_80_2ss_mcs11": phy_mbps(80, 11, 2), "ax_160_2ss_mcs11": phy_mbps(160, 11, 2),
        "be_320_1ss_mcs13": phy_mbps(320, 13, 1), "ax_80_2ss_mcs7": phy_mbps(80, 7, 2), "ax_20_1ss_mcs0": phy_mbps(20, 0, 1),
    }
    assert round(phy["ax_80_2ss_mcs11"]) == 1201 and round(phy["be_320_1ss_mcs13"]) == 2882 and round(phy["ax_20_1ss_mcs11"], 1) == 143.4
    links = [
        link(20, 4, 10, 2437, []), link(20, 4, 10, 5500, []), link(20, 4, 10, 6115, []),
        link(20, 4, 20, 5500, ["płyta g-k", "płyta g-k"]), link(20, 4, 15, 5500, ["beton"]),
        link(20, 4, 15, 6115, ["beton"]), link(14, 4, 15, 2437, ["beton"]),
    ]
    p24, c24 = plan([1, 6, 11])
    p5, c5 = plan([36, 52, 100, 116], spread=True)          # bloki 80 MHz w UE; 52–64 i 100–128 to DFS
    assert not c24 and not c5
    out = dict(
        ch24={n: ch24(n) for n in (1, 6, 11, 13)}, overlap=ov, ch6={n: ch6(n) for n in (1, 5, 37, 233)}, psc=PSC, psc_count=len(PSC),
        phy={k: round(v, 1) for k, v in phy.items()}, links=links, noise=NOISE_DBM, walls=WALLS,
        plan24={f"P{fl}-AP{x + 1}": c for (fl, x), c in sorted(p24.items())},
        plan5={f"P{fl}-AP{x + 1}": c for (fl, x), c in sorted(p5.items())},
        plan24_used=sorted(set(p24.values())), plan5_used=sorted(set(p5.values())),
        airtime=dict(phy=round(phy["ax_80_2ss_mcs11"]), real=round(phy["ax_80_2ss_mcs11"] * 0.6), users=25, per_user=round(phy["ax_80_2ss_mcs11"] * 0.6 / 25, 1)),
    )
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, v in out.items():
        print(k, json.dumps(v, ensure_ascii=False))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
