"""Lab 23/15: pipeline bezpieczeństwa (SAST, SCA, sekrety, DAST) uruchomiony lokalnie na przykładowej aplikacji
Spring Boot — w wersji „przed” i „po poprawkach” — oraz bramka jakości z wyjątkami z datą ważności.

Etapy jak w ns23_15_ci_lab/security.yml (GitHub Actions), ale lokalnie:
  1. build + SpotBugs/FindSecBugs (Maven, JDK hosta),
  2. Semgrep (własne reguły rules/java-sec.yml + p/java),
  3. Trivy na zbudowanym jarze (zależności w BOOT-INF/lib),
  4. gitleaks: historia gita (git) i bieżące drzewo (dir),
  5. aplikacja w kontenerze na sieci --internal + ZAP baseline,
  6. bramka: polityka blokująca + rules/exceptions.json.
Sekrety w labie są fikcyjne i losowane przy każdym uruchomieniu (nie leżą w repozytorium).
Uruchom: python -I ns23_15_ci_lab.py [--json] [--keep-image]   (pierwszy raz ok. 10 min; obrazy usuwane po labie)
"""
import datetime
import json
import os
import random
import re
import shutil
import string
import subprocess
import sys
import tempfile
import time
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns23_15_ci_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
SEMGREP, TRIVY, GITLEAKS = "semgrep/semgrep:1.142.0", "aquasec/trivy:latest", "zricethezav/gitleaks:latest"
ZAP, JRE, CURL = "ghcr.io/zaproxy/zaproxy:stable", "eclipse-temurin:25-jre-alpine", "curlimages/curl:8.17.0"
NET = "ns2315net"
TODAY = datetime.date.fromisoformat(os.environ.get("LAB_DATE", "2026-12-10"))


def sh(cmd, inp=None, t=1800, cwd=None, env=None):
    r = subprocess.run(cmd, capture_output=True, input=inp, timeout=t, cwd=cwd, env=env)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def dk(*a, t=1800):
    return sh(["docker", *a], t=t)


def fwd(p):
    return p.replace("\\", "/")


def fake_secrets(seed):
    """Fikcyjne sekrety w formatach rozpoznawanych przez skanery (składane w czasie działania)."""
    r = random.Random(seed)
    pick = lambda alphabet, n: "".join(r.choice(alphabet) for _ in range(n))
    up, an = string.ascii_uppercase + "234567", string.ascii_letters + string.digits
    return {
        "aws.access-key-id": "AK" + "IA" + pick(up, 16),
        "aws.secret-access-key": pick(an + "/+", 40),
        "github.token": "gh" + "p_" + pick(an, 36),
        "slack.webhook": "https://hooks." + "slack.com/services/T" + pick(string.ascii_uppercase + string.digits, 10)
                         + "/B" + pick(string.ascii_uppercase + string.digits, 10) + "/" + pick(an, 24),
    }


def git(repo, *a):
    code, o, e = sh(["git", "-c", "user.name=Lab", "-c", "user.email=lab@example.invalid", "-c", "commit.gpgsign=false",
                     "-c", "core.autocrlf=false", *a], cwd=repo)
    if code:
        raise RuntimeError(f"git {a}: {e}")
    return o


