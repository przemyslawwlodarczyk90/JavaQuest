"""Lab 14/03: dokumentacja, IPAM, baseline konfiguracji i zarządzanie zmianą (czysty Python, bez Dockera).

1. IPAM oddziału 10.20.0.0/16: nakładające się podsieci, adresy statyczne w puli DHCP, adresy poza podsieciami,
   niezgodne rekordy A/PTR, wykorzystanie pul, następny wolny blok /23.
2. Szafa 42U: zajęte i wolne U, największy ciągły wolny blok, moc vs PDU 16 A z zapasem 80%.
3. Baseline konfiguracji: złoty wzorzec vs running-config, SHA-256, unified diff i klasyfikacja dryfu.
4. Wniosek o zmianę (migracja drukarek z VLAN 30 do VLAN 31): walidator 10 reguł, wersja v1 z błędami i poprawiona v2,
   ryzyko = wpływ × prawdopodobieństwo.
5. Cykl życia sprzętu: EOS/EOL na dzień 2026-12-03.
Uruchom: python -I ns14_03_docs_lab.py [--json]
"""
import datetime as dt
import difflib
import hashlib
import ipaddress as ip
import json
import sys

TODAY = dt.date(2026, 12, 3)
DNI = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"]

# ---------------------------------------------------------------- 1. IPAM
SUBNETS = [
    ("10.20.0.0/24", 0, "Infra: loopbacki i łącza p2p", None),
    ("10.20.10.0/24", 10, "Użytkownicy", ("10.20.10.50", "10.20.10.250")),
    ("10.20.20.0/25", 20, "Głos", ("10.20.20.20", "10.20.20.120")),
    ("10.20.20.128/26", 30, "Drukarki", None),
    ("10.20.20.192/27", 50, "Kamery", ("10.20.20.200", "10.20.20.222")),
    ("10.20.30.0/24", 40, "Serwery", None),
    ("10.20.30.128/25", 41, "Lab-stary", None),
    ("10.20.99.0/28", 99, "Zarządzanie", None),
]
STATIC = [
    ("10.20.10.1", "gw-users"), ("10.20.10.60", "drukarka-hr"), ("10.20.20.140", "drukarka-1"),
    ("10.20.30.10", "app01"), ("10.20.30.11", "db01"), ("10.20.99.2", "sw-core"), ("10.20.20.250", "kamera-wejscie"),
    ("10.20.99.20", "ups-a"),
]
DNS_A = {"app01.lodz.lab": "10.20.30.10", "db01.lodz.lab": "10.20.30.11", "sw-core.lodz.lab": "10.20.99.2"}
DNS_PTR = {"10.20.30.10": "app-old.lodz.lab", "10.20.30.11": "db01.lodz.lab", "10.20.99.2": "sw-core.lodz.lab"}
LEASES = {10: 182, 20: 95, 50: 9}


def ipam():
    nets = [(ip.ip_network(n), v, name, pool) for n, v, name, pool in SUBNETS]
    overlaps = [(str(a[0]), str(b[0])) for i, a in enumerate(nets) for b in nets[i + 1:] if a[0].overlaps(b[0])]
    in_pool, orphans = [], []
    for addr, host in STATIC:
        a = ip.ip_address(addr)
        owner = [n for n in nets if a in n[0]]
        if not owner:
            orphans.append(dict(ip=addr, host=host))
            continue
        for n, v, name, pool in owner:
            if pool and ip.ip_address(pool[0]) <= a <= ip.ip_address(pool[1]):
                in_pool.append(dict(ip=addr, host=host, vlan=v, pool="–".join(pool)))
    dns = [dict(name=n, a=a, ptr=DNS_PTR.get(a)) for n, a in DNS_A.items() if DNS_PTR.get(a) != n]
    util = []
    for n, v, name, pool in nets:
        if pool:
            size = int(ip.ip_address(pool[1])) - int(ip.ip_address(pool[0])) + 1
            util.append(dict(vlan=v, name=name, net=str(n), pool=size, leases=LEASES[v], pct=round(100 * LEASES[v] / size, 1)))
    site = ip.ip_network("10.20.0.0/16")
    free23 = next(str(c) for c in site.subnets(new_prefix=23) if not any(c.overlaps(n[0]) for n in nets))
    users = nets[1][0]
    return dict(subnets=[dict(net=str(n), vlan=v, name=name, hosts=n.num_addresses - 2, mask=str(n.netmask)) for n, v, name, _ in nets],
                overlaps=overlaps, static_in_pool=in_pool, orphans=orphans, dns_mismatch=dns, util=util, next_free_23=free23,
                users_hosts=users.num_addresses - 2)


