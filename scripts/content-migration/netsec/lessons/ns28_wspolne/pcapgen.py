"""Generator pcap w czystym Pythonie: sesje TCP (dane jako bajty lub sama długość), DNS, ClientHello/ServerHello TLS 1.3.

Długie transfery zapisujemy z obciętą treścią (caplen < rozmiar na drucie), jak przy tcpdump -s 128; liczniki bajtów
w Zeeku nadal się zgadzają, bo wynikają z numerów sekwencyjnych i nagłówków. Sumy kontrolne TCP/UDP pomijamy (zeek -C).
"""
import struct


def u16(n):
    return struct.pack("!H", n)


def ipb(a):
    return bytes(map(int, a.split(".")))


def suma(b):
    s = sum(struct.unpack(f"!{len(b) // 2}H", b))
    while s >> 16:
        s = (s & 0xFFFF) + (s >> 16)
    return ~s & 0xFFFF


class Pcap:
    def __init__(self, R, snap=2048):
        self.p, self.R, self.snap, self.ipid = [], R, snap, 0

    def ramka(self, t, s, d, proto, warstwa4, dlug):
        """dlug = rzeczywista długość danych warstwy 4 (może być większa niż zapisana)."""
        self.ipid = (self.ipid + 1) & 0xFFFF
        h = struct.pack("!BBHHHBBH4s4s", 0x45, 0, min(20 + dlug, 65535), self.ipid, 0x4000, 64, proto, 0, ipb(s), ipb(d))
        h = h[:10] + u16(suma(h)) + h[12:]
        mac = lambda a: b"\x02\x28" + ipb(a)
        dane = (mac(d) + mac(s) + b"\x08\x00" + h + warstwa4)[:self.snap]
        self.p.append((t, 14 + 20 + dlug, dane))

    def udp(self, t, s, sp, d, dp, b):
        self.ramka(t, s, d, 17, u16(sp) + u16(dp) + u16(8 + len(b)) + b"\0\0" + b, 8 + len(b))

    def tcp(self, t, s, sp, d, dp, fl, seq, ack, b=b"", n=None):
        self.ramka(t, s, d, 6, struct.pack("!HHIIBBHHH", sp, dp, seq & 0xFFFFFFFF, ack & 0xFFFFFFFF, 0x50, fl, 64240, 0, 0) + b, 20 + (len(b) if n is None else n))

    def port(self):
        return self.R.randint(49152, 65535)

    def sesja(self, t, c, s, dp, wymiany, sp=None, koniec="FIN", rtt=0.02, otwarcie=True):
        """wymiany: [(odstęp_s, 'c'|'s', bytes|int)]; int = liczba bajtów zapisanych bez treści. Zwraca czas końca."""
        sp, q = sp or self.port(), {"c": self.R.getrandbits(31), "s": self.R.getrandbits(31)}
        wys = lambda k, f, b=b"", n=None: self.tcp(t, c if k == "c" else s, sp if k == "c" else dp, s if k == "c" else c, dp if k == "c" else sp, f, q[k], q["s" if k == "c" else "c"] if f & 16 else 0, b, n)
        if otwarcie:
            wys("c", 2)
            q["c"] += 1
            t += rtt
            wys("s", 18)
            q["s"] += 1
            t += 0.0005
            wys("c", 16)
        for od, k, b in wymiany:
            t += od
            n = b if isinstance(b, int) else len(b)
            i = 0
            while i < n:
                m = min(1400 if not isinstance(b, int) or n < 2_000_000 else 60000, n - i)
                wys(k, 24, b"" if isinstance(b, int) else b[i:i + m], m)
                q[k] += m
                i += m
                t += 0.0002 if n < 2_000_000 else 0.01
            t += rtt / 2
            wys("s" if k == "c" else "c", 16)
        if koniec == "FIN":
            for k in ("c", "s"):
                t += 0.001
                wys(k, 17)
                q[k] += 1
            t += 0.001
            wys("c", 16)
        elif koniec == "RST":
            t += 0.001
            wys("s", 20)
        return t

    def syn(self, t, c, s, dp, odp=None):
        """Samotny SYN (odp=None) albo SYN z odmową RST (odp='RST')."""
        sp, q = self.port(), self.R.getrandbits(31)
        self.tcp(t, c, sp, s, dp, 2, q, 0)
        if odp:
            self.tcp(t + 0.001, s, dp, c, sp, 20, 0, q + 1)

    def dns(self, t, c, srv, nazwa, typ=1, odp=(), rcode=0, ttl=300, rtt=0.015):
        """odp: lista adresów (A) lub tekstów (TXT); rcode 3 = NXDOMAIN."""
        i, sp = self.R.getrandbits(16), self.port()
        q = b"".join(bytes([len(x)]) + x.encode() for x in nazwa.split(".")) + b"\0" + u16(typ) + u16(1)
        self.udp(t, c, sp, srv, 53, u16(i) + u16(0x0100) + u16(1) + b"\0" * 6 + q)
        rr = b""
        for x in odp:
            rd = ipb(x) if typ == 1 else b"".join(bytes([len(x[j:j + 255])]) + x[j:j + 255].encode() for j in range(0, len(x), 255))
            rr += b"\xc0\x0c" + u16(typ) + u16(1) + struct.pack("!I", ttl) + u16(len(rd)) + rd
        self.udp(t + rtt, srv, 53, c, sp, u16(i) + u16(0x8180 | rcode) + u16(1) + u16(len(odp)) + b"\0" * 4 + q + rr)

    def zapisz(self, plik):
        self.p.sort(key=lambda x: x[0])
        with open(plik, "wb") as f:
            f.write(struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 262144, 1))
            for t, n, b in self.p:
                f.write(struct.pack("<IIII", int(t), int(t % 1 * 1e6), len(b), n) + b)
        return len(self.p)