def prepare(variant, base):
    """Kopia aplikacji do katalogu tymczasowego + repozytorium gita z historią."""
    src = os.path.join(base, variant)
    shutil.copytree(os.path.join(LAB, "app"), src, ignore=shutil.ignore_patterns("target"))
    res = os.path.join(src, "src", "main", "resources")
    if os.path.exists(os.path.join(res, "application-dev.properties")):
        os.remove(os.path.join(res, "application-dev.properties"))
    git(src, "init", "-q", "-b", "main")
    if variant == "przed":
        git(src, "add", "-A")
        git(src, "commit", "-q", "-m", "Aplikacja sklepu")
        with open(os.path.join(res, "application-dev.properties"), "w", encoding="utf-8", newline="\n") as f:
            f.write("# konfiguracja deweloperska przypadkiem w repozytorium\n")
            f.write("".join(f"{k}={v}\n" for k, v in fake_secrets(2315).items()))
        git(src, "add", "-A")
        git(src, "commit", "-q", "-m", "Konfiguracja dev")
        os.remove(os.path.join(res, "application-dev.properties"))
        git(src, "add", "-A")
        git(src, "commit", "-q", "-m", "Usuń sekrety z repozytorium")   # zniknęły z drzewa, nie z historii
    else:
        fx = os.path.join(LAB, "fixed")
        shutil.copy(os.path.join(fx, "OrderDao.java"), os.path.join(src, "src", "main", "java", "lab"))
        shutil.copy(os.path.join(fx, "MisconfApp.java"), os.path.join(src, "src", "main", "java", "lab"))
        shutil.copy(os.path.join(fx, "application.properties"), res)
        pom = os.path.join(src, "pom.xml")
        s = open(pom, encoding="utf-8").read()
        s = s.replace("<version>3.4.4</version>", "<version>4.0.9</version>")   # aktualna linia Boot (Tomcat 11.0.27, Spring 7.0.10)
        s = s.replace("<version>1.9</version>", "<version>1.15.0</version>").replace("celowo stara wersja: CVE-2022-42889 (Text4Shell, KEV)", "wersja z poprawką")
        open(pom, "w", encoding="utf-8", newline="\n").write(s)
        git(src, "add", "-A")
        git(src, "commit", "-q", "-m", "Aplikacja sklepu (po poprawkach)")
    return src


def build_spotbugs(src):
    env = {**os.environ, "JAVA_HOME": JAVA_HOME}
    t0 = time.time()
    code, o, e = sh([os.path.join(ROOT, "mvnw.cmd"), "-q", "-B", "-f", os.path.join(src, "pom.xml"), "-DskipTests",
                     "package", "spotbugs:spotbugs"], env=env, t=1800, cwd=ROOT)
    if code:
        raise RuntimeError("Maven: " + (o + e)[-3000:])
    root = ET.parse(os.path.join(src, "target", "spotbugsXml.xml")).getroot()
    bugs = []
    for b in root.iter("BugInstance"):
        line = b.find("SourceLine")
        bugs.append({"id": b.get("type"), "priorytet": int(b.get("priority")), "ranga": int(b.get("rank")),
                     "plik": line.get("sourcepath") if line is not None else "", "linia": int(line.get("start") or 0) if line is not None else 0})
    jar = [f for f in os.listdir(os.path.join(src, "target")) if f.endswith(".jar")][0]
    return bugs, os.path.join(src, "target", jar), round(time.time() - t0)


def semgrep(src):
    out = {}
    for name, cfg in (("wlasne", "/rules/java-sec.yml"), ("p/java", "p/java")):
        code, o, e = dk("run", "--rm", "-v", f"{fwd(src)}:/src", "-v", f"{fwd(os.path.join(LAB, 'rules'))}:/rules:ro", "-w", "/src",
                        SEMGREP, "semgrep", "scan", "--metrics=off", "--config", cfg, "--json", "--quiet", "src/main")
        d = json.loads(o)
        out[name] = [{"id": r["check_id"].split(".")[-1], "poziom": r["extra"]["severity"], "plik": r["path"].split("/")[-1],
                      "linia": r["start"]["line"], "cwe": ",".join(r["extra"].get("metadata", {}).get("cwe", [])) if isinstance(r["extra"].get("metadata", {}).get("cwe"), list) else r["extra"].get("metadata", {}).get("cwe", "")}
                     for r in d["results"]]
    return out


