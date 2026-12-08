"""Lab 20/04: zagrożenia DNS i ich ograniczanie — resolver z logowaniem, RPZ, wykrywanie tunelu, blokada egress DNS.

Kontener alpine (--privileged), przestrzenie nazw: res (unbound 10.30.0.53 z log-queries; strefa corp.lab; strefy
exfil-cdn.lab i malware-c2.lab delegowane do serwera napastnika), cli (klient), atk (autorytatywny NS napastnika,
zapisuje otrzymane nazwy). Runda bez RPZ: ruch legalny, zapytania C2 i tunel DNS (3600 B w etykietach base32 TXT) —
napastnik odbiera dane, detect.py wykrywa tunel w logu resolvera. Runda z RPZ: domeny napastnika → NXDOMAIN,
napastnik nie dostaje nic. Runda ominięcia: klient pyta NS napastnika bezpośrednio — działa, dopóki nftables nie
zablokuje DNS/DoT poza resolverem. Lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns20_04_dns_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns20_04_dns_lab").replace("\\", "/")
IMG = "alpine:3"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nsh /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", "-v", f"{LAB}:/lab:ro", IMG, "sh", "-s"],
                           input=script, capture_output=True, timeout=1200)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    kv = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            try:
                kv[k] = base64.b64decode(v).decode("utf-8", "replace").strip()
            except Exception:
                pass
    if "NFT" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    det = json.loads(kv["DETECT_NORPZ"])
    ex_n, c2_n = (int(x) for x in kv["ATK_RECV_NORPZ"].split())
    ex_r, c2_r = (int(x) for x in kv["ATK_RECV_RPZ"].split())
    out = {"norpz": {"atk_exfil": ex_n, "atk_c2": c2_n, "last_answer": kv["LAST_ANSWER_NORPZ"], "c2_answer": kv["C2_ANSWER_NORPZ"]},
           "rpz": {"atk_exfil": ex_r, "atk_c2": c2_r, "last_answer": kv["LAST_ANSWER_RPZ"], "c2_answer": kv["C2_ANSWER_RPZ"],
                   "hits": int(kv["RPZ_HITS"]), "sample": kv["RPZ_SAMPLE"]},
           "detect": det, "log_sample": kv["LOG_SAMPLE"],
           "bypass": {"open": kv["BYPASS_OPEN"], "blocked": kv["BYPASS_BLOCKED"], "resolver_ok": kv["RESOLVER_STILL"],
                      "atk_log": kv["ATK_BYPASS"], "nft": kv["NFT"]},
           "exfil_bytes": 3600, "chunks": 120}
    # kontrole
    assert ex_n >= 120 and c2_n >= 5, (ex_n, c2_n)
    assert ex_r == 0 and c2_r == 0 and out["rpz"]["hits"] >= 125, (ex_r, c2_r, out["rpz"]["hits"])
    alerts = det["alerts"]
    assert len(alerts) == 1 and alerts[0]["domain"] == "exfil-cdn.lab" and alerts[0]["client"] == "10.30.0.10", alerts
    assert not any(p["alert"] for p in det["pairs"] if p["domain"] == "corp.lab")
    assert '"ack"' in out["bypass"]["open"] and "test1" in out["bypass"]["atk_log"] and "test2" not in out["bypass"]["atk_log"], out["bypass"]
    assert out["bypass"]["resolver_ok"] == "10.30.0.80", out["bypass"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
