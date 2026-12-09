"""Lab 22/07: analiza wyników skanerów — dwa skanery, trzy obrazy, deduplikacja, walidacja w działającym procesie i kontekst.

Zasoby fikcyjnej firmy (stare, przypięte wersje obrazów, żeby było co analizować):
  front   nginx:1.25.3-alpine           wystawiony do internetu
  cache   redis:7.0.11                  sieć wewnętrzna
  panel   python:3.10.12-slim-bookworm  sieć administracyjna (python -m http.server)
Każdy obraz skanują Trivy i Grype (JSON). Znaleziska są normalizowane do (zasób, pakiet, CVE) i deduplikowane.
Walidacja: kontener działa, a lab sprawdza, czy pliki podatnego pakietu są zmapowane w pamięci procesów (/proc/*/maps)
albo — dla pakietów Pythona — czy moduł został zaimportowany (python -X importtime).
Uruchom: python -I ns22_07_triage_lab.py [--json] [--keep-image]   (ok. 5 min, sam sprząta)
"""
import json
import re
import subprocess
import sys
import time

TRIVY, GRYPE = "aquasec/trivy:latest", "anchore/grype:latest"
SOCK = ["-v", "/var/run/docker.sock:/var/run/docker.sock"]
ASSETS = {
    "front": ("nginx:1.25.3-alpine", "internet", []),
    "cache": ("redis:7.0.11", "wewnętrzna", []),
    "panel": ("python:3.10.12-slim-bookworm", "administracyjna", ["python", "-X", "importtime", "-m", "http.server", "8000"]),
}
SEV = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1, "NEGLIGIBLE": 0, "UNKNOWN": 0}
EXPO = {"internet": 2, "administracyjna": 1, "wewnętrzna": 1}


def dk(*a, inp=None, t=1200):
    r = subprocess.run(["docker", *a], capture_output=True, input=inp, timeout=t)
    return r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def trivy(img):
    o, e = dk("run", "--rm", *SOCK, "-v", "ns2207trivy:/root/.cache", TRIVY, "image", "-q", "--format", "json", "--scanners", "vuln", img)
    if not o.startswith("{"):
        raise RuntimeError(e[-1500:])
    rows = []
    for r in json.loads(o).get("Results", []):
        for v in r.get("Vulnerabilities") or []:
            rows.append({"pakiet": v["PkgName"].lower(), "wersja": v["InstalledVersion"], "cve": v["VulnerabilityID"], "waga": v["Severity"],
                         "poprawka": v.get("FixedVersion", ""), "typ": "os" if r["Class"] == "os-pkgs" else r.get("Type", "lang"),
                         "src": (v.get("SrcName") or v["PkgName"]).lower()})
    return rows


def grype(img):
    o, e = dk("run", "--rm", *SOCK, "-v", "ns2207grype:/cache", "-e", "GRYPE_DB_CACHE_DIR=/cache", GRYPE, img, "-o", "json", "-q")
    if not o.startswith("{"):
        raise RuntimeError(e[-1500:])
    rows = []
    for m in json.loads(o)["matches"]:
        a, v = m["artifact"], m["vulnerability"]
        ids = [v["id"]] + [x["id"] for x in m.get("relatedVulnerabilities", [])]
        cve = next((i for i in ids if i.startswith("CVE-")), v["id"])
        fx = v.get("fix") or {}
        rows.append({"pakiet": a["name"].lower(), "wersja": a["version"], "cve": cve, "waga": v["severity"].upper(),
                     "poprawka": ", ".join(fx.get("versions") or []) if fx.get("state") == "fixed" else "", "typ": a["type"],
                     "src": ((a.get("upstreams") or [{}])[0].get("name") or a["name"]).lower(), "dopasowanie": m["matchDetails"][0]["type"] if m.get("matchDetails") else ""})
    return rows


