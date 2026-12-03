"""Lab 17/07: HSM przez PKCS#11 (SoftHSM2) z Javy, Shamir 3 z 5, polityka rotacji — Docker debian:12.

Inicjalizuje token SoftHSM2 (SO PIN i PIN użytkownika), pokazuje obiekty pkcs11-tool, uruchamia HsmLab.java z dostawcą
SunPKCS11, po czym listuje obiekty tokenu (atrybuty sensitive/extractable). Lab usuwa obraz debian:12, jeśli go pobrał.
Uruchom: python -I ns17_07_kms_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "debian:12"
SCRIPT = r"""
set -e
export DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8 LC_ALL=C.UTF-8
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends softhsm2 opensc default-jdk-headless >/dev/null 2>&1
mkdir -p /lab && base64 -d > /lab/HsmLab.java <<'B64EOF'
@@SRC@@
B64EOF
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
LIB=$(find / -name libsofthsm2.so 2>/dev/null | head -n1)
softhsm2-util --init-token --free --label lab17 --so-pin 87654321 --pin 4711-Lab >/dev/null
out SLOTS "$(softhsm2-util --show-slots | grep -E 'Slot [0-9]+|Label|Initialized' | head -n 6)"
printf 'name = SoftHSM\nlibrary = %s\nslotListIndex = 0\n' "$LIB" > /lab/pkcs11.cfg
out JAVA "$(cd /lab && java -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 HsmLab.java /lab/pkcs11.cfg 4711-Lab 2>&1 | tail -n 1)"
out OBJECTS "$(pkcs11-tool --module "$LIB" --login --pin 4711-Lab --list-objects 2>&1 | grep -E 'Secret Key|label|Usage|Access' | head -n 12)"
out EXPORT "$(pkcs11-tool --module "$LIB" --login --pin 4711-Lab --read-object --type secrkey --label kek-pesel-v1 2>&1 | head -n 2)"
out VERSIONS "$(softhsm2-util --version); $(java -version 2>&1 | head -n1)"
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        src = base64.encodebytes(open(os.path.join(HERE, "ns17_07_kms_lab", "HsmLab.java"), "rb").read().replace(b"\r\n", b"\n")).decode()
        body = SCRIPT.replace("@@SRC@@", src.strip()).replace("\r\n", "\n").encode()
        had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
        try:
            r = subprocess.run(["docker", "run", "--rm", "-i", IMG, "bash", "-s"], input=body, capture_output=True, timeout=900)
        finally:
            if not had and "--keep-image" not in sys.argv:
                subprocess.run(["docker", "rmi", IMG], capture_output=True)
        S = {}
        for line in r.stdout.decode("utf-8", "replace").splitlines():
            if "\t" in line:
                k, v = line.split("\t", 1)
                S[k] = base64.b64decode(v).decode("utf-8", "replace")
        if "VERSIONS" not in S:
            raise RuntimeError(r.stdout.decode(errors="replace")[-2000:] + r.stderr.decode(errors="replace")[-2000:])
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    J = json.loads(S["JAVA"])
    res = dict(java=J, slots=S["SLOTS"].strip(), objects=S["OBJECTS"].strip(), export=S["EXPORT"].strip(), versions=S["VERSIONS"].strip())
    assert J["key_encoded"].startswith("null") and J["combine_123"] and J["combine_245"] and not J["combine_12"] and J["hsm_wrap_ok"]
    assert "CKR_PIN_INCORRECT" in J["bad_pin"] or "PIN" in J["bad_pin"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
