"""Lab 22/03: kontrola aplikacji i reguły ASR bez zmiany konfiguracji Windows.

Część 1 (prawdziwa, tylko odczyt): podpis Authenticode java.exe z JDK i jego kopii w katalogu tymczasowym — nietkniętej oraz
z jednym zmienionym bajtem. Plików nie uruchamiamy, poza oryginalną Javą, która wykonuje własny JAR z katalogu tymczasowego.
Część 2 (model, dane syntetyczne, stałe ziarno): trzy rodzaje reguł kontroli aplikacji dla sześciu sytuacji oraz dziennik
audytu ASR (zdarzenia 1122) z 30 dni dla 200 stacji i decyzja o przejściu na blokowanie.
Uruchom na Windows: JAVA_HOME=… python -I ns22_03_windows_lab.py [--json]
"""
import hashlib
import json
import os
import random
import shutil
import subprocess
import sys
import tempfile
from collections import Counter

SRC = 'public class Hej { public static void main(String[] a) { System.out.println("JAR dziala"); } }'


def sig(path):
    cmd = "$ProgressPreference='SilentlyContinue'; $s=Get-AuthenticodeSignature -LiteralPath $env:LAB_F; $s.Status.ToString() + '|' + $(if($s.SignerCertificate){$s.SignerCertificate.GetNameInfo('SimpleName',$false)}else{''})"
    o = subprocess.run(["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", cmd], capture_output=True, text=True, env={**os.environ, "LAB_F": path}).stdout.strip()
    st, who = o.split("|")
    return {"status": st, "signer": who, "sha": hashlib.sha256(open(path, "rb").read()).hexdigest()[:12]}


def real():
    jb, tmp = os.path.join(os.environ["JAVA_HOME"], "bin"), tempfile.mkdtemp()
    try:
        src = os.path.join(jb, "java.exe")
        cp, bad, jar = (os.path.join(tmp, x) for x in ("kopia.exe", "zmieniona.exe", "hej.jar"))
        shutil.copyfile(src, cp)
        d = bytearray(open(src, "rb").read())
        d[len(d) // 2] ^= 1
        open(bad, "wb").write(d)
        open(os.path.join(tmp, "Hej.java"), "w").write(SRC)
        subprocess.run([os.path.join(jb, "javac"), "-d", tmp, os.path.join(tmp, "Hej.java")], check=True)
        subprocess.run([os.path.join(jb, "jar"), "--create", "--file", jar, "--main-class", "Hej", "-C", tmp, "Hej.class"], check=True)
        run = subprocess.run([src, "-jar", jar], capture_output=True, text=True).stdout.strip()
        return {"oryginal": sig(src), "kopia": sig(cp), "zmieniona": sig(bad), "jar": {**sig(jar), "wynik": run}}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


# --- model kontroli aplikacji: plik = ścieżka, wydawca, skrót, katalog zapisywalny przez użytkownika, czy dobry
FILES = [("program firmowy w Program Files", r"C:\Program Files\Biuro\biuro.exe", "Biuro SA", "h1", True),
         ("ten sam program po aktualizacji", r"C:\Program Files\Biuro\biuro.exe", "Biuro SA", "h2", True),
         ("obcy program w Pobranych", r"C:\Users\u\Downloads\faktura.exe", "", "x1", False),
         ("obcy program w katalogu Narzedzia (zapis dla wszystkich)", r"D:\Narzedzia\faktura.exe", "", "x1", False),
         ("stara, podatna wersja programu firmowego", r"C:\Users\u\Downloads\biuro-1.0.exe", "Biuro SA", "h0", False),
         ("java.exe uruchamia obcy plik JAR", r"C:\Program Files\Java\bin\java.exe", "Eclipse", "j1", False)]
RULES = {"ścieżka": lambda p, w, h: p.startswith((r"C:\Program Files", r"D:\Narzedzia")),
         "skrót": lambda p, w, h: h in {"h1", "j1"},
         "wydawca": lambda p, w, h: w in {"Biuro SA", "Eclipse"},
         "wydawca + min. wersja": lambda p, w, h: w in {"Biuro SA", "Eclipse"} and h != "h0"}


def appctl():
    return [{"plik": n, "dobry": ok, **{r: f(p, w, h) for r, f in RULES.items()}} for n, p, w, h, ok in FILES]


# --- model dziennika ASR: (reguła, GUID, uprawnione źródła [(nazwa, średnio zdarzeń, stacje)], podejrzane zdarzenia)
ASR = [("Office tworzy procesy potomne", "d4f940ab-401b-4efc-aadc-ad5f3c50688a", [("makro księgowości → raport.exe", 120, 6)], 3),
       ("odczyt pamięci lsass", "9e6c4e1f-7d60-472f-ba1a-a39ef669e4b2", [("agent inwentaryzacji", 900, 200)], 1),
       ("programy z poczty", "be9ba2d9-53ea-4cdc-84e5-9b1eeee46550", [], 7),
       ("podatne podpisane sterowniki", "56a863a9-875e-4185-98a7-b882c64b5ce5", [], 0),
       ("procesy z PsExec i WMI", "d1e49aac-8f56-4280-b9ba-993a6d77406c", [("narzędzie zarządzania stacjami", 2600, 200)], 2),
       ("programy rzadkie lub nowe", "01443614-cd74-433a-b99e-2ecdc07bfc25", [("własne buildy zespołu Java (jpackage)", 340, 14), ("program do druku etykiet", 60, 9)], 4)]


def asr():
    r, out = random.Random(2203), []
    for name, guid, legit, bad in ASR:
        src = Counter()
        for who, n, st in legit:
            src[who] = sum(r.random() < 0.9 for _ in range(n))
        good, st = sum(src.values()), max([s for _, _, s in legit] or [0])
        breaks = [w for w, _, _ in legit if w != "agent inwentaryzacji"]     # odmowa odczytu lsass nie psuje agenta — tylko hałasuje
        dec = "blokuj od razu" if not breaks else ("zostaw audyt" if st > 100 else "wyjątek, potem blokuj")
        out.append({"regula": name, "guid": guid, "zdarzenia": good + bad, "uprawnione": good, "podejrzane": bad, "zrodla": dict(src), "stacje": st, "decyzja": dec, "psuje": len(breaks)})
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps({"real": real(), "appctl": appctl(), "asr": asr()}, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
