"""Lab 05/02: typy rekordów DNS — parser pliku strefy, linter i obliczenia na rekordach.

Skrypt (tylko biblioteka standardowa) czyta uproszczony plik strefy w formacie z RFC 1035
(§5: $ORIGIN, $TTL, nazwy względne, @), buduje zbiory RRset i sprawdza reguły:
  - CNAME nie współistnieje z innymi danymi i nie stoi na wierzchołku strefy (RFC 1034 §3.6.2, RFC 2181 §10.1),
  - cele MX/NS/SRV nie są aliasami i mają adres (RFC 2181 §10.3),
  - jeden rekord SPF na nazwę i co najwyżej 10 mechanizmów wymagających DNS (RFC 7208 §4.6.4),
  - DMARC (RFC 7489) z polityką p=, CAA (RFC 8659) z wyszukiwaniem w górę drzewa,
  - zgodność PTR ↔ A (forward-confirmed reverse DNS).
Liczy też nazwy w in-addr.arpa / ip6.arpa, kolejność MX, rozkład wag SRV (RFC 2782)
i rozmiary RDATA. Nazwy i adresy są syntetyczne (RFC 2606, RFC 5737, RFC 3849).
Uruchom: python -I ns05_02_zone_lint_lab.py [--json]
"""
import ipaddress
import json
import sys

ZONE = """
$ORIGIN atlas.example.
$TTL 3600
@        IN SOA  ns1 hostmaster 2026112701 7200 900 1209600 300
@        IN NS   ns1
@        IN NS   ns2.dns-provider.example.
@        IN A    198.51.100.10
@        IN MX   10 mx1
@        IN MX   20 mx2
@        IN MX   30 backup-mail
@        IN TXT  "v=spf1 ip4:198.51.100.0/24 include:_spf.mailer.example include:spf.crm.example include:spf.helpdesk.example a mx include:spf.newsletter.example include:spf.billing.example include:spf.hr.example include:spf.legal.example exists:%{i}._spf.atlas.example redirect=_spf.fallback.example"
@        IN CAA  0 issue "letsencrypt.org"
@        IN CAA  0 iodef "mailto:security@atlas.example"
_dmarc   IN TXT  "v=DMARC1; p=quarantine; pct=50; rua=mailto:dmarc@atlas.example; adkim=s; aspf=r"
sel1._domainkey IN TXT "v=DKIM1; k=rsa; p=MIIBIjANBgkqh"
ns1      IN A    198.51.100.53
mx1      IN A    198.51.100.25
mx2      IN AAAA 2001:db8::25
backup-mail IN CNAME mx1
api      IN CNAME lb
lb    60 IN A    198.51.100.80
lb    60 IN A    198.51.100.81
lb    60 IN AAAA 2001:db8::80
www      IN CNAME lb
www      IN TXT  "google-site-verification=abc123"
_ldap._tcp IN SRV 10 60 389 dc1
_ldap._tcp IN SRV 10 30 389 dc2
_ldap._tcp IN SRV 10 10 389 dc3
_ldap._tcp IN SRV 20 0  389 dc-dr
dc1      IN A    198.51.100.61
dc2      IN A    198.51.100.62
dc3      IN A    198.51.100.63
shop     IN CAA  0 issue "sectigo.com"
old      IN TXT  "v=spf1 -all"
old      IN TXT  "v=spf1 include:_spf.mailer.example -all"
"""

PTR = {"80.100.51.198.in-addr.arpa.": "lb.atlas.example.", "25.100.51.198.in-addr.arpa.": "mail.atlas.example."}


