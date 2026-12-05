"""Lab 18/11 (Boss): domena pod ostrzałem — dochodzenie end-to-end w domenie LAB18.

Czysty Python, deterministyczny (seed). Łączy cały rozdział 18:
 1) generuje dowody incydentu z wielu źródeł (Security DC i serwerów, System, Sysmon, audyt AD CS) — tło + łańcuch
    ataku: RCE w aplikacji Java → zrzut LSASS → Kerberoasting → ruch boczny → ESC1 (AD CS) → DCSync → trwałość →
    czyszczenie dziennika;
 2) uruchamia 10 reguł detekcji (odpowiedniki reguł Sigma/KQL z 18/03–18/10) i buduje oś czasu z mapowaniem MITRE;
 3) liczy pokrycie dla trzech profili telemetrii (minimalny / + audyt zaawansowany / + Sysmon): które etapy są ślepe,
    czas do pierwszego wykrycia (MTTD) i zapas czasu do DCSync;
 4) buduje graf ścieżek ataku (jak BloodHound, 18/05) od przyczółka do Domain Admins i liczy ścieżki po kolejnych
    poprawkach (warstwy, gMSA, szablon AD CS, uprawnienia lokalne);
 5) wyznacza zakres kompromitacji i plan wyczyszczenia (konta, krbtgt x2, unieważnienie certyfikatu, trwałość).
Uruchom: python -I ns18_11_boss_lab.py [--json]
"""
import json
import random
import sys
from collections import defaultdict, deque
from datetime import datetime, timedelta

random.seed(51811)
T0 = datetime(2026, 11, 30, 8, 0, 0)
USERS = ["a.kowalska", "p.nowak", "m.wisniewska", "k.wojcik", "t.kaminski", "e.lewandowska", "j.mazur", "d.krawczyk"]
WS = ["WS%03d" % i for i in range(1, 31)]
SRV = ["SRV-APP01", "SRV-SQL01", "SRV-FILE01", "SRV-CA01"]
DC = "DC01"
ATK = "SRV-APP01"          # przyczółek: serwer aplikacji Java
ATK_IP = "10.18.10.21"     # adres SRV-APP01
REPL_GUID = "1131f6aa-9c07-11d1-f79f-00c04fc2dcd2"   # DS-Replication-Get-Changes (Get-Changes-All: 1131f6ad-…) — sygnatura DCSync
EV = []


def ev(t, host, eid, src, **kw):
    kw.update(t=t, host=host, eid=eid, src=src)
    EV.append(kw)


def ts(d):
    return d.strftime("%Y-%m-%dT%H:%M:%SZ")


# ---------------- tło: 3 dni pracy domeny ----------------
for day in range(3):
    base = T0 + timedelta(days=day)
    for _ in range(420):
        t = base + timedelta(seconds=random.randint(0, 36000))
        ev(t, random.choice(WS), 4624, "Security", account=random.choice(USERS), logon_type=random.choice([2, 2, 3, 3, 7, 11]),
           auth="Kerberos", ip="10.18.0.%d" % random.randint(20, 120))
    for _ in range(15):
        t = base + timedelta(seconds=random.randint(0, 36000))
        ev(t, random.choice(WS), 4625, "Security", account=random.choice(USERS), logon_type=2, status="0xC000006A",
           ip="10.18.0.%d" % random.randint(20, 120))
    for _ in range(260):
        t = base + timedelta(seconds=random.randint(0, 36000))
        ev(t, DC, 4769, "Security", account=random.choice(USERS), service=random.choice(["WS001$", "SRV-FILE01$", "krbtgt", "MSSQLSvc/srv-sql01"]),
           etype="0x12", ip="10.18.0.%d" % random.randint(20, 120))
    for _ in range(180):   # zwykłe procesy (Sysmon 1)
        t = base + timedelta(seconds=random.randint(0, 36000))
        par, img = random.choice([("explorer.exe", "chrome.exe"), ("explorer.exe", "outlook.exe"), ("services.exe", "svchost.exe"),
                                  ("java.exe", "java.exe"), ("cmd.exe", "git.exe"), ("explorer.exe", "powershell.exe")])
        ev(t, random.choice(WS + SRV), 1, "Sysmon", account=random.choice(USERS), parent=par, image=img)
    for _ in range(25):    # legalny dostęp do lsass (AV/EDR) — szum dla reguły LSASS
        t = base + timedelta(seconds=random.randint(0, 36000))
        ev(t, random.choice(WS + SRV), 10, "Sysmon", account="SYSTEM", source_image="MsMpEng.exe", target="lsass.exe", access="0x1000")
    for _ in range(6):     # legalne certyfikaty (szablon User, temat = zgłaszający)
        t = base + timedelta(seconds=random.randint(0, 36000))
        u = random.choice(USERS)
        ev(t, "SRV-CA01", 4887, "ADCS", account=u, template="User", san_upn=u + "@lab18.local")
    for _ in range(2):     # legalne aktualizacje — nowa usługa w Program Files
        t = base + timedelta(seconds=random.randint(0, 36000))
        ev(t, random.choice(SRV), 7045, "System", account="SYSTEM", service="GoogleUpdater", image_path="C:\\Program Files\\Google\\update.exe")
    ev(base + timedelta(hours=1), DC, 4662, "Security", account="DC02$", guid=REPL_GUID, ip="10.18.0.11")  # replikacja DC↔DC

