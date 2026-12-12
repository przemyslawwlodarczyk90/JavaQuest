"""Lab 26/01: strategia logowania bezpieczeństwa — Spring Boot 4.0.9 z natywnym logowaniem ECS i analiza jak u odbiorcy logów.

1) Maven: aplikacja (ns26_01_logging_lab) z zdarzeniami audytu (uwierzytelnienie, autoryzacja, zmiana konfiguracji, walidacja,
   start/stop) jako pary klucz-wartość SLF4J 2 → plik ECS (logging.structured.format.file=ecs) i maskowaniem danych w JSON;
   test przechodzi scenariusz przez prawdziwy serwer HTTP.
2) Analiza: pokrycie listy kontrolnej (OWASP Logging Cheat Sheet), kompletność pól ECS, dane wrażliwe w pliku ECS i na
   konsoli (format tekstowy bez maskowania), integralność — łańcuch skrótów SHA-256 i wykrycie usuniętego wpisu,
   rozjazd zegarów dwóch źródeł (aplikacja i WAF przesunięty o 127 s) i jego korekta, szacunek wolumenu i retencji.
Uruchom (po source env.sh): python -I ns26_01_logging_lab.py [--json]
"""
import glob
import hashlib
import json
import os
import re
import shutil
import statistics
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns26_01_logging_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
LISTA = [  # (wymaganie z OWASP Logging Cheat Sheet / ASVS V7, akcja w logu)
    ("udane uwierzytelnienie", "logowanie", "success"), ("nieudane uwierzytelnienie", "logowanie", "failure"),
    ("odmowa autoryzacji", "odmowa-dostepu", "failure"), ("zmiana konfiguracji", "zmiana-konfiguracji", "success"),
    ("błąd walidacji danych wejściowych", "blad-walidacji", "failure"), ("start aplikacji", "start-aplikacji", "success"),
    ("zatrzymanie aplikacji", "zatrzymanie-aplikacji", "success"), ("wylogowanie", "wylogowanie", None),
    ("zmiana hasła / uprawnień", "zmiana-uprawnien", None), ("eksport danych osobowych", "eksport-danych", None),
    ("żądanie bez uwierzytelnienia do chronionego zasobu", "brak-uwierzytelnienia", None)]
POLA = ["@timestamp", "event.action", "event.outcome", "event.category", "user.name", "source.ip", "service.name", "service.version"]
PESEL_RX = re.compile(r"(?<!\d)\d{11}(?!\d)")
EMAIL_RX = re.compile(r"[\w.+-]{2,}@[\w-]+\.[\w.]+")


def get(d, path):
    for p in path.split("."):
        if p == "@timestamp":
            return d.get(p)
        if not isinstance(d, dict) or p not in d:
            return None
        d = d[p]
    return d


def chain(lines, key=b""):
    h, out = b"\x00" * 32, []
    for ln in lines:
        h = hashlib.sha256(key + h + ln.encode("utf-8")).digest()
        out.append(h.hex())
    return out