def parse(text):
    origin, ttl, rows = None, None, []
    for raw in text.strip().splitlines():
        line = raw.split(";")[0].rstrip() if '"' not in raw else raw.rstrip()
        if not line.strip():
            continue
        if line.startswith("$ORIGIN"):
            origin = line.split()[1]
            continue
        if line.startswith("$TTL"):
            ttl = int(line.split()[1])
            continue
        head, quoted = (line.split('"', 1) + [""])[:2]
        parts = head.split()
        name = parts.pop(0)
        rttl = ttl
        if parts[0].isdigit():
            rttl = int(parts.pop(0))
        assert parts.pop(0) == "IN"
        typ = parts.pop(0)
        data = parts + (['"' + quoted] if quoted else [])
        fq = origin if name == "@" else (name if name.endswith(".") else name + "." + origin)
        rows.append(dict(name=fq, ttl=rttl, type=typ, data=data))
    return origin, rows


def fqdn(n, origin):
    return n if n.endswith(".") else n + "." + origin


def rrsets(rows):
    s = {}
    for r in rows:
        s.setdefault((r["name"], r["type"]), []).append(r)
    return s


def spf_lookups(record):
    terms = record.strip('"').split()[1:]
    count = 0
    for t in terms:
        mech = t.lstrip("+-~?").split(":")[0].split("/")[0].split("=")[0]
        if mech in ("include", "a", "mx", "ptr", "exists", "redirect"):
            count += 1
    return count


def lint(origin, rows):
    sets, issues = rrsets(rows), []
    names = {}
    for (n, t) in sets:
        names.setdefault(n, set()).add(t)
    for n, types in names.items():
        if "CNAME" in types and len(types) > 1:
            issues.append(("CNAME z innymi danymi", n, sorted(types - {"CNAME"})))
        if "CNAME" in types and n == origin:
            issues.append(("CNAME na wierzchołku", n, []))
    addr = lambda n: (n, "A") in sets or (n, "AAAA") in sets
    for r in rows:
        if r["type"] in ("MX", "SRV", "NS"):
            target = fqdn(r["data"][-1], origin)
            if (target, "CNAME") in sets:
                issues.append((f"{r['type']} wskazuje alias", r["name"], [target]))
            elif target.endswith(origin) and not addr(target):
                issues.append((f"{r['type']} bez adresu celu", r["name"], [target]))
    for n in names:
        spfs = [r for r in sets.get((n, "TXT"), []) if r["data"][0].startswith('"v=spf1')]
        if len(spfs) > 1:
            issues.append(("wiele rekordów SPF", n, [str(len(spfs))]))
        for r in spfs:
            c = spf_lookups(r["data"][0])
            if c > 10:
                issues.append(("SPF > 10 zapytań DNS", n, [str(c)]))
    return issues


def caa_allowed(sets, host, origin, ca):
    """RFC 8659 §3: szukaj CAA od nazwy w górę; pierwszy niepusty zbiór decyduje."""
    labels = host.rstrip(".").split(".")
    for i in range(len(labels)):
        n = ".".join(labels[i:]) + "."
        caa = sets.get((n, "CAA"))
        if caa:
            issuers = [r["data"][2].strip('"') for r in caa if r["data"][1] == "issue"]
            return dict(at=n, issuers=issuers, allowed=ca in issuers)
        if n == origin:
            break
    return dict(at=None, issuers=[], allowed=True)


def srv_shares(sets, name):
    rows = sets[(name, "SRV")]
    best = min(int(r["data"][0]) for r in rows)
    group = [r for r in rows if int(r["data"][0]) == best]
    total = sum(int(r["data"][1]) for r in group)
    return {r["data"][3]: round(100 * int(r["data"][1]) / total, 1) for r in group}, best


def dmarc(sets, origin):
    txt = sets[("_dmarc." + origin, "TXT")][0]["data"][0].strip('"')
    tags = dict(x.strip().split("=", 1) for x in txt.split(";") if x.strip())
    return tags


