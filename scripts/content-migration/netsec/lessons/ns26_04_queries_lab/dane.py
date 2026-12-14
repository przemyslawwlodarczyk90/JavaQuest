"""Lab 26/04 — deterministyczny zbiór zdarzeń bezpieczeństwa (te same dane dla Elasticsearch i Kusto).

Źródła: auth (logowania), web (żądania HTTP), proc (uruchomienia procesów), dns (zapytania DNS) + tabela zasobów.
Ukryte wzorce do znalezienia zapytaniami: zgadywanie haseł z 203.0.113.50 zakończone sukcesem, password spraying
z 198.51.100.23, logowania z dwóch krajów, skan i trawersal ścieżek, java → sh, rzadki proces, długie domeny (tunel DNS),
logowania w nocy. Wydruk: JSON {"zdarzenia": [...], "zasoby": [...]}.
"""
import json
import random
import sys
from datetime import datetime, timedelta, timezone

R = random.Random(2604)
T0 = datetime(2026, 12, 7, 0, 0, tzinfo=timezone.utc)
USERS = ["anna", "piotr", "ola", "marek", "kasia", "tomek", "ewa", "jan", "zofia", "adam"]
HOSTS_WEB = ["web-01", "web-02", "web-03"]
HOSTS = ["web-01", "web-02", "web-03", "app-01", "app-02", "db-01", "bastion-01", "ws-anna", "ws-piotr", "ws-ola"]
ZASOBY = [{"host": h, "wlasciciel": w, "krytycznosc": k} for h, w, k in [
    ("web-01", "zespol-sklep", "wysoka"), ("web-02", "zespol-sklep", "wysoka"), ("web-03", "zespol-sklep", "srednia"),
    ("app-01", "zespol-sklep", "wysoka"), ("app-02", "zespol-platnosci", "wysoka"), ("db-01", "zespol-platforma", "krytyczna"),
    ("bastion-01", "zespol-platforma", "krytyczna"), ("ws-anna", "it", "niska"), ("ws-piotr", "it", "niska"), ("ws-ola", "it", "niska")]]


def ts(minutes):
    return (T0 + timedelta(minutes=minutes, seconds=R.randint(0, 59))).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def ev(m, zrodlo, host, **kw):
    e = {"ts": ts(m), "zrodlo": zrodlo, "host": host, "user": "", "ip": "", "akcja": "", "wynik": "", "status": 0, "bajty": 0,
         "url": "", "metoda": "", "proces": "", "rodzic": "", "domena": "", "kraj": ""}
    e.update(kw)
    return e


def main():
    zd = []
    # zwykłe logowania w godzinach pracy (2 dni)
    for d in range(2):
        for _ in range(260):
            m = d * 1440 + R.randint(7 * 60, 18 * 60)
            u = R.choice(USERS)
            ok = R.random() > 0.06
            zd.append(ev(m, "auth", R.choice(["bastion-01", "app-01", "app-02"]), user=u, ip=f"10.24.{USERS.index(u) + 1}.{R.randint(10, 20)}",
                         akcja="logowanie", wynik="sukces" if ok else "porazka", kraj="PL"))
    # zgadywanie haseł z 203.0.113.50 na konto admin/test, zakończone sukcesem (noc)
    for i in range(18):
        zd.append(ev(1440 + 120 + i, "auth", "bastion-01", user=R.choice(["admin", "test"]), ip="203.0.113.50", akcja="logowanie", wynik="porazka", kraj="NL"))
    zd.append(ev(1440 + 140, "auth", "bastion-01", user="test", ip="203.0.113.50", akcja="logowanie", wynik="sukces", kraj="NL"))
    # password spraying: po 1 próbie na wielu kontach
    for u in USERS:
        zd.append(ev(1440 + 300 + USERS.index(u) * 6, "auth", "app-01", user=u, ip="198.51.100.23", akcja="logowanie", wynik="porazka", kraj="US"))
    # logowanie tego samego użytkownika z dwóch krajów
    zd.append(ev(1440 + 9 * 60, "auth", "app-02", user="marek", ip="192.0.2.77", akcja="logowanie", wynik="sukces", kraj="BR"))
    # ruch WWW
    urls = ["/", "/api/produkty", "/api/koszyk", "/api/zamowienia", "/login", "/static/app.js"]
    for _ in range(1800):
        st = R.choices([200, 304, 404, 500], [88, 6, 5, 1])[0]
        zd.append(ev(R.randint(0, 2880), "web", R.choice(HOSTS_WEB), ip=f"10.30.{R.randint(0, 40)}.{R.randint(1, 250)}", metoda=R.choice(["GET", "GET", "GET", "POST"]),
                     url=R.choice(urls), status=st, bajty=R.randint(200, 9000) if st == 200 else R.randint(100, 600), kraj="PL"))
    skan = ["/.env", "/.git/config", "/wp-login.php", "/actuator/env", "/admin", "/phpmyadmin/", "/backup.zip", "/console", "/../../etc/passwd",
            "/static/../../../etc/shadow", "/server-status", "/config.json"]
    for i, p in enumerate(skan * 3):
        zd.append(ev(1440 + 60 + i, "web", "web-02", ip="203.0.113.50", metoda="GET", url=p, status=404 if "../" not in p else 400, bajty=150, kraj="NL"))
    # procesy
    for _ in range(500):
        h = R.choice(HOSTS)
        p, r = R.choice([("java", "systemd"), ("nginx", "systemd"), ("python3", "bash"), ("bash", "sshd"), ("curl", "bash"), ("chrome.exe", "explorer.exe")])
        zd.append(ev(R.randint(0, 2880), "proc", h, user=R.choice(USERS), proces=p, rodzic=r))
    for i in range(3):
        zd.append(ev(1440 + 150 + i, "proc", "app-01", user="sklep", proces="sh", rodzic="java"))
    zd.append(ev(1440 + 155, "proc", "app-01", user="sklep", proces="xmrig", rodzic="sh"))
    # DNS
    dom = ["api.firma.pl", "cdn.firma.pl", "www.google.com", "github.com", "repo.maven.apache.org", "login.microsoftonline.com"]
    for _ in range(400):
        zd.append(ev(R.randint(0, 2880), "dns", R.choice(HOSTS), domena=R.choice(dom)))
    for i in range(25):
        sub = "".join(R.choice("abcdefghijklmnopqrstuvwxyz0123456789") for _ in range(38))
        zd.append(ev(1440 + 160 + i, "dns", "app-01", domena=f"{sub}.t.zly-tunel.example"))
    zd.sort(key=lambda e: e["ts"])
    json.dump({"zdarzenia": zd, "zasoby": ZASOBY}, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
