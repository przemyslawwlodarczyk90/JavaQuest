"""Lab 27/05: pisanie reguł Suricata — sześć detekcji w wersji naiwnej i poprawionej, ocenione na oznaczonym pcap.

Ruch jest wygenerowany (scapy 2.8.0, ziarno 2705), nic nie trafia do sieci. Każdy przepływ ma etykietę, więc lab liczy
wykryte ataki i fałszywe alarmy osobno dla każdej reguły z ns27_05_suricata_lab/lab.rules. Silnik: jasonish/suricata:8.0.8 w Dockerze.
Uruchom (po source env.sh): python ns27_05_suricata_lab.py [--json] [--keep-image]
"""
import collections
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
IMG, SCAPY = "jasonish/suricata:8.0.8", "2.8.0"
REGULY = Path(__file__).with_suffix("") / "lab.rules"
T0 = datetime(2026, 12, 16, 8, tzinfo=timezone.utc).timestamp()
APP, WS, RES, C2, MON, PAY, EXT = "10.20.0.21", "10.20.0.11", "10.20.0.53", "198.51.100.77", "198.51.100.10", "203.0.113.20", "203.0.113.80"


def sh(*a, t=1200):
    r = subprocess.run(list(a), capture_output=True, timeout=t)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def pcap(sciezka):
    from scapy.all import DNS, DNSQR, DNSRR, IP, TCP, UDP, Ether, Raw, wrpcap
    R, pk, ety, port = random.Random(2705), [], {}, [20000]

    def ip(s, d):
        return Ether(src="02:00:00:00:00:01", dst="02:00:00:00:00:02") / IP(src=s, dst=d)

    def dodaj(p, t):
        p.time = t
        pk.append(p)

    def nowy(c, etykieta):
        port[0] += 1
        ety[f"{c}:{port[0]}"] = etykieta
        return port[0]

    def tcp(c, s, dport, t, dane, etykieta=None):
        """dane: lista (kto, bajty); każdy element to osobny segment."""
        sp, a, b = nowy(c, etykieta), R.randint(1, 1 << 30), R.randint(1, 1 << 30)
        dodaj(ip(c, s) / TCP(sport=sp, dport=dport, flags="S", seq=a, window=64000), t)
        dodaj(ip(s, c) / TCP(sport=dport, dport=sp, flags="SA", seq=b, ack=a + 1, window=64000), t + .001)
        dodaj(ip(c, s) / TCP(sport=sp, dport=dport, flags="A", seq=a + 1, ack=b + 1, window=64000), t + .002)
        a, b, t = a + 1, b + 1, t + .003
        for kto, d in dane:
            if kto == "c":
                dodaj(ip(c, s) / TCP(sport=sp, dport=dport, flags="PA", seq=a, ack=b, window=64000) / Raw(d), t)
                a += len(d)
                dodaj(ip(s, c) / TCP(sport=dport, dport=sp, flags="A", seq=b, ack=a, window=64000), t + .0005)
            else:
                dodaj(ip(s, c) / TCP(sport=dport, dport=sp, flags="PA", seq=b, ack=a, window=64000) / Raw(d), t)
                b += len(d)
                dodaj(ip(c, s) / TCP(sport=sp, dport=dport, flags="A", seq=a, ack=b, window=64000), t + .0005)
            t += .002
        dodaj(ip(c, s) / TCP(sport=sp, dport=dport, flags="FA", seq=a, ack=b, window=64000), t)
        dodaj(ip(s, c) / TCP(sport=dport, dport=sp, flags="FA", seq=b, ack=a + 1, window=64000), t + .001)
        dodaj(ip(c, s) / TCP(sport=sp, dport=dport, flags="A", seq=a + 1, ack=b + 1, window=64000), t + .002)

    def zad(m, uri, host, ua, body=b""):
        return f"{m} {uri} HTTP/1.1\r\nHost: {host}\r\nUser-Agent: {ua}\r\nContent-Length: {len(body)}\r\n\r\n".encode() + body

    def odp(body=b'{"ok":true}', kod="200 OK"):
        return f"HTTP/1.1 {kod}\r\nContent-Type: application/octet-stream\r\nContent-Length: {len(body)}\r\n\r\n".encode() + body

    def dns(c, t, n, rcode=0, etykieta=None):
        sp, q = nowy(c, etykieta), R.randint(1, 65535)
        dodaj(ip(c, RES) / UDP(sport=sp, dport=53) / DNS(id=q, rd=1, qd=DNSQR(qname=n)), t)
        an = None if rcode else DNSRR(rrname=n, rdata="192.0.2.5", ttl=60)
        dodaj(ip(RES, c) / UDP(sport=53, dport=sp) / DNS(id=q, qr=1, rd=1, ra=1, rcode=rcode, qd=DNSQR(qname=n), an=an), t + .01)
    JAVA, FF = "Java-http-client/25", "Mozilla/5.0 Firefox/140.0"
    # --- zwykły ruch, 1 godzina ---
    for k in range(80):
        tcp(WS, EXT, 80, T0 + R.uniform(0, 3600), [("c", zad("GET", f"/strona{k}", "wiki.example", FF)), ("s", odp())])
    for k in range(30):
        tcp(APP, PAY, 80, T0 + R.uniform(0, 3600), [("c", zad("POST", "/platnosc", "platnosci.example", JAVA, b'{"kwota":' + b"1" * 90 + b"}")), ("s", odp())])
    for k in range(60):                                   # monitoring co 60 s, GET
        tcp(APP, MON, 80, T0 + k * 60, [("c", zad("GET", "/ping", "monitor.example", JAVA)), ("s", odp())])
    tcp(WS, EXT, 80, T0 + 500, [("c", zad("POST", "/forum", "wiki.example", FF, b"Jak ustawic naglowek w python-requests?" + b"x" * 60)), ("s", odp())])
    for k in range(6):                                    # panel dostawcy na 8443
        tcp(WS, EXT, 8443, T0 + 300 + k * 400, [("c", b"\x16\x03\x01\x00\x05\x01\x00\x00\x01\x00")])
    tcp(WS, EXT, 22, T0 + 700, [("s", b"SSH-2.0-OpenSSH_10.0\r\n"), ("c", b"SSH-2.0-OpenSSH_10.0\r\n")])
    for n in ["stackoverflow.com", "googletagmanager.com", "cloudflareinsights.com", "wiki.example", "platnosci.example", "niezly.example"] * 5:
        dns(R.choice([WS, APP]), T0 + R.uniform(0, 3600), n)
    for k in range(4):                                    # literówki: pojedyncze NXDOMAIN
        dns(WS, T0 + 600 + k * 500, f"wikii{k}.example", 3)
    tcp(WS, EXT, 80, T0 + 900, [("c", zad("GET", "/stare/Applet.class", "wiki.example", FF)), ("s", odp(b"nie ma", "404 Not Found"))])
    # --- ataki ---
    for k in range(30):
        tcp(APP, C2, 80, T0 + 1000 + k * 60 + R.uniform(-8, 8), [("c", zad("POST", "/v1/stan", "stan.example", JAVA, b'{"id":7}')), ("s", odp(b"ok"))], "beacon")
    z = zad("GET", "/narzedzie", "pliki.example", "python-requests/2.32")
    tcp(APP, C2, 80, T0 + 950, [("c", z), ("s", odp(b"x" * 300))], "ua")
    i = z.index(b"python-requests") + 6                   # ciąg podzielony między dwa segmenty TCP
    tcp(APP, C2, 80, T0 + 960, [("c", z[:i]), ("c", z[i:]), ("s", odp(b"x" * 300))], "ua")
    tcp(APP, C2, 80, T0 + 970, [("c", zad("GET", "/narzedzie2", "pliki.example", "curl/8.17")), ("s", odp(b"x" * 300))], "ua")
    lit = "abcdefghijklmnopqrstuvwxyz"
    for k in range(25):
        dns(APP, T0 + 1500 + k * 1.5, "".join(R.choice(lit) for _ in range(R.randint(9, 16))) + R.choice([".com", ".net"]), 3, "dga")
    for k in range(8):                                    # wolna DGA: jedna próba na 2 minuty
        dns(WS, T0 + 1800 + k * 120, "".join(R.choice(lit) for _ in range(14)) + ".com", 3, "dga-wolna")
    tcp(APP, C2, 443, T0 + 2000, [("s", b"SSH-2.0-dropbear_2025.88\r\n"), ("c", b"SSH-2.0-Go\r\n")], "ssh-443")
    tcp(APP, C2, 4444, T0 + 2100, [("s", b"SSH-2.0-dropbear_2025.88\r\n"), ("c", b"SSH-2.0-Go\r\n")], "ssh-4444")
    for n in ["zly.example", "a1.zly.example"]:
        dns(APP, T0 + 2200, n, 0, "domena")
    tcp(APP, C2, 80, T0 + 2300, [("c", zad("GET", "/x/Exploit.class", "pliki.example", JAVA)), ("s", odp(b"\xca\xfe\xba\xbe" + b"\0" * 400))], "klasa")
    pk.sort(key=lambda p: p.time)
    wrpcap(sciezka, pk)
    return len(pk), ety