def rdata_len(r, origin):
    t, d = r["type"], r["data"]
    name_len = lambda n: sum(1 + len(x) for x in fqdn(n, origin).rstrip(".").split(".")) + 1
    if t == "A":
        return 4
    if t == "AAAA":
        return 16
    if t in ("CNAME", "NS"):
        return name_len(d[0])
    if t == "MX":
        return 2 + name_len(d[1])
    if t == "SRV":
        return 6 + name_len(d[3])
    raise ValueError(t)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    origin, rows = parse(ZONE)
    sets = rrsets(rows)
    issues = lint(origin, rows)
    kinds = sorted({i[0] for i in issues})
    assert kinds == sorted(["CNAME z innymi danymi", "MX wskazuje alias", "SPF > 10 zapytań DNS", "SRV bez adresu celu", "wiele rekordów SPF"]), kinds
    spf_apex = spf_lookups(sets[(origin, "TXT")][0]["data"][0])
    mx = sorted(((int(r["data"][0]), fqdn(r["data"][1], origin)) for r in sets[(origin, "MX")]))
    shares, best = srv_shares(sets, "_ldap._tcp." + origin)
    dm = dmarc(sets, origin)
    caa_api = caa_allowed(sets, "api." + origin, origin, "sectigo.com")
    caa_shop = caa_allowed(sets, "shop." + origin, origin, "sectigo.com")
    caa_shop_le = caa_allowed(sets, "shop." + origin, origin, "letsencrypt.org")
    rev4 = ipaddress.ip_address("198.51.100.80").reverse_pointer + "."
    rev6 = ipaddress.ip_address("2001:db8::80").reverse_pointer + "."
    fcrdns = {}
    for ptr_name, host in PTR.items():
        ip = ".".join(reversed(ptr_name.split(".")[:4]))
        a = [r["data"][0] for r in sets.get((host, "A"), [])]
        fcrdns[ip] = dict(ptr=host, a=a, ok=ip in a)
    sizes = {t: rdata_len(sets[k][0], origin) for t, k in
             (("A", ("lb." + origin, "A")), ("AAAA", ("lb." + origin, "AAAA")), ("CNAME", ("api." + origin, "CNAME")),
              ("MX", (origin, "MX")), ("SRV", ("_ldap._tcp." + origin, "SRV")))}
    soa = sets[(origin, "SOA")][0]["data"]
    lb_ttl = sets[("lb." + origin, "A")][0]["ttl"]
    assert spf_apex == 11 and shares == {"dc1": 60.0, "dc2": 30.0, "dc3": 10.0} and best == 10
    assert rev4 == "80.100.51.198.in-addr.arpa." and len(rev6.split(".")) == 35
    assert not caa_api["allowed"] and caa_shop["allowed"] and not caa_shop_le["allowed"]
    assert fcrdns["198.51.100.80"]["ok"] and not fcrdns["198.51.100.25"]["ok"]
    assert sizes == {"A": 4, "AAAA": 16, "CNAME": 18, "MX": 2 + 19, "SRV": 6 + 19}
    out = dict(records=len(rows), rrsets=len(sets), names=len({n for n, _ in sets}), issues=[list(map(str, i[:2])) + [i[2]] for i in issues],
               spf_apex=spf_apex, mx=[[p, n] for p, n in mx], srv=shares, srv_best=best, dmarc=dm,
               caa=dict(api=caa_api, shop=caa_shop, shop_le=caa_shop_le), rev4=rev4, rev6=rev6, fcrdns=fcrdns, sizes=sizes,
               soa=soa, lb_ttl=lb_ttl, default_ttl=3600)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(f"Strefa {origin}: {len(rows)} rekordów, {len(sets)} zbiorów RRset, {out['names']} nazw")
    print("\n== Linter ==")
    for i in issues:
        print(f"  {i[0]:24} {i[1]:32} {i[2]}")
    print(f"\nSPF wierzchołka: {spf_apex} mechanizmów z zapytaniem DNS (limit 10 → permerror)")
    print("MX w kolejności:", mx)
    print(f"SRV _ldap._tcp, priorytet {best}: udziały {shares}")
    print("DMARC:", dm)
    print("CAA:", out["caa"])
    print("PTR:", rev4, rev6)
    print("FCrDNS:", fcrdns)
    print("RDATA [B]:", sizes)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
