"""Lab 05/01: rozwiązywanie nazwy od stuba do serwera autorytatywnego — format wiadomości DNS.

Skrypt (tylko biblioteka standardowa) koduje zapytania i odpowiedzi DNS w formacie z RFC 1035
(nagłówek, pytanie, rekordy, kompresja nazw wskaźnikami 0xC0..), a niezależny dekoder czyta
je z bajtów. Resolver rekurencyjny przechodzi iteracyjnie: korzeń → serwer TLD example. →
serwer strefy atlas.example, z pamięcią podręczną i czasami RTT. Liczy czas zimnego, ciepłego
i częściowo ciepłego rozwiązania, odpowiedź NXDOMAIN z SOA (TTL negatywny wg RFC 2308)
i NODATA. Strefy są syntetyczne (example. jest zarezerwowane, RFC 2606; adresy z RFC 5737/3849).
Uruchom: python -I ns05_01_dns_wire_lab.py [--json]
"""
import json
import struct
import sys

T_A, T_NS, T_CNAME, T_SOA, T_MX, T_AAAA, T_OPT = 1, 2, 5, 6, 15, 28, 41
TNAME = {1: "A", 2: "NS", 5: "CNAME", 6: "SOA", 15: "MX", 28: "AAAA", 41: "OPT"}
RC = {0: "NOERROR", 2: "SERVFAIL", 3: "NXDOMAIN"}


# ---------- koder ----------

class Writer:
    def __init__(self):
        self.buf = bytearray()
        self.names = {}

    def name(self, n):
        labels = [x for x in n.rstrip(".").split(".") if x]
        for i in range(len(labels)):
            suffix = ".".join(labels[i:]).lower()
            if suffix in self.names:
                self.buf += struct.pack("!H", 0xC000 | self.names[suffix])
                return
            if len(self.buf) < 0x3FFF:
                self.names[suffix] = len(self.buf)
            lab = labels[i].encode("ascii")
            assert 0 < len(lab) <= 63
            self.buf += bytes([len(lab)]) + lab
        self.buf += b"\0"

    def rr(self, name, typ, ttl, rdata_fn):
        self.name(name)
        self.buf += struct.pack("!HHI", typ, 1, ttl)
        pos = len(self.buf)
        self.buf += b"\0\0"
        rdata_fn(self)
        self.buf[pos:pos + 2] = struct.pack("!H", len(self.buf) - pos - 2)


def ip4(s):
    return bytes(int(x) for x in s.split("."))


def ip6(s):
    head, _, tail = s.partition("::")
    h = [int(x, 16) for x in head.split(":") if x]
    t = [int(x, 16) for x in tail.split(":") if x]
    return struct.pack("!8H", *(h + [0] * (8 - len(h) - len(t)) + t))


def rdata(typ, val):
    def fn(w):
        if typ == T_A:
            w.buf += ip4(val)
        elif typ == T_AAAA:
            w.buf += ip6(val)
        elif typ in (T_NS, T_CNAME):
            w.name(val)
        elif typ == T_MX:
            w.buf += struct.pack("!H", val[0])
            w.name(val[1])
        elif typ == T_SOA:
            mname, rname, serial, refresh, retry, expire, minimum = val
            w.name(mname)
            w.name(rname)
            w.buf += struct.pack("!IIIII", serial, refresh, retry, expire, minimum)
    return fn


def flags_word(qr=0, opcode=0, aa=0, tc=0, rd=0, ra=0, rcode=0):
    return (qr << 15) | (opcode << 11) | (aa << 10) | (tc << 9) | (rd << 8) | (ra << 7) | rcode


def message(mid, flags, q, answers=(), authority=(), additional=(), edns=False):
    w = Writer()
    w.buf += struct.pack("!HHHHHH", mid, flags, 1, len(answers), len(authority), len(additional) + (1 if edns else 0))
    w.name(q[0])
    w.buf += struct.pack("!HH", q[1], 1)
    for sec in (answers, authority, additional):
        for name, typ, ttl, val in sec:
            w.rr(name, typ, ttl, rdata(typ, val))
    if edns:  # OPT: nazwa korzenia, typ 41, „klasa” = rozmiar bufora UDP 1232
        w.buf += b"\0" + struct.pack("!HHIH", T_OPT, 1232, 0, 0)
    return bytes(w.buf)


# ---------- niezależny dekoder ----------

def read_name(b, off):
    labels, jumped, end, hops = [], False, None, 0
    while True:
        ln = b[off]
        if ln & 0xC0 == 0xC0:
            ptr = ((ln & 0x3F) << 8) | b[off + 1]
            assert ptr < off, "wskaźnik kompresji musi wskazywać wstecz"
            if not jumped:
                end = off + 2
            off, jumped, hops = ptr, True, hops + 1
            assert hops < 20
            continue
        if ln == 0:
            off += 1
            break
        labels.append(b[off + 1:off + 1 + ln].decode("ascii"))
        off += 1 + ln
    return ".".join(labels) + ".", (end if jumped else off)


