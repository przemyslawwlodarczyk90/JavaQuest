"""Lab 08/07: zdalny pulpit i głos — SIP, SDP, RTP, STUN, RFB (VNC) i sonda RDP.

1. SIP przez UDP (RFC 3261) między UAC a UAS na 127.0.0.1: REGISTER z wyzwaniem Digest (401) i odpowiedzią MD5,
   INVITE z SDP (RFC 4566) → 100 Trying → 180 Ringing → 200 OK (SDP) → ACK → RTP → BYE → 200 OK.
   Offline: atak słownikowy na przechwyconą odpowiedź Digest (słabe hasło konta SIP).
2. RTP (RFC 3550): 50 pakietów PCMU co 20 ms z losowym opóźnieniem i 2 zgubionymi; odbiorca liczy
   straty z numerów sekwencji i jitter wg wzoru J += (|D| − J)/16.
3. STUN Binding (RFC 8489) przez „NAT” (proxy UDP zmieniający port źródłowy): XOR-MAPPED-ADDRESS pokazuje
   adres widziany z zewnątrz.
4. RFB (VNC): handshake wersji i lista typów zabezpieczeń (None = bez hasła).
5. RDP: sonda X.224 Connection Request z RDP_NEG_REQ do 127.0.0.1:3389 (jeśli usługa działa).
Uruchom: python -I ns08_07_remote_voip_lab.py [--json]
"""
import hashlib
import json
import os
import random
import re
import socket
import struct
import sys
import threading
import time

REALM, USER, PASSWORD = "atlas.test", "1001", "1234"
WORDLIST = ["password", "1001", "0000", "admin", "qwerty", "1234", "atlas2026"]


def md5(s):
    return hashlib.md5(s.encode()).hexdigest()


def digest_response(user, realm, pw, method, uri, nonce):
    return md5(f"{md5(f'{user}:{realm}:{pw}')}:{nonce}:{md5(f'{method}:{uri}')}")


def sip_msg(start, headers, body=""):
    h = "".join(f"{k}: {v}\r\n" for k, v in headers)
    return f"{start}\r\n{h}Content-Length: {len(body.encode())}\r\n\r\n{body}".encode()


def parse(data):
    head, _, body = data.decode().partition("\r\n\r\n")
    lines = head.split("\r\n")
    hdr = {}
    for l in lines[1:]:
        k, _, v = l.partition(":"); hdr[k.strip().lower()] = v.strip()
    return lines[0], hdr, body


def sdp(ip, port, sess):
    return (f"v=0\r\no=- {sess} 1 IN IP4 {ip}\r\ns=Atlas call\r\nc=IN IP4 {ip}\r\nt=0 0\r\n"
            f"m=audio {port} RTP/AVP 0 8 101\r\na=rtpmap:0 PCMU/8000\r\na=rtpmap:8 PCMA/8000\r\na=rtpmap:101 telephone-event/8000\r\na=ptime:20\r\n")


