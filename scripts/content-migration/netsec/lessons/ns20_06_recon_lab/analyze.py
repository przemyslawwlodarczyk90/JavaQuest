"""Lab 20/06: alarmy Suricaty i detektor przepływów (różne porty docelowe na parę źródło–cel, próg 15) z eve.json."""
import json
import sys
from collections import Counter, defaultdict

alerts, ports, flows = Counter(), defaultdict(set), Counter()
for line in open(sys.argv[1], encoding="utf-8"):
    e = json.loads(line)
    if e["event_type"] == "alert":
        alerts[str(e["alert"]["signature_id"])] += 1
    elif e["event_type"] == "flow" and e["proto"] == "TCP":
        k = e["src_ip"] + ">" + e["dest_ip"]
        ports[k].add(e["dest_port"])
        flows[k] += 1
pairs = [{"pair": k, "flows": flows[k], "ports": len(v), "scan": len(v) >= 15} for k, v in ports.items()]
print(json.dumps({"alerts": alerts, "pairs": pairs, "seconds": round(float(sys.argv[3]) - float(sys.argv[2]), 2)}))
