"""Lab 28/09 (Boss): śledztwo sieciowe — 15 pytań o jeden pcap i alerty Suricaty, z odpowiedziami wyliczonymi z ruchu.

Ruch jest prawdziwy, w zamkniętej sieci jednego kontenera; „atak” to zwykłe żądania do własnych atrap, pliki i dane są syntetyczne.
Tryb do samodzielnej pracy: --out katalog zostawia lab.pcap, eve.json i pytania.txt (bez odpowiedzi).
Uruchom (po source env.sh): python ns28_09_boss_lab.py [--json] [--out katalog]
"""
import gzip
import hashlib
import json
import os
import re
import shutil
import statistics
import sys
import tempfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
import ns28_docker as d  # noqa: E402

LAB = Path(__file__).with_suffix("").resolve()
SUR = "jasonish/suricata:8.0.8"
PYTANIA = ["Jaki adres ma napastnik z Internetu?", "Ile portów serwera odpowiedziało na skan?", "Która ścieżka ujawniła dane logowania?", "Jakiego konta użył napastnik w panelu?", "Jaki plik wysłał do panelu (nazwa)?",
           "Jaki jest SHA-256 tego pliku?", "Z jaką domeną połączył się potem serwer?", "Jaki plik stamtąd pobrał?", "Jaki adres i port TLS mają powtarzalne połączenia?", "Jaki jest typowy odstęp między nimi?",
           "Ile adresów wewnętrznych sprawdził przejęty serwer?", "Z którego hosta i portu pobrał dane?", "Ile rekordów klientów wysłano?", "Którędy wysłano dane?", "Który okresowy ruch jest legalny?"]


def sha(b):
    return hashlib.sha256(b).hexdigest()