def rekord(typ, b):
    return bytes([typ]) + b"\x03\x03" + u16(len(b)) + b


def client_hello(R, sni, szyfry=(0x1301, 0x1302, 0x1303, 0xC02F, 0xC030), alpn=("h2", "http/1.1")):
    e = lambda t, b: u16(t) + u16(len(b)) + b
    ext = e(0, u16(len(sni) + 3) + b"\0" + u16(len(sni)) + sni.encode()) if sni else b""
    ext += e(10, u16(4) + u16(29) + u16(23)) + e(13, u16(4) + u16(0x0403) + u16(0x0804))
    if alpn:
        a = b"".join(bytes([len(x)]) + x.encode() for x in alpn)
        ext += e(16, u16(len(a)) + a)
    ext += e(43, b"\x04\x03\x04\x03\x03") + e(51, u16(36) + u16(29) + u16(32) + R.randbytes(32))
    b = b"\x03\x03" + R.randbytes(32) + b"\x20" + R.randbytes(32) + u16(2 * len(szyfry)) + b"".join(map(u16, szyfry)) + b"\x01\0" + u16(len(ext)) + ext
    return rekord(22, b"\x01" + len(b).to_bytes(3, "big") + b)


def server_hello(R):
    ext = u16(43) + u16(2) + u16(0x0304) + u16(51) + u16(36) + u16(29) + u16(32) + R.randbytes(32)
    b = b"\x03\x03" + R.randbytes(32) + b"\x20" + R.randbytes(32) + u16(0x1301) + b"\0" + u16(len(ext)) + ext
    return rekord(22, b"\x02" + len(b).to_bytes(3, "big") + b) + rekord(20, b"\x01") + rekord(23, R.randbytes(900))


def tls(R, sni, w_gore, w_dol, **k):
    """Wymiany jednej sesji TLS 1.3: uzgodnienie i dane (liczby bajtów)."""
    return [(0, "c", client_hello(R, sni, **k)), (0.01, "s", server_hello(R)), (0.01, "c", rekord(23, R.randbytes(60)) + rekord(23, R.randbytes(max(16, min(w_gore, 900))))),
            *([(0.005, "c", w_gore - 900)] if w_gore > 900 else []), (0.03, "s", w_dol)]
