"""Lab 27/04: YARA-X dla plików JAR — nieszkodliwe próbki, warianty ukrywania i test na zbiorze czystych JAR-ów.

Próbki kompiluje lokalny javac. Metoda z „złośliwą” treścią nigdy nie jest wywoływana, a lab nie uruchamia żadnej próbki.
Reguły: ns27_04_yara_lab/reguly.yar. Skanowanie w dwóch trybach: surowy plik JAR i rekurencyjnie rozpakowane wpisy (z limitami).
Pakiet yara-x 1.25.0 instaluje do LAB_TMP i usuwa; --pakiety katalog używa gotowej instalacji.
Uruchom: python ns27_04_yara_lab.py --czyste <repozytorium Maven> [--json] [--pakiety katalog]
"""
import base64
import hashlib
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
REGULY = Path(__file__).with_suffix("") / "reguly.yar"
MAX_WPIS, MAX_RAZEM, MAX_GLEBOKOSC = 50 << 20, 600 << 20, 3
CRON, DOM = "/etc/cron.d/sync", "https://cdn-static-sync.example/s"


def zrodlo(pakiet="com.updater", klasa="Sync", dom=DOM, cron=f'"{CRON}"', pomoc="", tajne=None):
    d = f'"{dom}"' if tajne is None else tajne
    return f'''package {pakiet};
/** Nieszkodliwa próbka labu: instaluj() nigdy nie jest wywoływana. */
public class {klasa} {{
    static final String C2 = {d};
    {pomoc}
    static void instaluj() throws Exception {{
        String plik = {cron};
        new ProcessBuilder("/bin/sh", "-c", "echo lab > " + plik).start();
    }}
    public static void main(String[] a) {{ System.out.println("nieszkodliwa probka " + C2.length()); }}
}}
'''


def warianty():
    b64 = base64.b64encode(CRON.encode()).decode()
    xor = "".join(f"\\u{ord(c) ^ 0x15:04x}" if not (32 <= (ord(c) ^ 0x15) < 127) or chr(ord(c) ^ 0x15) in '"\\' else chr(ord(c) ^ 0x15) for c in CRON)
    f_xor = 'static String x(String s) { var b = new StringBuilder(); for (char c : s.toCharArray()) b.append((char) (c ^ 0x15)); return b.toString(); }'
    bajty = ",".join(str(ord(c)) for c in CRON)
    inna = "https://img-cache.example/s"
    return {
        "oryginał": ("com.updater", "Sync", zrodlo()),
        "nowa domena i nazwa klasy": ("org.metrics", "Agent", zrodlo("org.metrics", "Agent", inna)),
        "ścieżka crona w Base64": ("org.metrics", "Agent", zrodlo("org.metrics", "Agent", inna, f'new String(java.util.Base64.getDecoder().decode("{b64}"))')),
        "ścieżka crona XOR 0x15": ("org.metrics", "Agent", zrodlo("org.metrics", "Agent", inna, f'x("{xor}")', f_xor)),
        "ścieżka jako tablica bajtów": ("org.metrics", "Agent", zrodlo("org.metrics", "Agent", inna, f"new String(new byte[]{{{bajty}}})")),
    }


def zbuduj(kat, nazwa, pakiet, klasa, kod, javac):
    d = Path(kat) / hashlib.sha256(nazwa.encode()).hexdigest()[:10]
    d.mkdir()
    p = d / f"{klasa}.java"
    p.write_text(kod, encoding="utf-8")
    subprocess.run([javac, "-encoding", "UTF-8", "--release", "21", "-proc:none", "-d", str(d / "out"), str(p)], check=True, capture_output=True)
    wpis = pakiet.replace(".", "/") + f"/{klasa}.class"
    return wpis, (d / "out" / wpis).read_bytes()


def jar(wpisy, metoda=zipfile.ZIP_DEFLATED):
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w", metoda) as z:
        for n, t in wpisy.items():
            i = zipfile.ZipInfo(n, (2026, 12, 16, 0, 0, 0))
            i.compress_type = zipfile.ZIP_STORED if n.startswith("BOOT-INF/lib/") else metoda   # tak pakuje Spring Boot
            z.writestr(i, t)
    return b.getvalue()


def wpisy(dane, glebokosc=0, licznik=None):
    """Zwraca zawartość wpisów; archiwa zagnieżdżone rozpakowuje do limitu (ochrona przed bombą ZIP)."""
    licznik = licznik if licznik is not None else [0]
    with zipfile.ZipFile(io.BytesIO(dane)) as z:
        for i in z.infolist():
            if i.is_dir():
                continue
            if i.file_size > MAX_WPIS or licznik[0] + i.file_size > MAX_RAZEM:
                raise ValueError("przekroczony limit rozmiaru")
            with z.open(i) as f:
                t = f.read(MAX_WPIS + 1)          # nie ufamy rozmiarowi z nagłówka
            if len(t) > MAX_WPIS:
                raise ValueError("przekroczony limit rozmiaru")
            licznik[0] += len(t)
            yield i.filename, t
            if t[:4] == b"PK\x03\x04" and i.filename.endswith((".jar", ".war", ".zip")) and glebokosc < MAX_GLEBOKOSC:
                yield from ((i.filename + "!/" + n, x) for n, x in wpisy(t, glebokosc + 1, licznik))


