"""Lab 22/06: skanowanie podatności własnego labu — z sieci (bez uwierzytelnienia), z inwentarza pakietów (jak skan
uwierzytelniony lub agent) oraz zależności Javy dwoma skanerami.

Cel: aktualny Debian 12 z OpenSSH i nginx. Skan sieciowy: nmap -sV w sieci --internal, a wersje z banerów porównuje
z zakresami CVE prosty dopasowywacz (tak działa sprawdzenie „po wersji” w skanerach sieciowych). Skan z inwentarzem:
Trivy na obrazie celu i dziennik zmian pakietów Debiana. Zależności: Trivy fs (z ~/.m2 wypełnionym przez mvn dependency:resolve) i Grype na pom.xml starego modułu.
Uruchom: python -I ns22_06_scan_lab.py [--json] [--keep-image]   (ok. 4 min, sam sprząta)
"""
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns22_06_scan_lab").replace("\\", "/")
NET, CEL = "ns2206net", "ns2206-cel"
NMAP, TRIVY, GRYPE, MAVEN = "instrumentisto/nmap:latest", "aquasec/trivy:latest", "anchore/grype:latest", "maven:3.9-eclipse-temurin-25"
SOCK = ["-v", "/var/run/docker.sock:/var/run/docker.sock"]

# Zakresy wersji upstream z ogłoszeń OpenSSH i nginx: [od, do) — tak dopasowuje skaner, który zna tylko baner.
RULES = [
    ("OpenSSH", "CVE-2024-6387", "8.5p1", "9.8p1", "regreSSHion, wyścig w obsłudze sygnału sshd"),
    ("OpenSSH", "CVE-2023-48795", "0", "9.6p1", "Terrapin, obcięcie prefiksu w SSH"),
    ("OpenSSH", "CVE-2023-38408", "0", "9.3p2", "ssh-agent PKCS#11 przy przekazywaniu agenta"),
    ("OpenSSH", "CVE-2023-51385", "0", "9.6p1", "wstrzyknięcie poleceń przez nazwę hosta w ProxyCommand"),
    ("OpenSSH", "CVE-2025-26465", "6.8p1", "9.9p2", "MitM przy VerifyHostKeyDNS"),
    ("OpenSSH", "CVE-2025-26466", "9.5p1", "9.9p2", "DoS w wymianie kluczy"),
    ("nginx", "CVE-2022-41741", "1.1.3", "1.22.1", "moduł mp4, uszkodzenie pamięci"),
    ("nginx", "CVE-2023-44487", "1.9.5", "1.25.3", "HTTP/2 Rapid Reset"),
    ("nginx", "CVE-2024-7347", "1.5.13", "1.27.1", "moduł mp4, odczyt poza buforem"),
    ("nginx", "CVE-2025-23419", "1.11.4", "1.27.4", "ponowne użycie sesji TLS między serwerami"),
]


def dk(*a, inp=None, t=900):
    r = subprocess.run(["docker", *a], capture_output=True, input=inp, timeout=t)
    return r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def ver(s):
    return tuple(int(x) for x in re.findall(r"\d+", s))


def nmap(ports):
    o, e = dk("run", "--rm", "--network", NET, NMAP, "-sV", "-Pn", "-n", "-p", ports, "-oX", "-", CEL)
    res = []
    for p in ET.fromstring(o).iter("port"):
        if p.find("state").get("state") != "open":
            continue
        s = p.find("service")
        res.append({"port": int(p.get("portid")), "produkt": s.get("product", ""), "wersja": s.get("version", ""), "dodatki": s.get("extrainfo", "")})
    return res


def match(services):
    hits = []
    for s in services:
        m = re.match(r"[\d.]+(p\d+)?", s["wersja"])
        if not m:
            continue
        v = ver(m.group(0))
        for prod, cve, lo, hi, opis in RULES:
            if s["produkt"] == prod and ver(lo) <= v < ver(hi):
                hits.append({"cve": cve, "produkt": prod, "wersja": m.group(0), "opis": opis})
    return hits


def trivy_image():
    o, _ = dk("run", "--rm", *SOCK, "-v", "ns2206trivy:/root/.cache", TRIVY, "image", "-q", "--format", "json", "--scanners", "vuln", "--list-all-pkgs", "ns2206:cel")
    d = json.loads(o)
    vulns, pk = [], 0
    for r in d["Results"]:
        pk += len(r.get("Packages") or [])
        for v in r.get("Vulnerabilities") or []:
            vulns.append({"cve": v["VulnerabilityID"], "pakiet": v["PkgName"], "zrodlo": (v.get("PkgIdentifier") or {}).get("PURL", ""),
                          "wersja": v["InstalledVersion"], "poprawka": v.get("FixedVersion", ""), "status": v.get("Status", ""), "waga": v["Severity"]})
    return d["Metadata"]["OS"]["Family"] + " " + d["Metadata"]["OS"]["Name"], pk, vulns


