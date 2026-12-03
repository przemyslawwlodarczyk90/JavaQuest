"""Guided Lab 14/01: SNMP, syslog i NetFlow — scenariusz ns14_01_mon_scenario.sh (Docker, debian:12, --privileged).

SNMP: agent net-snmp na routerze; v2c (community jawnie w pakiecie) vs v3 authPriv (SHA-512/AES; jawna tylko nazwa
użytkownika USM), zła community = cisza, złe hasło v3 = błąd uwierzytelnienia; liczniki ifHCOutOctets → wykorzystanie;
trap linkDown do snmptrapd. Syslog: logger → odbiornik UDP 514, dekodowanie PRI = obiekt × 8 + ważność.
NetFlow v9: przechwyt na interfejsie routera → softflowd -r (sonda) → nfcapd (kolektor) → nfdump; driver liczy
największych „rozmówców”, wykrywa skan portów (wiele portów docelowych, przepływy 1-pakietowe S → RA) i ruch UDP.
Lab usuwa obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_01_mon_lab.py [--json] [--keep-image]
"""
import base64
import collections
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "debian:12"
SEV = ["emerg", "alert", "crit", "err", "warning", "notice", "info", "debug"]
FAC = {0: "kern", 1: "user", 4: "auth", 10: "authpriv", 16: "local0", 23: "local7"}


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns14_01_mon_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "sh", "-s"], input=body, capture_output=True, timeout=900)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "NF_FLOWS" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-2000:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def flows(txt):
    rows = []
    for line in txt.splitlines():
        p = line.split()
        for i in range(len(p) - 1, 0, -1):                     # „40.5 M” → jedna liczba (gdyby nfdump skalował)
            if p[i] in ("K", "M", "G") and re.match(r"[0-9.]+$", p[i - 1]):
                p[i - 1] = str(int(float(p[i - 1]) * {"K": 1e3, "M": 1e6, "G": 1e9}[p[i]])); del p[i]
        if len(p) >= 7 and re.match(r"\d+\.\d+\.\d+\.\d+$", p[0]):
            rows.append(dict(src=p[0], dst=p[1], sp=p[2], dp=p[3], proto={"6": "TCP", "17": "UDP", "1": "ICMP"}.get(p[4], p[4]), pkts=int(p[5]), bytes=int(p[6]), flags=p[7] if len(p) > 7 else ""))
    return rows


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    F = flows(S["NF_FLOWS"])
    by_src = collections.Counter(); by_pair = collections.Counter(); fl_src = collections.Counter()
    for f in F:
        by_src[f["src"]] += f["bytes"]; by_pair[(f["src"], f["dst"], f["dp"], f["proto"])] += f["bytes"]; fl_src[f["src"]] += 1
    top_pairs = [dict(src=a, dst=b, dp=d, proto=p, bytes=n) for (a, b, d, p), n in by_pair.most_common(4)]
    scan = [f for f in F if f["src"] == "10.0.1.2" and f["proto"] == "TCP" and f["pkts"] <= 2 and "S" in f["flags"]]
    rst = [f for f in F if f["dst"] == "10.0.1.2" and f["proto"] == "TCP" and "R" in f["flags"]]
    udp = [f for f in F if f["proto"] == "UDP" and f["dp"] == "5353"]
    icmp = [f for f in F if f["proto"] == "ICMP"]
    idx, o1, o2, t1, t2 = S["IF_COUNTERS"].split()
    d_oct, d_t = int(o2) - int(o1), float(t2) - float(t1)
    mbps = d_oct * 8 / d_t / 1e6
    speed = int(S["IF_SPEED"])
    size, dl_s = S["DOWNLOAD"].split()
    sys_lines = [l for l in S["SYSLOG_RAW"].splitlines() if l.startswith("<")]
    syslog = []
    for l in sys_lines:
        pri = int(re.match(r"<(\d+)>", l).group(1))
        syslog.append(dict(pri=pri, facility=FAC.get(pri // 8, str(pri // 8)), severity=pri % 8, sev_name=SEV[pri % 8], msg=l.split(": ", 1)[-1]))
    traps = re.findall(r"iso\.3\.6\.1\.6\.3\.1\.1\.4\.1\.0 = OID: iso\.3\.6\.1\.6\.3\.1\.1\.5\.(\d)", S["TRAPS"])
    res = dict(
        snmp=dict(v2=S["SNMP_V2_SYS"], v3=S["SNMP_V3_SYS"], v3_bad=S["SNMP_V3_BADPASS"].strip(), v2_bad=S["SNMP_V2_BADCOMM"].strip(),
                  pcap_v2=S["PCAP_V2"].strip(), pcap_v2_line=S["PCAP_V2_LINE"].strip(), pcap_v3=S["PCAP_V3"].strip(), pcap_v3_count=int(S["PCAP_V3_COUNT"]),
                  ifdescr=S["IFDESCR"].strip()),
        counters=dict(ifindex=int(idx), o1=int(o1), o2=int(o2), dt=round(d_t, 2), d_octets=d_oct, mbps=round(mbps, 1), speed_mbps=speed,
                      util_ifspeed=round(100 * mbps / speed, 2), util_contract=round(100 * mbps / 25, 0)),
        download=dict(bytes=int(size), seconds=round(float(dl_s), 2), mbps=round(int(size) * 8 / float(dl_s) / 1e6, 1)),
        softflowd=S["SOFTFLOWD"].strip(), flows_total=len(F),
        top_src=[dict(ip=a, bytes=n, flows=fl_src[a]) for a, n in by_src.most_common(4)], top_pairs=top_pairs,
        scan=dict(flows=len(scan), ports=len({f["dp"] for f in scan}), rst=len(rst), sample=scan[:2] + rst[:2]),
        udp=dict(flows=len(udp), bytes=sum(f["bytes"] for f in udp)), icmp=[dict(src=f["src"], dst=f["dst"], type=f["dp"], pkts=f["pkts"]) for f in icmp],
        syslog=syslog, traps=["coldStart" if t == "1" else "linkDown" if t == "3" else t for t in traps],
    )
    assert "labPubl1c" in res["snmp"]["pcap_v2"] and "Szafa A" in res["snmp"]["pcap_v2"]
    assert "Szafa A" not in res["snmp"]["pcap_v3"] and "Haslo" not in res["snmp"]["pcap_v3"] and "opsmon" in res["snmp"]["pcap_v3"]
    assert "Authentication failure" in res["snmp"]["v3_bad"] and "Timeout" in res["snmp"]["v2_bad"]
    assert 12 < res["counters"]["mbps"] < 32 and res["download"]["bytes"] == 40000000
    assert res["scan"]["ports"] == 101 and res["top_src"][0]["ip"] in ("10.0.2.10", "10.0.1.2")
    assert [x["pri"] for x in syslog] == [186, 189, 36, 191] and "linkDown" in res["traps"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for k in ("counters", "download", "top_src", "top_pairs", "scan", "udp", "icmp", "syslog", "traps"):
        print(k, json.dumps(res[k], ensure_ascii=False))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
