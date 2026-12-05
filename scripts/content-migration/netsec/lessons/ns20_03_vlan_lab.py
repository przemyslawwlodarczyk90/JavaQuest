"""Lab 20/03: bezpieczeństwo przełączników — VLAN hopping (double tagging) i checklista utwardzenia.

Część A (Docker alpine --privileged): dwa mosty Linux z filtrowaniem VLAN (sw1, sw2) połączone trunkiem. Atakujący na
porcie dostępowym VLAN 10 sw1 wysyła ramki z podwójnym znacznikiem (zewnętrzny 10, wewnętrzny 20) do ofiary w VLAN 20
na sw2. Runda VULN: native VLAN trunku = 10 → sw1 zdejmuje zewnętrzny znacznik, sw2 widzi VLAN 20 → ramki docierają.
Runda FIXED: native VLAN 999 (nieużywany) + odrzucanie ramek znakowanych na porcie dostępowym. Runda NATIVE_ONLY:
sama zmiana native VLAN. Po każdej rundzie test legalnej łączności w VLAN 20 przez trunk.
Część B (czysty Python): walidator checklisty konfiguracji Cisco IOS — zastana vs utwardzona.
Lab usuwa obraz, jeśli go pobrał. Uruchom: python -I ns20_03_vlan_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns20_03_vlan_lab").replace("\\", "/")
sys.path.insert(0, LAB)
import checklist  # noqa: E402

IMG = "alpine:3"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nsh /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", "-v", f"{LAB}:/lab:ro", IMG, "sh", "-s"],
                           input=script, capture_output=True, timeout=900)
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
    if "RECV_NATIVE_ONLY" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    rounds = {t: {"recv": int(kv["RECV_" + t]), "ping": kv["PING_" + t], "vlans": kv["VLAN_" + t]} for t in ("VULN", "FIXED", "NATIVE_ONLY")}
    before = checklist.check(open(os.path.join(LAB, "before.cfg"), encoding="utf-8").read())
    after = checklist.check(open(os.path.join(LAB, "after.cfg"), encoding="utf-8").read())
    out = {"rounds": rounds, "tc": kv["TC"], "sent": 25,
           "checklist_before": {"ok": before["ok"], "total": before["total"], "fails": [(x["zakres"], x["regula"], x["dlaczego"]) for x in before["fails"]]},
           "checklist_after": {"ok": after["ok"], "total": after["total"], "fails": after["fails"]}}
    # kontrole
    assert rounds["VULN"]["recv"] > 0 and rounds["FIXED"]["recv"] == 0 and rounds["NATIVE_ONLY"]["recv"] == 0, rounds
    for t in rounds:
        assert rounds[t]["ping"].startswith("3"), (t, rounds[t]["ping"])
    assert before["ok"] < before["total"] // 2 and after["ok"] == after["total"], (before["ok"], after["ok"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1)[:8000])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
