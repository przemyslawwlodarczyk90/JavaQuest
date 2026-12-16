"""Lab 26/11: deception — canary token w repozytorium Git, rekordy-przynęty w bazie i port-honeypot (stdlib + git).

Wszystko działa wyłącznie na 127.0.0.0/8, pliki powstają w katalogu tymczasowym (LAB_TMP) i są usuwane.
Elementy: usługa HTTP z bazą SQLite (500 klientów, w tym 5 przynęt), repozytorium Git z fikcyjnym kluczem-przynętą,
nasłuch TCP udający panel administracyjny, zdarzenia w układzie ECS i reguła „SIEM” tworząca alerty.
Scenariusze: zwykły ruch, nocna kopia, skaner, kradzież klucza, wolny eksport; do tego przypadki, których pułapka NIE wykrywa.
Uruchom: python -I ns26_11_deception_lab.py [--json]
"""
import hashlib
import hmac
import http.client
import json
import math
import os
import random
import re
import secrets
import shutil
import socket
import sqlite3
import stat
import subprocess
import sys
import tempfile
import threading
import time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

sys.stdout.reconfigure(encoding="utf-8")
R = random.Random(2611)
SEKRET = secrets.token_bytes(32)      # zna go tylko usługa; nie trafia do repozytorium
KLUCZ_OK = "skl_" + secrets.token_hex(12)
MIEJSCA = {"c01": "repozytorium sklep-api, historia pliku deploy/backup.env", "c02": "wiki zespołu, strona Wdrożenia"}
N, PRZYNETY = 500, 5
KOPIA, SKANER, ATAK = "127.0.0.60", "127.0.0.50", "127.0.0.99"
ZDARZENIA, BLOKADA = [], threading.Lock()


def canary(ident):
    return f"skl_{ident}" + hmac.new(SEKRET, ident.encode(), hashlib.sha256).hexdigest()[:21]


def rozpoznaj(klucz):
    """Zwraca identyfikator miejsca, jeśli klucz jest naszą przynętą (porównanie w stałym czasie)."""
    return next((i for i in MIEJSCA if hmac.compare_digest(canary(i), klucz)), None)


def zdarzenie(akcja, ip, **pola):
    with BLOKADA:
        ZDARZENIA.append({"@timestamp": datetime.now(timezone.utc).isoformat(), "t": time.perf_counter(), "event.action": akcja, "source.ip": ip, **pola})


def baza(sciezka):
    db = sqlite3.connect(sciezka)
    db.execute("CREATE TABLE klient(id INTEGER PRIMARY KEY, nazwa TEXT, email TEXT)")
    # osobna tabela z listą przynęt: aplikacja nie ujawnia jej w API
    db.execute("CREATE TABLE przyneta(klient_id INTEGER PRIMARY KEY)")
    przynety = sorted(R.sample(range(1, N + 1), PRZYNETY))
    imiona = ["Anna", "Jan", "Ewa", "Piotr", "Maria", "Adam", "Zofia", "Tomasz"]
    nazw = ["Lis", "Wrona", "Sowa", "Kos", "Bocian", "Jelonek", "Zając", "Dudek"]
    db.executemany("INSERT INTO klient VALUES(?,?,?)", [(i, f"{R.choice(imiona)} {R.choice(nazw)}", f"klient{i}@example.com") for i in range(1, N + 1)])
    db.executemany("INSERT INTO przyneta VALUES(?)", [(i,) for i in przynety])
    db.commit()
    db.close()
    return przynety


def usluga(sciezka):
    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def odp(self, kod, dane):
            b = json.dumps(dane, ensure_ascii=False).encode()
            self.send_response(kod)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)

        def do_GET(self):
            ip, u = self.client_address[0], urlsplit(self.path)
            klucz = self.headers.get("X-Api-Key", "")
            miejsce = rozpoznaj(klucz)
            if miejsce:
                # zwykła odpowiedź 401: atakujący nie dowiaduje się, że trafił na pułapkę
                zdarzenie("canary_key_used", ip, token=miejsce, sciezka=u.path)
                return self.odp(401, {"blad": "nieprawidłowy klucz"})
            if not hmac.compare_digest(klucz, KLUCZ_OK):
                zdarzenie("auth_failed", ip)
                return self.odp(401, {"blad": "nieprawidłowy klucz"})
            q = parse_qs(u.query)
            db = sqlite3.connect(sciezka)
            try:
                if "id" in q:
                    w = db.execute("SELECT id,nazwa,email FROM klient WHERE id=?", (int(q["id"][0]),)).fetchall()
                else:
                    w = db.execute("SELECT id,nazwa,email FROM klient WHERE id>? ORDER BY id LIMIT ?", (int(q.get("po", ["0"])[0]), min(500, int(q.get("ile", ["20"])[0])))).fetchall()
                trafione = [x[0] for x in db.execute("SELECT klient_id FROM przyneta")]
            finally:
                db.close()
            ids = {x[0] for x in w}
            zdarzenie("klienci_odczyt", ip, rekordow=len(w))
            if ids & set(trafione):
                zdarzenie("honey_record_read", ip, przynety=sorted(ids & set(trafione)), rekordow=len(w))
            self.odp(200, [{"id": a, "nazwa": b, "email": c} for a, b, c in w])
    s = ThreadingHTTPServer(("127.0.0.1", 0), H)
    s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def honeypot():
    """Port bez żadnej funkcji: każde połączenie jest podejrzane. Nic nie wykonuje i nie przyjmuje danych logowania."""
    g = socket.create_server(("127.0.0.1", 0))

    def petla():
        while True:
            try:
                c, adr = g.accept()
            except OSError:
                return
            zdarzenie("honeypot_connect", adr[0])
            c.close()
    threading.Thread(target=petla, daemon=True).start()
    return g


