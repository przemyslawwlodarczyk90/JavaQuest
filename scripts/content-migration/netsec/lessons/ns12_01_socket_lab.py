"""Lab 12/01: Socket i ServerSocket od podszewki — SocketLab.java uruchamiany w eclipse-temurin:25-jdk-alpine (prawdziwy stos TCP Linuksa).

Eksperymenty: connect do zamkniętego portu vs adresu bez odpowiedzi (connect timeout), backlog=2 bez accept(),
setSoTimeout i ponowny odczyt, ramkowanie (strumień bez granic, częściowy read, ramki długość+JSON wysyłane po 7 bajtów),
Nagle + opóźniony ACK (TCP_NODELAY false/true), serwer wątek-na-połączenie z pulą 2.
Uruchom: python -I ns12_01_socket_lab.py [--json]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns12_01_socket_lab").replace("\\", "/")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    r = subprocess.run(["docker", "run", "--rm", "-v", f"{LAB}:/lab:ro", "eclipse-temurin:25-jdk-alpine", "sh", "-c",
                        "apk add -q iproute2 >/dev/null 2>&1; java /lab/SocketLab.java 2>/dev/null"],
                       capture_output=True, timeout=300, env=dict(os.environ, MSYS_NO_PATHCONV="1"))
    line = [l for l in r.stdout.decode("utf-8", "replace").splitlines() if l.startswith("{")][-1]
    out = json.loads(line)
    assert out["connect_closed"].startswith("ConnectException") and out["connect_closed_ms"] < 200
    assert out["connect_blackhole"].startswith("SocketTimeoutException") and 1400 <= out["connect_blackhole_ms"] <= 1700
    assert [x.split()[0] for x in out["backlog_results"]] == ["ok"] * 3 + ["SocketTimeoutException"] * 3 and out["backlog_accepted_later"] == 3
    assert out["sotimeout_first"].startswith("SocketTimeoutException") and "late" in out["sotimeout_retry"]
    assert len(out["framing_naive_reads"]) == 1 and out["framing_naive_reads"][0].count("id") == 3 and len(out["framing_framed"]) == 2
    assert out["framing_partial_first_read_bytes"] == 9
    assert out["nagle_nodelay_false_avg_ms"] > 20 and out["nagle_nodelay_true_avg_ms"] < 5
    assert out["pool2_total_ms"] >= 1000
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