class Uas:
    """Serwer SIP (rejestrator + odbiorca połączenia) i odbiornik RTP."""
    def __init__(self):
        self.s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); self.s.bind(("127.0.0.1", 0))
        self.rtp = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); self.rtp.bind(("127.0.0.1", 0))
        self.nonce = os.urandom(8).hex()
        self.log, self.registered, self.rtp_rx = [], False, []
        threading.Thread(target=self.run, daemon=True).start()
        threading.Thread(target=self.rtp_run, daemon=True).start()

    def reply(self, code, reason, hdr, addr, extra=(), body=""):
        hs = [("Via", hdr["via"]), ("From", hdr["from"]), ("To", hdr["to"] + ("" if "tag=" in hdr["to"] else ";tag=uas1")),
              ("Call-ID", hdr["call-id"]), ("CSeq", hdr["cseq"]), *extra]
        self.s.sendto(sip_msg(f"SIP/2.0 {code} {reason}", hs, body), addr)
        self.log.append(f"{code} {reason}")

    def run(self):
        while True:
            data, addr = self.s.recvfrom(4096)
            start, hdr, body = parse(data)
            method = start.split()[0]
            self.log.append(method)
            if method == "REGISTER":
                auth = hdr.get("authorization")
                if not auth:
                    self.reply(401, "Unauthorized", hdr, addr, [("WWW-Authenticate", f'Digest realm="{REALM}", nonce="{self.nonce}", algorithm=MD5')])
                else:
                    p = dict(re.findall(r'(\w+)="([^"]*)"', auth))
                    ok = p["response"] == digest_response(p["username"], REALM, PASSWORD, "REGISTER", p["uri"], self.nonce)
                    self.registered = ok
                    self.reply(200 if ok else 403, "OK" if ok else "Forbidden", hdr, addr, [("Expires", "3600")])
            elif method == "INVITE":
                self.reply(100, "Trying", hdr, addr)
                self.reply(180, "Ringing", hdr, addr)
                time.sleep(0.05)
                self.reply(200, "OK", hdr, addr, [("Contact", f"<sip:2002@127.0.0.1:{self.s.getsockname()[1]}>"), ("Content-Type", "application/sdp")],
                           sdp("127.0.0.1", self.rtp.getsockname()[1], 2002))
            elif method == "ACK":
                pass
            elif method == "BYE":
                self.reply(200, "OK", hdr, addr)

    def rtp_run(self):
        while True:
            try:
                pkt, _ = self.rtp.recvfrom(2048)
            except OSError:
                return
            self.rtp_rx.append((time.perf_counter(), pkt))


def rtp_send(dst, count=50, drop=(17, 33)):
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    ssrc, seq0, ts0 = random.getrandbits(32), random.getrandbits(16), random.getrandbits(32)
    rnd = random.Random(808)
    start = time.perf_counter()
    for i in range(count):
        target = start + i * 0.020 + rnd.uniform(0, 0.012)   # zmienne opóźnienie nadawania = jitter
        while time.perf_counter() < target:
            time.sleep(0.001)
        if i in drop:
            continue
        hdr = struct.pack("!BBHII", 0x80, 0, (seq0 + i) & 0xffff, (ts0 + i * 160) & 0xffffffff, ssrc)
        s.sendto(hdr + bytes([0xff]) * 160, dst)           # 160 próbek PCMU = 20 ms przy 8 kHz
    return dict(ssrc=ssrc, seq0=seq0)


def rtp_analyse(rx):
    J, prev, seqs = 0.0, None, []
    for t, pkt in rx:
        b0, pt, seq, ts, ssrc = struct.unpack("!BBHII", pkt[:12])
        seqs.append(seq)
        arrival = t * 8000                                  # w jednostkach zegara RTP (8 kHz)
        if prev:
            D = (arrival - prev[0]) - (ts - prev[1])
            J += (abs(D) - J) / 16
        prev = (arrival, ts)
    expected = (seqs[-1] - seqs[0]) % 65536 + 1
    first = struct.unpack("!BBHII", rx[0][1][:12])
    return dict(version=first[0] >> 6, payload_type=first[1] & 0x7f, ssrc=first[4], received=len(rx), expected=expected,
                lost=expected - len(rx), loss_pct=round(100 * (expected - len(rx)) / expected, 1), jitter_ms=round(J / 8, 2),
                payload=len(rx[0][1]) - 12)