def decode(b):
    mid, fl, qd, an, ns, ar = struct.unpack("!HHHHHH", b[:12])
    off = 12
    qs = []
    for _ in range(qd):
        n, off = read_name(b, off)
        t, c = struct.unpack("!HH", b[off:off + 4])
        off += 4
        qs.append((n, TNAME.get(t, t)))
    secs = []
    for count in (an, ns, ar):
        rows = []
        for _ in range(count):
            n, off = read_name(b, off)
            t, c, ttl, rl = struct.unpack("!HHIH", b[off:off + 10])
            off += 10
            rd = b[off:off + rl]
            if t == T_A:
                v = ".".join(map(str, rd))
            elif t == T_AAAA:
                v = ":".join("%x" % x for x in struct.unpack("!8H", rd))
            elif t in (T_NS, T_CNAME):
                v = read_name(b, off)[0]
            elif t == T_SOA:
                m, o2 = read_name(b, off)
                r, o2 = read_name(b, o2)
                v = (m, r) + struct.unpack("!IIIII", b[o2:o2 + 20])
            elif t == T_OPT:
                v = "udp=%d" % c
            else:
                v = rd.hex()
            rows.append((n, TNAME.get(t, t), ttl, v))
            off += rl
        secs.append(rows)
    assert off == len(b), "nieprzeczytane bajty"
    f = dict(qr=fl >> 15, aa=(fl >> 10) & 1, tc=(fl >> 9) & 1, rd=(fl >> 8) & 1, ra=(fl >> 7) & 1, rcode=RC.get(fl & 15, fl & 15))
    return dict(id=mid, flags=fl, f=f, q=qs, an=secs[0], ns=secs[1], ar=secs[2], size=len(b))


# ---------- strefy i serwery ----------

SOA_ATLAS = ("ns1.atlas.example.", "hostmaster.atlas.example.", 2026112701, 7200, 900, 1209600, 300)
SERVERS = {
    "root": dict(ip="192.0.2.1", rtt=18),
    "tld": dict(ip="192.0.2.53", rtt=25),
    "atlas": dict(ip="198.51.100.53", rtt=9),
}
STUB_RTT = 1


def authoritative(server, qname, qtype, mid):
    """Odpowiedź serwera autorytatywnego (bez rekurencji: RA=0)."""
    q = (qname, qtype)
    if server == "root":
        return message(mid, flags_word(qr=1), q,
                       authority=[("example.", T_NS, 172800, "a.nic.example.")],
                       additional=[("a.nic.example.", T_A, 172800, "192.0.2.53")])
    if server == "tld":
        return message(mid, flags_word(qr=1), q,
                       authority=[("atlas.example.", T_NS, 86400, "ns1.atlas.example.")],
                       additional=[("ns1.atlas.example.", T_A, 86400, "198.51.100.53")])
    zone = {
        ("api.atlas.example.", T_CNAME): [("api.atlas.example.", T_CNAME, 300, "lb.atlas.example.")],
        ("lb.atlas.example.", T_A): [("lb.atlas.example.", T_A, 60, "198.51.100.80"), ("lb.atlas.example.", T_A, 60, "198.51.100.81")],
        ("lb.atlas.example.", T_AAAA): [("lb.atlas.example.", T_AAAA, 60, "2001:db8::80")],
    }
    names = {k[0] for k in zone}
    if qname in names:
        ans, cur = [], qname
        while (cur, T_CNAME) in zone and qtype != T_CNAME:
            ans += zone[(cur, T_CNAME)]
            cur = zone[(cur, T_CNAME)][0][3]
        ans += zone.get((cur, qtype), [])
        if ans and ans[-1][1] == qtype:
            return message(mid, flags_word(qr=1, aa=1), q, answers=ans)
        return message(mid, flags_word(qr=1, aa=1), q, answers=ans,
                       authority=[("atlas.example.", T_SOA, 3600, SOA_ATLAS)])  # NODATA
    return message(mid, flags_word(qr=1, aa=1, rcode=3), q,
                   authority=[("atlas.example.", T_SOA, 3600, SOA_ATLAS)])  # NXDOMAIN


