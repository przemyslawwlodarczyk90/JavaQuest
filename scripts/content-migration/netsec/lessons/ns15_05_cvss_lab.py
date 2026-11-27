"""Lab 15/05: klasy podatności i ocena CVSS v3.1 — kalkulator zgodny ze specyfikacją FIRST.

Implementacja wzorów z CVSS v3.1 Specification §7 (wagi metryk, Roundup z dodatku A) i
sprawdzenie na wektorach z NVD: Log4Shell (10.0), Spring4Shell (9.8), Heartbleed (7.5),
Dirty Pipe (7.8). Do tego typowe klasy podatności aplikacji Java ocenione wektorem bazowym
i priorytet: CVSS + obecność w CISA KEV + ekspozycja (prosty model decyzyjny w duchu SSVC).
Uruchom: python -I ns15_05_cvss_lab.py [--json]
"""
import json
import math
import sys

W = {
    "AV": {"N": 0.85, "A": 0.62, "L": 0.55, "P": 0.2},
    "AC": {"L": 0.77, "H": 0.44},
    "UI": {"N": 0.85, "R": 0.62},
    "CIA": {"H": 0.56, "L": 0.22, "N": 0.0},
}
PR_U = {"N": 0.85, "L": 0.62, "H": 0.27}
PR_C = {"N": 0.85, "L": 0.68, "H": 0.5}


def roundup(x):
    i = round(x * 100000)
    return i / 100000.0 if i % 10000 == 0 else (math.floor(i / 10000) + 1) / 10.0


def parse(vector):
    m = dict(p.split(":") for p in vector.split("/") if ":" in p and not p.startswith("CVSS"))
    return m


def score(vector):
    m = parse(vector)
    changed = m["S"] == "C"
    iss = 1 - (1 - W["CIA"][m["C"]]) * (1 - W["CIA"][m["I"]]) * (1 - W["CIA"][m["A"]])
    impact = 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 if changed else 6.42 * iss
    pr = (PR_C if changed else PR_U)[m["PR"]]
    expl = 8.22 * W["AV"][m["AV"]] * W["AC"][m["AC"]] * pr * W["UI"][m["UI"]]
    if impact <= 0:
        base = 0.0
    elif changed:
        base = roundup(min(1.08 * (impact + expl), 10))
    else:
        base = roundup(min(impact + expl, 10))
    return dict(iss=round(iss, 4), impact=round(impact, 4), expl=round(expl, 4), base=base)


def severity(s):
    return "brak" if s == 0 else "niska" if s < 4 else "średnia" if s < 7 else "wysoka" if s < 9 else "krytyczna"


KNOWN = {  # CVE: (opis, wektor, wynik w NVD)
    "CVE-2021-44228 Log4Shell": ("JNDI lookup w Log4j 2 → zdalne wykonanie kodu", "AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", 10.0),
    "CVE-2022-22965 Spring4Shell": ("data binding w Spring MVC na JDK 9+ → RCE", "AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", 9.8),
    "CVE-2014-0160 Heartbleed": ("odczyt poza buforem w OpenSSL", "AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N", 7.5),
    "CVE-2022-0847 Dirty Pipe": ("lokalna eskalacja w jądrze Linux", "AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H", 7.8),
}
CLASSES = {  # klasa podatności w aplikacji Atlas: wektor bazowy (ocena zespołu)
    "SQL injection w wyszukiwarce (bez logowania)": "AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N",
    "IDOR: faktura innego klienta (zalogowany)": "AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N",
    "Stored XSS w komentarzu zgłoszenia": "AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:L/A:N",
    "SSRF do metadanych chmury": "AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:N/A:N",
    "XXE w imporcie XML (zalogowany)": "AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N",
    "ReDoS w walidacji e-mail": "AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H",
    "Path traversal w pobieraniu pliku": "AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N",
    "CSRF zmiany adresu e-mail": "AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:H/A:N",
}
BACKLOG = [  # podatność, wektor, w KEV, wystawiona do Internetu
    ("Log4Shell w starym serwisie raportów", KNOWN["CVE-2021-44228 Log4Shell"][1], True, True),
    ("Dirty Pipe na węźle CI", KNOWN["CVE-2022-0847 Dirty Pipe"][1], True, False),
    ("ReDoS w walidacji e-mail", CLASSES["ReDoS w walidacji e-mail"], False, True),
    ("Stored XSS w komentarzu", CLASSES["Stored XSS w komentarzu zgłoszenia"], False, True),
    ("Heartbleed w urządzeniu w sieci zarządzania", KNOWN["CVE-2014-0160 Heartbleed"][1], True, False),
]


def decision(base, kev, exposed):
    if kev and exposed:
        return "natychmiast (≤ 48 h)"
    if kev or (base >= 9 and exposed):
        return "pilnie (≤ 7 dni)"
    if base >= 7 or exposed:
        return "zaplanowane (≤ 30 dni)"
    return "w cyklu (≤ 90 dni)"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    known = {k: dict(desc=d, vector=v, nvd=n, **score(v)) for k, (d, v, n) in KNOWN.items()}
    for k, r in known.items():
        assert r["base"] == r["nvd"], (k, r["base"], r["nvd"])
    classes = {k: dict(vector=v, **score(v), sev=severity(score(v)["base"])) for k, v in CLASSES.items()}
    backlog = [dict(name=n, vector=v, base=score(v)["base"], kev=k, exposed=e, decision=decision(score(v)["base"], k, e)) for n, v, k, e in BACKLOG]
    exp = {k: c["base"] for k, c in classes.items()}
    assert exp == {"SQL injection w wyszukiwarce (bez logowania)": 9.1, "IDOR: faktura innego klienta (zalogowany)": 6.5,
                   "Stored XSS w komentarzu zgłoszenia": 5.4, "SSRF do metadanych chmury": 8.6, "XXE w imporcie XML (zalogowany)": 6.5,
                   "ReDoS w walidacji e-mail": 7.5, "Path traversal w pobieraniu pliku": 6.5, "CSRF zmiany adresu e-mail": 6.5}, exp
    assert [b["decision"][:5] for b in backlog] == ["natyc", "pilni", "zapla", "zapla", "pilni"]
    out = dict(known=known, classes=classes, backlog=backlog, roundup_examples={"4.02": roundup(4.02), "4.0": roundup(4.0), "4.000001": roundup(4.000001)})
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, r in known.items():
        print(f"{k:30} {r['vector']:38} ISS {r['iss']:.4f} Imp {r['impact']:.4f} Expl {r['expl']:.4f} → {r['base']} (NVD {r['nvd']})")
    print()
    for k, c in classes.items():
        print(f"{c['base']:>4} {c['sev']:9} {k:46} {c['vector']}")
    print()
    for b in backlog:
        print(f"{b['base']:>4} KEV={'T' if b['kev'] else 'N'} Internet={'T' if b['exposed'] else 'N'} → {b['decision']:24} {b['name']}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
