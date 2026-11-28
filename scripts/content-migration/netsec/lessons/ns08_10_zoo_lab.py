"""Lab 08/10 (Boss): zoo protokołów — plik pcap z ruchem kilkunastu protokołów i klasyfikator po treści.

1. Budowa pliku pcap (libpcap, Ethernet/IPv4/TCP|UDP z poprawnymi sumami kontrolnymi) z pierwszymi bajtami
   16 przepływów: DNS, HTTP z Basic Auth, TLS 1.3 (prawdziwy ClientHello z modułu ssl), SSH, FTP, SMTP+STARTTLS,
   Telnet, MQTT, SNMP v2c, syslog, NTP, DHCP, SIP, LDAP simple bind, Redis bez hasła oraz SSH ukryte na porcie 443.
2. Odczyt pcap własnym parserem i klasyfikacja po sygnaturach ładunku (nie po porcie): protokół, wersja/szczegół,
   czy szyfrowany, czy w jawnym tekście są poświadczenia, port niezgodny z protokołem, bezpieczny zamiennik.
Uruchom: python -I ns08_10_zoo_lab.py [--json] [--pcap plik.pcap]
"""
import base64
import json
import os
import re
import socket
import ssl
import struct
import sys
import tempfile

CLIENT, SERVER = "10.30.0.15", "10.30.0.80"


def tls_client_hello(sni):
    ctx = ssl.create_default_context(); ctx.minimum_version = ssl.TLSVersion.TLSv1_3
    inc, out = ssl.MemoryBIO(), ssl.MemoryBIO()
    obj = ctx.wrap_bio(inc, out, server_hostname=sni)
    try:
        obj.do_handshake()
    except ssl.SSLWantReadError:
        pass
    return out.read()


def build_flows():
    auth = base64.b64encode(b"admin:Lato2026!").decode()
    snmp_comm = b"public"
    snmp = (b"\x30\x26\x02\x01\x01\x04" + bytes([len(snmp_comm)]) + snmp_comm +
            b"\xa0\x19\x02\x01\x01\x02\x01\x00\x02\x01\x00\x30\x0e\x30\x0c\x06\x08\x2b\x06\x01\x02\x01\x01\x01\x00\x05\x00")
    mqtt_payload = b"\x00\x04MQTT\x04\xc2\x00\x1e" + b"\x00\x09czujnik-9" + b"\x00\x09czujnik-9" + b"\x00\x08Hala#999"
    mqtt = b"\x10" + bytes([len(mqtt_payload)]) + mqtt_payload
    dn, pw = b"cn=admin,dc=atlas,dc=test", b"LdapAdm1n"
    bind = b"\x02\x01\x03\x04" + bytes([len(dn)]) + dn + b"\x80" + bytes([len(pw)]) + pw
    ldap = b"\x30" + bytes([len(bind) + 5]) + b"\x02\x01\x01\x60" + bytes([len(bind)]) + bind
    dns = os.urandom(2) + b"\x01\x00\x00\x01\0\0\0\0\0\0\x03api\x05atlas\x04test\x00\x00\x01\x00\x01"
    ntp = bytes([0x23]) + bytes(47)
    dhcp = (struct.pack("!BBBBIHH", 1, 1, 6, 0, 0x3903F326, 0, 0x8000) + bytes(16) + b"\x02\xab\xcd\x00\x00\x99" + bytes(10) + bytes(192)
            + b"\x63\x82\x53\x63\x35\x01\x01\xff")
    sip = (b"INVITE sip:2002@atlas.test SIP/2.0\r\nVia: SIP/2.0/UDP 10.30.0.15:5060;branch=z9hG4bK77\r\nFrom: <sip:1001@atlas.test>;tag=a1\r\n"
           b"To: <sip:2002@atlas.test>\r\nCall-ID: 77@10.30.0.15\r\nCSeq: 1 INVITE\r\nContent-Length: 0\r\n\r\n")
    return [
        ("udp", 53001, 53, dns),
        ("tcp", 50001, 80, f"GET /admin HTTP/1.1\r\nHost: intranet.atlas.test\r\nAuthorization: Basic {auth}\r\n\r\n".encode()),
        ("tcp", 50002, 443, tls_client_hello("api.atlas.test")),
        ("tcp", 50003, 22, b"SSH-2.0-OpenSSH_9.7\r\n"),
        ("tcp", 50004, 21, b"USER partner\r\nPASS Partner#2026\r\n"),
        ("tcp", 50005, 587, b"EHLO app.atlas.test\r\nSTARTTLS\r\n"),
        ("tcp", 50006, 23, b"\xff\xfd\x18\xff\xfd\x20\xff\xfb\x01admin\r\nhunter2\r\n"),
        ("tcp", 50007, 1883, mqtt),
        ("udp", 50008, 161, snmp),
        ("udp", 50009, 514, b"<38>1 2026-11-28T10:00:00Z fw-1 sshd 42 - - Accepted password for root from 10.30.0.15"),
        ("udp", 123, 123, ntp),
        ("udp", 68, 67, dhcp),
        ("udp", 5060, 5060, sip),
        ("tcp", 50010, 389, ldap),
        ("tcp", 50011, 6379, b"*1\r\n$4\r\nPING\r\n*2\r\n$4\r\nKEYS\r\n$1\r\n*\r\n"),
        ("tcp", 50012, 443, b"SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.10\r\n"),
    ]


