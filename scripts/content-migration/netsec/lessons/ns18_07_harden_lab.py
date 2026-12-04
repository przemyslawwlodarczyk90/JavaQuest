"""Lab 18/07: utwardzanie Active Directory — model warstwowy, Protected Users, konta poufne, LAPS.

Kontener debian:12 (--privileged): build_domain.sh (18/05) stawia domenę, run.sh pokazuje stan kont Tier 0 przed i po
utwardzeniu (dodanie do Protected Users + flaga NOT_DELEGATED + MAQ=0), testuje logowanie NTLM i Kerberos tych kont
(NTLM blokowany po utwardzeniu, Kerberos działa) i symuluje LAPS (promień rażenia współdzielonego lokalnego
administratora). detect/harden robią czysty odczyt i modyfikacje przez SamDB. Lab sprząta kontener i obraz, jeśli go
pobrał. Uruchom: python -I ns18_07_harden_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
# Docker -v wymaga ścieżek z ukośnikami w przód (backslash bywa źle parsowany na Windows)
AD = os.path.join(HERE, "ns18_05_ad_lab").replace("\\", "/")
LAB = os.path.join(HERE, "ns18_07_harden_lab").replace("\\", "/")
IMG = "debian:12"
NAME = "ns18_07_harden"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    subprocess.run(["docker", "rm", "-f", NAME], capture_output=True)
    script = (b"set -e\n"
              b"sed 's/\\r$//' /lab/build_domain.sh > /tmp/bd.sh; bash /tmp/bd.sh >/dev/null 2>&1\n"
              b"sed 's/\\r$//' /lab7/run.sh > /tmp/run.sh; bash /tmp/run.sh\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--name", NAME, "--privileged", "--hostname", "dc01",
                            "-v", f"{AD}:/lab:ro", "-v", f"{LAB}:/lab7:ro", IMG, "bash", "-s"],
                           input=script, capture_output=True, timeout=1800)
    finally:
        subprocess.run(["docker", "rm", "-f", NAME], capture_output=True)
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = r.stdout.decode("utf-8", "replace").strip().splitlines()
    js = [l for l in out if l.startswith("{")]
    if not js:
        print("\n".join(out[-30:]), r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    res = json.loads(js[-1])
    b, a, laps = res["before"], res["after"], res["laps"]
    assert b["tier0_ntlm_status"] == "NT_STATUS_OK", b
    assert a["tier0_ntlm_status"] == "NT_STATUS_ACCOUNT_RESTRICTION", a
    assert a["tier0_kerberos"] == "OK", a
    assert not b["scan"]["compliant"] and a["scan"]["compliant"], res
    assert a["scan"]["maq"] == 0 and b["scan"]["maq"] > 0, res
    assert laps["before"]["blast_radius"] == laps["hosts"] and laps["after"]["blast_radius"] == 1, laps
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