def get(port, sciezka, klucz, ip):
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=10, source_address=(ip, 0))
    try:
        c.request("GET", sciezka, headers={"X-Api-Key": klucz})
        o = c.getresponse()
        return o.status, json.loads(o.read())
    finally:
        c.close()


def git(repo, *a):
    return subprocess.run(["git", "-c", "user.name=lab", "-c", "user.email=lab@example.com", "-c", "core.autocrlf=false", "-c", "commit.gpgsign=false", *a],
                          cwd=repo, check=True, capture_output=True, text=True, encoding="utf-8").stdout


def repozytorium(repo):
    os.makedirs(os.path.join(repo, "deploy"))
    git(repo, "init", "-q")
    p = os.path.join(repo, "deploy", "backup.env")
    with open(p, "w", encoding="utf-8") as f:
        f.write(f"SKLEP_API_KEY={canary('c01')}\n")
    git(repo, "add", ".")
    git(repo, "commit", "-q", "-m", "skrypt kopii")
    with open(p, "w", encoding="utf-8") as f:
        f.write("SKLEP_API_KEY=${SKLEP_API_KEY}\n")
    git(repo, "add", ".")
    git(repo, "commit", "-q", "-m", "klucz ze zmiennej")


# SIEM: zdarzenie-pułapka → alert; wyjątki są wąskie (akcja + adres), reszta pozostaje czynna
WYJATKI = {("honey_record_read", KOPIA), ("honeypot_connect", SKANER)}
PULAPKI = {"canary_key_used": "krytyczny", "honey_record_read": "wysoki", "honeypot_connect": "wysoki"}


def siem(zd, wyjatki):
    return [z for z in zd if z["event.action"] in PULAPKI and (z["event.action"], z["source.ip"]) not in wyjatki]


def prog(zd, limit=100):
    """Reguła porównawcza: pojedyncza odpowiedź z co najmniej `limit` rekordami."""
    return [z for z in zd if z["event.action"] == "klienci_odczyt" and z["rekordow"] >= limit]


def wykrycie(n, k, m):
    return 1 - math.comb(n - k, m) / math.comb(n, m)


def czekaj(akcja, ip, ile=1):
    for _ in range(200):
        with BLOKADA:
            if sum(z["event.action"] == akcja and z["source.ip"] == ip for z in ZDARZENIA) >= ile:
                return
        time.sleep(0.01)
    raise RuntimeError("brak zdarzenia " + akcja)


def usun(sciezka):
    def zapis(f, p, _):          # pliki obiektów Gita są tylko do odczytu
        os.chmod(p, stat.S_IWRITE)
        f(p)
    shutil.rmtree(sciezka, onexc=zapis)


