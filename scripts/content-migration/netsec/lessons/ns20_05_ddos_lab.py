"""Lab 20/05: odporność na wyczerpanie zasobów — SYN cookies, limit_req w Nginx, limit połączeń na adres w nftables.

Jeden kontener alpine z trzema przestrzeniami nazw bez wyjścia na zewnątrz. Dla każdego wąskiego gardła (kolejka
półotwartych połączeń, kosztowny endpoint, gniazda procesu Nginx) legalny klient jest mierzony bez ochrony i z ochroną.
Uruchom: python -I ns20_05_ddos_lab.py [--json] [--raw] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns20_05_ddos_lab").replace("\\", "/")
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
    if "NFT" not in kv or "--raw" in sys.argv:
        print(json.dumps(kv, indent=1), r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit("NFT" not in kv)
    # kontrole: bez ochrony usługa cierpi, z ochroną legalny klient ma komplet odpowiedzi
    for k in ("SYN_GOOD_0 SYN_GOOD_1", "APP_GOOD_OPEN APP_GOOD_LIMIT", "IDLE_GOOD_OPEN IDLE_GOOD_LIMIT"):
        bad, good = (kv[x] for x in k.split())
        assert bad["ok"] <= 10 and good["ok"] == 20, (k, bad, good)
    print(json.dumps(kv, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
