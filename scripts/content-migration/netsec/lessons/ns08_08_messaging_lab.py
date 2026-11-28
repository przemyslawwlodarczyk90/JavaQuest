"""Lab 08/08: protokoły komunikatów i IoT — MQTT, AMQP 0-9-1 (routing), Kafka (partycje, format żądania), CoAP.

1. Minimalny broker MQTT 3.1.1 (TCP): CONNECT/CONNACK z loginem i hasłem, SUBSCRIBE z wildcardami + i #,
   PUBLISH QoS 0 i QoS 1 (PUBACK), wiadomości retained, Last Will przy zerwaniu połączenia, opcjonalne ACL.
   Klient przez rejestrujący proxy: login, hasło i treść widoczne w bajtach.
2. AMQP 0-9-1: nagłówek protokołu i routing exchange → queue (direct, topic z * i #, fanout) jak w RabbitMQ.
3. Kafka: partycjonowanie po kluczu (murmur2 z Kafki, wektory z testów Kafki) i bajty żądania ApiVersions.
4. CoAP (RFC 7252) przez UDP: GET Confirmable z odpowiedzią piggybacked 2.05 Content; rozmiar vs HTTP.
Uruchom: python -I ns08_08_messaging_lab.py [--json]
"""
import json
import os
import re
import socket
import struct
import sys
import threading
import time


# ---------- MQTT ----------
def rl(n):
    out = bytearray()
    while True:
        b, n = n % 128, n // 128
        out.append(b | (0x80 if n else 0))
        if not n:
            return bytes(out)


def s16(x):
    x = x.encode() if isinstance(x, str) else x
    return struct.pack("!H", len(x)) + x


def read_packet(sock):
    h = sock.recv(1)
    if not h:
        return None, None
    mult, n = 1, 0
    while True:
        b = sock.recv(1)[0]; n += (b & 127) * mult; mult *= 128
        if not b & 128:
            break
    body = b""
    while len(body) < n:
        x = sock.recv(n - len(body))
        if not x:
            return None, None
        body += x
    return h[0], body


def topic_match(flt, topic):
    f, t = flt.split("/"), topic.split("/")
    for i, p in enumerate(f):
        if p == "#":
            return True
        if i >= len(t) or (p != "+" and p != t[i]):
            return False
    return len(f) == len(t)


class Broker:
    def __init__(self, users, acl=None):
        self.users, self.acl = users, acl
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(16)
        self.subs, self.retained, self.lock, self.log = [], {}, threading.Lock(), []
        threading.Thread(target=self.run, daemon=True).start()

    def allowed(self, user, topic, action):
        if self.acl is None:
            return True
        return any(topic_match(p, topic) for p in self.acl.get(user, {}).get(action, []))

    def run(self):
        while True:
            try:
                c, _ = self.s.accept()
            except OSError:
                return
            threading.Thread(target=self.session, args=(c,), daemon=True).start()

    def deliver(self, topic, payload, retain=False, sender=None):
        if retain:
            self.retained[topic] = payload
        with self.lock:
            for sock, flt, user in list(self.subs):
                if topic_match(flt, topic) and self.allowed(user, topic, "read"):
                    try:
                        sock.sendall(bytes([0x30]) + rl(len(s16(topic)) + len(payload)) + s16(topic) + payload)
                    except OSError:
                        pass

    def session(self, c):
        will, user, clean = None, None, False
        try:
            t, body = read_packet(c)
            if t is None or t >> 4 != 1:
                return
            i = 2 + struct.unpack("!H", body[:2])[0]
            level, flags = body[i], body[i + 1]; i += 4
            cid_len = struct.unpack("!H", body[i:i + 2])[0]; cid = body[i + 2:i + 2 + cid_len].decode(); i += 2 + cid_len
            if flags & 0x04:
                tl = struct.unpack("!H", body[i:i + 2])[0]; wt = body[i + 2:i + 2 + tl].decode(); i += 2 + tl
                ml = struct.unpack("!H", body[i:i + 2])[0]; wm = body[i + 2:i + 2 + ml]; i += 2 + ml
                will = (wt, wm, bool(flags & 0x20))
            pw = None
            if flags & 0x80:
                ul = struct.unpack("!H", body[i:i + 2])[0]; user = body[i + 2:i + 2 + ul].decode(); i += 2 + ul
            if flags & 0x40:
                pl = struct.unpack("!H", body[i:i + 2])[0]; pw = body[i + 2:i + 2 + pl].decode(); i += 2 + pl
            ok = self.users.get(user) == pw
            self.log.append(("CONNECT", cid, user, "ok" if ok else "bad"))
            c.sendall(bytes([0x20, 2, 0, 0 if ok else 5]))   # 5 = not authorized
            if not ok:
                return
            while True:
                t, body = read_packet(c)
                if t is None:
                    break
                typ = t >> 4
                if typ == 8:  # SUBSCRIBE
                    pid = body[:2]; j = 2; codes = []
                    while j < len(body):
                        fl = struct.unpack("!H", body[j:j + 2])[0]; flt = body[j + 2:j + 2 + fl].decode(); qos = body[j + 2 + fl]; j += 3 + fl
                        if self.acl is not None and not self.allowed(user, flt, "read") and flt not in ("#",) and "#" not in flt and "+" not in flt:
                            codes.append(0x80); continue
                        if self.acl is not None and ("#" in flt or "+" in flt) and not any(p == flt for p in self.acl.get(user, {}).get("read", [])):
                            codes.append(0x80); continue
                        with self.lock:
                            self.subs.append((c, flt, user))
                        codes.append(min(qos, 1))
                        self.log.append(("SUBSCRIBE", user, flt))
                    c.sendall(bytes([0x90]) + rl(2 + len(codes)) + pid + bytes(codes))
                    for tp, pl in list(self.retained.items()):
                        for flt in [s[1] for s in self.subs if s[0] is c]:
                            if topic_match(flt, tp) and self.allowed(user, tp, "read"):
                                c.sendall(bytes([0x31]) + rl(len(s16(tp)) + len(pl)) + s16(tp) + pl)
                elif typ == 3:  # PUBLISH
                    qos, retain = (t >> 1) & 3, t & 1
                    tl = struct.unpack("!H", body[:2])[0]; topic = body[2:2 + tl].decode(); j = 2 + tl
                    pid = None
                    if qos:
                        pid = body[j:j + 2]; j += 2
                    if self.allowed(user, topic, "write"):
                        self.deliver(topic, body[j:], bool(retain))
                        self.log.append(("PUBLISH", user, topic, qos))
                    else:
                        self.log.append(("DENIED", user, topic))
                    if qos == 1:
                        c.sendall(bytes([0x40, 2]) + pid)
                elif typ == 14:  # DISCONNECT
                    clean = True
                    break
                elif typ == 12:
                    c.sendall(bytes([0xd0, 0]))
        except (OSError, IndexError):
            pass
        finally:
            with self.lock:
                self.subs = [s for s in self.subs if s[0] is not c]
            if will and not clean:
                self.log.append(("WILL", will[0]))
                self.deliver(will[0], will[1], will[2])
            try:
                c.close()
            except OSError:
                pass