def trivy(jar):
    d = os.path.dirname(jar)
    code, o, e = dk("run", "--rm", "-v", f"{fwd(d)}:/scan:ro", "-v", "ns2315trivy:/root/.cache", TRIVY, "rootfs", "-q",
                    "--scanners", "vuln", "--format", "json", f"/scan/{os.path.basename(jar)}")
    if code:
        raise RuntimeError("trivy: " + e[-2000:])
    res = []
    for r in json.loads(o).get("Results") or []:
        for v in r.get("Vulnerabilities") or []:
            res.append({"id": v["VulnerabilityID"], "pakiet": v["PkgName"], "wersja": v["InstalledVersion"], "poprawka": v.get("FixedVersion", ""),
                        "poziom": v["Severity"], "tytul": (v.get("Title") or "")[:90]})
    return res


def gitleaks(src):
    out = {}
    for mode in ("git", "dir"):
        code, o, e = dk("run", "--rm", "-v", f"{fwd(src)}:/repo", "--entrypoint", "sh", GITLEAKS, "-c",
                        f"git config --global --add safe.directory /repo; gitleaks {mode} /repo --no-banner --redact "
                        f"--report-format json --report-path /tmp/r.json >/dev/null 2>&1; cat /tmp/r.json")
        d = json.loads(o or "[]")
        out[mode] = [{"id": x["RuleID"], "plik": x["File"].split("/")[-1], "commit": (x.get("Commit") or "")[:8],
                      "linia": x["StartLine"]} for x in d]
    return out


def zap(jar, variant):
    name = f"ns2315-{variant}"
    wrk = tempfile.mkdtemp(prefix="zap", dir=os.path.dirname(os.path.dirname(jar)))
    os.chmod(wrk, 0o777)
    dk("run", "-d", "--name", name, "--network", NET, "-v", f"{fwd(jar)}:/app.jar:ro", JRE, "java", "-jar", "/app.jar")
    for _ in range(120):
        if "kubek" in dk("run", "--rm", "--network", NET, CURL, "-s", "-m", "2", f"http://{name}:8080/api/products")[1]:
            break
        time.sleep(1)
    else:
        raise RuntimeError(dk("logs", name)[1][-3000:])
    fun = {}
    for path, key in (("/api/products", "produkty"), ("/api/token", "token"), ("/api/greeting?name=Ala", "powitanie"),
                      ("/api/orders/search?email=a@b.pl", "wyszukiwanie"), ("/actuator/env", "actuator_env"), ("/h2-console/", "h2")):
        o = dk("run", "--rm", "--network", NET, CURL, "-s", "-m", "10", "-o", "/dev/null", "-w", "%{http_code}", f"http://{name}:8080{path}")[1]
        fun[key] = o.strip()
    code, o, e = dk("run", "--rm", "--network", NET, "-v", f"{fwd(wrk)}:/zap/wrk", ZAP, "zap-baseline.py", "-t",
                    f"http://{name}:8080/api/products", "-I", "-m", "1", "-J", "zap.json", t=1200)
    dk("rm", "-f", name)
    rep = json.load(open(os.path.join(wrk, "zap.json"), encoding="utf-8"))
    alerts = []
    for s in rep.get("site", []):
        for a in s.get("alerts", []):
            alerts.append({"id": a["pluginid"], "nazwa": a["name"], "ryzyko": int(a["riskcode"]), "instancje": int(a.get("count", 0))})
    return {"alerty": alerts, "funkcje": fun, "pass": int((re.findall(r"PASS: (\d+)", o) or ["-1"])[-1])}


POLICY = "blokuje: SpotBugs priorytet 1–2 (bez SPRING_ENDPOINT), Semgrep ERROR, Trivy HIGH/CRITICAL z poprawką, każdy sekret (git i dir), ZAP ryzyko ≥ 2 (Medium/High)"


