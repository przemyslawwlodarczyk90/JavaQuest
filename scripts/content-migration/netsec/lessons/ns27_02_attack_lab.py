"""Lab 27/02: MITRE ATT&CK dla detekcji — pokrycie danymi, luki i migracja wersji na oficjalnych danych STIX (stdlib).

Pobiera z repozytorium mitre-attack/attack-stix-data zbiory Enterprise v18.1 i v20.1 (razem ok. 106 MB), sprawdza SHA-256,
liczy i usuwa pliki. Liczby o ATT&CK pochodzą z danych MITRE; lista źródeł logów i reguł „naszej firmy” jest przykładowa.
1) budowa modelu: taktyki, techniki, strategie detekcji, analityki, komponenty danych, 2) pokrycie danymi dla platform firmy,
3) jakie źródło danych dodać jako następne (zysk krańcowy), 4) pięć luk ważonych liczbą grup i kampanii,
5) migracja identyfikatorów reguł z v18 do v20, 6) warstwa dla ATT&CK Navigator.
Uruchom: python -I ns27_02_attack_lab.py [--json] [--pliki katalog] [--warstwa plik.json]
"""
import collections
import hashlib
import json
import os
import shutil
import sys
import tempfile
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")
URL = "https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/enterprise-attack/enterprise-attack-{}.json"
SHA = {"18.1": "f857d8f78f2f0c0b7db321a711a39fba98546c1e3076a657684850c83d0962fb", "20.1": "539a843a7b53ed9749740b2123dddae3726b1a4831841c32aca740b011b910b5"}
PLATFORMY = {"Linux", "Containers"}
# komponenty danych zbierane przez przykładową firmę (nazwy z ATT&CK)
MAMY = {"Process Creation": "agent EDR na serwerach", "Application Log Content": "logi usług Java", "Network Connection Creation": "agent EDR na serwerach",
        "Logon Session Creation": "logi IdP i SSH", "User Account Authentication": "logi IdP i SSH"}
# reguły firmy opisane jeszcze według v18: identyfikator → czy ma aktualny test
REGULY = {"T1059.004": True, "T1190": True, "T1110.003": True, "T1078": False, "T1070.004": False, "T1562.001": True, "T1562.008": False, "T1027": False}


def ident(x):
    return next((r["external_id"] for r in x.get("external_references", []) if r.get("source_name") == "mitre-attack" and "external_id" in r), None)


class Model:
    def __init__(self, plik):
        o = json.load(open(plik, encoding="utf-8"))["objects"]
        self.wszystkie = {x["id"]: x for x in o}
        self.akt = [x for x in o if not x.get("revoked") and not x.get("x_mitre_deprecated")]
        self.typ = collections.defaultdict(list)
        for x in self.akt:
            self.typ[x["type"]].append(x)
        self.rel = [x for x in self.akt if x["type"] == "relationship"]
        self.tech = {ident(x): x for x in self.typ["attack-pattern"]}
        self.kazda = {ident(x): x for x in o if x["type"] == "attack-pattern"}
        self.komp = {x["id"]: x["name"] for x in self.typ["x-mitre-data-component"]}

    def strategie(self):
        """technika → lista analityk: (id, platformy, zbiór komponentów danych)."""
        w = collections.defaultdict(list)
        for r in self.rel:
            if r["relationship_type"] != "detects":
                continue
            s, t = self.wszystkie.get(r["source_ref"], {}), self.wszystkie.get(r["target_ref"], {})
            if s.get("type") != "x-mitre-detection-strategy" or t.get("type") != "attack-pattern":
                continue
            for a in s.get("x_mitre_analytic_refs", []):
                an = self.wszystkie[a]
                k = {self.komp[l["x_mitre_data_component_ref"]] for l in an.get("x_mitre_log_source_references", []) if l["x_mitre_data_component_ref"] in self.komp}
                w[ident(t)].append((ident(an), set(an.get("x_mitre_platforms", [])), k))
        return w

    def uzycia(self):
        """Ile opisanych w ATT&CK grup i kampanii używa techniki (miara popularności w raportach, nie ryzyka firmy)."""
        w = collections.defaultdict(set)
        for r in self.rel:
            if r["relationship_type"] == "uses" and r["source_ref"].split("--")[0] in ("intrusion-set", "campaign"):
                t = self.wszystkie.get(r["target_ref"], {})
                if t.get("type") == "attack-pattern":
                    w[ident(t)].add(r["source_ref"])
        return {k: len(v) for k, v in w.items()}

    def nastepca(self, i):
        x = self.kazda.get(i)
        if not x:
            return None, "brak w danych"
        if not x.get("revoked"):
            return i, "wycofana" if x.get("x_mitre_deprecated") else "bez zmian"
        for r in self.wszystkie.values():
            if r["type"] == "relationship" and r["relationship_type"] == "revoked-by" and r["source_ref"] == x["id"]:
                return ident(self.wszystkie[r["target_ref"]]), "zastąpiona"
        return None, "unieważniona bez następcy"


