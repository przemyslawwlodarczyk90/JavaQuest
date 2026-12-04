"""Lab 18/05: Active Directory dla obrońcy — Samba AD DC w Dockerze i analiza ścieżek ataku.

Kontener debian:12 (--privileged): build_domain.sh tworzy domenę LAB18.LOCAL (OU warstw, użytkownicy, zagnieżdżone grupy,
konta usług z SPN, komputer z delegacją nieograniczoną, konto bez wstępnego uwierzytelnienia Kerberos i kilka błędnie
delegowanych uprawnień ACL), potem ad_graph.py czyta katalog modułami Pythona Samby, buduje graf przejęć (jak BloodHound)
i szuka ścieżek do grup Tier 0 (także przez GPO podlinkowane do OU), następnie fix_domain.py usuwa błędy i analiza
jest powtarzana — po poprawkach nie może zostać żadna ścieżka. Wynik: JSON; lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns18_05_ad_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns18_05_ad_lab")
IMG = "debian:12"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = (open(os.path.join(LAB, "build_domain.sh"), "rb").read().replace(b"\r\n", b"\n")
              + b"\npython3 /lab/ad_graph.py\npython3 /lab/fix_domain.py\npython3 /lab/ad_graph.py\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", "--hostname", "dc01", "-v", f"{LAB}:/lab:ro", IMG, "bash", "-s"],
                           input=script, capture_output=True, timeout=1800)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = r.stdout.decode("utf-8", "replace").strip().splitlines()
    js = [l for l in out if l.startswith("{")]
    if not js:
        print("\n".join(out[-30:]), r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    if len(js) != 2:
        print("\n".join(out[-30:]), r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    res, after = json.loads(js[0]), json.loads(js[1])
    res["fixes"] = [l.split("\t")[1:] for l in out if l.startswith("FIX\t")]
    res["after"] = {k: after[k] for k in ("paths", "flags", "edge_types", "control", "tier0_members")}
    assert res["paths"], "brak ścieżek — sprawdź budowę domeny"
    assert len(res["fixes"]) == 8, res["fixes"]
    assert not res["after"]["paths"], "po poprawkach nadal są ścieżki: %s" % res["after"]["paths"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
