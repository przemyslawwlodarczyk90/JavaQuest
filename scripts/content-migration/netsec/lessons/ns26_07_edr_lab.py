"""Lab 26/07: EDR i telemetria hostów w kontenerach — Falco 0.45.2 (modern eBPF) obserwuje aplikację Java.

Sieć Dockera 10.26.7.0/24: aplikacja (eclipse-temurin:25-jre-alpine, klasa kompilowana lokalnym JDK), „baza” 10.26.7.20:5432,
serwer atakującego 10.26.7.77 (HTTP :8000 z narzędziem, nasłuch :4444 dla reverse shella). Falco z regułami domyślnymi
i własnymi (lab_rules.yaml) czyta wywołania systemowe całego hosta Dockera.
Przebieg A (tylko detekcja): praca normalna (test fałszywych alarmów), RCE → scenariusz 8 technik, powłoka z terminalem
przez docker exec -t, wyciek danych przez sam proces JVM na dozwolony port (martwe pole).
Przebieg B (reakcja): watcher czyta alerty Falco i po pierwszym CRITICAL z kontenera aplikacji odłącza go od sieci
(izolacja hosta jak w EDR); sprawdzamy, które kroki ataku się nie udały, i czas od alertu do izolacji (zegar maszyny Dockera).
Uruchom (po source env.sh): python -I ns26_07_edr_lab.py [--json] [--keep-image]
"""
import collections
import json
import os
import shutil
import subprocess
import sys
import threading
import time
from datetime import datetime

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns26_07_edr_lab")
IMG = {"falco": "falcosecurity/falco:0.45.2", "jre": "eclipse-temurin:25-jre-alpine", "alpine": "alpine:3.22"}
NET = "ns2607"
NAMES = ["ns2607-falco", "ns2607-app", "ns2607-db", "ns2607-c2"]


def sh(*a, t=600):
    r = subprocess.run(list(a), capture_output=True, timeout=t)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def falco_alerts(since=None):
    args = ["docker", "logs"] + (["--since", since] if since else []) + ["ns2607-falco"]
    code, o, e = sh(*args)
    res = []
    for line in (o + "\n" + e).splitlines():
        line = line.strip()
        if line.startswith("{") and '"rule"' in line:
            try:
                res.append(json.loads(line))
            except ValueError:
                pass
    return res


def ts_ns(iso):
    # 2026-12-14T19:12:37.308676549+0000 → nanosekundy od epoki
    base, frac = iso[:19], iso[20:29]
    return int(datetime.strptime(base, "%Y-%m-%dT%H:%M:%S").replace(tzinfo=__import__("datetime").timezone.utc).timestamp()) * 10 ** 9 + int(frac.ljust(9, "0"))


def short(a):
    of = a.get("output_fields", {})
    return {"czas": a["time"][11:23], "regula": a["rule"], "priorytet": a["priority"], "proces": of.get("proc.name"), "rodzic": of.get("proc.pname"),
            "cmd": (of.get("proc.cmdline") or "")[:90], "plik": of.get("fd.name"), "kontener": of.get("container.name"),
            "mitre": [t for t in a.get("tags", []) if t.startswith("T") or t.startswith("mitre")]}


def start_falco(rules, extra=()):
    code, o, e = sh("docker", "run", "-d", "--name", "ns2607-falco", "--privileged", "--memory", "512m",
                    "-v", "/var/run/docker.sock:/host/var/run/docker.sock", "-v", "/proc:/host/proc:ro", "-v", "/etc:/host/etc:ro",
                    "-v", rules + ":/etc/falco/rules.d:ro", IMG["falco"], "falco", "-o", "engine.kind=modern_ebpf", "-o", "json_output=true",
                    "-o", "json_include_tags_property=true", "-o", "buffered_outputs=false", *extra)
    if code:
        raise RuntimeError(e)
    for _ in range(60):
        lg = sh("docker", "logs", "ns2607-falco")
        if "Enabled event sources" in lg[1] + lg[2]:
            break
        time.sleep(2)
    time.sleep(8)