class Client:
    def __init__(self, addr, cid, user, pw, will=None):
        self.c = socket.create_connection(addr, timeout=3)
        flags = 0x02 | 0x80 | 0x40
        payload = s16(cid)
        if will:
            flags |= 0x04 | 0x20; payload += s16(will[0]) + s16(will[1])
        payload += s16(user) + s16(pw)
        var = s16("MQTT") + bytes([4, flags]) + struct.pack("!H", 30)
        self.c.sendall(bytes([0x10]) + rl(len(var) + len(payload)) + var + payload)
        t, body = read_packet(self.c)
        self.rc = body[1]
        self.msgs, self.pid = [], 1

    def subscribe(self, flt):
        body = struct.pack("!H", self.pid) + s16(flt) + bytes([1]); self.pid += 1
        self.c.sendall(bytes([0x82]) + rl(len(body)) + body)
        t, b = read_packet(self.c)
        return b[2:]

    def publish(self, topic, payload, qos=0, retain=False):
        body = s16(topic) + (struct.pack("!H", self.pid) if qos else b"") + payload.encode()
        self.c.sendall(bytes([0x30 | (qos << 1) | int(retain)]) + rl(len(body)) + body)
        if qos:
            self.pid += 1
            t, b = read_packet(self.c)
            return t >> 4
        return None

    def collect(self, wait=0.4):
        self.c.settimeout(wait)
        try:
            while True:
                t, b = read_packet(self.c)
                if t is None:
                    break
                if t >> 4 == 3:
                    tl = struct.unpack("!H", b[:2])[0]
                    self.msgs.append((b[2:2 + tl].decode(), b[2 + tl:].decode(), bool(t & 1)))
        except (socket.timeout, OSError):
            pass
        return self.msgs

    def close(self, clean=True):
        if clean:
            self.c.sendall(bytes([0xe0, 0]))
        else:
            self.c.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0))
        self.c.close()


class Recorder:
    def __init__(self, target):
        self.target, self.data = target, bytearray()
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(8)
        threading.Thread(target=self.loop, daemon=True).start()

    def loop(self):
        while True:
            try:
                c, _ = self.s.accept()
            except OSError:
                return
            u = socket.create_connection(self.target)
            for a, b in ((c, u), (u, c)):
                threading.Thread(target=self.pump, args=(a, b), daemon=True).start()

    def pump(self, a, b):
        try:
            while True:
                x = a.recv(65536)
                if not x:
                    break
                self.data += x; b.sendall(x)
        except OSError:
            pass
        finally:
            try:
                b.shutdown(socket.SHUT_WR)
            except OSError:
                pass


