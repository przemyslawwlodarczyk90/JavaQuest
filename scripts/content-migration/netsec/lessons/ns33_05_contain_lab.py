"""Lab 33/05: co przetrwa izolację kontenera? Sześć sposobów zatrzymania, dowody i odbudowa z czystego obrazu.

Uruchomienie:  python -I ns33_05_contain_lab.py [--json]     (Docker)
„Złośliwy” proces jest nieszkodliwy: raz na 0,3 s wysyła słowo TEST do sąsiedniego kontenera w sieci bez wyjścia.
"""
import hashlib, json, os, re, shutil, subprocess, sys, tarfile, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
OBRAZ, APP, P = 'python:3.13-alpine', 'ns3305-app:1', 'ns3305-'
APLIKACJA = r'''
import http.server, os
TOKEN = os.environ["TOKEN"]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        ok = self.headers.get("Authorization") == "Bearer " + TOKEN
        self.send_response(200 if self.path == "/zdrowie" or ok else 401); self.end_headers(); self.wfile.write(b"OK")
        print(self.command, self.path, self.headers.get("X-Skad", "-"), flush=True)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("0.0.0.0", 8080), H).serve_forever()
'''
C2 = r'''
import http.server
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers(); print(self.path, flush=True)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("0.0.0.0", 80), H).serve_forever()
'''
# obcy proces: plik w warstwie zapisu, plik tylko w pamięci (tmpfs) i regularny kontakt
OBCY = r'''
import os, time, urllib.request
open("/tmp/.etap1", "w").write("TEST-DYSK")
open("/dev/shm/etap2", "w").write("TEST-PAMIEC")
while True:
    try: urllib.request.urlopen("http://c2/" + os.environ["KTO"] + "/TEST", timeout=1).read()
    except OSError: pass
    time.sleep(.3)
'''


def d(*a, ok=True, t=120):
    r = subprocess.run(['docker', *a], capture_output=True, timeout=t)
    if ok and r.returncode:
        raise RuntimeError(' '.join(a)[:160] + '\n' + r.stderr.decode('utf-8', 'replace')[-900:])
    return r.stdout.decode('utf-8', 'replace').strip() if r.returncode == 0 else ('' if not ok else None)


def sprzataj():
    ids = d('ps', '-aq', '--filter', 'label=lab=ns3305', ok=False).split()
    if ids:
        d('rm', '-f', '-v', *ids, ok=False)
    for n in ('net', 'kwarantanna'):
        d('network', 'rm', P + n, ok=False)


L = ['--label', 'lab=ns3305', '--memory', '128m']
AKCJE = {'docker restart': lambda k: d('restart', '-t', '1', k), 'docker stop': lambda k: d('stop', '-t', '1', k), 'docker rm -f': lambda k: d('rm', '-f', k), 'docker pause': lambda k: d('pause', k),
         'odłączenie sieci': lambda k: d('network', 'disconnect', P + 'net', k), 'usunięcie tylko obcego procesu': lambda k: d('exec', k, 'pkill', '-f', 'OBCY')}


def scenariusz(x):
    i, (nazwa, akcja) = x
    k = P + 'a%d' % i
    d('run', '-d', *L, '--name', k, '--network', P + 'net', '-e', 'TOKEN=stary-token-LAB', '-e', 'KTO=a%d' % i, APP)
    d('exec', '-d', k, 'python', '-c', OBCY + '\n# OBCY')
    time.sleep(1.5)
    akcja(k)
    time.sleep(.8)
    il = lambda: sum(l.startswith('/a%d/' % i) for l in d('logs', P + 'c2').splitlines())
    przed = il()
    time.sleep(2)
    W = {'kontakt_trwa': il() > przed}
    ist = bool(d('ps', '-aq', '--filter', 'name=^' + k + '$', ok=False))
    W['proces'] = 'OBCY' in d('top', k, ok=False) if ist else False
    W['plik_dysk'] = '/tmp/.etap1' in d('diff', k, ok=False) if ist else False
    W['plik_pamiec'] = d('exec', k, 'cat', '/dev/shm/etap2', ok=False) == 'TEST-PAMIEC' if ist else False
    st = d('inspect', '-f', '{{.State.Status}}', k, ok=False) if ist else 'brak'
    W['stan'] = st
    W['logi'] = ist and d('inspect', '-f', '{{.LogPath}}', k, ok=False) != ''
    W['aplikacja'] = ist and st == 'running' and 'OK' in d('exec', k, 'python', '-c', 'import urllib.request as u;print(u.urlopen("http://127.0.0.1:8080/zdrowie").read().decode())', ok=False)
    return nazwa, W


