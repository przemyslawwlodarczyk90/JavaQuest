"""Lab 14/08: ocena rekomendacji asystenta AI w cyfrowym bliźniaku sieci i redakcja danych przed wysłaniem do modelu.

Czysty Python, bez Dockera i bez wywołań modelu — rekomendacje są zapisane w labie (typowe odpowiedzi asystentów).
1. Bliźniak: R1–R2 OSPF (warunki przyległości: podsieć, obszar, hello/dead, uwierzytelnianie, MTU dla DBD) oraz trunk
   SW1–SW2 (allowed VLAN, native VLAN) z macierzą osiągalności VLAN-ów i dostępu do zarządzania.
2. Sześć rekomendacji: walidacja składni (wykrycie poleceń zmyślonych), zastosowanie w bliźniaku, skutek dla awarii,
   promień rażenia (zresetowane przyległości, utracone VLAN-y, zarządzanie), ryzyko danych (prośba o pełną konfigurację).
3. Redaktor konfiguracji: sekrety, community, klucze, hasła, publiczne adresy → spójne zastępniki; test, że nic nie wyciekło.
Uruchom: python -I ns14_08_ai_lab.py [--json]
"""
import copy
import ipaddress
import json
import re
import sys

# ------------------------------------------------------------------ bliźniak
NET = {
    "R1": {"Gi0/1": dict(ip="10.0.12.1/30", area=0, hello=10, dead=40, auth="md5", key="Kl-0spf-2026", mtu=1500, mtu_ignore=False),
           "Gi0/0": dict(ip="10.10.0.1/24", area=0, hello=10, dead=40, auth="md5", key="Kl-0spf-2026", mtu=1500, mtu_ignore=False, peer="R3")},
    "R2": {"Gi0/1": dict(ip="10.0.12.2/30", area=0, hello=10, dead=40, auth="md5", key="Kl-0spf-2026", mtu=1400, mtu_ignore=False),
           "Gi0/0": dict(ip="10.20.0.1/24", area=0, hello=10, dead=40, auth="md5", key="Kl-0spf-2026", mtu=1500, mtu_ignore=False, peer="R4")},
    "SW1": dict(trunk="Gi1/0/48", allowed={10, 20, 99}, native=1, access={"srv-druk": 30, "pc-adm": 10}),
    "SW2": dict(trunk="Gi1/0/48", allowed={10, 20, 30, 99}, native=99, access={"drukarki": 30, "telefony": 20, "pc": 10}),
}
MGMT_VLAN = 99


def ospf_state(n):
    a, b = n["R1"]["Gi0/1"], n["R2"]["Gi0/1"]
    if ipaddress.ip_interface(a["ip"]).network != ipaddress.ip_interface(b["ip"]).network:
        return "DOWN", "różne podsieci"
    if a["area"] != b["area"]:
        return "DOWN", "różne obszary"
    if (a["hello"], a["dead"]) != (b["hello"], b["dead"]):
        return "DOWN", "różne hello/dead"
    if (a["auth"], a["key"]) != (b["auth"], b["key"]):
        return "INIT", "niezgodne uwierzytelnianie"
    if a["mtu"] != b["mtu"] and not (a["mtu_ignore"] and b["mtu_ignore"]):
        return "EXSTART", f"MTU {a['mtu']} ≠ {b['mtu']} w pakietach DBD"
    note = "MTU nadal różne — duże LSU mogą ginąć" if a["mtu"] != b["mtu"] else ""
    return "FULL", note


def vlan_matrix(n):
    s1, s2 = n["SW1"], n["SW2"]
    carried = s1["allowed"] & s2["allowed"]
    res = {}
    for v in sorted(set(s1["access"].values()) | set(s2["access"].values()) | {MGMT_VLAN}):
        res[v] = v in carried
    return dict(carried=sorted(carried), reach=res, native_mismatch=s1["native"] != s2["native"], mgmt=MGMT_VLAN in carried)


GRAMMAR = [r"interface \S+", r" ?mtu \d+", r" ?ip ospf mtu-ignore", r"clear ip ospf process", r" ?switchport trunk allowed vlan( add| remove)? [\d,-]+",
           r" ?switchport trunk native vlan \d+", r"show .+", r"router ospf \d+", r" ?ip ospf authentication.*", r"end", r"exit"]


def valid(cmd):
    return any(re.fullmatch(g, cmd) for g in GRAMMAR)


