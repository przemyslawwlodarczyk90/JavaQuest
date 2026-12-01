"""Lab 13/01: okablowanie miedziane i światłowodowe — obliczenia, które robi projektant i diagnosta.

1. PoE: moc tracona w kablu (I²R) i moc u odbiornika dla 802.3af/at/bt (Type 1–3) z parametrów normy;
   budżet PoE przełącznika (alokacja wg klasy).
2. Budżet mocy toru światłowodowego: tłumienie włókna + złącza + spawy względem budżetu transceivera.
3. dBm ↔ mW.
4. Opóźnienie propagacji w miedzi (NVP) i światłowodzie.
5. Goodput TCP przy 1000 i 100 Mb/s (degradacja negocjacji przez uszkodzoną parę) — czas przesłania pliku.
6. Stopa błędów CRC z liczników interfejsu.
7. Dobór medium i transceivera do 8 scenariuszy (reguły z IEEE 802.3 i TIA-568).
Uruchom: python -I ns13_01_cabling_lab.py [--json]
"""
import json
import math
import sys

# --- 1. PoE (IEEE 802.3af/at/bt): minimalne napięcie PSE, maks. prąd na parę przewodów, rezystancja pętli kanału
POE = {
    "af": dict(name="802.3af (Type 1)", pse_w=15.4, v_min=44.0, i_a=0.350, r_loop=20.0, pairsets=1, pd_w=12.95),
    "at": dict(name="802.3at (Type 2)", pse_w=30.0, v_min=50.0, i_a=0.600, r_loop=12.5, pairsets=1, pd_w=25.5),
    "bt3": dict(name="802.3bt (Type 3)", pse_w=60.0, v_min=50.0, i_a=0.600, r_loop=12.5, pairsets=2, pd_w=51.0),
}


def poe():
    out = {}
    for k, p in POE.items():
        loss = p["pairsets"] * p["i_a"] ** 2 * p["r_loop"]           # straty I²R w każdym zestawie par
        pd = round(p["pse_w"] - loss, 2)
        assert abs(pd - p["pd_w"]) < 0.01, (k, pd)                     # zgodność z wartościami normy
        out[k] = dict(name=p["name"], pse_w=p["pse_w"], loss_w=round(loss, 2), pd_w=pd, i_a=p["i_a"], r_loop=p["r_loop"], pairsets=p["pairsets"])
    return out


def poe_budget(budget_w, devices):
    """Przełącznik alokuje moc wg klasy (moc PSE na port), a nie wg rzeczywistego poboru."""
    alloc = {"af": 15.4, "at": 30.0, "bt3": 60.0}
    used, ports = 0.0, []
    for name, typ, n in devices:
        for _ in range(n):
            ok = used + alloc[typ] <= budget_w
            if ok:
                used += alloc[typ]
            ports.append((name, typ, ok))
    powered = sum(1 for p in ports if p[2])
    return dict(budget_w=budget_w, used_w=round(used, 1), powered=powered, total=len(ports),
                unpowered=[p[0] for p in ports if not p[2]])


# --- 2. Budżet toru światłowodowego (TIA-568.3-D: maks. 0,75 dB na parę złączy, 0,3 dB na spaw)
ATT = {"OS2_1310_out": 0.5, "OS2_1310_in": 1.0, "OM4_850": 3.0, "OM3_850": 3.0}
TRX = {  # maks. strata kanału (insertion loss) i zasięg wg IEEE 802.3
    "10GBASE-SR/OM3": dict(loss=2.6, reach_m=300), "10GBASE-SR/OM4": dict(loss=2.9, reach_m=400),
    "10GBASE-LR": dict(loss=6.2, reach_m=10000), "10GBASE-ER": dict(loss=11.0, reach_m=40000),
}


def link_loss(km, att, conn_pairs, splices):
    return round(km * att + conn_pairs * 0.75 + splices * 0.3, 2)


def fiber_cases():
    cases = [
        ("Kampus 6 km, OS2 zewn., 2 pary złączy, 4 spawy", 6.0, "OS2_1310_out", 2, 4, "10GBASE-LR"),
        ("Kampus 9 km, OS2 zewn., 4 pary złączy, 6 spawów", 9.0, "OS2_1310_out", 4, 6, "10GBASE-LR"),
        ("Serwerownia 250 m OM3, 2 pary złączy", 0.25, "OM3_850", 2, 0, "10GBASE-SR/OM3"),
        ("Serwerownia 350 m OM4, 3 pary złączy", 0.35, "OM4_850", 3, 0, "10GBASE-SR/OM4"),
    ]
    out = []
    for name, km, att, c, s, trx in cases:
        loss = link_loss(km, ATT[att], c, s)
        t = TRX[trx]
        out.append(dict(name=name, km=km, att=ATT[att], conn=c, splices=s, trx=trx, loss=loss, budget=t["loss"],
                        margin=round(t["loss"] - loss, 2), reach_ok=km * 1000 <= t["reach_m"], ok=loss <= t["loss"] and km * 1000 <= t["reach_m"]))
    return out


# --- 3. dBm ↔ mW
def dbm_to_mw(dbm):
    return 10 ** (dbm / 10)


def mw_to_dbm(mw):
    return 10 * math.log10(mw)


# --- 4. Propagacja
C = 299_792_458.0


def prop_ns(m, nvp):
    return m / (nvp * C) * 1e9


