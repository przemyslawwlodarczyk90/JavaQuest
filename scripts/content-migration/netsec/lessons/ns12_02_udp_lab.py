"""Lab 12/02: UDP w Javie — UdpLab.java w eclipse-temurin:25-jdk-alpine z NET_ADMIN (tc netem loss 10% na lo).

Granice rozmiaru datagramu, obcięcie przy za małym buforze, PortUnreachableException tylko dla connect(),
multicast 239.1.2.3 (joinGroup), DatagramChannel nieblokujący, 1000 numerowanych datagramów przy stratach,
stop-and-wait z własnymi ACK i retransmisją.
Uruchom: python -I ns12_02_udp_lab.py [--json]
"""
import json
import os
import subprocess
import sys

LAB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ns12_02_udp_lab").replace("\\", "/")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    r = subprocess.run(["docker", "run", "--rm", "--cap-add", "NET_ADMIN", "-v", f"{LAB}:/lab:ro", "eclipse-temurin:25-jdk-alpine", "sh", "-c",
                        "apk add -q iproute2 iproute2-tc >/dev/null 2>&1; java /lab/UdpLab.java 2>/dev/null"],
                       capture_output=True, timeout=300, env=dict(os.environ, MSYS_NO_PATHCONV="1"))
    out = json.loads([l for l in r.stdout.decode("utf-8", "replace").splitlines() if l.startswith("{")][-1])
    assert out["send_65507"] == "ok" and "too large" in out["send_65508"] and out["recv_65507_len"] == 65507
    assert out["truncated_len"] == 100 and out["truncated_rest"].startswith("brak")
    assert out["closed_port"].startswith("PortUnreachableException") and out["closed_port_unconnected"].startswith("SocketTimeoutException")
    assert [m.endswith("101000") for m in out["multicast"]] == [True, True, False]
    assert out["channel_empty_receive"] == "null" and "loss 10%" in out["netem"]
    assert 50 <= out["seq_lost"] <= 160 and out["saw_delivered"] == out["saw_messages"] == 200 and out["saw_retransmissions"] > 10
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