# ---------------------------------------------------------------- 2. Szafa
RACK = [(42, 1, "Panel krosowy 24 × Cat6A", 0), (41, 1, "Organizer kabli", 0), (40, 1, "sw-core (48 × 1G, 4 × 10G)", 150),
        (39, 1, "sw-access-1 PoE+ (48 portów)", 740), (38, 1, "sw-access-2 PoE+ (48 portów)", 740), (36, 1, "rtr-lodz-01", 90),
        (35, 1, "fw-lodz-01", 65), (30, 2, "srv-app01", 450), (28, 2, "srv-db01", 520), (20, 2, "NAS kopie zapasowe", 180),
        (3, 3, "UPS 3 kVA", 0)]
PDU_W = 230 * 16


def rack():
    used = set()
    for top, h, _, _ in RACK:
        used.update(range(top - h + 1, top + 1))
    free = [u for u in range(1, 43) if u not in used]
    best, cur = [], []
    for u in free:
        cur = cur + [u] if cur and u == cur[-1] + 1 else [u]
        if len(cur) > len(best):
            best = cur
    watts = sum(w for *_, w in RACK)
    return dict(used_u=len(used), free_u=len(free), max_block=[best[0], best[-1]], max_block_len=len(best), watts=watts,
                pdu_w=PDU_W, pdu_limit_w=int(PDU_W * 0.8), pdu_pct=round(100 * watts / (PDU_W * 0.8), 1),
                items=[dict(u=f"U{top - h + 1}" + (f"–U{top}" if h > 1 else ""), name=n, w=w) for top, h, n, w in RACK])


# ---------------------------------------------------------------- 3. Baseline konfiguracji
GOLDEN = """hostname rtr-lodz-01
service password-encryption
service timestamps log datetime msec localtime show-timezone
username netadmin privilege 15 secret 9 $9$hT3m...
aaa new-model
aaa authentication login default group tacacs+ local
ip ssh version 2
interface GigabitEthernet0/0/0
 description WAN operator A (100 Mb/s) obwod LDZ-4411
 ip address 198.51.100.2 255.255.255.252
interface GigabitEthernet0/0/1.30
 description Drukarki VLAN 30
 encapsulation dot1Q 30
 ip address 10.20.20.129 255.255.255.192
 ip helper-address 10.10.0.5
ip access-list extended KAMERY-IN
 permit udp 10.20.20.192 0.0.0.31 host 10.10.5.10 eq 554
 deny ip 10.20.20.192 0.0.0.31 10.20.30.0 0.0.0.255 log
 deny ip 10.20.20.192 0.0.0.31 any log
snmp-server group RO v3 priv read MONVIEW access 99
logging host 10.10.9.20 transport tcp port 6514
ntp server 10.10.0.1
line vty 0 4
 transport input ssh
 access-class 98 in
"""
RUNNING = """hostname rtr-lodz-01
service password-encryption
service timestamps log datetime msec localtime show-timezone
username netadmin privilege 15 secret 9 $9$hT3m...
username serwis privilege 15 password 0 Serwis2026
aaa new-model
aaa authentication login default group tacacs+ local
ip ssh version 2
interface GigabitEthernet0/0/0
 description WAN operator A (100 Mb/s) obwod LDZ-4411 - awaria 12.11 zgl. 5521
 ip address 198.51.100.2 255.255.255.252
interface GigabitEthernet0/0/1.30
 description Drukarki VLAN 30
 encapsulation dot1Q 30
 ip address 10.20.20.129 255.255.255.192
 ip helper-address 10.10.0.5
ip access-list extended KAMERY-IN
 permit udp 10.20.20.192 0.0.0.31 host 10.10.5.10 eq 554
 deny ip 10.20.20.192 0.0.0.31 any log
snmp-server group RO v3 priv read MONVIEW access 99
snmp-server community public RO
ntp server 10.10.0.1
line vty 0 4
 transport input ssh telnet
 access-class 98 in
"""
RULES = [("username .* password 0", "krytyczny", "lokalne konto z hasłem jawnym i privilege 15"),
         ("snmp-server community", "krytyczny", "SNMPv1/v2c z community"),
         ("transport input .*telnet", "krytyczny", "Telnet na liniach VTY"),
         ("deny ip 10.20.20.192 0.0.0.31 10.20.30.0", "wysoki", "usunięta segmentacja kamery → serwery"),
         ("logging host", "wysoki", "usunięty eksport logów (utrata widoczności)"),
         ("transport input ssh$", "niski", "linia zastąpiona wersją z Telnetem"),
         ("description", "niski", "zmiana opisu")]


