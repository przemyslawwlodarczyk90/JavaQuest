"""Walidator polityk sieci jako kodu (etap CI przed jakimkolwiek kontaktem z urządzeniami).

P1 VLAN 2–4094 bez zarezerwowanych 1002–1005, P2 unikalne ID i nazwy VLAN, P3 nazwy WIELKIMI literami,
P4 każda ACL kończy się jawnym „deny ip any any log”, P5 zakaz „permit ip any any” i „permit ip any …” w ACL,
P6 MGMT-IN dopuszcza tylko sieć zarządzania 10.10.0.0/16 (lub hosty 10.10.x.x) i porty 22, 830, 161.
Kod wyjścia 1 przy naruszeniach; wynik w JSON.
"""
import json
import re
import sys

import yaml

D = yaml.safe_load(open("group_vars/routers/main.yml"))
v = []
ids, names = set(), set()
for x in D["vlans"]:
    if not 2 <= x["id"] <= 4094 or 1002 <= x["id"] <= 1005:
        v.append(("P1", f"VLAN {x['id']} poza zakresem 2–4094 lub zarezerwowany (1002–1005)"))
    if x["id"] in ids or x["name"] in names:
        v.append(("P2", f"powtórzony VLAN {x['id']} / {x['name']}"))
    ids.add(x["id"]); names.add(x["name"])
    if not re.fullmatch(r"[A-Z0-9_-]{1,32}", x["name"]):
        v.append(("P3", f"nazwa VLAN {x['id']} „{x['name']}” niezgodna ze standardem"))
for name, entries in D["acls"].items():
    if not entries or entries[-1] != "deny ip any any log":
        v.append(("P4", f"{name}: ostatni wpis musi być „deny ip any any log”"))
    for e in entries:
        if re.match(r"permit ip any ", e):
            v.append(("P5", f"{name}: zbyt szeroka reguła „{e}”"))
for e in D["acls"].get("MGMT-IN", []):
    if e.startswith("permit"):
        src_ok = re.search(r" (10\.10\.0\.0 0\.0\.255\.255|host 10\.10\.\d+\.\d+) ", e)
        port_ok = re.search(r" eq (22|830|161)$", e)
        if not (src_ok and port_ok):
            v.append(("P6", f"MGMT-IN: niedozwolony wpis „{e}”"))
res = dict(ok=not v, violations=[dict(rule=r, msg=m) for r, m in v], vlans=len(D["vlans"]), acl_entries=sum(len(e) for e in D["acls"].values()))
print(json.dumps(res, ensure_ascii=False))
sys.exit(0 if res["ok"] else 1)
