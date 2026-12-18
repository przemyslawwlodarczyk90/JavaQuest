"""Lab 34/03: co naprawdę dowodzi uruchomienia programu? Prefetch, Amcache, Shimcache i UserAssist na publicznych próbkach.

Uruchomienie:  pip install regipy ; python ns34_03_exec_lab.py [--json]
Próbki (licencja MIT) pochodzą z repozytoriów testowych Erica Zimmermana i są pobierane do LAB_PROBKI (domyślnie ./probki34).
Program tylko czyta pliki. Dekoder Xpress Huffman pozwala czytać Prefetch Windows 10 także poza Windows.
"""
import codecs, gzip, json, os, struct, sys, urllib.request
from collections import Counter
from datetime import datetime, timedelta
from pathlib import Path

if os.environ.get('LAB_PY34'):
    sys.path.insert(0, os.environ['LAB_PY34'])
sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(os.environ.get('LAB_PROBKI', 'probki34'))
G = 'https://raw.githubusercontent.com/EricZimmerman/'
AM = G + 'AmcacheParser/master/AmcacheParser.Test/TestFiles/DFIRArtifactMuseum/'
PF = G + 'Prefetch/master/Prefetch.Test/TestFiles/'
ZRODLA = {'apt.hve': AM + 'Win10/APTSimulatorVM/Amcache.hve.gz', 'apt.hve.LOG1': AM + 'Win10/APTSimulatorVM/Amcache.hve.LOG1.gz', 'apt.hve.LOG2': AM + 'Win10/APTSimulatorVM/Amcache.hve.LOG2.gz',
          'szech.hve': AM + 'Win2012R2/StolenSzechuan/Amcache.hve.gz', 'shim10.bin': G + 'AppCompatCacheParser/master/AppCompatCacheParserTest/TestFiles/Win10Creators.bin', 'ntuser.dat': G + 'Registry/master/Registry.Test/Hives/NTUSER.DAT',
          'Win7_PING.EXE-B29F6629.pf': PF + 'Win7/PING.EXE-B29F6629.pf', 'Win7_CMD.EXE-4A81B364.pf': PF + 'Win7/CMD.EXE-4A81B364.pf', 'Win10_CMD.EXE-D269B812.pf': PF + 'Win10/CMD.EXE-D269B812.pf', 'Win10_CHROME.EXE-B3BA7868.pf': PF + 'Win10/CHROME.EXE-B3BA7868.pf'}
