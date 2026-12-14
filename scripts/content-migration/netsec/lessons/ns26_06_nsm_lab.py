"""Lab 26/06: monitorowanie bezpieczeństwa sieci — alert IDS, przepływ i log aplikacji w jednej osi czasu.

Sieć Dockera 10.26.6.0/24: usługa sklepu (Python, HTTP :8080 + HTTPS :8443, log JSON z portem klienta), klienci:
curl (monitoring), java.net.http.HttpClient z JDK 25 (usługa wewnętrzna), atakujący (Python http.client z User-Agentem Chrome).
tcpdump w przestrzeni sieciowej usługi zapisuje pełny pcap. Suricata 8.0.8 (ET Open, JA3/JA4) analizuje pcap.
Python: Community ID v1 liczony dla wpisów logu aplikacji (adres i port klienta) i porównany z Suricatą, oś czasu
alert → przepływ → żądania aplikacji, odciski JA4 kontra deklarowany User-Agent, baseline bajtów na przepływ, objętość danych.
Uruchom (po source env.sh): python -I ns26_06_nsm_lab.py [--json] [--keep-image]
"""
import base64
import collections
import hashlib
import ipaddress
import json
import os
import shutil
import statistics
import subprocess
import sys
import time

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns26_06_nsm_lab")
IMG = {"py": "python:3.13-alpine", "curl": "curlimages/curl:8.17.0", "java": "eclipse-temurin:25-jre", "alpine": "alpine:3.22", "sur": "jasonish/suricata:8.0.8"}
NET, APP = "ns2606", "10.26.6.10"
IPS = {"monitoring (curl)": "10.26.6.21", "zamowienia-serwis (Java)": "10.26.6.22", "atakujacy (Python)": "10.26.6.66"}
NAMES = ["ns2606-app", "ns2606-cap", "ns2606-curl", "ns2606-java", "ns2606-att", "ns2606-sur"]


def sh(*a, t=900):
    r = subprocess.run(list(a), capture_output=True, timeout=t)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def community_id(src, dst, sport, dport, proto=6, seed=0):
    """Community ID v1 (github.com/corelight/community-id-spec): SHA-1 z seed, adresów, protokołu i portów w kolejności kanonicznej."""
    a, b = ipaddress.ip_address(src).packed, ipaddress.ip_address(dst).packed
    if (a, sport) > (b, dport):
        a, b, sport, dport = b, a, dport, sport
    data = seed.to_bytes(2, "big") + a + b + bytes([proto, 0]) + sport.to_bytes(2, "big") + dport.to_bytes(2, "big")
    return "1:" + base64.b64encode(hashlib.sha1(data).digest()).decode()


