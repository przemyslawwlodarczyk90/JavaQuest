"""Debug Lab 14/11: osiem awarii usług sieciowych — scenariusz ns14_11_svc_scenario.sh (Docker, debian:12, --privileged).

DHCP (wyczerpana pula, fałszywy serwer i blokada odpowiedzi z portów niezaufanych), DNS (nieaktualny cache po migracji,
split-horizon), czas (zegar klienta przesunięty libfaketime → TLS „not yet valid”/„expired”), VLAN (niezgodny native VLAN
= przeciek między VLAN-ami), pętla L2 bez STP (burza rozgłoszeniowa) i asymetryczny routing przez stanową zaporę.
Lab usuwa obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_11_svc_lab.py [--json] [--keep-image]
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
    body = open(os.path.join(HERE, "ns14_11_svc_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "sh", "-s"], input=body, capture_output=True, timeout=1800)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "DONE" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-3000:] + r.stderr.decode(errors="replace")[-2000:])
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    sc = {i: {k: S.get(f"S{i}_{k.upper()}", "").strip() for k in ("symptom", "evidence", "after")} for i in range(1, 9)}
    if os.environ.get("DEBUG"):
        for i, s in sc.items():
            print(f"===== S{i}"); [print(f"-- {k}\n{v}") for k, v in s.items()]
    storm = re.search(r"odebrało (\d+) ramek", sc[7]["symptom"])
    res = dict(scenarios=sc, storm=int(storm.group(1)) if storm else 0)
    assert "lease of 10.1.0.10" in sc[1]["symptom"] and "lease of 10.1.0.1" in sc[1]["after"]
    assert "router=10.1.0.66" in sc[2]["symptom"] and "router=10.1.0.1" in sc[2]["after"]
    assert "10.2.0.10" in sc[3]["symptom"].split("po migracji")[1] and "10.2.0.20" in sc[3]["evidence"] and "10.2.0.20" in sc[3]["after"]
    assert "203.0.113.30" in sc[4]["symptom"] and "10.2.0.30" in sc[4]["after"]
    assert "curl=60" in sc[5]["symptom"] and sc[5]["after"].startswith("zegar zsynchronizowany: 200")
    assert "2 received" in sc[6]["symptom"].splitlines()[0] and "0 received" in sc[6]["after"]
    assert res["storm"] > 100
    assert "curl=28" in sc[8]["symptom"] and sc[8]["after"] == "200"
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print({i: s["after"][:70] for i, s in sc.items()})
    print("RESULT: OK")


if __name__ == "__main__":
    main()
