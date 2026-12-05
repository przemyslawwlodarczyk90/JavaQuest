"""Analiza dowodów z triage (lab 19/08): wektor wejścia, polecenia, trwałość, tylne drzwi, wyciek, zacieranie,
oś czasu i 3 detekcje. Użycie: python3 analyze.py KATALOG_DOWODÓW"""
import glob
import json
import os
import re
import struct
import sys
import urllib.parse
from datetime import datetime, timezone

E = sys.argv[1]


def read(p):
    try:
        return open(os.path.join(E, p), encoding="utf-8", errors="replace").read()
    except OSError:
        return ""


def parse_access(text):
    rows = []
    for l in text.splitlines():
        p = l.split(" ")
        if len(p) >= 5:
            rows.append({"t": p[0], "ip": p[1], "m": p[2], "uri": " ".join(p[3:-1]), "st": int(p[-1]), "raw": l})
    return rows


central, local = parse_access(read("logs/access.central.log")), parse_access(read("logs/access.local.log"))
local_raw = {r["raw"] for r in local}
missing = [r for r in central if r["raw"] not in local_raw]

# --- detekcje ---
SHELL = re.compile(r"(cmd=|;|\||%7C|%3B|/bin/sh|bash|curl|wget|/dev/shm|/tmp/)", re.I)


def d1_web_rce(rows):
    """Żądanie HTTP z poleceniem powłoki w parametrach lub do endpointu diagnostycznego, odpowiedź 200."""
    return [r for r in rows if r["st"] == 200 and (r["uri"].startswith("/debug") or SHELL.search(urllib.parse.unquote(r["uri"].split("?", 1)[-1]) if "?" in r["uri"] else ""))]


def d2_masquerade(proc_tsv):
    """Proces z nazwą jak wątek jądra ([...]) lub z /dev/shm, /tmp, ale z plikiem wykonywalnym w przestrzeni użytkownika."""
    hits = []
    for l in proc_tsv.splitlines():
        pid, comm, exe, cmd = (l.split("\t") + ["", "", "", ""])[:4]
        if exe and (cmd.startswith("[") or exe.startswith(("/dev/shm/", "/tmp/", "/var/tmp/"))):
            hits.append({"pid": pid, "comm": comm, "exe": exe, "cmd": cmd.strip()})
    return hits


def d3_cron_download(files_dir):
    """Wpis harmonogramu pobierający i wykonujący kod (curl|wget … | sh)."""
    hits = []
    for f in glob.glob(os.path.join(files_dir, "etc", "cron.d", "*")) + glob.glob(os.path.join(files_dir, "etc", "crontab")):
        t = open(f, encoding="utf-8", errors="replace").read()
        if re.search(r"(curl|wget)[^\n|]*\|\s*(ba)?sh", t):
            hits.append({"file": "/" + os.path.relpath(f, files_dir).replace("\\", "/"), "line": t.strip()[:120]})
    return hits


D1, D2, D3 = d1_web_rce(central), d2_masquerade(read("volatile/proc_exe.tsv")), d3_cron_download(os.path.join(E, "files"))
legit_ips = sorted({r["ip"] for r in central} - {r["ip"] for r in D1})
attacker_ips = sorted({r["ip"] for r in D1})
att_rows = [r for r in central if r["ip"] in attacker_ips]
cmds = [urllib.parse.unquote_plus(r["uri"].split("cmd=", 1)[1]) for r in att_rows if "cmd=" in r["uri"] and r["st"] == 200]
first_hit = next((r for r in att_rows if r["st"] == 200 and r["uri"].startswith("/debug")), None)

# --- pliki: metadane ---
stats = {}
for l in read("files/stat.txt").splitlines():
    n, size, user, mode, mt, ct = l.split("|")
    stats[n] = {"size": int(size), "user": user, "mode": mode, "mtime": int(mt), "ctime": int(ct)}
