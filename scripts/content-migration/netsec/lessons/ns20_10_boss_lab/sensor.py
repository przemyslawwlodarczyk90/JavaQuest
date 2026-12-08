"""Boss 20/10: sześć detekcji na tekstowym eksporcie tcpdump, logu unbound i access logu Nginx."""
import json
import math
import re
import sys
from collections import Counter, defaultdict

arp, ports, bypass, tls_other = defaultdict(set), defaultdict(set), Counter(), Counter()
RESOLVER, WEB, NS = "10.80.0.80", "10.80.0.80", "10.80.0.80"
for l in open(sys.argv[1]):
    m = re.search(r"Reply (\S+) is-at (\S+),", l)
    if m:
        arp[m[1]].add(m[2])
    m = re.search(r"(\d+\.\d+\.\d+\.\d+)\.\d+ > (\d+\.\d+\.\d+\.\d+)\.(\d+):", l)
    if not m:
        continue
    src, dst, p = m[1], m[2], int(m[3])
    if "Flags [S]" in l:
        ports[src, dst].add(p)
        if p == 443 and dst != WEB:
            tls_other[src, dst] += 1
    elif p == 53 and dst != RESOLVER and src != RESOLVER:
        bypass[src, dst] += 1


def ent(s):
    return -sum(v / len(s) * math.log2(v / len(s)) for v in Counter(s).values())


names = defaultdict(set)
for l in open(sys.argv[2]):
    m = re.search(r"info: (\S+) (\S+)\. \S+ IN", l)
    if m:
        lab, dom = m[2].split(".")[0], ".".join(m[2].split(".")[-2:])
        if len(lab) > 30 and ent(lab) > 3.5:
            names[m[1], dom].add(lab)
req = Counter((l.split()[0], l.split("[")[1][:20]) for l in open(sys.argv[3]) if "/report" in l)
out = {
    "arp": sorted(ip for ip, m in arp.items() if ip == "10.80.0.1" and m - {sys.argv[4]}),
    "tunnel": sorted(f"{c}→{d}" for (c, d), s in names.items() if len(s) >= 30),
    "bypass": sorted(f"{s}→{d} ({n})" for (s, d), n in bypass.items()),
    "scan": sorted(f"{s}→{d} ({len(p)} portów)" for (s, d), p in ports.items() if len(p) >= 15),
    "tls": sorted(f"{s}→{d}:443" for s, d in tls_other),
    "l7": sorted({ip for (ip, _), n in req.items() if n >= 25}),
}
print(json.dumps(out, ensure_ascii=False))