def sip_call(uas):
    c = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); c.bind(("127.0.0.1", 0)); c.settimeout(3)
    me = c.getsockname()[1]; dst = uas.s.getsockname()
    capture = []

    def send(m):
        capture.append(m); c.sendto(m, dst)

    def recv():
        d, _ = c.recvfrom(4096); capture.append(d); return parse(d)
    base = lambda method, cseq, cid, extra=(), body="": sip_msg(f"{method} sip:{'atlas.test' if method == 'REGISTER' else '2002@atlas.test'} SIP/2.0",
                                                                [("Via", f"SIP/2.0/UDP 127.0.0.1:{me};branch=z9hG4bK{os.urandom(4).hex()}"),
                                                                 ("From", "<sip:1001@atlas.test>;tag=uac1"),
                                                                 ("To", "<sip:1001@atlas.test>" if method == "REGISTER" else "<sip:2002@atlas.test>"),
                                                                 ("Call-ID", cid), ("CSeq", f"{cseq} {method}"), ("Max-Forwards", "70"), *extra], body)
    send(base("REGISTER", 1, "reg-1"))
    st, h, _ = recv()
    nonce = re.search(r'nonce="([^"]+)"', h["www-authenticate"]).group(1)
    resp = digest_response(USER, REALM, PASSWORD, "REGISTER", "sip:atlas.test", nonce)
    send(base("REGISTER", 2, "reg-1", [("Authorization", f'Digest username="{USER}", realm="{REALM}", nonce="{nonce}", uri="sip:atlas.test", response="{resp}", algorithm=MD5')]))
    st2, _, _ = recv()
    cid = "call-" + os.urandom(4).hex()
    send(base("INVITE", 1, cid, [("Contact", f"<sip:1001@127.0.0.1:{me}>"), ("Content-Type", "application/sdp")], sdp("127.0.0.1", 40000, 1001)))
    flow = []
    while True:
        st3, h3, body3 = recv(); flow.append(st3.split(" ", 1)[1])
        if st3.startswith("SIP/2.0 200"):
            break
    rtp_port = int(re.search(r"m=audio (\d+)", body3).group(1))
    codecs = re.findall(r"a=rtpmap:\d+ ([\w-]+)/", body3)
    send(base("ACK", 1, cid))
    info = rtp_send(("127.0.0.1", rtp_port))
    time.sleep(0.2)
    send(base("BYE", 2, cid))
    st4, _, _ = recv()
    return dict(register=[st.split(" ", 1)[1], st2.split(" ", 1)[1]], nonce=nonce, response=resp, invite_flow=flow, bye=st4.split(" ", 1)[1],
                rtp_port=rtp_port, codecs=codecs, capture=b"".join(capture).decode(), ssrc=info["ssrc"])


def crack(nonce, response):
    for w in WORDLIST:
        if digest_response(USER, REALM, w, "REGISTER", "sip:atlas.test", nonce) == response:
            return w, WORDLIST.index(w) + 1
    return None, len(WORDLIST)


# ---------- STUN przez NAT ----------
MAGIC = 0x2112A442


def stun_server():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("127.0.0.1", 0))

    def run():
        while True:
            req, addr = s.recvfrom(2048)
            typ, ln, cookie = struct.unpack("!HHI", req[:8]); tid = req[8:20]
            assert typ == 0x0001 and cookie == MAGIC
            ip = struct.unpack("!I", socket.inet_aton(addr[0]))[0]
            attr = struct.pack("!HHBBH", 0x0020, 8, 0, 1, addr[1] ^ (MAGIC >> 16)) + struct.pack("!I", ip ^ MAGIC)
            s.sendto(struct.pack("!HHI", 0x0101, len(attr), MAGIC) + tid + attr, addr)
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname()


def nat(target):
    """Proxy UDP: klient → NAT (nowy port zewnętrzny) → serwer."""
    inside = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); inside.bind(("127.0.0.1", 0))
    outside = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); outside.bind(("127.0.0.1", 0))
    peer = {}

    def up():
        while True:
            d, a = inside.recvfrom(2048); peer["c"] = a; outside.sendto(d, target)

    def down():
        while True:
            d, _ = outside.recvfrom(2048); inside.sendto(d, peer["c"])
    threading.Thread(target=up, daemon=True).start(); threading.Thread(target=down, daemon=True).start()
    return inside.getsockname(), outside.getsockname()[1]


def stun_query(via):
    c = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); c.bind(("127.0.0.1", 0)); c.settimeout(3)
    tid = os.urandom(12)
    c.sendto(struct.pack("!HHI", 0x0001, 0, MAGIC) + tid, via)
    r, _ = c.recvfrom(2048)
    assert r[8:20] == tid
    xport = struct.unpack("!H", r[26:28])[0] ^ (MAGIC >> 16)
    xip = socket.inet_ntoa(struct.pack("!I", struct.unpack("!I", r[28:32])[0] ^ MAGIC))
    raw_port = struct.unpack("!H", r[26:28])[0]
    return dict(local_port=c.getsockname()[1], mapped=f"{xip}:{xport}", xport_raw=raw_port, msg_type=hex(struct.unpack('!H', r[:2])[0]))


