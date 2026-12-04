"""Analiza domeny Samba AD z perspektywy obrońcy (lekcja 18/05) — uruchamiana w kontenerze z modułami Pythona Samby.

Czyta katalog bezpośrednio (SamDB, sesja systemowa): obiekty, członkostwa, userAccountControl, SPN, adminCount,
deskryptory bezpieczeństwa (SDDL). Buduje graf „kto może przejąć kogo” jak BloodHound: krawędzie MemberOf, GenericAll,
WriteDacl, WriteOwner, GenericWrite, AddMember (WriteProperty member), ForceChangePassword (CR reset hasła, także
dziedziczone z OU), DCSync (prawa replikacji) i szuka najkrótszych ścieżek od zwykłych użytkowników do grup Tier 0.
Wypisuje JSON.
"""
import collections
import json
import re

import ldb
from samba.auth import system_session
from samba.dcerpc import security
from samba.ndr import ndr_unpack
from samba.param import LoadParm
from samba.samdb import SamDB

lp = LoadParm(); lp.load_default()
db = SamDB(url="/var/lib/samba/private/sam.ldb", session_info=system_session(), lp=lp)
BASE = str(db.domain_dn())
DOMSID = str(db.get_domain_sid())

RESET_PW = "00299570-246d-11d0-a768-00aa006e0529"
MEMBER = "bf9679c0-0de6-11d0-a285-00aa003049e2"
USER_CLASS = "bf967aba-0de6-11d0-a285-00aa003049e2"
REPL = {"1131f6aa-9c07-11d1-f79f-00c04fc2dcd2": "GetChanges", "1131f6ad-9c07-11d1-f79f-00c04fc2dcd2": "GetChangesAll"}
TIER0 = ["Domain Admins", "Enterprise Admins", "Schema Admins", "Administrators", "Account Operators", "Backup Operators",
         "Server Operators", "Print Operators", "Group Policy Creator Owners", "DnsAdmins"]
SKIP_TRUSTEES = {"S-1-5-18", "S-1-5-32-544", "S-1-3-0", "S-1-5-10", "S-1-5-9", DOMSID + "-512", DOMSID + "-519", DOMSID + "-516", DOMSID + "-498", "S-1-5-32-548", "S-1-5-32-550"}
UAC = {0x2: "ACCOUNTDISABLE", 0x10000: "DONT_EXPIRE_PASSWORD", 0x80000: "TRUSTED_FOR_DELEGATION", 0x400000: "DONT_REQ_PREAUTH",
       0x1000000: "TRUSTED_TO_AUTH_FOR_DELEGATION", 0x20: "PASSWD_NOTREQD"}

res = db.search(BASE, scope=ldb.SCOPE_SUBTREE, expression="(|(objectClass=user)(objectClass=group)(objectClass=organizationalUnit)(objectClass=domainDNS)(objectClass=groupPolicyContainer))",
                attrs=["objectSid", "sAMAccountName", "name", "objectClass", "member", "userAccountControl", "servicePrincipalName",
                       "adminCount", "nTSecurityDescriptor", "distinguishedName", "pwdLastSet", "ms-DS-MachineAccountQuota", "gPLink", "displayName"],
                controls=["sd_flags:1:7"])
objs = {}
sid_of = {}
for m in res:
    dn = str(m.dn)
    cls = [str(x) for x in m["objectClass"]]
    kind = "domain" if "domainDNS" in cls else "ou" if "organizationalUnit" in cls else "gpo" if "groupPolicyContainer" in cls else "computer" if "computer" in cls else "group" if "group" in cls else "user"
    sid = str(ndr_unpack(security.dom_sid, m["objectSid"][0])) if "objectSid" in m else None
    name = str(m["sAMAccountName"][0]) if "sAMAccountName" in m else str(m["name"][0]) if "name" in m else dn
    if kind == "gpo" and "displayName" in m:
        name = "GPO " + str(m["displayName"][0])
    sd = ndr_unpack(security.descriptor, m["nTSecurityDescriptor"][0]).as_sddl() if "nTSecurityDescriptor" in m else ""
    o = {"dn": dn, "kind": kind, "sid": sid, "name": name, "sddl": sd,
         "members": [str(x) for x in m["member"]] if "member" in m else [],
         "uac": int(m["userAccountControl"][0]) if "userAccountControl" in m else 0,
         "spn": [str(x) for x in m["servicePrincipalName"]] if "servicePrincipalName" in m else [],
         "adminCount": int(m["adminCount"][0]) if "adminCount" in m else 0,
         "gplink": re.findall(r"LDAP://([^;\]]+);", str(m["gPLink"][0]), re.I) if "gPLink" in m else []}
    if kind == "domain" and "ms-DS-MachineAccountQuota" in m:
        o["maq"] = int(m["ms-DS-MachineAccountQuota"][0])
    objs[dn.lower()] = o
    if sid: sid_of[sid] = dn.lower()