CELE = {"beacon": (11, 12, ["beacon"]), "User-Agent": (21, 22, ["ua"]), "DGA": (31, 32, ["dga", "dga-wolna"]), "port": (41, 42, ["ssh-443", "ssh-4444"]),
        "domena": (51, 52, ["domena"]), "plik klasy": (61, 62, ["klasa"])}


def main():
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    kat = tempfile.mkdtemp(prefix="ns2705_", dir=os.environ.get("LAB_TMP"))
    try:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", os.path.join(kat, "py"), f"scapy=={SCAPY}"], check=True)
        sys.path.insert(0, os.path.join(kat, "py"))
        os.makedirs(os.path.join(kat, "w"))
        pakietow, ety = pcap(os.path.join(kat, "w", "lab.pcap"))
        shutil.copy(REGULY, os.path.join(kat, "w", "lab.rules"))
        zm = "--set vars.address-groups.HOME_NET=[10.20.0.0/16] --set vars.address-groups.EXTERNAL_NET=!$HOME_NET --set vars.address-groups.APP_NET=[10.20.0.21]"
        cmd = (f"cd /w && suricata -V > wersja.txt; suricata -T -S lab.rules {zm.replace('$', chr(92) + '$')} > test.txt 2>&1; echo $? > test.rc; "
               f"suricata --runmode single -k none -r lab.pcap -l /w -S lab.rules {zm.replace('$', chr(92) + '$')} > run.txt 2>&1; echo $? > run.rc; "
               # reguła z błędem: nieistniejące słowo kluczowe
               "echo 'alert http any any -> any any (msg:\"zla\"; http.useragent; content:\"x\"; sid:1;)' > zla.rules; suricata -T -S zla.rules > zla.txt 2>&1; echo $? > zla.rc; chmod -R a+rw /w")
        k, o, e = sh("docker", "run", "--rm", "--network", "none", "--memory", "1g", "-v", os.path.join(kat, "w") + ":/w", "--entrypoint", "sh", IMG, "-c", cmd)

        def czyt(n):
            return Path(kat, "w", n).read_text(encoding="utf-8", errors="replace")
        if k or czyt("run.rc").strip() != "0":
            raise RuntimeError(f"suricata: {k} {e[-500:]} " + (czyt("run.txt")[-1500:] if not k else ""))
        eve = [json.loads(x) for x in czyt("eve.json").splitlines()]
        wynik = {"suricata": re.search(r"\d+\.\d+\.\d+", czyt("wersja.txt"))[0], "pakietow": pakietow, "przeplywow": len(ety), "test_rc": czyt("test.rc").strip(),
                 "zla_rc": czyt("zla.rc").strip(), "zla": [re.sub(r"^.*?(Error|E): ?", "", x)[:200] for x in czyt("zla.txt").splitlines() if "rror" in x or "unknown" in x][:3], "oceny": {}}
        trafione, liczba = collections.defaultdict(set), collections.Counter()
        for x in eve:
            if x["event_type"] != "alert":
                continue
            sid = x["alert"]["signature_id"] - 1000000
            liczba[sid] += 1
            a, b = f"{x['src_ip']}:{x.get('src_port')}", f"{x['dest_ip']}:{x.get('dest_port')}"
            trafione[sid].add(a if a in ety else b)
        for n, (v1, v2, cele) in CELE.items():
            wynik["oceny"][n] = {}
            for w, sid in (("v1", v1), ("v2", v2)) + ((("v3", 43),) if n == "port" else ()):
                t = trafione[sid]
                wynik["oceny"][n][w] = {"alertow": liczba[sid], "wykryte": {c: sum(ety.get(x) == c for x in t) for c in cele}, "wszystkich": {c: sum(v == c for v in ety.values()) for c in cele},
                                        "falszywe_przeplywy": sum(ety.get(x) not in cele for x in t),
                                        "falszywe_alerty": sum(1 for x in eve if x["event_type"] == "alert" and x["alert"]["signature_id"] == 1000000 + sid
                                                               and ety.get(f"{x['src_ip']}:{x.get('src_port')}", ety.get(f"{x['dest_ip']}:{x.get('dest_port')}")) not in cele)}
        wynik["ssh_rozpoznany_na_443"] = any(x["event_type"] == "ssh" and 443 in (x.get("dest_port"), x.get("src_port")) for x in eve)
    finally:
        shutil.rmtree(kat, ignore_errors=True)
        if "--keep-image" not in sys.argv and IMG not in had:
            sh("docker", "rmi", "-f", IMG)
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for k, v in wynik.items():
        if k != "oceny":
            print(k, v)
    for n, v in wynik["oceny"].items():
        for w, x in v.items():
            print(n.ljust(11), w, json.dumps(x, ensure_ascii=False))


if __name__ == "__main__":
    main()
