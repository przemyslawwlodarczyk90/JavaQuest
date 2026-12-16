"""Lab 26/09: triage alertów — kolejka 20 alertów jednej zmiany SOC (czysty Python, bez zależności).

Dane są skonstruowane na potrzeby lekcji (etykieta „prawda” znana z góry), wyniki są liczone:
1) klasyfikacja każdego alertu drzewem decyzji: w izolacji i po korelacji w sprawy (union-find po encjach w oknie 60 min),
2) korelacja naiwna (z adresem reverse proxy jako encją) kontra z wykluczeniem adresów współdzielonych,
3) symulacja obsługi przez jednego analityka: kolejność FIFO, ważność z reguły, priorytet wzbogacony,
   priorytet + sprawy oraz sprawy z dołączaniem nowych alertów do otwartego incydentu,
4) obciążenie: 30 dni, 3 analityków, różna liczba alertów dziennie, przed strojeniem najgłośniejszych reguł i po nim,
5) precyzja reguły przy rzadkich atakach (twierdzenie Bayesa).
Uruchom: python -I ns26_09_triage_lab.py [--json]
"""
import heapq
import json
import random
import statistics
import sys

sys.stdout.reconfigure(encoding="utf-8")
PROXY = "10.20.0.5"  # reverse proxy: bez X-Forwarded-For każdy klient ma w logu ten adres
# id, minuta od 8:00, reguła, ważność z reguły 1-4, host, użytkownik, źródło, krytyczność zasobu 1-3, minuty obsługi,
# zgodny (czy zaszło to, co twierdzi reguła), legalny: None / "zgłoszenie" / "rola", skutek: True / False / None (nie wiadomo), cti, prawda
A = [
    ("A01", 0, "Skan portów z sieci wewnętrznej", 3, "skaner-01", None, "10.20.9.9", 1, 6, True, "zgłoszenie", False, False, "LEGALNE"),
    ("A02", 3, "Próba Log4Shell w nagłówku HTTP", 4, "static-01", None, "198.51.100.20", 1, 8, True, None, False, True, "PRÓBA"),
    ("A03", 6, "Password spraying na IdP", 2, "idp", None, "203.0.113.50", 3, 12, True, None, False, True, "INCYDENT"),
    ("A04", 9, "Wykryto malware (EICAR)", 4, "test-vm-3", "it.test", "10.20.8.3", 1, 5, True, "zgłoszenie", False, False, "LEGALNE"),
    ("A05", 13, "SSH brute force", 3, "bastion", None, "192.0.2.14", 2, 7, True, None, False, True, "PRÓBA"),
    ("A06", 17, "Niemożliwa podróż", 3, "idp", "jan.n", "192.0.2.200", 3, 12, False, None, False, False, "FAŁSZYWY"),
    ("A07", 21, "Udane logowanie po serii błędów", 2, "idp", "anna.k", "203.0.113.50", 3, 15, True, None, True, True, "INCYDENT"),
    ("A08", 25, "SQL injection w treści żądania", 4, "sklep-web", None, PROXY, 2, 10, False, None, False, False, "FAŁSZYWY"),
    ("A09", 30, "Próba wykonania kodu w API", 3, "sklep-api-2", None, "198.51.100.77", 3, 12, True, None, None, False, "INCYDENT"),
    ("A10", 32, "Proces java uruchomił powłokę", 4, "sklep-api-2", "app", None, 3, 20, True, None, True, False, "INCYDENT"),
    ("A11", 37, "PowerShell z zakodowanym poleceniem", 3, "lap-114", "SYSTEM", None, 1, 12, True, "zgłoszenie", False, False, "LEGALNE"),
    ("A12", 43, "Duży eksport danych klientów", 1, "crm", "anna.k", PROXY, 3, 12, True, "rola", None, False, "INCYDENT"),
    ("A13", 47, "Podejrzenie tunelu DNS", 3, "lap-087", "ewa.w", None, 1, 12, False, None, False, False, "FAŁSZYWY"),
    ("A14", 52, "Połączenie do rzadkiej domeny", 2, "sklep-api-2", None, None, 3, 10, True, None, None, False, "INCYDENT"),
    ("A15", 56, "Dołączenie agenta do procesu JVM", 3, "sklep-api-1", "apm", None, 3, 10, True, "zgłoszenie", False, False, "LEGALNE"),
    ("A16", 65, "Zgłoszony phishing, kliknięty link", 2, "poczta", "marek.z", None, 2, 15, True, None, True, True, "INCYDENT"),
    ("A17", 69, "Certyfikat samopodpisany", 2, "test-api", None, PROXY, 1, 5, False, None, False, False, "FAŁSZYWY"),
    ("A18", 78, "Nowa reguła przekazywania poczty", 1, "poczta", "marek.z", None, 2, 10, True, "rola", None, False, "INCYDENT"),
    ("A19", 84, "Dodano członka grupy administratorów", 4, "dc-01", "adm.piotr", None, 3, 8, True, "zgłoszenie", False, False, "LEGALNE"),
    ("A20", 90, "Malware: instalator narzędzia", 4, "lap-052", "ola.b", None, 1, 10, False, None, False, False, "FAŁSZYWY"),
]
POLA = ["id", "t", "regula", "waznosc", "host", "user", "src", "zasob", "min", "zgodny", "legalny", "skutek", "cti", "prawda"]
AL = [dict(zip(POLA, a)) for a in A]
INC = {"A03": "konto", "A07": "konto", "A12": "konto", "A09": "rce", "A10": "rce", "A14": "rce", "A16": "phishing", "A18": "phishing"}
# hosty wspólne dla wszystkich (IdP, poczta, CRM) nie są encją łączącą — inaczej łączą każdego z każdym
WSPOLNE_HOSTY = {"idp", "poczta", "crm"}


