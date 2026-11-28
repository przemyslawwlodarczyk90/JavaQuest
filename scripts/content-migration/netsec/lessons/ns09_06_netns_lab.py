"""Lab 09/06: network namespaces, veth i bridge — „Docker bez Dockera” (kontener netsec-ns09:2, scenariusz ns09_06_netns_lab.sh).

Dwa namespace'y-kontenery c1/c2 na mostku br0 (10.88.0.0/24), namespace „world” jako Internet, ip_forward,
MASQUERADE i DNAT 8080 → c1:80 w nftables. Wyniki: łączność c1↔c2 przez most, brak wyjścia bez forwardingu
i bez NAT, adres źródłowy widziany przez „world” (adres uplinku hosta), port forwarding, tablica FDB mostu,
wpisy conntrack z translacją adresów, izolacja gniazd w namespace.
Uruchom: python -I ns09_06_netns_lab.py [--json]   (wymaga Dockera)
"""
import base64
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import run_scenario  # noqa: E402


def loss(s):
    m = re.search(r"(\d+) packets transmitted, (\d+) received, (\d+)% packet loss", s)
    return dict(tx=int(m.group(1)), rx=int(m.group(2)), loss=int(m.group(3)))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raw = run_scenario("ns09_06_netns_lab.sh", timeout=200)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace") for k, v in raw.items()}
    fdb = [l.split()[0] + " " + l.split()[2] for l in r["fdb"].splitlines() if l.strip()]
    br = json.loads(r["brlinks"])
    peer = json.loads(r["veth_peer"])[0]
    ct = [re.sub(r"\s+", " ", l.strip()) for l in r["conntrack"].splitlines() if l.strip()]
    nft = [l.strip() for l in r["nft"].splitlines() if ("masquerade" in l or "dnat" in l)]
    out = dict(before_fwd=loss(r["before_fwd"]), c1_c2=loss(r["c1_c2"]), after_fwd_nonat=loss(r["after_fwd_nonat"]), after_nat=loss(r["after_nat"]),
               seen_c1=r["seen_c1"].strip(), seen_c2=r["seen_c2"].strip(), dnat=r["dnat"].strip(), dnat_local=r["dnat_local"].strip(), fdb=fdb,
               bridge_ports=[(x["ifname"], x["master"], x["state"]) for x in br], c1_addr=[l.split()[0] + " " + l.split()[2] for l in r["c1_addr"].splitlines() if len(l.split()) > 2],
               c1_routes=[(x["dst"], x.get("gateway"), x["dev"]) for x in json.loads(r["c1_route"])], nft=nft, conntrack=ct,
               netns=[l.split()[0] for l in r["netns"].splitlines()], veth=dict(kind=peer["linkinfo"]["info_kind"], slave=peer["linkinfo"]["info_slave_kind"],
               netnsid=peer.get("link_netnsid"), learning=peer["linkinfo"]["info_slave_data"]["learning"]),
               host_links=[l.split()[0] for l in r["host_links"].splitlines()], isolation=[l for l in r["isolation"].splitlines()][1:])
    assert out["before_fwd"]["loss"] == 100 and out["c1_c2"]["loss"] == 0 and out["after_fwd_nonat"]["loss"] == 100 and out["after_nat"]["loss"] == 0
    assert out["seen_c1"].startswith("widze cie jako 198.51.100.2") and out["seen_c2"].startswith("widze cie jako 198.51.100.2")
    assert out["dnat"] == "c1 widzi klienta 198.51.100.1" and len(fdb) >= 2 and all(p[2] == "forwarding" for p in out["bridge_ports"])
    assert any("dport=8080" in c and "src=10.88.0.11" in c for c in ct)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
