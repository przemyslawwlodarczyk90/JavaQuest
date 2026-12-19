"""Lab 35/04: prawdziwe TheHive 6.0.0 w jednym kontenerze, szablon sprawy „phishing” i własny analizator zgodny z Cortex.

Uruchomienie:  pip install cortexutils ; python ns35_04_hive_lab.py [--json] [--zostaw-obraz]
Potrzebny Docker i ok. 1,5 GB RAM. Dane leżą w kontenerze (BerkeleyDB i Lucene: tylko do labu). Po pracy kontener i obraz są usuwane.
Analizator działa tak, jak uruchamia go Cortex: czyta input/input.json i zapisuje output/output.json. Serwer Cortex nie jest potrzebny.
TheHive startuje z 14-dniową licencją próbną. Hasła i konta są zmyślone i dostępne tylko z 127.0.0.1.
"""
import base64, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
OBRAZ, NAZWA, PORT = 'strangebee/thehive:6.0.0', 'ns3504hive', 19000
TU = Path(__file__).with_suffix('')
B = f'http://127.0.0.1:{PORT}/api/v1'
HASLO = 'Lab-tylko-lokalnie-1'
dok = lambda *a: subprocess.run(['docker', *a], capture_output=True, text=True, encoding='utf-8', errors='replace')


def api(kto, metoda, sciezka, dane=None):
    n = {'Content-Type': 'application/json'}
    n['Authorization'] = 'Bearer ' + kto if isinstance(kto, str) else 'Basic ' + base64.b64encode(':'.join(kto).encode()).decode()
    z = urllib.request.Request(B + sciezka, json.dumps(dane).encode() if dane is not None else None, n, method=metoda)
    try:
        with urllib.request.urlopen(z, timeout=30) as r:
            t = r.read()
            return r.status, json.loads(t) if t[:1] in (b'{', b'[', b'"') else t.decode()
    except urllib.error.HTTPError as e:
        t = e.read()
        return e.code, json.loads(t) if t[:1] == b'{' else t.decode()


def start():
    dok('rm', '-f', '-v', NAZWA)
    r = dok('run', '-d', '--name', NAZWA, '-m', '2g', '-e', 'JVM_OPTS=-Xms512m -Xmx1200m', '-p', f'127.0.0.1:{PORT}:9000', OBRAZ, '--index-backend', 'lucene', '--no-cql-wait', '--no-config-cortex')
    if r.returncode:
        sys.exit(r.stderr)
    for _ in range(90):
        try:
            if api(('a', 'b'), 'GET', '/status/public')[0] == 200:
                return
        except OSError:
            pass
        time.sleep(1)
    sys.exit('TheHive nie wystartował')


