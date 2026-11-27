"""Lab 04/12: warsztat analizy TCP — plik pcap do Wiresharka i niezależny analizator.

Skrypt buduje syntetyczne przechwycenie (punkt pomiaru: klient) jednego połączenia HTTP:
uzgodnienie z MSS i skalowaniem okna, żądanie, odpowiedź z utraconym segmentem, trzy
zduplikowane ACK, szybką retransmisję, wypełnienie okna, okno zerowe, sondę, aktualizację
okna i zamknięcie FIN. Ramki mają poprawne sumy kontrolne IPv4 i TCP.

Następnie parser czyta plik pcap od zera (bez wiedzy o scenariuszu) i wyznacza etykiety
w stylu tcp.analysis.* Wiresharka (uproszczone reguły z dokumentacji Wiresharka, rozdz.
„TCP Analysis”), względne numery SEQ/ACK, okno po skalowaniu, bytes in flight, iRTT
i metryki czasowe. Asercje sprawdzają oczekiwane etykiety.

Adresy z zakresów dokumentacyjnych RFC 5737. Uruchom:
  python -I ns04_12_tcp_trace_lab.py [--json] [--pcap plik.pcap]
"""
import json
import struct
import sys

CLI = ("192.0.2.10", 51544)
SRV = ("198.51.100.20", 8080)
ISN_C = 2804452100
ISN_S = 1917221337
WS = 7  # obie strony ogłaszają window scale 7 (mnożnik 128)
MSS = 1460

F_FIN, F_SYN, F_RST, F_PSH, F_ACK = 0x01, 0x02, 0x04, 0x08, 0x10

REQUEST = (b"GET /api/reports/2026-11.csv HTTP/1.1\r\nHost: atlas.example\r\n"
           b"User-Agent: Java-http-client/25\r\nAccept: text/csv\r\n\r\n")


def ip2b(ip):
    return bytes(int(x) for x in ip.split("."))