def analiza(kat):
    def ts(*a):
        return d.tshark(kat, "-r", "lab.pcap", *a)

    def pola(f, *p):
        return [x.split("\t") for x in ts("-Y", f, "-T", "fields", *[y for q in p for y in ("-e", q)]).splitlines()]
    pr = json.loads((kat / "prawda.json").read_text(encoding="utf-8"))
    host = {a[1]: a[0] for a in pola("dhcp.option.dhcp == 5", "dhcp.option.hostname", "dhcp.ip.your")}
    t0 = float(pola("frame.number == 1", "frame.time_epoch")[0][0])
    rel = lambda t: round(float(t) - t0, 1)
    w = {"hosty": host, "os": []}

    def os_(t, tekst):
        w["os"].append([rel(t), tekst])
    ext = lambda ip: not ip.startswith("10.")
    # skan z zewnątrz: najwięcej różnych portów z jednego adresu zewnętrznego
    syn = pola("tcp.flags.syn == 1 && tcp.flags.ack == 0", "frame.time_epoch", "ip.src", "ip.dst", "tcp.dstport")
    po = defaultdict(set)
    for t, s, c, p in syn:
        if ext(s):
            po[(s, c)].add(int(p))
    (zly, www), porty = max(po.items(), key=lambda x: len(x[1]))
    otw = sorted({int(a[0]) for a in pola(f"tcp.flags.syn == 1 && tcp.flags.ack == 1 && ip.src == {www} && ip.dst == {zly}", "tcp.srcport")})
    os_(next(t for t, s, c, p in syn if s == zly), f"{zly} skanuje {len(porty)} portów {host[www]}")
    # żądania napastnika i ich skutki
    http = pola(f"http.request && ip.src == {zly}", "frame.time_epoch", "tcp.stream", "http.request.method", "http.request.uri", "http.authbasic")
    kod = {a[0]: a[1] for a in pola(f"http.response && ip.src == {www}", "tcp.stream", "http.response.code")}
    w["zadania_napastnika"] = [[rel(t), m, u, kod.get(s), (a.split(":")[0] if a else "")] for t, s, m, u, a in http]
    wyciek = next(x for x in http if "actuator/env" in x[3] and kod[x[1]] == "200")
    log = next(x for x in http if x[4] and kod[x[1]] == "200")
    post = next(x for x in http if x[2] == "POST")
    os_(wyciek[0], f"{wyciek[3]} zwraca 200 i ustawienia aplikacji")
    os_(log[0], f"logowanie do panelu: {log[4].split(':')[0]}")
    os_(post[0], f"wysyłka pliku do {post[3]}")
    # eksport obiektów
    ts("-q", "--export-objects", "http,obiekty")
    ob = [p.read_bytes() for p in (kat / "obiekty").iterdir()]
    form = next(b for b in ob if b.startswith(b"----") and b'filename="' in b)
    cz = form.split(form.split(b"\r\n", 1)[0])[1]
    nag, _, tr = cz.lstrip(b"\r\n").partition(b"\r\n\r\n")
    plik, nazwa = tr.removesuffix(b"\r\n"), re.search(rb'filename="([^"]+)"', nag).group(1).decode()
    # ruch wychodzący z przejętego serwera
    wy = pola(f"ip.src == {www} && http.request", "frame.time_epoch", "ip.dst", "tcp.dstport", "http.request.method", "http.host", "http.request.uri")
    pob = next(x for x in wy if x[3] == "GET")
    wys = next(x for x in wy if x[3] == "POST")
    # pierwsza nazwa, która wskazała serwerowi adres zewnętrzny (pomija pytania o własną nazwę hosta)
    dnsq = next(x for x in pola(f"dns.flags.response == 1 && ip.dst == {www} && dns.a", "frame.time_epoch", "dns.qry.name", "dns.a") if ext(x[2]))
    os_(dnsq[0], f"{host[www]} pyta o {dnsq[1]}")
    os_(pob[0], f"pobranie http://{pob[4]}{pob[5]}")
    tls = [x for x in syn if x[1] == www and ext(x[2]) and x[3] == "443"]
    od = [float(b[0]) - float(a[0]) for a, b in zip(tls, tls[1:])]
    os_(tls[0][0], f"pierwsze z {len(tls)} połączeń TLS do {tls[0][2]}:443")
    w["beacon"] = {"n": len(tls), "mediana": round(statistics.median(od), 1), "ja4": pola(f"tls.handshake.type == 1 && ip.src == {www}", "tls.handshake.ja4")[0][0]}
    sk = [x for x in syn if x[1] == www and not ext(x[2])]
    # nieistniejące hosty nie odpowiadają na ARP, więc SYN do nich nigdy nie wychodzi: próby widać tylko w ARP
    arp = {a[1] for a in pola(f"arp.opcode == 1 && arp.src.proto_ipv4 == {www}", "frame.time_epoch", "arp.dst.proto_ipv4")}
    w["skan_wewn"] = {"cele_syn": len({x[2] for x in sk}), "cele_arp": len(arp), "razem": len(({x[2] for x in sk} | arp) - {www, "10.28.1.1"})}
    os_(sk[0][0], f"{host[www]} sprawdza sieć wewnętrzną")
    baza = Counter()
    for a in pola(f"ip.dst == {www} && tcp.len > 0 && !(ip.src == {zly})", "ip.src", "tcp.srcport", "tcp.len"):
        if not ext(a[0]) and int(a[1]) < 10000:
            baza[(a[0], int(a[1]))] += int(a[2])
    (db, dbp), dbb = baza.most_common(1)[0]
    os_(next(x[0] for x in sk[::-1] if x[2] == db and x[3] == str(dbp)), f"odczyt {dbb} bajtów z {host[db]}:{dbp}")
    os_(wys[0], f"wysyłka POST do {wys[4]}{wys[5]}")
    gz = next(b for b in ob if b[:2] == b"\x1f\x8b")
    csv = gzip.decompress(gz).decode()
    rek = len(csv.strip().splitlines()) - 1
    mon = [x for x in syn if x[1] != www and not ext(x[1]) and ext(x[2]) and x[3] == "443"]
    mo = [float(b[0]) - float(a[0]) for a, b in zip(mon, mon[1:])]
    sni = pola(f"tls.handshake.type == 1 && ip.src == {mon[0][1]}", "tls.handshake.extensions_server_name")[0][0]
    w["monitoring"] = {"host": host[mon[0][1]], "n": len(mon), "mediana": round(statistics.median(mo), 1), "odch": round(statistics.pstdev(mo), 2), "sni": sni}
    w["beacon"]["odch"] = round(statistics.pstdev(od), 2)
    odpowiedzi = [zly, f"{len(otw)}: {', '.join(map(str, otw))}", wyciek[3], log[4].split(":")[0], nazwa, sha(plik), dnsq[1], pob[5].split("/")[-1], f"{tls[0][2]}:443", f"{w['beacon']['mediana']} s",
                  str(w["skan_wewn"]["razem"]), f"{host[db]}:{dbp}", str(rek), f"HTTP POST do {wys[4]}{wys[5]}", f"{host[mon[0][1]]} → {sni}"]
    w["pytania"] = [[i + 1, q, a] for i, (q, a) in enumerate(zip(PYTANIA, odpowiedzi))]
    w["kontrola"] = {"wtyczka": sha(plik) == pr["wtyczka"], "agent": any(sha(b) == pr["agent"] for b in ob), "dane": sha(gz) == pr["dane"], "klienci": sha(csv.encode()) == pr["klienci"], "rekordy": rek == pr["wierszy"]}
    w["skroty"] = {"wtyczka.jar": sha(plik), "agent.bin": pr["agent"], "dane wysłane (gzip)": sha(gz)}
    w["baza_bajtow"], w["wyslano_bajtow"] = dbb, len(gz)
    w["os"].sort(key=lambda x: x[0])
    # Suricata: co wskazała, a czego nie
    (kat / "eve.json").unlink(missing_ok=True)
    d.sh("docker", "run", "--rm", "--network", "none", "-v", f"{kat}:/d", "-v", f"{LAB}:/lab:ro", "--entrypoint", "suricata", SUR, "--runmode", "single", "-k", "none", "-r", "/d/lab.pcap", "-l", "/d", "-S", "/lab/lab.rules", "--set", "vars.address-groups.HOME_NET=[10.28.1.0/24]")
    al = [json.loads(x) for x in (kat / "eve.json").read_text(encoding="utf-8").splitlines() if '"event_type":"alert"' in x]
    w["alerty"] = [[a["alert"]["signature"][4:], a["alert"]["severity"], n] for a, n in ((next(x for x in al if x["alert"]["signature_id"] == s), n) for s, n in sorted(Counter(x["alert"]["signature_id"] for x in al).items()))]
    w["alerty_zrodla"] = {str(s): sorted({f"{x['src_ip']} → {x['dest_ip']}" for x in al if x["alert"]["signature_id"] == s})[:4] for s in sorted({x["alert"]["signature_id"] for x in al})}
    pc = (kat / "lab.pcap").read_bytes()
    w["pcap"] = {"pakietow": len(pola("frame", "frame.number")), "bajtow": len(pc), "sha256": sha(pc), "start": datetime.fromtimestamp(t0, timezone.utc).strftime("%Y-%m-%d %H:%M:%S")}
    return w


def main():
    wl = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else None
    kat = Path(wl or tempfile.mkdtemp(prefix="ns2809_", dir=os.environ.get("LAB_TMP"))).resolve()
    kat.mkdir(exist_ok=True)
    try:
        if not (kat / "prawda.json").exists():
            d.scenariusz("ns2809", LAB, kat, "python3", "/lab/scenariusz.py")
        shutil.rmtree(kat / "obiekty", ignore_errors=True)
        w = analiza(kat)
        (kat / "pytania.txt").write_text("\n".join(f"{i}. {q}" for i, q in enumerate(PYTANIA, 1)) + "\n", encoding="utf-8")
    finally:
        if not wl:
            shutil.rmtree(kat, ignore_errors=True)
    if "--json" in sys.argv:
        print(json.dumps(w, ensure_ascii=False))
        return
    for k, v in w.items():
        if isinstance(v, list):
            print(k)
            for x in v:
                print("   ", json.dumps(x, ensure_ascii=False))
        else:
            print(k, json.dumps(v, ensure_ascii=False))


if __name__ == "__main__":
    main()