def analizator(dane, tlp, typ='domain'):
    """To samo, co robi Cortex: katalog zadania z wejściem i wyjściem."""
    with tempfile.TemporaryDirectory() as k:
        (Path(k) / 'input').mkdir()
        (Path(k) / 'input/input.json').write_text(json.dumps({'data': dane, 'dataType': typ, 'tlp': tlp, 'pap': 2, 'config': {'check_tlp': True, 'max_tlp': 2, 'check_pap': True, 'max_pap': 2, 'nasze': ['javaquest.example'], 'znane_zle': ['faktury-pdf.example']}}), 'utf-8')
        subprocess.run([sys.executable, str(TU / 'podobna_domena.py'), k], capture_output=True, env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1', 'PYTHONUTF8': '1'})
        return json.loads((Path(k) / 'output/output.json').read_text('utf-8'))


ZADANIA = [('Analiza', 'Zachowaj oryginalną wiadomość (.eml)'), ('Analiza', 'Sprawdź nadawcę, domenę i linki'), ('Zakres', 'Znajdź wszystkich odbiorców'), ('Zakres', 'Sprawdź, kto kliknął i podał hasło'),
           ('Reakcja', 'Usuń wiadomość ze skrzynek'), ('Reakcja', 'Odwołaj sesje i zmień hasła'), ('Zakończenie', 'Odpowiedz zgłaszającym')]


def main():
    W, mamy = {}, bool(dok('images', '-q', OBRAZ).stdout.strip())
    t0 = time.time()
    start()
    W['start_s'] = round(time.time() - t0)
    try:
        adm = ('admin@thehive.local', 'secret')
        W['wersja'] = api(adm, 'GET', '/status')[1]['version']
        api(adm, 'POST', '/organisation', {'name': 'javaquest', 'description': 'SOC'})
        d = 'darek@javaquest.example'
        api(adm, 'POST', '/user', {'login': d, 'name': 'Darek', 'organisation': 'javaquest', 'profile': 'org-admin', 'password': HASLO})
        darek = (d, HASLO)
        s, u = api(adm, 'POST', '/user', {'login': 'playbook@javaquest.example', 'name': 'Playbook', 'organisation': 'javaquest', 'profile': 'analyst', 'type': 'Service'})
        s, robot = api(adm, 'POST', f"/user/{u['_id']}/key/renew")
        robot = robot if isinstance(robot, str) else robot['key']
        szab = {'name': 'phishing', 'displayName': 'Phishing', 'titlePrefix': '[PHISHING] ', 'severity': 2, 'tlp': 2, 'pap': 2, 'tags': ['phishing'], 'tasks': [{'title': t, 'group': g, 'order': i, 'mandatory': i in (0, 3)} for i, (g, t) in enumerate(ZADANIA)]}
        W['szablon_robot'] = api(robot, 'POST', '/caseTemplate', szab)[0]
        W['szablon_darek'] = api(darek, 'POST', '/caseTemplate', szab)[0]

        # trzy zgłoszenia; pierwsze wysłane dwa razy
        al = lambda ref, tyt, obs: {'type': 'poczta', 'source': 'skrzynka-zgloszen', 'sourceRef': ref, 'title': tyt, 'description': 'Zgłoszenie pracownika', 'severity': 2, 'observables': [{'dataType': t, 'data': v} for t, v in obs]}
        A = [al('M-1', 'Pilna faktura', [('domain', 'javaqvest.example'), ('mail', 'ksiegowosc@javaqvest.example'), ('url', 'https://javaqvest.example/logowanie')]),
             al('M-2', 'Zmiana hasła', [('domain', 'javaqvest.example'), ('mail', 'it@javaqvest.example')]), al('M-3', 'Newsletter', [('domain', 'sklep-ogrodniczy.example')])]
        odp = [api(robot, 'POST', '/alert', a) for a in (A[0], A[0], A[1], A[2])]
        W['alerty'] = [[x[0], x[1].get('sourceRef') or x[1].get('message')] for x in odp]
        a1, a2, a3 = odp[0][1], odp[2][1], odp[3][1]
        s, c = api(robot, 'POST', f"/alert/{a1['_id']}/case", {'caseTemplate': 'phishing'})
        W['sprawa'] = [s, c.get('number'), c.get('title'), c.get('severityLabel'), c.get('tlpLabel')]
        # wspólne obserwable M-2 ze sprawą
        for _ in range(20):
            s, pod = api(robot, 'POST', '/query?name=podobne', {'query': [{'_name': 'getAlert', 'idOrName': a2['_id']}, {'_name': 'similarCases'}]})
            if s == 200 and pod:
                break
            time.sleep(0.5)
        W['podobne'] = [s, len(pod) if isinstance(pod, list) else pod, [[p.get('observableCount'), p.get('similarObservableCount')] for p in pod][:2] if isinstance(pod, list) else None]
        W['scalenie'] = api(robot, 'POST', f"/alert/{a2['_id']}/merge/{c['_id']}")[0]
        W['newsletter'] = api(darek, 'PATCH', f"/alert/{a3['_id']}", {'status': 'Ignored', 'summary': 'Prawdziwy newsletter, odbiorca się zapisał'})[0]

        q = lambda kto, *kroki: api(kto, 'POST', '/query?name=lab', {'query': [{'_name': 'getCase', 'idOrName': c['_id']}, *kroki]})[1]
        obs = q(robot, {'_name': 'observables'})
        W['obserwable'] = sorted([o['dataType'], o['data']] for o in obs)
        # analizator: domena AMBER, ta sama domena RED, nasza, znana
        W['analizy'] = []
        for dom, tlp in (('javaqvest.example', 2), ('javaqvest.example', 3), ('javaquest.example', 2), ('faktury-pdf.example', 2), ('sklep-ogrodniczy.example', 2)):
            r = analizator(dom, tlp)
            W['analizy'].append([dom, tlp, r['success'], r['summary']['taxonomies'][0]['level'] if r['success'] else r['errorMessage'], r['full']['powod'] if r['success'] else ''])
        dom = next(o for o in obs if o['dataType'] == 'domain')
        W['ioc'] = api(robot, 'PATCH', f"/observable/{dom['_id']}", {'ioc': True, 'addTags': ['JavaQuest:Domena=podejrzana'], 'message': 'Różni się od javaquest.example o 1 znak'})[0]

        # próba zamknięcia przy otwartych zadaniach, potem praca i zamknięcie
        zam = {'status': 'TruePositive', 'impactStatus': 'WithImpact', 'summary': 'Dwie osoby zgłosiły wiadomość, jedna podała hasło.'}
        s, t = api(darek, 'PATCH', f"/case/{c['_id']}", zam)
        W['zamkniecie_za_wczesnie'] = [s, re.sub(r'~\d+', '~…', str(t.get('message') if isinstance(t, dict) else t))[:200]]
        zad = q(darek, {'_name': 'tasks'})
        W['zadania'] = [[z['group'], z['title'], z['mandatory'], z['status']] for z in sorted(zad, key=lambda z: z['order'])]
        for z in zad:
            api(darek, 'PATCH', f"/task/{z['_id']}", {'status': 'InProgress', 'assignee': d})
            api(darek, 'POST', f"/task/{z['_id']}/log", {'message': 'Wykonano: ' + z['title']})
            api(darek, 'PATCH', f"/task/{z['_id']}", {'status': 'Completed'})
        W['zamkniecie'] = api(darek, 'PATCH', f"/case/{c['_id']}", zam)[0]
        s, k = api(darek, 'GET', f"/case/{c['_id']}")
        W['po'] = {x: k.get(x) for x in ('status', 'stage', 'impactStatus')}
        W['miary'] = sorted(x for x in k if x.startswith('timeTo'))
        W['robot_usuwa_sprawe'] = api(robot, 'DELETE', f"/case/{c['_id']}")[0]
        W['robot_tworzy_konto'] = api(robot, 'POST', '/user', {'login': 'x@javaquest.example', 'name': 'x', 'organisation': 'javaquest', 'profile': 'org-admin'})[0]
        W['pamiec'] = dok('stats', '--no-stream', '--format', '{{.MemUsage}}', NAZWA).stdout.split('/')[0].strip()
    finally:
        dok('rm', '-f', '-v', NAZWA)
        if not mamy and '--zostaw-obraz' not in sys.argv:
            dok('rmi', OBRAZ)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