def w_izolacji(a):
    if not a["zgodny"]:
        return "FAŁSZYWY"
    if a["legalny"]:
        return "LEGALNE"
    return {True: "INCYDENT", False: "PRÓBA", None: "NIEROZSTRZYGNIĘTE"}[a["skutek"]]


def encje(a, wyklucz):
    e = set()
    if a["user"]:
        e.add("user:" + a["user"])
    if a["src"] and not (wyklucz and a["src"] == PROXY):
        e.add("ip:" + a["src"])
    if not (wyklucz and a["host"] in WSPOLNE_HOSTY):
        e.add("host:" + a["host"])
    return e


def sprawy(wyklucz=True, okno=60):
    rodzic = {a["id"]: a["id"] for a in AL}

    def korzen(x):
        while rodzic[x] != x:
            x = rodzic[x]
        return x
    for i, a in enumerate(AL):
        for c in AL[i + 1:]:
            if c["t"] - a["t"] <= okno and encje(a, wyklucz) & encje(c, wyklucz):
                rodzic[korzen(c["id"])] = korzen(a["id"])
    g = {}
    for a in AL:
        g.setdefault(korzen(a["id"]), []).append(a["id"])
    return list(g.values())


def po_korelacji(grupy):
    iz = {a["id"]: w_izolacji(a) for a in AL}
    wynik = dict(iz)
    po_id = {a["id"]: a for a in AL}
    for g in grupy:
        if any(iz[x] == "INCYDENT" for x in g):
            for x in g:
                # fałszywe dopasowanie i potwierdzone zgłoszenie zostają; „rola pozwala” nie jest dowodem legalności
                if po_id[x]["zgodny"] and po_id[x]["legalny"] != "zgłoszenie":
                    wynik[x] = "INCYDENT"
    return wynik


def ocena(w):
    inc = [a["id"] for a in AL if a["prawda"] == "INCYDENT"]
    return {"zgodne": sum(w[a["id"]] == a["prawda"] for a in AL), "incydenty_rozpoznane": sum(w[x] == "INCYDENT" for x in inc),
            "incydentow_alertow": len(inc), "pomylki": [a["id"] for a in AL if w[a["id"]] != a["prawda"]],
            "falszywie_incydent": [a["id"] for a in AL if w[a["id"]] == "INCYDENT" and a["prawda"] != "INCYDENT"]}