USERS = {"czujnik-17": "S3nsor!17", "dashboard": "Dash#2026", "intruz": "intruz"}
ACL = {"czujnik-17": {"write": ["hala/1/czujnik-17/#"], "read": []},
       "dashboard": {"read": ["hala/+/+/temperatura", "hala/1/czujnik-17/status"], "write": []},
       "intruz": {"read": [], "write": []}}


def mqtt_demo(acl):
    br = Broker(USERS, ACL if acl else None)
    rec = Recorder(br.s.getsockname()); addr = rec.s.getsockname()
    dash = Client(addr, "dash-1", "dashboard", "Dash#2026")
    dash_codes = [dash.subscribe("hala/+/+/temperatura")[0], dash.subscribe("hala/1/czujnik-17/status")[0]]
    spy = Client(addr, "spy", "intruz", "intruz")
    spy_code = spy.subscribe("#")[0]
    s = Client(addr, "czujnik-17", "czujnik-17", "S3nsor!17", will=("hala/1/czujnik-17/status", "offline"))
    s.publish("hala/1/czujnik-17/status", "online", qos=1, retain=True)
    puback = s.publish("hala/1/czujnik-17/temperatura", "21.4", qos=1)
    s.publish("hala/1/czujnik-17/temperatura", "21.6")
    s.publish("hala/2/czujnik-99/temperatura", "99.9")            # podszycie pod inny czujnik
    time.sleep(0.2)
    s.close(clean=False)                                         # zerwanie → Last Will
    time.sleep(0.3)
    late = Client(addr, "late", "dashboard", "Dash#2026"); late.subscribe("hala/1/czujnik-17/status")
    bad = Client(addr, "bad", "dashboard", "zle")
    out = dict(dash=dash.collect(), spy=spy.collect(), spy_code=spy_code, dash_codes=dash_codes, late=late.collect(), puback=puback, bad_rc=bad.rc,
               log=br.log, wire=bytes(rec.data))
    for x in (dash, spy, late):
        x.close()
    return out


# ---------- AMQP 0-9-1: routing ----------
def amqp_route(exchanges, bindings, ex, key):
    typ = exchanges[ex]
    out = []
    for q, e, bk in bindings:
        if e != ex:
            continue
        if typ == "fanout" or (typ == "direct" and bk == key) or (typ == "topic" and amqp_topic(bk, key)):
            out.append(q)
    return sorted(set(out))


def amqp_topic(pattern, key):
    rx = "^" + re.escape(pattern).replace(r"\*", r"[^.]+").replace(r"\#", r".*") + "$"
    if pattern.endswith(".#"):
        rx = "^" + re.escape(pattern[:-2]).replace(r"\*", r"[^.]+").replace(r"\#", r".*") + r"(\..*)?$"
    return re.match(rx, key) is not None


# ---------- Kafka ----------
def murmur2(data):
    seed, m, r = 0x9747b28c, 0x5bd1e995, 24
    length = len(data)
    h = (seed ^ length) & 0xffffffff
    for i in range(0, length - length % 4, 4):
        k = struct.unpack_from("<I", data, i)[0]
        k = (k * m) & 0xffffffff; k ^= k >> r; k = (k * m) & 0xffffffff
        h = (h * m) & 0xffffffff; h ^= k
    rem = length % 4; base = length - rem
    if rem == 3:
        h ^= data[base + 2] << 16
    if rem >= 2:
        h ^= data[base + 1] << 8
    if rem >= 1:
        h ^= data[base]; h = (h * m) & 0xffffffff
    h ^= h >> 13; h = (h * m) & 0xffffffff; h ^= h >> 15
    return h - (1 << 32) if h & 0x80000000 else h


def kafka_partition(key, n):
    return (murmur2(key.encode()) & 0x7fffffff) % n


def kafka_apiversions():
    cid = b"atlas-app"
    body = struct.pack("!hhi", 18, 0, 7) + struct.pack("!h", len(cid)) + cid
    return struct.pack("!i", len(body)) + body


# ---------- CoAP ----------
def coap_server():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("127.0.0.1", 0))

    def run():
        req, addr = s.recvfrom(1500)
        ver_t_tkl, code, mid = req[0], req[1], req[2:4]
        tkl = ver_t_tkl & 0x0f; token = req[4:4 + tkl]
        payload = b"21.4"
        resp = bytes([0x60 | tkl, 0x45]) + mid + token + bytes([0xc1, 0x00]) + b"\xff" + payload   # ACK, 2.05, Content-Format 0 (text/plain)
        s.sendto(resp, addr)
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname()


