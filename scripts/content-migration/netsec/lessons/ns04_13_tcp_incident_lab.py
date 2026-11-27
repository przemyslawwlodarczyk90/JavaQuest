"""Incident Lab 04/13 (Boss): TCP pod ostrzałem — pięć przyczyn jednego „wolnego eksportu”.

Serwis raportów Atlas (Spring Boot, Tomcat) w godzinie szczytu: klienci widzą sekundowe
skoki czasu połączenia, część żądań kończy się „Connection reset”, a po pół godzinie
„Too many open files”. Skrypt liczy na modelach i syntetycznych danych:

  A. kolejkę akceptacji (acceptCount Tomcata) i przepełnienia w serii połączeń, z ponowieniami
     SYN klientów po 1 s, 2 s, 4 s … (RTO początkowe 1 s, RFC 6298) — rozkład czasu connect,
  B. harmonogram ponowień SYN dla net.ipv4.tcp_syn_retries,
  C. wyczerpanie portów efemerycznych przez TIME-WAIT u klienta bez puli połączeń,
  D. wyciek CLOSE-WAIT (niezamknięte odpowiedzi) do limitu deskryptorów,
  E. odsetek retransmisji z liczników nstat,
  F. połączenia z puli starsze niż limit bezczynności load balancera,
  G. zliczenie stanów z wyjścia `ss -tan`.

Adresy z zakresów dokumentacyjnych RFC 5737. Uruchom: python -I <ten plik> [--json]
"""
import json
import sys

RTT_MS = 2  # sieć w centrum danych


# ---------- A + B: kolejka akceptacji i ponowienia SYN ----------

def syn_schedule(retries, rto0=1.0):
    """Czasy (s) wysłania kolejnych SYN i czas poddania się (Linux: podwajanie RTO)."""
    times, t, rto = [0.0], 0.0, rto0
    for _ in range(retries):
        t += rto
        times.append(t)
        rto *= 2
    return times, t + rto


