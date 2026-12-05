"""Walidator checklisty bezpieczeństwa przełącznika dostępowego (Cisco IOS) — lab 20/03.
Parsuje konfigurację tekstową na sekcję globalną i bloki interfejsów, ocenia reguły i zwraca JSON z wynikiem.
Użycie: python3 checklist.py PLIK.cfg"""
import json
import re
import sys


def parse(text):
    glob, ifs, cur = [], {}, None
    for raw in text.splitlines():
        line = raw.rstrip()
        if line.startswith("interface "):
            cur = line.split(None, 1)[1]
            ifs[cur] = []
        elif line.startswith(" ") and cur:
            ifs[cur].append(line.strip())
        elif line.startswith("!") or not line.strip():
            cur = None
        elif not line.startswith(" "):
            cur = None
            glob.append(line.strip())
    return glob, ifs


def role(lines):
    d = " ".join(lines).lower()
    if "switchport mode trunk" in d:
        return "trunk"
    if "unused" in d or not lines:
        return "unused"
    return "access"


def check(text):
    g, ifs = parse(text)
    G = "\n".join(g)
    res = []

    def add(scope, rule, ok, why):
        res.append({"zakres": scope, "regula": rule, "ok": bool(ok), "dlaczego": why})

    add("global", "VTP transparent/off", re.search(r"^vtp mode (transparent|off)", G, re.M), "serwer VTP może nadpisać VLAN-y całej domeny")
    add("global", "CDP wyłączone (lub tylko na uplinkach)", re.search(r"^no cdp run", G, re.M), "CDP ujawnia model, IOS, adresy")
    add("global", "BPDU guard domyślnie na portfast", re.search(r"spanning-tree portfast bpduguard default", G), "obce przełączniki/BPDU na portach stacji")
    add("global", "VLAN czarnej dziury istnieje", re.search(r"^vlan 999", G, re.M), "porty nieużywane i native VLAN poza ruchem")
    add("global", "znakowanie native VLAN", re.search(r"^vlan dot1q tag native", G, re.M), "eliminuje double tagging na trunkach")
    for name, lines in ifs.items():
        d = "\n".join(lines)
        r = role(lines)
        if r == "trunk":
            add(name, "trunk: DTP wyłączone (nonegotiate)", "switchport nonegotiate" in d, "switch spoofing przez DTP")
            nat = re.search(r"switchport trunk native vlan (\d+)", d)
            add(name, "trunk: native VLAN nieużywany (≠1, ≠VLAN użytkowników)", nat and nat.group(1) not in ("1", "10", "20"), "double tagging z VLAN użytkowników")
            add(name, "trunk: jawna lista dozwolonych VLAN", re.search(r"switchport trunk allowed vlan \d", d), "domyślnie wszystkie VLAN-y na trunku")
        elif r == "unused":
            add(name, "nieużywany: shutdown", re.search(r"^shutdown$", d, re.M), "wolny port = wejście do sieci")
            add(name, "nieużywany: VLAN czarnej dziury", "switchport access vlan 999" in d, "port po włączeniu nie trafia do produkcji")
        else:
            add(name, "dostęp: tryb access jawnie", "switchport mode access" in d, "dynamic auto/desirable negocjuje trunk")
            add(name, "dostęp: DTP wyłączone", "switchport nonegotiate" in d, "switch spoofing")
            add(name, "dostęp: nie VLAN 1", re.search(r"switchport access vlan (?!1\b)\d+", d), "VLAN 1 = domyślny, native, zarządzanie")
            add(name, "dostęp: port security", "switchport port-security" in d, "zalewanie MAC, obce urządzenia (20/02)")
            add(name, "dostęp: BPDU guard", "bpduguard enable" in d or "bpduguard default" in G, "obce BPDU, pętle")
            add(name, "dostęp: storm control", "storm-control broadcast" in d, "burze rozgłoszeniowe")
    ok = sum(1 for x in res if x["ok"])
    return {"ok": ok, "total": len(res), "fails": [x for x in res if not x["ok"]], "all": res}


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(check(open(sys.argv[1], encoding="utf-8").read()), ensure_ascii=False))
