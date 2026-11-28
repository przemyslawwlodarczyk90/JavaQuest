"""Lab 08/09: usługi infrastruktury — DHCP, DNS, SNMP, syslog — i macierz awarii.

1. DHCP (RFC 2131/2132) na UDP 127.0.0.1: DISCOVER → OFFER → REQUEST → ACK z opcjami (53 typ, 54 serwer, 51 dzierżawa,
   1 maska, 3 brama, 6 DNS). Drugi, „fałszywy” serwer odpowiada szybciej z inną bramą i DNS — klient bierze pierwszą
   ofertę; detektor wykrywa dwa różne identyfikatory serwera (opcja 54).
2. SNMP v2c (RFC 3416, BER): GET sysDescr.0 i sysUpTime.0 do mini-agenta; community w jawnym tekście,
   zła community → brak odpowiedzi (timeout).
3. syslog: wiadomość RFC 5424 z PRI = facility × 8 + severity, wysyłka UDP 514-podobna i TCP z ramkowaniem
   octet-counting (RFC 6587); przy zalewie UDP część wiadomości ginie.
4. DNS: zapytanie A do mini-resolvera, SERVFAIL i NXDOMAIN — skutki w aplikacji.
Uruchom: python -I ns08_09_infra_lab.py [--json]
"""
import datetime
import ipaddress
import json
import os
import socket
import struct
import sys
import threading
import time

MAGIC = b"\x63\x82\x53\x63"


# ---------- DHCP ----------
def dhcp_packet(op, xid, mac, msg_type, yiaddr="0.0.0.0", siaddr="0.0.0.0", opts=()):
    p = struct.pack("!BBBBIHH4s4s4s4s16s64s128s", op, 1, 6, 0, xid, 0, 0x8000, b"\0" * 4, socket.inet_aton(yiaddr),
                    socket.inet_aton(siaddr), b"\0" * 4, mac + b"\0" * 10, b"", b"")
    o = MAGIC + bytes([53, 1, msg_type])
    for code, val in opts:
        o += bytes([code, len(val)]) + val
    return p + o + b"\xff"


def parse_opts(pkt):
    i, out = 240, {}
    while i < len(pkt) and pkt[i] != 255:
        if pkt[i] == 0:
            i += 1; continue
        c, l = pkt[i], pkt[i + 1]; out[c] = pkt[i + 2:i + 2 + l]; i += 2 + l
    return out


class DhcpServer:
    def __init__(self, server_ip, pool, gw, dns, delay, client_port):
        self.ip, self.pool, self.gw, self.dns, self.delay, self.cport = server_ip, pool, gw, dns, delay, client_port
        self.s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); self.s.bind(("127.0.0.1", 0))
        self.leases, self.log = {}, []
        threading.Thread(target=self.run, daemon=True).start()

    def opts(self):
        return [(54, socket.inet_aton(self.ip)), (51, struct.pack("!I", 3600)), (1, socket.inet_aton("255.255.255.0")),
                (3, socket.inet_aton(self.gw)), (6, b"".join(socket.inet_aton(x) for x in self.dns))]

    def run(self):
        while True:
            pkt, addr = self.s.recvfrom(1500)
            xid = struct.unpack("!I", pkt[4:8])[0]; mac = pkt[28:34]; o = parse_opts(pkt); t = o[53][0]
            self.log.append(t)
            time.sleep(self.delay)
            if t == 1:
                ip = self.leases.setdefault(mac, self.pool[len(self.leases)])
                self.s.sendto(dhcp_packet(2, xid, mac, 2, ip, self.ip, self.opts()), addr)
            elif t == 3:
                if socket.inet_ntoa(o.get(54, b"\0\0\0\0")) != self.ip:
                    continue                                   # REQUEST do innego serwera = odrzucenie naszej oferty
                ip = socket.inet_ntoa(o[50])
                self.s.sendto(dhcp_packet(2, xid, mac, 5, ip, self.ip, self.opts()), addr)


