"""Lab 20/02: ochrona warstwy 2 — DHCP snooping, Dynamic ARP Inspection i port security na moście Linux.

Kontener alpine (--privileged), przestrzenie nazw: most sw/br0 z portami p-gw (brama i legalny DHCP — port zaufany),
p-vic (ofiara), p-atk (atakujący z fałszywym serwerem DHCP). Ta sama runda ataków dwa razy — bez ochrony i z filtrami
tc flower na portach nieufnych (odpowiedniki funkcji przełączników): fałszywe oferty DHCP, podszywanie ARP pod bramę,
zalewanie tablicy MAC; po każdej rundzie test legalnej łączności. Liczniki filtrów pełnią rolę logu odrzuceń.
Lab usuwa obraz, jeśli go pobrał. Uruchom: python -I ns20_02_l2_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns20_02_l2_lab").replace("\\", "/")
IMG = "alpine:3"


def counters(text):
    """Zwraca listę (prio, opis dopasowania, pakiety) z wyjścia tc -s filter show."""
    res, prio, match = [], None, []
    for line in text.splitlines():
        m = re.match(r"filter protocol (\S+) pref (\d+) (\S+) chain 0 handle", line)
        if m:
            prio, match = int(m.group(2)), [m.group(1)]
            continue
        s = line.strip()
        if prio is not None and re.match(r"(ip_proto|src_port|dst_port|arp_sip|arp_sha|src_mac)\b", s):
            match.append(s)
        m = re.search(r"Sent (\d+) bytes (\d+) pkt", line)
        if m and prio is not None:
            res.append({"prio": prio, "match": " ".join(match), "pkts": int(m.group(2))})
            prio = None
    return res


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
    if "TC_VIC" not in kv:
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    rounds = {}
    for tag in ("NOPROT", "PROT"):
        legit, rogue = (int(x) for x in kv["OFFERS_" + tag].split())
        b, a = (int(x) for x in kv["FDB_" + tag].split())
        rounds[tag] = {"offers_legit": legit, "offers_rogue": rogue, "udhcpc": kv["UDHCPC_" + tag],
                       "neigh_before": kv["NEIGH_BEFORE_" + tag], "neigh_after": kv["NEIGH_AFTER_" + tag],
                       "fdb_before": b, "fdb_after": a, "ping": kv["PING_" + tag]}
    out = {"rounds": rounds, "tc_atk": counters(kv["TC_ATK"]), "tc_vic": counters(kv["TC_VIC"]),
           "gw_dhcp_log": kv["GW_DHCP_LOG"], "atk_dhcp_log": kv["ATK_DHCP_LOG"]}
    if os.environ.get("LAB_DEBUG"):
        open(os.environ["LAB_DEBUG"], "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False))
    N, P = rounds["NOPROT"], rounds["PROT"]
    # kontrole
    assert N["offers_rogue"] > 0 and P["offers_rogue"] == 0 and P["offers_legit"] > 0, (N, P)
    assert "02:00:00:00:66:66" in N["neigh_after"] and "02:00:00:00:00:01" in P["neigh_after"], (N["neigh_after"], P["neigh_after"])
    assert N["fdb_after"] - N["fdb_before"] >= 400 and P["fdb_after"] - P["fdb_before"] <= 2, (N, P)
    assert P["ping"].startswith("3"), P["ping"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
