"""Wspólny driver laboratoriów rozdziału _ns_09: obraz netsec-ns09:2 (Alpine + iproute2, ss, tcpdump, nftables, tc,
curl, openssl, python3) i uruchamianie scenariuszy powłoki w kontenerze --privileged (własne namespace'y sieciowe
kontenera — host nie jest modyfikowany). Scenariusz wypisuje linie "KLUCZ<TAB>wartość".
"""
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
IMAGE = "netsec-ns09:2"


def ensure_image():
    r = subprocess.run(["docker", "image", "inspect", IMAGE], capture_output=True)
    if r.returncode != 0:
        subprocess.run(["docker", "build", "-q", "-t", IMAGE, os.path.join(HERE, "ns09_lab_image")], check=True, capture_output=True)


def run_scenario(script, timeout=240, extra_args=(), files=None):
    """Uruchamia scenariusz (plik .sh w tym katalogu) w świeżym kontenerze; files: {nazwa_w_/lab: ścieżka_lokalna}."""
    ensure_image()
    body = open(os.path.join(HERE, script), encoding="utf-8").read()
    if files:
        pre = "mkdir -p /lab\n"
        for name, path in files.items():
            data = open(path, "rb").read().hex()
            pre += f"echo {data} | python3 -c \"import sys;open('/lab/{name}','wb').write(bytes.fromhex(sys.stdin.read().strip()))\"\n"
        body = pre + body
    r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", *extra_args, IMAGE, "sh", "-s"], input=body.encode(),
                       capture_output=True, timeout=timeout)
    text = r.stdout.decode("utf-8", errors="replace")
    if r.returncode != 0:
        raise RuntimeError(f"scenariusz {script} rc={r.returncode}\n{text[-1500:]}\n{r.stderr.decode(errors='replace')[-1500:]}")
    out = {}
    for line in text.splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = v
    return out
