"""Analiza logów zebranych przez kolektor (lab 19/02): JSONL z rsyslog → wykrycia ataków na SSH i nadużyć sudo.

Reguły (odpowiedniki reguł SIEM/Sigma dla Linuksa):
 - ssh_dictionary: z jednego IP >= 10 nieudanych prób, w tym loginy nieistniejące (Invalid user) — atak słownikowy;
 - ssh_spray: z jednego IP próby na >= 3 ISTNIEJĄCE konta, <= 2 próby na konto — password spray;
 - ssh_success_after_failures: udane logowanie z IP, które wcześniej miało >= 3 porażki — prawdopodobne przejęcie;
 - sudo_not_in_sudoers: próba sudo przez konto bez uprawnień — rekonesans po przejęciu.
"""
import json
import re
import sys
from collections import Counter, defaultdict

FAILED = re.compile(r"Failed password for (invalid user )?(\S+) from (\S+) port")
INVALID = re.compile(r"Invalid user (\S*) from (\S+) port")
ACCEPTED = re.compile(r"Accepted (password|publickey) for (\S+) from (\S+) port")
NOSUDO = re.compile(r"^\s*(\S+) : (?:user NOT in sudoers|.*command not allowed)")

rows = [json.loads(l) for l in open(sys.argv[1], encoding="utf-8") if l.strip()]
sev = Counter(r["facility"] + "." + r["severity"] for r in rows)
prog = Counter(r["program"] for r in rows)
ip = defaultdict(lambda: {"fail": 0, "invalid": 0, "users": Counter(), "valid_users": Counter(), "ok": [], "seq": []})
sudo_alerts, msgs = [], Counter()
for r in rows:
    m = r["msg"]
    if r["program"] == "sshd":
        f = FAILED.search(m)
        if f:
            d = ip[f.group(3)]
            d["fail"] += 1
            d["users"][f.group(2)] += 1
            if not f.group(1):
                d["valid_users"][f.group(2)] += 1
            d["seq"].append("F")
            msgs["Failed password"] += 1
            continue
        i = INVALID.search(m)
        if i:
            ip[i.group(2)]["invalid"] += 1
            msgs["Invalid user"] += 1
            continue
        a = ACCEPTED.search(m)
        if a:
            d = ip[a.group(3)]
            d["ok"].append(a.group(2))
            d["seq"].append("A:" + a.group(2))
            msgs["Accepted"] += 1
    if r["program"] == "sudo":
        s = NOSUDO.search(m)
        if s:
            sudo_alerts.append({"user": s.group(1), "msg": m.strip()[:160]})

alerts = []
per_ip = {}
for addr, d in sorted(ip.items()):
    per_ip[addr] = {"porazki": d["fail"], "invalid_user": d["invalid"], "rozne_loginy": len(d["users"]),
                    "istniejace_konta": len(d["valid_users"]), "sukcesy": d["ok"]}
    if d["fail"] >= 10 and d["invalid"] > 0:
        alerts.append({"regula": "ssh_dictionary", "ip": addr, "porazki": d["fail"], "loginy": len(d["users"])})
    if len(d["valid_users"]) >= 3 and max(d["valid_users"].values()) <= 2:
        alerts.append({"regula": "ssh_spray", "ip": addr, "konta": len(d["valid_users"]), "porazki": d["fail"]})
    fails = 0
    for s in d["seq"]:
        if s == "F":
            fails += 1
        elif fails >= 3:
            alerts.append({"regula": "ssh_success_after_failures", "ip": addr, "konto": s[2:], "porazki_przed": fails})
            break
for s in sudo_alerts:
    alerts.append({"regula": "sudo_not_in_sudoers", "konto": s["user"], "msg": s["msg"]})

print(json.dumps({"events": len(rows), "by_severity": dict(sev.most_common()), "by_program": dict(prog.most_common()),
                  "ssh_messages": dict(msgs), "per_ip": per_ip, "alerts": alerts}, ensure_ascii=False))
