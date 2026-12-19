"""Przygotowanie dowodów do labu 34/10 z publicznego przypadku „Stolen Szechuan Sauce” (DFIR Madness, case001).

Uruchomienie:  pip install regipy ; python przygotuj.py KATALOG
KATALOG zawiera:
  case001-pcap.zip                                     zapis ruchu (151 MB)
  x_DC01-ProtectedFiles/, x_DESKTOP-SDN1RPT-Protected%20Files/    rozpakowane rejestry
  out/NAZWA.WTYCZKA.csv                                wyniki Volatility 3 (-r csv): DC i PC; pslist, netscan, malfind
Z ruchu czytane są nagłówki i skrót pobranego pliku. Program niczego nie zapisuje na dysk ani nie uruchamia.
Czas w dowody.csv jest surowy; strefa to UTC według zegara danego źródła.
"""
import collections, csv, hashlib, os, struct, sys, zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

if os.environ.get('LAB_PY34'):
    sys.path.insert(0, os.environ['LAB_PY34'])
sys.stdout.reconfigure(encoding='utf-8')
K, TU = Path(sys.argv[1]), Path(__file__).resolve().parent
OBRAZ = {'DC01': '2020-09-19T04:39:59', 'DESKTOP': '2020-09-19T05:10:39'}     # SystemTime z windows.info
H = {'10.42.85.10': 'DC01', '10.42.85.115': 'DESKTOP'}
Z, C2 = '194.61.24.102', '203.78.103.109'
W = []
dodaj = lambda t, z, h, o: W.append((t[:23], z, h, o))
iso = lambda t: datetime.fromtimestamp(t, timezone.utc).replace(tzinfo=None).isoformat(timespec='milliseconds')


def pakiety(f):
    res = []
    while len(q := f.read(8)) == 8:
        typ, l = struct.unpack('<II', q)
        b = f.read(l - 8)
        if typ == 1:
            o, r = 8, 1e6
            while o + 4 <= len(b) - 4:
                c, m = struct.unpack_from('<HH', b, o)
                if c == 0:
                    break
                if c == 9:
                    r = 10 ** b[o + 4] if b[o + 4] < 128 else 2 ** (b[o + 4] & 127)
                o += 4 + (m + 3 & ~3)
            res.append(r)
        elif typ == 6:
            i, hi, lo, c, _ = struct.unpack_from('<5I', b)
            yield ((hi << 32) | lo) / res[i], b[20:20 + c]


def siec():
    P, HT, SEK, RDP, kon = {}, {}, collections.Counter(), None, 0
    for t, b in pakiety(zipfile.ZipFile(K / 'case001-pcap.zip').open('case001.pcap')):
        kon = t
        if len(b) < 40 or b[12:14] != b'\x08\x00' or b[23] != 6:
            continue
        ih = (b[14] & 15) * 4
        i = 14 + ih
        a, d = '.'.join(map(str, b[26:30])), '.'.join(map(str, b[30:34]))
        sp, dp = struct.unpack_from('>HH', b, i)
        off = (b[i + 12] >> 4) * 4
        ile = struct.unpack_from('>H', b, 16)[0] - ih - off
        if a in H and d in H and dp == 3389 and not RDP:
            RDP = t
        if a == Z and sp == 80 and ile:
            HT.setdefault((d, dp), [t, {}])[1][struct.unpack_from('>I', b, i + 4)[0]] = b[i + off:i + off + ile]
        if d == C2 or a == C2:
            k = (a, sp) if d == C2 else (d, dp)
            x = P.setdefault(k, [t, t, False])
            x[1], x[2] = t, x[2] or bool(b[i + 13] & 4)
            if d == C2 and ile:
                SEK[(H[a], sp, int(t))] += ile
    dodaj(iso(RDP), 'PCAP', 'sieć', 'pierwsze połączenie DC01 -> DESKTOP:3389')
    for (d, _), (t, v) in HT.items():
        _, _, c = b''.join(v[q] for q in sorted(v)).partition(b'\r\n\r\n')
        if len(c) > 1000:
            dodaj(iso(t), 'PCAP', 'sieć', f'pobrany plik coreupdater.exe -> {H[d]}, {len(c)} bajtów, MD5 {hashlib.md5(c).hexdigest()}')
    for (a, p), (od, do, rst) in P.items():
        dodaj(iso(od), 'C2', 'sieć', f'początek sesji {H[a]}:{p} -> {C2}:443')
        dodaj(iso(do), 'C2', 'sieć', f"{'zerwana (RST)' if rst else 'nadal otwarta'} sesja {H[a]}:{p} -> {C2}:443")
    for (h, p, s), n in SEK.items():
        dodaj(iso(s), 'C2 BAJTY', 'sieć', f'{h}:{p} wysłał {n}')
    dodaj(iso(kon), 'PCAP', 'sieć', 'koniec zapisu ruchu')


