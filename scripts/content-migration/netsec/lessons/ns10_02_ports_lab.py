"""Lab 10/02: publikowanie portów i pułapka localhost — cztery warianty „nie mogę połączyć się z bazą” na PostgreSQL 18.

Sonda bazy: SSLRequest protokołu PostgreSQL (8 bajtów) — odpowiedź 'S' lub 'N' dowodzi, że odpowiedział serwer bazy.
W1 host → kontener: baza z listen_addresses=localhost, port opublikowany → połączenie zamykane; naprawa: listen '*'.
W2 kontener aplikacji → baza na „hoście”: localhost w kontenerze to kontener (refused); host.docker.internal działa.
W3 kontener → kontener: localhost:5432 nie działa, nazwa usługi w sieci użytkownika — działa (bez publikacji).
W4 ekspozycja: -p 15433:5432 (0.0.0.0) dostępny przez adres LAN maszyny, -p 127.0.0.1:15434:5432 — nie.
Uruchom: python -I ns10_02_ports_lab.py [--json]   (Docker; obrazy postgres:18-alpine, netsec-ns09:2)
"""
import json
import os
import socket
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import IMAGE, ensure_image  # noqa: E402

P, PG, NET = "ns1002", "postgres:18-alpine", "ns1002-net"
PROBE = ("import socket,sys\ntry:\n s=socket.create_connection((sys.argv[1],int(sys.argv[2])),3)\n s.sendall(bytes.fromhex('0000000804d2162f'))\n"
         " r=s.recv(1)\n print('postgres:'+r.decode() if r in (b'S',b'N') else 'zamkniete bez odpowiedzi')\nexcept Exception as e:\n print(type(e).__name__+': '+str(e))")


def sh(*a, check=True, timeout=120):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:10]) + "\n" + o[-1500:])
    return o.strip()


def host_probe(host, port):
    try:
        s = socket.create_connection((host, port), 3)
        s.sendall(bytes.fromhex("0000000804d2162f"))
        s.settimeout(3)
        r = s.recv(1)
        return "postgres:" + r.decode() if r in (b"S", b"N") else "zamkniete bez odpowiedzi"
    except Exception as e:
        return f"{type(e).__name__}: {e}"


def cprobe(net, host, port):
    return sh("docker", "run", "--rm", "--network", net, IMAGE, "python3", "-c", PROBE, host, str(port), check=False)


def pg(name, *args, net="bridge", ports=(), alias=None):
    sh("docker", "run", "-d", "--name", f"{P}-{name}", "--network", net, *(["--network-alias", alias] if alias else []), "-e", "POSTGRES_PASSWORD=Lab#2026",
       *sum((["-p", p] for p in ports), []), PG, *args)


def wait(name):
    for _ in range(60):
        if "accepting" in sh("docker", "exec", f"{P}-{name}", "pg_isready", "-h", "127.0.0.1", check=False):
            return
        time.sleep(1)


def cleanup():
    for c in ("w1", "w1b", "w2", "w3", "w4a", "w4b"):
        sh("docker", "rm", "-f", f"{P}-{c}", check=False)
    sh("docker", "network", "rm", NET, check=False)


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1)); return s.getsockname()[0]
    finally:
        s.close()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_image()
    cleanup()
    out = {}
    try:
        # W1
        pg("w1", "-c", "listen_addresses=localhost", ports=("127.0.0.1:15432:5432",)); wait("w1")
        out["w1_symptom"] = host_probe("127.0.0.1", 15432)
        out["w1_evidence"] = sh("docker", "exec", f"{P}-w1", "sh", "-c", "netstat -tln 2>/dev/null | grep 5432 || ss -tln | grep 5432")
        out["w1_port"] = sh("docker", "port", f"{P}-w1")
        sh("docker", "rm", "-f", f"{P}-w1")
        pg("w1b", ports=("127.0.0.1:15432:5432",)); wait("w1b")
        out["w1_fixed"] = host_probe("127.0.0.1", 15432)
        out["w1_fixed_evidence"] = sh("docker", "exec", f"{P}-w1b", "sh", "-c", "netstat -tln 2>/dev/null | grep 5432 || ss -tln | grep 5432")
        # W2: baza „na hoście” (opublikowana na wszystkich interfejsach), aplikacja w kontenerze
        pg("w2", ports=("15435:5432",)); wait("w2")
        out["w2_localhost"] = cprobe("bridge", "localhost", 15435)
        out["w2_hostdocker"] = cprobe("bridge", "host.docker.internal", 15435)
        # W3: kontener → kontener
        sh("docker", "network", "create", NET)
        pg("w3", net=NET, alias="db"); wait("w3")
        out["w3_localhost"] = cprobe(NET, "localhost", 5432)
        out["w3_name"] = cprobe(NET, "db", 5432)
        out["w3_port"] = sh("docker", "port", f"{P}-w3") or "(brak opublikowanych portów)"
        # W4: ekspozycja na adresie LAN
        pg("w4a", ports=("15433:5432",)); pg("w4b", ports=("127.0.0.1:15434:5432",)); wait("w4a"); wait("w4b")
        ip = lan_ip()
        out["lan_ip_kind"] = "prywatny" if ip.startswith(("10.", "192.168.", "172.")) else "inny"
        out["w4_all"] = host_probe(ip, 15433)
        out["w4_local"] = host_probe(ip, 15434)
        out["w4_local_loopback"] = host_probe("127.0.0.1", 15434)
        out["w4_ports"] = [sh("docker", "port", f"{P}-w4a"), sh("docker", "port", f"{P}-w4b")]
    finally:
        cleanup()
    assert not out["w1_symptom"].startswith("postgres") and "127.0.0.1:5432" in out["w1_evidence"] and out["w1_fixed"].startswith("postgres")
    assert not out["w2_localhost"].startswith("postgres") and out["w2_hostdocker"].startswith("postgres")
    assert not out["w3_localhost"].startswith("postgres") and out["w3_name"].startswith("postgres")
    assert out["w4_all"].startswith("postgres") and not out["w4_local"].startswith("postgres") and out["w4_local_loopback"].startswith("postgres")
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
