"""Lab 21/03: symulator rozszerzonych ACL w stylu Cisco IOS (czysty Python).

Parsuje wpisy z maską wildcard, host, any, eq i established, ocenia pakiety zasadą pierwszego dopasowania z niejawnym
deny, sprawdza przepływy w OBIE strony (ACL jest bezstanowa) i znajduje wpisy zasłonięte przez wcześniejsze. Porównuje
zestaw z sześcioma błędami z poprawnym dla trzech VLAN-ów i DMZ.
Uruchom: python -I ns21_03_acl_lab.py [--json]
"""
import ipaddress
import json
import sys

GOOD = {
    "USERS": """5 permit udp any eq 68 any eq 67
10 permit udp 10.3.10.0 0.0.0.255 host 10.3.50.53 eq 53
20 permit tcp 10.3.10.0 0.0.0.255 host 10.3.50.10 eq 443
30 permit tcp 10.3.10.0 0.0.0.255 10.3.20.0 0.0.0.255 established
40 deny ip 10.3.10.0 0.0.0.255 10.3.0.0 0.0.255.255
50 permit tcp 10.3.10.0 0.0.0.255 any eq 443""",
    "ADMIN": """10 permit tcp 10.3.20.0 0.0.0.255 10.3.0.0 0.0.255.255 eq 22
20 permit udp 10.3.20.0 0.0.0.255 host 10.3.50.53 eq 53
30 deny ip 10.3.20.0 0.0.0.255 10.3.0.0 0.0.255.255
40 permit tcp 10.3.20.0 0.0.0.255 any eq 443""",
    "IOT": """5 permit udp any eq 68 any eq 67
10 permit tcp 10.3.30.0 0.0.0.255 host 10.3.50.20 eq 8883
20 permit tcp 10.3.30.0 0.0.0.255 10.3.20.0 0.0.0.255 established
30 deny ip any any""",
    "DMZ": """10 permit tcp 10.3.50.0 0.0.0.255 any established
20 permit udp host 10.3.50.53 eq 53 10.3.0.0 0.0.255.255
30 permit udp host 10.3.50.53 any eq 53
40 deny ip any any"""}
BAD = {
    "USERS": """10 permit ip 10.3.10.0 0.0.0.255 any
20 deny tcp 10.3.10.0 0.0.0.255 10.3.20.0 0.0.0.255 eq 22""",
    "ADMIN": GOOD["ADMIN"],
    "IOT": """5 permit udp any eq 68 any eq 67
10 permit tcp 10.3.30.0 255.255.255.0 host 10.3.50.20 eq 8883
20 deny ip any any
30 permit tcp 10.3.30.0 0.0.0.255 10.3.20.0 0.0.0.255 established""",
    "DMZ": """10 permit tcp any eq 443 any
20 permit tcp host 10.3.50.20 eq 8883 10.3.30.0 0.0.0.255 established
30 permit udp host 10.3.50.53 any eq 53
40 deny ip any any"""}
n = lambda a: int(ipaddress.ip_address(a))
VLAN = [("USERS", "10.3.10.0/24"), ("ADMIN", "10.3.20.0/24"), ("IOT", "10.3.30.0/24"), ("DMZ", "10.3.50.0/24")]
# nazwa, proto, źródło, port źr., cel, port, oczekiwane
FLOWS = [("użytkownik → WWW w DMZ", "tcp", "10.3.10.25", 50001, "10.3.50.10", 443, True), ("użytkownik → DNS", "udp", "10.3.10.25", 50002, "10.3.50.53", 53, True),
         ("użytkownik → internet HTTPS", "tcp", "10.3.10.25", 50003, "203.0.113.9", 443, True), ("admin → SSH serwera DMZ", "tcp", "10.3.20.5", 50004, "10.3.50.10", 22, True),
         ("admin → SSH kamery", "tcp", "10.3.20.5", 50005, "10.3.30.7", 22, True), ("kamera → broker MQTT", "tcp", "10.3.30.7", 50006, "10.3.50.20", 8883, True),
         ("resolver → DNS w internecie", "udp", "10.3.50.53", 50007, "203.0.113.53", 53, True),
         ("użytkownik → SSH admina", "tcp", "10.3.10.25", 50008, "10.3.20.5", 22, False), ("użytkownik → panel kamery", "tcp", "10.3.10.25", 50009, "10.3.30.7", 80, False),
         ("kamera → internet", "tcp", "10.3.30.7", 50010, "203.0.113.9", 443, False), ("DMZ z portu 443 → SSH admina", "tcp", "10.3.50.10", 443, "10.3.20.5", 22, False),
         ("WWW w DMZ → internet", "tcp", "10.3.50.10", 50011, "203.0.113.66", 4444, False)]


