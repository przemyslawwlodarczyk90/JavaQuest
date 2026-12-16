"""Lab 28/02: logi Zeek z tygodnia ruchu — długie połączenia, rzadkie domeny i nietypowe transfery.

Pcap jest syntetyczny (ns28_wspolne/pcapgen.py, ziarno 2802): 24 laptopy, serwer plików, serwer kopii, brama DNS; duże transfery z obciętą treścią.
Zeek 9.0.2 (obraz zeek/zeek) czyta plik bez sieci; własny skrypt Zeek zgłasza notice dla długich połączeń do nowych adresów.
Uruchom (po source env.sh): python ns28_02_zeek_lab.py [--json] [--out katalog]
"""
import json
import os
import random
import shutil
import statistics
import sys
import tempfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE), str(HERE / "ns28_wspolne")]
from ns28_docker import sh  # noqa: E402
from pcapgen import Pcap, tls  # noqa: E402

ZEEK = "zeek/zeek:9.0.2"
T0 = datetime(2026, 12, 7, tzinfo=timezone.utc).timestamp()       # poniedziałek 00:00 UTC
DNS, PLIKI, KOPIE, BAZA = "10.28.2.53", "10.28.2.10", "10.28.2.11", "10.28.2.12"
LAP = {f"lap-{i:02d}": f"10.28.2.{100 + i}" for i in range(1, 25)}
H, D = 3600, 86400


def ruch(plik):
    R = random.Random(2802)
    P = Pcap(R, snap=1600)
    dom = {f"serwis{i:02d}.example": f"192.0.2.{i}" for i in range(1, 41)}

    def www(t, c, d, ip, g, dl):
        P.dns(t, c, DNS, d, odp=[ip])
        P.sesja(t + 0.03, c, ip, 443, tls(R, d, g, dl))
    waga = [1 / (i + 1) for i in range(40)]
    for n, c in LAP.items():
        for dz in range(5):                                # dni robocze 8–17
            for _ in range(R.randint(22, 34)):
                d = R.choices(list(dom), waga)[0]
                www(T0 + dz * D + R.uniform(8 * H, 17 * H), c, d, dom[d], int(R.lognormvariate(7.3, .7)), int(R.lognormvariate(10, 1)))
            t = T0 + dz * D + 8 * H + R.uniform(0, 1200)   # komunikator: jedno długie połączenie dziennie
            P.dns(t, c, DNS, "komunikator.example", odp=["192.0.2.60"])
            P.sesja(t + .03, c, "192.0.2.60", 443, tls(R, "komunikator.example", 800, 2000) + [(240, R.choice("cs"), R.randint(60, 400)) for _ in range(R.randint(120, 135))])
            P.sesja(t + R.uniform(60, 7 * H), c, PLIKI, 445, [(0, "c", 300), (0.01, "s", R.randint(5000, 300000))])
    for k, n in enumerate(R.sample(sorted(LAP), 14)):      # jednorazowe, zwykłe strony: naturalny długi ogon
        www(T0 + R.randint(0, 4) * D + R.uniform(8 * H, 17 * H), LAP[n], f"jednorazowa{k:02d}.example", f"192.0.2.{100 + k}", 1500, 30000)
    for dz in range(7):                                    # legalna kopia nocna
        www(T0 + dz * D + 1 * H, KOPIE, "kopie.example", "192.0.2.80", 300_000_000 + R.randint(-9_000_000, 9_000_000), 4000)
    P.sesja(T0 + 600, BAZA, "10.28.3.12", 5432, [(0, "c", 200), (0.01, "s", 200)] + [(200, "c", 500) for _ in range(int(6.6 * D / 200))], koniec=None)   # replikacja bazy
    # dwie sesje z ciszą co 10 minut: ogólny limit bezczynności TCP w Zeeku to 5 minut, a dla rozpoznanego SSH 1 godzina
    P.sesja(T0 + 1 * D + 9 * H, LAP["lap-03"], BAZA, 9000, [(0, "c", b"LAB1"), (0.01, "s", b"LAB1")] + [(600, "c", 100) for _ in range(12)])
    P.sesja(T0 + 1 * D + 9 * H, LAP["lap-02"], PLIKI, 22, [(0, "c", b"SSH-2.0-OpenSSH_10.2\r\n"), (0.01, "s", b"SSH-2.0-OpenSSH_10.2\r\n")] + [(600, "c", 100) for _ in range(12)])
    # --- zdarzenia do znalezienia ---
    z = LAP["lap-07"]
    t = T0 + 1 * D + 13.2 * H
    P.dns(t, z, DNS, "panel-wsparcia.example", odp=["198.51.100.44"])
    P.sesja(t + .03, z, "198.51.100.44", 443, tls(R, "panel-wsparcia.example", 700, 900, alpn=()) + [(120, R.choice("cs"), R.randint(80, 900)) for _ in range(31 * 30)])
    for i in range(45):                                    # skan portu 445 z tego samego laptopa
        ip = f"10.28.2.{130 + i}"
        P.syn(T0 + 1 * D + 15 * H + i * .4, z, ip, 445, odp="RST" if i % 9 == 0 else None)
    m = LAP["lap-12"]
    for dz in range(5):
        for k in range(3):
            www(T0 + dz * D + (9 + 3 * k) * H + R.uniform(0, 900), m, "kx7-sync.example", "198.51.100.61", 900, 1200)
    e = LAP["lap-19"]
    www(T0 + 3 * D + 2.65 * H, e, "wymiana-plikow.example", "203.0.113.88", 420_000_000, 5000)
    return P.zapisz(plik), os.path.getsize(plik)