# ---------- pcap ----------
def csum(b):
    if len(b) % 2:
        b += b"\0"
    s = sum(struct.unpack(f"!{len(b) // 2}H", b))
    while s >> 16:
        s = (s & 0xffff) + (s >> 16)
    return ~s & 0xffff


def frame(proto, sport, dport, payload, seq):
    src, dst = socket.inet_aton(CLIENT), socket.inet_aton(SERVER)
    if proto == "tcp":
        hdr = struct.pack("!HHIIBBHHH", sport, dport, seq, 1, 5 << 4, 0x18, 64240, 0, 0)
        ph = src + dst + struct.pack("!BBH", 0, 6, len(hdr) + len(payload))
        c = csum(ph + hdr + payload); l4 = hdr[:16] + struct.pack("!H", c) + hdr[18:]; pn = 6
    else:
        hdr = struct.pack("!HHHH", sport, dport, 8 + len(payload), 0)
        ph = src + dst + struct.pack("!BBH", 0, 17, len(hdr) + len(payload))
        c = csum(ph + hdr + payload) or 0xffff; l4 = hdr[:6] + struct.pack("!H", c); pn = 17
    tot = 20 + len(l4) + len(payload)
    ip = struct.pack("!BBHHHBBH4s4s", 0x45, 0, tot, seq & 0xffff, 0x4000, 64, pn, 0, src, dst)
    ip = ip[:10] + struct.pack("!H", csum(ip)) + ip[12:]
    eth = b"\x02\x00\x00\x00\x00\x80" + b"\x02\x00\x00\x00\x00\x15" + b"\x08\x00"
    return eth + ip + l4 + payload


def write_pcap(path, flows):
    with open(path, "wb") as f:
        f.write(struct.pack("<IHHiIII", 0xa1b2c3d4, 2, 4, 0, 0, 65535, 1))
        for i, (p, sp, dp, pl) in enumerate(flows):
            fr = frame(p, sp, dp, pl, 1000 + i)
            f.write(struct.pack("<IIII", 1764324000 + i, 0, len(fr), len(fr)) + fr)


def read_pcap(path):
    data = open(path, "rb").read()
    magic, = struct.unpack("<I", data[:4]); assert magic == 0xa1b2c3d4
    i, out = 24, []
    while i < len(data):
        ts, _, caplen, _ = struct.unpack("<IIII", data[i:i + 16]); fr = data[i + 16:i + 16 + caplen]; i += 16 + caplen
        ip = fr[14:]; ihl = (ip[0] & 15) * 4; proto = ip[9]
        assert csum(ip[:ihl]) == 0
        l4 = ip[ihl:]
        if proto == 6:
            sp, dp = struct.unpack("!HH", l4[:4]); off = (l4[12] >> 4) * 4; pl = l4[off:]; t = "tcp"
        else:
            sp, dp = struct.unpack("!HH", l4[:4]); pl = l4[8:]; t = "udp"
        ph = ip[12:20] + struct.pack("!BBH", 0, proto, len(l4))
        out.append(dict(ts=ts, transport=t, sport=sp, dport=dp, payload=pl, l4_ok=csum(ph + l4) == 0))
    return out


# ---------- klasyfikator ----------
WELL_KNOWN = {"DNS": 53, "HTTP": 80, "TLS": 443, "SSH": 22, "FTP": 21, "SMTP": 587, "Telnet": 23, "MQTT": 1883, "SNMP": 161, "syslog": 514,
              "NTP": 123, "DHCP": 67, "SIP": 5060, "LDAP": 389, "Redis": 6379}
SAFE = {"DNS": "DoT/DoH lub DNSSEC + resolver wewnętrzny", "HTTP": "HTTPS (TLS 1.3) + OIDC zamiast Basic", "TLS": "— (już szyfrowany)",
        "SSH": "— (już szyfrowany; port 22 tylko z bastionu)", "FTP": "SFTP lub FTPS z PROT P", "SMTP": "submission 465 lub wymagany STARTTLS",
        "Telnet": "SSH", "MQTT": "MQTT przez TLS 8883 + ACL", "SNMP": "SNMPv3 authPriv", "syslog": "syslog przez TLS 6514",
        "NTP": "NTS", "DHCP": "DHCP snooping (protokół bez szyfrowania)", "SIP": "SIP TLS 5061 + SRTP", "LDAP": "LDAPS 636 / wymagany StartTLS",
        "Redis": "Redis z TLS, ACL i hasłem (requirepass), tylko sieć wewnętrzna"}


