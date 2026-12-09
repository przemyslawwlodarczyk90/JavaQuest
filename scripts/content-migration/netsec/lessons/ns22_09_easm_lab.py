"""Lab 22/09: inwentaryzacja zewnętrznej powierzchni ataku własnej domeny sklep.test w izolowanej sieci Dockera.

„Internet” labu: autorytatywny BIND dla sklep.test i strefy „dostawcy chmury”, pięć hostów z usługami WWW, certyfikaty
z lokalnego CA zapisane do dziennika w formacie crt.sh (model Certificate Transparency). Odkrywanie: dziennik CT, słownik
nazw, dig, nmap, curl i openssl. Wynik porównujemy z CMDB firmy. Usługi WWW to minimalny serwer w Pythonie z tytułem
i nagłówkami typowymi dla danego produktu (np. X-Jenkins) — to model, nie prawdziwy Jenkins.
Uruchom: python -I ns22_09_easm_lab.py [--json] [--keep-image]   (ok. 2 min, sam sprząta)
"""
import base64
import datetime as dt
import json
import os
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns22_09_easm_lab").replace("\\", "/")
IMG, NET, VOL, SUB = "ns2209:lab", "ns2209net", "ns2209pki", "172.29.9"
D = "sklep.test"
NOW = dt.datetime.now(dt.timezone.utc)
HOSTS = {  # nazwa kontenera: (ostatni oktet, polecenie)
    "dns": (53, "named -g -c /lab/named.conf"),
    "www": (10, "python3 /lab/srv.py 443 'Sklep — strona główna' --tls /pki/www.pem /pki/www.key --header Strict-Transport-Security:max-age=31536000"),
    "api": (11, "python3 /lab/srv.py 443 'API sklepu' --tls /pki/api.pem /pki/api.key"),
    "stage": (12, "python3 /lab/srv.py 8080 'Staging API v0.3 - Swagger UI' --header X-Debug-Mode:on & "
                  "python3 /lab/srv.py 443 'Staging API v0.3' --tls /pki/stage-api.pem /pki/stage-api.key"),
    "jenkins": (13, "python3 /lab/srv.py 8080 'Dashboard [Jenkins]' --header X-Jenkins:2.401.3 & "
                    "python3 /lab/srv.py 443 'Dashboard [Jenkins]' --header X-Jenkins:2.401.3 --tls /pki/jenkins.pem /pki/jenkins.key"),
    "vpn": (14, "python3 /lab/srv.py 443 'Brama VPN - logowanie' --tls /pki/vpn.pem /pki/vpn.key"),
}
CMDB = {  # nazwa: (system, właściciel, status)
    "sklep.test": ("sklep WWW", "e-commerce", "produkcja"),
    "www.sklep.test": ("sklep WWW", "e-commerce", "produkcja"),
    "api.sklep.test": ("API sklepu", "zespół backend", "produkcja"),
    "vpn.sklep.test": ("brama VPN", "dział IT", "produkcja"),
    "mail.sklep.test": ("serwer poczty", "dział IT", "wycofany 2026-05"),
    "cdn.sklep.test": ("pliki statyczne", "e-commerce", "wycofany 2025-06"),
}


