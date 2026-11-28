"""Lab 09/03: tcpdump na poważnie — prawdziwy PostgreSQL w kontenerze i tcpdump „z boku” (--net container:db).

1. Sieć Dockera ns0903, kontener postgres:18-alpine (db) i kontener-sidecar netsec-ns09:1 współdzielący jego stos
   sieciowy: niczego nie instalujemy w obrazie bazy.
2. Dwa przechwycenia jednocześnie: pełne (port 5432) i tylko SYN/RST filtrem BPF
   'tcp port 5432 and (tcp[tcpflags] & (tcp-syn|tcp-rst) != 0)'.
3. Ruch: 3 poprawne sesje psql, 1 sesja zerwana RST (SO_LINGER 0), 1 próba na zamknięty port 5433 (RST z jądra,
   poza filtrem portu), skan SYN na 5432.
4. Odczyt pcap: tcpdump -r -nn, liczba pakietów w obu plikach, flagi; tcpdump -d (kod BPF); snaplen 96 → ucięte
   ładunki; -w z rotacją -C.
Uruchom: python -I ns09_03_tcpdump_lab.py [--json]   (wymaga Dockera i obrazów postgres:18-alpine, netsec-ns09:1)
"""
import json
import os
import re
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import IMAGE, ensure_image  # noqa: E402

NET, DB = "ns0903", "ns0903-db"
FILTER = "tcp port 5432 and (tcp[tcpflags] & (tcp-syn|tcp-rst) != 0)"


def sh(*a, check=True, timeout=120, inp=None):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout, input=inp)
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a) + "\n" + r.stdout.decode(errors="replace") + r.stderr.decode(errors="replace"))
    return r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")