def app_run(work, mode, extra_cmd=None, detach=False):
    sh("docker", "rm", "-f", "-v", "ns2607-app")
    cmd = f"java -cp /app Aplikacja {mode}" + (f"; {extra_cmd}" if extra_cmd else "")
    args = ["docker", "run", "--name", "ns2607-app", "--network", NET, "--ip", "10.26.7.10", "--memory", "384m", "-v", os.path.join(work, "app") + ":/app",
            IMG["jre"], "sh", "-c", cmd]
    if detach:
        args.insert(2, "-d")
    return sh(*args, t=300)


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    work = os.path.join(os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp"), "ns2607_work")
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(os.path.join(work, "app"))
    out = {"wersje": IMG}
    try:
        jh = os.environ.get("JAVA_HOME", "")
        code, o, e = sh(os.path.join(jh, "bin", "javac") if jh else "javac", "--release", "25", "-d", os.path.join(work, "app"), os.path.join(LAB, "Aplikacja.java"))
        if code:
            raise RuntimeError("javac: " + e)
        with open(os.path.join(LAB, "scenariusz.sh"), encoding="utf-8") as f, open(os.path.join(work, "app", "scenariusz.sh"), "w", encoding="utf-8", newline="\n") as g:
            g.write(f.read().replace("\r\n", "\n"))
        with open(os.path.join(work, "app", "application.properties"), "w", newline="\n") as f:
            f.write("spring.datasource.url=jdbc:postgresql://10.26.7.20:5432/sklep\n")
        for n in NAMES:
            sh("docker", "rm", "-f", "-v", n)
        sh("docker", "network", "rm", NET)
        sh("docker", "network", "create", "--subnet", "10.26.7.0/24", NET)
        sh("docker", "run", "-d", "--name", "ns2607-db", "--network", NET, "--ip", "10.26.7.20", IMG["alpine"], "sh", "-c",
           "while true; do nc -l -p 5432 | wc -c >> /tmp/odebrane; done")
        sh("docker", "run", "-d", "--name", "ns2607-c2", "--network", NET, "--ip", "10.26.7.77", IMG["alpine"], "sh", "-c",
           "(while true; do printf 'HTTP/1.0 200 OK\\r\\nContent-Length: 15\\r\\n\\r\\nnarzedzie-labu\\n' | nc -l -p 8000 > /dev/null; done) & "
           "while true; do (echo id; echo 'cat /etc/hostname'; sleep 1; echo exit) | nc -l -p 4444 >> /tmp/c2.log; done")
        rules = os.path.join(work, "rules")
        os.makedirs(rules)
        with open(os.path.join(LAB, "lab_rules.yaml"), encoding="utf-8") as f, open(os.path.join(rules, "lab_rules.yaml"), "w", encoding="utf-8", newline="\n") as g:
            g.write(f.read())
        start_falco(rules)
        lg = sh("docker", "logs", "ns2607-falco")
        ls = (lg[1] + lg[2]).splitlines()
        i0 = next((i for i, x in enumerate(ls) if "Loading rules" in x), 0)
        out["falco_start"] = [x[:200] for x in ls[i0:i0 + 14]]
        before = len(falco_alerts())
        # ---------- Przebieg A ----------
        phases = {}
        for name, mode, extra in [("normalny", "normalny", None), ("rce", "rce", None), ("wyciek", "wyciek", None)]:
            n0 = len(falco_alerts())
            code, o, e = app_run(work, mode, extra)
            time.sleep(3)
            al = falco_alerts()[n0:]
            phases[name] = {"wyjscie": o.strip().splitlines()[-14:], "alerty": [short(a) for a in al if a.get("output_fields", {}).get("container.name") == "ns2607-app"],
                            "alerty_inne_kontenery": [short(a) for a in al if a.get("output_fields", {}).get("container.name") != "ns2607-app"]}
        # powłoka z terminalem (docker exec -t) — administrator albo intruz z dostępem do Dockera
        n0 = len(falco_alerts())
        app_run(work, "normalny", "sleep 20", detach=True)
        time.sleep(4)
        sh("docker", "exec", "-t", "ns2607-app", "sh", "-c", "cat /etc/hostname; ls /app")
        time.sleep(3)
        al = falco_alerts()[n0:]
        phases["exec_tty"] = {"alerty": [short(a) for a in al if a.get("output_fields", {}).get("container.name") == "ns2607-app"]}
        sh("docker", "rm", "-f", "-v", "ns2607-app")
        db = sh("docker", "exec", "ns2607-db", "sh", "-c", "cat /tmp/odebrane")[1].split()
        out["db_odebrane_bajty"] = [int(x) for x in db if x.isdigit()]
        out["przebieg_A"] = phases
        out["alerty_przed_labem"] = before
        # ---------- Przebieg B: automatyczna izolacja ----------
        stan = {"izolacja_ns": None, "alert": None, "watcher_widzial": None}
        stop = threading.Event()
        since = sh("docker", "run", "--rm", IMG["alpine"], "date", "-u", "+%Y-%m-%dT%H:%M:%SZ")[1].strip()

        def watcher():
            while not stop.is_set():
                for a in falco_alerts(since):
                    of = a.get("output_fields", {})
                    if a["priority"] == "Critical" and of.get("container.name") == "ns2607-app" and stan["alert"] is None:
                        stan["alert"] = short(a)
                        stan["alert_ns"] = ts_ns(a["time"])
                        stan["watcher_widzial"] = time.time()
                        stan["app_id"] = sh("docker", "inspect", "-f", "{{.Id}}", "ns2607-app")[1].strip()
                        sh("docker", "network", "disconnect", "-f", NET, "ns2607-app")
                        stan["izolacja_host"] = time.time()
                        return
                time.sleep(0.2)
        th = threading.Thread(target=watcher, daemon=True)
        th.start()
        n0 = len(falco_alerts())
        code, o, e = app_run(work, "rce")
        stop.set()
        th.join(5)
        time.sleep(3)
        ev = sh("docker", "events", "--since", since, "--until", str(int(time.time())), "--filter", "type=network", "--filter", "event=disconnect",
                "--format", "{{.TimeNano}} {{.Actor.Attributes.container}}")[1].split()
        pary = list(zip(ev[0::2], ev[1::2]))
        disc_ns = next((int(t) for t, c in pary if c == stan.get("app_id")), None)
        al = falco_alerts()[n0:]
        out["przebieg_B"] = {"wyjscie": o.strip().splitlines()[-16:], "alert_wyzwalajacy": stan["alert"],
                             "alert_do_izolacji_ms": round((disc_ns - stan["alert_ns"]) / 1e6) if disc_ns and stan.get("alert_ns") else None,
                             "watcher_ms": round((stan["izolacja_host"] - stan["watcher_widzial"]) * 1000) if stan.get("izolacja_host") else None,
                             "alerty": [short(a) for a in al if a.get("output_fields", {}).get("container.name") == "ns2607-app"]}
        out["c2_log"] = sh("docker", "exec", "ns2607-c2", "sh", "-c", "cat /tmp/c2.log 2>/dev/null")[1].splitlines()[:6]
        st = sh("docker", "stats", "--no-stream", "--format", "{{.CPUPerc}} {{.MemUsage}}", "ns2607-falco")[1].strip()
        out["falco_zasoby"] = st
        # ---------- Przebieg C: rule_matching=all (każda pasująca reguła, nie tylko pierwsza) ----------
        sh("docker", "rm", "-f", "-v", "ns2607-falco")
        start_falco(rules, ["-o", "rule_matching=all"])
        n0 = len(falco_alerts())
        app_run(work, "rce")
        time.sleep(3)
        al = falco_alerts()[n0:]
        out["przebieg_C"] = {"alerty": [short(a) for a in al if a.get("output_fields", {}).get("container.name") == "ns2607-app"]}
        # podsumowania
        A = out["przebieg_A"]
        cnt = collections.Counter((x["regula"], x["priorytet"]) for x in A["rce"]["alerty"] + A["exec_tty"]["alerty"])
        out["reguly_A"] = [[r, p, n] for (r, p), n in cnt.most_common()]
        out["mitre_A"] = sorted({t for x in A["rce"]["alerty"] + A["exec_tty"]["alerty"] for t in x["mitre"] if t.startswith("T")})
    finally:
        for n in NAMES:
            sh("docker", "rm", "-f", "-v", n)
        sh("docker", "network", "rm", NET)
        if not keep:
            for img in IMG.values():
                if img not in had:
                    sh("docker", "rmi", "-f", img)
        shutil.rmtree(work, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1, default=str))


if __name__ == "__main__":
    main()
