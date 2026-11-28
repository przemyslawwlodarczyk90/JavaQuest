"""Lab 09/02: inspekcja gniazd (ss, lsof) na prawdziwym jądrze — kontener netsec-ns09:2, scenariusz ns09_02_sockets_lab.sh.

Serwery: 0.0.0.0:8080 (echo), 127.0.0.1:9090 (tylko loopback), 0.0.0.0:7070 (backlog 2, bez accept), 0.0.0.0:6060
(accept, ale bez czytania). Klient w osobnym namespace przez veth. Wyniki: EADDRINUSE, Connection refused dla
usługi na 127.0.0.1 i dla zamkniętego portu, Recv-Q/Send-Q w LISTEN (kolejka accept) i ESTABLISHED (nieodczytane
dane, zero window), SYN-SENT przy pełnej kolejce, ss -i (cwnd, rtt, rwnd_limited), lsof, TIME_WAIT po stronie
zamykającej.
Uruchom: python -I ns09_02_sockets_lab.py [--json]   (wymaga Dockera)
"""
import base64
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import run_scenario  # noqa: E402


def table(text):
    lines = [l for l in text.splitlines() if l.strip() and not l.startswith("\t")]
    rows = []
    for l in lines[1:]:
        p = l.split()
        rows.append(dict(state=p[0], recvq=int(p[1]), sendq=int(p[2]), local=p[3], peer=p[4], proc=" ".join(p[5:])))
    return rows


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raw = run_scenario("ns09_02_sockets_lab.sh", timeout=200)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace") for k, v in raw.items()}
    listen = table(r["ss_listen"])
    L = {x["local"]: x for x in listen}
    cli7070 = table(r["ss_cli_7070"])
    srv6060 = [x for x in table(r["ss_srv_6060"]) if x["state"] == "ESTAB"][0]
    cli6060 = table(r["ss_cli_6060"])[0]
    info = r["ss_info"].splitlines()[-1].strip()
    gi = lambda key: re.search(rf"\b{key}:([\d./]+)", info).group(1)
    rwnd = re.search(r"rwnd_limited:\d+ms\(([\d.]+)%\)", info)
    states = {}
    for x in cli7070:
        states[x["state"]] = states.get(x["state"], 0) + 1
    lsof = r["lsof8080"].splitlines()
    assert "Address in use" in r["inuse"] and r["c8080"] == "ok" and "Connection refused" in r["c9090"] and r["c9090local"] == "ok"
    assert "Connection refused" in r["c5555"]
    assert L["0.0.0.0:7070"]["recvq"] == 3 and L["0.0.0.0:7070"]["sendq"] == 2 and L["0.0.0.0:8080"]["sendq"] == 128
    assert states.get("ESTAB") == 3 and states.get("SYN-SENT") == 3
    assert srv6060["recvq"] > 50000 and cli6060["sendq"] > 0
    assert "python3" in lsof[1] and "*:8080 (LISTEN)" in lsof[1]
    assert int(r["tw_srv"]) >= 5 and int(r["tw_cli"]) == 0
    out = dict(inuse=r["inuse"].strip(), c8080=r["c8080"].strip(), c9090=r["c9090"].strip(), c9090local=r["c9090local"].strip(),
               c5555=r["c5555"].strip(), listen=listen, cli7070_states=states, cli7070=cli7070, srv6060=srv6060, cli6060=cli6060,
               pushed=int(r["pushed"]), info=dict(cwnd=gi("cwnd"), rtt=gi("rtt"), mss=gi("mss"), rto=gi("rto"), backoff=gi("backoff"),
               rwnd_limited=rwnd.group(1) if rwnd else None, rcv_wnd=gi("rcv_wnd")), info_line=info[:400],
               lsof=lsof[:2], tw_srv=int(r["tw_srv"]), tw_cli=int(r["tw_cli"]), summary=r["summary"].strip(),
               ss_listen_text=r["ss_listen"].rstrip())
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