def dhcp_client(servers, mac=b"\x02\xab\xcd\x00\x00\x17"):
    c = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); c.bind(("127.0.0.1", 0)); c.settimeout(0.6)
    xid = int.from_bytes(os.urandom(4), "big")
    disc = dhcp_packet(1, xid, mac, 1, opts=[(55, bytes([1, 3, 6, 51, 54]))])
    for s in servers:                                     # „broadcast” = do wszystkich serwerów w segmencie
        c.sendto(disc, s.s.getsockname())
    offers = []
    t0 = time.perf_counter()
    try:
        while True:
            pkt, addr = c.recvfrom(1500)
            o = parse_opts(pkt)
            offers.append(dict(t_ms=round((time.perf_counter() - t0) * 1000), server=socket.inet_ntoa(o[54]), yiaddr=socket.inet_ntoa(pkt[16:20]),
                               router=socket.inet_ntoa(o[3]), dns=[socket.inet_ntoa(o[6][i:i + 4]) for i in range(0, len(o[6]), 4)],
                               lease=struct.unpack("!I", o[51])[0]))
    except socket.timeout:
        pass
    chosen = offers[0]
    req = dhcp_packet(1, xid, mac, 3, opts=[(50, socket.inet_aton(chosen["yiaddr"])), (54, socket.inet_aton(chosen["server"]))])
    for s in servers:
        c.sendto(req, s.s.getsockname())
    c.settimeout(2)
    pkt, _ = c.recvfrom(1500)
    ack = parse_opts(pkt)
    return dict(offers=offers, chosen=chosen, ack_type=ack[53][0], ack_server=socket.inet_ntoa(ack[54]))


# ---------- SNMP v2c ----------
def tlv(t, v):
    l = len(v)
    return bytes([t]) + (bytes([l]) if l < 128 else bytes([0x81, l])) + v


def oid_enc(oid):
    p = [int(x) for x in oid.split(".")]
    out = bytes([40 * p[0] + p[1]])
    for n in p[2:]:
        enc = [n & 0x7f]; n >>= 7
        while n:
            enc.append(0x80 | (n & 0x7f)); n >>= 7
        out += bytes(reversed(enc))
    return tlv(0x06, out)


def read(buf, i):
    t = buf[i]; l = buf[i + 1]; i += 2
    if l & 0x80:
        n = l & 0x7f; l = int.from_bytes(buf[i:i + n], "big"); i += n
    return t, buf[i:i + l], i + l


def kids(v):
    i, out = 0, []
    while i < len(v):
        t, x, i = read(v, i); out.append((t, x))
    return out


SYS = {"1.3.6.1.2.1.1.1.0": ("str", "Atlas core switch, firmware 15.2(7)E3"), "1.3.6.1.2.1.1.3.0": ("ticks", 0), "1.3.6.1.2.1.1.5.0": ("str", "sw-core-1")}


def snmp_agent(community):
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("127.0.0.1", 0)); start = time.time()

    def run():
        while True:
            pkt, addr = s.recvfrom(1500)
            _, msg, _ = read(pkt, 0)
            (_, ver), (_, comm), (pdu_t, pdu) = kids(msg)
            if comm.decode() != community:
                continue                                       # zła community: agent milczy
            (_, rid), (_, es), (_, ei), (_, vbl) = kids(pdu)
            out = b""
            for _, vb in kids(vbl):
                (_, oidb), _ = kids(vb)
                oid = decode_oid(oidb)
                kind, val = SYS.get(oid, ("none", None))
                if kind == "str":
                    v = tlv(0x04, val.encode())
                elif kind == "ticks":
                    v = tlv(0x43, int((time.time() - start) * 100 + 8640000).to_bytes(4, "big"))
                else:
                    v = tlv(0x80, b"")                       # noSuchObject
                out += tlv(0x30, tlv(0x06, oidb) + v)
            resp = tlv(0x30, tlv(0x02, ver) + tlv(0x04, comm) + tlv(0xa2, tlv(0x02, rid) + tlv(0x02, b"\0") + tlv(0x02, b"\0") + tlv(0x30, out)))
            s.sendto(resp, addr)
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname()


