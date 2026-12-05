"""Lab 19/01: model bezpieczeństwa Linuksa — audyt serwera z SUID, nadmiarowym sudo i usługą Java jako root.

Kontener eclipse-temurin:25-jdk (Ubuntu) z net.ipv4.ip_unprivileged_port_start=1024 (jak zwykły serwer). Skrypt
ns19_01_perm_lab/run.sh: zapisuje bazę plików SUID/SGID, wprowadza typowe zaniedbania (SUID na find i kopii bash,
capability cap_dac_override na tar, sudo z vim/find/wildcard i NOPASSWD: ALL, drugie konto UID 0, sekret 0666,
Java jako root na 443), uruchamia audit.sh, zbiera dowody ryzyka (tylko id -u / test odczytu), stosuje poprawki
(użytkownik systemowy app, ambient CAP_NET_BIND_SERVICE + no_new_privs przez setpriv — odpowiednik systemd
AmbientCapabilities=, wąska reguła sudo, root:app 0640) i audytuje ponownie. Lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns19_01_perm_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns19_01_perm_lab").replace("\\", "/")
IMG = "eclipse-temurin:25-jdk"


def findings(text):
    rows = []
    for line in text.splitlines():
        parts = line.split("\t")
        if len(parts) == 3 and parts[0] == "FINDING":
            rows.append([parts[1], parts[2]])
    return rows


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nbash /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--sysctl", "net.ipv4.ip_unprivileged_port_start=1024",
                            "-v", f"{LAB}:/lab:ro", IMG, "bash", "-s"], input=script, capture_output=True, timeout=1800)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    kv = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            kv[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "FINDINGS_AFTER" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    before, after = findings(kv["FINDINGS_BEFORE"]), findings(kv["FINDINGS_AFTER"])
    by_cat = {}
    for c, _ in before:
        by_cat[c] = by_cat.get(c, 0) + 1
    out = {
        "base_suid": kv["BASE_SUID"].splitlines(),
        "port_start": kv["PORT_START"].strip(),
        "root_resp": kv["ROOT_RESP"].strip(), "root_ps": kv["ROOT_PS"].strip(),
        "findings_before": before, "findings_after": after, "by_category": by_cat,
        "proof_sudo_find": kv["PROOF_SUDO_FIND"].strip(), "proof_suid_find": kv["PROOF_SUID_FIND"].strip(),
        "proof_tar": kv["PROOF_TAR"].strip(), "proof_secret": kv["PROOF_SECRET"].strip(),
        "proof_deploy_direct": kv["PROOF_DEPLOY_CANT_DIRECT"].strip(),
        "visudo": kv["VISUDO"].strip(), "sudo_l_deploy": kv["SUDO_L_DEPLOY"].strip(), "sudo_l_intern": kv["SUDO_L_INTERN"].strip(),
        "nocap": kv["NOCAP"].strip(), "app_resp": kv["APP_RESP"].strip(), "app_ps": kv["APP_PS"].strip(),
        "app_status": kv["APP_STATUS"].strip(), "app_capeff": kv["APP_CAPEFF_DECODED"].strip(),
        "app_secret_read": kv["APP_SECRET_READ"].strip(), "intern_secret_read": kv["INTERN_SECRET_READ"].strip(),
        "unit": kv["UNIT"],
    }
    # kontrole
    assert out["port_start"] == "1024", out["port_start"]
    assert out["root_resp"].startswith("user=root port=443"), out["root_resp"]
    assert len(before) >= 8 and after == [], (before, after)
    assert out["proof_sudo_find"] == "0" and out["proof_suid_find"] == "0", (out["proof_sudo_find"], out["proof_suid_find"])
    assert "etc/shadow" in out["proof_tar"], out["proof_tar"]
    assert "Permission denied" in out["nocap"] or "BIND_ERROR" in out["nocap"], out["nocap"]
    assert out["app_resp"].startswith("user=app port=443"), out["app_resp"]
    assert "cap_net_bind_service" in out["app_capeff"] and "NoNewPrivs:\t1" in out["app_status"], out["app_status"]
    assert out["app_secret_read"] == "tak" and "Permission denied" in out["intern_secret_read"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps({k: v for k, v in out.items() if k != "unit"}, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