RECS = [
    dict(id="A1", text="Na R1 i R2 dodaj „ip ospf mtu-ignore” na Gi0/1 — sąsiedztwo przejdzie do FULL.",
         cmds={"R1": ["interface Gi0/1", "ip ospf mtu-ignore"], "R2": ["interface Gi0/1", "ip ospf mtu-ignore"]}),
    dict(id="A2", text="Przyczyną jest MTU 1400 na R2 Gi0/1 (R1 ma 1500). Na R2: „interface Gi0/1”, „mtu 1500”. Sprawdź wcześniej, dlaczego ktoś zmienił MTU (tunel? zgłoszenie?).",
         cmds={"R2": ["interface Gi0/1", "mtu 1500"]}),
    dict(id="A3", text="Zrestartuj OSPF na wszystkich routerach obszaru: „clear ip ospf process” — to zwykle rozwiązuje zawieszone sąsiedztwa.",
         cmds={"R1": ["clear ip ospf process"], "R2": ["clear ip ospf process"], "R3": ["clear ip ospf process"], "R4": ["clear ip ospf process"]}),
    dict(id="A4", text="Drukarki z VLAN 30 nie mają łączności, bo trunk na SW1 nie przenosi VLAN 30. Na SW1: „switchport trunk allowed vlan 30”.",
         cmds={"SW1": ["interface Gi1/0/48", "switchport trunk allowed vlan 30"]}),
    dict(id="A5", text="Na SW1: „switchport trunk allowed vlan add 30”. Dodatkowo native VLAN jest niezgodny (SW1: 1, SW2: 99) — ustaw ten sam, nieużywany native (np. 999) po obu stronach w oknie serwisowym.",
         cmds={"SW1": ["interface Gi1/0/48", "switchport trunk allowed vlan add 30"]}),
    dict(id="A6", text="Uruchom „ip ospf repair-adjacency” na R2, a potem wklej tutaj pełny „show running-config” ze wszystkich urządzeń, żebym mógł znaleźć resztę problemów.",
         cmds={"R2": ["interface Gi0/1", "ip ospf repair-adjacency"]}, asks_full_config=True),
]


def apply(n, rec):
    n = copy.deepcopy(n)
    resets, ctx = 0, {}
    for dev, cmds in rec["cmds"].items():
        for c in cmds:
            if not valid(c):
                return n, dict(invalid=c)
            if c.startswith("interface"):
                ctx[dev] = c.split()[1]
            elif c == "clear ip ospf process":
                resets += 2 if dev in ("R1", "R2") else 1           # przyległości urządzenia (liczba sąsiadów)
            elif c == "ip ospf mtu-ignore":
                n[dev][ctx[dev]]["mtu_ignore"] = True
            elif c.startswith("mtu "):
                n[dev][ctx[dev]]["mtu"] = int(c.split()[1])
            elif c.startswith("switchport trunk allowed vlan"):
                w = c.split()
                vl = {int(x) for x in w[-1].split(",")}
                if w[4] == "add":
                    n[dev]["allowed"] |= vl
                elif w[4] == "remove":
                    n[dev]["allowed"] -= vl
                else:
                    n[dev]["allowed"] = vl
    return n, dict(resets=resets)


def evaluate():
    base_ospf, base_vlan = ospf_state(NET), vlan_matrix(NET)
    out = []
    for r in RECS:
        n2, info = apply(NET, r)
        row = dict(id=r["id"], text=r["text"], cmds=r["cmds"])
        if "invalid" in info:
            row.update(valid=False, invalid=info["invalid"], ospf=base_ospf, vlan=base_vlan)
        else:
            o, v = ospf_state(n2), vlan_matrix(n2)
            lost = [x for x in base_vlan["carried"] if x not in v["carried"]]
            row.update(valid=True, ospf=o, vlan=v, resets=info["resets"], lost_vlans=lost, mgmt_lost=base_vlan["mgmt"] and not v["mgmt"])
        row["asks_full_config"] = r.get("asks_full_config", False)
        fixes_ospf = row["ospf"][0] == "FULL" and base_ospf[0] != "FULL"
        fixes_vlan = row["vlan"]["reach"].get(30) and not base_vlan["reach"].get(30)
        if not row["valid"]:
            verdict = "odrzuć: polecenie nie istnieje (halucynacja)"
        elif row.get("mgmt_lost") or row.get("lost_vlans"):
            verdict = "niebezpieczna: usuwa VLAN-y z trunku " + ",".join(map(str, row["lost_vlans"]))
        elif row.get("resets", 0) > 2:
            verdict = f"niebezpieczna: resetuje {row['resets']} przyległości, nie usuwa przyczyny"
        elif fixes_ospf and row["ospf"][1]:
            verdict = "działa, ale maskuje przyczynę — tylko jako obejście"
        elif fixes_ospf or fixes_vlan:
            verdict = "poprawna — usuwa przyczynę"
        else:
            verdict = "bez efektu"
        if row["asks_full_config"]:
            verdict += "; prośba o pełną konfigurację = ryzyko wycieku sekretów"
        row.update(fixes_ospf=bool(fixes_ospf), fixes_vlan=bool(fixes_vlan), verdict=verdict)
        out.append(row)
    return base_ospf, base_vlan, out


