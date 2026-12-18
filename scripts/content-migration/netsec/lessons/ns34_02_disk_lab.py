"""Lab 34/02: obraz dysku raw i E01, weryfikacja skrótu, montowanie tylko do odczytu i odzyskanie skasowanych plików.

Uruchomienie:  python -I ns34_02_disk_lab.py [--json]     (Docker; obraz Debian z sleuthkit, ewf-tools i mtools)
„Dysk” to plik 48 MB tworzony w kontenerze. Kontener jest uprzywilejowany tylko po to, by zamontować obrazy przez urządzenie loop; nie ma sieci.
"""
import json, os, shutil, subprocess, sys, tempfile
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).resolve().with_suffix('')
OBRAZ = 'ns3402-lab:1'


def main():
    t = Path(tempfile.mkdtemp(prefix='ns3402_', dir=os.environ.get('LAB_TMP')))
    try:
        (t / 'Dockerfile').write_text('FROM debian:12-slim\nRUN apt-get update -qq && apt-get install -y -qq --no-install-recommends sleuthkit ewf-tools mtools e2fsprogs fdisk dc3dd binutils mount >/dev/null && rm -rf /var/lib/apt/lists/*\n')
        subprocess.run(['docker', 'build', '-q', '-t', OBRAZ, str(t)], check=True, capture_output=True)
        r = subprocess.run(['docker', 'run', '--rm', '--privileged', '--network', 'none', '--memory', '512m', '-v', str(KAT) + ':/lab:ro', OBRAZ, 'bash', '/lab/dysk.sh'], capture_output=True, timeout=120)
        o = r.stdout.decode('utf-8', 'replace')
        if r.returncode:
            raise RuntimeError(o[-800:] + r.stderr.decode('utf-8', 'replace')[-1500:])
        W = dict(l.split('\t', 1) for l in o.splitlines() if '\t' in l)
        for k, v in W.items():
            if v.isdigit():
                W[k] = int(v)
            elif v.endswith('|'):
                W[k] = v.strip('|').split('|')
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        shutil.rmtree(t, ignore_errors=True)
        if '--zostaw-obraz' not in sys.argv:
            subprocess.run(['docker', 'rmi', OBRAZ], capture_output=True)


if __name__ == '__main__':
    main()
