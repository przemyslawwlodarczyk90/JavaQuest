"""Lab 05/04: diagnostyka DNS — parser wyjścia dig i klasyfikator objawów.

Osiem syntetycznych przebiegów dig (format BIND 9.18) dla strefy atlas.example: odpowiedź
z pamięci resolvera, odpowiedź autorytatywna, NXDOMAIN zapamiętany w resolverze, SERVFAIL
z Extended DNS Error (RFC 8914), odpowiedź obcięta (TC → TCP), brak odpowiedzi, REFUSED
i NODATA. Parser wyciąga status, flagi, sekcje, TTL, czas, serwer, transport i rozmiar,
a klasyfikator łączy pary pomiarów (resolver kontra serwer autorytatywny, z +cd i bez)
w diagnozę. Asercje sprawdzają każdy przypadek. Adresy z RFC 5737, nazwy z RFC 2606.
Uruchom: python -I ns05_04_dig_triage_lab.py [--json]
"""
import json
import re
import sys

HEAD = "; <<>> DiG 9.18.28 <<>> {args}\n;; global options: +cmd\n"


def ok_msg(args, status, flags, qname, qtype, answer=(), authority=(), qtime=3, server="192.0.2.53", proto="UDP",
           size=104, ede=None, idn=11037, tc_retry=False):
    a = HEAD.format(args=args)
    if tc_retry:
        a += ";; Truncated, retrying in TCP mode.\n"
    a += ";; Got answer:\n"
    a += f";; ->>HEADER<<- opcode: QUERY, status: {status}, id: {idn}\n"
    a += f";; flags: {flags}; QUERY: 1, ANSWER: {len(answer)}, AUTHORITY: {len(authority)}, ADDITIONAL: 1\n"
    if "rd" in flags.split() and "ra" not in flags.split() and "aa" not in flags.split():
        a += ";; WARNING: recursion requested but not available\n"
    a += "\n;; OPT PSEUDOSECTION:\n; EDNS: version: 0, flags:; udp: 1232\n"
    if ede:
        a += f"; EDE: {ede}\n"
    a += f";; QUESTION SECTION:\n;{qname}\t\tIN\t{qtype}\n"
    for title, rows in (("ANSWER", answer), ("AUTHORITY", authority)):
        if rows:
            a += f"\n;; {title} SECTION:\n" + "".join(f"{n}\t{t}\tIN\t{ty}\t{v}\n" for n, t, ty, v in rows)
    a += f"\n;; Query time: {qtime} msec\n;; SERVER: {server}#53({server}) ({proto})\n"
    a += ";; WHEN: Fri Nov 27 10:15:02 CET 2026\n"
    a += f";; MSG SIZE  rcvd: {size}\n"
    return a


