"""Lab 32/02: analiza statyczna trzech plików PE — zwykły program, ten sam program spakowany UPX i próbka szkoleniowa.

Uruchomienie:  python ns32_02_static_lab.py [--json] [--pakiety katalog]     (Windows; JDK w JAVA_HOME; pobiera UPX 5.3.1 z GitHuba)
Pakiety pefile i ppdeep instaluje do katalogu tymczasowego. Próbka szkoleniowa powstaje w pamięci, nie jest zapisywana na dysk ani uruchamiana:
jej kod to dwie instrukcje „xor eax, eax; ret”, a nazwy funkcji i adresy są tylko materiałem do odczytu.
"""
import collections, hashlib, io, json, math, os, re, shutil, struct, subprocess, sys, tempfile, urllib.request, zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
UPX = 'https://github.com/upx/upx/releases/download/v5.3.1/upx-5.3.1-win64.zip'
KLUCZ = 0x5A
UKRYTE = [b'http://panel.atak.example/brama.php', b'Global\\LAB-TEST-32', b'SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run']


def entropia(b):
    n = len(b)
    return round(-sum(v / n * math.log2(v / n) for v in collections.Counter(b).values()), 2) if n else 0.0


def probka(dopisek=b''):
    """Minimalny plik PE32 z tablicą importów. Nie robi nic."""
    FA, SA, BAZA = 0x200, 0x1000, 0x400000
    imp = {'KERNEL32.dll': ['OpenProcess', 'VirtualAllocEx', 'WriteProcessMemory', 'CreateRemoteThread', 'IsDebuggerPresent', 'GetTickCount', 'Sleep'],
           'ADVAPI32.dll': ['RegOpenKeyExA', 'RegSetValueExA'], 'WININET.dll': ['InternetOpenA', 'InternetOpenUrlA', 'InternetReadFile']}
    rva, dane = 0x2000, bytearray(20 * (len(imp) + 1))
    for i, (dll, fn) in enumerate(imp.items()):
        naz = []
        for f in fn:
            naz.append(rva + len(dane))
            dane += b'\0\0' + f.encode() + b'\0' * (2 - len(f) % 2)
        nd = rva + len(dane)
        dane += dll.encode() + b'\0'
        dane += b'\0' * (-len(dane) % 4)
        tab = b''.join(struct.pack('<I', x) for x in naz) + b'\0' * 4
        oft = rva + len(dane)
        dane += tab
        iat = rva + len(dane)
        dane += tab
        struct.pack_into('<IIIII', dane, 20 * i, oft, 0, 0, nd, iat)
    cfg = b'\0'.join([b'Aktualizator systemu', b'explorer.exe', b'cmd.exe /c', dopisek]) + b'\0' + b'\0'.join(bytes(c ^ KLUCZ for c in u) for u in UKRYTE) + b'\0'
    sek = [(b'.text', b'\x31\xc0\xc3', 0x60000020), (b'.rdata', bytes(dane), 0x40000040), (b'.data', cfg, 0xC0000040)]
    nag = bytearray(b'MZ' + b'\0' * 58 + struct.pack('<I', 0x80)).ljust(0x80, b'\0')
    nag += b'PE\0\0' + struct.pack('<HHIIIHH', 0x14C, len(sek), 0x6774_0000, 0, 0, 224, 0x102)
    nag += struct.pack('<HBBIIIIIIIIIHHHHHHIIIIHHIIIIII', 0x10B, 14, 0, FA, FA * 2, 0, 0x1000, 0x1000, 0x2000, BAZA, SA, FA, 6, 0, 0, 0, 6, 0, 0, 0x4000, FA * 2, 0, 2, 0x8140, 0x100000, 0x1000, 0x100000, 0x1000, 0, 16)
    nag += b'\0' * 8 + struct.pack('<II', rva, 20 * (len(imp) + 1)) + b'\0' * 112
    tresc, off = b'', FA * 2
    for i, (n, d, ch) in enumerate(sek):
        roz = len(d) + -len(d) % FA
        nag += n.ljust(8, b'\0') + struct.pack('<IIIIIIHHI', len(d), 0x1000 * (i + 1), roz, off, 0, 0, 0, 0, ch)
        tresc += d.ljust(roz, b'\0')
        off += roz
    return bytes(nag).ljust(FA * 2, b'\0') + tresc


ZDOLNOSCI = [('wstrzyknięcie kodu do innego procesu', 'T1055', {'OpenProcess', 'VirtualAllocEx', 'WriteProcessMemory', 'CreateRemoteThread'}), ('zmiana rejestru', 'T1112', {'RegSetValueExA'}),
             ('komunikacja HTTP', 'T1071.001', {'InternetOpenUrlA', 'InternetReadFile'}), ('sprawdzenie debuggera', 'T1622', {'IsDebuggerPresent'})]