def tls_info(pl):
    if len(pl) < 6 or pl[0] != 0x16 or pl[5] != 0x01:
        return None
    i = 5 + 4 + 2 + 32; sid = pl[i]; i += 1 + sid
    cs = struct.unpack("!H", pl[i:i + 2])[0]; i += 2 + cs
    cm = pl[i]; i += 1 + cm
    end = i + 2 + struct.unpack("!H", pl[i:i + 2])[0]; i += 2
    sni, versions, alpn = None, [], []
    while i < end:
        et, el = struct.unpack("!HH", pl[i:i + 4]); ed = pl[i + 4:i + 4 + el]; i += 4 + el
        if et == 0:
            sni = ed[5:5 + struct.unpack("!H", ed[3:5])[0]].decode()
        elif et == 43:
            versions = [struct.unpack("!H", ed[1 + j:3 + j])[0] for j in range(0, ed[0], 2)]
    return dict(sni=sni, record_version=hex(struct.unpack("!H", pl[1:3])[0]), supported_versions=[hex(v) for v in versions], cipher_suites=cs // 2)


def classify(p):
    pl, t = p["payload"], p["transport"]
    det, proto, enc, creds = "", None, False, None
    ti = tls_info(pl) if t == "tcp" else None
    if ti:
        proto, enc, det = "TLS", True, f"ClientHello, SNI {ti['sni']}, wersje {','.join(ti['supported_versions'])}"
    elif pl.startswith(b"SSH-"):
        proto, enc, det = "SSH", True, pl.split(b"\r\n")[0].decode()
    elif re.match(rb"^(GET|POST|PUT|HEAD|DELETE) \S+ HTTP/1\.[01]\r\n", pl):
        proto, det = "HTTP", pl.split(b"\r\n")[0].decode()
        m = re.search(rb"Authorization: Basic (\S+)", pl)
        if m:
            creds = base64.b64decode(m.group(1)).decode()
    elif re.match(rb"^(INVITE|REGISTER|OPTIONS|BYE|ACK) sip:", pl):
        proto, det = "SIP", pl.split(b"\r\n")[0].decode()
    elif pl.startswith(b"USER ") and b"PASS " in pl:
        proto = "FTP"; u = re.search(rb"USER (\S+)", pl).group(1).decode(); w = re.search(rb"PASS (\S+)", pl).group(1).decode()
        creds, det = f"{u}:{w}", "USER/PASS"
    elif pl.startswith(b"EHLO ") or pl.startswith(b"HELO "):
        proto, det = "SMTP", "EHLO" + (" + STARTTLS (dalej szyfrowane)" if b"STARTTLS" in pl else "")
        enc = b"STARTTLS" in pl
    elif pl.startswith(b"\xff") and pl[1] in (0xfb, 0xfc, 0xfd, 0xfe):
        proto, det = "Telnet", "negocjacja IAC"
        rest = pl.replace(b"\xff\xfd\x18", b"").replace(b"\xff\xfd\x20", b"").replace(b"\xff\xfb\x01", b"").split(b"\r\n")
        creds = f"{rest[0].decode()}:{rest[1].decode()}"
    elif pl[:1] == b"\x10" and pl[2:8] == b"\x00\x04MQTT":
        proto, det = "MQTT", f"CONNECT v3.1.1 (poziom {pl[8]})"
        flags = pl[9]; i = 12
        cid = pl[i + 2:i + 2 + struct.unpack('!H', pl[i:i + 2])[0]]; i += 2 + len(cid)
        if flags & 0x80:
            u = pl[i + 2:i + 2 + struct.unpack('!H', pl[i:i + 2])[0]]; i += 2 + len(u)
            w = pl[i + 2:i + 2 + struct.unpack('!H', pl[i:i + 2])[0]] if flags & 0x40 else b""
            creds = f"{u.decode()}:{w.decode()}"
    elif pl[:1] == b"\x30" and pl[2:4] == b"\x02\x01" and pl[5] == 0x04 and t == "udp":
        ver = {0: "v1", 1: "v2c", 3: "v3"}[pl[4]]; cl = pl[6]
        proto, det = "SNMP", f"{ver}, GetRequest"; creds = "community=" + pl[7:7 + cl].decode()
    elif pl[:1] == b"\x30" and t == "tcp" and b"\x60" in pl[:12]:
        j = pl.index(b"\x60", 4); bind = pl[j + 2:]
        dnl = bind[4]; dn = bind[5:5 + dnl].decode(); pw = bind[5 + dnl + 2:5 + dnl + 2 + bind[5 + dnl + 1]].decode()
        proto, det, creds = "LDAP", "BindRequest (simple, v3)", f"{dn}:{pw}"
    elif re.match(rb"^<\d{1,3}>", pl):
        pri = int(re.match(rb"^<(\d+)>", pl).group(1)); proto, det = "syslog", f"PRI {pri} (facility {pri // 8}, severity {pri % 8})"
    elif pl.startswith(b"*") and b"\r\n$" in pl:
        proto, det = "Redis", "RESP: " + " ".join(x.decode() for x in re.findall(rb"\$\d+\r\n([^\r]+)", pl))
    elif t == "udp" and len(pl) >= 240 and pl[236:240] == b"\x63\x82\x53\x63":
        proto, det = "DHCP", {1: "DISCOVER", 3: "REQUEST"}.get(pl[242], "?")
    elif t == "udp" and len(pl) == 48 and (pl[0] & 7) in (3, 4):
        proto, det = "NTP", f"v{(pl[0] >> 3) & 7}, tryb {pl[0] & 7} (klient)"
    elif t == "udp" and len(pl) > 12 and struct.unpack("!H", pl[4:6])[0] >= 1 and (pl[2] & 0x80) == 0:
        i, labels = 12, []
        while pl[i]:
            labels.append(pl[i + 1:i + 1 + pl[i]].decode()); i += 1 + pl[i]
        qt = struct.unpack("!H", pl[i + 1:i + 3])[0]
        proto, det = "DNS", f"zapytanie {({1: 'A', 28: 'AAAA'}).get(qt, qt)} {'.'.join(labels)}"
    proto = proto or "nieznany"
    exp = WELL_KNOWN.get(proto)
    port_mismatch = exp is not None and exp not in (p["dport"], p["sport"]) and not (proto == "SMTP" and p["dport"] in (25, 465, 587))
    return dict(transport=t, sport=p["sport"], dport=p["dport"], protocol=proto, detail=det, encrypted=enc, cleartext_credentials=creds,
                port_mismatch=port_mismatch, replacement=SAFE.get(proto, "?"), l4_checksum_ok=p["l4_ok"])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    flows = build_flows()
    path = None
    if "--pcap" in sys.argv:
        path = sys.argv[sys.argv.index("--pcap") + 1]
    tmp = path or os.path.join(tempfile.mkdtemp(prefix="ns0810-"), "zoo.pcap")
    write_pcap(tmp, flows)
    size = os.path.getsize(tmp)
    pkts = read_pcap(tmp)
    res = [classify(p) for p in pkts]
    if not path:
        os.remove(tmp); os.rmdir(os.path.dirname(tmp))
    protos = [r["protocol"] for r in res]
    assert protos == ["DNS", "HTTP", "TLS", "SSH", "FTP", "SMTP", "Telnet", "MQTT", "SNMP", "syslog", "NTP", "DHCP", "SIP", "LDAP", "Redis", "SSH"], protos
    assert all(r["l4_checksum_ok"] for r in res)
    assert res[15]["port_mismatch"] and res[15]["dport"] == 443 and not any(r["port_mismatch"] for r in res[:15])
    assert res[1]["cleartext_credentials"] == "admin:Lato2026!" and res[4]["cleartext_credentials"] == "partner:Partner#2026"
    assert res[13]["cleartext_credentials"] == "cn=admin,dc=atlas,dc=test:LdapAdm1n" and res[7]["cleartext_credentials"] == "czujnik-9:Hala#999"
    assert res[6]["cleartext_credentials"] == "admin:hunter2" and res[8]["cleartext_credentials"] == "community=public"
    assert "api.atlas.test" in res[2]["detail"] and "0x304" in res[2]["detail"]
    summary = dict(total=len(res), encrypted=sum(r["encrypted"] for r in res), with_credentials=sum(1 for r in res if r["cleartext_credentials"]),
                   tcp=sum(r["transport"] == "tcp" for r in res), udp=sum(r["transport"] == "udp" for r in res))
    out = dict(pcap_bytes=size, packets=len(pkts), flows=res, summary=summary)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for i, r in enumerate(res, 1):
        print(f"{i:2} {r['transport']} {r['sport']:>5}→{r['dport']:<5} {r['protocol']:<8} {'szyfr.' if r['encrypted'] else 'JAWNIE':<7} "
              f"{r['cleartext_credentials'] or '':<38} {'PORT!' if r['port_mismatch'] else ''} {r['detail'][:60]}")
    print(json.dumps(summary, ensure_ascii=False))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