def main():
    arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
    wlasny = arg("--pakiety")
    kat = tempfile.mkdtemp(prefix="ns2704_", dir=os.environ.get("LAB_TMP"))
    try:
        pak = wlasny or os.path.join(kat, "pip")
        if not wlasny:
            subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", pak, "yara-x==1.25.0"], check=True)
        sys.path.insert(0, pak)
        wynik = licz(kat, arg("--czyste"))
    finally:
        shutil.rmtree(kat, ignore_errors=True)
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for k, v in wynik.items():
        print(k, json.dumps(v, ensure_ascii=False))


def licz(kat, czyste):
    import yara_x
    tekst = REGULY.read_text(encoding="utf-8")
    javac = str(Path(os.environ["JAVA_HOME"]) / "bin" / "javac") if os.environ.get("JAVA_HOME") else "javac"
    prob = {}
    for n, (p, k, kod) in warianty().items():
        w, t = zbuduj(kat, n, p, k, kod, javac)
        prob[n] = (w, t)
    MF = {"META-INF/MANIFEST.MF": b"Manifest-Version: 1.0\r\n\r\n"}
    jary = {n: jar({**MF, w: t}) for n, (w, t) in prob.items()}
    w, t = prob["oryginał"]
    jary["oryginał bez kompresji"] = jar({**MF, w: t}, zipfile.ZIP_STORED)
    jary["oryginał w fat JAR"] = jar({**MF, "BOOT-INF/lib/updater-1.0.jar": jary["oryginał"]})
    skrot = hashlib.sha256(t).hexdigest()
    tekst += f'\nrule klasa_skrot {{ condition: hash.sha256(0, filesize) == "{skrot}" }}\n'
    rules = yara_x.compile(tekst)
    nazwy = [x for x in ("jar_zbyt_ogolna", "jar_ogolna_fullword", "jar_adres_c2", "jar_nazwa_klasy", "klasa_skrot", "klasa_trwalosc_przez_cron", "klasa_trwalosc_przez_cron_ukryta")]

    def traf(dane):
        return {r.identifier for r in rules.scan(dane).matching_rules}

    def skan(dane, rozpakuj):
        s = traf(dane)
        if rozpakuj:
            for _, x in wpisy(dane):
                s |= traf(x)
        return s
    macierz = {n: {"surowy": sorted(skan(d, False)), "rozpakowany": sorted(skan(d, True))} for n, d in jary.items()}

    # zbiór czystych JAR-ów (unikalne po skrócie), bez uruchamiania czegokolwiek
    fp, przyk, ile, klas, bajtow, pominiete, widziane = {n: 0 for n in nazwy}, {n: [] for n in nazwy}, 0, 0, 0, 0, set()
    czas = {"surowy": 0.0, "rozpakowany": 0.0}
    for p in sorted(Path(czyste).rglob("*.jar")) if czyste else []:
        d = p.read_bytes()
        h = hashlib.sha256(d).digest()
        if h in widziane or d[:4] != b"PK\x03\x04":
            continue
        widziane.add(h)
        t0 = time.perf_counter()
        s = traf(d)
        czas["surowy"] += time.perf_counter() - t0
        t0 = time.perf_counter()
        try:
            for n, x in wpisy(d):
                klas += n.endswith(".class")
                s |= traf(x)
        except (ValueError, zipfile.BadZipFile, NotImplementedError, RuntimeError):
            pominiete += 1
        czas["rozpakowany"] += time.perf_counter() - t0
        ile += 1
        bajtow += len(d)
        for r in s:
            fp[r] += 1
            if len(przyk[r]) < 6:
                przyk[r].append(p.name)
    # ostrzeżenia kompilatora
    c = yara_x.Compiler()
    c.add_source("rule wolna { strings: $a = { 00 } condition: $a }")
    ostrz = [x["title"] for x in c.warnings()]
    try:
        yara_x.compile('rule zla { strings: $a = "abc" $b = "xyz" condition: $a }')
        blad = None
    except yara_x.CompileError as e:
        blad = str(e).split("\n")[0]
    return {"reguly": nazwy, "macierz": macierz, "czyste": ile, "klas": klas, "czyste_mb": round(bajtow / 1e6), "pominiete": pominiete, "fp": fp, "fp_przyklady": przyk,
            "czas_s": {k: round(v, 1) for k, v in czas.items()}, "ostrzezenie": ostrz, "blad": blad, "skrot": skrot[:16]}


if __name__ == "__main__":
    main()
