"""Lab 22/13 (Boss): pełny cykl zarządzania podatnościami dla sklepu — skan, priorytety, naprawa, ponowny skan, raport.

Stan „przed”: nginx:1.25.3-alpine z konfiguracją dopisywaną latami (TLS 1.0/1.1, wersja w nagłówku, katalog z kopią
bazy, publiczny stub_status, brak nagłówków) i biblioteka log4j-core 2.14.1 w module raportów.
Stan „po”: nginx:1.30.8-alpine z utwardzoną konfiguracją i log4j 2.26.1.
Skan: Grype (obrazy pobierane prosto z rejestru, jar-y z katalogu; baza Grype zawiera KEV i EPSS), nmap ssl-enum-ciphers
i curl z kontenera narzędziowego w sieci labu. Priorytety wg polityki z 22/08.
Uruchom: python -I ns22_13_boss_lab.py [--json] [--keep-image]   (ok. 4 min; sprząta kontenery, sieć, wolumeny i obrazy)
"""
import base64
import collections
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns22_13_boss_lab").replace("\\", "/")
GRYPE = "anchore/grype:v0.122.1"
TOOLS, NET, PKI, GCACHE = "ns2213:tools", "ns2213net", "ns2213pki", "ns2213grype"
STATES = {"przed": ("nginx:1.25.3-alpine", "nginx-przed.conf", "2.14.1"), "po": ("nginx:1.30.8-alpine", "nginx-po.conf", "2.26.1")}
HEADERS = ["strict-transport-security", "content-security-policy", "x-content-type-options", "referrer-policy"]
OWN_IMAGES = [TOOLS, "alpine:3.22", GRYPE] + [s[0] for s in STATES.values()]


