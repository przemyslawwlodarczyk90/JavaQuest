"""Pobiera publiczne dane o bibliotekach: OpenSSF Scorecard (api.scorecard.dev) i deps.dev (wersje, ostrzeżenia, daty). Zapisuje migawkę dane.json.
Uruchomienie:  python -I pobierz.py
"""
import json, re, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
B = [('org.springframework.boot:spring-boot', 'github.com/spring-projects/spring-boot', None), ('org.apache.logging.log4j:log4j-core', 'github.com/apache/logging-log4j2', '2.14.1'), ('org.postgresql:postgresql', 'github.com/pgjdbc/pgjdbc', None),
     ('com.fasterxml.jackson.core:jackson-databind', 'github.com/FasterXML/jackson-databind', None), ('com.jcraft:jsch', None, None), ('com.github.mwiede:jsch', 'github.com/mwiede/jsch', None), ('com.alibaba:fastjson', 'github.com/alibaba/fastjson', None), ('log4j:log4j', None, None)]


def g(u):
    """curl korzysta z certyfikatów systemu i sam pobiera brakujące ogniwo łańcucha; weryfikacja TLS pozostaje włączona."""
    r = subprocess.run(['curl', '-sS', '--fail-with-body', '-m', '40', '-A', 'curl-lab', u], capture_output=True)
    return json.loads(r.stdout) if r.returncode == 0 else {'blad': r.returncode}


def jeden(x):
    p, repo, wer = x
    k = 'https://api.deps.dev/v3/systems/maven/packages/' + urllib.parse.quote(p, safe='')
    v = [w for w in g(k).get('versions', []) if w.get('publishedAt')]
    stabilne = [w for w in v if not any(s in w['versionKey']['version'].lower() for s in ('rc', 'alpha', 'beta', '-m', 'sec', 'snapshot'))]
    ost = max(stabilne or v, key=lambda w: w['publishedAt'])
    num = lambda w: [int(x) for x in re.findall(r'\d+', w['versionKey']['version'])]
    naj = max((w for w in stabilne or v if re.fullmatch(r'[\d.]+(\.(jre8|RELEASE|Final))?', w['versionKey']['version']) and num(w)[0] < 1000), key=num)
    nr = wer or ost['versionKey']['version']
    s = g(f'{k}/versions/{urllib.parse.quote(nr, safe="")}')
    sc = g('https://api.scorecard.dev/projects/' + repo) if repo else {}
    return {'pakiet': p, 'wersja': nr, 'ostatnia': ost['versionKey']['version'], 'najwyzsza': naj['versionKey']['version'], 'data_ostatniej': ost['publishedAt'][:10], 'wersji': len(v), 'ostrzezenia': [a['id'] for a in s.get('advisoryKeys', [])], 'licencje': s.get('licenses', []),
            'scorecard': sc.get('score'), 'data_oceny': (sc.get('date') or '')[:10], 'testy': {c['name']: c['score'] for c in sc.get('checks', [])}}


with ThreadPoolExecutor(8) as ex:
    D = list(ex.map(jeden, B))
Path(__file__).with_name('dane.json').write_text(json.dumps(D, ensure_ascii=False, indent=1), 'utf-8')
for d in D:
    print(d['pakiet'], d['wersja'], d['ostatnia'], d['data_ostatniej'], d['wersji'], d['najwyzsza'], 'ostrz', d['ostrzezenia'], d['licencje'], 'SC', d['scorecard'], d['data_oceny'], {k: v for k, v in d['testy'].items() if k in ('Maintained', 'Branch-Protection', 'Code-Review', 'Vulnerabilities', 'Signed-Releases', 'Dangerous-Workflow')})
