"""Lab 39/02: podpisany plik z podmienionego budowania i token SAML bez logowania.

Uruchomienie:  python -I ns39_02_sunburst_lab.py [--json]      Potrzebne: JDK 17+ (JAVA_HOME).
Część 1: dwa prawdziwe budowania tego samego źródła Java (javac, jar, jarsigner). Pierwsza maszyna na chwilę dopisuje
         nieszkodliwy napis do kopii źródła i zaraz go usuwa. Źródło w „repozytorium” i podpis pozostają dobre.
Część 2: zmyślone logowania do chmury porównane z dziennikiem dostawcy tożsamości.
"""
import hashlib, json, os, random, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
ZRODLO = '''package studio;
public class Raport {
    public static String wersja() { return "5.2.0"; }
    public static void main(String[] a) { System.out.println("Raport " + wersja()); }
}
'''
DOPISEK = 'class Dodatek { static final String ZNAK = "TEST-NIESZKODLIWY"; }\n'
SKLEP = ['-keystore', 'klucze.p12', '-storepass', 'tylko-do-labu']


def nrz(*a, kat):
    exe = Path(os.environ['JAVA_HOME']) / 'bin' / a[0]
    return subprocess.run([str(exe), '-J-Duser.language=en', *a[1:]], cwd=kat, capture_output=True, text=True, timeout=90)


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def buduj(kat, nazwa, podmiana):
    """Kopia źródła → kompilacja → JAR ze stałą datą. Podmiana istnieje tylko podczas kompilacji."""
    r = kat / nazwa
    (r / 'src').mkdir(parents=True)
    plik = r / 'src' / 'Raport.java'
    przed = ZRODLO.encode()
    plik.write_bytes(przed + (DOPISEK.encode() if podmiana else b''))
    assert nrz('javac', '-encoding', 'UTF-8', '-d', 'klasy', 'src/Raport.java', kat=r).returncode == 0
    plik.write_bytes(przed)                                  # ślad w źródle znika
    assert nrz('jar', '--create', '--file', 'raport.jar', '--date', '2026-12-01T00:00:00Z', '-C', 'klasy', '.', kat=r).returncode == 0
    return r


def main():
    W = {}
    with tempfile.TemporaryDirectory() as t:
        kat = Path(t)
        nrz('keytool', '-genkeypair', '-alias', 'studio', '-keyalg', 'EC', '-dname', 'CN=JavaQuest Lab', '-validity', '30', *SKLEP, kat=kat)
        with ThreadPoolExecutor(3) as p:
            a, b, c = p.map(lambda x: buduj(kat, *x), [('glowna', True), ('kontrolna', False), ('kontrolna2', False)])
        repo = hashlib.sha256(ZRODLO.encode()).hexdigest()
        W['zrodlo_bez_zmian'] = all(sha(x / 'src' / 'Raport.java') == repo for x in (a, b))
        W['skroty'] = [sha(x / 'raport.jar')[:12] for x in (a, b, c)]
        W['dwa_czyste_rowne'] = sha(b / 'raport.jar') == sha(c / 'raport.jar')
        W['glowna_rowna_kontrolnej'] = sha(a / 'raport.jar') == sha(b / 'raport.jar')
        W['pliki_glowna'], W['pliki_kontrolna'] = (sorted(x.name for x in (r / 'klasy' / 'studio').iterdir()) for r in (a, b))
        podpis = nrz('jarsigner', '-keystore', '../klucze.p12', *SKLEP[2:], 'raport.jar', 'studio', kat=a)
        spr = nrz('jarsigner', '-verify', 'raport.jar', kat=a)
        W['podpis_poprawny'] = podpis.returncode == 0 and spr.returncode == 0 and 'jar verified' in spr.stdout
    los = random.Random(3902)
    idp = {f't{n}': los.choice(['ala', 'bartek', 'celina', 'darek']) for n in range(400)}
    chmura = [(t, u) for t, u in idp.items()] + [('x1', 'celina'), ('x2', 'celina'), ('x3', 'serwis-kopii')]
    braki = [(t, u) for t, u in chmura if t not in idp]
    W['tokeny'] = {'logowan_w_chmurze': len(chmura), 'wydanych_przez_idp': len(idp), 'bez_wydania': braki}
    idp_luka = {t: u for t, u in idp.items() if int(t[1:]) not in range(100, 130)}      # dziennik IdP zgubił 30 wpisów
    W['tokeny']['po_utracie_30_logow'] = sum(t not in idp_luka for t, _ in chmura)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
