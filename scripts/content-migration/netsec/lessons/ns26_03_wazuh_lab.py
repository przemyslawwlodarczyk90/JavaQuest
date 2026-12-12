"""Lab 26/03: SIEM na przykładzie Wazuh — dekodery, reguły, korelacja, listy CDB i alerty.

Docker: wazuh/wazuh-manager:4.14.11 (sam manager — analysisd, logcollector, wazuh-db; bez indexera i dashboardu, które
potrzebują kilku GB RAM). Manager czyta trzy źródła (auth.log w syslog, nginx w formacie combined, logi ECS aplikacji w JSON)
z katalogu zamontowanego z hosta; własne reguły (local_rules.xml) dla aplikacji: nieudane logowanie, korelacja częstości po
source.ip, krytyczny alert na udane logowanie z adresu z listy CDB (threat intel), zmiana konfiguracji.
Najpierw wazuh-logtest pokazuje fazy dekodowania i dopasowania dla trzech przykładowych linii, potem napływa scenariusz
(zwykły ruch + atakujący 203.0.113.50: skan WWW, zgadywanie haseł SSH, zgadywanie haseł w aplikacji i w końcu udane logowanie).
Analiza alerts.json: reguły, poziomy, MITRE, korelacja źródeł po adresie, stosunek szumu do sygnału.
Uruchom (po source env.sh): python -I ns26_03_wazuh_lab.py [--json] [--keep-image]
"""
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns26_03_wazuh_lab")
IMG, NAME = "wazuh/wazuh-manager:4.14.11", "ns2603-wazuh"
ATAK = "203.0.113.50"
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")


def sh(*a, t=600, inp=None):
    r = subprocess.run(list(a), capture_output=True, timeout=t, env=ENV, input=inp)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def dx(cmd, inp=None, t=300):
    return sh("docker", "exec", "-i", NAME, "sh", "-c", cmd, inp=inp, t=t)


def append(path, lines):
    with open(path, "a", encoding="utf-8", newline="\n") as f:
        for l in lines:
            f.write(l + "\n")


def syslog_ts():
    t = datetime.now()
    return f"{t:%b} {t.day:2d} {t:%H:%M:%S}"


def clf_ts():
    return datetime.now(timezone.utc).strftime("%d/%b/%Y:%H:%M:%S +0000")


