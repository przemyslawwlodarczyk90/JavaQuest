"""Lab 10/01: sterowniki sieci Dockera — bridge, sieć użytkownika, host, none, macvlan — na prawdziwym Dockerze.

1. Domyślny bridge: kontenery nie rozwiązują nazw siebie nawzajem; sieć użytkownika: wbudowany DNS 127.0.0.11.
2. --network host: kontener widzi interfejsy hosta Dockera (docker0, veth…); --network none: tylko lo.
3. macvlan: kontener z własnym adresem MAC i IP w podsieci „fizycznej”, łączność kontener↔kontener.
4. Śledzenie pakietu: kontener → veth → docker0 → MASQUERADE → eth0 hosta Dockera (tcpdump na docker0 i eth0
   jednocześnie z kontenera --net host --privileged; ruch nie opuszcza maszyny — cel to bramka hosta Dockera).
5. docker network inspect i reguły NAT (iptables-save -t nat) w przestrzeni hosta Dockera.
Uruchom: python -I ns10_01_drivers_lab.py [--json]   (Docker; obraz netsec-ns09:2)
"""
import json
import os
import re
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import IMAGE, ensure_image  # noqa: E402

P = "ns1001"


def sh(*a, check=True, timeout=120):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:10]) + "\n" + o[-1500:])
    return o


def cleanup():
    for c in ("a", "b", "u1", "u2", "m1", "m2", "trace", "cap"):
        sh("docker", "rm", "-f", f"{P}-{c}", check=False)
    for n in ("user", "mac"):
        sh("docker", "network", "rm", f"{P}-{n}", check=False)


def run(name, net, cmd="sleep 300", extra=()):
    sh("docker", "run", "-d", "--name", f"{P}-{name}", "--network", net, *extra, IMAGE, "sh", "-c", cmd)