def readj(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        return [json.loads(x) for x in f if x.strip().startswith("{")]


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    work = os.path.join(os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp"), "ns2606_work")
    shutil.rmtree(work, ignore_errors=True)
    for d in ["app", "pcap", "sur", "java", "rules"]:
        os.makedirs(os.path.join(work, d))
    out = {"wersje": IMG}
    try:
        # Klient Java kompilowany lokalnym JDK, uruchamiany w obrazie JRE
        jh = os.environ.get("JAVA_HOME", "")
        javac = os.path.join(jh, "bin", "javac") if jh else "javac"
        code, o, e = sh(javac, "--release", "25", "-d", os.path.join(work, "java"), os.path.join(LAB, "Klient.java"))
        if code:
            raise RuntimeError("javac: " + e)
        for n in NAMES:
            sh("docker", "rm", "-f", "-v", n)
        sh("docker", "network", "rm", NET)
        sh("docker", "network", "create", "--subnet", "10.26.6.0/24", NET)
        lab_m = ["-v", LAB + ":/lab:ro"]
        app_cmd = ("apk add -q --no-cache openssl >/dev/null && openssl req -x509 -newkey rsa:2048 -nodes -days 2 -subj /CN=app "
                   "-addext subjectAltName=DNS:app -keyout /tmp/key.pem -out /tmp/cert.pem 2>/dev/null && python -u /lab/serwer.py")
        code, o, e = sh("docker", "run", "-d", "--name", "ns2606-app", "--network", NET, "--ip", APP, "--network-alias", "app", "--memory", "256m",
                        *lab_m, "-v", os.path.join(work, "app") + ":/out", IMG["py"], "sh", "-c", app_cmd)
        if code:
            raise RuntimeError(e)
        for _ in range(60):
            if os.path.exists(os.path.join(work, "app", "gotowe")):
                break
            time.sleep(1)
        code, o, e = sh("docker", "run", "-d", "--name", "ns2606-cap", "--network", "container:ns2606-app", "--cap-add", "NET_RAW", "--cap-add", "NET_ADMIN",
                        "-v", os.path.join(work, "pcap") + ":/pcap", IMG["alpine"], "sh", "-c",
                        "apk add -q --no-cache tcpdump >/dev/null && exec tcpdump -i eth0 -B 32768 -U -s 0 -w /pcap/lab.pcap 'tcp port 8080 or tcp port 8443'")
        if code:
            raise RuntimeError(e)
        time.sleep(8)
        t_start = time.time()
        # ruch: monitoring (curl), usługa Java, atakujący — częściowo równolegle
        curl_cmd = ("for i in 1 2 3 4 5 6; do curl -sk -o /dev/null -A 'monitoring/1.0' https://app:8443/api/produkty; "
                    "curl -s -o /dev/null -A 'monitoring/1.0' http://app:8080/api/produkty; sleep 2; done")
        sh("docker", "run", "-d", "--name", "ns2606-curl", "--network", NET, "--ip", IPS["monitoring (curl)"], IMG["curl"], "sh", "-c", curl_cmd)
        sh("docker", "run", "-d", "--name", "ns2606-java", "--network", NET, "--ip", IPS["zamowienia-serwis (Java)"], "-v", os.path.join(work, "java") + ":/k:ro",
           IMG["java"], "java", "-cp", "/k", "Klient")
        time.sleep(3)
        code, o, e = sh("docker", "run", "--name", "ns2606-att", "--network", NET, "--ip", IPS["atakujacy (Python)"], *lab_m, IMG["py"], "python", "-u", "/lab/atakujacy.py")
        out["atakujacy_pobral_bajtow"] = int(o.strip().splitlines()[-1]) if o.strip() else None
        for n in ["ns2606-curl", "ns2606-java"]:
            sh("docker", "wait", n, t=120)
        out["java_wyjscie"] = sh("docker", "logs", "ns2606-java")[1].split()
        time.sleep(2)
        sh("docker", "stop", "-t", "5", "ns2606-cap")
        out["tcpdump"] = [x for x in sh("docker", "logs", "ns2606-cap")[2].splitlines() if "packets" in x]
        out["czas_ruchu_s"] = round(time.time() - t_start)
        pcap = os.path.join(work, "pcap", "lab.pcap")
        out["pcap_bajtow"] = os.path.getsize(pcap)
        # ---- Suricata ----
        sur_cmd = ("suricata-update --no-test --no-reload -o /r/et >/r/update.log 2>&1; "
                   "suricata -k none -r /pcap/lab.pcap -l /out -S /r/et/suricata.rules "
                   "--set vars.address-groups.HOME_NET=[10.26.6.10/32] --set outputs.1.eve-log.community-id=true "
                   "--set app-layer.protocols.tls.ja3-fingerprints=yes --set app-layer.protocols.tls.ja4-fingerprints=yes "
                   "> /out/run.log 2>&1; echo rc=$? >> /out/run.log")
        sh("docker", "run", "--name", "ns2606-sur", "--memory", "1g", "-v", os.path.join(work, "pcap") + ":/pcap:ro", "-v", os.path.join(work, "rules") + ":/r",
           "-v", os.path.join(work, "sur") + ":/out", "--entrypoint", "sh", IMG["sur"], "-c", sur_cmd)
        out["suricata_run"] = open(os.path.join(work, "sur", "run.log"), encoding="utf-8", errors="replace").read()[-300:]
        eve = readj(os.path.join(work, "sur", "eve.json"))
        app = readj(os.path.join(work, "app", "app.log"))
        out["eve_typy"] = dict(collections.Counter(e["event_type"] for e in eve).most_common())
        out["app_wpisow"] = len(app)
        out["objetosc"] = {"pcap": out["pcap_bajtow"], "eve_flow": sum(len(json.dumps(e)) + 1 for e in eve if e["event_type"] == "flow"),
                           "eve_wszystko": os.path.getsize(os.path.join(work, "sur", "eve.json")), "app_log": os.path.getsize(os.path.join(work, "app", "app.log"))}
        flows = {e["community_id"]: e for e in eve if e["event_type"] == "flow" and e.get("proto") == "TCP"}
        tls = {e["community_id"]: e for e in eve if e["event_type"] == "tls"}
        alerts = [e for e in eve if e["event_type"] == "alert"]
        who = {v: k for k, v in IPS.items()}
        # ---- Community ID z logu aplikacji ----
        zgodne = 0
        for r in app:
            r["community_id"] = community_id(r["source.ip"], APP, r["source.port"], r["destination.port"])
            zgodne += r["community_id"] in flows
        out["app_cid_zgodne_z_suricata"] = zgodne
        app_by = collections.defaultdict(list)
        for r in app:
            app_by[r["community_id"]].append(r)
        # ---- przepływy z kontekstem ----
        rows = []
        for cid, f in flows.items():
            t = tls.get(cid, {}).get("tls", {})
            reqs = app_by.get(cid, [])
            rows.append({"start": f["flow"]["start"][11:23], "klient": who.get(f["src_ip"], f["src_ip"]), "src": f'{f["src_ip"]}:{f["src_port"]}', "dport": f["dest_port"],
                         "community_id": cid, "bajty_do_serwera": f["flow"]["bytes_toserver"], "bajty_do_klienta": f["flow"]["bytes_toclient"],
                         "pakiety": f["flow"]["pkts_toserver"] + f["flow"]["pkts_toclient"], "stan": (f.get("tcp") or {}).get("state"), "app_proto": f.get("app_proto"),
                         "ja3": (t.get("ja3") or {}).get("hash"), "ja4": t.get("ja4"), "sni": t.get("sni"), "tls_wersja": t.get("version"),
                         "zadan": len(reqs), "ua": sorted({x["user_agent.original"] for x in reqs}), "statusy": dict(collections.Counter(x["http.response.status_code"] for x in reqs)),
                         "akcje": sorted({x["event.action"] for x in reqs}), "alerty": [a["alert"]["signature"] for a in alerts if a.get("community_id") == cid]})
        rows.sort(key=lambda r: r["start"])
        out["przeplywy"] = rows
        out["przeplywow"] = len(rows)
        # JA4 per klient i deklarowany User-Agent
        fp = collections.defaultdict(lambda: {"ja4": set(), "ja3": set(), "ua": set(), "przeplywy": 0})
        for r in rows:
            if r["ja4"]:
                x = fp[r["klient"]]
                x["ja4"].add(r["ja4"])
                x["ja3"].add(r["ja3"])
                x["ua"].update(r["ua"])
                x["przeplywy"] += 1
        out["odciski"] = {k: {"ja4": sorted(v["ja4"]), "ja3": sorted(v["ja3"]), "ua": sorted(v["ua"]), "przeplywy_tls": v["przeplywy"]} for k, v in fp.items()}
        # alerty
        out["alerty"] = [{"czas": a["timestamp"][11:23], "sid": a["alert"]["signature_id"], "sygnatura": a["alert"]["signature"], "src": f'{a["src_ip"]}:{a["src_port"]}',
                          "dport": a["dest_port"], "community_id": a.get("community_id"), "url": (a.get("http") or {}).get("url"),
                          "w_logu_app": [x["url.path"] + " → " + str(x["http.response.status_code"]) for x in app_by.get(a.get("community_id"), [])]} for a in alerts]
        # baseline bajtów do klienta na przepływ TLS
        tl = [r for r in rows if r["dport"] == 8443]
        med = statistics.median(r["bajty_do_klienta"] for r in tl)
        mx = max(tl, key=lambda r: r["bajty_do_klienta"])
        out["baseline"] = {"przeplywow_tls": len(tl), "mediana_bajtow_do_klienta": med, "maks": mx["bajty_do_klienta"], "maks_klient": mx["klient"],
                           "krotnosc": round(mx["bajty_do_klienta"] / med, 1), "maks_start": mx["start"]}
        # oś czasu atakującego: alerty + przepływy + log aplikacji
        att = IPS["atakujacy (Python)"]
        tl_ev = []
        out["alerty_suma_kontrolna"] = sum(1 for a in alerts if a["alert"]["signature_id"] == 2200074)
        out["alerty_inne"] = [[a["alert"]["signature_id"], a["alert"]["signature"], a["src_ip"]] for a in alerts if a["alert"]["signature_id"] != 2200074]
        for a in alerts:
            if a["src_ip"] == att and a["alert"]["signature_id"] != 2200074:
                tl_ev.append([a["timestamp"][11:23], "IDS", a["alert"]["signature"] + " " + str((a.get("http") or {}).get("url"))])
        for r in rows:
            if r["src"].startswith(att + ":"):
                tl_ev.append([r["start"], "sieć", f'przepływ :{r["src"].split(":")[1]} → {r["dport"]} {r["app_proto"]}, {r["pakiety"]} pakietów, {r["bajty_do_klienta"]} B do klienta'
                              + (f', JA4 {r["ja4"]}' if r["ja4"] else "")])
        for x in app:
            if x["source.ip"] == att and x["tls"]:
                tl_ev.append([x["@timestamp"][11:23], "aplikacja", f'{x["http.request.method"]} {x["url.path"]} → {x["http.response.status_code"]} ({x["event.action"]}, user {x["user.name"]}, {x["http.response.body.bytes"]} B)'])
        tl_ev.sort()
        out["os_czasu_atakujacego"] = tl_ev
        out["przyklad_app"] = next((x for x in app if x["event.action"] == "eksport-klientow" and x["http.response.status_code"] == 200), None)
        out["przyklad_flow"] = next(({k: e[k] for k in ["timestamp", "src_ip", "src_port", "dest_ip", "dest_port", "proto", "app_proto", "community_id", "flow"] if k in e}
                                     for e in eve if e["event_type"] == "flow" and e.get("community_id") == (out["przyklad_app"] or {}).get("community_id")), None)
        out["przyklad_tls"] = next((e["tls"] for e in eve if e["event_type"] == "tls" and e["src_ip"] == att), None)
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