def priorytet(a, widoczne):
    """Tylko dane dostępne automatycznie, przed analizą człowieka."""
    p = a["waznosc"] * 10 + a["zasob"] * 10
    if a["cti"]:
        p += 15
    if a["legalny"] == "zgłoszenie":
        p -= 40
    e = encje(a, True)
    p += 20 * min(2, sum(1 for x in widoczne if x is not a and abs(x["t"] - a["t"]) <= 60 and encje(x, True) & e))
    return p


def zmiana(tryb):
    grupa = {x: i for i, g in enumerate(sprawy()) for x in g}
    czekaja, dalej, zegar, start, koniec, praca, kolej, otwarte = [], list(AL), 0, {}, {}, 0, [], set()
    while czekaja or dalej:
        while dalej and dalej[0]["t"] <= zegar:
            czekaja.append(dalej.pop(0))
        if not czekaja:
            zegar = dalej[0]["t"]
            continue
        widoczne = [a for a in AL if a["t"] <= zegar]
        klucz = {"fifo": lambda a: (a["t"],), "waznosc": lambda a: (-a["waznosc"], a["t"]),
                 "priorytet": lambda a: (-priorytet(a, widoczne), a["t"]), "sprawy": lambda a: (-priorytet(a, widoczne), a["t"]),
                 # nowy alert ze sprawy z już potwierdzonym incydentem idzie na początek
                 "otwarte": lambda a: (-(grupa[a["id"]] in otwarte), -priorytet(a, widoczne), a["t"])}[tryb]
        a = min(czekaja, key=klucz)
        razem = [x for x in czekaja if tryb in ("sprawy", "otwarte") and grupa[x["id"]] == grupa[a["id"]]] or [a]
        # wspólna sprawa: najdłuższy alert w całości, kolejne po połowie czasu (ten sam kontekst)
        m = sorted((x["min"] for x in razem), reverse=True)
        czas = m[0] + sum(x / 2 for x in m[1:])
        for x in razem:
            start[x["id"]] = zegar
            koniec[x["id"]] = zegar + czas
            kolej.append(x["id"])
            czekaja.remove(x)
            if w_izolacji(x) == "INCYDENT":
                otwarte.add(grupa[x["id"]])
        zegar += czas
        praca += czas
    po_id = {a["id"]: a for a in AL}
    decyduje = {"konto": "A07", "rce": "A10", "phishing": "A16"}
    return {"kolejnosc": kolej, "praca_min": praca, "koniec_min": zegar,
            "mtta_wszystkie": round(statistics.mean(start[a["id"]] - a["t"] for a in AL), 1),
            "mtta_incydenty": round(statistics.mean(start[x] - po_id[x]["t"] for x in INC), 1),
            "czekanie": {x: start[x] - po_id[x]["t"] for x in ("A12", "A18")},
            "rozpoznanie": {k: koniec[v] - po_id[v]["t"] for k, v in decyduje.items()}}


# reguły: alertów dziennie, odsetek alertów wartych pracy analityka
REGULY = [("Niemożliwa podróż", 26, 0.02), ("PowerShell zakodowany", 18, 0.03), ("Tunel DNS", 14, 0.01), ("WAF SQLi", 11, 0.05),
          ("Skan portów", 9, 0.04), ("SSH brute force", 8, 0.05), ("Malware AV", 7, 0.30), ("Phishing zgłoszony", 6, 0.45),
          ("Udane logowanie po serii błędów", 4, 0.40), ("Eksport danych", 3, 0.25), ("Zmiana grup uprzywilejowanych", 2, 0.20), ("Powłoka z procesu java", 1, 0.60)]