def deps():
    # Trivy rozwiązuje zależności przechodnie z lokalnego ~/.m2; bez niego pyta Maven Central i łatwo dostaje 429
    o, e = dk("run", "--rm", "-v", f"{LAB}:/src:ro", "-v", "ns2206m2:/root/.m2", MAVEN, "sh", "-c", "cp /src/pom.xml /tmp/ && mvn -q -B -f /tmp/pom.xml dependency:resolve")
    o, e = dk("run", "--rm", "-v", f"{LAB}:/src:ro", "-v", "ns2206trivy:/root/.cache", "-v", "ns2206m2:/root/.m2:ro", TRIVY, "fs", "-q", "--format", "json", "--scanners", "vuln", "--list-all-pkgs", "/src/pom.xml")
    if not o.startswith("{"):
        raise RuntimeError(e[-1500:])
    t = json.loads(o)
    tp = {p["Name"] + ":" + p["Version"] for r in t["Results"] for p in r.get("Packages") or []}
    tv = {(v["PkgName"], v["VulnerabilityID"]): v for r in t["Results"] for v in r.get("Vulnerabilities") or []}
    o, e = dk("run", "--rm", "-v", f"{LAB}:/src:ro", GRYPE, "dir:/src", "-o", "json", "-q")
    g = json.loads(o)
    gp = {a["name"] + ":" + a["version"] for a in [m["artifact"] for m in g["matches"]]}
    gv = {}
    for m in g["matches"]:
        a, v = m["artifact"], m["vulnerability"]
        ids = {v["id"]} | {x["id"] for x in m.get("relatedVulnerabilities", [])}
        cve = next((i for i in ids if i.startswith("CVE-")), v["id"])
        gv[(a.get("metadata", {}).get("pomGroupID", "") + ":" + a["name"] if a.get("metadata", {}).get("pomGroupID") else a["name"], cve)] = {"waga": v["severity"], "poprawka": (v.get("fix") or {}).get("versions", [])}
    # Trivy nazywa pakiety group:artifact, Grype samym artifact — porównujemy po artifact i CVE
    tk = {(n.split(":")[-1], c) for n, c in tv}
    gk = {(n.split(":")[-1], c) for n, c in gv}
    sev = lambda xs: {s: sum(1 for x in xs if x == s) for s in sorted(set(xs))}
    direct = ["log4j-core", "commons-text", "jackson-databind", "snakeyaml", "guava"]
    per = {}
    for d_ in direct + sorted({n for n, _ in tk | gk} - set(direct)):
        per[d_] = {"trivy": len({c for n, c in tk if n == d_}), "grype": len({c for n, c in gk if n == d_})}
    znane = {c: {"trivy": any(x == c for _, x in tk), "grype": any(x == c for _, x in gk)} for c in ("CVE-2021-44228", "CVE-2021-45046", "CVE-2022-42889", "CVE-2022-1471")}
    # najniższa wersja, która usuwa wszystkie CVE pakietu: w tej samej gałęzi major.minor co poprawka albo powyżej wszystkich poprawek
    poprawki, cur = {}, {}
    for (n, c), v in tv.items():
        a = n.split(":")[-1]
        if a in direct and v.get("FixedVersion"):
            poprawki.setdefault(a, []).append([x.strip() for x in v["FixedVersion"].split(",")])
            cur[a] = v["InstalledVersion"]

    def fixed(c, fs):
        return any(ver(c)[:2] == ver(f)[:2] and ver(c) >= ver(f) for f in fs) or ver(c) >= max(ver(f) for f in fs)

    bezp = {}
    for a, lists in poprawki.items():
        cands = sorted({f for fs in lists for f in fs if ver(f) > ver(cur[a])}, key=ver)
        bezp[a] = next((c for c in cands if all(fixed(c, fs) for fs in lists)), None)
    return {"trivy_pakiety": len(tp), "trivy_pakiety_lista": sorted(tp), "grype_pakiety_z_trafieniem": len(gp),
            "trivy_cve": len(tk), "grype_cve": len(gk), "wspolne": len(tk & gk), "tylko_trivy": len(tk - gk), "tylko_grype": len(gk - tk),
            "trivy_wagi": sev([v["Severity"] for v in tv.values()]), "grype_wagi": sev([v["waga"].upper() for v in gv.values()]),
            "na_pakiet": per, "znane": znane, "bezpieczna": bezp}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = {i: bool(dk("images", "-q", i)[0]) for i in ("debian:12", NMAP, TRIVY, GRYPE, MAVEN)}
    out = {}
    try:
        assert dk("build", "-q", "-t", "ns2206:cel", LAB)[0], "budowanie celu"
        dk("network", "create", "--internal", NET)
        dk("run", "-d", "--name", CEL, "--network", NET, "ns2206:cel")
        # 1. skan z sieci: porty, banery, dopasowanie wersji
        full = nmap("1-65535")
        hits = match(full)
        # 2. inwentarz: Trivy na obrazie + dziennik zmian pakietów Debiana
        system, pkgs, vulns = trivy_image()
        log = dk("exec", CEL, "sh", "-c", "for p in openssh-server nginx-common; do zcat /usr/share/doc/$p/changelog.Debian.gz | grep -oE 'CVE-[0-9]{4}-[0-9]+' | sort -u | sed \"s/^/$p /\"; done")[0].split("\n")
        inlog = {}
        for line in log:
            if line:
                p, c = line.split()
                inlog.setdefault(c, []).append(p)
        wpis = dk("exec", CEL, "sh", "-c", "zcat /usr/share/doc/openssh-server/changelog.Debian.gz | grep -A3 'deb12u3)' | tail -1")[0].strip()
        inst = dk("exec", CEL, "dpkg-query", "-W", "-f", "${Package} ${Version}\\n", "openssh-server", "nginx-light", "nginx-common")[0].splitlines()
        tv = {}
        for v in vulns:
            tv.setdefault(v["cve"], []).append(v)
        for h in hits:
            t = tv.get(h["cve"], [])
            h["trivy"] = sorted({f'{x["pakiet"]} {x["status"]}' for x in t})
            h["w_dzienniku_debiana"] = h["cve"] in inlog
        # 3. ukrycie wersji nginx: skan z sieci traci informację, inwentarz nie
        dk("exec", CEL, "sh", "-c", "sed -i 's/# server_tokens off;/server_tokens off;/' /etc/nginx/nginx.conf && nginx -s reload")
        hidden = nmap("80")
        hits_hidden = match([s for s in full if s["port"] != 80] + hidden)
        sev = {}
        for v in vulns:
            sev[v["waga"]] = sev.get(v["waga"], 0) + 1
        pk_vuln = {v["pakiet"] for v in vulns}
        sn = {(v["cve"], v["pakiet"]): v for v in vulns if v["pakiet"].startswith(("openssh", "nginx"))}
        sn = list({v["cve"]: v for v in sn.values()}.values())
        cnt = lambda xs: {k: xs.count(k) for k in sorted(set(xs))}
        base = dk("history", "--format", "{{.CreatedAt}}", "ns2206:cel")[0].splitlines()[-1][:10]
        out = {
            "siec": {"otwarte": [f'{s["port"]}/{s["produkt"]} {s["wersja"]}'.strip() for s in full], "trafienia": hits, "trafienia_po_ukryciu": [h["cve"] for h in hits_hidden], "nginx_po_ukryciu": [f'{s["produkt"]} {s["wersja"]}'.strip() for s in hidden]},
            "inwentarz": {"system": system, "pakiety": pkgs, "cve": len(vulns), "wagi": sev, "z_poprawka": sum(1 for v in vulns if v["poprawka"]),
                          "statusy": {s: sum(1 for v in vulns if v["status"] == s) for s in sorted({v["status"] for v in vulns})},
                          "pakiety_z_cve": len(pk_vuln), "ssh_nginx_cve": len({v["cve"] for v in sn}), "ssh_nginx_statusy": cnt([v["status"] for v in sn]), "ssh_nginx_wagi": cnt([v["waga"] for v in sn]),
                          "pakiety_z_poprawka": sorted({v["pakiet"] for v in vulns if v["poprawka"]}), "obraz_bazowy": base,
                          "zainstalowane": inst, "cve_w_dzienniku": len(inlog), "wpis_deb12u3": wpis},
            "zaleznosci": deps(),
        }
    finally:
        dk("rm", "-f", CEL)
        dk("network", "rm", NET)
        if "--keep-image" not in sys.argv:
            dk("volume", "rm", "ns2206trivy", "ns2206m2")
            dk("rmi", "-f", "ns2206:cel", *[i for i, h in had.items() if not h])
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
