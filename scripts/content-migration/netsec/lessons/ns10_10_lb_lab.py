"""Lab 10/10: ALB, NLB i Route 53 — symulowany load balancer L7 na prawdziwych gniazdach TCP (127.0.0.1).

Mini-ALB: grupa docelowa, health check (ścieżka, matcher 200, progi healthy/unhealthy), keep-alive do celów z idle
timeoutem 60 s, timeout celu, X-Forwarded-For/Proto, logi w formacie access logów ALB. Scenariusze po „wdrożeniu”:
 1. nowa wersja słucha na złym porcie → cele unhealthy → 503 (brak zdrowych celów),
 2. health check trafia w /login (302) przy matcherze 200 → unhealthy,
 3. cel zamyka bezczynne połączenia po 5 s (keep-alive celu < idle timeout LB) → sporadyczne 502,
 4. cel odpowiada po 3 s przy timeoutcie 2 s → 504,
 5. naprawa: keep-alive celu > idle timeout LB → 200.
NLB: nagłówek PROXY protocol v2 zbudowany i sparsowany (adres klienta dla backendu L4).
Route 53: weighted 90/10 i failover z health checkiem (deterministyczna symulacja wyboru rekordów).
Uruchom: python -I ns10_10_lb_lab.py [--json]
"""
import ipaddress
import json
import random
import socket
import struct
import sys
import threading
import time


class Target:
    """Prosty serwer HTTP/1.1 z keep-alive; zachowanie sterowane parametrami."""
    def __init__(self, name, keepalive_s=75.0, delay=0.0, health="/health", health_code=200):
        self.name, self.keepalive_s, self.delay, self.health, self.health_code = name, keepalive_s, delay, health, health_code
        self.s = socket.socket(); self.s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); self.s.bind(("127.0.0.1", 0)); self.s.listen(50)
        self.port = self.s.getsockname()[1]
        threading.Thread(target=self.loop, daemon=True).start()

    def loop(self):
        while True:
            try:
                c, _ = self.s.accept()
            except OSError:
                return
            threading.Thread(target=self.conn, args=(c,), daemon=True).start()

    def conn(self, c):
        c.settimeout(self.keepalive_s)
        f = c.makefile("rb")
        try:
            while True:
                line = f.readline()
                if not line:
                    break
                path = line.split()[1].decode()
                hdr = {}
                while True:
                    h = f.readline()
                    if h in (b"\r\n", b""):
                        break
                    k, _, v = h.decode().partition(":"); hdr[k.strip().lower()] = v.strip()
                if path == "/health":
                    code, body = self.health_code, b"ok"
                    extra = "Location: /login\r\n" if code == 302 else ""
                else:
                    time.sleep(self.delay)
                    code, extra = 200, ""
                    body = json.dumps({"target": self.name, "xff": hdr.get("x-forwarded-for"), "proto": hdr.get("x-forwarded-proto")}).encode()
                c.sendall(f"HTTP/1.1 {code} X\r\nContent-Length: {len(body)}\r\nConnection: keep-alive\r\n{extra}\r\n".encode() + body)
        except (socket.timeout, OSError):
            pass
        finally:
            c.close()   # zamknięcie bezczynnego połączenia (keep-alive celu)


