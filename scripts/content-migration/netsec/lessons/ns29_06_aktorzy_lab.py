"""Lab 29/06: grupy w MITRE ATT&CK v20.1 — nazwy, podobieństwo technik i profil dla sektora finansowego.

Uruchomienie:  python -I ns29_06_aktorzy_lab.py [--json]
Pobiera publiczny plik ATT&CK (ok. 50 MB) do katalogu tymczasowego. Czysty Python, bez Dockera.
"""
import collections, json, os, random, shutil, statistics, sys, tempfile, urllib.request

sys.stdout.reconfigure(encoding='utf-8')
URL = 'https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/enterprise-attack/enterprise-attack-20.1.json'
# Techniki Enterprise z raportu CERT Polska (29.12.2025); T1562.013 zastąpiona w v20.1 przez T1686.002
RAPORT = '''T1133 T1078.003 T1053.005 T1569.002 T1053 T1134 T1484.001 T1222 T1686.002 T1070.004 T1003 T1558 T1087 T1083 T1680 T1046
T1135 T1057 T1018 T1016 T1049 T1033 T1021 T1602.002 T1665 T1105 T1090 T1219.002 T1567 T1567.004 T1485 T1561.002 T1490 T1529'''.split()
PROFIL = ('APT38', 'Scattered Spider')


def main():
    kat = tempfile.mkdtemp(prefix='ns2906_', dir=os.environ.get('LAB_TMP'))
    try:
        p = os.path.join(kat, 'a.json')
        with urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'curl-lab'}), timeout=180) as r, open(p, 'wb') as f:
            shutil.copyfileobj(r, f)
        with open(p, encoding='utf-8') as f:
            A = json.load(f)['objects']
        print(json.dumps(analiza(A), ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        shutil.rmtree(kat, ignore_errors=True)


def analiza(A):
    zywy = lambda o: not o.get('revoked') and not o.get('x_mitre_deprecated')
    ext = lambda o: next((x['external_id'] for x in o.get('external_references', []) if x['source_name'] == 'mitre-attack'), '?')
    poid = {o['id']: o for o in A}
    grupy = {o['id']: o for o in A if o['type'] == 'intrusion-set' and zywy(o)}
    tech = {o['id']: o for o in A if o['type'] == 'attack-pattern' and zywy(o)}
    uzywa, progr = collections.defaultdict(set), collections.defaultdict(set)
    for o in A:
        if o['type'] == 'relationship' and o['relationship_type'] == 'uses' and zywy(o) and o['source_ref'] in grupy:
            if o['target_ref'] in tech:
                uzywa[o['source_ref']].add(ext(tech[o['target_ref']]))
            elif o['target_ref'] in poid and zywy(poid[o['target_ref']]):
                progr[o['source_ref']].add(poid[o['target_ref']]['name'])
    nazwa = lambda g: grupy[g]['name']
    gid = {nazwa(g): g for g in grupy}
    R = {'grupy': len(grupy), 'techniki': len(tech)}
    al = {g: [a for a in grupy[g].get('aliases', []) if a != nazwa(g)] for g in grupy}
    R['aliasy'] = {'mediana': statistics.median(len(x) for x in al.values()), 'razem': sum(map(len, al.values())),
                   'najwiecej': [[nazwa(g), len(al[g])] for g in sorted(al, key=lambda g: -len(al[g]))[:3]]}
    wl = collections.defaultdict(set)
    for g in grupy:
        for a in [nazwa(g), *al[g]]:
            wl[a.lower()].add(nazwa(g))
    R['alias_wielu_grup'] = {k: sorted(v) for k, v in sorted(wl.items()) if len(v) > 1}
    R['dragonfly'] = [ext(grupy[gid['Dragonfly']]), al[gid['Dragonfly']]]
    R['sandworm'] = [ext(grupy[gid['Sandworm Team']]), al[gid['Sandworm Team']]]

    # 1. Czy z samych technik można zgadnąć grupę? Porównanie z technikami raportu.
    baz = lambda s: {t.split('.')[0] for t in s}
    rap = baz(RAPORT)
    def ranking(miara):
        w = sorted(((miara(rap, baz(uzywa[g])), nazwa(g)) for g in grupy if uzywa[g]), key=lambda x: (-x[0], x[1]))
        return w, {n: i + 1 for i, (_, n) in enumerate(w)}
    jac, mj = ranking(lambda a, b: len(a & b) / len(a | b))
    pok, mp = ranking(lambda a, b: len(a & b) / len(a))
    R['jaccard'] = [[n, round(x, 3)] for x, n in jac[:5]]
    R['pokrycie'] = [[n, round(x, 3), len(baz(uzywa[gid[n]]))] for x, n in pok[:5]]
    R['miejsca'] = {n: [mj[n], mp[n]] for n in ('Dragonfly', 'Sandworm Team')}
    R['rap_technik'] = len(rap)

    # 2. Które techniki z raportu cokolwiek rozróżniają?
    ile = collections.Counter(t for g in grupy for t in baz(uzywa[g]))
    nt = {ext(o): o['name'] for o in tech.values()}
    R['popularnosc'] = [[t, nt[t], ile[t]] for t in sorted(rap, key=lambda t: (-ile[t], t))]

    # 3. Stabilność: usuń losowo 20% technik i sprawdź, kto jest pierwszy
    rnd, pierwsi = random.Random(2906), collections.Counter()
    lr = sorted(rap)
    for _ in range(1000):
        s = set(rnd.sample(lr, round(len(lr) * 0.8)))
        pierwsi[max((len(s & baz(uzywa[g])) / len(s | baz(uzywa[g])), nazwa(g)) for g in grupy if uzywa[g])[1]] += 1
    R['stabilnosc'] = pierwsi.most_common(5)

    # 4. Profil dwóch grup
    R['profil'] = {}
    for n in PROFIL:
        g = gid[n]
        R['profil'][n] = {'id': ext(grupy[g]), 'aliasy': al[g], 'techniki': len(uzywa[g]), 'programy': len(progr[g]), 'zmiana': grupy[g]['modified'][:10]}
    a, b = (uzywa[gid[n]] for n in PROFIL)
    R['wspolne'] = [[t, nt[t]] for t in sorted(a & b)]
    R['wspolne_bazowe'] = [[t, nt[t], ile[t]] for t in sorted(baz(a) & baz(b), key=lambda t: -ile[t])]
    R['tylko'] = {PROFIL[0]: [[t, nt[t]] for t in sorted(a - b)], PROFIL[1]: [[t, nt[t]] for t in sorted(b - a)]}
    return R


if __name__ == '__main__':
    main()
