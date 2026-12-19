"""Lab 35/02: Python dla analityka SOC na prawdziwym logu OpenSSH (2000 wierszy, 10 grudnia, LabSZ).

Uruchomienie:  pip install pandas ioc-fanger ; python ns35_02_python_lab.py [--json]
Log: https://github.com/logpai/loghub (OpenSSH_2k.log, do badań i nauki; autorzy: Zhu i in., ISSRE 2023). Program pobiera go do LAB_PROBKI (domyślnie ./probki35).
Log nie ma roku; rok 2017 w programie jest umową. Adresy w wyniku są zapisane bezpiecznie (defang).
"""
import ipaddress, json, os, re, statistics, sys, time, urllib.request
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

if os.environ.get('LAB_PY35'):
    sys.path.insert(0, os.environ['LAB_PY35'])
sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(os.environ.get('LAB_PROBKI', 'probki35'))
URL = 'https://raw.githubusercontent.com/logpai/loghub/master/OpenSSH/OpenSSH_2k.log'
NAGLOWEK = re.compile(r'(?P<czas>\w{3} [ \d]\d \d\d:\d\d:\d\d) (?P<host>\S+) sshd\[(?P<pid>\d+)\]: (?P<tresc>.*)')
POWTORKA = re.compile(r'message repeated (\d+) times: \[ (.*)\]$')
PROBA = re.compile(r'(?P<wynik>Failed|Accepted) (?P<metoda>\S+) for (?P<obcy>invalid user )?(?P<konto>.*) from (?P<ip>\S+) port (?P<port>\d+) ssh2$')
defang = lambda s: s.replace('.', '[.]')


def wiersze():
    p = KAT / 'OpenSSH_2k.log'
    if not p.exists():
        KAT.mkdir(parents=True, exist_ok=True)
        p.write_bytes(urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'curl-lab'}), timeout=60).read())
    return p.read_text(encoding='utf-8', errors='replace').splitlines()


def naiwnie(L):
    """Typowy pierwszy skrypt: podziel po spacji i weź pola po numerze."""
    c, konta = Counter(), Counter()
    for w in L:
        if 'Failed password' in w:
            p = w.split()
            c[p[10]] += 1
            konta[p[8]] += 1
    return c, konta


def parsuj(L):
    P, inne, zle = [], Counter(), []
    for nr, w in enumerate(L, 1):
        m = NAGLOWEK.fullmatch(w)
        if not m:
            zle.append(nr)
            continue
        tresc, ile = m['tresc'], 1
        if r := POWTORKA.fullmatch(tresc):
            ile, tresc = int(r[1]), r[2]
        if p := PROBA.fullmatch(tresc):
            P.append({'nr': nr, 'czas': datetime.strptime('2017 ' + m['czas'], '%Y %b %d %H:%M:%S'), 'pid': m['pid'], 'ile': ile, 'wynik': p['wynik'], 'metoda': p['metoda'], 'nieznane': bool(p['obcy']), 'konto': p['konto'], 'ip': p['ip']})
        else:
            inne[re.sub(r'\d+', 'N', tresc)[:40]] += ile
    return P, inne, zle


