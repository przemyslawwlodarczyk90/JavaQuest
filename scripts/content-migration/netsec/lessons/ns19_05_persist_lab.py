"""Lab 19/05: trwałość w Linuksie — serwer z 8 ukrytymi mechanizmami: wyzwolenie, polowanie, usunięcie, weryfikacja.

Kontener debian:12: stan „produkcyjny” z udokumentowanymi zmianami administratorów (inventory.json), snapshot bazy,
potem plant.sh zostawia 8 mechanizmów trwałości z nieszkodliwymi ładunkami (cron, usługa+timer systemd, klucz SSH roota,
.bashrc, /etc/ld.so.preload z biblioteką-konstruktorem, PAM pam_exec z expose_authtok, skrypt MOTD, hak APT), część
z podrobionym mtime. Wyzwolenie pokazuje działanie (wpisy w /tmp/hit.log), hunt.py szuka w dwóch trybach (z bazą
i bez — dpkg -S / dpkg --verify + wskaźniki), usunięcie i ponowne polowanie dowodzą czystości. Lab usuwa obraz,
jeśli go pobrał. Uruchom: python -I ns19_05_persist_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns19_05_persist_lab").replace("\\", "/")
IMG = "debian:12"
PLANTED = {"/etc/cron.d/apt-compat-check", "/etc/systemd/system/dbus-org.freedesktop.update.service",
           "/root/.ssh/authorized_keys", "/home/deploy/.bashrc", "/etc/ld.so.preload", "/etc/pam.d/common-auth",
           "/etc/update-motd.d/99-sysinfo", "/etc/apt/apt.conf.d/99periodic-check"}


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
            kv[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "HUNT_AFTER" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    hb, ha = json.loads(kv["HUNT_BEFORE"]), json.loads(kv["HUNT_AFTER"])
    out = {"hunt_before": hb, "hunt_after": ha, "hits_before": kv["HITS_BEFORE"].strip(), "hits_after": kv["HITS_AFTER"].strip(),
           "ldd_true": kv["LDD_TRUE"].strip(), "dpkg_verify": kv["DPKG_VERIFY"].strip(), "stat_cron": kv["STAT_CRON"].strip(),
           "systemd_list": kv["SYSTEMD_LIST"].strip()}
    wb = {x["plik"] for x in hb["with_baseline"]}
    nb = {x["plik"] for x in hb["without_baseline"]}
    out["planted"] = sorted(PLANTED)
    out["found_with_baseline"] = sorted(PLANTED & wb)
    out["found_without_baseline"] = sorted(PLANTED & nb)
    out["extra_with_baseline"] = sorted(wb - PLANTED)
    out["extra_without_baseline"] = sorted(nb - PLANTED)
    # kontrole
    assert PLANTED <= wb, PLANTED - wb
    assert "libsystemd-helper" in out["ldd_true"], out["ldd_true"]
    for h in ("ld.so.preload", "bashrc", "motd", "apt", "systemd", "pam"):
        assert h in out["hits_before"], (h, out["hits_before"])
    assert out["hits_after"] == "brak", out["hits_after"]
    assert ha["with_baseline"] == [], ha["with_baseline"]
    assert any(x["timestomp"] for x in hb["with_baseline"]), "timestomp"
    assert {x["plik"] for x in hb["inventory_skipped"]} == set(), hb["inventory_skipped"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
