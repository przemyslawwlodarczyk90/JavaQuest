"""Generator realistycznego zbioru zdarzeń bezpieczeństwa Windows (schemat zbliżony do SecurityEvent w Sentinelu)
dla lekcji 18/10. Modeluje tydzień ruchu w domenie LAB18 (szum normalnych logowań) z wplecionymi atakami z tego
rozdziału: Kerberoasting (4769 RC4/0x17), password spray (4771 na wiele kont), brute force + blokada (4740),
ruch boczny (4624 Type 10 RDP i PsExec 7045), trwałość (usługa z Temp, zadanie harmonogramu). Wypisuje JSONL
(jeden obiekt na linię) na stdout — wsad do emulatora Kusto. Deterministyczny (seed). Czysty Python.
"""
import json
import random
import sys
from datetime import datetime, timedelta

random.seed(1810)
BASE = datetime(2026, 11, 23, 8, 0, 0)
USERS = ["a.kowalska", "p.nowak", "m.wisniewska", "k.wojcik", "t.kaminski", "e.lewandowska", "j.mazur", "d.krawczyk"]
WS = [f"WS{str(i).zfill(3)}" for i in range(1, 21)]
SRV = ["SRV-APP01", "SRV-SQL01", "SRV-FILE01"]
DC = "DC01"
rows = []


def add(**k):
    k.setdefault("IpAddress", "")
    k.setdefault("LogonType", 0)
    k.setdefault("Status", "0x0")
    k.setdefault("TicketEncryptionType", "")
    k.setdefault("ServiceName", "")
    k.setdefault("NewProcessName", "")
    k.setdefault("ParentProcessName", "")
    k.setdefault("ImagePath", "")
    rows.append(k)


t = BASE
# --- tydzień normalnego ruchu: logowania interaktywne (4624 Type 2) i sieciowe (Type 3) ---
for day in range(5):
    for _ in range(300):
        u = random.choice(USERS)
        w = random.choice(WS)
        tt = BASE + timedelta(days=day, seconds=random.randint(0, 36000))
        add(TimeGenerated=tt.isoformat() + "Z", Computer=w, EventID=4624, Account=u,
            LogonType=random.choice([2, 2, 2, 3, 3, 7, 11]), IpAddress="10.18.0." + str(random.randint(20, 120)))
    # trochę zwykłych pomyłek hasła
    for _ in range(12):
        tt = BASE + timedelta(days=day, seconds=random.randint(0, 36000))
        add(TimeGenerated=tt.isoformat() + "Z", Computer=random.choice(WS), EventID=4625,
            Account=random.choice(USERS), LogonType=2, Status="0x18", IpAddress="10.18.0." + str(random.randint(20, 120)))
    # normalne bilety usług (4769) z AES (0x12)
    for _ in range(200):
        tt = BASE + timedelta(days=day, seconds=random.randint(0, 36000))
        add(TimeGenerated=tt.isoformat() + "Z", Computer=DC, EventID=4769, Account=random.choice(USERS),
            ServiceName=random.choice(["WS001$", "SRV-FILE01$", "krbtgt", "cifs/dc01"]), TicketEncryptionType="0x12",
            IpAddress="10.18.0." + str(random.randint(20, 120)))

# ================= ATAKI =================
atk_ip = "10.18.0.201"   # stacja atakującego
# --- Kerberoasting: seria 4769 z 0x17 (RC4) dla wielu SPN z jednego hosta w krótkim czasie ---
kt = BASE + timedelta(days=2, hours=3, minutes=10)
for i, spn in enumerate(["MSSQLSvc/sql01.lab18.local:1433", "HTTP/intranet.lab18.local", "MSSQLSvc/sql02.lab18.local",
                         "HTTP/portal.lab18.local", "MSSQLSvc/sql03.lab18.local", "TERMSRV/srv-app01"]):
    add(TimeGenerated=(kt + timedelta(seconds=i * 7)).isoformat() + "Z", Computer=DC, EventID=4769,
        Account="k.wojcik", ServiceName=spn, TicketEncryptionType="0x17", IpAddress=atk_ip)

# --- Password spray: 4771 (błąd preauth 0x18) na wiele RÓŻNYCH kont z jednego IP, 1 próba/konto ---
st = BASE + timedelta(days=3, hours=2)
for i, u in enumerate(USERS + ["adm.kowalski", "svc-sql", "svc-web", "j.nowicki", "root", "administrator"]):
    add(TimeGenerated=(st + timedelta(seconds=i * 3)).isoformat() + "Z", Computer=DC, EventID=4771,
        Account=u, Status="0x18", IpAddress=atk_ip)

# --- Brute force: wiele 4625 na JEDNO konto + blokada 4740 ---
bt = BASE + timedelta(days=3, hours=5)
for i in range(8):
    add(TimeGenerated=(bt + timedelta(seconds=i * 4)).isoformat() + "Z", Computer="SRV-APP01", EventID=4625,
        Account="t.kaminski", LogonType=3, Status="0x18", IpAddress=atk_ip)
add(TimeGenerated=(bt + timedelta(seconds=40)).isoformat() + "Z", Computer=DC, EventID=4740, Account="t.kaminski")

# --- Ruch boczny: RDP (4624 Type 10) konta administratora z nietypowego IP ---
lt = BASE + timedelta(days=3, hours=6)
for i, host in enumerate(["SRV-APP01", "SRV-SQL01", "SRV-FILE01"]):
    add(TimeGenerated=(lt + timedelta(minutes=i * 5)).isoformat() + "Z", Computer=host, EventID=4624,
        Account="adm.kowalski", LogonType=10, IpAddress=atk_ip)
# PsExec: usługa PSEXESVC na celach (7045) + logowanie sieciowe
for i, host in enumerate(["SRV-SQL01", "SRV-FILE01"]):
    add(TimeGenerated=(lt + timedelta(minutes=i * 5 + 1)).isoformat() + "Z", Computer=host, EventID=7045,
        Account="adm.kowalski", ServiceName="PSEXESVC", ImagePath="C:\\Windows\\PSEXESVC.exe")
    add(TimeGenerated=(lt + timedelta(minutes=i * 5 + 1)).isoformat() + "Z", Computer=host, EventID=4624,
        Account="adm.kowalski", LogonType=3, IpAddress=atk_ip)

# --- Trwałość: nowa usługa ze ścieżki Temp (7045) i zadanie harmonogramu (4698) ---
pt = BASE + timedelta(days=3, hours=7)
add(TimeGenerated=pt.isoformat() + "Z", Computer="SRV-APP01", EventID=7045, Account="adm.kowalski",
    ServiceName="UpdaterSvc", ImagePath="C:\\Users\\adm.kowalski\\AppData\\Local\\Temp\\svc.exe")
add(TimeGenerated=(pt + timedelta(minutes=2)).isoformat() + "Z", Computer="SRV-APP01", EventID=4698,
    Account="adm.kowalski", ServiceName="\\Microsoft\\Windows\\Updater")
# proces: powershell -enc z rodzicem java.exe (RCE na serwerze aplikacji)
add(TimeGenerated=(pt + timedelta(minutes=5)).isoformat() + "Z", Computer="SRV-APP01", EventID=4688,
    Account="svc-app", NewProcessName="C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
    ParentProcessName="C:\\Program Files\\Java\\jdk-25\\bin\\java.exe")

for r in rows:
    print(json.dumps(r, ensure_ascii=False))