def loaded(name, rows, image):
    """Zbiór pakietów, których pliki są zmapowane w pamięci działających procesów (lub moduły zaimportowane)."""
    pk = sorted({r["pakiet"] for r in rows})
    maps, _ = dk("exec", name, "sh", "-c", "cat /proc/[0-9]*/maps 2>/dev/null | awk '{print $6}' | grep '^/' | sort -u")
    mapped = set(maps.splitlines())
    alpine = "alpine" in image
    res = set()
    for p in pk:
        files, _ = dk("exec", name, "sh", "-c", (f"apk info -qL {p} 2>/dev/null | sed 's#^#/#'" if alpine else f"dpkg -L {p} 2>/dev/null; dpkg -L {p}:amd64 2>/dev/null"))
        fl = {f.replace("//", "/") for f in files.splitlines() if f}
        # Debian: /lib → /usr/lib (usrmerge)
        fl |= {f.replace("/lib/", "/usr/lib/", 1) for f in fl if f.startswith("/lib/")}
        if fl & mapped:
            res.add(p)
    if "importtime" in " ".join(ASSETS[name.split("-")[-1]][2]):
        log = dk("logs", name)[1]
        mods = {m.group(1).split(".")[0].lower() for m in re.finditer(r"\|\s+([\w.]+)\s*$", log, re.M)}
        res |= {p for p in pk if p.replace("-", "_") in mods}
        res.add("python")  # interpreter zawsze działa
    return res, len(mapped)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = {i: bool(dk("images", "-q", i)[0]) for i in [TRIVY, GRYPE] + [a[0] for a in ASSETS.values()]}
    out, merged = {"zasoby": {}}, []
    try:
        for asset, (img, expo, cmd) in ASSETS.items():
            dk("pull", "-q", img)
            t, g = trivy(img), grype(img)
            name = f"ns2207-{asset}"
            dk("rm", "-f", name)
            dk("run", "-d", "--name", name, img, *cmd)
            time.sleep(5)
            used, nmapped = loaded(name, t + g, img)
            dk("rm", "-f", name)
            srcmap = {r["pakiet"]: r["src"] for r in g}
            for r in t:
                r["src"] = srcmap.get(r["pakiet"], r["src"])
            kt = {(r["pakiet"], r["cve"]): r for r in t}
            kg = {(r["pakiet"], r["cve"]): r for r in g}
            keys = sorted(set(kt) | set(kg))
            for k in keys:
                rt, rg = kt.get(k), kg.get(k)
                r = rt or rg
                merged.append({"zasob": asset, "ekspozycja": expo, "pakiet": k[0], "src": (rg or rt)["src"], "wersja": r["wersja"], "cve": k[1],
                               "waga": max((x["waga"] for x in (rt, rg) if x), key=lambda s: SEV.get(s, 0)),
                               "wagi_rozne": bool(rt and rg and rt["waga"] != rg["waga"]),
                               "poprawka": (rt or {}).get("poprawka") or (rg or {}).get("poprawka") or "",
                               "zrodlo": "oba" if rt and rg else ("trivy" if rt else "grype"), "typ": r["typ"],
                               "dopasowanie": (rg or {}).get("dopasowanie", "") if not rt else "dystrybucja", "zaladowany": k[0] in used})
            out["zasoby"][asset] = {"obraz": img, "ekspozycja": expo, "trivy_wiersze": len(t), "grype_wiersze": len(g),
                                    "unikalne": len(keys), "oba": sum(1 for k in keys if k in kt and k in kg),
                                    "tylko_trivy": sum(1 for k in keys if k not in kg), "tylko_grype": sum(1 for k in keys if k not in kt),
                                    "pakiety_z_cve": len({k[0] for k in keys}), "pakiety_zaladowane": sorted(used & {k[0] for k in keys}), "pliki_zmapowane": nmapped}
        # lejek triage
        m = merged
        st = lambda xs: {"liczba": len(xs), "cve": len({x["cve"] for x in xs})}
        f1 = [x for x in m if x["poprawka"]]
        f2 = [x for x in f1 if x["zaladowany"]]
        f3 = [x for x in f2 if SEV.get(x["waga"], 0) >= 3]
        out["lejek"] = {"surowe": sum(a["trivy_wiersze"] + a["grype_wiersze"] for a in out["zasoby"].values()), "po_deduplikacji": st(m),
                        "z_poprawka": st(f1), "zaladowane": st(f2), "high_critical": st(f3)}
        # dziesiątka: załadowane, potwierdzone (oba skanery albo dopasowanie po danych dystrybucji, nie po CPE), z poprawką, ekspozycja, waga
        pewne = lambda x: x["zrodlo"] == "oba" or x["dopasowanie"] not in ("cpe-match",)
        key = lambda x: (x["zaladowany"], pewne(x), bool(x["poprawka"]), EXPO[x["ekspozycja"]], SEV.get(x["waga"], 0))
        top = sorted(m, key=key, reverse=True)
        seen, ten = set(), []
        for x in top:  # jedna pozycja na (zasób, pakiet źródłowy): naprawa to aktualizacja pakietu, nie pojedynczej CVE
            if (x["zasob"], x["src"]) in seen:
                continue
            seen.add((x["zasob"], x["src"]))
            grp = [y for y in m if y["zasob"] == x["zasob"] and y["src"] == x["src"]]
            ten.append({**x, "cve_w_zrodle": len({y["cve"] for y in grp}), "pakiety_binarne": sorted({y["pakiet"] for y in grp})})
            if len(ten) == 10:
                break
        out["dziesiatka"] = ten
        sev = lambda xs: {s: sum(1 for x in xs if x["waga"] == s) for s in ("CRITICAL", "HIGH", "MEDIUM", "LOW", "NEGLIGIBLE", "UNKNOWN")}
        out["wagi"] = sev(m)
        out["wagi_rozne"] = sum(1 for x in m if x["wagi_rozne"])
        out["tylko_jeden"] = [{k: x[k] for k in ("zasob", "pakiet", "cve", "waga", "zrodlo", "typ", "dopasowanie")} for x in m if x["zrodlo"] != "oba" and SEV.get(x["waga"], 0) >= 3][:12]
        out["pakiety_napraw"] = len({(x["zasob"], x["pakiet"]) for x in f1})
        out["krytyczne_niezaladowane"] = sum(1 for x in m if x["waga"] == "CRITICAL" and not x["zaladowany"])
        out["krytyczne"] = sum(1 for x in m if x["waga"] == "CRITICAL")
        py = [x for x in m if x["zasob"] == "panel" and x["pakiet"] == "python"]
        out["python_binarka"] = {"liczba": len(py), "zrodlo": sorted({x["zrodlo"] for x in py}), "dopasowanie": sorted({x["dopasowanie"] for x in py}),
                                 "critical": sum(1 for x in py if x["waga"] == "CRITICAL"), "wersja": py[0]["wersja"] if py else "", "zaladowany": bool(py and py[0]["zaladowany"])}
        out["pakiety_napraw_zrodlowe"] = len({(x["zasob"], x["src"]) for x in f1})
        out["krytyczne_jeden_zaladowane"] = [{k: x[k] for k in ("zasob", "pakiet", "wersja", "cve", "zrodlo", "dopasowanie", "poprawka")} for x in m
                                             if x["waga"] == "CRITICAL" and x["zaladowany"] and x["zrodlo"] != "oba"]
        out["cpe_tylko_grype"] = sum(1 for x in m if x["zrodlo"] == "grype" and x["dopasowanie"] == "cpe-match")
        out["naglowki_jadra"] = {a: sum(1 for x in m if x["zasob"] == a and x["pakiet"] == "linux-libc-dev") for a in ASSETS}
        out["top_pakiety"] = {a: sorted(((sum(1 for x in m if x["zasob"] == a and x["pakiet"] == p), p) for p in {x["pakiet"] for x in m if x["zasob"] == a}), reverse=True)[:4] for a in ASSETS}
    finally:
        for a in ASSETS:
            dk("rm", "-f", f"ns2207-{a}")
        if "--keep-image" not in sys.argv:
            dk("volume", "rm", "ns2207trivy", "ns2207grype")
            dk("rmi", "-f", *[i for i, h in had.items() if not h])
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