def parse(text):
    out = []
    for line in text.splitlines():
        t = line.split()
        e, i = {"seq": int(t[0]), "act": t[1], "proto": t[2], "est": t[-1] == "established", "raw": line}, 3
        for side in ("src", "dst"):
            if t[i] == "any":
                a, w, i = 0, 0xFFFFFFFF, i + 1
            elif t[i] == "host":
                a, w, i = n(t[i + 1]), 0, i + 2
            else:
                a, w, i = n(t[i]), n(t[i + 1]), i + 2
            e[side] = (a & ~w & 0xFFFFFFFF, w)
            e[side + "p"] = None
            if i < len(t) and t[i] == "eq":
                e[side + "p"], i = int(t[i + 1]), i + 2
        out.append(e)
    return out


hit = lambda ip, s: (n(ip) & ~s[1] & 0xFFFFFFFF) == s[0]


def check(acl, proto, src, sp, dst, dp, est):
    for e in acl:
        if e["proto"] in ("ip", proto) and hit(src, e["src"]) and hit(dst, e["dst"]) and e["srcp"] in (None, sp) and e["dstp"] in (None, dp) and (est or not e["est"]):
            return e["act"] == "permit"
    return False


def zone(ip):
    return next((v for v, c in VLAN if ipaddress.ip_address(ip) in ipaddress.ip_network(c)), None)


def flow(acls, proto, src, sp, dst, dp):
    f = zone(src) is None or check(acls[zone(src)], proto, src, sp, dst, dp, False)
    r = zone(dst) is None or check(acls[zone(dst)], proto, dst, dp, src, sp, True)
    return f, r


def covers(i, j):
    adr = lambda s: not (j[s][1] & ~i[s][1]) and not ((j[s][0] ^ i[s][0]) & ~i[s][1] & 0xFFFFFFFF)
    return i["proto"] in ("ip", j["proto"]) and adr("src") and adr("dst") and all(i[p] in (None, j[p]) for p in ("srcp", "dstp")) and (j["est"] or not i["est"])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = {}
    for name, cfg in (("bad", BAD), ("good", GOOD)):
        acls = {k: parse(v) for k, v in cfg.items()}
        rows = []
        for label, *f, want in FLOWS:
            fw, rv = flow(acls, *f)
            got = fw and rv if want else fw  # zakaz: pakiet nie może nawet dotrzeć do celu
            rows.append({"flow": label, "fwd": fw, "rev": rv, "got": got, "want": want, "ok": got == want})
        shadow = [f"{k} {j['seq']} zasłonięty przez {i['seq']}" for k, a in acls.items() for y, j in enumerate(a) for i in [next((i for i in a[:y] if covers(i, j)), None)] if i]
        out[name] = {"rows": rows, "ok": sum(r["ok"] for r in rows), "shadow": shadow, "text": cfg}
    w = []
    for p in (8, 16, 20, 22, 24, 26, 27, 28, 30, 32):
        net = ipaddress.ip_network(f"0.0.0.0/{p}")
        w.append([p, str(net.netmask), str(net.hostmask), net.num_addresses])
    out["wild"] = w
    e = parse("10 permit ip 10.3.30.0 255.255.255.0 any")[0]
    out["mask_error"] = {a: hit(a, e["src"]) for a in ("10.3.30.7", "10.3.30.0", "192.168.5.0", "8.8.8.0")}
    assert out["good"]["ok"] == len(FLOWS) and not out["good"]["shadow"] and len(out["bad"]["shadow"]) == 2, out
    out["n"] = len(FLOWS)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
