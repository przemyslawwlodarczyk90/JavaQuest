"""Lab 40/09: kontrola repozytorium portfolio przed publikacją.

Uruchomienie:  python -I ns40_09_portfolio_lab.py KATALOG      (sprawdza Twoje repozytorium; niczego nie zmienia)
               python -I ns40_09_portfolio_lab.py --json       (tworzy dwa przykłady w katalogu tymczasowym i je ocenia)
"""
import json, os, pathlib, re, shutil, sys, tempfile

sys.stdout.reconfigure(encoding='utf-8')
CZESCI = ['problem', 'jak uruchomić', 'wynik', 'ograniczenia', 'czego się nauczyłem']
SEKRETY = [('klucz AWS', r'\bAKIA[0-9A-Z]{16}\b'), ('klucz prywatny', r'-----BEGIN [A-Z ]*PRIVATE KEY-----'), ('token GitHub', r'\bgh[pousr]_[A-Za-z0-9]{36}\b'), ('hasło w ustawieniach', r'(?im)^\s*[\w.-]*(?:password|haslo|secret)\s*[=:]\s*[^\s${<#][^\s]{5,}')]
ZAKAZANE = {'.pcap', '.pcapng', '.evtx', '.mem', '.raw', '.dmp', '.exe', '.dll', '.pem', '.p12', '.jks', '.env'}


def sprawdz(kat):
    blokady, braki, projekty = [], [], []
    pliki = [p for p in sorted(kat.rglob('*')) if p.is_file() and '.git' not in p.relative_to(kat).parts]
    for p in pliki:
        n = p.relative_to(kat).as_posix()
        if p.suffix.lower() in ZAKAZANE or p.name.lower() == '.env':
            blokady.append([n, 'plik wymaga sprawdzenia przed publikacją'])
        if p.stat().st_size < 1_000_000:
            t = p.read_text(encoding='utf-8', errors='ignore')
            blokady += [[f'{n}:{t[:m.start()].count(chr(10)) + 1}', naz] for naz, r in SEKRETY for m in re.finditer(r, t)]
            for m in re.finditer(r'\b[\w.+-]+@([\w-]+\.[\w.-]+)', t):
                if not m[1].endswith(('example', 'example.com', 'example.org', 'noreply.github.com')):
                    blokady.append([n, 'adres e-mail spoza example'])
    if not (kat / 'README.md').exists():
        braki.append(['.', 'brak README.md ze spisem projektów'])
    if not any((kat / x).exists() for x in ('LICENSE', 'LICENSE.txt')):
        braki.append(['.', 'brak licencji'])
    for d in sorted(x for x in kat.iterdir() if x.is_dir() and not x.name.startswith('.')):
        r = d / 'README.md'
        m = r.read_text(encoding='utf-8').lower() if r.exists() else ''
        b = [f'brak części „{c}”' for c in CZESCI if not re.search(rf'^#+ .*{c}', m, re.M)]
        if not any(re.search(r'(^|/)(test|tests)(/|_)|Test\.java$', p.relative_to(kat).as_posix()) for p in pliki if d in p.parents):
            b.append('brak testu')
        projekty.append([d.name, 7 - len(b) if r.exists() else 0])                 # 5 części + test + istniejący README
        braki += [[d.name, x] for x in b]
    return {'plikow': len(pliki), 'projekty': projekty, 'blokady': blokady, 'braki': braki, 'mozna_publikowac': not blokady}


def przyklad(kat, dobry):
    def z(n, t):
        p = kat / n
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(t, encoding='utf-8')
    opis = ''.join(f'## {c.capitalize()}\nKrótki opis z liczbą i przykładem.\n' for c in CZESCI)
    nazwy = ['detekcje-sigma', 'analizator-logow-java', 'studium-axios', 'raport-sledztwo', 'twarda-aplikacja']
    if dobry:
        z('README.md', '# Portfolio\n' + '\n'.join(nazwy))
        z('LICENSE', 'MIT')
        for n in nazwy:
            z(f'{n}/README.md', f'# {n}\n{opis}')
            z(f'{n}/tests/test_{n[:4]}.txt', 'wejście i oczekiwany wynik')
    else:
        z('README.md', '# Moje rzeczy')
        z('skaner/README.md', '# Skaner\n## Jak uruchomić\njava Skaner')
        z('skaner/app.properties', 'db.url=jdbc:x\ndb.password=' + 'Zima2026-prod\n')
        z('incydent-z-pracy/log.txt', 'zgłosił jan.kowalski@' + 'firma-klienta.pl\n')
        z('incydent-z-pracy/ruch.pcap', 'x')
        z('kurs/notatki.txt', 'skopiowane z kursu')


def main():
    a = [x for x in sys.argv[1:] if x != '--json']
    if a:
        w = sprawdz(pathlib.Path(a[0]))
        for n in ('blokady', 'braki'):
            print(f'{n.upper()}: {len(w[n])}')
            print('\n'.join(f'  {p}: {o}' for p, o in w[n]))
        print('MOŻNA PUBLIKOWAĆ' if w['mozna_publikowac'] else 'STOP: usuń blokady, a ujawnione sekrety wymień')
        return
    W = {}
    for n, dobry in (('pierwsza wersja', False), ('po poprawkach', True)):
        kat = pathlib.Path(tempfile.mkdtemp(dir=os.environ.get('LAB_TMP')))
        try:
            przyklad(kat, dobry)
            W[n] = sprawdz(kat)
        finally:
            shutil.rmtree(kat)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
