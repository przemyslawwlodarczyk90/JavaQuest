"""Lab 15/01: CIA, AAA i zasady bezpieczeństwa na danych syntetycznych serwisu Atlas.

1. Kategoryzacja FIPS 199: wpływ na poufność, integralność i dostępność → kategoria systemu
   (zasada najwyższego znaku wodnego, FIPS 200).
2. Autoryzacja z domyślną odmową: reguły (rola, akcja, zasób, warunek) i decyzje z uzasadnieniem.
3. Rozdział obowiązków (SoD): pary uprawnień, których jedna osoba nie może łączyć.
4. Najmniejsze uprawnienia: nadane kontra użyte w 90 dniach.
5. Rozliczalność: kompletność zdarzeń audytu (kto, co, kiedy, skąd, wynik) i łańcuch skrótów
   SHA-256 wykrywający zmianę wpisu.
Uruchom: python -I ns15_01_cia_aaa_lab.py [--json]
"""
import hashlib
import json
import sys

LEVEL = {"niski": 1, "umiarkowany": 2, "wysoki": 3}
NAME = {v: k for k, v in LEVEL.items()}
SYSTEMS = {
    "panel faktur": ("umiarkowany", "wysoki", "umiarkowany"),
    "katalog publiczny": ("niski", "umiarkowany", "niski"),
    "dziennik audytu": ("umiarkowany", "wysoki", "niski"),
    "kadry i płace": ("wysoki", "wysoki", "umiarkowany"),
    "strona statusu": ("niski", "niski", "umiarkowany"),
}

RULES = [  # (rola, akcja, typ zasobu, warunek)
    ("agent", "read", "ticket", "same_org"),
    ("agent", "update", "ticket", "assigned"),
    ("auditor", "read", "ticket", "same_org"),
    ("auditor", "read", "audit", "always"),
    ("finance", "create", "vendor", "always"),
    ("finance-approver", "approve", "payment", "not_own"),
    ("report-svc", "read", "report_view", "always"),
]
USERS = {
    "ola": dict(roles=["agent"], org="t1"),
    "jan": dict(roles=["auditor"], org="t1"),
    "eva": dict(roles=["finance", "finance-approver"], org="t1"),
    "piotr": dict(roles=["finance"], org="t1"),
    "kasia": dict(roles=["finance-approver"], org="t1"),
    "svc-reports": dict(roles=["report-svc"], org="t1"),
}
REQUESTS = [
    ("ola", "update", dict(type="ticket", org="t1", assignee="ola")),
    ("ola", "update", dict(type="ticket", org="t1", assignee="marek")),
    ("ola", "read", dict(type="ticket", org="t2", assignee="x")),
    ("jan", "update", dict(type="ticket", org="t1", assignee="jan")),
    ("jan", "read", dict(type="audit", org="t1")),
    ("kasia", "approve", dict(type="payment", org="t1", created_by="piotr")),
    ("eva", "approve", dict(type="payment", org="t1", created_by="eva")),
    ("svc-reports", "read", dict(type="ticket", org="t1", assignee="x")),
    ("svc-reports", "read", dict(type="report_view", org="t1")),
]
SOD = [("create:vendor", "approve:payment")]
USED_90D = {
    "ola": {"read:ticket", "update:ticket"},
    "jan": {"read:ticket"},
    "eva": {"create:vendor"},
    "piotr": {"create:vendor"},
    "kasia": {"approve:payment"},
    "svc-reports": {"read:report_view"},
}
REQUIRED = ("who", "what", "when", "where", "outcome")
AUDIT = [
    dict(who="ola", what="update ticket 4411", when="2026-11-27T09:01:12Z", where="10.1.5.40", outcome="allow"),
    dict(who="ola", what="update ticket 4412", when="2026-11-27T09:02:40Z", where="10.1.5.40", outcome="deny"),
    dict(who="svc-reports", what="read ticket 4411", when="2026-11-27T09:05:00Z", outcome="deny"),
    dict(who="kasia", what="approve payment 77", when="2026-11-27T09:10:03Z", where="10.1.7.12", outcome="allow"),
    dict(what="login", when="2026-11-27T09:11:00Z", where="203.0.113.9", outcome="fail"),
    dict(who="jan", what="read ticket 4411", when="2026-11-27T09:12:30Z", where="10.1.9.2", outcome="allow"),
]