def cleanup():
    for c in (DB, "ns0903-cap"):
        sh("docker", "rm", "-f", c, check=False)
    sh("docker", "network", "rm", NET, check=False)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_image()
    cleanup()
    try:
        sh("docker", "network", "create", NET)
        sh("docker", "run", "-d", "--name", DB, "--network", NET, "-e", "POSTGRES_PASSWORD=Lab#5432", "postgres:18-alpine")
        for _ in range(60):
            if "accepting connections" in sh("docker", "exec", DB, "pg_isready", "-h", "127.0.0.1", check=False):
                break
            time.sleep(1)
        # sidecar z tcpdump w przestrzeni sieciowej bazy; dwa przechwycenia naraz
        cap = (f"tcpdump -i any -nn -U -w /tmp/full.pcap 'tcp port 5432' 2>/tmp/full.err & "
               f"tcpdump -i any -nn -U -w /tmp/synrst.pcap \"{FILTER}\" 2>/tmp/syn.err & "
               f"tcpdump -i any -nn -U -s 96 -w /tmp/snap.pcap 'tcp port 5432' 2>/dev/null & "
               f"tcpdump -i any -nn -U -C 1 -W 3 -w /tmp/rot.pcap 'tcp port 5432' 2>/dev/null & "
               f"sleep 100")
        sh("docker", "run", "-d", "--name", "ns0903-cap", "--net", f"container:{DB}", "--cap-add", "NET_RAW", "--cap-add", "NET_ADMIN",
           IMAGE, "sh", "-c", cap)
        time.sleep(3)
        db_ip = sh("docker", "inspect", "-f", "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}", DB).strip()
        # klient w tej samej sieci Dockera
        client = f"""
for i in 1 2 3; do PGPASSWORD='Lab#5432' psql -h {db_ip} -U postgres -tAc "select 'ok'||$i" ; done
python3 - <<'EOF'
import socket, struct, time
c = socket.create_connection(("{db_ip}", 5432)); time.sleep(0.2)
c.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0)); c.close()   # zerwanie RST
try:
    socket.create_connection(("{db_ip}", 5433), 2)
except Exception as e:
    print("5433", type(e).__name__)
for i in range(5):                                                                     # mini-skan SYN
    s = socket.socket(); s.settimeout(1)
    try:
        s.connect(("{db_ip}", 5432)); s.close()
    except Exception:
        pass
EOF
"""
        part1, part2 = client.split("python3 - <<'EOF'")
        psql = sh("docker", "run", "--rm", "-i", "--network", NET, "postgres:18-alpine", "sh", "-s", inp=part1.encode(), timeout=120)
        psql += sh("docker", "run", "--rm", "-i", "--network", NET, IMAGE, "sh", "-s", inp=("python3 - <<'EOF'" + part2).encode(), timeout=120)
        time.sleep(2)
        sh("docker", "exec", "ns0903-cap", "sh", "-c", "pkill -INT tcpdump; sleep 1")
        rd = lambda f, extra="": sh("docker", "exec", "ns0903-cap", "sh", "-c", f"tcpdump -nn -r /tmp/{f} {extra} 2>/dev/null")
        full, synrst = rd("full.pcap"), rd("synrst.pcap")
        snap = sh("docker", "exec", "ns0903-cap", "sh", "-c", "tcpdump -nn -r /tmp/snap.pcap -c 400 2>&1 | grep -c 'length' ; tcpdump -r /tmp/snap.pcap 2>&1 | tail -1")
        snap_info = sh("docker", "exec", "ns0903-cap", "sh", "-c", "python3 -c \"import struct;d=open('/tmp/snap.pcap','rb').read();i=24;m=0;t=0\nwhile i<len(d):\n c,o=struct.unpack('<II',d[i+8:i+16]);m=max(m,c);t+=(o>c);i+=16+c\nprint(m,t)\"")
        bpf = sh("docker", "exec", "ns0903-cap", "sh", "-c", f"tcpdump -d \"{FILTER}\" 2>/dev/null")
        bpf_simple = sh("docker", "exec", "ns0903-cap", "sh", "-c", "tcpdump -d 'tcp port 5432' 2>/dev/null")
        rot = sh("docker", "exec", "ns0903-cap", "sh", "-c", "ls /tmp | grep rot.pcap | sort")
        stats_err = sh("docker", "exec", "ns0903-cap", "sh", "-c", "cat /tmp/full.err /tmp/syn.err")
        ifaces = sh("docker", "exec", "ns0903-cap", "sh", "-c", "tcpdump -D 2>/dev/null")
    finally:
        cleanup()
    fl = [l for l in full.splitlines() if " IP " in l]
    sl = [l for l in synrst.splitlines() if " IP " in l]
    flags = lambda lines: [re.search(r"Flags \[([^\]]+)\]", l).group(1) for l in lines]
    sflags = flags(sl)
    cnt = {f: sflags.count(f) for f in sorted(set(sflags))}
    rst_lines = [l for l in sl if "Flags [R" in l]
    max_cap, truncated = map(int, snap_info.split())
    oks = re.findall(r"ok\d", psql)
    assert oks == ["ok1", "ok2", "ok3"] and "5433 ConnectionRefusedError" in psql
    assert len(sl) < len(fl) and all(("S" in f or "R" in f) for f in sflags)
    assert cnt.get("S", 0) >= 9 and cnt.get("S.", 0) >= 9 and any("R" in f for f in sflags)
    assert not any(".5433" in l for l in fl)            # 5433 poza filtrem portu
    assert max_cap <= 96 and truncated > 0
    assert len([l for l in bpf.splitlines() if l.startswith("(")]) > len([l for l in bpf_simple.splitlines() if l.startswith("(")]) - 30
    out = dict(db_ip=db_ip, psql=oks, refused_5433="ConnectionRefusedError" in psql, full_packets=len(fl), synrst_packets=len(sl), flag_counts=cnt,
               synrst_sample=[re.sub(r"^\S+ ", "", l)[:150] for l in sl[:6]], rst_sample=[re.sub(r"^\S+ ", "", l)[:150] for l in rst_lines[:3]],
               full_sample=[re.sub(r"^\S+ ", "", l)[:150] for l in fl[3:9]],
               snap=dict(max_caplen=max_cap, truncated=truncated), bpf_lines=len([l for l in bpf.splitlines() if l.startswith("(")]),
               bpf_simple_lines=len([l for l in bpf_simple.splitlines() if l.startswith("(")]), bpf_head=bpf.splitlines()[:8],
               rotated=rot.split(), ifaces=[l for l in ifaces.splitlines()][:6], filter=FILTER)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
