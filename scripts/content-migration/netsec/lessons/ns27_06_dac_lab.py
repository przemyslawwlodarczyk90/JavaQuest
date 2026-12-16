"""Lab 27/06: detekcje jako kod — potok lint → konwersja → test w silniku docelowym → plan → wdrożenie → dryf → wycofanie.

Silnik: prawdziwy Elasticsearch 9.5.7 (zip dla Windows, SHA-512, jak w labie 26/04) na 127.0.0.1. Reguły Sigma konwertuje pySigma do ES|QL.
Elastic Security ma własny magazyn reguł w Kibanie; lab używa prostszego odpowiednika: indeks „detekcje” + wykonawca w Pythonie.
Uruchom (po source env.sh): python ns27_06_dac_lab.py [--json] [--keep-es]
"""
import hashlib
import importlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
es = importlib.import_module("ns26_04_queries_lab")      # start_es / stop_es / http
URL = f"http://127.0.0.1:{es.ES_PORT}"
POLA = {"ParentImage", "Image", "CommandLine", "Computer", "User", "action", "outcome", "records", "user_name", "src_ip"}
PAKIETY = ["pysigma==2.5.0", "pysigma-backend-elasticsearch==2.2.1"]


def z(i, atak=None, **k):
    return {"@timestamp": f"2026-12-16T08:{i // 60:02d}:{i % 60:02d}Z", "nr": i, "oczekiwana": atak, **k}


def proc(i, atak, cmd, host="sklep-api-1", user="app", img="/bin/sh", rodzic="/opt/jdk/bin/java"):
    return z(i, atak, ParentImage=rodzic, Image=img, CommandLine=cmd, Computer=host, User=user)


def aud(i, atak, akcja, user="anna", ip="203.0.113.50", rek=0):
    return z(i, atak, action=akcja, outcome="success", user_name=user, src_ip=ip, records=rek)


TESTY = [
    proc(1, "01", "sh -c id"), proc(2, "01", "dash -c env", img="/bin/dash"), proc(3, "01", "sh -c ./gradlew test; id", "ci-01", "ci"),
    proc(4, None, "sh -c ./gradlew test", "ci-01", "ci"), proc(5, None, "bash", img="/usr/bin/bash", rodzic="/usr/sbin/sshd"),
    aud(6, "02", "customer_export", rek=14200), aud(7, "02", "customer_export", rek=1000), aud(8, "02", "customer_export", "svc-raport", rek=52000),
    aud(9, None, "customer_export", rek=999), aud(10, None, "customer_export", "svc-raport", "10.20.7.15", 52000),
    aud(11, "03", "canary_key_used"), aud(12, None, "login"),
]
# historia bez znanych ataków: próg szumu
HISTORIA = [proc(100 + k, None, f"sh -c ./gradlew build --n={k}", "ci-01", "ci") for k in range(60)] + [aud(300 + k, None, "customer_export", rek=40 + k) for k in range(200)] \
    + [aud(600 + k, None, "login", f"u{k}", f"192.0.2.{k % 250}") for k in range(300)]
LIMIT_SZUMU = 5


def api(m, sciezka, body=None):
    try:
        return 200, es.http(URL + sciezka, body, m)
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def bulk(indeks, dok):
    linie = "".join(json.dumps({"index": {"_index": indeks, "_id": str(d["nr"])}}) + "\n" + json.dumps(d, ensure_ascii=False) + "\n" for d in dok)
    r = es.http(URL + "/_bulk?refresh=true", linie.encode(), "POST", "application/x-ndjson")
    assert not r["errors"], r


