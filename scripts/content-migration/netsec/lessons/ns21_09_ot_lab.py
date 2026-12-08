"""Lab 21/09: Modbus/TCP bez uwierzytelnienia, pasywny monitor i walidator przepływów według modelu Purdue.

Symulowany sterownik zbiornika (gniazdo na 127.0.0.1, żadnego prawdziwego urządzenia) wykonuje każde poprawne polecenie.
Bajty rozmowy trafiają do pasywnego monitora, który dekoduje nagłówek MBAP i kod funkcji i porównuje z bazą: kto, jaka
funkcja, jaki rejestr, jaki zakres. Brama „tylko odczyt” pokazuje egzekwowanie polityki. Druga część ocenia listy przepływów.
Uruchom: python -I ns21_09_ot_lab.py [--json]
"""
import json
import socket
import struct
import sys
import threading

REG = {0: 55, 1: 60, 2: 1}          # 0: poziom %, 1: nastawa %, 2: pompa 0/1
NAMES = {3: "odczyt rejestrów", 6: "zapis rejestru", 16: "zapis wielu rejestrów", 43: "identyfikacja urządzenia"}
HMI, ENG, HIST, ROGUE = "127.0.0.10", "127.0.0.20", "127.0.0.30", "127.0.0.66"
ROLE = {HMI: "HMI", ENG: "stacja inżynierska", HIST: "historian", ROGUE: "laptop z biura"}
wire = []


def req(tid, fc, *v):
    pdu = struct.pack(">B" + "H" * len(v), fc, *v)
    return struct.pack(">HHHB", tid, 0, len(pdu) + 1, 1) + pdu


def recvn(s, n):
    b = b""
    while len(b) < n:
        c = s.recv(n - len(b))
        if not c:
            return b""
        b += c
    return b


def plc(srv):
    while True:
        c, (ip, _) = srv.accept()
        with c:
            while h := recvn(c, 7):
                tid, _, ln, unit = struct.unpack(">HHHB", h)
                p = recvn(c, ln - 1)
                wire.append((ip, h + p))
                fc = p[0]
                if fc == 3:
                    a, n = struct.unpack(">HH", p[1:5])
                    body = bytes([3, 2 * n]) + b"".join(struct.pack(">H", REG.get(a + i, 0)) for i in range(n))
                elif fc == 6:                       # sterownik nie pyta, kim jesteś
                    a, v = struct.unpack(">HH", p[1:5])
                    REG[a] = v
                    body = p
                else:
                    body = bytes([fc | 0x80, 1])    # wyjątek: nieznana funkcja
                c.sendall(struct.pack(">HHHB", tid, 0, len(body) + 1, unit) + body)


def talk(src, port, *reqs):
    with socket.socket() as s:
        s.bind((src, 0))
        s.connect(("127.0.0.1", port))
        out = []
        for r in reqs:
            s.sendall(r)
            h = recvn(s, 7)
            out.append(recvn(s, struct.unpack(">H", h[4:6])[0] - 1))
        return out


def decode(raw):
    tid, proto, ln, unit = struct.unpack(">HHHB", raw[:7])
    fc = raw[7]
    a, v = struct.unpack(">HH", raw[8:12]) if fc in (3, 6) else (None, None)
    return {"fc": fc, "addr": a, "val": v}


BASE = {(HMI, 3), (HIST, 3), (HMI, 6)}   # wyuczone w okresie normalnej pracy
WRITE_OK = {1: range(40, 81)}             # HMI może zmieniać tylko nastawę, 40–80%


def alerts(ip, d):
    r = []
    if (ip, d["fc"]) not in BASE:
        r.append("nowa para źródło–funkcja")
    if d["fc"] == 6 and d["val"] not in WRITE_OK.get(d["addr"], ()):
        r.append("zapis poza dozwolonym rejestrem lub zakresem")
    return r


LEVEL = {"internet": 5, "biuro": 4, "dmz": 3.5, "historian": 3, "inż": 3, "hmi": 2, "plc": 1, "czujnik": 0}
BAD = [("biuro", "plc", "podgląd produkcji w Excelu"), ("internet", "inż", "zdalny serwis przez RDP"), ("hmi", "plc", "sterowanie"), ("plc", "czujnik", "sygnał"),
       ("historian", "biuro", "raporty bezpośrednio"), ("inż", "plc", "program sterownika"), ("hmi", "internet", "aktualizacje Windows"), ("historian", "plc", "pobieranie danych")]
GOOD = [("historian", "dmz", "kopia danych do repliki"), ("biuro", "dmz", "raporty z repliki"), ("internet", "dmz", "serwis przez bramę z MFA i nagrywaniem"), ("dmz", "inż", "sesja serwisowa na żądanie"),
        ("dmz", "hmi", "sprawdzone aktualizacje"), ("hmi", "plc", "sterowanie"), ("plc", "czujnik", "sygnał"), ("inż", "plc", "program sterownika w oknie"), ("historian", "plc", "pobieranie danych")]


def purdue(flows):
    """Naruszenie: ruch między IT (≥4) i OT (≤3) z pominięciem przemysłowej DMZ."""
    return [f"{a} → {b}: {w}" for a, b, w in flows if (LEVEL[a] >= 4) != (LEVEL[b] >= 4) and "dmz" not in (a, b)]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    srv = socket.create_server(("127.0.0.1", 0))
    port = srv.getsockname()[1]
    threading.Thread(target=plc, args=(srv,), daemon=True).start()
    for i in range(20):
        talk(HMI, port, req(i, 3, 0, 3))
        talk(HIST, port, req(i, 3, 0, 1)) if i % 2 else None
    talk(HMI, port, req(90, 6, 1, 65))                                  # operator zmienia nastawę
    before, normal = dict(REG), len(wire)
    ans = talk(ROGUE, port, req(1, 3, 0, 3), req(2, 6, 2, 0), req(3, 6, 1, 99))
    talk(HMI, port, req(91, 6, 1, 95))                                  # legalne źródło, niebezpieczna wartość
    ev = [(ip, decode(b), b) for ip, b in wire]
    fp = sum(bool(alerts(ip, d)) for ip, d, _ in ev[:normal])
    att = [{"src": ROLE[ip], "fc": d["fc"], "name": NAMES[d["fc"]], "addr": d["addr"], "val": d["val"], "alerts": alerts(ip, d), "hex": b.hex(" ")} for ip, d, b in ev[normal:]]
    gate = [bool(d["fc"] == 3 and ip in (HMI, HIST) or ip == HMI and not alerts(ip, d)) for ip, d, _ in ev[normal:]]  # polityka bramy
    out = {"normal": normal, "false_alarms": fp, "before": before, "after": dict(REG), "attack": att, "gateway_allows": gate, "echo": ans[1].hex(" "),
           "purdue_bad": purdue(BAD), "purdue_good": purdue(GOOD), "n_bad": len(BAD), "n_good": len(GOOD)}
    assert fp == 0 and REG[2] == 0 and [len(a["alerts"]) for a in att] == [1, 2, 2, 1] and gate == [False] * 4, out
    assert len(out["purdue_bad"]) == 4 and not out["purdue_good"], out
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