def baseline():
    import re
    sha = lambda t: hashlib.sha256(t.encode()).hexdigest()
    diff = list(difflib.unified_diff(GOLDEN.splitlines(), RUNNING.splitlines(), "golden/rtr-lodz-01.cfg", "running/rtr-lodz-01.cfg", lineterm="", n=0))
    changes = []
    for line in diff:
        if line[:1] in "+-" and not line.startswith(("+++", "---")):
            sev, why = next(((s, w) for p, s, w in RULES if re.search(p, line)), ("średni", "niesklasyfikowana zmiana"))
            changes.append(dict(op="dodano" if line[0] == "+" else "usunięto", line=line[1:].strip(), severity=sev, why=why))
    return dict(sha_golden=sha(GOLDEN), sha_running=sha(RUNNING), diff="\n".join(diff), changes=changes,
                golden_lines=len(GOLDEN.splitlines()), running_lines=len(RUNNING.splitlines()))


# ---------------------------------------------------------------- 4. Wniosek o zmianę
V1 = dict(
    id="CHG-2026-0412", title="Migracja drukarek z VLAN 30 do VLAN 31", start="2026-12-09 10:00", duration_min=30, rollback_min=0,
    impact=4, likelihood=3, declared_risk="niski", approvals=["kierownik IT"], comms=False, backup=False,
    steps=[
        dict(n=1, do="Zmień porty drukarek na access VLAN 31 na sw-access-1/2", check=None, rollback=None),
        dict(n=2, do="Dodaj VLAN 31 na sw-access-1/2 i do trunków allowed", check=None, rollback="Usuń VLAN 31"),
        dict(n=3, do="Utwórz podinterfejs Gi0/0/1.31 z adresem 10.20.21.1/26 i helper-address", check=None, rollback="Usuń Gi0/0/1.31"),
        dict(n=4, do="Dodaj zakres DHCP 10.20.21.0/26 na serwerze DHCP", check="Drukarki mają nowe adresy", rollback="Usuń zakres"),
    ],
    rollback_order=[2, 3, 4], ipam_update=False,
)
V2 = dict(
    id="CHG-2026-0412", title="Migracja drukarek z VLAN 30 do VLAN 31", start="2026-12-12 07:00", duration_min=60, rollback_min=25,
    impact=4, likelihood=3, declared_risk="wysoki", approvals=["kierownik IT", "CAB"], comms=True, backup=True,
    steps=[
        dict(n=1, do="Kopia running-config rtr, sw-access-1/2 do repozytorium (hash SHA-256)", check="Pliki w repozytorium, hash zgodny", rollback="—"),
        dict(n=2, do="Dodaj zakres DHCP 10.20.21.0/26 (rezerwacje MAC drukarek, opcja 3 = 10.20.21.1)", check="Zakres aktywny, rezerwacje 14/14", rollback="Wyłącz zakres 10.20.21.0/26"),
        dict(n=3, do="Utwórz podinterfejs Gi0/0/1.31 10.20.21.1/26, helper-address, ACL DRUKARKI-IN", check="show ip interface brief: up/up; ping 10.20.21.1 z rtr", rollback="no interface Gi0/0/1.31"),
        dict(n=4, do="Dodaj VLAN 31 na sw-access-1/2 i do allowed na trunkach do rtr", check="show interfaces trunk: VLAN 31 forwarding", rollback="Usuń VLAN 31 z trunków i bazy VLAN"),
        dict(n=5, do="Przenieś porty drukarek (14) na access VLAN 31, shut/no shut", check="DHCP: 14 dzierżaw; wydruk testowy z 3 działów; serwer wydruku widzi 14 drukarek", rollback="Porty z powrotem na VLAN 30, shut/no shut"),
        dict(n=6, do="Aktualizacja IPAM, CMDB, diagramu L2/L3 i złotego wzorca konfiguracji", check="Rekordy IPAM i CMDB z numerem CHG", rollback="Przywróć poprzednie rekordy"),
    ],
    rollback_order=[6, 5, 4, 3, 2], ipam_update=True,
)


