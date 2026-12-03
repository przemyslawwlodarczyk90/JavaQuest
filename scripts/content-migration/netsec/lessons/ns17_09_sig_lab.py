"""Lab 17/09: podpisy, integralność i podpisywanie kodu.

1) SigLab.java (JDK 25): Ed25519/ECDSA/RSA-PSS/ML-DSA, odtworzenie klucza ECDSA z powtórzonego nonce, plastyczność,
   suma kontrolna vs podpis, jarsigner (podpis, weryfikacja, podmiana wpisu, dopisany wpis).
2) cosign w Dockerze (offline, klucz lokalny, bez logu przejrzystości): sign-blob podpisanego JAR-a, verify-blob,
   weryfikacja zmodyfikowanego pliku i weryfikacja cudzym kluczem. Lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns17_09_sig_lab.py [--json] [--keep-image]
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "gcr.io/projectsigstore/cosign:v2.4.1"
JAVA = os.path.join(os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5"), "bin", "java")


def sh(cmd, env=None):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    return r.returncode, (r.stdout + r.stderr).strip()


def cosign(work, *args):
    code, out = sh(["docker", "run", "--rm", "-e", "COSIGN_PASSWORD=Lab17-Cosign", "-v", f"{work}:/w", "-w", "/w", IMG] + list(args))
    lines = [l for l in out.splitlines() if l.strip() and "WARNING" not in l and "Note that" not in l]
    return f"exit={code}\n" + "\n".join(lines[-3:])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    work = tempfile.mkdtemp(prefix="ns17sig")
    had = sh(["docker", "images", "-q", IMG])[1] != ""
    res = {}
    try:
        if not had:
            sh(["docker", "pull", "-q", IMG])
        _, out = sh([JAVA, "-Dstdout.encoding=UTF-8", os.path.join(HERE, "ns17_09_sig_lab", "SigLab.java"), work])
        java = {}
        for line in out.splitlines():
            if "\t" in line:
                k, v = line.split("\t", 1)
                java[k] = v.replace("\\n", "\n")
        res["java"] = java
        res["java_version"] = sh([JAVA, "-version"])[1].splitlines()[0]
        res["gen"] = cosign(work, "generate-key-pair")
        os.makedirs(os.path.join(work, "other"), exist_ok=True)
        res["gen_other"] = sh(["docker", "run", "--rm", "-e", "COSIGN_PASSWORD=x", "-v", f"{work}/other:/w", "-w", "/w", IMG, "generate-key-pair"])[0]
        res["sign"] = cosign(work, "sign-blob", "--yes", "--key", "cosign.key", "--tlog-upload=false", "--output-signature", "app.jar.sig", "app.jar")
        res["sig_b64_len"] = len(open(os.path.join(work, "app.jar.sig"), encoding="ascii").read().strip())
        res["verify"] = cosign(work, "verify-blob", "--key", "cosign.pub", "--signature", "app.jar.sig", "--insecure-ignore-tlog=true", "app.jar")
        res["verify_tampered"] = cosign(work, "verify-blob", "--key", "cosign.pub", "--signature", "app.jar.sig", "--insecure-ignore-tlog=true", "tampered.jar")
        res["verify_wrong_key"] = cosign(work, "verify-blob", "--key", "other/cosign.pub", "--signature", "app.jar.sig", "--insecure-ignore-tlog=true", "app.jar")
        res["verify_default"] = cosign(work, "verify-blob", "--key", "cosign.pub", "--signature", "app.jar.sig", "app.jar")
        res["pub"] = open(os.path.join(work, "cosign.pub"), encoding="ascii").read().strip().splitlines()[0]
        res["cosign_version"] = [l for l in sh(["docker", "run", "--rm", IMG, "version"])[1].splitlines() if l.startswith("GitVersion")][0].split()[-1]
    finally:
        if not had and "--keep-image" not in sys.argv:
            sh(["docker", "rmi", IMG])
        shutil.rmtree(work, ignore_errors=True)
    j = res["java"]
    assert j["d_recovered"] == "true" and j["forged_verifies"] == "true" and j["signed_sums_swap_passes"] == "false"
    assert res["verify"].startswith("exit=0") and not res["verify_tampered"].startswith("exit=0") and not res["verify_wrong_key"].startswith("exit=0")
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