def label(dn):
    o = objs.get(dn)
    return o["name"] if o else dn

# ---------- krawędzie ----------
edges = collections.defaultdict(set)      # źródło(dn) -> {(cel dn, typ)}
for dn, o in objs.items():
    for mem in o["members"]:
        if mem.lower() in objs:
            edges[mem.lower()].add((dn, "MemberOf"))

ACE = re.compile(r"\((O?A);([^;]*);([^;]*);([^;]*);([^;]*);([^)]*)\)")
def ace_edges(dn, o):
    out = []
    dacl = o["sddl"].split("D:", 1)[1].split("S:", 1)[0] if "D:" in o["sddl"] else ""
    for typ, flags, rights, objtype, inhtype, trustee in ACE.findall(dacl):
        if "IO" in flags and o["kind"] not in ("ou", "domain"):  # tylko dziedziczone w dół — oceniane na obiektach potomnych
            continue
        tsid = trustee if trustee.startswith("S-") else {"DA": DOMSID + "-512", "BA": "S-1-5-32-544", "AU": "S-1-5-11", "WD": "S-1-1-0", "SY": "S-1-5-18"}.get(trustee, trustee)
        if tsid in SKIP_TRUSTEES or tsid not in sid_of and tsid not in ("S-1-5-11", "S-1-1-0"):
            continue
        r = rights
        kinds = []
        full = all(x in r for x in ("RP", "WP", "WD", "WO", "CR", "SD"))   # Samba rozwija GA na pojedyncze prawa
        if "GA" in r or full:
            out.append((tsid, "GenericAll", "IO" in flags or "CI" in flags, inhtype.lower()))
            continue
        if "WD" in r: kinds.append("WriteDacl")
        if "WO" in r: kinds.append("WriteOwner")
        if "GW" in r: kinds.append("GenericWrite")
        if "WP" in r and objtype.lower() == MEMBER: kinds.append("AddMember")
        elif "WP" in r and not objtype: kinds.append("GenericWrite")
        if "CR" in r and objtype.lower() == RESET_PW: kinds.append("ForceChangePassword")
        if "CR" in r and objtype.lower() in REPL: kinds.append("Repl" + REPL[objtype.lower()])
        for k in kinds:
            out.append((tsid, k, "IO" in flags or "CI" in flags, inhtype.lower()))
    return out

inherited = []   # (trustee sid, kind, OU dn, inhtype)
dcsync = collections.defaultdict(set)
for dn, o in objs.items():
    for tsid, k, inh, inhtype in ace_edges(dn, o):
        src = sid_of.get(tsid, tsid)
        if k.startswith("Repl"):
            dcsync[src].add(k)
            continue
        if o["kind"] in ("ou", "domain") and inh:
            inherited.append((src, k, dn, inhtype))
        if o["kind"] != "ou":
            edges[src].add((dn, k))
# uprawnienia dziedziczone z OU: przypisz do obiektów w poddrzewie (dla typu user — także obiekty klasy user)
for src, k, oudn, inhtype in inherited:
    for dn, o in objs.items():
        if dn != oudn and dn.endswith("," + oudn) and o["kind"] in ("user", "computer", "group"):
            if inhtype and inhtype == USER_CLASS and o["kind"] not in ("user", "computer"):
                continue
            edges[src].add((dn, k))
# GPO: kto kontroluje GPO, ten wykonuje kod na kontach i komputerach w OU, do których GPO jest podlinkowane
gpo_links = {}
for dn, o in objs.items():
    for g in o["gplink"]:
        gpo_links.setdefault(g.lower(), []).append(dn)
controlled = {t for v in list(edges.values()) for (t, k) in v if k != "MemberOf"}
for g, ous in gpo_links.items():
    if g not in controlled:
        continue
    for oudn in ous:
        for dn, o in objs.items():
            if (dn == oudn or dn.endswith("," + oudn)) and o["kind"] in ("user", "computer"):
                edges[g].add((dn, "GpLink"))
