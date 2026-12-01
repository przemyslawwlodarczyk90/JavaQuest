"""Defense Lab 13/05: NAC — 802.1X, MAB, dynamiczny VLAN, dACL, posture i kwarantanna na FreeRADIUS 3.2.

Scenariusz ns13_05_nac_scenario.sh (Docker, debian:12): polityka autoryzacji w pliku users FreeRADIUS,
suplikant eapol_test na „porcie przewodowym” (NAS-Port-Type=Ethernet) i radclient udający przełącznik robiący MAB.
Przypadki: laptop zgodny (VLAN 10), laptop bez poprawek wg posture (VLAN 900), certyfikat z obcego CA (Reject),
znana drukarka przez MAB (VLAN 40), nieznane urządzenie (VLAN 999), podszyty MAC drukarki (VLAN 40 — słabość MAB).
Dodatkowo model czasu przejścia przełącznika z 802.1X na MAB (tx-period × (max-reauth-req + 1)).
Lab usuwa po sobie obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns13_05_nac_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "debian:12"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns13_05_nac_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", IMG, "sh", "-s"], input=body, capture_output=True, timeout=600)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if not out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-1500:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def attrs(reply):
    a = dict(re.findall(r"^(Tunnel-Private-Group-Id|Filter-Id|Reply-Message|User-Name) = \"?([^\"\n]*)\"?", reply, re.M))
    a["code"] = "Accept" if "Access-Accept" in reply else "Reject"
    a["mppe"] = "MS-MPPE-Recv-Key" in reply
    return a


def fallback(tx_period, max_reauth):
    """Cisco IOS: przełącznik wysyła EAP-Request/Identity co tx-period, max-reauth-req razy ponawia;
    brak odpowiedzi suplikanta po (max_reauth + 1) × tx_period → przejście do MAB."""
    return tx_period * (max_reauth + 1)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    S = scenario()
    cases = ["corp", "posture", "rogue", "printer", "unknown", "spoof"]
    res = {c: dict(result=S[c + "_RESULT"].strip(), log=S[c + "_LOG"].strip(), reply=S[c + "_REPLY"].strip(), **attrs(S[c + "_REPLY"])) for c in cases}
    for c in ("printer", "unknown", "spoof"):
        res[c]["request"] = S[c + "_REQUEST"].strip()
    exp = dict(corp=("Accept", "10", "corp"), posture=("Accept", "900", "remediation"), rogue=("Reject", None, None),
               printer=("Accept", "40", "printers"), unknown=("Accept", "999", "quarantine"), spoof=("Accept", "40", "printers"))
    for c, (code, vlan, fid) in exp.items():
        assert res[c]["code"] == code and res[c].get("Tunnel-Private-Group-Id") == vlan and res[c].get("Filter-Id") == fid, (c, res[c])
    assert res["corp"]["mppe"] and not res["printer"]["mppe"] and "error 20" in res["rogue"]["log"]
    timing = dict(default=fallback(30, 2), tuned=fallback(10, 2), aggressive=fallback(5, 1))
    assert timing == dict(default=90, tuned=30, aggressive=10)
    out = dict(cases=res, policy=S["POLICY"], timing=timing)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for c in cases:
        r = res[c]
        print(f"{c:<8} {r['code']:<7} VLAN {r.get('Tunnel-Private-Group-Id', '-'):<4} Filter-Id {r.get('Filter-Id', '-'):<12} {r['log'][:90]}")
    print("fallback 802.1X → MAB [s]:", timing)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
