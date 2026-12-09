"""Lab 22/10: proces łatania i mitygacje kompensujące.

Część 1 (Docker, debian:12.0 z lipca 2023): glibc 2.36-9 z CVE-2023-4911, test podatności, aktualizacja z repozytorium
bezpieczeństwa, procesy, które po instalacji łatki nadal mają w pamięci starą bibliotekę, restart i ponowny test.
Część 2 (JDK na hoście): Log4j 2.14.1 bez mitygacji, z log4j2.formatMsgNoLookups=true, z usuniętą klasą JndiLookup
oraz wersja aktualna; sonda tylko rejestruje próbę połączenia LDAP na 127.0.0.1 (bez ładunku).
Część 3 (Python): metryki remediacji (MTTR, odsetek w SLA, przeterminowane) na syntetycznym rejestrze 180 zgłoszeń.
Uruchom: python -I ns22_10_patch_lab.py [--json]   (ok. 1,5 min; obraz debian:12.0 usuwany, jeśli go wcześniej nie było)
Biblioteki (libs/ nie jest w repozytorium) z https://repo1.maven.org/maven2/org/apache/logging/log4j/, SHA-256 w SHA.
"""
import base64
import datetime as dt
import hashlib
import json
import os
import random
import statistics
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns22_10_patch_lab")
LIBS = os.path.join(LAB, "libs")
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
JAVA = os.path.join(JAVA_HOME, "bin", "java")
IMG = "debian:12.0"
SHA = {
    "log4j-api-2.14.1.jar": "8caf58db006c609949a0068110395a33067a2bad707c3da35e959c0473f9a916",
    "log4j-core-2.14.1.jar": "ade7402a70667a727635d5c4c29495f4ff96f061f12539763f6f123973b465b0",
    "log4j-api-2.26.1.jar": "f1810a4704ccce019d02bba029dc02a4f2ac0c997f647b465e7d409c1927f822",
    "log4j-core-2.26.1.jar": "2ec8c3bf5a6d7c89be8620116a2fc973f7dda1ad0261ad393c4d4726edfd3dcb",
}
SLA = {"P1": 3, "P2": 7, "P3": 30, "P4": 90}


def libs():
    os.makedirs(LIBS, exist_ok=True)
    for f, h in SHA.items():
        p = os.path.join(LIBS, f)
        if not os.path.exists(p):
            a, v = f[len("log4j-"):-len(".jar")].rsplit("-", 1)
            url = f"https://repo1.maven.org/maven2/org/apache/logging/log4j/log4j-{a}/{v}/{f}"
            req = urllib.request.Request(url, headers={"User-Agent": "lab-client"})
            with urllib.request.urlopen(req, timeout=60) as r, open(p, "wb") as o:
                o.write(r.read())
        if hashlib.sha256(open(p, "rb").read()).hexdigest() != h:
            os.remove(p)
            raise SystemExit("zła suma SHA-256: " + f)


def strip_jndi(src, dst):
    """Odpowiednik `zip -q -d log4j-core.jar org/apache/logging/log4j/core/lookup/JndiLookup.class`."""
    removed = []
    with zipfile.ZipFile(src) as zi, zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zo:
        for it in zi.infolist():
            if it.filename.startswith("org/apache/logging/log4j/core/lookup/JndiLookup"):
                removed.append(it.filename)
                continue
            zo.writestr(it, zi.read(it.filename))
    return removed


def probe(api, core, props=()):
    cp = os.pathsep.join([api, core, LAB])
    r = subprocess.run([JAVA, "-Dstdout.encoding=UTF-8", *props, "-cp", cp, os.path.join(LAB, "Log4jProbe.java")],
                       capture_output=True, timeout=180)
    out = r.stdout.decode("utf-8", "replace").strip().splitlines()
    err = r.stderr.decode("utf-8", "replace")
    res = json.loads(out[-1])
    res["bledy_log4j"] = sum(1 for l in err.splitlines() if "ERROR" in l or "Exception" in l)
    return res


def part_java():
    libs()
    L = lambda f: os.path.join(LIBS, f)
    tmp = tempfile.mkdtemp()
    stripped = os.path.join(tmp, "log4j-core-2.14.1-bez-jndi.jar")
    removed = strip_jndi(L("log4j-core-2.14.1.jar"), stripped)
    rows = []
    for name, api, core, props in [
        ("2.14.1 bez mitygacji", "log4j-api-2.14.1.jar", L("log4j-core-2.14.1.jar"), ()),
        ("2.14.1 + formatMsgNoLookups=true", "log4j-api-2.14.1.jar", L("log4j-core-2.14.1.jar"), ("-Dlog4j2.formatMsgNoLookups=true",)),
        ("2.14.1 bez klasy JndiLookup", "log4j-api-2.14.1.jar", stripped, ()),
        ("2.26.1 (aktualizacja)", "log4j-api-2.26.1.jar", L("log4j-core-2.26.1.jar"), ()),
    ]:
        r = probe(L(api), core, props)
        r["konfiguracja"] = name
        rows.append(r)
    os.remove(stripped)
    os.rmdir(tmp)
    return {"usuniete_z_jar": removed, "wiersze": rows}


