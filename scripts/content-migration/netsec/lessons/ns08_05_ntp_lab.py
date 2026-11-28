"""Lab 08/05: NTP i czas jako infrastruktura.

1. Serwer NTP (RFC 5905, pakiet 48 B, tryb 4) na UDP z zegarem przesuniętym o zadany offset i opóźnieniem
   asymetrycznym; klient NTP (tryb 3) liczy offset θ = ((T2−T1)+(T3−T4))/2 i opóźnienie δ = (T4−T1)−(T3−T2).
2. Wybór źródeł: cztery serwery, jeden „falseticker” (+2 dni) — algorytm przecięcia przedziałów
   (Marzullo, jak w ntpd/chrony) odrzuca go.
3. Skutki złego czasu (zegar +2 dni / −2 dni):
   - TLS: openssl verify -attime certyfikatu ważnego 1 dzień,
   - JWT (HS256 w Pythonie, weryfikacja exp/nbf z tolerancją 60 s),
   - Kerberos: dopuszczalne odchylenie 5 min,
   - Java: X509Certificate.checkValidity(Date) z Clock.offset i różnica Instant vs System.nanoTime.
Uruchom: python -I ns08_05_ntp_lab.py [--json]   (openssl, JDK 17+)
"""
import base64
import hashlib
import hmac
import json
import os
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import threading
import time

NTP_EPOCH = 2208988800  # 1900-01-01 → 1970-01-01
JAVA = os.path.join(os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5"), "bin", "java")
DAY = 86400


def to_ntp(t):
    s = int(t); f = int((t - s) * 2 ** 32)
    return struct.pack("!II", s + NTP_EPOCH, f)


def from_ntp(b):
    s, f = struct.unpack("!II", b)
    return s - NTP_EPOCH + f / 2 ** 32


def ntp_server(offset, stratum=2, delay_in=0.0, delay_out=0.0, refid=b"GPS\0"):
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("127.0.0.1", 0))

    def run():
        while True:
            try:
                req, addr = s.recvfrom(48)
            except OSError:
                return
            time.sleep(delay_in)                         # opóźnienie „w drodze do serwera”
            t2 = time.time() + offset
            vn = (req[0] >> 3) & 7
            t3 = time.time() + offset
            hdr = struct.pack("!BBbb", (0 << 6) | (vn << 3) | 4, stratum, 6, -20) + struct.pack("!II", 0, 0) + refid
            pkt = hdr + to_ntp(t3 - 16) + req[40:48] + to_ntp(t2) + to_ntp(t3)
            time.sleep(delay_out)
            s.sendto(pkt, addr)
    threading.Thread(target=run, daemon=True).start()
    return s


def ntp_query(addr):
    c = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); c.settimeout(3)
    t1 = time.time()
    req = bytes([(0 << 6) | (4 << 3) | 3]) + bytes(39) + to_ntp(t1)
    c.sendto(req, addr)
    resp, _ = c.recvfrom(48); t4 = time.time()
    assert resp[24:32] == req[40:48]                     # origin timestamp = nasz T1 (ochrona przed podrobionymi odpowiedziami)
    t1r, t2, t3 = from_ntp(resp[24:32]), from_ntp(resp[32:40]), from_ntp(resp[40:48])
    offset = ((t2 - t1r) + (t3 - t4)) / 2
    delay = (t4 - t1r) - (t3 - t2)
    return dict(mode=resp[0] & 7, version=(resp[0] >> 3) & 7, stratum=resp[1], refid=resp[12:16].rstrip(b"\0").decode(),
                offset=offset, delay=delay, size=len(resp))


def marzullo(intervals):
    """Zwraca przedział zgodny z największą liczbą źródeł i listę źródeł w nim."""
    ev = []
    for name, lo, hi in intervals:
        ev += [(lo, -1, name), (hi, 1, name)]
    ev.sort()
    best, cnt, best_lo, best_hi = 0, 0, None, None
    for i, (x, t, _) in enumerate(ev):
        cnt -= t
        if cnt > best:
            best, best_lo, best_hi = cnt, x, ev[i + 1][0]
    truechimers = [n for n, lo, hi in intervals if lo <= best_lo and hi >= best_hi]
    return dict(agree=best, lo=best_lo, hi=best_hi, truechimers=truechimers)


def jwt_hs256(payload, key):
    enc = lambda d: base64.urlsafe_b64encode(json.dumps(d, separators=(",", ":")).encode()).rstrip(b"=").decode()
    h = enc({"alg": "HS256", "typ": "JWT"}) + "." + enc(payload)
    sig = base64.urlsafe_b64encode(hmac.new(key, h.encode(), hashlib.sha256).digest()).rstrip(b"=").decode()
    return h + "." + sig


def jwt_check(tok, key, now, leeway=60):
    h, p, s = tok.split(".")
    exp_sig = base64.urlsafe_b64encode(hmac.new(key, (h + "." + p).encode(), hashlib.sha256).digest()).rstrip(b"=").decode()
    if not hmac.compare_digest(exp_sig, s):
        return "bad signature"
    claims = json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4)))
    if now > claims["exp"] + leeway:
        return "expired"
    if now < claims["nbf"] - leeway:
        return "not yet valid"
    return "ok"


