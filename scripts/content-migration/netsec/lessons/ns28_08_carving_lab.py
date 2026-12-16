"""Lab 28/08: wydobywanie plików z pcap i sprawdzanie, czy naprawdę odtworzono oryginał (porównanie SHA-256 z prawdą).

Ruch jest prawdziwy, w zamkniętej sieci jednego kontenera: HTTP (także gzip, zakresy i formularz), FTP, TFTP oraz SMTP.
Porównujemy surowy eksport tshark, eksport po dalszym dekodowaniu i magazyn plików Suricaty. Pliki i hasła są laboratoryjne.
Uruchom (po source env.sh): python ns28_08_carving_lab.py [--json] [--out katalog]
"""
import email
import email.policy
import hashlib
import json
import os
import re
import shutil
import sys
import tempfile
from collections import defaultdict
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
import ns28_docker as d  # noqa: E402

SUR = "jasonish/suricata:8.0.8"
AWARIE = set()                                             # eksporty, przy których tshark zakończył się błędem
LAB = Path(__file__).with_suffix("").resolve()


def sha(b):
    return hashlib.sha256(b).hexdigest()


def eksport(kat, pcap, do):
    """Wszystkie obsługiwane tu protokoły do osobnych katalogów."""
    w = {}
    (kat / do).mkdir(exist_ok=True)
    for p in ("http", "ftp-data", "tftp", "imf"):
        try:
            d.tshark(kat, "-r", pcap, "-q", "--export-objects", f"{p},{do}/{p}")
        except RuntimeError:                                # tshark 4.6.9 z Alpine przy TFTP kończy się błędem pamięci już po zapisaniu pliku
            AWARIE.add(p)
        w[p] = sorted((kat / do / p).iterdir()) if (kat / do / p).is_dir() else []
    return w


def multipart(b):
    """Części formularza: (nazwa pliku, treść). Granica jest w pierwszym wierszu."""
    gr = b.split(b"\r\n", 1)[0]
    for c in b.split(gr)[1:-1]:
        nag, _, tresc = c.lstrip(b"\r\n").partition(b"\r\n\r\n")
        if m := re.search(rb'filename="([^"]+)"', nag):
            yield m.group(1).decode(), tresc.removesuffix(b"\r\n")


