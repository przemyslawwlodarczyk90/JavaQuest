"""Boss Lab 13/10: projekt sieci oddziału oceniany checklistą — walidator integrujący cały rozdział 13.

Oddział: 2 piętra, 60 pracowników, 40 laptopów (+ telefony komórkowe w Wi-Fi), 30 telefonów IP, 6 drukarek, 12 kamer,
do 25 gości, mała szafa. Centrala używa 10.0.0.0/16 i 10.20.0.0/16, oddział dostaje blok 10.30.0.0/20.
Projekt opisany danymi (VLAN, podsieci, SSID, AP i kanały, PoE, UPS, WAN, VPN, QoS, NAC, ACL gości) jest sprawdzany
regułami z lekcji 13/01–13/09 i wcześniejszych (adresacja, MTU). Wersja v1 zawiera typowe błędy, v2 je poprawia.
Uruchom: python -I ns13_10_boss_lab.py [--json]
"""
import copy
import ipaddress as ip
import json
import math
import sys

HQ = [ip.ip_network("10.0.0.0/16"), ip.ip_network("10.20.0.0/16")]
BLOCK = ip.ip_network("10.30.0.0/20")
GROWTH = 1.3
DEVICES = {"users": 40 * 2, "voice": 30, "printers": 6, "cameras": 12, "guests": 25, "mgmt": 12}
POE_ALLOC = {"af": 15.4, "at": 30.0, "bt3": 60.0}
G711_KBPS = 95.2
PEAK_CALLS = 12

V1 = dict(
    vlans={1: ("mgmt", "10.30.0.0/27"), 10: ("users", "10.30.1.0/26"), 20: ("voice", "10.20.5.0/24"),
           30: ("printers", "10.30.3.0/28"), 40: ("cameras", "10.30.4.0/28"), 50: ("guests", "10.30.5.0/24")},
    ssids=[dict(name="Firma", vlan=10, security="WPA2-PSK"), dict(name="Firma-Gosc", vlan=50, security="open")],
    guest_acl=["permit ip any any"],
    aps={"P0-AP1": 1, "P0-AP2": 6, "P0-AP3": 11, "P0-AP4": 6, "P1-AP1": 6, "P1-AP2": 11, "P1-AP3": 3, "P1-AP4": 1},
    poe_switch_w=370, poe_devices=[("AP", "bt3", 8), ("kamera", "at", 12), ("telefon", "af", 30)],
    ups=dict(w=1350), rack_typical_w=1000,
    wan=dict(links=[("światłowód biznes", 0.995, "trasa A"), ("DIA", 0.999, "trasa A")], duct=0.9998, edge_routers=1, edge=0.9999, target=0.9999),
    vpn=dict(type="IPsec IKEv2", proposals="aes256gcm16-prfsha384-ecp384", tunnel_mtu=1500, mss_clamp=None),
    qos=dict(llq_kbps=1000, shaping_mbps=None, wan_mbps=100, voice_trust="all-ports"),
    nac=dict(laptops="EAP-TLS", phones="MAB", printers=("MAB", 10), cameras=("MAB", 40), unknown=("MAB", 10)),
)

V2 = copy.deepcopy(V1)
V2.update(
    vlans={99: ("mgmt", "10.30.0.0/27"), 10: ("users", "10.30.2.0/24"), 20: ("voice", "10.30.3.0/25"),
           30: ("printers", "10.30.3.128/28"), 40: ("cameras", "10.30.3.160/27"), 50: ("guests", "10.30.4.0/26"),
           999: ("quarantine", "10.30.4.64/27")},
    ssids=[dict(name="Firma", vlan=10, security="WPA3-Enterprise EAP-TLS"), dict(name="Firma-Gosc", vlan=50, security="OWE")],
    guest_acl=["permit udp any host 10.30.4.1 eq 67", "permit udp any host 10.30.0.10 eq 53", "deny ip any 10.0.0.0 0.255.255.255",
               "deny ip any 172.16.0.0 0.15.255.255", "deny ip any 192.168.0.0 0.0.255.255", "permit ip any any"],
    aps={"P0-AP1": 1, "P0-AP2": 6, "P0-AP3": 11, "P0-AP4": 1, "P1-AP1": 6, "P1-AP2": 11, "P1-AP3": 1, "P1-AP4": 6},
    poe_switch_w=2 * 740,                                              # dwa przełączniki PoE, po jednym na piętro
    ups=dict(w=4500),
    wan=dict(links=[("światłowód biznes", 0.995, "trasa A"), ("DIA", 0.999, "trasa B"), ("5G", 0.99, "radio")], duct=0.9998,
             edge_routers=2, edge=0.9999, target=0.9999),
    vpn=dict(type="IPsec IKEv2", proposals="aes256gcm16-prfsha384-ecp384", tunnel_mtu=1400, mss_clamp=1360),
    qos=dict(llq_kbps=1500, shaping_mbps=95, wan_mbps=100, voice_trust="phones-only"),
    nac=dict(laptops="EAP-TLS", phones="EAP-TLS", printers=("MAB", 30), cameras=("MAB", 40), unknown=("MAB", 999)),
)

