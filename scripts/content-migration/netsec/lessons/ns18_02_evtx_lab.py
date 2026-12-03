"""Lab 18/02: dzienniki zdarzeń Windows na prawdziwych danych z symulacji ataków.

W kontenerze python:3.13-slim: pobiera publiczny zbiór EVTX-ATTACK-SAMPLES (S. Bousseaden, GPL-3.0; ok. 280 plików .evtx
z kanałów Security, System, Sysmon, PowerShell — nagrania technik MITRE ATT&CK), instaluje parser `evtx` (Rust) i uruchamia
ns18_02_evtx_lab/evtx_survey.py. Na hoście nie zostaje nic poza wynikiem JSON; lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns18_02_evtx_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "python:3.13-slim"
REPO = "https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES/archive/refs/heads/master.tar.gz"
SCRIPT = f"""
set -e
pip install -q --disable-pip-version-check --root-user-action=ignore evtx==0.8.9 >/dev/null 2>&1 || pip install -q --root-user-action=ignore evtx >/dev/null
python -c "import urllib.request,tarfile,io; tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen('{REPO}').read()),mode='r:gz').extractall('/data', filter='data')"
python /lab/evtx_survey.py /data/EVTX-ATTACK-SAMPLES-master
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "-v", f"{os.path.join(HERE, 'ns18_02_evtx_lab')}:/lab:ro", IMG, "sh", "-s"],
                           input=SCRIPT.encode(), capture_output=True, timeout=3600)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = r.stdout.decode("utf-8", "replace").strip().splitlines()
    res = json.loads(out[-1]) if out and out[-1].startswith("{") else {"error": r.stderr.decode("utf-8", "replace")[-2000:]}
    assert res.get("events", 0) > 10000, res
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