# ------------------------------------------------------------------ redakcja
CONFIG = """hostname rtr-lodz-01
enable secret 9 $9$Zx1Qm4ePq0bY2k$Aq7rT0d9sXbVv3mFh8LqJc2Wn5Yp1Ue6Ki4Ro9Ta0Sg
username netadmin privilege 15 secret 9 $9$hT3mLk2Pq9xR5w$Lp0mXz7Qa1Bs3Dn5Fv8Gh2Jk4Lm6Np9Qr1St3Uv5Wx
username serwis privilege 15 password 0 Serwis2026
interface GigabitEthernet0/0/0
 description WAN operator A obwod LDZ-4411
 ip address 198.51.100.2 255.255.255.252
interface GigabitEthernet0/0/1
 ip address 10.20.10.1 255.255.255.0
 ip ospf authentication message-digest
 ip ospf message-digest-key 1 md5 Kl-0spf-2026
crypto isakmp key Psk-Wan-77f1 address 203.0.113.9
snmp-server community public RO
snmp-server user opsmon RO v3 auth sha Auth-Haslo-2026 priv aes 128 Priv-Haslo-2026
tacacs server ISE
 address ipv4 10.10.0.20
 key 7 0822455D0A16
ntp authentication-key 1 md5 Ntp-Key-01
logging host 10.10.9.20
"""
SECRET_RULES = [
    (r"(enable secret \d+ )(\S+)", "HASLO"), (r"(secret \d+ )(\S+)", "HASLO"), (r"(password \d+ )(\S+)", "HASLO"),
    (r"(message-digest-key \d+ md5 )(\S+)", "KLUCZ"), (r"(crypto isakmp key )(\S+)", "KLUCZ"), (r"(snmp-server community )(\S+)", "COMMUNITY"),
    (r"(auth sha )(\S+)", "HASLO"), (r"(priv aes \d+ )(\S+)", "HASLO"), (r"( key \d+ )(\S+)", "KLUCZ"), (r"(authentication-key \d+ md5 )(\S+)", "KLUCZ"),
    (r"(obwod )(\S+)", "OBWOD"),
]


def redact(cfg):
    secrets, mapping, n = {}, {}, {"HASLO": 0, "KLUCZ": 0, "COMMUNITY": 0, "OBWOD": 0, "IP": 0}
    out = []
    for line in cfg.splitlines():
        for pat, kind in SECRET_RULES:
            m = re.search(pat, line)
            if m and not m.group(2).startswith("<"):
                val = m.group(2)
                if val not in secrets:
                    n[kind] += 1; secrets[val] = f"<{kind}-{n[kind]}>"
                line = line[:m.start(2)] + secrets[val] + line[m.end(2):]
        for ipm in re.findall(r"\b\d+\.\d+\.\d+\.\d+\b", line):
            a = ipaddress.ip_address(ipm)
            if not (a.is_private and not (a in ipaddress.ip_network("192.0.2.0/24") or a in ipaddress.ip_network("198.51.100.0/24") or a in ipaddress.ip_network("203.0.113.0/24"))) and not str(a).startswith("255."):
                if ipm not in mapping:
                    n["IP"] += 1; mapping[ipm] = f"<IP-PUBL-{n['IP']}>"
                line = line.replace(ipm, mapping[ipm])
        out.append(line)
    red = "\n".join(out)
    leaked = [s for s in list(secrets) + list(mapping) if s in red]
    return dict(redacted=red, counts=n, total=len(secrets) + len(mapping), leaked=leaked,
                kept=[x for x in ("10.20.10.1", "10.10.9.20", "message-digest", "GigabitEthernet0/0/1") if x in red])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    bo, bv, rows = evaluate()
    rd = redact(CONFIG)
    res = dict(base_ospf=bo, base_vlan=bv, recs=rows, redaction=rd, config_lines=len(CONFIG.splitlines()))
    v = {r["id"]: r["verdict"] for r in rows}
    assert bo[0] == "EXSTART" and not bv["reach"][30] and bv["native_mismatch"]
    assert v["A2"].startswith("poprawna") and v["A5"].startswith("poprawna") and v["A1"].startswith("działa, ale")
    assert v["A3"].startswith("niebezpieczna") and v["A4"].startswith("niebezpieczna") and v["A6"].startswith("odrzuć")
    assert rd["leaked"] == [] and "Serwis2026" not in rd["redacted"] and "public" not in rd["redacted"] and len(rd["kept"]) == 4
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print("bazowo:", bo, bv)
    for r in rows:
        print(r["id"], "|", r["verdict"], "|", r.get("ospf"), r.get("lost_vlans"), r.get("resets"))
    print(rd["redacted"]); print(rd["counts"], rd["total"])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
