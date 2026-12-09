"""Lab 23/12: logi aplikacji Spring Boot (tekst vs ECS JSON) i reguły alertów w Elasticsearch (ES|QL).

1. Maven: dwa przebiegi tego samego ruchu (TrafficTest) — tryb podatny (target/app-podatny.log) i bezpieczny
   (target/app-bezpieczny.json w ECS, wbudowane logowanie strukturalne Spring Boot 3.4).
2. Analiza plików: hasła i tokeny w logach, sfałszowane wiersze (CRLF), liczba zdarzeń bezpieczeństwa.
3. Elasticsearch 9.5 w Dockerze (pojedynczy węzeł, bez zabezpieczeń — tylko lab na 127.0.0.1): indeksowanie
   zdarzeń ECS i trzy reguły ES|QL: ≥ 20 odmów dostępu na użytkownika w minucie, ≥ 10 nieudanych logowań z adresu,
   udane logowanie z adresu, który wcześniej zgadywał hasło.
Uruchom: python -I ns23_12_logging_lab.py [--json] [--keep-image]   (ok. 3–5 min z pobraniem obrazu; sprząta po sobie)
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns23_12_logging_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
ES_IMG, ES_NAME, ES_PORT = "elasticsearch:9.5.7", "ns2312-es", 19200
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
RULES = {
    "R1": ("≥ 20 odmów dostępu jednego użytkownika w minucie",
           'FROM app-logs | WHERE event.action == "authz_fail" | STATS odmowy = COUNT(*) BY user.name, minuta = BUCKET(@timestamp, 1 minute) | WHERE odmowy >= 20'),
    "R2": ("≥ 10 nieudanych logowań z jednego adresu",
           'FROM app-logs | WHERE event.action == "authn_login_fail" | STATS proby = COUNT(*), konta = COUNT_DISTINCT(user.name) BY source.ip | WHERE proby >= 10'),
    "R3": ("udane logowanie z adresu z ≥ 10 nieudanymi",
           'FROM app-logs | WHERE event.category == "authentication" | STATS bledne = COUNT(CASE(event.outcome == "failure", 1, null)), udane = COUNT(CASE(event.outcome == "success", 1, null)) BY source.ip | WHERE bledne >= 10 AND udane > 0'),
    "R4": ("zmiana uprawnień (każde zdarzenie)",
           'FROM app-logs | WHERE event.action == "authz_admin" | KEEP @timestamp, user.name, source.ip, message'),
}


def dk(*a, t=600):
    r = subprocess.run(["docker", *a], capture_output=True, timeout=t)
    return r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def es(path, body=None, ctype="application/json"):
    req = urllib.request.Request(f"http://127.0.0.1:{ES_PORT}{path}", data=body, method="POST" if body is not None else "GET",
                                 headers={"Content-Type": ctype})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    tgt = os.path.join(LAB, "target")
    for f in ("app-podatny.log", "app-bezpieczny.json"):
        p = os.path.join(tgt, f)
        if os.path.exists(p):
            os.remove(p)
    env = dict(os.environ, JAVA_HOME=JAVA_HOME)
    for t in ("PodatnyTrafficTest", "BezpiecznyTrafficTest"):  # osobne JVM: konfiguracja logowania jest globalna
        subprocess.run(["cmd", "/c", os.path.join(ROOT, "mvnw.cmd"), "-o", "-q", "-f", os.path.join(LAB, "pom.xml"), "test", f"-Dtest={t}"],
                       capture_output=True, env=env, timeout=900, cwd=ROOT)
    plain = open(os.path.join(tgt, "app-podatny.log"), encoding="utf-8").read().splitlines()
    ecs_lines = open(os.path.join(tgt, "app-bezpieczny.json"), encoding="utf-8").read().splitlines()
    ecs = [json.loads(l) for l in ecs_lines if l.strip()]
    secrets = ["Kubek-2026!", "Plakat-2026!", "sess_", "haslo3", "generated security password"]
    forged = [l for l in plain if "token=sess_forged" in l]
    out = {
        "tekst": {
            "wiersze": len(plain),
            "sekrety": {s: sum(1 for l in plain if s in l) for s in secrets},
            "sfalszowany_wiersz": forged[0][:140] if forged else "",
            "nieudane_logowania": sum(1 for l in plain if "Login failed" in l),
            "odmowy_dostepu": sum(1 for l in plain if "authz" in l or "orders/" in l),
            "zmiana_rol": sum(1 for l in plain if "role" in l.lower()),
            "przyklad": [l[:150] for l in plain if "lab.app" in l][:3],
        },
        "ecs": {
            "wiersze": len(ecs),
            "sekrety": {s: sum(1 for l in ecs_lines if s in l) for s in secrets},
            "zdarzenia": {},
            "wstrzykniecie": next((e["user.name"] for e in ecs if str(e.get("user.name", "")).startswith("eve")), ""),
            "przyklad": next(e for e in ecs if e.get("event.action") == "authz_fail"),
        },
    }
    for e in ecs:
        a = e.get("event.action")
        if a:
            out["ecs"]["zdarzenia"][a] = out["ecs"]["zdarzenia"].get(a, 0) + 1

    had = bool(dk("images", "-q", ES_IMG)[0])
    dk("rm", "-f", ES_NAME)
    try:
        o, e = dk("run", "-d", "--name", ES_NAME, "-p", f"127.0.0.1:{ES_PORT}:9200", "-e", "discovery.type=single-node",
                  "-e", "xpack.security.enabled=false", "-e", "ES_JAVA_OPTS=-Xms512m -Xmx512m", ES_IMG, t=1800)
        assert o, e
        for _ in range(120):
            try:
                if es("/_cluster/health")["status"] in ("green", "yellow"):
                    break
            except Exception:  # noqa: BLE001 — węzeł jeszcze startuje
                time.sleep(2)
        version = es("/")["version"]["number"]
        bulk = "".join(json.dumps({"index": {}}) + "\n" + json.dumps(d) + "\n" for d in ecs if d.get("event.action"))
        es("/app-logs/_bulk?refresh=true", bulk.encode("utf-8"), "application/x-ndjson")
        out["elasticsearch"] = version
        out["indeks_dokumenty"] = es("/app-logs/_count")["count"]
        out["reguly"] = {}
        for rid, (name, q) in RULES.items():
            r = es("/_query?format=json", json.dumps({"query": q}).encode("utf-8"))
            cols = [c["name"] for c in r["columns"]]
            out["reguly"][rid] = {"nazwa": name, "zapytanie": q, "wyniki": [dict(zip(cols, v)) for v in r["values"]]}
    finally:
        dk("rm", "-f", ES_NAME)
        if not had and "--keep-image" not in sys.argv:
            dk("rmi", "-f", ES_IMG)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
