"""Lab 22/08: priorytetyzacja 25 podatności fikcyjnej firmy na prawdziwych danych: CVSS z rekordów CVE (CNA lub CISA ADP),
EPSS z API FIRST, katalog CISA KEV i decyzje SSVC z CISA Vulnrichment. CVSS 4.0 (B, BT, BTE) liczy biblioteka cvss (Red Hat).

Wynik zależy od dnia pobrania (EPSS zmienia się codziennie, KEV rośnie). Bez Dockera; potrzebny internet.
Uruchom: python -I ns22_08_prio_lab.py [--json]
"""
import json
import shutil
import subprocess
import sys
import tempfile
import urllib.request

UA = {"User-Agent": "lab-client/1.0"}
KEV = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
EPSS = "https://api.first.org/data/v1/epss?cve="
CVE = "https://cveawg.mitre.org/api/cve/"

# zasób: (opis, ekspozycja, krytyczność)
ASSETS = {
    "front": ("nginx na Alpine, sklep WWW", "internet", "wysoka"),
    "sklep-api": ("Spring MVC 5.3 na Tomcat (WAR)", "internet", "wysoka"),
    "raporty": ("moduł Java z 22/06", "wewnętrzna", "średnia"),
    "kolejka": ("ActiveMQ Classic 5.17", "wewnętrzna", "wysoka"),
    "wiki": ("Confluence Server", "wewnętrzna", "średnia"),
    "cache": ("redis na Debianie 12", "wewnętrzna", "średnia"),
    "panel": ("panel administracyjny w Pythonie", "wewnętrzna", "średnia"),
    "bastion": ("serwer SSH, Ubuntu 22.04", "internet", "wysoka"),
    "brama-vpn": ("Citrix NetScaler Gateway", "internet", "wysoka"),
    "firewall": ("Palo Alto PAN-OS z GlobalProtect", "internet", "wysoka"),
    "oddzial": ("FortiGate z SSL VPN w oddziale", "internet", "średnia"),
    "pliki": ("MOVEit Transfer", "internet", "wysoka"),
    "stacje": ("Windows 11 z Outlookiem", "wewnętrzna", "średnia"),
    "router": ("Cisco IOS XE, panel WWW tylko z sieci zarządzania", "wewnętrzna", "niska"),
}
# CVE → (zasób, uwaga z walidacji)
ITEMS = {
    "CVE-2021-44228": ("raporty", ""), "CVE-2021-45046": ("raporty", ""), "CVE-2022-42889": ("raporty", ""),
    "CVE-2022-1471": ("raporty", ""), "CVE-2020-36518": ("raporty", ""), "CVE-2022-22965": ("sklep-api", ""),
    "CVE-2023-46604": ("kolejka", ""), "CVE-2022-26134": ("wiki", ""), "CVE-2024-4741": ("front", ""),
    "CVE-2025-26519": ("front", ""), "CVE-2023-42363": ("front", ""), "CVE-2023-4911": ("cache", "brak programów setuid w obrazie"),
    "CVE-2025-4517": ("panel", ""), "CVE-2025-31115": ("panel", ""), "CVE-2023-45853": ("panel", "not_affected: minizip nie występuje w zlib1g"),
    "CVE-2024-6387": ("bastion", ""), "CVE-2023-48795": ("bastion", ""), "CVE-2023-4966": ("brama-vpn", ""),
    "CVE-2024-3400": ("firewall", ""), "CVE-2024-21762": ("oddzial", ""), "CVE-2023-34362": ("pliki", ""),
    "CVE-2024-21413": ("stacje", ""), "CVE-2024-38063": ("stacje", ""), "CVE-2023-20198": ("router", ""),
    "CVE-2022-0778": ("front", ""),
}
SLA = {"P1": "72 h", "P2": "7 dni", "P3": "30 dni", "P4": "90 dni", "VEX": "zamknięcie z uzasadnieniem"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def cvss_of(rec):
    """Najlepsza ocena z rekordu: 4.0 > 3.1 > 3.0, najpierw CNA, potem ADP."""
    c = rec["containers"]
    found = {}
    for src, cont in [("CNA", c["cna"])] + [("ADP", a) for a in c.get("adp", [])]:
        for m in cont.get("metrics", []):
            for k in ("cvssV4_0", "cvssV3_1", "cvssV3_0"):
                if k in m and k not in found:
                    found[k] = (m[k]["baseScore"], m[k]["vectorString"], src)
    ssvc = {}
    for a in c.get("adp", []):
        for m in a.get("metrics", []):
            o = m.get("other", {})
            if o.get("type") == "ssvc":
                ssvc = {list(x)[0]: list(x.values())[0] for x in o["content"]["options"]}
    best = next((k for k in ("cvssV4_0", "cvssV3_1", "cvssV3_0") if k in found), None)
    return found, best, ssvc


def decide(x):
    """Polityka firmy: KEV i ekspozycja → P1; KEV lub aktywne wykorzystanie lub wysoki EPSS → P2; CVSS ≥ 7 → P3; reszta P4."""
    if x["uwaga"].startswith("not_affected"):
        return "VEX"
    if x["kev"] and (x["ekspozycja"] == "internet" or x["krytycznosc"] == "wysoka"):
        return "P1"
    if x["kev"] or x["ssvc"].get("Exploitation") == "active" or (x["epss"] >= 0.1 and x["ekspozycja"] == "internet"):
        return "P2"
    if (x["cvss"] or 0) >= 7:
        return "P3"
    return "P4"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    tmp = tempfile.mkdtemp(prefix="ns2208")
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", tmp, "cvss==3.6"], check=True, capture_output=True)
    sys.path.insert(0, tmp)
    from cvss import CVSS4  # noqa: E402

    kev = get(KEV)
    kv = {v["cveID"]: v for v in kev["vulnerabilities"]}
    ep = {d["cve"]: d for d in get(EPSS + ",".join(ITEMS))["data"]}
    rows = []
    for cve, (asset, note) in ITEMS.items():
        rec = get(CVE + cve)
        found, best, ssvc = cvss_of(rec)
        e = ep.get(cve, {})
        k = kv.get(cve)
        opis, expo, crit = ASSETS[asset]
        rows.append({"cve": cve, "zasob": asset, "opis_zasobu": opis, "ekspozycja": expo, "krytycznosc": crit, "uwaga": note,
                     "cvss": found[best][0] if best else None, "cvss_wersja": best.replace("cvssV", "").replace("_", ".") if best else "",
                     "wektor": found[best][1] if best else "", "cvss_zrodlo": found[best][2] if best else "",
                     "ma_v4": "cvssV4_0" in found, "v4": found.get("cvssV4_0", [None, ""])[1],
                     "epss": float(e.get("epss", 0)), "percentyl": float(e.get("percentile", 0)), "epss_data": e.get("date", ""),
                     "kev": bool(k), "kev_od": k["dateAdded"] if k else "", "kev_ransomware": k.get("knownRansomwareCampaignUse", "") if k else "",
                     "nazwa": (k or {}).get("vulnerabilityName", "") or rec["containers"]["cna"].get("title", "")[:90],
                     "ssvc": ssvc})
    for x in rows:
        x["priorytet"] = decide(x)
        x["sla"] = SLA[x["priorytet"]]
    order = {"P1": 0, "P2": 1, "P3": 2, "P4": 3, "VEX": 4}
    pol = sorted(rows, key=lambda x: (order[x["priorytet"]], -x["epss"], -(x["cvss"] or 0)))
    cv = sorted(rows, key=lambda x: (-(x["cvss"] or 0), x["cve"]))
    for i, x in enumerate(pol):
        x["miejsce_polityka"] = i + 1
    for i, x in enumerate(cv):
        x["miejsce_cvss"] = i + 1

    # korelacja rang Spearmana CVSS i EPSS (bez wiązań w EPSS — rangi średnie)
    def ranks(vals):
        s = sorted(range(len(vals)), key=lambda i: vals[i])
        r = [0.0] * len(vals)
        i = 0
        while i < len(s):
            j = i
            while j + 1 < len(s) and vals[s[j + 1]] == vals[s[i]]:
                j += 1
            for k in range(i, j + 1):
                r[s[k]] = (i + j) / 2 + 1
            i = j + 1
        return r
    a, bb = ranks([x["cvss"] or 0 for x in rows]), ranks([x["epss"] for x in rows])
    n = len(rows)
    ma, mb = sum(a) / n, sum(bb) / n
    rho = sum((p - ma) * (q - mb) for p, q in zip(a, bb)) / (sum((p - ma) ** 2 for p in a) * sum((q - mb) ** 2 for q in bb)) ** 0.5

    # CVSS 4.0: B → BT → BTE dla rekordów z wektorem 4.0 oraz dla Log4Shell z wektorem przeliczonym przez autora labu
    v4 = [(x["cve"], x["v4"], "CNA") for x in rows if x["ma_v4"]]
    v4.append(("CVE-2023-4911", "CVSS:4.0/AV:L/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", "przeliczenie autora labu z 3.1"))
    v4.append(("CVE-2021-44228", "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:H/SI:H/SA:H", "przeliczenie autora labu z 3.1"))
    calc = []
    by = {x["cve"]: x for x in rows}
    for cve, vec, src in v4:
        x = by[cve]
        base = vec.split("/E:")[0] if "/E:" in vec else vec
        e = "A" if x["kev"] else "P"
        lvl = {"wysoka": "H", "średnia": "M", "niska": "L"}[x["krytycznosc"]]
        env = f"/CR:{lvl}/IR:{lvl}/AR:{lvl}" + ("/MAV:A" if x["ekspozycja"] != "internet" and "/AV:N" in base else "")
        s = [CVSS4(base).base_score, CVSS4(base + f"/E:{e}").base_score, CVSS4(base + f"/E:{e}" + env).base_score]
        calc.append({"cve": cve, "zasob": x["zasob"], "wektor": base, "zrodlo": src, "E": e, "srodowisko": env.lstrip("/"),
                     "B": float(s[0]), "BT": float(s[1]), "BTE": float(s[2]), "BT_nieznane_U": float(CVSS4(base + "/E:U").base_score),
                     "nomenklatura": ["CVSS-B", "CVSS-BT", "CVSS-BTE"]})

    top10 = lambda xs: {x["cve"] for x in xs[:10]}
    out = {"kev_wersja": kev["catalogVersion"], "kev_liczba": kev["count"], "epss_data": rows[0]["epss_data"],
           "wiersze": pol, "spearman_cvss_epss": round(rho, 3), "wspolne_top10": len(top10(pol) & top10(cv)),
           "kev_w_zbiorze": sum(x["kev"] for x in rows), "cvss9_poza_kev": sorted(x["cve"] for x in rows if (x["cvss"] or 0) >= 9 and not x["kev"]),
           "epss_ponad_10": sum(x["epss"] >= 0.1 for x in rows), "liczby_priorytetow": {p: sum(x["priorytet"] == p for x in rows) for p in order},
           "cvss4": calc, "ssvc_dostepne": sum(bool(x["ssvc"]) for x in rows)}
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