# sąsiedztwo AP: obok na piętrze i nad/pod (jak w 13/03)
def neighbours(a, b):
    fa, xa = int(a[1]), int(a[-1])
    fb, xb = int(b[1]), int(b[-1])
    return (fa == fb and abs(xa - xb) == 1) or (fa != fb and xa == xb)


def check(d):
    res = []
    def add(cid, ok, msg, ref):
        res.append(dict(id=cid, ok=bool(ok), msg=msg, ref=ref))
    nets = {v: ip.ip_network(n) for v, (_, n) in d["vlans"].items()}
    role = {v: r for v, (r, _) in d["vlans"].items()}
    # 1. podsieci w bloku oddziału i bez nakładania z centralą
    outside = [f"VLAN {v} {n}" for v, n in nets.items() if not n.subnet_of(BLOCK)]
    hq = [f"VLAN {v} {n} ∩ {h}" for v, n in nets.items() for h in HQ if n.overlaps(h)]
    add("ADR-1", not outside and not hq, "podsieci w 10.30.0.0/20 i bez nakładania z centralą" if not (outside or hq) else "poza blokiem/nakładanie: " + "; ".join(outside + hq), "03/04, 13/07")
    ov = [f"{a}/{b}" for a in nets for b in nets if a < b and nets[a].overlaps(nets[b])]
    add("ADR-2", not ov, "podsieci VLAN rozłączne" if not ov else "nakładające się VLAN: " + ", ".join(map(str, ov)), "03/04")
    # 2. rozmiar podsieci z zapasem 30%
    small = []
    for v, n in nets.items():
        need = DEVICES.get(role[v])
        if need:
            usable = n.num_addresses - 3                                   # sieć, broadcast, brama
            if usable < math.ceil(need * GROWTH):
                small.append(f"{role[v]} {n}: {usable} adresów < {math.ceil(need * GROWTH)}")
    add("ADR-3", not small, "podsieci mieszczą urządzenia +30%" if not small else "za małe: " + "; ".join(small), "03/04")
    add("L2-1", 1 not in d["vlans"], "zarządzanie poza VLAN 1" if 1 not in d["vlans"] else "zarządzanie w VLAN 1 (domyślny, natywny)", "02/04")
    # 3. Wi-Fi
    corp = [s for s in d["ssids"] if role.get(s["vlan"]) == "users"][0]
    guest = [s for s in d["ssids"] if role.get(s["vlan"]) == "guests"][0]
    add("WIFI-1", "Enterprise" in corp["security"] or "802.1X" in corp["security"], f"SSID firmowy: {corp['security']}", "13/04")
    add("WIFI-2", guest["security"] in ("OWE", "WPA3-SAE"), f"SSID gości: {guest['security']}", "13/04")
    rfc1918 = any("10.0.0.0 0.255.255.255" in a and a.startswith("deny") for a in d["guest_acl"])
    add("WIFI-3", rfc1918, "ACL gości blokuje sieci prywatne" if rfc1918 else "ACL gości: " + "; ".join(d["guest_acl"]), "13/04, 13/05")
    bad_ch = [f"{a}={c}" for a, c in d["aps"].items() if c not in (1, 6, 11)]
    cci = [f"{a}/{b} kanał {d['aps'][a]}" for a in d["aps"] for b in d["aps"] if a < b and neighbours(a, b) and d["aps"][a] == d["aps"][b]]
    add("WIFI-4", not bad_ch and not cci, "plan 2,4 GHz: tylko 1/6/11, brak sąsiadów współkanałowych" if not (bad_ch or cci) else "kanały: " + "; ".join(bad_ch + cci), "13/03")
    # 4. PoE
    need_w = sum(POE_ALLOC[t] * n for _, t, n in d["poe_devices"])
    add("POE-1", need_w <= d["poe_switch_w"], f"alokacja PoE {need_w:g} W vs budżet {d['poe_switch_w']} W", "13/01")
    # 5. UPS
    peak = d["rack_typical_w"] * 1.3 + need_w * 0.7                       # szafa ze szczytem + PoE (urządzenia biorą ~70% alokacji)
    load = 100 * peak / d["ups"]["w"]
    add("PWR-1", load <= 80, f"UPS {d['ups']['w']} W, szczyt {peak:.0f} W (szafa {d['rack_typical_w']} W × 1,3 + PoE {need_w * 0.7:.0f} W) = {load:.0f}%", "13/02")
    # 6. WAN
    w = d["wan"]
    wired = [a for n, a, t in w["links"] if t.startswith("trasa")]
    same = len({t for n, a, t in w["links"] if t.startswith("trasa")}) == 1 and len(wired) > 1
    groups = [w["duct"] * (1 - math.prod(1 - a / w["duct"] for a in wired))] if same else wired
    other = [a for n, a, t in w["links"] if not t.startswith("trasa")]
    links_a = 1 - math.prod(1 - a for a in groups + other)
    edge_a = 1 - (1 - w["edge"]) ** w["edge_routers"]
    av = links_a * edge_a
    add("WAN-1", av >= w["target"], f"dostępność WAN {av:.7f} ({(1 - av) * 525600:.2f} min/rok) vs cel {w['target']} ({(1 - w['target']) * 525600:.1f} min/rok)", "13/06")
    # 7. VPN i MTU
    v = d["vpn"]
    esp_natt = 20 + 8 + 8 + 8 + 2 + 2 + 16                                 # 64 B przy AES-GCM z NAT-T
    ok_mtu = v["tunnel_mtu"] + esp_natt <= 1500 and v["mss_clamp"] is not None and v["mss_clamp"] <= v["tunnel_mtu"] - 40
    add("VPN-1", ok_mtu, f"MTU tunelu {v['tunnel_mtu']} + ESP/NAT-T {esp_natt} B, MSS clamp {v['mss_clamp']}", "13/07")
    add("VPN-2", "gcm" in v["proposals"] and "ecp" in v["proposals"], f"propozycje IPsec: {v['proposals']}", "13/07")
    # 8. QoS
    q = d["qos"]
    need_kbps = PEAK_CALLS * G711_KBPS
    add("QOS-1", q["llq_kbps"] >= need_kbps, f"LLQ {q['llq_kbps']} kb/s vs {PEAK_CALLS} rozmów × {G711_KBPS} = {need_kbps:.0f} kb/s", "13/09")
    add("QOS-2", q["shaping_mbps"] is not None and q["shaping_mbps"] < q["wan_mbps"], f"shaping {q['shaping_mbps']} Mb/s na łączu {q['wan_mbps']} Mb/s", "13/09")
    add("QOS-3", q["voice_trust"] == "phones-only", f"granica zaufania: {q['voice_trust']}", "13/09")
    # 9. NAC
    n = d["nac"]
    by_role = {r: v for v, (r, _) in d["vlans"].items()}
    add("NAC-1", n["printers"][1] == by_role.get("printers"), f"MAB drukarek → VLAN {n['printers'][1]} (VLAN drukarek {by_role.get('printers')})", "13/05")
    add("NAC-2", by_role.get("quarantine") is not None and n["unknown"][1] == by_role.get("quarantine"), f"nieznane urządzenia → VLAN {n['unknown'][1]}", "13/05")
    return res, dict(need_poe=need_w, wan_av=av, wan_min=round((1 - av) * 525600, 2), need_kbps=need_kbps, ups_load=round(load, 1), ups_peak=round(peak))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    r1, m1 = check(V1)
    r2, m2 = check(V2)
    out = dict(v1=r1, v2=r2, m1=m1, m2=m2, score1=sum(x["ok"] for x in r1), score2=sum(x["ok"] for x in r2), total=len(r1),
               v2_design=dict(vlans={str(k): v for k, v in V2["vlans"].items()}, ssids=V2["ssids"], aps=V2["aps"], wan=V2["wan"]["links"],
                              guest_acl=V2["guest_acl"], qos=V2["qos"], vpn=V2["vpn"], nac=V2["nac"]),
               v1_design=dict(vlans={str(k): v for k, v in V1["vlans"].items()}, aps=V1["aps"]),
               devices=DEVICES, growth=GROWTH, block=str(BLOCK), hq=[str(h) for h in HQ])
    assert out["score2"] == out["total"] and out["score1"] <= out["total"] - 10
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for name, r in (("v1", r1), ("v2", r2)):
        print(f"== {name}: {sum(x['ok'] for x in r)}/{len(r)}")
        for x in r:
            print(f"  [{'OK ' if x['ok'] else 'BŁĄD'}] {x['id']:<7} {x['msg']}  ({x['ref']})")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