# ---------------- łańcuch ataku (dzień 2) ----------------
A = T0 + timedelta(days=1, hours=2, minutes=13)
CHAIN = []
N_BG = len(EV)


def step(minutes, stage, mitre, desc):
    t = A + timedelta(minutes=minutes)
    CHAIN.append({"t": ts(t), "etap": stage, "mitre": mitre, "opis": desc})
    return t


t = step(0, "1. Dostęp początkowy", "T1190", "RCE przez deserializację w aplikacji Java na SRV-APP01 → powershell")
ev(t, ATK, 1, "Sysmon", account="svc-app", parent="java.exe", image="powershell.exe", cmd="powershell -nop -enc SQBFAFgA...")
ev(t, ATK, 4688, "Security", account="svc-app", parent="java.exe", image="powershell.exe")
t = step(4, "2. Wykonanie i rekonesans", "T1087.002", "Zapytania LDAP o konta z SPN i grupy uprzywilejowane")
ev(t, ATK, 1, "Sysmon", account="svc-app", parent="powershell.exe", image="nltest.exe", cmd="nltest /dclist:lab18")
t = step(9, "3. Kradzież poświadczeń z LSASS", "T1003.001", "Zrzut pamięci LSASS (procdump) — hash konta adm.kowalski z sesji RDP")
ev(t, ATK, 10, "Sysmon", account="svc-app", source_image="procdump64.exe", target="lsass.exe", access="0x1fffff")
t = step(15, "4. Kerberoasting", "T1558.003", "Bilety RC4 dla 4 kont usług z SRV-APP01; svc-sql złamane offline")
for i, spn in enumerate(["MSSQLSvc/srv-sql01:1433", "HTTP/intranet", "MSSQLSvc/srv-sql02", "HTTP/portal"]):
    ev(t + timedelta(seconds=5 * i), DC, 4769, "Security", account="svc-app", service=spn, etype="0x17", ip=ATK_IP)
t = step(52, "5. Ruch boczny (pass-the-hash)", "T1550.002", "NTLM jako adm.kowalski z SRV-APP01 na SRV-SQL01 i SRV-CA01")
for h in ["SRV-SQL01", "SRV-CA01"]:
    ev(t, h, 4624, "Security", account="adm.kowalski", logon_type=3, auth="NTLM", ip=ATK_IP)
t = step(61, "6. Eskalacja przez AD CS (ESC1)", "T1649", "Certyfikat z szablonu WebServer-Legacy z SAN administrator@lab18.local")
ev(t, "SRV-CA01", 4887, "ADCS", account="svc-sql", template="WebServer-Legacy", san_upn="administrator@lab18.local")
t = step(64, "7. Uwierzytelnienie certyfikatem (PKINIT)", "T1649", "TGT dla administratora z certyfikatem — bez znajomości hasła")
ev(t, DC, 4768, "Security", account="administrator", preauth="15", cert_issuer="LAB18-CA", ip=ATK_IP)
t = step(70, "8. DCSync", "T1003.006", "Replikacja haseł (w tym krbtgt) z hosta, który nie jest kontrolerem")
ev(t, DC, 4662, "Security", account="administrator", guid=REPL_GUID, ip=ATK_IP)
t = step(78, "9. Trwałość", "T1543.003 / T1098", "Usługa z Temp na SRV-SQL01 i konto svc-backup dodane do Domain Admins")
ev(t, "SRV-SQL01", 7045, "System", account="administrator", service="WinSvcHelper", image_path="C:\\Windows\\Temp\\wsh.exe")
ev(t + timedelta(minutes=1), DC, 4728, "Security", account="administrator", member="svc-backup", group="Domain Admins")
t = step(85, "10. Zacieranie śladów", "T1070.001", "Wyczyszczenie dziennika Security na SRV-SQL01")
ev(t, "SRV-SQL01", 1102, "Security", account="administrator")