class Potok:
    def __init__(self):
        from sigma.backends.elasticsearch import ESQLBackend
        from sigma.collection import SigmaCollection
        from sigma.exceptions import SigmaError
        self.B, self.C, self.E = ESQLBackend, SigmaCollection, SigmaError

    def pola(self, r):
        for d in r.detection.detections.values():
            stos = list(d.detection_items)
            while stos:
                x = stos.pop()
                if hasattr(x, "detection_items"):
                    stos += x.detection_items
                elif x.field:
                    yield x.field

    def lint(self, tekst):
        bl = []
        try:
            rr = self.C.from_yaml(tekst).rules
        except self.E as e:
            return [], [f"{type(e).__name__}: {str(e)[:90]}"]
        ids = [str(r.id) for r in rr]
        bl += [f"powtórzone id {i}" for i in {x for x in ids if ids.count(x) > 1}]
        for r in rr:
            obce = set(self.pola(r)) - POLA
            if obce:
                bl.append(f"nieznane pola: {', '.join(sorted(obce))}")
            if not r.author:
                bl.append("brak właściciela (author)")
            c = r.custom_attributes.get("custom", {})
            if not c.get("przeglad") or not c.get("runbook"):
                bl.append("brak daty przeglądu lub runbooka")
            if not any(re.fullmatch(r"t\d{4}(\.\d{3})?", t.name) for t in r.tags):
                bl.append("brak techniki ATT&CK")
        return rr, bl

    def konwertuj(self, r, indeks):
        q = self.B().convert_rule(r)[0]
        assert q.startswith("from * "), q
        return q.replace("from * ", f"from {indeks} ", 1) + " | limit 1000"

    def wykonaj(self, q):
        kod, o = api("POST", "/_query", {"query": q})
        if kod != 200:
            raise RuntimeError(json.dumps(o)[:300])
        n = [c["name"] for c in o["columns"]]
        return [dict(zip(n, w)) for w in o["values"]]

    def test(self, rr):
        bl = []
        for r in rr:
            n = str(r.id)[-2:]
            tr = {w["nr"] for w in self.wykonaj(self.konwertuj(r, "testy"))}
            cel = {t["nr"] for t in TESTY if t["oczekiwana"] == n}
            if cel - tr:
                bl.append(f"reguła {n}: pominięte przypadki {sorted(cel - tr)}")
            if tr - cel:
                bl.append(f"reguła {n}: fałszywe przypadki {sorted(tr - cel)}")
            szum = len(self.wykonaj(self.konwertuj(r, "historia")))
            if szum > LIMIT_SZUMU:
                bl.append(f"reguła {n}: {szum} trafień w historii (limit {LIMIT_SZUMU})")
        return bl

    def sprawdz(self, tekst):
        """Zwraca (etap, błędy); etap None = wszystko przeszło."""
        rr, bl = self.lint(tekst)
        if bl:
            return "lint", bl, rr
        bl = self.test(rr)
        return ("test" if bl else None), bl, rr

    # --- wdrożenie ---
    def stan_repo(self, rr, wersja):
        w = {}
        for r in rr:
            q = self.konwertuj(r, "prod")
            d = {"tytul": r.title, "poziom": r.level.name.lower(), "zapytanie": q, "wlaczona": True}
            d["skrot"] = hashlib.sha256(json.dumps(d, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]
            w[str(r.id)] = {**d, "wersja": wersja}
        return w

    def stan_siem(self):
        kod, o = api("GET", "/detekcje/_search?size=1000&seq_no_primary_term=true")
        return {h["_id"]: h for h in o["hits"]["hits"]} if kod == 200 else {}

    def plan(self, repo):
        siem, p = self.stan_siem(), {"dodaj": [], "zmień": [], "wyłącz": [], "bez zmian": []}
        for i, d in repo.items():
            if i not in siem:
                p["dodaj"].append(i)
            else:
                s = siem[i]["_source"]
                # skrót liczymy z treści w SIEM, a nie ufamy zapisanemu polu
                akt = hashlib.sha256(json.dumps({k: s[k] for k in ("tytul", "poziom", "zapytanie", "wlaczona")}, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]
                p["bez zmian" if akt == d["skrot"] else "zmień"].append(i)
        p["wyłącz"] = [i for i, h in siem.items() if i not in repo and h["_source"]["wlaczona"]]
        return p, siem

    def zastosuj(self, repo, p, siem):
        for i in p["dodaj"]:
            k, o = api("PUT", f"/detekcje/_create/{i}?refresh=true", repo[i])
            assert k == 200, o
        for i in p["zmień"] + p["wyłącz"]:
            h = siem[i]
            d = repo[i] if i in repo else {**h["_source"], "wlaczona": False}
            k, o = api("PUT", f"/detekcje/_doc/{i}?refresh=true&if_seq_no={h['_seq_no']}&if_primary_term={h['_primary_term']}", d)
            if k == 409:
                raise RuntimeError("konflikt: ktoś zmienił regułę po przygotowaniu planu")
            assert k == 200, o

    def uruchom(self):
        """Wykonawca: deterministyczny identyfikator alertu sprawia, że powtórzenie nie tworzy duplikatu."""
        nowe = powt = 0
        for i, h in self.stan_siem().items():
            if not h["_source"]["wlaczona"]:
                continue
            for w in self.wykonaj(h["_source"]["zapytanie"]):
                a = hashlib.sha256(f"{i}|{w['_index']}|{w['_id']}".encode()).hexdigest()[:24]
                k, _ = api("PUT", f"/alerty/_create/{a}?refresh=true", {"regula": i, "zdarzenie": w["_id"], "wersja": h["_source"]["wersja"]})
                nowe += k == 200
                powt += k == 409
        return {"nowe": nowe, "pominięte_powtórzenia": powt}


def zmiana(t, a, b):
    assert t.count(a) >= 1, a
    return t.replace(a, b, 1)


def main():
    kat = tempfile.mkdtemp(prefix="ns2706_", dir=os.environ.get("LAB_TMP"))
    p = None
    try:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", kat, *PAKIETY], check=True)
        sys.path.insert(0, kat)
        p = es.start_es(kat)
        for _ in range(180):
            try:
                wer = es.http(URL, t=3)["version"]["number"]
                break
            except Exception:
                time.sleep(1)
        else:
            raise RuntimeError("Elasticsearch nie wystartował")
        wynik = scenariusz(Potok())
        wynik["es"] = wer
    finally:
        es.stop_es(p)
        shutil.rmtree(kat, ignore_errors=True)
        if "--keep-es" not in sys.argv:
            time.sleep(2)
            shutil.rmtree(es.ES_DIR, ignore_errors=True)
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for k, v in wynik.items():
        print(k, json.dumps(v, ensure_ascii=False))


def scenariusz(P):
    map_ = {"mappings": {"properties": {**{k: {"type": "keyword"} for k in POLA | {"oczekiwana"}}, "records": {"type": "long"}, "nr": {"type": "integer"}, "@timestamp": {"type": "date"}}}}
    for n, d in (("testy", TESTY), ("historia", HISTORIA), ("prod", TESTY + HISTORIA)):
        k, o = api("PUT", "/" + n, map_)
        assert k == 200, o
        bulk(n, d)
    k, o = api("PUT", "/detekcje", {"mappings": {"properties": {"zapytanie": {"type": "keyword", "index": False}, "wlaczona": {"type": "boolean"}}}})
    assert k == 200, o
    baza = (Path(__file__).with_suffix("") / "reguly.yml").read_text(encoding="utf-8")
    w = {}
    etap, bl, rr = P.sprawdz(baza)
    assert etap is None, bl
    w["testow"], w["historia"] = len(TESTY), len(HISTORIA)
    pr = {
        "nieznany modyfikator": zmiana(baza, "ParentImage|endswith", "ParentImage|konczy"),
        "literówka w polu": zmiana(baza, "ParentImage|endswith", "ParentImge|endswith"),
        "brak właściciela": zmiana(baza, "author: detekcje@example.com\n", ""),
        "skopiowane id": zmiana(baza, "270602", "270601"),
        "wyjątek na cały host CI": zmiana(baza, ", User: ci, CommandLine|re: '^sh -c \\./gradlew [A-Za-z0-9 :=._-]+$'", ""),
        "próg 2000 rekordów": zmiana(baza, "records|gte: 1000", "records|gte: 2000"),
        "usunięty wyjątek CI": zmiana(baza, "rodzic and powloka and not wyjatek_ci", "rodzic and powloka"),
        "poprawna zmiana opisu": zmiana(baza, "title: Użycie klucza-przynęty", "title: Użycie klucza-przynęty (canary)"),
    }
    w["pr"] = {n: [e or "przeszła", b[:2]] for n, t in pr.items() for e, b, _ in [P.sprawdz(t)]}
    # wdrożenie v1 i powtórzenie (idempotencja)
    r1 = P.stan_repo(rr, "v1")
    pl, si = P.plan(r1)
    w["plan1"] = {k: len(v) for k, v in pl.items()}
    P.zastosuj(r1, pl, si)
    w["plan1_powtórnie"] = {k: len(v) for k, v in P.plan(r1)[0].items()}
    w["uruchomienie1"], w["uruchomienie2"] = P.uruchom(), P.uruchom()
    # dryf: ktoś wyłącza regułę w konsoli
    i1 = next(iter(r1))
    api("POST", f"/detekcje/_update/{i1}?refresh=true", {"doc": {"wlaczona": False}})
    pl, si = P.plan(r1)
    w["dryf"] = {"wykryty": pl["zmień"] == [i1], "pole_skrot_bez_zmian": si[i1]["_source"]["skrot"] == r1[i1]["skrot"]}
    # konflikt: zmiana w SIEM między planem a wdrożeniem
    api("POST", f"/detekcje/_update/{i1}?refresh=true", {"doc": {"tytul": "zmiana w ostatniej chwili"}})
    try:
        P.zastosuj(r1, pl, si)
        w["konflikt"] = "brak"
    except RuntimeError as e:
        w["konflikt"] = str(e)
    pl, si = P.plan(r1)
    P.zastosuj(r1, pl, si)
    # v2: nowa wersja bez reguły 02 (wycofanie), potem powrót do v1
    _, _, rr2 = P.sprawdz(pr["poprawna zmiana opisu"])
    r2 = P.stan_repo([r for r in rr2 if not str(r.id).endswith("02")], "v2")
    pl, si = P.plan(r2)
    w["plan2"] = {k: len(v) for k, v in pl.items()}
    P.zastosuj(r2, pl, si)
    w["wlaczone_v2"] = sum(h["_source"]["wlaczona"] for h in P.stan_siem().values())
    pl, si = P.plan(r1)
    w["plan_powrotu"] = {k: len(v) for k, v in pl.items()}
    P.zastosuj(r1, pl, si)
    w["po_powrocie_bez_zmian"] = len(P.plan(r1)[0]["bez zmian"])
    w["zapytanie"] = r1[i1]["zapytanie"]
    return w


if __name__ == "__main__":
    main()