def csum(data):
    if len(data) % 2:
        data += b"\0"
    s = sum(struct.unpack("!%dH" % (len(data) // 2), data))
    while s >> 16:
        s = (s & 0xFFFF) + (s >> 16)
    return (~s) & 0xFFFF


def frame(src, dst, seq, ack, flags, win, payload=b"", opts=b""):
    """Ethernet II + IPv4 + TCP z poprawnymi sumami kontrolnymi."""
    while len(opts) % 4:
        opts += b"\x01"
    off = (20 + len(opts)) // 4
    tcp = struct.pack("!HHIIBBHHH", src[1], dst[1], seq & 0xFFFFFFFF, ack & 0xFFFFFFFF,
                      off << 4, flags, win, 0, 0) + opts + payload
    pseudo = ip2b(src[0]) + ip2b(dst[0]) + struct.pack("!BBH", 0, 6, len(tcp))
    tcp = tcp[:16] + struct.pack("!H", csum(pseudo + tcp)) + tcp[18:]
    ip = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(tcp), 0x1000, 0x4000, 64, 6, 0,
                     ip2b(src[0]), ip2b(dst[0]))
    ip = ip[:10] + struct.pack("!H", csum(ip)) + ip[12:]
    mac_c, mac_s = bytes.fromhex("020000000a10"), bytes.fromhex("0200000014fe")
    eth = (mac_s + mac_c) if src == CLI else (mac_c + mac_s)
    return eth + b"\x08\x00" + ip + tcp


def syn_opts():
    return struct.pack("!BBH", 2, 4, MSS) + b"\x01" + struct.pack("!BBB", 3, 3, WS)


def body(n, start=0):
    line = b"2026-11-01;atlas;report;0000000000;OK\n"
    out = (line * (n // len(line) + 2))[start % len(line):]
    return out[:n]


def scenario():
    """Lista (czas_ms, ramka). Pakiet drugi odpowiedzi ginie przed punktem pomiaru."""
    L = len(REQUEST)
    c0, s0 = ISN_C + 1, ISN_S + 1
    head = b"HTTP/1.1 200 OK\r\nContent-Type: text/csv\r\nContent-Length: 19697\r\n\r\n"
    resp_total = 19779
    resp = head + body(resp_total - len(head))
    assert len(resp) == resp_total
    seg = lambda rel, n: resp[rel - 1: rel - 1 + n]
    C, S = CLI, SRV
    ev = []
    ev.append((0.000, frame(C, S, ISN_C, 0, F_SYN, 64240, opts=syn_opts())))
    ev.append((12.000, frame(S, C, ISN_S, c0, F_SYN | F_ACK, 65160, opts=syn_opts())))
    ev.append((12.080, frame(C, S, c0, s0, F_ACK, 502)))
    ev.append((12.300, frame(C, S, c0, s0, F_PSH | F_ACK, 502, REQUEST)))
    ev.append((24.400, frame(S, C, s0, c0 + L, F_ACK, 509)))
    ca = c0 + L
    # odpowiedź: segment o rel. SEQ 1461 ginie (nie ma go w przechwyceniu)
    ev.append((61.000, frame(S, C, s0, ca, F_ACK, 509, seg(1, MSS))))
    t = 61.300
    for i, rel in enumerate([2921, 4381, 5841, 7301]):
        ev.append((t, frame(S, C, s0 + rel - 1, ca, F_ACK, 509, seg(rel, MSS))))
        ev.append((t + 0.020, frame(C, S, ca, s0 + 1460, F_ACK, 501)))  # ACK 1461, potem duplikaty
        t += 0.300
    ev.append((74.300, frame(S, C, s0 + 1460, ca, F_ACK, 509, seg(1461, MSS))))  # szybka retransmisja
    ev.append((74.320, frame(C, S, ca, s0 + 8760, F_ACK, 57)))  # okno 57*128 = 7296
    t, rel = 86.400, 8761
    for n in [MSS, MSS, MSS, MSS, 1456]:
        ev.append((t, frame(S, C, s0 + rel - 1, ca, F_ACK, 509, seg(rel, n))))
        rel += n
        t += 0.300
    assert rel == 16057
    ev.append((87.620, frame(C, S, ca, s0 + 16056, F_ACK, 0)))  # okno zerowe
    ev.append((299.700, frame(S, C, s0 + 16056, ca, F_ACK, 509, seg(16057, 1))))  # sonda okna zerowego
    ev.append((299.720, frame(C, S, ca, s0 + 16056, F_ACK, 0)))
    ev.append((412.000, frame(C, S, ca, s0 + 16056, F_ACK, 509)))  # aktualizacja okna
    t, rel = 424.100, 16057
    for n in [MSS, MSS, 803]:
        fl = F_ACK | (F_PSH if n == 803 else 0)
        ev.append((t, frame(S, C, s0 + rel - 1, ca, fl, 509, seg(rel, n))))
        rel += n
        t += 0.300
    assert rel - 1 == resp_total
    ev.append((424.720, frame(C, S, ca, s0 + resp_total, F_ACK, 509)))
    ev.append((430.000, frame(C, S, ca, s0 + resp_total, F_FIN | F_ACK, 509)))
    ev.append((442.100, frame(S, C, s0 + resp_total, ca + 1, F_FIN | F_ACK, 509)))
    ev.append((442.150, frame(C, S, ca + 1, s0 + resp_total + 1, F_ACK, 509)))
    return ev, resp_total


def write_pcap(events, epoch=1795770000):
    out = struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1)
    for t, fr in events:
        us = round(t * 1000)
        out += struct.pack("<IIII", epoch + us // 1_000_000, us % 1_000_000, len(fr), len(fr)) + fr
    return out


# ---------- niezależny parser i analizator ----------

def read_pcap(data):
    magic, = struct.unpack("<I", data[:4])
    assert magic == 0xA1B2C3D4, "obsługiwany tylko klasyczny pcap little-endian"
    pos, pkts, t0 = 24, [], None
    while pos < len(data):
        sec, usec, incl, orig = struct.unpack("<IIII", data[pos:pos + 16])
        pos += 16
        raw = data[pos:pos + incl]
        pos += incl
        ts = sec * 1_000_000 + usec
        t0 = ts if t0 is None else t0
        pkts.append(((ts - t0) / 1000, raw))
    return pkts


def parse(raw):
    assert raw[12:14] == b"\x08\x00"
    ip = raw[14:]
    ihl = (ip[0] & 15) * 4
    total, = struct.unpack("!H", ip[2:4])
    assert csum(ip[:ihl]) == 0, "zła suma IPv4"
    src, dst = ".".join(map(str, ip[12:16])), ".".join(map(str, ip[16:20]))
    tcp = ip[ihl:total]
    pseudo = ip[12:20] + struct.pack("!BBH", 0, 6, len(tcp))
    assert csum(pseudo + tcp) == 0, "zła suma TCP"
    sp, dp, seq, ack, offb, flags, win = struct.unpack("!HHIIBBH", tcp[:16])
    off = (offb >> 4) * 4
    opts, mss, ws = tcp[20:off], None, None
    i = 0
    while i < len(opts):
        k = opts[i]
        if k == 0:
            break
        if k == 1:
            i += 1
            continue
        ln = opts[i + 1]
        if k == 2:
            mss, = struct.unpack("!H", opts[i + 2:i + 4])
        if k == 3:
            ws = opts[i + 2]
        i += ln
    return dict(src=(src, sp), dst=(dst, dp), seq=seq, ack=ack, flags=flags, win=win,
                len=len(tcp) - off, mss=mss, ws=ws, payload=tcp[off:])


def flag_str(f):
    names = [(F_SYN, "SYN"), (F_FIN, "FIN"), (F_RST, "RST"), (F_PSH, "PSH"), (F_ACK, "ACK")]
    return ",".join(n for b, n in names if f & b)


OOO_THRESHOLD_MS = 3.0  # Wireshark: tcp.analysis ooo threshold (domyślnie 3 ms)


def analyze(pkts):
    rows, st = [], {}
    first = parse(pkts[0][1])
    client = first["src"]
    for no, (t, raw) in enumerate(pkts, 1):
        p = parse(raw)
        fwd = "C>S" if p["src"] == client else "S>C"
        me = st.setdefault(fwd, dict(isn=None, nxt=None, last_ack=None, win=None, dup=0,
                                     scale=None, last_data_t=None, max_t=None, acks_seen=0))
        other = st.setdefault("S>C" if fwd == "C>S" else "C>S",
                              dict(isn=None, nxt=None, last_ack=None, win=None, dup=0, scale=None,
                                   last_data_t=None, max_t=None, acks_seen=0))
        syn, fin, rst = p["flags"] & F_SYN, p["flags"] & F_FIN, p["flags"] & F_RST
        if syn:
            me["isn"] = p["seq"]
            me["ws_offer"] = p["ws"]
        # skalowanie działa tylko, gdy obie strony wysłały opcję WS w SYN
        if not syn and me["scale"] is None and me.get("ws_offer") is not None and other.get("ws_offer") is not None:
            me["scale"] = me["ws_offer"]
        mult = 1 << me["scale"] if (me["scale"] is not None and not syn) else 1
        calc_win = p["win"] * mult
        rel_seq = (p["seq"] - me["isn"]) & 0xFFFFFFFF
        rel_ack = (p["ack"] - other["isn"]) & 0xFFFFFFFF if (p["flags"] & F_ACK and other["isn"] is not None) else None
        seglen = p["len"] + (1 if syn else 0) + (1 if fin else 0)
        labels = []
        # sonda okna zerowego: 1 bajt pod nxt, a druga strona ogłosiła okno 0
        zwp = p["len"] == 1 and me["nxt"] is not None and p["seq"] == me["nxt"] and other["win"] == 0
        if zwp:
            labels.append("ZeroWindowProbe")
        elif seglen and me["nxt"] is not None:
            if p["seq"] > me["nxt"]:
                labels.append("Previous segment not captured")
            elif p["seq"] < me["nxt"]:
                if other["dup"] >= 2 and p["seq"] == other["last_ack"]:
                    labels.append("Fast Retransmission")
                elif me["max_t"] is not None and t - me["max_t"] < OOO_THRESHOLD_MS:
                    labels.append("Out-Of-Order")
                else:
                    labels.append("Retransmission")
        if not syn and not fin and not rst and p["win"] == 0:
            labels.append("ZeroWindow")
        if me.get("probe_pending") and p["len"] == 0 and p["flags"] & F_ACK and p["ack"] == me.get("probe_pending"):
            labels.append("ZeroWindowProbeAck")
            me["probe_pending"] = None
        is_pure_ack = p["len"] == 0 and not (syn or fin or rst)
        if is_pure_ack and me["last_ack"] is not None and p["ack"] == me["last_ack"]:
            if p["win"] == me["win"] and p["win"] != 0 and "ZeroWindowProbeAck" not in labels:
                me["dup"] += 1
                labels.append("Dup ACK #%d" % me["dup"])
            elif p["win"] != me["win"] and p["win"] != 0:
                labels.append("Window Update")
        elif p["flags"] & F_ACK and not is_pure_ack or (is_pure_ack and p["ack"] != me["last_ack"]):
            me["dup"] = 0
        # bytes in flight = ten koniec wysłał, druga strona jeszcze nie potwierdziła
        end = p["seq"] + seglen
        if zwp:
            other["probe_pending"] = p["seq"]
        new_nxt = me["nxt"] if (me["nxt"] is not None and end <= me["nxt"]) or zwp else end
        if not syn and seglen:
            inflight = ((new_nxt if new_nxt is not None else end) - other["last_ack"]) & 0xFFFFFFFF if other["last_ack"] is not None else None
        else:
            inflight = None
        if p["len"] > 0 and not zwp and other["win"] is not None and inflight is not None:
            if inflight == other["win"] * (1 << (other["scale"] or 0)):
                labels.append("Window Full")
        if new_nxt is not None and (me["nxt"] is None or new_nxt > me["nxt"]):
            me["nxt"] = new_nxt
            me["max_t"] = t
        if syn:
            me["nxt"] = end
        if p["flags"] & F_ACK:
            me["last_ack"], me["win"] = p["ack"], p["win"]
        rows.append(dict(no=no, t=round(t, 3), dir=fwd, flags=flag_str(p["flags"]), seq=rel_seq,
                         ack=rel_ack, len=p["len"], win_raw=p["win"], win=calc_win,
                         nxtseq=(rel_seq + seglen) if seglen else None, inflight=inflight,
                         labels=labels, mss=p["mss"], ws=p["ws"]))
    return rows


def metrics(rows, resp_total):
    by = {r["no"]: r for r in rows}
    synack = next(r for r in rows if r["flags"] == "SYN,ACK")
    third = next(r for r in rows if r["dir"] == "C>S" and r["flags"] == "ACK")
    req = next(r for r in rows if r["dir"] == "C>S" and r["len"] > 0)
    first_resp = next(r for r in rows if r["dir"] == "S>C" and r["len"] > 0)
    last_resp = [r for r in rows if r["dir"] == "S>C" and r["len"] > 0][-1]
    gap = next(r for r in rows if "Previous segment not captured" in r["labels"])
    fast = next(r for r in rows if "Fast Retransmission" in r["labels"])
    zw = next(r for r in rows if "ZeroWindow" in r["labels"])
    upd = next(r for r in rows if "Window Update" in r["labels"])
    dur = last_resp["t"] - first_resp["t"]
    return {
        "syn_synack_ms": synack["t"],
        "irtt_ms": third["t"],
        "request_frame": req["no"], "request_len": req["len"],
        "ttfb_ms": round(first_resp["t"] - req["t"], 3),
        "server_ack_ms": round(next(r for r in rows if r["dir"] == "S>C" and r["no"] > req["no"])["t"] - req["t"], 3),
        "gap_frame": gap["no"], "gap_from": 1461, "gap_to": gap["seq"],
        "fast_frame": fast["no"], "gap_filled_ms": round(fast["t"] - gap["t"], 3),
        "dupacks": sum(1 for r in rows if any(l.startswith("Dup ACK") for l in r["labels"])),
        "zero_window_ms": round(upd["t"] - zw["t"], 3), "zero_frame": zw["no"], "update_frame": upd["no"],
        "response_bytes": resp_total, "transfer_ms": round(dur, 3),
        "throughput_kbps": round(resp_total * 8 / dur, 1),  # kbit/s, bo czas w ms
        "frames": len(rows),
    }


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ev, resp_total = scenario()
    data = write_pcap(ev)
    if "--pcap" in sys.argv:
        with open(sys.argv[sys.argv.index("--pcap") + 1], "wb") as f:
            f.write(data)
    rows = analyze(read_pcap(data))
    m = metrics(rows, resp_total)
    lab = {r["no"]: r["labels"] for r in rows}
    expect = {7: ["Previous segment not captured"], 10: ["Dup ACK #1"], 12: ["Dup ACK #2"],
              14: ["Dup ACK #3"], 15: ["Fast Retransmission"], 21: ["Window Full"],
              22: ["ZeroWindow"], 23: ["ZeroWindowProbe"], 24: ["ZeroWindow", "ZeroWindowProbeAck"],
              25: ["Window Update"]}
    for no, want in expect.items():
        assert lab[no] == want, (no, lab[no], want)
    assert all(not l for no, l in lab.items() if no not in expect), [(n, l) for n, l in lab.items() if l and n not in expect]
    assert rows[0]["ws"] == 7 and rows[2]["win"] == 502 * 128 and rows[1]["win"] == 65160
    assert m["dupacks"] == 3 and m["irtt_ms"] == 12.08 and rows[20]["inflight"] == 7296
    if "--json" in sys.argv:
        print(json.dumps({"rows": rows, "metrics": m, "isn": {"client": ISN_C, "server": ISN_S}}, ensure_ascii=False))
        return
    print(" No      t[ms] Kier. Flagi      SEQ   ACK   Len  Win(raw→calc)  InFlight  Analiza")
    for r in rows:
        print(f"{r['no']:>3} {r['t']:>10.3f} {r['dir']} {r['flags']:<9} {r['seq']:>6} {str(r['ack'] if r['ack'] is not None else '-'):>6} "
              f"{r['len']:>5} {r['win_raw']:>5}→{r['win']:<7} {str(r['inflight'] or ''):>8}  {', '.join(r['labels'])}")
    print()
    for k, v in m.items():
        print(f"{k}: {v}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