def main():
    byl = bool(d('images', '-q', OBRAZ))
    t = Path(tempfile.mkdtemp(prefix='ns3305_', dir=os.environ.get('LAB_TMP')))
    sprzataj()
    try:
        (t / 'app.py').write_text(APLIKACJA, encoding='utf-8')
        (t / 'Dockerfile').write_text('FROM %s\nCOPY app.py /app.py\nCMD ["python","/app.py"]\n' % OBRAZ)
        d('build', '-q', '-t', APP, str(t), t=200)
        d('network', 'create', '--internal', P + 'net')
        d('run', '-d', *L, '--name', P + 'c2', '--network', P + 'net', '--network-alias', 'c2', OBRAZ, 'python', '-c', C2)
        time.sleep(1)
        with ThreadPoolExecutor(6) as ex:
            W = {'akcje': dict(ex.map(scenariusz, enumerate(AKCJE.items())))}
        # wzorcowa procedura: odłącz sieć → zbierz → zatrzymaj → odbuduj z nowym tokenem
        k, t0, K = P + 'dowod', time.time(), []
        d('run', '-d', *L, '--name', k, '--network', P + 'net', '-e', 'TOKEN=stary-token-LAB', '-e', 'KTO=dowod', APP)
        d('exec', '-d', k, 'python', '-c', OBCY + '\n# OBCY')
        time.sleep(1)
        krok = lambda n: K.append([n, round(time.time() - t0, 1)])
        t0 = time.time()
        d('network', 'disconnect', P + 'net', k)
        krok('sieć odłączona')
        (t / 'top.txt').write_text(d('top', k), encoding='utf-8')
        (t / 'shm.txt').write_text(d('exec', k, 'cat', '/dev/shm/etap2'))
        krok('procesy i pamięć tymczasowa zapisane')
        d('pause', k)
        (t / 'inspect.json').write_text(re.sub(r'TOKEN=[^"]+', 'TOKEN=[USUNIETO]', d('inspect', k)), encoding='utf-8')
        (t / 'diff.txt').write_text(d('diff', k), encoding='utf-8')
        (t / 'logi.txt').write_text(d('logs', k), encoding='utf-8')
        d('export', '-o', str(t / 'pliki.tar'), k)
        krok('pliki, logi i konfiguracja zapisane')
        W['dowody'] = [[p.name, p.stat().st_size, hashlib.sha256(p.read_bytes()).hexdigest()[:12]] for p in sorted(t.iterdir()) if p.name not in ('app.py', 'Dockerfile')]
        with tarfile.open(t / 'pliki.tar') as tf:
            n = set(tf.getnames())
        W['eksport'] = {'etap1': 'tmp/.etap1' in n, 'etap2_tmpfs': 'dev/shm/etap2' in n}
        ob = d('inspect', '-f', '{{.Image}}', k)
        d('run', '-d', *L, '--name', P + 'nowa', '--network', P + 'net', '-e', 'TOKEN=nowy-token-LAB', '--read-only', '--cap-drop', 'ALL', '--user', '65534', ob)
        time.sleep(1)
        z = lambda tok: d('exec', P + 'nowa', 'python', '-c', 'import urllib.request as u,urllib.error as e\nr=u.Request("http://127.0.0.1:8080/dane",headers={"Authorization":"Bearer %s"})\ntry: print(u.urlopen(r).status)\nexcept e.HTTPError as x: print(x.code)' % tok)
        W['nowa'] = {'nowy token': z('nowy-token-LAB'), 'stary token': z('stary-token-LAB'), 'ten sam obraz': d('inspect', '-f', '{{.Image}}', P + 'nowa') == ob, 'obcy plik': '/tmp/.etap1' in d('diff', P + 'nowa')}
        krok('nowa usługa działa')
        W['kroki'] = K
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        sprzataj()
        d('rmi', APP, ok=False)
        if not byl:
            d('rmi', OBRAZ, ok=False)
        shutil.rmtree(t, ignore_errors=True)


if __name__ == '__main__':
    main()