class Resolver:
    def __init__(self):
        self.cache = {}  # (name, type) -> (expires_s, rows)  ; ("deleg", zone) -> (expires, server)
        self.neg = {}

    def resolve(self, qname, qtype, now=0.0, mid=0x2B1D):
        steps, ms = [], STUB_RTT
        key = (qname, qtype)
        if key in self.cache and self.cache[key][0] > now:
            steps.append("cache: odpowiedź")
            return dict(rows=self.cache[key][1], rcode="NOERROR", ms=ms, steps=steps, queries=0)
        if key in self.neg and self.neg[key][0] > now:
            steps.append("cache: negatywna")
            return dict(rows=[], rcode=self.neg[key][1], ms=ms, steps=steps, queries=0)
        order = ["root", "tld", "atlas"]
        start = 0
        if ("deleg", "atlas.example.") in self.cache and self.cache[("deleg", "atlas.example.")] > now:
            start = 2
            steps.append("cache: delegacja atlas.example.")
        elif ("deleg", "example.") in self.cache and self.cache[("deleg", "example.")] > now:
            start = 1
            steps.append("cache: delegacja example.")
        queries = 0
        for srv in order[start:]:
            raw = authoritative(srv, qname, qtype, mid + queries)
            r = decode(raw)
            queries += 1
            ms += SERVERS[srv]["rtt"]
            steps.append(f"{srv} {SERVERS[srv]['ip']}: {r['f']['rcode']} AA={r['f']['aa']} an={len(r['an'])} ns={len(r['ns'])} ({r['size']} B, {SERVERS[srv]['rtt']} ms)")
            if r["an"] or r["f"]["aa"]:
                if r["an"] and r["an"][-1][1] == TNAME[qtype]:
                    ttl = min(x[2] for x in r["an"])
                    self.cache[key] = (now + ttl, r["an"])
                    return dict(rows=r["an"], rcode="NOERROR", ms=ms, steps=steps, queries=queries, ttl=ttl, last=raw)
                soa = r["ns"][0]
                neg_ttl = min(soa[2], soa[3][6])  # RFC 2308: min(TTL SOA, MINIMUM)
                self.neg[key] = (now + neg_ttl, r["f"]["rcode"])
                return dict(rows=r["an"], rcode=r["f"]["rcode"], ms=ms, steps=steps, queries=queries, neg_ttl=neg_ttl, last=raw)
            deleg = r["ns"][0]
            self.cache[("deleg", deleg[0])] = now + deleg[2]
        raise AssertionError("brak odpowiedzi")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    q = message(0x2B1D, flags_word(rd=1), ("api.atlas.example.", T_A))
    q_edns = message(0x2B1D, flags_word(rd=1), ("api.atlas.example.", T_A), edns=True)
    dq = decode(q)
    assert len(q) == 35 and len(q_edns) == 46 and dq["q"] == [("api.atlas.example.", "A")]
    res = Resolver()
    cold = res.resolve("api.atlas.example.", T_A, now=0)
    warm = res.resolve("api.atlas.example.", T_A, now=10)
    expired = res.resolve("api.atlas.example.", T_A, now=120)  # odpowiedź wygasła (TTL 60), delegacja nie
    nx = res.resolve("nope.atlas.example.", T_A, now=130)
    nx_again = res.resolve("nope.atlas.example.", T_A, now=200)
    nodata = res.resolve("lb.atlas.example.", T_MX, now=210)
    final = decode(cold["last"])
    # odpowiedź resolvera dla stuba: QR RD RA, bez AA
    to_stub = message(0x2B1D, flags_word(qr=1, rd=1, ra=1), ("api.atlas.example.", T_A),
                      answers=[(n, {"CNAME": T_CNAME, "A": T_A}[t], ttl, v) for n, t, ttl, v in cold["rows"]])
    nx_stub = flags_word(qr=1, rd=1, ra=1, rcode=3)
    assert cold["queries"] == 3 and cold["ms"] == 1 + 18 + 25 + 9 and warm["ms"] == 1 and expired["ms"] == 10
    assert nx["neg_ttl"] == 300 and nx_again["queries"] == 0 and nodata["rcode"] == "NOERROR" and not nodata["rows"]
    assert final["f"]["aa"] == 1 and cold["ttl"] == 60
    assert decode(to_stub)["f"] == dict(qr=1, aa=0, tc=0, rd=1, ra=1, rcode="NOERROR")
    ptrs = [i for i in range(len(cold["last"]) - 1) if cold["last"][i] == 0xC0]
    out = dict(query_hex=q.hex(), query_len=len(q), query_edns_len=len(q_edns), qname_len=19,
               flags=dict(query="%04x" % flags_word(rd=1), auth="%04x" % final["flags"], stub="%04x" % flags_word(qr=1, rd=1, ra=1),
                          nx_stub="%04x" % nx_stub, referral="%04x" % flags_word(qr=1)),
               cold=dict(ms=cold["ms"], steps=cold["steps"], queries=cold["queries"], ttl=cold["ttl"]),
               warm=dict(ms=warm["ms"], steps=warm["steps"]), expired=dict(ms=expired["ms"], steps=expired["steps"], queries=expired["queries"]),
               nx=dict(ms=nx["ms"], neg_ttl=nx["neg_ttl"], steps=nx["steps"], rcode=nx["rcode"]),
               nx_again=dict(ms=nx_again["ms"]), nodata=dict(rcode=nodata["rcode"], steps=nodata["steps"]),
               answer=[list(map(str, r)) for r in cold["rows"]], answer_size=final["size"], answer_hex=cold["last"].hex(),
               to_stub_size=len(to_stub), ptr_offsets=ptrs)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("Zapytanie (RD=1):", q.hex(" "), f"({len(q)} B, z EDNS {len(q_edns)} B)")
    print("Flagi:", out["flags"])
    for name in ("cold", "warm", "expired", "nx", "nodata"):
        print(f"\n== {name} ==")
        for s in out[name]["steps"]:
            print("  " + s)
        if "ms" in out[name]:
            print(f"  czas: {out[name]['ms']} ms")
    print("\nOdpowiedź:", out["answer"], f"TTL w cache {cold['ttl']} s, NXDOMAIN w cache {nx['neg_ttl']} s")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
