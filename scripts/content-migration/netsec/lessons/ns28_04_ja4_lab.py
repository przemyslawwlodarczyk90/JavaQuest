"""Lab 28/04: odciski JA3/JA4 prawdziwych klientów, certyfikaty i rytm połączeń — co widać bez odszyfrowania.

Klienci w sieci jednego kontenera: Chromium, curl (OpenSSL), Python ssl, java.net.http.HttpClient i HttpURLConnection (JRE 25) oraz udawany
złośliwy klient bez SNI. Odcisk JA4 liczymy też sami z pól ClientHello i porównujemy z tshark.
Uruchom (po source env.sh): python ns28_04_ja4_lab.py [--json] [--out katalog] [--usun-przegladarke]
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from collections import defaultdict
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
import ns28_docker as d  # noqa: E402

LAB = Path(__file__).with_suffix("").resolve()


def grease(x):
    return (x & 0x0F0F) == 0x0A0A and x >> 8 == x & 0xFF


def ja4(szyfry, rozsz, podpisy, wersje, sni, alpn):
    sz, ro = [x for x in szyfry if not grease(x)], [x for x in rozsz if not grease(x)]
    w = {0x0304: "13", 0x0303: "12"}[max(x for x in wersje if not grease(x))]
    a = f"t{w}{'d' if sni else 'i'}{min(len(sz), 99):02d}{min(len(ro), 99):02d}{alpn[0] + alpn[-1] if alpn else '00'}"
    h = lambda s: hashlib.sha256(s.encode()).hexdigest()[:12]
    ext = ",".join(f"{x:04x}" for x in sorted(ro) if x not in (0x0000, 0x0010)) + "_" + ",".join(f"{x:04x}" for x in podpisy if not grease(x))
    return f"{a}_{h(','.join(f'{x:04x}' for x in sorted(sz)))}_{h(ext)}"


def analiza(kat):
    def pola(f, *p):
        return [x.split("\t") for x in d.tshark(kat, "-r", "lab.pcap", "-Y", f, "-T", "fields", *[y for q in p for y in ("-e", q)]).splitlines()]
    li = lambda s: [int(x, 0) for x in s.split(",") if x]
    # kolejność klientów w scenariuszu daje opis; odcisk liczymy tylko z ruchu
    kto = {"10.28.1.101": ["Chromium"], "10.28.1.102": ["Java HttpClient", "Java HttpURLConnection"], "10.28.1.103": ["curl", "Python ssl"], "10.28.1.104": ["podejrzany klient", "curl (mimikra)"]}
    w, gr, zg, n = {}, defaultdict(list), 0, defaultdict(int)
    for x in pola("tls.handshake.type == 1", "ip.src", "ip.dst", "tls.handshake.ciphersuite", "tls.handshake.extension.type", "tls.handshake.sig_hash_alg", "tls.handshake.extensions.supported_version",
                  "tls.handshake.extensions_server_name", "tls.handshake.extensions_alpn_str", "tls.handshake.ja4", "tls.handshake.ja3", "tls.handshake.extensions_supported_group", "tls.handshake.version", "frame.time_epoch", "tls.handshake.sig_hash_alg_len"):
        sz, ro = li(x[2]), li(x[3])
        # Java wysyła też signature_algorithms_cert; tshark łączy obie listy w jednym polu, a JA4 używa tylko pierwszej
        podp = li(x[4])[:li(x[13])[0] // 2]
        moj = ja4(sz, ro, podp, li(x[5]) or li(x[11]), x[6], x[7].split(",")[0] if x[7] else "")
        zg += moj == x[8]
        i = n[x[0]]
        n[x[0]] += 1
        naz = {"10.28.1.101": lambda: "Chromium", "10.28.1.102": lambda: kto[x[0]][0 if i < 3 else 1], "10.28.1.103": lambda: "curl" if i == 6 else kto[x[0]][i % 2], "10.28.1.104": lambda: kto[x[0]][0 if i < 6 else 1]}[x[0]]()
        gr[naz].append({"cel": x[1], "ja4": x[8], "moj": moj, "ja3": x[9], "sni": x[6], "alpn": x[7], "szyfrow": len([s for s in sz if not grease(s)]), "grease": any(map(grease, sz)), "grupy": x[10].split(",")[:4], "psk": 0x0029 in ro, "t": float(x[12]), "ech": 0xFE0D in ro, "rozszerzenia": [f"{q:04x}" for q in ro if not grease(q)]})
    w["clienthello"], w["ja4_zgodne"] = sum(n.values()), zg
    w["klienci"] = {k: {"polaczen": len(v), "ja4": sorted({x["ja4"] for x in v}), "ja3_roznych": len({x["ja3"] for x in v}), "ja3": v[0]["ja3"], "sni": v[0]["sni"], "alpn": v[0]["alpn"], "szyfrow": v[0]["szyfrow"], "grease": v[0]["grease"], "ech": v[0]["ech"], "grupy": v[0]["grupy"],
                        "kolejnosci": len({tuple(x["rozszerzenia"]) for x in v}), "wznowienia": sum(x["psk"] for x in v), "ja4_bez_psk": sorted({x["ja4"] for x in v if not x["psk"]}), "cele": sorted({x["cel"] for x in v})} for k, v in gr.items()}
    c = gr["Chromium"]
    w["chromium_rozszerzenia"] = [x["rozszerzenia"] for x in c[:2]]
    w["odstepy_podejrzanego"] = [round(b["t"] - a["t"], 2) for a, b in zip(gr["podejrzany klient"], gr["podejrzany klient"][1:])]
    w["serwery"] = [x for x in {tuple(x) for x in pola("tls.handshake.type == 2", "ip.src", "tls.handshake.extensions.supported_version", "tls.handshake.version", "tls.handshake.ciphersuite")}]
    cert = {}
    for x in pola("tls.handshake.certificate", "ip.src", "x509sat.uTF8String", "x509ce.dNSName", "x509af.utcTime", "tls.handshake.certificate"):
        der = bytes.fromhex(x[4].split(",")[0].replace(":", ""))
        cert[x[0]] = {"nazwy": x[1], "san": x[2], "daty": x[3], "sha256": hashlib.sha256(der).hexdigest()[:16], "certyfikatow": len(x[4].split(","))}
        (kat / "c.der").write_bytes(der)
        o = d.sh("docker", "run", "--rm", "--network", "none", "-v", f"{kat}:/out", d.IMAGE, "openssl", "x509", "-inform", "DER", "-in", "/out/c.der", "-noout", "-subject", "-issuer", "-dates", "-ext", "subjectAltName")
        cert[x[0]]["openssl"] = [q.strip() for q in o.splitlines() if q.strip()]
    w["certyfikaty"] = cert
    return w


def main():
    wl = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else None
    kat = Path(wl or tempfile.mkdtemp(prefix="ns2804_", dir=os.environ.get("LAB_TMP"))).resolve()
    (kat / "klasy").mkdir(parents=True, exist_ok=True)
    try:
        if not (kat / "lab.pcap").exists():
            d.ensure_przegladarka()
            subprocess.run([os.path.join(os.environ["JAVA_HOME"], "bin", "javac"), "--release", "25", "-encoding", "UTF-8", "-d", str(kat / "klasy"), str(LAB / "Klient.java")], check=True)
            d.scenariusz("ns2804", LAB, kat, "python3", "/lab/scenariusz.py", obraz=d.PRZEGLADARKA)
        w = analiza(kat)
    finally:
        if not wl:
            shutil.rmtree(kat, ignore_errors=True)
        if "--usun-przegladarke" in sys.argv:
            d.sh("docker", "rmi", d.PRZEGLADARKA, check=False)
    if "--json" in sys.argv:
        print(json.dumps(w, ensure_ascii=False))
        return
    for k, v in w.items():
        if isinstance(v, dict):
            for a, b in v.items():
                print(k, a, json.dumps(b, ensure_ascii=False))
        else:
            print(k, json.dumps(v, ensure_ascii=False))


if __name__ == "__main__":
    main()