keys = [l for l in read("files/root/.ssh/authorized_keys").splitlines() if l.strip()]
listen = [l for l in read("volatile/listen.txt").splitlines() if "LISTEN" in l]
fim_changed = [l.rsplit(":", 1)[0] for l in read("fim/changed.txt").splitlines() if l.strip()]
fim_added = [l for l in read("fim/added.txt").splitlines() if l.strip()]
# timestomping: tylko pliki nowe/zmienione względem bazy (pliki z obrazu mają ctime z chwili rozpakowania)
stomp = {n: s for n, s in stats.items() if s["ctime"] - s["mtime"] > 86400 and (n in fim_added or n in fim_changed)}


# --- NSM: wyciek z pcap (suma ładunku TCP do C2) ---
def pcap_bytes(path, dst="127.0.0.77", dport=8000):
    try:
        data = open(path, "rb").read()
    except OSError:
        return 0, 0, ""
    off, total, pk, first = 24, 0, 0, ""
    while off + 16 <= len(data):
        ts, tu, incl, orig = struct.unpack("<IIII", data[off:off + 16])
        pkt = data[off + 16:off + 16 + incl]
        off += 16 + incl
        if len(pkt) < 34 or pkt[12:14] != b"\x08\x00":
            continue
        ip = pkt[14:]
        ihl = (ip[0] & 15) * 4
        tot = struct.unpack("!H", ip[2:4])[0]
        if ip[9] != 6 or ".".join(str(x) for x in ip[16:20]) != dst:
            continue
        tcp = ip[ihl:]
        if struct.unpack("!H", tcp[2:4])[0] != dport:
            continue
        doff = (tcp[12] >> 4) * 4
        pl = tot - ihl - doff
        if pl > 0:
            if not first:
                first = tcp[doff:doff + 40].decode("latin-1").split("\r\n")[0]
            total += pl
            pk += 1
    return total, pk, first


ex_bytes, ex_pk, ex_first = pcap_bytes(os.path.join(E, "logs", "c2.pcap"))

# --- oś czasu ---
tl = []
for r in att_rows:
    tl.append((r["t"], "web", r["ip"] + " " + r["m"] + " " + urllib.parse.unquote(r["uri"])[:90] + " → " + str(r["st"])))
for n, s in stats.items():
    if s["ctime"] >= (min((int(datetime.fromisoformat(r["t"].replace("Z", "+00:00")).timestamp()) for r in att_rows), default=0)):
        tl.append((datetime.fromtimestamp(s["ctime"], timezone.utc).isoformat().replace("+00:00", "Z"), "plik", n + (" [timestomp mtime=" + datetime.fromtimestamp(s["mtime"], timezone.utc).date().isoformat() + "]" if n in stomp else "")))
tl.sort()

out = {
    "central_lines": len(central), "local_lines": len(local), "missing_in_local": len(missing),
    "attacker_ips": attacker_ips, "legit_ips": legit_ips, "attacker_requests": len(att_rows),
    "recon_404": sum(1 for r in att_rows if r["st"] == 404),
    "entry": first_hit, "commands": cmds,
    "detections": {"D1_web_rce": len(D1), "D2_masquerade": D2, "D3_cron_download": D3},
    "d1_on_legit": sum(1 for r in D1 if r["ip"] in legit_ips),
    "timestomp": {n: {"mtime": s["mtime"], "ctime": s["ctime"]} for n, s in stomp.items()},
    "root_keys": keys, "listen": listen, "fim_changed": fim_changed, "fim_added": fim_added,
    "tmp_files": [l.split()[1] for l in read("files/tmp_hashes.txt").splitlines() if l.strip()],
    "exfil": {"bytes": ex_bytes, "packets": ex_pk, "first_line": ex_first},
    "manifest_files": len(read("manifest.sha256").splitlines()),
    "custody": read("chain_of_custody.txt").splitlines(),
    "timeline": tl,
}
print(json.dumps(out, ensure_ascii=False))
