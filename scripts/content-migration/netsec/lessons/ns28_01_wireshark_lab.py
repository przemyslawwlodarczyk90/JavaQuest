"""Lab 28/01: Wireshark/tshark w śledztwie — pcap z małej firmy, ustalenie ofiary, domeny, pobranego pliku i serwera C2.

Sieć działa w przestrzeniach nazw jednego kontenera bez dostępu do Internetu (ns28_wspolne/siec.py): DHCP i DNS z dnsmasq, trzy laptopy,
serwery na adresach dokumentacyjnych. „Plik” jest nieszkodliwym archiwum tekstowym, a „C2” odpowiada stałym tekstem.
Uruchom (po source env.sh): python ns28_01_wireshark_lab.py [--json] [--out katalog]   (--out zostawia lab.pcap do samodzielnej analizy)
"""
import hashlib
import json
import os
import shutil
import statistics
import sys
import tempfile
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
import ns28_docker as d  # noqa: E402

C2, AGENT = "198.51.100.20", "192.0.2.30"


def main():
    wl = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else None
    kat = Path(wl or tempfile.mkdtemp(prefix="ns2801_", dir=os.environ.get("LAB_TMP"))).resolve()
    kat.mkdir(exist_ok=True)
    try:
        if not (kat / "lab.pcap").exists():
            d.scenariusz("ns2801", Path(__file__).with_suffix("").resolve(), kat, "python3", "/lab/scenariusz.py")
        w = analiza(kat)
    finally:
        if not wl:
            shutil.rmtree(kat, ignore_errors=True)
    if "--json" in sys.argv:
        print(json.dumps(w, ensure_ascii=False))
        return
    for k, v in w.items():
        print(k, v if isinstance(v, str) else json.dumps(v, ensure_ascii=False))


def analiza(kat):
    def ts(*a):
        return d.tshark(kat, "-r", "lab.pcap", *a)

    def pola(filtr, *p, klucze=False):
        k = ["-o", "tls.keylog_file:klucze.log"] if klucze else []
        return [x.split("\t") for x in ts(*k, "-Y", filtr, "-T", "fields", *[y for q in p for y in ("-e", q)]).splitlines()]

    def ile(filtr, klucze=False):
        return len(pola(filtr, "frame.number", klucze=klucze))
    w = {"tshark": d.tshark(kat, "--version").split("\n")[0].split("(Git")[0].strip()}
    pc = (kat / "lab.pcap").read_bytes()
    cz = [float(x[0]) for x in pola("frame", "frame.time_epoch")]
    w["plik"] = {"pakietow": len(cz), "bajtow": len(pc), "sekund": round(cz[-1] - cz[0]), "sha256": hashlib.sha256(pc).hexdigest()}
    w["hierarchia"] = [x.rstrip() for x in ts("-q", "-z", "io,phs").splitlines() if "frames:" in x]
    w["rozmowy"] = [x.rstrip() for x in ts("-q", "-z", "conv,ip").splitlines() if "<->" in x]
    w["hosty"] = {a[0]: {"ip": a[1], "mac": a[2]} for a in pola("dhcp.option.dhcp == 5", "dhcp.option.hostname", "dhcp.ip.your", "dhcp.hw.mac_addr")}
    t0 = cz[0]
    w["http"] = [[round(float(a[0]) - t0, 1), *a[1:]] for a in pola("http.request && http.host contains \"faktury\"", "frame.time_epoch", "ip.src", "http.host", "http.request.uri", "http.referer")]
    w["dns_c2"] = [[round(float(a[0]) - t0, 1), *a[1:]] for a in pola('dns.flags.response == 1 && dns.qry.name == "cdn-sync.example" && dns.a', "frame.time_epoch", "ip.dst", "dns.qry.name", "dns.a")][:1]
    # eksport obiektów HTTP: zapis pliku jako dowodu, bez otwierania
    obj = kat / "obiekty"
    ts("-q", "--export-objects", "http,obiekty")
    w["obiekty"] = {"razem": len(list(obj.iterdir())), "pliki": []}
    for a in pola('http.response && http.content_type contains "application"', "ip.src", "ip.dst", "http.content_type", "http.content_length"):
        p = next(x for x in obj.iterdir() if x.stat().st_size == int(a[3]))
        b = p.read_bytes()
        w["obiekty"]["pliki"].append({"z": a[0], "do": a[1], "typ_deklarowany": a[2], "bajtow": len(b), "pierwsze_bajty": b[:4].hex(" "), "sha256": hashlib.sha256(b).hexdigest()})
    # okresowość: początki połączeń, nie pojedyncze pakiety
    w["okresowosc"] = {}
    for n, ip, od in (("C2", C2, None), ("agent monitoringu", AGENT, None)):
        s = [float(a[0]) for a in pola(f"tcp.flags.syn == 1 && tcp.flags.ack == 0 && ip.dst == {ip}", "frame.time_epoch")]
        r = [b - a for a, b in zip(s, s[1:]) if b - a > 1]
        w["okresowosc"][n] = {"polaczen": len(s), "mediana_s": round(statistics.median(r), 1), "odchylenie_s": round(statistics.pstdev(r), 2)}
    strum = {}
    for a in pola(f"ip.addr == {C2} && tcp.len > 0", "tcp.stream", "ip.src", "tcp.len"):
        strum.setdefault(a[0], Counter())["wyslane" if a[1] != C2 else "odebrane"] += int(a[2])
    w["strumienie_c2"] = [dict(x) for x in strum.values()]
    w["tls"] = {"sni": dict(Counter(a[0] for a in pola("tls.handshake.type == 1", "tls.handshake.extensions_server_name"))), "certyfikaty_bez_kluczy": ile("tls.handshake.certificate"),
                "wersja_c2": sorted({a[0] for a in pola(f"tls.handshake.type == 2 && ip.src == {C2}", "tls.handshake.extensions.supported_version")})}
    w["z_kluczami"] = {"zadania": pola(f"http.request && ip.dst == {C2}", "http.request.method", "http.request.uri", "http.user_agent", "http.content_length", klucze=True),
                       "odpowiedzi": [bytes.fromhex(a[0].replace(":", "")).decode("utf-8", "replace").strip() if a[0] else "" for a in pola(f"http.response && ip.src == {C2}", "http.file_data", klucze=True)],
                       "certyfikat_cn": sorted({a[0] for a in pola(f"tls.handshake.certificate && ip.src == {C2}", "x509sat.uTF8String", klucze=True)})}
    w["filtry"] = {f: ile(f) for f in (f"ip.addr == {C2}", f"!(ip.addr == {C2})", f"ip.addr != {C2}", f"ip.addr any_ne {C2}", "http.request", "tls.handshake.type == 1",
                                       'dns.qry.name contains "faktury"', "tcp.flags.syn == 1 && tcp.flags.ack == 0", "tcp.analysis.retransmission")}
    w["io_c2"] = [x.strip() for x in ts("-q", "-z", f"io,stat,5,ip.addr=={C2}").splitlines() if "<>" in x and not x.strip().startswith("| Interval")]
    return w


if __name__ == "__main__":
    main()