def coap_get(addr, path):
    token = os.urandom(2); mid = 0x1234
    opts, prev = b"", 0
    for seg in path.strip("/").split("/"):
        delta = 11 - prev; prev = 11
        opts += bytes([(delta << 4) | len(seg)]) + seg.encode()
    req = bytes([0x40 | len(token), 0x01]) + struct.pack("!H", mid) + token + opts      # ver 1, CON, GET
    c = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); c.settimeout(3); c.sendto(req, addr)
    resp, _ = c.recvfrom(1500)
    typ = (resp[0] >> 4) & 3; code = resp[1]
    return dict(request_bytes=len(req), response_bytes=len(resp), type={0: "CON", 1: "NON", 2: "ACK", 3: "RST"}[typ],
                code=f"{code >> 5}.{code & 31:02d}", mid_match=resp[2:4] == req[2:4], token_match=resp[4:6] == token,
                payload=resp.split(b"\xff", 1)[1].decode(), request_hex=req.hex())


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    open_ = mqtt_demo(False)
    acl = mqtt_demo(True)
    wire = open_["wire"]
    exchanges = {"orders": "direct", "events": "topic", "broadcast": "fanout"}
    bindings = [("q-billing", "orders", "order.created"), ("q-ship", "orders", "order.paid"),
                ("q-audit", "events", "#"), ("q-pl", "events", "*.pl.*"), ("q-orders-all", "events", "order.#"),
                ("q-a", "broadcast", ""), ("q-b", "broadcast", "")]
    routes = {"orders/order.created": amqp_route(exchanges, bindings, "orders", "order.created"),
              "orders/order.cancelled": amqp_route(exchanges, bindings, "orders", "order.cancelled"),
              "events/order.pl.created": amqp_route(exchanges, bindings, "events", "order.pl.created"),
              "events/user.de.login": amqp_route(exchanges, bindings, "events", "user.de.login"),
              "broadcast/x": amqp_route(exchanges, bindings, "broadcast", "x")}
    keys = ["klient-1001", "klient-1002", "klient-1003", "klient-1001", "klient-2002", "klient-1001"]
    parts = [kafka_partition(k, 6) for k in keys]
    av = kafka_apiversions()
    co = coap_get(coap_server(), "/hala/1/temperatura")
    http_req = len(b"GET /hala/1/temperatura HTTP/1.1\r\nHost: czujnik.atlas.test\r\nUser-Agent: sensor/1.0\r\nAccept: text/plain\r\n\r\n")
    # weryfikacje
    assert murmur2(b"21") == -973932308 and murmur2(b"foobar") == -790332482 and murmur2(b"a-little-bit-long-string") == -985981536   # wektory z UtilsTest Kafki
    assert parts[0] == parts[3] == parts[5]
    assert b"S3nsor!17" in wire and b"czujnik-17" in wire and b"21.4" in wire
    assert ("hala/1/czujnik-17/status", "offline", False) in [tuple(m) for m in open_["dash"]]  # dostarczenie na żywo: flaga retain = 0 and any(t == "hala/2/czujnik-99/temperatura" for t, _, _ in open_["dash"])
    assert len(open_["spy"]) >= 4 and open_["spy_code"] == 1
    assert acl["spy_code"] == 0x80 and acl["spy"] == [] and not any(t == "hala/2/czujnik-99/temperatura" for t, _, _ in acl["dash"])
    assert ("DENIED", "czujnik-17", "hala/2/czujnik-99/temperatura") in acl["log"]
    assert open_["late"] == [("hala/1/czujnik-17/status", "offline", True)] and open_["puback"] == 4 and open_["bad_rc"] == 5
    assert routes["orders/order.created"] == ["q-billing"] and routes["orders/order.cancelled"] == []
    assert routes["events/order.pl.created"] == ["q-audit", "q-orders-all", "q-pl"] and routes["events/user.de.login"] == ["q-audit"]
    assert co["code"] == "2.05" and co["type"] == "ACK" and co["mid_match"] and co["token_match"] and co["payload"] == "21.4"
    out = dict(mqtt_open=dict(dash=open_["dash"], spy_count=len(open_["spy"]), spy=open_["spy"], spy_suback=open_["spy_code"], late=open_["late"],
                              puback_type=open_["puback"], bad_connack=open_["bad_rc"], wire_bytes=len(wire)),
               mqtt_acl=dict(dash=acl["dash"], spy_suback=acl["spy_code"], spy=acl["spy"], denied=[list(x) for x in acl["log"] if x[0] == "DENIED"]),
               amqp=dict(header="AMQP\\x00\\x00\\x09\\x01", routes=routes),
               kafka=dict(keys=keys, partitions=parts, apiversions_hex=av.hex(), apiversions_len=len(av),
                          murmur_vectors={"21": murmur2(b"21"), "foobar": murmur2(b"foobar")}),
               coap=co, http_request_bytes=http_req)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
