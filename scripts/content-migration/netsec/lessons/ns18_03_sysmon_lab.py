"""Lab 18/03: Sysmon — konfiguracje i strojenie na nagraniach ataków.

W kontenerze python:3.13-slim: pobiera EVTX-ATTACK-SAMPLES oraz konfiguracje Sysmona: SwiftOnSecurity sysmon-config
(sysmonconfig-export.xml) i Olaf Hartong sysmon-modular (wydanie configs-a45dedb13a43: sysmonconfig.xml — domyślna, sysmonconfig-excludes-only.xml —
„wszystko poza wykluczeniami”), i uruchamia ns18_03_sysmon_lab/sysmon_sim.py: symulację filtrów każdej konfiguracji na
zdarzeniach Sysmon ze zbioru. Na hoście nie zostaje nic poza wynikiem JSON; lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns18_03_sysmon_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "python:3.13-slim"
SCRIPT = r"""
set -e
pip install -q --disable-pip-version-check --root-user-action=ignore evtx >/dev/null 2>&1
python - <<'EOF'
import urllib.request, tarfile, io
u = urllib.request.urlopen
tarfile.open(fileobj=io.BytesIO(u('https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES/archive/refs/heads/master.tar.gz').read()), mode='r:gz').extractall('/data', filter='data')
for name, url in [('swift_sysmonconfig-export.xml', 'https://raw.githubusercontent.com/SwiftOnSecurity/sysmon-config/master/sysmonconfig-export.xml'),
                  ('modular_sysmonconfig.xml', 'https://github.com/olafhartong/sysmon-modular/releases/download/configs-a45dedb13a43/sysmonconfig.xml'),
                  ('modular_excludes-only.xml', 'https://github.com/olafhartong/sysmon-modular/releases/download/configs-a45dedb13a43/sysmonconfig-excludes-only.xml')]:
    open('/cfg/' + name, 'wb').write(u(url).read())
EOF
python /lab/sysmon_sim.py /data/EVTX-ATTACK-SAMPLES-master /cfg/swift_sysmonconfig-export.xml /cfg/modular_sysmonconfig.xml /cfg/modular_excludes-only.xml
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--tmpfs", "/cfg", "-v", f"{os.path.join(HERE, 'ns18_03_sysmon_lab')}:/lab:ro", IMG,
                            "sh", "-c", "mkdir -p /cfg && sh -s"], input=SCRIPT.encode(), capture_output=True, timeout=3600)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = r.stdout.decode("utf-8", "replace").strip().splitlines()
    res = json.loads(out[-1]) if out and out[-1].startswith("{") else {"error": r.stderr.decode("utf-8", "replace")[-3000:]}
    assert res.get("sysmon_events", 0) > 1000, res
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
