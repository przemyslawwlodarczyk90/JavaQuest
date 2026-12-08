"""Lab 20/09: ruch boczny na drucie — Zeek nad prawdziwym SMB (Samba), SSH oraz początkiem RDP i WinRM.

Trzy nagrania: ruch legalny, ruch legalny z bocznym, to samo po mikrosegmentacji zaporą hosta. Reguły na logach Zeeka.
Uruchom: python -I ns20_09_lateral_lab.py [--json] [--raw] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns20_09_lateral_lab").replace("\\", "/")
IMG = "zeek/zeek:7.0"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nbash /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", "-v", f"{LAB}:/lab:ro", IMG, "bash", "-s"],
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
    # kontrole: baza bez alarmów, atak wykryty wszystkimi regułami, po segmentacji brak udanego ruchu bocznego
    r = kv["ANALYZE"]["rules"]
    assert not any(r["BASE"].values()) and all(r["ATTACK"].values()) and not any(r["SEG"].values()), r
    assert kv["RUN_SEG"].count("ok") == kv["RUN_BASE"].count("ok") == 5, kv["RUN_SEG"]
    print(json.dumps(kv, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
