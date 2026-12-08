"""Lab 20/09: reguły ruchu bocznego na logach JSON Zeeka. Użycie: analyze.py BASE ATTACK SEG ENC (katalogi logów)."""
import json
import os
import sys

ADMIN_PORTS = {22, 135, 445, 3389, 5985, 5986}
WS = {"10.70.0.11", "10.70.0.12", "10.70.0.13"}
ADM = {"10.70.0.5"}


def log(d, name):
    p = os.path.join(d, name + ".log")
    return [json.loads(x) for x in open(p, encoding="utf-8")] if os.path.exists(p) else []


def pairs(d):
    return {(c["id.orig_h"], c["id.resp_h"], c["id.resp_p"]) for c in log(d, "conn") if c["id.resp_p"] in ADMIN_PORTS and c["conn_state"] not in ("REJ", "S0", "RSTOS0")}


def rules(d, base):
    r = {"stacja→stacja": set(), "nowa para admin": set(), "zapis EXE do ADMIN$": set(), "zdalna usługa (svcctl)": set()}
    for s, t, p in pairs(d):
        if s in WS and t in WS:
            r["stacja→stacja"].add(f"{s}→{t}:{p}")
        if (s, t, p) not in base:
            r["nowa para admin"].add(f"{s}→{t}:{p}")
    for f in log(d, "smb_files"):
        if "ADMIN$" in f.get("path", "").upper() and f.get("name", "").lower().endswith((".exe", ".dll", ".ps1", ".bat")):
            r["zapis EXE do ADMIN$"].add(f"{f['id.orig_h']}→{f['id.resp_h']} {f['name']}")
    for x in log(d, "dce_rpc"):
        if x.get("endpoint") == "svcctl" and x["id.orig_h"] not in ADM and x.get("operation", "").startswith(("CreateService", "StartService", "OpenSCManager")):
            r["zdalna usługa (svcctl)"].add(f"{x['id.orig_h']}→{x['id.resp_h']} {x['operation']}")
    return {k: sorted(v) for k, v in r.items()}


b, a, s, e = sys.argv[1:5]
base = pairs(b)
pick = lambda d, n, keys: [{k: x.get(k) for k in keys} for x in log(d, n)]
print(json.dumps({
    "base": sorted("→".join(p[:2]) + ":%d" % p[2] for p in base),
    "rules": {"BASE": rules(b, base), "ATTACK": rules(a, base), "SEG": rules(s, base), "ENC": rules(e, base)},
    "conn": {n: len(log(d, "conn")) for n, d in (("BASE", b), ("ATTACK", a), ("SEG", s))},
    "smb_files": pick(a, "smb_files", ["id.orig_h", "id.resp_h", "action", "path", "name", "size"]),
    "dce_rpc": pick(a, "dce_rpc", ["id.orig_h", "id.resp_h", "named_pipe", "endpoint", "operation"]),
    "ntlm": pick(a, "ntlm", ["id.orig_h", "id.resp_h", "username", "success"]),
    "rdp": pick(a, "rdp", ["id.orig_h", "id.resp_h", "cookie", "result"]),
    "ssh": pick(a, "ssh", ["id.orig_h", "id.resp_h", "auth_success", "client"]),
    "http": pick(a, "http", ["id.orig_h", "id.resp_h", "method", "uri", "user_agent", "status_code"]),
    "rej": sum(c["conn_state"] == "REJ" for c in log(s, "conn")),
}, ensure_ascii=False))
