"""Lab 23/04: XSS i CSP — serwer XssLab.java (JDK) i prawdziwa przeglądarka (Chrome headless z tymczasowym profilem).

Dla każdego etapu (A bez CSP, B CSP report-only, D CSP z nonce + Trusted Types report-only, E kodowanie wyjścia)
przeglądarka otwiera trzy adresy: zwykły (bez ładunku), z odbitym XSS w parametrze q i z DOM XSS w #fragmencie;
opinia z zapisanym XSS jest na stronie zawsze. Serwer rejestruje wykonane skrypty (/hit) i raporty CSP (/csp).
Uruchom: python -I ns23_04_xss_lab.py [--json]   (Windows: Chrome w Program Files; tylko 127.0.0.1)
"""
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
JAVA = os.path.join(os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5", "bin", "java")
CHROME = next(p for p in [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                          r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"] if os.path.exists(p))
REFL = "<script>fetch('/hit?c=odbity&s='+document.body.dataset.s)</script>"
DOM = "<img src=x onerror=\"fetch('/hit?c=dom&s='+document.body.dataset.s)\">"


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def visit(url, profile):
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
                    f"--user-data-dir={profile}", "--virtual-time-budget=4000", "--dump-dom", url],
                   capture_output=True, timeout=60)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    port = free_port()
    srv = subprocess.Popen([JAVA, "-Dstdout.encoding=UTF-8", os.path.join(HERE, "ns23_04_xss_lab", "XssLab.java"), str(port)],
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    assert srv.stdout.readline().strip() == b"ready"
    profile = tempfile.mkdtemp(prefix="ns2304-chrome-")
    base = f"http://127.0.0.1:{port}/opinie"
    try:
        for s in "ABDE":
            visit(f"{base}?s={s}&q=kubek", profile)
            visit(f"{base}?s={s}&q=" + urllib.parse.quote(REFL), profile)
            visit(f"{base}?s={s}&q=kubek#" + urllib.parse.quote(DOM), profile)
        time.sleep(2)
        res = json.loads(urllib.request.urlopen(f"http://127.0.0.1:{port}/results", timeout=10).read().decode("utf-8"))
    finally:
        try:
            urllib.request.urlopen(f"http://127.0.0.1:{port}/quit", timeout=5)
        except Exception:  # noqa: BLE001 — serwer kończy się w trakcie odpowiedzi
            pass
        srv.wait(timeout=30)
        shutil.rmtree(profile, ignore_errors=True)
    stages = {}
    for s in "ABDE":
        h = [dict(urllib.parse.parse_qsl(x)) for x in res["hits"]]
        h = [x["c"] for x in h if x.get("s") == s]
        stages[s] = {"wykonane": sorted(set(h)), "liczby": {c: h.count(c) for c in sorted(set(h))}}
    reps = []
    for r in res["reports"]:
        c = r.get("csp-report", r)
        doc = c.get("document-uri", "")
        st = urllib.parse.parse_qs(urllib.parse.urlparse(doc).query).get("s", ["?"])[0]
        reps.append({"etap": st, "dyrektywa": c.get("effective-directive") or c.get("violated-directive", ""),
                     "zablokowane": c.get("blocked-uri", ""), "tryb": c.get("disposition", ""),
                     "probka": c.get("script-sample", "")[:60], "linia": c.get("line-number", 0)})
    groups = {}
    for r in reps:
        k = (r["etap"], r["tryb"], r["dyrektywa"], r["zablokowane"])
        g = groups.setdefault(k, {"etap": r["etap"], "tryb": r["tryb"], "dyrektywa": r["dyrektywa"], "zablokowane": r["zablokowane"], "liczba": 0, "probki": []})
        g["liczba"] += 1
        if r["probka"] and r["probka"] not in g["probki"]:
            g["probki"].append(r["probka"])
    out = {"przegladarka": os.path.basename(CHROME), "etapy": stages, "raporty": len(reps),
           "raporty_wg_etapu": {s: sum(1 for r in reps if r["etap"] == s) for s in "ABDE"},
           "grupy": sorted(groups.values(), key=lambda g: (g["etap"], g["tryb"], g["dyrektywa"]))}
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
