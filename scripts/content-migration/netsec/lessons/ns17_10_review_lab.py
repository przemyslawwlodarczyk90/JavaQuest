"""Lab 17/10: błędy kryptograficzne w kodzie Javy — wykorzystanie i wykrywanie.

1) AttackLab.java (JDK 22+, program wieloplikowy z CryptoBugs/CryptoFixed): ECB, stały IV, bit-flipping CBC,
   padding oracle, porównanie z AES-GCM.
2) Semgrep w Dockerze: własne reguły java-crypto.yml oraz rejestr p/java (wymaga internetu; przy braku sieci pomijany)
   na CryptoBugs.java (14 celowych błędów [B1]–[B14]) i CryptoFixed.java. Lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns17_10_review_lab.py [--json] [--keep-image]
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns17_10_review_lab")
IMG = "semgrep/semgrep:1.142.0"
JAVA = os.path.join(os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5"), "bin", "java")


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=LAB)
    return r.returncode, r.stdout, r.stderr


def bug_lines():
    """Mapa numer linii → [Bn]: znacznik z javadoca metody (lub z linii pola) obowiązuje do końca metody."""
    tags, cur = {}, None
    for i, line in enumerate(open(os.path.join(LAB, "CryptoBugs.java"), encoding="utf-8"), 1):
        m = re.findall(r"\[B(\d+)\]", line)
        if m:
            cur = "B" + m[0]
        tags[i] = cur
        if line.rstrip() == "    }" or (m and "static final" in line):
            cur = None
    return tags


# reguły, które wskazują błąd w miejscu użycia innej metody (klucz z pola użyty w wielu metodach)
RULE_BUG = {"crypto-hardcoded-key": "B1", "crypto-static-iv": "B2", "crypto-weak-cipher": "B14"}


def semgrep(config, files):
    code, out, err = sh(["docker", "run", "--rm", "-v", f"{LAB}:/src", "-w", "/src", IMG, "semgrep", "scan", "--metrics=off",
                         "--config", config, "--json"] + files)
    try:
        d = json.loads(out)
    except json.JSONDecodeError:
        return {"ok": False, "error": (err.strip().splitlines() or ["brak wyniku"])[-1][:200]}
    ran = re.search(r"Ran (\d+) rules", err)
    return {"ok": True, "rules": int(ran.group(1)) if ran else None,
            "results": [{"file": r["path"], "line": r["start"]["line"], "rule": r["check_id"].split(".")[-1],
                         "severity": r["extra"]["severity"]} for r in d["results"]],
            "errors": len(d["errors"])}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = sh(["docker", "images", "-q", IMG])[1].strip() != ""
    res = {}
    try:
        _, out, err = sh([JAVA, "-Dstdout.encoding=UTF-8", "AttackLab.java"])
        res["attack"] = dict(l.split("\t", 1) for l in out.splitlines() if "\t" in l)
        if not had:
            sh(["docker", "pull", "-q", IMG])
        files = ["CryptoBugs.java", "CryptoFixed.java", "AttackLab.java"]
        res["custom"] = semgrep("java-crypto.yml", files)
        res["registry"] = semgrep("p/java", files[:2])
        res["semgrep_version"] = sh(["docker", "run", "--rm", IMG, "semgrep", "--version"])[1].strip()
    finally:
        if not had and "--keep-image" not in sys.argv:
            sh(["docker", "rmi", IMG])
    tags = bug_lines()
    for key in ("custom", "registry"):
        if res[key].get("ok"):
            for r in res[key]["results"]:
                r["bug"] = (RULE_BUG.get(r["rule"]) or tags.get(r["line"])) if r["file"] == "CryptoBugs.java" else None
            res[key]["bugs_found"] = sorted({r["bug"] for r in res[key]["results"] if r["bug"]}, key=lambda x: int(x[1:]))
            res[key]["fixed_findings"] = [r for r in res[key]["results"] if r["file"] != "CryptoBugs.java"]
    a = res["attack"]
    assert a["ecb_same"] == "true" and a["flip_result"].startswith("role=root") and a["po_plain"].startswith("user=anowak")
    assert a["fixed_flip"].startswith("odrzucone")
    assert len(res["custom"]["bugs_found"]) == 14 and not res["custom"]["fixed_findings"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
