"""Przygotowanie danych do labu 34/05: z oryginałów przypadku „Stolen Szechuan Sauce” (DFIR Madness) powstaje mały plik zdarzenia.csv.

Uruchomienie:  pip install evtx ; python przygotuj.py KATALOG
KATALOG zawiera: evtx/ (logi z DFIRArtifactMuseum, MIT), J (dziennik USN), szech_mft_87111 (rekord $MFT), pcap.zip (case001-pcap.zip ze strony dfirmadness.com).
Z zapisu ruchu czytane są tylko nagłówki pakietów; program niczego z niego nie wyciąga ani nie uruchamia.
Czas w pliku wynikowym jest surowy, czyli taki, jaki zapisało źródło.
"""
import csv, json, os, struct, sys, zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

if os.environ.get('LAB_PY34'):
    sys.path.insert(0, os.environ['LAB_PY34'])
sys.stdout.reconfigure(encoding='utf-8')
from evtx import PyEvtxParser

K = Path(sys.argv[1])
OD, DO = '2020-09-19T03:15', '2020-09-19T04:05'
W = []
dodaj = lambda t, zrodlo, host, opis: W.append((t[:23], zrodlo, host, opis))
okr = lambda v: (datetime(1601, 1, 1) + timedelta(microseconds=v // 10)).isoformat(timespec='milliseconds')


def logi():
    for plik in ('Security.evtx', 'System.evtx', 'Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx'):
        for r in PyEvtxParser(str(K / 'evtx' / plik)).records_json():
            e = json.loads(r['data'])['Event']
            s = e['System']
            i = s['EventID']['#text'] if isinstance(s['EventID'], dict) else s['EventID']
            t = s['TimeCreated']['#attributes']['SystemTime']
            if not OD <= t < DO:
                continue
            d = e.get('EventData') or {}
            x = (e.get('UserData') or {}).get('EventXML', {})
            if plik[0:3] == 'Sec' and i == 4625:
                dodaj(t, 'Security', 'DC01', f"4625 nieudane logowanie {d['TargetUserName']} z komputera {d['WorkstationName']}")
            elif plik[0:3] == 'Sec' and i == 4624 and d.get('LogonType') == 10:
                dodaj(t, 'Security', 'DC01', f"4624 logowanie RDP {d['TargetUserName']} z {d['IpAddress']}")
            elif plik[0:3] == 'Sys' and i == 7045:
                dodaj(t, 'System', 'DC01', f"7045 nowa usługa {d['ServiceName']}: {d['ImagePath']}")
            elif plik[0:3] == 'Mic' and i in (21, 24):
                dodaj(t, 'RDP', 'DC01', f"{i} sesja {'rozpoczęta' if i == 21 else 'rozłączona'} z {x['Address']}")


def usn():
    b, i = (K / 'J').read_bytes(), 0
    while i + 60 < len(b):
        l, wer = struct.unpack_from('<IH', b, i)
        if not 60 <= l <= 2048 or wer != 2:
            i += 8
            continue
        t, p = struct.unpack_from('<QI', b, i + 32)
        n, o = struct.unpack_from('<HH', b, i + 56)
        nazwa = b[i + o:i + o + n].decode('utf-16le', 'replace')
        i += (l + 7) & ~7
        z = p & 0x7fffffff
        if p >> 31 and not (z & 0x2000 and nazwa in ('coreupdater.exe', 'Secret.zip', 'Beth_Secret.txt', '$RU2L112.txt')) and not (z & 0x200 and nazwa == 'Secret.zip') and not (z & 0x8000 and nazwa == 'Beth_Secret.txt'):
            continue
        if not p >> 31 or not OD <= okr(t) < DO:
            continue
        dodaj(okr(t), 'USN', 'DC01', ('nowa nazwa ' if z & 0x2000 else 'skasowano ' if z & 0x200 else 'zmiana dat lub atrybutów ') + nazwa)


def mft():
    r = bytearray((K / 'szech_mft_87111').read_bytes())
    uo, = struct.unpack_from('<H', r, 4)
    for k in (1, 2):
        r[k * 512 - 2:k * 512] = r[uo + 2 * k:uo + 2 * k + 2]
    a, = struct.unpack_from('<H', r, 20)
    si = fn = None
    while a + 24 <= 1024:
        t, l = struct.unpack_from('<II', r, a)
        if t == 0xffffffff or l < 24:
            break
        c = a + struct.unpack_from('<H', r, a + 20)[0]
        if t == 0x10:
            si, = struct.unpack_from('<Q', r, c)
        if t == 0x30:
            fn, = struct.unpack_from('<Q', r, c + 8)
        a += l
    dodaj(okr(si), 'MFT $SI', 'DC01', 'utworzono Beth_Secret.txt (data widoczna w Windows)')
    dodaj(okr(fn), 'MFT $FN', 'DC01', 'utworzono Beth_Secret.txt (data przy nazwie)')


def pakiety(f):
    res = []
    while True:
        q = f.read(8)
        if len(q) < 8:
            return
        typ, l = struct.unpack('<II', q)
        b = f.read(l - 8)
        if typ == 1:                                     # opis interfejsu: odczytaj dokładność czasu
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
    z = zipfile.ZipFile(K / 'pcap.zip')
    S, P = {}, []                # S: klucz połączenia -> bieżące połączenie; nowy SYN zaczyna nowe, bo porty się powtarzają
    iso = lambda t: datetime.fromtimestamp(t, timezone.utc).replace(tzinfo=None).isoformat(timespec='milliseconds')
    for t, b in pakiety(z.open('case001.pcap')):
        if b[12:14] != b'\x08\x00' or b[23] != 6:
            continue
        ih = (b[14] & 15) * 4
        i = 14 + ih
        a, d = '.'.join(map(str, b[26:30])), '.'.join(map(str, b[30:34]))
        if not ({a, d} & {'194.61.24.102', '203.78.103.109'}):
            continue
        sp, dp = struct.unpack_from('>HH', b, i)
        if b[i + 13] & 18 == 2:
            x = S[(a, sp, d, dp)] = {'t': t, 'a': a, 'd': d, 'dp': dp, 'wys': 0, 'odb': 0, 'koniec': t}
            P.append(x)
        ile = struct.unpack_from('>H', b, 16)[0] - ih - (b[i + 12] >> 4) * 4
        if x := S.get((a, sp, d, dp)):
            x['wys'], x['koniec'] = x['wys'] + ile, t
        elif x := S.get((d, dp, a, sp)):
            x['odb'], x['koniec'] = x['odb'] + ile, t
    rdp = [x for x in P if x['dp'] == 3389 and x['a'] == '194.61.24.102']
    dodaj(iso(rdp[0]['t']), 'PCAP', 'sieć', f'pierwsza z {len(rdp)} prób połączenia z RDP z 194.61.24.102')
    h = {'10.42.85.10': 'DC01', '10.42.85.115': 'DESKTOP'}
    for x in P:
        t = iso(x['t'])
        if x['wys'] + x['odb'] < (50000 if x['dp'] == 3389 else 1) or not '2020-09-19T02:15' <= t < '2020-09-19T03:05':
            continue
        n = f"{h.get(x['a'], x['a'])} -> {h.get(x['d'], x['d'])}:{x['dp']}"
        dodaj(t, 'PCAP', 'sieć', f"połączenie {n}, wysłano {x['wys']}, odebrano {x['odb']} bajtów")
        if x['koniec'] - x['t'] > 60 and iso(x['koniec']) < '2020-09-19T04':
            dodaj(iso(x['koniec']), 'PCAP', 'sieć', f'ostatni pakiet {n} (start {t[11:19]})')


logi()
usn()
mft()
siec()
with open(Path(__file__).with_name('zdarzenia.csv'), 'w', encoding='utf-8', newline='\n') as f:
    c = csv.writer(f, lineterminator='\n')
    c.writerow(['czas_surowy_utc', 'zrodlo', 'host', 'opis'])
    c.writerows(sorted(W))
print(len(W), 'zdarzeń')