class MiniAlb:
    def __init__(self, targets, idle_timeout=60.0, target_timeout=2.0, hc_path="/health", matcher=(200,), healthy_th=2, unhealthy_th=2):
        self.targets, self.idle, self.tt, self.hc_path, self.matcher = targets, idle_timeout, target_timeout, hc_path, matcher
        self.hth, self.uth = healthy_th, unhealthy_th
        self.health = {t: "initial" for t in targets}
        self.streak = {t: 0 for t in targets}
        self.pool = {}          # (host, port) -> socket keep-alive
        self.logs, self.rr = [], 0

    def check(self, rounds=3):
        for _ in range(rounds):
            for t in self.targets:
                ok = False
                try:
                    s = socket.create_connection(t, 1); s.settimeout(1)
                    s.sendall(f"GET {self.hc_path} HTTP/1.1\r\nHost: hc\r\nConnection: close\r\n\r\n".encode())
                    code = int(s.recv(100).split()[1]); ok = code in self.matcher; s.close()
                    reason = f"HTTP {code}"
                except OSError as e:
                    reason = type(e).__name__
                if ok:
                    self.streak[t] = self.streak[t] + 1 if self.streak[t] >= 0 else 1
                    if self.streak[t] >= self.hth:
                        self.health[t] = "healthy"
                else:
                    self.streak[t] = self.streak[t] - 1 if self.streak[t] <= 0 else -1
                    if -self.streak[t] >= self.uth:
                        self.health[t] = f"unhealthy ({reason})"
        return dict((f"{h}:{p}", v) for (h, p), v in self.health.items())

    def request(self, path, client="203.0.113.77:51514"):
        t0 = time.time()
        healthy = [t for t in self.targets if self.health[t] == "healthy"]
        if not healthy:
            return self.log(client, "-", 503, "-", t0, path)
        t = healthy[self.rr % len(healthy)]; self.rr += 1
        s = self.pool.get(t)
        try:
            if s is None:
                s = socket.create_connection(t, 1); self.pool[t] = s
            s.settimeout(self.tt)
            s.sendall(f"GET {path} HTTP/1.1\r\nHost: shop.example\r\nX-Forwarded-For: {client.split(':')[0]}\r\nX-Forwarded-Proto: https\r\n\r\n".encode())
            data = s.recv(4096)
            if not data:
                raise ConnectionResetError("cel zamknął połączenie keep-alive")
            code = int(data.split()[1])
            body = data.split(b"\r\n\r\n", 1)[1].decode()
            return self.log(client, f"{t[0]}:{t[1]}", 200, code, t0, path, body)
        except socket.timeout:
            self.pool.pop(t, None); s.close()
            return self.log(client, f"{t[0]}:{t[1]}", 504, "-", t0, path)
        except OSError:
            self.pool.pop(t, None)
            return self.log(client, f"{t[0]}:{t[1]}", 502, "-", t0, path)

    def log(self, client, target, elb, tcode, t0, path, body=None):
        ms = time.time() - t0
        line = (f"https 2026-11-28T10:00:00.000000Z app/shop-alb/50dc6c495c0c9188 {client} {target} 0.000 "
                f"{(round(ms, 3) if tcode != '-' else -1)} 0.000 {elb} {tcode} 34 {len(body or '')} \"GET https://shop.example:443{path} HTTP/1.1\" "
                f"\"curl/8.14\" TLS_AES_128_GCM_SHA256 TLSv1.3 arn:aws:elasticloadbalancing:eu-central-1:123456789012:targetgroup/shop/73e2d6bc24d8a067")
        self.logs.append(line)
        return dict(elb=elb, target=tcode, ms=round(ms * 1000), body=body)


def proxy_v2(src, sport, dst, dport):
    sig = b"\r\n\r\n\x00\r\nQUIT\n"
    addr = socket.inet_aton(src) + socket.inet_aton(dst) + struct.pack("!HH", sport, dport)
    return sig + bytes([0x21, 0x11]) + struct.pack("!H", len(addr)) + addr   # v2 PROXY, TCP over IPv4


def parse_proxy_v2(b):
    assert b[:12] == b"\r\n\r\n\x00\r\nQUIT\n"
    ver_cmd, fam, ln = b[12], b[13], struct.unpack("!H", b[14:16])[0]
    a = b[16:16 + ln]
    return dict(version=ver_cmd >> 4, command="PROXY" if ver_cmd & 0xf == 1 else "LOCAL", family="TCP/IPv4" if fam == 0x11 else hex(fam),
                src=socket.inet_ntoa(a[:4]), dst=socket.inet_ntoa(a[4:8]), sport=struct.unpack("!H", a[8:10])[0], dport=struct.unpack("!H", a[10:12])[0],
                header_len=16 + ln)