def validate(c):
    f = []
    start = dt.datetime.strptime(c["start"], "%Y-%m-%d %H:%M")
    end = start + dt.timedelta(minutes=c["duration_min"] + c["rollback_min"])
    steps = {s["n"]: s for s in c["steps"]}
    order = {s["n"]: s["do"] for s in c["steps"]}
    pos = lambda word: next((n for n, d in order.items() if word in d), None)
    risk = c["impact"] * c["likelihood"]
    level = "wysoki" if risk >= 12 else "średni" if risk >= 6 else "niski"
    if any(not s["rollback"] for s in c["steps"]):
        f.append(("R1", "krok bez planu wycofania: " + ", ".join(str(s["n"]) for s in c["steps"] if not s["rollback"])))
    if sum(1 for s in c["steps"] if s["check"]) < len(c["steps"]):
        f.append(("R2", f"kontrola po kroku tylko w {sum(1 for s in c['steps'] if s['check'])} z {len(c['steps'])} kroków"))
    if start.weekday() < 5 and 7 <= start.hour < 18:
        f.append(("R3", f"okno w godzinach pracy ({DNI[start.weekday()]} {start:%H:%M})"))
    vlan, ports = pos("Dodaj VLAN 31"), pos("access VLAN 31")
    if ports and vlan and ports < vlan:
        f.append(("R4", f"przeniesienie portów (krok {ports}) przed utworzeniem VLAN i trunków (krok {vlan}) → drukarki bez sieci"))
    dhcp = pos("zakres DHCP")
    if ports and dhcp and ports < dhcp:
        f.append(("R4", f"porty przeniesione (krok {ports}) przed zakresem DHCP (krok {dhcp}) → brak adresów"))
    impl = [s["n"] for s in c["steps"] if s["rollback"] and s["rollback"] != "—"]
    if c["rollback_order"] != sorted(impl, reverse=True):
        f.append(("R5", f"kolejność wycofania {c['rollback_order']} zamiast odwrotnej {sorted(impl, reverse=True)}"))
    if level != c["declared_risk"]:
        f.append(("R6", f"ryzyko {c['impact']} × {c['likelihood']} = {risk} → {level}, zadeklarowano: {c['declared_risk']}"))
    if risk >= 12 and "CAB" not in c["approvals"]:
        f.append(("R6", "ryzyko wysokie wymaga akceptacji CAB"))
    if not c["comms"]:
        f.append(("R7", "brak komunikatu do użytkowników i serwisu"))
    if not c["backup"]:
        f.append(("R8", "brak kopii konfiguracji przed zmianą"))
    if not c["ipam_update"]:
        f.append(("R9", "brak aktualizacji IPAM/CMDB/diagramów"))
    if c["rollback_min"] == 0:
        f.append(("R10", "okno nie uwzględnia czasu wycofania"))
    return dict(id=c["id"], start=c["start"], weekday=DNI[start.weekday()], end=end.strftime("%H:%M"), risk=risk, level=level,
                steps=[dict(n=s["n"], do=s["do"], check=s["check"], rollback=s["rollback"]) for s in c["steps"]], findings=[dict(rule=r, msg=m) for r, m in f])


# ---------------------------------------------------------------- 5. EOL/EOS
INVENTORY = [("rtr-lodz-01", "ISR 4331", "2023-11-30", "2028-11-30"), ("sw-core", "Catalyst 3850-48T", "2021-10-30", "2025-10-31"),
             ("sw-access-1", "Catalyst 9200L-48P", "2028-04-30", "2033-04-30"), ("sw-access-2", "Catalyst 2960X-48FPD", "2022-10-30", "2027-10-31"),
             ("fw-lodz-01", "FortiGate 60E", "2024-06-01", "2026-06-01"), ("ap-1..6", "Aironet 2802I", "2022-04-30", "2027-04-30")]


def lifecycle():
    rows = []
    for host, model, eos, eol in INVENTORY:
        eos_d, eol_d = dt.date.fromisoformat(eos), dt.date.fromisoformat(eol)
        if eol_d <= TODAY:
            status = "po EOL — brak wsparcia i poprawek"
        elif (eol_d - TODAY).days <= 365:
            status = f"EOL za {(eol_d - TODAY).days} dni — wymiana w budżecie"
        elif eos_d <= TODAY:
            status = "po końcu sprzedaży — planuj wymianę"
        else:
            status = "wspierany"
        rows.append(dict(host=host, model=model, eos=eos, eol=eol, days_to_eol=(eol_d - TODAY).days, status=status))
    return rows


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    res = dict(today=str(TODAY), ipam=ipam(), rack=rack(), baseline=baseline(), chg_v1=validate(V1), chg_v2=validate(V2), lifecycle=lifecycle())
    I = res["ipam"]
    assert I["overlaps"] == [("10.20.30.0/24", "10.20.30.128/25")] and I["next_free_23"] == "10.20.2.0/23"
    assert [x["ip"] for x in I["static_in_pool"]] == ["10.20.10.60"] and [x["ip"] for x in I["orphans"]] == ["10.20.20.250", "10.20.99.20"]
    assert len(res["chg_v1"]["findings"]) >= 9 and res["chg_v2"]["findings"] == []
    assert sum(1 for c in res["baseline"]["changes"] if c["severity"] == "krytyczny") == 3
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for k in ("ipam", "rack", "lifecycle"):
        print(k, json.dumps(res[k], ensure_ascii=False))
    print(res["baseline"]["diff"])
    for c in res["baseline"]["changes"]:
        print(c)
    for v in ("chg_v1", "chg_v2"):
        print(v, res[v]["risk"], res[v]["level"], res[v]["end"])
        for x in res[v]["findings"]:
            print("  ", x["rule"], x["msg"])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
