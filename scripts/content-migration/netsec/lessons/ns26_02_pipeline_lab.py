"""Lab 26/02: potok logów — Fluent Bit 5.2 zbiera logi Nginx, auth.log i Spring Boot (ECS), normalizuje do ECS i wysyła do Elastic.

Docker: Elasticsearch 9.5.7 (single-node, 512 MB sterty), nginx 1.30.9 (prawdziwe żądania HTTP z nagłówkiem X-Forwarded-For),
Fluent Bit 5.2.1 (tail ×3, parsery regex/syslog/json, filtr Lua: mapowanie ECS, drugie maskowanie, wzbogacenie o strefę
sieci i właściciela zasobu, event.ingested; bufor na dysku). Faza A: ruch zwykły i atakujący (skan ścieżek, zgadywanie haseł
SSH, nieudane logowania w aplikacji, dane osobowe w URL i komunikacie). Faza B: Elasticsearch zatrzymany, logi napływają,
Fluent Bit buforuje na dysku, po wznowieniu — dostarczone bez strat. Zapytania: rozkład źródeł, korelacja adresu atakującego
we wszystkich trzech źródłach, dane wrażliwe po potoku, opóźnienie ingestu, kompletność pól.
Uruchom (po source env.sh): python -I ns26_02_pipeline_lab.py [--json] [--keep-image]
"""
import json
import os
import random
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns26_02_pipeline_lab")
IMG = {"es": "elasticsearch:9.5.7", "fb": "fluent/fluent-bit:5.2.1", "nginx": "nginx:1.30.9-alpine-slim"}
NET, VOL = "ns2602net", "ns2602-bufor"
ES_PORT, NG_PORT, FB_PORT = 19202, 18260, 12020
ATAK = "203.0.113.50"
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")


def sh(*a, t=600):
    r = subprocess.run(list(a), capture_output=True, timeout=t, env=ENV)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def es(path, body=None, method=None):
    data = json.dumps(body).encode() if body is not None else (b"" if method == "POST" else None)
    req = urllib.request.Request(f"http://127.0.0.1:{ES_PORT}{path}", data=data,
                                 headers={"Content-Type": "application/json"}, method=method or ("POST" if body is not None else "GET"))
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())


def count(q=None):
    try:
        es("/lab-logs/_refresh", None, "POST")
        return es("/lab-logs/_count", {"query": q} if q else {"query": {"match_all": {}}})["count"]
    except Exception:
        return -1


