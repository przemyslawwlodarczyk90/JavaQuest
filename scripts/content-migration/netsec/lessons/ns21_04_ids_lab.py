"""Lab 21/04: Suricata jako IDS i IPS inline oraz Zeek na tym samym ruchu.

Trzy reguły na pięciu żądaniach (jawne i zakodowane przejście katalogów, to samo w TLS, artykuł, zwykła strona).
Uruchom: python -I ns21_04_ids_lab.py [--json] [--raw] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns21_04_ids_lab").replace("\\", "/")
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
    # kontrole są w generatorze lekcji; tu: Zeek na nagranym pcap
    pcap = base64.b64decode(kv.pop("PCAP"))
    z = "zeek/zeek:7.0"
    cmd = "cat > /p.pcap; cd /tmp; zeek -C -r /p.pcap LogAscii::use_json=T >/dev/null 2>&1; for f in conn http ssl; do echo \"== $f\"; cat $f.log; done"
    had_z = subprocess.run(["docker", "images", "-q", z], capture_output=True, text=True).stdout.strip() != ""
    zr = subprocess.run(["docker", "run", "--rm", "-i", z, "sh", "-c", cmd], input=pcap, capture_output=True, timeout=600)
    if not had_z and "--keep-image" not in sys.argv:
        subprocess.run(["docker", "rmi", z], capture_output=True)
    kv["ZEEK"], cur = {}, None
    for line in zr.stdout.decode().splitlines():
        if line.startswith("== "):
            cur = kv["ZEEK"].setdefault(line[3:], [])
        else:
            cur.append(json.loads(line))
    assert kv["ZEEK"]["http"], zr.stderr.decode()
    print(json.dumps(kv, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
