"""Lab 23/01: OWASP Top 10:2025 na danych — tabele kategorii i listy CWE z repozytorium OWASP oraz katalog CISA KEV.

1. Pobiera 10 plików kategorii z https://github.com/OWASP/Top10 (2025/docs/en): tabela wyników i lista mapowanych CWE.
2. Pobiera katalog KEV i przypisuje każdą pozycję do kategorii Top 10 po polu cwes (pozycja może trafić do kilku albo
   do żadnej — np. błędy pamięci CWE-787 nie należą do Top 10 aplikacji webowych).
3. Sprawdza klucz ćwiczenia „15 opisów błędów → kategoria”: CWE każdego opisu musi być na liście CWE danej kategorii.
Uruchom: python -I ns23_01_owasp_lab.py [--json]   (internet: GitHub raw i cisa.gov; ogólny User-Agent)
"""
import collections
import json
import re
import sys
import urllib.request

BASE = "https://raw.githubusercontent.com/OWASP/Top10/master/2025/docs/en/"
FILES = ["A01_2025-Broken_Access_Control", "A02_2025-Security_Misconfiguration", "A03_2025-Software_Supply_Chain_Failures",
         "A04_2025-Cryptographic_Failures", "A05_2025-Injection", "A06_2025-Insecure_Design", "A07_2025-Authentication_Failures",
         "A08_2025-Software_or_Data_Integrity_Failures", "A09_2025-Security_Logging_and_Alerting_Failures",
         "A10_2025-Mishandling_of_Exceptional_Conditions"]
KEV = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
COLS = ["cwe_liczba", "max_incydencja", "sr_incydencja", "max_pokrycie", "sr_pokrycie", "sr_exploit", "sr_impact", "wystapienia", "cve"]
JAVA_VENDORS = {"Apache", "Oracle", "VMware", "Atlassian", "Jenkins", "Progress", "Red Hat", "Liferay", "Adobe"}
# ćwiczenie: (opis, CWE, oczekiwana kategoria)
EXERCISE = [
    ("Klient zmienia orderId w URL i widzi cudze zamówienie", "CWE-639", "A01"),
    ("Aplikacja pobiera URL podany przez użytkownika i trafia w 169.254.169.254", "CWE-918", "A01"),
    ("Actuator /env dostępny bez logowania w produkcji", "CWE-16", "A02"),
    ("Zapytanie JPQL sklejane z parametrem sortowania", "CWE-89", "A05"),
    ("Hasła w bazie jako SHA-1 bez soli", "CWE-916", "A04"),
    ("Biblioteka z pom.xml ma znaną podatność i nikt jej nie aktualizuje", "CWE-1104", "A03"),
    ("Brak limitu prób logowania", "CWE-307", "A07"),
    ("Sesja nie jest unieważniana po zmianie hasła", "CWE-613", "A07"),
    ("Deserializacja obiektów Javy z ciasteczka", "CWE-502", "A08"),
    ("Komentarz w HTML zawiera hasło do bazy testowej", "CWE-615", "A01"),
    ("Logi nie zawierają nieudanych logowań", "CWE-778", "A09"),
    ("Do logu trafia numer karty płatniczej", "CWE-532", "A09"),
    ("Wyjątek w filtrze autoryzacji powoduje przepuszczenie żądania", "CWE-636", "A10"),
    ("Stack trace z wersjami bibliotek w odpowiedzi 500", "CWE-209", "A10"),
    ("Kupon rabatowy można użyć wielokrotnie równoległymi żądaniami", "CWE-362", "A06"),
]


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (lab-client)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8")


def num(s):
    s = s.strip().replace(",", "").replace("%", "")
    return float(s) if "." in s else int(s)


def category(name):
    md = get(BASE + name + ".md")
    title = re.search(r"#\s+(A\d\d):2025 ([^!\n]+)", md)
    cells = re.findall(r"<td>\s*([^<]*?)\s*</td>", md.split("## Score table")[1].split("</table>")[0])
    vals = dict(zip(COLS, (num(c) for c in cells[len(COLS):2 * len(COLS)])))
    cwes = sorted(set(re.findall(r"\[CWE-(\d+)", md.split("List of Mapped CWEs")[1])), key=int)
    return {"id": title.group(1), "nazwa": title.group(2).strip(), **vals, "cwe": ["CWE-" + c for c in cwes]}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    cats = [category(f) for f in FILES]
    cwe2cat = collections.defaultdict(list)
    for c in cats:
        for w in c["cwe"]:
            cwe2cat[w].append(c["id"])
    multi = {w: v for w, v in cwe2cat.items() if len(v) > 1}
    kev = json.loads(get(KEV))
    vulns = kev["vulnerabilities"]
    dist, unm_cwe, java = collections.Counter(), collections.Counter(), collections.Counter()
    no_cwe = unmapped = 0
    java_examples = []
    for v in vulns:
        cw = [c for c in v.get("cwes") or [] if c.startswith("CWE-")]
        if not cw:
            no_cwe += 1
            continue
        hit = sorted({k for c in cw for k in cwe2cat.get(c, [])})
        if not hit:
            unmapped += 1
            unm_cwe.update(cw)
        for k in hit:
            dist[k] += 1
        if v["vendorProject"] in JAVA_VENDORS and hit:
            java.update(hit)
            if len(java_examples) < 400:
                java_examples.append({"cve": v["cveID"], "dostawca": v["vendorProject"], "produkt": v["product"], "kat": hit, "cwe": cw})
    ex = []
    for desc, cwe, exp in EXERCISE:
        ok = exp in cwe2cat.get(cwe, [])
        ex.append({"opis": desc, "cwe": cwe, "kategoria": exp, "na_liscie": ok, "inne": [k for k in cwe2cat.get(cwe, []) if k != exp]})
    out = {
        "kategorie": cats, "cwe_razem": len(cwe2cat), "cwe_w_wielu": multi,
        "kev_liczba": len(vulns), "kev_wersja": kev.get("catalogVersion", ""), "kev_bez_cwe": no_cwe, "kev_poza_top10": unmapped,
        "kev_w_top10": len(vulns) - no_cwe - unmapped, "kev_rozklad": dict(sorted(dist.items())),
        "kev_poza_top10_cwe": unm_cwe.most_common(8), "kev_java_rozklad": dict(sorted(java.items())),
        "kev_java_przyklady": [x for x in java_examples if x["produkt"] in ("Log4j2", "Log4j", "Struts", "ActiveMQ", "Spring Framework",
                                                                              "Confluence Server and Data Center", "Commons Text", "OFBiz", "Tomcat")][:12],
        "cwiczenie": ex, "cwiczenie_ok": sum(1 for x in ex if x["na_liscie"]),
    }
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
