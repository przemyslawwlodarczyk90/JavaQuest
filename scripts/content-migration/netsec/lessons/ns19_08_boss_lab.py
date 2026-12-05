"""Lab 19/08 (Boss): przejęty serwer Linux z aplikacją Java — od RCE do wycieku, potem triage, analiza, detekcje,
oczyszczenie i weryfikacja.

Kontener debian:12 (srv-app01): usługa Java jako root (błąd konfiguracji) z zapomnianym /debug, centralny kolektor
logów aplikacji (UDP 5140 — SIEM poza zasięgiem atakującego), sonda NSM (tcpdump na ruchu do C2), symulowany C2
na 127.0.0.77:8000. Atak z 127.0.0.66: rekonesans (404), RCE, pobranie etapu 2 → cron z podrobionym mtime, klucz SSH
roota, tylne drzwi „[kworker/u8:2-events]” z /dev/shm na 31337, wyciek (tar shadow, sekrety, klucze → POST do C2),
wyczyszczenie lokalnego access.log. Analityk: triage.sh (ulotne → pliki → logi → FIM, manifest SHA-256, łańcuch
dowodowy), analyze.py (wektor, polecenia, trwałość, wyciek z pcap, oś czasu, 3 detekcje), oczyszczenie, rotacja
sekretu, wersja bez /debug i ponowny triage. Lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns19_08_boss_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns19_08_boss_lab").replace("\\", "/")
IMG = "debian:12"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nbash /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--hostname", "srv-app01", "--cap-add", "NET_ADMIN",
                            "--cap-add", "SYS_PTRACE", "-v", f"{LAB}:/lab:ro", IMG, "bash", "-s"],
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
    if "ANALYSIS_AFTER" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:], kv.keys())
        sys.exit(1)
    a, b = json.loads(kv["ANALYSIS"]), json.loads(kv["ANALYSIS_AFTER"])
    truth = [json.loads(l) for l in kv["C2_TRUTH"].splitlines() if l.strip()]
    up = next(t for t in truth if t["m"] == "POST")
    out = {"bundle": kv["BUNDLE"].strip(), "analysis": a, "after": b, "c2_truth": truth, "upload_bytes": up["bytes"],
           "ps_masq": kv["PS_MASQ"].strip(), "manifest_head": kv["MANIFEST_HEAD"].strip(),
           "fixed_debug": kv["FIXED_DEBUG"].strip(), "fixed_orders": kv["FIXED_ORDERS"].strip()}
    if os.environ.get("LAB_DEBUG"):
        open(os.environ["LAB_DEBUG"], "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False))
    D = a["detections"]
    # kontrole
    assert a["attacker_ips"] == ["127.0.0.66"] and a["d1_on_legit"] == 0, (a["attacker_ips"], a["d1_on_legit"])
    assert D["D1_web_rce"] == 3 and len(a["commands"]) == 3, (D["D1_web_rce"], a["commands"])
    assert any(h["exe"] == "/var/tmp/.kw" for h in D["D2_masquerade"]), D["D2_masquerade"]
    assert any(h["file"] == "/etc/cron.d/php-sessionclean" for h in D["D3_cron_download"]), D["D3_cron_download"]
    # ostatnie żądanie (uruchamiające etap 2) zapisuje się lokalnie PO czyszczeniu — zostaje w lokalnym logu
    assert a["missing_in_local"] == a["attacker_requests"] - 1 > 0, (a["missing_in_local"], a["attacker_requests"])
    assert a["exfil"]["bytes"] >= up["bytes"] > 0, (a["exfil"], up)
    assert "/etc/cron.d/php-sessionclean" in a["timestomp"], a["timestomp"]
    assert b["detections"]["D2_masquerade"] == [] and b["detections"]["D3_cron_download"] == [], b["detections"]
    assert out["fixed_debug"] == "404" and out["fixed_orders"] == "200", (out["fixed_debug"], out["fixed_orders"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1)[:15000])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
