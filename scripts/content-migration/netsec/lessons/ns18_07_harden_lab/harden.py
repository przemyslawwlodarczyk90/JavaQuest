"""Utwardzanie kont Tier 0 w domenie Samba AD i raport zgodności z modelem warstwowym (lekcja 18/07).

Argument scan: tylko raport (kto z Tier 0 jest chroniony). Argument apply: nakłada utwardzenie i raportuje ponownie.
Utwardzenie kont Tier 0 (tranzytywni członkowie Domain Admins + Administrators):
 - dodanie do grupy Protected Users (brak NTLM, brak RC4, brak delegacji, krótki TGT),
 - ustawienie flagi NOT_DELEGATED (0x100000) „konto poufne, nie może być delegowane”,
 - ms-DS-MachineAccountQuota = 0 na domenie (blokuje dodawanie kont komputerów przez zwykłych użytkowników).
Czyta katalog przez SamDB (sesja systemowa). Wypisuje JSON (ostatnia linia).
"""
import collections
import json
import sys

import ldb
from samba.auth import system_session
from samba.param import LoadParm
from samba.samdb import SamDB

lp = LoadParm(); lp.load_default()
db = SamDB(url="/var/lib/samba/private/sam.ldb", session_info=system_session(), lp=lp)
B = str(db.domain_dn())
mode = sys.argv[1] if len(sys.argv) > 1 else "scan"

NOT_DELEGATED = 0x100000


def members(group, seen=None):
    seen = seen or set()
    out = set()
    r = db.search(B, scope=ldb.SCOPE_SUBTREE, expression=f"(sAMAccountName={group})", attrs=["member"])
    if not r:
        return out
    for m in r[0].get("member", []):
        dn = str(m)
        o = db.search(dn, scope=ldb.SCOPE_BASE, attrs=["sAMAccountName", "objectClass"])
        if not o:
            continue
        name = str(o[0]["sAMAccountName"][0])
        if name in seen:
            continue
        seen.add(name)
        if b"group" in [bytes(x) for x in o[0]["objectClass"]]:
            out |= members(name, seen)
        else:
            out.add(name)
    return out


tier0 = sorted(members("Domain Admins") | members("Administrators"))
protected = {str(m) for m in (db.search(B, scope=ldb.SCOPE_SUBTREE, expression="(sAMAccountName=Protected Users)",
             attrs=["member"])[0].get("member", []))}
protected_names = set()
for dn in protected:
    o = db.search(dn, scope=ldb.SCOPE_BASE, attrs=["sAMAccountName"])
    if o:
        protected_names.add(str(o[0]["sAMAccountName"][0]))


def uac(name):
    r = db.search(B, scope=ldb.SCOPE_SUBTREE, expression=f"(sAMAccountName={name})", attrs=["userAccountControl"])
    return int(r[0]["userAccountControl"][0]) if r else 0


def report():
    rows = []
    for a in tier0:
        if a in ("Administrator", "krbtgt"):
            continue
        u = uac(a)
        rows.append({"account": a, "protected": a in protected_names, "not_delegated": bool(u & NOT_DELEGATED)})
    hardened = sum(1 for r in rows if r["protected"] and r["not_delegated"])
    return {"tier0_accounts": [r["account"] for r in rows], "rows": rows,
            "count": len(rows), "hardened": hardened, "compliant": hardened == len(rows)}


if mode == "apply":
    import subprocess
    for a in tier0:
        if a in ("Administrator", "krbtgt"):
            continue
        subprocess.run(["samba-tool", "group", "addmembers", "Protected Users", a], capture_output=True)
        u = uac(a)
        if not u & NOT_DELEGATED:
            m = ldb.Message();
            r = db.search(B, scope=ldb.SCOPE_SUBTREE, expression=f"(sAMAccountName={a})", attrs=["userAccountControl"])
            m.dn = r[0].dn
            m["userAccountControl"] = ldb.MessageElement(str(u | NOT_DELEGATED), ldb.FLAG_MOD_REPLACE, "userAccountControl")
            db.modify(m)
    # MAQ=0
    m = ldb.Message(); m.dn = ldb.Dn(db, B)
    m["ms-DS-MachineAccountQuota"] = ldb.MessageElement("0", ldb.FLAG_MOD_REPLACE, "ms-DS-MachineAccountQuota")
    db.modify(m)
    # odśwież stan
    protected_names = set()
    for m2 in db.search(B, scope=ldb.SCOPE_SUBTREE, expression="(sAMAccountName=Protected Users)", attrs=["member"])[0].get("member", []):
        o = db.search(str(m2), scope=ldb.SCOPE_BASE, attrs=["sAMAccountName"])
        if o:
            protected_names.add(str(o[0]["sAMAccountName"][0]))

maq = int(db.search(B, scope=ldb.SCOPE_BASE, attrs=["ms-DS-MachineAccountQuota"])[0]["ms-DS-MachineAccountQuota"][0])
out = report()
out["maq"] = maq
print(json.dumps(out, ensure_ascii=False))