def accept_queue(rate_in=1200, rate_accept=800, burst_s=5, total_s=20, capacity=100):
    """Symulacja co 1 ms. Gdy kolejka pełna, SYN przepada (tcp_abort_on_overflow=0) i klient
    ponawia po 1 s, 2 s, 4 s. Zwraca przepełnienia i rozkład liczby prób na udane połączenie."""
    pending = {}  # ms -> lista numerów prób dla SYN przychodzących w danej ms
    queue, overflows, done, acc_credit = 0, 0, [], 0.0
    arr_credit = 0.0
    backoff = [1000, 2000, 4000, 8000]
    for ms in range(total_s * 1000):
        if ms < burst_s * 1000:
            arr_credit += rate_in / 1000
            while arr_credit >= 1:
                arr_credit -= 1
                pending.setdefault(ms, []).append(0)
        acc_credit += rate_accept / 1000
        while acc_credit >= 1 and queue > 0:
            acc_credit -= 1
            queue -= 1
        if queue == 0:
            acc_credit = min(acc_credit, 1.0)
        for attempt in pending.pop(ms, []):
            if queue < capacity:
                queue += 1
                done.append(attempt)
            else:
                overflows += 1
                nxt = ms + backoff[attempt]
                pending.setdefault(nxt, []).append(attempt + 1)
    hist = {}
    for a in done:
        hist[a] = hist.get(a, 0) + 1
    n = len(done)
    srt = sorted(done)
    connect_ms = lambda a: sum(backoff[:a]) + RTT_MS
    p50 = connect_ms(srt[n // 2])
    p99 = connect_ms(srt[int(n * 0.99)])
    return dict(connections=n, overflows=overflows, attempts_hist={str(k): v for k, v in sorted(hist.items())},
                p50_ms=p50, p99_ms=p99, capacity=capacity, rate_in=rate_in, rate_accept=rate_accept, burst_s=burst_s,
                pct_delayed=round(100 * sum(v for k, v in hist.items() if k > 0) / n, 1))


# ---------- C: porty efemeryczne ----------

def ephemeral(rate=600, lo=32768, hi=60999, time_wait=60):
    ports = hi - lo + 1
    sustainable = ports / time_wait
    exhaust_s = ports / rate  # przy rate > sustainable porty kończą się zanim pierwsze wrócą
    assert rate > sustainable and exhaust_s < time_wait
    return dict(ports=ports, sustainable=round(sustainable, 1), rate=rate, exhaust_s=round(exhaust_s, 1), time_wait=time_wait)


# ---------- D: CLOSE-WAIT ----------

def close_wait(nofile=4096, baseline=300, req_per_s=50, leak_pct=5):
    leak_rate = req_per_s * leak_pct / 100
    free = nofile - baseline
    secs = free / leak_rate
    return dict(nofile=nofile, baseline=baseline, leak_rate=leak_rate, leak_pct=leak_pct, free=free,
                exhaust_s=round(secs, 1), exhaust_min=round(secs / 60, 1))


# ---------- E: liczniki ----------

NSTAT_T0 = {"TcpOutSegs": 18_204_511, "TcpRetransSegs": 40_102, "TcpExtListenOverflows": 12, "TcpExtListenDrops": 12,
            "TcpExtTCPTimeouts": 3_911, "TcpEstabResets": 1_208}
NSTAT_T1 = {"TcpOutSegs": 18_826_311, "TcpRetransSegs": 41_346, "TcpExtListenOverflows": 2_147, "TcpExtListenDrops": 2_147,
            "TcpExtTCPTimeouts": 3_957, "TcpEstabResets": 1_598}


def counters():
    d = {k: NSTAT_T1[k] - NSTAT_T0[k] for k in NSTAT_T0}
    pct = 100 * d["TcpRetransSegs"] / d["TcpOutSegs"]
    return dict(delta=d, retrans_pct=round(pct, 2))


# ---------- F: bezczynność ----------

POOL_IDLE_S = [12, 95, 180, 290, 341, 355, 420, 515, 600, 33, 260, 377]


def idle(lb_idle=350, pool_max_idle=600):
    stale = [x for x in POOL_IDLE_S if x > lb_idle]
    fixed = 300
    return dict(lb_idle=lb_idle, pool_max_idle=pool_max_idle, total=len(POOL_IDLE_S), stale=len(stale),
                stale_list=stale, recommended=fixed)


# ---------- G: ss -tan ----------

def ss_sample():
    lines = ["State      Recv-Q Send-Q Local Address:Port   Peer Address:Port"]
    lines.append("LISTEN     101    100    0.0.0.0:8080         0.0.0.0:*")
    for i in range(37):
        lines.append(f"ESTAB      0      0      198.51.100.20:8080   192.0.2.{10 + i % 20}:{40000 + i}")
    for i in range(212):
        lines.append(f"CLOSE-WAIT 1      0      198.51.100.20:{45000 + i}  203.0.113.30:9200")
    for i in range(9):
        lines.append(f"TIME-WAIT  0      0      198.51.100.20:8080   192.0.2.{30 + i}:{50000 + i}")
    for i in range(4):
        lines.append(f"SYN-SENT   0      1      198.51.100.20:{47000 + i}  203.0.113.31:5432")
    return lines


def ss_count(lines):
    states, peers = {}, {}
    listen = None
    for ln in lines[1:]:
        parts = ln.split()
        st, rq, sq, local, peer = parts[0], int(parts[1]), int(parts[2]), parts[3], parts[4]
        states[st] = states.get(st, 0) + 1
        if st == "LISTEN":
            listen = dict(recv_q=rq, send_q=sq, local=local)
        if st == "CLOSE-WAIT":
            peers[peer.rsplit(":", 1)[1]] = peers.get(peer.rsplit(":", 1)[1], 0) + 1
    return dict(states=states, close_wait_by_peer_port=peers, listen=listen)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    sched6, giveup6 = syn_schedule(6)
    sched2, giveup2 = syn_schedule(2)
    aq = accept_queue()
    aq_fixed = accept_queue(capacity=2048)
    lo, hi = 100, 2048  # najmniejsza kolejka bez przepełnień (wyszukiwanie binarne)
    while lo < hi:
        mid = (lo + hi) // 2
        if accept_queue(capacity=mid)["overflows"]:
            lo = mid + 1
        else:
            hi = mid
    aq["min_capacity"] = lo
    eph = ephemeral()
    cw = close_wait()
    cnt = counters()
    idl = idle()
    ss = ss_count(ss_sample())
    assert sched6 == [0, 1, 3, 7, 15, 31, 63] and giveup6 == 127
    assert aq["overflows"] > 0 and aq_fixed["overflows"] == 0 and aq["p99_ms"] > 1000 and aq_fixed["p99_ms"] == RTT_MS
    assert ss["states"]["CLOSE-WAIT"] == 212 and ss["listen"]["recv_q"] > ss["listen"]["send_q"]
    assert cnt["delta"]["TcpExtListenOverflows"] == 2135
    out = dict(syn6=dict(times=sched6, giveup=giveup6), syn2=dict(times=sched2, giveup=giveup2), aq=aq, aq_fixed=aq_fixed,
               eph=eph, cw=cw, cnt=cnt, idle=idl, ss=ss, ss_lines=ss_sample()[:3] + ["…"] + ss_sample()[-1:])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("== B. Ponowienia SYN ==")
    print(f"tcp_syn_retries=6: SYN w {sched6} s, poddanie po {giveup6} s")
    print(f"tcp_syn_retries=2: SYN w {sched2} s, poddanie po {giveup2} s")
    print("\n== A. Kolejka akceptacji (seria 1200/s przez 5 s, akceptacja 800/s) ==")
    for name, r in (("acceptCount=100", aq), ("kolejka 2048", aq_fixed)):
        print(f"{name}: połączeń {r['connections']}, przepełnień {r['overflows']}, próby {r['attempts_hist']}, "
              f"opóźnionych {r['pct_delayed']}%, connect p50 {r['p50_ms']} ms, p99 {r['p99_ms']} ms")
    print("\n== C. Porty efemeryczne klienta bez puli ==")
    print(eph)
    print("\n== D. CLOSE-WAIT do limitu deskryptorów ==")
    print(cw)
    print("\n== E. nstat (delta 10 min) ==")
    print(cnt)
    print("\n== F. Pula vs limit bezczynności LB ==")
    print(idl)
    print("\n== G. ss -tan ==")
    print(ss)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
