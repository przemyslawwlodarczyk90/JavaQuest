"""Lab 05/06: split-horizon i DNS w organizacji — widoki, przekazywanie warunkowe, split DNS w VPN.

Model (tylko biblioteka standardowa):
  - resolver firmowy z dwoma widokami (match-clients po podsieci źródłowej, jak `view` w BIND),
    widok wewnętrzny ma własną kopię strefy atlas.example. (bez rekordu status → „zaćmienie strefy”),
    strefę atlas.internal. i przekazywanie warunkowe partner.example. → 10.20.0.53,
  - klient z VPN: wybór resolvera według domen routingu (systemd-resolved ~domena, Windows NRPT),
    najdłuższe dopasowanie sufiksu,
  - wykrywanie wiszących CNAME do usług chmurowych (ryzyko przejęcia subdomeny) i wycieku nazw
    wewnętrznych do strefy publicznej.
Adresy: RFC 1918 (sieć firmy), RFC 5737 (publiczne), nazwy z RFC 2606 i .internal (ICANN, 2024).
Uruchom: python -I ns05_06_split_horizon_lab.py [--json]
"""
import ipaddress
import json
import sys

PUBLIC = {
    "atlas.example.": {
        "www.atlas.example.": ("A", "198.51.100.10"),
        "portal.atlas.example.": ("A", "198.51.100.20"),
        "status.atlas.example.": ("CNAME", "atlas-status.statuspage.example."),
        "docs.atlas.example.": ("CNAME", "atlas-docs.pages.cloud.example."),
        "old-shop.atlas.example.": ("CNAME", "atlas-shop.azurewebsites.example."),
        "vpn.atlas.example.": ("A", "198.51.100.30"),
        "jira-int.atlas.example.": ("A", "10.1.20.15"),
    },
}
INTERNAL = {
    "atlas.example.": {
        "www.atlas.example.": ("A", "198.51.100.10"),
        "portal.atlas.example.": ("A", "10.1.10.20"),
        "vpn.atlas.example.": ("A", "198.51.100.30"),
    },
    "atlas.internal.": {
        "db.atlas.internal.": ("A", "10.1.30.5"),
        "ci.atlas.internal.": ("A", "10.1.30.9"),
    },
}
FORWARDERS = {"partner.example.": "10.20.0.53"}
PARTNER = {"api.partner.example.": ("A", "10.20.5.10")}
EXTERNAL = {"atlas-status.statuspage.example.": ("A", "203.0.113.70"),
            "atlas-docs.pages.cloud.example.": ("A", "203.0.113.71")}
CLOUD_SUFFIXES = ("azurewebsites.example.", "pages.cloud.example.", "s3.cloud.example.")
CLOUD_INVENTORY = {"atlas-docs.pages.cloud.example."}  # zasoby, które firma nadal posiada

VIEWS = [("internal", [ipaddress.ip_network("10.1.0.0/16"), ipaddress.ip_network("10.8.0.0/16")]),
         ("external", [ipaddress.ip_network("0.0.0.0/0")])]


def zone_for(zones, name):
    best = None
    for z in zones:
        if name == z or name.endswith("." + z):
            if best is None or len(z) > len(best):
                best = z
    return best


def lookup_external(name, depth=0):
    z = zone_for(PUBLIC, name)
    if z:
        rec = PUBLIC[z].get(name)
        if not rec:
            return "NXDOMAIN", []
        if rec[0] == "CNAME":
            st, chain = lookup_external(rec[1], depth + 1)
            return st, [rec] + chain
        return "NOERROR", [rec]
    if name in EXTERNAL:
        return "NOERROR", [EXTERNAL[name]]
    if zone_for(FORWARDERS, name):  # partner.example. publicznie nie ma tych nazw
        return "NXDOMAIN", []
    return "NXDOMAIN", []


def resolve(client_ip, name, partner_reachable=True):
    ip = ipaddress.ip_address(client_ip)
    view = next(v for v, nets in VIEWS if any(ip in n for n in nets))
    if view == "internal":
        z = zone_for(INTERNAL, name)
        if z:  # serwer jest autorytatywny dla strefy wewnętrznej — nie pyta publicznej
            rec = INTERNAL[z].get(name)
            return view, ("NOERROR", [rec]) if rec else ("NXDOMAIN", [])
        fz = zone_for(FORWARDERS, name)
        if fz:
            if not partner_reachable:
                return view, ("SERVFAIL", [])
            rec = PARTNER.get(name)
            return view, ("NOERROR", [rec]) if rec else ("NXDOMAIN", [])
        return view, lookup_external(name)
    if zone_for({"atlas.internal.": 1}, name):
        return view, ("NXDOMAIN", [])  # .internal nie istnieje w publicznym DNS
    return view, lookup_external(name)