def route53(n=10000, seed=1053):
    rnd = random.Random(seed)
    weighted = {"blue": 90, "green": 10}
    total = sum(weighted.values())
    counts = {"blue": 0, "green": 0}
    for _ in range(n):
        x = rnd.uniform(0, total)
        counts["blue" if x < weighted["blue"] else "green"] += 1
    failover = {}
    for primary_healthy in (True, False):
        failover["primary zdrowy" if primary_healthy else "primary niezdrowy"] = "203.0.113.10 (PRIMARY)" if primary_healthy else "198.51.100.10 (SECONDARY)"
    return dict(weighted=counts, n=n, failover=failover)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = {}
    # 1. nowa wersja na złym porcie
    t_ok = Target("v1")
    sock_tmp = socket.socket(); sock_tmp.bind(("127.0.0.1", 0)); wrong = ("127.0.0.1", sock_tmp.getsockname()[1]); sock_tmp.close()
    alb = MiniAlb([wrong]); out["s1_health"] = alb.check(); out["s1"] = alb.request("/orders")
    # 2. health check na ścieżce z przekierowaniem
    t302 = Target("v2-auth", health_code=302)
    alb = MiniAlb([("127.0.0.1", t302.port)]); out["s2_health"] = alb.check(); out["s2"] = alb.request("/orders")
    # 3. keep-alive celu (1,5 s) krótszy niż bezczynność między żądaniami (2 s) i idle timeout LB (60 s)
    tka = Target("v3", keepalive_s=1.5)
    alb = MiniAlb([("127.0.0.1", tka.port)]); out["s3_health"] = alb.check()
    seq = []
    for i in range(4):
        seq.append(alb.request(f"/orders/{i}")["elb"])
        time.sleep(2.0)
    out["s3_seq"] = seq
    # 4. cel wolniejszy niż timeout
    tslow = Target("v4-slow", delay=3.0)
    alb = MiniAlb([("127.0.0.1", tslow.port)], target_timeout=2.0); out["s4_health"] = alb.check(); out["s4"] = alb.request("/report")
    # 5. naprawa: keep-alive celu 75 s > idle timeout 60 s
    tgood = Target("v5", keepalive_s=75.0)
    alb = MiniAlb([("127.0.0.1", tgood.port), ("127.0.0.1", t_ok.port)]); out["s5_health"] = alb.check()
    seq = []
    for i in range(4):
        r = alb.request(f"/orders/{i}"); seq.append((r["elb"], json.loads(r["body"])["target"]))
        time.sleep(2.0)
    out["s5_seq"] = seq
    out["s5_body"] = json.loads(alb.request("/orders/x")["body"])
    out["log_samples"] = [alb.logs[0]]
    # próbki logów dla 502, 504 i 503
    a3 = MiniAlb([("127.0.0.1", tka.port)]); a3.check(); a3.request("/a"); time.sleep(2.0); a3.request("/b")
    out["log_502"] = a3.logs[-1]
    a4 = MiniAlb([("127.0.0.1", tslow.port)]); a4.check(); a4.request("/report"); out["log_504"] = a4.logs[-1]
    a1 = MiniAlb([wrong]); a1.check(); a1.request("/orders"); out["log_503"] = a1.logs[-1]
    hdr = proxy_v2("203.0.113.77", 51514, "10.0.11.10", 8443)
    out["proxy_v2_hex"] = hdr.hex()
    out["proxy_v2"] = parse_proxy_v2(hdr)
    out["route53"] = route53()
    assert out["s1"]["elb"] == 503 and all(v.startswith("unhealthy") for v in out["s1_health"].values())
    assert out["s2"]["elb"] == 503 and "302" in list(out["s2_health"].values())[0]
    assert out["s3_seq"][0] == 200 and 502 in out["s3_seq"]
    assert out["s4"]["elb"] == 504 and 1900 <= out["s4"]["ms"] <= 2600
    assert all(x[0] == 200 for x in out["s5_seq"]) and {x[1] for x in out["s5_seq"]} == {"v5", "v1"}
    assert out["s5_body"]["xff"] == "203.0.113.77" and out["s5_body"]["proto"] == "https"
    assert " 502 - " in out["log_502"] and " 504 - " in out["log_504"] and " 503 - " in out["log_503"]
    assert out["proxy_v2"]["src"] == "203.0.113.77" and out["proxy_v2"]["header_len"] == 28
    w = out["route53"]["weighted"]; assert 0.88 < w["blue"] / 10000 < 0.92
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
