"""Lab 09/01: iproute2 na prawdziwym jądrze Linuksa (kontener netsec-ns09:1, scenariusz ns09_01_iproute_lab.sh).

Namespace "app" z parą veth (MTU 1450), adresami IPv4 i IPv6, dummy0, trasą domyślną, trasą statyczną przez
nieistniejącą bramę, dwiema trasami do 203.0.113.0/24 z różną metryką, tablicą 100 i regułą routingu źródłowego.
Wyniki z `ip -j` (JSON): adresy, liczniki, trasy, reguły, sąsiedzi (REACHABLE / INCOMPLETE), `ip route get`
dla kilku celów, stan po wyłączeniu łącza (Network unreachable).
Uruchom: python -I ns09_01_iproute_lab.py [--json]   (wymaga Dockera)
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import run_scenario  # noqa: E402


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    r = run_scenario("ns09_01_iproute_lab.sh")
    J = {k: json.loads(v) for k, v in r.items() if v.startswith("[") or v.startswith("{")}
    addrs = {i["ifname"]: [f"{a['local']}/{a['prefixlen']}" for a in i.get("addr_info", [])] for i in J["addr"]}
    link = J["link"][0]
    stats = link["stats64"]
    routes = [(x["dst"], x.get("gateway"), x["dev"], x.get("metric"), x.get("protocol"), x.get("scope")) for x in J["route"]]
    neigh = {n["dst"]: n["state"][0] for n in J["neigh"]}
    gets = {k: J[k][0] for k in ("get_internet", "get_172", "get_dummy", "get_203", "get_src", "get_v6")}
    rules = [(x["priority"], x.get("src") + (f"/{x['srclen']}" if "srclen" in x else ""), x["table"]) for x in J["rule"]]
    down = J["link_down"][0]
    assert addrs["veth-a"][0] == "10.50.0.10/24" and "2001:db8:50::10/64" in addrs["veth-a"] and addrs["dummy0"][0] == "192.168.77.1/24"
    assert link["mtu"] == 1450 and stats["tx"]["packets"] >= 3
    assert neigh["10.50.0.1"] == "REACHABLE" and neigh["10.50.0.254"] in ("INCOMPLETE", "FAILED")
    assert gets["get_internet"]["gateway"] == "10.50.0.1" and gets["get_172"]["gateway"] == "10.50.0.254"
    assert "gateway" not in gets["get_dummy"] and gets["get_dummy"]["dev"] == "dummy0"
    assert gets["get_203"]["gateway"] == "10.50.0.1"  # niższa metryka wygrywa
    assert gets["get_src"]["table"] == "100"
    assert "UP" not in down["flags"] and down["operstate"] == "DOWN" and "unreachable" in r["get_after_down"]
    out = dict(addrs=addrs, mtu=link["mtu"], mac=link["address"], stats=dict(rx=stats["rx"]["packets"], tx=stats["tx"]["packets"],
               rx_bytes=stats["rx"]["bytes"], tx_bytes=stats["tx"]["bytes"]), routes=routes, table100=J["route100"], rules=rules, neigh=neigh,
               gets={k: {kk: v.get(kk) for kk in ("dst", "gateway", "dev", "prefsrc", "table", "from")} for k, v in gets.items()},
               down=dict(flags=down["flags"], operstate=down["operstate"], route_get=r["get_after_down"].strip()),
               flags_up=link["flags"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