# ---------- split DNS na kliencie VPN ----------
LINKS = [
    dict(link="tun0 (VPN)", dns="10.8.0.1", domains=["~atlas.internal", "~atlas.example", "~partner.example"], default=False),
    dict(link="wlan0 (hotel)", dns="192.0.2.1", domains=["~."], default=True),
]


def pick_link(name):
    best, blen = None, -1
    for l in LINKS:
        for d in l["domains"]:
            suf = d.lstrip("~").rstrip(".")
            if suf == "" or name.rstrip(".") == suf or name.rstrip(".").endswith("." + suf):
                ln = len(suf)
                if ln > blen:
                    best, blen = l, ln
    return best


def dangling(zone):
    out = []
    for n, (t, v) in zone.items():
        if t == "CNAME" and v.endswith(CLOUD_SUFFIXES) and v not in CLOUD_INVENTORY:
            out.append((n, v))
    return out


def leaks(zone):
    rfc1918 = [ipaddress.ip_network(x) for x in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")]
    # uwaga: ipaddress.is_private traktuje też zakresy dokumentacyjne (RFC 5737) jako prywatne
    return [(n, v) for n, (t, v) in zone.items() if t == "A" and any(ipaddress.ip_address(v) in r for r in rfc1918)]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    clients = {"biuro": "10.1.5.40", "VPN": "10.8.3.7", "Internet": "203.0.113.200"}
    names = ["portal.atlas.example.", "status.atlas.example.", "www.atlas.example.", "db.atlas.internal.", "api.partner.example."]
    matrix = {}
    for cn, cip in clients.items():
        for n in names:
            view, (st, recs) = resolve(cip, n)
            matrix[f"{cn}|{n}"] = dict(view=view, status=st, answer=recs[-1][1] if recs else None)
    partner_down = resolve("10.1.5.40", "api.partner.example.", partner_reachable=False)[1][0]
    routing = {n: pick_link(n)["link"] for n in ["db.atlas.internal.", "portal.atlas.example.", "www.github.example.", "api.partner.example."]}
    dang = dangling(PUBLIC["atlas.example."])
    lk = leaks(PUBLIC["atlas.example."])
    m = matrix
    assert m["biuro|portal.atlas.example."]["answer"] == "10.1.10.20" and m["Internet|portal.atlas.example."]["answer"] == "198.51.100.20"
    assert m["biuro|status.atlas.example."]["status"] == "NXDOMAIN" and m["Internet|status.atlas.example."]["answer"] == "203.0.113.70"
    assert m["Internet|db.atlas.internal."]["status"] == "NXDOMAIN" and m["VPN|db.atlas.internal."]["answer"] == "10.1.30.5"
    assert m["VPN|api.partner.example."]["answer"] == "10.20.5.10" and m["Internet|api.partner.example."]["status"] == "NXDOMAIN"
    assert partner_down == "SERVFAIL" and routing["www.github.example."] == "wlan0 (hotel)" and routing["db.atlas.internal."] == "tun0 (VPN)"
    assert dang == [("old-shop.atlas.example.", "atlas-shop.azurewebsites.example.")] and lk == [("jira-int.atlas.example.", "10.1.20.15")]
    out = dict(matrix=matrix, partner_down=partner_down, routing=routing, dangling=dang, leaks=lk, clients=clients, names=names,
               internal_records=sum(len(z) for z in INTERNAL.values()), public_records=len(PUBLIC["atlas.example."]))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(f"{'':10}" + "".join(f"{n[:-1]:>24}" for n in names))
    for cn in clients:
        row = []
        for n in names:
            c = matrix[f"{cn}|{n}"]
            row.append(f"{(c['answer'] or c['status']):>24}")
        print(f"{cn:10}" + "".join(row))
    print("\nPartner nieosiągalny (biuro, api.partner.example):", partner_down)
    print("Split DNS na kliencie VPN:", routing)
    print("Wiszące CNAME:", dang)
    print("Adresy prywatne w strefie publicznej:", lk)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
