"""Lab 20/10 Boss: „red bot” i sześć klas zagrożeń w izolowanym moście — skutek bez ochrony i z ochroną oraz detekcja.

Korzysta z plików labów 20/04 (authns.py) i 20/05 (load.py, backend.py).
Uruchom: python -I ns20_10_boss_lab.py [--json] [--raw] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns20_10_boss_lab").replace("\\", "/")
IMG = "alpine:3"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nsh /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", "-v", f"{LAB}:/lab:ro", "-v", f"{LAB[:-11]}05_ddos_lab:/lab5:ro", "-v", f"{LAB[:-11]}04_dns_lab:/lab4:ro", IMG, "sh", "-s"],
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
    assert not any(kv["DET_BASE"].values()), kv["DET_BASE"]
    assert all(kv["DET_OPEN"].values()), kv["DET_OPEN"]
    o, d = kv["ATT_OPEN"], kv["ATT_DEF"]
    for x in (o, d):
        x["l7"] = 20 - x["web"]["ok"]
    assert [d[k] for k in ("arp", "tunnel", "bypass", "scan", "tls", "l7")] == [0] * 6, d
    assert all(o[k] for k in ("arp", "tunnel", "bypass", "scan", "tls", "l7")), o
    print(json.dumps(kv, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