def wczytaj(p):
    return [json.loads(x) for x in p.read_text(encoding="utf-8").splitlines()] if p.exists() else []


def main():
    wl = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else None
    kat = Path(wl or tempfile.mkdtemp(prefix="ns2802_", dir=os.environ.get("LAB_TMP"))).resolve()
    kat.mkdir(exist_ok=True)
    try:
        w = {}
        w["pakietow"], w["bajtow_pcap"] = ruch(kat / "tydzien.pcap")
        for n, opc in (("json", "LogAscii::use_json=T"), ("tsv", "")):
            (kat / n).mkdir(exist_ok=True)
            out = sh("docker", "run", "--rm", "--network", "none", "-v", f"{kat}:/d", "-v", f"{Path(__file__).with_suffix('')}:/lab:ro", "-w", f"/d/{n}", ZEEK,
                     "sh", "-c", f"zeek --version; zeek -C -r /d/tydzien.pcap {opc} local /lab/dlugie.zeek 2>&1 | tail -5")
            w["zeek"] = out.strip().splitlines()[0]
        w["zeek_cut"] = sh("docker", "run", "--rm", "--network", "none", "-v", f"{kat}:/d", "-w", "/d/tsv", ZEEK, "sh", "-c",
                           "zeek-cut -u ts id.orig_h id.resp_h id.resp_p duration orig_bytes < conn.log | sort -t'\t' -k5 -rn | head -4").splitlines()
        w.update(analiza(kat / "json"))
    finally:
        if not wl:
            shutil.rmtree(kat, ignore_errors=True)
    if "--json" in sys.argv:
        print(json.dumps(w, ensure_ascii=False))
        return
    for k, v in w.items():
        print(k, json.dumps(v, ensure_ascii=False))