def dk(*a, inp=None, t=600):
    r = subprocess.run(["docker", *a], capture_output=True, input=inp, timeout=t)
    return r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def cleanup(img_too):
    for h in list(HOSTS) + ["tools"]:
        dk("rm", "-f", f"ns2209-{h}")
    dk("network", "rm", NET)
    dk("volume", "rm", VOL)
    if img_too:
        dk("rmi", "-f", IMG)
        dk("image", "prune", "-f")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had_alpine = bool(dk("images", "-q", "alpine:3.22")[0])
    cleanup(False)
    out = {}
    try:
        o, e = dk("build", "-q", "-t", IMG, LAB)
        assert o, e
        dk("volume", "create", VOL)
        o, e = dk("run", "--rm", "-v", f"{VOL}:/pki", IMG, "sh", "/lab/gen_pki.sh")
        assert "Error" not in e, e
        dk("network", "create", "--internal", "--subnet", f"{SUB}.0/24", NET)
        for h, (ip, cmd) in HOSTS.items():
            o, e = dk("run", "-d", "--name", f"ns2209-{h}", "--network", NET, "--ip", f"{SUB}.{ip}", "-v", f"{VOL}:/pki:ro", IMG, "sh", "-c", cmd)
            assert o, e
        time.sleep(4)
        o, e = dk("run", "--rm", "--name", "ns2209-tools", "--network", NET, "-v", f"{VOL}:/pki:ro", IMG, "sh", "/lab/discover.sh", f"{SUB}.53", D, t=900)
        raw = {k: base64.b64decode(v).decode("utf-8", "replace") for k, v in (l.split("\t", 1) for l in o.splitlines() if "\t" in l)}
        ct = json.loads(dk("run", "--rm", "-v", f"{VOL}:/pki:ro", IMG, "cat", "/pki/ct.json")[0])
    finally:
        cleanup("--keep-image" not in sys.argv)
        if not had_alpine and "--keep-image" not in sys.argv:
            dk("rmi", "-f", "alpine:3.22")
        dk("builder", "prune", "-af")

    ct_names = [n for n in raw["ct"].splitlines() if n]
    words = open(os.path.join(LAB, "words.txt"), encoding="utf-8").read().split()
    dns = {}
    for l in raw["dns"].splitlines():
        if l:
            n, st, cn, st2, a = l.split("|")
            dns[n] = {"status": st, "cname": cn.rstrip("."), "cel_status": st2, "a": a}
    # porty z nmap
    ports = {}
    for h in ET.fromstring(raw["nmap"]).iter("host"):
        ip = h.find("address").get("addr")
        ports[ip] = sorted(int(p.get("portid")) for p in h.iter("port") if p.find("state").get("state") == "open")
    web = []
    for l in raw["web"].splitlines():
        if l:
            n, sch, port, code, title, hdr, tls = l.split("|", 6)
            na = ""
            if "notAfter=" in tls:
                na = tls.split("notAfter=")[1].split(" GMT")[0].strip()
            exp = dt.datetime.strptime(na, "%b %d %H:%M:%S %Y").replace(tzinfo=dt.timezone.utc) if na else None
            web.append({"nazwa": n, "schemat": sch, "port": int(port), "kod": code, "tytul": title, "naglowki": hdr.strip(";"),
                        "cert_do": exp.date().isoformat() if exp else "", "cert_wygasl": bool(exp and exp < NOW)})
    found = sorted(n for n, r in dns.items() if r["a"] or r["cname"])
    findings = []
    add = lambda kat, waga, nazwa, opis: findings.append({"kategoria": kat, "waga": waga, "nazwa": nazwa, "opis": opis})
    for n, r in sorted(dns.items()):
        if r["cname"] and r["cel_status"] == "NXDOMAIN":
            add("wiszący CNAME", "wysoka", n, f"alias do {r['cname']}, który nie istnieje — ktoś może założyć zasobnik o tej nazwie i przejąć subdomenę")
        if r["a"] and not ports.get(r["a"]):
            add("rekord bez usługi", "średnia", n, f"A {r['a']} bez otwartych portów; adres może zostać przydzielony komuś innemu")
    panel, test = {}, {}
    for w in web:
        if w["cert_wygasl"]:
            add("wygasły certyfikat", "średnia", w["nazwa"], f"certyfikat ważny do {w['cert_do']}")
        hdr = w["naglowki"].replace("Server: lab ;", "").replace("Server: lab ", "")
        if "Jenkins" in w["tytul"] or "x-jenkins" in w["naglowki"].lower():
            panel.setdefault(w["nazwa"], []).append(f"{w['schemat']}:{w['port']} „{w['tytul']}” {hdr}".strip())
        if "debug" in w["naglowki"].lower() or "swagger" in w["tytul"].lower():
            test.setdefault(w["nazwa"], []).append(f"{w['schemat']}:{w['port']} „{w['tytul']}” {hdr}".strip())
    for n, v in panel.items():
        add("panel administracyjny", "wysoka", n, "; ".join(v))
    for n, v in test.items():
        add("środowisko testowe", "wysoka", n, "; ".join(v))
    live = sorted({w["nazwa"] for w in web})
    for n in live:
        if n not in CMDB:
            add("poza inwentarzem", "wysoka", n, "działa i odpowiada, brak w CMDB (brak właściciela)")
    for n in sorted(set(ct_names)):
        if not n.startswith("*") and dns.get(n, {}).get("status") == "NXDOMAIN":
            add("tylko w historii CT", "informacyjna", n, "certyfikat był wystawiony, nazwy nie ma już w DNS")
        if n.startswith("*"):
            add("certyfikat wieloznaczny", "informacyjna", n, "CT nie ujawnia nazw hostów pod tą domeną — trzeba je znać z inwentarza")
    for n, (sysn, own, st) in CMDB.items():
        if st.startswith("wycofany") and (dns.get(n, {}).get("a") or dns.get(n, {}).get("cname")):
            add("wycofany w CMDB, aktywny w DNS", "średnia", n, f"{sysn}: {st}, rekord DNS nadal istnieje")
    w_ord = {"wysoka": 0, "średnia": 1, "informacyjna": 2}
    findings.sort(key=lambda f: (w_ord[f["waga"]], f["nazwa"], f["kategoria"]))
    out = {
        "data": NOW.date().isoformat(), "ct_wpisy": len(ct), "ct_nazwy": len(set(ct_names)), "slownik": len(words),
        "kandydaci": len(dns), "z_rekordem": found, "tylko_ze_slownika": sorted(n for n in found if n not in ct_names),
        "tylko_z_ct": sorted(n for n in found if n in ct_names and n.split(".")[0] not in words and n != D),
        "dns": dns, "porty": {n: ports.get(r["a"], []) for n, r in dns.items() if r["a"]}, "www": web,
        "axfr": raw["axfr"].strip().splitlines()[-1] if raw["axfr"].strip() else "", "wildcard_losowa": raw["wildcard"].strip(),
        "cmdb": {n: list(v) for n, v in CMDB.items()}, "ustalenia": findings,
        "liczby": {k: sum(1 for f in findings if f["waga"] == k) for k in w_ord},
        "ct": ct,
    }
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
