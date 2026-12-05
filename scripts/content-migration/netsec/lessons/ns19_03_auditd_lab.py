"""Lab 19/03: auditd — reguły, ausearch/aureport i wykrywanie (zmiana sudoers, klucz SSH, powłoka z procesu Javy).

Docker Desktop (WSL2) nie udostępnia audytu jądra w kontenerze — netlink audytu działa tylko w początkowej
przestrzeni PID hosta. Dlatego kontener debian:12 wykonuje scenariusz naprawdę (tło: administratorka, cron, deploy
przez sudo, zwykłe żądanie aplikacji; atak: RCE w aplikacji Java → powłoka i curl, wpis NOPASSWD w sudoers.d, klucz
SSH roota, konto z UID 0, cron, SUID) pod strace, a emu.py stosuje reguły audit.rules (składnia auditctl, pierwsza
pasująca reguła wygrywa) i zapisuje audit.log w formacie jądra. Analiza: prawdziwe ausearch/aureport z pakietu
auditd (-if, --format text/csv). Dla porównania kosztu ta sama aktywność z regułą „loguj wszystko”.
Uruchom: python -I ns19_03_auditd_lab.py [--json] [--keep-image]
"""
import base64
import csv
import io
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns19_03_auditd_lab").replace("\\", "/")
IMG = "debian:12"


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
    if "CSV" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    cur, naive = json.loads(kv["EMU_CURATED"]), json.loads(kv["EMU_NAIVE"])
    rows = list(csv.DictReader(io.StringIO(kv["CSV"])))
    steps = json.load(open(os.path.join(LAB, "steps.json"), encoding="utf-8"))
    out = {"curated": cur, "naive": naive, "log_bytes": [int(x) for x in kv["LOG_BYTES"].split()],
           "strace_files": int(kv["STRACE_FILES"]), "strace_lines": int(kv["STRACE_LINES"]),
           "csv_rows": len(rows), "csv_header": list(rows[0].keys()) if rows else [],
           "steps": steps}
    for k, v in kv.items():
        if k.startswith(("TXT_", "AUREPORT_", "INTERPRETED_", "AUID_", "LOG_SAMPLE")):
            out[k.lower()] = v.strip()
    bk = cur["by_key"]
    # kontrole: każdy etap ataku ma swój klucz, legalne tło nie generuje app_exec
    for k in ("sudoers", "rootkey", "identity", "cron", "app_exec", "perm_mod"):
        assert bk.get(k, 0) >= 1, (k, bk)
    assert "sudoers.d/team" in out["txt_sudoers"] and "/root/.ssh" in out["txt_rootkey"], out["txt_sudoers"]
    assert "/bin/sh" in out["txt_app_exec"] or "sh" in out["interpreted_exec"], out["txt_app_exec"]
    assert "java" not in [l for l in out["interpreted_exec"].splitlines() if "type=EXECVE" in l and "a0=java" in l], "never-reguła nie zadziałała"
    assert naive["events"] > 5 * cur["events"], (naive["events"], cur["events"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps({k: v for k, v in out.items() if not k.startswith(("txt_", "aureport_summary"))}, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
