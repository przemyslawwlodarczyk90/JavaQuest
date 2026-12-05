"""Lab 19/07: SELinux i AppArmor — obowiązkowa kontrola dostępu dla usługi Java.

Jądro Docker Desktop (WSL2) ma aktywne LSM: capability, landlock, yama, safesetid, selinux (bez załadowanej
polityki); AppArmor jest wkompilowany, ale wyłączony. Dlatego lab (kontener debian:12):
 1) uruchamia usługę Java JAKO ROOT bez MAC — odczyt /etc/shadow, zapis do /etc/cron.d i katalogu kodu, powłoka:
    wszystko się udaje (DAC nie chroni przed rootem);
 2) ta sama usługa pod Landlock (LSM, sandbox.c: --ro/--rw/--exec + no_new_privs) — dozwolone tylko potrzebne pliki,
    reszta DENIED mimo roota;
 3) profil AppArmor dla tej usługi kompilowany przez apparmor_parser (-Q, bez ładowania) + wersja z błędem;
 4) SELinux: audit2why i audit2allow na odmowach AVC z próby ataku — pokazuje, czemu ślepe audit2allow jest błędem.
Lab usuwa obraz, jeśli go pobrał. Uruchom: python -I ns19_07_mac_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns19_07_mac_lab").replace("\\", "/")
IMG = "debian:12"


def actions(text):
    res = {}
    for line in text.splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            res[k] = v.strip()
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nbash /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "-v", f"{LAB}:/lab:ro", IMG, "bash", "-s"],
                           input=script, capture_output=True, timeout=1800)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    kv = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            try:
                kv[k] = base64.b64decode(v).decode("utf-8", "replace")
            except Exception:
                pass
    if "SE_TE" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    out = {k.lower(): v.strip() for k, v in kv.items() if k not in ("PLAIN", "LANDLOCK")}
    out["plain"], out["landlock"] = actions(kv["PLAIN"]), actions(kv.get("LANDLOCK", ""))
    P, L = out["plain"], out["landlock"]
    if os.environ.get("LAB_DEBUG"):
        open(os.environ["LAB_DEBUG"], "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False))
    # kontrole
    assert all(v.startswith("OK") for v in P.values()) and len(P) == 6, P
    assert L["r_props"].startswith("OK") and L["w_data"].startswith("OK"), L
    for k in ("r_shadow", "w_cron", "w_code", "exec_sh"):
        assert L[k].startswith("DENIED"), (k, L[k])
    assert out["aa_parse"].endswith("rc=0") and not out["aa_broken"].endswith("rc=0"), (out["aa_parse"], out["aa_broken"])
    assert "allow httpd_t shadow_t" in out["se_allow"] or "shadow_t" in out["se_allow"], out["se_allow"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