SOA = "ns1.atlas.example. hostmaster.atlas.example. 2026112701 7200 900 1209600 300"
RUNS = {
    "cache": ok_msg("api.atlas.example A", "NOERROR", "qr rd ra", "api.atlas.example.", "A",
                    answer=[("api.atlas.example.", 241, "CNAME", "lb.atlas.example."),
                            ("lb.atlas.example.", 41, "A", "198.51.100.80"), ("lb.atlas.example.", 41, "A", "198.51.100.81")]),
    "auth": ok_msg("@ns1.atlas.example api.atlas.example A +norecurse", "NOERROR", "qr aa", "api.atlas.example.", "A",
                   answer=[("api.atlas.example.", 300, "CNAME", "lb.atlas.example."),
                           ("lb.atlas.example.", 60, "A", "198.51.100.80"), ("lb.atlas.example.", 60, "A", "198.51.100.81")],
                   qtime=9, server="198.51.100.53", idn=40211),
    "nx_resolver": ok_msg("reports.atlas.example A", "NXDOMAIN", "qr rd ra", "reports.atlas.example.", "A",
                          authority=[("atlas.example.", 212, "SOA", SOA)], qtime=2, size=112, idn=5120),
    "nx_auth": ok_msg("@ns1.atlas.example reports.atlas.example A +norecurse", "NOERROR", "qr aa", "reports.atlas.example.", "A",
                      answer=[("reports.atlas.example.", 300, "A", "198.51.100.82")], qtime=9, server="198.51.100.53", size=66, idn=771),
    "servfail": ok_msg("pay.partner.example A", "SERVFAIL", "qr rd ra", "pay.partner.example.", "A", qtime=412, size=61,
                       ede="7 (Signature Expired): (validation failure <pay.partner.example. A>)", idn=902),
    "servfail_cd": ok_msg("pay.partner.example A +cd", "NOERROR", "qr rd ra cd", "pay.partner.example.", "A",
                          answer=[("pay.partner.example.", 120, "A", "203.0.113.40")], qtime=38, size=67, idn=903),
    "tc": ok_msg("atlas.example TXT", "NOERROR", "qr rd ra", "atlas.example.", "TXT",
                 answer=[("atlas.example.", 3600, "TXT", '"v=spf1 …"')] + [("atlas.example.", 3600, "TXT", f'"verification-{i}=…"') for i in range(1, 12)],
                 qtime=27, proto="TCP", size=2871, tc_retry=True, idn=3301),
    "timeout": ";; communications error to 192.0.2.54#53: timed out\n;; communications error to 192.0.2.54#53: timed out\n"
               ";; communications error to 192.0.2.54#53: timed out\n\n; <<>> DiG 9.18.28 <<>> @192.0.2.54 api.atlas.example A\n"
               "; (1 server found)\n;; global options: +cmd\n;; no servers could be reached\n",
    "refused": ok_msg("@198.51.100.53 www.example.com A", "REFUSED", "qr rd", "www.example.com.", "A", qtime=8,
                      server="198.51.100.53", size=44, ede="18 (Prohibited)", idn=1999),
    "nodata": ok_msg("lb.atlas.example AAAA", "NOERROR", "qr rd ra", "lb.atlas.example.", "AAAA",
                     authority=[("atlas.example.", 300, "SOA", SOA)], qtime=11, size=110, idn=6060),
}


def parse(text):
    r = dict(status=None, flags=[], answer=[], authority=[], qtime=None, server=None, proto=None, size=None,
             ede=None, tc_retry="Truncated, retrying in TCP mode" in text, timeouts=text.count("timed out"),
             reached="no servers could be reached" not in text, warn_rd="recursion requested but not available" in text)
    m = re.search(r"status: (\w+), id: (\d+)", text)
    if m:
        r["status"], r["id"] = m.group(1), int(m.group(2))
    m = re.search(r";; flags: ([a-z ]+);", text)
    if m:
        r["flags"] = m.group(1).split()
    m = re.search(r"; EDE: (\d+) \(([^)]+)\)", text)
    if m:
        r["ede"] = (int(m.group(1)), m.group(2))
    section = None
    for line in text.splitlines():
        if line.startswith(";; ANSWER SECTION"):
            section = "answer"
            continue
        if line.startswith(";; AUTHORITY SECTION"):
            section = "authority"
            continue
        if not line.strip() or line.startswith(";"):
            section = None if not line.strip() else section
            continue
        if section:
            n, ttl, _, typ, val = line.split(None, 4)
            r[section].append(dict(name=n, ttl=int(ttl), type=typ, value=val))
    for key, pat, conv in (("qtime", r"Query time: (\d+) msec", int), ("size", r"MSG SIZE\s+rcvd: (\d+)", int)):
        m = re.search(pat, text)
        if m:
            r[key] = conv(m.group(1))
    m = re.search(r"SERVER: ([\d.]+)#53\([^)]*\) \((\w+)\)", text)
    if m:
        r["server"], r["proto"] = m.group(1), m.group(2)
    return r


