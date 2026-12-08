"""Lab 21/13 Boss: przegląd architektury przychodni — 12 ryzyk i 5 potrzebnych funkcji sprawdzanych działaniem przed poprawkami i po nich.
Uruchom: python -I ns21_13_boss_lab.py [--json] [--raw] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns21_13_boss_lab").replace("\\", "/")
IMG = "alpine:3"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nsh /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", "-v", f"{LAB}:/lab:ro", IMG, "sh", "-s"],
                           input=script, capture_output=True, timeout=900)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    kv = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            v = base64.b64decode(v).decode("utf-8", "replace").strip()
            kv[k] = json.loads(v) if v.startswith("{") else v
    if "END" not in kv or "--raw" in sys.argv:
        print(json.dumps(kv, indent=1), r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit("END" not in kv)
    # kontrole
    b, g = kv["BAD"], kv["GOOD"]
    assert all(b["risk"].values()) and not any(g["risk"].values()), (b, g)
    assert all(b["func"].values()) and all(g["func"].values()), (b, g)
    print(json.dumps(kv, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
