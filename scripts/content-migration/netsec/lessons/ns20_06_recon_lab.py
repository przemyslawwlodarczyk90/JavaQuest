"""Lab 20/06: inwentaryzacja własnych usług (nmap na własnym labie) i trzy sposoby wykrywania skanowania.

Jeden kontener alpine, trzy przestrzenie nazw bez wyjścia na zewnątrz. Scenariusze (zwykłe obciążenie, szybki skan,
wolny skan, skan za zaporą drop) są nagrywane do pcap i odtwarzane przez Suricatę z trzema własnymi regułami, a detektor
przepływów liczy różne porty docelowe. Na końcu ekspozycja zostaje zmniejszona i zmierzona ponownie.
Uruchom: python -I ns20_06_recon_lab.py [--json] [--raw] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns20_06_recon_lab").replace("\\", "/")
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
    ports = lambda k: [int(x) for x in re.findall(r"(\d+)/open", kv[k])]
    kv["BEFORE"], kv["AFTER"] = ports("INV_BEFORE"), ports("INV_AFTER")
    assert kv["BEFORE"] == [22, 80, 443, 5005, 6379, 8081, 9090] and kv["AFTER"] == [22, 80, 443], kv
    scan = {n: any(p["scan"] for p in kv["SC_" + n]["pairs"]) for n in ("LOAD", "FAST", "SLOW", "DROP")}
    assert scan == {"LOAD": False, "FAST": True, "SLOW": True, "DROP": True}, scan
    assert kv["LEGAL"] == "ok"
    print(json.dumps(kv, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
