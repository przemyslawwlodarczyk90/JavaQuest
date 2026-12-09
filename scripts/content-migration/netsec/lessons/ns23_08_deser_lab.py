"""Lab 23/08: uruchamia DeserLab.java (JDK 25 + Jackson 2.23) w katalogu tymczasowym i drukuje wynik JSON.
Biblioteki (libs/ nie jest w repozytorium) pobierane z Maven Central i sprawdzane SHA-256.
Uruchom: python -I ns23_08_deser_lab.py [--json]   (ok. 15 s, katalog roboczy usuwany po zakończeniu)
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns23_08_deser_lab")
JAVA = os.path.join(os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5", "bin", "java")
BASE = "https://repo1.maven.org/maven2/com/fasterxml/jackson/core/"
JARS = {
    "jackson-databind-2.23.0.jar": ("jackson-databind/2.23.0/", "abd1edd2736c764da03fe6cb7a9de70d48dd0a198aed131604c564bff62f9cc1"),
    "jackson-core-2.23.0.jar": ("jackson-core/2.23.0/", "449798beb4c4ec26de9cc25b39ca2198036883fb905ca968cbef7136d19a25d9"),
    "jackson-annotations-2.23.jar": ("jackson-annotations/2.23/", "e5b60c3088e0887b290ff9226394354589a1dad583743944b7f5538661056b4c"),
}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    libs = os.path.join(LAB, "libs")
    os.makedirs(libs, exist_ok=True)
    for n, (sub, sha) in JARS.items():
        p = os.path.join(libs, n)
        if not os.path.exists(p):
            req = urllib.request.Request(BASE + sub + n, headers={"User-Agent": "lab-client"})
            with urllib.request.urlopen(req, timeout=60) as r, open(p, "wb") as o:
                o.write(r.read())
        if hashlib.sha256(open(p, "rb").read()).hexdigest() != sha:
            os.remove(p)
            raise SystemExit("zła suma " + n)
    work = tempfile.mkdtemp(prefix="ns2308-")
    try:
        r = subprocess.run([JAVA, "-Dstdout.encoding=UTF-8", "-cp", os.path.join(libs, "*"), os.path.join(LAB, "DeserLab.java"), work],
                           capture_output=True, timeout=600)
        rows = json.loads(r.stdout.decode("utf-8").strip().splitlines()[-1])
    finally:
        shutil.rmtree(work, ignore_errors=True)
    print(json.dumps(rows, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
