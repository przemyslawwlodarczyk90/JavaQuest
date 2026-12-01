"""Guided Lab 13/09: QoS — tc z HTB i priorytetem dla „VoIP” (UDP 5004, DSCP EF) przy nasyceniu łącza 10 Mb/s.

Scenariusz ns13_09_qos_scenario.sh (Docker, alpine:3.20, --privileged): snd → rtr → rcv, wąskie gardło na wyjściu rtr.
Tryby: bez obciążenia, FIFO z dużą kolejką (bufferbloat), HTB z klasą priorytetową (filtr DSCP EF i UDP 5004), fq_codel.
Mierzy opóźnienie jednokierunkowe (p50/p99/max), jitter RFC 3550 i straty głosu oraz przepustowość TCP (iperf3).
Kalkulator: opóźnienie kolejki i serializacji, pasmo G.711 na drucie, wiadro żetonów (policing vs shaping), tabela DSCP.
Lab usuwa obraz alpine:3.20, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns13_09_qos_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "alpine:3.20"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns13_09_qos_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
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
    if not out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-1500:] + r.stderr.decode(errors="replace")[-1500:])
    return out


DSCP = [("EF", 46, "głos (RTP)"), ("AF41", 34, "wideokonferencje"), ("CS3", 24, "sygnalizacja (SIP)"),
        ("AF21", 18, "dane transakcyjne"), ("CS1", 8, "ruch tła (backup)"), ("BE/CS0", 0, "domyślny")]


def calc():
    rate = 10e6
    q = 1000 * 1514 * 8 / rate
    ser = 1514 * 8 / rate
    g711_ip = 160 + 12 + 8 + 20                                     # RTP + UDP + IP
    g711_wire = g711_ip + 14 + 4 + 8 + 12                           # + Ethernet, FCS, preambuła, odstęp
    # wiadro żetonów: 2 Mb/s, wiadro 15 000 B; seria 60 000 B przy 10 Mb/s
    cir, bc, burst = 2e6, 15000, 60000
    t_burst = burst * 8 / 10e6
    tokens = bc + cir / 8 * t_burst
    police_drop = max(0, burst - tokens)
    shape_delay = max(0.0, (burst - bc) * 8 / cir - t_burst)
    return dict(queue_full_s=round(q, 3), serialization_ms=round(ser * 1000, 2), g711_ip=g711_ip, g711_kbps_ip=round(g711_ip * 8 * 50 / 1000, 1),
                g711_kbps_wire=round(g711_wire * 8 * 50 / 1000, 1), tos_ef=hex(46 << 2), dscp=[dict(name=n, dscp=d, tos=hex(d << 2), use=u) for n, d, u in DSCP],
                cir_mbps=cir / 1e6, bc=bc, burst=burst, police_drop=round(police_drop), shape_delay_ms=round(shape_delay * 1000, 1),
                g711_calls_1mbit=int(1e6 // (g711_wire * 8 * 50)))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    S = scenario()
    v = {k[6:]: json.loads(S[k]) for k in S if k.startswith("VOICE_")}
    tcp = {k[4:]: dict(zip(("mbps", "retrans"), map(float, S[k].split()))) for k in S if k.startswith("TCP_")}
    def bl(txt):
        m = re.search(r"backlog (\d+)([KM]?)b (\d+)p", txt)
        if not m:
            raise RuntimeError("brak backlog: " + repr(txt))
        return dict(bytes=int(m[1]) * {"": 1, "K": 1000, "M": 1000000}[m[2]], pkts=int(m[3]))
    backlog = {k[8:]: bl(S[k]) for k in S if k.startswith("BACKLOG_")}
    for m in v:
        v[m]["loss_pct"] = round(100 * (600 - v[m]["received"]) / 600, 1)
    res = dict(voice=v, tcp=tcp, backlog=backlog, htb=S["HTB_CONF"], offload=S["OFFLOAD"], stats_htb=S["STATS_htb"], calc=calc())
    assert v["fifo_0"]["p99"] < 5 and v["fifo_1"]["p50"] > 300 and v["htb_1"]["p99"] < 5 and v["fq_codel_1"]["p99"] < 30
    assert v["htb_1"]["loss_pct"] == 0 and backlog["fifo"]["pkts"] > 500 and backlog["fq_codel"]["pkts"] < 100
    assert all(8.5 < t["mbps"] < 10 for t in tcp.values())
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for m, x in v.items():
        print(m, x)
    print("tcp", tcp)
    print("backlog", backlog)
    print("calc", json.dumps(res["calc"], ensure_ascii=False))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
