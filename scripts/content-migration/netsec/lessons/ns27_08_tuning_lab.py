"""Lab 27/08: strojenie trzech hałaśliwych reguł na danych tygodnia i sprawdzenie na kolejnym tygodniu (czysty Python).

Dane syntetyczne (ziarno 2708): dwa tygodnie zdarzeń; tydzień 1 służy do strojenia, tydzień 2 tylko do oceny. W każdym tygodniu są
oznaczone ataki testowe, a w drugim także zmiany środowiska (nowy serwer CI, nowy adres VPN, przejęcie wykluczonego konta).
Dla każdej reguły porównujemy: wersję wyjściową, wyjątek szeroki i wyjątek wąski; do tego agregację, próg i allowlistę z datą ważności.
Uruchom: python -I ns27_08_tuning_lab.py [--json]
"""
import json
import random
import sys
from collections import Counter, defaultdict

sys.stdout.reconfigure(encoding="utf-8")
R = random.Random(2708)
DZIEN = 86400
MIN_NA_ALERT = 6


def tydzien(nr):
    """Zwraca zdarzenia: ps (PowerShell -enc), podr (niemożliwa podróż), err (seria 5xx)."""
    b, w = (nr - 1) * 7 * DZIEN, []

    def d(reg, t, atak=None, **k):
        w.append({"reg": reg, "t": b + t, "atak": atak, **k})
    # 1) PowerShell z zakodowanym poleceniem
    for k in range(7 * 24):                               # zadanie inwentaryzacji co godzinę na 4 serwerach
        for h in range(4):
            d("ps", k * 3600 + h, host=f"srv-{h}", konto="svc-inwent", rodzic="CcmExec.exe", skrot="inw1")
    for k in range(60):
        d("ps", R.uniform(0, 7 * DZIEN), host=f"lap-{R.randint(1, 40)}", konto="SYSTEM", rodzic="IntuneAgent.exe", skrot="intune7")
    for k in range(6):
        d("ps", R.uniform(0, 7 * DZIEN), host="adm-01", konto="adm.ola", rodzic="powershell.exe", skrot=f"adm{k}")
    d("ps", 2.4 * DZIEN, "PS-1 makro z dokumentu", host="lap-7", konto="marek", rodzic="WINWORD.EXE", skrot="zly1")
    d("ps", 4.1 * DZIEN, "PS-2 konto usługowe z innego programu", host="srv-2", konto="svc-inwent", rodzic="cmd.exe", skrot="zly2")
    if nr == 2:                                           # nowy serwer z tym samym zadaniem
        for k in range(7 * 24):
            d("ps", k * 3600, host="srv-4", konto="svc-inwent", rodzic="CcmExec.exe", skrot="inw1")
        d("ps", 5.2 * DZIEN, "PS-3 podmieniony skrypt inwentaryzacji", host="srv-1", konto="svc-inwent", rodzic="CcmExec.exe", skrot="zly3")
    # 2) niemożliwa podróż
    vpn = ["192.0.2.200", "192.0.2.201"] + (["192.0.2.202"] if nr == 2 else [])
    for k in range(180):
        d("podr", R.uniform(0, 7 * DZIEN), konto=f"u{R.randint(1, 80)}", ip=R.choice(vpn), urz=True, mfa=True)
    for k in range(40):
        d("podr", R.uniform(0, 7 * DZIEN), konto=f"u{R.randint(1, 80)}", ip=f"198.51.100.{R.randint(1, 200)}", urz=True, mfa=True)
    d("podr", 3.3 * DZIEN, "PD-1 nowe urządzenie z obcego adresu", konto="u12", ip="203.0.113.9", urz=False, mfa=True)
    d("podr", 5.5 * DZIEN, "PD-2 skradziona sesja przez VPN", konto="u33", ip="192.0.2.200", urz=False, mfa=False)
    for k in range(8):                                    # prawdziwi pracownicy z nowym telefonem
        d("podr", R.uniform(0, 7 * DZIEN), konto=f"u{R.randint(40, 80)}", ip=f"198.51.100.{R.randint(1, 200)}", urz=False, mfa=True)
    if nr == 2:                                           # atakujący zarejestrował własne urządzenie i przeszedł MFA
        d("podr", 6.1 * DZIEN, "PD-3 zarejestrowane urządzenie atakującego", konto="u51", ip="203.0.113.77", urz=True, mfa=True)
    # 3) seria błędów 5xx: alert na każde zdarzenie
    for dz in range(7):                                   # awaria zależności raz dziennie: 80 błędów wielu klientów w 5 minut
        for k in range(80):
            d("err", dz * DZIEN + 36000 + k * 3.5, ip=f"192.0.2.{R.randint(1, 250)}", sciezka="/api/platnosc", blad="timeout")
    for k in range(150):
        d("err", R.uniform(0, 7 * DZIEN), ip=f"192.0.2.{R.randint(1, 250)}", sciezka=R.choice(["/api/koszyk", "/api/zamowienia"]), blad="inny")
    for k in range(30):
        d("err", 1.7 * DZIEN + k * 4, "ER-1 próby deserializacji", ip="203.0.113.44", sciezka="/api/import", blad="InvalidClassException")
    for k in range(12):                                   # wolny atak: co 20 minut
        d("err", 3.0 * DZIEN + k * 1200, "ER-2 wolne próby deserializacji", ip="203.0.113.45", sciezka="/api/import", blad="InvalidClassException")
    for k in range(3):                                    # partner ze starą wersją klienta
        d("err", (1.2 + 2 * k) * DZIEN, ip="192.0.2.240", sciezka="/api/import", blad="InvalidClassException")
    return sorted(w, key=lambda x: x["t"])


