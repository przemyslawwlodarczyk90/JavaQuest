"""Lab 18/06: ataki na Kerberos i NTLM w domenie Samba AD i ich wykrywanie w logach kontrolera.

Kontener debian:12 (--privileged): build_domain.sh z 18/05 stawia domenę LAB18.LOCAL, potem run.sh włącza audyt
uwierzytelniania (auth_json_audit, kerberos) i politykę blokady, odgrywa fazy ruchu znakowane w logu KDC
(normalne logowania, password spray, brute force jednego konta, enumeracja i próba AS-REP roasting, Kerberoasting,
NTLM i pass-the-hash), symuluje łamanie offline, nakłada poprawki (AES-only dla kont z SPN, usunięcie braku preauth,
rotacja haseł) i powtarza Kerberoasting. detect.py liczy sygnatury obrońcy i zwraca JSON. Lab usuwa obraz, jeśli go
pobrał (sprząta też kontener). Uruchom: python -I ns18_06_kerb_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
AD = os.path.join(HERE, "ns18_05_ad_lab")
LAB = os.path.join(HERE, "ns18_06_kerb_lab")
IMG = "debian:12"
NAME = "ns18_06_kerb"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    subprocess.run(["docker", "rm", "-f", NAME], capture_output=True)
    script = (b"set -e\n"
              b"sed 's/\\r$//' /lab/build_domain.sh > /tmp/bd.sh; bash /tmp/bd.sh >/dev/null 2>&1\n"
              b"sed 's/\\r$//' /lab6/run.sh > /tmp/run.sh; bash /tmp/run.sh\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--name", NAME, "--privileged", "--hostname", "dc01",
                            "-v", f"{AD}:/lab:ro", "-v", f"{LAB}:/lab6:ro", IMG, "bash", "-s"],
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
    # kontrole spójności: atak musi być widoczny, poprawki skuteczne
    assert res["roastable_count"] == 2, res["kerberoast"]
    assert res["fixed_to_aes"] == 1, res["kerberoast_after"]
    assert res["spray"]["fail"] >= 6 and res["spray"]["hits"] == 0, res["spray"]
    assert res["brute"]["locked"] >= 1, res["brute"]
    assert "z.praktykant" in res["asrep"]["vulnerable"], res["asrep"]
    assert res["ntlm"]["pth_indistinguishable"], res["ntlm"]
    assert res["crack"]["svc-sql"]["cracked"] and not res["crack"]["svc-web"]["cracked"], res["crack"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
