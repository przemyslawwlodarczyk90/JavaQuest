"""Lab 30/02: stacking autostartów i procesów z 50 stacji — od długiego ogona do 2 potwierdzonych anomalii.

Uruchomienie:  python -I ns30_02_stacking_lab.py [--json | --csv katalog]
Nie potrzebuje Dockera ani pakietów. Dane są syntetyczne, wzorowane na wyjściu Autoruns i Sysmon 1.
"""
import collections, csv, hashlib, json, random, re, sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
S32, PF = 'C:\\Windows\\System32\\', 'C:\\Program Files\\'
HOSTY = ['LAP-%03d' % i for i in range(1, 51)]
GRUPA = {h: 'programiści' if i < 12 else 'finanse' if i < 22 else 'biuro' for i, h in enumerate(HOSTY)}
sha = lambda x: hashlib.sha256(x.encode()).hexdigest()[:16]


def dane():
    R = random.Random(3002)
    auto, proc, sieć = [], [], []

    def a(h, klucz, nazwa, sciezka, podpis, wersja='1', zly=0):
        auto.append({'host': h, 'klucz': klucz, 'nazwa': nazwa, 'sciezka': sciezka, 'podpis': podpis, 'sha': sha(nazwa + wersja), 'zly': zly})

    def p(h, sciezka, rodzic, podpis, ile, wersja='1', zly=0):
        for _ in range(ile):
            proc.append({'host': h, 'sciezka': sciezka, 'rodzic': rodzic, 'podpis': podpis, 'sha': sha(sciezka.split('\\')[-1] + wersja), 'zly': zly})
    UA = ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/%d.0.0.0' % v for v in (143, 144)]
    for i, h in enumerate(HOSTY):
        u = 'C:\\Users\\u%03d\\' % (i + 1)
        a(h, 'Run', 'SecurityHealth', S32 + 'SecurityHealthSystray.exe', 'Microsoft')
        a(h, 'Run', 'OneDrive', u + 'AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe', 'Microsoft', str(R.choice([25, 26])))
        a(h, 'Usługa', 'AgentEDR', PF + 'EDR\\agent.exe', 'Dostawca EDR', '7.2')
        a(h, 'Zadanie', 'PrzegladarkaUpdate{%08X}' % R.getrandbits(32), PF + 'Przegladarka\\%s\\update.exe' % R.choice(['143.0.1', '143.0.2', '144.0.0']), 'Dostawca przeglądarki', str(R.randint(1, 3)))
        if R.random() < .7:
            a(h, 'Run', 'Komunikator', u + 'AppData\\Local\\Komunikator\\app-%d.%d\\komunikator.exe' % (R.randint(4, 5), R.randint(0, 9)), 'Dostawca komunikatora', str(R.randint(1, 9)))
        if GRUPA[h] == 'programiści':
            a(h, 'Run', 'JetBrains Toolbox', u + 'AppData\\Local\\JetBrains\\Toolbox\\bin\\jetbrains-toolbox.exe', 'JetBrains')
            a(h, 'Usługa', 'Docker', PF + 'Docker\\Docker\\com.docker.service', 'Docker Inc')
        if GRUPA[h] == 'finanse':
            a(h, 'Run', 'PodpisKwalifikowany', PF + 'Podpis\\podpis.exe', 'Dostawca podpisu')
        for sc, ro, po, n in ((S32 + 'svchost.exe', 'services.exe', 'Microsoft', 60), (S32 + 'conhost.exe', 'cmd.exe', 'Microsoft', 15), ('C:\\Windows\\explorer.exe', 'userinit.exe', 'Microsoft', 1), (PF + 'Przegladarka\\przegladarka.exe', 'explorer.exe', 'Dostawca przeglądarki', 25)):
            p(h, sc, ro, po, n)
        if GRUPA[h] == 'programiści':
            p(h, u + '.jdks\\temurin-25.0.%d\\bin\\java.exe' % R.randint(1, 5), 'idea64.exe', 'Eclipse Adoptium', R.randint(5, 40), str(R.randint(1, 5)))
            p(h, u + 'AppData\\Local\\Temp\\%08x\\gradle-worker.exe' % R.getrandbits(32), 'java.exe', 'brak', 3, str(i))
        for _ in range(20):
            sieć.append({'host': h, 'ua': R.choice(UA), 'domena': R.choice(['poczta.firma.example', 'wiki.firma.example', 'wyszukiwarka.example', 'wiadomosci.example'])})
    # rzadkie, ale wyjaśnione
    for k, (h, n, sc, po) in enumerate([('LAP-003', 'Logi Options', PF + 'Logi\\options.exe', 'Logitech'), ('LAP-019', 'DrukarkaEtykiet', PF + 'Etykiety\\druk.exe', 'Dostawca drukarki'), ('LAP-027', 'Czytnik ekranu', PF + 'NVDA\\nvda.exe', 'NV Access'),
                                        ('LAP-008', 'PowerToys', PF + 'PowerToys\\PowerToys.exe', 'Microsoft'), ('LAP-033', 'SkryptKopii', 'C:\\Skrypty\\kopia.cmd', 'brak'), ('LAP-045', 'Stacja dokująca', PF + 'Dock\\dock.exe', 'Dostawca stacji')]):
        a(h, 'Run', n, sc, po)
    # ANOMALIA 1: autostart z katalogu użytkownika, bez podpisu
    a('LAP-038', 'Run', 'OneDrive Sync Helper', 'C:\\Users\\u038\\AppData\\Roaming\\odsync\\odsync.exe', 'brak', 'x', 1)
    # ANOMALIA 2: częsta nazwa, zła ścieżka i rodzic; uruchamiana co 5 minut
    p('LAP-016', 'C:\\ProgramData\\Intel\\svchost.exe', 'powershell.exe', 'brak', 288, 'x', 1)
    for _ in range(288):
        sieć.append({'host': 'LAP-016', 'ua': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/98.0.0.0', 'domena': 'telemetria-aktualizacje.example'})
    sieć.append({'host': 'LAP-027', 'ua': 'NVDA/2026.3', 'domena': 'dodatki.example'})
    for _ in range(40):
        sieć.append({'host': 'LAP-005', 'ua': 'Java-http-client/25.0.1', 'domena': 'repo.maven.example'})
    return auto, proc, sieć


def norm(s):
    """Usuwa z wartości to, co zmienia się między komputerami, ale zostawia katalog i nazwę pliku."""
    s = re.sub(r'(?i)^C:\\Users\\[^\\]+', '%USERPROFILE%', s)
    s = re.sub(r'\{[0-9A-Fa-f-]{8,}\}', '{ID}', s)
    s = re.sub(r'\\[0-9a-f]{8}\\', r'\\{LOS}\\', s)
    s = re.sub(r'\d+(\.\d+)+', '{WER}', s)
    return s.lower()


def stos(w, klucz):
    """wartość → (liczba hostów, liczba wystąpień)"""
    h, n = collections.defaultdict(set), collections.Counter()
    for x in w:
        k = klucz(x)
        h[k].add(x['host'])
        n[k] += 1
    return sorted(((len(h[k]), n[k], k) for k in h), key=lambda r: (r[0], str(r[2])))


def main():
    auto, proc, net = dane()
    if '--csv' in sys.argv:
        kat = Path(sys.argv[sys.argv.index('--csv') + 1])
        for n, w in (('autostart', auto), ('procesy', proc), ('siec', net)):
            with open(kat / (n + '.csv'), 'w', newline='', encoding='utf-8') as f:
                k = [x for x in w[0] if x != 'zly']
                c = csv.DictWriter(f, k, extrasaction='ignore')
                c.writeheader()
                c.writerows(w)
        return
    W = {'hosty': len(HOSTY), 'grupy': dict(collections.Counter(GRUPA.values())), 'autostarty': len(auto), 'procesy': len(proc)}
    sur, zn = stos(auto, lambda x: (x['nazwa'], x['sciezka'])), stos(auto, lambda x: (norm(x['nazwa']), norm(x['sciezka'])))
    og = lambda s, m=1: [r for r in s if r[0] <= m]
    W['auto_surowe'] = {'wartosci': len(sur), 'na_1_hoscie': len(og(sur))}
    W['auto_norm'] = {'wartosci': len(zn), 'na_1_hoscie': len(og(zn)), 'lista': [[h, n, *k] for h, n, k in zn]}
    po = {(norm(x['nazwa']), norm(x['sciezka'])): x for x in auto}
    W['auto_niepodpisane'] = [[po[k]['host'], po[k]['nazwa'], po[k]['sciezka']] for h, n, k in og(zn) if po[k]['podpis'] == 'brak']
    W['auto_w_profilu'] = [[po[k]['host'], po[k]['nazwa']] for h, n, k in og(zn) if k[1].startswith('%userprofile%')]
    W['proc_nazwa'] = [[h, n, k] for h, n, k in stos(proc, lambda x: x['sciezka'].split('\\')[-1])]
    ps = stos(proc, lambda x: (norm(x['sciezka']), x['rodzic']))
    W['proc_sciezka'] = [[h, n, *k] for h, n, k in ps]
    W['proc_po_wystapieniach'] = sorted(([n, h, k[0]] for h, n, k in ps))
    W['miejsce_po_wystapieniach'] = [r[2].endswith('intel\\svchost.exe') for r in W['proc_po_wystapieniach']].index(True) + 1
    W['sha_gradle'] = len({x['sha'] for x in proc if 'gradle' in x['sciezka']})
    W['ua'] = [[h, n, k] for h, n, k in stos(net, lambda x: x['ua'])]
    W['domeny'] = [[h, n, k] for h, n, k in stos(net, lambda x: x['domena'])]
    # grupa rówieśnicza: ta sama wartość może być normalna u programistów i dziwna w finansach
    g = collections.defaultdict(collections.Counter)
    for k in {(norm(x['sciezka']), x['host']) for x in auto}:
        g[k[0]][GRUPA[k[1]]] += 1
    W['po_grupach'] = {k.split('\\')[-1]: dict(v) for k, v in g.items() if k.endswith(('toolbox.exe', 'podpis.exe', 'docker.service'))}
    W['prawdziwe'] = sorted({(x['host'], norm(x['sciezka'])) for x in auto + proc if x['zly']})
    if '--json' in sys.argv:
        print(json.dumps(W, ensure_ascii=False))
    else:
        for k, v in W.items():
            print(k, json.dumps(v, ensure_ascii=False))


if __name__ == '__main__':
    main()