def wait_count(n, t=180):
    for _ in range(t // 2):
        c = count()
        if c >= n:
            return c
        time.sleep(2)
    return count()


def nginx_ruch(rnd, n_zwykle, atak=True):
    urls = ["/", "/api/produkty", "/api/koszyk", "/api/zamowienia/Z-1001", "/login"]
    skan = ["/.env", "/wp-login.php", "/actuator/env", "/.git/config", "/admin", "/phpmyadmin/", "/server-status", "/backup.zip",
            "/api/../../etc/passwd", "/console", "/config.json", "/solr/admin", "/jmx-console", "/.aws/credentials", "/debug/pprof", "/cgi-bin/luci"]
    reqs = [(rnd.choice(urls), f"10.24.{rnd.randint(1, 9)}.{rnd.randint(2, 250)}", "Mozilla/5.0 (Windows NT 10.0) Chrome/142") for _ in range(n_zwykle)]
    if atak:
        reqs += [(p, ATAK, "Mozilla/5.0 zgrab/0.x") for p in skan for _ in range(2)]
        reqs.append(("/login?email=jan.kowalski@example.com&pesel=44051401458", "10.24.3.7", "Mozilla/5.0 Firefox/145"))
    rnd.shuffle(reqs)
    for path, ip, ua in reqs:
        try:
            urllib.request.urlopen(urllib.request.Request(f"http://127.0.0.1:{NG_PORT}{path}", headers={"X-Forwarded-For": ip, "User-Agent": ua}), timeout=5).read()
        except (urllib.error.HTTPError, urllib.error.URLError):
            pass
    return len(reqs)


def auth_linie(rnd, n_ok, n_atak, start):
    out, t = [], start
    for i in range(n_ok + n_atak):
        t += timedelta(seconds=rnd.randint(1, 20))
        ts = f"{t:%b} {t.day:2d} {t:%H:%M:%S}"        # format syslog RFC 3164: dzień dopełniony spacją
        if i < n_ok:
            out.append(f"{ts} bastion-01 sshd[{4000 + i}]: Accepted publickey for deploy from 10.24.0.{rnd.randint(5, 9)} port {rnd.randint(40000, 60000)} ssh2: ED25519 SHA256:abc")
        else:
            u = rnd.choice(["root", "admin", "oracle", "ubuntu", "test"])
            inv = "" if u in ("root", "ubuntu") else "invalid user "
            out.append(f"{ts} bastion-01 sshd[{5000 + i}]: Failed password for {inv}{u} from {ATAK} port {rnd.randint(40000, 60000)} ssh2")
    return out


def sklep_linie(rnd, start):
    out, t = [], start
    for i in range(20):
        t += timedelta(seconds=rnd.randint(1, 15))
        atak = i >= 12
        ev = {"@timestamp": t.strftime("%Y-%m-%dT%H:%M:%S.") + f"{rnd.randint(0, 999):03d}Z", "log": {"level": "WARN" if atak else "INFO", "logger": "AUDYT"},
              "service": {"name": "sklep", "version": "2.3.0"}, "message": "Nieudane uwierzytelnienie" if atak else "Udane uwierzytelnienie",
              "event": {"category": "authentication", "action": "logowanie", "outcome": "failure" if atak else "success"},
              "user": {"name": rnd.choice(["admin", "anna", "test"]) if atak else rnd.choice(["anna", "piotr", "ola"])},
              "source": {"ip": ATAK if atak else f"10.24.{rnd.randint(1, 9)}.{rnd.randint(2, 250)}"}}
        out.append(json.dumps(ev, ensure_ascii=False))
    out.append(json.dumps({"@timestamp": t.strftime("%Y-%m-%dT%H:%M:%S.500Z"), "log": {"level": "INFO", "logger": "lab.Raporty"}, "service": {"name": "sklep"},
                           "message": "Wysłano raport do jan.kowalski@example.com dla klienta 44051401458"}, ensure_ascii=False))
    return out


def append(path, lines):
    with open(path, "a", encoding="utf-8", newline="\n") as f:
        for l in lines:
            f.write(l + "\n")


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2602_", dir=base)
    rnd = random.Random(2602)
    out = {"obrazy": IMG}
    try:
        logi = os.path.join(work, "logi")
        for d in ["nginx", "sklep"]:
            os.makedirs(os.path.join(logi, d))
        for f in ["nginx/access.log", "auth.log", "sklep/app-ecs.log"]:
            open(os.path.join(logi, f), "w").close()
        L, W = LAB.replace("\\", "/"), logi.replace("\\", "/")
        for n in ["ns2602-es", "ns2602-fb", "ns2602-nginx"]:
            sh("docker", "rm", "-f", "-v", n)
        sh("docker", "network", "rm", NET)
        sh("docker", "volume", "rm", VOL)
        sh("docker", "network", "create", NET)
        sh("docker", "volume", "create", VOL)
        code, o, e = sh("docker", "run", "-d", "--name", "ns2602-es", "--network", NET, "--memory", "1200m", "-p", f"127.0.0.1:{ES_PORT}:9200",
                        "-e", "discovery.type=single-node", "-e", "xpack.security.enabled=false", "-e", "ES_JAVA_OPTS=-Xms512m -Xmx512m",
                        "-e", "cluster.routing.allocation.disk.threshold_enabled=false", IMG["es"], t=1200)
        if code:
            raise RuntimeError("es: " + e)
        for _ in range(120):
            try:
                if es("/_cluster/health")["status"] in ("green", "yellow"):
                    break
            except Exception:
                pass
            time.sleep(3)
        es("/lab-logs", {"mappings": {"properties": {"source": {"properties": {"ip": {"type": "ip"}}}, "event": {"properties": {"ingested": {"type": "date"}}}}}}, "PUT")
        sh("docker", "run", "-d", "--name", "ns2602-nginx", "--network", NET, "--memory", "64m", "-p", f"127.0.0.1:{NG_PORT}:80",
           "-v", f"{L}/nginx.conf:/etc/nginx/nginx.conf:ro", "-v", f"{W}:/logi", IMG["nginx"], t=600)
        code, o, e = sh("docker", "run", "-d", "--name", "ns2602-fb", "--network", NET, "--memory", "128m", "-p", f"127.0.0.1:{FB_PORT}:2020",
                        "-v", f"{L}:/lab:ro", "-v", f"{W}:/logi:ro", "-v", f"{VOL}:/bufor", IMG["fb"], "/fluent-bit/bin/fluent-bit", "-c", "/lab/fluent-bit.yaml", t=600)
        if code:
            raise RuntimeError("fluent-bit: " + e)
        time.sleep(3)
        # ---- faza A ----
        now = datetime.now(timezone.utc).replace(microsecond=0)
        n_ng = nginx_ruch(rnd, 150)
        auth = auth_linie(rnd, 8, 12, now - timedelta(minutes=10))
        append(os.path.join(logi, "auth.log"), auth)
        sk = sklep_linie(rnd, now - timedelta(minutes=8))
        append(os.path.join(logi, "sklep", "app-ecs.log"), sk)
        oczek_a = n_ng + len(auth) + len(sk)
        out["faza_a"] = {"nginx": n_ng, "auth": len(auth), "sklep": len(sk), "oczekiwane": oczek_a, "w_elastic": wait_count(oczek_a)}
        # ---- faza B: awaria Elasticsearch ----
        sh("docker", "stop", "ns2602-es", t=120)
        n_ng2 = nginx_ruch(rnd, 30, atak=False)
        auth2 = auth_linie(rnd, 5, 15, now)
        append(os.path.join(logi, "auth.log"), auth2)
        time.sleep(15)
        try:
            st = json.loads(urllib.request.urlopen(f"http://127.0.0.1:{FB_PORT}/api/v1/storage", timeout=5).read())
            bufor = st.get("storage_layer", {}).get("chunks", {})
        except Exception as ex:
            bufor = {"blad": str(ex)[:100]}
        fb_log = sh("docker", "logs", "--tail", "200", "ns2602-fb")
        bledy = [l for l in (fb_log[1] + fb_log[2]).splitlines() if "error" in l.lower() or "retry" in l.lower()][-3:]
        sh("docker", "start", "ns2602-es", t=120)
        for _ in range(120):
            try:
                if es("/_cluster/health")["status"] in ("green", "yellow"):
                    break
            except Exception:
                pass
            time.sleep(3)
        oczek = oczek_a + n_ng2 + len(auth2)
        t0 = time.time()
        out["faza_b"] = {"dopisane_podczas_awarii": n_ng2 + len(auth2), "bufor_fluent_bit": bufor, "logi_fluent_bit": [l[:160] for l in bledy],
                         "oczekiwane_razem": oczek, "w_elastic_po_wznowieniu": wait_count(oczek, 300), "sekundy_do_dostarczenia": round(time.time() - t0)}
        # ---- zapytania ----
        agg = lambda field, q=None, size=10: [(b["key"], b["doc_count"]) for b in es("/lab-logs/_search", {"size": 0, "query": q or {"match_all": {}},
                                               "aggs": {"a": {"terms": {"field": field, "size": size}}}})["aggregations"]["a"]["buckets"]]
        out["zrodla"] = agg("event.dataset.keyword")
        out["porazki_wg_ip"] = agg("source.ip", {"term": {"event.outcome.keyword": "failure"}}, 5)
        out["atakujacy_wg_zrodla"] = agg("event.dataset.keyword", {"term": {"source.ip": ATAK}})
        out["atakujacy_ssh_uzytkownicy"] = agg("user.name.keyword", {"bool": {"filter": [{"term": {"source.ip": ATAK}}, {"term": {"event.dataset.keyword": "system.auth"}}]}})
        out["atakujacy_sciezki"] = [h["_source"]["url"]["original"] for h in es("/lab-logs/_search", {"size": 5, "query": {"bool": {"filter": [
            {"term": {"source.ip": ATAK}}, {"term": {"event.dataset.keyword": "nginx.access"}}]}}, "_source": ["url.original"]})["hits"]["hits"]]
        out["strefy"] = agg("labels.strefa_zrodla.keyword")
        out["wlasciciele"] = agg("labels.wlasciciel.keyword")
        out["dane_wrazliwe"] = {"pesel": count({"query_string": {"query": "\"44051401458\""}}), "email_jawny": count({"query_string": {"query": "\"jan.kowalski@example.com\""}}),
                                "zamaskowane": [h["_source"].get("url", {}).get("original") or h["_source"].get("message") for h in es("/lab-logs/_search", {"size": 3, "query": {
                                    "query_string": {"query": "\"j***@example.com\""}}})["hits"]["hits"]]}
        lag = es("/lab-logs/_search", {"size": 0, "aggs": {"l": {"avg": {"script": {"source": "doc['event.ingested'].value.toInstant().toEpochMilli() - doc['@timestamp'].value.toInstant().toEpochMilli()"}}}}})
        out["opoznienie_ingestu_s"] = round(lag["aggregations"]["l"]["value"] / 1000, 1) if lag["aggregations"]["l"]["value"] is not None else None
        total = count()
        out["kompletnosc"] = {f: round(100 * count({"exists": {"field": f}}) / total) for f in ["@timestamp", "event.dataset", "event.outcome", "source.ip", "user.name", "event.ingested"]}
        out["przyklad"] = es("/lab-logs/_search", {"size": 1, "query": {"bool": {"filter": [{"term": {"source.ip": ATAK}}, {"term": {"event.dataset.keyword": "system.auth"}}]}}})["hits"]["hits"][0]["_source"]
        out["mapowanie_pol"] = len(json.dumps(es("/lab-logs/_mapping")))
    finally:
        for n in ["ns2602-es", "ns2602-fb", "ns2602-nginx"]:
            sh("docker", "rm", "-f", "-v", n)
        sh("docker", "network", "rm", NET)
        sh("docker", "volume", "rm", VOL)
        if not keep:
            for i in IMG.values():
                if i not in had:
                    sh("docker", "rmi", "-f", i)
        shutil.rmtree(work, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1, default=str))


if __name__ == "__main__":
    main()