def analiza(kat):
    pr = json.loads((kat / "prawda.json").read_text(encoding="utf-8"))
    po = {v["sha256"]: n for n, v in pr.items()}

    def pola(pcap, f, *p):
        return [x.split("\t") for x in d.tshark(kat, "-r", pcap, "-Y", f, "-T", "fields", *[y for q in p for y in ("-e", q)]).splitlines()]
    pc = (kat / "lab.pcap").read_bytes()
    w = {"pcap": {"bajtow": len(pc), "sha256": sha(pc)}, "prawda": pr}
    ex = eksport(kat, "lab.pcap", "ex")
    w["surowe"] = [{"protokol": p, "plik": x.name, "bajtow": x.stat().st_size, "sha256": sha(x.read_bytes())[:16], "zgodny": po.get(sha(x.read_bytes()))} for p, v in ex.items() for x in v]
    # dalsze dekodowanie
    dalej, http = {}, [x.read_bytes() for x in ex["http"]]
    for b in http:
        if b.startswith(b"--------"):
            for n, t in multipart(b):
                dalej["formularz HTTP: " + n] = po.get(sha(t))
    zak = sorted((int(re.search(r"bytes (\d+)-", a[0]).group(1)), int(a[1]), a[2]) for a in pola("lab.pcap", "http.response.code == 206", "http.content_range", "http.content_length", "tcp.stream"))
    cz = [next(b for b in http if len(b) == n) for _, n, _ in zak]
    dalej["zakresy HTTP: " + str(len(zak)) + " części"] = po.get(sha(b"".join(cz)))
    for x in ex["imf"]:
        m = email.message_from_bytes(x.read_bytes(), policy=email.policy.default)
        for a in m.iter_attachments():
            dalej["załącznik e-mail: " + a.get_filename()] = po.get(sha(a.get_payload(decode=True)))
    w["po_dekodowaniu"] = dalej
    w["zakresy"] = [[a, b] for a, b, _ in zak]
    w["odtworzone"] = {"surowo": sorted({x["zgodny"] for x in w["surowe"] if x["zgodny"]}), "razem": sorted({x["zgodny"] for x in w["surowe"] if x["zgodny"]} | {x for x in dalej.values() if x}), "wszystkich": len(pr)}
    # wady materiału: te same pliki z uszkodzonych kopii pcap
    w["wady"] = {}
    for n in ("krotki", "braki"):
        e = eksport(kat, n + ".pcap", "ex_" + n)
        ob = [x.read_bytes() for v in e.values() for x in v]
        w["wady"][n] = {"obiektow": len(ob), "zgodnych": sorted({po[sha(b)] for b in ob if sha(b) in po}), "pakietow": len(pola(n + ".pcap", "frame", "frame.number"))}
    w["awarie_tshark"] = sorted(AWARIE)
    w["pakietow"] = len(pola("lab.pcap", "frame", "frame.number"))
    # dane jawne: dowód złej konfiguracji; hasło pokazujemy tylko w labie
    w["jawne"] = {"ftp": [[a[0], a[1]] for a in pola("lab.pcap", 'ftp.request.command in {"USER","PASS","RETR"}', "ftp.request.command", "ftp.request.arg")],
                  "tftp": [a[0] for a in pola("lab.pcap", "tftp.opcode == 1", "tftp.source_file")], "router": [x for x in (b.read_text(errors="replace") for b in ex["tftp"]) for x in x.splitlines() if "secret" in x][:1]}
    # Suricata: magazyn plików i fileinfo
    (kat / "sur").mkdir(exist_ok=True)
    (kat / "sur" / "f.rules").write_text("\n".join(f'alert {p} any any -> any any (msg:"LAB plik {p}"; filestore; sid:28008{i:02d}; rev:1;)' for i, p in enumerate(("http", "ftp-data", "smtp"), 1)) + "\n", encoding="utf-8")
    d.sh("docker", "run", "--rm", "--network", "none", "-v", f"{kat}:/d", "--entrypoint", "suricata", SUR, "--runmode", "single", "-k", "none", "-r", "/d/lab.pcap", "-l", "/d/sur", "-S", "/d/sur/f.rules",
         "--set", "outputs.6.file-store.enabled=yes", "--set", "outputs.6.file-store.force-hash.0=sha256", "--set", "app-layer.protocols.smtp.mime.decode-base64=yes", check=False)
    fi = [x["fileinfo"] | {"proto": x.get("app_proto")} for x in map(json.loads, (kat / "sur" / "eve.json").read_text(encoding="utf-8").splitlines()) if x["event_type"] == "fileinfo"]
    w["suricata"] = [{"proto": x["proto"], "plik": x.get("filename"), "bajtow": x.get("size"), "stan": x.get("state"), "sha256": (x.get("sha256") or "")[:16], "zapisany": x.get("stored"), "zgodny": po.get(x.get("sha256"))} for x in fi]
    w["os_czasu"] = [[a[0][11:19] if "T" in a[0] else a[0], *a[1:]] for a in pola("lab.pcap", 'http.request or ftp.request.command == "RETR" or tftp.opcode == 1 or smtp.req.command == "DATA"', "frame.time_relative", "ip.src", "ip.dst", "_ws.col.protocol", "_ws.col.info")]
    return w


def main():
    wl = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else None
    kat = Path(wl or tempfile.mkdtemp(prefix="ns2808_", dir=os.environ.get("LAB_TMP"))).resolve()
    kat.mkdir(exist_ok=True)
    try:
        if not (kat / "braki.pcap").exists():
            d.scenariusz("ns2808", LAB, kat, "python3", "/lab/scenariusz.py")
        for n in ("ex", "ex_krotki", "ex_braki", "sur"):
            shutil.rmtree(kat / n, ignore_errors=True)
        w = analiza(kat)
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
                print("   ", json.dumps(x, ensure_ascii=False)[:220])
        else:
            print(k, json.dumps(v, ensure_ascii=False))


if __name__ == "__main__":
    main()