def opisz(pefile, b, sig):
    pe = pefile.PE(data=b)
    fn = {i.name.decode(): e.dll.decode() for e in getattr(pe, 'DIRECTORY_ENTRY_IMPORT', []) for i in e.imports if i.name}
    ciagi = re.findall(rb'[\x20-\x7e]{6,}', b)
    W = {'rozmiar': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'md5': hashlib.md5(b).hexdigest(), 'imphash': pe.get_imphash(), 'entropia': entropia(b),
         'sekcje': [[s.Name.rstrip(b'\0').decode('latin1'), s.SizeOfRawData, s.Misc_VirtualSize, s.get_entropy() and round(s.get_entropy(), 2), bool(s.Characteristics & 0x20000000), bool(s.Characteristics & 0x80000000)] for s in pe.sections],
         'importy': len(fn), 'dll': len(set(fn.values())), 'czas': hex(pe.FILE_HEADER.TimeDateStamp), 'podpis': sig, 'ciagi': len(ciagi), 'bity': 64 if pe.PE_TYPE == 0x20B else 32,
         'zdolnosci': [[n, t, sorted(z & set(fn))] for n, t, z in ZDOLNOSCI if z <= set(fn)], 'kilka_importow': sorted(fn)[:12], 'adresy': sorted({c.decode() for c in ciagi if b'http' in c and b'atak' in c})}
    return W


def xor_szukaj(b, wzor=b'http://'):
    """Prosty odpowiednik FLOSS: sprawdź 255 kluczy jednobajtowych."""
    w = {}
    for k in range(1, 256):
        z = b.translate(bytes(i ^ k for i in range(256)))
        if wzor in z:
            w[hex(k)] = [c.decode() for c in z.split(bytes([k])) if re.fullmatch(rb'[\x20-\x7e]{6,}', c) and re.search(rb'http|Global|SOFTWARE', c)]
    return w


def podpis(p):
    r = subprocess.run(['powershell', '-NoProfile', '-Command', "$s=Get-AuthenticodeSignature -LiteralPath '%s'; \"$($s.Status)|$($s.SignerCertificate.Subject)\"" % p], capture_output=True, text=True)
    st, _, kto = r.stdout.strip().partition('|')
    return [st, (re.search(r'O="?([^",]+)', kto) or ['', ''])[1]]


def main():
    kat = Path(tempfile.mkdtemp(prefix='ns3202_', dir=os.environ.get('LAB_TMP')))
    try:
        pak = Path(sys.argv[sys.argv.index('--pakiety') + 1]) if '--pakiety' in sys.argv else kat / 'p'
        if '--pakiety' not in sys.argv:
            subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--target', str(pak), 'pefile==2024.8.26', 'ppdeep'], check=True, capture_output=True)
        sys.path.insert(0, str(pak))
        import pefile, ppdeep
        z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(urllib.request.Request(UPX, headers={'User-Agent': 'curl-lab'}), timeout=120).read()))
        (kat / 'upx.exe').write_bytes(z.read(next(n for n in z.namelist() if n.endswith('upx.exe'))))
        A = kat / 'zwykly.exe'
        shutil.copy(Path(os.environ['JAVA_HOME']) / 'bin' / 'jaccessinspector.exe', A)
        B = kat / 'spakowany.exe'
        r = subprocess.run([str(kat / 'upx.exe'), '-q', '--force', '-o', str(B), str(A)], capture_output=True, text=True)
        if not B.exists():
            raise RuntimeError(r.stdout + r.stderr)
        a, bb, c = A.read_bytes(), B.read_bytes(), probka()
        W = {'zwykly': opisz(pefile, a, podpis(A)), 'spakowany': opisz(pefile, bb, podpis(B)), 'szkoleniowy': opisz(pefile, c, ['NotSigned', ''])}
        subprocess.run([str(kat / 'upx.exe'), '-q', '-d', '-o', str(kat / 'rozpakowany.exe'), str(B)], capture_output=True)
        ro = (kat / 'rozpakowany.exe').read_bytes()
        pr = pefile.PE(data=ro)
        W['rozpakowany'] = {'sha_taki_sam': ro == a, 'imphash_taki_sam': pr.get_imphash() == W['zwykly']['imphash'], 'ciagi': len(re.findall(rb'[\x20-\x7e]{6,}', ro)), 'rozmiar': len(ro)}
        W['xor'] = xor_szukaj(c)
        # odmiana próbki: jeden dopisany numer wersji
        v = probka(b'wersja 1.0.7')
        zmian = sum(x != y for x, y in zip(c, v))
        W['odmiana'] = {'sha_taki_sam': hashlib.sha256(v).digest() == hashlib.sha256(c).digest(), 'imphash_taki_sam': pefile.PE(data=v).get_imphash() == W['szkoleniowy']['imphash'], 'ssdeep': ppdeep.compare(ppdeep.hash(c), ppdeep.hash(v)), 'zmienione_bajty': zmian,
                        'ssdeep_spakowany': ppdeep.compare(ppdeep.hash(a), ppdeep.hash(bb))}
        W['entropie'] = {'tekst polski': entropia(('Ala ma kota, a kot ma Alę. Zażółć gęślą jaźń. ' * 40).encode()), 'losowe 64 KB': entropia(os.urandom(65536)), 'skompresowany program': entropia(zipfile_bajty(a))}
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        shutil.rmtree(kat, ignore_errors=True)


def zipfile_bajty(b):
    import zlib
    return zlib.compress(b, 9)


if __name__ == '__main__':
    main()
