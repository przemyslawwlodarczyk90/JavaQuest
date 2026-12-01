"""Lab 13/02: projekt szafy małej serwerowni — 2 przełączniki, firewall, 4 serwery, UPS.

1. Rozkład w szafie 42U: pozycje U, kolizje, ciężkie urządzenia na dole, zapas miejsca.
2. Budżet mocy: moc tabliczkowa (nameplate) a szacowany pobór, prąd przy 230 V.
3. Dobór UPS (W i VA, obciążenie ≤ 80%) i szacowany czas podtrzymania.
4. Redundancja A/B: każda listwa PDU 16 A musi unieść cały ładunek po awarii drugiej (derating 80%).
5. Ciepło (W → BTU/h) i potrzebny przepływ powietrza przy ΔT.
6. Dostępność: redundantne zasilacze, Uptime Institute Tier → przestój w roku.
Uruchom: python -I ns13_02_rack_lab.py [--json]
"""
import json
import sys

RACK_U = 42
U_MM = 44.45
V = 230.0

# nazwa, wysokość U, moc tabliczkowa zasilacza [W], szacowany pobór typowy [W], liczba zasilaczy, masa [kg]
DEVICES = [
    ("UPS 5000 VA", 3, 0, 0, 0, 52),
    ("Moduł baterii UPS", 3, 0, 0, 0, 60),
    ("Serwer 4 (2U)", 2, 800, 420, 2, 26),
    ("Serwer 3 (2U)", 2, 800, 420, 2, 26),
    ("Serwer 2 (2U)", 2, 800, 420, 2, 26),
    ("Serwer 1 (2U)", 2, 800, 420, 2, 26),
    ("Firewall", 1, 250, 90, 2, 8),
    ("Przełącznik rdzeniowy 2", 1, 350, 120, 2, 7),
    ("Przełącznik rdzeniowy 1", 1, 350, 120, 2, 7),
    ("Organizer kabli", 1, 0, 0, 0, 1),
    ("Panel krosowy 24 × RJ45", 1, 0, 0, 0, 1),
    ("Panel krosowy 24 × RJ45", 1, 0, 0, 0, 1),
    ("Przełącznica światłowodowa", 1, 0, 0, 0, 2),
]


def layout():
    """Od dołu: UPS i baterie (masa, stabilność), serwery, firewall, przełączniki, krosowanie na górze; 1U przerwy na wentylację między grupami."""
    pos, u, rows = {}, 1, []
    gaps_after = {"Moduł baterii UPS", "Serwer 1 (2U)", "Firewall"}
    for name, h, *_ in DEVICES:
        rows.append(dict(name=name, u_from=u, u_to=u + h - 1, h=h))
        u += h
        if name in gaps_after:
            u += 1                                             # zaślepka 1U (blanking panel), nie dziura
    used = sum(r["h"] for r in rows)
    occupied = set()
    for r in rows:
        rng = set(range(r["u_from"], r["u_to"] + 1))
        assert not (rng & occupied), r
        occupied |= rng
    assert max(occupied) <= RACK_U
    return dict(rows=rows, used_u=used, top_u=max(occupied), free_u=RACK_U - max(occupied), blanking=len(gaps_after),
                height_mm=round(RACK_U * U_MM, 1), mass_kg=sum(d[5] for d in DEVICES))


def power():
    name_w = sum(d[2] for d in DEVICES)
    typ_w = sum(d[3] for d in DEVICES)
    peak_w = round(typ_w * 1.3)                                # rozruch, pełne obciążenie CPU, wentylatory
    return dict(nameplate_w=name_w, typical_w=typ_w, peak_w=peak_w, typical_a=round(typ_w / (V * 0.95), 2),
                peak_a=round(peak_w / (V * 0.95), 2), nameplate_a=round(name_w / (V * 0.95), 2))


UPS_MODELS = [(3000, 2700, 2), (5000, 4500, 3), (6000, 5400, 3)]   # VA, W (PF 0,9), wysokość U