def dk(*a, inp=None, t=900):
    r = subprocess.run(["docker", *a], capture_output=True, input=inp, timeout=t)
    return r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def jars():
    """Biblioteki log4j z labu 22/10 (pobierane z Maven Central z kontrolą SHA-256)."""
    spec = importlib.util.spec_from_file_location("lab2210", os.path.join(HERE, "ns22_10_patch_lab.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    m.libs()
    return m.LIBS


def cleanup(images):
    for n in ("przed", "po"):
        dk("rm", "-f", f"ns2213-web-{n}")
    dk("network", "rm", NET)
    dk("volume", "rm", PKI, GCACHE)
    for i in images:
        dk("rmi", "-f", i)
    dk("image", "prune", "-f")
    dk("builder", "prune", "-af")


def grype(src, mount=None):
    args = ["run", "--rm", "-v", f"{GCACHE}:/cache", "-e", "GRYPE_DB_CACHE_DIR=/cache"]
    if mount:
        args += ["-v", f"{mount}:/scan:ro"]
    o, e = dk(*args, GRYPE, src, "-o", "json", "-q")
    return json.loads(o)["matches"]


def decide(v, fixed):
    if v["kev"]:
        return "P1"
    if v["epss"] >= 0.1:
        return "P2"
    if v["severity"] in ("Critical", "High") and fixed:
        return "P3"
    return "P4"


def vulns(matches, asset):
    rows = {}
    for m in matches:
        v, a = m["vulnerability"], m["artifact"]
        key = (v["id"], a["name"])
        epss = max((x["epss"] for x in v.get("epss") or []), default=0.0)
        fixed = v.get("fix", {}).get("state") == "fixed"
        alias = next((x["id"] for x in m.get("relatedVulnerabilities") or [] if x["id"].startswith("CVE-")), "")
        r = {"cve": v["id"], "alias": alias if v["id"].startswith("GHSA") else "", "pakiet": a["name"], "wersja": a["version"], "severity": v["severity"], "kev": bool(v.get("knownExploited")),
             "epss": round(epss, 5), "risk": round(v.get("risk") or 0, 2), "poprawka": fixed, "zasob": asset,
             "naprawa_w": ",".join(v.get("fix", {}).get("versions", [])[:2])}
        r["priorytet"] = decide(r, fixed)
        rows[key] = r
    return list(rows.values())


def config_check(state):
    img, conf, _ = STATES[state]
    name = f"ns2213-web-{state}"
    o, e = dk("run", "-d", "--name", name, "--network", NET, "--network-alias", "sklep.test",
              "-v", f"{LAB}/{conf}:/etc/nginx/conf.d/default.conf:ro", "-v", f"{LAB}/html:/usr/share/nginx/html:ro",
              "-v", f"{LAB}/backup:/srv/backup:ro", "-v", f"{PKI}:/pki:ro", img)
    assert o, e
    time.sleep(3)
    o, e = dk("run", "--rm", "--network", NET, "-v", f"{LAB}/check.sh:/check.sh:ro", TOOLS, "sh", "/check.sh", "sklep.test")
    dk("rm", "-f", name)
    raw = {k: base64.b64decode(v).decode("utf-8", "replace") for k, v in (l.split("\t", 1) for l in o.splitlines() if "\t" in l)}
    tls = []
    for port in ET.fromstring(raw["nmap"]).iter("port"):
        for s in port.iter("script"):
            if s.get("id") == "ssl-enum-ciphers":
                tls = sorted(t.get("key") for t in s.findall("table"))
    hdr = {}
    for l in raw["naglowki"].splitlines()[1:]:
        if ":" in l:
            k, v = l.split(":", 1)
            hdr[k.strip().lower()] = v.strip()
    checks = [
        ("TLS 1.0/1.1 wyłączone", "wysoka", not any(t in tls for t in ("TLSv1.0", "TLSv1.1")), ", ".join(tls)),
        ("kopia bazy niedostępna", "krytyczna", not raw["backup"] and raw["backup_plik"] != "200",
         f"listing: {raw['backup'] or 'brak'}, plik: HTTP {raw['backup_plik']}"),
        ("stub_status niepubliczny", "średnia", "Active connections" not in raw["status"], raw["status"].strip() or "brak"),
        ("wersja serwera ukryta", "niska", "/" not in hdr.get("server", ""), hdr.get("server", "")),
        ("HTTP przekierowuje na HTTPS", "średnia", raw["http"].startswith("301") and "https://" in raw["http"], raw["http"]),
    ] + [(f"nagłówek {h}", "niska", h in hdr, hdr.get(h, "brak")) for h in HEADERS]
    return {"tls": tls, "server": hdr.get("server", ""), "strona_kod": raw["strona"],
            "testy": [{"test": n, "waga": w, "ok": ok, "dowod": d} for n, w, ok, d in checks]}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = {i for i in OWN_IMAGES if dk("images", "-q", i)[0]}
    libs = jars()
    tmp = tempfile.mkdtemp()
    out = {"stany": {}}
    cleanup([])
    try:
        o, e = dk("build", "-q", "-t", TOOLS, "-", inp=b"FROM alpine:3.22\nRUN apk add --no-cache nmap nmap-scripts curl openssl\n")
        assert o, e
        dk("volume", "create", PKI)
        o, e = dk("run", "--rm", "-v", f"{PKI}:/pki", TOOLS, "sh", "-c",
                  "openssl req -x509 -newkey rsa:2048 -nodes -keyout /pki/srv.key -out /pki/srv.pem -days 365 -subj /CN=sklep.test 2>/dev/null && chmod 644 /pki/*")
        dk("network", "create", NET)
        for st, (img, conf, lv) in STATES.items():
            d = os.path.join(tmp, st)
            os.makedirs(d)
            for f in (f"log4j-api-{lv}.jar", f"log4j-core-{lv}.jar"):
                shutil.copy(os.path.join(libs, f), d)
            rows = vulns(grype(f"registry:{img}"), "nginx (internet)") + vulns(grype("dir:/scan", d.replace("\\", "/")), "raporty (dane z internetu)")
            cfg = config_check(st)
            out["stany"][st] = {"obraz": img, "log4j": lv, "podatnosci": rows, "konfiguracja": cfg}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
        cleanup([] if "--keep-image" in sys.argv else [i for i in OWN_IMAGES if i not in had])

    summ = {}
    for st, s in out["stany"].items():
        r = s["podatnosci"]
        summ[st] = {
            "cve": len(r), "unikalne_cve": len({x["cve"] for x in r}),
            "severity": dict(collections.Counter(x["severity"] for x in r)),
            "kev": sorted({(x["alias"] or x["cve"]) + " " + x["pakiet"] for x in r if x["kev"]}),
            "epss_10": sum(1 for x in r if x["epss"] >= 0.1), "z_poprawka": sum(1 for x in r if x["poprawka"]),
            "priorytety": {p: sum(1 for x in r if x["priorytet"] == p) for p in ("P1", "P2", "P3", "P4")},
            "konfiguracja_ok": sum(1 for t in s["konfiguracja"]["testy"] if t["ok"]), "konfiguracja_testy": len(s["konfiguracja"]["testy"]),
            "pakiety_p1_p2": sorted({x["pakiet"] for x in r if x["priorytet"] in ("P1", "P2")}),
            "ryzyko_suma": round(sum(x["risk"] for x in r), 1),
            "log4j": sorted({x["alias"] or x["cve"] for x in r if x["pakiet"].startswith("log4j")}),
            "top_ryzyko": sorted(r, key=lambda x: -x["risk"])[:6],
        }
    out["podsumowanie"] = summ
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
