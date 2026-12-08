"""Detekcja tunelu DNS w logu resolvera unbound (lab 20/04): dla par (klient, domena rejestrowana) liczy liczbę zapytań,
unikalnych nazw, średnią długość pierwszej etykiety i entropię Shannona. Użycie: detect.py UNBOUND_LOG"""
import json
import math
import re
import statistics
import sys
from collections import Counter, defaultdict

Q = re.compile(r"info: (\d+\.\d+\.\d+\.\d+) (\S+)\. (\S+) IN")


def entropy(s):
    c = Counter(s)
    return -sum(v / len(s) * math.log2(v / len(s)) for v in c.values()) if s else 0.0


per = defaultdict(list)
total = 0
for line in open(sys.argv[1], encoding="utf-8", errors="replace"):
    m = Q.search(line)
    if not m:
        continue
    total += 1
    client, name, qtype = m.groups()
    parts = name.lower().split(".")
    dom = ".".join(parts[-2:])
    per[(client, dom)].append((parts[0], qtype))
rows = []
for (client, dom), qs in per.items():
    labels = [l for l, _ in qs]
    row = {"client": client, "domain": dom, "queries": len(qs), "unique": len(set(labels)),
           "avg_len": round(statistics.mean(len(l) for l in labels), 1),
           "avg_entropy": round(statistics.mean(entropy(l) for l in labels), 2),
           "txt_share": round(sum(1 for _, t in qs if t == "TXT") / len(qs), 2)}
    row["alert"] = row["queries"] >= 30 and row["unique"] / row["queries"] > 0.9 and row["avg_len"] > 30 and row["avg_entropy"] > 3.5
    rows.append(row)
rows.sort(key=lambda r: -r["queries"])
print(json.dumps({"total_queries": total, "pairs": rows, "alerts": [r for r in rows if r["alert"]]}))