def ups(peak_w, typ_w):
    tried = [dict(va=va, w=w, load_pct=round(100 * peak_w / w, 1)) for va, w, _ in UPS_MODELS]
    va, w, h = next(m for m in UPS_MODELS if peak_w / m[1] <= 0.8)  # najmniejszy z obciążeniem szczytowym ≤ 80%
    load_pct = round(100 * peak_w / w, 1)
    battery_wh = 2 * 16 * 12 * 9                               # wewnętrzna + moduł: 2 × 16 akumulatorów VRLA 12 V 9 Ah
    eff, usable = 0.9, 0.4                                     # sprawność falownika; użyteczna część przy dużym prądzie (Peukert)
    runtime_min = round(battery_wh * eff * usable / typ_w * 60, 1)
    aged_min = round(runtime_min * 0.7, 1)                     # akumulatory po 3–4 latach: ~70% pojemności
    shutdown_need_min = 2 + 5                                  # NUT: sygnał po 2 min na baterii, zamknięcie VM/aplikacji ≤ 5 min
    return dict(tried=tried, va=va, w=w, h=h, pf=0.9, load_pct=load_pct, ok=load_pct <= 80, input_a=round(w / 0.94 / V, 1),
                battery_wh=battery_wh, eff=eff, usable=usable, runtime_min=runtime_min, aged_min=aged_min,
                shutdown_need_min=shutdown_need_min, runtime_ok=aged_min >= shutdown_need_min * 2, gen_start_s=15)


def pdu_ab(peak_w):
    breaker_a = 16
    max_w = breaker_a * V                                      # 3680 W
    derated = max_w * 0.8                                      # obciążenie ciągłe ≤ 80%
    normal_each = peak_w / 2                                   # zasilacze dzielą ładunek
    fail = peak_w                                              # awaria A → B niesie wszystko
    return dict(breaker_a=breaker_a, max_w=round(max_w), derated_w=round(derated), normal_each_w=round(normal_each),
                normal_pct=round(100 * normal_each / max_w, 1), failover_w=fail, failover_pct=round(100 * fail / max_w, 1),
                ok=fail <= derated)


def heat(typ_w, ups_w, load_w):
    ups_loss = round(load_w * (1 / 0.94 - 1))                  # UPS online ~94% sprawności w trybie podwójnej konwersji
    total = typ_w + ups_loss
    btu = round(total * 3.412)
    dt = 12                                                    # ΔT powietrza wlot → wylot [K]
    m3h = round(total / (1.2 * 1005 * dt) * 3600)              # ρ = 1,2 kg/m³, cp = 1005 J/(kg·K)
    return dict(ups_loss_w=ups_loss, total_w=total, btu_h=btu, dt_k=dt, airflow_m3h=m3h, ashrae_inlet_c="18–27")


def availability():
    a_psu = 0.999                                              # pojedyncza ścieżka zasilania (PDU + zasilacz)
    a_dual = 1 - (1 - a_psu) ** 2
    hours = 8760
    tiers = {"I": 99.671, "II": 99.741, "III": 99.982, "IV": 99.995}
    return dict(single=a_psu, dual=round(a_dual, 6), single_h=round((1 - a_psu) * hours, 2), dual_min=round((1 - a_dual) * hours * 60, 2),
                tiers={k: dict(pct=v, h=round((100 - v) / 100 * hours, 1)) for k, v in tiers.items()})


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    lay, pw = layout(), power()
    u = ups(pw["peak_w"], pw["typical_w"])
    out = dict(layout=lay, power=pw, ups=u, pdu=pdu_ab(pw["peak_w"]), heat=heat(pw["typical_w"], u["w"], pw["typical_w"]), avail=availability())
    assert out["ups"]["tried"][0]["load_pct"] > 80 and out["layout"]["rows"][0]["h"] == out["ups"]["h"]
    assert out["ups"]["ok"] and out["ups"]["runtime_ok"] and out["pdu"]["ok"]
    assert pw["nameplate_w"] > 2 * pw["typical_w"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for r in reversed(lay["rows"]):
        print(f"U{r['u_from']:>2}–U{r['u_to']:<2} {r['name']}")
    for k in ("layout", "power", "ups", "pdu", "heat", "avail"):
        print(k, json.dumps({x: y for x, y in out[k].items() if x != "rows"}, ensure_ascii=False))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
