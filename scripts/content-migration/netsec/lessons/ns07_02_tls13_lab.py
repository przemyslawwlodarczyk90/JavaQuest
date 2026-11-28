"""Lab 07/02: handshake TLS 1.3 krok po kroku — prawdziwe połączenie przez rejestrujący proxy.

1. openssl generuje klucz EC P-256 i certyfikat z SAN api.atlas.test (katalog tymczasowy).
2. Serwer TLS (moduł ssl, tylko TLS 1.3, ALPN h2/http/1.1) i klient (zaufanie do tego certyfikatu,
   SNI api.atlas.test, ALPN, plik SSLKEYLOGFILE) łączą się przez lokalny proxy TCP,
   który zapisuje bajty w obu kierunkach.
3. Parser rekordów TLS (typ, wersja w nagłówku, długość) i parser ClientHello/ServerHello
   (wersje, zestawy szyfrów, key_share, SNI, ALPN, signature_algorithms) pokazują,
   co jest jawne, a co zaszyfrowane, oraz jakie sekrety trafiają do pliku kluczy.
Uruchom: python -I ns07_02_tls13_lab.py [--json]   (wymaga openssl w PATH)
"""
import json
import os
import shutil
import socket
import ssl
import struct
import subprocess
import sys
import tempfile
import threading

CT = {20: "change_cipher_spec", 21: "alert", 22: "handshake", 23: "application_data"}
HS = {1: "ClientHello", 2: "ServerHello", 4: "NewSessionTicket", 8: "EncryptedExtensions", 11: "Certificate",
      13: "CertificateRequest", 15: "CertificateVerify", 20: "Finished"}
EXT = {0: "server_name", 10: "supported_groups", 11: "ec_point_formats", 13: "signature_algorithms", 16: "alpn",
       22: "encrypt_then_mac", 23: "extended_master_secret", 35: "session_ticket", 43: "supported_versions",
       45: "psk_key_exchange_modes", 49: "post_handshake_auth", 51: "key_share", 41: "pre_shared_key", 21: "padding", 5: "status_request",
       18: "signed_certificate_timestamp", 27: "compress_certificate", 28: "record_size_limit"}
SUITES = {0x1301: "TLS_AES_128_GCM_SHA256", 0x1302: "TLS_AES_256_GCM_SHA384", 0x1303: "TLS_CHACHA20_POLY1305_SHA256"}
GROUPS = {0x001d: "x25519", 0x0017: "secp256r1", 0x0018: "secp384r1", 0x0019: "secp521r1", 0x001e: "x448",
          0x0100: "ffdhe2048", 0x0101: "ffdhe3072", 0x0102: "ffdhe4096", 0x0103: "ffdhe6144", 0x0104: "ffdhe8192",
          0x11ec: "X25519MLKEM768"}
HOST = "api.atlas.test"


def make_cert(d):
    key, crt = os.path.join(d, "key.pem"), os.path.join(d, "cert.pem")
    subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes",
                    "-keyout", key, "-out", crt, "-days", "2", "-subj", "/CN=" + HOST,
                    "-addext", "subjectAltName=DNS:" + HOST], check=True, capture_output=True)
    return key, crt


def records(data):
    out, pos = [], 0
    while pos + 5 <= len(data):
        t, ver, ln = struct.unpack("!BHH", data[pos:pos + 5])
        out.append(dict(type=CT.get(t, t), ver="%04x" % ver, len=ln, body=data[pos + 5:pos + 5 + ln]))
        pos += 5 + ln
    return out


def parse_hello(body):
    hs_type = body[0]
    p = 4
    p += 2 + 32  # legacy_version + random
    sid = body[p]; p += 1 + sid
    if hs_type == 1:
        n, = struct.unpack("!H", body[p:p + 2]); p += 2
        suites = [struct.unpack("!H", body[p + i:p + i + 2])[0] for i in range(0, n, 2)]; p += n
        comp = body[p]; p += 1 + comp
    else:
        suites = [struct.unpack("!H", body[p:p + 2])[0]]; p += 2 + 1
    el, = struct.unpack("!H", body[p:p + 2]); p += 2
    end, exts = p + el, {}
    while p < end:
        et, ln = struct.unpack("!HH", body[p:p + 4])
        exts[et] = body[p + 4:p + 4 + ln]
        p += 4 + ln
    info = dict(msg=HS[hs_type], suites=[SUITES.get(s, "0x%04x" % s) for s in suites],
                extensions=[EXT.get(e, str(e)) for e in exts])
    if 43 in exts:
        v = exts[43]
        info["versions"] = ["%04x" % struct.unpack("!H", v[i:i + 2])[0] for i in range(1, 1 + v[0], 2)] if hs_type == 1 else ["%04x" % struct.unpack("!H", v)[0]]
    if 51 in exts:
        v = exts[51]
        q = 2 if hs_type == 1 else 0
        shares = []
        while q < len(v):
            g, kl = struct.unpack("!HH", v[q:q + 4]); shares.append((GROUPS.get(g, "0x%04x" % g), kl)); q += 4 + kl
            if hs_type != 1:
                break
        info["key_share"] = shares
    if 0 in exts:
        v = exts[0]; ln, = struct.unpack("!H", v[3:5]); info["sni"] = v[5:5 + ln].decode()
    if 16 in exts:
        v = exts[16]; q, names = 2, []
        while q < len(v):
            ln = v[q]; names.append(v[q + 1:q + 1 + ln].decode()); q += 1 + ln
        info["alpn"] = names
    if 10 in exts:
        v = exts[10]; info["groups"] = [GROUPS.get(struct.unpack("!H", v[i:i + 2])[0], "0x%04x" % struct.unpack("!H", v[i:i + 2])[0]) for i in range(2, len(v), 2)]
    if 13 in exts:
        info["sigalgs_count"] = (len(exts[13]) - 2) // 2
    info["size"] = len(body)
    return info