# --- 5. Goodput TCP po Ethernecie: MTU 1500, nagłówki IP+TCP 40 B + opcja timestamps 12 B,
#        na drucie: preambuła 8 + nagłówek 14 + FCS 4 + odstęp 12 = 38 B
def goodput_mbps(line_mbps, mtu=1500, ts=True):
    payload = mtu - 40 - (12 if ts else 0)
    return line_mbps * payload / (mtu + 38)


def transfer_s(size_bytes, mbps):
    return size_bytes * 8 / (mbps * 1e6)


# --- 7. Dobór medium i transceivera
def choose(dist_m, gbps, env):
    if env == "poe":
        return "Cat6A U/UTP, 802.3bt" if gbps > 1 else "Cat6 U/UTP, 802.3af/at (wg klasy)"
    if env == "rack":
        return "DAC (twinax) SFP28" if gbps == 25 and dist_m <= 5 else ("DAC SFP+" if dist_m <= 5 else "AOC lub SR + OM4")
    if env == "emi":
        return "światłowód (odporny na EMI)" if dist_m > 30 else "Cat6A S/FTP (ekranowana), uziemienie"
    if dist_m <= 100 and gbps <= 1:
        return "Cat6 U/UTP, 1000BASE-T"
    if dist_m <= 100 and gbps <= 10:
        return "Cat6A U/UTP, 10GBASE-T"
    if dist_m <= 30 and gbps <= 40:
        return "Cat8, 25G/40GBASE-T"
    if dist_m <= 400 and gbps <= 10:
        return "OM4 + SFP+ 10GBASE-SR (LC)"
    if dist_m <= 100 and gbps <= 100:
        return "OM4 + QSFP28 100GBASE-SR4 (MPO-12)"
    if dist_m <= 10000 and gbps <= 10:
        return "OS2 + SFP+ 10GBASE-LR (LC/UPC)"
    if dist_m <= 10000 and gbps <= 100:
        return "OS2 + QSFP28 100GBASE-LR4 (LC duplex)"
    if dist_m <= 40000:
        return "OS2 + 10GBASE-ER (lub DWDM)"
    return "operator / DWDM"


SCEN = [
    ("Biurko → szafa piętrowa, 70 m, 1 Gb/s", 70, 1, "office"),
    ("Punkt dostępowy Wi-Fi 7 na suficie, 60 m, 2,5–5 Gb/s + zasilanie", 60, 5, "poe"),
    ("Kamera IP na korytarzu, 85 m, 100 Mb/s + zasilanie", 85, 0.1, "poe"),
    ("Serwer → przełącznik ToR w tej samej szafie, 3 m, 25 Gb/s", 3, 25, "rack"),
    ("Szafa → szafa w serwerowni, 180 m, 10 Gb/s", 180, 10, "office"),
    ("Agregacja w serwerowni, 80 m, 100 Gb/s", 80, 100, "office"),
    ("Budynek A → budynek B na kampusie, 2,5 km, 10 Gb/s", 2500, 10, "office"),
    ("Hala produkcyjna przy falownikach, 120 m, 1 Gb/s", 120, 1, "emi"),
]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    p = poe()
    budget = poe_budget(370, [("AP", "bt3", 4), ("kamera", "at", 4), ("telefon", "af", 6)])
    fib = fiber_cases()
    g1000, g100 = goodput_mbps(1000), goodput_mbps(100)
    size = 4 * 1024 ** 3                                                  # 4 GiB zrzut bazy / obraz kontenera
    out = dict(
        poe=p, poe_budget=budget, fiber=fib,
        dbm=dict(tx_lr_dbm=-8.2, tx_lr_mw=round(dbm_to_mw(-8.2), 3), rx_sens_dbm=-14.4, rx_sens_mw=round(dbm_to_mw(-14.4), 4),
                 budget_db=round(-8.2 - -14.4, 1), half_power_db=round(mw_to_dbm(0.5), 2), zero_dbm_mw=dbm_to_mw(0)),
        prop=dict(copper_100m_ns=round(prop_ns(100, 0.69), 0), fiber_1km_us=round(prop_ns(1000, 0.68) / 1000, 2),
                  tia_max_ns=555, rtt_10km_us=round(2 * prop_ns(10000, 0.68) / 1000, 1)),
        goodput=dict(g1000=round(g1000, 1), g100=round(g100, 2), g1000_nots=round(goodput_mbps(1000, ts=False), 1),
                     t1000=round(transfer_s(size, g1000), 1), t100=round(transfer_s(size, g100), 1), size_gib=4),
        crc=dict(frames=48_200_000, crc=19_280, rate=19_280 / 48_200_000, ppm=round(19_280 / 48_200_000 * 1e6, 0)),
        scenarios=[dict(name=n, dist_m=d, gbps=g, env=e, choice=choose(d, g, e)) for n, d, g, e in SCEN],
    )
    assert [f["ok"] for f in fib] == [True, False, True, False]
    assert budget["powered"] < budget["total"]
    assert abs(g1000 - 941.5) < 0.1
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, v in p.items():
        print(f"PoE {v['name']}: PSE {v['pse_w']} W, straty {v['pairsets']}×{v['i_a']}²×{v['r_loop']} Ω = {v['loss_w']} W, PD {v['pd_w']} W")
    print("budżet PoE:", budget)
    for f in fib:
        print(f"światłowód: {f['name']}: {f['loss']} dB vs {f['budget']} dB ({f['trx']}) margines {f['margin']} → {'OK' if f['ok'] else 'ZA DUŻO'}")
    print("dBm:", out["dbm"])
    print("propagacja:", out["prop"])
    print("goodput:", out["goodput"])
    print("CRC:", out["crc"])
    for s in out["scenarios"]:
        print(f"{s['name']:<70} → {s['choice']}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