czas = lambda v: (datetime(1601, 1, 1) + timedelta(microseconds=v // 10)).isoformat(timespec='seconds') if v else '-'


def pobierz():
    KAT.mkdir(parents=True, exist_ok=True)
    for n, u in ZRODLA.items():
        if not (KAT / n).exists():
            b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl-lab'}), timeout=60).read()
            (KAT / n).write_bytes(gzip.decompress(b) if u.endswith('.gz') else b)


def xpress_huffman(b, rozmiar):
    """MS-XCA 2.2: bloki po 64 KB, każdy z 256-bajtową tablicą długości kodów."""
    out, p = bytearray(), 0
    while len(out) < rozmiar:
        dl = [x for c in b[p:p + 256] for x in (c & 15, c >> 4)]
        p += 256
        tab, poz = [0] * 32768, 0
        for d in range(1, 16):
            for s in range(512):
                if dl[s] == d:
                    n = 1 << (15 - d)
                    tab[poz:poz + n] = [s] * n
                    poz += n
        w = lambda i: struct.unpack_from('<H', b, i)[0] if i + 2 <= len(b) else 0
        bity, ile, p = (w(p) << 16) | w(p + 2), 16, p + 4
        koniec = len(out) + 65536
        while len(out) < koniec and len(out) < rozmiar:
            s = tab[bity >> 17]
            bity, ile = (bity << dl[s]) & 0xffffffff, ile - dl[s]
            if ile < 0:
                bity, p, ile = bity | (w(p) << -ile), p + 2, ile + 16
            if s < 256:
                out.append(s)
                continue
            s -= 256
            m, o = s & 15, s >> 4
            if m == 15:
                m = b[p]
                p += 1
                if m == 255:
                    m = w(p)
                    p += 2
                else:
                    m += 15
            m += 3
            od = (1 << o) + ((bity >> (32 - o)) if o else 0)
            bity, ile = (bity << o) & 0xffffffff, ile - o
            if ile < 0:
                bity, p, ile = bity | (w(p) << -ile), p + 2, ile + 16
            for _ in range(m):
                out.append(out[-od])
    return bytes(out[:rozmiar])


def prefetch(n):
    b = (KAT / n).read_bytes()
    spak = b[:3] == b'MAM'
    if spak:
        b = xpress_huffman(b[8:], struct.unpack_from('<I', b, 4)[0])
    wer, sig = struct.unpack_from('<I4s', b)
    if sig != b'SCCA':
        raise ValueError('to nie jest Prefetch: ' + n)
    u = lambda i: struct.unpack_from('<I', b, i)[0]
    ile = 1 if wer == 23 else 8
    licznik = u(152) if wer == 23 else u(200 if u(84) == 296 else 208)
    czasy = [czas(x) for x in struct.unpack_from('<%dQ' % ile, b, 128) if x]
    pliki = [x for x in b[u(100):u(100) + u(104)].decode('utf-16le').split('\0') if x]
    return {'plik': n, 'wersja': wer, 'spakowany': spak, 'program': b[16:76].decode('utf-16le').split('\0')[0], 'skrot_sciezki': '%08X' % u(76), 'uruchomien': licznik, 'czasy': czasy, 'plikow': len(pliki), 'sciezka': next((x for x in pliki if x.upper().endswith('\\' + b[16:76].decode('utf-16le').split('\0')[0].upper())), '-')}


def amcache():
    from regipy.recovery import apply_transaction_logs
    from regipy.registry import RegistryHive
    W = {}
    cel = KAT / 'apt.odtworzony'
    _, ile = apply_transaction_logs(str(KAT / 'apt.hve'), str(KAT / 'apt.hve.LOG1'), secondary_log_path=str(KAT / 'apt.hve.LOG2'), restored_hive_path=str(cel))
    licz = {}
    for nazwa, p in (('bez_logow', KAT / 'apt.hve'), ('z_logami', cel)):
        L = []
        for s in RegistryHive(str(p)).get_key('\\Root\\InventoryApplicationFile').iter_subkeys():
            v = {x.name: x.value for x in s.iter_values()}
            if v.get('LowerCaseLongPath'):
                L.append((czas(s.header.last_modified), v['LowerCaseLongPath'], v.get('FileId') or '', v.get('LinkDate') or '', int(str(v.get('Size') or 0), 0)))
        licz[nazwa] = len(L)
    W.update(liczba=licz, stron_z_logow=ile)
    W['przyszla_data_kompilacji'] = sum(x[3][6:10] > '2022' for x in L)
    W['bez_sha1'] = sum(not x[2] for x in L)
    W['wieksze_niz_31MB'] = [[x[1].split('\\')[-1], x[4]] for x in L if x[4] > 31457280]
    s = next(x for x in L if x[1].endswith('sysmon64.exe'))
    W['sysmon'] = {'klucz': s[0], 'sciezka': s[1], 'sha1': s[2][4:], 'kompilacja': s[3], 'rozmiar': s[4]}
    m = Counter()
    roz = Counter()
    for wol in RegistryHive(str(KAT / 'szech.hve')).get_key('\\Root\\File').iter_subkeys():
        for s in wol.iter_subkeys():
            v = {x.name: x.value for x in s.iter_values()}
            m[czas(s.header.last_modified)[:16]] += 1
            roz[str(v.get('15')).lower().rsplit('.', 1)[-1]] += 1
    W['serwer'] = {'wpisow': sum(m.values()), 'najwiecej_w_minucie': list(m.most_common(1)[0]), 'rozszerzenia': dict(roz)}
    return W


def shimcache():
    b = (KAT / 'shim10.bin').read_bytes()
    i, L = struct.unpack_from('<I', b)[0], []
    while b[i:i + 4] == b'10ts':
        n, = struct.unpack_from('<H', b, i + 12)
        L.append((b[i + 14:i + 14 + n].decode('utf-16le'), czas(struct.unpack_from('<Q', b, i + 14 + n)[0])))
        i += 12 + struct.unpack_from('<I', b, i + 8)[0]
    stary = next(x for x in L if x[1].startswith('2007'))
    return {'wpisow': len(L), 'pozycja_starego': L.index(stary), 'stary': [stary[0].split('\\')[-1], stary[1]], 'sasiedzi': [[x[0].split('\\')[-1], x[1]] for x in L[L.index(stary) - 1:L.index(stary) + 2]], 'kolejnosc_to_nie_czas': [x[1] for x in L[:20]] != sorted((x[1] for x in L[:20]), reverse=True)}


def userassist():
    from regipy.registry import RegistryHive
    h = RegistryHive(str(KAT / 'ntuser.dat'))
    W = {}
    for g in h.get_key('\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\UserAssist').iter_subkeys():
        rodzaj = {'{CEBFF5CD': 'programy', '{F4E57C4B': 'skroty'}.get(g.name[:9])
        c = next((x for x in g.iter_subkeys() if x.name == 'Count'), None)
        if not rodzaj or c is None:
            continue
        L = []
        for v in c.iter_values():
            b = v.value if isinstance(v.value, bytes) else bytes.fromhex(v.value)
            if len(b) == 72:
                L.append((czas(struct.unpack_from('<Q', b, 60)[0]), struct.unpack_from('<I', b, 4)[0], struct.unpack_from('<I', b, 8)[0], v.name, codecs.decode(v.name, 'rot13')))
        W[rodzaj] = len(L)
        if rodzaj == 'programy':
            W['bez_uruchomien'] = sum(x[1] == 0 for x in L)
            s = next(x for x in L if x[4].endswith('Skype.exe'))
            W['przyklad'] = {'zapis': s[3].split('\\')[-1], 'po_rot13': s[4].split('\\')[-1], 'uruchomien': s[1], 'fokus': s[2], 'ostatnio': s[0]}
    return W


def main():
    pobierz()
    W = {'prefetch': [prefetch(n) for n in ZRODLA if n.endswith('.pf')], 'amcache': amcache(), 'shimcache': shimcache(), 'userassist': userassist()}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