# ---------- RFB ----------
def rfb_server(types):
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)

    def run():
        c, _ = s.accept(); c.sendall(b"RFB 003.008\n"); c.recv(12)
        c.sendall(bytes([len(types)]) + bytes(types)); c.recv(1); c.close()
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname()


def rfb_client(addr):
    with socket.create_connection(addr, timeout=3) as c:
        ver = c.recv(12).decode().strip(); c.sendall(b"RFB 003.008\n")
        n = c.recv(1)[0]; types = list(c.recv(n)); c.sendall(bytes([types[0]]))
    names = {1: "None", 2: "VNC Authentication", 19: "VeNCrypt", 16: "Tight"}
    return dict(version=ver, types=[names.get(t, str(t)) for t in types])


def rdp_probe(port=3389):
    neg = struct.pack("<BBHI", 0x01, 0, 8, 0x0000000B)   # TYPE_RDP_NEG_REQ, PROTOCOL_SSL|HYBRID|HYBRID_EX
    x224 = bytes([6 + len(neg), 0xE0, 0, 0, 0, 0, 0]) + neg
    tpkt = struct.pack("!BBH", 3, 0, 4 + len(x224)) + x224
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=1) as s:
            s.sendall(tpkt); r = s.recv(64)
    except OSError:
        return None
    if len(r) >= 19 and r[11] == 0x02:
        sel = struct.unpack("<I", r[15:19])[0]
        return {1: "TLS", 2: "CredSSP (NLA)", 8: "CredSSP EX (NLA)", 0: "standard RDP security"}.get(sel, hex(sel))
    return "odpowiedź " + r[:19].hex()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    uas = Uas()
    call = sip_call(uas)
    time.sleep(0.2)
    rtp = rtp_analyse(uas.rtp_rx)
    pw, tries = crack(call["nonce"], call["response"])
    st_addr = stun_server()
    inside, ext_port = nat(st_addr)
    stun = stun_query(inside)
    vnc_open, vnc_pw = rfb_client(rfb_server([1])), rfb_client(rfb_server([2, 19]))
    rdp = rdp_probe()
    assert call["register"] == ["401 Unauthorized", "200 OK"] and uas.registered
    assert call["invite_flow"] == ["100 Trying", "180 Ringing", "200 OK"] and call["bye"] == "200 OK"
    assert "m=audio" in call["capture"] and f'response="{call["response"]}"' in call["capture"]
    # wektor z RFC 2617 §3.5 (qop=auth): Mufasa / Circle Of Life — te same HA1 i HA2 co w digest_response
    ha1, ha2 = md5("Mufasa:testrealm@host.com:Circle Of Life"), md5("GET:/dir/index.html")
    assert md5(f"{ha1}:dcd98b7102dd2f0e8b11d0f600bfb0c093:00000001:0a4f113b:auth:{ha2}") == "6629fae49393a05397450978507c4ef1"
    assert pw == PASSWORD
    assert rtp["lost"] == 2 and rtp["expected"] == 50 and rtp["version"] == 2 and rtp["payload_type"] == 0 and rtp["payload"] == 160
    assert stun["mapped"] == f"127.0.0.1:{ext_port}" and stun["local_port"] != ext_port
    assert vnc_open["types"] == ["None"]
    out = dict(sip=dict(register=call["register"], invite_flow=call["invite_flow"], bye=call["bye"], codecs=call["codecs"], rtp_port=call["rtp_port"],
                        nonce=call["nonce"], response=call["response"], sdp_visible="m=audio" in call["capture"]),
               uas_log=uas.log, crack=dict(password=pw, tries=tries, wordlist=len(WORDLIST)), rtp=rtp,
               stun=dict(local_port=stun["local_port"], external_port=ext_port, mapped=stun["mapped"], xport_raw=stun["xport_raw"], msg_type=stun["msg_type"]),
               vnc=dict(open=vnc_open, protected=vnc_pw), rdp=rdp)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