JAVA_SRC = r'''
import java.io.FileInputStream;
import java.security.cert.*;
import java.time.*;
import java.util.Date;
public class ClockLab {
  public static void main(String[] a) throws Exception {
    X509Certificate c = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(new FileInputStream(a[0]));
    for (long days : new long[]{0, 2, -2}) {
      Clock clock = Clock.offset(Clock.systemUTC(), Duration.ofDays(days));
      String r;
      try { c.checkValidity(Date.from(clock.instant())); r = "OK"; }
      catch (CertificateExpiredException e) { r = "CertificateExpiredException"; }
      catch (CertificateNotYetValidException e) { r = "CertificateNotYetValidException"; }
      System.out.println("cert " + days + " " + r);
    }
    long w0 = System.currentTimeMillis(), m0 = System.nanoTime();
    Thread.sleep(200);
    long w1 = System.currentTimeMillis(), m1 = System.nanoTime();
    System.out.println("elapsed wall=" + (w1 - w0) + " mono=" + (m1 - m0) / 1_000_000);
  }
}
'''


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    # 1. pomiar offsetu i opóźnienia
    s1 = ntp_server(0.250, delay_in=0.02, delay_out=0.02)
    q1 = ntp_query(s1.getsockname())
    s2 = ntp_server(0.0, delay_in=0.06, delay_out=0.0)     # asymetria: 60 ms tam, 0 z powrotem
    q2 = ntp_query(s2.getsockname())
    # 2. wybór źródeł
    servers = {"ntp1": ntp_server(0.010), "ntp2": ntp_server(-0.005), "ntp3": ntp_server(0.004), "zly": ntp_server(2 * DAY, stratum=1)}
    res = {n: ntp_query(s.getsockname()) for n, s in servers.items()}
    iv = [(n, r["offset"] - r["delay"] / 2 - 0.02, r["offset"] + r["delay"] / 2 + 0.02) for n, r in res.items()]
    sel = marzullo(iv)
    # 3. skutki złego czasu
    d = tempfile.mkdtemp(prefix="ns0805-")
    try:
        k, c = os.path.join(d, "k.pem"), os.path.join(d, "c.pem")
        subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", k, "-out", c,
                        "-days", "1", "-subj", "/CN=api.atlas.test"], check=True, capture_output=True)
        now = int(time.time())
        tls = {}
        for days in (0, 2, -2):
            r = subprocess.run(["openssl", "verify", "-CAfile", c, "-attime", str(now + days * DAY), c], capture_output=True, text=True)
            out = (r.stdout + r.stderr)
            tls[str(days)] = "OK" if r.returncode == 0 else ("certificate has expired" if "expired" in out else "certificate is not yet valid" if "not yet valid" in out else out.strip()[-60:])
        src = os.path.join(d, "ClockLab.java"); open(src, "w").write(JAVA_SRC)
        jr = subprocess.run([JAVA, "-Dstdout.encoding=UTF-8", src, c], capture_output=True, text=True, timeout=120)
        java = {}
        for line in jr.stdout.splitlines():
            p = line.split()
            if p[0] == "cert":
                java[p[1]] = p[2]
            else:
                java["wall_ms"] = int(p[1].split("=")[1]); java["mono_ms"] = int(p[2].split("=")[1])
    finally:
        shutil.rmtree(d, ignore_errors=True)
    key = os.urandom(32)
    tok = jwt_hs256({"sub": "ola", "nbf": now, "exp": now + 900}, key)
    jwt = {"0": jwt_check(tok, key, now), "+2d": jwt_check(tok, key, now + 2 * DAY), "-2d": jwt_check(tok, key, now - 2 * DAY),
           "+30s": jwt_check(tok, key, now - 30)}
    krb = {str(m): ("KRB_AP_ERR_SKEW" if abs(m) > 5 else "OK") for m in (2, 4, 6, -7)}
    assert abs(q1["offset"] - 0.250) < 0.03 and 0.03 < q1["delay"] < 0.08 and q1["size"] == 48 and q1["mode"] == 4
    assert abs(q2["offset"] - 0.03) < 0.015  # błąd = połowa asymetrii
    assert "zly" not in sel["truechimers"] and sel["agree"] == 3
    assert tls == {"0": "OK", "2": "certificate has expired", "-2": "certificate is not yet valid"}
    assert java["0"] == "OK" and java["2"] == "CertificateExpiredException" and java["-2"] == "CertificateNotYetValidException"
    assert jwt == {"0": "ok", "+2d": "expired", "-2d": "not yet valid", "+30s": "ok"}
    out = dict(q1={k2: (round(v, 4) if isinstance(v, float) else v) for k2, v in q1.items()},
               q2={k2: (round(v, 4) if isinstance(v, float) else v) for k2, v in q2.items()},
               sources={n: dict(offset=round(r["offset"], 4), delay=round(r["delay"], 4), stratum=r["stratum"]) for n, r in res.items()},
               selection=dict(agree=sel["agree"], truechimers=sel["truechimers"]), tls=tls, java=java, jwt=jwt, krb=krb,
               ntp_epoch=NTP_EPOCH)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