def main():
    L = wiersze()
    W = {'wierszy': len(L), 'pierwszy': L[0][:15], 'ostatni': L[-1][:15]}
    c, konta = naiwnie(L)
    P, inne, zle = parsuj(L)
    N = [p for p in P if p['wynik'] == 'Failed']
    W['naiwnie'] = {'prob': sum(c.values()), 'zrodla': [[defang(k), v] for k, v in c.most_common(4)], 'konta': konta.most_common(4), 'nie_adresy': sum(v for k, v in c.items() if not re.fullmatch(r'[\d.]+', k))}
    W['dobrze'] = {'prob': sum(p['ile'] for p in N), 'wpisow': len(N), 'haslem': sum(p['ile'] for p in N if p['metoda'] == 'password'), 'nie_pasuje': len(zle), 'inne_wiersze': sum(inne.values())}
    z, k = Counter(), Counter()
    for p in N:
        z[p['ip']] += p['ile']
        k[p['konto']] += p['ile']
    W['zrodel'], W['top'], W['konta'] = len(z), [[defang(a), b] for a, b in z.most_common(6)], k.most_common(6)
    W['powtorki'] = [[p['nr'], p['ile'], defang(p['ip'])] for p in P if p['ile'] > 1]
    W['dziwne_konta'] = sorted({p['konto'] for p in N if p['konto'] != p['konto'].strip() or not p['konto'].isprintable() or ' ' in p['konto'] or not p['konto']})
    # udane logowanie i jego wcześniejsze błędy
    W['udane'] = [[p['czas'].strftime('%H:%M:%S'), p['konto'], p['metoda'], defang(p['ip']), sum(q['ile'] for q in N if q['ip'] == p['ip'] and q['czas'] < p['czas'])] for p in P if p['wynik'] == 'Accepted']
    # rozkład: mediana i MAD zamiast średniej
    v = sorted(z.values())
    med = statistics.median(v)
    mad = statistics.median(abs(x - med) for x in v)
    sr, od = statistics.mean(v), statistics.pstdev(v)
    W['stat'] = {'mediana': med, 'mad': mad, 'srednia': round(sr, 1), 'odch': round(od, 1), 'prog_srednia': round(sr + 3 * od, 1), 'prog_mad': round(med + 3.5 * 1.4826 * mad, 1), 'ponad_srednia': sum(x > sr + 3 * od for x in v), 'ponad_mad': sum(x > med + 3.5 * 1.4826 * mad for x in v)}
    # wiele kont z jednego adresu
    ko = defaultdict(set)
    for p in N:
        ko[p['ip']].add(p['konto'])
    W['rozne_konta'] = [[defang(a), len(s), z[a]] for a, s in sorted(ko.items(), key=lambda x: -len(x[1]))[:4]]
    W['tempo'] = []
    for a, _ in z.most_common(3):
        t = [p['czas'] for p in N if p['ip'] == a]
        W['tempo'].append([defang(a), t[0].strftime('%H:%M:%S'), t[-1].strftime('%H:%M:%S'), round(z[a] / max((t[-1] - t[0]).total_seconds() / 60, 1), 1)])
    W['klient_java'] = sum('com.jcraft.jsch' in w for w in L)
    # pandas: ta sama tabela
    import pandas as pd
    t0 = time.perf_counter()
    df = pd.DataFrame(N)
    g = df.groupby('ip').agg(prob=('ile', 'sum'), kont=('konto', 'nunique'), od=('czas', 'min'), do=('czas', 'max')).sort_values('prob', ascending=False)
    W['pandas'] = {'wersja': pd.__version__, 'zgodne': g['prob'].to_dict() == dict(z), 'godziny': {str(h): int(n) for h, n in df.groupby(df['czas'].dt.hour)['ile'].sum().items()}}
    # zapis IoC
    import ioc_fanger
    S = ['http://zly.example/a.exe', 'admin@zly.example', '203.0.113.7', 'https://zly.example/?u=http://dobry.example']
    W['fanger'] = [[s, ioc_fanger.defang(s), ioc_fanger.fang(ioc_fanger.defang(s)) == s] for s in S]
    T = 'Zobacz hxxps://zly[.]example/x oraz 203.0.113[.]7, wersja 10.2.0.1 i 999.1.1.1.'
    f = ioc_fanger.fang(T)
    kand = re.findall(r'(?<![\d.])\d{1,3}(?:\.\d{1,3}){3}(?![\d.]*\d)', f)

    def rodzaj(x):
        try:
            return 'prywatny' if ipaddress.ip_address(x) in ipaddress.ip_network('10.0.0.0/8') else 'adres'
        except ValueError:
            return 'to nie adres'
    W['ekstrakcja'] = [f, [[x, rodzaj(x)] for x in kand]]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1, default=str))


if __name__ == '__main__':
    main()