def decode_oid(b):
    p = [b[0] // 40, b[0] % 40]; n = 0
    for x in b[1:]:
        n = (n << 7) | (x & 0x7f)
        if not x & 0x80:
            p.append(n); n = 0
    return ".".join(map(str, p))


def snmp_get(addr, community, oids):
    vbl = b"".join(tlv(0x30, oid_enc(o) + b"\x05\x00") for o in oids)
    pdu = tlv(0xa0, tlv(0x02, b"\x01") + tlv(0x02, b"\0") + tlv(0x02, b"\0") + tlv(0x30, vbl))
    pkt = tlv(0x30, tlv(0x02, b"\x01") + tlv(0x04, community.encode()) + pdu)     # version 1 = v2c
    c = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); c.settimeout(0.8); c.sendto(pkt, addr)
    try:
        r, _ = c.recvfrom(1500)
    except socket.timeout:
        return None, pkt
    _, msg, _ = read(r, 0)
    (_, _), (_, _), (_, pdu) = kids(msg)
    out = {}
    for _, vb in kids(kids(pdu)[3][1]):
        (_, oidb), (t, v) = kids(vb)
        out[decode_oid(oidb)] = v.decode() if t == 0x04 else int.from_bytes(v, "big")
    return out, pkt


# ---------- syslog ----------
FAC = {"kern": 0, "user": 1, "auth": 4, "authpriv": 10, "local0": 16}
SEV = {"emerg": 0, "alert": 1, "crit": 2, "err": 3, "warning": 4, "notice": 5, "info": 6, "debug": 7}


def syslog_5424(fac, sev, app, msgid, msg, sd="-"):
    pri = FAC[fac] * 8 + SEV[sev]
    ts = datetime.datetime(2026, 11, 28, 10, 15, 30, 123000, tzinfo=datetime.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    return pri, f"<{pri}>1 {ts} app-1.atlas.test {app} 4242 {msgid} {sd} {msg}"


def syslog_flood(n=4000):
    """UDP: mały bufor odbiorcy i wolny odbiorca → straty; TCP: wszystko dociera."""
    rx = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); rx.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, 8192); rx.bind(("127.0.0.1", 0))
    got = []

    def run():
        rx.settimeout(1.0)
        try:
            while True:
                d, _ = rx.recvfrom(2048); got.append(d); time.sleep(0.0002)
        except socket.timeout:
            pass
    th = threading.Thread(target=run); th.start()
    tx = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    for i in range(n):
        tx.sendto(syslog_5424("auth", "warning", "sshd", "-", f"Failed password for root from 203.0.113.{i % 250} port 22 seq={i}")[1].encode(), rx.getsockname())
    th.join()
    srv = socket.socket(); srv.bind(("127.0.0.1", 0)); srv.listen(1)
    tcp_got = []

    def tcp_run():
        c, _ = srv.accept(); buf = b""
        while True:
            x = c.recv(65536)
            if not x:
                break
            buf += x
        while buf:
            sp = buf.index(b" "); ln = int(buf[:sp]); tcp_got.append(buf[sp + 1:sp + 1 + ln]); buf = buf[sp + 1 + ln:]
    th2 = threading.Thread(target=tcp_run); th2.start()
    t = socket.create_connection(srv.getsockname())
    for i in range(n):
        m = syslog_5424("auth", "warning", "sshd", "-", f"Failed password for root seq={i}")[1].encode()
        t.sendall(str(len(m)).encode() + b" " + m)                 # octet-counting (RFC 6587)
    t.close(); th2.join()
    return dict(sent=n, udp_received=len(got), udp_lost=n - len(got), tcp_received=len(tcp_got))


# ---------- DNS ----------
def dns_server(records):
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("127.0.0.1", 0))

    def run():
        while True:
            q, addr = s.recvfrom(512)
            i, labels = 12, []
            while q[i]:
                labels.append(q[i + 1:i + 1 + q[i]].decode()); i += 1 + q[i]
            name = ".".join(labels); qend = i + 5
            if name in records and records[name] == "SERVFAIL":
                s.sendto(q[:2] + b"\x81\x82" + q[4:6] + b"\0\0\0\0\0\0" + q[12:qend], addr)
            elif name in records:
                ans = b"\xc0\x0c\x00\x01\x00\x01" + struct.pack("!IH", 60, 4) + socket.inet_aton(records[name])
                s.sendto(q[:2] + b"\x81\x80" + q[4:6] + b"\x00\x01\0\0\0\0" + q[12:qend] + ans, addr)
            else:
                s.sendto(q[:2] + b"\x81\x83" + q[4:6] + b"\0\0\0\0\0\0" + q[12:qend], addr)
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname()


