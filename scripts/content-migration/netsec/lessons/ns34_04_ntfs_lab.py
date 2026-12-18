"""Lab 34/04: $MFT, dziennik USN i ślady USB na publicznych próbkach: daty $SI i $FN, ukryty strumień, historia pliku po nazwie skasowanej.

Uruchomienie:  pip install regipy ; python ns34_04_ntfs_lab.py [--json]
Próbki (licencja MIT): repozytoria testowe Erica Zimmermana; dziennik $J pochodzi ze szkoleniowego przypadku „Stolen Szechuan Sauce” (DFIR Madness).
"""
import json, os, struct, sys, urllib.request
from collections import Counter
from datetime import datetime, timedelta
from pathlib import Path

if os.environ.get('LAB_PY34'):
    sys.path.insert(0, os.environ['LAB_PY34'])
sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(os.environ.get('LAB_PROBKI', 'probki34'))
G = 'https://raw.githubusercontent.com/EricZimmerman/'
ZRODLA = {'mft_xw': G + 'MFT/master/MFT.Test/TestFiles/xw/%24MFT', 'usn_szech': G + 'MFT/master/MFT.Test/TestFiles/DFIRArtifactMuseum/J/Win2012R2/StolenSzechuan/%24J', 'system.hve': G + 'Registry/master/Registry.Test/Hives/SYSTEM'}
czas = lambda v: (datetime(1601, 1, 1) + timedelta(microseconds=v // 10)).isoformat(timespec='milliseconds') if 0 < v < 3 * 10**18 else '-'
POWODY = {0x1: 'nadpisano', 0x2: 'dopisano', 0x4: 'skrócono', 0x10: 'nadpisano strumień', 0x20: 'dopisano strumień', 0x100: 'utworzono', 0x200: 'skasowano', 0x400: 'zmiana atrybutów rozszerzonych', 0x800: 'zmiana uprawnień', 0x1000: 'stara nazwa', 0x2000: 'nowa nazwa', 0x8000: 'zmiana dat lub atrybutów', 0x80000: 'zmiana identyfikatora', 0x200000: 'zmiana strumienia', 0x80000000: 'zamknięto'}


def pobierz():
    KAT.mkdir(parents=True, exist_ok=True)
    for n, u in ZRODLA.items():
        if not (KAT / n).exists():
            (KAT / n).write_bytes(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl-lab'}), timeout=60).read())


# rekordy $MFT tego samego serwera; pobieramy tylko po 1024 bajty z pliku 89 MB
MUZEUM = 'https://raw.githubusercontent.com/AndrewRathbun/DFIRArtifactMuseum/main/Windows/NTFSArtifacts/MFT/Win2012R2/StolenSzechuan/%24MFT'


def rekord(nr):
    p = KAT / f'szech_mft_{nr}'
    if not p.exists():
        z = urllib.request.Request(MUZEUM, headers={'User-Agent': 'curl-lab', 'Range': f'bytes={nr * 1024}-{nr * 1024 + 1023}'})
        p.write_bytes(urllib.request.urlopen(z, timeout=60).read(1024))
    b = p.read_bytes()
    x = next(mft(b))
    return {'nr': nr, 'sekwencja': struct.unpack_from('<H', b, 16)[0], 'nazwa': x['nazwa'], 'si': czas(x['si'][0]), 'fn': czas(x['fn'][0]), 'tresc': (x['wewnatrz'] or b'')[:40].decode('latin-1') if x['nazwa'].endswith('.txt') and not x['nazwa'].startswith('$I') else None}


def mft(b=None):
    b = (KAT / 'mft_xw').read_bytes() if b is None else b
    for i in range(0, len(b) - 1023, 1024):
        r = bytearray(b[i:i + 1024])
        if r[:4] != b'FILE':
            continue
        uo, un = struct.unpack_from('<HH', r, 4)
        for k in range(1, min(un, 3)):                      # fixup: odtwórz 2 ostatnie bajty sektorów
            r[k * 512 - 2:k * 512] = r[uo + 2 * k:uo + 2 * k + 2]
        a, fl = struct.unpack_from('<HH', r, 20)
        w = {'nr': i // 1024, 'uzyty': bool(fl & 1), 'katalog': bool(fl & 2), 'si': None, 'fn': None, 'nazwa': '', 'strumienie': {}, 'wewnatrz': None}
        while a + 24 <= 1024:
            t, l = struct.unpack_from('<II', r, a)
            if t == 0xffffffff or l < 24:
                break
            nr, nl = r[a + 8], r[a + 9]
            no, = struct.unpack_from('<H', r, a + 10)
            if not nr:
                cl, co = struct.unpack_from('<IH', r, a + 16)
                c = bytes(r[a + co:a + co + cl])
            nazwa = r[a + no:a + no + 2 * nl].decode('utf-16le', 'replace')
            if t == 0x10 and not nr:
                w['si'] = struct.unpack_from('<4Q', c)
            elif t == 0x30 and not nr and (w['fn'] is None or c[65] != 2):      # 2 = krótka nazwa DOS
                w['fn'], w['nazwa'] = struct.unpack_from('<4Q', c, 8), c[66:66 + 2 * c[64]].decode('utf-16le', 'replace')
            elif t == 0x80 and nl:
                w['strumienie'][nazwa] = None if nr else c
            elif t == 0x80:
                w['wewnatrz'] = None if nr else c
            a += l
        yield w


def usn():
    b, i, V = (KAT / 'usn_szech').read_bytes(), 0, []
    while i + 60 < len(b):
        l, wer = struct.unpack_from('<IH', b, i)
        if not 60 <= l <= 2048 or wer != 2:
            i += 8
            continue
        ref, rodzic, _, t, p = struct.unpack_from('<QQQQI', b, i + 8)
        nl, no = struct.unpack_from('<HH', b, i + 56)
        V.append((czas(t), ref & 0xffffffffffff, ref >> 48, p, b[i + no:i + no + nl].decode('utf-16le', 'replace')))
        i += (l + 7) & ~7
    return V


opis = lambda p: ', '.join(v for k, v in POWODY.items() if p & k and k != 0x80000000)


def historia(V, nr, sek=None):
    """Zdarzenia jednego numeru wpisu; pomija powtórzenia i same „zamknięcia”."""
    W = []
    for t, r, s, p, n in V:
        if r == nr and (sek is None or s == sek) and opis(p):
            w = [t[:19], n, opis(p)]
            if not W or W[-1] != w:
                W.append(w)
    return W


def main():
    pobierz()
    M = list(mft())
    pl = [x for x in M if x['si'] and x['fn']]
    wcz = [x for x in pl if x['si'][0] < x['fn'][0]]
    zera = [x for x in pl if x['si'][0] % 10**7 == 0]
    W = {'mft': {'wpisow': len(M), 'nieuzywane': sum(not x['uzyty'] for x in M), 'si_przed_fn': len(wcz), 'pelne_sekundy': len(zera), 'oba': [x['nazwa'] for x in wcz if x in zera],
                 'przyklady': [[x['nazwa'], czas(x['si'][0])[:19], czas(x['fn'][0])[:19]] for x in wcz if x['nazwa'].isascii() and x['nazwa'].endswith(('.jpg', '.pdf'))],
                 'mala_roznica': min((x['fn'][0] - x['si'][0]) // 10 for x in wcz),
                 'w_rekordzie': sum(x['wewnatrz'] is not None and len(x['wewnatrz']) > 0 for x in M), 'skasowane_z_trescia': [[x['nazwa'], len(x['wewnatrz'])] for x in M if not x['uzyty'] and x['wewnatrz'] and x['nazwa'].isascii()][:6]}}
    s = next(x for x in M if 'WellHidden' in x['strumienie'])
    c = s['strumienie']['WellHidden']
    W['strumien'] = {'plik': s['nazwa'], 'nazwa': 'WellHidden', 'tresc': c.decode('latin-1')[:80] if c else None, 'glowna': (s['wewnatrz'] or b'').decode('latin-1')[:80], 'zone': sum('Zone.Identifier' in x['strumienie'] for x in M)}
    V = usn()
    W['usn'] = {'wpisow': len(V), 'pierwszy': V[0][0][:19], 'ostatni': V[-1][0][:19]}
    for klucz, nazwa in (('program', 'coreupdater.exe'), ('zip', 'Secret.zip'), ('beth', 'Beth_Secret.txt')):
        nr = [(x[1], x[2]) for x in V if x[4] == nazwa][-1]
        W['usn'][klucz] = {'nr': nr[0], 'sekwencja': nr[1], 'historia': historia(V, *nr)}
    nr = next(x[1] for x in V if x[4] == 'SECRET_beth.txt')
    W['usn']['secret_beth'] = {'nr': nr, 'historia': historia(V, nr)[-6:]}
    W['serwer'] = [rekord(n) for n in (87111, 87102, 73635)]
    from regipy.registry import RegistryHive
    h, U = RegistryHive(str(KAT / 'system.hve')), []
    K = '\\ControlSet001\\Enum\\USBSTOR'
    for k in h.get_key(K).iter_subkeys():
        for s in k.iter_subkeys():
            v = {x.name: x.value for x in s.iter_values()}
            d = {}
            try:
                for q in h.get_key(f'{K}\\{k.name}\\{s.name}\\Properties\\{{83da6326-97a6-4088-9453-a1923f573b29}}').iter_subkeys():
                    for x in q.iter_values():
                        d[q.name] = str(x.value)[:19]
            except Exception:
                pass
            U.append({'urzadzenie': v.get('FriendlyName'), 'numer': s.name, 'pierwszy_raz': d.get('0065', '-'), 'ostatnio_podlaczono': d.get('0066', '-'), 'ostatnio_odlaczono': d.get('0067', '-')})
    W['usb'] = U
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
