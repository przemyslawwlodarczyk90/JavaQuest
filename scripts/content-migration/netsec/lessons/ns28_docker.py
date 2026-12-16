"""Wspólny obraz i uruchamianie scenariuszy rozdziału 28 (pcap z sieci w przestrzeniach nazw jednego kontenera)."""
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
IMAGE = "netsec-ns28:1"
PRZEGLADARKA = "netsec-ns28-przegladarka:1"
DOCKERFILE = """FROM eclipse-temurin:25-jre-alpine
RUN apk add --no-cache tshark tcpdump openssl python3 curl iproute2 ethtool dnsmasq bind-tools
"""


def sh(*a, check=True, t=900):
    r = subprocess.run([str(x) for x in a], capture_output=True, timeout=t)
    o = r.stdout.decode("utf-8", "replace")
    if check and r.returncode:
        raise RuntimeError(" ".join(str(x) for x in a[:8]) + "\n" + o[-1500:] + r.stderr.decode("utf-8", "replace")[-2500:])
    return o


def ensure_image():
    if not sh("docker", "images", "-q", IMAGE).strip():
        kat = tempfile.mkdtemp(prefix="ns28_img_", dir=os.environ.get("LAB_TMP"))
        try:
            Path(kat, "Dockerfile").write_text(DOCKERFILE, encoding="utf-8")
            sh("docker", "build", "-q", "-t", IMAGE, kat)
        finally:
            shutil.rmtree(kat, ignore_errors=True)


def ensure_przegladarka():
    """Osobny, duży obraz z Chromium: budowany tylko dla 28/04 i usuwany po labie."""
    ensure_image()
    if not sh("docker", "images", "-q", PRZEGLADARKA).strip():
        kat = tempfile.mkdtemp(prefix="ns28_img_", dir=os.environ.get("LAB_TMP"))
        try:
            Path(kat, "Dockerfile").write_text(f"FROM {IMAGE}\nRUN apk add --no-cache chromium\n", encoding="utf-8")
            sh("docker", "build", "-q", "-t", PRZEGLADARKA, kat)
        finally:
            shutil.rmtree(kat, ignore_errors=True)


def scenariusz(nazwa, lab, out, *arg, t=900, obraz=IMAGE):
    """Uruchamia lab/<plik>.py w uprzywilejowanym kontenerze bez dostępu do sieci; wynik trafia do out."""
    ensure_image()
    sh("docker", "rm", "-f", "-v", nazwa, check=False)
    try:
        return sh("docker", "run", "--rm", "--name", nazwa, "--privileged", "--network", "none", "--memory", "2g", "-e", "PYTHONPATH=/wsp", "-e", "PYTHONDONTWRITEBYTECODE=1",
                  "-v", f"{HERE / 'ns28_wspolne'}:/wsp:ro", "-v", f"{lab}:/lab:ro", "-v", f"{out}:/out", obraz, *arg, t=t)
    finally:
        sh("docker", "rm", "-f", "-v", nazwa, check=False)


def tshark(out, *arg, t=300):
    """tshark na plikach z katalogu out (tylko odczyt, bez sieci)."""
    return sh("docker", "run", "--rm", "--network", "none", "-v", f"{out}:/out", "-w", "/out", "--entrypoint", "tshark", IMAGE, *arg, t=t)