def dns_query(addr, name):
    q = os.urandom(2) + b"\x01\x00\x00\x01\0\0\0\0\0\0" + b"".join(bytes([len(p)]) + p.encode() for p in name.split(".")) + b"\0\x00\x01\x00\x01"
    c = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); c.settimeout(2); c.sendto(q, addr)
    r, _ = c.recvfrom(512)
    rcode = r[3] & 0x0f
    ip = socket.inet_ntoa(r[-4:]) if rcode == 0 and struct.unpack("!H", r[6:8])[0] else None
    return dict(rcode={0: "NOERROR", 2: "SERVFAIL", 3: "NXDOMAIN"}[rcode], ip=ip)


MATRIX = [
    ("Nowe laptopy dostają 169.254.x.x", "DHCP"),
    ("Hosty mają poprawne IP, ale bramę 10.20.0.66 i DNS 10.20.0.66", "DHCP (fałszywy serwer)"),
    ("curl https://api.partner.test: Could not resolve host", "DNS"),
    ("Certyfikaty „not yet valid” na jednym serwerze", "NTP"),
    ("Monitoring nie pokazuje obciążenia przełączników od rana", "SNMP"),
    ("SIEM nie ma logów z zapory od 3 godzin", "syslog"),
    ("Połączenia do bazy po nazwie trwają 5 s, po IP natychmiast", "DNS"),
    ("Po 8 godzinach pracy stacje tracą sieć", "DHCP (dzierżawa nieodnowiona)"),
    ("Logowanie Kerberos: KRB_AP_ERR_SKEW", "NTP"),
    ("Pułapki o awariach łącza nie dochodzą do NMS", "SNMP (trap UDP 162)"),
]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    good = DhcpServer("10.20.0.1", ["10.20.0.101", "10.20.0.102"], "10.20.0.1", ["10.20.0.53", "10.20.0.54"], 0.05, 68)
    d1 = dhcp_client([good])
    rogue = DhcpServer("10.20.0.66", ["10.20.0.200"], "10.20.0.66", ["10.20.0.66"], 0.0, 68)
    d2 = dhcp_client([good, rogue], mac=b"\x02\xab\xcd\x00\x00\x18")
    rogue_detect = sorted({o["server"] for o in d2["offers"]})
    agent = snmp_agent("Atlas-RO-7731")
    ok, pkt = snmp_get(agent, "Atlas-RO-7731", ["1.3.6.1.2.1.1.1.0", "1.3.6.1.2.1.1.3.0", "1.3.6.1.2.1.1.5.0"])
    bad, _ = snmp_get(agent, "public", ["1.3.6.1.2.1.1.1.0"])
    pri_a, line_a = syslog_5424("auth", "warning", "sshd", "-", "Failed password for root from 203.0.113.9 port 22")
    pri_b, line_b = syslog_5424("local0", "err", "atlas-api", "PAY500", "Payment gateway timeout",
                                sd='[atlas@32473 orderId="A-1001" traceId="4bf92f3577b34da6"]')
    flood = syslog_flood()
    dns = dns_server({"api.partner.test": "198.51.100.20", "db.atlas.test": "SERVFAIL"})
    dq = {n: dns_query(dns, n) for n in ("api.partner.test", "db.atlas.test", "nie-ma.atlas.test")}
    assert d1["ack_type"] == 5 and d1["chosen"]["router"] == "10.20.0.1" and d1["chosen"]["lease"] == 3600
    assert d2["chosen"]["server"] == "10.20.0.66" and d2["ack_server"] == "10.20.0.66" and rogue_detect == ["10.20.0.1", "10.20.0.66"]
    assert ok["1.3.6.1.2.1.1.5.0"] == "sw-core-1" and bad is None and b"Atlas-RO-7731" in pkt
    assert pri_a == 36 and pri_b == 131 and line_a.startswith("<36>1 2026-11-28T10:15:30.123Z")
    assert flood["tcp_received"] == flood["sent"]
    assert dq["api.partner.test"]["ip"] == "198.51.100.20" and dq["db.atlas.test"]["rcode"] == "SERVFAIL" and dq["nie-ma.atlas.test"]["rcode"] == "NXDOMAIN"
    assert ipaddress.ip_address("169.254.10.10").is_link_local
    out = dict(dhcp_good=d1, dhcp_rogue=d2, rogue_servers=rogue_detect, snmp=dict(values=ok, bad_community=bad, packet_hex=pkt.hex(), packet_len=len(pkt)),
               syslog=dict(a=dict(pri=pri_a, line=line_a), b=dict(pri=pri_b, line=line_b), flood=flood), dns=dq, matrix=MATRIX)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
