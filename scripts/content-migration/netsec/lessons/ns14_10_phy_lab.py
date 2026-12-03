"""Debug Lab 14/10: sześć zrzutów „show interfaces” i „ethtool” z modelu usterek warstwy fizycznej (czysty Python).

Usterki warstwy 1 nie dają się odtworzyć na interfejsach wirtualnych (veth nie liczy CRC), więc liczniki pochodzą
z modelu o jawnych założeniach: ruch, czas, prawdopodobieństwa kolizji, BER, rozmiar bufora, poziomy optyczne.
Do tego obliczenia: odsetek błędnych ramek z BER, budżet łącza światłowodowego, odległość usterki z TDR, budżet PoE.
Uruchom: python -I ns14_10_phy_lab.py [--json]
"""
import json
import math
import sys

T = 600          # czas obserwacji [s]


def frames(mbps, size):
    return int(mbps * 1e6 * T / 8 / size)


def show_if(name, speed, duplex, mtu, c, extra="", media="10/100/1000BaseTX"):
    hw = "Ten Gigabit Ethernet" if speed >= 10000 else "Gigabit Ethernet" if "Gigabit" in name else "Fast Ethernet"
    pps = lambda k: c.get(k + "_pps", c.get(k + "_pkts", 0) // T)
    return (f"{name} is up, line protocol is up\n"
            f"  Hardware is {hw}, address is 00a3.d1e2.{sum(map(ord, name)) * 7 % 9000 + 1000:04d}\n"
            f"  MTU {mtu} bytes, BW {speed * 1000} Kbit/sec, DLY 10 usec,\n"
            f"  {duplex.capitalize()}-duplex, {speed}Mb/s, media type is {media}\n{extra}"
            f"  5 minute input rate {c.get('in_bps', 0)} bits/sec, {pps('in')} packets/sec\n"
            f"  5 minute output rate {c.get('out_bps', 0)} bits/sec, {pps('out')} packets/sec\n"
            f"     {c.get('in_pkts', 0)} packets input, {c.get('in_bytes', 0)} bytes, 0 no buffer\n"
            f"     {c.get('runts', 0)} runts, {c.get('giants', 0)} giants, 0 throttles\n"
            f"     {c.get('in_err', 0)} input errors, {c.get('crc', 0)} CRC, {c.get('frame', 0)} frame, 0 overrun, 0 ignored\n"
            f"     {c.get('out_pkts', 0)} packets output, {c.get('out_bytes', 0)} bytes, 0 underruns\n"
            f"     Total output drops: {c.get('out_drops', 0)}\n"
            f"     0 output errors, {c.get('coll', 0)} collisions, {c.get('resets', 0)} interface resets\n"
            f"     {c.get('late', 0)} late collision, 0 deferred\n"
            f"     {c.get('carrier', 0)} lost carrier, 0 no carrier")


def case_duplex():
    # przełącznik: full, serwer (ręcznie): half. Serwer przerywa nadawanie przy kolizji (wykrywa „kolizję”, gdy
    # przełącznik nadaje w trakcie) → przełącznik widzi fragmenty (runts) i CRC; kolizje po 64 B → late collision.
    tx_sw, tx_srv, size = 60, 25, 1000                       # Mb/s
    f_sw, f_srv = frames(tx_sw, size), frames(tx_srv, size)
    p_overlap = (tx_sw / 100) * (tx_srv / 100) * 0.9         # 100 Mb/s łącze, część nadawań nachodzi na siebie
    coll = int(f_srv * p_overlap)
    late = int(coll * 0.6)
    runts, crc = int(coll * 0.4), int(coll * 0.55)
    sw = dict(in_pkts=f_srv - coll, in_bytes=(f_srv - coll) * size, out_pkts=f_sw, out_bytes=f_sw * size, runts=runts, crc=crc, in_err=runts + crc,
              in_bps=int(tx_srv * 1e6 * (1 - p_overlap)), out_bps=tx_sw * 10**6)
    srv = dict(out_pkts=f_srv, coll=coll, late=late)
    return dict(id="D1", title="Niezgodny duplex (switch full, serwer half)", speed=100,
                dump=show_if("FastEthernet0/12", 100, "full", 1500, sw, media="10/100BaseTX") + "\n\n# ethtool eth0 (serwer)\n\tSpeed: 100Mb/s\n\tDuplex: Half\n\tAuto-negotiation: off\n"
                + f"# ethtool -S eth0 | grep coll\n     tx_single_collisions: {coll - late}\n     tx_late_collisions: {late}",
                numbers=dict(coll=coll, late=late, runts=runts, crc=crc, p_overlap=round(p_overlap, 3)),
                cause="niezgodny duplex: jedna strona ręcznie 100/half, druga 100/full (lub auto z ręcznym partnerem)",
                fix="auto-negocjacja po obu stronach (lub identyczne ręczne ustawienia), potem liczniki bez przyrostu")


def case_crc():
    ber, size, mbps = 1e-7, 1500, 400
    bits = size * 8
    p = 1 - (1 - ber) ** bits
    f = frames(mbps, size)
    crc = int(f * p)
    c = dict(in_pkts=f, in_bytes=f * size, crc=crc, in_err=crc, in_bps=mbps * 10**6, in_pps=int(mbps * 1e6 / 8 / size), out_pkts=f // 3, out_bytes=f // 3 * 600)
    return dict(id="D2", title="Uszkodzony kabel lub złącze (BER 1e-7)", speed=1000,
                dump=show_if("GigabitEthernet1/0/7", 1000, "full", 1500, c) + "\n\n# test kabla (TDR) z przełącznika\n  Pair A: Normal  Pair B: Normal  Pair C: Impedance mismatch at 37 m  Pair D: Normal",
                numbers=dict(ber=ber, p_frame=round(p * 100, 4), crc=crc, frames=f),
                cause="błędy bitowe na medium: uszkodzone złącze/patchcord lub kabel (niedopasowanie impedancji na 37 m), zakłócenia EMI",
                fix="wymiana patchcordu/złącza, test i certyfikacja toru (13/01), weryfikacja: CRC bez przyrostu")


def case_giants():
    size, mbps = 9000, 300
    f = frames(mbps, size)
    giants = int(f * 0.97)
    c = dict(in_pkts=frames(50, 800), in_bytes=frames(50, 800) * 800, giants=giants, in_err=giants, in_bps=mbps * 10**6, out_pkts=frames(40, 700), out_bytes=frames(40, 700) * 700)
    return dict(id="D3", title="Giganty: ramki jumbo na porcie z MTU 1500", speed=1000,
                dump=show_if("GigabitEthernet1/0/20", 1000, "full", 1500, c) + "\n\n# serwer kopii zapasowych\n# ip link show eth1\n  mtu 9000 qdisc mq state UP",
                numbers=dict(giants=giants, size=size),
                cause="niezgodne MTU: serwer wysyła ramki 9000 B (jumbo), port przełącznika ma MTU 1500 i odrzuca je jako giganty",
                fix="spójne MTU na całej ścieżce L2 (jumbo na przełącznikach i drugim końcu) albo MTU 1500 na serwerze; test ping -M do -s 8972")


def case_drops():
    rate_in, rate_out, burst_ms, buf = 3000, 1000, 10, 2_000_000   # Mb/s, Mb/s, ms, B
    excess = (rate_in - rate_out) * 1e6 * burst_ms / 1000 / 8        # B
    dropped = max(0, excess - buf)
    pkts = int(dropped / 1500)
    bursts = 120
    c = dict(out_pkts=frames(280, 1200), out_bytes=frames(280, 1200) * 1200, out_drops=pkts * bursts, out_bps=280 * 10**6, in_pkts=frames(30, 400), in_bytes=frames(30, 400) * 400)
    return dict(id="D4", title="Odrzucenia wyjściowe przy mikroburstach (3 × 1G → 1G)", speed=1000,
                dump=show_if("GigabitEthernet1/0/48", 1000, "full", 1500, c, "  Input queue: 0/2000/0/0 (size/max/drops/flushes); Total output drops: see below\n"),
                numbers=dict(excess_mb=round(excess / 1e6, 2), buf_mb=buf / 1e6, dropped_pkts_per_burst=pkts, bursts=bursts, avg_util=28),
                cause="mikroburst: 3 porty po 1 Gb/s nadają jednocześnie do jednego portu 1 Gb/s; bufor 2 MB nie mieści nadmiaru 10 ms; średnie wykorzystanie 28% to ukrywa",
                fix="większe bufory/QoS (13/09), uplink 10G lub agregacja (LACP), rozłożenie ruchu; monitoring odrzuceń, nie tylko średniej")


def case_optic():
    tx, km, att, conn, splices = -3.2, 8.0, 0.35, 4, 2
    loss = km * att + conn * 0.5 + splices * 0.1
    rx_ok = tx - loss
    dirty = 5.5
    rx = rx_ok - dirty
    sens, alarm = -14.4, -14.1
    margin = rx - sens
    c = dict(in_pkts=frames(800, 1000), in_bytes=frames(800, 1000) * 1000, crc=48211, in_err=48211, resets=9, carrier=9, in_bps=800 * 10**6)
    dom = (f"# show interfaces Te1/1/1 transceiver detail (10GBASE-LR)\n"
           f"  Temperature 41.2 C   Voltage 3.29 V   Tx Power {tx:.1f} dBm   Rx Power {rx:.1f} dBm\n"
           f"  Rx Power thresholds: high alarm 0.5, high warn -1.0, low warn -12.1, low alarm {alarm} dBm")
    return dict(id="D5", title="Światłowód: za słaby sygnał (brudne złącze)", speed=10000,
                dump=show_if("TenGigabitEthernet1/1/1", 10000, "full", 1500, c, media="10GBase-LR") + "\n\n" + dom,
                numbers=dict(tx=tx, km=km, loss=round(loss, 2), rx_expected=round(rx_ok, 2), rx=round(rx, 2), sens=sens, margin=round(margin, 2), dirty=dirty),
                cause=f"moc odbierana {rx:.1f} dBm poniżej progu ostrzeżenia, blisko czułości {sens} dBm — dodatkowe {dirty} dB tłumienia (brudne/uszkodzone złącze), stąd CRC i flapy",
                fix="inspekcja mikroskopem i czyszczenie złączy, pomiar miernikiem mocy/OTDR, wymiana patchcordu; weryfikacja Rx ok. %.1f dBm" % rx_ok)


def case_downshift():
    c = dict(in_pkts=frames(85, 1200), in_bytes=frames(85, 1200) * 1200, out_pkts=frames(92, 1300), out_bytes=frames(92, 1300) * 1300, in_bps=85 * 10**6, out_bps=92 * 10**6, resets=3)
    eth = ("# ethtool eth0 (stacja robocza)\n\tSupported link modes: 10/100/1000baseT/Full\n\tLink partner advertised link modes: 10/100/1000baseT/Full\n"
           "\tSpeed: 100Mb/s\n\tDuplex: Full\n\tAuto-negotiation: on\n# dmesg | grep eth0\n  e1000e: eth0 NIC Link is Up 100 Mbps Full Duplex\n  e1000e: eth0 Link Speed was downgraded by SmartSpeed")
    return dict(id="D6", title="Downshift do 100 Mb/s (uszkodzona para)", speed=100,
                dump=show_if("GigabitEthernet1/0/31", 100, "full", 1500, c, "  Auto-duplex, Auto-speed, link type is auto\n") + "\n\n" + eth,
                numbers=dict(speed=100, expected=1000, pairs_100=2, pairs_1000=4),
                cause="1000BASE-T wymaga 4 par; przy uszkodzonej parze (C lub D) karta po nieudanych próbach schodzi do 100BASE-TX (2 pary) — „działa, ale wolno”",
                fix="test kabla (mapa par, TDR), wymiana patchcordu/zakończenia; weryfikacja: 1000 Mb/s w ethtool i show interfaces")


def calcs():
    nvp, c0 = 0.69, 299_792_458
    t_ns = 356
    tdr = nvp * c0 * t_ns * 1e-9 / 2
    poe = dict(budget=370, ports=[("telefony", 24, 6.5), ("AP Wi-Fi 6", 6, 25.5), ("kamery PTZ", 4, 30.0), ("kamery stałe", 8, 7.0)])
    need = sum(n * w for _, n, w in poe["ports"])
    lr = dict(tx_min=-8.2, rx_sens=-14.4)
    budget = lr["tx_min"] - lr["rx_sens"]
    return dict(tdr=dict(nvp=nvp, t_ns=t_ns, meters=round(tdr, 1)),
                poe=dict(budget=poe["budget"], need=round(need, 1), ports=poe["ports"], over=round(need - poe["budget"], 1)),
                optic_budget=dict(tx_min=lr["tx_min"], rx_sens=lr["rx_sens"], budget=round(budget, 1)),
                ber=dict(ber=1e-12, bits_per_s=10e9, seconds_per_error=round(1 / (1e-12 * 10e9), 1)))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    cases = [case_duplex(), case_crc(), case_giants(), case_drops(), case_optic(), case_downshift()]
    res = dict(window_s=T, cases=cases, calc=calcs())
    n = {c["id"]: c["numbers"] for c in cases}
    assert n["D1"]["late"] > 0 and n["D2"]["crc"] > 0 and n["D3"]["giants"] > 0 and n["D4"]["dropped_pkts_per_burst"] > 0
    assert n["D5"]["margin"] < 1.0 and res["calc"]["poe"]["over"] > 0
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for c in cases:
        print("=====", c["id"], c["title"]); print(c["dump"]); print(c["numbers"])
    print(res["calc"])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