def pokrycie(strat, tech, mamy):
    """Analityka jest wykonalna, gdy mamy WSZYSTKIE jej komponenty; technika — gdy wykonalna jest choć jedna analityka."""
    pelne, czesc, brak = [], [], []
    for t in tech:
        an = [k for _, p, k in strat[t] if p & PLATFORMY and k]
        if any(k <= mamy for k in an):
            pelne.append(t)
        elif any(k & mamy for k in an):
            czesc.append(t)
        else:
            brak.append(t)
    return pelne, czesc, brak


def pobierz(kat):
    w = {}
    for v, suma in SHA.items():
        p = os.path.join(kat, f"ea-{v}.json")
        if not os.path.exists(p):
            with urllib.request.urlopen(URL.format(v), timeout=300) as r, open(p, "wb") as f:
                shutil.copyfileobj(r, f)
        h = hashlib.sha256()
        with open(p, "rb") as f:
            for b in iter(lambda: f.read(1 << 20), b""):
                h.update(b)
        if h.hexdigest() != suma:
            raise SystemExit("Zła suma SHA-256: " + p)
        w[v] = p
    return w


def main():
    wlasny = sys.argv[sys.argv.index("--pliki") + 1] if "--pliki" in sys.argv else None
    kat = wlasny or tempfile.mkdtemp(prefix="ns2702_", dir=os.environ.get("LAB_TMP"))
    try:
        p = pobierz(kat)
        s, n = Model(p["18.1"]), Model(p["20.1"])
    finally:
        if not wlasny:
            shutil.rmtree(kat)

    def opis(m):
        t = m.typ["attack-pattern"]
        return {"taktyki": sorted((ident(x), x["name"]) for x in m.typ["x-mitre-tactic"]), "technik": sum(not x.get("x_mitre_is_subtechnique") for x in t),
                "subtechnik": sum(bool(x.get("x_mitre_is_subtechnique")) for x in t), "strategii": len(m.typ["x-mitre-detection-strategy"]),
                "analityk": len(m.typ["x-mitre-analytic"]), "komponentow": len(m.typ["x-mitre-data-component"]), "grup": len(m.typ["intrusion-set"]), "kampanii": len(m.typ["campaign"])}

    def taktyki(x):
        return sorted(k["phase_name"] for k in x.get("kill_chain_phases", []))
    strat, uz = n.strategie(), n.uzycia()
    nasze = sorted(t for t in n.tech if any(pl & PLATFORMY and k for _, pl, k in strat[t]))
    pelne, czesc, brak = pokrycie(strat, nasze, set(MAMY))
    kandydaci = sorted({k for t in nasze for _, pl, ks in strat[t] if pl & PLATFORMY for k in ks} - set(MAMY))
    zysk = sorted(((len(pokrycie(strat, nasze, set(MAMY) | {k})[0]) - len(pelne), k) for k in kandydaci), key=lambda x: (-x[0], x[1]))
    # dobór zachłanny pięciu kolejnych źródeł
    mam, plan, ile = set(MAMY), [], len(pelne)
    for _ in range(5):
        k = max(sorted(set(kandydaci) - mam), key=lambda k: len(pokrycie(strat, nasze, mam | {k})[0]))
        mam.add(k)
        nowe = len(pokrycie(strat, nasze, mam)[0])
        plan.append([k, nowe - ile, nowe])
        ile = nowe
    migr = {i: n.nastepca(i) for i in REGULY}
    po = {v[0]: REGULY[i] for i, v in migr.items() if v[0]}
    luki = [t for t in sorted(nasze, key=lambda t: (-uz.get(t, 0), t)) if t not in po][:5]
    wspolne = set(s.tech) & set(n.tech)
    inne = sorted(t for t in wspolne if taktyki(s.tech[t]) != taktyki(n.tech[t]))
    samo_nazwa = [t for t in inne if [x.replace("defense-evasion", "stealth") for x in taktyki(s.tech[t])] == taktyki(n.tech[t]) or sorted(x.replace("defense-evasion", "stealth") for x in taktyki(s.tech[t])) == taktyki(n.tech[t])]
    st = {t: ("test" if po.get(t) else "reguła bez testu") if t in po else ("dane" if t in pelne else "część danych" if t in czesc else "brak danych") for t in nasze}
    wybr = "T1059.004"
    det = next(ident(n.wszystkie[r["source_ref"]]) for r in n.rel if r["relationship_type"] == "detects" and n.wszystkie[r["target_ref"]] is n.tech[wybr])
    wynik = {
        "v18": opis(s), "v20": opis(n), "nasze": len(nasze), "pelne": len(pelne), "czesc": len(czesc), "brak": len(brak), "mamy": MAMY, "zysk": zysk[:6], "plan": plan,
        "stany": dict(collections.Counter(st.values())), "reguly": len(po), "z_testem": sum(po.values()),
        "migracja": {i: [v[0], v[1], n.kazda[i]["name"], n.tech[v[0]]["name"] if v[0] else None, taktyki(s.tech[i]) if i in s.tech else None, taktyki(n.tech[v[0]]) if v[0] else None] for i, v in migr.items()},
        "luki": [[t, n.tech[t]["name"], uz.get(t, 0), st[t], sorted({k for _, pl, ks in strat[t] if pl & PLATFORMY for k in ks} - set(MAMY))] for t in luki],
        "zmiana_taktyki": len(inne), "tylko_nazwa_taktyki": len(samo_nazwa), "uniewaznione": sum(1 for t in s.tech if n.kazda.get(t, {}).get("revoked")),
        "nowe_techniki": len(set(n.tech) - set(s.tech)), "nowe_ai": sorted([t, n.tech[t]["name"]] for t in set(n.tech) - set(s.tech) if "AI" in n.tech[t]["name"].split() or "Prompt" in n.tech[t]["name"] or "AI" in n.tech[t]["name"]),
        "przyklad": {"technika": wybr, "strategia": det, "analityki": [[a, sorted(pl), sorted(k)] for a, pl, k in strat[wybr]]},
        "impairment": sorted([t, x["name"]] for t, x in n.tech.items() if "defense-impairment" in taktyki(x) and "." not in t),
    }
    if "--warstwa" in sys.argv:
        kolor = {"test": "#2e7d32", "reguła bez testu": "#f9a825", "dane": "#90caf9", "część danych": "#cfd8dc", "brak danych": "#ef9a9a"}
        json.dump({"name": "Pokrycie detekcji", "versions": {"attack": "20", "layer": "4.5"}, "domain": "enterprise-attack", "filters": {"platforms": sorted(PLATFORMY)},
                   "techniques": [{"techniqueID": t, "color": kolor[v], "comment": v} for t, v in st.items()], "legendItems": [{"label": k, "color": v} for k, v in kolor.items()]},
                  open(sys.argv[sys.argv.index("--warstwa") + 1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for k, v in wynik.items():
        print(k, json.dumps(v, ensure_ascii=False))


if __name__ == "__main__":
    main()