def ex(name, cmd, check=False):
    return sh("docker", "exec", f"{P}-{name}", "sh", "-c", cmd, check=check).strip()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_image()
    cleanup()
    out = {}
    try:
        # 1. domyślny bridge vs sieć użytkownika
        run("a", "bridge"); run("b", "bridge")
        out["bridge_resolv"] = ex("a", "grep nameserver /etc/resolv.conf")
        out["bridge_name"] = ex("a", f"getent hosts {P}-b || echo 'brak: {P}-b'")
        b_ip = ex("b", "ip -4 -o addr show eth0 | awk '{print $4}'")
        out["bridge_ip_ping"] = ex("a", f"ping -c1 -W1 {b_ip.split('/')[0]} | grep transmitted")
        out["bridge_route"] = ex("a", "ip route")
        sh("docker", "network", "create", "--subnet", "10.123.0.0/24", f"{P}-user")
        run("u1", f"{P}-user"); run("u2", f"{P}-user", extra=("--network-alias", "api"))
        out["user_resolv"] = ex("u1", "grep nameserver /etc/resolv.conf")
        out["user_name"] = ex("u1", f"getent hosts {P}-u2")
        out["user_alias"] = ex("u1", "getent hosts api")
        out["user_isolation"] = ex("u1", f"ping -c1 -W1 {b_ip.split('/')[0]} | grep transmitted")
        # 2. host i none
        out["host_links"] = sh("docker", "run", "--rm", "--network", "host", IMAGE, "sh", "-c", "ip -br link | awk '{print $1}'").split()
        out["none_links"] = sh("docker", "run", "--rm", "--network", "none", IMAGE, "sh", "-c", "ip -br addr").strip().splitlines()
        # 3. macvlan (rodzic: eth0 hosta Dockera)
        mac = sh("docker", "network", "create", "-d", "macvlan", "--subnet", "192.168.250.0/24", "-o", "parent=eth0", f"{P}-mac", check=False)
        out["macvlan_create"] = "ok" if "Error" not in mac else mac.strip()[-200:]
        if out["macvlan_create"] == "ok":
            run("m1", f"{P}-mac", extra=("--ip", "192.168.250.11")); run("m2", f"{P}-mac", extra=("--ip", "192.168.250.12"))
            out["macvlan_addr"] = ex("m1", "ip -br addr show eth0")
            out["macvlan_link"] = ex("m1", "ip -d link show eth0 | grep -o 'macvlan mode [a-z]*'")
            out["macvlan_ping"] = ex("m1", "ping -c1 -W1 192.168.250.12 | grep transmitted")
        # 4. śledzenie pakietu przez docker0 i masquerade
        gw = ex("a", "ip route | awk '/default/ {print $3}'")
        host_if = sh("docker", "run", "--rm", "--network", "host", IMAGE, "sh", "-c", "ip route | awk '/default/ {print $5; exit}'").strip()
        host_gw = sh("docker", "run", "--rm", "--network", "host", IMAGE, "sh", "-c", "ip route | awk '/default/ {print $3; exit}'").strip()
        sh("docker", "run", "-d", "--name", f"{P}-cap", "--network", "host", "--privileged", IMAGE, "sh", "-c",
           f"(timeout 12 tcpdump -i docker0 -nn -c 2 icmp > /tmp/d0.txt 2>/dev/null &) ; timeout 12 tcpdump -i {host_if} -nn -c 2 'icmp and host {host_gw}' > /tmp/e0.txt 2>/dev/null; sleep 30")
        time.sleep(2)
        out["trace_ping"] = ex("a", f"ping -c1 -W2 {host_gw} | grep transmitted")
        time.sleep(3)
        out["trace_docker0"] = ex("cap", "cat /tmp/d0.txt")
        out["trace_eth0"] = ex("cap", "cat /tmp/e0.txt")
        a_ip = b_ip  # placeholder for type
        a_ip = ex("a", "ip -4 -o addr show eth0 | awk '{print $4}'").split("/")[0]
        nat = sh("docker", "run", "--rm", "--network", "host", "--privileged", IMAGE, "sh", "-c",
                 "iptables-save -t nat 2>/dev/null | grep -E 'MASQUERADE|^:DOCKER' | head -8; echo ---; iptables-save -t filter 2>/dev/null | grep -E '^:DOCKER' | head -6")
        out["nat"] = [l for l in nat.splitlines() if l.strip()]
        out["bridge_link"] = sh("docker", "run", "--rm", "--network", "host", IMAGE, "sh", "-c", "bridge link | grep docker0 | head -3").strip().splitlines()
        insp = json.loads(sh("docker", "network", "inspect", f"{P}-user"))[0]
        out["inspect"] = dict(driver=insp["Driver"], subnet=insp["IPAM"]["Config"][0]["Subnet"], gateway=insp["IPAM"]["Config"][0].get("Gateway"),
                              containers=sorted(v["Name"] + " " + v["IPv4Address"] for v in insp["Containers"].values()),
                              bridge=insp["Options"].get("com.docker.network.bridge.name", "br-" + insp["Id"][:12]))
        out["networks"] = sorted(l.split()[1] + ":" + l.split()[2] for l in sh("docker", "network", "ls").splitlines()[1:] if l.split()[1] in ("bridge", "host", "none", f"{P}-user", f"{P}-mac"))
        out.update(gw=gw, host_if=host_if, host_gw=host_gw, a_ip=a_ip)
    finally:
        cleanup()
    assert out["bridge_name"].startswith("brak") and "transmitted, 1 received" in out["bridge_ip_ping"]
    assert "127.0.0.11" in out["user_resolv"] and out["user_name"].startswith("10.123.0.") and out["user_alias"].startswith("10.123.0.")
    assert "0 received" in out["user_isolation"]
    assert "docker0" in out["host_links"] and len(out["none_links"]) == 1 and out["none_links"][0].startswith("lo")
    assert out["trace_docker0"] and a_ip in out["trace_docker0"] and out["trace_eth0"] and a_ip not in out["trace_eth0"]
    if out["macvlan_create"] == "ok":
        assert "1 received" in out["macvlan_ping"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
