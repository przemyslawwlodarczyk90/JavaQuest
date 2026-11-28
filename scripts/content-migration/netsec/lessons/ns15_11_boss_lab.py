"""Incident Lab 15/11 (Boss): model zagrożeń usługi Java „Atlas Payouts” przed wdrożeniem.

Przegląd architektury i konfiguracji nowej usługi wypłat (Spring Boot 3, PostgreSQL, Kafka,
webhook banku, panel operatora). Dziesięć ustaleń z przeglądu — każde ma element DFD,
kategorię STRIDE, wektor CVSS v3.1 (liczony kalkulatorem z lekcji 15/05), ekspozycję,
funkcję NIST CSF dla zabezpieczenia i koszt poprawki w dniach pracy.
Skrypt liczy wyniki CVSS, priorytety (reguły z 15/05 + kategoria FIPS 199 usługi z 15/01),
plan na dwa sprinty (pojemność 10 dni każdy, najpierw wymagane przed startem),
sumę ryzyka przed i po oraz decyzję „go / no-go” dla wdrożenia.
Uruchom: python -I ns15_11_boss_lab.py [--json]
"""
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cvss", os.path.join(HERE, "ns15_05_cvss_lab.py"))
cvss = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cvss)

FIPS = ("umiarkowany", "wysoki", "wysoki")  # C, I, A dla usługi wypłat
FINDINGS = [  # id, element, STRIDE, opis, wektor, Internet, CSF, dni
    ("F1", "webhook banku → API", "S", "webhook statusu wypłaty bez weryfikacji podpisu HMAC",
     "AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:H/A:N", True, "PR", 2),
    ("F2", "API wypłat", "E", "operator może zatwierdzić własny wniosek o wypłatę (brak SoD)",
     "AV:N/AC:L/PR:L/UI:N/S:U/C:N/I:H/A:N", True, "PR", 1),
    ("F3", "API wypłat", "I", "IDOR: GET /payouts/{id} bez sprawdzenia organizacji",
     "AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N", True, "PR", 1),
    ("F4", "Actuator", "I", "management.endpoints.web.exposure.include=* na porcie publicznym",
     "AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N", True, "PR", 0.5),
    ("F5", "konsument Kafka", "T", "deserializacja ObjectInputStream z tematu payouts.requests",
     "AV:A/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H", False, "PR", 3),
    ("F6", "dziennik audytu", "R", "zdarzenia zatwierdzeń w tej samej bazie, edytowalne przez aplikację",
     "AV:N/AC:L/PR:H/UI:N/S:U/C:N/I:H/A:N", False, "DE", 3),
    ("F7", "API wypłat", "D", "brak limitu rozmiaru eksportu CSV (OOM przy 2 mln rekordów)",
     "AV:N/AC:L/PR:L/UI:N/S:U/C:N/I:N/A:H", True, "PR", 1),
    ("F8", "SIEM", "R", "brak reguły na zatwierdzenia wypłat poza godzinami i serie odmów",
     "AV:N/AC:L/PR:L/UI:N/S:U/C:N/I:L/A:N", False, "DE", 2),
    ("F9", "kopie bazy", "D", "kopie bez testu odtworzenia, RPO nieznane",
     "AV:N/AC:H/PR:H/UI:N/S:U/C:N/I:N/A:H", False, "RC", 2),
    ("F10", "zależności", "E", "log4j-core 2.14.1 w module raportów (Log4Shell, CISA KEV)",
     "AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", True, "PR", 0.5),
]
KEV = {"F10"}
BLOCKERS_MIN = 7.0  # przed startem: wszystko ≥ 7,0 z ekspozycją w Internecie, KEV, oraz integralność wypłat (I:H)
SPRINT = 10


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    rows = []
    for fid, el, st, desc, vec, net, csf, days in FINDINGS:
        base = cvss.score(vec)["base"]
        dec = cvss.decision(base, fid in KEV, net)
        integrity_payout = "I:H" in vec and FIPS[1] == "wysoki"
        blocker = fid in KEV or (net and base >= BLOCKERS_MIN) or integrity_payout
        rows.append(dict(id=fid, element=el, stride=st, desc=desc, vector=vec, base=base, sev=cvss.severity(base),
                         internet=net, kev=fid in KEV, decision=dec, csf=csf, days=days, blocker=blocker))
    order = sorted(rows, key=lambda r: (not r["blocker"], not r["kev"], -r["base"], r["days"]))
    s1, s2, rest, used1, used2 = [], [], [], 0, 0
    for r in order:
        if used1 + r["days"] <= SPRINT:
            s1.append(r["id"]); used1 += r["days"]
        elif used2 + r["days"] <= SPRINT:
            s2.append(r["id"]); used2 += r["days"]
        else:
            rest.append(r["id"])
    blockers = [r["id"] for r in rows if r["blocker"]]
    total = round(sum(r["base"] for r in rows), 1)
    after1 = round(sum(r["base"] for r in rows if r["id"] not in s1), 1)
    go = all(b in s1 for b in blockers)
    by_stride = {l: sum(1 for r in rows if r["stride"] == l) for l in "STRIDE"}
    by_csf = {}
    for r in rows:
        by_csf[r["csf"]] = by_csf.get(r["csf"], 0) + 1
    scores = {r["id"]: r["base"] for r in rows}
    assert scores == {"F1": 7.5, "F2": 6.5, "F3": 6.5, "F4": 7.5, "F5": 8.0, "F6": 4.9, "F7": 6.5, "F8": 4.3, "F9": 4.4, "F10": 10.0}, scores
    assert blockers == ["F1", "F2", "F4", "F5", "F6", "F10"], blockers
    assert s1 == ["F10", "F5", "F4", "F1", "F2", "F6"] and s2 == ["F3", "F7", "F9", "F8"] and go, (s1, s2)
    out = dict(rows=rows, order=[r["id"] for r in order], s1=s1, s2=s2, rest=rest, used1=used1, used2=used2, blockers=blockers,
               total=total, after1=after1, go=go, by_stride=by_stride, by_csf=by_csf, fips="wysoki")
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for r in order:
        print(f"{r['id']:4} {r['base']:>4} {r['sev']:9} {r['stride']} {'BLOKER' if r['blocker'] else '      '} {r['decision']:24} {r['days']:>4} d  {r['desc']}")
    print(f"\nSprint 1 ({used1} d): {s1}\nSprint 2 ({used2} d): {s2}\nPoza: {rest}")
    print(f"Suma CVSS: {total} → po sprincie 1: {after1}; decyzja: {'GO' if go else 'NO-GO'}")
    print("STRIDE:", by_stride, "CSF:", by_csf)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