def main():
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2601_", dir=base)
    logf = os.path.join(work, "app-ecs.log")
    out = {}
    try:
        env = {**os.environ, "JAVA_HOME": JAVA_HOME, "LOG_FILE": logf, "MAVEN_OPTS": "-Xmx384m -XX:+UseSerialGC"}
        r = subprocess.run([os.path.join(ROOT, "mvnw.cmd"), "-q", "-B", "-f", os.path.join(LAB, "pom.xml"), "test", "-DargLine=-Xmx256m -XX:+UseSerialGC"],
                           capture_output=True, timeout=900, env=env)
        konsola = r.stdout.decode("utf-8", "replace") + r.stderr.decode("utf-8", "replace")
        if r.returncode:
            raise RuntimeError(konsola[-3000:])
        lines = [l for l in open(logf, encoding="utf-8").read().splitlines() if l.strip()]
        ev = [json.loads(l) for l in lines]
        audyt = [e for e in ev if get(e, "log.logger") == "AUDYT"]
        out["wpisy"] = {"wszystkie": len(ev), "audyt": len(audyt), "srednio_bajtow": round(sum(len(l.encode()) for l in lines) / len(lines))}
        out["przyklad"] = next(e for e in audyt if get(e, "event.action") == "zmiana-konfiguracji")
        # 1) pokrycie listy kontrolnej
        pok = []
        for opis, akcja, wynik in LISTA:
            n = sum(1 for e in audyt if get(e, "event.action") == akcja and (wynik is None or get(e, "event.outcome") == wynik))
            pok.append({"wymaganie": opis, "zdarzen": n})
        out["pokrycie"] = pok
        out["pokrycie_procent"] = round(100 * sum(1 for p in pok if p["zdarzen"]) / len(pok))
        # 2) kompletność pól w zdarzeniach audytu
        out["kompletnosc_pol"] = {p: round(100 * sum(1 for e in audyt if get(e, p) not in (None, "")) / len(audyt)) for p in POLA}
        # 3) dane wrażliwe: plik ECS vs konsola (format tekstowy)
        txt = "\n".join(lines)
        out["dane_wrazliwe"] = {"plik_ecs_pesel": len(PESEL_RX.findall(txt)), "plik_ecs_email_jawny": len(EMAIL_RX.findall(txt)),
                                "plik_ecs_hasla": txt.count("Haslo-"), "konsola_pesel": len(PESEL_RX.findall(re.sub(r"PID \d+|\d{4}-\d\d-\d\dT[\d:.+]+", "", konsola))),
                                "konsola_email_jawny": len(EMAIL_RX.findall(konsola)),
                                "zamaskowany_wpis": next(e["message"] for e in ev if "Nowy klient" in e.get("message", ""))}
        # 4) integralność: łańcuch skrótów i wykrycie usunięcia
        ch = chain(lines)
        usuniety = next(i for i, e in enumerate(ev) if get(e, "event.outcome") == "failure" and get(e, "event.action") == "logowanie") + 1
        zmienione = lines[:usuniety] + lines[usuniety + 1:]
        ch2 = chain(zmienione)
        pierwsza_rozbieznosc = next((i for i, (a, b) in enumerate(zip(ch, ch2)) if a != b), None)
        out["integralnosc"] = {"wpisow": len(lines), "kotwica_koncowa": ch[-1][:16], "usuniety_wpis": usuniety,
                               "wykryto_na_pozycji": pierwsza_rozbieznosc, "kotwica_po_zmianie": ch2[-1][:16], "zgodne": ch[-1] == ch2[-1]}
        # 5) zegary: WAF przesunięty o +127 s
        app = [(datetime.fromisoformat(e["@timestamp"].replace("Z", "+00:00")), get(e, "event.action"), get(e, "user.name")) for e in audyt if get(e, "event.category") in ("authentication", "iam", "configuration", "web")]
        waf = [(t - timedelta(milliseconds=4) + timedelta(seconds=127), "waf:request", u) for t, a, u in app]
        merged = sorted([(t, "app", a) for t, a, u in app] + [(t, "waf", a) for t, a, u in waf])
        naiwnie_pierwsze_waf = next(i for i, m in enumerate(merged) if m[1] == "waf")
        offset = statistics.median((w[0] - a[0]).total_seconds() for w, a in zip(waf, app))
        poprawione = sorted([(t, "app") for t, a, u in app] + [(t - timedelta(seconds=round(offset)), "waf") for t, a, u in waf])
        out["zegary"] = {"zdarzen_app": len(app), "naiwnie_pierwsze_zdarzenie_waf_na_pozycji": naiwnie_pierwsze_waf,
                         "oszacowane_przesuniecie_s": round(offset, 3), "po_korekcie_kolejnosc": [s for _, s in poprawione[:6]]}
        # 6) wolumen i retencja (założenia jawne)
        avg = out["wpisy"]["srednio_bajtow"]
        zal = {"zdarzen_na_s_audyt": 40, "zdarzen_na_s_aplikacja": 400, "kompresja_archiwum": 8, "dni_goracych": 90, "dni_archiwum": 365}
        dzien = (zal["zdarzen_na_s_audyt"] + zal["zdarzen_na_s_aplikacja"]) * 86400 * avg
        out["wolumen"] = {"zalozenia": zal, "GB_dziennie": round(dzien / 1e9, 1), "goracy_GB": round(dzien * zal["dni_goracych"] / 1e9),
                          "archiwum_GB": round(dzien * zal["dni_archiwum"] / zal["kompresja_archiwum"] / 1e9),
                          "tylko_audyt_GB_rok": round(zal["zdarzen_na_s_audyt"] * 86400 * avg * 365 / 1e9)}
    finally:
        shutil.rmtree(work, ignore_errors=True)
        shutil.rmtree(os.path.join(LAB, "target"), ignore_errors=True)
        for p in glob.glob(os.path.join(base, "mockitoboot*.jar")) + glob.glob(os.path.join(base, "tomcat.*")):
            shutil.rmtree(p, ignore_errors=True) if os.path.isdir(p) else os.remove(p)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1, default=str))


if __name__ == "__main__":
    main()