def analiza(k):
    C, N, S, X = (wczytaj(k / f"{n}.log") for n in ("conn", "dns", "ssl", "notice"))
    kto = {v: n for n, v in LAP.items()} | {DNS: "dns", PLIKI: "srv-pliki", KOPIE: "srv-kopie", BAZA: "srv-baza"}
    w = {"logi": {p.stem: len(wczytaj(p)) for p in sorted(k.glob("*.log"))}}
    w["przyklad"] = next({f: c.get(f) for f in ("ts", "uid", "id.orig_h", "id.orig_p", "id.resp_h", "id.resp_p", "proto", "service", "duration", "orig_bytes", "resp_bytes", "conn_state", "history")}
                         for c in C if c["id.resp_h"] == "203.0.113.88")
    uid = w["przyklad"]["uid"]
    w["uid_w_logach"] = {p.stem: sum(uid in (x.get("uid"), *(x.get("uids") or [])) for x in wczytaj(p)) for p in k.glob("*.log")}
    w["uid_w_logach"] = {a: b for a, b in w["uid_w_logach"].items() if b}
    sni = {x["uid"]: x.get("server_name") for x in S}
    # 1) długie połączenia
    dl = sorted((c for c in C if c.get("duration", 0) > 4 * H), key=lambda c: -c["duration"])
    w["dlugie_razem"] = len(dl)
    cele = defaultdict(set)
    for c in C:
        cele[c["id.resp_h"]].add(c["id.orig_h"])
    w["dlugie_cele"] = [[ip, sni.get(u) or "-", n, len(cele[ip]), round(m / H, 1)] for ip, u, n, m in sorted(((ip, next(c["uid"] for c in dl if c["id.resp_h"] == ip), sum(c["id.resp_h"] == ip for c in dl), max(c["duration"] for c in dl if c["id.resp_h"] == ip)) for ip in {c["id.resp_h"] for c in dl}), key=lambda x: -x[3])]
    # 2) rzadkie domeny: ile hostów i ile dni
    h, dni, ile = defaultdict(set), defaultdict(set), Counter()
    for x in N:
        q = x.get("query")
        if q:
            h[q].add(x["id.orig_h"]); dni[q].add(int((x["ts"] - T0) // D)); ile[q] += 1
    rz = [q for q in h if len(h[q]) == 1]
    w["domen"] = len(h)
    w["domeny_jednego_hosta"] = len(rz)
    w["rzadkie_powtarzane"] = [[q, kto[next(iter(h[q]))], ile[q], len(dni[q])] for q in sorted(rz, key=lambda q: -ile[q]) if ile[q] > 1]
    # 3) transfery na zewnątrz
    wys = defaultdict(list)
    for c in C:
        if not c["id.resp_h"].startswith("10."):
            wys[(c["id.orig_h"], c["id.resp_h"])].append(c)
    top = sorted(wys.items(), key=lambda x: -sum(c.get("orig_bytes", 0) for c in x[1]))[:4]
    w["wysylki"] = [[kto[a], b, sni.get(cc[0]["uid"]) or "-", round(sum(c.get("orig_bytes", 0) for c in cc) / 1e6, 1), len({int((c["ts"] - T0) // D) for c in cc}), datetime.fromtimestamp(cc[0]["ts"], timezone.utc).strftime("%a %H:%M")] for (a, b), cc in top]
    w["mediana_wysylki_kB"] = round(statistics.median(c.get("orig_bytes", 0) for c in C if c.get("service") == "ssl") / 1000, 1)
    # 4) stany połączeń: skan
    w["stany"] = dict(Counter(c["conn_state"] for c in C).most_common())
    s = defaultdict(set)
    for c in C:
        if c["conn_state"] in ("S0", "REJ"):
            s[(c["id.orig_h"], c["id.resp_p"])].add(c["id.resp_h"])
    w["skan"] = [[kto[a], p, len(v)] for (a, p), v in s.items() if len(v) > 10]
    # 5) limit bezczynności dzieli jedną sesję SSH
    for n, port in (("ssh", 22), ("nierozpoznana", 9000)):
        z = [c for c in C if c["id.resp_p"] == port]
        w[n] = {"wpisow": len(z), "stany": dict(Counter(c["conn_state"] for c in z)), "historie": sorted({c.get("history", "") for c in z}), "portow_klienta": len({c["id.orig_p"] for c in z})}
    w["notice"] = Counter(x["note"] for x in X).most_common()
    w["dziwne"] = Counter(x["name"] for x in wczytaj(k / "weird.log")).most_common(3)
    w["notice_tresc"] = [x["msg"] for x in X if x["note"].startswith("Lab")]
    return w


if __name__ == "__main__":
    main()
