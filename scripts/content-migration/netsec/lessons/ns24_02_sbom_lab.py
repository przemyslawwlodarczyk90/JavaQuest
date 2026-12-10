"""Lab 24/02: SBOM aplikacji JavaQuest (CycloneDX z cyclonedx-maven-plugin), konwersja do SPDX (Syft),
skan podatności SBOM-u (Grype), bramka blokująca krytyczne podatności z poprawką oraz sygnały ryzyka łańcucha
dostaw (zależności bezpośrednie vs przechodnie, licencje, skróty, podobne nazwy — typosquatting).

SBOM powstaje lokalnie z pom.xml repozytorium (bez zmian w pom), skanery działają w kontenerach; do internetu
trafiają tylko pobrania bazy podatności i obrazów — sam SBOM nie opuszcza komputera.
Uruchom: python -I ns24_02_sbom_lab.py [--json] [--keep-image]
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from collections import Counter

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
GRYPE, SYFT = "anchore/grype:latest", "anchore/syft:latest"
PLUGIN = "org.cyclonedx:cyclonedx-maven-plugin:2.9.3:makeBom"

# Nazwy, które mogłyby trafić do pom.xml przez literówkę lub atak (część prawdziwa, część fikcyjna)
CANDIDATES = ["com.fasterxml.jackson.core:jackson-databind", "com.fasterxml.jackson.core:jackson-databnid",
              "org.springframework.boot:spring-boot-starter-web", "org.springframework.boot:spring-boot-starter-webb",
              "org.postgresql:postgresq1", "io.jsonwebtoken:jjwt-api", "com.h2database:h2db",
              "org.apache.logging.log4j:log4j-core"]


def sh(cmd, t=1800, **kw):
    r = subprocess.run(cmd, capture_output=True, timeout=t, **kw)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def fwd(p):
    return p.replace("\\", "/")


def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh(["docker", "images", "--format", "{{.Repository}}:{{.Tag}}"])[1].split())
    tmp = tempfile.mkdtemp(prefix="ns2402_", dir=os.environ.get("LAB_TMP") or os.makedirs(os.path.join(HERE, "target", "tmp"), exist_ok=True) or os.path.join(HERE, "target", "tmp"))
    out = {}
    try:
        code, o, e = sh([os.path.join(ROOT, "mvnw.cmd"), "-q", "-B", "-f", os.path.join(ROOT, "pom.xml"), PLUGIN,
                         "-DoutputFormat=json", f"-DoutputDirectory={tmp}", "-DoutputName=bom", "-DincludeTestScope=false",
                         "-DincludeSystemScope=false", "-DschemaVersion=1.6"], cwd=ROOT, env={**os.environ, "JAVA_HOME": JAVA_HOME})
        if code:
            raise RuntimeError("cyclonedx: " + (o + e)[-3000:])
        bom_path = os.path.join(tmp, "bom.json")
        bom = json.load(open(bom_path, encoding="utf-8"))
        comps = bom.get("components", [])
        root_ref = bom["metadata"]["component"]["bom-ref"]
        deps = {d["ref"]: d.get("dependsOn", []) for d in bom.get("dependencies", [])}
        direct = set(deps.get(root_ref, []))
        lic = Counter()
        for c in comps:
            names = [(l.get("license", {}).get("id") or l.get("license", {}).get("name") or l.get("expression") or "?") for l in c.get("licenses", [])]
            lic[names[0] if names else "brak informacji"] += 1
        by_group = Counter(c.get("group", "") for c in comps)
        # głębokość w grafie (BFS od korzenia)
        depth, frontier, seen = {}, [root_ref], {root_ref}
        d = 0
        while frontier:
            nxt = []
            for r in frontier:
                for x in deps.get(r, []):
                    if x not in seen:
                        seen.add(x)
                        depth[x] = d + 1
                        nxt.append(x)
            frontier, d = nxt, d + 1
        out["sbom"] = {
            "format": f'{bom["bomFormat"]} {bom["specVersion"]}', "narzedzie": [t.get("name") + " " + t.get("version", "") for t in
                                                                               (bom["metadata"].get("tools", {}).get("components") or [])],
            "aplikacja": bom["metadata"]["component"]["name"] + " " + bom["metadata"]["component"].get("version", ""),
            "komponenty": len(comps), "bezposrednie": len(direct), "przechodnie": len(comps) - len(direct),
            "max_glebokosc": max(depth.values()) if depth else 0,
            "z_purl": sum(1 for c in comps if c.get("purl")), "z_hash": sum(1 for c in comps if c.get("hashes")),
            "licencje": lic.most_common(8), "grupy": by_group.most_common(6), "rozmiar_B": os.path.getsize(bom_path),
            "przyklad": next((c for c in comps if c.get("name") == "jackson-databind"), comps[0]),
        }
        ex = out["sbom"]["przyklad"]
        out["sbom"]["przyklad"] = {k: ex.get(k) for k in ("group", "name", "version", "purl", "scope")} | {"hashes": [h["alg"] for h in ex.get("hashes", [])]}
        # SPDX z tego samego SBOM-u (Syft convert)
        code, o, e = sh(["docker", "run", "--rm", "-v", f"{fwd(tmp)}:/w", SYFT, "convert", "/w/bom.json", "-o", "spdx-json=/w/bom.spdx.json"])
        if code:
            raise RuntimeError("syft: " + e[-2000:])
        spdx = json.load(open(os.path.join(tmp, "bom.spdx.json"), encoding="utf-8"))
        out["spdx"] = {"wersja": spdx["spdxVersion"], "pakiety": len(spdx.get("packages", [])), "relacje": len(spdx.get("relationships", [])),
                       "rozmiar_B": os.path.getsize(os.path.join(tmp, "bom.spdx.json"))}
        # Grype na SBOM
        code, o, e = sh(["docker", "run", "--rm", "-v", f"{fwd(tmp)}:/w", "-v", "ns2402grype:/cache", "-e", "GRYPE_DB_CACHE_DIR=/cache",
                         GRYPE, "sbom:/w/bom.json", "-o", "json"], t=1800)
        if code:
            raise RuntimeError("grype: " + e[-2000:])
        g = json.loads(o)
        rows = []
        for m in g["matches"]:
            v, a = m["vulnerability"], m["artifact"]
            fix = v.get("fix", {})
            rows.append({"id": v["id"], "poziom": v["severity"], "pakiet": a["name"], "wersja": a["version"],
                         "poprawka": ",".join(fix.get("versions", [])) if fix.get("state") == "fixed" else "",
                         "kev": bool(v.get("knownExploited")), "epss": max([x.get("epss", 0) for x in v.get("epss", [])] or [0]),
                         "bezposrednia": any(c.get("name") == a["name"] and c.get("bom-ref") in direct for c in comps)})
        sev = Counter(r["poziom"] for r in rows)
        block = [r for r in rows if r["poziom"] in ("Critical", "High") and r["poprawka"]]
        out["grype"] = {"wersja_bazy": g.get("descriptor", {}).get("db", {}).get("status", {}).get("built") or g.get("descriptor", {}).get("db", {}).get("built", ""),
                        "dopasowania": len(rows), "poziomy": dict(sev), "z_poprawka": sum(1 for r in rows if r["poprawka"]),
                        "pakiety": len({r["pakiet"] for r in rows}), "kev": [r for r in rows if r["kev"]],
                        "blokujace": sorted(block, key=lambda r: (r["poziom"] != "Critical", -r["epss"]))[:12],
                        "blokujace_n": len(block), "w_bezposrednich": sum(1 for r in rows if r["bezposrednia"]),
                        "top_pakiety": Counter(r["pakiet"] + " " + r["wersja"] for r in rows).most_common(6)}
        out["bramka"] = {"regula": "blokuj: Critical lub High z dostępną poprawką", "wynik": "FAIL" if block else "PASS", "powody": len(block)}
        # typosquatting: podobne nazwy do komponentów z SBOM
        real = {f'{c.get("group")}:{c.get("name")}' for c in comps}
        ts = []
        for cand in CANDIDATES:
            best = min(real, key=lambda r: lev(cand, r))
            dist = lev(cand, best)
            ts.append({"nazwa": cand, "najblizszy": best, "odleglosc": dist,
                       "ocena": "w SBOM" if dist == 0 else ("PODEJRZANA — podobna do " + best if dist <= 2 else "nie występuje")})
        out["typosquatting"] = ts
        out["wersje"] = {"grype": sh(["docker", "run", "--rm", GRYPE, "version"])[1].split("\n")[1].strip() if True else "",
                         "syft": sh(["docker", "run", "--rm", SYFT, "version"])[1].split("\n")[1].strip()}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
        if not keep:
            sh(["docker", "volume", "rm", "ns2402grype"])
            for img in (GRYPE, SYFT):
                if img not in had:
                    sh(["docker", "rmi", "-f", img])
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