def main():
    tmp = tempfile.mkdtemp(prefix="ns2611_", dir=os.environ.get("LAB_TMP"))
    s = g = None
    sc = {}

    def scen(nazwa, f):
        a = len(ZDARZENIA)
        dod = f() or {}
        z = ZDARZENIA[a:]
        sc[nazwa] = {"zdarzen": len(z), "alerty_bez_wyjatkow": len(siem(z, set())), "alerty": len(siem(z, WYJATKI)),
                     "alerty_progu": len(prog(z)), "akcje": sorted({x["event.action"] for x in siem(z, set())}), **dod}
    try:
        sciezka, repo = os.path.join(tmp, "sklep.db"), os.path.join(tmp, "repo")
        os.makedirs(repo)
        przynety = baza(sciezka)
        repozytorium(repo)
        s, g = usluga(sciezka), honeypot()
        port, gport = s.server_address[1], g.getsockname()[1]
        prawdziwi = [i for i in range(1, N + 1) if i not in przynety]

        def zwykly():
            for k in range(600):
                kod, _ = get(port, f"/api/klienci?id={R.choice(prawdziwi)}", KLUCZ_OK, f"127.0.0.{11 + k % 20}")
                assert kod == 200
            for k in range(5):
                get(port, "/api/klienci?id=1", "literowka", "127.0.0.15")

        def kopia():
            assert len(get(port, "/api/klienci?ile=500", KLUCZ_OK, KOPIA)[1]) == N

        def skaner():
            socket.create_connection(("127.0.0.1", gport), timeout=5, source_address=(SKANER, 0)).close()
            czekaj("honeypot_connect", SKANER)

        def klucz():
            obecny = open(os.path.join(repo, "deploy", "backup.env"), encoding="utf-8").read()
            wzor = r"skl_[0-9a-z]{24}"
            hist = set(re.findall(wzor, git(repo, "log", "-p")))
            t0 = time.perf_counter()
            kod, tresc = get(port, "/api/klienci", hist.copy().pop(), ATAK)
            al = [z for z in siem(ZDARZENIA, WYJATKI) if z["event.action"] == "canary_key_used"][-1]
            zly = get(port, "/api/klienci", "skl_" + "0" * 24, "127.0.0.98")
            return {"w_biezacym_pliku": len(re.findall(wzor, obecny)), "w_historii": len(hist), "kod": kod, "miejsce": MIEJSCA[al["token"]],
                    "odpowiedz_jak_zly_klucz": zly == (kod, tresc), "ponizej_sekundy": al["t"] - t0 < 1,
                    "zdarzenie": {k: ("2026-12-16T…Z" if k == "@timestamp" else v) for k, v in al.items() if k != "t"}}

        def bez_uzycia():
            git(repo, "log", "-p")      # samo przeczytanie historii na własnym dysku nie zostawia śladu w usłudze

        def port_honeypot():
            socket.create_connection(("127.0.0.1", gport), timeout=5, source_address=(ATAK, 0)).close()
            czekaj("honeypot_connect", ATAK)

        def wolny():
            po, zapytan, pierwszy = 0, 0, None
            while True:
                w = get(port, f"/api/klienci?po={po}&ile=20", KLUCZ_OK, ATAK)[1]
                if not w:
                    break
                zapytan += 1
                if pierwszy is None and {x["id"] for x in w} & set(przynety):
                    pierwszy = zapytan
                po = w[-1]["id"]
            return {"zapytan": zapytan, "pierwszy_alert_po_zapytaniu": pierwszy, "rekordow_do_alertu": pierwszy * 20}

        def maly():
            ids = [i for i in prawdziwi if i < przynety[0]][:10]
            for i in ids:
                get(port, f"/api/klienci?id={i}", KLUCZ_OK, ATAK)
            return {"rekordow": len(ids)}

        def kopia_przejeta():           # atakujący działa z adresu serwera kopii: wyjątek go ukrywa
            get(port, "/api/klienci?ile=500", KLUCZ_OK, KOPIA)

        for n, f in [("zwykły ruch", zwykly), ("nocna kopia bazy", kopia), ("zgłoszony skaner", skaner), ("klucz z historii Gita", klucz),
                     ("klucz tylko odczytany", bez_uzycia), ("połączenie z honeypotem", port_honeypot), ("wolny eksport po 20", wolny),
                     ("kradzież 10 rekordów", maly), ("eksport z serwera kopii", kopia_przejeta)]:
            scen(n, f)
        # prawdopodobieństwo trafienia w przynętę: wzór i symulacja losowego wyboru m rekordów
        szanse = []
        for m in (10, 50, 100, 200, 300):
            traf = sum(bool(set(R.sample(range(1, N + 1), m)) & set(przynety)) for _ in range(20000)) / 20000
            szanse.append({"m": m, "wzor": round(wykrycie(N, PRZYNETY, m), 3), "symulacja": round(traf, 3)})
        potrzeba = next(k for k in range(1, N) if wykrycie(N, k, 50) >= 0.95)
        wynik = {"scenariusze": sc, "szanse": szanse, "klientow": N, "przynet": PRZYNETY, "przynety": przynety, "przynet_na_95_przy_50": potrzeba,
                 "zdarzen": len(ZDARZENIA), "podrobiony_rozpoznany": rozpoznaj("skl_c01" + "0" * 21) is not None}
    finally:
        if s:
            s.shutdown()
            s.server_close()
        if g:
            g.close()
        usun(tmp)
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for k, v in wynik["scenariusze"].items():
        print(k.ljust(26), json.dumps(v, ensure_ascii=False))
    print(json.dumps({k: v for k, v in wynik.items() if k != "scenariusze"}, ensure_ascii=False))


if __name__ == "__main__":
    main()