# WriteDacl/GenericAll na domenie = możliwość nadania sobie DCSync
domain_dn = BASE.lower()
for src, outs in edges.items():
    for tgt, k in list(outs):
        if tgt == domain_dn and k in ("WriteDacl", "GenericAll", "WriteOwner"):
            edges[src].add(("dcsync", "GrantDCSync"))
for src, ks in dcsync.items():
    if {"ReplGetChanges", "ReplGetChangesAll"} <= ks:
        edges[src].add(("dcsync", "DCSync"))

# ---------- ścieżki ----------
tier0_dns = {dn for dn, o in objs.items() if o["kind"] == "group" and o["name"] in TIER0}
targets = tier0_dns | {"dcsync"}
def bfs(start):
    prev = {start: None}
    q = collections.deque([start])
    while q:
        cur = q.popleft()
        if cur in targets and cur != start:
            path = []
            while cur is not None:
                path.append(cur); cur = prev[cur]
            return list(reversed(path))
        for nxt, k in sorted(edges.get(cur, ())):
            if nxt not in prev:
                prev[nxt] = (cur); q.append(nxt)
    return None

def describe(path):
    steps = []
    for a, b in zip(path, path[1:]):
        k = next(k for (t, k) in edges[a] if t == b)
        steps.append(k)
    names = [label(p) if p != "dcsync" else "DCSync (domena)" for p in path]
    return names, steps

# członkowie Tier 0 (tranzytywnie)
def transitive_members(gdn, seen=None):
    seen = seen or set()
    out = set()
    for m in objs[gdn]["members"]:
        m = m.lower()
        if m in seen or m not in objs: continue
        seen.add(m)
        if objs[m]["kind"] == "group":
            out |= transitive_members(m, seen)
        else:
            out.add(objs[m]["name"])
    return out

tier0_members = {objs[g]["name"]: sorted(transitive_members(g)) for g in tier0_dns if objs[g]["members"]}
users = [dn for dn, o in objs.items() if o["kind"] == "user" and not o["uac"] & 2 and o["name"] not in ("krbtgt", "Guest")]
privileged = set().union(*[set(v) for v in tier0_members.values()]) if tier0_members else set()
paths = []
for u in sorted(users):
    if objs[u]["name"] in privileged or objs[u]["name"] == "Administrator":
        continue
    p = bfs(u)
    if p:
        names, steps = describe(p)
        paths.append({"from": names[0], "path": names, "edges": steps, "len": len(steps)})
paths.sort(key=lambda x: (x["len"], x["from"]))

flags = []
for dn, o in objs.items():
    if o["kind"] in ("user", "computer"):
        f = [v for k, v in UAC.items() if o["uac"] & k]
        if o["kind"] == "computer" and "TRUSTED_FOR_DELEGATION" in f and "OU=Domain Controllers".lower() in dn:
            continue
        if o["spn"] and o["kind"] == "user" and o["name"] != "krbtgt": f.append("SPN:" + ",".join(o["spn"]))
        if o["adminCount"]: f.append("adminCount=1")
        interesting = [x for x in f if x not in ("DONT_EXPIRE_PASSWORD",)] or (["DONT_EXPIRE_PASSWORD"] if "svc" in o["name"] else [])
        if interesting and o["name"] not in ("krbtgt", "Guest", "Administrator"):
            flags.append({"name": o["name"], "kind": o["kind"], "flags": f})

counts = collections.Counter(o["kind"] for o in objs.values())
dom = objs[domain_dn]
acl_aces = len(re.findall(r"\(", dom["sddl"].split("D:", 1)[1].split("S:", 1)[0]))
out = {"base": BASE, "domain_sid_prefix": DOMSID.rsplit("-", 2)[0] + "-…", "counts": dict(counts), "maq": dom.get("maq"),
       "domain_dacl_aces": acl_aces, "edges": sum(len(v) for v in edges.values()),
       "edge_types": dict(collections.Counter(k for v in edges.values() for (_, k) in v)),
       "tier0_members": tier0_members, "paths": paths, "flags": sorted(flags, key=lambda x: x["name"]),
       "users_checked": len(users),
       "gpos": sorted([objs[g]["name"] if g in objs else g, [label(x) for x in ous]] for g, ous in gpo_links.items()),
       "control": sorted({(label(s_) if s_ in objs else s_, k, label(t) if t != "dcsync" else "DCSync (domena)") for s_, v in edges.items() for (t, k) in v if k != "MemberOf"})}
print(json.dumps(out, ensure_ascii=False))