def obciazenie(na_dzien, analitykow=3, dni=30, minuty=390, srednio=12, ziarno=2609):
    """Kolejka z c stanowiskami; czas liczony w minutach pracy (390 min na dzień)."""
    R = random.Random(ziarno)
    t, przyj = 0.0, []
    while True:
        t += R.expovariate(na_dzien / minuty)
        if t >= dni * minuty:
            break
        przyj.append(t)
    wolne, czek, konce = [0.0] * analitykow, [], []
    for p in przyj:
        s = max(p, heapq.heappop(wolne))
        k = s + R.expovariate(1 / srednio)
        heapq.heappush(wolne, k)
        czek.append(s - p)
        konce.append(k)
    czek_s = sorted(czek)
    return {"na_dzien": na_dzien, "alertow": len(przyj), "wykorzystanie": round(na_dzien * srednio / (analitykow * minuty), 2),
            "mediana_czekania": round(statistics.median(czek), 1), "p95_czekania": round(czek_s[int(0.95 * len(czek_s))], 1),
            "zaleglosc_po_30_dniach": sum(k > dni * minuty for k in konce)}


def bayes(baza, czulosc, fpr):
    tp, fp = baza * czulosc, (1 - baza) * fpr
    return tp / (tp + fp)


def main():
    naiwne, dobre = sprawy(False), sprawy(True)
    iz = {a["id"]: w_izolacji(a) for a in AL}
    ko = po_korelacji(dobre)
    ko_n = po_korelacji(naiwne)
    suma = sum(r[1] for r in REGULY)
    top3 = sum(r[1] for r in REGULY[:3])
    warte = sum(r[1] * r[2] for r in REGULY)
    # strojenie: trzy najgłośniejsze reguły tracą 75% alertów
    po = round(suma - 0.75 * top3)
    wynik = {
        "alerty": [{**a, "izolacja": iz[a["id"]], "korelacja": ko[a["id"]], "priorytet_koncowy": priorytet(a, AL)} for a in AL],
        "rozklad": {k: sum(a["prawda"] == k for a in AL) for k in ["INCYDENT", "PRÓBA", "LEGALNE", "FAŁSZYWY"]},
        "ocena_izolacja": ocena(iz), "ocena_korelacja": ocena(ko), "ocena_naiwna": ocena(ko_n),
        "sprawy": [g for g in dobre if len(g) > 1], "spraw_razem": len(dobre),
        "sprawy_naiwne": [g for g in naiwne if len(g) > 1], "spraw_naiwnych_razem": len(naiwne),
        "zmiana": {t: zmiana(t) for t in ["fifo", "waznosc", "priorytet", "sprawy", "otwarte"]},
        "reguly": {"suma": suma, "top3": top3, "top3_udzial": round(top3 / suma, 2), "precyzja": round(warte / suma, 3),
                   "po_strojeniu": po, "precyzja_po": round(warte / po, 3)},
        "obciazenie": {"niskie": obciazenie(60), "przed": obciazenie(suma), "po": obciazenie(po)},
        "bayes": {"1_na_10000": round(bayes(1e-4, 0.99, 0.01), 4), "fpr_0_0001": round(bayes(1e-4, 0.99, 0.0001), 3)},
    }
    # strojenie bywa kosztowne: ile wartych alertów przepada, jeśli wyciszenie jest ślepe (proporcjonalne)
    wynik["reguly"]["warte_dziennie"] = round(warte, 2)
    wynik["reguly"]["utracone_slepo"] = round(0.75 * sum(r[1] * r[2] for r in REGULY[:3]), 2)
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for a in wynik["alerty"]:
        print(a["id"], f"{8 + a['t'] // 60:02d}:{a['t'] % 60:02d}", a["regula"].ljust(38), a["waznosc"], str(a["priorytet_koncowy"]).rjust(4), a["izolacja"].ljust(18), a["korelacja"].ljust(10), a["prawda"])
    for k, v in wynik.items():
        if k != "alerty":
            print(k, json.dumps(v, ensure_ascii=False))


if __name__ == "__main__":
    main()
