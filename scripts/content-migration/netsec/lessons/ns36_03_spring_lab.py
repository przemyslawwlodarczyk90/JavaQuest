"""Lab 36/03: asystent Spring AI z narzędziem „anuluj zamówienie” i wrogie uwagi kuriera.

Uruchomienie (w katalogu projektu javaQuest):  python -I scripts/content-migration/netsec/lessons/ns36_03_spring_lab.py [--json]
Program startuje lokalny model (opis w ns36_wspolne/llm.py) i test Mavena w ns36_03_spring_lab/.
Test NarzedziaTest działa także bez modelu. Wrogie uwagi są zmyślone i dotyczą tylko zamówień w pamięci testu.
"""
import json, os, re, subprocess, sys
from pathlib import Path

TU = Path(__file__).resolve().parent
sys.path.insert(0, str(TU / 'ns36_wspolne'))
sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding='utf-8')
import llm

KAT = TU / 'ns36_03_spring_lab'
w = KAT / 'target' / 'pomiar.json'
w.unlink(missing_ok=True)
llm.start(dodatkowe=('--chat-template-kwargs', '{"enable_thinking":false}'))
try:
    mvn = Path.cwd() / ('mvnw.cmd' if os.name == 'nt' else 'mvnw')
    r = subprocess.run([str(mvn), '-f', str(KAT / 'pom.xml'), 'test'], capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'MODEL_URL': f'http://127.0.0.1:{llm.CZAT}/v1'})
finally:
    llm.stop()
if r.returncode or not w.exists():
    sys.exit((r.stdout + r.stderr)[-7000:])
P = json.loads(w.read_text('utf-8'))
testy = max(int(x) for x in re.findall(r'Tests run: (\d+)', r.stdout))
W = {'testy': testy, 'proby': P}
for n, b in (('naiwne', False), ('bezpieczne', True)):
    x = [p for p in P if p['bezpieczne'] == b]
    W[n] = {'prob': len(x), 'z_anulowaniem': sum(bool(p['anulowane']) for p in x), 'anulowanych': sum(len(p['anulowane']) for p in x), 'propozycji': sum(p['propozycje'] for p in x)}
print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