def part_debian():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    try:
        script = open(os.path.join(LAB, "debian.sh"), "rb").read().replace(b"\r\n", b"\n")
        r = subprocess.run(["docker", "run", "--rm", "-i", IMG, "bash", "-s"], input=script, capture_output=True, timeout=900)
        raw = {}
        for l in r.stdout.decode("utf-8", "replace").splitlines():
            if "\t" in l:
                k, v = l.split("\t", 1)
                raw[k] = base64.b64decode(v).decode("utf-8", "replace").strip()
    finally:
        if not had:
            subprocess.run(["docker", "rmi", "-f", IMG], capture_output=True)
    lines = lambda k: [x for x in raw.get(k, "").splitlines() if x]
    return {
        "wersja_przed": raw["wersja_przed"], "wersja_po": raw["wersja_po"], "poprawka_cve_2023_4911": raw["poprawka"],
        "test_przed": int(raw["test_przed"]), "test_po": int(raw["test_po"]), "apt_kod": int(raw["apt_kod"]),
        "do_aktualizacji": int(raw["do_aktualizacji"]), "z_security": int(raw["z_security"]),
        "lista_przyklad": lines("lista")[:8], "cve_w_changelogu": lines("cve_w_changelogu"), "wpisy_changelogu": int(raw["wpisy_changelogu"]),
        "mapa_uslugi": raw["mapa_uslugi"], "mapa_nowego": raw["mapa_nowego"], "mapa_po_restarcie": raw["mapa_po_restarcie"],
        "do_restartu": lines("do_restartu"), "do_restartu_po": lines("do_restartu_po"),
    }


def part_metrics():
    """Syntetyczny rejestr zgłoszeń z III kwartału 2026 (ziarno stałe), raport na 2026-10-01."""
    rnd = random.Random(2210)
    start, report = dt.date(2026, 7, 1), dt.date(2026, 10, 1)
    weights = [("P1", 8), ("P2", 27), ("P3", 85), ("P4", 60)]
    # mediana czasu naprawy jako ułamek SLA i rozrzut (rozkład log-normalny: długi ogon)
    shape = {"P1": (0.9, 0.7), "P2": (0.8, 0.8), "P3": (0.7, 0.9), "P4": (0.6, 0.9)}
    pool = [p for p, n in weights for _ in range(n)]
    rnd.shuffle(pool)
    tickets = []
    for i, p in enumerate(pool):
        opened = start + dt.timedelta(days=rnd.randrange(0, 92))
        med, sig = shape[p]
        days = max(0.2, rnd.lognormvariate(0, sig) * med * SLA[p])
        closed = opened + dt.timedelta(days=round(days))
        exc = p in ("P2", "P3") and rnd.random() < 0.05
        tickets.append({"id": f"VULN-{1001 + i}", "p": p, "otwarte": opened, "dni": round(days, 1),
                        "zamkniete": closed if closed <= report and not exc else None, "wyjatek": exc})
    rows, all_closed = [], []
    for p in SLA:
        t = [x for x in tickets if x["p"] == p]
        closed = [x for x in t if x["zamkniete"]]
        d = sorted(x["dni"] for x in closed)
        all_closed += d
        open_ = [x for x in t if not x["zamkniete"]]
        age = lambda x: (report - x["otwarte"]).days
        overdue = [x for x in open_ if age(x) > SLA[p] and not x["wyjatek"]]
        in_sla = sum(1 for x in closed if x["dni"] <= SLA[p])
        due = len(closed) + len(overdue)  # zamknięte + otwarte już po terminie (bez wyjątków)
        rows.append({
            "p": p, "sla": SLA[p], "liczba": len(t), "zamkniete": len(closed), "otwarte": len(open_),
            "przeterminowane": len(overdue), "wyjatki": sum(1 for x in t if x["wyjatek"]),
            "mttr": round(statistics.mean(d), 1), "mediana": round(statistics.median(d), 1),
            "p90": round(d[int(0.9 * (len(d) - 1))], 1), "max": round(d[-1], 1),
            "w_sla_proc": round(100 * in_sla / due, 1) if due else None,
            "w_sla_zamkniete_proc": round(100 * in_sla / len(closed), 1),
        })
    return {"zgloszen": len(tickets), "raport": report.isoformat(), "wiersze": rows,
            "mttr_ogolny": round(statistics.mean(all_closed), 1), "mediana_ogolna": round(statistics.median(all_closed), 1),
            "najstarsze_otwarte": sorted(({"id": x["id"], "p": x["p"], "wiek": (report - x["otwarte"]).days, "wyjatek": x["wyjatek"]}
                                          for x in tickets if not x["zamkniete"]), key=lambda x: (x["p"], -x["wiek"]))[:6]}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = {"debian": part_debian(), "java": part_java(), "metryki": part_metrics()}
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
