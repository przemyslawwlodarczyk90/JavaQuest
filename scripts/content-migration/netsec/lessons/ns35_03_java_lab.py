"""Lab 35/03: usługa Spring Boot czyta alerty z Kafki, pyta o reputację i tworzy zgłoszenia.

Uruchomienie (Java 21+, w katalogu projektu javaQuest):  python -I scripts/content-migration/netsec/lessons/ns35_03_java_lab.py [--json]
Program uruchamia test Mavena w ns35_03_java_lab/. Broker Kafki działa w procesie testu, więc Docker nie jest potrzebny.
"""
import json, os, subprocess, sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).with_suffix('')
w = KAT / 'target' / 'wynik.json'
if '--ostatni' not in sys.argv or not w.exists():
    w.unlink(missing_ok=True)
    mvn = Path.cwd() / ('mvnw.cmd' if os.name == 'nt' else 'mvnw')
    r = subprocess.run([str(mvn), '-q', '-f', str(KAT / 'pom.xml'), 'test'], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode or not w.exists():
        sys.exit((r.stdout + r.stderr)[-6000:])
print(json.dumps(json.loads(w.read_text('utf-8')), ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
