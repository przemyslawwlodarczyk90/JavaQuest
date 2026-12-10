"""Lab 24/05: co wykrywa które narzędzie — SAST (SpotBugs+FindSecBugs, Semgrep, CodeQL), DAST (ZAP full scan),
IAST i RASP (czujnik JDBC w aplikacji) na jednej aplikacji z 12 znanymi błędami V1–V12 i 5 pułapkami S1–S5.

Znaczniki [Vn]/[Sn] w ShopApp.java wskazują linię ujścia; znaleziska SAST przypisywane są do znacznika w promieniu 2 linii,
alerty ZAP i zapisy IAST — po ścieżce endpointu. Wynik: macierz wykryć, trafienia, fałszywe alarmy na pułapkach, pominięcia.
Pliki robocze (CodeQL, baza, raporty) w LAB_TMP/TEMP na D:; obrazy Dockera i sieć usuwane na końcu.
Uruchom (najpierw source env.sh): python -I ns24_05_tools_lab.py [--json] [--keep-image]
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns24_05_tools_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
ENV = {**os.environ, "JAVA_HOME": JAVA_HOME}
SRC = os.path.join(LAB, "src", "main", "java", "lab", "ShopApp.java")
CODEQL = "v2.27.6"
SEMGREP, ZAP, JRE, CURL = "semgrep/semgrep:1.142.0", "ghcr.io/zaproxy/zaproxy:stable", "eclipse-temurin:25-jre-alpine", "curlimages/curl:8.17.0"
NET = "ns2405net"
PATHS = {"/search": "V1", "/sorted": "V2", "/sorted-safe": "S1", "/hello": "V3", "/file": "V4", "/terms": "S2", "/ping": "V5",
         "/uptime": "S3", "/fetch": "V6", "/go": "V7", "/register": "V8", "/etag": "S4", "/token": "V9", "/recommend": "S5",
         "/import": "V10", "/orders": "V12"}
ZAP_EXPECT = {"V1": "SQL Injection", "V2": "SQL Injection", "V3": "Cross Site Scripting", "V4": "Path Traversal",
              "V5": "Command Injection", "V6": "Server Side Request Forgery", "V7": "Redirect", "V10": "XML External Entity"}
TRAFFIC = ["/", "/search?q=kubek", "/sorted?col=name", "/sorted-safe?col=price", "/hello?name=Ala", "/file?name=regulamin.txt",
           "/terms", "/ping?host=localhost", "/uptime", "/go?next=/konto", "/etag", "/token", "/recommend", "/orders?tenant=1"]


def sh(cmd, cwd=None, t=1800, env=None):
    r = subprocess.run(cmd, capture_output=True, timeout=t, cwd=cwd, env=env or ENV)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def dk(*a, t=1800):
    return sh(["docker", *a], t=t)


def fwd(p):
    return p.replace("\\", "/")


def markers():
    m = {}
    for i, line in enumerate(open(SRC, encoding="utf-8"), 1):
        for tag in re.findall(r"//\s*\[(V\d+|S\d+)\]", line):
            m.setdefault(tag, i)
    return m


def assign(findings, mk):
    """findings: [(rule, line)] → {marker: [rules]}, inne: [rules]"""
    hit, other = {}, []
    for rule, line in findings:
        near = [(abs(l - line), t) for t, l in mk.items() if abs(l - line) <= 2]
        if near:
            hit.setdefault(min(near)[1], set()).add(rule)
        else:
            other.append(rule)
    return {k: sorted(v) for k, v in hit.items()}, other, sorted(findings, key=lambda x: x[1])


def spotbugs(mk):
    root = ET.parse(os.path.join(LAB, "target", "spotbugsXml.xml")).getroot()
    f = []
    for b in root.iter("BugInstance"):
        if b.get("category") != "SECURITY" or b.get("type") == "SPRING_ENDPOINT":
            continue
        sl = b.find("SourceLine")
        if sl is not None and sl.get("sourcepath", "").endswith("ShopApp.java"):
            f.append((b.get("type"), int(sl.get("start") or 0)))
    return assign(f, mk)


def semgrep(mk, configs):
    args = []
    for c in configs:
        args += ["--config", c]
    code, o, e = dk("run", "--rm", "-v", f"{fwd(LAB)}:/src", "-w", "/src", SEMGREP, "semgrep", "scan", "--metrics=off", *args,
                    "--json", "--quiet", "src/main/java")
    d = json.loads(o)
    f = [(r["check_id"].split(".")[-1], r["start"]["line"]) for r in d["results"] if r["path"].endswith("ShopApp.java")]
    return assign(f, mk)


def codeql(mk, work):
    z = os.path.join(work, "codeql.zip")
    urllib.request.urlretrieve(f"https://github.com/github/codeql-cli-binaries/releases/download/{CODEQL}/codeql-win64.zip", z)
    with zipfile.ZipFile(z) as zz:
        zz.extractall(work)
    os.remove(z)
    cq = os.path.join(work, "codeql", "codeql.exe")
    caches = os.path.join(work, "codeql-caches")
    db = os.path.join(work, "db")
    t0 = time.time()
    code, o, e = sh([cq, "database", "create", db, "--language=java", "--build-mode=none", f"--source-root={os.path.join(LAB, 'src')}",
                     f"--common-caches={caches}", "--threads=2", "--ram=3072", "--overwrite"], t=1800)
    if code:
        raise RuntimeError("codeql create: " + (o + e)[-2000:])
    sarif = os.path.join(work, "codeql.sarif")
    code, o, e = sh([cq, "database", "analyze", db, "codeql/java-queries:codeql-suites/java-security-extended.qls", "--download",
                     f"--common-caches={caches}", "--format=sarif-latest", f"--output={sarif}", "--threads=2", "--ram=3072"], t=3600)
    if code:
        raise RuntimeError("codeql analyze: " + (o + e)[-2000:])
    s = json.load(open(sarif, encoding="utf-8"))
    f = []
    for r in s["runs"][0]["results"]:
        loc = r["locations"][0]["physicalLocation"]
        if loc["artifactLocation"]["uri"].endswith("ShopApp.java"):
            f.append((r["ruleId"].replace("java/", ""), loc["region"]["startLine"]))
    return assign(f, mk), round(time.time() - t0)


def start_app(name, rasp):
    jar = [x for x in os.listdir(os.path.join(LAB, "target")) if x.endswith(".jar")][0]
    dk("run", "-d", "--name", name, "--network", NET, "-v", f"{fwd(os.path.join(LAB, 'target', jar))}:/app.jar:ro", JRE,
       "java", "-jar", "/app.jar", f"--lab.rasp={'true' if rasp else 'false'}")
    for _ in range(120):
        if "kubek" in dk("run", "--rm", "--network", NET, CURL, "-s", "-m", "2", f"http://{name}:8080/search?q=kub")[1]:
            return
        time.sleep(1)
    raise RuntimeError(dk("logs", name)[1][-2000:])


def curl(name, path, *extra):
    return dk("run", "--rm", "--network", NET, CURL, "-s", "-m", "10", "-w", "\\n%{http_code}", *extra, f"http://{name}:8080{path}")[1]


def iast(name):
    out = dk("exec", name, "cat", "/tmp/iast.jsonl")[1]
    rows = [json.loads(x) for x in out.splitlines() if x.strip().startswith("{")]
    return [{"uri": r["uri"], "znacznik": PATHS.get(r["uri"], "?"), "param": r["param"], "strukturalne": r["structural"], "sql": r["sql"][:90]} for r in rows]


ATTACKS = {"V1": "/search?q=" + urllib.request.quote("x' UNION SELECT hash FROM users --"),
           "V2": "/sorted?col=" + urllib.request.quote("name,(SELECT CASE WHEN 1=1 THEN 1 ELSE 1/0 END)")}


def main():
    keep = "--keep-image" in sys.argv
    had = set(dk("images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2405_", dir=base)
    mk = markers()
    out = {"znaczniki": mk}
    dk("network", "rm", NET)
    dk("network", "create", "--internal", NET)
    try:
        code, o, e = sh([os.path.join(ROOT, "mvnw.cmd"), "-q", "-B", "-o", "-f", os.path.join(LAB, "pom.xml"), "package", "spotbugs:spotbugs"], cwd=ROOT)
        if code:
            raise RuntimeError("maven: " + (o + e)[-2000:])
        out["spotbugs"] = spotbugs(mk)
        out["semgrep_pjava"] = semgrep(mk, ["p/java"])
        out["semgrep_projekt"] = semgrep(mk, ["p/java", "/src/rules/projekt.yml"])
        out["codeql"], out["codeql_s"] = codeql(mk, work)
        # aplikacja bez RASP: ruch funkcjonalny (IAST), ataki, ZAP full scan
        start_app("ns2405-app", False)
        for p in TRAFFIC:
            curl("ns2405-app", p)
        curl("ns2405-app", "/register", "-X", "POST", "-d", "password=Lato2026")
        out["iast"] = iast("ns2405-app")
        out["ataki_bez_rasp"] = {k: curl("ns2405-app", v).splitlines() for k, v in ATTACKS.items()}
        wrk = os.path.join(work, "zap")
        os.makedirs(wrk)
        t0 = time.time()
        dk("run", "--rm", "--network", NET, "-v", f"{fwd(wrk)}:/zap/wrk", ZAP, "zap-full-scan.py", "-t", "http://ns2405-app:8080/",
           "-m", "1", "-T", "25", "-I", "-J", "zap.json", t=2400)
        out["zap_s"] = round(time.time() - t0)
        rep = json.load(open(os.path.join(wrk, "zap.json"), encoding="utf-8"))
        alerts = []
        for site in rep.get("site", []):
            for a in site.get("alerts", []):
                paths = sorted({re.sub(r"^https?://[^/]+", "", i["uri"]).split("?")[0] for i in a.get("instances", [])})
                alerts.append({"nazwa": a["name"], "ryzyko": int(a["riskcode"]), "id": a["pluginid"],
                               "znaczniki": sorted({PATHS[p] for p in paths if p in PATHS})})
        out["zap"] = alerts
        dk("rm", "-f", "ns2405-app")
        # RASP
        start_app("ns2405-rasp", True)
        out["rasp_normalnie"] = {p: curl("ns2405-rasp", p).splitlines()[-1] for p in ("/search?q=kubek", "/sorted?col=name", "/sorted-safe?col=price")}
        out["ataki_rasp"] = {k: curl("ns2405-rasp", v).splitlines() for k, v in ATTACKS.items()}
        out["rasp_log"] = iast("ns2405-rasp")
        dk("rm", "-f", "ns2405-rasp")
        out["wersje"] = {"codeql": CODEQL, "semgrep": dk("run", "--rm", SEMGREP, "semgrep", "--version")[1].strip()}
    finally:
        for n in ("ns2405-app", "ns2405-rasp"):
            dk("rm", "-f", n)
        dk("network", "rm", NET)
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
        shutil.rmtree(os.path.join(LAB, "target"), ignore_errors=True)
        if not keep:
            for img in (SEMGREP, ZAP, JRE, CURL):
                if img not in had:
                    dk("rmi", "-f", img)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