WARIANTY = {
    "ps": {
        "wyjściowa": lambda e: True,
        "wyjątek szeroki": lambda e: e["konto"] not in ("svc-inwent", "SYSTEM"),
        "wyjątek wąski": lambda e: not ((e["konto"], e["rodzic"], e["skrot"]) in {("svc-inwent", "CcmExec.exe", "inw1"), ("SYSTEM", "IntuneAgent.exe", "intune7")}),
    },
    "podr": {
        "wyjściowa": lambda e: True,
        "wyjątek szeroki": lambda e: e["ip"] not in ("192.0.2.200", "192.0.2.201"),
        "wyjątek wąski": lambda e: not (e["urz"] and e["mfa"]),
    },
}


def grupuj(zd, klucz, okno):
    """Jedna sprawa na klucz, dopóki przerwa między zdarzeniami nie przekroczy okna."""
    ost, spr = {}, []
    for e in zd:
        k = klucz(e)
        if k in ost and e["t"] - ost[k]["koniec"] <= okno:
            ost[k]["koniec"] = e["t"]
            ost[k]["zd"].append(e)
        else:
            ost[k] = {"koniec": e["t"], "zd": [e]}
            spr.append(ost[k])
    return spr


def prog(zd, klucz, ile, okno):
    """Alert, gdy w oknie przesuwnym jest co najmniej `ile` zdarzeń; potem cisza na czas okna."""
    h, cisza, al = defaultdict(list), {}, []
    for e in zd:
        k = klucz(e)
        h[k] = [x for x in h[k] if e["t"] - x["t"] <= okno] + [e]
        if len(h[k]) >= ile and cisza.get(k, -1) < e["t"]:
            al.append({"zd": list(h[k])})
            cisza[k] = e["t"] + okno
    return al


def bledy(zd, wer):
    z = [e for e in zd if e["reg"] == "err"]
    if wer == "wyjściowa":
        return [{"zd": [e]} for e in z]
    if wer == "wyjątek szeroki":                          # wysoki próg na ścieżkę
        return prog(z, lambda e: e["sciezka"], 50, 300)
    # wąska: pomijamy znane timeouty, pozostałe liczymy na źródło i rodzaj błędu; osobny długi próg dla deserializacji
    z = [e for e in z if e["blad"] != "timeout"]
    return prog(z, lambda e: (e["ip"], e["blad"]), 10, 600) + grupuj([e for e in z if e["blad"] == "InvalidClassException"], lambda e: e["ip"], 7200)


def ocena(al, ataki):
    wyk = {e["atak"] for a in al for e in a["zd"] if e["atak"]}
    dobre = sum(any(e["atak"] for e in a["zd"]) for a in al)
    return {"alertow": len(al), "prawdziwych": dobre, "precyzja_proc": round(100 * dobre / len(al), 1) if al else None, "minuty": len(al) * MIN_NA_ALERT, "wykryte": len(wyk), "atakow": len(ataki), "pominiete": sorted(ataki - wyk)}


def main():
    T = {1: tydzien(1), 2: tydzien(2)}
    w = {"oceny": {}}
    for reg in ("ps", "podr", "err"):
        w["oceny"][reg] = {}
        for wer in ("wyjściowa", "wyjątek szeroki", "wyjątek wąski"):
            w["oceny"][reg][wer] = {}
            for nr, zd in T.items():
                ataki = {e["atak"] for e in zd if e["reg"] == reg and e["atak"]}
                al = bledy(zd, wer) if reg == "err" else [{"zd": [e]} for e in zd if e["reg"] == reg and WARIANTY[reg][wer](e)]
                w["oceny"][reg][wer][str(nr)] = ocena(al, ataki)
    w["suma"] = {wer: {nr: {k: sum(w["oceny"][r][wer][nr][k] for r in w["oceny"]) for k in ("alertow", "prawdziwych", "minuty", "wykryte", "atakow")} for nr in ("1", "2")} for wer in ("wyjściowa", "wyjątek szeroki", "wyjątek wąski")}
    # sama agregacja reguły PowerShell: mniej alertów, ta sama treść
    ps = [e for e in T[1] if e["reg"] == "ps"]
    g = grupuj(ps, lambda e: (e["konto"], e["rodzic"], e["skrot"]), DZIEN)
    w["agregacja_ps"] = {"zdarzen": len(ps), "spraw": len(g), "wykryte": len({e["atak"] for s in g for e in s["zd"] if e["atak"]})}
    w["zrodla_ps"] = Counter(f"{e['konto']} / {e['rodzic']}" for e in ps).most_common(4)
    # allowlista: wpis wygasa, po terminie alert wraca
    lista = [{"skrot": "inw1", "wazne_do": 10 * DZIEN, "wlasciciel": "platforma"}]
    wyg = [e for e in T[2] if e["reg"] == "ps" and e["skrot"] == "inw1" and not any(x["skrot"] == e["skrot"] and e["t"] <= x["wazne_do"] for x in lista)]
    w["wygasniecie"] = {"alertow_po_terminie": len(wyg), "pierwszy_dzien": int(wyg[0]["t"] // DZIEN) + 1}
    if "--json" in sys.argv:
        print(json.dumps(w, ensure_ascii=False))
        return
    for r, v in w["oceny"].items():
        for wer, x in v.items():
            for nr, o in x.items():
                print(r.ljust(5), wer.ljust(16), "tydz.", nr, json.dumps(o, ensure_ascii=False))
    for k in ("suma", "agregacja_ps", "zrodla_ps", "wygasniecie"):
        print(k, json.dumps(w[k], ensure_ascii=False))


if __name__ == "__main__":
    main()