def rejestr():
    from regipy.registry import RegistryHive
    czas = lambda v: (datetime(1601, 1, 1) + timedelta(microseconds=v // 10)).isoformat(timespec='milliseconds')
    for h, d in (('DC01', 'x_DC01-ProtectedFiles/Protected'), ('DESKTOP', 'x_DESKTOP-SDN1RPT-Protected%20Files/Protected Files')):
        s, o = RegistryHive(str(K / d / 'system')), RegistryHive(str(K / d / 'software'))
        k = s.get_key('\\ControlSet001\\Services\\coreupdater')
        dodaj(czas(k.header.last_modified), 'REJESTR', h, f"usługa coreupdater, Start={next(v.value for v in k.iter_values() if v.name == 'Start')}, LocalSystem")
        k = o.get_key('\\Microsoft\\Windows\\CurrentVersion\\Run')
        if any(v.name == 'coreupdate' for v in k.iter_values()):
            dodaj(czas(k.header.last_modified), 'REJESTR', h, 'klucz Run zmieniony; wpis coreupdate uruchamia PowerShell z ukrytym kodem z rejestru')
        k = s.get_key('\\ControlSet001\\Control\\TimeZoneInformation')
        v = {x.name: x.value for x in k.iter_values()}
        dodaj(OBRAZ[h], 'REJESTR', h, f"strefa {v['TimeZoneKeyName']}, ActiveTimeBias={v['ActiveTimeBias']} min")


def pamiec():
    for h, n in (('DC01', 'DC'), ('DESKTOP', 'PC')):
        dodaj(OBRAZ[h], 'PAMIĘĆ', h, 'wykonano obraz pamięci')
        cz = lambda p: csv.DictReader(open(K / f'out/{n}.{p}.csv', encoding='utf-8'))
        for r in cz('pslist'):
            t = lambda x: r[x][:19].replace(' ', 'T')
            if r['ImageFileName'].startswith(('coreupd', 'spoolsv', 'FTK', 'powershell', 'explorer', 'userinit')):
                dodaj(t('CreateTime'), 'PAMIĘĆ', h, f"start procesu {r['ImageFileName']} PID {r['PID']} rodzic {r['PPID']}" + (f", koniec {t('ExitTime')[11:]}" if r['ExitTime'][:1] == '2' else ''))
        for x in sorted({(r['LocalPort'], r['State'], r['Owner'], r['PID']) for r in cz('netscan') if r['ForeignAddr'] == C2}):
            dodaj(OBRAZ[h], 'PAMIĘĆ', h, f'połączenie {x[1]} z portu {x[0]} do {C2}:443, proces {x[2]} PID {x[3]}')
        for r in cz('malfind'):
            if (r.get('CommitCharge') or '').isdigit() and int(r['CommitCharge']) in (36, 57, 107) and r['Process'].startswith(('spoolsv', 'powershell')):
                dodaj(OBRAZ[h], 'PAMIĘĆ', h, f"obszar RWX bez pliku, {r['CommitCharge']} stron, proces {r['Process']} PID {r['PID']}")


siec()
rejestr()
pamiec()
dodaj('2020-09-19T04:39:59.000', 'MFT', 'DC01', 'utworzono ad_driver.sys w katalogu Temp administratora')
for n, b in (('PortalGunPlans.txt', 143), ('NoJerry.txt', 25), ('Szechuan Sauce.txt', 478), ('SECRET_beth.txt', 28)):
    dodaj('2020-09-19T03:32:39.000', 'MFT', 'DC01', f'plik w FileShare\\Secret: {n}, {b} bajtów')
for t, n in (('03:31:50.969', 'NoJerry'), ('03:32:02.281', 'PortalGunPlans'), ('03:32:13.141', 'SECRET_beth'), ('03:32:21.500', 'Szechuan Sauce')):
    dodaj('2020-09-19T' + t, 'USN', 'DC01', f'nowy skrót ostatnio otwartych: {n}.lnk')
dodaj(OBRAZ['DESKTOP'], 'PAMIĘĆ', 'DESKTOP', 'napis C:\\Users\\mortysmith\\Documents\\loot.zip')
# z windows.getsids oraz z plików autorunsc-citadel-dc01.csv i autoruns-desktop-sdn1rpt.csv
dodaj(OBRAZ['DESKTOP'], 'PAMIĘĆ', 'DESKTOP', 'powershell.exe PID 3316 działa jako ricksanchez, członek grupy Domain Admins')
for h in OBRAZ:
    dodaj(OBRAZ[h], 'AUTORUNS', h, 'C:\\Windows\\System32\\coreupdater.exe, MD5 eed41b4500e473f97c50c7385ef5e374')
B = [tuple(r) for r in csv.reader(open(TU.parent / 'ns34_05_timeline_lab/zdarzenia.csv', encoding='utf-8'))][1:]
W += [x for x in B if 'DC01 -> 203' not in x[3]]
with open(TU / 'dowody.csv', 'w', encoding='utf-8', newline='\n') as f:
    c = csv.writer(f, lineterminator='\n')
    c.writerow(['czas_surowy_utc', 'zrodlo', 'host', 'opis'])
    c.writerows(sorted(W))
print(len(W), 'wierszy')
