"""Lab 19/06: monitorowanie integralności plików (FIM) — AIDE i osquery na serwerze z aplikacją Java.

Kontener debian:12: aplikacja app.jar v1.4.2 (znany SHA-256 artefaktu z potoku), bazy AIDE (dostrojona i „wszystko”)
i stan osquery (hash JAR, konta, porty, sudoers.d), osqueryd z file_events (inotify). Potem zwykła praca (logi,
instalacja pakietu) i atak: podmieniony app.jar z dodatkową klasą i PODROBIONYM mtime, konto svc-monitor z sudo
NOPASSWD, nasłuch na 4444. Wynik: co wykryła AIDE (dostrojona vs szeroka — szum), różnice stanu osquery, zdarzenia
file_events, porównanie z hashem artefaktu. Lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns19_06_fim_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns19_06_fim_lab").replace("\\", "/")
IMG = "debian:12"


def aide_parse(text):
    res = {"added": [], "removed": [], "changed": [], "summary": {}}
    sec = None
    for line in text.splitlines():
        m = re.match(r"\s*(Added|Removed|Changed) entries:\s*(\d+)\s*$", line)
        if m:
            res["summary"][m.group(1).lower()] = int(m.group(2))
            continue
        m = re.match(r"^(Added|Removed|Changed) entries:\s*$", line)
        if m:
            sec = m.group(1).lower()
            continue
        if line.startswith("Detailed information"):
            sec = None
        m = re.match(r"^([fdl])([^:]*):\s+(/\S*)", line)
        if m and sec:
            res[sec].append({"type": m.group(1), "flags": (m.group(1) + m.group(2)).strip(), "path": m.group(3)})
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nbash /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--cap-add", "SYS_PTRACE", "-v", f"{LAB}:/lab:ro", IMG, "bash", "-s"],
                           input=script, capture_output=True, timeout=1800)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    kv = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            kv[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "NOW_SHA" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    tuned, broad = aide_parse(kv["AIDE_TUNED"]), aide_parse(kv["AIDE_BROAD"])
    osq = json.loads(kv["OSQ_STATE"])
    events = []
    for line in kv["OSQ_EVENTS"].splitlines():
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if e.get("name") == "fim_events" and e.get("action") == "added":
            c = e["columns"]
            events.append({"path": c["target_path"], "action": c["action"], "category": c["category"], "sha256": c.get("sha256", "")[:16]})
        if e.get("name") == "listening" and e.get("action") == "added":
            events.append({"path": "port " + e["columns"]["port"], "action": "LISTEN", "category": "listening", "sha256": e["columns"]["name"]})
    jl = kv["JAR_LIST"].split("---")
    out = {"versions": kv["VERSIONS"].strip(), "release_sha": kv["RELEASE_SHA"].strip(), "now_sha": kv["NOW_SHA"].strip(),
           "app_v1": kv["APP_V1"].strip(), "aide_tuned": tuned, "aide_broad": broad, "aide_rc": int(kv["AIDE_TUNED_RC"].strip()),
           "aide_tuned_raw": kv["AIDE_TUNED"][:6000], "osquery": osq, "osq_events": events,
           "jar_before": jl[0].split(), "jar_after": jl[1].split(), "jar_stat": kv["JAR_STAT"].strip()}
    tchg = {x["path"] for x in tuned["changed"]} | {x["path"] for x in tuned["added"]}
    if os.environ.get("LAB_DEBUG"):
        open(os.environ["LAB_DEBUG"], "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False))
    # kontrole
    assert out["release_sha"] != out["now_sha"]
    assert "/opt/app/app.jar" in tchg and "/etc/passwd" in tchg and "/etc/sudoers.d/90-monitor" in tchg, tchg
    assert len(broad["changed"]) + len(broad["added"]) + len(broad["removed"]) > 3 * len(tchg), (len(tchg), broad["summary"])
    assert osq["JAR"]["added"] and osq["USERS"]["added"][0]["username"] == "svc-monitor", osq["USERS"]
    assert any(p["port"] == "4444" for p in osq["PORTS"]["added"]), osq["PORTS"]
    assert "Updater.class" in out["jar_after"] and "Updater.class" not in out["jar_before"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps({k: v for k, v in out.items() if k not in ("aide_tuned_raw",)}, ensure_ascii=False, indent=1)[:12000])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