def ecs(action, outcome, user, ip):
    return json.dumps({"@timestamp": datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z"), "service": {"name": "sklep"},
                       "log": {"logger": "AUDYT"}, "event": {"category": "authentication", "action": action, "outcome": outcome},
                       "user": {"name": user}, "source": {"ip": ip}, "message": f"{action} {outcome}"})


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2603_", dir=base)
    rnd = random.Random(2603)
    out = {"obraz": IMG}
    try:
        logi = os.path.join(work, "logi")
        for d in ["nginx", "sklep"]:
            os.makedirs(os.path.join(logi, d))
        P = {"auth": os.path.join(logi, "auth.log"), "nginx": os.path.join(logi, "nginx", "access.log"), "sklep": os.path.join(logi, "sklep", "app-ecs.log")}
        for p in P.values():
            open(p, "w").close()
        sh("docker", "rm", "-f", "-v", NAME)
        code, o, e = sh("docker", "run", "-d", "--name", NAME, "--memory", "1g", "-v", f"{logi.replace(chr(92), '/')}:/lab/logi:ro", IMG, t=1200)
        if code:
            raise RuntimeError(e)
        for _ in range(90):
            if "wazuh-analysisd is running" in dx("/var/ossec/bin/wazuh-control status")[1]:
                break
            time.sleep(4)
        # konfiguracja: reguły, lista CDB, źródła
        for f, dst in [("local_rules.xml", "/var/ossec/etc/rules/local_rules.xml"), ("zle-adresy", "/var/ossec/etc/lists/zle-adresy"), ("localfile.xml", "/tmp/localfile.xml")]:
            sh("docker", "cp", os.path.join(LAB, f), f"{NAME}:{dst}")
        dx("chown wazuh:wazuh /var/ossec/etc/rules/local_rules.xml /var/ossec/etc/lists/zle-adresy; "
           "sed -i 's#<list>etc/lists/audit-keys</list>#<list>etc/lists/audit-keys</list>\\n    <list>etc/lists/zle-adresy</list>#' /var/ossec/etc/ossec.conf; "
           "awk 'BEGIN{done=0} /<\\/ossec_config>/ && !done {system(\"cat /tmp/localfile.xml\"); done=1} {print}' /var/ossec/etc/ossec.conf > /tmp/o && cat /tmp/o > /var/ossec/etc/ossec.conf")
        code, o, e = dx("/var/ossec/bin/wazuh-control restart")
        for _ in range(60):
            if "wazuh-analysisd is running" in dx("/var/ossec/bin/wazuh-control status")[1] and "wazuh-logcollector is running" in dx("/var/ossec/bin/wazuh-control status")[1]:
                break
            time.sleep(3)
        time.sleep(8)
        out["wersja"] = dx("/var/ossec/bin/wazuh-control info -v")[1].strip()
        # 1) wazuh-logtest: fazy dekodowania
        probki = {"auth": f"{syslog_ts()} bastion-01 sshd[4242]: Failed password for invalid user oracle from {ATAK} port 51234 ssh2",
                  "nginx": f'{ATAK} - - [{clf_ts()}] "GET /.env HTTP/1.1" 404 153 "-" "zgrab/0.x"',
                  "sklep": ecs("logowanie", "failure", "admin", ATAK)}
        lt = {}
        for k, line in probki.items():
            code, o, e = sh("docker", "exec", "-i", NAME, "/var/ossec/bin/wazuh-logtest", inp=(line + "\n").encode(), t=120)
            txt = o + e
            dec = re.search(r"name: '([^']+)'", txt.split("Phase 2")[-1]) if "Phase 2" in txt else None
            f3 = txt.split("Phase 3")[-1] if "Phase 3" in txt else ""      # tylko faza reguł (w fazie 2 „id” to np. kod HTTP)
            rid = re.search(r"id: '(\d+)'", f3)
            lvl = re.search(r"level: '(\d+)'", f3)
            desc = re.search(r"description: '([^']+)'", f3)
            pola = re.findall(r"\t([\w.]+): '([^']*)'", txt.split("Phase 2")[-1].split("Phase 3")[0]) if "Phase 2" in txt else []
            lt[k] = {"dekoder": dec.group(1) if dec else None, "regula": rid.group(1) if rid else None, "poziom": int(lvl.group(1)) if lvl else None,
                     "opis": desc.group(1) if desc else None, "pola": pola[:8]}
        out["logtest"] = lt
        # 2) scenariusz
        t0 = time.time()
        for i in range(4):
            append(P["auth"], [f"{syslog_ts()} bastion-01 sshd[{3000 + i}]: Accepted publickey for deploy from 10.24.0.{5 + i} port {rnd.randint(40000, 60000)} ssh2: ED25519 SHA256:x"])
        normal = [f'10.24.{rnd.randint(1, 9)}.{rnd.randint(2, 250)} - - [{clf_ts()}] "GET {rnd.choice(["/", "/api/produkty", "/api/koszyk"])} HTTP/1.1" 200 512 "-" "Mozilla/5.0 Chrome/142"' for _ in range(60)]
        append(P["nginx"], normal)
        append(P["sklep"], [ecs("logowanie", "success", rnd.choice(["anna", "piotr", "ola"]), f"10.24.3.{rnd.randint(2, 250)}") for _ in range(10)])
        time.sleep(3)
        skan = ["/.env", "/wp-login.php", "/actuator/env", "/.git/config", "/admin", "/phpmyadmin/", "/server-status", "/backup.zip", "/console",
                "/config.json", "/solr/admin", "/jmx-console", "/.aws/credentials", "/debug/pprof", "/cgi-bin/luci", "/vendor/phpunit/x.php", "/xmlrpc.php", "/.svn/entries"]
        for i, p in enumerate(skan):
            append(P["nginx"], [f'{ATAK} - - [{clf_ts()}] "GET {p} HTTP/1.1" 404 153 "-" "Mozilla/5.0 zgrab/0.x"'])
            if i % 3 == 0:
                time.sleep(0.5)
        for i in range(10):
            u = rnd.choice(["oracle", "test", "admin", "postgres"])
            append(P["auth"], [f"{syslog_ts()} bastion-01 sshd[{5000 + i}]: Failed password for invalid user {u} from {ATAK} port {rnd.randint(40000, 60000)} ssh2"])
            time.sleep(0.3)
        for i in range(9):
            append(P["auth"], [f"{syslog_ts()} bastion-01 sshd[{5100 + i}]: Failed password for root from {ATAK} port {rnd.randint(40000, 60000)} ssh2"])
            time.sleep(0.3)
        for i in range(7):
            append(P["sklep"], [ecs("logowanie", "failure", rnd.choice(["admin", "test", "anna"]), ATAK)])
            time.sleep(0.3)
        append(P["sklep"], [ecs("logowanie", "success", "test", ATAK)])
        append(P["sklep"], [json.dumps({"service": {"name": "sklep"}, "event": {"action": "zmiana-konfiguracji", "outcome": "success"}, "user": {"name": "test"},
                                        "source": {"ip": ATAK}, "message": "limit-zwrotow 3 -> 99"})])
        append(P["sklep"], [ecs("logowanie", "success", "anna", "198.51.100.77")])
        time.sleep(25)
        out["scenariusz_s"] = round(time.time() - t0)
        # 3) alerty
        code, raw, e = dx("cat /var/ossec/logs/alerts/alerts.json")
        alerts = []
        for l in raw.splitlines():
            try:
                a = json.loads(l)
            except ValueError:
                continue
            loc = a.get("location", "")
            if loc.startswith("/lab/logi"):
                alerts.append(a)
        out["alerty"] = len(alerts)
        reg = Counter((a["rule"]["id"], a["rule"]["level"], a["rule"]["description"]) for a in alerts)
        out["reguly"] = [[rid, lvl, d[:110], n] for (rid, lvl, d), n in sorted(reg.items(), key=lambda x: (-x[0][1], x[0][0]))]
        out["poziomy"] = sorted(Counter(a["rule"]["level"] for a in alerts).items())
        out["mitre"] = Counter(t for a in alerts for t in (a["rule"].get("mitre", {}) or {}).get("id", [])).most_common(8)
        ip_zrodla = defaultdict(set)
        for a in alerts:
            d = a.get("data", {})
            ip = d.get("srcip") or (d.get("source", {}) or {}).get("ip")
            if ip:
                ip_zrodla[ip].add(a["location"].split("/")[-1])
        out["korelacja_ip"] = {ip: sorted(s) for ip, s in ip_zrodla.items() if len(s) > 1 or ip in (ATAK, "198.51.100.77")}
        out["wysokie"] = [{"czas": a["timestamp"][11:19], "regula": a["rule"]["id"], "poziom": a["rule"]["level"], "opis": a["rule"]["description"][:120],
                           "zrodlo": a["location"].split("/")[-1]} for a in alerts if a["rule"]["level"] >= 10]
        out["przyklad_alertu"] = next(({k: a[k] for k in ("rule", "data", "location", "decoder") if k in a} for a in alerts if a["rule"]["id"] == "100203"), None)
        out["szum"] = {"poziom_do_6": sum(1 for a in alerts if a["rule"]["level"] <= 6), "poziom_od_10": sum(1 for a in alerts if a["rule"]["level"] >= 10)}
        out["linie_wejscia"] = {k: sum(1 for _ in open(p, encoding="utf-8")) for k, p in P.items()}
        out["pamiec"] = sh("docker", "stats", "--no-stream", "--format", "{{.MemUsage}}", NAME)[1].strip()
    finally:
        sh("docker", "rm", "-f", "-v", NAME)
        if not keep and IMG not in had:
            sh("docker", "rmi", "-f", IMG)
        shutil.rmtree(work, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1, default=str))


if __name__ == "__main__":
    main()
