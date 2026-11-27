"""Lab 15/06: modelowanie zagrożeń — DFD usługi raportów Atlas, STRIDE-per-element i ATT&CK.

Model: elementy diagramu przepływu danych (encje zewnętrzne, procesy, magazyny, przepływy),
granice zaufania i reguły STRIDE-per-element (Microsoft SDL): encja zewnętrzna S, R; proces
S, T, R, I, D, E; magazyn T, I, D (+ R dla magazynu z logami); przepływ T, I, D — tylko dla
przepływów przecinających granicę zaufania. Każde zagrożenie dostaje właściwość bezpieczeństwa,
przykładową technikę MITRE ATT&CK, zabezpieczenie i status z rejestru. Liczymy zagrożenia,
otwarte pozycje i pokrycie.
Uruchom: python -I ns15_06_stride_lab.py [--json]
"""
import json
import sys

ELEMENTS = {
    "Użytkownik (przeglądarka)": ("encja", "Internet"),
    "Partner płatności": ("encja", "partner"),
    "Brama API": ("proces", "DMZ"),
    "Reports API (Spring Boot)": ("proces", "aplikacja"),
    "Worker eksportu": ("proces", "aplikacja"),
    "PostgreSQL": ("magazyn", "dane"),
    "Bucket raportów": ("magazyn", "dane"),
    "Dziennik audytu": ("magazyn-log", "dane"),
}
FLOWS = [
    ("Użytkownik (przeglądarka)", "Brama API", "HTTPS żądania i JWT"),
    ("Brama API", "Reports API (Spring Boot)", "HTTP wewnętrzne"),
    ("Reports API (Spring Boot)", "PostgreSQL", "JDBC zapytania"),
    ("Reports API (Spring Boot)", "Worker eksportu", "kolejka zadań"),
    ("Worker eksportu", "Bucket raportów", "zapis CSV"),
    ("Partner płatności", "Reports API (Spring Boot)", "webhook płatności"),
    ("Reports API (Spring Boot)", "Dziennik audytu", "zdarzenia audytu"),
    ("Worker eksportu", "PostgreSQL", "odczyt danych raportu"),
]
RULES = {"encja": "SR", "proces": "STRIDE", "magazyn": "TID", "magazyn-log": "TRID", "przepływ": "TID"}
PROPERTY = {"S": "uwierzytelnienie", "T": "integralność", "R": "niezaprzeczalność", "I": "poufność", "D": "dostępność", "E": "autoryzacja"}
ATTACK = {"S": "T1078 Valid Accounts", "T": "T1565 Data Manipulation", "R": "T1070 Indicator Removal",
          "I": "T1530 Data from Cloud Storage / T1040 Network Sniffing", "D": "T1499 Endpoint Denial of Service",
          "E": "T1068 Exploitation for Privilege Escalation"}
CONTROL = {"S": "MFA, mTLS, podpis webhooka", "T": "TLS, podpisy, uprawnienia zapisu", "R": "audyt z łańcuchem skrótów",
           "I": "szyfrowanie, autoryzacja rekordów, bucket prywatny", "D": "limity, autoskalowanie, kolejki", "E": "najmniejsze uprawnienia, łatanie"}
# Rejestr: (element, litera) → status; brak wpisu = otwarte
REGISTER = {
    ("Użytkownik (przeglądarka)", "S"): "ograniczone", ("Użytkownik (przeglądarka)", "R"): "ograniczone",
    ("Brama API", "S"): "ograniczone", ("Brama API", "D"): "ograniczone", ("Brama API", "T"): "ograniczone",
    ("Reports API (Spring Boot)", "E"): "ograniczone", ("Reports API (Spring Boot)", "I"): "ograniczone",
    ("Reports API (Spring Boot)", "S"): "ograniczone", ("PostgreSQL", "I"): "ograniczone", ("PostgreSQL", "T"): "ograniczone",
    ("Dziennik audytu", "T"): "ograniczone",
    ("przepływ: Użytkownik (przeglądarka) → Brama API", "I"): "ograniczone", ("przepływ: Użytkownik (przeglądarka) → Brama API", "T"): "ograniczone",
    ("Bucket raportów", "D"): "zaakceptowane",
}


def crosses(a, b):
    return ELEMENTS[a][1] != ELEMENTS[b][1]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    threats = []
    for name, (kind, zone) in ELEMENTS.items():
        for letter in RULES[kind]:
            threats.append((name, kind, letter))
    crossing = [(a, b, d) for a, b, d in FLOWS if crosses(a, b)]
    for a, b, d in crossing:
        for letter in RULES["przepływ"]:
            threats.append((f"przepływ: {a} → {b}", "przepływ", letter))
    rows = []
    for el, kind, letter in threats:
        status = REGISTER.get((el, letter), "otwarte")
        rows.append(dict(element=el, kind=kind, letter=letter, property=PROPERTY[letter], attack=ATTACK[letter],
                         control=CONTROL[letter], status=status))
    by_kind = {}
    for r in rows:
        by_kind[r["kind"]] = by_kind.get(r["kind"], 0) + 1
    by_letter = {l: sum(1 for r in rows if r["letter"] == l) for l in "STRIDE"}
    open_rows = [r for r in rows if r["status"] == "otwarte"]
    by_status = {s: sum(1 for r in rows if r["status"] == s) for s in ("ograniczone", "zaakceptowane", "otwarte")}
    open_by_el = {}
    for r in open_rows:
        open_by_el[r["element"]] = open_by_el.get(r["element"], 0) + 1
    worst = max(open_by_el.items(), key=lambda kv: (kv[1], kv[0]))
    assert len(crossing) == 7 and len(rows) == 4 + 18 + 6 + 4 + 21
    assert by_kind == {"encja": 4, "proces": 18, "magazyn": 6, "magazyn-log": 4, "przepływ": 21}
    assert by_status == {"ograniczone": 13, "zaakceptowane": 1, "otwarte": 39}, by_status
    out = dict(rows=rows, total=len(rows), crossing=[list(c) for c in crossing], flows=len(FLOWS), by_kind=by_kind,
               by_letter=by_letter, by_status=by_status, open_by_el=open_by_el, worst=list(worst),
               elements={k: list(v) for k, v in ELEMENTS.items()}, rules=RULES, attack=ATTACK, prop=PROPERTY)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(f"Elementy: {len(ELEMENTS)}, przepływy: {len(FLOWS)}, przez granice: {len(crossing)}")
    for a, b, d in crossing:
        print(f"  {a} ({ELEMENTS[a][1]}) → {b} ({ELEMENTS[b][1]}): {d}")
    print("Zagrożenia według typu elementu:", by_kind, "razem", len(rows))
    print("Według litery:", by_letter)
    print("Status:", by_status)
    print("Najwięcej otwartych:", worst)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
