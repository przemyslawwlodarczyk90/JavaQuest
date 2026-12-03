"""Boss Lab 17/12: audyt kryptograficzny usługi „MedPortal” (fikcyjnej przychodni) — JDK 25, bez Dockera.

Uruchamia ns17_12_boss_lab/BossLab.java w katalogu tymczasowym: cztery ustalenia (F1 słaby sekret JWT HS256, F2 hasła
SHA-256 bez soli, F3 AES-CTR ze stałym nonce, F4 TrustManager „ufaj wszystkim”), każde atakowane na wersji podatnej
i poprawionej. Wynik: JSON z czasami, liczbami i dowodami do raportu z audytu.
Uruchom: python -I ns17_12_boss_lab.py [--json]
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
JAVA = os.path.join(os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5"), "bin", "java")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    work = tempfile.mkdtemp(prefix="ns17boss")
    try:
        r = subprocess.run([JAVA, "-Dstdout.encoding=UTF-8", os.path.join(HERE, "ns17_12_boss_lab", "BossLab.java"), work],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=900)
    finally:
        shutil.rmtree(work, ignore_errors=True)
    res = dict(l.split("\t", 1) for l in r.stdout.splitlines() if "\t" in l)
    assert res["f1_forged_accepted"] == "true" and res["f1_fixed_cracked"] == "false"
    assert res["f3_pesel_valid"].startswith(res["f3_pesel_valid"].split("/")[1]) and res["f3_fixed_pesel_valid"].startswith("0/")
    assert res["f4_vuln"].startswith("połączono") and res["f4_fixed"].startswith("odrzucono") and res["f4_fixed_legit"] == "połączono"
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for k, v in res.items():
        print(f"{k:32} {v}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