N_ATTACK = len(EV) - N_BG
EV.sort(key=lambda e: e["t"])

# ---------------- reguły detekcji ----------------
# źródło: 'sec' = podstawowy audyt Security/System, 'adv' = audyt zaawansowany (Kerberos service ticket,
# DS Access + SACL, audyt AD CS, 4688), 'sysmon' = Sysmon
PRIV = {"adm.kowalski", "administrator"}


def r_java_shell(evs):
    return [e for e in evs if e["eid"] in (1, 4688) and e.get("parent") == "java.exe" and e.get("image") in ("powershell.exe", "cmd.exe")]


def r_lsass(evs):
    return [e for e in evs if e["eid"] == 10 and e.get("target") == "lsass.exe" and e.get("source_image") not in ("MsMpEng.exe",)
            and e.get("access") in ("0x1fffff", "0x1010", "0x1410")]


def r_kerberoast(evs):
    hits, win = [], defaultdict(list)
    for e in evs:
        if e["eid"] == 4769 and e.get("etype") == "0x17" and not e["service"].endswith("$") and e["service"] != "krbtgt":
            win[(e["ip"], e["t"].replace(minute=e["t"].minute // 10 * 10, second=0))].append(e)
    for k, v in win.items():
        if len({x["service"] for x in v}) >= 3:
            hits.append(v[0])
    return hits


def r_ntlm_priv(evs):
    return [e for e in evs if e["eid"] == 4624 and e.get("logon_type") == 3 and e.get("auth") == "NTLM" and e.get("account") in PRIV]


def r_esc1(evs):
    return [e for e in evs if e["eid"] == 4887 and e.get("san_upn", "").split("@")[0] != e["account"]]


def r_pkinit_admin(evs):
    return [e for e in evs if e["eid"] == 4768 and e.get("preauth") == "15" and e["account"] in PRIV]


def r_dcsync(evs):
    return [e for e in evs if e["eid"] == 4662 and e.get("guid") == REPL_GUID and not e["account"].endswith("$")]


def r_service_temp(evs):
    return [e for e in evs if e["eid"] == 7045 and ("\\Temp\\" in e.get("image_path", "") or "\\AppData\\" in e.get("image_path", ""))]


def r_da_add(evs):
    return [e for e in evs if e["eid"] == 4728 and e.get("group") == "Domain Admins"]


def r_log_clear(evs):
    return [e for e in evs if e["eid"] == 1102]


RULES = [
    # nazwa, funkcja, źródło (profil minimalny), etap, alternatywa
    ("java_spawns_shell", r_java_shell, "adv", "1. Dostęp początkowy"),        # 4688 (audyt) lub Sysmon 1
    ("lsass_access", r_lsass, "sysmon", "3. Kradzież poświadczeń z LSASS"),
    ("kerberoasting_rc4", r_kerberoast, "adv", "4. Kerberoasting"),
    ("ntlm_privileged_logon", r_ntlm_priv, "sec", "5. Ruch boczny (pass-the-hash)"),
    ("adcs_san_mismatch", r_esc1, "adv", "6. Eskalacja przez AD CS (ESC1)"),
    ("pkinit_privileged", r_pkinit_admin, "adv", "7. Uwierzytelnienie certyfikatem (PKINIT)"),
    ("dcsync_non_dc", r_dcsync, "adv", "8. DCSync"),
    ("service_from_temp", r_service_temp, "sec", "9. Trwałość"),
    ("domain_admins_add", r_da_add, "sec", "9. Trwałość"),
    ("security_log_cleared", r_log_clear, "sec", "10. Zacieranie śladów"),
]
PROFILES = {"minimalny": {"sec"}, "audyt_zaawansowany": {"sec", "adv"}, "pelny_sysmon": {"sec", "adv", "sysmon"}}


def visible(e, prof):
    src = e["src"]
    if src == "Sysmon":
        return "sysmon" in prof
    if src == "ADCS":
        return "adv" in prof
    if e["eid"] in (4769, 4768, 4662, 4688):
        return "adv" in prof
    return "sec" in prof


def run_profile(prof):
    evs = [e for e in EV if visible(e, prof)]
    out = {}
    for name, fn, _src, stage in RULES:
        hits = fn(evs)
        out[name] = {"etap": stage, "trafien": len(hits), "pierwsze": ts(hits[0]["t"]) if hits else None}
    return len(evs), out


results = {}
attack_start = A
dcsync_t = A + timedelta(minutes=70)
for pname, prof in PROFILES.items():
    n_vis, det = run_profile(prof)
    firsts = [datetime.strptime(v["pierwsze"], "%Y-%m-%dT%H:%M:%SZ") for v in det.values() if v["pierwsze"]]
    first = min(firsts) if firsts else None
    stages_hit = sorted({v["etap"] for v in det.values() if v["trafien"]})
    all_stages = [c["etap"] for c in CHAIN]
    results[pname] = {
        "zdarzen_widocznych": n_vis,
        "detekcje": det,
        "wykryte_etapy": len(stages_hit),
        "slepe_etapy": [s for s in all_stages if s not in stages_hit],
        "mttd_min": int((first - attack_start).total_seconds() // 60) if first else None,
        "zapas_do_dcsync_min": int((dcsync_t - first).total_seconds() // 60) if first else None,
    }

# ---------------- graf ścieżek ataku ----------------
# krawędź (a, b, typ): przejęcie a daje b
BASE_EDGES = [
    ("SRV-APP01", "svc-app", "RunsAs"),                      # RCE w aplikacji → konto usługi
    ("SRV-APP01", "adm.kowalski", "HasSession"),             # admin loguje się RDP na serwer Tier 1 → hash w LSASS
    ("svc-app", "svc-sql", "Kerberoastable(RC4,słabe hasło)"),
    ("svc-app", "svc-web", "Kerberoastable(RC4,słabe hasło)"),
    ("svc-sql", "SRV-SQL01", "AdminTo"),
    ("svc-sql", "Domain Admins", "ESC1(WebServer-Legacy)"),  # szablon z SAN od zgłaszającego, enroll: Domain Users
    ("svc-web", "Domain Admins", "ESC1(WebServer-Legacy)"),
    ("svc-app", "Domain Admins", "ESC1(WebServer-Legacy)"),
    ("SRV-SQL01", "svc-backup", "HasSession"),
    ("svc-backup", "Domain Admins", "GenericWrite(grupa)"),
    ("adm.kowalski", "Domain Admins", "MemberOf"),
    ("svc-app", "SRV-SQL01", "AdminTo"),                     # nadmiarowe uprawnienia lokalne
]
FIXES = [
    ("Model warstwowy: zakaz logowań Tier 0 na serwery Tier 1 (PAW)", lambda e: not (e[2] == "HasSession" and e[1] in ("adm.kowalski", "svc-backup"))),
    ("Konta usług jako gMSA (AES, hasło 240 znaków) — Kerberoasting bezużyteczny", lambda e: not e[2].startswith("Kerberoastable")),
    ("Szablon WebServer-Legacy: wyłączony SAN od zgłaszającego, zapis tylko dla Tier 0", lambda e: not e[2].startswith("ESC1")),
    ("Usunięcie nadmiarowych praw lokalnych svc-app i ACL GenericWrite", lambda e: not (e[2] == "AdminTo" and e[0] == "svc-app") and e[2] != "GenericWrite(grupa)"),
]


def all_paths(edges, src, dst):
    g = defaultdict(list)
    for a, b, k in edges:
        g[a].append((b, k))
    paths, stack = [], [(src, [src], [])]
    while stack:
        node, seen, kinds = stack.pop()
        if node == dst:
            paths.append((seen, kinds))
            continue
        for nb, k in g[node]:
            if nb not in seen:
                stack.append((nb, seen + [nb], kinds + [k]))
    return paths


def shortest(edges, src, dst):
    g = defaultdict(list)
    for a, b, k in edges:
        g[a].append(b)
    q, prev = deque([src]), {src: None}
    while q:
        n = q.popleft()
        if n == dst:
            p = []
            while n:
                p.append(n)
                n = prev[n]
            return p[::-1]
        for nb in g[n]:
            if nb not in prev:
                prev[nb] = n
                q.append(nb)
    return None


edges = list(BASE_EDGES)
graph_steps = [{"po": "stan wyjściowy", "krawedzi": len(edges), "sciezek": len(all_paths(edges, ATK, "Domain Admins")),
                "najkrotsza": shortest(edges, ATK, "Domain Admins")}]
for name, keep in FIXES:
    edges = [e for e in edges if keep(e)]
    graph_steps.append({"po": name, "krawedzi": len(edges), "sciezek": len(all_paths(edges, ATK, "Domain Admins")),
                        "najkrotsza": shortest(edges, ATK, "Domain Admins")})
# ile ścieżek przecina każda pojedyncza poprawka (osobno, od stanu wyjściowego) — punkt dławienia
single = {}
base_paths = all_paths(BASE_EDGES, ATK, "Domain Admins")
for name, keep in FIXES:
    single[name] = len(base_paths) - len(all_paths([e for e in BASE_EDGES if keep(e)], ATK, "Domain Admins"))

# ---------------- zakres kompromitacji i plan ----------------
compromised_accounts = ["svc-app", "adm.kowalski", "svc-sql", "administrator", "svc-backup", "krbtgt"]
compromised_hosts = ["SRV-APP01", "SRV-SQL01", "SRV-CA01"]
plan = [
    "Izolacja SRV-APP01, SRV-SQL01, SRV-CA01 (EDR) — zachowaj pamięć i dyski do analizy",
    "Unieważnienie certyfikatu z SAN administrator (CRL) — reset hasła NIE unieważnia certyfikatu",
    "Usunięcie svc-backup z Domain Admins i usługi WinSvcHelper; przegląd innych mechanizmów trwałości",
    "Reset haseł: svc-app, svc-sql, svc-web, adm.kowalski, administrator, svc-backup",
    "Reset krbtgt dwukrotnie (odstęp ≥ max czas życia biletu, 10 h) — DCSync ujawnił klucz krbtgt",
    "Naprawa szablonu WebServer-Legacy (ESC1), gMSA dla kont usług, model warstwowy",
    "Łatka aplikacji Java (deserializacja: filtr JEP 290 / aktualizacja biblioteki)",
    "Monitoring wzmożony 30 dni: reguły z labu + hunting po IOC",
]

total_by_src = defaultdict(int)
for e in EV:
    total_by_src[e["src"]] += 1

out = {
    "events_total": len(EV),
    "by_source": dict(sorted(total_by_src.items())),
    "attack_events": N_ATTACK,
    "chain": CHAIN,
    "attack_duration_min": 85,
    "profiles": results,
    "graph": {"steps": graph_steps, "single_fix_cut": single, "base_paths": [" → ".join(p) for p, _ in base_paths]},
    "scope": {"accounts": compromised_accounts, "hosts": compromised_hosts},
    "plan": plan,
}

# ---------------- kontrole ----------------
P = out["profiles"]
assert P["pelny_sysmon"]["wykryte_etapy"] == 9, P["pelny_sysmon"]["slepe_etapy"]   # rekonesans (etap 2) celowo bez reguły
assert P["pelny_sysmon"]["slepe_etapy"] == ["2. Wykonanie i rekonesans"]
assert P["minimalny"]["wykryte_etapy"] < P["audyt_zaawansowany"]["wykryte_etapy"] < P["pelny_sysmon"]["wykryte_etapy"]
assert P["minimalny"]["detekcje"]["dcsync_non_dc"]["trafien"] == 0
assert P["audyt_zaawansowany"]["detekcje"]["dcsync_non_dc"]["trafien"] == 1
assert P["pelny_sysmon"]["detekcje"]["lsass_access"]["trafien"] == 1          # MsMpEng odfiltrowany
assert graph_steps[0]["sciezek"] > 3 and graph_steps[-1]["sciezek"] == 0
assert graph_steps[-1]["najkrotsza"] is None


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("zdarzeń: %d %s" % (out["events_total"], out["by_source"]))
    for c in CHAIN:
        print(" ", c["t"], c["etap"], c["mitre"], "—", c["opis"])
    for pn, r in P.items():
        print("\nprofil %s: widocznych %d, etapy wykryte %d/10, MTTD %s min, zapas do DCSync %s min" % (
            pn, r["zdarzen_widocznych"], r["wykryte_etapy"], r["mttd_min"], r["zapas_do_dcsync_min"]))
        for k, v in r["detekcje"].items():
            print("   %-24s %3d  %s" % (k, v["trafien"], v["pierwsze"] or "-"))
        print("   ślepe:", ", ".join(r["slepe_etapy"]))
    print("\nścieżki do Domain Admins z SRV-APP01:")
    for p in out["graph"]["base_paths"]:
        print("  ", p)
    for s in graph_steps:
        print("  %-80s krawędzi %2d, ścieżek %2d, najkrótsza %s" % (s["po"], s["krawedzi"], s["sciezek"], s["najkrotsza"]))
    print("pojedyncza poprawka przecina:", single)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