def gate(r, exceptions):
    """Zwraca listę ustaleń blokujących (po zastosowaniu ważnych wyjątków) oraz użyte i przeterminowane wyjątki."""
    block = []
    block += [("spotbugs", b["id"], f'{b["plik"]}:{b["linia"]}') for b in r["spotbugs"] if b["priorytet"] <= 2 and b["id"] != "SPRING_ENDPOINT"]
    block += [("semgrep", s["id"], f'{s["plik"]}:{s["linia"]}') for k in r["semgrep"] for s in r["semgrep"][k] if s["poziom"] == "ERROR"]
    block += [("trivy", v["id"], f'{v["pakiet"]} {v["wersja"]}') for v in r["trivy"] if v["poziom"] in ("HIGH", "CRITICAL") and v["poprawka"]]
    block += [("gitleaks", g["id"], f'{m}:{g["plik"]}') for m in r["gitleaks"] for g in r["gitleaks"][m]]
    block += [("zap", a["id"], a["nazwa"]) for a in r["zap"]["alerty"] if a["ryzyko"] >= 2]
    used, expired, left = [], [], []
    for f in block:
        ex = [x for x in exceptions if x["narzedzie"] == f[0] and x["id"] == f[1]]
        valid = [x for x in ex if datetime.date.fromisoformat(x["wygasa"]) >= TODAY]
        if valid:
            used.append({**valid[0], "ustalenie": f[2]})
        else:
            if ex:
                expired.append({**ex[0], "ustalenie": f[2]})
            left.append({"narzedzie": f[0], "id": f[1], "gdzie": f[2]})
    return left, used, expired


def main():
    keep = "--keep-image" in sys.argv
    had = set(dk("images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    exceptions = json.load(open(os.path.join(LAB, "rules", "exceptions.json"), encoding="utf-8"))
    base = tempfile.mkdtemp(prefix="ns2315_", dir=os.environ.get("LAB_TMP") or os.makedirs(os.path.join(HERE, "target", "tmp"), exist_ok=True) or os.path.join(HERE, "target", "tmp"))
    out = {"data": TODAY.isoformat(), "polityka": POLICY, "wyjatki": exceptions}
    dk("network", "rm", NET)
    dk("network", "create", "--internal", NET)
    try:
        for variant in ("przed", "po"):
            src = prepare(variant, base)
            r = {"historia": git(src, "log", "--format=%s").strip().splitlines()}
            r["spotbugs"], jar, r["build_s"] = build_spotbugs(src)
            r["semgrep"] = semgrep(src)
            r["trivy"] = trivy(jar)
            r["gitleaks"] = gitleaks(src)
            r["zap"] = zap(jar, variant)
            left, used, expired = gate(r, exceptions)
            r["bramka"] = {"wynik": "PASS" if not left else "FAIL", "blokujace": left, "uzyte_wyjatki": used, "przeterminowane": expired}
            out[variant] = r
        out["wersje"] = {
            "semgrep": dk("run", "--rm", SEMGREP, "semgrep", "--version")[1].strip(),
            "trivy": dk("run", "--rm", TRIVY, "--version")[1].split("\n")[0].strip(),
            "gitleaks": dk("run", "--rm", GITLEAKS, "version")[1].strip(),
        }
        code, o, e = dk("run", "--rm", "-v", f"{fwd(os.path.join(LAB, 'security.yml'))}:/w/security.yml:ro", "-w", "/w",
                        "rhysd/actionlint:latest", "-color=false", "security.yml")
        out["actionlint"] = {"kod": code, "wyjscie": o.strip()[:1500]}
    finally:
        for v in ("przed", "po"):
            dk("rm", "-f", f"ns2315-{v}")
        dk("network", "rm", NET)
        shutil.rmtree(base, onexc=lambda f, p, e: (os.chmod(p, 0o700), f(p)))   # obiekty gita są tylko do odczytu
        if not keep:
            dk("volume", "rm", "ns2315trivy")
            for img in (SEMGREP, TRIVY, GITLEAKS, ZAP, JRE, CURL, "rhysd/actionlint:latest"):
                if img not in had:
                    dk("rmi", "-f", img)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
