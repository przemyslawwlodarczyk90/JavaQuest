"""Polowanie na trwałość w Linuksie (lab 19/05).

Przegląda miejsca autostartu i wykonywania (cron, systemd, klucze SSH, pliki startowe powłoki, ld.so.preload,
PAM, MOTD, haki APT, rc.local, udev, moduły, sudoers, konta UID 0) i klasyfikuje pliki w dwóch trybach:
 - z bazą (snapshot hashy sprzed incydentu, jak FIM): NOWY / ZMIENIONY względem bazy,
 - bez bazy: plik spoza pakietów (dpkg -S) lub zmieniony plik pakietu (dpkg --verify) + wskaźniki w treści.
Pozycje z inwentarza (inventory.json — udokumentowane zmiany administratorów) nie są zgłaszane.
Wykrywa też timestomping: mtime dużo starszy niż ctime (ctime ustawia jądro, touch -d go nie cofnie).
Użycie: python3 hunt.py snapshot OUT.json | python3 hunt.py hunt BASE.json INVENTORY.json
"""
import glob
import hashlib
import json
import os
import re
import subprocess
import sys

LOCATIONS = {
    "cron": ["/etc/crontab", "/etc/cron.d/*", "/etc/cron.hourly/*", "/etc/cron.daily/*", "/etc/cron.weekly/*",
             "/etc/cron.monthly/*", "/var/spool/cron/crontabs/*"],
    "systemd": ["/etc/systemd/system/*", "/etc/systemd/system/*/*", "/home/*/.config/systemd/user/*", "/root/.config/systemd/user/*"],
    "ssh_keys": ["/root/.ssh/authorized_keys", "/home/*/.ssh/authorized_keys"],
    "shell_init": ["/etc/profile", "/etc/profile.d/*", "/etc/bash.bashrc", "/root/.bashrc", "/root/.profile",
                   "/home/*/.bashrc", "/home/*/.profile", "/home/*/.bash_profile"],
    "ld_preload": ["/etc/ld.so.preload", "/etc/ld.so.conf.d/*"],
    "pam": ["/etc/pam.d/*"],
    "motd": ["/etc/update-motd.d/*"],
    "apt_hooks": ["/etc/apt/apt.conf.d/*"],
    "rc_init": ["/etc/rc.local", "/etc/init.d/*"],
    "udev": ["/etc/udev/rules.d/*"],
    "modules": ["/etc/modules", "/etc/modules-load.d/*"],
    "sudoers": ["/etc/sudoers", "/etc/sudoers.d/*"],
    "hidden_bins": ["/usr/local/bin/.*", "/usr/local/sbin/.*", "/tmp/.*", "/dev/shm/*"],
}
MITRE = {"cron": "T1053.003", "systemd": "T1543.002", "ssh_keys": "T1098.004", "shell_init": "T1546.004",
         "ld_preload": "T1574.006", "pam": "T1556.003", "motd": "T1037", "apt_hooks": "T1546.016", "rc_init": "T1037.004",
         "udev": "T1546", "modules": "T1547.006", "sudoers": "T1548.003", "hidden_bins": "T1564.001"}
INDICATORS = [
    (r"(curl|wget)[^\n|]*\|\s*(ba)?sh", "pobranie i wykonanie (curl|sh)"),
    (r"/dev/tcp/", "połączenie /dev/tcp (powłoka zwrotna)"),
    (r"base64\s+-d|base64 --decode", "dekodowanie base64"),
    (r"nohup|setsid", "proces w tle (nohup/setsid)"),
    (r"pam_exec\.so[^\n]*expose_authtok", "pam_exec z hasłem (expose_authtok)"),
    (r"(^|/)\.[A-Za-z0-9_-]+\b", "ukryty plik wykonywalny"),
    (r"/tmp/|/dev/shm/", "ścieżka tymczasowa"),
    (r"\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b", "adres IP w konfiguracji"),
    (r"Pre-Invoke|Post-Invoke", "hak APT"),
]


def files():
    seen = set()
    for cat, pats in LOCATIONS.items():
        for p in pats:
            for f in glob.glob(p):
                if os.path.islink(f) or os.path.isfile(f):
                    if f not in seen:
                        seen.add(f)
                        yield cat, f


def sha(f):
    try:
        if os.path.islink(f):
            return "link:" + os.readlink(f)
        return hashlib.sha256(open(f, "rb").read()).hexdigest()
    except OSError:
        return None


def snapshot(out):
    json.dump({f: sha(f) for _, f in files()}, open(out, "w"), indent=0)


def owners(paths):
    own = {}
    for p in paths:
        r = subprocess.run(["dpkg", "-S", p], capture_output=True, text=True)
        own[p] = r.stdout.split(":")[0] if r.returncode == 0 else None
    return own


def modified_pkg_files():
    r = subprocess.run(["dpkg", "--verify"], capture_output=True, text=True)
    mod = set()
    for line in r.stdout.splitlines():
        parts = line.split()
        if parts and "5" in parts[0]:
            mod.add(parts[-1])
    return mod


def hunt(base_path, inv_path):
    base = json.load(open(base_path))
    inv = {i["path"]: i for i in json.load(open(inv_path, encoding="utf-8"))}
    allf = list(files())
    own = owners([f for _, f in allf])
    modpkg = modified_pkg_files()
    out = {"with_baseline": [], "without_baseline": [], "scanned": len(allf), "inventory_skipped": []}
    for cat, f in allf:
        try:
            st = os.lstat(f)
            text = "" if os.path.islink(f) else open(f, encoding="utf-8", errors="replace").read()
        except OSError:
            continue
        if os.path.islink(f):
            text = "-> " + os.readlink(f)
        inds = sorted({d for rx, d in INDICATORS if re.search(rx, text, re.M)})
        if cat == "pam":
            inds = [i for i in inds if i != "ukryty plik wykonywalny" or "pam_exec" in text]
        h = sha(f)
        status = "NOWY" if f not in base else ("ZMIENIONY" if base[f] != h else None)
        stomp = (st.st_ctime - st.st_mtime) > 86400
        rec = {"kategoria": cat, "mitre": MITRE[cat], "plik": f, "pakiet": own.get(f), "wskazniki": inds,
               "mtime": int(st.st_mtime), "ctime": int(st.st_ctime), "timestomp": stomp,
               "linia": next((l.strip()[:140] for l in text.splitlines() if any(re.search(rx, l) for rx, _ in INDICATORS)), text.strip().splitlines()[-1][:140] if text.strip() else "")}
        if f in inv:
            if status:
                out["inventory_skipped"].append({"plik": f, "powod": inv[f]["opis"]})
            continue
        if status:
            out["with_baseline"].append(dict(rec, status=status))
        # tryb bez bazy: plik spoza pakietów albo zmieniony plik pakietu, ORAZ (wskaźniki lub kategoria wysokiego ryzyka)
        foreign = own.get(f) is None
        changed = f in modpkg
        risky_cat = cat in ("ssh_keys", "hidden_bins") or f == "/etc/ld.so.preload"
        if (foreign or changed) and (inds or risky_cat or stomp):
            out["without_baseline"].append(dict(rec, status="SPOZA PAKIETU" if foreign else "ZMIENIONY PLIK PAKIETU"))
    # konta UID 0
    uid0 = [l.split(":")[0] for l in open("/etc/passwd") if l.split(":")[2] == "0" and not l.startswith("root:")]
    out["uid0"] = uid0
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    if sys.argv[1] == "snapshot":
        snapshot(sys.argv[2])
    else:
        hunt(sys.argv[2], sys.argv[3])