def run():
    d = tempfile.mkdtemp(prefix="ns0702-")
    try:
        key, crt = make_cert(d)
        sctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        sctx.minimum_version = ssl.TLSVersion.TLSv1_3
        sctx.load_cert_chain(crt, key)
        sctx.set_alpn_protocols(["h2", "http/1.1"])
        srv = socket.socket(); srv.bind(("127.0.0.1", 0)); srv.listen(1)
        prx = socket.socket(); prx.bind(("127.0.0.1", 0)); prx.listen(1)
        cap = {"c2s": bytearray(), "s2c": bytearray()}

        def server():
            c, _ = srv.accept()
            with sctx.wrap_socket(c, server_side=True) as t:
                t.recv(4096)
                t.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nok")
                try:
                    t.recv(10)
                except (ssl.SSLError, OSError):
                    pass

        def pump(a, b, buf):
            try:
                while True:
                    x = a.recv(65536)
                    if not x:
                        break
                    buf += x
                    b.sendall(x)
            except OSError:
                pass
            finally:
                try:
                    b.shutdown(socket.SHUT_WR)
                except OSError:
                    pass

        def proxy():
            c, _ = prx.accept()
            s = socket.create_connection(srv.getsockname())
            t1 = threading.Thread(target=pump, args=(c, s, cap["c2s"])); t2 = threading.Thread(target=pump, args=(s, c, cap["s2c"]))
            t1.start(); t2.start(); t1.join(); t2.join()

        ts, tp = threading.Thread(target=server), threading.Thread(target=proxy)
        ts.start(); tp.start()
        keylog = os.path.join(d, "keys.log")
        cctx = ssl.create_default_context(cafile=crt)
        cctx.minimum_version = ssl.TLSVersion.TLSv1_3
        cctx.set_alpn_protocols(["h2", "http/1.1"])
        cctx.keylog_filename = keylog
        with socket.create_connection(prx.getsockname()) as raw:
            with cctx.wrap_socket(raw, server_hostname=HOST) as t:
                neg = dict(version=t.version(), cipher=t.cipher()[0], alpn=t.selected_alpn_protocol(),
                           peer_cn=dict(x[0] for x in t.getpeercert()["subject"])["commonName"])
                t.sendall(b"GET /health HTTP/1.1\r\nHost: api.atlas.test\r\n\r\n")
                resp = t.recv(4096)
        ts.join(5); tp.join(5)
        labels = [l.split()[0] for l in open(keylog).read().splitlines() if l and not l.startswith("#")]
        # zły SNI: certyfikat nie pasuje do nazwy
        wrong = None
        try:
            srv2 = socket.socket(); srv2.bind(("127.0.0.1", 0)); srv2.listen(1)

            def s2():
                c, _ = srv2.accept()
                try:
                    with sctx.wrap_socket(c, server_side=True) as t:
                        t.recv(10)
                except (ssl.SSLError, OSError):
                    pass
            th = threading.Thread(target=s2); th.start()
            with socket.create_connection(srv2.getsockname()) as raw:
                with cctx.wrap_socket(raw, server_hostname="admin.atlas.test"):
                    wrong = "połączono"
        except ssl.SSLCertVerificationError as e:
            wrong = e.verify_message
        th.join(5)
        return cap, neg, resp, labels, wrong
    finally:
        shutil.rmtree(d, ignore_errors=True)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    cap, neg, resp, labels, wrong = run()
    c2s, s2c = records(bytes(cap["c2s"])), records(bytes(cap["s2c"]))
    ch = parse_hello(c2s[0]["body"])
    sh = parse_hello(s2c[0]["body"])
    seq = [("C→S", r["type"], r["ver"], r["len"]) for r in c2s] + [("S→C", r["type"], r["ver"], r["len"]) for r in s2c]
    assert neg["version"] == "TLSv1.3" and neg["alpn"] == "h2" and resp.startswith(b"HTTP/1.1 200")
    assert ch["msg"] == "ClientHello" and sh["msg"] == "ServerHello" and "0304" in ch["versions"] and sh["versions"] == ["0304"]
    assert c2s[0]["ver"] in ("0301", "0303") and s2c[0]["ver"] == "0303" and ch["sni"] == "api.atlas.test"
    assert {"CLIENT_HANDSHAKE_TRAFFIC_SECRET", "SERVER_HANDSHAKE_TRAFFIC_SECRET", "CLIENT_TRAFFIC_SECRET_0", "SERVER_TRAFFIC_SECRET_0"} <= set(labels)
    assert "Hostname mismatch" in (wrong or "") or "mismatch" in (wrong or "").lower(), wrong
    enc_s2c = [r for r in s2c[1:] if r["type"] == "application_data"]
    out = dict(neg=neg, ch={k: v for k, v in ch.items()}, sh=sh, c2s=[[r["type"], r["ver"], r["len"]] for r in c2s],
               s2c=[[r["type"], r["ver"], r["len"]] for r in s2c], labels=labels, wrong=wrong, enc_s2c=len(enc_s2c),
               resp=resp.decode().split("\r\n")[0])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("Wynegocjowano:", neg)
    print("ClientHello:", {k: v for k, v in ch.items()})
    print("ServerHello:", sh)
    for s in seq:
        print("  ", s)
    print("Plik kluczy:", labels)
    print("Zły SNI (admin.atlas.test):", wrong)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