def diagnose(p, pair=None):
    """Diagnoza z jednego pomiaru albo pary (pomiar, pomiar porównawczy)."""
    if not p["reached"]:
        return "brak odpowiedzi serwera (timeout) — sprawdź osiągalność UDP/TCP 53 i adres serwera"
    if p["status"] == "REFUSED":
        return "serwer odmawia (brak rekurencji/ACL) — pytaj właściwy resolver lub serwer autorytatywny o jego strefę"
    if p["status"] == "SERVFAIL":
        if pair and pair["status"] == "NOERROR" and "cd" in pair["flags"]:
            return "błąd walidacji DNSSEC u resolvera (z +cd dane przechodzą)"
        return "SERVFAIL — problem resolvera lub serwerów autorytatywnych"
    if p["status"] == "NXDOMAIN":
        if pair and pair["status"] == "NOERROR" and "aa" in pair["flags"]:
            return "zapamiętany NXDOMAIN w resolverze — rekord istnieje u źródła"
        return "nazwa nie istnieje"
    if p["status"] == "NOERROR" and not p["answer"]:
        return "NODATA — nazwa istnieje, brak rekordu tego typu"
    if p["tc_retry"]:
        return "odpowiedź obcięta po UDP, pełna przez TCP — TCP/53 musi być dozwolony"
    if "aa" in p["flags"]:
        return "odpowiedź autorytatywna ze strefy"
    return "odpowiedź z resolvera (rekurencja, prawdopodobnie z pamięci)"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    P = {k: parse(v) for k, v in RUNS.items()}
    D = {
        "cache": diagnose(P["cache"]), "auth": diagnose(P["auth"]),
        "nx_resolver": diagnose(P["nx_resolver"], P["nx_auth"]), "servfail": diagnose(P["servfail"], P["servfail_cd"]),
        "tc": diagnose(P["tc"]), "timeout": diagnose(P["timeout"]), "refused": diagnose(P["refused"]), "nodata": diagnose(P["nodata"]),
    }
    assert D["nx_resolver"].startswith("zapamiętany NXDOMAIN") and D["servfail"].startswith("błąd walidacji DNSSEC")
    assert D["nodata"].startswith("NODATA") and D["tc"].startswith("odpowiedź obcięta") and D["timeout"].startswith("brak odpowiedzi")
    assert D["refused"].startswith("serwer odmawia") and D["auth"].startswith("odpowiedź autorytatywna") and D["cache"].startswith("odpowiedź z resolvera")
    cache_age = {r["type"]: 300 - r["ttl"] if r["type"] == "CNAME" else 60 - r["ttl"] for r in P["cache"]["answer"]}
    neg_age = 300 - P["nx_resolver"]["authority"][0]["ttl"]
    assert cache_age == {"CNAME": 59, "A": 19} and neg_age == 88
    assert P["servfail"]["ede"] == (7, "Signature Expired") and P["refused"]["warn_rd"] and P["timeout"]["timeouts"] == 3
    assert len(P["tc"]["answer"]) == 12 and P["tc"]["proto"] == "TCP"
    out = dict(parsed=P, diag=D, cache_age=cache_age, neg_age=neg_age, neg_left=P["nx_resolver"]["authority"][0]["ttl"],
               dig_timeout_s=3 * 5, glibc_timeout_s=5 * 2, sample=RUNS["cache"], servfail_text=RUNS["servfail"], timeout_text=RUNS["timeout"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, p in P.items():
        print(f"{k:12} status={p['status']} flags={' '.join(p['flags'])} an={len(p['answer'])} ns={len(p['authority'])} "
              f"t={p['qtime']} srv={p['server']} {p['proto']} size={p['size']} ede={p['ede']}")
    print()
    for k, d in D.items():
        print(f"{k:12} → {d}")
    print(f"\nWiek wpisów w pamięci resolvera: {cache_age}, NXDOMAIN zapamiętany {neg_age} s temu, zostało {out['neg_left']} s")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