def categorize(cia):
    hw = max(LEVEL[x] for x in cia)
    return NAME[hw]


def condition(cond, user, uname, res):
    if cond == "always":
        return True
    if cond == "same_org":
        return res.get("org") == user["org"]
    if cond == "assigned":
        return res.get("org") == user["org"] and res.get("assignee") == uname
    if cond == "not_own":
        return res.get("created_by") != uname
    raise ValueError(cond)


def decide(uname, action, res):
    user = USERS[uname]
    matched = [r for r in RULES if r[0] in user["roles"] and r[1] == action and r[2] == res["type"]]
    if not matched:
        return "deny", "brak reguły (domyślna odmowa)"
    for r in matched:
        if condition(r[3], user, uname, res):
            return "allow", f"reguła {r[0]}:{r[1]}:{r[2]} ({r[3]})"
    return "deny", f"warunek niespełniony: {matched[0][3]}"


def perms(uname):
    return {f"{r[1]}:{r[2]}" for r in RULES if r[0] in USERS[uname]["roles"]}


def chain(entries):
    prev, out = "0" * 64, []
    for e in entries:
        h = hashlib.sha256((prev + json.dumps(e, sort_keys=True, ensure_ascii=False)).encode()).hexdigest()
        out.append(h)
        prev = h
    return out


def verify(entries, hashes):
    prev = "0" * 64
    for i, e in enumerate(entries):
        h = hashlib.sha256((prev + json.dumps(e, sort_keys=True, ensure_ascii=False)).encode()).hexdigest()
        if h != hashes[i]:
            return i
        prev = h
    return None


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    cats = {s: categorize(c) for s, c in SYSTEMS.items()}
    decisions = [dict(user=u, action=a, res=r, decision=decide(u, a, r)[0], why=decide(u, a, r)[1]) for u, a, r in REQUESTS]
    sod = [u for u in USERS if any(a in perms(u) and b in perms(u) for a, b in SOD)]
    unused = {u: sorted(perms(u) - USED_90D[u]) for u in USERS}
    granted = sum(len(perms(u)) for u in USERS)
    n_unused = sum(len(v) for v in unused.values())
    incomplete = [(i, [f for f in REQUIRED if f not in e]) for i, e in enumerate(AUDIT) if any(f not in e for f in REQUIRED)]
    hashes = chain(AUDIT)
    tampered = [dict(e) for e in AUDIT]
    tampered[3]["outcome"] = "deny"
    bad = verify(tampered, hashes)
    assert cats == {"panel faktur": "wysoki", "katalog publiczny": "umiarkowany", "dziennik audytu": "wysoki",
                    "kadry i płace": "wysoki", "strona statusu": "umiarkowany"}
    assert [d["decision"] for d in decisions] == ["allow", "deny", "deny", "deny", "allow", "allow", "deny", "deny", "allow"]
    assert sod == ["eva"] and bad == 3 and verify(AUDIT, hashes) is None
    assert incomplete == [(2, ["where"]), (4, ["who"])] and granted == 9 and n_unused == 2
    out = dict(cats=cats, systems={k: list(v) for k, v in SYSTEMS.items()}, decisions=decisions, sod=sod, unused=unused,
               granted=granted, n_unused=n_unused, incomplete=incomplete, hashes=hashes, tamper_index=bad,
               allow=sum(d["decision"] == "allow" for d in decisions), deny=sum(d["decision"] == "deny" for d in decisions))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("== FIPS 199 ==")
    for s, c in SYSTEMS.items():
        print(f"  {s:18} C={c[0]:11} I={c[1]:11} A={c[2]:11} → {cats[s]}")
    print("\n== Decyzje (domyślna odmowa) ==")
    for d in decisions:
        print(f"  {d['user']:12} {d['action']:8} {d['res']['type']:12} → {d['decision']:5} {d['why']}")
    print("\nSoD naruszone przez:", sod)
    print(f"Nieużywane uprawnienia: {n_unused} z {granted}:", {k: v for k, v in unused.items() if v})
    print("Niekompletne zdarzenia audytu:", incomplete)
    print(f"Łańcuch skrótów: zmiana wpisu wykryta na pozycji {bad}; ostatni skrót {hashes[-1][:16]}…")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
